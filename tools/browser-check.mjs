/**
 * BazaarUI browser-check matrix B -- CI only:
 *   node tools/browser-check.mjs                 gate tier (default)
 *   node tools/browser-check.mjs --shard=<i>/<n> deterministic shard subset
 *   BAZAARUI_LIVE_URL=<pages-url> node tools/browser-check.mjs --verify-live
 *
 * Implements the binding spec docs/redesign/design/
 * system-browser-check-matrix.md sections 3-14 at matrix-B scope,
 * plus apply-rulings R-05 (hash-routed lazy showcase modules; routes are
 * derived from showcase/routes.json, never typed here):
 *   - static serve of the repo tree via node:http on 127.0.0.1, ephemeral
 *     port (gate); verify-live compares hashes against the env URL origin
 *   - every concrete route in showcase/routes.json at 390x844 and
 *     1440x900, light English, reduced motion, cold load per cell, plus
 *     derived search-query / unknown-route / alias sample cells (spec s5)
 *   - per cell: console errors, page errors, console warnings, failed
 *     requests and HTTP >= 400 counted (BZC-ERR-001..004); same-origin
 *     only, no data:/blob:/font/websocket requests (BZC-NET-001/002);
 *     horizontal overflow (BZC-GEO-001); rendered emoji scan over light
 *     DOM and every shadow root (BZC-EMO-001, self-test BZC-EMO-002);
 *     icons render as inline SVG with viewBox, aria treatment, no bypass
 *     content, manifest-valid data-icon keys (BZC-ICO-001..004/006);
 *     dead / broken-route / broken-anchor / external links incl. shadow
 *     DOM (BZC-LNK-001/002/003/005) and a bounded HEAD sweep of relative
 *     file hrefs (BZC-LNK-004); exactly one h1 and a title (BZC-CELL-001)
 *   - axis tiers on sampled routes S (spec s6.3): dark both viewports,
 *     system-dark, Bangla fallback (unreviewed Bangla from routes.json,
 *     component draft catalogs and registry names must never render
 *     as final copy, placeholder templates included; labelled English
 *     fallback asserted on
 *     detail cells and in the preferences panel), Bangla/English with
 *     Bengali numerals, RTL labelled test mode (title suffix, strip,
 *     mount dir, flip-icon transform sample), forced-colors emulation
 *     light and dark, explicit/system reduced motion (animations
 *     settled) and motion-on; resolved axis state asserted per cell
 *     (BZC-CELL-003) so a cell cannot pass under the wrong label;
 *     dark/forced geometry parity vs the light core cell on the
 *     spec s7.8 named boxes (BZC-GEO-006 forced, BZC-GEO-007 dark)
 *   - keyboard journeys at both viewports (spec s9): skip links first,
 *     no positive tabindex, tab walk with focus-ring sample, Escape
 *     no-op, search/preferences dialog trap + Escape + focus return,
 *     shell drawer trap (narrow), cart drawer open/Escape/return
 *   - standalone single-file fixtures (spec s10): every file in
 *     components/ alone in a generated bare host page served by this
 *     tool (no fixture files in the repo), canonical example mount,
 *     light and OS-dark repeats; defined, rendered non-empty, emoji
 *     scan, overflow, network exactly fixture + component file
 *     (favicon counted as harness), thumbnail screenshot
 *   - design variants (R-30): product-card and market-header eight
 *     manifest-enum identities each render their shadow marker with
 *     no console error and no overflow at both viewports; primary
 *     gesture fires exactly once in two variants per component
 *   - named preflight failures: route page module missing on disk,
 *     detail slug without a component manifest, component file
 *     without a manifest. Those routes/fixtures still run; they are
 *     never silently skipped or passed.
 *   - controls: manifest-derived interaction list from
 *     manifest/components/*.json, bounded execution (up to
 *     MAX_INTERACTIONS_PER_COMPONENT declared interactions per shipped
 *     component at 390x844, grouped by preset page load; click, type
 *     and keyboard gestures, declared multi-step sequences
 *     (steps[]: type/type/submit, toggle/Escape, method call) and
 *     deferred-overlay preview activation before probing; copy
 *     interactions run with granted clipboard permission; presence
 *     asserted for every shipped component; event exactly-once,
 *     detail-key set and declared no-event asserted when the target
 *     resolves to exactly one control, BZC-CTL-001/002/004/006).
 *     Declared vs attempted vs executed vs not-run-bounded (by
 *     reason) print every run; declared is never reported as executed.
 *   - NOT-RUN registry: matrix items not implemented print by name
 *     with reasons every run (see NOT_RUN_MATRIX); bounded
 *     interactions and unimplemented tiers are reported, not hidden,
 *     and do not by themselves fail the gate (recorded deviation from
 *     spec s14.2 until the remaining tiers land).
 *   - one screenshot per cell plus screenshot-manifest.json and
 *     report.json in artifacts/browser-check/ (BZC-SHOT-001, s14.4)
 *   - verify-live: SHA-256 hash compare of the payload file set against
 *     BAZAARUI_LIVE_URL (BZC-LIVE-003), optional bz-build marker check
 *     against BAZAARUI_LIVE_SHA, live smoke subset (BZC-LIVE-004)
 *   - retries: 0 everywhere (spec s14.5). No retry option, no polling
 *     beyond the settle predicate; a wait timeout is a failure.
 *   - exit 0 pass, 1 assertion failure / required not-run, 2 tool error
 *     (spec s14.3). Report is pure ASCII; offending strings are escaped
 *     to U+XXXX notation and truncated (spec s14.4). Zero emoji anywhere
 *     in this file or its output.
 *
 * Playwright is the pinned devDependency; library and showcase stay
 * zero-dependency. Local invocation is not a verdict (workspace law:
 * CI is the only judge); the header labels non-CI runs as such.
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ARTIFACT_DIR = process.env.BAZAARUI_ARTIFACT_DIR
  ? join(ROOT, process.env.BAZAARUI_ARTIFACT_DIR)
  : join(ROOT, 'artifacts', 'browser-check');
const RETRIES = 0; // spec s14.5: zero retries in every tier, no exceptions here
const SETTLE_TIMEOUT_MS = 10_000;
const VIEWPORTS = [
  { name: '390x844', width: 390, height: 844 },
  { name: '1440x900', width: 1440, height: 900 },
];
const MAX_INTERACTIONS_PER_COMPONENT = 4;
const MAX_LINK_HEAD_SWEEP = 300;
const MAX_PRINTED_FAILURES = 200;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

/* ------------------------------------------------------------------ */
/* ASCII report hygiene (spec s14.4)                                   */
/* ------------------------------------------------------------------ */
function ascii(text, max = 200) {
  const escaped = String(text ?? '')
    .replace(/[^\x20-\x7e]/g, (ch) => `U+${ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`)
    .replace(/\s+/g, ' ')
    .trim();
  return escaped.length > max ? `${escaped.slice(0, max)}...` : escaped;
}

/* ------------------------------------------------------------------ */
/* Rendered emoji scanner (BZC-EMO-001/002). The shared scanner module */
/* tools/lib/text-scan.mjs does not exist yet, so the rule lives here  */
/* in one place with self-test vectors; identical source runs in the   */
/* browser. Exclusions are typographic symbols, not pictographs:       */
/* copyright/registered/trademark, double exclamation/question, wavy    */
/* dash, part alternation, arrows, check/cross marks. Bangla script,   */
/* Bengali digits and the taka sign are never flagged.                 */
/* ------------------------------------------------------------------ */
const EMOJI_EXCLUSIONS = new Set([
  0x00a9, 0x00ae, 0x2122, 0x203c, 0x2049, 0x3030, 0x303d,
  0x2194, 0x2195, 0x2196, 0x2197, 0x2198, 0x2199, 0x21a9, 0x21aa,
  0x2934, 0x2935, 0x2713, 0x2714, 0x2716, 0x2718,
]);
const EMOJI_RE_SOURCE = '\\p{Extended_Pictographic}|\\uFE0F|\\u20E3|[\\u{1F3FB}-\\u{1F3FF}]|[\\u{1F1E6}-\\u{1F1FF}]';

function emojiHits(text) {
  const re = new RegExp(EMOJI_RE_SOURCE, 'gu');
  const hits = [];
  for (const match of String(text).matchAll(re)) {
    const cp = match[0].codePointAt(0);
    if (!EMOJI_EXCLUSIONS.has(cp)) hits.push(cp);
  }
  return hits;
}

function scannerSelfTest() {
  const vectors = [
    { text: '\u{1F600}', expectHit: true, label: 'pictograph' },
    { text: '\u2764\uFE0F', expectHit: true, label: 'heart-plus-variation-selector' },
    { text: '\u{1F1E7}\u{1F1E9}', expectHit: true, label: 'regional-indicator-flag' },
    { text: '\u{1F44D}\u{1F3FD}', expectHit: true, label: 'skin-tone-modifier' },
    { text: 'BazaarUI \u09AC\u09BE\u099C\u09BE\u09B0 \u09F3\u09E7\u09E8\u09E9', expectHit: false, label: 'bangla-and-taka' },
    { text: 'Price 1,250 taka, 20% off', expectHit: false, label: 'latin-digits' },
    { text: '\u00A9 2026 BazaarUI \u2713', expectHit: false, label: 'copyright-and-check' },
  ];
  const failures = vectors.filter((v) => (emojiHits(v.text).length > 0) !== v.expectHit);
  return { total: vectors.length, passed: vectors.length - failures.length, failures };
}

/* ------------------------------------------------------------------ */
/* Result collection: every check collects, nothing throws on first    */
/* failure; a cell with three defects reports three failures (s7).     */
/* ------------------------------------------------------------------ */
class Results {
  constructor() {
    this.failures = [];
    this.notRun = [];
    this.notRunBoundedReasons = {};
    this.counts = {
      cellsPlanned: 0, cellsRun: 0, cellsFailed: 0,
      consoleErrors: 0, pageErrors: 0, consoleWarnings: 0,
      failedRequests: 0, requests: 0, externalRequests: 0,
      linksScanned: 0, deadLinks: 0, brokenRoutes: 0, brokenAnchors: 0,
      hostRouteLinks: 0,
      externalLinks: 0, iconsRendered: 0, iconKeysChecked: 0,
      stringsScanned: 0, emojiHits: 0, overflowCellsPass: 0,
      screenshots: 0,
      interactionsDeclared: 0, interactionsAttempted: 0, interactionsExecuted: 0,
      interactionsNotRunBounded: 0, controlPresenceChecked: 0,
      controlFocusFailures: 0, gestureFailures: 0, displayOnlyWithControls: 0,
      axisCellsRun: 0, banglaCellsChecked: 0, banglaFallbackLabelCells: 0,
      unreviewedBanglaHits: 0, bengaliDigitCells: 0, rtlCellsChecked: 0,
      rtlFlipIconsChecked: 0, forcedColorsCellsChecked: 0,
      motionCellsChecked: 0, geometryParityChecks: 0, geometryParitySkipped: 0,
      keyboardJourneysPlanned: 0, keyboardJourneysPassed: 0,
      keyboardTabStops: 0, keyboardRinglessStops: 0,
      keyboardTrapChecks: 0, keyboardFocusReturns: 0,
      standalonePlanned: 0, standaloneRun: 0, standaloneNotRunShard: 0,
      standaloneRequests: 0, standaloneHarnessRequests: 0,
      namedMissingFiles: 0,
      liveFilesCompared: 0, liveHashMismatches: 0,
      designVariantsChecked: 0, designVariantGestures: 0,
    };
  }
  fail(rule, cellId, detail) {
    this.failures.push({ rule, cell: cellId, detail: ascii(detail, 300) });
  }
}

/* ------------------------------------------------------------------ */
/* Manifest loading: fail closed with exit 2 on absence/impurity (s3.1)*/
/* ------------------------------------------------------------------ */
async function loadJson(path) {
  return JSON.parse(await readFile(join(ROOT, path), 'utf8'));
}

