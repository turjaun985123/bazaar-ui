/**
 * BazaarUI showcase shell (seat 43): hash router + chrome.
 * Binding: showcase-shell-ia.md, showcase-responsive.md,
 * system-route-manifests.md, apply-rulings R-05.
 * Law: shell chrome is showcase-owned markup, never bz-market-header /
 * bz-mobile-bottom-nav / bz-market-footer (shell-ia section 0.2); those
 * components appear only inside hosted demo stages.
 *
 * Route table: fetched from showcase/routes.json (seat 44). Rows may be an
 * array or { routes: [...] }; each row: { id?, pattern|path|route, page|
 * module|file, title? } where pattern uses :slug / :fslug / :pslug.
 * Missing/invalid routes.json falls back to the authored table below.
 * Page modules lazy-import from showcase/pages/<page>.js. Contract: default
 * export (or named mount/render) called as fn(ctx); may return a cleanup
 * function, a Node, an HTML string, or a promise of those. ctx:
 * { root, params, query, route, registry, ensureComponent, navigate,
 *   announce, prefs }. A missing page module renders an honest
 * not-yet-available state; the shell never bricks.
 *
 * Seat 75 coherence: concrete routes.json rows carry slug for detail,
 * foundations and pattern pages alike; matchRoute maps it to the
 * param name its section validates (slug / fslug / pslug), so a
 * foundations or pattern slug is never checked against the component
 * registry. The search dialog hosts seat 70 mountSearchOverlay
 * (showcase/pages/search.js), lazy-imported on first open, replacing
 * the former submit-only form; import failure renders an honest
 * fallback linking to the search page. image-gallery (seat 11)
 * landed at the final gate and is registered in COMPONENTS like
 * every other shipped component; no special case remains.
 */
import { COMPONENTS, GROUPS, FOUNDATIONS, PATTERNS, VERSION, bySlug, ensureComponent } from './registry.js';
import { createPreferenceController, resolveRouteAlias, sanitizeHash } from './toggles.js';

const REPO = 'https://github.com/turjaun985123/bazaar-ui';
const ICONS = {
  menu: '<path d="M4.5 7h15"/><path d="M4.5 12h15"/><path d="M4.5 17h15"/>',
  close: '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.4 15.4L20.5 20.5"/>',
  sliders: '<path d="M4 5.5h1.5M10.5 5.5H20M4 12h9.5M18.5 12H20M4 18.5h2.5M11.5 18.5H20"/><circle cx="8" cy="5.5" r="2.5"/><circle cx="16" cy="12" r="2.5"/><circle cx="9" cy="18.5" r="2.5"/>',
  external: '<path d="M10 5H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/><path d="M13.5 4.5h6v6M19.5 4.5L11 13"/>',
  copy: '<path d="M8.5 15.5h-2a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v2"/><path d="M10.5 8.5h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z"/>',
  check: '<path d="M4 12.8l5.2 5.2L20 6.8"/>',
};
const FLIP = new Set(['sliders', 'external']);
const icon = (key, size = 20) =>
  `<svg class="bz-icon${FLIP.has(key) ? ' flip-rtl' : ''}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[key]}</svg>`;
const LOGO = '<svg viewBox="0 0 32 32" width="28" height="28" fill="currentColor" aria-hidden="true" focusable="false"><path d="M16 3c3.5 3.5 10 6 10 13v6h-3.2v-5.8c0-4.4-3.6-6.6-6.8-9.4-3.2 2.8-6.8 5-6.8 9.4V22H6v-6c0-7 6.5-9.5 10-13Z"/><circle cx="16" cy="15" r="2"/><path d="M4 25.8q4-2.4 8 0t8 0 8 0" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';

/* English chrome strings. Unreviewed Bangla never renders (seat 44 /
   audit): the toggles panel carries the coverage label instead. */
const STR = {
  en: { skipMain: 'Skip to main content', skipNav: 'Skip to documentation navigation', menu: 'Menu',
    closeMenu: 'Close menu', home: 'Home', components: 'Components', foundations: 'Foundations',
    patterns: 'Patterns', search: 'Search documentation', searchLabel: 'Search components, attributes, events',
    prefs: 'Preferences', closePrefs: 'Close preferences', closeSearch: 'Close search', searchBtn: 'Search',
    primary: 'Primary', docs: 'Documentation', footerNav: 'Footer',
    licence: 'BazaarUI - single-file Web Components for ecommerce marketplaces. MIT licensed.',
    localBuild: 'local build', copyBuild: 'Copy build identifier', copied: 'Copied',
    theme: 'Theme', language: 'Language', numerals: 'Numerals', direction: 'Direction (RTL test)', motion: 'Motion',
    system: 'System', light: 'Light', dark: 'Dark', latin: 'Latin digits', bengali: 'Bengali digits',
    ltr: 'Left to right', rtl: 'Right to left', reduce: 'Reduce',
    prefNote: 'Preferences are stored on this device only. Copy the address bar link to share them.',
    notFound: 'Page not found', notFoundBody: 'There is no page at this address in the BazaarUI documentation.',
    tooLong: 'That link is too long to be a documentation address.',
    copyAddress: 'Copy address', suggestions: 'Nearest matches',
    missing: 'This page is not available yet', loadFail: 'This page could not load',
    missingBody: 'Its page module has not landed in this build. The shell and every other route keep working.',
    failBody: 'The page code failed to load. Check your connection and try again.',
    retry: 'Retry', loading: 'Loading', loaded: 'Loaded', viewCommit: 'View build commit',
    searchLoadFail: 'Search could not load here.',
    privacy: 'Privacy', fictionalFooter: 'Demo data on this page is fictional.',
    searchPageLink: 'Open the search page' },
};
/* Axis defaults for link serialization only. All preference logic
   (resolution, persistence, panel, coverage) is seat 44 toggles.js. */
