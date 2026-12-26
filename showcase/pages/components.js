/* BazaarUI showcase components index (final integration seat B).
   Binding: docs/redesign/design/showcase-components-index.md, applied
   to the data the registry actually carries (showcase/registry.js
   COMPONENTS/GROUPS, passed in by the shell): every registered row is
   shipped, and the registry records no purpose, ship date, or
   proposed rows, so none are invented here. Counts are computed from
   the rows at render time. Bangla names are draft and unreviewed, so
   English names render (as in the shell) and the draft Bangla names
   are search data only, labelled as such on the page. No live
   previews mount on the index; each card links to its detail route.
   Zero emoji, custom inline SVG only, no external resources. */

import { COMPONENTS, GROUPS } from '../registry.js';

const ICONS = {
  search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.4 15.4L20.5 20.5"/>',
  close: '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
  check: '<path d="M4 12.8l5.2 5.2L20 6.8"/>',
  'grid-view': '<rect x="4" y="4" width="6.2" height="6.2" rx="1.8"/><rect x="13.8" y="4" width="6.2" height="6.2" rx="1.8"/><rect x="4" y="13.8" width="6.2" height="6.2" rx="1.8"/><rect x="13.8" y="13.8" width="6.2" height="6.2" rx="1.8"/>',
  list: '<path d="M9.5 6.5H20M9.5 12h10.5M9.5 17.5H20"/><circle cx="5.5" cy="6.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="5.5" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="5.5" cy="17.5" r="1.3" fill="currentColor" stroke="none"/>',
  'info-circle': '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
  'arrow-right': '<path d="M4.5 12H19M13.5 5.5L20 12l-6.5 6.5"/>',
};
const FLIP = new Set(['arrow-right', 'list']);
const icon = (key, size = 20) =>
  `<svg class="bz-idx-ic${FLIP.has(key) ? ' bz-idx-flip' : ''}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" data-icon="${key}">${ICONS[key] || ICONS.search}</svg>`;

