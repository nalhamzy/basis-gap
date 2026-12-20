import { table } from '../layout.mjs';
import { IRS } from '../pages.mjs';
import { isLongTerm, usd0 } from '../basis.mjs';

const a = (href, text) => `<a href="${href}" rel="noopener">${text}</a>`;
const NOTICE = IRS.n2620[1], FAQ = IRS.faq2[1], DIGITAL = IRS.digital[1], P509 = IRS.p509[1], I1099 = IRS.i1099da[1];
const TC409 = ['IRS Topic 409: Capital gains and losses', 'https://www.irs.gov/taxtopics/tc409', 'The $3,000 limit, carrying a loss forward, short-term and long-term'];
const P550 = ['Publication 550 (2025): Investment Income and Expenses', 'https://www.irs.gov/pub/irs-pdf/p550.pdf', 'Wash sales, and counting the holding period'];
const RP2532 = ['Rev. Proc. 2025-32', 'https://www.irs.gov/pub/irs-drop/rp-25-32.pdf', 'The 2026 income limits for the 0% and 15% rates, section 4.03'];
const TD = ['T.D. 10000, in Internal Revenue Bulletin 2024-31', 'https://www.irs.gov/irb/2024-31_IRB', 'How brokers date a sale, and why the form shows no time'];
const JCT = ['Joint Committee on Taxation: description of H.R. 10357 (September 2026)', 'https://waysandmeans.house.gov/wp-content/uploads/2026/09/JCT-Description-of-HR-10357.pdf', 'What the wash sale rule covers now, and what the bill would change'];
const AINS = ['Joint Committee on Taxation: JCX-50-26, the amended bill', 'https://waysandmeans.house.gov/wp-content/uploads/2026/09/JCT-Description-of-AINS-to-HR-10357.pdf', 'The September 14, 2026 date'];
const VOTE = ['Ways and Means Committee: vote on H.R. 10357', 'https://waysandmeans.house.gov/wp-content/uploads/2026/09/04-HR-10357-FINAL-PASSAGE.pdf', 'The committee vote'];
const BILL = 'https://www.congress.gov/bill/119th-congress/house-bill/10357';

const t = (d) => Date.parse(`${d}T00:00:00Z`);
const day = (d) => new Date(t(d)).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
const signed = (x) => (x < 0 ? `a loss of ${usd0(-x)}` : `a gain of ${usd0(x)}`);

// Worked example 1: one exchange account, two ether lots, one ether sold in December 2026.
const OLD = { date: '2023-10-20', cost: 1600 };
const NEW = { date: '2025-08-22', cost: 4300 };
const SOLD = '2026-12-22', PRICE = 3000;
const term = (lot) => (isLongTerm(t(lot.date), t(SOLD)) ? 'long-term' : 'short-term');

// Worked example 2: a year's losses against a year's gains.
const YEAR = { gains: 2000, losses: 9000, limit: 3000 };

