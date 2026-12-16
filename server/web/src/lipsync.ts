// Mouth shapes from the music alone (no lyrics): the singing's loudness opens and closes the mouth, its
// brightness picks the shape. Singers are usually in the middle of a stereo mix, so the vocal band of the
// middle (left + right), less what's only at the sides (left - right), stands in for the voice.
// Shapes: MOUTH_SHAPES in shared/show.ts (0 rest, 2 ah, 3 ee, 4 oh, 5 oo, 1 m/b/p).

import { parseLyrics, wordSyllables, type Syllable } from '../../shared/lyrics.js';

/** What the analysis needs from an AudioBuffer (so it can be tested without one). */
export interface PcmSource { sampleRate: number; numberOfChannels: number; length: number; getChannelData(ch: number): Float32Array }

const FRAME = 0.02;            // seconds per analysis frame
const MIN_GAP = 0.09;          // shortest time a shape stays (s)

/** A biquad band-pass (RBJ cookbook, constant peak gain) run over `x`; returns a new array. */
function bandpass(x: Float32Array, rate: number, lo: number, hi: number): Float32Array {
  const f0 = Math.sqrt(lo * hi), bw = Math.log2(hi / lo);
  const w0 = 2 * Math.PI * f0 / rate, s = Math.sin(w0), c = Math.cos(w0);
  const alpha = s * Math.sinh(Math.LN2 / 2 * bw * w0 / s);
  const a0 = 1 + alpha, b0 = alpha / a0, b2 = -alpha / a0, a1 = -2 * c / a0, a2 = (1 - alpha) / a0;
  const y = new Float32Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = b0 * x[i] + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v;
    y[i] = v;
  }
  return y;
}

/** RMS per frame. */
function frames(x: Float32Array, per: number): Float32Array {
  const n = Math.floor(x.length / per), out = new Float32Array(n);
  for (let f = 0; f < n; f++) {
    let sum = 0;
    for (let i = f * per; i < (f + 1) * per; i++) sum += x[i] * x[i];
    out[f] = Math.sqrt(sum / per);
  }
  return out;
}

const percentile = (a: Float32Array, p: number) => {
  const s = Array.from(a).sort((x, y) => x - y);
  return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : 0;
};

/** The singing over part of a song: per FRAME, its level (0–1, quiet to loud) and brightness, and the level that opens the mouth. */
export interface Voice { level: Float32Array; bright: Float32Array; midBright: number; open: number; frame: number }

export function analyseVoice(buf: PcmSource, start: number, duration: number, sensitivity = 0.5): Voice | null {
  const rate = buf.sampleRate;
  const a = Math.max(0, Math.floor(start * rate)), b = Math.min(buf.length, Math.floor((start + duration) * rate));
  if (b - a < rate * FRAME * 4) return null;
  const L = buf.getChannelData(0).subarray(a, b), R = buf.numberOfChannels > 1 ? buf.getChannelData(1).subarray(a, b) : L;
  const mid = new Float32Array(L.length), side = new Float32Array(L.length);
  for (let i = 0; i < L.length; i++) { mid[i] = (L[i] + R[i]) / 2; side[i] = (L[i] - R[i]) / 2; }
  const per = Math.round(rate * FRAME);
  const low = frames(bandpass(mid, rate, 250, 1000), per);       // vowel body (oh, oo)
  const high = frames(bandpass(mid, rate, 1000, 3500), per);     // brightness (ee, ah)
  const wide = frames(bandpass(side, rate, 250, 3500), per);     // only at the sides: not the singer
  const n = low.length;
  const voice = new Float32Array(n), bright = new Float32Array(n);
  for (let f = 0; f < n; f++) {
    voice[f] = Math.max(0, low[f] + high[f] - 0.7 * wide[f]);
    bright[f] = high[f] / (low[f] + high[f] + 1e-9);
  }
  // A little smoothing (40 ms), then 0–1 between the quiet parts and the loud ones.
  const sm = new Float32Array(n);
  for (let f = 0; f < n; f++) sm[f] = (voice[Math.max(0, f - 1)] + voice[f] * 2 + voice[Math.min(n - 1, f + 1)]) / 4;
  const floor = percentile(sm, 0.15), top = percentile(sm, 0.95);
  const range = Math.max(1e-6, top - floor);
  const open = 0.32 - 0.22 * Math.min(1, Math.max(0, sensitivity));   // level that opens the mouth
  const level = new Float32Array(n);
  for (let f = 0; f < n; f++) level[f] = Math.min(1.5, Math.max(0, (sm[f] - floor) / range));
  return { level, bright, midBright: percentile(bright, 0.5), open, frame: FRAME };
}

