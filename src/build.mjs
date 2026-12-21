// Builds the whole site into dist/ (or opts.out) and refuses to pass if a page breaks a rule.
//   node src/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { INDEXNOW_KEY, SITE } from './config.mjs';
import { BRAND_ICON, CSS } from './layout.mjs';
import { aboutPage, homePage, howPage, notFoundPage, privacyPage } from './pages.mjs';
import { guidePage, guideProblems, guidesHub, loadGuides } from './guides.mjs';
import { BROKERS, brokerPage, brokersHub } from './brokers.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

// Words a page must never say: promises the checker cannot keep, and advice it must not give.
const BANNED = /\b(guaranteed?|audit[- ]proof|irs[- ]approved|avoid (paying )?taxes|tax[- ]free crypto|we file|financial advice from us|best investment|buy (the )?dip)\b/i;

export function pageProblems(pg, known) {
  const e = [];
  const t = pg.title || '', d = pg.description || '';
  if (t.length > 60) e.push(`title ${t.length} chars (max 60)`);
  if (d.length < 70 || d.length > 155) e.push(`description ${d.length} chars (70-155)`);
  const h1 = (pg.html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) e.push(`${h1} h1 tags (need 1)`);
  if (/\b(undefined|NaN)\b|\[object Object\]/.test(pg.html.replace(/<script[\s\S]*?<\/script>/g, ''))) e.push('undefined/NaN in page');
  const text = pg.html.replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ');
  const bad = text.match(BANNED);
  if (bad) e.push(`banned phrase "${bad[0]}"`);
  for (const m of pg.html.matchAll(/href="(\/[^"#?]*)"/g)) {
    const href = m[1];
    if (href.startsWith('/assets/') || href === '/manifest.webmanifest') continue;
    if (!known.has(href)) e.push(`dead link ${href}`);
  }
  return e;
}

export async function build({ out = path.join(ROOT, 'dist'), quiet = false } = {}) {
  const guides = await loadGuides();
  const problems = [];
  for (const g of guides) for (const p of guideProblems(g)) problems.push(`${g.file}: ${p}`);

  const titles = new Map();
  const pages = [];
  const add = (pg) => { pages.push(pg); titles.set(pg.path, [pg.h1 || pg.title, pg.card || pg.description]); };

  add(homePage(guides));
  add(howPage());
  add(aboutPage());
  add(privacyPage());
  add(guidesHub(guides));
  add(brokersHub());
  for (const b of BROKERS) add(brokerPage(b));
  // Guides link to other pages by path; build them after the rest so titleOf can see every page.
  for (const g of guides) titles.set(`/guides/${g.slug}/`, [g.h1, g.card || g.description]);
  const titleOf = (href) => titles.get(href) || [href, ''];
  for (const g of guides) add(guidePage(g, titleOf));
  const notFound = notFoundPage();

  const known = new Set(pages.map((p) => p.path));
  for (const pg of [...pages, notFound]) for (const p of pageProblems(pg, known)) problems.push(`${pg.path}: ${p}`);
  if (new Set(pages.map((p) => p.path)).size !== pages.length) problems.push('two pages share a path');
  const titleSet = new Set(pages.map((p) => p.title));
  if (titleSet.size !== pages.length) problems.push('two pages share a title');
  if (Buffer.byteLength(CSS) > 15000) problems.push(`CSS is ${Buffer.byteLength(CSS)} bytes (max 15000)`);

  fs.rmSync(out, { recursive: true, force: true });
  for (const pg of pages) {
    const dir = path.join(out, pg.path);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), pg.html);
  }
  fs.writeFileSync(path.join(out, '404.html'), notFound.html);
  fs.mkdirSync(path.join(out, 'assets'), { recursive: true });
  for (const f of fs.readdirSync(path.join(ROOT, 'assets'))) fs.copyFileSync(path.join(ROOT, 'assets', f), path.join(out, 'assets', f));
  fs.copyFileSync(path.join(ROOT, 'assets', 'favicon.ico'), path.join(out, 'favicon.ico')); // Googlebot asks for this path whatever the page says
  fs.copyFileSync(path.join(ROOT, 'src', 'basis.mjs'), path.join(out, 'assets', 'basis.js'));
  for (const f of fs.readdirSync(path.join(ROOT, 'samples'))) fs.copyFileSync(path.join(ROOT, 'samples', f), path.join(out, 'assets', f));
  fs.writeFileSync(path.join(out, 'assets', 'icon.svg'), BRAND_ICON);
  fs.writeFileSync(path.join(out, `${INDEXNOW_KEY}.txt`), INDEXNOW_KEY);
  fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`);
  const today = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map((p) => `<url><loc>${SITE.url}${p.path}</loc><lastmod>${p.updated || p.published || today}</lastmod></url>`).join('\n')}\n</urlset>\n`);

  const ok = problems.length === 0;
  if (!quiet) {
    console.log(`${pages.length} pages, ${guides.length} guides, ${BROKERS.length} broker pages -> ${out}`);
    if (!ok) { console.error(problems.map((p) => '  ' + p).join('\n')); }
  }
  return { ok, problems, pages, guides, out };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const r = await build();
  if (!r.ok) process.exit(1);
}
