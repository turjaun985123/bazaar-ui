/* BazaarUI showcase pattern: order tracking (applier seat 57/100).
   Binding: docs/redesign/design/showcase-patterns.md section 8.6,
   audits (scope ratification: order-status-header, delivery-slot-picker
   and the return/refund family are DEFER; compare withheld), and
   apply-rulings R-05 (this seat owns exactly this module; scoped styles
   inside it; counts generated, never typed into copy).
   Route alignment: showcase/routes.json routeId pattern-page,
   path /patterns/order-tracking, hash #/patterns/order-tracking,
   navOrder 50, queryKeys scenario/section/stage
   (stage values compact|phone|tablet|desktop|full per routes.json,
   mapped to 320/390/768/1024/full container widths), components
   order-lookup + order-timeline + phone-field + empty-state.
   The routes row names page pattern-order-tracking and module
   showcase/pages/pattern-order-tracking.js.
   Applied deviations, stated on the page and in the seat report:
   - bz-phone-field is not mounted: bz-order-lookup replicates the
     purpose="lookup" phone contract internally, so mounting both would
     collect the credential twice. It is listed as contract source only.
   - No market header/footer, order-status-header, slot picker or
     return/refund components are composed (deferred or outside the
     route component list). Aggregate status and return-window facts are
     host-rendered from demo data, derived, never host-supplied verdicts.
   - Scenario slot-reschedule is not offered (picker deferred); the
     refund scenario shows the completed refund journey in demo data
     instead of inventing an in-progress state.
   Demo data: showcase/data/demo.json via showcase/demo.js, fixed demo
   clock. Every host response is simulated, labelled with its timing
   before it runs, and makes no network request. The lookup credential
   pair is Class D: compared in memory, never logged, never put in a
   URL, never persisted. Zero emoji, custom inline SVG only, no
   external resources. */

const ICONS = {
  truck: '<path d="M3.4 6h10.8v9.8H3.4Z"/><path d="M14.2 9.8h3.2l3.2 3.6v2.4h-6.4"/><circle cx="7.4" cy="18.4" r="1.5" fill="currentColor" stroke="none"/><circle cx="17" cy="18.4" r="1.5" fill="currentColor" stroke="none"/>',
  'info-circle': '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
  check: '<path d="M4 12.8l5.2 5.2L20 6.8"/>',
  'check-disc': '<circle cx="12" cy="12" r="8.4"/><path d="M8.2 12.4l2.6 2.6 5-5.4"/>',
  'error-cross': '<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
  refresh: '<path d="M19 12a7 7 0 1 1-2-5"/><path d="M16 3.5h4.5V8"/>',
  copy: '<path d="M8.5 15.5h-2a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v2"/><path d="M10.5 8.5h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z"/>',
  trash: '<path d="M4 6.5h16M9.5 6.5V4.5h5v2"/><path d="M6 6.5l1.1 12A2 2 0 0 0 9.1 20h5.8a2 2 0 0 0 2-1.5L18 6.5"/><path d="M10 10.5v6M14 10.5v6"/>',
  'chevron-left': '<path d="M14.5 6l-6 6 6 6"/>',
  'chevron-right': '<path d="M9.5 6l6 6-6 6"/>',
  'shield-check': '<path d="M12 3.6l6.8 2.4v6c0 4.6-2.9 7.6-6.8 9.2C8.1 19.6 5.2 16.6 5.2 12V6Z"/><path d="M9 12.2l2.2 2.2 4-4.4"/>',
  box: '<path d="M12 3.8l7.6 4.2v8.4L12 20.6l-7.6-4.2V8Z"/><path d="M4.4 8L12 12.2 19.6 8M12 12.2v8.4"/>',
  clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.4V12l3.4 2"/>',
};
const FLIP = new Set(['chevron-left', 'chevron-right', 'truck']);
const icon = (key, size = 20) =>
  `<svg class="bz-pot-ic${FLIP.has(key) ? ' bz-pot-flip' : ''}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" data-icon="${key}">${ICONS[key] || ICONS.box}</svg>`;

