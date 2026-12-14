// The things outside systems (Home Assistant over MQTT or REST) can ask for: change the look, show a
// message, play or stop a show, turn the schedules on or off, and read what's happening.
import type { LightState } from '../shared/project.js';
import { ALL_EFFECTS, PALETTES, fxInfo } from '../shared/catalog.js';
import { showsOf } from '../shared/show.js';
import { findScene, scenesOf } from '../shared/scene.js';
import { textFont, withFont } from '../shared/online.js';
import type { Storage } from './storage.js';
import type { Controllers } from './controllers.js';
import type { Scheduler } from './scheduler.js';
import type { Streamer } from './streamer.js';
import type { Settings } from './settings.js';
import { PROP_EFFECTS, propEffect, type PropLooks, type PropLook } from './proplooks.js';

export interface LookUpdate {
  on?: boolean;
  bri?: number;                       // 0..255
  effect?: string | number;           // name ("Spiral") or id
  pal?: number | string;              // palette id or name
  rgb?: [number, number, number];     // colour 1 (also switches to the Custom palette for palette effects)
  spd?: number; scl?: number;
  text?: string; media?: string; target?: number | null;
  scene?: string | null;             // a scene (name or id) as the normal look; null: one effect again
}

/**
 * A prop's own look (Home Assistant per-prop lights); follow: back on the main look; fixed: kept when the
 * main look changes; font (0 bold, 1 thin) for its text.
 */
export interface PropUpdate extends LookUpdate { follow?: boolean; fixed?: boolean; font?: number }

/** The effect name that puts a prop back on the main look (in Home Assistant's effect list). */
export const FOLLOW = 'Same as all lights';

export class Actions {
  private listeners: (() => void)[] = [];

  constructor(private storage: Storage, private controllers: Controllers, private scheduler: Scheduler,
              private streamer: Streamer, private settings: Settings, private announce: () => void,
              readonly propLooks: PropLooks) {}

  /** Called after anything changes (so Home Assistant gets the new state). */
  onChange(f: () => void) { this.listeners.push(f); }
  changed() { for (const l of this.listeners) l(); }

  get effectNames() { return ALL_EFFECTS.map(e => e.name); }
  get propEffectNames() { return [FOLLOW, ...PROP_EFFECTS.map(e => e.name)]; }

  state() {
    const d = this.storage.get().data;
    const s = d.state;
    const st = this.scheduler.status();
    const playing = st.show ? st.show.name : null;
    return {
      on: s.on !== false,
      bri: s.bri,
      effect: fxInfo(s.fx)?.name ?? String(s.fx),
      rgb: [(s.c1 >> 16) & 255, (s.c1 >> 8) & 255, s.c1 & 255] as [number, number, number],
      text: s.text == null ? null : textFont(s.text).body,
      scene: findScene(d, s.scene)?.name ?? null,
      scheduled: !!st.active,                 // a schedule is playing (the Scene picker shows "Scheduled")
      scheduleWindow: !!st.active || !!st.pausedUntilEnd,
      scenes: scenesOf(d).map(x => x.name),
      show: playing,
      showManual: !!st.manual,
      schedule: st.active?.name ?? null,
      schedules: st.enabled,
      message: this.streamer.message ? textFont(this.streamer.message.text).body : null,
      shows: showsOf(d).map(x => x.name),
      props: this.propLooks.props().map(p => {
        const e = this.propLooks.effective(p.id, s);
        const t = textFont(e.text);
        return { id: p.id, name: p.name, own: e.own, on: e.on, bri: e.bri, effect: e.own ? fxInfo(e.fx)?.name ?? String(e.fx) : FOLLOW,
          rgb: [(e.c1 >> 16) & 255, (e.c1 >> 8) & 255, e.c1 & 255] as [number, number, number],
          fixed: !!e.fixed, text: e.own ? t.body : null, font: t.font, target: e.own ? e.target ?? null : null };
      }),
    };
  }

  /** A prop by name or id, among those that can have their own look. */
  private prop(nameOrId: string) {
    const key = String(nameOrId ?? '').trim().toLowerCase();
    const list = this.propLooks.props();
    const p = list.find(x => x.id.toLowerCase() === key) ?? list.find(x => x.name.toLowerCase() === key);
    if (!p) throw new Error(`no prop called "${nameOrId}" (only the first 30 props with LEDs can have their own look)`);
    return p;
  }

