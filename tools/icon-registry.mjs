/**
 * BazaarUI icon registry tool (CI/dev only; zero dependencies, Node >= 20).
 *
 * Owns exactly one generated file: manifest/icons.json, built from
 * showcase/data/icons.json. The canonical key list, families, variants,
 * flip rules and assigned bodies are the reconciliation registry
 * (docs/redesign/design/system-token-icon-reconciliation.md section 5,
 * seat 85), which supersedes the provisional 132-entry registry in
 * docs/redesign/design/icon-manifest-contact-sheet.md (seat 23) as
 * amended by section 5.4 of the reconciliation (family field, variant
 * field, key+variant uniqueness, promo/trust families). Coordinator
 * rulings R-01..R-05 (docs/redesign/apply-rulings.md) bind; R-02 sets
 * the applied alias-block form exported below.
 *
 * Usage:
 *   node tools/icon-registry.mjs           regenerate manifest/icons.json
 *   node tools/icon-registry.mjs --write   same, explicit
 *   node tools/icon-registry.mjs --check   drift check: regenerate in
 *                                          memory, recompute every hash,
 *                                          compare byte-for-byte with the
 *                                          committed manifest; exits 1 on
 *                                          any mismatch (CI mode)
 *   node tools/icon-registry.mjs --help
 *
 * Hash law (seat 23 section 4.2): sha256 is the SHA-256 hex of the UTF-8
 * string viewBox + "\n" + normalisedBody. Normalisation: trim, collapse
 * whitespace runs to one space, remove the space in " />" and any space
 * between ">" and "<". Nothing else is normalised; attribute order and
 * number spelling are significant. Entries whose spec gives no exact
 * body carry body: null and sha256: null and are listed in
 * missingBodies; no body is invented to fill them.
 *
 * This module is importable (validator seats may reuse the exports);
 * importing it runs nothing. Product code never imports it: components
 * are single-file and embed copied subsets.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const SOURCE_PATH = 'showcase/data/icons.json';
export const MANIFEST_PATH = 'manifest/icons.json';

// ------------------------------------------------------------ canonical law

export const FAMILY_ORDER = ['core', 'cat', 'pay', 'payment', 'empty', 'prod', 'promo', 'trust'];
const VARIANT_ORDER = { hero: 0, slim: 1, inline: 2, default: 0, spot: 0 };
// Post-ruling counts: 172 keys / 180 entries, minus refused
// prod-mobile (R-14), plus undo (R-15) and cash-note, coins, receipt,
// refund-arrow, calculator (R-16) = 177 keys / 185 entries.
const EXPECTED = {
  keys: 177,
  entries: 185,
  families: { core: 103, cat: 21, pay: 6, payment: 5, empty: 11, prod: 24, promo: 12, trust: 3 },
  variants: { default: 170, hero: 4, slim: 4, inline: 4, spot: 3 },
};
const KEY_GRAMMAR = /^(cat-|pay-|empty-|prod-|promo-|trust-)?[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*(-fill)?$/;
const VIEW_BOX = {
  core: { default: '0 0 24 24' },
  cat: { default: '0 0 24 24' },
  pay: { default: '0 0 24 24' },
  payment: { default: '0 0 24 24' },
  empty: { default: '0 0 120 120' },
  prod: { default: '0 0 240 240' },
  promo: { hero: '0 0 480 320', slim: '0 0 240 80', inline: '0 0 120 80' },
  trust: { spot: '0 0 120 90' },
};
const FILLED_VALUES = new Set([
  'outline', 'dot-detail', 'fill-variant', 'semantic-filled', 'scene',
  // 'solid' is the delivered value for pause (icons-filled-media.md);
  // seat 23's enum has no word for a solid-by-construction core glyph.
  'solid',
]);
const LABEL_VALUES = new Set(['control-label', 'visible-word', 'scene-copy', 'art-disclosure']);
const BODY_STATUS_VALUES = new Set(['exact', 'exact-composed', 'missing']);
// Closed -fill allowlist (reconciliation section 5.2): outline -> fill.
export const FILL_PAIRS = Object.freeze({
  home: 'home-fill', categories: 'categories-fill', cart: 'cart-fill',
  heart: 'heart-fill', bookmark: 'bookmark-fill', bell: 'bell-fill',
  pin: 'pin-fill', user: 'user-fill', star: 'star-fill',
  'check-disc': 'check-disc-fill', 'warning-triangle': 'warning-triangle-fill',
  play: 'play-fill',
});
// Refused keys (reconciliation sections 5.1/5.3): absence is ratified,
// never an alias. Fallback names what surfaces use instead.
export const REFUSED_KEYS = Object.freeze([
  { key: 'x', fallback: 'close' },
  { key: 'more-horizontal', fallback: 'menu or a labelled button' },
  { key: 'share-forward', fallback: 'share' },
  { key: 'categories-grid', fallback: 'categories' },
  { key: 'error-disc', fallback: 'error-cross' },
  { key: 'package', fallback: 'box' },
  { key: 'coupon', fallback: 'ticket' },
  { key: 'info', fallback: 'info-circle' },
  { key: 'bolt', fallback: 'flash' },
  { key: 'pay-cash', fallback: 'pay-cod with its visible word' },
  { key: 'pay-bank', fallback: 'pay-bank-transfer' },
  { key: 'empty-notifications', fallback: 'empty-inbox' },
  { key: 'empty-coupon', fallback: 'empty-generic with coupon copy' },
  { key: 'empty-connection', fallback: 'empty-offline' },
  { key: 'empty-category', fallback: 'empty-filter or empty-generic by cause' },
  { key: 'cat-all', fallback: 'categories' },
  { key: 'cat-jewelry', fallback: 'cat-jewellery' },
  // R-14: refused alias beside canonical prod-phone in the closed
  // 24-key prod family; an unknown prod- key renders prod-generic.
  { key: 'prod-mobile', fallback: 'prod-phone' },
]);
// Assigned bodies, byte-for-byte from reconciliation section 5.3 (seat 85).
// The source data must carry exactly these strings; drift fails the tool.
export const ASSIGNED_BODIES = Object.freeze({
  settings: '<path d="M12 3.6l1.2 2.3 2.5-.7 1 2.4 2.5.5-.4 2.6 2 1.6-1.7 2 1.7 2-2 1.6.4 2.6-2.5.5-1 2.4-2.5-.7L12 20.4l-1.2-2.3-2.5.7-1-2.4-2.5-.5.4-2.6-2-1.6 1.7-2-1.7-2 2-1.6-.4-2.6 2.5-.5 1-2.4 2.5.7Z"/><circle cx="12" cy="12" r="3.1"/>',
  'more-vertical': '<circle cx="12" cy="5" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="19" r="1.5" fill="currentColor" stroke="none"/>',
  ruler: '<path d="M3.8 16.2L16.2 3.8a1.8 1.8 0 0 1 2.5 0l1.5 1.5a1.8 1.8 0 0 1 0 2.5L7.8 20.2a1.8 1.8 0 0 1-2.5 0l-1.5-1.5a1.8 1.8 0 0 1 0-2.5Z"/><path d="M8.2 13.4l2.4 2.4"/><path d="M11.2 10.4l2.4 2.4"/><path d="M14.2 7.4l2.4 2.4"/>',
  'rotate-ccw': '<path d="M4.6 9.2A8 8 0 1 1 3.4 14"/><path d="M4.2 4.4v5h5"/>',
  briefcase: '<path d="M4.4 8.2h15.2a1.8 1.8 0 0 1 1.8 1.8v8.4a1.8 1.8 0 0 1-1.8 1.8H4.4A1.8 1.8 0 0 1 2.6 18.4V10a1.8 1.8 0 0 1 1.8-1.8Z"/><path d="M9 8.2V6.4A2.2 2.2 0 0 1 11.2 4.2h1.6A2.2 2.2 0 0 1 15 6.4v1.8"/><path d="M2.6 13.4h18.8"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7"/>',
  moon: '<path d="M20.2 14.8A8.6 8.6 0 1 1 9.2 3.8a7 7 0 0 0 11 11Z"/>',
  monitor: '<path d="M4.4 4.8h15.2a1.8 1.8 0 0 1 1.8 1.8v9.6a1.8 1.8 0 0 1-1.8 1.8H4.4A1.8 1.8 0 0 1 2.6 16.2V6.6a1.8 1.8 0 0 1 1.8-1.8Z"/><path d="M12 18v2.2"/><path d="M8.6 20.4h6.8"/>',
});

// Canonical entries registered by rulings R-15/R-16/R-18. Bodies are
// byte-for-byte the authored bodies: undo from the toast-stack and
// empty-state registers (identical in both, R-15), the five payment
// supporting glyphs from docs/redesign/design/icons-payment.md
// section 8, identical to their component embeds (R-16). refund-arrow
// keeps in RTL per R-18, superseding the payment spec flip note.
// seat records the design seat that authored each glyph.
export const RULING_ENTRIES = Object.freeze([
  { key: 'undo', family: 'core', group: 'core-actions', variant: 'default',
    viewBox: '0 0 24 24', rtl: 'flip', filled: 'outline',
    labelPairing: 'control-label', pair: null, seat: 15,
    source: 'apply-rulings.md R-15 (toast-stack/empty-state register body)',
    bodyStatus: 'exact',
    body: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>' },
  { key: 'cash-note', family: 'payment', group: 'payment', variant: 'default',
    viewBox: '0 0 24 24', rtl: 'keep', filled: 'outline',
    labelPairing: 'control-label', pair: null, seat: 18,
    source: 'icons-payment.md s8.1 via apply-rulings.md R-16',
    bodyStatus: 'exact',
    body: '<path d="M4.6 5.8h14.8a1.6 1.6 0 0 1 1.6 1.6v9.2a1.6 1.6 0 0 1-1.6 1.6H4.6A1.6 1.6 0 0 1 3 16.6V7.4a1.6 1.6 0 0 1 1.6-1.6Z"/><circle cx="12" cy="12" r="3"/>' },
  { key: 'coins', family: 'payment', group: 'payment', variant: 'default',
    viewBox: '0 0 24 24', rtl: 'keep', filled: 'outline',
    labelPairing: 'control-label', pair: null, seat: 18,
    source: 'icons-payment.md s8.2 via apply-rulings.md R-16',
    bodyStatus: 'exact',
    body: '<path d="M9.1 14.9A5.4 5.4 0 1 1 14.9 9.1"/><circle cx="14.5" cy="14.5" r="5.4"/><circle cx="14.5" cy="14.5" r="1.3" fill="currentColor" stroke="none"/>' },
  { key: 'receipt', family: 'payment', group: 'payment', variant: 'default',
    viewBox: '0 0 24 24', rtl: 'keep', filled: 'outline',
    labelPairing: 'control-label', pair: null, seat: 18,
    source: 'icons-payment.md s8.3 via apply-rulings.md R-16',
    bodyStatus: 'exact',
    body: '<path d="M6.2 20.2V5.4a1.6 1.6 0 0 1 1.6-1.6h8.4a1.6 1.6 0 0 1 1.6 1.6v14.8l-1.9-1.8-2 1.8-1.9-1.8-2 1.8-1.9-1.8-1.9 1.8Z"/><path d="M9.4 9.2h5.2M9.4 12.8h5.2"/>' },
  { key: 'refund-arrow', family: 'payment', group: 'payment', variant: 'default',
    viewBox: '0 0 24 24', rtl: 'keep', filled: 'outline',
    labelPairing: 'control-label', pair: null, seat: 18,
    source: 'icons-payment.md s8.4 via apply-rulings.md R-16; rtl keep per R-18',
    bodyStatus: 'exact',
    body: '<path d="M18.8 8.1A7.8 7.8 0 0 0 5.2 8.1M8.6 6.4L5.2 8.1l1.2 3.8"/><circle cx="12" cy="13.4" r="3.4"/>' },
  { key: 'calculator', family: 'payment', group: 'payment', variant: 'default',
    viewBox: '0 0 24 24', rtl: 'keep', filled: 'outline',
    labelPairing: 'control-label', pair: null, seat: 18,
    source: 'icons-payment.md s8.5 via apply-rulings.md R-16',
    bodyStatus: 'exact',
    body: '<path d="M8.4 3.8h7.2a2.6 2.6 0 0 1 2.6 2.6v11.2a2.6 2.6 0 0 1-2.6 2.6H8.4a2.6 2.6 0 0 1-2.6-2.6V6.4a2.6 2.6 0 0 1 2.6-2.6Z M8.6 8.6h6.8"/><circle cx="9.2" cy="13" r="1.3" fill="currentColor" stroke="none"/><circle cx="14.8" cy="13" r="1.3" fill="currentColor" stroke="none"/><circle cx="9.2" cy="17" r="1.3" fill="currentColor" stroke="none"/><circle cx="14.8" cy="17" r="1.3" fill="currentColor" stroke="none"/>' },
]);

/**
 * Apply rulings R-14..R-18 to source entries. Idempotent: a source
 * that already carries the ruling state passes through unchanged
 * (verified field-by-field for the ruling entries); a source that
 * disagrees (different body or rtl for a ruling key, prod-mobile
 * with a body) fails closed through validateEntries disagreements
 * recorded by the caller. Returns { entries, failures }.
 */
