import Foundation

/// Turns a show's tracks into the flat segment list the controllers play:
/// for every zone (plant), which clip is showing when. Tracks lower in the list win where
/// they overlap; "All plants" tracks apply to every zone, plant tracks to their own zone.
enum ShowCompiler {
    struct Segment: Equatable {
        var zone: Int
        var t0: Int         // ms
        var t1: Int
        var p0: Int         // ms: when the clip's animation started (its start time)
        var fx, pal, bri, scl, rate: Int
        var c1, c2: Int
        var mode: Int           // 1: each plant on its own, 2: the group as one plant (FRAME_* in effects.h)
        var group: [Int]        // the group's box, seven integers (used with mode 2)
        var dir: [Int]? = nil   // direction of travel (4096 == 1), nil = the effect's default
        var text: String? = nil     // text effects (Marquee, Countdown): the clip's text
        var target: Double? = nil   // countdown: ms since 1970 (nil: next Christmas)
        var curve: [[Double]]? = nil    // brightness curve points (see ClipCurve)
        var curveMode = 0               // 1: once over curveSpan ms from p0, 2: again every curveSpan ms
        var curveSpan = 0

        /// Nineteen integers, or twenty-three with the direction (hasDir, dx, dy, dz; firmware 1.6+).
        func ints(withDirection: Bool) -> [Int] {
            let base = [zone, t0, t1, p0, fx, pal, bri, scl, rate, c1, c2, mode] + group
            guard withDirection else { return base }
            return base + (dir.map { [1] + $0 } ?? [0, 0, 0, 0])
        }
    }

    /// One cycle takes 16777216 / rate ms on the controller (see FxParams.rate).
    static func rate(forCycle seconds: Double) -> Int {
        let ms = max(seconds, 0.001) * 1000
        return Int((16_777_216 / ms).rounded()).clamped(to: 1...65535)
    }

    /// `groupFrame` gives the box around a set of plants (empty: all plants).
    static func compile(_ show: Show, plants: [Plant], zoneOf: (Int) -> Int,
                        otherZone: Int, groupFrame: ([UUID]) -> [Int]) -> [Segment] {
        let unitFrame = [0, 0, 0, 2048, -2048, 4096, 2048]
        var frames: [UUID: [Int]] = [:]       // track id -> group box
        for t in show.tracks where t.together { frames[t.id] = groupFrame(t.targets) }

        // Zones in use: one per plant, plus the zone for LEDs that aren't on any plant.
        var zones: [(zone: Int, plant: UUID?)] = plants.enumerated().map { (zoneOf($0.offset), $0.element.id) }
        zones.append((otherZone, nil))
        var seenZone = Set<Int>()
        zones = zones.filter { seenZone.insert($0.zone).inserted }

        var out: [Segment] = []
        for (zone, plantID) in zones.sorted(by: { $0.zone < $1.zone }) {
            // Clips that can show on this zone, with their track priority.
            var clips: [(prio: Int, clip: ShowClip, track: ShowTrack)] = []
            for (prio, track) in show.tracks.enumerated() where !track.muted {
                // LEDs on no plant only follow "all plants" tracks.
                guard track.plays(on: plantID) && (plantID != nil || track.targets.isEmpty) else { continue }
                for c in track.clips where c.duration > 0.001 { clips.append((prio, c, track)) }
            }
            guard !clips.isEmpty else { continue }

            func ms(_ s: Double) -> Int { max(0, Int((s * 1000).rounded())) }
            var cuts = Set<Int>()
            for c in clips { cuts.insert(ms(c.clip.start)); cuts.insert(ms(c.clip.end)) }
            let times = cuts.sorted()

            for (a, b) in zip(times, times.dropFirst()) where b > a {
                // Highest priority wins; within a track, the clip that started later.
                let active = clips.filter { ms($0.clip.start) <= a && ms($0.clip.end) >= b }
                guard let win = active.max(by: { ($0.prio, $0.clip.start) < ($1.prio, $1.clip.start) }) else { continue }
                let c = win.clip
                var seg = Segment(zone: zone, t0: a, t1: b, p0: ms(c.start), fx: c.fx, pal: c.pal, bri: c.bri,
                                  scl: c.scl, rate: rate(forCycle: c.cycle(bpm: show.bpm)), c1: c.c1, c2: c.c2,
                                  mode: win.track.together ? 2 : 1,
                                  group: win.track.together ? (frames[win.track.id] ?? unitFrame) : unitFrame,
                                  dir: c.dirVector,
                                  text: TextPicture.isText(c.fx) ? (c.text ?? "") : nil,
                                  target: c.fx == 202 ? c.target : nil)
                if let cv = c.curve {
                    let cycle = cv.everyCycle
                    let span = cycle ? Int((c.cycle(bpm: show.bpm) * 1000).rounded()) : ms(c.duration)
                    if span > 0 { seg.curve = cv.tidyPoints; seg.curveMode = cycle ? 2 : 1; seg.curveSpan = span }
                }
                if var last = out.last, last.zone == zone, last.t1 == a,
                   last.p0 == seg.p0, last.fx == seg.fx, last.pal == seg.pal, last.bri == seg.bri,
                   last.scl == seg.scl, last.rate == seg.rate, last.c1 == seg.c1, last.c2 == seg.c2,
                   last.mode == seg.mode, last.group == seg.group, last.dir == seg.dir,
                   last.text == seg.text, last.target == seg.target, last.curve == seg.curve,
                   last.curveMode == seg.curveMode, last.curveSpan == seg.curveSpan {
                    last.t1 = b             // same clip continuing: extend
                    out[out.count - 1] = last
                } else {
                    out.append(seg)
                }
            }
        }
        return out
    }

