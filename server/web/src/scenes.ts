// The Scenes tab: scenes are the show editor's tracks without a timeline or music – each track (a prop, or
// a group of props) shows one effect until something else takes over. The Look tab can make a scene the
// normal look, and schedules can play scenes as well as shows. Stored in the project (shared/scene.ts).
import type { AppData } from '../../shared/project.js';
import { newScene, newSceneTrack, normaliseScene, sceneAsShow, scenesOf, SCENE_SECONDS, type Scene, type SceneTrack } from '../../shared/scene.js';
import { compileShow, activeSegments, uuid, type Segment } from '../../shared/show.js';
import { zoneOfPlantAt, type Layout } from '../../shared/layout.js';
import { segmentTexts, type SegmentText } from '../../shared/textfx.js';
import { fxInfo } from '../../shared/catalog.js';
import type { ZoneFrame } from './fx.js';
import { lookFields } from './lookfields.js';

export interface ScenesHost {
  data(): AppData;
  layout(): Layout;
  save(): void;
  plantColor(i: number): string;
  /** Makes a scene the normal look on the real lights (null: one effect again). */
  useScene(id: string | null): Promise<void>;
}

const OTHER_ZONE = 31;
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

let openId: string | null = null;            // the scene being edited
const openTracks = new Set<string>();        // track cards that are open

/** The scene open in the editor (the 3D view shows it while the Scenes tab is showing). */
export function editingScene(d: AppData): Scene | null {
  return openId ? scenesOf(d).find(s => s.id === openId) ?? null : null;
}

export function renderScenes(box: HTMLElement, host: ScenesHost) {
  const d = host.data();
  const scene = editingScene(d);
  if (!scene) { openId = null; listView(box, host); return; }
  editorView(box, host, scene);
}

function scenesArray(d: AppData): Scene[] {
  if (!Array.isArray(d.scenes)) d.scenes = [];
  return d.scenes as Scene[];
}

function listView(box: HTMLElement, host: ScenesHost) {
  const d = host.data();
  const scenes = scenesOf(d);
  box.innerHTML = `
    <p class="hint">A scene says what each prop shows – one effect per prop or group of props, with no timeline or music.
      Make one the normal look on the Look tab, or play it in a schedule.</p>
    <div class="show-list">${scenes.map(s => `<div class="show-item" data-id="${s.id}"><div><b>${esc(s.name)}</b><br>
      <small>${s.tracks.length} track${s.tracks.length === 1 ? '' : 's'}${d.state.scene === s.id ? ' · <span class="ok">the normal look</span>' : ''}</small></div>
      <button data-del="${s.id}" class="secondary" title="Delete scene">✕</button></div>`).join('')}</div>
    <button id="new-scene">+ New scene</button>`;
  box.querySelectorAll<HTMLElement>('.show-item').forEach(el => el.onclick = e => {
    if ((e.target as HTMLElement).dataset.del) return;
    openId = el.dataset.id!;
    renderScenes(box, host);
  });
  box.querySelectorAll<HTMLButtonElement>('[data-del]').forEach(b => b.onclick = () => {
    const s = scenes.find(x => x.id === b.dataset.del);
    if (!s) return;
    const used = d.state.scene === s.id ? ' It is the normal look: the lights go back to one effect.' : '';
    if (!confirm(`Delete the scene "${s.name}"?${used}`)) return;
    d.scenes = scenes.filter(x => x !== s);
    if (d.state.scene === s.id) void host.useScene(null);
    host.save();
    renderScenes(box, host);
  });
  box.querySelector<HTMLButtonElement>('#new-scene')!.onclick = () => {
    const s = newScene(`Scene ${scenes.length + 1}`);
    scenesArray(d).push(s);
    host.save();
    openId = s.id;
    openTracks.add(s.tracks[0].id);
    renderScenes(box, host);
  };
}

