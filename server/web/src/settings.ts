// The Settings tab: Home Assistant (MQTT discovery and REST) and messages.
import type { AppData } from '../../shared/project.js';
import { showsOf } from '../../shared/show.js';

interface ServerSettings {
  timeZone: string;
  mqtt: { enabled: boolean; host: string; port: number; username: string; password: string; prefix: string; passwordSet?: boolean };
  messages: { plants: string[]; seconds: number; color: number; scale: number; font?: number };
  build: { wifiSsid: string; wifiPassword: string; serverUrl: string; wifiPasswordSet?: boolean };
  music: { enabled: boolean; haUrl: string; token: string; entity: string; volume: number; delayMs: number; tokenSet?: boolean };
  ai?: { key: string; model: string; keySet?: boolean };
  mqttStatus?: string;
}

const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const hex = (n: number) => '#' + (n & 0xffffff).toString(16).padStart(6, '0');
const api = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const r = await fetch(path, { credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, ...init });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error ?? `HTTP ${r.status}`);
  return j as T;
};

let statusTimer = 0;

export async function renderSettings(box: HTMLElement, data: () => AppData) {
  box.innerHTML = '<p class="hint">Loading…</p>';
  let s: ServerSettings;
  try { s = await api<ServerSettings>('/api/settings'); } catch (e) { box.innerHTML = `<p class="hint">${esc(String(e))}</p>`; return; }
  const d = data();
  const panels = d.plants.filter(p => p.shape?.kind === 'panel').map(p => p.id);
  const chosen = s.messages.plants.length ? s.messages.plants : [];
  box.innerHTML = `
    <h2>Backup &amp; restore</h2>
    <p class="hint">One file with everything the server keeps: the project (props, scans, shows, schedules), these
      settings, the yard scan, music, videos and firmware files. It includes the WiFi and MQTT passwords, so keep it
      somewhere safe. Restoring replaces the project and settings on this server and adds the files; every app and
      browser picks it up straight away.</p>
    <div class="row"><a class="button-like" href="/api/backup" data-backup download>Download backup</a>
      <label class="button-like">Restore from a backup…<input type="file" accept=".gz,.tgz,application/gzip" data-restore hidden></label></div>
    <p class="hint" data-restore-status></p>

    <h2>LED pictures from scans</h2>
    <p class="hint">Small pictures of the spots the scanner considered, sent by the phone apps when a scan is saved
      with “Save LED pictures” on (scan settings). For training a better LED detector. The download has each scan's
      data and a picture sheet: spots that were the LED in green, the rest in red. Not part of backups.</p>
    <div class="row"><a class="button-like" href="/api/scan/spots/download" data-spots-dl download>Download LED pictures</a>
      <span class="hint" data-spots-count></span></div>

    <h2>Firmware builds</h2>
    <p class="hint">Baked into firmware built here (Devices → Build firmware), so new controllers join your WiFi on
      their own and say hello to this server. Kept on the server only (and inside the firmware files it builds).</p>
    <div class="grid2">
      <label class="field">WiFi name <input data-b="wifiSsid" autocomplete="off" value="${esc(s.build.wifiSsid)}"></label>
      <label class="field">WiFi password <input data-b="wifiPassword" type="password" autocomplete="new-password" placeholder="${s.build.wifiPasswordSet ? '(unchanged)' : ''}"></label>
    </div>
    <label class="field">This server's address, as the controllers reach it
      <input data-b="serverUrl" placeholder="http://192.168.1.20:8080" value="${esc(s.build.serverUrl || (/^(localhost|127\.)/.test(location.hostname) ? '' : location.origin))}"></label>
    <p class="hint">Your Mac's network address, not localhost (System Settings → Wi-Fi → Details). Leave empty to skip the hello.</p>
    <div class="row"><button data-save-build>Save</button> <span class="sub" data-build-status></span></div>

    <h2>Music on speakers</h2>
    <p class="hint">Shows the server plays – schedules, and shows started from Home Assistant – play their music on a
      Home Assistant speaker (Sonos, Google/Nest, AirPlay…). The speaker fetches the song from this server's address
      (Firmware builds, above), and the lights follow where the speaker says the song is. Not for shows played from
      the app, which plays the music itself.</p>
    <label class="toggle"><input type="checkbox" data-u="enabled" ${s.music.enabled ? 'checked' : ''}> Play the music on a speaker</label>
    <div class="grid2" data-ha-login>
      <label class="field">Home Assistant address <input data-u="haUrl" placeholder="http://homeassistant.local:8123" value="${esc(s.music.haUrl)}"></label>
      <label class="field">Long-lived access token <input data-u="token" type="password" autocomplete="new-password" placeholder="${s.music.tokenSet ? '(unchanged)' : 'Profile → Security → Create token'}"></label>
    </div>
    <div class="grid2">
      <label class="field">Speaker <select data-u="entity"><option value="${esc(s.music.entity)}">${esc(s.music.entity || '(loading…)')}</option></select></label>
      <label class="field">Volume <select data-u="volume">${[-1, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map(v =>
        `<option value="${v}" ${v === s.music.volume ? 'selected' : ''}>${v < 0 ? 'Leave as it is' : v + '%'}</option>`).join('')}</select></label>
    </div>
    <label class="slider">Lights delay for this speaker: <span data-delayv>${s.music.delayMs}</span> ms
      <input data-u="delayMs" type="range" min="-1000" max="2000" step="10" value="${s.music.delayMs}"></label>
    <p class="hint">If the lights are ahead of the music, move it right; behind, left. Each show's own Lights delay
      adds to this.</p>
    <div class="row"><button data-save-music>Save</button> <span class="sub" data-music-status></span></div>
    <div class="grid2">
      <label class="field">Try it with <select data-test-show>${showsOf(d).filter(x => x.audioFile).map(x => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('') || '<option value="">(no shows with music)</option>'}</select></label>
      <div class="row" style="align-self:end"><button data-test-music class="secondary">Play</button><button data-stop-music class="secondary">Stop</button></div>
    </div>

    <h2>AI (Create with AI)</h2>
    <p class="hint">The show editor's <i>Create with AI</i> asks Claude to light a show to its music. It needs an Anthropic API
      key (console.anthropic.com → API keys); each show costs a few cents to some tens of cents of API use. The key
      stays on this server.</p>
    <div class="grid2">
      <label class="field">API key <input data-ai="key" type="password" autocomplete="new-password" placeholder="${s.ai?.keySet ? '(unchanged)' : 'sk-ant-…'}"></label>
      <label class="field">Model <input data-ai="model" placeholder="(automatic: the newest Sonnet)" value="${esc(s.ai?.model ?? '')}"></label>
    </div>
    <div class="row"><button data-save-ai>Save</button>${s.ai?.keySet ? '<button data-clear-ai class="secondary">Remove the key</button>' : ''} <span class="sub" data-ai-status>${s.ai?.keySet ? 'A key is set.' : ''}</span></div>

    <h2>Home Assistant</h2>
    <p class="hint">With MQTT, ESPectacle appears in Home Assistant by itself (MQTT discovery): a Lights light (on/off, brightness,
      effect, colour) for everything, a light for each prop (the first 30 with LEDs; firmware 1.16+) that gives it its own
      look until the main look changes again (effect <i>Same as all lights</i> puts it back), a Show picker, a Schedules switch,
      a Message box, a Stop button and a Now-playing sensor.
      Use your broker, e.g. the Mosquitto add-on, and its login.</p>
    <label class="toggle"><input type="checkbox" data-k="enabled" ${s.mqtt.enabled ? 'checked' : ''}> Connect to MQTT</label>
    <div class="grid2">
      <label class="field">Broker <input data-k="host" placeholder="homeassistant.local" value="${esc(s.mqtt.host)}"></label>
      <label class="field">Port <input data-k="port" type="number" value="${s.mqtt.port}"></label>
      <label class="field">Username <input data-k="username" autocomplete="off" value="${esc(s.mqtt.username)}"></label>
      <label class="field">Password <input data-k="password" type="password" autocomplete="new-password" placeholder="${s.mqtt.passwordSet ? '(unchanged)' : ''}"></label>
      <label class="field">Discovery prefix <input data-k="prefix" value="${esc(s.mqtt.prefix)}"></label>
    </div>
    <div class="row"><button data-save-mqtt>Save</button> <span class="sub" data-mqtt-status>${esc(s.mqttStatus ?? '')}</span></div>

    <h2>Messages</h2>
    <p class="hint">A message (from Home Assistant, or below) scrolls over everything on these props – even with the lights
      off – then they go back to what they were doing. None ticked: every prop. Needs firmware 1.9.</p>
    <div class="msg-plants">${d.plants.map(p => `<label class="check"><input type="checkbox" data-plant="${p.id}" ${chosen.includes(p.id) ? 'checked' : ''}> ${esc(p.name)}${panels.includes(p.id) ? ' <span class="sub">panel</span>' : ''}</label>`).join('') || '<p class="hint">No props yet.</p>'}</div>
    <div class="grid2">
      <label class="field">Show for (seconds) <input data-m="seconds" type="number" min="1" max="3600" value="${s.messages.seconds}"></label>
      <label class="field">Colour <input data-m="color" type="color" value="${hex(s.messages.color)}"></label>
      <label class="field">Text size <input data-m="scale" type="range" min="0" max="255" value="${s.messages.scale}"></label>
      <label class="field">Font <select data-m="font"><option value="0">Bold</option><option value="1"${s.messages.font === 1 ? ' selected' : ''}>Thin</option></select></label>
    </div>
    <div class="row"><input data-test placeholder="Test message" value="Hello from ESPectacle"><button data-send>Send</button><button data-clear class="secondary">Clear</button></div>

    <h2>REST (rest_command)</h2>
    <p class="hint">Or call the server from Home Assistant scripts. Put the server password in secrets.yaml.</p>
    <pre class="code">rest_command:
  espectacle_message:
    url: "${esc(location.origin)}/api/ha/message"
    method: post
    headers: { Authorization: !secret espectacle_bearer }   # "Bearer &lt;password&gt;"
    content_type: application/json
    payload: '{"text": "{{ text }}", "seconds": {{ seconds | default(30) }}}'
  espectacle_look:
    url: "${esc(location.origin)}/api/ha/look"
    method: post
    headers: { Authorization: !secret espectacle_bearer }
    content_type: application/json
    payload: '{"on": true, "effect": "{{ effect }}"}'
  espectacle_show:
    url: "${esc(location.origin)}/api/ha/show"
    method: post
    headers: { Authorization: !secret espectacle_bearer }
    content_type: application/json
    payload: '{"show": "{{ show }}"}'</pre>
    <p class="hint">Also: <code>POST /api/ha/show/stop</code>, <code>POST /api/ha/schedules {"enabled": false}</code>,
      <code>DELETE /api/ha/message</code>, <code>GET /api/ha/state</code>. Look fields: on, bri (0–255), effect (name),
      rgb [r,g,b], pal, spd, scl, text, target. One prop: <code>POST /api/ha/prop {"prop": "Wreath", "on": false}</code>
      (the same fields, bri as a share of the main brightness, no text or video effects; <code>"follow": true</code> puts it
      back on the main look); <code>POST /api/ha/props/follow</code> puts every prop back.</p>`;

  const q = <T extends HTMLElement>(sel: string) => box.querySelector<T>(sel)!;
  const status = q('[data-mqtt-status]');
  fetch('/api/scan/spots', { credentials: 'same-origin' }).then(r => r.ok ? r.json() : null).then((j: { scans: number; samples: number; real: number } | null) => {
    if (!j) return;
    q('[data-spots-count]').textContent = j.scans ? `${j.scans} scan${j.scans === 1 ? '' : 's'}, ${j.samples} spots (${j.real} were the LED)` : 'None yet.';
    if (!j.scans) q('[data-spots-dl]').hidden = true;
  }).catch(() => {});
  q<HTMLInputElement>('[data-restore]').onchange = e => {
    const input = e.target as HTMLInputElement, file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (!confirm(`Restore ${file.name}?\n\nThis replaces the project and settings on this server with the ones in the backup. Download a backup of the current state first if you might want it back.`)) return;
    const st = q('[data-restore-status]');
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/restore');
    xhr.withCredentials = true;
    xhr.setRequestHeader('Content-Type', 'application/gzip');
    xhr.upload.onprogress = ev => { if (ev.lengthComputable) st.textContent = `Uploading… ${Math.round(ev.loaded / ev.total * 100)}%`; };
    xhr.upload.onload = () => { st.textContent = 'Restoring…'; };
    xhr.onload = () => {
      let j: { restored?: string[]; error?: string } = {};
      try { j = JSON.parse(xhr.responseText); } catch { /* not JSON */ }
      st.textContent = xhr.status === 200 ? `Restored ${j.restored?.join(', ') ?? 'the backup'}.` : `Couldn't restore: ${j.error ?? xhr.status}`;
      if (xhr.status === 200) setTimeout(() => location.reload(), 1500);     // settings on this page changed too
    };
    xhr.onerror = () => { st.textContent = 'Couldn\'t reach the server.'; };
    xhr.send(file);
  };
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

  // ---- music on speakers ----
  const u = <T extends HTMLElement = HTMLInputElement>(k: string) => q<T>(`[data-u="${k}"]`);
  const mst = q('[data-music-status]');
  const loadPlayers = async () => {
    const sel = u<HTMLSelectElement>('entity');
    const was = sel.value;
    try {
      const r = await api<{ addon: boolean; players: { entity: string; name: string; state: string }[]; error?: string }>('/api/speakers');
      q('[data-ha-login]').hidden = r.addon;        // the add-on reaches Home Assistant by itself
      sel.innerHTML = '<option value="">(pick a speaker)</option>' + r.players.map(p =>
        `<option value="${esc(p.entity)}">${esc(p.name)} (${esc(p.state)})</option>`).join('');
      if (was && !r.players.some(p => p.entity === was)) sel.insertAdjacentHTML('beforeend', `<option value="${esc(was)}">${esc(was)} (not found)</option>`);
      sel.value = was;
      if (r.error && (s.music.enabled || s.music.haUrl || r.addon)) mst.textContent = r.error;
    } catch (e) { mst.textContent = String((e as Error).message); }
  };
  void loadPlayers();
  u('delayMs').oninput = () => { q('[data-delayv]').textContent = u('delayMs').value; };
  const saveMusic = async () => {
    await api('/api/settings', { method: 'PUT', body: JSON.stringify({ music: {
      enabled: u('enabled').checked, haUrl: u('haUrl').value.trim(), token: u('token').value,
      entity: u<HTMLSelectElement>('entity').value, volume: Number(u<HTMLSelectElement>('volume').value),
      delayMs: Number(u('delayMs').value) } }) });
    if (u('token').value) { u('token').value = ''; u('token').placeholder = '(unchanged)'; }
  };
  const aist = q<HTMLElement>('[data-ai-status]');
  q<HTMLButtonElement>('[data-save-ai]').onclick = async () => {
    try {
      await api('/api/settings', { method: 'PUT', body: JSON.stringify({ ai: { key: q<HTMLInputElement>('[data-ai="key"]').value.trim(), model: q<HTMLInputElement>('[data-ai="model"]').value.trim() } }) });
      q<HTMLInputElement>('[data-ai="key"]').value = '';
      aist.textContent = 'Saved.';
    } catch (e) { aist.textContent = String((e as Error).message); }
  };
  box.querySelector<HTMLButtonElement>('[data-clear-ai]')?.addEventListener('click', async () => {
    try { await api('/api/settings', { method: 'PUT', body: JSON.stringify({ ai: { key: '', clearKey: true, model: q<HTMLInputElement>('[data-ai="model"]').value.trim() } }) }); aist.textContent = 'Key removed.'; }
    catch (e) { aist.textContent = String((e as Error).message); }
  });
  q<HTMLButtonElement>('[data-save-music]').onclick = async () => {
    try { await saveMusic(); mst.textContent = 'Saved.'; await loadPlayers(); } catch (e) { mst.textContent = String((e as Error).message); }
  };
  q<HTMLButtonElement>('[data-test-music]').onclick = async () => {
    const show = q<HTMLSelectElement>('[data-test-show]').value;
    if (!show) return;
    try {
      await saveMusic();
      mst.textContent = 'Starting…';
      await api('/api/ha/show', { method: 'POST', body: JSON.stringify({ show }) });
      const st = await api<{ message?: string | null }>('/api/schedule/status');
      mst.textContent = st.message ?? 'Playing.';
    } catch (e) { mst.textContent = String((e as Error).message); }
  };
  q<HTMLButtonElement>('[data-stop-music]').onclick = () => { void api('/api/ha/show/stop', { method: 'POST' }); mst.textContent = ''; };
  q<HTMLButtonElement>('[data-save-build]').onclick = async () => {
    const v = (k: string) => q<HTMLInputElement>(`[data-b="${k}"]`).value;
    const st = q('[data-build-status]');
    try {
      await api('/api/settings', { method: 'PUT', body: JSON.stringify({ timeZone: zone, build: { wifiSsid: v('wifiSsid').trim(), wifiPassword: v('wifiPassword'), serverUrl: v('serverUrl').trim() } }) });
      st.textContent = 'Saved.';
      q<HTMLInputElement>('[data-b="wifiPassword"]').value = '';
    } catch (e) { st.textContent = String((e as Error).message); }
  };
  q<HTMLButtonElement>('[data-save-mqtt]').onclick = async () => {
    const v = (k: string) => q<HTMLInputElement>(`[data-k="${k}"]`);
    try {
      const r = await api<ServerSettings>('/api/settings', { method: 'PUT', body: JSON.stringify({ timeZone: zone, mqtt: {
        enabled: v('enabled').checked, host: v('host').value.trim(), port: Number(v('port').value) || 1883,
        username: v('username').value, password: v('password').value, prefix: v('prefix').value.trim() || 'homeassistant' } }) });
      status.textContent = `Saved. ${r.mqttStatus ?? ''}`;
      v('password').value = '';
    } catch (e) { status.textContent = String((e as Error).message); }
  };
  const saveMessages = async () => {
    const plants = [...box.querySelectorAll<HTMLInputElement>('[data-plant]')].filter(x => x.checked).map(x => x.dataset.plant!);
    const m = (k: string) => q<HTMLInputElement>(`[data-m="${k}"]`);
    await api('/api/settings', { method: 'PUT', body: JSON.stringify({ timeZone: zone, messages: {
      plants, seconds: Math.max(1, Number(m('seconds').value) || 30), color: parseInt(m('color').value.slice(1), 16), scale: Number(m('scale').value), font: Number(m('font').value) } }) })
      .catch(() => {});
  };
  box.querySelectorAll<HTMLInputElement>('[data-plant], [data-m]').forEach(el => el.onchange = saveMessages);
  q<HTMLButtonElement>('[data-send]').onclick = async () => {
    await saveMessages();
    await api('/api/ha/message', { method: 'POST', body: JSON.stringify({ text: q<HTMLInputElement>('[data-test]').value }) }).catch(e => alert(e.message));
  };
  q<HTMLButtonElement>('[data-clear]').onclick = () => { void api('/api/ha/message', { method: 'DELETE' }); };

  clearInterval(statusTimer);
  statusTimer = window.setInterval(async () => {
    if (box.hidden || !document.body.contains(status)) return;
    try { const r = await api<ServerSettings>('/api/settings'); if (!status.textContent?.startsWith('Saved')) status.textContent = r.mqttStatus ?? ''; } catch { /* later */ }
  }, 5000);
}
