import fs from 'node:fs';
import { table } from '../layout.mjs';
import { IRS } from '../pages.mjs';
import * as B from '../basis.mjs';

const a = (href, text) => `<a href="${href}" rel="noopener">${text}</a>`;
const FORM = IRS.f1099da[1], I1099 = IRS.i1099da[1], I8949 = IRS.i8949[1], UNDERSTAND = IRS.understand[1];
const sample = (f) => fs.readFileSync(new URL(`../../samples/${f}`, import.meta.url), 'utf8');

// The worked example reads the checker's own sample files with the checker's own engine.
function example() {
  const s = B.readTable(sample('sample-1099-da.csv'), B.SALE_FIELDS);
  const l = B.readTable(sample('sample-records.csv'), B.LOT_FIELDS);
  const sales = B.toSales(s.body, s.map);
  const { lots, outs } = B.toLots(l.body, l.map);
  const [r] = B.reconcile(sales, lots, { outs });
  return { r, raw: s.body[0], head: s.headers };
}

export default {
  slug: 'how-to-read-form-1099-da',
  order: 8,
  published: '2026-12-15',
  updated: '2026-12-18',
  title: 'How to Read Form 1099-DA: Every Box Explained',
  description: 'Form 1099-DA box by box: what each box shows, which ones go on Form 8949, and what a blank box 1g, code Y or a checked box 9 means for your crypto sales.',
  h1: 'How to read Form 1099-DA, box by box',
  card: 'Every box on the crypto broker form, and what to copy to Form 8949',
  lede: 'Form 1099-DA has more than 25 boxes, but only a handful decide how a sale goes on your return. Here is each one in the IRS\'s own words, and what you do with it.',
  body: () => {
    const { r } = example();
    const split = B.termSplit(r);
    const dates = [...new Set(r.parts.map((p) => B.fmtDate(p.date)))];
    return `<h2>The five boxes that decide your Form 8949 line</h2>
${table(['Box', 'Why it matters'], [
    ['Applicable checkbox on Form 8949', 'A letter that "Indicates where to report this transaction on Form 8949". G, H, J or K name the Form 8949 box; Y means the broker could not tell short-term from long-term (<a href="/guides/form-1099-da-codes-g-h-j-k-y/">the codes</a>)'],
    ['1f Proceeds', 'What goes in Form 8949 column (d), exactly as shown'],
    ['1g Cost or other basis', 'Blank: work out your basis from your records. Any entry, including $0, was reported to the IRS as your basis'],
    ['2 Check if basis reported to IRS', 'Checked: the basis in 1g went to the IRS, so the sale goes in box G or J'],
    ['9 Noncovered security', 'Checked: boxes 1d, 1g, 1h, 1i, 2 and 6 may be blank'],
  ], 'Quotes from the recipient instructions printed on Form 1099-DA (2026).', 'txt')}
<h2>Every box</h2>
${table(['Box', 'What it shows', 'What you do with it'], [
    ['Account number', 'An account or other number the broker gave your account', 'Tells you which account the sales came from. Since 2025 basis is worked out <a href="/guides/wallet-by-wallet-crypto-cost-basis/">account by account</a>, so start from this account\'s history'],
    ['Applicable checkbox on Form 8949', 'Where to report the sale on Form 8949', 'Pick the Form 8949 box: G, H, J or K. Y: your own records decide H or K'],
    ['1a', 'The Digital Token Identifier Foundation (DTIF) code for the asset', 'Nothing on your return'],
    ['1b', 'The name of the digital asset', 'Part of column (a), the description'],
    ['1c', 'The number of units sold, exchanged or otherwise disposed of', 'Part of column (a). You need it to match the units to your purchases'],
    ['1d', 'The original date acquired. May be blank if box 9 is checked, the units were bought on several dates, or the date was unknown to the broker', 'Column (b). If blank, take the date from your records ("Various" when several lots)'],
    ['1e', 'The sale or disposition date', 'Column (c)'],
    ['1f', 'Total proceeds: cash, services, digital assets or other property received', 'Column (d), as shown'],
    ['1g', 'The cost or other basis. Blank: "you will need to determine your basis based on your own books and records"', 'Blank: your own basis in column (e), box H or K. An amount (even $0): that amount in column (e), box G or J, corrected with <a href="/guides/1099-da-zero-cost-basis/">code B</a> if wrong'],
    ['1h', 'Accrued market discount, for digital assets that are also debt instruments', 'If filled in, see the Form 8949 instructions'],
    ['1i', 'Wash sale loss disallowed, for digital assets that are also stock or securities', 'If filled in, see the Form 8949 instructions'],
    ['2', 'Checked: the basis in 1g was reported to the IRS, and box 6 shows short-term or long-term', 'Box G or J. With no adjustment needed you may be able to report directly on Schedule D'],
    ['3a, 3b', 'Option premium adjustment; qualified opportunity fund', 'If filled in, see the Form 8949 instructions'],
    ['4', 'Backup withholding', '"Include this amount on your income tax return as tax withheld"'],
    ['5', 'Checked: no loss based on the proceeds from a change in control or capital structure', 'If filled in, see the Form 8949 instructions'],
    ['6', 'Short-term, long-term, or Ordinary. May be blank if box 9 is checked', 'Short-term: one year or less. Ordinary checked: special rules may apply'],
    ['7', 'Checked: you only received cash', 'Nothing to do'],
    ['8', 'Checked: you gave the broker acquisition information and it relied on it', 'The basis in 1g came from what you told the broker: check it against your records'],
    ['9', 'Checked: a noncovered security; 1d, 1g, 1h, 1i, 2 and 6 may be blank', 'Expect to supply the basis and dates yourself (<a href="/guides/form-1099-da-missing-cost-basis/">why</a>)'],
    ['10, 13', 'Reserved', 'Nothing'],
    ['11a, 11b', 'Qualifying stablecoins or specified NFTs reported as one yearly total, and the number of transactions', 'One line covers many sales'],
    ['11c', 'Proceeds from the first sale of NFTs you created or minted', 'Reported apart from 1f'],
    ['12a, 12b', 'Units transferred into the account at the broker, and the transfer-in date', 'The broker may not know these units\' cost: bring it from the account they came from (<a href="/guides/crypto-transferred-in-cost-basis/">transferred coins</a>)'],
    ['14 to 16', 'State and local tax information', 'Your state return'],
  ], `Column 2 summarises the Instructions for Recipient on ${a(FORM, 'Form 1099-DA (2026)')}. Column 3 follows the ${a(I8949, 'Instructions for Form 8949')}. If the broker used the optional method for stablecoins or NFTs, many of these boxes may be blank.`, 'txt')}
<h2>A worked example: one line of the sample form</h2>
<p>The first sale on the checker's <a href="/assets/sample-1099-da.csv">sample 1099-DA</a> reads: code Y, 1b Bitcoin (BTC), 1c 0.5, 1d blank, 1e 03/10/2026, 1f ${B.usd0(r.proceeds)}, 1g blank, box 2 not checked, box 9 checked. Read box by box:</p>
<ul class="list"><li><b>Box 9 checked, 1g blank:</b> noncovered, and no basis went to the IRS. You supply it: box H or K.</li>
<li><b>Code Y, 1d blank:</b> the broker does not know when you bought. Your records decide short-term or long-term.</li>
<li><b>Your records</b> (the <a href="/assets/sample-records.csv">sample history</a>): in that exchange account, the earliest bitcoin acquired were 0.2 moved in from another exchange, bought ${dates[0]}, and 0.3 bought ${dates[1]}. Together they cost ${B.usd0(r.est)}, and both were held more than a year.</li></ul>
${table(['Form 8949 column', 'Enter'], [
    ['Box', B.box8949(r)],
    ['(a) Description', '0.5 BTC'],
    ['(b) Date acquired', 'Various'],
    ['(c) Date sold or disposed of', '03/10/2026'],
    ['(d) Proceeds', B.usd0(r.proceeds)],
    ['(e) Cost or other basis', B.usd0(r.est)],
    ['(h) Gain or (loss)', B.usd0(split.long + split.short)],
  ], 'Worked out by the checker\'s engine from the two sample files. Left blank, the basis would count as $0 and the whole ' + B.usd0(r.proceeds) + ' would look like gain.', 'txt')}
<p>Load your own form into the <a href="/">checker</a> to get this for every sale at once, with a CSV you can use for Form 8949.</p>
<h2>If something on the form is wrong</h2>
<p>Ask the broker for a corrected form: the IRS says "We can't correct your Form 1099-DA" (${a(UNDERSTAND, 'Understanding your Form 1099-DA')}). Proceeds go in column (d) as the form shows them unless you actually received more (${a(I8949, 'Instructions for Form 8949')}); a wrong reported basis is fixed with <a href="/guides/1099-da-zero-cost-basis/">code B in column (g)</a>.</p>`;
  },
  faq: [
    ['I got a Form 1099-DA. Do I answer Yes to the digital asset question on Form 1040?', 'The form says that if you received one, you "generally sold, exchanged, or otherwise disposed of a financial interest in a digital asset" and should check the "Yes" box next to the question on page 1 of Form 1040.'],
    ['Box 1g is blank. Is my basis zero?', 'No. A blank box means no basis was reported, and you work it out from your own records. Only an entry in the box, including $0, was reported to the IRS as your basis.'],
    ['Why does my form show code Y?', 'The broker uses Y when it cannot tell whether the sale belongs in box H or box K because the holding period is unknown. Your purchase dates decide.'],
  ],
  related: ['/guides/when-do-1099-da-forms-come-out/', '/guides/form-1099-da-codes-g-h-j-k-y/', '/guides/1099-da-zero-cost-basis/', '/guides/form-8949-crypto-missing-basis/', '/guides/form-1099-da-missing-cost-basis/'],
  sources: [IRS.f1099da, IRS.i1099da, IRS.i8949, IRS.understand],
};
