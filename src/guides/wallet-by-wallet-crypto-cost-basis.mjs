import { table } from '../layout.mjs';
import { IRS } from '../pages.mjs';
import { usd0 } from '../basis.mjs';

const RP = IRS.rp2428[1];
const NOTICE = IRS.n2507[1];
const FAQ = IRS.faq2[1];
const a = (href, text) => `<a href="${href}" rel="noopener">${text}</a>`;

// Worked example: one bitcoin in a self-custody wallet, one on an exchange, the exchange one sold in 2026.
const LOTS = { wallet: { bought: '2021-03-01', cost: 50000 }, exchange: { bought: '2023-01-10', cost: 17000 } };
const SALE = 90000;

export default {
  slug: 'wallet-by-wallet-crypto-cost-basis',
  order: 6,
  published: '2026-12-13',
  updated: '2026-12-18',
  title: 'Wallet-by-Wallet Crypto Cost Basis: The 2025 Rule',
  description: 'Since 2025 crypto basis is tracked per wallet or account, not across all of them. What Rev. Proc. 2024-28 allowed, its deadlines, and a worked example.',
  h1: 'Wallet-by-wallet cost basis: what changed in 2025',
  card: 'Basis per wallet or account since 2025, and Rev. Proc. 2024-28',
  lede: 'Until the end of 2024 many people tracked crypto basis across all their wallets and exchanges as one pile. From January 1, 2025 the IRS rule is wallet by wallet: which units you sold, and what they cost, is decided inside the wallet or account the sale came from.',
  body: () => {
    const perAccount = SALE - LOTS.exchange.cost;
    const pooled = SALE - LOTS.wallet.cost;
    return `<h2>The rule since January 1, 2025</h2>
<ul class="list"><li>The regulation, Treas. Reg. §1.1012-1(j), "applies to all acquisitions and dispositions of digital assets on or after January 1, 2025" (${a(NOTICE, 'Notice 2025-07, section 2')}).</li>
<li>If you do not pick specific units, the units sold are the earliest ones acquired <b>in that wallet or account</b>, first in, first out (${a(FAQ, 'IRS FAQs 86, 87 and 92')}).</li>
<li>Moving coins between your own wallets or accounts is not a taxable event (${a(FAQ, 'IRS FAQ 81')}). The coins keep their basis, but the receiving account has to track it from your records.</li></ul>
<p>The IRS explains why this was a change: many people had read the older FAQs as allowing a "universal or multi-wallet approach", and the new rule applies "to units held within a single wallet or account" (${a(RP, 'Rev. Proc. 2024-28, section 2')}).</p>
<h2>A worked example</h2>
<p>You hold one bitcoin in your own wallet, bought on ${LOTS.wallet.bought} for ${usd0(LOTS.wallet.cost)}, and one on an exchange, bought on ${LOTS.exchange.bought} for ${usd0(LOTS.exchange.cost)}. In 2026 you sell the exchange bitcoin for ${usd0(SALE)}.</p>
${table(['Approach', 'Basis used', 'Gain'], [
    ['One pile across all wallets, oldest first (the old habit)', usd0(LOTS.wallet.cost), usd0(pooled)],
    ['Wallet by wallet, first in, first out in the exchange account (the rule now)', usd0(LOTS.exchange.cost), usd0(perAccount)],
  ], `The same sale reports ${usd0(perAccount - pooled)} more gain under the wallet-by-wallet rule, because the only bitcoin in the exchange account is the cheaper one. Fees left out to keep the numbers simple.`, 'txt')}
<p>The exchange bought that coin before 2026, so it is noncovered and the basis on your 1099-DA may be blank. Either way, the basis you report is the one the wallet-by-wallet rule gives, from your records.</p>
<h2>Rev. Proc. 2024-28: the one-time move to wallet by wallet</h2>
<p>To help with the switch, the IRS gave a safe harbor: "any reasonable allocation as of January 1, 2025, of units of unused basis to a wallet or account that holds the same number of remaining digital asset units" (${a(RP, 'Rev. Proc. 2024-28, section 5.01')}). In plain words: on the books, you could hand out the cost of the coins you still held at the start of 2025 to the wallets that held them. In the example above, a timely allocation could have put the ${usd0(LOTS.wallet.cost)} cost on the exchange coin.</p>
${table(['Condition', 'Where it is'], [
    ['Only for coins you held on January 1, 2025. Not for anything acquired or received on or after that date', a(RP, 'section 4.01(2)')],
    ['Each kind of coin separately (bitcoin is one, ether another)', a(RP, 'section 4.01(4)')],
    ['Records showing how many units each wallet held, and the cost and acquisition date of each unit of basis', a(RP, 'section 4.02(4) and (5)')],
    ['The allocation is irrevocable', a(RP, 'section 4.02(6)')],
    ['Two ways to do it: a specific unit allocation, or a global allocation (a fixed rule)', a(RP, 'section 5.02(2)')],
    ['Basis already used on a pre-2025 sale cannot be handed out again', a(RP, 'section 5.02(7)')],
    ['It does not prove the amount of your basis. That still needs its own records', a(RP, 'section 5.04')],
  ], '', 'txt')}
<h2>The deadlines</h2>
${table(['Method', 'Deadline in the revenue procedure'], [
    ['Specific unit allocation', `Before the earlier of: the first sale, disposition or transfer of that kind of coin on or after January 1, 2025; or the due date, including extensions, of your 2025 return (${a(RP, 'section 5.02(4)')})`],
    ['Global allocation', `The method had to be written in your books and records before January 1, 2025, and the allocations completed by the later of those two dates (${a(RP, 'section 5.02(5)')})`],
  ], '', 'txt')}
<p>For most people these dates have passed. If you meet the rules but miss a requirement, you "cannot rely on the safe harbor", and that "may result in the assessment of additional tax, penalties, and interest" (${a(RP, 'section 5.03')}). The revenue procedure does not spell out a fallback for someone who held coins in several places and made no allocation. If that is you, <b>ask a tax professional</b> how to treat the basis.</p>
<h2>What to do for your 2025 and 2026 sales</h2>
<ol class="list"><li>Keep one history per wallet or account. Do not merge them into one pile.</li>
<li>For each sale, start from the coins in the account it came from, oldest first, unless you picked specific units by the time of the sale (for broker-held coins, your own dated records count through December 31, 2026; see <a href="/guides/crypto-specific-identification-2026/">specific identification in 2026</a>).</li>
<li>For coins that arrived by transfer, carry the cost from the account they came from (see <a href="/guides/crypto-transferred-in-cost-basis/">transferred coins</a>).</li>
<li>Keep the records. The IRS says you must keep records "sufficient to establish the positions taken" on your return (${a(FAQ, 'IRS FAQ 95')}).</li></ol>
<p>The <a href="/">checker</a> follows this rule. Load the 1099-DA, then the history of each wallet or account as its own file (or one file with an Account column). Each sale on the form uses only the coins held in the account it came from, oldest acquired first, and coins moved in from a wallet you loaded keep their cost and purchase date. In the example above it gives the ${usd0(LOTS.exchange.cost)} basis. A pooled view is there to compare with the old habit, marked as not the rule since 2025. For a 1099-DA that shows a basis of $0 rather than a blank, see <a href="/guides/1099-da-zero-cost-basis/">1099-DA with a $0 cost basis</a>.</p>`;
  },
  faq: [
    ['Does wallet by wallet apply to my 2024 sales?', 'The regulation applies to acquisitions and dispositions on or after January 1, 2025 (Notice 2025-07, section 2). Sales before that come under the earlier IRS guidance, the virtual currency FAQs. If you are unsure how you treated them, ask a tax professional.'],
    ['Is moving coins between my wallets a sale?', 'No. IRS FAQ 81 says moving digital assets between wallets or accounts you own is a non-taxable event, except for any coins used or withheld to pay for the transfer.'],
    ['I missed the Rev. Proc. 2024-28 deadline. What now?', 'The revenue procedure does not say. The default rules apply inside each wallet or account, but how to treat basis you never allocated is a question for a tax professional.'],
  ],
  related: ['/guides/crypto-specific-identification-2026/', '/guides/crypto-transferred-in-cost-basis/', '/guides/form-1099-da-missing-cost-basis/'],
  sources: [IRS.rp2428, IRS.n2507, IRS.faq2, IRS.digital],
};
