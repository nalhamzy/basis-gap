import { table } from '../layout.mjs';
import { IRS } from '../pages.mjs';
import * as B from '../basis.mjs';

const a = (href, text) => `<a href="${href}" rel="noopener">${text}</a>`;
const I8949 = IRS.i8949[1], DIGITAL = IRS.digital[1], UNDERSTAND = IRS.understand[1], I1099 = IRS.i1099da[1];
const TRANSCRIPT = ['IRS: Transcript types', 'https://www.irs.gov/individuals/transcript-types-for-individuals-and-ways-to-order-them', 'What the wage and income transcript shows, and from when'];
const EXTEND = ['IRS: Get an extension to file your tax return', 'https://www.irs.gov/filing/get-an-extension-to-file-your-tax-return', 'Extra time to file, not to pay'];

// Worked example, typed the way a reader would type it and run through the checker's own engine:
// one exchange that sends no form, two ether buys, two ether sales in 2026. Prices are made up.
export const SALES_CSV = `Applicable checkbox on Form 8949,Asset,Units,Date acquired,Date sold,Proceeds,Cost basis
,ETH,1,,2026-05-12,2600,
,ETH,1,,2026-10-08,3100,`;
export const RECORDS_CSV = `Date,Type,Asset,Quantity,Total cost USD,Price per unit USD,Account
2025-02-10,Buy,ETH,1.5,4050,,Exchange X
2026-03-05,Buy,ETH,1,2300,,Exchange X`;

export function example() {
  const s = B.readTable(SALES_CSV, B.SALE_FIELDS), l = B.readTable(RECORDS_CSV, B.LOT_FIELDS);
  const { lots, outs } = B.toLots(l.body, l.map);
  return B.reconcile(B.toSales(s.body, s.map), lots, { outs });
}

/** Form 8949 lines for a sale with no form: one per holding period, in box I (short) or L (long). */
export function linesFor(r) {
  return [['L', true], ['I', false]].map(([box, long]) => {
    const parts = r.parts.filter((p) => B.isLongTerm(p.date, r.sold) === long);
    const units = parts.reduce((t, p) => t + p.units, 0), basis = parts.reduce((t, p) => t + p.cost, 0);
    return { box, units, basis, proceeds: (r.proceeds * units) / r.units, acquired: parts.map((p) => p.date), sold: r.sold };
  }).filter((x) => x.units > 0);
}

const signed = (x) => (x < 0 ? `(${B.usd0(-x)})` : B.usd0(x));
const block = (csv) => `<div class="tw"><pre class="small">${csv}</pre></div>`;

