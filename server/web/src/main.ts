import { api, AuthError, ConflictError, decodeArea } from './api.js';
import { Effects, FRAME_YARD } from './fx.js';
import { YardView } from './yard.js';
import { ShowEditor, renderShowList } from './showeditor.js';
import { computeLayout, mapIsCurrent, yardFront, type Layout } from '../../shared/layout.js';
import { EFFECTS, ALL_EFFECTS, PALETTES, rateFromSpeed, dirVector, hasDirSetting, fxInfo, FX_FACE, faceDefaults } from '../../shared/catalog.js';
import { faceFields } from './facefields.js';
import type { AppData, LightState } from '../../shared/project.js';
import { dirPicker, onDirArrow, onLookThrough, showDirArrow } from './dirpicker.js';
import { renderPlants } from './plants.js';
import { ownZoneFrames, refreshLooks } from './ownlook.js';
import { renderScenes, editingScene, sceneZoneFrames } from './scenes.js';
import { findScene, scenesOf } from '../../shared/scene.js';
import { LedEditor } from './ledit.js';
import { PropMover } from './move.js';
import { OnlineFrame, lookSource } from '../../shared/onlineframe.js';
import { controllerText, countdownTargetSec, isTextFx, pictureBox } from '../../shared/textfx.js';
import { textFromParts, textParts } from '../../shared/online.js';
let countdownLook = false;   // the look's effect is Countdown: its text is two boxes
import { mediaPicker, previewFrames } from './mediapicker.js';
import { renderSchedules, pollScheduleStatus } from './schedule.js';
import { renderSettings } from './settings.js';
import { renderDevices } from './devices.js';
import { toLocalInput, fromLocalInput } from './dates.js';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const hex = (n: number) => '#' + (n & 0xffffff).toString(16).padStart(6, '0');
const unhex = (s: string) => parseInt(s.slice(1), 16);
// Same plant colours as the app (PointCloudGeometry.plantColor).
const PLANT_HUES = [0.33, 0.0, 0.58, 0.12, 0.83, 0.48, 0.07, 0.7];
const plantColor = (i: number) => hsvToInt(PLANT_HUES[i % PLANT_HUES.length], 0.85, 1);

let data: AppData;
let revision = 0;
let layout: Layout;
let look: LightState;
let fx: Effects;
let view: YardView;
let packed: { base: number; geo: Uint8Array; ledSlots: Int32Array }[] = [];
let ledCount = 0;
let saveTimer = 0, liveTimer = 0, saving = false, dirty = false;
let editor: ShowEditor | null = null;
let online: OnlineFrame;

async function main() {
  try {
    await load();
  } catch (e) {
    if (e instanceof AuthError) return showLogin();
    throw e;
  }
}

function showLogin() {
  $('login').hidden = false;
  $('login-form').onsubmit = async ev => {
    ev.preventDefault();
    try {
      await api.login($<HTMLInputElement>('password').value);
      $('login').hidden = true;
      await load();
    } catch {
      $('login-error').textContent = 'Wrong password';
    }
  };
}

async function load() {
  const env = await api.project();
  data = env.data;
  revision = env.revision;
  look = { ...data.state };
  setupPower();
  setupScenePicker();
  if (!fx) {
    fx = await Effects.load();
    online = new OnlineFrame();
    view = new YardView($('view'));
    onDirArrow((v, cam) => view.setDirArrow(v, cam));
    onLookThrough(v => view.lookAlong(v));
    $('vc-reset').onclick = () => view.resetView();
    mover = new PropMover({
      view, data: () => data, layout: () => layout,
      moved: () => { rebuildLayout(); scheduleSave(); },
      done: () => { scheduleSave(); buildPlants(); },
      started: () => ledEditor?.stop(),
    }, $<HTMLButtonElement>('vc-move'), $('move-hint'));
    viewControls();
    buildLookControls();
    document.querySelectorAll<HTMLButtonElement>('.tabs button').forEach(b => b.onclick = () => selectTab(b.dataset.tab!));
    requestAnimationFrame(tick);
    watchForChanges();
    pollStatus();
    pollScheduleStatus($('tab-schedule'));
    selectTab((() => { try { return localStorage.getItem('tl-tab') ?? 'look'; } catch { return 'look'; } })());
  }
  rebuildLayout();
  buildPlants();
  syncLookControls();
  projectReplaced();
  await loadAreaIfChanged();
  setSync();
}

// ---------- view controls (remembered in this browser) ----------

