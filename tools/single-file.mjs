// Writes the home page as ONE self-contained HTML file (maths, script and sample files inlined),
// so the checker can be opened straight from disk with no server. For local checks only.
//   node src/build.mjs && node tools/single-file.mjs <out.html>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GA_SNIPPET } from '../src/analytics.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = process.argv[2] || path.join(root, 'dist', 'checker-single.html');
let html = fs.readFileSync(path.join(root, 'dist', 'index.html'), 'utf8');
const basis = fs.readFileSync(path.join(root, 'src', 'basis.mjs')).toString('base64');
const samples = {};
for (const f of fs.readdirSync(path.join(root, 'samples'))) samples[`/assets/${f}`] = fs.readFileSync(path.join(root, 'samples', f), 'utf8');
let app = fs.readFileSync(path.join(root, 'assets', 'app.js'), 'utf8')
  .replace("import * as B from './basis.js';", `const B = await import('data:text/javascript;base64,${basis}');`);
app = `const __S = ${JSON.stringify(samples)};\nconst fetch = async (u) => ({ text: async () => __S[u] });\n${app}`;
html = html
  .replace(GA_SNIPPET, '') // a file opened from disk is never counted
  .replace('<link rel="modulepreload" href="/assets/basis.js">\n<script type="module" src="/assets/app.js"></script>\n', '')
  .replace('</body>', `<script type="module">${app.replace(/<\/script/g, '<\\/script')}</script>\n</body>`);
fs.writeFileSync(out, html);
console.log(out);
