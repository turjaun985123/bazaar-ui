/* BazaarUI showcase component detail template (applier seat 47, core).
   Binding: docs/redesign/design/showcase-component-detail.md, audits
   (consistency R-01 slug routes, R-02 proposed has no live preview or
   import snippet; accessibility/honesty: unreviewed Bangla never
   renders), apply-rulings R-05 (this seat owns exactly this file;
   scoped styles inside the module; counts generated from fetched
   data, never typed).
   Shell contract (showcase/shell.js): mount(root, ctx) with
   ctx { root, params, query, route, lang, components, registry,
   ensureComponent, prefs, stampMount, announce, navigate };
   routes.json rows carry page: "component-detail" and slug.
   The page is generated at runtime from
   manifest/components/<slug>.json. Presets are primary and shareable
   via ?preset=; stage width via ?stage=compact|phone|tablet|full;
   sections via ?section=. The stage container is set to a real
   inline size and scrolls inside its frame when narrower screens
   cannot fit it; the component is never transform-scaled.
   Controls, the event log, the generated snippet, preset reset and
   the API tables belong to seat 48: ./component-detail-controls.js
   exports mountControls(root, { manifest, element, ctx }) returning
   a cleanup function. It is imported dynamically, remounted when
   the stage element is replaced, and its absence is an honest
   labelled state, not a failure of the page. The ctx passed to it
   extends the shell ctx with presetLabel, announce, headingLevel,
   onChange and onReset per that module's contract.
   Zero emoji, custom inline SVG only, no external resources. */

import { createDemoClock, DISCLOSURE } from '../demo.js';
const demoClock = createDemoClock();
/* Fixed simulated campaign window on the demo clock. Manifest example
   instants are fixture data; a typed future instant is never judged
   silently on the visitor wall clock. */
const DEMO_STARTS_AT = '2026-12-24T08:00:00+06:00';
const DEMO_ENDS_AT = '2026-12-24T17:40:00+06:00';
const ICONS = {
  copy: '<path d="M8.5 15.5h-2a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v2"/><path d="M10.5 8.5h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z"/>',
  check: '<path d="M4 12.8l5.2 5.2L20 6.8"/>',
  'check-disc': '<circle cx="12" cy="12" r="8.4"/><path d="M8.2 12.4l2.6 2.6 5-5.4"/>',
  'error-cross': '<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
  'shield-check': '<path d="M12 3.6l6.8 2.4v6c0 4.6-2.9 7.6-6.8 9.2C8.1 19.6 5.2 16.6 5.2 12V6Z"/><path d="M9 12.2l2.2 2.2 4-4.4"/>',
  refresh: '<path d="M19 12a7 7 0 1 1-2-5"/><path d="M16 3.5h4.5V8"/>',
  'chevron-left': '<path d="M14.5 6l-6 6 6 6"/>',
  'chevron-right': '<path d="M9.5 6l6 6-6 6"/>',
  'arrow-left': '<path d="M19.5 12H5M10.5 5.5L4 12l6.5 6.5"/>',
  'arrow-right': '<path d="M4.5 12H19M13.5 5.5L20 12l-6.5 6.5"/>',
  'info-circle': '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
};
const FLIP = new Set(['chevron-left', 'chevron-right', 'arrow-left', 'arrow-right']);
const icon = (key, size = 18) =>
  `<svg class="bz-detail-ic${FLIP.has(key) ? ' bz-detail-flip' : ''}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" data-icon="${key}">${ICONS[key] || ICONS['info-circle']}</svg>`;

