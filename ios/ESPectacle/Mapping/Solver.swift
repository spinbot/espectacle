import Foundation
import simd

/// One sighting of one LED: a ray from the camera through the bright spot,
/// plus the LiDAR hit along that ray if the phone has LiDAR.
struct Observation {
    var origin: SIMD3<Float>
    var dir: SIMD3<Float>           // unit length, world space
    var lidar: SIMD3<Float>?        // world space
    var strength: Float             // brightness change that triggered the detection (0..255)
    var pass: Int
}

struct SolvedLED {
    var p: SIMD3<Float>
    var quality: MapQuality
}

/// Turns camera observations into 3D positions.
enum Solver {
    static let minAngle: Float = 8 * .pi / 180     // rays closer than this can't be triangulated
    static let rayTolerance: Float = 0.05          // metres: how far a ray may miss the solution
    /// Metres: how far along the rays the point may be out. Rays from nearly the same direction meet far from
    /// where they really cross when they miss by a little (a 2 cm miss at 8° is about 14 cm along them).
    static let maxDepthError: Float = 0.10
    /// Two rays only: nothing to cross-check them, so they need a wider angle (a 2 cm slip at 15° is about 8 cm).
    static let twoRayAngle: Float = 15 * .pi / 180
    /// Metres: a triangulated point this much nearer or further than what LiDAR saw along its rays is a mix-up.
    static let lidarDisagree: Float = 0.35

    /// Point with the smallest summed squared distance to all rays.
    static func closestPoint(to rays: [Observation]) -> SIMD3<Float>? {
        var a = simd_float3x3(0)
        var b = SIMD3<Float>(repeating: 0)
        for r in rays {
            let d = r.dir
            // I - d·dᵀ projects onto the plane perpendicular to the ray
            let m = matrix_identity_float3x3 - simd_float3x3(columns: (d * d.x, d * d.y, d * d.z))
            a += m
            b += m * r.origin
        }
        guard abs(a.determinant) > 1e-6 else { return nil }
        return a.inverse * b
    }

    static func distance(_ p: SIMD3<Float>, to r: Observation) -> Float {
        let v = p - r.origin
        return simd_length(v - r.dir * simd_dot(v, r.dir))
    }

    static func maxAngle(_ rays: [Observation]) -> Float {
        var minDot: Float = 1
        for i in 0..<rays.count {
            for j in (i + 1)..<rays.count {
                minDot = min(minDot, simd_dot(rays[i].dir, rays[j].dir))
            }
        }
        return acos(max(-1, min(1, minDot)))
    }

    /// Best estimate for a single LED from everything seen of it.
    static func solve(_ obs: [Observation]) -> SolvedLED? {
        // 1. Triangulate from two or more viewpoints, discarding rays that disagree
        //    (a reflection in a bauble or window, or the camera being bumped).
        var rays = obs
        while rays.count >= 2, maxAngle(rays) >= minAngle {
            guard let p = closestPoint(to: rays) else { break }
            let dists = rays.map { distance(p, to: $0) }
            let worst = dists.indices.max { dists[$0] < dists[$1] }!
            if dists[worst] <= rayTolerance {
                let inFront = rays.allSatisfy { simd_dot(p - $0.origin, $0.dir) > 0.1 }
                // How far the point could be out along the rays: the miss over the sine of the widest angle.
                // (the miss is at least what the camera's tracking can slip by, ~1.5 cm, even when the rays meet exactly)
                let angle = maxAngle(rays)
                let depthError = max(dists[worst], 0.015) / max(sin(angle), 0.001)
                if inFront && depthError <= maxDepthError && agreesWithLidar(p, rays) && (rays.count > 2 || angle >= twoRayAngle) {
                    return SolvedLED(p: p, quality: .triangulated)
                }
                break
            }
            if rays.count == 2 { break }
            rays.remove(at: worst)
        }

        // 2. Otherwise fall back to LiDAR depth along a single ray.
        let hits = obs.compactMap { $0.lidar }
        if !hits.isEmpty {
            return SolvedLED(p: SIMD3(median(hits.map { $0.x }), median(hits.map { $0.y }), median(hits.map { $0.z })),
                             quality: .lidar)
        }
        return nil
    }

