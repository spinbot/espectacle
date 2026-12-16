// Shows, as the app stores them (ShowModels.swift), and a port of the app's ShowCompiler so the
// website plays a show exactly as the controllers will. When writing shows, every field must be
// present: the app's decoder requires them.
import type { AppData, Plant, UUID } from './project.js';
import { dirVector, hasDirSetting } from './catalog.js';
import { isOnlineFx } from './online.js';

export interface ShowClip {
  id: UUID;
  start: number;          // seconds
  duration: number;       // seconds
  fx: number; pal: number; bri: number; scl: number;
  c1: number; c2: number;
  beats: number | null;   // cycle length in beats (when the show has a tempo)
  seconds: number;        // cycle length in seconds (no tempo, or beats null)
  dirYaw?: number | null;   // direction of travel in degrees (see dirVector); null = effect default
  dirPitch?: number | null;
  text?: string | null;     // online effects: marquee text
  media?: string | null;    //   video file
  mediaFrom?: number | null;   //   the part of it that plays (seconds; null: from the start / to the end)
  mediaTo?: number | null;
  target?: number | null;   //   countdown to (ms); null = next Christmas
  curve?: ClipCurve | null; // brightness over the clip (or each cycle); null = steady
  /** Face: the mouth over the clip, [seconds from its start, mouth shape (MOUTH_SHAPES)], in time order. */
  mouth?: [number, number][] | null;
}

/** The Face's mouth shapes, in the firmware's order (effects.cpp MOUTHS), with the key that types each. */
export const MOUTH_SHAPES: { name: string; key: string }[] = [
  { name: 'Rest', key: 'r' }, { name: 'M B P', key: 'm' }, { name: 'Ah', key: 'a' }, { name: 'Ee', key: 'e' },
  { name: 'Oh', key: 'o' }, { name: 'Oo', key: 'u' }, { name: 'F V', key: 'f' }, { name: 'L', key: 'l' }, { name: 'W Q', key: 'w' },
];

/** A mouth track's shape at `ms` from its clip's start: 0 = none yet (the expression's), else 1 + the shape. */
export function mouthAt(keys: [number, number][] | null | undefined, ms: number): number {
  if (!keys?.length || ms < 0) return 0;
  let lo = 0, hi = keys.length - 1, found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (keys[mid][0] <= ms) { found = mid; lo = mid + 1; } else hi = mid - 1;
  }
  return found < 0 ? 0 : keys[found][1] + 1;
}

/**
 * A clip's brightness curve: points [position 0–1, level 0–1] in order of position, eased between them.
 * span 'clip': once over the whole clip (stretches with it); 'cycle': again every cycle (beats or seconds).
 * preset: the preset it came from ('custom' once edited), for showing its name.
 */
export interface ClipCurve {
  preset: string;
  span: 'clip' | 'cycle';
  points: [number, number][];
}

export const CURVE_MAX_POINTS = 8;

export const CURVE_PRESETS: { id: string; name: string; points: [number, number][] }[] = [
  { id: 'easeIn', name: 'Ease in', points: [[0, 0], [0.25, 1], [1, 1]] },
  { id: 'easeOut', name: 'Ease out', points: [[0, 1], [0.75, 1], [1, 0]] },
  { id: 'easeInOut', name: 'Ease in and out', points: [[0, 0], [0.2, 1], [0.8, 1], [1, 0]] },
  { id: 'swell', name: 'Swell', points: [[0, 0], [0.5, 1], [1, 0]] },
  { id: 'rise', name: 'Rise', points: [[0, 0], [1, 1]] },
  { id: 'decay', name: 'Decay', points: [[0, 1], [1, 0]] },
  { id: 'dip', name: 'Dip', points: [[0, 1], [0.5, 0.15], [1, 1]] },
];

export const curveName = (c: ClipCurve | null | undefined) =>
  !c ? 'Steady' : CURVE_PRESETS.find(p => p.id === c.preset)?.name ?? 'Custom';

