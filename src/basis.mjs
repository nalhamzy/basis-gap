// All the maths for BasisGap. Pure functions, no DOM, no network.
// The build uses it for the worked examples and the browser loads the same file as /assets/basis.js,
// so an example on a page and the checker cannot disagree.
//
// Flow: parseCSV -> detect columns -> toSales / toLots -> reconcile -> summary (+ toCSV for export).

const DAY = 86400000;

// ---------- CSV ----------

/** Parse CSV text into an array of string arrays. Handles quotes, "" escapes, CRLF, a BOM and ; or tab separators. */
export function parseCSV(text) {
  text = String(text || '').replace(/^﻿/, '');
  const first = text.split(/\r?\n/).find((l) => l.trim()) || '';
  const sep = [',', ';', '\t'].map((s) => [s, first.split(s).length]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = []; let row = []; let cell = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === sep) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((c) => c.trim() !== '')) rows.push(row);
      row = [];
    } else cell += ch;
  }
  row.push(cell);
  if (row.some((c) => c.trim() !== '')) rows.push(row);
  return rows.map((r) => r.map((c) => c.trim()));
}

/**
 * Many exports put a few lines of title text above the real header (Coinbase does).
 * Return the index of the first row that looks like a header for the given field patterns.
 */
export function findHeaderRow(rows, fields) {
  let best = 0, bestHits = -1;
  for (let i = 0; i < Math.min(rows.length, 15); i++) {
    const hits = Object.values(fields).filter((pats) => rows[i].some((h) => pats.some((p) => p.test(norm(h))))).length;
    if (hits > bestHits) { best = i; bestHits = hits; }
  }
  return best;
}

const norm = (h) => String(h || '').toLowerCase().replace(/[_\-.()]/g, ' ').replace(/\s+/g, ' ').trim();

// ---------- column detection ----------

/** Header patterns for a 1099-DA style list of sales. Box numbers from the IRS form are accepted too. */
export const SALE_FIELDS = {
  code: [/applicable checkbox/, /8949 (box|code|checkbox)/, /^(checkbox|box code)$/],
  asset: [/^1b\b/, /^1a\b/, /name of digital asset/, /\b(asset|currency|coin|token|symbol|ticker|digital asset)\b/, /description/, /\bname\b/],
  units: [/^1c\b/, /\b(units|quantity|qty|amount sold|number of units|shares)\b/],
  acquired: [/^1d\b/, /\b(date )?acquired\b/, /acquisition date/, /purchase date/, /\bopen(ed)? date\b/, /date bought/],
  sold: [/^1e\b/, /\b(date )?(sold|disposed|of sale|of disposition)\b/, /sale date/, /disposition date/, /\bclose(d)? date\b/],
  proceeds: [/^1f\b/, /\bproceeds\b/, /sales? price/],
  basis: [/^1g\b/, /cost or other basis/, /cost basis/, /\bbasis\b/, /\bcost\b/],
  reported: [/^2\b/, /basis reported/],
  term: [/^6\b/, /short.?term|long.?term|holding period|\bterm\b/],
  noncovered: [/^9\b/, /noncovered/],
  transferIn: [/^12a\b/, /transferred in/],
  account: [/\b(account|wallet|exchange|broker|source)\b/],
};

/** Header patterns for your own purchase records (lots). */
export const LOT_FIELDS = {
  date: [/\b(date|time|timestamp)\b/],
  type: [/\b(type|transaction type|kind|side|operation)\b/],
  asset: [/\b(asset|currency|coin|token|symbol|ticker)\b/],
  units: [/\b(quantity|qty|units|amount)\b/],
  cost: [/\btotal\b/, /\bcost\b/, /\bsubtotal\b/, /usd value|value usd|value \(usd\)/],
  price: [/spot price at|\bprice\b|rate/],
  fee: [/\bfees?\b/],
  account: [/\b(account|wallet|exchange|source)\b/],
};

