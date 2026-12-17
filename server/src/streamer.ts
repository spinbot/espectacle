// Streams the online effects (marquee, video...) to the controllers' online layer with DDP (destination
// 2, see firmware/src/ddp.cpp), about 30 times a second, while the normal look or a playing show uses
// one. The controllers only show the layer on LEDs whose current effect is an online one.
// Firmware 1.15+ draws Marquee, Countdown and messages itself when the server gave it the text (looks
// and shows sent by the server; see Controllers.stateBody and the scheduler), so those controllers only
// get video streamed. Text from an older app (no text in its looks) is still streamed to everyone.
import dgram from 'dgram';
import { promises as fs } from 'fs';
import { env } from './env.js';
import type { AppData, LightState } from '../shared/project.js';
import { computeLayout, yardFront, zoneOfPlantAt } from '../shared/layout.js';
import { activeSegments, compileShow, mouthAt, normaliseShow, segmentBri, showSpan, showsOf, type Segment, type Show } from '../shared/show.js';
import { Effects, wasmEnv, type ZoneFrame } from '../web/src/fx.js';
import { segmentTexts } from '../shared/textfx.js';
import type { Layout } from '../shared/layout.js';
import { fxInfo } from '../shared/catalog.js';
import { FX_MARQUEE, FX_SCOPE, isOnlineFx } from '../shared/online.js';
import { OnlineFrame, attachWave, lookSource, showSources, type OnlineSource } from '../shared/onlineframe.js';
import { PCM_RATE, type Pcm } from './pcm.js';
import type { Media } from './media.js';
import { request, layoutOf, type Controllers } from './controllers.js';
import { controllerText, isTextFx, pictureBox } from '../shared/textfx.js';

const DDP_PORT = 4048;
// The controllers apply this curve to what they draw themselves, but not to frames sent to them.
const GAMMA = Uint8Array.from({ length: 256 }, (_, i) => Math.round(255 * Math.pow(i / 255, 2.2)));

/** A show the server draws whole and streams (Show.stream): every frame, to every controller. */
interface FullShow {
  show: Show; t0: number;
  data?: AppData; layout?: Layout; segs: Segment[];
  texts: Map<Segment, { text: string; box: number[] | null; target: number }>;
  packed: { id: string; base: number; geo: Uint8Array }[];
}
const FPS = 30;
const OTHER_ZONE = 31;

export class Streamer {
  private frame = new OnlineFrame();
  private socket = dgram.createSocket('udp4');
  private layoutFor?: AppData;
  private live: LightState | null = null;
  private liveFromServer = false;         // sent to the controllers by this server, with its text (unknown at start)
  // textOnDevice: controllers that draw the show's text clips themselves (null: stream them to all)
  private show: { show: Show; t0: number; segs: Segment[]; data?: AppData; textOnDevice: Set<string> | null } | null = null;
  private msgOnDevice = new Set<string>();   // controllers showing the message themselves
  private seq = 0;
  private timer?: NodeJS.Timeout;
  private msg: { text: string; until: number; color: number; scale: number; plants: string[]; started: number } | null = null;
  private fx: Effects | null = null;          // the firmware's effects (WebAssembly), for streamed shows
  private full: FullShow | null = null;       // a show streamed whole, now
  private fullNext: FullShow | null = null;   //   and the one starting at its t0 (a repeat, sent ahead)

  private songs = new Map<string, Int16Array | 'loading'>();   // decoded music for Scope (the last few songs)

  constructor(private project: () => AppData, private media: Media, private timeZone: () => string = () => 'UTC',
              private controllers?: Controllers, private pcm?: Pcm) {}

  /** A show's music for Scope (null while it's decoding, or with no music or no Scope). */
  private music(show: Show, sources: OnlineSource[]) {
    const name = show.audioFile;
    if (!name || !this.pcm || !sources.some(s => s.params.fx === FX_SCOPE)) return null;
    const got = this.songs.get(name);
    if (got && got !== 'loading') return { data: got, rate: PCM_RATE, scale: 1 / 32768 };
    if (!got) {
      this.songs.set(name, 'loading');
      this.pcm.ensure(name).then(f => fs.readFile(f)).then(b => {
        if (this.songs.size > 3) this.songs.delete(this.songs.keys().next().value!);
        this.songs.set(name, b.byteOffset % 2 ? new Int16Array(new Uint8Array(b).buffer, 0, b.byteLength >> 1) : new Int16Array(b.buffer, b.byteOffset, b.byteLength >> 1));
      }).catch(e => { console.error(`scope: ${name}: ${e.message}`); this.songs.delete(name); });
    }
    return null;
  }

