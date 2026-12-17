// Online effects: drawn by the server (and previewed by the website) rather than the controllers, then
// streamed to the controllers' "online layer" with DDP (see ddp.cpp). Each one draws a flat picture as
// seen from the camera, like the 2D effects: LEDs come in with their place in the picture (across, up).
import { PALETTES } from './catalog.js';

export const ONLINE_FIRST = 200;
export const FX_MARQUEE = 200, FX_VIDEO = 201, FX_COUNTDOWN = 202, FX_SCOPE = 203;
export const isOnlineFx = (fx: number) => fx >= ONLINE_FIRST && fx <= 209;

/** Music for Scope: mono samples (times `scale` gives -1..1) and where the song is now (seconds). */
export interface Wave { data: ArrayLike<number>; rate: number; scale: number; pos: number }

/** Decoded video, ready to sample: `count` frames of w x h RGB. */
export interface MediaFrames { w: number; h: number; fps: number; count: number; data: Uint8Array }

export interface OnlineParams {
  fx: number; pal: number; c1: number; c2: number; scl: number; rate: number;
  text?: string | null;    // marquee
  media?: string | null;   // video file name
  mediaFrom?: number | null;   // the part of the video that loops (seconds; null: start / end)
  mediaTo?: number | null;
  target?: number | null;  // countdown: wall-clock ms to count down to (null: next Christmas)
  now?: number;            // countdown: the wall clock now (ms)
  timeZone?: string;       // countdown: where "Christmas morning" is
}

/** Epoch ms of a wall-clock time in an IANA time zone. */
export function zonedTime(y: number, mo: number, d: number, h: number, mi: number, timeZone: string): number {
  const want = Date.UTC(y, mo - 1, d, h, mi);
  let t = want;
  for (let i = 0; i < 2; i++) {
    let parts: Intl.DateTimeFormatPart[];
    try {
      parts = new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(t);
    } catch { return want; }
    const g = (k: string) => Number(parts.find(p => p.type === k)?.value ?? 0);
    const seen = Date.UTC(g('year'), g('month') - 1, g('day'), g('hour') % 24, g('minute'));
    t += want - seen;
  }
  return t;
}