const CSS = `
.bz-pot{color-scheme:light dark;container-type:inline-size;container-name:bz-shell;
--_bg:var(--bz-bg,light-dark(#F6F0E2,#171513));--_surface:var(--bz-surface,light-dark(#FFFDF7,#1E1C1A));
--_muted:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));--_inset:var(--bz-surface-inset,light-dark(#EAE0C9,#0F0E0C));
--_text:var(--bz-text,light-dark(#1D2A23,#F7ECDE));--_text-muted:var(--bz-text-muted,light-dark(#4C5A50,#CDBFAC));
--_border:var(--bz-border,light-dark(#D9CFB8,#4B463F));--_border-strong:var(--bz-border-strong,light-dark(#776F5C,#958A7A));
--_primary:var(--bz-primary,light-dark(#09555B,#1DA3C2));--_on-primary:var(--bz-on-primary,light-dark(#FFFFFF,#04262B));
--_primary-soft:var(--bz-primary-soft,light-dark(#DCEEE9,#1E3438));--_primary-text:var(--bz-primary-text,light-dark(#06444A,#41CBEB));
--_success:var(--bz-success,light-dark(#3F822C,#81F135));--_success-tint:var(--bz-success-tint,light-dark(#E2EFD8,#29331D));
--_success-text:var(--bz-success-text,light-dark(#2F611F,#8BFD40));
--_warning-tint:var(--bz-warning-tint,light-dark(#F6E7C8,#3B2E19));--_warning-text:var(--bz-warning-text,light-dark(#7A4703,#FFBD54));
--_danger:var(--bz-danger,light-dark(#B3261E,#ED412B));--_danger-tint:var(--bz-danger-tint,light-dark(#F9E3DE,#4E251E));
--_danger-text:var(--bz-danger-text,light-dark(#9C1F18,#FF8E80));
--_focus-inner:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));--_focus-ring:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;
--_mono:var(--bz-font-mono,ui-monospace,"SF Mono",Consolas,monospace);
background:var(--_bg);color:var(--_text);font-family:var(--_font);line-height:1.55}
:root[data-bz-theme="dark"] .bz-pot,:root[data-theme="dark"] .bz-pot{color-scheme:dark}
:root[data-bz-theme="light"] .bz-pot,:root[data-theme="light"] .bz-pot{color-scheme:light}
.bz-pot *{box-sizing:border-box}.bz-pot [hidden]{display:none!important}
.bz-pot-wrap{inline-size:min(100%,var(--bz-shell-max,75rem));margin-inline:auto;padding-inline:var(--bz-space-6);padding-block:var(--bz-space-8) var(--bz-space-12)}
.bz-pot h1{font-size:2rem;line-height:1.2;margin:0}.bz-pot h2{font-size:1.5rem;line-height:1.25;margin:0}
.bz-pot h3{font-size:1.0625rem;line-height:1.35;margin:0}.bz-pot p{margin:0}
.bz-pot section{margin-block-start:var(--bz-space-10);scroll-margin-block-start:var(--bz-space-14)}
.bz-pot .bz-pot-reading{max-inline-size:720px}
.bz-pot a{color:var(--_primary-text)}
.bz-pot :focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.bz-pot-vh{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.bz-pot-crumb{display:flex;flex-wrap:wrap;align-items:center;gap:var(--bz-space-4);min-block-size:44px;font-size:0.875rem}
.bz-pot-purpose{margin-block-start:var(--bz-space-5);max-inline-size:720px}
.bz-pot-fact{margin-block-start:var(--bz-space-4);font-size:0.8125rem;color:var(--_text-muted);font-variant-numeric:tabular-nums}
.bz-pot-toc{display:flex;flex-wrap:wrap;gap:var(--bz-space-4);margin-block-start:var(--bz-space-7)}
.bz-pot-toc button{min-block-size:44px;padding-inline:calc(var(--bz-space-5) + var(--bz-space-1));border:1px solid var(--_border-strong);border-radius:999px;background:var(--_surface);color:var(--_text);font:inherit;font-weight:600;cursor:pointer}
.bz-pot-disclosure{display:flex;gap:var(--bz-space-4);align-items:flex-start;margin-block-start:var(--bz-space-5);font-size:0.875rem;color:var(--_text);max-inline-size:820px}
.bz-pot-disclosure .bz-pot-ic{flex:none;margin-block-start:var(--bz-space-1);color:var(--_primary-text)}
.bz-pot-chips{display:flex;flex-wrap:wrap;gap:var(--bz-space-4);margin-block-start:var(--bz-space-6)}
.bz-pot-chip{display:inline-flex;align-items:center;gap:var(--bz-space-3);min-block-size:44px;padding-inline:var(--bz-space-6);border:1px solid var(--_border-strong);border-radius:999px;background:var(--_surface);color:var(--_text);font:inherit;font-weight:600;cursor:pointer}
.bz-pot-chip[aria-pressed="true"]{background:var(--_primary-soft);color:var(--_primary-text);box-shadow:inset 0 0 0 2px var(--_primary)}
.bz-pot-caption{margin-block-start:calc(var(--bz-space-4) + var(--bz-space-1));font-size:0.875rem;max-inline-size:820px}
.bz-pot-caption strong{color:var(--_primary-text)}
.bz-pot-stagewrap{margin-block-start:var(--bz-space-6);overflow-x:auto;padding-block-end:var(--bz-space-2)}
.bz-pot-stage{border:1px solid var(--_border);border-radius:var(--bz-radius-lg,16px);background:var(--_surface);padding:var(--bz-space-6)}
.bz-pot-toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:var(--bz-space-4) var(--bz-space-6);margin-block-end:var(--bz-space-5)}
.bz-pot-toolbar .bz-pot-group{display:flex;flex-wrap:wrap;align-items:center;gap:var(--bz-space-3)}
.bz-pot-toolbar .bz-pot-glabel{font-size:0.8125rem;font-weight:700}
.bz-pot-tool{display:inline-flex;align-items:center;gap:var(--bz-space-3);min-block-size:44px;padding-inline:var(--bz-space-5);border:1px solid var(--_border-strong);border-radius:var(--bz-radius-md,12px);background:var(--_surface);color:var(--_text);font:inherit;font-size:0.875rem;font-weight:600;cursor:pointer}
.bz-pot-tool[aria-pressed="true"]{background:var(--_primary-soft);color:var(--_primary-text);box-shadow:inset 0 0 0 2px var(--_primary)}
.bz-pot-readout{font-family:var(--_mono);font-size:0.8125rem;color:var(--_text-muted);unicode-bidi:isolate}
.bz-pot-demo{border:1px dashed var(--_border-strong);border-radius:var(--bz-radius-md,12px);background:var(--_bg);container-type:inline-size;container-name:bz-shell}
.bz-pot-demo[data-height="viewport"]{block-size:clamp(560px,80dvh,900px);overflow-y:auto;scroll-padding-block:var(--bz-space-6)}
.bz-pot-demo-inner{max-inline-size:720px;margin-inline:auto;padding:var(--bz-space-6);display:grid;gap:var(--bz-space-6)}
.bz-pot-demo-inner h3{font-size:1.25rem}
.bz-pot-panel{border:1px solid var(--_border);border-radius:var(--bz-radius-lg,16px);background:var(--_surface);padding:var(--bz-space-6)}
.bz-pot-panel.warn{background:var(--_warning-tint);border-color:var(--_warning-text)}
.bz-pot-panel.danger{background:var(--_danger-tint);border-color:var(--_danger-text)}
.bz-pot-panel.ok{background:var(--_success-tint);border-color:var(--_success-text)}
.bz-pot-agg{display:flex;flex-wrap:wrap;gap:var(--bz-space-4) var(--bz-space-6);align-items:baseline;justify-content:space-between}
.bz-pot-agg .bz-pot-status{font-size:1.125rem;font-weight:700}
.bz-pot-meta{font-size:0.8125rem;color:var(--_text-muted)}
.bz-pot-ledger{margin:var(--bz-space-5) 0 0;display:grid;gap:var(--bz-space-3)}
.bz-pot-ledger div{display:flex;justify-content:space-between;gap:var(--bz-space-6)}
.bz-pot-ledger dt{color:var(--_text-muted)}.bz-pot-ledger dd{margin:0;font-weight:650;font-variant-numeric:tabular-nums;unicode-bidi:isolate;white-space:nowrap}
.bz-pot-ledger .bz-pot-due dd{font-size:1.25rem;font-weight:800}
.bz-pot-parcel{display:grid;gap:calc(var(--bz-space-4) + var(--bz-space-1))}
.bz-pot-lines{margin:0;padding:0;list-style:none;display:grid;gap:var(--bz-space-3);font-size:0.875rem}
.bz-pot-lines li{display:flex;justify-content:space-between;gap:var(--bz-space-6)}
.bz-pot-lines .amt{font-variant-numeric:tabular-nums;unicode-bidi:isolate;white-space:nowrap}
.bz-pot-clocks{margin:calc(var(--bz-space-4) + var(--bz-space-1)) 0 0;padding-inline-start:var(--bz-space-7);display:grid;gap:var(--bz-space-3)}
.bz-pot-btn{display:inline-flex;align-items:center;gap:var(--bz-space-4);min-block-size:48px;padding-inline:calc(var(--bz-space-6) + var(--bz-space-1));border:1px solid var(--_border-strong);border-radius:var(--bz-radius-md,12px);background:var(--_surface);color:var(--_primary-text);font:inherit;font-weight:700;cursor:pointer}
.bz-pot-stagecap{margin-block-start:calc(var(--bz-space-4) + var(--bz-space-1));font-size:0.8125rem;color:var(--_text)}
.bz-pot-log{margin-block-start:var(--bz-space-7)}
.bz-pot-loghead{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--bz-space-5)}
.bz-pot-log ul{margin:var(--bz-space-5) 0 0;padding:0;list-style:none;display:grid;gap:var(--bz-space-4)}
.bz-pot-log li{border:1px solid var(--_border);border-radius:var(--bz-radius-md,12px);background:var(--_surface);padding:calc(var(--bz-space-4) + var(--bz-space-1)) calc(var(--bz-space-5) + var(--bz-space-1));font-size:0.875rem}
.bz-pot-log li.bad{background:var(--_danger-tint);border-color:var(--_danger-text)}
.bz-pot-log code{font-family:var(--_mono);unicode-bidi:isolate}
.bz-pot-diagram,.bz-pot-code pre{margin:var(--bz-space-5) 0 0;padding:var(--bz-space-6);border:1px solid var(--_border);border-radius:var(--bz-radius-md,12px);background:var(--_inset);overflow-x:auto;font-family:var(--_mono);font-size:0.8125rem;line-height:1.55;white-space:pre}
.bz-pot-code{margin-block-start:var(--bz-space-5);border:1px solid var(--_border);border-radius:var(--bz-radius-md,12px);background:var(--_inset);overflow:hidden}
.bz-pot-codehead{display:flex;align-items:center;justify-content:space-between;gap:var(--bz-space-5);min-block-size:48px;padding-inline:var(--bz-space-6) var(--bz-space-4);border-block-end:1px solid var(--_border)}
.bz-pot-codehead code{font-family:var(--_mono);font-size:0.8125rem;font-weight:700;unicode-bidi:isolate}
.bz-pot-code pre{margin:0;border:0;border-radius:0;max-block-size:480px;overflow:auto}
.bz-pot-copy{display:inline-flex;align-items:center;gap:var(--bz-space-4);min-block-size:44px;padding-inline:var(--bz-space-5);border:0;border-radius:var(--bz-radius-md,12px);background:transparent;color:var(--_primary-text);font:inherit;font-weight:700;cursor:pointer}
.bz-pot-tablewrap{margin-block-start:var(--bz-space-5);overflow-x:auto;border:1px solid var(--_border);border-radius:var(--bz-radius-md,12px)}
.bz-pot table{border-collapse:collapse;inline-size:100%;min-inline-size:640px;background:var(--_surface)}
.bz-pot th,.bz-pot td{text-align:start;vertical-align:top;padding:var(--bz-space-5) calc(var(--bz-space-5) + var(--bz-space-1));border-block-end:1px solid var(--_border);font-size:0.875rem}
.bz-pot th{background:var(--_muted)}
.bz-pot td code,.bz-pot li code{font-family:var(--_mono);font-size:0.8125rem;unicode-bidi:isolate}
.bz-pot-list{margin:var(--bz-space-5) 0 0;padding-inline-start:var(--bz-space-7);display:grid;gap:var(--bz-space-4);max-inline-size:820px}
.bz-pot-scen{display:grid;gap:var(--bz-space-4);margin-block-start:var(--bz-space-5)}
.bz-pot-scen button{display:flex;flex-wrap:wrap;gap:var(--bz-space-2) var(--bz-space-6);align-items:baseline;text-align:start;min-block-size:44px;padding:calc(var(--bz-space-4) + var(--bz-space-1)) calc(var(--bz-space-5) + var(--bz-space-1));border:1px solid var(--_border);border-radius:var(--bz-radius-md,12px);background:var(--_surface);color:var(--_text);font:inherit;cursor:pointer}
.bz-pot-scen button strong{color:var(--_primary-text)}
/* minmax(0,1fr), not the implicit auto column: an auto column is
   sized by the widest pre line's max-content (430px at a 390px
   viewport), stretching the document to 462px (BZC-GEO-001). The
   pair may shrink and its pre scrolls internally instead. */
.bz-pot-pairs{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--bz-space-6);margin-block-start:var(--bz-space-5)}
.bz-pot-pair{min-inline-size:0;border:1px solid var(--_border);border-inline-start:3px solid var(--_success);border-radius:var(--bz-radius-md,12px);background:var(--_surface);padding:var(--bz-space-6)}
.bz-pot-pair.dont{border-inline-start-color:var(--_danger)}
.bz-pot-pair h3{display:flex;align-items:center;gap:var(--bz-space-4)}
.bz-pot-pair.do h3{color:var(--_success-text)}.bz-pot-pair.dont h3{color:var(--_danger-text)}
.bz-pot-pair pre{margin:calc(var(--bz-space-4) + var(--bz-space-1)) 0;padding:var(--bz-space-5);border:1px solid var(--_border);border-radius:var(--bz-radius-md,12px);background:var(--_inset);overflow-x:auto;font-family:var(--_mono);font-size:0.8125rem;line-height:1.55}
.bz-pot-notes{display:grid;gap:calc(var(--bz-space-4) + var(--bz-space-1));margin-block-start:var(--bz-space-6);max-inline-size:820px}
.bz-pot-notes p{display:flex;gap:var(--bz-space-4);align-items:flex-start}
.bz-pot-notes .bz-pot-ic{flex:none;margin-block-start:calc(var(--bz-space-1) + var(--bz-space-1) / 2);color:var(--_primary-text)}
.bz-pot-prevnext{display:grid;gap:var(--bz-space-6);margin-block-start:var(--bz-space-11)}
.bz-pot-pn{display:flex;align-items:center;gap:var(--bz-space-5);min-block-size:72px;padding:var(--bz-space-6);border:1px solid var(--_border);border-radius:var(--bz-radius-lg,16px);background:var(--_surface);color:var(--_text);text-decoration:none}
.bz-pot-pn small{display:block;color:var(--_text-muted);font-size:0.75rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em}
.bz-pot-pn strong{font-size:1.0625rem}
.bz-pot-pn.end{background:var(--_muted);color:var(--_text-muted)}
.bz-pot-pn .grow{flex:1}
[dir="rtl"] .bz-pot-flip{transform:scaleX(-1)}
@container bz-shell (min-width:768px){.bz-pot-wrap{padding-inline:var(--bz-space-8)}
.bz-pot-pairs{grid-template-columns:repeat(2,minmax(0,1fr))}.bz-pot-prevnext{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(prefers-reduced-motion:reduce){.bz-pot *{transition-duration:var(--bz-duration-0)!important;animation:none!important}}
:root[data-bz-motion="reduce"] .bz-pot *{transition-duration:var(--bz-duration-0)!important;animation:none!important}
@media(forced-colors:active){
.bz-pot,.bz-pot-stage,.bz-pot-panel,.bz-pot-log li,.bz-pot-scen button,.bz-pot-pair,.bz-pot-pn,.bz-pot table{background:Canvas;color:CanvasText}
.bz-pot-stage,.bz-pot-panel,.bz-pot-demo,.bz-pot-log li,.bz-pot-pair,.bz-pot-pn,.bz-pot-tablewrap,.bz-pot-diagram,.bz-pot-code{border-color:CanvasText}
.bz-pot a{color:LinkText;text-decoration:underline}
.bz-pot-chip,.bz-pot-tool,.bz-pot-toc button,.bz-pot-btn,.bz-pot-copy{background:ButtonFace;color:ButtonText;border:1px solid ButtonText}
.bz-pot-chip[aria-pressed="true"],.bz-pot-tool[aria-pressed="true"]{background:Highlight;color:HighlightText}
.bz-pot-meta,.bz-pot-fact,.bz-pot-readout,.bz-pot-ledger dt{color:CanvasText}
.bz-pot :focus-visible{outline:3px solid Highlight;box-shadow:none}}
`;

