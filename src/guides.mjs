// Guides: one file per guide in src/guides/. Add a file and it is built, linked and in the sitemap.
// A guide module exports default { slug, published, title, description, h1, lede, body(), faq, related, sources? }.
//   body()   returns HTML
//   related  paths of pages to link at the end
//   sources  [[name, url, what it is used for]] listed under the guide
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SITE } from './config.mjs';
import { NOT_ADVICE, page, partners } from './layout.mjs';
import { cards, crumbLd, crumbs, faqHtml, faqLd, sources } from './parts.mjs';

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'guides');

export async function loadGuides() {
  const out = [];
  for (const f of fs.readdirSync(DIR).filter((x) => x.endsWith('.mjs')).sort()) {
    const g = (await import(pathToFileURL(path.join(DIR, f)).href)).default;
    out.push({ ...g, file: f });
  }
  return out.sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || a.slug.localeCompare(b.slug));
}

export function guideProblems(g) {
  const e = [];
  for (const k of ['slug', 'published', 'title', 'description', 'h1', 'lede', 'body', 'faq', 'related', 'sources']) if (g[k] == null) e.push(`missing ${k}`);
  if (g.slug && g.file !== `${g.slug}.mjs`) e.push(`file name must be ${g.slug}.mjs`);
  if (g.published && !/^\d{4}-\d{2}-\d{2}$/.test(g.published)) e.push('published must be YYYY-MM-DD');
  if (Array.isArray(g.sources) && !g.sources.length) e.push('a guide needs at least one source');
  return e;
}

export function guidePage(g, titleOf) {
  const p = `/guides/${g.slug}/`;
  const trail = [['/', 'Home'], ['/guides/', 'Guides'], [null, g.h1]];
  const body = `${crumbs(trail)}
<h1>${g.h1}</h1>
<p class="lead">${g.lede}</p>
${g.body()}
<p class="note">Want to see it on your own form? The <a href="/">checker</a> reads your 1099-DA and your purchase records in your browser and shows which sales are missing a basis and what your records say it should be.</p>
${faqHtml(g.faq)}
${partners('To finish a full return with every wallet and exchange in one place, tax software such as')}
${NOT_ADVICE}
<h2>Sources</h2>
${sources(g.sources)}
<h2>Next</h2>
${cards(g.related.map((href) => [href, ...titleOf(href)]))}`;
  return {
    path: p, title: g.title, description: g.description, published: g.published, updated: g.updated, h1: g.h1, card: g.card,
    html: page({
      path: p, title: g.title, description: g.description, body, nav: '/guides/',
      jsonld: { '@context': 'https://schema.org', '@graph': [
        { '@type': 'Article', headline: g.h1, datePublished: g.published, dateModified: g.updated || g.published, author: { '@type': 'Organization', name: SITE.name }, publisher: { '@type': 'Organization', name: SITE.name }, mainEntityOfPage: SITE.url + p },
        faqLd(g.faq), crumbLd(SITE.url, [['/', 'Home'], ['/guides/', 'Guides'], [p, g.h1]]),
      ] },
    }),
  };
}

export function guidesHub(guides) {
  const p = '/guides/';
  const title = 'Form 1099-DA Guides: Missing Basis, 8949, CP2000';
  const description = 'Plain guides to the new crypto broker form: what a blank cost basis means, how to report it on Form 8949, and what to do about an IRS CP2000 letter.';
  const body = `<h1>Form 1099-DA guides</h1>
<p class="lead">Each guide answers one question about the crypto form brokers now send, with the IRS source linked.</p>
${cards(guides.map((g) => [`/guides/${g.slug}/`, g.h1, g.card || g.description]))}`;
  return { path: p, title, description, h1: 'Form 1099-DA guides', html: page({ path: p, title, description, body, nav: p }) };
}
