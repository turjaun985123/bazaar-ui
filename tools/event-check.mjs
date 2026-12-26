/**
 * BazaarUI event manifest machinery (CI/dev only; zero dependencies,
 * Node >= 20).
 *
 * Owns exactly two files: this tool and the generated
 * manifest/events.json. It inventories every literal bz-* event name
 * in event position (dispatch, helper dispatch, listener, showcase
 * log/declared set) across components/ and showcase/, cross-checks
 * the per-component manifests in manifest/components/, and records
 * the result against the canonical event set derived from
 * docs/redesign/design/system-event-manifest.md (seat 89) as amended
 * by the audits: audit-consistency V-01..V-03 (event names win,
 * local-consequence cancelability, source/reason/value key law) and
 * P-01/P-03 (sensitivity words public/pseudonymous/behavioural/
 * never-log; privacy system-privacy.md section 5.3 Class D closed
 * list supersedes the event spec section 4.6 list of 8:
 * bz-phone-change is in, bz-phone-confirm is out, Q&A compose is in,
 * search query is the named per-keystroke exception).
 * Coordinator rulings R-01..R-07 (docs/redesign/apply-rulings.md)
 * bind; R-01..R-05 change no event name. R-07: bz-detail-control-
 * change and bz-preferences-change are showcase-internal events:
 * they keep the bz- grammar, are declared under showcaseInternal
 * in the generated manifest, and are exempt from the canonical
 * component event registry. The exemption is showcase-scoped: the
 * same name in components/ or in a component manifest is still a
 * failure. Legacy bz-image-change (old components/image-gallery.js,
 * blocked seat) stays a named legacy failure until that seat lands.
 *
 * Canonical derivation (no hand-copied list to drift): parse the
 * section 2.2 per-spec table of the event spec (237 distinct
 * backticked names, including legacy mentions), apply the section 5
 * renames and deletions embedded below, and the result is 225
 * canonical events. The spec text claims 229 proposed (section 2.1)
 * and audit V-01 repeats 229; that claim does not reproduce from
 * the spec's own table under its own section 5 rulings, so the
 * deviation is recorded in the manifest derivation block instead of
 * padding the list to reach 229. Of the 225, the shipped subset is
 * whatever manifest/components/*.json declares; the rest are
 * proposed events for deferred components, status
 * "proposed-unshipped", with no invented payload.
 *
 * Usage:
 *   node tools/event-check.mjs           regenerate manifest/events.json
 *   node tools/event-check.mjs --write   same, explicit
 *   node tools/event-check.mjs --check   CI mode: regenerate in memory,
 *                                        compare byte-for-byte with the
 *                                        committed manifest, and exit 1
 *                                        on drift, on any legacy name in
 *                                        event position, on any unknown
 *                                        (non-canonical, non-legacy) name
 *                                        in event position, or on any
 *                                        dynamic event-name construction
 *   node tools/event-check.mjs --help
 *
 * Write mode always writes the inventory (legacy/unknown findings are
 * recorded in it and printed as warnings) so the manifest can be
 * committed while other seats fix the flagged sites; --check is the
 * gate. Other deviations (payload-key drift, cancelable drift,
 * neverLog drift, declared-but-unemitted, showcase host simulation)
 * are recorded in the manifest deviations list and printed, but do
 * not fail --check: they belong to the owning component seats.
 *
 * Grammar (spec section 3): bz-entity[-qualifier]-verb, at most four
 * segments after bz-, verb from the closed list or a phrasal verb
 * from the closed phrasal list, phrasal match first. The spec says
 * 57 admitted final-segment verbs; its own list enumerates 58
 * (attempt/end/failed/rejected/load are phrasal-only and excluded
 * here). Recorded as a deviation; the list as written wins.
 *
 * This module is importable (validator seats may reuse the exports);
 * importing it runs nothing. Product code never imports it.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const MANIFEST_PATH = 'manifest/events.json';
export const SPEC_PATH = 'docs/redesign/design/system-event-manifest.md';
const EXPECTED = { tableDistinct: 246, canonical: 234, specClaimedProposed: 229 }; // R-33 Tier2 seller/admin events

// ------------------------------------------------------------ canonical law

// Spec section 3.2 closed verb list, as written (58, not the claimed 57).
export const VERBS = Object.freeze([
  // change
  'change', 'input', 'update', 'resolve', 'expand', 'minimise', 'zoom',
  'rotate', 'fullscreen', 'toggle',
  // selection and activation
  'select', 'activate', 'action', 'open', 'close', 'dismiss', 'visit',
  'follow', 'share', 'copy',
  // intent and submission
  'submit', 'apply', 'request', 'confirm', 'cancel', 'discard',
  'continue', 'checkout', 'collect', 'subscribe', 'unsubscribe',
  'consent', 'withdraw', 'notify', 'ask', 'answer', 'appeal', 'report',
  'vote', 'acknowledge', 'retry', 'edit', 'resend', 'clear', 'save',
  'undo', 'add', 'remove', 'delete', 'chat', 'disclose',
  // lifecycle fact (attempt/failed/rejected/load are phrasal-only)
  'complete', 'impression', 'error', 'invalid', 'limit', 'play', 'pause',
]);

// Spec section 3.3 closed phrasal verbs (final two or three segments).
// 'status-check' is added because the canonical table itself ships
// bz-payment-status-check beside bz-loading-check-status and
// bz-place-order-check-status: both orders exist in the spec, so both
// parse, and the inconsistency is recorded in the grammar block.
export const PHRASAL_VERBS = Object.freeze([
  'mark-all-read', 'mark-read', 'mark-unread', 'set-default',
  'undo-delete', 'load-more', 'sign-in', 'step-up', 'check-status',
  'status-check', 'copy-failed', 'disabled-attempt', 'add-rejected',
]);

const VERB_SET = new Set(VERBS);
const PHRASAL_SET = new Set(PHRASAL_VERBS);

/**
 * Parse a name against the section 3 grammar. Returns
 * { entity, qualifier, verb, phrasal } or null. Entity is the first
 * segment after bz-; any middle segments are the qualifier.
 */
export function parseGrammar(name) {
  if (!/^bz-[a-z][a-z0-9]*(-[a-z][a-z0-9]*)+$/.test(name)) return null;
  const segments = name.slice(3).split('-');
  if (segments.length < 2 || segments.length > 4) return null;
  for (const take of [3, 2]) {
    if (segments.length > take) {
      const tail = segments.slice(-take).join('-');
      if (PHRASAL_SET.has(tail)) {
        const head = segments.slice(0, -take);
        return {
          entity: head[0],
          qualifier: head.length > 1 ? head.slice(1).join('-') : null,
          verb: tail,
          phrasal: true,
        };
      }
    }
  }
  const verb = segments[segments.length - 1];
  if (!VERB_SET.has(verb)) return null;
  const head = segments.slice(0, -1);
  return {
    entity: head[0],
    qualifier: head.length > 1 ? head.slice(1).join('-') : null,
    verb,
    phrasal: false,
  };
}