  /** The time zone countdowns use. */
  zone() { return this.timeZone(); }

  /**
   * Shows a message over everything (even with the lights off) on some plants for a while: scrolling
   * text on a dark background, sent to the controllers' overlay (DDP destination 3, firmware 1.9+).
   * No plants: every plant.
   */
  showMessage(text: string, seconds: number, color: number, plants: string[], scale = 128) {
    const now = Date.now();
    this.msg = text.trim() ? { text: text.trim(), until: now + Math.max(1, seconds) * 1000, color, scale, plants, started: now } : null;
    if (!this.msg) { this.clearMessage(); return; }
    // Firmware 1.15+: one request each, and they draw it (every plant its own picture, from the street).
    const data = this.project(), layout = layoutOf(data);
    const zones = this.msgZones(data).map(z => [z, ...(pictureBox(layout, [z], null) ?? [])]);
    const body = { text: controllerText(this.msg.text), color, scale, start: now, until: this.msg.until, zones };
    this.msgOnDevice = new Set(data.controllers.filter(c => this.controllers?.drawsText(c.id)).map(c => c.id));
    for (const c of data.controllers) {
      if (this.msgOnDevice.has(c.id)) request(c.host, 'POST', '/api/message', body).catch(() => this.msgOnDevice.delete(c.id));
    }
  }

  clearMessage() {
    this.msg = null;
    const data = this.project();
    for (const c of data.controllers) if (this.msgOnDevice.has(c.id)) request(c.host, 'DELETE', '/api/message').catch(() => {});
    this.msgOnDevice.clear();
  }

  /** The zones (plants) a message shows on: its plants, or every plant. */
  private msgZones(data: AppData): number[] {
    const index = new Map(data.plants.map((p, i) => [p.id, i]));
    const ids = this.msg!.plants.length ? this.msg!.plants.filter(id => index.has(id)) : data.plants.map(p => p.id);
    return ids.map(id => zoneOfPlantAt(index.get(id)!));
  }

  get message() { return this.msg && this.msg.until > Date.now() ? { text: this.msg.text, until: this.msg.until } : null; }

  async init() {
    this.frame = new OnlineFrame();
    this.socket.on('error', e => console.error('streamer:', e.message));
    this.live = this.project().state ?? null;     // the last saved look, until someone sends a new one
    this.timer = setInterval(() => this.tick(), 1000 / FPS);
  }

  stop() { clearInterval(this.timer); }

  /** Loads the firmware's effects (fx.wasm) so the server can draw whole shows. */
  async loadEffects(file: string) {
    try {
      const { instance } = await WebAssembly.instantiate(await fs.readFile(file), wasmEnv());
      this.fx = Effects.fromInstance(instance);
    } catch (e) { console.error('streamer: no effects for streamed shows:', (e as Error).message); }
  }

  /** Whole shows can be streamed (the effects loaded). */
  get canStream() { return !!this.fx; }

  /**
   * Draws the whole show and streams every frame to every controller from wall-clock `t0` (DDP destination
   * 1: it takes them over, as xLights does; they go back to their own look 2.5 s after it ends). A start
   * still to come while one is streaming (a repeat) takes over at its t0.
   */
  streamShow(show: Show, t0: number) {
    const f: FullShow = { show: normaliseShow(show), t0, segs: [], texts: new Map(), packed: [] };
    this.show = null;
    if (this.full && t0 + showSpan(f.show).start * 1000 > Date.now()) this.fullNext = f;
    else { this.full = f; this.fullNext = null; }
  }

  /** A whole show is being streamed. */
  get streaming() { return !!this.full; }

  /**
   * The normal look shown on the lights. `fromServer`: this server sent it to the controllers (with the
   * text, so firmware 1.15+ draws text effects itself); false when the app sent it (it may not include the text).
   */
  setLive(state: LightState, fromServer = true) { this.live = state; this.liveFromServer = fromServer; }

  /**
   * A show started at wall-clock `t0` (ms) on the controllers: stream its online clips. `textOnDevice`:
   * controllers that draw its text clips themselves (none given: stream text to every controller).
   */
  playShow(show: Show, t0: number, textOnDevice?: Set<string>) {
    this.show = { show: normaliseShow(show), t0, segs: [], textOnDevice: textOnDevice ?? null };
    this.full = this.fullNext = null;
  }

