// The web show editor: timeline, music, transport and the clip / track / show inspector.
// Shows are stored in the project exactly as the app saves them, so either can edit them.
import { Timeline, clock, LANE_H, RULER_H, WAVE_H, type Selection } from './timeline.js';
import { MusicPlayer, analyse, ENVELOPE_RATE, type Analysis } from './audio.js';
import { songMap } from '../../shared/songmap.js';
import type { ZoneFrame } from './fx.js';
import { compileShow, activeSegments, mouthAt, segmentBri, showGain, showSpan, newTrack, normaliseShow, uuid, type Show, type ShowClip, type ShowTrack, type Segment } from '../../shared/show.js';
import { showDirArrow } from './dirpicker.js';
import { lookFields } from './lookfields.js';
import { curveEditor } from './curve.js';
import { mouthEditor, mouthForKey, setMouth, TYPE_LEAD } from './mouth.js';
import { FX_FACE } from '../../shared/catalog.js';
import { attachWave, showSources, type OnlineSource } from '../../shared/onlineframe.js';
import { zoneOfPlantAt, type Layout } from '../../shared/layout.js';
import { isTextFx, segmentTexts, type SegmentText } from '../../shared/textfx.js';
import type { AppData } from '../../shared/project.js';

/** Paused and untouched this long, On the lights turns itself off. */
const PROJECT_IDLE_MS = 2 * 60 * 1000;
const PROJECT_TITLE = 'Show this on the real lights: this computer draws every frame and the server sends it to the controllers. ' +
  'While it is on they show only this (no schedules). They go back to normal a few seconds after you turn it off, leave the Shows tab, ' +
  'or leave the editor paused for 2 minutes.';

export interface EditorHost {
  data(): AppData;
  layout(): Layout;
  save(): void;
  plantColor(i: number): string;
  closed(): void;
}

const OTHER_ZONE = 31;
const $ = <T extends HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector(sel) as T;
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

/** Create with AI: per show, the panel's state while the page is open. */
const aiOpen = new Set<string>();
const aiState = new Map<string, { direction: string; note: string; result: null | { notes: string; warnings: string[]; model: string }; undo: ShowTrack[] | null; busy: boolean; error: string }>();

export class ShowEditor {
  private timeline: Timeline;
  private music = new MusicPlayer();
  private segments: Segment[] = [];
  private loadedAudio: string | null = null;
  private playing = false;
  /** Sending the preview to the real lights (the page draws the frames, see main.ts). */
  projecting = false;
  private analysedBpm: { bpm: number | null; offset: number } | null = null;
  private analysis: Analysis | null = null;     // the music's loudness and tempo (for Create with AI)

  constructor(private host: EditorHost, private showId: string, private pane: HTMLElement, private side: HTMLElement) {
    pane.hidden = false;
    pane.innerHTML = `
      <div class="transport">
        <button id="t-play" title="Play / pause (space)">▶</button>
        <button id="t-stop" title="Back to the start">⏮</button>
        <span id="t-time" class="time"></span>
        <button id="t-lights" class="lights" title="${PROJECT_TITLE}">💡 On the lights</button>
        <span class="spacer"></span>
        <label class="toggle"><input id="t-snap" type="checkbox" checked> Snap to beats</label>
        <label class="toggle"><input id="t-follow" type="checkbox" checked> Follow</label>
        <button id="t-zoomout" title="Zoom out">−</button>
        <button id="t-zoomin" title="Zoom in">+</button>
      </div>
      <div class="tl-body">
        <div class="tl-labels"></div>
        <div class="tl-canvas"></div>
      </div>`;
    this.timeline = new Timeline({
      show: () => this.show,
      changed: () => this.changed(),
      selected: sel => this.renderInspector(sel),
      seek: t => this.seek(t),
      playing: () => this.playing,
    }, $('.tl-canvas', pane));

    $('#t-play', pane).onclick = () => this.toggle();
    $('#t-stop', pane).onclick = () => { this.stop(); this.seek(0); };
    $('#t-lights', pane).onclick = () => this.setProjecting(!this.projecting);
    $<HTMLInputElement>('#t-snap', pane).onchange = e => { this.timeline.snap = (e.target as HTMLInputElement).checked; };
    $<HTMLInputElement>('#t-follow', pane).onchange = e => { this.timeline.follow = (e.target as HTMLInputElement).checked; };
    $('#t-zoomin', pane).onclick = () => this.timeline.zoom(1.5);
    $('#t-zoomout', pane).onclick = () => this.timeline.zoom(1 / 1.5);
    document.addEventListener('keydown', this.keys);

    this.recompile();
    this.renderLabels();
    this.renderInspector(null);
    this.loadMusic();
    this.timeline.draw();
  }

  get show(): Show {
    const s = (this.host.data().shows as Show[]).find(x => x.id === this.showId);
    return s ?? { id: this.showId, name: '', duration: 60, beatOffset: 0, latencyMs: 0, tracks: [] };
  }

  get exists() { return (this.host.data().shows as Show[]).some(x => x.id === this.showId); }