const AXIS_DEFAULTS = { theme: 'system', lang: 'en', numerals: 'default', dir: 'ltr', motion: 'system' };
const FALLBACK_ROUTES = [
  { id: 'home', pattern: '/', page: 'home' },
  { id: 'components-index', pattern: '/components', page: 'components' },
  { id: 'component-detail', pattern: '/components/:slug', page: 'component-detail' },
  { id: 'foundations-index', pattern: '/foundations', page: 'shell' },
  { id: 'foundations-page', pattern: '/foundations/tokens', slug: 'tokens', page: 'foundations-type' },
  { id: 'foundations-page', pattern: '/foundations/colour', slug: 'colour', page: 'foundations-colour' },
  { id: 'foundations-page', pattern: '/foundations/typography', slug: 'typography', page: 'foundations-type' },
  { id: 'foundations-page', pattern: '/foundations/icons', slug: 'icons', page: 'foundations-icons' },
  { id: 'foundations-page', pattern: '/foundations/motion', slug: 'motion', page: 'foundations-type' },
  { id: 'foundations-page', pattern: '/foundations/accessibility', slug: 'accessibility', page: 'foundations-type' },
  { id: 'foundations-page', pattern: '/foundations/localisation', slug: 'localisation', page: 'foundations-localisation' },
  { id: 'foundations-page', pattern: '/foundations/honesty', slug: 'honesty', page: 'foundations-honesty' },
  { id: 'patterns-index', pattern: '/patterns', page: 'shell' },
  { id: 'pattern-page', pattern: '/patterns/results-page', slug: 'results-page', page: 'pattern-results' },
  { id: 'pattern-page', pattern: '/patterns/product-detail', slug: 'product-detail', page: 'pattern-product' },
  { id: 'pattern-page', pattern: '/patterns/cart', slug: 'cart', page: 'pattern-cart' },
  { id: 'pattern-page', pattern: '/patterns/checkout', slug: 'checkout', page: 'pattern-checkout' },
  { id: 'pattern-page', pattern: '/patterns/order-tracking', slug: 'order-tracking', page: 'pattern-order-tracking' },
  { id: 'search', pattern: '/search', page: 'search' },
  { id: 'privacy', pattern: '/privacy', page: 'privacy' },
];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (n) => controller ? controller.formatNumber(n, 'prose') : String(n);
/* Unreviewed Bangla never renders (audit / seat 44): English chrome, marked
   by the toggles panel coverage line, until speaker review is recorded. */
const t = () => STR.en;
/* Registry names render in Bangla only after speaker review is recorded
   on the row (bnReview: 'reviewed'); until then English, like components. */
const reviewedName = (row) => row.name.bnReview === 'reviewed'
  ? (row.name[prefs.lang] || row.name.en) : row.name.en;

let prefs = { theme:'system', lang:'en', numerals:'default', dir:'ltr', motion:'system' };
let controller = null;
let proposedSlugs = [];
let searchOverlay = null;
let searchOverlayLoading = null;
let routeTable = FALLBACK_ROUTES;
let mountToken = 0;
let cleanup = null;
let currentRoute = null;
let booted = false;
const pageCache = new Map();
const scrollMemory = new Map();
let entrySeq = 0;
let lastEntry = null;

