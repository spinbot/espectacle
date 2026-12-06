// LEDs that are always off (LEDString.off) belong to no prop: stringsOf leaves them out. When they change,
// props wired over them get a different number of LEDs, so their maps are refitted here (server, demo).
import type { AppData, Plant, MappedLED } from './project.js';
import { stringsOf, mapIsCurrent } from './layout.js';
import { shapeMap } from './shapes.js';

/** A prop's LEDs in order, as "controller/string/index". */
const idsOf = (d: AppData, p: Plant) =>
  stringsOf(d, p).flatMap(pc => Array.from({ length: pc.count }, (_, i) => `${pc.controller.id}/${pc.stringIndex}/${pc.start + i}`));

/**
 * After some strings' disabled LEDs changed (`before` -> `after`, changing `after` in place), keeps each
 * prop's map fitting its LEDs:
 * - a drawn shape with a number of LEDs is redrawn with the new number (the real LEDs spread over it), when
 *   the shape can take that number (a cone of strands needs a multiple of its strands, a grid rows x columns);
 * - anything else (a scan, a shape by LEDs per metre, one that can't be redrawn) keeps every remaining LED's
 *   position and drops the disabled ones; LEDs switched back on are placed between their neighbours on the
 *   wire (marked estimated). Either way the map stays complete, so nothing needs scanning again.
 */
export function refitProps(before: AppData, after: AppData): { redrawn: string[]; trimmed: string[] } {
  const redrawn: string[] = [], trimmed: string[] = [];
  for (const p of after.plants) {
    const was = before.plants.find(x => x.id === p.id);
    if (!was?.map || !mapIsCurrent(before, was)) continue;
    const oldIds = idsOf(before, was), newIds = idsOf(after, p);
    if (oldIds.length === newIds.length && oldIds.every((id, i) => id === newIds[i])) continue;
    if (!newIds.length) continue;                          // nothing left: leave the map for when they come back
    if (p.shape && !p.shape.perMetre) {
      const shape = { ...p.shape, count: newIds.length }, map = shapeMap(shape);
      if (map.leds.length === newIds.length) {
        p.shape = shape;
        p.map = { ...map, portable: p.map?.portable ?? true };
        redrawn.push(p.name);
        continue;
      }
    }
    const at = new Map(oldIds.map((id, i) => [id, i]));
    const old = was.map.leds;
    const leds = fillGaps(newIds.map(id => { const i = at.get(id); return i === undefined ? null : { ...old[i] }; }), old[0]);
    p.map = { ...p.map!, leds };
    trimmed.push(p.name);
  }
  return { redrawn, trimmed };
}

/** Fills missing LEDs (null) on the line between the kept LEDs either side (copying the nearest at the ends). */
function fillGaps(leds: (MappedLED | null)[], fallback: MappedLED): MappedLED[] {
  const kept = leds.map((l, i) => (l ? i : -1)).filter(i => i >= 0);
  return leds.map((l, i) => {
    if (l) return l;
    const a = kept.filter(k => k < i).pop(), b = kept.find(k => k > i);
    const pa = a !== undefined ? leds[a]! : null, pb = b !== undefined ? leds[b]! : null;
    if (pa && pb) {
      const t = (i - a!) / (b! - a!);
      return { x: pa.x + (pb.x - pa.x) * t, y: pa.y + (pb.y - pa.y) * t, z: pa.z + (pb.z - pa.z) * t, quality: 1 };
    }
    const n = pa ?? pb ?? fallback;
    return { x: n.x, y: n.y, z: n.z, quality: 1 };
  });
}
