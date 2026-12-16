// Runs the schedules (shared/schedule.ts): during a schedule's window, plays its shows and scenes on the
// real lights one after another, looping; when the window ends, turns the lights off or back to the normal
// look. The normal look can be a scene (shared/scene.ts): then it plays that, outside schedules and shows.
// Does what the app's ShowPlayer does (geometry, compile, upload, start every controller at the same
// moment). With a Home Assistant speaker set up (speakers.ts), it plays the show's music there and lines
// the lights up with where the speaker says the song is.
import type { AppData } from '../shared/project.js';
import { computeLayout, zoneOfPlantAt, type Layout } from '../shared/layout.js';
import { compileShow, normaliseShow, showGain, showSpan, showsOf, trimSegments, type Show, type Segment } from '../shared/show.js';
import { activeSchedule, nextStart, type Schedule, type ScheduleStatus } from '../shared/schedule.js';
import { Controllers, request } from './controllers.js';
import { segmentTexts } from '../shared/textfx.js';
import { findScene, sceneAsShow, scenesOf, SCENE_SECONDS, type Scene } from '../shared/scene.js';
import type { Streamer } from './streamer.js';
import { PCM_RATE, type Pcm } from './pcm.js';
import type { Speakers } from './speakers.js';

const OTHER_ZONE = 31;
// Start shows this far ahead of now once they're loaded. A controller whose start arrives late still joins at
// the right point (the start is in its own clock), so this only needs to cover the start messages.
const LEAD_MS = 350;
const DEVICE_AUDIO_LEAD_MS = 1500;       // a show with music on the controllers' own speakers starts this far ahead
const GAP_MS = 0;               // pause between shows
const MUSIC_HEAD_MAX = 8000;    // start a repeated show's song up to this much early (the speaker is slow to start)
const QUEUE_AHEAD_MS = 1500;    // a repeated show without music: sent this early, to start exactly as it ends
const REALIGN_MS = [4000, 12000];   // check the speaker's position again this long into the song
const REALIGN_MIN = 120;        // and move the lights if they're this far out

/** Same hash as the app's FNV1a (each Int as 8 little-endian bytes). */
function fnv(values: Iterable<number>): number {
  let h = 2166136261;
  for (const v of values) {
    let x = BigInt.asUintN(64, BigInt(Math.trunc(v)));
    for (let i = 0; i < 8; i++) {
      h = Math.imul((h ^ Number(x & 0xffn)) >>> 0, 16777619) >>> 0;
      x >>= 8n;
    }
  }
  return Math.max(h >>> 0, 1);
}

const fwAtLeast = (fw: unknown, major: number, minor: number) => {
  const v = String(fw ?? '0').split('.').map(Number).concat([0, 0]);
  return v[0] > major || (v[0] === major && v[1] >= minor);
};

/** Segment as the firmware's integers: 19, or 23 with the direction (ShowCompiler.Segment.ints). */
/**
 * What's playing: the show in each kind of upload, and which zones (props) each controller has LEDs on,
 * so it only gets those zones' segments (per: its upload, made when first needed).
 */
interface Current {
  show: Show; plain: ShowUpload; text: ShowUpload | null; curve?: ShowUpload | null; mouth?: ShowUpload | null; t0: number; endsAt: number; scene?: boolean;
  zones?: Map<string, Set<number>>; per?: Map<string, ShowUpload>;
  stream?: boolean;        // drawn by the server and streamed whole (Show.stream): nothing loaded on the controllers
  from?: number;           // trimmed: show time (ms) it begins at; t0 is still its time 0 (endsAt its trimmed end)
  to?: number;             //   and ends at
}

/** The zones each controller has LEDs on. */
const controllerZones = (layout: Layout) => new Map(layout.controllers.map(c => [c.id, new Set(c.geo.map(g => g[7]))]));

const errText = (e: unknown) => (e instanceof Error ? e.message : String(e)).slice(0, 160);

function segmentInts(s: Segment, withDir: boolean): number[] {
  const base = [s.zone, s.t0, s.t1, s.p0, s.fx, s.pal, s.bri, s.scl, s.rate, s.c1, s.c2, s.mode, ...s.group];
  return withDir ? base.concat(s.dir ? [1, ...s.dir] : [0, 0, 0, 0]) : base;
}

/** A show as one kind of controller takes it: its segments as integers (19, 23, 29 or 32 each), its texts and curves. */
interface ShowUpload { id: number; ints: number[][]; per: number; texts?: string[]; curves?: number[][]; mouths?: number[][] }

/** A curve's points as the firmware takes them: (position 0–65535 << 8) | level 0–255. */
const packCurve = (points: [number, number][]) => points.map(([u, l]) => Math.round(u * 65535) * 256 + Math.round(l * 255));

export class Scheduler {
  private showTimer?: NodeJS.Timeout;
  private busy = false;
  private activeId: string | null = null;
  // `plain` for every controller; `text` (29-integer segments with the texts) for those that draw text
  // effects themselves (firmware 1.15+), when the show has any.
  private current: Current | null = null;
  /** The normal look's scene playing now (outside schedules and shows): its id and upload. */
  private normal: { id: string; upload: number } | null = null;
  private pausedId: string | null = null;      // "stop for now": this window stays off until it ends
  private manual: Show | null = null;          // a show started by hand (Home Assistant, API): plays once
  private online = new Set<string>();
  private message: string | null = null;
  private nextCache: { minute: number; value: ScheduleStatus['next'] } = { minute: -1, value: null };
  private musicOn = false;                     // the speaker is playing a song we started
  private realignTimers: NodeJS.Timeout[] = [];
  private speakerStartMs = 0;                  // how long the speaker last took to start a song (learned)

