package io.github.spinbot.espectacle

import org.json.JSONArray
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL

class ApiException(message: String) : IOException(message)

/** Plain HTTP with JSON bodies. Call from a background thread. */
object Http {
    fun request(url: String, method: String = "GET", body: String? = null, bearer: String? = null,
                timeoutMs: Int = 8000): String {
        val c = URL(url).openConnection() as HttpURLConnection
        try {
            c.requestMethod = method
            c.connectTimeout = timeoutMs
            c.readTimeout = timeoutMs
            c.useCaches = false
            if (!bearer.isNullOrEmpty()) c.setRequestProperty("Authorization", "Bearer $bearer")
            val send = body ?: if (method == "POST" || method == "PUT") "{}" else null
            if (send != null) {
                c.doOutput = true
                c.setRequestProperty("Content-Type", "application/json")
                c.outputStream.use { it.write(send.toByteArray()) }
            }
            val code = c.responseCode
            val text = (if (code in 200..299) c.inputStream else c.errorStream)?.bufferedReader()?.use { it.readText() } ?: ""
            if (code !in 200..299) {
                val msg = try { JSONObject(text).optString("error") } catch (e: Exception) { "" }
                throw ApiException(when {
                    code == 401 -> "Wrong password"
                    msg.isNotEmpty() -> msg
                    else -> "HTTP $code"
                })
            }
            return text
        } finally {
            c.disconnect()
        }
    }
}

/** A controller, talked to directly over the LAN (as the iPhone app does) so LEDs light without delay. */
class Controller(private val host: String) {
    private fun post(path: String, timeoutMs: Int) = Http.request("http://$host$path", "POST", timeoutMs = timeoutMs)

    /** Scan mode: the controller stops its own effects and only shows what `solo` asks for. */
    fun setScan(on: Boolean) { post("/api/scan?on=${if (on) 1 else 0}", 4000) }

    /** Lights exactly one LED (index < 0: all dark). Returns once the LED has physically changed. */
    fun solo(string: Int, index: Int, value: Int) { post("/api/solo?i=$index&s=$string&v=$value", 2000) }

    /** Colour scans: lights these LEDs at once, each in its colour (0xRRGGBB), the rest dark. */
    fun soloColours(leds: List<Triple<Int, Int, Int>>) {
        val m = leds.joinToString(",") { (s, i, c) -> "$s.$i.${"%06x".format(c and 0xFFFFFF)}" }
        post("/api/solo?m=$m", 2000)
    }

    /** Whether the firmware lights several LEDs in colours at once (colour scans). */
    fun canScanColours(): Boolean = try {
        org.json.JSONObject(Http.request("http://$host/api/info", timeoutMs = 3000)).optBoolean("scanColor", false)
    } catch (e: Exception) { false }
}

data class PropSummary(val id: String, val name: String, val leds: Int, val drawn: Boolean, val scanned: Boolean, val good: Int)

class ScanJob(
    val id: String,
    val name: String,
    val targets: List<ScanTarget>,
    val strings: List<IntRange>,
    val allHosts: List<String>,
    val previous: List<MappedLED>?,
)

/** The ESPectacle server: it knows the props and their wiring, and stores the finished map. */
class Server(base: String, private val password: String) {
    val base: String = normalise(base)

    private fun get(path: String) = Http.request(base + path, bearer = password)

    fun props(): List<PropSummary> {
        val a = JSONArray(get("/api/scan/props"))
        return (0 until a.length()).map { a.getJSONObject(it) }.map {
            PropSummary(it.getString("id"), it.getString("name"), it.optInt("leds"), it.optBoolean("drawn"),
                it.optBoolean("scanned"), it.optInt("good"))
        }
    }

    fun job(id: String): ScanJob {
        val o = JSONObject(get("/api/scan/props/$id"))
        val t = o.getJSONArray("targets")
        val targets = (0 until t.length()).map {
            val x = t.getJSONObject(it)
            ScanTarget(it, x.getString("host"), x.getInt("string"), x.getInt("index"))
        }
        val s = o.getJSONArray("strings")
        val strings = (0 until s.length()).map { val r = s.getJSONArray(it); r.getInt(0) until r.getInt(1) }
        val h = o.getJSONArray("allHosts")
        val prev = o.optJSONArray("previous")?.let { p ->
            (0 until p.length()).map {
                val l = p.getJSONObject(it)
                MappedLED(l.optDouble("x").toFloat(), l.optDouble("y").toFloat(), l.optDouble("z").toFloat(),
                    l.optInt("quality"), l.optBoolean("rescan"))
            }
        }
        return ScanJob(o.getString("id"), o.getString("name"), targets, strings, (0 until h.length()).map { h.getString(it) }, prev)
    }

    /** Saves the map; the server then sends the new positions to the controllers. */
    fun saveMap(id: String, map: PropMap) {
        val leds = JSONArray()
        for (l in map.leds) leds.put(JSONObject().put("x", l.x.toDouble()).put("y", l.y.toDouble()).put("z", l.z.toDouble()).put("quality", l.quality))
        val body = JSONObject().put("map", JSONObject().put("height", map.height.toDouble()).put("radius", map.radius.toDouble()).put("leds", leds))
        Http.request("$base/api/scan/props/$id/map", "PUT", body.toString(), password, 15000)
    }

    /** A scan's labelled LED spot candidates (SpotModel.export), kept by the server for training. */
    fun uploadSpots(json: String) {
        Http.request("$base/api/scan/spots", "POST", json, password, 30000)
    }

    companion object {
        /** "192.168.1.10:8080" -> "http://192.168.1.10:8080", no trailing slash. */
        fun normalise(s: String): String {
            var b = s.trim().trimEnd('/')
            if (!b.startsWith("http://") && !b.startsWith("https://")) b = "http://$b"
            return b
        }
    }
}

class PropMap(val height: Float, val radius: Float, val leds: List<MappedLED>)