  /** When the editor was last used (played, moved, edited): paused and left alone, it lets go of the lights. */
  private lastActive = Date.now();
  private touch() { this.lastActive = Date.now(); }

  setProjecting(on: boolean, error?: string) {
    this.projecting = on;
    this.touch();
    const b = this.pane.querySelector<HTMLButtonElement>('#t-lights');
    if (!b) return;
    b.classList.toggle('on', on);
    b.textContent = on ? '💡 On the lights ●' : '💡 On the lights';
    if (on) b.title = PROJECT_TITLE;
    if (error) b.title = `Couldn't reach the server: ${error}`;
  }

  /**
   * On the lights takes the controllers over completely (no schedules or looks while it's on): it turns
   * itself off when the editor has been paused and left alone for a while.
   */
  private idleOff() {
    if (this.projecting && !this.playing && Date.now() - this.lastActive > PROJECT_IDLE_MS) {
      this.setProjecting(false);
      const b = this.pane.querySelector<HTMLButtonElement>('#t-lights');
      if (b) b.title = 'Turned off after 2 minutes paused, so the lights went back to their schedule and look. Click to show the editor on the lights again.';
    }
  }

  close() {
    this.projecting = false;
    this.stop();
    document.removeEventListener('keydown', this.keys);
    this.pane.hidden = true;
    this.pane.innerHTML = '';
    this.music.ctx.close();
  }

  /** The project was replaced (another device saved): redraw from the new copy. */
  refresh() {
    if (!this.exists) { this.host.closed(); return; }
    this.recompile();
    this.renderLabels();
    this.renderInspector(this.timeline.selection);
    this.loadMusic();
    this.timeline.draw();
  }

  /** Typing mouth shapes for the selected Face clip (see mouth.ts). */
  private mouthTyping = false;