  private deviceAudio = new Set<string>();     // controllers whose own speaker is playing a show's music

  constructor(private project: () => AppData, private controllers: Controllers, private streamer?: Streamer, private speakers?: Speakers,
              private pcm?: Pcm) {}

  /**
   * Runs `f` when the current show (and the pause after it) is over, following any realignment; `earlyMs`
   * before that when the next show's music should be asked for ahead (the speaker takes a while to start).
   */
  private afterShow(f: () => void, earlyMs = 0) {
    clearTimeout(this.showTimer);
    const wait = () => {
      const left = (this.current?.endsAt ?? 0) + GAP_MS - earlyMs - Date.now();
      if (left > 50) { this.showTimer = setTimeout(wait, left); return; }     // moved later by realign()
      this.showTimer = undefined;
      f();
    };
    const left = (this.current?.endsAt ?? Date.now() + 1000) + GAP_MS - earlyMs - Date.now();
    this.showTimer = setTimeout(wait, Math.max(left, 0));
  }

  /** devices: the controllers' own speakers too (not when a show starts: it tells them itself). */
  private stopMusic(devices = true) {
    this.realignTimers.forEach(clearTimeout);
    this.realignTimers = [];
    if (devices) this.stopDeviceAudio();
    if (!this.musicOn) return;
    this.musicOn = false;
    void this.speakers?.stop();
  }

  start() {
    setInterval(() => this.tick().catch(e => console.error('scheduler:', e)), 5000);
    setTimeout(() => this.tick().catch(() => {}), 3000);
    setInterval(() => this.geometryForReturning().catch(e => console.error('geometry:', e)), 5000);
  }

  private geoSeen = new Set<string>();
  /**
   * A controller that was offline (unplugged, power cut, new firmware) when the layout changed gets the
   * current geometry as soon as it is back, so its own effects use the layout as it is now. Only sent
   * when its copy is out of date.
   */
  private async geometryForReturning() {
    if (this.busy) return;                       // a show is (re)starting and sends geometry itself; try again next time
    const data = this.project();
    const online = data.controllers.filter(c => this.controllers.status.has(c.id));
    const back = online.filter(c => !this.geoSeen.has(c.id));
    this.geoSeen = new Set(online.map(c => c.id));
    if (!back.length) return;
    const layout = computeLayout(data);
    for (const c of back) {
      try { await this.sendGeometry(c.id, c.host, layout); }
      catch (e) { this.geoSeen.delete(c.id); console.error(`geometry: ${c.name}:`, (e as Error).message); }
    }
  }

  status(): ScheduleStatus {
    const settings = this.project().schedule;
    const active = this.activeId ? settings?.items.find(s => s.id === this.activeId) : null;
    const minute = Math.floor(Date.now() / 60000);
    if (this.nextCache.minute !== minute) {
      const n = nextStart(settings, new Date());
      this.nextCache = { minute, value: n ? { id: n.schedule.id, name: n.schedule.name, at: n.at.getTime() } : null };
    }
    return {
      enabled: !!settings?.enabled,
      active: active ? { id: active.id, name: active.name } : null,
      show: this.current && !this.normal ? { id: this.current.show.id, name: this.current.show.name, startedAt: this.current.t0, endsAt: this.current.endsAt } : null,
      manual: !!this.manual,
      next: this.nextCache.value,
      pausedUntilEnd: !!this.pausedId && this.pausedId === activeSchedule(settings, new Date())?.id,
      message: this.message,
    };
  }

  /** Stops the running schedule until its window ends (the next window starts as normal). */
  async pause() {
    const s = activeSchedule(this.project().schedule, new Date());
    if (!s) return;
    this.pausedId = s.id;
    await this.finish(s);
  }

  /** Starts the current window again after a pause. */
  async resume() {
    this.pausedId = null;
    for (let i = 0; i < 100 && this.busy; i++) await new Promise(r => setTimeout(r, 100));
    await this.tick();
  }

  /** A schedule's window is open and playing (not stopped until it ends), or a show started by hand is. */
  get takesPriority() { return !!this.activeId || !!this.manual; }

  /**
   * A look picked by hand (a scene, or one effect) while a schedule or a show started by hand is playing:
   * the schedule stops until its window ends (Scheduled / resume() brings it back) and the normal look
   * shows now.
   */
  async takeOver() {
    for (let i = 0; i < 100 && this.busy; i++) await new Promise(r => setTimeout(r, 100));
    this.busy = true;
    try {
      const s = activeSchedule(this.project().schedule, new Date());
      if (s) this.pausedId = s.id;
      if (this.current) this.streamer?.stopShow();
      this.stopMusic();
      clearTimeout(this.showTimer);
      this.activeId = null;
      this.manual = null;
      this.current = null;
      this.normal = null;
      this.message = null;
      console.log('scheduler: a look picked by hand takes over until the schedule\'s window ends');
      await this.applyNormal(true);
    } finally {
      this.busy = false;
    }
  }

  /** Something changed (a save): re-check now rather than within 5 s. */
  poke() { this.tick().catch(() => {}); }

