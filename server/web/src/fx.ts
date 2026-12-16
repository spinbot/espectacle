// The firmware's effect code, compiled to WebAssembly (see wasm/build.sh), so the preview is
// exactly what the controllers render.
export const FRAME_YARD = 0, FRAME_EACH = 1, FRAME_GROUP = 2;

interface FxExports {
  memory: WebAssembly.Memory;
  fx_init(): void;
  geo_ptr(): number;
  out_ptr(): number;
  zone_frames_ptr(): number;
  group_frame_ptr(): number;
  max_leds(): number;
  geo_size(): number;
  render(n: number, fx: number, pal: number, bri: number, scl: number, rate: number,
         c1: number, c2: number, ms: number, base: number, mode: number,
         hasDir: number, dx: number, dy: number, dz: number,
         text: number, target: number, a0: number, a1: number, b0: number, b1: number): void;
  zone_in_ptr(): number;
  zone_ms_ptr(): number;
  render_zones(n: number, base: number): void;
  texts_ptr(): number;
  text_bytes(): number;
  set_wall(ms: number): void;
}

const ZONE_INTS = 27;
const NO_BOX = [1, 0, 1, 0];
const utf8 = new TextEncoder();

/** A text effect (Marquee, Countdown) as the controllers draw it (firmware 1.15+). */
export interface FxText {
  text: string;                     // as controllerText() gives it
  target?: number;                  // countdown: wall-clock seconds
  box?: number[] | null;            // the picture's extent (shared/textfx.ts pictureBox); null: measured here
}

/** What the WebAssembly module imports (maths the firmware's C library would provide). */
export const wasmEnv = () => {
  const lround = (x: number) => (x < 0 ? -Math.round(-x) : Math.round(x));
  return { env: { sinf: (x: number) => Math.fround(Math.sin(x)), atanf: (x: number) => Math.fround(Math.atan(x)), lroundf: lround } };
};

/** What one zone (plant) shows in a show frame. */
export interface ZoneFrame {
  zone: number; fx: number; pal: number; bri: number; scl: number; rate: number; c1: number; c2: number;
  mode: number; group: number[]; ms: number;
  dir?: number[] | null;   // direction of travel, 4096 == 1 (null: the effect's default)
  text?: FxText | null;
  mouth?: number;          // Face: 0 = the expression's mouth, else 1 + a mouth shape (a show's mouth track)
}

export interface FxParams {
  fx: number; pal: number; bri: number; scl: number; rate: number; c1: number; c2: number;
  dir?: number[] | null;
  text?: FxText | null;
}

export class Effects {
  private constructor(private e: FxExports) {}

  static async load(url = 'fx.wasm') {
    const { instance } = await WebAssembly.instantiateStreaming(fetch(url), wasmEnv());
    return Effects.fromInstance(instance);
  }

  /** From an already instantiated module (the server loads the file itself). */
  static fromInstance(instance: WebAssembly.Instance) {
    const e = instance.exports as unknown as FxExports;
    e.fx_init();
    return new Effects(e);
  }


  get maxLEDs() { return this.e.max_leds(); }

  /** The wall clock for countdowns (ms). */
  setWall(ms: number) { this.e.set_wall(ms); }

  /** Writes texts into the module's slots; returns 1 + slot for each. */
  private writeTexts(list: string[]): number[] {
    const size = this.e.text_bytes(), base = this.e.texts_ptr();
    const mem = new Uint8Array(this.e.memory.buffer);
    return list.slice(0, 64).map((t, i) => {
      const bytes = utf8.encode(t).subarray(0, size - 1);
      mem.set(bytes, base + i * size);
      mem[base + i * size + bytes.length] = 0;
      return i + 1;
    });
  }

  /** Plant boxes, seven values per zone (from the layout). */
  setZoneFrames(frames: number[]) {
    new Int16Array(this.e.memory.buffer, this.e.zone_frames_ptr(), frames.length).set(frames);
  }

