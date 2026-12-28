// Pictures of the LED spot samples the apps upload (data/spot-samples/*.json, see POST /api/scan/spots):
// one PNG per scan next to its JSON, every spot as a small tile (the frame the LED was lit in), real spots
// first with a green border, then the rest with a red one. Made when the samples are downloaded.
import { existsSync, promises as fs } from 'fs';
import path from 'path';
import zlib from 'zlib';

interface SpotFile { samples?: { y?: number; c?: string }[]; patch?: number }

const SCALE = 3, BORDER = 2, GAP = 2, COLS = 24;

/** Makes (or remakes, when its JSON is newer) the PNG for every samples file in `dir`; returns how many exist. */
export async function ensureSheets(dir: string): Promise<number> {
  const files = (await fs.readdir(dir).catch(() => [] as string[])).filter(f => f.endsWith('.json'));
  for (const f of files) {
    const src = path.join(dir, f), out = src.replace(/\.json$/, '.png');
    try {
      const [a, b] = await Promise.all([fs.stat(src), fs.stat(out).catch(() => null)]);
      if (b && b.mtimeMs >= a.mtimeMs) continue;
      const j = JSON.parse(await fs.readFile(src, 'utf8')) as SpotFile;
      const png = sheet(j);
      if (png) await fs.writeFile(out, png);
    } catch (e) { console.error(`spot pictures: ${f}: ${(e as Error).message}`); }
  }
  return files.length;
}

function sheet(j: SpotFile): Buffer | null {
  const n = j.patch ?? 16;
  const list = (j.samples ?? []).filter(s => typeof s.c === 'string');
  const real = list.filter(s => s.y === 1), other = list.filter(s => s.y !== 1);
  if (!list.length) return null;
  const tile = n * SCALE + BORDER * 2;
  const rowsOf = (k: number) => Math.ceil(k / COLS);
  const sectionGap = real.length && other.length ? tile / 2 : 0;
  const w = COLS * (tile + GAP) + GAP;
  const h = (rowsOf(real.length) + rowsOf(other.length)) * (tile + GAP) + GAP + sectionGap;
  const px = Buffer.alloc(w * h * 3, 24);                  // dark background
  const draw = (items: typeof list, top: number, colour: [number, number, number]) => {
    items.forEach((s, k) => {
      const bytes = Buffer.from(s.c!, 'base64');
      const x0 = GAP + (k % COLS) * (tile + GAP), y0 = top + Math.floor(k / COLS) * (tile + GAP);
      for (let y = 0; y < tile; y++) for (let x = 0; x < tile; x++) {
        const o = ((y0 + y) * w + x0 + x) * 3;
        const ix = x - BORDER, iy = y - BORDER;
        if (ix < 0 || iy < 0 || ix >= n * SCALE || iy >= n * SCALE) { px[o] = colour[0]; px[o + 1] = colour[1]; px[o + 2] = colour[2]; continue; }
        const v = bytes[Math.floor(iy / SCALE) * n + Math.floor(ix / SCALE)] ?? 0;   // the lit frame (first half)
        px[o] = px[o + 1] = px[o + 2] = v;
      }
    });
  };
  draw(real, GAP, [40, 200, 90]);
  draw(other, GAP + rowsOf(real.length) * (tile + GAP) + sectionGap, [220, 60, 60]);
  return png(w, h, px);
}

const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  return t;
})();
function crc32(b: Buffer) { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }

/** An RGB PNG. */
export function png(w: number, h: number, rgb: Buffer): Buffer {
  const chunk = (type: string, data: Buffer) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3); }
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

export const spotsDirExists = (dir: string) => existsSync(dir);