function trackSummary(d: AppData, t: SceneTrack): string {
  const names = t.targets.length ? t.targets.map(id => d.plants.find(p => p.id === id)?.name ?? '?').join(', ') : 'All props';
  const fx = fxInfo(t.look.fx)?.name ?? `Effect ${t.look.fx}`;
  return `${esc(names)}${t.together && t.targets.length > 1 ? ' (as one)' : ''} · ${esc(fx)}${t.muted ? ' · muted' : ''}`;
}

function editorView(box: HTMLElement, host: ScenesHost, scene: Scene) {
  const d = host.data();
  const isNormal = d.state.scene === scene.id;
  box.innerHTML = `
    <div class="show-head"><button id="sc-back" class="secondary">← All scenes</button></div>
    <label class="field">Name <input id="sc-name" value="${esc(scene.name)}"></label>
    <div class="row">${isNormal
      ? '<span class="ok">The normal look</span><button id="sc-stop" class="secondary">Use one effect instead</button>'
      : '<button id="sc-use">Make it the normal look</button>'}</div>
    <p class="hint">The 3D view shows this scene while you edit it. Tracks lower in the list win where they share a
      prop; props in no track stay dark.</p>
    <div id="sc-tracks"></div>
    <div class="row"><button id="sc-add">+ Add track</button><button id="sc-dup" class="secondary">Duplicate scene</button></div>`;
  const rerender = () => renderScenes(box, host);
  box.querySelector<HTMLButtonElement>('#sc-back')!.onclick = () => { openId = null; rerender(); };
  const name = box.querySelector<HTMLInputElement>('#sc-name')!;
  name.onchange = () => { scene.name = name.value.trim() || 'Scene'; host.save(); };
  box.querySelector<HTMLButtonElement>('#sc-use')?.addEventListener('click', async () => { await host.useScene(scene.id); rerender(); });
  box.querySelector<HTMLButtonElement>('#sc-stop')?.addEventListener('click', async () => { await host.useScene(null); rerender(); });
  box.querySelector<HTMLButtonElement>('#sc-add')!.onclick = () => {
    const last = scene.tracks[scene.tracks.length - 1];
    const t = newSceneTrack(last ? { ...last.look } : undefined);
    scene.tracks.push(t);
    openTracks.add(t.id);
    host.save();
    rerender();
  };
  box.querySelector<HTMLButtonElement>('#sc-dup')!.onclick = () => {
    const copy = normaliseScene({ ...structuredClone(scene), id: uuid(), name: `${scene.name} copy` });
    copy.tracks.forEach(t => { t.id = uuid(); });
    scenesArray(d).push(copy);
    host.save();
    openId = copy.id;
    rerender();
  };

  const list = box.querySelector<HTMLElement>('#sc-tracks')!;
  scene.tracks.forEach((t, idx) => {
    const card = document.createElement('details');
    card.className = 'plant scene-track';
    card.open = openTracks.has(t.id);
    card.ontoggle = () => { if (card.open) openTracks.add(t.id); else openTracks.delete(t.id); };
    card.innerHTML = `<summary class="title"><span class="name">Track ${idx + 1}</span><span class="sub" data-sum>${trackSummary(d, t)}</span></summary>
      <h3>Plays on</h3>
      <label class="check"><input type="checkbox" data-all ${t.targets.length === 0 ? 'checked' : ''}> All props</label>
      ${d.plants.map((p, i) => `<label class="check"><input type="checkbox" data-plant="${p.id}" ${t.targets.includes(p.id) ? 'checked' : ''}>
        <span class="chip" style="background:${host.plantColor(i)}"></span>${esc(p.name)}</label>`).join('')}
      <h3>Animate</h3>
      <label class="check"><input type="radio" name="tog-${t.id}" value="0" ${t.together ? '' : 'checked'}> Each prop on its own</label>
      <label class="check"><input type="radio" name="tog-${t.id}" value="1" ${t.together ? 'checked' : ''}> All as one prop</label>
      <label class="check"><input type="checkbox" data-mute ${t.muted ? 'checked' : ''}> Mute</label>
      <div data-look></div>
      <div class="row">
        <button data-up ${idx === 0 ? 'disabled' : ''}>Move up</button>
        <button data-down ${idx === scene.tracks.length - 1 ? 'disabled' : ''}>Move down</button>
        <button data-del class="danger">Delete track</button>
      </div>`;
    const sum = () => { card.querySelector<HTMLElement>('[data-sum]')!.innerHTML = trackSummary(d, t); };
    const edit = (f: () => void, redraw = false) => { f(); host.save(); if (redraw) rerender(); else sum(); };
    card.querySelector<HTMLInputElement>('[data-all]')!.onchange = () => edit(() => { t.targets = []; }, true);
    card.querySelectorAll<HTMLInputElement>('[data-plant]').forEach(el => el.onchange = () => edit(() => {
      const id = el.dataset.plant!;
      t.targets = el.checked ? [...t.targets, id] : t.targets.filter(x => x !== id);
    }, true));
    card.querySelectorAll<HTMLInputElement>(`[name="tog-${t.id}"]`).forEach(el => el.onchange = () => edit(() => { t.together = el.value === '1'; }));
    card.querySelector<HTMLInputElement>('[data-mute]')!.onchange = e => edit(() => { t.muted = (e.target as HTMLInputElement).checked; });
    lookFields(card.querySelector<HTMLElement>('[data-look]')!, t.look, { edit });
    const move = (dir: number) => edit(() => {
      const a = scene.tracks;
      [a[idx], a[idx + dir]] = [a[idx + dir], a[idx]];
    }, true);
    card.querySelector<HTMLButtonElement>('[data-up]')!.onclick = () => move(-1);
    card.querySelector<HTMLButtonElement>('[data-down]')!.onclick = () => move(1);
    card.querySelector<HTMLButtonElement>('[data-del]')!.onclick = () => {
      if (!confirm(`Delete track ${idx + 1}?`)) return;
      edit(() => { scene.tracks.splice(idx, 1); }, true);
    };
    list.appendChild(card);
  });
  if (!scene.tracks.length) list.innerHTML = '<p class="hint">No tracks: every prop stays dark. Add one.</p>';
}

