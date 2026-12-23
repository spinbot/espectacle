import Foundation
import simd

/// One place in a frame that might be the LED just lit: where (full-resolution pixels), how strong, what it
/// looks like (`f`, the features `SpotModel` scores) and a small picture of it (`patch`: 16 x 16 samples of
/// the frame, then the same of the frame before).
struct SpotCandidate {
    var u: Float
    var v: Float
    var strength: Int
    var f: [Float]
    var patch: [UInt8]
}

/// Picks the real LED among the bright spots that appeared in a frame. A small logistic model over a few
/// features of each spot (how bright, how big and round, whether it spills past its surroundings, how near
/// the LED before it was seen), starting from hand-set weights that behave like "the brightest spot wins".
/// After each pass it learns from that scan's own results: a spot whose ray passes through an LED located
/// from two sides was real, one well away from it wasn't. The weights are kept between scans.
/// SpotModel.kt in the Android app is a port of this: keep them in step.
final class SpotModel {
    static let featureCount = 9
    static let maxCandidates = 4
    /// A spot scoring below this isn't taken as the LED at all.
    static let accept: Float = 0.25
    static let patchSize = 16
    private static let r = 8                    // samples: a spot's surroundings, and how far apart candidates are
    /// Bias, then one weight per feature: brightness, brightness against the frame's brightest, size,
    /// roundness, spill past the surroundings, background, saturated, LED before seen nearby, how near.
    static let defaults: [Float] = [-3, 2, 4, 0, 0.5, -1.5, 0, 0, -0.5, 1.5]
    static let names = ["peak", "relative", "size", "fill", "spill", "background", "saturated", "hasPrior", "nearPrior"]
    private static let maxSamples = 30000
    private static let storeKey = "spotModelWeights"

    private let lock = NSLock()
    private var w: [Float]
    private var samples: [Sample] = []
    /// Keep each spot's picture, to send to the server when the scan is saved (the phone setting; off by default).
    var capturePictures = false

    struct Sample {
        var led: Int
        var origin: SIMD3<Float>
        var dir: SIMD3<Float>
        var f: [Float]
        var patch: [UInt8]
    }

    init() {
        let saved = (UserDefaults.standard.array(forKey: Self.storeKey) as? [Double])?.map { Float($0) }
        w = (saved?.count == Self.defaults.count && saved!.allSatisfy { $0.isFinite }) ? saved! : Self.defaults
    }

    var weights: [Float] { lock.lock(); defer { lock.unlock() }; return w }

    /// Keeps what was learnt for the next scan.
    func save() { UserDefaults.standard.set(weights.map { Double($0) }, forKey: Self.storeKey) }

    func score(_ f: [Float]) -> Float { Self.score(f, weights) }

    private static func score(_ f: [Float], _ w: [Float]) -> Float {
        var z = w[0]
        for j in 0..<featureCount { z += w[j + 1] * f[j] }
        return 1 / (1 + exp(-z))
    }

    /// The candidate to take as the LED (its index), or -1 when none scores well enough.
    func choose(_ cands: [SpotCandidate]) -> Int {
        let w = weights
        var best = -1, bestScore = Self.accept
        for (k, c) in cands.enumerated() {
            let s = Self.score(c.f, w)
            if s >= bestScore { best = k; bestScore = s }
        }
        return best
    }

    // MARK: - Candidates