// Spec section 5.1 grammar renames applied in place (14 rows, two of
// which merge into an existing canonical name) plus the section 5.4
// order-header-step-up merge, recorded under deletions.
export const RENAMES = Object.freeze({
  'bz-add-to-cart': 'bz-cart-add',
  'bz-buy-now': 'bz-checkout-continue',
  'bz-place-order': 'bz-order-submit',
  'bz-buy-blocked': 'bz-buy-invalid',
  'bz-place-order-blocked': 'bz-order-invalid',
  'bz-countdown-end': 'bz-countdown-complete',
  'bz-loading-timeout': 'bz-loading-error',
  'bz-loading-escape': 'bz-loading-dismiss',
  'bz-seller-disclosure': 'bz-seller-disclose',
  'bz-phone-paste-choice': 'bz-phone-confirm',
  'bz-price-summary-acknowledge-change': 'bz-price-summary-acknowledge',
  'bz-verification-change-destination': 'bz-verification-edit',
  'bz-order-lookup-support': 'bz-order-lookup-request',
  'bz-alert-copy-reference': 'bz-alert-copy',
  'bz-voucher-wallet-browse-collectable': 'bz-voucher-wallet-open',
  'bz-voucher-wallet-sign-in': 'bz-voucher-wallet-request',
});

// Deleted names: spec section 10 item 1 eleven synonyms/placeholders,
// plus the bz-qa-verb placeholder (section 5.1 last row).
export const DELETED = Object.freeze([
  'bz-media-viewer-dismiss', 'bz-error-summary-error',
  'bz-pagination-ready', 'bz-promo-change', 'bz-empty-cta',
  'bz-promo-cta', 'bz-sort-select', 'bz-suggestion-select',
  'bz-order-header-step-up', 'bz-field-change', 'bz-restock-alert',
  'bz-qa-verb',
]);

/**
 * Every superseded name that must never appear in event position,
 * mapped to its canonical replacement (null = deleted, no direct
 * replacement). Sources: section 5.1 renames, section 5.2 synonyms,
 * section 5.3 legacy migration table (24 tokens counting the bare
 * bz-search / bz-rating from shipped code), section 10 deletions.
 * No dual emission, no alias shims.
 */
export const LEGACY_EVENTS = Object.freeze({
  ...Object.fromEntries(Object.entries(RENAMES).map(([from, to]) => [from, to])),
  'bz-media-viewer-dismiss': 'bz-media-viewer-close',
  'bz-error-summary-error': 'bz-alert-error',
  'bz-pagination-ready': null,
  'bz-promo-change': 'bz-campaign-change',
  'bz-empty-cta': 'bz-empty-action',
  'bz-promo-cta': 'bz-promo-activate',
  'bz-sort-select': 'bz-sort-change',
  'bz-suggestion-select': 'bz-search-suggestion-select',
  'bz-order-header-step-up': 'bz-order-lookup-step-up',
  'bz-field-change': null,
  'bz-restock-alert': 'bz-restock-subscribe',
  'bz-qa-verb': null,
  'bz-entity-verb': null,
  'bz-logo-click': 'bz-header-select',
  'bz-wishlist-click': 'bz-header-select',
  'bz-cart-click': 'bz-header-select',
  'bz-account-click': 'bz-header-select',
  'bz-chat-click': 'bz-seller-chat',
  'bz-shop-click': 'bz-seller-visit',
  'bz-product-click': 'bz-product-open',
  'bz-remove-item': 'bz-cart-remove',
  'bz-search': 'bz-search-submit',
  'bz-rating': 'bz-rating-change',
  'bz-helpful-vote': 'bz-review-helpful-vote',
  'bz-follow-toggle': 'bz-seller-follow',
  'bz-image-change': 'bz-media-change',
  'bz-load-more': 'bz-load-more-request',
  'bz-drawer-open': 'bz-cart-open',
  'bz-drawer-close': 'bz-cart-close',
  'bz-checkout-click': 'bz-cart-checkout',
  'bz-continue-shopping': 'bz-cart-continue',
});

/**
 * Class D never-log events: privacy section 5.3 closed list as
 * ratified by audit P-03, plus the section 5.4 search exception.
 * bz-qa-ask / bz-qa-answer are conditional: never-log only where the
 * host enables inline compose (the shipped payload is identity only).
 * bz-search-input / bz-search-submit carry the Class D query key
 * (event spec section 4.6 do-not-log) and are never-log.
 * Redaction spelling library-wide: "[redacted]", key name visible.
 */
export const NEVER_LOG_EVENTS = Object.freeze([
  'bz-address-submit', 'bz-coupon-code-submit', 'bz-newsletter-subscribe',
  'bz-order-lookup-submit', 'bz-otp-complete', 'bz-phone-change',
  'bz-return-submit', 'bz-search-change', 'bz-search-clear',
  'bz-search-input', 'bz-search-retry', 'bz-search-submit',
  'bz-search-suggestion-select', 'bz-verification-submit',
]);
export const NEVER_LOG_CONDITIONAL = Object.freeze(['bz-qa-answer', 'bz-qa-ask']);

/**
 * Showcase-internal events (apply-rulings R-07): showcase chrome
 * talking to itself, not component API. Declared here, generated
 * into manifest/events.json under showcaseInternal, exempt from
 * the canonical component registry only in showcase/ files.
 */
export const SHOWCASE_INTERNAL_EVENTS = Object.freeze([
  Object.freeze({
    name: 'bz-detail-control-change',
    surface: 'showcase component-detail page and its controls module',
    purpose: 'a detail-page control changed the previewed component state',
  }),
  Object.freeze({
    name: 'bz-preferences-change',
    surface: 'showcase global toggles',
    purpose: 'a showcase preference (theme, locale, numerals, motion) changed',
  }),
]);
export const SHOWCASE_INTERNAL_NAMES = Object.freeze(
  SHOWCASE_INTERNAL_EVENTS.map((entry) => entry.name));

// Closed Class D detail-key list (event spec section 4.6, privacy 5.3).
export const CLASS_D_KEYS = Object.freeze([
  'addressLine', 'alternatePhone', 'answer', 'code', 'description',
  'detail', 'email', 'name', 'phone', 'query', 'question', 'reference',
  'trackingId',
]);

// Spec section 7.2 cancelable set (local-consequence rule, audit V-02).
// Used only where no shipped component manifest declares the flag.
export const CANCELABLE_SPEC = Object.freeze([
  'bz-address-delete', 'bz-alert-dismiss', 'bz-breadcrumb-select',
  'bz-cart-acknowledge', 'bz-cart-close-request', 'bz-cart-remove',
  'bz-category-menu-toggle', 'bz-checkout-section-toggle',
  'bz-compare-clear', 'bz-compare-expand', 'bz-compare-open',
  'bz-compare-remove', 'bz-coupon-suggestion-dismiss', 'bz-coupon-toggle',
  'bz-error-summary-activate', 'bz-filter-close', 'bz-footer-column-toggle',
  'bz-footer-link-activate', 'bz-header-error-dismiss', 'bz-header-select',
  'bz-nav-select', 'bz-newsletter-dismiss', 'bz-newsletter-subscribe',
  'bz-newsletter-unsubscribe', 'bz-notification-activate',
  'bz-notification-delete', 'bz-notification-dismiss',
  'bz-notification-group-toggle', 'bz-order-submit', 'bz-promo-dismiss',
  'bz-push-withdraw', 'bz-qa-superseded-toggle', 'bz-qa-vote',
  'bz-quantity-remove', 'bz-return-close-request', 'bz-return-submit',
  'bz-review-helpful-vote', 'bz-search-camera-request',
  'bz-search-recent-clear', 'bz-search-suggestion-select',
  'bz-search-voice-request', 'bz-toast-dismiss', 'bz-trust-badge-toggle',
  'bz-verification-cancel', 'bz-voucher-wallet-history-toggle',
  'bz-wishlist-clear', 'bz-wishlist-remove', 'bz-wishlist-toggle',
  'bz-address-submit',
]);