  private keys = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement).tagName;
    if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
    // A mouth shape at the playhead for the selected Face clip (a little earlier while playing: reaction time).
    const sel = this.timeline.selection, v = mouthForKey(e.key);
    if (this.mouthTyping && sel?.clip && v >= 0 && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const clip = this.show.tracks.find(t => t.id === sel.track)?.clips.find(x => x.id === sel.clip);
      if (clip?.fx === FX_FACE) {
        e.preventDefault();
        const t = this.playing ? Math.max(0, this.music.position - TYPE_LEAD) : this.timeline.position;
        if (setMouth(clip, t, v)) { this.changed(); this.timeline.draw(); if (!this.playing) this.renderInspector(sel); }
        return;
      }
    }
    if (e.code === 'Space') { e.preventDefault(); this.toggle(); }
    if ((e.key === 'Delete' || e.key === 'Backspace') && this.timeline.selection?.clip) {
      e.preventDefault();
      this.deleteClip(this.timeline.selection.track, this.timeline.selection.clip);
    }
  };

  // ---------- simulation ----------

  private recompile() {
    const d = this.host.data(), layout = this.host.layout();
    this.segments = compileShow(this.show, d.plants, zoneOfPlantAt, OTHER_ZONE, layout.groupFrame);
    // Text clips as the controllers draw them (firmware 1.15+): their text, picture box and countdown target.
    const t = segmentTexts(this.segments, layout, Date.now(), Intl.DateTimeFormat().resolvedOptions().timeZone);
    this.texts = new Map();
    this.segments.forEach((s, i) => { const x = t.seg[i]; if (x) this.texts.set(s, { ...x, str: t.texts[x.text - 1] }); });
  }
  private texts = new Map<Segment, SegmentText & { str: string }>();

  private changed() {
    this.touch();
    this.recompile();
    this.host.save();
  }

  /** What every zone shows right now (for the 3D preview). */
  zonesNow(): ZoneFrame[] {
    const tMs = Math.round(this.timeline.position * 1000);
    return [...activeSegments(this.segments, tMs).values()].map(s => {
      const t = this.texts.get(s);
      return {
        zone: s.zone, fx: s.fx, pal: s.pal, bri: segmentBri(s, tMs), scl: s.scl, rate: s.rate, c1: s.c1, c2: s.c2,
        mode: s.mode, group: s.group, ms: tMs - s.p0, dir: s.dir, mouth: mouthAt(s.mouth, tMs - s.p0),
        text: t ? { text: t.str, box: t.box, target: t.target } : null,
      };
    });
  }

  /** Streamed effects (video) showing right now, for the preview (text is drawn as the controllers do). */
  onlineNow(): OnlineSource[] {
    const t = Math.round(this.timeline.position * 1000);
    const src = showSources(this.segments, t, Date.now(), Intl.DateTimeFormat().resolvedOptions().timeZone)
      .filter(s => !isTextFx(s.params.fx));
    return src.some(s => s.params.fx === 203) ? attachWave(src, t, this.scopeMusic()) : src;
  }

  /** The song as mono samples, for Scope's preview (mixed once per song). */
  private mono?: { from: AudioBuffer; data: Float32Array };
  private scopeMusic() {
    const b = this.music.buffer;
    if (!b) return null;
    if (this.mono?.from !== b) {
      const data = new Float32Array(b.getChannelData(0));
      for (let c = 1; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < data.length; i++) data[i] += d[i]; }
      if (b.numberOfChannels > 1) for (let i = 0; i < data.length; i++) data[i] /= b.numberOfChannels;
      this.mono = { from: b, data };
    }
    return { data: this.mono.data, rate: b.sampleRate, scale: 1 };
  }

  /** Called every animation frame by the page. */
  tick() {
    this.idleOff();
    if (this.playing) {
      const t = this.music.position, end = showSpan(this.show).end;
      if (t >= end) { this.stop(); this.timeline.setPosition(end); }
      else this.timeline.setPosition(Math.max(0, t));
    }
    $('#t-time', this.pane).textContent = `${clock(this.timeline.position)} / ${clock(this.show.duration)}`;
  }

  // ---------- transport ----------

  private toggle() { this.touch(); this.playing ? this.stop() : this.play(); }

  private play() {
    // Outside the trimmed part: from its start.
    const sp = showSpan(this.show);
    if (this.timeline.position < sp.start - 0.01 || this.timeline.position >= sp.end - 0.05) this.timeline.setPosition(sp.start);
    this.music.volume = showGain(this.show);
    this.music.play(this.timeline.position);
    this.playing = true;
    $('#t-play', this.pane).textContent = '❚❚';
  }

  private stop() {
    if (this.playing) this.timeline.position = Math.max(0, this.music.position);
    this.music.stop();
    this.playing = false;
    this.touch();
    const b = this.pane.querySelector('#t-play');
    if (b) b.textContent = '▶';
  }

  private seek(t: number) {
    this.touch();
    t = Math.min(Math.max(0, t), this.show.duration);
    if (this.playing) this.music.play(t);
    this.timeline.setPosition(t);
  }

  // ---------- music ----------

  private async loadMusic() {
    const file = this.show.audioFile ?? null;
    if (file === this.loadedAudio) return;
    this.loadedAudio = file;
    this.timeline.envelope = undefined;
    this.music.buffer = undefined;
    this.analysis = null;
    this.timeline.draw();
    if (!file) return;
    try {
      const res = await fetch(`/api/audio/${encodeURIComponent(file)}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = await this.music.load(await res.arrayBuffer());
      const a = analyse(buf);
      this.analysis = a;
      this.timeline.envelope = a.envelope;
      this.analysedBpm = { bpm: a.bpm, offset: a.beatOffset };
      const s = this.show;
      let edited = false;
      if (Math.abs(s.duration - a.duration) > 0.01) { s.duration = a.duration; edited = true; }
      if (s.bpm == null && a.bpm) { s.bpm = a.bpm; s.beatOffset = a.beatOffset; edited = true; }
      if (edited) this.changed();
      this.renderInspector(this.timeline.selection);
    } catch (e) {
      this.loadedAudio = null;
      alert(`Couldn't load the music: ${(e as Error).message}`);
    }
    this.timeline.draw();
  }

  private async uploadMusic(file: File) {
    const ext = (file.name.split('.').pop() ?? 'mp3').replace(/[^A-Za-z0-9]/g, '') || 'mp3';
    const name = `${uuid()}.${ext}`;
    const res = await fetch(`/api/audio/${name}`, { method: 'PUT', body: file });
    if (!res.ok) { alert(`Upload failed (HTTP ${res.status})`); return; }
    const s = this.show;
    s.audioFile = name;
    s.audioName = file.name.replace(/\.[^.]+$/, '');
    s.bpm = null;                // detected afresh
    s.beatOffset = 0;
    this.changed();
    await this.loadMusic();
  }

  // ---------- track labels ----------

  private renderLabels() {
    const box = $('.tl-labels', this.pane);
    const d = this.host.data();
    // (These two stay at the top as the tracks scroll, like the ruler and the music beside them.)
    box.innerHTML = `<div class="tl-label head stick" style="height:${RULER_H}px;top:0">Time</div>
      <div class="tl-label head stick" style="height:${WAVE_H}px;top:${RULER_H}px">${esc(this.show.audioName ?? 'No music')}</div>`;
    this.show.tracks.forEach(t => {
      const div = document.createElement('div');
      div.className = 'tl-label track' + (this.timeline.selection?.track === t.id && !this.timeline.selection.clip ? ' sel' : '');
      div.style.height = LANE_H + 'px';
      const names = t.targets.map(id => d.plants.findIndex(p => p.id === id)).filter(i => i >= 0);
      const name = t.targets.length === 0 ? 'All props' : names.length === 1 ? d.plants[names[0]].name : `${names.length} props`;
      const colour = names.length === 1 ? this.host.plantColor(names[0]) : '#e5e7eb';
      const grouped = t.targets.length === 0 || names.length > 1;
      div.innerHTML = `<span class="chip" style="background:${colour}"></span>
        <span><b>${esc(name)}</b>${grouped ? `<br><small>${t.together ? 'as one' : 'each own'}</small>` : ''}</span>
        ${t.muted ? '<span title="Muted">🔇</span>' : ''}`;
      div.onclick = () => this.timeline.select({ track: t.id });
      box.appendChild(div);
    });
    const add = document.createElement('button');
    add.textContent = '+ Track';
    add.className = 'add-track';
    add.onclick = () => { this.show.tracks.push(newTrack()); this.changed(); this.renderLabels(); this.timeline.draw(); };
    box.appendChild(add);
  }

  // ---------- inspector ----------

  private renderInspector(sel: Selection | null) {
    this.renderLabels();
    showDirArrow(null);
    const s = this.show;
    const track = sel ? s.tracks.find(t => t.id === sel.track) : undefined;
    const clip = sel?.clip ? track?.clips.find(c => c.id === sel.clip) : undefined;
    this.side.innerHTML = `
      <div class="show-head"><button id="i-back" class="secondary">← All shows</button></div>
      <div id="i-body"></div>
      <details id="i-show" ${clip || track ? '' : 'open'}><summary>Show settings</summary><div id="i-settings"></div></details>
      <details id="i-ai" ${aiOpen.has(this.showId) ? 'open' : ''}><summary>Create with AI</summary><div id="i-ai-body"></div></details>`;
    $('#i-back', this.side).onclick = () => this.host.closed();
    const body = $('#i-body', this.side);
    if (clip && track) this.clipInspector(body, track, clip);
    else if (track) this.trackInspector(body, track);
    else body.innerHTML = `<p class="hint">Click an empty spot on a track to add a clip. Drag a clip to move it (up or down to another track), drag its right edge to change its length, Delete removes it. Click the ruler to move the playhead; space plays. Scroll sideways with the trackpad (or shift + wheel) and pinch or ctrl + wheel to zoom.</p>
      <p class="hint">Tracks lower in the list win where they overlap.</p>`;
    this.settingsInspector($('#i-settings', this.side));
    const ai = $<HTMLDetailsElement>('#i-ai', this.side);
    ai.ontoggle = () => { if (ai.open) { aiOpen.add(this.showId); void this.aiInspector($('#i-ai-body', this.side)); } else aiOpen.delete(this.showId); };
    if (ai.open) void this.aiInspector($('#i-ai-body', this.side));
  }

  // ---------- Create with AI ----------

  /** Claude lights the show to its music (server: ai.ts), replacing its tracks; Undo puts them back. */
  private async aiInspector(box: HTMLElement) {
    const id = this.showId;
    const st = aiState.get(id) ?? { direction: '', note: '', result: null as null | { notes: string; warnings: string[]; model: string }, undo: null as ShowTrack[] | null, busy: false, error: '' };
    aiState.set(id, st);
    let status: { configured: boolean; hasPlan: boolean } = { configured: false, hasPlan: false };
    try { status = await (await fetch(`/api/ai/status?show=${encodeURIComponent(id)}`, { credentials: 'same-origin' })).json(); }
    catch { box.innerHTML = '<p class="hint">Create with AI needs the ESPectacle server.</p>'; return; }
    const hasMusic = !!this.show.audioFile;
    box.innerHTML = !status.configured
      ? '<p class="hint">Add an Anthropic API key in <b>Settings → AI</b> first.</p>'
      : !hasMusic ? '<p class="hint">Choose the music first (Show settings → Choose music): Claude lights the show to it.</p>'
      : `<p class="hint">Claude listens to the music's shape (tempo, sections, loud and quiet parts, big hits), looks at your
           props and plans the show. It replaces this show's tracks; Undo brings them back.</p>
         <label class="field">Direction (optional) <textarea id="ai-dir" rows="3" placeholder="e.g. warm and gentle, big finish; candy cane colours; keep the mega tree on Spiral">${esc(st.direction)}</textarea></label>
         <div class="row"><button id="ai-go" ${st.busy || !this.analysis ? 'disabled' : ''}>${st.busy ? 'Claude is planning…' : 'Create show'}</button>
           ${st.undo ? '<button id="ai-undo" class="secondary">Undo</button>' : ''}</div>
         ${!this.analysis ? '<p class="hint">Loading the music…</p>' : ''}
         ${st.busy ? '<p class="hint">This usually takes under a minute.</p>' : ''}
         ${st.error ? `<p class="hint warn">${esc(st.error)}</p>` : ''}
         ${st.result ? `<p class="hint"><b>Claude:</b> ${esc(st.result.notes || 'Done.')}</p>
           ${st.result.warnings.length ? `<p class="hint">Skipped: ${esc(st.result.warnings.slice(0, 5).join('; '))}</p>` : ''}` : ''}
         ${status.hasPlan ? `<label class="field">Change it <textarea id="ai-note" rows="2" placeholder="e.g. less flashing in the verses; more red in the last chorus">${esc(st.note)}</textarea></label>
           <div class="row"><button id="ai-change" ${st.busy || !this.analysis ? 'disabled' : ''}>Change the show</button></div>` : ''}`;
    const dir = box.querySelector<HTMLTextAreaElement>('#ai-dir');
    if (dir) dir.oninput = () => { st.direction = dir.value; };
    const note = box.querySelector<HTMLTextAreaElement>('#ai-note');
    if (note) note.oninput = () => { st.note = note.value; };
    const run = async (withNote: boolean) => {
      const a = this.analysis;
      if (!a) return;
      const s = this.show;
      if (!withNote && s.tracks.some(t => t.clips.length) && !st.undo && !confirm('Replace this show\'s tracks with Claude\'s? (Undo brings them back.)')) return;
      const bpm = s.bpm ?? a.bpm, offset = s.bpm ? s.beatOffset : a.beatOffset;
      const song = songMap(a.envelope, ENVELOPE_RATE, a.duration, bpm, offset);
      st.busy = true; st.error = '';
      void this.aiInspector(box);
      try {
        const r = await fetch('/api/ai/show', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ showId: id, song, direction: st.direction, note: withNote ? st.note : undefined }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error ?? `HTTP ${r.status}`);
        const cur = this.show;
        if (!st.undo) st.undo = structuredClone(cur.tracks);
        cur.tracks = j.tracks;
        if (cur.bpm == null && song.bpm) { cur.bpm = song.bpm; cur.beatOffset = song.beatOffset; }
        st.result = { notes: j.notes ?? '', warnings: j.warnings ?? [], model: j.model ?? '' };
        if (withNote) st.note = '';
        this.changed();
        this.timeline.draw();
      } catch (e) {
        st.error = (e as Error).message;
      } finally {
        st.busy = false;
        if (this.exists) this.renderInspector(this.timeline.selection);
      }
    };
    box.querySelector<HTMLButtonElement>('#ai-go')?.addEventListener('click', () => { void run(false); });
    box.querySelector<HTMLButtonElement>('#ai-change')?.addEventListener('click', () => { void run(true); });
    box.querySelector<HTMLButtonElement>('#ai-undo')?.addEventListener('click', () => {
      if (!st.undo) return;
      this.show.tracks = st.undo;
      st.undo = null; st.result = null;
      this.changed();
      this.timeline.draw();
      this.renderInspector(null);
    });
  }

  private clipInspector(box: HTMLElement, track: ShowTrack, c: ShowClip) {
    box.innerHTML = `<div id="c-look"></div><div id="c-mouth"></div><div id="c-curve"></div>
      <h2>Timing</h2>
      <div class="row"><label class="field">Start (s) <input id="c-start" type="number" step="0.05" min="0" value="${c.start.toFixed(2)}"></label>
      <label class="field">Length (s) <input id="c-dur" type="number" step="0.05" min="0.1" value="${c.duration.toFixed(2)}"></label></div>
      <div class="row"><button id="c-dup">Duplicate</button><button id="c-play">Play from here</button><button id="c-del" class="danger">Delete</button></div>`;
    const edit = (f: () => void, redraw = false) => {
      f();
      this.timeline.template = { fx: c.fx, pal: c.pal, bri: c.bri, scl: c.scl, c1: c.c1, c2: c.c2, beats: c.beats, seconds: c.seconds, dirYaw: c.dirYaw ?? null, dirPitch: c.dirPitch ?? null, text: c.text ?? null, media: c.media ?? null, target: c.target ?? null, mediaFrom: c.mediaFrom ?? null, mediaTo: c.mediaTo ?? null };
      this.changed();
      this.timeline.draw();
      if (redraw) this.renderInspector(this.timeline.selection);
    };
    lookFields($('#c-look', box), c, { bpm: this.show.bpm, edit });
    curveEditor($('#c-curve', box), c, this.show.bpm, edit);
    if (c.fx === FX_FACE) mouthEditor($('#c-mouth', box), c, {
      position: () => this.timeline.position, typing: this.mouthTyping, setTyping: on => { this.mouthTyping = on; }, edit,
      music: () => this.music.buffer,
      lyrics: () => (this.show.lyrics ? { text: this.show.lyrics, offset: this.show.lyricsOffset ?? 0 } : null),
    });
    const num = (id: string, f: (v: number) => void) => {
      const el = box.querySelector<HTMLInputElement>(id);
      if (el) el.oninput = () => edit(() => f(Number(el.value)));
    };
    num('#c-start', v => { if (v >= 0) c.start = v; });
    num('#c-dur', v => { if (v > 0) c.duration = v; });
    $('#c-dup', box).onclick = () => {
      const d: ShowClip = { ...c, id: uuid(), start: c.start + c.duration, curve: c.curve ? structuredClone(c.curve) : null,
        mouth: c.mouth ? c.mouth.map(k => [...k] as [number, number]) : null };
      track.clips.push(d);
      track.clips.sort((a, b) => a.start - b.start);
      this.changed();
      this.timeline.select({ track: track.id, clip: d.id });
    };
    $('#c-play', box).onclick = () => { this.seek(c.start); if (!this.playing) this.play(); };
    $('#c-del', box).onclick = () => this.deleteClip(track.id, c.id);
  }

  private deleteClip(trackId: string, clipId: string) {
    const t = this.show.tracks.find(x => x.id === trackId);
    if (!t) return;
    t.clips = t.clips.filter(c => c.id !== clipId);
    this.changed();
    this.timeline.select({ track: trackId });
  }

  private trackInspector(box: HTMLElement, t: ShowTrack) {
    const d = this.host.data();
    const idx = this.show.tracks.indexOf(t);
    box.innerHTML = `
      <h2>Plays on</h2>
      <label class="check"><input type="checkbox" data-all ${t.targets.length === 0 ? 'checked' : ''}> All props</label>
      ${d.plants.map((p, i) => `<label class="check"><input type="checkbox" data-plant="${p.id}" ${t.targets.includes(p.id) ? 'checked' : ''}>
        <span class="chip" style="background:${this.host.plantColor(i)}"></span>${esc(p.name)}</label>`).join('')}
      <h2>Animate</h2>
      <label class="check"><input type="radio" name="tog" value="0" ${t.together ? '' : 'checked'}> Each prop on its own</label>
      <label class="check"><input type="radio" name="tog" value="1" ${t.together ? 'checked' : ''}> All as one prop</label>
      <p class="hint">${t.together ? 'The props are treated as one big prop: spirals wind round the whole group, sweeps cross it.' : 'Every prop runs the effect by itself, fitted to its own size.'}</p>
      <label class="check"><input type="checkbox" id="t-mute" ${t.muted ? 'checked' : ''}> Mute</label>
      <div class="row">
        <button id="t-up" ${idx === 0 ? 'disabled' : ''}>Move up</button>
        <button id="t-down" ${idx === this.show.tracks.length - 1 ? 'disabled' : ''}>Move down</button>
        <button id="t-del" class="danger">Delete track</button>
      </div>`;
    const edit = (f: () => void) => { f(); this.changed(); this.renderInspector(this.timeline.selection); this.timeline.draw(); };
    $<HTMLInputElement>('[data-all]', box).onchange = () => edit(() => { t.targets = []; });
    box.querySelectorAll<HTMLInputElement>('[data-plant]').forEach(el => el.onchange = () => edit(() => {
      const id = el.dataset.plant!;
      t.targets = el.checked ? [...t.targets, id] : t.targets.filter(x => x !== id);
    }));
    box.querySelectorAll<HTMLInputElement>('[name=tog]').forEach(el => el.onchange = () => edit(() => { t.together = el.value === '1'; }));
    $<HTMLInputElement>('#t-mute', box).onchange = e => edit(() => { t.muted = (e.target as HTMLInputElement).checked; });
    const move = (dir: number) => edit(() => {
      const arr = this.show.tracks;
      [arr[idx], arr[idx + dir]] = [arr[idx + dir], arr[idx]];
    });
    $('#t-up', box).onclick = () => move(-1);
    $('#t-down', box).onclick = () => move(1);
    $('#t-del', box).onclick = () => {
      if (t.clips.length && !confirm(`Delete this track and its ${t.clips.length} clips?`)) return;
      this.show.tracks.splice(idx, 1);
      this.changed();
      this.timeline.select(null);
    };
  }

  private settingsInspector(box: HTMLElement) {
    const s = this.show;
    box.innerHTML = `
      <label class="field">Name <input id="s-name" type="text" value="${esc(s.name)}"></label>
      <label class="field">Music <span class="hint">${esc(s.audioName ?? 'None')}</span></label>
      <input id="s-file" type="file" accept="audio/*,.mp3,.m4a,.wav,.aiff" hidden>
      <div class="row"><button id="s-choose">${s.audioFile ? 'Replace music…' : 'Choose music…'}</button></div>
      ${s.audioFile ? '' : `<label class="field">Length (s) <input id="s-len" type="number" min="5" step="5" value="${Math.round(s.duration)}"></label>`}
      <h2>Beat grid</h2>
      <div class="row"><label class="field">Tempo (BPM) <input id="s-bpm" type="number" min="0" step="0.1" value="${s.bpm ?? ''}"></label>
      <label class="field">First beat (s) <input id="s-off" type="number" step="0.01" value="${s.beatOffset.toFixed(2)}"></label></div>
      <div class="row"><button id="s-half">Half</button><button id="s-double">Double</button><button id="s-detect" ${this.analysedBpm?.bpm ? '' : 'disabled'}>Detect</button><button id="s-here">Beat at playhead</button></div>
      <label class="slider">Lights delay: <span id="s-latv">${Math.round(s.latencyMs)}</span> ms <input id="s-lat" type="range" min="-500" max="500" step="10" value="${s.latencyMs}"></label>
      <p class="hint">Lights delay is used when the show plays on the real lights from the app.</p>
      <label class="slider">Music volume: <span id="s-volv">${Math.round(s.volume ?? 100)}</span>% <input id="s-vol" type="range" min="0" max="200" step="5" value="${Math.round(s.volume ?? 100)}"></label>
      <p class="hint">For this show's song on every speaker (Home Assistant and the controllers'), and here. Over 100% boosts a quiet song
        (a limiter keeps it from distorting).</p>
      <h2>Lyrics</h2>
      <div class="row lyr-find"><input id="s-lq" placeholder="Artist and song title" value="${esc(s.audioName ? s.audioName.replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ') : s.name)}">
        <button id="s-lfind">Find lyrics</button></div>
      <div id="s-lres"></div>
      <label class="field">Lyrics <textarea id="s-lyr" rows="6" spellcheck="false" placeholder="[00:12.30] A line with its time&#10;or plain lines, one per sung line">${esc(s.lyrics ?? '')}</textarea></label>
      <label class="field">Lyrics timing (s, + later) <input id="s-loff" type="number" step="0.05" value="${s.lyricsOffset ?? 0}"></label>
      <p class="hint">For Face clips' mouths (Fill from the lyrics). Lyrics with line times ([00:12.30] …, from lrclib.net or a .lrc
        file) are followed line by line; plain lines are shared out over the singing in order. If the mouth is early or late
        on a whole song, move the lyrics with the timing.</p>
      <h2>Trim</h2>
      <div class="row"><label class="field">Start at (s) <input id="s-tstart" type="number" min="0" step="0.1" value="${s.trimStart != null ? s.trimStart.toFixed(1) : ''}" placeholder="0"></label>
      <label class="field">End at (s) <input id="s-tend" type="number" min="0" step="0.1" value="${s.trimEnd != null ? s.trimEnd.toFixed(1) : ''}" placeholder="${s.duration.toFixed(1)}"></label></div>
      <div class="row"><button id="s-tstart-here">Start at playhead</button><button id="s-tend-here">End at playhead</button><button id="s-tclear" class="secondary">No trim</button></div>
      <p class="hint">Only this part plays (on the lights and the speakers); you can also drag the green and red markers on the ruler.
        Empty: from the start / to the end. Clips outside it stay, just not played.</p>
      <h2>Playing</h2>
      <label class="check"><input id="s-stream" type="checkbox" ${s.stream ? 'checked' : ''}> Stream every frame from the server</label>
      <p class="hint">When the server plays it (schedules, Home Assistant), it draws every frame itself and streams it to the
        controllers, like “On the lights”, instead of loading the show onto them. No limit on the show's size and the same
        on every controller's firmware, but it needs the server running and a steady WiFi for the whole show. Videos play
        either way.</p>`;
    const edit = (f: () => void, re = false) => { f(); this.changed(); this.timeline.draw(); if (re) this.renderInspector(this.timeline.selection); };
    $<HTMLInputElement>('#s-name', box).onchange = e => edit(() => { s.name = (e.target as HTMLInputElement).value || 'Show'; });
    const file = $<HTMLInputElement>('#s-file', box);
    $('#s-choose', box).onclick = () => file.click();
    file.onchange = () => { if (file.files?.[0]) this.uploadMusic(file.files[0]); };
    const len = box.querySelector<HTMLInputElement>('#s-len');
    if (len) len.onchange = () => edit(() => { s.duration = Math.max(5, Number(len.value)); });
    $<HTMLInputElement>('#s-bpm', box).onchange = e => edit(() => { const v = Number((e.target as HTMLInputElement).value); s.bpm = v > 0 ? v : null; });
    $<HTMLInputElement>('#s-off', box).onchange = e => edit(() => { s.beatOffset = Number((e.target as HTMLInputElement).value) || 0; });
    $('#s-half', box).onclick = () => edit(() => { if (s.bpm) s.bpm /= 2; }, true);
    $('#s-double', box).onclick = () => edit(() => { if (s.bpm) s.bpm *= 2; }, true);
    $('#s-detect', box).onclick = () => edit(() => { if (this.analysedBpm?.bpm) { s.bpm = this.analysedBpm.bpm; s.beatOffset = this.analysedBpm.offset; } }, true);
    $('#s-here', box).onclick = () => edit(() => {
      const t = this.timeline.position;
      s.beatOffset = s.bpm ? t % (60 / s.bpm) : t;
    }, true);
    const vol = $<HTMLInputElement>('#s-vol', box);
    vol.oninput = () => { $('#s-volv', box).textContent = vol.value; this.music.volume = Number(vol.value) / 100; };
    vol.onchange = () => edit(() => { const v = Number(vol.value); s.volume = v === 100 ? null : v; });
    // ---- lyrics ----
    const lyr = $<HTMLTextAreaElement>('#s-lyr', box);
    lyr.onchange = () => edit(() => { s.lyrics = lyr.value.trim() ? lyr.value : null; });
    $<HTMLInputElement>('#s-loff', box).onchange = e => edit(() => { const v = Number((e.target as HTMLInputElement).value); s.lyricsOffset = v || null; });
    const lres = $('#s-lres', box);
    $('#s-lfind', box).onclick = async () => {
      const q = $<HTMLInputElement>('#s-lq', box).value.trim();
      if (!q) return;
      lres.innerHTML = '<p class="hint">Looking…</p>';
      try {
        const r = await fetch(`/api/lyrics/search?q=${encodeURIComponent(q)}`, { credentials: 'same-origin' });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error ?? `HTTP ${r.status}`);
        const list = j as { title: string; artist: string; duration: number | null; synced: boolean; lyrics: string }[];
        if (!list.length) { lres.innerHTML = '<p class="hint">Nothing found. Try fewer words, or paste the lyrics below.</p>'; return; }
        const mmss = (d: number | null) => (d ? `${Math.floor(d / 60)}:${String(Math.round(d % 60)).padStart(2, '0')}` : '');
        lres.innerHTML = list.map((x, i) => `<div class="lyr-res"><span><b>${esc(x.title)}</b> · ${esc(x.artist)}${x.duration ? ` · ${mmss(x.duration)}` : ''}
          <span class="sub">${x.synced ? 'with line times' : 'plain'}</span></span><button data-luse="${i}">Use</button></div>`).join('')
          + `<p class="hint">Pick the one as long as your song (${mmss(s.duration)}) with line times if there is one.</p>`;
        lres.querySelectorAll<HTMLButtonElement>('[data-luse]').forEach(b => b.onclick = () => {
          const x = list[Number(b.dataset.luse)];
          if (s.lyrics && s.lyrics !== x.lyrics && !confirm('Replace the lyrics you have?')) return;
          edit(() => { s.lyrics = x.lyrics; }, true);
        });
      } catch (err) { lres.innerHTML = `<p class="hint warn-text">${esc((err as Error).message)}</p>`; }
    };
    const trim = (k: 'trimStart' | 'trimEnd', v: number | null) => edit(() => {
      s[k] = v == null || !Number.isFinite(v) ? null : Math.min(Math.max(0, Math.round(v * 20) / 20), s.duration);
      if (s.trimStart != null && s.trimEnd != null && s.trimEnd - s.trimStart < 0.5) s[k === 'trimStart' ? 'trimEnd' : 'trimStart'] = null;
      if (s.trimStart === 0) s.trimStart = null;
      if (s.trimEnd != null && s.trimEnd >= s.duration) s.trimEnd = null;
    }, true);
    $<HTMLInputElement>('#s-tstart', box).onchange = e => { const v = (e.target as HTMLInputElement).value; trim('trimStart', v === '' ? null : Number(v)); };
    $<HTMLInputElement>('#s-tend', box).onchange = e => { const v = (e.target as HTMLInputElement).value; trim('trimEnd', v === '' ? null : Number(v)); };
    $('#s-tstart-here', box).onclick = () => trim('trimStart', this.timeline.position);
    $('#s-tend-here', box).onclick = () => trim('trimEnd', this.timeline.position);
    $('#s-tclear', box).onclick = () => edit(() => { s.trimStart = null; s.trimEnd = null; }, true);
    $<HTMLInputElement>('#s-stream', box).onchange = e => edit(() => { s.stream = (e.target as HTMLInputElement).checked; });
    const lat = $<HTMLInputElement>('#s-lat', box);
    lat.oninput = () => { $('#s-latv', box).textContent = lat.value; };
    lat.onchange = () => edit(() => { s.latencyMs = Number(lat.value); });
  }
}

