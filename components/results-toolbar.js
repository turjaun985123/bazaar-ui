/**
 * bz-results-toolbar — count and scope, the mobile filter trigger,
 * and the sort slot on a results surface. The host owns ranking,
 * fetching, the URL, facet state and every number: this component
 * renders the host-supplied count exactly (lakh-grouped, never
 * compacted, never derived from rendered items), the applied-filter
 * badge, and the sponsored and stale disclosure lines, and emits
 * one cancelable bz-filter-open intent from the trigger. It never
 * re-emits bz-sort-change; that event bubbles from the slotted
 * bz-sort-select unchanged. Results are grid-only in v1 (ratified):
 * there is no grid/list toggle, no view slot and no view state.
 *
 * Count honesty: exact and approximate lines require a valid count
 * and a scope (or a host count template that carries its own
 * scope); without either the unavailable line renders, never a
 * bare number and never zero dressed as unknown. Pending shows no
 * number at all, so a previous count is never presented as
 * current, and the spinner appears only after 400ms. Sponsored
 * disclosure names the batch count and placement scope, or
 * presence without a number when the host cannot state the count;
 * contradictory data suppresses the number, never the disclosure.
 * Sponsored insertions exist only in relevance order or a labelled
 * curated rail; removing them on an explicit sort is the host's
 * same-commit duty, and this line still renders if the host
 * declares presence, so a defect is never hidden.
 *
 * Sticky: below shell 1024 only the control row sticks under the
 * compact header; notices scroll away. The host is display:contents
 * so the sticky row's containing block is the results column and
 * the notice lines below it are not trapped in the sticky box.
 * The top toolbar coexists with bottom chrome and is not part of
 * the one-sticky-bar bottom claim protocol; it registers no claim.
 * At shell 1024 and up the row is in flow and the filter trigger
 * is absent. With no bz-shell ancestor the narrow two-row layout
 * renders in flow, never sticky against an unknown header.
 *
 * Controlled, no data defaults, not form-associated. Zero emoji;
 * custom inline SVG icons by key; single file, no imports, no
 * network, no storage, no scroll observer. Bangla strings are
 * unreviewed drafts (BN_REVIEWED=false): they never render until
 * speaker review; bn locale shows labelled English fallback unless
 * the host supplies reviewed strings or label attributes. Numerals
 * are decoupled from language (numerals latn/beng) and apply to
 * prose counts and the badge cap; grouping is lakh grouping in
 * both numeral systems.
 */
/* bz-num v1: numerals/locale pattern, copy verbatim, hash-checked. */
const BZ_BENG = "০১২৩৪৫৬৭৮৯";
const bzDig = (s, sys) => sys === "beng"
  ? String(s).replace(/[0-9]/g, (d) => BZ_BENG[d]) : String(s);
const bzGroup = (s) => {
  s = String(s);
  if (s.length <= 3) return s;
  const tail = s.slice(-3);
  let head = s.slice(0, -3), out = "";
  while (head.length > 2) { out = "," + head.slice(-2) + out; head = head.slice(0, -2); }
  return head + out + "," + tail;
};
const bzMoney = (poisha, sys, colDecimals) => {
  const taka = Math.floor(poisha / 100), rest = poisha % 100;
  let s = bzGroup(taka);
  if (rest !== 0 || colDecimals) s += "." + String(rest).padStart(2, "0");
  return bzDig(s, sys);
};
const bzCount = (n, sys) => bzDig(bzGroup(n), sys);
const bzPct = (reference, amount) =>
  Math.min(99, Number((BigInt(reference) - BigInt(amount)) * 100n / BigInt(reference)));
const bzFold = (s) => String(s).replace(/[\u09E6-\u09EF\u0660-\u0669\u06F0-\u06F9\uFF10-\uFF19]/g, (c) => {
  const n = c.codePointAt(0);
  const base = n >= 0x9E6 && n <= 0x9EF ? 0x9E6
    : n >= 0x660 && n <= 0x669 ? 0x660
    : n >= 0x6F0 && n <= 0x6F9 ? 0x6F0 : 0xFF10;
  return String(n - base);
});
const bzLocale = (el) => {
  const norm = (v) => {
    if (!v) return null;
    const p = String(v).trim().toLowerCase().split(/[-_]/)[0];
    return p === "bn" ? "bn" : p === "en" ? "en" : null;
  };
  return norm(el.getAttribute("locale"))
    || norm(el.closest("[lang]")?.getAttribute("lang"))
    || norm(document.documentElement.getAttribute("lang"))
    || "en";
};
const bzSys = (el, cls, locale) => {
  if (cls === "C") return "latn";
  const n = el.getAttribute("numerals");
  if (n === "latn" || n === "beng") return n;
  return cls === "P" && locale === "bn" ? "beng" : "latn";
};
/* /bz-num v1 */
/* Exact icon bodies from the delivered icon specs (24 grid, 1.8
   stroke). Every key here keeps in RTL: the funnel is symmetric,
   notice icons sit at inline-start, and the spinner arc is a
   rotation marker, not a direction. Hosts never swap keys and
   never pass raw SVG. grid-view and list are deliberately absent:
   results are grid-only in v1 and no toggle renders. */
