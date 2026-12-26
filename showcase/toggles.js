/**
 * BazaarUI showcase global toggles (applier seat 44).
 *
 * Owns the five independent preference axes -- theme, language,
 * numerals, direction (RTL test), motion -- their resolution,
 * persistence, URL override, panel rendering, RTL test strip,
 * mount-point stamping, announcements, and Bangla coverage counting.
 * The shell seat owns placement (header button, popover/sheet
 * geometry, focus trap); page seats own their copy. This module
 * never remounts a route view: a flip patches attributes and text
 * in place, preserving focus, scroll, and demo state.
 *
 * Binding specs: docs/redesign/design/showcase-global-toggles.md,
 * system-route-manifests.md (closed query registry, aliases),
 * showcase-shell-ia.md section 6, audits (zero reviewed Bangla:
 * unreviewed Bangla never renders, counts as untranslated, and
 * supports no Bangla-support claim; RTL is a labelled test mode).
 *
 * ----------------------------------------------------------------
 * SHELL CONTRACT
 * ----------------------------------------------------------------
 * 1. Pre-paint (no flash of wrong state). Inline PRE_PAINT_SCRIPT
 *    verbatim in a classic <script> in <head>, after the shell
 *    stylesheet and before any body markup:
 *
 *      import { PRE_PAINT_SCRIPT } from './toggles.js'; // build time
 *      // index.html: <script>/* PRE_PAINT_SCRIPT contents *\/</script>
 *
 *    It is self-contained (no imports, no external reference),
 *    reads the hash query and the five localStorage keys (guarded),
 *    resolves URL > persisted > OS > default, stamps <html> with
 *    lang, dir, data-bz-theme, data-bz-theme-resolved,
 *    data-bz-numerals, data-bz-motion, color-scheme and
 *    data-bz-preferences-stamped="1", and best-effort updates the
 *    theme-color meta from the computed --bz-bg token. It writes
 *    nothing: no storage write, no hash rewrite, and it never
 *    throws. The shell must not load it with src= (that would
 *    paint first) and must not add a second copy.
 *
 * 2. Boot. After the shell DOM exists:
 *
 *      import { createPreferenceController } from './toggles.js';
 *      const prefs = createPreferenceController({
 *        liveRegion,            // shell's one polite live region
 *        getCoverage,           // optional: route string entries
 *        onChange(state, change) { ... } // optional
 *      });
 *      prefs.renderPanel(panelElement, { onClose });
 *      prefs.renderRtlStrip(stripSlotElement); // below header
 *
 *    Boot adopts the pre-paint stamp, strips unknown/invalid/
 *    duplicate query keys by history replacement (closed registry
 *    below), and listens for hashchange, cross-tab storage events,
 *    and OS signal changes. Call prefs.destroy() to detach.
 *
 * 3. Mount points. Every hosted component host element (and stage
 *    container hosting plain markup) carries data-bz-mount. Pages
 *    stamp a mount before connecting it:
 *
 *      prefs.stampMount(hostElement);
 *
 *    Flips re-stamp every [data-bz-mount] in the document in the
 *    same patch as the root. Stamp contract per axis:
 *      theme    = resolved scheme, "light" | "dark" (never system)
 *      lang     = "en" | "bn"; locale = same value
 *      numerals = "latn" | "beng" when explicit; attribute removed
 *                 under Default so component defaults apply
 *      dir      = "ltr" | "rtl"
 *      motion   = "reduce" under Reduce, "auto" under System
 *    Foundations specimens that demonstrate an axis side by side
 *    opt out per axis with data-bz-mount-exempt="theme numerals".
 *
 * 4. Routing helpers. The shell router calls, on every hash:
 *      resolveRouteAlias(hash, { shippedSlugs, proposedSlugs })
 *        -> { target, kind } | null   (apply by history replace)
 *      sanitizeHash(hash) -> { hash, stripped, malformed }
 *    routes.json is the route table; this module carries the
 *    closed query-key registry the sanitiser enforces. Keep the
 *    two in sync: a key not in the registry is stripped.
 *
 * 5. Titles. After setting a route title the shell applies
 *    prefs.applyTitleSuffix(title) so RTL carries the test-mode
 *    suffix. Language rendering of titles is the shell's catalog;
 *    unreviewed Bangla titles fall back to English (see below).
 *
 * ----------------------------------------------------------------
 * RESOLUTION LAW (all five axes, identical shape)
 * ----------------------------------------------------------------
 * Precedence: URL hash query > persisted localStorage > OS signal
 * (theme and motion only) > default. A URL parameter never writes
 * storage by itself; only an explicit toggle activation persists,
 * so sharing a link never rewrites the recipient's preferences.
 * Language and direction have no OS level: navigator.language is
 * deliberately unread; a first visit is English LTR.
 *
 *   axis     options (chosen)        URL key   default  storage key
 *   theme    system|light|dark       theme     system   bazaar-ui-theme
 *   lang     en|bn                   lang      en       bazaar-ui-lang
 *   numerals default|latn|beng       numerals  default  bazaar-ui-numerals
 *   dir      ltr|rtl                 dir       ltr      bazaar-ui-dir
 *   motion   system|reduce           motion    system   bazaar-ui-motion
 *
 * Numerals Default is absence in both URL and storage. A toggle
 * write puts the parameter in the hash iff the chosen value
 * differs from the axis default (history replacement, route-local
 * pairs preserved byte-for-byte, toggle pairs last in the fixed
 * order theme, lang, numerals, dir, motion).
 *
 * Motion can only add reduction: there is no Full option and
 * motion=full is invalid and stripped. RTL is a readiness test,
 * labelled in the panel, the mode strip, and the title suffix;
 * no copy claims Arabic or Urdu support. Bangla: every Bangla
 * string in this file is draft and unreviewed (bnReview field);
 * while unreviewed it never renders -- English renders instead,
 * marked, and counted by countBanglaCoverage(). The own-script
 * language name and Bengali digit examples are identifiers and
 * always show. No surface here claims Bangla support.
 *
 * Zero emoji; icons are the custom inline SVG paths below (check,
 * close, info-circle, sliders). No external resources, no cookies, no
 * analytics, no network request is caused by any toggle.
 */

/* ================================================================
 * Axes and closed value sets
 * ================================================================ */

export const AXIS_ORDER = Object.freeze(['theme', 'lang', 'numerals', 'dir', 'motion']);

export const AXES = Object.freeze({
  theme: Object.freeze({
    axis: 'theme', urlKey: 'theme', storageKey: 'bazaar-ui-theme',
    options: Object.freeze(['system', 'light', 'dark']),
    urlValues: Object.freeze(['system', 'light', 'dark']),
    defaultChosen: 'system', osSignal: 'prefers-color-scheme',
  }),
  lang: Object.freeze({
    axis: 'lang', urlKey: 'lang', storageKey: 'bazaar-ui-lang',
    options: Object.freeze(['en', 'bn']),
    urlValues: Object.freeze(['en', 'bn']),
    defaultChosen: 'en', osSignal: null,
  }),
  numerals: Object.freeze({
    axis: 'numerals', urlKey: 'numerals', storageKey: 'bazaar-ui-numerals',
    options: Object.freeze(['default', 'latn', 'beng']),
    // Default is represented by absence in URL and storage alike.
    urlValues: Object.freeze(['latn', 'beng']),
    defaultChosen: 'default', osSignal: null,
  }),
  dir: Object.freeze({
    axis: 'dir', urlKey: 'dir', storageKey: 'bazaar-ui-dir',
    options: Object.freeze(['ltr', 'rtl']),
    urlValues: Object.freeze(['ltr', 'rtl']),
    defaultChosen: 'ltr', osSignal: null,
  }),
  motion: Object.freeze({
    axis: 'motion', urlKey: 'motion', storageKey: 'bazaar-ui-motion',
    options: Object.freeze(['system', 'reduce']),
    urlValues: Object.freeze(['system', 'reduce']),
    defaultChosen: 'system', osSignal: 'prefers-reduced-motion',
  }),
});