const CSS = `
.bz-detail{color:var(--bz-text);font-family:var(--bz-font),"Noto Sans Bengali","Hind Siliguri",sans-serif;line-height:1.55}
.bz-detail *{box-sizing:border-box}
.bz-detail [hidden]{display:none!important}
.bz-detail h1{font-size:2rem;line-height:1.2;margin:0}
.bz-detail h2{font-size:1.5rem;line-height:1.25;margin:0}
.bz-detail h3{font-size:1.0625rem;line-height:1.3;margin:0}
.bz-detail p{margin:0}
.bz-detail a{color:var(--bz-primary-text)}
.bz-detail code{font-family:var(--bz-font-mono);font-size:.875em;unicode-bidi:isolate}
.bz-detail :focus-visible{outline:2px solid var(--bz-focus-inner);outline-offset:1px;box-shadow:0 0 0 4px var(--bz-focus-ring);border-radius:var(--bz-radius-sm)}
.bz-detail .bz-detail-vh{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.bz-detail .bz-detail-flip{flex:none}
[dir="rtl"] .bz-detail .bz-detail-flip{transform:scaleX(-1)}
.bz-detail .bz-detail-crumb{display:flex;flex-wrap:wrap;align-items:center;gap:var(--bz-space-2);min-block-size:44px;font-size:.9375rem}
.bz-detail .bz-detail-crumb a{display:inline-flex;align-items:center;min-block-size:44px;padding-inline:var(--bz-space-3)}
.bz-detail .bz-detail-crumb [aria-current]{font-weight:650;padding-inline:var(--bz-space-3)}
.bz-detail .bz-detail-eyebrow{display:flex;flex-wrap:wrap;align-items:center;gap:var(--bz-space-4);margin-block-start:var(--bz-space-4)}
.bz-detail .bz-detail-group{font-size:.75rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--bz-text-muted)}
.bz-detail .bz-detail-chip{display:inline-flex;align-items:center;gap:var(--bz-space-2);padding:var(--bz-space-1) var(--bz-space-4);border:1px solid transparent;border-radius:var(--bz-radius-pill);background:var(--bz-surface-muted);color:var(--bz-text);font-size:.8125rem;font-weight:650}
.bz-detail .bz-detail-chip-warn{background:var(--bz-warning-tint);color:var(--bz-warning-text)}
.bz-detail .bz-detail-tagline{display:flex;flex-wrap:wrap;align-items:center;gap:var(--bz-space-3);margin-block-start:var(--bz-space-3);color:var(--bz-text-muted)}
.bz-detail .bz-detail-purpose{max-inline-size:72ch;margin-block-start:var(--bz-space-5)}
.bz-detail .bz-detail-purpose p+p{margin-block-start:var(--bz-space-3)}
.bz-detail .bz-detail-facts{display:flex;flex-wrap:wrap;gap:var(--bz-space-3) var(--bz-space-7);margin:var(--bz-space-6) 0 0;padding:0;list-style:none;font-size:.9375rem}
.bz-detail .bz-detail-facts li{display:flex;gap:var(--bz-space-3)}
.bz-detail .bz-detail-facts .bz-detail-fact-k{color:var(--bz-text-muted)}
.bz-detail .bz-detail-facts .bz-detail-fact-v{font-weight:650;font-variant-numeric:tabular-nums}
.bz-detail .bz-detail-note{display:flex;gap:var(--bz-space-3);align-items:flex-start;margin-block-start:var(--bz-space-5);max-inline-size:72ch;font-size:.9375rem}
.bz-detail .bz-detail-note .bz-detail-ic{flex:none;margin-block-start:var(--bz-space-1);color:var(--bz-primary-text)}
.bz-detail .bz-detail-anchors{margin-block-start:var(--bz-space-7);border-block:1px solid var(--bz-border)}
.bz-detail .bz-detail-anchors ul{display:flex;flex-wrap:wrap;gap:var(--bz-space-2) var(--bz-space-4);margin:0;padding:0;list-style:none}
.bz-detail .bz-detail-anchors a{display:inline-flex;align-items:center;min-block-size:44px;padding-inline:var(--bz-space-3);text-decoration:none;font-weight:600}
.bz-detail .bz-detail-anchors a:hover{text-decoration:underline}
.bz-detail section.bz-detail-sec{margin-block-start:var(--bz-space-10)}
.bz-detail .bz-detail-caption{color:var(--bz-text-muted);font-size:.9375rem;margin-block-start:var(--bz-space-3);max-inline-size:72ch}
.bz-detail .bz-detail-presets{display:flex;flex-wrap:wrap;gap:var(--bz-space-4);margin-block-start:var(--bz-space-6)}
.bz-detail .bz-detail-preset{display:inline-flex;align-items:center;gap:var(--bz-space-3);min-block-size:44px;padding-inline:var(--bz-space-6);border:1px solid var(--bz-border-strong);border-radius:var(--bz-radius-pill);background:var(--bz-surface);color:var(--bz-text);font:inherit;font-weight:600;cursor:pointer}
.bz-detail .bz-detail-preset:hover{background:var(--bz-surface-muted)}
.bz-detail .bz-detail-preset[aria-pressed="true"]{background:var(--bz-primary-soft);color:var(--bz-primary-text);font-weight:700;box-shadow:inset 0 0 0 2px var(--bz-primary)}
.bz-detail .bz-detail-preset .bz-detail-sim{font-size:.75rem;font-weight:700;text-transform:uppercase;letter-spacing:.05em}
.bz-detail .bz-detail-preset-note{margin-block-start:var(--bz-space-4);font-size:.9375rem;max-inline-size:72ch}
.bz-detail .bz-detail-toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:var(--bz-space-4);margin-block-start:var(--bz-space-6)}
.bz-detail .bz-detail-toolbar-label{font-size:.8125rem;font-weight:700;color:var(--bz-text-muted)}
.bz-detail .bz-detail-seg{display:inline-flex;flex-wrap:wrap;gap:var(--bz-space-2)}
.bz-detail .bz-detail-seg button{display:inline-flex;align-items:center;gap:var(--bz-space-2);min-block-size:44px;padding-inline:var(--bz-space-5);border:1px solid var(--bz-border-strong);border-radius:var(--bz-radius-pill);background:var(--bz-surface);color:var(--bz-text);font:inherit;font-weight:600;cursor:pointer;font-variant-numeric:tabular-nums}
.bz-detail .bz-detail-seg button:hover{background:var(--bz-surface-muted)}
.bz-detail .bz-detail-seg button[aria-pressed="true"]{background:var(--bz-primary-soft);color:var(--bz-primary-text);font-weight:700;box-shadow:inset 0 0 0 2px var(--bz-primary)}
.bz-detail .bz-detail-btn{display:inline-flex;align-items:center;gap:var(--bz-space-3);min-block-size:44px;padding-inline:var(--bz-space-5);border:1px solid var(--bz-border-strong);border-radius:var(--bz-radius-md);background:var(--bz-surface);color:var(--bz-primary-text);font:inherit;font-weight:650;cursor:pointer;text-decoration:none}
.bz-detail .bz-detail-btn:hover{background:var(--bz-surface-muted)}
.bz-detail .bz-detail-btn-ghost{border-color:transparent;background:transparent}
.bz-detail .bz-detail-readout{margin-inline-start:auto;font-family:var(--bz-font-mono);font-size:.8125rem;color:var(--bz-text-muted);font-variant-numeric:tabular-nums;unicode-bidi:isolate}
.bz-detail .bz-detail-readout.bz-detail-over{color:var(--bz-danger-text);font-weight:700}
.bz-detail .bz-detail-stage-scroll{margin-block-start:var(--bz-space-4);overflow-x:auto;overscroll-behavior-x:contain;border:1px solid var(--bz-border);border-radius:var(--bz-radius-lg);background:var(--bz-surface)}
.bz-detail .bz-detail-stage{padding:var(--bz-space-6);margin-inline:auto}
.bz-detail .bz-detail-stage-box{box-sizing:content-box;transform:translateZ(0);container-name:bz-shell;container-type:inline-size;min-block-size:12rem;border:1px dashed var(--bz-border-strong);border-radius:var(--bz-radius-md);padding:var(--bz-space-5)}
.bz-detail [data-state-live]{transform:translateZ(0);min-block-size:8rem;container-name:bz-shell;container-type:inline-size}
.bz-detail .bz-detail-stage-box>*{max-inline-size:100%}
.bz-detail .bz-detail-host-targets{margin-block-start:var(--bz-space-6);padding-block-start:var(--bz-space-5);border-block-start:1px dashed var(--bz-border-strong);display:grid;gap:var(--bz-space-4)}
.bz-detail .bz-detail-host-targets label{display:grid;gap:var(--bz-space-2);font-weight:650}
.bz-detail .bz-detail-host-targets input{min-block-size:44px;padding-inline:var(--bz-space-4);border:1px solid var(--bz-border-strong);border-radius:var(--bz-radius-md);background:var(--bz-surface);color:var(--bz-text);font:inherit;max-inline-size:100%}
.bz-detail .bz-detail-host-section{padding:var(--bz-space-4);border:1px solid var(--bz-border);border-radius:var(--bz-radius-md);font-weight:650}
.bz-detail .bz-detail-panel{margin-block-start:var(--bz-space-6);padding:var(--bz-space-6);border:1px solid var(--bz-border);border-radius:var(--bz-radius-lg);background:var(--bz-surface)}
.bz-detail .bz-detail-error{margin-block-start:var(--bz-space-6);padding:var(--bz-space-6);border:1px solid var(--bz-danger-text);border-radius:var(--bz-radius-lg);background:var(--bz-danger-tint);color:var(--bz-text)}
.bz-detail .bz-detail-error h2,.bz-detail .bz-detail-error h3{display:flex;align-items:center;gap:var(--bz-space-3)}
.bz-detail .bz-detail-error p{margin-block-start:var(--bz-space-3);max-inline-size:72ch}
.bz-detail .bz-detail-error .bz-detail-btn{margin-block-start:var(--bz-space-5)}
.bz-detail .bz-detail-code{margin-block-start:var(--bz-space-5);border:1px solid var(--bz-border);border-radius:var(--bz-radius-md);background:var(--bz-surface-inset);overflow:hidden}
.bz-detail .bz-detail-code-head{display:flex;align-items:center;justify-content:space-between;gap:var(--bz-space-4);min-block-size:48px;padding-inline:var(--bz-space-6) var(--bz-space-3);border-block-end:1px solid var(--bz-border);background:var(--bz-surface-muted)}
.bz-detail .bz-detail-code pre{margin:0;padding:var(--bz-space-6);overflow:auto;max-block-size:480px;font-family:var(--bz-font-mono);font-size:.875rem;line-height:1.55;color:var(--bz-text);tab-size:2}
.bz-detail .bz-detail-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(280px,100%),1fr));gap:var(--bz-space-6);margin-block-start:var(--bz-space-6)}
.bz-detail .bz-detail-cell{padding:var(--bz-space-6);border:1px solid var(--bz-border);border-radius:var(--bz-radius-md);background:var(--bz-surface);min-inline-size:0}
.bz-detail .bz-detail-cell-head{display:flex;flex-wrap:wrap;align-items:center;gap:var(--bz-space-3);margin-block-end:var(--bz-space-4)}
.bz-detail .bz-detail-cell-meta{color:var(--bz-text-muted);font-size:.8125rem;margin-block-start:var(--bz-space-3);overflow-wrap:anywhere}
/* position:relative: containing block for any absolutely-positioned
   visually-hidden descendants, so they stay inside the overflow-x
   clipping instead of stretching document scrollWidth (BZC-GEO-001). */
.bz-detail .bz-detail-table-wrap{position:relative;margin-block-start:var(--bz-space-4);overflow-x:auto;border:1px solid var(--bz-border);border-radius:var(--bz-radius-md);background:var(--bz-surface)}
.bz-detail table{border-collapse:collapse;inline-size:100%;font-size:.9375rem}
.bz-detail caption{text-align:start;padding:var(--bz-space-4) var(--bz-space-5);font-weight:650}
.bz-detail th,.bz-detail td{text-align:start;vertical-align:top;padding:var(--bz-space-4) var(--bz-space-5);border-block-start:1px solid var(--bz-border)}
.bz-detail thead th{background:var(--bz-surface-muted);border-block-start:0;font-size:.8125rem}
.bz-detail tbody th{font-family:var(--bz-font-mono);font-weight:650;white-space:nowrap}
.bz-detail td.bz-detail-desc{min-inline-size:240px}
.bz-detail .bz-detail-sub{margin-block-start:var(--bz-space-8)}
.bz-detail .bz-detail-empty{color:var(--bz-text-muted);margin-block-start:var(--bz-space-3)}
.bz-detail .bz-detail-swatch{display:inline-block;inline-size:16px;block-size:16px;border:1px solid var(--bz-border-strong);border-radius:4px;vertical-align:-3px;margin-inline-end:var(--bz-space-3)}
.bz-detail .bz-detail-pairs{display:grid;gap:var(--bz-space-6);margin-block-start:var(--bz-space-6)}
.bz-detail .bz-detail-pair{display:grid;gap:var(--bz-space-6)}
.bz-detail .bz-detail-do,.bz-detail .bz-detail-dont{padding:var(--bz-space-6);border:1px solid var(--bz-border);border-radius:var(--bz-radius-md);background:var(--bz-surface)}
.bz-detail .bz-detail-do{border-inline-start:3px solid var(--bz-success)}
.bz-detail .bz-detail-dont{border-inline-start:3px solid var(--bz-danger)}
.bz-detail .bz-detail-do h3,.bz-detail .bz-detail-dont h3{display:flex;align-items:center;gap:var(--bz-space-3);margin:0 0 var(--bz-space-3);font-size:1rem}
.bz-detail .bz-detail-do h3{color:var(--bz-success-text)}
.bz-detail .bz-detail-dont h3{color:var(--bz-danger-text)}
.bz-detail .bz-detail-rule{font-weight:650}
.bz-detail .bz-detail-list{margin:var(--bz-space-5) 0 0;padding:0;list-style:none;display:grid;gap:var(--bz-space-4)}
.bz-detail .bz-detail-list li{display:flex;gap:var(--bz-space-3);align-items:flex-start;max-inline-size:78ch}
.bz-detail .bz-detail-list .bz-detail-ic{flex:none;margin-block-start:var(--bz-space-1);color:var(--bz-primary-text)}
.bz-detail .bz-detail-dl{display:grid;gap:var(--bz-space-5);margin:var(--bz-space-5) 0 0}
.bz-detail .bz-detail-dl dt{font-weight:700}
.bz-detail .bz-detail-dl dd{margin:var(--bz-space-1) 0 0;max-inline-size:78ch}
.bz-detail .bz-detail-related{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(280px,100%),1fr));gap:var(--bz-space-6);margin-block-start:var(--bz-space-6)}
.bz-detail .bz-detail-card{position:relative;padding:var(--bz-space-6);border:1px solid var(--bz-border);border-radius:var(--bz-radius-md);background:var(--bz-surface)}
.bz-detail .bz-detail-card h3 a{color:var(--bz-text);text-decoration:none}
.bz-detail .bz-detail-card h3 a::after{content:"";position:absolute;inset:0;border-radius:inherit}
.bz-detail .bz-detail-card:has(a:hover) h3 a{text-decoration:underline}
.bz-detail .bz-detail-card-meta{color:var(--bz-text-muted);font-size:.875rem;margin-block-start:var(--bz-space-3)}
.bz-detail .bz-detail-prevnext{display:grid;gap:var(--bz-space-6);margin-block-start:var(--bz-space-10)}
.bz-detail .bz-detail-pn{display:flex;align-items:center;gap:var(--bz-space-4);min-block-size:44px;padding:var(--bz-space-5) var(--bz-space-6);border:1px solid var(--bz-border);border-radius:var(--bz-radius-md);background:var(--bz-surface);color:var(--bz-text);text-decoration:none}
.bz-detail .bz-detail-pn-next{justify-content:flex-end;text-align:end}
.bz-detail .bz-detail-pn .bz-detail-pn-label{display:block;font-size:.75rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--bz-text-muted)}
.bz-detail .bz-detail-pn .bz-detail-pn-name{display:block;font-weight:700;font-size:1.0625rem}
.bz-detail .bz-detail-pn-disabled{background:var(--bz-surface-muted);color:var(--bz-text-muted)}
.bz-detail .bz-detail-skeleton{block-size:1rem;border-radius:var(--bz-radius-sm);background:var(--bz-surface-inset);margin-block-end:var(--bz-space-4)}
.bz-detail .bz-detail-skeleton-stage{block-size:10rem}
@container bz-shell (min-width:560px){
.bz-detail .bz-detail-prevnext{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
}
@container bz-shell (min-width:768px){
.bz-detail .bz-detail-pair{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
.bz-detail .bz-detail-stage{padding:var(--bz-space-7)}
}
.bz-detail .bz-detail-controls-col{margin-block-start:var(--bz-space-8);min-inline-size:0}
.bz-detail .bz-detail-stage-col{min-inline-size:0}
@container bz-shell (min-width:900px){
.bz-detail .bz-detail-play-grid{display:grid;grid-template-columns:minmax(480px,1fr) 320px;gap:var(--bz-space-8);align-items:start}
.bz-detail .bz-detail-controls-col{margin-block-start:0}
.bz-detail .bz-detail-stage-col[data-sticky]{position:sticky;inset-block-start:calc(var(--bz-header-h,65px) + var(--bz-space-6))}
}
@container bz-shell (min-width:1024px){
.bz-detail .bz-detail-layout{display:grid;grid-template-columns:minmax(0,1fr) 200px;gap:var(--bz-space-8);align-items:start}
.bz-detail .bz-detail-layout-main{grid-column:1;grid-row:1;min-inline-size:0}
.bz-detail .bz-detail-layout .bz-detail-anchors{grid-column:2;grid-row:1;position:sticky;inset-block-start:calc(var(--bz-header-h,65px) + var(--bz-space-6));border-block:0}
.bz-detail .bz-detail-layout .bz-detail-anchors ul{flex-direction:column;gap:var(--bz-space-2)}
}
@media(prefers-reduced-motion:reduce){.bz-detail *{transition-duration:var(--bz-duration-0)!important;animation:none!important}}
:root[data-bz-motion="reduce"] .bz-detail *{transition-duration:var(--bz-duration-0)!important;animation:none!important}
@media(forced-colors:active){
.bz-detail .bz-detail-stage-scroll,.bz-detail .bz-detail-panel,.bz-detail .bz-detail-cell,.bz-detail .bz-detail-card,.bz-detail .bz-detail-pn,.bz-detail .bz-detail-do,.bz-detail .bz-detail-dont,.bz-detail .bz-detail-table-wrap,.bz-detail .bz-detail-code{background:Canvas;color:CanvasText;border-color:CanvasText}
.bz-detail .bz-detail-stage-box{border-color:CanvasText}
.bz-detail .bz-detail-preset[aria-pressed="true"],.bz-detail .bz-detail-seg button[aria-pressed="true"]{background:Highlight;color:HighlightText;box-shadow:none;border-color:Highlight}
.bz-detail .bz-detail-chip{background:Canvas;color:CanvasText;border:1px solid CanvasText}
.bz-detail a{color:LinkText}
.bz-detail thead th{background:Canvas;color:CanvasText}
.bz-detail :focus-visible{outline:3px solid Highlight;box-shadow:none}
}
`;