export default {
  slug: 'crypto-year-end-tax-checklist',
  order: 0,
  published: '2026-12-20',
  title: 'Crypto Year-End Tax Checklist: Before Dec 31, 2026',
  description: 'What has to happen by December 31, 2026: selling at a loss, writing down which coins you sold, and saving records. With examples and IRS sources.',
  h1: 'Crypto year-end tax checklist: before December 31, 2026',
  card: 'Selling at a loss, choosing which coins you sell, and records to save by December 31',
  lede: 'Three things cannot be fixed after December 31: a sale you want in 2026, the written choice of which coins you sold, and records in an account you later lose. Most of the rest can wait for the forms in February.',
  body: () => {
    const fifo = PRICE - OLD.cost, picked = PRICE - NEW.cost;
    const net = YEAR.losses - YEAR.gains;
    return `<h2>The list</h2>
${table(['Do this', 'By when', 'Why'], [
    ['Make any sale you want counted in 2026', 'December 31, with a day to spare', 'A sale on January 1 belongs to 2027'],
    ['Write down which coins you are selling', 'Before each sale', 'Without it, the oldest coins in that account count as sold'],
    ['Set a cost basis method at each exchange', 'Before your first sale in 2027', 'Your own notes stop counting for exchange sales after December 31, 2026'],
    ['Download the full history of every account and wallet', 'Now', 'Older coins and moved coins can have a blank basis on the form'],
    ['Check whether you owe estimated tax', 'January 15, 2027', `The last 2026 payment date (${a(P509, 'Publication 509')})`],
  ], 'General information for US taxpayers. It does not say whether you should sell.', 'txt')}

<h2>1. Selling at a loss: which coins did you sell?</h2>
<p>Having one lot that is down is not enough. If you do not say which units you sell, the earliest ones you acquired in that account are the ones sold (${a(FAQ, 'IRS FAQs 86, 87 and 92')}). If those were cheap, the sale you made for the loss reports a gain.</p>
<p><b>Example.</b> One exchange account holds two ether: one bought on ${day(OLD.date)} for ${usd0(OLD.cost)}, one bought on ${day(NEW.date)} for ${usd0(NEW.cost)}. On ${day(SOLD)} you sell one ether for ${usd0(PRICE)}.</p>
${table(['What you did', 'Coin sold', 'Result'], [
    ['Nothing written down', `Bought ${day(OLD.date)}`, `${signed(fifo)}, ${term(OLD)}`],
    ['Picked the newer coin, in writing, before the sale', `Bought ${day(NEW.date)}`, `${signed(picked)}, ${term(NEW)}`],
  ], `Same account, same sale, ${usd0(fifo - picked)} apart. Prices are made up and fees are left out.`, 'txt')}
<p>For a sale at an exchange through December 31, 2026, the choice can be written in your own records, "no later than the date and time of the sale" (${a(NOTICE, 'Notice 2026-20, section 4.02')}). Enough to write:</p>
<ul class="list"><li>today's date and time, and the account</li>
<li>the coin and the number of units you are about to sell</li>
<li>the purchase date and time, or the purchase price, of those units</li></ul>
<p>The exchange's form may still show different units. Keep the note with your records: it is the reason your return differs. Standing orders, coins in your own wallet and the 2027 rule are in <a href="/guides/crypto-specific-identification-2026/">picking which coins you sold</a>.</p>

<h2>2. How much of a loss counts this year</h2>
<p>Capital losses first cancel capital gains, including gains on stocks. If losses are larger, up to $3,000 of the rest ($1,500 if married filing separately) can lower your other income, and what is left carries forward to later years (${a(TC409[1], 'IRS Topic 409')}).</p>
${table(['Example', 'Amount'], [
    ['Losses from sales in 2026', usd0(YEAR.losses)],
    ['Gains from sales in 2026', usd0(YEAR.gains)],
    ['Losses left after the gains', usd0(net)],
    ['Used against other income for 2026', usd0(Math.min(net, YEAR.limit))],
    ['Carried forward to 2027', usd0(Math.max(0, net - YEAR.limit))],
  ])}
<p>A coin that has only fallen in price is not a loss yet. The loss comes from the sale, or another disposal such as trading it for a different coin. A loss on crypto you held for personal use, not as an investment, generally is not deductible (${a(DIGITAL, 'IRS: Digital assets')}).</p>

<h2>3. Buying back: the wash sale rule, and a bill to watch</h2>
<p><b>The law today.</b> If you sell stock at a loss and buy it again within 30 days before or after, the loss is not allowed for now. The rule is written for "stock or securities" (${a(P550[1], 'Publication 550')}). Congress's own tax staff wrote in September 2026 that "Digital assets are not expressly within the scope of section 1091, and the IRS has not issued regulations or guidance" on whether it may apply to them (${a(JCT[1], 'Joint Committee on Taxation')}). Tokens that are themselves stock or securities are covered, and brokers report those wash sales in box 1i (${a(I1099, '1099-DA instructions')}).</p>
<p><b>The bill.</b> H.R. 10357, the Digital Asset Tax Certainty Act, would put most traded coins under the 30-day rule. Its date looks backward: it would apply to sales <b>after September 14, 2026</b> (${a(AINS[1], 'JCX-50-26')}). The House Ways and Means Committee approved it 38 to 5 (${a(VOTE[1], 'vote record')}). When we searched on December 20, 2026 we found no report of a vote by the full House, and it is not law. ${a(BILL, 'Check its status')} before you rely on either answer.</p>
<p>So a December sale with a quick buyback carries a risk that a sale without one does not: if the bill passed with that date, the loss could be put off. If the amount matters to you, ask a tax professional first.</p>

<h2>4. One year, and one day</h2>
<p>A coin held one year or less gives a short-term result, taxed like ordinary income. Held longer, it is long-term, with rates of 0%, 15% or 20% for most sales (${a(TC409[1], 'IRS Topic 409')}). Start counting on the day after you bought (${a(P550[1], 'Publication 550')}): a coin bought on December 28, 2025 becomes long-term if sold on December 29, 2026, not on the 28th.</p>
${table(['Filing status', '0% up to', '15% up to'], [
    ['Single', '$49,450', '$545,500'],
    ['Married filing jointly', '$98,900', '$613,700'],
    ['Married filing separately', '$49,450', '$306,850'],
    ['Head of household', '$66,200', '$579,600'],
  ], `Taxable income for 2026, with the gain counted in it. From ${a(RP2532[1], 'Rev. Proc. 2025-32, section 4.03')}.`)}

<h2>5. Do not leave a sale to the last hours</h2>
<p>Crypto trades all night, and your exchange may not keep your clock. The form shows a date but no time. The IRS expects brokers to set that date using "a consistent time zone" and to give customers what they need to report year-end sales correctly (${a(TD[1], 'T.D. 10000')}). It does not name the zone. If the exchange keeps UTC, 8 p.m. in New York on December 31 is already January 1. Leave a day to spare, or look up which time zone the exchange uses.</p>

<h2>6. Records to save now</h2>
<p>For coins bought in the account after 2025 and kept there, the exchange must report your basis. For coins bought earlier or moved in, the box can be blank and <a href="/guides/form-1099-da-missing-cost-basis/">the proof has to come from you</a>. The IRS lists what helps (${a(DIGITAL, 'IRS: Digital assets')}):</p>
<ul class="list"><li>the coin, the number of units, and the dates you got and sold them</li>
<li>the dollar value at each of those times, and what you paid</li>
<li>fees</li>
<li>wallet addresses and transaction IDs</li></ul>
<ol class="list"><li><b>Export every account,</b> back to your first purchase and not only for 2026. Start with exchanges you no longer use.</li>
<li><b>Match your transfers.</b> Moving coins between your own accounts is not a sale, apart from coins used to pay the fee (${a(FAQ, 'IRS FAQ 81')}), but the new exchange does not learn <a href="/guides/crypto-transferred-in-cost-basis/">what you paid</a>.</li>
<li><b>Save your notes</b> on which coins you sold, with their dates, next to the exports.</li>
<li><b>Do a dry run.</b> Type your 2026 sales into the <a href="/assets/template-1099-da.csv">blank 1099-DA template</a>, and load it with your history into the <a href="/">checker</a>. It lists the sales with no purchase behind them while you can still find the records. It uses first in, first out, so a sale where you picked other coins will show a different basis.</li></ol>

<h2>After December 31</h2>
<p>The sales are fixed, and so is which coins they used. What is left is paperwork: set your method at each exchange before you sell in 2027, see whether the January 15 estimated payment applies to you, and wait for the <a href="/guides/when-do-1099-da-forms-come-out/">1099-DA, due by February 16, 2027</a>.</p>`;
  },
  faq: [
    ['What is the deadline for crypto tax-loss selling in 2026?', 'The sale has to be dated in 2026, so December 31, 2026 at the latest. The form carries a date and no time, and the exchange may not use your time zone, so a day earlier is safer.'],
    ['Does the wash sale rule apply to crypto in 2026?', 'The rule is written for stock or securities, and the IRS has not issued guidance applying it to ordinary coins. A bill approved by a House committee, H.R. 10357, would apply it to sales after September 14, 2026. It was not law when we checked on December 20, 2026. Tokenized stock is already covered.'],
    ['Can I choose which coins I sold when I file my taxes?', 'No. The choice has to be written down by the time of the sale. Without that, the earliest coins acquired in that account are the ones sold.'],
    ['How much crypto loss can I deduct?', 'Losses cancel capital gains without a limit. After that, up to $3,000 a year ($1,500 if married filing separately) can lower other income, and the rest carries forward.'],
    ['Does moving coins to another exchange before year end cause tax?', 'Moving coins between your own accounts is not a taxable event, apart from coins used to pay the transfer fee. The new exchange will treat the coins as noncovered, so keep the purchase records yourself.'],
  ],
  related: ['/guides/crypto-specific-identification-2026/', '/guides/when-do-1099-da-forms-come-out/', '/guides/form-1099-da-missing-cost-basis/', '/guides/crypto-transferred-in-cost-basis/'],
  sources: [IRS.n2620, IRS.faq2, TC409, P550, RP2532, TD, IRS.digital, IRS.p509, IRS.i1099da, JCT, AINS, VOTE],
};
