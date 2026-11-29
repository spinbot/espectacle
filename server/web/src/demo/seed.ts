// The demo yard: a house with eaves, a wreath, a ring disc and a matrix sign, a mega tree and two arches
// over the path, on two pretend controllers. Every prop is a drawn shape, so nothing needs scanning.
import type { AppData, Controller, Plant, PlantShape } from '../../../shared/project.js';
import { newShape, shapeMap } from '../../../shared/shapes.js';

const swiftNow = () => Date.now() / 1000 - 978307200;
let n = 0;
const uuid = () => `00000000-0000-4000-8000-${(++n).toString(16).padStart(12, '0')}`;

export const DEMO_CONTROLLERS = [
  { id: '3c61059a1f20', name: 'Front yard', host: '192.168.1.41' },
  { id: '3c61059a2b84', name: 'House', host: '192.168.1.42' },
];
/** A controller that "says hello" on the Devices tab so adding one can be tried. */
export const DEMO_FOUND = { id: '3c61059a7d21', name: 'ESPectacle-7d21', ip: '192.168.1.57', fw: '1.14.0', board: 'lolin_s2_mini' };

export function demoProject(): AppData {
  n = 0;
  const [a, b] = DEMO_CONTROLLERS;
  const plants: Plant[] = [];
  const add = (name: string, x: number, y: number, z: number, shape: PlantShape, parts: [string, number, number, number][], rotation = 0) => {
    plants.push({ id: uuid(), name, x, y, z, rotation, shape, map: shapeMap(shape),
      parts: parts.map(([controller, string, start, count]) => ({ controller, string, start, count })) });
  };
  add('Mega tree', -3.8, 0, -0.6, { ...newShape('cone'), height: 2.5, width: 1.4, topWidth: 0.08, columns: 12, count: 360 }, [[a.id, 0, 0, 360]]);
  add('Arch 1', 2.2, 0, 0.6, { ...newShape('arch'), width: 1.6, height: 1.0, count: 50 }, [[a.id, 1, 0, 50]]);
  add('Arch 2', 2.2, 0, 2.2, { ...newShape('arch'), width: 1.6, height: 1.0, count: 50 }, [[a.id, 1, 50, 50]]);
  add('Eaves', 0, 3.02, -3.9, { ...newShape('polyline'), perMetre: null, count: 150,
    points: [{ x: -6, y: 0, z: 0 }, { x: 0, y: 2, z: 0 }, { x: 6, y: 0, z: 0 }] }, [[b.id, 0, 0, 150]]);
  add('Ring disc', 0, 3.25, -3.9, { ...newShape('rings'), ringGap: 0.06 }, [[b.id, 1, 0, 241]]);
  add('Sign', 3.6, 1.1, -3.9, { ...newShape('panel'), pitch: 0.04 }, [[b.id, 2, 0, 256]]);
  add('Wreath', -1.4, 1.2, -3.88, { ...newShape('circle'), width: 0.6, count: 60 }, [[b.id, 3, 0, 60]]);

  const controllers: Controller[] = [
    { ...a, maxMilliamps: 8000, strings: [{ pin: 16, count: 360, order: 'GRB', plantID: null }, { pin: 17, count: 100, order: 'GRB', plantID: null }] },
    { ...b, maxMilliamps: 10000, strings: [{ pin: 16, count: 150, order: 'GRB', plantID: null }, { pin: 17, count: 241, order: 'GRB', plantID: null },
      { pin: 18, count: 256, order: 'GRB', plantID: null }, { pin: 21, count: 60, order: 'GRB', plantID: null }] },
  ];
  return {
    controllers, plants, shows: [],
    state: { on: true, fx: 10, pal: 1, bri: 160, spd: 96, scl: 128, c1: 0xff0000, c2: 0x00a000 },
    yard: { front: 0 },
    area: { date: swiftNow(), pointCount: 0 },
    schedule: null,
  };
}

/**
 * A made-up "yard scan" (the iPhone app's LiDAR point cloud): lawn, a path, and the front of a house.
 * Same file format as the real one (see AreaStore.swift): "TLA1", count, then x y z (float) r g b pad.
 */
export function demoArea(): ArrayBuffer {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pts: number[][] = [];
  const pt = (x: number, y: number, z: number, r: number, g: number, b: number, vary = 18) => {
    const v = (rnd() - 0.5) * vary;
    pts.push([x, y, z, r + v, g + v, b + v]);
  };
  // lawn and path
  for (let i = 0; i < 42000; i++) {
    const x = -8 + rnd() * 16, z = -3.9 + rnd() * 11;
    if (x > 1.5 && x < 2.9) pt(x, 0, z, 120, 118, 112, 14);
    else pt(x, rnd() * 0.03, z, 46, 92 + rnd() * 30, 40, 22);
  }
  // house front, gable, door and windows
  const wall = (x: number, y: number) => {
    const win = (x > -5 && x < -3 && y > 1.0 && y < 2.2) || (x > 2.6 && x < 4.6 && y > 1.7 && y < 2.6);
    const door = x > -1.85 && x < -0.95 && y < 2.1;
    if (door) return [92, 52, 32];
    if (win) return [40, 52, 70];
    return [196, 184, 160];
  };
  for (let i = 0; i < 26000; i++) {
    const x = -6 + rnd() * 12, y = rnd() * 5;
    if (y > 3 && y - 3 > 2 * (1 - Math.abs(x) / 6)) continue;     // above the gable
    const c = y > 3 ? [150, 140, 122] : wall(x, y);
    pt(x, y, -4 + rnd() * 0.02, c[0], c[1], c[2]);
  }
  // roof edge and a low fence at the sides
  for (let i = 0; i < 3000; i++) { const x = -6.3 + rnd() * 12.6; pt(x, 3 + 2 * (1 - Math.abs(x) / 6) + 0.05, -4.05, 70, 66, 64); }
  for (let i = 0; i < 4000; i++) { const side = rnd() < 0.5 ? -8 : 8; pt(side, rnd() * 0.9, -3.9 + rnd() * 11, 140, 110, 80); }

  const buf = new ArrayBuffer(8 + pts.length * 16), dv = new DataView(buf);
  dv.setUint32(0, 0x31414c54, true); dv.setUint32(4, pts.length, true);
  pts.forEach(([x, y, z, r, g, b], i) => {
    const o = 8 + i * 16;
    dv.setFloat32(o, x, true); dv.setFloat32(o + 4, y, true); dv.setFloat32(o + 8, z, true);
    const c = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
    dv.setUint8(o + 12, c(r)); dv.setUint8(o + 13, c(g)); dv.setUint8(o + 14, c(b));
  });
  return buf;
}
