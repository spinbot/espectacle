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
    private var settings by mutableStateOf(ScanSettings())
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
        glView = GLSurfaceView(this).apply {
            preserveEGLContextOnPause = true
            setEGLContextClientVersion(2)
            setEGLConfigChooser(8, 8, 8, 8, 16, 0)
            setRenderer(this@ScanActivity)
            renderMode = GLSurfaceView.RENDERMODE_CONTINUOUSLY
            setOnTouchListener { _, e -> if (e.action == MotionEvent.ACTION_UP) tapped(e.x, e.y); true }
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
                        onSettings = { settings = it; engine?.updateSettings(it) },
                        onScan = { settingsOpen = false; engine?.startPass() },
                        onStop = { engine?.cancelPass() },
                        onSave = ::save,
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
            when (val r = e.buildMap()) {
                is ScanEngine.MapResult.Failed -> runOnUiThread { saving = false; render(state.copy(errorMessage = r.why)) }
                is ScanEngine.MapResult.Ok -> bg.execute {
                    try {
                        server.saveMap(j.id, r.map)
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

    private fun tapped(x: Float, y: Float) {
        val e = engine ?: return
        if (state.passRunning) return
        // Nearest measured marker on screen within 40 dp (GL thread: markers and matrices live there).
        glView.queueEvent {
            var best = -1
            var bestD = 40 * density
            val v = FloatArray(4)
            for (m in e.markers) {
                if (m.quality == Quality.INTERPOLATED) continue
                Matrix.multiplyMV(v, 0, viewProj, 0, floatArrayOf(m.p.x, m.p.y, m.p.z, 1f), 0)
                if (v[3] <= 0f) continue
                val sx = (v[0] / v[3] + 1f) / 2f * surfaceW
                val sy = (1f - v[1] / v[3]) / 2f * surfaceH
                val d = hypot(sx - x, sy - y)
                if (d < bestD) { bestD = d; best = m.led }
            }
            if (best >= 0) e.discard(best)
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