async function loadManifests() {
  const routesDoc = await loadJson('showcase/routes.json');
  if (!Array.isArray(routesDoc.routes) || routesDoc.routes.length === 0) {
    throw new Error('showcase/routes.json has no routes[] array');
  }
  const componentFiles = (await readdir(join(ROOT, 'manifest', 'components')))
    .filter((name) => name.endsWith('.json')).sort();
  const components = [];
  for (const file of componentFiles) {
    const manifest = await loadJson(join('manifest', 'components', file));
    if (!manifest.tag || !manifest.slug || !Array.isArray(manifest.interactions)) {
      throw new Error(`manifest/components/${file} is impure: tag/slug/interactions missing`);
    }
    components.push(manifest);
  }
  const iconsDoc = await loadJson('manifest/icons.json');
  const iconKeys = new Set((iconsDoc.entries ?? []).map((entry) => entry.key));
  iconKeys.add('generic');
  iconKeys.add('prod-generic');
  const shippedFiles = (await readdir(join(ROOT, 'components')))
    .filter((name) => name.endsWith('.js')).sort();
  const unreviewedBangla = [];
  const banglaSources = { routes: 0, components: 0, registry: 0 };
  const hasBangla = (value) => /[\u0980-\u09FF]/.test(value);
  const addBangla = (value, source) => {
    const trimmed = String(value).trim();
    if (trimmed.length >= 4 && hasBangla(trimmed)) {
      unreviewedBangla.push(trimmed);
      banglaSources[source] += 1;
    }
  };
  const collectUnreviewed = (node) => {
    if (!node || typeof node !== 'object') return;
    if (typeof node.bn === 'string' && node.bnReview === 'unreviewed') {
      addBangla(node.bn, 'routes');
    }
    for (const value of Object.values(node)) collectUnreviewed(value);
  };
  collectUnreviewed(routesDoc);
  // Component draft catalogs: every bn table value in a component
  // whose BN_REVIEWED is not true is unreviewed draft copy and must
  // never render as final (labelled English fallback instead).
  for (const file of shippedFiles) {
    if (file === 'image-gallery.js') continue; // blocked, no catalog
    const text = await readFile(join(ROOT, 'components', file), 'utf8');
    if (/BN_REVIEWED\s*=\s*true/.test(text)) continue;
    const begin = text.indexOf('bz-strings:begin');
    const end = text.indexOf('bz-strings:end');
    const region = begin >= 0 && end > begin ? text.slice(begin, end) : text;
    const bnAt = region.search(/\bbn\s*:\s*\{/);
    if (bnAt >= 0) {
      const open = region.indexOf('{', bnAt);
      let depth = 0; let close = region.length;
      for (let i = open; i < region.length; i += 1) {
        const ch = region[i];
        if (ch === '"' || ch === "'" || ch === '`') {
          i += 1;
          while (i < region.length && region[i] !== ch) {
            if (region[i] === '\\') i += 1;
            i += 1;
          }
        } else if (ch === '{') depth += 1;
        else if (ch === '}') { depth -= 1; if (depth === 0) { close = i; break; } }
      }
      const body = region.slice(open, close);
      for (const m of body.matchAll(/:\s*(["'`])((?:(?!\1)[^\\]|\\.)*)\1/g)) {
        addBangla(m[2], 'components');
      }
    }
    const sbn = /const SBN\s*=\s*"([^"]*)"\.split/.exec(region);
    if (sbn) for (const value of sbn[1].split('|')) addBangla(value, 'components');
  }
  // Registry Bangla names (groups, components, foundations, patterns).
  try {
    const registry = await readFile(join(ROOT, 'showcase', 'registry.js'), 'utf8');
    for (const m of registry.matchAll(
      /bn:\s*'([^']+)'\s*,\s*bnReview:\s*'unreviewed'/g)) {
      addBangla(m[1], 'registry');
    }
  } catch { /* registry absence fails elsewhere, named */ }
  const declaredEvents = new Set();
  for (const component of components) {
    for (const event of component.events ?? []) declaredEvents.add(event.name);
  }
  return { routesDoc, components, componentFiles: shippedFiles, iconKeys, declaredEvents, unreviewedBangla, banglaSources };
}

/* ------------------------------------------------------------------ */
/* Route plan derived from showcase/routes.json (spec s5, R-05).       */
/* ------------------------------------------------------------------ */
function buildRoutePlan(routesDoc, results) {
  const routes = routesDoc.routes;
  const declaredCount = routesDoc.counts?.concreteRoutes;
  if (typeof declaredCount === 'number' && declaredCount !== routes.length) {
    results.fail('BZC-CELL-000', 'plan',
      `routes.json counts.concreteRoutes=${declaredCount} but routes[] has ${routes.length}`);
  }
  const seen = new Set();
  const plan = [];
  for (const route of routes) {
    if (!route.hash || !route.hash.startsWith('#/')) {
      results.fail('BZC-CELL-000', 'plan', `route ${route.routeId} has no hash route`);
      continue;
    }
    if (seen.has(route.hash)) {
      results.fail('BZC-CELL-000', 'plan', `duplicate route hash ${route.hash}`);
      continue;
    }
    seen.add(route.hash);
    plan.push({
      key: route.slug ?? route.routeId,
      hash: route.hash,
      routeId: route.routeId,
      queryKeys: new Set((route.queryKeys ?? []).map((entry) => entry.key ?? entry)),
    });
  }
  // Derived sample cells (spec s5): search with a query, unknown route,
  // legacy alias, one proposed-component index self-link.
  const proposed = (routesDoc.proposedComponents ?? [])[0];
  plan.push({ key: 'search-query', hash: '#/search?q=cart', routeId: 'search', queryKeys: new Set(['q']) });
  plan.push({ key: 'unknown-route', hash: '#/no-such-route-bzc', routeId: 'unknown', queryKeys: new Set() });
  const alias = (routesDoc.aliases?.exact ?? [])[0];
  if (alias?.alias) plan.push({ key: 'alias-sample', hash: alias.alias, routeId: 'alias', queryKeys: new Set() });
  if (proposed?.indexHref) {
    plan.push({ key: 'proposed-index-link', hash: proposed.indexHref, routeId: 'components-index', queryKeys: new Set(['q']) });
  }
  return plan;
}

function linkRouteIndex(routesDoc) {
  const paths = new Map(); // hash path -> allowed query keys
  const globalKeys = new Set((routesDoc.globalQueryKeys ?? []).map((entry) => entry.key ?? entry));
  for (const route of routesDoc.routes) {
    const path = route.hash.slice(1).split('?')[0];
    paths.set(path, new Set([...globalKeys, ...(route.queryKeys ?? []).map((e) => e.key ?? e)]));
  }
  const shippedSlugs = new Set(
    routesDoc.routes.filter((r) => r.routeId === 'component-detail').map((r) => r.slug));
  const proposedSlugs = new Set((routesDoc.proposedComponents ?? []).map((p) => p.slug));
  const aliasExact = new Set((routesDoc.aliases?.exact ?? []).map((a) => a.alias));
  const sections = new Set(
    (routesDoc.routes.find((r) => r.routeId === 'component-detail')?.queryKeys ?? [])
      .find((e) => (e.key ?? e) === 'section')?.values ?? []);
  /* Host demo routes (spec s7.5 classification): exact absolute-path
     hrefs declared in routes.json hostDemoRoutes, each with its
     manifest source. These are host-app routes a consumer supplies,
     rendered from manifest example data; they are not relative file
     references, so LNK-004 does not HEAD-sweep them. Anything not
     declared here is still swept, and a declaration no cell renders
     is stale and fails (checked after the cells run). */
  const hostDemoRoutes = new Set();
  const hostDemoDuplicates = [];
  for (const entry of routesDoc.hostDemoRoutes?.routes ?? []) {
    if (hostDemoRoutes.has(entry.href)) hostDemoDuplicates.push(entry.href);
    hostDemoRoutes.add(entry.href);
  }
  return { paths, globalKeys, shippedSlugs, proposedSlugs, aliasExact, sections,
    hostDemoRoutes, hostDemoDuplicates };
}

/** Classify one href. Returns null when valid, else {rule, why}. */
function classifyHref(href, index, elementIds) {
  if (href === '' || href === '#' || /^javascript:/i.test(href) || /^data:/i.test(href)) {
    return { rule: 'BZC-LNK-001', why: 'dead link' };
  }
  if (/^(mailto|tel):/i.test(href)) return null;
  if (/^https?:\/\//i.test(href)) {
    const allowed = [
      /^https:\/\/github\.com\/turjaun985123(\/|$)/,
      /^https:\/\/turjaun985123\.github\.io(\/|$)/,
      /^https?:\/\/([^/]+\.)?example\.(com|org|net)(\/|$)/,
    ];
    return allowed.some((re) => re.test(href))
      ? null
      : { rule: 'BZC-LNK-005', why: 'external href not on allowlist' };
  }
  if (href.startsWith('#/')) {
    const [path, query = ''] = href.slice(1).split('?');
    const segments = path.split('/').filter(Boolean);
    // Alias forms: #/components/bz-<slug>, #/components/<slug>/<section>
    if (segments[0] === 'components' && segments.length === 2 && segments[1].startsWith('bz-')) {
      const slug = segments[1].slice(3);
      return index.shippedSlugs.has(slug) || index.proposedSlugs.has(slug)
        ? null : { rule: 'BZC-LNK-002', why: 'bz- alias slug not in manifest' };
    }
    if (segments[0] === 'components' && segments.length === 3) {
      return index.shippedSlugs.has(segments[1]) && index.sections.has(segments[2])
        ? null : { rule: 'BZC-LNK-002', why: 'section-path alias does not resolve' };
    }
    const allowedKeys = index.paths.get(path);
    if (!allowedKeys) return { rule: 'BZC-LNK-002', why: 'hash route not in routes.json' };
    for (const pair of query.split('&').filter(Boolean)) {
      const key = decodeURIComponent(pair.split('=')[0]);
      if (!allowedKeys.has(key)) {
        return { rule: 'BZC-LNK-002', why: `query key ${key} outside closed set for ${path}` };
      }
    }
    return null;
  }
  if (href.startsWith('#')) {
    if (index.aliasExact.has(href)) return null;
    if (href.startsWith('#bz-')) {
      const slug = href.slice(4);
      return index.shippedSlugs.has(slug) || index.proposedSlugs.has(slug)
        ? null : { rule: 'BZC-LNK-003', why: 'bz- anchor slug not in manifest' };
    }
    let id = href.slice(1);
    try { id = decodeURIComponent(id); } catch { /* keep raw */ }
    return elementIds.has(id)
      ? null : { rule: 'BZC-LNK-003', why: 'in-page anchor has no element id' };
  }
  if (index.hostDemoRoutes?.has(href)) return null; // declared host route
  return null; // relative file reference: HEAD sweep checks existence
}

/* ------------------------------------------------------------------ */
/* Static server (gate mode): repo tree only, 127.0.0.1, ephemeral.   */
/* ------------------------------------------------------------------ */
function startServer(fixtures = new Map()) {
  const served = { count: 0 };
  const server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url, 'http://127.0.0.1');
      if (url.pathname === '/favicon.ico') {
        served.count += 1;
        response.writeHead(204, { 'cache-control': 'no-store' });
        response.end();
        return;
      }
      if (fixtures.has(url.pathname)) {
        const body = Buffer.from(fixtures.get(url.pathname), 'utf8');
        served.count += 1;
        response.writeHead(200, {
          'content-type': 'text/html; charset=utf-8',
          'cache-control': 'no-store',
          'content-length': body.length,
        });
        response.end(request.method === 'HEAD' ? undefined : body);
        return;
      }
      const pathname = url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname);
      const filePath = normalize(join(ROOT, pathname));
      if (filePath !== ROOT && !filePath.startsWith(ROOT + sep)) throw new Error('outside root');
      const body = await readFile(filePath);
      served.count += 1;
      response.writeHead(200, {
        'content-type': MIME[extname(filePath)] || 'application/octet-stream',
        'cache-control': 'no-store',
        'content-length': body.length,
      });
      response.end(request.method === 'HEAD' ? undefined : body);
    } catch {
      response.writeHead(404, { 'content-type': 'text/plain' });
      response.end('not found');
    }
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, served, baseUrl: `http://127.0.0.1:${server.address().port}/` });
    });
  });
}

/* ------------------------------------------------------------------ */
/* In-page collection: one evaluate walks light DOM + shadow roots.    */
/* ------------------------------------------------------------------ */
function collectPageState([emojiSource, exclusions, unreviewedBangla = []]) {
  const emojiRe = new RegExp(emojiSource, 'gu');
  const excluded = new Set(exclusions);
  const state = {
    title: document.title,
    h1Count: document.querySelectorAll('h1').length,
    ariaBusy: document.querySelectorAll('[aria-busy="true"]').length,
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
    bodyScrollWidth: document.body ? document.body.scrollWidth : 0,
    links: [],
    elementIds: [],
    svgCount: 0,
    iconMarkedNonSvg: 0,
    iconKeys: [],
    iconProblems: [],
    stringsScanned: 0,
    emojiHitCodepoints: [],
    rootAttrs: {
      lang: document.documentElement.getAttribute('lang'),
      dir: document.documentElement.getAttribute('dir'),
      themeResolved: document.documentElement.getAttribute('data-bz-theme-resolved'),
      numerals: document.documentElement.getAttribute('data-bz-numerals'),
      motion: document.documentElement.getAttribute('data-bz-motion'),
    },
    mounts: { themeValues: [], langValues: [], dirValues: [] },
    unreviewedBanglaHits: [],
    bengaliDigitCount: 0,
    fallbackLabelPresent: false,
    rtlStripPresent: false,
    flipIcons: { total: 0, unflipped: 0 },
    forcedColorsMedia: matchMedia('(forced-colors: active)').matches,
    reducedMotionMedia: matchMedia('(prefers-reduced-motion: reduce)').matches,
    runningAnimations: document.getAnimations
      ? document.getAnimations().filter((a) => a.playState === 'running').length : 0,
    geometry: {},
  };
  const unreviewed = new Set(unreviewedBangla);
  // Placeholder templates ("{count} ...") match rendered text with
  // the placeholder substituted; stable fragments must be present.
  const unreviewedPatterns = unreviewedBangla
    .filter((entry) => entry.includes('{'))
    .map((entry) => new RegExp(`^${entry
      .replace(/[.*+?^$()|[\]\\]/g, '\\$&')
      .replace(/\{[a-zA-Z]+\}/g, '.+')}$`));
  const box = (el) => {
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return { width: Math.round(rect.width), height: Math.round(rect.height) };
  };
  state.geometry = {
    header: box(document.querySelector('header')),
    sidebar: box(document.querySelector('#shell-sidebar')),
    toolbar: box(document.querySelector('.bz-detail-toolbar')),
    stage: box(document.querySelector('[data-stage-box]')),
    firstCard: box(document.querySelector('main article')),
    main: box(document.querySelector('main')),
    h1: box(document.querySelector('main h1, h1')),
  };
  for (const mount of document.querySelectorAll('[data-bz-mount]')) {
    const exempt = new Set(String(mount.getAttribute('data-bz-mount-exempt') || '').split(/\s+/));
    if (!exempt.has('theme') && mount.hasAttribute('theme')) {
      state.mounts.themeValues.push(mount.getAttribute('theme'));
    }
    if (!exempt.has('lang') && mount.hasAttribute('lang')) {
      state.mounts.langValues.push(mount.getAttribute('lang'));
    }
    if (!exempt.has('dir') && mount.hasAttribute('dir')) {
      state.mounts.dirValues.push(mount.getAttribute('dir'));
    }
  }
  const scanText = (text, where) => {
    if (!text) return;
    state.stringsScanned += 1;
    const trimmed = String(text).replace(/\s+/g, ' ').trim();
    if ((unreviewed.has(trimmed)
        || unreviewedPatterns.some((re) => re.test(trimmed)))
        && state.unreviewedBanglaHits.length < 10) {
      state.unreviewedBanglaHits.push(trimmed.slice(0, 80));
    }
    state.bengaliDigitCount += (String(text).match(/[\u09E6-\u09EF]/g) || []).length;
    if (/not yet reviewed|shown in English|Bangla translation is/i.test(trimmed)) {
      state.fallbackLabelPresent = true;
    }
    if (/RTL test mode|layout is mirrored|not an Arabic or Urdu/i.test(trimmed)) {
      state.rtlStripPresent = true;
    }
    for (const match of String(text).matchAll(emojiRe)) {
      const cp = match[0].codePointAt(0);
      if (!excluded.has(cp) && state.emojiHitCodepoints.length < 20) {
        state.emojiHitCodepoints.push({ cp, where });
      }
    }
  };
  scanText(document.title, 'document.title');
  const walk = (root, depth) => {
    if (depth > 12) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const parentTag = node.parentElement?.tagName;
      if (parentTag !== 'SCRIPT' && parentTag !== 'STYLE') scanText(node.textContent, 'text');
    }
    for (const element of root.querySelectorAll('*')) {
      if (element.id) state.elementIds.push(element.id);
      for (const attr of ['aria-label', 'title', 'placeholder', 'alt']) {
        if (element.hasAttribute?.(attr)) scanText(element.getAttribute(attr), attr);
      }
      if ((element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') && element.value) {
        scanText(element.value, 'input.value');
      }
      if (element.tagName === 'A' && element.hasAttribute('href')) {
        state.links.push({
          href: element.getAttribute('href'),
          target: element.getAttribute('target'),
          rel: element.getAttribute('rel') ?? '',
        });
      }
      const iconKey = element.getAttribute?.('data-icon');
      if (iconKey !== null && iconKey !== undefined) {
        if (element.tagName.toLowerCase() !== 'svg') state.iconMarkedNonSvg += 1;
        else state.iconKeys.push(iconKey);
      }
      if (element.tagName.toLowerCase() === 'svg') {
        state.svgCount += 1;
        if (element.classList?.contains('flip-rtl')) {
          state.flipIcons.total += 1;
          const transform = getComputedStyle(element).transform;
          if (!transform || transform === 'none' || !/matrix\(-1/.test(transform)) {
            state.flipIcons.unflipped += 1;
          }
        }
        const viewBox = element.getAttribute('viewBox');
        if (!viewBox || !/^0 0 \d+(\.\d+)? \d+(\.\d+)?$/.test(viewBox)) {
          state.iconProblems.push(`svg viewBox=${viewBox ?? 'missing'}`);
        }
        const decorative = element.getAttribute('aria-hidden') === 'true'
          && element.getAttribute('focusable') === 'false';
        const informative = element.getAttribute('role') === 'img'
          && Boolean(element.getAttribute('aria-label') || element.querySelector('title'));
        if (!decorative && !informative) {
          state.iconProblems.push(`svg aria treatment missing data-icon=${iconKey ?? 'none'}`);
        }
        for (const banned of ['text', 'image', 'use', 'foreignObject']) {
          if (element.querySelector(banned)) {
            state.iconProblems.push(`svg contains <${banned}> data-icon=${iconKey ?? 'none'}`);
          }
        }
        if (element.hasAttribute('href') || element.querySelector('[href]')) {
          state.iconProblems.push(`svg carries href data-icon=${iconKey ?? 'none'}`);
        }
      }
      if (element.shadowRoot) walk(element.shadowRoot, depth + 1);
    }
  };
  walk(document, 0);
  return state;
}

/* ------------------------------------------------------------------ */
/* One cell: cold load, settle, assert, screenshot. Collects failures. */
/* ------------------------------------------------------------------ */
async function runCell(browser, baseUrl, route, viewport, ctx, screenshotManifest, options = {}) {
  const { results, linkIndex, iconKeys, relativeHrefs } = ctx;
  const cellId = options.cellId
    ?? `core/${route.key}/${viewport.name}/light-en-default-ltr-reduce-none`;
  results.counts.cellsRun += 1;
  if (options.tier) results.counts.axisCellsRun += 1;
  const failuresBefore = results.failures.length;
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    colorScheme: options.context?.colorScheme ?? 'light',
    reducedMotion: options.context?.reducedMotion ?? 'reduce',
    forcedColors: options.context?.forcedColors ?? 'none',
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(SETTLE_TIMEOUT_MS);
  const consoleErrors = [];
  const consoleWarnings = [];
  const pageErrors = [];
  const failedRequests = [];
  const origin = new URL(baseUrl).origin;
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
    if (message.type() === 'warning') consoleWarnings.push(message.text());
  });
  page.on('pageerror', (error) => pageErrors.push(String(error)));
  page.on('requestfailed', (request) => failedRequests.push(request.url()));
  page.on('response', (response) => {
    if (response.status() >= 400) failedRequests.push(`${response.status()} ${response.url()}`);
  });
  page.on('request', (request) => {
    results.counts.requests += 1;
    const url = request.url();
    if (/^(data|blob):/.test(url) || request.resourceType() === 'font'
      || request.resourceType() === 'websocket') {
      results.fail('BZC-NET-002', cellId, `${request.resourceType()} request ${url.slice(0, 120)}`);
    } else if (new URL(url).origin !== origin) {
      results.counts.externalRequests += 1;
      results.fail('BZC-NET-001', cellId, `external request ${url.slice(0, 160)}`);
    }
  });
  try {
    const cellHash = options.query
      ? `${route.hash}${route.hash.includes('?') ? '&' : '?'}${options.query}`
      : route.hash;
    await page.goto(new URL(cellHash, baseUrl).href, { waitUntil: 'domcontentloaded' });
    /* Settle (spec s7.10): network idle for 500ms, then heading
       present and nothing aria-busy. h1 alone fires while async
       content (search index, controls module) is still in flight,
       which made geometry parity a race. Timeout is a failure. */
    try {
      await page.waitForLoadState('networkidle', { timeout: SETTLE_TIMEOUT_MS });
    } catch {
      results.fail('BZC-CELL-001', cellId,
        `settle predicate timeout after ${SETTLE_TIMEOUT_MS}ms: network idle 500ms (spec s7.10)`);
    }
    try {
      await page.waitForFunction(
        () => document.querySelector('main h1, h1')
          && document.querySelectorAll('[aria-busy="true"]').length === 0,
        null,
        { timeout: SETTLE_TIMEOUT_MS },
      );
    } catch {
      results.fail('BZC-CELL-001', cellId,
        `settle predicate timeout after ${SETTLE_TIMEOUT_MS}ms: h1 present and no aria-busy`);
    }
    if (options.expect?.animationsSettled || options.expect?.animationsWait) {
      await page.waitForFunction(
        () => !document.getAnimations
          || document.getAnimations().every((a) => a.playState !== 'running'),
        null,
        { timeout: 2000 },
      ).catch(() => { /* running count asserted from state below */ });
    }
    const state = await page.evaluate(collectPageState,
      [EMOJI_RE_SOURCE, [...EMOJI_EXCLUSIONS], ctx.unreviewedBangla ?? []]);
    state.viewportName = viewport.name;
    if (!options.tier && ctx.geometry) {
      ctx.geometry.set(`${route.hash}|${viewport.name}`, state.geometry);
    }
    if (options.expect) assertAxisExpectations(state, options.expect, cellId, route, ctx);

    if (state.h1Count !== 1) {
      results.fail('BZC-CELL-001', cellId, `h1 count=${state.h1Count}, expected exactly 1`);
    }
    if (!state.title) results.fail('BZC-CELL-001', cellId, 'document title empty');
    if (state.ariaBusy > 0) {
      results.fail('BZC-CELL-001', cellId, `route stuck loading: aria-busy count=${state.ariaBusy}`);
    }

    const excess = Math.max(state.scrollWidth, state.bodyScrollWidth) - state.clientWidth;
    if (excess > 1) {
      results.fail('BZC-GEO-001', cellId,
        `scrollWidth=${state.scrollWidth} bodyScrollWidth=${state.bodyScrollWidth} clientWidth=${state.clientWidth} excess=${excess}px`);
    } else {
      results.counts.overflowCellsPass += 1;
    }

    results.counts.stringsScanned += state.stringsScanned;
    results.counts.emojiHits += state.emojiHitCodepoints.length;
    for (const hit of state.emojiHitCodepoints) {
      results.fail('BZC-EMO-001', cellId,
        `rendered emoji U+${hit.cp.toString(16).toUpperCase().padStart(4, '0')} in ${hit.where}`);
    }

    results.counts.iconsRendered += state.svgCount;
    results.counts.iconKeysChecked += state.iconKeys.length;
    if (state.svgCount === 0) {
      results.fail('BZC-ICO-001', cellId, 'no inline SVG rendered on route');
    }
    if (state.iconMarkedNonSvg > 0) {
      results.fail('BZC-ICO-001', cellId, `data-icon on non-svg elements=${state.iconMarkedNonSvg}`);
    }
    for (const key of state.iconKeys) {
      if (!iconKeys.has(key)) {
        results.fail('BZC-ICO-006', cellId, `data-icon key not in manifest/icons.json: ${key}`);
      }
    }
    for (const problem of [...new Set(state.iconProblems)].slice(0, 10)) {
      const rule = problem.includes('viewBox') ? 'BZC-ICO-002'
        : problem.includes('aria') ? 'BZC-ICO-003' : 'BZC-ICO-004';
      results.fail(rule, cellId, problem);
    }

    const elementIds = new Set(state.elementIds);
    results.counts.linksScanned += state.links.length;
    for (const link of state.links) {
      const verdict = classifyHref(link.href, linkIndex, elementIds);
      if (verdict) {
        if (verdict.rule === 'BZC-LNK-001') results.counts.deadLinks += 1;
        if (verdict.rule === 'BZC-LNK-002') results.counts.brokenRoutes += 1;
        if (verdict.rule === 'BZC-LNK-003') results.counts.brokenAnchors += 1;
        if (verdict.rule === 'BZC-LNK-005') results.counts.externalLinks += 1;
        results.fail(verdict.rule, cellId, `href=${link.href} ${verdict.why}`);
      }
      if (link.target === '_blank' && !/\b(noopener|noreferrer)\b/.test(link.rel)) {
        results.fail('BZC-LNK-005', cellId, `target=_blank without rel=noopener href=${link.href}`);
      }
      if (link.href && linkIndex.hostDemoRoutes?.has(link.href)) {
        results.counts.hostRouteLinks += 1;
        ctx.hostRoutesSeen?.add(link.href);
      } else if (link.href && !link.href.startsWith('#') && !/^[a-z][a-z0-9+.-]*:/i.test(link.href)) {
        relativeHrefs.add(link.href);
      }
    }

    const shotName = `${cellId.replaceAll('/', '--')}--viewport.png`;
    const shotPath = join(ARTIFACT_DIR, shotName);
    await page.screenshot({ path: shotPath });
    const shotBytes = await readFile(shotPath);
    results.counts.screenshots += 1;
    screenshotManifest.push({
      file: shotName, cell: cellId, route: route.hash, viewport: viewport.name,
      deviceScaleFactor: 1, kind: 'viewport', bytes: shotBytes.length,
      sha256: createHash('sha256').update(shotBytes).digest('hex'),
    });
  } catch (error) {
    results.fail('BZC-CELL-001', cellId, `cell error: ${error.message}`);
  } finally {
    results.counts.consoleErrors += consoleErrors.length;
    results.counts.pageErrors += pageErrors.length;
    results.counts.consoleWarnings += consoleWarnings.length;
    results.counts.failedRequests += failedRequests.length;
    for (const message of consoleErrors.slice(0, 5)) {
      results.fail('BZC-ERR-001', cellId, `console error: ${message}`);
    }
    for (const message of pageErrors.slice(0, 5)) {
      results.fail('BZC-ERR-002', cellId, `page error: ${message}`);
    }
    for (const message of consoleWarnings.slice(0, 5)) {
      results.fail('BZC-ERR-003', cellId, `console warning (REVIEW, no allowlist): ${message}`);
    }
    for (const message of failedRequests.slice(0, 5)) {
      results.fail('BZC-ERR-004', cellId, `failed request: ${message}`);
    }
    if (results.failures.length > failuresBefore) results.counts.cellsFailed += 1;
    await context.close();
  }
}