/** The level (0–1) of a curve at position u (0–1): smoothstep between points, as the firmware does. */
export function curveLevel(points: [number, number][], u: number): number {
  if (!points.length) return 1;
  if (u <= points[0][0]) return points[0][1];
  for (let i = 0; i + 1 < points.length; i++) {
    const [a, l0] = points[i], [b, l1] = points[i + 1];
    if (u > b) continue;
    if (b <= a) return l1;
    let f = (u - a) / (b - a);
    f = f * f * (3 - 2 * f);
    return l0 + (l1 - l0) * f;
  }
  return points[points.length - 1][1];
}

/** Points cleaned up: in order, inside 0–1, at most CURVE_MAX_POINTS. */
export function tidyCurve(c: ClipCurve): ClipCurve {
  const cl = (v: number) => Math.min(1, Math.max(0, Number.isFinite(v) ? v : 0));
  const points = c.points.map(([u, l]) => [cl(u), cl(l)] as [number, number]).sort((a, b) => a[0] - b[0]).slice(0, CURVE_MAX_POINTS);
  return { preset: c.preset ?? 'custom', span: c.span === 'cycle' ? 'cycle' : 'clip', points: points.length ? points : [[0, 1], [1, 1]] };
}

export interface ShowTrack {
  id: UUID;
  targets: UUID[];        // empty = every plant
  together: boolean;      // plants treated as one big plant
  muted: boolean;
  clips: ShowClip[];
}

export interface Show {
  id: UUID;
  name: string;
  audioFile?: string | null;
  audioName?: string | null;
  duration: number;
  bpm?: number | null;
  beatOffset: number;
  latencyMs: number;
  tracks: ShowTrack[];
  /** Played by the server drawing every frame and streaming it (no upload, no size limit, needs the server running). */
  stream?: boolean;
  /** Trimmed: the part of the timeline (seconds, the music's time) that plays. Null: from 0 / to the end. */
  trimStart?: number | null;
  trimEnd?: number | null;
  /** The music's volume, % (100: as it is; up to 200 boosts a quiet song). */
  volume?: number | null;
  /** The song's lyrics (LRC with times, or plain lines), for Face mouths; offset: seconds to move their times by. */
  lyrics?: string | null;
  lyricsOffset?: number | null;
}

/** A show's music volume as a gain (1 = as it is). */
export const showGain = (s: Pick<Show, 'volume'>) => Math.min(200, Math.max(0, s.volume ?? 100)) / 100;

/** The part of a show that plays, in seconds of its timeline (and of its music). */
export function showSpan(s: Pick<Show, 'duration' | 'trimStart' | 'trimEnd'>): { start: number; end: number; length: number } {
  const start = Math.min(Math.max(0, s.trimStart ?? 0), Math.max(0, s.duration - 0.5));
  const end = Math.max(start + 0.5, Math.min(s.duration, s.trimEnd ?? s.duration));
  return { start, end, length: end - start };
}

/**
 * The segments a trimmed show plays: none after its end, and none that are over before its start (the
 * controllers start playing at the trim's start; segments keep the timeline's times).
 */
export function trimSegments(segs: Segment[], s: Pick<Show, 'duration' | 'trimStart' | 'trimEnd'>): Segment[] {
  const { start, end } = showSpan(s);
  const a = Math.round(start * 1000), b = Math.round(end * 1000);
  if (a <= 0 && b >= Math.round(s.duration * 1000)) return segs;
  return segs.filter(x => x.t1 > a && x.t0 < b).map(x => (x.t1 > b ? { ...x, t1: b } : x));
}

/**
 * A new id in the app's format (upper-case UUID). crypto.randomUUID only exists on secure pages (https
 * or localhost), and the website is usually opened over plain http on the LAN, so build one from
 * getRandomValues, which works everywhere.
 */
export const uuid = () => {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;      // version 4
  b[8] = (b[8] & 0x3f) | 0x80;      // RFC 4122 variant
  const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase();
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
};

export const newTrack = (): ShowTrack => ({ id: uuid(), targets: [], together: false, muted: false, clips: [] });

export const newShow = (name: string): Show => ({
  id: uuid(), name, duration: 60, beatOffset: 0, latencyMs: 0, tracks: [newTrack()],
});

