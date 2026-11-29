// Just enough tar (ustar, plus PAX long names when reading) and gzip to read and write the server's
// backup files in the browser, so a demo project can be moved to a real server and back.

export interface TarFile { name: string; data: Uint8Array }

const enc = new TextEncoder(), dec = new TextDecoder();

function header(name: string, size: number, mtime: number): Uint8Array {
  const h = new Uint8Array(512);
  const put = (s: string, at: number, len: number) => h.set(enc.encode(s).slice(0, len), at);
  const oct = (n: number, len: number) => n.toString(8).padStart(len - 1, '0') + '\0';
  let prefix = '';
  if (enc.encode(name).length > 100) {             // ustar: split long names at a '/'
    const cut = name.lastIndexOf('/', 154);
    prefix = name.slice(0, cut); name = name.slice(cut + 1);
  }
  put(name, 0, 100);
  put(oct(0o644, 8), 100, 8); put(oct(0, 8), 108, 8); put(oct(0, 8), 116, 8);
  put(oct(size, 12), 124, 12); put(oct(Math.floor(mtime / 1000), 12), 136, 12);
  put('        ', 148, 8);
  h[156] = 0x30;                                   // '0': a regular file
  put('ustar\0', 257, 6); put('00', 263, 2);
  put(prefix, 345, 155);
  let sum = 0; for (const b of h) sum += b;
  put(sum.toString(8).padStart(6, '0') + '\0 ', 148, 8);
  return h;
}

export function writeTar(files: TarFile[]): Uint8Array {
  const parts: Uint8Array[] = [];
  const now = Date.now();
  for (const f of files) {
    parts.push(header(f.name, f.data.length, now), f.data);
    const pad = (512 - (f.data.length % 512)) % 512;
    if (pad) parts.push(new Uint8Array(pad));
  }
  parts.push(new Uint8Array(1024));                // two empty blocks end the archive
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

export function readTar(buf: Uint8Array): TarFile[] {
  const files: TarFile[] = [];
  const str = (a: number, len: number) => { const s = buf.subarray(a, a + len); const z = s.indexOf(0); return dec.decode(z < 0 ? s : s.subarray(0, z)); };
  let o = 0, longName: string | null = null;
  while (o + 512 <= buf.length) {
    if (buf.subarray(o, o + 512).every(b => b === 0)) break;
    const size = parseInt(str(o + 124, 12).trim() || '0', 8);
    const type = String.fromCharCode(buf[o + 156] || 0x30);
    let name = str(o + 0, 100);
    const prefix = str(o + 345, 155);
    if (prefix) name = prefix + '/' + name;
    const data = buf.subarray(o + 512, o + 512 + size);
    if (type === 'x') {                            // PAX: "len path=...\n" records for the next entry
      const m = /\d+ path=([^\n]*)\n/.exec(dec.decode(data));
      longName = m ? m[1] : null;
    } else if (type === 'L') {                     // GNU long name
      longName = dec.decode(data).replace(/\0.*$/s, '');
    } else {
      if (type === '0' || type === '\0') files.push({ name: (longName ?? name).replace(/^\.\//, ''), data: data.slice() });
      longName = null;
    }
    o += 512 + Math.ceil(size / 512) * 512;
  }
  return files;
}

async function pipe(data: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  return new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(stream)).arrayBuffer());
}
export const gzip = (d: Uint8Array) => pipe(d, new CompressionStream('gzip'));
export const gunzip = (d: Uint8Array) => pipe(d, new DecompressionStream('gzip'));
