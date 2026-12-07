// The demo: the website with the server replaced by this file. It answers the website's /api calls in the
// browser, keeping the project and settings in localStorage and the yard scan and music in IndexedDB.
// Installed before the website's own code runs (see ../demo.ts); nothing else in the website changes.
import type { AppData, ProjectEnvelope } from '../../../shared/project.js';
import { activeSchedule, nextStart } from '../../../shared/schedule.js';
import { offRuns, mapIsCurrent } from '../../../shared/layout.js';
import { fxInfo } from '../../../shared/catalog.js';
import { refitProps } from '../../../shared/offleds.js';
import { demoArea, demoProject, DEMO_CONTROLLERS, DEMO_FOUND } from './seed.js';
import { gunzip, gzip, readTar, writeTar } from './tar.js';

const KEY = 'espectacle-demo:';
const memory = new Map<string, string>();       // when localStorage is blocked (private windows, some previews)
const load = (k: string) => { try { return localStorage.getItem(KEY + k); } catch { return memory.get(k) ?? null; } };
const store = (k: string, v: string) => { try { localStorage.setItem(KEY + k, v); } catch { memory.set(k, v); } };

// First visit: show the made-up yard scan clearly (the website remembers the view sliders as 'tl-view').
try { if (!localStorage.getItem('tl-view')) localStorage.setItem('tl-view', JSON.stringify({ scan: 0.45 })); } catch { /* private window */ }

// ---- binary files (yard scan, music) in IndexedDB ----
const db = new Promise<IDBDatabase | null>(resolve => {
  try {
    const r = indexedDB.open('espectacle-demo', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('files');
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => resolve(null);
  } catch { resolve(null); }
});
const memFiles = new Map<string, Blob>();
async function getFile(name: string): Promise<Blob | null> {
  const d = await db;
  if (!d) return memFiles.get(name) ?? null;
  return new Promise(res => { const r = d.transaction('files').objectStore('files').get(name); r.onsuccess = () => res(r.result ?? null); r.onerror = () => res(null); });
}
async function putFile(name: string, blob: Blob) {
  const d = await db;
  if (!d) { memFiles.set(name, blob); return; }
  await new Promise(res => { const t = d.transaction('files', 'readwrite'); t.objectStore('files').put(blob, name); t.oncomplete = t.onerror = () => res(null); });
}
async function fileNames(): Promise<string[]> {
  const d = await db;
  if (!d) return [...memFiles.keys()];
  return new Promise(res => { const r = d.transaction('files').objectStore('files').getAllKeys(); r.onsuccess = () => res(r.result as string[]); r.onerror = () => res([]); });
}
async function clearFiles() {
  memFiles.clear();
  const d = await db;
  if (d) await new Promise(res => { const t = d.transaction('files', 'readwrite'); t.objectStore('files').clear(); t.oncomplete = t.onerror = () => res(null); });
}

// ---- the project ----
function envelope(): ProjectEnvelope {
  const raw = load('project');
  if (raw) try { return JSON.parse(raw); } catch { /* damaged: start again */ }
  const env = { revision: 1, updated: new Date().toISOString(), data: demoProject() };
  store('project', JSON.stringify(env));
  return env;
}
function saveEnvelope(data: AppData, atLeast = 0): ProjectEnvelope {
  const env = { revision: Math.max(envelope().revision, atLeast) + 1, updated: new Date().toISOString(), data };
  store('project', JSON.stringify(env));
  return env;
}

// ---- settings (as the server keeps them; passwords are never sent back) ----
interface Settings {
  timeZone: string;
  mqtt: { enabled: boolean; host: string; port: number; username: string; password: string; prefix: string };
  messages: { plants: string[]; seconds: number; color: number; scale: number };
  build: { wifiSsid: string; wifiPassword: string; serverUrl: string };
  music: { enabled: boolean; haUrl: string; token: string; entity: string; volume: number; delayMs: number };
}
const defaults = (): Settings => ({
  timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
  mqtt: { enabled: false, host: '', port: 1883, username: '', password: '', prefix: 'homeassistant' },
  messages: { plants: [], seconds: 30, color: 0xffffff, scale: 128 },
  build: { wifiSsid: '', wifiPassword: '', serverUrl: '' },
  music: { enabled: false, haUrl: '', token: '', entity: '', volume: -1, delayMs: 0 },
});
function merge<T>(base: T, v: unknown): T {
  if (!v || typeof v !== 'object') return base;
  for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
    const b = (base as Record<string, unknown>)[k];
    (base as Record<string, unknown>)[k] = b && typeof b === 'object' && !Array.isArray(b) && val && typeof val === 'object' && !Array.isArray(val) ? merge(b, val) : val;
  }
  return base;
}
const settings = (): Settings => { try { return merge(defaults(), JSON.parse(load('settings') ?? '{}')); } catch { return defaults(); } };
const publicSettings = () => {
  const s = settings();
  return { ...s, mqtt: { ...s.mqtt, password: '', passwordSet: !!s.mqtt.password }, build: { ...s.build, wifiPassword: '', wifiPasswordSet: !!s.build.wifiPassword },
    music: { ...s.music, token: '', tokenSet: !!s.music.token },
    mqttStatus: s.mqtt.enabled ? 'Not connected: the demo has no server to connect from.' : '' };
};