/** List of shows in the sidebar, with New / Delete. */
export function renderShowList(box: HTMLElement, data: AppData, open: (id: string) => void, save: () => void) {
  const shows = data.shows as Show[];
  box.innerHTML = `<div class="show-list">${shows.map(s => {
    const clips = s.tracks.reduce((n, t) => n + t.clips.length, 0);
    return `<div class="show-item" data-id="${s.id}"><div><b>${esc(s.name)}</b><br><small>${esc(s.audioName ?? 'No music')} · ${clips} clip${clips === 1 ? '' : 's'}${s.bpm ? ` · ${Math.round(s.bpm)} BPM` : ''}</small></div>
      <button data-del="${s.id}" class="secondary" title="Delete show">✕</button></div>`;
  }).join('')}</div><button id="new-show">+ New show</button>
  <p class="hint">Shows made here appear in the app (and the other way round). Play them on the real lights from the app.</p>`;
  box.querySelectorAll<HTMLElement>('.show-item').forEach(el => el.onclick = e => {
    if ((e.target as HTMLElement).dataset.del) return;
    open(el.dataset.id!);
  });
  box.querySelectorAll<HTMLButtonElement>('[data-del]').forEach(b => b.onclick = () => {
    const s = shows.find(x => x.id === b.dataset.del);
    if (!s || !confirm(`Delete the show "${s.name}"?`)) return;
    data.shows = shows.filter(x => x !== s);
    save();
    renderShowList(box, data, open, save);
  });
  $('#new-show', box).onclick = () => {
    const s = normaliseShow({ id: uuid(), name: `Show ${shows.length + 1}`, tracks: [newTrack()] });
    data.shows = [...shows, s];
    save();
    open(s.id);
  };
}

