// Shows' music for speakers on the controllers (an I2S amplifier such as the MAX98357A, firmware with
// "audio"): each song decoded once by ffmpeg to mono 16-bit PCM at 22050 Hz and kept in <data>/pcm, served
// from any sample on (GET /pcm/<sig>/<name>?from=<sample>, signed like the Home Assistant speaker's links).
import { spawn } from 'child_process';
import { createReadStream, existsSync, promises as fs } from 'fs';
import path from 'path';
import type { Response } from 'express';

export const PCM_RATE = 22050;

export class Pcm {
  private busy = new Map<string, Promise<string>>();

  constructor(private dir: string, private audioPath: (name: string) => string) {}

  /** The decoded file for a song (decoding it first if needed, or again after the song changed). */
  async ensure(name: string): Promise<string> {
    const src = this.audioPath(name);
    const out = path.join(this.dir, `${name}.${PCM_RATE}.s16`);
    const [a, b] = await Promise.all([fs.stat(src), fs.stat(out).catch(() => null)]);
    if (b && b.mtimeMs >= a.mtimeMs && b.size > 0) return out;
    let p = this.busy.get(out);
    if (!p) {
      p = this.decode(src, out).finally(() => this.busy.delete(out));
      this.busy.set(out, p);
    }
    return p;
  }

  private async decode(src: string, out: string): Promise<string> {
    await fs.mkdir(this.dir, { recursive: true });
    const tmp = `${out}.tmp`;
    await ffmpeg(['-v', 'error', '-y', '-i', src, '-vn', '-ac', '1', '-ar', String(PCM_RATE), '-f', 's16le', tmp]);
    await fs.rename(tmp, out);
    return out;
  }

  /** Part of a song (from–to seconds) as an MP3, cut once and kept, for a trimmed show on a Home Assistant speaker. */
  async trimmed(name: string, from: number, to: number): Promise<string> {
    const src = this.audioPath(name);
    const out = path.join(this.dir, `${name}.${from.toFixed(2)}-${to.toFixed(2)}.mp3`);
    const [a, b] = await Promise.all([fs.stat(src), fs.stat(out).catch(() => null)]);
    if (b && b.mtimeMs >= a.mtimeMs && b.size > 0) return out;
    let p = this.busy.get(out);
    if (!p) {
      p = (async () => {
        await fs.mkdir(this.dir, { recursive: true });
        const tmp = `${out}.tmp.mp3`;
        await ffmpeg(['-v', 'error', '-y', '-ss', from.toFixed(3), '-to', to.toFixed(3), '-i', src, '-vn', '-c:a', 'libmp3lame', '-q:a', '2', tmp]);
        await fs.rename(tmp, out);
        return out;
      })().finally(() => this.busy.delete(out));
      this.busy.set(out, p);
    }
    return p;
  }

  /** Sends the PCM from sample `from` on (with its length, so the controller knows when it has it all). */
  async send(name: string, from: number, res: Response) {
    const file = await this.ensure(name);
    if (!existsSync(file)) { res.status(404).end(); return; }
    const size = (await fs.stat(file)).size;
    const start = Math.min(size, Math.max(0, Math.floor(from)) * 2);
    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Length', String(size - start));
    res.setHeader('Cache-Control', 'no-store');
    if (start >= size) { res.end(); return; }
    createReadStream(file, { start }).pipe(res);
  }
}

function ffmpeg(args: string[]): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const p = spawn('ffmpeg', args, { stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d: Buffer) => { err += d.toString(); });
    p.on('error', e => reject(new Error(e.message.includes('ENOENT') ? 'ffmpeg isn\'t installed' : e.message)));
    p.on('close', code => code === 0 ? resolve() : reject(new Error(err.trim().split('\n').pop() || 'ffmpeg failed')));
  });
}
