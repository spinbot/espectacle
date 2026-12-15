// A show clip's brightness curve (show editor inspector): presets, whole clip or every cycle, and a
// small graph to drag points on (click to add one, double-click to remove it).
import { CURVE_PRESETS, CURVE_MAX_POINTS, clipCycle, curveLevel, tidyCurve, type ShowClip } from '../../shared/show.js';

const H = 110, PAD = 8, HIT = 10;

export function curveEditor(box: HTMLElement, c: ShowClip, bpm: number | null | undefined,
                            edit: (f: () => void, redraw?: boolean) => void) {
  const cycle = clipCycle(c, bpm);
  const cycleName = c.beats != null && bpm ? (c.beats === 1 ? '1 beat' : c.beats === 0.5 ? '½ beat' : `${c.beats} beats`) : `${+cycle.toFixed(2)} s`;
  const cur = c.curve;
  box.innerHTML = `<h2>Brightness curve</h2>
    <div class="curve-presets">
      <button data-cp="" class="${cur ? '' : 'active'}">Steady</button>
      ${CURVE_PRESETS.map(p => `<button data-cp="${p.id}" class="${cur?.preset === p.id ? 'active' : ''}">${p.name}</button>`).join('')}
      ${cur ? `<button data-custom disabled class="${CURVE_PRESETS.some(p => p.id === cur.preset) ? '' : 'active'}" title="Drag the points on the graph">Custom</button>` : ''}
    </div>
    ${cur ? `<div class="curve-span">
        <label class="check"><input type="radio" name="cspan" value="clip" ${cur.span === 'cycle' ? '' : 'checked'}> Over the whole effect</label>
        <label class="check"><input type="radio" name="cspan" value="cycle" ${cur.span === 'cycle' ? 'checked' : ''}> Every cycle (${cycleName})</label>
      </div>
      <canvas class="curve-graph" height="${H}"></canvas>
      <p class="hint">Drag the points. Click to add one (up to ${CURVE_MAX_POINTS}), double-click one to remove it.
        Needs the updated controller firmware ("curves"); older firmware plays it steady.</p>` : ''}`;

  box.querySelectorAll<HTMLButtonElement>('[data-cp]').forEach(b => b.onclick = () => edit(() => {
    const p = CURVE_PRESETS.find(x => x.id === b.dataset.cp);
    c.curve = p ? { preset: p.id, span: c.curve?.span ?? 'clip', points: p.points.map(x => [...x] as [number, number]) } : null;
  }, true));
  box.querySelectorAll<HTMLInputElement>('input[name=cspan]').forEach(r => r.onchange = () => edit(() => {
    if (c.curve) c.curve.span = r.value === 'cycle' ? 'cycle' : 'clip';
  }));

  const canvas = box.querySelector<HTMLCanvasElement>('canvas');
  if (!canvas || !c.curve) return;
  const g = canvas.getContext('2d')!;
  const pts = () => c.curve!.points;
  // Drawn at the canvas's size inside its border (clientWidth/clientHeight).
  const ch = () => canvas.clientHeight || H;
  const size = () => {
    const w = Math.max(120, canvas.clientWidth || 260), h = ch(), dpr = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    return w;
  };
  const X = (u: number, w: number) => PAD + u * (w - 2 * PAD);
  const Y = (l: number) => PAD + (1 - l) * (ch() - 2 * PAD);
  let hot = -1;

  const draw = () => {
    const w = size(), H = ch();
    g.clearRect(0, 0, w, H);
    g.fillStyle = '#0b1220';
    g.fillRect(0, 0, w, H);
    g.strokeStyle = '#1f2937';
    g.lineWidth = 1;
    for (const f of [0, 0.25, 0.5, 0.75, 1]) {
      g.beginPath(); g.moveTo(X(f, w), PAD); g.lineTo(X(f, w), H - PAD); g.stroke();
      g.beginPath(); g.moveTo(PAD, Y(f)); g.lineTo(w - PAD, Y(f)); g.stroke();
    }
    const p = pts();
    g.beginPath();
    g.moveTo(X(0, w), Y(0));
    for (let i = 0; i <= 100; i++) g.lineTo(X(i / 100, w), Y(curveLevel(p, i / 100)));
    g.lineTo(X(1, w), Y(0));
    g.closePath();
    g.fillStyle = 'rgba(34,197,94,0.18)';
    g.fill();
    g.beginPath();
    for (let i = 0; i <= 100; i++) {
      const x = X(i / 100, w), y = Y(curveLevel(p, i / 100));
      if (i) g.lineTo(x, y); else g.moveTo(x, y);
    }
    g.strokeStyle = '#22c55e';
    g.lineWidth = 2;
    g.stroke();
    p.forEach(([u, l], i) => {
      g.beginPath();
      g.arc(X(u, w), Y(l), i === hot ? 6 : 4.5, 0, Math.PI * 2);
      g.fillStyle = i === hot ? '#fff' : '#22c55e';
      g.fill();
      g.strokeStyle = '#0b1220';
      g.lineWidth = 1.5;
      g.stroke();
    });
  };

  const at = (e: PointerEvent | MouseEvent) => {
    const r = canvas.getBoundingClientRect(), w = canvas.clientWidth;
    const x = e.clientX - r.left - canvas.clientLeft, y = e.clientY - r.top - canvas.clientTop;
    const u = Math.min(1, Math.max(0, (x - PAD) / (w - 2 * PAD)));
    const l = Math.min(1, Math.max(0, 1 - (y - PAD) / (ch() - 2 * PAD)));
    const near = pts().findIndex(([pu, pl]) => Math.hypot(X(pu, w) - x, Y(pl) - y) <= HIT);
    return { u, l, near };
  };
  const custom = () => { c.curve = { ...tidyCurve(c.curve!), preset: 'custom' }; };
  const markCustom = () => {
    box.querySelectorAll<HTMLButtonElement>('[data-cp]').forEach(b => b.classList.remove('active'));
    box.querySelector('[data-custom]')?.classList.add('active');
  };

  let drag = -1;
  canvas.onpointerdown = e => {
    const h = at(e);
    if (h.near >= 0) drag = h.near;
    else if (pts().length < CURVE_MAX_POINTS) {
      edit(() => {
        const p = pts();
        const k = p.findIndex(([u]) => u > h.u);
        p.splice(k < 0 ? p.length : k, 0, [h.u, h.l]);
        custom();
        drag = pts().findIndex(([u, l]) => u === h.u && l === h.l);
      });
      markCustom();
    }
    if (drag >= 0) canvas.setPointerCapture(e.pointerId);
    hot = drag;
    draw();
  };
  canvas.onpointermove = e => {
    const h = at(e);
    if (drag < 0) {
      const was = hot;
      hot = h.near;
      canvas.style.cursor = h.near >= 0 ? 'grab' : 'crosshair';
      if (was !== hot) draw();
      return;
    }
    edit(() => {
      const p = pts(), last = p.length - 1;
      // The ends stay at the start and end; the others stay between their neighbours.
      const u = drag === 0 ? 0 : drag === last ? 1 : Math.min(p[drag + 1][0], Math.max(p[drag - 1][0], h.u));
      p[drag] = [u, h.l];
      c.curve!.preset = 'custom';
    });
    markCustom();
    draw();
  };
  canvas.onpointerup = canvas.onpointercancel = () => { drag = -1; };
  canvas.ondblclick = e => {
    const h = at(e), p = pts();
    if (h.near <= 0 || h.near >= p.length - 1) return;     // not the ends
    edit(() => { p.splice(h.near, 1); custom(); });
    hot = -1;
    markCustom();
    draw();
  };
  requestAnimationFrame(draw);
  window.addEventListener('resize', draw, { once: true });
}
