// Music for shows the server plays (schedules, and shows started from Home Assistant or the API) on a
// Home Assistant media player: Sonos, Google/Nest, AirPlay, anything HA can play a URL on.
//
// The speaker fetches the song from this server by a link that works without the password
// (/music/<signature>/<file>, signed with a key that never leaves the server). Speakers take an
// unpredictable 0.5–3 s to start, so the lights are lined up with where the speaker says it is
// (media_position at media_position_updated_at), not with when it was asked to play.
//
// As an add-on, Home Assistant's API is reached through the Supervisor (SUPERVISOR_TOKEN); in Docker,
// with the URL and a long-lived access token from the Settings tab.
import crypto from 'crypto';
import type { Settings } from './settings.js';

export interface Player { entity: string; name: string; state: string }

interface HaState { entity_id: string; state: string; attributes: Record<string, unknown>; last_updated?: string }

export class Speakers {
  constructor(private settings: Settings) {}

  /** Running as a Home Assistant add-on with API access. */
  get addon() { return !!process.env.SUPERVISOR_TOKEN; }

  private api(): { base: string; token: string } | null {
    if (this.addon) return { base: 'http://supervisor/core', token: process.env.SUPERVISOR_TOKEN! };
    const m = this.settings.get().music;
    if (!m.haUrl || !m.token) return null;
    return { base: m.haUrl.replace(/\/+$/, ''), token: m.token };
  }

  /** On, with a speaker picked and Home Assistant reachable in principle. */
  get enabled() { const m = this.settings.get().music; return m.enabled && !!m.entity && !!this.api(); }

