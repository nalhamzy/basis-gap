// The maths, pinned to a case worked out by hand (see the comments), plus the parsers.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as B from '../src/basis.mjs';

const read = (f) => fs.readFileSync(new URL(`../samples/${f}`, import.meta.url), 'utf8');
const near = (a, b, msg) => assert.ok(Math.abs(a - b) < 0.005, `${msg}: ${a} != ${b}`);

test('CSV parser: quotes, escaped quotes, CRLF, BOM, semicolons', () => {
  assert.deepEqual(B.parseCSV('﻿a,b\r\n"1,000","say ""hi"""\r\n'), [['a', 'b'], ['1,000', 'say "hi"']]);
  assert.deepEqual(B.parseCSV('a;b\n1;2\n'), [['a', 'b'], ['1', '2']]);
  assert.deepEqual(B.parseCSV('a,b\n\n1,2'), [['a', 'b'], ['1', '2']]);
});

test('money and dates', () => {
  assert.equal(B.parseMoney('$1,234.56'), 1234.56);
  assert.equal(B.parseMoney('(12.00)'), -12);
  assert.equal(B.parseMoney('-$5'), -5);
  assert.equal(B.parseMoney(''), null);
  assert.equal(B.parseMoney('--'), null);
  assert.equal(B.parseMoney('1.234,56'), 1234.56);
  assert.equal(B.parseMoney('$0.00'), 0);
  assert.equal(B.fmtDate(B.parseDate('03/10/2026')), '2026-03-10');
  assert.equal(B.fmtDate(B.parseDate('2026-03-10T23:59:59Z')), '2026-03-10');
  assert.equal(B.fmtDate(B.parseDate('2026-03-10 12:00:00 UTC')), '2026-03-10');
  assert.equal(B.parseDate('Various'), 'various');
  assert.equal(B.parseDate('soon'), null);
});

test('asset names', () => {
  assert.equal(B.assetKey('Bitcoin (BTC)'), 'BTC');
  assert.equal(B.assetKey('0.5 ETH'), 'ETH');
  assert.equal(B.assetKey('sol'), 'SOL');
});

test('holding period: long term only after more than one year', () => {
  const d = B.parseDate;
  assert.equal(B.isLongTerm(d('2025-01-01'), d('2026-01-01')), false);
  assert.equal(B.isLongTerm(d('2025-01-01'), d('2026-01-02')), true);
  assert.equal(B.isLongTerm(null, d('2026-01-02')), null);
});

test('the sample 1099-DA is read: header found below the title lines, total line dropped', () => {
  const t = B.readTable(read('sample-1099-da.csv'), B.SALE_FIELDS);
  for (const f of ['code', 'asset', 'units', 'acquired', 'sold', 'proceeds', 'basis', 'reported', 'term', 'noncovered', 'transferIn']) assert.ok(t.map[f] >= 0, `no column for ${f}`);
  const sales = B.toSales(t.body, t.map);
  assert.equal(sales.length, 4);
  assert.deepEqual(sales.map((s) => s.basisStatus), ['missing', 'reported', 'missing', 'zero']);
  assert.deepEqual(sales.map((s) => s.asset), ['BTC', 'ETH', 'BTC', 'SOL']);
  assert.deepEqual(sales.map((s) => s.code), ['Y', 'G', 'Y', 'G']);
  assert.equal(sales[2].transferIn, 0.2);
  assert.ok(sales[0].noncovered);
});

test('the sample records become lots: buys at cost, staking at value received, receives with no cost; sends kept as outs', () => {
  const t = B.readTable(read('sample-records.csv'), B.LOT_FIELDS);
  const { lots, outs, skipped } = B.toLots(t.body, t.map);
  assert.equal(lots.length, 6);
  assert.equal(skipped.out, 2);
  assert.deepEqual(lots.map((l) => l.kind), ['buy', 'buy', 'buy', 'transfer', 'buy', 'income']);
  assert.equal(lots[3].cost, null);
  assert.equal(lots[5].cost, 1200); // 10 SOL x $120 when received
  assert.deepEqual(outs.map((o) => `${o.kind}:${o.asset}:${o.units}:${o.account}`), ['send:BTC:0.2:Old exchange', 'send:BTC:0.1:Sample Exchange']);
});