    /// A show as controllers that draw text effects themselves take it (firmware 1.15+): 29 integers per
    /// segment (the 23 with directions, then text number, picture box and countdown target) and the texts.
    struct TextUpload {
        var ints: [[Int]]
        var texts: [String]
        var id: UInt32
    }

    /// Nil when the show has no text clips. `geo` is every controller's geometry (TreeStore.controllerGeometry):
    /// each text picture is measured over all its LEDs, a "together" track as one picture, otherwise each
    /// plant on its own (as the server does in shared/textfx.ts segmentTexts).
    static func textUpload(_ segments: [Segment], geo: [String: [[Int]]]?, now: Date = Date()) -> TextUpload? {
        guard segments.contains(where: { TextPicture.isText($0.fx) }) else { return nil }
        func key(_ s: Segment) -> String {
            let place = s.mode == 2 ? s.group.map(String.init).joined(separator: ",") : String(s.zone)
            let dir = s.dir.map { $0.map(String.init).joined(separator: ",") } ?? "-"
            return "\(s.p0)|\(s.fx)|\(s.pal)|\(s.c1)|\(s.c2)|\(s.scl)|\(s.rate)|\(s.mode)|\(place)|\(dir)|\(s.text ?? "")|\(s.target ?? -1)"
        }
        var groups: [String: Set<Int>] = [:]
        for s in segments where TextPicture.isText(s.fx) { groups[key(s), default: []].insert(s.zone) }
        var texts: [String] = []
        var index: [String: Int] = [:]
        var boxes: [String: [Int]] = [:]
        let christmas = TextPicture.nextChristmasMs(now: now)
        let ints = segments.map { s -> [Int] in
            let base = s.ints(withDirection: true)
            guard TextPicture.isText(s.fx) else { return base + [0, 1, 0, 1, 0, 0] }
            let t = TextPicture.controllerText(s.text)
            let i: Int
            if let k = index[t] { i = k } else { i = texts.count; texts.append(t); index[t] = i }
            let k = key(s)
            if boxes[k] == nil {
                boxes[k] = geo.flatMap { TextPicture.box($0, zones: groups[k], dir: s.dir) } ?? [1, 0, 1, 0]
            }
            let target = s.fx == 202 ? Int((s.target ?? christmas) / 1000) : 0
            return base + [i + 1] + (boxes[k] ?? [1, 0, 1, 0]) + [target]
        }
        var h = FNV1a()
        for row in ints { for v in row { h.add(v) } }
        for t in texts {
            for u in t.unicodeScalars { h.add(Int(u.value)) }
            h.add(0)
        }
        return TextUpload(ints: ints, texts: texts, id: max(h.value, 1))
    }

    /// A show as controllers that play brightness curves take it ("curves" in /api/info): 32 integers per
    /// segment (the text version's 29, then curve number, mode and span) and the curves, each point packed
    /// as (position 0–65535 << 8) | level 0–255. Nil when no clip has a curve.
    struct CurveUpload {
        var ints: [[Int]]
        var texts: [String]?
        var curves: [[Int]]
        var id: UInt32
    }

    static func curveUpload(_ segments: [Segment], text: TextUpload?) -> CurveUpload? {
        guard segments.contains(where: { $0.curve != nil }) else { return nil }
        var table: [[[Double]]] = []
        var curves: [[Int]] = []
        let ints = segments.enumerated().map { item -> [Int] in
            let i = item.offset, s = item.element
            let base = text?.ints[i] ?? (s.ints(withDirection: true) + [0, 1, 0, 1, 0, 0])
            guard let pts = s.curve else { return base + [0, 0, 0] }
            var k = table.firstIndex(of: pts)
            if k == nil && table.count < 32 {
                table.append(pts)
                curves.append(pts.map { Int(($0[0] * 65535).rounded()) * 256 + Int(($0[1] * 255).rounded()) })
                k = table.count - 1
            }
            guard let k else { return base + [0, 0, 0] }
            return base + [k + 1, s.curveMode, s.curveSpan]
        }
        var h = FNV1a()
        for row in ints { for v in row { h.add(v) } }
        for t in text?.texts ?? [] {
            for u in t.unicodeScalars { h.add(Int(u.value)) }
            h.add(0)
        }
        for c in curves { for v in c { h.add(v) } }
        h.add(32)
        return CurveUpload(ints: ints, texts: text?.texts, curves: curves, id: max(h.value, 1))
    }

    static func id(of segments: [Segment]) -> UInt32 {
        var h = FNV1a()
        let withDir = segments.contains { $0.dir != nil }
        for s in segments { for v in s.ints(withDirection: withDir) { h.add(v) } }
        return max(h.value, 1)
    }
}