  private geoTimer?: NodeJS.Timeout;
  /**
   * After the project changes (e.g. LED positions edited on the website), sends the new geometry to the
   * controllers that are online and hold an older copy, so their own effects use it. Debounced.
   */
  syncGeometry() {
    clearTimeout(this.geoTimer);
    this.geoPending = true;
    this.geoTimer = setTimeout(async () => {
      try {
        const data = this.project();
        const layout = computeLayout(data);
        for (const c of data.controllers) {
          if (!this.controllers.status.has(c.id)) continue;
          try { await this.sendGeometry(c.id, c.host, layout); } catch (e) { console.error(`geometry: ${c.name}:`, (e as Error).message); }
        }
      } finally { this.geoPending = false; }
    }, 2000);
  }
  private geoPending = false;

  /**
   * Whether each controller holds the current LED positions (for the website's status line):
   * current, old (out of date: a send failed, or it was set by an app with a different copy), offline
   * (gets them when it is back), or none (no mapped LEDs). `sending` while a change is on its way.
   */
  geometryStatus(): { sending: boolean; controllers: Record<string, 'current' | 'old' | 'offline' | 'none'> } {
    const data = this.project();
    const layout = computeLayout(data);
    const out: Record<string, 'current' | 'old' | 'offline' | 'none'> = {};
    for (const c of data.controllers) {
      const id = this.geometryId(c.id, layout);
      if (id == null) out[c.id] = 'none';
      else if (!this.controllers.status.has(c.id)) out[c.id] = 'offline';
      else out[c.id] = this.controllers.status.get(c.id)?.geoId === id ? 'current' : 'old';
    }
    return { sending: this.geoPending, controllers: out };
  }

  private geometryId(cid: string, layout: Layout): number | null {
    const g = layout.controllers.find(x => x.id === cid);
    return g && g.geo.length ? fnv([g.base, ...g.geo.flat(), ...layout.zoneFrames]) : null;
  }

  /** Plays one show now (lights only), then goes back to the schedule or the normal look. */
  async playNow(showId: string): Promise<boolean> {
    const show = showsOf(this.project()).find(x => x.id === showId);
    if (!show) return false;
    await this.waitIdle();
    this.busy = true;
    try {
      clearTimeout(this.showTimer);
      this.manual = show;
      this.current = null;
      this.normal = null;
      await this.startShow(normaliseShow(show));
      this.afterShow(() => { void this.manualEnded(); });
    } finally {
      this.busy = false;
    }
    return true;
  }

  /** Stops a show started by hand (or the running schedule's show, until its window ends). */
  async stopNow() {
    if (this.manual) { await this.manualEnded(); return; }
    if (this.activeId) await this.pause();
  }

  private async manualEnded() {
    clearTimeout(this.showTimer);
    this.manual = null;
    this.current = null;
    this.streamer?.stopShow();
    this.stopMusic();
    const data = this.project();
    if (activeSchedule(data.schedule, new Date())) { this.activeId = null; await this.tick(); return; }
    // The normal look (its scene, or the plain look; props with their own look go back to it).
    await this.showNormalLook();
  }

  private async waitIdle() {
    for (let i = 0; i < 100 && this.busy; i++) await new Promise(r => setTimeout(r, 100));
  }

  private async tick() {
    if (this.busy || this.manual) return;
    this.busy = true;
    try {
      const data = this.project();
      const now = new Date();
      let s = activeSchedule(data.schedule, now);
      if (this.pausedId && s?.id !== this.pausedId) this.pausedId = null;     // that window is over
      if (s && s.id === this.pausedId) s = null;

      if (!s) {
        if (this.activeId) {
          const old = data.schedule?.items.find(x => x.id === this.activeId);
          await this.finish(old ?? null);
          return;
        }
        await this.keepNormal();
        return;
      }
      this.normal = null;
      if (s.id !== this.activeId) {
        this.activeId = s.id;
        this.current = null;
        console.log(`scheduler: "${s.name}" started`);
        await this.next(s);
        return;
      }
      if (!this.current) { await this.next(s); return; }

      await this.rejoin(data);
    } finally {
      this.busy = false;
    }
  }

  /** Controllers that have come back (e.g. after a power cut) join the show or scene where it is. */
  private async rejoin(data: AppData) {
    const cur = this.current;
    const back = data.controllers.filter(c => this.controllers.status.has(c.id) && !this.online.has(c.id));
    const lit = (c: (typeof back)[number]) => c.strings.some(s => s.count > 0);
    this.online = new Set(data.controllers.filter(c => this.controllers.status.has(c.id)).map(c => c.id));
    if (!cur || !back.length || cur.endsAt - Date.now() <= 3000 || cur.stream) return;   // (streamed: they get the frames anyway)
    const layout = computeLayout(data);
    for (const [id, z] of controllerZones(layout)) if (!cur.zones?.has(id)) (cur.zones ??= new Map()).set(id, z);
    for (const c of back) {
      try {
        await this.sendGeometry(c.id, c.host, layout);
        const up = this.uploadFor(c.id, cur);
        if (cur.scene) await request(c.host, 'POST', '/api/state', { ...this.controllers.stateBody(data.state), keepZones: true }, 3000);
        if (lit(c)) {
          await this.load(c.id, c.host, up);
          await this.play(c.host, up.id, cur.t0, cur.scene, cur.from);
        }
        if (!cur.scene && cur.show.audioFile && this.controllers.status.get(c.id)?.speaker) void this.deviceAudioStart(cur.show.audioFile, cur.t0, false, [c.id], cur.from, cur.to, showGain(cur.show));
        console.log(`scheduler: ${c.name} joined "${cur.show.name}"`);
      } catch (e) {
        console.error(`scheduler: ${c.name}:`, errText(e));
        this.online.delete(c.id);                   // try again at the next tick
      }
    }
  }