    /// Whether a triangulated point is about as far along its rays as LiDAR measured (when it measured anything).
    static func agreesWithLidar(_ p: SIMD3<Float>, _ rays: [Observation]) -> Bool {
        let diffs = rays.compactMap { r -> Float? in
            guard let hit = r.lidar else { return nil }
            return abs(simd_dot(p - r.origin, r.dir) - simd_distance(hit, r.origin))
        }
        return diffs.isEmpty || median(diffs) <= lidarDisagree
    }

    static func median(_ v: [Float]) -> Float {
        let s = v.sorted()
        let n = s.count
        return n % 2 == 1 ? s[n / 2] : (s[n / 2 - 1] + s[n / 2]) / 2
    }

    /// Solves every LED, removes implausible results, fills the gaps and fits each wire as a whole.
    /// `strings` are the index ranges of each physical wire. `maxStep` is the furthest two
    /// neighbouring LEDs on a wire can be apart (metres); `limitIgnored` reports that it
    /// was clearly too small for this wire and was not applied.
    /// `fixed` are positions the user set by hand: they override measurements and are never rejected.
    static func solveAll(_ observations: [[Observation]], strings: [Range<Int>], maxStep: Float,
                         fixed: [Int: SIMD3<Float>] = [:])
        -> (leds: [SolvedLED?], limitIgnored: Bool, limitUsed: Float) {
        var out: [SolvedLED?] = observations.map { solve($0) }
        for (i, p) in fixed where out.indices.contains(i) { out[i] = SolvedLED(p: p, quality: .triangulated) }
        let r = rejectUnreachable(&out, strings: strings, maxStep: maxStep)
        for (i, p) in fixed where out.indices.contains(i) { out[i] = SolvedLED(p: p, quality: .triangulated) }
        fillGaps(&out, strings: strings)
        refineStrands(&out, observations, strings: strings, maxStep: r.used, fixed: fixed)
        return (out, r.ignored, r.used)
    }

    /// Steps along each wire and discards LEDs that can't be where they were measured:
    /// two LEDs k apart on the wire can never be more than k × `maxStep` apart in space.
    /// Rather than trusting whichever LED comes first, this keeps the longest run of LEDs
    /// that are all within reach of the one before them, so a single bad LED doesn't
    /// condemn the good ones after it. When the limit is clearly too small for a wire (fewer than half its LEDs
    /// fit), the wire's own spacing is measured and a limit a little above it is used instead; `used` is the
    /// largest limit used, `ignored` true if even that didn't fit.
    @discardableResult
    static func rejectUnreachable(_ out: inout [SolvedLED?], strings: [Range<Int>], maxStep: Float) -> (ignored: Bool, used: Float) {
        guard maxStep > 0 else { return (false, maxStep) }
        var ignored = false, used = maxStep
        for range in strings {
            let idx = range.filter { out[$0] != nil && out[$0]!.quality != .interpolated }
            guard idx.count >= 3 else { continue }
            var step = maxStep
            if let run = longestRun(out, idx, step), run.count * 2 < idx.count {
                // Too small for this wire: its typical spacing (neighbours measured close together on the wire).
                var per: [Float] = []
                for a in 1..<idx.count where idx[a] - idx[a - 1] <= 3 {
                    per.append(simd_distance(out[idx[a]]!.p, out[idx[a - 1]]!.p) / Float(idx[a] - idx[a - 1]))
                }
                if per.count >= 3 {
                    let s = per.sorted()
                    step = max(maxStep, s[min(s.count - 1, s.count * 6 / 10)] * 1.5)
                }
            }
            guard let run = longestRun(out, idx, step), run.count * 2 >= idx.count else {
                ignored = true                       // (even the wire's own spacing doesn't fit: leave it)
                continue
            }
            used = max(used, step)
            for i in idx where !run.contains(i) { out[i] = nil }
        }
        return (ignored, used)
    }

