// The checker. Runs only in the browser: files are read with FileReader and never sent anywhere.
import * as B from './basis.js';

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const $ = (sel, el = document) => el.querySelector(sel);

const LABELS = {
  sale: { asset: 'Asset (1a/1b)', units: 'Units (1c)', acquired: 'Date acquired (1d)', sold: 'Date sold (1e)', proceeds: 'Proceeds (1f)', basis: 'Cost basis (1g)', term: 'Short / long term', account: 'Account' },
  lot: { date: 'Date', type: 'Type (buy, receive…)', asset: 'Asset', units: 'Quantity', cost: 'Total cost in USD', price: 'Price per unit', fee: 'Fee', account: 'Account / wallet' },
};
const NEED = { sale: ['asset', 'sold', 'proceeds', 'basis'], lot: ['date', 'asset', 'units'] };
const RP2428 = 'https://www.irs.gov/pub/irs-drop/rp-24-28.pdf';

// sale: the one 1099-DA file. lots: one entry per records file (each file is one account unless it has an
// Account column). mode: 'account' (the IRS rule from 2025) or 'pooled' (old habit, to compare only).
const state = { sale: null, lots: [], rate: 0.22, mode: 'account', saleAccount: null, nextId: 1 };

function readerBlock(kind, title, help) {
  const sample = kind === 'sale' ? 'sample-1099-da.csv' : 'sample-records.csv';
  const template = kind === 'sale' ? 'template-1099-da.csv' : 'template-records.csv';
  return `<h2><span class="stepn">${kind === 'sale' ? 1 : 2}</span>${title}</h2>
<p class="small muted">${help}</p>
<div class="row">
<label class="btn p file">${kind === 'sale' ? 'Choose a CSV file' : 'Add CSV files'}<input type="file" accept=".csv,.txt,text/csv" data-file="${kind}"${kind === 'lot' ? ' multiple' : ''}></label>
<button class="btn" type="button" data-sample="${kind}" data-src="/assets/${sample}">Try sample data</button>
<a class="btn" href="/assets/${template}" download>Blank template</a>
<button class="btn" type="button" data-clear="${kind}" hidden>Clear</button>
</div>
<details data-paste="${kind}"><summary>Or paste the rows</summary><textarea aria-label="Paste CSV rows" data-text="${kind}" placeholder="Paste CSV text, header row first"></textarea></details>
<div data-status="${kind}" aria-live="polite"></div>`;
}

function mount(el) {
  el.innerHTML = `${readerBlock('sale', 'Your 1099-DA sales', 'Download the 1099-DA (or the gain and loss report behind it) from your broker as a CSV. Only a PDF? Copy the sales into the blank template, one row per sale. Nothing leaves your browser.')}
${readerBlock('lot', 'Your purchase records <span class="muted small">(optional)</span>', 'Your own history of buys, rewards, sends and receives: one file per wallet or account (an exchange\'s transaction history export, or the blank template), or one file with an Account column. Start with the account the 1099-DA came from, then add any account coins were moved in from.')}
<div data-results aria-live="polite"></div>`;
  el.addEventListener('change', async (e) => {
    const k = e.target.dataset.file;
    if (k && e.target.files.length) { for (const f of [...e.target.files]) load(k, await f.text(), f.name); e.target.value = ''; }
    if (e.target.dataset.map) {
      const [k2, id, field] = e.target.dataset.map.split(':');
      const s = k2 === 'sale' ? state.sale : state.lots.find((x) => x.id === Number(id));
      if (s) { s.map[field] = Number(e.target.value); refresh(el); }
    }
    if (e.target.dataset.rate) { state.rate = Number(e.target.value); refresh(el); }
    if (e.target.dataset.mode) { state.mode = e.target.value; refresh(el); }
    if (e.target.dataset.sacct) { state.saleAccount = e.target.value; refresh(el); }
  });
  el.addEventListener('input', (e) => {
    const k = e.target.dataset.text;
    if (k) { clearTimeout(e.target._t); e.target._t = setTimeout(() => load(k, e.target.value, 'pasted rows'), 300); }
  });
  el.addEventListener('click', async (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.sample) {
      const r = await fetch(t.dataset.src);
      if (t.dataset.sample === 'lot') state.lots = [];
      load(t.dataset.sample, await r.text(), 'sample data');
    }
    if (t.dataset.clear) {
      if (t.dataset.clear === 'sale') state.sale = null; else state.lots = [];
      $(`[data-text="${t.dataset.clear}"]`, el).value = '';
      refresh(el);
    }
    if (t.dataset.remove) { state.lots = state.lots.filter((x) => x.id !== Number(t.dataset.remove)); refresh(el); }
    if (t.dataset.export) download(B.toCSV(state.recs), 'basis-check.csv');
    if (t.dataset.print) window.print();
  });
  function load(kind, text, name) {
    const fields = kind === 'sale' ? B.SALE_FIELDS : B.LOT_FIELDS;
    const t = { ...B.readTable(text, fields), name, id: state.nextId++ };
    if (kind === 'sale') state.sale = t;
    else {
      const same = state.lots.findIndex((x) => x.name === name); // loading a file again replaces it
      if (same >= 0) state.lots[same] = t; else state.lots.push(t);
    }
    refresh(el);
  }
  refresh(el);
}