  // ---------- the normal look ----------

  /** A scene is on the lights as the normal look. */
  get playingNormalScene() { return !!this.normal; }

  /** The normal look's scene, when it has one and the lights are on. */
  private normalScene(data = this.project()): Scene | undefined {
    return data.state.on !== false ? findScene(data, data.state.scene) : undefined;
  }

  /**
   * Puts the normal look on the lights (after a schedule or show, or when it changed): its scene, or the
   * plain look. keepZones: props with their own look keep it.
   */
  async showNormalLook() {
    // Take the lock with no pause between seeing it free and taking it (a save calls this and then pokes
    // the schedule check, which would otherwise start the same scene alongside).
    for (let i = 0; i < 100 && this.busy; i++) await new Promise(r => setTimeout(r, 100));
    if (this.activeId || this.manual) return;           // it comes back when they end
    this.busy = true;
    try { await this.applyNormal(true); } finally { this.busy = false; }
  }

  /** The normal look changed (a save, Home Assistant): put it on the lights if a scene is involved. */
  async lookChanged() {
    if (!this.normal && !this.normalScene()) return;     // a plain look: the app / website send it themselves
    await this.showNormalLook();
  }

  private async applyNormal(force: boolean) {
    const data = this.project();
    const sc = this.normalScene(data);
    const body = { ...this.controllers.stateBody(data.state), keepZones: true };
    if (!sc) {
      if (this.normal && this.current?.scene) this.streamer?.stopShow();
      const was = this.normal;
      this.normal = null;
      if (this.current?.scene) this.current = null;
      if (was || force) await Promise.allSettled(data.controllers.map(c => request(c.host, 'POST', '/api/state', body, 3000)));
      return;
    }
    // Brightness and power (and the props' own looks) go with the plain look; then the scene, carrying on
    // where it was when it's the same one.
    const same = this.normal?.id === sc.id && this.current?.scene && this.current.show.id === sc.id;
    const cur = same ? this.current! : null;
    await Promise.allSettled(data.controllers.filter(c => this.controllers.status.has(c.id)).map(c => request(c.host, 'POST', '/api/state', body, 3000)));
    if (cur && this.normal?.upload === this.sceneUploadId(sc, data)) {
      await Promise.allSettled(data.controllers.filter(c => this.controllers.status.has(c.id))
        .map(c => this.play(c.host, this.uploadFor(c.id, cur).id, cur.t0, true)));
      return;
    }
    const started = await this.startShow(sceneAsShow(sc), { scene: true, seconds: SCENE_SECONDS - 300 });
    this.normal = { id: sc.id, upload: started.plain.id };
    this.afterShow(() => { void this.showNormalLook(); });      // a fresh start before it runs out
  }

  /** Checks the normal look's scene is the one playing (it was edited, chosen, or taken off). */
  private async keepNormal() {
    if (this.manual) return;
    const data = this.project();
    const sc = this.normalScene(data);
    if (!sc) { if (this.normal) await this.applyNormal(false); return; }
    if (!this.normal || this.normal.id !== sc.id || this.normal.upload !== this.sceneUploadId(sc, data)) { await this.applyNormal(false); return; }
    await this.rejoin(data);
  }

  /** The id a scene's upload gets as it is now (so an edit is noticed). */
  private uploadIds = new WeakMap<AppData, Map<string, number>>();
  private sceneUploadId(sc: Scene, data: AppData): number {
    let m = this.uploadIds.get(data);
    if (!m) this.uploadIds.set(data, m = new Map());
    const known = m.get(sc.id);
    if (known != null) return known;
    const id = this.computeSceneUploadId(sc, data);
    m.set(sc.id, id);
    return id;
  }
  private computeSceneUploadId(sc: Scene, data: AppData): number {
    const layout = computeLayout(data);
    const segs = compileShow(sceneAsShow(sc), data.plants, zoneOfPlantAt, OTHER_ZONE, layout.groupFrame);
    const withDir = segs.some(x => x.dir);
    return fnv(segs.map(x => segmentInts(x, withDir)).flat());
  }

  /** The window has ended (or was paused): lights off or back to the normal look. */
  private async finish(s: Schedule | null) {
    if (this.current) this.streamer?.stopShow();
    this.stopMusic();
    clearTimeout(this.showTimer);
    const was = this.activeId;
    this.activeId = null;
    this.current = null;
    this.message = null;
    if (!was && !s) return;
    const data = this.project();
    console.log(`scheduler: "${s?.name ?? 'schedule'}" ended`);
    this.normal = null;
    if (s?.after === 'look') await this.applyNormal(true);
    else await Promise.allSettled(data.controllers.map(c => request(c.host, 'POST', '/api/show/stop?dark=1')));
  }

