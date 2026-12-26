/**
 * BazaarUI repository validator (seats 62-63, validator core + B).
 * Run: node --experimental-vm-modules tools/validate.mjs [--json <path>]
 * Exit 0 = all implemented rules pass, delegated browser evidence
 * present, and no NOT-RUN rule.
 * Exit 1 = ERROR / uncovered REVIEW violation, missing delegated
 * evidence, or any NOT-RUN rule.
 * Exit 2 = tool error (self-test failure, unreadable input, non-ASCII
 * report); verdict unknown, never a pass. (system-validator.md 4.3)
 *
 * Binding: docs/redesign/design/system-validator.md (BZV rules),
 * audit-honesty-copy.md section 5 (COPY additions A01-A80),
 * apply-rulings.md R-01 (size caps = measured gzip + 15% + 1024 bytes
 * headroom; design tiers are targets, not gates), R-04 (digit-fold
 * fullwidth range U+FF10-U+FF19), R-05 (registry ownership; the
 * image-gallery blocked seat has landed, so no component carries a
 * blocked exception and every shipped file must pass every rule),
 * R-06 (allowlisted typographic glyph sole-content passes only when
 * aria-hidden or paired with screen-reader text; pictographic
 * sole-content still fails unconditionally), R-07 (showcase-internal
 * events declared by tools/event-check.mjs, exempt from the canonical
 * registry in showcase scope only; legacy bz-image-change remains a
 * named failure). Seat 63 implements the remaining statically
 * decidable BZV families: LAY/MOT/A11Y/PAT, API-002..008, EVT-001..005
 * (shared event inventory), COPY-004..006, BZV-COPY-RECORD structured
 * record checks (audit A01-A80 conditional rows), EXT-006, ICO-010,
 * TOK-009/010, META-006 (JSON manifest purity), ONE-006 static half.
 * Closing evidence (apply-rulings R-29): BZV-EMO-COMMIT and
 * BZV-PAT-006 are implemented here over the resolved commit range
 * (BZV_COMMIT_RANGE, else the GitHub event payload, else the dirty
 * working tree against HEAD locally, else HEAD~1..HEAD); an
 * unresolvable range is a violation, never a pass. BZV-EMO-010 and
 * BZV-EXT-RUNTIME are delegated to the required browser-check job
 * in .github/workflows/ci.yml: this validator statically verifies
 * that job runs tools/browser-check.mjs unconditionally and that
 * the tool carries the rendered emoji scan and the external
 * request count, and fails if either is missing; the workflow as
 * a whole still fails when that job fails. Static subsets are the
 * spec-defined static slice, not a weakened rule: rendered
 * layout/focus/reader behaviour stays browser-check and
 * owner-verdict territory.
 * Deviation recorded: this seat owns exactly this file, so the spec 3.1
 * module split is embedded as data constants here. Allowlist entries
 * are reviewed data with stale-entry failure (BZV-META-002); inline
 * suppression is banned (BZV-META-003). Icon drift reuses seat 58
 * tools/icon-registry.mjs when present; token drift reuses a seat 59
 * token tool under a known name when present, else internal checks
 * against showcase/data/tokens.json. Unimplemented rules print
 * NOT-RUN and fail the gate (BZV-META-004). Output is ASCII PASS/FAIL
 * text only; codepoints are named numerically, never printed.
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const started = Date.now();

const IMPLEMENTED = [
  'BZV-META-001', 'BZV-META-002', 'BZV-META-003', 'BZV-META-004', 'BZV-META-005',
  'BZV-META-006',
  'BZV-EMO-001', 'BZV-EMO-002', 'BZV-EMO-003', 'BZV-EMO-004', 'BZV-EMO-005',
  'BZV-EMO-006', 'BZV-EMO-007', 'BZV-EMO-008', 'BZV-EMO-009', 'BZV-EMO-011',
  'BZV-EMO-012', 'BZV-EMO-COMMIT',
  'BZV-EXT-001', 'BZV-EXT-002', 'BZV-EXT-003', 'BZV-EXT-004', 'BZV-EXT-005',
  'BZV-EXT-006', 'BZV-EXT-007', 'BZV-EXT-008', 'BZV-EXT-009', 'BZV-EXT-010',
  'BZV-ICO-001', 'BZV-ICO-002', 'BZV-ICO-003', 'BZV-ICO-004', 'BZV-ICO-005',
  'BZV-ICO-006', 'BZV-ICO-007', 'BZV-ICO-008', 'BZV-ICO-009', 'BZV-ICO-010',
  'BZV-TOK-001', 'BZV-TOK-002', 'BZV-TOK-003', 'BZV-TOK-004', 'BZV-TOK-005',
  'BZV-TOK-006', 'BZV-TOK-007', 'BZV-TOK-008', 'BZV-TOK-009', 'BZV-TOK-010',
  'BZV-ONE-001', 'BZV-ONE-002', 'BZV-ONE-003', 'BZV-ONE-004', 'BZV-ONE-005',
  'BZV-ONE-006', 'BZV-ONE-007', 'BZV-ONE-008',
  'BZV-API-001', 'BZV-API-002', 'BZV-API-003', 'BZV-API-004', 'BZV-API-005',
  'BZV-API-006', 'BZV-API-007', 'BZV-API-008',
  'BZV-EVT-001', 'BZV-EVT-002', 'BZV-EVT-003', 'BZV-EVT-004', 'BZV-EVT-005',
  'BZV-COPY-001', 'BZV-COPY-002', 'BZV-COPY-003', 'BZV-COPY-004',
  'BZV-COPY-005', 'BZV-COPY-006', 'BZV-COPY-RECORD',
  'BZV-LAY-001', 'BZV-LAY-002', 'BZV-LAY-003', 'BZV-LAY-004', 'BZV-LAY-005',
  'BZV-LAY-006', 'BZV-LAY-007',
  'BZV-MOT-001', 'BZV-MOT-002', 'BZV-MOT-003', 'BZV-MOT-004', 'BZV-MOT-005',
  'BZV-MOT-006', 'BZV-MOT-007', 'BZV-MOT-008',
  'BZV-A11Y-001', 'BZV-A11Y-002', 'BZV-A11Y-003', 'BZV-A11Y-004',
  'BZV-A11Y-005',
  'BZV-PAT-001', 'BZV-PAT-002', 'BZV-PAT-003', 'BZV-PAT-004', 'BZV-PAT-005',
  'BZV-PAT-006',
];
// R-29: no rule is NOT-RUN. The two browser rules are delegated to
// the named required CI job; scanDelegatedBrowserEvidence fails
// this validator if the job or its checks are absent, conditional,
// or allowed to fail. Any future unimplemented rule goes back into
// NOT_RUN and fails the gate (BZV-META-004).
const NOT_RUN = [];
const DELEGATED = [
  ['BZV-EMO-010', 'ci.yml browser-check job: node tools/browser-check.mjs (rendered emoji scan, light and shadow DOM)'],
  ['BZV-EXT-RUNTIME', 'ci.yml browser-check job: node tools/browser-check.mjs (same-origin request log, external count must be 0)'],
];

// Reviewed allowlist (spec 4.4): exact contexts, stale entries fail.
const ALLOWLIST = [
  { id: 'honesty-banned-examples', rule: 'BZV-COPY-001/003', path: 'showcase/pages/foundations-honesty.js',
    match: 'BANNED and REVIEW_FLAGGED literal arrays',
    reason: 'honesty page lists banned phrases only as labelled banned examples',
    owner: 'seat 52/62', expires: 'never', hits: 0 },
  { id: 'banned-list-constants', rule: 'BZV-COPY-001/003', path: 'components, showcase',
    match: 'const BANNED literal array/regex blocks',
    reason: 'runtime claim-rejection lists must name the phrases they reject',
    owner: 'seat 62', expires: 'never', hits: 0 },
  { id: 'tools-from-codepoint', rule: 'BZV-EMO-011', path: 'tools/validate.mjs',
    match: 'String.fromCodePoint numeric vector construction',
    reason: 'self-test vectors built from numbers so glyphs are never committed',
    owner: 'seat 62', expires: 'never', hits: 0 },
  { id: 'digit-fold-regex', rule: 'BZV-EMO-005', path: 'components',
    match: 'Arabic-Indic/fullwidth digit ranges inside a regex character class',
    reason: 'bzFold digit folding (R-04) must name the ranges it folds; code, not copy',
    owner: 'seat 62', expires: 'never', hits: 0 },
  { id: 'zero-width-regex-class', rule: 'BZV-EMO-004', path: 'components/market-footer.js',
    match: 'zero-width characters inside claim-normalisation regex class',
    reason: 'normaliser strips zero-width characters; naming them is the mechanism',
    owner: 'seat 62', expires: 'never', hits: 0 },
  { id: 'danda-after-bangla', rule: 'BZV-EMO-001', path: 'product/showcase/data',
    match: 'U+0964/U+0965 immediately after a Bangla codepoint',
    reason: 'Bengali sentence punctuation closing Bangla strings; typography',
    owner: 'seat 62', expires: 'never', hits: 0 },
  { id: 'tools-scanner-vectors', rule: 'BZV-EMO-011', path: 'tools/*.mjs',
    match: 'decoded-layer pictographs in tool scanner patterns/vectors (raw glyphs still fail)',
    reason: 'tools contain the scanner patterns that ban these codepoints; ASCII output is BZV-META-001',
    owner: 'seat 62', expires: 'never', hits: 0 },
  { id: 'index-favicon-data-uri', rule: 'BZV-EXT-004', path: 'index.html',
    match: 'exact self-contained custom inline SVG favicon data URI in the shell link icon',
    reason: 'apply-rulings R-23: sole data-URI exception, percent-encoded SVG, no external fetch',
    owner: 'validator', expires: 'never', hits: 0 },
  { id: 'manifest-example-data-urls', rule: 'BZV-EXT-001', path: 'manifest/components',
    match: 'non-allowlist URL inside a manifest example/presets data section only',
    reason: 'apply-rulings R-13: example data context, never a fetched subresource',
    owner: 'validator', expires: 'never', hits: 0 },
  { id: 'minus-amount-sign', rule: 'BZV-EMO-001', path: 'components',
    match: 'U+2212 as amount sign (sole sign string or adjacent to taka/digit)',
    reason: 'price anatomy sign; en dash banned as minus, true minus is correct',
    owner: 'seat 62', expires: 'never', hits: 0 },
];
const allowHit = (id) => { const e = ALLOWLIST.find((a) => a.id === id); if (e) e.hits += 1; };

// R-01/R-21: gzip bytes (level 9, mtime 0) re-ratified 2026-12-25
// from the final tree, all 42 components including the landed
// image-gallery replacement; library total 654162 gzip bytes.
// Cap = ceil(measured * 1.15) + 1024, reported as headroom only:
// size is never a gate failure (R-01). A missing measured entry
// fails as an unratified column, not as size.
const MEASURED_GZIP = {
  'seller-stat-cards': 9178,
  'address-form': 24642, 'breadcrumb-trail': 10564, 'cart-drawer': 13355,
  'cart-line-item': 16745, 'category-menu': 20136, 'category-rail': 12378,
  'checkout-section': 9209, 'coupon-box': 10808, 'delivery-options': 18238,
  'empty-state': 12936, 'error-summary': 8164, 'filter-chips': 11029,
  'filter-panel': 23932, 'flash-sale-countdown': 13215, 'image-gallery': 27547,
  'load-more': 10561, 'market-footer': 21656, 'market-header': 17631,
  'mobile-bottom-nav': 10881, 'order-lookup': 14200, 'order-timeline': 23350,
  'otp-input': 14424, 'pagination-bar': 11905, 'payment-picker': 21698,
  'phone-field': 16474, 'price-summary': 16421, 'price-tag': 9337,
  'product-card': 18288, 'promo-banner': 22682, 'qa-item': 17125,
  'quantity-stepper': 13962, 'rating-stars': 19385, 'results-toolbar': 11299,
  'review-card': 22081, 'search-bar': 18403, 'seller-card': 23112,
  'skeleton-card': 5320, 'sort-select': 11032, 'sticky-buy-bar': 12171,
  'stock-status': 11129, 'toast-stack': 12704, 'variant-picker': 14033,
};
const sizeCap = (m) => Math.ceil(m * 1.15) + 1024;

const violations = [];
const seenViolation = new Set();
function fail(rule, path, line, col, message) {
  const key = `${rule}|${path}|${line}|${col}|${message}`;
  if (seenViolation.has(key)) return;
  seenViolation.add(key);
  violations.push({ rule, path, line: line || 1, col: col || 1, message });
}
const counts = {
  filesScanned: 0, byClass: {}, stringsScanned: 0, emojiHits: 0,
  allowlistedUrls: 0, iconsManifest: 0, iconsEmbedded: 0, iconDrift: 0,
  tokensSemantic: 0, contrastPairs: 0, contrastMinText: null,
  contrastMinNonText: null, copyHard: 0, copyReview: 0, copyExempted: 0,
  banglaBannedEntries: 0, components: 0, registry: 0, manifest: 0,
  libraryGzip: 0, iconTool: 'internal', tokenTool: 'internal',
};
const sizeRows = [];

function walk(dir, out = []) {
  for (const name of readdirSync(join(root, dir)).sort()) {
    if (name === '.git' || name === 'node_modules' || name === 'artifacts') continue;
    const rel = dir ? `${dir}/${name}` : name;
    if (statSync(join(root, rel)).isDirectory()) walk(rel, out);
    else out.push(rel);
  }
  return out;
}
function classOf(path) {
  if (path.startsWith('components/')) return 'product';
  if (path.startsWith('showcase/') || path === 'index.html') return 'showcase';
  if (path === 'README.md') return 'docs-user';
  if (path.startsWith('docs/')) return 'docs-design';
  if (path.startsWith('manifest/')) return 'data';
  if (path.startsWith('tools/') || path.startsWith('.github/') || path === 'package.json') return 'tools';
  return 'other';
}
const lineCol = (text, index) => {
  const before = text.slice(0, index);
  return { line: before.split('\n').length, col: index - before.lastIndexOf('\n') };
};
const cpName = (cp) => `U+${cp.toString(16).toUpperCase().padStart(4, '0')}`;
const asciiSafe = (s) => String(s).replace(/[^\x20-\x7E\n]/g,
  (ch) => cpName(ch.codePointAt(0)));

// ------------------------------------------------------------- EMO scan
// Closed allowlist (spec 5.4) with context predicates. Codepoints are
// numbers here so this file never contains the glyphs it bans.
const CP = {
  taka: 0x09F3, middot: 0x00B7, emdash: 0x2014, endash: 0x2013,
  copyright: 0x00A9, degree: 0x00B0, ellipsis: 0x2026, times: 0x00D7,
  minus: 0x2212, danda: 0x0964, doubleDanda: 0x0965,
};
const QUOTES = new Set([0x2018, 0x2019, 0x201C, 0x201D]);
const isBangla = (cp) => cp >= 0x0980 && cp <= 0x09FF;
const isDigitCp = (cp) => (cp >= 0x30 && cp <= 0x39)
  || (cp >= 0x09E6 && cp <= 0x09EF);
const PICTO = /\p{Extended_Pictographic}/u;
const EMOJI_PRES = /\p{Emoji_Presentation}/u;
function backstop(cp) {
  return (cp >= 0x1F000 && cp <= 0x1FAFF) || (cp >= 0x2600 && cp <= 0x27BF)
    || (cp >= 0x2300 && cp <= 0x23FF) || (cp >= 0x2B00 && cp <= 0x2BFF)
    || (cp >= 0x25A0 && cp <= 0x25FF) || (cp >= 0x2190 && cp <= 0x21FF)
    || [0x203C, 0x2049, 0x2122, 0x2139, 0x3002, 0x3030, 0x303D, 0x3297, 0x3299].includes(cp);
}
function sequenceCp(cp) {
  return (cp >= 0xFE00 && cp <= 0xFE0F) || (cp >= 0xE0100 && cp <= 0xE01EF)
    || (cp >= 0x1F3FB && cp <= 0x1F3FF) || (cp >= 0x1F1E6 && cp <= 0x1F1FF)
    || cp === 0x20E3 || (cp >= 0xE0020 && cp <= 0xE007F)
    || (cp >= 0xFFF9 && cp <= 0xFFFB);
}
// Is index i inside a regex character class on its line? Used only for
// the digit-fold / zero-width allowlist contexts.
function inRegexClass(line, i) {
  const open = line.lastIndexOf('[', i);
  if (open < 0) return false;
  const close = line.indexOf(']', i);
  if (close < 0) return false;
  const before = line.slice(0, open);
  return /\/[^/\n]*$/.test(before) || before.includes('replace(/');
}
// Context predicate for allowlisted typography. Returns true if the
// occurrence at `i` in `text` is inside its permitted context.
function allowlistedContext(cp, text, i, cls) {
  const lineStart = text.lastIndexOf('\n', i - 1) + 1;
  let lineEnd = text.indexOf('\n', i); if (lineEnd < 0) lineEnd = text.length;
  const line = text.slice(lineStart, lineEnd);
  const li = i - lineStart;
  const prev = i > 0 ? text.codePointAt(i - 1) : 0;
  const nextCh = text[i + 1] || '';
  const next = nextCh ? nextCh.codePointAt(0) : 0;
  const relaxed = cls === 'docs-design';
  if (isBangla(cp) && cp !== CP.taka) return true; // Bangla block; taka has its own predicate
  if (cp === CP.danda || cp === CP.doubleDanda) {
    // R-12: placeholder templates ("{state} danda {absolute}") carry
    // no Bangla letter on the line; judge the surrounding catalog
    // window, not the line alone.
    const window = text.slice(Math.max(0, i - 600), i + 600);
    if (isBangla(prev) || /[\u0980-\u09FF]/.test(line)
        || /\bbn\s*:/.test(window) || /[\u0980-\u09FF]/.test(window)) {
      allowHit('danda-after-bangla'); return true;
    }
    return false;
  }
  if (cp === CP.taka) {
    if (relaxed) return true;
    if (/BDT|currency/.test(line)) return true;
    if (/replace\(\//.test(line.slice(0, li))) return true; // regex literal
    // Currency context: adjacent digit, placeholder, template expr, or
    // inside a taka span / amount construction on the same line.
    if (isDigitCp(prev) || isDigitCp(next)) return true;
    if ((nextCh && '{}$'.includes(nextCh)) || text[i - 1] === '}') return true;
    if (/class=\\?"tk\\?"|aria-hidden/.test(line.slice(Math.max(0, li - 48), li + 8))) return true;
    if (line.includes('bzMoney') || line.includes('bzGroup')) return true;
    // Decoded escape form: quoted taka concatenated with an amount.
    if (/["'`]\s*\+/.test(line.slice(li + 1, li + 8))) return true;
    if (inRegexClass(line, li)) return true; // parsing pattern, not copy
    return false;
  }
  if (cp === CP.middot || cp === CP.emdash || cp === CP.endash) {
    if (relaxed) return true;
    const before = line.slice(0, li).trim();
    const after = line.slice(li + 1).trim();
    // R-06: sole-content typographic glyph passes only when the
    // element is aria-hidden or carries paired screen-reader text.
    if (/aria-hidden\s*=\s*["']true["'][^>]*>\s*$/.test(before)) return true;
    if (/^<\/[a-z]+>\s*<[a-z]+[^>]*class\s*=\s*["'][^"']*\b(vh|sr|sr-only|visually-hidden)\b/.test(after)) {
      return true;
    }
    // R-11/R-12 template typography: judge a surrounding window so
    // wrapped template lines, closing tags and Bangla combining-mark
    // endings are seen in context, not as isolated lines.
    const winBefore = text.slice(Math.max(0, i - 240), i).trim()
      .replace(/<[^>]*>$/, '').trim();
    const winAfter = text.slice(i + 1, i + 241).trim()
      .replace(/^<[^>]*>/, '').trim();
    if (cp === CP.middot) {
      if (/join\(\s*['"`][^'"`]*$/.test(before)) return true; // separator join
      return /[\p{L}\p{N}\p{M}}]$/u.test(winBefore.replace(/[`"']$/, ''))
        && (/^[\p{L}\p{N}{$]/u.test(winAfter) || /^<[a-z]/.test(winAfter));
    }
    return /[\p{L}\p{N}\p{M}]/u.test(winBefore)
      && /[\p{L}\p{N}\p{M}]/u.test(winAfter);
  }
  if (cp === CP.copyright) return /\d{4}/.test(line.slice(Math.max(0, li - 16), li + 16));
  if (cp === CP.degree) return isDigitCp(prev);
  if (cp === CP.ellipsis) {
    if (relaxed) return true;
    if (/loading|updating|waiting|please wait/i.test(line)) return false;
    // Pagination gap, truncation, or range typography.
    return isDigitCp(prev) || /[\p{L}"')\]]/u.test(text[i - 1] || '')
      || /page|total|pagination|slice|join|aria-hidden/i.test(line);
  }
  if (QUOTES.has(cp)) return true;
  if (cp === CP.times) {
    if (relaxed) return true;
    // Count-badge form: quoted times sign immediately before a
    // placeholder/digit, aria-hidden with paired reader text nearby.
    if (/["'`]/.test(text[i - 1] || '')
        && (nextCh === '$' || nextCh === '{' || isDigitCp(next))) return true;
    return (isDigitCp(prev) || text[i - 1] === '}' || text[i - 1] === ' ')
      && (isDigitCp(next) || nextCh === '{' || nextCh === ' ');
  }
  if (cp === CP.minus) {
    if (relaxed) { allowHit('minus-amount-sign'); return true; }
    if (/replace\(\//.test(line.slice(0, li))) { allowHit('minus-amount-sign'); return true; }
    const quoted = /["'`]/.test(text[i - 1] || '') && /["'`]/.test(nextCh);
    if (quoted || nextCh === '$' || isDigitCp(next) || next === CP.taka || inRegexClass(line, li)) {
      allowHit('minus-amount-sign'); return true;
    }
    return false;
  }
  return false;
}
const ALLOW_CPS = new Set([CP.taka, CP.middot, CP.emdash, CP.endash,
  CP.copyright, CP.degree, CP.ellipsis, CP.times, CP.minus,
  CP.danda, CP.doubleDanda, ...QUOTES]);
// Scan one text layer; returns hits [{rule, cp, index}].
function scanEmojiText(text, cls, layer = 'raw') {
  const hits = [];
  let i = 0;
  while (i < text.length) {
    const cp = text.codePointAt(i);
    const ch = String.fromCodePoint(cp);
    const width = ch.length;
    const lineStart = text.lastIndexOf('\n', i - 1) + 1;
    let lineEnd = text.indexOf('\n', i); if (lineEnd < 0) lineEnd = text.length;
    const line = text.slice(lineStart, lineEnd);
    const li = i - lineStart;
    if (cp === 0xFEFF && i > 0) {
      // Zero-width no-break space mid-file: only the regex-class use.
      if (inRegexClass(line, li)) allowHit('zero-width-regex-class');
      else hits.push({ rule: 'BZV-EMO-008', cp, index: i });
    } else if (cp === 0x200C || cp === 0x200D) {
      const prev = i > 0 ? text.codePointAt(i - 1) : 0;
      const next = text[i + 1] ? text.codePointAt(i + 1) : 0;
      const scriptOk = (c) => isBangla(c) || (c >= 0x0600 && c <= 0x06FF)
        || (c >= 0x0900 && c <= 0x097F);
      if (scriptOk(prev) && scriptOk(next)) { /* conjunct joiner */ }
      else if (inRegexClass(line, li)) allowHit('zero-width-regex-class');
      else hits.push({ rule: 'BZV-EMO-004', cp, index: i });
    } else if (cp === 0x200B) {
      if (inRegexClass(line, li)) allowHit('zero-width-regex-class');
      else hits.push({ rule: 'BZV-EMO-004', cp, index: i });
    } else if ((cp >= 0x0660 && cp <= 0x0669) || (cp >= 0x06F0 && cp <= 0x06F9)
        || (cp >= 0xFF10 && cp <= 0xFF19)) {
      // R-10/R-12: the escaped fold form is canonical; decoded from
      // a JS escape inside a regex class it passes in every class.
      // The raw fullwidth range passes only in product regex code;
      // raw in showcase/docs breaks the escaped canonical form.
      const bracketClass = (() => {
        const open = line.lastIndexOf('[', li);
        const close = line.indexOf(']', li);
        return open >= 0 && close > li && line.slice(open, close).includes('-');
      })();
      if ((inRegexClass(line, li) || bracketClass)
          && (cls === 'product' || layer.includes('js-escape'))) {
        allowHit('digit-fold-regex');
      } else hits.push({ rule: 'BZV-EMO-005', cp, index: i });
    } else if (cp === 0x2022 || cp === 0x2011
        || (cp === 0x00A7 && cls !== 'docs-design')) {
      // Deliberate omissions (spec 5.4): bullet, non-breaking hyphen,
      // section sign in product copy. Lists use markup; middot separates.
      hits.push({ rule: 'BZV-EMO-006', cp, index: i });
    } else if (cp >= 0x0300 && cp <= 0x036F) {
      // Combining marks (R-12): correct in script text and in regex
      // classes naming them; never degraded as pictographs.
      if (!(inRegexClass(line, li) || /[\p{L}\p{M}]/u.test(text[i - 1] || ''))) {
        hits.push({ rule: 'BZV-EMO-001', cp, index: i });
      }
    } else if (sequenceCp(cp)) {
      hits.push({ rule: 'BZV-EMO-003', cp, index: i });
    } else if (ALLOW_CPS.has(cp) || isBangla(cp)) {
      if (!allowlistedContext(cp, text, i, cls)) {
        hits.push({ rule: 'BZV-EMO-001', cp, index: i, context: true });
      }
    } else if (backstop(cp)) {
      hits.push({ rule: 'BZV-EMO-005', cp, index: i });
    } else if (EMOJI_PRES.test(ch)) {
      hits.push({ rule: 'BZV-EMO-002', cp, index: i });
    } else if (PICTO.test(ch)) {
      hits.push({ rule: 'BZV-EMO-001', cp, index: i });
    }
    i += width;
  }
  return hits;
}
// Decode-and-rescan layers (spec 5.3), depth-capped, fail closed.
const NAMED_ENTITIES = {
  star: 0x2605, starf: 0x2605, hearts: 0x2665, heart: 0x2665,
  check: 0x2713, checkmark: 0x2713, cross: 0x2717, ballotx: 0x2717,
  rarr: 0x2192, larr: 0x2190, uarr: 0x2191, darr: 0x2193, harr: 0x2194,
  middot: CP.middot, mdash: CP.emdash, ndash: CP.endash, hellip: CP.ellipsis,
  copy: CP.copyright, deg: CP.degree, times: CP.times, bull: 0x2022,
  lsquo: 0x2018, rsquo: 0x2019, ldquo: 0x201C, rdquo: 0x201D,
};
function decodeLayers(text, path, cls) {
  // Returns [{layer, text, index}] decoded forms worth rescanning.
  const out = [];
  const push = (layer, decoded, index) => {
    if (decoded && decoded !== text) out.push({ layer, text: decoded, index });
  };
  // percent (iterated in caller by re-running on decoded text)
  if (/%[0-9A-Fa-f]{2}/.test(text)) {
    try {
      push('percent', decodeURIComponent(text.replace(/%(?![0-9A-Fa-f]{2})/g, '%25')), 0);
    } catch { /* malformed percent bytes: raw layer already judged */ }
  }
  // HTML entities
  const entityRe = /&#(\d+);|&#x([0-9A-Fa-f]+);|&([a-zA-Z][a-zA-Z0-9]+);/g;
  let m; let entityText = ''; let last = 0; let sawEntity = false;
  while ((m = entityRe.exec(text))) {
    let cp = null;
    if (m[1]) cp = Number(m[1]);
    else if (m[2]) cp = parseInt(m[2], 16);
    else if (NAMED_ENTITIES[m[3].toLowerCase()] !== undefined) {
      cp = NAMED_ENTITIES[m[3].toLowerCase()];
    } else if (['amp', 'lt', 'gt', 'quot', 'apos', 'nbsp'].includes(m[3].toLowerCase())) {
      cp = { amp: 38, lt: 60, gt: 62, quot: 34, apos: 39, nbsp: 160 }[m[3].toLowerCase()];
    } else if (cls === 'product' || cls === 'showcase') {
      const { line, col } = lineCol(text, m.index);
      fail('BZV-EMO-011', path, line, col,
        `unknown named entity &${m[3]}; fails closed in ${cls} template`);
      continue;
    }
    if (cp !== null && cp <= 0x10FFFF) {
      entityText += text.slice(last, m.index) + String.fromCodePoint(cp);
      last = m.index + m[0].length; sawEntity = true;
    }
  }
  if (sawEntity) push('entity', entityText + text.slice(last), 0);
  // JS escapes in strings/templates/JSON
  if (/\\u\{[0-9A-Fa-f]+\}|\\u[0-9A-Fa-f]{4}|\\x[0-9A-Fa-f]{2}/.test(text)) {
    let decoded = text.replace(/\\u\{([0-9A-Fa-f]+)\}/g,
      (_, h) => String.fromCodePoint(parseInt(h, 16)));
    decoded = decoded.replace(/\\u([0-9A-Fa-f]{4})\\u([0-9A-Fa-f]{4})/g,
      (whole, a, b) => {
        const hi = parseInt(a, 16); const lo = parseInt(b, 16);
        if (hi >= 0xD800 && hi <= 0xDBFF && lo >= 0xDC00 && lo <= 0xDFFF) {
          return String.fromCodePoint(0x10000 + ((hi - 0xD800) << 10) + (lo - 0xDC00));
        }
        return whole;
      });
    decoded = decoded.replace(/\\u([0-9A-Fa-f]{4})/g, (whole, h) => {
      const cp = parseInt(h, 16);
      if (cp >= 0xD800 && cp <= 0xDFFF) {
        const idx = text.indexOf(whole);
        const { line, col } = lineCol(text, Math.max(0, idx));
        fail('BZV-EMO-008', path, line, col, 'lone UTF-16 surrogate in JS escape');
        return '';
      }
      return String.fromCodePoint(cp);
    });
    decoded = decoded.replace(/\\x([0-9A-Fa-f]{2})/g,
      (_, h) => String.fromCodePoint(parseInt(h, 16)));
    push('js-escape', decoded, 0);
  }
  // CSS escapes inside style/content contexts
  if (/content\s*:|\\[0-9A-Fa-f]{4,6}\s/.test(text)) {
    const decoded = text.replace(/\\([0-9A-Fa-f]{1,6})(\s)?/g, (whole, h) => {
      const cp = parseInt(h, 16);
      return cp > 0x7F && cp <= 0x10FFFF ? String.fromCodePoint(cp) : whole;
    });
    push('css-escape', decoded, 0);
  }
  // String.fromCodePoint / fromCharCode literal arguments; non-literal
  // construction in product/showcase fails closed (spec 5.3).
  const fcRe = /String\.from(?:CodePoint|CharCode)\s*\(([^)]*)\)/g;
  while ((m = fcRe.exec(text))) {
    const args = m[1].trim();
    if (/^[\d\s,xa-fA-F+]+$/.test(args) && args) {
      const cps = args.split(',').map((a) => {
        const t = a.trim();
        return t.startsWith('0x') || t.startsWith('0X') ? parseInt(t, 16) : Number(t);
      }).filter((n) => Number.isFinite(n) && n <= 0x10FFFF);
      if (cps.length) push('from-codepoint', String.fromCodePoint(...cps), m.index);
    } else if (cls === 'product' || cls === 'showcase') {
      const { line, col } = lineCol(text, m.index);
      fail('BZV-EMO-011', path, line, col,
        'non-literal String.fromCodePoint/fromCharCode argument fails closed');
    } else if (path === 'tools/validate.mjs') {
      allowHit('tools-from-codepoint');
    }
  }
  // atob literal payloads
  const atobRe = /\batob\s*\(\s*(['"`])([A-Za-z0-9+/=]+)\1\s*\)/g;
  while ((m = atobRe.exec(text))) {
    try { push('base64-call', Buffer.from(m[2], 'base64').toString('utf8'), m.index); }
    catch { /* undecodable payload: raw layer judged */ }
  }
  // data URI payloads
  const dataRe = /data:[^'"`\s)]+/g;
  while ((m = dataRe.exec(text))) {
    const payload = m[0].slice(m[0].indexOf(',') + 1);
    if (/;base64/i.test(m[0])) {
      try { push('data-uri', Buffer.from(payload, 'base64').toString('utf8'), m.index); }
      catch { /* ignore */ }
    } else {
      try { push('data-uri', decodeURIComponent(payload), m.index); } catch { /* ignore */ }
    }
  }
  // concat-fold: adjacent literal strings joined by +
  const concatRe = /(['"`])((?:(?!\1)[^\\]|\\.)*)\1\s*\+\s*(['"`])((?:(?!\3)[^\\]|\\.)*)\3/g;
  while ((m = concatRe.exec(text))) {
    push('concat-fold', m[2] + m[4], m.index);
  }
  return out;
}
function scanEmojiLayered(text, path, cls, depth = 0, chain = 'raw', seen = new Set()) {
  if (cls === 'tools' && chain !== 'raw') { allowHit('tools-scanner-vectors'); return; }
  const hits = scanEmojiText(text, cls, chain).filter((hit) => {
    const key = `${hit.rule}|${hit.cp}|${hit.context ? 'ctx' : ''}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  // Aggregate identical rule+codepoint per file/layer for a readable
  // report; the count and first location are always printed.
  const grouped = new Map();
  for (const hit of hits) {
    const key = `${hit.rule}|${hit.cp}|${chain}|${hit.context ? 'ctx' : ''}`;
    if (!grouped.has(key)) grouped.set(key, { ...hit, n: 0 });
    grouped.get(key).n += 1;
  }
  for (const hit of grouped.values()) {
    counts.emojiHits += hit.n;
    const { line, col } = lineCol(text, hit.index);
    fail(hit.context ? 'BZV-EMO-001' : hit.rule, path, line, col,
      `codepoints=${cpName(hit.cp)} layer=${chain} count=${hit.n}`
      + (hit.context ? ' allowlisted typography outside its permitted context' : ' pictograph/text-glyph banned; use a manifest icon key'));
  }
  if (depth >= 4) return;
  for (const layer of decodeLayers(text, path, cls)) {
    if (layer.text.length > 1024 * 1024) {
      fail('BZV-EMO-011', path, 1, 1, `decoded layer ${layer.layer} exceeds 1 MiB; undecidable`);
      continue;
    }
    // Only rescan decoded forms; allowlisted typography decoded from an
    // escape is judged in its decoded surroundings, which approximate
    // the source context (amount adjacency survives as ${ or digits).
    scanEmojiLayered(layer.text, path, cls, depth + 1, `${chain}>${layer.layer}`, seen);
  }
}
// EMO-006 sole-content glyphs and EMO-007 CSS content glyphs.
// R-06 predicate: an allowlisted typographic glyph (middot U+00B7,
// em dash U+2014, en dash U+2013) as sole content passes only when
// the element is aria-hidden or carries paired screen-reader text
// (adjacent vh/sr element or an aria-label naming the meaning).
// Pictographic or icon-duty sole content fails unconditionally.
function soleGlyphPasses(cps, attrs, following) {
  const typographic = cps.length === 1
    && [CP.middot, CP.emdash, CP.endash].includes(cps[0]);
  if (!typographic) return false;
  if (/aria-hidden\s*=\s*["']true["']/.test(attrs)) return true;
  if (/aria-label\s*=\s*["'][^"']+["']/.test(attrs)) return true;
  return /^\s*<[a-z]+[^>]*class\s*=\s*["'][^"']*\b(vh|sr|sr-only|visually-hidden)\b[^>]*>\s*[^<\s]/.test(following || '');
}
function scanSoleContent(text, path, cls) {
  if (cls !== 'product' && cls !== 'showcase' && cls !== 'docs-user') return;
  const soleRe = /<(button|a|span|li|td|div|p|bdi)\b([^>]*)>\s*([^\s<>]{1,2})\s*<\/\1>/g;
  let m;
  while ((m = soleRe.exec(text))) {
    const content = m[3];
    if (/^[A-Za-z0-9]+$/.test(content)) continue;
    if (content.includes('${') || content.includes('{')) continue;
    const cps = [...content].map((c) => c.codePointAt(0));
    if (cps.length === 1 && cps[0] === CP.taka) continue; // taka span anatomy
    const glyphDuty = cps.some((cp) => backstop(cp) || sequenceCp(cp)
      || [0x2605, 0x2606, 0x2665, 0x2661, CP.times, 0x2B, 0x2212, 0x2D,
        0x3C, 0x3E, 0x2022, 0x2039, 0x203A,
        CP.taka, CP.middot, CP.emdash, CP.endash].includes(cp));
    if (!glyphDuty) continue;
    const following = text.slice(m.index + m[0].length, m.index + m[0].length + 200);
    if (soleGlyphPasses(cps, m[2], following)) continue;
    const { line, col } = lineCol(text, m.index);
    const typographic = cps.length === 1
      && [CP.middot, CP.emdash, CP.endash].includes(cps[0]);
    fail('BZV-EMO-006', path, line, col,
      typographic
        ? `sole-content typographic glyph ${cps.map(cpName).join(' ')} without `
          + 'aria-hidden or paired screen-reader text (R-06)'
        : `sole-content glyph ${cps.map(cpName).join(' ')} doing icon duty; use inline SVG`);
  }
  const contentRe = /content\s*:\s*(['"`])((?:(?!\1)[^\\]|\\.)*)\1/g;
  while ((m = contentRe.exec(text))) {
    const value = m[2];
    if (!value || value.startsWith('counter(') || value.startsWith('attr(')) continue;
    for (const ch of value) {
      const cp = ch.codePointAt(0);
      if (cp > 0x7F && !QUOTES.has(cp)) {
        const { line, col } = lineCol(text, m.index);
        fail('BZV-EMO-007', path, line, col,
          `CSS content glyph ${cpName(cp)} banned; use inline SVG`);
      }
    }
  }
}
// EMO-012 self-test vectors, built from numbers only.
function selfTest() {
  const s = (...cps) => String.fromCodePoint(...cps);
  allowHit('tools-from-codepoint');
  const vectors = [
    [s(0x1F600), 'product', true], [s(0x2764, 0xFE0F), 'product', true],
    [s(0x1F468, 0x200D, 0x1F469), 'product', true],
    [s(0x1F1E7, 0x1F1E9), 'product', true],
    [s(0x31, 0xFE0F, 0x20E3), 'product', true],
    [s(0x1F44D, 0x1F3FD), 'product', true],
    [s(0x2605), 'product', true], [s(0x2713), 'product', true],
    [s(0x2192), 'docs-design', true], [s(0x2022), 'product', true],
    [`price ${s(CP.taka)}500`, 'product', false],
    [s(CP.taka), 'product', true],
    [`Seller ${s(CP.middot)} Dhaka`, 'product', false],
    [s(CP.middot), 'product', true],
    [`word ${s(CP.emdash)} word`, 'product', false],
    [`range 10${s(CP.endash)}20`, 'product', false],
    [`angle 90${s(CP.degree)}`, 'product', false],
    [`page 1 ${s(CP.ellipsis)} 9`, 'product', false],
    [`Loading${s(CP.ellipsis)}`, 'product', true],
    [`${s(CP.copyright)} 2026 BazaarUI`, 'product', false],
    [s(CP.copyright), 'product', true],
    // Bangla conjunct: consonant + virama + consonant, plus danda.
    [s(0x09AC, 0x09CD, 0x09AF, CP.danda), 'product', false],
    [s(0x09E6, 0x09E7, 0x09E8), 'product', false],
    [s(0x09AC, 0x200D, 0x09AF), 'product', false],
    [`3 ${s(CP.times)} 500`, 'product', false],
    [`${s(0x201C)}quoted${s(0x201D)}`, 'product', false],
    ['+8801700000000', 'product', false],
    [s(0x0660), 'product', true],
    [`${s(CP.minus)}500`, 'product', false],
    [s(0x3002), 'data', true],
    [`badge ${s(0x60)}${s(CP.times)}$` + '{count}', 'product', false],
  ];
  let passed = 0;
  vectors.forEach(([text, cls, shouldFail], idx) => {
    const hits = scanEmojiText(text, cls);
    if ((hits.length > 0) === shouldFail) passed += 1;
    else {
      console.error(`FAIL BZV-EMO-012 self-test vector ${idx} mismatch class=${cls} expectedFail=${shouldFail} codepoints=${[...text].map((c) => cpName(c.codePointAt(0))).join(' ')}`);
      process.exit(2);
    }
  });
  // R-06 sole-content predicate vectors.
  const r06 = [
    [[CP.middot], ' aria-hidden="true"', '', true],
    [[CP.middot], '', '', false],
    [[CP.emdash], '', '<span class="vh">Not available</span>', true],
    [[CP.endash], ' aria-label="Not available"', '', true],
    [[0x2605], ' aria-hidden="true"', '', false],
    [[0x2B], ' aria-hidden="true"', '', false],
    [[0x2039], ' aria-label="Previous"', '', false],
    [[0x203A], ' aria-label="Next"', '', false],
  ];
  let r06Passed = 0;
  for (const [cps, attrs, following, shouldPass] of r06) {
    if (soleGlyphPasses(cps, attrs, following) === shouldPass) r06Passed += 1;
    else {
      console.error('FAIL BZV-EMO-012 R-06 sole-content vector mismatch '
        + `codepoints=${cps.map(cpName).join(' ')} expectedPass=${shouldPass}`);
      process.exit(2);
    }
  }
  return { passed: passed + r06Passed, total: vectors.length + r06.length };
}

// ------------------------------------------------------------- EXT scan
const URL_ALLOW = [
  /^http:\/\/www\.w3\.org\/2000\/svg$/,
  /^http:\/\/www\.w3\.org\/1999\/xlink$/,
  /^https:\/\/github\.com\/turjaun985123\/bazaar-ui(\/actions\/workflows\/(ci|pages)\.yml(\/badge\.svg)?)?$/,
  /^https:\/\/turjaun985123\.github\.io\/bazaar-ui\/?$/,
];
const EXAMPLE_HOST = /^https:\/\/(example\.(com|org|net|invalid)|[a-z0-9-]+\.(example|invalid))(\/|$)/;
// R-13: a non-allowlist URL passes only inside a manifest
// example/presets data section (example data, never fetched).
function inManifestExampleData(text, index, path) {
  if (!/^manifest\/components\//.test(path)) return false;
  const before = text.slice(0, index);
  const section = Math.max(before.lastIndexOf('"example"'),
    before.lastIndexOf('"presets"'), before.lastIndexOf('"exampleData"'));
  if (section < 0) return false;
  // The section must still be open: no later top-level key between
  // the section start and the URL at the same shallow depth is
  // decidable cheaply by brace balance from the section value.
  const open = text.indexOf('{', section);
  const openArr = text.indexOf('[', section);
  const start = openArr >= 0 && (open < 0 || openArr < open) ? openArr : open;
  if (start < 0 || start > index) return false;
  let depth = 0;
  for (let i = start; i < index; i += 1) {
    const ch = text[i];
    if (ch === '"') {
      i += 1;
      while (i < index && text[i] !== '"') { if (text[i] === '\\') i += 1; i += 1; }
    } else if (ch === '{' || ch === '[') depth += 1;
    else if (ch === '}' || ch === ']') depth -= 1;
  }
  return depth > 0;
}
function scanExternal(text, path, cls) {
  if (cls !== 'product' && cls !== 'showcase' && cls !== 'data'
      && cls !== 'docs-user' && cls !== 'docs-design') return;
  let m;
  // Absolute URLs anywhere authored (comments included), closed allowlist.
  const urlRe = /https?:\/\/[A-Za-z0-9.-]+\.[A-Za-z]{2,}[^\s\"'`<>\\)\]]*/g;
  while ((m = urlRe.exec(text))) {
    const url = m[0].replace(/[.,;]+$/, '');
    if (URL_ALLOW.some((re) => re.test(url))) { counts.allowlistedUrls += 1; continue; }
    if (EXAMPLE_HOST.test(url) && cls !== 'product') { counts.allowlistedUrls += 1; continue; }
    if (inManifestExampleData(text, m.index, path)) {
      allowHit('manifest-example-data-urls'); counts.allowlistedUrls += 1; continue;
    }
    const { line, col } = lineCol(text, m.index);
    fail(cls === 'product' ? 'BZV-EXT-007' : 'BZV-EXT-001', path, line, col,
      `external URL not on the closed allowlist: ${asciiSafe(url).slice(0, 90)}`);
  }
  if (cls !== 'product' && cls !== 'showcase') return;
  const at = (index, rule, message) => {
    const { line, col } = lineCol(text, index);
    fail(rule, path, line, col, message);
  };
  // Data URIs: hard zero in product and showcase (spec 6.1), sole
  // exception the exact index.html favicon form (R-23).
  const dataRe = /data:(?:image|font|text|application)\//g;
  while ((m = dataRe.exec(text))) {
    const before = text.slice(Math.max(0, m.index - 120), m.index);
    const payload = /^data:image\/svg\+xml,([^"'\s]+)/.exec(text.slice(m.index));
    let faviconOk = false;
    if (path === 'index.html' && payload
        && /<link[^>]*rel="icon"[^>]*href="$/.test(before)) {
      try {
        const svg = decodeURIComponent(payload[1]);
        faviconOk = /^<svg[\s>]/.test(svg.trim())
          && !/https?:\/\/(?!www\.w3\.org\/2000\/svg)|@import|url\(|<script|<image/i.test(svg)
          && scanEmojiText(svg, 'showcase').length === 0;
      } catch { faviconOk = false; }
    }
    if (faviconOk) { allowHit('index-favicon-data-uri'); continue; }
    at(m.index, 'BZV-EXT-004', 'data URI banned; use inline SVG or a local file');
  }
  // CSS external loads.
  for (const [re, msg] of [
    [/@import\b/g, '@import banned (single-file, zero external resources)'],
    [/@font-face\b/g, '@font-face banned (system font stacks only)'],
  ]) {
    while ((m = re.exec(text))) at(m.index, 'BZV-EXT-002', msg);
  }
  const cssUrlRe = /url\(\s*(['"]?)([^'")]+)\1\s*\)/g;
  while ((m = cssUrlRe.exec(text))) {
    const value = m[2].trim();
    if (value.startsWith('#')) continue; // same-document fragment (clip-path)
    if (value.startsWith('${')) continue; // bound value, not authored literal
    if (!/^(https?:|\/\/|data:|\/|\.)/.test(value)
        && !/\.(css|png|jpe?g|svg|woff2?|ttf)(\?|$)/.test(value)) continue; // JS url() method
    at(m.index, 'BZV-EXT-002',
      cls === 'product'
        ? `component CSS url(${asciiSafe(value).slice(0, 60)}) breaks single-file rule`
        : `showcase CSS url(${asciiSafe(value).slice(0, 60)}) is not a same-repo relative file`);
  }
  // Subresource attributes with literal external/protocol-relative values.
  const attrRe = /\b(src|href|poster|action|formaction|background|data)\s*=\s*(['"])([^'"]+)\2/g;
  while ((m = attrRe.exec(text))) {
    const value = m[3];
    if (/^(https?:)?\/\//.test(value) && !URL_ALLOW.some((re) => re.test(value))
        && !(EXAMPLE_HOST.test(value) && m[1] === 'href')) {
      at(m.index, 'BZV-EXT-001', `external subresource ${m[1]}="${asciiSafe(value).slice(0, 80)}"`);
    }
    if (cls === 'product' && m[1] === 'src' && !value.startsWith('${')
        && !value.startsWith('#') && !value.startsWith('data:')) {
      at(m.index, 'BZV-EXT-001',
        `literal src="${asciiSafe(value).slice(0, 60)}" in component breaks single-file rule; bind host data instead`);
    }
  }
  // SVG external references.
  const svgRefRe = /<(?:image|use)\b[^>]*\b(?:href|xlink:href)\s*=\s*(['"])([^'"]+)\1/g;
  while ((m = svgRefRe.exec(text))) {
    if (!m[2].startsWith('#')) {
      at(m.index, 'BZV-EXT-008', `SVG image/use href="${asciiSafe(m[2]).slice(0, 60)}" is not a same-document fragment`);
    }
  }
  // JS network / loading APIs.
  if (cls === 'product') {
    const apiRe = /\bfetch\s*\(|\b(XMLHttpRequest|WebSocket|EventSource|sendBeacon|importScripts)\b|new\s+Worker\b|navigator\.serviceWorker|document\.write\b/g;
    while ((m = apiRe.exec(text))) {
      at(m.index, 'BZV-EXT-003', `network/loading API ${m[0]} banned in components; hosts pass data in`);
    }
  } else {
    // Showcase may fetch same-repo JSON (R-05) and lazy-import relative
    // modules; absolute or undecidable targets fail closed.
    const fetchRe = /\bfetch\s*\(\s*([^,)]*)/g;
    while ((m = fetchRe.exec(text))) {
      const arg = m[1].trim();
      const relativeLiteral = /^(['"`])(\.|\/|[a-z])[^'"`]*\1$/.test(arg)
        && !/^(https?:)?\/\//.test(arg.slice(1));
      const newUrlRelative = /^new URL\(\s*(['"`])\./.test(arg);
      const variableFromRelative = /^[A-Za-z_$][\w$]*$/.test(arg)
        && new RegExp(`(?:const|let)\\s+${arg}\\s*=\\s*new URL\\(\\s*(['"\`])\\.`).test(text);
      if (!relativeLiteral && !newUrlRelative && !variableFromRelative) {
        at(m.index, 'BZV-EXT-003', `showcase fetch target is not decidably same-origin: ${asciiSafe(arg).slice(0, 60)}`);
      }
    }
    for (const api of ['XMLHttpRequest', 'WebSocket', 'EventSource', 'sendBeacon']) {
      const re = new RegExp(`\\b${api}\\b`, 'g');
      while ((m = re.exec(text))) at(m.index, 'BZV-EXT-003', `${api} banned in showcase`);
    }
  }
}
// ------------------------------------------------------------- ONE scan
function scanComponent(text, path, file) {
  const slug = file.slice(0, -3);
  const expectedTag = `bz-${slug}`;
  try {
    new vm.SourceTextModule(text, { identifier: path });
  } catch (error) {
    fail('BZV-ONE-003', path, 1, 1, `does not parse as an ES module: ${asciiSafe(error.message)}`);
    return;
  }
  const defines = [...text.matchAll(/customElements\.define\(\s*(['"`])([^'"`]+)\1/g)];
  if (defines.length !== 1) {
    fail('BZV-ONE-002', path, 1, 1, `expected exactly one customElements.define, found ${defines.length}`);
  } else if (defines[0][2] !== expectedTag) {
    const { line, col } = lineCol(text, defines[0].index);
    fail('BZV-ONE-002', path, line, col, `registers "${defines[0][2]}" but file name requires "${expectedTag}"`);
  }
  const importChecks = [
    [/^\s*import\s/m, 'static import'],
    [/\bimport\s*\(/, 'dynamic import()'],
    [/\bexport\s+(?:\{[^}]*\}|\*)\s+from\b/, 'export ... from'],
    [/\brequire\s*\(/, 'require()'],
    [/\bimport\.meta\b/, 'import.meta'],
  ];
  for (const [re, label] of importChecks) {
    const m = re.exec(text);
    if (m) {
      const { line, col } = lineCol(text, m.index);
      fail('BZV-ONE-001', path, line, col, `${label} banned: single file, zero dependencies`);
    }
  }
  const nested = /<bz-[a-z0-9-]+[\s>]/.exec(text);
  if (nested) {
    const { line, col } = lineCol(text, nested.index);
    fail('BZV-ONE-002', path, line, col, 'nested bz-* element in component template; composition is replicated patterns');
  }
  const storage = /\b(localStorage|sessionStorage|indexedDB)\b|document\.cookie|navigator\.geolocation/.exec(text);
  if (storage) {
    const { line, col } = lineCol(text, storage.index);
    fail('BZV-ONE-005', path, line, col, `ambient authority ${storage[0]} banned in components`);
  }
  // R-04 digit-fold: fullwidth range must end at U+FF19.
  if (text.includes('bzFold')) {
    const fw = String.fromCodePoint(0xFF10);
    const fwEnd = String.fromCodePoint(0xFF19);
    const badEnd = new RegExp(`${fw}-[^${fwEnd}\\]]`);
    const m = badEnd.exec(text);
    if (m) {
      const { line, col } = lineCol(text, m.index);
      fail('BZV-ONE-003', path, line, col,
        'bzFold fullwidth digit range does not end at U+FF19 (R-04)');
    }
  }
  // Size: measured cap with headroom (R-01), never design tiers.
  const bytes = readFileSync(join(root, path));
  const gz = gzipSync(bytes, { level: 9, mtime: 0 }).length;
  counts.libraryGzip += gz;
  const measured = MEASURED_GZIP[slug];
  if (measured === undefined) {
    fail('BZV-ONE-007', path, 1, 1,
      `no re-ratified measured size cap for ${slug} (gzip=${gz}); ratify measured+headroom, not a design tier`);
    sizeRows.push({ slug, raw: bytes.length, gz, cap: null });
  } else {
    const cap = sizeCap(measured);
    // R-01: over-cap is reported headroom, never a gate failure.
    sizeRows.push({ slug, raw: bytes.length, gz, cap, overCap: gz > cap });
  }
}
function scanShowcaseModule(text, path) {
  if (!path.endsWith('.js')) return;
  try {
    new vm.SourceTextModule(text, { identifier: path });
  } catch (error) {
    fail('BZV-ONE-003', path, 1, 1, `does not parse as an ES module: ${asciiSafe(error.message)}`);
    return;
  }
  // Relative imports must exist on disk.
  const importRe = /(?:from\s+|import\s*\(\s*)(['"])(\.[^'"]+)\1/g;
  let m;
  while ((m = importRe.exec(text))) {
    const target = join(dirname(join(root, path)), m[2]);
    if (!existsSync(target)) {
      const { line, col } = lineCol(text, m.index);
      fail('BZV-ONE-001', path, line, col, `relative import "${m[2]}" does not exist`);
    }
  }
  const bareRe = /^\s*import\s+(?:[^'"]+\s+from\s+)?(['"])([^.'"][^'"]*)\1/gm;
  while ((m = bareRe.exec(text))) {
    const { line, col } = lineCol(text, m.index);
    fail('BZV-EXT-005', path, line, col, `bare import specifier "${m[2]}" banned (zero dependencies)`);
  }
}

// ------------------------------------------------------------ COPY scan
// Extract string literals (comments skipped, template expressions become
// {x} placeholders) so banned-copy matching judges authored copy, not
// identifiers or code. BANNED literal blocks are exempt ranges.
function exemptRanges(text, path) {
  const ranges = [];
  const re = /const\s+([A-Z][A-Z0-9_]*(?:BANNED|REJECT)[A-Z0-9_]*|BANNED[A-Z0-9_]*|REVIEW_FLAGGED)\s*=\s*/g;
  let m;
  while ((m = re.exec(text))) {
    const start = m.index;
    let i = re.lastIndex;
    if (text[i] === '[') {
      let depth = 0;
      for (; i < text.length; i += 1) {
        if (text[i] === '[') depth += 1;
        else if (text[i] === ']') { depth -= 1; if (depth === 0) { i += 1; break; } }
        else if (text[i] === '"' || text[i] === "'" || text[i] === '`') {
          const q = text[i]; i += 1;
          while (i < text.length && text[i] !== q) { if (text[i] === '\\') i += 1; i += 1; }
        }
      }
    } else if (text[i] === '/') {
      i += 1;
      while (i < text.length && text[i] !== '/') { if (text[i] === '\\') i += 1; i += 1; }
      i += 1;
      while (i < text.length && /[a-z]/i.test(text[i])) i += 1;
    } else if (text[i] === '"' || text[i] === "'") {
      const q = text[i]; i += 1;
      while (i < text.length && text[i] !== q) { if (text[i] === '\\') i += 1; i += 1; }
      i += 1;
    }
    ranges.push([start, i]);
    if (path === 'showcase/pages/foundations-honesty.js') {
      allowHit('honesty-banned-examples');
    } else {
      allowHit('banned-list-constants');
    }
  }
  return ranges;
}
function extractStrings(text) {
  const strings = [];
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (ch === '/' && text[i + 1] === '/') {
      while (i < text.length && text[i] !== '\n') i += 1;
    } else if (ch === '/' && text[i + 1] === '*') {
      const end = text.indexOf('*/', i + 2);
      i = end < 0 ? text.length : end + 2;
    } else if (ch === '"' || ch === "'" || ch === '`') {
      const quote = ch; const start = i; i += 1;
      let value = '';
      while (i < text.length && text[i] !== quote) {
        if (text[i] === '\\') { value += text[i + 1] || ''; i += 2; continue; }
        if (quote === '`' && text[i] === '$' && text[i + 1] === '{') {
          let depth = 1; i += 2;
          while (i < text.length && depth > 0) {
            if (text[i] === '{') depth += 1;
            else if (text[i] === '}') depth -= 1;
            i += 1;
          }
          value += ' {x} ';
          continue;
        }
        if (quote !== '`' && text[i] === '\n') break;
        value += text[i]; i += 1;
      }
      i += 1;
      strings.push({ value, index: start });
    } else {
      i += 1;
    }
  }
  return strings;
}
// Normalisation: NFKC/fullwidth fold (A75), case-fold, Bangla digit
// fold, percent fold, hyphen/punctuation fold, zero-width strip,
// repeated-letter collapse (A77).
function normalizeCopy(s) {
  let t = String(s).normalize('NFKC');
  // A76 confusable/homoglyph folding for Latin claim words.
  const confusables = { '\u0430': 'a', '\u0435': 'e', '\u043E': 'o',
    '\u0440': 'p', '\u0441': 'c', '\u0443': 'y', '\u0445': 'x',
    '\u0455': 's', '\u0456': 'i', '\u0458': 'j', '\u03B1': 'a',
    '\u03BF': 'o', '\u03C1': 'p', '\u03C4': 't', '\u03BD': 'v' };
  t = t.replace(/[\u0430\u0435\u043E\u0440\u0441\u0443\u0445\u0455\u0456\u0458\u03B1\u03BF\u03C1\u03C4\u03BD]/g,
    (c) => confusables[c] || c);
  // A77 single-letter spacing collapse for banned tokens.
  t = t.replace(/\b(?:[a-z] ){3,}[a-z]\b/gi, (m) => m.replace(/ /g, ''));
  t = t.replace(/[\u09E6-\u09EF]/g, (c) => String(c.codePointAt(0) - 0x09E6));
  t = t.replace(/[\u200B-\u200D\uFEFF]/g, '');
  t = t.toLowerCase().replace(/\bpercent\b/g, '%');
  t = t.replace(/[-_/]+/g, ' ').replace(/[.,;:!?'\"()[\]{}<>|]/g, ' ');
  t = t.replace(/(.)\1{2,}/g, '$1$1');
  return ` ${t.replace(/\s+/g, ' ').trim()} `;
}
// Hard-banned phrases: validator COPY-001 union plus audit A01-A80
// unconditional forms. Conditional rows fail when the qualifying field
// token is absent from the same string (see BZV-COPY-RECORD checks).
const trimmed0 = (v) => String(v).trim();
const HARD_PHRASES = [
  'secure payments', 'secure checkout', 'safe payments', 'easy returns',
  'hassle free', 'risk free', 'trusted seller', 'verified seller',
  'trusted by millions', 'trusted by thousands', 'buyer protection',
  'genuine guaranteed', 'authenticity guaranteed', 'guaranteed delivery',
  'best prices', 'fair prices', 'best seller', 'fast delivery',
  'nationwide cod', 'cod everywhere', 'hurry', 'limited time only',
  'almost gone', 'selling fast', 'offer ends soon', 'never miss out',
  'exclusive deals just for you', 'we will not spam you', 'scratch card',
  'spin wheel', 'one size fits all',
  // A01-A03 stock/urgency
  'selling out', 'high demand', 'will sell out', 'few left',
  'almost there', 'you are losing', 'grab it', 'free money',
  'others are collecting', 'others are viewing', 'people are viewing',
  'price may go up', 'save before it is too late', 'only a few left',
  // A08 grade claims, A09, A11, A14, A17
  'bank grade', 'military grade', 'no questions asked', 'instant refund',
  'best overall', 'guaranteed saving', 'guaranteed in stock',
  'top review', 'most helpful',
  // A20-A21, A31, A37, A49 chance
  'last chance', 'final chance', 'ends tonight', 'today only',
  'one day only', 'while stocks last', 'while supplies last',
  'lowest price', 'cheapest', 'price match', 'official store',
  'authorised seller', 'authorized seller', 'certified seller',
  'lucky draw', 'prize wheel', 'spin to win', 'scratch to win',
  'shake to win', 'mystery box', 'random reward', 'jackpot',
  // A57 confirmshaming forms
  'i hate saving', 'i don t want to save', 'no i prefer paying more',
  // A65-A69 documentation/showcase, A71 privacy
  'production ready', 'battle tested', 'enterprise grade', 'world class',
  'blazing', 'awesome', 'amazing', 'loved by', 'industry standard',
  'de facto', 'coming soon', 'cutting edge', 'state of the art',
  'next generation', 'fully private', 'we never collect anything',
  'gdpr compliant',
  // A79 synonym seed, A80 Banglish seed (reviewer-owned lists)
  'verified merchant', 'assured delivery', 'worry free returns',
  'guaranteed quality', 'authentic product promise',
  'biswasto seller', 'druto delivery', 'sohoj return',
  // A10 date substitutes, A65/A66/A68 documentation, A71 privacy
  'arriving soon', 'as soon as possible',
  'lightweight', 'widely used', 'trusted by', 'planned for',
  'will support', 'roadmap',
];
// Drafted Bangla banned entries (glossary 6.5 via market-footer list);
// unreviewed count prints every run (spec section 11). A73/A74.
const BANGLA_PHRASES = [
  'নিরাপদ পেমেন্ট', 'নিরাপদ চেকআউট', 'সহজ রিটার্ন', 'ঝামেলাহীন রিটার্ন',
  'ঝুঁকিমুক্ত', 'ঝুঁকি ছাড়া', 'আসলের গ্যারান্টি', 'ডেলিভারির গ্যারান্টি',
  'বিশ্বস্ত বিক্রেতা', 'যাচাইকৃত বিক্রেতা', 'সেরা বিক্রেতা',
  'শীর্ষ বিক্রেতা', 'সেরা দাম', 'ন্যায্য দাম', 'দ্রুত ডেলিভারি',
  'সারা দেশে ক্যাশ অন ডেলিভারি',
];
counts.banglaBannedEntries = BANGLA_PHRASES.length;
const REVIEW_WORDS = ['guaranteed', 'free', 'best', 'trusted', 'secure',
  'safe', 'fast', 'exclusive', 'limited', 'genuine', 'authentic',
  'verified', 'protection', 'premium', 'official'];
// Constructions (COPY-002): [regex on normalized text, label]
const CONSTRUCTIONS = [
  [/\b100\s*%\s*(safe|genuine|authentic|original|secure|trusted)\b/, 'numeric absolute 100% claim'],
  [/\b(best|top|number one|no 1)\s+(seller|shop|price|prices|delivery)\b/, 'superlative seller/shop/price/delivery'],
  [/\bonly\s+\d+\s+left\b/, 'scarcity count without structured stock'],
  [/\bin\s+\d+\s+(carts|baskets)\b/, 'in-N-carts pressure (A01)'],
  [/\b\d+\s*\+\s*left\b|\b\d+\s+\d+\s+left\b/, 'banded stock count (A01)'],
  [/\b(secure|trusted|verified)\s+\w+\s+(payments|seller|checkout)\b/, 'inserted-qualifier banned phrase (A78)'],
  [/\bunlock\s+(voucher|vouchers|offer|offers|price|now|to|your|the)\b/, 'unlock as gate verb (A15)'],
  [/\bexpires soon\b/, 'expires soon without absolute expiry (A12)'],
  [/\bup to\s+\d+\s*%/, 'up-to percent without eligible/at-max counts (A25)'],
  [/\bextra\s+\d+\s*%\s*off\b/, 'extra percent off without stacking state (A33)'],
  [/\b\d+\s+people bought\b|\bbest\s?selling\b/, 'demand construction without metric/window (A22)'],
  [/\b\d+\s+(viewing|watching|in cart)\b/, 'viewer/cart pressure with numeral (A23)'],
  [/\bclaim now\b|\bbuy now before\b/, 'urgency CTA (A24)'],
  [/\bjoin\s+\d+\b|\b\d+\s+subscribers\b/, 'subscriber count without as-of (A60)'],
  [/\bwe never (share|sell)\b|\byour data is safe\b/, 'privacy absolute without fact/policy fields (A61)'],
  [/\bsign in to continue\b/, 'sign-in-to-continue checkout copy (A63)'],
  [/\bverified\s+(seller|shop|buyer)\b/, 'verified beside seller/shop/buyer without tier/scope (A36)'],
  [/\bexclusive\s+(offer|deal|price)\b/, 'exclusive without eligibility scope (A51)'],
  [/\b(members only|app only)\s+price\b/, 'members/app-only price without basis (A52)'],
  [/\bcashback\b.*\b(instant|immediately)\b/, 'cashback instant claim without credit fields (A45)'],
  [/\bOTP\b/, 'OTP as user-facing copy (A08)'],
  [/\byou will lose\b|\blose your (discount|voucher|free delivery)\b|\bonly .* away from free\b|\badd .* to qualify\b/, 'loss-framing / filler-pushing construction (A04)'],
  [/\bFREE\b/, 'all-caps FREE headline token (A05)'],
  [/\b(refunded in \d+ days|try again in \d+ minutes|we will email you shortly)\b/, 'invented-clock construction without structured fields (A07)'],
  [/\byou entered a wrong\b|\bwrong (code|password|number) entered\b/, 'blame construction in error copy (A13)'],
  [/\b(trending|popular)\b/, 'trending/popular without source and updated-at fields (A18)'],
  [/\b(hurry|almost gone|selling fast|last chance|limited time|offer ends)\b[^.]*!/, 'exclamation-driven urgency (A19)'],
  [/\bwas \d/, 'was-amount reference copy without reference-kind/date fields (A27)'],
  [/\b\d+(\.\d+)?k\b/, 'compact money/number form (A34)'],
  [/\b(warranty|guarantee)\b/, 'warranty/guarantee without guarantor/window/remedy in same string (A38)'],
  [/\b(delivery in \d+ days|same day delivery|next day delivery)\b/, 'delivery-duration claim without absolute date/cutoff (A40)'],
  [/\bcollected,? discount applied\b|\bcollected and applied\b/, 'collect copy implying application (A46)'],
  [/\b(win|you won|prize)\b/, 'win/prize copy without structured prize terms (A50)'],
  [/\bfirst order\b/, 'first-order benefit without eligibility field (A53)'],
  [/\bbank offer\b/, 'bank offer without funder/payment-method fields (A54)'],
  [/\b(no minimum spend|no cap|unlimited)\b/, 'no-minimum/no-cap/unlimited without explicit none-state (A55)'],
  [/\b(stackable|combine offers)\b/, 'stacking copy without stacking-state field (A56)'],
  [/\bby \w+ing you agree\b/, 'by-action-you-agree bundling construction (A59)'],
  [/\bhang tight\b|\b\d+% (loaded|complete|done)\b/, 'loading urgency / progress percent without numerator-denominator (A62)'],
  [/\b(latest|modern|current)\s+(?:\w+\s+){0,3}?(bazaarui|browser|component)\b/, 'currency claim about BazaarUI/browsers (A67)'],
  [/\b(compliant|conformance|certified|wcag)\b/, 'conformance assertion as a claim (A69)'],
  [/\b(simply|easily|effortless|seamless)\b|\bjust (add|copy|paste|click|tap|use|include|drop|import)\b/, 'minimising word hiding work (A70)'],
];
const copyAgg = new Map();
function copyFail(rule, path, line, col, label, excerpt) {
  const key = `${rule}|${path}|${label}`;
  if (!copyAgg.has(key)) copyAgg.set(key, { rule, path, line, col, label, excerpt, n: 0 });
  copyAgg.get(key).n += 1;
}
function flushCopy() {
  for (const item of copyAgg.values()) {
    fail(item.rule, item.path, item.line, item.col,
      `${item.label} (count=${item.n}) in copy: ${item.excerpt}`);
  }
}
// File-level structured-gate evidence (R-11/R-12/R-13): composed
// claim lines pass only where the file carries the structured gate
// the claim depends on. Computed once per file by scanCopyFile.
function copyContext(text) {
  return {
    capGate: /capState|claim-cap-state/.test(text)
      && /cap\s*===\s*null|uncapped/.test(text),
    minGate: /minState|claim-min-state/.test(text)
      && /\["minimum",\s*"none"\]|min\s*===\s*null/.test(text),
    stackingGate: /claim-stacking|stacking\s*[:=]/.test(text)
      && /stackable|exclusive/.test(text),
    provenanceGate: /sourceLabel|provenance/.test(text)
      && /updatedAt|asOf/.test(text),
    claimRecord: /claim\.kind\.|claimKind|claim-kind/.test(text)
      && /guarantor/.test(text) && /scope/.test(text)
      && /(limit|remedy)/.test(text),
    disclosure: /freeReason|free-reason|reason|threshold|minimum/.test(text),
  };
}
function scanCopyString(raw, path, line, col, ctx = {}) {
  const value = String(raw);
  if (!/[A-Za-z\u0980-\u09FF]/.test(value)) return;
  if (/[{;}]/.test(value) && /--bz-|:\s*(var|rgb|#|\d)/.test(value)) return; // CSS
  if (/^(https?:|#|\/|\.)/.test(value.trim())) return; // URL/path literal
  counts.stringsScanned += 1;
  const norm = normalizeCopy(value);
  const excerpt = asciiSafe(value.replace(/\s+/g, ' ').trim()).slice(0, 70);
  const identifier = !/\s/.test(trimmed0(value))
    && (/[-_.]|[a-z][A-Z]/.test(trimmed0(value))
      || /^bz-[a-z0-9-]+$/.test(trimmed0(value)));
  for (const phrase of HARD_PHRASES) {
    if (identifier) break;
    if (phrase === 'buyer protection'
        && (/\{x\}|guarantor|limit|remedy/i.test(value) || ctx.claimRecord)) continue;
    if (phrase === 'lowest price' && (/30 days/i.test(value)
        || /only from|never|refused|without|derived/i.test(value))) continue;
    if (norm.includes(` ${phrase} `) || norm.includes(` ${phrase}`)) {
      counts.copyHard += 1;
      copyFail('BZV-COPY-001', path, line, col, `banned phrase "${phrase}"`, excerpt);
    }
  }
  for (const phrase of BANGLA_PHRASES) {
    if (value.includes(phrase)) {
      counts.copyHard += 1;
      copyFail('BZV-COPY-001', path, line, col,
        'banned Bangla phrase (drafted, unreviewed list)', excerpt);
    }
  }
  for (const [re, label] of CONSTRUCTIONS) {
    if (identifier) continue; // R-24: tag/API identifiers exempt
    // OTP construction judges the raw string (case-sensitive acronym);
    // parenthetical OTP after "one-time code" passes (R-24).
    const target = label.startsWith('OTP')
      ? value.replace(/one-time code\s*\(OTP\)/gi, 'one-time code')
      : norm;
    if (label.includes('(A55)') && (ctx.capGate || ctx.minGate)
        && (/\{x\}|percent|off/i.test(value) || ctx.minGate)) continue;
    if (label.includes('(A56)') && ctx.stackingGate) continue;
    if (label.includes('(A18)') && ctx.provenanceGate
        && /\{source\}|\{time\}|source|updated/i.test(value)) continue;
    if (label.includes('(A38)')
        && (/\{guarantor\}|\{scope\}|\{limit\}|\{remedy\}/i.test(value)
          || (ctx.claimRecord
            && /^(warranty|buyer protection|authenticity|delivery|returns|cash on delivery)$/i.test(trimmed0(value))))) continue;
    if (re.test(target)) {
      counts.copyHard += 1;
      copyFail('BZV-COPY-002', path, line, col, label, excerpt);
    }
  }
  // A06 sole-guidance error copy; A39 free delivery/returns reason.
  const trimmed = value.trim();
  if (/^(something went wrong|an error occurred|invalid input|check your details|fix the errors below|payment failed|payment unsuccessful)\.?$/i.test(trimmed)) {
    counts.copyHard += 1;
    copyFail('BZV-COPY-001', path, line, col, 'sole-guidance error copy (A06)', excerpt);
  }
  if (/\bfree\s+(delivery|returns)\b/i.test(value)
      && !/\{x\}|\{reason\}|\{minimum\}|reason|threshold|minimum|parcel|above|or more/i.test(value)) {
    counts.copyHard += 1;
    copyFail('BZV-COPY-002', path, line, col,
      'free delivery/returns without reason field in same string (A39)', excerpt);
  }
  // COPY-003 review-flag words in authored copy. Defined terms and
  // reasoned-free constructions are not standalone claims.
  const kebabList = /^[a-z0-9]+(-[a-z0-9]+)+(\s+[a-z0-9]+(-[a-z0-9]+)+)+$/.test(trimmed)
    || (trimmed.split(/\s+/).length >= 8
      && trimmed.split(/\s+/).filter((t) => /-|[a-z][A-Z]/.test(t)).length >= 3
      && trimmed.split(/\s+/).every((t) => /^[A-Za-z][A-Za-z0-9-]*$/.test(t)));
  if (!identifier && !kebabList && !/^[a-z0-9]+(-[a-z0-9]+)+$/.test(trimmed)) {
    for (const word of REVIEW_WORDS) {
      const re = new RegExp(`\\b${word}\\b`, 'i');
      const copyValue = value.replace(/(?:class|name|slot|id)\s*=\s*["'][^"']*["']/g, ' ');
      if (!re.test(copyValue)) continue;
      if (word === 'best' && /best saving for this cart/i.test(value)) continue; // R-17
      if (word === 'verified' && /verified[- ](delivered|delivery|deliveries)|without verified delivery|could not be verified|not verified|no verified/i.test(value)) continue;
      if (word === 'free' && ((/\bfree\s+(delivery|returns)\b/i.test(value)
          && /\{x\}|\{reason\}|reason|threshold|minimum/i.test(value))
          || (/^free\s*(\u2014|\u00B7|-|\:)\s*\{/i.test(trimmed))
          || (/^free$/i.test(trimmed) && ctx.disclosure)
          || (/free\s*,\s*\{/i.test(value))
          || (/was free|now \{amount\}/i.test(value) && ctx.disclosure)
          || (/free[- ]delivery/i.test(value) && /threshold|reason|minimum/i.test(value))
          || (/never free/i.test(value))
          || (/received a free product|incentivised/i.test(value)))) continue;
      if (word === 'protection' && ((ctx.claimRecord
          && /buyer protection|^protection$/i.test(trimmed))
          || /protection by \{guarantor\}/i.test(value))) continue;
      if (word === 'limited' && /limited time only/i.test(value)) continue; // hard already
      counts.copyReview += 1;
      copyFail('BZV-COPY-003', path, line, col,
        `review-flag word "${word}" without allowlist entry`, excerpt);
    }
  }
}
function scanCopyFile(text, path, cls) {
  if (!['product', 'showcase', 'data', 'docs-user'].includes(cls)) return;
  if (path.endsWith('.json')) {
    let data;
    try { data = JSON.parse(text); } catch { return; }
    const ctx = copyContext(text);
    const walkJson = (node) => {
      if (typeof node === 'string') scanCopyString(node, path, 1, 1, ctx);
      else if (Array.isArray(node)) node.forEach(walkJson);
      else if (node && typeof node === 'object') Object.values(node).forEach(walkJson);
    };
    walkJson(data);
    return;
  }
  if (path.endsWith('.md') || path.endsWith('.html')) {
    const ctx = copyContext(text);
    text.split('\n').forEach((lineText, idx) => {
      scanCopyString(lineText.replace(/<[^>]+>/g, ' '), path, idx + 1, 1, ctx);
    });
    return;
  }
  if (path === 'showcase/pages/foundations-honesty.js') {
    // Allowlist entry honesty-banned-examples: the page exists to list
    // banned phrases as labelled examples and discuss them in prose.
    allowHit('honesty-banned-examples');
    counts.copyExempted += extractStrings(text).length;
    return;
  }
  const ranges = exemptRanges(text, path);
  const ctx = copyContext(text);
  for (const str of extractStrings(text)) {
    if (ranges.some(([a, b]) => str.index >= a && str.index < b)) {
      counts.copyExempted += 1;
      continue;
    }
    const { line, col } = lineCol(text, str.index);
    scanCopyString(str.value, path, line, col, ctx);
  }
}

// ------------------------------------------------------------- ICO scan
let iconTool = null;
async function loadIconTool() {
  const candidate = join(root, 'tools/icon-registry.mjs');
  if (!existsSync(candidate)) return;
  try {
    iconTool = await import(pathToFileURL(candidate).href);
    counts.iconTool = 'tools/icon-registry.mjs (seat 58)';
  } catch (error) {
    fail('BZV-ICO-001', 'tools/icon-registry.mjs', 1, 1,
      `icon registry tool present but not importable: ${asciiSafe(error.message)}`);
  }
}
const normalizeBodyInternal = (body) => body.trim().replace(/\s+/g, ' ')
  .replace(/ \/>/g, '/>').replace(/> </g, '><');
const hashBodyInternal = (viewBox, body) => createHash('sha256')
  .update(`${viewBox}\n${normalizeBodyInternal(body)}`, 'utf8').digest('hex');
const normalizeBody = (body) => (iconTool?.normalizeBody
  ? iconTool.normalizeBody(body) : normalizeBodyInternal(body));
const hashBody = (viewBox, body) => (iconTool?.hashBody
  ? iconTool.hashBody(viewBox, body) : hashBodyInternal(viewBox, body));

function extractIconsObject(text) {
  // Literal const ICONS = { key: '<svg body>', ... } subsets.
  const results = [];
  const re = /const\s+ICONS\s*=\s*\{/g;
  let m;
  while ((m = re.exec(text))) {
    let i = re.lastIndex; let depth = 1; const start = m.index;
    while (i < text.length && depth > 0) {
      const ch = text[i];
      if (ch === '"' || ch === "'" || ch === '`') {
        i += 1;
        while (i < text.length && text[i] !== ch) { if (text[i] === '\\') i += 1; i += 1; }
      } else if (ch === '{') depth += 1;
      else if (ch === '}') depth -= 1;
      i += 1;
    }
    const block = text.slice(start, i);
    const entries = [];
    const entryRe = /(?:^|[,{]\s*)(?:'([^']+)'|"([^"]+)"|([A-Za-z_$][\w$-]*))\s*:\s*(['"`])((?:(?!\4)[^\\]|\\.)*)\4/g;
    let e;
    while ((e = entryRe.exec(block))) {
      entries.push({ key: e[1] || e[2] || e[3], body: e[5], index: start + e.index });
    }
    results.push({ entries, start, end: i });
  }
  return results;
}
function scanIcons(files, texts) {
  const manifestPath = 'manifest/icons.json';
  if (!existsSync(join(root, manifestPath))) {
    fail('BZV-ICO-001', manifestPath, 1, 1, 'icon manifest missing; fails closed');
    return;
  }
  let manifest;
  try { manifest = JSON.parse(texts.get(manifestPath)); }
  catch (error) {
    fail('BZV-ICO-001', manifestPath, 1, 1, `icon manifest unreadable: ${asciiSafe(error.message)}`);
    return;
  }
  const entries = manifest.entries || manifest.icons || [];
  counts.iconsManifest = entries.length;
  const byKey = new Map();
  for (const entry of entries) {
    if (!byKey.has(entry.key)) byKey.set(entry.key, []);
    byKey.get(entry.key).push(entry);
    // ICO-002 hash recompute; ICO-009 body discipline.
    if (entry.body && entry.sha256) {
      const actual = hashBody(entry.viewBox, entry.body);
      if (actual !== entry.sha256) {
        counts.iconDrift += 1;
        fail('BZV-ICO-002', manifestPath, 1, 1,
          `icon ${entry.key} sha256 stale: manifest ${entry.sha256.slice(0, 12)} recomputed ${actual.slice(0, 12)}`);
      }
      if (/<(text|image|use|foreignObject|script)\b|\bhref\s*=|\son[a-z]+\s*=/i.test(entry.body)) {
        fail('BZV-ICO-009', manifestPath, 1, 1,
          `icon ${entry.key} body contains banned element/attribute`);
      }
    }
  }
  const refused = new Map((iconTool?.REFUSED_KEYS || []).map((r) => [r.key, r.fallback]));
  const flipKeys = new Set(entries.filter((e) => e.rtl === 'flip').map((e) => e.key));
  for (const path of files) {
    const cls = classOf(path);
    if (cls !== 'product' && cls !== 'showcase') continue;
    const text = texts.get(path);
    for (const block of extractIconsObject(text)) {
      const embeddedKeys = new Set();
      for (const { key, body, index } of block.entries) {
        counts.iconsEmbedded += 1;
        embeddedKeys.add(key);
        const { line, col } = lineCol(text, index);
        if (refused.has(key)) {
          counts.iconDrift += 1;
          fail('BZV-ICO-004', path, line, col,
            `refused icon key "${key}" embedded; use ${refused.get(key)}`);
          continue;
        }
        const manifestEntries = byKey.get(key);
        if (!manifestEntries) {
          counts.iconDrift += 1;
          fail('BZV-ICO-005', path, line, col,
            `embedded icon key "${key}" is not in manifest/icons.json`);
          continue;
        }
        const matches = manifestEntries.some((entry) => entry.body
          && normalizeBody(entry.body) === normalizeBody(body));
        if (!matches) {
          counts.iconDrift += 1;
          const expected = manifestEntries.find((e) => e.sha256);
          const actualHash = hashBody(expected?.viewBox || '0 0 24 24', body);
          fail('BZV-ICO-003', path, line, col,
            `embedded icon "${key}" drifts from manifest`
            + (expected ? ` expected sha256 ${expected.sha256.slice(0, 12)} actual ${actualHash.slice(0, 12)}` : ' (manifest body missing)'));
        }
        // ICO-006 unused embedded icon (generic fallback exempt).
        if (key !== 'generic' && key !== 'prod-generic'
            && !/icon-key|empty-kind|kind-icon/.test(text)) {
          const outside = text.slice(0, block.start) + text.slice(block.end);
          if (!outside.includes(key)) {
            fail('BZV-ICO-006', path, line, col,
              `embedded icon "${key}" never referenced in this file`);
          }
        }
      }
      // ICO-007 generic fallback for icon-accepting files.
      if (embeddedKeys.size > 0 && /\bicon\b/.test(text)
          && !embeddedKeys.has('generic') && cls === 'product'
          && /icon-key|\"icon\"|'icon'|icon:/.test(text)) {
        fail('BZV-ICO-007', path, 1, 1,
          'component accepts icon keys but embeds no generic fallback');
      }
      // ICO-008 flip set fidelity where a literal flip set exists.
      const flipRe = /(?:ICON_FLIP|FLIP_ICONS|FLIP)\s*=\s*(?:new Set\(\s*)?\[([^\]]*)\]/;
      const flipMatch = flipRe.exec(text);
      if (flipMatch) {
        const declared = new Set([...flipMatch[1].matchAll(/['"]([^'"]+)['"]/g)].map((x) => x[1]));
        const expected = new Set([...embeddedKeys].filter((k) => flipKeys.has(k)));
        for (const key of expected) {
          if (!declared.has(key)) {
            fail('BZV-ICO-008', path, 1, 1, `flip set missing "${key}" (manifest rtl=flip)`);
          }
        }
        for (const key of declared) {
          // Scene keys embedded outside the ICONS map still flip.
          if (!flipKeys.has(key)) {
            fail('BZV-ICO-008', path, 1, 1, `flip set declares "${key}" but manifest rtl is keep`);
          }
        }
      }
    }
  }
}
// ------------------------------------------------------------- TOK scan
let tokenToolKnown = null;
async function loadTokenTool() {
  for (const name of ['token-audit.mjs', 'token-registry.mjs', 'tokens.mjs']) {
    const candidate = join(root, 'tools', name);
    if (!existsSync(candidate)) continue;
    try {
      const mod = await import(pathToFileURL(candidate).href);
      if (Array.isArray(mod.CANONICAL_TOKENS)) {
        tokenToolKnown = new Set(mod.CANONICAL_TOKENS.map((t) => t.name || t).filter(Boolean));
        counts.tokenTool = `tools/${name} (seat 59, ${tokenToolKnown.size} canonical tokens) + internal checks`;
      }
      const fn = mod.checkTokens || mod.validateTokens || mod.runCheck;
      if (typeof fn === 'function') {
        counts.tokenTool = `tools/${name} (seat 59)`;
        const result = await fn(root);
        const failures = Array.isArray(result) ? result : (result?.failures || []);
        for (const f of failures) {
          fail('BZV-TOK-004', `tools/${name}`, 1, 1, asciiSafe(String(f)).slice(0, 160));
        }
        return true;
      }
      if (!tokenToolKnown) counts.tokenTool = `tools/${name} present, no known check export; internal checks used`;
    } catch (error) {
      fail('BZV-TOK-001', `tools/${name}`, 1, 1,
        `token tool present but not importable: ${asciiSafe(error.message)}`);
    }
    return false;
  }
  return false;
}
const TOKEN_FAMILY = /^--bz-(space-\d+|radius(-[a-z]+)?|shadow(-[a-z0-9]+)*|duration-\d+|ease-[a-z]+|control-h(-[a-z]+)?|font(-mono)?|gutter|page-gutter|header-h(-compact)?|bottom-bar-h|sticky-(bar-h|top|bottom)|shell-(max|reading|wide)|z-[a-z]+|cat(-\d+)?|border-width-[a-z]+|chip-h-[a-z]+|scroll-pad-(top|bottom)|period-[a-z]+|type-scale|link)$/;
function luminance(hex) {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const rgb = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}
function scanTokens(files, texts) {
  const tokenPath = 'showcase/data/tokens.json';
  if (!existsSync(join(root, tokenPath))) {
    fail('BZV-TOK-001', tokenPath, 1, 1, 'token manifest missing; fails closed');
    return;
  }
  let data;
  try { data = JSON.parse(texts.get(tokenPath)); }
  catch (error) {
    fail('BZV-TOK-001', tokenPath, 1, 1, `token manifest unreadable: ${asciiSafe(error.message)}`);
    return;
  }
  const tokens = data.tokens || [];
  counts.tokensSemantic = tokens.length;
  const cap = data.meta?.cap ?? 52;
  if (tokens.length > cap || cap > 52) {
    fail('BZV-TOK-008', tokenPath, 1, 1,
      `semantic colour tokens ${tokens.length} exceed cap ${cap} (hard ceiling 52)`);
  }
  const byName = new Map(tokens.map((t) => [t.name, t]));
  // TOK-007 contrast pairs computed from canonical values.
  for (const pair of data.pairs || []) {
    const fg = byName.get(pair.fg); const bg = byName.get(pair.bg);
    if (!fg || !bg) {
      fail('BZV-TOK-007', tokenPath, 1, 1,
        `contrast pair references unknown token ${pair.fg} on ${pair.bg}`);
      continue;
    }
    for (const theme of pair.themes || ['light', 'dark']) {
      const a = fg[theme]; const b = bg[theme];
      if (!/^#[0-9A-Fa-f]{6}$/.test(a || '') || !/^#[0-9A-Fa-f]{6}$/.test(b || '')) continue;
      counts.contrastPairs += 1;
      const ratio = (Math.max(luminance(a), luminance(b)) + 0.05)
        / (Math.min(luminance(a), luminance(b)) + 0.05);
      const floor = pair.class === 'text' ? 4.5 : 3.0;
      if (pair.class === 'text') {
        counts.contrastMinText = counts.contrastMinText === null
          ? ratio : Math.min(counts.contrastMinText, ratio);
      } else {
        counts.contrastMinNonText = counts.contrastMinNonText === null
          ? ratio : Math.min(counts.contrastMinNonText, ratio);
      }
      if (ratio < floor) {
        fail('BZV-TOK-007', tokenPath, 1, 1,
          `contrast ${pair.fg} on ${pair.bg} (${theme}, ${pair.class}) = ${ratio.toFixed(2)} below floor ${floor}`);
      }
    }
  }
  for (const path of files) {
    const cls = classOf(path);
    if (cls !== 'product' && cls !== 'showcase') continue;
    if (path === tokenPath) continue;
    const text = texts.get(path);
    let m;
    const primRe = /var\(--bz-p-[a-z0-9-]+/g;
    while ((m = primRe.exec(text))) {
      const { line, col } = lineCol(text, m.index);
      fail('BZV-TOK-003', path, line, col, 'primitive token reference banned outside token manifest');
    }
    // TOK-006 unknown semantic token / TOK-004 alias fallback fidelity.
    const varRe = /var\((--bz-[a-z0-9-]+)(?:,((?:[^()]|\([^()]*\))+))?\)/g;
    const seenUnknown = new Set();
    while ((m = varRe.exec(text))) {
      const name = m[1];
      if (!byName.has(name) && !TOKEN_FAMILY.test(name) && !(tokenToolKnown && tokenToolKnown.has(name)) && !seenUnknown.has(name)) {
        seenUnknown.add(name);
        const { line, col } = lineCol(text, m.index);
        fail('BZV-TOK-006', path, line, col, `reference to undeclared token ${name}`);
      }
      const token = byName.get(name);
      const fallback = (m[2] || '').trim();
      if (token && fallback) {
        const ld = /^light-dark\(\s*(#[0-9A-Fa-f]{3,8})\s*,\s*(#[0-9A-Fa-f]{3,8})\s*\)$/.exec(fallback);
        const single = /^(#[0-9A-Fa-f]{3,8})$/.exec(fallback);
        const normHex = (h) => h.toUpperCase();
        if (ld && (normHex(ld[1]) !== normHex(token.light) || normHex(ld[2]) !== normHex(token.dark))) {
          const { line, col } = lineCol(text, m.index);
          fail('BZV-TOK-004', path, line, col,
            `alias fallback for ${name} is light-dark(${ld[1]},${ld[2]}) but canonical is (${token.light},${token.dark})`);
        } else if (single && normHex(single[1]) !== normHex(token.light)
            && normHex(single[1]) !== normHex(token.dark)) {
          const { line, col } = lineCol(text, m.index);
          fail('BZV-TOK-004', path, line, col,
            `alias fallback for ${name} is ${single[1]} but canonical light/dark are ${token.light}/${token.dark}`);
        }
      }
      // TOK-005 fallback outside alias definition / SVG token fill.
      if (fallback) {
        const lineStart = text.lastIndexOf('\n', m.index - 1) + 1;
        const linePrefix = text.slice(lineStart, m.index);
        const inAliasDef = /--[a-z0-9_-]+\s*:\s*$/.test(linePrefix)
          || /--[a-z0-9_-]+\s*:[^;{}]*$/.test(linePrefix);
        const inSvgFill = /(?:fill|stroke)\s*=\s*"[^"]*$/.test(linePrefix);
        if (!inAliasDef && !inSvgFill && cls === 'product') {
          const { line, col } = lineCol(text, m.index);
          fail('BZV-TOK-005', path, line, col,
            `var(${name}, fallback) outside alias block; one place owns the literal`);
        }
      }
    }
    // TOK-002 raw hex outside var() fallbacks and custom-property defs.
    let stripped = text.replace(/var\(--bz-[a-z0-9-]+,(?:[^()]|\([^()]*\))+\)/g,
      (s) => ' '.repeat(s.length));
    stripped = stripped.replace(/--[a-z0-9_-]+\s*:[^;{}]*;/g,
      (s) => ' '.repeat(s.length));
    const hexRe = /#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b/g;
    const hexByValue = new Map();
    while ((m = hexRe.exec(stripped))) {
      if (!hexByValue.has(m[0].toUpperCase())) {
        hexByValue.set(m[0].toUpperCase(), { index: m.index, n: 0 });
      }
      hexByValue.get(m[0].toUpperCase()).n += 1;
    }
    for (const [value, info] of hexByValue) {
      const { line, col } = lineCol(text, info.index);
      fail('BZV-TOK-002', path, line, col,
        `raw colour literal ${value} outside alias/token definition (count=${info.n}); use the semantic token`);
    }
  }
}

// ------------------------------------------- registry / manifest cover
function scanCoverage(componentFiles, texts) {
  counts.components = componentFiles.length;
  const slugs = componentFiles.map((f) => f.slice(0, -3));
  // Sidecar ban (ONE-004): components/ holds only <tag>.js files.
  for (const name of readdirSync(join(root, 'components')).sort()) {
    if (!name.endsWith('.js')) {
      fail('BZV-ONE-004', `components/${name}`, 1, 1,
        'sidecar file in components/; one component, one file');
    }
  }
  const registryPath = 'showcase/registry.js';
  const registry = texts.get(registryPath) || '';
  const registryTags = [...registry.matchAll(/tag:\s*'([^']+)'/g)].map((x) => x[1]);
  counts.registry = registryTags.length;
  const manifestDir = 'manifest/components';
  const manifestFiles = existsSync(join(root, manifestDir))
    ? readdirSync(join(root, manifestDir)).filter((f) => f.endsWith('.json')).sort()
    : [];
  counts.manifest = manifestFiles.length;
  const manifestSlugs = new Set(manifestFiles.map((f) => f.slice(0, -5)));
  const readme = texts.get('README.md') || '';
  for (const slug of slugs) {
    const tag = `bz-${slug}`;
    if (!registryTags.includes(tag)) {
      fail('BZV-ONE-008', registryPath, 1, 1, `missing registry entry for ${tag}`);
    }
    if (!registry.includes(`'${slug}.js'`)) {
      fail('BZV-ONE-008', registryPath, 1, 1, `registry missing file name "${slug}.js" for ${tag}`);
    }
    if (!manifestSlugs.has(slug)) {
      fail('BZV-API-001', `${manifestDir}/${slug}.json`, 1, 1,
        `missing component manifest for ${tag}`);
    } else {
      try {
        const data = JSON.parse(texts.get(`${manifestDir}/${slug}.json`));
        if (data.tag !== tag) {
          fail('BZV-API-001', `${manifestDir}/${slug}.json`, 1, 1,
            `manifest tag "${data.tag}" does not match ${tag}`);
        }
        if (data.file && data.file !== `${slug}.js`) {
          fail('BZV-API-001', `${manifestDir}/${slug}.json`, 1, 1,
            `manifest file "${data.file}" does not match ${slug}.js`);
        }
        if (data.status && data.status !== 'shipped') {
          fail('BZV-ONE-008', `${manifestDir}/${slug}.json`, 1, 1,
            `shipped file declared status "${data.status}"`);
        }
      } catch (error) {
        fail('BZV-API-001', `${manifestDir}/${slug}.json`, 1, 1,
          `manifest unreadable: ${asciiSafe(error.message)}`);
      }
    }
    if (!readme.includes(tag)) {
      fail('BZV-API-006', 'README.md', 1, 1, `README missing component tag ${tag}`);
    }
  }
  for (const slug of manifestSlugs) {
    if (!slugs.includes(slug)) {
      fail('BZV-ONE-008', `${manifestDir}/${slug}.json`, 1, 1,
        'manifest entry has no component file');
    }
  }
  const dupTags = registryTags.filter((t, i) => registryTags.indexOf(t) !== i);
  for (const tag of new Set(dupTags)) {
    fail('BZV-ONE-008', registryPath, 1, 1, `duplicate registry entry for ${tag}`);
  }
  const shipped = slugs.length;
  if (registryTags.length !== shipped) {
    fail('BZV-ONE-008', registryPath, 1, 1,
      `registry lists ${registryTags.length} but shipped components are ${shipped} `
      + `(${slugs.length} component files)`);
  }
  if (manifestFiles.length !== shipped) {
    fail('BZV-API-001', manifestDir, 1, 1,
      `manifest lists ${manifestFiles.length} but shipped components are ${shipped}`);
  }
  // index.html local references exist (ONE-003).
  const indexHtml = texts.get('index.html') || '';
  for (const m of indexHtml.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const ref = m[1];
    if (/^(?:https?:|data:|mailto:|tel:|#)/.test(ref)) continue;
    const path = ref.split('#')[0].split('?')[0];
    if (path && !existsSync(join(root, path))) {
      const { line, col } = lineCol(indexHtml, m.index);
      fail('BZV-ONE-003', 'index.html', line, col, `references missing local file "${ref}"`);
    }
  }
  // package.json dependency surface (EXT-005).
  try {
    const pkg = JSON.parse(texts.get('package.json'));
    const deps = Object.keys(pkg.dependencies || {});
    if (deps.length) {
      fail('BZV-EXT-005', 'package.json', 1, 1,
        `runtime dependencies banned: ${deps.join(', ')}`);
    }
    for (const dep of Object.keys(pkg.devDependencies || {})) {
      if (dep !== 'playwright') {
        fail('BZV-EXT-005', 'package.json', 1, 1,
          `devDependency "${dep}" not on closed allowlist (playwright only)`);
      }
    }
  } catch (error) {
    fail('BZV-EXT-005', 'package.json', 1, 1, `unreadable: ${asciiSafe(error.message)}`);
  }
}
// ------------------------------------------- second validator pass
// Seat 63: LAY/MOT/A11Y/PAT static families, EXT-006, ICO-010,
// TOK-009/010, META-006, API-002..008, EVT-001..005, COPY-004..006,
// BZV-COPY-RECORD, ONE-006 static half. Static subsets are the
// spec-defined static slice (validator spec sections 12-15); the
// browser/human remainder stays named in the report summary and in
// the delegated-evidence list (R-29), never silently passed.
// Violations aggregate per rule/file/category with counts and
// first examples so one run
// is one consolidated fix list.
const agg = new Map();
function aggFail(rule, path, line, category, example) {
  const key = `${rule}|${path}|${category}`;
  if (!agg.has(key)) agg.set(key, { rule, path, line: line || 1, category, n: 0, examples: [] });
  const item = agg.get(key);
  item.n += 1;
  if (example && item.examples.length < 3 && !item.examples.includes(example)) {
    item.examples.push(asciiSafe(String(example)).slice(0, 80));
  }
}
function flushAgg() {
  for (const item of agg.values()) {
    fail(item.rule, item.path, item.line, 1,
      `${item.category} (count=${item.n})`
      + (item.examples.length ? `: ${item.examples.join('; ')}` : ''));
  }
  agg.clear();
}
const slugOf = (path) => path.split('/').pop().replace(/\.(js|html|css)$/, '');
// Innermost CSS-ish blocks: selector prelude plus declaration body.
// Template interpolations are blanked first so ${} cannot fake braces.
function cssBlocks(text) {
  const blanked = text.replace(/\$\{(?:[^{}]|\{[^{}]*\})*\}/g,
    (s) => ' '.repeat(s.length));
  const blocks = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let m;
  while ((m = re.exec(blanked))) {
    const selector = m[1].split(/[;]/).pop().trim().replace(/\s+/g, ' ');
    blocks.push({ selector, body: m[2], index: m.index });
  }
  return blocks;
}
function declsOf(body) {
  const out = [];
  for (const part of body.split(';')) {
    const colon = part.indexOf(':');
    if (colon < 0) continue;
    const prop = part.slice(0, colon).trim().toLowerCase();
    const value = part.slice(colon + 1).trim();
    if (/^[a-z-]+$/.test(prop) && value) out.push([prop, value]);
  }
  return out;
}
function braceRange(text, openIndex) {
  let depth = 0;
  for (let i = openIndex; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '"' || ch === "'" || ch === '`') {
      i += 1;
      while (i < text.length && text[i] !== ch) {
        if (text[i] === '\\') i += 1;
        i += 1;
      }
      continue;
    }
    if (ch === '{') depth += 1;
    else if (ch === '}') { depth -= 1; if (depth === 0) return [openIndex, i]; }
  }
  return [openIndex, text.length];
}
const pxValue = (value) => {
  const m = /^(-?[\d.]+)px$/.exec(value.trim());
  return m ? Number(m[1]) : null;
};
const remValue = (value) => {
  const m = /^(-?[\d.]+)(rem|em)$/.exec(value.trim());
  return m ? Number(m[1]) * 16 : null;
};

// ------------------------------------------------------------- LAY/MOT/A11Y
const BREAKPOINTS = [168, 360, 400, 480, 560, 768, 900, 1024, 1200];
const CONTAINER_NAMES = new Set(['bz-shell', 'bz-results', 'bz-card', 'bz-panel']);
const CHROME_FILES = new Set(['index.html', 'showcase/shell.js',
  'showcase/showcase.css', 'showcase/toggles.js']);
function thresholdOk(kind, value, extra) {
  const allowed = extra ? [...BREAKPOINTS, 1440] : BREAKPOINTS;
  if (kind === 'min') return allowed.includes(value);
  return allowed.some((bp) => value >= bp - 1 && value < bp);
}
// Scoped container thresholds ruled per component (R-08 product-card
// 320; R-11 review-card 720; R-15 skeleton-card 128/240/320; R-17
// cart-drawer 420, cart-line-item 419; R-18 order-timeline 720).
// 320.02 min / 127.98 max spellings normalise to the scoped value.
const SCOPED_THRESHOLDS = {
  'product-card': [320],
  'skeleton-card': [128, 240, 320],
  'review-card': [720],
  'order-timeline': [720],
  'cart-drawer': [420],
  'cart-line-item': [419],
};
function scopedThresholdOk(slug, isMin, value) {
  const scoped = SCOPED_THRESHOLDS[slug] || [];
  return scoped.some((bp) => (isMin
    ? value >= bp && value < bp + 1
    : value >= bp - 1 && value <= bp));
}
function scanLayoutMotionA11y(files, texts, manifests) {
  for (const path of files) {
    const cls = classOf(path);
    if (cls !== 'product' && cls !== 'showcase') continue;
    if (path.endsWith('.json')) continue; // data, not layout code
    const text = texts.get(path);
    const slug = slugOf(path);
    const at = (index) => lineCol(text, index).line;
    // LAY-001 breakpoint allowlist and named containers.
    for (const m of text.matchAll(/@container\s*([a-z][a-z0-9-]*)?\s*\(([^)]*)\)/g)) {
      const name = m[1] || null;
      const cond = m[2];
      if (!name || !CONTAINER_NAMES.has(name)) {
        aggFail('BZV-LAY-001', path, at(m.index),
          'container query unnamed or name outside bz-shell/bz-results/bz-card/bz-panel',
          `@container ${name || '(unnamed)'} (${cond})`);
      }
      for (const t of cond.matchAll(/(min-width|max-width|width)\s*(>=|<=|>|<|:)?\s*([\d.]+)(px|em|rem)/g)) {
        const value = Number(t[3]);
        if (t[4] !== 'px') {
          aggFail('BZV-LAY-001', path, at(m.index), 'em/rem container threshold banned', t[0]);
          continue;
        }
        const isMin = t[1] === 'min-width' || t[2] === '>=' || t[2] === '>';
        const bp = isMin ? Math.floor(value) : Math.ceil(value + 0.001);
        if (!thresholdOk(isMin ? 'min' : 'max', value, false)
            && !scopedThresholdOk(slug, isMin, value)
            && !(path === 'showcase/pages/home.js' && value === 320)) {
          aggFail('BZV-LAY-001', path, at(m.index),
            'container threshold outside allowlist 168/360/400/480/560/768/900/1024/1200 and scoped rulings', t[0]);
        }
        if (bp === 168 && !['product-card', 'skeleton-card'].includes(slug)) {
          aggFail('BZV-LAY-001', path, at(m.index),
            '168 threshold only in product-card and skeleton-card', t[0]);
        }
      }
    }
    // R-20: 320 scoped to the showcase home hero-art omission.
    if (path === 'showcase/pages/home.js') {
      for (const m of text.matchAll(/(?:innerWidth|clientWidth|width)\s*(?:<|<=|>|>=)\s*(\d+(?:\.\d+)?)/g)) {
        const value = Number(m[1]);
        if (value !== 320 && !BREAKPOINTS.includes(value)) {
          aggFail('BZV-LAY-001', path, at(m.index),
            'showcase hero width threshold outside allowlist plus scoped 320 (R-20)', m[0]);
        }
      }
    }
    // LAY-002 viewport queries.
    for (const m of text.matchAll(/@media\s*([^{]+)\{/g)) {
      const cond = m[1].trim();
      const features = [...cond.matchAll(/\(([a-z-]+)(?::[^)]*)?\)/g)].map((x) => x[1]);
      const viewport = features.filter((f) => /^(min-|max-)?(width|height)$/.test(f));
      if (cls === 'product') {
        const allowedFeatures = new Set(['prefers-color-scheme',
          'prefers-reduced-motion', 'forced-colors', 'hover', 'pointer',
          'orientation', 'prefers-contrast']);
        // R-17: overlay short-viewport height exception. Width
        // queries in components remain banned without exception.
        const overlayHeightOnly = viewport.length > 0
          && viewport.every((f) => f === 'max-height' || f === 'min-height')
          && (/bz\.overlay-stack\.v1/.test(text)
            || /role\s*=\s*["'](?:dialog|alertdialog)["']/.test(text));
        if (viewport.length && !overlayHeightOnly) {
          aggFail('BZV-LAY-002', path, at(m.index),
            'viewport width/height query in component; container decides layout', cond);
        }
        for (const feature of features) {
          if (!allowedFeatures.has(feature) && !viewport.includes(feature)
              && feature !== 'prefers-contrast') {
            aggFail('BZV-LAY-002', path, at(m.index),
              'media feature outside component allowlist', feature);
          }
        }
        if (features.includes('orientation') && slug !== 'mobile-bottom-nav') {
          aggFail('BZV-LAY-002', path, at(m.index),
            'orientation query only for the bottom-nav landscape row', cond);
        }
      } else if (viewport.length) {
        if (!CHROME_FILES.has(path)) {
          aggFail('BZV-LAY-002', path, at(m.index),
            'viewport query outside showcase chrome; page layout is container-driven', cond);
        }
        for (const t of cond.matchAll(/(min-width|max-width)\s*:\s*([\d.]+)(px|em|rem)/g)) {
          if (t[3] !== 'px' || !thresholdOk(t[1] === 'min-width' ? 'min' : 'max', Number(t[2]), true)) {
            aggFail('BZV-LAY-002', path, at(m.index),
              'chrome viewport threshold outside allowlist plus 1440', t[0]);
          }
        }
      }
    }
    const blocks = cssBlocks(text);
    const hasTransition = /transition\s*:\s*(?!none\b)[^;}{]+/.test(text)
      || /animation\s*:\s*(?!none\b)[^;}{]+/.test(text);
    let focusVisibleBlocks = 0;
    let interactiveBlocks = 0;
    for (const block of blocks) {
      const selector = block.selector;
      const decls = declsOf(block.body);
      const line = at(block.index);
      const interactive = /(^|[\s,>+~])(button|a|input|select|textarea|summary)\b/.test(selector)
        || /\[role=.button.\]/.test(selector) || /\.bz-btn\b/.test(selector);
      if (interactive) interactiveBlocks += 1;
      if (selector.includes(':focus-visible')) {
        focusVisibleBlocks += 1;
        const ring = decls.filter(([p]) => p === 'outline' || p === 'box-shadow' || p === 'outline-width');
        if (!ring.length) {
          aggFail('BZV-A11Y-001', path, line,
            ':focus-visible rule declares no outline or ring shadow', selector);
        }
        for (const [prop, value] of ring) {
          if (prop === 'outline' && /^1px\b/.test(value)) {
            aggFail('BZV-A11Y-001', path, line,
              'focus outline below the 2px inner / 3px outer double-ring floor',
              `${selector} outline:${value}`);
          }
        }
      }
      for (const [prop, value] of decls) {
        // LAY-003 physical properties, logical only.
        if (/^(margin|padding|border)-(left|right)(-|$)/.test(prop)
            || /^border-(top|bottom)-(left|right)-radius$/.test(prop)
            || ['left', 'right', 'top', 'bottom'].includes(prop)) {
          aggFail('BZV-LAY-003', path, line,
            'physical property; logical form required (no sticky exception)',
            `${prop}:${value}`);
        }
        if (prop === 'text-align' && /^(left|right)\b/.test(value)) {
          aggFail('BZV-LAY-003', path, line, 'physical text-align', `${prop}:${value}`);
        }
        if ((prop === 'float' || prop === 'clear') && /^(left|right)\b/.test(value)) {
          aggFail('BZV-LAY-003', path, line, 'physical float/clear', `${prop}:${value}`);
        }
        if (prop === 'background-position' && /\b(left|right)\b/.test(value)) {
          aggFail('BZV-LAY-003', path, line, 'physical background-position keyword',
            `${prop}:${value}`);
        }
        if (prop === 'transform' && /translateX\(\s*-?[\d.]/.test(value)
            && !value.includes('var(--bz-dir')) {
          aggFail('BZV-LAY-003', path, line,
            'translateX with literal sign; use the direction-sign form',
            `${prop}:${value}`);
        }
        // LAY-004 spacing literals.
        if (/^(padding|margin|gap|row-gap|column-gap|inset|scroll-padding|scroll-margin)(-|$)/.test(prop)
            && !prop.startsWith('--')) {
          const stripped = value
            .replace(/var\(--[^)]*\)/g, ' ')
            .replace(/env\(safe-area-inset-[a-z]+\)/g, ' ')
            .replace(/\b(calc|max|min|clamp)\b/g, ' ');
          for (const token of stripped.split(/[\s,()+*/-]+/).filter(Boolean)) {
            if (token === '0' || token === 'auto') continue;
            if (/^-?[\d.]+(px|rem|em)$/.test(token)) {
              aggFail('BZV-LAY-004', path, line,
                'spacing literal; token reference, 0, or calc of those only',
                `${prop}:${value}`);
              break;
            }
          }
        }
        // LAY-005 control floors.
        if (interactive) {
          const px = pxValue(value) ?? remValue(value);
          if (['min-block-size', 'min-height'].includes(prop) && px !== null && px < 44) {
            aggFail('BZV-LAY-005', path, line,
              'interactive min-block-size below the 44px floor', `${selector} ${prop}:${value}`);
          }
          if (['min-block-size', 'min-height'].includes(prop) && px !== null
              && !/input|select|textarea/.test(selector)
              && ![44, 48, 52, 56].includes(px)) {
            aggFail('BZV-LAY-005', path, line,
              'button-pattern size outside 44/48/52/56', `${selector} ${prop}:${value}`);
          }
          if (prop === 'height' && px !== null) {
            aggFail('BZV-LAY-005', path, line,
              'fixed height on a text-bearing control; min-block-size only',
              `${selector} height:${value}`);
          }
          if (/input|select|textarea/.test(selector) && prop === 'font-size'
              && px !== null && px < 16) {
            aggFail('BZV-LAY-005', path, line,
              'form text font-size below 1rem', `${selector} font-size:${value}`);
          }
        }
        // LAY-006 overflow guards.
        if (prop === 'grid-template-columns' && /(^|\s)1fr(\s|$)/.test(value)
            && !value.includes('minmax(0')) {
          aggFail('BZV-LAY-006', path, line,
            'bare 1fr text track; use minmax(0, 1fr)', `${prop}:${value}`);
        }
        if ((prop === 'width' || prop === 'inline-size' || prop === 'max-width')
            && value.includes('100vw')) {
          aggFail('BZV-LAY-006', path, line, '100vw width banned', `${prop}:${value}`);
        }
        if (prop === 'overflow-x' && value.startsWith('hidden')
            && /(^|[\s,])(html|body)\b/.test(selector)) {
          aggFail('BZV-LAY-006', path, line,
            'overflow-x hidden on html/body masks defects', selector);
        }
        // LAY-007 sticky/fixed heights and compact density.
        const position = decls.find(([p]) => p === 'position')?.[1] || '';
        if (/^(sticky|fixed)\b/.test(position)
            && ['height', 'min-block-size', 'block-size'].includes(prop)
            && pxValue(value) !== null
            && !['market-header', 'mobile-bottom-nav', 'sticky-buy-bar',
              'cart-drawer', 'checkout-section'].includes(slug)
            && cls === 'product') {
          aggFail('BZV-LAY-007', path, line,
            'hardcoded sticky/fixed height outside header, bottom-nav, sticky-bar',
            `${selector} ${prop}:${value}`);
        }
        if (/compact/.test(selector)) {
          if (['checkout-section', 'payment-picker', 'otp-input'].includes(slug)) {
            aggFail('BZV-LAY-007', path, line,
              'compact-density selector in checkout/payment/OTP file', selector);
          }
          if (prop === 'font-size' || (prop === 'min-block-size'
              && (pxValue(value) ?? 99) < 44)) {
            aggFail('BZV-LAY-007', path, line,
              'compact rule sets font-size or control height below the floor',
              `${selector} ${prop}:${value}`);
          }
        }
        // MOT-001/003/008 transition and animation declarations.
        if (prop === 'transition' || prop === 'transition-property') {
          if (/\ball\b/.test(value)) {
            aggFail('BZV-MOT-001', path, line, 'transition: all banned outright', value);
          }
          const parts = [];
          let depth = 0; let current = '';
          for (const ch of value) {
            if (ch === '(') depth += 1;
            if (ch === ')') depth -= 1;
            if (ch === ',' && depth === 0) { parts.push(current); current = ''; }
            else current += ch;
          }
          parts.push(current);
          for (const part of parts) {
            const name = part.trim().split(/\s+/)[0].replace(/!important$/, '');
            if (!name || name === 'none' || name.startsWith('var(')) continue;
            if (['transform', 'opacity'].includes(name)) continue;
            if (['color', 'background-color', 'border-color'].includes(name)) {
              const dur = /([\d.]+)ms/.exec(part);
              const tokenOk = /var\(--(_d1|_duration-1|bz-duration-1)\b/.test(part);
              if ((dur && Number(dur[1]) > 150) || (!dur && !tokenOk)) {
                aggFail('BZV-MOT-001', path, line,
                  'paint transition outside the bounded exception (150ms or under, tokenised)',
                  part.trim());
              }
              continue;
            }
            aggFail('BZV-MOT-001', path, line,
              'transitioned property outside transform/opacity plus bounded paint exception',
              part.trim());
            if (name === 'box-shadow') {
              aggFail('BZV-MOT-008', path, line,
                'box-shadow transition banned; pre-painted layer opacity plus translate',
                part.trim());
            }
          }
        }
        if ((prop === 'transition' || prop === 'animation'
            || prop.startsWith('transition-') || prop.startsWith('animation-'))
            && !value.startsWith('none')) {
          for (const dur of value.matchAll(/([\d.]+)(ms|s)\b/g)) {
            aggFail('BZV-MOT-003', path, line,
              'literal duration outside token definitions', `${prop}:${value}`);
            break;
          }
          if (/cubic-bezier\(/.test(value)) {
            aggFail('BZV-MOT-003', path, line,
              'literal cubic-bezier outside token definitions', `${prop}:${value}`);
          }
          if (/\b(ease|ease-in|ease-out|ease-in-out|linear|step-start|step-end)\b/.test(value)
              && !value.includes('var(')) {
            aggFail('BZV-MOT-003', path, line,
              'easing keyword outside token definitions', `${prop}:${value}`);
          }
        }
        if (prop === 'scroll-behavior' && value.startsWith('smooth')
            && !/rail|gallery|scroll/.test(`${slug} ${selector}`)) {
          aggFail('BZV-MOT-003', path, line,
            'scroll-behavior smooth only inside rail/gallery scroll containers', selector);
        }
        // MOT-007 scale and translation guardrails.
        if (prop === 'transform') {
          for (const s of value.matchAll(/scale\(\s*([\d.]+)\s*\)/g)) {
            const scale = Number(s[1]);
            if ((scale < 0.95 || scale > 1.2)
                && !/zoom|content|media|gallery/.test(`${slug} ${selector}`)) {
              aggFail('BZV-MOT-007', path, line,
                'scale outside 0.95..1.2 guardrail', `${selector} ${value}`);
            }
          }
          for (const t of value.matchAll(/translate[XY]?\(\s*(-?[\d.]+)px/g)) {
            if (Math.abs(Number(t[1])) > 12
                && !/drawer|sheet|bar|dialog|toast|menu|panel/.test(`${slug} ${selector}`)) {
              aggFail('BZV-MOT-007', path, line,
                'small-element translate above 12px outside drawer/sheet/bar pattern class',
                `${selector} ${value}`);
            }
          }
        }
        // A11Y-001 outline removal outside the focus-visible pattern.
        // R-12: inner-input outline removal passes when a wrapper
        // :focus-within ring exists in the same file.
        if (prop === 'outline' && /^(none|0)\b/.test(value)
            && !selector.includes(':focus-visible')
            && !(/input|textarea|select/.test(selector)
              && /:focus-within[^{]*\{[^}]*\b(outline|box-shadow)\s*:/.test(text))) {
          aggFail('BZV-A11Y-001', path, line,
            'outline none/0 outside the pattern focus-visible rule', selector);
        }
        // A11Y-002 forced-color-adjust.
        if (prop === 'forced-color-adjust' && value.startsWith('none')
            && !/swatch|cat|tile/.test(selector)) {
          aggFail('BZV-A11Y-002', path, line,
            'forced-color-adjust none outside the closed swatch allowlist', selector);
        }
        // TOK-010 local z-index literal (scale is manifest data).
        if (prop === 'z-index' && /^-?\d+$/.test(value) && cls === 'product') {
          aggFail('BZV-TOK-010', path, line,
            'local z-index literal; z scale is manifest data', `${selector} z-index:${value}`);
        }
      }
    }
    // R-15: focus-visible is demanded only where actual interactive
    // elements exist; CSS selectors alone (skeleton, data) do not.
    const hasInteractiveElements = /<(button|input|select|textarea|summary)\b/.test(text)
      || /<a\b[^>]*\bhref\s*=/.test(text)
      || /tabindex\s*=\s*["']0["']/.test(text);
    if (hasInteractiveElements && interactiveBlocks > 0 && focusVisibleBlocks === 0) {
      aggFail('BZV-A11Y-001', path, 1,
        'interactive elements present but no :focus-visible style in file', slug);
    }
    // MOT-002 reduced-motion dual trigger.
    if (hasTransition) {
      const mediaTrigger = /@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/.test(text);
      const hostTrigger = /:host\(\[motion=.reduce.\]\)/.test(text)
        || /\[motion=.reduce.\]/.test(text);
      if (!mediaTrigger) {
        aggFail('BZV-MOT-002', path, 1,
          'transition/animation without the prefers-reduced-motion reset', slug);
      }
      if (cls === 'product' && !hostTrigger) {
        aggFail('BZV-MOT-002', path, 1,
          'transition/animation without the host motion=reduce reset trigger', slug);
      }
      for (const m of text.matchAll(/@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)\s*\{/g)) {
        const [open, close] = braceRange(text, m.index + m[0].length - 1);
        const body = text.slice(open + 1, close).replace(/\/\*[^]*?\*\//g, '').trim();
        if (!body || !/transition|animation|transform|opacity|scroll-behavior/.test(body)) {
          aggFail('BZV-MOT-002', path, at(m.index),
            'reduced-motion block is a no-op (changes no motion value)', slug);
        }
      }
    }
    // MOT-004/006 keyframes: infinite allowlist, banned patterns, shapes.
    const pauseWiring = /IntersectionObserver|visibilitychange|document\.hidden/.test(text);
    for (const m of text.matchAll(/@keyframes\s+([a-zA-Z][\w-]*)\s*\{/g)) {
      const name = m[1];
      const [open, close] = braceRange(text, m.index + m[0].length - 1);
      const body = text.slice(open + 1, close);
      if (/shake|confetti|parallax|marquee|pulse|flash|fly|bounce|wiggle/i.test(name)) {
        aggFail('BZV-MOT-006', path, at(m.index),
          'keyframe named for a banned motion pattern', name);
      }
      const opacityStops = [...body.matchAll(/opacity\s*:\s*([\d.]+)/g)]
        .map((x) => Number(x[1]));
      let directionChanges = 0;
      for (let i = 2; i < opacityStops.length; i += 1) {
        if ((opacityStops[i] - opacityStops[i - 1])
            * (opacityStops[i - 1] - opacityStops[i - 2]) < 0) directionChanges += 1;
      }
      const usedInfinite = new RegExp(
        `animation\\s*:[^;}{]*\\b${name}\\b[^;}{]*\\binfinite\\b`).test(text);
      if (directionChanges > 1 && usedInfinite) {
        aggFail('BZV-MOT-006', path, at(m.index),
          'flashing opacity shape on a loop (more than one direction change)', name);
      }
      for (const inner of cssBlocks(body)) {
        for (const [prop] of declsOf(inner.body)) {
          if (['width', 'height', 'inline-size', 'block-size', 'margin',
            'padding', 'inset', 'background-position'].includes(prop)
            || prop.startsWith('margin-') || prop.startsWith('padding-')) {
            aggFail('BZV-MOT-001', path, at(m.index),
              'keyframe animates a layout property', `${name} ${prop}`);
            aggFail('BZV-MOT-008', path, at(m.index),
              'layout animation banned', `${name} ${prop}`);
          }
          if (prop === 'box-shadow') {
            aggFail('BZV-MOT-008', path, at(m.index),
              'box-shadow keyframe animation banned', name);
          }
        }
      }
      if (usedInfinite) {
        const allowedName = /spin|shimmer|skeleton|sheen|sweep|^sp$|^sh$|bz-?sh/i.test(name)
          || slug === 'skeleton-card';
        if (!allowedName) {
          aggFail('BZV-MOT-004', path, at(m.index),
            'infinite animation outside skeleton sweep and spinner rotation', name);
        } else if (!pauseWiring) {
          aggFail('BZV-MOT-004', path, at(m.index),
            'infinite skeleton/spinner without offscreen-pause wiring '
            + '(IntersectionObserver or visibility handling)', name);
        }
      }
    }
    if (/animation-iteration-count\s*:\s*infinite/.test(text)
        && !/spin|shimmer|skeleton|sheen|sweep/i.test(text)) {
      aggFail('BZV-MOT-004', path, 1,
        'animation-iteration-count infinite outside the allowlist', slug);
    }
    // MOT-005 hover transform gating.
    const hoverRanges = [];
    for (const m of text.matchAll(/@media\s*\([^{]*hover\s*:\s*hover[^{]*\{/g)) {
      hoverRanges.push(braceRange(text, m.index + m[0].length - 1));
    }
    for (const block of blocks) {
      if (!block.selector.includes(':hover')) continue;
      if (!declsOf(block.body).some(([p]) => p === 'transform')) continue;
      const gated = hoverRanges.some(([a, b]) => block.index > a && block.index < b);
      if (!gated) {
        aggFail('BZV-MOT-005', path, at(block.index),
          ':hover transform without @media (hover: hover) gating', block.selector);
      }
    }
    if (cls === 'showcase' && /scrollIntoView\(\s*\{[^}]*behavior\s*:\s*['"]smooth['"]/.test(text)) {
      aggFail('BZV-MOT-003', path, 1, 'smooth scrollIntoView banned in showcase code', slug);
    }
    // A11Y-002 forced-colors presence and vocabulary.
    if (cls === 'product' && /(^|[;{]\s*)(color|background|background-color)\s*:/.test(text)
        && !/forced-colors\s*:\s*active/.test(text)) {
      aggFail('BZV-A11Y-002', path, 1,
        'colour-bearing component without a forced-colors block', slug);
    }
    const systemColours = new Set(['canvas', 'canvastext', 'linktext',
      'visitedtext', 'activetext', 'buttonface', 'buttontext', 'buttonborder',
      'field', 'fieldtext', 'highlight', 'highlighttext', 'selecteditem',
      'selecteditemtext', 'mark', 'marktext', 'graytext', 'accentcolor',
      'transparent', 'currentcolor', 'inherit', 'initial', 'unset', 'none']);
    for (const m of text.matchAll(/@media\s*\(\s*forced-colors\s*:\s*active\s*\)\s*\{/g)) {
      const [open, close] = braceRange(text, m.index + m[0].length - 1);
      const body = text.slice(open + 1, close);
      for (const inner of cssBlocks(body)) {
        for (const [prop, value] of declsOf(inner.body)) {
          if (!/^(color|background|background-color|border-color|outline-color|fill|stroke)$/.test(prop)) continue;
          for (const word of value.toLowerCase().split(/[\s,()]+/).filter(Boolean)) {
            if (word.startsWith('var(') || word.startsWith('--') || word.startsWith('#')
                || /^[\d.]+(px|rem|em|%)?$/.test(word)
                || ['solid', 'dashed', 'dotted', 'double'].includes(word)) continue;
            if (!systemColours.has(word)) {
              aggFail('BZV-A11Y-002', path, at(m.index),
                'forced-colors block uses a colour outside the closed system vocabulary',
                `${prop}:${value}`);
            }
          }
        }
      }
    }
    // A11Y-003 tabindex.
    const manifestText = manifests.get(slug)
      ? JSON.stringify(manifests.get(slug)) : '';
    for (const m of text.matchAll(/tabindex\s*=\s*["'](-?\d+)["']/g)) {
      const value = Number(m[1]);
      if (value > 0) {
        aggFail('BZV-A11Y-003', path, at(m.index), 'positive tabindex banned', m[0]);
      } else if (value === -1) {
        const windowText = text.slice(Math.max(0, m.index - 160), m.index + 80);
        const declared = manifestText.includes('tabindex')
          || /\bid\s*=|data-focus|<h[1-6]\b|role\s*=\s*["'](dialog|alertdialog|heading)/.test(windowText);
        if (!declared) {
          aggFail('BZV-A11Y-003', path, at(m.index),
            'tabindex -1 target not declared as a programmatic-focus target', m[0]);
        }
      }
    }
    // A11Y-004 native-first structure.
    for (const [re, category] of [
      [/role\s*=\s*["']button["']/g, 'role=button on a non-button element banned'],
      [/role\s*=\s*["']text["']/g, 'role=text banned'],
      [/\baria-owns\s*=/g, 'aria-owns banned'],
      [/<(div|span)\b[^>]*\bonclick\s*=/g, 'click handler on div/span banned'],
    ]) {
      for (const m of text.matchAll(re)) {
        aggFail('BZV-A11Y-004', path, at(m.index), category, m[0].slice(0, 60));
      }
    }
    for (const m of text.matchAll(/aria-(labelledby|describedby)\s*=\s*["']([^"']+)["']/g)) {
      const ids = m[2].split(/\s+/).filter((id) => !id.includes('${'));
      for (const id of ids) {
        if (!new RegExp(`\\bid\\s*=\\s*["']${id}["']`).test(text)) {
          aggFail('BZV-A11Y-004', path, at(m.index),
            'aria IDREF points outside this template (cross-root reference)',
            `${m[1]}=${id}`);
        }
      }
    }
    // Icon-only buttons: accessible name template (two words, verb first).
    const bareNames = new Set(['close', 'menu', 'search', 'cart', 'back',
      'next', 'more', 'filter', 'sort', 'share', 'save', 'remove', 'add']);
    for (const m of text.matchAll(/<button\b([^>]*)>([\s\S]{0,600}?)<\/button>/g)) {
      const inner = m[2];
      // R-11: a visible-text template expression (label, t(), esc())
      // is visible text; only icon-producing expressions are removed.
      const withoutIcons = inner
        .replace(/\$\{[^}]*\bicon\s*\([^}]*\}/g, '')
        .replace(/<svg[\s\S]*?<\/svg>/g, '');
      const textOnly = withoutIcons.replace(/<[^>]+>/g, '').trim();
      const hasVisibleText = /[A-Za-z\u0980-\u09FF]/.test(textOnly)
        || /\$\{[^}]+\}/.test(withoutIcons);
      const iconOnly = !hasVisibleText && /icon\(|<svg/.test(inner);
      if (!iconOnly) continue;
      const label = /aria-label\s*=\s*["']([^"']*)["']/.exec(m[1]);
      if (!label) {
        if (!/aria-label\s*=|aria-labelledby\s*=/.test(m[1])) {
          aggFail('BZV-A11Y-004', path, at(m.index),
            'icon-only button without an accessible name', m[0].slice(0, 70));
        }
        continue;
      }
      if (label[1].includes('${')) continue;
      const words = label[1].trim().split(/\s+/).filter(Boolean);
      if (words.length < 2 || bareNames.has(words[0].toLowerCase())) {
        aggFail('BZV-A11Y-004', path, at(m.index),
          'icon-only button name below the two-word verb-first template', label[1]);
      }
    }
    // A11Y-005 icon and image naming.
    for (const m of text.matchAll(/<svg\b([^>]*)>/g)) {
      const attrs = m[1];
      if (/role\s*=\s*["']img["']/.test(attrs)) {
        if (!/aria-label\s*=/.test(attrs)) {
          aggFail('BZV-A11Y-005', path, at(m.index),
            'meaningful SVG (role=img) without aria-label', m[0].slice(0, 70));
        }
        continue;
      }
      if (!/aria-hidden\s*=\s*["']true["']/.test(attrs)
          || !/focusable\s*=\s*["']false["']/.test(attrs)) {
        aggFail('BZV-A11Y-005', path, at(m.index),
          'decorative SVG wrapper missing aria-hidden=true or focusable=false',
          m[0].slice(0, 70));
      }
    }
    for (const m of text.matchAll(/<img\b([^>]*)>/g)) {
      if (!/\balt\s*=/.test(m[1])) {
        aggFail('BZV-A11Y-005', path, at(m.index), 'img without alt attribute',
          m[0].slice(0, 70));
      }
      const alt = /\balt\s*=\s*["']([^"']+)["']/.exec(m[1]);
      if (alt && /\.(png|jpe?g|gif|webp|svg)$/i.test(alt[1].trim())) {
        aggFail('BZV-A11Y-005', path, at(m.index), 'alt text is a filename', alt[1]);
      }
    }
    if (cls === 'showcase') {
      let previous = 0;
      for (const m of text.matchAll(/<h([1-6])\b/g)) {
        const level = Number(m[1]);
        if (previous && level > previous + 1) {
          aggFail('BZV-A11Y-005', path, at(m.index),
            'heading level skips in showcase template', `h${previous} to h${level}`);
        }
        previous = level;
      }
    }
    // EXT-006 font-family stack allowlist.
    const fontAllow = new Set(['system-ui', '-apple-system', 'blinkmacsystemfont',
      'segoe ui', 'roboto', 'arial', 'helvetica', 'helvetica neue',
      'noto sans bengali', 'hind siliguri', 'noto sans', 'ui-monospace',
      'sfmono-regular', 'menlo', 'consolas', 'liberation mono', 'monospace',
      'sans-serif', 'serif', 'inherit', 'initial', 'unset']);
    const checkFamilies = (value, index) => {
      const withoutVars = value.replace(/var\([^)]*\)/g, ' ');
      for (const family of withoutVars.split(',')) {
        const name = family.trim().replace(/^["']|["']$/g, '').toLowerCase();
        if (!name || name.includes('${')) continue;
        if (!fontAllow.has(name)) {
          aggFail('BZV-EXT-006', path, at(index),
            'font family outside the typography system-stack allowlist', family.trim());
        }
      }
    };
    for (const m of text.matchAll(/font-family\s*:\s*([^;}{]+)/g)) {
      checkFamilies(m[1], m.index);
    }
    for (const m of text.matchAll(/(?<![-\w])font\s*:\s*([^;}{]+)/g)) {
      const sizeAt = m[1].search(/[\d.]+(px|rem|em|%|pt)\b/);
      if (sizeAt >= 0) {
        const rest = m[1].slice(sizeAt).replace(/^[\d.]+(px|rem|em|%|pt)(\/[\d.]+(px|rem|em)?)?/, '');
        if (rest.trim()) checkFamilies(rest, m.index);
      }
    }
  }
}

// ------------------------------------------------------------- ICO-010
function scanInlineSvgBypass(files, texts) {
  let manifestBodies = new Set();
  try {
    const manifest = JSON.parse(texts.get('manifest/icons.json') || '{}');
    manifestBodies = new Set((manifest.entries || [])
      .filter((entry) => entry.body)
      .map((entry) => normalizeBody(entry.body)));
  } catch { /* ICO-001 already fails closed */ }
  for (const path of files) {
    const cls = classOf(path);
    if (cls !== 'product' && cls !== 'showcase') continue;
    const text = texts.get(path);
    for (const m of text.matchAll(/<svg\b([^>]*)>([\s\S]*?)<\/svg>/g)) {
      const inner = m[2].replace(/\$\{(?:[^{}]|\{[^{}]*\})*\}/g, ' ');
      // R-12 illustration scene class: scene viewBoxes are composed
      // illustration, not 24x24 glyphs; glyph-size inline SVG must
      // still match a manifest body or come from the icon helper.
      const viewBox = /viewBox\s*=\s*["']([^"']+)["']/.exec(m[1])?.[1]?.trim();
      if (['0 0 120 120', '0 0 240 240', '0 0 480 320', '0 0 240 80',
        '0 0 120 80', '0 0 120 90'].includes(viewBox)) continue;
      if (!/<(path|circle|rect|line|polyline|polygon|ellipse)\b/.test(inner)) continue;
      if (path === 'index.html' || /lockup|LOGO/.test(text.slice(Math.max(0, m.index - 200), m.index))) {
        continue; // logo lockup allowlisted in the spec
      }
      if (!manifestBodies.has(normalizeBody(inner))) {
        aggFail('BZV-ICO-010', path, lineCol(text, m.index).line,
          'inline SVG body not produced by the icon helper and not hash-matching '
          + 'a manifest entry; register the glyph first',
          inner.trim().slice(0, 70));
      }
    }
  }
}

// ------------------------------------------------------------- TOK-009/010, META-006
function scanTokenContextAndPurity(files, texts) {
  // META-006 applied form: manifests are JSON data (pure by
  // construction, stronger than literal modules). Every manifest and
  // showcase data JSON must parse; a computed manifest cannot exist.
  for (const path of files) {
    if (!path.endsWith('.json')) continue;
    if (!path.startsWith('manifest/') && !path.startsWith('showcase/data/')) continue;
    try { JSON.parse(texts.get(path)); } catch (error) {
      fail('BZV-META-006', path, 1, 1,
        `manifest data unreadable as pure JSON data: ${asciiSafe(error.message)}`);
    }
  }
  let nonColour = [];
  try {
    nonColour = JSON.parse(texts.get('manifest/tokens.json') || '{}')
      .nonColourFamilies || [];
  } catch { /* TOK-001 / META-006 already fail */ }
  if (!nonColour.length) {
    fail('BZV-TOK-010', 'manifest/tokens.json', 1, 1,
      'non-colour token families not declared with scale values');
  }
  const memberValue = new Map();
  for (const family of nonColour) {
    for (const member of family.members || []) {
      memberValue.set(member.name, [member.value, member.darkValue]
        .filter(Boolean).map((v) => String(v).toLowerCase()));
    }
  }
  for (const path of files) {
    const cls = classOf(path);
    if (cls !== 'product' && cls !== 'showcase') continue;
    const text = texts.get(path);
    // TOK-009 context-restricted tokens, judged in selector context.
    for (const block of cssBlocks(text)) {
      const selector = block.selector.toLowerCase();
      for (const [declProp, declValue] of declsOf(block.body)) {
        if (declProp.startsWith('--')) continue; // alias definition
        for (const m of declValue.matchAll(/var\((--bz-[a-z0-9-]+)/g)) {
        const name = m[1];
        const line = lineCol(text, block.index).line;
        if (/^--bz-cat-/.test(name) && !/^--bz-cat-[1-6]$/.test(name)) {
          aggFail('BZV-TOK-009', path, line,
            'category tint outside the closed --bz-cat-1..6 set', name);
        }
        if (/^--bz-(focus-ring|focus-inner)$/.test(name)
            && !/focus|forced/.test(selector)
            && !block.body.includes(`${name}:`)) {
          aggFail('BZV-TOK-009', path, line,
            'focus token referenced outside a focus rule', `${name} in ${block.selector}`);
        }
        if (/^--bz-(sale|on-sale|sale-soft|sale-text)$/.test(name)
            && !/sale|discount|promo|badge|price|chip|off/.test(selector)) {
          aggFail('BZV-TOK-009', path, line,
            'sale token referenced outside a declared sale context',
            `${name} in ${block.selector}`);
        }
        if (name === '--bz-accent'
            && !/star|rating|histogram|accent/.test(selector)) {
          aggFail('BZV-TOK-009', path, line,
            'marigold accent token only in rating-star/histogram selectors',
            `${name} in ${block.selector}`);
        }
        }
      }
      // TOK-010 alias value on the declared non-colour scale.
      for (const [prop, value] of declsOf(block.body)) {
        if (!memberValue.has(prop)) continue;
        const literal = value.replace(/!important$/, '').trim().toLowerCase();
        if (literal.startsWith('var(') || literal.includes('${')) continue;
        if (!memberValue.get(prop).includes(literal)) {
          aggFail('BZV-TOK-010', path, lineCol(text, block.index).line,
            'non-colour token aliased to an off-scale value',
            `${prop}:${value} scale=[${memberValue.get(prop).join(', ')}]`);
        }
      }
    }
  }
}

// ------------------------------------------------------------- PAT
const PATTERN_REGISTRY = [
  { id: 'pattern-overlay', spec: 'apply-rulings R-03 (cart-drawer canonical)',
    start: '/* bz.overlay-stack.v1', end: '/* /bz.overlay-stack.v1 */',
    canonicalFile: 'components/cart-drawer.js', trigger: /\bbzStack\b/,
    triggerName: 'bzStack overlay helper' },
  { id: 'pattern-numerals', spec: 'system-numerals-locale.md (bz-num v1)',
    start: '/* bz-num v1', end: '/* /bz-num v1 */',
    canonicalFile: 'components/cart-line-item.js', trigger: /\b(bzFold|bzGroup|bzNum|bzMoney|bzDig|bzParse|bzAmt)\b/,
    triggerName: 'bzFold/bzGroup numeral helpers' },
  { id: 'pattern-strings', spec: 'system-bangla-strings-glossary.md',
    start: '/* bz-strings:begin */', end: '/* bz-strings:end */',
    canonicalFile: null,
    trigger: /const (STRINGS|STR|S|SKEYS|SEN|SBN)\b|_t\(|\bT\(|\.s\(|this\.t\(|#t\(|\bSKEYS\b/,
    triggerName: 'strings catalog (content per component; marker discipline only)' },
];
function patternBlock(text, entry) {
  const start = text.indexOf(entry.start);
  if (start < 0) return null;
  const endAt = text.indexOf(entry.end, start);
  if (endAt < 0) return { start, end: -1, body: null };
  const end = endAt + entry.end.length;
  const body = text.slice(start, end)
    .replace(/\r\n/g, '\n').split('\n')
    .map((line) => line.replace(/\s+$/, '')).join('\n').trimEnd() + '\n';
  return { start, end, body };
}
function scanPatterns(files, texts) {
  const componentPaths = files.filter((p) => p.startsWith('components/')
    && p.endsWith('.js'));
  for (const entry of PATTERN_REGISTRY) {
    let consumers = 0;
    let canonicalHash = null;
    let canonicalBody = null;
    if (entry.id === 'pattern-numerals') {
      // R-12: canonical is the spec escaped fold form, hashed from
      // the spec text, not from one carrier copy.
      const spec = texts.get('docs/redesign/design/system-numerals-locale.md') || '';
      const specBlock = patternBlock(spec, entry);
      if (specBlock?.body) {
        canonicalBody = specBlock.body;
        canonicalHash = createHash('sha256').update(canonicalBody, 'utf8').digest('hex');
      }
    }
    if (!canonicalHash && entry.canonicalFile && texts.has(entry.canonicalFile)) {
      const canonical = patternBlock(texts.get(entry.canonicalFile), entry);
      if (canonical?.body) {
        canonicalBody = canonical.body;
        canonicalHash = createHash('sha256').update(canonical.body, 'utf8').digest('hex');
      }
    }
    if (entry.canonicalFile && !canonicalHash) {
      fail('BZV-PAT-001', entry.canonicalFile, 1, 1,
        `pattern ${entry.id} canonical block missing in its canonical file (${entry.spec})`);
    }
    for (const path of componentPaths) {
      const text = texts.get(path);
      const starts = text.split(entry.start).length - 1;
      const ends = text.split(entry.end).length - 1;
      const block = patternBlock(text, entry);
      const outsideBlock = block && block.end > 0
        ? text.slice(0, block.start) + text.slice(block.end) : text;
      const triggered = entry.trigger.test(outsideBlock);
      if (block) consumers += 1;
      // PAT-005 marker discipline.
      if (starts > 1 || ends > 1 || starts !== ends) {
        aggFail('BZV-PAT-005', path, 1,
          `pattern ${entry.id} markers not exactly once in order`,
          `starts=${starts} ends=${ends}`);
      }
      if (block && block.end < 0) {
        aggFail('BZV-PAT-005', path, lineCol(text, block.start).line,
          `pattern ${entry.id} start marker without end marker`, entry.id);
        continue;
      }
      // PAT-002 mandatory presence.
      if (triggered && !block) {
        aggFail('BZV-PAT-002', path, 1,
          `uses ${entry.triggerName} without the registered ${entry.id} block`,
          entry.id);
      }
      // PAT-004 dead block.
      if (block && !triggered) {
        aggFail('BZV-PAT-004', path, lineCol(text, block.start).line,
          `dead ${entry.id} block: pattern never used in this file`, entry.id);
      }
      // PAT-003 hash fidelity against the canonical block.
      if (block?.body && canonicalHash) {
        const hash = createHash('sha256').update(block.body, 'utf8').digest('hex');
        if (hash !== canonicalHash) {
          const mine = block.body.split('\n');
          const theirs = (canonicalBody || '').split('\n');
          let firstDiff = 1;
          while (firstDiff <= Math.max(mine.length, theirs.length)
              && mine[firstDiff - 1] === theirs[firstDiff - 1]) firstDiff += 1;
          fail('BZV-PAT-003', path, lineCol(text, block.start).line + firstDiff - 1, 1,
            `pattern ${entry.id} drift: expected sha256 ${canonicalHash.slice(0, 12)} `
            + `actual ${hash.slice(0, 12)}, first differing block line ${firstDiff}; `
            + 're-copy the canonical block, never edit the copy');
        }
      }
    }
    // PAT-001 registry integrity: dead registry weight.
    if (consumers === 0) {
      fail('BZV-PAT-001', 'tools/validate.mjs', 1, 1,
        `registered pattern ${entry.id} has no consuming file; retire it or land a consumer`);
    }
    counts[`pattern_${entry.id}`] = consumers;
  }
  // pattern-banned-copy (R-11/R-12): canonical form is the union of
  // each named rejection vocabulary. Distinct named vocabularies
  // (trust vs urgency) are different lists; one name carrying two
  // vocabularies, or a copy missing union entries, is drift.
  const bannedLists = [];
  for (const path of componentPaths) {
    const text = texts.get(path);
    for (const m of text.matchAll(/const\s+([A-Z][A-Z0-9_]*(?:BANNED|REJECT)[A-Z0-9_]*|BANNED[A-Z0-9_]*)\s*=\s*/g)) {
      const name = m[1];
      const rest = text.slice(m.index + m[0].length);
      let entries = null;
      if (rest.startsWith('[')) {
        const close = rest.indexOf('];');
        const body = close >= 0 ? rest.slice(0, close) : rest.slice(0, 4000);
        entries = [...body.matchAll(/"([^"]+)"|'([^']+)'/g)]
          .map((x) => (x[1] || x[2]).toLowerCase());
      } else if (rest.startsWith('/')) {
        const close = rest.indexOf('/i') >= 0 ? rest.indexOf('/i') : rest.indexOf('/', 1);
        const body = rest.slice(1, close > 0 ? close : 2000);
        entries = body.split('|').map((x) => x.replace(/\\b/g, '')
          .replace(/[^a-z0-9%\u0980-\u09FF ]/gi, ' ').trim().toLowerCase())
          .filter(Boolean);
      }
      if (entries && entries.length) bannedLists.push({ path, name, entries });
    }
  }
  const urgencyWords = ['hurry', 'limited time', 'almost gone', 'selling fast',
    'offer ends', 'last chance', 'ends tonight', 'today only', 'grab'];
  const classify = (list) => (list.entries.some(
    (e) => urgencyWords.some((w) => e.includes(w))) ? 'urgency' : 'trust');
  const unions = { trust: new Set(), urgency: new Set() };
  for (const list of bannedLists) {
    list.kind = classify(list);
  }
  // Canonical union form: the largest list of each vocabulary is
  // the union carrier; copies are judged missing/extra against it,
  // so one copy adding an entry is itself the drift.
  for (const kind of ['trust', 'urgency']) {
    const carrier = bannedLists.filter((l) => l.kind === kind)
      .sort((a, b) => b.entries.length - a.entries.length)[0];
    if (carrier) for (const entry of carrier.entries) unions[kind].add(entry);
  }
  for (const list of bannedLists) {
    const expectedName = list.kind === 'urgency' ? /URGENCY|REJECT/ : /^BANNED$/;
    if (!expectedName.test(list.name)) {
      fail('BZV-PAT-003', list.path, 1, 1,
        `pattern-banned-copy name collision: ${list.name} carries the `
        + `${list.kind} vocabulary; distinct named rejection vocabularies `
        + 'need distinct names (R-12)');
      continue;
    }
    const missing = [...unions[list.kind]]
      .filter((entry) => !list.entries.includes(entry));
    const extra = list.entries.filter((entry) => !unions[list.kind].has(entry));
    if (missing.length || extra.length) {
      fail('BZV-PAT-003', list.path, 1, 1,
        `pattern-banned-copy drift: ${list.name} (${list.kind}) has `
        + `${list.entries.length} of ${unions[list.kind].size} union entries; `
        + (missing.length ? `missing: ${missing.slice(0, 8).join('; ')}`
          + (missing.length > 8 ? ` and ${missing.length - 8} more` : '') : '')
        + (extra.length ? ` extra: ${extra.join('; ')}` : ''));
    }
  }
  counts.pattern_banned_copy = bannedLists.length;
}


// ------------------------------------------- closing evidence (R-29)
// BZV-EMO-COMMIT + BZV-PAT-006 over the resolved commit range, and
// BZV-EMO-010 + BZV-EXT-RUNTIME delegated to the browser-check job.
// Fail-closed throughout: no git, an unresolvable range, a missing
// or conditional browser-check job, or a browser-check tool without
// the named checks are violations, never passes.
const closing = {
  rangeLabel: 'unresolved', rangeSource: 'none', commitsScanned: 0,
  commitEmojiHits: 0, touchedFiles: 0, canonicalChanged: [],
  consumersInventoried: 0, consumersTouched: 0, delegatedOk: false,
};
const EMPTY_TREE = '4b825dc642cb6eb9a060e54bf8d69288fbee4904';
function git(args) {
  try {
    const out = execFileSync('git', args, {
      cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return { ok: true, out };
  } catch (error) {
    const detail = String(error.stderr || error.message || error)
      .trim().split('\n')[0];
    return { ok: false, error: asciiSafe(detail).slice(0, 160) };
  }
}
const revOk = (rev) => git(['rev-parse', '--verify', '--quiet',
  `${rev}^{commit}`]).ok;
function rangeViolation(message) {
  fail('BZV-EMO-COMMIT', 'tools/validate.mjs', 1, 1, message);
  fail('BZV-PAT-006', 'tools/validate.mjs', 1, 1, message);
  return null;
}
// Resolution order: BZV_COMMIT_RANGE env, GitHub event payload
// (push before..after, zero before = new ref scanned from the root;
// pull_request base..head), dirty local working tree against HEAD
// (commit scan reads the HEAD message; pattern diff reads the
// working tree plus untracked files), else HEAD~1..HEAD, else HEAD.
function resolveRange() {
  if (!git(['rev-parse', '--is-inside-work-tree']).ok) {
    return rangeViolation('git unavailable or not a work tree; '
      + 'commit range unresolvable, fail closed (R-29)');
  }
  const envRange = (process.env.BZV_COMMIT_RANGE || '').trim();
  if (envRange) {
    const m = /^(.+?)(\.\.\.?)(.+)$/.exec(envRange);
    if (m) {
      if (!revOk(m[1]) || !revOk(m[3])) {
        return rangeViolation(`BZV_COMMIT_RANGE "${asciiSafe(envRange)}" `
          + 'does not resolve to commits; fail closed (R-29)');
      }
      closing.rangeLabel = envRange;
      closing.rangeSource = 'BZV_COMMIT_RANGE';
      return { logArgs: [envRange], diffArgs: [envRange] };
    }
    if (!revOk(envRange)) {
      return rangeViolation(`BZV_COMMIT_RANGE "${asciiSafe(envRange)}" `
        + 'does not resolve to a commit; fail closed (R-29)');
    }
    closing.rangeLabel = envRange;
    closing.rangeSource = 'BZV_COMMIT_RANGE';
    return {
      logArgs: ['-1', envRange],
      diffArgs: revOk(`${envRange}^`) ? [`${envRange}^!`]
        : [EMPTY_TREE, envRange],
    };
  }
  const eventPath = process.env.GITHUB_EVENT_PATH;
  if (eventPath) {
    let payload = null;
    try {
      payload = JSON.parse(readFileSync(eventPath, 'utf8'));
    } catch (error) {
      return rangeViolation('GITHUB_EVENT_PATH unreadable or invalid '
        + `JSON (${asciiSafe(error.message)}); range unresolvable, fail closed (R-29)`);
    }
    const before = payload.before;
    const after = payload.after;
    const prBase = payload.pull_request?.base?.sha;
    const prHead = payload.pull_request?.head?.sha;
    if (typeof before === 'string' && typeof after === 'string' && after) {
      if (/^0+$/.test(before)) {
        if (!revOk(after)) {
          return rangeViolation(`event after ${asciiSafe(after)} does not `
            + 'resolve (shallow checkout?); fail closed (R-29)');
        }
        closing.rangeLabel = `ROOT..${after.slice(0, 12)} (new ref)`;
        closing.rangeSource = 'github-event';
        return { logArgs: [after], diffArgs: [EMPTY_TREE, after] };
      }
      if (!revOk(before) || !revOk(after)) {
        return rangeViolation(`event range ${asciiSafe(before.slice(0, 12))}..`
          + `${asciiSafe(after.slice(0, 12))} does not resolve `
          + '(shallow checkout? fetch-depth 0 required); fail closed (R-29)');
      }
      closing.rangeLabel = `${before.slice(0, 12)}..${after.slice(0, 12)}`;
      closing.rangeSource = 'github-event';
      return { logArgs: [`${before}..${after}`], diffArgs: [`${before}..${after}`] };
    }
    if (typeof prBase === 'string' && typeof prHead === 'string') {
      if (!revOk(prBase) || !revOk(prHead)) {
        return rangeViolation('pull_request base/head do not resolve '
          + '(shallow checkout? fetch-depth 0 required); fail closed (R-29)');
      }
      closing.rangeLabel = `${prBase.slice(0, 12)}..${prHead.slice(0, 12)}`;
      closing.rangeSource = 'github-event-pull-request';
      return { logArgs: [`${prBase}..${prHead}`], diffArgs: [`${prBase}..${prHead}`] };
    }
    // Other events (workflow_dispatch etc.) carry no range; fall
    // through to the HEAD fallback below and say so in the report.
    closing.rangeSource = 'github-event-no-range';
  }
  if (!revOk('HEAD')) {
    return rangeViolation('HEAD does not resolve; commit range '
      + 'unresolvable, fail closed (R-29)');
  }
  const status = git(['status', '--porcelain']);
  if (!status.ok) {
    return rangeViolation(`git status failed (${status.error}); `
      + 'fail closed (R-29)');
  }
  if (status.out.trim() && !process.env.CI) {
    closing.rangeLabel = 'HEAD (message) + working tree vs HEAD (diff)';
    closing.rangeSource = 'local-dirty-tree';
    return { logArgs: ['-1', 'HEAD'], worktreeDiff: true };
  }
  if (revOk('HEAD~1')) {
    closing.rangeLabel = 'HEAD~1..HEAD';
    if (closing.rangeSource === 'none') closing.rangeSource = 'head-fallback';
    return { logArgs: ['HEAD~1..HEAD'], diffArgs: ['HEAD~1..HEAD'] };
  }
  closing.rangeLabel = 'HEAD (root commit)';
  if (closing.rangeSource === 'none') closing.rangeSource = 'head-fallback';
  return { logArgs: ['-1', 'HEAD'], diffArgs: [EMPTY_TREE, 'HEAD'] };
}
function scanCommitMessages(range) {
  if (!range) return;
  const log = git(['log', '--format=%H%x00%B%x1e', ...range.logArgs]);
  if (!log.ok) {
    fail('BZV-EMO-COMMIT', 'tools/validate.mjs', 1, 1,
      `git log failed for range ${closing.rangeLabel} (${log.error}); fail closed (R-29)`);
    return;
  }
  const records = log.out.split('\x1e').map((r) => r.trim()).filter(Boolean);
  if (!records.length) {
    fail('BZV-EMO-COMMIT', 'tools/validate.mjs', 1, 1,
      `range ${closing.rangeLabel} contains no commits; nothing scanned, fail closed (R-29)`);
    return;
  }
  for (const record of records) {
    const sep = record.indexOf('\x00');
    const hash = sep >= 0 ? record.slice(0, sep) : record;
    const message = sep >= 0 ? record.slice(sep + 1) : '';
    closing.commitsScanned += 1;
    // Reuse the emoji detector; only emoji/pictograph codepoints
    // fail a commit message (typography, bullets and digit forms
    // are copy rules, not commit rules).
    const hits = scanEmojiText(message, 'docs-design').filter((hit) => (
      backstop(hit.cp) || sequenceCp(hit.cp)
      || EMOJI_PRES.test(String.fromCodePoint(hit.cp))
      || PICTO.test(String.fromCodePoint(hit.cp))));
    if (hits.length) {
      closing.commitEmojiHits += hits.length;
      const cps = [...new Set(hits.map((h) => cpName(h.cp)))].join(' ');
      fail('BZV-EMO-COMMIT', 'tools/validate.mjs', 1, 1,
        `commit ${asciiSafe(hash.slice(0, 12))} message contains `
        + `emoji/pictograph codepoints ${cps}; zero emoji in commit messages`);
    }
  }
}
// Canonical pattern sources: the registry data the patterns are
// copied from, plus each registered pattern's canonical carrier
// (PATTERN_REGISTRY above; numerals canonical text lives in its
// spec, strings canonical text in the glossary spec).
const CANONICAL_PATTERN_SOURCES = new Set([
  'manifest/icons.json', 'manifest/tokens.json', 'manifest/numerals.json',
  'showcase/data/icons.json', 'showcase/data/tokens.json',
  'components/cart-drawer.js', 'components/cart-line-item.js',
  'docs/redesign/design/system-numerals-locale.md',
  'docs/redesign/design/system-bangla-strings-glossary.md',
]);
const PATTERN_MARKER = /bz-num v1|bz\.overlay-stack\.v1|bz-strings:begin|const\s+[A-Z][A-Z0-9_]*(?:BANNED|REJECT)[A-Z0-9_]*\s*=/;
function scanPatternProtocol(range, files, texts) {
  if (!range) return;
  let touched;
  if (range.worktreeDiff) {
    const diff = git(['diff', '--name-only', 'HEAD']);
    const untracked = git(['ls-files', '--others', '--exclude-standard']);
    if (!diff.ok || !untracked.ok) {
      fail('BZV-PAT-006', 'tools/validate.mjs', 1, 1,
        'working-tree diff failed; pattern protocol unverifiable, fail closed (R-29)');
      return;
    }
    touched = [...diff.out.split('\n'), ...untracked.out.split('\n')];
  } else {
    const diff = git(['diff', '--name-only', ...range.diffArgs]);
    if (!diff.ok) {
      fail('BZV-PAT-006', 'tools/validate.mjs', 1, 1,
        `git diff failed for range ${closing.rangeLabel} (${diff.error}); fail closed (R-29)`);
      return;
    }
    touched = diff.out.split('\n');
  }
  touched = [...new Set(touched.map((p) => p.trim()).filter(Boolean))];
  closing.touchedFiles = touched.length;
  closing.canonicalChanged = touched
    .filter((p) => CANONICAL_PATTERN_SOURCES.has(p)).sort();
  const consumers = files.filter((p) => (
    (p.startsWith('components/') || p.startsWith('showcase/'))
    && PATTERN_MARKER.test(texts.get(p) || '')));
  closing.consumersInventoried = consumers.length;
  const touchedSet = new Set(touched);
  // The changed canonical file itself is not consumer evidence:
  // the protocol is that consuming blocks move with the canonical
  // change in the same range (R-29; PAT-003 hash fidelity already
  // proves every copy equals the canonical block at head).
  closing.consumersTouched = consumers.filter((p) => (
    touchedSet.has(p) && !CANONICAL_PATTERN_SOURCES.has(p))).length;
  if (closing.canonicalChanged.length && closing.consumersTouched === 0) {
    fail('BZV-PAT-006', closing.canonicalChanged[0], 1, 1,
      `canonical pattern source changed (${closing.canonicalChanged.join(', ')}) `
      + `in range ${closing.rangeLabel} but zero of `
      + `${closing.consumersInventoried} consuming pattern files were `
      + 'touched in the same range; canonical change without consumer '
      + 'evidence fails the protocol (R-29)');
  }
}
function scanDelegatedBrowserEvidence(texts) {
  const before = violations.length;
  const ci = texts.get('.github/workflows/ci.yml');
  const tool = texts.get('tools/browser-check.mjs');
  if (!ci) {
    fail('BZV-EMO-010', '.github/workflows/ci.yml', 1, 1,
      'delegated evidence missing: ci.yml not found (R-29)');
    fail('BZV-EXT-RUNTIME', '.github/workflows/ci.yml', 1, 1,
      'delegated evidence missing: ci.yml not found (R-29)');
  } else {
    const lines = ci.split('\n');
    const jobAt = lines.findIndex((l) => /^ {2}browser-check:\s*$/.test(l));
    let block = [];
    if (jobAt >= 0) {
      let end = lines.length;
      for (let i = jobAt + 1; i < lines.length; i += 1) {
        if (/^ {2}\S/.test(lines[i])) { end = i; break; }
      }
      block = lines.slice(jobAt, end);
    }
    const blockText = block.join('\n');
    const runAt = block.findIndex((l) => (
      /^\s*run:\s*node tools\/browser-check\.mjs\s*$/.test(l)));
    const problems = [];
    if (jobAt < 0) problems.push('no browser-check job');
    if (runAt < 0) problems.push('browser-check job does not run node tools/browser-check.mjs');
    if (/^ {4}if:/m.test(blockText)) problems.push('browser-check job is conditional (job-level if)');
    if (/continue-on-error:\s*true/.test(blockText)) {
      problems.push('browser-check job has continue-on-error: true');
    }
    if (/if:\s*false/.test(blockText)) problems.push('browser-check job contains if: false');
    if (runAt >= 0) {
      // Step-level condition on the browser-check step itself.
      let stepStart = runAt;
      while (stepStart > 0 && !/^ {6}- /.test(block[stepStart])) stepStart -= 1;
      if (block.slice(stepStart, runAt + 1).some((l) => /^\s*if:/.test(l))) {
        problems.push('browser-check step is conditional (step-level if)');
      }
    }
    if (!/^on:/m.test(ci) || !/^\s*push:/m.test(ci)) {
      problems.push('ci.yml does not trigger on push');
    }
    for (const problem of problems) {
      fail('BZV-EMO-010', '.github/workflows/ci.yml', 1, 1,
        `delegated evidence broken: ${problem} (R-29)`);
      fail('BZV-EXT-RUNTIME', '.github/workflows/ci.yml', 1, 1,
        `delegated evidence broken: ${problem} (R-29)`);
    }
  }
  if (!tool) {
    fail('BZV-EMO-010', 'tools/browser-check.mjs', 1, 1,
      'delegated evidence missing: browser-check tool not found (R-29)');
    fail('BZV-EXT-RUNTIME', 'tools/browser-check.mjs', 1, 1,
      'delegated evidence missing: browser-check tool not found (R-29)');
  } else {
    const emoTokens = ['Extended_Pictographic', 'emojiHitCodepoints', 'shadowRoot'];
    const extTokens = ['externalRequests', 'BZC-NET-001', "page.on('request'"];
    for (const token of emoTokens) {
      if (!tool.includes(token)) {
        fail('BZV-EMO-010', 'tools/browser-check.mjs', 1, 1,
          `delegated rendered emoji scan evidence missing: "${token}" not in browser-check tool (R-29)`);
      }
    }
    for (const token of extTokens) {
      if (!tool.includes(token)) {
        fail('BZV-EXT-RUNTIME', 'tools/browser-check.mjs', 1, 1,
          `delegated same-origin request evidence missing: "${token}" not in browser-check tool (R-29)`);
      }
    }
  }
  closing.delegatedOk = violations.length === before;
}

// ------------------------------------------------------------- API / EVT
let eventTool = null;
let manifestTool = null;
async function loadManifestTool() {
  const candidate = join(root, 'tools/manifest-check.mjs');
  if (!existsSync(candidate)) return;
  try {
    manifestTool = await import(pathToFileURL(candidate).href);
    counts.manifestTool = 'tools/manifest-check.mjs extractFacts (R-11)';
  } catch (error) {
    fail('BZV-API-002', 'tools/manifest-check.mjs', 1, 1,
      `manifest tool present but not importable: ${asciiSafe(error.message)}`);
  }
}
async function loadEventTool() {
  const candidate = join(root, 'tools/event-check.mjs');
  if (!existsSync(candidate)) return;
  try {
    eventTool = await import(pathToFileURL(candidate).href);
    counts.eventTool = 'tools/event-check.mjs (shared event inventory, R-07)';
  } catch (error) {
    fail('BZV-EVT-001', 'tools/event-check.mjs', 1, 1,
      `event tool present but not importable: ${asciiSafe(error.message)}`);
  }
}
function loadManifests(texts) {
  const manifests = new Map();
  for (const [path, text] of texts) {
    const m = /^manifest\/components\/([a-z0-9-]+)\.json$/.exec(path);
    if (!m) continue;
    try { manifests.set(m[1], JSON.parse(text)); } catch { /* API-001 fails */ }
  }
  return manifests;
}
const kebabOf = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
// Literal observed-attribute set where statically extractable.
// Returns { names:Set, partial:boolean } -- partial means part of
// the set is computed (label-* expansion is resolved from the
// strings catalog; anything else stays named, never guessed).
function observedAttributesOf(text) {
  const names = new Set();
  let partial = false;
  const addWords = (s) => s.split(/\s+/).filter(Boolean).forEach((w) => names.add(w));
  const addArrayLiterals = (body) => {
    for (const m of body.matchAll(/['"]([a-z][a-z0-9-]*)['"]/g)) names.add(m[1]);
    if (/\.\.\.|\.concat\(|Object\.keys/.test(body)) partial = true;
  };
  const stringKeys = () => {
    const keys = new Set();
    const begin = text.indexOf('bz-strings:begin');
    const end = text.indexOf('bz-strings:end');
    const region = begin >= 0 && end > begin ? text.slice(begin, end) : text;
    for (const m of region.matchAll(/(?:^|[{,]\s*)([A-Za-z][A-Za-z0-9]*)\s*:\s*['"`]/g)) {
      keys.add(m[1]);
    }
    return keys;
  };
  for (const m of text.matchAll(/const\s+(ATTRS|BASE)\s*=\s*(\([^)]*\)|\[[^\]]*\]|"[^"]*"|'[^']*')/g)) {
    const body = m[2];
    if (body.startsWith('(') || body.startsWith('"') || body.startsWith("'")) {
      const quoted = /['"]([^'"]+)['"]/.exec(body);
      if (quoted) addWords(quoted[1]);
    } else {
      addArrayLiterals(body);
    }
  }
  if (/ATTRS\s*=\s*BASE\.concat\(Object\.keys\((STR|STRINGS)\)/.test(text)) {
    for (const key of stringKeys()) { if (key) names.add(`label-${kebabOf(key)}`); }
    partial = false;
  } else if (/const\s+ATTRS\s*=[^;]*(\.concat\(|Object\.keys|\.\.\.)/.test(text)) {
    partial = true;
  }
  for (const m of text.matchAll(/observedAttributes\s*(?:\(\)\s*\{\s*return|=)\s*(\[[^\]]*\]|ATTRS)/g)) {
    if (m[1].startsWith('[')) addArrayLiterals(m[1]);
  }
  return { names, partial };
}
function grammarCheck(attr, value) {
  const v = String(value);
  switch (attr.type) {
    case 'enum':
      return !attr.enumValues || attr.enumValues.includes(v)
        ? null : `value "${v}" outside enum [${attr.enumValues.join(', ')}]`;
    case 'boolean':
      return ['', 'true'].includes(v) ? null
        : `boolean attribute value "${v}" (presence is true; "false" still means open)`;
    case 'money-poisha': case 'int': case 'integer': case 'count':
      return /^-?\d+$/.test(v) ? null : `value "${v}" is not an integer (${attr.type})`;
    case 'decimal':
      return /^-?[\d.]+$/.test(v) ? null : `value "${v}" is not a decimal`;
    case 'datetime':
      return Number.isNaN(Date.parse(v)) ? `value "${v}" is not a datetime` : null;
    case 'date':
      return /^\d{4}-\d{2}-\d{2}$/.test(v) ? null : `value "${v}" is not a date`;
    case 'url':
      return /^(https:\/\/|mailto:|tel:|\/|#|\.)/.test(v)
        ? null : `href value "${v}" outside the scheme allowlist`;
    case 'id':
      return /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(v) ? null : `id value "${v}" malformed`;
    default:
      return null;
  }
}
function scanApiEvt(files, texts, manifests, componentFiles) {
  const readme = texts.get('README.md') || '';
  let iconKeys = new Set();
  try {
    iconKeys = new Set((JSON.parse(texts.get('manifest/icons.json') || '{}')
      .entries || []).map((entry) => entry.key));
  } catch { /* ICO-001 fails */ }
  for (const file of componentFiles) {
    const slug = file.slice(0, -3);
    const path = `components/${file}`;
    const text = texts.get(path) || '';
    const manifest = manifests.get(slug);
    if (!manifest) {
      // Missing manifest already fails BZV-API-001 in scanCoverage;
      // there is no blocked-component exception to pass it here.
      continue;
    }
    const declaredAttrs = new Map((manifest.attributes || [])
      .map((attr) => [attr.name, attr]));
    // API-002/003 observed attributes, both directions. R-11: reuse
    // manifest-check extraction (computed sets resolved there).
    let observed = observedAttributesOf(text);
    if (manifestTool?.extractFacts) {
      try {
        const facts = manifestTool.extractFacts(file, text);
        if (facts && Array.isArray(facts.attributes)) {
          observed = { names: new Set(facts.attributes),
            partial: Boolean(facts.attributesPartial) };
        }
      } catch { /* local extraction stands; drift named below */ }
    }
    if (observed.partial) {
      aggFail('BZV-API-002', path, 1,
        'observedAttributes set partly computed; not statically decidable', slug);
    }
    for (const name of observed.names) {
      if (!declaredAttrs.has(name)) {
        aggFail('BZV-API-002', path, 1,
          'observed attribute in code not declared in manifest', name);
      }
    }
    for (const name of declaredAttrs.keys()) {
      if (observed.names.size && !observed.names.has(name) && !observed.partial) {
        aggFail('BZV-API-003', `manifest/components/${slug}.json`, 1,
          'declared attribute absent from observedAttributes in code', name);
      }
    }
    // Literal host-attribute names: standard HTML/ARIA/global
    // attributes set on shadow internals are not component API.
    const standardAttrs = /^(aria-|data-|lang$|dir$|role$|part$|tabindex$|id$|class$|style$|title$|hidden$|href$|src$|alt$|type$|value$|name$|for$|rel$|target$|slot$|loading$|decoding$|inputmode$|autocomplete$|autocapitalize$|autocorrect$|spellcheck$|maxlength$|placeholder$|disabled$|checked$|selected$|open$|controls$|poster$|width$|height$|viewBox$)/;
    for (const m of text.matchAll(/\b(?:getAttribute|setAttribute|hasAttribute|removeAttribute)\(\s*['"]([a-z][a-z0-9-]*)['"]/g)) {
      if (standardAttrs.test(m[1])) continue;
      if (m[1] === 'label-' && [...declaredAttrs.keys()]
        .some((name) => name.startsWith('label-'))) continue;
      if (!declaredAttrs.has(m[1]) && !observed.names.has(m[1])) {
        aggFail('BZV-API-002', path, lineCol(text, m.index).line,
          'literal attribute name in code not declared in manifest', m[1]);
      }
    }
    // API-003 properties, both directions. R-11/R-12: loop-defined
    // and computed-mirror properties are recognised from their
    // defining forms, not only literal names.
    const declaredProps = new Set((manifest.properties || []).map((p) => p.name));
    const camelOf = (a) => a.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
    const definedProps = new Set();
    for (const m of text.matchAll(/defineProperty\([^,]+,\s*["']([A-Za-z_$][\w$]*)["']/g)) {
      definedProps.add(m[1]);
    }
    if (/defineProperty/.test(text)
        && /for\s*\(\s*const\s+\w+\s+of\s+(ATTRS|BASE)\b/.test(text)
        || /ATTRS\.map\(camel\)/.test(text)
        || /for\s*\(\s*const\s+a\s+of\s+ATTRS\s*\)\s*Object\.defineProperty/.test(text)) {
      for (const attr of observed.names) definedProps.add(camelOf(attr));
    }
    const propsList = /const PROPS\s*=\s*\(\s*"([^"]+)"\s*\)\.split/.exec(text)
      || /const PROPS\s*=\s*\[([^\]]+)\]/.exec(text);
    if (propsList && /defineProperty/.test(text)) {
      for (const word of propsList[1].matchAll(/[A-Za-z][A-Za-z0-9]*/g)) {
        definedProps.add(word[0]);
      }
    }
    const propsObj = /const PROPS\s*=\s*\{([^}]+)\}/.exec(text);
    if (propsObj && /defineProperty|Object\.entries\(PROPS\)/.test(text)) {
      for (const m of propsObj[1].matchAll(/(?:^|[,{]\s*)([A-Za-z][A-Za-z0-9]*)\s*:/g)) {
        definedProps.add(m[1]);
      }
    }
    if (/PROPS\s*=\s*ATTRS\.map/.test(text)) {
      for (const attr of observed.names) definedProps.add(camelOf(attr));
    }
    if (/LABEL_KEYS\s*=\s*Object\.keys\(STRINGS\.en\)/.test(text)
        && /defineProperty/.test(text)) {
      const enAt = text.search(/\ben\s*:\s*\{/);
      if (enAt >= 0) {
        const open = text.indexOf('{', enAt);
        const [, close] = braceRange(text, open);
        for (const m of text.slice(open, close)
          .matchAll(/(?:^|[{,]\s*)(?:"([^"]+)"|([A-Za-z][A-Za-z0-9_-]*))\s*:/g)) {
          definedProps.add(camelOf(m[1] || m[2]));
        }
      }
    }
    const pObj = /const P\s*=\s*\{([^}]+)\}/.exec(text);
    if (pObj && /Object\.entries\(P\)/.test(text)) {
      for (const m of pObj[1].matchAll(/(?:^|[,{]\s*)([A-Za-z][A-Za-z0-9]*)\s*:/g)) {
        definedProps.add(m[1]);
      }
    }
    for (const name of declaredProps) {
      if (!definedProps.has(name)
          && !new RegExp(`\\b${name}\\b`).test(text)) {
        aggFail('BZV-API-003', `manifest/components/${slug}.json`, 1,
          'declared property never appears in component code', name);
      }
    }
    for (const m of text.matchAll(/^\s+(?:static\s+)?(get|set)\s+([A-Za-z_$][\w$]*)\s*\(/gm)) {
      if (['observedAttributes', 'formAssociated'].includes(m[2])) continue;
      if (!declaredProps.has(m[2])) {
        aggFail('BZV-API-003', path, lineCol(text, m.index).line,
          'public getter/setter in code not declared in manifest', m[2]);
      }
    }
    // API-004 slots both directions; parts and host hooks.
    const declaredSlots = new Set((manifest.slots || [])
      .map((slot) => slot.name).filter(Boolean));
    const templateSlots = new Set([...text.matchAll(/<slot\b[^>]*\bname\s*=\s*["']([^"']+)["']/g)]
      .map((m) => m[1]).filter((name) => !name.includes('${')));
    // R-16: an unnamed slot (attributes allowed) is the default slot.
    if ([...text.matchAll(/<slot\b([^>]*)>/g)]
      .some((m) => !/\bname\s*=/.test(m[1]))) {
      templateSlots.add('default');
    }
    for (const name of templateSlots) {
      if (!declaredSlots.has(name)) {
        aggFail('BZV-API-004', path, 1, 'template slot not declared in manifest', name);
      }
    }
    for (const name of declaredSlots) {
      if (!templateSlots.has(name)) {
        aggFail('BZV-API-004', `manifest/components/${slug}.json`, 1,
          'declared slot absent from template', name);
      }
    }
    // R-25 parts schema: manifest "parts" is an array of
    // {name, description: {en, bn}}; absent means the component
    // exposes no parts. The declared set must equal the set of part
    // names in source exactly, in both directions, fail-closed.
    // Source forms recognised: part="name" attributes and literal
    // setAttribute('part', 'name') calls; a dynamic part name cannot
    // be declared and fails.
    const partValues = [
      ...[...text.matchAll(/\bpart\s*=\s*["']([^"']+)["']/g)].map((m) => m[1]),
      ...[...text.matchAll(
        /setAttribute\(\s*["']part["']\s*,\s*["']([^"']+)["']\s*\)/g)]
        .map((m) => m[1]),
    ];
    const parts = new Set();
    for (const value of partValues) {
      for (const part of value.split(/\s+/).filter(Boolean)) {
        if (part.includes('${')) {
          aggFail('BZV-API-004', path, 1,
            'dynamic part name cannot be declared in manifest parts', part);
        } else parts.add(part);
      }
    }
    const declaredParts = new Set();
    if (manifest.parts !== undefined && !Array.isArray(manifest.parts)) {
      aggFail('BZV-API-004', `manifest/components/${slug}.json`, 1,
        'manifest parts is not an array', typeof manifest.parts);
    }
    for (const entry of Array.isArray(manifest.parts) ? manifest.parts : []) {
      const name = entry && typeof entry === 'object' ? entry.name : null;
      if (!name || !/^[a-z][a-z0-9-]*$/.test(name)) {
        aggFail('BZV-API-004', `manifest/components/${slug}.json`, 1,
          'manifest part entry lacks a valid kebab-case name',
          JSON.stringify(entry));
        continue;
      }
      if (declaredParts.has(name)) {
        aggFail('BZV-API-004', `manifest/components/${slug}.json`, 1,
          'duplicate manifest part declaration', name);
      }
      declaredParts.add(name);
      const desc = entry.description || {};
      if (!desc.en || !desc.bn) {
        aggFail('BZV-API-004', `manifest/components/${slug}.json`, 1,
          'manifest part lacks description en/bn', name);
      }
    }
    for (const part of parts) {
      if (!declaredParts.has(part)) {
        aggFail('BZV-API-004', path, 1,
          'part attribute not declared in manifest parts', part);
      }
    }
    for (const part of declaredParts) {
      if (!parts.has(part)) {
        aggFail('BZV-API-004', `manifest/components/${slug}.json`, 1,
          'declared part absent from component source', part);
      }
    }
    const declaredTokens = new Set((manifest.tokens || []).map((t) => t.name));
    if (declaredTokens.size) {
      for (const m of text.matchAll(/var\((--bz-[a-z0-9-]+)/g)) {
        if (TOKEN_FAMILY.test(m[1])) continue; // non-colour family member
        if (!declaredTokens.has(m[1])) {
          aggFail('BZV-API-004', path, lineCol(text, m.index).line,
            'host token read not declared in manifest tokens', m[1]);
        }
      }
    }
    // ONE-006 / API-005 examples: minimal example plus presets (rich).
    const example = manifest.example;
    if (!example || !(example.attributes || []).length) {
      fail('BZV-ONE-006', `manifest/components/${slug}.json`, 1, 1,
        'no minimal example; standalone fixture cannot be generated');
    }
    if (!(manifest.presets || []).length) {
      fail('BZV-ONE-006', `manifest/components/${slug}.json`, 1, 1,
        'no rich preset example; standalone fixture cannot be generated');
    }
    for (const item of example?.attributes || []) {
      const attr = declaredAttrs.get(item.name);
      if (!attr) {
        aggFail('BZV-API-005', `manifest/components/${slug}.json`, 1,
          'example attribute not declared for this tag', item.name);
        continue;
      }
      const problem = grammarCheck(attr, item.value);
      if (problem) {
        aggFail('BZV-API-005', `manifest/components/${slug}.json`, 1,
          'example value violates its declared grammar', `${item.name}: ${problem}`);
      }
      // R-26: icon-typed means declared type art-key, or an enum whose
      // every value is a manifest icon key. The former name regex
      // /icon|art/ matched the "art" inside cart-* attributes.
      const iconTyped = attr.type === 'art-key'
        || (attr.type === 'enum' && (attr.enumValues || []).length > 0
          && attr.enumValues.every((v) => iconKeys.has(v)));
      if (iconTyped && iconKeys.size
          && item.value && !iconKeys.has(item.value)) {
        aggFail('BZV-API-005', `manifest/components/${slug}.json`, 1,
          'example icon-typed value is not a manifest key', `${item.name}=${item.value}`);
      }
    }
    // API-008 grammar on attribute example values in the manifest.
    for (const attr of manifest.attributes || []) {
      if (attr.example === null || attr.example === undefined) continue;
      const problem = grammarCheck(attr, attr.example);
      if (problem) {
        aggFail('BZV-API-008', `manifest/components/${slug}.json`, 1,
          'manifest attribute example violates its declared grammar',
          `${attr.name}: ${problem}`);
      }
    }
    // API-006 README per attribute and event (aggregated per component).
    for (const name of declaredAttrs.keys()) {
      if (!readme.includes(name)) {
        aggFail('BZV-API-006', 'README.md', 1,
          `README missing declared attribute names for bz-${slug}`, name);
      }
    }
    for (const event of manifest.events || []) {
      if (!readme.includes(event.name)) {
        aggFail('BZV-API-006', 'README.md', 1,
          `README missing declared event names for bz-${slug}`, event.name);
      }
    }
    // API-007 defaults honesty: host-supplied fields carry no
    // fabricated default in the manifest, and code does not invent
    // a numeric fallback for a money/count/deadline attribute read.
    const mechanicalCount = (name, kind, rationale) => ['mechanical', 'presentational'].includes(kind)
      && /skeleton|loading/i.test(`${name} ${rationale || ''}`);
    const checkDefault = (entry, surface) => {
      const kind = entry.default?.kind;
      const value = entry.default?.value;
      if (kind === 'none' && value !== null && value !== undefined
          && (surface === 'attribute'
            || ['money-poisha', 'count'].includes(entry.type))) {
        aggFail('BZV-API-007', `manifest/components/${slug}.json`, 1,
          `${surface} declared host-supplied with no default but carries a value`,
          `${entry.name}=${value}`);
      }
      if (!['money-poisha', 'count'].includes(entry.type)
          || !kind || kind === 'none'
          || value === null || value === undefined) return;
      // Exactly 0 is a data default and fails; mechanical skeleton /
      // loading counts pass (R-16); money never defaults.
      if (entry.type === 'count' && Number(value) !== 0
          && mechanicalCount(entry.name, kind, entry.default?.rationale)) return;
      aggFail('BZV-API-007', `manifest/components/${slug}.json`, 1,
        `fabricated default for a host-supplied money/count ${surface}`,
        `${entry.name} default ${kind}=${value}`);
    };
    for (const attr of manifest.attributes || []) checkDefault(attr, 'attribute');
    for (const prop of manifest.properties || []) checkDefault(prop, 'property');
    for (const m of text.matchAll(/getAttribute\(\s*['"]([a-z0-9-]*(?:poisha|count|price|total|deadline|ends-at)[a-z0-9-]*)['"]\)\s*(?:\|\||\?\?)\s*['"]?(\d+)/g)) {
      aggFail('BZV-API-007', path, lineCol(text, m.index).line,
        'numeric fallback invents a host-supplied money/count/deadline value',
        `${m[1]} fallback ${m[2]}`);
    }
    // Indirect and property fallback forms, where decidable.
    for (const m of text.matchAll(/(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:this\.)?getAttribute\(\s*['"]([a-z0-9-]*(?:poisha|count|price|total)[a-z0-9-]*)['"]\s*\)/g)) {
      const use = new RegExp(`\\b${m[1]}\\s*(?:\\|\\||\\?\\?)\\s*['"]?\\d+`).exec(text.slice(m.index));
      if (use) {
        aggFail('BZV-API-007', path, lineCol(text, m.index).line,
          'indirect numeric fallback invents a host-supplied money/count value',
          `${m[2]} via ${m[1]}`);
      }
    }
    const moneyCountProps = new Set((manifest.properties || [])
      .filter((prop) => ['money-poisha', 'count'].includes(prop.type))
      .map((prop) => prop.name));
    for (const name of moneyCountProps) {
      const m = new RegExp(`this\\.${name}\\s*(?:\\|\\||\\?\\?)\\s*['"]?\\d+`).exec(text);
      if (m) {
        aggFail('BZV-API-007', path, lineCol(text, m.index).line,
          'property numeric fallback invents a host-supplied money/count value', name);
      }
    }
    // EVT-005 interaction declarations.
    const interactions = manifest.interactions || [];
    const interactiveTemplate = /<button\b|<input\b|<select\b|<textarea\b|<summary\b|<a\b[^>]*href/.test(text);
    if (!interactions.length && interactiveTemplate) {
      fail('BZV-EVT-005', `manifest/components/${slug}.json`, 1, 1,
        'interactive template elements but no browser-check interaction '
        + 'declaration and no display-only reason');
    }
    const declaredEvents = new Map((manifest.events || [])
      .map((event) => [event.name, event]));
    for (const interaction of interactions) {
      if (interaction.expectEvent && !declaredEvents.has(interaction.expectEvent)) {
        aggFail('BZV-EVT-005', `manifest/components/${slug}.json`, 1,
          'interaction expects an event not declared for this component',
          interaction.expectEvent);
      }
      const schemaKeys = new Set((declaredEvents.get(interaction.expectEvent)
        ?.detail || []).map((key) => key.key));
      for (const key of interaction.expectDetailKeys || []) {
        if (schemaKeys.size && !schemaKeys.has(key)) {
          aggFail('BZV-EVT-005', `manifest/components/${slug}.json`, 1,
            'interaction expects a detail key outside the declared schema',
            `${interaction.expectEvent}.${key}`);
        }
      }
    }
    // EVT-001..004 via the shared event inventory (R-07 internal
    // names are showcase-scoped; in a component they fail here).
    if (eventTool) {
      const scan = eventTool.scanSource(text, path);
      const emitted = new Set(scan.emits.map((emit) => emit.name));
      for (const emit of scan.emits) {
        if (eventTool.LEGACY_EVENTS[emit.name] !== undefined) {
          fail('BZV-EVT-001', path, emit.line, 1,
            `legacy event ${emit.name} in event position; canonical: `
            + `${eventTool.LEGACY_EVENTS[emit.name] || 'deleted, no replacement'}`);
          continue;
        }
        if ((eventTool.SHOWCASE_INTERNAL_NAMES || []).includes(emit.name)) {
          fail('BZV-EVT-001', path, emit.line, 1,
            `showcase-internal event ${emit.name} emitted by a component (R-07 scope)`);
          continue;
        }
        const declared = declaredEvents.get(emit.name);
        if (!declared) {
          aggFail('BZV-EVT-001', path, emit.line,
            'dispatched event not declared for this component', emit.name);
          continue;
        }
        if (emit.cancelable !== null
            && emit.cancelable !== Boolean(declared.cancelable)) {
          aggFail('BZV-EVT-003', path, emit.line,
            'dispatch cancelable disagrees with manifest declaration',
            `${emit.name} code=${emit.cancelable} manifest=${Boolean(declared.cancelable)}`);
        }
        const schemaKeys = (declared.detail || []).map((key) => key.key);
        if (emit.detailKeys !== null && !emit.detailPartial) {
          const extra = emit.detailKeys.filter((key) => !schemaKeys.includes(key));
          // R-09: required:false keys may be absent at a dispatch.
          const missing = (declared.detail || [])
            .filter((key) => key.required)
            .map((key) => key.key)
            .filter((key) => !emit.detailKeys.includes(key));
          if (extra.length || missing.length) {
            aggFail('BZV-EVT-004', path, emit.line,
              'dispatch detail keys do not exactly match the declared schema',
              `${emit.name} extra=[${extra.join(', ')}] missing=[${missing.join(', ')}]`);
          }
        } else if (emit.detailPartial) {
          aggFail('BZV-EVT-004', path, emit.line,
            'detail object built dynamically; schema not statically decidable',
            emit.name);
        }
      }
      for (const site of scan.dynamic) {
        if (site.kind === 'dynamic-name') {
          fail('BZV-EVT-001', path, site.line, 1,
            `dynamic event-name construction fails closed: ${asciiSafe(site.argument)}`);
        }
      }
      for (const name of declaredEvents.keys()) {
        if (!emitted.has(name)) {
          aggFail('BZV-EVT-002', `manifest/components/${slug}.json`, 1,
            'declared outbound event never dispatched in component code', name);
        }
      }
      // EVT-003 mechanics: literal bubbles/composed at dispatch or
      // in the sanctioned helper definition.
      const helperOk = /new\s+(?:win\.)?CustomEvent\(\s*(?:name|type)\s*,[^)]*bubbles\s*:\s*true[^)]*composed\s*:\s*true/s.test(text)
        || /new\s+(?:win\.)?CustomEvent\(\s*(?:name|type)\s*,[^)]*composed\s*:\s*true[^)]*bubbles\s*:\s*true/s.test(text);
      for (const m of text.matchAll(/new\s+(?:win\.)?CustomEvent\(\s*(['"])(bz-[a-z0-9-]+)\1\s*,\s*\{([^}]*)\}/g)) {
        if (!/bubbles\s*:\s*true/.test(m[3]) || !/composed\s*:\s*true/.test(m[3])) {
          aggFail('BZV-EVT-003', path, lineCol(text, m.index).line,
            'component event without literal bubbles:true and composed:true', m[2]);
        }
      }
      if (scan.emits.length && !helperOk
          && !/bubbles\s*:\s*true/.test(text)) {
        aggFail('BZV-EVT-003', path, 1,
          'no literal bubbles:true/composed:true dispatch mechanics found', slug);
      }
      // EVT-004 sensitivity: Class D keys marked, email carrier closed.
      for (const event of manifest.events || []) {
        const classD = (event.detail || [])
          .filter((key) => key.sensitivity === 'class-d');
        if (classD.length && !event.neverLog) {
          aggFail('BZV-EVT-004', `manifest/components/${slug}.json`, 1,
            'Class D detail keys without the never-log mark',
            `${event.name}: ${classD.map((key) => key.key).join(', ')}`);
        }
        for (const key of event.detail || []) {
          if (!['public', 'class-d'].includes(key.sensitivity)) {
            aggFail('BZV-EVT-004', `manifest/components/${slug}.json`, 1,
              'detail key sensitivity outside public/class-d vocabulary',
              `${event.name}.${key.key}=${key.sensitivity}`);
          }
          if (key.key === 'email' && event.name !== 'bz-newsletter-subscribe') {
            aggFail('BZV-EVT-004', `manifest/components/${slug}.json`, 1,
              'email detail key outside the one declared subscribe event', event.name);
          }
        }
        if (event.bubbles !== true || event.composed !== true) {
          aggFail('BZV-EVT-003', `manifest/components/${slug}.json`, 1,
            'manifest event mechanics not bubbles:true and composed:true', event.name);
        }
      }
    }
  }
  // Showcase dispatch/listen scope: internal names pass (R-07),
  // legacy and dynamic names fail, component events are host
  // simulation recorded by event-check deviations.
  if (eventTool) {
    const internal = new Set(eventTool.SHOWCASE_INTERNAL_NAMES || []);
    for (const path of files) {
      if (!path.startsWith('showcase/') || !path.endsWith('.js')) continue;
      const scan = eventTool.scanSource(texts.get(path), path);
      for (const site of [...scan.emits, ...scan.listens]) {
        if (internal.has(site.name)) continue;
        if (eventTool.LEGACY_EVENTS[site.name] !== undefined) {
          fail('BZV-EVT-001', path, site.line, 1,
            `legacy event ${site.name} in showcase event position; canonical: `
            + `${eventTool.LEGACY_EVENTS[site.name] || 'deleted, no replacement'}`);
        }
      }
      for (const site of scan.dynamic) {
        if (site.kind === 'dynamic-name') {
          fail('BZV-EVT-001', path, site.line, 1,
            `dynamic event-name construction fails closed: ${asciiSafe(site.argument)}`);
        }
      }
    }
  }
}

// ------------------------------------------------------------- COPY-004..006, RECORD
const DECLINE_CLOSED = new Set(['not now', 'no thanks', 'skip',
  'unsubscribe', 'turn off', 'dismiss', 'close', 'cancel', 'later',
  'maybe later', 'no, thanks']);
function scanCopyStructure(files, texts, manifests) {
  // A44 trust-glyph adjacency (static seed): shield/seal/award glyph
  // beside a banned or incomplete claim fails; glyph definitions,
  // registry listings and complete structured claims do not.
  for (const path of files) {
    const cls = classOf(path);
    if (cls !== 'product' && cls !== 'showcase') continue;
    if (path.endsWith('.json')) continue; // registry/data listings
    if (path.includes('foundations-icons') || path.includes('foundations-type')) continue;
    const text = texts.get(path);
    const ctx = copyContext(text);
    for (const m of text.matchAll(/['"](shield[a-z-]*|verified-seal|award|seal[a-z-]*|trust-[a-z-]+)['"]/g)) {
      const window = text.slice(Math.max(0, m.index - 320), m.index + 320);
      if (/const ICONS|ICONS\s*=|entries|registry/i.test(window.slice(0, 80))) continue;
      const banned = HARD_PHRASES.some((phrase) => normalizeCopy(window).includes(` ${phrase} `));
      const incomplete = /buyer protection|guaranteed|trusted seller|verified seller|secure checkout|warranty covered|protection by/i.test(window)
        && !ctx.claimRecord
        && !/\{guarantor\}|guarantor|limit|remedy/i.test(window);
      if (banned || incomplete) {
        aggFail('BZV-COPY-002', path, lineCol(text, m.index).line,
          'shield/seal/award glyph beside banned or incomplete claim (A44)', m[1]);
      }
    }
    // R-22 struck reference: struck only when lowest-30d governs it.
    for (const m of text.matchAll(/<s\b[^>]*>([\s\S]{0,160}?)<\/s>/g)) {
      const window = text.slice(Math.max(0, m.index - 320), m.index + m[0].length + 160);
      if (!/ref|reference|mrp|previous|was|rk\b|referenceKind/i.test(window)) continue;
      if ((/specimen|example/i.test(window) || m[1].trim() === 'was-price') && !/\$\{/.test(m[1])) continue;
      const inverse = /!==?\s*["']lowest-30d["']/.test(window.slice(0, 340));
      const gated = /===\s*["']lowest-30d["']/.test(window.slice(0, 340)) && !inverse;
      if (!gated) {
        aggFail('BZV-COPY-002', path, lineCol(text, m.index).line,
          'struck reference price not gated to lowest-30d (R-22: MRP/previous/list render unstruck with label)',
          m[0].slice(0, 70));
      }
    }
    // A72 typed numerals in authored prose (decidable subset):
    // bare percent without counts beside it, typed count claims.
    if (path === 'README.md' || cls === 'showcase') {
      let inGenerated = false;
      text.split('\n').forEach((lineText, idx) => {
        if (/generated:start/.test(lineText)) inGenerated = true;
        if (/generated:end/.test(lineText)) { inGenerated = false; return; }
        if (inGenerated) return;
        const prose = lineText.replace(/<[^>]+>/g, ' ');
        if (/\d+(?:\.\d+)?%/.test(prose)
            && !/\d+\s+(?:of|\/)\s*\d+/.test(prose)
            && !prose.includes('${')
            && /component|icon|token|coverage|pass|fail|complete/i.test(prose)) {
          aggFail('BZV-COPY-002', path, idx + 1,
            'bare percent in authored prose without generated counts beside it (A72)',
            prose.trim().slice(0, 70));
        }
        const typed = /\b(\d[\d,]*)\s+(components|icons|tokens|groups|routes|patterns|foundations)\b/.exec(prose);
        if (typed && !prose.includes('${')
            && !/44px|viewport|section|step|countsNote|"source"/i.test(prose)) {
          aggFail('BZV-COPY-002', path, idx + 1,
            'typed count claim in authored prose; counts are generated or absent (A72)',
            typed[0]);
        }
      });
    }
  }
  // COPY-004 decline closed set and pre-checked consent/add-ons.
  for (const path of files) {
    const cls = classOf(path);
    if (cls !== 'product' && cls !== 'showcase') continue;
    const text = texts.get(path);
    for (const m of text.matchAll(/<input\b[^>]*type\s*=\s*["']checkbox["'][^>]*>/g)) {
      const around = text.slice(Math.max(0, m.index - 240), m.index + 240);
      const consentScope = cls === 'product'
        || /consent|subscribe|opt-in|wrap|insurance|donation|tip|add-on/i.test(around);
      if (consentScope && /\bchecked\b/.test(m[0])) {
        aggFail('BZV-COPY-004', path, lineCol(text, m.index).line,
          'pre-checked checkbox modelled in template (consent/add-on default)',
          m[0].slice(0, 80));
      }
    }
    // A64: statically decidable default-true paid add-on / consent.
    for (const m of text.matchAll(/(?:\.checked\s*=\s*true|checked\s*:\s*true|\b(?:wrap|insurance|installation|donation|tip|addOn|addon|consent|subscribe|optIn)[A-Za-z]*(?:Selected|OptIn|Checked|Enabled)?\s*:\s*true)/gi)) {
      const around = text.slice(Math.max(0, m.index - 240), m.index + 240);
      if (/wrap|insurance|installation|donation|tip|add-?on|consent|subscribe|opt-?in/i.test(around)) {
        aggFail('BZV-COPY-004', path, lineCol(text, m.index).line,
          'pre-checked paid add-on/consent default true (A64)', m[0].slice(0, 70));
      }
    }
    for (const str of extractStrings(text)) {
      const value = str.value.trim().toLowerCase();
      if (/^(no,? i (hate|prefer|don)|i hate|i don.t want)/.test(value)) {
        aggFail('BZV-COPY-004', path, lineCol(text, str.index).line,
          'confirmshaming decline construction (A57)', str.value.slice(0, 60));
      }
    }
    // Decline-labelled catalog keys resolve only to the closed set.
    for (const m of text.matchAll(/\b(decline|noThanks|dismiss|optOut|cancelLabel|closeLabel|skipLabel|declineLabel|optOutLabel|dismissLabel)\w*\s*:\s*['"]([^'"]+)['"]/g)) {
      if (/^[a-z]+(-[a-z]+)+$/.test(m[2].trim())) continue; // attribute-name mapping
      const label = m[2].replace(/\{[^}]+\}/g, '').replace(/[:.]+\s*$/, '')
        .trim().toLowerCase();
      if (!DECLINE_CLOSED.has(label)
          && ![...DECLINE_CLOSED].some((closed) => label.startsWith(`${closed}:`)
            || label.startsWith(`${closed} `))) {
        aggFail('BZV-COPY-004', path, lineCol(text, m.index).line,
          'decline label outside the closed set', `${m[1]}="${m[2]}"`);
      }
    }
  }
  // COPY-005 strings catalog parity (R-16, seat-95 gaps): quoted
  // keys recognised; BN_REVIEWED declaration required; partial
  // Bangla tables fail; absent table passes only with
  // BN_REVIEWED=false plus labelled English fallback evidence.
  let unreviewedCatalogs = 0;
  const placeholdersOf = (value) => [...String(value).matchAll(/\{([a-zA-Z]+)\}/g)]
    .map((x) => x[1]).sort().join(',');
  const catalogEntries = (body) => {
    const entries = new Map();
    for (const m of body.matchAll(/(?:^|[{,]\s*)(?:"([^"]+)"|'([^']+)'|([A-Za-z][A-Za-z0-9_-]*))\s*:\s*(['"`])((?:(?!\4)[^\\]|\\.)*)\4/g)) {
      entries.set(m[1] || m[2] || m[3], m[5]);
    }
    return entries;
  };
  const localeTable = (region, locale) => {
    const at = region.search(new RegExp(`\\b${locale}\\s*:\\s*\\{`));
    if (at < 0) return null;
    const open = region.indexOf('{', at);
    const [, close] = braceRange(region, open);
    return catalogEntries(region.slice(open, close));
  };
  for (const path of files) {
    if (!path.startsWith('components/') || !path.endsWith('.js')) continue;
    const text = texts.get(path);
    const slug = slugOf(path);
    const reviewed = /BN_REVIEWED\s*=\s*true/.test(text);
    const unreviewed = /BN_REVIEWED\s*=\s*false/.test(text);
    if (unreviewed) unreviewedCatalogs += 1;
    const hasCatalog = /const (STRINGS|STR|BUILT|COPY|SKEYS)\b/.test(text)
      || /bz-strings:begin/.test(text);
    const hasLocale = /\blocale\b|\blang\b/.test(text);
    if ((hasCatalog || hasLocale) && !reviewed && !unreviewed) {
      aggFail('BZV-COPY-005', path, 1,
        'no BN_REVIEWED declaration; draft Bangla state undeclared', slug);
    }
    if (slug === 'skeleton-card') continue; // no strings by design
    const fallbackLabelled = /fallbackNote|bnFallback|labelBnFallback|data-fallback|lang\s*=\s*["']en["']|\.lang\s*=|setAttribute\(["']lang["']|Bangla[^"']*review[^"']*English|showing English/i.test(text);
    const checkTables = (en, bn, form) => {
      if (!en || en.size === 0) return;
      if (!bn || bn.size === 0) {
        if (reviewed) {
          aggFail('BZV-COPY-005', path, 1,
            `BN_REVIEWED=true but Bangla table absent (${form})`, slug);
        } else if (!unreviewed || !fallbackLabelled) {
          aggFail('BZV-COPY-005', path, 1,
            `absent Bangla table without BN_REVIEWED=false plus labelled English fallback (${form}, R-16)`,
            slug);
        }
        return;
      }
      const missing = [...en.keys()].filter((k) => !bn.has(k));
      const extra = [...bn.keys()].filter((k) => !en.has(k));
      if (missing.length || extra.length) {
        aggFail('BZV-COPY-005', path, 1,
          `partial Bangla table (${form}): missing=${missing.length} extra=${extra.length} of ${en.size} keys; partial tables fail in any state (R-16)`,
          [...missing.slice(0, 3), ...extra.slice(0, 3)].join(', '));
      }
      for (const [key, value] of en) {
        if (!bn.has(key)) continue;
        if (placeholdersOf(value) !== placeholdersOf(bn.get(key))) {
          aggFail('BZV-COPY-005', path, 1,
            'catalog placeholder mismatch between English and Bangla', key);
        }
        if (/consent|subscribe/i.test(key)
            && !/channel|content|frequency|withdraw|unsubscribe|stop/i.test(value)) {
          aggFail('BZV-COPY-005', path, 1,
            'consent template without channel/content/frequency/withdrawal placeholders',
            key);
        }
      }
    };
    const begin = text.indexOf('bz-strings:begin');
    const endAt = text.indexOf('bz-strings:end');
    if (begin >= 0 && endAt > begin) {
      const region = text.slice(begin, endAt);
      if (/const SKEYS\s*=\s*"/.test(region)) {
        // Pipe form: parallel SKEYS/SEN/SBN arrays.
        const pipe = (name) => {
          const m = new RegExp(`const ${name}\\s*=\\s*"([^"]*)"\\.split`).exec(region);
          return m ? m[1].split('|') : null;
        };
        const keys = pipe('SKEYS'); const sen = pipe('SEN'); const sbn = pipe('SBN');
        if (!keys || !sen || sen.length !== keys.length) {
          aggFail('BZV-COPY-005', path, 1,
            'pipe catalog SKEYS/SEN lengths disagree; parity undecidable', slug);
        } else if (!sbn || sbn.length === 0) {
          checkTables(new Map(keys.map((k, i) => [k, sen[i]])), null, 'pipe');
        } else if (sbn.length !== keys.length) {
          aggFail('BZV-COPY-005', path, 1,
            `partial Bangla pipe table: SBN=${sbn.length} of ${keys.length} keys (R-16)`, slug);
        } else {
          checkTables(new Map(keys.map((k, i) => [k, sen[i]])),
            new Map(keys.map((k, i) => [k, sbn[i]])), 'pipe');
        }
        continue;
      }
      const en = localeTable(region, 'en');
      const bn = localeTable(region, 'bn');
      if (en) { checkTables(en, bn, 'STRINGS'); continue; }
      // Flat English catalog (STR/BUILT/composed COPY): absent-table
      // rule applies; composed forms have no key denominator, so
      // only the declaration + fallback label are decidable here.
      const flat = /const (STR|BUILT)\s*=\s*\{/.exec(region);
      if (flat) {
        const open = region.indexOf('{', flat.index);
        const [, close] = braceRange(region, open);
        checkTables(catalogEntries(region.slice(open, close)), null, flat[1]);
      } else if (!reviewed && unreviewed && !fallbackLabelled) {
        aggFail('BZV-COPY-005', path, 1,
          'composed catalog without labelled English fallback (R-16)', slug);
      }
      continue;
    }
    if (/const STRINGS\s*=/.test(text)) {
      aggFail('BZV-COPY-005', path, 1,
        'strings catalog without bz-strings markers; parity undecidable', slug);
    } else if (hasCatalog && !reviewed && unreviewed && !fallbackLabelled) {
      aggFail('BZV-COPY-005', path, 1,
        'catalog outside markers without labelled English fallback (R-16)', slug);
    }
  }
  counts.unreviewedCatalogs = unreviewedCatalogs;
  // COPY-006 demo-data honesty shape and exact arithmetic.
  const demoPath = 'showcase/data/demo.json';
  let demo = null;
  try { demo = JSON.parse(texts.get(demoPath) || 'null'); } catch { /* META-006 */ }
  if (!demo) {
    fail('BZV-COPY-006', demoPath, 1, 1, 'demo data missing or unreadable; fails closed');
  } else {
    if (!/fictional/i.test(demo.disclosure?.full || '')
        || !/fictional/i.test(demo.meta?.world || '')) {
      fail('BZV-COPY-006', demoPath, 1, 1,
        'demo data not labelled fictional in disclosure and world name');
    }
    if (!demo.meta?.demoNow || Number.isNaN(Date.parse(demo.meta.demoNow))) {
      fail('BZV-COPY-006', demoPath, 1, 1, 'no fixed disclosed demo-now instant');
    }
    const walkDemo = (node, trail) => {
      if (Array.isArray(node)) {
        node.forEach((item, i) => walkDemo(item, `${trail}[${i}]`));
      } else if (node && typeof node === 'object') {
        for (const [key, value] of Object.entries(node)) {
          if (/Poisha$/.test(key) && value !== null
              && !(Number.isInteger(value)
                || (Array.isArray(value) && value.every((n) => Number.isInteger(n))))) {
            aggFail('BZV-COPY-006', demoPath, 1,
              'money field is not integer poisha', `${trail}.${key}=${value}`);
          }
          if (/^(downloads|stars|testimonials|subscriberCount)$/i.test(key)) {
            aggFail('BZV-COPY-006', demoPath, 1,
              'download/star/testimonial/subscriber number in demo data',
              `${trail}.${key}`);
          }
          walkDemo(value, `${trail}.${key}`);
        }
      } else if (typeof node === 'string') {
        if (/coming soon/i.test(node)) {
          aggFail('BZV-COPY-006', demoPath, 1,
            'coming-soon pattern in demo data', trail);
        }
        for (const url of node.matchAll(/https?:\/\/[^\s"']+/g)) {
          if (!EXAMPLE_HOST.test(url[0]) && !URL_ALLOW.some((re) => re.test(url[0]))) {
            aggFail('BZV-COPY-006', demoPath, 1,
              'demo URL outside reserved example domains', url[0].slice(0, 70));
          }
        }
      }
    };
    walkDemo(demo, 'demo');
    for (const product of demo.products || []) {
      const counts5 = product.rating?.counts;
      if (counts5 && Object.keys(counts5).sort().join(',') !== '1,2,3,4,5') {
        aggFail('BZV-COPY-006', demoPath, 1,
          'rating distribution is not a five-count shape', product.id);
      }
    }
    const cart = demo.cart || {};
    const lineSum = (cart.lines || []).reduce((sum, line) => {
      if (line.unitPoisha * line.quantity !== line.lineTotalPoisha) {
        aggFail('BZV-COPY-006', demoPath, 1,
          'cart line arithmetic does not recompute',
          `${line.productId} ${line.unitPoisha}x${line.quantity} != ${line.lineTotalPoisha}`);
      }
      return sum + line.lineTotalPoisha;
    }, 0);
    if (lineSum !== cart.merchandisePoisha) {
      fail('BZV-COPY-006', demoPath, 1, 1,
        `cart merchandise ${cart.merchandisePoisha} != line sum ${lineSum}`);
    }
    const payable = cart.merchandisePoisha - cart.discountPoisha + cart.deliveryPoisha;
    if (payable !== cart.payablePoisha) {
      fail('BZV-COPY-006', demoPath, 1, 1,
        `cart payable ${cart.payablePoisha} != merchandise-discount+delivery ${payable}`);
    }
    const parcelDelivery = (cart.parcels || [])
      .reduce((sum, parcel) => sum + parcel.deliveryPoisha, 0);
    if (parcelDelivery !== cart.deliveryPoisha) {
      fail('BZV-COPY-006', demoPath, 1, 1,
        `parcel delivery sum ${parcelDelivery} != cart delivery ${cart.deliveryPoisha}`);
    }
    const allocation = (cart.parcels || [])
      .reduce((sum, parcel) => sum + (parcel.voucherAllocationPoisha || 0), 0);
    if (allocation !== cart.discountPoisha) {
      fail('BZV-COPY-006', demoPath, 1, 1,
        `voucher allocation sum ${allocation} != discount ${cart.discountPoisha}`);
    }
    const free = cart.freeDelivery;
    if (free && free.qualifyingPoisha + free.remainingPoisha !== free.thresholdPoisha) {
      fail('BZV-COPY-006', demoPath, 1, 1,
        'free-delivery qualifying plus remaining does not equal the threshold');
    }
    for (const variant of cart.paymentVariants || []) {
      if (variant.paidNowPoisha + variant.dueOnDeliveryPoisha !== cart.payablePoisha) {
        aggFail('BZV-COPY-006', demoPath, 1,
          'payment variant split does not sum to payable', variant.id);
      }
    }
  }
  scanCopyRecords(texts, manifests, demo);
}
// BZV-COPY-RECORD: conditional honesty constructions judged against
// the structured record they live in (audit A01-A80 conditional
// rows). A claim passes only when its qualifying fields are present
// in the same record; otherwise it is a named failure.
const RECORD_RULES = [
  [/free (delivery|returns)/, ['reason', 'threshold', 'minimum', 'basis', 'scope'],
    'free delivery/returns without reason/threshold field in same record (A39)'],
  [/up to \d+\s*%|up to .* off/, ['eligible', 'atMax', 'eligibleCount', 'atMaxCount', 'cap'],
    'up-to claim without eligible/at-max count fields (A25)'],
  [/lowest price|cheapest|price match/, ['comparator', 'scope', 'date', 'asOf', 'basis', 'referenceKind'],
    'lowest/cheapest/price-match without comparator, scope, date fields (A31)'],
  [/cashback/, ['credit', 'destination', 'timing', 'window', 'notDeducted', 'expiry'],
    'cashback without credit timing/destination/not-deducted fields (A45)'],
  [/verified (seller|shop|buyer|merchant)/, ['tier', 'scope', 'verification', 'verifiedAt'],
    'verified beside seller/shop/buyer without tier and scope fields (A36)'],
  [/exclusive (offer|deal|price)/, ['eligibility', 'scope', 'eligible'],
    'exclusive claim without eligibility scope field (A51)'],
  [/(members only|app only) price/, ['eligibility', 'basis', 'scope'],
    'members/app-only price without eligibility and basis fields (A52)'],
  [/first order/, ['eligibility', 'firstOrder', 'scope'],
    'first-order benefit without eligibility field (A53)'],
  [/bank offer/, ['funder', 'paymentMethod', 'method', 'bank'],
    'bank/payment-method benefit without funder and method fields (A54)'],
  [/no minimum spend|no cap|unlimited/, ['minimumState', 'capState', 'noneState', 'explicitNone', 'reason'],
    'no-minimum/no-cap/unlimited without explicit none-state fields (A55)'],
  [/stackable|combine offers|additional discount|extra \d+\s*% off/,
    ['stacking', 'stackingState'],
    'stacking claim without stacking-state field (A33/A56)'],
  [/warranty|guarantee/, ['guarantor', 'window', 'remedy', 'limit'],
    'warranty/guarantee headline without guarantor, window, remedy fields (A38)'],
  [/money back guarantee|money-back guarantee/,
    ['guarantor', 'window', 'condition', 'cost', 'remedy'],
    'money-back guarantee without the five-fact fields (A09)'],
  [/instant refund/, ['settlement', 'sameInstant', 'clock'],
    'instant refund without same-instant settlement field (A09)'],
  [/refund in progress/, ['clock', 'stage', 'date', 'state'],
    'refund in progress without clock-state field (A09)'],
  [/processing/, ['stage', 'date', 'state', 'status'],
    'processing as status word without stage and date fields (A09)'],
  [/reserved for you/, ['hold', 'holdExpiresAt', 'expiresAt'],
    'reserved-for-you without hold record fields (A01)'],
  [/limited stock|subject to availability/, ['stock', 'stockCount', 'count', 'exactCount'],
    'limited-stock/availability scarcity without exact stock fields (A03/A21)'],
  [/expires soon/, ['expiresAt', 'expiry', 'validUntil', 'endsAt'],
    'expires soon without absolute expiry field (A12)'],
  [/trending|popular/, ['source', 'updatedAt', 'asOf', 'window'],
    'trending/popular heading without source and updated-at fields (A18)'],
  [/join \d+|\d+ subscribers/, ['asOf', 'countAsOf', 'updatedAt'],
    'subscriber/user count without as-of field (A60)'],
  [/we never (share|sell)|your data is safe/, ['fact', 'policyHref', 'policy'],
    'privacy absolute without structured fact and policy fields (A61)'],
  [/you save|save \d/, ['basis', 'referenceKind', 'lowest30d', 'reference'],
    'save amount without lowest-30d basis field (A28)'],
  [/emi from|per month|\/month/, ['totalPayable', 'extraCost', 'total', 'months'],
    'EMI/monthly copy without total-payable and extra-cost fields (A29)'],
  [/starting at|from \d/, ['basis', 'rangeBasis', 'fromBasis'],
    'from/starting-at price without basis field (A30)'],
  [/price drop|sale ends/, ['previous', 'previousPoisha', 'date', 'endsAt', 'referenceKind'],
    'price-drop/sale-ends without previous price and date fields (A32)'],
  [/voucher applied|coupon applied/, ['saving', 'savingPoisha', 'discountPoisha', 'realised'],
    'voucher/coupon applied without realised saving field (A47)'],
  [/use code/, ['cap', 'minimum', 'minimumSpendPoisha', 'expiresAt', 'expiry'],
    'code copy without cap/minimum/expiry fields (A48)'],
  [/\bwin\b|you won|prize/, ['terms', 'prizeTerms', 'eligibility', 'endsAt'],
    'win/prize copy without structured prize terms (A50)'],
  [/delivery in \d+ days|same day delivery|next day delivery/,
    ['etaFrom', 'etaTo', 'date', 'cutoff', 'cutoffAt'],
    'delivery-duration claim without absolute date and cutoff fields (A40)'],
  [/buyer protection|purchase protection|order protection/,
    ['limit', 'limitPoisha', 'guarantor', 'remedy'],
    'protection heading without limit field (A43)'],
  [/\d+(\.\d+)? out of 5|\d+(\.\d+)? stars/, ['count', 'rating', 'scope', 'counts'],
    'rating average copy without count and scope fields (A35)'],
  [/refunded in \d+ days|try again in \d+ minutes|we will email you shortly/,
    ['clock', 'trigger', 'channel', 'date'],
    'invented-clock copy without clock, trigger, channel fields (A07)'],
];
function scanCopyRecords(texts, manifests, demo) {
  const checkRecord = (record, path, trail) => {
    const keys = Object.keys(record);
    const hasField = (fields) => fields.some((field) => keys.some(
      (key) => key.toLowerCase().includes(field.toLowerCase())));
    for (const [key, value] of Object.entries(record)) {
      if (value === true
          && /(wrap|insurance|installation|donation|tip|addOn|consent|subscribe)/i.test(key)
          && /(Selected|Checked|Enabled|Default|OptIn)$/.test(key)) {
        aggFail('BZV-COPY-004', path, 1,
          'pre-checked paid add-on/consent default true in fixture record (A64)',
          `${trail}.${key}`);
      }
      if (typeof value !== 'string') continue;
      if (/^(id|captionKey|kind|role|state|type|key|slug|scenarioId)$/.test(key)) continue;
      const norm = normalizeCopy(value);
      for (const [pattern, fields, label] of RECORD_RULES) {
        if (pattern.test(norm) && !hasField(fields)) {
          aggFail('BZV-COPY-RECORD', path, 1, label,
            `${trail}.${key}: ${value.slice(0, 60)}`);
        }
      }
      // A41/A42 exempt name/policy fields carry no claim payload.
      if (/^(policyLabel|shopName|legalName|sellerName|name)$/.test(key)
          && (/%|\d+\s*(taka|poisha)/i.test(value)
            || /\b(guaranteed|assured|protected|trusted|verified)\b/i.test(value))) {
        aggFail('BZV-COPY-RECORD', path, 1,
          'percent/money pattern or claim verb inside an exempt name/policy field (A41/A42)',
          `${trail}.${key}: ${value.slice(0, 60)}`);
      }
      // A26 heading/title fields carry no percent or money pattern.
      if (/^(heading|title)$/i.test(key)
          && (/\d+\s*%/.test(value) || /\b\d{3,}\s*(taka|poisha)\b/i.test(value))) {
        aggFail('BZV-COPY-RECORD', path, 1,
          'percent or money pattern inside a heading/title field (A26)',
          `${trail}.${key}: ${value.slice(0, 60)}`);
      }
      // A34 compact money forms in price/saving/total contexts.
      if (/price|saving|total/i.test(key) && /\b\d+(\.\d+)?k\b/i.test(value)) {
        aggFail('BZV-COPY-RECORD', path, 1,
          'compact money form in a price/saving/total field (A34)',
          `${trail}.${key}: ${value.slice(0, 60)}`);
      }
    }
  };
  const walk = (node, path, trail) => {
    if (Array.isArray(node)) {
      node.forEach((item, i) => walk(item, path, `${trail}[${i}]`));
    } else if (node && typeof node === 'object') {
      checkRecord(node, path, trail);
      for (const [key, value] of Object.entries(node)) {
        walk(value, path, `${trail}.${key}`);
      }
    }
  };
  if (demo) walk(demo, 'showcase/data/demo.json', 'demo');
  for (const [slug, manifest] of manifests) {
    walk(manifest.example || {}, `manifest/components/${slug}.json`, 'example');
  }
}

// ------------------------------------------------------------------ META
function scanMeta(files, texts) {
  const suppression = new RegExp(
    ['validator' + '-ignore', 'eslint' + '-disable', 'stylelint' + '-disable',
     'bz' + '-allow', 'prettier' + '-ignore'].join('|'));
  for (const path of files) {
    const text = texts.get(path);
    if (!text) continue;
    const m = suppression.exec(text);
    if (m && path !== 'tools/validate.mjs' && classOf(path) !== 'docs-design') {
      const { line, col } = lineCol(text, m.index);
      fail('BZV-META-003', path, line, col,
        'inline suppression comment banned; exemptions live in reviewed allowlist data');
    }
  }
  // Validator import discipline (META-005): node: builtins except
  // network modules, plus the seat 58/59 tool modules.
  const self = texts.get('tools/validate.mjs') || '';
  for (const m of self.matchAll(/^\s*import\s+(?:[^'"]+\s+from\s+)?(['"])([^'"]+)\1/gm)) {
    const spec = m[2];
    if (spec.startsWith('node:')) {
      if (['node:http', 'node:https', 'node:net', 'node:dns'].includes(spec)) {
        fail('BZV-META-005', 'tools/validate.mjs', 1, 1, `network import ${spec} banned in validator`);
      }
    } else {
      fail('BZV-META-005', 'tools/validate.mjs', 1, 1, `non-builtin static import "${spec}" in validator`);
    }
  }
  // Binary / generated-artifact gates (EXT-009/010).
  const binaryExt = /\.(png|jpe?g|gif|webp|ico|woff2?|ttf|otf|zip|tar|gz|pdf|mp4|webm)$/i;
  for (const path of files) {
    if (binaryExt.test(path)) {
      fail('BZV-EXT-009', path, 1, 1,
        'tracked binary not on exact-path allowlist; rendered frames travel as CI artifacts');
    }
    if (/(^|\/)(screenshots?|contact-sheet|validator-report)/i.test(path)) {
      fail('BZV-EXT-010', path, 1, 1, 'generated artifact committed; artifacts are CI uploads');
    }
  }
}
// ------------------------------------------------------------------ main
async function main() {
  const vectors = selfTest();
  await loadIconTool();
  await loadEventTool();
  await loadManifestTool();
  const tokenToolRan = await loadTokenTool();
  const files = walk('');
  const texts = new Map();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  for (const path of files) {
    const cls = classOf(path);
    counts.filesScanned += 1;
    counts.byClass[cls] = (counts.byClass[cls] || 0) + 1;
    // Filename scan (EMO-009), reported escaped.
    for (const hit of scanEmojiText(path, cls)) {
      fail('BZV-EMO-009', asciiSafe(path), 1, 1,
        `filename contains ${cpName(hit.cp)}`);
    }
    const bytes = readFileSync(join(root, path));
    let text;
    try {
      text = decoder.decode(bytes);
    } catch {
      fail('BZV-EMO-008', path, 1, 1, 'invalid UTF-8; undecodable file is a violation, never skipped');
      continue;
    }
    if (text.charCodeAt(0) === 0xFEFF
        && ['product', 'showcase', 'tools'].includes(cls)) {
      fail('BZV-EMO-008', path, 1, 1, 'BOM at file start banned in this class');
      text = text.slice(1);
    }
    texts.set(path, text);
  }
  const componentFiles = files
    .filter((p) => p.startsWith('components/') && p.endsWith('.js'))
    .map((p) => p.slice('components/'.length)).sort();
  for (const path of files) {
    const text = texts.get(path);
    if (text === undefined) continue;
    const cls = classOf(path);
    scanEmojiLayered(text, path, cls);
    scanSoleContent(text, path, cls);
    scanExternal(text, path, cls);
    // COPY scope: rendered/authored copy. Generated search index and
    // registry data (icons/tokens) are not copy surfaces.
    if (!path.startsWith('manifest/')
        && !['showcase/data/search-index.json', 'showcase/data/icons.json',
          'showcase/data/tokens.json'].includes(path)) {
      scanCopyFile(text, path, cls);
    }
    if (cls === 'product') scanComponent(text, path, path.slice('components/'.length));
    if (cls === 'showcase') scanShowcaseModule(text, path);
  }
  scanIcons(files, texts);
  if (!tokenToolRan) scanTokens(files, texts);
  else scanTokens(files, texts); // internal checks still run beside seat 59 tool
  flushCopy();
  const manifests = loadManifests(texts);
  scanLayoutMotionA11y(files, texts, manifests);
  scanInlineSvgBypass(files, texts);
  scanTokenContextAndPurity(files, texts);
  scanPatterns(files, texts);
  const range = resolveRange();
  scanCommitMessages(range);
  scanPatternProtocol(range, files, texts);
  scanDelegatedBrowserEvidence(texts);
  scanApiEvt(files, texts, manifests, componentFiles);
  scanCopyStructure(files, texts, manifests);
  flushAgg();
  scanCoverage(componentFiles, texts);
  scanMeta(files, texts);
  // Allowlist staleness (META-002) after all scans.
  for (const entry of ALLOWLIST) {
    if (entry.hits === 0) {
      fail('BZV-META-002', 'tools/validate.mjs', 1, 1,
        `stale allowlist entry "${entry.id}" (${entry.rule}, ${entry.path}) matches nothing current`);
    }
  }
  report(vectors);
}
function report(vectors) {
  violations.sort((a, b) => a.rule.localeCompare(b.rule)
    || a.path.localeCompare(b.path) || a.line - b.line || a.col - b.col);
  const lines = [];
  lines.push(`BazaarUI validator -- node ${process.versions.node} unicode ${process.versions.unicode} icu ${process.versions.icu}`);
  lines.push(`self-test vectors: ${vectors.passed}/${vectors.total} pass`);
  lines.push(`rules: ${IMPLEMENTED.length} implemented, ${DELEGATED.length} delegated, ${NOT_RUN.length} not-run; allowlist entries: ${ALLOWLIST.length} (${ALLOWLIST.filter((a) => a.hits === 0).length} stale)`);
  lines.push(`icon drift source: ${counts.iconTool}; token drift source: ${counts.tokenTool}; event source: ${counts.eventTool || 'not loaded'}`);
  lines.push('');
  const byFamily = new Map();
  for (const v of violations) {
    const family = v.rule.split('-')[1];
    if (!byFamily.has(family)) byFamily.set(family, []);
    byFamily.get(family).push(v);
  }
  const PRINT_CAP = 200;
  const FAMILY_CAP = 30;
  let printed = 0;
  for (const [family, list] of [...byFamily.entries()].sort()) {
    lines.push(`FAIL ${family} (${list.length})`);
    let familyPrinted = 0;
    for (const v of list) {
      if (printed < PRINT_CAP && familyPrinted < FAMILY_CAP) {
        lines.push(`FAIL ${v.rule} ${asciiSafe(v.path)}:${v.line}:${v.col} ${asciiSafe(v.message)}`);
        printed += 1; familyPrinted += 1;
      }
    }
    if (list.length > familyPrinted) {
      lines.push(`... ${list.length - familyPrinted} more ${family} violations not printed (use --json for the full list)`);
    }
  }
  if (NOT_RUN.length) {
    lines.push('');
    lines.push(`NOT-RUN (${NOT_RUN.length}) -- NOT-RUN fails the gate (BZV-META-004)`);
    for (const [rule, reason] of NOT_RUN) lines.push(`NOT-RUN ${rule} ${reason}`);
  }
  lines.push('');
  lines.push(`DELEGATED (${DELEGATED.length}) -- required CI job evidence `
    + `verified statically (R-29), delegated-ok=${closing.delegatedOk}; `
    + 'the workflow still fails if that job fails');
  for (const [rule, evidence] of DELEGATED) {
    lines.push(`DELEGATED ${rule} -> ${evidence}`);
  }
  lines.push('');
  lines.push('sizes (gzip level 9, cap = measured + 15% + 1024, R-01):');
  for (const row of [...sizeRows].sort((a, b) => b.gz - a.gz)) {
    lines.push(`  ${row.slug} raw=${row.raw} gzip=${row.gz} cap=${row.cap === null ? 'UNRATIFIED' : row.cap} headroom=${row.cap === null ? 'n/a' : row.cap - row.gz}`);
  }
  lines.push('');
  lines.push('summary');
  lines.push(`  files scanned: ${counts.filesScanned} (${Object.entries(counts.byClass).map(([k, v]) => `${k} ${v}`).join(', ')})`);
  lines.push(`  emoji: hits ${counts.emojiHits}, vectors ${vectors.passed}/${vectors.total}`);
  lines.push(`  external: allowlisted navigation URLs ${counts.allowlistedUrls}`);
  lines.push(`  icons: manifest entries ${counts.iconsManifest}, embedded copies ${counts.iconsEmbedded}, drift ${counts.iconDrift}`);
  lines.push(`  tokens: semantic colour ${counts.tokensSemantic}/52, contrast pairs computed ${counts.contrastPairs}, min text ${counts.contrastMinText === null ? 'n/a' : counts.contrastMinText.toFixed(2)}, min non-text ${counts.contrastMinNonText === null ? 'n/a' : counts.contrastMinNonText.toFixed(2)}`);
  lines.push(`  copy: strings scanned ${counts.stringsScanned}, hard hits ${counts.copyHard}, review uncovered ${counts.copyReview}, exempted banned-list strings ${counts.copyExempted}, Bangla banned entries ${counts.banglaBannedEntries} (drafted, unreviewed)`);
  lines.push(`  coverage: components ${counts.components}, registry ${counts.registry}, manifest ${counts.manifest}`);
  lines.push(`  sizes: library total gzip ${counts.libraryGzip}`);
  lines.push(`  patterns: overlay consumers ${counts['pattern_pattern-overlay'] || 0}, numerals consumers ${counts['pattern_pattern-numerals'] || 0}, strings consumers ${counts['pattern_pattern-strings'] || 0}, banned-copy blocks ${counts.pattern_banned_copy || 0}`);
  lines.push(`  strings catalogs unreviewed (BN_REVIEWED=false): ${counts.unreviewedCatalogs || 0}`);
  lines.push(`  closing evidence (R-29): range ${closing.rangeLabel} source=${closing.rangeSource}, commits scanned ${closing.commitsScanned}, commit emoji hits ${closing.commitEmojiHits}`);
  lines.push(`  pattern protocol: canonical changed [${closing.canonicalChanged.join(', ') || 'none'}], consumers touched ${closing.consumersTouched} of ${closing.consumersInventoried} inventoried, touched files ${closing.touchedFiles}`);
  lines.push('  browser handoff: DELEGATED to ci.yml browser-check job (needs validate, unconditional; rendered scan, requests, overflow, standalone fixtures, focus and reader behaviour)');
  lines.push('  static checks do not prove rendering, layout, focus, or design quality');
  const failed = violations.length > 0 || NOT_RUN.length > 0;
  lines.push(`  elapsed: ${Date.now() - started}ms`);
  lines.push(`result: ${failed ? 'FAIL' : 'PASS'} (${violations.length} violations, ${DELEGATED.length} delegated, ${NOT_RUN.length} not-run) exit ${failed ? 1 : 0}`);
  const text = `${lines.join('\n')}\n`;
  // Report self-scan (META-001): pure ASCII or tool error.
  if (/[^\x20-\x7E\n]/.test(text)) {
    console.error('FAIL BZV-META-001 validator report is not pure ASCII; tool error');
    process.exit(2);
  }
  const jsonIndex = process.argv.indexOf('--json');
  if (jsonIndex >= 0 && process.argv[jsonIndex + 1]) {
    writeFileSync(join(root, process.argv[jsonIndex + 1]), `${JSON.stringify({
      schemaVersion: 1,
      rulesImplemented: IMPLEMENTED,
      notRun: NOT_RUN.map(([rule, reason]) => ({ rule, reason })),
      delegated: DELEGATED.map(([rule, evidence]) => ({ rule, evidence })),
      closingEvidence: closing,
      violations, counts, sizes: sizeRows,
      allowlist: ALLOWLIST.map(({ hits, ...rest }) => ({ ...rest, hits })),
    }, null, 2)}\n`);
  }
  process.stdout.write(text);
  process.exit(failed ? 1 : 0);
}
main().catch((error) => {
  console.error(`FAIL validator tool error: ${asciiSafe(error.stack || error.message)}`);
  process.exit(2);
});
