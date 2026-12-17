// An effect's settings (effect, palette, colours, brightness, scale, text, countdown, video, direction and
// speed) as the show editor's clips and the scene editor's tracks have them.
import { dirPicker } from './dirpicker.js';
import { mediaPicker } from './mediapicker.js';
import { toLocalInput, fromLocalInput } from './dates.js';
import { EFFECTS, ALL_EFFECTS, PALETTES, fxInfo, FX_FACE, faceDefaults } from '../../shared/catalog.js';
import { faceFields } from './facefields.js';
import { textFromParts, textParts } from '../../shared/online.js';

/** The fields a clip or a scene track's look has. */
export interface LookLike {
  fx: number; pal: number; bri: number; scl: number; c1: number; c2: number;
  beats?: number | null; seconds: number;
  dirYaw?: number | null; dirPitch?: number | null;
  text?: string | null; media?: string | null; target?: number | null;
  mediaFrom?: number | null; mediaTo?: number | null;
}

const hex = (n: number) => '#' + (n & 0xffffff).toString(16).padStart(6, '0');
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

/**
 * Draws the fields into `box` and wires them: each change goes through `edit(f, redraw)` (redraw: the
 * fields shown depend on it). bpm: the show's tempo (cycles in beats); `effects`: the choices (default all).
 */
