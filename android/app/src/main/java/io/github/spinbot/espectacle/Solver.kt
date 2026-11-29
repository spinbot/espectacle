package io.github.spinbot.espectacle

import kotlin.math.abs
import kotlin.math.acos
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin
import kotlin.math.sqrt

/** Turns camera observations into 3D positions. A port of Solver.swift in the iOS app: keep them in step. */
object Solver {
    val minAngle = (5 * Math.PI / 180).toFloat()     // rays closer than this can't be triangulated
    const val rayTolerance = 0.05f                     // metres: how far a ray may miss the solution

    /** Point with the smallest summed squared distance to all rays. */
    fun closestPoint(rays: List<Observation>): Vec3? {
        // Sum of (I - d dᵀ) and (I - d dᵀ) o, solved as a 3x3 system (in doubles).
        val a = DoubleArray(9)
        val b = DoubleArray(3)
        for (r in rays) {
            val d = doubleArrayOf(r.dir.x.toDouble(), r.dir.y.toDouble(), r.dir.z.toDouble())
            val o = doubleArrayOf(r.origin.x.toDouble(), r.origin.y.toDouble(), r.origin.z.toDouble())
            for (i in 0..2) for (j in 0..2) {
                val m = (if (i == j) 1.0 else 0.0) - d[i] * d[j]
                a[i * 3 + j] += m
                b[i] += m * o[j]
            }
        }
        val det = a[0] * (a[4] * a[8] - a[5] * a[7]) - a[1] * (a[3] * a[8] - a[5] * a[6]) + a[2] * (a[3] * a[7] - a[4] * a[6])
        if (abs(det) <= 1e-6) return null
        val inv = doubleArrayOf(
            a[4] * a[8] - a[5] * a[7], a[2] * a[7] - a[1] * a[8], a[1] * a[5] - a[2] * a[4],
            a[5] * a[6] - a[3] * a[8], a[0] * a[8] - a[2] * a[6], a[2] * a[3] - a[0] * a[5],
            a[3] * a[7] - a[4] * a[6], a[1] * a[6] - a[0] * a[7], a[0] * a[4] - a[1] * a[3],
        )
        val x = (inv[0] * b[0] + inv[1] * b[1] + inv[2] * b[2]) / det
        val y = (inv[3] * b[0] + inv[4] * b[1] + inv[5] * b[2]) / det
        val z = (inv[6] * b[0] + inv[7] * b[1] + inv[8] * b[2]) / det
        return Vec3(x.toFloat(), y.toFloat(), z.toFloat())
    }

    fun distance(p: Vec3, r: Observation): Float {
        val v = p - r.origin
        return (v - r.dir * (v dot r.dir)).length
    }

    fun maxAngle(rays: List<Observation>): Float {
        var minDot = 1f
        for (i in rays.indices) for (j in i + 1 until rays.size) minDot = min(minDot, rays[i].dir dot rays[j].dir)
        return acos(max(-1f, min(1f, minDot)))
    }

    /** Best estimate for a single LED from everything seen of it. */
    fun solve(obs: List<Observation>): SolvedLED? {
        // 1. Triangulate from two or more viewpoints, discarding rays that disagree
        //    (a reflection in a bauble or window, or the camera being bumped).
        val rays = obs.toMutableList()
        while (rays.size >= 2 && maxAngle(rays) >= minAngle) {
            val p = closestPoint(rays) ?: break
            val dists = rays.map { distance(p, it) }
            val worst = dists.indices.maxByOrNull { dists[it] }!!
            if (dists[worst] <= rayTolerance) {
                if (rays.all { (p - it.origin) dot it.dir > 0.1f }) return SolvedLED(p, Quality.TRIANGULATED)
                break
            }
            if (rays.size == 2) break
            rays.removeAt(worst)
        }
        // 2. Otherwise fall back to depth along a single ray.
        val hits = obs.mapNotNull { it.depth }
        if (hits.isNotEmpty()) {
            return SolvedLED(Vec3(median(hits.map { it.x }), median(hits.map { it.y }), median(hits.map { it.z })), Quality.DEPTH)
        }
        return null
    }

    fun median(v: List<Float>): Float {
        val s = v.sorted()
        val n = s.size
        return if (n % 2 == 1) s[n / 2] else (s[n / 2 - 1] + s[n / 2]) / 2
    }

    class Result(val leds: MutableList<SolvedLED?>, val limitIgnored: Boolean)

    /**
     * Solves every LED, removes implausible results and fills the gaps. `strings` are the index ranges of
     * each physical wire; `maxStep` the furthest two neighbouring LEDs can be apart (metres). `fixed`
     * positions override measurements and are never rejected.
     */
    fun solveAll(observations: List<List<Observation>>, strings: List<IntRange>, maxStep: Float,
                 fixed: Map<Int, Vec3> = emptyMap()): Result {
        val out: MutableList<SolvedLED?> = observations.map { solve(it) }.toMutableList()
        for ((i, p) in fixed) if (i in out.indices) out[i] = SolvedLED(p, Quality.TRIANGULATED)
        val ignored = rejectUnreachable(out, strings, maxStep)
        for ((i, p) in fixed) if (i in out.indices) out[i] = SolvedLED(p, Quality.TRIANGULATED)
        fillGaps(out, strings)
        return Result(out, ignored)
    }

