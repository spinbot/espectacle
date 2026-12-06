import Foundation

/// Text effects (Marquee, Countdown) drawn on the controllers (firmware 1.15+). The picture each text is
/// drawn in is measured here over every LED that shares it, possibly on several controllers, exactly as a
/// controller would measure it (fxPrepare in effects.cpp), so the text lines up across controllers.
/// Keep in step with server/shared/textfx.ts.
enum TextPicture {
    static let otherZone = 31       // LEDs on no plant never show text
    static let maxCharacters = 64   // TEXT_MAX in the firmware

    static func isText(_ fx: Int) -> Bool { fx == 200 || fx == 202 }

    private static func isqrt32(_ value: UInt32) -> UInt32 {
        var v = value, r: UInt32 = 0, bit: UInt32 = 1 << 30
        while bit > v { bit >>= 2 }
        while bit != 0 {
            if v >= r + bit { v -= r + bit; r = (r >> 1) + bit } else { r >>= 1 }
            bit >>= 2
        }
        return r
    }

    /// The picture's right and up axes (Q12) for a view direction (nil: looking from the street).
    static func camera(_ dir: [Int]?) -> (r: [Int], q: [Int]) {
        var dx: Int32 = 0, dy: Int32 = 0, dz: Int32 = -4096
        if let d = dir, d.count == 3, d.contains(where: { $0 != 0 }) {
            dx = Int32(d[0].clamped(to: -4096...4096))
            dy = Int32(d[1].clamped(to: -4096...4096))
            dz = Int32(d[2].clamped(to: -4096...4096))
        }
        let hx: Int32 = 0
        var hy: Int32 = 4096, hz: Int32 = 0
        if dy > 3900 || dy < -3900 { hy = 0; hz = -4096 }
        var rx = (dy * hz - dz * hy) >> 12, ry = (dz * hx - dx * hz) >> 12, rz = (dx * hy - dy * hx) >> 12
        var rl = Int32(isqrt32(UInt32(rx * rx + ry * ry + rz * rz)))
        if rl < 1 { rl = 1 }
        rx = rx * 4096 / rl; ry = ry * 4096 / rl; rz = rz * 4096 / rl
        let qx = (ry * dz - rz * dy) >> 12, qy = (rz * dx - rx * dz) >> 12, qz = (rx * dy - ry * dx) >> 12
        return ([Int(rx), Int(ry), Int(rz)], [Int(qx), Int(qy), Int(qz)])
    }

    /// The extent [across min, across max, up min, up max] of the LEDs in `zones` (nil: all) over every
    /// controller's geometry (eight integers per LED, as uploaded), or nil when there are none.
    static func box(_ geo: [String: [[Int]]], zones: Set<Int>?, dir: [Int]?) -> [Int]? {
        let cam = camera(dir)
        func clamp16(_ v: Int) -> Int { min(max(v, -32767), 32767) }
        var a0 = Int.max, a1 = Int.min, b0 = Int.max, b1 = Int.min
        for list in geo.values {
            for g in list where g.count >= 8 {
                if g[7] == otherZone { continue }
                if let z = zones, !z.contains(g[7]) { continue }
                let a = clamp16((g[0] * cam.r[0] + g[1] * cam.r[1] + g[2] * cam.r[2]) >> 12)
                let b = clamp16((g[0] * cam.q[0] + g[1] * cam.q[1] + g[2] * cam.q[2]) >> 12)
                a0 = min(a0, a); a1 = max(a1, a); b0 = min(b0, b); b1 = max(b1, b)
            }
        }
        return a0 <= a1 ? [a0, a1, b0, b1] : nil
    }

    /// Text as the controllers draw it: printable ASCII ("?" for anything else), at most 64 characters.
    /// One line break is kept, for a countdown's "<while counting>\n<when it gets there>" (each part up to
    /// 64 characters; the controller only ever draws one of them), and a leading \u{1} (the thin font).
    static func controllerText(_ s: String?) -> String {
        var out = ""
        var n = 0, broke = false
        for u in (s ?? "").unicodeScalars {
            if u.value == 1 && out.isEmpty { out.append("\u{1}"); continue }   // the thin font's mark
            if u.value == 10 && !broke { out.append("\n"); n = 0; broke = true; continue }
            if n >= maxCharacters { continue }
            out.append((32...126).contains(u.value) ? Character(u) : "?")
            n += 1
        }
        return out
    }

    /// Midnight at the start of the next Christmas Day here (still this year's during Christmas Day), ms since 1970.
    static func nextChristmasMs(now: Date = Date(), timeZone: TimeZone = .current) -> Double {
        var cal = Calendar(identifier: .gregorian)
        cal.timeZone = timeZone
        let year = cal.component(.year, from: now)
        func christmas(_ y: Int) -> Date { cal.date(from: DateComponents(year: y, month: 12, day: 25)) ?? now }
        var t = christmas(year)
        if now >= t.addingTimeInterval(86400) { t = christmas(year + 1) }
        return t.timeIntervalSince1970 * 1000
    }
}