// Hand-worked case, account by account (the IRS rule for sales from 2025). The 1099-DA is from "Sample Exchange".
//  Sample Exchange holds BTC: 0.2 received 2025-07-01 from "Old exchange", where it was bought 2023-03-01
//  (0.4 for $9,600, so 0.2 cost $4,800); 0.3 bought 2024-01-05 for $13,500; 0.3 bought 2025-06-01 for $31,500.
//  Earliest acquired first, whenever it arrived (IRS FAQs 86, 87, 92).
//  Sale 1: 0.5 BTC sold 2026-03-10 for $30,000, basis blank. 0.2 ($4,800) + 0.3 ($13,500) = $18,300 basis,
//          gain $11,700, all long term (box K).
//  Send:   0.1 BTC leaves Sample Exchange 2026-05-20 and uses up 0.1 of the 2025-06-01 lot.
//  Sale 3: 0.2 BTC sold 2026-08-15 for $11,000, basis blank. The 0.2 left of the 2025-06-01 lot = $21,000,
//          a $10,000 loss, long term (box K).
//  Sale 2: 2 ETH, basis $4,200 on the form, gain $800.
//  Sale 4: 10 SOL, basis $0 on the form. Staking income 10 SOL at $120 = $1,200 basis, gain $300.
//  Gain a match against the form would assume: 30,000 + 800 + 11,000 + 1,500 = $43,300.
//  Gain with the records: 11,700 + 800 - 10,000 + 300 = $2,800. Overstated by $40,500.
//  The old pooled view (every account one pile, sends ignored) gives 15,900 + 800 + 2,000 + 300 = $19,000.
function inputs() {
  const s = B.readTable(read('sample-1099-da.csv'), B.SALE_FIELDS);
  const l = B.readTable(read('sample-records.csv'), B.LOT_FIELDS);
  return { sales: B.toSales(s.body, s.map), ...B.toLots(l.body, l.map) };
}
function worked(opts = {}) {
  const { sales, lots, outs } = inputs();
  return B.reconcile(sales, lots, { outs, ...opts });
}

test('the account the 1099-DA came from is guessed from the coins it sold', () => {
  const { sales, lots, outs } = inputs();
  assert.equal(B.guessSaleAccount(sales, lots), 'sample exchange');
  assert.deepEqual(B.accountsOf(lots, outs).map((a) => `${a.name}:${a.rows}`), ['Old exchange:2', 'Sample Exchange:6']);
});

test('account-by-account FIFO matches the hand-worked case', () => {
  const r = worked();
  near(r[0].est, 18300, 'sale 1 basis'); assert.equal(r[0].basisSource, 'records'); near(r[0].covered, 1, 'sale 1 covered');
  assert.deepEqual(r[0].parts.map((p) => B.fmtDate(p.date)), ['2023-03-01', '2024-01-05']);
  assert.equal(r[1].basisSource, 'form'); near(r[1].basisUsed, 4200, 'sale 2 basis');
  assert.equal(r[2].basisSource, 'records'); near(r[2].basisUsed, 21000, 'sale 3 basis');
  assert.equal(r[3].basisSource, 'records'); near(r[3].basisUsed, 1200, 'sale 4 basis');
  const split = B.termSplit(r[0]);
  near(split.long, 11700, 'sale 1 long'); near(split.short, 0, 'sale 1 short');
  assert.deepEqual(worked({ saleAccount: ' SAMPLE exchange ' }).map((x) => x.est), r.map((x) => x.est));
});

test('totals match the hand-worked case', () => {
  const t = B.summary(worked(), 0.22);
  near(t.proceeds, 47500, 'proceeds');
  near(t.irsGain, 43300, 'gain the form implies');
  near(t.gain, 2800, 'gain with records');
  near(t.overstated, 40500, 'overstated');
  near(t.taxAtRisk, 8910, 'tax illustration at 22%');
  assert.equal(t.missing, 2); assert.equal(t.zero, 1);
  assert.equal(t.fixedByRecords, 3); assert.equal(t.partial, 0); assert.equal(t.unresolved, 0);
  near(t.unknownUnits, 0, 'units with no known cost');
});

test('the pooled view is kept only to compare, and gives the old one-pile answer', () => {
  const r = worked({ pooled: true });
  near(r[0].est, 14100, 'sale 1 basis from the Old exchange lot');
  near(r[2].est, 9000, 'sale 3 basis');
  near(B.summary(r).gain, 19000, 'pooled gain');
});

test('a coin held in another account is never used for the sale (the wallet-by-wallet guide example)', () => {
  const d = B.parseDate;
  const sales = [{ id: 1, line: 1, asset: 'BTC', units: 1, sold: d('2026-05-01'), acquired: null, proceeds: 90000, basis: null, basisStatus: 'missing' }];
  const lots = [
    { asset: 'BTC', units: 1, date: d('2021-03-01'), cost: 50000, kind: 'buy', account: 'My wallet' },
    { asset: 'BTC', units: 1, date: d('2023-01-10'), cost: 17000, kind: 'buy', account: 'Exchange' },
  ];
  near(B.reconcile(sales, lots, { saleAccount: 'Exchange' })[0].est, 17000, 'account by account');
  near(B.reconcile(sales, lots, { pooled: true })[0].est, 50000, 'pooled');
  assert.equal(B.reconcile(sales, lots, { saleAccount: 'Nowhere' })[0].basisSource, 'none');
});