export function applyRulings(sourceEntries) {
  const failures = [];
  let entries = sourceEntries.map((entry) => ({ ...entry }));
  // R-14: prod-mobile is refused, never a registry entry. A bodiless
  // legacy entry is dropped; a bodied one is a disagreement, not
  // silently deleted artwork.
  const prodMobile = entries.find((e) => e.key === 'prod-mobile');
  if (prodMobile && prodMobile.body) {
    failures.push('prod-mobile: refused alias (R-14) carries a body in the '
      + 'source data; remove the entry or record a new ruling');
  }
  entries = entries.filter((e) => e.key !== 'prod-mobile');
  // R-17: empty-cart flips in RTL (cart-drawer scene spec).
  for (const entry of entries) {
    if (entry.key === 'empty-cart' && entry.variant === 'default') {
      entry.rtl = 'flip';
    }
  }
  // R-15/R-16/R-18: register the six canonical core keys.
  for (const ruling of RULING_ENTRIES) {
    const existing = entries.find(
      (e) => e.key === ruling.key && e.variant === ruling.variant);
    if (!existing) {
      entries.push({ ...ruling });
      continue;
    }
    if (existing.body !== ruling.body) {
      failures.push(`${ruling.key}: source body disagrees with the `
        + 'ruling-registered authored body; one canonical body per key');
    }
    if (existing.rtl !== ruling.rtl) {
      failures.push(`${ruling.key}: source rtl "${existing.rtl}" disagrees `
        + `with the ruling rtl "${ruling.rtl}"`);
    }
    if (!['core', 'payment'].includes(existing.family)
        && existing.family !== ruling.family) {
      failures.push(`${ruling.key}: source family "${existing.family}" `
        + `disagrees with the ruling family "${ruling.family}"`);
    }
  }
  entries.sort(compareEntries);
  return { entries, failures };
}