/* ------------------------------------------------------------------ */
/* Matrix B tiers: axis cells, keyboard journeys, standalone fixtures, */
/* named preflight failures, NOT-RUN registry.                         */
/* ------------------------------------------------------------------ */
const NOT_RUN_MATRIX = [
  ['geometry-sweep-13-widths', 'spec s6.4 resize sweep and 320/1023/1024 cold spots not implemented; gate viewports only'],
  ['text-scaling-and-zoom-cells', 'spec s6.4 root-font 130/200 percent and 720x450 zoom cells not implemented'],
  ['print-capture', 'spec s6.4 print A4 capture not implemented; print is not a ratified gate'],
  ['named-geometry-and-target-size', 'BZC-GEO-002/003/004 named geometry, 44px targets, one-sticky-bar not implemented'],
  ['aria-snapshot-assertions', 'BZC-CELL-002 aria snapshots not implemented; no screen-reader claim'],
  ['icon-stroke-size-flip-set-equality', 'BZC-ICO-005 stroke/size and BZC-ICO-008 full flip-set equality not implemented; flip transform sampled in RTL cells'],
  ['unknown-icon-fixtures', 'BZC-ICO-007 bogus icon-key fixtures not implemented'],
  ['invalid-value-fixtures', 'spec s8.3 invalid attribute fixtures not implemented'],
  ['standalone-rich-mounts', 'BZC-ONE-002 rich preset mounts not implemented; canonical example mount light and dark only'],
  ['standalone-interactions', 'BZC-ONE-005 interactions on standalone mounts not implemented; detail-route controls only'],
  ['cancelable-veto-and-controlled', 'BZC-CTL-005 veto half and BZC-CTL-008 controlled contract not implemented'],
  ['named-journeys-j1-j8', 'spec s8.4 composed journeys not implemented except keyboard/overlay journeys below'],
  ['contact-sheet-dsf2', 'BZC-SHOT-002 verdict contact sheet at DSF 2 not assembled; per-cell DSF 1 captures only'],
  ['merge-mode', 'spec s3.3 shard merge/completeness mode not implemented; shard runs print pending-merge'],
  ['extended-tier-flag', 'no --tier flag; axis tiers run in the default gate invocation'],
  ['live-axis-smoke', 'verify-live smoke stays light English; dark/Bangla live cells (BZC-LIVE-004) and fresh-download standalone (BZC-LIVE-005) not implemented'],
  ['cvd-simulation', 'colour-vision simulation captures not implemented; labelled simulation only when added'],
  ['focus-ring-pixel-sampling', 'BZC-KEY-006 pixel sampling and BZC-KEY-008 pointer-focus ring not implemented; computed ring sampled on tab walk'],
];

function noteNotRunBounded(results, reason) {
  results.counts.interactionsNotRunBounded += 1;
  results.notRunBoundedReasons[reason] = (results.notRunBoundedReasons[reason] ?? 0) + 1;
}

async function fileExists(relPath) {
  try {
    await readFile(join(ROOT, relPath));
    return true;
  } catch {
    return false;
  }
}

/**
 * Named preflight failures (never silent skips): a route whose page
 * module is absent, a detail slug with no component manifest, and a
 * component file with no manifest are each a named failure here, and
 * their route/fixture cells still run and fail on their own evidence.
 */
async function preflightNamedFailures(routesDoc, components, componentFiles, results) {
  const manifestSlugs = new Set(components.map((c) => c.slug));
  for (const route of routesDoc.routes) {
    if (route.module && route.module !== 'shell' && !(await fileExists(route.module))) {
      results.counts.namedMissingFiles += 1;
      results.fail('BZC-CELL-002', `preflight/${route.slug ?? route.routeId}`,
        `route ${route.hash} page module missing on disk: ${route.module}`);
    }
    if (route.routeId === 'component-detail' && !manifestSlugs.has(route.slug)) {
      results.counts.namedMissingFiles += 1;
      results.fail('BZC-CELL-002', `preflight/${route.slug}`,
        `component detail route ${route.hash} has no manifest/components/${route.slug}.json`);
    }
  }
  for (const file of componentFiles) {
    const slug = file.replace(/\.js$/, '');
    if (!manifestSlugs.has(slug)) {
      results.counts.namedMissingFiles += 1;
      results.fail('BZC-ONE-000', `preflight/${slug}`,
        `component file components/${file} has no manifest; standalone fixture still runs and its rendered output is scanned`);
    }
  }
  for (const component of components) {
    const file = component.file ?? `${component.slug}.js`;
    if (!(await fileExists(join('components', file)))) {
      results.counts.namedMissingFiles += 1;
      results.fail('BZC-ONE-000', `preflight/${component.slug}`,
        `manifest declares components/${file} but the file is missing on disk`);
    }
  }
}

/** Sampled routes S (spec s6.3), resolved from the derived plan. */
function sampledRoutes(plan, results) {
  const wanted = [
    '#/', '#/components', '#/components/product-card', '#/components/cart-drawer',
    '#/foundations/colour', '#/foundations/icons', '#/patterns/results-page',
    '#/search?q=cart',
  ];
  const sampled = [];
  for (const hash of wanted) {
    const route = plan.find((r) => r.hash === hash);
    if (!route) {
      results.fail('BZC-CELL-000', 'plan', `sampled route ${hash} not derived from routes.json`);
      results.notRun.push({ item: `sampled-route ${hash}`, reason: 'not in routes.json plan' });
    } else {
      sampled.push(route);
    }
  }
  return sampled;
}

function axisCellPlan(sampled) {
  const [phone, desktop] = VIEWPORTS;
  const tiers = [
    { tier: 'dark', label: 'dark-en-default-ltr-reduce-none', viewports: VIEWPORTS,
      query: 'theme=dark', context: { colorScheme: 'dark', reducedMotion: 'reduce' },
      expect: { themeResolved: 'dark', mountTheme: 'dark', geometryParity: 'BZC-GEO-007' } },
    { tier: 'system-dark', label: 'systemdark-en-default-ltr-reduce-none', viewports: [phone],
      query: 'theme=system', context: { colorScheme: 'dark', reducedMotion: 'reduce' },
      expect: { themeResolved: 'dark', mountTheme: 'dark' } },
    { tier: 'bangla-fallback', label: 'light-bn-default-ltr-reduce-none', viewports: [phone],
      query: 'lang=bn', context: { colorScheme: 'light', reducedMotion: 'reduce' },
      expect: { lang: 'bn', mountLang: 'bn', noUnreviewedBangla: true } },
    { tier: 'bangla-beng-numerals', label: 'light-bn-beng-ltr-reduce-none', viewports: [phone],
      query: 'lang=bn&numerals=beng', context: { colorScheme: 'light', reducedMotion: 'reduce' },
      expect: { lang: 'bn', numerals: 'beng', bengaliDigits: true, noUnreviewedBangla: true } },
    { tier: 'english-beng-numerals', label: 'light-en-beng-ltr-reduce-none', viewports: [desktop],
      query: 'numerals=beng', context: { colorScheme: 'light', reducedMotion: 'reduce' },
      expect: { numerals: 'beng', bengaliDigits: true } },
    { tier: 'rtl-test', label: 'light-en-default-rtl-reduce-none', viewports: [phone],
      query: 'dir=rtl', context: { colorScheme: 'light', reducedMotion: 'reduce' },
      expect: { dir: 'rtl', mountDir: 'rtl', rtlLabelled: true } },
    { tier: 'bangla-rtl-test', label: 'light-bn-default-rtl-reduce-none', viewports: [phone],
      query: 'lang=bn&dir=rtl', context: { colorScheme: 'light', reducedMotion: 'reduce' },
      expect: { lang: 'bn', dir: 'rtl', rtlLabelled: true, noUnreviewedBangla: true } },
    { tier: 'forced-colors-light', label: 'light-en-default-ltr-reduce-forced', viewports: [desktop],
      query: '', context: { colorScheme: 'light', reducedMotion: 'reduce', forcedColors: 'active' },
      expect: { forcedColors: true, geometryParity: 'BZC-GEO-006' } },
    { tier: 'forced-colors-dark', label: 'dark-en-default-ltr-reduce-forced', viewports: [phone],
      query: 'theme=dark', context: { colorScheme: 'dark', reducedMotion: 'reduce', forcedColors: 'active' },
      expect: { forcedColors: true, themeResolved: 'dark' } },
    { tier: 'motion-reduce-explicit', label: 'light-en-default-ltr-reduce-none', viewports: [phone],
      query: 'motion=reduce', context: { colorScheme: 'light', reducedMotion: 'reduce' },
      expect: { motionChosen: 'reduce', reducedMotionMedia: true, animationsSettled: true } },
    { tier: 'motion-system-reduce', label: 'light-en-default-ltr-systemreduce-none', viewports: [phone],
      query: 'motion=system', context: { colorScheme: 'light', reducedMotion: 'reduce' },
      expect: { motionChosen: 'system', reducedMotionMedia: true, animationsSettled: true } },
    { tier: 'motion-on', label: 'light-en-default-ltr-motionon-none', viewports: VIEWPORTS,
      query: 'motion=system', context: { colorScheme: 'light', reducedMotion: 'no-preference' },
      expect: { motionChosen: 'system', reducedMotionMedia: false, animationsWait: true } },
  ];
  const cells = [];
  for (const tier of tiers) {
    for (const viewport of tier.viewports) {
      for (const route of sampled) {
        cells.push({
          route, viewport, tier: tier.tier, label: tier.label,
          query: tier.query, context: tier.context, expect: tier.expect,
          cellId: `${tier.tier}/${route.key}/${viewport.name}/${tier.label}`,
        });
      }
    }
  }
  return cells;
}

