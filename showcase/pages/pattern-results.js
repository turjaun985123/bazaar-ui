/* BazaarUI showcase pattern: search and results page (applier seat 53).
   Binding: showcase-patterns.md (template, scenarios, stage, event log),
   pattern-results-page.md (composition, sponsored cap, zero-results
   ladder, URL grammar), audits R-05 (shell-rendered indexes; this page
   owns only this module, scoped styles inside it).
   Live composed demo over showcase/data/demo.json via ../demo.js.
   Zero emoji, custom inline SVG only, no external resources.
   Route: #/patterns/results-page (routes.json pattern-page row,
   page pattern-results, module showcase/pages/pattern-results.js). */
import { loadDemoData, DISCLOSURE, createDemoClock, ratingSummary } from '../demo.js';

const ICONS = {
  'info-circle': '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
  check: '<path d="M4 12.8l5.2 5.2L20 6.8"/>',
  refresh: '<path d="M19 12a7 7 0 1 1-2-5"/><path d="M16 3.5h4.5V8"/>',
  trash: '<path d="M4 6.5h16M9.5 6.5V4.5h5v2"/><path d="M6 6.5l1.1 12A2 2 0 0 0 9.1 20h5.8a2 2 0 0 0 2-1.5L18 6.5"/><path d="M10 10.5v6M14 10.5v6"/>',
  copy: '<path d="M8.5 15.5h-2a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v2"/><path d="M10.5 8.5h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.4 15.4L20.5 20.5"/>',
  'warning-triangle': '<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
  'arrow-left': '<path d="M19.5 12H5M10.5 5.5L4 12l6.5 6.5"/>',
  'arrow-right': '<path d="M4.5 12H19M13.5 5.5L20 12l-6.5 6.5"/>',
};
const FLIP = new Set(['arrow-left', 'arrow-right']);
const icon = (key, size = 20) =>
  `<svg class="bz-pr-ic${FLIP.has(key) ? ' bz-pr-flip' : ''}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" data-icon="${key}">${ICONS[key] || ICONS['info-circle']}</svg>`;
