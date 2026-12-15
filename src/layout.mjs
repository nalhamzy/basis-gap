import { GA_SNIPPET } from './analytics.mjs';
import { CHECKED, MONEY, SITE } from './config.mjs';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const CSS = `
:root{--bg:#fbfaf7;--fg:#17202a;--mut:#56606b;--line:#dcd8cf;--card:#fff;--acc:#1d4f7a;--acc2:#b45309;--ok:#1d6b3a;--warn:#9a5b00;--bad:#a8261c;--okbg:#e4f2e8;--warnbg:#fbefd9;--badbg:#f9e3e0;--soft:#eef2f6}
@media (prefers-color-scheme:dark){:root{--bg:#12171c;--fg:#e9edf1;--mut:#a3adb8;--line:#2c353e;--card:#1a2128;--acc:#8cc0ea;--acc2:#f2a65a;--ok:#7fd29a;--warn:#f0bf6a;--bad:#ff8d84;--okbg:#173322;--warnbg:#3a2d14;--badbg:#3e1f1c;--soft:#1f2933}}
*{box-sizing:border-box;min-width:0}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--fg);font:17px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:var(--acc)}
a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible,summary:focus-visible,label:focus-within{outline:3px solid var(--acc2);outline-offset:2px}
.skip{position:absolute;left:-999px}.skip:focus{left:8px;top:8px;background:var(--card);padding:8px;z-index:9}
header.top{display:flex;flex-wrap:wrap;gap:4px 18px;align-items:center;justify-content:space-between;max-width:900px;margin:0 auto;padding:12px 16px}
.brand{font-weight:800;font-size:20px;color:var(--fg);text-decoration:none;display:flex;gap:8px;align-items:center}
.brand svg{width:28px;height:28px}
nav{display:flex;overflow-x:auto;white-space:nowrap;scrollbar-width:none}nav a{margin-right:16px;font-size:15px;color:var(--mut);text-decoration:none;padding:6px 0}nav a[aria-current]{color:var(--fg);font-weight:600}
main{max-width:900px;margin:0 auto;padding:0 16px 28px}
h1{font-size:30px;line-height:1.2;margin:10px 0 8px}h2{font-size:22px;line-height:1.25;margin:32px 0 8px}h3{font-size:17px;margin:20px 0 6px}
.lead{color:var(--mut);margin:4px 0 16px;font-size:18px}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;margin:16px 0}
.tool{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px;margin:16px 0;min-height:260px}
.tool h2{margin:0 0 6px;font-size:19px}.tool h2:not(:first-child){margin-top:24px;padding-top:16px;border-top:1px solid var(--line)}
.stepn{display:inline-block;background:var(--acc);color:var(--card);border-radius:99px;width:26px;height:26px;text-align:center;font-size:15px;line-height:26px;margin-right:6px}
.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0 0}
.btn{appearance:none;border:1px solid var(--line);background:var(--card);color:var(--fg);border-radius:10px;padding:9px 14px;font:inherit;font-size:15px;cursor:pointer;text-decoration:none;display:inline-block;min-height:44px}
.btn.p{background:var(--acc);border-color:var(--acc);color:var(--card);font-weight:600}
.btn:disabled{opacity:.5;cursor:default}
.file{position:relative;overflow:hidden}.file input{position:absolute;inset:0;opacity:0;cursor:pointer}
textarea{width:100%;min-height:110px;font:14px/1.4 ui-monospace,Consolas,monospace;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--fg)}
select,input[type=text],input[type=number],input[type=date]{font:inherit;font-size:16px;padding:8px 10px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--fg);min-height:44px;max-width:100%}
.maps{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px 12px;margin:10px 0}
.maps label{font-size:14px;color:var(--mut);display:block}.maps select{width:100%}
.ok{color:var(--ok)}.warn{color:var(--warn)}.bad{color:var(--bad)}
.msg{border-radius:10px;padding:10px 12px;font-size:15px;margin:10px 0;background:var(--soft)}
.msg.warn{background:var(--warnbg);color:var(--fg)}.msg.bad{background:var(--badbg);color:var(--fg)}.msg.ok{background:var(--okbg);color:var(--fg)}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:10px;margin:12px 0}
.kpis div{border:1px solid var(--line);border-radius:12px;padding:12px;background:var(--bg)}
.kpis b{display:block;font-size:22px;line-height:1.15}.kpis span{font-size:14px;color:var(--mut)}
.kpis .hi{border-color:var(--acc2)}.kpis .hi b{color:var(--acc2)}
.chip{font-size:13px;font-weight:700;border-radius:10px;padding:2px 9px;display:inline-block;white-space:normal;min-width:7em;text-align:center}
.chip.ok{background:var(--okbg);color:var(--ok)}.chip.fixed{background:var(--okbg);color:var(--ok)}.chip.partial{background:var(--warnbg);color:var(--warn)}.chip.missing{background:var(--badbg);color:var(--bad)}
.tw{overflow-x:auto;margin:10px 0}
table{border-collapse:collapse;width:100%;font-size:15px}td,th{border-bottom:1px solid var(--line);padding:7px 8px;text-align:right;white-space:nowrap}
th:first-child,td:first-child{text-align:left}thead th{font-size:13px;color:var(--mut);font-weight:600;vertical-align:bottom;white-space:normal}
table.txt td,table.txt th{text-align:left;white-space:normal;vertical-align:top}
.cap{font-size:13px;color:var(--mut);margin:-4px 0 12px}
.list{padding-left:20px}.list li{margin:5px 0}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px;padding:0;list-style:none}
.grid a{display:block;height:100%;border:1px solid var(--line);border-radius:12px;padding:12px 14px;background:var(--card);text-decoration:none;color:var(--fg)}
.grid a b{color:var(--acc);display:block}.grid a span{font-size:14px;color:var(--mut)}
.muted{color:var(--mut)}.small{font-size:14px}
.note{background:var(--soft);border-radius:10px;padding:10px 12px;font-size:15px;margin:12px 0}
.partner{font-size:15px;border:1px dashed var(--line);border-radius:10px;padding:10px 12px;margin:12px 0}
details{margin:8px 0}summary{cursor:pointer;color:var(--acc);font-size:15px;min-height:32px}
footer{max-width:900px;margin:0 auto;padding:20px 16px 40px;border-top:1px solid var(--line);color:var(--mut);font-size:14px}
footer a{color:var(--mut)}
@media print{header.top,footer,.row,.noprint,nav,.partner,textarea,.maps{display:none!important}body{background:#fff;color:#000}.tool{border-color:#999}}
`;