function assertAxisExpectations(state, expect, cellId, route, ctx) {
  const { results } = ctx;
  const root = state.rootAttrs;
  const fail = (rule, detail) => results.fail(rule, cellId, detail);
  if (expect.themeResolved && root.themeResolved !== expect.themeResolved) {
    fail('BZC-CELL-003', `resolved theme=${root.themeResolved ?? 'missing'}, expected ${expect.themeResolved} (cell rendered under wrong axis)`);
  }
  if (expect.mountTheme && state.mounts.themeValues.length > 0
    && state.mounts.themeValues.some((v) => v !== expect.mountTheme)) {
    fail('BZC-CELL-003', `mount theme values [${[...new Set(state.mounts.themeValues)].join(',')}], expected all ${expect.mountTheme}`);
  }
  if (expect.lang && root.lang !== expect.lang) {
    fail('BZC-CELL-003', `root lang=${root.lang ?? 'missing'}, expected ${expect.lang}`);
  }
  if (expect.mountLang && state.mounts.langValues.length > 0
    && state.mounts.langValues.some((v) => v !== expect.mountLang)) {
    fail('BZC-CELL-003', `mount lang values [${[...new Set(state.mounts.langValues)].join(',')}], expected all ${expect.mountLang}`);
  }
  if (expect.noUnreviewedBangla) {
    results.counts.banglaCellsChecked += 1;
    results.counts.unreviewedBanglaHits += state.unreviewedBanglaHits.length;
    for (const hit of state.unreviewedBanglaHits.slice(0, 5)) {
      fail('BZC-CELL-003', `unreviewed Bangla string rendered verbatim: ${hit}`);
    }
    if (state.fallbackLabelPresent) results.counts.banglaFallbackLabelCells += 1;
    if (route.routeId === 'component-detail' && !state.fallbackLabelPresent) {
      fail('BZC-CELL-003', 'Bangla detail cell has no labelled English fallback note');
    }
  }
  if (expect.numerals && root.numerals !== expect.numerals) {
    fail('BZC-CELL-003', `root numerals=${root.numerals ?? 'missing'}, expected ${expect.numerals}`);
  }
  if (expect.bengaliDigits) {
    results.counts.bengaliDigitCells += 1;
    if (state.bengaliDigitCount === 0) {
      fail('BZC-CELL-003', 'numerals=beng cell rendered zero Bengali digits U+09E6..U+09EF');
    }
  }
  if (expect.dir && root.dir !== expect.dir) {
    fail('BZC-CELL-003', `root dir=${root.dir ?? 'missing'}, expected ${expect.dir}`);
  }
  if (expect.mountDir && state.mounts.dirValues.length > 0
    && state.mounts.dirValues.some((v) => v !== expect.mountDir)) {
    fail('BZC-CELL-003', `mount dir values [${[...new Set(state.mounts.dirValues)].join(',')}], expected all ${expect.mountDir}`);
  }
  if (expect.rtlLabelled) {
    results.counts.rtlCellsChecked += 1;
    if (!/\(RTL test\)$/.test(state.title)) {
      fail('BZC-CELL-003', `RTL test-mode title suffix missing: title=${state.title}`);
    }
    if (!state.rtlStripPresent) {
      fail('BZC-CELL-003', 'RTL test-mode strip text not rendered (labelled test mode required)');
    }
    results.counts.rtlFlipIconsChecked += state.flipIcons.total;
    if (state.flipIcons.unflipped > 0) {
      fail('BZC-ICO-008', `flip-rtl icons without computed flip transform: ${state.flipIcons.unflipped}/${state.flipIcons.total}`);
    }
  }
  if (expect.forcedColors) {
    results.counts.forcedColorsCellsChecked += 1;
    if (!state.forcedColorsMedia) {
      fail('BZC-GEO-006', 'forced-colors emulation not active in cell (matchMedia false)');
    }
  }
  if (expect.motionChosen && root.motion !== expect.motionChosen) {
    fail('BZC-GEO-008', `root motion=${root.motion ?? 'missing'}, expected chosen ${expect.motionChosen}`);
  }
  if (expect.reducedMotionMedia !== undefined
    && state.reducedMotionMedia !== expect.reducedMotionMedia) {
    fail('BZC-GEO-008', `prefers-reduced-motion match=${state.reducedMotionMedia}, expected ${expect.reducedMotionMedia}`);
  }
  if (expect.animationsSettled) {
    results.counts.motionCellsChecked += 1;
    if (state.runningAnimations > 0) {
      fail('BZC-GEO-008', `running animations after settle in reduced-motion cell: ${state.runningAnimations}`);
    }
  }
  if (expect.geometryParity && ctx.geometry) {
    const reference = ctx.geometry.get(`${route.hash}|${state.viewportName}`);
    if (!reference) results.counts.geometryParitySkipped += 1;
    if (reference) {
      results.counts.geometryParityChecks += 1;
      /* Spec s7.8 boxes: header, sidebar, toolbar, first card row,
         stage frame (plus h1). Full main height is not a parity box:
         under forced colors, cumulative border/wrap differences over
         a 15k-70k px documentation page are legitimate, while a named
         box shifting is a defect. Dark (GEO-007) additionally holds
         main height, since a theme must not change layout at all. */
      for (const part of ['header', 'sidebar', 'toolbar', 'stage', 'firstCard', 'h1', 'main']) {
        const a = reference[part];
        const b = state.geometry[part];
        if (!a && !b) continue;
        if (!a || !b) {
          fail(expect.geometryParity, `${part} geometry present in ${b ? 'this cell only' : 'light core cell only'}`);
          continue;
        }
        const heightCounts = part !== 'main' || expect.geometryParity === 'BZC-GEO-007';
        if (Math.abs(a.width - b.width) > 1
          || (heightCounts && Math.abs(a.height - b.height) > 1)) {
          fail(expect.geometryParity, `${part} geometry ${b.width}x${b.height} differs from light core cell ${a.width}x${a.height} by more than 1px`);
        }
      }
    }
  }
}

/* ------------------------------------------------------------------ */
/* Keyboard journeys (spec s9): tab order sanity, focus ring sample,   */
/* dialog/drawer trap, Escape closes topmost, focus return.            */
/* ------------------------------------------------------------------ */
async function focusedDescriptor(page) {
  return page.evaluate(() => {
    let el = document.activeElement;
    const chain = [];
    while (el?.shadowRoot?.activeElement) {
      chain.push(el.tagName.toLowerCase());
      el = el.shadowRoot.activeElement;
    }
    if (!el || el === document.body) return { body: true, chain };
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    /* Focus rings are not always painted on the focused element:
       stretched-link titles paint on ::after, and framed inputs
       paint on a :focus-within frame ancestor. Sample those exact
       carriers (bounded ancestor size, same shadow root) so a real
       ring counts and an unrelated card shadow does not. */
    let ringShadow = style.boxShadow;
    let ringOutlineWidth = style.outlineWidth;
    let ringOutlineStyle = style.outlineStyle;
    const consider = (candidate) => {
      if (ringShadow === 'none' && candidate.boxShadow !== 'none') {
        ringShadow = candidate.boxShadow;
      }
      if (parseFloat(candidate.outlineWidth) > parseFloat(ringOutlineWidth || 0)
        && candidate.outlineStyle !== 'none') {
        ringOutlineWidth = candidate.outlineWidth;
        ringOutlineStyle = candidate.outlineStyle;
      }
    };
    consider(getComputedStyle(el, '::after'));
    consider(getComputedStyle(el, '::before'));
    let ancestor = el.parentElement;
    for (let depth = 0; ancestor && depth < 4; depth += 1) {
      const aRect = ancestor.getBoundingClientRect();
      if (ancestor.matches(':focus-within')
        && aRect.height <= rect.height + 40
        && aRect.width <= rect.width + 180) {
        consider(getComputedStyle(ancestor));
      }
      ancestor = ancestor.parentElement;
    }
    /* Composed ancestry: el.closest() stops at a shadow boundary, so
       focus inside a component shadow root inside an open dialog
       (e.g. bz-search-bar in the search dialog) counted as escaped.
       Walk parentElement, crossing each shadow root to its host;
       focus truly outside the dialog still finds no dialog ancestor,
       and body focus already returned above. */
    let inDialog = false;
    let inDrawer = false;
    for (let node = el; node; node = node.parentElement
      || node.getRootNode?.()?.host || null) {
      if (node.matches?.('dialog[open]')) inDialog = true;
      if (node.id === 'shell-drawer') inDrawer = true;
    }
    return {
      body: false,
      chain,
      tag: el.tagName.toLowerCase(),
      text: (el.getAttribute('aria-label') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60),
      inDialog,
      inDrawer,
      width: Math.round(rect.width),
      height: Math.round(rect.height),
      outlineWidth: ringOutlineWidth,
      outlineStyle: ringOutlineStyle,
      boxShadow: ringShadow,
    };
  });
}

