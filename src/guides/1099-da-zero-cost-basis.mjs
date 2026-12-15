import { table } from '../layout.mjs';
import { IRS } from '../pages.mjs';
import { box8949, parseDate, reconcile, usd0 } from '../basis.mjs';

const a = (href, text) => `<a href="${href}" rel="noopener">${text}</a>`;
const FORM = IRS.f1099da[1], I1099 = IRS.i1099da[1], I8949 = IRS.i8949[1], UNDERSTAND = IRS.understand[1];

// Worked example, run through the checker's own engine: 10 SOL sold for $1,500, the form shows $0 in box 1g
// with box 2 checked (short-term, so code G), and your records show you paid $1,200 for them, fees included.
const SALE = { id: 1, line: 1, asset: 'SOL', units: 10, acquired: parseDate('2026-04-01'), sold: parseDate('2026-09-01'), proceeds: 1500, basis: 0, basisStatus: 'zero', code: 'G', formTerm: 'short' };
const LOT = { asset: 'SOL', units: 10, date: parseDate('2026-04-01'), cost: 1200, kind: 'buy', account: 'Exchange' };

export default {
  slug: '1099-da-zero-cost-basis',
  order: 9,
  published: '2026-12-15',
  title: '1099-DA Shows $0 Cost Basis? What to Do',
  description: 'A $0 in box 1g of Form 1099-DA was reported to the IRS as your basis. How it differs from a blank box, and how to fix it on Form 8949 with code B.',
  h1: 'Your 1099-DA shows a $0 cost basis',
  card: 'A $0 in box 1g is not a blank: code B and the column (g) fix',
  lede: 'A blank box 1g and a $0 in box 1g look alike but mean different things. A blank says the broker reported no basis. A $0 says the broker reported a basis, and it was zero.',
  body: () => {
    const [r] = reconcile([SALE], [LOT], { saleAccount: 'Exchange' });
    const basis = r.est, adj = basis - SALE.basis, gainFixed = SALE.proceeds - SALE.basis - adj, gainAsIs = SALE.proceeds - SALE.basis;
    return `<h2>Zero is a reported basis</h2>
<p>The recipient instructions on the form are plain: "If box 1g has any entry, including zero, the information within that box has been reported to the IRS as basis" (${a(FORM, 'Form 1099-DA, Instructions for Recipient')}). Brokers are told to "Enter -0- in box 1g only if the digital asset sold actually had a basis of zero" (${a(I1099, 'Instructions for Form 1099-DA, box 1g')}).</p>
${table(['Box 1g shows', 'What the IRS has', 'Form 8949 box', 'Column (e)', 'Column (g)'], [
    ['Blank', 'No basis', 'H (short-term) or K (long-term)', 'Your own basis', 'Nothing for a blank box (see <a href="/guides/form-8949-crypto-missing-basis/">Form 8949 guide</a>)'],
    ['$0', 'A basis of $0', 'G (short-term) or J (long-term)', '$0, as on the form', 'The correction, with code B, if $0 is wrong'],
    ['Any other amount', 'That amount', 'G or J', 'The amount on the form', 'The correction, with code B, if it is wrong'],
  ], 'From the Instructions for Form 8949 (2025), "How To Complete Form 8949, Columns (f) and (g)".', 'txt')}
<h2>First: is the $0 right?</h2>
<ol class="list"><li>Find what you paid for the units sold, fees included, in your own records: the account's transaction history, trade confirmations, wallet records.</li>
<li>Check box 8. If it is checked, "you provided acquisition information to your broker and they relied on it" (${a(FORM, 'Form 1099-DA, box 8')}). The basis on the form then rests on what you gave the broker: compare it with your records.</li>
<li>If the $0 is wrong, ask the broker for a corrected form. The IRS says: "Don't contact the IRS. We can't correct your Form 1099-DA" (${a(UNDERSTAND, 'Understanding your Form 1099-DA')}).</li></ol>
<p>Whether or not a corrected form arrives, the Form 8949 instructions show how to report a reported basis that is wrong.</p>
<h2>Fixing it on Form 8949: code B</h2>
<p>For a sale in box G or J, the instructions say to "enter the basis shown on Form 1099-B or Form 1099-DA (or substitute statement) in column (e)", even though it is incorrect, and to "Correct the error by entering an adjustment in column (g)", with code B in column (f) (${a(I8949, 'Instructions for Form 8949')}). The amount comes from the Worksheet for Basis Adjustments in Column (g):</p>
${table(['Worksheet line', 'What it asks', 'In the example'], [
    ['1', 'The basis shown on the 1099-DA', usd0(SALE.basis)],
    ['2', 'The correct basis', usd0(basis)],
    ['3', 'If line 2 is larger: line 2 minus line 1, entered in column (g) as a negative number in parentheses', `(${usd0(adj)})`],
    ['4', 'If line 1 is larger: line 1 minus line 2, entered in column (g) as a positive number', '–'],
  ], '', 'txt')}
<h2>A worked example</h2>
<p>You sold 10 SOL on September 1, 2026 for ${usd0(SALE.proceeds)}. The form shows code G, box 2 checked and ${usd0(SALE.basis)} in box 1g. Your records show you bought those 10 SOL on April 1, 2026 for ${usd0(basis)}, fees included. The checker's engine matches that purchase and puts the sale in box ${box8949(r)}.</p>
${table(['Column', 'Enter'], [
    ['(a) Description', '10 SOL'],
    ['(b) Date acquired', '04/01/2026'],
    ['(c) Date sold or disposed of', '09/01/2026'],
    ['(d) Proceeds', usd0(SALE.proceeds)],
    ['(e) Cost or other basis', usd0(SALE.basis)],
    ['(f) Code', 'B'],
    ['(g) Adjustment', `(${usd0(adj)})`],
    ['(h) Gain or (loss)', usd0(gainFixed)],
  ], `Column (h): proceeds minus basis, combined with the adjustment: ${usd0(SALE.proceeds)} - ${usd0(SALE.basis)} - ${usd0(adj)} = ${usd0(gainFixed)}. Left as it is, the $0 basis would show a gain of ${usd0(gainAsIs)}.`, 'txt')}
<p>Many sales? The same instructions allow a statement with the same columns instead of one row per sale (code M); see the <a href="/guides/form-8949-crypto-missing-basis/">Form 8949 guide</a>.</p>
<h2>Find every $0 on your form</h2>
<p>The <a href="/">checker</a> reads a 1099-DA CSV and marks each sale whose box 1g is $0 as "$0 on form: check it". Load your purchase history too and it shows the basis your records support for each one, account by account, with the box G or J it belongs in. Not sure what the other boxes on the form mean? See <a href="/guides/how-to-read-form-1099-da/">how to read Form 1099-DA</a>.</p>`;
  },
  faq: [
    ['Is a $0 basis the same as a blank basis?', 'No. A blank box 1g means no basis was reported and you work it out from your own records (box H or K). Any entry, including $0, was reported to the IRS as your basis (box G or J), and a wrong figure is corrected with code B in column (g).'],
    ['Can I just type my real basis in column (e)?', 'Not for a sale in box G or J. The Form 8949 instructions say to enter the basis shown on the form in column (e), even if it is wrong, and correct it with an adjustment in column (g) and code B. For box H or K the correct basis goes in column (e).'],
    ['Will the broker fix the form for me?', 'Ask. The IRS says to request a corrected form from the issuer and that it cannot correct a Form 1099-DA itself. Keep the records that support the basis you report either way.'],
  ],
  related: ['/guides/form-8949-crypto-missing-basis/', '/guides/form-1099-da-missing-cost-basis/', '/guides/how-to-read-form-1099-da/'],
  sources: [IRS.f1099da, IRS.i1099da, IRS.i8949, IRS.understand],
};