/**
 * Mouth keys [seconds from `start`, shape] for `duration` seconds of the song from `start`.
 * sensitivity 0–1: higher opens the mouth for quieter singing.
 */
export function mouthFromMusic(buf: PcmSource, start: number, duration: number, sensitivity = 0.5): [number, number][] {
  const voice = analyseVoice(buf, start, duration, sensitivity);
  if (!voice) return [];
  const { level, bright, open } = voice, midB = voice.midBright, n = level.length;
  const shapeAt = (f: number) => {
    const lv = level[f];
    if (lv < open) return 0;                                         // rest
    const isBright = bright[f] > midB;
    if (lv < open + 0.3) return isBright ? 3 : 5;                    // ee / oo
    return isBright ? 2 : 4;                                         // ah / oh
  };
  const keys: [number, number][] = [];
  let cur = -1, lastT = -1e9;
  for (let f = 0; f < n; f++) {
    const s = shapeAt(f);
    if (s === cur) continue;
    // (it must last two frames, and the last shape a moment, so the mouth doesn't flicker)
    if (f + 1 < n && shapeAt(f + 1) !== s) continue;
    const t = f * FRAME;
    if (t - lastT < MIN_GAP) continue;
    // A closed mouth between two sung notes: a quick m/b/p now and then instead of rest.
    const v = s === 0 && cur > 0 && (f % 3 === 0) ? 1 : s;
    keys.push([Math.round(t * 100) / 100, v]);
    cur = s; lastT = t;
  }
  return keys;
}

// ---------- from lyrics ----------


/**
 * Mouth keys [seconds from `start`, shape] for a clip, from the song's lyrics: each line's words, syllable by
 * syllable, placed on the notes the singing has in that line's time. Lines with times (LRC) are used as they
 * are (shifted by `offset` s); plain lines are shared out over the sung phrases in order.
 */
