/**
 * bz-sort-select — the one sort control: a real native <select> in
 * shadow DOM, never a custom listbox, segmented sort or sort pills.
 * It slots into bz-results-toolbar (a later BUILD seat) or stands
 * alone as a form field; the vocabulary and honesty rules apply on
 * every surface. Results are grid-only in v1 (ratified): there is
 * no grid/list toggle here and no view state to keep in sync.
 *
 * Closed vocabulary: relevance, best-selling, price-asc, price-desc,
 * rating, newest, plus custom- extension values with a mandatory
 * description. The host owns ranking, sort keys, tie-breaks,
 * sponsored insertion, fetching and the URL. Sponsored insertions
 * exist only inside relevance order or a labelled curated rail and
 * never inside an explicit sort; this component renders no sponsored
 * content and its disclosure lives in the host notice stack, so an
 * explicit sort can never smuggle paid position into the order.
 *
 * Controlled, no data defaults: the legacy built-in options and the
 * relevance value default are deleted. Absent, empty or unparseable
 * options render the unavailable state; a schema-invalid menu
 * (duplicate values, missing labels, unknown values, mismatched
 * price bases) renders the invalid-options error; an absent or
 * unlisted value renders the invalid-value error with a placeholder,
 * never the first option. A shopper choice emits exactly one
 * bz-sort-change {scopeId, value, previousValue, origin}; re-selecting
 * the current value emits nothing, and if the host does not echo the
 * new value during dispatch the select reverts to the controlled
 * value. Programmatic value sets, patches and popstate emit nothing.
 *
 * Form-associated: submits the canonical value, validates through
 * ElementInternals anchored to the internal select, resets to the
 * host-declared initial value. Rendering is patch-in-place: the
 * select node, its focus and its open popup survive option and
 * value patches. Zero emoji; custom inline SVG icons by key; single
 * file, no imports, no network, no storage. Bangla strings are
 * unreviewed drafts (BN_REVIEWED=false): they never render until
 * speaker review; bn locale shows labelled English fallback unless
 * the host supplies reviewed strings or label attributes. Numerals
 * are decoupled from language (numerals latn/beng) and apply to
 * digits in host labels/descriptions; sort values never localise.
 * variant: loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay; absent/unknown=default.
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
   stroke). Sort flips in RTL (bars anchor at reading-start, arrow
   at reading-end); chevron-down, error-cross and the spinner keep.
   Hosts never swap keys and never pass raw SVG. */
const ICONS = Object.freeze({
  "sort": '<path d="M4 6h9M4 12h7M4 18h5"/>'
    + '<path d="M18 5v13M14.5 14.5L18 18l3.5-3.5"/>',
  "chevron-down": '<path d="M6 9.5l6 6 6-6"/>',
  "error-cross": '<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/>'
    + '<path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
  "spinner-arc": '<path d="M12 4.4A7.6 7.6 0 1 1 4.4 12"/>',
});
const ICON_FLIP = new Set(["sort"]);
const icon = (key, size) =>
  `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24"`
  + ` fill="none" stroke="currentColor" stroke-width="1.8"`
  + ` stroke-linecap="round" stroke-linejoin="round"`
  + ` aria-hidden="true" focusable="false"`
  + `${ICON_FLIP.has(key) ? " data-flip" : ""}>${ICONS[key]}</svg>`;
/* bz-strings:begin */
const STRINGS = {
  en: {
    "sort.label": "Sort by",
    "sort.unavailable": "Sorting is unavailable",
    "sort.disabledOption": "{label}, {reason}",
    "sort.unavailableReason": "unavailable",
    "sort.error": "Sort order could not be applied",
    "sort.error.invalidValue":
      "The requested sort order is not available. Choose a sort order.",
    "sort.error.invalidOptions": "Sort options are unavailable.",
    "sort.error.fetchFailed":
      "Sorting failed. Results are still in the previous order.",
    "sort.loading": "Loading sorted results",
    "sort.required": "Choose a sort order",
    "sort.fallbackNote":
      "Bangla translation is in review; showing English.",
  },
  /* Draft Bangla, speaker review required; never renders while
     BN_REVIEWED is false (labelled English fallback instead). */
  bn: {
    "sort.label": "সাজান",
    "sort.unavailable": "সাজানো যাচ্ছে না",
    "sort.disabledOption": "{label}, {reason}",
    "sort.unavailableReason": "পাওয়া যাচ্ছে না",
    "sort.error": "সাজানোর ক্রম প্রয়োগ করা যায়নি",
    "sort.error.invalidValue":
      "চাওয়া সাজানোর ক্রম পাওয়া যাচ্ছে না। একটি ক্রম বেছে নিন।",
    "sort.error.invalidOptions": "সাজানোর বিকল্প পাওয়া যাচ্ছে না।",
    "sort.error.fetchFailed":
      "সাজানো ব্যর্থ হয়েছে। ফলাফল আগের ক্রমেই আছে।",
    "sort.loading": "সাজানো ফলাফল লোড হচ্ছে",
    "sort.required": "একটি সাজানোর ক্রম বেছে নিন",
    "sort.fallbackNote":
      "বাংলা অনুবাদ পর্যালোচনাধীন; ইংরেজি দেখানো হচ্ছে।",
  },
};
/* bz-strings:end */
const BN_REVIEWED = false;
/* Every component string is attribute-overridable, aria text
   included; label attributes win over the strings catalog, which
   wins over the built-in English defaults. */
const LABEL_ATTRS = {
  "sort.label": "label",
  "sort.unavailable": "unavailable-label",
  "sort.disabledOption": "disabled-option-label",
  "sort.unavailableReason": "unavailable-reason-label",
  "sort.error": "error-label",
  "sort.error.invalidValue": "invalid-value-label",
  "sort.error.invalidOptions": "invalid-options-label",
  "sort.error.fetchFailed": "fetch-failed-label",
  "sort.loading": "loading-label",
  "sort.required": "required-label",
  "sort.fallbackNote": "fallback-note-label",
};
/* Alias block (R-02 applied form): private aliases with light-dark()
   fallbacks carrying canonical seat-85 values. Raw hex lives only
   here. Known limit: explicit theme does not override host-set
   --bz-* tokens on ancestors. */
