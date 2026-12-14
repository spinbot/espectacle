// A song's shape for "Create with AI": beats and bars, sections (where the loudness changes for a while: verse,
// chorus, drop…), how loud each is and which way it's heading, and the strongest hits. Worked out in the browser
// from the show editor's loudness envelope (audio.ts), then sent to the server, which describes it to Claude.
export interface SongSection {
  index: number;
  start: number; end: number;        // seconds
  bars: [number, number];            // first bar, bar after the last
  energy: number;                    // 0..1, average loudness relative to the song
  level: 'quiet' | 'medium' | 'loud';
  trend: 'steady' | 'rising' | 'falling';
  hits: number[];                    // seconds: the strongest accents in it
}

export interface SongMap {
  duration: number;
  bpm: number | null;                // null: no steady beat found (a half-second grid is used)
  beatOffset: number;                // seconds: the first beat
  beats: number[];                   // seconds
  beatsPerBar: number;
  sections: SongSection[];
}

/**
 * envelope: 0..1 loudness at `rate` samples a second. bpm / beatOffset: the show's tempo (from the editor or
 * detected). Sections start on bars; at least 4 bars long; a new one where the loudness of the next 4 bars
 * differs clearly from the last 4.
 */
export function songMap(envelope: ArrayLike<number>, rate: number, duration: number, bpm: number | null, beatOffset: number): SongMap {
  const beatLen = bpm && bpm > 0 ? 60 / bpm : 0.5;
  const beats: number[] = [];
  for (let t = Math.max(0, beatOffset % beatLen); t < duration; t += beatLen) beats.push(round(t));
  const perBar = 4;
  const barStarts: number[] = [];
  for (let i = 0; i < beats.length; i += perBar) barStarts.push(beats[i]);
  if (!barStarts.length) barStarts.push(0);
  barStarts[0] = 0;                                  // (anything before the first beat belongs to bar 0)
  const at = (t: number) => Math.min(envelope.length - 1, Math.max(0, Math.round(t * rate)));
  const mean = (a: number, b: number) => {
    let s = 0, n = 0;
    for (let i = at(a); i < at(b); i++) { s += envelope[i]; n++; }
    return n ? s / n : 0;
  };
  const barEnd = (i: number) => (i + 1 < barStarts.length ? barStarts[i + 1] : duration);
  const barEnergy = barStarts.map((s, i) => mean(s, barEnd(i)));

  // Boundaries: bars where the next 4 bars' loudness differs from the last 4 by a clear margin (a local peak of
  // that difference), at least 4 bars from the last boundary.
  const W = 4, nb = barStarts.length;
  const avg = (a: number, b: number) => { let s = 0, n = 0; for (let i = Math.max(0, a); i < Math.min(nb, b); i++) { s += barEnergy[i]; n++; } return n ? s / n : 0; };
  const novelty = barEnergy.map((_, i) => (i < W || i > nb - W ? 0 : Math.abs(avg(i, i + W) - avg(i - W, i))));
  const spread = Math.max(1e-6, Math.max(...barEnergy) - Math.min(...barEnergy));
  const cuts = [0];
  for (let i = W; i <= nb - W; i++) {
    const n = novelty[i];
    if (n / spread < 0.12) continue;
    if (n < (novelty[i - 1] ?? 0) || n < (novelty[i + 1] ?? 0)) continue;
    if (i - cuts[cuts.length - 1] < 4) {
      // Too close to the last one: keep whichever changes more.
      if (cuts.length > 1 && n > novelty[cuts[cuts.length - 1]]) cuts[cuts.length - 1] = i;
      continue;
    }
    cuts.push(i);
  }
  cuts.push(nb);

  // Loudness levels relative to this song's loud parts (90th percentile, so one big hit doesn't skew them).
  const sortedE = [...barEnergy].sort((x, y) => x - y);
  const songMax = Math.max(1e-6, sortedE[Math.floor(sortedE.length * 0.9)] ?? 0);
  const sections: SongSection[] = [];
  for (let k = 0; k + 1 < cuts.length; k++) {
    const a = cuts[k], b = cuts[k + 1];
    if (b <= a) continue;
    const start = barStarts[a], end = b < nb ? barStarts[b] : duration;
    const e = Math.min(1, avg(a, b) / songMax);
    const firstHalf = avg(a, a + Math.ceil((b - a) / 2)), secondHalf = avg(a + Math.ceil((b - a) / 2), b);
    const change = (secondHalf - firstHalf) / songMax;
    sections.push({
      index: sections.length, start: round(start), end: round(end), bars: [a, b], energy: round(e),
      level: e < 0.45 ? 'quiet' : e < 0.75 ? 'medium' : 'loud',
      trend: change > 0.12 ? 'rising' : change < -0.12 ? 'falling' : 'steady',
      hits: [],
    });
  }

  // Hits: accents that stand out from the beats around them (a crash, a stab, the drop), not every
  // downbeat: jumps in loudness well above the other jumps within 4 s. Snapped to a beat when close.
  const onset: number[] = [];
  for (let i = 1; i < envelope.length; i++) onset.push(Math.max(0, envelope[i] - envelope[i - 1]));
  const om = onset.reduce((s, v) => s + v, 0) / Math.max(1, onset.length);
  const sd = Math.sqrt(onset.reduce((s, v) => s + (v - om) * (v - om), 0) / Math.max(1, onset.length));
  const cand: { t: number; v: number }[] = [];
  for (let i = 1; i + 1 < onset.length; i++) {
    const v = onset[i];
    if (v > om + 2 * sd && v >= onset[i - 1] && v >= onset[i + 1]) cand.push({ t: (i + 1) / rate, v });
  }
  const peaks = cand.filter(p => {
    const around = cand.filter(q => q !== p && Math.abs(q.t - p.t) < 4);
    const local = around.length ? around.reduce((s, q) => s + q.v, 0) / around.length : 0;
    return p.v > om + 4 * sd && p.v > 1.8 * local;
  });
  peaks.sort((x, y) => y.v - x.v);
  const chosen: number[] = [];
  for (const p of peaks) {
    if (chosen.length >= 48) break;
    if (chosen.some(t => Math.abs(t - p.t) < beatLen * 1.5)) continue;
    let t = p.t;
    const near = beats.reduce((b, x) => (Math.abs(x - t) < Math.abs(b - t) ? x : b), beats[0] ?? t);
    if (Math.abs(near - t) < 0.08) t = near;
    chosen.push(round(t));
  }
  chosen.sort((x, y) => x - y);
  for (const t of chosen) {
    const s = sections.find(x => t >= x.start && t < x.end);
    if (s && s.hits.length < 8) s.hits.push(t);
  }
  return { duration: round(duration), bpm: bpm && bpm > 0 ? bpm : null, beatOffset: round(beats[0] ?? 0), beats, beatsPerBar: perBar, sections };
}

const round = (v: number) => Math.round(v * 1000) / 1000;

/** The song as text for Claude: one line per section. */
export function describeSong(m: SongMap): string {
  const lines = [
    `Length ${fmt(m.duration)} (${m.duration.toFixed(1)} s). ${m.bpm ? `Tempo ${m.bpm} BPM, ${m.beatsPerBar} beats a bar, first beat at ${m.beatOffset.toFixed(2)} s.` : 'No steady beat found: a half-second grid stands in for beats.'}`,
    `${m.sections.length} sections (loudness 0-1 relative to the loudest part of the song):`,
  ];
  for (const s of m.sections) {
    lines.push(`  S${s.index}: ${fmt(s.start)}–${fmt(s.end)}, bars ${s.bars[0]}–${s.bars[1] - 1} (${s.bars[1] - s.bars[0]} bars), ${s.level} (${s.energy.toFixed(2)}), ${s.trend}` +
      (s.hits.length ? `, hits at ${s.hits.map(fmt).join(', ')}` : ''));
  }
  return lines.join('\n');
}

const fmt = (t: number) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