  /** Plays the schedule's next show (after the current one, looping). */
  private async next(s: Schedule) {
    clearTimeout(this.showTimer);
    const data = this.project();
    const shows = showsOf(data), scenes = scenesOf(data);
    type Item = { id: string; show?: Show; scene?: Scene };
    const list = s.shows.map((id): Item | null => {
      const show = shows.find(x => x.id === id);
      if (show) return show.duration > 0 ? { id, show } : null;
      const scene = scenes.find(x => x.id === id);
      return scene ? { id, scene } : null;
    }).filter((x): x is Item => !!x);
    if (!list.length) { this.message = 'None of this schedule\'s shows or scenes exist any more.'; return; }
    const at = this.current ? list.findIndex(x => x.id === this.current!.show.id) : -1;
    const idx = (at + 1) % list.length;
    const item = list[idx];
    this.normal = null;
    if (item.scene) {
      // A scene on its own holds the whole window (started afresh before it runs out); in a list, it plays
      // for the schedule's scene time.
      const seconds = list.length === 1 ? SCENE_SECONDS - 300 : Math.max(0.5, s.sceneMinutes ?? 10) * 60;
      await this.startShow(sceneAsShow(item.scene), { scene: true, seconds });
    } else {
      // The same show again, already on the controllers and they can queue it: it starts exactly as the
      // last one ends (they carry on until then).
      const prev = this.current;
      const at = prev && !prev.scene && prev.show.id === item.id && prev.endsAt > Date.now() + 200 && (prev.stream || this.allQueue(data, showSpan(item.show!).start > 0)) ? prev.endsAt : undefined;
      await this.startShow(normaliseShow(item.show!), { at });
    }
    // The same show again next: with music, ask the speaker for the song a little early, so it is playing
    // when this one ends; without, send it ahead to controllers that can queue it.
    const following = list[(idx + 1) % list.length];
    const music = !!item.show?.audioFile && !!this.speakers?.enabled;
    const early = !item.show || following.id !== item.id ? 0
      : music ? Math.min(MUSIC_HEAD_MAX, Math.round(this.speakerStartMs * 0.8))
      : item.show.stream || this.allQueue(data, showSpan(item.show).start > 0) ? QUEUE_AHEAD_MS : 0;
    this.afterShow(() => { void this.advance(s.id); }, early);
  }

  /** Compiles, loads and starts one show on every ready controller, and its music on the speaker. */
  /** Every controller that's online can queue a show's repeat (firmware with "showQueue"). */
  private allQueue(data: AppData, trimmed = false) {
    const online = data.controllers.filter(c => this.controllers.status.has(c.id));
    return online.length > 0 && online.every(c => !!this.controllers.status.get(c.id)?.showQueue && (!trimmed || !!this.controllers.status.get(c.id)?.showFrom));
  }