export default {
  slug: 'no-1099-da-received',
  order: 1.5,
  published: '2027-01-01',
  title: 'No 1099-DA? How to Report Crypto Without the Form',
  description: 'Your crypto 1099-DA never came? When to stop waiting, how to see what the IRS has, and how to report the sales in box I or L, with a worked example.',
  h1: 'No 1099-DA came: how to report your crypto sales without it',
  card: 'When to stop waiting, what the IRS has, and boxes I and L with an example',
  lede: 'You can report crypto sales without a Form 1099-DA. Your own transaction history has what the return needs. Sales with no form go on Form 8949 in box I (held one year or less) or box L (held longer).',
  body: () => {
    const recs = example();
    const lines = recs.flatMap(linesFor);
    const sum = (k, f = () => true) => lines.filter(f).reduce((t, x) => t + x[k], 0);
    const net = sum('proceeds') - sum('basis');
    const gain = (box) => sum('proceeds', (x) => x.box === box) - sum('basis', (x) => x.box === box);
    return `<h2>Is it late, or is it not coming?</h2>
${table(['Your case', 'What to do'], [
    ['It is before February 16, 2027', 'Wait. Brokers have until that day to send the form for 2026 sales (<a href="/guides/when-do-1099-da-forms-come-out/">all the 2027 dates</a>)'],
    ['A US exchange, and February 16 has passed', 'Look in the account\'s tax documents and your spam folder, then ask the exchange whether it issued one. It may have an extension, in general to March 18'],
    ['A foreign exchange', `It may never come: you "may not receive a Form 1099-DA from that foreign broker" (${a(UNDERSTAND, 'IRS: Understanding your Form 1099-DA')}). Report from your records`],
    ['You traded from your own wallet on a decentralized exchange', `Do not count on one. Congress struck down the rule that would have made certain decentralized finance businesses report (${a(DIGITAL, 'IRS: Digital assets, T.D. 10021')})`],
    ['You only sold stablecoins or NFTs, in small amounts', `Brokers can leave out stablecoin sales of $10,000 or less and NFT sales of $600 or less for the year under optional methods (${a(I1099, '1099-DA instructions')}). You still report them`],
  ], '', 'txt')}
<p>In every row the sale itself is reported. The IRS says: "Receiving or not receiving a form does not determine whether a transaction must be reported" (${a(DIGITAL, 'IRS: Digital assets')}).</p>
<h2>Check whether the IRS has a form you have not seen</h2>
<p>A form that went to an old email address may still have been filed with the IRS. Your <b>wage and income transcript</b>, free in your IRS online account, "shows data from information returns we receive", including Forms 1099. For the current season it is generally available from the first week in February, and it only shows forms already filed with the IRS (${a(TRANSCRIPT[1], 'IRS: Transcript types')}). Brokers have until March 31 to file electronically, so an empty transcript in February proves nothing.</p>
<h2>How to report the sales</h2>
<ol class="list"><li><b>Download the full history</b> of the account, from your first purchase, not only 2026.</li>
<li><b>List each 2026 disposal:</b> selling for dollars, trading one coin for another, and spending coins. Buying, holding and moving coins between your own accounts are not sales, though coins used to pay a transfer fee may be.</li>
<li><b>Work out the proceeds.</b> What you received in dollars, minus the fees of the sale (${a(DIGITAL, 'IRS: Digital assets')}). For a trade into another coin, use the dollar value of what you received.</li>
<li><b>Work out the basis.</b> What you paid, plus the fees of buying. Unless you picked units in time, the oldest coins in that account are sold first (<a href="/guides/wallet-by-wallet-crypto-cost-basis/">account by account</a>).</li>
<li><b>Use box I or L.</b> These are for digital asset sales you cannot put in the other boxes "because you didn't receive a Form 1099-B or Form 1099-DA" (${a(I8949, 'Instructions for Form 8949')}). Do not use box C or F; those are not for digital assets.</li></ol>
<h2>A worked example with the checker</h2>
<p>Exchange X is foreign and sends no form. In 2026 you sold one ether twice. You can paste these two blocks into the <a href="/">checker</a> and get the same numbers. Step 1, the sales, in the layout of the <a href="/assets/template-1099-da.csv">blank template</a>:</p>
${block(SALES_CSV)}
<p>Step 2, your purchases:</p>
${block(RECORDS_CSV)}
<p>The checker uses the oldest ether first. The first sale takes one ether from the February 2025 purchase. The second takes the last half of that purchase and half of the March 2026 one, so it is split by how long each half was held:</p>
${table(['Sold', 'Ether', 'Bought', 'Form 8949 box', '(d) Proceeds', '(e) Basis', '(h) Gain or (loss)'], lines.map((x) => [B.fmtDate(x.sold), B.units(x.units), B.fmtDate(x.acquired[0]), x.box, B.usd0(x.proceeds), B.usd0(x.basis), signed(x.proceeds - x.basis)]), `Long-term (box L): ${signed(gain('L'))}. Short-term (box I): ${signed(gain('I'))}. Together ${signed(net)} on ${B.usd0(sum('proceeds'))} of sales. Prices are made up and fees are left out.`)}
<p><b>One thing to change by hand:</b> the checker is built for sales that are on a 1099-DA, so it shows box K for the first sale and H+K for the second. With no form, read K as L and H as I. The dates, basis and gain stay the same.</p>
<h2>If the form still has not come by April</h2>
<p>The IRS says to file on time "using the correct information from your records when you can determine the correct amount" (${a(DIGITAL, 'IRS: Digital assets')}). If your records are not ready by April 15, 2027, an extension gives you more time to file, but not more time to pay (${a(EXTEND[1], 'IRS: extensions')}).</p>
<h2>If it turns up after you filed</h2>
<p>Compare it with your return, sale by sale: units, date sold and proceeds. The IRS says to "determine whether you need to file an amended return" (${a(DIGITAL, 'IRS: Digital assets')}). Amounts that differ are the thing to look for. If only the box letter differs, ask your tax software or a tax professional whether anything has to change; the IRS pages we read do not say.</p>
<p>If a broker reported a sale that is missing from your return, the IRS can send a <a href="/guides/cp2000-crypto-missing-basis/">CP2000 notice</a>.</p>`;
  },
  faq: [
    ['Do I have to report crypto if I did not get a 1099-DA?', 'Yes, if you sold, traded or spent crypto, or earned it. The IRS says receiving or not receiving a form does not determine whether a transaction must be reported.'],
    ['Which Form 8949 box do I use with no 1099-DA?', 'Box I for coins held one year or less, box L for coins held more than one year. Boxes G, H, J and K are for sales that are on a 1099-DA, and boxes C and F are not for digital assets.'],
    ['Can I get a copy of my 1099-DA from the IRS?', 'Not the form itself. The wage and income transcript in your IRS online account shows data from the information returns the IRS has received. It can lag behind what brokers have sent you, so ask the exchange for the form.'],
    ['The exchange closed and I have no history. What can I do?', 'Collect what you can: confirmation emails, bank and card statements, and the public record of your wallet addresses. If you cannot support a basis, ask a tax professional before you file.'],
  ],
  related: ['/guides/when-do-1099-da-forms-come-out/', '/guides/form-8949-crypto-missing-basis/', '/guides/crypto-transferred-in-cost-basis/', '/guides/form-1099-da-missing-cost-basis/'],
  sources: [IRS.digital, IRS.understand, IRS.i8949, TRANSCRIPT, IRS.i1099da, EXTEND],
};