/**
 * Token alias template export (reconciliation section 4.1, applied form
 * per ruling R-02: private aliases with light-dark() fallbacks carrying
 * the canonical section 2.4 values). One alias block per component, at
 * the top of its style; body CSS references private aliases only, with
 * no fallbacks. Literal values below are the ratified surface/text/
 * primary pair as the worked example; every other token follows the
 * same line shape with its own section 2.4 light/dark values.
 */
export const ALIAS_TEMPLATE = Object.freeze({
  source: 'docs/redesign/design/system-token-icon-reconciliation.md s4.1; applied form docs/redesign/apply-rulings.md R-02',
  naming: 'private alias = --_ + semantic name without the bz- prefix (--bz-surface-muted -> --_surface-muted); the one sanctioned shortening is --bz-space-N -> --_sp-N',
  precedence: [
    'explicit theme attribute on the component',
    'host --bz-* tokens on any ancestor (inherit through the shadow boundary)',
    'OS prefers-color-scheme',
    'light default',
  ],
  hostContext: 'rejected (reconciliation s4.1 rule 3); the shell sets theme on each mount point or relies on host tokens',
  knownLimit: 'R-02: an explicit theme attribute does not override host-set --bz-* tokens on ancestors; documented per component',
  css: [
    ':host {',
    '  /* one line per semantic token this component uses, sorted */',
    '  --_surface: var(--bz-surface, light-dark(#FFFDF7, #1E1C1A));',
    '  --_text: var(--bz-text, light-dark(#1D2A23, #F7ECDE));',
    '  --_primary: var(--bz-primary, light-dark(#09555B, #1DA3C2));',
    '  /* non-colour aliases carry their scale literal as fallback */',
    '  --_sp-6: var(--bz-space-6, 1rem);',
    '  --_radius-md: var(--bz-radius-md, 12px);',
    '  --_ctl: var(--bz-control-h, max(44px, 3rem));',
    '  color-scheme: light dark;',
    '}',
    ':host([theme="dark"]) { color-scheme: dark; }',
    ':host([theme="light"]) { color-scheme: light; }',
    '/* theme="system" leaves color-scheme at light dark (OS decides).',
    '   Forced-colors block comes last and wins over every scheme block. */',
  ].join('\n'),
  rules: [
    'fallbacks live in the alias block only, exactly once per token; body CSS uses private aliases with no fallbacks',
    'fallback literals equal the canonical table (reconciliation s2.4 colour, s3.1/s3.2 non-colour, s3.3 category recipes); drift is a validator failure',
    'an alias declared but never referenced in body CSS fails (dead weight)',
    'hosts set semantic --bz-* tokens only, never private --_* names',
    'theme switching is a patch, never a re-render',
  ],
});