const BRAND_SVG = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="3" width="20" height="26" rx="2" fill="#1d4f7a"/><rect x="7" y="8" width="12" height="2" fill="#fff"/><rect x="7" y="13" width="12" height="2" fill="#fff"/><rect x="7" y="18" width="6" height="2" fill="#fff"/><circle cx="22" cy="21" r="7" fill="#f2a65a"/><rect x="19" y="20" width="6" height="2.4" rx="1" fill="#17202a"/></svg>';

const NAV = [['/', 'Checker'], ['/brokers/', 'By broker'], ['/guides/', 'Guides'], ['/how-it-works/', 'How it works']];

/** Partner links ("finish your return in tax software"), shown only when the owner has set PARTNER_LINKS. */
export function partners(lead) {
  const list = Object.entries(MONEY.partners).filter(([, p]) => p && /^https:\/\//.test(p.url || ''));
  if (!list.length) return '';
  return `<div class="partner">${esc(lead)} ${list.map(([k, p]) => `<a href="${esc(p.url)}" rel="sponsored nofollow noopener" target="_blank" data-partner="${esc(k)}">${esc(p.name)}</a>`).join(' or ')}. <span class="muted small">Paid link: we may earn a commission if you buy. It does not change what the checker shows.</span></div>`;
}

/** A table. head: column titles; rows: arrays of cells (first cell is the row label). */
export function table(head, rows, caption, cls = '') {
  return `<div class="tw"><table${cls ? ` class="${cls}"` : ''}><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>${caption ? `<p class="cap">${caption}</p>` : ''}`;
}

export const NOT_ADVICE = `<p class="note"><b>Not tax advice.</b> ${SITE.name} checks numbers; it does not prepare or file returns. Rules can change and your situation may differ. For anything large or unclear, ask a tax professional. Form rules last checked against IRS pages on ${CHECKED}.</p>`;

/**
 * Full HTML page. o: path, title, description, body (main inner HTML), nav (active nav path),
 * tool (true = load the checker script), noindex, jsonld.
 */
export function page(o) {
  const url = SITE.url + o.path;
  const navHtml = NAV.map(([href, label]) => `<a href="${href}"${o.nav === href ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  return `<!doctype html>
<html lang="en-US">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.description)}">
<link rel="canonical" href="${esc(url)}">
${o.noindex ? '<meta name="robots" content="noindex">' : '<meta name="robots" content="max-image-preview:large">'}
${SITE.gscToken && o.path === '/' ? `<meta name="google-site-verification" content="${esc(SITE.gscToken)}">\n` : ''}<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(SITE.name)}">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.description)}">
<meta property="og:url" content="${esc(url)}">
<meta name="twitter:card" content="summary">
<meta name="theme-color" content="#1d4f7a">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
${GA_SNIPPET}<style>${CSS}</style>
${o.tool ? '<link rel="modulepreload" href="/assets/basis.js">\n<script type="module" src="/assets/app.js"></script>\n' : ''}${o.jsonld ? `<script type="application/ld+json">${JSON.stringify(o.jsonld).replace(/</g, '\\u003c')}</script>\n` : ''}</head>
<body>
<a class="skip" href="#main">Skip to the checker</a>
<header class="top"><a class="brand" href="/">${BRAND_SVG}${esc(SITE.name)}</a><nav aria-label="Main">${navHtml}</nav></header>
<main id="main">
${o.body}
</main>
<footer>
<p>${esc(SITE.name)} is a free checker for crypto sales on Form 1099-DA. It runs in your browser: your files are never uploaded. It is not tax advice and does not file anything; <a href="/how-it-works/">how it works and its sources are here</a>.</p>
<p><a href="/about/">About</a> · <a href="/privacy/">Privacy</a> · <a href="/brokers/">By broker</a> · <a href="/guides/">Guides</a> · © ${esc(SITE.owner)}</p>
</footer>
</body>
</html>
`;
}

export const BRAND_ICON = BRAND_SVG.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
