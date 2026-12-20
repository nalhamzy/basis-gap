import { table } from '../layout.mjs';
import { IRS } from '../pages.mjs';

export default {
  slug: 'form-1099-da-missing-cost-basis',
  order: 1,
  published: '2026-12-12',
  updated: '2026-12-20',
  title: '1099-DA Cost Basis Blank? Why, and What to Do',
  description: 'Why the cost basis box (1g) on your crypto Form 1099-DA is blank, which coins are covered or noncovered, and how to find the basis from your own records.',
  h1: 'Why the cost basis on your 1099-DA is blank',
  card: 'Covered and noncovered coins, and what a blank box 1g means',
  lede: 'Box 1g on Form 1099-DA is "Cost or other basis". On many forms it is empty. That is usually not a mistake: the rules only make brokers fill it in for some coins.',
  body: () => `<h2>Which sales get a basis on the form</h2>
${table(['Sales made in', 'Basis in box 1g?'], [
    ['2025', 'Not required. The IRS told brokers they "are not required to report basis information with respect to sales effected in 2025". Some did anyway'],
    ['2026 onward, covered coins', 'Required'],
    ['2026 onward, noncovered coins', 'Not required. The broker may check box 9 and leave 1d, 1g and the holding period blank'],
  ], '', 'txt')}
<h2>Covered and noncovered</h2>
<p>A coin is <b>covered</b> only if it was bought after 2025 in an account where the broker held it for you, and stayed in that account until the broker sold it. Everything else is <b>noncovered</b>, including:</p>
<ul class="list"><li>Coins bought before January 1, 2026.</li><li>Coins transferred in from another wallet or exchange, even if you bought them in 2026.</li><li>Coins the broker was not holding for you when you got them.</li></ul>
<p>So if you moved coins between exchanges, or bought before 2026, expect blank boxes. Box 12a shows how many of the units sold had been transferred in, and 12b the date they arrived.</p>
<h2>Blank is not the same as zero</h2>
<p>The form's own instructions say that if box 1g is blank, "you will need to determine your basis based on your own books and records". If 1g shows any amount, including zero, that amount was reported to the IRS as your basis. A broker is told to enter zero only if the coin really had a basis of zero. If yours shows $0 and you paid more, see <a href="/guides/1099-da-zero-cost-basis/">what to do about a $0 cost basis</a>.</p>
<h2>How to find the basis yourself</h2>
<ol class="list"><li>Get the transaction history of every account the coins passed through, back to when you first bought them.</li>
<li>For each sale, take the earliest units of that coin you still held in that account (first in, first out), unless you had picked specific units (<a href="/guides/crypto-specific-identification-2026/">how picking units works in 2026</a>).</li>
<li>Basis is what you paid, including fees. For coins you got as staking rewards or other income, it is their dollar value when you received them.</li>
<li>Moving coins between your own wallets is not a sale, but the basis moves with them: the receiving exchange does not know it.</li></ol>
<p>Form not here yet? <a href="/guides/when-do-1099-da-forms-come-out/">When 1099-DA forms come out</a> has the 2027 dates, and the <a href="/guides/crypto-year-end-tax-checklist/">year-end checklist</a> has what to save before December 31.</p>
<p>The <a href="/">checker</a> does steps 2 and 3 for you from your files, in your browser.</p>
<h2>Where it goes on your return</h2>
<p>A sale on a 1099-DA without a reported basis goes on Form 8949 in box H (short-term) or K (long-term), with your own basis in column (e). See <a href="/guides/form-8949-crypto-missing-basis/">Form 8949 for crypto with no basis</a>.</p>`,
  faq: [
    ['Will the IRS assume my basis is zero?', 'The IRS gets your proceeds from the broker. If your return does not show those sales, or shows a basis you cannot support, the IRS can propose more tax with a CP2000 notice. Report every sale with the basis your records support, and keep the records.'],
    ['Can my broker fill in the basis for coins I transferred in?', 'Some brokers let you tell them what you paid for coins you moved in. If the broker relied on what you told it, box 8 on the form is checked. Otherwise the basis is yours to work out.'],
    ['My form is wrong. Who fixes it?', 'Ask the broker for a corrected form. The IRS says it cannot correct a 1099-DA for you.'],
  ],
  related: ['/', '/guides/how-to-read-form-1099-da/', '/guides/form-8949-crypto-missing-basis/', '/guides/crypto-transferred-in-cost-basis/'],
  sources: [IRS.i1099da, IRS.i1099da25, IRS.f1099da, IRS.understand],
};