export const GLOBAL_QUERY_KEYS = Object.freeze(AXIS_ORDER.map((a) => AXES[a].urlKey));

/* ================================================================
 * Closed query-key registry (system-route-manifests.md section 4)
 * Route-local keys are valid only on their route. A key outside
 * the registry for the current path is stripped; refused keys are
 * named so a link carrying one is repaired, never honoured.
 * values: closed enumeration, "free" (free text), or "manifest"
 * (validated by the owning page against its manifest; unknown
 * preset/scenario/detail values render a default plus caption on
 * the page, so the sanitiser keeps them).
 * ================================================================ */

const qk = (key, values, write = 'replace') => Object.freeze({ key, values, write });

export const QUERY_REGISTRY = Object.freeze({
  global: Object.freeze(AXIS_ORDER.map((a) => qk(AXES[a].urlKey, AXES[a].urlValues))),
  refused: Object.freeze([
    'density', 'variant', 'state', 'family', 'surface', 'grey', 'test', 'page',
  ]),
  stageSlugs: Object.freeze({
    compact: 320, phone: 390, tablet: 768, desktop: 1024, full: null,
  }),
  iconsNsValues: Object.freeze([
    'core-nav', 'core-actions', 'status', 'media', 'category',
    'payment', 'trust', 'empty', 'product', 'promo',
  ]),
  groups: Object.freeze([
    'navigation', 'discovery', 'product', 'cart', 'checkout',
    'forms', 'orders', 'feedback', 'trust', 'seller',
  ]),
});

const DETAIL_SECTIONS = ['playground', 'code', 'states', 'api', 'accessibility', 'guidance', 'related'];
const PATTERN_SECTIONS = ['demo', 'composition', 'scenarios', 'guidance', 'code', 'accessibility'];
// Concrete slug sets mirror routes.json so local keys on an unknown
// slug strip like any unknown route (global keys only). Shipping a
// component adds its slug here and its row in routes.json together.
const SHIPPED_SLUGS = new Set(('address-form breadcrumb-trail cart-drawer cart-line-item '
  + 'category-menu category-rail checkout-section coupon-box delivery-options empty-state '
  + 'error-summary filter-chips filter-panel flash-sale-countdown image-gallery load-more '
  + 'market-footer market-header mobile-bottom-nav order-lookup order-timeline otp-input '
  + 'pagination-bar payment-picker phone-field price-summary price-tag product-card '
  + 'promo-banner qa-item quantity-stepper rating-stars results-toolbar review-card '
  + 'search-bar seller-card skeleton-card sort-select sticky-buy-bar stock-status '
  + 'toast-stack variant-picker seller-stat-cards').split(' '));
const FOUNDATION_SLUGS = new Set(['tokens', 'colour', 'typography', 'icons', 'motion',
  'accessibility', 'localisation', 'honesty']);
const PATTERN_SLUGS = new Set(['results-page', 'product-detail', 'cart', 'checkout',
  'order-tracking']); // compare withheld: no route, global keys only

/** Route-local key definitions for a canonical path (no hash). */
export function localQueryKeysForPath(path) {
  const seg = String(path || '/').split('/').filter(Boolean);
  if (seg.length === 0) return [];
  if (seg[0] === 'components' && seg.length === 1) return [
    qk('q', 'free'), qk('group', QUERY_REGISTRY.groups, 'push'),
    qk('status', 'status-list', 'push'), qk('sort', ['journey', 'name', 'recent'], 'push'),
    qk('view', ['grid', 'list']),
  ];
  if (seg[0] === 'components' && seg.length === 2 && SHIPPED_SLUGS.has(seg[1])) return [
    qk('section', DETAIL_SECTIONS), qk('preset', 'manifest'),
    qk('stage', ['compact', 'phone', 'tablet', 'full']),
  ];
  if (seg[0] === 'foundations' && seg.length === 1) return [];
  if (seg[0] === 'foundations' && seg.length === 2 && FOUNDATION_SLUGS.has(seg[1])) {
    const base = [qk('section', 'manifest')];
    const byPage = {
      colour: [qk('q', 'free'), qk('group', 'manifest'),
        qk('sim', ['none', 'protanopia', 'deuteranopia', 'tritanopia', 'achromatopsia']),
        qk('copy', ['name', 'var'])],
      typography: [qk('q', 'free'), qk('copy', ['name', 'var'])],
      tokens: [qk('q', 'free'), qk('group', 'manifest'), qk('copy', ['name', 'var']),
        qk('stage', ['compact', 'phone', 'tablet', 'desktop', 'full'])],
      motion: [qk('pattern', 'manifest')],
      accessibility: [qk('surface', ['all', 'surface', 'fill', 'media', 'clipped'])],
      icons: [qk('q', 'free'), qk('ns', QUERY_REGISTRY.iconsNsValues),
        qk('size', ['14', '16', '18', '20', '22', '24', '28', '32']),
        qk('mode', ['light', 'dark', 'split']), qk('detail', 'manifest', 'push'),
        qk('filled', ['all', 'outline', 'fill']), qk('rtl', ['all', 'flip', 'keep'])],
      localisation: [], honesty: [],
    };
    return base.concat(byPage[seg[1]] || []);
  }
  if (seg[0] === 'patterns' && seg.length === 1) return [];
  if (seg[0] === 'patterns' && seg.length === 2 && PATTERN_SLUGS.has(seg[1])) return [
    qk('scenario', 'manifest'), qk('section', PATTERN_SECTIONS),
    qk('stage', ['compact', 'phone', 'tablet', 'desktop', 'full']),
  ];
  if (seg[0] === 'search' && seg.length === 1) return [
    qk('q', 'free'), qk('kind', ['component', 'pattern', 'foundation', 'token', 'icon'], 'push'),
  ];
  return []; // unknown route: global keys only
}

function valueIsValid(def, value) {
  if (def.values === 'free' || def.values === 'manifest') return value.length > 0;
  if (def.values === 'status-list') {
    const parts = value.split(',');
    return parts.length > 0 && parts.every((p) => ['shipped', 'new', 'proposed'].includes(p));
  }
  return def.values.includes(value);
}

/* ================================================================
 * Hash query parsing and sanitising
 * ================================================================ */

/**
 * Parse a hash into { path, pairs, params, malformed }.
 * pairs keep raw "key=value" text (byte-for-byte preservation);
 * params is a Map, first occurrence wins. Malformed percent
 * encoding makes the whole query unreadable: params is empty and
 * malformed is true. Never throws on a hostile hash.
 */
export function parseHashQuery(hash) {
  const raw = String(hash ?? '');
  const body = raw.startsWith('#') ? raw.slice(1) : raw;
  const qAt = body.indexOf('?');
  const path = qAt === -1 ? body : body.slice(0, qAt);
  const query = qAt === -1 ? '' : body.slice(qAt + 1);
  const pairs = [];
  const params = new Map();
  let malformed = false;
  if (query) {
    for (const rawPair of query.split('&')) {
      if (!rawPair) continue;
      const eq = rawPair.indexOf('=');
      const rawKey = eq === -1 ? rawPair : rawPair.slice(0, eq);
      const rawValue = eq === -1 ? '' : rawPair.slice(eq + 1);
      let key; let value;
      try {
        key = decodeURIComponent(rawKey.replaceAll('+', ' '));
        value = decodeURIComponent(rawValue.replaceAll('+', ' '));
      } catch {
        malformed = true;
        break;
      }
      pairs.push({ raw: rawPair, key, value });
      if (!params.has(key)) params.set(key, value);
    }
  }
  if (malformed) { pairs.length = 0; params.clear(); }
  return { path: path || '/', pairs, params, malformed };
}

