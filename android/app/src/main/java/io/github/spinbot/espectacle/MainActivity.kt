package io.github.spinbot.espectacle

import android.app.Activity
import android.app.AlertDialog
import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.text.InputType
import android.view.View
import android.view.ViewGroup
import android.widget.BaseAdapter
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ListView
import android.widget.TextView
import android.widget.Toast
import java.util.concurrent.Executors

/**
 * Connects to the ESPectacle server and lists its props. Everything else (adding props, wiring, looks,
 * shows) is done on the website; this app scans.
 */
class MainActivity : Activity() {
    private val bg = Executors.newSingleThreadExecutor()
    private lateinit var root: LinearLayout
    private var props: List<PropSummary> = emptyList()
    private val prefs by lazy { getSharedPreferences("server", Context.MODE_PRIVATE) }

    private val server: Server?
        get() {
            val url = prefs.getString("url", null) ?: return null
            return Server(url, prefs.getString("password", "") ?: "")
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        root = column()
        setContentView(root)
        root.padForSystemBars(dp(16))
    }

    override fun onResume() {
        super.onResume()
        if (server == null) showConnect(null) else load()
    }

    // ---- connecting ----

    private fun showConnect(error: String?) {
        root.removeAllViews()
        val url = EditText(this).apply {
            hint = "Server address, e.g. 192.168.1.10:8080"
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_URI
            setText(prefs.getString("url", "") ?: "")
        }
        val pw = EditText(this).apply {
            hint = "Password (if the server has one)"
            inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PASSWORD
            setText(prefs.getString("password", "") ?: "")
        }
        val status = text(error ?: "", 14f, WARN)
        root.addView(text("ESPectacle scanner", 24f, bold = true))
        root.addView(text("Scans your props in 3D for the ESPectacle server. Add and wire props on the website first (Props → Add → Prop to scan), then scan them here.", 14f, MUTED).apply { setPadding(0, dp(8), 0, dp(16)) })
        root.addView(url)
        root.addView(pw)
        root.addView(button("Connect") {
            val s = Server(url.text.toString(), pw.text.toString())
            status.setTextColor(MUTED); status.text = "Connecting…"
            bg.execute {
                try {
                    val list = s.props()
                    runOnUiThread {
                        prefs.edit().putString("url", s.base).putString("password", pw.text.toString()).apply()
                        props = list
                        showProps()
                    }
                } catch (e: Exception) {
                    runOnUiThread { status.setTextColor(WARN); status.text = "Couldn't connect: ${e.message ?: e.javaClass.simpleName}" }
                }
            }
        })
        root.addView(status)
        root.addView(text("The phone must be on the same network as the server and the controllers.", 13f, MUTED).apply { setPadding(0, dp(16), 0, 0) })
    }

    // ---- the props ----

    private fun load() {
        val s = server ?: return
        if (root.childCount == 0) root.addView(text("Loading…", 15f, MUTED))
        bg.execute {
            try {
                val list = s.props()
                runOnUiThread { props = list; showProps() }
            } catch (e: Exception) {
                runOnUiThread { showConnect("Couldn't reach ${s.base}: ${e.message ?: e.javaClass.simpleName}") }
            }
        }
    }

    private fun showProps() {
        root.removeAllViews()
        root.addView(text("Props", 24f, bold = true))
        root.addView(text(server?.base ?: "", 13f, MUTED))
        root.addView(row(button("Refresh") { load() }, button("Change server") { showConnect(null) }).apply { setPadding(0, dp(8), 0, dp(8)) })
        if (props.isEmpty()) {
            root.addView(text("No props yet. Add one on the website (Props → Add → Prop to scan) and wire it to its LEDs.", 15f, MUTED))
            return
        }
        val list = ListView(this)
        list.adapter = object : BaseAdapter() {
            override fun getCount() = props.size
            override fun getItem(i: Int) = props[i]
            override fun getItemId(i: Int) = i.toLong()
            override fun getView(i: Int, convert: View?, parent: ViewGroup?): View {
                val p = props[i]
                val v = (convert as? LinearLayout) ?: column(text("", 17f), text("", 13f, MUTED)).apply { setPadding(0, dp(10), 0, dp(10)) }
                (v.getChildAt(0) as TextView).text = p.name
                (v.getChildAt(1) as TextView).text = describe(p)
                return v
            }
        }
        list.setOnItemClickListener { _, _, i, _ -> choose(props[i]) }
        root.addView(list, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, 0, 1f))
    }

    private fun describe(p: PropSummary) = when {
        p.leds == 0 -> "Not wired yet – choose its LEDs on the website"
        p.drawn -> "${p.leds} LEDs · drawn shape (scanning replaces it)"
        p.scanned -> "${p.leds} LEDs · scanned, ${p.good} good"
        else -> "${p.leds} LEDs · not scanned"
    }

    private fun choose(p: PropSummary) {
        if (p.leds == 0) {
            Toast.makeText(this, "Wire ${p.name} to its LEDs on the website first (Props → Wiring).", Toast.LENGTH_LONG).show()
            return
        }
        val b = AlertDialog.Builder(this).setTitle(p.name)
        when {
            p.scanned && p.good >= 4 && p.good < p.leds -> b
                .setMessage("${p.good} of ${p.leds} LEDs have a good position.")
                .setPositiveButton("Scan the rest") { _, _ -> scan(p, true) }
                .setNeutralButton("Scan everything again") { _, _ -> scan(p, false) }
            p.scanned -> b.setMessage("Scan it again from scratch? The new scan replaces the saved one when you save it.")
                .setPositiveButton("Scan again") { _, _ -> scan(p, false) }
            p.drawn -> b.setMessage("Scanning replaces the drawn shape with the real positions of its LEDs.")
                .setPositiveButton("Scan") { _, _ -> scan(p, false) }
            else -> { scan(p, false); return }
        }
        b.setNegativeButton("Cancel", null).show()
    }

    private fun scan(p: PropSummary, keepGood: Boolean) {
        startActivity(Intent(this, ScanActivity::class.java).putExtra("prop", p.id).putExtra("keepGood", keepGood))
    }
}