    /// The candidates in a frame: the brightest jumps at least `r` samples apart (up to `maxCandidates`),
    /// from the first `nHot` sample indices in `hot` that rose more than the threshold. `cur` and `prev` are
    /// brightness per sample (`sw` x `sh`, every `stride`-th pixel); `best` the largest rise in the frame;
    /// `prior` where the LED before this one was seen in this pass (full-resolution pixels), if it was.
    static func candidates(cur: [UInt8], prev: [UInt8], sw: Int, sh: Int, hot: [Int32], nHot: Int, best: Int,
                           stride: Int, prior: SIMD2<Float>?) -> [SpotCandidate] {
        guard nHot > 0, best > 0 else { return [] }
        var keys = (0..<nHot).map { k -> Int64 in
            let i = Int(hot[k])
            return Int64(Int(cur[i]) - Int(prev[i])) << 32 | Int64(i)
        }
        keys.sort()
        var picks: [Int] = []
        for k in (0..<nHot).reversed() {
            let i = Int(keys[k] & 0xFFFF_FFFF)
            let x = i % sw, y = i / sw
            if picks.contains(where: { abs($0 % sw - x) <= r && abs($0 / sw - y) <= r }) { continue }
            picks.append(i)
            if picks.count == maxCandidates { break }
        }
        return picks.compactMap { describe(cur: cur, prev: prev, sw: sw, sh: sh, i: $0, best: best, stride: stride, prior: prior) }
    }

    private static func describe(cur: [UInt8], prev: [UInt8], sw: Int, sh: Int, i: Int, best: Int, stride: Int,
                                 prior: SIMD2<Float>?) -> SpotCandidate? {
        let px = i % sw, py = i / sw
        let peak = Int(cur[i]) - Int(prev[i])
        let half = peak / 2
        var sx: Float = 0, sy: Float = 0, sum: Float = 0
        var area = 0, minX = px, maxX = px, minY = py, maxY = py
        var border = 0, borderN = 0
        for yy in (py - r)...(py + r) {
            for xx in (px - r)...(px + r) {
                let edge = abs(yy - py) == r || abs(xx - px) == r
                if edge { borderN += 1 }
                if yy < 0 || yy >= sh || xx < 0 || xx >= sw { continue }
                let j = yy * sw + xx
                let d = Int(cur[j]) - Int(prev[j])
                if d >= half {
                    sx += Float(xx) * Float(d); sy += Float(yy) * Float(d); sum += Float(d)
                    area += 1
                    minX = min(minX, xx); maxX = max(maxX, xx)
                    minY = min(minY, yy); maxY = max(maxY, yy)
                    if edge { border += 1 }
                }
            }
        }
        guard sum > 0 else { return nil }
        let u = (sx / sum + 0.5) * Float(stride)
        let v = (sy / sum + 0.5) * Float(stride)
        var f = [Float](repeating: 0, count: featureCount)
        f[0] = Float(peak) / 255
        f[1] = min(1, Float(peak) / Float(best))
        f[2] = min(1, Float(log2(1 + Double(area))) / 8)
        f[3] = Float(area) / Float((maxX - minX + 1) * (maxY - minY + 1))
        f[4] = Float(border) / Float(borderN)
        f[5] = Float(prev[i]) / 255
        f[6] = cur[i] >= 250 ? 1 : 0
        if let prior {
            f[7] = 1
            f[8] = exp(-simd_distance(SIMD2(u, v), prior) / (0.05 * Float(sw * stride)))
        }
        let n = patchSize
        var patch = [UInt8](repeating: 0, count: n * n * 2)
        for yy in 0..<n {
            for xx in 0..<n {
                let x = px - n / 2 + xx, y = py - n / 2 + yy
                if x < 0 || y < 0 || x >= sw || y >= sh { continue }
                patch[yy * n + xx] = cur[y * sw + x]
                patch[n * n + yy * n + xx] = prev[y * sw + x]
            }
        }
        return SpotCandidate(u: u, v: v, strength: peak, f: f, patch: patch)
    }

    // MARK: - Learning from this scan

    /// Whether a spot's ray says it was the LED: 1 through the located LED, 0 well away, nil unsure / not located.
    static func label(origin: SIMD3<Float>, dir: SIMD3<Float>, led: SolvedLED?) -> Int? {
        guard let led, led.quality == .triangulated else { return nil }
        let v = led.p - origin
        let t = simd_dot(v, dir)
        if t < 0.1 { return 0 }
        let miss = simd_length(v - dir * t)
        if miss <= 0.03 { return 1 }
        if miss >= 0.10 { return 0 }
        return nil
    }

    func clear() { lock.lock(); samples = []; lock.unlock() }