/**
 * Repair a hash against the closed registry: unknown keys,
 * invalid enumerated values, and later duplicates are stripped;
 * a malformed query is dropped whole. Kept pairs preserve their
 * raw text and order. Returns { hash, stripped, malformed }.
 * The caller applies a changed hash by history replacement.
 * Hashes over 2048 characters are left untouched (unknown route,
 * reason "link too long", owned by the shell).
 */
export function sanitizeHash(hash) {
  const raw = String(hash ?? '');
  if (raw.length > 2048) return { hash: raw, stripped: [], malformed: false, tooLong: true };
  const { path, pairs, malformed } = parseHashQuery(raw);
  if (malformed) {
    return { hash: `#${path}`, stripped: ['*malformed-query*'], malformed: true };
  }
  const allowed = new Map();
  for (const def of QUERY_REGISTRY.global) allowed.set(def.key, def);
  for (const def of localQueryKeysForPath(path)) allowed.set(def.key, def);
  const seen = new Set();
  const kept = [];
  const stripped = [];
  for (const pair of pairs) {
    const def = allowed.get(pair.key);
    if (!def || seen.has(pair.key) || !valueIsValid(def, pair.value)) {
      stripped.push(pair.key);
      continue;
    }
    seen.add(pair.key);
    kept.push(pair.raw);
  }
  const next = `#${path}${kept.length ? `?${kept.join('&')}` : ''}`;
  return { hash: next, stripped, malformed: false };
}

/* ================================================================
 * Legacy aliases (system-route-manifests.md section 3.5)
 * Canonical detail route carries the slug, never the tag; the tag
 * forms history-replace to the slug form. Proposed components
 * have no detail route: their aliases land on the filtered index.
 * ================================================================ */

export const EXACT_ALIASES = Object.freeze({
  '#top': '#/',
  '#components': '#/components',
  '#icons': '#/foundations/icons',
  '#colour': '#/foundations/colour',
  '#typography': '#/foundations/typography',
  '#tokens': '#/foundations/tokens',
});

/**
 * Resolve a legacy hash to its canonical target, or null when the
 * hash is already canonical or is an unknown route. The caller
 * navigates by history replacement so Back never lands on the
 * alias. A query survives only if every pair is valid for the
 * target; otherwise it is dropped whole.
 */
export function resolveRouteAlias(hash, { shippedSlugs = [], proposedSlugs = [] } = {}) {
  const raw = String(hash ?? '');
  if (raw.length > 2048) return null;
  const shipped = new Set(shippedSlugs);
  const proposed = new Set(proposedSlugs);
  const { path, pairs, malformed } = parseHashQuery(raw);
  const bare = `#${path === '/' && !raw.includes('?') && raw !== '#/' ? path : path}`;
  const finish = (targetPath, kind, extraQuery = '') => {
    let query = extraQuery;
    if (!query && pairs.length && !malformed) {
      const probe = sanitizeHash(`#${targetPath}?${pairs.map((p) => p.raw).join('&')}`);
      if (probe.stripped.length === 0) query = `?${pairs.map((p) => p.raw).join('&')}`;
    }
    return { target: `#${targetPath}${query}`, kind };
  };
  if (!pairs.length && EXACT_ALIASES[raw]) {
    return { target: EXACT_ALIASES[raw], kind: 'exact' };
  }
  if (EXACT_ALIASES[bare] && path !== '/') return finish(EXACT_ALIASES[bare].slice(1), 'exact');
  // #bz-<slug> pre-redesign tag anchor.
  const tagAnchor = /^#bz-([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(`#${path.replace(/^\//, '')}`);
  if (tagAnchor && !path.startsWith('/')) {
    const slug = tagAnchor[1];
    if (shipped.has(slug)) return finish(`/components/${slug}`, 'shipped-tag');
    if (proposed.has(slug)) return finish('/components', 'proposed-tag', `?q=bz-${slug}`);
    return null; // unregistered: unknown route, slug is a search suggestion
  }
  const seg = path.split('/').filter(Boolean);
  // #/components/bz-<slug> tag form.
  if (seg.length === 2 && seg[0] === 'components' && seg[1].startsWith('bz-')) {
    const slug = seg[1].slice(3);
    if (shipped.has(slug)) return finish(`/components/${slug}`, 'shipped-tag');
    if (proposed.has(slug)) return finish('/components', 'proposed-tag', `?q=bz-${slug}`);
    return null;
  }
  // #/components/<slug>/<section> path form.
  if (seg.length === 3 && seg[0] === 'components' && shipped.has(seg[1])) {
    if (!DETAIL_SECTIONS.includes(seg[2])) return null; // unknown, not dropped
    return finish(`/components/${seg[1]}`, 'section-path', `?section=${seg[2]}`);
  }
  // One trailing slash canonicalises away; two or more is unknown.
  if (path.length > 1 && path.endsWith('/') && !path.endsWith('//')) {
    return finish(path.slice(0, -1), 'trailing-slash');
  }
  if (raw === '#') return { target: '#/', kind: 'exact' };
  return null;
}

/* ================================================================
 * Strings catalog and Bangla coverage
 * Every Bangla value is draft, speaker-review-required. While
 * bnReview is "unreviewed" the Bangla text never renders: the
 * English text renders, marked, and coverage counts it as
 * untranslated. Flipping a reviewed entry to "reviewed" is a
 * data change by the strings seat, never an applier decision.
 * ================================================================ */

const s = (en, bn) => Object.freeze({ en, bn, bnReview: 'unreviewed' });