function viewControls() {
  const saved = (() => { try { return JSON.parse(localStorage.getItem('tl-view') ?? '{}'); } catch { return {}; } })();
  const set = { scan: saved.scan ?? view.scanLevel, glow: saved.glow ?? view.glow, unlit: saved.unlit ?? view.unlitLevel, detail: saved.detail ?? view.detail };
  const apply = () => {
    view.setScanLevel(set.scan);
    view.glow = set.glow;
    view.unlitLevel = set.unlit;
    view.detail = set.detail;
    try { localStorage.setItem('tl-view', JSON.stringify(set)); } catch { /* private window */ }
  };
  for (const [id, key] of [['vc-scan', 'scan'], ['vc-glow', 'glow'], ['vc-unlit', 'unlit'], ['vc-detail', 'detail']] as const) {
    const el = $<HTMLInputElement>(id);
    el.value = String(set[key]);
    el.oninput = () => { set[key] = Number(el.value); apply(); };
  }
  apply();
}

// ---------- shows ----------

function showList() {
  renderShowList($('tab-shows'), data, openShow, scheduleSave);
}

function openShow(id: string) {
  editor?.close();
  selectTab('shows');
  editor = new ShowEditor({
    data: () => data,
    layout: () => layout,
    save: scheduleSave,
    plantColor: i => hex(plantColor(i)),
    closed: closeShow,
  }, id, $('editor-pane'), $('tab-shows'));
}

function closeShow() {
  editor?.close();
  editor = null;
  showList();
  const le = fxInfo(look.fx);
  showDirArrow(le?.usesView ? lookDir() ?? dirVector(90, 0) : lookDir(), !!le?.usesView);
}

/** After the project was swapped for a newer copy (another device, or a conflict). */
// ---- the lights' power (the stored normal look's on/off, as the app's Power and Home Assistant's light) ----
function syncPower() {
  const el = $<HTMLInputElement>('power');
  if (document.activeElement !== el) el.checked = data.state.on !== false;
}
function setupPower() {
  const el = $<HTMLInputElement>('power');
  el.onchange = async () => {
    const on = el.checked;
    try {
      const r = await fetch('/api/ha/look', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ on }) });
      if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? `${r.status}`);
      data.state.on = on;                        // (the server saved it too; its new revision follows)
      look.on = on;
    } catch (e) {
      el.checked = !on;
      alert(`Couldn't switch the lights ${on ? 'on' : 'off'}: ${(e as Error).message}`);
    }
  };
  syncPower();
}

function projectReplaced() {
  syncPower();
  syncScenePicker();
  if (!$('tab-scenes').hidden && !$('tab-scenes').contains(document.activeElement)) buildScenes();
  mover?.reset();
  if (editor) editor.refresh(); else showList();
  if (!$('tab-schedule').hidden) buildSchedule();
}

/** Fetches the yard scan when the project says there's a newer one than the one shown. */
let shownAreaDate: number | null = null, triedArea = false;
async function loadAreaIfChanged() {
  const date = data.area?.date ?? null;
  if (date === shownAreaDate && triedArea) return;
  if (date === null && triedArea) return;
  triedArea = true;
  const area = await api.area();
  const decoded = area && decodeArea(area);
  if (decoded) {
    view.setArea(decoded.positions, decoded.colors);
    shownAreaDate = date;
  }
}

// ---------- layout and preview ----------

function rebuildLayout() {
  layout = computeLayout(data);
  view.setFront(yardFront(data));
  fx.setZoneFrames(layout.zoneFrames);
  // Display slot for each controller LED that has a position.
  const slot = new Map<string, number>();
  layout.placed.forEach((p, i) => slot.set(`${p.controllerID}#${p.index}`, i));
  packed = layout.controllers.map(c => {
    const slots = new Int32Array(c.geo.length).fill(-1);
    for (let i = 0; i < c.geo.length; i++) slots[i] = slot.get(`${c.id}#${i}`) ?? -1;
    return { base: c.base, geo: Effects.packGeo(c.geo), ledSlots: slots };
  });
  ledCount = layout.placed.length;
  online.setLayout(layout, yardFront(data));
  // Drawn or copied plants that aren't wired yet still show (faintly) so they can be placed.
  const ghost: number[] = [];
  for (const p of data.plants) {
    if (!p.map?.portable || mapIsCurrent(data, p)) continue;
    const th = (p.rotation * Math.PI) / 180, cs = Math.cos(th), sn = Math.sin(th);
    for (const m of p.map.leds) ghost.push(m.x * cs + m.z * sn + p.x, m.y + p.y, -m.x * sn + m.z * cs + p.z);
  }
  view.setGhosts(new Float32Array(ghost));
  const plantOf = new Map(data.plants.map(p => [p.id, p]));
  view.setLEDs(layout.placed.map(p => ({ x: p.yard[0], y: p.yard[1], z: p.yard[2], plant: p.plantID,
    q: plantOf.get(p.plantID)?.map?.leds[p.ledIndex]?.quality ?? 3 })));
  view.setPlantRings(data.plants.map((p, i) => ({ p, i })).filter(({ p }) => mapIsCurrent(data, p))
    .map(({ p, i }) => ({ x: p.x, y: p.y, z: p.z, r: p.map!.radius, color: plantColor(i) })));
  $('empty').hidden = ledCount > 0;
}

