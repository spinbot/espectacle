// Moving props with the mouse or a finger in the 3D view (the Move props button). Drag a prop by its LEDs or
// its ring across the ground; Shift-drag lifts or lowers it; Alt-drag turns it; on a touch screen a second
// finger twists it. Saved when you let go (the controllers get the new positions a moment later); ⌘/Ctrl+Z
// or Undo puts it back.
import * as THREE from 'three';
import type { AppData, Plant } from '../../shared/project.js';
import type { Layout } from '../../shared/layout.js';
import type { YardView } from './yard.js';

export interface MoverHost {
  view: YardView;
  data(): AppData;
  layout(): Layout;
  /** Positions changed while dragging: redraw (no save yet). */
  moved(): void;
  /** A move finished (or was undone): save, and refresh the Props tab. */
  done(): void;
  /** Turning move mode on stops fine-tuning LEDs (they share the view's clicks). */
  started(): void;
}

type Pose = { id: string; x: number; y: number; z: number; rotation: number };
type Mode = 'ground' | 'height' | 'turn' | 'twist';

/** Rounded to `step` (0.01 m or 1°) without floating-point leftovers (3.03, not 3.0300000000000002). */
const round = (v: number, step: number) => Number((Math.round(v / step) * step).toFixed(step < 1 ? 2 : 0));
const norm = (deg: number) => { let d = ((deg + 180) % 360 + 360) % 360 - 180; if (d === -180) d = 180; return d; };
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const touch = () => matchMedia('(pointer: coarse)').matches;

export class PropMover {
  active = false;
  private undo: Pose[] = [];
  private drag: { p: Plant; start: Pose; mode: Mode; grab: THREE.Vector3; off: THREE.Vector3; x0: number; rot0: number; twist0: number } | null = null;
  private last: Plant | null = null;          // the prop moved last (marked with a ring)
  private frame = 0;

  constructor(private host: MoverHost, private button: HTMLButtonElement, private hint: HTMLElement) {
    button.onclick = () => this.set(!this.active);
    const view = host.view;
    view.onDragStart = e => this.start(e);
    view.onDragMove = (e, pointers) => this.move(e, pointers);
    view.onDragEnd = () => this.end();
    // Hovering over a prop shows it can be picked up.
    const canvas = view.renderer.domElement;
    canvas.addEventListener('pointermove', e => {
      if (!this.active || this.drag || e.buttons) return;
      canvas.style.cursor = this.pick(e.clientX, e.clientY) ? 'grab' : '';
    });
    window.addEventListener('keydown', e => {
      if (!this.active || !(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'z' || e.shiftKey) return;
      if ((e.target as HTMLElement | null)?.closest?.('input, textarea, select')) return;
      e.preventDefault();
      this.undoLast();
    });
  }

  /** The project was replaced (changed elsewhere): forget the prop being moved (undo goes by id). */
  reset() {
    this.drag = null;
    this.last = null;
    this.mark();
    this.showHint();
  }

  set(on: boolean) {
    if (on === this.active) return;
    this.active = on;
    this.button.classList.toggle('active', on);
    this.button.setAttribute('aria-pressed', String(on));
    if (on) this.host.started();
    else { this.host.view.setMarker(null, 1); this.host.view.renderer.domElement.style.cursor = ''; this.last = null; }
    this.showHint();
  }

  /** The prop under the pointer: one of its LEDs, or inside its ring on the ground. */
  private pick(x: number, y: number): Plant | null {
    const data = this.host.data(), layout = this.host.layout(), view = this.host.view;
    const i = view.nearest(layout.placed.map(p => p.yard), x, y, 18);
    if (i >= 0) return data.plants.find(p => p.id === layout.placed[i].plantID) ?? null;
    let best: Plant | null = null, bestD = Infinity;
    for (const p of data.plants) {
      if (!p.map) continue;                      // nothing to show where it is
      const g = view.groundAt(x, y, p.y);
      if (!g) continue;
      const d = Math.hypot(g.x - p.x, g.z - p.z);
      if (d <= Math.max(p.map.radius, 0.25) + 0.1 && d < bestD) { best = p; bestD = d; }
    }
    return best;
  }

  private start(e: PointerEvent): boolean {
    if (!this.active || (e.pointerType === 'mouse' && e.button !== 0)) return false;
    const p = this.pick(e.clientX, e.clientY);
    if (!p) return false;                        // empty space: turn the view as usual
    this.drag = { p, start: { id: p.id, x: p.x, y: p.y, z: p.z, rotation: p.rotation }, mode: 'ground',
      grab: new THREE.Vector3(), off: new THREE.Vector3(), x0: 0, rot0: 0, twist0: 0 };
    this.regrab(this.modeOf(e), e.clientX, e.clientY);
    this.host.view.renderer.domElement.style.cursor = 'grabbing';
    this.last = p;
    this.mark();
    this.showHint();
    return true;
  }

  private modeOf(e: PointerEvent): Mode { return e.altKey ? 'turn' : e.shiftKey ? 'height' : 'ground'; }

  /** Starts a kind of movement from where the pointer is now (so switching keys mid-drag doesn't jump). */
  private regrab(mode: Mode, x: number, y: number, twist = 0) {
    const d = this.drag!, p = d.p, view = this.host.view;
    d.mode = mode;
    d.x0 = x;
    d.rot0 = p.rotation;
    d.twist0 = twist;
    const at = new THREE.Vector3(p.x, p.y, p.z);
    const hit = mode === 'height' ? view.uprightAt(x, y, at) : view.groundAt(x, y, p.y);
    d.grab.copy(hit ?? at);
    d.off.copy(at).sub(d.grab);
  }

  private move(e: PointerEvent, pointers: Map<number, { x: number; y: number }>) {
    const d = this.drag;
    if (!d) return;
    const p = d.p, view = this.host.view;
    const pts = [...pointers.values()];
    if (pts.length >= 2) {                       // two fingers: twist to turn
      const a = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x) * 180 / Math.PI;
      if (d.mode !== 'twist') this.regrab('twist', e.clientX, e.clientY, a);
      p.rotation = norm(round(d.rot0 - (a - d.twist0), 1));
    } else {
      const mode = this.modeOf(e);
      if (mode !== d.mode) this.regrab(mode, e.clientX, e.clientY);
      if (mode === 'turn') {
        p.rotation = norm(round(d.rot0 - (e.clientX - d.x0) * 0.5, 1));
      } else if (mode === 'height') {
        const hit = view.uprightAt(e.clientX, e.clientY, new THREE.Vector3(p.x, p.y, p.z));
        if (hit) p.y = round(Math.max(-2, hit.y + d.off.y), 0.01);
      } else {
        const hit = view.groundAt(e.clientX, e.clientY, p.y);
        if (hit) { p.x = round(hit.x + d.off.x, 0.01); p.z = round(hit.z + d.off.z, 0.01); }
      }
    }
    if (!this.frame) this.frame = requestAnimationFrame(() => { this.frame = 0; this.host.moved(); this.mark(); this.showHint(); });
  }