export const STRINGS = Object.freeze({
  'panel.heading': s('Preferences', 'পছন্দসমূহ'),
  'panel.close': s('Close preferences', 'পছন্দসমূহ বন্ধ করুন'),
  'panel.footer': s(
    'Preferences are stored on this device only. Copy the address bar link to share this view.',
    'পছন্দ শুধু এই ডিভাইসে সংরক্ষিত থাকে। এই দৃশ্য ভাগ করতে ঠিকানার লিংক অনুলিপি করুন।'),
  'panel.englishMarker': s('English', 'ইংরেজি'),
  'panel.coverage': s(
    '{untranslated} of {total} preference strings are not yet reviewed in Bangla and are shown in English, marked.',
    '{total}টি পছন্দ-লেখার মধ্যে {untranslated}টি এখনো বাংলায় পর্যালোচিত নয় এবং ইংরেজিতে চিহ্নিত করে দেখানো হচ্ছে।'),
  'panel.coverageComplete': s(
    'Every preference string on this page is translated and reviewed.',
    'এই পৃষ্ঠার প্রতিটি পছন্দ-লেখা অনুবাদ ও পর্যালোচনা করা হয়েছে।'),
  'theme.label': s('Theme', 'থিম'),
  'theme.system': s('System', 'সিস্টেম'),
  'theme.light': s('Light', 'হালকা'),
  'theme.dark': s('Dark', 'গাঢ়'),
  'theme.statusSystem': s('System is currently {resolved}.', 'সিস্টেম এখন {resolved}।'),
  'theme.statusLink': s('Set by this link.', 'এই লিংক দ্বারা নির্ধারিত।'),
  'theme.statusForced': s(
    'Forced colors are on. Your device colours override the theme; your choice is still saved.',
    'জোরপূর্বক রং চালু আছে। আপনার ডিভাইসের রং থিমকে অতিক্রম করে; আপনার পছন্দ তবু সংরক্ষিত থাকে।'),
  'lang.label': s('Language', 'ভাষা'),
  // Language options are own-script identifiers, never localised:
  // "English" and the Bangla own-script name, in both modes.
  'numerals.label': s('Numerals', 'সংখ্যা'),
  'numerals.default': s('Default', 'ডিফল্ট'),
  'numerals.latn': s('Latin digits 0123', 'লাতিন অঙ্ক 0123'),
  'numerals.beng': s('Bengali digits ০১২৩', 'বাংলা অঙ্ক ০১২৩'),
  'numerals.statusDefault': s(
    'Prices and codes use Latin digits. Counts follow the language.',
    'দাম ও কোডে লাতিন অঙ্ক ব্যবহৃত হয়। গণনা ভাষা অনুসরণ করে।'),
  'numerals.statusLatn': s(
    'All numbers, including prices, use Latin digits.',
    'দামসহ সব সংখ্যায় লাতিন অঙ্ক ব্যবহৃত হয়।'),
  'numerals.statusBeng': s(
    'Prices and prose numbers use Bengali digits; codes stay Latin.',
    'দামসহ সব সংখ্যায় বাংলা অঙ্ক ব্যবহৃত হয়।'),
  'dir.label': s('Direction (RTL test)', 'দিক (RTL পরীক্ষা)'),
  'dir.ltr': s('Left to right', 'বাম থেকে ডান'),
  'dir.rtl': s('Right to left', 'ডান থেকে বাম'),
  'dir.statusTest': s(
    'Test mode: layout is mirrored to check RTL readiness. This is not an Arabic or Urdu translation.',
    'পরীক্ষা মোড: RTL প্রস্তুতি যাচাই করতে বিন্যাস আয়নার মতো উল্টানো হয়েছে। এটি আরবি বা উর্দু অনুবাদ নয়।'),
  'dir.strip': s(
    'RTL test mode - layout mirrored for testing, not a translation.',
    'RTL পরীক্ষা মোড - পরীক্ষার জন্য বিন্যাস উল্টানো, অনুবাদ নয়।'),
  'dir.exit': s('Exit RTL test', 'RTL পরীক্ষা থেকে বের হোন'),
  'dir.titleSuffix': s(' (RTL test)', ' (RTL পরীক্ষা)'),
  'motion.label': s('Motion', 'গতি'),
  'motion.system': s('System', 'সিস্টেম'),
  'motion.reduce': s('Reduce', 'কমান'),
  'motion.statusSystemReduce': s(
    'Your system already reduces motion. System and Reduce look the same here.',
    'আপনার সিস্টেম ইতিমধ্যে গতি কমায়। এখানে সিস্টেম ও কমান একই দেখায়।'),
  'motion.statusSystem': s(
    'Motion follows your system setting.', 'গতি আপনার সিস্টেম সেটিং অনুসরণ করে।'),
  'motion.statusReduce': s(
    'Motion is reduced on this page, whatever your system setting.',
    'আপনার সিস্টেম সেটিং যাই হোক, এই পৃষ্ঠায় গতি কমানো হয়েছে।'),
  'announce.theme': s('Theme set to {value}. Saved on this device.', 'থিম {value} করা হয়েছে। এই ডিভাইসে সংরক্ষিত।'),
  'announce.themeSystem': s(
    'Theme follows your system, currently {resolved}.',
    'থিম আপনার সিস্টেম অনুসরণ করে, এখন {resolved}।'),
  'announce.langEn': s('Language set to English.', 'ভাষা ইংরেজি করা হয়েছে।'),
  'announce.langBn': s(
    'Language set to Bangla. {untranslated} preference strings are not yet reviewed and are shown in English, marked.',
    'ভাষা বাংলা করা হয়েছে। {untranslated}টি লেখা এখনো পর্যালোচিত নয় এবং ইংরেজিতে চিহ্নিত করে দেখানো হচ্ছে।'),
  'announce.numeralsDefault': s(
    'Numbers use the default: Latin digits for prices and codes, counts follow the language.',
    'সংখ্যা ডিফল্ট ব্যবহার করে: দাম ও কোডে লাতিন অঙ্ক, গণনা ভাষা অনুসরণ করে।'),
  'announce.numerals': s(
    'Amounts and counts now use {system} digits. Codes, phone numbers, and IDs stay in Latin digits.',
    'দাম ও গণনায় এখন {system} অঙ্ক ব্যবহৃত হয়। কোড, ফোন নম্বর ও আইডিতে লাতিন অঙ্কই থাকে।'),
  'announce.dirRtl': s(
    'RTL test mode on. Layout is mirrored for testing; this is not a translation.',
    'RTL পরীক্ষা মোড চালু। পরীক্ষার জন্য বিন্যাস উল্টানো; এটি অনুবাদ নয়।'),
  'announce.dirLtr': s(
    'RTL test mode off. Layout is left to right.',
    'RTL পরীক্ষা মোড বন্ধ। বিন্যাস বাম থেকে ডান।'),
  'announce.motionReduce': s('Motion reduced on this page.', 'এই পৃষ্ঠায় গতি কমানো হয়েছে।'),
  'announce.motionSystem': s(
    'Motion follows your system setting.', 'গতি আপনার সিস্টেম সেটিং অনুসরণ করে।'),
  'announce.crossTab': s(
    'Preferences changed in another tab: {axis} {value}.',
    'অন্য ট্যাবে পছন্দ বদলেছে: {axis} {value}।'),
});

/** Own-script language option labels; identifiers, not catalog copy. */
export const LANGUAGE_OPTION_LABELS = Object.freeze({ en: 'English', bn: 'বাংলা' });

/**
 * Count Bangla coverage from data. Entries are catalog values
 * ({ en, bn, bnReview }) or a catalog object of them. Unreviewed
 * or missing Bangla counts as untranslated. The count is always
 * computed here, never typed into copy.
 */
export function countBanglaCoverage(entries) {
  const list = Array.isArray(entries) ? entries : Object.values(entries || {});
  let reviewed = 0;
  let unreviewed = 0;
  let missing = 0;
  for (const entry of list) {
    if (!entry || typeof entry !== 'object' || !entry.bn) missing += 1;
    else if (entry.bnReview === 'reviewed') reviewed += 1;
    else unreviewed += 1;
  }
  return Object.freeze({
    total: list.length, reviewed, unreviewed, missing,
    untranslated: unreviewed + missing,
  });
}

/**
 * Pick the renderable text for a catalog entry. Reviewed Bangla
 * renders in Bangla mode; anything else renders English and is
 * flagged untranslated so the caller marks it and sets lang="en".
 */
export function renderableString(entry, lang) {
  if (lang === 'bn' && entry && entry.bn && entry.bnReview === 'reviewed') {
    return { text: entry.bn, lang: 'bn', untranslated: false };
  }
  return { text: entry ? entry.en : '', lang: 'en', untranslated: lang === 'bn' };
}

function fill(template, values) {
  return String(template).replace(/\{(\w+)\}/g, (m, k) =>
    (values && k in values ? String(values[k]) : m));
}

/* ================================================================
 * Numerals: digit systems, lakh grouping
 * ================================================================ */

const BENGALI_DIGITS = '০১২৩৪৫৬৭৮৯';

export function toDigitSystem(text, system) {
  const str = String(text);
  if (system !== 'beng') return str;
  return str.replace(/[0-9]/g, (d) => BENGALI_DIGITS[Number(d)]);
}

/** Lakh grouping (1,23,456) in either digit system. */
export function groupLakh(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return String(value);
  const sign = num < 0 ? '\u2212' : '';
  let plain = String(Math.abs(num));
  if (/[eE]/.test(plain)) {
    const [coef, expText] = plain.split(/[eE]/);
    const exp = Number(expText);
    const [whole, part = ''] = coef.split('.');
    const digits = whole + part;
    const point = whole.length + exp;
    plain = point <= 0 ? '0.' + '0'.repeat(-point) + digits
      : point >= digits.length ? digits + '0'.repeat(point - digits.length)
      : digits.slice(0, point) + '.' + digits.slice(point);
  }
  const [int, frac] = plain.split('.');
  let grouped = int;
  if (int.length > 3) {
    const tail = int.slice(-3);
    let head = int.slice(0, -3);
    const parts = [];
    while (head.length > 2) { parts.unshift(head.slice(-2)); head = head.slice(0, -2); }
    if (head) parts.unshift(head);
    grouped = `${parts.join(',')},${tail}`;
  }
  return sign + grouped + (frac ? `.${frac}` : '');
}