// ---------- projecting the show editor onto the real lights ----------

// The controllers apply this curve to what they draw themselves, but not to frames sent to them.
const GAMMA = Uint8Array.from({ length: 256 }, (_, i) => Math.round(255 * Math.pow(i / 255, 2.2)));
let projectBusy = false;

function sendProjected(frames: { id: string; rgb: Uint8Array }[]) {
  if (projectBusy || !frames.length) return;          // the last frame is still on its way: skip this one
  const total = frames.reduce((n, f) => n + f.rgb.length, 0);
  const body = new Uint8Array(total);
  let off = 0;
  for (const f of frames) { for (let i = 0; i < f.rgb.length; i++) body[off + i] = GAMMA[f.rgb[i]]; off += f.rgb.length; }
  projectBusy = true;
  fetch('/api/lights/frame', {
    method: 'POST', credentials: 'same-origin', body,
    headers: { 'Content-Type': 'application/octet-stream', 'X-Controllers': frames.map(f => `${f.id}:${f.rgb.length / 3}`).join(',') },
  }).then(r => { if (!r.ok && r.status !== 204) throw new Error(`${r.status}`); })
    .catch(e => editor?.setProjecting(false, String((e as Error).message)))
    .finally(() => { projectBusy = false; });
}

let lastFrame = 0;
const pageStart = Date.now();
function tick(t: number) {
  requestAnimationFrame(tick);
  if (t - lastFrame >= 24 && ledCount) {     // ~40 fps, like the controllers
    lastFrame = t;
    const rgb = new Float32Array(ledCount * 3);
    const scale = look.on && data.state.on !== false ? look.bri / 255 : 0;   // (Lights on off: only props' own looks)
    const now = Date.now();                    // controllers animate from the shared wall clock too
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const p = { fx: look.fx, pal: look.pal, bri: 255, scl: look.scl, rate: rateFromSpeed(look.spd), c1: look.c1, c2: look.c2, dir: lookDir(),
      // Marquee and Countdown, as the controllers draw them (firmware 1.15+)
      text: isTextFx(look.fx) ? { text: controllerText(look.text), box: lookBox(), target: look.fx === 202 ? countdownTargetSec(look.target, now, tz) : 0 } : null };
    fx.setWall(now);
    if (editor) {                              // show editor: every plant follows its track
      editor.tick();
      fx.setZones(editor.zonesNow());
    }
    const showScale = (data.state.bri ?? 255) / 255;
    // A scene: the one open on the Scenes tab, or the normal look's (outside the show editor).
    const sceneShown = editor ? null : (!$('tab-scenes').hidden ? editingScene(data) : null)
      ?? (data.state.on !== false ? findScene(data, data.state.scene) ?? null : null);
    const sceneFrames = sceneShown ? sceneZoneFrames(sceneShown, data, layout, now - pageStart) : null;
    // Streamed effects (video) are drawn here as the server would draw them.
    const lsAll = editor || sceneFrames ? null : lookSource(look, now, tz);
    const ls = lsAll && !isTextFx(lsAll.params.fx) ? lsAll : null;
    const sources = editor ? editor.onlineNow() : ls ? [ls] : [];
    const onl = sources.length ? online.render(sources, previewFrames) : null;
    // Props with a fixed look of their own (outside the show editor): drawn over the main look.
    const own = editor ? [] : ownZoneFrames(data, layout, now, tz);
    const ownZones = new Set(own.map(z => z.zone));
    const projecting = !!editor?.projecting;
    const frames: { id: string; rgb: Uint8Array }[] = [];
    for (const [ci, c] of packed.entries()) {
      if (!c.geo.length) continue;
      if (sceneFrames) fx.setZones(sceneFrames);
      let out = editor || sceneFrames ? fx.renderZones(c.geo, c.base) : fx.render(c.geo, p, now, c.base, FRAME_YARD);
      let ownLed: Uint8Array | null = null;          // 1: this LED is on a prop with its own look
      if (own.length) {
        out = out.slice();
        fx.setZones(own);                            // (after the main look, which can use the same text slots)
        const zo = fx.renderZones(c.geo, c.base);
        ownLed = new Uint8Array(c.geo.length / 16);
        for (let i = 0; i < ownLed.length; i++) {
          if (!ownZones.has(c.geo[i * 16 + 14])) continue;
          ownLed[i] = 1;
          out[i * 3] = zo[i * 3]; out[i * 3 + 1] = zo[i * 3 + 1]; out[i * 3 + 2] = zo[i * 3 + 2];
        }
      }
      const om = onl?.mask[ci], orgb = onl?.rgb[ci];
      if (om && orgb) {
        out = out.slice();
        for (let i = 0; i < om.length && i * 3 < out.length; i++) if (om[i] && !ownLed?.[i]) { out[i * 3] = orgb[i * 3]; out[i * 3 + 1] = orgb[i * 3 + 1]; out[i * 3 + 2] = orgb[i * 3 + 2]; }
      }
      if (projecting) frames.push({ id: layout.controllers[ci].id, rgb: out.slice() });   // (the controller applies its own brightness)
      const k0 = editor || sceneFrames ? showScale : scale, kOwn = (look.bri ?? 255) / 255;
      for (let i = 0; i < c.ledSlots.length; i++) {
        const s = c.ledSlots[i];
        if (s < 0) continue;
        const k = ownLed?.[i] ? kOwn : k0;               // a prop's own look is lit even with the main look off
        rgb[s * 3] = out[i * 3] * k; rgb[s * 3 + 1] = out[i * 3 + 1] * k; rgb[s * 3 + 2] = out[i * 3 + 2] * k;
      }
    }
    view.setColors(rgb);
    if (projecting) sendProjected(frames);
  }
  view.render();
}