    /// The longest run of measured LEDs (`idx`, in wire order) each within `maxStep` per LED of the one before it.
    private static func longestRun(_ out: [SolvedLED?], _ idx: [Int], _ maxStep: Float) -> Set<Int>? {
        guard idx.count >= 2 else { return nil }
        var best = [Int](repeating: 1, count: idx.count)    // longest valid run ending at each LED
        var from = [Int](repeating: -1, count: idx.count)
        for a in 1..<idx.count {
            let pa = out[idx[a]]!.p
            var b = a - 1
            let lowest = max(0, a - 80)
            while b >= lowest {
                if best[b] + 1 > best[a],
                   simd_distance(pa, out[idx[b]]!.p) <= maxStep * Float(idx[a] - idx[b]) {
                    best[a] = best[b] + 1
                    from[a] = b
                }
                b -= 1
            }
        }
        var end = best.indices.max { best[$0] < best[$1] }!
        var keep = Set<Int>()
        while end >= 0 {
            keep.insert(idx[end])
            end = from[end]
        }
        return keep
    }

    /// Fills unseen LEDs by interpolating between measured neighbours on the same wire.
    static func fillGaps(_ out: inout [SolvedLED?], strings: [Range<Int>]) {
        for range in strings {
            for i in range where out[i] == nil {
                let prev = nearestKnown(out, from: i, step: -1, in: range, maxGap: .max, measuredOnly: true)
                let next = nearestKnown(out, from: i, step: 1, in: range, maxGap: .max, measuredOnly: true)
                if let a = prev, let b = next {
                    let t = Float(i - a) / Float(b - a)
                    out[i] = SolvedLED(p: simd_mix(out[a]!.p, out[b]!.p, SIMD3(repeating: t)), quality: .interpolated)
                } else if let k = prev ?? next {
                    out[i] = SolvedLED(p: out[k]!.p, quality: .interpolated)
                }
            }
        }
    }

    // MARK: - Fitting each wire as a whole (keep in step with Solver.kt)

    private static let raySigma = 0.015         // metres: how far a good ray misses its LED (tracking slip)
    private static let rayRobust = 0.03         // beyond this a ray counts less and less (a reflection, a bump)
    private static let depthSigma = 0.10        // LiDAR along a ray: noisy in foliage
    private static let depthRobust = 0.15
    private static let maxMove: Float = 0.04    // a "good" LED the wire moves further than this was wrong

    /// Fits each wire as one strand: every LED stays close to the camera rays that saw it, neighbours on the
    /// wire are never further apart than the wire's spacing, and the strand is kept smooth. An LED's position
    /// along its rays (the part triangulation gets wrong when the views are nearly parallel, and that a single
    /// view can't give) then comes from its neighbours. Afterwards a "good" LED the wire had to move away
    /// from where its rays meet is marked estimated (so it is scanned again), and an LED whose rays from
    /// well-separated views meet where the wire put it is marked good. The spacing is measured from the
    /// wire's good neighbours (at most `maxStep` when that's set); a wire with too few is left as it is.
    static func refineStrands(_ out: inout [SolvedLED?], _ observations: [[Observation]], strings: [Range<Int>],
                              maxStep: Float, fixed: [Int: SIMD3<Float>] = [:]) {
        for range in strings {
            let n = range.count
            guard n >= 3, range.allSatisfy({ out[$0] != nil }) else { continue }
            // The spacing: neighbours both seen from two sides, a little above the typical gap.
            var gaps: [Float] = []
            for i in range.lowerBound..<(range.upperBound - 1) {
                let a = out[i]!, b = out[i + 1]!
                if a.quality == .triangulated && b.quality == .triangulated { gaps.append(simd_distance(a.p, b.p)) }
            }
            var step = gaps.count >= 4 ? gaps.sorted()[min(gaps.count - 1, gaps.count * 3 / 4)] * 1.15 : maxStep
            if maxStep > 0 { step = min(step, maxStep) }
            guard step >= 0.005 else { continue }
            var x = range.map { SIMD3<Double>(out[$0]!.p) }
            let start = x
            var stiff = [simd_double3x3](repeating: simd_double3x3(0), count: n)
            let wS = 1.0 / (Double(step) * Double(step))
            for _ in 0..<40 {
                for k in 0..<n {
                    fitLED(k, &x, &stiff[k], observations[range.lowerBound + k], fixed[range.lowerBound + k], wS)
                }
                for _ in 0..<4 { keepSpacing(&x, stiff, Double(step)) }
            }
            for _ in 0..<20 { keepSpacing(&x, stiff, Double(step)) }
            for k in 0..<n {
                let i = range.lowerBound + k
                let p = SIMD3<Float>(x[k])
                if let f = fixed[i] { out[i] = SolvedLED(p: f, quality: .triangulated); continue }
                let moved = simd_distance(SIMD3<Float>(start[k]), p)
                let inliers = observations[i].filter { simd_dot(p - $0.origin, $0.dir) > 0.1 && distance(p, to: $0) <= rayTolerance }
                let was = out[i]!.quality
                let meet = closestPoint(to: inliers).map { simd_distance($0, p) } ?? 1
                let agree = inliers.count >= 2 && maxAngle(inliers) >= twoRayAngle && meet <= 0.03
                let q: MapQuality
                if was == .triangulated {
                    q = inliers.count >= 2 && moved <= maxMove ? .triangulated : .interpolated
                } else if agree {
                    q = .triangulated
                } else if was == .lidar {
                    q = inliers.isEmpty ? .interpolated : .lidar
                } else {
                    q = was
                }
                out[i] = SolvedLED(p: p, quality: q)
            }
        }
    }