const ICONS = Object.freeze({
  "filter": '<path d="M4 5h16l-5.8 7v5.8l-4.4 2.2v-8L4 5Z"/>',
  "info-circle": '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
  "warning-triangle": '<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
  "spinner-arc": '<path d="M12 4.4A7.6 7.6 0 1 1 4.4 12"/>',
});
const icon = (key, size) =>
  `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24"`
  + ` fill="none" stroke="currentColor" stroke-width="1.8"`
  + ` stroke-linecap="round" stroke-linejoin="round"`
  + ` aria-hidden="true" focusable="false">${ICONS[key]}</svg>`;
/* bz-strings:begin */
const STRINGS = {
  en: {
    "toolbar.label": "Results controls",
    "toolbar.count": "{count} results {scope}",
    "toolbar.countOne": "{count} result {scope}",
    "toolbar.countZero": "{count} results {scope}",
    "toolbar.countApprox": "About {count} results {scope}",
    "toolbar.countPending": "Counting results",
    "toolbar.countUnavailable": "Result count unavailable",
    "toolbar.filter": "Filters",
    "toolbar.filterActive": "Filters, {n} active",
    "toolbar.filterDisabled": "Filters are unavailable",
    "toolbar.sponsored":
      "Includes {n} sponsored results in relevance order",
    "toolbar.sponsoredOne":
      "Includes {n} sponsored result in relevance order",
    "toolbar.sponsoredCurated":
      "Includes {n} sponsored results in this curated order",
    "toolbar.sponsoredCuratedOne":
      "Includes {n} sponsored result in this curated order",
    "toolbar.sponsoredUnknown": "Includes sponsored results",
    "toolbar.sponsoredUnknownRelevance":
      "Includes sponsored results in relevance order",
    "toolbar.sponsoredUnknownCurated":
      "Includes sponsored results in this curated order",
    "toolbar.stale":
      "Showing previous results; they may not match the current"
      + " filters or sort.",
    "toolbar.fallbackNote":
      "Bangla translation is in review; showing English.",
  },
  /* Draft Bangla, speaker review required; never renders while
     BN_REVIEWED is false (labelled English fallback instead). */
  bn: {
    "toolbar.label": "ফলাফলের নিয়ন্ত্রণ",
    "toolbar.count": "{count}টি ফলাফল {scope}",
    "toolbar.countOne": "{count}টি ফলাফল {scope}",
    "toolbar.countZero": "{count}টি ফলাফল {scope}",
    "toolbar.countApprox": "প্রায় {count}টি ফলাফল {scope}",
    "toolbar.countPending": "ফলাফল গোনা হচ্ছে",
    "toolbar.countUnavailable": "ফলাফলের সংখ্যা পাওয়া যাচ্ছে না",
    "toolbar.filter": "ফিল্টার",
    "toolbar.filterActive": "ফিল্টার, {n}টি চালু",
    "toolbar.filterDisabled": "ফিল্টার পাওয়া যাচ্ছে না",
    "toolbar.sponsored":
      "প্রাসঙ্গিকতার ক্রমে {n}টি স্পনসর করা ফলাফল রয়েছে",
    "toolbar.sponsoredOne":
      "প্রাসঙ্গিকতার ক্রমে {n}টি স্পনসর করা ফলাফল রয়েছে",
    "toolbar.sponsoredCurated":
      "এই সাজানো ক্রমে {n}টি স্পনসর করা ফলাফল রয়েছে",
    "toolbar.sponsoredCuratedOne":
      "এই সাজানো ক্রমে {n}টি স্পনসর করা ফলাফল রয়েছে",
    "toolbar.sponsoredUnknown": "স্পনসর করা ফলাফল রয়েছে",
    "toolbar.sponsoredUnknownRelevance":
      "প্রাসঙ্গিকতার ক্রমে স্পনসর করা ফলাফল রয়েছে",
    "toolbar.sponsoredUnknownCurated":
      "এই সাজানো ক্রমে স্পনসর করা ফলাফল রয়েছে",
    "toolbar.stale":
      "আগের ফলাফল দেখানো হচ্ছে; বর্তমান ফিল্টার বা সাজানোর সঙ্গে"
      + " নাও মিলতে পারে।",
    "toolbar.fallbackNote":
      "বাংলা অনুবাদ পর্যালোচনাধীন; ইংরেজি দেখানো হচ্ছে।",
  },
};
/* bz-strings:end */
const BN_REVIEWED = false;
/* Every component string is attribute-overridable, aria text
   included; label attributes win over the strings catalog, which
   wins over the built-in English defaults. A host count template
   may omit {scope} when it carries its own scope wording; every
   other placeholder set must match the built-in template. */