// ---- pretend controllers: every controller in the project is "online" ----
const started = Date.now();
const S2_PINS = [...Array.from({ length: 18 }, (_, i) => i + 1), 21, ...Array.from({ length: 13 }, (_, i) => i + 33)];
function info(c: AppData['controllers'][number]) {
  return { id: c.id, name: c.name, ip: c.host, fw: '1.14.0', board: 'lolin_s2_mini', chip: 'ESP32-S2', offLeds: true, khz: true, strings: c.strings.map(s => ({ pin: s.pin, count: s.count, order: s.order, off: offRuns(s), khz: s.khz ?? 800 })),
    pins: S2_PINS, maxLeds: 1500, maxStrings: 4, maxMilliamps: c.maxMilliamps, ota: true, ddp: true, up: Date.now() - started + 3 * 3600e3,
    ssid: 'Demo WiFi', rssi: -52 - (c.id.charCodeAt(c.id.length - 1) % 9) };
}

const propLooks = new Map<string, any>();      // props' fixed looks

// ---- requests ----
type Reply = { status?: number; json?: unknown; body?: BodyInit | null; type?: string };
const ok = (json: unknown = { ok: true }): Reply => ({ json });
const fail = (status: number, error: string): Reply => ({ status, json: { error } });
const NOT_HERE = (what: string) => fail(501, `${what} needs a real ESPectacle server – this is the demo, running only in your browser.`);

async function bodyJson(init?: RequestInit): Promise<any> {
  try { return typeof init?.body === 'string' ? JSON.parse(init.body) : {}; } catch { return {}; }
}
async function bodyBlob(init?: RequestInit): Promise<Blob> {
  const b = init?.body;
  if (b instanceof Blob) return b;
  if (b instanceof ArrayBuffer || ArrayBuffer.isView(b)) return new Blob([b as BlobPart]);
  return new Blob([typeof b === 'string' ? b : '']);
}

