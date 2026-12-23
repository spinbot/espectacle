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
    val minAngle = (8 * Math.PI / 180).toFloat()     // rays closer than this can't be triangulated
    const val rayTolerance = 0.05f                     // metres: how far a ray may miss the solution
    /** Metres: how far along the rays the point may be out (nearly parallel rays that miss a little meet far off). */
    const val maxDepthError = 0.10f
    /** Two rays only: nothing to cross-check them, so they need a wider angle (a 2 cm slip at 15° is about 8 cm). */
    val twoRayAngle = (15 * Math.PI / 180).toFloat()
    /** Metres: a triangulated point this much nearer or further than the depth seen along its rays is a mix-up. */
    const val depthDisagree = 0.35f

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
                // How far the point could be out along the rays: the miss over the sine of the widest angle.
                // (the miss is at least what the camera's tracking can slip by, ~1.5 cm, even when the rays meet exactly)
                val angle = maxAngle(rays)
                val depthError = max(dists[worst], 0.015f) / max(sin(angle), 0.001f)
                if (rays.all { (p - it.origin) dot it.dir > 0.1f } && depthError <= maxDepthError && agreesWithDepth(p, rays) &&
                    (rays.size > 2 || angle >= twoRayAngle))
                    return SolvedLED(p, Quality.TRIANGULATED)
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

    /** Whether a triangulated point is about as far along its rays as the depth measured (when there is any). */
    fun agreesWithDepth(p: Vec3, rays: List<Observation>): Boolean {
        val diffs = rays.mapNotNull { r -> r.depth?.let { abs(((p - r.origin) dot r.dir) - it.distance(r.origin)) } }
        return diffs.isEmpty() || median(diffs) <= depthDisagree
    }

    fun median(v: List<Float>): Float {
        val s = v.sorted()
        val n = s.size
        return if (n % 2 == 1) s[n / 2] else (s[n / 2 - 1] + s[n / 2]) / 2
    }

    class Result(val leds: MutableList<SolvedLED?>, val limitIgnored: Boolean, val limitUsed: Float)

    /**
     * Solves every LED, removes implausible results, fills the gaps and fits each wire as a whole. `strings` are the index ranges of
     * each physical wire; `maxStep` the furthest two neighbouring LEDs can be apart (metres). `fixed`
     * positions override measurements and are never rejected.
     */
    fun solveAll(observations: List<List<Observation>>, strings: List<IntRange>, maxStep: Float,
                 fixed: Map<Int, Vec3> = emptyMap()): Result {
        val out: MutableList<SolvedLED?> = observations.map { solve(it) }.toMutableList()
        for ((i, p) in fixed) if (i in out.indices) out[i] = SolvedLED(p, Quality.TRIANGULATED)
        val r = rejectUnreachable(out, strings, maxStep)
        for ((i, p) in fixed) if (i in out.indices) out[i] = SolvedLED(p, Quality.TRIANGULATED)
        fillGaps(out, strings)
        refineStrands(out, observations, strings, r.second, fixed)
        return Result(out, r.first, r.second)
    }

    // ---------- Fitting each wire as a whole (keep in step with Solver.swift) ----------

    private const val raySigma = 0.015         // metres: how far a good ray misses its LED (tracking slip)
    private const val rayRobust = 0.03         // beyond this a ray counts less and less (a reflection, a bump)
    private const val depthSigma = 0.10        // LiDAR / depth along a ray: noisy in foliage
    private const val depthRobust = 0.15
    private const val maxMove = 0.04f          // a "good" LED the wire moves further than this was wrong

    /**
     * Fits each wire as one strand: every LED stays close to the camera rays that saw it, neighbours on the
     * wire are never further apart than the wire's spacing, and the strand is kept smooth. An LED's position
     * along its rays (the part triangulation gets wrong when the views are nearly parallel, and that a single
     * view can't give) then comes from its neighbours. Afterwards a "good" LED the wire had to move away
     * from where its rays meet is marked estimated (so it is scanned again), and an LED whose rays from
     * well-separated views meet where the wire put it is marked good. The spacing is measured from the
     * wire's good neighbours (at most `maxStep` when that's set); a wire with too few is left as it is.
     */
    fun refineStrands(out: MutableList<SolvedLED?>, observations: List<List<Observation>>, strings: List<IntRange>,
                      maxStep: Float, fixed: Map<Int, Vec3> = emptyMap()) {
        for (range in strings) {
            val n = range.last - range.first + 1
            if (n < 3 || range.any { out[it] == null }) continue
            // The spacing: neighbours both seen from two sides, a little above the typical gap.
            val gaps = ArrayList<Float>()
            for (i in range.first until range.last) {
                val a = out[i]!!; val b = out[i + 1]!!
                if (a.quality == Quality.TRIANGULATED && b.quality == Quality.TRIANGULATED) gaps.add(a.p.distance(b.p))
            }
            var step = if (gaps.size >= 4) gaps.sorted()[min(gaps.size - 1, gaps.size * 3 / 4)] * 1.15f else maxStep
            if (maxStep > 0f) step = min(step, maxStep)
            if (step < 0.005f) continue
            val x = Array(n) { k -> out[range.first + k]!!.p.let { doubleArrayOf(it.x.toDouble(), it.y.toDouble(), it.z.toDouble()) } }
            val start = Array(n) { k -> x[k].copyOf() }
            val stiff = Array(n) { DoubleArray(9) }
            val wS = 1.0 / (step.toDouble() * step)
            for (iter in 0 until 40) {
                for (k in 0 until n) fitLED(k, x, stiff[k], observations[range.first + k], fixed[range.first + k], wS)
                repeat(4) { keepSpacing(x, stiff, step.toDouble()) }
            }
            repeat(20) { keepSpacing(x, stiff, step.toDouble()) }
            for (k in 0 until n) {
                val i = range.first + k
                val p = Vec3(x[k][0].toFloat(), x[k][1].toFloat(), x[k][2].toFloat())
                val f = fixed[i]
                if (f != null) { out[i] = SolvedLED(f, Quality.TRIANGULATED); continue }
                val moved = Vec3(start[k][0].toFloat(), start[k][1].toFloat(), start[k][2].toFloat()).distance(p)
                val inliers = observations[i].filter { ((p - it.origin) dot it.dir) > 0.1f && distance(p, it) <= rayTolerance }
                val was = out[i]!!.quality
                val agree = inliers.size >= 2 && maxAngle(inliers) >= twoRayAngle &&
                    (closestPoint(inliers)?.distance(p) ?: 1f) <= 0.03f
                val q = when {
                    was == Quality.TRIANGULATED -> if (inliers.size >= 2 && moved <= maxMove) Quality.TRIANGULATED else Quality.INTERPOLATED
                    agree -> Quality.TRIANGULATED
                    was == Quality.DEPTH -> if (inliers.isNotEmpty()) Quality.DEPTH else Quality.INTERPOLATED
                    else -> was
                }
                out[i] = SolvedLED(p, q)
            }
        }
    }

    /** Moves one LED to where its rays, depth and neighbours together want it; keeps how firmly it is held. */
    private fun fitLED(k: Int, x: Array<DoubleArray>, a: DoubleArray, obs: List<Observation>, fixed: Vec3?, wS: Double) {
        if (fixed != null) {
            x[k][0] = fixed.x.toDouble(); x[k][1] = fixed.y.toDouble(); x[k][2] = fixed.z.toDouble()
            for (j in 0 until 9) a[j] = if (j % 4 == 0) 1e9 else 0.0
            return
        }
        val n = x.size
        val b = DoubleArray(3)
        a.fill(0.0)
        // Smooth: towards the middle of its neighbours (at an end, the line through the next two).
        val m: DoubleArray? = when {
            k > 0 && k < n - 1 -> DoubleArray(3) { (x[k - 1][it] + x[k + 1][it]) / 2 }
            k == 0 && n > 2 -> DoubleArray(3) { 2 * x[1][it] - x[2][it] }
            k == n - 1 && n > 2 -> DoubleArray(3) { 2 * x[n - 2][it] - x[n - 3][it] }
            else -> null
        }
        val ws = if (m != null) wS else 1e-6
        val target = m ?: x[k]
        for (j in 0..2) { a[j * 4] += ws; b[j] += ws * target[j] }
        val wR = 1.0 / (raySigma * raySigma)
        val wD = 1.0 / (depthSigma * depthSigma)
        for (r in obs) {
            val d = doubleArrayOf(r.dir.x.toDouble(), r.dir.y.toDouble(), r.dir.z.toDouble())
            val o = doubleArrayOf(r.origin.x.toDouble(), r.origin.y.toDouble(), r.origin.z.toDouble())
            val v = DoubleArray(3) { x[k][it] - o[it] }
            val t = v[0] * d[0] + v[1] * d[1] + v[2] * d[2]
            if (t < 0.1) continue
            val miss = sqrt(max(0.0, v[0] * v[0] + v[1] * v[1] + v[2] * v[2] - t * t))
            val w = wR / (1 + (miss / rayRobust) * (miss / rayRobust))
            for (i in 0..2) for (j in 0..2) {
                val pm = (if (i == j) 1.0 else 0.0) - d[i] * d[j]
                a[i * 3 + j] += w * pm
                b[i] += w * pm * o[j]
            }
            val hit = r.depth ?: continue
            val th = sqrt((hit.x - r.origin.x).toDouble().let { it * it } + (hit.y - r.origin.y).toDouble().let { it * it } +
                (hit.z - r.origin.z).toDouble().let { it * it })
            val e = t - th
            val wd = wD / (1 + (e / depthRobust) * (e / depthRobust))
            val along = d[0] * o[0] + d[1] * o[1] + d[2] * o[2] + th
            for (i in 0..2) {
                for (j in 0..2) a[i * 3 + j] += wd * d[i] * d[j]
                b[i] += wd * d[i] * along
            }
        }
        val p = solve3(a, b) ?: return
        x[k][0] = p[0]; x[k][1] = p[1]; x[k][2] = p[2]
    }

    /** Pulls neighbours that are further apart than `step` together, the more loosely held one moving more. */
    private fun keepSpacing(x: Array<DoubleArray>, stiff: Array<DoubleArray>, step: Double) {
        for (k in 0 until x.size - 1) {
            val p = x[k]; val q = x[k + 1]
            val d = DoubleArray(3) { q[it] - p[it] }
            val len = sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2])
            if (len <= step) continue
            val u = DoubleArray(3) { d[it] / len }
            val kp = held(stiff[k], u); val kq = held(stiff[k + 1], u)
            val excess = len - step
            val mp = excess * kq / (kp + kq); val mq = excess * kp / (kp + kq)
            for (j in 0..2) { p[j] += u[j] * mp; q[j] -= u[j] * mq }
        }
    }

    private fun held(a: DoubleArray, u: DoubleArray): Double {
        var s = 0.0
        for (i in 0..2) for (j in 0..2) s += u[i] * a[i * 3 + j] * u[j]
        return max(s, 1e-6)
    }

    private fun solve3(a: DoubleArray, b: DoubleArray): DoubleArray? {
        val det = a[0] * (a[4] * a[8] - a[5] * a[7]) - a[1] * (a[3] * a[8] - a[5] * a[6]) + a[2] * (a[3] * a[7] - a[4] * a[6])
        if (abs(det) < 1e-12) return null
        val inv = doubleArrayOf(
            a[4] * a[8] - a[5] * a[7], a[2] * a[7] - a[1] * a[8], a[1] * a[5] - a[2] * a[4],
            a[5] * a[6] - a[3] * a[8], a[0] * a[8] - a[2] * a[6], a[2] * a[3] - a[0] * a[5],
            a[3] * a[7] - a[4] * a[6], a[1] * a[6] - a[0] * a[7], a[0] * a[4] - a[1] * a[3],
        )
        return DoubleArray(3) { (inv[it * 3] * b[0] + inv[it * 3 + 1] * b[1] + inv[it * 3 + 2] * b[2]) / det }
    }

    /**
     * Discards LEDs that can't be where they were measured: two LEDs k apart on the wire can never be more
     * than k × maxStep apart. Keeps the longest run of LEDs that are all within reach of the one before.
     * When the limit is clearly too small for a wire (fewer than half its LEDs fit), the wire's own spacing is
     * measured and a limit a little above it used instead. Returns (ignored: even that didn't fit, the largest limit used).
     */
    fun rejectUnreachable(out: MutableList<SolvedLED?>, strings: List<IntRange>, maxStep: Float): Pair<Boolean, Float> {
        if (maxStep <= 0f) return Pair(false, maxStep)
        var ignored = false
        var used = maxStep
        for (range in strings) {
            val idx = range.filter { out[it] != null && out[it]!!.quality != Quality.INTERPOLATED }
            if (idx.size < 3) continue
            var step = maxStep
            if (longestRun(out, idx, step).size * 2 < idx.size) {
                val per = ArrayList<Float>()
                for (a in 1 until idx.size) if (idx[a] - idx[a - 1] <= 3)
                    per.add(out[idx[a]]!!.p.distance(out[idx[a - 1]]!!.p) / (idx[a] - idx[a - 1]))
                if (per.size >= 3) {
                    val s = per.sorted()
                    step = max(maxStep, s[min(s.size - 1, s.size * 6 / 10)] * 1.5f)
                }
            }
            val keep = longestRun(out, idx, step)
            if (keep.size * 2 < idx.size) { ignored = true; continue }
            used = max(used, step)
            for (i in idx) if (i !in keep) out[i] = null
        }
        return Pair(ignored, used)
    }

    /** The longest run of measured LEDs (`idx`, in wire order) each within `maxStep` per LED of the one before it. */
    private fun longestRun(out: List<SolvedLED?>, idx: List<Int>, maxStep: Float): Set<Int> {
        if (idx.size < 2) return idx.toSet()
        run {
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
            val keep = HashSet<Int>()
            while (end >= 0) { keep.add(idx[end]); end = from[end] }
            return keep
        }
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
