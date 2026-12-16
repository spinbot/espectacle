// The Face effect's settings: its expression and whether it's an outline (both kept in the scale value).
import { FACE_EXPRESSIONS, faceOf, faceScl } from '../../shared/catalog.js';

export function faceFields(box: HTMLElement, scl: number, set: (scl: number) => void) {
  const f = faceOf(scl);
  box.innerHTML = `<label class="field">Expression <select data-fexpr>${FACE_EXPRESSIONS.map((n, i) => `<option value="${i}" ${i === f.expr ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <label class="check"><input type="checkbox" data-fout ${f.outline ? 'checked' : ''}> Outline only (no filled face)</label>
    <p class="hint">Colour 1 is the face, colour 2 the eyes and mouth (black: cut out of the face). Singing changes the mouth every
      cycle (Speed). It fits each prop, like a 20 x 20 panel; needs the updated controller firmware.</p>`;
  const expr = box.querySelector<HTMLSelectElement>('[data-fexpr]')!, out = box.querySelector<HTMLInputElement>('[data-fout]')!;
  expr.onchange = out.onchange = () => set(faceScl(Number(expr.value), out.checked));
}