async function handle(method: string, path: string, init?: RequestInit): Promise<Reply> {
  const url = new URL(path, 'http://demo');
  const p = url.pathname;
  let m: RegExpExecArray | null;

  if (p === '/api/login') return ok();
  if (p === '/api/project' && method === 'GET') return ok(envelope());
  if (p === '/api/project' && method === 'PUT') {
    const { baseRevision, data, force } = await bodyJson(init);
    const cur = envelope();
    if (!force && Number(baseRevision) !== cur.revision) return { status: 409, json: { error: 'conflict', ...cur } };
    const env = saveEnvelope(data);
    return ok({ revision: env.revision, updated: env.updated });
  }
  if (p === '/api/area') {
    let f = await getFile('area');
    if (!f && !load('noarea')) { f = new Blob([demoArea()]); await putFile('area', f); }
    return f ? { body: f, type: 'application/octet-stream' } : fail(404, 'no yard scan');
  }
  if (p === '/api/status') return ok(Object.fromEntries(envelope().data.controllers.map(c => [c.id, info(c)])));
  if (p === '/api/geometry/status') return ok({ sending: false, controllers: Object.fromEntries(envelope().data.controllers.map(c => [c.id, 'current'])) });
  if (p.startsWith('/api/schedule/')) {
    if (p.endsWith('/pause')) store('paused', '1');
    if (p.endsWith('/resume')) store('paused', '');
    const sched = envelope().data.schedule, now = new Date();
    const active = load('paused') ? null : activeSchedule(sched, now), next = nextStart(sched, now);
    return ok({ enabled: !!sched?.enabled, active: active ? { id: active.id, name: active.name } : null, show: null, manual: false,
      next: next ? { id: next.schedule.id, name: next.schedule.name, at: next.at.getTime() } : null, pausedUntilEnd: !!load('paused') && !!activeSchedule(sched, now), message: null });
  }
  if (p === '/api/lights/state') return ok(envelope().data.controllers.map(c => ({ id: c.id, ok: true })));
  if (p === '/api/lights/frame' || p === '/api/lights/live' || p.startsWith('/api/online/')) return ok();

  // devices
  if (p === '/api/devices') {
    const d = envelope().data;
    return ok({
      firmware: [],
      devices: d.controllers.map(c => ({ id: c.id, name: c.name, host: c.host, maxMilliamps: c.maxMilliamps,
        strings: c.strings.map(s => ({ pin: s.pin, count: s.count, order: s.order, off: offRuns(s), khz: s.khz ?? 800 })), leds: c.strings.reduce((n, s) => n + s.count, 0),
        online: true, info: info(c), update: null, best: null, updateAvailable: false, compatible: [] })),
      found: d.controllers.some(c => c.id === DEMO_FOUND.id) ? [] : [{ ...DEMO_FOUND }],
    });
  }
  if (p === '/api/devices/add') {
    const b = await bodyJson(init);
    const d = structuredClone(envelope().data);
    if (b.id === DEMO_FOUND.id || (!b.id && !b.host)) {
      if (!d.controllers.some(c => c.id === DEMO_FOUND.id)) d.controllers.push({ id: DEMO_FOUND.id, name: DEMO_FOUND.name, host: DEMO_FOUND.ip, maxMilliamps: 2000, strings: [{ pin: 16, count: 50, order: 'GRB', plantID: null }] });
    } else {
      const host = String(b.host ?? '').trim();
      if (!/^[\w.-]+(:\d+)?$/.test(host)) return fail(400, 'give the controller\'s address, e.g. 192.168.1.50');
      const id = 'demo' + Array.from(host).reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7).toString(16).padStart(8, '0');
      if (!d.controllers.some(c => c.id === id)) d.controllers.push({ id, name: `Controller at ${host}`, host, maxMilliamps: 2000, strings: [{ pin: 16, count: 50, order: 'GRB', plantID: null }] });
    }
    saveEnvelope(d);
    return ok({ ok: true, updated: false });
  }
  if ((m = /^\/api\/devices\/([^/]+)\/config$/.exec(p))) {
    const { name, maxMilliamps, strings } = await bodyJson(init);
    const d = structuredClone(envelope().data);
    const c = d.controllers.find(x => x.id === decodeURIComponent(m![1]));
    if (!c) return fail(404, 'no such controller');
    if (!String(name ?? '').trim()) return fail(400, 'give it a name');
    if (!Array.isArray(strings) || !strings.length || strings.length > 4) return fail(400, 'between 1 and 4 strings');
    if (new Set(strings.map((s: { pin: number }) => s.pin)).size !== strings.length) return fail(400, 'GPIO pin used twice');
    if (strings.reduce((n: number, s: { count: number }) => n + s.count, 0) > 1500) return fail(400, 'too many LEDs (1500 at most)');
    c.name = String(name).trim(); c.maxMilliamps = Number(maxMilliamps) || c.maxMilliamps;
    c.strings = strings.map((s: { pin: number; count: number; order: string; off?: [number, number][]; khz?: number }, i: number) => {
      const off = offRuns({ count: s.count, off: s.off ?? [] });
      const khz = Math.max(400, Math.min(800, Math.round(Number(s.khz) || 800)));
      return { pin: s.pin, count: s.count, order: s.order, plantID: c.strings[i]?.plantID ?? null, ...(off.length ? { off } : {}), ...(khz !== 800 ? { khz } : {}) };
    });
    refitProps(envelope().data, d);
    saveEnvelope(d);
    return ok({ ok: true, info: info(c) });
  }
  if ((m = /^\/api\/devices\/([^/]+)$/.exec(p)) && method === 'DELETE') {
    const d = structuredClone(envelope().data);
    d.controllers = d.controllers.filter(c => c.id !== decodeURIComponent(m![1]));
    saveEnvelope(d);
    return ok();
  }
  if (/^\/api\/devices\/[^/]+\/(identify|reboot)$/.test(p)) return ok();
  if (/^\/api\/devices\/[^/]+\/update$/.test(p) || p.startsWith('/api/firmware/')) return NOT_HERE('Updating firmware');
  if (p === '/api/builds/boards') {
    const s = settings();
    return ok({ ok: false, reason: 'Building firmware needs a real ESPectacle server (it runs PlatformIO) – this is the demo.',
      boards: [{ id: 'lolin_s2_mini', label: 'Wemos/Lolin S2 Mini' }, { id: 'esp32-s3-n16r8', label: 'ESP32-S3 N16R8' }, { id: 'esp32dev', label: 'ESP32 (WROOM)' }],
      settings: { wifiSsid: s.build.wifiSsid, serverUrl: s.build.serverUrl } });
  }
  if (p.startsWith('/api/builds')) return NOT_HERE('Building firmware');

  // settings and Home Assistant
  if (p === '/api/settings' && method === 'GET') return ok(publicSettings());
  if (p === '/api/settings' && method === 'PUT') {
    const u = await bodyJson(init), cur = settings(), next = merge(structuredClone(cur), u);
    if (u.mqtt && !u.mqtt.password) next.mqtt.password = cur.mqtt.password;
    if (u.music && !u.music.token) next.music.token = cur.music.token;
    if (u.build && !u.build.wifiPassword && u.build.wifiSsid === cur.build.wifiSsid) next.build.wifiPassword = cur.build.wifiPassword;
    store('settings', JSON.stringify(next));
    return ok(publicSettings());
  }
  // Props' fixed looks (kept in this browser tab only)
  if (p === '/api/props/looks') {
    const d = envelope().data;
    const eligible = d.plants.filter((pl, i) => i < 30 && mapIsCurrent(d, pl));
    return ok({ looks: Object.fromEntries(propLooks), own: Object.fromEntries(eligible.map(pl => [pl.id, propLooks.get(pl.id) ?? null])) });
  }
  if (p === '/api/props/look' && method === 'PUT') {
    const b = await bodyJson(init);
    if (b.look) propLooks.set(String(b.prop), { ...b.look, fixed: true }); else propLooks.delete(String(b.prop));
    return ok({});
  }
  if (p === '/api/props/follow' || p === '/api/ha/props/follow') { propLooks.clear(); return ok({}); }
  if (p === '/api/ha/state') {
    const d = envelope().data;
    return ok({ props: d.plants.filter(pl => propLooks.has(pl.id)).map(pl => {
      const l = propLooks.get(pl.id)!;
      return { id: pl.id, name: pl.name, own: true, fixed: true, on: l.on, effect: fxInfo(l.fx)?.name ?? String(l.fx) };
    }) });
  }
  if (p === '/api/ha/look' && method === 'POST') {           // the lights' power and scene (Look tab)
    const b = await bodyJson(init);
    const cur = envelope();
    if (typeof b.on === 'boolean') cur.data.state.on = b.on;
    if (b.scene !== undefined) cur.data.state.scene = b.scene || null;     // a scene as the normal look
    saveEnvelope(cur.data);
    return ok({});
  }
  if (p.startsWith('/api/ha/')) return ok();
  if (p === '/api/speakers') return ok({ addon: false, players: [], error: 'Speakers need a real ESPectacle server – this is the demo.' });

  // music for shows (kept in IndexedDB); videos need the server's ffmpeg
  if ((m = /^\/api\/audio\/(.+)$/.exec(p))) {
    const name = decodeURIComponent(m[1]);
    if (method === 'PUT') { await putFile('audio/' + name, await bodyBlob(init)); return ok(); }
    const f = await getFile('audio/' + name);
    return f ? { body: f, type: f.type || 'audio/mpeg' } : fail(404, 'no such music file');
  }
  if (p === '/api/media') return ok([]);
  if (p.startsWith('/api/media/')) return method === 'PUT' ? NOT_HERE('Converting videos') : fail(404, 'no such video');
  if (p === '/api/restore') return restore(await bodyBlob(init));
  return fail(404, `the demo doesn't do ${method} ${p}`);
}