  /** By id from the project (the app tells the server when it plays a show). */
  playShowById(id: string, t0: number): boolean {
    const s = showsOf(this.project()).find(x => x.id === id);
    if (!s) return false;
    this.playShow(s, t0);
    return true;
  }

  stopShow() { this.show = null; this.full = this.fullNext = null; }
  /** The show's start moved (lined up again with the music). */
  retime(t0: number) {
    if (this.show) this.show.t0 = t0;
    if (this.fullNext) this.fullNext.t0 = t0;
    else if (this.full) this.full.t0 = t0;
  }

  private projected = 0;
  /**
   * A frame drawn somewhere else (the website's show editor) for one controller: sent as DDP to
   * destination 1, which takes the controller over completely, like xLights. It goes back to its own
   * look 2.5 s after the frames stop.
   */
  projectFrame(host: string, rgb: Uint8Array) {
    this.projected = Date.now();
    this.send(host, rgb, 1);
  }

  status() {
    return {
      ready: true,
      look: this.live && isOnlineFx(this.live.fx) && this.live.on !== false ? fxInfo(this.live.fx)?.name ?? null : null,
      message: this.message,
      show: this.show ? { id: this.show.show.id, name: this.show.show.name, t0: this.show.t0 } : null,
      projecting: Date.now() - this.projected < 2500,
    };
  }

  private sources(data: AppData, now: number): OnlineSource[] {
    if (this.show) {
      const t = now - this.show.t0;
      if (t > showSpan(this.show.show).end * 1000 + 2000) { this.show = null; return this.sources(data, now); }
      if (this.show.data !== data) {         // compile (again after any change to the project)
        const layout = computeLayout(data);
        this.show.segs = compileShow(this.show.show, data.plants, zoneOfPlantAt, OTHER_ZONE, layout.groupFrame);
        this.show.data = data;
      }
      if (t < 0) return [];
      const src = showSources(this.show.segs, t, now, this.timeZone());
      return attachWave(src, t, this.music(this.show.show, src));
    }
    const look = lookSource(this.live, now, this.timeZone());
    return look ? [look] : [];
  }

  private tick() {
    const data = this.project();
    const now = Date.now();
    if (this.fullNext && now >= this.fullNext.t0 + showSpan(this.fullNext.show).start * 1000) { this.full = this.fullNext; this.fullNext = null; }
    if (this.full) { this.tickFull(this.full, data, now); return; }
    const sources = this.sources(data, now);
    if (this.msg && this.msg.until <= now) this.msg = null;
    if (!sources.length && !this.msg) return;
    if (this.layoutFor !== data) {
      const layout = computeLayout(data);
      this.frame.setLayout(layout, yardFront(data));
      this.layoutFor = data;
    }
    if (sources.length) {
      // Controllers that draw text effects themselves only need the rest (video).
      const own = (id: string) => this.show ? !!this.show.textOnDevice?.has(id) : this.liveFromServer && !!this.controllers?.drawsText(id);
      const hasText = sources.some(s => isTextFx(s.params.fx));
      const all = data.controllers.some(c => !hasText || !own(c.id)) ? this.frame.render(sources, name => this.media.peek(name)).rgb : null;
      const rest = sources.filter(s => !isTextFx(s.params.fx));
      const noText = hasText && rest.length && data.controllers.some(c => own(c.id)) ? this.frame.render(rest, name => this.media.peek(name)).rgb : null;
      data.controllers.forEach((c, ci) => {
        const buf = hasText && own(c.id) ? noText?.[ci] : all?.[ci];
        if (buf) this.send(c.host, buf, 2);
      });
    }
    if (this.msg) {
      // The message's plants, each with its own picture (from the street); the rest see-through.
      const index = new Map(data.plants.map((p, i) => [p.id, i]));
      const ids = this.msg.plants.length ? this.msg.plants.filter(id => index.has(id)) : data.plants.map(p => p.id);
      const srcs: OnlineSource[] = ids.map(id => ({
        params: { fx: FX_MARQUEE, pal: 0, c1: this.msg!.color, c2: 0, scl: this.msg!.scale, rate: 4128, text: this.msg!.text },
        mode: 1, group: [0, 0, 0, 2048, -2048, 4096, 2048], dir: null, ms: now - this.msg!.started,
        zones: new Set([zoneOfPlantAt(index.get(id)!)]),
      }));
      const { rgb, mask } = this.frame.render(srcs, () => null);
      data.controllers.forEach((c, ci) => {
        const buf = rgb[ci], m = mask[ci];
        if (!buf || !m || this.msgOnDevice.has(c.id)) return;      // it draws the message itself
        for (let i = 0; i < m.length; i++) {
          if (m[i] && !(buf[i * 3] | buf[i * 3 + 1] | buf[i * 3 + 2])) buf.fill(1, i * 3, i * 3 + 3);   // dark, not see-through
        }
        this.send(c.host, buf, 3);
      });
    }
  }

