// Small shared pieces for the page builders.
import { esc } from './layout.mjs';

export const crumbs = (trail) => `<p class="small muted" style="margin:0">${trail.map(([href, label]) => (href ? `<a href="${href}">${esc(label)}</a>` : esc(label))).join(' › ')}</p>`;

export const cards = (links) => `<ul class="grid">${links.map(([href, title, sub]) => `<li><a href="${href}"><b>${esc(title)}</b><span>${esc(sub)}</span></a></li>`).join('')}</ul>`;

/** FAQ block. items: [[question, answer html]]. */
export const faqHtml = (items) => (items.length ? `<h2>Questions people ask</h2>${items.map(([q, a]) => `<h3>${esc(q)}</h3><p>${a}</p>`).join('')}` : '');

const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');

export const faqLd = (items) => ({
  '@type': 'FAQPage',
  mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(a) } })),
});

export const crumbLd = (site, trail) => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.filter(([href]) => href).map(([href, label], i) => ({ '@type': 'ListItem', position: i + 1, name: label, item: site + href })),
});

/** A numbered source list. items: [[name, url, what it is used for]]. */
export const sources = (items) => `<ol class="list small">${items.map(([name, url, use]) => `<li><a href="${esc(url)}" rel="noopener">${esc(name)}</a>${use ? `. <span class="muted">${esc(use)}.</span>` : ''}</li>`).join('')}</ol>`;