async function keyboardJourney(browser, baseUrl, viewport, results) {
  const cellId = `keyboard/home/${viewport.name}/journeys`;
  results.counts.keyboardJourneysPlanned += 1;
  const failuresBefore = results.failures.length;
  const context = await browser.newContext({
    viewport: { width: viewport.width, height: viewport.height },
    colorScheme: 'light',
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  page.setDefaultTimeout(SETTLE_TIMEOUT_MS);
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e)));
  try {
    await page.goto(new URL('#/', baseUrl).href, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(
      () => document.querySelector('main h1, h1')
        && document.querySelectorAll('[aria-busy="true"]').length === 0,
      null,
      { timeout: SETTLE_TIMEOUT_MS },
    ).catch(() => {
      results.fail('BZC-KEY-000', cellId, 'home route did not settle for keyboard journey');
    });
    const positiveTabindex = await page.evaluate(() => {
      let count = 0;
      const walk = (root) => {
        for (const el of root.querySelectorAll('[tabindex]')) {
          if (Number(el.getAttribute('tabindex')) > 0) count += 1;
        }
        for (const el of root.querySelectorAll('*')) {
          if (el.shadowRoot) walk(el.shadowRoot);
        }
      };
      walk(document);
      return count;
    });
    if (positiveTabindex > 0) {
      results.fail('BZC-KEY-002', cellId, `positive tabindex count=${positiveTabindex}, expected 0`);
    }
    // Tab walk: first stops are skip links, focus never lost to body,
    // ring computed on sampled stops.
    const stops = [];
    for (let i = 0; i < 30; i += 1) {
      await page.keyboard.press('Tab');
      const stop = await focusedDescriptor(page);
      stops.push(stop);
      if (stop.body) {
        results.fail('BZC-KEY-004', cellId, `focus lost to body at tab stop ${i + 1}`);
        break;
      }
    }
    results.counts.keyboardTabStops += stops.filter((s) => !s.body).length;
    const firstTwo = stops.slice(0, 2).map((s) => s.text);
    if (!firstTwo.every((text) => /^Skip to/.test(text))) {
      results.fail('BZC-KEY-001', cellId,
        `first two tab stops are [${firstTwo.join(' | ')}], expected skip links`);
    }
    const ringless = stops.filter((s) => !s.body
      && !(parseFloat(s.outlineWidth) >= 2 && s.outlineStyle !== 'none')
      && s.boxShadow === 'none');
    results.counts.keyboardRinglessStops += ringless.length;
    if (ringless.length > 0) {
      results.fail('BZC-KEY-005', cellId,
        `${ringless.length}/${stops.length} tab stops compute no focus ring (first: ${ringless[0].tag} "${ringless[0].text}")`);
    }
    // Escape with nothing open changes nothing.
    const beforeEscape = await focusedDescriptor(page);
    await page.keyboard.press('Escape');
    const afterEscape = await focusedDescriptor(page);
    if (beforeEscape.text !== afterEscape.text || afterEscape.body) {
      results.fail('BZC-KEY-011', cellId, 'Escape with no overlay open moved focus');
    }

    // Search dialog: trap, Escape closes topmost, focus returns.
    const searchBtn = page.locator('.search-entry').first();
    await searchBtn.focus();
    await page.keyboard.press('Enter');
    const dialogOpen = await page.evaluate(
      () => Boolean(document.querySelector('.search-dialog[open]')));
    if (!dialogOpen) {
      results.fail('BZC-KEY-009', cellId, 'search dialog did not open from keyboard');
    } else {
      let escapedTrap = 0;
      for (let i = 0; i < 14; i += 1) {
        await page.keyboard.press(i % 5 === 4 ? 'Shift+Tab' : 'Tab');
        const stop = await focusedDescriptor(page);
        if (!stop.inDialog) escapedTrap += 1;
      }
      if (escapedTrap > 0) {
        results.fail('BZC-KEY-009', cellId,
          `focus left search dialog on ${escapedTrap}/14 tab stops while modal`);
      } else {
        results.counts.keyboardTrapChecks += 1;
      }
      await page.keyboard.press('Escape');
      const closed = await page.evaluate(
        () => !document.querySelector('.search-dialog[open]'));
      const returned = await page.evaluate(
        () => document.activeElement?.classList?.contains('search-entry') ?? false);
      if (!closed) results.fail('BZC-KEY-011', cellId, 'Escape did not close search dialog');
      if (!returned) {
        results.fail('BZC-KEY-010', cellId, 'focus did not return to search invoker after Escape');
      } else {
        results.counts.keyboardFocusReturns += 1;
      }
    }

    // Preferences dialog in Bangla mode: labelled fallback asserted.
    await page.goto(new URL('#/?lang=bn', baseUrl).href, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(
      () => document.querySelector('main h1, h1'), null, { timeout: SETTLE_TIMEOUT_MS },
    ).catch(() => {});
    const prefsBtn = page.locator('.prefs-btn').first();
    await prefsBtn.focus();
    await page.keyboard.press('Enter');
    const prefsOpen = await page.evaluate(
      () => Boolean(document.querySelector('.prefs-dialog[open]')));
    if (!prefsOpen) {
      results.fail('BZC-KEY-009', cellId, 'preferences dialog did not open from keyboard');
    } else {
      const panelText = await page.evaluate(
        () => document.querySelector('.prefs-dialog')?.textContent ?? '');
      if (/not yet reviewed in Bangla and are shown in English/.test(panelText)) {
        results.counts.banglaFallbackLabelCells += 1;
      } else {
        results.fail('BZC-CELL-003', cellId,
          'Bangla preferences panel carries no labelled English fallback coverage line');
      }
      await page.keyboard.press('Escape');
      const returned = await page.evaluate(
        () => document.activeElement?.classList?.contains('prefs-btn') ?? false);
      if (!returned) {
        results.fail('BZC-KEY-010', cellId, 'focus did not return to preferences invoker after Escape');
      } else {
        results.counts.keyboardFocusReturns += 1;
      }
    }

    // Shell drawer (narrow viewport form): trap and Escape return.
    if (viewport.width < 1024) {
      await page.goto(new URL('#/', baseUrl).href, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(
        () => document.querySelector('main h1, h1'), null, { timeout: SETTLE_TIMEOUT_MS },
      ).catch(() => {});
      const menuBtn = page.locator('.menu-btn').first();
      await menuBtn.focus();
      await page.keyboard.press('Enter');
      const drawerOpen = await page.evaluate(
        () => !document.querySelector('.drawer-wrap')?.hidden);
      if (!drawerOpen) {
        results.fail('BZC-KEY-009', cellId, 'shell drawer did not open from keyboard');
      } else {
        let escapedTrap = 0;
        for (let i = 0; i < 20; i += 1) {
          await page.keyboard.press('Tab');
          const stop = await focusedDescriptor(page);
          if (!stop.inDrawer) escapedTrap += 1;
        }
        if (escapedTrap > 0) {
          results.fail('BZC-KEY-009', cellId,
            `focus left shell drawer on ${escapedTrap}/20 tab stops while open`);
        } else {
          results.counts.keyboardTrapChecks += 1;
        }
        await page.keyboard.press('Escape');
        const closed = await page.evaluate(
          () => Boolean(document.querySelector('.drawer-wrap')?.hidden));
        const returned = await page.evaluate(
          () => document.activeElement?.classList?.contains('menu-btn') ?? false);
        if (!closed) results.fail('BZC-KEY-011', cellId, 'Escape did not close shell drawer');
        if (!returned) {
          results.fail('BZC-KEY-010', cellId, 'focus did not return to menu invoker after drawer Escape');
        } else {
          results.counts.keyboardFocusReturns += 1;
        }
      }
    }

    // Cart drawer component on the cart pattern: open, Escape, return.
    await page.goto(new URL('#/patterns/cart', baseUrl).href, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(
      () => document.querySelector('[data-open-drawer]'), null,
      { timeout: SETTLE_TIMEOUT_MS },
    ).catch(() => {
      results.fail('BZC-KEY-009', cellId, 'cart pattern open-drawer trigger not rendered');
    });
    const trigger = page.locator('[data-open-drawer]').first();
    if (await trigger.count() > 0) {
      await trigger.focus();
      await page.keyboard.press('Enter');
      const cartOpen = await page.evaluate(() => {
        const host = document.querySelector('bz-cart-drawer');
        return Boolean(host?.hasAttribute('open')
          || host?.shadowRoot?.querySelector('dialog[open]'));
      });
      if (!cartOpen) {
        results.fail('BZC-KEY-009', cellId, 'cart drawer did not open from keyboard trigger');
      } else {
        results.counts.keyboardTrapChecks += 1;
        await page.keyboard.press('Escape');
        await page.waitForFunction(() => {
          const host = document.querySelector('bz-cart-drawer');
          return !host?.shadowRoot?.querySelector('dialog[open]');
        }, null, { timeout: 2000 }).catch(() => {});
        const stillOpen = await page.evaluate(() => {
          const host = document.querySelector('bz-cart-drawer');
          return Boolean(host?.shadowRoot?.querySelector('dialog[open]'));
        });
        if (stillOpen) {
          results.fail('BZC-KEY-011', cellId, 'Escape did not close cart drawer dialog');
        }
        const focusState = await focusedDescriptor(page);
        if (focusState.body) {
          results.fail('BZC-KEY-010', cellId, 'focus lost to body after cart drawer Escape');
        } else {
          results.counts.keyboardFocusReturns += 1;
        }
      }
    }
  } catch (error) {
    results.fail('BZC-KEY-000', cellId, `keyboard journey error: ${error.message}`);
  } finally {
    for (const message of errors.slice(0, 5)) {
      results.fail('BZC-ERR-001', cellId, `console/page error during keyboard journey: ${message}`);
    }
    if (results.failures.length === failuresBefore) {
      results.counts.keyboardJourneysPassed += 1;
    }
    await context.close();
  }
}

/* ------------------------------------------------------------------ */
/* Standalone single-file fixtures (spec s10): generated host pages     */
/* served by this tool; the only product requests allowed are the      */
/* fixture page and the one component file.                            */
/* ------------------------------------------------------------------ */
function escapeHtmlAttr(value) {
  return String(value ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;')
    .replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function fixturePage(component, scheme) {
  const slots = (component.example?.slots ?? [])
    .map((slot) => `<div slot="${escapeHtmlAttr(slot.name)}">Fixture slot content</div>`).join('');
  const properties = JSON.stringify(component.example?.properties ?? [])
    .replace(/<\//g, '<\\/');
  const file = component.file ?? `${component.slug}.js`;
  return '<!doctype html>\n'
    + `<html lang="en"><head><meta charset="utf-8">`
    + `<meta name="viewport" content="width=device-width, initial-scale=1">`
    + `<title>Standalone fixture ${escapeHtmlAttr(component.slug)}</title>`
    + `<style>:root{color-scheme:${scheme}}body{margin:0;font-family:system-ui,sans-serif}</style>`
    + `</head><body><main id="stage"></main>`
    + `<script type="module">\n`
    + `import '/components/${file}';\n`
    + `const host = document.createElement('${component.tag}');\n`
    + `host.setAttribute('data-bzc-fixture', '1');\n`
    + `for (const [name, value] of Object.entries(${JSON.stringify(Object.fromEntries(
      (component.example?.attributes ?? []).map((a) => [a.name, a.value]))).replace(/<\//g, '<\\/')})) {\n`
    + `  host.setAttribute(name, value);\n}\n`
    + `host.innerHTML = ${JSON.stringify(slots).replace(/<\//g, '<\\/')};\n`
    + `document.getElementById('stage').append(host);\n`
    + `for (const prop of ${properties}) { try { host[prop.name] = prop.value; } catch {} }\n`
    + `host.dataset.bzcReady = '1';\n`
    + `</script></body></html>\n`;
}

function buildFixtures(components, componentFiles) {
  const bySlug = new Map(components.map((c) => [c.slug, c]));
  const fixtures = new Map();
  const entries = [];
  for (const file of componentFiles) {
    const slug = file.replace(/\.js$/, '');
    const component = bySlug.get(slug) ?? {
      slug, tag: `bz-${slug}`, file, example: null, manifestMissing: true,
    };
    entries.push(component);
    for (const scheme of ['light', 'dark']) {
      fixtures.set(`/__bzc_fixture__/${slug}-${scheme}.html`, fixturePage(component, scheme));
    }
  }
  return { fixtures, entries };
}

async function runStandalone(browser, baseUrl, entries, ctx, screenshotManifest) {
  const { results, iconKeys } = ctx;
  const viewport = VIEWPORTS[0];
  for (const component of entries) {
    for (const scheme of ['light', 'dark']) {
      const cellId = `standalone/${component.slug}/${viewport.name}/${scheme}-en-default-ltr-reduce-none`;
      results.counts.standalonePlanned += 1;
      if (!shardAssigned(ctx.shard, cellId)) {
        results.counts.standaloneNotRunShard += 1;
        continue;
      }
      results.counts.standaloneRun += 1;
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        colorScheme: scheme,
        reducedMotion: 'reduce',
      });
      const page = await context.newPage();
      page.setDefaultTimeout(SETTLE_TIMEOUT_MS);
      const errors = [];
      const requests = [];
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
      page.on('pageerror', (e) => errors.push(String(e)));
      page.on('request', (request) => requests.push(request.url()));
      page.on('response', (response) => {
        if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
      });
      try {
        await page.goto(new URL(`__bzc_fixture__/${component.slug}-${scheme}.html`, baseUrl).href,
          { waitUntil: 'domcontentloaded' });
        await page.waitForFunction(
          (tag) => customElements.get(tag)
            && document.querySelector(tag)?.dataset?.bzcReady === '1',
          component.tag,
          { timeout: SETTLE_TIMEOUT_MS },
        ).catch(() => {
          results.fail('BZC-ONE-002', cellId,
            `${component.tag} did not define and mount from its single file alone`);
        });
        const state = await page.evaluate(collectPageState,
          [EMOJI_RE_SOURCE, [...EMOJI_EXCLUSIONS], []]);
        const rendered = await page.evaluate((tag) => {
          const host = document.querySelector(tag);
          if (!host) return { present: false, defined: false, shadowNodes: 0, lightNodes: 0, textLength: 0 };
          return {
            present: true,
            defined: Boolean(customElements.get(tag)),
            shadowNodes: host.shadowRoot ? host.shadowRoot.querySelectorAll('*').length : 0,
            lightNodes: host.querySelectorAll('*').length,
            textLength: (host.shadowRoot?.textContent ?? host.textContent ?? '').trim().length,
          };
        }, component.tag);
        if (!rendered.present || !rendered.defined) {
          results.fail('BZC-ONE-002', cellId,
            `host present=${rendered.present} defined=${rendered.defined}`);
        }
        if (rendered.shadowNodes + rendered.lightNodes === 0 && rendered.textLength === 0) {
          results.fail('BZC-ONE-002', cellId, 'standalone mount rendered empty (no shadow or light content)');
        }
        const excess = Math.max(state.scrollWidth, state.bodyScrollWidth) - state.clientWidth;
        if (excess > 1) {
          results.fail('BZC-GEO-001', cellId, `standalone overflow excess=${excess}px`);
        }
        results.counts.stringsScanned += state.stringsScanned;
        results.counts.emojiHits += state.emojiHitCodepoints.length;
        for (const hit of state.emojiHitCodepoints) {
          results.fail('BZC-EMO-001', cellId,
            `rendered emoji U+${hit.cp.toString(16).toUpperCase().padStart(4, '0')} in ${hit.where} (standalone ${component.slug})`);
        }
        results.counts.iconsRendered += state.svgCount;
        for (const key of state.iconKeys) {
          if (!iconKeys.has(key)) {
            results.fail('BZC-ICO-006', cellId, `data-icon key not in manifest/icons.json: ${key}`);
          }
        }
        for (const problem of [...new Set(state.iconProblems)].slice(0, 5)) {
          results.fail('BZC-ICO-003', cellId, problem);
        }
        const productRequests = requests.filter((url) => !url.endsWith('/favicon.ico'));
        const harnessRequests = requests.length - productRequests.length;
        results.counts.standaloneRequests += productRequests.length;
        results.counts.standaloneHarnessRequests += harnessRequests;
        const allowed = productRequests.filter((url) => {
          const path = new URL(url).pathname;
          return path === `/__bzc_fixture__/${component.slug}-${scheme}.html`
            || path === `/components/${component.file ?? `${component.slug}.js`}`;
        });
        if (allowed.length !== productRequests.length) {
          const extra = productRequests.filter((url) => !allowed.includes(url));
          results.fail('BZC-ONE-003', cellId,
            `network beyond the single file: ${extra.map((u) => new URL(u).pathname).join(', ')}`);
        }
        if (scheme === 'light') {
          const shotName = `${cellId.replaceAll('/', '--')}--thumb.png`;
          const shotPath = join(ARTIFACT_DIR, shotName);
          await page.screenshot({ path: shotPath });
          const shotBytes = await readFile(shotPath);
          results.counts.screenshots += 1;
          screenshotManifest.push({
            file: shotName, cell: cellId, route: `standalone:${component.slug}`,
            viewport: viewport.name, deviceScaleFactor: 1, kind: 'thumb',
            bytes: shotBytes.length,
            sha256: createHash('sha256').update(shotBytes).digest('hex'),
          });
        }
      } catch (error) {
        results.fail('BZC-ONE-002', cellId, `standalone error: ${error.message}`);
      } finally {
        for (const message of errors.slice(0, 5)) {
          results.fail('BZC-ERR-001', cellId, `console/page/HTTP error in standalone fixture: ${message}`);
        }
        await context.close();
      }
    }
  }
}

function shardAssigned(shard, cellId) {
  if (!shard) return true;
  const digest = createHash('sha256').update(cellId).digest();
  return digest.readUInt32BE(0) % shard.total === shard.index - 1;
}

/* ------------------------------------------------------------------ */
/* Controls, bounded (spec s8): manifest-derived, up to                */
/* MAX_INTERACTIONS_PER_COMPONENT per component grouped by preset;     */
/* every other declared interaction is counted not-run-bounded by      */
/* reason. Declared is never reported as executed.                     */
/* ------------------------------------------------------------------ */
function targetToken(target) {
  const raw = String(target ?? '').split('.').pop() ?? '';
  return raw.replace(/^label-/, '')
    .replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[-_]/g, ' ').trim().toLowerCase();
}

const TARGET_SYNONYMS = {
  cta: ['add', 'buy', 'checkout', 'add to cart'],
  qtyFor: ['quantity'],
  qty: ['quantity'],
  overflow: ['more', 'show all', 'overflow'],
  heading: ['heading', 'details', 'show', 'expand'],
  trigger: ['menu', 'categories', 'browse', 'open'],
  current: ['current'],
  boxes: ['digit', 'code', 'verification'],
  verify: ['verify'],
  apply: ['apply'],
  edit: ['edit'],
  submit: ['submit', 'save', 'continue', 'place'],
  recipient: ['name', 'recipient', 'full name'],
  district: ['district'],
  increase: ['increase', 'plus'],
  decrease: ['decrease', 'minus'],
};

async function probeControls(page, tag) {
  return page.evaluate((hostTag) => {
    const host = document.querySelector(hostTag);
    if (!host) return { mounted: false, defined: false, controls: [] };
    /* Accessible-name approximation: aria-label, aria-labelledby,
       associated <label for> in the same root, wrapping <label>,
       then text/value/placeholder. Inputs whose only name is their
       label (order number, mobile number, facet checkboxes) were
       previously nameless and unresolvable. Each control is tagged
       with its probe index so the driver clicks the exact element
       it resolved, never a same-named twin. */
    const nameOf = (el) => {
      const clean = (v) => String(v ?? '').replace(/\s+/g, ' ').trim();
      const aria = clean(el.getAttribute('aria-label'));
      if (aria) return aria;
      const root = el.getRootNode();
      const labelledBy = el.getAttribute('aria-labelledby');
      if (labelledBy && root.querySelector) {
        const text = labelledBy.split(/\s+/)
          .map((id) => clean(root.querySelector(`#${globalThis.CSS.escape(id)}`)?.textContent))
          .filter(Boolean).join(' ');
        if (text) return text;
      }
      if (el.id && root.querySelector) {
        const label = root.querySelector(
          `label[for="${globalThis.CSS.escape(el.id)}"]`);
        if (label) return clean(label.textContent);
      }
      const wrapping = el.closest?.('label');
      if (wrapping) return clean(wrapping.textContent);
      return clean(el.textContent || el.value
        || el.getAttribute('placeholder') || '');
    };
    const controls = [];
    const seen = new Set();
    const collect = (root) => {
      for (const el of root.querySelectorAll(
        'button, a[href], input, select, textarea, summary, [role="button"], [role="tab"], [role="switch"], [role="radio"], [role="checkbox"], [role="option"]')) {
        if (seen.has(el) || controls.length >= 200) continue;
        seen.add(el);
        const rect = el.getBoundingClientRect();
        const index = controls.length;
        el.setAttribute('data-bzc-index', String(index));
        controls.push({
          index,
          name: nameOf(el),
          tag: el.tagName.toLowerCase(),
          type: el.getAttribute('type') ?? '',
          visible: rect.width > 0 && rect.height > 0,
          disabled: Boolean(el.disabled) || el.getAttribute('aria-disabled') === 'true',
        });
      }
      for (const el of root.querySelectorAll('*')) {
        if (el.shadowRoot) collect(el.shadowRoot);
      }
    };
    collect(host);
    if (host.shadowRoot) collect(host.shadowRoot);
    return { mounted: true, defined: Boolean(customElements.get(hostTag)), controls };
  }, tag);
}

/* Deferred-open overlays: the detail page mounts an open-preset
   overlay closed behind an "Open preview" trigger outside the host
   (data-open-preview) so documentation is not modal-trapped on load.
   The interaction run genuinely activates that trigger before
   probing/driving controls, and re-activates it before a later
   interaction if a previous gesture closed the overlay. Returns
   true when a trigger was clicked. */
async function ensurePreviewOpen(page, tag) {
  const state = await page.evaluate((hostTag) => {
    const host = document.querySelector(hostTag);
    if (!host) return { trigger: false, open: false };
    /* The stage trigger sits in a wrap beside the stage host; a
       states-gallery cell may carry its own trigger for the same
       tag and must not be activated in the stage host's place. */
    const trigger = [...document.querySelectorAll('[data-open-preview]')]
      .find((btn) => btn.parentElement?.parentElement === host.parentElement);
    if (!trigger) return { trigger: false, open: false };
    trigger.setAttribute('data-bzc-open-preview', '1');
    const open = host.hasAttribute('open')
      || Boolean(host.shadowRoot?.querySelector('dialog[open]'));
    return { trigger: true, open };
  }, tag);
  if (!state.trigger || state.open) return false;
  await page.locator('[data-bzc-open-preview="1"]').first().click({ timeout: 2000 });
  await page.waitForFunction((hostTag) => {
    const host = document.querySelector(hostTag);
    return host?.hasAttribute('open')
      || Boolean(host?.shadowRoot?.querySelector('dialog[open]'));
  }, tag, { timeout: 1500 }).catch(() => { /* probe asserts honestly */ });
  return true;
}

function resolveTarget(interaction, usable) {
  const rawLast = String(interaction.target ?? '').split('.').pop() ?? '';
  const tokens = [targetToken(interaction.target), ...(TARGET_SYNONYMS[rawLast] ?? [])]
    .filter((token) => token && token.length >= 2);
  for (const token of tokens) {
    const matches = usable.filter((c) => c.name.toLowerCase().includes(token));
    if (matches.length === 1) return { match: matches[0], token };
    if (matches.length > 1) {
      const exact = matches.filter((c) => c.name.toLowerCase() === token);
      if (exact.length === 1) return { match: exact[0], token };
    }
  }
  return { match: null, token: tokens[0] ?? '' };
}

const CLICK_ACTIONS = new Set([
  'activate', 'click', 'toggle', 'select', 'submit', 'dismiss', 'close',
  'navigate', 'step-up', 'step-down',
]);
const KEYBOARD_ACTIONS = new Set(['keyboard', 'arrow-right', 'arrow-left', 'escape']);

/* One genuine gesture: click, type, keyboard, or a declared method
   call (interaction step {action:"call", method, args} for hosts
   whose content is method-driven, e.g. toast push). Multi-step
   interactions declare steps[] in the manifest; the driver performs
   each step in order against a fresh probe and asserts the declared
   event exactly once across the whole sequence. No step is faked:
   an unresolved target or undeclared method is not-run-bounded. */
async function performGesture(page, component, interaction, gesture, results, cellId, options = {}) {
  const isKeyboard = KEYBOARD_ACTIONS.has(gesture.action);
  const isType = gesture.action === 'type' || gesture.action === 'blur';
  const isCall = gesture.action === 'call';
  if (!CLICK_ACTIONS.has(gesture.action) && !isKeyboard && !isType && !isCall) {
    return { ok: false, reason: `action-${gesture.action}` };
  }
  if (isCall) {
    const declared = (component.methods ?? []).some((m) => m.name === gesture.method);
    if (!declared) return { ok: false, reason: 'call-undeclared-method' };
    const called = await page.evaluate(async ({ tag, method, args }) => {
      const host = document.querySelector(tag);
      if (!host || typeof host[method] !== 'function') return false;
      await host[method](...args);
      return true;
    }, { tag: component.tag, method: gesture.method, args: gesture.args ?? [] });
    return called ? { ok: true } : { ok: false, reason: 'target-vanished' };
  }
  const probe = await probeControls(page, component.tag);
  const usable = probe.controls.filter((c) => c.visible && !c.disabled);
  const pool = isType
    ? usable.filter((c) => ['input', 'textarea', 'select'].includes(c.tag))
    : usable;
  const { match, token } = resolveTarget(gesture, pool);
  if (!match && !isKeyboard) {
    return { ok: false, reason: token ? 'target-ambiguous-or-absent' : 'target-undeclared' };
  }
  const control = match
    ? page.locator(`[data-bzc-index="${match.index}"]`).first() : null;
  try {
    if (isKeyboard) {
      if (control) await control.focus({ timeout: 1500 });
      else {
        /* Keep focus where the previous step left it (inside an open
           sheet/dialog); only seed focus on the host from body. */
        await page.evaluate((tag) => {
          if (document.activeElement === document.body) {
            document.querySelector(tag)?.focus?.();
          }
        }, component.tag);
      }
      const keys = [];
      if (gesture.key) keys.push(gesture.key === 'Space' ? ' ' : gesture.key);
      else {
        const keyText = `${gesture.target ?? ''} ${interaction.id ?? ''}`;
        for (const key of ['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'Enter', 'Escape', 'Space', 'Tab']) {
          if (new RegExp(key, 'i').test(keyText)) keys.push(key === 'Space' ? ' ' : key);
        }
        if (gesture.action === 'arrow-right' && keys.length === 0) keys.push('ArrowRight');
        if (gesture.action === 'escape' && keys.length === 0) keys.push('Escape');
        if (keys.length === 0) keys.push('Enter');
      }
      for (const key of keys) await page.keyboard.press(key);
    } else if (isType) {
      await control.focus({ timeout: 1500 });
      if (match.tag === 'select') {
        await page.keyboard.press('ArrowDown');
      } else {
        const sample = gesture.value ?? (/otp|code|digit/i.test(`${interaction.id} ${match.name}`)
          ? '123456' : /phone|qty|quantity|amount/i.test(`${interaction.id} ${match.name}`)
            ? '2' : 'Bazaar');
        await control.fill(String(sample), { timeout: 1500 }).catch(async () => {
          await page.keyboard.type(String(sample));
        });
      }
      /* Declared steps type without submitting unless they name a
         key; a lone type interaction keeps the legacy Enter/Tab. */
      if (gesture.key) await page.keyboard.press(gesture.key);
      else if (options.pressAfterType) {
        await page.keyboard.press(gesture.action === 'blur' ? 'Tab' : 'Enter');
      }
    } else {
      await control.focus({ timeout: 1500 }).catch(() => {});
      const focused = await page.evaluate((index) => {
        let el = document.activeElement;
        while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
        return el?.getAttribute?.('data-bzc-index') === String(index);
      }, match.index);
      if (!focused) {
        results.counts.controlFocusFailures += 1;
        results.fail('BZC-CTL-007', cellId,
          `control "${match.name}" for interaction ${interaction.id} is not focusable`);
      }
      await control.click({ timeout: 2000 });
    }
  } catch {
    return { ok: false, reason: 'gesture-not-dispatched' };
  }
  return { ok: true };
}

async function runControls(browser, baseUrl, components, declaredEvents, results) {
  const viewport = VIEWPORTS[0];
  for (const component of components) {
    if (component.status && component.status !== 'shipped') continue;
    const interactions = component.interactions;
    results.counts.interactionsDeclared += interactions.length;
    const attempted = interactions.slice(0, MAX_INTERACTIONS_PER_COMPONENT);
    for (let i = attempted.length; i < interactions.length; i += 1) {
      noteNotRunBounded(results, 'per-component-cap');
    }
    if (attempted.length === 0) {
      // Display-only declaration: presence still checked below via a
      // plain detail load so a missing host is a named failure.
      attempted.push(null);
    }
    // Group by preset so one page load serves several gestures.
    const groups = new Map();
    for (const interaction of attempted) {
      const preset = interaction?.presetId ?? '';
      if (!groups.has(preset)) groups.set(preset, []);
      groups.get(preset).push(interaction);
    }
    let presenceChecked = false;
    for (const [preset, group] of groups) {
      const cellId = `core/detail-${component.slug}/${viewport.name}/controls`;
      const hash = preset
        ? `#/components/${component.slug}?preset=${encodeURIComponent(preset)}`
        : `#/components/${component.slug}`;
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        colorScheme: 'light',
        reducedMotion: 'reduce',
      });
      /* Copy interactions get real clipboard permission for this
         origin, as a user granting it would; the declared-event
         assertion is unchanged and the click is a real gesture. */
      const needsClipboard = group.some((interaction) => interaction
        && /copy|clipboard/i.test(`${interaction.id} ${interaction.target ?? ''}`));
      if (needsClipboard) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write'],
          { origin: new URL(baseUrl).origin }).catch(() => { /* assertion stays honest */ });
      }
      const page = await context.newPage();
      page.setDefaultTimeout(SETTLE_TIMEOUT_MS);
      const errors = [];
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
      page.on('pageerror', (e) => errors.push(String(e)));
      await page.addInitScript(() => {
        window.__bzcEvents = [];
        const original = EventTarget.prototype.dispatchEvent;
        EventTarget.prototype.dispatchEvent = function dispatch(event) {
          if (event && typeof event.type === 'string' && event.type.startsWith('bz-')) {
            window.__bzcEvents.push({
              type: event.type,
              keys: event.detail && typeof event.detail === 'object'
                ? Object.keys(event.detail) : [],
              bubbles: Boolean(event.bubbles),
              composed: Boolean(event.composed),
            });
          }
          return original.call(this, event);
        };
      });
      const loadPreset = async () => {
        await page.goto(new URL(hash, baseUrl).href, { waitUntil: 'domcontentloaded' });
        await page.waitForFunction(
          (tag) => {
            const host = document.querySelector(tag);
            return host && (host.shadowRoot || host.children.length > 0)
              && document.querySelectorAll('[aria-busy="true"]').length === 0;
          },
          component.tag,
          { timeout: SETTLE_TIMEOUT_MS },
        ).catch(() => {
          results.fail('BZC-CTL-000', cellId,
            `component host ${component.tag} not mounted/rendered on detail route preset=${preset || 'default'}`);
        });
      };
      try {
        await loadPreset();
        for (const interaction of group) {
          /* Open a deferred overlay preview before probing, so a
             closed modal is not misread as zero controls; repeat
             before each interaction a previous gesture may have
             closed. Opening events fire before eventsBefore below. */
          await ensurePreviewOpen(page, component.tag);
          const probe = await probeControls(page, component.tag);
          if (!presenceChecked) {
            presenceChecked = true;
            results.counts.controlPresenceChecked += 1;
            if (probe.mounted && !probe.defined) {
              results.fail('BZC-CTL-000', cellId, `${component.tag} present but not defined`);
            }
            const usableNow = probe.controls.filter((c) => c.visible && !c.disabled);
            if (interactions.length > 0 && usableNow.length === 0) {
              results.fail('BZC-CTL-000', cellId,
                `${interactions.length} interactions declared but zero visible enabled controls in host`);
            }
            if (interactions.length === 0 && usableNow.length > 0) {
              results.counts.displayOnlyWithControls += 1;
            }
          }
          if (!interaction) continue;
          results.counts.interactionsAttempted += 1;
          const steps = Array.isArray(interaction.steps) && interaction.steps.length > 0
            ? interaction.steps : [interaction];
          const eventsBefore = await page.evaluate(() => window.__bzcEvents.length);
          const hashBefore = await page.evaluate(() => location.hash);
          let dispatched = true;
          for (const step of steps) {
            const outcome = await performGesture(
              page, component, interaction, step, results, cellId,
              { pressAfterType: steps.length === 1 && step === interaction });
            if (!outcome.ok) {
              noteNotRunBounded(results, outcome.reason);
              if (outcome.reason === 'gesture-not-dispatched') {
                results.counts.gestureFailures += 1;
              }
              dispatched = false;
              break;
            }
          }
          if (!dispatched) continue;
          await page.waitForFunction(
            (before) => window.__bzcEvents.length > before,
            eventsBefore,
            { timeout: 600 },
          ).catch(() => { /* zero events is asserted below, not retried */ });
          const fired = await page.evaluate(
            (before) => window.__bzcEvents.slice(before), eventsBefore);
          results.counts.interactionsExecuted += 1;
          for (const event of fired) {
            if (!declaredEvents.has(event.type)) {
              results.fail('BZC-CTL-006', cellId, `undeclared event fired: ${event.type}`);
            }
            if (!event.bubbles || !event.composed) {
              results.fail('BZC-CTL-005', cellId,
                `event ${event.type} bubbles=${event.bubbles} composed=${event.composed}`);
            }
          }
          if (interaction.expectEvent) {
            const matching = fired.filter((e) => e.type === interaction.expectEvent);
            if (matching.length !== 1) {
              results.fail('BZC-CTL-001', cellId,
                `interaction ${interaction.id} expected ${interaction.expectEvent} exactly once, fired ${matching.length} (all: ${fired.map((e) => e.type).join(',') || 'none'})`);
            } else if (Array.isArray(interaction.expectDetailKeys)) {
              const actual = [...matching[0].keys].sort();
              const expected = [...interaction.expectDetailKeys].sort();
              if (JSON.stringify(actual) !== JSON.stringify(expected)) {
                results.fail('BZC-CTL-002', cellId,
                  `interaction ${interaction.id} detail keys [${actual.join(',')}] != declared [${expected.join(',')}]`);
              }
            }
          } else if (interaction.expectEvent === null && fired.length > 0) {
            results.fail('BZC-CTL-004', cellId,
              `interaction ${interaction.id} declared no event but fired ${fired.map((e) => e.type).join(',')}`);
          }
          const overflow = await page.evaluate(() => ({
            clientWidth: document.documentElement.clientWidth,
            scrollWidth: document.documentElement.scrollWidth,
            hash: location.hash,
            dialogOpen: Boolean(document.querySelector('dialog[open]')),
          }));
          if (overflow.scrollWidth - overflow.clientWidth > 1) {
            results.fail('BZC-GEO-001', cellId,
              `overflow after interaction ${interaction.id}: scrollWidth=${overflow.scrollWidth} clientWidth=${overflow.clientWidth}`);
          }
          if (overflow.hash !== hashBefore && overflow.hash !== hash) {
            // Navigation gesture moved the shell; reload the preset so
            // later gestures in this group start from declared state.
            await loadPreset();
          } else if (overflow.dialogOpen) {
            await page.keyboard.press('Escape');
            await page.waitForFunction(
              () => !document.querySelector('dialog[open]'),
              null,
              { timeout: 1000 },
            ).catch(() => {});
          }
        }
      } catch (error) {
        results.fail('BZC-CTL-000', cellId, `controls error: ${error.message}`);
      } finally {
        for (const message of errors.slice(0, 5)) {
          results.fail('BZC-ERR-001', cellId, `console/page error during controls: ${message}`);
        }
        await context.close();
      }
    }
  }
}