export function lookFields(box: HTMLElement, c: LookLike,
                           opts: { bpm?: number | null; edit: (f: () => void, redraw?: boolean) => void; effects?: typeof ALL_EFFECTS }) {
  const edit = opts.edit;
  const list = opts.effects ?? ALL_EFFECTS;
  const e = fxInfo(c.fx) ?? EFFECTS[0];
  const bpm = opts.bpm ?? null;
  const custom = e.usesPalette && c.pal === 0;
  const tp = textParts(c.text, !!e.usesTarget);
  box.innerHTML = `
    <h2>Effect</h2><div class="effect-grid">${list.map(x => `<button data-fx="${x.id}" class="${x.id === c.fx ? 'active' : ''}${x.online ? ' online' : ''}" title="${x.online ? 'Online: drawn by the server' : ''}">${x.name}</button>`).join('')}</div>
    ${e.usesPalette ? `<h2>Palette</h2><div class="palettes">${PALETTES.map(p => {
      const cols = p.id === 0 ? [c.c1, c.c2] : p.colors;
      return `<button data-pal="${p.id}" class="${p.id === c.pal ? 'active' : ''}"><div class="swatch" style="background:linear-gradient(90deg,${cols.map(hex).join(',')})"></div><span class="name">${p.name}</span></button>`;
    }).join('')}</div>` : ''}
    <div class="row colors">
      ${e.usesColor1 || custom ? `<label>Colour 1 <input id="c-c1" type="color" value="${hex(c.c1)}"></label>` : ''}
      ${e.usesColor2 || custom ? `<label>Colour 2 <input id="c-c2" type="color" value="${hex(c.c2)}"></label>` : ''}
    </div>
    <label class="slider">Brightness <input id="c-bri" type="range" min="0" max="255" value="${c.bri}"></label>
    ${e.face ? '<div id="c-face"></div>' : e.scaleLabel ? `<label class="slider">${e.scaleLabel} <input id="c-scl" type="range" min="0" max="255" value="${c.scl}"></label>` : ''}
    ${e.usesTarget ? `<label class="field">While counting <input id="c-during" maxlength="64" value="${esc(tp.during)}" placeholder="24 DAYS - or e.g. %d days until Christmas!"></label>
      <p class="hint">%d days · %D “24 days” (the clock on the last day) · %h, %m, %s hours, minutes, seconds · %t 05:12:09</p>` : ''}
    ${e.usesText ? `<label class="field">${e.usesTarget ? 'When it gets there, show' : 'Text'} <input id="c-text" maxlength="64" value="${esc(tp.after)}" placeholder="${e.usesTarget ? 'MERRY CHRISTMAS' : 'Merry Christmas'}"></label>
      <label class="field">Font <select id="c-font"><option value="0"${tp.font ? '' : ' selected'}>Bold</option><option value="1"${tp.font ? ' selected' : ''}>Thin</option></select></label>` : ''}
    ${e.usesTarget ? `<label class="field">Count down to <input id="c-target" type="datetime-local" value="${c.target ? toLocalInput(c.target) : ''}"></label><p class="hint">Empty: Christmas Day.</p>` : ''}
    ${e.usesMedia ? '<div id="c-media"></div>' : ''}
    ${e.online ? `<p class="hint">Online effect: drawn by the server and streamed to the lights, so the server must be running.${e.id === 203 ? " Scope follows the show's music: round on a disc or ring, across on anything long." : ''}</p>` : ''}
    ${e.textFx ? '<p class="hint">The controllers draw the text themselves (firmware 1.15 or later). Older firmware gets it streamed by the server while it is running.</p>' : ''}
    ${e.usesDirection || e.usesView ? '<div id="c-dir"></div>' : ''}
    ${c.fx !== 0 ? `<h2>Speed</h2>${bpm ? `<label class="field">Cycle <select id="c-beats">
        ${[0.5, 1, 2, 4, 8, 16, 32].filter(b => b * 60 / bpm >= 0.26).map(b => `<option value="${b}" ${c.beats === b ? 'selected' : ''}>${b === 0.5 ? '½ beat' : b === 1 ? '1 beat' : `${b} beats`}</option>`).join('')}
        <option value="free" ${c.beats == null ? 'selected' : ''}>Free (seconds)</option></select></label>` : ''}
      ${c.beats == null || !bpm ? `<label class="field">Seconds per cycle <input id="c-secs" type="number" min="0.3" max="60" step="0.1" value="${c.seconds}"></label>` : ''}` : ''}`;
  box.querySelectorAll<HTMLButtonElement>('[data-fx]').forEach(b => b.onclick = () => edit(() => {
    const nf = Number(b.dataset.fx);
    // A direction of travel and a camera view mean different things: start afresh when switching.
    if (!!fxInfo(c.fx)?.usesView !== !!fxInfo(nf)?.usesView) { c.dirYaw = null; c.dirPitch = null; }
    if (nf === FX_FACE && c.fx !== FX_FACE) faceDefaults(c);
    c.fx = nf;
  }, true));
  box.querySelectorAll<HTMLButtonElement>('[data-pal]').forEach(b => b.onclick = () => edit(() => { c.pal = Number(b.dataset.pal); }, true));
  const num = (id: string, f: (v: number) => void, redraw = false) => {
    const el = box.querySelector<HTMLInputElement | HTMLSelectElement>(id);
    if (el) el.oninput = () => edit(() => f(Number(el.value)), redraw);
  };
  const col = (id: string, f: (v: number) => void) => {
    const el = box.querySelector<HTMLInputElement>(id);
    if (el) el.oninput = () => edit(() => f(parseInt(el.value.slice(1), 16)));
  };
  col('#c-c1', v => { c.c1 = v; });
  col('#c-c2', v => { c.c2 = v; });
  num('#c-bri', v => { c.bri = v; });
  num('#c-scl', v => { c.scl = v; });
  num('#c-secs', v => { if (v > 0) c.seconds = v; });
  const beats = box.querySelector<HTMLSelectElement>('#c-beats');
  if (beats) beats.onchange = () => edit(() => { c.beats = beats.value === 'free' ? null : Number(beats.value); }, true);
  const textIn = box.querySelector<HTMLInputElement>('#c-text');
  const duringIn = box.querySelector<HTMLInputElement>('#c-during');
  const fontIn = box.querySelector<HTMLSelectElement>('#c-font');
  const textChanged = () => edit(() => { c.text = textFromParts(Number(fontIn?.value ?? 0), duringIn?.value ?? '', textIn?.value ?? '', !!duringIn); });
  if (textIn) textIn.oninput = textChanged;
  if (duringIn) duringIn.oninput = textChanged;
  if (fontIn) fontIn.onchange = textChanged;
  const targetIn = box.querySelector<HTMLInputElement>('#c-target');
  if (targetIn) targetIn.onchange = () => edit(() => { c.target = fromLocalInput(targetIn.value); });
  const faceBox = box.querySelector<HTMLElement>('#c-face');
  if (faceBox) faceFields(faceBox, c.scl, v => edit(() => { c.scl = v; }));
  const mediaBox = box.querySelector<HTMLElement>('#c-media');
  if (mediaBox) mediaPicker(mediaBox, c.media, name => edit(() => { c.media = name; }),
    { from: c.mediaFrom ?? null, to: c.mediaTo ?? null, set: (a, b) => edit(() => { c.mediaFrom = a; c.mediaTo = b; }) });
  const dirBox = box.querySelector<HTMLElement>('#c-dir');
  if (dirBox) dirPicker(dirBox, { yaw: c.dirYaw ?? null, pitch: c.dirPitch ?? null }, { camera: e.usesView, defaultLabel: e.dirDefault },
    d => edit(() => { c.dirYaw = d.yaw; c.dirPitch = d.pitch; }));
}
