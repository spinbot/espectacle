package io.github.spinbot.espectacle

import kotlin.math.abs
import kotlin.math.exp
import kotlin.math.hypot
import kotlin.math.ln
import kotlin.math.min

/**
 * One place in a frame that might be the LED just lit: where (full-resolution pixels), how strong, what it
 * looks like (`f`, the features [SpotModel] scores) and a small picture of it (`patch`: 16 x 16 samples of
 * the frame, then the same of the frame before).
 */
class SpotCandidate(val u: Float, val v: Float, val strength: Int, val f: FloatArray, val patch: ByteArray)

/**
 * Picks the real LED among the bright spots that appeared in a frame. A small logistic model over a few
 * features of each spot (how bright, how big and round, whether it spills past its surroundings, how near
 * the LED before it was seen), starting from hand-set weights that behave like "the brightest spot wins".
 * After each pass it learns from that scan's own results: a spot whose ray passes through an LED located
 * from two sides was real, one well away from it wasn't. The weights are kept between scans.
 * A port of SpotModel.swift in the iOS app: keep them in step.
 */
class SpotModel {
    companion object {
        const val FEATURES = 9
        const val MAX_CANDIDATES = 4
        /** A spot scoring below this isn't taken as the LED at all. */
        const val ACCEPT = 0.25f
        const val PATCH = 16
        private const val R = 8                  // samples: a spot's surroundings, and how far apart candidates are
        /** Bias, then one weight per feature: brightness, brightness against the frame's brightest, size,
         *  roundness, spill past the surroundings, background, saturated, LED before seen nearby, how near. */
        val DEFAULTS = floatArrayOf(-3f, 2f, 4f, 0f, 0.5f, -1.5f, 0f, 0f, -0.5f, 1.5f)
        val NAMES = listOf("peak", "relative", "size", "fill", "spill", "background", "saturated", "hasPrior", "nearPrior")
        private const val MAX_SAMPLES = 30000

        /**
         * The candidates in a frame: the brightest jumps at least R samples apart (up to MAX_CANDIDATES),
         * from the `nHot` sample indices in `hot` that rose more than the threshold. `cur` and `prev` are
         * brightness per sample (`sw` x `sh`, every `stride`-th pixel); `best` the largest rise in the frame;
         * `prior` where the LED before this one was seen in this pass (full-resolution pixels), if it was.
         */
        fun candidates(cur: IntArray, prev: IntArray, sw: Int, sh: Int, hot: IntArray, nHot: Int, best: Int,
                       stride: Int, prior: Spot?): List<SpotCandidate> {
            if (nHot <= 0 || best <= 0) return emptyList()
            val keys = LongArray(nHot) { k -> val i = hot[k]; ((cur[i] - prev[i]).toLong() shl 32) or i.toLong() }
            keys.sort()
            val picks = ArrayList<Int>()
            for (k in nHot - 1 downTo 0) {
                val i = (keys[k] and 0xFFFFFFFFL).toInt()
                val x = i % sw; val y = i / sw
                if (picks.any { abs(it % sw - x) <= R && abs(it / sw - y) <= R }) continue
                picks.add(i)
                if (picks.size == MAX_CANDIDATES) break
            }
            return picks.mapNotNull { describe(cur, prev, sw, sh, it, best, stride, prior) }
        }

        private fun describe(cur: IntArray, prev: IntArray, sw: Int, sh: Int, i: Int, best: Int, stride: Int,
                             prior: Spot?): SpotCandidate? {
            val px = i % sw; val py = i / sw
            val peak = cur[i] - prev[i]
            val half = peak / 2
            var sx = 0f; var sy = 0f; var sum = 0f
            var area = 0; var minX = px; var maxX = px; var minY = py; var maxY = py
            var border = 0; var borderN = 0
            for (yy in py - R..py + R) for (xx in px - R..px + R) {
                val edge = abs(yy - py) == R || abs(xx - px) == R
                if (edge) borderN++
                if (yy < 0 || yy >= sh || xx < 0 || xx >= sw) continue
                val j = yy * sw + xx
                val d = cur[j] - prev[j]
                if (d >= half) {
                    sx += xx * d.toFloat(); sy += yy * d.toFloat(); sum += d.toFloat()
                    area++
                    if (xx < minX) minX = xx; if (xx > maxX) maxX = xx
                    if (yy < minY) minY = yy; if (yy > maxY) maxY = yy
                    if (edge) border++
                }
            }
            if (sum <= 0f) return null
            val u = (sx / sum + 0.5f) * stride
            val v = (sy / sum + 0.5f) * stride
            val f = FloatArray(FEATURES)
            f[0] = peak / 255f
            f[1] = min(1f, peak.toFloat() / best)
            f[2] = min(1f, (ln(1.0 + area) / ln(2.0)).toFloat() / 8f)
            f[3] = area.toFloat() / ((maxX - minX + 1) * (maxY - minY + 1))
            f[4] = border.toFloat() / borderN
            f[5] = prev[i] / 255f
            f[6] = if (cur[i] >= 250) 1f else 0f
            if (prior != null) {
                f[7] = 1f
                f[8] = exp(-hypot(u - prior.u, v - prior.v) / (0.05f * sw * stride))
            }
            val patch = ByteArray(PATCH * PATCH * 2)
            for (yy in 0 until PATCH) for (xx in 0 until PATCH) {
                val x = px - PATCH / 2 + xx; val y = py - PATCH / 2 + yy
                if (x < 0 || y < 0 || x >= sw || y >= sh) continue
                patch[yy * PATCH + xx] = cur[y * sw + x].toByte()
                patch[PATCH * PATCH + yy * PATCH + xx] = prev[y * sw + x].toByte()
            }
            return SpotCandidate(u, v, peak, f, patch)
        }

        /** Whether a spot's ray says it was the LED: 1 through the located LED, 0 well away, null unsure / not located. */
        fun label(origin: Vec3, dir: Vec3, led: SolvedLED?): Int? {
            if (led == null || led.quality != Quality.TRIANGULATED) return null
            val v = led.p - origin
            val t = v dot dir
            if (t < 0.1f) return 0
            val miss = (v - dir * t).length
            return when {
                miss <= 0.03f -> 1
                miss >= 0.10f -> 0
                else -> null
            }
        }

        private fun sigmoid(z: Float) = 1f / (1f + exp(-z))

        private const val B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"
        fun base64(b: ByteArray): String {
            val sb = StringBuilder((b.size + 2) / 3 * 4)
            var i = 0
            while (i < b.size) {
                val n = (b[i].toInt() and 0xFF shl 16) or
                    ((if (i + 1 < b.size) b[i + 1].toInt() and 0xFF else 0) shl 8) or
                    (if (i + 2 < b.size) b[i + 2].toInt() and 0xFF else 0)
                sb.append(B64[n shr 18 and 63]).append(B64[n shr 12 and 63])
                sb.append(if (i + 1 < b.size) B64[n shr 6 and 63] else '=')
                sb.append(if (i + 2 < b.size) B64[n and 63] else '=')
                i += 3
            }
            return sb.toString()
        }
    }