  private async call<T>(method: string, path: string, body?: unknown, ms = 5000): Promise<T> {
    const a = this.api();
    if (!a) throw new Error('Home Assistant isn\'t set up (Settings → Music on speakers)');
    const r = await fetch(`${a.base}/api${path}`, {
      method, signal: AbortSignal.timeout(ms),
      headers: { Authorization: `Bearer ${a.token}`, 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (r.status === 401) throw new Error('Home Assistant refused the access token');
    if (!r.ok) throw new Error(`Home Assistant: HTTP ${r.status} ${(await r.text().catch(() => '')).slice(0, 200)}`);
    return await r.json() as T;
  }

  /** Every media player Home Assistant knows. */
  async players(): Promise<Player[]> {
    const all = await this.call<HaState[]>('GET', '/states');
    return all.filter(s => s.entity_id.startsWith('media_player.'))
      .map(s => ({ entity: s.entity_id, name: String(s.attributes.friendly_name ?? s.entity_id), state: s.state }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  private key(): string {
    return this.settings.get().music.key;
  }
  /** The signature in a song's link (so the link works without the password, for that file only). */
  sign(file: string) { return crypto.createHmac('sha256', this.key()).update(file).digest('hex').slice(0, 24); }
  verify(sig: string, file: string) {
    const want = Buffer.from(this.sign(file)), got = Buffer.from(String(sig));
    return want.length === got.length && crypto.timingSafeEqual(want, got);
  }

  /** The address the speaker downloads the song from. */
  link(file: string): string {
    const base = this.settings.get().build.serverUrl.replace(/\/+$/, '');
    if (!base) throw new Error('set this server\'s address (Settings → Firmware builds) so the speaker can fetch the music');
    return `${base}/music/${this.sign(file)}/${encodeURIComponent(file)}`;
  }

  /** The address a controller's own speaker fetches the song from, as PCM (pcm.ts); it adds ?from=<sample>. */
  pcmLink(file: string, gain = 1): string {
    const base = this.settings.get().build.serverUrl.replace(/\/+$/, '');
    if (!base) throw new Error('set this server\'s address (Settings → Firmware builds) so the controllers\' speakers can fetch the music');
    return `${base}/pcm/${this.sign(file)}/${encodeURIComponent(file)}${gain !== 1 ? `?g=${Math.round(gain * 100)}` : ''}`;
  }

  /**
   * Starts the song on the speaker and waits until it is playing. Returns the server-clock time (ms) of
   * the song's 0:00 as the speaker plays it (with what zero() needs to check it again later), or throws.
   */
  async play(file: string, trim?: { start: number; end: number } | null, gain = 1): Promise<{ zero: number; url: string; asked: number }> {
    const m = this.settings.get().music;
    // A trimmed show, or one with its own volume: the speaker gets that part of the song at that volume
    // (made by the server, see Pcm.trimmed).
    const q = [trim ? `from=${trim.start.toFixed(2)}&to=${trim.end.toFixed(2)}` : '', gain !== 1 ? `g=${Math.round(gain * 100)}` : ''].filter(Boolean).join('&');
    const url = this.link(file) + (q ? `?${q}` : '');
    if (m.volume >= 0) await this.call('POST', '/services/media_player/volume_set', { entity_id: m.entity, volume_level: Math.min(m.volume, 100) / 100 }).catch(() => {});
    // Play it once: a speaker left on repeat (e.g. by an earlier cast) would loop the song after the lights stop.
    await this.call('POST', '/services/media_player/repeat_set', { entity_id: m.entity, repeat: 'off' }, 4000).catch(() => {});
    const asked = Date.now();
    await this.call('POST', '/services/media_player/play_media', { entity_id: m.entity, media_content_id: url, media_content_type: 'music' }, 10000);
    // Wait for it to say it's playing (up to 12 s), then read where it is.
    for (let i = 0; Date.now() - asked < 12000; i++) {
      await new Promise(r => setTimeout(r, i < 20 ? 100 : 250));
      const zero = await this.zero(url, asked).catch(() => null);
      if (zero != null) return { zero, url, asked };
    }
    throw new Error(`${m.entity} didn't start playing`);
  }

  /**
   * The server-clock time of the song's 0:00, from the speaker's reported position, or null if it isn't
   * playing our song (yet). `asked` = when play was requested (the song can't have started before it).
   */
  async zero(url: string, asked: number): Promise<number | null> {
    const m = this.settings.get().music;
    const seen = Date.now();
    const s = await this.call<HaState>('GET', `/states/${encodeURIComponent(m.entity)}`, undefined, 2000);
    if (s.state !== 'playing') return null;
    const id = s.attributes.media_content_id;
    if (typeof id === 'string' && id.includes('/music/') && !id.includes(this.sign(decodeURIComponent(url.split('/').pop()!.split('?')[0])))) return null;   // our previous song
    const pos = Number(s.attributes.media_position);
    const at = Date.parse(String(s.attributes.media_position_updated_at ?? ''));
    if (!Number.isFinite(pos) || !Number.isFinite(at)) return Math.max(seen - 100, asked);   // no position: from when we saw it
    const zero = at - pos * 1000;
    if (zero < asked - 500) return null;                   // a position from before we asked: still the old song
    if (zero > seen + 1000) return Math.max(seen - 100, asked);   // its clock is far from ours
    return Math.max(zero, asked);
  }

  /** This speaker's lights delay (ms, + = lights later). */
  get delayMs() { return this.settings.get().music.delayMs || 0; }

  async stop() {
    const m = this.settings.get().music;
    if (!m.entity || !this.api()) return;
    // Repeat off and the queue emptied too, so a player with a queue (e.g. Music Assistant) can't start
    // the song again after it stops. Players without these just refuse them.
    await this.call('POST', '/services/media_player/repeat_set', { entity_id: m.entity, repeat: 'off' }, 4000).catch(() => {});
    await this.call('POST', '/services/media_player/media_stop', { entity_id: m.entity }).catch(e => console.error('speaker stop:', e.message));
    await this.call('POST', '/services/media_player/clear_playlist', { entity_id: m.entity }, 4000).catch(() => {});
  }
}
