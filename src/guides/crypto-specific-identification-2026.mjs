import { table } from '../layout.mjs';
import { IRS } from '../pages.mjs';
import { isLongTerm, usd0 } from '../basis.mjs';

const NOTICE = IRS.n2620[1];
const OLD = IRS.n2507[1];
const FAQ = IRS.faq2[1];
const a = (href, text) => `<a href="${href}" rel="noopener">${text}</a>`;

// Worked example: three ether lots in one exchange account, two ether sold in 2026.
const LOTS = [
  { label: 'Lot 1', date: '2024-01-15', cost: 2300 },
  { label: 'Lot 2', date: '2024-03-12', cost: 3900 },
  { label: 'Lot 3', date: '2026-02-03', cost: 2600 },
];
const SOLD = '2026-11-20';
const PRICE = 3000;
const t = (d) => Date.parse(`${d}T00:00:00Z`);
const result = (picked) => {
  let short = 0, long = 0;
  for (const l of picked) { const g = PRICE - l.cost; if (isLongTerm(t(l.date), t(SOLD))) long += g; else short += g; }
  return { basis: picked.reduce((s, l) => s + l.cost, 0), short, long };
};

export default {
  slug: 'crypto-specific-identification-2026',
  order: 7,
  published: '2026-12-13',
  updated: '2027-01-01',
  title: 'Crypto Specific Identification: 2026 Sales, 2027 Rule',
  description: 'HIFO or specific lots for crypto: your own dated records count for exchange sales through December 31, 2026. From 2027 the broker must be told. Example.',
  h1: 'Picking which coins you sold: specific identification for 2026 and 2027',
  card: 'FIFO, HIFO and standing orders for 2026 sales, and the 2027 rule',
  lede: 'You can choose which units of a coin count as sold, for example the ones that cost the most. For coins at an exchange or other broker, a choice written in your own books counts for sales through December 31, 2026. For sales from January 1, 2027 the broker has to have it. Either way it must exist by the time of each sale, not at tax time.',
  body: () => {
    const fifo = result([LOTS[0], LOTS[1]]);
    const high = result([LOTS[1], LOTS[2]]);
    const row = (name, r) => [name, usd0(r.basis), usd0(PRICE * 2 - r.basis), usd0(r.short), usd0(r.long)];
    return `<h2>The default: first in, first out in each account</h2>
<p>If you do not identify units, the units sold are the earliest ones acquired in that same wallet or account (${a(FAQ, 'IRS FAQs 86, 87 and 92')}). The account is what counts, not all your coins together: see <a href="/guides/wallet-by-wallet-crypto-cost-basis/">wallet-by-wallet basis</a>.</p>
<h2>Coins at an exchange or other broker</h2>
<p>The regulation wants you to tell the broker which units you are selling. Many brokers were not ready to take that instruction, so the IRS allowed another way for 2025 (${a(OLD, 'Notice 2025-07')}) and, in March 2026, extended it for a year (${a(NOTICE, 'Notice 2026-20')}). The relief period ran from January 1, 2025 to December 31, 2026 (${a(NOTICE, 'section 3.03')}).</p>
${table(['', 'Sales through December 31, 2026', 'Sales from January 1, 2027'], [
    ['Pick specific units', `Either tell the broker, or identify them on your own books and records, no later than the date and time of the sale (${a(NOTICE, 'section 4.02(1)')})`, `Tell the broker, no later than the date and time of the sale (${a(FAQ, 'IRS FAQ 85')})`],
    ['Standing order (for example "highest cost first")', `Can be recorded in your own books and records, before the units are sold (${a(NOTICE, 'section 4.02(2)')})`, `Must be in place with the broker by the time of the sale, using the broker's identifiers (${a(FAQ, 'IRS FAQ 88')})`],
    ['Broker offers only one method', `Not binding on you if you identified units in your own records in time (${a(NOTICE, 'section 4.03')})`, `That method "is treated as a standing order or instruction, and you may not use any other method" (${a(FAQ, 'IRS FAQ 89')})`],
    ['No choice made in time', 'First in, first out in that account', 'First in, first out in that account'],
  ], 'The 2027 column is the regular rule. We found no further extension when we checked the IRS digital assets page on January 1, 2027.', 'txt')}
