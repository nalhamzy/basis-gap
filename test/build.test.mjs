import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build } from '../src/build.mjs';
import * as B from '../src/basis.mjs';
import { SITE } from '../src/config.mjs';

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

test('money is off by default: no sponsored links unless PARTNER_LINKS is set (then always marked paid); never ad or analytics scripts', () => {
  const partnersOn = Boolean(process.env.PARTNER_LINKS && process.env.PARTNER_LINKS !== '{}');
  for (const pg of result.pages) {
    if (!partnersOn) assert.ok(!pg.html.includes('rel="sponsored'), pg.path);
    for (const a of pg.html.matchAll(/<a [^>]*data-partner=[^>]*>/g)) assert.ok(a[0].includes('rel="sponsored nofollow noopener"'), pg.path);
    if (pg.html.includes('data-partner=')) assert.ok(pg.html.includes('Paid link'), pg.path);
    assert.ok(!/googletagmanager|adsbygoogle|google-analytics|<script[^>]+src="https?:/.test(pg.html), pg.path);
  }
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

test.after(() => fs.rmSync(out, { recursive: true, force: true }));