// ---------- look controls ----------

function buildLookControls() {
  const grid = $('effects');
  for (const e of ALL_EFFECTS) {
    const b = document.createElement('button');
    b.textContent = e.name;
    b.dataset.fx = String(e.id);
    if (e.online) { b.classList.add('online'); b.title = 'Online: drawn by the server and streamed to the lights'; }
    b.onclick = () => {
      // A direction of travel and a camera view mean different things: start afresh when switching.
      if (!!fxInfo(look.fx)?.usesView !== !!e.usesView) { look.dirYaw = null; look.dirPitch = null; }
      if (e.id === FX_FACE && look.fx !== FX_FACE) faceDefaults(look);
      look.fx = e.id; lookChanged();
    };
    grid.appendChild(b);
  }
  const pals = $('palettes');
  for (const p of PALETTES) {
    const b = document.createElement('button');
    b.dataset.pal = String(p.id);
    b.innerHTML = `<div class="swatch"></div><span class="name">${p.name}</span>`;
    b.onclick = () => { look.pal = p.id; lookChanged(); };
    pals.appendChild(b);
  }
  for (const id of ['bri', 'spd', 'scl'] as const) {
    $<HTMLInputElement>(id).oninput = ev => { look[id] = Number((ev.target as HTMLInputElement).value); lookChanged(); };
  }
  for (const id of ['c1', 'c2'] as const) {
    $<HTMLInputElement>(id).oninput = ev => { look[id] = unhex((ev.target as HTMLInputElement).value); lookChanged(); };
  }
  $<HTMLInputElement>('look-target').onchange = ev => { look.target = fromLocalInput((ev.target as HTMLInputElement).value); lookChanged(true); };
  $('look-xmas').onclick = () => { look.target = null; lookChanged(); };
  const lookTextIn = () => {
    look.text = textFromParts(Number($<HTMLSelectElement>('look-font').value), $<HTMLInputElement>('look-during').value,
      $<HTMLInputElement>('look-text').value, countdownLook);
    lookChanged(true);
  };
  $<HTMLInputElement>('look-text').oninput = $<HTMLInputElement>('look-during').oninput = lookTextIn;
  $<HTMLSelectElement>('look-font').onchange = lookTextIn;
  $<HTMLInputElement>('live').onchange = () => { if ($<HTMLInputElement>('live').checked) sendLive(); };
  $('load-look').onclick = () => { look = { ...data.state }; syncLookControls(); };
}

/** The picture box of a text look over the whole yard (as the server sends it), kept per layout and direction. */
let boxCache: { layout: Layout | null; dir: string; box: number[] | null } = { layout: null, dir: '', box: null };
function lookBox() {
  const d = lookDir(), key = String(d);
  if (boxCache.layout !== layout || boxCache.dir !== key) boxCache = { layout, dir: key, box: pictureBox(layout, null, d) };
  return boxCache.box;
}