// ------------------------------------------------------------------- hashing

export function normalizeBody(body) {
  return body.trim().replace(/\s+/g, ' ').replace(/ \/>/g, '/>').replace(/> </g, '><');
}

export function hashBody(viewBox, body) {
  return createHash('sha256').update(`${viewBox}\n${normalizeBody(body)}`, 'utf8').digest('hex');
}

// ---------------------------------------------------------------- validation

const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/u;
const BANNED_BODY = /<svg|<text|<image|<use|<foreignObject|<script|\bhref\s*=|\son[a-z]+\s*=/i;

const PAYMENT_FAMILY_KEYS = new Set(
  ['cash-note', 'coins', 'receipt', 'refund-arrow', 'calculator']);
function familyOfKey(key) {
  if (PAYMENT_FAMILY_KEYS.has(key)) return null; // core or payment
  for (const family of FAMILY_ORDER) {
    if (family !== 'core' && key.startsWith(`${family}-`)) return family;
  }
  return 'core';
}

function compareEntries(a, b) {
  return FAMILY_ORDER.indexOf(a.family) - FAMILY_ORDER.indexOf(b.family)
    || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0)
    || VARIANT_ORDER[a.variant] - VARIANT_ORDER[b.variant];
}

/** Returns a list of failure strings; empty means the source is canonical. */
export function validateEntries(entries) {
  const failures = [];
  const fail = (where, message) => failures.push(`${where}: ${message}`);
  if (!Array.isArray(entries)) return ['entries: not an array'];

  const keys = new Set(entries.map((e) => e.key));
  if (keys.size !== EXPECTED.keys) fail('registry', `expected ${EXPECTED.keys} keys, found ${keys.size}`);
  if (entries.length !== EXPECTED.entries) {
    fail('registry', `expected ${EXPECTED.entries} entries, found ${entries.length}`);
  }
  for (const [family, count] of Object.entries(EXPECTED.families)) {
    // The five R-16 glyphs may sit in core or the payment family;
    // the combined count is the invariant, not the split.
    if (family === 'core' || family === 'payment') continue;
    const found = entries.filter((e) => e.family === family).length;
    if (found !== count) fail('registry', `family ${family}: expected ${count} entries, found ${found}`);
  }
  const corePayment = entries
    .filter((e) => e.family === 'core' || e.family === 'payment').length;
  if (corePayment !== EXPECTED.families.core + EXPECTED.families.payment) {
    fail('registry', `family core+payment: expected `
      + `${EXPECTED.families.core + EXPECTED.families.payment} entries, found ${corePayment}`);
  }
  for (const [variant, count] of Object.entries(EXPECTED.variants)) {
    const found = entries.filter((e) => e.variant === variant).length;
    if (found !== count) fail('registry', `variant ${variant}: expected ${count} entries, found ${found}`);
  }
  for (const { key } of REFUSED_KEYS) {
    if (keys.has(key)) fail(key, 'refused key is present in the registry');
  }

  const seen = new Set();
  const bodyHashes = new Map();
  const byKeyVariant = new Map();
  for (const entry of entries) {
    const where = `${entry.key}/${entry.variant}`;
    if (!KEY_GRAMMAR.test(entry.key)) fail(where, 'key breaks the key grammar');
    if (!FAMILY_ORDER.includes(entry.family)) fail(where, `unknown family "${entry.family}"`);
    else if (familyOfKey(entry.key) !== null
        && familyOfKey(entry.key) !== entry.family) {
      fail(where, `family "${entry.family}" disagrees with the key prefix`);
    }
    const legalViewBox = VIEW_BOX[entry.family]?.[entry.variant];
    if (!legalViewBox) fail(where, `variant "${entry.variant}" is illegal for family ${entry.family}`);
    else if (entry.viewBox !== legalViewBox) {
      fail(where, `viewBox "${entry.viewBox}" should be "${legalViewBox}"`);
    }
    if (entry.key.endsWith('-fill') && entry.family !== 'core') {
      fail(where, '-fill is legal in core only');
    }
    if (seen.has(where)) fail(where, 'duplicate key+variant');
    seen.add(where);
    byKeyVariant.set(where, entry);
    if (!['flip', 'keep'].includes(entry.rtl)) fail(where, `rtl "${entry.rtl}" is undecided`);
    if (!FILLED_VALUES.has(entry.filled)) fail(where, `unknown filled value "${entry.filled}"`);
    if (!LABEL_VALUES.has(entry.labelPairing)) fail(where, `unknown labelPairing "${entry.labelPairing}"`);
    if (!BODY_STATUS_VALUES.has(entry.bodyStatus)) fail(where, `unknown bodyStatus "${entry.bodyStatus}"`);
    if (!Number.isInteger(entry.seat)) fail(where, 'seat is not an integer');
    if (typeof entry.source !== 'string' || entry.source === '') fail(where, 'source is missing');

    const hasBody = typeof entry.body === 'string' && entry.body.trim() !== '';
    if (entry.bodyStatus === 'missing' && hasBody) fail(where, 'bodyStatus missing but a body is present');
    if (entry.bodyStatus !== 'missing' && !hasBody) fail(where, `bodyStatus ${entry.bodyStatus} but no body`);
    if (entry.body !== null && !hasBody && entry.bodyStatus === 'missing') {
      fail(where, 'missing body must be null, not an empty string');
    }
    if (hasBody) {
      if (EMOJI.test(entry.body)) fail(where, 'body contains an emoji or pictograph');
      if (BANNED_BODY.test(entry.body)) fail(where, 'body contains a banned element or attribute');
      if (['core', 'cat', 'pay'].includes(entry.family) && /#[0-9a-fA-F]{3,8}\b/.test(entry.body)) {
        fail(where, 'hex literal in a core/cat/pay body (currentColor only)');
      }
      const hash = hashBody(entry.viewBox, entry.body);
      const prior = bodyHashes.get(hash);
      if (prior) fail(where, `normalised body duplicates ${prior} (undeclared alias)`);
      bodyHashes.set(hash, where);
    }
    for (const synonym of entry.synonyms ?? []) {
      if (synonym !== synonym.toLowerCase()) fail(where, `synonym "${synonym}" is not lowercase`);
      if (keys.has(synonym)) fail(where, `synonym "${synonym}" is a real key`);
      if (EMOJI.test(synonym)) fail(where, `synonym "${synonym}" contains an emoji`);
    }
  }

  const sorted = [...entries].sort(compareEntries);
  for (let i = 0; i < entries.length; i += 1) {
    if (entries[i] !== sorted[i]) {
      fail('registry', `entries out of canonical order at ${entries[i].key}/${entries[i].variant} `
        + `(family core, cat, pay, empty, prod, promo, trust; then key; then hero, slim, inline)`);
      break;
    }
  }

  // Pair reciprocity against the closed allowlist; fill inherits rtl.
  for (const [outline, fill] of Object.entries(FILL_PAIRS)) {
    const a = byKeyVariant.get(`${outline}/default`);
    const b = byKeyVariant.get(`${fill}/default`);
    if (!a || !b) { fail(outline, `fill pair ${outline} / ${fill} is incomplete`); continue; }
    if (a.pair !== fill || b.pair !== outline) fail(outline, `pair fields are not reciprocal with ${fill}`);
    if (b.filled !== 'fill-variant') fail(fill, 'filled is not fill-variant');
    if (a.rtl !== b.rtl) fail(fill, 'rtl does not inherit the outline pair');
  }
  for (const entry of entries) {
    if (entry.pair !== null && !Object.hasOwn(FILL_PAIRS, entry.key)
      && !Object.values(FILL_PAIRS).includes(entry.key)) {
      fail(entry.key, `pair "${entry.pair}" is outside the closed -fill allowlist`);
    }
    if (entry.key.endsWith('-fill') && entry.filled !== 'fill-variant') {
      fail(entry.key, '-fill key without filled fill-variant');
    }
  }

  // Promo variant completeness: all three variants or the key fails.
  for (const key of keys) {
    if (!key.startsWith('promo-')) continue;
    for (const variant of ['hero', 'slim', 'inline']) {
      if (!byKeyVariant.has(`${key}/${variant}`)) fail(key, `promo variant ${variant} is missing`);
    }
  }

  // Assigned bodies byte-for-byte (reconciliation section 5.3, seat 85).
  for (const [key, body] of Object.entries(ASSIGNED_BODIES)) {
    const entry = byKeyVariant.get(`${key}/default`);
    if (!entry) { fail(key, 'assigned key is missing from the registry'); continue; }
    if (entry.body !== body) fail(key, 'body differs from the assigned section 5.3 body');
    if (entry.seat !== 85) fail(key, `seat should be 85, found ${entry.seat}`);
    if (entry.rtl !== 'keep') fail(key, 'assigned keys keep in RTL');
  }
  return failures;
}