  private end() {
    const d = this.drag;
    if (!d) return;
    this.drag = null;
    this.host.view.renderer.domElement.style.cursor = 'grab';
    const p = d.p, s = d.start;
    if (p.x !== s.x || p.y !== s.y || p.z !== s.z || p.rotation !== s.rotation) {
      this.undo.push(s);
      if (this.undo.length > 50) this.undo.shift();
      this.host.done();
    }
    this.mark();
    this.showHint();
  }

  private undoLast() {
    const s = this.undo.pop();
    if (!s) return;
    const p = this.host.data().plants.find(x => x.id === s.id);
    if (p) { p.x = s.x; p.y = s.y; p.z = s.z; p.rotation = s.rotation; this.last = p; }
    this.host.moved();
    this.host.done();
    this.mark();
    this.showHint();
  }

  /** A cyan ring where the prop moved last stands. */
  private mark() {
    const p = this.last;
    this.host.view.setMarker(p && this.active ? [p.x, p.y, p.z] : null, 1);
  }

  private showHint() {
    const h = this.hint;
    h.hidden = !this.active;
    if (!this.active) return;
    const p = this.drag?.p ?? this.last;
    const where = p ? `<b>${esc(p.name)}</b>: X ${p.x.toFixed(2)}, Y ${p.y.toFixed(2)}, Z ${p.z.toFixed(2)} m, turned ${p.rotation.toFixed(0)}°` : '';
    const how = touch()
      ? 'Drag a prop by its lights or its ring; put a second finger down to turn it.'
      : 'Drag a prop by its lights or its ring. <b>Shift</b>-drag: up and down · <b>Alt</b>-drag: turn · <b>⌘/Ctrl+Z</b>: undo. Drag empty space to look around.';
    h.innerHTML = `<div>${where || how}</div>${where ? `<div class="sub">${how}</div>` : ''}
      <div class="row"><button data-undo class="secondary" ${this.undo.length ? '' : 'disabled'}>Undo</button><button data-done>Done</button></div>`;
    h.querySelector<HTMLButtonElement>('[data-undo]')!.onclick = () => this.undoLast();
    h.querySelector<HTMLButtonElement>('[data-done]')!.onclick = () => this.set(false);
  }
}