    /// Moves one LED to where its rays, LiDAR and neighbours together want it; keeps how firmly it is held.
    private static func fitLED(_ k: Int, _ x: inout [SIMD3<Double>], _ held: inout simd_double3x3, _ obs: [Observation],
                               _ fixed: SIMD3<Float>?, _ wS: Double) {
        if let f = fixed {
            x[k] = SIMD3<Double>(f)
            held = simd_double3x3(diagonal: SIMD3<Double>(repeating: 1e9))
            return
        }
        let n = x.count
        // Smooth: towards the middle of its neighbours (at an end, the line through the next two).
        var m: SIMD3<Double>? = nil
        if k > 0 && k < n - 1 { m = (x[k - 1] + x[k + 1]) / 2 }
        else if k == 0 && n > 2 { m = 2 * x[1] - x[2] }
        else if k == n - 1 && n > 2 { m = 2 * x[n - 2] - x[n - 3] }
        let ws = m != nil ? wS : 1e-6
        var a = simd_double3x3(diagonal: SIMD3<Double>(repeating: ws))
        var b = ws * (m ?? x[k])
        let wR = 1 / (raySigma * raySigma), wD = 1 / (depthSigma * depthSigma)
        for r in obs {
            let d = SIMD3<Double>(r.dir), o = SIMD3<Double>(r.origin)
            let v = x[k] - o
            let t = simd_dot(v, d)
            if t < 0.1 { continue }
            let miss = max(0, simd_length_squared(v) - t * t).squareRoot()
            let w = wR / (1 + (miss / rayRobust) * (miss / rayRobust))
            let ddT = simd_double3x3(columns: (d * d.x, d * d.y, d * d.z))
            let perp = matrix_identity_double3x3 - ddT
            a += w * perp
            b += w * (perp * o)
            guard let hit = r.lidar else { continue }
            let th = Double(simd_distance(hit, r.origin))
            let e = t - th
            let wd = wD / (1 + (e / depthRobust) * (e / depthRobust))
            a += wd * ddT
            b += (wd * (simd_dot(d, o) + th)) * d
        }
        held = a
        guard abs(a.determinant) >= 1e-12 else { return }
        x[k] = a.inverse * b
    }

    /// Pulls neighbours that are further apart than `step` together, the more loosely held one moving more.
    private static func keepSpacing(_ x: inout [SIMD3<Double>], _ stiff: [simd_double3x3], _ step: Double) {
        for k in 0..<(x.count - 1) {
            let d = x[k + 1] - x[k]
            let len = simd_length(d)
            if len <= step { continue }
            let u = d / len
            let kp = max(simd_dot(u, stiff[k] * u), 1e-6), kq = max(simd_dot(u, stiff[k + 1] * u), 1e-6)
            let excess = len - step
            x[k] += u * (excess * kq / (kp + kq))
            x[k + 1] -= u * (excess * kp / (kp + kq))
        }
    }

    /// Rotation about the vertical axis plus a translation, taking this scan's ARKit
    /// world coordinates into the plant's saved coordinates.
    struct Alignment {
        var cs: Float
        var sn: Float
        var t: SIMD3<Float>

