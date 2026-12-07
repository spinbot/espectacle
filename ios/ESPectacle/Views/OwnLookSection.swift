import SwiftUI

/// A prop's own look (kept on the ESPectacle server, see server/src/proplooks.ts): an effect, Marquee and
/// Countdown included, that the prop shows whatever the main look is, until it's turned off here. Shows still
/// take over every prop; it comes back when they end. Needs server sync.
struct OwnLookSection: View {
    @EnvironmentObject var sync: ServerSync
    let plantID: UUID

    struct Look {
        var on = true, fx = 202, pal = 1, bri = 255, spd = 96, scl = 128, c1 = 0xFFFFFF, c2 = 0x00A000
        var text: String? = nil
        var target: Double? = nil

        init() {}
        init(_ j: [String: Any]) {
            on = j["on"] as? Bool ?? true
            fx = j["fx"] as? Int ?? 0; pal = j["pal"] as? Int ?? 1; bri = j["bri"] as? Int ?? 255
            spd = j["spd"] as? Int ?? 96; scl = j["scl"] as? Int ?? 128
            c1 = j["c1"] as? Int ?? 0xFFFFFF; c2 = j["c2"] as? Int ?? 0x00A000
            text = j["text"] as? String; target = j["target"] as? Double
        }
        var json: [String: Any] {
            ["on": on, "fx": fx, "pal": pal, "bri": bri, "spd": spd, "scl": scl, "c1": c1, "c2": c2, "fixed": true,
             "text": text.map { $0 as Any } ?? NSNull(), "target": target.map { $0 as Any } ?? NSNull()]
        }
    }

    @State private var loaded = false
    @State private var eligible = false
    @State private var own = false
    @State private var look = Look()
    @State private var error: String?
    @State private var saveTask: Task<Void, Never>?

    /// Built-in effects plus Marquee and Countdown (not Video: that's streamed for all lights).
    private static let effects = LightEffect.all.filter { !$0.online || ($0.usesText) }

    var body: some View {
        Group {
            if !sync.enabled {
                Section("Own look") {
                    Text("Turn on server sync (Controllers → Server) to give this prop a look of its own.")
                        .foregroundStyle(.secondary)
                }
            } else if !loaded {
                Section("Own look") { ProgressView() }
            } else if !eligible {
                Section("Own look") {
                    Text("Only the first 30 props, once they have LEDs mapped (and synced to the server), can have their own look.")
                        .foregroundStyle(.secondary)
                }
            } else {
                Section {
                    Toggle("Always show its own look", isOn: Binding(get: { own }, set: { own = $0; save() }))
                    if own {
                        let effect = LightEffect.named(look.fx)
                        Picker("Effect", selection: bind(\.fx)) {
                            ForEach(Self.effects) { Text($0.name).tag($0.id) }
                        }
                        if effect.usesPalette {
                            Picker("Palette", selection: bind(\.pal)) {
                                ForEach(ColorPalette.all) { Text($0.name).tag($0.id) }
                            }
                        }
                        if effect.usesColor1 || (effect.usesPalette && look.pal == 0) || effect.usesText {
                            ColorPicker("Colour 1", selection: colorBinding(\.c1), supportsOpacity: false)
                        }
                        if effect.usesColor2 || (effect.usesPalette && look.pal == 0) {
                            ColorPicker("Colour 2", selection: colorBinding(\.c2), supportsOpacity: false)
                        }
                        slider("Brightness", bind(\.bri))
                        slider("Speed", bind(\.spd))
                        slider(effect.scaleLabel ?? "Scale", bind(\.scl))
                    }
                } header: {
                    Text("Own look")
                } footer: {
                    Text(error ?? "When no show is running, this prop shows its own look whatever the main look is. Shows still take over every prop; it comes back when they end. Marquee and Countdown need the updated controller firmware.")
                        .foregroundStyle(error == nil ? Color.secondary : Color.red)
                }
                if own && LightEffect.named(look.fx).usesText {
                    OnlineEffectSection(effect: LightEffect.named(look.fx),
                                        text: Binding(get: { look.text }, set: { look.text = $0; save() }),
                                        media: .constant(nil),
                                        target: Binding(get: { look.target }, set: { look.target = $0; save() }))
                }
            }
        }
        .task(id: sync.enabled) { await load() }
    }

    private func load() async {
        guard sync.enabled, let r = await sync.propLooks() else { loaded = true; eligible = false; return }
        let key = plantID.uuidString.lowercased()
        eligible = r.eligible.contains(key)
        if let j = r.looks[key] { look = Look(j); own = true } else { own = false }
        loaded = true
    }

    /// Saves shortly after the last change (sliders send many).
    private func save() {
        saveTask?.cancel()
        let body = own ? look.json : nil
        saveTask = Task {
            try? await Task.sleep(nanoseconds: 300_000_000)
            if Task.isCancelled { return }
            do { try await sync.setPropLook(prop: plantID, look: body); error = nil }
            catch { self.error = "Couldn't save: \(error.localizedDescription)" }
        }
    }

    private func bind(_ key: WritableKeyPath<Look, Int>) -> Binding<Int> {
        Binding(get: { look[keyPath: key] }, set: { look[keyPath: key] = $0; save() })
    }

    private func colorBinding(_ key: WritableKeyPath<Look, Int>) -> Binding<Color> {
        Binding(get: { Color(hex: look[keyPath: key]) }, set: { look[keyPath: key] = $0.hexRGB; save() })
    }

    private func slider(_ title: String, _ value: Binding<Int>) -> some View {
        VStack(alignment: .leading, spacing: 2) {
            Text(title).font(.subheadline)
            Slider(value: Binding(get: { Double(value.wrappedValue) }, set: { value.wrappedValue = Int($0.rounded()) }), in: 0...255)
        }
    }
}