test('a transfer carries cost and purchase date to the receiving account; a coin paid as a network fee takes its share', () => {
  const d = B.parseDate;
  const sales = [{ id: 1, line: 1, asset: 'ETH', units: 0.99, sold: d('2026-02-01'), acquired: null, proceeds: 2970, basis: null, basisStatus: 'missing', formTerm: null }];
  const lots = [
    { asset: 'ETH', units: 1, date: d('2022-01-01'), cost: 1000, kind: 'buy', account: 'Wallet' },
    { asset: 'ETH', units: 0.99, date: d('2026-01-11'), cost: null, kind: 'transfer', account: 'Broker' },
  ];
  const outs = [{ asset: 'ETH', units: 1, date: d('2026-01-10'), kind: 'send', account: 'Wallet' }];
  assert.deepEqual([...B.linkTransfers(lots, outs)], [[1, 0]]);
  const [r] = B.reconcile(sales, lots, { outs, saleAccount: 'Broker' });
  near(r.est, 990, 'basis carried over'); assert.equal(r.basisSource, 'records');
  assert.equal(B.fmtDate(r.parts[0].date), '2022-01-01');
  assert.equal(B.box8949(r), 'K'); // held since 2022, although it reached the broker in 2026
  const [unpaired] = B.reconcile(sales, lots, { saleAccount: 'Broker' });
  assert.equal(unpaired.basisSource, 'none'); // no send loaded: cost unknown
});

test('a receive with no matching send has no known cost: the sale is only partly found', () => {
  const d = B.parseDate;
  const sales = [{ id: 1, line: 1, asset: 'BTC', units: 0.2, sold: d('2026-08-15'), acquired: null, proceeds: 11000, basis: null, basisStatus: 'missing' }];
  const lots = [
    { asset: 'BTC', units: 0.1, date: d('2025-06-01'), cost: 10500, kind: 'buy', account: 'X' },
    { asset: 'BTC', units: 0.1, date: d('2025-07-01'), cost: null, kind: 'transfer', account: 'X' },
  ];
  const outs = [{ asset: 'BTC', units: 0.5, date: d('2025-07-01'), kind: 'send', account: 'Y' }]; // too many units to be this receive
  const [r] = B.reconcile(sales, lots, { outs });
  assert.equal(r.basisSource, 'partial'); near(r.covered, 0.5, 'covered'); near(r.basisUsed, 10500, 'basis');
});

test('coins sent out of the sale account are used up there, oldest first', () => {
  const d = B.parseDate;
  const sales = [{ id: 1, line: 1, asset: 'BTC', units: 1, sold: d('2026-03-01'), acquired: null, proceeds: 90000, basis: null, basisStatus: 'missing' }];
  const lots = [
    { asset: 'BTC', units: 1, date: d('2024-01-01'), cost: 10000, kind: 'buy', account: 'X' },
    { asset: 'BTC', units: 1, date: d('2025-01-01'), cost: 30000, kind: 'buy', account: 'X' },
  ];
  const outs = [{ asset: 'BTC', units: 1, date: d('2025-12-01'), kind: 'send', account: 'X' }, { asset: 'BTC', units: 1, date: d('2025-12-02'), kind: 'dispose', account: 'X' }];
  near(B.reconcile(sales, lots, { outs })[0].est, 30000, 'the send used the 2024 lot; the sale row is the 1099-DA itself');
});

test('a coin that reached the account after the sale is never used', () => {
  const d = B.parseDate;
  const sales = [{ id: 1, line: 1, asset: 'BTC', units: 1, sold: d('2026-03-01'), acquired: null, proceeds: 90000, basis: null, basisStatus: 'missing' }];
  const lots = [
    { asset: 'BTC', units: 1, date: d('2020-01-01'), cost: 7000, kind: 'buy', account: 'Wallet' },
    { asset: 'BTC', units: 1, date: d('2026-03-05'), cost: null, kind: 'transfer', account: 'Broker' },
  ];
  const outs = [{ asset: 'BTC', units: 1, date: d('2026-03-04'), kind: 'send', account: 'Wallet' }];
  assert.equal(B.reconcile(sales, lots, { outs, saleAccount: 'Broker' })[0].basisSource, 'none');
});