const esc = (v) => String(v ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

/* Simulated host constants. The credential pair is a disclosed fictional
   pattern pair for this demo only; the phone uses the pattern-number
   form mandated for fixtures, never a plausible subscriber number. */
const SIM_MS = 600;
const DEMO_ORDER_ID = 'DEMO-2402';
const DEMO_PHONE_NATIONAL = '01712 345678';
const DEMO_PHONE_CANONICAL = '+8801712345678';
const FAILURE_REFERENCE = 'DEMO-REF-001';
const DEFAULT_SCENARIO = 'in-transit';
const DEFAULT_STAGE = 'phone';
const STAGE_PX = { compact: 320, phone: 390, tablet: 768, desktop: 1024, full: null };
const STAGES = Object.keys(STAGE_PX);
const SECTIONS = ['demo', 'composition', 'scenarios', 'guidance', 'code', 'accessibility'];

const SCENARIOS = [
  { id: 'guest-lookup', label: 'Guest lookup',
    caption: 'Enumeration-proof failure. Simulated host responds after 600 milliseconds; no network request is made and nothing is stored.',
    proves: 'A wrong order number and a wrong mobile number produce the same generic failure, with the same reference and no field marked invalid. Only the exact demo pair succeeds.',
    simulated: 'Simulated host confirms or refuses after 600 milliseconds.' },
  { id: 'in-transit', label: 'In transit, two parcels',
    caption: 'One parcel delivered, one in transit. Aggregate status is derived from the parcels; each parcel keeps its own timeline.',
    proves: 'Per-parcel timelines, absolute Asia/Dhaka timestamps, exact COD due for the parcel still to arrive, and no countdown or percent anywhere.',
    simulated: null },
  { id: 'exception-delayed', label: 'Delivery exception',
    caption: 'A failed delivery attempt leads the page. Reason, effect and next action are stated before the timeline.',
    proves: 'Exception-first aggregate derivation, the failed attempt kept visible in the journey, and COD due unchanged by the failed attempt.',
    simulated: 'Parcel actions are simulated host intents; nothing is booked or sent.' },
  { id: 'delivered-returns', label: 'Delivered, return window',
    caption: 'Delivered order with its return window stated as host facts: deadline, cost bearer and remedy.',
    proves: 'Claim-complete return terms beside the delivered timeline, with an absolute Asia/Dhaka deadline. Return flow components are deferred and are not composed here.',
    simulated: 'Request-return is a simulated host intent; no request is sent.' },
  { id: 'refund-journey', label: 'Refund journey',
    caption: 'Cancelled order, refund completed to a masked destination. Three clocks are kept distinct.',
    proves: 'Cancellation, refund-sent and refund-received times are separate facts, the destination is masked, and no PIN field exists anywhere in the composition.',
    simulated: null },
  { id: 'empty-orders', label: 'No orders yet',
    caption: 'Confirmed emptiness for an account with no orders, with guest lookup still offered below it.',
    proves: 'Empty is a confirmed state with a recovery path, and lookup never implies an account exists.',
    simulated: 'Lookup below uses the same simulated host as the guest lookup scenario.' },
  { id: 'status-error', label: 'Status unavailable, error',
    caption: 'The host could not load order status. Error is rendered as error, never as confirmed emptiness.',
    proves: 'Empty-state error form plus lookup network-error state, a cause-independent reference, and a retry that is labelled simulated before it runs.',
    simulated: 'Simulated retry succeeds after 600 milliseconds and shows the in-transit scenario.' },
];

/* Mounted components, in demo DOM order across scenarios. phone-field is
   a contract source for the lookup phone behaviour, not a mounted tag. */
const COMPOSED = [
  { slug: 'order-lookup', tag: 'bz-order-lookup', name: 'Order Lookup', required: 'Required',
    role: 'Guest entry: order number plus checkout mobile, format validation, and the single generic credential failure.',
    contract: 'Host answers bz-order-lookup-submit by setting state; the pair in detail is never logged or put in a URL.' },
  { slug: 'order-timeline', tag: 'bz-order-timeline', name: 'Order Timeline', required: 'Required, one per parcel',
    role: 'One parcel, one journey: exception-first status, absolute Asia/Dhaka event times, COD due hero at the delivery step.',
    contract: 'events is a closed-kind array, oldest first; money is integer poisha with currency="BDT".' },
  { slug: 'empty-state', tag: 'bz-empty-state', name: 'Empty State', required: 'Conditional: confirmed empty or load error',
    role: 'Orders empty form and error form, kept distinct so a failure never reads as emptiness.',
    contract: 'kind="orders" with reason first-run or error; actions emit bz-empty-action with identity only.' },
];

const WIRING = [
  ['bz-order-lookup-submit', 'bz-order-lookup',
    'Verify the pair server-side, then set state to not-matched for every credential cause, or replace the lookup with the order on success. Rate limiting is host-owned.',
    'The lookup stays in its pending state and the guest is stranded; logging detail leaks the credential pair.'],
  ['bz-order-lookup-request', 'bz-order-lookup',
    'Open the host support route for kind="support".',
    'The help row looks broken; the guest has no path out of a failed lookup.'],
  ['bz-parcel-action', 'bz-order-timeline',
    'Run the host flow named by actionKey (reschedule, contact, confirm, return) and confirm by updating parcel data.',
    'Buttons emit into silence and the parcel state never changes.'],
  ['bz-parcel-tracking-copy', 'bz-order-timeline',
    'Nothing required; the copy already resolved. The tracking ID is never in detail.',
    'No breakage; the event exists for host confirmation copy only.'],
  ['bz-parcel-tracking-copy-failed', 'bz-order-timeline',
    'Leave the ID as selectable text; optionally offer host help.',
    'The guest may believe the ID was copied when it was not.'],
  ['bz-empty-action', 'bz-empty-state',
    'Route by actionId: track-order focuses guest lookup, retry-tracking refetches status.',
    'Recovery actions do nothing and the empty or error state is a dead end.'],
];
const DECLARED_EVENTS = new Set(WIRING.map((w) => w[0]));
const WATCHED_UNDECLARED = ['bz-phone-input', 'bz-phone-change', 'bz-order-lookup-step-up'];

const GUIDANCE = [
  { kind: 'do', title: 'Do derive the aggregate from parcels',
    code: 'aggregate = parcels.some(exception) ? exception\n  : parcels.every(delivered) ? delivered\n  : partiallyDelivered;',
    body: 'The header status is computed from parcel states, exception first. A host-supplied aggregate that contradicts its parcels teaches the guest to distrust every timestamp below it.' },
  { kind: 'dont', title: "Don't split the credential failure",
    code: '<!-- Misuse example -->\n<p>That order number does not exist.</p>\n<p>Wrong mobile number for this order.</p>',
    body: 'Two different failures let anyone probe which order numbers exist. Every credential cause renders the one generic not-matched alert, byte-identical, with a cause-independent reference.' },
  { kind: 'do', title: 'Do scope every timeline to one parcel',
    code: '<bz-order-timeline entity-id="parcel-a" ...>\n<bz-order-timeline entity-id="parcel-b" ...>',
    body: 'Two sellers means two journeys, two tracking IDs and two COD amounts. Merging them into one journey hides which parcel the money at the door belongs to.' },
  { kind: 'dont', title: "Don't render error as emptiness",
    code: '<!-- Misuse example -->\n<bz-empty-state kind="orders"\n  reason="first-run"></bz-empty-state>\n<!-- shown because the fetch failed -->',
    body: 'A failed status load is unknown, not zero orders. Use the error form with a reference and a retry, so the guest knows their order was not changed.' },
];

const A11Y = [
  ['Keyboard', 'Scenario chips, stage controls and every demo control are real buttons or component controls in DOM order. The demo viewport scroll region is focusable and labelled, and a skip link in the shell bypasses the live demo.'],
  ['Focus', 'Scenario and stage switches keep focus on the activated control. A failed lookup moves focus to the generic alert heading inside bz-order-lookup; a successful simulated lookup moves focus to the result heading.'],
  ['Names and announcements', 'The demo root is one labelled region. Scenario changes, reset and copy are announced politely by the shell; component live regions announce demo state and are not duplicated by the event log.'],
  ['Touch targets', 'Chips, stage options, reset, copy and clear-log controls are at least 44px. Component targets follow their own contracts.'],
  ['Motion', 'Stage width changes snap under reduced motion. No information rides on animation; the simulated lookup timing is stated in words before it runs.'],
  ['Forced colors', 'Selected chips and stage options keep ring, weight and check icon without colour. Panels, tables and code keep CanvasText borders; meaning is never colour-only.'],
  ['Language and direction', 'Chrome copy is English in this build; unreviewed Bangla never renders. Order IDs, phone numbers and amounts are bidi-isolated, code and diagram stay LTR, and money follows the numerals choice (Latin by default).'],
  ['Known limits', 'This page records composition behaviour only. Real-device, screen-reader and design verdicts belong to the verification seats and the owner.'],
];

/* Money: integer poisha in, lakh-grouped taka out. Class M digits:
   Latin default, Bengali under an explicit numerals choice. */
let moneyPrefs = null;
function groupLakh(n) {
  const s = String(Math.trunc(Math.abs(n)));
  if (s.length <= 3) return s;
  const tail = s.slice(-3);
  let head = s.slice(0, -3), out = '';
  while (head.length > 2) { out = ',' + head.slice(-2) + out; head = head.slice(0, -2); }
  return head + out + ',' + tail;
}
function money(poisha) {
  if (!Number.isSafeInteger(poisha)) return 'amount unavailable';
  const taka = Math.trunc(poisha / 100), rem = Math.abs(poisha % 100);
  const text = '৳' + groupLakh(taka) + (rem ? '.' + String(rem).padStart(2, '0') : '');
  try {
    return moneyPrefs?.formatNumber
      ? text.replace(/[0-9]/g, (d) => moneyPrefs.formatNumber(Number(d), 'money'))
      : text;
  } catch { return text; }
}
/* Absolute Asia/Dhaka formatting for host-rendered facts. The timeline
   component formats its own timestamps the same way. */
const DT_FMT = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Dhaka', weekday: 'short', day: 'numeric', month: 'short',
  year: 'numeric', hour: 'numeric', minute: '2-digit', hourCycle: 'h12',
});
function fmtDhaka(iso) {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return 'time unavailable';
  return DT_FMT.format(new Date(t)).replace(',', '') + ' Asia/Dhaka';
}
const SOURCE_MAP = { 'courier-scan': 'courier', 'seller-action': 'seller', system: 'system' };
const mapSource = (s) => SOURCE_MAP[s] || 'system';
const DATE_FMT = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Dhaka', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
});
function fmtDhakaDate(dateOnly) {
  const t = Date.parse(dateOnly + 'T00:00:00+06:00');
  return Number.isFinite(t) ? DATE_FMT.format(new Date(t)) + ' Asia/Dhaka' : 'date unavailable';
}

