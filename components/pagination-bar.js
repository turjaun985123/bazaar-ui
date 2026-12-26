/**
 * bz-pagination-bar — numbered pagination over one URL-reproducible
 * paginated state model. Infinite scroll is banned in this library;
 * bz-load-more (separate file, later seat) is the other presentation
 * of the same model, never a second state model. This component
 * never loads data, watches position, or mutates host state.
 *
 * Controlled, no data defaults: absent/invalid page renders nothing;
 * page beyond total-pages renders the out-of-range recovery panel
 * and is never clamped. Activation emits cancelable bz-page-change
 * {page, previousPage, totalPages, href}; the host navigates or
 * echoes `page` after loading. With a valid href-template (exactly
 * one {page}) cells are real anchors (crawlable, middle-click,
 * rel prev/next, canonical page-1 query omission); without one they
 * are buttons for embedded surfaces. For no-JS surfaces the host may
 * place fallback anchors as light-DOM children: visible before
 * upgrade, suppressed after (there is no default slot).
 *
 * Forms: fixed-slot window (7 slots, 5 below a 560px bz-shell
 * container; no container means the narrow form), prev/next-only
 * when total-pages is absent and has-next is present (has-next=
 * "false" is the explicit end form), range text alone on a single
 * page, nothing on zero/invalid totals. Approximate counts never
 * render exact range text or a derived last page.
 *
 * Attributes: page, total-pages, total-items, page-size, loaded-count,
 * has-next, count-kind, href-template, label, previous-label,
 * next-label, page-label, range-label, loading, disabled, error,
 * stale, locale, numerals, theme, motion, variant: loud-bazaar|
 * premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay (absent/unknown=default). Properties mirror them plus strings. Slot: error-action.
 * Zero emoji; custom inline SVG icons by key; single file, no
 * imports. Bangla strings are unreviewed drafts: they never render
 * until speaker review; bn locale shows labelled English fallback
 * (lang="en") unless the host supplies reviewed strings/labels.
 * Numerals are decoupled from language (numerals latn/beng);
 * counts use lakh grouping, page numbers are never grouped, and
 * URLs/event details always carry Latin digits.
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
   stroke). Chevrons flip in RTL via the registry rule below; hosts
   never swap keys. Spinner and warning never flip. */
const ICONS = Object.freeze({
  "chevron-left": '<path d="M14.5 6l-6 6 6 6"/>',
  "chevron-right": '<path d="M9.5 6l6 6-6 6"/>',
  "spinner-arc": '<path d="M12 4.4A7.6 7.6 0 1 1 4.4 12"/>',
  "warning-triangle": '<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
});
const ICON_FLIP = new Set(["chevron-left", "chevron-right"]);
const icon = (key, size) =>
  `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24"`
  + ` fill="none" stroke="currentColor" stroke-width="1.8"`
  + ` stroke-linecap="round" stroke-linejoin="round"`
  + ` aria-hidden="true" focusable="false"`
  + `${ICON_FLIP.has(key) ? " data-flip" : ""}>${ICONS[key]}</svg>`;