const FACT_VERBS = new Set([
  'complete', 'impression', 'error', 'invalid', 'limit',
  'copy-failed', 'add-rejected', 'disabled-attempt',
]);
const CHANGE_VERBS = new Set([
  'change', 'input', 'update', 'toggle', 'expand', 'minimise', 'zoom',
  'rotate', 'fullscreen',
]);

/** Derived kind (spec section 1): intent, change, or fact. */
export function kindOf(verb) {
  if (FACT_VERBS.has(verb)) return 'fact';
  if (CHANGE_VERBS.has(verb)) return 'change';
  return 'intent';
}

/**
 * Derive the canonical set from the spec section 2.2 table text.
 * Returns { tableNames, canonical } sorted; throws on shape drift so
 * a spec edit cannot silently change the canonical set.
 */
export function deriveCanonical(specText) {
  const start = specText.indexOf('### 2.2');
  const end = specText.indexOf('## 3.', start);
  if (start < 0 || end < 0) throw new Error(`${SPEC_PATH}: section 2.2 table not found`);
  const table = new Set();
  for (const line of specText.slice(start, end).split('\n')) {
    if (!line.startsWith('|')) continue;
    for (const match of line.matchAll(/`(bz-[a-z0-9-]+)`/g)) table.add(match[1]);
  }
  const deleted = new Set(DELETED);
  const canonical = new Set();
  for (const name of table) {
    if (deleted.has(name)) continue;
    canonical.add(RENAMES[name] ?? name);
  }
  return { tableNames: [...table].sort(), canonical: [...canonical].sort() };
}

// ------------------------------------------------------------- source scan

const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/u;

function lineOf(source, index) {
  let line = 1;
  for (let i = 0; i < index; i += 1) if (source[i] === '\n') line += 1;
  return line;
}

/**
 * Skip a string/template/comment starting at index; returns the index
 * just past it, or -1 if index does not start one. Template literals
 * with ${} are skipped whole (event names inside them are dynamic
 * construction, caught by the dispatch scan, not literals).
 */
function skipQuoted(source, index) {
  const ch = source[index];
  if (ch === '/' && source[index + 1] === '/') {
    const nl = source.indexOf('\n', index);
    return nl < 0 ? source.length : nl;
  }
  if (ch === '/' && source[index + 1] === '*') {
    const close = source.indexOf('*/', index + 2);
    return close < 0 ? source.length : close + 2;
  }
  if (ch !== '"' && ch !== "'" && ch !== '`') return -1;
  let i = index + 1;
  while (i < source.length) {
    if (source[i] === '\\') { i += 2; continue; }
    if (source[i] === ch) return i + 1;
    if (ch !== '`' && source[i] === '\n') return i;
    i += 1;
  }
  return source.length;
}

/** Index of the matching close bracket for the open bracket at index. */
function matchBracket(source, index) {
  const open = source[index];
  const close = { '(': ')', '{': '}', '[': ']' }[open];
  let depth = 0;
  let i = index;
  while (i < source.length) {
    const skipped = skipQuoted(source, i);
    if (skipped > i) { i = skipped; continue; }
    if (source[i] === open) depth += 1;
    else if (source[i] === close) {
      depth -= 1;
      if (depth === 0) return i;
    }
    i += 1;
  }
  return -1;
}

/**
 * Keys of the object literal returned by a local method, for spread
 * resolution: `...this._identity()` where `_identity() { return
 * { entityId: ..., purpose: ... }; }` in the same file. Returns an
 * array of keys or null when not statically decidable.
 */