// ---- backup and restore: the same .tar.gz as the server, so projects move between them ----
async function backup(): Promise<Blob> {
  const enc = new TextEncoder();
  const files = [{ name: 'project.json', data: enc.encode(JSON.stringify(envelope())) }, { name: 'settings.json', data: enc.encode(JSON.stringify(settings(), null, 2)) }];
  for (const name of await fileNames()) {
    const f = await getFile(name);
    if (f) files.push({ name: name === 'area' ? 'area.bin' : name, data: new Uint8Array(await f.arrayBuffer()) });
  }
  return new Blob([await gzip(writeTar(files))], { type: 'application/gzip' });
}
async function restore(file: Blob): Promise<Reply> {
  let files;
  try { files = readTar(await gunzip(new Uint8Array(await file.arrayBuffer()))); } catch { return fail(400, 'that file isn\'t an ESPectacle backup (.tar.gz), or it is damaged'); }
  const get = (n: string) => files.find(f => f.name === n);
  const proj = get('project.json');
  if (!proj) return fail(400, 'that isn\'t an ESPectacle backup (there is no project in it)');
  const raw = JSON.parse(new TextDecoder().decode(proj.data));
  const data = (raw?.data ?? raw) as AppData;
  if (!Array.isArray(data?.plants) || !Array.isArray(data?.controllers)) return fail(400, 'the project in that backup is damaged');
  saveEnvelope(data, Number(raw?.revision) || 0);
  const restored = [`the project (${data.plants.length} props, ${data.controllers.length} controllers)`];
  const s = get('settings.json');
  if (s) { store('settings', JSON.stringify(merge(defaults(), JSON.parse(new TextDecoder().decode(s.data))))); restored.push('settings'); }
  const area = get('area.bin');
  await clearFiles();
  if (area) { await putFile('area', new Blob([area.data])); restored.push('the yard scan'); } else store('noarea', '1');
  const audio = files.filter(f => f.name.startsWith('audio/') && f.name.length > 6);
  for (const f of audio) await putFile(f.name, new Blob([f.data]));
  if (audio.length) restored.push(`${audio.length} music file${audio.length === 1 ? '' : 's'}`);
  return ok({ ok: true, restored });
}