/** Midnight at the start of the next Christmas Day (still this year's during Christmas Day). */
export function nextChristmas(now: number, timeZone: string): number {
  const y = Number(new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric' }).format(now));
  const t = zonedTime(y, 12, 25, 0, 0, timeZone);
  return now >= t + 86400000 ? zonedTime(y + 1, 12, 25, 0, 0, timeZone) : t;
}

/**
 * The countdown's text. `text` is "<while counting>\n<when it gets there>"; with no line break, text containing a %
 * is the while-counting part, anything else the message at the end. While counting: the text with %d (days: calendar
 * days, or whole days with %h/%m/%s), %D
 * ("24 days", "1 day", the clock on the last day), %h, %m, %s (hours 0-23, minutes, seconds), %t (HH:MM:SS) and %%
 * filled in; by default "24 DAYS", then "05:12:09" on the last day. At the end: the message, by default "MERRY
 * CHRISTMAS". Same as countdownText() in firmware/src/effects.cpp.
 */
export function countdownText(target: number, now: number, text?: string | null): string {
  const { during, after } = splitCountdownText(text);
  const ms = target - now;
  if (ms <= 0) return after || 'MERRY CHRISTMAS';
  // Calendar days (9 December to Christmas is 16, whatever the time), or whole days left when the text
  // also shows hours, minutes or seconds; the last day (under 24 h) shows the clock.
  const sec = Math.floor(ms / 1000), whole = Math.floor(sec / 86400), cal = Math.floor((sec + 86399) / 86400);
  const days = /%[hms]/.test(during) ? whole : cal, two = (n: number) => String(n).padStart(2, '0');
  const clock = `${two(Math.floor(sec / 3600) % 24)}:${two(Math.floor(sec / 60) % 60)}:${two(sec % 60)}`;
  if (!during) return whole ? `${cal} DAY${cal === 1 ? '' : 'S'}` : clock;
  return during.replace(/%(.)/g, (m, c: string) =>
    c === 'd' ? String(days) : c === 'D' ? (whole ? `${cal} day${cal === 1 ? '' : 's'}` : clock)
      : c === 'h' ? String(Math.floor(sec / 3600) % 24) : c === 'm' ? two(Math.floor(sec / 60) % 60)
      : c === 's' ? two(sec % 60) : c === 't' ? clock : c === '%' ? '%' : m);
}

/** A countdown's text as its two parts (see countdownText). */
export function splitCountdownText(text?: string | null): { during: string; after: string } {
  const t = text ?? '', nl = t.indexOf('\n');
  return nl >= 0 ? { during: t.slice(0, nl), after: t.slice(nl + 1) } : t.includes('%') ? { during: t, after: '' } : { during: '', after: t };
}

/**
 * Text effects' font: 0 bold (the default), 1 thin. Stored as a leading \u0001 on the text (the controllers
 * read it the same way; older firmware draws it as a "?").
 */
export const THIN_MARK = '\u0001';
export function textFont(text?: string | null): { font: number; body: string } {
  const t = text ?? '';
  return t.startsWith(THIN_MARK) ? { font: 1, body: t.slice(1) } : { font: 0, body: t };
}
export const withFont = (font: number, body: string) => (font === 1 ? THIN_MARK + body : body);

/** A text effect's text as the editors show it: its font and (countdown) its two parts. */
export function textParts(text: string | null | undefined, countdown: boolean): { font: number; during: string; after: string } {
  const { font, body } = textFont(text);
  return { font, ...(countdown ? splitCountdownText(body) : { during: '', after: body }) };
}
export const textFromParts = (font: number, during: string, after: string, countdown: boolean) =>
  withFont(font, countdown ? joinCountdownText(during, after) : after);

/** The two parts back as one text (an empty while-counting part keeps the old single-message form). */
export const joinCountdownText = (during: string, after: string) => (during ? `${during}\n${after}` : after);

// 10-row bitmap font for ASCII 32..126: widths, then each column as a bit mask (bit 0 = top row).
const FONT: { w: number[]; c: number[] } = {"w":[4,3,4,6,6,6,6,4,4,4,5,6,4,6,3,5,6,7,6,6,7,6,6,6,6,6,3,4,5,5,5,6,7,7,6,6,6,6,6,6,7,5,6,7,6,6,7,6,6,6,7,6,6,7,7,7,7,7,6,4,5,4,6,7,4,7,6,6,7,6,6,7,6,7,5,7,7,6,6,6,6,7,7,7,7,7,6,7,7,7,6,5,2,5,6],"c":[0,0,0,0,188,188,0,28,0,28,0,72,510,72,510,72,0,204,222,411,250,118,0,78,42,254,168,228,0,232,188,244,228,160,0,8,6,2,0,120,252,258,0,258,252,120,0,20,12,14,20,0,16,16,124,16,16,0,512,384,128,0,16,16,16,16,16,0,128,128,0,384,96,24,6,0,124,254,130,254,124,0,132,132,254,254,128,128,0,196,230,178,222,204,0,68,214,146,254,108,0,48,56,36,254,254,32,0,222,158,138,250,114,0,124,254,146,246,100,0,6,198,242,62,14,0,108,254,146,254,108,0,76,222,146,254,124,0,144,144,0,512,400,144,0,16,56,108,68,0,40,40,40,40,0,68,108,56,16,0,8,164,180,28,8,0,252,390,306,330,124,64,0,228,252,44,252,224,128,0,252,252,148,252,104,0,120,252,132,204,76,0,252,252,132,252,120,0,252,252,148,212,196,0,252,252,148,20,4,0,120,252,164,236,232,0,252,252,16,252,252,132,0,132,252,252,132,0,224,132,252,124,4,0,252,252,176,108,196,128,0,252,252,132,192,192,0,252,56,224,56,252,0,252,252,24,100,252,4,0,120,252,132,252,120,0,252,252,164,60,24,0,120,252,132,508,376,0,252,252,164,124,216,128,0,216,156,180,244,108,0,132,252,252,132,12,0,124,252,128,252,124,4,0,12,124,224,124,12,4,0,60,224,124,224,60,4,0,132,204,120,120,204,132,0,12,156,240,240,156,12,0,204,236,180,220,204,0,510,510,258,0,6,24,96,384,0,258,510,510,0,8,12,6,12,8,0,512,512,512,512,512,512,0,2,6,8,0,208,248,168,248,240,128,0,254,254,136,248,112,0,112,248,136,216,80,0,112,248,138,254,254,128,0,112,248,168,184,176,0,136,252,254,138,138,0,624,760,648,1008,504,8,0,254,254,8,248,240,0,136,136,250,250,128,128,0,520,520,1018,506,0,254,254,112,216,136,128,0,130,130,254,254,128,128,0,248,24,248,24,240,0,248,240,8,248,240,0,112,248,136,248,112,0,1016,1016,648,248,112,0,112,248,648,1008,1016,520,0,136,248,240,152,8,24,0,144,184,184,232,232,64,0,8,126,254,136,200,64,0,120,248,128,248,248,128,0,24,120,224,120,24,0,56,224,120,224,120,8,0,136,216,120,240,216,136,0,568,1016,384,248,56,8,0,216,232,184,216,200,0,16,252,494,258,0,508,0,258,494,252,16,0,16,8,24,16,8,0]};
const FONT_START: number[] = [];
{ let n = 0; for (const w of FONT.w) { FONT_START.push(n); n += w; } }
// The thin font (font 1): the classic 5x7 LCD font (luma.core's LCD_FONT, MIT), on the same baseline.
const FONT_THIN: { w: number[]; c: number[] } = {"w":[3,2,4,6,6,6,6,3,4,4,6,6,3,6,3,6,6,4,6,6,6,6,6,6,6,6,3,3,5,6,5,6,6,6,6,6,6,6,6,6,6,4,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,4,6,4,6,6,4,6,6,6,6,6,6,6,6,4,5,5,4,6,6,6,6,6,6,6,6,6,6,6,6,6,6,4,2,4,6],"c":[0,0,0,0,190,0,6,0,6,0,40,254,40,254,40,0,72,84,254,84,36,0,70,38,16,200,196,0,108,146,170,68,160,0,10,6,0,56,68,130,0,130,68,56,0,40,16,124,16,40,0,16,16,124,16,16,0,160,96,0,16,16,16,16,16,0,192,192,0,64,32,16,8,4,0,124,162,146,138,124,0,132,254,128,0,132,194,162,146,140,0,66,130,138,150,98,0,48,40,36,254,32,0,78,138,138,138,114,0,120,148,146,146,96,0,2,226,18,10,6,0,108,146,146,146,108,0,12,146,146,82,60,0,108,108,0,172,108,0,16,40,68,130,0,40,40,40,40,40,0,130,68,40,16,0,4,2,162,18,12,0,100,146,242,130,124,0,252,34,34,34,252,0,254,146,146,146,108,0,124,130,130,130,68,0,254,130,130,68,56,0,254,146,146,146,130,0,254,18,18,18,2,0,124,130,146,146,244,0,254,16,16,16,254,0,130,254,130,0,64,128,130,126,2,0,254,16,40,68,130,0,254,128,128,128,128,0,254,4,24,4,254,0,254,8,16,32,254,0,124,130,130,130,124,0,254,18,18,18,12,0,124,130,162,66,188,0,254,18,50,82,140,0,140,146,146,146,98,0,2,2,254,2,2,0,126,128,128,128,126,0,62,64,128,64,62,0,126,128,112,128,126,0,198,40,16,40,198,0,14,16,224,16,14,0,194,162,146,138,134,0,254,130,130,0,4,8,16,32,64,0,130,130,254,0,8,4,2,4,8,0,128,128,128,128,128,0,2,4,8,0,64,168,168,168,240,0,254,144,136,136,112,0,112,136,136,136,64,0,112,136,136,144,254,0,112,168,168,168,48,0,16,252,18,2,4,0,24,164,164,164,124,0,254,16,8,8,240,0,136,250,128,0,64,128,136,122,0,254,32,80,136,0,130,254,128,0,248,8,48,8,240,0,248,16,8,8,240,0,112,136,136,136,112,0,248,40,40,40,16,0,16,40,40,48,248,0,248,16,8,8,16,0,144,168,168,168,64,0,8,126,136,128,64,0,120,128,128,64,248,0,56,64,128,64,56,0,120,128,96,128,120,0,136,80,32,80,136,0,24,160,160,160,120,0,136,200,168,152,136,0,16,108,130,0,254,0,130,108,16,0,32,16,16,32,16]};
const FONT_THIN_START: number[] = [];
{ let n = 0; for (const w of FONT_THIN.w) { FONT_THIN_START.push(n); n += w; } }
const BASE_ROWS = 8;   // rows 0..7: capitals, digits and the baseline; their height is fitted to the LEDs

const textCache = new Map<string, Uint16Array>();
/** The text as font columns, with a gap so it can loop. */
function textColumns(text: string, font = 0): Uint16Array {
  const key = font + text;
  let cols = textCache.get(key);
  if (cols) return cols;
  const f = font ? FONT_THIN : FONT, start = font ? FONT_THIN_START : FONT_START;
  const out: number[] = [];
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    const i = code >= 32 && code <= 126 ? code - 32 : '?'.charCodeAt(0) - 32;
    for (let k = 0; k < f.w[i]; k++) out.push(f.c[start[i] + k]);
  }
  for (let k = 0; k < 8; k++) out.push(0);
  cols = Uint16Array.from(out);
  if (textCache.size > 50) textCache.clear();
  textCache.set(key, cols);
  return cols;
}