const esc = (v) => String(v ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const clone = (v) => JSON.parse(JSON.stringify(v ?? null));

const COMPONENTS_USED = [
  ['breadcrumb-trail', 'bz-breadcrumb-trail', 'Trail above the heading block', 'Required', 'items property; current crumb last'],
  ['search-bar', 'bz-search-bar', 'Submitted query stays editable; suggestions are host groups', 'Required', 'value property echoed by host; bz-search-submit'],
  ['category-rail', 'bz-category-rail', 'Category destinations, All first, one aria-current', 'Required', 'items + value; filter mode emits bz-category-select'],
  ['filter-panel', 'bz-filter-panel', 'Facet engine: inline sidebar or draft-and-apply sheet', 'Required', 'facets schema + controlled value; bz-filter-change'],
  ['results-toolbar', 'bz-results-toolbar', 'Exact count and scope, filter trigger, sponsored and stale lines', 'Required', 'count + count-state + scope; bz-filter-open'],
  ['sort-select', 'bz-sort-select', 'The one sort control, slotted in the toolbar', 'Required', 'options + value; bz-sort-change, host echoes'],
  ['filter-chips', 'bz-filter-chips', 'Applied state only, never sheet draft', 'Conditional: filters applied', 'same facets + value as the panel'],
  ['promo-banner', 'bz-promo-banner', 'Campaign slot above the grid, gated claim, dismissible', 'Conditional: live campaign', 'structured claim fields; bz-promo-dismiss'],
  ['flash-sale-countdown', 'bz-flash-sale-countdown', 'Deadline instrument slotted in the promo banner', 'Conditional: live campaign', 'ends-at + server-now from the demo clock'],
  ['product-card', 'bz-product-card', 'Grid items; sponsored label first in the card body', 'Required', 'sponsored + sponsor-name, or placement suppressed'],
  ['skeleton-card', 'bz-skeleton-card', 'First-load placeholder grid, same geometry', 'Conditional: first load', 'kind="product"; host owns busy status'],
  ['empty-state', 'bz-empty-state', 'Zero-results recovery and full-surface error panel', 'Conditional: zero or error', 'kind + reason; bz-empty-action'],
  ['pagination-bar', 'bz-pagination-bar', 'Numbered pages at wide stage widths', 'Conditional: more than one page', 'page + total-pages; bz-page-change'],
  ['load-more', 'bz-load-more', 'Explicit continuation at narrow stage widths', 'Conditional: more than one page', 'state + loaded/total counts; bz-load-more-request'],
];
const SCENARIOS = [
  { id: 'standard-results', label: 'Standard results', caption: 'Exact count with scope, category rail, inline filters at wide widths, labelled sponsored items in relevance order. Try a category, a facet, or a sort.', state: {} },
  { id: 'filtered-applied', label: 'Filters applied', caption: 'Chips render applied state only. Remove a chip or clear all: each emits one change and the count, grid and host URL move together.', state: { facets: { availability: ['in-stock'], price: { presetId: 'under-5000' } } } },
  { id: 'filter-sheet-draft', label: 'Filter sheet, draft and apply', caption: 'Shown at 390px stage width. Draft edits never appear as chips; closing without applying discards them. Simulated count fetch: the apply count settles after 600 ms.', stage: 'phone', state: { facets: { availability: ['in-stock'] } } },
  { id: 'zero-results', label: 'Zero results', caption: 'Confirmed emptiness with the recovery ladder: undo, loosen one constraint with its exact count, clear filters, broaden, or browse. No sponsored fill disguised as matches.', state: { q: 'demo nonexistent widget', facets: { availability: ['in-stock'] } } },
  { id: 'loading-first', label: 'First load', caption: 'Skeleton grid box-for-box with the real grid; a loading status is not zero results. Simulated host response after 1.2 seconds, then results patch in place.', state: { status: 'loading' } },
  { id: 'stale-and-error', label: 'Stale, then error', caption: 'Previous results stay visible, labelled stale, while a simulated refresh fails after 1 second. The error is never rendered as confirmed emptiness; retry recovers.', state: { status: 'stale-error' } },
  { id: 'sponsored-scope', label: 'Sponsored labelling', caption: 'At most two sponsored insertions per demo batch, each labelled with its sponsor and disclosed in the toolbar. Switch to any explicit sort and sponsored placement leaves the order.', state: { sponsored: true } },
  { id: 'load-more-end', label: 'Load more to the end', caption: 'Shown at 390px stage width. Remaining count is exact, appended batches continue the same grid, and the end state is stated. No infinite scroll.', stage: 'phone', state: { loaded: 1 } },
];
const STAGES = [['compact', 320], ['phone', 390], ['tablet', 768], ['desktop', 1024], ['full', null]];
const SORTS = [
  { value: 'relevance', label: 'Relevance', description: 'Relevance order for your search. Sponsored results may appear in this order and are labelled.' },
  { value: 'most-reviewed', label: 'Most reviewed, demo order', description: 'Demo host order by verified-delivered rating count; no sales data exists in the demo world.' },
  { value: 'price-asc', label: 'Price: low to high', description: 'Item price only. Coupons and EMI are excluded.', priceBasis: 'item' },
  { value: 'price-desc', label: 'Price: high to low', description: 'Item price only. Coupons and EMI are excluded.', priceBasis: 'item' },
  { value: 'rating', label: 'Top rated, weighted', description: 'Weighted rating from verified delivered reviews; no-rating items sort last.' },
  { value: 'newest', label: 'Newest first', description: 'First published first. Edits and restocks do not change this order.' },
];
const BATCH = 8; /* demo batch: the demo world has 24 products; spec batch is 24 */
const SPONSORED_CAP = 2; /* per demo batch; spec cap is 4 per batch of 24, 1 per row */

const CSS = `
.bz-pr{color-scheme:light dark;container-type:inline-size;container-name:bz-shell;
--_bg:var(--bz-bg,light-dark(#F6F0E2,#171513));--_surface:var(--bz-surface,light-dark(#FFFDF7,#1E1C1A));
--_muted:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));--_inset:var(--bz-surface-inset,light-dark(#EAE0C9,#0F0E0C));
--_text:var(--bz-text,light-dark(#1D2A23,#F7ECDE));--_text-muted:var(--bz-text-muted,light-dark(#4C5A50,#CDBFAC));
--_border:var(--bz-border,light-dark(#D9CFB8,#4B463F));--_border-strong:var(--bz-border-strong,light-dark(#776F5C,#958A7A));
--_primary:var(--bz-primary,light-dark(#09555B,#1DA3C2));--_on-primary:var(--bz-on-primary,light-dark(#FFFFFF,#04262B));
--_primary-soft:var(--bz-primary-soft,light-dark(#DCEEE9,#1E3438));--_primary-text:var(--bz-primary-text,light-dark(#06444A,#41CBEB));
--_warn-tint:var(--bz-warning-tint,light-dark(#F6E7C8,#3B2E19));--_warn-text:var(--bz-warning-text,light-dark(#7A4703,#FFBD54));
--_danger-tint:var(--bz-danger-tint,light-dark(#F9E3DE,#4E251E));--_danger-text:var(--bz-danger-text,light-dark(#9C1F18,#FF8E80));
--_focus-inner:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));--_focus-ring:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;
--_mono:var(--bz-font-mono,ui-monospace,"SF Mono",Consolas,monospace);
background:var(--_bg);color:var(--_text);font-family:var(--_font);line-height:1.55}
:root[data-bz-theme="dark"] .bz-pr{color-scheme:dark}:root[data-bz-theme="light"] .bz-pr{color-scheme:light}
.bz-pr *{box-sizing:border-box}.bz-pr [hidden]{display:none!important}
.bz-pr-wrap{inline-size:min(100%,1200px);margin-inline:auto;padding:var(--bz-space-8) var(--bz-space-6) var(--bz-space-11)}
.bz-pr h1{font-size:1.75rem;line-height:1.25;margin:var(--bz-space-4) 0}.bz-pr h2{font-size:1.375rem;margin:0 0 var(--bz-space-5)}
.bz-pr h3{font-size:1rem;margin:var(--bz-space-7) 0 var(--bz-space-4)}.bz-pr p{margin:0 0 var(--bz-space-5);max-inline-size:72ch}
.bz-pr section{margin-block-start:var(--bz-space-10)}.bz-pr a{color:var(--_primary-text)}
.bz-pr :focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.bz-pr-vh{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.bz-pr-crumb{display:flex;gap:var(--bz-space-4);align-items:center;min-block-size:44px;font-size:0.875rem}
.bz-pr-fact{font-size:0.8125rem;color:var(--_text-muted);font-variant-numeric:tabular-nums}
.bz-pr-disclosure{display:flex;gap:var(--bz-space-4);align-items:flex-start;font-size:0.875rem;color:var(--_text);margin-block-end:var(--bz-space-6)}
.bz-pr-disclosure .bz-pr-ic{flex:none;color:var(--_primary-text);margin-block-start:var(--bz-space-1) / 2}
.bz-pr-chips{display:flex;flex-wrap:wrap;gap:var(--bz-space-4);margin-block-end:var(--bz-space-4)}
.bz-pr-chip{display:inline-flex;align-items:center;gap:var(--bz-space-3);min-block-size:44px;padding-inline:var(--bz-space-6);border-radius:999px;
border:1px solid var(--_border-strong);background:var(--_surface);color:var(--_text);font:inherit;font-size:0.875rem;cursor:pointer}
.bz-pr-chip[aria-pressed="true"]{background:var(--_primary-soft);color:var(--_primary-text);font-weight:600;box-shadow:inset 0 0 0 2px var(--_primary)}
.bz-pr-caption{font-size:0.875rem;color:var(--_text);margin-block-end:var(--bz-space-5)}
.bz-pr-toolbar{display:flex;flex-wrap:wrap;gap:var(--bz-space-6);align-items:center;margin-block-end:var(--bz-space-4)}
.bz-pr-toolbar .bz-pr-group{display:flex;flex-wrap:wrap;gap:var(--bz-space-4);align-items:center}
.bz-pr-toolbar .bz-pr-glabel{font-size:0.8125rem;font-weight:650}
.bz-pr-btn{display:inline-flex;align-items:center;gap:var(--bz-space-3);min-block-size:44px;padding-inline:calc(var(--bz-space-5) + var(--bz-space-1));border-radius:12px;
border:1px solid var(--_border-strong);background:var(--_surface);color:var(--_primary-text);font:inherit;font-weight:650;cursor:pointer}
.bz-pr-btn[aria-pressed="true"]{background:var(--_primary-soft);box-shadow:inset 0 0 0 2px var(--_primary)}
.bz-pr-stage-scroll{overflow-x:auto;padding-block-end:var(--bz-space-2)}
.bz-pr-stage{margin-inline:auto;border:1px solid var(--_border);border-radius:16px;background:var(--_surface);padding:var(--bz-space-6)}
.bz-pr-stage[data-stage="full"]{inline-size:100%}
.bz-pr-demo{border:1px dashed var(--_border-strong);border-radius:12px;padding:var(--bz-space-6);container-name:bz-shell;container-type:inline-size;background:var(--_bg)}
.bz-pr-demo-head{display:grid;gap:var(--bz-space-5);margin-block-end:var(--bz-space-5)}
.bz-pr-demo h2.bz-pr-demo-title{font-size:1.25rem;margin:0}
.bz-pr-url{display:flex;flex-wrap:wrap;gap:var(--bz-space-4);align-items:center;font-size:0.8125rem;margin-block:var(--bz-space-4)}
.bz-pr-url code{font-family:var(--_mono);background:var(--_inset);border:1px solid var(--_border);border-radius:8px;padding:var(--bz-space-3) calc(var(--bz-space-4) + var(--bz-space-1));overflow-wrap:anywhere;unicode-bidi:isolate}
.bz-pr-notice{display:flex;gap:var(--bz-space-4);align-items:flex-start;border:1px solid var(--_border);border-radius:12px;padding:calc(var(--bz-space-4) + var(--bz-space-1)) calc(var(--bz-space-5) + var(--bz-space-1));margin-block-end:var(--bz-space-4);font-size:0.875rem;background:var(--_primary-soft)}
.bz-pr-notice.warn{background:var(--_warn-tint);border-color:var(--_warn-text)}
.bz-pr-notice.error{background:var(--_danger-tint);border-color:var(--_danger-text)}
.bz-pr-notice .bz-pr-ic{flex:none;margin-block-start:var(--bz-space-1) / 2}
.bz-pr-layout{display:grid;gap:var(--bz-space-6)}
.bz-pr-side{display:none}
.bz-pr-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--bz-space-5);margin-block-start:var(--bz-space-5)}
.bz-pr-grid>*{min-inline-size:0}
.bz-pr-pager{display:grid;gap:var(--bz-space-5);margin-block-start:var(--bz-space-6);justify-items:stretch}
.bz-pr-recovery{display:flex;flex-wrap:wrap;gap:var(--bz-space-4);margin-block-start:var(--bz-space-5)}
.bz-pr-log{border:1px solid var(--_border);border-radius:12px;background:var(--_surface);padding:var(--bz-space-5) var(--bz-space-6)}
.bz-pr-log ul{margin:var(--bz-space-4) 0;padding-inline-start:calc(var(--bz-space-6) + var(--bz-space-1));font-size:0.875rem}
.bz-pr-log code{font-family:var(--_mono);unicode-bidi:isolate}
.bz-pr-log .bad{background:var(--_danger-tint);border-radius:6px;padding-inline:var(--bz-space-3)}
.bz-pr-tree{background:var(--_inset);border:1px solid var(--_border);border-radius:12px;padding:var(--bz-space-6);overflow-x:auto;
font-family:var(--_mono);font-size:0.8125rem;line-height:1.55;white-space:pre}
.bz-pr-tablewrap{overflow-x:auto;border:1px solid var(--_border);border-radius:12px}
.bz-pr table{border-collapse:collapse;inline-size:100%;font-size:0.875rem;background:var(--_surface)}
.bz-pr th,.bz-pr td{text-align:start;padding:calc(var(--bz-space-4) + var(--bz-space-1)) var(--bz-space-5);border-block-end:1px solid var(--_border);vertical-align:top}
.bz-pr td code,.bz-pr li code{font-family:var(--_mono);font-size:0.8125rem;unicode-bidi:isolate}
.bz-pr-code{border:1px solid var(--_border);border-radius:12px;background:var(--_inset);overflow:hidden}
.bz-pr-code-head{display:flex;justify-content:space-between;align-items:center;min-block-size:48px;padding-inline:var(--bz-space-6) var(--bz-space-4);border-block-end:1px solid var(--_border)}
.bz-pr-code pre{margin:0;padding:var(--bz-space-6);overflow-x:auto;font-family:var(--_mono);font-size:0.8125rem;line-height:1.6}
.bz-pr-do{display:grid;gap:var(--bz-space-5)}.bz-pr-do>div{border:1px solid var(--_border);border-radius:12px;padding:calc(var(--bz-space-5) + var(--bz-space-1)) var(--bz-space-6);background:var(--_surface)}
.bz-pr-prevnext{display:grid;gap:var(--bz-space-6);margin-block-start:var(--bz-space-10)}
.bz-pr-prevnext a,.bz-pr-prevnext .off{display:block;border:1px solid var(--_border);border-radius:12px;padding:var(--bz-space-6);background:var(--_surface);text-decoration:none;color:var(--_text);min-block-size:44px}
.bz-pr-prevnext .off{background:var(--_muted);color:var(--_text-muted)}
.bz-pr-eyebrow{font-size:0.75rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--_text-muted)}
@container bz-shell (min-width:560px){.bz-pr-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@container bz-shell (min-width:900px){.bz-pr-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--bz-space-6)}}
@container bz-shell (min-width:1024px){
.bz-pr-layout{grid-template-columns:256px minmax(0,1fr);gap:var(--bz-space-8);align-items:start}
.bz-pr-side{display:grid;gap:var(--bz-space-6);position:sticky;inset-block-start:var(--bz-space-6)}
.bz-pr-rail-narrow{display:none}}
@container bz-shell (min-width:768px){.bz-pr-wrap{padding-inline:var(--bz-space-8)}.bz-pr h1{font-size:2rem}
.bz-pr-do{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.bz-pr-prevnext{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}}
[dir="rtl"] .bz-pr-flip{transform:scaleX(-1)}
@media(prefers-reduced-motion:reduce){.bz-pr *{transition-duration:var(--bz-duration-0)!important;animation:none!important}}
:root[data-bz-motion="reduce"] .bz-pr *{transition-duration:var(--bz-duration-0)!important;animation:none!important}
@media(forced-colors:active){.bz-pr,.bz-pr-stage,.bz-pr-demo,.bz-pr-log,.bz-pr table{background:Canvas;color:CanvasText}
.bz-pr-chip,.bz-pr-btn,.bz-pr-prevnext a{background:ButtonFace;color:ButtonText;border:1px solid ButtonText}
.bz-pr-chip[aria-pressed="true"],.bz-pr-btn[aria-pressed="true"]{outline:2px solid Highlight}
.bz-pr a{color:LinkText;text-decoration:underline}.bz-pr :focus-visible{outline:3px solid Highlight;box-shadow:none}}
`;

const SNIPPET = [
  '<!-- Fictional demo data: products, prices and sellers are invented. -->',
  '<script type="module" src="components/search-bar.js"></script>',
  '<script type="module" src="components/category-rail.js"></script>',
  '<script type="module" src="components/filter-panel.js"></script>',
  '<script type="module" src="components/filter-chips.js"></script>',
  '<script type="module" src="components/results-toolbar.js"></script>',
  '<script type="module" src="components/sort-select.js"></script>',
  '<script type="module" src="components/product-card.js"></script>',
  '<script type="module" src="components/pagination-bar.js"></script>',
  '<script type="module" src="components/load-more.js"></script>',
  '',
  '<bz-search-bar kind="header" label="Search products"></bz-search-bar>',
  '<bz-category-rail variant="chip" mode="filter" label="Categories"></bz-category-rail>',
  '<div class="results-layout">',
  '  <aside><bz-filter-panel presentation="inline" scope-id="results"></bz-filter-panel></aside>',
  '  <div>',
  '    <bz-results-toolbar count-state="exact" scope="matching your search"',
  '        filter-trigger sponsored sponsored-count="2" sponsored-scope="relevance">',
  '      <bz-sort-select slot="sort" value="relevance"></bz-sort-select>',
  '    </bz-results-toolbar>',
  '    <bz-filter-chips clear-all scope-id="results"></bz-filter-chips>',
  '    <div class="grid"><!-- bz-product-card per item; sponsored cards carry',
  '         sponsored + sponsor-name or the placement does not render --></div>',
  '    <!-- Host chooses ONE continuation, never both: numbered pages at',
  '         wide widths OR explicit load-more at narrow widths. -->',
  '    <bz-pagination-bar page="1" total-pages="3"></bz-pagination-bar>',
  '  </div>',
  '</div>',
  '<script type="module">',
  '  // The host owns state and echoes controlled values synchronously.',
  '  const state = { q: "", cat: null, facets: {}, sort: "relevance", page: 1 };',
  '  document.addEventListener("bz-filter-change", (e) => {',
  '    state.facets = e.detail.value; state.page = 1; render(); syncUrl();',
  '  });',
  '  document.addEventListener("bz-sort-change", (e) => {',
  '    state.sort = e.detail.value; state.page = 1;',
  '    if (state.sort !== "relevance") removeSponsoredInsertions();',
  '    render(); syncUrl();',
  '  });',
  '  // syncUrl writes q, cat, f, sort, page (defaults omitted), e.g.',
  '  // /search?q=earbuds&f=availability:in-stock&sort=price-asc',
  '</' + 'script>',
].join('\n');

export async function render(root, ctx = {}) {
  if (!root) return () => {};
  const clock = createDemoClock();
  let alive = true;
  const timers = new Set();
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (alive) fn(); }, ms); timers.add(id); };

  /* URL state: only scenario/stage/section survive the showcase hash
     registry on pattern routes (toggles.js; "page" is a refused key),
     so the shareable unit is the scenario. The demo host URL grammar
     (q/cat/f/sort/page) is shown as a live readout inside the stage. */
  const query = ctx.query || {};
  const requestedScenario = query.scenario || null;
  let scenario = SCENARIOS.find((s) => s.id === requestedScenario) || SCENARIOS[0];
  const unknownScenario = requestedScenario && scenario.id !== requestedScenario ? requestedScenario : null;
  let stage = STAGES.some(([id]) => id === query.stage) ? query.stage : 'full';
  let modifiedFrom = null;

  const freshState = (sc) => ({
    q: '', cat: null, facets: {}, sort: 'relevance', page: 1, loaded: 1,
    status: 'ready', sponsored: true, promoDismissed: false,
    ...(clone(sc.state) || {}),
  });
  let state = freshState(scenario);
  let previousState = null; /* for the zero-results undo rung */
  let data = null;
  let loadError = null;
  const wishlist = new Set();
  let cartCount = 0;
  const log = [];
  let logDropped = 0;

  const page = document.createElement('div');
  page.className = 'bz-pr';
  page.innerHTML = `<style>${CSS}</style><div class="bz-pr-wrap">
    <nav class="bz-pr-crumb" aria-label="Breadcrumb"><a href="#/patterns">Patterns</a>
      <span aria-hidden="true">/</span><span aria-current="page">Results page</span></nav>
    <h1 tabindex="-1">Search and results page</h1>
    <p>One composition for search results, category listings, seller shops and
      collections. The host owns query, category, facets, sort, page, counts and
      ranking; components render what they are given and emit intents. Sponsored
      placement is labelled with its sponsor or it does not render, and zero
      results is a recovery surface, never a dead end.</p>
    <p class="bz-pr-fact" data-fact></p>
    <nav class="bz-pr-chips" aria-label="On this page">
      ${['demo', 'composition', 'scenarios', 'guidance', 'code', 'accessibility']
        .map((s) => `<a class="bz-pr-chip" href="#/patterns/results-page?section=${s}" data-section-link="${s}">${s[0].toUpperCase() + s.slice(1)}</a>`).join('')}
    </nav>

    <section data-section="demo" aria-labelledby="bz-pr-demo-h">
      <h2 id="bz-pr-demo-h" tabindex="-1">Demo</h2>
      <p class="bz-pr-disclosure">${icon('info-circle')}<span>Live composition. ${esc(DISCLOSURE.full)}
        ${esc(DISCLOSURE.demoClock)} Demo batch is ${BATCH} items so paging is visible
        in the ${'demo'} world; the pattern batch is 24.</span></p>
      <div class="bz-pr-chips" role="group" aria-label="Scenarios" data-scenarios></div>
      <p class="bz-pr-caption" data-scenario-caption></p>
      <p class="bz-pr-caption" data-modified hidden></p>
      <div class="bz-pr-toolbar">
        <span class="bz-pr-group" role="group" aria-label="Stage width">
          <span class="bz-pr-glabel" id="bz-pr-stage-label">Stage width</span>
          ${STAGES.map(([id, px]) => `<button type="button" class="bz-pr-btn" data-stage-btn="${id}"
            aria-pressed="false" aria-label="Stage width ${px ? px + ' pixels' : 'full'}">${px || 'Full'}</button>`).join('')}
        </span>
        <button type="button" class="bz-pr-btn" data-reset>${icon('refresh', 18)}Reset demo</button>
        <span class="bz-pr-fact" data-stage-readout dir="ltr"></span>
      </div>
      <div class="bz-pr-stage-scroll"><div class="bz-pr-stage" data-stage-box data-stage="full">
        <div class="bz-pr-demo" role="region" aria-label="Live demo: Search and results page. Fictional demo data." data-demo></div>
      </div></div>
      <p class="bz-pr-fact">Fictional demo data. The dashed box is the demo container;
        components respond to the stage width, not the documentation column.
        Filter sheet opens over the page; everything else is contained in the stage.</p>
      <h3>Events and host wiring</h3>
      <p class="bz-pr-caption">Real events from the live demo, newest first, with the demo
        host response. Search query text is withheld by contract. Latest 50 entries kept.
        <button type="button" class="bz-pr-btn" data-clear-log>${icon('trash', 18)}Clear log</button></p>
      <div class="bz-pr-log" data-log></div>
    </section>

    <section data-section="composition" aria-labelledby="bz-pr-comp-h">
      <h2 id="bz-pr-comp-h" tabindex="-1">Composition</h2>
      <div class="bz-pr-tree" tabindex="0" role="region" aria-label="Composition diagram">${esc([
        'bz-breadcrumb-trail        trail, current crumb last',
        'bz-search-bar              submitted query retained and editable',
        'heading block (host)       h1-equivalent title + summary line',
        'bz-category-rail           chip rail below 1024 stage width',
        'layout row',
        '  aside (1024 and up)      category list + bz-filter-panel inline',
        '  results column',
        '    bz-results-toolbar     count, scope, filter trigger, notices',
        '      bz-sort-select       slotted; the one sort control',
        '    bz-filter-chips        applied state only, when filters applied',
        '    bz-promo-banner        conditional campaign slot, dismissible',
        '      bz-flash-sale-countdown  slotted deadline, absolute end shown',
        '    results grid           bz-product-card items, sponsored labelled',
        '                           or bz-skeleton-card grid on first load',
        '                           or bz-empty-state zero / error recovery',
        '    bz-pagination-bar      wide stage widths',
        '    bz-load-more           narrow stage widths, same paged state',
      ].join('\n'))}</div>
      <h3>Components</h3>
      <div class="bz-pr-tablewrap" tabindex="0" role="region" aria-label="Component list"><table>
        <thead><tr><th>Component</th><th>Role in this pattern</th><th>Required</th><th>Key contract</th></tr></thead>
        <tbody>${COMPONENTS_USED.map(([slug, tag, role, req, key]) =>
          `<tr><td><a href="#/components/${slug}">${esc(tag.replace('bz-', '').replaceAll('-', ' '))}</a><br><code>${tag}</code></td>
           <td>${esc(role)}</td><td>${esc(req)}</td><td>${esc(key)}</td></tr>`).join('')}</tbody></table></div>
      <h3>Host-owned pieces</h3>
      <ul>
        <li>Query and facet URL grammar, canonicalised with defaults omitted; draft sheet state never touches the URL.</li>
        <li>Counts and their scope, facet counts computed disjunctively, ranking and sponsored eligibility.</li>
        <li>Query correction, unknown facet ids from shared links, and dropped category-dependent facets, all named in notices.</li>
        <li>One polite live region outside the busy results region; focus restoration after patching.</li>
        <li>Money in integer poisha; price filter and price sort share one basis.</li>
      </ul>
      <h3>Wiring</h3>
      <div class="bz-pr-tablewrap" tabindex="0" role="region" aria-label="Wiring table"><table>
        <thead><tr><th>Event</th><th>From</th><th>Host response</th><th>If the host does nothing</th></tr></thead>
        <tbody>
          <tr><td><code>bz-search-submit</code></td><td>bz-search-bar</td><td>Set q, reset category, facets, sort and page</td><td>Query looks accepted but results never change</td></tr>
          <tr><td><code>bz-category-select</code></td><td>bz-category-rail</td><td>Set category, reset page, keep valid facets</td><td>Rail selection and grid disagree</td></tr>
          <tr><td><code>bz-filter-open</code></td><td>bz-results-toolbar</td><td>Open the filter sheet from applied state</td><td>Filter trigger is a dead button</td></tr>
          <tr><td><code>bz-filter-change</code></td><td>bz-filter-panel / bz-filter-chips</td><td>Echo applied value, reset page, refresh count and grid</td><td>Controls revert; chips and grid lie</td></tr>
          <tr><td><code>bz-filter-discard</code></td><td>bz-filter-panel</td><td>Keep applied state; draft is gone</td><td>Silent draft retention across opens</td></tr>
          <tr><td><code>bz-sort-change</code></td><td>bz-sort-select</td><td>Echo sort, reset page, remove sponsored insertions unless relevance</td><td>Select reverts to the controlled value</td></tr>
          <tr><td><code>bz-page-change</code></td><td>bz-pagination-bar</td><td>Load that page of the same state</td><td>Page control looks broken</td></tr>
          <tr><td><code>bz-load-more-request</code></td><td>bz-load-more</td><td>Append the next batch, then answer end or error</td><td>Button stays loading forever</td></tr>
          <tr><td><code>bz-empty-action</code></td><td>bz-empty-state</td><td>Run the recovery rung the shopper chose</td><td>Zero results becomes a dead end</td></tr>
          <tr><td><code>bz-promo-dismiss</code></td><td>bz-promo-banner</td><td>Remove the campaign slot; sponsored labels stay</td><td>Dismissal appears ignored</td></tr>
          <tr><td><code>bz-cart-add</code> / <code>bz-wishlist-toggle</code></td><td>bz-product-card</td><td>Echo cart count and wishlist state for that card</td><td>Card state and host count disagree</td></tr>
          <tr><td><code>bz-product-open</code></td><td>bz-product-card</td><td>Navigate to the product detail surface</td><td>Card activation appears dead</td></tr>
        </tbody></table></div>
    </section>

    <section data-section="scenarios" aria-labelledby="bz-pr-scen-h">
      <h2 id="bz-pr-scen-h" tabindex="-1">Scenarios</h2>
      <div class="bz-pr-tablewrap" tabindex="0" role="region" aria-label="Scenario catalogue"><table>
        <thead><tr><th>Scenario</th><th>What it proves</th></tr></thead>
        <tbody>${SCENARIOS.map((s) => `<tr><td><a href="#/patterns/results-page?scenario=${s.id}" data-scenario-link="${s.id}">${esc(s.label)}</a></td><td>${esc(s.caption)}</td></tr>`).join('')}</tbody>
      </table></div>
      <p>Every facet-kind and sort-basis fixture lives on the filter-panel and
        sort-select detail pages; this page scenarios the composition.</p>
    </section>

    <section data-section="guidance" aria-labelledby="bz-pr-guide-h">
      <h2 id="bz-pr-guide-h" tabindex="-1">Guidance</h2>
      <div class="bz-pr-do">
        <div><h3>Do</h3><ul>
          <li>Label sponsored per card, with the sponsor name, and disclose the batch count in the toolbar.</li>
          <li>Keep draft filter state out of chips and the URL until apply.</li>
          <li>State the count scope in the same line as the count.</li>
          <li>Offer zero-results recovery rungs with exact resulting counts.</li>
        </ul></div>
        <div><h3>Do not</h3><ul>
          <li>Fill zero results with unrelated or sponsored products disguised as matches.</li>
          <li>Smuggle paid position into an explicit sort.</li>
          <li>Silently select a default sort the surface did not declare.</li>
          <li>Render an error, a load, or unknown data as confirmed emptiness.</li>
        </ul></div>
      </div>
    </section>

    <section data-section="code" aria-labelledby="bz-pr-code-h">
      <h2 id="bz-pr-code-h" tabindex="-1">Code</h2>
      <p>Import lines plus the composition and its wiring. Values are fictional demo values.</p>
      <div class="bz-pr-code"><div class="bz-pr-code-head"><code>results-page.html</code>
        <button type="button" class="bz-pr-btn" data-copy>${icon('copy', 18)}<span data-copy-label>Copy</span></button></div>
        <pre tabindex="0" dir="ltr" role="region" aria-label="Composition code example"><code data-code></code></pre></div>
    </section>

    <section data-section="accessibility" aria-labelledby="bz-pr-a11y-h">
      <h2 id="bz-pr-a11y-h" tabindex="-1">Accessibility</h2>
      <ul>
        <li>DOM order equals visual, reading and tab order; visual reordering across regions is banned.</li>
        <li>One polite live region announces count and scope once per settled change; skeletons are aria-hidden.</li>
        <li>Selected category, scenario and stage states are never colour-only: weight, ring, check glyph and pressed state carry them.</li>
        <li>Focus after chip removal goes to the next chip, previous chip, filter trigger or results heading, never body.</li>
        <li>At 390px the grid is two columns, the toolbar filter trigger opens the sheet, and load-more replaces numbered paging as the primary continuation.</li>
      </ul>
    </section>

    <nav class="bz-pr-prevnext" aria-label="Patterns">
      <span class="off"><span class="bz-pr-eyebrow">Previous pattern</span><br>Start of the journey</span>
      <a href="#/patterns/product-detail"><span class="bz-pr-eyebrow">Next pattern</span><br>
        Product detail ${icon('arrow-right', 16)}</a>
    </nav>
    <p class="bz-pr-vh" role="status" aria-live="polite" data-live></p>
  </div>`;
  root.replaceChildren(page);
  page.querySelector('[data-code]').textContent = SNIPPET;
  page.querySelector('[data-fact]').textContent =
    `${COMPONENTS_USED.length} components, ${SCENARIOS.length} scenarios, stage widths 320 / 390 / 768 / 1024 / full`;

  const live = page.querySelector('[data-live]');
  const announce = (msg) => {
    if (ctx.announce) ctx.announce(msg);
    live.textContent = ''; requestAnimationFrame(() => { live.textContent = msg; });
  };
  const demoEl = page.querySelector('[data-demo]');

  function syncUrl() {
    const params = new URLSearchParams(location.hash.split('?')[1] || '');
    if (scenario.id === SCENARIOS[0].id) params.delete('scenario'); else params.set('scenario', scenario.id);
    if (stage === 'full') params.delete('stage'); else params.set('stage', stage);
    const s = params.toString();
    history.replaceState(history.state, '', `#/patterns/results-page${s ? '?' + s : ''}`);
  }
  function hostUrl() {
    const p = new URLSearchParams();
    if (state.q) p.set('q', state.q);
    if (state.cat) p.set('cat', state.cat);
    const f = Object.entries(state.facets || {}).map(([g, v]) => {
      if (Array.isArray(v)) return `${g}:${[...v].sort().join(',')}`;
      if (v && typeof v === 'object') {
        const preset = PRICE_PRESETS.find((x) => x.id === v.presetId);
        const min = preset ? preset.minPoisha : v.minPricePoisha;
        const max = preset ? preset.maxPoisha : v.maxPricePoisha;
        return `${g}:${min ?? ''}-${max ?? ''}`;
      }
      return `${g}:${v}`;
    }).sort().join(';');
    if (f) p.set('f', f);
    if (state.sort !== 'relevance') p.set('sort', state.sort);
    if (state.page > 1) p.set('page', String(state.page));
    const s = p.toString();
    return `/search${s ? '?' + s : ''}`;
  }

  const PRICE_PRESETS = [
    { id: 'under-1000', label: 'Under 1,000 taka', minPoisha: null, maxPoisha: 99999 },
    { id: 'under-5000', label: 'Under 5,000 taka', minPoisha: null, maxPoisha: 499999 },
    { id: 'over-5000', label: '5,000 taka and over', minPoisha: 500000, maxPoisha: null },
  ];
  const sellerName = (id) => data?.sellers.find((s) => s.id === id)?.name || id;
  const ratingOf = (p) => ratingSummary(p);
  function matchesQuery(p, q) {
    if (!q) return true;
    const term = data.searchTerms.find((t) => t.term.toLowerCase() === q.trim().toLowerCase());
    if (term) return term.resultIds.includes(p.id);
    const hay = `${p.name} ${p.categoryKey} ${sellerName(p.sellerId)}`.toLowerCase();
    return q.toLowerCase().split(/\s+/).every((w) => hay.includes(w));
  }
  function facetMatch(p, facets, skipGroup = null) {
    for (const [g, v] of Object.entries(facets || {})) {
      if (g === skipGroup) continue;
      if (g === 'availability' && Array.isArray(v) && v.includes('in-stock')
        && p.stock?.mode !== 'in-stock') return false;
      if (g === 'seller' && Array.isArray(v) && v.length && !v.includes(p.sellerId)) return false;
      if (g === 'rating' && v === '4up') {
        const r = ratingOf(p);
        if (!r || !r.total || r.average < 4) return false;
      }
      if (g === 'price' && v && typeof v === 'object') {
        if (typeof p.pricePoisha !== 'number') return false;
        const preset = PRICE_PRESETS.find((x) => x.id === v.presetId);
        const min = preset ? preset.minPoisha : v.minPricePoisha;
        const max = preset ? preset.maxPoisha : v.maxPricePoisha;
        if (min != null && p.pricePoisha < min) return false;
        if (max != null && p.pricePoisha > max) return false;
      }
    }
    return true;
  }
  const baseSet = (st = state) => (data?.products || [])
    .filter((p) => matchesQuery(p, st.q) && (!st.cat || p.categoryKey === st.cat));
  const filtered = (st = state) => baseSet(st).filter((p) => facetMatch(p, st.facets));
  function sorted(items) {
    const arr = [...items];
    const byId = (a, b) => a.id.localeCompare(b.id);
    if (state.sort === 'price-asc' || state.sort === 'price-desc') {
      const dir = state.sort === 'price-asc' ? 1 : -1;
      arr.sort((a, b) => {
        if (typeof a.pricePoisha !== 'number') return 1;
        if (typeof b.pricePoisha !== 'number') return -1;
        return dir * (a.pricePoisha - b.pricePoisha) || byId(a, b);
      });
    } else if (state.sort === 'rating') {
      const score = (p) => { const r = ratingOf(p); return r && r.total ? (r.average * r.total + 3.5 * 10) / (r.total + 10) : null; };
      arr.sort((a, b) => (score(b) ?? -1) - (score(a) ?? -1) || byId(a, b));
    } else if (state.sort === 'newest') {
      arr.sort((a, b) => String(b.listedAt).localeCompare(String(a.listedAt)) || byId(a, b));
    } else if (state.sort === 'most-reviewed') {
      arr.sort((a, b) => (ratingOf(b)?.total || 0) - (ratingOf(a)?.total || 0) || byId(a, b));
    }
    return arr;
  }
  /* Sponsored: relevance only, labelled with sponsor, capped per batch.
     Demo placements are organic matches, counted once, never duplicated. */
  function sponsoredIds(batch) {
    if (!state.sponsored || state.sort !== 'relevance' || state.status === 'loading') return new Set();
    const picks = [batch[1], batch[5]].filter(Boolean).slice(0, SPONSORED_CAP);
    return new Set(picks.map((p) => p.id));
  }
  function facetSchema() {
    const countFor = (group, test) => baseSet()
      .filter((p) => facetMatch(p, state.facets, group) && test(p)).length;
    const sellers = [...new Set(baseSet().map((p) => p.sellerId))].slice(0, 6);
    return [
      { id: 'availability', label: 'Availability', kind: 'multi', values: [
        { id: 'in-stock', label: 'In stock', count: countFor('availability', (p) => p.stock?.mode === 'in-stock') }] },
      { id: 'price', label: 'Price', kind: 'price',
        presets: PRICE_PRESETS.map((x) => ({ ...x, count: countFor('price', (p) =>
          typeof p.pricePoisha === 'number'
          && (x.minPoisha == null || p.pricePoisha >= x.minPoisha)
          && (x.maxPoisha == null || p.pricePoisha <= x.maxPoisha)) })),
        bounds: { minPoisha: 0, maxPoisha: 20000000 } },
      { id: 'rating', label: 'Rating', kind: 'rating', values: [
        { id: '4up', label: '4 and above', count: countFor('rating', (p) => {
          const r = ratingOf(p); return !!r && r.total > 0 && r.average >= 4; }) }] },
      { id: 'seller', label: 'Seller', kind: 'multi', values: sellers.map((id) => ({
        id, label: sellerName(id), count: countFor('seller', (p) => p.sellerId === id) })) },
    ];
  }
  const activeFilterCount = () => Object.values(state.facets || {})
    .reduce((n, v) => n + (Array.isArray(v) ? v.length : 1), 0);
  const scopeText = () => {
    const cat = data?.categories.find((c) => c.key === state.cat);
    const parts = [];
    if (state.q) parts.push(`matching "${state.q}"`);
    if (cat) parts.push(`in ${cat.name}`);
    if (activeFilterCount()) parts.push('with applied filters');
    return parts.length ? parts.join(' ') : 'in the demo catalogue';
  };

  function cardHTML(p, sponsored) {
    const r = ratingOf(p);
    const attrs = [
      ['product-id', p.id], ['name', p.name], ['href', `#/patterns/results-page`],
      ['seller-id', p.sellerId], ['seller-name', sellerName(p.sellerId)],
      ['art', p.artKey], ['heading-level', '3'], ['wishlist', ''],
    ];
    if (typeof p.pricePoisha === 'number') attrs.push(['price-poisha', String(p.pricePoisha)]);
    else attrs.push(['price-state', 'unavailable']);
    if (p.referencePoisha && p.referenceKind) {
      attrs.push(['reference-price-poisha', String(p.referencePoisha)], ['reference-kind', p.referenceKind]);
    }
    if (r && r.total) attrs.push(['rating-average', String(r.average)], ['rating-count', String(r.total)]);
    if (p.stock?.mode) attrs.push(['stock-state', p.stock.mode]);
    if (typeof p.stock?.count === 'number') attrs.push(['stock-count', String(p.stock.count)]);
    if (p.stock?.updatedAt) attrs.push(['stock-checked-at', p.stock.updatedAt],
      ['server-now', new Date(clock.nowMs()).toISOString()]);
    if (sponsored) attrs.push(['sponsored', ''], ['sponsor-name', p.sponsorName || sellerName(p.sellerId)]);
    if (wishlist.has(p.id)) attrs.push(['wishlisted', '']);
    return `<bz-product-card ${attrs.map(([k, v]) => v === '' ? k : `${k}="${esc(v)}"`).join(' ')}></bz-product-card>`;
  }

  function zeroRecoveryHTML(items) {
    if (items.length) return '';
    const relaxations = [];
    for (const [g, v] of Object.entries(state.facets || {})) {
      const trial = clone(state.facets); delete trial[g];
      const n = baseSet().filter((p) => facetMatch(p, trial)).length;
      if (n > 0) relaxations.push({ group: g, count: n });
    }
    relaxations.sort((a, b) => b.count - a.count);
    const kind = state.q ? 'search' : 'filter';
    return `<bz-empty-state kind="${kind}" reason="no-match" size="md" heading-level="3"
        query="${esc(state.q || 'applied filters')}"
        heading="No demo products match this state"
        cause="The applied search and filters together match nothing in the fictional demo catalogue. Nothing was auto-relaxed."
        primary-label="${previousState ? 'Undo the last change' : 'Clear all filters'}"
        primary-action="${previousState ? 'undo' : 'clear-filters'}"
        secondary-label="Browse all demo products" secondary-action="browse-all">
      </bz-empty-state>
      <div class="bz-pr-recovery" aria-label="Recovery options">
        ${relaxations.slice(0, 3).map((r) => `<button type="button" class="bz-pr-btn" data-relax="${esc(r.group)}">
          Remove ${esc(r.group)} filter, ${r.count} result${r.count === 1 ? '' : 's'}</button>`).join('')}
        ${activeFilterCount() ? '<button type="button" class="bz-pr-btn" data-clear-filters>Clear all filters</button>' : ''}
        ${state.cat ? '<button type="button" class="bz-pr-btn" data-broaden>Broaden to all categories</button>' : ''}
        ${state.q ? '<button type="button" class="bz-pr-btn" data-clear-query>Clear the search query</button>' : ''}
      </div>`;
  }

  function renderDemo() {
    const focusKey = demoEl.contains(document.activeElement)
      ? document.activeElement.dataset?.focusKey : null;
    if (!data) {
      demoEl.innerHTML = loadError
        ? `<div class="bz-pr-notice error">${icon('warning-triangle')}<span>Demo data could not load.
             This is an unknown state, not zero results.
             <button type="button" class="bz-pr-btn" data-retry-data>Retry</button></span></div>`
        : `<p aria-busy="true">Loading fictional demo data.</p>`;
      demoEl.querySelector('[data-retry-data]')?.addEventListener('click', init);
      return;
    }
    const items = sorted(filtered());
    const totalPages = Math.max(1, Math.ceil(items.length / BATCH));
    if (state.page > totalPages) state.page = totalPages;
    const stagePx = STAGES.find(([id]) => id === stage)?.[1];
    const effectiveWidth = stagePx || demoEl.clientWidth || innerWidth;
    const wide = effectiveWidth >= 1024;
    const narrow = effectiveWidth < 900;
    const visible = narrow
      ? items.slice(0, BATCH * state.loaded)
      : items.slice(BATCH * (state.page - 1), BATCH * state.page);
    const sponsored = sponsoredIds(visible.slice(0, BATCH));
    const loading = state.status === 'loading';
    const stale = state.status === 'stale' || state.status === 'stale-error';
    const campaign = data.campaign;
    /* Fixed simulated deadline from the dataset, judged on the demo
       clock: banner and slotted countdown share the same ends-at. */
    const promoEnds = campaign.endsAt;
    const catItems = [{ id: 'all', label: 'All', iconKey: 'categories', href: '#/patterns/results-page',
      count: baseSet({ ...state, cat: null }).filter((p) => facetMatch(p, state.facets)).length },
      ...data.categories.filter((c) => data.products.some((p) => p.categoryKey === c.key))
        .map((c) => ({ id: c.key, label: c.name, iconKey: c.iconKey || undefined,
          href: '#/patterns/results-page',
          count: baseSet({ ...state, cat: c.key }).filter((p) => facetMatch(p, state.facets)).length }))];
    const heading = state.q ? `Results for "${state.q}"`
      : state.cat ? (data.categories.find((c) => c.key === state.cat)?.name || 'Results')
      : 'All demo products';

    demoEl.innerHTML = `
      <div class="bz-pr-demo-head">
        <bz-breadcrumb-trail label="Breadcrumb"></bz-breadcrumb-trail>
        <bz-search-bar kind="header" label="Search demo products"
          placeholder="Search the fictional demo catalogue" data-focus-key="search"></bz-search-bar>
        <h2 class="bz-pr-demo-title" tabindex="-1" data-results-heading>${esc(heading)}</h2>
        <p class="bz-pr-fact">${esc(DISCLOSURE.short)} <span aria-hidden="true">·</span> Demo cart: ${cartCount} <span aria-hidden="true">·</span>
          surface kind: ${state.q ? 'search' : state.cat ? 'category' : 'collection'}</p>
        <div class="bz-pr-url"><span>Host URL for this state:</span>
          <code data-host-url>${esc(hostUrl())}</code>
          <button type="button" class="bz-pr-btn" data-copy-url>${icon('copy', 16)}Copy host URL</button>
          <span>Defaults omitted; draft filter state never appears here.</span></div>
        ${wide ? '' : `<bz-category-rail variant="chip" layout="scroll" mode="filter"
          label="Categories" value="${esc(state.cat || 'all')}"></bz-category-rail>`}
      </div>
      <div class="bz-pr-layout">
        ${wide ? `<aside class="bz-pr-side" aria-label="Filters">
          <bz-category-rail variant="list" layout="wrap" mode="filter" label="Categories"
            value="${esc(state.cat || 'all')}"></bz-category-rail>
          <bz-filter-panel presentation="inline" scope-id="results" heading-level="3"></bz-filter-panel>
        </aside>` : ''}
        <div>
          <bz-results-toolbar count="${items.length}"
            count-state="${loading ? 'pending' : 'exact'}" scope="${esc(scopeText())}"
            active-filter-count="${activeFilterCount()}" ${wide ? '' : 'filter-trigger'}
            filter-expanded="false" ${stale ? 'stale' : ''}
            ${sponsored.size ? `sponsored sponsored-count="${sponsored.size}" sponsored-scope="relevance"` : ''}
            scope-id="results">
            <bz-sort-select slot="sort" value="${esc(state.sort)}" scope-id="results"
              label="Sort by"></bz-sort-select>
          </bz-results-toolbar>
          <bz-filter-chips clear-all scope-id="results"></bz-filter-chips>
          ${stale ? `<div class="bz-pr-notice ${state.status === 'stale-error' ? 'error' : 'warn'}">
            ${icon('warning-triangle')}<span>${state.status === 'stale-error'
              ? 'Simulated refresh failed. The results below are the previous ones; this is not confirmed emptiness.'
              : 'Refreshing. Results below are from the previous state and are labelled stale.'}
            ${state.status === 'stale-error' ? '<button type="button" class="bz-pr-btn" data-retry-refresh>Retry refresh</button>' : ''}
            </span></div>` : ''}
          ${!state.promoDismissed && items.length && !loading ? `
          <bz-promo-banner campaign-id="${esc(campaign.id)}" campaign-version="demo-1"
            tier="marketplace" variant="slim" heading="${esc(campaign.label)}"
            fallback-heading="${esc(campaign.label)}" heading-level="3"
            claim-kind="neutral" claim-duration="time-boxed"
            starts-at="${esc(campaign.startsAt)}" ends-at="${esc(promoEnds)}"
            server-now="${esc(new Date(clock.nowMs()).toISOString())}"
            terms-href="#/patterns/results-page" terms-label="Demo offer terms"
            cta-label="View demo campaign" href="#/patterns/results-page" dismissible>
            <bz-flash-sale-countdown slot="countdown" campaign-id="${esc(campaign.id)}"
              campaign-version="demo-1" heading="${esc(campaign.label)}" heading-level="3"
              variant="banner" starts-at="${esc(campaign.startsAt)}" ends-at="${esc(campaign.endsAt)}"
              server-now="${esc(new Date(clock.nowMs()).toISOString())}"></bz-flash-sale-countdown>
          </bz-promo-banner>
          <p class="bz-pr-fact">${esc(campaign.caption)}</p>` : ''}
          <div data-results-region ${loading || stale ? 'aria-busy="true"' : ''}>
            ${loading
              ? `<p role="status">Loading results. This is not zero results.</p>
                 <div class="bz-pr-grid" aria-hidden="true">${'<bz-skeleton-card kind="product"></bz-skeleton-card>'.repeat(BATCH)}</div>`
              : items.length
                ? `<div class="bz-pr-grid">${visible.map((p) => cardHTML(p, sponsored.has(p.id))).join('')}</div>`
                : zeroRecoveryHTML(items)}
          </div>
          ${items.length && !loading ? `<div class="bz-pr-pager">
            ${narrow
              ? `<bz-load-more state="${visible.length >= items.length ? 'end' : 'idle'}"
                   loaded-count="${visible.length}" total-count="${items.length}"
                   batch-size="${BATCH}" next-page="${state.loaded + 1}"></bz-load-more>`
              : `<bz-pagination-bar page="${state.page}" total-pages="${totalPages}"
                   total-items="${items.length}" page-size="${BATCH}"></bz-pagination-bar>`}
          </div>` : ''}
        </div>
      </div>
      ${wide ? '' : '<bz-filter-panel presentation="sheet" scope-id="results" heading-level="3" data-sheet></bz-filter-panel>'}`;

    const crumbs = demoEl.querySelector('bz-breadcrumb-trail');
    crumbs.items = [{ label: 'Demo Bazaar', href: '#/patterns/results-page' },
      ...(state.cat ? [{ label: data.categories.find((c) => c.key === state.cat)?.name || state.cat }] : []),
      { label: state.q ? `Search: ${state.q}` : 'Results', current: true }];
    const search = demoEl.querySelector('bz-search-bar');
    search.value = state.q;
    search.groups = [
      { id: 'recent', kind: 'recent', items: data.searchTerms.slice(0, 3)
        .map((t, i) => ({ id: `recent-${i}`, label: t.term })) },
      { id: 'suggested', kind: 'suggested', label: 'Suggested demo searches',
        items: data.searchTerms.slice(3, 6).map((t, i) => ({ id: `suggested-${i}`, label: t.term })) },
    ];
    demoEl.querySelectorAll('bz-category-rail').forEach((rail) => { rail.items = catItems; });
    const schema = facetSchema();
    demoEl.querySelectorAll('bz-filter-panel, bz-filter-chips').forEach((el) => {
      el.facets = schema; el.value = clone(state.facets);
      if (el.tagName === 'BZ-FILTER-PANEL') {
        el.resultCount = items.length; el.resultCountState = 'exact';
        el.resultCountSeq = (el.resultCountSeq || 0) + 1;
      }
    });
    demoEl.querySelector('bz-sort-select').options = SORTS;
    if (focusKey) demoEl.querySelector(`[data-focus-key="${focusKey}"]`)?.focus?.({ preventScroll: true });
  }

  const DECLARED = new Set(['bz-search-submit', 'bz-search-suggestion-select', 'bz-search-clear',
    'bz-category-select', 'bz-filter-open', 'bz-filter-change', 'bz-filter-remove',
    'bz-filter-discard', 'bz-filter-draft-change', 'bz-sort-change', 'bz-page-change',
    'bz-load-more-request', 'bz-empty-action', 'bz-promo-dismiss', 'bz-promo-activate',
    'bz-cart-add', 'bz-wishlist-toggle', 'bz-product-open', 'bz-countdown-complete']);
  function addLog(name, response, detailText = '') {
    log.unshift({ name, response, detailText, declared: DECLARED.has(name) });
    if (log.length > 50) { log.length = 50; logDropped += 1; }
    renderLog();
  }
  function renderLog() {
    const el = page.querySelector('[data-log]');
    el.innerHTML = log.length
      ? `<ul>${log.map((e) => `<li class="${e.declared ? '' : 'bad'}"><code>${esc(e.name)}</code>
          ${e.detailText ? `<span>${esc(e.detailText)}</span>` : ''}
          <span>${e.declared ? esc(e.response) : 'Undeclared event - wiring mismatch'}</span></li>`).join('')}</ul>
         ${logDropped ? `<p class="bz-pr-fact">${logDropped} older entries dropped at the 50-entry cap.</p>` : ''}`
      : '<p>No events yet. Interact with the demo.</p>';
  }
  function markModified() {
    if (!modifiedFrom) modifiedFrom = scenario.label;
    const el = page.querySelector('[data-modified]');
    el.hidden = false;
    el.innerHTML = `Modified from ${esc(modifiedFrom)} scenario. `
      + '<button type="button" class="bz-pr-btn" data-reset-inline>Reset demo</button>';
    el.querySelector('[data-reset-inline]').addEventListener('click', () => applyScenario(scenario, false));
    page.querySelectorAll('[data-scenario-btn]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  }
  function commit(mutator, response, { announceCount = true } = {}) {
    previousState = clone(state);
    mutator(state);
    state.loaded = Math.max(1, state.loaded || 1);
    renderDemo();
    const n = filtered().length;
    if (announceCount) announce(`${n} demo product${n === 1 ? '' : 's'} ${scopeText()}.`);
    return response;
  }

  demoEl.addEventListener('bz-search-submit', (e) => {
    const value = String(e.detail?.value ?? e.detail?.query ?? '').trim();
    commit((s) => { s.q = value; s.cat = null; s.facets = {}; s.sort = 'relevance'; s.page = 1; s.loaded = 1; s.status = 'ready'; });
    addLog('bz-search-submit', 'Host set q and reset category, facets, sort and page; value withheld by contract.');
    markModified();
  });
  demoEl.addEventListener('bz-search-suggestion-select', (e) => {
    const label = e.detail?.label || e.detail?.value || '';
    if (!label) return;
    commit((s) => { s.q = String(label); s.cat = null; s.facets = {}; s.page = 1; s.loaded = 1; s.status = 'ready'; });
    addLog('bz-search-suggestion-select', 'Host navigated to the suggested query; value withheld by contract.');
    markModified();
  });
  demoEl.addEventListener('bz-search-clear', () => {
    commit((s) => { s.q = ''; s.page = 1; s.loaded = 1; });
    addLog('bz-search-clear', 'Host cleared q; applied filters kept.');
    markModified();
  });
  demoEl.addEventListener('bz-category-select', (e) => {
    const id = e.detail?.id;
    if (!id || id === (state.cat || 'all')) return;
    commit((s) => { s.cat = id === 'all' ? null : id; s.page = 1; s.loaded = 1; });
    addLog('bz-category-select', 'Host set category, reset page, kept facets that remain valid.', `id=${id}`);
    markModified();
  });
  demoEl.addEventListener('bz-filter-open', (e) => {
    const sheet = demoEl.querySelector('[data-sheet]');
    addLog('bz-filter-open', 'Host opened the filter sheet from applied state; draft starts as a copy.');
    if (sheet?.openSheet) sheet.openSheet(e.target);
    else sheet?.setAttribute('open', '');
  });
  const onFilterChange = (name) => (e) => {
    const value = e.detail?.value;
    if (!value || typeof value !== 'object') return;
    commit((s) => { s.facets = clone(value); s.page = 1; s.loaded = 1; s.status = 'ready'; });
    addLog(name, 'Host echoed applied filters; chips, count, grid and host URL updated.',
      `origin=${e.detail?.source || e.detail?.origin || 'panel'}`);
    markModified();
  };
  demoEl.addEventListener('bz-filter-change', onFilterChange('bz-filter-change'));
  demoEl.addEventListener('bz-filter-remove', onFilterChange('bz-filter-remove'));
  demoEl.addEventListener('bz-filter-discard', () => {
    addLog('bz-filter-discard', 'Host kept applied state; the draft was discarded, chips unchanged.');
  });
  demoEl.addEventListener('bz-filter-draft-change', () => {
    addLog('bz-filter-draft-change', 'Draft only: chips, grid and host URL unchanged until apply.');
    const sheet = demoEl.querySelector('[data-sheet]');
    if (sheet) {
      sheet.resultCountState = 'pending';
      later(() => {
        const draft = sheet.draftValue || state.facets;
        sheet.resultCount = baseSet().filter((p) => facetMatch(p, draft)).length;
        sheet.resultCountState = 'exact';
        sheet.resultCountSeq = (sheet.resultCountSeq || 0) + 1;
      }, 600);
    }
  });
  demoEl.addEventListener('bz-sort-change', (e) => {
    const value = e.detail?.value;
    if (!SORTS.some((s) => s.value === value)) return;
    commit((s) => { s.sort = value; s.page = 1; s.loaded = 1; });
    addLog('bz-sort-change', value === 'relevance'
      ? 'Host echoed relevance; labelled sponsored placement may appear.'
      : 'Host echoed explicit sort; sponsored insertions removed from the order.', `value=${value}`);
    markModified();
  });
  demoEl.addEventListener('bz-page-change', (e) => {
    const target = Number(e.detail?.page);
    if (!Number.isInteger(target) || target < 1) return;
    commit((s) => { s.page = target; }, null, { announceCount: false });
    addLog('bz-page-change', 'Host loaded that page of the same state.', `page=${target}`);
    announce(`Page ${target} of demo results.`);
    markModified();
  });
  demoEl.addEventListener('bz-load-more-request', () => {
    const el = demoEl.querySelector('bz-load-more');
    if (el) el.setAttribute('state', 'loading');
    addLog('bz-load-more-request', 'Host appended the next batch; focus stayed on the control.');
    later(() => {
      commit((s) => { s.loaded += 1; s.page = s.loaded; }, null, { announceCount: false });
      const shown = Math.min(BATCH * state.loaded, filtered().length);
      announce(`Showing ${shown} of ${filtered().length} demo products.`);
      markModified();
    }, 500);
  });
  demoEl.addEventListener('bz-empty-action', (e) => {
    const action = e.detail?.actionId;
    addLog('bz-empty-action', 'Host ran the recovery rung the shopper chose.', `action=${action || 'primary'}`);
    if (action === 'undo' && previousState) { state = clone(previousState); renderDemo(); }
    else if (action === 'browse-all') commit((s) => { s.q = ''; s.cat = null; s.facets = {}; s.page = 1; s.loaded = 1; });
    else commit((s) => { s.facets = {}; s.page = 1; s.loaded = 1; });
    markModified();
  });
  demoEl.addEventListener('bz-promo-dismiss', () => {
    commit((s) => { s.promoDismissed = true; }, null, { announceCount: false });
    addLog('bz-promo-dismiss', 'Host removed the campaign slot; sponsored product labels stayed.');
    markModified();
  });
  demoEl.addEventListener('bz-promo-activate', (e) => {
    e.preventDefault?.();
    addLog('bz-promo-activate', 'Demo campaign has no destination; host stayed on the results surface.');
  });
  demoEl.addEventListener('bz-cart-add', (e) => {
    cartCount += 1;
    addLog('bz-cart-add', 'Host incremented the demo cart count.', `productId=${e.detail?.productId || ''}`);
    renderDemo();
    announce(`Demo cart: ${cartCount}`);
  });
  demoEl.addEventListener('bz-wishlist-toggle', (e) => {
    const id = e.detail?.productId;
    if (id) { wishlist.has(id) ? wishlist.delete(id) : wishlist.add(id); }
    addLog('bz-wishlist-toggle', 'Host echoed wishlist state for that card.', `productId=${id || ''}`);
    renderDemo();
  });
  demoEl.addEventListener('bz-product-open', (e) => {
    e.preventDefault?.();
    addLog('bz-product-open', 'Product detail is the next pattern; host stayed here.',
      `productId=${e.detail?.productId || ''}`);
  });
  demoEl.addEventListener('bz-countdown-complete', () => {
    addLog('bz-countdown-complete', 'Campaign deadline reached; banner and countdown expire together.');
  });
  demoEl.addEventListener('click', (e) => {
    const relax = e.target.closest('[data-relax]');
    if (relax) {
      commit((s) => { delete s.facets[relax.dataset.relax]; s.page = 1; s.loaded = 1; });
      addLog('bz-empty-action', 'Host loosened one constraint; exact count was stated before choosing.',
        `action=relax-${relax.dataset.relax}`);
      markModified(); return;
    }
    if (e.target.closest('[data-clear-filters]')) {
      commit((s) => { s.facets = {}; s.page = 1; s.loaded = 1; });
      addLog('bz-empty-action', 'Host cleared applied filters; query, category and sort kept.', 'action=clear-filters');
      markModified(); return;
    }
    if (e.target.closest('[data-broaden]')) {
      commit((s) => { s.cat = null; s.page = 1; s.loaded = 1; });
      addLog('bz-empty-action', 'Host broadened to all categories.', 'action=broaden');
      markModified(); return;
    }
    if (e.target.closest('[data-clear-query]')) {
      commit((s) => { s.q = ''; s.page = 1; s.loaded = 1; });
      addLog('bz-empty-action', 'Host cleared the query; filters kept.', 'action=clear-query');
      markModified(); return;
    }
    if (e.target.closest('[data-retry-refresh]')) {
      state.status = 'stale'; renderDemo();
      later(() => { state.status = 'ready'; renderDemo(); announce('Demo results refreshed.'); }, 600);
      return;
    }
    if (e.target.closest('[data-copy-url]')) {
      navigator.clipboard?.writeText(hostUrl()).then(
        () => announce('Host URL copied'), () => announce('Copy failed; the host URL is shown as text.'));
    }
  });

  function renderScenarioRow() {
    page.querySelector('[data-scenarios]').innerHTML = SCENARIOS.map((s) =>
      `<button type="button" class="bz-pr-chip" data-scenario-btn="${s.id}" aria-label="Scenario: ${esc(s.label)}"
        aria-pressed="${s.id === scenario.id && !modifiedFrom}">${s.id === scenario.id && !modifiedFrom ? icon('check', 16) : ''}${esc(s.label)}</button>`).join('');
    page.querySelector('[data-scenario-caption]').textContent =
      (unknownScenario ? `Requested scenario "${unknownScenario}" was not found; the default is shown. ` : '')
      + scenario.caption;
  }
  function renderStage() {
    const px = STAGES.find(([id]) => id === stage)?.[1];
    const box = page.querySelector('[data-stage-box]');
    box.dataset.stage = stage;
    box.style.inlineSize = px ? `${px + 32}px` : '';
    box.style.maxInlineSize = px ? 'none' : '';
    page.querySelectorAll('[data-stage-btn]').forEach((b) =>
      b.setAttribute('aria-pressed', String(b.dataset.stageBtn === stage)));
    page.querySelector('[data-stage-readout]').textContent = px
      ? `Stage ${px}px${innerWidth < px + 64 ? `, screen ${innerWidth}px, scrolls` : ''}`
      : 'Stage full width';
  }
  function applyScenario(next, announceIt = true) {
    scenario = next;
    modifiedFrom = null;
    page.querySelector('[data-modified]').hidden = true;
    previousState = null;
    state = freshState(scenario);
    if (scenario.stage) stage = scenario.stage;
    log.length = 0; logDropped = 0; renderLog();
    renderScenarioRow(); renderStage(); renderDemo(); syncUrl();
    if (state.status === 'loading') {
      later(() => {
        if (scenario.id !== 'loading-first') return;
        state.status = 'ready'; renderDemo();
        announce(`${filtered().length} demo products ${scopeText()}.`);
      }, 1200);
    }
    if (state.status === 'stale-error') {
      state.status = 'stale'; renderDemo();
      later(() => {
        if (scenario.id !== 'stale-and-error') return;
        state.status = 'stale-error'; renderDemo();
        announce('Simulated refresh failed. Previous demo results are still shown.');
      }, 1000);
    }
    if (announceIt) announce(`Scenario: ${scenario.label}${scenario.stage ? `, shown at ${STAGES.find(([id]) => id === stage)[1]}px stage width` : ''}. Event log cleared.`);
  }
  page.querySelector('[data-scenarios]').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-scenario-btn]');
    if (btn) applyScenario(SCENARIOS.find((s) => s.id === btn.dataset.scenarioBtn));
  });
  page.addEventListener('click', (e) => {
    const stageBtn = e.target.closest('[data-stage-btn]');
    if (stageBtn) {
      stage = stageBtn.dataset.stageBtn;
      renderStage(); renderDemo(); syncUrl();
      announce(`Stage width ${stage === 'full' ? 'full' : STAGES.find(([id]) => id === stage)[1] + ' pixels'}.`);
      return;
    }
    if (e.target.closest('[data-reset]')) { applyScenario(scenario, false); announce(`Demo reset to ${scenario.label} scenario.`); return; }
    if (e.target.closest('[data-clear-log]')) { log.length = 0; logDropped = 0; renderLog(); return; }
    const scenLink = e.target.closest('[data-scenario-link]');
    if (scenLink) {
      e.preventDefault();
      applyScenario(SCENARIOS.find((s) => s.id === scenLink.dataset.scenarioLink));
      page.querySelector('#bz-pr-demo-h').focus({ preventScroll: false });
      return;
    }
    const sectionLink = e.target.closest('[data-section-link]');
    if (sectionLink) {
      e.preventDefault();
      const id = sectionLink.dataset.sectionLink;
      const params = new URLSearchParams(location.hash.split('?')[1] || '');
      params.set('section', id);
      history.replaceState(history.state, '', `#/patterns/results-page?${params}`);
      page.querySelector(`[data-section="${id}"] h2`)?.focus({ preventScroll: false });
      page.querySelector(`[data-section="${id}"]`)?.scrollIntoView({ behavior: 'auto' });
      return;
    }
    if (e.target.closest('[data-copy]')) {
      const label = page.querySelector('[data-copy-label]');
      navigator.clipboard?.writeText(SNIPPET).then(() => {
        label.textContent = 'Copied'; announce('Code copied');
        later(() => { label.textContent = 'Copy'; }, 2000);
      }, () => announce('Copy failed. Select the code and copy it manually.'));
    }
  });

  async function init() {
    loadError = null;
    renderScenarioRow(); renderStage(); renderLog(); renderDemo();
    try {
      const ensure = ctx.ensureComponent
        || (await import('../registry.js')).ensureComponent;
      const [, loaded] = await Promise.all([
        Promise.all(COMPONENTS_USED.map(([slug]) => ensure(slug))),
        loadDemoData(),
      ]);
      if (!alive) return;
      data = loaded;
      applyScenario(scenario, false);
      const section = query.section;
      if (section) page.querySelector(`[data-section="${globalThis.CSS.escape(section)}"]`)
        ?.scrollIntoView({ behavior: 'auto' });
    } catch (err) {
      if (!alive) return;
      loadError = err;
      renderDemo();
    }
  }
  init();
  return () => { alive = false; timers.forEach(clearTimeout); };
}
export default render;