        func toLocal(_ p: SIMD3<Float>) -> SIMD3<Float> {
            SIMD3(p.x * cs - p.z * sn, p.y, p.x * sn + p.z * cs) + t
        }
        func toWorld(_ q: SIMD3<Float>) -> SIMD3<Float> {
            let d = q - t
            return SIMD3(d.x * cs + d.z * sn, d.y, -d.x * sn + d.z * cs)
        }
    }

    /// Lines a new scan up with a saved one using LEDs located in both.
    /// Both spaces have Y up (gravity), so only a turn about Y and a shift are unknown.
    static func align(_ pairs: [(world: SIMD3<Float>, local: SIMD3<Float>)]) -> Alignment? {
        func fit(_ ps: [(world: SIMD3<Float>, local: SIMD3<Float>)]) -> Alignment {
            let n = Float(ps.count)
            let wc = ps.reduce(SIMD3<Float>(repeating: 0)) { $0 + $1.world } / n
            let lc = ps.reduce(SIMD3<Float>(repeating: 0)) { $0 + $1.local } / n
            var dotSum: Float = 0, crossSum: Float = 0
            for p in ps {
                let a = p.world - wc, b = p.local - lc
                dotSum += b.x * a.x + b.z * a.z
                crossSum += b.z * a.x - b.x * a.z
            }
            let th = atan2(crossSum, dotSum)
            var al = Alignment(cs: cos(th), sn: sin(th), t: SIMD3(repeating: 0))
            al.t = lc - al.toLocal(wc)
            return al
        }
        guard pairs.count >= 4 else { return nil }
        var al = fit(pairs)
        // Drop anchors that don't agree (a mis-detected LED), then fit again.
        let res = pairs.map { simd_distance(al.toLocal($0.world), $0.local) }
        let limit = max(0.08, 2.5 * median(res))
        let good = zip(pairs, res).filter { $0.1 <= limit }.map { $0.0 }
        guard good.count >= 4 else { return nil }
        al = fit(good)
        let rms = (good.reduce(Float(0)) { $0 + simd_distance_squared(al.toLocal($1.world), $1.local) } / Float(good.count)).squareRoot()
        return rms <= 0.08 ? al : nil
    }

    private static func nearestKnown(_ out: [SolvedLED?], from i: Int, step: Int, in range: Range<Int>,
                                     maxGap: Int, measuredOnly: Bool = false) -> Int? {
        var k = i + step
        var gap = 1
        while range.contains(k), gap <= maxGap {
            if let s = out[k], !measuredOnly || s.quality != .interpolated { return k }
            k += step
            gap += 1
        }
        return nil
    }

    /// Converts ARKit world coordinates to the plant's own space: origin on the ground
    /// under the middle of the plant, Y up, +Z pointing at where the user stood
    /// for the first pass (so "left to right" effects match what they see).
    static func treeSpace(_ world: [SolvedLED?], viewer: SIMD3<Float>?)
        -> (points: [SolvedLED?], height: Float, radius: Float)? {
        let measured = world.compactMap { $0 }.filter { $0.quality != .interpolated }
        guard !measured.isEmpty else { return nil }

        let n = Float(measured.count)
        let cx = measured.reduce(Float(0)) { $0 + $1.p.x } / n
        let cz = measured.reduce(Float(0)) { $0 + $1.p.z } / n
        let minY = measured.map { $0.p.y }.min()!

        var theta: Float = 0
        if let v = viewer {
            let dx = v.x - cx, dz = v.z - cz
            if dx * dx + dz * dz > 0.01 { theta = atan2(dx, dz) }
        }
        let c = cos(theta), s = sin(theta)

        var height: Float = 0.1, radius: Float = 0.05
        let pts: [SolvedLED?] = world.map { led in
            guard let led else { return nil }
            let x = led.p.x - cx, y = led.p.y - minY, z = led.p.z - cz
            let q = SIMD3<Float>(x * c - z * s, max(0, y), x * s + z * c)
            height = max(height, q.y)
            radius = max(radius, (q.x * q.x + q.z * q.z).squareRoot())
            return SolvedLED(p: q, quality: led.quality)
        }
        return (pts, height, radius)
    }
}