const esc = (s) => String(s ?? "").replace(/[&<>"]/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
/* bz-strings:begin */
const STRINGS = {
  en: {
    "pagination.nav.name": "Pagination",
    "pagination.previous": "Previous",
    "pagination.previous.name": "Previous page",
    "pagination.previous.boundary": "Previous page, you are on the first page",
    "pagination.previous.reason": "you are on the first page",
    "pagination.next": "Next",
    "pagination.next.name": "Next page",
    "pagination.next.boundary": "Next page, you are on the last page",
    "pagination.next.reason": "you are on the last page",
    "pagination.page": "Page {page}",
    "pagination.current": "Page {page}, current page",
    "pagination.range": "Showing {from}-{to} of {total}",
    "pagination.stale": "Showing previous results",
    "pagination.error": "This page of results could not be loaded",
    "pagination.out.heading": "This page does not exist",
    "pagination.out.body":
      "Page {page} was requested, but there are {totalPages} pages of results.",
    "pagination.out.last": "Go to the last page ({totalPages})",
  },
  /* Draft Bangla, speaker review required; never renders while
     BN_REVIEWED is false (labelled English fallback instead). */
  bn: {
    "pagination.nav.name": "পৃষ্ঠা নির্বাচন",
    "pagination.previous": "আগের",
    "pagination.previous.name": "আগের পৃষ্ঠা",
    "pagination.previous.boundary": "আগের পৃষ্ঠা, আপনি প্রথম পৃষ্ঠায় আছেন",
    "pagination.previous.reason": "আপনি প্রথম পৃষ্ঠায় আছেন",
    "pagination.next": "পরের",
    "pagination.next.name": "পরের পৃষ্ঠা",
    "pagination.next.boundary": "পরের পৃষ্ঠা, আপনি শেষ পৃষ্ঠায় আছেন",
    "pagination.next.reason": "আপনি শেষ পৃষ্ঠায় আছেন",
    "pagination.page": "পৃষ্ঠা {page}",
    "pagination.current": "পৃষ্ঠা {page}, বর্তমান পৃষ্ঠা",
    "pagination.range": "{total}টির মধ্যে {from}-{to} দেখানো হচ্ছে",
    "pagination.stale": "আগের ফলাফল দেখানো হচ্ছে",
    "pagination.error": "ফলাফলের এই পৃষ্ঠা লোড করা যায়নি",
    "pagination.out.heading": "এই পৃষ্ঠাটি নেই",
    "pagination.out.body":
      "{page} নম্বর পৃষ্ঠা চাওয়া হয়েছে, কিন্তু ফলাফলের পৃষ্ঠা আছে {totalPages}টি।",
    "pagination.out.last": "শেষ পৃষ্ঠায় যান ({totalPages})",
  },
};
/* bz-strings:end */
const BN_REVIEWED = false;
const LABEL_ATTRS = {
  "pagination.nav.name": "label",
  "pagination.previous": "previous-label",
  "pagination.next": "next-label",
  "pagination.page": "page-label",
  "pagination.range": "range-label",
};
/* Alias block (R-02 applied form): private aliases with light-dark()
   fallbacks carrying canonical seat-85 values. Raw hex lives only
   here. Known limit: explicit theme does not override host-set
   --bz-* tokens on ancestors. */
const CSS = `:host{color-scheme:light;display:block;
--_surface:var(--bz-surface,light-dark(#FFFDF7,#1E1C1A));
--_muted:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));
--_inset:var(--bz-surface-inset,light-dark(#EAE0C9,#0F0E0C));
--_text:var(--bz-text,light-dark(#1D2A23,#F7ECDE));
--_text-muted:var(--bz-text-muted,light-dark(#4C5A50,#CDBFAC));
--_border-strong:var(--bz-border-strong,light-dark(#776F5C,#958A7A));
--_primary:var(--bz-primary,light-dark(#09555B,#1DA3C2));
--_primary-hover:var(--bz-primary-hover,light-dark(#074A50,#2CBADA));
--_on-primary:var(--bz-on-primary,light-dark(#FFFFFF,#04262B));
--_primary-soft:var(--bz-primary-soft,light-dark(#DCEEE9,#1E3438));
--_primary-text:var(--bz-primary-text,light-dark(#06444A,#41CBEB));
--_danger-text:var(--bz-danger-text,light-dark(#9C1F18,#FF8E80));
--_warning-text:var(--bz-warning-text,light-dark(#7A4703,#FFBD54));
--_warning-tint:var(--bz-warning-tint,light-dark(#F6E7C8,#3B2E19));
--_focus-inner:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));
--_focus-ring:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;
--_sp-2:var(--bz-space-2,0.25rem);--_sp-3:var(--bz-space-3,0.375rem);--_sp-4:var(--bz-space-4,0.5rem);
--_sp-5:var(--bz-space-5,0.75rem);--_sp-6:var(--bz-space-6,1rem);
--_radius-sm:var(--bz-radius-sm,8px);--_radius-md:var(--bz-radius-md,12px);
--_radius-pill:var(--bz-radius-pill,999px);
--_control-h-min:var(--bz-control-h-min,max(44px,2.75rem));
--_d1:var(--bz-duration-1,120ms);
--_ease-std:var(--bz-ease-standard,cubic-bezier(.4,0,.2,1));
--_ease-linear:var(--bz-ease-linear,linear);
--_period-spinner:var(--bz-period-spinner,900ms);--_sp-1:var(--bz-space-1,0.125rem);--_z-base:var(--bz-z-base,0);
font-family:var(--_font);color:var(--_text);letter-spacing:0;text-size-adjust:100%}
@media(prefers-color-scheme:dark){:host{color-scheme:dark}}
:host([theme="dark"]){color-scheme:dark}
:host([theme="light"]){color-scheme:light}
*{box-sizing:border-box}[hidden]{display:none!important}
.wrap{display:flex;flex-direction:column;align-items:center;gap:var(--_sp-4)}
.wrap:focus-visible,.wrap[data-bz-focus-ring]:focus{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.stale{display:inline-flex;align-items:center;gap:var(--_sp-4);align-self:flex-start;padding-block:var(--_sp-3);padding-inline:var(--_sp-5);border-radius:var(--_radius-pill);background:var(--_warning-tint);color:var(--_warning-text);font-size:.8125rem;line-height:1.5;font-weight:600}
.range-row{display:flex;align-items:center;gap:var(--_sp-4);align-self:flex-start;min-block-size:1.25rem}
.range{font-size:.8125rem;line-height:1.5;color:var(--_text-muted);font-variant-numeric:tabular-nums}
.range:lang(bn),.stale:lang(bn){line-height:1.65}
.spin{display:inline-flex;inline-size:16px;block-size:16px;flex:none;color:var(--_text-muted);visibility:hidden}
.spin.on{visibility:visible}
.spin .ic{animation:bzspin var(--_period-spinner) var(--_ease-linear) infinite}
@keyframes bzspin{to{transform:rotate(360deg)}}
nav{display:flex;justify-content:center;max-inline-size:100%}
.strip{display:flex;flex-wrap:wrap;justify-content:center;row-gap:var(--_sp-4);padding:calc(var(--_sp-2) + var(--_sp-1)/2)}
.strip ul{display:flex;flex-wrap:wrap;justify-content:center;row-gap:var(--_sp-4);list-style:none;margin:0;padding:0}
.strip li{display:flex}
.c{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:var(--_sp-4);min-inline-size:44px;min-block-size:var(--_control-h-min);padding-block:var(--_sp-3);padding-inline:var(--_sp-4);margin-inline-start:calc(-1*calc(var(--_sp-1)/2));border:1px solid var(--_border-strong);border-radius:0;background:var(--_surface);color:var(--_text);font:inherit;font-size:.875rem;line-height:1.45;font-variant-numeric:tabular-nums;text-decoration:none;cursor:pointer;transition:background-color var(--_d1) var(--_ease-std),border-color var(--_d1) var(--_ease-std),color var(--_d1) var(--_ease-std)}
.strip>:first-child{margin-inline-start:0;border-start-start-radius:var(--_radius-sm);border-end-start-radius:var(--_radius-sm)}
.strip>:last-child{border-start-end-radius:var(--_radius-sm);border-end-end-radius:var(--_radius-sm)}
.c .num{unicode-bidi:isolate}
.c .lab{display:none;font-weight:600;white-space:normal;text-align:center}
.c .ic{flex:none}
.ic[data-flip]:dir(rtl){transform:scaleX(-1)}
.c.cur{background:var(--_primary);border-color:var(--_primary);color:var(--_on-primary);font-weight:600;cursor:default;z-index:calc(var(--_z-base) + 1)}
.c.cur .num{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:3px}
.c.lbl{cursor:default;font-weight:600;padding-inline:var(--_sp-5)}
.c.off{background:var(--_muted);color:var(--_text-muted);cursor:default}
.c.inert{cursor:default}
.c.ell{min-inline-size:24px;inline-size:24px;padding-inline:0;color:var(--_text-muted);cursor:default;user-select:none}
@media(hover:hover) and (pointer:fine){
a.c:hover,button.c:hover{background:var(--_primary-soft);border-color:var(--_primary);color:var(--_primary-text);z-index:calc(var(--_z-base) + 1)}
.c.cur:hover{background:var(--_primary-hover)}
a.c.inert:hover,button.c.inert:hover{background:var(--_surface);border-color:var(--_border-strong);color:var(--_text)}
a.c.off:hover,button.c.off:hover{background:var(--_muted);color:var(--_text-muted)}}
a.c:active,button.c:active{background:var(--_inset)}
.c:focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner);z-index:calc(var(--_z-base) + 2)}
.err{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:var(--_sp-4);color:var(--_danger-text);font-size:.8125rem;line-height:1.5;font-weight:600;text-align:center}
.err .ic{flex:none}
.out{inline-size:min(100%,480px);padding:var(--_sp-6);border:1px solid var(--_border-strong);border-radius:var(--_radius-md);background:var(--_surface);text-align:start}
.out h2{display:flex;align-items:center;gap:var(--_sp-4);margin:0;font-size:.875rem;line-height:1.45;font-weight:600;color:var(--_danger-text)}
.out p{margin:var(--_sp-4) 0 0;font-size:.875rem;line-height:1.55;color:var(--_text);font-variant-numeric:tabular-nums}
.out .acts{display:flex;align-items:center;flex-wrap:wrap;gap:var(--_sp-5);margin-block-start:var(--_sp-5)}
.recovery{display:inline-flex;align-items:center;min-block-size:var(--_control-h-min);padding-inline:var(--_sp-6);border:1px solid var(--_border-strong);border-radius:var(--_radius-sm);background:var(--_surface);color:var(--_primary-text);font:inherit;font-size:.875rem;font-weight:600;text-decoration:none;cursor:pointer}
.recovery[aria-disabled="true"]{background:var(--_muted);color:var(--_text-muted);cursor:default}
.recovery:focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
::slotted(*){display:inline-flex;align-items:center;min-block-size:var(--_control-h-min)}
@container bz-shell (max-width:359px){.c.ell{min-inline-size:16px;inline-size:16px}}
@container bz-shell (min-width:560px){
.c.end{min-inline-size:96px;padding-inline:var(--_sp-5)}
.c.end .lab{display:inline}}
@container bz-shell (min-width:900px){
.wrap{flex-direction:row;flex-wrap:wrap;justify-content:space-between;column-gap:var(--_sp-6)}
.stale{flex-basis:100%}
.range-row{align-self:center}
nav{margin-inline-start:auto}
.err{flex-basis:100%}
.out{margin-inline:auto}}
:host(.bz-paused) .spin,:host(.bz-paused) .spin .ic,:host(.bz-paused) .skel i{animation-play-state:paused}
@media(prefers-reduced-motion:reduce){:host{--_d1:0ms}.spin .ic{animation:none}.c{transition:none}}
:host([motion="reduce"]){--_d1:0ms}
:host([motion="reduce"]) .spin .ic{animation:none}
:host([motion="reduce"]) .c{transition:none}
@media(forced-colors:active){
.c,.recovery{background:ButtonFace;color:ButtonText;border-color:ButtonBorder}
.c.cur{background:Highlight;color:HighlightText;border-color:Highlight}
.c.off,.c.inert[aria-disabled="true"]{background:Canvas;color:GrayText}
.c.ell,.range{color:CanvasText}
.stale,.out{background:Canvas;color:CanvasText;border:1px solid CanvasText}
.stale{color:CanvasText}
.err,.out h2,.out p{color:CanvasText}
.c:focus-visible,.recovery:focus-visible,.wrap:focus-visible,.wrap[data-bz-focus-ring]:focus{outline:3px solid Highlight;box-shadow:none}}
/* Design variants: .wrap[data-variant] marker; default above
   unchanged. Chrome only; slotted error-action keeps own design. */
.wrap{--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-sand:#FFE7CF;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-mint:#E8F7EE;--_v-mint-soft:#BFE0D6;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;--_v-amber-soft:#FFE3B3;--_v-amber-dark:#E08A00;--_v-gold-pale:#FFF3CF;--_v-gold2:#FFE0A1;--_v-peach-soft:#FFD9C7;--_v-teal-soft:#C7F0EA;--_accent:var(--bz-accent,#F0A202);}
.wrap.dv{position:relative;overflow:hidden;padding:var(--_sp-5) var(--_sp-4);border-radius:20px;box-shadow:0 20px 44px color-mix(in srgb,var(--_v-ink) 28%,transparent)}
.wrap.dv.is-empty{padding:0;border:0;background:transparent;box-shadow:none}
.wrap.dv.is-empty::before{display:none}
.wrap.dv .strip,.wrap.dv .strip ul{gap:var(--_sp-2)}
.wrap.dv .strip{padding:var(--_sp-2);border-radius:18px}
.wrap.dv .c{margin-inline-start:0;min-inline-size:44px;border-radius:14px;font-size:.9375rem;font-weight:700;transition:transform var(--_d1) var(--_ease-std),opacity var(--_d1) var(--_ease-std)}
.wrap.dv .c.ell{min-inline-size:44px;inline-size:auto;background:transparent;border-color:transparent;box-shadow:none}
.wrap.dv .c.off{opacity:.55;box-shadow:none}
.wrap.dv .c .lab{text-transform:uppercase;letter-spacing:.06em;font-size:.75rem}
.wrap.dv .range{font-size:.8125rem;font-weight:700}
.wrap.dv .stale{border-radius:999px}
.wrap.dv .out{border-radius:18px}
.wrap.dv .out h2{color:inherit;font-size:1rem}
.wrap.dv .recovery{border-radius:999px;font-weight:800;transition:transform var(--_d1) var(--_ease-std),opacity var(--_d1) var(--_ease-std)}
.wrap.dv .err{font-weight:700}
.wrap.dv a.c:active,.wrap.dv button.c:active{opacity:.85}
.wrap.dv .c:focus-visible,.wrap.dv .recovery:focus-visible,.wrap.dv:focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px}
.wrap.dv-loud-bazaar{background:var(--_v-cream);color:var(--_text);border:2px solid var(--_primary);border-radius:28px 28px 18px 18px;padding-block-start:calc(var(--_sp-5) + var(--_sp-3))}
.wrap.dv-loud-bazaar::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:10px;background:linear-gradient(90deg,var(--_primary) 0 34%,var(--_accent) 34% 67%,var(--_v-red) 67%)}
.wrap.dv-loud-bazaar .range{color:var(--_v-red);text-transform:uppercase;letter-spacing:.08em}
.wrap.dv-loud-bazaar .strip{background:color-mix(in srgb,var(--_v-mint-soft) 55%,transparent)}
.wrap.dv-loud-bazaar .c{min-inline-size:46px;min-block-size:50px;border:2px solid var(--_primary);border-radius:23px 23px 12px 12px;background:var(--_v-paper);color:var(--_primary-text)}
.wrap.dv-loud-bazaar .c.end{background:linear-gradient(160deg,var(--_primary),var(--_primary-text));color:var(--_v-cream)}
.wrap.dv-loud-bazaar .c:hover:not(.cur):not(.off):not(.ell):not(.inert){background:var(--_v-gold-soft);color:var(--_v-red)}
.wrap.dv-loud-bazaar .c.cur,.wrap.dv-loud-bazaar .c.lbl{background:linear-gradient(180deg,var(--_accent),var(--_v-amber-dark));border-color:var(--_v-red);color:var(--_v-ink);box-shadow:0 10px 20px color-mix(in srgb,var(--_v-marigold) 45%,transparent)}
.wrap.dv-loud-bazaar .c.ell{color:var(--_v-red)}
.wrap.dv-loud-bazaar .stale{background:var(--_v-gold-soft);color:var(--_v-red)}
.wrap.dv-loud-bazaar .err{color:var(--_v-red)}
.wrap.dv-loud-bazaar .out{background:var(--_v-paper);border:2px solid var(--_v-marigold);color:var(--_v-red)}
.wrap.dv-loud-bazaar .recovery{background:var(--_v-marigold);border-color:transparent;color:var(--_v-ink)}
.wrap.dv-loud-bazaar .c:focus-visible,.wrap.dv-loud-bazaar .recovery:focus-visible{outline:3px solid var(--_v-red);outline-offset:2px}
.wrap.dv-premium-river{background:color-mix(in srgb,var(--_primary) 76%,var(--_v-night));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_accent) 44%,transparent);border-radius:8px}
.wrap.dv-premium-river .range{color:var(--_accent);text-transform:uppercase;letter-spacing:.16em;font-size:.75rem}
.wrap.dv-premium-river .spin{color:var(--_accent)}
.wrap.dv-premium-river .strip{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 30%,transparent);border-radius:999px}
.wrap.dv-premium-river .c{min-inline-size:46px;min-block-size:46px;border:1px solid color-mix(in srgb,var(--_accent) 45%,transparent);border-radius:50%;background:transparent;color:var(--_v-cream);font-family:serif;font-size:1.0625rem;font-weight:400}
.wrap.dv-premium-river .c.end{border-radius:999px;color:var(--_accent)}
.wrap.dv-premium-river .c .lab{letter-spacing:.14em}
.wrap.dv-premium-river .c:hover:not(.cur):not(.off):not(.ell):not(.inert){background:color-mix(in srgb,var(--_accent) 18%,transparent);color:var(--_accent)}
.wrap.dv-premium-river .c.cur,.wrap.dv-premium-river .c.lbl{background:linear-gradient(160deg,var(--_accent),var(--_v-gold));border-color:transparent;color:var(--_v-ink);box-shadow:0 12px 26px color-mix(in srgb,var(--_v-marigold) 32%,transparent)}
.wrap.dv-premium-river .c.ell{color:var(--_accent)}
.wrap.dv-premium-river .stale{background:color-mix(in srgb,var(--_v-cream) 10%,transparent);color:var(--_v-gold2)}
.wrap.dv-premium-river .err{color:var(--_v-pink-soft)}
.wrap.dv-premium-river .out{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 40%,transparent);border-radius:8px;color:var(--_v-cream)}
.wrap.dv-premium-river .out h2{font-family:serif;font-weight:400;font-size:1.25rem}
.wrap.dv-premium-river .recovery{background:var(--_accent);border-color:transparent;border-radius:0;color:var(--_v-ink);letter-spacing:.13em;text-transform:uppercase;font-size:.8125rem}
.wrap.dv-premium-river .c:focus-visible,.wrap.dv-premium-river .recovery:focus-visible{outline:3px solid var(--_accent);outline-offset:2px}
.wrap.dv-neo-brutal{background:var(--_v-paper);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:10px 10px 0 var(--_v-ink)}
.wrap.dv-neo-brutal .range{display:inline-block;padding:var(--_sp-1) var(--_sp-3);background:var(--_v-yellow);border:2px solid var(--_v-ink);box-shadow:3px 3px 0 var(--_v-ink);text-transform:uppercase;letter-spacing:.08em;font-weight:900}
.wrap.dv-neo-brutal .strip{border-radius:0}
.wrap.dv-neo-brutal .c{border:3px solid var(--_v-ink);border-radius:0;background:var(--_v-yellow);color:var(--_v-ink);font-weight:900;box-shadow:4px 4px 0 var(--_v-ink)}
.wrap.dv-neo-brutal li:nth-child(2) .c{background:var(--_v-blue-soft)}
.wrap.dv-neo-brutal li:nth-child(3) .c{background:var(--_v-green-soft)}
.wrap.dv-neo-brutal li:nth-child(4) .c{background:var(--_v-pink-soft)}
.wrap.dv-neo-brutal li:nth-child(5) .c{background:var(--_v-lilac-soft)}
.wrap.dv-neo-brutal li:nth-child(6) .c{background:var(--_v-amber-soft)}
.wrap.dv-neo-brutal li:nth-child(7) .c{background:var(--_v-teal-soft)}
.wrap.dv-neo-brutal li:nth-child(8) .c{background:var(--_v-peach-soft)}
.wrap.dv-neo-brutal .c.end{background:var(--_v-pink);color:var(--_v-paper)}
.wrap.dv-neo-brutal .c:hover:not(.cur):not(.off):not(.ell):not(.inert){background:var(--_v-ink);color:var(--_v-yellow)}
.wrap.dv-neo-brutal .c.cur,.wrap.dv-neo-brutal .c.lbl{background:var(--_v-pink);color:var(--_v-paper);transform:rotate(-3deg);box-shadow:5px 5px 0 var(--_v-ink)}
.wrap.dv-neo-brutal .c.ell{color:var(--_v-ink)}
.wrap.dv-neo-brutal .stale{background:var(--_v-pink-soft);color:var(--_v-ink);border:2px solid var(--_v-ink);border-radius:0}
.wrap.dv-neo-brutal .err{color:var(--_v-red);text-transform:uppercase}
.wrap.dv-neo-brutal .out{background:var(--_v-amber-soft);border:3px solid var(--_v-ink);border-radius:0;color:var(--_v-ink);box-shadow:6px 6px 0 var(--_v-ink)}
.wrap.dv-neo-brutal .recovery{background:var(--_v-pink);border:3px solid var(--_v-ink);border-radius:0;color:var(--_v-paper);text-transform:uppercase;box-shadow:5px 5px 0 var(--_v-ink)}
.wrap.dv-neo-brutal .c:focus-visible,.wrap.dv-neo-brutal .recovery:focus-visible{outline:3px solid var(--_v-ink);outline-offset:2px}
.wrap.dv-rickshaw-art{background:var(--_v-paper);color:var(--_text);border:2px solid color-mix(in srgb,var(--_v-green) 45%,transparent);padding-block-start:calc(var(--_sp-6) + var(--_sp-4))}
.wrap.dv-rickshaw-art::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:14px;background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_primary) 78px 104px)}
.wrap.dv-rickshaw-art .range{color:var(--_v-green-dark);text-transform:uppercase;letter-spacing:.08em}
.wrap.dv-rickshaw-art .strip{background:var(--_v-mint);border:2px dashed color-mix(in srgb,var(--_v-green) 40%,transparent);border-radius:999px}
.wrap.dv-rickshaw-art .c{border:3px dashed color-mix(in srgb,var(--_v-green) 55%,transparent);border-radius:50%;background:radial-gradient(circle at 50% 38%,var(--_v-gold-pale),var(--_v-gold-soft));color:var(--_v-green-dark);font-weight:800}
.wrap.dv-rickshaw-art .c.end{border-radius:999px;background:var(--_v-green);border-color:var(--_v-gold);color:var(--_v-cream)}
.wrap.dv-rickshaw-art .c:hover:not(.cur):not(.off):not(.ell):not(.inert){background:var(--_v-gold-soft);border-color:var(--_v-red);color:var(--_v-red)}
.wrap.dv-rickshaw-art .c.cur,.wrap.dv-rickshaw-art .c.lbl{background:var(--_v-red);border-style:solid;border-color:var(--_v-paper);color:var(--_v-cream);box-shadow:0 12px 24px color-mix(in srgb,var(--_v-red) 34%,transparent)}
.wrap.dv-rickshaw-art .c.ell{color:var(--_v-red)}
.wrap.dv-rickshaw-art .stale{background:var(--_v-mint);color:var(--_v-green-dark)}
.wrap.dv-rickshaw-art .err{color:var(--_v-red)}
.wrap.dv-rickshaw-art .out{background:var(--_v-gold-pale);border:3px dashed color-mix(in srgb,var(--_v-red) 45%,transparent);color:var(--_v-green-dark)}
.wrap.dv-rickshaw-art .recovery{background:linear-gradient(135deg,var(--_v-green),var(--_v-green-dark));border-color:transparent;color:var(--_v-cream);box-shadow:0 5px 0 var(--_v-green-dark)}
.wrap.dv-rickshaw-art .c:focus-visible,.wrap.dv-rickshaw-art .recovery:focus-visible{outline:3px solid var(--_v-green);outline-offset:2px}
.wrap.dv-swiss-grid{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-top:8px solid var(--_v-swiss);border-radius:0;box-shadow:none}
.wrap.dv-swiss-grid .range{border-inline-start:6px solid var(--_v-swiss);padding-inline-start:var(--_sp-4);text-transform:uppercase;letter-spacing:.12em;font-size:.75rem}
.wrap.dv-swiss-grid .strip,.wrap.dv-swiss-grid .strip ul{gap:var(--_sp-1)}
.wrap.dv-swiss-grid .strip{background:var(--_v-grey);border-radius:0}
.wrap.dv-swiss-grid .c{border:2px solid var(--_v-ink);border-radius:0;background:var(--_v-paper);color:var(--_v-ink);font-weight:800}
.wrap.dv-swiss-grid .c.end{background:var(--_v-ink);color:var(--_v-paper)}
.wrap.dv-swiss-grid .c:hover:not(.cur):not(.off):not(.ell):not(.inert){background:var(--_v-grey);border-color:var(--_v-swiss);color:var(--_v-swiss)}
.wrap.dv-swiss-grid .c.cur,.wrap.dv-swiss-grid .c.lbl{background:var(--_v-swiss);border-color:var(--_v-swiss);color:var(--_v-paper)}
.wrap.dv-swiss-grid .c.ell{color:var(--_v-swiss)}
.wrap.dv-swiss-grid .stale{background:var(--_v-grey);color:var(--_v-ink);border-radius:0}
.wrap.dv-swiss-grid .err{color:var(--_v-swiss)}
.wrap.dv-swiss-grid .out{background:var(--_v-grey);border:2px solid var(--_v-ink);border-inline-start:6px solid var(--_v-swiss);border-radius:0;color:var(--_v-ink)}
.wrap.dv-swiss-grid .recovery{background:var(--_v-swiss);border-color:transparent;border-radius:0;color:var(--_v-paper);text-transform:uppercase;letter-spacing:.08em}
.wrap.dv-swiss-grid .c:focus-visible,.wrap.dv-swiss-grid .recovery:focus-visible{outline:3px solid var(--_v-swiss);outline-offset:2px}
.wrap.dv-night-market{background:linear-gradient(150deg,var(--_v-night),var(--_v-indigo));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 48%,transparent);border-radius:24px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 36%,transparent),0 22px 48px color-mix(in srgb,var(--_v-magenta) 30%,transparent)}
.wrap.dv-night-market .range{color:var(--_v-lilac);text-transform:uppercase;letter-spacing:.14em;font-size:.75rem}
.wrap.dv-night-market .spin{color:var(--_v-lilac)}
.wrap.dv-night-market .strip{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_v-cream) 14%,transparent)}
.wrap.dv-night-market .c{border:1px solid color-mix(in srgb,var(--_v-cream) 16%,transparent);background:color-mix(in srgb,var(--_v-cream) 6%,transparent);color:var(--_v-cream)}
.wrap.dv-night-market .c.end{color:var(--_v-lilac)}
.wrap.dv-night-market .c:hover:not(.cur):not(.off):not(.ell):not(.inert){background:color-mix(in srgb,var(--_v-violet) 35%,transparent);border-color:var(--_v-lilac);color:var(--_v-paper)}
.wrap.dv-night-market .c.cur,.wrap.dv-night-market .c.lbl{background:linear-gradient(145deg,var(--_v-violet),var(--_v-magenta));border-color:transparent;color:var(--_v-paper);box-shadow:0 14px 30px color-mix(in srgb,var(--_v-magenta) 42%,transparent)}
.wrap.dv-night-market .c.ell{color:var(--_v-magenta)}
.wrap.dv-night-market .stale{background:color-mix(in srgb,var(--_v-violet) 30%,transparent);color:var(--_v-pink-soft)}
.wrap.dv-night-market .err{color:var(--_v-pink-soft)}
.wrap.dv-night-market .out{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_v-violet) 42%,transparent);color:var(--_v-cream)}
.wrap.dv-night-market .recovery{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));border-color:transparent;color:var(--_v-paper);box-shadow:0 14px 28px color-mix(in srgb,var(--_v-magenta) 38%,transparent)}
.wrap.dv-night-market .c:focus-visible,.wrap.dv-night-market .recovery:focus-visible{outline:3px solid var(--_v-lilac);outline-offset:2px}
.wrap.dv-deal-machine{background:var(--_v-cream2);color:var(--_v-ink);border:1px solid var(--_v-sand);border-radius:12px;box-shadow:0 16px 36px color-mix(in srgb,var(--_v-orange) 22%,transparent)}
.wrap.dv-deal-machine .range{display:inline-block;padding:var(--_sp-1) var(--_sp-4);border-radius:999px;background:var(--_v-yellow);color:var(--_v-ink);text-transform:uppercase;letter-spacing:.05em;font-style:italic;font-weight:900}
.wrap.dv-deal-machine .strip,.wrap.dv-deal-machine .strip ul{gap:var(--_sp-1)}
.wrap.dv-deal-machine .strip{background:linear-gradient(160deg,var(--_v-cream2),var(--_v-sand));border-radius:12px}
.wrap.dv-deal-machine .c{border:2px solid var(--_v-orange);border-radius:9px;background:var(--_v-paper);color:var(--_v-ink);font-size:.875rem;font-weight:900}
.wrap.dv-deal-machine .c.end{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));border-color:transparent;color:var(--_v-cream)}
.wrap.dv-deal-machine .c:hover:not(.cur):not(.off):not(.ell):not(.inert){background:var(--_v-sand);color:var(--_v-orange)}
.wrap.dv-deal-machine .c.cur,.wrap.dv-deal-machine .c.lbl{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));border-color:transparent;color:var(--_v-cream);font-style:italic;box-shadow:0 0 0 2px var(--_v-cream2),0 0 0 5px var(--_v-orange),0 12px 24px color-mix(in srgb,var(--_v-orange) 36%,transparent)}
.wrap.dv-deal-machine .c.ell{color:var(--_v-orange)}
.wrap.dv-deal-machine .stale{background:var(--_v-yellow);color:var(--_v-ink)}
.wrap.dv-deal-machine .err{color:var(--_v-red)}
.wrap.dv-deal-machine .out{background:var(--_v-sand);border:2px solid var(--_v-orange);border-radius:12px;color:var(--_v-ink)}
.wrap.dv-deal-machine .recovery{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));border-color:transparent;border-radius:9px;color:var(--_v-cream);text-transform:uppercase;letter-spacing:.05em}
.wrap.dv-deal-machine .c:focus-visible,.wrap.dv-deal-machine .recovery:focus-visible{outline:3px solid var(--_v-orange);outline-offset:2px}
.wrap.dv-soft-clay{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border:1px solid var(--_v-clay-pale);border-radius:32px;box-shadow:0 20px 40px color-mix(in srgb,var(--_v-clay) 22%,transparent)}
.wrap.dv-soft-clay .range{color:var(--_v-clay);font-weight:800}
.wrap.dv-soft-clay .strip{background:color-mix(in srgb,var(--_v-clay-pale) 55%,var(--_v-cream));border-radius:999px;box-shadow:inset 0 6px 14px color-mix(in srgb,var(--_v-clay) 14%,transparent)}
.wrap.dv-soft-clay .c{border:1px solid var(--_v-clay-pale);border-radius:999px;background:var(--_v-paper);color:var(--_v-clay-ink);box-shadow:inset 0 6px 12px color-mix(in srgb,var(--_v-cream) 62%,transparent),inset 0 -8px 14px color-mix(in srgb,var(--_v-clay) 14%,transparent)}
.wrap.dv-soft-clay .c.end{background:var(--_v-clay-soft);color:var(--_v-clay-ink)}
.wrap.dv-soft-clay .c:hover:not(.cur):not(.off):not(.ell):not(.inert){background:var(--_v-clay-pale);color:var(--_v-clay)}
.wrap.dv-soft-clay .c.cur,.wrap.dv-soft-clay .c.lbl{background:var(--_v-clay-ink);border-color:transparent;color:var(--_v-clay-bg);box-shadow:0 14px 28px color-mix(in srgb,var(--_v-clay-ink) 34%,transparent)}
.wrap.dv-soft-clay .c.ell{color:var(--_v-clay)}
.wrap.dv-soft-clay .stale{background:var(--_v-clay-pale);color:var(--_v-clay)}
.wrap.dv-soft-clay .err{color:var(--_v-red)}
.wrap.dv-soft-clay .out{background:linear-gradient(150deg,var(--_v-clay-pale),color-mix(in srgb,var(--_v-clay-soft) 55%,var(--_v-cream)));border:0;border-radius:24px;color:var(--_v-clay-ink);box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-cream) 62%,transparent)}
.wrap.dv-soft-clay .recovery{background:var(--_v-clay-ink);border-color:transparent;color:var(--_v-clay-bg);box-shadow:0 14px 26px color-mix(in srgb,var(--_v-clay-ink) 34%,transparent)}
.wrap.dv-soft-clay .c:focus-visible,.wrap.dv-soft-clay .recovery:focus-visible{outline:3px solid var(--_v-clay);outline-offset:2px}
@container bz-shell (min-width:560px){.wrap.dv .c.end{min-inline-size:84px}}
@container bz-shell (min-width:900px){
.wrap.dv{padding:var(--_sp-6)}
.wrap.dv .c{min-inline-size:52px;min-block-size:52px;font-size:1rem}
.wrap.dv .c.ell{min-inline-size:52px}
.wrap.dv .c.end{min-inline-size:112px}
.wrap.dv .range{font-size:.875rem}
.wrap.dv-deal-machine .c{min-inline-size:44px;min-block-size:44px;font-size:.875rem}
.wrap.dv-deal-machine .c.end{min-inline-size:96px}}
@media(prefers-reduced-motion:reduce){.wrap.dv .c,.wrap.dv .recovery{transition:none}}
:host([motion="reduce"]) .wrap.dv .c,:host([motion="reduce"]) .wrap.dv .recovery{transition:none}
@media(forced-colors:active){
.wrap.dv,.wrap.dv .strip,.wrap.dv .out,.wrap.dv .stale{background:Canvas;color:CanvasText;border-color:CanvasText;box-shadow:none}
.wrap.dv::before{display:none}
.wrap.dv .c,.wrap.dv .recovery{background:ButtonFace;color:ButtonText;border-color:ButtonBorder;box-shadow:none}
.wrap.dv .c.cur,.wrap.dv .c.lbl{background:Highlight;color:HighlightText;border-color:Highlight}
.wrap.dv .c.off{background:Canvas;color:GrayText}
.wrap.dv .range{background:Canvas;color:CanvasText;box-shadow:none}
.wrap.dv .err,.wrap.dv .c.ell{color:CanvasText}
.wrap.dv .c:focus-visible,.wrap.dv .recovery:focus-visible,.wrap.dv:focus-visible{outline:3px solid Highlight;box-shadow:none}}
`;
const DESIGN_VARIANTS = ["loud-bazaar", "premium-river", "neo-brutal",
  "rickshaw-art", "swiss-grid", "night-market", "deal-machine",
  "soft-clay"];
const ATTRS = ["page", "total-pages", "total-items", "page-size",
  "loaded-count", "has-next", "count-kind", "href-template", "label",
  "previous-label", "next-label", "page-label", "range-label",
  "loading", "disabled", "error", "stale", "locale", "numerals",
  "theme", "motion", "variant", "lang"];
const PROPS = {
  page: "page", totalPages: "total-pages", totalItems: "total-items",
  pageSize: "page-size", loadedCount: "loaded-count",
  hasNext: "has-next", countKind: "count-kind",
  hrefTemplate: "href-template", label: "label",
  previousLabel: "previous-label", nextLabel: "next-label",
  pageLabel: "page-label", rangeLabel: "range-label",
  loading: "loading", disabled: "disabled", error: "error",
  stale: "stale", locale: "locale", numerals: "numerals",
  theme: "theme", motion: "motion", variant: "variant",
};
const INT_PROPS = new Set(["page", "totalPages", "totalItems",
  "pageSize", "loadedCount"]);
const BOOL_PROPS = new Set(["loading", "disabled", "stale"]);
/* Strict integer parse: Bengali digits fold, anything else that is
   not plain digits is invalid data, never a default. */
function parseIntAttr(el, name) {
  const raw = el.getAttribute(name);
  if (raw === null) return { present: false, value: null };
  const s = bzFold(raw.trim());
  if (!/^[0-9]+$/.test(s)) return { present: true, value: null };
  const n = Number(s);
  return { present: true, value: Number.isSafeInteger(n) ? n : null };
}
/* Fixed-slot window, pure function of (page, total, slots). An
   ellipsis always hides at least two pages. */
function windowSlots(page, total, slots) {
  if (total <= slots)
    return Array.from({ length: total }, (_, i) => i + 1);
  if (slots === 7) {
    if (page <= 4) return [1, 2, 3, 4, 5, "…", total];
    if (page >= total - 3)
      return [1, "…", total - 4, total - 3, total - 2, total - 1, total];
    return [1, "…", page - 1, page, page + 1, "…", total];
  }
  if (page <= 3) return [1, 2, 3, "…", total];
  if (page >= total - 2) return [1, "…", total - 2, total - 1, total];
  return [1, "…", page, "…", total];
}
/* href-template: exactly one {page}; relative or absolute https
   only; protocol-relative, other schemes, and credential-bearing
   URLs fall back to button form. Page 1 omits a whole-value page
   query parameter, preserving other parameters and their order. */
function validTemplate(t) {
  if (typeof t !== "string" || !t || /[\s\\]/.test(t)) return null;
  if (t.split("{page}").length !== 2) return null;
  if (t.startsWith("//")) return null;
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(t);
  if (scheme) {
    if (scheme[1].toLowerCase() !== "https") return null;
    const authority = t.slice(scheme[0].length).replace(/^\/\//, "")
      .split(/[/?#]/)[0];
    if (!authority || authority.includes("@")) return null;
  }
  return t;
}
function hrefFor(template, page) {
  if (page === 1) {
    const hashAt = template.indexOf("#");
    const head = hashAt < 0 ? template : template.slice(0, hashAt);
    const hash = hashAt < 0 ? "" : template.slice(hashAt);
    const qAt = head.indexOf("?");
    if (qAt >= 0) {
      const params = head.slice(qAt + 1).split("&");
      const at = params.indexOf("page={page}");
      if (at >= 0) {
        params.splice(at, 1);
        const path = head.slice(0, qAt);
        return (path || "?")
          + (params.length && params.join("") ? "?" + params.join("&") : "")
          + hash;
      }
    }
  }
  return template.replace("{page}", String(page));
}
class BzPaginationBar extends HTMLElement {
  static get observedAttributes() { return ATTRS; }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._strings = null;
    this._cells = new Map();
    this._lis = new Map();
    this._slots = 5;
    this._shell = null;
    this._ro = null;
    this._pre = {};
    for (const p of [...Object.keys(PROPS), "strings"])
      if (Object.hasOwn(this, p)) { this._pre[p] = this[p]; delete this[p]; }
    const style = document.createElement("style");
    style.textContent = CSS;
    const wrap = document.createElement("div");
    wrap.className = "wrap";
    wrap.dataset.variant = "default";
    wrap.tabIndex = -1;
    wrap.innerHTML =
      `<span class="stale" hidden>${icon("warning-triangle", 16)}<span></span></span>`
      + `<div class="range-row" hidden><span class="range"></span>`
      + `<span class="spin" aria-hidden="true">${icon("spinner-arc", 16)}</span></div>`
      + `<nav hidden><div class="strip"></div></nav>`
      + `<div class="out" hidden><h2>${icon("warning-triangle", 20)}<span></span></h2>`
      + `<p></p><div class="acts"></div></div>`
      + `<div class="err" hidden>${icon("warning-triangle", 16)}<span></span>`
      + `<slot name="error-action"></slot></div>`;
    this.shadowRoot.append(style, wrap);
    this.$ = {
      wrap,
      stale: wrap.querySelector(".stale"),
      rangeRow: wrap.querySelector(".range-row"),
      range: wrap.querySelector(".range"),
      spin: wrap.querySelector(".spin"),
      nav: wrap.querySelector("nav"),
      strip: wrap.querySelector(".strip"),
      out: wrap.querySelector(".out"),
      err: wrap.querySelector(".err"),
    };
    this._slot = wrap.querySelector('slot[name="error-action"]');
    this.shadowRoot.addEventListener("click", (e) => this._click(e));
  }
  _focusRing(el) {
    el.setAttribute("data-bz-focus-ring", "");
    el.addEventListener("blur",
      () => el.removeAttribute("data-bz-focus-ring"), { once: true });
    el.focus({ preventScroll: true });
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
    this._shell = this._findShell();
    this._measure();
    if (this._shell && window.ResizeObserver) {
      this._ro = new ResizeObserver(() => {
        const before = this._slots;
        this._measure();
        if (this._slots !== before) this._render();
      });
      this._ro.observe(this._shell);
    }
    this._render();
  }
  disconnectedCallback() { this._io?.disconnect(); this._ro?.disconnect(); this._ro = null; }
  attributeChangedCallback(name) {
    if (!this.isConnected || name === "theme" || name === "motion") return;
    this._render();
  }
  /* The named bz-shell container drives the 5/7 slot count; CSS
     container queries drive labels and layout. No container means
     the narrow form, never a viewport guess. */
  _findShell() {
    let el = this.parentElement || this.getRootNode()?.host || null;
    while (el) {
      if (getComputedStyle(el).containerName.split(/\s+/)
        .includes("bz-shell")) return el;
      const next = el.parentElement || el.getRootNode()?.host;
      if (!next || next === el) return null;
      el = next;
    }
    return null;
  }
  _measure() {
    if (!this._shell) { this._slots = 5; return; }
    const cs = getComputedStyle(this._shell);
    const inner = this._shell.clientWidth
      - parseFloat(cs.paddingInlineStart || 0)
      - parseFloat(cs.paddingInlineEnd || 0);
    this._slots = inner >= 560 ? 7 : 5;
  }
  get strings() { return this._strings; }
  set strings(v) {
    this._strings = v && typeof v === "object" ? { ...v } : null;
    if (this.isConnected) this._render();
  }
  _t(key, vars = {}) {
    const base = STRINGS.en[key] || key;
    const ph = (x) => [...String(x).matchAll(/\{(\w+)\}/g)]
      .map((m) => m[1]).sort().join(",");
    let tpl = null;
    const attr = LABEL_ATTRS[key] && this.getAttribute(LABEL_ATTRS[key]);
    if (typeof attr === "string" && attr && ph(attr) === ph(base)) tpl = attr;
    if (!tpl) {
      const o = this._strings?.[key];
      if (typeof o === "string" && o && ph(o) === ph(base)) tpl = o;
    }
    if (!tpl && bzLocale(this) === "bn" && BN_REVIEWED)
      tpl = STRINGS.bn[key] || base;
    if (!tpl) tpl = base;
    return tpl.replace(/\{(\w+)\}/g, (_, x) => vars[x] ?? "");
  }
  _model() {
    const page = parseIntAttr(this, "page");
    const total = parseIntAttr(this, "total-pages");
    const size = parseIntAttr(this, "page-size");
    const items = parseIntAttr(this, "total-items");
    const loaded = parseIntAttr(this, "loaded-count");
    const kind = this.getAttribute("count-kind");
    const hasNextAttr = this.getAttribute("has-next");
    const m = {
      kind: "none", page: page.value, totalPages: total.value,
      pageSize: size.value, totalItems: items.value,
      loadedCount: loaded.value, loadedValid: loaded.present
        && loaded.value !== null && loaded.value >= 1,
      itemsValid: items.present && items.value !== null,
      hasNext: hasNextAttr !== null && hasNextAttr !== "false",
      hasNextPresent: hasNextAttr !== null,
      approximate: kind === "approximate",
      template: validTemplate(this.getAttribute("href-template")),
      loading: this.hasAttribute("loading"),
      disabled: this.hasAttribute("disabled"),
      stale: this.hasAttribute("stale"),
      error: this.hasAttribute("error")
        ? (this.getAttribute("error") || "").trim() : null,
    };
    if (kind !== null && kind !== "exact" && kind !== "approximate")
      return m;
    if (!page.present || page.value === null || page.value < 1) return m;
    if (size.present && (size.value === null || size.value < 1)) return m;
    if (total.present && (total.value === null || total.value < 1))
      return m;
    if (m.itemsValid && items.value === 0 && !m.approximate) {
      m.kind = m.error !== null ? "error-only" : "none";
      return m;
    }
    if (!total.present || m.approximate) {
      /* Prev/next-only: cursor or approximate surface. An exact
         total-pages beside approximate counts is not a destination. */
      if (!m.hasNextPresent && !m.approximate) return m;
      if (m.approximate && !total.present && !m.hasNextPresent) return m;
      m.kind = "prevnext";
      m.totalPages = null;
      return m;
    }
    if (page.value > total.value) { m.kind = "out"; return m; }
    m.kind = total.value === 1 ? "single" : "window";
    return m;
  }
  _rangeText(m, sys) {
    if (m.approximate || !m.itemsValid || m.totalItems < 1) return null;
    if (this.hasAttribute("loaded-count") && !m.loadedValid) return null;
    let from, to;
    if (m.loadedValid) {
      if (m.loadedCount > m.totalItems) return null;
      from = 1; to = m.loadedCount;
    } else if (m.kind === "single") {
      from = 1; to = m.totalItems;
    } else {
      if (!m.pageSize) return null;
      from = (m.page - 1) * m.pageSize + 1;
      to = Math.min(m.page * m.pageSize, m.totalItems);
      if (from > m.totalItems || to < from) return null;
    }
    return this._t("pagination.range", {
      from: bzCount(from, sys), to: bzCount(to, sys),
      total: bzCount(m.totalItems, sys),
    });
  }
  _cell(key, tag, cls, html, attrs) {
    let el = this._cells.get(key);
    if (!el || el.tagName.toLowerCase() !== tag) {
      el = document.createElement(tag);
      if (tag === "button") el.type = "button";
      el.dataset.key = key;
      this._cells.set(key, el);
    }
    el.className = cls;
    if (el._html !== html) { el.innerHTML = html; el._html = html; }
    for (const name of ["href", "rel", "role", "aria-label",
      "aria-current", "aria-disabled", "data-target"])
      if (attrs[name] == null) el.removeAttribute(name);
      else el.setAttribute(name, attrs[name]);
    return el;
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
    const sys = bzSys(this, "M", loc);
    const $ = this.$;
    const active = this.shadowRoot.activeElement;
    const activeKey = active?.dataset?.key || null;
    const hadFocus = !!active;
    const dv = DESIGN_VARIANTS.includes(this.getAttribute("variant"))
      ? this.getAttribute("variant") : null;
    $.wrap.dataset.variant = dv ?? "default";
    $.wrap.className = "wrap" + (dv ? ` dv dv-${dv}` : "");
    $.wrap.lang = loc === "bn" && (BN_REVIEWED
      || (this._strings && Object.keys(this._strings).length))
      ? "bn" : "en";
    const inert = m.disabled || m.loading || m.error !== null;
    const num = (n) => bzDig(n, sys);
    const cellFor = (key, target, cls, html, name, opts = {}) => {
      const boundary = !!opts.boundary;
      const tag = boundary || opts.current || opts.labelOnly ? "span"
        : m.template ? "a" : "button";
      const cellInert = opts.inert !== undefined ? opts.inert : inert;
      const attrs = { "aria-label": name };
      if (boundary) attrs.role = "link";
      if (opts.current) attrs["aria-current"] = "page";
      if (boundary || cellInert) attrs["aria-disabled"] = "true";
      if (!boundary && !opts.current && !opts.labelOnly) {
        attrs["data-target"] = String(target);
        if (m.template) {
          attrs.href = hrefFor(m.template, target);
          if (opts.rel) attrs.rel = opts.rel;
        }
      }
      const paint = cls + (boundary || (m.disabled && !opts.current)
        ? " off" : "") + (cellInert && !boundary ? " inert" : "");
      return this._cell(key, tag, paint, html, attrs);
    };
    /* Stale, range, error chrome. */
    $.stale.hidden = !m.stale || m.kind === "none";
    $.stale.lastElementChild.textContent =
      this._t("pagination.stale");
    const range = (m.kind === "window" || m.kind === "single")
      ? this._rangeText(m, sys) : null;
    $.range.textContent = range || "";
    $.rangeRow.hidden = !range && !(m.loading && m.kind !== "none");
    $.spin.classList.toggle("on", m.loading && m.kind !== "none");
    $.err.hidden = m.error === null || m.kind === "none";
    $.err.querySelector("span").textContent =
      m.error || this._t("pagination.error");
    if (!$.err.hidden) $.err.append(this._slot);
    /* Out of range: recovery panel, never a clamp. */
    $.out.hidden = m.kind !== "out";
    if (m.kind === "out") {
      $.out.querySelector("h2 span").textContent =
        this._t("pagination.out.heading");
      $.out.querySelector("p").textContent = this._t("pagination.out.body", {
        page: num(m.page), totalPages: num(m.totalPages),
      });
      const last = cellFor("recovery", m.totalPages, "recovery",
        esc(this._t("pagination.out.last",
          { totalPages: num(m.totalPages) })), null,
        { inert: m.disabled || m.loading });
      last.removeAttribute("aria-label");
      const acts = $.out.querySelector(".acts");
      this._place(acts, m.error !== null ? [last] : [last, this._slot]);
    }
    /* Strip. */
    const showStrip = m.kind === "window" || m.kind === "prevnext";
    $.nav.hidden = !showStrip;
    $.nav.setAttribute("aria-label", this._t("pagination.nav.name"));
    if (m.loading && showStrip) $.nav.setAttribute("aria-busy", "true");
    else $.nav.removeAttribute("aria-busy");
    if (showStrip) {
      const prevBoundary = m.page <= 1;
      const nextBoundary = m.kind === "window"
        ? m.page >= m.totalPages : !m.hasNext;
      const endName = (side, boundary) => {
        const custom = this.getAttribute(`${side}-label`)
          || this._strings?.[`pagination.${side}`];
        if (!custom) return this._t(boundary
          ? `pagination.${side}.boundary` : `pagination.${side}.name`);
        return boundary
          ? `${custom}, ${this._t(`pagination.${side}.reason`)}` : custom;
      };
      const prev = cellFor("prev", m.page - 1, "c end",
        `${icon("chevron-left", 16)}<span class="lab">${esc(this._t("pagination.previous"))}</span>`,
        endName("previous", prevBoundary),
        { boundary: prevBoundary, rel: "prev" });
      const next = cellFor("next", m.page + 1, "c end",
        `<span class="lab">${esc(this._t("pagination.next"))}</span>${icon("chevron-right", 16)}`,
        endName("next", nextBoundary),
        { boundary: nextBoundary, rel: "next" });
      const slots = m.kind === "window"
        ? windowSlots(m.page, m.totalPages, this._slots) : [m.page];
      const lis = slots.map((s, i) => {
        const key = s === "…" ? `ell-${i}` : `page-${s}`;
        let li = this._lis.get(key);
        if (!li) { li = document.createElement("li"); this._lis.set(key, li); }
        let cell;
        if (s === "…") {
          cell = this._cell(key, "span", "c ell",
            `<span aria-hidden="true">…</span>`, {});
        } else if (s === m.page && m.kind === "prevnext") {
          cell = cellFor(key, s, "c lbl",
            `<span class="num">${esc(this._t("pagination.page", { page: num(s) }))}</span>`,
            this._t("pagination.current", { page: num(s) }),
            { current: true, labelOnly: true });
        } else if (s === m.page) {
          cell = cellFor(key, s, "c cur",
            `<span class="num">${esc(num(s))}</span>`,
            this._t("pagination.current", { page: num(s) }),
            { current: true });
        } else {
          cell = cellFor(key, s, "c",
            `<span class="num">${esc(num(s))}</span>`,
            this._t("pagination.page", { page: num(s) }));
        }
        this._place(li, [cell]);
        return li;
      });
      let ul = $.strip.querySelector("ul");
      if (!ul) ul = document.createElement("ul");
      this._place(ul, lis);
      this._place($.strip, [prev, ul, next]);
    }
    $.wrap.classList.toggle("is-empty",
      $.stale.hidden && $.rangeRow.hidden && $.nav.hidden
      && $.out.hidden && $.err.hidden);
    /* Focus is never dropped to body: restore the same cell, else
       Next, else Previous, else the component root. */
    if (hadFocus && m.disabled && activeKey) {
      this._focusRing($.wrap);
    } else if (hadFocus && !this.shadowRoot.activeElement) {
      const byKey = (k) => k && this._cells.get(k);
      const focusable = (el) => el && el.isConnected
        && (el.tagName === "A" || el.tagName === "BUTTON");
      const target = [byKey(activeKey), byKey("next"), byKey("prev"),
        byKey("recovery")].find(focusable);
      this._focusRing(m.disabled ? $.wrap : target || $.wrap);
    }
  }
  _click(e) {
    const cell = e.target.closest?.("[data-target]");
    if (!cell || !this.shadowRoot.contains(cell)) return;
    const m = this._model();
    const target = Number(cell.dataset.target);
    if (m.disabled || m.loading
      || (m.error !== null && m.kind !== "out")
      || !Number.isSafeInteger(target) || target < 1
      || target === m.page
      || (m.kind === "window" && target > m.totalPages)
      || (m.kind === "prevnext" && target > m.page && !m.hasNext)
      || (m.kind !== "window" && m.kind !== "prevnext"
        && m.kind !== "out")) {
      e.preventDefault();
      return;
    }
    const ok = this.dispatchEvent(new CustomEvent("bz-page-change", {
      bubbles: true, composed: true, cancelable: true,
      detail: {
        page: target, previousPage: m.page,
        totalPages: m.kind === "prevnext" ? null : m.totalPages,
        href: m.template ? hrefFor(m.template, target) : null,
      },
    }));
    if (!ok) e.preventDefault();
    /* Controlled: page is never written here. Uncancelled anchor
       navigation proceeds; button form waits for the host echo. */
  }
}
for (const [prop, attr] of Object.entries(PROPS)) {
  Object.defineProperty(BzPaginationBar.prototype, prop, {
    configurable: true, enumerable: true,
    get() {
      if (prop === "hasNext") {
        const v = this.getAttribute(attr);
        return v !== null && v !== "false";
      }
      if (BOOL_PROPS.has(prop)) return this.hasAttribute(attr);
      if (INT_PROPS.has(prop)) return parseIntAttr(this, attr).value;
      if (prop === "label")
        return this.getAttribute(attr) || this._t("pagination.nav.name");
      if (prop === "previousLabel")
        return this.getAttribute(attr) || this._t("pagination.previous");
      if (prop === "nextLabel")
        return this.getAttribute(attr) || this._t("pagination.next");
      if (prop === "pageLabel")
        return this.getAttribute(attr) || this._t("pagination.page");
      if (prop === "rangeLabel")
        return this.getAttribute(attr) || this._t("pagination.range");
      return this.getAttribute(attr);
    },
    set(v) {
      if (prop === "hasNext") {
        if (v === null || v === undefined) this.removeAttribute(attr);
        else this.setAttribute(attr, v ? "" : "false");
        return;
      }
      if (BOOL_PROPS.has(prop)) { this.toggleAttribute(attr, !!v); return; }
      if (v === null || v === undefined) this.removeAttribute(attr);
      else this.setAttribute(attr, String(v));
    },
  });
}
if (!customElements.get("bz-pagination-bar"))
  customElements.define("bz-pagination-bar", BzPaginationBar);