  /**
   * Gives one prop its own look (on/off, brightness, effect, colour...), starting from what it shows now;
   * `follow` (or the effect "Same as all lights") puts it back on the main look.
   */
  async setPropLook(nameOrId: string, u: PropUpdate) {
    const p = this.prop(nameOrId);
    if (u.follow || u.effect === FOLLOW) {
      await this.propLooks.set(p.id, null);
      return this.state();
    }
    const main = this.storage.get().data.state;
    const { own: _, ...cur } = this.propLooks.effective(p.id, main);
    const l: PropLook = { ...cur };
    if (!this.propLooks.own(p.id)) { l.fixed = false; l.text = null; l.target = null; }   // starting from the main look
    if (propEffect(l.fx) == null) l.fx = 0;                  // following a video look: start from Solid
    if (u.on !== undefined) l.on = !!u.on;
    if (u.bri !== undefined) l.bri = clamp(Math.round(u.bri), 0, 255);
    if (u.effect !== undefined) {
      const fx = propEffect(u.effect);
      if (fx == null) throw new Error(`"${u.effect}" can't run on one prop (video only runs on all lights)`);
      l.fx = fx;
    }
    if (u.pal !== undefined) {
      const pal = typeof u.pal === 'number' ? PALETTES[u.pal] : PALETTES.find(x => x.name.toLowerCase() === String(u.pal).toLowerCase());
      if (pal) l.pal = pal.id;
    }
    if (u.rgb) {
      l.c1 = ((u.rgb[0] & 255) << 16) | ((u.rgb[1] & 255) << 8) | (u.rgb[2] & 255);
      if (fxInfo(l.fx)?.usesPalette) l.pal = 0;
    }
    if (u.spd !== undefined) l.spd = clamp(Math.round(u.spd), 0, 255);
    if (u.scl !== undefined) l.scl = clamp(Math.round(u.scl), 0, 255);
    if (u.fixed !== undefined) l.fixed = !!u.fixed;
    const t = textFont(l.text);
    if (u.text !== undefined || u.font !== undefined) {
      l.text = withFont(u.font !== undefined ? (u.font ? 1 : 0) : t.font, u.text !== undefined ? String(u.text ?? '') : t.body) || null;
    }
    if (u.target !== undefined) l.target = u.target;
    if (l.on && !l.bri) l.bri = 255;
    await this.propLooks.set(p.id, l);
    return this.state();
  }

  /**
   * Sets a prop's whole own look (the website and the app; null: back on the main look). Checked and
   * clamped; fixed unless it says otherwise.
   */
  async putPropLook(nameOrId: string, b: Partial<PropLook> | null) {
    const p = this.prop(nameOrId);
    if (!b) { await this.propLooks.set(p.id, null); return this.state(); }
    const fx = propEffect(Number(b.fx ?? 0));
    if (fx == null) throw new Error(`effect ${b.fx} can't run on one prop`);
    const n = (v: unknown, d: number) => clamp(Math.round(Number(v ?? d)) || 0, 0, 255);
    const col = (v: unknown, d: number) => (Number(v ?? d) >>> 0) & 0xffffff;
    const l: PropLook = {
      on: b.on !== false, fx, pal: clamp(Math.round(Number(b.pal ?? 1)) || 0, 0, PALETTES.length - 1),
      bri: n(b.bri, 255), spd: n(b.spd, 96), scl: n(b.scl, 128), c1: col(b.c1, 0xff0000), c2: col(b.c2, 0x00a000),
      fixed: b.fixed !== false,
      text: typeof b.text === 'string' && b.text ? b.text : null,
      target: typeof b.target === 'number' ? b.target : null,
    };
    await this.propLooks.set(p.id, l);
    return this.state();
  }