<p><b>Why you may read something else:</b> the IRS FAQ page was last updated on June 29, 2026 and still describes the relief as covering 2025 only. The IRS digital assets page, updated December 23, 2026, lists Notice 2026-20 as extending it "through Dec. 31, 2026" (${a(IRS.digital[1], 'IRS: Digital assets')}). An earlier version of this page followed the FAQ; it was corrected on December 18, 2026.</p>
<h2>What to write down, and when</h2>
<ul class="list"><li><b>For one sale:</b> the units you are selling, by something like purchase date and time or purchase price, enough "to identify the basis and holding period" (${a(NOTICE, 'section 4.02(1)')}).</li>
<li><b>As a standing order:</b> a rule that settles which units go, written before the sales it covers. For example (our wording, not an IRS form): "From January 5, 2026, every sale of ETH from my Exchange A account uses the units with the highest purchase price first, until I change this entry."</li>
<li><b>Date it</b> and keep it with the account's history. You have to be able to show it existed before the sale.</li>
<li><b>It cannot be backdated.</b> Choosing HIFO in tax software after a sale does not identify units for that sale. Without a record made in time, that sale is first in, first out.</li></ul>
<p>If you used the Rev. Proc. 2024-28 safe harbor for coins held before 2025, its requirements must be met before you rely on this relief (${a(NOTICE, 'section 4.04')}).</p>
<h2>Your 1099-DA may show different units</h2>
<p>The relief is for your return, not for the broker's form. For 2026 sales, the notice says the acquisition date and basis the broker reports "may not match the lot identification and basis" in your books (${a(NOTICE, 'section 2')}). If you made a valid identification in your own records, the units in your records are the ones sold "regardless of whether the information reported by the broker to the taxpayer matches" (${a(NOTICE, 'section 4.05')}). If you told the broker which units to sell instead, the units you gave the broker are the ones sold.</p>
<p>So a different basis on the form is not always a mistake. Keep the dated record that explains it. The notice does not say how to show the difference on <a href="/guides/form-8949-crypto-missing-basis/">Form 8949</a>; check that with your tax software or a tax professional.</p>
<h2>Coins in your own wallet</h2>
<p>For a wallet you control, you identify the particular units "on your books and records" by the time of the sale (${a(FAQ, 'IRS FAQ 82')}). Without that, it is first in, first out within that wallet (${a(FAQ, 'IRS FAQ 86')}). Write it down before the sale: the date and price of the units you are selling, and from which wallet. Notice 2026-20 does not cover these coins; this has been the rule since 2025.</p>
<h2>A worked example</h2>
<p>One exchange account holds three ether: ${LOTS.map((l) => `${l.label} bought ${l.date} for ${usd0(l.cost)}`).join('; ')}. On ${SOLD} you sell two ether for ${usd0(PRICE)} each, ${usd0(PRICE * 2)} in all.</p>
${table(['Units sold', 'Basis', 'Total gain or loss', 'Short-term', 'Long-term'], [
    row('First in, first out: lots 1 and 2', fifo),
    row('Highest cost first: lots 2 and 3', high),
  ], 'Long-term means held more than one year. Fees left out to keep the numbers simple.', 'txt')}
<p>Highest cost first gives the bigger loss here, but part of it comes as a short-term gain on lot 3, and short- and long-term results are taxed differently. Which choice is better depends on the rest of your return. That is a question for your tax software or a tax professional, and it has to be settled by the time of the sale, not after.</p>
<h2>What to do now</h2>
<ol class="list"><li><b>Before your first 2027 sale at each exchange,</b> look in its settings for a cost basis or tax lot method. The choice now has to be with the broker.</li>
<li>If the exchange offers the method you want, set it there. If you do nothing, first in, first out applies in that account.</li>
<li>If you kept a standing order in your own records for 2026, save a dated copy with the year's transaction history.</li>
<li>When the <a href="/guides/when-do-1099-da-forms-come-out/">1099-DA arrives in February</a>, compare its units and basis with your records.</li></ol>
<p>Sorting out 2026 losses or records? See <a href="/guides/crypto-year-end-tax-checklist/">what is still open after year end</a>.</p>
<p>The <a href="/">checker</a> uses first in, first out. If you identified other units in time, with your broker or in your own records, use those units for those sales.</p>`;
  },
  faq: [
    ['Can I use HIFO for my 2026 crypto sales?', 'Yes, if the choice was made by the time of each sale: with the broker, or, for sales through December 31, 2026, recorded on your own books (Notice 2026-20, section 4.02). For coins in your own wallet, record it on your books by the time of the sale (IRS FAQ 82).'],
    ['My exchange only offers first in, first out. Can I use another method for 2026?', 'Yes, if you identified the units or wrote a standing order in your own records before the sale: Notice 2026-20, section 4.03, says the one-method rule does not apply then. For sales from January 1, 2027 the exchange\'s single method binds you (IRS FAQ 89).'],
    ['I never wrote anything down in 2026. Can I pick lots now?', 'Not for sales already made. The identification has to exist by the date and time of the sale. Those sales are first in, first out within the account.'],
    ['Did the 2025 relief carry into 2026?', 'Yes. Notice 2026-20 extended the Notice 2025-07 relief through December 31, 2026.'],
  ],
  related: ['/guides/crypto-year-end-tax-checklist/', '/guides/when-do-1099-da-forms-come-out/', '/guides/wallet-by-wallet-crypto-cost-basis/', '/guides/form-8949-crypto-missing-basis/', '/guides/form-1099-da-missing-cost-basis/'],
  sources: [IRS.n2620, IRS.faq2, IRS.n2507, IRS.digital],
};
