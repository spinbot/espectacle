// Entry point of the demo build (npm run build:demo -> ../docs/demo): the in-browser stand-in for the
// server first, then the website exactly as the server serves it.
import { resetDemo } from './demo/server.js';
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
