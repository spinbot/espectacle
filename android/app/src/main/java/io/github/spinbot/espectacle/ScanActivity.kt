package io.github.spinbot.espectacle

import android.Manifest
import android.app.Activity
import android.content.Context
import android.content.pm.PackageManager
import android.graphics.Color
import android.opengl.GLES20
import android.opengl.GLSurfaceView
import android.opengl.Matrix
import android.os.Bundle
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.CheckBox
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.SeekBar
import android.widget.TextView
import android.widget.Toast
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
class ScanActivity : Activity(), GLSurfaceView.Renderer {
    private val bg = Executors.newSingleThreadExecutor()
    private lateinit var glView: GLSurfaceView
    private var session: Session? = null
    private var installRequested = false
    private var engine: ScanEngine? = null
    private var job: ScanJob? = null
    private var state = EngineState()
    private var saving = false
    private var hasDepth = false

    private val background = BackgroundRenderer()
    private val markerRenderer = MarkerRenderer()
    private val view = FloatArray(16)
    private val proj = FloatArray(16)
    private val viewProj = FloatArray(16)
    private var surfaceW = 1
    private var surfaceH = 1
    private var displayChanged = false
    private var textureSet = false

    // views
    private lateinit var tracking: TextView
    private lateinit var title: TextView
    private lateinit var instructions: TextView
    private lateinit var summary: TextView
    private lateinit var progress: ProgressBar
    private lateinit var error: TextView
    private lateinit var scanButton: android.widget.Button
    private lateinit var saveButton: android.widget.Button
    private lateinit var stopButton: android.widget.Button
    private lateinit var flash: CheckBox
    private lateinit var settingsPanel: LinearLayout
    private var settings = ScanSettings()

    private val server by lazy {
        val p = getSharedPreferences("server", Context.MODE_PRIVATE)
        Server(p.getString("url", "") ?: "", p.getString("password", "") ?: "")
    }

    override fun onCreate(savedInstanceState: Bundle?) {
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
        val rootView = FrameLayout(this)
        rootView.addView(glView)
        rootView.addView(buildOverlay())
        setContentView(rootView)
        loadJob()
    }

    // ---- the overlay ----