  /** at: show time 0 at this wall-clock time (a queued repeat) rather than just after it's loaded. */
  private async startShow(show: Show, opts: { scene?: boolean; seconds?: number; at?: number } = {}) {
    this.realignTimers.forEach(clearTimeout);
    this.realignTimers = [];
    const data = this.project();
    const layout = computeLayout(data);
    // A trimmed show plays only its part: the controllers start at its start (`from`) and stop at its end.
    const span = opts.scene ? null : showSpan(show);
    const from = span ? Math.round(span.start * 1000) : 0;
    const trimmed = !!span && (span.start > 0 || span.end < show.duration);
    const all = compileShow(show, data.plants, zoneOfPlantAt, OTHER_ZONE, layout.groupFrame);
    const segs = span ? trimSegments(all, show) : all;
    if (!segs.length) {
      this.message = `"${show.name}" is empty.`;
      this.current = { show, plain: { id: 0, ints: [], per: 19 }, text: null, t0: Date.now(), endsAt: Date.now() + 5000, scene: opts.scene };
      this.stopMusic();
      return this.current;
    }
    const withDir = segs.some(x => x.dir);
    const ints = segs.map(x => segmentInts(x, withDir));
    const id = fnv(ints.flat());
    // Text effects drawn on the controllers: each segment also carries its text, picture box and target.
    let text: ShowUpload | null = null, ints29: number[][] | null = null, chars: number[] = [], texts: string[] | undefined;
    if (segs.some(x => x.fx === 200 || x.fx === 202)) {
      const t = segmentTexts(segs, layout, Date.now(), this.streamer?.zone() ?? 'UTC');
      ints29 = segs.map((x, i) => segmentInts(x, true).concat(
        t.seg[i] ? [t.seg[i]!.text, ...(t.seg[i]!.box ?? [1, 0, 1, 0]), t.seg[i]!.target] : [0, 1, 0, 1, 0, 0]));
      chars = t.texts.flatMap(s => [...s].map(ch => ch.charCodeAt(0)).concat(0));
      texts = t.texts;
      text = { id: fnv(ints29.flat().concat(chars)), ints: ints29, per: 29, texts };
    }
    // Brightness curves, for controllers that play them ("curves"): 32-integer segments and the curves.
    let curve: ShowUpload | null = null;
    if (segs.some(x => x.curve)) {
      const table: string[] = [], curves: number[][] = [];
      const ints32 = segs.map((x, i) => {
        const base = ints29 ? ints29[i] : segmentInts(x, true).concat([0, 1, 0, 1, 0, 0]);
        if (!x.curve) return base.concat([0, 0, 0]);
        const key = JSON.stringify(x.curve.points);
        let k = table.indexOf(key);
        if (k < 0 && table.length < 32) { k = table.push(key) - 1; curves.push(packCurve(x.curve.points)); }
        return base.concat(k < 0 ? [0, 0, 0] : [k + 1, x.curve.mode, x.curve.span]);
      });
      curve = { id: fnv(ints32.flat().concat(chars, curves.flat(), [32])), ints: ints32, per: 32, texts, curves };
    }
    // Face mouth tracks, for controllers that play them ("faceMouth"): 33-integer segments and the tracks,
    // each key (ms from the clip's start << 4) | shape.
    let mouth: ShowUpload | null = null;
    if (segs.some(x => x.mouth?.length)) {
      const table: string[] = [], mouths: number[][] = [];
      const ints33 = segs.map((x, i) => {
        const base = curve ? curve.ints[i] : (ints29 ? ints29[i] : segmentInts(x, true).concat([0, 1, 0, 1, 0, 0])).concat([0, 0, 0]);
        if (!x.mouth?.length) return base.concat([0]);
        const key = JSON.stringify(x.mouth);
        let k = table.indexOf(key);
        if (k < 0 && table.length < 16) { k = table.push(key) - 1; mouths.push(x.mouth.map(([ms, v]) => ms * 16 + (v & 15))); }
        return base.concat([k < 0 ? 0 : k + 1]);
      });
      mouth = { id: fnv(ints33.flat().concat(chars, (curve?.curves ?? []).flat(), mouths.flat(), [33])), ints: ints33, per: 33,
        texts, curves: curve?.curves, mouths };
    }
    const needs = segs.some(x => x.fx >= 200) ? [1, 8] : segs.some(x => x.fx >= 19) ? [1, 7] : withDir || segs.some(x => x.fx >= 15) ? [1, 6] : [1, 3];
    // Streamed whole: the server draws every frame, so any firmware shows it and nothing is loaded.
    const stream = !opts.scene && !!show.stream && !!this.streamer?.canStream;

    const online = data.controllers.filter(c => this.controllers.status.has(c.id));
    this.online = new Set(online.map(c => c.id));
    const old = stream ? [] : online.filter(c => !fwAtLeast(this.controllers.status.get(c.id)?.fw, needs[0], needs[1]));
    this.message = old.length ? `${old.map(c => c.name).join(', ')} need${old.length === 1 ? 's' : ''} firmware ${needs.join('.')} or later for "${show.name}".` : null;
    if (show.stream && !stream && !opts.scene) this.message = `${this.message ?? ''} "${show.name}" can't be streamed (the server's effects didn't load): loading it onto the controllers instead.`.trim();
    // (A controller with no LEDs, only a speaker, gets no show: just its music below.)
    const ready = online.filter(c => !old.includes(c) && c.strings.some(s => s.count > 0));
    // Controllers with their own speaker play the music too (alongside any Home Assistant speaker).
    const devSpeakers = !opts.scene && show.audioFile && this.pcm ? online.filter(c => this.controllers.status.get(c.id)?.speaker) : [];
    if (devSpeakers.length) void this.pcm!.ensure(show.audioFile!).catch(() => {});      // (decoded while the show loads)

    const cur: Current = { show, plain: { id, ints, per: withDir ? 23 : 19 }, text, curve, mouth, t0: 0, endsAt: 0, scene: opts.scene, zones: controllerZones(layout), stream, from, to: trimmed ? Math.round(span!.end * 1000) : 0 };
    const noFace = segs.some(x => x.fx === 24) && !stream ? ready.filter(c => Number(this.controllers.status.get(c.id)?.fxCount ?? 0) < 25) : [];
    if (noFace.length) this.message = `${this.message ? `${this.message} ` : ''}${noFace.map(c => c.name).join(', ')} need${noFace.length === 1 ? 's' : ''} the updated firmware for the Face effect.`;
    const flat = curve && !stream ? ready.filter(c => !this.controllers.status.get(c.id)?.curves) : [];
    if (flat.length) {
      const m = `${flat.map(c => c.name).join(', ')} play${flat.length === 1 ? 's' : ''} "${show.name}" without its brightness curves until updated.`;
      this.message = this.message ? `${this.message} ${m}` : m;
    }
    // A controller that couldn't take the show (unreachable, too big, refused) is named in the status message
    // and left out of `online`, so rejoin() tries it again every few seconds while the show plays.
    const failed = new Map<string, string>();
    const loads = await Promise.allSettled(ready.map(async c => {
      if (stream) {
        // Whatever they were playing stops (dark until the frames arrive), unless this streamed show runs on.
        if (!this.current?.stream) await request(c.host, 'POST', '/api/show/stop?dark=1', undefined, 2000);
        return;
      }
      await this.sendGeometry(c.id, c.host, layout);
      await this.load(c.id, c.host, this.uploadFor(c.id, cur));
    }));
    loads.forEach((r, i) => { if (r.status === 'rejected') failed.set(ready[i].id, `${ready[i].name}: ${errText(r.reason)}`); });
    // (Controllers' own speakers need a moment to fetch the start of the song.)
    cur.t0 = (opts.at != null && opts.at > Date.now() + 100 ? opts.at : Date.now() + (devSpeakers.length ? DEVICE_AUDIO_LEAD_MS : LEAD_MS)) - from;
    // The music: start it, then start the lights from where the speaker says the song is.
    let song: { zero: number; url: string; asked: number } | null = null;
    if (this.speakers?.enabled && show.audioFile) {
      try {
        // (Counts as playing from the moment it's asked for: a speaker slow to say so can still start the song,
        // and it must be stopped when the schedule ends.)
        this.musicOn = true;
        song = await this.speakers.play(show.audioFile, trimmed ? span : null, showGain(show));
        this.speakerStartMs = Math.max(0, song.zero - song.asked);
        cur.t0 = song.zero - from + show.latencyMs + this.speakers.delayMs;     // (a trimmed song's 0:00 is at `from`)
      } catch (e) {
        const m = `Music for "${show.name}": ${(e as Error).message}. Playing the lights without it.`;
        this.message = this.message ? `${this.message} ${m}` : m;
        console.error('scheduler:', m);
      }
    } else this.stopMusic(false);
    cur.endsAt = cur.t0 + (opts.seconds != null ? opts.seconds * 1000 : span ? span.end * 1000 : show.duration * 1000);
    this.current = cur;
    if (devSpeakers.length) {
      const m = await this.deviceAudioStart(show.audioFile!, cur.t0, opts.at != null, undefined, from, cur.to, showGain(show));
      if (m) { this.message = this.message ? `${this.message} ${m}` : m; console.error('scheduler:', m); }
    } else this.stopDeviceAudio();
    // Its online clips: video for everyone, text only for controllers that don't draw it themselves.
    if (stream) this.streamer!.streamShow(show, cur.t0);
    else this.streamer?.playShow(show, cur.t0, text ? new Set(ready.filter(c => this.controllers.drawsText(c.id)).map(c => c.id)) : undefined);
    const plays = await Promise.allSettled(ready.map(c => failed.has(c.id) || stream ? Promise.resolve() : this.play(c.host, this.uploadFor(c.id, cur).id, cur.t0, opts.scene, from)));
    plays.forEach((r, i) => { if (r.status === 'rejected') failed.set(ready[i].id, `${ready[i].name}: ${errText(r.reason)}`); });
    if (failed.size) {
      const m = `Couldn't start "${show.name}" on ${[...failed.values()].join('; ')}.`;
      this.message = this.message ? `${this.message} ${m}` : m;
      console.error('scheduler:', m);
      for (const id of failed.keys()) this.online.delete(id);
    }
    console.log(opts.scene ? `scheduler: showing the scene "${show.name}" on ${ready.length - failed.size} controller(s)`
      : `scheduler: ${stream ? 'streaming' : 'playing'} "${show.name}" (${Math.round(span ? span.length : show.duration)} s) on ${ready.length - failed.size} controller(s)${song ? ' with music' : ''}`);
    if (song) for (const at of REALIGN_MS) this.realignTimers.push(setTimeout(() => { void this.realign(cur, song!, ready.map(c => c.id)); }, at));
    return cur;
  }

