// The checker. Runs only in the browser: files are read with FileReader and never sent anywhere.
import * as B from './basis.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const $ = (sel, el = document) => el.querySelector(sel);

const LABELS = {
  sale: { asset: 'Asset (1a/1b)', units: 'Units (1c)', acquired: 'Date acquired (1d)', sold: 'Date sold (1e)', proceeds: 'Proceeds (1f)', basis: 'Cost basis (1g)', term: 'Short / long term', account: 'Account' },
  lot: { date: 'Date', type: 'Type (buy, receive…)', asset: 'Asset', units: 'Quantity', cost: 'Total cost in USD', price: 'Price per unit', fee: 'Fee', account: 'Account / wallet' },
};
const NEED = { sale: ['asset', 'sold', 'proceeds', 'basis'], lot: ['date', 'asset', 'units'] };

const state = { sale: null, lot: null, rate: 0.22 };

function readerBlock(kind, title, help) {
  const sample = kind === 'sale' ? 'sample-1099-da.csv' : 'sample-records.csv';
  const template = kind === 'sale' ? 'template-1099-da.csv' : 'template-records.csv';
  return `<h2><span class="stepn">${kind === 'sale' ? 1 : 2}</span>${title}</h2>
<p class="small muted">${help}</p>
<div class="row">
<label class="btn p file">Choose a CSV file<input type="file" accept=".csv,.txt,text/csv" data-file="${kind}"></label>
<button class="btn" type="button" data-sample="${kind}" data-src="/assets/${sample}">Try sample data</button>
<a class="btn" href="/assets/${template}" download>Blank template</a>
<button class="btn" type="button" data-clear="${kind}" hidden>Clear</button>
</div>
<details data-paste="${kind}"><summary>Or paste the rows</summary><textarea aria-label="Paste CSV rows" data-text="${kind}" placeholder="Paste CSV text, header row first"></textarea></details>
<div data-status="${kind}" aria-live="polite"></div>`;
}

function mount(el) {
  el.innerHTML = `${readerBlock('sale', 'Your 1099-DA sales', 'Download the 1099-DA (or the gain and loss report behind it) from your broker as a CSV. Only a PDF? Copy the sales into the blank template, one row per sale. Nothing leaves your browser.')}
${readerBlock('lot', 'Your purchase records <span class="muted small">(optional)</span>', 'Your own history of buys, rewards and transfers: an exchange\'s transaction history export, or the blank template. Add every account the coins passed through, oldest first is fine.')}
<div data-results aria-live="polite"></div>`;
  el.addEventListener('change', async (e) => {
    const k = e.target.dataset.file;
    if (k && e.target.files[0]) { const f = e.target.files[0]; load(k, await f.text(), f.name); e.target.value = ''; }
    if (e.target.dataset.map) { const [k2, field] = e.target.dataset.map.split(':'); state[k2].map[field] = Number(e.target.value); refresh(el); }
    if (e.target.dataset.rate) { state.rate = Number(e.target.value); refresh(el); }
  });
  el.addEventListener('input', (e) => {
    const k = e.target.dataset.text;
    if (k) { clearTimeout(e.target._t); e.target._t = setTimeout(() => load(k, e.target.value, 'pasted rows'), 300); }
  });
  el.addEventListener('click', async (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.sample) { const r = await fetch(t.dataset.src); load(t.dataset.sample, await r.text(), 'sample data'); }
    if (t.dataset.clear) { state[t.dataset.clear] = null; $(`[data-text="${t.dataset.clear}"]`, el).value = ''; refresh(el); }
    if (t.dataset.export) download(B.toCSV(state.recs), 'basis-check.csv');
    if (t.dataset.print) window.print();
  });
  function load(kind, text, name) {
    const fields = kind === 'sale' ? B.SALE_FIELDS : B.LOT_FIELDS;
    const t = B.readTable(text, fields);
    state[kind] = { ...t, name };
    refresh(el);
  }
  refresh(el);
}