/** The look's direction vector for the effect (null: the effect's default). */
function lookDir() {
  return hasDirSetting(look.fx) && look.dirYaw != null && look.dirPitch != null ? dirVector(look.dirYaw, look.dirPitch) : null;
}

let dirPickerFx = -1;
function syncLookControls(keepDirPicker = false) {
  const e = fxInfo(look.fx) ?? EFFECTS[0];
  const dirRow = $('dir-row');
  const hasDir = hasDirSetting(look.fx);
  dirRow.hidden = !hasDir;
  if (!hasDir) { dirPickerFx = -1; if (!editor) showDirArrow(null); }
  else if (!keepDirPicker || dirPickerFx !== look.fx) {
    dirPickerFx = look.fx;
    dirPicker(dirRow, { yaw: look.dirYaw ?? null, pitch: look.dirPitch ?? null }, { camera: e.usesView, defaultLabel: e.dirDefault }, d => {
      look.dirYaw = d.yaw; look.dirPitch = d.pitch;
      lookChanged(true);
    });
  }
  document.querySelectorAll<HTMLButtonElement>('#effects button').forEach(b => b.classList.toggle('active', Number(b.dataset.fx) === look.fx));
  document.querySelectorAll<HTMLButtonElement>('#palettes button').forEach(b => {
    const p = PALETTES[Number(b.dataset.pal)];
    const cols = p.id === 0 ? [look.c1, look.c2] : p.colors;
    (b.querySelector('.swatch') as HTMLElement).style.background = `linear-gradient(90deg, ${cols.map(hex).join(', ')})`;
    b.classList.toggle('active', p.id === look.pal);
  });
  $('palette-row').hidden = !e.usesPalette;
  const custom = e.usesPalette && look.pal === 0;
  $('c1-row').hidden = !(e.usesColor1 || custom);
  $('c2-row').hidden = !(e.usesColor2 || custom);
  $<HTMLInputElement>('c1').value = hex(look.c1);
  $<HTMLInputElement>('c2').value = hex(look.c2);
  $<HTMLInputElement>('bri').value = String(look.bri);
  $<HTMLInputElement>('spd').value = String(look.spd);
  $<HTMLInputElement>('scl').value = String(look.scl);
  $('scl-label').textContent = e.scaleLabel ?? 'Scale';
  // The face: its expression instead of the scale slider.
  const faceRow = $('face-row');
  $('scl-row').hidden = !!e.face;
  faceRow.hidden = !e.face;
  if (e.face && faceRow.dataset.scl !== String(look.scl)) {
    faceRow.dataset.scl = String(look.scl);
    faceFields(faceRow, look.scl, v => { look.scl = v; faceRow.dataset.scl = String(v); lookChanged(); });
  }
  $('text-row').hidden = !e.usesText;
  $('text-row').firstChild!.textContent = e.usesTarget ? 'When it gets there, show ' : 'Text ';
  $<HTMLInputElement>('look-text').placeholder = e.usesTarget ? 'MERRY CHRISTMAS' : 'Merry Christmas';
  $('target-row').hidden = !e.usesTarget;
  if (document.activeElement !== $('look-target')) $<HTMLInputElement>('look-target').value = look.target ? toLocalInput(look.target) : '';
  countdownLook = !!e.usesTarget;
  $('during-row').hidden = $('during-hint').hidden = !e.usesTarget;
  $('font-row').hidden = !e.usesText;
  const parts = textParts(look.text, !!e.usesTarget);
  $<HTMLSelectElement>('look-font').value = String(parts.font);
  if ($<HTMLInputElement>('look-text').value !== parts.after) $<HTMLInputElement>('look-text').value = parts.after;
  if ($<HTMLInputElement>('look-during').value !== parts.during) $<HTMLInputElement>('look-during').value = parts.during;
  $('online-note').hidden = !e.online;
  $('text-note').hidden = !e.textFx;
  const mediaRow = $('media-row');
  if (e.usesMedia && mediaRow.dataset.fx !== String(look.fx)) {
    mediaRow.dataset.fx = String(look.fx);
    mediaPicker(mediaRow, look.media, name => { look.media = name; lookChanged(true); },
      { from: look.mediaFrom ?? null, to: look.mediaTo ?? null, set: (a, b) => { look.mediaFrom = a; look.mediaTo = b; lookChanged(true); } });
  }
  if (!e.usesMedia) mediaRow.dataset.fx = '';
  mediaRow.hidden = !e.usesMedia;
}