    /** The weights (bias first). Replaced whole, never changed in place, so any thread can read them. */
    @Volatile var weights: FloatArray = DEFAULTS.copyOf()

    fun score(f: FloatArray): Float {
        val w = weights
        var z = w[0]
        for (j in 0 until FEATURES) z += w[j + 1] * f[j]
        return sigmoid(z)
    }

    /** The candidate to take as the LED (its index), or -1 when none scores well enough. */
    fun choose(cands: List<SpotCandidate>): Int {
        var best = -1; var bestScore = ACCEPT
        for ((k, c) in cands.withIndex()) {
            val s = score(c.f)
            if (s >= bestScore) { best = k; bestScore = s }
        }
        return best
    }

    fun load(s: String?) {
        val w = s?.split(',')?.mapNotNull { it.trim().toFloatOrNull() } ?: return
        if (w.size == DEFAULTS.size && w.all { it.isFinite() }) weights = w.toFloatArray()
    }

    fun serialise(): String = weights.joinToString(",")

    // ---- learning from this scan ----

    class Sample(val led: Int, val origin: Vec3, val dir: Vec3, val f: FloatArray, val patch: ByteArray)

    private val samples = ArrayList<Sample>()
    /** Keep each spot's picture, to send to the server when the scan is saved (the phone setting; off by default). */
    @Volatile var capturePictures = false
    private val noPicture = ByteArray(0)