function snippetFor(id) {
  const head = [
    '<!-- One file per component. No build step, no dependencies.',
    '     Adjust paths to where you place the files.',
    '     Demo values are fictional. Skeleton, not a runnable store. -->',
    '<script type="module" src="components/order-lookup.js"></script>',
    '<script type="module" src="components/order-timeline.js"></script>',
    '<script type="module" src="components/empty-state.js"></script>',
    '',
  ];
  const lookup = [
    '<bz-order-lookup order-id-shape="DEMO-0000" support-action',
    '  heading-level="4"></bz-order-lookup>',
  ];
  const timeline = [
    '<!-- One bz-order-timeline per parcel; events and actions are',
    '     host data assigned as properties, not inlined fixtures. -->',
    '<bz-order-timeline entity-id="parcel-a" journey="delivery"',
    '  status="in-transit" status-at="2026-12-24T08:00:00+06:00"',
    '  status-source="courier" now="2026-12-24T12:00:00+06:00"',
    '  eta-earliest="2026-12-24" eta-latest="2026-12-26"',
    '  tracking-id="DEMO-TRK-0000"',
    '  payment-method="cod" due-on-delivery-poisha="97000"',
    '  paid-poisha="0" total-poisha="97000" currency="BDT"',
    '  heading-level="4"></bz-order-timeline>',
  ];
  const empty = [
    '<bz-empty-state kind="orders" reason="first-run"',
    '  primary-label="Track an order" primary-action="track-order"',
    '  primary-icon="search" heading-level="4"></bz-empty-state>',
  ];
  const body = {
    'guest-lookup': lookup,
    'in-transit': timeline,
    'exception-delayed': timeline,
    'delivered-returns': timeline,
    'refund-journey': [
      '<bz-order-timeline entity-id="parcel-a" journey="refund"',
      '  status="refund-received"',
      '  status-at="2026-12-19T12:00:00+06:00"',
      '  refund-destination-label="Mobile banking account ending 210 (demo)"',
      '  refund-clock-trigger="cancellation"',
      '  refund-clock-at="2026-12-15" heading-level="4">',
      '</bz-order-timeline>',
    ],
    'empty-orders': [...empty, '', ...lookup],
    'status-error': [
      '<bz-empty-state kind="orders" reason="error"',
      '  reference="DEMO-REF-001" primary-label="Try again"',
      '  primary-action="retry-tracking" primary-icon="refresh"',
      '  heading-level="4"></bz-empty-state>',
      '',
      '<bz-order-lookup state="network-error"',
      '  order-id-shape="DEMO-0000" support-action',
      '  heading-level="4"></bz-order-lookup>',
    ],
  }[id] || timeline;
  return [...head, ...body, '',
    '<script type="module">',
    '  // Host wiring sketch - handlers are yours to implement;',
    '  // the contract is the wiring table above.',
    "  lookup.addEventListener('bz-order-lookup-submit', (e) => {",
    '    // Verify e.detail pair server-side. Never log it, never',
    '    // put it in a URL. Every credential cause sets the same',
    "    // state: lookup.state = 'not-matched';",
    '  });',
    "  timeline.events = hostParcelEvents; // closed kinds, oldest first",
    "  timeline.actions = [{ key: 'contact-support' }];",
    "  document.addEventListener('bz-parcel-action', (e) => {",
    '    // Run the host flow for e.detail.actionKey, then confirm',
    '    // by updating parcel data.',
    '  });',
    "  document.addEventListener('bz-empty-action', (e) => {",
    '    // Route by e.detail.actionId: track-order, retry-tracking.',
    '  });',
    '</script>'].join('\n');
}