const esc = (v) => String(v ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
/* English only: manifest Bangla is unreviewed draft and never renders
   (audit law). A reviewed-Bangla field would arrive as bnReview. */
const en = (v) => {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'object') return typeof v.en === 'string' ? v.en : '';
  return String(v);
};
const arr = (v) => (Array.isArray(v) ? v : []);
const titleCaseSlug = (slug) => slug.split('-').filter(Boolean)
  .map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
const STAGE_WIDTHS = { compact: 320, phone: 390, tablet: 768, full: null };
const SECTIONS = [
  ['playground', 'Playground'], ['code', 'Code'], ['states', 'States'],
  ['api', 'API reference'], ['guidance', 'Guidance'],
  ['accessibility', 'Accessibility'], ['related', 'Related components'],
];
const STAMP_ATTRS = new Set(['theme', 'lang', 'locale', 'numerals', 'dir', 'motion']);

function slugFrom(ctx) {
  const raw = ctx?.params?.slug || ctx?.route?.slug
    || (location.hash.split('?')[0].split('/').filter(Boolean)[1] || '');
  const slug = String(raw).toLowerCase();
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ? slug : '';
}
function queryFrom(ctx) {
  if (ctx?.query && typeof ctx.query === 'object' && !Array.isArray(ctx.query)) {
    return new URLSearchParams(Object.entries(ctx.query)
      .filter(([, v]) => v != null).map(([k, v]) => [k, String(v)]));
  }
  return new URLSearchParams(location.hash.split('?')[1] || '');
}
/* Replace-write one query key, preserving every other key (global
   preference keys included) and the shell history entry. Preset,
   stage and section browsing is not navigation. */
function writeQuery(key, value) {
  const [route, qs] = location.hash.split('?');
  const params = new URLSearchParams(qs || '');
  if (value == null || value === '') params.delete(key);
  else params.set(key, value);
  const s = params.toString();
  history.replaceState(history.state, '', `${route}${s ? `?${s}` : ''}`);
}
const clone = (v) => (v == null ? v : JSON.parse(JSON.stringify(v)));