export const newClip = (start: number, duration: number, template?: Partial<ShowClip>): ShowClip => ({
  fx: 1, pal: 2, bri: 255, scl: 128, c1: 0xff0000, c2: 0x00a000, beats: 4, seconds: 2, dirYaw: null, dirPitch: null, text: null, media: null, target: null,
  curve: null, ...template, id: uuid(), start, duration,
});

/** Fills in anything missing (older or hand-edited data) so the app can always read it back. */
export function normaliseShow(s: Partial<Show> & { id: UUID }): Show {
  return {
    id: s.id, name: s.name ?? 'Show', audioFile: s.audioFile ?? null, audioName: s.audioName ?? null,
    duration: s.duration ?? 60, bpm: s.bpm ?? null, beatOffset: s.beatOffset ?? 0, latencyMs: s.latencyMs ?? 0,
    stream: s.stream ?? false, trimStart: s.trimStart ?? null, trimEnd: s.trimEnd ?? null, volume: s.volume ?? null, lyrics: s.lyrics ?? null, lyricsOffset: s.lyricsOffset ?? null,
    tracks: (s.tracks ?? []).map(t => ({
      id: t.id ?? uuid(), targets: t.targets ?? [], together: t.together ?? false, muted: t.muted ?? false,
      clips: (t.clips ?? []).map(c => ({ ...newClip(c.start ?? 0, c.duration ?? 1), ...c })),
    })),
  };
}

export const clipCycle = (c: ShowClip, bpm?: number | null) =>
  c.beats != null && bpm != null && bpm > 0 ? c.beats * 60 / bpm : c.seconds;

/** One cycle takes 16777216 / rate ms on the controller. */
export const rateForCycle = (seconds: number) =>
  Math.min(Math.max(Math.round(16777216 / (Math.max(seconds, 0.001) * 1000)), 1), 65535);

export interface Segment {
  zone: number; t0: number; t1: number; p0: number;
  fx: number; pal: number; bri: number; scl: number; rate: number; c1: number; c2: number;
  mode: number; group: number[];
  dir: number[] | null;   // direction of travel (4096 == 1), null = effect default
  text?: string | null;   // online effects only (drawn by the server; not sent to the controllers)
  media?: string | null;
  mediaFrom?: number | null;
  mediaTo?: number | null;
  target?: number | null;
  /** Face mouth track: [ms from p0, shape], in time order. */
  mouth?: [number, number][] | null;
  /** Brightness curve: mode 1 once over `span` ms from p0, 2 again every `span` ms. */
  curve?: { points: [number, number][]; mode: 1 | 2; span: number } | null;
}

/** A segment's brightness at show time tMs, with its curve. */
export function segmentBri(s: Segment, tMs: number): number {
  const c = s.curve;
  if (!c || c.span <= 0) return s.bri;
  let at = Math.max(0, tMs - s.p0);
  if (c.mode === 2) at %= c.span; else at = Math.min(at, c.span);
  return Math.round(s.bri * curveLevel(c.points, at / c.span));
}

/** The curve as a compiled segment carries it (null when steady). */
function segCurve(c: ShowClip, bpm?: number | null): Segment['curve'] {
  if (!c.curve?.points?.length) return null;
  const cycle = c.curve.span === 'cycle';
  const span = cycle ? Math.round(clipCycle(c, bpm) * 1000) : ms(c.duration);
  if (span <= 0) return null;
  return { points: tidyCurve(c.curve).points, mode: cycle ? 2 : 1, span };
}

const UNIT = [0, 0, 0, 2048, -2048, 4096, 2048];
const roundAway = (v: number) => (v < 0 ? -Math.round(-v) : Math.round(v));
const ms = (s: number) => Math.max(0, roundAway(s * 1000));

/** A clip's direction vector, or null when it uses the effect's default. */
export const clipDir = (c: ShowClip) =>
  hasDirSetting(c.fx) && c.dirYaw != null && c.dirPitch != null ? dirVector(c.dirYaw, c.dirPitch) : null;

