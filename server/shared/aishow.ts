// "Create with AI": Claude plans a show for a song, section by section, as layers of effects on props with a
// rhythm pattern each; this file describes the yard and the effects to it, defines the plan it returns (as a
// tool's input), and expands a plan into show tracks and clips on the song's beat grid, so the timing comes
// from the music analysis (songmap.ts), not from Claude.
import type { AppData, Plant } from './project.js';
import { EFFECTS, ONLINE_EFFECTS, PALETTES, DIR_PRESETS, fxInfo } from './catalog.js';
import { mapIsCurrent } from './layout.js';
import { newClip, newTrack, uuid, type ShowClip, type ShowTrack } from './show.js';
import type { SongMap } from './songmap.js';

/** What each effect looks like (for Claude). */
const LOOKS: Record<number, string> = {
  0: 'one colour, still',
  1: 'palette gradient along the prop, slowly moving (direction possible)',
  2: 'palette spiral winding around the prop, turning',
  3: 'two-colour stripes winding around the prop, turning',
  4: 'a band of colour sweeping across (direction possible; default random each pass)',
  5: 'rings of colour travelling along the prop (direction possible)',
  6: 'a beam of light rotating around the prop, like a lighthouse',
  7: 'rings pulsing out from the middle',
  8: 'random twinkling points, calm',
  9: 'bright glitter sparkles over a palette background, busy',
  10: 'smooth flowing plasma colours, calm and organic',
  11: 'flickering flames rising (its own fire colours)',
  12: 'snowflakes falling (colour 1 flakes on colour 2 background)',
  13: 'dots chasing along the wire, marquee-style',
  14: 'a flash at the start of every cycle that decays (set the cycle to 1 beat to flash on the beat)',
  15: 'meteors with trails falling (direction possible)',
  16: 'ripples spreading out',
  17: 'colours spinning around an axis (direction possible)',
  18: 'soft clouds drifting (direction possible)',
  19: '2D bars like a graphic equaliser, seen from the street',
  20: '2D wave seen from the street',
  21: '2D radar sweep seen from the street',
  22: '2D tunnel of rings seen from the street',
  23: '2D two-colour checkerboard seen from the street',
  200: 'scrolling text (give it text)',
  202: 'countdown to Christmas as text',
};

/** The effects Claude may use: built-in ones and Marquee/Countdown (not video). */
export const AI_EFFECTS = [...EFFECTS, ...ONLINE_EFFECTS.filter(e => e.textFx)];

// ---------- the plan (Claude's tool input) ----------

export type Pattern = 'steady' | 'pulse' | 'alternate' | 'chase' | 'build' | 'hits';
export type Unit = 'half-beat' | 'beat' | 'bar' | '2-bars';

export interface PlanLayer {
  props: string[];             // prop or group names, or ["all"]
  together?: boolean;          // the props animate as one big prop (else each on its own)
  effect: string;              // effect name
  palette?: string;            // palette name, or "Custom" with colours
  colours?: string[];          // "#rrggbb", one or two
  brightness?: number;         // 0-100
  scale?: number;              // 0-100 (meaning depends on the effect)
  cycle_beats?: number;        // how many beats one animation cycle takes (speed)
  direction?: string;          // Up, Down, Left, Right, Away, Towards (effects that move)
  text?: string;               // Marquee text
  pattern?: Pattern;           // how it follows the music (default steady)
  every?: Unit;                // pulse / alternate / chase / build: how often it changes (default beat)
  length?: number;             // pulse: share of `every` it stays on, 0.1-1 (default 0.5)
}

export interface PlanSection { section: number; layers: PlanLayer[] }

export interface ShowPlan { title?: string; notes?: string; sections: PlanSection[] }