export function mouthFromLyrics(buf: PcmSource, start: number, duration: number, lyrics: string, offset = 0,
                                sensitivity = 0.5): [number, number][] {
  const { lines, synced } = parseLyrics(lyrics);
  if (!lines.length) return [];
  // The whole song's singing, so lines that start before the clip still line up.
  const songLen = buf.length / buf.sampleRate;
  const voice = analyseVoice(buf, 0, songLen, sensitivity);
  if (!voice) return [];
  const { level, open, frame } = voice, n = level.length;
  const fr = (t: number) => Math.min(n - 1, Math.max(0, Math.round(t / frame)));
  const sung = (f: number) => level[f] >= open;
  const onsets = findOnsets(level, open);

  // Each line's syllables and its window of time.
  const sylls = lines.map(l => l.words.flatMap(w => wordSyllables(w.w)));
  const windows: [number, number][] = [];
  if (synced) {
    lines.forEach((l, i) => {
      const a = l.t! + offset, next = i + 1 < lines.length ? lines[i + 1].t! + offset : songLen;
      windows.push([a, Math.min(next - 0.1, a + Math.max(2, sylls[i].length * 0.6 + 1.5))]);   // (the next line's first note isn't this one's)
    });
  } else {
    // Sung phrases (gaps under 0.35 s joined), then each line gets the stretch of singing its share of syllables needs.
    const voiced: number[] = [];                       // cumulative sung time at each frame
    let acc = 0;
    for (let f = 0; f < n; f++) { if (sung(f)) acc += frame; voiced.push(acc); }
    const total = sylls.reduce((s, x) => s + Math.max(1, x.length), 0);
    const timeAt = (share: number) => {
      const want = share * acc;
      let lo = 0, hi = n - 1;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (voiced[mid] < want) lo = mid + 1; else hi = mid; }
      return lo * frame;
    };
    let done = 0;
    sylls.forEach(s => {
      const a = timeAt(done / total);
      done += Math.max(1, s.length);
      windows.push([a, timeAt(done / total) + frame]);
    });
  }

  const keys: [number, number][] = [];
  const put = (t: number, v: number) => {
    if (t < start - 0.001 || t > start + duration) return;
    const rel = Math.round((t - start) * 100) / 100;
    const last = keys[keys.length - 1];
    const vowel = (x: number) => x >= 2 && x <= 5;
    if (last && rel - last[0] < 0.05) { if (v !== 0 && !(vowel(last[1]) && !vowel(v))) last[1] = v; return; }   // (too close: one shape, a vowel first)
    if (last && last[1] === v) return;
    keys.push([rel, v]);
  };

  windows.forEach(([a, b], li) => {
    const s = sylls[li];
    if (!s.length || b <= start || a >= start + duration) return;
    const times = syllableTimes(level, open, onsets, fr(a), fr(b), s.length).map(f => f * frame);
    s.forEach((sy: Syllable, k) => {
      const t = times[k], next = k + 1 < s.length ? times[k + 1] : b;
      if (sy.before != null && t - 0.07 > (keys.length ? keys[keys.length - 1][0] + start + 0.05 : -1)) put(t - 0.07, sy.before);
      put(t, sy.vowel);
      // The note ends (the singing drops) before the next syllable: close the mouth, with the word's last consonant if any.
      let f = fr(t + 0.1);
      while (f < fr(next) && level[f] >= open * 0.8) f++;
      const end = f * frame;
      if (next - end > 0.12) put(end, sy.after ?? 0);
      else if (sy.after != null) put(Math.max(t + 0.06, next - 0.08), sy.after);
    });
    put(Math.min(b, times[times.length - 1] + 0.6), 0);
  });
  return keys;
}

/** Note onsets over the whole song: where the level rises past the opening point, or jumps up within a note. */
function findOnsets(level: Float32Array, open: number): { f: number; s: number }[] {
  const on: { f: number; s: number }[] = [];
  for (let f = 0; f < level.length; f++) {
    const prev = f ? level[f - 1] : 0, rise = level[f] - prev;
    if ((level[f] >= open && prev < open) || (rise > 0.12 && level[f] >= open)) {
      if (on.length && f - on[on.length - 1].f < 6) { if (rise > on[on.length - 1].s) on[on.length - 1] = { f, s: rise }; continue; }
      on.push({ f, s: Math.max(rise, 0.01) });
    }
  }
  return on;
}

/** n syllable start frames between frames a and b: on the notes' onsets when there are enough, else spread over the singing. */
function syllableTimes(level: Float32Array, open: number, onsets: { f: number; s: number }[], a: number, b: number, n: number): number[] {
  if (b <= a) return Array.from({ length: n }, () => a);
  // (a line's time is often a little after its first note starts)
  const on = onsets.filter(o => o.f >= a - 5 && o.f < b);
  if (on.length >= n) {
    // The words come one after another from the start of the line: the first n clear onsets (faint ones only if
    // there aren't enough clear ones).
    const strong = on.map(x => x.s).sort((x, y) => x - y)[Math.floor(on.length / 2)] * 0.3;
    const clear = on.filter(x => x.s >= strong);
    return (clear.length >= n ? clear : on).slice(0, n).map(x => x.f);
  }
  // Not enough: spread them evenly over the sung frames (the onsets found stay where they are).
  const sungF: number[] = [];
  for (let f = a; f < b; f++) if (level[f] >= open) sungF.push(f);
  const pool = sungF.length >= n ? sungF : Array.from({ length: b - a }, (_, i) => a + i);
  const out: number[] = [];
  for (let k = 0; k < n; k++) out.push(pool[Math.floor(k * pool.length / n)]);
  for (const o of on) {                     // snap the nearest spread syllable to each real onset
    let best = 0, bd = Infinity;
    out.forEach((f, i) => { const d = Math.abs(f - o.f); if (d < bd) { bd = d; best = i; } });
    out[best] = o.f;
  }
  return out.sort((x, y) => x - y);
}