/* ------------------------------------------------------------------ */
/* Bounded HEAD sweep of relative file hrefs (BZC-LNK-004).            */
/* ------------------------------------------------------------------ */
async function headSweep(baseUrl, relativeHrefs, results) {
  const unique = [...relativeHrefs].sort().slice(0, MAX_LINK_HEAD_SWEEP);
  for (const href of unique) {
    try {
      const response = await fetch(new URL(href, baseUrl), { method: 'HEAD' });
      if (response.status >= 400) {
        results.fail('BZC-LNK-004', 'link-sweep', `HEAD ${href} -> ${response.status}`);
      }
    } catch (error) {
      results.fail('BZC-LNK-004', 'link-sweep', `HEAD ${href} failed: ${error.message}`);
    }
  }
  return unique.length;
}

/* ------------------------------------------------------------------ */
/* Verify-live (spec s13): hash compare against the env URL, single    */
/* pass, zero retries. Payload = index + showcase/** + components/**   */
/* unless BAZAARUI_PAYLOAD_MANIFEST names a payload-manifest.json.     */
/* ------------------------------------------------------------------ */
async function walkFiles(dir, prefix) {
  const out = [];
  for (const entry of await readdir(join(ROOT, dir), { withFileTypes: true })) {
    const rel = `${prefix}/${entry.name}`;
    if (entry.isDirectory()) out.push(...await walkFiles(join(dir, entry.name), rel));
    else if (entry.isFile()) out.push(rel);
  }
  return out;
}