/** The tool Claude answers with (its input is the plan). */
export const PLAN_TOOL = {
  name: 'make_show',
  description: 'The light show plan: for every song section, layers of effects on props, each with a rhythm pattern.',
  input_schema: {
    type: 'object',
    properties: {
      title: { type: 'string', description: 'A short name for this show' },
      notes: { type: 'string', description: 'One or two sentences on the idea, for the user' },
      sections: {
        type: 'array',
        description: 'One entry per song section (by its S number), in order. Every section must be covered.',
        items: {
          type: 'object',
          properties: {
            section: { type: 'integer' },
            layers: {
              type: 'array',
              description: 'Bottom to top: later layers cover earlier ones on the props they share.',
              items: {
                type: 'object',
                properties: {
                  props: { type: 'array', items: { type: 'string' }, description: 'Prop or group names, or ["all"]' },
                  together: { type: 'boolean', description: 'Animate the props as one big prop (sweeps cross the group, spirals wind around it)' },
                  effect: { type: 'string' },
                  palette: { type: 'string' },
                  colours: { type: 'array', items: { type: 'string' }, description: '"#rrggbb" (for Solid, Stripes, Snow, Checker, or palette Custom)' },
                  brightness: { type: 'number', description: '0-100' },
                  scale: { type: 'number', description: '0-100' },
                  cycle_beats: { type: 'number', description: 'Beats per animation cycle: 0.5 fast ... 32 slow' },
                  direction: { type: 'string', enum: DIR_PRESETS.map(d => d.name) },
                  text: { type: 'string' },
                  pattern: { type: 'string', enum: ['steady', 'pulse', 'alternate', 'chase', 'build', 'hits'] },
                  every: { type: 'string', enum: ['half-beat', 'beat', 'bar', '2-bars'] },
                  length: { type: 'number' },
                },
                required: ['props', 'effect'],
              },
            },
          },
          required: ['section', 'layers'],
        },
      },
    },
    required: ['sections'],
  },
} as const;

// ---------- describing the yard ----------

export interface PropInfo { name: string; plant: Plant; index: number }

/** The props that can be in a show: mapped ones, in project order. */
export function showProps(d: AppData): PropInfo[] {
  return d.plants.map((p, index) => ({ name: p.name.trim() || `Prop ${index + 1}`, plant: p, index })).filter(x => mapIsCurrent(d, x.plant));
}

/** The yard as text for Claude: each prop's shape, size, place and LEDs. */
export function describeYard(d: AppData): string {
  const lines = ['Props (positions in metres: x right, y up, z towards the street; looking from the street):'];
  for (const { name, plant } of showProps(d)) {
    const leds = plant.map?.leds ?? [];
    let w = 0, h = 0, dpt = 0;
    if (leds.length) {
      const xs = leds.map(l => l.x), ys = leds.map(l => l.y), zs = leds.map(l => l.z);
      w = Math.max(...xs) - Math.min(...xs); h = Math.max(...ys) - Math.min(...ys); dpt = Math.max(...zs) - Math.min(...zs);
    }
    const kind = plant.shape?.kind ?? 'scanned';
    lines.push(`  - "${name}": ${kind}, ${leds.length} LEDs, about ${w.toFixed(1)} m wide x ${h.toFixed(1)} m tall x ${dpt.toFixed(1)} m deep, at x ${plant.x.toFixed(1)}, z ${plant.z.toFixed(1)}`);
  }
  return lines.join('\n');
}

/** The effects and palettes as text for Claude. */
export function describeEffects(): string {
  const lines = ['Effects (name: what it looks like; the scale setting):'];
  for (const e of AI_EFFECTS) {
    lines.push(`  - ${e.name}: ${LOOKS[e.id] ?? ''}${e.scaleLabel ? `; scale = ${e.scaleLabel.toLowerCase()}` : ''}${e.usesPalette ? '; uses a palette' : ''}${e.usesColor1 ? '; uses colours' : ''}`);
  }
  lines.push(`Palettes: ${PALETTES.filter(p => p.id).map(p => p.name).join(', ')} (or Custom with two colours).`);
  lines.push(`Directions (for effects that move): ${DIR_PRESETS.map(d => d.name).join(', ')}.`);
  return lines.join('\n');
}

export const PATTERNS_HELP = `Patterns (how a layer follows the music; "every" is half-beat, beat, bar or 2-bars):
  - steady: the effect runs through the whole section.
  - pulse: the effect comes on at each "every" for "length" of it (0.1-1), dark in between: punchy, on the beat.
  - alternate: the listed props split into two halves (in the order given) that take turns each "every".
  - chase: the listed props light one at a time, in the order given, moving on each "every" (order them by position for a sweep across the yard).
  - build: the listed props come on one by one each "every" and stay on to the end of the section (good for rising sections).
  - hits: the effect flashes for a beat on each of the section's hits (listed with the section).`;