const LABEL_ATTRS = {
  "toolbar.label": "toolbar-label",
  "toolbar.count": "count-label",
  "toolbar.countOne": "count-one-label",
  "toolbar.countZero": "count-zero-label",
  "toolbar.countApprox": "count-approx-label",
  "toolbar.countPending": "count-pending-label",
  "toolbar.countUnavailable": "count-unavailable-label",
  "toolbar.filter": "filter-label",
  "toolbar.filterActive": "filter-active-label",
  "toolbar.filterDisabled": "filter-disabled-label",
  "toolbar.sponsored": "sponsored-label",
  "toolbar.sponsoredOne": "sponsored-one-label",
  "toolbar.sponsoredCurated": "sponsored-curated-label",
  "toolbar.sponsoredCuratedOne": "sponsored-curated-one-label",
  "toolbar.sponsoredUnknown": "sponsored-unknown-label",
  "toolbar.sponsoredUnknownRelevance":
    "sponsored-unknown-relevance-label",
  "toolbar.sponsoredUnknownCurated":
    "sponsored-unknown-curated-label",
  "toolbar.stale": "stale-label",
  "toolbar.fallbackNote": "fallback-note-label",
};
const COUNT_KEYS = new Set(["toolbar.count", "toolbar.countOne",
  "toolbar.countZero", "toolbar.countApprox"]);
/* Alias block (R-02 applied form): private aliases with light-dark()
   fallbacks carrying canonical seat-85 values. Raw hex lives only
   here. Known limit: explicit theme does not override host-set
   --bz-* tokens on ancestors. */