  /**
   * A few seconds into the song, asks the speaker where it is again (it may have buffered, or reported
   * its start late) and moves the lights to match if they're out by more than REALIGN_MIN.
   */
  private async realign(cur: NonNullable<Scheduler['current']>, song: { zero: number; url: string; asked: number }, ids: string[]) {
    if (this.current !== cur || !this.speakers) return;
    const zero = await this.speakers.zero(song.url, song.asked).catch(() => null);
    if (zero == null || this.current !== cur) return;
    const t0 = zero - (cur.from ?? 0) + cur.show.latencyMs + this.speakers.delayMs;
    if (Math.abs(t0 - cur.t0) < REALIGN_MIN || cur.endsAt - Date.now() < 2000) return;
    console.log(`scheduler: lights moved ${Math.round(t0 - cur.t0)} ms to follow the speaker`);
    cur.endsAt += t0 - cur.t0;
    cur.t0 = t0;
    if (this.deviceAudio.size && cur.show.audioFile) void this.deviceAudioStart(cur.show.audioFile, t0, false, undefined, cur.from, cur.to, showGain(cur.show));   // they follow too
    if (cur.stream) { this.streamer?.retime(t0); return; }
    const data = this.project();
    await Promise.allSettled(data.controllers.filter(c => ids.includes(c.id))
      .map(c => this.play(c.host, this.uploadFor(c.id, cur).id, t0, cur.scene, cur.from)));
    this.streamer?.retime(t0);
  }

  private async advance(scheduleId: string) {
    if (this.activeId !== scheduleId) return;
    const s = this.project().schedule?.items.find(x => x.id === scheduleId);
    if (!s || this.busy) { this.showTimer = setTimeout(() => this.advance(scheduleId), 100); return; }
    this.busy = true;
    try { await this.next(s); } catch (e) { console.error('scheduler:', e); } finally { this.busy = false; }
  }

  /** The version of the show a controller takes: with its curves, or the texts when it draws text effects itself. */
  private uploadFor(cid: string, cur: Current): ShowUpload {
    const st = this.controllers.status.get(cid);
    const all = cur.mouth && st?.faceMouth ? cur.mouth                                  // (curves and text too)
      : cur.curve && st?.curves ? cur.curve     // (draws text too)
      : cur.text && this.controllers.drawsText(cid) ? cur.text : cur.plain;
    // Only the segments for its own props: a controller holds far fewer than the whole show (memory is
    // what limits a show's size on boards without PSRAM).
    const zones = cur.zones?.get(cid);
    if (!zones?.size) return all;
    const key = `${cid}|${all.per}|${all.id}`;
    const cached = cur.per?.get(key);
    if (cached) return cached;
    let ints = all.ints.filter(r => zones.has(r[0]));
    if (ints.length === all.ints.length) return all;
    if (!ints.length) ints = all.ints.slice(0, 1);       // none of its props are in the show: one segment it ignores
    const up: ShowUpload = { ...all, ints, id: fnv(ints.flat().concat([all.id, all.per])) };
    (cur.per ??= new Map()).set(key, up);
    return up;
  }