/** Map each field to a column index (or -1). Earlier patterns win; a column is used once. */
export function detectColumns(headers, fields) {
  const H = headers.map(norm); const used = new Set(); const map = {};
  for (const [field, pats] of Object.entries(fields)) {
    map[field] = -1;
    for (const p of pats) {
      const i = H.findIndex((h, j) => !used.has(j) && p.test(h) && !(field === 'basis' && /gain|loss|reported|noncovered|transfer/.test(h)) && !(field === 'asset' && /^1a\b/.test(h) && headers.some((x) => /^1b\b/.test(norm(x)))) && !(field === 'cost' && /price/.test(h)) && !(field === 'price' && /currency/.test(h)) && !(field === 'units' && /price|usd|value/.test(h)) && !(field === 'asset' && /price|fee/.test(h)));
      if (i >= 0) { map[field] = i; used.add(i); break; }
    }
  }
  return map;
}

// ---------- values ----------

/** "$1,234.56" -> 1234.56; "(12.00)" -> -12; "" / "-" / "--" -> null. */
export function parseMoney(v) {
  if (v === null || v === undefined) return null;
  let s = String(v).trim();
  if (!s || /^(-+|n\/?a|none|null|unknown|—|–)$/i.test(s)) return null;
  const neg = /^\(.*\)$/.test(s) || /^-/.test(s.replace(/^[^\d(-]+/, ''));
  s = s.replace(/[^\d.,]/g, '');
  if (!s) return null;
  if (/^\d{1,3}(\.\d{3})+,\d{1,2}$/.test(s) || (/^\d+,\d{1,2}$/.test(s))) s = s.replace(/\./g, '').replace(',', '.'); // 1.234,56 or 12,5
  else s = s.replace(/,/g, '');
  const n = Number(s);
  return Number.isFinite(n) ? (neg ? -n : n) : null;
}

/** Parse a date to a UTC day number (ms at 00:00 UTC). "Various" -> 'various'. Unknown -> null. */
export function parseDate(v) {
  const s = String(v || '').trim();
  if (!s) return null;
  if (/^various$/i.test(s)) return 'various';
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3]);
  m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
  if (m) { let y = +m[3]; if (y < 100) y += 2000; return Date.UTC(y, +m[1] - 1, +m[2]); }
  const t = Date.parse(s);
  if (Number.isFinite(t)) { const d = new Date(t); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); }
  return null;
}