  /** One frame of a show streamed whole: the controllers' effects (as they draw them) and its videos. */
  private tickFull(f: FullShow, data: AppData, now: number) {
    const fx = this.fx;
    const t = now - f.t0;
    const span = showSpan(f.show), end = span.end * 1000, begin = span.start * 1000;
    if (!fx || t > end + 2000) { this.full = null; return; }
    if (f.data !== data) {               // compile (again after any change to the project)
      const layout = computeLayout(data);
      f.layout = layout;
      f.segs = compileShow(f.show, data.plants, zoneOfPlantAt, OTHER_ZONE, layout.groupFrame);
      const tx = segmentTexts(f.segs, layout, now, this.timeZone());
      f.texts = new Map();
      f.segs.forEach((s, i) => { const x = tx.seg[i]; if (x) f.texts.set(s, { text: tx.texts[x.text - 1], box: x.box, target: x.target }); });
      f.packed = layout.controllers.map(c => ({ id: c.id, base: c.base, geo: Effects.packGeo(c.geo) }));
      f.data = data;
      this.frame.setLayout(layout, yardFront(data));
      this.layoutFor = data;
    }
    fx.setZoneFrames(f.layout!.zoneFrames);
    fx.setWall(now);
    const zones: ZoneFrame[] = t < begin || t >= end ? [] : [...activeSegments(f.segs, t).values()].map(s => {
      const x = f.texts.get(s);
      return { zone: s.zone, fx: s.fx, pal: s.pal, bri: segmentBri(s, t), scl: s.scl, rate: s.rate, c1: s.c1, c2: s.c2,
        mode: s.mode, group: s.group, ms: t - s.p0, dir: s.dir, text: x ?? null, mouth: mouthAt(s.mouth, t - s.p0) };
    });
    fx.setZones(zones);
    const videos = t < begin || t >= end ? [] : showSources(f.segs, t, now, this.timeZone()).filter(s => !isTextFx(s.params.fx));
    attachWave(videos, t, this.music(f.show, videos));
    const onl = videos.length ? this.frame.render(videos, name => this.media.peek(name)) : null;
    const hosts = new Map(data.controllers.map(c => [c.id, c.host]));
    f.packed.forEach((c, ci) => {
      const host = hosts.get(c.id);
      if (!host || !c.geo.length) return;
      const out = fx.renderZones(c.geo, c.base).slice();
      const m = onl?.mask[ci], v = onl?.rgb[ci];
      for (let i = 0; i < out.length / 3; i++) {
        if (m?.[i] && v) { out[i * 3] = v[i * 3]; out[i * 3 + 1] = v[i * 3 + 1]; out[i * 3 + 2] = v[i * 3 + 2]; }
      }
      for (let k = 0; k < out.length; k++) out[k] = GAMMA[out[k]];
      this.send(host, out, 1);
    });
  }

  /** DDP to destination 1 (takeover), 2 (the online layer) or 3 (the overlay), 480 LEDs per packet, PUSH on the last. */
  private send(host: string, rgb: Uint8Array, dest: number) {
    const addr = host.replace(/:\d+$/, '');
    const port = Number(env('DDP_PORT') ?? DDP_PORT);
    const chunk = 1440;
    this.seq = (this.seq % 15) + 1;
    for (let off = 0; off < rgb.length; off += chunk) {
      const len = Math.min(chunk, rgb.length - off);
      const last = off + len >= rgb.length;
      const p = Buffer.alloc(10 + len);
      p[0] = 0x40 | (last ? 0x01 : 0);
      p[1] = this.seq;
      p[2] = 0x0b;                 // RGB, 8 bits per channel
      p[3] = dest;
      p.writeUInt32BE(off, 4);
      p.writeUInt16BE(len, 8);
      Buffer.from(rgb.buffer, rgb.byteOffset + off, len).copy(p, 10);
      this.socket.send(p, port, addr);
    }
  }
}