/**
 * Resolved digit system for a surface class under a state.
 * Default: money/code Latin, prose follows language. An explicit
 * choice applies to every class, prices included.
 */
export function numeralSystemFor(state, surface = 'prose') {
  /* Numerals class C (codes, IDs, OTP, phone) is always Latin,
     even under explicit beng (system-numerals-locale N1). */
  if (surface === 'code' || surface === 'C') return 'latn';
  const chosen = state?.numerals?.chosen || 'default';
  if (chosen === 'latn' || chosen === 'beng') return chosen;
  if (surface === 'prose') return state?.lang?.chosen === 'bn' ? 'beng' : 'latn';
  return 'latn';
}

export function formatNumber(value, state, surface = 'prose') {
  return toDigitSystem(groupLakh(value), numeralSystemFor(state, surface));
}

/* ================================================================
 * Resolution: URL > persisted > OS > default. URL never persists.
 * ================================================================ */

function safeStorageGet(storage, key) {
  try { return storage ? storage.getItem(key) : null; } catch { return null; }
}
function safeStorageSet(storage, key, value) {
  try { if (storage) storage.setItem(key, value); } catch { /* session-only */ }
}
function safeStorageRemove(storage, key) {
  try { if (storage) storage.removeItem(key); } catch { /* session-only */ }
}

function osSignals(matchMediaFn) {
  const read = (query) => {
    try { return typeof matchMediaFn === 'function' ? !!matchMediaFn(query)?.matches : false; }
    catch { return false; }
  };
  return {
    dark: read('(prefers-color-scheme: dark)'),
    reducedMotion: read('(prefers-reduced-motion: reduce)'),
    forcedColors: read('(forced-colors: active)'),
  };
}

/**
 * Pure resolution from explicit inputs (used by the controller
 * and directly testable). inputs: { hash, storage, matchMedia }.
 * Returns the full state: per axis { chosen, resolved, source },
 * numerals resolved per surface class, plus OS facts.
 */
export function resolvePreferences({ hash = '', storage = null, matchMedia: mm = null } = {}) {
  const { params, malformed } = parseHashQuery(hash);
  const os = osSignals(mm);
  const pick = (axis) => {
    const def = AXES[axis];
    const fromUrl = malformed ? null : params.get(def.urlKey);
    if (fromUrl != null && def.urlValues.includes(fromUrl)) {
      return { chosen: fromUrl, source: 'url' };
    }
    const stored = safeStorageGet(storage, def.storageKey);
    if (stored != null && def.options.includes(stored) && stored !== 'default') {
      return { chosen: stored, source: 'persisted' };
    }
    return { chosen: def.defaultChosen, source: 'default' };
  };
  const theme = pick('theme');
  const lang = pick('lang');
  const numerals = pick('numerals');
  const dir = pick('dir');
  const motion = pick('motion');
  const state = {
    theme: {
      ...theme,
      resolved: theme.chosen === 'system' ? (os.dark ? 'dark' : 'light') : theme.chosen,
    },
    lang: { ...lang, resolved: lang.chosen },
    numerals: {
      ...numerals,
      resolved: {
        money: numerals.chosen === 'default' ? 'latn' : numerals.chosen,
        code: 'latn', /* class C never flips, even under explicit beng */
        prose: numerals.chosen === 'default'
          ? (lang.chosen === 'bn' ? 'beng' : 'latn') : numerals.chosen,
      },
    },
    dir: { ...dir, resolved: dir.chosen, testMode: dir.chosen === 'rtl' },
    motion: {
      ...motion,
      resolved: motion.chosen === 'reduce' || os.reducedMotion ? 'reduce' : 'full',
      osReduced: os.reducedMotion,
    },
    forcedColors: os.forcedColors,
    osDark: os.dark,
  };
  return Object.freeze(state);
}

/** Stamp the root element from a resolved state. */
export function applyToRoot(state, root) {
  if (!root) return;
  root.setAttribute('lang', state.lang.chosen);
  root.setAttribute('dir', state.dir.chosen);
  root.setAttribute('data-bz-theme', state.theme.chosen);
  root.setAttribute('data-bz-theme-resolved', state.theme.resolved);
  root.setAttribute('data-bz-numerals', state.numerals.chosen);
  root.setAttribute('data-bz-motion', state.motion.chosen);
  root.style.colorScheme = state.theme.resolved;
}

/** Stamp one demo mount point (see header contract, point 3). */
export function stampMountWith(state, el) {
  if (!el || typeof el.setAttribute !== 'function') return el;
  const exempt = new Set(String(el.getAttribute?.('data-bz-mount-exempt') || '').split(/\s+/));
  if (!exempt.has('theme')) el.setAttribute('theme', state.theme.resolved);
  if (!exempt.has('lang')) {
    el.setAttribute('lang', state.lang.chosen);
    el.setAttribute('locale', state.lang.chosen);
  }
  if (!exempt.has('numerals')) {
    if (state.numerals.chosen === 'default') el.removeAttribute('numerals');
    else el.setAttribute('numerals', state.numerals.chosen);
  }
  if (!exempt.has('dir')) el.setAttribute('dir', state.dir.chosen);
  if (!exempt.has('motion')) {
    el.setAttribute('motion', state.motion.chosen === 'reduce' ? 'reduce' : 'auto');
  }
  return el;
}

/** Document title with the RTL test-mode suffix while RTL is on. */
export function titleWithRtlTest(title, state) {
  const base = String(title ?? '').replace(/ \(RTL test\)$/, '');
  if (!state?.dir?.testMode) return base;
  const suffix = renderableString(STRINGS['dir.titleSuffix'], state.lang.chosen).text;
  return base + suffix;
}

/* ================================================================
 * Pre-paint script: exported as a string for the shell to inline.
 * Self-contained, writes nothing, never throws. Keep its logic in
 * step with resolvePreferences/applyToRoot above.
 * ================================================================ */

export const PRE_PAINT_SCRIPT = `(function () {
  try {
    var axes = [
      ['theme', 'bazaar-ui-theme', ['system', 'light', 'dark'], 'system'],
      ['lang', 'bazaar-ui-lang', ['en', 'bn'], 'en'],
      ['numerals', 'bazaar-ui-numerals', ['latn', 'beng'], 'default'],
      ['dir', 'bazaar-ui-dir', ['ltr', 'rtl'], 'ltr'],
      ['motion', 'bazaar-ui-motion', ['system', 'reduce'], 'system']
    ];
    var query = {};
    var hash = String(location.hash || '');
    var qAt = hash.indexOf('?');
    if (qAt !== -1 && hash.length <= 2048) {
      var pairs = hash.slice(qAt + 1).split('&');
      for (var i = 0; i < pairs.length; i++) {
        var eq = pairs[i].indexOf('=');
        if (eq === -1) continue;
        var k = pairs[i].slice(0, eq);
        if (!(k in query)) {
          try { query[k] = decodeURIComponent(pairs[i].slice(eq + 1)); }
          catch (e) { query = {}; break; }
        }
      }
    }
    var chosen = {};
    for (var a = 0; a < axes.length; a++) {
      var name = axes[a][0], values = axes[a][2], value = null;
      if (values.indexOf(query[name]) !== -1) value = query[name];
      if (value === null) {
        var stored = null;
        try { stored = localStorage.getItem(axes[a][1]); } catch (e) { stored = null; }
        if (values.indexOf(stored) !== -1) value = stored;
      }
      chosen[name] = value === null ? axes[a][3] : value;
    }
    var dark = false;
    try { dark = !!matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) { dark = false; }
    var resolvedTheme = chosen.theme === 'system' ? (dark ? 'dark' : 'light') : chosen.theme;
    var root = document.documentElement;
    root.setAttribute('lang', chosen.lang);
    root.setAttribute('dir', chosen.dir);
    root.setAttribute('data-bz-theme', chosen.theme);
    root.setAttribute('data-bz-theme-resolved', resolvedTheme);
    root.setAttribute('data-bz-numerals', chosen.numerals);
    root.setAttribute('data-bz-motion', chosen.motion);
    root.style.colorScheme = resolvedTheme;
    root.setAttribute('data-bz-preferences-stamped', '1');
    try {
      var bg = getComputedStyle(root).getPropertyValue('--bz-bg').trim();
      var meta = document.querySelector('meta[name="theme-color"]');
      if (bg && meta) meta.setAttribute('content', bg);
    } catch (e) { /* leave the meta as authored */ }
  } catch (e) { /* authored defaults stand; the page still boots */ }
})();`;

