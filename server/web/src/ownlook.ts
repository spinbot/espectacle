// A prop's own look, on its card in the Props tab: an effect (Marquee and Countdown included) that the prop
// keeps when the main look changes, until it's turned off here. Shows still take over; the prop goes back
// to its own look when they end. Kept on the server (server/src/proplooks.ts), not in the project.
import type { AppData, Plant } from '../../shared/project.js';
import { mapIsCurrent, zoneOfPlantAt, type Layout } from '../../shared/layout.js';
import { controllerText, countdownTargetSec, isTextFx, pictureBox } from '../../shared/textfx.js';
import type { ZoneFrame } from './fx.js';
import { EFFECTS, ONLINE_EFFECTS, PALETTES, fxInfo, rateFromSpeed, FX_FACE, faceDefaults } from '../../shared/catalog.js';
import { faceFields } from './facefields.js';
import { textFromParts, textParts } from '../../shared/online.js';
import { toLocalInput, fromLocalInput } from './dates.js';

export interface PropLook {
  on: boolean; fx: number; pal: number; bri: number; spd: number; scl: number; c1: number; c2: number;
  fixed?: boolean; text?: string | null; target?: number | null;
}

const PROP_EFFECTS = [...EFFECTS, ...ONLINE_EFFECTS.filter(e => e.textFx)];
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const hex = (c: number) => `#${(c & 0xffffff).toString(16).padStart(6, '0')}`;

/** The server's prop looks: fixed ones, and which props can have one (null: no server, e.g. the demo). */
let cache: { looks: Record<string, PropLook>; own: Record<string, PropLook | null> } | null = null;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

async function load() {
  try {
    const r = await fetch('/api/props/looks', { credentials: 'same-origin' });
    cache = r.ok ? await r.json() : null;
  } catch { cache = null; }
}

/** Fixed looks by prop id (for the 3D view), refreshed now and then. */
export function fixedLooks(): Record<string, PropLook> { return cache?.looks ?? {}; }
export function onLooksChanged(f: () => void) { listeners.add(f); }
export async function refreshLooks() { await load(); for (const f of listeners) f(); }
setInterval(() => { if (!document.hidden) void refreshLooks(); }, 15000);
void refreshLooks();

async function save(prop: string, look: PropLook | null) {
  const r = await fetch('/api/props/look', { method: 'PUT', credentials: 'same-origin', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ prop, look }) });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? `${r.status}`);
  await refreshLooks();
}

