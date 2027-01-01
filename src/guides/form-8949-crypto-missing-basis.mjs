import { table } from '../layout.mjs';
import { IRS } from '../pages.mjs';

export default {
  slug: 'form-8949-crypto-missing-basis',
  order: 2,
  published: '2026-12-12',
  updated: '2027-01-01',
  title: 'Form 8949 for Crypto With No Basis: Boxes H and K',
  description: 'How to report a 1099-DA sale with a blank cost basis on Form 8949: boxes G to L, proceeds in column (d), your basis in column (e), and when code B applies.',
  h1: 'Form 8949 for crypto sales with no cost basis',
  card: 'Boxes G to L, columns (d) and (e), and code B',
  lede: 'Since tax year 2025, Form 8949 has its own boxes for digital assets. Picking the right one, and keeping the proceeds as the form shows them, is most of the job.',
  body: () => `<h2>The six digital asset boxes</h2>
${table(['Box', 'Use it for'], [
    ['G', 'Short-term, on a 1099-DA showing basis was reported to the IRS'],
    ['H', 'Short-term, on a 1099-DA showing basis was not reported to the IRS'],
    ['I', 'Short-term, not reported to you on a 1099-DA or 1099-B'],
    ['J', 'Long-term, on a 1099-DA showing basis was reported to the IRS'],
    ['K', 'Long-term, on a 1099-DA showing basis was not reported to the IRS'],
    ['L', 'Long-term, not reported to you on a 1099-DA or 1099-B'],
  ], 'Short-term means held one year or less. Do not use boxes C or F for digital assets.', 'txt')}
<p>Your 1099-DA prints a letter in the "Applicable checkbox on Form 8949" box: G, H, J or K. Code Y means the broker does not know the holding period; use your own records to choose H or K. Check only one box per page, and use as many pages as you need.</p>
<h2>Columns (d) and (e)</h2>
<ul class="list"><li><b>Column (d), proceeds:</b> enter the proceeds exactly as the 1099-DA shows them. Only if you actually received more do you enter the higher figure.</li>
<li><b>Column (e), cost or other basis:</b> for a box H or K sale with no basis on the form, enter your own basis: what you paid, including fees and other costs of buying.</li>
<li>If the form reported a basis (box G or J), enter that basis in column (e) even if it is wrong, and correct it in column (g).</li></ul>
<h2>When the reported basis is wrong: code B</h2>
<p>The IRS table for columns (f) and (g) uses code B when the basis in box 1g is incorrect (a worked example: <a href="/guides/1099-da-zero-cost-basis/">a 1099-DA that shows $0</a>):</p>
${table(['Box', 'Column (e)', 'Column (g)'], [
    ['H or K (basis not reported)', 'The correct basis', '-0-'],
    ['G or J (basis reported)', 'The basis shown on the form', 'The adjustment that corrects it'],
  ], '', 'txt')}
<p>For a box that is simply blank, the instructions describe boxes H and K as covering sales "without an amount shown for cost or other basis"; you enter your own basis in column (e). Whether code B is also needed for a blank box is not spelled out, so ask your tax software or a professional.</p>
<h2>When your lots are not the broker's lots</h2>
<p>For 2026 sales you may have picked units in your own records under Notice 2026-20. The broker can still report the basis of different units: the notice says the date and basis on the form "may not match" yours (<a href="${IRS.n2620[1]}" rel="noopener">Notice 2026-20, section 2</a>). It does not say how to show the difference on Form 8949. The table above is the general rule for a reported basis that is not the correct one; check with your tax software or a professional before you use it for this case. <a href="/guides/crypto-specific-identification-2026/">How picking units works in 2026</a>.</p>
<h2>Is the 2026 form different?</h2>
<p>The IRS drafts of the 2026 <a href="https://www.irs.gov/pub/irs-dft/f8949--dft.pdf" rel="noopener">Form 8949</a> and its <a href="https://www.irs.gov/pub/irs-dft/i8949--dft.pdf" rel="noopener">instructions</a> keep the same six digital asset boxes, G to L, and the same code B rules. The final 2026 form was not out when we checked on January 1, 2027; look at <a href="https://www.irs.gov/forms-pubs/about-form-8949" rel="noopener">the IRS Form 8949 page</a> before you file.</p>
<h2>Many sales? Use a statement</h2>
<p>Instead of one row per sale, you can attach a statement with the same columns and put one summary row per broker on Form 8949, with code M in column (f). The <a href="/">checker's</a> CSV export has one row per sale with the proceeds, your basis and the box.</p>`,
  faq: [
    ['Can I skip Form 8949 and put totals on Schedule D?', 'Only when the 1099-DA shows the basis was reported to the IRS, nothing needs adjusting and the Ordinary box is not checked. A form with blank basis never qualifies.'],
    ['What if one sale used coins I held for different lengths of time?', 'Split it into a short-term line and a long-term line. The checker marks these sales H+K.'],
    ['What about crypto sales with no 1099-DA at all?', 'Use box I (short-term) or L (long-term). Foreign exchanges may not send a form, but the sales still go on your return. <a href="/guides/no-1099-da-received/">Steps and a worked example</a>.'],
  ],
  related: ['/', '/guides/form-1099-da-codes-g-h-j-k-y/', '/guides/1099-da-zero-cost-basis/', '/guides/cp2000-crypto-missing-basis/'],
  sources: [IRS.i8949, IRS.f8949, IRS.i1099da, IRS.n2620, IRS.understand],
};