// ------------------------------------------------------------------ building

function countBy(entries, field) {
  const counts = {};
  for (const entry of entries) counts[entry[field]] = (counts[entry[field]] ?? 0) + 1;
  return counts;
}

export function buildRegistry(source) {
  const entries = applyRulings(source.entries).entries.map((entry) => {
    const out = {
      key: entry.key,
      family: entry.family,
      group: entry.group,
      variant: entry.variant,
      viewBox: entry.viewBox,
      rtl: entry.rtl,
      filled: entry.filled,
      labelPairing: entry.labelPairing,
      pair: entry.pair,
      seat: entry.seat,
      source: entry.source,
      bodyStatus: entry.bodyStatus,
      body: entry.body ?? null,
      sha256: entry.body ? hashBody(entry.viewBox, entry.body) : null,
    };
    if (entry.synonyms) out.synonyms = entry.synonyms;
    if (entry.note) out.note = entry.note;
    return out;
  });
  const missing = entries.filter((e) => e.bodyStatus === 'missing');
  const flip = entries.filter((e) => e.rtl === 'flip');
  return {
    schema: 'bazaarui-icon-registry/1',
    generatedBy: 'tools/icon-registry.mjs',
    source: SOURCE_PATH,
    spec: [
      'docs/redesign/design/system-token-icon-reconciliation.md s5 (canonical registry)',
      'docs/redesign/design/icon-manifest-contact-sheet.md s4 (body canonical form, sha256 normalisation)',
      'docs/redesign/apply-rulings.md R-01..R-05 (R-02 alias applied form)',
      'docs/redesign/apply-rulings.md R-14 (prod-mobile refused, replacement prod-phone), '
        + 'R-15 (undo canonical, rtl flip), R-16 (cash-note, coins, receipt, refund-arrow, '
        + 'calculator canonical), R-17 (empty-cart rtl flip), R-18 (refund-arrow rtl keep): '
        + '177 keys / 185 entries',
    ],
    about: 'Canonical icon registry with a sha256 bound to every present body. '
      + 'Hosts pass keys only; an unknown key renders generic (prod- keys fall back to prod-generic). '
      + 'Entries with bodyStatus missing have body null and sha256 null: the spec gives no exact body '
      + 'and none is invented here. Regenerate with node tools/icon-registry.mjs; CI drift-checks with --check.',
    hash: {
      algorithm: 'sha256',
      input: 'viewBox + "\\n" + normalisedBody',
      normalisation: [
        'trim leading/trailing whitespace',
        'collapse every whitespace run to one space',
        'remove the space in " />" and any space between ">" and "<"',
        'nothing else: attribute order and number spelling are significant',
      ],
    },
    counts: {
      keys: new Set(entries.map((e) => e.key)).size,
      entries: entries.length,
      bodiesPresent: entries.length - missing.length,
      bodiesMissing: missing.length,
      bodyStatus: countBy(entries, 'bodyStatus'),
      families: Object.fromEntries(FAMILY_ORDER.map((f) => [f, entries.filter((e) => e.family === f).length])),
      variants: countBy(entries, 'variant'),
      flipEntries: flip.length,
      flipKeys: new Set(flip.map((e) => e.key)).size,
    },
    flipRegistry: flip.map((e) => ({ key: e.key, variant: e.variant, family: e.family })),
    missingBodies: missing.map((e) => ({
      key: e.key, variant: e.variant, family: e.family, source: e.source, note: e.note ?? null,
    })),
    refusedKeys: REFUSED_KEYS,
    aliasTemplate: ALIAS_TEMPLATE,
    entries,
  };
}