/** Starts the demo again with the made-up yard. */
export async function resetDemo() {
  try { for (const k of Object.keys(localStorage)) if (k.startsWith(KEY)) localStorage.removeItem(k); } catch { memory.clear(); }
  await clearFiles();
  location.reload();
}

// ---- installing it: fetch, EventSource, XMLHttpRequest (restore) and the backup link ----
const isApi = (u: string) => u.startsWith('/api/') || u.startsWith('/api?');
const realFetch = window.fetch.bind(window);
window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
  const u = typeof input === 'string' ? input : input instanceof URL ? input.pathname + input.search : input.url;
  if (!isApi(u)) return realFetch(input as RequestInfo, init);
  const method = (init?.method ?? (input instanceof Request ? input.method : 'GET')).toUpperCase();
  try {
    const r = await handle(method, u, init);
    if (r.json !== undefined) return new Response(JSON.stringify(r.json), { status: r.status ?? 200, headers: { 'Content-Type': 'application/json' } });
    return new Response(r.body ?? null, { status: r.status ?? 200, headers: r.type ? { 'Content-Type': r.type } : {} });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
};

/** The website listens for changes saved elsewhere: here, another tab of the demo. */
const listeners = new Set<DemoEvents>();
class DemoEvents extends EventTarget {
  onmessage: ((e: MessageEvent) => void) | null = null;
  onerror: ((e: Event) => void) | null = null;
  readyState = 1;
  constructor() { super(); listeners.add(this); }
  close() { listeners.delete(this); this.readyState = 2; }
}
window.addEventListener('storage', e => {
  if (e.key !== KEY + 'project' || !e.newValue) return;
  try {
    const ev = new MessageEvent('message', { data: JSON.stringify({ revision: JSON.parse(e.newValue).revision }) });
    for (const l of listeners) { l.onmessage?.(ev); l.dispatchEvent(ev); }
  } catch { /* ignore */ }
});
const RealEventSource = window.EventSource;
(window as unknown as { EventSource: unknown }).EventSource = function (this: unknown, url: string | URL, opts?: EventSourceInit) {
  return isApi(String(url)) ? new DemoEvents() : new RealEventSource(url, opts);
} as unknown as typeof EventSource;

