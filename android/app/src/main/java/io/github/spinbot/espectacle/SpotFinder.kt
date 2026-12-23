package io.github.spinbot.espectacle

import java.nio.ByteBuffer

/** A bright spot that appeared since the previous frame, in full-resolution image pixels. */
data class Spot(val u: Float, val v: Float, val strength: Int)

/** The camera image's chroma planes (U and V, half resolution), for colour scans. */
class Chroma(val u: ByteBuffer, val v: ByteBuffer, val rowStride: Int, val pixelStride: Int)

/**
 * Finds the LED that was just lit: compares each frame's brightness (the camera image's Y plane) with
 * the previous one, takes the few biggest jumps as candidates and lets [SpotModel] pick the real one
 * (brightness-weighted centre). A port of the image analysis in ScanEngine.swift.
 */
class SpotFinder(private val stride: Int = 2) {
    private var prev = IntArray(0)
    private var cur = IntArray(0)
    private var hot = IntArray(0)            // samples that rose more than the threshold this frame
    private var havePrev = false
    /** The last single-LED frame's candidates, and which was taken (-1: none). */
    var candidates: List<SpotCandidate> = emptyList(); private set
    var chosen = -1; private set
    private var prevC = IntArray(0)          // colour scans: R, G, B per sample, as prev / cur
    private var curC = IntArray(0)
    private var havePrevC = false

    fun reset() { havePrev = false; havePrevC = false }

    /**
     * Reads one frame and keeps it as the reference for the next. With `chroma` it keeps colours too, and
     * `colours` > 1 (a colour step: red, green, blue LEDs lit together) returns one spot per colour, in that
     * order; otherwise the one new spot, picked by `model` (`prior`: where the LED before was seen). A spot
     * is null when nothing lit up, there was no reference yet, or too much changed (camera moved, room light
     * switched).
     */
    fun analyse(y: ByteBuffer, rowStride: Int, pixelStride: Int, width: Int, height: Int, threshold: Int,
                chroma: Chroma? = null, colours: Int = 0, model: SpotModel = SpotModel(), prior: Spot? = null): List<Spot?> {
        val st = stride
        val sw = width / st; val sh = height / st
        if (sw <= 16 || sh <= 16) return listOf(null)
        if (cur.size != sw * sh) {
            cur = IntArray(sw * sh); prev = IntArray(sw * sh); havePrev = false
            hot = IntArray(sw * sh / 50 + 1)
        }
        var best = 0; var over = 0; var nHot = 0
        for (yy in 0 until sh) {
            val row = yy * st * rowStride
            var i = yy * sw
            for (xx in 0 until sw) {
                val v = y.get(row + xx * st * pixelStride).toInt() and 0xFF
                cur[i] = v
                val d = v - prev[i]
                if (d > threshold) {
                    over++
                    if (nHot < hot.size) hot[nHot++] = i
                    if (d > best) best = d
                }
                i++
            }
        }
        // Colours: the chroma planes are half resolution, so each luma sample (every 2nd pixel) has its own.
        val hasC = chroma != null && st == 2
        if (hasC) {
            if (curC.size != sw * sh * 3) { curC = IntArray(sw * sh * 3); prevC = IntArray(sw * sh * 3); havePrevC = false }
            val c = chroma!!
            for (yy in 0 until sh) {
                val lrow = yy * st * rowStride
                val crow = yy * c.rowStride
                var o = yy * sw * 3
                for (xx in 0 until sw) {
                    val yv = y.get(lrow + xx * st * pixelStride).toInt() and 0xFF
                    val ci = crow + xx * c.pixelStride
                    if (ci >= c.u.limit() || ci >= c.v.limit()) { o += 3; continue }
                    val cb = (c.u.get(ci).toInt() and 0xFF) - 128
                    val cr = (c.v.get(ci).toInt() and 0xFF) - 128
                    curC[o] = (yv + (1436 * cr shr 10)).coerceIn(0, 255)
                    curC[o + 1] = (yv - ((352 * cb + 731 * cr) shr 10)).coerceIn(0, 255)
                    curC[o + 2] = (yv + (1815 * cb shr 10)).coerceIn(0, 255)
                    o += 3
                }
            }
        }
        val hadPrev = havePrev; val hadPrevC = havePrevC
        val calm = hadPrev && over < sw * sh / 50
        candidates = emptyList(); chosen = -1
        val spots: List<Spot?> = if (colours > 1) {
            (0 until colours).map { k -> if (calm && hasC && hadPrevC) colourSpot(k, sw, sh, threshold) else null }
        } else if (calm && best > 0) {
            // (cur and prev are swapped after analyse: this runs before that)
            candidates = SpotModel.candidates(cur, prev, sw, sh, hot, nHot, best, stride, prior)
            chosen = model.choose(candidates)
            listOf(candidates.getOrNull(chosen)?.let { Spot(it.u, it.v, it.strength) })
        } else {
            listOf(null)
        }
        val t = prev; prev = cur; cur = t
        havePrev = true
        if (hasC) { val tc = prevC; prevC = curC; curC = tc; havePrevC = true }
        return spots
    }

    /**
     * A colour step's spot for one LED: where its colour (0 red, 1 green, 2 blue) rose most while the other
     * two didn't (a white change, or another colour, doesn't count), brightness-weighted.
     */
    private fun colourSpot(k: Int, sw: Int, sh: Int, thr: Int): Spot? {
        val o1 = (k + 1) % 3; val o2 = (k + 2) % 3
        fun score(i: Int): Int {
            val d = curC[i * 3 + k] - prevC[i * 3 + k]
            if (d <= thr) return 0
            val a = maxOf(0, curC[i * 3 + o1] - prevC[i * 3 + o1])
            val b = maxOf(0, curC[i * 3 + o2] - prevC[i * 3 + o2])
            return maxOf(0, d - (a + b) / 2)
        }
        var best = 0; var bx = 0; var by = 0
        for (yy in 0 until sh) for (xx in 0 until sw) {
            val v = score(yy * sw + xx)
            if (v > best) { best = v; bx = xx; by = yy }
        }
        if (best <= thr / 2) return null
        var sx = 0f; var sy = 0f; var sum = 0f
        val half = best / 2; val r = 8
        for (yy in maxOf(0, by - r)..minOf(sh - 1, by + r)) {
            for (xx in maxOf(0, bx - r)..minOf(sw - 1, bx + r)) {
                val v = score(yy * sw + xx)
                if (v >= half) { sx += xx * v.toFloat(); sy += yy * v.toFloat(); sum += v.toFloat() }
            }
        }
        if (sum <= 0f) return null
        return Spot((sx / sum + 0.5f) * stride, (sy / sum + 0.5f) * stride, best)
    }
}
