// Entry point of the demo build (npm run build:demo -> ../docs/demo): the in-browser stand-in for the
// server first, then the website exactly as the server serves it.
import { resetDemo } from './demo/server.js';
import { fxInfo } from '../../shared/catalog.js';
import './main.js';

const REPO = 'https://github.com/spinbot/espectacle';
function banner() {
  const header = document.querySelector('#side header');
  if (!header || document.querySelector('.demo-banner')) return;
  const b = document.createElement('div');
  b.className = 'demo-banner';
  b.innerHTML = `<strong>Demo</strong> – runs in your browser, with pretend controllers. Changes stay on this device.
    <span class="demo-actions"><a href="${REPO}" target="_blank" rel="noopener">Get ESPectacle</a> · <a href="#" data-reset>Start again</a></span>`;
  b.querySelector<HTMLAnchorElement>('[data-reset]')!.onclick = e => {
    e.preventDefault();
    if (confirm('Start the demo again? Your changes in this browser are cleared.')) void resetDemo();
  };
  header.after(b);
  const style = document.createElement('style');
  style.textContent = `.demo-banner { margin: 6px 0 10px; padding: 8px 10px; border-radius: 10px; font-size: 13px; line-height: 1.4;
      background: rgba(255,181,74,.12); border: 1px solid rgba(255,181,74,.45); color: var(--text); }
    .demo-banner a { color: #ffb54a; } .demo-actions { white-space: nowrap; }`;
  document.head.appendChild(style);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', banner); else banner();

// ---- visit counts (GoatCounter, loaded by index.html; no cookies) ----
// The page view is counted on load. The demo is one page, so what people try is sent as named events:
// demo-tab-props, demo-effect-marquee, demo-add-rings, demo-start-again... Each counts once per visit.
// Nothing happens if count.js is blocked (ad blockers) or on localhost (GoatCounter ignores it).
type GoatCounter = { count?: (o: { path: string; title?: string; event?: boolean }) => void };
function track(name: string, title = name) {
  const send = () => {
    const gc = (window as unknown as { goatcounter?: GoatCounter }).goatcounter;
    if (!gc?.count) return false;
    gc.count({ path: name, title, event: true });
    return true;
  };
  if (send()) return;
  let tries = 0;
  const t = window.setInterval(() => { if (send() || ++tries > 20) clearInterval(t); }, 500);
}
const slug = (s: string) => s.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
document.addEventListener('click', e => {
  const el = (e.target as Element | null)?.closest?.('button, a');
  if (!el) return;
  const d = (el as HTMLElement).dataset;
  if (el.matches('.tabs button') && d.tab) track(`demo-tab-${d.tab}`);
  else if (d.fx) track(`demo-effect-${slug(fxInfo(Number(d.fx))?.name ?? d.fx)}`);
  else if (d.add) track(`demo-add-${d.add}`);
  else if (el.matches('.demo-banner [data-reset]')) track('demo-start-again');
  else if (el.matches('.demo-banner a[href*="github"]')) track('demo-get-espectacle');
  else if (el.matches('a[data-backup]')) track('demo-backup');
  else if (el.matches('#t-play')) track('demo-show-play');
}, true);
document.addEventListener('change', e => {
  if ((e.target as Element | null)?.matches?.('input[data-restore]')) track('demo-restore');
  if ((e.target as Element | null)?.matches?.('#live')) track('demo-live-lights');
}, true);