    /// Remembers a frame's candidates for `led`, each with its ray.
    func add(led: Int, origin: SIMD3<Float>, rays: [SIMD3<Float>], _ cands: [SpotCandidate]) {
        let keep = capturePictures
        lock.lock(); defer { lock.unlock() }
        for (k, c) in cands.enumerated() {
            samples.append(Sample(led: led, origin: origin, dir: rays[k], f: c.f, patch: keep ? c.patch : []))
        }
        if samples.count > Self.maxSamples { samples.removeFirst(samples.count - Self.maxSamples / 2) }
    }

    /// Labels the candidates from the solved LEDs and fits the weights to them (kept near the defaults, so
    /// one odd scan can't undo them). Needs at least 15 real and 15 not-real spots; returns how many were used.
    @discardableResult
    func learn(_ solved: [SolvedLED?]) -> Int {
        lock.lock()
        var xs: [[Float]] = [], ys: [Float] = []
        for s in samples {
            guard let y = Self.label(origin: s.origin, dir: s.dir, led: s.led < solved.count ? solved[s.led] : nil) else { continue }
            xs.append(s.f); ys.append(Float(y))
        }
        var w = self.w
        lock.unlock()
        if xs.count > 6000 {                          // (a long scan: a spread of them, so a pass ends quickly)
            let keep = (0..<6000).map { $0 * xs.count / 6000 }
            xs = keep.map { xs[$0] }; ys = keep.map { ys[$0] }
        }
        let np = ys.filter { $0 == 1 }.count, nn = ys.count - np
        guard np >= 15, nn >= 15 else { return 0 }
        let wp = 0.5 / Float(np), wn = 0.5 / Float(nn)      // each kind counts as much in total
        let lambda: Float = 0.02, rate: Float = 2
        var g = [Float](repeating: 0, count: w.count)
        for _ in 0..<300 {
            for j in g.indices { g[j] = 0 }
            for k in xs.indices {
                let f = xs[k]
                var z = w[0]
                for j in 0..<Self.featureCount { z += w[j + 1] * f[j] }
                let e = (1 / (1 + exp(-z)) - ys[k]) * (ys[k] == 1 ? wp : wn)
                g[0] += e
                for j in 0..<Self.featureCount { g[j + 1] += e * f[j] }
            }
            for j in w.indices { w[j] -= rate * (g[j] + lambda * (w[j] - Self.defaults[j])) }
        }
        guard w.allSatisfy({ $0.isFinite }) else { return 0 }
        lock.lock(); self.w = w; lock.unlock()
        return xs.count
    }

    /// The labelled candidates as JSON for the server (to train a better model later): at most 1500 of each
    /// kind, each with its features and its picture (base64). Nil when there are none, or pictures aren't kept.
    func export(_ solved: [SolvedLED?], platform: String) -> Data? {
        guard capturePictures else { return nil }
        lock.lock()
        var pos: [Sample] = [], neg: [Sample] = []
        for s in samples where !s.patch.isEmpty {
            switch Self.label(origin: s.origin, dir: s.dir, led: s.led < solved.count ? solved[s.led] : nil) {
            case 1: pos.append(s)
            case 0: neg.append(s)
            default: break
            }
        }
        let w = self.w
        lock.unlock()
        guard !pos.isEmpty || !neg.isEmpty else { return nil }
        func pick(_ l: [Sample]) -> [Sample] { l.count <= 1500 ? l : (0..<1500).map { l[$0 * l.count / 1500] } }
        var out: [[String: Any]] = []
        for (y, l) in [(1, pick(pos)), (0, pick(neg))] {
            for s in l {
                out.append(["y": y, "f": s.f.map { (Double($0) * 10000).rounded() / 10000 }, "c": Data(s.patch).base64EncodedString()])
            }
        }
        let body: [String: Any] = ["platform": platform, "patch": Self.patchSize, "features": Self.names,
                                   "weights": w.map { Double($0) }, "samples": out]
        return try? JSONSerialization.data(withJSONObject: body)
    }
}
