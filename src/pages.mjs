// Home (the checker), how it works, about, privacy and the 404.
import { CHECKED, SITE, TAX_YEAR } from './config.mjs';
import { NOT_ADVICE, page, partners, table } from './layout.mjs';
import { cards, faqHtml, faqLd, sources } from './parts.mjs';
import { BROKERS } from './brokers.mjs';

// The plain irs.gov addresses (/instructions/i1099da, /pub/irs-pdf/f1099da.pdf) moved on to the 2027 edition in
// late 2026. The forms people file in early 2027 are the 2026 ones, so link the dated copies.
export const IRS = {
  i1099da: ['Instructions for Form 1099-DA (2026)', 'https://www.irs.gov/pub/irs-prior/i1099da--2026.pdf', 'Boxes, covered and noncovered assets, the Form 8949 codes'],
  i1099da25: ['Instructions for Form 1099-DA (2025)', 'https://www.irs.gov/pub/irs-prior/i1099da--2025.pdf', 'No basis required for 2025 sales'],
  f1099da: ['Form 1099-DA (2026)', 'https://www.irs.gov/pub/irs-prior/f1099da--2026.pdf', 'Box labels and the Instructions for Recipient'],
  understand: ['IRS: Understanding your Form 1099-DA', 'https://www.irs.gov/node/153206', 'What to do with the form, and corrections'],
  i8949: ['Instructions for Form 8949 (2025)', 'https://www.irs.gov/pub/irs-pdf/i8949.pdf', 'Boxes G to L, columns (d) and (e), code B'],
  f8949: ['Form 8949 (2025)', 'https://www.irs.gov/pub/irs-pdf/f8949.pdf', 'Box labels'],
  rp2428: ['Rev. Proc. 2024-28', 'https://www.irs.gov/pub/irs-drop/rp-24-28.pdf', 'Allocating old basis to each wallet or account'],
  n2507: ['Notice 2025-07', 'https://www.irs.gov/pub/irs-drop/n-25-07.pdf', 'First in, first out per account, and specific identification'],
  n2620: ['Notice 2026-20', 'https://www.irs.gov/pub/irs-drop/n-26-20.pdf', 'Relief for picking units in your own records, extended through December 31, 2026'],
  n2533: ['Notice 2025-33', 'https://www.irs.gov/pub/irs-drop/n-25-33.pdf', 'Backup withholding relief for 2025 and 2026 sales, and what is left of it in 2027'],
  p1099: ['Publication 1099 (2026): General Instructions for Certain Information Returns', 'https://www.irs.gov/pub/irs-pdf/p1099.pdf', 'When statements are due to you, and extensions'],
  p509: ['Publication 509 (2027): Tax Calendars', 'https://www.irs.gov/pub/irs-pdf/p509.pdf', 'The 2027 dates and holidays'],
  faq2: ['IRS: Frequently asked questions on digital asset transactions (Part II, transactions from 2025)', 'https://www.irs.gov/individuals/international-taxpayers/frequently-asked-questions-on-digital-asset-transactions', 'FAQs 81 to 96: which units are sold, specific identification, standing orders'],
  digital: ['IRS: Digital assets', 'https://www.irs.gov/filing/digital-assets', 'Records to keep'],
  tc652: ['IRS Topic 652: Notice of underreported income, CP2000', 'https://www.irs.gov/taxtopics/tc652', 'What a CP2000 is'],
  cp2000: ['IRS: Understanding your CP2000 notice', 'https://www.irs.gov/individuals/understanding-your-cp2000-series-notice', 'Deadlines and how to reply'],
};

