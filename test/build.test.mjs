import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build } from '../src/build.mjs';
import * as B from '../src/basis.mjs';
import { SITE } from '../src/config.mjs';
import { GA_SNIPPET } from '../src/analytics.mjs';

const out = fs.mkdtempSync(path.join(os.tmpdir(), 'basisgap-'));
const result = await build({ out, quiet: true });
const read = (rel) => fs.readFileSync(path.join(out, rel), 'utf8');

test('the build passes its own page rules', () => {
  assert.deepEqual(result.problems, []);
});

test('every page is written, has a canonical link and is in the sitemap', () => {
  const sitemap = read('sitemap.xml');
  for (const pg of result.pages) {
    const html = read(path.join(pg.path, 'index.html'));
    assert.ok(html.includes(`<link rel="canonical" href="${SITE.url}${pg.path}">`), pg.path);
    assert.ok(sitemap.includes(`<loc>${SITE.url}${pg.path}</loc>`), pg.path);
  }
  assert.ok(!sitemap.includes('404'));
});

test('the browser gets the same maths file the tests use, and only calls what it exports', () => {
  assert.equal(read('assets/basis.js'), fs.readFileSync(new URL('../src/basis.mjs', import.meta.url), 'utf8'));
  const app = read('assets/app.js');
  for (const m of app.matchAll(/\bB\.([A-Za-z_]\w*)/g)) assert.ok(m[1] in B, `basis.mjs has no export "${m[1]}"`);
  for (const f of ['sample-1099-da.csv', 'sample-records.csv', 'template-1099-da.csv', 'template-records.csv']) assert.ok(fs.existsSync(path.join(out, 'assets', f)), f);
});

test('money is off by default: no sponsored links unless PARTNER_LINKS is set (then always marked paid); never ad scripts', () => {
  const partnersOn = Boolean(process.env.PARTNER_LINKS && process.env.PARTNER_LINKS !== '{}');
  for (const pg of result.pages) {
    if (!partnersOn) assert.ok(!pg.html.includes('rel="sponsored'), pg.path);
    for (const a of pg.html.matchAll(/<a [^>]*data-partner=[^>]*>/g)) assert.ok(a[0].includes('rel="sponsored nofollow noopener"'), pg.path);
    if (pg.html.includes('data-partner=')) assert.ok(pg.html.includes('Paid link'), pg.path);
    assert.ok(!/adsbygoogle|googlesyndication|doubleclick/.test(pg.html), pg.path);
  }
});

test('every page has the studio Google Analytics tag exactly once, and no other external script', () => {
  for (const pg of [...result.pages, { path: '/404.html', html: read('404.html') }]) {
    assert.equal(pg.html.split(GA_SNIPPET).length, 2, `${pg.path}: GA tag missing or doubled`);
    assert.ok(pg.html.indexOf(GA_SNIPPET) < pg.html.indexOf('</head>'), pg.path);
    assert.deepEqual([...new Set(pg.html.match(/\bG-[A-Z0-9]{6,}\b/g))], ['G-LGG5NC67BR'], pg.path);
    const external = [...pg.html.matchAll(/<script[^>]+src="(https?:[^"]*)"/g)].map((m) => m[1]);
    assert.deepEqual(external, ['https://www.googletagmanager.com/gtag/js?id=G-LGG5NC67BR'], pg.path);
    assert.ok(!/google-analytics\.com|\bUA-\d/.test(pg.html), pg.path);
  }
});

test('Google Analytics gets no user data: the checker never calls gtag, so file contents, names and numbers stay on the device', () => {
  const app = read('assets/app.js');
  assert.ok(!/gtag|dataLayer|google|analytics/i.test(app));
  assert.ok(!/location\.(hash|search|href)\s*=|history\.(push|replace)State/.test(app), 'the checker must not put anything in the page URL');
  assert.ok(!/<form\b/i.test(app), 'no <form>: GA form events must have nothing to see');
  const privacy = read('privacy/index.html');
  assert.ok(privacy.includes('Google Analytics never sees your files'));
  assert.ok(privacy.includes('https://tools.google.com/dlpage/gaoptout'));
});

test('nothing is sent anywhere: the checker script has no network call except its own sample files', () => {
  const app = read('assets/app.js');
  const fetches = [...app.matchAll(/fetch\(([^)]*)\)/g)].map((m) => m[1]);
  assert.deepEqual(fetches, ['t.dataset.src']);
  assert.ok(!/XMLHttpRequest|sendBeacon|WebSocket/.test(app));
});

test('every guide cites at least one irs.gov source and is linked from the hub and the home page', () => {
  const hub = read('guides/index.html'), home = read('index.html');
  for (const g of result.guides) {
    assert.ok(g.sources.some(([, url]) => url.startsWith('https://www.irs.gov/')), g.slug);
    assert.ok(hub.includes(`href="/guides/${g.slug}/"`) && home.includes(`href="/guides/${g.slug}/"`), g.slug);
  }
});

test('links inside the checker script point at pages that exist', () => {
  const known = new Set(result.pages.map((p) => p.path));
  const links = [...read('assets/app.js').matchAll(/href="(\/[^"#?]*)"/g)].map((m) => m[1]).filter((h) => !h.startsWith('/assets/'));
  assert.ok(links.length >= 3);
  for (const h of links) assert.ok(known.has(h), `app.js links to missing page ${h}`);
});

test('every page with JSON-LD parses', () => {
  for (const pg of result.pages) {
    const m = pg.html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    if (m) assert.equal(JSON.parse(m[1])['@context'], 'https://schema.org', pg.path);
  }
});

test('year-end checklist: the worked examples and the dates hold', () => {
  const html = read('guides/crypto-year-end-tax-checklist/index.html');
  const d = (x) => Date.parse(`${x}T00:00:00Z`);
  // First in, first out sells the 2023 coin (3,000 - 1,600); picking the 2025 coin gives 3,000 - 4,300.
  assert.ok(html.includes('a gain of $1,400, long-term') && html.includes('a loss of $1,300, long-term') && html.includes('$2,700 apart'));
  for (const v of ['$9,000', '$2,000', '$7,000', '$3,000', '$4,000']) assert.ok(html.includes(`<td>${v}</td>`), v);
  assert.equal(B.isLongTerm(d('2025-12-28'), d('2026-12-28')), false);
  assert.equal(B.isLongTerm(d('2025-12-28'), d('2026-12-29')), true);
  assert.ok(html.includes('it is not law'));
});

test('no 1099-DA guide: the example is hand-checked and its blocks are what the checker reads', async () => {
  const g = await import('../src/guides/no-1099-da-received.mjs');
  const recs = g.example();
  assert.deepEqual(recs.map((r) => [r.est, B.box8949(r)]), [[2700, 'K'], [2500, 'H+K']]);
  // Lot 1: 1.5 ETH for 4,050 (2,700 each), held over a year. Lot 2: 1 ETH for 2,300, held seven months.
  // Sale 1: 2,600 - 2,700 = -100 long. Sale 2, half each: 1,550 - 1,350 = 200 long; 1,550 - 1,150 = 400 short.
  assert.deepEqual(recs.flatMap(g.linesFor).map((x) => [x.box, x.proceeds - x.basis]), [['L', -100], ['L', 200], ['I', 400]]);
  const html = read('guides/no-1099-da-received/index.html');
  assert.ok(html.includes('Long-term (box L): $100. Short-term (box I): $400. Together $500 on $5,700 of sales.'));
  assert.ok(html.includes(g.SALES_CSV) && html.includes(g.RECORDS_CSV));
});

test.after(() => fs.rmSync(out, { recursive: true, force: true }));
