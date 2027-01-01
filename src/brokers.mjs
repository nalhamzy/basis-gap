// One page per broker: where its 1099-DA is, what export it offers, and how to load it into the checker.
// Every fact needs a source read on a stated date; a broker with nothing verified gets no page.
// Entry: { slug, name, card, where (html), export (html), notes: [html], sources: [[name, url, use]], checked }
import { SITE } from './config.mjs';
import { NOT_ADVICE, page, partners } from './layout.mjs';
import { cards, crumbLd, crumbs, faqHtml, faqLd, sources } from './parts.mjs';

export const BROKERS = [
  {
    slug: 'coinbase', name: 'Coinbase', checked: '2026-12-12',
    card: 'Blank basis marked noncovered; add missing basis in the Tax Center',
    description: 'Why your Coinbase 1099-DA shows a blank cost basis marked noncovered, where to download it, and how to work out the missing basis from your own records.',
    lede: 'Coinbase sends Form 1099-DA to US customers from tax year 2025. On the 2025 form it reported proceeds only. From tax year 2026 it reports basis too, but only for covered coins; for the rest the box is blank and marked noncovered.',
    where: `<p>Go to Coinbase Taxes (accounts.coinbase.com/taxes) and select <b>Documents</b>. Coinbase says it will provide the tax year 2026 form "no later than mid-February 2027" and email you when it is ready. Coinbase uses Eastern Time: a trade after midnight ET on January 1, 2027 belongs to the 2027 form.</p>`,
    export: `<p>The same Documents area has gain-loss summaries and your raw transaction history. Use the 1099-DA (or its sales in the <a href="/assets/template-1099-da.csv">blank template</a>) in step 1 of the checker and the transaction history in step 2. Coinbase Taxes covers Coinbase.com only, not Coinbase Wallet or the old Coinbase Pro, so add those histories separately.</p>`,
    notes: [
      'Covered means bought on Coinbase on or after January 1, 2026 and held there until sold. Anything bought earlier, or transferred in from another wallet or exchange whenever you bought it, is noncovered.',
      'For coins you transferred in, Coinbase shows the basis as "Unknown" and uses the deposit date for its own lot selection. Coinbase says to use your actual purchase date and price when you file.',
      'You can add the missing basis in the Tax Center (Add transaction details, then Needs review), and split one transfer into several lots. What you add prints on your copy of the form only: Coinbase says it is classified as noncovered and is not sent to the IRS.',
      'From tax year 2025 Coinbase no longer provides Form 8949 in its Retail Tax Center.',
      'Coinbase corrects a 1099-DA for a wrong name, Social Security number or state; it says it issues a corrected form for an address change only when your state of residence changed.',
    ],
    faq: [
      ['Does adding my cost basis in Coinbase fix the form the IRS gets?', 'No. Coinbase says basis you add is treated as noncovered and is not sent to the IRS; it only prints on your copy. You still report your basis yourself on Form 8949.'],
      ['Why does my Coinbase form say noncovered?', 'Because the coins were bought before 2026 or transferred in. The IRS does not require Coinbase to report basis for those, so the box is blank.'],
    ],
    sources: [
      ['Coinbase Help: IRS Form 1099-DA', 'https://help.coinbase.com/en/coinbase/taxes/forms-reports/1099da', 'Dates, what the form includes, corrections'],
      ['Coinbase Help: Updating your cost basis', 'https://help.coinbase.com/en/coinbase/taxes/tools/edit-transaction', 'Covered and noncovered, transfers, adding basis'],
      ['Coinbase Help: Download your tax reports', 'https://help.coinbase.com/en/coinbase/taxes/forms-reports/download-report', 'Where the documents are'],
    ],
  },
  {
    slug: 'kraken', name: 'Kraken', checked: '2027-01-01',
    card: 'Combined Form 1099; a missing basis does not mean $0',
    description: 'Kraken sends a Combined Form 1099 with your 1099-DA. What it reports, why the cost basis can be missing for transferred coins, and how to check it.',
    lede: 'Kraken sends a Combined Form 1099 (a 1099-DA plus a 1099-MISC). For 2025 the 1099-DA reports gross proceeds only; any gain or loss Kraken shows is an estimate that was not reported to the IRS.',
    where: `<p>In the Kraken <b>Tax Center</b>, under account settings. Kraken says forms appear there as they become available.</p>`,
    export: `<p>Kraken offers tax file exports (for example CSV) and a full account history download. Load the 1099-DA sales in step 1 of the checker (or type them into the <a href="/assets/template-1099-da.csv">blank template</a>) and your history in step 2.</p>`,
    notes: [
      'Kraken says the 2025 1099-DA "reports gross proceeds only, which are not the same as your gain or loss." It used first in, first out only to calculate and display an estimated basis and gain.',
      'For coins you moved in, Kraken may not have the acquisition details: "the cost basis may be missing, but that does not mean your basis is $0."',
      'Kraken says its 1099-DA uses Coordinated Universal Time (UTC), 5 to 10 hours ahead of US time zones, so a late trade on December 31 can show as January 1 or land on the next year\'s form. It says you can report the trade in the correct year from your own records.',
      'Kraken says there is no minimum: even a very small sale is on the 1099-DA.',
      'Wrong name, tax ID, address, state or gross proceeds: contact Kraken support. A basis or gain that differs from your records does not need a corrected form; use your own records.',
      'US tax residents on a non-US Kraken entity do not get a 1099-DA; Kraken says they are reported under a different international framework.',
    ],
    faq: [
      ['Kraken shows a gain on my form. Did the IRS get it?', 'Not for 2025. Kraken says the gain or loss it displays was not reported to the IRS; only gross proceeds were.'],
    ],
    sources: [
      ['Kraken Support: How to read your 2025 Combined Form 1099', 'https://support.kraken.com/articles/how-to-read-your-2025-combined-form-1099', 'What the form reports, missing basis, corrections'],
    ],
  },
  {
    slug: 'robinhood', name: 'Robinhood', checked: '2027-01-01',
    card: 'Basis shown for information only in 2025; add basis for transfers',
    description: 'How to read the Robinhood crypto 1099-DA: proceeds reported to the IRS, basis for information only in 2025, and missing basis on coins you transferred in.',
    lede: 'Robinhood issues a 1099-DA for crypto sold on or after January 1, 2025; it replaces the 1099-B for crypto. For 2025 only gross proceeds went to the IRS. Any cost basis on the form was for your information.',
    where: `<p>In the tax documents of your Robinhood account. Robinhood's help article linked below explains each part of the form.</p>`,
    export: `<p>Robinhood's custom account activity reports download as CSV. Put the 1099-DA sales in step 1 of the checker (the <a href="/assets/template-1099-da.csv">blank template</a> works if you only have the PDF) and your crypto history in step 2.</p>`,
    notes: [
      'Quantity on the form can be the total of one coin sold in a day, and Date acquired can read "Various".',
      'For coins transferred in, Robinhood says "we won\'t have the cost basis because this information isn\'t sent when transferring crypto." You can add it from History, on the deposit marked as missing details. Once you do, that coin\'s tax lots are marked "customer-provided".',
      'For 2025 sales, Robinhood took added basis until January 14, 2026. Robinhood does not issue corrections for basis changes on the 2025 form, because the basis there was informational.',
      'Robinhood says that for 2026 both proceeds and cost basis will be reported to you and the IRS, and that basis reporting will include transfers. The IRS says a broker may not use purchase details that came from you to report basis to it (<a href="https://www.irs.gov/filing/frequently-asked-questions-about-broker-reporting" rel="noopener">broker reporting FAQ 7</a>), so check box 2 on your form to see whether the basis was reported.',
      'For 2025, crypto rewards of $600 or more went on a separate Form 1099-MISC. For payments made in 2026 the IRS minimum for several kinds of income on that form rose to $2,000 (<a href="https://www.irs.gov/pub/irs-pdf/p1099.pdf" rel="noopener">Publication 1099</a>), so you may get no form. The rewards are income either way.',
    ],
    faq: [
      ['My Robinhood form shows a basis. Is it what the IRS has?', 'For 2025, no: Robinhood says only gross proceeds were reported to the IRS and the basis was for your information.'],
    ],
    sources: [
      ['Robinhood: How to read your 1099-DA', 'https://robinhood.com/us/en/support/articles/how-to-read-your-1099-DA', 'Form layout, transfers, adding basis'],
      ['Robinhood: Crypto tax FAQ', 'https://robinhood.com/us/en/support/articles/crypto-tax-FAQ', 'Who gets which form, 2026 reporting'],
    ],
  },
  {
    slug: 'crypto-com', name: 'Crypto.com', checked: '2027-01-01',
    card: 'No basis reported in 2025; forms sent by email',
    description: 'The Crypto.com 1099-DA for 2025 reports no cost basis. How the form is delivered, what other 1099s you may get, and how to find your basis yourself.',
    lede: 'Crypto.com may send three forms: a 1099-DA for digital asset sales, a 1099-MISC for rewards and a 1099-B for traded contracts. For 2025 it chose not to report cost basis.',
    where: `<p>Crypto.com emails the form to the address on your account with a download link; check your spam folder. A paper copy can be requested through in-app chat.</p>`,
    export: `<p>You can download your transaction history from the app for step 2 of the checker. Put the 1099-DA sales in step 1, using the <a href="/assets/template-1099-da.csv">blank template</a> if you only have a PDF.</p>`,
    notes: [
      'Crypto.com says it chose "not to report cost basis information during this transitional period to avoid any unintended error." Every sale on the 2025 form needs your own basis.',
      'For 2025, rewards of $600 or more went on a separate 1099-MISC. For payments made in 2026 the IRS minimum for several kinds of income on that form rose to $2,000 (<a href="https://www.irs.gov/pub/irs-pdf/p1099.pdf" rel="noopener">Publication 1099</a>), so you may get no form. The rewards are income either way. That income also sets the basis of the coins you received.',
    ],
    faq: [],
    sources: [
      ['Crypto.com Help: 1099 form for the 2025 tax year', 'https://help.crypto.com/en/articles/5948842-1099-form-for-the-2025-tax-year', 'Forms issued, no basis, delivery'],
    ],
  },
  {
    slug: 'venmo', name: 'Venmo', checked: '2027-01-01',
    card: '1099-DA plus a gain/loss statement with basis where known',
    description: 'Venmo sends a 1099-DA for crypto sold in your Venmo wallet, with a transaction summary and gain/loss statement. How to use them to check your basis.',
    lede: 'Beginning with tax year 2025, Venmo sends Form 1099-DA if you sold or exchanged crypto in your Venmo wallet. It also gives you a transactions summary and a year-end gain/loss statement.',
    where: `<p>Venmo provides the form and statements for the tax year; for help, Venmo points to Me > Settings > Get Help.</p>`,
    export: `<p>The transactions summary lists each crypto transaction for the year; use it for step 2 of the checker. The gain/loss statement shows your cost basis "when available, for the assets you bought and sold on the platform", so coins you moved in may have none.</p>`,
    notes: [
      'Crypto rewards may come on a separate Form 1099-MISC.',
      'Venmo\'s statements only know about coins bought on Venmo. For coins that came from elsewhere, add that account\'s history.',
    ],
    faq: [],
    sources: [
      ['Venmo Help: Taxes for cryptocurrency on Venmo', 'https://help.venmo.com/cs/articles/taxes-for-cryptocurrency-on-venmo-vhel238', 'Forms and statements'],
    ],
  },
];