export function getPrePaintScript() { return PRE_PAINT_SCRIPT; }

/* ================================================================
 * Custom inline SVG icons (check, close, info-circle, sliders).
 * Hand-drawn paths on a 24 grid; stroke follows currentColor.
 * ================================================================ */

export const ICONS = Object.freeze({
  check: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 12.8l5.2 5.2L20 6.8"/></svg>',
  close: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 6l12 12"/><path d="M18 6L6 18"/></svg>',
  'info-circle': '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/></svg>',
  sliders: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 5.5h1.5M10.5 5.5H20M4 12h9.5M18.5 12H20M4 18.5h2.5M11.5 18.5H20"/><circle cx="8" cy="5.5" r="2.5"/><circle cx="16" cy="12" r="2.5"/><circle cx="9" cy="18.5" r="2.5"/></svg>',
});

/* ================================================================
 * Panel and strip styles (scoped, token-driven, forced-colors).
 * The shell owns panel placement; these rules own the inside.
 * ================================================================ */

const STYLE_ID = 'bz-preferences-style';
const PANEL_CSS = `
.bz-pref{color:var(--bz-text,CanvasText);font:inherit}
.bz-pref-head{display:flex;align-items:center;justify-content:space-between;gap:var(--bz-space-4)}
.bz-pref-title{margin:0;font-size:1.0625rem;font-weight:700}
.bz-pref-close{min-width:44px;min-height:44px;display:inline-flex;align-items:center;justify-content:center;
  border:1px solid transparent;border-radius:var(--bz-radius-sm,8px);background:transparent;color:inherit;cursor:pointer}
.bz-pref-close:hover{background:var(--bz-surface-muted,Canvas)}
.bz-pref-marker{display:inline-flex;align-items:center;min-height:20px;padding-inline:var(--bz-space-3);margin-block:var(--bz-space-3);
  border:1px solid var(--bz-border,ButtonBorder);border-radius:var(--bz-radius-pill,999px);
  background:var(--bz-surface-muted,Canvas);color:var(--bz-text-muted,CanvasText);
  font-size:.75rem;font-weight:600}
.bz-pref-group{border:0;margin:var(--bz-space-6) 0 0;padding:0;min-width:0}
.bz-pref-legend{font-size:.875rem;font-weight:600;padding:0;margin-bottom:var(--bz-space-3)}
.bz-pref-track{display:flex;flex-wrap:wrap;gap:var(--bz-space-2);padding:var(--bz-space-2);
  background:var(--bz-surface-inset,Canvas);border-radius:var(--bz-radius-md,12px)}
.bz-pref-option{position:relative;flex:1 1 0;min-width:44px;min-height:48px;display:flex;align-items:center;
  justify-content:center;gap:var(--bz-space-1);padding:var(--bz-space-4) var(--bz-space-3);border:1px solid transparent;
  border-radius:var(--bz-radius-sm,8px);cursor:pointer;text-align:center;
  font-size:.875rem;font-weight:600;color:var(--bz-text,CanvasText)}
.bz-pref-option:hover{background:var(--bz-surface-muted,Canvas)}
.bz-pref-option input{position:absolute;inset:0;opacity:0;margin:0;cursor:pointer}
.bz-pref-option:has(input:checked){background:var(--bz-primary-soft,Highlight);
  border-color:var(--bz-primary,Highlight);color:var(--bz-primary-text,HighlightText);font-weight:700}
.bz-pref-option:has(input:focus-visible){outline:2px solid var(--bz-surface,Canvas);
  outline-offset:0;box-shadow:0 0 0 5px var(--bz-primary,Highlight);z-index:1}
.bz-pref-check{inline-size:20px;flex:none;display:inline-flex;justify-content:center;visibility:hidden}
.bz-pref-option:has(input:checked) .bz-pref-check{visibility:visible}
.bz-pref-status{min-height:20px;margin:var(--bz-space-3) 0 0;font-size:.75rem;color:var(--bz-text-muted,CanvasText)}
.bz-pref-footer{margin:var(--bz-space-6) 0 0;padding-top:var(--bz-space-5);border-top:1px solid var(--bz-border,ButtonBorder);
  font-size:.75rem;color:var(--bz-text-muted,CanvasText)}
.bz-rtl-strip{display:flex;flex-wrap:wrap;align-items:center;gap:var(--bz-space-4);min-height:52px;
  padding:var(--bz-space-4) var(--bz-gutter,var(--bz-space-6));background:var(--bz-primary-soft,Canvas);
  border-bottom:1px solid var(--bz-border,ButtonBorder);color:var(--bz-text,CanvasText);font-size:.875rem}
.bz-rtl-strip[hidden],.bz-pref-marker[hidden]{display:none}
.bz-rtl-exit{margin-inline-start:auto;min-height:44px;padding-inline:calc(var(--bz-space-5) + var(--bz-space-1));cursor:pointer;
  border:1px solid var(--bz-border-strong,ButtonBorder);border-radius:var(--bz-radius-sm,8px);
  background:var(--bz-surface,Canvas);color:var(--bz-text,ButtonText);font:inherit;font-weight:600}
@media (forced-colors:active){
  .bz-pref-track{background:Canvas;border:1px solid ButtonBorder}
  .bz-pref-option{background:Canvas;color:ButtonText;border-color:ButtonBorder}
  .bz-pref-option:has(input:checked){background:Highlight;color:HighlightText;border-color:Highlight}
  .bz-pref-option:has(input:focus-visible){outline:3px solid Highlight;outline-offset:2px;box-shadow:none}
  .bz-pref-close{background:ButtonFace;color:ButtonText;border-color:ButtonBorder}
  .bz-pref-marker,.bz-rtl-strip{background:Canvas;color:CanvasText;border-color:CanvasText}
  .bz-rtl-exit{background:Canvas;color:ButtonText;border-color:ButtonBorder}
}`;

function ensureStyle(doc) {
  if (!doc || doc.getElementById(STYLE_ID)) return;
  const style = doc.createElement('style');
  style.id = STYLE_ID;
  style.textContent = PANEL_CSS;
  doc.head?.appendChild(style);
}

/* ================================================================
 * Controller
 * ================================================================ */

const OPTION_LABEL_KEYS = {
  theme: { system: 'theme.system', light: 'theme.light', dark: 'theme.dark' },
  numerals: { default: 'numerals.default', latn: 'numerals.latn', beng: 'numerals.beng' },
  dir: { ltr: 'dir.ltr', rtl: 'dir.rtl' },
  motion: { system: 'motion.system', reduce: 'motion.reduce' },
};
const GROUP_LABEL_KEYS = {
  theme: 'theme.label', lang: 'lang.label', numerals: 'numerals.label',
  dir: 'dir.label', motion: 'motion.label',
};