export function ownLookEditor(box: HTMLElement, p: Plant) {
  if (!cache && !loading) loading = load().finally(() => { loading = null; });
  if (loading) { void loading.then(() => ownLookEditor(box, p)); return; }
  if (!cache) { box.innerHTML = ''; return; }                 // no server (the demo)
  if (!(p.id in cache.own)) {
    box.innerHTML = `<h3>Own look</h3><p class="hint">Only the first 30 props, once they have LEDs mapped, can have their own look.</p>`;
    return;
  }
  const cur = cache.looks[p.id] ?? null;
  const l: PropLook = cur ? { ...cur } : { on: true, fx: 202, pal: 1, bri: 255, spd: 96, scl: 128, c1: 0xffffff, c2: 0x00a000, fixed: true, text: null, target: null };
  const e = fxInfo(l.fx) ?? EFFECTS[0];
  const tp = textParts(l.text, !!e.usesTarget);
  box.innerHTML = `<h3>Own look</h3>
    <label class="check"><input type="checkbox" data-own ${cur ? 'checked' : ''}> Always show its own look</label>
    <p class="hint">When no show is running, this prop shows the look below whatever the main look is. Shows still take
      over every prop; it comes back when they end. Marquee and Countdown need the updated controller firmware.</p>
    <div data-body ${cur ? '' : 'hidden'}>
      <div class="grid2">
        <label class="field">Effect <select data-k="fx">${PROP_EFFECTS.map(x => `<option value="${x.id}" ${x.id === l.fx ? 'selected' : ''}>${x.name}</option>`).join('')}</select></label>
        ${e.usesPalette ? `<label class="field">Palette <select data-k="pal">${PALETTES.map(x => `<option value="${x.id}" ${x.id === l.pal ? 'selected' : ''}>${x.name}</option>`).join('')}</select></label>` : ''}
        ${e.usesColor1 || (e.usesPalette && l.pal === 0) || e.textFx ? `<label class="field">Colour 1 <input data-k="c1" type="color" value="${hex(l.c1)}"></label>` : ''}
        ${e.usesColor2 || (e.usesPalette && l.pal === 0) ? `<label class="field">Colour 2 <input data-k="c2" type="color" value="${hex(l.c2)}"></label>` : ''}
      </div>
      <label class="slider">Brightness <input data-k="bri" type="range" min="1" max="255" value="${l.bri}"></label>
      <label class="slider">Speed <input data-k="spd" type="range" min="0" max="255" value="${l.spd}"></label>
      ${e.face ? '<div data-face></div>' : `<label class="slider">${e.scaleLabel ?? 'Scale'} <input data-k="scl" type="range" min="0" max="255" value="${l.scl}"></label>`}
      ${e.usesTarget ? `<label class="field">While counting <input data-t="during" maxlength="64" value="${esc(tp.during)}" placeholder="24 DAYS - or e.g. %d days until Christmas!"></label>
        <p class="hint">%d days · %D “24 days” (the clock on the last day) · %h, %m, %s hours, minutes, seconds · %t 05:12:09</p>` : ''}
      ${e.usesText ? `<label class="field">${e.usesTarget ? 'When it gets there, show' : 'Text'} <input data-t="after" maxlength="64" value="${esc(tp.after)}" placeholder="${e.usesTarget ? 'MERRY CHRISTMAS' : 'Merry Christmas'}"></label>
        <label class="field">Font <select data-t="font"><option value="0">Bold</option><option value="1" ${tp.font ? 'selected' : ''}>Thin</option></select></label>` : ''}
      ${e.usesTarget ? `<label class="field">Count down to <input data-target type="datetime-local" value="${l.target ? toLocalInput(l.target) : ''}"></label><p class="hint">Empty: Christmas Day.</p>` : ''}
      <p class="hint" data-status></p>
    </div>`;
  const q = <T extends HTMLElement>(s: string) => box.querySelector<T>(s);
  const status = q<HTMLElement>('[data-status]');
  let timer: ReturnType<typeof setTimeout> | undefined;
  const send = (rerender = false) => {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      try { await save(p.id, l); if (status) status.textContent = ''; if (rerender) ownLookEditor(box, p); }
      catch (err) { if (status) status.textContent = `Couldn't save: ${(err as Error).message}`; }
    }, rerender ? 0 : 300);
  };
  q<HTMLInputElement>('[data-own]')!.onchange = async ev => {
    const on = (ev.target as HTMLInputElement).checked;
    q<HTMLElement>('[data-body]')!.hidden = !on;
    try { await save(p.id, on ? { ...l, fixed: true } : null); } catch (err) { alert(`Couldn't save: ${(err as Error).message}`); }
  };
  box.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-k]').forEach(el => {
    el.oninput = el.onchange = () => {
      const k = el.dataset.k as 'fx' | 'pal' | 'bri' | 'spd' | 'scl' | 'c1' | 'c2';
      const v = el.type === 'color' ? parseInt(el.value.slice(1), 16) : Number(el.value);
      if (k === 'fx' && v === FX_FACE && l.fx !== FX_FACE) faceDefaults(l);
      l[k] = v;
      l.fixed = true;
      send(k === 'fx' || k === 'pal');                       // other fields to show
    };
  });
  const textIn = () => {
    l.text = textFromParts(Number(q<HTMLSelectElement>('[data-t="font"]')?.value ?? 0), q<HTMLInputElement>('[data-t="during"]')?.value ?? '',
      q<HTMLInputElement>('[data-t="after"]')?.value ?? '', !!e.usesTarget) || null;
    send();
  };
  box.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-t]').forEach(el => { el.oninput = el.onchange = textIn; });
  const faceBox = q<HTMLElement>('[data-face]');
  if (faceBox) faceFields(faceBox, l.scl, v => { l.scl = v; l.fixed = true; send(); });
  const target = q<HTMLInputElement>('[data-target]');
  if (target) target.onchange = () => { l.target = fromLocalInput(target.value); send(); };
}

/**
 * The props' fixed looks as show-style zone frames, for the 3D view (as the controllers draw them: the
 * text's box over the prop's LEDs, its brightness as a share of the main brightness). Empty: none.
 */
export function ownZoneFrames(d: AppData, layout: Layout, now: number, tz: string): ZoneFrame[] {
  const looks = fixedLooks();
  const out: ZoneFrame[] = [];
  d.plants.forEach((p, i) => {
    const l = looks[p.id];
    if (!l || i >= 30 || !mapIsCurrent(d, p)) return;
    const zone = zoneOfPlantAt(i);
    const bri = l.on ? Math.round(255 * Math.pow(Math.min(Math.max(l.bri, 0), 255) / 255, 1 / 2.2)) : 0;
    out.push({ zone, fx: l.fx, pal: l.pal, bri, scl: l.scl, rate: rateFromSpeed(l.spd), c1: l.c1, c2: l.c2, mode: 0, group: [0, 0, 0, 2048, -2048, 4096, 2048], ms: now, dir: null,
      text: isTextFx(l.fx) ? { text: controllerText(l.text), box: pictureBox(layout, [zone], null), target: l.fx === 202 ? countdownTargetSec(l.target, now, tz) : 0 } : null });
  });
  return out;
}
