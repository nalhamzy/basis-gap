import { table } from '../layout.mjs';
import { IRS } from '../pages.mjs';

const a = (href, text) => `<a href="${href}" rel="noopener">${text}</a>`;
const N2533 = IRS.n2533[1], I1099 = IRS.i1099da[1], P1099 = IRS.p1099[1], P509 = IRS.p509[1], UNDERSTAND = IRS.understand[1];
const TIP = 'https://www.irs.gov/newsroom/reminders-for-taxpayers-about-digital-assets';
const EFORM = 'https://www.irs.gov/newsroom/treasury-irs-issue-proposed-regulations-to-make-it-easier-for-digital-asset-brokers-to-provide-1099-da-statements-electronically';

export default {
  slug: 'when-do-1099-da-forms-come-out',
  order: 0,
  published: '2026-12-18',
  updated: '2027-01-01',
  title: 'When Do 1099s Come Out in 2027? 1099-DA Dates',
  description: 'Most 2026 Forms 1099 are due to you by February 1, 2027. The crypto 1099-DA and stock 1099-B: February 16. All dates, late forms, and what to do next.',
  h1: 'When do 1099s come out in 2027? The 1099-DA and the rest',
  card: 'February 1 for most, February 16 for the 1099-DA, and late forms',
  lede: 'Most Forms 1099 for 2026 must be sent to you by February 1, 2027. The crypto form, the 1099-DA, and the stock sales form, the 1099-B, have until February 16, 2027. Many arrive earlier, and a few come later with an IRS extension.',
  body: () => `<h2>When each 1099 should reach you</h2>
${table(['Form', 'What it is for', 'Due to you by'], [
    ['<b>1099-DA</b>', 'Crypto and other digital asset sales through a broker', '<b>February 16, 2027</b>'],
    ['1099-B', 'Stock and fund sales', 'February 16, 2027'],
    ['1099-INT, 1099-DIV', 'Interest and dividends', 'February 1, 2027. If your broker puts them in one combined statement with a 1099-B or 1099-DA, February 16'],
    ['1099-MISC', 'Other income, which can include staking and other crypto rewards', 'February 1, 2027 (February 16 for amounts in boxes 8 or 10)'],
    ['1099-NEC', 'Freelance and contract work', 'February 1, 2027'],
    ['1099-K, 1099-G, 1099-R', 'Payment apps and cards; unemployment and state refunds; retirement payouts', 'February 1, 2027'],
  ], `From ${a(P1099, 'Publication 1099 (2026)')} and ${a(P509, 'Publication 509 (2027)')}. The usual dates are January 31 and February 15. In 2027 the first is a Sunday and the second a federal holiday, so both move to the next business day.`, 'txt')}
<h2>The crypto dates, from form to tax return</h2>
${table(['Date', 'What is due'], [
    ['February 16, 2027', `Form 1099-DA to you. The rule is February 15, or the next business day when that is a weekend or legal holiday (${a(P1099, 'Publication 1099')}). In 2027, February 15 is Washington's Birthday (${a(P509, 'Publication 509')})`],
    ['March 18, 2027', `The latest date, in general, for a broker that asked the IRS for more time and got it: "generally you will be granted a maximum of 30 extra days" (${a(P1099, 'Publication 1099, Form 15397')})`],
    ['March 31, 2027', `The broker's electronic copy to the IRS (${a(P509, 'Publication 509')})`],
    ['April 15, 2027', `Your 2026 tax return, or Form 4868 for six more months to file. The extension is to file, not to pay (${a(P509, 'Publication 509')})`],
  ], 'For 2025 sales the date was February 17, 2026.', 'txt')}
<h2>Where to look</h2>
<p>Most exchanges post the form in the account's tax or documents section and email you. Check there before you wait for paper. The IRS has proposed rules, which brokers may already follow for statements due in 2027, that let them deliver the form electronically without offering paper (${a(EFORM, 'IRS news release, March 5, 2026')}). Where each one keeps it: <a href="/brokers/">the form by broker</a>.</p>
<p>Make sure you can still log in to every account you sold from in 2026, including ones you no longer use.</p>
<h2>Why you might not get one</h2>
${table(['Reason', 'What the IRS says'], [
    ['The exchange is foreign', `"Generally, only a U.S. digital asset broker is required to report on Form 1099-DA" (${a(I1099, '1099-DA instructions')})`],
    ['You only bought, held or moved coins between your own accounts', 'The form reports sales, exchanges and other disposals, not buying or holding'],
    ['You only earned staking rewards', `"Do not report rewards and staking payments on Form 1099-DA" (${a(I1099, '1099-DA instructions')}). They are still income`],
    ['You only sold stablecoins', `A broker using the optional method does not report qualifying stablecoin sales totalling $10,000 or less for the year (${a(I1099, '1099-DA instructions')})`],
    ['You only sold a few NFTs', `A broker using the optional method does not report NFT sales totalling $600 or less for the year (${a(I1099, '1099-DA instructions')})`],
    ['You paid for things through a crypto payment processor', `Not reported when those payments total $600 or less for the year (${a(I1099, '1099-DA instructions')})`],
  ], 'These limits decide what the broker sends. They do not make a sale tax free.', 'txt')}
