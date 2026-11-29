package io.github.spinbot.espectacle

import java.nio.ByteBuffer

/** A bright spot that appeared since the previous frame, in full-resolution image pixels. */
data class Spot(val u: Float, val v: Float, val strength: Int)

/**
 * Finds the LED that was just lit: compares each frame's brightness (the camera image's Y plane) with
 * the previous one and returns the brightness-weighted centre of the biggest jump. A port of the
 * image analysis in ScanEngine.swift.
 */
class SpotFinder(private val stride: Int = 2) {
    private var prev = IntArray(0)
    private var cur = IntArray(0)
    private var havePrev = false

    fun reset() { havePrev = false }

    /**
     * Reads one frame and keeps it as the reference for the next. Returns the new spot, or null when
     * nothing lit up, there was no reference yet, or too much changed (camera moved, room light switched).
     */
    fun analyse(y: ByteBuffer, rowStride: Int, pixelStride: Int, width: Int, height: Int, threshold: Int): Spot? {
        val st = stride
        val sw = width / st; val sh = height / st
        if (sw <= 16 || sh <= 16) return null
        if (cur.size != sw * sh) {
            cur = IntArray(sw * sh); prev = IntArray(sw * sh); havePrev = false
        }
        var best = 0; var bx = 0; var by = 0; var over = 0
        for (yy in 0 until sh) {
            val row = yy * st * rowStride
            var i = yy * sw
            for (xx in 0 until sw) {
                val v = y.get(row + xx * st * pixelStride).toInt() and 0xFF
                cur[i] = v
                val d = v - prev[i]
                if (d > threshold) {
                    over++
                    if (d > best) { best = d; bx = xx; by = yy }
                }
                i++
            }
        }
        val hadPrev = havePrev
        val spot = if (hadPrev && best > 0 && over < sw * sh / 50) centre(sw, sh, bx, by, best) else null
        val t = prev; prev = cur; cur = t
        havePrev = true
        return spot
    }

    private fun centre(sw: Int, sh: Int, bx: Int, by: Int, best: Int): Spot? {
        var sx = 0f; var sy = 0f; var sum = 0f
        val half = best / 2; val r = 8
        for (yy in maxOf(0, by - r)..minOf(sh - 1, by + r)) {
            for (xx in maxOf(0, bx - r)..minOf(sw - 1, bx + r)) {
                val i = yy * sw + xx
                val d = cur[i] - prev[i]
                if (d >= half) { sx += xx * d.toFloat(); sy += yy * d.toFloat(); sum += d.toFloat() }
            }
        }
        if (sum <= 0f) return null
        return Spot((sx / sum + 0.5f) * stride, (sy / sum + 0.5f) * stride, best)
    }
}
