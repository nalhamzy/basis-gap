import { table } from '../layout.mjs';
import { IRS } from '../pages.mjs';

export default {
  slug: 'form-1099-da-codes-g-h-j-k-y',
  order: 3,
  published: '2026-12-12',
  updated: '2026-12-15',
  title: '1099-DA Codes G, H, J, K and Y Explained',
  description: 'What the letter in the "Applicable checkbox on Form 8949" box of your crypto 1099-DA means, including code Y, and which Form 8949 box to use for each.',
  h1: 'The letter on your 1099-DA: codes G, H, J, K and Y',
  card: 'The "Applicable checkbox on Form 8949" box',
  lede: 'Near the top of each 1099-DA is a box called "Applicable checkbox on Form 8949" with one letter in it. It tells you which box on Form 8949 the sale goes in.',
  body: () => `${table(['Code', 'What the broker is telling you', 'Form 8949 box'], [
    ['G', 'Short-term, basis reported to the IRS', 'G'],
    ['H', 'Short-term, basis not reported to the IRS', 'H'],
    ['J', 'Long-term, basis reported to the IRS', 'J'],
    ['K', 'Long-term, basis not reported to the IRS', 'K'],
    ['Y', 'The broker cannot tell whether it is short-term or long-term', 'H or K, from your own records'],
  ], '', 'txt')}
<h2>Code Y</h2>
<p>Brokers use Y when they do not know the holding period, which is common for coins transferred in and for 2025 sales reported without a basis. You decide short-term or long-term from the date you acquired the coins: more than one year is long-term. (The Form 8949 instructions mention code X for the same case, the letter used on Form 1099-B.)</p>
<h2>The other boxes that matter</h2>
${table(['Box', 'Label', 'What it tells you'], [
    ['1g', 'Cost or other basis', 'Blank: work out the basis yourself. Any amount, even $0: that was reported to the IRS'],
    ['2', 'Check if basis reported to IRS', 'Checked: the basis in 1g went to the IRS'],
    ['6', 'Gain or loss', 'Short-term, long-term or ordinary. May be blank if box 9 is checked'],
    ['8', 'Broker relied on customer-provided acquisition information', 'The basis came from what you told the broker'],
    ['9', 'Noncovered security', 'Bought before 2026 or transferred in. Dates and basis may be blank'],
    ['12a / 12b', 'Units transferred in, and the date', 'How many of the units sold came from another wallet or exchange'],
  ], '', 'txt')}
<p>Every other box, in order, with what to copy to Form 8949: <a href="/guides/how-to-read-form-1099-da/">how to read Form 1099-DA</a>.</p>
<p>The <a href="/">checker</a> reads these columns from a CSV and shows the Form 8949 box for each sale, using your records where the form leaves the holding period open.</p>`,
  faq: [
    ['There is no code I or L on my 1099-DA. Why?', 'Boxes I and L on Form 8949 are for digital asset sales that were not reported to you on any 1099-DA or 1099-B, so a 1099-DA never carries them.'],
    ['My form has code Y and a blank date acquired. What now?', 'Find when you acquired those units in your own records. If the units came from several purchases, some may be short-term and some long-term: split the sale.'],
  ],
  related: ['/', '/guides/how-to-read-form-1099-da/', '/guides/form-8949-crypto-missing-basis/', '/guides/form-1099-da-missing-cost-basis/'],
  sources: [IRS.i1099da, IRS.f1099da, IRS.i8949],
};
