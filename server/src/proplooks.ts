// Props' own looks: a prop can leave the main look and show its own effect, colour and brightness (or
// Marquee / Countdown with its own text, newer firmware: zoneText), or be off, while the rest carry on. Set from Home
// Assistant's per-prop lights, or on the prop on the website or in the app. The controllers draw them
// (firmware 1.16+, POST /api/zones: one zone per prop); kept on the server in <data>/proplooks.json, not in
// the project, so an app that doesn't know about them can't drop them when it saves.
//
// A change of the main look (Home Assistant's Lights, the website's Look tab, the app) puts every prop back
// on it, except props whose look is fixed (the website and app set fixed looks; Home Assistant can too): the
// controllers clear their unfixed copies when the look arrives, and the server clears its own when the
// project's look changes (or when a controller reports it dropped some: the app set a look on it directly),
// then sends the fixed ones again. Shows still take over everything; the props' looks come back when they end.
import { promises as fs } from 'fs';
import path from 'path';
import type { AppData, LightState } from '../shared/project.js';
import { zoneOfPlantAt, mapIsCurrent } from '../shared/layout.js';
import { ALL_EFFECTS, fxInfo } from '../shared/catalog.js';
import { controllerText, countdownTargetSec, isTextFx, pictureBox } from '../shared/textfx.js';
import { FX_COUNTDOWN } from '../shared/online.js';
import { request, layoutOf, type Controllers } from './controllers.js';

export interface PropLook {
  on: boolean;
  fx: number;          // a built-in effect, Marquee or Countdown (not video: that's streamed for all lights)
  pal: number;
  bri: number;         // 0..255, a share of the main brightness (as Home Assistant shows it)
  spd: number;
  scl: number;
  c1: number;
  c2: number;
  fixed?: boolean;     // kept when the main look changes (until it's taken off the prop)
  text?: string | null;     // Marquee / Countdown (as the main look's: font mark, countdown's two parts)
  target?: number | null;   // Countdown: to (wall-clock ms); null = next Christmas
}

/** Props that can have their own look: the first 30 (each has its own zone; the rest share one) with LEDs. */
export const MAX_PROP_LOOKS = 30;

/** The effects a prop can run on its own: the built-in ones, Marquee and Countdown (text needs firmware with zoneText). */
export const PROP_EFFECTS = ALL_EFFECTS.filter(e => e.id < 200 || isTextFx(e.id));

export class PropLooks {
  private looks = new Map<string, PropLook>();       // plant id -> its own look
  private sent = new Map<string, number>();           // controller id -> the zones id it last accepted
  private sentAt = new Map<string, number>();         // ... and when (a status poll already on its way is older)
  private listeners: (() => void)[] = [];
  /** Plants Home Assistant was told about (so deleted ones can be removed from it, even after a restart). */
  announced: string[] = [];

  constructor(private dir: string, private project: () => AppData, private controllers: Controllers,
              private timeZone: () => string = () => 'UTC') {}

  private get file() { return path.join(this.dir, 'proplooks.json'); }

  async init() {
    try {
      const v = JSON.parse(await fs.readFile(this.file, 'utf8'));
      for (const [id, l] of Object.entries(v.looks ?? {})) this.looks.set(id, l as PropLook);
      if (Array.isArray(v.announced)) this.announced = v.announced.map(String);
    } catch { /* none yet */ }
  }

  start() { setInterval(() => this.tick().catch(e => console.error('prop looks:', e.message)), 5000); }

  onChange(f: () => void) { this.listeners.push(f); }
  private changed() { for (const l of this.listeners) l(); }

  async save() {
    await fs.writeFile(this.file, JSON.stringify({ looks: Object.fromEntries(this.looks), announced: this.announced }, null, 2));
  }

  /** The props that can have their own look, in project order, with their zones. */
  props(): { id: string; name: string; zone: number }[] {
    const d = this.project();
    return d.plants.map((p, i) => ({ p, i })).filter(({ p, i }) => i < MAX_PROP_LOOKS && mapIsCurrent(d, p))
      .map(({ p, i }) => ({ id: p.id, name: p.name, zone: zoneOfPlantAt(i) }));
  }

  own(id: string): PropLook | undefined { return this.looks.get(id); }

  /** What a prop shows now: its own look, or the main look (at full share) when it follows that. */
  effective(id: string, main: LightState): PropLook & { own: boolean } {
    const l = this.looks.get(id);
    if (l) return { ...l, own: true };
    return { on: main.on !== false, fx: main.fx, pal: main.pal, bri: 255, spd: main.spd, scl: main.scl, c1: main.c1, c2: main.c2, own: false };
  }