const CSS = `:host{color-scheme:light;display:block;min-inline-size:0;
--_surface:var(--bz-surface,light-dark(#FFFDF7,#1E1C1A));
--_surface-muted:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));
--_text:var(--bz-text,light-dark(#1D2A23,#F7ECDE));
--_text-muted:var(--bz-text-muted,light-dark(#4C5A50,#CDBFAC));
--_border:var(--bz-border,light-dark(#D9CFB8,#4B463F));
--_border-strong:var(--bz-border-strong,light-dark(#776F5C,#958A7A));
--_primary:var(--bz-primary,light-dark(#09555B,#1DA3C2));
--_primary-soft:var(--bz-primary-soft,light-dark(#DCEEE9,#1E3438));
--_danger:var(--bz-danger,light-dark(#B3261E,#ED412B));
--_danger-text:var(--bz-danger-text,light-dark(#9C1F18,#FF8E80));
--_focus-inner:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));
--_focus-ring:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;
--_sp-1:var(--bz-space-1,0.125rem);--_sp-2:var(--bz-space-2,0.25rem);--_sp-6:var(--bz-space-6,1rem);--_sp-7:var(--bz-space-7,1.25rem);--_sp-3:var(--bz-space-3,0.375rem);
--_sp-4:var(--bz-space-4,0.5rem);--_sp-5:var(--bz-space-5,0.75rem);
--_radius-md:var(--bz-radius-md,12px);
--_control-h:var(--bz-control-h,max(44px, 3rem));
--_d1:var(--bz-duration-1,120ms);
--_ease-std:var(--bz-ease-standard,cubic-bezier(.4,0,.2,1));
--_ease-linear:var(--bz-ease-linear,linear);
--_period-spinner:var(--bz-period-spinner,900ms);
font-family:var(--_font);color:var(--_text);letter-spacing:0;text-size-adjust:100%}
@media(prefers-color-scheme:dark){:host{color-scheme:dark}}
:host([theme="dark"]){color-scheme:dark}
:host([theme="light"]){color-scheme:light}
*{box-sizing:border-box}[hidden]{display:none!important}
.root{display:grid;grid-template-columns:minmax(0,auto) minmax(0,1fr);
column-gap:var(--_sp-4);row-gap:var(--_sp-2);align-items:center}
.lab{overflow-wrap:anywhere;font-size:.875rem;line-height:1.45;font-weight:600;color:var(--_text-muted)}
.field{position:relative;display:block;min-inline-size:0}
.lead,.trail{position:absolute;inset-block-start:50%;translate:0 -50%;
display:flex;pointer-events:none;color:var(--_text-muted)}
.lead{inset-inline-start:var(--_sp-5)}
.trail{inset-inline-end:var(--_sp-5)}
.ic{flex:none}
.ic[data-flip]:dir(rtl){transform:scaleX(-1)}
.trail .spin{animation:bzspin var(--_period-spinner) var(--_ease-linear) infinite}
@keyframes bzspin{to{transform:rotate(360deg)}}
select{appearance:none;-webkit-appearance:none;inline-size:100%;
min-inline-size:0;min-block-size:var(--_control-h);margin:0;
padding-block:var(--_sp-4);
padding-inline-start:calc(var(--_sp-5) + var(--_sp-7) + var(--_sp-4));
padding-inline-end:calc(var(--_sp-5) + var(--_sp-6) + var(--_sp-4));
border:1px solid var(--_border-strong);border-radius:var(--_radius-md);
background:var(--_surface);color:var(--_text);font:inherit;
font-size:max(1rem,1rem);line-height:1.5;font-weight:600;
white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer;
transition:border-color var(--_d1) var(--_ease-std),
background-color var(--_d1) var(--_ease-std)}
select:lang(bn){line-height:1.65}
select:disabled{background:var(--_surface-muted);border-color:var(--_border);
color:var(--_text-muted);cursor:not-allowed}
.field.off .lead,.field.off .trail{color:var(--_text-muted)}
@media(hover:hover) and (pointer:fine){
.field:not(.off):hover select{border-color:var(--_primary)}
.field:not(.off):hover .lead,.field:not(.off):hover .trail{color:var(--_text)}}
.field:not(.off):active select{border-color:var(--_primary);
background:var(--_primary-soft)}
select:focus-visible{border-color:var(--_primary);outline:none;
box-shadow:0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring)}
.field.err select{border-color:var(--_danger);
box-shadow:inset 0 0 0 1px var(--_danger)}
.field.err select:focus-visible{box-shadow:inset 0 0 0 1px var(--_danger),
0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring)}
.hint,.bn{grid-column:2;display:flex;align-items:flex-start;gap:var(--_sp-3);
margin:0;font-size:.8125rem;line-height:1.5;color:var(--_text-muted)}
.hint{min-block-size:20px}
.hint.err{color:var(--_danger-text);font-weight:600}
.hint .ic{flex:none;margin-block-start:var(--_sp-1)}
.hint:lang(bn),.bn:lang(bn),.lab:lang(bn){line-height:1.65}
.vh{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;
clip-path:inset(50%);white-space:nowrap}
/* In the toolbar below shell 768 the label is visually hidden: the
   sort icon plus current value carry the visible meaning and the
   accessible name still begins with the label. Standalone selects
   keep their visible label at every width. */
@container bz-shell (max-width:767px){
:host(.in-toolbar) .lab{position:absolute;inline-size:1px;block-size:1px;
overflow:hidden;clip-path:inset(50%);white-space:nowrap}
:host(.in-toolbar) .field,:host(.in-toolbar) .hint,
:host(.in-toolbar) .bn{grid-column:1/-1}}
:host(.bz-paused) .spin,:host(.bz-paused) .spin .ic,:host(.bz-paused) .skel i{animation-play-state:paused}
@media(prefers-reduced-motion:reduce){:host{--_d1:0ms}
select{transition:none}.trail .spin{animation:none}}
:host([motion="reduce"]){--_d1:0ms}
:host([motion="reduce"]) select{transition:none}
:host([motion="reduce"]) .trail .spin{animation:none}
@media(forced-colors:active){
:host{color-scheme:light dark}
select{background:Field;color:FieldText;border-color:ButtonBorder;
box-shadow:none}
select:disabled{background:Canvas;color:GrayText;border-color:GrayText}
.field.err select{border:2px solid CanvasText;box-shadow:none}
.lab,.hint,.bn,.lead,.trail{color:CanvasText}
.hint.err{color:CanvasText}
select:focus-visible{outline:3px solid Highlight;outline-offset:2px;
box-shadow:none}
.trail .spin{animation:none}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
/* Design variants: .root[data-variant] marker; default above
   unchanged. Chrome only; native option popup keeps OS design. */
.root{--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-sand:#FFE7CF;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-amber-dark:#E08A00;--_v-gold-pale:#FFF3CF;--_v-mint-soft:#BFE0D6;--_accent:var(--bz-accent,#F0A202);}
.root.dv{position:relative;padding:var(--_sp-5);border-radius:20px;grid-template-columns:minmax(0,1fr);row-gap:var(--_sp-3);box-shadow:0 20px 44px color-mix(in srgb,var(--_v-ink) 28%,transparent)}
.root.dv .lab{font-size:.8125rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase}
.root.dv select{min-block-size:56px;padding-block:var(--_sp-4);padding-inline-start:calc(var(--_sp-6) + var(--_sp-7) + var(--_sp-5));padding-inline-end:calc(var(--_sp-5) + var(--_sp-7) + var(--_sp-3));border-width:2px;font-size:1rem;font-weight:700;transition:transform var(--_d1) var(--_ease-std)}
.root.dv .lead{inline-size:36px;block-size:36px;inset-inline-start:var(--_sp-4);align-items:center;justify-content:center;transition:transform var(--_d1) var(--_ease-std)}
.root.dv .trail{inline-size:30px;block-size:30px;inset-inline-end:var(--_sp-3);align-items:center;justify-content:center;transition:transform var(--_d1) var(--_ease-std)}
.root.dv .field:focus-within .lead,.root.dv .field:focus-within .trail{transform:scale(1.08)}
.root.dv .hint,.root.dv .bn{grid-column:1/-1}
@container bz-shell (min-width:900px){.root.dv{padding:var(--_sp-6);row-gap:var(--_sp-4)}
.root.dv:not(.dv-premium-river) .lab{font-size:.875rem}.root.dv select{min-block-size:60px;font-size:1.0625rem}
.root.dv-rickshaw-art{padding-block-start:calc(var(--_sp-6) + var(--_sp-5))}.root.dv-deal-machine{padding:var(--_sp-5)}}
.dv-loud-bazaar{background:linear-gradient(180deg,var(--_v-cream),var(--_v-mint-soft));border:2px solid var(--_primary);border-radius:34px 34px 18px 18px;box-shadow:0 18px 36px color-mix(in srgb,var(--_v-marigold) 42%,transparent);color:var(--_text)}
.dv-loud-bazaar .lab{color:var(--_danger-text)}
.dv-loud-bazaar select{background:linear-gradient(180deg,var(--_v-paper),var(--_v-gold-soft));border-color:var(--_primary);border-radius:999px;color:var(--_text);box-shadow:0 10px 22px color-mix(in srgb,var(--_v-marigold) 38%,transparent)}
.dv-loud-bazaar .lead,.dv-loud-bazaar .field:not(.off):hover .lead{background:var(--_v-marigold);border:2px solid var(--_v-gold);border-radius:50% 50% 12px 12px;color:var(--_danger-text)}
.dv-loud-bazaar .trail,.dv-loud-bazaar .field:not(.off):hover .trail{background:linear-gradient(135deg,var(--_accent),var(--_v-amber-dark));border-radius:50%;color:var(--_danger-text)}
.dv-loud-bazaar .hint,.dv-loud-bazaar .bn{color:var(--_primary)}
.dv-loud-bazaar .field:not(.off):hover select{border-color:var(--_v-pink)}
.dv-loud-bazaar .field:not(.off):active select{border-color:var(--_v-pink);background:var(--_v-gold-soft)}
.dv-loud-bazaar select:focus-visible{outline:3px solid var(--_v-pink);outline-offset:2px;box-shadow:0 10px 22px color-mix(in srgb,var(--_v-marigold) 38%,transparent)}
.dv-premium-river{background:linear-gradient(150deg,color-mix(in srgb,var(--_primary) 82%,var(--_v-night)),color-mix(in srgb,var(--_primary) 52%,var(--_v-night)));border:1px solid color-mix(in srgb,var(--_accent) 44%,transparent);border-radius:8px;box-shadow:0 18px 36px color-mix(in srgb,var(--_v-night) 38%,transparent);color:var(--_v-cream)}
.dv-premium-river .lab{font-family:serif;font-size:1.25rem;font-weight:400;letter-spacing:.01em;text-transform:none;color:var(--_v-cream)}
.dv-premium-river .lab::after{content:"";display:block;inline-size:44px;block-size:2px;margin-block-start:var(--_sp-2);background:var(--_accent)}
.dv-premium-river select{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 55%,transparent);border-radius:4px;color:var(--_v-cream);font-family:serif;font-size:1.0625rem;font-weight:600;letter-spacing:.01em}
.dv-premium-river .lead,.dv-premium-river .field:not(.off):hover .lead{color:var(--_accent)}
.dv-premium-river .trail,.dv-premium-river .field:not(.off):hover .trail{border:1px solid color-mix(in srgb,var(--_accent) 55%,transparent);border-radius:50%;color:var(--_accent)}
.dv-premium-river .hint,.dv-premium-river .bn{color:color-mix(in srgb,var(--_v-cream) 74%,var(--_primary))}
.dv-premium-river .field:not(.off):hover select{border-color:var(--_accent)}
.dv-premium-river .field:not(.off):active select{border-color:var(--_accent);background:color-mix(in srgb,var(--_accent) 18%,transparent)}
.dv-premium-river select:focus-visible{outline:3px solid var(--_accent);outline-offset:3px;box-shadow:none}
.dv-neo-brutal{background:var(--_v-paper);border:3px solid var(--_v-ink);border-radius:0;box-shadow:8px 8px 0 var(--_v-ink);color:var(--_v-ink)}
.dv-neo-brutal .lab{justify-self:start;padding:var(--_sp-2) var(--_sp-3);background:var(--_v-yellow);border:2px solid var(--_v-ink);box-shadow:3px 3px 0 var(--_v-ink);color:var(--_v-ink);letter-spacing:.08em;transform:rotate(-2deg)}
.dv-neo-brutal select{background:var(--_v-blue-soft);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink);color:var(--_v-ink);font-weight:900;letter-spacing:.02em;text-transform:uppercase}
.dv-neo-brutal .lead,.dv-neo-brutal .field:not(.off):hover .lead{inline-size:40px;block-size:100%;inset-inline-start:0;background:var(--_v-yellow);border-inline-end:3px solid var(--_v-ink);color:var(--_v-ink)}
.dv-neo-brutal .trail,.dv-neo-brutal .field:not(.off):hover .trail{background:var(--_v-pink);border:2px solid var(--_v-ink);box-shadow:3px 3px 0 var(--_v-ink);color:var(--_v-cream)}
.dv-neo-brutal .hint{color:var(--_v-ink);font-size:.75rem;font-weight:700;letter-spacing:.06em;text-transform:uppercase}
.dv-neo-brutal .bn{justify-self:start;padding:var(--_sp-2) var(--_sp-3);background:var(--_v-green-soft);border:2px solid var(--_v-ink);color:var(--_v-ink);font-weight:700}
.dv-neo-brutal .field:not(.off):hover select{border-color:var(--_v-ink);box-shadow:7px 7px 0 var(--_v-ink)}
.dv-neo-brutal .field:not(.off):active select{border-color:var(--_v-ink);background:var(--_v-yellow)}
.dv-neo-brutal select:focus-visible{outline:3px solid var(--_v-pink);outline-offset:3px;box-shadow:5px 5px 0 var(--_v-ink)}
.dv-rickshaw-art{background:var(--_v-paper);border:2px solid color-mix(in srgb,var(--_v-green) 45%,transparent);border-radius:20px;padding-block-start:calc(var(--_sp-6) + var(--_sp-4));color:var(--_text)}
.dv-rickshaw-art::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:14px;border-radius:20px 20px 0 0;background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_primary) 78px 104px)}
.dv-rickshaw-art .lab{color:var(--_v-green-dark);letter-spacing:.1em}
.dv-rickshaw-art select{background:linear-gradient(180deg,var(--_v-paper),var(--_v-gold-pale));border:3px dashed color-mix(in srgb,var(--_v-green) 55%,transparent);border-radius:16px;color:var(--_text);box-shadow:0 12px 24px color-mix(in srgb,var(--_v-green) 20%,transparent)}
.dv-rickshaw-art .lead,.dv-rickshaw-art .field:not(.off):hover .lead{background:var(--_v-green);border:2px dashed var(--_v-gold);border-radius:50%;color:var(--_v-cream)}
.dv-rickshaw-art .trail,.dv-rickshaw-art .field:not(.off):hover .trail{background:var(--_v-red);border:2px dashed var(--_v-gold);border-radius:50%;color:var(--_v-cream)}
.dv-rickshaw-art .hint{color:var(--_v-green-dark)}
.dv-rickshaw-art .bn{color:var(--_v-red);font-weight:700}
.dv-rickshaw-art .field:not(.off):hover select{border-color:var(--_v-red)}
.dv-rickshaw-art .field:not(.off):active select{border-color:var(--_v-red);background:var(--_v-gold-soft)}
.dv-rickshaw-art select:focus-visible{outline:3px solid var(--_v-red);outline-offset:2px;box-shadow:0 12px 24px color-mix(in srgb,var(--_v-green) 20%,transparent)}
.dv-swiss-grid{background:var(--_v-paper);border:2px solid var(--_v-ink);border-block-start:8px solid var(--_v-swiss);border-radius:0;box-shadow:8px 8px 0 var(--_v-grey);color:var(--_v-ink)}
.dv-swiss-grid .lab{padding-inline-start:var(--_sp-4);border-inline-start:6px solid var(--_v-swiss);color:var(--_v-ink);font-size:.75rem;font-weight:900;letter-spacing:.14em}
.dv-swiss-grid select{background:var(--_v-paper);border:2px solid var(--_v-ink);border-block-end-width:4px;border-radius:0;color:var(--_v-ink);letter-spacing:-.01em}
.dv-swiss-grid .lead,.dv-swiss-grid .field:not(.off):hover .lead{inline-size:40px;block-size:100%;inset-inline-start:0;background:var(--_v-swiss);color:var(--_v-cream)}
.dv-swiss-grid .trail,.dv-swiss-grid .field:not(.off):hover .trail{background:var(--_v-ink);color:var(--_v-paper)}
.dv-swiss-grid .hint{color:var(--_v-ink);font-size:.75rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
.dv-swiss-grid .bn{color:var(--_v-swiss);font-weight:800}
.dv-swiss-grid .field:not(.off):hover select{border-color:var(--_v-swiss)}
.dv-swiss-grid .field:not(.off):active select{border-color:var(--_v-ink);background:var(--_v-grey)}
.dv-swiss-grid select:focus-visible{outline:3px solid var(--_v-swiss);outline-offset:2px;box-shadow:none}
.dv-night-market{background:linear-gradient(150deg,var(--_v-night),var(--_v-indigo));border:1px solid color-mix(in srgb,var(--_v-violet) 48%,transparent);border-radius:24px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 36%,transparent),0 22px 48px color-mix(in srgb,var(--_v-magenta) 26%,transparent);color:var(--_v-cream)}
.dv-night-market .lab{background:linear-gradient(90deg,var(--_v-lilac),var(--_v-magenta));-webkit-background-clip:text;background-clip:text;color:transparent;font-size:.75rem;letter-spacing:.16em}
.dv-night-market select{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_v-cream) 18%,transparent);border-radius:16px;color:var(--_v-cream);box-shadow:0 0 24px color-mix(in srgb,var(--_v-violet) 30%,transparent)}
.dv-night-market .lead,.dv-night-market .field:not(.off):hover .lead{color:var(--_v-lilac)}
.dv-night-market .trail,.dv-night-market .field:not(.off):hover .trail{background:linear-gradient(135deg,var(--_v-violet),var(--_v-magenta));border-radius:50%;color:var(--_v-cream);box-shadow:0 10px 22px color-mix(in srgb,var(--_v-magenta) 42%,transparent)}
.dv-night-market .hint{color:color-mix(in srgb,var(--_v-cream) 72%,var(--_v-violet))}
.dv-night-market .bn{color:var(--_v-lilac);font-weight:700}
.dv-night-market .field:not(.off):hover select{border-color:var(--_v-magenta)}
.dv-night-market .field:not(.off):active select{border-color:var(--_v-magenta);background:color-mix(in srgb,var(--_v-violet) 36%,transparent)}
.dv-night-market select:focus-visible{outline:3px solid var(--_v-magenta);outline-offset:2px;box-shadow:0 0 28px color-mix(in srgb,var(--_v-magenta) 42%,transparent)}
.dv-deal-machine{background:linear-gradient(160deg,var(--_v-cream2),var(--_v-sand));border:1px solid var(--_v-sand);border-radius:12px;padding:var(--_sp-4);row-gap:var(--_sp-2);box-shadow:0 14px 28px color-mix(in srgb,var(--_v-orange) 22%,transparent);color:var(--_v-ink)}
.dv-deal-machine .lab{color:var(--_v-orange);font-style:italic;font-weight:900;letter-spacing:.06em}
.dv-deal-machine select{min-block-size:52px;background:var(--_v-paper);border-color:var(--_v-orange);border-radius:9px;color:var(--_v-ink);font-weight:800;box-shadow:0 8px 18px color-mix(in srgb,var(--_v-orange) 22%,transparent)}
.dv-deal-machine .lead,.dv-deal-machine .field:not(.off):hover .lead{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));border-radius:10px;color:var(--_v-cream)}
.dv-deal-machine .trail,.dv-deal-machine .field:not(.off):hover .trail{background:var(--_v-yellow);border-radius:50%;color:var(--_v-ink)}
.dv-deal-machine .hint{color:color-mix(in srgb,var(--_v-ink) 74%,var(--_v-orange));font-size:.75rem;font-weight:800;letter-spacing:.05em;text-transform:uppercase}
.dv-deal-machine .bn{color:var(--_v-orange);font-weight:800}
.dv-deal-machine .field:not(.off):hover select{border-color:var(--_v-orange-soft)}
.dv-deal-machine .field:not(.off):active select{border-color:var(--_v-orange);background:var(--_v-sand)}
.dv-deal-machine select:focus-visible{outline:3px solid var(--_v-orange);outline-offset:2px;box-shadow:0 8px 18px color-mix(in srgb,var(--_v-orange) 22%,transparent)}
.dv-soft-clay{background:var(--_v-clay-bg);border:1px solid var(--_v-clay-pale);border-radius:32px;box-shadow:0 20px 40px color-mix(in srgb,var(--_v-clay) 22%,transparent);color:var(--_v-clay-ink)}
.dv-soft-clay .lab{color:var(--_v-clay);letter-spacing:.1em}
.dv-soft-clay select{background:var(--_v-paper);border:1px solid var(--_v-clay-pale);border-radius:999px;color:var(--_v-clay-ink);box-shadow:inset 0 6px 14px color-mix(in srgb,var(--_v-clay) 14%,transparent),0 14px 26px color-mix(in srgb,var(--_v-clay) 18%,transparent)}
.dv-soft-clay .lead,.dv-soft-clay .field:not(.off):hover .lead{background:var(--_v-cream);border-radius:50%;box-shadow:0 8px 18px color-mix(in srgb,var(--_v-clay) 24%,transparent);color:var(--_v-clay)}
.dv-soft-clay .trail,.dv-soft-clay .field:not(.off):hover .trail{background:var(--_v-clay-soft);border-radius:50%;color:var(--_v-clay-ink)}
.dv-soft-clay .hint{color:color-mix(in srgb,var(--_v-clay-ink) 72%,var(--_v-clay-bg))}
.dv-soft-clay .bn{color:var(--_v-clay);font-weight:700}
.dv-soft-clay .field:not(.off):hover select{border-color:var(--_v-clay-soft)}
.dv-soft-clay .field:not(.off):active select{border-color:var(--_v-clay);background:var(--_v-clay-pale)}
.dv-soft-clay select:focus-visible{outline:3px solid var(--_v-clay);outline-offset:2px;box-shadow:0 14px 26px color-mix(in srgb,var(--_v-clay) 22%,transparent)}
.root.dv .field.off{opacity:.6}
.root.dv .field.off select{box-shadow:none}
.root.dv .field.err select{border-color:var(--_danger);box-shadow:inset 0 0 0 1px var(--_danger)}
.root.dv-premium-river .field.err select,.root.dv-night-market .field.err select{border-color:var(--_v-pink-soft);box-shadow:inset 0 0 0 1px var(--_v-pink-soft)}
.root.dv .hint.err{color:var(--_danger-text)}
.root.dv-premium-river .hint.err,.root.dv-night-market .hint.err{color:var(--_v-pink-soft)}
.root.dv-neo-brutal .hint.err{justify-self:start;padding:var(--_sp-2) var(--_sp-3);background:var(--_v-pink-soft);border:2px solid var(--_v-ink);color:var(--_v-red)}
@media(prefers-reduced-motion:reduce){.root.dv select,.root.dv .lead,.root.dv .trail{transition:none}
.root.dv .field:focus-within .lead,.root.dv .field:focus-within .trail{transform:none}}
:host([motion="reduce"]) .root.dv select,:host([motion="reduce"]) .root.dv .lead,:host([motion="reduce"]) .root.dv .trail{transition:none}
:host([motion="reduce"]) .root.dv .field:focus-within .lead,:host([motion="reduce"]) .root.dv .field:focus-within .trail{transform:none}
@media(forced-colors:active){.root.dv{background:Canvas;color:CanvasText;border-color:CanvasText;box-shadow:none}
.root.dv::before{display:none}
.root.dv select{background:Field;color:FieldText;border-color:ButtonBorder;box-shadow:none}
.root.dv select:disabled{background:Canvas;color:GrayText;border-color:GrayText}
.root.dv .field.err select{border:2px solid CanvasText;box-shadow:none}
.root.dv .lab,.root.dv .hint,.root.dv .bn{background:none;-webkit-background-clip:border-box;background-clip:border-box;color:CanvasText;border-color:CanvasText;box-shadow:none}
.root.dv .lead,.root.dv .trail{background:Canvas;color:CanvasText;border-color:CanvasText;box-shadow:none}
.root.dv select:focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
`;
const ATTRS = [
  "value", "options", "label", "hint-placement", "variant",
  "name", "required", "disabled", "disabled-reason",
  "loading", "error", "scope-id", "locale",
  "numerals", "theme", "motion", "lang",
  "unavailable-label", "disabled-option-label", "unavailable-reason-label", "error-label",
  "invalid-value-label", "invalid-options-label", "fetch-failed-label", "loading-label",
  "required-label", "fallback-note-label",
];
const PROPS = {
  hintPlacement: "hint-placement", name: "name",
  disabledReason: "disabled-reason", error: "error", scopeId: "scope-id",
  locale: "locale", numerals: "numerals", theme: "theme",
  motion: "motion",
  unavailableLabel: "unavailable-label",
  disabledOptionLabel: "disabled-option-label",
  unavailableReasonLabel: "unavailable-reason-label",
  errorLabel: "error-label",
  invalidValueLabel: "invalid-value-label",
  invalidOptionsLabel: "invalid-options-label",
  fetchFailedLabel: "fetch-failed-label",
  loadingLabel: "loading-label", requiredLabel: "required-label",
  fallbackNoteLabel: "fallback-note-label",
};
const BOOL_PROPS = new Set(["required", "disabled", "loading"]);
const DESIGN_VARIANTS = ["loud-bazaar", "premium-river", "neo-brutal",
  "rickshaw-art", "swiss-grid", "night-market", "deal-machine", "soft-clay"];