export function renderRegistry(source) {
  return `${JSON.stringify(buildRegistry(source), null, 1)}\n`;
}

// ----------------------------------------------------------------------- CLI

function readJson(relativePath) {
  return JSON.parse(readFileSync(join(root, relativePath), 'utf8'));
}

function summarise(registry) {
  const c = registry.counts;
  return `${c.keys} keys / ${c.entries} entries, ${c.bodiesPresent} bodies hashed, `
    + `${c.bodiesMissing} missing, ${c.flipEntries} flip entries (${c.flipKeys} keys)`;
}

function checkManifestHashes(manifestText) {
  // Independent of the byte comparison: a hand-edited body whose hash was
  // not recomputed, or a stale flip/missing list, fails by name.
  const failures = [];
  let manifest;
  try {
    manifest = JSON.parse(manifestText);
  } catch (error) {
    return [`${MANIFEST_PATH}: not valid JSON (${error.message})`];
  }
  for (const entry of manifest.entries ?? []) {
    const where = `${entry.key}/${entry.variant}`;
    if (entry.body) {
      const expected = hashBody(entry.viewBox, entry.body);
      if (entry.sha256 !== expected) failures.push(`${where}: sha256 does not recompute from viewBox + body`);
    } else if (entry.sha256 !== null) {
      failures.push(`${where}: sha256 present without a body`);
    }
  }
  const flip = (manifest.entries ?? []).filter((e) => e.rtl === 'flip')
    .map((e) => `${e.key}/${e.variant}`);
  const listedFlip = (manifest.flipRegistry ?? []).map((e) => `${e.key}/${e.variant}`);
  if (JSON.stringify(flip) !== JSON.stringify(listedFlip)) {
    failures.push(`${MANIFEST_PATH}: flipRegistry disagrees with the entries`);
  }
  const missing = (manifest.entries ?? []).filter((e) => e.bodyStatus === 'missing')
    .map((e) => `${e.key}/${e.variant}`);
  const listedMissing = (manifest.missingBodies ?? []).map((e) => `${e.key}/${e.variant}`);
  if (JSON.stringify(missing) !== JSON.stringify(listedMissing)) {
    failures.push(`${MANIFEST_PATH}: missingBodies disagrees with the entries`);
  }
  return failures;
}