test('outgoing rows: sends and withdrawals can be transfers, sales and converts cannot', () => {
  assert.equal(B.outKind('Send'), 'send');
  assert.equal(B.outKind('Withdrawal'), 'send');
  assert.equal(B.outKind('Advanced Trade Sell'), 'dispose');
  assert.equal(B.outKind('Convert'), 'dispose');
});

test('a lot bought after the sale date is never used', () => {
  const sales = [{ id: 1, line: 1, asset: 'BTC', units: 1, sold: B.parseDate('2026-01-10'), acquired: null, proceeds: 100, basis: null, basisStatus: 'missing' }];
  const lots = [{ asset: 'BTC', units: 1, date: B.parseDate('2026-02-01'), cost: 50, kind: 'buy' }];
  const [r] = B.reconcile(sales, lots);
  assert.equal(r.basisSource, 'none');
  assert.equal(r.est, null);
});

test('with no records, nothing is invented: missing stays missing', () => {
  const s = B.readTable(read('sample-1099-da.csv'), B.SALE_FIELDS);
  const r = B.reconcile(B.toSales(s.body, s.map), []);
  const t = B.summary(r);
  near(t.overstated, 0, 'no records, no change');
  assert.equal(t.unresolved, 3);
});

test('export keeps proceeds exactly as on the form and marks the basis source', () => {
  const csv = B.toCSV(worked());
  const rows = B.parseCSV(csv);
  assert.equal(rows.length, 5);
  assert.equal(rows[1][5], '30000.00');
  assert.equal(rows[1][9], 'your records');
  assert.equal(rows[1][3], 'Various');
  assert.equal(rows[1][11], '11700.00');
  assert.equal(rows[2][9], 'form');
  assert.equal(rows[3][9], 'your records');
});

test('a Coinbase-style transaction history is read: title lines skipped, types sorted, cash and internal moves ignored', () => {
  const t = B.readTable(read('sample-coinbase-style-history.csv'), B.LOT_FIELDS);
  assert.equal(t.headers[1], 'Timestamp');
  assert.equal(t.headers[t.map.price], 'Price at Transaction');
  assert.equal(t.headers[t.map.cost], 'Total (inclusive of fees and/or spread)');
  const { lots, outs, skipped, unknownTypes } = B.toLots(t.body, t.map);
  assert.deepEqual(lots.map((l) => `${l.kind}:${l.asset}:${l.cost}`), ['buy:BTC:13500', 'buy:BTC:31500', 'transfer:BTC:null', 'income:SOL:1200']);
  assert.deepEqual(outs.map((o) => `${o.kind}:${o.asset}:${o.units}`), ['send:BTC:0.1', 'dispose:ETH:1']);
  assert.deepEqual(skipped, { out: 2, internal: 1, unknown: 1, cash: 1, unreadable: 0 });
  assert.deepEqual(unknownTypes, ['Mystery Thing']);
});

test('record types', () => {
  assert.equal(B.classify('Advanced Trade Sell'), 'out');
  assert.equal(B.classify('Rewards Income'), 'income');
  assert.equal(B.classify('Retail Unstaking Transfer'), 'internal');
  assert.equal(B.classify(''), 'buy');
  assert.equal(B.classify('Recurring Buy'), 'buy');
});

test('Form 8949 box for each sale', () => {
  const r = worked();
  assert.equal(B.box8949(r[0]), 'K'); // 2023 and 2024 lots: long term
  assert.equal(B.box8949(r[1]), 'G');
  assert.equal(B.box8949(r[2]), 'K'); // the 2025-06-01 lot, sold 2026-08-15
  assert.equal(B.box8949(r[3]), 'G'); // $0 was reported to the IRS as basis
  assert.equal(B.box8949(worked({ pooled: true })[0]), 'K');
});

test('a missing basis with no records and no term on the form: H or K', () => {
  const sales = [{ id: 1, line: 1, asset: 'BTC', units: 1, sold: B.parseDate('2026-03-01'), acquired: null, proceeds: 100, basis: null, basisStatus: 'missing', formTerm: null }];
  assert.equal(B.box8949(B.reconcile(sales, [])[0]), 'H or K');
});

test('a sale made from lots of both ages is split: H+K', () => {
  const d = B.parseDate;
  const sales = [{ id: 1, line: 1, asset: 'BTC', units: 2, sold: d('2026-03-01'), acquired: null, proceeds: 180000, basis: null, basisStatus: 'missing', formTerm: null }];
  const lots = [
    { asset: 'BTC', units: 1, date: d('2024-01-01'), cost: 40000, kind: 'buy' },
    { asset: 'BTC', units: 1, date: d('2026-01-01'), cost: 90000, kind: 'buy' },
  ];
  assert.equal(B.box8949(B.reconcile(sales, lots)[0]), 'H+K');
});