function lookChanged(keepDirPicker = false) {
  syncLookControls(keepDirPicker);
  if ($<HTMLInputElement>('live').checked) {
    clearTimeout(liveTimer);
    liveTimer = window.setTimeout(sendLive, 120);
  }
}

async function sendLive() {
  try {
    const r = await api.setLights({ ...look, on: data.state.on !== false, dir: lookDir() } as LightState);   // (stays off while Lights on is off)
    const bad = r.filter(x => !x.ok).length;
    $('live-status').textContent = bad ? `${bad} of ${r.length} controllers didn't respond` : `Sent to ${r.length} controller${r.length === 1 ? '' : 's'}`;
  } catch (e) {
    $('live-status').textContent = String((e as Error).message);
  }
}

// ---------- plants ----------

let ledEditor: LedEditor | null = null;
let mover: PropMover | null = null;

function buildPlants() {
  renderPlants($('plants'), {
    editLEDs: (p, box, ended) => {
      ledEditor?.stop();
      mover?.set(false);                 // the LED editor uses the view's clicks
      ledEditor = new LedEditor({ view, data: () => data, layout: () => layout, changed: () => { rebuildLayout(); scheduleSave(); } },
        p, box, () => { ledEditor = null; ended(); });
    },
    data: () => data,
    changed: () => { rebuildLayout(); scheduleSave(); },
    plantColor: i => hex(plantColor(i)),
    lookFromStreet: () => view.lookAlong([0, 0, -4096]),
  });
}

function scheduleSave() {
  dirty = true;
  setSync();
  clearTimeout(saveTimer);
  saveTimer = window.setTimeout(save, 800);
}

async function save() {
  if (saving) { scheduleSave(); return; }
  saving = true;
  try {
    const r = await api.saveProject(data, revision);
    revision = r.revision;
    dirty = false;
  } catch (e) {
    if (e instanceof ConflictError) {
      // Someone (usually the app) saved first: take their copy.
      data = e.current.data;
      revision = e.current.revision;
      dirty = false;
      rebuildLayout();
      buildPlants();
      projectReplaced();
      setSync('The project changed elsewhere, so your last edit was replaced by the newer copy.');
    } else {
      setSync(`Couldn't save: ${(e as Error).message}`);
    }
  } finally {
    saving = false;
    setSync();
    watchGeometry();
  }
}

// ---- props with their own look (the Props tab, Home Assistant's per-prop lights): noted on the Look tab ----
async function pollPropLooks() {
  const box = $('prop-looks');
  if (!$('tab-look').offsetParent) return;                 // the Look tab isn't showing
  try {
    const r = await fetch('/api/ha/state', { credentials: 'same-origin' });
    const st = r.ok ? await r.json() as { props?: { name: string; own: boolean; on: boolean; effect: string; fixed?: boolean }[] } : {};
    const own = (st.props ?? []).filter(p => p.own);
    box.hidden = !own.length;
    if (!own.length) return;
    const name = (p: { name: string; on: boolean; effect: string }) => `<b>${escapeHtml(p.name)}</b> (${p.on ? escapeHtml(p.effect) : 'off'})`;
    const fixed = own.filter(p => p.fixed), loose = own.filter(p => !p.fixed);
    box.innerHTML = [
      fixed.length ? `${fixed.map(name).join(', ')} always ${fixed.length === 1 ? 'shows its' : 'show their'} own look (Props tab), whatever the look below.` : '',
      loose.length ? `${loose.map(name).join(', ')} ${loose.length === 1 ? 'has its' : 'have their'} own look from Home Assistant until the look
        changes: the 3D view shows the look below on ${loose.length === 1 ? 'it' : 'them'}, the real lights don't.` : '',
    ].filter(Boolean).join(' ') + ' <button id="props-follow" class="secondary">Use this look on every prop now</button>';
    $<HTMLButtonElement>('props-follow').onclick = async () => {
      await fetch('/api/ha/props/follow', { method: 'POST', credentials: 'same-origin' }).catch(() => {});
      box.hidden = true;
      void refreshLooks();
    };
  } catch { /* later */ }
}
setInterval(() => { void pollPropLooks(); }, 8000);