  /** Gives a prop its own look, or (null) puts it back on the main look. Sent to the controllers now. */
  async set(id: string, look: PropLook | null) {
    if (look) this.looks.set(id, look); else this.looks.delete(id);
    await this.save();
    await this.push();
    this.changed();
  }

  /**
   * Every prop back on the main look (the main look changed), except fixed looks. The controllers clear
   * their unfixed copies themselves; the fixed ones are sent again (for controllers that dropped them).
   */
  async clear() {
    let dropped = false;
    for (const [id, l] of this.looks) if (!l.fixed) { this.looks.delete(id); dropped = true; }
    if (dropped) { await this.save(); this.changed(); }
    if (this.looks.size) await this.push();
  }

  /** Fixed looks, by prop id (the website shows them on the props). */
  fixedLooks(): Record<string, PropLook> {
    return Object.fromEntries([...this.looks].filter(([, l]) => l.fixed));
  }

  /** Every prop back on the main look, on the controllers too (the website's "use this look everywhere"). */
  async followAll() {
    this.looks.clear();
    await this.save();
    await this.push();
    this.changed();
  }

  get count() { return this.looks.size; }

  /**
   * The zones as the controllers take them. Brightness is turned from Home Assistant's share into the
   * controllers' (applied before their gamma curve), so a prop at 50% looks like the main look at 50%.
   */
  private zones(): (number | string | null)[][] {
    const out: (number | string | null)[][] = [];
    const d = this.project();
    for (const p of this.props()) {
      const l = this.looks.get(p.id);
      if (!l) continue;
      const bri = Math.round(255 * Math.pow(Math.min(Math.max(l.bri, 0), 255) / 255, 1 / 2.2));
      const z: (number | string | null)[] = [p.zone, l.on ? 1 : 0, l.fx, l.pal, bri, l.spd, l.scl, l.c1, l.c2, l.fixed ? 1 : 0];
      if (isTextFx(l.fx)) {
        // The text, the countdown's target (seconds) and the picture's box over the prop's LEDs on every
        // controller, so they all place it alike (firmware with zoneText).
        const box = pictureBox(layoutOf(d), [p.zone], null) ?? [1, 0, 1, 0];
        z.push(controllerText(l.text), l.fx === FX_COUNTDOWN ? countdownTargetSec(l.target, Date.now(), this.timeZone()) : 0, ...box);
      }
      out.push(z);
    }
    return out;
  }

  /** An id for the current zones (0: none), so the server can tell which controllers hold them. */
  private id(zones = this.zones()): number {
    if (!zones.length) return 0;
    let h = 2166136261;
    for (const ch of JSON.stringify(zones)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
    return Math.max(h, 1);
  }

  private takers() {
    return this.project().controllers.filter(c => this.controllers.status.get(c.id)?.zoneLooks);
  }

  /** Sends the zones to every controller that can draw them (firmware 1.16+). */
  async push() {
    const zones = this.zones(), id = this.id(zones);
    await Promise.allSettled(this.takers().map(c => this.send(c.id, c.host, zones, id)));
  }

  private async send(cid: string, host: string, zones: (number | string | null)[][], id: number) {
    await request(host, 'POST', '/api/zones', { zones, zonesId: id }, 3000);
    this.sent.set(cid, id);
    this.sentAt.set(cid, Date.now());
    const st = this.controllers.status.get(cid);
    if (st) st.zonesId = id;                    // until the next poll says so
  }

  /**
   * Keeps the controllers in step: one that missed a change (offline, restarted) gets the zones again;
   * one that had them and now reports none had a look set on it directly (the app), so every prop is
   * back on the main look.
   */
  private async tick() {
    const zones = this.zones(), id = this.id(zones);
    for (const c of this.takers()) {
      const has = Number(this.controllers.status.get(c.id)?.zonesId ?? 0);
      if (has === id) { this.sent.set(c.id, id); continue; }
      if (has === 0 && id !== 0 && this.sent.get(c.id) === id) {
        // Just sent: a status poll that was already on its way can still say none. Wait for a fresh one.
        if (Date.now() - (this.sentAt.get(c.id) ?? 0) < 12000) continue;
        console.log(`prop looks: ${c.name} was given a look directly; props without a fixed look follow it again`);
        await this.clear();
        return;
      }
      try { await this.send(c.id, c.host, zones, id); } catch { /* next time */ }
    }
  }
}

/** An effect a prop can run, by name or id (null: not one a prop can run). */
export function propEffect(v: string | number): number | null {
  const e = typeof v === 'number' ? fxInfo(v) : PROP_EFFECTS.find(x => x.name.toLowerCase() === String(v).trim().toLowerCase());
  return e && (e.id < 200 || isTextFx(e.id)) ? e.id : null;
}