<h2>No form does not mean no tax</h2>
<p>"Every taxpayer must report any related income, gains, or losses, whether they receive a Form 1099-DA or not" (${a(TIP, 'IRS Tax Tip 2026-07')}). Sales not reported to you on a 1099-DA or 1099-B go on Form 8949 in box I (short-term) or L (long-term); see <a href="/guides/no-1099-da-received/">what to do when no 1099-DA comes</a>.</p>
<h2>What is new this year</h2>
<p>Last year's forms did not have to show a cost basis. For 2026 sales, brokers must report the basis of <b>covered</b> coins: bought in that account after 2025 and kept there until sold. Coins bought earlier, or moved in from somewhere else, are <b>noncovered</b>, and their basis can still be blank (<a href="/guides/form-1099-da-missing-cost-basis/">why the basis is blank</a>). One account can show both.</p>
<p>Two changes do not show on the form for 2026 sales but matter now:</p>
<ul class="list"><li><b>Tax withheld from sales.</b> Brokers did not have to take backup withholding from digital asset sales in 2025 or 2026. That relief is over for most customers: from January 1, 2027 a broker may have to hold back 24% if it does not have your correct taxpayer ID (${a(N2533, 'Notice 2025-33, sections 3.01 to 3.04')}, which keeps some relief for older accounts). If an exchange asks you to confirm your Social Security number or fill in a Form W-9, sign in through its own site or app and do it there.</li>
<li><b>Small reward payments.</b> For payments made in 2026, the minimum for several kinds of income on Form 1099-MISC rose from $600 to $2,000 (${a(P1099, 'Publication 1099')}). So you may get no form for staking rewards that did come with one last year. They are still income.</li></ul>
<h2>What to do now</h2>
<ol class="list"><li><b>Download the full history</b> of every account and wallet you used, back to when you first bought the coins. You do not need the form for this, and it is the slow part.</li>
<li><b>Find coins you moved between accounts.</b> Their basis is the likeliest to be blank (<a href="/guides/crypto-transferred-in-cost-basis/">transferred coins</a>).</li>
<li><b>Selling again in 2027?</b> Set a cost basis method at the exchange first. Your own notes on which units you sold stopped being enough for exchange sales after December 31, 2026 (<a href="/guides/crypto-specific-identification-2026/">specific identification</a>).</li>
<li><b>Do a dry run.</b> Put your 2026 sales in the <a href="/assets/template-1099-da.csv">blank 1099-DA template</a> and load it with your history into the <a href="/">checker</a>. It shows which sales have no purchase behind them while there is time to find the records.</li>
<li><b>When the form arrives,</b> load the real one and compare. Not sure what a box means? <a href="/guides/how-to-read-form-1099-da/">Every box explained</a>.</li></ol>
<h2>If the form is late or wrong</h2>
<p>Ask the broker; its name and contact details are under "Filer" at the top left of the form. The IRS says "We can't correct your Form 1099-DA" and "Don't wait to file your taxes" over a wrong one (${a(UNDERSTAND, 'Understanding your Form 1099-DA')}). If none has come after February 16, see <a href="/guides/no-1099-da-received/">how to report crypto without a 1099-DA</a>, with a worked example.</p>`,
  faq: [
    ['When will I get my 1099?', 'Most Forms 1099 for 2026 must be sent by February 1, 2027. Brokers have until February 16, 2027 for the 1099-B and the crypto 1099-DA, and for a combined statement that includes one. Those are sending deadlines; check your online account first, because many post there before any paper arrives.'],
    ['What is the deadline for brokers to send the 1099-DA for 2026?', 'February 16, 2027. The usual date is February 15, which is a federal holiday in 2027, so it moves to the next business day. A broker with an approved extension generally gets up to 30 more days.'],
    ['Can I file my taxes before my 1099-DA arrives?', 'Your return has to report every sale with or without the form. The risk of filing early is that your figures may differ from the ones the broker sends the IRS, so compare them when the form comes. If your return turns out to be wrong, it is corrected with an amended return, Form 1040-X.'],
    ['Do I get a 1099-DA if I only bought crypto?', 'No. The form reports sales and other disposals. Trading one coin for another counts as a disposal; buying with dollars and holding does not.'],
    ['Will the 2026 form show my cost basis?', 'For coins bought in that account after 2025 and kept there, the broker must report it. For older coins and coins moved in, the box can be blank, and you work out the basis from your own records.'],
  ],
  related: ['/guides/no-1099-da-received/', '/guides/how-to-read-form-1099-da/', '/guides/form-1099-da-missing-cost-basis/', '/guides/crypto-specific-identification-2026/'],
  sources: [IRS.p1099, IRS.p509, IRS.i1099da, IRS.understand, IRS.n2533],
};
