// Builds the demo website (the real website with an in-browser stand-in for the server) into
// ../docs/demo, where GitHub Pages serves it next to the landing page. Run: npm run build:demo
import { build } from 'esbuild';
import { promises as fs } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here, '../../docs/demo');
await fs.mkdir(out, { recursive: true });

await build({
  entryPoints: [path.join(here, 'src/demo.ts')], bundle: true, format: 'esm', target: 'es2022', minify: true,
  outfile: path.join(out, 'app.js'), logLevel: 'warning',
});
for (const f of ['style.css', 'fx.wasm', 'icon.png']) await fs.copyFile(path.join(here, 'public', f), path.join(out, f));

let html = await fs.readFile(path.join(here, 'public/index.html'), 'utf8');
html = html
  .replace('<title>ESPectacle</title>', '<title>ESPectacle demo</title>\n  <meta name="description" content="Try the ESPectacle website in your browser: a demo yard of 3D-mapped LED props on pretend controllers.">')
  .replace(/\s*<link rel="manifest"[^>]*>/, '')
  .replace(/\s*<meta name="mobile-web-app-capable"[^>]*>/, '');
await fs.writeFile(path.join(out, 'index.html'), html);
const files = await fs.readdir(out);
console.log(`demo -> ${path.relative(process.cwd(), out)}: ${files.join(', ')}`);
