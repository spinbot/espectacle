import type { AppData, LightState } from '../shared/project.js';
import { computeLayout, type Layout } from '../shared/layout.js';
import { dirVector, hasDirSetting } from '../shared/catalog.js';
import { FX_COUNTDOWN } from '../shared/online.js';
import { controllerText, countdownTargetSec, isTextFx, pictureBox } from '../shared/textfx.js';

const layouts = new WeakMap<AppData, Layout>();
/** The layout of a project (worked out once per saved version). */
export function layoutOf(data: AppData): Layout {
  let l = layouts.get(data);
  if (!l) layouts.set(data, l = computeLayout(data));
  return l;
}

/** Talks to the ESP32 controllers over their HTTP API (see firmware/src/main.cpp). */
export class Controllers {
  /** Latest /api/info reply per controller id (missing = not answering). */
  status = new Map<string, Record<string, unknown>>();
  private timer?: NodeJS.Timeout;

  constructor(private project: () => AppData, private timeZone: () => string = () => 'UTC') {}

  /** True when the controller draws Marquee, Countdown and messages itself (firmware 1.15+). */
  drawsText(id: string) { return !!this.status.get(id)?.textFx; }

  /**
   * A look as the controllers take it: its direction as a vector and, for text effects, the text, the
   * countdown's target and the picture's box over every LED in the yard (firmware 1.15+ draws the text
   * itself; older firmware ignores these and the server streams it).
   */
  stateBody(s: LightState & { dir?: number[] | null }): Record<string, unknown> {
    const body: Record<string, unknown> = { ...s, t: Date.now() };
    if (!('dir' in s)) body.dir = hasDirSetting(s.fx) && s.dirYaw != null && s.dirPitch != null ? dirVector(s.dirYaw, s.dirPitch) : null;
    delete body.text; delete body.target; delete body.box;
    if (isTextFx(s.fx)) {
      body.text = controllerText(s.text);
      if (s.fx === FX_COUNTDOWN) body.target = countdownTargetSec(s.target, Date.now(), this.timeZone()) * 1000;
      const box = pictureBox(layoutOf(this.project()), null, body.dir as number[] | null);
      if (box) body.box = box;
    }
    return body;
  }

  start(intervalMs = 5000) {
    const poll = () => this.poll().catch(() => {});
    poll();
    this.timer = setInterval(poll, intervalMs);
  }

  stop() { clearInterval(this.timer); }

  private async poll() {
    const list = this.project().controllers;
    await Promise.all(list.map(async c => {
      try {
        this.status.set(c.id, await request(c.host, 'GET', '/api/info') as Record<string, unknown>);
      } catch {
        this.status.delete(c.id);
      }
    }));
    for (const id of [...this.status.keys()]) if (!list.some(c => c.id === id)) this.status.delete(id);
  }

  /** Sends one look to every controller (like the app's Lights tab). */
  async setState(s: LightState) {
    const body = this.stateBody(s);
    const results = await Promise.allSettled(this.project().controllers.map(c => request(c.host, 'POST', '/api/state', body)));
    return results.map((r, i) => ({ id: this.project().controllers[i].id, ok: r.status === 'fulfilled', error: r.status === 'rejected' ? String(r.reason) : undefined }));
  }
}

export async function request(host: string, method: string, path: string, body?: unknown, timeoutMs = 3000): Promise<unknown> {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), timeoutMs);
  try {
    const res = await fetch(`http://${host}${path}`, {
      method, signal: ctl.signal,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: body !== undefined ? JSON.stringify(body) : method === 'POST' ? '{}' : undefined,
    });
    const text = await res.text();
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${text.slice(0, 200)}`);
    try { return JSON.parse(text); } catch { return text; }
  } finally {
    clearTimeout(t);
  }
}