const esc = (v) => String(v ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

/* Decorative wireframe schematic per group (index spec section 7.2):
   bars, blocks, pills and circles only, no text, no fake data. */
const SCHEMATICS = {
  "g-navigation": '<rect x="8" y="10" width="144" height="16" rx="4"/><rect x="8" y="34" width="64" height="8" rx="4"/><rect x="8" y="50" width="96" height="8" rx="4"/><rect x="8" y="74" width="144" height="16" rx="4"/>',
  "g-discovery": '<rect x="8" y="10" width="144" height="18" rx="9"/><rect x="8" y="38" width="42" height="14" rx="7"/><rect x="58" y="38" width="42" height="14" rx="7"/><rect x="108" y="38" width="44" height="14" rx="7"/><rect x="8" y="62" width="70" height="28" rx="4"/><rect x="86" y="62" width="66" height="28" rx="4"/>',
  "g-product": '<rect x="8" y="10" width="72" height="80" rx="6"/><rect x="92" y="14" width="60" height="10" rx="5"/><rect x="92" y="32" width="44" height="10" rx="5"/><circle cx="98" cy="58" r="6"/><circle cx="116" cy="58" r="6"/><circle cx="134" cy="58" r="6"/><rect x="92" y="74" width="60" height="16" rx="8"/>',
  "g-cart": '<rect x="8" y="12" width="36" height="36" rx="4"/><rect x="54" y="16" width="70" height="9" rx="4"/><rect x="54" y="33" width="48" height="9" rx="4"/><rect x="8" y="58" width="36" height="32" rx="4"/><rect x="54" y="62" width="70" height="9" rx="4"/><rect x="54" y="79" width="48" height="9" rx="4"/>',
  "g-checkout": '<rect x="8" y="10" width="144" height="22" rx="6"/><circle cx="22" cy="52" r="7"/><rect x="38" y="47" width="80" height="10" rx="5"/><circle cx="22" cy="78" r="7"/><rect x="38" y="73" width="64" height="10" rx="5"/>',
  "g-forms": '<rect x="8" y="10" width="70" height="9" rx="4"/><rect x="8" y="25" width="144" height="18" rx="5"/><rect x="8" y="53" width="70" height="9" rx="4"/><rect x="8" y="68" width="144" height="18" rx="5"/>',
  "g-orders": '<circle cx="20" cy="20" r="7"/><path d="M20 27v20"/><circle cx="20" cy="54" r="7"/><path d="M20 61v20"/><circle cx="20" cy="88" r="7"/><rect x="40" y="15" width="84" height="10" rx="5"/><rect x="40" y="49" width="64" height="10" rx="5"/><rect x="40" y="83" width="74" height="10" rx="5"/>',
  "g-feedback": '<rect x="8" y="10" width="110" height="24" rx="6"/><rect x="42" y="44" width="110" height="24" rx="6"/><rect x="8" y="78" width="86" height="12" rx="6"/>',
  "g-seller": '<rect x="8" y="10" width="34" height="80" rx="4"/><rect x="52" y="10" width="100" height="22" rx="4"/><rect x="52" y="42" width="46" height="22" rx="4"/><rect x="106" y="42" width="46" height="22" rx="4"/><rect x="52" y="72" width="100" height="18" rx="4"/>',
  "g-trust": '<path d="M80 10l34 12v26c0 22-15 34-34 42C61 82 46 70 46 48V22Z"/><path d="M66 50l10 10 18-20"/>',
};
const schematic = (group) =>
  `<svg class="bz-idx-schematic" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">${SCHEMATICS['g-' + group] || SCHEMATICS['g-discovery']}</svg>`;

const CSS = `
.bz-idx{color:var(--bz-text);font-family:var(--bz-font,system-ui,sans-serif),"Noto Sans Bengali","Hind Siliguri",sans-serif;line-height:1.55}
.bz-idx *{box-sizing:border-box}.bz-idx [hidden]{display:none!important}
.bz-idx h1{font-size:2rem;line-height:1.2;margin:0 0 var(--bz-space-4)}
.bz-idx h2{font-size:1.375rem;line-height:1.3;margin:0}
.bz-idx p{margin:0}.bz-idx .bz-idx-lede{max-inline-size:68ch;color:var(--bz-text-muted)}
.bz-idx .bz-idx-count{margin-block-start:var(--bz-space-4);font-weight:650;font-variant-numeric:tabular-nums}
.bz-idx .bz-idx-note{display:flex;gap:var(--bz-space-4);align-items:flex-start;margin-block-start:var(--bz-space-5);
  max-inline-size:75ch;font-size:.875rem;color:var(--bz-text-muted)}
.bz-idx .bz-idx-note .bz-idx-ic{flex:none;margin-block-start:var(--bz-space-1);color:var(--bz-primary-text)}
.bz-idx a{color:var(--bz-primary-text)}
.bz-idx :focus-visible{outline:3px solid var(--bz-focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--bz-focus-inner)}
.bz-idx-ic{flex:none;vertical-align:-3px}
[dir="rtl"] .bz-idx-flip{transform:scaleX(-1)}
.bz-idx .bz-idx-vh{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.bz-idx .bz-idx-toolbar{z-index:50;
  background:var(--bz-surface);border:1px solid var(--bz-border);border-radius:var(--bz-radius-lg);
  padding:var(--bz-space-5);margin-block-start:var(--bz-space-7);display:grid;gap:var(--bz-space-5)}
.bz-idx .bz-idx-searchrow{display:flex;flex-wrap:wrap;gap:var(--bz-space-4);align-items:end}
.bz-idx .bz-idx-field{flex:1 1 260px;min-inline-size:min(260px,100%)}
.bz-idx .bz-idx-field label{display:block;font-size:.8125rem;font-weight:650;color:var(--bz-text-muted);margin-block-end:var(--bz-space-2)}
.bz-idx .bz-idx-inputwrap{position:relative}
.bz-idx .bz-idx-inputwrap>.bz-idx-ic{position:absolute;inset-inline-start:var(--bz-space-5);inset-block-start:50%;
  transform:translateY(-50%);color:var(--bz-text-muted);pointer-events:none}
.bz-idx input[type="search"]{inline-size:100%;min-block-size:48px;padding-inline:calc(var(--bz-space-5) * 2 + var(--bz-space-7)) calc(var(--bz-space-11) + var(--bz-space-2));
  border:1px solid var(--bz-border-strong);border-radius:var(--bz-radius-md);
  background:var(--bz-surface-inset);color:var(--bz-text);font:inherit}
.bz-idx .bz-idx-clear{position:absolute;inset-inline-end:var(--bz-space-1);inset-block-start:50%;transform:translateY(-50%);
  inline-size:44px;block-size:44px;display:grid;place-items:center;border:0;border-radius:var(--bz-radius-md);
  background:transparent;color:var(--bz-text-muted);cursor:pointer}
.bz-idx .bz-idx-control{display:grid;gap:var(--bz-space-2)}
.bz-idx .bz-idx-control>span,.bz-idx .bz-idx-control>label{font-size:.8125rem;font-weight:650;color:var(--bz-text-muted)}
.bz-idx select{min-block-size:48px;padding-inline:var(--bz-space-5);border:1px solid var(--bz-border-strong);
  border-radius:var(--bz-radius-md);background:var(--bz-surface);color:var(--bz-text);font:inherit;cursor:pointer}
.bz-idx .bz-idx-chiprow{display:flex;flex-wrap:wrap;gap:var(--bz-space-3);align-items:center}
.bz-idx .bz-idx-chiprow .bz-idx-rowlabel{font-size:.8125rem;font-weight:650;color:var(--bz-text-muted);margin-inline-end:var(--bz-space-2)}
.bz-idx .bz-idx-chip{display:inline-flex;align-items:center;gap:var(--bz-space-3);min-block-size:44px;
  padding-inline:var(--bz-space-5);border:1px solid var(--bz-border-strong);border-radius:var(--bz-radius-pill);
  background:var(--bz-surface);color:var(--bz-text);font:inherit;font-size:.9375rem;cursor:pointer}
.bz-idx .bz-idx-chip[aria-pressed="true"]{background:var(--bz-primary-soft);color:var(--bz-primary-text);
  font-weight:700;box-shadow:inset 0 0 0 2px var(--bz-primary)}
.bz-idx .bz-idx-chip .bz-idx-chipcount{color:var(--bz-text-muted);font-variant-numeric:tabular-nums;font-size:.8125rem}
.bz-idx .bz-idx-chip[aria-pressed="true"] .bz-idx-chipcount{color:inherit}
.bz-idx .bz-idx-viewbtn{display:inline-flex;align-items:center;gap:var(--bz-space-3);min-block-size:44px;min-inline-size:44px;
  padding-inline:var(--bz-space-5);border:1px solid var(--bz-border-strong);border-radius:var(--bz-radius-md);
  background:var(--bz-surface);color:var(--bz-text);font:inherit;cursor:pointer}
.bz-idx .bz-idx-viewbtn[aria-pressed="true"]{background:var(--bz-primary-soft);color:var(--bz-primary-text);
  font-weight:700;box-shadow:inset 0 0 0 2px var(--bz-primary)}
.bz-idx .bz-idx-resultcount{font-size:.875rem;color:var(--bz-text-muted);font-variant-numeric:tabular-nums}
.bz-idx .bz-idx-active{display:flex;flex-wrap:wrap;gap:var(--bz-space-3);align-items:center;font-size:.875rem}
.bz-idx .bz-idx-active button{display:inline-flex;align-items:center;gap:var(--bz-space-2);min-block-size:44px;
  padding-inline:var(--bz-space-4);border:1px solid var(--bz-border-strong);border-radius:var(--bz-radius-pill);
  background:var(--bz-surface-muted);color:var(--bz-text);font:inherit;cursor:pointer}
.bz-idx .bz-idx-layout{display:grid;gap:var(--bz-space-8);margin-block-start:var(--bz-space-8);align-items:start}
.bz-idx .bz-idx-rail{display:none}
.bz-idx .bz-idx-section{margin-block-end:var(--bz-space-10);scroll-margin-block-start:calc(var(--bz-header-h) + var(--_toolbar-h,0px) + var(--bz-space-6))}
.bz-idx .bz-idx-sectionhead{display:flex;flex-wrap:wrap;gap:var(--bz-space-3) var(--bz-space-5);align-items:baseline;
  margin-block-end:var(--bz-space-5)}
.bz-idx .bz-idx-sectioncount{font-size:.875rem;color:var(--bz-text-muted);font-variant-numeric:tabular-nums}
.bz-idx .bz-idx-grid{display:grid;gap:var(--bz-space-5);
  grid-template-columns:repeat(auto-fill,minmax(min(100%,272px),1fr))}
.bz-idx .bz-idx-card{position:relative;display:flex;flex-direction:column;background:var(--bz-surface-raised);
  border:1px solid var(--bz-border);border-radius:var(--bz-radius-lg);box-shadow:var(--bz-shadow-1);overflow:hidden}
.bz-idx .bz-idx-card:has(a:hover){border-color:var(--bz-border-strong)}
.bz-idx .bz-idx-stage{background:var(--bz-surface-muted);border-block-end:1px solid var(--bz-border);
  aspect-ratio:16/10;display:grid;place-items:center;padding:var(--bz-space-5)}
.bz-idx .bz-idx-schematic{inline-size:100%;block-size:100%;max-inline-size:220px}
.bz-idx .bz-idx-schematic rect,.bz-idx .bz-idx-schematic circle,.bz-idx .bz-idx-schematic path{
  fill:var(--bz-surface);stroke:var(--bz-border-strong);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.bz-idx .bz-idx-cardbody{display:flex;flex-direction:column;gap:var(--bz-space-2);padding:var(--bz-space-5);flex:1}
.bz-idx .bz-idx-cardtop{display:flex;gap:var(--bz-space-4);align-items:flex-start;justify-content:space-between}
.bz-idx .bz-idx-card h3{font-size:1.0625rem;line-height:1.35;margin:0}
.bz-idx .bz-idx-card h3 a{color:var(--bz-text);text-decoration:none}
.bz-idx .bz-idx-card h3 a::after{content:"";position:absolute;inset:0;border-radius:inherit}
.bz-idx .bz-idx-status{flex:none;display:inline-flex;align-items:center;gap:var(--bz-space-2);
  padding:var(--bz-space-1) var(--bz-space-4);border:1px solid var(--bz-success);border-radius:var(--bz-radius-pill);
  background:var(--bz-success-tint);color:var(--bz-success-text);font-size:.75rem;font-weight:700}
.bz-idx .bz-idx-tag{font-family:var(--bz-font-mono,ui-monospace,monospace);font-size:.8125rem;
  color:var(--bz-text-muted);unicode-bidi:isolate;overflow-wrap:anywhere}
.bz-idx .bz-idx-cardfoot{margin-block-start:auto;padding-block-start:var(--bz-space-4);
  display:flex;flex-wrap:wrap;gap:var(--bz-space-2) var(--bz-space-5);justify-content:space-between;
  font-size:.8125rem;color:var(--bz-text-muted)}
.bz-idx .bz-idx-cardfoot code{font-family:var(--bz-font-mono,ui-monospace,monospace);unicode-bidi:isolate}
.bz-idx mark{background:var(--bz-warning-tint);color:var(--bz-text);border-radius:var(--bz-radius-xs);padding-inline:calc(var(--bz-space-1) / 2)}
.bz-idx .bz-idx-list{display:grid;gap:0;background:var(--bz-surface-raised);border:1px solid var(--bz-border);
  border-radius:var(--bz-radius-lg);overflow:hidden}
.bz-idx .bz-idx-list .bz-idx-card{flex-direction:row;border:0;border-radius:0;box-shadow:none;
  border-block-end:1px solid var(--bz-border)}
.bz-idx .bz-idx-list .bz-idx-card:last-child{border-block-end:0}
.bz-idx .bz-idx-list .bz-idx-stage{flex:none;inline-size:96px;aspect-ratio:auto;border-block-end:0;
  border-inline-end:1px solid var(--bz-border);padding:var(--bz-space-3)}
.bz-idx .bz-idx-empty{max-inline-size:480px;margin-inline:auto;text-align:center;
  padding-block:var(--bz-space-12);display:grid;gap:var(--bz-space-5);justify-items:center}
.bz-idx .bz-idx-empty .bz-idx-emptyic{inline-size:72px;block-size:72px;display:grid;place-items:center;
  border-radius:50%;background:var(--bz-surface-muted);color:var(--bz-primary-text)}
.bz-idx .bz-idx-empty p{color:var(--bz-text-muted)}
.bz-idx .bz-idx-emptyactions{display:flex;flex-wrap:wrap;gap:var(--bz-space-4);justify-content:center}
.bz-idx .bz-idx-btn{display:inline-flex;align-items:center;justify-content:center;gap:var(--bz-space-3);
  min-block-size:48px;padding-inline:var(--bz-space-7);border-radius:var(--bz-radius-md);
  border:1px solid var(--bz-border-strong);background:var(--bz-surface);color:var(--bz-primary-text);
  font:inherit;font-weight:700;cursor:pointer}
.bz-idx .bz-idx-btn-primary{background:var(--bz-primary);border-color:var(--bz-primary);color:var(--bz-on-primary)}
.bz-idx .bz-idx-btn-primary:hover{background:var(--bz-primary-hover)}
@container bz-shell (min-width:768px){
  .bz-idx .bz-idx-grid{gap:var(--bz-space-6)}
  .bz-idx .bz-idx-toolbar{position:sticky;inset-block-start:var(--bz-header-h)}
}
@container bz-shell (max-width:767px){
  .bz-idx [data-group-chips]{flex-wrap:nowrap;overflow-x:auto;padding-block-end:var(--bz-space-2)}
  .bz-idx [data-group-chips] .bz-idx-chip{flex:none}
}
@container bz-shell (min-width:1024px){
  .bz-idx .bz-idx-layout{grid-template-columns:224px minmax(0,1fr)}
  .bz-idx .bz-idx-rail{display:block;position:sticky;inset-block-start:calc(var(--bz-header-h) + var(--_toolbar-h,0px) + var(--bz-space-6))}
  .bz-idx .bz-idx-rail ul{list-style:none;margin:0;padding:0;display:grid;gap:var(--bz-space-1)}
  .bz-idx .bz-idx-rail button{display:flex;inline-size:100%;align-items:center;justify-content:space-between;
    gap:var(--bz-space-4);min-block-size:44px;padding-inline:var(--bz-space-5);border:0;
    border-inline-start:3px solid transparent;border-radius:var(--bz-radius-sm);
    background:transparent;color:var(--bz-text);font:inherit;text-align:start;cursor:pointer}
  .bz-idx .bz-idx-rail button:hover{background:var(--bz-surface-muted)}
  .bz-idx .bz-idx-rail button[aria-current="true"]{background:var(--bz-primary-soft);
    color:var(--bz-primary-text);font-weight:700;border-inline-start-color:var(--bz-primary)}
  .bz-idx .bz-idx-rail .bz-idx-chipcount{color:var(--bz-text-muted);font-variant-numeric:tabular-nums;font-size:.8125rem}
}
@container bz-shell (max-width:559px){
  .bz-idx .bz-idx-list .bz-idx-stage{inline-size:72px}
  .bz-idx .bz-idx-list .bz-idx-cardfoot .bz-idx-cardgroup{display:none}
}
@media (prefers-reduced-motion:reduce){.bz-idx *{transition:none!important;animation:none!important}}
:root[data-bz-motion="reduce"] .bz-idx *{transition:none!important;animation:none!important}
@media (forced-colors:active){
  .bz-idx .bz-idx-toolbar,.bz-idx .bz-idx-card,.bz-idx .bz-idx-list,.bz-idx .bz-idx-stage{
    background:Canvas;color:CanvasText;border-color:CanvasText}
  .bz-idx .bz-idx-chip,.bz-idx .bz-idx-viewbtn,.bz-idx .bz-idx-btn,.bz-idx select,
  .bz-idx input[type="search"],.bz-idx .bz-idx-active button{
    background:ButtonFace;color:ButtonText;border:1px solid ButtonText}
  .bz-idx .bz-idx-chip[aria-pressed="true"],.bz-idx .bz-idx-viewbtn[aria-pressed="true"],
  .bz-idx .bz-idx-rail button[aria-current="true"]{background:Highlight;color:HighlightText}
  .bz-idx .bz-idx-status{background:Canvas;color:CanvasText;border-color:CanvasText}
  .bz-idx .bz-idx-schematic rect,.bz-idx .bz-idx-schematic circle,.bz-idx .bz-idx-schematic path{
    fill:Canvas;stroke:CanvasText}
  .bz-idx mark{background:Highlight;color:HighlightText}
  .bz-idx a{color:LinkText;text-decoration:underline}
  .bz-idx :focus-visible{outline:3px solid Highlight;box-shadow:none}
}
`;

const STATUSES = [
  ['shipped', 'Shipped'],
  ['new', 'New'],
  ['proposed', 'Proposed'],
];
const SORTS = [
  ['journey', 'Journey order'],
  ['name', 'Name A to Z'],
  ['recent', 'Recently shipped'],
];
const GLOBAL_KEYS = ['theme', 'lang', 'numerals', 'dir', 'motion'];
const QUERY_MAX = 80;

const normalize = (value) => String(value ?? '').normalize('NFC').toLowerCase()
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC')
  .replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();

export function mount(root, ctx = {}) {
  const components = (ctx.registry?.COMPONENTS || ctx.components || COMPONENTS)
    .filter((c) => c && c.slug && c.tag);
  const groups = (ctx.registry?.GROUPS || GROUPS).filter((g) => g && g.slug);
  const groupBySlug = new Map(groups.map((g) => [g.slug, g]));
  const fmt = (n) => {
    try { return ctx.prefs?.formatNumber?.(n, 'prose') ?? String(n); }
    catch { return String(n); }
  };
  const announce = (text) => ctx.announce?.(text);

  const query = ctx.query || {};
  const state = {
    q: String(query.q ?? '').slice(0, QUERY_MAX),
    group: groupBySlug.has(query.group) ? query.group : '',
    status: new Set(STATUSES.map(([key]) => key)),
    sort: SORTS.some(([key]) => key === query.sort) ? query.sort : 'journey',
    view: query.view === 'list' ? 'list' : 'grid',
  };
  if (query.status === 'none') state.status = new Set();
  else if (typeof query.status === 'string' && query.status) {
    const picked = query.status.split(',').filter((key) =>
      STATUSES.some(([known]) => known === key));
    if (picked.length) state.status = new Set(picked);
  }

  const populated = groups.filter((g) => components.some((c) => c.group === g.slug));
  const emptyGroups = groups.length - populated.length;

  root.innerHTML = `<style>${CSS}</style>
  <div class="bz-idx" lang="en">
    <h1 tabindex="-1">Components</h1>
    <p class="bz-idx-lede">Every shipped BazaarUI component, grouped by the part of the
      marketplace journey it serves. Each card opens the component detail page with its
      live states, API and guidance. Proposed designs without a shipped file are not
      listed as components here.</p>
    <p class="bz-idx-count" data-countline></p>
    <p class="bz-idx-note">${icon('info-circle', 18)}<span>Bangla component and group names
      in the registry are draft and unreviewed, so English names are shown until speaker
      review is recorded. Search still matches the draft Bangla names.</span></p>
    <div class="bz-idx-toolbar" role="group" aria-label="Search and filter components">
      <div class="bz-idx-searchrow">
        <div class="bz-idx-field">
          <label for="bz-idx-q">Search components</label>
          <div class="bz-idx-inputwrap">${icon('search', 20)}
            <input id="bz-idx-q" type="search" data-q maxlength="${QUERY_MAX}"
              placeholder="Name, tag, file or group" autocomplete="off"
              aria-describedby="bz-idx-q-hint" value="${esc(state.q)}">
            <button type="button" class="bz-idx-clear" data-clear-q
              aria-label="Clear search" hidden>${icon('close', 18)}</button>
          </div>
          <span class="bz-idx-vh" id="bz-idx-q-hint">Press slash to search from anywhere
            on this page. Escape clears the search.</span>
        </div>
        <div class="bz-idx-control">
          <label for="bz-idx-sort">Sort</label>
          <select id="bz-idx-sort" data-sort>
            ${SORTS.map(([key, label]) =>
              `<option value="${key}"${state.sort === key ? ' selected' : ''}>${label}</option>`).join('')}
          </select>
        </div>
        <div class="bz-idx-control">
          <span id="bz-idx-view-label">View</span>
          <div class="bz-idx-chiprow" role="group" aria-labelledby="bz-idx-view-label">
            <button type="button" class="bz-idx-viewbtn" data-view="grid"
              aria-pressed="${state.view === 'grid'}">${icon('grid-view', 18)}Grid</button>
            <button type="button" class="bz-idx-viewbtn" data-view="list"
              aria-pressed="${state.view === 'list'}">${icon('list', 18)}List</button>
          </div>
        </div>
      </div>
      <div class="bz-idx-chiprow" role="group" aria-label="Filter by group" data-group-chips></div>
      <div class="bz-idx-chiprow" role="group" aria-label="Filter by status"
        aria-describedby="bz-idx-status-hint" data-status-chips></div>
      <span class="bz-idx-vh" id="bz-idx-status-hint">New is a subset of shipped.
        The registry currently records no new or proposed components, so those counts
        are computed as zero rather than hidden.</span>
      <p class="bz-idx-resultcount" id="bz-idx-resultcount" data-resultcount tabindex="-1" role="status" aria-live="polite"></p>
      <div class="bz-idx-active" data-active hidden></div>
    </div>
    <div class="bz-idx-layout">
      <nav class="bz-idx-rail" aria-label="Component groups" data-rail></nav>
      <div data-results></div>
    </div>
  </div>`;

  const els = {
    countline: root.querySelector('[data-countline]'),
    q: root.querySelector('[data-q]'),
    clearQ: root.querySelector('[data-clear-q]'),
    sort: root.querySelector('[data-sort]'),
    groupChips: root.querySelector('[data-group-chips]'),
    statusChips: root.querySelector('[data-status-chips]'),
    resultcount: root.querySelector('[data-resultcount]'),
    active: root.querySelector('[data-active]'),
    rail: root.querySelector('[data-rail]'),
    results: root.querySelector('[data-results]'),
  };

  els.countline.textContent =
    `${fmt(components.length)} shipped components in ${fmt(populated.length)} ` +
    `${populated.length === 1 ? 'group' : 'groups'}` +
    (emptyGroups
      ? `; ${fmt(emptyGroups)} ${emptyGroups === 1 ? 'group has' : 'groups have'} no shipped components yet`
      : '') + '.';

  /* ---- matching ---- */
  const fieldsOf = (c) => {
    const g = groupBySlug.get(c.group);
    return {
      name: normalize(c.name?.en),
      tag: normalize(c.tag),
      slug: normalize(c.slug),
      file: normalize(c.file),
      group: normalize(g?.name?.en),
      draft: normalize([c.name?.bn, g?.name?.bn].filter(Boolean).join(' ')),
    };
  };
  const fieldCache = new Map(components.map((c) => [c.slug, fieldsOf(c)]));
  const journeyIndex = new Map();
  groups.forEach((g, gi) => {
    components.filter((c) => c.group === g.slug)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .forEach((c, ci) => journeyIndex.set(c.slug, gi * 1000 + ci));
  });
  components.forEach((c) => {
    if (!journeyIndex.has(c.slug)) journeyIndex.set(c.slug, groups.length * 1000);
  });

  function rankOf(c, words) {
    const f = fieldCache.get(c.slug);
    const haystack = [f.name, f.tag, f.slug, f.file, f.group, f.draft].join(' ');
    if (!words.every((w) => haystack.includes(w))) return -1;
    const joined = words.join(' ');
    if (joined === f.tag || joined === f.slug || `bz ${joined}` === f.tag) return 0;
    if (f.name.startsWith(joined)) return 1;
    if (words.some((w) => f.name.split(' ').some((part) => part.startsWith(w)))) return 2;
    if (words.some((w) => f.tag.includes(w) || f.slug.includes(w) || f.file.includes(w))) return 3;
    if (words.some((w) => f.group.includes(w))) return 4;
    return 5;
  }
  /* Every registry row is shipped and none is recorded new or
     proposed, so the status filter is exact, not decorative. */
  const statusMatches = () => state.status.has('shipped');
  const statusCount = (key) => (key === 'shipped' ? components.length : 0);

  function matching({ ignoreGroup = false, ignoreStatus = false } = {}) {
    const words = normalize(state.q).split(' ').filter(Boolean);
    let rows = components.filter((c) =>
      (ignoreGroup || !state.group || c.group === state.group) &&
      (ignoreStatus || statusMatches()));
    if (words.length) {
      rows = rows.map((c) => [rankOf(c, words), c])
        .filter(([rank]) => rank >= 0)
        .sort((a, b) => a[0] - b[0] ||
          journeyIndex.get(a[1].slug) - journeyIndex.get(b[1].slug))
        .map(([, c]) => c);
    } else if (state.sort === 'name') {
      rows = [...rows].sort((a, b) =>
        String(a.name?.en).localeCompare(String(b.name?.en)));
    } else {
      rows = [...rows].sort((a, b) =>
        journeyIndex.get(a.slug) - journeyIndex.get(b.slug));
    }
    return rows;
  }

  /* ---- URL state (index spec section 12.1) ---- */
  let urlTimer = 0;
  function writeUrl(push) {
    if (!/^#\/components(\?|$)/.test(location.hash)) return;
    const current = new URLSearchParams(location.hash.split('?')[1] || '');
    const params = new URLSearchParams();
    const q = state.q.trim();
    if (q) params.set('q', q);
    if (state.group) params.set('group', state.group);
    if (state.status.size !== STATUSES.length) {
      params.set('status', state.status.size
        ? STATUSES.map(([key]) => key)
            .filter((key) => state.status.has(key)).join(',')
        : 'none');
    }
    if (state.sort !== 'journey') params.set('sort', state.sort);
    if (state.view !== 'grid') params.set('view', state.view);
    for (const key of GLOBAL_KEYS) {
      if (current.has(key)) params.set(key, current.get(key));
    }
    const hash = `#/components${params.toString() ? `?${params}` : ''}`;
    if (hash === location.hash) return;
    if (push) history.pushState(history.state, '', hash);
    else history.replaceState(history.state, '', hash);
  }
  const scheduleUrlWrite = () => {
    clearTimeout(urlTimer);
    urlTimer = setTimeout(() => writeUrl(false), 300);
  };

  /* ---- rendering ---- */
  const highlight = (text) => {
    const words = normalize(state.q).split(' ').filter(Boolean);
    const raw = String(text ?? '');
    if (!words.length) return esc(raw);
    const lower = raw.toLowerCase();
    for (const word of words) {
      const at = lower.indexOf(word);
      if (at >= 0) {
        return `${esc(raw.slice(0, at))}<mark>${esc(raw.slice(at, at + word.length))}</mark>${esc(raw.slice(at + word.length))}`;
      }
    }
    return esc(raw);
  };

  function sectionHTML(title, rows, countLine) { return `
    <section class="bz-idx-section" aria-label="${esc(title)}">
      <div class="bz-idx-sectionhead"><h2 tabindex="-1">${esc(title)}</h2>
        <span class="bz-idx-sectioncount">${esc(countLine)}</span></div>
      <div class="${state.view === 'list' ? 'bz-idx-list' : 'bz-idx-grid'}">
        ${rows.map(cardHTML).join('')}
      </div>
    </section>`;
  }

  const cardHTML = (c) => {
    const g = groupBySlug.get(c.group);
    const name = c.name?.en || c.slug;
    return `<article class="bz-idx-card">
      <div class="bz-idx-stage">${schematic(c.group)}</div>
      <div class="bz-idx-cardbody">
        <div class="bz-idx-cardtop">
          <h3><a href="#/components/${esc(c.slug)}"
            aria-label="${esc(name)}, ${esc(c.tag)}, shipped, in ${esc(g?.name?.en || c.group)}">${highlight(name)}</a></h3>
          <span class="bz-idx-status">${icon('check', 12)}Shipped</span>
        </div>
        <p class="bz-idx-tag" dir="ltr">${highlight(c.tag)}</p>
        <div class="bz-idx-cardfoot">
          <span class="bz-idx-cardgroup">${esc(g?.name?.en || c.group)}</span>
          <code dir="ltr">${esc(c.file || `${c.slug}.js`)}</code>
        </div>
      </div>
    </article>`;
  };


  function renderChips() {
    const groupRows = matching({ ignoreGroup: true });
    const chip = (value, label, count, pressed, attr) =>
      `<button type="button" class="bz-idx-chip" ${attr}="${esc(value)}"
        aria-pressed="${pressed}">${pressed ? icon('check', 14) : ''}${esc(label)}
        <span class="bz-idx-chipcount">(${fmt(count)})</span></button>`;
    els.groupChips.innerHTML = '<span class="bz-idx-rowlabel">Group</span>' +
      chip('', 'All groups', groupRows.length, !state.group, 'data-group') +
      groups.map((g) => chip(g.slug, g.name.en,
        groupRows.filter((c) => c.group === g.slug).length,
        state.group === g.slug, 'data-group')).join('');
    const statusRows = matching({ ignoreStatus: true });
    els.statusChips.innerHTML = '<span class="bz-idx-rowlabel">Status</span>' +
      STATUSES.map(([key, label]) => chip(key, label,
        key === 'shipped' ? statusRows.length : statusCount(key),
        state.status.has(key), 'data-status')).join('');
    els.rail.innerHTML = `<ul><li><button type="button" data-group=""
        aria-current="${!state.group}">All groups
        <span class="bz-idx-chipcount">${fmt(groupRows.length)}</span></button></li>` +
      groups.map((g) => `<li><button type="button" data-group="${esc(g.slug)}"
        aria-current="${state.group === g.slug}">${esc(g.name.en)}
        <span class="bz-idx-chipcount">${fmt(groupRows.filter((c) => c.group === g.slug).length)}</span>
        </button></li>`).join('') + '</ul>';
  }

  function renderActive(rows) {
    const parts = [];
    if (state.q.trim()) parts.push(['q', `Search: ${state.q.trim()}`]);
    if (state.group) {
      parts.push(['group', `Group: ${groupBySlug.get(state.group)?.name?.en || state.group}`]);
    }
    if (state.status.size !== STATUSES.length) {
      const labels = STATUSES.filter(([key]) => state.status.has(key))
        .map(([, label]) => label);
      parts.push(['status', `Status: ${labels.length ? labels.join(', ') : 'none selected'}`]);
    }
    if (state.sort !== 'journey') {
      parts.push(['sort', `Sort: ${SORTS.find(([key]) => key === state.sort)?.[1]}`]);
    }
    els.active.hidden = !parts.length;
    els.active.innerHTML = parts.length
      ? `<span>Active filters:</span>` + parts.map(([key, label]) =>
          `<button type="button" data-clear-one="${key}"
            aria-label="Remove filter ${esc(label)}">${esc(label)}${icon('close', 14)}</button>`).join('') +
        `<button type="button" data-clear-all>Clear all</button>`
      : '';
    const constrained = parts.length > 0;
    els.resultcount.textContent = constrained
      ? `Showing ${fmt(rows.length)} of ${fmt(components.length)} shipped components.`
      : `${fmt(components.length)} shipped components.`;
  }

  function render() {
    els.clearQ.hidden = !state.q;
    els.sort.disabled = Boolean(state.q.trim());
    els.sort.title = els.sort.disabled
      ? 'Search ranking owns the order while a query is active'
      : '';
    root.querySelectorAll('[data-view]').forEach((btn) =>
      btn.setAttribute('aria-pressed', String(btn.dataset.view === state.view)));
    renderChips();
    const rows = matching();
    renderActive(rows);

    if (!rows.length) {
      const groupLabel = state.group
        ? groupBySlug.get(state.group)?.name?.en : '';
      const heading = state.q.trim()
        ? `No components match "${state.q.trim()}".`
        : groupLabel && state.status.size === STATUSES.length
          ? `No shipped components in ${groupLabel} yet.`
          : groupLabel
            ? `Nothing in ${groupLabel} matches the selected statuses.`
            : 'No components in the selected statuses.';
      const constraints = [
        state.q.trim() ? `Search: ${state.q.trim()}.` : '',
        groupLabel ? `Group: ${groupLabel}.` : '',
        state.status.size !== STATUSES.length
          ? `Status: ${STATUSES.filter(([key]) => state.status.has(key))
              .map(([, label]) => label).join(', ') || 'none selected'}.`
          : '',
      ].filter(Boolean).join(' ');
      els.results.innerHTML = `<div class="bz-idx-empty">
        <span class="bz-idx-emptyic">${icon('search', 32)}</span>
        <h2 tabindex="-1">${esc(heading)}</h2>
        <p>${esc(constraints || 'The current filters exclude every shipped component.')}
          This is the filtered result, not the size of the library.</p>
        <div class="bz-idx-emptyactions">
          <button type="button" class="bz-idx-btn bz-idx-btn-primary" data-clear-all>
            Clear search and filters</button>
          ${state.q.trim()
            ? '<button type="button" class="bz-idx-btn" data-clear-one="q">Clear search only</button>'
            : ''}
        </div>
      </div>`;
      return;
    }

    if (state.q.trim() || state.sort === 'name') {
      const title = state.q.trim() ? 'Results' : 'All components A to Z';
      els.results.innerHTML = sectionHTML(title, rows,
        `${fmt(rows.length)} shipped`);
      return;
    }
    const shownGroups = state.group
      ? groups.filter((g) => g.slug === state.group)
      : groups;
    els.results.innerHTML = shownGroups.map((g) => {
      const members = rows.filter((c) => c.group === g.slug);
      if (!members.length) return '';
      return sectionHTML(g.name.en, members, `${fmt(members.length)} shipped`);
    }).join('') + (state.sort === 'recent'
      ? `<p class="bz-idx-note">${icon('info-circle', 18)}<span>The registry records no
          ship dates, so recently shipped falls back to journey order rather than
          inventing dates.</span></p>`
      : '');
  }

  /* ---- interactions ---- */
  function clearOne(key) {
    if (key === 'q') { state.q = ''; els.q.value = ''; }
    if (key === 'group') state.group = '';
    if (key === 'status') state.status = new Set(STATUSES.map(([k]) => k));
    if (key === 'sort') { state.sort = 'journey'; els.sort.value = 'journey'; }
    render();
    writeUrl(true);
    announce(els.resultcount.textContent);
  }
  function clearAll(focusResults = false) {
    state.q = ''; els.q.value = '';
    state.group = '';
    state.status = new Set(STATUSES.map(([key]) => key));
    state.sort = 'journey'; els.sort.value = 'journey';
    render();
    writeUrl(true);
    announce(els.resultcount.textContent);
    if (focusResults) els.resultcount.focus?.();
  }

  els.q.addEventListener('input', () => {
    state.q = els.q.value.slice(0, QUERY_MAX);
    render();
    scheduleUrlWrite();
  });
  els.q.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && state.q) {
      event.preventDefault();
      clearOne('q');
      els.q.focus();
    }
  });
  els.clearQ.addEventListener('click', () => { clearOne('q'); els.q.focus(); });
  els.sort.addEventListener('change', () => {
    state.sort = els.sort.value;
    render();
    writeUrl(true);
  });

  const onClick = (event) => {
    const viewBtn = event.target.closest?.('[data-view]');
    if (viewBtn) {
      state.view = viewBtn.dataset.view === 'list' ? 'list' : 'grid';
      render();
      writeUrl(true);
      root.querySelector(`[data-view="${state.view}"]`)?.focus({ preventScroll: true });
      return;
    }
    const groupBtn = event.target.closest?.('[data-group]');
    if (groupBtn && (els.groupChips.contains(groupBtn) || els.rail.contains(groupBtn))) {
      state.group = groupBtn.dataset.group || '';
      render();
      writeUrl(true);
      const selector = els.rail.contains(groupBtn)
        ? `.bz-idx-rail [data-group="${globalThis.CSS.escape(state.group)}"]`
        : `[data-group-chips] [data-group="${globalThis.CSS.escape(state.group)}"]`;
      root.querySelector(selector)?.focus({ preventScroll: true });
      announce(els.resultcount.textContent);
      return;
    }
    const statusBtn = event.target.closest?.('[data-status]');
    if (statusBtn && els.statusChips.contains(statusBtn)) {
      const key = statusBtn.dataset.status;
      if (state.status.has(key)) state.status.delete(key);
      else state.status.add(key);
      render();
      writeUrl(true);
      root.querySelector(`[data-status="${globalThis.CSS.escape(key)}"]`)
        ?.focus({ preventScroll: true });
      announce(els.resultcount.textContent);
      return;
    }
    if (event.target.closest?.('[data-clear-all]')) { clearAll(true); return; }
    const clearBtn = event.target.closest?.('[data-clear-one]');
    if (clearBtn) clearOne(clearBtn.dataset.clearOne);
  };
  root.addEventListener('click', onClick);

  const onKeydown = (event) => {
    if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target;
    if (target?.closest?.('input, select, textarea, [contenteditable]')) return;
    event.preventDefault();
    els.q.focus();
    els.q.select();
  };
  document.addEventListener('keydown', onKeydown);

  render();

  const toolbar = root.querySelector('.bz-idx-toolbar');
  const page = root.querySelector('.bz-idx');
  let toolbarObserver = null;
  if ('ResizeObserver' in window && toolbar && page) {
    toolbarObserver = new ResizeObserver(() => {
      page.style.setProperty('--_toolbar-h', `${toolbar.offsetHeight}px`);
    });
    toolbarObserver.observe(toolbar);
  }

  return () => {
    clearTimeout(urlTimer);
    toolbarObserver?.disconnect();
    root.removeEventListener('click', onClick);
    document.removeEventListener('keydown', onKeydown);
  };
}

export default mount;
