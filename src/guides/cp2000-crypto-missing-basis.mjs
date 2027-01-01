import { IRS } from '../pages.mjs';

const IR151 = ['IRS news release IR-2026-151', 'https://www.irs.gov/newsroom/irs-reminder-taxpayers-can-correct-digital-asset-reporting-errors', 'Correcting digital asset reporting on an earlier return'];

export default {
  slug: 'cp2000-crypto-missing-basis',
  order: 5,
  published: '2026-12-12',
  updated: '2027-01-01',
  title: 'CP2000 Notice for Crypto: What It Means and How to Reply',
  description: 'Got an IRS CP2000 about crypto sales on a 1099-DA? It is a proposal, not a bill. The deadline, how to reply, and the records that support your basis.',
  h1: 'A CP2000 notice about crypto: what it is and how to reply',
  card: 'It is a proposal, not a bill. Reply by the date on it',
  lede: 'The IRS sends a CP2000 when the forms it received, such as a 1099-DA, do not match your return. For crypto, the usual cause is sales that are missing from the return or reported without the basis the IRS can see.',
  body: () => `<h2>What it is</h2>
<p>The IRS puts it plainly: a CP2000 "isn't a bill, it's a proposal to adjust your income, payments, credits, and/or deductions." It lists the forms it matched, the changes it proposes and the tax and interest that would follow.</p>
<h2>The deadline</h2>
<p>Reply within 30 days of the date on the notice (60 days if you live outside the United States), by the date printed on it. If you do not reply, the IRS sends a statutory notice of deficiency. Interest generally runs from the due date of the return.</p>
<h2>If you disagree</h2>
<ol class="list"><li>Fill in and sign the response form, saying you disagree.</li>
<li>Explain why, and include documents: for a crypto sale, the purchase records that show your cost basis.</li>
<li>A Form 8949 showing each sale, with the proceeds as reported and your basis, makes the explanation easy to follow.</li></ol>
<h2>If you find the mistake first</h2>
<p>Left crypto off an earlier return? In December 2026 the IRS reminded people they can file an amended return, Form 1040-X, and pay what they owe. Doing it before the IRS contacts you about an examination may avoid certain penalties, "generally" 20% of the underpaid tax. Interest still generally applies (<a href="${IR151[1]}" rel="noopener">IRS news release IR-2026-151</a>). If you already have a CP2000, answer the notice by its date.</p>
<h2>Build the basis before you reply</h2>
<p>Load the 1099-DA and your purchase history into the <a href="/">checker</a>. You get each sale's basis from your records, the Form 8949 box and a CSV you can turn into a statement. It also shows how much gain a blank basis overstates.</p>`,
  faq: [
    ['Should I call the IRS about a wrong 1099-DA?', 'No. The IRS says it cannot correct a 1099-DA; ask the broker for a corrected form.'],
    ['Do I need a professional?', 'For a small notice with clear records, many people reply themselves. For large amounts or missing records, a tax professional is worth it.'],
  ],
  related: ['/', '/guides/form-8949-crypto-missing-basis/', '/guides/crypto-transferred-in-cost-basis/'],
  sources: [IRS.tc652, IRS.cp2000, IRS.understand, IR151],
};
