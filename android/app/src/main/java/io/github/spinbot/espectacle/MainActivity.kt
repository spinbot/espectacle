package io.github.spinbot.espectacle

import android.content.Context
import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import java.util.concurrent.Executors

/**
 * Connects to the ESPectacle server and lists its props. Everything else (adding props, wiring, looks,
 * shows) is done on the website; this app scans.
 */
class MainActivity : ComponentActivity() {
    private val bg = Executors.newSingleThreadExecutor()
    private val prefs by lazy { getSharedPreferences("server", Context.MODE_PRIVATE) }

    private val server: Server?
        get() {
            val url = prefs.getString("url", null) ?: return null
            return Server(url, prefs.getString("password", "") ?: "")
        }

    // what's on screen
    private var connecting by mutableStateOf(true)      // the connect screen (else the props)
    private var busy by mutableStateOf(false)            // connecting
    private var connectError by mutableStateOf<String?>(null)
    private var props by mutableStateOf<List<PropSummary>>(emptyList())
    private var loading by mutableStateOf(false)
    private var listError by mutableStateOf<String?>(null)
    private var chosen by mutableStateOf<PropSummary?>(null)

    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)
        connecting = server == null
        setContent {
            EspectacleTheme {
                if (connecting) {
                    val hasServer = server != null && props.isNotEmpty()
                    ConnectScreen(
                        initialUrl = prefs.getString("url", "") ?: "",
                        initialPassword = prefs.getString("password", "") ?: "",
                        busy = busy, error = connectError,
                        onConnect = ::connect,
                        onCancel = if (hasServer) ({ connecting = false; connectError = null }) else null,
                    )
                    if (hasServer) BackHandler { connecting = false; connectError = null }
                } else {
                    PropsScreen(
                        server = server?.base ?: "", props = props, loading = loading, error = listError,
                        onRefresh = ::load,
                        onChangeServer = { connectError = null; connecting = true },
                        onPick = { p -> if (asksFirst(p)) chosen = p else scan(p, false) },
                    )
                    PropActions(chosen, onDismiss = { chosen = null }, onScan = ::scan)
                }
            }
        }
    }

    override fun onResume() {
        super.onResume()
        if (!connecting) load()          // back from a scan: show what was saved
    }

    private fun connect(url: String, password: String) {
        val s = Server(url, password)
        busy = true
        connectError = null
        bg.execute {
            try {
                val list = s.props()
                runOnUiThread {
                    prefs.edit().putString("url", s.base).putString("password", password).apply()
                    props = list
                    listError = null
                    busy = false
                    connecting = false
                }
            } catch (e: Exception) {
                runOnUiThread { busy = false; connectError = "Couldn't connect: ${e.message ?: e.javaClass.simpleName}" }
            }
        }
    }

    private fun load() {
        val s = server ?: run { connecting = true; return }
        loading = true
        bg.execute {
            try {
                val list = s.props()
                runOnUiThread { props = list; listError = null; loading = false }
            } catch (e: Exception) {
                val why = "Couldn't reach ${s.base}: ${e.message ?: e.javaClass.simpleName}"
                runOnUiThread {
                    loading = false
                    // Nothing to show yet: back to the server address. Otherwise keep the list and say so.
                    if (props.isEmpty()) { connectError = why; connecting = true } else listError = why
                }
            }
        }
    }

    private fun scan(p: PropSummary, keepGood: Boolean) {
        startActivity(Intent(this, ScanActivity::class.java).putExtra("prop", p.id).putExtra("keepGood", keepGood))
    }
}