const CSS = `:host{color-scheme:light;display:contents;
--_surface:var(--bz-surface,light-dark(#FFFDF7,#1E1C1A));
--_surface-raised:var(--bz-surface-raised,light-dark(#FFFEFA,#2E2C28));
--_surface-muted:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));
--_text:var(--bz-text,light-dark(#1D2A23,#F7ECDE));
--_text-muted:var(--bz-text-muted,light-dark(#4C5A50,#CDBFAC));
--_border:var(--bz-border,light-dark(#D9CFB8,#4B463F));
--_border-strong:var(--bz-border-strong,light-dark(#776F5C,#958A7A));
--_primary:var(--bz-primary,light-dark(#09555B,#1DA3C2));
--_primary-soft:var(--bz-primary-soft,light-dark(#DCEEE9,#1E3438));
--_primary-text:var(--bz-primary-text,light-dark(#06444A,#41CBEB));
--_on-primary:var(--bz-on-primary,light-dark(#FFFFFF,#04262B));
--_warning-tint:var(--bz-warning-tint,light-dark(#F6E7C8,#3B2E19));
--_warning-text:var(--bz-warning-text,light-dark(#7A4703,#FFBD54));
--_focus-inner:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));
--_focus-ring:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;
--_sp-1:var(--bz-space-1,0.125rem);--_sp-2:var(--bz-space-2,0.25rem);--_sp-3:var(--bz-space-3,0.375rem);
--_sp-4:var(--bz-space-4,0.5rem);--_sp-5:var(--bz-space-5,0.75rem);
--_sp-6:var(--bz-space-6,1rem);
--_radius-md:var(--bz-radius-md,12px);
--_radius-pill:var(--bz-radius-pill,999px);
--_control-h:var(--bz-control-h,max(44px, 3rem));
--_gutter:var(--bz-gutter,16px);
--_header-h:var(--bz-header-h-compact,61px);
--_z-sticky:var(--bz-z-sticky,100);
--_shadow:var(--bz-shadow-sticky-bottom,0 2px 8px rgb(23 32 28/.08));
--_d1:var(--bz-duration-1,120ms);
--_ease-std:var(--bz-ease-standard,cubic-bezier(.4,0,.2,1));
--_ease-linear:var(--bz-ease-linear,linear);
--_period-spinner:var(--bz-period-spinner,900ms);
font-family:var(--_font);color:var(--_text);letter-spacing:0;text-size-adjust:100%}
@media(prefers-color-scheme:dark){:host{color-scheme:dark;
--_shadow:var(--bz-shadow-sticky-bottom,0 2px 12px rgb(0 0 0/.5))}}
:host([theme="dark"]){color-scheme:dark;
--_shadow:var(--bz-shadow-sticky-bottom,0 2px 12px rgb(0 0 0/.5))}
:host([theme="light"]){color-scheme:light;
--_shadow:var(--bz-shadow-sticky-bottom,0 2px 8px rgb(23 32 28/.08))}
*{box-sizing:border-box}[hidden]{display:none!important}
/* Narrow layout is the default: count row above the control row,
   in flow. Container queries widen and stick it; no viewport
   queries and no overflow hidden, so the focus ring is unclipped. */
.bar{display:flex;flex-direction:column;gap:var(--_sp-4);
align-self:start;padding-block:var(--_sp-4);min-inline-size:0;
font-family:var(--_font);color:var(--_text)}
.count{display:flex;align-items:center;gap:var(--_sp-3);
min-block-size:24px;min-inline-size:0;margin:0;
font-size:.875rem;line-height:1.45;color:var(--_text-muted)}
.count .tx{display:-webkit-box;-webkit-box-orient:vertical;
-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere}
.count .fig{font-weight:600;color:var(--_text);white-space:nowrap;
font-variant-numeric:tabular-nums}
.count:lang(bn){line-height:1.65}
.count .spin{display:inline-flex;flex:none;color:var(--_text-muted);
animation:bzspin var(--_period-spinner) var(--_ease-linear) infinite}
@keyframes bzspin{to{transform:rotate(360deg)}}
.controls{display:flex;gap:var(--_sp-4);min-inline-size:0}
::slotted(bz-sort-select){flex:1 1 0;min-inline-size:0}
.trigger{flex:1 1 0;min-inline-size:0;display:inline-flex;
align-items:center;justify-content:center;gap:var(--_sp-4);
min-block-size:max(44px,var(--_control-h));margin:0;
padding-inline:var(--_sp-6);border:1px solid var(--_border-strong);
border-radius:var(--_radius-md);background:var(--_surface);
color:var(--_text);font:inherit;font-size:.9375rem;line-height:1.45;
font-weight:600;cursor:pointer;
transition:border-color var(--_d1) var(--_ease-std),
background-color var(--_d1) var(--_ease-std),
color var(--_d1) var(--_ease-std)}
.trigger .iw{position:relative;display:inline-flex;flex:none}
.trigger .tl{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.badge{position:absolute;inset-block-start:calc(-1*var(--_sp-3));inset-inline-end:calc(-1*var(--_sp-3));
display:inline-flex;align-items:center;justify-content:center;
min-inline-size:20px;min-block-size:20px;
padding-inline:var(--_sp-2);border-radius:var(--_radius-pill);
background:var(--_primary);color:var(--_on-primary);
box-shadow:0 0 0 2px var(--_surface-raised);
font-size:.6875rem;line-height:1;font-weight:700;
font-variant-numeric:tabular-nums;pointer-events:none}
@media(hover:hover) and (pointer:fine){
.trigger:not(:disabled):hover{border-color:var(--_primary);
background:var(--_primary-soft);color:var(--_primary-text)}}
.trigger:not(:disabled):active{border-color:var(--_primary);
background:var(--_primary-soft);transform:scale(.97)}
.trigger:focus-visible{border-color:var(--_primary);outline:none;
box-shadow:0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring)}
.trigger:disabled{background:var(--_surface-muted);
border-color:var(--_border);color:var(--_text-muted);
cursor:not-allowed}
.ic{flex:none}
.notices{display:flex;flex-direction:column;gap:var(--_sp-4);
margin-block:var(--_sp-4) var(--_sp-6);min-inline-size:0;
font-family:var(--_font)}
.note{display:flex;align-items:flex-start;gap:var(--_sp-4);margin:0;
padding:var(--_sp-4) var(--_sp-5);border-radius:var(--_radius-md);
min-block-size:40px;font-size:.875rem;line-height:1.5;
color:var(--_text);overflow-wrap:anywhere}
.note .ic{margin-block-start:calc(var(--_sp-1)/2)}
.note.info{background:var(--_primary-soft)}
.note.info .ic{color:var(--_primary-text)}
.note.warn{background:var(--_warning-tint)}
.note.warn .ic{color:var(--_warning-text)}
.note:lang(bn){line-height:1.65}
.reason{margin:0;font-size:.8125rem;line-height:1.5;
color:var(--_text-muted);overflow-wrap:anywhere}
.reason:lang(bn){line-height:1.65}
.bn{margin:0 0 var(--_sp-6);font-size:.8125rem;line-height:1.5;
color:var(--_text-muted);font-family:var(--_font)}
@container bz-shell (max-width:1023px){
.bar{position:sticky;inset-block-start:var(--_header-h);
z-index:var(--_z-sticky);background:var(--_surface-raised);
border-block-end:1px solid var(--_border);box-shadow:var(--_shadow);
margin-inline:calc(-1 * var(--_gutter));
padding-inline:max(var(--_gutter),env(safe-area-inset-left),
env(safe-area-inset-right))}}
@container bz-shell (min-width:768px){
.bar{flex-direction:row;align-items:center;gap:var(--_sp-6);
min-block-size:64px}
.count{flex:1 1 auto}
.controls{flex:none;align-items:center}
.trigger{flex:none;min-inline-size:144px}
::slotted(bz-sort-select){flex:0 1 320px;min-inline-size:240px;
max-inline-size:320px}}
@container bz-shell (min-width:1024px){
.bar{background:transparent;border-block-end:none;box-shadow:none;
margin-inline:0;padding-inline:0}
.bar.gap{margin-block-end:var(--_sp-6)}
.trigger{display:none}}
:host(.bz-paused) .spin,:host(.bz-paused) .spin .ic,:host(.bz-paused) .skel i{animation-play-state:paused}
@media(prefers-reduced-motion:reduce){:host{--_d1:0ms}
.trigger{transition:none}
.trigger:not(:disabled):active{transform:none}
.count .spin{animation:none}}
:host([motion="reduce"]){--_d1:0ms}
:host([motion="reduce"]) .trigger{transition:none}
:host([motion="reduce"]) .trigger:not(:disabled):active{transform:none}
:host([motion="reduce"]) .count .spin{animation:none}
@media(forced-colors:active){
:host{color-scheme:light dark}
.bar{background:Canvas;border-block-end:1px solid ButtonBorder;
box-shadow:none}
.count,.count .fig,.reason,.bn{color:CanvasText}
.trigger{background:ButtonFace;color:ButtonText;
border-color:ButtonBorder;box-shadow:none}
.trigger:disabled{background:Canvas;color:GrayText;
border-color:GrayText}
.badge{background:Highlight;color:HighlightText;
border:1px solid Highlight;box-shadow:none}
.note{background:Canvas;color:CanvasText;
border:1px solid CanvasText}
.note .ic{color:CanvasText}
.trigger:focus-visible{outline:3px solid Highlight;
outline-offset:2px;box-shadow:none}
.count .spin{animation:none;color:CanvasText}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
`;
const ATTRS = [
  "count", "count-state", "scope", "active-filter-count",
  "filter-trigger", "filter-expanded", "filter-disabled", "filter-disabled-reason",
  "sponsored", "sponsored-count", "sponsored-scope", "stale",
  "scope-id", "locale", "numerals", "theme",
  "motion", "lang", "toolbar-label", "count-label",
  "count-one-label", "count-zero-label", "count-approx-label", "count-pending-label",
  "count-unavailable-label", "filter-label", "filter-active-label", "filter-disabled-label",
  "sponsored-label", "sponsored-one-label", "sponsored-curated-label", "sponsored-curated-one-label",
  "sponsored-unknown-label", "sponsored-unknown-relevance-label", "sponsored-unknown-curated-label", "stale-label",
  "fallback-note-label",
];
const PROPS = {
  countState: "count-state", scope: "scope",
  filterDisabledReason: "filter-disabled-reason",
  sponsoredScope: "sponsored-scope", scopeId: "scope-id",
  locale: "locale", numerals: "numerals", theme: "theme",
  motion: "motion",
  toolbarLabel: "toolbar-label", countLabel: "count-label",
  countOneLabel: "count-one-label",
  countZeroLabel: "count-zero-label",
  countApproxLabel: "count-approx-label",
  countPendingLabel: "count-pending-label",
  countUnavailableLabel: "count-unavailable-label",
  filterLabel: "filter-label",
  filterActiveLabel: "filter-active-label",
  filterDisabledLabel: "filter-disabled-label",
  sponsoredLabel: "sponsored-label",
  sponsoredOneLabel: "sponsored-one-label",
  sponsoredCuratedLabel: "sponsored-curated-label",
  sponsoredCuratedOneLabel: "sponsored-curated-one-label",
  sponsoredUnknownLabel: "sponsored-unknown-label",
  sponsoredUnknownRelevanceLabel: "sponsored-unknown-relevance-label",
  sponsoredUnknownCuratedLabel: "sponsored-unknown-curated-label",
  staleLabel: "stale-label",
  fallbackNoteLabel: "fallback-note-label",
};
const BOOL_PROPS = {
  filterTrigger: "filter-trigger",
  filterExpanded: "filter-expanded",
  filterDisabled: "filter-disabled",
  sponsored: "sponsored", stale: "stale",
};
const COUNT_PROPS = {
  count: "count", activeFilterCount: "active-filter-count",
  sponsoredCount: "sponsored-count",
};
const isId = (v) => typeof v === "string" && v !== ""
  && !/\s/.test(v) && v.length <= 128;
