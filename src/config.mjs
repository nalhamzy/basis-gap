// Site settings. Environment variables (set on the Render service) override the defaults.

export const SITE = {
  name: 'BasisGap',
  tagline: 'Find the cost basis your 1099-DA is missing',
  url: (process.env.SITE_URL || 'https://basis-gap.onrender.com').replace(/\/$/, ''),
  gscToken: process.env.GSC_TOKEN || '', // Google Search Console meta-tag verification
  owner: 'Ideal Intelligence',
  contact: 'support@idealailabs.com',
};

/** Date the form rules on the site were last checked against IRS pages. */
export const CHECKED = '2026-12-12';

/** The tax year whose forms people are filing in the coming season. */
export const TAX_YEAR = 2026;

export const INDEXNOW_KEY = '2353a939ccbd70578912f88bee668eb6';

/**
 * Money switches. Everything is OFF until the owner joins a program and sets the value on Render.
 * With no value the site shows no partner links at all.
 *   PARTNER_LINKS  JSON: { "tax1": { "name": "...", "url": "https://..." }, "tax2": { ... } }
 *                  Each entry adds one clearly marked "finish your return in tax software" link.
 */
export const MONEY = {
  partners: (() => { try { return JSON.parse(process.env.PARTNER_LINKS || '{}'); } catch { return {}; } })(),
};
