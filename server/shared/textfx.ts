// Text effects (Marquee, Countdown) and messages drawn on the controllers (firmware 1.15+). Senders (the
// server, the website, the app) measure each picture here, exactly as a controller would: projected with
// the firmware's integer camera maths (fxPrepare in effects.cpp) over every LED that shares the picture,
// possibly on several controllers. Each controller only knows its own LEDs, so without this box they would
// each size and place the text differently.
import { FX_COUNTDOWN, FX_MARQUEE, nextChristmas } from './online.js';
import type { Layout } from './layout.js';
import type { Segment } from './show.js';

export const OTHER_ZONE = 31;
export const TEXT_MAX = 64;                    // characters a controller keeps (firmware TEXT_MAX)
export const isTextFx = (fx: number) => fx === FX_MARQUEE || fx === FX_COUNTDOWN;

/** Firmware's isqrt32. */
function isqrt32(v: number): number {
  v >>>= 0;
  let r = 0, bit = 1 << 30;
  while (bit > v) bit = Math.floor(bit / 4);
  while (bit) {
    if (v >= r + bit) { v -= r + bit; r = (r >>> 1) + bit; } else r >>>= 1;
    bit = Math.floor(bit / 4);
  }
  return r >>> 0;
}
const cdiv = (a: number, b: number) => Math.trunc(a / b);     // C integer division
const clamp16 = (v: number) => (v > 32767 ? 32767 : v < -32767 ? -32767 : v);

/** The picture's right and up axes (Q12), as fxPrepare works them out for a view effect. */
export function cameraQ12(dir: number[] | null | undefined): { r: number[]; q: number[] } {
  let dx = 0, dy = 0, dz = -4096;                                  // no direction: from the street
  if (dir && (dir[0] || dir[1] || dir[2])) {
    const c = (v: number) => Math.max(-4096, Math.min(4096, Math.trunc(v)));
    dx = c(dir[0]); dy = c(dir[1]); dz = c(dir[2]);
  }
  let hy = 4096, hz = 0;
  const hx = 0;
  if (dy > 3900 || dy < -3900) { hy = 0; hz = -4096; }
  let rx = (dy * hz - dz * hy) >> 12, ry = (dz * hx - dx * hz) >> 12, rz = (dx * hy - dy * hx) >> 12;
  let rl = isqrt32(rx * rx + ry * ry + rz * rz);
  if (rl < 1) rl = 1;
  rx = cdiv(rx * 4096, rl); ry = cdiv(ry * 4096, rl); rz = cdiv(rz * 4096, rl);
  const qx = (ry * dz - rz * dy) >> 12, qy = (rz * dx - rx * dz) >> 12, qz = (rx * dy - ry * dx) >> 12;
  return { r: [rx, ry, rz], q: [qx, qy, qz] };
}

/** An LED's place in the picture (fxPictureXY): across and up, from its yard position (Geo x, y, z). */
export function pictureXY(g: ArrayLike<number>, cam: { r: number[]; q: number[] }): [number, number] {
  const a = clamp16((g[0] * cam.r[0] + g[1] * cam.r[1] + g[2] * cam.r[2]) >> 12);
  const b = clamp16((g[0] * cam.q[0] + g[1] * cam.q[1] + g[2] * cam.q[2]) >> 12);
  return [a, b];
}

/**
 * The extent [across min, across max, up min, up max] of the LEDs in `zones` (null: every LED), seen
 * along `dir`, over every controller. LEDs on no prop (zone 31) never show text. Null when there are none.
 */
export function pictureBox(layout: Layout, zones: Iterable<number> | null, dir: number[] | null | undefined): [number, number, number, number] | null {
  const cam = cameraQ12(dir);
  const want = zones ? new Set(zones) : null;
  let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
  for (const c of layout.controllers) {
    for (const g of c.geo) {
      if (g[7] === OTHER_ZONE || (want && !want.has(g[7]))) continue;
      const [a, b] = pictureXY(g, cam);
      if (a < a0) a0 = a; if (a > a1) a1 = a;
      if (b < b0) b0 = b; if (b > b1) b1 = b;
    }
  }
  return a0 <= a1 ? [a0, a1, b0, b1] : null;
}

/**
 * Text as the controllers draw it: printable ASCII (anything else becomes "?", one per character), at most
 * TEXT_MAX characters. One line break is kept, for a countdown's "<while counting>\n<when it gets there>"
 * (each part up to TEXT_MAX characters; the controller only ever draws one of them), and a leading \u0001
 * (the thin font).
 */
export function controllerText(s: string | null | undefined): string {
  let out = '', n = 0, broke = false;
  for (const ch of s ?? '') {
    const c = ch.codePointAt(0)!;
    if (c === 1 && !out) { out = '\u0001'; continue; }      // the thin font's mark (see textFont)
    if (c === 10 && !broke) { out += '\n'; n = 0; broke = true; continue; }
    if (n >= TEXT_MAX) continue;
    out += c >= 32 && c <= 126 ? ch : '?';
    n++;
  }
  return out;
}

/** The countdown's target as wall-clock seconds (no target: next Christmas in `timeZone`). */
export function countdownTargetSec(target: number | null | undefined, now: number, timeZone: string): number {
  return Math.floor((target ?? nextChristmas(now, timeZone)) / 1000);
}

/** What a show segment needs for a text effect on firmware 1.15+ (29-integer segments). */
export interface SegmentText { text: number; box: [number, number, number, number] | null; target: number }

/**
 * Texts and picture boxes for a compiled show. `seg[i].text` is 1 + the index in `texts` (0: no text
 * effect). Pictures are grouped as the server draws them (shared/onlineframe.ts showSources): a "together"
 * clip is one picture over all its plants, otherwise each plant is its own.
 */
export function segmentTexts(segs: Segment[], layout: Layout, now: number, timeZone: string): { texts: string[]; seg: (SegmentText | null)[] } {
  const texts: string[] = [];
  const index = new Map<string, number>();
  const groups = new Map<string, Set<number>>();
  const keyOf = (s: Segment) => [s.p0, s.fx, s.pal, s.c1, s.c2, s.scl, s.rate, s.mode, s.mode === 2 ? s.group.join() : s.zone, String(s.dir), s.text, s.target].join('|');
  for (const s of segs) {
    if (!isTextFx(s.fx)) continue;
    const k = keyOf(s);
    let g = groups.get(k);
    if (!g) groups.set(k, g = new Set());
    g.add(s.zone);
  }
  const boxes = new Map<string, [number, number, number, number] | null>();
  const seg = segs.map(s => {
    if (!isTextFx(s.fx)) return null;
    const t = controllerText(s.text);
    let i = index.get(t);
    if (i === undefined) { i = texts.length; texts.push(t); index.set(t, i); }
    const k = keyOf(s);
    if (!boxes.has(k)) boxes.set(k, pictureBox(layout, groups.get(k)!, s.dir));
    return { text: i + 1, box: boxes.get(k)!, target: s.fx === FX_COUNTDOWN ? countdownTargetSec(s.target, now, timeZone) : 0 };
  });
  return { texts, seg };
}