const RealXHR = window.XMLHttpRequest;
class DemoXHR extends RealXHR {
  private demoPath: string | null = null;
  private demoStatus = 0;
  private demoText = '';
  override open(method: string, url: string | URL, ...rest: unknown[]) {
    const u = String(url);
    if (isApi(u)) { this.demoPath = u; return; }
    (super.open as (...a: unknown[]) => void)(method, url, ...rest);
  }
  override setRequestHeader(name: string, value: string) { if (!this.demoPath) super.setRequestHeader(name, value); }
  override send(body?: Document | XMLHttpRequestBodyInit | null) {
    if (!this.demoPath) { super.send(body); return; }
    void handle('POST', this.demoPath, { method: 'POST', body: body as BodyInit }).then(r => {
      this.demoStatus = r.status ?? 200;
      this.demoText = JSON.stringify(r.json ?? {});
      (this.upload.onload as ((e: ProgressEvent) => void) | null)?.(new ProgressEvent('load'));
      this.onload?.(new ProgressEvent('load'));
    });
  }
  override get status() { return this.demoPath ? this.demoStatus : super.status; }
  override get responseText() { return this.demoPath ? this.demoText : super.responseText; }
}
window.XMLHttpRequest = DemoXHR as typeof XMLHttpRequest;

// The backup link is a plain <a href="/api/backup">: build the file here instead.
document.addEventListener('click', e => {
  const a = (e.target as Element | null)?.closest?.('a[href="/api/backup"]');
  if (!a) return;
  e.preventDefault();
  void backup().then(blob => {
    const z = (n: number) => String(n).padStart(2, '0'), d = new Date();
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `espectacle-demo-backup-${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}.tar.gz`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  });
}, true);

export { DEMO_CONTROLLERS };