/* Count parser: a non-negative integer as a digit string, or null
   for absent and invalid alike. Negative, fractional, exponential
   and empty values are invalid data and render as absent, never
   as zero. The string form is kept so grouping stays exact at any
   magnitude; nothing is compacted. */
function parseCount(raw) {
  if (raw === null || raw === undefined) return null;
  const s = bzFold(String(raw).trim());
  if (!/^\d+$/.test(s)) return null;
  return s.replace(/^0+(?=\d)/, "");
}

class BzResultsToolbar extends HTMLElement {
  static get observedAttributes() { return ATTRS; }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._strings = null;
    this._spinTimer = null;
    this._spinOn = false;
    this._usedFallback = false;
    this._hasSort = false;
    this._pre = {};
    for (const p of [...Object.keys(PROPS), ...Object.keys(BOOL_PROPS),
      ...Object.keys(COUNT_PROPS), "strings"])
      if (Object.hasOwn(this, p)) { this._pre[p] = this[p]; delete this[p]; }
    const style = document.createElement("style");
    style.textContent = CSS;
    const bar = document.createElement("div");
    bar.className = "bar";
    bar.setAttribute("role", "group");
    bar.innerHTML =
      `<p class="count"><span class="tx"></span>`
      + `<span class="spin" hidden>${icon("spinner-arc", 16)}</span></p>`
      + `<div class="controls">`
      + `<button class="trigger" type="button" aria-haspopup="dialog"`
      + ` aria-expanded="false" hidden>`
      + `<span class="iw">${icon("filter", 20)}`
      + `<span class="badge" aria-hidden="true" hidden></span></span>`
      + `<span class="tl">${STRINGS.en["toolbar.filter"]}</span></button>`
      + `<slot name="sort"></slot></div>`;
    const notices = document.createElement("div");
    notices.className = "notices";
    notices.innerHTML =
      `<p class="note warn stale" hidden>`
      + `${icon("warning-triangle", 20)}<span class="ntx"></span></p>`
      + `<p class="note info spons" hidden>`
      + `${icon("info-circle", 20)}<span class="ntx"></span></p>`
      + `<p class="reason" id="freason" hidden></p>`;
    const bn = document.createElement("p");
    bn.className = "bn";
    bn.hidden = true;
    this.shadowRoot.append(style, bar, notices, bn);
    this.$ = {
      bar, notices, bn,
      count: bar.querySelector(".count"),
      tx: bar.querySelector(".tx"),
      spin: bar.querySelector(".spin"),
      controls: bar.querySelector(".controls"),
      trigger: bar.querySelector(".trigger"),
      badge: bar.querySelector(".badge"),
      tl: bar.querySelector(".tl"),
      stale: notices.querySelector(".stale"),
      staleTx: notices.querySelector(".stale .ntx"),
      spons: notices.querySelector(".spons"),
      sponsTx: notices.querySelector(".spons .ntx"),
      reason: notices.querySelector(".reason"),
      slot: bar.querySelector("slot"),
    };
    /* One delegated listener; the trigger is a real button, so
       Enter and Space are native and no keys are intercepted. */
    this.shadowRoot.addEventListener("click", (e) => this._click(e));
    this.$.slot.addEventListener("slotchange", () => {
      this._hasSort = this.$.slot.assignedElements().length > 0;
      if (this.isConnected) this._render();
    });
  }
  _watchVisibility() {
    this._io?.disconnect();
    if (typeof IntersectionObserver === "undefined") return;
    this._io = new IntersectionObserver((es) => {
      this.classList.toggle("bz-paused",
        !es[0].isIntersecting || document.hidden);
    });
    this._io.observe(this);
  }
  connectedCallback() {
    this._watchVisibility();
    for (const [p, v] of Object.entries(this._pre)) this[p] = v;
    this._pre = {};
    this._hasSort = this.$.slot.assignedElements().length > 0;
    this._render();
  }
  disconnectedCallback() { this._io?.disconnect(); this._stopSpin(); }
  attributeChangedCallback(name) {
    if (!this.isConnected || name === "theme" || name === "motion")
      return;
    this._render();
  }
  get strings() { return this._strings; }
  set strings(v) {
    this._strings = v && typeof v === "object" ? { ...v } : null;
    if (this.isConnected) this._render();
  }
  /* Resolve a template: label attribute, then strings catalog,
     then reviewed Bangla, then the English default. Returns the
     template plus whether the host supplied it, because a host
     count template may carry its own scope. */
  _tpl(key) {
    const base = STRINGS.en[key] || key;
    const ph = (x) => [...String(x).matchAll(/\{(\w+)\}/g)]
      .map((m) => m[1]).sort().join(",");
    const ok = (x) => {
      if (typeof x !== "string" || !x) return false;
      if (ph(x) === ph(base)) return true;
      /* Host count templates may omit {scope} only. */
      return COUNT_KEYS.has(key)
        && ph(x) === ph(base).replace(",scope", "").replace("scope,", "");
    };
    const attr = LABEL_ATTRS[key] && this.getAttribute(LABEL_ATTRS[key]);
    if (ok(attr)) return { tpl: attr, host: true };
    const o = this._strings?.[key];
    if (ok(o)) return { tpl: o, host: true };
    if (bzLocale(this) === "bn" && BN_REVIEWED)
      return { tpl: STRINGS.bn[key] || base, host: false };
    if (bzLocale(this) === "bn") this._usedFallback = true;
    return { tpl: base, host: false };
  }
  _t(key, vars = {}) {
    return this._tpl(key).tpl
      .replace(/\{(\w+)\}/g, (_, x) => vars[x] ?? "");
  }
  _model() {
    const state = this.getAttribute("count-state");
    const count = parseCount(this.getAttribute("count"));
    const scope = this.getAttribute("scope")?.trim() || null;
    const active = parseCount(this.getAttribute("active-filter-count"));
    const sponsCount = parseCount(this.getAttribute("sponsored-count"));
    const sponsScope = this.getAttribute("sponsored-scope");
    const sponsPresent = this.hasAttribute("sponsored")
      || (sponsCount !== null && sponsCount !== "0");
    return {
      state: ["exact", "approximate", "pending", "unavailable"]
        .includes(state) ? state : "unavailable",
      count, scope, active,
      trigger: this.hasAttribute("filter-trigger"),
      expanded: this.hasAttribute("filter-expanded"),
      filterDisabled: this.hasAttribute("filter-disabled"),
      filterReason:
        this.getAttribute("filter-disabled-reason")?.trim() || null,
      sponsPresent, sponsCount,
      sponsScope: sponsScope === "relevance"
        || sponsScope === "curated" ? sponsScope : null,
      stale: this.hasAttribute("stale"),
      hasData: this.hasAttribute("count")
        || this.hasAttribute("count-state") || scope !== null
        || this.hasAttribute("filter-trigger") || sponsPresent
        || this.hasAttribute("stale") || this._hasSort,
    };
  }
  _stopSpin() {
    if (this._spinTimer !== null) clearTimeout(this._spinTimer);
    this._spinTimer = null;
    this._spinOn = false;
  }
  /* Spinner follows the pending text only after 400ms, so fast
     responses never flash it; the text acknowledges immediately. */
  _syncSpin(pending) {
    if (!pending) { this._stopSpin(); return; }
    if (this._spinOn || this._spinTimer !== null) return;
    this._spinTimer = setTimeout(() => {
      this._spinTimer = null;
      this._spinOn = true;
      if (this.isConnected) this._render();
    }, 400);
  }
  /* Fill a line from a template, wrapping the figure placeholder
     in a styled bdi and the scope in a bdi, with host words as
     text nodes only. */
  _fill(el, tpl, vars, figKey, scopeLang) {
    const nodes = [];
    for (const part of tpl.split(/(\{\w+\})/g)) {
      const m = /^\{(\w+)\}$/.exec(part);
      if (!m) {
        if (part) nodes.push(document.createTextNode(part));
        continue;
      }
      const val = vars[m[1]] ?? "";
      if (m[1] === figKey) {
        const b = document.createElement("bdi");
        b.className = "fig";
        b.textContent = val;
        nodes.push(b);
      } else if (m[1] === "scope") {
        const b = document.createElement("bdi");
        if (scopeLang) b.lang = scopeLang;
        b.textContent = val;
        nodes.push(b);
      } else if (val) {
        nodes.push(document.createTextNode(val));
      }
    }
    el.replaceChildren(...nodes);
  }
  _render() {
    const m = this._model();
    const loc = bzLocale(this);
    const sys = bzSys(this, "P", loc);
    const $ = this.$;
    this._usedFallback = false;
    /* Empty toolbar: no count data, no trigger, no slotted sort
       renders nothing and takes no layout space. */
    $.bar.hidden = !m.hasData;
    $.bar.setAttribute("aria-label", this._t("toolbar.label"));
    /* Count line. A numbered line needs a valid count and a scope,
       unless the host template carries its own scope wording. */
    let key = "toolbar.countUnavailable";
    let vars = {};
    if (m.state === "pending") {
      key = "toolbar.countPending";
    } else if ((m.state === "exact" || m.state === "approximate")
      && m.count !== null) {
      const k = m.state === "approximate" ? "toolbar.countApprox"
        : m.count === "0" ? "toolbar.countZero"
        : m.count === "1" ? "toolbar.countOne" : "toolbar.count";
      const { tpl, host } = this._tpl(k);
      if (m.scope !== null || (host && !tpl.includes("{scope}"))) {
        key = k;
        vars = { count: bzCount(m.count, sys), scope: m.scope ?? "" };
      }
    }
    const countTpl = this._tpl(key).tpl;
    this._fill($.tx, countTpl, vars, "count", loc);
    $.count.hidden = !m.hasData;
    this._syncSpin(m.state === "pending" && m.hasData);
    $.spin.hidden = !(m.state === "pending" && this._spinOn);
    /* Filter trigger: plain visible word always, badge carries the
       capped figure visually, the name carries the exact count. */
    $.controls.hidden = !m.trigger && !this._hasSort;
    $.trigger.hidden = !m.trigger;
    $.trigger.disabled = m.filterDisabled;
    $.trigger.setAttribute("aria-expanded",
      m.expanded ? "true" : "false");
    $.tl.textContent = this._t("toolbar.filter");
    const activeN = m.active === null ? null : Number(m.active);
    const showBadge = m.trigger && !m.filterDisabled
      && activeN !== null && activeN > 0;
    $.badge.hidden = !showBadge;
    if (showBadge)
      $.badge.textContent = bzDig(activeN > 99 ? "99+" : m.active, sys);
    if (activeN !== null && activeN > 0)
      $.trigger.setAttribute("aria-label", this._t(
        "toolbar.filterActive", { n: bzCount(m.active, sys) }));
    else $.trigger.removeAttribute("aria-label");
    /* Disabled reason: host words, or the generic template, as
       adjacent text joined by aria-describedby. */
    const showReason = m.trigger && m.filterDisabled;
    $.reason.hidden = !showReason;
    if (showReason) {
      $.reason.textContent = m.filterReason
        || this._t("toolbar.filterDisabled");
      $.trigger.setAttribute("aria-describedby", "freason");
    } else {
      $.trigger.removeAttribute("aria-describedby");
    }
    $.reason.lang = m.filterReason ? loc
      : (loc === "bn" && this._usedFallback ? "en" : loc);
    /* Stale line, then sponsored disclosure, in notice-stack order.
       Neither is dismissible and neither sticks. */
    $.stale.hidden = !m.stale;
    if (m.stale) $.staleTx.textContent = this._t("toolbar.stale");
    let sponsKey = null;
    let sponsVars = {};
    if (m.sponsPresent) {
      const numbered = m.sponsScope !== null
        && m.sponsCount !== null && m.sponsCount !== "0";
      if (numbered) {
        const one = m.sponsCount === "1";
        sponsKey = m.sponsScope === "curated"
          ? (one ? "toolbar.sponsoredCuratedOne"
            : "toolbar.sponsoredCurated")
          : (one ? "toolbar.sponsoredOne" : "toolbar.sponsored");
        sponsVars = { n: bzCount(m.sponsCount, sys) };
      } else if (m.sponsScope === "relevance") {
        sponsKey = "toolbar.sponsoredUnknownRelevance";
      } else if (m.sponsScope === "curated") {
        sponsKey = "toolbar.sponsoredUnknownCurated";
      } else {
        sponsKey = "toolbar.sponsoredUnknown";
      }
    }
    $.spons.hidden = sponsKey === null;
    if (sponsKey !== null)
      this._fill($.sponsTx, this._tpl(sponsKey).tpl, sponsVars, "n");
    const anyNotice = m.stale || sponsKey !== null || showReason;
    $.notices.hidden = !anyNotice;
    $.bar.classList.toggle("gap", !anyNotice);
    /* Labelled English fallback: chrome language is named honestly
       and the note renders below the notices, never in the bar. */
    const chromeLang = loc === "bn" && this._usedFallback ? "en" : loc;
    $.bar.lang = chromeLang;
    $.notices.lang = chromeLang;
    if (m.scope !== null) $.count.lang = chromeLang;
    const showNote = loc === "bn" && this._usedFallback && m.hasData;
    $.bn.hidden = !showNote;
    $.bn.lang = "en";
    if (showNote) $.bn.textContent = this._t("toolbar.fallbackNote");
  }
  _click(e) {
    if (!e.composedPath().includes(this.$.trigger)) return;
    const m = this._model();
    if (!m.trigger || m.filterDisabled) return;
    /* One cancelable intent per activation; the host opens the
       sheet, records this trigger as invoker, and the panel does
       not emit a second bz-filter-open for the same open. */
    this.dispatchEvent(new CustomEvent("bz-filter-open", {
      bubbles: true, composed: true, cancelable: true,
      detail: {
        scopeId: isId(this.getAttribute("scope-id"))
          ? this.getAttribute("scope-id") : null,
        origin: "trigger",
        activeFilterCount: m.active === null
          ? null : Number(m.active),
      },
    }));
  }
}
for (const [prop, attr] of Object.entries(PROPS)) {
  Object.defineProperty(BzResultsToolbar.prototype, prop, {
    configurable: true, enumerable: true,
    get() {
      if (prop === "scopeId") {
        const v = this.getAttribute(attr);
        return isId(v) ? v : null;
      }
      if (prop === "countState") {
        const v = this.getAttribute(attr);
        return ["exact", "approximate", "pending", "unavailable"]
          .includes(v) ? v : "unavailable";
      }
      if (prop === "sponsoredScope") {
        const v = this.getAttribute(attr);
        return v === "relevance" || v === "curated" ? v : null;
      }
      return this.getAttribute(attr);
    },
    set(v) {
      if (v === null || v === undefined) this.removeAttribute(attr);
      else this.setAttribute(attr, String(v));
    },
  });
}
for (const [prop, attr] of Object.entries(BOOL_PROPS)) {
  Object.defineProperty(BzResultsToolbar.prototype, prop, {
    configurable: true, enumerable: true,
    get() { return this.hasAttribute(attr); },
    set(v) { this.toggleAttribute(attr, !!v); },
  });
}
for (const [prop, attr] of Object.entries(COUNT_PROPS)) {
  Object.defineProperty(BzResultsToolbar.prototype, prop, {
    configurable: true, enumerable: true,
    get() {
      const v = parseCount(this.getAttribute(attr));
      return v === null ? null : Number(v);
    },
    set(v) {
      if (v === null || v === undefined) this.removeAttribute(attr);
      else this.setAttribute(attr, String(v));
    },
  });
}
if (!customElements.get("bz-results-toolbar"))
  customElements.define("bz-results-toolbar", BzResultsToolbar);