export function homePage(guides) {
  const path = '/';
  const title = '1099-DA Missing Cost Basis Checker (Free, Private)';
  const description = 'Your crypto 1099-DA shows a blank cost basis? Load the form and your buy history: see each sale missing a basis, your basis, and the Form 8949 box.';
  const faq = [
    ['Why is the cost basis blank on my 1099-DA?', `For sales in 2025, brokers did not have to report basis at all. From 2026 they must report it only for "covered" coins: bought in that same account on or after January 1, 2026 and kept there. Coins you bought earlier, or moved in from another wallet or exchange, are "noncovered", and the basis box may be blank. <a href="/guides/form-1099-da-missing-cost-basis/">More on why</a>.`],
    ['What happens if I leave the basis blank?', 'The IRS gets your proceeds from the broker. Your return has to show the sale and the basis you can support from your own records. If your return and the forms do not match, the IRS can send a CP2000 notice proposing more tax. The gain figure above with a blank basis counted as $0 shows the worst case.'],
    ['Do you upload my files?', 'No. The checker runs in your browser. Your files are read on your device and never sent to us or anyone else. Close the tab and they are gone.'],
    ['Which method does it use to match purchases to sales?', `First in, first out, account by account. Since January 1, 2025 the IRS applies the basis rules inside each wallet or account, not across everything you own (<a href="${IRS.rp2428[1]}" rel="noopener">Rev. Proc. 2024-28, section 2</a>; <a href="${IRS.faq2[1]}" rel="noopener">IRS FAQs 86, 87 and 92</a>). So each 1099-DA sale uses only the coins held in the account the form came from, the earliest acquired first. Coins you moved in from another wallet keep their cost and purchase date if you load that wallet's history too. A pooled view (every account as one pile) is there to compare, clearly marked; it is not the rule for 2025 and later. <a href="/guides/wallet-by-wallet-crypto-cost-basis/">Why</a>. If you picked other units by the time of the sale, with your broker or (through December 31, 2026) in your own records, those units decide instead (<a href="/guides/crypto-specific-identification-2026/">specific identification</a>); the checker does not apply that choice.`],
    ['Does it file my taxes?', `No. It checks one form against your records and shows what to enter on Form 8949. To file, use your tax software or a tax professional.`],
  ];
  const body = `<h1>Your 1099-DA has no cost basis. Find it.</h1>
<p class="lead">Load the 1099-DA your crypto broker sent and your own purchase history. You see which sales are missing a basis, what your records say it is, how much gain a blank basis would overstate, and which Form 8949 box each sale goes in. It runs in your browser: nothing is uploaded.</p>
<div class="tool" data-tool="checker"><noscript>The checker needs JavaScript. The <a href="/guides/">guides</a> explain the rules without it.</noscript></div>
${partners('To finish a full return with every wallet and exchange in one place, tax software such as')}
<h2>Why so many forms are missing a basis</h2>
${table(['Sales made in', 'Proceeds on the form', 'Cost basis on the form'], [
    ['2025 (forms sent in early 2026)', 'Yes', 'Not required. Many forms leave it blank'],
    [`${TAX_YEAR} and later, coins bought in that account from January 1, 2026 and kept there`, 'Yes', 'Yes ("covered")'],
    [`${TAX_YEAR} and later, coins bought before 2026, or moved in from another wallet or exchange`, 'Yes', 'May be blank ("noncovered")'],
  ], 'From the IRS instructions for Form 1099-DA.', 'txt')}
<p>A blank box does not mean your basis is zero. It means you must work it out from your own records, and the IRS says so on the form itself. That is what the checker does.</p>
<h2>By broker</h2>
${cards(BROKERS.map((b) => [`/brokers/${b.slug}/`, `${b.name} 1099-DA`, b.card]))}
<h2>Guides</h2>
${cards(guides.map((g) => [`/guides/${g.slug}/`, g.h1, g.card || '']))}
${faqHtml(faq)}
${NOT_ADVICE}`;
  return {
    path, title, description, h1: 'Checker',
    html: page({
      path, title, description, body, nav: '/', tool: true,
      jsonld: { '@context': 'https://schema.org', '@graph': [
        { '@type': 'WebSite', name: SITE.name, url: SITE.url + '/' },
        { '@type': 'WebApplication', name: '1099-DA missing cost basis checker', url: SITE.url + '/', applicationCategory: 'FinanceApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
        faqLd(faq),
      ] },
    }),
  };
}

export function howPage() {
  const path = '/how-it-works/';
  const title = 'How the 1099-DA Basis Checker Works';
  const description = 'How BasisGap reads a 1099-DA, matches your purchases to each sale first in, first out, picks the Form 8949 box, and where its rules come from.';
  const body = `<h1>How the checker works</h1>
<p class="lead">Every number the checker shows comes from your two files and a few written rules. Here they are, with the IRS pages behind them.</p>
<h2>1. Reading your 1099-DA</h2>
<p>We look for the form's own columns: box 1b (name of the asset), 1c (units), 1d (date acquired), 1e (date sold), 1f (proceeds), 1g (cost or other basis), the "Applicable checkbox on Form 8949" code, box 9 (noncovered) and box 12a (units transferred in). Exports that use other names (Quantity, Cost basis, Sale date) are matched too, and you can pick any column by hand. Lines that are totals are skipped.</p>
<p>A blank box 1g is treated as <b>missing</b>. Any amount in 1g, including $0, is treated as <b>reported to the IRS</b>, because the IRS instructions say so. A $0 that looks wrong is flagged for you to check.</p>
<h2>2. Reading your records</h2>
<p>Load one file per wallet or account, or one file with an Account column. A file with no Account column counts as one account, named after the file.</p>
<p>Each row of your history becomes a lot: a buy (cost = total paid, fees included), a reward or staking income (basis = the dollar value when received, which you should already have reported as income), or a transfer in. Sends, sales and converts are kept to follow coins out of each account. Cash deposits and moves inside one account (such as into staking) are skipped.</p>
<h2>3. Matching lots to sales, account by account</h2>
<p>Since January 1, 2025 the IRS rule is wallet by wallet: the regulation (Treas. Reg. §1.1012-1(j)) "applies to all acquisitions and dispositions of digital assets on or after January 1, 2025" (<a href="${IRS.n2507[1]}" rel="noopener">Notice 2025-07, section 2</a>), and the identification rules apply "to units held within a single wallet or account" (<a href="${IRS.rp2428[1]}" rel="noopener">Rev. Proc. 2024-28, section 2</a>). So the checker keeps separate books for each account:</p>
<ul class="list"><li>Each 1099-DA sale uses only the coins held in the account the form came from. The checker guesses which account that is (the one holding the coins sold on the form) and you can change it.</li>
<li>Inside that account, the earliest units acquired are sold first, "regardless of the date on which any such units were transferred into the wallet" (<a href="${IRS.faq2[1]}" rel="noopener">IRS FAQs 86, 87 and 92</a>). A lot used by one sale is never used again. Sales whose basis the form already reports also use up lots, so a later sale does not reuse them.</li>
<li>Sends out of an account use up that account's earliest lots. A receive is paired with a send of the same coin from another account you loaded, sent up to 7 days before (or a day after, for time zones), with the same number of units or up to 2% fewer (a network fee). The units received keep the cost and purchase dates of the units the send used up. Coins used to pay a transfer fee are a disposal of their own (<a href="${IRS.faq2[1]}" rel="noopener">IRS FAQ 81</a>); the checker leaves their share of the cost out and does not report that disposal.</li>
<li>A receive with no matching send, or units beyond what the sending account held, have no known cost. The checker says how many.</li></ul>
<p>A pooled view, every account as one pile, is there to compare with the old habit. It is marked as not the rule for 2025 and later. The checker does not apply the one-time Rev. Proc. 2024-28 allocation of pre-2025 basis; if you made one, your own allocation decides (<a href="/guides/wallet-by-wallet-crypto-cost-basis/">wallet-by-wallet basis</a>).</p>
<h2>4. The totals</h2>
${table(['Figure', 'How it is worked out'], [
    ['Gain if a blank basis counts as $0', 'Proceeds minus the basis on the form, with every blank basis as zero. The worst case if nothing backs up your basis'],
    ['Gain using your records', 'Proceeds minus the basis on the form, or the basis from your records where the form is blank'],
    ['Gain overstated', 'The difference between the two'],
    ['Tax on it', 'The overstated gain times the rate you pick. An illustration only'],
  ], '', 'txt')}
<h2>5. The Form 8949 box</h2>
<p>Basis reported to the IRS: box G (held one year or less) or J (more than one year). Not reported: box H or K. The holding period comes from the form's code if it has one, otherwise from the dates of the lots matched. A sale made from lots of both ages is split into two lines (H+K). Long term means held more than one year.</p>
<h2>What it does not do</h2>
<ul class="list"><li>It does not handle <a href="/guides/crypto-specific-identification-2026/">specific identification</a>, wash sales, NFTs or stablecoin totals.</li><li>A convert (one coin for another) creates a new lot of the coin you received; add that lot to your records by hand for now.</li><li>It does not file anything or replace tax software or a tax professional.</li></ul>
${NOT_ADVICE}
<h2>Sources</h2>
${sources([IRS.i1099da, IRS.i1099da25, IRS.i8949, IRS.n2507, IRS.n2620, IRS.rp2428, IRS.faq2, IRS.understand])}
<p class="small muted">Read on ${CHECKED}. Found a mistake? Write to <a href="mailto:${SITE.contact}">${SITE.contact}</a>.</p>`;
  return { path, title, description, h1: 'How the checker works', html: page({ path, title, description, body, nav: path }) };
}

export function aboutPage() {
  const path = '/about/';
  const title = 'About BasisGap';
  const description = 'BasisGap is a free checker for crypto sales on Form 1099-DA with no cost basis. It runs in your browser and is built by a small software studio.';
  const body = `<h1>About ${SITE.name}</h1>
<p class="lead">From 2025, crypto brokers send a new form, the 1099-DA. Many of them leave the cost basis blank. ${SITE.name} helps you find it.</p>
<h2>What it is</h2>
<p>A free checker that reads your 1099-DA and your own purchase records in your browser and shows, sale by sale, the basis your records support and where it goes on Form 8949. Plus plain guides to the rules, each linked to the IRS page it comes from.</p>
<h2>What it is not</h2>
<p>It is not tax advice, tax software or a tax preparer. It does not file anything. For a large or tangled history, a crypto tax tool or a tax professional is the right next step.</p>
<h2>How it pays for itself</h2>
<p>The checker is free. Some pages may show a clearly marked link to crypto tax software, and we may earn a commission if you buy through it. That never changes what the checker shows: the maths does not know what is for sale.</p>
<h2>Who runs it</h2>
<p>${SITE.name} is built and run by ${SITE.owner}, a small software studio. Found a wrong rule or number? Write to <a href="mailto:${SITE.contact}">${SITE.contact}</a>.</p>`;
  return { path, title, description, h1: `About ${SITE.name}`, html: page({ path, title, description, body }) };
}

export function privacyPage() {
  const path = '/privacy/';
  const title = 'Privacy: Your Files Stay in Your Browser';
  const description = 'BasisGap reads your 1099-DA and records on your own device. Nothing is uploaded, stored or sent to us. This page lists what is and is not collected.';
  const body = `<h1>Privacy</h1>
<p class="lead">Your tax files never leave your device. There are no accounts.</p>
<h2>Your files</h2>
<p>When you choose or paste a file, your browser reads it and the checker works on it in memory. It is not uploaded, not saved and not sent to us or anyone else. Closing or reloading the page clears it. The CSV you download is made on your device.</p>
<h2>What we receive</h2>
<p>Like any website, the company that hosts these pages receives standard request logs (IP address, browser type, the page asked for). We do not combine them with anything else.</p>
<h2>Google Analytics</h2>
<p>We use Google Analytics to count visits: which pages are viewed, the rough country and the type of device. We don't sell data. In the EU, UK and Switzerland it runs without analytics cookies. Outside those places Google Analytics may set its own cookies (named _ga) to tell a returning visitor from a new one. Advertising features and Google signals are off, and there are no advertising cookies.</p>
<p>Google Analytics never sees your files. The checker sends it nothing: no file contents, file names, account names, coin names, dates or amounts, and no results. It only learns which page was opened and ordinary page events, such as scrolling down or clicking a link to another site.</p>
<p>Google's own use of this data is described at <a href="https://policies.google.com/technologies/partner-sites" rel="noopener">How Google uses information from sites that use its services</a> and in its <a href="https://policies.google.com/privacy" rel="noopener">privacy policy</a>. To stop Google Analytics on every site, use Google's <a href="https://tools.google.com/dlpage/gaoptout" rel="noopener">opt-out browser add-on</a>, or block or clear cookies in your browser; the checker works the same either way.</p>
<p>If you click a marked partner link, you leave this site. The partner (for example a tax software company) may then set its own cookie so it can credit us for the referral; that is covered by their privacy policy, not ours.</p>
<h2>Paid links</h2>
<p>Links marked as paid go to the seller's own site, which has its own privacy policy.</p>
<h2>Contact</h2>
<p><a href="mailto:${SITE.contact}">${SITE.contact}</a>. Last updated 2026-12-15.</p>`;
  return { path, title, description, h1: 'Privacy', html: page({ path, title, description, body }) };
}

export function notFoundPage() {
  const path = '/404.html';
  const title = 'Page Not Found | BasisGap';
  const description = 'That page does not exist. Start from the 1099-DA cost basis checker, the broker pages or the guides to the new crypto tax form.';
  const body = `<h1>That page is not here</h1>
<p class="lead">Try one of these instead.</p>
${cards([['/', 'The checker', 'Find the cost basis your 1099-DA is missing'], ['/brokers/', 'By broker', 'Where each broker puts its 1099-DA'], ['/guides/', 'Guides', 'The new form, Form 8949 and CP2000']])}`;
  return { path, title, description, html: page({ path, title, description, body, noindex: true }) };
}