// ---- whether the controllers have the current LED positions (shown after "Saved") ----
let geoHtml = '', geoTimer = 0, geoUntil = 0;
async function pollGeometry() {
  try {
    const g = await api.geometryStatus();
    const name = (id: string) => data?.controllers.find(c => c.id === id)?.name ?? id;
    const ids = Object.keys(g.controllers).filter(id => g.controllers[id] !== 'none');
    const of = (st: string) => ids.filter(id => g.controllers[id] === st);
    const off = of('offline'), old = of('old');
    const offNote = off.length ? ` (${off.length} offline: ${off.length === 1 ? 'it gets' : 'they get'} them when back)` : '';
    if (!ids.length) geoHtml = '';
    else if (g.sending) geoHtml = ' · <span class="geo">Updating the lights…</span>';
    else if (old.length) geoHtml = ` · <span class="geo warn" title="${escapeHtml(old.map(name).join(', '))}">${old.length === ids.length - off.length ? 'Lights' : `${old.length} controller${old.length === 1 ? '' : 's'}`} not updated</span>`;
    else if (off.length === ids.length) geoHtml = ` · <span class="geo">Lights offline: they get the positions when back</span>`;
    else geoHtml = ` · <span class="geo ok" title="${escapeHtml(of('current').map(name).join(', '))}">✓ Lights updated${offNote}</span>`;
    setSync();
    return g.sending || old.length > 0;
  } catch { return false; }
}

/** After a save: check every second for a while, so "Updating the lights…" turns into "✓ Lights updated" promptly. */
function watchGeometry() {
  geoUntil = Date.now() + 20000;
  clearTimeout(geoTimer);
  const step = async () => {
    const busy = await pollGeometry();
    if (busy && Date.now() < geoUntil) geoTimer = window.setTimeout(step, 1000);
  };
  void step();
}

function watchForChanges() {
  const es = new EventSource('/api/events');
  es.onmessage = async ev => {
    const { revision: r } = JSON.parse(ev.data);
    if (r > revision && !dirty && !saving) {
      const env = await api.project();
      data = env.data;
      revision = env.revision;
      rebuildLayout();
      buildPlants();
      projectReplaced();
      await loadAreaIfChanged();     // a new yard scan from the app
      setSync();
    }
  };
}

async function pollStatus() {
  try {
    const st = await api.status();
    const dots = $('controllers');
    dots.innerHTML = '';
    for (const c of data.controllers) {
      const d = document.createElement('span');
      d.className = 'dot' + (st[c.id] ? ' on' : '');
      d.title = `${c.name} – ${st[c.id] ? 'online' : 'offline'}`;
      dots.appendChild(d);
    }
    if (Date.now() > geoUntil) await pollGeometry();
  } catch { /* shown on next poll */ }
  setTimeout(pollStatus, 5000);
}

let syncNote = '';
function setSync(note?: string) {
  if (note !== undefined) syncNote = note;
  const leds = data ? layout?.placed.length ?? 0 : 0;
  $('sync').innerHTML = (syncNote ? `<span class="banner">${escapeHtml(syncNote)}</span><br>` : '') +
    `${dirty || saving ? 'Saving…' : `Saved · revision ${revision}`} · ${leds} mapped LEDs${dirty || saving ? '' : geoHtml}`;
}

const TAB_TITLES: Record<string, string> = { look: 'Look', plants: 'Props', shows: 'Shows', scenes: 'Scenes', schedule: 'Schedule', devices: 'Devices', settings: 'Settings' };
let lastTab = '';
function selectTab(name: string) {
  if (!TAB_TITLES[name]) name = 'look';
  document.querySelectorAll<HTMLButtonElement>('.tabs button').forEach(b => {
    b.classList.toggle('active', b.dataset.tab === name);
    b.setAttribute('aria-selected', String(b.dataset.tab === name));
  });
  for (const t of Object.keys(TAB_TITLES)) $(`tab-${t}`).hidden = t !== name;
  // Away from the show editor, it lets go of the lights (they'd otherwise stay on its frame, not the schedule).
  if (name !== 'shows' && editor?.projecting) editor.setProjecting(false);
  $('tab-title').textContent = TAB_TITLES[name];
  document.title = `${TAB_TITLES[name]} · ESPectacle`;
  if (name === 'schedule') buildSchedule();
  if (name === 'scenes') buildScenes();
  // The direction arrow / camera frame: the look's on the Look tab (none with a scene); a scene track's
  // only while it's being edited.
  if (name === 'look') {
    const le = fxInfo(look.fx);
    if (findScene(data, data.state.scene)) showDirArrow(null);
    else showDirArrow(le?.usesView ? lookDir() ?? dirVector(90, 0) : lookDir(), !!le?.usesView);
  } else if (lastTab === 'scenes') showDirArrow(null);
  lastTab = name;
  if (name === 'settings') void renderSettings($('tab-settings'), () => data);
  if (name === 'look') void pollPropLooks();
  if (name === 'devices') renderDevices($('tab-devices'));
  try { localStorage.setItem('tl-tab', name); } catch { /* private window */ }
}

// ---------- scenes ----------