    fun clear() { samples.clear() }

    /** Remembers a frame's candidates for `led`, each with its ray. */
    fun add(led: Int, origin: Vec3, rays: List<Vec3>, cands: List<SpotCandidate>) {
        val keep = capturePictures
        for ((k, c) in cands.withIndex()) samples.add(Sample(led, origin, rays[k], c.f, if (keep) c.patch else noPicture))
        if (samples.size > MAX_SAMPLES) samples.subList(0, samples.size - MAX_SAMPLES / 2).clear()
    }

    /**
     * Labels the candidates from the solved LEDs and fits the weights to them (kept near the defaults, so
     * one odd scan can't undo them). Needs at least 15 real and 15 not-real spots; returns how many were used.
     */
    fun learn(solved: List<SolvedLED?>): Int {
        val xs = ArrayList<FloatArray>(); val ys = ArrayList<Int>()
        for (s in samples) {
            val y = label(s.origin, s.dir, solved.getOrNull(s.led)) ?: continue
            xs.add(s.f); ys.add(y)
        }
        if (xs.size > 6000) {                         // (a long scan: a spread of them, so a pass ends quickly)
            val keep = (0 until 6000).map { it * xs.size / 6000 }
            val kx = keep.map { xs[it] }; val ky = keep.map { ys[it] }
            xs.clear(); xs.addAll(kx); ys.clear(); ys.addAll(ky)
        }
        val np = ys.count { it == 1 }; val nn = ys.size - np
        if (np < 15 || nn < 15) return 0
        val wp = 0.5f / np; val wn = 0.5f / nn     // each kind counts as much in total
        val w = weights.copyOf()
        val g = FloatArray(w.size)
        val lambda = 0.02f; val rate = 2f
        repeat(300) {
            g.fill(0f)
            for (k in xs.indices) {
                val f = xs[k]
                var z = w[0]
                for (j in 0 until FEATURES) z += w[j + 1] * f[j]
                val e = (sigmoid(z) - ys[k]) * (if (ys[k] == 1) wp else wn)
                g[0] += e
                for (j in 0 until FEATURES) g[j + 1] += e * f[j]
            }
            for (j in w.indices) w[j] -= rate * (g[j] + lambda * (w[j] - DEFAULTS[j]))
        }
        if (w.all { it.isFinite() }) weights = w
        return xs.size
    }

    /**
     * The labelled candidates as JSON for the server (to train a better model later): at most 1500 of each
     * kind, each with its features and its picture (base64). Null when there are none, or pictures aren't kept.
     */
    fun export(solved: List<SolvedLED?>, platform: String): String? {
        if (!capturePictures) return null
        val pos = ArrayList<Sample>(); val neg = ArrayList<Sample>()
        for (s in samples) if (s.patch.isNotEmpty()) when (label(s.origin, s.dir, solved.getOrNull(s.led))) { 1 -> pos.add(s); 0 -> neg.add(s) }
        if (pos.isEmpty() && neg.isEmpty()) return null
        fun pick(l: List<Sample>) = if (l.size <= 1500) l else (0 until 1500).map { l[it * l.size / 1500] }
        val sb = StringBuilder()
        sb.append("{\"platform\":\"").append(platform).append("\",\"patch\":").append(PATCH)
        sb.append(",\"features\":[").append(NAMES.joinToString(",") { "\"$it\"" }).append("]")
        sb.append(",\"weights\":[").append(weights.joinToString(",")).append("],\"samples\":[")
        var first = true
        for ((y, l) in listOf(1 to pick(pos), 0 to pick(neg))) for (s in l) {
            if (!first) sb.append(',')
            first = false
            sb.append("{\"y\":").append(y).append(",\"f\":[")
            sb.append(s.f.joinToString(",") { "%.4f".format(java.util.Locale.ROOT, it) })
            sb.append("],\"c\":\"").append(base64(s.patch)).append("\"}")
        }
        sb.append("]}")
        return sb.toString()
    }
}