export async function mount(root, ctx = {}) {
  if (!root) return () => {};
  const slug = slugFrom(ctx);
  const query = queryFrom(ctx);
  const langBn = String(ctx.lang || document.documentElement.lang || 'en')
    .toLowerCase().startsWith('bn');
  let alive = true;
  const cleanups = [];
  const onCleanup = (fn) => { if (typeof fn === 'function') cleanups.push(fn); };
  const stillHere = () => alive
    && location.hash.split('?')[0].replace(/\/$/, '') === `#/components/${slug}`;

  const page = document.createElement('div');
  page.className = 'bz-detail';
  page.lang = 'en';
  root.replaceChildren(page);
  const announce = (msg) => {
    if (typeof ctx.announce === 'function') { ctx.announce(msg); return; }
    const live = page.querySelector('[data-live]');
    if (live) { live.textContent = ''; requestAnimationFrame(() => { live.textContent = msg; }); }
  };
  const num = (n) => {
    try { return ctx.prefs?.formatNumber ? ctx.prefs.formatNumber(n, 'prose') : String(n); }
    catch { return String(n); }
  };

  /* Registry rows come from the shell; import only as a fallback so
     related/prev-next/group facts are generated, never typed. */
  let components = arr(ctx.components || ctx.registry?.COMPONENTS);
  let groups = arr(ctx.registry?.GROUPS);
  let ensureComponent = typeof ctx.ensureComponent === 'function' ? ctx.ensureComponent : null;
  if (!components.length || !ensureComponent) {
    try {
      const reg = await import('../registry.js');
      if (!components.length) components = arr(reg.COMPONENTS);
      if (!groups.length) groups = arr(reg.GROUPS);
      ensureComponent = ensureComponent || reg.ensureComponent;
    } catch { /* registry facts degrade to manifest-only below */ }
  }
  if (!stillHere()) return () => {};
  const row = components.find((c) => c.slug === slug) || null;
  const groupName = (groupSlug) => {
    const g = groups.find((x) => x.slug === groupSlug);
    return g ? en(g.name) : titleCaseSlug(String(groupSlug || 'components'));
  };

  page.innerHTML = `<style>${CSS}</style>
    <p class="bz-detail-vh" role="status" aria-live="polite" data-live></p>
    <section aria-busy="true"><h1 tabindex="-1">${esc(row ? en(row.name) : titleCaseSlug(slug || 'component'))}</h1>
    <div aria-hidden="true"><div class="bz-detail-skeleton"></div>
    <div class="bz-detail-skeleton bz-detail-skeleton-stage"></div></div>
    <p class="bz-detail-caption">Loading component documentation.</p></section>`;

  /* ---- manifest -------------------------------------------------- */
  let manifest = null;
  if (slug) {
    try {
      const url = new URL(`../../manifest/components/${slug}.json`, import.meta.url);
      const res = await fetch(url, { credentials: 'same-origin', headers: { accept: 'application/json' } });
      if (res.ok) manifest = await res.json();
    } catch { /* dispatch below renders the honest failure state */ }
  }
  if (!stillHere()) return () => {};

  const copyText = async (text, okMsg, failEl) => {
    try {
      await navigator.clipboard.writeText(text);
      announce(okMsg);
      return true;
    } catch {
      if (failEl) {
        const range = document.createRange();
        range.selectNodeContents(failEl);
        const sel = getSelection();
        sel.removeAllRanges(); sel.addRange(range);
      }
      announce('Copy failed. Select the text and copy it manually.');
      return false;
    }
  };
  const wireCopy = (btn, getText, okMsg, failEl) => {
    if (!btn) return;
    const label = btn.querySelector('[data-copy-label]');
    const original = label?.textContent;
    let timer = 0;
    btn.addEventListener('click', async () => {
      const ok = await copyText(getText(), okMsg, failEl);
      if (label) label.textContent = ok ? 'Copied' : 'Copy failed';
      clearTimeout(timer);
      timer = setTimeout(() => { if (label) label.textContent = original; }, 2000);
    });
    onCleanup(() => clearTimeout(timer));
  };

  const breadcrumbHTML = (name, groupSlug) => `
    <nav class="bz-detail-crumb" aria-label="Breadcrumb" data-crumb>
      <a href="#/components">Components</a>${icon('chevron-right', 16)}
      ${groupSlug ? `<a href="#/components?group=${esc(encodeURIComponent(groupSlug))}">${esc(groupName(groupSlug))}</a>${icon('chevron-right', 16)}` : ''}
      <span aria-current="page">${esc(name)}</span>
    </nav>`;
  /* Dogfood bz-breadcrumb-trail where it is registered; the plain
     nav above is the immediate, accessible form and the fallback. */
  const upgradeBreadcrumb = async (name, groupSlug) => {
    if (!ensureComponent || slug === 'breadcrumb-trail') return;
    try {
      await ensureComponent('breadcrumb-trail');
      if (!stillHere()) return;
      const host = page.querySelector('[data-crumb]');
      if (!host || !customElements.get('bz-breadcrumb-trail')) return;
      const el = document.createElement('bz-breadcrumb-trail');
      el.setAttribute('aria-label', 'Breadcrumb');
      el.setAttribute('items', JSON.stringify([
        { id: 'components', label: 'Components', href: '#/components' },
        ...(groupSlug ? [{ id: groupSlug, label: groupName(groupSlug), href: `#/components?group=${groupSlug}` }] : []),
        { id: slug, label: name, current: true },
      ]));
      host.replaceWith(el);
    } catch { /* plain breadcrumb stands */ }
  };

  const headerHTML = (m, mode) => {
    const name = en(m?.name) || (row ? en(row.name) : titleCaseSlug(slug));
    const tag = m?.tag || row?.tag || `bz-${slug}`;
    const groupSlug = m?.group || row?.group || '';
    const status = mode === 'spec' ? 'Proposed' : en(m?.status) || 'shipped';
    const facts = [];
    if (m) {
      if (m.file && mode === 'shipped') facts.push(['File', `<code>${esc(m.file)}</code>`]);
      facts.push(['Attributes', esc(num(arr(m.attributes).length))]);
      facts.push(['Properties', esc(num(arr(m.properties).length))]);
      facts.push(['Events', esc(num(arr(m.events).length))]);
      facts.push(['Slots', esc(num(arr(m.slots).length))]);
      facts.push(['States', esc(num(arr(m.states).length))]);
      facts.push(['Presets', esc(num(arr(m.presets).length))]);
      facts.push(['Form-associated', m.formAssociated ? 'Yes' : 'No']);
      if (m.sizeTier) facts.push(['Size tier', esc(String(m.sizeTier).toUpperCase())]);
      if (m.since) facts.push(['Since', esc(m.since)]);
    }
    return `
    ${breadcrumbHTML(name, groupSlug)}
    <div class="bz-detail-eyebrow">
      ${groupSlug ? `<span class="bz-detail-group">${esc(groupName(groupSlug))}</span>` : ''}
      <span class="bz-detail-chip${mode === 'shipped' ? '' : ' bz-detail-chip-warn'}">${esc(status === 'shipped' ? 'Shipped' : status)}</span>
      ${m?.sizeTier ? `<span class="bz-detail-chip">Size tier ${esc(String(m.sizeTier).toUpperCase())}</span>` : ''}
    </div>
    <h1 tabindex="-1">${esc(name)}</h1>
    <div class="bz-detail-tagline"><code dir="ltr">${esc(tag)}</code>
      <button type="button" class="bz-detail-btn bz-detail-btn-ghost" data-copy-tag
        aria-label="Copy tag name ${esc(tag)}">${icon('copy', 16)}<span data-copy-label>Copy tag</span></button>
    </div>
    ${m?.purpose ? `<div class="bz-detail-purpose">
      ${en(m.purpose.summary) ? `<p>${esc(en(m.purpose.summary))}</p>` : ''}
      ${en(m.purpose.body) ? `<p>${esc(en(m.purpose.body))}</p>` : ''}</div>` : ''}
    ${en(m?.statusNote) ? `<p class="bz-detail-note">${icon('info-circle')}<span>${esc(en(m.statusNote))}</span></p>` : ''}
    ${facts.length ? `<ul class="bz-detail-facts">${facts.map(([k, v]) =>
      `<li><span class="bz-detail-fact-k">${esc(k)}</span><span class="bz-detail-fact-v">${v}</span></li>`).join('')}</ul>` : ''}
    ${langBn ? `<p class="bz-detail-note" lang="en">${icon('info-circle')}<span>Documentation text is shown in English. The Bangla translation is not yet reviewed, so it is not shown.</span></p>` : ''}`;
  };

  const sectionOpen = (id, title, caption = '') => `
    <section class="bz-detail-sec" id="section-${id}" data-section="${id}" aria-labelledby="bz-detail-h-${id}">
      <h2 id="bz-detail-h-${id}" tabindex="-1">${esc(title)}</h2>
      ${caption ? `<p class="bz-detail-caption">${esc(caption)}</p>` : ''}`;

  const guidanceHTML = (m) => {
    const pairs = arr(m.guidance);
    const honesty = arr(m.honesty);
    let html = sectionOpen('guidance', 'Guidance');
    if (!pairs.length) {
      html += `<p class="bz-detail-empty">No known misuse pattern is recorded for this component yet.</p>`;
    } else {
      html += `<div class="bz-detail-pairs">${pairs.map((g) => `
        <div class="bz-detail-pair">
          <div class="bz-detail-do"><h3>${icon('check-disc')}Do</h3>
            <p class="bz-detail-rule">${esc(en(g.rule))}</p>
            ${g.doScenarioId ? `<p class="bz-detail-cell-meta">Scenario <code>${esc(g.doScenarioId)}</code></p>` : ''}
          </div>
          <div class="bz-detail-dont"><h3>${icon('error-cross')}Don&rsquo;t</h3>
            <p>${esc(en(g.consequence))}</p>
            ${g.dontScenarioId ? `<p class="bz-detail-cell-meta">Misuse example scenario <code>${esc(g.dontScenarioId)}</code></p>` : ''}
          </div>
        </div>`).join('')}</div>
        <p class="bz-detail-caption">Do and don&rsquo;t fixtures are named by scenario. Fixture data is not in this build yet, so no live misuse rendering is shown in place of the rule.</p>`;
    }
    if (honesty.length) {
      html += `<h3 class="bz-detail-sub">Honesty notes</h3>
        <ul class="bz-detail-list">${honesty.map((h) => `
          <li>${icon('shield-check')}<span>${esc(en(h.claim))}
          ${arr(h.gate).length ? `<span class="bz-detail-cell-meta">Gated on ${arr(h.gate).map((g) => `<code>${esc(g)}</code>`).join(', ')}</span>` : ''}
          </span></li>`).join('')}</ul>`;
    }
    return `${html}</section>`;
  };

  const accessibilityHTML = (m) => {
    const notes = arr(m.accessibility);
    const limits = arr(m.knownLimits);
    let html = sectionOpen('accessibility', 'Accessibility');
    if (notes.length) {
      html += `<dl class="bz-detail-dl">${notes.map((n) => `
        <div><dt>${esc(titleCaseSlug(String(n.area || 'note')))}</dt>
        <dd>${esc(en(n.note))}</dd></div>`).join('')}</dl>`;
    } else {
      html += `<p class="bz-detail-empty">No accessibility notes are recorded for this component yet.</p>`;
    }
    html += `<h3 class="bz-detail-sub">Known limits</h3>`;
    if (limits.length) {
      html += `<dl class="bz-detail-dl">${limits.map((l) => `
        <div><dt>${esc(en(l.limit))}</dt>
        ${en(l.workaround) ? `<dd>${esc(en(l.workaround))}</dd>` : ''}</div>`).join('')}</dl>`;
    } else {
      html += `<p class="bz-detail-empty">No known accessibility limits are recorded. This records what is known; it does not claim the list is complete.</p>`;
    }
    return `${html}</section>`;
  };

  const defaultText = (d) => {
    if (!d || d.kind === 'none' || d.value == null) return 'None — absent renders empty';
    const v = typeof d.value === 'object' ? JSON.stringify(d.value) : String(d.value);
    return `${v} (${d.kind})`;
  };
  const tableHTML = (label, heads, rows, emptyText) => {
    if (!rows.length) return `<p class="bz-detail-empty">${esc(emptyText)}</p>`;
    return `<div class="bz-detail-table-wrap" role="region" tabindex="0" aria-label="${esc(label)}">
      <table><caption>${esc(label)}</caption>
      <thead><tr>${heads.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${rows.join('')}</tbody></table></div>`;
  };
  const apiHTML = (m, planned) => {
    const tag = m.tag || `bz-${slug}`;
    let html = sectionOpen('api', 'API reference',
      planned ? 'Planned API from the specification. This component is not shipped, so nothing here can be imported yet.'
        : 'Generated from the same manifest the validator checks the component file against.');
    html += `<h3 class="bz-detail-sub">Attributes</h3>` + tableHTML(`${tag} attributes`,
      ['Attribute', 'Type', 'Required', 'Default', 'Description'],
      arr(m.attributes).map((a) => `<tr><th scope="row">${esc(a.name)}</th>
        <td>${esc(a.type)}${arr(a.enumValues).length ? `<br><code>${arr(a.enumValues).map(esc).join(', ')}</code>` : ''}</td>
        <td>${a.required ? 'Required' : 'Optional'}</td>
        <td><code>${esc(defaultText(a.default))}</code></td>
        <td class="bz-detail-desc">${esc(en(a.description))}
        ${a.invalidBehaviour ? `<br>Invalid value: <code>${esc(a.invalidBehaviour)}</code>` : ''}</td></tr>`),
      'This component declares no attributes in its manifest.');
    const propRows = arr(m.properties).map((p) => `<tr><th scope="row">${esc(p.name)}</th>
        <td>${esc(p.type)}${arr(p.enumValues).length ? `<br><code>${arr(p.enumValues).map(esc).join(', ')}</code>` : ''}</td>
        <td>${p.access === 'read-only' ? 'Read-only' : 'Read/write'}</td>
        <td class="bz-detail-desc">${esc(en(p.description))}
        ${p.attribute ? `<br>Reflects attribute <code>${esc(p.attribute)}</code>` : ''}</td></tr>`)
      .concat(arr(m.methods).map((p) => `<tr><th scope="row">${esc(p.name)}</th>
        <td>Method<br><code>${esc(p.signature || `${p.name}()`)}</code></td>
        <td>${esc(p.returns || 'void')}</td>
        <td class="bz-detail-desc">${esc(en(p.description))}</td></tr>`));
    html += `<h3 class="bz-detail-sub">Properties and methods</h3>` + tableHTML(
      `${tag} properties and methods`, ['Property', 'Type', 'Access', 'Description'], propRows,
      'This component declares no properties or methods.');
    html += `<h3 class="bz-detail-sub">Events</h3>
      <p class="bz-detail-caption">All events bubble and are composed unless a row states otherwise. Detail keys are listed in payload order; class-d keys are redacted in the event log.</p>`
      + tableHTML(`${tag} events`, ['Event', 'Cancelable', 'Detail', 'Description'],
        arr(m.events).map((e) => `<tr><th scope="row">${esc(e.name)}</th>
          <td>${e.cancelable ? 'Yes' : 'No'}${e.bubbles === false ? '<br>Does not bubble' : ''}${e.composed === false ? '<br>Not composed' : ''}</td>
          <td>${arr(e.detail).length ? arr(e.detail).map((k) =>
            `<code>${esc(k.key)}</code> ${esc(k.type)}${k.sensitivity && k.sensitivity !== 'public' ? ` (${esc(k.sensitivity)}, redacted in log)` : ''}`).join('<br>') : 'No detail'}</td>
          <td class="bz-detail-desc">${esc(en(e.description))}
          ${en(e.vetoMeaning) ? `<br>Veto: ${esc(en(e.vetoMeaning))}` : ''}</td></tr>`),
        'This component emits no events.');
    html += `<h3 class="bz-detail-sub">Slots</h3>` + tableHTML(`${tag} slots`,
      ['Slot', 'Required', 'Fallback', 'Description'],
      arr(m.slots).map((s) => `<tr><th scope="row">${esc(s.name)}</th>
        <td>${s.required ? 'Required' : 'Optional'}</td>
        <td class="bz-detail-desc">${esc(en(s.fallbackDescription) || s.fallback || 'Nothing')}</td>
        <td class="bz-detail-desc">${esc(en(s.description))}
        ${en(s.keyboardNote) ? `<br>${esc(en(s.keyboardNote))}` : ''}</td></tr>`),
      'This component has no slots; all content comes from attributes and properties.');
    html += `<h3 class="bz-detail-sub">Tokens</h3>
      <p class="bz-detail-caption">Values live in the colour foundations; override the token, not the component.</p>`
      + tableHTML(`${tag} tokens`, ['Token', 'Role in this component'],
        arr(m.tokens).map((t) => `<tr><th scope="row">${/^--bz-[a-z0-9-]+$/.test(t.name) ? `<span class="bz-detail-swatch" style="background:var(${esc(t.name)})" aria-hidden="true"></span>` : ''}${esc(t.name)}</th>
          <td class="bz-detail-desc">${esc(en(t.role) || 'Semantic token')}</td></tr>`),
        'This component consumes no design tokens.');
    return `${html}</section>`;
  };

  const relatedHTML = (m) => {
    const related = arr(m?.related).slice(0, 6);
    let html = sectionOpen('related', 'Related components');
    if (!related.length) {
      return `${html}<p class="bz-detail-empty">No related components are recorded for this component.</p></section>`;
    }
    html += `<div class="bz-detail-related">${related.map((tag) => {
      const rel = components.find((c) => c.tag === tag);
      if (!rel) {
        return `<article class="bz-detail-card">
          <span class="bz-detail-group">Proposed</span>
          <h3><a href="#/components?status=proposed"><code>${esc(tag)}</code></a></h3>
          <p class="bz-detail-card-meta">Not shipped yet, so it has no detail page or live preview.</p>
        </article>`;
      }
      return `<article class="bz-detail-card">
        <span class="bz-detail-group">${esc(groupName(rel.group))}</span>
        <h3><a href="#/components/${esc(rel.slug)}">${esc(en(rel.name))}</a></h3>
        <p class="bz-detail-card-meta"><code>${esc(rel.tag)}</code></p>
      </article>`;
    }).join('')}</div>`;
    return `${html}</section>`;
  };

  const prevNextHTML = () => {
    const i = components.findIndex((c) => c.slug === slug);
    if (i < 0) return '';
    const cell = (c, label, next) => c
      ? `<a class="bz-detail-pn${next ? ' bz-detail-pn-next' : ''}" href="#/components/${esc(c.slug)}">
          ${next ? '' : icon('arrow-left', 20)}
          <span><span class="bz-detail-pn-label">${label}</span>
          <span class="bz-detail-pn-name">${esc(en(c.name))}</span>
          <code>${esc(c.tag)}</code></span>
          ${next ? icon('arrow-right', 20) : ''}</a>`
      : `<span class="bz-detail-pn bz-detail-pn-disabled${next ? ' bz-detail-pn-next' : ''}">
          <span><span class="bz-detail-pn-label">${label}</span>
          <span class="bz-detail-pn-name">${next ? 'End of list' : 'Start of list'}</span></span></span>`;
    return `<nav class="bz-detail-prevnext" aria-label="Previous and next component">
      ${cell(components[i - 1], 'Previous component', false)}
      ${cell(components[i + 1], 'Next component', true)}</nav>`;
  };

  const anchorsHTML = (ids) => `
    <nav class="bz-detail-anchors" aria-label="On this page"><ul>
      ${SECTIONS.filter(([id]) => ids.includes(id)).map(([id, label]) =>
        `<li><a href="#/components/${esc(slug)}?section=${id}" data-anchor="${id}">${esc(label)}</a></li>`).join('')}
    </ul></nav>`;
  const wireAnchors = () => {
    page.querySelectorAll('[data-anchor]').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const id = a.dataset.anchor;
        writeQuery('section', id);
        const heading = page.querySelector(`#bz-detail-h-${globalThis.CSS.escape(id)}`);
        const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
          || document.documentElement.dataset.bzMotion === 'reduce';
        heading?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        heading?.focus({ preventScroll: true });
      });
    });
  };

  /* ---- shipped detail -------------------------------------------- */
  const renderShipped = async (m) => {
    const presets = arr(m.presets);
    const defaultPreset = presets.find((p) => p.isDefault) || presets[0] || null;
    const examplePreset = presets.find((p) => p.id === m.example?.presetId) || defaultPreset;
    const assignmentFor = (preset) => {
      if (!preset) return null;
      /* A preset fixture is attributes + properties + slots, plus
         optional declared method calls (preset.calls: [{method, args}])
         for components whose content only exists after a host calls a
         method, e.g. bz-toast-stack push(). The calls carry fictional
         demo data from the manifest and run once, after mount. */
      if (Array.isArray(preset.attributes) || Array.isArray(preset.properties)
        || Array.isArray(preset.calls)) {
        return {
          attributes: arr(preset.attributes), properties: arr(preset.properties),
          slots: arr(preset.slots), calls: arr(preset.calls),
        };
      }
      if (m.example && preset.id === m.example.presetId) {
        return {
          attributes: arr(m.example.attributes), properties: arr(m.example.properties),
          slots: arr(m.example.slots), calls: arr(m.example.calls),
        };
      }
      return null;
    };
    const requestedPreset = query.get('preset');
    let selectedPreset = presets.find((p) => p.id === requestedPreset) || defaultPreset;
    const unknownPreset = requestedPreset && !presets.some((p) => p.id === requestedPreset)
      ? requestedPreset : null;

    const stageInit = (() => {
      const q = query.get('stage');
      if (q && q in STAGE_WIDTHS) return { slug: q, width: STAGE_WIDTHS[q] };
      if (q === 'desktop') return { slug: 'desktop', width: 1024 };
      const stage = m.preview?.stage || {};
      if (stage.fullBleed || !stage.defaultWidthPx) return { slug: 'full', width: null };
      return { slug: null, width: stage.defaultWidthPx };
    })();
    let stageSlug = stageInit.slug;
    let stageWidth = stageInit.width;

    const presetNoteHTML = () => {
      const notes = [];
      if (unknownPreset) notes.push(`The requested preset <code>${esc(unknownPreset)}</code> was not found, so the default preset is shown.`);
      if (selectedPreset?.simulated) {
        const sim = selectedPreset.simulated;
        notes.push(esc(en(sim.caption) || 'Simulated host response.')
          + (sim.timingMs ? ` Timing: ${esc(sim.timingMs)} ms.` : '')
          + (sim.canFail ? ' It can fail.' : ''));
      }
      if (assignmentFor(selectedPreset)?.attributes?.some((a) => a.name === 'ends-at')
        || assignmentFor(examplePreset)?.attributes?.some((a) => a.name === 'ends-at')) {
        notes.push(esc(DISCLOSURE.demoClock)
          + ' The simulated deadline is 24 December 2026, 17:40 Asia/Dhaka.');
      }
      if (selectedPreset && !assignmentFor(selectedPreset)) {
        notes.push(`Fixture data for the <strong>${esc(en(selectedPreset.label))}</strong> preset is not in this build yet. The stage shows the manifest example (<code>${esc(m.example?.presetId || '')}</code>) instead; it is not the ${esc(en(selectedPreset.label))} state.`);
      }
      return notes.map((n) => `<p class="bz-detail-preset-note">${n}</p>`).join('');
    };

    page.innerHTML = `<style>${CSS}</style>
      <p class="bz-detail-vh" role="status" aria-live="polite" data-live></p>
      ${headerHTML(m, 'shipped')}
      <div class="bz-detail-layout">
      ${anchorsHTML(SECTIONS.map(([id]) => id))}
      <div class="bz-detail-layout-main">
      ${sectionOpen('playground', 'Playground', 'Live component. Demo data is fictional.')}
        <div class="bz-detail-presets" role="group" aria-label="State presets">
          ${presets.map((p) => `<button type="button" class="bz-detail-preset" data-preset="${esc(p.id)}"
            aria-pressed="${p === selectedPreset}">${p === selectedPreset ? icon('check', 16) : ''}<span>${esc(en(p.label))}</span>${p.simulated ? '<span class="bz-detail-sim">Simulated</span>' : ''}</button>`).join('')}
        </div>
        <div data-preset-notes>${presetNoteHTML()}</div>
        <p class="bz-detail-preset-note" data-modified hidden></p>
        <div class="bz-detail-play-grid">
          <div class="bz-detail-stage-col"${m.preview?.stage?.fullBleed ? '' : ' data-sticky'}>
            <div class="bz-detail-toolbar">
              <span class="bz-detail-toolbar-label" id="bz-detail-stage-label">Stage width</span>
              <span class="bz-detail-seg" role="group" aria-labelledby="bz-detail-stage-label">
                ${Object.entries(STAGE_WIDTHS).map(([s, w]) => `<button type="button" data-stage="${s}"
                  aria-pressed="${stageSlug === s}" aria-label="Stage width ${w ? `${w} pixels` : 'full width'}">${w ? `${w}px` : 'Full'}</button>`).join('')}
              </span>
              <button type="button" class="bz-detail-btn" data-toolbar-reset>${icon('refresh', 16)}Reset</button>
              <span class="bz-detail-readout" dir="ltr" data-readout></span>
            </div>
            <div class="bz-detail-stage-scroll" data-stage-scroll>
              <div class="bz-detail-stage" data-stage>
                <div class="bz-detail-stage-box" data-stage-box>
                  <p class="bz-detail-caption" data-stage-loading>Loading the live component.</p>
                </div>
              </div>
            </div>
            <p class="bz-detail-caption">The stage container is set to a real inline size and the component is never scaled. When the stage is wider than the screen it scrolls inside its frame. Viewport-fixed components are contained in the stage frame; overlay components open over the page only when you activate their preview trigger.</p>
            <p class="bz-detail-caption" data-slot-note hidden></p>
          </div>
          <div class="bz-detail-controls-col" data-controls></div>
        </div>
      </section>
      ${sectionOpen('states', 'States', 'States from the component specification. Only the example state carries fixture data in this build; other cells state that plainly instead of rendering a substitute. Demo data is fictional.')}
        <div class="bz-detail-grid">
          ${arr(m.states).map((s) => {
            const live = examplePreset && s.scenarioId === examplePreset.scenarioId && assignmentFor(examplePreset);
            return `<article class="bz-detail-cell">
              <div class="bz-detail-cell-head"><h3>${esc(en(s.label))}</h3>
              <span class="bz-detail-chip">${esc(s.kind || 'state')}</span></div>
              ${live ? '<div data-state-live></div>'
                : `<p class="bz-detail-caption">Fixture data for this state is not in this build yet, so no live rendering is shown in its place.</p>`}
              <p class="bz-detail-cell-meta">Scenario <code>${esc(s.scenarioId || '')}</code></p>
              ${s.presetId ? `<p class="bz-detail-cell-meta"><button type="button" class="bz-detail-btn bz-detail-btn-ghost" data-open-preset="${esc(s.presetId)}">Open preset <code>${esc(s.presetId)}</code></button></p>` : ''}
            </article>`;
          }).join('')}
        </div>
      </section>
      ${guidanceHTML(m)}
      ${accessibilityHTML(m)}
      ${relatedHTML(m)}
      ${prevNextHTML()}
      </div></div>`;

    wireAnchors();
    upgradeBreadcrumb(en(m.name), m.group);
    wireCopy(page.querySelector('[data-copy-tag]'), () => m.tag || `bz-${slug}`, 'Tag copied.');

    const stageEl = page.querySelector('[data-stage]');
    const stageBox = page.querySelector('[data-stage-box]');
    const stageScroll = page.querySelector('[data-stage-scroll]');
    const readout = page.querySelector('[data-readout]');
    const controlsRoot = page.querySelector('[data-controls]');
    const modifiedNote = page.querySelector('[data-modified]');
    let element = null;
    let controlsCleanup = null;
    let controlsModule = undefined;
    let observer = null;
    let baseline = null;
    let mutationTimer = 0;

    const applyStageWidth = () => {
      /* The dashed box content box is the container the component
         sees, so its inline size is exactly the chosen width. */
      stageBox.style.inlineSize = stageWidth ? `${stageWidth}px` : 'auto';
      stageEl.style.inlineSize = stageWidth ? 'max-content' : '100%';
      page.querySelectorAll('[data-stage]').forEach((b) => {
        const on = b.dataset.stage === stageSlug;
        b.setAttribute('aria-pressed', String(on));
        const check = b.querySelector('.bz-detail-ic');
        if (on && !check) b.insertAdjacentHTML('afterbegin', icon('check', 16));
        if (!on && check) check.remove();
      });
      updateReadout();
    };
    const updateReadout = () => {
      if (!stageBox.isConnected) return;
      const cs = getComputedStyle(stageBox);
      const inner = Math.round(stageBox.clientWidth
        - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight));
      const over = stageBox.scrollWidth > stageBox.clientWidth + 1;
      const scrolls = stageScroll.scrollWidth > stageScroll.clientWidth + 1;
      readout.textContent = `Stage ${inner}px`
        + (scrolls ? `, frame ${stageScroll.clientWidth}px, scrolls` : '')
        + (over ? ', overflowing' : '');
      readout.classList.toggle('bz-detail-over', over);
    };
    const ro = new ResizeObserver(() => updateReadout());
    ro.observe(stageBox); ro.observe(stageScroll);
    onCleanup(() => ro.disconnect());
    page.querySelectorAll('[data-stage]').forEach((b) => b.addEventListener('click', () => {
      stageSlug = b.dataset.stage;
      stageWidth = STAGE_WIDTHS[stageSlug];
      writeQuery('stage', stageSlug);
      applyStageWidth();
    }));

    const snapshotAttrs = () => {
      const map = new Map();
      if (element) for (const a of element.attributes) {
        if (!STAMP_ATTRS.has(a.name) && a.name !== 'data-bz-mount') map.set(a.name, a.value);
      }
      return map;
    };
    const controlledTargets = new Set(arr(m.controlledBindings).map((b) => b.target));
    const syncPresetChips = (pressedId) => {
      page.querySelectorAll('[data-preset]').forEach((b) => {
        const on = b.dataset.preset === pressedId;
        b.setAttribute('aria-pressed', String(on));
        const check = b.querySelector('.bz-detail-ic');
        if (on && !check) b.insertAdjacentHTML('afterbegin', icon('check', 16));
        if (!on && check) check.remove();
      });
    };
    const markModified = () => {
      if (!selectedPreset) return;
      modifiedNote.hidden = false;
      modifiedNote.innerHTML = `Modified from the <strong>${esc(en(selectedPreset.label))}</strong> preset. Reset restores it.`;
      syncPresetChips(null);
    };
    const checkModified = () => {
      if (!baseline || !element) return;
      const now = snapshotAttrs();
      const keys = new Set([...baseline.keys(), ...now.keys()]);
      for (const k of keys) {
        if (controlledTargets.has(k) || k === 'open') continue;
        if (baseline.get(k) !== now.get(k)) { markModified(); return; }
      }
    };
    controlsRoot.addEventListener('bz-detail-control-change', markModified);

    const deferredOpen = new WeakSet();
    const makeElement = (assignment) => {
      const el = document.createElement(m.tag);
      el.setAttribute('data-bz-mount', '');
      const hasDeadline = assignment.attributes.some((a) => a.name === 'ends-at');
      for (const a of assignment.attributes) {
        /* An overlay preset that starts open would modal-trap the
           documentation page on load. It is mounted closed with a
           preview trigger; activating it opens the real overlay. */
        if (a.name === 'open' && String(a.value ?? '') === '') { deferredOpen.add(el); continue; }
        const value = a.name === 'ends-at' ? DEMO_ENDS_AT
          : a.name === 'starts-at' && hasDeadline ? DEMO_STARTS_AT
          : String(a.value ?? '');
        el.setAttribute(a.name, value);
      }
      if (hasDeadline)
        el.setAttribute('server-now', new Date(demoClock.nowMs()).toISOString());
      for (const p of assignment.properties) {
        try { el[p.name] = clone(p.value); } catch { /* read-only property */ }
      }
      try { ctx.stampMount?.(el); } catch { /* shell stamps on flip */ }
      return el;
    };
    const hostTargetsHTML = (assignment) => {
      const seen = new Set();
      const rows = [];
      for (const prop of assignment.properties) {
        if (!Array.isArray(prop.value)) continue;
        for (const entry of prop.value) {
          if (!entry || typeof entry !== 'object') continue;
          const isField = entry.targetKind === 'field';
          const id = isField ? entry.fieldId : entry.sectionId;
          if (typeof id !== 'string' || !/^[A-Za-z][\w-]*$/.test(id) || seen.has(id)) continue;
          seen.add(id);
          const label = typeof entry.sectionLabel === 'string' && entry.sectionLabel
            ? entry.sectionLabel : id;
          rows.push(isField
            ? `<label>${esc(label)}<input id="${esc(id)}" name="${esc(id)}" autocomplete="off"></label>`
            : `<div class="bz-detail-host-section" id="${esc(id)}" tabindex="-1">${esc(label)}</div>`);
        }
      }
      if (!rows.length) return '';
      return `<div class="bz-detail-host-targets"><p class="bz-detail-caption">Host form targets the component links to. In a real checkout these fields belong to the host page; the playground renders them so every summary link lands somewhere real.</p>${rows.join('')}</div>`;
    };
    const mountInto = (container, assignment, { hostTargets = false } = {}) => {
      const el = makeElement(assignment);
      if (deferredOpen.has(el)) {
        const wrap = document.createElement('div');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bz-detail-btn';
        /* Stable hook so the browser-check driver (and any host
           automation) can genuinely activate the deferred preview
           instead of reaching into the closed overlay. */
        btn.setAttribute('data-open-preview', '');
        btn.textContent = 'Open preview';
        const note = document.createElement('p');
        note.className = 'bz-detail-caption';
        note.textContent = 'Overlay component. The preview opens over the page, as it would for a host, when activated.';
        btn.addEventListener('click', () => el.setAttribute('open', ''));
        wrap.append(btn, note);
        container.replaceChildren(wrap, el);
      } else container.replaceChildren(el);
      if (hostTargets) {
        const html = hostTargetsHTML(assignment);
        if (html) {
          container.insertAdjacentHTML('beforeend', html);
          /* Register the landing the component contract expects:
             activating a summary link focuses the host field. */
          if ('targets' in el) {
            const targets = {};
            for (const node of container.querySelectorAll('.bz-detail-host-targets [id]'))
              targets[node.id] = () => node.focus();
            try { el.targets = targets; } catch { /* read-only */ }
          }
        }
      }
      /* Declared preset method calls run after mount, in order, with
         cloned fictional args. A missing method is a manifest defect
         the controls probe reports as zero controls; it is not
         papered over here. */
      for (const call of arr(assignment.calls)) {
        try {
          if (call && typeof el[call.method] === 'function')
            el[call.method](...arr(call.args).map((a) => clone(a)));
        } catch { /* rejected demo call leaves the empty state visible */ }
      }
      return el;
    };

    const mountControls = async () => {
      if (controlsCleanup) { try { controlsCleanup(); } catch { /* seat 48 cleanup */ } controlsCleanup = null; }
      controlsRoot.replaceChildren();
      if (!element) return;
      if (controlsModule === undefined) {
        try { controlsModule = await import('./component-detail-controls.js'); }
        catch { controlsModule = null; }
      }
      if (!stillHere() || !element?.isConnected) return;
      const fn = controlsModule?.mountControls || controlsModule?.default;
      if (typeof fn !== 'function') {
        controlsRoot.innerHTML = `<div class="bz-detail-panel"><h3>Controls and events</h3>
          <p class="bz-detail-caption">Generated controls, the event log, code snippet and API tables are not in this build yet. Presets above still apply the manifest states that carry fixture data.</p></div>`;
        return;
      }
      try {
        const result = await fn(controlsRoot, { manifest: m, element, ctx: {
          ...ctx,
          presetLabel: en(selectedPreset?.label),
          announce,
          headingLevel: 3,
          onChange: ({ kind, modified }) => {
            if (modified) markModified();
            else if (kind === 'reset') {
              modifiedNote.hidden = true;
              syncPresetChips(selectedPreset?.id);
            }
          },
          onReset: async () => {
            await mountStage({ remountControls: false });
            syncPresetChips(selectedPreset?.id);
            return element;
          },
        } });
        if (typeof result === 'function') controlsCleanup = result;
        /* Seat 48 renders Code and API sections inside the controls
           root; tag them so section anchors and ?section= land. */
        for (const [id, title] of [['code', 'Code'], ['api', 'API reference']]) {
          const heading = [...controlsRoot.querySelectorAll('h3')]
            .find((h) => h.textContent.trim() === title);
          const section = heading?.closest('section');
          if (section && heading) {
            section.id = `section-${id}`;
            section.dataset.section = id;
            heading.id = `bz-detail-h-${id}`;
            heading.tabIndex = -1;
          }
        }
      } catch {
        controlsRoot.innerHTML = `<div class="bz-detail-panel"><h3>Controls and events</h3>
          <p class="bz-detail-caption">Controls could not load in this build. The live component and presets still work.</p></div>`;
      }
    };
    onCleanup(() => { if (controlsCleanup) { try { controlsCleanup(); } catch { /* ignore */ } } });

    const mountStage = async ({ remountControls = true } = {}) => {
      const assignment = assignmentFor(selectedPreset) || assignmentFor(examplePreset)
        || { attributes: [], properties: [], slots: [] };
      modifiedNote.hidden = true;
      baseline = null;
      if (observer) { observer.disconnect(); observer = null; }
      try {
        if (!ensureComponent) throw new Error('no component registry');
        await ensureComponent(slug);
        if (!stillHere()) return;
        if (!customElements.get(m.tag)) throw new Error('element not defined');
      } catch {
        element = null;
        stageBox.innerHTML = `<div class="bz-detail-error"><h3>${icon('error-cross')}Preview unavailable</h3>
          <p>The component file failed to load. The preview and states cannot render. Check your connection and reload. The documentation below still applies.</p>
          <button type="button" class="bz-detail-btn" data-reload>Reload page</button></div>`;
        stageBox.querySelector('[data-reload]')?.addEventListener('click', () => location.reload());
        updateReadout();
        if (remountControls) await mountControls();
        return;
      }
      element = mountInto(stageBox, assignment, { hostTargets: true });
      const slotNote = page.querySelector('[data-slot-note]');
      if (assignment.slots.length) {
        slotNote.hidden = false;
        slotNote.textContent = `This preset declares slot content (${assignment.slots.map((s) => s.name).join(', ')}). Slot fixture markup is not in this build yet, so the slots render their fallback.`;
      } else slotNote.hidden = true;
      updateReadout();
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (element?.isConnected) { baseline = snapshotAttrs(); updateReadout(); }
      }));
      observer = new MutationObserver(() => {
        clearTimeout(mutationTimer);
        mutationTimer = setTimeout(() => { checkModified(); updateReadout(); }, 60);
      });
      observer.observe(element, { attributes: true });
      if (remountControls) await mountControls();
    };
    onCleanup(() => { observer?.disconnect(); clearTimeout(mutationTimer); });

    const selectPreset = async (preset, { write = true, announceIt = true } = {}) => {
      selectedPreset = preset;
      syncPresetChips(preset?.id);
      page.querySelector('[data-preset-notes]').innerHTML = presetNoteHTML();
      if (write && preset) writeQuery('preset', preset.id);
      await mountStage();
      if (announceIt && preset) announce(assignmentFor(preset)
        ? `${en(preset.label)} preset applied.`
        : `${en(preset.label)} preset selected. Its fixture data is not in this build yet.`);
    };
    page.querySelectorAll('[data-preset]').forEach((b) => b.addEventListener('click', () => {
      const preset = presets.find((p) => p.id === b.dataset.preset);
      if (preset) selectPreset(preset);
    }));
    page.querySelector('[data-toolbar-reset]')?.addEventListener('click', async () => {
      const controlsReset = controlsRoot.querySelector('[data-reset]');
      if (controlsReset) controlsReset.click();
      else { await mountStage(); announce('Playground reset to the current preset.'); }
    });
    page.querySelectorAll('[data-open-preset]').forEach((b) => b.addEventListener('click', async () => {
      const preset = presets.find((p) => p.id === b.dataset.openPreset);
      if (!preset) return;
      await selectPreset(preset);
      page.querySelector('#bz-detail-h-playground')?.scrollIntoView({ block: 'start' });
    }));

    /* States gallery: live fixture only where scenario data exists
       in the manifest example; mounted lazily near the viewport. */
    const liveCells = page.querySelectorAll('[data-state-live]');
    if (liveCells.length && ensureComponent) {
      const mountCells = async () => {
        try { await ensureComponent(slug); } catch { return; }
        if (!stillHere()) return;
        liveCells.forEach((cell) => {
          if (cell.childElementCount) return;
          mountInto(cell, assignmentFor(examplePreset)
            || { attributes: [], properties: [], slots: [] });
        });
      };
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
          if (entries.some((e) => e.isIntersecting)) { io.disconnect(); mountCells(); }
        }, { rootMargin: '200px' });
        liveCells.forEach((c) => io.observe(c));
        onCleanup(() => io.disconnect());
      } else mountCells();
    }

    applyStageWidth();
    await mountStage();
  };

  /* ---- spec-mode (proposed) --------------------------------------- */
  const renderSpec = (m, mode) => {
    const name = en(m?.name) || (row ? en(row.name) : titleCaseSlug(slug));
    const tag = m?.tag || row?.tag || `bz-${slug}`;
    const rawSpec = m?.spec || '';
    const specPath = /^docs\/[a-z0-9/_-]+\.md$/.test(rawSpec) ? rawSpec : '';
    page.innerHTML = `<style>${CSS}</style>
      <p class="bz-detail-vh" role="status" aria-live="polite" data-live></p>
      ${headerHTML(m, mode)}
      ${m ? `<div class="bz-detail-layout">${anchorsHTML([...(arr(m.presets).length ? ['states'] : []), 'api', 'guidance', 'accessibility', 'related'])}<div class="bz-detail-layout-main">` : ''}
      <div class="bz-detail-error" role="note">
        <h2>${icon('info-circle')}Proposed — specification only</h2>
        <p><code>${esc(tag)}</code> is a proposed component. It has no shipped file in this build, so there is no live preview and no import snippet. What follows is the specification recorded in its manifest.</p>
        <p>
          <a class="bz-detail-btn" href="#/components?status=proposed">Browse proposed components</a>
          ${specPath ? `<a class="bz-detail-btn" href="${esc(specPath)}">Read the specification</a>` : ''}
          <a class="bz-detail-btn" href="#/components">All components</a>
        </p>
      </div>
      ${m && arr(m.presets).length ? `${sectionOpen('states', 'Planned states',
        'Planned presets from the specification. None of these can run yet.')}
        <div class="bz-detail-grid">${arr(m.presets).map((p) => `
          <article class="bz-detail-cell"><div class="bz-detail-cell-head">
            <h3>${esc(en(p.label))}</h3>${p.simulated ? '<span class="bz-detail-chip">Simulated</span>' : ''}
            </div><p class="bz-detail-cell-meta">Preset <code>${esc(p.id)}</code>; Scenario <code>${esc(p.scenarioId || '')}</code></p>
          </article>`).join('')}</div></section>` : ''}
      ${m ? apiHTML(m, true) : ''}
      ${m ? guidanceHTML(m) : ''}
      ${m ? accessibilityHTML(m) : ''}
      ${m ? relatedHTML(m) : ''}
      ${prevNextHTML()}
      ${m ? '</div></div>' : ''}`;
    wireAnchors();
    wireCopy(page.querySelector('[data-copy-tag]'), () => tag, 'Tag copied.');
  };

  const renderManifestError = () => {
    const name = row ? en(row.name) : titleCaseSlug(slug || 'component');
    page.innerHTML = `<style>${CSS}</style>
      <p class="bz-detail-vh" role="status" aria-live="polite" data-live></p>
      ${breadcrumbHTML(name, row?.group || '')}
      <h1 tabindex="-1">${esc(name)}</h1>
      <div class="bz-detail-error">
        <h2>${icon('error-cross')}Documentation could not load</h2>
        <p>The manifest for <code>${esc(row?.tag || `bz-${slug}`)}</code> could not be loaded, so this page cannot be generated honestly. Check your connection and reload.</p>
        <p><button type="button" class="bz-detail-btn" data-reload>Reload page</button>
        <a class="bz-detail-btn" href="#/components">All components</a></p>
      </div>
      ${prevNextHTML()}`;
    page.querySelector('[data-reload]')?.addEventListener('click', () => location.reload());
  };

  /* ---- dispatch --------------------------------------------------- */
  if (manifest && manifest.status === 'shipped') {
    await renderShipped(manifest);
  } else if (manifest) {
    renderSpec(manifest, 'spec');
  } else if (!row && slug) {
    /* Unknown to the registry and without a manifest: proposed
       spec-mode, never a fabricated live preview. */
    renderSpec(null, 'spec');
  } else {
    renderManifestError();
  }

  return () => {
    alive = false;
    for (const fn of cleanups.splice(0)) { try { fn(); } catch { /* page cleanup */ } }
  };
}

export const render = mount;
export default mount;