function mapUI(kind) {
  const s = state[kind];
  const opts = (sel) => `<option value="-1">(none)</option>${s.headers.map((h, i) => `<option value="${i}"${i === sel ? ' selected' : ''}>${esc(h || `Column ${i + 1}`)}</option>`).join('')}`;
  const missing = NEED[kind].filter((f) => s.map[f] < 0);
  return `<details${missing.length ? ' open' : ''}><summary>Columns we read${missing.length ? ` (${missing.length} not found: pick them)` : ''}</summary><div class="maps">${Object.keys(LABELS[kind]).map((f) => `<div><label for="m-${kind}-${f}">${LABELS[kind][f]}</label><select id="m-${kind}-${f}" data-map="${kind}:${f}">${opts(s.map[f])}</select></div>`).join('')}</div></details>`;
}

function refresh(el) {
  for (const kind of ['sale', 'lot']) {
    const box = $(`[data-status="${kind}"]`, el);
    $(`[data-clear="${kind}"]`, el).hidden = !state[kind];
    const s = state[kind];
    if (!s) { box.innerHTML = ''; continue; }
    if (!s.headers.length) { box.innerHTML = '<p class="msg bad">That file is empty or is not a CSV.</p>'; continue; }
    if (kind === 'sale') {
      s.items = B.toSales(s.body, s.map);
      box.innerHTML = `<p class="msg ${s.items.length ? 'ok' : 'bad'}">${esc(s.name)}: ${s.items.length} sale${s.items.length === 1 ? '' : 's'} read${s.items.length ? '' : '. Check the columns below'}.</p>${mapUI(kind)}`;
    } else {
      const r = B.toLots(s.body, s.map);
      s.items = r.lots;
      const sk = r.skipped;
      const notes = [sk.out && `${sk.out} ${sk.out === 1 ? 'sale, send or convert' : 'sales, sends or converts'}`, sk.internal && `${sk.internal} ${sk.internal === 1 ? 'move' : 'moves'} inside the account`, sk.cash && `${sk.cash} cash ${sk.cash === 1 ? 'row' : 'rows'}`, sk.unknown && `${sk.unknown} ${sk.unknown === 1 ? 'row' : 'rows'} of a type we do not know (${r.unknownTypes.map(esc).join(', ')})`, sk.unreadable && `${sk.unreadable} rows without a date, asset or quantity`].filter(Boolean);
      box.innerHTML = `<p class="msg ${s.items.length ? 'ok' : 'bad'}">${esc(s.name)}: ${s.items.length} purchase${s.items.length === 1 ? '' : 's'}, reward${s.items.length === 1 ? '' : 's'} or transfer${s.items.length === 1 ? '' : 's'} in.${notes.length ? ` Skipped: ${notes.join('; ')}.` : ''}</p>${mapUI(kind)}`;
    }
  }
  results($('[data-results]', el));
}