function parseHash() {
  const raw = location.hash;
  if (raw.length > 2048) return { tooLong: true, raw };
  let body = raw.startsWith('#') ? raw.slice(1) : raw;
  const qi = body.indexOf('?');
  const path = qi >= 0 ? body.slice(0, qi) : body;
  const query = new Map();
  let malformed = false;
  if (qi >= 0) for (const pair of body.slice(qi + 1).split('&')) {
    if (!pair) continue;
    const eq = pair.indexOf('=');
    try {
      const k = decodeURIComponent(eq >= 0 ? pair.slice(0, eq) : pair);
      if (!query.has(k)) query.set(k, decodeURIComponent(eq >= 0 ? pair.slice(eq + 1) : ''));
    } catch { malformed = true; }
  }
  return { raw, path, query: malformed ? new Map() : query };
}
function syncPrefs(state) {
  for (const key of Object.keys(AXIS_DEFAULTS)) prefs[key] = state[key]?.chosen ?? AXIS_DEFAULTS[key];
}
function hashWithPrefs(path, query) {
  const q = new URLSearchParams();
  for (const [k, v] of query) if (!(k in AXIS_DEFAULTS)) q.set(k, v);
  for (const [key, def] of Object.entries(AXIS_DEFAULTS)) if (prefs[key] !== def) q.set(key, prefs[key]);
  const s = q.toString();
  return '#/' + path.replace(/^\//, '') + (s ? '?' + s : '');
}
const link = (path, query = new Map()) => hashWithPrefs(path, query);

/* ---------------- chrome ---------------- */
const rootEl = document.getElementById('shell-root');
let els = {};
function navModelHTML() {
  const s = t();
  const item = (path, label) => `<li><a href="${esc(link(path))}" data-route="${esc(path)}">${esc(label)}</a></li>`;
  let html = `<h2>${esc(s.docs)}</h2><ul>${item('/', s.home)}${item('/components', s.components)}`;
  html += item('/foundations', s.foundations) + item('/patterns', s.patterns) + '</ul>';
  html += `<h2>${esc(s.components)} <span class="nav-count" dir="ltr">${esc(num(COMPONENTS.length))}</span></h2>`;
  for (const g of GROUPS) {
    const members = COMPONENTS.filter((c) => c.group === g.slug);
    if (!members.length) continue;
    html += `<h2>${esc(reviewedName(g))}</h2><ul>` +
      members.map((c) => item('/components/' + c.slug, c.name.en)).join('') + '</ul>';
  }
  html += `<h2>${esc(s.foundations)}</h2><ul>` +
    FOUNDATIONS.map((f) => item('/foundations/' + f.slug, reviewedName(f))).join('') + '</ul>';
  html += `<h2>${esc(s.patterns)}</h2><ul>` +
    PATTERNS.map((p) => item('/patterns/' + p.slug, reviewedName(p))).join('') + '</ul>';
  /* No flip-rtl icon here or in the header repo link: both sit in
     breakpoint-hidden chrome (drawer / narrow header), where a
     display:none subtree reports no computed flip transform. The
     footer GitHub link keeps the flipping external icon. */
  html += `<div class="nav-foot">${buildMarkerHTML()}<br><a href="${REPO}" target="_blank" rel="noopener">GitHub</a></div>`;
  return html;
}
function buildMarkerHTML() {
  const sha = document.querySelector('meta[name="bazaar-build"]')?.content || 'local';
  if (!sha || sha === 'local') return `<span class="build-marker" dir="ltr"><code>BazaarUI ${esc(VERSION)} - ${esc(t().localBuild)}</code></span>`;
  const short = sha.slice(0, 7);
  return `<span class="build-marker" dir="ltr"><code>BazaarUI ${esc(VERSION)} - build ` +
    `<a href="${REPO}/commit/${esc(sha)}" target="_blank" rel="noopener" aria-label="${esc(t().viewCommit + ' ' + short + ' on GitHub')}">${esc(short)}</a></code>` +
    `<button type="button" data-copy-build="${esc(sha)}" aria-label="${esc(t().copyBuild)}">${icon('copy', 16)}</button></span>`;
}
function renderChrome() {
  const s = t();
  /* The static no-JS fallback carries its own h1 and a wide code
     block; once the shell chrome is up it must leave the DOM at
     once, not after the first route mounts, or the document has
     two h1s and a phantom horizontal overflow for the whole boot. */
  document.getElementById('static-fallback')?.remove();
  rootEl.innerHTML = `
  <style>:focus-visible{outline:3px solid var(--bz-focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--bz-focus-inner)}</style>
  <a class="skip-link" href="#/" data-skip="main">${esc(s.skipMain)}</a>
  <a class="skip-link" href="#/" data-skip="nav">${esc(s.skipNav)}</a>
  <header class="shell-header"><div class="shell-header-inner">
    <button type="button" class="shell-btn menu-btn" aria-expanded="false" aria-controls="shell-drawer" aria-label="${esc(s.menu)}">${icon('menu')}<span class="btn-label" aria-hidden="true">${esc(s.menu)}</span></button>
    <a class="lockup" href="${esc(link('/'))}">${LOGO}<span><strong>Bazaar</strong>UI</span><span class="vh"> ${esc(s.home.toLowerCase())}</span></a>
    <nav class="shell-primary" aria-label="${esc(s.primary)}">
      <a href="${esc(link('/components'))}" data-section="components">${esc(s.components)}</a>
      <a href="${esc(link('/foundations'))}" data-section="foundations">${esc(s.foundations)}</a>
      <a href="${esc(link('/patterns'))}" data-section="patterns">${esc(s.patterns)}</a>
    </nav>
    <span class="shell-header-spacer"></span>
    <button type="button" class="search-entry" aria-label="${esc(s.searchLabel)}" aria-haspopup="dialog">${icon('search')}<span class="search-label" aria-hidden="true">${esc(s.searchLabel)}</span><span class="search-kbd" aria-hidden="true">/</span></button>
    <button type="button" class="shell-btn prefs-btn" aria-haspopup="dialog" aria-expanded="false" aria-label="${esc(s.prefs)}">${icon('sliders')}<span class="btn-label" aria-hidden="true">${esc(s.prefs)}</span></button>
    <a class="shell-header-link repo-link" href="${REPO}" target="_blank" rel="noopener">GitHub</a>
  </div></header>
  <div class="rtl-strip-slot"></div>
  <div class="shell-layout">
    <aside class="shell-sidebar" id="shell-sidebar"></aside>
    <main class="shell-main" id="main" tabindex="-1"></main>
  </div>
  <footer class="shell-footer"><div class="shell-footer-inner">
    <p>${esc(s.licence)}</p>
    <p>${esc(s.fictionalFooter)}</p>
    <nav aria-label="${esc(s.footerNav)}"><ul>
      <li><a href="${esc(link('/'))}">${esc(s.home)}</a></li>
      <li><a href="${esc(link('/components'))}">${esc(s.components)}</a></li>
      <li><a href="${esc(link('/foundations'))}">${esc(s.foundations)}</a></li>
      <li><a href="${esc(link('/patterns'))}">${esc(s.patterns)}</a></li>
      <li><a href="${esc(link('/privacy'))}">${esc(s.privacy)}</a></li>
      <li><a href="${REPO}" target="_blank" rel="noopener">GitHub ${icon('external', 16)}</a></li>
    </ul></nav>
    ${buildMarkerHTML()}
  </div></footer>
  <div class="drawer-wrap" hidden>
    <button type="button" class="scrim" tabindex="-1" aria-hidden="true"></button>
    <div class="drawer" id="shell-drawer" role="dialog" aria-modal="true" aria-label="${esc(s.docs)}">
      <div class="drawer-head">
        <a class="lockup" href="${esc(link('/'))}">${LOGO}<span><strong>Bazaar</strong>UI</span><span class="vh"> ${esc(s.home.toLowerCase())}</span></a>
        <button type="button" class="shell-btn drawer-close" aria-label="${esc(s.closeMenu)}">${icon('close')}</button>
      </div>
      <button type="button" class="drawer-search">${icon('search')}${esc(s.search)}</button>
      <div class="drawer-nav-slot"></div>
    </div>
  </div>
  <dialog class="shell-dialog search-dialog" aria-labelledby="shell-search-title">
    <div class="dialog-head"><h2 id="shell-search-title">${esc(s.search)}</h2>
      <button type="button" class="shell-btn dialog-close" aria-label="${esc(s.closeSearch)}">${icon('close')}</button></div>
    <div class="search-overlay-mount"></div>
  </dialog>
  <dialog class="shell-dialog prefs-dialog" aria-labelledby="shell-prefs-title">
    <div class="dialog-head"><h2 id="shell-prefs-title">${esc(s.prefs)}</h2>
      <button type="button" class="shell-btn dialog-close" aria-label="${esc(s.closePrefs)}">${icon('close')}</button></div>
    <div class="prefs-body"></div>
    <p class="dialog-note">${esc(s.prefNote)}</p>
  </dialog>
  <p class="vh" role="status" aria-live="polite" id="shell-live"></p>`;
  els = {
    header: rootEl.querySelector('.shell-header'), main: rootEl.querySelector('#main'),
    sidebar: rootEl.querySelector('#shell-sidebar'), menuBtn: rootEl.querySelector('.menu-btn'),
    drawerWrap: rootEl.querySelector('.drawer-wrap'), drawer: rootEl.querySelector('#shell-drawer'),
    searchBtn: rootEl.querySelector('.search-entry'), prefsBtn: rootEl.querySelector('.prefs-btn'),
    searchDialog: rootEl.querySelector('.search-dialog'), prefsDialog: rootEl.querySelector('.prefs-dialog'),
    searchMount: rootEl.querySelector('.search-overlay-mount'),
    live: rootEl.querySelector('#shell-live'),
  };
  const nav = document.createElement('nav');
  nav.className = 'shell-nav';
  nav.setAttribute('aria-label', s.docs);
  nav.innerHTML = navModelHTML();
  els.nav = nav;
  placeNav();
  wireChrome();
  markActive();
}
const wide = matchMedia('(min-width: 1024px)');
function placeNav() {
  if (!els.nav) return;
  const hadFocus = els.nav.contains(document.activeElement)
    || (wide.matches && els.drawerWrap && !els.drawerWrap.hidden
      && els.drawerWrap.contains(document.activeElement));
  if (wide.matches) { closeDrawer(false); els.sidebar.append(els.nav); }
  else rootEl.querySelector('.drawer-nav-slot').append(els.nav);
  if (hadFocus) {
    const target = wide.matches
      ? els.nav.querySelector('[aria-current="page"]') || els.nav.querySelector('a')
      : els.menuBtn;
    target?.focus({ preventScroll: true });
  }
}
function announce(msg) { if (els.live) { els.live.textContent = ''; requestAnimationFrame(() => { els.live.textContent = msg; }); } }
let drawerInerted = [];
function openDrawer() {
  els.drawerWrap.hidden = false;
  els.menuBtn.setAttribute('aria-expanded', 'true');
  drawerInerted = [...rootEl.children]
    .filter((el) => el !== els.drawerWrap && !el.inert);
  for (const el of drawerInerted) el.inert = true;
  els.drawer.querySelector('.drawer-close').focus({ preventScroll: true });
}
function closeDrawer(refocus = true) {
  if (!els.drawerWrap || els.drawerWrap.hidden) return;
  els.drawerWrap.hidden = true;
  els.menuBtn.setAttribute('aria-expanded', 'false');
  for (const el of drawerInerted) el.inert = false;
  drawerInerted = [];
  if (refocus) els.menuBtn.focus({ preventScroll: true });
}
function renderPrefs() {
  controller?.renderPanel(els.prefsDialog.querySelector('.prefs-body'),
    { onClose: () => els.prefsDialog.close() });
}
let dialogReturn = null;
function openDialog(dialog, invoker, { skipFocus = false } = {}) {
  dialogReturn = invoker;
  if (!dialog.open) dialog.showModal();
  if (skipFocus) return;
  const first = dialog.querySelector('input[type="search"], input:checked, button');
  first?.focus({ preventScroll: true });
}
/* Seat 70 overlay, lazy-imported on first open and kept mounted so
   its session query survives close/reopen. Navigation re-serialises
   through link() so global preference keys ride along. */
function openSearch(invoker) {
  openDialog(els.searchDialog, invoker || els.searchBtn, { skipFocus: true });
  if (searchOverlay) { searchOverlay.focus(); return; }
  if (!searchOverlayLoading) {
    searchOverlayLoading = import('./pages/search.js')
      .then((mod) => {
        if (typeof mod.mountSearchOverlay !== 'function') throw new Error('no mountSearchOverlay');
        searchOverlay = mod.mountSearchOverlay(els.searchMount, {
          formatNumber: (n) => num(n),
          onClose: () => { if (els.searchDialog.open) els.searchDialog.close(); },
          onNavigate: (href) => {
            const body = String(href).replace(/^#/, '');
            const qi = body.indexOf('?');
            const path = qi >= 0 ? body.slice(0, qi) : body;
            const query = new Map(qi >= 0 ? new URLSearchParams(body.slice(qi + 1)) : []);
            location.hash = link(path || '/', query);
          },
        });
        if (els.searchDialog.open) searchOverlay.focus();
      })
      .catch(() => {
        searchOverlayLoading = null;
        const s = t();
        els.searchMount.innerHTML = `<p>${esc(s.searchLoadFail)}</p>
          <p><a href="${esc(link('/search'))}">${esc(s.searchPageLink)}</a>
          <button type="button" class="shell-btn" data-search-retry>${esc(s.retry)}</button></p>`;
        els.searchMount.querySelector('[data-search-retry]')
          ?.addEventListener('click', () => openSearch(invoker));
        els.searchMount.querySelector('a')?.focus({ preventScroll: true });
      });
  }
}
function wireChrome() {
  els.menuBtn.addEventListener('click', openDrawer);
  els.drawer.querySelector('.drawer-close').addEventListener('click', () => closeDrawer());
  els.drawerWrap.querySelector('.scrim').addEventListener('click', () => closeDrawer());
  els.drawer.querySelector('.drawer-search').addEventListener('click', () => {
    closeDrawer(false); openSearch(els.searchBtn);
  });
  els.nav.addEventListener('click', (e) => { if (e.target.closest('a')) closeDrawer(false); });
  els.searchBtn.addEventListener('click', () => openSearch(els.searchBtn));
  const prefetchSearch = () => { if (!searchOverlay && !searchOverlayLoading) import('./pages/search.js').catch(() => {}); };
  els.searchBtn.addEventListener('pointerover', prefetchSearch);
  els.searchBtn.addEventListener('focus', prefetchSearch);
  els.prefsBtn.addEventListener('click', () => {
    els.prefsBtn.setAttribute('aria-expanded', 'true'); openDialog(els.prefsDialog, els.prefsBtn);
  });
  for (const dialog of [els.searchDialog, els.prefsDialog]) {
    dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      els.prefsBtn.setAttribute('aria-expanded', 'false');
      dialogReturn?.focus({ preventScroll: true }); dialogReturn = null;
    });
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  }
  rootEl.querySelectorAll('[data-skip]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const target = a.dataset.skip === 'main'
      ? els.main.querySelector('h1') || els.main
      : wide.matches ? els.nav.querySelector('h2') : els.menuBtn;
    if (target) {
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  }));
  rootEl.querySelectorAll('[data-copy-build]').forEach((btn) =>
    btn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(btn.dataset.copyBuild); announce(t().copied); } catch { /* clipboard unavailable */ }
    }));
  els.nav.addEventListener('pointerover', (e) => prefetchFor(e.target.closest('a')));
  els.nav.addEventListener('focusin', (e) => prefetchFor(e.target.closest('a')));
}
document.addEventListener('keydown', (e) => {
  const modalAbove = els.searchDialog?.open || els.prefsDialog?.open
    || (globalThis[Symbol.for('bz.overlay-stack.v1')]?.entries?.length ?? 0) > 0;
  if (e.key === 'Escape' && els.drawerWrap && !els.drawerWrap.hidden && !modalAbove) closeDrawer();
  /* Explicit Tab cycle for the shell dialogs: native showModal
     trapping still lets focus land on body between the last and
     first controls when the overlay re-renders its contents, which
     reads as focus escaping the modal. Cycle within the dialog. */
  if (e.key === 'Tab') {
    const dialog = els.searchDialog?.open ? els.searchDialog
      : els.prefsDialog?.open ? els.prefsDialog : null;
    if (dialog) {
      const focusables = [...dialog.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex^="-"])')]
        .filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (focusables.length) {
        const first = focusables[0], last = focusables[focusables.length - 1];
        const inside = dialog.contains(document.activeElement);
        if (!inside || (e.shiftKey && document.activeElement === first)
          || (!e.shiftKey && document.activeElement === last)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus({ preventScroll: true });
        }
      }
    }
  }
  if (e.key === 'Tab' && els.drawerWrap && !els.drawerWrap.hidden) {
    const focusables = [...els.drawer.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex^="-"])')]
      .filter((el) => el.offsetParent !== null);
    if (!focusables.length) return;
    const first = focusables[0], last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
    /* document.activeElement is the host when focus is inside a
       component shadow root; walk the composed path so typing in a
       component field never triggers the shortcut. */
    const typing = e.composedPath().some((n) => n instanceof Element
      && (n.matches('input, textarea, select') || n.isContentEditable
        || n.getAttribute('role') === 'textbox' || n.getAttribute('role') === 'combobox'));
    const drawerOpen = els.drawerWrap && !els.drawerWrap.hidden;
    if (!typing && !drawerOpen && els.searchDialog && !els.searchDialog.open
      && !els.prefsDialog?.open) { e.preventDefault(); openSearch(els.searchBtn); }
  }
});
addEventListener('scroll', () => els.header?.classList.toggle('scrolled', scrollY > 0), { passive: true });
wide.addEventListener('change', placeNav);

