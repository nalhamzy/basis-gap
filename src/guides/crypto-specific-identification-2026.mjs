import { table } from '../layout.mjs';
import { IRS } from '../pages.mjs';
import { isLongTerm, usd0 } from '../basis.mjs';

const NOTICE = IRS.n2507[1];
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
  title: 'Crypto Specific Identification in 2026: The New Rules',
  description: 'From 2026, picking which coins you sold (HIFO or specific lots) at an exchange means telling the broker by the time of sale. The IRS rules and an example.',
  h1: 'Picking which coins you sold: specific identification in 2026',
  card: 'FIFO, HIFO and standing orders: what changed on January 1, 2026',
  lede: 'You can choose which units of a coin count as sold, for example the ones that cost the most. But the way you make that choice changed on January 1, 2026 for coins held at an exchange or other broker. Choosing a method in tax software after the year ends is not the same thing.',
  body: () => {
    const fifo = result([LOTS[0], LOTS[1]]);
    const high = result([LOTS[1], LOTS[2]]);
    const row = (name, r) => [name, usd0(r.basis), usd0(PRICE * 2 - r.basis), usd0(r.short), usd0(r.long)];
    return `<h2>The default: first in, first out in each account</h2>
<p>If you do not identify units, the units sold are the earliest ones acquired in that same wallet or account (${a(FAQ, 'IRS FAQs 86, 87 and 92')}). For coins held by a broker, FAQ 92 says "you and the custodial broker must treat the units as sold" in that order. The account is what counts, not all your coins together: see <a href="/guides/wallet-by-wallet-crypto-cost-basis/">wallet-by-wallet basis</a>.</p>
<h2>Coins at an exchange or other broker</h2>
${table(['', 'Sales in 2025', 'Sales from January 1, 2026'], [
    ['How to identify units', `Tell the broker, or under temporary relief, record the units or a standing order in your own books and records by the time of the sale (${a(NOTICE, 'Notice 2025-07, section 4.02')})`, `Tell the broker which units, no later than the date and time of the sale (${a(FAQ, 'IRS FAQ 85')})`],
    ['Standing order (for example "highest cost first")', `Could be recorded in your own books without telling the broker (${a(FAQ, 'IRS FAQ 88')})`, `Must be in place with the broker by the time of the sale, using the broker's identifiers (${a(FAQ, 'IRS FAQ 88')})`],
    ['Broker offers only one method', `You did not have to treat it as your standing order if you used the relief (${a(FAQ, 'IRS FAQ 90')})`, `That method "is treated as a standing order or instruction, and you may not use any other method" (${a(FAQ, 'IRS FAQ 89')})`],
  ], `The relief period ran from January 1 to December 31, 2025 (${a(NOTICE, 'Notice 2025-07, section 3.03')}).`, 'txt')}
<p>Which identifiers a broker accepts, such as purchase date or price, "is solely within the discretion of your broker" (${a(FAQ, 'IRS FAQ 85')}). Check your exchange's settings for a cost basis method or tax lot option before you sell.</p>
<h2>Coins in your own wallet</h2>
<p>For a wallet you control, you identify the particular units "on your books and records" by the time of the sale (${a(FAQ, 'IRS FAQ 82')}). Without that, it is first in, first out within that wallet (${a(FAQ, 'IRS FAQ 86')}). Write it down before the sale: the date and price of the units you are selling, and from which wallet.</p>
<h2>A worked example</h2>
<p>One exchange account holds three ether: ${LOTS.map((l) => `${l.label} bought ${l.date} for ${usd0(l.cost)}`).join('; ')}. On ${SOLD} you sell two ether for ${usd0(PRICE)} each, ${usd0(PRICE * 2)} in all.</p>
${table(['Units sold', 'Basis', 'Total gain or loss', 'Short-term', 'Long-term'], [
    row('First in, first out: lots 1 and 2', fifo),
    row('Highest cost first: lots 2 and 3', high),
  ], 'Long-term means held more than one year. Fees left out to keep the numbers simple.', 'txt')}
<p>Highest cost first gives the bigger loss here, but part of it comes as a short-term gain on lot 3, and short- and long-term results are taxed differently. Which choice is better depends on the rest of your return. That is a question for your tax software or a tax professional, and it has to be settled with the broker before the sale, not after.</p>
<h2>What this means for your forms</h2>
<ul class="list"><li>If you made no identification at a broker, the broker and you both use first in, first out in that account (${a(FAQ, 'IRS FAQ 92')}). Your own figures should use the same lots.</li>
<li>Picking "HIFO" in tax software when you file does not, on its own, meet the 2026 rule for coins held at a broker, which needs the choice made with the broker by the time of sale (${a(FAQ, 'IRS FAQ 85')}). If you relied on that, <b>ask a tax professional</b>.</li>
<li>If the form's basis does not match the units the broker agreed to sell, ask the broker for a corrected form. The IRS says it cannot correct a 1099-DA for you (${a(IRS.understand[1], 'IRS: Understanding your Form 1099-DA')}).</li></ul>
<p>The <a href="/">checker</a> uses first in, first out. If you identified other units with your broker, use your broker's figures for those sales.</p>`;
  },
  faq: [
    ['Can I still use HIFO for crypto in 2026?', 'Yes, if it is set up the way the rules require: for coins at a broker, as a standing order or instruction in place with the broker by the time of the sale (IRS FAQ 88); for your own wallet, recorded on your books by the time of the sale (IRS FAQ 82).'],
    ['My exchange only offers first in, first out. Can I use another method?', 'Not for coins held there. When a broker offers only one method, IRS FAQ 89 says it is treated as your standing order and you may not use any other.'],
    ['Did the 2025 relief carry into 2026?', 'No. Notice 2025-07 relief covered sales from January 1 to December 31, 2025 only (section 3.03), and it cannot be relied on for later sales (section 5).'],
  ],
  related: ['/guides/wallet-by-wallet-crypto-cost-basis/', '/guides/form-8949-crypto-missing-basis/', '/guides/form-1099-da-missing-cost-basis/'],
  sources: [IRS.faq2, IRS.n2507, IRS.understand],
};