  setGroupFrame(frame: number[]) {
    new Int16Array(this.e.memory.buffer, this.e.group_frame_ptr(), 7).set(frame);
  }

  /** Packs geometry (8 numbers per LED) into the controller's 16-byte Geo layout. */
  static packGeo(geo: number[][]): Uint8Array {
    const buf = new ArrayBuffer(geo.length * 16);
    const dv = new DataView(buf);
    geo.forEach((g, i) => {
      const o = i * 16;
      dv.setInt16(o, g[0], true); dv.setInt16(o + 2, g[1], true); dv.setInt16(o + 4, g[2], true);
      dv.setUint16(o + 6, g[3], true); dv.setUint16(o + 8, g[4], true); dv.setUint16(o + 10, g[5], true);
      dv.setUint16(o + 12, g[6], true); dv.setUint8(o + 14, g[7]); dv.setUint8(o + 15, 0);
    });
    return new Uint8Array(buf);
  }

  /** Sets what each zone shows for the next renderZones calls (zones not listed are dark). */
  setZones(zones: ZoneFrame[]) {
    const list = [...new Set(zones.filter(z => z.text).map(z => z.text!.text))];
    const slots = this.writeTexts(list);
    const slot = new Map(list.map((t, i) => [t, slots[i]]));
    const ints = new Int32Array(this.e.memory.buffer, this.e.zone_in_ptr(), 32 * ZONE_INTS);
    const ms = new Float64Array(this.e.memory.buffer, this.e.zone_ms_ptr(), 32);
    ints.fill(0);
    for (const z of zones) {
      if (z.zone < 0 || z.zone >= 32) continue;
      const d = z.dir, t = z.text;
      ints.set([1, z.fx, z.pal, z.bri, z.scl, z.rate, z.c1 | 0, z.c2 | 0, z.mode, ...z.group.slice(0, 7),
                d ? 1 : 0, d ? d[0] : 0, d ? d[1] : 0, d ? d[2] : 0,
                t ? slot.get(t.text) ?? 0 : 0, ...(t?.box ?? NO_BOX), t?.target ?? 0, z.mouth ?? 0], z.zone * ZONE_INTS);
      ms[z.zone] = z.ms;
    }
  }

  /** Renders one controller's LEDs in show mode: each LED uses its zone's effect. */
  renderZones(packedGeo: Uint8Array, base: number): Uint8Array {
    const n = Math.min(packedGeo.length / 16, this.maxLEDs);
    new Uint8Array(this.e.memory.buffer, this.e.geo_ptr(), n * 16).set(packedGeo.subarray(0, n * 16));
    this.e.render_zones(n, base);
    return new Uint8Array(this.e.memory.buffer, this.e.out_ptr(), n * 3);
  }

  /** Renders one controller's LEDs; returns RGB bytes (a view that the next call overwrites). */
  render(packedGeo: Uint8Array, p: FxParams, ms: number, base: number, mode = FRAME_YARD): Uint8Array {
    const n = Math.min(packedGeo.length / 16, this.maxLEDs);
    new Uint8Array(this.e.memory.buffer, this.e.geo_ptr(), n * 16).set(packedGeo.subarray(0, n * 16));
    const t = p.text, box = t?.box ?? NO_BOX;
    const slot = t ? this.writeTexts([t.text])[0] : 0;
    this.e.render(n, p.fx, p.pal, p.bri, p.scl, p.rate, p.c1 >>> 0, p.c2 >>> 0, ms, base, mode,
                  p.dir ? 1 : 0, p.dir ? p.dir[0] : 0, p.dir ? p.dir[1] : 0, p.dir ? p.dir[2] : 0,
                  slot, t?.target ?? 0, box[0], box[1], box[2], box[3]);
    return new Uint8Array(this.e.memory.buffer, this.e.out_ptr(), n * 3);
  }
}