  /** Uploads the show's segments unless the controller already holds it. */
  private async load(cid: string, host: string, cur: ShowUpload) {
    if (this.controllers.status.get(cid)?.showId === cur.id) return;
    for (let offset = 0; offset < cur.ints.length; offset += 50) {
      const end = Math.min(offset + 50, cur.ints.length);
      const q = new URLSearchParams({ offset: String(offset), total: String(cur.ints.length), id: String(cur.id) });
      if (end === cur.ints.length) q.set('final', '1');
      if (cur.per !== 19) q.set('per', String(cur.per));
      const body: Record<string, unknown> = { s: cur.ints.slice(offset, end).flat() };
      if (offset === 0 && cur.texts) body.t = cur.texts;
      if (offset === 0 && cur.curves) body.cv = cur.curves;
      await request(host, 'POST', `/api/show?${q}`, body, 8000);
    }
    // Face mouth tracks, after the segments (long ones in parts).
    for (const [i, keys] of (cur.mouths ?? []).entries()) {
      for (let k = 0; k === 0 || k < keys.length; k += 400) {
        const q = new URLSearchParams({ id: String(cur.id), i: String(i) });
        if (k) q.set('append', '1');
        await request(host, 'POST', `/api/show/mouth?${q}`, { k: keys.slice(k, k + 400) }, 8000);
      }
    }
  }

  /**
   * Starts the loaded show so that show time 0 is at wall-clock `t0` (measured against its uptime clock).
   * scene: it loops instead of ending, and props with their own look keep it (firmware with "scenes").
   */
  private async play(host: string, id: number, t0: number, scene?: boolean, from = 0) {
    const a = Date.now();
    const r = await request(host, 'GET', '/api/time', undefined, 2000) as { up: number };
    const b = Date.now();
    const start = Math.round(r.up + (t0 - (a + b) / 2));
    // from: a trimmed show begins that far in (firmware with "showFrom" waits for it when it's a repeat)
    await request(host, 'POST', '/api/show/play', scene ? { id, start, scene: true } : from > 0 ? { id, start, from } : { id, start }, 2000);
  }

  /**
   * The show's music on the controllers' own speakers (`ids`, or all with one), its 0:00 at wall-clock t0.
   * queue: after the song they're playing (a repeat sent ahead). Returns what went wrong, if anything.
   */
  private async deviceAudioStart(file: string, t0: number, queue: boolean, ids?: string[], fromMs = 0, toMs = 0, gain = 1): Promise<string | null> {
    if (!this.pcm || !this.speakers) return null;
    const data = this.project();
    const list = data.controllers.filter(c => (ids ? ids.includes(c.id) : true) && this.controllers.status.get(c.id)?.speaker);
    if (!list.length) return null;
    let url: string;
    try {
      url = this.speakers.pcmLink(file, gain);
      await this.pcm.ensure(file);
    } catch (e) { return `Speakers on the controllers: ${errText(e)}`; }
    const r = await Promise.allSettled(list.map(async c => {
      const a = Date.now();
      const t = await request(c.host, 'GET', '/api/time', undefined, 2000) as { up: number };
      const b = Date.now();
      // from: a trimmed show's start, in samples (the song still has its 0:00 at t0)
      await request(c.host, 'POST', '/api/audio', { url, start: Math.round(t.up + (t0 - (a + b) / 2)), queue,
        from: Math.round(fromMs * PCM_RATE / 1000), ...(toMs > 0 ? { to: Math.round(toMs * PCM_RATE / 1000) } : {}) }, 2000);
      this.deviceAudio.add(c.id);
    }));
    const bad = r.map((x, i) => x.status === 'rejected' ? `${list[i].name}: ${errText(x.reason)}` : '').filter(Boolean);
    return bad.length ? `Couldn't play the music on ${bad.join('; ')}.` : null;
  }

  private stopDeviceAudio() {
    if (!this.deviceAudio.size) return;
    const data = this.project();
    for (const c of data.controllers) {
      if (this.deviceAudio.has(c.id)) request(c.host, 'POST', '/api/audio', { stop: true }, 2000).catch(() => {});
    }
    this.deviceAudio.clear();
  }

  /** Sends the LED geometry (as the app does) when the controller's copy is out of date. */
  private async sendGeometry(cid: string, host: string, layout: Layout) {
    const g = layout.controllers.find(x => x.id === cid);
    const id = this.geometryId(cid, layout);
    if (!g || id == null) return;
    if (this.controllers.status.get(cid)?.geoId === id) return;
    for (let offset = 0; offset < g.geo.length; offset += 60) {
      const end = Math.min(offset + 60, g.geo.length);
      const q = new URLSearchParams({ offset: String(offset), total: String(g.geo.length) });
      const body: Record<string, unknown> = { g8: g.geo.slice(offset, end).flat() };
      if (end === g.geo.length) {
        q.set('final', '1'); q.set('base', String(g.base)); q.set('id', String(id));
        body.zf = layout.zoneFrames;
      }
      await request(host, 'POST', `/api/positions?${q}`, body, 8000);
    }
    const st = this.controllers.status.get(cid);
    if (st) st.geoId = id;                     // until the next poll says so
  }
}