export async function render(root, ctx = {}) {
  if (root && !root.nodeType && root.root) { ctx = root; root = ctx.root; }
  if (!root) return () => {};
  const query = (ctx && ctx.query) || {};
  moneyPrefs = ctx.prefs || null;
  const announce = (msg) => { if (typeof ctx.announce === 'function') ctx.announce(msg); };
  const fmtCount = (n) => {
    try { return ctx.prefs?.formatNumber ? ctx.prefs.formatNumber(n, 'prose') : String(n); }
    catch { return String(n); }
  };

  let scenarioId = SCENARIOS.some((s) => s.id === query.scenario) ? query.scenario : DEFAULT_SCENARIO;
  const unknownScenario = query.scenario && scenarioId !== query.scenario ? String(query.scenario).slice(0, 80) : null;
  let stage = STAGES.includes(query.stage) ? query.stage : DEFAULT_STAGE;
  const badStage = query.stage && stage !== query.stage;
  let heightMode = 'viewport';
  let alive = true;
  let demo = null;         // demo.json payload
  let demoError = null;
  let demoLoading = true;
  let disclosure = 'Live composition. Demo data is fictional: products, prices, sellers, orders, and people are invented; the components, arithmetic, and wiring are real.';
  let demoClockCaption = 'Demo clock: 24 December 2026, 12:00 Asia/Dhaka, plus elapsed session time. Deadlines are simulated and session-relative on reload.';
  const componentFailures = new Set();
  const timers = new Set();
  let logEntries = [];
  let logDropped = 0;
  let observer = null;

  const later = (fn, ms) => {
    const t = setTimeout(() => { timers.delete(t); if (alive) fn(); }, ms);
    timers.add(t);
    return t;
  };
  const clearTimers = () => { for (const t of timers) clearTimeout(t); timers.clear(); };

  function writeQuery(patch) {
    try {
      const raw = location.hash.startsWith('#') ? location.hash.slice(1) : location.hash;
      const qi = raw.indexOf('?');
      const path = qi >= 0 ? raw.slice(0, qi) : raw;
      const params = new URLSearchParams(qi >= 0 ? raw.slice(qi + 1) : '');
      for (const [k, v] of Object.entries(patch)) {
        if (v === null || v === undefined) params.delete(k); else params.set(k, v);
      }
      const s = params.toString();
      history.replaceState(history.state, '', '#' + path + (s ? '?' + s : ''));
    } catch { /* query writing is best-effort; the page still works */ }
  }
  if (badStage) writeQuery({ stage: null });

  const page = document.createElement('div');
  page.className = 'bz-pot';
  page.innerHTML = `<style>${CSS}</style>
  <div class="bz-pot-wrap">
    <nav class="bz-pot-crumb" aria-label="Breadcrumb">
      <a href="#/patterns">Patterns</a><span aria-hidden="true">/</span>
      <span aria-current="page">Order tracking</span>
    </nav>
    <h1 tabindex="-1">${icon('truck', 28)} Order tracking</h1>
    <p class="bz-pot-purpose">Guest lookup that cannot be used to probe which orders exist, then one timeline per parcel with absolute Asia/Dhaka times and the exact cash due at the door. The host owns verification, aggregate derivation and every verdict; the components invent nothing.</p>
    <p class="bz-pot-fact">${esc(fmtCount(COMPOSED.length))} composed components, ${esc(fmtCount(SCENARIOS.length))} scenarios, default stage ${esc(STAGE_PX[DEFAULT_STAGE])}px (phone)</p>
    <div class="bz-pot-toc" role="group" aria-label="On this page">
      ${SECTIONS.map((s) => `<button type="button" data-goto="${s}">${esc(s[0].toUpperCase() + s.slice(1))}</button>`).join('')}
    </div>

    <section data-section="demo" id="section-demo" aria-labelledby="bz-pot-demo-h">
      <h2 id="bz-pot-demo-h" tabindex="-1">Demo</h2>
      <p class="bz-pot-disclosure">${icon('info-circle', 20)}<span data-disclosure>${esc(disclosure)}</span></p>
      <div class="bz-pot-chips" role="group" aria-label="Scenarios" data-chips>
        ${SCENARIOS.map((s) => `<button type="button" class="bz-pot-chip" data-scenario="${s.id}" aria-pressed="${s.id === scenarioId}" aria-label="Scenario: ${esc(s.label)}">${s.id === scenarioId ? icon('check', 16) : ''}${esc(s.label)}</button>`).join('')}
      </div>
      ${unknownScenario ? `<p class="bz-pot-caption">Scenario <code>${esc(unknownScenario)}</code> was not found; the default scenario is shown.</p>` : ''}
      <p class="bz-pot-caption" data-caption></p>
      <div class="bz-pot-stagewrap">
        <div class="bz-pot-stage" data-stage>
          <div class="bz-pot-toolbar">
            <span class="bz-pot-group" role="group" aria-label="Stage width">
              <span class="bz-pot-glabel" id="bz-pot-stage-label">Stage width</span>
              ${STAGES.map((w) => `<button type="button" class="bz-pot-tool" data-stage-btn="${w}" aria-pressed="${w === stage}" aria-label="Stage width ${w === 'full' ? 'full' : STAGE_PX[w] + ' pixels'}">${w === 'full' ? 'Full' : STAGE_PX[w]}</button>`).join('')}
            </span>
            <span class="bz-pot-group" role="group" aria-label="Stage height">
              <span class="bz-pot-glabel">Stage height</span>
              <button type="button" class="bz-pot-tool" data-height-btn="viewport" aria-pressed="true">Viewport</button>
              <button type="button" class="bz-pot-tool" data-height-btn="full" aria-pressed="false">Full page</button>
            </span>
            <button type="button" class="bz-pot-tool" data-reset>${icon('refresh', 16)}Reset demo</button>
            <span class="bz-pot-readout" data-readout dir="ltr"></span>
          </div>
          <div class="bz-pot-demo" data-demo data-height="viewport" role="region"
               aria-label="Live demo: Order tracking. Fictional demo data.">
            <div class="bz-pot-demo-inner" data-demo-inner>
              <p role="status">Loading demo</p>
            </div>
          </div>
          <p class="bz-pot-stagecap"><strong>Fictional demo data.</strong> <span data-clock>${esc(demoClockCaption)}</span> <span data-heightcap>Viewport height: the demo scrolls inside the frame.</span></p>
        </div>
      </div>
      <div class="bz-pot-log">
        <div class="bz-pot-loghead">
          <h3>Events and host wiring</h3>
          <button type="button" class="bz-pot-tool" data-clear-log>${icon('trash', 16)}Clear log</button>
        </div>
        <p class="bz-pot-caption">Real events from the live demo, newest first, with the demo host response. Latest 50 entries are kept. Credential values are withheld by contract and never appear here.</p>
        <ul data-log></ul>
      </div>
    </section>

    <section data-section="composition" id="section-composition" aria-labelledby="bz-pot-comp-h">
      <h2 id="bz-pot-comp-h" tabindex="-1">Composition</h2>
      <p class="bz-pot-caption">Demo heading levels are offset below the Demo heading; production hosts use their own landmark and heading structure. The diagram is the tree the snippet follows.</p>
      <pre class="bz-pot-diagram" dir="ltr" tabindex="0" aria-label="Composition diagram">order tracking page (host)
  aggregate status header (host, derived from parcels)
  bz-order-lookup            guest entry, conditional on entry state
  parcel card (host)         one per parcel
    parcel heading, lines, amount block (host)
    bz-order-timeline        one parcel, one journey
  bz-empty-state             confirmed empty or load error only
  help and actions row (host)</pre>
      <div class="bz-pot-tablewrap" tabindex="0" role="region" aria-label="Composed components">
        <table>
          <thead><tr><th scope="col">Component</th><th scope="col">Role in this pattern</th><th scope="col">Required</th><th scope="col">Key contract</th></tr></thead>
          <tbody>
            ${COMPOSED.map((c) => `<tr>
              <td><a href="#/components/${c.slug}">${esc(c.name)}</a><br><code>${esc(c.tag)}</code></td>
              <td>${esc(c.role)}</td><td>${esc(c.required)}</td><td>${esc(c.contract)}</td></tr>`).join('')}
            <tr>
              <td><a href="#/components/phone-field">Phone Field</a><br><code>bz-phone-field</code></td>
              <td>Contract source only in this pattern: bz-order-lookup replicates the purpose="lookup" phone behaviour internally, so the field is not mounted a second time.</td>
              <td>Not mounted</td>
              <td>Mounting both would collect the credential pair twice. The route manifest lists it because the lookup phone contract comes from this component.</td></tr>
          </tbody>
        </table>
      </div>
      <h3 style="margin-block-start:var(--bz-space-8)">Host-owned pieces</h3>
      <ul class="bz-pot-list">
        <li>Lookup verification and rate limiting: the host checks the pair, counts attempts, and sets lookup state. The component counts nothing.</li>
        <li>Aggregate derivation: header status is computed from parcel states, exception first, never supplied as a verdict that can contradict them.</li>
        <li>Parcel data and money: lines, delivery fees, paid, due and refund ledgers are host facts in integer poisha, verified before render.</li>
        <li>Help channels, reschedule flow and return flow: host surfaces. Their components are deferred in this build and are not composed or promised here.</li>
        <li>URL state: scenario, section and stage only. Visitor-typed order numbers and phone numbers never enter the URL.</li>
      </ul>
      <h3 style="margin-block-start:var(--bz-space-8)">Wiring</h3>
      <div class="bz-pot-tablewrap" tabindex="0" role="region" aria-label="Event wiring">
        <table>
          <thead><tr><th scope="col">Event</th><th scope="col">Emitting component</th><th scope="col">Host response</th><th scope="col">If the host does nothing</th></tr></thead>
          <tbody>
            ${WIRING.map((w) => `<tr><td><code>${esc(w[0])}</code></td><td><code>${esc(w[1])}</code></td><td>${esc(w[2])}</td><td>${esc(w[3])}</td></tr>`).join('')}
          </tbody>
        </table>
      </div>
    </section>

    <section data-section="scenarios" id="section-scenarios" aria-labelledby="bz-pot-scen-h">
      <h2 id="bz-pot-scen-h" tabindex="-1">Scenarios</h2>
      <div class="bz-pot-scen">
        ${SCENARIOS.map((s) => `<button type="button" data-scenario-link="${s.id}">
          <strong>${esc(s.label)}</strong><span>${esc(s.proves)}</span>
          ${s.simulated ? `<span>Simulated: ${esc(s.simulated)}</span>` : ''}
        </button>`).join('')}
      </div>
      <p class="bz-pot-caption">Reschedule-slot and return-flow states are not scenarios in this build: the delivery-slot picker and return/refund components are deferred, so this page states their host obligations instead of demoing components that do not exist. Every lookup state (rate-limited, locked, step-up, offline) is a fixture on the order-lookup detail page; this page scenarios the composition.</p>
    </section>

    <section data-section="guidance" id="section-guidance" aria-labelledby="bz-pot-guide-h">
      <h2 id="bz-pot-guide-h" tabindex="-1">Guidance</h2>
      <div class="bz-pot-pairs">
        ${GUIDANCE.map((g) => `<article class="bz-pot-pair ${g.kind}">
          <h3>${icon(g.kind === 'do' ? 'check-disc' : 'error-cross', 20)}${esc(g.title)}</h3>
          <pre dir="ltr">${esc(g.code)}</pre><p>${esc(g.body)}</p></article>`).join('')}
      </div>
      <div class="bz-pot-notes">
        <p>${icon('shield-check', 18)}<span>No countdown, percent-complete or live-map claim is made anywhere in this composition; arrival is an absolute date range with its basis stated.</span></p>
        <p>${icon('shield-check', 18)}<span>Cash due, paid and refund-pending are separate ledgers. A refund is never netted against cash due at the door.</span></p>
        <p>${icon('shield-check', 18)}<span>The tracking ID appears only after the courier acceptance scan; a created label is not a handed-over parcel.</span></p>
      </div>
    </section>

    <section data-section="code" id="section-code" aria-labelledby="bz-pot-code-h">
      <h2 id="bz-pot-code-h" tabindex="-1">Code</h2>
      <p class="bz-pot-caption">One file per component. No build step, no dependencies. Adjust paths to where you place the files. Demo values are fictional.</p>
      <div class="bz-pot-code">
        <div class="bz-pot-codehead">
          <code data-code-title dir="ltr"></code>
          <button type="button" class="bz-pot-copy" data-copy>${icon('copy', 18)}<span>Copy</span></button>
        </div>
        <pre dir="ltr" tabindex="0" data-code></pre>
      </div>
    </section>

    <section data-section="accessibility" id="section-accessibility" aria-labelledby="bz-pot-a11y-h">
      <h2 id="bz-pot-a11y-h" tabindex="-1">Accessibility</h2>
      <div class="bz-pot-tablewrap" tabindex="0" role="region" aria-label="Accessibility notes">
        <table>
          <thead><tr><th scope="col">Area</th><th scope="col">Composition contract</th></tr></thead>
          <tbody>${A11Y.map((a) => `<tr><th scope="row">${esc(a[0])}</th><td>${esc(a[1])}</td></tr>`).join('')}</tbody>
        </table>
      </div>
    </section>

    <nav class="bz-pot-prevnext" aria-label="Pattern journey">
      <a class="bz-pot-pn" href="#/patterns/checkout">${icon('chevron-left', 20)}
        <span class="grow"><small>Previous pattern</small><strong>Checkout</strong></span></a>
      <div class="bz-pot-pn end"><span class="grow"><small>Next pattern</small>
        <strong>End of the journey</strong></span>${icon('chevron-right', 20)}</div>
    </nav>
  </div>`;
  root.replaceChildren(page);

  const $ = (sel) => page.querySelector(sel);
  const $$ = (sel) => [...page.querySelectorAll(sel)];
  const demoEl = $('[data-demo]');
  const demoInner = $('[data-demo-inner]');
  const captionEl = $('[data-caption]');
  const readoutEl = $('[data-readout]');
  const logEl = $('[data-log]');

  /* ---------- event log ---------- */
  function renderLog() {
    if (!logEntries.length) {
      logEl.innerHTML = '<li>No events yet. Interact with the demo.</li>';
      return;
    }
    logEl.innerHTML = logEntries.map((e) =>
      `<li${e.bad ? ' class="bad"' : ''}><code>${esc(e.name)}</code> ${esc(e.detail)}<br>${esc(e.response)}</li>`).join('')
      + (logDropped ? `<li>${esc(fmtCount(logDropped))} older entries dropped at the 50-entry cap.</li>` : '');
  }
  function logEvent(name, detail, response, bad = false) {
    logEntries.unshift({ name, detail, response, bad });
    if (logEntries.length > 50) { logDropped += logEntries.length - 50; logEntries.length = 50; }
    renderLog();
  }
  renderLog();
  $('[data-clear-log]').addEventListener('click', () => {
    logEntries = []; logDropped = 0; renderLog(); announce('Event log cleared.');
  });

  /* ---------- demo data helpers ---------- */
  const orderById = (id) => (demo?.orders || []).find((o) => o.id === id) || null;
  const productById = (id) => (demo?.products || []).find((p) => p.id === id) || null;
  const sellerById = (id) => (demo?.sellers || []).find((s) => s.id === id) || null;
  const demoNowIso = () => demo?.meta?.demoNow || '2026-12-24T12:00:00+06:00';

  function stamp(el) {
    el.setAttribute('data-bz-mount', '');
    try { ctx.stampMount?.(el); } catch { /* shell stamps on preference flip */ }
    return el;
  }
  function componentOrError(slug, tag) {
    if (componentFailures.has(slug) || !customElements.get(tag)) {
      const box = document.createElement('div');
      box.className = 'bz-pot-panel danger';
      box.innerHTML = `<h3>${icon('error-cross', 20)} ${esc(tag)} could not load</h3>
        <p>This component file failed to load, so its part of the demo is unavailable. The composition, wiring, guidance and code on this page still apply.</p>
        <p style="margin-block-start:var(--bz-space-5)"><button type="button" class="bz-pot-btn" data-retry-component="${esc(slug)}">${icon('refresh', 18)}Reload component</button></p>`;
      return box;
    }
    return stamp(document.createElement(tag));
  }

  /* Aggregate derivation: exception first, then terminal, then partial.
     Inputs are parcel states only; no host verdict is accepted. */
  function deriveAggregate(order) {
    const states = order.parcels.map((p) => p.status);
    if (states.includes('delivery-attempt-failed') || states.includes('delivery-failed'))
      return { tone: 'danger', label: 'Delivery exception: an attempt failed',
        body: 'A parcel needs attention before anything else on this order. The facts below are unchanged by the exception.' };
    if (states.includes('on-hold'))
      return { tone: 'warn', label: 'On hold', body: 'A parcel is on hold; the timeline states who owns the hold.' };
    if (states.every((s) => s === 'delivered'))
      return { tone: 'ok', label: 'Delivered', body: 'Every parcel on this order has been delivered.' };
    if (states.some((s) => s === 'delivered'))
      return { tone: '', label: 'Partially delivered',
        body: 'Part of this order has arrived. The remaining parcel keeps its own timeline and its own cash due.' };
    if (states.every((s) => s === 'cancelled'))
      return { tone: 'danger', label: 'Cancelled', body: 'This order was cancelled before dispatch.' };
    if (states.includes('out-for-delivery'))
      return { tone: '', label: 'Out for delivery', body: 'A parcel is with the rider today.' };
    return { tone: '', label: 'In transit', body: 'This order is on its way.' };
  }

  function ledgerHtml(order) {
    const m = order.money || {};
    const rows = [];
    const merchandise = m.merchandisePoisha, delivery = m.deliveryPoisha;
    const discount = m.discountPoisha || 0, payable = m.payablePoisha;
    const arithmeticOk = [merchandise, delivery, payable].every(Number.isSafeInteger)
      && merchandise + delivery - discount === payable;
    if (!arithmeticOk) {
      return `<div class="bz-pot-panel danger"><p>${icon('error-cross', 18)} Amounts for this order do not add up from the visible rows, so no total is shown. Contact support.</p></div>`;
    }
    rows.push(['Items', money(merchandise)], ['Delivery', money(delivery)]);
    if (discount) rows.push(['Discount', '-' + money(discount)]);
    rows.push(['Order total', money(payable)]);
    if (Number.isSafeInteger(m.paidNowPoisha) && m.paidNowPoisha > 0)
      rows.push(['Paid or collected so far', money(m.paidNowPoisha)]);
    if (Number.isSafeInteger(m.refundPendingPoisha) && m.refundPendingPoisha > 0)
      rows.push(['Refund pending', money(m.refundPendingPoisha)]);
    const due = m.dueOnDeliveryPoisha;
    return `<dl class="bz-pot-ledger">
      ${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
      ${Number.isSafeInteger(due) ? `<div class="bz-pot-due"><dt>Cash due on delivery</dt><dd>${esc(money(due))}</dd></div>` : ''}
    </dl>${m.paidNowReason ? `<p class="bz-pot-meta" style="margin-block-start:var(--bz-space-4)">${esc(m.paidNowReason)}</p>` : ''}`;
  }

  function parcelEvents(order, parcel) {
    const events = [{ id: 'placed', kind: 'placed', at: order.placedAt, source: 'system' }];
    const known = (order.timeline || []).filter((t) =>
      ['confirmed', 'handed-to-courier', 'out-for-delivery', 'delivered'].includes(t.status)
      && Date.parse(t.at) <= Date.parse(parcel.statusAt));
    for (const t of known) {
      if (events.some((e) => e.kind === t.status)) continue;
      events.push({ id: t.status, kind: t.status, at: t.at, source: mapSource(t.source) });
    }
    const statusKind = {
      'in-transit': 'in-transit', delivered: 'delivered',
      'out-for-delivery': 'out-for-delivery', 'label-created': 'label-created',
      'delivery-attempt-failed': 'attempt-failed',
    }[parcel.status];
    if (statusKind && !events.some((e) => e.kind === statusKind && e.at === parcel.statusAt)) {
      const ev = { id: 'status-' + statusKind, kind: statusKind, at: parcel.statusAt, source: mapSource(parcel.source) };
      if (statusKind === 'attempt-failed') ev.reason = 'recipient-unavailable';
      events.push(ev);
    }
    return events.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  }

  function timelineFor(order, parcel, index, opts = {}) {
    const el = componentOrError('order-timeline', 'bz-order-timeline');
    if (el.tagName !== 'BZ-ORDER-TIMELINE') return el;
    const linesTotal = parcel.lines.reduce((sum, l) => sum + l.lineTotalPoisha, 0);
    const parcelTotal = linesTotal + parcel.deliveryPoisha;
    const status = parcel.status === 'delivery-attempt-failed' ? 'delivery-failed' : parcel.status;
    const attrs = {
      'entity-id': `${order.id}-parcel-${index + 1}`,
      journey: opts.journey || 'delivery',
      status: opts.status || status,
      'status-at': parcel.statusAt,
      'status-source': mapSource(parcel.source),
      'updated-at': order.updatedAt,
      'last-checked-at': demoNowIso(),
      now: demoNowIso(),
      'heading-level': '4',
      currency: 'BDT',
    };
    if (!opts.journey || opts.journey === 'delivery') {
      if (order.etaRange && !['delivered', 'cancelled'].includes(parcel.status)) {
        attrs['eta-earliest'] = order.etaRange.from;
        attrs['eta-latest'] = order.etaRange.to;
        /* No eta-basis or eta-updated-at: demo data does not state
           provenance, so the component says the estimate time is not
           recorded instead of the host inventing one. */
      }
      if (parcel.trackingId) attrs['tracking-id'] = parcel.trackingId;
      if (parcel.status === 'delivered') {
        const m = order.money || {};
        attrs['total-poisha'] = String(parcelTotal);
        if (m.dueOnDeliveryPoisha === 0 && m.paidNowPoisha >= m.payablePoisha) {
          /* Paid in full before delivery: no COD collection is claimed. */
          attrs['payment-method'] = 'prepaid';
          attrs['due-on-delivery-poisha'] = '0';
          attrs['paid-poisha'] = String(parcelTotal);
        } else {
          /* Demo data states this parcel was collected on delivery. */
          attrs['payment-method'] = 'cod';
          attrs['due-on-delivery-poisha'] = String(parcelTotal);
          attrs['paid-poisha'] = '0';
          attrs['collected-poisha'] = String(parcelTotal);
          attrs['collected-at'] = parcel.statusAt;
        }
      } else if (parcel.status !== 'cancelled') {
        attrs['payment-method'] = 'cod';
        attrs['due-on-delivery-poisha'] = String(parcelTotal);
        attrs['paid-poisha'] = '0';
        attrs['total-poisha'] = String(parcelTotal);
      }
      if (status === 'delivery-failed') attrs['attempt-count'] = '1';
    }
    for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null) el.setAttribute(k, v);
    el.events = opts.events || parcelEvents(order, parcel);
    el.actions = opts.actions || [{ key: 'contact-support' }];
    return el;
  }

  function parcelCard(order, parcel, index, opts = {}) {
    const card = document.createElement('article');
    card.className = 'bz-pot-panel bz-pot-parcel';
    const seller = sellerById(parcel.sellerId);
    const lines = parcel.lines.map((l) => {
      const p = productById(l.productId);
      return `<li><span>${esc(p ? p.name : 'Demo item')} × ${esc(fmtCount(l.quantity))}</span>
        <span class="amt">${esc(money(l.lineTotalPoisha))}</span></li>`;
    }).join('');
    card.innerHTML = `<h4>Parcel ${esc(fmtCount(index + 1))} of ${esc(fmtCount(order.parcels.length))}${seller ? ' <span aria-hidden="true">·</span> ' + esc(seller.name) : ''}</h4>
      <ul class="bz-pot-lines">${lines}
        <li><span>Delivery for this parcel</span><span class="amt">${esc(money(parcel.deliveryPoisha))}</span></li>
      </ul>`;
    card.append(timelineFor(order, parcel, index, opts));
    return card;
  }

  function orderView(order, opts = {}) {
    const frag = document.createDocumentFragment();
    const agg = deriveAggregate(order);
    const head = document.createElement('div');
    head.className = 'bz-pot-panel' + (agg.tone ? ' ' + agg.tone : '');
    head.innerHTML = `<div class="bz-pot-agg">
        <span class="bz-pot-status" ${opts.resultHeading ? 'tabindex="-1" data-focus data-result-heading' : ''}>${esc(agg.label)}</span>
        <span class="bz-pot-meta">Order <bdi dir="ltr">${esc(order.displayId)}</bdi> <span aria-hidden="true">·</span> fictional demo order</span>
      </div>
      <p style="margin-block-start:var(--bz-space-4)">${esc(agg.body)}</p>
      <p class="bz-pot-meta" style="margin-block-start:var(--bz-space-4)">Placed ${esc(fmtDhaka(order.placedAt))} <span aria-hidden="true">·</span> Last update ${esc(fmtDhaka(order.updatedAt))} <span aria-hidden="true">·</span> All times Asia/Dhaka</p>
      ${ledgerHtml(order)}`;
    frag.append(head);
    order.parcels.forEach((parcel, i) => frag.append(parcelCard(order, parcel, i, opts.parcelOpts?.(parcel, i) || {})));
    if (opts.extra) frag.append(opts.extra);
    return frag;
  }

  function lookupEl(state) {
    const el = componentOrError('order-lookup', 'bz-order-lookup');
    if (el.tagName !== 'BZ-ORDER-LOOKUP') return el;
    el.setAttribute('order-id-shape', 'DEMO-0000');
    el.setAttribute('support-action', '');
    el.setAttribute('heading-level', '4');
    if (state) el.setAttribute('state', state);
    const note = document.createElement('p');
    note.slot = 'help-extra';
    note.className = 'bz-pot-meta';
    note.textContent = 'Demo order IDs are fictional and are disclosed beside this field in the scenario caption.';
    el.append(note);
    return el;
  }

  function emptyEl(reason, actionId, label, iconKey) {
    const el = componentOrError('empty-state', 'bz-empty-state');
    if (el.tagName !== 'BZ-EMPTY-STATE') return el;
    el.setAttribute('kind', 'orders');
    el.setAttribute('reason', reason);
    el.setAttribute('primary-label', label);
    el.setAttribute('primary-action', actionId);
    el.setAttribute('primary-icon', iconKey);
    el.setAttribute('heading-level', '4');
    if (reason === 'error') el.setAttribute('reference', FAILURE_REFERENCE);
    const detail = document.createElement('p');
    detail.slot = 'detail';
    detail.textContent = reason === 'error'
      ? 'Your order was not changed. This failure says nothing about whether orders exist.'
      : 'Guest lookup below works without an account and does not imply one exists.';
    el.append(detail);
    return el;
  }

  function demoTitle(text) {
    const h = document.createElement('h3');
    h.textContent = text;
    return h;
  }
  function notePanel(html, tone = '') {
    const box = document.createElement('div');
    box.className = 'bz-pot-panel' + (tone ? ' ' + tone : '');
    box.innerHTML = html;
    return box;
  }
  function missingOrder(id) {
    return notePanel(`<h4>${icon('error-cross', 20)} Demo order unavailable</h4>
      <p>The fictional order <code>${esc(id)}</code> is missing from the demo data, so this scenario cannot render honestly. No substitute order has been invented.</p>`, 'danger');
  }

  /* ---------- scenarios ---------- */
  function mountScenario(id) {
    clearTimers();
    demoInner.replaceChildren();
    const scenario = SCENARIOS.find((s) => s.id === id) || SCENARIOS[1];
    captionEl.innerHTML = `<strong>${esc(scenario.label)}.</strong> ${esc(scenario.caption)} ${esc(scenario.proves)}`
      + (id === 'guest-lookup' || id === 'empty-orders' || id === 'status-error'
        ? ` Demo credential pair (fictional): order <bdi dir="ltr">${esc(DEMO_ORDER_ID)}</bdi>, mobile <bdi dir="ltr">${esc(DEMO_PHONE_NATIONAL)}</bdi>. Change either one and the failure is identical.`
        : '');
    $('[data-code-title]').textContent = `order-tracking / ${id} (skeleton)`;
    $('[data-code]').textContent = snippetFor(id);

    if (demoLoading) {
      demoInner.append(demoTitle('Track your order'),
        notePanel('<p role="status">Loading demo data and components.</p>'));
      return;
    }
    if (demoError || !demo) {
      demoInner.append(demoTitle('Track your order'),
        notePanel(`<h4>${icon('error-cross', 20)} Demo data could not load</h4>
          <p>The fictional demo dataset failed to load, so the live composition cannot mount. This is an error state, not an empty one; the composition, wiring, guidance and code below still apply.</p>
          <p style="margin-block-start:var(--bz-space-5)"><button type="button" class="bz-pot-btn" data-retry-data>${icon('refresh', 18)}Try loading demo data again</button></p>`, 'danger'));
      return;
    }

    if (id === 'guest-lookup') {
      demoInner.append(demoTitle('Track your order'), lookupEl(null));
      const result = document.createElement('div');
      result.dataset.lookupResult = '';
      result.className = 'bz-pot-parcel';
      demoInner.append(result);
    } else if (id === 'in-transit') {
      const order = orderById('demo-o02');
      demoInner.append(demoTitle('Your order'));
      demoInner.append(order ? orderView(order) : missingOrder('demo-o02'));
    } else if (id === 'exception-delayed') {
      const order = orderById('demo-o04');
      demoInner.append(demoTitle('Your order'));
      if (!order) demoInner.append(missingOrder('demo-o04'));
      else demoInner.append(orderView(order, {
        parcelOpts: () => ({ actions: [{ key: 'reschedule', primary: true }, { key: 'contact-support' }] }),
        extra: notePanel(`<h4>${icon('clock', 20)} What happens next</h4>
          <p>The rider could not reach the recipient on ${esc(fmtDhaka(order.parcels[0].statusAt))}. The parcel is held for another attempt; the expected range is now ${esc(fmtDhakaDate(order.etaRange.from))} to ${esc(fmtDhakaDate(order.etaRange.to))}. Cash due is unchanged at ${esc(money(order.money.dueOnDeliveryPoisha))}. Rescheduling is a host flow: this demo simulates the intent and books nothing.</p>`, 'warn'),
      }));
    } else if (id === 'delivered-returns') {
      const order = orderById('demo-o03');
      demoInner.append(demoTitle('Your order'));
      if (!order) demoInner.append(missingOrder('demo-o03'));
      else {
        const rw = order.returnWindow || {};
        demoInner.append(orderView(order, {
          parcelOpts: () => ({ actions: [{ key: 'request-return' }, { key: 'contact-support' }] }),
          extra: notePanel(`<h4>${icon('box', 20)} Return window</h4>
            <p>Returns are ${rw.eligible ? 'open' : 'closed'} for this fictional order until <strong>${esc(fmtDhaka(rw.endsAt))}</strong>. Return delivery cost is borne by the ${esc(rw.costBearer || 'host-stated party')}. Remedy: ${esc(rw.remedy || 'stated by the host before purchase.')}</p>
            <p class="bz-pot-meta" style="margin-block-start:var(--bz-space-4)">These terms are host facts rendered beside the timeline. The return-flow component is deferred in this build, so requesting a return here is a simulated intent only.</p>`),
        }));
      }
    } else if (id === 'refund-journey') {
      const order = orderById('demo-o05');
      demoInner.append(demoTitle('Your order'));
      if (!order) demoInner.append(missingOrder('demo-o05'));
      else {
        const refund = order.refund || {};
        const clocks = (refund.clocks || []).map((c) =>
          `<li>${esc(c.stage.replaceAll('-', ' '))}: ${esc(fmtDhaka(c.at))}</li>`).join('');
        const extra = notePanel(`<h4>${icon('shield-check', 20)} Refund clocks and destination</h4>
          <p>Refund of ${esc(money(order.money.refundCompletedPoisha))} to ${esc(refund.destinationMasked || 'a masked destination')}. No PIN is asked for anywhere in this composition; a host that asks for one on this page is misusing the pattern.</p>
          <ol class="bz-pot-clocks">${clocks}</ol>`);
        const parcel = order.parcels[0];
        const head = document.createElement('div');
        head.className = 'bz-pot-panel';
        head.innerHTML = `<div class="bz-pot-agg"><span class="bz-pot-status">Cancelled, refund completed</span>
          <span class="bz-pot-meta">Order <bdi dir="ltr">${esc(order.displayId)}</bdi> <span aria-hidden="true">·</span> fictional demo order</span></div>
          <p style="margin-block-start:var(--bz-space-4)">Placed ${esc(fmtDhaka(order.placedAt))}. Advance paid ${esc(money(order.money.advancePaidPoisha))}; cash due on delivery ${esc(money(order.money.dueOnDeliveryPoisha))}. All times Asia/Dhaka.</p>`;
        demoInner.append(head);
        const tl = componentOrError('order-timeline', 'bz-order-timeline');
        if (tl.tagName === 'BZ-ORDER-TIMELINE') {
          const sent = (refund.clocks || []).find((c) => c.stage === 'refund-sent');
          const done = (refund.clocks || []).find((c) => c.stage === 'refund-completed');
          tl.setAttribute('entity-id', order.id + '-refund');
          tl.setAttribute('journey', 'refund');
          tl.setAttribute('status', 'refund-received');
          tl.setAttribute('status-at', done?.at || parcel.statusAt);
          tl.setAttribute('status-source', 'system');
          tl.setAttribute('now', demoNowIso());
          tl.setAttribute('last-checked-at', demoNowIso());
          tl.setAttribute('refund-destination-label', refund.destinationMasked || 'Masked destination (demo)');
          tl.setAttribute('refund-clock-trigger', 'cancellation');
          tl.setAttribute('refund-clock-at', String(parcel.statusAt).slice(0, 10));
          tl.setAttribute('heading-level', '4');
          tl.events = [
            ...(sent ? [{ id: 'refund-sent', kind: 'refund-sent', at: sent.at, source: 'system' }] : []),
            ...(done ? [{ id: 'refund-received', kind: 'refund-received', at: done.at, source: 'system' }] : []),
          ];
          tl.actions = [{ key: 'contact-support' }];
          const card = document.createElement('article');
          card.className = 'bz-pot-panel bz-pot-parcel';
          card.innerHTML = '<h4>Refund journey</h4>';
          card.append(tl);
          demoInner.append(card);
        } else demoInner.append(tl);
        demoInner.append(extra);
      }
    } else if (id === 'empty-orders') {
      demoInner.append(demoTitle('Your orders'),
        emptyEl('first-run', 'track-order', 'Track an order', 'search'),
        lookupEl(null));
      const result = document.createElement('div');
      result.dataset.lookupResult = '';
      result.className = 'bz-pot-parcel';
      demoInner.append(result);
    } else if (id === 'status-error') {
      demoInner.append(demoTitle('Your orders'),
        emptyEl('error', 'retry-tracking', 'Try again', 'refresh'),
        lookupEl('network-error'));
      const result = document.createElement('div');
      result.dataset.lookupResult = '';
      result.className = 'bz-pot-parcel';
      demoInner.append(result);
    }
    updateReadout();
  }

  /* ---------- simulated host wiring ---------- */
  demoEl.addEventListener('bz-order-lookup-submit', (event) => {
    const lookup = event.target;
    const detail = event.detail || {};
    /* Class D pair: compared in memory only. Never logged, never
       written to the URL, attributes, storage or the event log. */
    const matched = detail.orderId === DEMO_ORDER_ID && detail.phone === DEMO_PHONE_CANONICAL;
    logEvent('bz-order-lookup-submit',
      'orderId and phone values withheld by contract.',
      `Simulated host is checking; verdict after ${SIM_MS} milliseconds.`);
    if (lookup.setAttribute) lookup.setAttribute('state', 'submitting');
    later(() => {
      if (!demoInner.contains(lookup)) return;
      if (!matched) {
        /* Enumeration-proof: identical state and reference for a wrong
           order number, a wrong mobile, or both. */
        lookup.setAttribute('reference', FAILURE_REFERENCE);
        lookup.setAttribute('state', 'not-matched');
        logEvent('bz-order-lookup-submit', 'Host verdict applied.',
          'Host set state="not-matched" with the cause-independent reference. The alert is identical for every credential cause.');
        return;
      }
      lookup.removeAttribute('reference');
      lookup.setAttribute('state', 'idle');
      const order = orderById('demo-o02');
      const slot = demoInner.querySelector('[data-lookup-result]');
      if (slot && order) {
        slot.replaceChildren(orderView(order, { resultHeading: true }));
        slot.querySelector('[data-result-heading]')?.focus({ preventScroll: false });
      }
      logEvent('bz-order-lookup-submit', 'Host verdict applied.',
        'Simulated host matched the demo pair and rendered the fictional order below the lookup.');
      announce('Simulated lookup succeeded. Fictional order shown below.');
    }, SIM_MS);
  });
  demoEl.addEventListener('bz-order-lookup-request', (event) => {
    logEvent('bz-order-lookup-request', `kind=${event.detail?.kind || 'support'}.`,
      'Simulated host would open its support route here; nothing was sent.');
    announce('Simulated support route. Nothing was sent.');
  });
  demoEl.addEventListener('bz-parcel-action', (event) => {
    const d = event.detail || {};
    const responses = {
      reschedule: 'Simulated host would open its slot flow here. No slot is booked in this demo, and the delivery-slot picker is not composed in this build.',
      'request-return': 'Simulated host would start its return flow here. No request was sent; the return terms above are the contract.',
      'contact-support': 'Simulated host would open support for this parcel. Nothing was sent.',
      'contact-seller': 'Simulated host would open seller contact for this parcel. Nothing was sent.',
    };
    logEvent('bz-parcel-action',
      `entityId=${d.entityId || 'unknown'}, journey=${d.journey || 'unknown'}, actionKey=${d.actionKey || 'unknown'}, status=${d.status || 'unknown'}.`,
      responses[d.actionKey] || 'Simulated host received the action intent; parcel data is unchanged until the host confirms.');
    announce(responses[d.actionKey] || 'Simulated host action received.');
  });
  for (const name of ['bz-parcel-tracking-copy', 'bz-parcel-tracking-copy-failed']) {
    demoEl.addEventListener(name, (event) => {
      logEvent(name, `entityId=${event.detail?.entityId || 'unknown'}; tracking ID withheld from detail by contract.`,
        name.endsWith('failed')
          ? 'Host leaves the tracking ID as selectable text.'
          : 'Copy resolved inside the component; no host state change.');
    });
  }
  demoEl.addEventListener('bz-empty-action', (event) => {
    const d = event.detail || {};
    logEvent('bz-empty-action',
      `kind=${d.kind || 'unknown'}, reason=${d.reason || 'unknown'}, tier=${d.tier || 'unknown'}, actionId=${d.actionId || 'none'}.`,
      d.actionId === 'retry-tracking'
        ? `Simulated retry runs for ${SIM_MS} milliseconds, then shows the in-transit scenario.`
        : 'Host routes to guest lookup.');
    if (d.actionId === 'track-order') selectScenario('guest-lookup', { focusDemo: true });
    else if (d.actionId === 'retry-tracking') {
      const empty = event.target;
      empty.setAttribute?.('primary-pending', '');
      later(() => {
        selectScenario('in-transit', { focusDemo: true });
        announce('Simulated retry succeeded. In transit scenario shown.');
      }, SIM_MS);
    }
  });
  for (const name of WATCHED_UNDECLARED) {
    demoEl.addEventListener(name, () => {
      if (!DECLARED_EVENTS.has(name)) {
        logEvent(name, 'Undeclared event - wiring mismatch.',
          'This event is not in the wiring table for this pattern and was not swallowed.', true);
      }
    });
  }
  demoInner.addEventListener('click', async (event) => {
    const retryComponent = event.target.closest?.('[data-retry-component]');
    const retryData = event.target.closest?.('[data-retry-data]');
    if (retryComponent) {
      const slug = retryComponent.dataset.retryComponent;
      try {
        await ensure(slug);
        componentFailures.delete(slug);
        announce(`${slug} loaded. Demo remounted.`);
      } catch {
        announce(`${slug} still could not load.`);
      }
      mountScenario(scenarioId);
    } else if (retryData) {
      await loadDemo();
      mountScenario(scenarioId);
    }
  });

  /* ---------- controls ---------- */
  function selectScenario(id, { focusDemo = false, write = true } = {}) {
    if (!SCENARIOS.some((s) => s.id === id)) return;
    scenarioId = id;
    logEntries = []; logDropped = 0; renderLog();
    for (const chip of $$('[data-scenario]')) {
      const on = chip.dataset.scenario === id;
      chip.setAttribute('aria-pressed', String(on));
      chip.innerHTML = (on ? icon('check', 16) : '') + esc(SCENARIOS.find((s) => s.id === chip.dataset.scenario).label);
    }
    if (write) writeQuery({ scenario: id === DEFAULT_SCENARIO ? null : id });
    mountScenario(id);
    const label = SCENARIOS.find((s) => s.id === id).label;
    announce(`Scenario: ${label}. Event log cleared.`);
    if (focusDemo) $('#bz-pot-demo-h')?.focus({ preventScroll: false });
  }
  for (const chip of $$('[data-scenario]')) {
    chip.addEventListener('click', () => selectScenario(chip.dataset.scenario));
  }
  for (const link of $$('[data-scenario-link]')) {
    link.addEventListener('click', () => {
      selectScenario(link.dataset.scenarioLink, { focusDemo: true });
      writeQuery({ section: 'demo' });
      $('[data-section="demo"]')?.scrollIntoView({ behavior: 'auto' });
    });
  }
  $('[data-reset]').addEventListener('click', () => {
    logEntries = []; logDropped = 0; renderLog();
    mountScenario(scenarioId);
    announce(`Demo reset to ${SCENARIOS.find((s) => s.id === scenarioId).label} scenario.`);
  });

  function applyStage() {
    const stageEl = $('[data-stage]');
    /* The chosen stage width is the demo container inline size itself;
       the frame adds its padding and border around it and scrolls in
       its wrapper when wider than the screen. Never scaled. */
    const frameExtra = 34; /* stage padding 16px x2 + border 1px x2 */
    demoEl.style.inlineSize = stage === 'full' ? '100%' : STAGE_PX[stage] + 'px';
    stageEl.style.inlineSize = stage === 'full' ? '100%' : (STAGE_PX[stage] + frameExtra) + 'px';
    stageEl.style.maxInlineSize = stage === 'full' ? '100%' : 'none';
    for (const btn of $$('[data-stage-btn]')) {
      const on = btn.dataset.stageBtn === stage;
      btn.setAttribute('aria-pressed', String(on));
      btn.innerHTML = (on ? icon('check', 16) : '') + (btn.dataset.stageBtn === 'full' ? 'Full' : STAGE_PX[btn.dataset.stageBtn]);
    }
    updateReadout();
  }
  function updateReadout() {
    const w = Math.round(demoEl.getBoundingClientRect().width);
    const screen = window.innerWidth;
    readoutEl.textContent = stage === 'full'
      ? `Stage ${w}px (full column)`
      : `Stage ${STAGE_PX[stage]}px, demo ${w}px${STAGE_PX[stage] > screen ? `, screen ${screen}px, scrolls` : ''}`;
  }
  for (const btn of $$('[data-stage-btn]')) {
    btn.addEventListener('click', () => {
      stage = btn.dataset.stageBtn;
      writeQuery({ stage: stage === DEFAULT_STAGE ? null : stage });
      applyStage();
      announce(stage === 'full' ? 'Stage width full column applied.' : `Stage width ${STAGE_PX[stage]} pixels applied.`);
    });
  }
  for (const btn of $$('[data-height-btn]')) {
    btn.addEventListener('click', () => {
      heightMode = btn.dataset.heightBtn;
      demoEl.dataset.height = heightMode;
      for (const b of $$('[data-height-btn]')) b.setAttribute('aria-pressed', String(b === btn));
      $('[data-heightcap]').textContent = heightMode === 'viewport'
        ? 'Viewport height: the demo scrolls inside the frame.'
        : 'Full page height, not a viewport: the frame grows to the demo height.';
      announce(heightMode === 'viewport' ? 'Stage height viewport.' : 'Stage height full page, not a viewport.');
      updateReadout();
    });
  }
  for (const btn of $$('[data-goto]')) {
    btn.addEventListener('click', () => {
      const id = btn.dataset.goto;
      writeQuery({ section: id });
      const section = page.querySelector(`[data-section="${id}"]`);
      section?.scrollIntoView({ behavior: 'auto' });
      section?.querySelector('h2')?.focus({ preventScroll: true });
    });
  }
  $('[data-copy]').addEventListener('click', async (event) => {
    const btn = event.currentTarget;
    const label = btn.querySelector('span');
    const text = $('[data-code]').textContent;
    try {
      await navigator.clipboard.writeText(text);
      label.textContent = 'Copied';
      announce('Code copied.');
      later(() => { label.textContent = 'Copy'; }, 2000);
    } catch {
      const range = document.createRange();
      range.selectNodeContents($('[data-code]'));
      const sel = window.getSelection();
      sel.removeAllRanges(); sel.addRange(range);
      label.textContent = 'Copy failed, text selected';
      announce('Copy failed. The code text is selected; copy it manually.');
      later(() => { label.textContent = 'Copy'; }, 3000);
    }
  });

  if (typeof ResizeObserver === 'function') {
    observer = new ResizeObserver(() => { if (alive) updateReadout(); });
    observer.observe(demoEl);
  }
  applyStage();
  mountScenario(scenarioId);

  /* ---------- load demo data and components ---------- */
  let ensure = typeof ctx.ensureComponent === 'function' ? ctx.ensureComponent : null;
  async function loadDemo() {
    demoLoading = true;
    try {
      const mod = await import('../demo.js');
      if (mod.DISCLOSURE?.full) {
        disclosure = 'Live composition. ' + mod.DISCLOSURE.full;
        $('[data-disclosure]').textContent = disclosure;
      }
      if (mod.DISCLOSURE?.demoClock) {
        demoClockCaption = mod.DISCLOSURE.demoClock;
        $('[data-clock]').textContent = demoClockCaption;
      }
      demo = await mod.loadDemoData();
      demoError = null;
    } catch (err) {
      demo = null;
      demoError = err;
    } finally {
      demoLoading = false;
    }
  }
  async function loadComponents() {
    if (!ensure) {
      try {
        const reg = await import('../registry.js');
        ensure = reg.ensureComponent;
      } catch { ensure = null; }
    }
    if (!ensure) {
      for (const c of COMPOSED) componentFailures.add(c.slug);
      return;
    }
    await Promise.allSettled(COMPOSED.map(async (c) => {
      try { await ensure(c.slug); componentFailures.delete(c.slug); }
      catch { componentFailures.add(c.slug); }
    }));
  }
  await Promise.allSettled([loadDemo(), loadComponents()]);
  if (!alive) return () => {};
  mountScenario(scenarioId);
  const section = SECTIONS.includes(query.section) ? query.section : null;
  if (section && section !== 'demo') {
    page.querySelector(`[data-section="${section}"]`)?.scrollIntoView({ behavior: 'auto' });
  }

  return () => {
    alive = false;
    clearTimers();
    observer?.disconnect();
  };
}
export { render as mount };
export default render;