function results(box) {
  const sales = state.sale?.items;
  if (!sales || !sales.length) { box.innerHTML = ''; state.recs = null; return; }
  const lots = state.lot?.items || [];
  const recs = B.reconcile(sales, lots);
  state.recs = recs;
  const t = B.summary(recs, state.rate);
  const noUnits = sales.filter((s) => s.basisStatus !== 'reported' && !s.units).length;
  const gap = t.missing + t.zero;
  const pl = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const cover = lots.length ? (t.unresolved || t.partial ? ` Your records cover ${t.fixedByRecords} fully${t.partial ? ` and ${t.partial} in part` : ''}; ${t.unresolved} still ${t.unresolved === 1 ? 'has' : 'have'} none.` : ' Your records cover all of them.') : ' Add your purchase records in step 2 to work out the basis.';
  const head = gap === 0
    ? '<p class="msg ok"><b>Every sale has a cost basis on the form.</b> Check the dates and amounts against your own records anyway: a basis on the form can still be wrong, for example after a transfer.</p>'
    : `<p class="msg ${t.unresolved ? 'bad' : 'warn'}"><b>${t.missing ? `${t.missing} of ${t.sales} sales ${t.missing === 1 ? 'has' : 'have'} no cost basis on the form` : ''}${t.missing && t.zero ? ', and ' : ''}${t.zero ? `${pl(t.zero, 'sale shows', 'sales show')} a basis of $0` : ''}.</b>${cover}</p>`;
  const rateSel = `<label class="small">Illustrate at a tax rate of <select data-rate="1">${[0.1, 0.12, 0.15, 0.2, 0.22, 0.24, 0.32, 0.35, 0.37].map((r) => `<option value="${r}"${r === state.rate ? ' selected' : ''}>${Math.round(r * 100)}%</option>`).join('')}</select></label>`;
  box.innerHTML = `<h2><span class="stepn">3</span>What the form shows, and what your records say</h2>
${head}
<div class="kpis">
<div><b>${B.usd0(t.proceeds)}</b><span>Proceeds on the form</span></div>
<div><b>${B.usd0(t.irsGain)}</b><span>Gain if a blank basis counts as $0</span></div>
<div><b>${B.usd0(t.gain)}</b><span>Gain using your records where the form is blank</span></div>
<div class="hi"><b>${B.usd0(Math.max(0, t.overstated))}</b><span>Gain overstated by a blank basis</span></div>
</div>
${t.overstated > 0 ? `<p class="small">${rateSel} → about <b>${B.usd0(t.taxAtRisk)}</b> of tax on gain you did not make. An illustration, not your tax bill: your real rate depends on your income, the holding period and your state.</p>` : ''}
${noUnits ? `<p class="msg warn">${noUnits} sale${noUnits === 1 ? ' has' : 's have'} no unit count, so we cannot match lots to ${noUnits === 1 ? 'it' : 'them'}. Pick the units column above.</p>` : ''}
${t.unknownUnits > 0 ? `<p class="msg warn">${B.units(t.unknownUnits)} units sold have no known cost in your records. Coins received from another wallet need the cost from wherever you first bought them: add that account's history too.</p>` : ''}
<div class="tw"><table><thead><tr><th scope="col">Sale</th><th scope="col">Sold</th><th scope="col">Units</th><th scope="col">Proceeds</th><th scope="col">Basis on form</th><th scope="col">Basis from your records</th><th scope="col">Gain or loss</th><th scope="col">Form 8949 box</th><th scope="col">Status</th></tr></thead><tbody>
${recs.map((r) => { const st = B.statusOf(r); return `<tr><th scope="row">${esc(r.asset)}<span class="muted small"> · line ${r.line}</span></th><td>${B.fmtDate(r.sold)}</td><td>${B.units(r.units)}</td><td>${B.usd(r.proceeds)}</td><td>${r.basisStatus === 'missing' ? '<span class="muted">blank</span>' : B.usd(r.basis)}</td><td>${r.basisStatus === 'reported' ? '<span class="muted">not needed</span>' : r.est === null ? '–' : B.usd(r.est)}</td><td>${r.basisUsed === null ? `<span class="muted">${B.usd(r.proceeds)} if $0</span>` : B.usd(r.proceeds - r.basisUsed)}</td><td>${B.box8949(r)}</td><td><span class="chip ${st.key}">${esc(st.label)}</span></td></tr>`; }).join('')}
</tbody></table></div>
<p class="cap">Basis from your records: first in, first out within each asset, from lots acquired on or before the sale date. Lots used by earlier sales are not used twice. Proceeds are left exactly as the form shows them.</p>
<div class="row noprint"><button class="btn p" type="button" data-export="1">Download the results (CSV)</button><button class="btn" type="button" data-print="1">Print</button></div>
<h3>What to do with this</h3>
<ol class="list">
<li>A sale whose basis was not reported to the IRS goes on <a href="/guides/form-8949-crypto-missing-basis/">Form 8949</a> in box H (short-term) or K (long-term). Enter the proceeds exactly as the form shows them in column (d) and your own basis in column (e).</li>
<li>"H+K" means the units came from lots of both ages: split that sale into a short-term line and a long-term line. "H or K" means we could not tell how long you held it: your own records decide.</li>
<li>A basis the form reported, even $0, goes in column (e) as shown; if it is wrong, the IRS instructions correct it with code B and an amount in column (g).</li>
<li>Keep the records behind every basis you enter: trade confirmations, exchange exports, wallet addresses.</li>
<li>Already got an IRS letter? Read <a href="/guides/cp2000-crypto-missing-basis/">what a CP2000 notice means</a>.</li>
</ol>`;
}

function download(text, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
  a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

for (const el of document.querySelectorAll('[data-tool="checker"]')) mount(el);