export function brokerPage(b) {
  const p = `/brokers/${b.slug}/`;
  const h1 = `${b.name} 1099-DA: find the missing cost basis`;
  const title = `${b.name} 1099-DA Missing Cost Basis: What to Do`.slice(0, 60);
  const description = b.description;
  const faq = b.faq || [];
  const body = `${crumbs([['/', 'Home'], ['/brokers/', 'By broker'], [null, b.name]])}
<h1>${h1}</h1>
<p class="lead">${b.lede}</p>
<h2>Where to find the form</h2>
${b.where}
<h2>Getting a file the checker can read</h2>
${b.export}
${b.notes?.length ? `<h2>Worth knowing</h2><ul class="list">${b.notes.map((n) => `<li>${n}</li>`).join('')}</ul>` : ''}
<h2>Check it</h2>
<p>Open the <a href="/">checker</a>, load the ${b.name} 1099-DA in step 1 and your purchase history in step 2: one file from ${b.name} and one from each wallet or exchange the coins came from. Each sale is matched only against the coins held in your ${b.name} account, the IRS rule since 2025. Nothing is uploaded.</p>
<p class="small muted">${b.name} is a trademark of its owner. ${SITE.name} is not affiliated with ${b.name}. Facts on this page were read from ${b.name}'s own help pages on ${b.checked}; they can change.</p>
${faqHtml(faq)}
${partners('To finish a full return with every wallet and exchange in one place, tax software such as')}
${NOT_ADVICE}
<h2>Sources</h2>
${sources(b.sources)}
<h2>Next</h2>
${cards([['/guides/form-1099-da-missing-cost-basis/', 'Why the basis is blank', 'Covered and noncovered coins'], ['/guides/form-8949-crypto-missing-basis/', 'Form 8949 with no basis', 'Boxes H and K'], ['/brokers/', 'Other brokers', 'Where each one puts its 1099-DA']])}`;
  return {
    path: p, title, description, h1, card: b.card,
    html: page({
      path: p, title, description, body, nav: '/brokers/',
      jsonld: { '@context': 'https://schema.org', '@graph': [
        crumbLd(SITE.url, [['/', 'Home'], ['/brokers/', 'By broker'], [p, b.name]]),
        ...(faq.length ? [faqLd(faq)] : []),
      ] },
    }),
  };
}

export function brokersHub() {
  const p = '/brokers/';
  const title = '1099-DA by Broker: Where to Find It, What It Shows';
  const description = 'Where each crypto broker puts its Form 1099-DA, what export it offers, and how to check the sales it lists for a missing cost basis.';
  const body = `<h1>Your 1099-DA, broker by broker</h1>
<p class="lead">Where to find the form, how to get a file the checker can read, and what each broker says about cost basis.</p>
${BROKERS.length ? cards(BROKERS.map((b) => [`/brokers/${b.slug}/`, `${b.name} 1099-DA`, b.card])) : '<p>Broker pages are being checked against each broker\'s own help pages. Meanwhile the <a href="/">checker</a> reads any CSV.</p>'}
<p>Your broker not here? The <a href="/">checker</a> reads any CSV with a header row, and has a blank template for forms that only come as a PDF.</p>`;
  return { path: p, title, description, h1: 'By broker', html: page({ path: p, title, description, body, nav: p }) };
}
