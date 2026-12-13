import { IRS } from '../pages.mjs';

export default {
  slug: 'crypto-transferred-in-cost-basis',
  order: 4,
  published: '2026-12-12',
  title: 'Transferred Crypto Has No Cost Basis on 1099-DA',
  description: 'Coins moved into an exchange are noncovered, so the 1099-DA may show no basis. How to carry your basis across accounts, and the records to keep.',
  h1: 'Coins you transferred in: why the basis is missing and how to find it',
  card: 'Moving coins between wallets and exchanges',
  lede: 'When you send coins from one wallet or exchange to another, the coins move but the receiving broker does not learn what you paid. On the 1099-DA those sales are noncovered, and the basis may be blank.',
  body: () => `<h2>What the rules say</h2>
<ul class="list"><li>A coin transferred in to a broker is a noncovered security, even if you bought it in 2026. The broker does not have to report its basis.</li>
<li>Moving coins between your own wallets or accounts is not a taxable sale, even if a platform sends you a form because of it.</li>
<li>If the broker does not use information you gave it, it treats coins transferred in as acquired on the date and time of the transfer. That is a date, not a basis.</li>
<li>Box 12a on the 1099-DA shows how many of the units sold were transferred in, and 12b the transfer-in date.</li></ul>
<h2>Your basis travels with the coins</h2>
<p>Your basis is still what you paid when you first bought the coins, fees included. To prove it you need the history of the account they came from. Since January 1, 2025 the IRS applies first in, first out within each wallet or account (<a href="/guides/wallet-by-wallet-crypto-cost-basis/">wallet-by-wallet basis</a>), so the coins you sent are, by default, the oldest ones in the sending account.</p>
<h2>What to collect</h2>
<ol class="list"><li>The transaction history of the account or wallet the coins came from, back to the purchase.</li>
<li>The send and receive records, with dates and amounts, to show the coins are the same ones.</li>
<li>For coins earned (staking, rewards), their dollar value on the day you received them.</li></ol>
<p>The IRS asks you to keep records of every purchase, receipt, sale and transfer, and of the dollar value of coins received as income.</p>
<h2>Check it</h2>
<p>Load the 1099-DA and the history of every account the coins passed through into the <a href="/">checker</a>. It flags units whose cost it cannot find, and tells you which account is missing.</p>`,
  faq: [
    ['Does an exchange charge tax when I move coins in?', 'No. A transfer between your own wallets or accounts is not a sale. Only selling, exchanging or spending the coins is.'],
    ['I lost the records from an old exchange. What can I do?', 'Ask the exchange for your history, even for a closed account. Bank and card statements can show what you paid. For anything you cannot support, ask a tax professional.'],
    ['What about coins I held before 2025?', 'Rev. Proc. 2024-28 let people allocate their leftover basis to each wallet or account as of January 1, 2025, with records showing the units, cost and dates. Its deadlines have passed for most people; ask a tax professional if you relied on it.'],
  ],
  related: ['/', '/guides/wallet-by-wallet-crypto-cost-basis/', '/guides/form-1099-da-missing-cost-basis/'],
  sources: [IRS.i1099da, IRS.rp2428, IRS.n2507, IRS.digital],
};