/* ---------------- routing ---------------- */
function matchRoute(path) {
  for (const row of routeTable) {
    const pattern = (row.pattern || row.path || row.route || '').replace(/^#/, '');
    const pSegs = pattern.split('/').filter(Boolean);
    const segs = path.split('/').filter(Boolean);
    if (pSegs.length !== segs.length) continue;
    const params = {};
    let ok = true;
    pSegs.forEach((p, i) => {
      if (p.startsWith(':')) params[p.slice(1)] = segs[i];
      else if (p !== segs[i]) ok = false;
    });
    if (!ok) continue;
    if (row.slug && pattern === path) {
      if (path.startsWith('/foundations/')) params.fslug = params.fslug || row.slug;
      else if (path.startsWith('/patterns/')) params.pslug = params.pslug || row.slug;
      else params.slug = params.slug || row.slug;
    }
    if (params.slug && !bySlug.has(params.slug)) return null;
    if (params.fslug && !FOUNDATIONS.some((f) => f.slug === params.fslug)) return null;
    if (params.pslug && !PATTERNS.some((p) => p.slug === params.pslug)) return null;
    return { row, params, pattern };
  }
  return null;
}
function viewName(match, path) {
  const s = t();
  if (!match) return s.notFound;
  const { params, pattern } = match;
  if (params.slug) return bySlug.get(params.slug)?.name.en
    || params.slug.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  if (params.fslug) return reviewedName(FOUNDATIONS.find((f) => f.slug === params.fslug)) || params.fslug;
  if (params.pslug) return reviewedName(PATTERNS.find((p) => p.slug === params.pslug)) || params.pslug;
  if (path === '/' || path === '') return 'BazaarUI';
  if (path.startsWith('/components')) return s.components;
  if (path.startsWith('/foundations')) return s.foundations;
  if (path.startsWith('/patterns')) return s.patterns;
  if (path.startsWith('/search')) return s.search;
  if (path.startsWith('/privacy')) return s.privacy;
  return match.row.title || pattern;
}
function markActive() {
  if (!els.nav) return;
  const { path } = parseHash();
  const canonical = path === '' ? '/' : path;
  els.nav.querySelectorAll('a[data-route]').forEach((a) => {
    if (a.dataset.route === canonical) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  const section = canonical.split('/')[1];
  rootEl.querySelectorAll('.shell-primary a').forEach((a) =>
    a.classList.toggle('section-active', a.dataset.section === section));
  const active = els.nav.querySelector('[aria-current="page"]');
  if (active && wide.matches) {
    const box = els.sidebar.getBoundingClientRect(), row = active.getBoundingClientRect();
    if (row.top < box.top || row.bottom > box.bottom) els.sidebar.scrollTop += row.top - box.top - 48;
  }
}
function suggestions(path) {
  const last = path.split('/').filter(Boolean).pop() || '';
  const pool = [
    ...COMPONENTS.map((c) => ({ label: c.name.en, path: '/components/' + c.slug, slug: c.slug })),
    ...FOUNDATIONS.map((f) => ({ label: f.name.en, path: '/foundations/' + f.slug, slug: f.slug })),
    ...PATTERNS.map((p) => ({ label: p.name.en, path: '/patterns/' + p.slug, slug: p.slug })),
  ];
  const dist = (a, b) => {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  };
  return pool.map((p) => ({ ...p, score: p.slug.startsWith(last) || last.startsWith(p.slug) ? 0 : dist(last.toLowerCase(), p.slug) }))
    .filter((p) => p.score <= 3).sort((a, b) => a.score - b.score).slice(0, 3);
}
function shellView(kind, path, raw) {
  const s = t();
  if (kind === 'unknown') {
    const shown = (raw || '').slice(0, 80);
    const sugg = suggestions(path);
    return `<section class="shell-view">${icon('search', 32)}
      <h1 tabindex="-1">${esc(s.notFound)}</h1>
      <p>${esc(raw && raw.length > 2048 ? s.tooLong : s.notFoundBody)}</p>
      <div class="attempted" dir="ltr"><code>${esc(shown)}</code>
        <button type="button" class="shell-btn" data-copy-address>${icon('copy', 16)} ${esc(s.copyAddress)}</button></div>
      ${sugg.length ? `<h2>${esc(s.suggestions)}</h2><ul>${sugg.map((p) =>
        `<li><a href="${esc(link(p.path))}">${esc(p.label)}</a></li>`).join('')}</ul>` : ''}
      <div class="actions"><a href="${esc(link('/search'))}">${esc(s.search)}</a>
        <a href="${esc(link('/components'))}">${esc(s.components)}</a>
        <a href="${esc(link('/'))}">${esc(s.home)}</a></div></section>`;
  }
  const missing = kind === 'missing';
  return `<section class="shell-view"><h1 tabindex="-1">${esc(missing ? s.missing : s.loadFail)}</h1>
    <p>${esc(missing ? s.missingBody : s.failBody)}</p>
    <p dir="ltr"><code>${esc(path)}</code></p>
    <div class="actions"><button type="button" class="primary-btn" data-retry>${esc(s.retry)}</button>
      <a href="${esc(link('/components'))}">${esc(s.components)}</a>
      <a href="${esc(link('/'))}">${esc(s.home)}</a></div></section>`;
}
function indexFallback(path) {
  /* Shell-rendered foundations/patterns indexes (shell-ia 1.2). */
  const s = t();
  const rows = path === '/foundations' ? FOUNDATIONS : PATTERNS;
  const title = path === '/foundations' ? s.foundations : s.patterns;
  return `<section class="shell-view"><h1 tabindex="-1">${esc(title)}</h1>
    <ul class="index-list">${rows.map((r) =>
      `<li><a href="${esc(link(path + '/' + r.slug))}">${esc(reviewedName(r))}</a></li>`).join('')}</ul></section>`;
}
function loadPage(page) {
  if (!pageCache.has(page)) {
    pageCache.set(page, import(page.startsWith('.') ? page : './pages/' + page + '.js').catch((err) => {
      pageCache.delete(page); throw err;
    }));
  }
  return pageCache.get(page);
}
function prefetchFor(anchor) {
  if (!anchor || navigator.connection?.saveData ||
      /2g/.test(navigator.connection?.effectiveType || '')) return;
  const path = anchor.dataset.route;
  const match = path && matchRoute(path);
  const page = match?.row.page || match?.row.module || match?.row.file;
  if (page && page !== 'shell') setTimeout(() => loadPage(String(page).replace(/^showcase\//, './')).catch(() => {}), 120);
}
async function navigate({ cold = false } = {}) {
  const token = ++mountToken;
  let { raw, path, query, tooLong } = parseHash();
  const alias = resolveRouteAlias(raw, {
    shippedSlugs: COMPONENTS.map((c) => c.slug),
    proposedSlugs });
  if (alias?.target) {
    history.replaceState(history.state, '', alias.target);
    ({ raw, path, query } = parseHash());
  }
  const clean = sanitizeHash(location.hash);
  if (!tooLong && raw !== '' && clean.hash !== location.hash) {
    history.replaceState(history.state, '', clean.hash);
    ({ raw, path, query } = parseHash());
  }
  if (controller) syncPrefs(controller.getState());
  if (path === '') path = '/';
  const malformed = tooLong || path.includes('//') || !path.startsWith('/');
  const match = malformed ? null : matchRoute(path);
  const name = viewName(match, path);
  document.title = controller ? controller.applyTitleSuffix(path === '/' && match
    ? 'BazaarUI - Single-file Web Components for ecommerce marketplaces'
    : `${name} - BazaarUI`) : `${name} - BazaarUI`;
  closeDrawer(false);
  for (const d of [els.searchDialog, els.prefsDialog]) if (d?.open) d.close();
  if (typeof cleanup === 'function') { try { cleanup(); } catch { /* page cleanup */ } }
  cleanup = null;
  currentRoute = { path, query, match };
  markActive();
  const focusBefore = document.activeElement;
  /* Busy lifecycle is shell-owned: main is aria-busy from navigation
     start until the route (or its error view) has rendered, so no
     page can leave the route looking stuck loading, and nothing
     samples a half-mounted route as settled. */
  els.main.setAttribute('aria-busy', 'true');
  let mounting = false;
  const skeletonTimer = setTimeout(() => {
    /* Only while the page module is still loading. Once mounting
       begins the page owns main; a late skeleton would wipe the
       DOM the page is writing into and strand its loading state. */
    if (token === mountToken && !mounting) els.main.innerHTML =
      `<section class="shell-view"><h1 tabindex="-1">${esc(name)}</h1>
       <div aria-hidden="true"><div class="skeleton-bar w60"></div><div class="skeleton-bar"></div>
       <div class="skeleton-bar stage"></div></div><p class="vh">${esc(t().loading)}</p></section>`;
  }, 150);
  let html = null;
  if (!match) html = shellView('unknown', path, raw);
  else {
    const page = match.row.page || match.row.module || match.row.file;
    try {
      if (!page || page === 'shell') throw Object.assign(new Error('no page module'), { missing: true });
      const mod = await loadPage(String(page).replace(/^showcase\//, './').replace(/^(?!\.)/, './pages/').replace(/\.js$/, '') + '.js');
      if (token !== mountToken) return;
      const fn = mod.default || mod.mount || mod.render;
      if (typeof fn !== 'function') throw Object.assign(new Error('page exports no mount'), { missing: true });
      mounting = true;
      clearTimeout(skeletonTimer);
      els.main.innerHTML = '';
      const result = await fn(els.main, {
        root: els.main, params: match.params, query: Object.fromEntries(query),
        route: match.row, lang: prefs.lang, components: COMPONENTS,
        registry: { COMPONENTS, GROUPS, FOUNDATIONS, PATTERNS, VERSION },
        ensureComponent, prefs: controller, stampMount: (el) => controller?.stampMount(el),
        announce, navigate: (p, q) => { location.hash = link(p, q || new Map()); },
      });
      if (token !== mountToken) return;
      if (typeof result === 'function') cleanup = result;
      else if (result instanceof Node) els.main.append(result);
      else if (typeof result === 'string') els.main.innerHTML = result;
      if (!els.main.querySelector('h1')) {
        const h1 = document.createElement('h1');
        h1.tabIndex = -1; h1.textContent = name; els.main.prepend(h1);
      }
    } catch (err) {
      if (token !== mountToken) return;
      const missing = err?.missing || /Failed to fetch|404|Cannot find|error loading/i.test(String(err?.message || err));
      html = (path === '/foundations' || path === '/patterns') && missing
        ? indexFallback(path) : shellView(missing ? 'missing' : 'error', path, raw);
    }
  }
  clearTimeout(skeletonTimer);
  if (token !== mountToken) return;
  if (html !== null) els.main.innerHTML = html;
  els.main.removeAttribute('aria-busy');
  els.main.querySelector('[data-retry]')?.addEventListener('click', () => navigate());
  els.main.querySelector('[data-copy-address]')?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(location.href); announce(t().copied); } catch { /* unavailable */ }
  });
  if (!booted) {
    booted = true;
    document.documentElement.dataset.bzBooted = '1';
    document.getElementById('static-fallback')?.remove();
  }
  /* Focus + scroll (shell-ia 10.2/10.4). */
  const section = query.get('section');
  const sectionEl = section && els.main.querySelector(`[data-section="${CSS.escape(section)}"], #section-${CSS.escape(section)}`);
  const entry = history.state?.bzEntry;
  const restored = !cold && entry !== undefined && scrollMemory.has(entry) && entry !== lastEntry;
  if (cold) {
    if (sectionEl) sectionEl.scrollIntoView({ behavior: 'auto' });
  } else if (restored) {
    window.scrollTo(0, scrollMemory.get(entry));
    const invoker = els.nav.querySelector(`a[data-route="${CSS.escape(path)}"]`);
    const restoredTarget = invoker || els.main.querySelector('h1');
    if (restoredTarget && !restoredTarget.hasAttribute('tabindex')
      && restoredTarget.tagName === 'H1') restoredTarget.setAttribute('tabindex', '-1');
    restoredTarget?.focus({ preventScroll: true });
  } else {
    const h1 = els.main.querySelector('h1') || els.main;
    if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1');
    if (document.activeElement === focusBefore || focusBefore === document.body
      || document.activeElement === document.body) {
      h1.setAttribute('data-bz-focus-ring', '');
      h1.focus({ preventScroll: true });
      h1.addEventListener('blur', () => h1.removeAttribute('data-bz-focus-ring'), { once: true });
    } else announce(`${t().loaded}: ${name}`);
    if (sectionEl) sectionEl.scrollIntoView({ behavior: 'auto' });
    else window.scrollTo(0, 0);
  }
  lastEntry = entry;
}
addEventListener('hashchange', () => {
  if (lastEntry !== undefined && lastEntry !== null) scrollMemory.set(lastEntry, window.scrollY);
  if (history.state?.bzEntry === undefined) {
    history.replaceState({ ...(history.state || {}), bzEntry: ++entrySeq }, '');
  }
  navigate();
});
async function loadRouteTable() {
  try {
    const res = await fetch('showcase/routes.json', { headers: { accept: 'application/json' } });
    if (!res.ok) return;
    const data = await res.json();
    proposedSlugs = (data.proposedComponents || []).map((p) => p.slug);
    const rows = Array.isArray(data) ? data : data.routes;
    if (Array.isArray(rows) && rows.length) {
      routeTable = rows.map((r) => ({ ...r, pattern: r.pattern || r.path,
        title: typeof r.title === 'object' ? r.title.en : r.title }));
    }
  } catch { /* fallback table stands */ }
}
(async function boot() {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  renderChrome();
  controller = createPreferenceController({
    liveRegion: els.live,
    isPanelOpen: () => els.prefsDialog.open,
    onChange(state) {
      syncPrefs(state);
      const count = els.nav.querySelector('.nav-count');
      if (count) count.textContent = num(COMPONENTS.length);
      rootEl.querySelectorAll('a[href^="#/"]').forEach((a) => {
        const href = a.getAttribute('href').slice(1);
        const qi = href.indexOf('?');
        const p = qi >= 0 ? href.slice(0, qi) : href;
        const kept = new Map();
        if (qi >= 0) for (const pair of href.slice(qi + 1).split('&')) {
          if (!pair) continue;
          const eq = pair.indexOf('=');
          try {
            const k = decodeURIComponent(eq >= 0 ? pair.slice(0, eq) : pair);
            if (!kept.has(k)) kept.set(k, decodeURIComponent(eq >= 0 ? pair.slice(eq + 1) : ''));
          } catch { /* malformed pair dropped */ }
        }
        a.setAttribute('href', link(p, kept));
      });
    },
  });
  syncPrefs(controller.getState());
  renderPrefs();
  controller.renderRtlStrip(rootEl.querySelector('.rtl-strip-slot'));
  await loadRouteTable();
  if (history.state?.bzEntry === undefined) {
    history.replaceState({ ...(history.state || {}), bzEntry: ++entrySeq }, '');
  }
  await navigate({ cold: true });
})();