// ---------- expanding a plan ----------

export interface ExpandResult { tracks: ShowTrack[]; warnings: string[] }

/**
 * The plan as show tracks: layers become clips placed on the beat grid; each (layer depth, props) pair gets
 * its own track, so deeper layers are on later tracks and win where they overlap.
 */
export function expandPlan(plan: ShowPlan, song: SongMap, d: AppData): ExpandResult {
  const warnings: string[] = [];
  const props = showProps(d);
  const byName = new Map(props.map(p => [p.name.toLowerCase(), p.plant.id]));
  const beatLen = song.bpm ? 60 / song.bpm : 0.5;
  const tracks = new Map<string, { depth: number; order: number; track: ShowTrack }>();
  let made = 0;
  const trackFor = (depth: number, targets: string[], together: boolean) => {
    const key = `${depth}|${[...targets].sort().join(',')}|${together}`;
    let t = tracks.get(key);
    if (!t) {
      const track = newTrack();
      track.targets = targets;
      track.together = together && targets.length !== 1;
      tracks.set(key, t = { depth, order: made++, track });
    }
    return t.track;
  };
  const unitSec = (u: Unit | undefined) => (u === 'half-beat' ? beatLen / 2 : u === 'bar' ? beatLen * song.beatsPerBar : u === '2-bars' ? beatLen * song.beatsPerBar * 2 : beatLen);
  const resolve = (names: string[]): string[] | null => {
    if (names.some(n => n.trim().toLowerCase() === 'all')) return [];
    const ids: string[] = [];
    for (const n of names) {
      const id = byName.get(n.trim().toLowerCase());
      if (id) { if (!ids.includes(id)) ids.push(id); } else warnings.push(`No prop called "${n}"`);
    }
    return ids.length ? ids : null;
  };

  for (const ps of plan.sections ?? []) {
    const sec = song.sections.find(s => s.index === ps.section);
    if (!sec) { warnings.push(`No section S${ps.section}`); continue; }
    (ps.layers ?? []).forEach((layer, depth) => {
      const e = AI_EFFECTS.find(x => x.name.toLowerCase() === String(layer.effect ?? '').trim().toLowerCase());
      if (!e) { warnings.push(`S${sec.index}: no effect called "${layer.effect}"`); return; }
      const targets = resolve(Array.isArray(layer.props) ? layer.props : []);
      if (!targets) return;
      const template = clipLook(layer, e.id, song);
      const clip = (track: ShowTrack, start: number, end: number) => {
        start = Math.max(sec.start, start); end = Math.min(sec.end, end);
        if (end - start < 0.05) return;
        track.clips.push(newClip(round(start), round(end - start), template));
      };
      const pattern = layer.pattern ?? 'steady';
      const unit = unitSec(layer.every);
      // The unit boundaries in this section, from the beat grid.
      const steps: number[] = [];
      for (let t = firstAtOrAfter(song, sec.start, unit, beatLen); t < sec.end - 0.01; t += unit) steps.push(t);
      if (!steps.length || steps[0] > sec.start + 0.01) steps.unshift(sec.start);
      const each = targets.length ? targets : props.map(p => p.plant.id);

      if (pattern === 'steady') {
        clip(trackFor(depth, targets, !!layer.together), sec.start, sec.end);
      } else if (pattern === 'pulse') {
        const len = Math.min(1, Math.max(0.1, layer.length ?? 0.5));
        const tr = trackFor(depth, targets, !!layer.together);
        for (const t of steps) clip(tr, t, t + unit * len);
      } else if (pattern === 'alternate') {
        const half = Math.ceil(each.length / 2);
        const groups = [each.slice(0, half), each.slice(half)].filter(g => g.length);
        const trs = groups.map(g => trackFor(depth, g, !!layer.together));
        steps.forEach((t, k) => clip(trs[k % trs.length], t, t + unit));
      } else if (pattern === 'chase') {
        const trs = each.map(id => trackFor(depth, [id], false));
        steps.forEach((t, k) => clip(trs[k % trs.length], t, t + unit));
      } else if (pattern === 'build') {
        each.forEach((id, k) => { const t = steps[Math.min(k, steps.length - 1)]; clip(trackFor(depth, [id], false), t, sec.end); });
      } else if (pattern === 'hits') {
        const tr = trackFor(depth, targets, !!layer.together);
        for (const h of sec.hits) clip(tr, h, h + beatLen);
      }
    });
  }
  // Clips in time order; tracks bottom layers first; empty tracks dropped.
  const list = [...tracks.values()].sort((a, b) => a.depth - b.depth || a.order - b.order).map(t => t.track).filter(t => t.clips.length);
  for (const t of list) t.clips.sort((a, b) => a.start - b.start);
  return { tracks: list, warnings };
}