  /** Changes the normal look: saved to the project (the app and website follow) and sent to the lights. */
  async setLook(u: LookUpdate) {
    const env = this.storage.get();
    const data = structuredClone(env.data);
    const s: LightState = { ...data.state };
    if (u.on !== undefined) s.on = !!u.on;
    if (u.bri !== undefined) s.bri = clamp(Math.round(u.bri), 0, 255);
    if (u.effect !== undefined) {
      const e = typeof u.effect === 'number' ? fxInfo(u.effect)
        : ALL_EFFECTS.find(x => x.name.toLowerCase() === String(u.effect).trim().toLowerCase());
      if (!e) throw new Error(`unknown effect "${u.effect}"`);
      s.fx = e.id;
      s.scene = null;                     // one effect for everything again
    }
    if (u.scene !== undefined) {
      const sc = u.scene ? findScene(data, u.scene) : undefined;
      if (u.scene && !sc) throw new Error(`no scene called "${u.scene}"`);
      s.scene = sc?.id ?? null;
    }
    if (u.pal !== undefined) {
      const p = typeof u.pal === 'number' ? PALETTES[u.pal] : PALETTES.find(x => x.name.toLowerCase() === String(u.pal).toLowerCase());
      if (p) s.pal = p.id;
    }
    if (u.rgb) {
      s.c1 = ((u.rgb[0] & 255) << 16) | ((u.rgb[1] & 255) << 8) | (u.rgb[2] & 255);
      if (fxInfo(s.fx)?.usesPalette) s.pal = 0;
    }
    if (u.spd !== undefined) s.spd = clamp(Math.round(u.spd), 0, 255);
    if (u.scl !== undefined) s.scl = clamp(Math.round(u.scl), 0, 255);
    if (u.text !== undefined) s.text = u.text == null ? u.text : withFont(textFont(s.text).font, u.text);   // keeps the font
    if (u.media !== undefined) s.media = u.media;
    if (u.target !== undefined) s.target = u.target;
    if (s.on) s.bri = s.bri || 128;
    data.state = s;
    await this.propLooks.clear();         // the main look is for every prop (the controllers clear theirs too)
    const saved = await this.storage.put(data, env.revision, true);
    if (saved) this.announce();
    if (u.scene !== undefined && this.scheduler.takesPriority) {
      await this.scheduler.takeOver();            // a scene (or None) picked during a schedule: show it now
    } else if (s.scene || this.scheduler.playingNormalScene) {
      await this.scheduler.showNormalLook();      // the scene (or back from one) – unless a schedule or show is on
    } else {
      this.streamer.setLive(s);
      await this.controllers.setState(s);
    }
    this.changed();
    return this.state();
  }

  /** Scrolls a message over the chosen plants (Settings → Home Assistant) for a while. */
  message(text: string, seconds?: number, rgb?: [number, number, number]) {
    const m = this.settings.get().messages;
    const color = rgb ? ((rgb[0] & 255) << 16) | ((rgb[1] & 255) << 8) | (rgb[2] & 255) : m.color;
    this.streamer.showMessage(withFont(m.font ?? 0, textFont(String(text ?? '')).body), seconds ?? m.seconds, color, m.plants, m.scale);
    this.changed();
    setTimeout(() => this.changed(), (seconds ?? m.seconds) * 1000 + 500);
    return this.state();
  }

  clearMessage() { this.streamer.clearMessage(); this.changed(); return this.state(); }

  /** Plays a show (by name or id) once, lights only. */
  async playShow(nameOrId: string) {
    const shows = showsOf(this.storage.get().data);
    const key = String(nameOrId).trim().toLowerCase();
    const show = shows.find(x => x.id.toLowerCase() === key) ?? shows.find(x => x.name.toLowerCase() === key);
    if (!show) throw new Error(`no show called "${nameOrId}"`);
    await this.scheduler.playNow(show.id);
    this.changed();
    setTimeout(() => this.changed(), show.duration * 1000 + 3000);
    return this.state();
  }

  /** Back to the schedule (the Scene picker's "Scheduled"): what it's due to play starts now. */
  async resumeSchedule() { await this.scheduler.resume(); this.changed(); return this.state(); }

  async stopShow() { await this.scheduler.stopNow(); this.changed(); return this.state(); }

  async setSchedules(enabled: boolean) {
    const env = this.storage.get();
    const data = structuredClone(env.data);
    data.schedule = { enabled: true, timeZone: this.settings.get().timeZone, items: [], ...(data.schedule ?? {}) };
    data.schedule.enabled = !!enabled;
    if (await this.storage.put(data, env.revision, true)) this.announce();
    this.scheduler.poke();
    this.changed();
    return this.state();
  }
}

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