async function verifyLive(browser, ctx) {
  const { results, routesDoc } = ctx;
  const liveUrl = process.env.BAZAARUI_LIVE_URL;
  if (!liveUrl) {
    throw new Error('verify-live mode requires BAZAARUI_LIVE_URL env (public Pages URL)');
  }
  const base = liveUrl.endsWith('/') ? liveUrl : `${liveUrl}/`;
  let payload;
  if (process.env.BAZAARUI_PAYLOAD_MANIFEST) {
    const doc = JSON.parse(await readFile(process.env.BAZAARUI_PAYLOAD_MANIFEST, 'utf8'));
    payload = (doc.files ?? doc.payload ?? []).map((entry) => ({
      path: entry.path, sha256: entry.sha256, bytes: entry.bytes ?? entry.size,
    }));
    if (payload.length === 0) throw new Error('payload manifest lists no files');
  } else {
    const paths = ['index.html',
      ...await walkFiles('showcase', 'showcase'),
      ...await walkFiles('components', 'components')].sort();
    payload = [];
    for (const path of paths) {
      const body = await readFile(join(ROOT, path));
      payload.push({
        path, bytes: body.length,
        sha256: createHash('sha256').update(body).digest('hex'),
      });
    }
  }
  const expectedSha = process.env.BAZAARUI_LIVE_SHA;
  for (const entry of payload) {
    const url = new URL(entry.path, base).href;
    let response;
    try {
      response = await fetch(url);
    } catch (error) {
      results.fail('BZC-LIVE-003', 'verify-live', `fetch ${entry.path} failed: ${error.message}`);
      continue;
    }
    if (response.status !== 200) {
      results.fail('BZC-LIVE-003', 'verify-live', `GET ${entry.path} -> ${response.status}`);
      continue;
    }
    const contentType = response.headers.get('content-type') ?? '';
    const ext = extname(entry.path);
    if ((ext === '.js' || ext === '.mjs') && contentType.includes('text/html')) {
      results.fail('BZC-LIVE-003', 'verify-live',
        `${entry.path} served as ${contentType}`);
    }
    let body = Buffer.from(await response.arrayBuffer());
    if (entry.path === 'index.html') {
      const text = body.toString('utf8');
      const marker = text.match(/<meta name="bz-build" content="([^"]+)">/);
      if (expectedSha && marker?.[1] !== expectedSha) {
        results.fail('BZC-LIVE-002', 'verify-live',
          `bz-build marker serving ${marker?.[1] ?? 'none'}, expected ${expectedSha} (single pass, zero retries)`);
      }
      // The staged index carries the injected marker; compare the rest.
      body = Buffer.from(text.replace(/<meta name="bz-build" content="[^"]+">\s*/, ''), 'utf8');
    }
    const actual = createHash('sha256').update(body).digest('hex');
    results.counts.liveFilesCompared += 1;
    if (actual !== entry.sha256) {
      results.counts.liveHashMismatches += 1;
      results.fail('BZC-LIVE-003', 'verify-live',
        `${entry.path} sha256 expected ${entry.sha256.slice(0, 12)} actual ${actual.slice(0, 12)} bytes expected ${entry.bytes} actual ${body.length}`);
    }
  }
  // Live smoke subset (BZC-LIVE-004): home, index, one shipped detail,
  // icons, search at both gate viewports, same per-cell assertions.
  const smokeHashes = ['#/', '#/components', '#/components/product-card',
    '#/foundations/icons', '#/search?q=cart'];
  const plan = ctx.plan ?? buildRoutePlan(routesDoc, results);
  const smoke = smokeHashes.map((hash) => plan.find((r) => r.hash === hash)
    ?? { key: `live-${hash.replace(/[^a-z0-9]+/gi, '-')}`, hash, routeId: 'live', queryKeys: new Set(['q']) });
  const screenshotManifest = [];
  const relativeHrefs = new Set();
  for (const viewport of VIEWPORTS) {
    for (const route of smoke) {
      await runCell(browser, base, route, viewport,
        { ...ctx, relativeHrefs }, screenshotManifest);
    }
  }
  return screenshotManifest;
}

/* ------------------------------------------------------------------ */
/* Main                                                                */
/* ------------------------------------------------------------------ */
/* Design variants (R-30, R-31, R-32): every component carries
   eight selectable design identities. The enum is read from each
   manifest, never typed here; every value must render its shadow
   marker with no console error and no horizontal overflow at both
   viewports, and the primary gesture must still fire in two
   variants per component. */