function mapUI(kind, s) {
  const opts = (sel) => `<option value="-1">(none)</option>${s.headers.map((h, i) => `<option value="${i}"${i === sel ? ' selected' : ''}>${esc(h || `Column ${i + 1}`)}</option>`).join('')}`;
  const missing = NEED[kind].filter((f) => s.map[f] < 0);
  return `<details${missing.length ? ' open' : ''}><summary>Columns we read${missing.length ? ` (${missing.length} not found: pick them)` : ''}</summary><div class="maps">${Object.keys(LABELS[kind]).map((f) => `<div><label for="m-${kind}-${s.id}-${f}">${LABELS[kind][f]}</label><select id="m-${kind}-${s.id}-${f}" data-map="${kind}:${s.id}:${f}">${opts(s.map[f])}</select></div>`).join('')}</div></details>`;
}

function lotStatus(s) {
  if (!s.headers.length) { s.items = []; s.outs = []; return `<p class="msg bad">${esc(s.name)}: empty, or not a CSV. <button class="btn" type="button" data-remove="${s.id}">Remove</button></p>`; }
  const r = B.toLots(s.body, s.map);
  // A file with no Account column (or a blank cell) is one account, named after the file.
  s.items = r.lots.map((l) => ({ ...l, account: l.account || s.name }));
  s.outs = r.outs.map((o) => ({ ...o, account: o.account || s.name }));
  const sk = r.skipped;
  const notes = [sk.out && `${sk.out} ${sk.out === 1 ? 'sale, send or convert' : 'sales, sends or converts'} (used to follow coins between accounts)`, sk.internal && `${sk.internal} ${sk.internal === 1 ? 'move' : 'moves'} inside the account`, sk.cash && `${sk.cash} cash ${sk.cash === 1 ? 'row' : 'rows'}`, sk.unknown && `${sk.unknown} ${sk.unknown === 1 ? 'row' : 'rows'} of a type we do not know (${r.unknownTypes.map(esc).join(', ')})`, sk.unreadable && `${sk.unreadable} rows without a date, asset or quantity`].filter(Boolean);
  const n = s.items.length;
  return `<p class="msg ${n ? 'ok' : 'bad'}">${esc(s.name)}: ${n} purchase${n === 1 ? '' : 's'}, reward${n === 1 ? '' : 's'} or transfer${n === 1 ? '' : 's'} in.${notes.length ? ` Also read: ${notes.join('; ')}.` : ''} <button class="btn" type="button" data-remove="${s.id}">Remove</button></p>${mapUI('lot', s)}`;
}

function refresh(el) {
  const sbox = $('[data-status="sale"]', el);
  $('[data-clear="sale"]', el).hidden = !state.sale;
  const s = state.sale;
  if (!s) sbox.innerHTML = '';
  else if (!s.headers.length) { s.items = []; sbox.innerHTML = '<p class="msg bad">That file is empty or is not a CSV.</p>'; }
  else {
    s.items = B.toSales(s.body, s.map);
    sbox.innerHTML = `<p class="msg ${s.items.length ? 'ok' : 'bad'}">${esc(s.name)}: ${s.items.length} sale${s.items.length === 1 ? '' : 's'} read${s.items.length ? '' : '. Check the columns below'}.</p>${mapUI('sale', s)}`;
  }
  $('[data-clear="lot"]', el).hidden = !state.lots.length;
  $('[data-status="lot"]', el).innerHTML = state.lots.map(lotStatus).join('');
  results($('[data-results]', el));
}

function matchUI(accounts, home, pooled) {
  const modeSel = `<label class="small">Match purchases to sales <select data-mode="1"><option value="account"${pooled ? '' : ' selected'}>account by account (the IRS rule from 2025)</option><option value="pooled"${pooled ? ' selected' : ''}>all accounts as one pile (old habit, to compare only)</option></select></label>`;
  const acctSel = !pooled && accounts.length > 1 ? `<label class="small">The 1099-DA is from <select data-sacct="1">${accounts.map((a) => `<option value="${esc(a.key)}"${a.key === home ? ' selected' : ''}>${esc(a.name)}</option>`).join('')}</select></label>` : '';
  const homeName = (accounts.find((a) => a.key === home) || {}).name;
  const note = pooled
    ? `<p class="msg warn"><b>Pooled view: not the rule for sales from 2025.</b> This treats every account you loaded as one pile. Since January 1, 2025 the IRS applies the basis rules wallet by wallet, account by account (<a href="${RP2428}" rel="noopener">Rev. Proc. 2024-28, section 2</a>; <a href="/guides/wallet-by-wallet-crypto-cost-basis/">our guide</a>). Use it only to compare.</p>`
    : accounts.length > 1 ? `<p class="small muted">Each 1099-DA sale uses only coins held in <b>${esc(homeName)}</b>, the earliest acquired first. Coins moved in from another account you loaded keep their cost and purchase date when the receive pairs with a send of the same coin (sent up to 7 days before, up to 2% fewer units received for a network fee).</p>` : '';
  return `<div class="row">${modeSel}${acctSel}</div>${note}`;
}