export function createPreferenceController(options = {}) {
  const win = options.window || globalThis.window;
  const doc = options.document || win?.document || globalThis.document;
  const storage = options.storage !== undefined
    ? options.storage
    : (() => { try { return win?.localStorage || null; } catch { return null; } })();
  const mm = options.matchMedia || (win?.matchMedia ? win.matchMedia.bind(win) : null);
  const root = options.root || doc?.documentElement;
  const subscribers = new Set();
  const routeStrings = new Map(); // routeId -> catalog entries, for coverage
  let state = resolvePreferences({ hash: win?.location?.hash || '', storage, matchMedia: mm });
  let panel = null;
  let strip = null;
  let announceTimer = null;
  let destroyed = false;

  const coverage = () => {
    const extra = typeof options.getCoverage === 'function'
      ? options.getCoverage() : null;
    const entries = [...Object.values(STRINGS)];
    for (const list of routeStrings.values()) entries.push(...list);
    if (Array.isArray(extra)) entries.push(...extra);
    return countBanglaCoverage(entries);
  };

  const text = (key, values) => {
    const rendered = renderableString(STRINGS[key], state.lang.chosen);
    let out = fill(rendered.text, values || {});
    // Counts follow the numerals axis like every prose count.
    if (values && ('untranslated' in values || 'total' in values)) {
      out = out.replace(/[0-9][0-9,]*/g, (n) =>
        formatNumber(Number(n.replaceAll(',', '')), state, 'prose'));
    }
    return out;
  };

  function announce(message) {
    const region = options.liveRegion;
    const deliver = () => {
      if (typeof options.onAnnounce === 'function') options.onAnnounce(message);
      else if (region) { region.textContent = ''; region.textContent = message; }
    };
    // Coalesce rapid flips: one message for the settled state.
    if (announceTimer) clearTimeout(announceTimer);
    announceTimer = setTimeout(deliver, 300);
  }

  function announcementFor(axis, source) {
    const v = state[axis];
    if (source === 'cross-tab') {
      return text('announce.crossTab', { axis, value: v.chosen });
    }
    switch (axis) {
      case 'theme':
        return v.chosen === 'system'
          ? text('announce.themeSystem', { resolved: v.resolved })
          : text('announce.theme', { value: v.chosen });
      case 'lang':
        if (v.chosen !== 'bn') return text('announce.langEn');
        return coverage().untranslated > 0
          ? text('announce.langBn', { untranslated: coverage().untranslated })
          : `${text('announce.langBn', { untranslated: 0 })} ${text('panel.coverageComplete')}`;
      case 'numerals':
        return v.chosen === 'default'
          ? text('announce.numeralsDefault')
          : text('announce.numerals', { system: v.chosen === 'beng' ? 'Bengali' : 'Latin' });
      case 'dir':
        return text(v.chosen === 'rtl' ? 'announce.dirRtl' : 'announce.dirLtr');
      case 'motion':
        if (v.chosen === 'reduce') return text('announce.motionReduce');
        return v.osReduced
          ? `${text('announce.motionSystem')} ${text('motion.statusSystemReduce')}`
          : text('announce.motionSystem');
      default: return '';
    }
  }

  function patchMounts() {
    if (!doc) return;
    const mounts = typeof options.mounts === 'function'
      ? options.mounts() : doc.querySelectorAll('[data-bz-mount]');
    for (const el of mounts) stampMountWith(state, el);
  }

  function patchThemeColor() {
    try {
      const bg = win?.getComputedStyle?.(root).getPropertyValue('--bz-bg').trim();
      const meta = doc?.querySelector('meta[name="theme-color"]');
      if (bg && meta) meta.setAttribute('content', bg);
    } catch { /* leave the meta as authored */ }
  }

  /** Patch root, mounts, panel, strip in place. Never remounts. */
  function apply(changedAxes) {
    if (changedAxes.includes('theme') && root && win?.requestAnimationFrame) {
      root.setAttribute('data-bz-theme-switching', '');
      win.requestAnimationFrame(() => win.requestAnimationFrame(() =>
        root.removeAttribute('data-bz-theme-switching')));
    }
    applyToRoot(state, root);
    patchMounts();
    patchThemeColor();
    updatePanel();
    updateStrip();
  }

  function emit(axis, source) {
    const change = Object.freeze({ axis, source, state });
    for (const fn of subscribers) { try { fn(state, change); } catch { /* listener fault isolated */ } }
    if (typeof options.onChange === 'function') options.onChange(state, change);
    try {
      doc?.dispatchEvent(new win.CustomEvent('bz-preferences-change', { detail: change }));
    } catch { /* non-DOM host */ }
  }

  function diffAxes(next) {
    return AXIS_ORDER.filter((axis) =>
      JSON.stringify(state[axis]) !== JSON.stringify(next[axis]));
  }

  function adopt(next, { axis = null, source = 'url', announceIt = false } = {}) {
    const changed = diffAxes(next);
    state = next;
    if (changed.length) apply(changed);
    else { updatePanel(); updateStrip(); }
    if (announceIt && axis) announce(announcementFor(axis, source));
    if (changed.length || axis) emit(axis, source);
    return changed;
  }

  function writeHashForToggle() {
    if (!win?.location || !win?.history) return;
    const { path, pairs } = parseHashQuery(win.location.hash);
    const locals = pairs.filter((p) => !GLOBAL_QUERY_KEYS.includes(p.key)).map((p) => p.raw);
    const toggles = [];
    for (const axis of AXIS_ORDER) {
      const chosen = state[axis].chosen;
      if (chosen !== AXES[axis].defaultChosen) {
        toggles.push(`${AXES[axis].urlKey}=${encodeURIComponent(chosen)}`);
      }
    }
    const query = [...locals, ...toggles].join('&');
    const next = `#${path}${query ? `?${query}` : ''}`;
    if (next !== win.location.hash) {
      win.history.replaceState(win.history.state, '', next);
    }
  }

  /**
   * The only persisting action: an explicit toggle activation.
   * Writes storage (numerals Default removes its key), rewrites
   * the hash by replacement, patches in place, announces.
   */
  function set(axis, value, { source = 'user' } = {}) {
    const def = AXES[axis];
    if (!def || !def.options.includes(value)) return state;
    if (value === 'default') safeStorageRemove(storage, def.storageKey);
    else safeStorageSet(storage, def.storageKey, value);
    const next = resolvePreferences({
      // Resolve as if the URL already carried the new state, so
      // other axes keep their URL overrides untouched.
      hash: hashWithAxis(axis, value), storage, matchMedia: mm,
    });
    adopt(next, { axis, source, announceIt: true });
    writeHashForToggle();
    return state;
  }

  function hashWithAxis(axis, value) {
    const { path, pairs } = parseHashQuery(win?.location?.hash || '');
    const kept = pairs.filter((p) => p.key !== AXES[axis].urlKey).map((p) => p.raw);
    if (value !== AXES[axis].defaultChosen) {
      kept.push(`${AXES[axis].urlKey}=${encodeURIComponent(value)}`);
    }
    return `#${path}${kept.length ? `?${kept.join('&')}` : ''}`;
  }

  /** Re-resolve from the current hash; strip registry violations. */
  function refreshFromUrl({ announceAxis = null } = {}) {
    if (win?.location && win?.history) {
      const clean = sanitizeHash(win.location.hash);
      if (clean.hash !== win.location.hash) {
        win.history.replaceState(win.history.state, '', clean.hash);
      }
    }
    const next = resolvePreferences({
      hash: win?.location?.hash || '', storage, matchMedia: mm,
    });
    return adopt(next, { axis: announceAxis, source: 'url', announceIt: !!announceAxis });
  }

  /* ---------------- panel ---------------- */

  function statusText(axis) {
    const v = state[axis];
    switch (axis) {
      case 'theme':
        if (state.forcedColors) return text('theme.statusForced');
        if (v.chosen === 'system') {
          return text('theme.statusSystem', {
            resolved: v.resolved === 'dark' ? text('theme.dark') : text('theme.light'),
          });
        }
        return v.source === 'url' ? text('theme.statusLink') : '';
      case 'lang': {
        if (v.chosen !== 'bn') return '';
        const c = coverage();
        return c.untranslated === 0
          ? text('panel.coverageComplete')
          : text('panel.coverage', { untranslated: c.untranslated, total: c.total });
      }
      case 'numerals':
        return text(v.chosen === 'default' ? 'numerals.statusDefault'
          : v.chosen === 'beng' ? 'numerals.statusBeng' : 'numerals.statusLatn');
      case 'dir':
        return v.chosen === 'rtl' ? text('dir.statusTest') : '';
      case 'motion':
        if (v.chosen === 'reduce') return text('motion.statusReduce');
        return text(v.osReduced ? 'motion.statusSystemReduce' : 'motion.statusSystem');
      default: return '';
    }
  }

  function optionLabel(axis, value) {
    if (axis === 'lang') return LANGUAGE_OPTION_LABELS[value];
    return text(OPTION_LABEL_KEYS[axis][value]);
  }

  function renderPanel(container, { onClose = null } = {}) {
    if (!doc || !container) return null;
    ensureStyle(doc);
    container.textContent = '';
    container.classList.add('bz-pref');
    const head = doc.createElement('div');
    head.className = 'bz-pref-head';
    const title = doc.createElement('h2');
    title.className = 'bz-pref-title';
    title.id = 'bz-pref-title';
    head.appendChild(title);
    let closeBtn = null;
    if (onClose) {
      closeBtn = doc.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'bz-pref-close';
      closeBtn.innerHTML = ICONS.close;
      closeBtn.addEventListener('click', onClose);
      head.appendChild(closeBtn);
    }
    const marker = doc.createElement('span');
    marker.className = 'bz-pref-marker';
    marker.setAttribute('lang', 'en');
    const groups = {};
    container.append(head, marker);
    for (const axis of AXIS_ORDER) {
      const fieldset = doc.createElement('fieldset');
      fieldset.className = 'bz-pref-group';
      const legend = doc.createElement('legend');
      legend.className = 'bz-pref-legend';
      const track = doc.createElement('div');
      track.className = 'bz-pref-track';
      const inputs = {};
      for (const value of AXES[axis].options) {
        const label = doc.createElement('label');
        label.className = 'bz-pref-option';
        const input = doc.createElement('input');
        input.type = 'radio';
        input.name = `bz-pref-${axis}`;
        input.value = value;
        input.addEventListener('change', () => { if (input.checked) set(axis, value); });
        const check = doc.createElement('span');
        check.className = 'bz-pref-check';
        check.innerHTML = ICONS.check;
        const caption = doc.createElement('span');
        caption.className = 'bz-pref-option-label';
        if (axis === 'lang') caption.setAttribute('lang', value);
        label.append(input, check, caption);
        track.appendChild(label);
        inputs[value] = { input, caption };
      }
      const status = doc.createElement('p');
      status.className = 'bz-pref-status';
      fieldset.append(legend, track, status);
      container.appendChild(fieldset);
      groups[axis] = { legend, status, inputs };
    }
    const footer = doc.createElement('p');
    footer.className = 'bz-pref-footer';
    footer.id = 'bz-pref-footer';
    container.appendChild(footer);
    panel = { container, title, closeBtn, marker, groups, footer };
    updatePanel();
    return container;
  }

  /** Patch panel text/checked in place; nodes and focus survive. */
  function updatePanel() {
    if (!panel) return;
    const bn = state.lang.chosen === 'bn';
    panel.title.textContent = text('panel.heading');
    if (panel.closeBtn) panel.closeBtn.setAttribute('aria-label', text('panel.close'));
    // One marker per contiguous untranslated block (the panel).
    const showMarker = bn && coverage().untranslated > 0;
    panel.marker.hidden = !showMarker;
    panel.marker.textContent = showMarker ? text('panel.englishMarker') : '';
    for (const axis of AXIS_ORDER) {
      const group = panel.groups[axis];
      group.legend.textContent = text(GROUP_LABEL_KEYS[axis]);
      for (const value of AXES[axis].options) {
        const { input, caption } = group.inputs[value];
        input.checked = state[axis].chosen === value;
        caption.textContent = optionLabel(axis, value);
      }
      group.status.textContent = statusText(axis);
    }
    panel.footer.textContent = text('panel.footer');
  }

  /* ---------------- RTL test strip ---------------- */

  function renderRtlStrip(container) {
    if (!doc || !container) return null;
    ensureStyle(doc);
    container.textContent = '';
    const bar = doc.createElement('div');
    bar.className = 'bz-rtl-strip';
    bar.setAttribute('role', 'note');
    const icon = doc.createElement('span');
    icon.innerHTML = ICONS['info-circle'];
    const sentence = doc.createElement('span');
    const exit = doc.createElement('button');
    exit.type = 'button';
    exit.className = 'bz-rtl-exit';
    exit.addEventListener('click', () => set('dir', 'ltr'));
    bar.append(icon, sentence, exit);
    container.appendChild(bar);
    strip = { bar, sentence, exit };
    updateStrip();
    return bar;
  }

  function updateStrip() {
    if (!strip) return;
    strip.bar.hidden = !state.dir.testMode;
    strip.sentence.textContent = text('dir.strip');
    strip.exit.textContent = text('dir.exit');
  }

  /* ---------------- external inputs ---------------- */

  const onHashChange = () => { if (!destroyed) refreshFromUrl(); };
  const onStorage = (event) => {
    if (destroyed || !event?.key) return;
    const axis = AXIS_ORDER.find((a) => AXES[a].storageKey === event.key);
    if (!axis) return;
    // A URL override in this tab keeps winning until touched.
    // Never write storage in response: tabs cannot echo-loop.
    const next = resolvePreferences({
      hash: win?.location?.hash || '', storage, matchMedia: mm,
    });
    adopt(next, { axis, source: 'cross-tab', announceIt: true });
  };
  const osWatchers = [];
  if (mm) {
    for (const query of ['(prefers-color-scheme: dark)', '(prefers-reduced-motion: reduce)',
      '(forced-colors: active)']) {
      try {
        const mql = mm(query);
        const handler = () => {
          if (destroyed) return;
          const next = resolvePreferences({
            hash: win?.location?.hash || '', storage, matchMedia: mm,
          });
          const changed = diffAxes(next);
          const panelOpen = typeof options.isPanelOpen === 'function' && options.isPanelOpen();
          adopt(next, {
            axis: changed[0] || null, source: 'os',
            announceIt: panelOpen && changed.length > 0,
          });
        };
        mql?.addEventListener?.('change', handler);
        osWatchers.push([mql, handler]);
      } catch { /* signal unavailable: defaults stand */ }
    }
  }
  win?.addEventListener?.('hashchange', onHashChange);
  win?.addEventListener?.('storage', onStorage);

  // Boot: strip registry violations, adopt the pre-paint state.
  refreshFromUrl();
  apply(AXIS_ORDER.slice());

  return Object.freeze({
    getState: () => state,
    set,
    refreshFromUrl,
    renderPanel,
    renderRtlStrip,
    stampMount: (el) => stampMountWith(state, el),
    applyTitleSuffix: (title) => titleWithRtlTest(title, state),
    formatNumber: (value, surface) => formatNumber(value, state, surface),
    coverage,
    /** Register a route's string entries for coverage counting. */
    registerRouteStrings(routeId, entries) {
      routeStrings.set(routeId, Array.isArray(entries) ? entries : Object.values(entries || {}));
      updatePanel();
    },
    subscribe(fn) { subscribers.add(fn); return () => subscribers.delete(fn); },
    destroy() {
      destroyed = true;
      if (announceTimer) clearTimeout(announceTimer);
      win?.removeEventListener?.('hashchange', onHashChange);
      win?.removeEventListener?.('storage', onStorage);
      for (const [mql, handler] of osWatchers) mql?.removeEventListener?.('change', handler);
      subscribers.clear();
    },
  });
}

export default createPreferenceController;