    /**
     * Discards LEDs that can't be where they were measured: two LEDs k apart on the wire can never be more
     * than k × maxStep apart. Keeps the longest run of LEDs that are all within reach of the one before.
     * Returns true if the limit had to be ignored (fewer than half the LEDs fit it).
     */
    fun rejectUnreachable(out: MutableList<SolvedLED?>, strings: List<IntRange>, maxStep: Float): Boolean {
        if (maxStep <= 0f) return false
        var ignored = false
        for (range in strings) {
            val idx = range.filter { out[it] != null && out[it]!!.quality != Quality.INTERPOLATED }
            if (idx.size < 3) continue
            val best = IntArray(idx.size) { 1 }
            val from = IntArray(idx.size) { -1 }
            for (a in 1 until idx.size) {
                val pa = out[idx[a]]!!.p
                var b = a - 1
                val lowest = max(0, a - 80)
                while (b >= lowest) {
                    if (best[b] + 1 > best[a] && pa.distance(out[idx[b]]!!.p) <= maxStep * (idx[a] - idx[b])) {
                        best[a] = best[b] + 1
                        from[a] = b
                    }
                    b--
                }
            }
            var end = best.indices.maxByOrNull { best[it] }!!
            if (best[end] * 2 < idx.size) { ignored = true; continue }
            val keep = HashSet<Int>()
            while (end >= 0) { keep.add(idx[end]); end = from[end] }
            for (i in idx) if (i !in keep) out[i] = null
        }
        return ignored
    }

    /** Fills unseen LEDs by interpolating between measured neighbours on the same wire. */
    fun fillGaps(out: MutableList<SolvedLED?>, strings: List<IntRange>) {
        for (range in strings) {
            for (i in range) {
                if (out[i] != null) continue
                val prev = nearestMeasured(out, i, -1, range)
                val next = nearestMeasured(out, i, 1, range)
                if (prev != null && next != null) {
                    val t = (i - prev).toFloat() / (next - prev)
                    val a = out[prev]!!.p; val b = out[next]!!.p
                    out[i] = SolvedLED(a + (b - a) * t, Quality.INTERPOLATED)
                } else {
                    val k = prev ?: next
                    if (k != null) out[i] = SolvedLED(out[k]!!.p, Quality.INTERPOLATED)
                }
            }
        }
    }

    private fun nearestMeasured(out: List<SolvedLED?>, from: Int, step: Int, range: IntRange): Int? {
        var k = from + step
        while (k in range) {
            val s = out[k]
            if (s != null && s.quality != Quality.INTERPOLATED) return k
            k += step
        }
        return null
    }

    /** A turn about the vertical axis plus a shift, taking this scan's world coordinates into the prop's saved ones. */
    class Alignment(val cs: Float, val sn: Float, var t: Vec3) {
        fun toLocal(p: Vec3) = Vec3(p.x * cs - p.z * sn, p.y, p.x * sn + p.z * cs) + t
        fun toWorld(q: Vec3): Vec3 { val d = q - t; return Vec3(d.x * cs + d.z * sn, d.y, -d.x * sn + d.z * cs) }
    }

    /** Lines a new scan up with a saved one using LEDs located in both (Y is up in both spaces). */
    fun align(pairs: List<Pair<Vec3, Vec3>>): Alignment? {    // (world, local)
        fun fit(ps: List<Pair<Vec3, Vec3>>): Alignment {
            val n = ps.size.toFloat()
            val wc = ps.fold(Vec3.ZERO) { s, p -> s + p.first } / n
            val lc = ps.fold(Vec3.ZERO) { s, p -> s + p.second } / n
            var dotSum = 0f; var crossSum = 0f
            for ((w, l) in ps) {
                val a = w - wc; val b = l - lc
                dotSum += b.x * a.x + b.z * a.z
                crossSum += b.z * a.x - b.x * a.z
            }
            val th = atan2(crossSum, dotSum)
            val al = Alignment(cos(th), sin(th), Vec3.ZERO)
            al.t = lc - al.toLocal(wc)
            return al
        }
        if (pairs.size < 4) return null
        var al = fit(pairs)
        val res = pairs.map { al.toLocal(it.first).distance(it.second) }
        val limit = max(0.08f, 2.5f * median(res))
        val good = pairs.filterIndexed { i, _ -> res[i] <= limit }
        if (good.size < 4) return null
        al = fit(good)
        val rms = sqrt(good.fold(0f) { s, p -> val d = al.toLocal(p.first).distance(p.second); s + d * d } / good.size)
        return if (rms <= 0.08f) al else null
    }

    class PropSpace(val points: List<SolvedLED?>, val height: Float, val radius: Float)

    /**
     * World coordinates to the prop's own space: origin on the ground under the middle of the prop, Y up,
     * +Z pointing at where the user stood for the first pass (so "left to right" matches what they see).
     */
    fun propSpace(world: List<SolvedLED?>, viewer: Vec3?): PropSpace? {
        val measured = world.filterNotNull().filter { it.quality != Quality.INTERPOLATED }
        if (measured.isEmpty()) return null
        val n = measured.size.toFloat()
        val cx = measured.fold(0f) { s, l -> s + l.p.x } / n
        val cz = measured.fold(0f) { s, l -> s + l.p.z } / n
        val minY = measured.minOf { it.p.y }
        var theta = 0f
        if (viewer != null) {
            val dx = viewer.x - cx; val dz = viewer.z - cz
            if (dx * dx + dz * dz > 0.01f) theta = atan2(dx, dz)
        }
        val c = cos(theta); val s = sin(theta)
        var height = 0.1f; var radius = 0.05f
        val pts = world.map { led ->
            if (led == null) return@map null
            val x = led.p.x - cx; val y = led.p.y - minY; val z = led.p.z - cz
            val q = Vec3(x * c - z * s, max(0f, y), x * s + z * c)
            height = max(height, q.y)
            radius = max(radius, sqrt(q.x * q.x + q.z * q.z))
            SolvedLED(q, led.quality)
        }
        return PropSpace(pts, height, radius)
    }
}