function buildScenes() {
  renderScenes($('tab-scenes'), {
    data: () => data, layout: () => layout, save: scheduleSave, plantColor: i => hex(plantColor(i)),
    useScene: setScene,
  });
}

/** Makes a scene the normal look (null: one effect again), on the server and so on the lights. */
async function setScene(id: string | null) {
  try {
    const r = await fetch('/api/ha/look', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scene: id }) });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error ?? `${r.status}`);
    data.state.scene = id;                   // (the server saved it too; its new revision follows)
  } catch (e) {
    alert(`Couldn't change the scene: ${(e as Error).message}`);
  }
  syncScenePicker();
  if (!$('tab-look').hidden) selectTab('look');     // (the direction arrow goes with the effect)
}

/**
 * The Look tab's scene picker; with a scene chosen, the single-effect controls are hidden. While a
 * schedule's window is open it also offers "Scheduled": picking a scene (or None) takes over until the
 * window ends, Scheduled goes back to the schedule.
 */
function syncScenePicker() {
  const sel = $<HTMLSelectElement>('look-scene');
  const scenes = scenesOf(data);
  const cur = findScene(data, data.state.scene);
  const st = schedStatus;
  const windowOpen = !!st?.active || !!st?.pausedUntilEnd;
  sel.innerHTML = (windowOpen ? `<option value="${SCHEDULED}">Scheduled${st?.active ? ` – ${escapeHtml(st.active.name)}` : ''}</option>` : '')
    + `<option value="">None – one effect for everything</option>${scenes.map(x => `<option value="${x.id}">${escapeHtml(x.name)}</option>`).join('')}`;
  if (document.activeElement !== sel) sel.value = st?.active ? SCHEDULED : cur?.id ?? '';
  $('look-effect').hidden = !!cur;
  const note = $('scene-note');
  note.hidden = !cur && !windowOpen && scenes.length > 0;
  note.innerHTML = st?.active
    ? `The schedule <b>${escapeHtml(st.active.name)}</b> is playing. Pick a scene (or None) to show that instead until the
       schedule's time is up; <i>Scheduled</i> goes back to it.`
    : cur
    ? `The lights show the scene <b>${escapeHtml(cur.name)}</b> whenever no show or schedule is playing (your ESPectacle server
       plays it, so it needs to be running). Edit it on the Scenes tab; pick <i>None</i> to go back to one effect.`
      + (st?.pausedUntilEnd ? ' A schedule is paused until its time is up: <i>Scheduled</i> goes back to it.' : '')
      + (data.state.on === false ? ' <b>Lights on is off</b>, so it isn\'t showing now.' : '')
    : st?.pausedUntilEnd ? 'A schedule is paused until its time is up: <i>Scheduled</i> goes back to it.'
    : 'No scenes yet: make one on the Scenes tab to show different effects on different props.';
}

const SCHEDULED = '__scheduled';
type SchedStatus = { active?: { name: string } | null; pausedUntilEnd?: boolean; show?: { name: string } | null; manual?: boolean };
let schedStatus: SchedStatus | null = null;
/** The schedule's state for the scene picker (now, then every 10 s while the Look tab shows). */
async function refreshSchedStatus() {
  try {
    const r = await fetch('/api/schedule/status', { credentials: 'same-origin' });
    const st = r.ok ? await r.json() as SchedStatus : null;
    if (JSON.stringify(st) !== JSON.stringify(schedStatus)) { schedStatus = st; syncScenePicker(); }
  } catch { /* no server (the demo) */ }
}
setInterval(() => { if (!$('tab-look').hidden && !document.hidden) void refreshSchedStatus(); }, 10000);

function setupScenePicker() {
  const sel = $<HTMLSelectElement>('look-scene');
  sel.onchange = async () => {
    if (sel.value === SCHEDULED) {
      await fetch('/api/schedule/resume', { method: 'POST', credentials: 'same-origin' }).catch(() => {});
    } else {
      await setScene(sel.value || null);       // (during a schedule this takes over until its time is up)
    }
    await refreshSchedStatus();
    sel.blur();
    syncScenePicker();
  };
  syncScenePicker();
  void refreshSchedStatus();
}

function buildSchedule() {
  renderSchedules($('tab-schedule'), { data: () => data, changed: scheduleSave });
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
}

function hsvToInt(h: number, s: number, v: number) {
  const i = Math.floor(h * 6), f = h * 6 - i, p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s);
  const [r, g, b] = [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][i % 6];
  return (Math.round(r * 255) << 16) | (Math.round(g * 255) << 8) | Math.round(b * 255);
}

main();