function firstDrift(expectedText, actualText) {
  try {
    const expected = JSON.parse(expectedText).entries ?? [];
    const actual = JSON.parse(actualText).entries ?? [];
    const byId = new Map(actual.map((e) => [`${e.key}/${e.variant}`, e]));
    for (const entry of expected) {
      const id = `${entry.key}/${entry.variant}`;
      if (JSON.stringify(byId.get(id)) !== JSON.stringify(entry)) return id;
    }
    if (actual.length !== expected.length) return 'entry count';
  } catch { /* fall through to the generic message */ }
  return 'registry header, counts, flipRegistry, missingBodies or formatting';
}

function main(argv) {
  const mode = argv[0] ?? '--write';
  if (mode === '--help' || mode === '-h') {
    console.log('Usage: node tools/icon-registry.mjs [--write | --check]');
    console.log(`Regenerates ${MANIFEST_PATH} from ${SOURCE_PATH}; --check exits 1 on drift.`);
    return 0;
  }
  if (!['--write', '--check'].includes(mode) || argv.length > 1) {
    console.error(`icon-registry: unknown argument "${argv.join(' ')}" (expected --write or --check)`);
    return 2;
  }

  let source;
  try {
    source = readJson(SOURCE_PATH);
  } catch (error) {
    console.error(`icon-registry: cannot read ${SOURCE_PATH} (${error.message})`);
    return 2;
  }
  const ruled = applyRulings(source.entries ?? []);
  const failures = [...ruled.failures, ...validateEntries(ruled.entries)];
  if (failures.length > 0) {
    for (const failure of failures) console.error(`icon-registry: ${SOURCE_PATH}: ${failure}`);
    console.error(`icon-registry: ${failures.length} source failure(s); ${MANIFEST_PATH} not written`);
    return 1;
  }

  const rendered = renderRegistry(source);
  const registry = JSON.parse(rendered);

  if (mode === '--write') {
    mkdirSync(join(root, dirname(MANIFEST_PATH)), { recursive: true });
    writeFileSync(join(root, MANIFEST_PATH), rendered);
    console.log(`icon-registry: wrote ${MANIFEST_PATH} (${summarise(registry)})`);
    return 0;
  }

  let actual;
  try {
    actual = readFileSync(join(root, MANIFEST_PATH), 'utf8');
  } catch {
    console.error(`icon-registry: ${MANIFEST_PATH} is missing; run node tools/icon-registry.mjs`);
    return 1;
  }
  const hashFailures = checkManifestHashes(actual);
  for (const failure of hashFailures) console.error(`icon-registry: ${failure}`);
  if (actual !== rendered) {
    console.error(`icon-registry: ${MANIFEST_PATH} drifts from ${SOURCE_PATH} `
      + `(first difference: ${firstDrift(rendered, actual)}); run node tools/icon-registry.mjs`);
    return 1;
  }
  if (hashFailures.length > 0) return 1;
  console.log(`icon-registry: check ok (${summarise(registry)}, hashes recompute, no drift)`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2));
}