    private fun buildOverlay(): View {
        val panelColor = 0xD9202428.toInt()
        val close = button("✕") { finish() }
        tracking = text("", 13f).apply { gravity = Gravity.CENTER; setPadding(dp(8), dp(6), dp(8), dp(6)) }
        val gear = button("Settings") { settingsPanel.visibility = if (settingsPanel.visibility == View.VISIBLE) View.GONE else View.VISIBLE }
        val top = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            addView(close)
            addView(tracking, LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f))
            addView(gear)
        }

        title = text("Loading…", 16f, bold = true)
        instructions = text("", 14f)
        summary = text("", 14f)
        progress = ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply { max = 1000; visibility = View.GONE }
        error = text("", 13f, WARN)
        scanButton = button("Scan from here") { engine?.startPass() }
        saveButton = button("Save map") { save() }
        stopButton = button("Stop pass") { engine?.cancelPass() }
        flash = CheckBox(this).apply {
            text = "Flash each LED (about five times slower, far fewer false readings)"
            setTextColor(Color.WHITE)
            setOnCheckedChangeListener { _, on -> settings.flash = on; engine?.updateSettings(settings) }
        }
        settingsPanel = column(
            slider("LED brightness while scanning", 16, 255, settings.ledValue) { settings.ledValue = it; "$it" },
            slider("Detection threshold (lower finds dimmer LEDs, higher ignores reflections)", 15, 120, settings.threshold) { settings.threshold = it; "$it" },
            slider("Settle time (raise if LEDs are missed or mixed up)", 40, 400, settings.settleMs) { settings.settleMs = it; "$it ms" },
            slider("Furthest apart two neighbouring LEDs can be", 3, 50, settings.maxStepCm) { settings.maxStepCm = it; "$it cm" },
        ).apply { visibility = View.GONE }

        val panel = column(settingsPanel, title, instructions, summary, progress, error,
            row(scanButton, saveButton), stopButton, flash).apply {
            setPadding(dp(14), dp(12), dp(14), dp(12))
            background = rounded(panelColor, dp(18).toFloat())
        }
        return LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            padForSystemBars(dp(10))
            addView(top)
            addView(View(context), LinearLayout.LayoutParams(1, 0, 1f))
            addView(panel)
        }
    }

    private fun slider(label: String, min: Int, max: Int, value: Int, set: (Int) -> String): View {
        val t = text("", 12f)
        val bar = SeekBar(this).apply { this.max = max - min; progress = value - min }
        fun show(v: Int) { t.text = "$label: ${set(v)}" }
        show(value)
        bar.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(s: SeekBar?, p: Int, fromUser: Boolean) { show(p + min); engine?.updateSettings(settings) }
            override fun onStartTrackingTouch(s: SeekBar?) {}
            override fun onStopTrackingTouch(s: SeekBar?) {}
        })
        return column(t, bar)
    }

    private fun render(s: EngineState) {
        state = s
        tracking.text = s.trackingMessage
        tracking.background = if (s.trackingMessage.isEmpty()) null else rounded(0xCC000000.toInt(), dp(14).toFloat())
        val sum = s.summary
        val keepGood = intent.getBooleanExtra("keepGood", false)
        progress.visibility = if (s.passRunning) View.VISIBLE else View.GONE
        progress.progress = (s.progress * 1000).toInt()
        stopButton.visibility = if (s.passRunning) View.VISIBLE else View.GONE
        scanButton.visibility = if (s.passRunning) View.GONE else View.VISIBLE
        saveButton.visibility = if (!s.passRunning && s.resultsReady && sum.measured > 0) View.VISIBLE else View.GONE
        flash.visibility = if (s.passRunning) View.GONE else View.VISIBLE
        scanButton.isEnabled = s.trackingOK && !saving && job != null
        saveButton.isEnabled = !saving
        scanButton.text = if (s.passCount == 0) "Scan from here" else "Scan another side"
        instructions.text = when {
            s.passRunning -> "Pass ${s.passCount + 1} – hold steady, keep the whole prop in view. ${s.seenThisPass} LEDs seen."
            s.passCount == 0 && keepGood -> "Only LEDs without a good position are scanned, plus a few good ones so the scan can be lined up with the saved one. Stand where some of those are visible."
            s.passCount == 0 && hasDepth -> "Stand where the prop is normally viewed from, far enough back to fit all of it in view, then start the first pass."
            s.passCount == 0 -> "This phone has no depth sensing, so each LED must be seen from at least two sides. Start in front of the prop with all of it in view."
            sum.triangulated == sum.total -> "Every LED is located from two sides. Save the map."
            sum.measured == sum.total -> "Every LED located. Scan another side to turn the yellow ones green (green ones are skipped), or save."
            else -> "Walk to another side of the prop (keep the camera pointing at it as you move) and scan again. Only LEDs that aren't green yet are lit. Tap a marker in the wrong place to discard it."
        }
        summary.visibility = if (s.passCount > 0 || keepGood) View.VISIBLE else View.GONE
        summary.text = "● ${sum.triangulated} good   ● ${sum.depth} depth only   ● ${sum.interpolated + sum.missing} not seen    ${sum.measured}/${sum.total}"
        error.text = s.errorMessage ?: ""
        error.visibility = if (s.errorMessage.isNullOrEmpty()) View.GONE else View.VISIBLE
    }

    // ---- loading and saving ----

    private fun loadJob() {
        val id = intent.getStringExtra("prop") ?: return finish()
        bg.execute {
            try {
                val j = server.job(id)
                runOnUiThread {
                    job = j
                    title.text = "${j.name} · ${j.targets.size} LEDs"
                    engine?.startSession(j, intent.getBooleanExtra("keepGood", false))
                    render(state)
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
        render(state)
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
            var bestD = dp(40).toFloat()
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
            requestPermissions(arrayOf(Manifest.permission.CAMERA), 1)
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
                    job?.let { en.startSession(it, intent.getBooleanExtra("keepGood", false)) }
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

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, results: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, results)
        if (results.isEmpty() || results[0] != PackageManager.PERMISSION_GRANTED) {
            Toast.makeText(this, "The scanner needs the camera to see the LEDs.", Toast.LENGTH_LONG).show()
            finish()
        }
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
        markerRenderer.draw(e.markers, e.markersVersion, viewProj, dp(12).toFloat())
    }
}