// ---------- the 3D view ----------

let cache: { key: string; layout: Layout; segs: Segment[]; texts: Map<Segment, SegmentText & { str: string }> } | null = null;

/**
 * What every zone shows in a scene now, as the controllers draw it (for the 3D view). `ms`: how long the
 * scene has been running.
 */
export function sceneZoneFrames(scene: Scene, d: AppData, layout: Layout, ms: number): ZoneFrame[] {
  const key = JSON.stringify(scene) + d.plants.length;
  if (!cache || cache.key !== key || cache.layout !== layout) {
    const segs = compileShow(sceneAsShow(scene), d.plants, zoneOfPlantAt, OTHER_ZONE, layout.groupFrame);
    const t = segmentTexts(segs, layout, Date.now(), Intl.DateTimeFormat().resolvedOptions().timeZone);
    const texts = new Map<Segment, SegmentText & { str: string }>();
    segs.forEach((s, i) => { const x = t.seg[i]; if (x) texts.set(s, { ...x, str: t.texts[x.text - 1] }); });
    cache = { key, layout, segs, texts };
  }
  const t = ms % (SCENE_SECONDS * 1000);
  return [...activeSegments(cache.segs, t).values()].map(s => {
    const x = cache!.texts.get(s);
    return {
      zone: s.zone, fx: s.fx, pal: s.pal, bri: s.bri, scl: s.scl, rate: s.rate, c1: s.c1, c2: s.c2,
      mode: s.mode, group: s.group, ms: ms - s.p0, dir: s.dir,
      text: x ? { text: x.str, box: x.box, target: x.target } : null,
    };
  });
}