/** Palette colour at idx (0..255), as the firmware's palColor does it. */
export function palColor(pal: number, c1: number, c2: number, idx: number): number {
  const cols = pal === 0 ? [c1, c2] : PALETTES[pal]?.colors ?? [0xffffff];
  const pos = (idx & 255) * cols.length / 256;
  const k = Math.floor(pos), f = pos - k;
  const a = cols[k % cols.length], b = cols[(k + 1) % cols.length];
  const ch = (s: number) => Math.round(((a >> s) & 255) * (1 - f) + ((b >> s) & 255) * f);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

/**
 * Draws one online effect for `n` LEDs that share a picture. `pts` holds across/up pairs (about
 * +-2048); `ms` is the time since the effect started. Writes RGB (3 bytes per LED) into `out`.
 */
export function renderOnline(p: OnlineParams, ms: number, pts: ArrayLike<number>, n: number, out: Uint8Array, media?: MediaFrames | null, wave?: Wave | null) {
  out.fill(0, 0, n * 3);
  if (!n) return;
  let amin = Infinity, amax = -Infinity, bmin = Infinity, bmax = -Infinity;
  for (let i = 0; i < n; i++) {
    const a = pts[i * 2], b = pts[i * 2 + 1];
    if (a < amin) amin = a; if (a > amax) amax = a;
    if (b < bmin) bmin = b; if (b > bmax) bmax = b;
  }
  const zoom = 0.25 + (p.scl / 255) * 1.5;          // 128 (the middle) = fits the LEDs
  const cyclesPerSec = (p.rate * 1000) / 16777216;
  const put = (i: number, c: number) => { out[i * 3] = (c >> 16) & 255; out[i * 3 + 1] = (c >> 8) & 255; out[i * 3 + 2] = c & 255; };

  if (p.fx === FX_MARQUEE || p.fx === FX_COUNTDOWN) {
    const { font, body } = textFont(p.text);
    let text = body.length ? body : 'Merry Christmas';
    if (p.fx === FX_COUNTDOWN) {
      const now = p.now ?? Date.now();
      text = countdownText(p.target ?? nextChristmas(now, p.timeZone ?? 'UTC'), now, body);
    }
    const cols = textColumns(text, font);
    // Centred on the ink from the top of the tallest letter to the baseline (row 7), as the firmware does.
    let ink = 0;
    for (const c of cols) ink |= c;
    let top = 2;
    if (ink & 0xff) { top = 0; while (!((ink >> top) & 1)) top++; }
    const mid = (top + 7) / 2;
    // One font pixel per LED row when the text fills the picture's height (exact on a panel). A single
    // row of LEDs (a line) gets text about a sixth of its width tall.
    let h = bmax - bmin;
    if (h < (amax - amin) / 50) h = Math.max(amax - amin, 1e-3) / 6;
    const size = h / (BASE_ROWS - 1) * zoom;
    const bmid = (bmin + bmax) / 2;
    const scroll = (ms / 1000) * cyclesPerSec * 24;           // 24 columns (about 4 letters) per cycle
    // A countdown that fits stays still, centred; anything wider scrolls.
    const textW = cols.length - 8 - 1;
    const still = p.fx === FX_COUNTDOWN && textW * size <= (amax - amin) + size;
    const amid = (amin + amax) / 2;
    for (let i = 0; i < n; i++) {
      const fr = Math.round(mid - (pts[i * 2 + 1] - bmid) / size);
      if (fr < 0 || fr > 9) continue;
      let fc: number;
      if (still) {
        fc = Math.floor((pts[i * 2] - amid) / size + textW / 2 + 0.5);
        if (fc < 0 || fc >= textW) continue;
      } else {
        fc = Math.floor((pts[i * 2] - amin) / size + 0.5 + scroll) % cols.length;
        if (fc < 0) fc += cols.length;
      }
      if ((cols[fc] >> fr) & 1) put(i, p.pal === 0 ? p.c1 : palColor(p.pal, p.c1, p.c2, fc * 5 + ms / 40));
    }
    return;
  }

  if (p.fx === FX_SCOPE) {
    const N = 128;
    const trace = scopeTrace(wave ?? null, ms, N, cyclesPerSec);
    const amid = (amin + amax) / 2, bmid = (bmin + bmax) / 2;
    const w = Math.max(amax - amin, 1e-3), h = Math.max(bmax - bmin, 1e-3);
    const round = w / h < 2 && h / w < 2;      // a disc, ring or panel: round; a long line or tall tree: across
    const amp = zoom * 0.8;                    // the Size slider: how far the trace swings
    // How far an LED is from the trace between its neighbouring points (so steep parts stay joined up).
    const gap = (v: number, x: number, wrap: boolean) => {
      const a = sampleTrace(trace, x - 1, wrap), b = sampleTrace(trace, x, wrap), c = sampleTrace(trace, x + 1, wrap);
      const lo = Math.min(a, b, c), hi = Math.max(a, b, c);
      return v < lo ? lo - v : v > hi ? v - hi : 0;
    };
    if (round) {
      const R = Math.min(w, h) / 2;
      let rmin = Infinity;
      for (let i = 0; i < n; i++) rmin = Math.min(rmin, Math.hypot(pts[i * 2] - amid, pts[i * 2 + 1] - bmid));
      const ring = rmin > R * 0.6;               // a single ring (a wreath): the wave as brightness around it
      // About one LED either side (spacing from the disc's area), in trace units.
      const spacing = Math.sqrt((Math.PI * R * R) / n);
      const thick = Math.max(0.05 * R, 0.7 * spacing) / (R * 0.42 * Math.max(amp, 0.1));
      for (let i = 0; i < n; i++) {
        const x = pts[i * 2] - amid, y = pts[i * 2 + 1] - bmid;
        let th = Math.atan2(y, x) / (2 * Math.PI);
        if (th < 0) th += 1;
        let k: number;
        if (ring) k = Math.max(0.05, Math.min(1, 0.5 + 0.75 * amp * sampleTrace(trace, th * N, true)));
        else {
          const v = (Math.hypot(x, y) / R - 0.55) / (0.42 * Math.max(amp, 0.1));   // the radius in trace units
          k = Math.min(1, (1 - gap(v, th * N, true) / thick) * 1.5);
        }
        if (k > 0) put(i, scale(palColor(p.pal, p.c1, p.c2, th * 256 + ms / 40), k));
      }
    } else {
      const thick = 0.09 * 2 / (0.9 * Math.max(amp, 0.1));
      for (let i = 0; i < n; i++) {
        const u = (pts[i * 2] - amin) / w;
        const v = (pts[i * 2 + 1] - bmid) / ((h / 2) * 0.9 * Math.max(amp, 0.1));
        const k = Math.min(1, (1 - gap(v, u * (N - 1), false) / thick) * 1.5);
        if (k > 0) put(i, scale(palColor(p.pal, p.c1, p.c2, u * 256 + ms / 40), k));
      }
    }
    return;
  }

  if (p.fx === FX_VIDEO) {
    if (!media || !media.count) return;
    // Its part (Start at / End at), looping.
    const a = Math.min(media.count - 1, Math.max(0, Math.floor((p.mediaFrom ?? 0) * media.fps)));
    const b = Math.max(a + 1, Math.min(media.count, p.mediaTo != null ? Math.ceil(p.mediaTo * media.fps) : media.count));
    const frame = a + Math.floor((Math.max(0, ms) / 1000) * media.fps) % (b - a);
    const base = frame * media.w * media.h * 3;
    // Fill the LEDs' picture with the video (cropping the longer side), zoomed by the scale slider.
    const pw = Math.max(amax - amin, 1e-3), ph = Math.max(bmax - bmin, 1e-3);
    const s = Math.min(media.w / pw, media.h / ph) / zoom;    // video pixels per picture unit
    const amid = (amin + amax) / 2, bmid = (bmin + bmax) / 2;
    for (let i = 0; i < n; i++) {
      const x = Math.floor(media.w / 2 + (pts[i * 2] - amid) * s);
      const y = Math.floor(media.h / 2 - (pts[i * 2 + 1] - bmid) * s);
      if (x < 0 || y < 0 || x >= media.w || y >= media.h) continue;
      const o = base + (y * media.w + x) * 3;
      out[i * 3] = media.data[o]; out[i * 3 + 1] = media.data[o + 1]; out[i * 3 + 2] = media.data[o + 2];
    }
  }
}

const scale = (c: number, k: number) =>
  (Math.round(((c >> 16) & 255) * k) << 16) | (Math.round(((c >> 8) & 255) * k) << 8) | Math.round((c & 255) * k);

function sampleTrace(t: Float32Array, x: number, wrap: boolean) {
  const n = t.length;
  let k = Math.floor(x); const f = x - k;
  const a = wrap ? t[((k % n) + n) % n] : t[Math.min(n - 1, Math.max(0, k))];
  k++;
  const b = wrap ? t[((k % n) + n) % n] : t[Math.min(n - 1, Math.max(0, k))];
  return a + (b - a) * f;
}

const SCOPE_WINDOW = 0.03;     // seconds of music across the trace

/**
 * The Scope trace: `n` points, -1..1. From the music, about 30 ms starting at a rising zero crossing
 * (so it stands still like a triggered scope), scaled to the music's loudness nearby and joined up at the
 * ends so a circle has no step. No music: a slow wobble (the Speed slider).
 */
export function scopeTrace(wave: Wave | null, ms: number, n: number, cyclesPerSec = 1): Float32Array {
  const t = new Float32Array(n);
  const d = wave?.data, rate = wave?.rate ?? 0;
  const at = wave ? Math.floor(wave.pos * rate) : -1;
  const len = Math.round(SCOPE_WINDOW * rate);
  if (!wave || !d || at < 0 || at + len * 2 >= d.length || len < 8) {
    const ph = (ms / 1000) * cyclesPerSec * 2 * Math.PI;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * Math.PI;
      t[i] = 0.35 * Math.sin(3 * a + ph) + 0.15 * Math.sin(5 * a - ph * 1.7);
    }
    return t;
  }
  const v = (i: number) => d[i] * wave.scale;
  // Loudness over ~100 ms, so the trace fills the picture whatever the track's level (quiet parts stay small).
  const span = Math.round(rate * 0.1);
  let sq = 0, cnt = 0;
  for (let i = Math.max(0, at - span); i < Math.min(d.length, at + span); i += 4) { const x = v(i); sq += x * x; cnt++; }
  const rms = Math.sqrt(sq / Math.max(1, cnt));
  const gain = 1 / Math.max(rms * 2.2, 0.05);
  // Trigger: the first rising zero crossing within one window.
  let start = at;
  for (let i = at; i < at + len; i++) if (v(i) <= 0 && v(i + 1) > 0) { start = i; break; }
  // Join the ends: fade the last fifth into the samples just before the start.
  const fade = Math.floor(n / 5);
  const s = (k: number) => { const x = start + (k / n) * len; const i = Math.floor(x); return v(i) + (v(i + 1) - v(i)) * (x - i); };
  for (let k = 0; k < n; k++) {
    let x = s(k);
    if (k >= n - fade && start - len >= 0) { const f = (k - (n - fade)) / fade; x = x * (1 - f) + s(k - n) * f; }
    t[k] = Math.max(-1, Math.min(1, x * gain));
  }
  return t;
}

/** Decoded-video file format sent to the website: "TLV1", w, h, fps*100, count (uint32 LE), then RGB. */
export function decodeMediaFrames(buf: ArrayBuffer): MediaFrames | null {
  const dv = new DataView(buf);
  if (buf.byteLength < 20 || dv.getUint32(0, true) !== 0x31564c54) return null;
  const w = dv.getUint32(4, true), h = dv.getUint32(8, true), fps = dv.getUint32(12, true) / 100, count = dv.getUint32(16, true);
  if (buf.byteLength < 20 + w * h * 3 * count) return null;
  return { w, h, fps, count, data: new Uint8Array(buf, 20, w * h * 3 * count) };
}
