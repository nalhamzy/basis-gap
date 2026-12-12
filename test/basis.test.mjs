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

test('the sample records become lots: buys at cost, staking at value received, receives with no cost, sends skipped', () => {
  const t = B.readTable(read('sample-records.csv'), B.LOT_FIELDS);
  const { lots, skipped } = B.toLots(t.body, t.map);
  assert.equal(lots.length, 5);
  assert.equal(skipped.out, 1);
  assert.deepEqual(lots.map((l) => l.kind), ['buy', 'buy', 'transfer', 'buy', 'income']);
  assert.equal(lots[2].cost, null);
  assert.equal(lots[4].cost, 1200); // 10 SOL x $120 when received
});

// Hand-worked case:
//  Sale 1: 0.5 BTC sold 2026-03-10 for $30,000, basis blank.
//          FIFO: 0.3 BTC bought 2024-01-05 for $13,500 + 0.2 of the 0.3 bought 2025-06-01 for $31,500 ($21,000)
//          = $34,500 basis, a $4,500 loss. Long part: 18,000 - 13,500 = +4,500. Short part: 12,000 - 21,000 = -9,000.
//  Sale 2: 2 ETH, basis $4,200 on the form, gain $800.
//  Sale 3: 0.2 BTC sold 2026-08-15 for $11,000, basis blank. Lots left: 0.1 of the 2025-06-01 buy ($10,500)
//          and 0.1 of a 2025-07-01 receive with no known cost. Half found: basis used $10,500, gain $500.
//  Sale 4: 10 SOL, basis $0 on the form. Staking income 10 SOL at $120 = $1,200 basis, gain $300.
//  Gain a match against the form would assume: 30,000 + 800 + 11,000 + 1,500 = $43,300.
//  Gain with the records: -4,500 + 800 + 500 + 300 = -$2,900. Overstated by $46,200.
function worked() {
  const s = B.readTable(read('sample-1099-da.csv'), B.SALE_FIELDS);
  const l = B.readTable(read('sample-records.csv'), B.LOT_FIELDS);
  return B.reconcile(B.toSales(s.body, s.map), B.toLots(l.body, l.map).lots);
}

test('FIFO reconciliation matches the hand-worked case', () => {
  const r = worked();
  near(r[0].est, 34500, 'sale 1 basis'); assert.equal(r[0].basisSource, 'records'); near(r[0].covered, 1, 'sale 1 covered');
  assert.equal(r[1].basisSource, 'form'); near(r[1].basisUsed, 4200, 'sale 2 basis');
  assert.equal(r[2].basisSource, 'partial'); near(r[2].covered, 0.5, 'sale 3 covered'); near(r[2].basisUsed, 10500, 'sale 3 basis');
  assert.equal(r[3].basisSource, 'records'); near(r[3].basisUsed, 1200, 'sale 4 basis');
  const split = B.termSplit(r[0]);
  near(split.long, 4500, 'sale 1 long'); near(split.short, -9000, 'sale 1 short');
});

test('totals match the hand-worked case', () => {
  const t = B.summary(worked(), 0.22);
  near(t.proceeds, 47500, 'proceeds');
  near(t.irsGain, 43300, 'gain the form implies');
  near(t.gain, -2900, 'gain with records');
  near(t.overstated, 46200, 'overstated');
  near(t.taxAtRisk, 10164, 'tax illustration at 22%');
  assert.equal(t.missing, 2); assert.equal(t.zero, 1);
  assert.equal(t.fixedByRecords, 2); assert.equal(t.partial, 1); assert.equal(t.unresolved, 0);
  near(t.unknownUnits, 0.1, 'units with no known cost');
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
  assert.equal(rows[2][9], 'form');
  assert.equal(rows[3][9], 'your records (part)');
});

test('a Coinbase-style transaction history is read: title lines skipped, types sorted, cash and internal moves ignored', () => {
  const t = B.readTable(read('sample-coinbase-style-history.csv'), B.LOT_FIELDS);
  assert.equal(t.headers[1], 'Timestamp');
  assert.equal(t.headers[t.map.price], 'Price at Transaction');
  assert.equal(t.headers[t.map.cost], 'Total (inclusive of fees and/or spread)');
  const { lots, skipped, unknownTypes } = B.toLots(t.body, t.map);
  assert.deepEqual(lots.map((l) => `${l.kind}:${l.asset}:${l.cost}`), ['buy:BTC:13500', 'buy:BTC:31500', 'transfer:BTC:null', 'income:SOL:1200']);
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
  assert.equal(B.box8949(r[0]), 'H+K'); // 2024 lot is long term, 2025 lot short term
  assert.equal(B.box8949(r[1]), 'G');
  assert.equal(B.box8949(r[2]), 'K'); // both lots were held over a year, even the one with no known cost
  assert.equal(B.box8949(r[3]), 'G'); // $0 was reported to the IRS as basis
});

test('a missing basis with no records and no term on the form: H or K', () => {
  const sales = [{ id: 1, line: 1, asset: 'BTC', units: 1, sold: B.parseDate('2026-03-01'), acquired: null, proceeds: 100, basis: null, basisStatus: 'missing', formTerm: null }];
  assert.equal(B.box8949(B.reconcile(sales, [])[0]), 'H or K');
});
