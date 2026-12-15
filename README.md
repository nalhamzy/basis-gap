# BasisGap

A free checker for crypto sales on Form 1099-DA that have no cost basis. It reads the form and the
user's own purchase history **in the browser** (nothing uploaded), matches lots first in, first out account by account (the IRS rule from 2025; a pooled view is kept only to compare),
and shows the overstated gain and the Form 8949 box for each sale. Plus broker pages and guides,
each fact sourced.

Static site, Node 20, no dependencies. Same pattern as dip-and-dose.

```
npm test            # node --test: maths pinned to a hand-worked case + build rules
npm run build       # -> dist/ ; fails on any page-rule problem
npm run serve       # http://localhost:8792
node tools/single-file.mjs out.html   # one self-contained file of the checker, opens from disk
```

- `src/basis.mjs` all the maths (CSV, columns, lots, FIFO, totals, 8949 box). The browser loads the same file as `/assets/basis.js`.
- `assets/app.js` the checker UI. No network calls except its own sample files (a test enforces this).
- `src/guides/*.mjs` one file per guide; `src/brokers.mjs` one entry per broker. Every guide needs an irs.gov source.
- `samples/` sample and template CSVs, copied to `/assets/`.

Money is OFF by default. `PARTNER_LINKS` (JSON) on the host turns on clearly marked tax-software links.
Facts and sources: `IdealIntelligenceMobileApps/ops/growth/basis-gap/research/facts-2026-12-12.md`.