async function runDesignVariants(browser, baseUrl, components, results, screenshotManifest) {
  const configs = [
    { slug: 'product-card', marker: 'article', preset: 'variant-loud-bazaar',
      gesture: 'cart-add' },
    { slug: 'market-header', marker: 'header', preset: 'variant-loud-bazaar',
      gesture: 'search' },
    { slug: 'category-rail', marker: '.wrap', preset: 'variant-loud-bazaar',
      gesture: 'category-select' },
    { slug: 'cart-drawer', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-cart-close-request" },
    { slug: 'cart-line-item', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-quantity-change" },
    { slug: 'coupon-box', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-coupon-toggle" },
    { slug: 'price-summary', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-price-summary-acknowledge" },
    { slug: 'checkout-section', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-checkout-section-toggle" },
    { slug: 'delivery-options', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-delivery-change" },
    { slug: 'payment-picker', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-payment-change" },
    { slug: 'market-footer', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-footer-column-toggle" },
    { slug: 'category-menu', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-category-menu-toggle" },
    { slug: 'breadcrumb-trail', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-breadcrumb-select" },
    { slug: 'mobile-bottom-nav', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-nav-select" },
    { slug: 'search-bar', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-search-submit" },
    { slug: 'filter-panel', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-filter-change" },
    { slug: 'filter-chips', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-filter-remove" },
    { slug: 'sort-select', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-sort-change" },
    { slug: 'results-toolbar', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-filter-open" },
    { slug: 'pagination-bar', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-page-change" },
    { slug: 'load-more', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-load-more-request" },
    { slug: 'flash-sale-countdown', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: null },
    { slug: 'promo-banner', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-promo-dismiss" },
    { slug: 'price-tag', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: null },
    { slug: 'rating-stars', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-review-filter-change" },
    { slug: 'stock-status', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: null },
    { slug: 'image-gallery', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-media-change" },
    { slug: 'variant-picker', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-variant-change" },
    { slug: 'quantity-stepper', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-quantity-change" },
    { slug: 'seller-card', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-seller-disclose" },
    { slug: 'review-card', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-review-helpful-vote" },
    { slug: 'qa-item', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-qa-vote" },
    { slug: 'sticky-buy-bar', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-checkout-continue" },
    { slug: 'address-form', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-address-dirty-change" },
    { slug: 'phone-field', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-phone-input" },
    { slug: 'otp-input', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-otp-change" },
    { slug: 'error-summary', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-error-summary-activate" },
    { slug: 'order-lookup', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-order-lookup-request" },
    { slug: 'order-timeline', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-parcel-tracking-copy" },
    { slug: 'toast-stack', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: null },
    { slug: 'skeleton-card', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: null },
    { slug: 'empty-state', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-empty-action" },
    { slug: 'seller-stat-cards', marker: '[data-variant]', preset: 'variant-loud-bazaar',
      gesture: 'generic', event: "bz-seller-stat-select" },
  ];
  const composeHeader = async (page) => {
    await page.evaluate(async () => {
      const host = document.querySelector('[data-stage-box] bz-market-header');
      if (!host || host.querySelector('[slot="search"]')) return;
      await import('/components/search-bar.js');
      const search = document.createElement('bz-search-bar');
      search.setAttribute('slot', 'search');
      search.setAttribute('kind', 'header');
      host.append(search);
      for (const label of ['Flash Sale', 'Electronics', 'Fashion',
        'Grocery', 'Home and Living', 'Beauty', 'Sports']) {
        const a = document.createElement('a');
        a.setAttribute('slot', 'category-links');
        a.href = '#/components/market-header';
        a.textContent = label;
        host.append(a);
      }
      const panel = document.createElement('div');
      panel.setAttribute('slot', 'category-panel');
      panel.textContent = 'Category panel fixture';
      host.append(panel);
    });
    await page.waitForFunction(() => {
      const search = document.querySelector(
        '[data-stage-box] bz-market-header [slot="search"]');
      return Boolean(search?.shadowRoot?.querySelector('input'));
    }, null, { timeout: SETTLE_TIMEOUT_MS });
  };
  for (const config of configs) {
    const component = components.find((c) => c.slug === config.slug);
    const variantAttr = component?.attributes?.find((a) => a.name === 'variant');
    const DESIGN_VALUES = ['loud-bazaar', 'premium-river', 'neo-brutal',
      'rickshaw-art', 'swiss-grid', 'night-market', 'deal-machine', 'soft-clay'];
    const values = (variantAttr?.enumValues ?? [])
      .filter((v) => DESIGN_VALUES.includes(v));
    if (!component || values.length !== 8) {
      results.fail('BZC-CTL-000', `variants/${config.slug}`,
        `variant enum must declare the 8 design values, found ${values.length}`);
      continue;
    }
    for (const viewport of VIEWPORTS) {
      const cellId = `variants/${config.slug}/${viewport.name}`;
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        colorScheme: 'light', reducedMotion: 'reduce',
      });
      const page = await context.newPage();
      page.setDefaultTimeout(SETTLE_TIMEOUT_MS);
      const errors = [];
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
      page.on('pageerror', (e) => errors.push(String(e)));
      try {
        const hash = `#/components/${config.slug}?preset=${config.preset}`;
        await page.goto(new URL(hash, baseUrl).href, { waitUntil: 'domcontentloaded' });
        await page.waitForFunction((tag) => {
          const host = document.querySelector(`[data-stage-box] ${tag}`);
          return host && host.shadowRoot
            && document.querySelectorAll('[aria-busy="true"]').length === 0;
        }, component.tag, { timeout: SETTLE_TIMEOUT_MS });
        if (config.slug === 'market-header') await composeHeader(page);
        await page.evaluate(() => {
          document.querySelector('[data-stage-box] [data-open-preview]')?.click();
        });
        for (const value of values) {
          const errorsBefore = errors.length;
          await page.evaluate(({ tag, v }) => {
            document.querySelector(`[data-stage-box] ${tag}`).setAttribute('variant', v);
          }, { tag: component.tag, v: value });
          const rendered = await page.waitForFunction(({ tag, marker, v }) => {
            const host = document.querySelector(`[data-stage-box] ${tag}`);
            const root = host?.shadowRoot?.querySelector(`${marker}[data-variant="${v}"]`);
            return Boolean(root) && root.getBoundingClientRect().width > 0;
          }, { tag: component.tag, marker: config.marker, v: value },
          { timeout: SETTLE_TIMEOUT_MS }).then(() => true).catch(() => false);
          results.counts.designVariantsChecked += 1;
          if (!rendered) {
            results.fail('BZC-CTL-000', cellId,
              `variant ${value} did not render ${config.marker}[data-variant] marker`);
            continue;
          }
          const geo = await page.evaluate((tag) => {
            const host = document.querySelector(`[data-stage-box] ${tag}`);
            const box = document.querySelector('[data-stage-box]');
            return {
              pageOverflow: document.documentElement.scrollWidth
                > document.documentElement.clientWidth + 1,
              hostWidth: host.getBoundingClientRect().width,
              boxWidth: box.getBoundingClientRect().width,
            };
          }, component.tag);
          if (geo.pageOverflow || geo.hostWidth > geo.boxWidth + 1) {
            results.fail('BZC-GEO-001', cellId,
              `variant ${value} horizontal overflow host=${Math.round(geo.hostWidth)} box=${Math.round(geo.boxWidth)} page=${geo.pageOverflow}`);
          }
          const shotName = `variants--${config.slug}--${value}--${viewport.name}.png`;
          const shotPath = join(ARTIFACT_DIR, shotName);
          await page.screenshot({ path: shotPath });
          const shotBytes = await readFile(shotPath);
          results.counts.screenshots += 1;
          screenshotManifest.push({
            file: shotName, cell: cellId, route: hash, viewport: viewport.name,
            deviceScaleFactor: 1, kind: 'viewport', bytes: shotBytes.length,
            sha256: createHash('sha256').update(shotBytes).digest('hex'),
          });
          if (errors.length > errorsBefore) {
            results.fail('BZC-ERR-001', cellId,
              `variant ${value} console error: ${errors[errorsBefore]}`);
          }
        }
      } catch (error) {
        results.fail('BZC-CTL-000', cellId, `variant phase error: ${error.message}`);
      } finally {
        results.counts.consoleErrors += errors.length;
        await context.close();
      }
    }
    /* Primary gesture in two variants, fresh load each so a state
       change in one cannot mask the other. */
    for (const value of [values[0], values[values.length - 1]]) {
      const cellId = `variants/${config.slug}/gesture-${value}`;
      const context = await browser.newContext({
        viewport: { width: VIEWPORTS[0].width, height: VIEWPORTS[0].height },
        colorScheme: 'light', reducedMotion: 'reduce',
      });
      const page = await context.newPage();
      page.setDefaultTimeout(SETTLE_TIMEOUT_MS);
      const errors = [];
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
      page.on('pageerror', (e) => errors.push(String(e)));
      await page.addInitScript(() => {
        window.__bzcVariantEvents = [];
        const original = EventTarget.prototype.dispatchEvent;
        EventTarget.prototype.dispatchEvent = function dispatch(event) {
          if (event && typeof event.type === 'string' && event.type.startsWith('bz-')) {
            window.__bzcVariantEvents.push({
              type: event.type,
              keys: event.detail && typeof event.detail === 'object'
                ? Object.keys(event.detail).sort() : [],
            });
          }
          return original.call(this, event);
        };
      });
      try {
        const hash = `#/components/${config.slug}?preset=variant-${value}`;
        await page.goto(new URL(hash, baseUrl).href, { waitUntil: 'domcontentloaded' });
        await page.waitForFunction(({ tag, marker, v }) => {
          const host = document.querySelector(`[data-stage-box] ${tag}`);
          return Boolean(host?.shadowRoot?.querySelector(`${marker}[data-variant="${v}"]`));
        }, { tag: component.tag, marker: config.marker, v: value },
        { timeout: SETTLE_TIMEOUT_MS });
        if (config.slug === 'market-header') await composeHeader(page);
        await page.evaluate(() => {
          document.querySelector('[data-stage-box] [data-open-preview]')?.click();
        });
        await page.waitForTimeout(350);
        const outcome = await page.evaluate(({ tag, gesture, wantedEvent }) => {
          const host = document.querySelector(`[data-stage-box] ${tag}`);
          const root = host.shadowRoot;
          if (gesture === 'category-select') {
            host.setAttribute('mode', 'filter');
            const item = root.querySelector('.item[data-id="fashion"]');
            if (!item) return { ok: false, why: 'no fashion category item' };
            item.click();
            return { ok: true };
          }
          if (gesture === 'cart-add') {
            const button = root.querySelector('button.cta');
            if (!button) return { ok: false, why: 'no cta button' };
            button.click();
            return { ok: true };
          }
          if (gesture === 'generic') {
            document.addEventListener('click', (e) => {
              const a = e.composedPath().find((n) => n.tagName === 'A');
              if (a) e.preventDefault();
            }, true);
            const before = window.__bzcVariantEvents.length;
            const cands = [...root.querySelectorAll(
              'button.cta, button[type="submit"], [role="radio"], [role="tab"], [role="option"], '
              + 'input, select, textarea, a[href], button')]
              .filter((el) => !el.disabled && el.getClientRects().length
                && el.getAttribute('aria-disabled') !== 'true'
);
            let tried = 0;
            cands.sort((a, b) => (a.tagName === 'A') - (b.tagName === 'A'));
            for (const a of root.querySelectorAll('a[href]')) a.removeAttribute('href');
            for (const el of cands.slice(0, 40)) {
              tried += 1;
              try {
                if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                  el.focus();
                  if (el.type === 'checkbox' || el.type === 'radio') el.click();
                  else {
                    el.value = el.type === 'number' || el.inputMode === 'numeric' ? '1' : 'test';
                    el.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
                    el.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
                    if (el.inputMode !== 'numeric') {
                      el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, composed: true }));
                      el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }));
                    }
                  }
                } else if (el.tagName === 'SELECT') {
                  el.selectedIndex = Math.min(1, el.options.length - 1);
                  el.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
                } else el.click();
              } catch { /* try next candidate */ }
              const got = window.__bzcVariantEvents.slice(before);
              if (wantedEvent ? got.some((e) => e.type === wantedEvent)
                : got.length) break;
            }
            if (wantedEvent && !window.__bzcVariantEvents.slice(before)
              .some((e) => e.type === wantedEvent)) {
              for (const el of root.querySelectorAll('[role="option"], button')) {
                if (el.disabled || !el.getClientRects().length) continue;
                try { el.click(); } catch { /* next */ }
                if (window.__bzcVariantEvents.slice(before)
                  .some((e) => e.type === wantedEvent)) break;
              }
            }
            return { ok: tried > 0 || !wantedEvent, why: tried ? '' : 'no gesture candidate' };
          }
          const search = host.querySelector('[slot="search"]');
          const input = search?.shadowRoot?.querySelector('input');
          const form = search?.shadowRoot?.querySelector('form');
          if (!input || !form) return { ok: false, why: 'no slotted search form' };
          const badges = [...root.querySelectorAll('.bdg:not([hidden])')]
            .map((b) => b.textContent.trim()).filter(Boolean);
          input.focus();
          input.value = 'earbuds';
          input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
          form.requestSubmit();
          const cart = root.querySelector('[data-kind="cart"]');
          if (!cart) return { ok: false, why: 'no cart action', badges };
          cart.click();
          return { ok: true, badges };
        }, { tag: component.tag, gesture: config.gesture, wantedEvent: config.event ?? null });
        if (!outcome.ok) {
          results.fail('BZC-CTL-000', cellId, `gesture target missing: ${outcome.why}`);
        } else {
          const events = await page.evaluate(() => window.__bzcVariantEvents);
          const wanted = config.gesture === 'cart-add' ? 'bz-cart-add'
            : config.gesture === 'category-select' ? 'bz-category-select'
            : config.gesture === 'generic' ? (config.event ?? null)
            : 'bz-search-submit';
          const fired = wanted ? events.filter((e) => e.type === wanted)
            : events.filter((e) => e.type.startsWith('bz-'));
          results.counts.designVariantGestures += 1;
          if (config.gesture === 'generic') {
            if (config.event && fired.length < 1) {
              results.fail('BZC-CTL-001', cellId,
                `${wanted} did not fire in variant gesture`);
            }
          } else if (fired.length !== 1) {
            results.fail('BZC-CTL-001', cellId,
              `${wanted} fired ${fired.length} times, expected exactly once`);
          }
          if (config.gesture === 'search') {
            const selected = events.filter((e) => e.type === 'bz-header-select');
            if (selected.length !== 1) {
              results.fail('BZC-CTL-001', cellId,
                `bz-header-select fired ${selected.length} times, expected exactly once`);
            }
            const badges = outcome.badges ?? [];
            if (!badges.includes('3') || !badges.includes('2')) {
              results.fail('BZC-CTL-000', cellId,
                `cart/wishlist badges did not render counts 3 and 2 in variant: ${badges.join(',')}`);
            }
          }
        }
        if (errors.length > 0) {
          results.fail('BZC-ERR-001', cellId, `console error: ${errors[0]}`);
        }
      } catch (error) {
        results.fail('BZC-CTL-000', cellId, `variant gesture error: ${error.message}`);
      } finally {
        results.counts.consoleErrors += errors.length;
        await context.close();
      }
    }
  }
}

async function main() {
  const args = process.argv.slice(2);
  const verifyLiveMode = args.includes('--verify-live')
    || process.env.BAZAARUI_VERIFY_LIVE === '1';
  const shardArg = args.find((a) => a.startsWith('--shard='));
  const unknown = args.filter((a) => a !== '--verify-live' && !a.startsWith('--shard='));
  if (unknown.length > 0) {
    console.error(`tool error: unknown arguments ${unknown.join(' ')} (supported: --verify-live, --shard=<i>/<n>)`);
    process.exit(2);
  }
  let shard = null;
  if (shardArg) {
    const match = shardArg.match(/^--shard=(\d+)\/(\d+)$/);
    if (!match || Number(match[2]) < 1 || Number(match[1]) < 1
      || Number(match[1]) > Number(match[2])) {
      console.error('tool error: --shard must be <i>/<n> with 1 <= i <= n');
      process.exit(2);
    }
    shard = { index: Number(match[1]), total: Number(match[2]) };
  }

  const started = Date.now();
  const results = new Results();
  const selfTest = scannerSelfTest();
  if (selfTest.failures.length > 0) {
    console.error(`tool error: emoji scanner self-test failed vectors: ${selfTest.failures.map((f) => f.label).join(', ')}`);
    process.exit(2);
  }

  let manifests;
  try {
    manifests = await loadManifests();
  } catch (error) {
    console.error(`tool error: manifest load failed: ${ascii(error.message)}`);
    process.exit(2);
  }
  const { routesDoc, components, componentFiles, iconKeys, declaredEvents, unreviewedBangla, banglaSources } = manifests;
  const linkIndex = linkRouteIndex(routesDoc);
  const plan = buildRoutePlan(routesDoc, results);

  await mkdir(ARTIFACT_DIR, { recursive: true });
  const pkg = await loadJson('package.json').catch(() => ({}));
  const commit = process.env.GITHUB_SHA ?? 'unknown';
  console.log(`BazaarUI browser-check matrix B -- mode ${verifyLiveMode ? 'verify-live' : 'gate'} -- commit ${commit}`);
  console.log(`node ${process.version} playwright ${pkg.devDependencies?.playwright ?? 'unknown'} unicode ${process.versions.unicode} icu ${process.versions.icu}`);
  console.log(`retries: ${RETRIES}`);
  if (!process.env.CI) console.log('non-CI run: not a verdict (CI is the only judge)');
  console.log(`scanner self-test vectors: ${selfTest.passed}/${selfTest.total} pass`);
  console.log(`routes derived from showcase/routes.json: ${plan.length} route cells x ${VIEWPORTS.length} viewports`);
  console.log(`unreviewed Bangla strings that must never render as final: ${unreviewedBangla.length} (routes ${banglaSources?.routes ?? 0}, component drafts ${banglaSources?.components ?? 0}, registry names ${banglaSources?.registry ?? 0})`);
  console.log(`component files in components/: ${componentFiles.length}, manifests: ${components.length}`);

  let browser;
  let serverHandle = null;
  let screenshotManifest = [];
  try {
    browser = await chromium.launch({ args: ['--no-sandbox'] });
    console.log(`chromium ${browser.version()}`);
    const ctx = {
      results, linkIndex, iconKeys, routesDoc, plan, unreviewedBangla,
      geometry: new Map(), shard, hostRoutesSeen: new Set(),
    };
    for (const href of linkIndex.hostDemoDuplicates ?? []) {
      results.fail('BZC-LNK-004', 'link-sweep',
        `hostDemoRoutes declares ${href} more than once in showcase/routes.json`);
    }
    if (verifyLiveMode) {
      screenshotManifest = await verifyLive(browser, ctx);
    } else {
      await preflightNamedFailures(routesDoc, components, componentFiles, results);
      console.log(`preflight named missing files/routes: ${results.counts.namedMissingFiles}`);
      const { fixtures, entries: standaloneEntries } = buildFixtures(components, componentFiles);
      serverHandle = await startServer(fixtures);
      const relativeHrefs = new Set();
      const cells = [];
      for (const viewport of VIEWPORTS) {
        for (const route of plan) {
          cells.push({ route, viewport, cellId: `core/${route.key}/${viewport.name}/light-en-default-ltr-reduce-none` });
        }
      }
      const sampled = sampledRoutes(plan, results);
      const axisCells = axisCellPlan(sampled);
      console.log(`sampled routes S: ${sampled.length}, axis tier cells: ${axisCells.length}`);
      results.counts.cellsPlanned = cells.length + axisCells.length;
      const assigned = cells.filter((cell) => shardAssigned(shard, cell.cellId));
      const assignedAxis = axisCells.filter((cell) => shardAssigned(shard, cell.cellId));
      if (shard) {
        console.log(`shard ${shard.index}/${shard.total}: core ${assigned.length}/${cells.length} + axis ${assignedAxis.length}/${axisCells.length} cells; tier verdict: pending merge`);
      }
      for (const { route, viewport } of assigned) {
        await runCell(browser, serverHandle.baseUrl, route, viewport,
          { ...ctx, relativeHrefs }, screenshotManifest);
      }
      for (const cell of assignedAxis) {
        await runCell(browser, serverHandle.baseUrl, cell.route, cell.viewport,
          { ...ctx, relativeHrefs }, screenshotManifest, cell);
      }
      const swept = await headSweep(serverHandle.baseUrl, relativeHrefs, results);
      console.log(`relative href HEAD sweep: ${swept} unique hrefs; declared host demo routes rendered ${ctx.hostRoutesSeen.size}/${linkIndex.hostDemoRoutes.size} (${results.counts.hostRouteLinks} links)`);
      if (!shard) {
        for (const href of [...linkIndex.hostDemoRoutes].sort()) {
          if (!ctx.hostRoutesSeen.has(href)) {
            results.fail('BZC-LNK-004', 'link-sweep',
              `declared host demo route ${href} rendered in no cell (stale hostDemoRoutes declaration)`);
          }
        }
      }
      await runStandalone(browser, serverHandle.baseUrl, standaloneEntries,
        { ...ctx, relativeHrefs }, screenshotManifest);
      if (!shard || shard.index === 1) {
        for (const viewport of VIEWPORTS) {
          await keyboardJourney(browser, serverHandle.baseUrl, viewport, results);
        }
        await runControls(browser, serverHandle.baseUrl, components, declaredEvents, results);
        await runDesignVariants(browser, serverHandle.baseUrl, components, results, screenshotManifest);
      } else {
        console.log('keyboard journeys and controls: NOT-RUN in this shard (shard 1 owns them)');
        results.notRun.push({ item: 'keyboard-journeys', reason: 'shard 1 owns keyboard journeys' });
        results.notRun.push({ item: 'controls', reason: 'shard 1 owns controls' });
        results.notRun.push({ item: 'design-variants', reason: 'shard 1 owns design variants' });
      }
      console.log(`static server requests served: ${serverHandle.served.count}`);
    }
  } catch (error) {
    console.error(`tool error: ${ascii(error.message, 400)}`);
    process.exit(2);
  } finally {
    await browser?.close().catch(() => {});
    serverHandle?.server.close();
  }

  const c = results.counts;
  const elapsedMs = Date.now() - started;
  const report = {
    schemaVersion: 1,
    mode: verifyLiveMode ? 'verify-live' : 'gate',
    commit,
    retries: RETRIES,
    shard,
    elapsedMs,
    counts: c,
    failures: results.failures,
    notRun: [...results.notRun,
      ...NOT_RUN_MATRIX.map(([item, reason]) => ({ item, reason }))],
    notRunBoundedReasons: results.notRunBoundedReasons,
    screenshots: screenshotManifest.length,
  };
  await writeFile(join(ARTIFACT_DIR, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);
  await writeFile(join(ARTIFACT_DIR, 'screenshot-manifest.json'),
    `${JSON.stringify({ schemaVersion: 1, commit, captures: screenshotManifest }, null, 2)}\n`);

  console.log(`cells: planned ${c.cellsPlanned || c.cellsRun}, run ${c.cellsRun}, failed ${c.cellsFailed}`);
  console.log(`errors: console ${c.consoleErrors}, page ${c.pageErrors}, warnings ${c.consoleWarnings}, failed requests ${c.failedRequests}`);
  console.log(`requests: total ${c.requests}, external ${c.externalRequests}`);
  console.log(`links scanned ${c.linksScanned} incl. shadow DOM: dead ${c.deadLinks}, broken-route ${c.brokenRoutes}, broken-anchor ${c.brokenAnchors}, external-unallowlisted ${c.externalLinks}, declared-host-route ${c.hostRouteLinks}`);
  console.log(`icons rendered ${c.iconsRendered}, data-icon keys checked ${c.iconKeysChecked}`);
  console.log(`strings scanned ${c.stringsScanned}, emoji hits ${c.emojiHits}`);
  console.log(`overflow route cells pass ${c.overflowCellsPass}/${c.cellsRun} (axis cells run ${c.axisCellsRun})`);
  console.log(`axis evidence: bangla cells ${c.banglaCellsChecked}, fallback-label cells ${c.banglaFallbackLabelCells}, unreviewed-bangla hits ${c.unreviewedBanglaHits}, bengali-digit cells ${c.bengaliDigitCells}, rtl cells ${c.rtlCellsChecked}, flip icons checked ${c.rtlFlipIconsChecked}, forced-colors cells ${c.forcedColorsCellsChecked}, motion-settled cells ${c.motionCellsChecked}, geometry parity checks ${c.geometryParityChecks} skipped ${c.geometryParitySkipped}`);
  console.log(`keyboard journeys: passed ${c.keyboardJourneysPassed}/${c.keyboardJourneysPlanned}, tab stops ${c.keyboardTabStops}, ringless stops ${c.keyboardRinglessStops}, trap checks ${c.keyboardTrapChecks}, focus returns ${c.keyboardFocusReturns}`);
  console.log(`design variants: checked ${c.designVariantsChecked}, gestures ${c.designVariantGestures}`);
  console.log(`standalone fixtures: planned ${c.standalonePlanned}, run ${c.standaloneRun}, not-run-shard ${c.standaloneNotRunShard}, product requests ${c.standaloneRequests}, harness favicon requests ${c.standaloneHarnessRequests}`);
  console.log(`interactions: declared ${c.interactionsDeclared}, attempted ${c.interactionsAttempted}, executed ${c.interactionsExecuted}, not-run-bounded ${c.interactionsNotRunBounded}, control presence checked ${c.controlPresenceChecked} components, focus failures ${c.controlFocusFailures}, gesture failures ${c.gestureFailures}, display-only components with controls ${c.displayOnlyWithControls}`);
  const boundedReasons = Object.entries(results.notRunBoundedReasons)
    .sort().map(([reason, count]) => `${reason}=${count}`).join(', ');
  console.log(`not-run-bounded by reason: ${boundedReasons || 'none'}`);
  for (const entry of results.notRun) {
    console.log(`NOT-RUN ${entry.item}: ${entry.reason}`);
  }
  for (const [item, reason] of NOT_RUN_MATRIX) {
    console.log(`NOT-RUN matrix ${item}: ${reason}`);
  }
  if (verifyLiveMode) {
    console.log(`live hash compare: files ${c.liveFilesCompared}, mismatches ${c.liveHashMismatches}`);
  }
  console.log(`screenshots: ${c.screenshots} captures in ${relative(ROOT, ARTIFACT_DIR) || ARTIFACT_DIR}`);
  console.log(`elapsed ${Math.round(elapsedMs / 1000)}s`);

  const byRule = new Map();
  for (const failure of results.failures) {
    if (!byRule.has(failure.rule)) byRule.set(failure.rule, []);
    byRule.get(failure.rule).push(failure);
  }
  let printed = 0;
  for (const [rule, failures] of [...byRule.entries()].sort()) {
    console.log(`FAIL ${rule} (${failures.length})`);
    for (const failure of failures) {
      if (printed >= MAX_PRINTED_FAILURES) break;
      console.log(`FAIL ${rule} ${failure.cell}`);
      console.log(`  ${failure.detail}`);
      printed += 1;
    }
  }
  if (results.failures.length > printed) {
    console.log(`... ${results.failures.length - printed} more failures in report.json`);
  }
  const passed = results.failures.length === 0;
  if (shard) {
    console.log(`shard result: ${passed ? 'no failures in shard' : `${results.failures.length} errors in shard`}; tier verdict: pending merge`);
  } else {
    console.log(passed
      ? `result: PASS (0 errors; ${c.interactionsNotRunBounded} interactions not-run-bounded and ${NOT_RUN_MATRIX.length} matrix items NOT-RUN as listed above) exit 0`
      : `result: FAIL (${results.failures.length} errors; ${c.interactionsNotRunBounded} interactions not-run-bounded, ${NOT_RUN_MATRIX.length} matrix items NOT-RUN) exit 1`);
  }
  process.exit(passed ? 0 : 1);
}

await main();