/** A layer's effect settings as a clip template. */
function clipLook(l: PlanLayer, fx: number, song: SongMap): Partial<ShowClip> {
  const e = fxInfo(fx);
  const pct = (v: number | undefined, dflt: number) => Math.round(Math.min(100, Math.max(0, v ?? dflt)) * 2.55);
  const pal = PALETTES.find(p => p.name.toLowerCase() === String(l.palette ?? '').toLowerCase());
  const cols = (l.colours ?? []).map(c => parseInt(String(c).replace('#', ''), 16)).filter(n => Number.isFinite(n));
  const dir = DIR_PRESETS.find(p => p.name.toLowerCase() === String(l.direction ?? '').toLowerCase());
  const cycle = Math.min(32, Math.max(0.5, l.cycle_beats ?? 4));
  const beats = song.bpm ? [0.5, 1, 2, 4, 8, 16, 32].reduce((b, x) => (Math.abs(x - cycle) < Math.abs(b - cycle) ? x : b), 4) : null;
  const look: Partial<ShowClip> = {
    fx, pal: pal ? pal.id : cols.length && e?.usesPalette ? 0 : 2,
    c1: cols[0] ?? 0xff0000, c2: cols[1] ?? cols[0] ?? 0x00a000,
    bri: pct(l.brightness, 100), scl: pct(l.scale, 50),
    beats, seconds: Math.max(0.3, cycle * (song.bpm ? 60 / song.bpm : 0.5)),
    dirYaw: dir && (e?.usesDirection || e?.usesView) ? dir.yaw : null, dirPitch: dir && (e?.usesDirection || e?.usesView) ? dir.pitch : null,
    text: e?.usesText ? (l.text ?? null) : null, target: null, media: null,
  };
  return look;
}

/** The first `unit` step at or after `t`: units count from the song's first beat. */
function firstAtOrAfter(song: SongMap, t: number, unit: number, _beat: number): number {
  const k = Math.ceil((t - song.beatOffset - 1e-6) / unit);
  return song.beatOffset + Math.max(0, k) * unit;
}

const round = (v: number) => Math.round(v * 1000) / 1000;

/** The request to Claude: what it's for, the song, the yard, the effects and the user's direction. */
export function buildPrompt(song: SongMap, songText: string, d: AppData, direction: string, previous?: { plan: ShowPlan; note: string }): { system: string; user: string } {
  const system = `You design Christmas light shows for ESPectacle, a 3D-mapped LED display in someone's front yard. You plan a show
for one song: for each section of the song, layers of lighting effects on the props, each following the music with a
rhythm pattern. Make it musical and pleasing to watch from the street: calmer, softer looks in quiet sections; bigger,
brighter, busier ones in loud sections; build up in rising sections; use hits for punctuation; save the biggest moment
for the biggest section; and keep a sense of continuity (don't change everything every section). Use props in sensible
pairs and groups (matching props together, left/right alternation, chases across the yard ordered by position). A base
layer on all props is usually wise so nothing sits dark unintentionally (dark can be a deliberate contrast). Keep the
number of layers per section modest (1-4). Answer only by calling make_show, covering every section.`;
  const parts = [
    `The song:\n${songText}`,
    describeYard(d),
    describeEffects(),
    PATTERNS_HELP,
    `The person's direction: ${direction.trim() || '(none: choose a style that suits the song)'}`,
  ];
  if (previous) {
    parts.push(`Your previous plan for this song:\n${JSON.stringify(previous.plan)}`);
    parts.push(`Change it as the person asks, keeping what they didn't mention: ${previous.note.trim()}`);
  }
  void song;
  return { system, user: parts.join('\n\n') };
}

/** A new show id for a generated show (the website saves it in the project). */
export const newShowId = () => uuid();
