// "Create with AI": asks Claude (Anthropic's API, with the key from Settings) for a show plan for a song and
// expands it into show tracks (shared/aishow.ts). The key never leaves the server. Each show's last plan is
// kept (<data>/aiplans.json) so "change it" requests can build on it.
import { promises as fs } from 'fs';
import path from 'path';
import type { AppData } from '../shared/project.js';
import type { SongMap } from '../shared/songmap.js';
import { describeSong } from '../shared/songmap.js';
import { PLAN_TOOL, buildPrompt, expandPlan, type ShowPlan } from '../shared/aishow.js';
import type { ShowTrack } from '../shared/show.js';
import type { Settings } from './settings.js';

const API = (process.env.ANTHROPIC_BASE_URL ?? 'https://api.anthropic.com').replace(/\/$/, '') + '/v1';

export interface AiResult {
  tracks: ShowTrack[];
  plan: ShowPlan;
  notes: string;
  warnings: string[];
  model: string;
}

export class AiShows {
  private plans: Record<string, ShowPlan> = {};
  private model: string | null = null;      // the model picked from the account's list (when none is set)

  constructor(private dir: string, private settings: Settings) {}

  private get file() { return path.join(this.dir, 'aiplans.json'); }

  async init() {
    try { this.plans = JSON.parse(await fs.readFile(this.file, 'utf8')); } catch { /* none yet */ }
  }

  get configured() { return !!this.settings.get().ai.key; }

  private async call<T>(method: string, p: string, body?: unknown, timeoutMs = 240000): Promise<T> {
    const key = this.settings.get().ai.key;
    if (!key) throw new Error('Add your Anthropic API key in Settings → AI first.');
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), timeoutMs);
    try {
      const res = await fetch(API + p, {
        method, signal: ctl.signal,
        headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
      const text = await res.text();
      if (!res.ok) {
        let msg = text.slice(0, 300);
        try { msg = JSON.parse(text).error?.message ?? msg; } catch { /* as is */ }
        throw new Error(res.status === 401 ? 'Anthropic rejected the API key (Settings → AI).' : `Anthropic API: ${msg}`);
      }
      return JSON.parse(text) as T;
    } catch (e) {
      if ((e as Error).name === 'AbortError') throw new Error('Claude took too long to answer. Try again.');
      throw e;
    } finally {
      clearTimeout(t);
    }
  }

  /** The model to use: the one set in Settings, or the newest Sonnet on the account (else the newest model). */
  private async pickModel(): Promise<string> {
    const set = this.settings.get().ai.model.trim();
    if (set) return set;
    if (this.model) return this.model;
    const r = await this.call<{ data: { id: string }[] }>('GET', '/models?limit=100', undefined, 20000);
    const ids = (r.data ?? []).map(m => m.id);
    this.model = ids.find(id => id.includes('sonnet')) ?? ids[0];
    if (!this.model) throw new Error('No Claude models are available to this API key.');
    return this.model;
  }

  /**
   * A plan for `showId` from the song and the person's direction (or, with `note`, the last plan changed as
   * asked), expanded into tracks for the project as it is now.
   */
  async create(data: AppData, showId: string, song: SongMap, direction: string, note?: string): Promise<AiResult> {
    if (!this.configured) throw new Error('Add your Anthropic API key in Settings → AI first.');
    if (!song?.sections?.length || !Array.isArray(song.beats)) throw new Error('The song has no sections: load its music first.');
    const previous = note && this.plans[showId] ? { plan: this.plans[showId], note } : undefined;
    const { system, user } = buildPrompt(song, describeSong(song), data, direction, previous);
    const model = await this.pickModel();
    type Reply = { content: { type: string; name?: string; input?: unknown; text?: string }[]; stop_reason?: string };
    const ask = (forced: boolean) => this.call<Reply>('POST', '/messages', {
      model, max_tokens: 16000, system,
      tools: [PLAN_TOOL], tool_choice: forced ? { type: 'tool', name: PLAN_TOOL.name } : { type: 'auto' },
      messages: [{ role: 'user', content: user }],
    });
    let reply: Reply;
    try {
      reply = await ask(true);
    } catch (e) {
      // Some models can't be made to use a particular tool: let it choose (the instructions ask for make_show).
      if (!/tool_choice/i.test((e as Error).message)) throw e;
      reply = await ask(false);
    }
    const use = reply.content?.find(c => c.type === 'tool_use' && c.name === PLAN_TOOL.name);
    let plan = use?.input as ShowPlan | undefined;
    if (!plan) {
      // Answered in text instead: take the plan from the JSON in it, if there is one.
      const text = (reply.content ?? []).filter(c => c.type === 'text').map(c => c.text ?? '').join('\n');
      const a = text.indexOf('{'), b = text.lastIndexOf('}');
      try { if (a >= 0 && b > a) plan = JSON.parse(text.slice(a, b + 1)) as ShowPlan; } catch { /* not JSON */ }
    }
    if (!plan) throw new Error(reply.stop_reason === 'max_tokens' ? 'Claude\'s plan was too long. Try a simpler direction.' : 'Claude didn\'t return a plan. Try again.');
    if (!Array.isArray(plan.sections)) throw new Error('Claude\'s plan had no sections. Try again.');
    const { tracks, warnings } = expandPlan(plan, song, data);
    if (!tracks.length) throw new Error(`Claude's plan didn't produce any clips${warnings.length ? `: ${warnings.slice(0, 3).join('; ')}` : ''}.`);
    this.plans[showId] = plan;
    await fs.writeFile(this.file, JSON.stringify(this.plans)).catch(() => {});
    return { tracks, plan, notes: plan.notes ?? '', warnings, model };
  }

  /** Whether there's a plan to change for this show. */
  hasPlan(showId: string) { return !!this.plans[showId]; }
}