export const fmtDate = (d) => (d === 'various' ? 'Various' : d === null || d === undefined ? '' : new Date(d).toISOString().slice(0, 10));
export const usd = (n) => (n === null || n === undefined || !Number.isFinite(n) ? '–' : (n < 0 ? '-$' : '$') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
export const usd0 = (n) => (n === null || n === undefined || !Number.isFinite(n) ? '–' : (n < 0 ? '-$' : '$') + Math.round(Math.abs(n)).toLocaleString('en-US'));
export const units = (n) => (n === null || n === undefined ? '' : Number(n.toPrecision(10)).toLocaleString('en-US', { maximumFractionDigits: 8 }));

/** First word of an asset cell, upper-cased: "BTC", "Bitcoin (BTC)" -> "BTC", "0.5 ETH" -> "ETH". */
export function assetKey(v) {
  const s = String(v || '').trim();
  const paren = s.match(/\(([A-Za-z0-9.$]{2,12})\)/);
  if (paren) return paren[1].toUpperCase();
  const words = s.replace(/^[\d.,\s]+/, '').split(/[\s/,-]+/).filter(Boolean);
  return (words[0] || '').toUpperCase();
}

/** A leading number in an asset description ("0.5 BTC") is the unit count on some forms. */
const unitsInDesc = (v) => { const m = String(v || '').match(/^\s*([\d.,]+)\s+[A-Za-z]/); return m ? parseMoney(m[1]) : null; };

// ---------- sales (the 1099-DA rows) ----------

/**
 * Turn CSV rows into sales. map: column indexes from detectColumns(SALE_FIELDS).
 * basis: number, or null when blank. basisStatus: 'reported' | 'missing' | 'zero'.
 */
export function toSales(rows, map) {
  const get = (r, f) => (map[f] >= 0 ? r[map[f]] : '');
  const out = [];
  rows.forEach((r, i) => {
    const proceeds = parseMoney(get(r, 'proceeds'));
    const asset = assetKey(get(r, 'asset'));
    if (proceeds === null || !asset) return; // totals lines, notes, blank rows
    if (/^(total|subtotal|grand)/i.test(get(r, 'asset'))) return;
    const basis = parseMoney(get(r, 'basis'));
    const termRaw = norm(get(r, 'term'));
    const code = (String(get(r, 'code')).trim().toUpperCase().match(/^[GHJKY]$/) || [null])[0];
    out.push({
      id: out.length + 1,
      line: i + 1,
      asset,
      desc: get(r, 'asset') || asset,
      units: parseMoney(get(r, 'units')) ?? unitsInDesc(get(r, 'asset')),
      acquired: parseDate(get(r, 'acquired')),
      sold: parseDate(get(r, 'sold')),
      proceeds,
      basis,
      basisStatus: basis === null ? 'missing' : basis === 0 ? 'zero' : 'reported',
      code,
      formTerm: code === 'G' || code === 'H' ? 'short' : code === 'J' || code === 'K' ? 'long' : /short|^s$|^st$/.test(termRaw) ? 'short' : /long|^l$|^lt$/.test(termRaw) ? 'long' : null,
      transferIn: parseMoney(get(r, 'transferIn')),
      noncovered: /^(x|yes|y|true|1|checked)$/i.test(String(get(r, 'noncovered')).trim()),
      account: get(r, 'account'),
    });
  });
  return out;
}

// ---------- lots (your own purchase records) ----------

const INTERNAL = /\b(un)?staking transfer\b|\b(un)?wrap\b|\bstaking (deposit|withdrawal)\b/;
const INCOME = /\b(staking|reward|rewards|income|interest|learning|airdrop|mining|earn|inflation|bonus|cashback)\b/;
const BUY = /\b(buy|bought|purchase)\b/;
const TRANSFER_IN = /\b(receive|received|deposit|transfer in|incoming)\b/;
const OUT = /\b(sell|sold|send|sent|withdraw|withdrawal|convert|transfer out|spend|payment)\b/;
const SEND = /\b(send|sent|withdraw|withdrawal|transfer out)\b/;
const FIAT = new Set(['USD', 'EUR', 'GBP', 'CAD', 'AUD']);

/** What a record row is: 'buy' | 'income' | 'transfer' (in) | 'out' | 'internal' | 'unknown'. No type column = a buy. */
export function classify(type) {
  const t = norm(type);
  if (!t) return 'buy';
  if (INTERNAL.test(t)) return 'internal';
  if (INCOME.test(t) && !/transfer/.test(t)) return 'income';
  if (BUY.test(t)) return 'buy';
  if (OUT.test(t)) return 'out';
  if (TRANSFER_IN.test(t)) return 'transfer';
  return 'unknown';
}

/** What an outgoing row is: 'send' (coins moved out, maybe to your own wallet) or 'dispose' (sold, converted, spent). */
export function outKind(type) {
  return SEND.test(norm(type)) && !/\b(sell|sold|convert|spend|payment)\b/.test(norm(type)) ? 'send' : 'dispose';
}

/**
 * Turn your own records into purchase lots. Each lot: { asset, units, date, cost (USD, may be null), kind }.
 * kind: 'buy' (cost = total paid incl. fees), 'income' (basis = value when received), 'transfer' (cost unknown).
 * Sales, sends and converts are skipped (the 1099-DA already lists the sales), and so are cash rows
 * and moves inside one account (such as into staking). skipped counts each kind so the page can say so.
 * outs lists the sales, sends and converts ({ asset, units, date, kind: 'send' | 'dispose', account }):
 * the account-by-account match uses them to use up lots that left an account and to pair a send with
 * the receive at the other end.
 */
export function toLots(rows, map) {
  const get = (r, f) => (map[f] >= 0 ? r[map[f]] : '');
  const lots = []; const outs = []; const skipped = { out: 0, internal: 0, unknown: 0, cash: 0, unreadable: 0 }; const unknownTypes = new Set();
  for (const r of rows) {
    const asset = assetKey(get(r, 'asset'));
    const qty = parseMoney(get(r, 'units'));
    const date = parseDate(get(r, 'date'));
    if (!asset || qty === null || qty === 0 || date === null || date === 'various') { skipped.unreadable++; continue; }
    if (FIAT.has(asset)) { skipped.cash++; continue; }
    const kind = classify(get(r, 'type'));
    if (kind === 'out') { skipped.out++; outs.push({ asset, units: Math.abs(qty), date, kind: outKind(get(r, 'type')), account: get(r, 'account') }); continue; }
    if (kind === 'internal') { skipped.internal++; continue; }
    if (kind === 'unknown') { skipped.unknown++; unknownTypes.add(get(r, 'type')); continue; }
    let cost = parseMoney(get(r, 'cost'));
    const price = parseMoney(get(r, 'price'));
    if (cost !== null) cost = Math.abs(cost);
    if ((cost === null || cost === 0) && price !== null) cost = Math.abs(qty) * price + (kind === 'buy' ? Math.abs(parseMoney(get(r, 'fee')) || 0) : 0);
    if (kind === 'transfer') cost = null;
    lots.push({ asset, units: Math.abs(qty), date, cost, kind, account: get(r, 'account') });
  }
  lots.sort((a, b) => a.date - b.date);
  outs.sort((a, b) => a.date - b.date);
  return { lots, outs, skipped, unknownTypes: [...unknownTypes].slice(0, 6) };
}

// ---------- matching ----------

/** Long term means held more than one year: sold after the anniversary of the day after acquisition. */
export function isLongTerm(acquired, sold) {
  if (typeof acquired !== 'number' || typeof sold !== 'number') return null;
  const a = new Date(acquired);
  const anniversary = Date.UTC(a.getUTCFullYear() + 1, a.getUTCMonth(), a.getUTCDate());
  return sold > anniversary;
}

/** Account names are matched without case or outer spaces. A row with no account name belongs to account ''. */
export const accountKey = (a) => String(a ?? '').trim().toLowerCase();

/** Accounts found in your records, in order of first appearance: [{ key, name, rows }]. */
export function accountsOf(lots, outs = []) {
  const m = new Map();
  for (const x of [...lots, ...outs]) {
    const k = accountKey(x.account);
    if (!m.has(k)) m.set(k, { key: k, name: String(x.account ?? '').trim() || '(no account name)', rows: 0 });
    m.get(k).rows++;
  }
  return [...m.values()];
}

/**
 * Best guess at which account in your records the 1099-DA came from: the one holding the most of the
 * coins sold on the form (first one wins a tie). The page lets you change it.
 */
export function guessSaleAccount(sales, lots) {
  const sold = new Set(sales.map((s) => s.asset));
  const seen = new Map();
  for (const l of lots) {
    const k = accountKey(l.account);
    if (!seen.has(k)) seen.set(k, new Set());
    if (sold.has(l.asset)) seen.get(k).add(l.asset);
  }
  let best = '', n = -1;
  for (const [k, set] of seen) if (set.size > n) { best = k; n = set.size; }
  return best;
}

/**
 * Pair each receive (a 'transfer' lot) with the send at the other end: same coin, a different account,
 * sent from 1 day after to 7 days before the receive, and the units received equal to the units sent or
 * up to 2% fewer (a network fee). Closest date wins; a send is used once. Returns Map(lot index -> out index).
 */
export function linkTransfers(lots, outs) {
  const used = new Set(); const links = new Map();
  lots.forEach((l, i) => {
    if (l.kind !== 'transfer') return;
    let best = -1, bestGap = Infinity;
    outs.forEach((o, j) => {
      if (used.has(j) || o.kind !== 'send' || o.asset !== l.asset || accountKey(o.account) === accountKey(l.account)) return;
      const gap = l.date - o.date;
      if (gap < -DAY || gap > 7 * DAY) return;
      if (l.units > o.units * (1 + 1e-9) || l.units < o.units * 0.98) return;
      if (Math.abs(gap) < bestGap) { best = j; bestGap = Math.abs(gap); }
    });
    if (best >= 0) { used.add(best); links.set(i, best); }
  });
  return links;
}

/** Fill in the result fields for one sale from the lot pieces it used. */
function settle(s, parts) {
  let est = null, covered = 0;
  if (s.units > 0 && parts.length) {
    const known = parts.filter((p) => p.cost !== null);
    covered = known.reduce((t, p) => t + p.units, 0) / s.units;
    if (known.length) est = known.reduce((t, p) => t + p.cost, 0);
  }
  let basisUsed, basisSource;
  if (s.basisStatus === 'reported') { basisUsed = s.basis; basisSource = 'form'; }
  else if (est !== null && covered >= 0.9999) { basisUsed = est; basisSource = 'records'; }
  else if (est !== null) { basisUsed = est; basisSource = 'partial'; }
  else { basisUsed = s.basisStatus === 'zero' ? 0 : null; basisSource = 'none'; }
  return { ...s, parts, est, covered, basisUsed, basisSource };
}

const bySaleDate = (a, b) => (typeof a.sold === 'number' ? a.sold : 9e15) - (typeof b.sold === 'number' ? b.sold : 9e15) || a.id - b.id;

/**
 * Reconcile the 1099-DA sales against your lots, first in, first out.
 *
 * Default: account by account, the IRS rule for sales from January 1, 2025 (Treas. Reg. 1.1012-1(j),
 * Notice 2025-07 section 2, Rev. Proc. 2024-28 section 2, IRS digital asset FAQs 86, 87 and 92).
 * A sale uses only units held in the account the 1099-DA came from (opts.saleAccount, or a guess), the
 * earliest acquired first, whenever they arrived in that account. Every account keeps its own books:
 * sends, sales and converts in your records use up that account's lots (sales and converts in the
 * 1099-DA account are skipped, because the form already lists them). A receive paired with a send from
 * another account you loaded (linkTransfers) carries over the cost and acquisition dates of the units
 * the send used up; units received beyond what that account held, or a receive with no pair, have no
 * known cost.
 *
 * opts.pooled = true: the old habit, every lot of a coin in one pile whatever the account. Not the rule
 * for sales from 2025; kept only to compare.
 *
 * For sales the form already gives a basis, the form's basis is kept (and the lots are still used up, so
 * later sales don't reuse them). For a missing or zero basis, the matched lots give an estimate.
 * Returns sales with: est (estimated basis or null), covered (0..1 share of units matched to a known cost),
 * parts (lot pieces: {date, units, cost|null, kind}), basisUsed, basisSource ('form' | 'records' | 'partial' | 'none').
 */
export function reconcile(sales, lots, opts = {}) {
  const { pooled = false, outs = [], consumeReported = true } = opts;
  const order = [...sales].sort(bySaleDate);
  const res = new Map();
  const wants = (s) => s.units && s.units > 0 && (s.basisStatus !== 'reported' || consumeReported);

  if (pooled) {
    const pool = new Map();
    for (const l of lots) { if (!pool.has(l.asset)) pool.set(l.asset, []); pool.get(l.asset).push({ ...l, left: l.units }); }
    for (const s of order) {
      const parts = [];
      let want = s.units;
      if (wants(s)) {
        for (const lot of pool.get(s.asset) || []) {
          if (want <= 1e-12) break;
          if (lot.left <= 1e-12) continue;
          if (typeof s.sold === 'number' && lot.date > s.sold) break;
          const take = Math.min(lot.left, want);
          lot.left -= take; want -= take;
          parts.push({ date: lot.date, units: take, cost: lot.cost === null ? null : (lot.cost * take) / lot.units, kind: lot.kind });
        }
      }
      res.set(s.id, settle(s, parts));
    }
    return sales.map((s) => res.get(s.id));
  }

  const home = opts.saleAccount != null ? accountKey(opts.saleAccount) : guessSaleAccount(sales, lots);
  const books = new Map(); // account -> asset -> lots sorted by acquisition date
  const queue = (acct, asset) => {
    if (!books.has(acct)) books.set(acct, new Map());
    const b = books.get(acct);
    if (!b.has(asset)) b.set(asset, []);
    return b.get(asset);
  };
  const put = (acct, lot) => { const q = queue(acct, lot.asset); q.push(lot); q.sort((a, b) => a.date - b.date || a.avail - b.avail); };
  const takeFrom = (acct, asset, units, when) => {
    const parts = []; let want = units;
    for (const lot of queue(acct, asset)) {
      if (want <= 1e-12) break;
      if (lot.left <= 1e-12 || lot.avail > when) continue;
      const take = Math.min(lot.left, want);
      lot.left -= take; want -= take;
      parts.push({ date: lot.date, units: take, cost: lot.cost === null ? null : (lot.cost * take) / lot.units, kind: lot.kind });
    }
    return { parts, short: Math.max(0, want) };
  };

  const links = linkTransfers(lots, outs);
  const pairOf = new Map([...links].map(([i, j]) => [j, i]));
  const events = [];
  lots.forEach((l, i) => {
    if (links.has(i)) return; // arrives with its send
    events.push({ t: l.date, p: 0, run: () => put(accountKey(l.account), { ...l, avail: l.date, left: l.units }) });
  });
  outs.forEach((o, j) => {
    const from = accountKey(o.account);
    if (from === home && o.kind === 'dispose') return; // on the 1099-DA already
    events.push({ t: o.date, p: 1, run: () => {
      const { parts, short } = takeFrom(from, o.asset, o.units, o.date);
      if (!pairOf.has(j)) return;
      const l = lots[pairOf.get(j)];
      const to = accountKey(l.account), ratio = l.units / o.units, avail = Math.max(o.date, l.date);
      for (const p of parts) put(to, { asset: l.asset, date: p.date, avail, units: p.units * ratio, left: p.units * ratio, cost: p.cost === null ? null : p.cost * ratio, kind: p.kind });
      if (short > 1e-12) put(to, { asset: l.asset, date: l.date, avail, units: short * ratio, left: short * ratio, cost: null, kind: 'transfer' });
    } });
  });
  order.forEach((s, k) => events.push({ t: typeof s.sold === 'number' ? s.sold : 9e15, p: 2, k, sale: s }));
  events.sort((a, b) => a.t - b.t || a.p - b.p || (a.k ?? 0) - (b.k ?? 0));
  for (const e of events) {
    if (!e.sale) { e.run(); continue; }
    const s = e.sale;
    const parts = wants(s) ? takeFrom(home, s.asset, s.units, e.t).parts : [];
    res.set(s.id, settle(s, parts));
  }
  return sales.map((s) => res.get(s.id));
}

/** Short/long split of a reconciled sale's gain, using lot dates when the form has none. */
export function termSplit(r) {
  const gainOf = (proceeds, basis) => proceeds - (basis || 0);
  if (r.basisSource === 'form' || r.basisSource === 'none' || !r.parts.length) {
    const lt = r.formTerm ? r.formTerm === 'long' : isLongTerm(r.acquired, r.sold);
    const g = gainOf(r.proceeds, r.basisUsed);
    return lt ? { short: 0, long: g, unknownTerm: lt === null } : { short: g, long: 0, unknownTerm: lt === null };
  }
  let short = 0, long = 0, unknownTerm = false;
  for (const p of r.parts) {
    const share = p.units / r.units;
    const g = r.proceeds * share - (p.cost || 0);
    const lt = isLongTerm(p.date, r.sold);
    if (lt === null) unknownTerm = true;
    if (lt) long += g; else short += g;
  }
  const unmatched = 1 - r.parts.reduce((t, p) => t + p.units, 0) / r.units;
  if (unmatched > 1e-9) { short += r.proceeds * unmatched; unknownTerm = true; }
  return { short, long, unknownTerm };
}

/**
 * Totals.
 * irsGain: proceeds minus the basis on the form, with a blank basis counted as zero (what a
 *   computer match against the form would assume).
 * gain: proceeds minus the basis on the form, or your records where the form has none.
 * overstated: irsGain - gain. taxAtRisk: overstated x one rate the user picks (an illustration only).
 */
export function summary(recs, rate = 0.22) {
  const t = { sales: recs.length, proceeds: 0, reportedBasis: 0, missing: 0, zero: 0, missingProceeds: 0, irsGain: 0, gain: 0, fixedByRecords: 0, partial: 0, unresolved: 0, unknownUnits: 0, overstated: 0 };
  for (const r of recs) {
    t.proceeds += r.proceeds;
    t.irsGain += r.proceeds - (r.basisStatus === 'reported' ? r.basis : 0);
    if (r.basisStatus === 'reported') t.reportedBasis += r.basis;
    else {
      if (r.basisStatus === 'missing') t.missing++; else t.zero++;
      t.missingProceeds += r.proceeds;
      if (r.basisSource === 'records') t.fixedByRecords++;
      else if (r.basisSource === 'partial') t.partial++;
      else t.unresolved++;
      t.unknownUnits += r.units ? r.units * (1 - r.covered) : 0;
    }
    t.gain += r.proceeds - (r.basisUsed || 0);
  }
  t.overstated = t.irsGain - t.gain;
  t.taxAtRisk = Math.max(0, t.overstated) * rate;
  return t;
}

/**
 * Which Form 8949 box (tax year 2025 form) a reconciled sale belongs in.
 * G/J: basis reported to the IRS (short/long). H/K: on a 1099-DA without a reported basis. Returns
 * 'G' | 'J' | 'H' | 'K' | 'H+K' (lots of both ages: two lines) | 'H or K' (holding period unknown).
 */
export function box8949(r) {
  const rep = r.basisStatus !== 'missing';
  if (rep && r.formTerm) return r.formTerm === 'short' ? 'G' : 'J';
  if (!rep && r.formTerm && r.basisSource !== 'records' && r.basisSource !== 'partial') return r.formTerm === 'short' ? 'H' : 'K';
  const sp = termSplit(r);
  if (sp.unknownTerm && !r.formTerm) return rep ? 'G or J' : 'H or K';
  const hasS = Math.abs(sp.short) > 0.004 || (r.parts || []).some((p) => isLongTerm(p.date, r.sold) === false);
  const hasL = Math.abs(sp.long) > 0.004 || (r.parts || []).some((p) => isLongTerm(p.date, r.sold) === true);
  const [s, l] = rep ? ['G', 'J'] : ['H', 'K'];
  if (hasS && hasL) return `${s}+${l}`;
  return hasL ? l : s;
}

/** One-line plain status for a reconciled sale. */
export function statusOf(r) {
  if (r.basisStatus === 'reported') return { key: 'ok', label: 'Basis on form' };
  if (r.basisStatus === 'zero') return { key: r.basisSource === 'records' ? 'partial' : 'missing', label: r.basisSource === 'none' ? '$0 on form: check it' : '$0 on form; records differ' };
  if (r.basisSource === 'records') return { key: 'fixed', label: 'From your records' };
  if (r.basisSource === 'partial') return { key: 'partial', label: `${Math.round(r.covered * 100)}% found` };
  return { key: 'missing', label: 'Basis missing' };
}

/** CSV of the reconciliation, one row per sale, proceeds exactly as the form shows them. */
export function toCSV(recs) {
  const head = ['Line', 'Asset', 'Units', 'Date acquired', 'Date sold', 'Proceeds (as on form)', 'Basis on form', 'Basis from your records', 'Basis used', 'Basis source', 'Share of units with a known cost', 'Gain or loss', 'Short-term part', 'Long-term part'];
  const q = (v) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const n2 = (n) => (n === null || n === undefined || !Number.isFinite(n) ? '' : n.toFixed(2));
  const lines = [head.join(',')];
  for (const r of recs) {
    const split = termSplit(r);
    const acquired = r.basisSource === 'records' || r.basisSource === 'partial' ? (new Set(r.parts.map((p) => p.date)).size > 1 ? 'Various' : fmtDate(r.parts[0].date)) : fmtDate(r.acquired);
    lines.push([r.line, r.asset, r.units ?? '', acquired, fmtDate(r.sold), n2(r.proceeds), r.basisStatus === 'missing' ? '' : n2(r.basis), n2(r.est), n2(r.basisUsed), { form: 'form', records: 'your records', partial: 'your records (part)', none: 'not found' }[r.basisSource], `${Math.round((r.basisStatus === 'reported' ? 1 : r.covered) * 100)}%`, n2(r.proceeds - (r.basisUsed || 0)), n2(split.short), n2(split.long)].map(q).join(','));
  }
  return lines.join('\n') + '\n';
}

/** Read a whole file's text into sales or lots, choosing the header row and columns automatically. */
export function readTable(text, fields) {
  const rows = parseCSV(text);
  if (!rows.length) return { headers: [], body: [], map: {} };
  const h = findHeaderRow(rows, fields);
  const headers = rows[h];
  return { headers, body: rows.slice(h + 1), map: detectColumns(headers, fields) };
}

export const days = (a, b) => Math.round((b - a) / DAY);