function methodReturnKeys(source, method) {
  const def = new RegExp(
    `\\b${method}\\s*\\([^)]*\\)\\s*\\{`).exec(source);
  if (!def) return null;
  const open = def.index + def[0].length - 1;
  const close = matchBracket(source, open);
  if (close < 0) return null;
  const body = source.slice(open + 1, close);
  const ret = /\breturn\s*\{/.exec(body);
  if (!ret) return null;
  const inner = objectKeys(source, open + 1 + ret.index + ret[0].length - 1);
  return inner.partial ? null : inner.keys;
}

/**
 * Top-level keys of the object literal whose '{' is at index.
 * Returns { keys, partial, optionalKeys } where partial marks
 * spread/computed keys that are not statically decidable, and
 * optionalKeys are keys present only on some conditional variant
 * (conditional spread). Shorthand keys count. A spread of a local
 * method returning an object literal resolves to that method's
 * return keys (R-11 conditional detail variants).
 */
function objectKeys(source, index) {
  const end = matchBracket(source, index);
  if (end < 0) return { keys: null, partial: true, optionalKeys: [] };
  const keys = [];
  const optionalKeys = [];
  let partial = false;
  let i = index + 1;
  let depth = 0;
  let expectKey = true;
  while (i < end) {
    const skipped = skipQuoted(source, i);
    if (skipped > i) {
      if (depth === 0 && expectKey && (source[i] === '"' || source[i] === "'")) {
        keys.push(source.slice(i + 1, skipped - 1));
        expectKey = false;
      }
      i = skipped;
      continue;
    }
    const ch = source[i];
    if (depth === 0 && expectKey && source.startsWith('...', i)) {
      // Spread forms, judged on the spread expression text up to the
      // next top-level comma or the closing brace.
      let j = i + 3;
      let d = 0;
      while (j < end) {
        const sk = skipQuoted(source, j);
        if (sk > j) { j = sk; continue; }
        if ('([{'.includes(source[j])) d += 1;
        else if (')]}'.includes(source[j])) { if (d === 0) break; d -= 1; }
        else if (source[j] === ',' && d === 0) break;
        j += 1;
      }
      const expr = source.slice(i + 3, j).trim();
      const method = /^this\.([A-Za-z_$][\w$]*)\(\s*\)$/.exec(expr);
      const conditionalObject = /\?\s*\{([\s\S]*)\}\s*:\s*\{\s*\}$/.exec(expr)
        || /\?\s*\{\s*\}\s*:\s*\{([\s\S]*)\}$/.exec(expr);
      if (method) {
        const resolved = methodReturnKeys(source, method[1]);
        if (resolved) keys.push(...resolved);
        else partial = true;
      } else if (conditionalObject) {
        const braceAt = source.indexOf('{', i + 3);
        const inner = objectKeys(source, braceAt);
        if (inner.partial) partial = true;
        else {
          keys.push(...inner.keys);
          optionalKeys.push(...inner.keys);
        }
      } else if (expr.startsWith('{')) {
        const inner = objectKeys(source, i + 3 + source.slice(i + 3, j).indexOf('{'));
        if (inner.partial) partial = true;
        else keys.push(...inner.keys);
      } else {
        partial = true;
      }
      expectKey = false;
      i = j;
      continue;
    }
    if (ch === '{' || ch === '[' || ch === '(') { depth += 1; i += 1; continue; }
    if (ch === '}' || ch === ']' || ch === ')') { depth -= 1; i += 1; continue; }
    if (depth === 0 && ch === ',') { expectKey = true; i += 1; continue; }
    if (depth === 0 && expectKey) {
      const id = /^[A-Za-z_$][A-Za-z0-9_$]*/.exec(source.slice(i, end));
      if (id) { keys.push(id[0]); expectKey = false; i += id[0].length; continue; }
      if (ch === '[') partial = true;
    }
    i += 1;
  }
  return { keys, partial, optionalKeys };
}

/**
 * Detail argument resolution (R-09/R-11): an object literal, a
 * ternary of object literals, or a local variable assigned an
 * object literal and then conditionally extended
 * (`if (...) detail.feePoisha = ...`) before the dispatch. Returns
 * { keys, partial, optionalKeys }; keys is the union over variants.
 */
function detailArgKeys(source, argText, argStart, emitIndex) {
  const trimmed = argText.trim();
  const brace = argText.indexOf('{');
  if (brace >= 0 && argText.slice(0, brace).trim() === '') {
    return objectKeys(source, argStart + brace);
  }
  if (/^[A-Za-z_$][\w$]*$/.test(trimmed)) {
    // Nearest preceding `const|let <name> = { ... }` in this file.
    const declRe = new RegExp(
      `(?:const|let)\\s+${trimmed}\\s*=\\s*\\{`, 'g');
    let decl = null;
    for (const m of source.matchAll(declRe)) {
      if (m.index < emitIndex) decl = m;
    }
    if (!decl) return { keys: null, partial: true, optionalKeys: [] };
    const base = objectKeys(source, decl.index + decl[0].length - 1);
    if (base.partial) return base;
    const keys = [...base.keys];
    const optionalKeys = [...base.optionalKeys];
    const between = source.slice(decl.index, emitIndex);
    for (const m of between.matchAll(
      new RegExp(`\\b${trimmed}\\.([A-Za-z_$][\\w$]*)\\s*=`, 'g'))) {
      if (!keys.includes(m[1])) keys.push(m[1]);
      if (!optionalKeys.includes(m[1])) optionalKeys.push(m[1]);
    }
    // A wholesale reassignment between declaration and dispatch is
    // not the literal we read; fail closed.
    if (new RegExp(`(^|[^.\\w$])${trimmed}\\s*=[^=]`).test(
      between.slice(decl[0].length))) {
      return { keys: null, partial: true, optionalKeys: [] };
    }
    return { keys, partial: false, optionalKeys };
  }
  // Ternary of object literals: cond ? { ... } : { ... }
  const ternary = /\?\s*\{/.exec(argText);
  if (ternary) {
    const first = objectKeys(source, argStart + argText.indexOf('{', ternary.index));
    const colon = argText.indexOf(':', ternary.index);
    const secondBrace = colon >= 0 ? argText.indexOf('{', colon) : -1;
    if (secondBrace >= 0 && !first.partial) {
      const second = objectKeys(source, argStart + secondBrace);
      if (!second.partial) {
        const keys = [...new Set([...first.keys, ...second.keys])];
        const optionalKeys = keys.filter(
          (k) => !first.keys.includes(k) || !second.keys.includes(k));
        return { keys, partial: false, optionalKeys };
      }
    }
  }
  return { keys: null, partial: true, optionalKeys: [] };
}

/** Split a call argument list (open paren at index) at top-level commas. */
function splitArgs(source, index) {
  const end = matchBracket(source, index);
  if (end < 0) return [];
  const args = [];
  let depth = 0;
  let start = index + 1;
  let i = start;
  while (i < end) {
    const skipped = skipQuoted(source, i);
    if (skipped > i) { i = skipped; continue; }
    const ch = source[i];
    if (ch === '(' || ch === '{' || ch === '[') depth += 1;
    else if (ch === ')' || ch === '}' || ch === ']') depth -= 1;
    else if (ch === ',' && depth === 0) {
      args.push([start, i]);
      start = i + 1;
    }
    i += 1;
  }
  if (source.slice(start, end).trim() !== '') args.push([start, end]);
  return args;
}

const LITERAL_NAME = /^(['"])(bz-[a-z0-9]+(?:-[a-z0-9]+)*)\1$/;

/**
 * Scan one source file for bz-* names in event position.
 * Returns { emits, listens, references, dynamic } where emits carry
 * statically extractable payload keys / cancelable where present.
 * A CustomEvent(name|type, ...) inside a helper is the sanctioned
 * dispatch helper (spec section 8.2 item 3: the literal lives at the
 * helper call site) and is recorded as a helper definition, not a
 * dynamic construction. Template literals, concatenation, and any
 * other non-literal name argument are dynamic and fail --check.
 */
export function scanSource(source, file) {
  const emits = [];
  const listens = [];
  const references = [];
  const dynamic = [];

  const recordEmit = (name, index, detailKeys, partial, cancelable, conditional, optionalKeys) => {
    emits.push({
      name, file, line: lineOf(source, index),
      detailKeys, detailPartial: partial, cancelable,
      detailOptionalKeys: optionalKeys || [],
      conditional: conditional || false,
    });
  };

  // new CustomEvent(<name>, { bubbles, composed, cancelable, detail })
  for (const match of source.matchAll(/\bnew\s+(?:win\.)?CustomEvent\s*\(/g)) {
    const openParen = match.index + match[0].length - 1;
    const args = splitArgs(source, openParen);
    if (args.length === 0) continue;
    const [nameStart, nameEnd] = args[0];
    const nameArg = source.slice(nameStart, nameEnd).trim();
    let detailKeys = null;
    let partial = false;
    let optionalKeys = [];
    let cancelable = null;
    if (args.length > 1) {
      const options = source.slice(args[1][0], args[1][1]);
      const cancelMatch = /\bcancelable\s*:\s*(true|false)\b/.exec(options);
      if (cancelMatch) cancelable = cancelMatch[1] === 'true';
      const detailMatch = /\bdetail\s*:/.exec(options);
      if (detailMatch) {
        const after = args[1][0] + detailMatch.index + detailMatch[0].length;
        const rest = source.slice(after, args[1][1]);
        // The detail value runs to the end of the options object
        // literal; a trailing options key after it stays undecidable
        // through detailArgKeys failing closed on non-literal forms.
        ({ keys: detailKeys, partial, optionalKeys } = detailArgKeys(
          source, rest.replace(/\}\s*$/, ''), after, match.index));
      }
    }
    const literal = LITERAL_NAME.exec(nameArg);
    if (literal) {
      recordEmit(literal[2], match.index, detailKeys, partial, cancelable, false, optionalKeys);
      continue;
    }
    // Conditional literal pair: cond ? "bz-a" : "bz-b" (both literal).
    const pair = /(['"])(bz-[a-z0-9-]+)\1\s*:\s*(['"])(bz-[a-z0-9-]+)\3/.exec(nameArg);
    if (pair && !nameArg.includes('+') && !nameArg.includes('`')) {
      recordEmit(pair[2], match.index, detailKeys, partial, cancelable, true, optionalKeys);
      recordEmit(pair[4], match.index, detailKeys, partial, cancelable, true, optionalKeys);
      continue;
    }
    if (/^(name|type)$/.test(nameArg)) {
      dynamic.push({ file, line: lineOf(source, match.index), kind: 'helper-definition', argument: nameArg });
      continue;
    }
    dynamic.push({
      file, line: lineOf(source, match.index), kind: 'dynamic-name',
      argument: nameArg.slice(0, 80),
    });
  }

  // Helper dispatch calls: _emit("bz-...", detail, cancelable?) and
  // bare emit/fire equivalents. The definition itself takes a
  // parameter, so only literal first arguments match.
  for (const match of source.matchAll(/\b(_emit|emit|fire|_fire)\s*\(/g)) {
    const openParen = match.index + match[0].length - 1;
    const args = splitArgs(source, openParen);
    if (args.length === 0) continue;
    const nameArg = source.slice(args[0][0], args[0][1]).trim();
    const literal = LITERAL_NAME.exec(nameArg);
    if (!literal) continue;
    let detailKeys = null;
    let partial = false;
    let optionalKeys = [];
    let cancelable = null;
    if (args.length > 1) {
      const detailArg = source.slice(args[1][0], args[1][1]);
      if (detailArg.trim() !== 'undefined' && detailArg.trim() !== 'null') {
        ({ keys: detailKeys, partial, optionalKeys } = detailArgKeys(
          source, detailArg, args[1][0], match.index));
      }
    }
    if (args.length > 2) {
      const third = source.slice(args[2][0], args[2][1]).trim();
      if (third === 'true') cancelable = true;
      else if (third === 'false') cancelable = false;
    }
    recordEmit(literal[2], match.index, detailKeys, partial, cancelable, false, optionalKeys);
  }

  // Listeners and showcase log / declared-set positions.
  for (const match of source.matchAll(
    /\b(addEventListener|removeEventListener|addLog|logEvent)\s*\(\s*(['"])(bz-[a-z0-9]+(?:-[a-z0-9]+)*)\2/g,
  )) {
    listens.push({
      name: match[3], file, line: lineOf(source, match.index),
      via: match[1],
    });
  }
  for (const match of source.matchAll(/\bDECLARED(?:_EVENTS)?\s*=\s*new Set\(\[([^\]]*)\]\)/g)) {
    for (const name of match[1].matchAll(/(['"])(bz-[a-z0-9-]+)\1/g)) {
      listens.push({
        name: name[2], file, line: lineOf(source, match.index),
        via: 'declared-set',
      });
    }
  }

  // Any other exact literal naming a canonical or legacy event is a
  // reference (pattern tables, header comments in string form, docs
  // arrays). Tag names, CSS classes, and tokens never match those
  // sets, so they are not inventoried as events.
  for (const match of source.matchAll(/(['"`])(bz-[a-z0-9]+(?:-[a-z0-9]+)*)\1/g)) {
    references.push({ name: match[2], file, line: lineOf(source, match.index) });
  }

  return { emits, listens, references, dynamic };
}

// ------------------------------------------------------------------ building

function listJs(dir) {
  const out = [];
  for (const entry of readdirSync(join(root, dir), { withFileTypes: true })) {
    if (entry.isDirectory()) out.push(...listJs(`${dir}/${entry.name}`));
    else if (entry.name.endsWith('.js')) out.push(`${dir}/${entry.name}`);
  }
  return out.sort();
}

function readText(relativePath) {
  return readFileSync(join(root, relativePath), 'utf8');
}

export function buildRegistry() {
  const specText = readText(SPEC_PATH);
  const { tableNames, canonical } = deriveCanonical(specText);
  const canonicalSet = new Set(canonical);
  const legacySet = new Set(Object.keys(LEGACY_EVENTS));
  const showcaseInternalSet = new Set(SHOWCASE_INTERNAL_NAMES);
  const neverLogSet = new Set(NEVER_LOG_EVENTS);
  const conditionalSet = new Set(NEVER_LOG_CONDITIONAL);
  const cancelableSpecSet = new Set(CANCELABLE_SPEC);
  const deviations = [];
  const deviate = (kind, where, message) => deviations.push({ kind, where, message });

  if (tableNames.length !== EXPECTED.tableDistinct || canonical.length !== EXPECTED.canonical) {
    deviate('canonical-derivation', SPEC_PATH,
      `section 2.2 table has ${tableNames.length} distinct names deriving `
      + `${canonical.length} canonical; expected ${EXPECTED.tableDistinct} -> `
      + `${EXPECTED.canonical}. Spec or embedded section 5 law changed; `
      + 'update both in the same commit.');
  }
  deviate('spec-count-claim', SPEC_PATH,
    `spec section 2.1 and audit V-01 claim ${EXPECTED.specClaimedProposed} `
    + `proposed canonical events; the section 2.2 table (${tableNames.length} `
    + 'distinct including legacy mentions) under the section 5 renames and '
    + `deletions derives ${canonical.length}. The list is not padded to `
    + 'reach the claimed count.');
  deviate('verb-count-claim', SPEC_PATH,
    `spec section 3.2 claims 57 admitted verbs; its list enumerates `
    + `${VERBS.length} final-segment verbs plus ${PHRASAL_VERBS.length} `
    + 'phrasal verbs. The list as written is embedded.');

  // Per-component manifests: declared emitters, payload schema, flags.
  const componentFiles = listJs('components');
  const showcaseFiles = listJs('showcase');
  const declared = new Map(); // name -> [{tag, slug, event}]
  const manifestSlugs = new Set();
  for (const entry of readdirSync(join(root, 'manifest/components')).sort()) {
    if (!entry.endsWith('.json')) continue;
    const doc = JSON.parse(readText(`manifest/components/${entry}`));
    manifestSlugs.add(doc.slug);
    for (const event of doc.events ?? []) {
      if (!declared.has(event.name)) declared.set(event.name, []);
      declared.get(event.name).push({ tag: doc.tag, slug: doc.slug, event });
      if (showcaseInternalSet.has(event.name)) {
        deviate('manifest-showcase-internal-event', `manifest/components/${entry}`,
          `declares showcase-internal event ${event.name} (apply-rulings R-07); `
          + 'it is not component API and must not enter the canonical registry');
      } else if (legacySet.has(event.name)) {
        deviate('manifest-legacy-event', `manifest/components/${entry}`,
          `declares legacy event ${event.name} (canonical: ${LEGACY_EVENTS[event.name] ?? 'deleted'})`);
      } else if (!canonicalSet.has(event.name)) {
        deviate('manifest-unknown-event', `manifest/components/${entry}`,
          `declares non-canonical event ${event.name}`);
      }
      const classDKeys = (event.detail ?? [])
        .filter((key) => key.sensitivity === 'class-d')
        .map((key) => key.key);
      if (classDKeys.length > 0 && !neverLogSet.has(event.name) && !conditionalSet.has(event.name)) {
        deviate('class-d-outside-closed-list', `manifest/components/${entry}`,
          `${event.name} carries Class D keys (${classDKeys.join(', ')}) but is `
          + 'not on the privacy section 5.3 never-log closed list');
      }
      if (Boolean(event.neverLog) !== (classDKeys.length > 0)) {
        deviate('neverlog-flag-drift', `manifest/components/${entry}`,
          `${event.name} neverLog=${Boolean(event.neverLog)} but Class D keys `
          + `are [${classDKeys.join(', ')}]; privacy section 5.2 requires equality both ways`);
      }
      for (const key of event.detail ?? []) {
        if (!['public', 'class-d'].includes(key.sensitivity)) {
          deviate('sensitivity-vocabulary', `manifest/components/${entry}`,
            `${event.name} detail key ${key.key} sensitivity "${key.sensitivity}" `
            + 'is outside the audit P-01 vocabulary public/class-d');
        }
      }
    }
  }

  // Code inventory.
  const scans = new Map();
  for (const file of [...componentFiles, ...showcaseFiles]) {
    scans.set(file, scanSource(readText(file), file));
  }
  const emitSites = new Map();
  const listenSites = new Map();
  const referenceCounts = new Map();
  const dynamicSites = [];
  const legacyFound = [];
  const unknownFound = [];
  const classify = (name, file, line, position) => {
    if (showcaseInternalSet.has(name) && file.startsWith('showcase/')) {
      return; // R-07: declared under showcaseInternal, exempt from registry
    }
    if (legacySet.has(name)) {
      legacyFound.push({
        name, canonical: LEGACY_EVENTS[name], file, line, position,
      });
    } else if (!canonicalSet.has(name)) {
      unknownFound.push({
        name, file, line, position,
        grammar: parseGrammar(name) ? 'grammar-valid' : 'grammar-invalid',
      });
    }
  };
  for (const [file, scan] of scans) {
    for (const emit of scan.emits) {
      if (!emitSites.has(emit.name)) emitSites.set(emit.name, []);
      emitSites.get(emit.name).push(emit);
      classify(emit.name, file, emit.line, 'emit');
    }
    for (const listen of scan.listens) {
      if (!listenSites.has(listen.name)) listenSites.set(listen.name, []);
      listenSites.get(listen.name).push(listen);
      classify(listen.name, file, listen.line, listen.via);
    }
    for (const ref of scan.references) {
      if (canonicalSet.has(ref.name) || legacySet.has(ref.name)) {
        referenceCounts.set(ref.name, (referenceCounts.get(ref.name) ?? 0) + 1);
      }
    }
    dynamicSites.push(...scan.dynamic);
  }
  const byNameFileLine = (a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0)
    || (a.file < b.file ? -1 : a.file > b.file ? 1 : 0) || a.line - b.line;
  legacyFound.sort(byNameFileLine);
  unknownFound.sort(byNameFileLine);
  dynamicSites.sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : 0) || a.line - b.line);

  // Per-component declared-vs-emitted agreement (spec section 8.2 1-2).
  const mismatches = [];
  for (const file of componentFiles) {
    const slug = file.slice('components/'.length, -'.js'.length);
    const emitted = new Set(scans.get(file).emits.map((e) => e.name));
    if (!manifestSlugs.has(slug)) {
      mismatches.push({
        file, slug, manifest: null,
        emitOnly: [...emitted].sort(), declaredOnly: [],
      });
      deviate('component-without-manifest', file,
        `no manifest/components/${slug}.json; emitted events `
        + `[${[...emitted].sort().join(', ')}] are undeclared`);
      continue;
    }
    const declaredHere = new Set(
      [...declared.entries()]
        .filter(([, rows]) => rows.some((row) => row.slug === slug))
        .map(([name]) => name),
    );
    const emitOnly = [...emitted].filter((n) => !declaredHere.has(n)).sort();
    const declaredOnly = [...declaredHere].filter((n) => !emitted.has(n)).sort();
    if (emitOnly.length > 0 || declaredOnly.length > 0) {
      mismatches.push({ file, slug, manifest: `manifest/components/${slug}.json`, emitOnly, declaredOnly });
    }
  }

  // Showcase emitting a component event simulates the host; it is not
  // a declared emitter and is recorded, not silently accepted.
  for (const file of showcaseFiles) {
    for (const emit of scans.get(file).emits) {
      if (showcaseInternalSet.has(emit.name)) continue; // R-07 internal
      if (!canonicalSet.has(emit.name)) continue; // already flagged legacy/unknown
      deviate('showcase-emits-component-event', `${file}:${emit.line}`,
        `showcase dispatches ${emit.name} (host simulation); declared `
        + `emitters are [${(declared.get(emit.name) ?? []).map((r) => r.tag).join(', ') || 'none'}]`);
    }
  }

  // Payload-key and cancelable drift where statically extractable.
  for (const [name, sites] of emitSites) {
    const rows = declared.get(name) ?? [];
    for (const site of sites) {
      const slug = site.file.startsWith('components/')
        ? site.file.slice('components/'.length, -'.js'.length) : null;
      const row = rows.find((r) => r.slug === slug) ?? rows[0];
      if (!row) continue;
      if (site.cancelable !== null && site.cancelable !== Boolean(row.event.cancelable)) {
        deviate('cancelable-drift', `${site.file}:${site.line}`,
          `${name} dispatch cancelable=${site.cancelable} but manifest `
          + `declares ${Boolean(row.event.cancelable)}`);
      }
      if (site.detailKeys !== null && !site.detailPartial) {
        const schemaKeys = (row.event.detail ?? []).map((key) => key.key);
        // R-09: required:false keys may be absent at a dispatch
        // site; required keys and extra keys remain exact.
        const requiredKeys = (row.event.detail ?? [])
          .filter((key) => key.required).map((key) => key.key);
        const extra = site.detailKeys.filter((key) => !schemaKeys.includes(key));
        const missing = requiredKeys.filter((key) => !site.detailKeys.includes(key));
        if (extra.length > 0 || missing.length > 0) {
          deviate('payload-key-drift', `${site.file}:${site.line}`,
            `${name} dispatch detail keys [${site.detailKeys.join(', ')}] vs `
            + `manifest schema [${schemaKeys.join(', ')}]`
            + (extra.length ? `; extra: ${extra.join(', ')}` : '')
            + (missing.length ? `; missing required: ${missing.join(', ')}` : ''));
        } else if (site.detailKeys.join(',') !== schemaKeys.join(',')
            && !(site.detailOptionalKeys ?? []).length
            && schemaKeys.every((key) => site.detailKeys.includes(key))) {
          deviate('payload-key-order', `${site.file}:${site.line}`,
            `${name} detail key order [${site.detailKeys.join(', ')}] differs `
            + `from manifest schema order [${schemaKeys.join(', ')}] (spec section 4.1)`);
        }
      }
    }
  }

  // Event entries: every canonical event, shipped or proposed.
  const legacyByCanonical = new Map();
  for (const [legacy, target] of Object.entries(LEGACY_EVENTS)) {
    if (!target) continue;
    if (!legacyByCanonical.has(target)) legacyByCanonical.set(target, []);
    legacyByCanonical.get(target).push(legacy);
  }
  const events = canonical.map((name) => {
    const grammar = parseGrammar(name);
    if (!grammar) {
      deviate('canonical-grammar', name, 'canonical name fails the section 3 grammar');
    }
    const rows = declared.get(name) ?? [];
    const shipped = rows.length > 0;
    const detailByEmitter = {};
    const classDKeys = new Set();
    for (const row of rows) {
      detailByEmitter[row.tag] = (row.event.detail ?? []).map((key) => ({
        key: key.key,
        type: key.type,
        required: Boolean(key.required),
        sensitivity: key.sensitivity,
        ...(key.enumValues ? { enumValues: key.enumValues } : {}),
      }));
      for (const key of row.event.detail ?? []) {
        if (key.sensitivity === 'class-d') classDKeys.add(key.key);
      }
    }
    const detailSets = Object.values(detailByEmitter)
      .map((keys) => keys.map((key) => key.key).join(','));
    const sharedDetail = shipped && new Set(detailSets).size === 1
      ? Object.values(detailByEmitter)[0] : null;
    const neverLog = neverLogSet.has(name);
    const conditionalNeverLog = conditionalSet.has(name);
    const kind = grammar ? kindOf(grammar.verb) : 'intent';
    // Sensitivity words per audit P-01, derived: never-log for the
    // Class D closed list, behavioural for change/fact telemetry a
    // host could turn into analytics, pseudonymous where the payload
    // carries identity, otherwise public.
    const hasIdentity = Object.values(detailByEmitter)
      .some((keys) => keys.some((key) => /Id$/.test(key.key) || key.key === 'id'));
    const sensitivity = neverLog || conditionalNeverLog
      ? 'never-log'
      : (kind === 'change' || kind === 'fact' ? 'behavioural'
        : (hasIdentity ? 'pseudonymous' : 'public'));
    return {
      name,
      entity: grammar?.entity ?? null,
      qualifier: grammar?.qualifier ?? null,
      verb: grammar?.verb ?? null,
      phrasalVerb: grammar?.phrasal ?? false,
      kind,
      kindDerived: true,
      status: shipped ? 'shipped' : 'proposed-unshipped',
      emitters: rows.map((row) => row.tag).sort(),
      shared: rows.length > 1,
      bubbles: true,
      composed: true,
      cancelable: shipped
        ? rows.every((row) => Boolean(row.event.cancelable))
          && rows.some((row) => Boolean(row.event.cancelable))
          ? true
          : (rows.some((row) => Boolean(row.event.cancelable)) ? 'mixed' : false)
        : (cancelableSpecSet.has(name) ? true : null),
      cancelableSource: shipped ? 'component-manifest' : 'spec-section-7.2-or-undeclared',
      sensitivity,
      sensitivityDerived: true,
      neverLog,
      neverLogConditional: conditionalNeverLog,
      classDKeys: [...classDKeys].sort(),
      noOpSuppressed: shipped
        ? rows.every((row) => Boolean(row.event.noOpSuppressed)) : null,
      pairedWith: shipped
        ? [...new Set(rows.flatMap((row) => [
          ...(row.event.ordering?.after ?? []),
          ...(row.event.ordering?.before ?? []),
        ]))].sort()
        : [],
      detail: sharedDetail,
      ...(shipped && !sharedDetail ? { detailByEmitter } : {}),
      payloadKnown: shipped,
      emitSites: (emitSites.get(name) ?? []).map((site) => ({
        file: site.file, line: site.line,
        detailKeys: site.detailKeys,
        detailOptionalKeys: site.detailOptionalKeys ?? [],
        detailPartial: site.detailPartial,
        cancelable: site.cancelable,
        conditional: site.conditional,
      })),
      listeners: (listenSites.get(name) ?? []).map((site) => ({
        file: site.file, line: site.line, via: site.via,
      })),
      referenceCount: referenceCounts.get(name) ?? 0,
      legacyNames: (legacyByCanonical.get(name) ?? []).sort(),
    };
  });

  const shippedNames = events.filter((e) => e.status === 'shipped').map((e) => e.name);
  const componentEmitNames = new Set();
  const showcaseListenNames = new Set();
  for (const file of componentFiles) {
    for (const emit of scans.get(file).emits) componentEmitNames.add(emit.name);
  }
  for (const file of showcaseFiles) {
    for (const listen of scans.get(file).listens) showcaseListenNames.add(listen.name);
  }

  // R-07 showcase-internal section: declared, grammar-checked, with
  // their literal sites; never merged into the canonical events list.
  const showcaseInternal = SHOWCASE_INTERNAL_EVENTS.map((entry) => {
    const grammar = parseGrammar(entry.name);
    if (!grammar) {
      deviate('showcase-internal-grammar', entry.name,
        'showcase-internal name fails the section 3 grammar (R-07 keeps bz- grammar)');
    }
    return {
      name: entry.name,
      entity: grammar?.entity ?? null,
      qualifier: grammar?.qualifier ?? null,
      verb: grammar?.verb ?? null,
      phrasalVerb: grammar?.phrasal ?? false,
      kind: grammar ? kindOf(grammar.verb) : 'intent',
      status: 'showcase-internal',
      exemptFromCanonicalRegistry: true,
      ruling: 'docs/redesign/apply-rulings.md R-07',
      surface: entry.surface,
      purpose: entry.purpose,
      emitSites: (emitSites.get(entry.name) ?? []).map((site) => ({
        file: site.file, line: site.line,
        detailKeys: site.detailKeys,
        detailOptionalKeys: site.detailOptionalKeys ?? [],
        detailPartial: site.detailPartial,
        cancelable: site.cancelable,
        conditional: site.conditional,
      })),
      listeners: (listenSites.get(entry.name) ?? []).map((site) => ({
        file: site.file, line: site.line, via: site.via,
      })),
      referenceCount: referenceCounts.get(entry.name) ?? 0,
    };
  });
  for (const entry of showcaseInternal) {
    if (entry.emitSites.length === 0 && entry.listeners.length === 0) {
      deviate('showcase-internal-unused', entry.name,
        'declared showcase-internal event (R-07) has no literal emit or '
        + 'listen site in showcase/; stale declaration');
    }
  }

  deviations.sort((a, b) => (a.kind < b.kind ? -1 : a.kind > b.kind ? 1 : 0)
    || (a.where < b.where ? -1 : a.where > b.where ? 1 : 0)
    || (a.message < b.message ? -1 : a.message > b.message ? 1 : 0));

  return {
    schema: 'bazaarui-event-manifest/1',
    generatedBy: 'tools/event-check.mjs',
    spec: [
      'docs/redesign/design/system-event-manifest.md (seat 89: grammar, '
        + 'payload law, section 5 renames/deletions, section 7.2 cancelable, '
        + 'section 8 bidirectional check)',
      'docs/redesign/design/audit-consistency.md V-01..V-03, P-01, P-03',
      'docs/redesign/design/system-privacy.md section 5.2-5.5 (Class D '
        + 'closed list, search exception, never-log, "[redacted]")',
      'docs/redesign/apply-rulings.md R-01..R-05 (no event-name change); '
        + 'R-07 (bz-detail-control-change and bz-preferences-change are '
        + 'showcase-internal, declared under showcaseInternal, exempt from '
        + 'the canonical component registry)',
    ],
    about: 'Canonical bz-* event registry with the literal-name inventory '
      + 'of components/ and showcase/ in event position. Regenerate with '
      + 'node tools/event-check.mjs; CI gates with --check (drift, legacy, '
      + 'unknown, dynamic names). Zero emoji, zero external references.',
    derivation: {
      method: 'section 2.2 table distinct names, minus section 10 '
        + 'deletions and the bz-qa-verb placeholder, with section 5.1 '
        + 'renames applied in place (two merge into existing names)',
      tableDistinct: tableNames.length,
      renamesApplied: Object.keys(RENAMES).length,
      deletionsApplied: DELETED.length,
      canonical: canonical.length,
      specClaimedProposed: EXPECTED.specClaimedProposed,
      shipped: shippedNames.length,
      proposedUnshipped: canonical.length - shippedNames.length,
    },
    grammar: {
      form: 'bz-entity[-qualifier]-verb, at most four segments after bz-, '
        + 'literal names only, phrasal verb matched before single verb',
      verbs: VERBS,
      phrasalVerbs: PHRASAL_VERBS,
      specClaimedVerbCount: 57,
      phrasalNote: 'spec section 3.3 lists check-status; the canonical '
        + 'table also contains bz-payment-status-check, so status-check '
        + 'parses as a phrasal verb too',
    },
    classD: {
      neverLogEvents: NEVER_LOG_EVENTS,
      neverLogConditional: NEVER_LOG_CONDITIONAL,
      conditionalNote: 'bz-qa-ask / bz-qa-answer are never-log only where '
        + 'the host enables inline compose; shipped payload is identity only',
      classDKeys: CLASS_D_KEYS,
      redaction: '[redacted]',
      onlyPhoneAddressCarrier: 'bz-address-submit',
      onlyEmailCarrier: 'bz-newsletter-subscribe',
      otpChange: 'length only; digits never, code only on bz-otp-complete '
        + 'and bz-verification-submit',
    },
    legacyNames: Object.entries(LEGACY_EVENTS)
      .map(([name, canonicalName]) => ({ name, canonical: canonicalName }))
      .sort((a, b) => (a.name < b.name ? -1 : 1)),
    counts: {
      canonical: canonical.length,
      shippedDeclared: shippedNames.length,
      proposedUnshipped: canonical.length - shippedNames.length,
      componentFiles: componentFiles.length,
      componentManifests: manifestSlugs.size,
      componentEmitDistinct: componentEmitNames.size,
      componentEmitSites: componentFiles
        .reduce((sum, file) => sum + scans.get(file).emits.length, 0),
      showcaseFiles: showcaseFiles.length,
      showcaseListenDistinct: showcaseListenNames.size,
      showcaseInternalDeclared: showcaseInternal.length,
      showcaseInternalEmitSites: showcaseInternal
        .reduce((sum, entry) => sum + entry.emitSites.length, 0),
      showcaseInternalListenSites: showcaseInternal
        .reduce((sum, entry) => sum + entry.listeners.length, 0),
      legacyNamesKnown: Object.keys(LEGACY_EVENTS).length,
      legacyFoundSites: legacyFound.length,
      legacyFoundDistinct: new Set(legacyFound.map((f) => f.name)).size,
      unknownFoundSites: unknownFound.length,
      unknownFoundDistinct: new Set(unknownFound.map((f) => f.name)).size,
      dynamicNameSites: dynamicSites.filter((s) => s.kind === 'dynamic-name').length,
      helperDefinitionSites: dynamicSites.filter((s) => s.kind === 'helper-definition').length,
      deviations: deviations.length,
    },
    inventory: {
      legacyFound,
      unknownFound,
      dynamicSites,
      componentMismatches: mismatches,
      components: Object.fromEntries(componentFiles.map((file) => [file, {
        emits: [...new Set(scans.get(file).emits.map((e) => e.name))].sort(),
        listens: [...new Set(scans.get(file).listens.map((e) => e.name))].sort(),
      }])),
      showcase: Object.fromEntries(showcaseFiles.map((file) => [file, {
        emits: [...new Set(scans.get(file).emits.map((e) => e.name))].sort(),
        listens: [...new Set(scans.get(file).listens.map((e) => e.name))].sort(),
      }])),
    },
    deviations,
    showcaseInternal,
    events,
  };
}

export function renderRegistry() {
  return `${JSON.stringify(buildRegistry(), null, 1)}\n`;
}

// ----------------------------------------------------------------------- CLI

function summarise(registry) {
  const c = registry.counts;
  return `${c.canonical} canonical (${c.shippedDeclared} shipped declared, `
    + `${c.proposedUnshipped} proposed-unshipped), `
    + `${c.componentEmitDistinct} distinct emitted by components, `
    + `${c.showcaseListenDistinct} distinct listened in showcase, `
    + `${c.legacyFoundDistinct} legacy / ${c.unknownFoundDistinct} unknown `
    + `in event position, ${c.deviations} deviations recorded`;
}

function flaggedLines(registry) {
  const lines = [];
  for (const found of registry.inventory.legacyFound) {
    lines.push(`legacy ${found.name} at ${found.file}:${found.line} `
      + `(${found.position}); canonical: ${found.canonical ?? 'deleted, no replacement'}`);
  }
  for (const found of registry.inventory.unknownFound) {
    lines.push(`unknown ${found.name} at ${found.file}:${found.line} `
      + `(${found.position}, ${found.grammar}); not in the canonical set`);
  }
  for (const site of registry.inventory.dynamicSites) {
    if (site.kind === 'dynamic-name') {
      lines.push(`dynamic event name at ${site.file}:${site.line}: ${site.argument}`);
    }
  }
  return lines;
}

function main(argv) {
  const mode = argv[0] ?? '--write';
  if (mode === '--help' || mode === '-h') {
    console.log('Usage: node tools/event-check.mjs [--write | --check]');
    console.log(`Regenerates ${MANIFEST_PATH} from components/, showcase/, `
      + 'manifest/components/ and the event spec; --check exits 1 on drift, '
      + 'legacy, unknown, or dynamic event names.');
    return 0;
  }
  if (!['--write', '--check'].includes(mode) || argv.length > 1) {
    console.error(`event-check: unknown argument "${argv.join(' ')}" (expected --write or --check)`);
    return 2;
  }

  let rendered;
  let registry;
  try {
    registry = buildRegistry();
    rendered = `${JSON.stringify(registry, null, 1)}\n`;
  } catch (error) {
    console.error(`event-check: ${error.message}`);
    return 2;
  }
  if (EMOJI.test(rendered)) {
    console.error('event-check: generated manifest contains an emoji or pictograph; not written');
    return 1;
  }
  const flagged = flaggedLines(registry);

  if (mode === '--write') {
    mkdirSync(join(root, dirname(MANIFEST_PATH)), { recursive: true });
    writeFileSync(join(root, MANIFEST_PATH), rendered);
    console.log(`event-check: wrote ${MANIFEST_PATH} (${summarise(registry)})`);
    for (const line of flagged) console.log(`event-check: warning: ${line}`);
    if (flagged.length > 0) {
      console.log('event-check: --check will exit 1 until the flagged sites are fixed by their owning seats');
    }
    return 0;
  }

  let actual;
  try {
    actual = readFileSync(join(root, MANIFEST_PATH), 'utf8');
  } catch {
    console.error(`event-check: ${MANIFEST_PATH} is missing; run node tools/event-check.mjs`);
    return 1;
  }
  let failed = false;
  if (actual !== rendered) {
    console.error(`event-check: ${MANIFEST_PATH} drifts from components/, `
      + 'showcase/, manifest/components/ or the event spec; '
      + 'run node tools/event-check.mjs');
    failed = true;
  }
  for (const line of flagged) {
    console.error(`event-check: ${line}`);
    failed = true;
  }
  if (failed) return 1;
  console.log(`event-check: check ok (${summarise(registry)}, no drift, no legacy/unknown/dynamic names)`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2));
}
