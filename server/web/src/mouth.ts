// A Face clip's mouth track (show editor inspector): mouth shapes at times along the clip, set at the
// playhead with the buttons, or typed with the keyboard while the show plays. On the timeline they show as
// ticks along the clip's bottom: drag one to move it, double-click to delete it.
import { MOUTH_SHAPES, mouthAt, type ShowClip } from '../../shared/show.js';
import { mouthFromLyrics, mouthFromMusic, type PcmSource } from './lipsync.js';

let sensitivity = 0.5;           // (kept between clips)

/** Typing while it plays lands this much earlier (people press a little after they hear it). */
export const TYPE_LEAD = 0.12;

/** Puts shape `v` at `t` seconds on the show's timeline (replacing one within 60 ms). False: outside the clip. */
export function setMouth(c: ShowClip, t: number, v: number): boolean {
  const rel = Math.round((t - c.start) * 100) / 100;
  if (rel < 0 || rel > c.duration) return false;
  const keys = (c.mouth ?? []).filter(([k]) => Math.abs(k - rel) > 0.06);
  keys.push([rel, v]);
  keys.sort((a, b) => a[0] - b[0]);
  c.mouth = keys;
  return true;
}

/** The mouth shape for a typed key, or -1. */
export const mouthForKey = (key: string) => MOUTH_SHAPES.findIndex(m => m.key === key.toLowerCase());

export function mouthEditor(box: HTMLElement, c: ShowClip, o: {
  position(): number; typing: boolean; setTyping(on: boolean): void; edit(f: () => void, redraw?: boolean): void;
  music(): PcmSource | undefined;
  lyrics(): { text: string; offset: number } | null;
}) {
  const keys = c.mouth ?? [];
  const now = mouthAt(keys, Math.round((o.position() - c.start) * 1000) / 1000);
  box.innerHTML = `<h2>Mouth</h2>
    <p class="hint">Put mouth shapes on this clip at the playhead (they take over from the expression's mouth until the clip ends).</p>
    <div class="mouth-shapes">${MOUTH_SHAPES.map((m, i) => `<button data-mouth="${i}" class="${now === i + 1 ? 'active' : ''}">${m.name} <kbd>${m.key.toUpperCase()}</kbd></button>`).join('')}</div>
    <label class="check"><input type="checkbox" data-mtype ${o.typing ? 'checked' : ''}> Type them with those keys while it plays</label>
    <p class="hint">${keys.length ? `${keys.length} shape${keys.length === 1 ? '' : 's'}.` : 'None yet.'} On the timeline they're the ticks along the
      clip's bottom: drag one to move it, double-click to delete it.</p>
    <div class="row"><button data-mdel ${keys.length ? '' : 'disabled'}>Delete at playhead</button>
      <button data-mclear class="danger" ${keys.length ? '' : 'disabled'}>Clear all</button></div>
    <p class="hint warn-text" data-mmsg></p>
    <h3 class="sub-h">From the music</h3>
    <label class="slider">Sensitivity <input data-msens type="range" min="0" max="100" value="${Math.round(sensitivity * 100)}"></label>
    <div class="row"><button data-mauto>Fill from the music</button>
      <button data-mlyr ${o.lyrics() ? '' : 'disabled title="Add the lyrics in Show settings first"'}>Fill from the lyrics</button></div>
    <p class="hint">Opens and closes the mouth with the singing over this clip: louder opens it wider, brighter sounds
      (ee, ah) and darker ones (oh, oo) pick the shape. It works best when the singer is in the middle of the mix. Raise
      the sensitivity if it stays shut in quiet parts, lower it if it chatters along with the band. From the lyrics (Show
      settings → Lyrics), the words are spelled out as mouth shapes on the notes sung in each line. Either replaces this clip's shapes.</p>`;
  const msg = box.querySelector<HTMLElement>('[data-mmsg]')!;
  box.querySelectorAll<HTMLButtonElement>('[data-mouth]').forEach(b => b.onclick = () => {
    let ok = false;
    o.edit(() => { ok = setMouth(c, o.position(), Number(b.dataset.mouth)); }, true);
    if (!ok) msg.textContent = 'Move the playhead into this clip first.';
  });
  const sens = box.querySelector<HTMLInputElement>('[data-msens]')!;
  sens.oninput = () => { sensitivity = Number(sens.value) / 100; };
  box.querySelector<HTMLButtonElement>('[data-mauto]')!.onclick = () => {
    const buf = o.music();
    if (!buf) { msg.textContent = 'The show needs its music loaded (Show settings) first.'; return; }
    if (keys.length && !confirm(`Replace this clip's ${keys.length} mouth shapes with ones from the music?`)) return;
    const got = mouthFromMusic(buf, c.start, c.duration, sensitivity);
    if (!got.length) { msg.textContent = 'There\'s no music under this clip.'; return; }
    o.edit(() => { c.mouth = got; }, true);
  };
  box.querySelector<HTMLButtonElement>('[data-mlyr]')!.onclick = () => {
    const buf = o.music(), ly = o.lyrics();
    if (!buf) { msg.textContent = 'The show needs its music loaded (Show settings) first.'; return; }
    if (!ly) return;
    if (keys.length && !confirm(`Replace this clip's ${keys.length} mouth shapes with ones from the lyrics?`)) return;
    const got = mouthFromLyrics(buf, c.start, c.duration, ly.text, ly.offset, sensitivity);
    if (!got.length) { msg.textContent = 'No lyrics fall in this clip (check the lyrics timing in Show settings).'; return; }
    o.edit(() => { c.mouth = got; }, true);
  };
  const typing = box.querySelector<HTMLInputElement>('[data-mtype]')!;
  typing.onchange = () => { o.setTyping(typing.checked); typing.blur(); };
  box.querySelector<HTMLButtonElement>('[data-mdel]')!.onclick = () => o.edit(() => {
    const rel = o.position() - c.start;
    let best = -1, bd = 0.25;
    (c.mouth ?? []).forEach(([k], i) => { const d = Math.abs(k - rel); if (d <= bd) { bd = d; best = i; } });
    if (best >= 0) c.mouth!.splice(best, 1);
    else msg.textContent = 'No mouth shape within a quarter of a second of the playhead.';
  }, true);
  box.querySelector<HTMLButtonElement>('[data-mclear]')!.onclick = () => {
    if (confirm(`Delete all ${keys.length} mouth shapes on this clip?`)) o.edit(() => { c.mouth = null; }, true);
  };
}
