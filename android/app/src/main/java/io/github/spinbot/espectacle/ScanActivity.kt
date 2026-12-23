package io.github.spinbot.espectacle

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.opengl.GLES20
import android.opengl.GLSurfaceView
import android.opengl.Matrix
import android.os.Bundle
import android.view.MotionEvent
import android.view.WindowManager
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.viewinterop.AndroidView
import com.google.ar.core.ArCoreApk
import com.google.ar.core.Config
import com.google.ar.core.Session
import com.google.ar.core.exceptions.CameraNotAvailableException
import com.google.ar.core.exceptions.UnavailableException
import java.util.concurrent.Executors
import javax.microedition.khronos.egl.EGLConfig
import javax.microedition.khronos.opengles.GL10
import kotlin.math.hypot

/** Full-screen camera view that scans one prop and saves its map to the server. */
class ScanActivity : ComponentActivity(), GLSurfaceView.Renderer {
    private val bg = Executors.newSingleThreadExecutor()
    private lateinit var glView: GLSurfaceView
    private var session: Session? = null
    private var installRequested = false
    private var engine: ScanEngine? = null

    // what the overlay shows (ScanOverlay.kt)
    private var job by mutableStateOf<ScanJob?>(null)
    private var state by mutableStateOf(EngineState())
    private var saving by mutableStateOf(false)
    private var hasDepth by mutableStateOf(false)
    private var settings by mutableStateOf(ScanSettings())   // capturePictures is remembered (onCreate)
    private var settingsOpen by mutableStateOf(false)

    private val background = BackgroundRenderer()
    private val markerRenderer = MarkerRenderer()
    private val view = FloatArray(16)
    private val proj = FloatArray(16)
    private val viewProj = FloatArray(16)
    private var surfaceW = 1
    private var surfaceH = 1
    private var displayChanged = false
    private var textureSet = false
    private val density by lazy { resources.displayMetrics.density }

    private val server by lazy {
        val p = getSharedPreferences("server", Context.MODE_PRIVATE)
        Server(p.getString("url", "") ?: "", p.getString("password", "") ?: "")
    }
    private val keepGood by lazy { intent.getBooleanExtra("keepGood", false) }