const CANONICAL = new Set(["relevance", "best-selling", "price-asc",
  "price-desc", "rating", "newest"]);
/* Descriptions are required where the label alone cannot name the
   key honestly; relevance (curated or personalised) and newest may
   omit one, and the host description line carries the rest. */
const DESC_REQUIRED = new Set(["best-selling", "price-asc",
  "price-desc", "rating"]);
const CUSTOM_RE = /^custom-[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ERROR_KEYS = {
  "invalid-value": "sort.error.invalidValue",
  "invalid-options": "sort.error.invalidOptions",
  "fetch-failed": "sort.error.fetchFailed",
};
const isId = (v) => typeof v === "string" && v !== ""
  && !/\s/.test(v) && v.length <= 128;

/* Menu validation. Returns {kind:"unavailable"} for absent, empty,
   unparseable or non-array data; {kind:"invalid"} for an array with
   schema failures; {kind:"ok", options:[normalised]} otherwise.
   Option order is host order and is never re-sorted. A disabled
   option without a reason renders enabled rather than inventing a
   reason; an option missing a required description is effectively
   disabled with the unavailable reason. */
function parseMenu(raw) {
  if (!Array.isArray(raw) || raw.length === 0)
    return { kind: "unavailable", options: [] };
  const seen = new Set();
  const options = [];
  let basis = null;
  for (const o of raw) {
    if (!o || typeof o !== "object" || Array.isArray(o))
      return { kind: "invalid", options: [] };
    const value = o.value;
    if (typeof value !== "string" || seen.has(value)
      || (!CANONICAL.has(value) && !CUSTOM_RE.test(value)))
      return { kind: "invalid", options: [] };
    seen.add(value);
    if (typeof o.label !== "string" || !o.label.trim())
      return { kind: "invalid", options: [] };
    if (o.description !== undefined && o.description !== null
      && typeof o.description !== "string")
      return { kind: "invalid", options: [] };
    if (o.disabled !== undefined && typeof o.disabled !== "boolean")
      return { kind: "invalid", options: [] };
    if (o.reason !== undefined && o.reason !== null
      && typeof o.reason !== "string")
      return { kind: "invalid", options: [] };
    const isPrice = value === "price-asc" || value === "price-desc";
    if (isPrice) {
      if (o.priceBasis !== "item" && o.priceBasis !== "landed")
        return { kind: "invalid", options: [] };
      if (basis !== null && basis !== o.priceBasis)
        return { kind: "invalid", options: [] };
      basis = o.priceBasis;
    } else if (o.priceBasis !== undefined && o.priceBasis !== null) {
      return { kind: "invalid", options: [] };
    }
    const description = typeof o.description === "string"
      && o.description.trim() ? o.description : null;
    const descMissing = !description
      && (DESC_REQUIRED.has(value) || CUSTOM_RE.test(value));
    const reason = typeof o.reason === "string" && o.reason.trim()
      ? o.reason : null;
    const hostDisabled = o.disabled === true && reason !== null;
    options.push({
      value, label: o.label, description,
      priceBasis: isPrice ? o.priceBasis : null,
      disabled: hostDisabled || descMissing,
      reason: hostDisabled ? reason : null,
      descMissing: descMissing && !hostDisabled,
    });
  }
  return { kind: "ok", options };
}

class BzSortSelect extends HTMLElement {
  static formAssociated = true;
  static get observedAttributes() { return ATTRS; }
  constructor() {
    super();
    this.attachShadow({ mode: "open", delegatesFocus: true });
    try { this._internals = this.attachInternals(); }
    catch { this._internals = null; }
    this._strings = null;
    this._optionsProp = undefined;
    this._optEls = new Map();
    this._formDisabled = false;
    this._initial = undefined;
    this._spinTimer = null;
    this._spinOn = false;
    this._usedFallback = false;
    this._pre = {};
    for (const p of [...Object.keys(PROPS), ...BOOL_PROPS,
      "value", "options", "label", "strings", "variant"])
      if (Object.hasOwn(this, p)) { this._pre[p] = this[p]; delete this[p]; }
    const style = document.createElement("style");
    style.textContent = CSS;
    const root = document.createElement("div");
    root.className = "root";
    root.dataset.variant = "default";
    root.innerHTML =
      `<label class="lab" for="sel"></label>`
      + `<span class="field"><span class="lead">${icon("sort", 20)}</span>`
      + `<select id="sel"></select>`
      + `<span class="trail"></span></span>`
      + `<p class="hint" id="hint" hidden>`
      + `<span class="hic" hidden>${icon("error-cross", 16)}</span>`
      + `<span class="htx"></span></p>`
      + `<p class="bn" hidden></p>`
      + `<span class="vh" id="load"></span>`;
    this.shadowRoot.append(style, root);
    this.$ = {
      root,
      lab: root.querySelector(".lab"),
      field: root.querySelector(".field"),
      sel: root.querySelector("select"),
      trail: root.querySelector(".trail"),
      hint: root.querySelector(".hint"),
      hic: root.querySelector(".hic"),
      htx: root.querySelector(".htx"),
      bn: root.querySelector(".bn"),
      load: root.querySelector("#load"),
    };
    /* One delegated listener; native select keyboard behaviour is
       the platform's and no keys are intercepted. */
    this.shadowRoot.addEventListener("change", (e) => this._change(e));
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
    if (this._initial === undefined)
      this._initial = this.getAttribute("value");
    this._render();
  }
  disconnectedCallback() { this._io?.disconnect(); this._stopSpin(); }
  attributeChangedCallback(name) {
    if (name === "options") this._optionsProp = undefined;
    if (!this.isConnected || name === "theme" || name === "motion")
      return;
    this._render();
  }
  formDisabledCallback(d) {
    this._formDisabled = !!d;
    if (this.isConnected) this._render();
  }
  /* Reset restores the host-declared initial value, never a
     component default, and emits nothing. */
  formResetCallback() {
    if (this._initial === null || this._initial === undefined)
      this.removeAttribute("value");
    else this.setAttribute("value", this._initial);
    if (this.isConnected) this._render();
  }
  formStateRestoreCallback(state) {
    if (typeof state === "string" && state)
      this.setAttribute("value", state);
    if (this.isConnected) this._render();
  }
  focus(options) { this.$.sel.focus(options); }
  checkValidity() {
    if (this._internals?.checkValidity)
      return this._internals.checkValidity();
    return this._validity().ok;
  }
  reportValidity() {
    if (this._internals?.reportValidity)
      return this._internals.reportValidity();
    const ok = this.checkValidity();
    if (!ok) this.$.sel.focus();
    return ok;
  }
  get strings() { return this._strings; }
  set strings(v) {
    this._strings = v && typeof v === "object" ? { ...v } : null;
    if (this.isConnected) this._render();
  }
  get value() { return this.getAttribute("value"); }
  set value(v) {
    if (v === null || v === undefined) this.removeAttribute("value");
    else this.setAttribute("value", String(v));
  }
  get label() { return this.getAttribute("label") || this._t("sort.label"); }
  set label(v) {
    if (v === null || v === undefined) this.removeAttribute("label");
    else this.setAttribute("label", String(v));
  }
  get variant() {
    const v = this.getAttribute("variant");
    return DESIGN_VARIANTS.includes(v) ? v : "default";
  }
  set variant(v) {
    if (v === null || v === undefined) this.removeAttribute("variant");
    else this.setAttribute("variant", String(v));
  }
  _design() {
    const v = this.getAttribute("variant");
    return DESIGN_VARIANTS.includes(v) ? v : null;
  }
  get options() {
    const raw = this._rawOptions();
    return Array.isArray(raw)
      ? raw.map((o) => (o && typeof o === "object" ? { ...o } : o))
      : null;
  }
  set options(v) {
    this._optionsProp = v === null || v === undefined ? null : v;
    if (this.isConnected) this._render();
  }
  /* Read-only derived: the normalised option for the controlled
     value, or null when absent, unlisted or the menu is not ok. */
  get selectedOption() {
    const m = this._model();
    return m.selected ? { ...m.selected } : null;
  }
  _rawOptions() {
    if (this._optionsProp !== undefined) return this._optionsProp;
    const attr = this.getAttribute("options");
    if (attr === null) return null;
    try { return JSON.parse(attr); } catch { return null; }
  }
  _t(key, vars = {}) {
    const base = STRINGS.en[key] || key;
    const ph = (x) => [...String(x).matchAll(/\{(\w+)\}/g)]
      .map((m) => m[1]).sort().join(",");
    let tpl = null;
    const attr = LABEL_ATTRS[key] && this.getAttribute(LABEL_ATTRS[key]);
    if (typeof attr === "string" && attr && ph(attr) === ph(base))
      tpl = attr;
    if (!tpl) {
      const o = this._strings?.[key];
      if (typeof o === "string" && o && ph(o) === ph(base)) tpl = o;
    }
    if (!tpl && bzLocale(this) === "bn" && BN_REVIEWED)
      tpl = STRINGS.bn[key] || base;
    if (!tpl) {
      tpl = base;
      if (bzLocale(this) === "bn") this._usedFallback = true;
    }
    return tpl.replace(/\{(\w+)\}/g, (_, x) => vars[x] ?? "");
  }
  _model() {
    const menu = parseMenu(this._rawOptions());
    const value = this.getAttribute("value");
    const selected = menu.kind === "ok"
      ? menu.options.find((o) => o.value === value) || null : null;
    const valueValid = !!selected && !selected.disabled;
    const hostError = this.hasAttribute("error")
      ? (this.getAttribute("error") || "").trim() : null;
    let errorCode = null;
    if (menu.kind === "invalid") errorCode = "invalid-options";
    else if (hostError !== null)
      errorCode = ERROR_KEYS[hostError] ? hostError : "generic";
    else if (menu.kind === "ok" && !valueValid)
      errorCode = "invalid-value";
    return {
      menu, value, selected, valueValid, errorCode,
      disabled: this.hasAttribute("disabled") || this._formDisabled
        || menu.kind !== "ok",
      loading: this.hasAttribute("loading"),
      required: this.hasAttribute("required"),
      external: this.getAttribute("hint-placement") === "external",
    };
  }
  _validity(m = this._model()) {
    if (m.required && !m.valueValid)
      return { ok: false, flags: { valueMissing: true },
        message: this._t("sort.required") };
    if (!m.required && m.value !== null && !m.valueValid
      && m.menu.kind === "ok")
      return { ok: false, flags: { customError: true },
        message: this._t("sort.error.invalidValue") };
    return { ok: true, flags: {}, message: "" };
  }
  _stopSpin() {
    if (this._spinTimer !== null) clearTimeout(this._spinTimer);
    this._spinTimer = null;
    this._spinOn = false;
  }
  /* Spinner replaces the chevron only after 400ms of loading, in
     the same reserved slot, so fast responses never flash it. */
  _syncSpin(loading) {
    if (!loading) { this._stopSpin(); return; }
    if (this._spinOn || this._spinTimer !== null) return;
    this._spinTimer = setTimeout(() => {
      this._spinTimer = null;
      this._spinOn = true;
      if (this.isConnected) this._render();
    }, 400);
  }
  _place(parent, nodes) {
    nodes.forEach((node, i) => {
      if (parent.children[i] !== node)
        parent.insertBefore(node, parent.children[i] || null);
    });
    while (parent.children.length > nodes.length)
      parent.lastElementChild.remove();
  }
  _render() {
    const m = this._model();
    const loc = bzLocale(this);
    const sys = bzSys(this, "P", loc);
    const $ = this.$;
    this._usedFallback = false;
    this.classList.toggle("in-toolbar",
      this.assignedSlot?.name === "sort");
    const dv = this._design();
    $.root.dataset.variant = dv ?? "default";
    $.root.className = "root" + (dv ? ` dv dv-${dv}` : "");
    const dig = (s) => bzDig(s, sys);
    /* Label and accessible name: the label element association is
       in-root; no aria-label duplicates visible text. */
    $.lab.textContent = dig(this._t("sort.label"));
    $.sel.lang = loc;
    /* Options patch in place by value; the select node is never
       replaced, so focus and the open popup survive. */
    const nodes = [];
    if (m.menu.kind === "ok" && !m.valueValid) {
      let ph = this._optEls.get("");
      if (!ph) {
        ph = document.createElement("option");
        ph.value = "";
        this._optEls.set("", ph);
      }
      ph.disabled = true;
      ph.textContent = dig(this._t("sort.error"));
      nodes.push(ph);
    }
    if (m.menu.kind === "ok") {
      for (const o of m.menu.options) {
        let el = this._optEls.get(o.value);
        if (!el) {
          el = document.createElement("option");
          el.value = o.value;
          this._optEls.set(o.value, el);
        }
        el.disabled = o.disabled;
        el.textContent = o.disabled
          ? dig(this._t("sort.disabledOption", {
            label: o.label,
            reason: o.reason || this._t("sort.unavailableReason"),
          }))
          : dig(o.label);
        nodes.push(el);
      }
    }
    this._place($.sel, nodes);
    $.sel.value = m.valueValid ? m.value : "";
    $.sel.disabled = m.disabled;
    $.field.classList.toggle("off", m.disabled);
    $.field.classList.toggle("err", m.errorCode !== null);
    if (m.errorCode !== null) $.sel.setAttribute("aria-invalid", "true");
    else $.sel.removeAttribute("aria-invalid");
    if (m.loading) $.sel.setAttribute("aria-busy", "true");
    else $.sel.removeAttribute("aria-busy");
    if (m.required) $.sel.setAttribute("aria-required", "true");
    else $.sel.removeAttribute("aria-required");
    if (m.valueValid) $.sel.title = dig(m.selected.label);
    else if (m.menu.kind === "ok") $.sel.title = dig(this._t("sort.error"));
    else $.sel.removeAttribute("title");
    /* Trailing adornment: chevron, or the spinner arc after 400ms
       of loading. The chevron never rotates on open. */
    this._syncSpin(m.loading && m.menu.kind === "ok" && !m.disabled);
    const trailHtml = m.menu.kind !== "ok" ? "" : this._spinOn
      ? `<span class="spin">${icon("spinner-arc", 16)}</span>`
      : icon("chevron-down", 16);
    if ($.trail._html !== trailHtml) {
      $.trail.innerHTML = trailHtml;
      $.trail._html = trailHtml;
    }
    $.load.textContent = m.loading ? dig(this._t("sort.loading")) : "";
    /* Hint or error, never stacked: the error is the more urgent
       fact and the description returns when it clears. External
       placement renders no line; the host notice stack carries the
       same host words full width and non-sticky. */
    let hintText = "";
    let hintError = false;
    let hintHost = false;
    if (m.errorCode !== null) {
      hintError = true;
      hintText = this._t(ERROR_KEYS[m.errorCode] || "sort.error");
    } else if (m.disabled) {
      const reason = this.getAttribute("disabled-reason")?.trim();
      hintHost = !!reason;
      hintText = reason || this._t("sort.unavailable");
    } else if (m.selected?.description) {
      hintHost = true;
      hintText = m.selected.description;
    }
    const showHint = !m.external;
    $.hint.hidden = !showHint;
    $.hint.classList.toggle("err", hintError);
    $.hic.hidden = !hintError;
    $.htx.textContent = dig(hintText);
    const describedBy = [];
    if (showHint && hintText) describedBy.push("hint");
    if (m.loading) describedBy.push("load");
    if (describedBy.length)
      $.sel.setAttribute("aria-describedby", describedBy.join(" "));
    else $.sel.removeAttribute("aria-describedby");
    const validity = this._validity(m);
    /* Labelled English fallback: chrome language is named honestly
       and the note renders inline; in external placement the host
       notice stack carries the labelling obligation. */
    const chromeLang = loc === "bn" && this._usedFallback ? "en" : loc;
    $.root.lang = chromeLang;
    $.lab.lang = chromeLang;
    $.hint.lang = hintHost ? loc : chromeLang;
    const showNote = loc === "bn" && this._usedFallback && !m.external;
    $.bn.hidden = !showNote;
    $.bn.lang = "en";
    if (showNote) $.bn.textContent = this._t("sort.fallbackNote");
    /* Form value and validity follow the controlled value only. */
    try {
      this._internals?.setFormValue(m.valueValid ? m.value : null);
      if (this._internals?.setValidity) {
        if (validity.ok) this._internals.setValidity({});
        else this._internals.setValidity(validity.flags, validity.message, $.sel);
      }
    } catch { /* internals unavailable: render and emit still work */ }
  }
  _change(e) {
    if (e.target !== this.$.sel) return;
    const m = this._model();
    const next = this.$.sel.value;
    const prev = m.valueValid ? m.value : null;
    const target = m.menu.kind === "ok"
      ? m.menu.options.find((o) => o.value === next) : null;
    if (m.disabled || !target || target.disabled || next === prev) {
      this._render();
      return;
    }
    this.dispatchEvent(new CustomEvent("bz-sort-change", {
      bubbles: true, composed: true, cancelable: false,
      detail: {
        scopeId: isId(this.getAttribute("scope-id"))
          ? this.getAttribute("scope-id") : null,
        value: next, previousValue: prev, origin: "select",
      },
    }));
    /* Controlled echo is the host's veto: if the host did not echo
       the new value during dispatch, paint reverts to the
       controlled value. Focus never moves. */
    this._render();
  }
}
for (const [prop, attr] of Object.entries(PROPS)) {
  Object.defineProperty(BzSortSelect.prototype, prop, {
    configurable: true, enumerable: true,
    get() {
      if (prop === "scopeId") {
        const v = this.getAttribute(attr);
        return isId(v) ? v : null;
      }
      if (prop === "hintPlacement")
        return this.getAttribute(attr) === "external"
          ? "external" : "inline";
      return this.getAttribute(attr);
    },
    set(v) {
      if (v === null || v === undefined) this.removeAttribute(attr);
      else this.setAttribute(attr, String(v));
    },
  });
}
for (const prop of BOOL_PROPS) {
  Object.defineProperty(BzSortSelect.prototype, prop, {
    configurable: true, enumerable: true,
    get() { return this.hasAttribute(prop); },
    set(v) { this.toggleAttribute(prop, !!v); },
  });
}
if (!customElements.get("bz-sort-select"))
  customElements.define("bz-sort-select", BzSortSelect);