function results(box) {
  const sales = state.sale?.items;
  if (!sales || !sales.length) { box.innerHTML = ''; state.recs = null; return; }
  const lots = state.lots.flatMap((s) => s.items || []).sort((a, b) => a.date - b.date);
  const outs = state.lots.flatMap((s) => s.outs || []).sort((a, b) => a.date - b.date);
  const accounts = B.accountsOf(lots, outs);
  if (!accounts.some((a) => a.key === state.saleAccount)) state.saleAccount = B.guessSaleAccount(sales, lots);
  const pooled = state.mode === 'pooled';
  const recs = B.reconcile(sales, lots, { outs, pooled, saleAccount: state.saleAccount });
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
${lots.length ? matchUI(accounts, state.saleAccount, pooled) : ''}
${head}
<div class="kpis">
<div><b>${B.usd0(t.proceeds)}</b><span>Proceeds on the form</span></div>
<div><b>${B.usd0(t.irsGain)}</b><span>Gain if a blank basis counts as $0</span></div>
<div><b>${B.usd0(t.gain)}</b><span>Gain using your records where the form is blank${pooled ? ' (pooled view)' : ''}</span></div>
<div class="hi"><b>${B.usd0(Math.max(0, t.overstated))}</b><span>Gain overstated by a blank basis</span></div>
</div>
${t.overstated > 0 ? `<p class="small">${rateSel} → about <b>${B.usd0(t.taxAtRisk)}</b> of tax on gain you did not make. An illustration, not your tax bill: your real rate depends on your income, the holding period and your state.</p>` : ''}
${noUnits ? `<p class="msg warn">${noUnits} sale${noUnits === 1 ? ' has' : 's have'} no unit count, so we cannot match lots to ${noUnits === 1 ? 'it' : 'them'}. Pick the units column above.</p>` : ''}
${t.unknownUnits > 1e-9 ? `<p class="msg warn">${B.units(t.unknownUnits)} units sold have no known cost in your records. Coins received from another wallet need that wallet's history too, with the send: add that account's file.</p>` : ''}
<div class="tw"><table><thead><tr><th scope="col">Sale</th><th scope="col">Sold</th><th scope="col">Units</th><th scope="col">Proceeds</th><th scope="col">Basis on form</th><th scope="col">Basis from your records</th><th scope="col">Gain or loss</th><th scope="col">Form 8949 box</th><th scope="col">Status</th></tr></thead><tbody>
${recs.map((r) => { const st = B.statusOf(r); return `<tr><th scope="row">${esc(r.asset)}<span class="muted small"> · line ${r.line}</span></th><td>${B.fmtDate(r.sold)}</td><td>${B.units(r.units)}</td><td>${B.usd(r.proceeds)}</td><td>${r.basisStatus === 'missing' ? '<span class="muted">blank</span>' : B.usd(r.basis)}</td><td>${r.basisStatus === 'reported' ? '<span class="muted">not needed</span>' : r.est === null ? '–' : B.usd(r.est)}</td><td>${r.basisUsed === null ? `<span class="muted">${B.usd(r.proceeds)} if $0</span>` : B.usd(r.proceeds - r.basisUsed)}</td><td>${B.box8949(r)}</td><td><span class="chip ${st.key}">${esc(st.label)}</span></td></tr>`; }).join('')}
</tbody></table></div>
<p class="cap">Basis from your records: first in, first out within each asset, ${pooled ? 'across every account loaded (pooled view)' : 'inside the account the 1099-DA came from'}, from lots held there on the sale date. Lots used by earlier sales or sends are not used twice. Proceeds are left exactly as the form shows them.</p>
<div class="row noprint"><button class="btn p" type="button" data-export="1">Download the results (CSV)</button><button class="btn" type="button" data-print="1">Print</button></div>
<h3>What to do with this</h3>
<ol class="list">
<li>A sale whose basis was not reported to the IRS goes on <a href="/guides/form-8949-crypto-missing-basis/">Form 8949</a> in box H (short-term) or K (long-term). Enter the proceeds exactly as the form shows them in column (d) and your own basis in column (e).</li>
<li>"H+K" means the units came from lots of both ages: split that sale into a short-term line and a long-term line. "H or K" means we could not tell how long you held it: your own records decide.</li>
<li>A basis the form reported, even $0, goes in column (e) as shown; if it is wrong, the IRS instructions correct it with code B and an amount in column (g) (<a href="/guides/1099-da-zero-cost-basis/">a $0 basis, step by step</a>).</li>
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