/** Port of ShowCompiler.compile (iOS app). */
export function compileShow(show: Show, plants: Plant[], zoneOf: (i: number) => number, otherZone: number,
                            groupFrame: (plants: UUID[]) => number[]): Segment[] {
  const frames = new Map<UUID, number[]>();
  for (const t of show.tracks) if (t.together) frames.set(t.id, groupFrame(t.targets));

  const seen = new Set<number>();
  const zones = [...plants.map((p, i) => ({ zone: zoneOf(i), plant: p.id as UUID | null })), { zone: otherZone, plant: null }]
    .filter(z => !seen.has(z.zone) && !!seen.add(z.zone))
    .sort((a, b) => a.zone - b.zone);

  const out: Segment[] = [];
  for (const { zone, plant } of zones) {
    const clips: { prio: number; clip: ShowClip; track: ShowTrack }[] = [];
    show.tracks.forEach((track, prio) => {
      if (track.muted) return;
      const plays = track.targets.length === 0 || (plant !== null && track.targets.includes(plant));
      if (!plays || (plant === null && track.targets.length > 0)) return;
      for (const c of track.clips) if (c.duration > 0.001) clips.push({ prio, clip: c, track });
    });
    if (!clips.length) continue;
    const times = [...new Set(clips.flatMap(c => [ms(c.clip.start), ms(c.clip.start + c.clip.duration)]))].sort((a, b) => a - b);
    for (let k = 0; k + 1 < times.length; k++) {
      const a = times[k], b = times[k + 1];
      if (b <= a) continue;
      let win: (typeof clips)[number] | undefined;
      for (const c of clips) {
        if (ms(c.clip.start) <= a && ms(c.clip.start + c.clip.duration) >= b) {
          if (!win || c.prio > win.prio || (c.prio === win.prio && c.clip.start > win.clip.start)) win = c;
        }
      }
      if (!win) continue;
      const c = win.clip;
      const seg: Segment = {
        zone, t0: a, t1: b, p0: ms(c.start), fx: c.fx, pal: c.pal, bri: c.bri, scl: c.scl,
        rate: rateForCycle(clipCycle(c, show.bpm)), c1: c.c1, c2: c.c2,
        mode: win.track.together ? 2 : 1, group: win.track.together ? frames.get(win.track.id) ?? UNIT : UNIT,
        dir: clipDir(c), curve: segCurve(c, show.bpm),
        ...(c.fx === 24 && c.mouth?.length ? { mouth: c.mouth.map(([t, v]) => [ms(t), v] as [number, number]).sort((x, y) => x[0] - y[0]) } : {}),
        ...(isOnlineFx(c.fx) ? { text: c.text ?? null, media: c.media ?? null, target: c.target ?? null,
          ...(c.media && (c.mediaFrom != null || c.mediaTo != null) ? { mediaFrom: c.mediaFrom ?? null, mediaTo: c.mediaTo ?? null } : {}) } : {}),
      };
      const last = out[out.length - 1];
      if (last && last.zone === zone && last.t1 === a && last.p0 === seg.p0 && last.fx === seg.fx && last.pal === seg.pal &&
          last.bri === seg.bri && last.scl === seg.scl && last.rate === seg.rate && last.c1 === seg.c1 && last.c2 === seg.c2 &&
          last.mode === seg.mode && last.group.join() === seg.group.join() && String(last.dir) === String(seg.dir) &&
          JSON.stringify(last.curve) === JSON.stringify(seg.curve) && JSON.stringify(last.mouth) === JSON.stringify(seg.mouth) &&
          last.text === seg.text && last.media === seg.media && last.target === seg.target &&
          last.mediaFrom === seg.mediaFrom && last.mediaTo === seg.mediaTo) {
        last.t1 = b;
      } else {
        out.push(seg);
      }
    }
  }
  return out;
}

/** The segment showing on each zone at time `tMs` (as firmware/src/show.cpp picks it). */
export function activeSegments(segs: Segment[], tMs: number): Map<number, Segment> {
  const m = new Map<number, Segment>();
  if (tMs < 0) return m;
  for (const s of segs) if (s.t0 <= tMs && tMs < s.t1) m.set(s.zone, s);
  return m;
}

export const showsOf = (data: AppData) => (data.shows ?? []) as Show[];