    // Granted: onResume runs again when the permission dialog closes and opens the camera.
    private var askedCamera = false
    private val askCamera = registerForActivityResult(ActivityResultContracts.RequestPermission()) { ok ->
        if (!ok) {
            Toast.makeText(this, "The scanner needs the camera to see the LEDs.", Toast.LENGTH_LONG).show()
            finish()
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        settings = settings.copy(capturePictures = getSharedPreferences("scan", Context.MODE_PRIVATE).getBoolean("capturePictures", false))
        glView = GLSurfaceView(this).apply {
            preserveEGLContextOnPause = true
            setEGLContextClientVersion(2)
            setEGLConfigChooser(8, 8, 8, 8, 16, 0)
            setRenderer(this@ScanActivity)
            renderMode = GLSurfaceView.RENDERMODE_CONTINUOUSLY
            setOnTouchListener { _, e -> touch(e); true }
        }
        setContent {
            EspectacleTheme {
                Box(Modifier.fillMaxSize()) {
                    AndroidView(factory = { glView }, modifier = Modifier.fillMaxSize())
                    ScanOverlay(
                        state = state, name = job?.name, leds = job?.targets?.size ?: 0, keepGood = keepGood,
                        hasDepth = hasDepth, saving = saving, settings = settings, settingsOpen = settingsOpen,
                        onClose = ::finish,
                        onToggleSettings = { settingsOpen = !settingsOpen },
                        onSettings = {
                            settings = it
                            engine?.updateSettings(it)
                            getSharedPreferences("scan", Context.MODE_PRIVATE).edit().putBoolean("capturePictures", it.capturePictures).apply()
                        },
                        onScan = { settingsOpen = false; engine?.startPass() },
                        onStop = { engine?.cancelPass() },
                        onSave = ::save,
                        step = StepActions(
                            start = { settingsOpen = false; engine?.startStep() },
                            by = { engine?.stepBy(it) },
                            nextProblem = { engine?.nextProblem() },
                            looksRight = { engine?.commitCursor() },
                            done = { engine?.endStep() },
                            lineUp = { engine?.lineUp() },
                            undo = { engine?.undoLine() },
                        ),
                    )
                }
            }
        }
        loadJob()
    }

    private fun render(s: EngineState) { state = s }

    // ---- loading and saving ----

    private fun loadJob() {
        val id = intent.getStringExtra("prop") ?: return finish()
        bg.execute {
            try {
                val j = server.job(id)
                runOnUiThread {
                    job = j
                    engine?.startSession(j, keepGood)
                }
            } catch (e: Exception) {
                runOnUiThread { Toast.makeText(this, "Couldn't load the prop: ${e.message}", Toast.LENGTH_LONG).show(); finish() }
            }
        }
    }

    private fun save() {
        val e = engine ?: return
        val j = job ?: return
        saving = true
        e.post {
            val spots = e.spotSamples()
            val weights = e.spotModel.serialise()
            when (val r = e.buildMap()) {
                is ScanEngine.MapResult.Failed -> runOnUiThread { saving = false; render(state.copy(errorMessage = r.why)) }
                is ScanEngine.MapResult.Ok -> bg.execute {
                    try {
                        server.saveMap(j.id, r.map)
                        // What the spot model learnt stays on this phone; the labelled spots go to the server
                        // (for training a better model later). Neither may stop the save.
                        getSharedPreferences("scan", Context.MODE_PRIVATE).edit().putString("spotModel", weights).apply()
                        if (spots != null) try { server.uploadSpots(spots) } catch (ex: Exception) { }
                        runOnUiThread {
                            Toast.makeText(this, "Saved. The server is sending it to the controllers.", Toast.LENGTH_LONG).show()
                            finish()
                        }
                    } catch (ex: Exception) {
                        runOnUiThread { saving = false; render(state.copy(errorMessage = "Couldn't save: ${ex.message}")) }
                    }
                }
            }
        }
    }

    // ---- touches on the camera view: tap a marker, or (stepping) drag the white one ----

    private var downX = 0f
    private var downY = 0f
    private var lastX = 0f
    private var lastY = 0f
    private var dragging = false

    private fun touch(e: MotionEvent) {
        when (e.actionMasked) {
            MotionEvent.ACTION_DOWN -> { downX = e.x; downY = e.y; lastX = e.x; lastY = e.y; dragging = false }
            MotionEvent.ACTION_MOVE -> {
                if (!dragging && state.stepLED >= 0 && !state.passRunning && hypot(e.x - downX, e.y - downY) > 8 * density) dragging = true
                if (dragging) {
                    val dx = e.x - lastX
                    val dy = e.y - lastY
                    glView.queueEvent { dragCursor(dx, dy) }
                }
                lastX = e.x; lastY = e.y
            }
            MotionEvent.ACTION_UP -> if (dragging) { dragging = false; engine?.commitCursor() } else tapped(e.x, e.y)
            MotionEvent.ACTION_CANCEL -> if (dragging) { dragging = false; engine?.commitCursor() }
        }
    }

    /**
     * Moves the white marker by a drag on screen, keeping its distance from the camera (GL thread: the
     * matrices live there). Dragging again from another side sets how far away it is.
     */
    private fun dragCursor(dx: Float, dy: Float) {
        val e = engine ?: return
        val c = e.markerAt ?: return
        val v = FloatArray(4)
        Matrix.multiplyMV(v, 0, viewProj, 0, floatArrayOf(c.x, c.y, c.z, 1f), 0)
        if (v[3] <= 0f) return
        val sx = (v[0] / v[3] + 1f) / 2f * surfaceW + dx
        val sy = (1f - v[1] / v[3]) / 2f * surfaceH + dy
        unproject(sx, sy, v[2] / v[3])?.let { e.dragTo(it) }
    }

    /** The point at screen position (sx, sy) and depth ndcZ (-1 near .. 1 far), in world space. */
    private fun unproject(sx: Float, sy: Float, ndcZ: Float): Vec3? {
        val inv = FloatArray(16)
        if (!Matrix.invertM(inv, 0, viewProj, 0)) return null
        val r = FloatArray(4)
        Matrix.multiplyMV(r, 0, inv, 0, floatArrayOf(sx / surfaceW * 2f - 1f, 1f - sy / surfaceH * 2f, ndcZ, 1f), 0)
        if (r[3] == 0f) return null
        return Vec3(r[0] / r[3], r[1] / r[3], r[2] / r[3])
    }

    private fun tapped(x: Float, y: Float) {
        val e = engine ?: return
        if (state.passRunning) return
        val stepping = state.stepLED >= 0
        // Nearest marker on screen within 40 dp (GL thread: markers and matrices live there). Stepping: jump
        // to that LED (any marker); otherwise discard it (measured markers only).
        glView.queueEvent {
            var best = -1
            var bestD = 40 * density
            val v = FloatArray(4)
            for (m in e.markers) {
                if (!stepping && (m.quality == Quality.INTERPOLATED || m.quality == MARKER_PLACED)) continue
                Matrix.multiplyMV(v, 0, viewProj, 0, floatArrayOf(m.p.x, m.p.y, m.p.z, 1f), 0)
                if (v[3] <= 0f) continue
                val sx = (v[0] / v[3] + 1f) / 2f * surfaceW
                val sy = (1f - v[1] / v[3]) / 2f * surfaceH
                val d = hypot(sx - x, sy - y)
                if (d < bestD) { bestD = d; best = m.led }
            }
            when {
                best >= 0 && stepping && best != state.stepLED -> e.stepTo(best)
                best >= 0 && stepping -> {}                            // the white marker itself: drag it instead
                stepping -> {
                    // Not near another marker: the white marker jumps there (same distance) and is taken.
                    val c = e.markerAt
                    if (c != null) {
                        val w = FloatArray(4)
                        Matrix.multiplyMV(w, 0, viewProj, 0, floatArrayOf(c.x, c.y, c.z, 1f), 0)
                        if (w[3] > 0f) unproject(x, y, w[2] / w[3])?.let { e.dragTo(it); e.commitCursor() }
                    }
                }
                best >= 0 -> e.discard(best)
            }
        }
    }

    // ---- ARCore and the camera ----

    override fun onResume() {
        super.onResume()
        if (checkSelfPermission(Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
            if (!askedCamera) { askedCamera = true; askCamera.launch(Manifest.permission.CAMERA) }
            return
        }
        if (session == null) {
            try {
                if (ArCoreApk.getInstance().requestInstall(this, !installRequested) == ArCoreApk.InstallStatus.INSTALL_REQUESTED) {
                    installRequested = true
                    return
                }
                val s = Session(this)
                val config = Config(s)
                hasDepth = s.isDepthModeSupported(Config.DepthMode.AUTOMATIC)
                config.setDepthMode(if (hasDepth) Config.DepthMode.AUTOMATIC else Config.DepthMode.DISABLED)
                config.setFocusMode(Config.FocusMode.FIXED)
                s.configure(config)
                session = s
                engine = ScanEngine(hasDepth, { runOnUiThread(it) }) { render(it) }.also { en ->
                    en.spotModel.load(getSharedPreferences("scan", Context.MODE_PRIVATE).getString("spotModel", null))
                    en.updateSettings(settings)
                    job?.let { en.startSession(it, keepGood) }
                }
            } catch (e: UnavailableException) {
                Toast.makeText(this, "This phone can't run the scanner: Google Play Services for AR is needed (${e.javaClass.simpleName}).", Toast.LENGTH_LONG).show()
                finish()
                return
            }
        }
        try {
            session?.resume()
        } catch (e: CameraNotAvailableException) {
            Toast.makeText(this, "The camera is in use by another app.", Toast.LENGTH_LONG).show()
            session = null
            finish()
            return
        }
        glView.onResume()
    }

    override fun onPause() {
        super.onPause()
        if (session != null) {
            glView.onPause()
            session?.pause()
        }
    }

    override fun onDestroy() {
        engine?.stopSession()
        session?.close()
        session = null
        super.onDestroy()
    }

    // ---- GLSurfaceView.Renderer (GL thread) ----

    override fun onSurfaceCreated(gl: GL10?, config: EGLConfig?) {
        GLES20.glClearColor(0f, 0f, 0f, 1f)
        background.create()
        markerRenderer.create()
    }

    override fun onSurfaceChanged(gl: GL10?, width: Int, height: Int) {
        GLES20.glViewport(0, 0, width, height)
        surfaceW = width; surfaceH = height
        displayChanged = true
    }

    override fun onDrawFrame(gl: GL10?) {
        GLES20.glClear(GLES20.GL_COLOR_BUFFER_BIT or GLES20.GL_DEPTH_BUFFER_BIT)
        val s = session ?: return
        if (displayChanged) {
            @Suppress("DEPRECATION")
            s.setDisplayGeometry(windowManager.defaultDisplay.rotation, surfaceW, surfaceH)
            displayChanged = false
        }
        if (!textureSet) { s.setCameraTextureName(background.textureId); textureSet = true }
        val frame = try { s.update() } catch (e: Exception) { return }
        background.draw(frame)
        val e = engine ?: return
        e.onFrame(frame)
        frame.camera.getViewMatrix(view, 0)
        frame.camera.getProjectionMatrix(proj, 0, 0.05f, 100f)
        Matrix.multiplyMM(viewProj, 0, proj, 0, view, 0)
        markerRenderer.draw(e.markers, e.markersVersion, viewProj, 12 * density)
    }
}
