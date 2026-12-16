// Lyrics for the Face's mouth: parsing them (LRC with times per line, and per word in "enhanced" LRC, or
// plain lines), and spelling words out as mouth shapes. Times are found from the singing in web/src/lipsync.ts.
// Shapes: MOUTH_SHAPES in show.ts (0 rest, 1 m/b/p, 2 ah, 3 ee, 4 oh, 5 oo, 6 f/v, 7 l, 8 w/q).

export interface LyricLine { t: number | null; text: string; words: { t: number | null; w: string }[] }

const TIME = /\[(\d+):(\d+(?:\.\d+)?)\]/g;
const WORD_TIME = /<(\d+):(\d+(?:\.\d+)?)>/g;

/** Lines of lyrics, with their times (seconds) when they have them. Tags like [ar:...] are skipped. */
export function parseLyrics(text: string): { lines: LyricLine[]; synced: boolean } {
  const lines: LyricLine[] = [];
  for (const raw of (text ?? '').split(/\r?\n/)) {
    if (/^\s*\[[a-z]+:.*\]\s*$/i.test(raw)) continue;        // [ar:Artist], [offset:...]
    const times: number[] = [];
    let m: RegExpExecArray | null;
    TIME.lastIndex = 0;
    while ((m = TIME.exec(raw))) times.push(Number(m[1]) * 60 + Number(m[2]));
    const body = raw.replace(TIME, '').trim();
    // Enhanced LRC: <mm:ss.xx> before words.
    const words: { t: number | null; w: string }[] = [];
    let wt: number | null = null;
    for (const part of body.split(/(<\d+:\d+(?:\.\d+)?>)/)) {
      WORD_TIME.lastIndex = 0;
      const tm = WORD_TIME.exec(part);
      if (tm) { wt = Number(tm[1]) * 60 + Number(tm[2]); continue; }
      for (const w of part.split(/\s+/).filter(x => /[a-z0-9]/i.test(x))) { words.push({ t: wt, w }); wt = null; }
    }
    const clean = body.replace(WORD_TIME, '').replace(/\s+/g, ' ').trim();
    if (!clean && !times.length) continue;           // (an empty line with a time marks where singing stops)
    if (times.length) for (const t of times) lines.push({ t, text: clean, words: words.map(x => ({ ...x })) });
    else lines.push({ t: null, text: clean, words });
  }
  const synced = lines.length > 0 && lines.every(l => l.t != null);
  if (synced) lines.sort((a, b) => a.t! - b.t!);
  return { lines, synced };
}

/** A syllable of a word: mouth shapes just before its vowel (a consonant's), the vowel's, and any after it (the word's end). */
export interface Syllable { before: number | null; vowel: number; after: number | null }

const consonant = (s: string): number | null =>
  /[mbp]/.test(s) ? 1 : /[fv]/.test(s) ? 6 : /(wh|w|q)/.test(s) ? 8 : /(sh|ch|j)/.test(s) ? 8 : /(th|l)/.test(s) ? 7 : null;

function vowelShape(g: string, atEnd: boolean, only: boolean): number {
  if (g === 'y' && atEnd && only) return 2;       // my, by, why, sky: "ah-ee"
  if (/oo|ew|ue|^u/.test(g) || (g === 'ou' && atEnd)) return 5;   // oo (you, through)
  if (/ou|ow|^o|oa/.test(g)) return 4;           // oh
  if (/ee|ea|ie|ey|^e|^i|^y/.test(g)) return 3;  // ee
  return 2;                                      // ah
}

/** A word spelled out as mouth shapes, one syllable per vowel group (good enough for a 20 x 20 face). */
export function wordSyllables(word: string): Syllable[] {
  let w = word.toLowerCase().replace(/[^a-z']/g, '').replace(/'/g, '');
  if (!w) return [];
  if (w.length > 2 && /[^aeiouy]e$/.test(w) && /[aeiouy]/.test(w.slice(0, -1))) w = w.slice(0, -1);   // silent e
  const out: Syllable[] = [];
  const re = /[aeiou]+|(?<=[^aeiou])y(?![aeiou])|y$/g;
  let m: RegExpExecArray | null, last = 0;
  const groups: RegExpExecArray[] = [];
  while ((m = re.exec(w))) groups.push(m);
  for (const g of groups) {
    const end = g.index + g[0].length === w.length;
    out.push({ before: consonant(w.slice(last, g.index)), vowel: vowelShape(g[0], end, groups.length === 1), after: null });
    last = g.index + g[0].length;
  }
  if (!out.length) out.push({ before: consonant(w), vowel: 3, after: null });   // "hmm", "shh"
  const tail = w.slice(last);
  if (tail) out[out.length - 1].after = /[mbp]$/.test(tail) ? 1 : /[fv]$/.test(tail) ? 6 : null;
  return out;
}
