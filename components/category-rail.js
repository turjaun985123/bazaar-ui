/**
 * bz-category-rail — category destinations or single-select filter.
 * variant tile|chip|list plus design identities loud-bazaar,
 * premium-river, neo-brutal, rickshaw-art, swiss-grid,
 * night-market, deal-machine, soft-clay (R-31; design values use
 * tile presentation). Absent or unknown variant renders tile.
 * layout auto|scroll|grid|wrap,
 * mode navigation (anchors, aria-current, no event) | filter
 * (radiogroup, roving tabindex, bz-category-select intent).
 * Controlled: host owns items and value; absent items = empty state,
 * absent value = nothing selected. No data defaults, zero emoji.
 * Embedded icons: 12 cat- keys + core subset; other cat-
 * keys render generic with family tint (size tier m fallback).
 * Events: bz-category-select {id, previousValue} (filter only),
 * bz-category-retry {origin:"rail"}. Both bubbles+composed.
 */
const ICONS = Object.freeze({
  "cat-phone": '<path d="M8.5 3h7a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z"/><path d="M10.5 6.6h3"/><path d="M10.4 17.4h3.2"/>',
  "cat-fashion": '<path d="M9.2 4.2L3.8 7.2l2 3.8L8 9.8v10h8v-10l2.2 1.2 2-3.8-5.4-3Q12 6.8 9.2 4.2Z"/>',
  "cat-home-living": '<path d="M7.6 4h8.8l2.4 7H5.2Z"/><path d="M12 11v9.2"/><path d="M8 20.2h8"/>',
  "cat-beauty": '<path d="M9.2 11.2V6.8L14.8 4.6v6.6"/><path d="M9.6 11.2h4.8a1.8 1.8 0 0 1 1.8 1.8v5.4a1.8 1.8 0 0 1-1.8 1.8H9.6a1.8 1.8 0 0 1-1.8-1.8V13a1.8 1.8 0 0 1 1.8-1.8Z"/><path d="M7.8 15.6h8.4"/>',
  "cat-grocery": '<path d="M12 8.4C10.8 6.8 8.8 6.2 7 7 4.9 7.9 4 10.6 4.7 13.8c.7 3.1 2.7 6.4 4.7 6.4 1 0 1.5-.5 2.6-.5s1.6.5 2.6.5c2 0 4-3.3 4.7-6.4.7-3.2-.2-5.9-2.3-6.8-1.8-.8-3.8-.2-5 1.4Z"/><path d="M12 8.4c0-1.8.6-3.2 1.8-4.2"/>',
  "cat-electronics": '<path d="M5.9 14.8V10.6a6.1 6.1 0 0 1 12.2 0v4"/><rect x="3.4" y="13" width="5" height="7" rx="2.5"/><rect x="15.6" y="13" width="5" height="7" rx="2.5"/>',
  "cat-computer": '<path d="M7 4.6h10a2 2 0 0 1 2 2v9.2H5V6.6a2 2 0 0 1 2-2Z"/><path d="M5 15.8L3.6 19.6h16.8L19 15.8"/>',
  "cat-appliance": '<path d="M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z"/><circle cx="12" cy="13" r="3.8"/><path d="M7.2 7.2h2.8"/>',
  "cat-sports": '<circle cx="12" cy="12" r="8.4"/><path d="M6.8 5.4c2.6 3.8 2.6 9.4 0 13.2"/><path d="M17.2 5.4c-2.6 3.8-2.6 9.4 0 13.2"/>',
  "cat-toys": '<path d="M12 6.8c-.8-.8-1.8-1.4-2.8-1.8C6.8 3.4 3.8 4.6 3.9 7.2c.1 2 1.3 3 1.7 3.4-1.2 1.8-1 7.2 2 9.2 2 1.4 6.8 1.4 8.8 0 3-2 3.2-7.4 2-9.2.4-.4 1.6-1.4 1.7-3.4.1-2.6-2.9-3.8-5.3-2.2-1 .4-2 1-2.8 1.8Z"/><circle cx="9.6" cy="12.2" r="1.3" fill="currentColor" stroke="none"/><circle cx="14.4" cy="12.2" r="1.3" fill="currentColor" stroke="none"/><path d="M9.8 16.2c1.4 1.2 3 1.2 4.4 0"/>',
  "cat-health": '<path d="M5 13L13 5a4.3 4.3 0 0 1 6 6L11 19a4.3 4.3 0 0 1-6-6Z"/><path d="M9 15L15 9"/>',
  "cat-furniture": '<path d="M7.2 14.6V6.4A2.4 2.4 0 0 1 9.6 4h4.8a2.4 2.4 0 0 1 2.4 2.4v8.2"/><path d="M12 4v10.6"/><path d="M5.2 14.6h13.6l-1 2.6H6.2Z"/><path d="M7 17.2v3M17 17.2v3"/>',
  "categories": '<path d="M5.6 4h3a1.6 1.6 0 0 1 1.6 1.6v3a1.6 1.6 0 0 1-1.6 1.6h-3A1.6 1.6 0 0 1 4 8.6v-3A1.6 1.6 0 0 1 5.6 4Z"/><path d="M15.4 4h3a1.6 1.6 0 0 1 1.6 1.6v3a1.6 1.6 0 0 1-1.6 1.6h-3a1.6 1.6 0 0 1-1.6-1.6v-3A1.6 1.6 0 0 1 15.4 4Z"/><path d="M5.6 13.8h3a1.6 1.6 0 0 1 1.6 1.6v3a1.6 1.6 0 0 1-1.6 1.6h-3A1.6 1.6 0 0 1 4 18.4v-3a1.6 1.6 0 0 1 1.6-1.6Z"/><path d="M15.4 13.8h3a1.6 1.6 0 0 1 1.6 1.6v3a1.6 1.6 0 0 1-1.6 1.6h-3a1.6 1.6 0 0 1-1.6-1.6v-3a1.6 1.6 0 0 1 1.6-1.6Z"/>',
  "check": '<path d="M4 12.8l5.2 5.2L20 6.8"/>',
  "chevron-left": '<path d="M14.5 6l-6 6 6 6"/>',
  "chevron-right": '<path d="M9.5 6l6 6-6 6"/>',
  "error-cross": '<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
  "generic": '<path d="M7.5 3.9h9a3.6 3.6 0 0 1 3.6 3.6v9a3.6 3.6 0 0 1-3.6 3.6h-9a3.6 3.6 0 0 1-3.6-3.6v-9a3.6 3.6 0 0 1 3.6-3.6Z" stroke-dasharray="3.4 2.6"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
});
const ICON_FLIP = Object.freeze(new Set(["chevron-left", "chevron-right"]));
function icon(key, size) {
  const known = Object.hasOwn(ICONS, key);
  const body = known ? ICONS[key] : ICONS.generic;
  const flip = known && ICON_FLIP.has(key) ? " data-flip" : "";
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"${flip}>${body}</svg>`;
}
/* Tint recipe family per cat- key (decorative only); slots 1-6 are
   kids/home/grocery/sports/electronics/books, 7 beauty, 8 fashion. */
const TINT = { "cat-baby":1,"cat-toys":1,"cat-home-living":2,"cat-furniture":2,"cat-tools":2,
  "cat-grocery":3,"cat-health":3,"cat-pet":3,"cat-sports":4,"cat-electronics":5,"cat-appliance":5,
  "cat-computer":5,"cat-phone":5,"cat-automotive":5,"cat-books":6,"cat-beauty":7,"cat-jewellery":7,
  "cat-watches":7,"cat-fashion":8,"cat-bags":8,"cat-shoes":8 };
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
const BN_REVIEWED = false; /* draft Bangla never renders: labelled English fallback */
/* bz-strings:begin */
const STRINGS = {
  en: { categories:"Categories", current:"{label}, current category",
    unavailable:"{label}, unavailable: {reason}", unavailableReason:"Unavailable",
    scrollBack:"Scroll categories back", scrollForward:"Scroll categories forward",
    loading:"Loading categories", errorHeading:"Categories could not be loaded",
    errorBody:"Check your connection and try again.", retry:"Try again",
    empty:"No categories are available here.", count:"{label}, {count}",
    itemsSuffix:"items", discount:"{percent} percent off, as of {date}" },
  /* Bangla drafts: speaker review required before production use. */
  bn: { categories:"ক্যাটাগরি", current:"{label}, বর্তমান ক্যাটাগরি",
    unavailable:"{label}, পাওয়া যাচ্ছে না: {reason}", unavailableReason:"পাওয়া যাচ্ছে না",
    scrollBack:"ক্যাটাগরি পেছনে স্ক্রল করুন", scrollForward:"ক্যাটাগরি সামনে স্ক্রল করুন",
    loading:"ক্যাটাগরি লোড হচ্ছে", errorHeading:"ক্যাটাগরি লোড করা যায়নি",
    errorBody:"সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।", retry:"আবার চেষ্টা করুন",
    empty:"এখানে কোনো ক্যাটাগরি নেই।", count:"{label}, {count}",
    itemsSuffix:"আইটেম", discount:"{percent} শতাংশ ছাড়, {date} অনুযায়ী" },
};
/* bz-strings:end */
const esc = (s) => String(s ?? "").replace(/[&<>"']/g,
  (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
const hrefOk = (h) => typeof h === "string" && h !== "" &&
  (/^https:\/\//i.test(h) || (!/^[a-z][a-z0-9+.-]*:/i.test(h) && !h.startsWith("//")));
const ATTRS = ["variant","layout","mode","value","label","heading","heading-level",
  "view-all-href","view-all-label","arrows","density","skeleton-count","disabled",
  "disabled-reason","loading","error","locale","numerals","motion","theme","items"];
const DESIGN_VARIANTS = ["loud-bazaar","premium-river","neo-brutal",
  "rickshaw-art","swiss-grid","night-market","deal-machine","soft-clay"];
const CSS = `
:host{display:block;container-type:inline-size;container-name:bz-shell;color-scheme:light;
--_surface:var(--bz-surface,#FFFDF7);--_surface-muted:var(--bz-surface-muted,#F0E7D3);
--_text:var(--bz-text,#1D2A23);--_text-muted:var(--bz-text-muted,#4C5A50);
--_border-strong:var(--bz-border-strong,#776F5C);--_primary:var(--bz-primary,#09555B);
--_primary-soft:var(--bz-primary-soft,#DCEEE9);--_primary-text:var(--bz-primary-text,#06444A);
--_on-primary:var(--bz-on-primary,#FFFFFF);--_danger-text:var(--bz-danger-text,#9C1F18);
--_danger-tint:var(--bz-danger-tint,#F9E3DE);--_focus-ring:var(--bz-focus-ring,#063F4A);
--_focus-inner:var(--bz-focus-inner,#FFFFFF);
--_t1:#F3E4E2;--_t2:#F2E6DE;--_t3:#D7EFDB;--_t4:#D4EDEB;--_t5:#E2E9F3;--_t6:#E8E6F5;--_t7:#EEE6F5;--_t8:#F3E2EB;
--_glyph:var(--_primary-text);--_d2:var(--bz-duration-2,180ms);--_ease-enter:var(--bz-ease-enter,cubic-bezier(0.2, 0, 0, 1));
--_accent:var(--bz-accent,#F0A202);--_v-white:#FFFFFF;--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-mint-soft:#BFE0D6;
--_v-marigold2:#F6B51E;--_v-marigold-dark:#E08A00;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;
--_v-amber-soft:#FFE3B3;--_v-teal-soft:#C7F0EA;--_v-peach-soft:#FFD9C7;--_v-green:#0A7A42;
--_v-red:#C8102E;--_v-gold-pale:#FFF3CF;--_v-gold-soft:#FFE0A1;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;
--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-cream2:#FFF6EC;--_v-sand:#FFE7CF;
--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;
--_shadow:var(--bz-shadow-2,0 2px 4px rgb(23 32 28 / 0.06), 0 4px 12px rgb(23 32 28 / 0.10));
--_font:var(--bz-font,system-ui, -apple-system, "Segoe UI", Roboto);--_sp-1:var(--bz-space-1,0.125rem);--_sp-2:var(--bz-space-2,0.25rem);--_sp-3:var(--bz-space-3,0.375rem);--_sp-4:var(--bz-space-4,0.5rem);--_sp-5:var(--bz-space-5,0.75rem);--_sp-6:var(--bz-space-6,1rem);--_sp-8:var(--bz-space-8,1.5rem);--_d1:var(--bz-duration-1,120ms);--_ease-std:var(--bz-ease-standard,cubic-bezier(0.4, 0, 0.2, 1));--_period-shimmer:var(--bz-period-shimmer,1400ms);--_ease-linear:var(--bz-ease-linear,linear);--_z-base:var(--bz-z-base,0);
font-family:var(--_font),"Noto Sans Bengali","Hind Siliguri","Noto Sans",Arial,sans-serif;color:var(--_text)}
@media (prefers-color-scheme:dark){:host(:not([theme="light"])){color-scheme:dark;
--_surface:var(--bz-surface,#1E1C1A);--_surface-muted:var(--bz-surface-muted,#272421);
--_text:var(--bz-text,#F7ECDE);--_text-muted:var(--bz-text-muted,#CDBFAC);
--_border-strong:var(--bz-border-strong,#958A7A);--_primary:var(--bz-primary,#1DA3C2);
--_primary-soft:var(--bz-primary-soft,#1E3438);--_primary-text:var(--bz-primary-text,#41CBEB);
--_on-primary:var(--bz-on-primary,#04262B);--_danger-text:var(--bz-danger-text,#FF8E80);
--_danger-tint:var(--bz-danger-tint,#4E251E);--_focus-ring:var(--bz-focus-ring,#A2D8FF);
--_focus-inner:var(--bz-focus-inner,#0D1114);
--_t1:#4D2922;--_t2:#422E20;--_t3:#223822;--_t4:#223632;--_t5:#253347;--_t6:#342868;--_t7:#442556;--_t8:#4F2437;
--_glyph:var(--_text);--_shadow:var(--bz-shadow-2,0 2px 6px rgb(0 0 0 / 0.45), inset 0 1px 0 rgb(255 255 255 / 0.05))}}
:host([theme="dark"]){color-scheme:dark;--_surface:#1E1C1A;--_surface-muted:#272421;--_text:#F7ECDE;
--_text-muted:#CDBFAC;--_border-strong:#958A7A;--_primary:#1DA3C2;--_primary-soft:#1E3438;
--_primary-text:#41CBEB;--_on-primary:#04262B;--_danger-text:#FF8E80;--_danger-tint:#4E251E;
--_focus-ring:#A2D8FF;--_focus-inner:#0D1114;--_t1:#4D2922;--_t2:#422E20;--_t3:#223822;--_t4:#223632;
--_t5:#253347;--_t6:#342868;--_t7:#442556;--_t8:#4F2437;--_glyph:var(--_text)}
*{box-sizing:border-box}bdi{unicode-bidi:isolate}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.hrow{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--_sp-4);min-height:44px;margin-block-end:var(--_sp-5)}
.hrow h2,.hrow h3,.hrow h4,.hrow h5,.hrow h6,.hrow p{margin:0;font-size:1.125rem;font-weight:600;line-height:1.35}
.vall{display:inline-flex;align-items:center;min-height:44px;font-size:.875rem;font-weight:600;color:var(--_primary-text);text-decoration:none}
.vall:hover{text-decoration:underline;text-underline-offset:2px}
.vall:focus-visible{text-decoration:underline;text-underline-offset:2px;outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.hint{margin:0 0 var(--_sp-4);font-size:.8125rem;color:var(--_text-muted)}
.railwrap{position:relative}
ul.list{list-style:none;margin:0;padding:0}
.item{position:relative;display:flex;color:var(--_text);text-decoration:none;background:none;border:0;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.item:focus-visible,.item[data-bz-focus-ring]:focus,.arrow:focus-visible,.retry:focus-visible,.vall:focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner);z-index:calc(var(--_z-base) + 2)}
.item[aria-current="true"]:focus-visible,.item[aria-checked="true"]:focus-visible{box-shadow:inset 0 0 0 2px var(--_primary),0 0 0 2px var(--_focus-inner)}
.disc{display:grid;place-items:center;border-radius:50%;background:var(--_tint,var(--_surface-muted));color:var(--_glyph);flex:none}
.disc.all{background:var(--_primary-soft);color:var(--_primary-text)}
.badge{position:absolute;display:none;place-items:center;width:20px;height:20px;border-radius:50%;background:var(--_primary);color:var(--_on-primary);box-shadow:0 0 0 2px var(--_surface)}
.sel .badge{display:grid}
.lab{overflow:hidden}.cnt{color:var(--_text-muted);font-variant-numeric:tabular-nums}
.rsn{color:var(--_text-muted);font-size:.8125rem}
.item[aria-disabled="true"]{cursor:default;color:var(--_text-muted)}
.item[aria-disabled="true"] .disc{background:var(--_surface-muted);color:var(--_text-muted)}
.t ul.list{display:flex;gap:var(--_sp-4);overflow-x:auto;scroll-snap-type:x proximity;scroll-padding-inline:calc(var(--_sp-8) + var(--_sp-2));padding:var(--_sp-3) var(--_sp-6);scrollbar-width:none}
.t ul.list::-webkit-scrollbar{display:none}
.t li{flex:none;scroll-snap-align:start}
.t .item{flex-direction:column;align-items:center;gap:var(--_sp-3);width:68px;min-height:96px;padding:var(--_sp-2) var(--_sp-1);border-radius:12px;text-align:center}
.t .dw{position:relative}
.t .disc{width:48px;height:48px}
.t.cp .disc{width:44px;height:44px}
.t .badge{inset-block-start:calc(-1 * var(--_sp-1));inset-inline-end:calc(-1 * var(--_sp-1))}
.t .lab{font-size:.8125rem;font-weight:500;line-height:1.6;min-height:2.6rem;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.t .cnt{font-size:.8125rem}.t ul.has-count .cnt{min-height:1.3rem}
.t .chk{display:none}.t .rsn{font-size:.75rem;line-height:1.4}
@media (hover:hover) and (pointer:fine){.t .item:hover .disc{box-shadow:inset 0 0 0 1px var(--_border-strong)}
.t .item:hover .lab{text-decoration:underline;text-underline-offset:2px}}
.t .item:active .disc{box-shadow:inset 0 0 0 2px var(--_primary)}
@container bz-shell (min-width:768px){.t.a ul.list{display:grid;overflow:visible;padding:var(--_sp-3) var(--_sp-1)}}
.t.g ul.list{display:grid;overflow:visible;padding:var(--_sp-3) var(--_sp-1)}
.t.g ul.list{grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--_sp-5)}
@container bz-shell (min-width:768px){.t.a ul.list{grid-template-columns:repeat(8,minmax(0,1fr));gap:var(--_sp-5)}}
@container bz-shell (min-width:400px){.t.g ul.list{grid-template-columns:repeat(5,minmax(0,1fr))}}
@container bz-shell (min-width:560px){.t.g ul.list{grid-template-columns:repeat(6,minmax(0,1fr))}}
@container bz-shell (min-width:768px){.t.g ul.list{grid-template-columns:repeat(8,minmax(0,1fr))}}
@container bz-shell (min-width:1024px){.t.g ul.list,.t.a ul.list{grid-template-columns:repeat(10,minmax(0,1fr));gap:var(--_sp-6)}}
@container bz-shell (min-width:1200px){.t.g ul.list,.t.a ul.list{grid-template-columns:repeat(12,minmax(0,1fr))}}
.t.g .item{width:auto}
@container bz-shell (min-width:768px){.t.a .item{width:auto}}
.c ul.list{display:flex;gap:var(--_sp-4);overflow-x:auto;scroll-snap-type:x proximity;scroll-padding-inline:calc(var(--_sp-8) + var(--_sp-2));padding:var(--_sp-3) var(--_sp-6);scrollbar-width:none}
.c ul.list::-webkit-scrollbar{display:none}
.c.w ul.list{flex-wrap:wrap;overflow:visible;padding:var(--_sp-3) var(--_sp-1)}
.c li{flex:none;scroll-snap-align:start;max-width:100%}
.c .item{align-items:center;gap:var(--_sp-4);min-height:44px;max-width:100%;padding:0 var(--_sp-6);border:1px solid var(--_border-strong);border-radius:999px;background:var(--_surface);font-size:.875rem;font-weight:600;transition:transform var(--_d1) var(--_ease-std)}
.c .disc{width:auto;height:auto;background:none;color:var(--_glyph)}
.c .disc.all{background:none;color:var(--_primary-text)}
.c .badge{width:18px;height:18px;inset-block-start:calc(-1 * var(--_sp-3));inset-inline-end:calc(-1 * var(--_sp-3))}
.c .lab{display:block;white-space:nowrap;text-overflow:ellipsis}
.c .cnt{font-size:.8125rem;margin-inline-start:calc(-1 * var(--_sp-1))}
.c .chk{display:none}.c .disc:empty{display:none}.c .mid{min-width:0}.c .cnt:empty,.l .cnt:empty{display:none}
@media (hover:hover) and (pointer:fine){.c .item:hover{background:var(--_surface-muted);border-color:var(--_primary-text)}}
.c .item:active{transform:scale(.97)}
.c .item[aria-disabled="true"]{border-style:dashed;background:var(--_surface)}
.l ul.list{display:flex;flex-direction:column;gap:var(--_sp-2)}
.l .item{align-items:center;gap:var(--_sp-4);min-height:48px;width:100%;padding:var(--_sp-2) var(--_sp-5);border-radius:8px;text-align:start}
.l.cp .item{min-height:44px}
.l .disc{width:36px;height:36px}
.l .badge{display:none}
.l .mid{flex:1;min-width:0;display:flex;flex-direction:column}
.l .lab{display:block;font-size:.875rem;font-weight:500;white-space:nowrap;text-overflow:ellipsis}
.l .chk{width:20px;flex:none;display:grid;place-items:center;color:var(--_primary-text);visibility:hidden}
.l .sel .chk{visibility:visible}
.l .cnt{font-size:.8125rem}
@media (hover:hover) and (pointer:fine){.l .item:hover{background:var(--_surface-muted)}}
.l .item:active{background:var(--_primary-soft)}
.item.sel{font-weight:700;box-shadow:inset 0 0 0 2px var(--_primary)}
.c .item.sel,.l .item.sel{background:var(--_primary-soft)}
.t .item.sel .lab,.l .item.sel .lab{font-weight:700}
.item.sel[aria-disabled="true"]{box-shadow:inset 0 0 0 2px var(--_border-strong)}
.item.sel[aria-disabled="true"] .badge{background:var(--_surface);color:var(--_text-muted);box-shadow:inset 0 0 0 2px var(--_border-strong),0 0 0 2px var(--_surface)}
.arrow{position:absolute;inset-block-start:50%;translate:0 -50%;z-index:calc(var(--_z-base) + 3);width:44px;height:44px;border-radius:50%;border:1px solid var(--_border-strong);background:var(--_surface);color:var(--_text);box-shadow:var(--_shadow);display:none;place-items:center;cursor:pointer}
.arrow.prev{inset-inline-start:var(--_sp-4)}.arrow.next{inset-inline-end:var(--_sp-4)}
.arrow[aria-disabled="true"]{color:var(--_text-muted);cursor:default}
.ov.aa .arrow{display:grid}
@container bz-shell (min-width:768px){.ov.au:focus-within .arrow{display:grid}}
@media (hover:hover) and (pointer:fine){@container bz-shell (min-width:768px){.ov.au .arrow{display:grid}}}
:host(:dir(rtl)) [data-flip]{transform:scaleX(-1)}
.fs ul.list{mask-image:linear-gradient(to right,transparent,currentColor 24px)}
.fe ul.list{mask-image:linear-gradient(to left,transparent,currentColor 24px)}
.fs.fe ul.list{mask-image:linear-gradient(to right,transparent,currentColor 24px,currentColor calc(100% - 24px),transparent)}
:host(:dir(rtl)) .fs ul.list{mask-image:linear-gradient(to left,transparent,currentColor 24px)}
:host(:dir(rtl)) .fe ul.list{mask-image:linear-gradient(to right,transparent,currentColor 24px)}
:host(:dir(rtl)) .fs.fe ul.list{mask-image:linear-gradient(to left,transparent,currentColor 24px,currentColor calc(100% - 24px),transparent)}
.state{display:flex;align-items:center;gap:var(--_sp-5);padding:var(--_sp-6);border-radius:12px;background:var(--_surface);font-size:.875rem}
.state .disc{width:40px;height:40px;background:var(--_surface-muted);color:var(--_text-muted)}
.state.err{border:1px solid var(--_danger-text)}
.state.err .disc{width:48px;height:48px;background:var(--_danger-tint);color:var(--_danger-text)}
.state h3{margin:0 0 var(--_sp-2);font-size:.9375rem}.state p{margin:0}
.notice{display:flex;align-items:center;gap:var(--_sp-4);margin-block-end:var(--_sp-4);padding:var(--_sp-4) var(--_sp-5);border-radius:8px;background:var(--_danger-tint);font-size:.875rem}
.notice svg{color:var(--_danger-text);flex:none}.notice p{margin:0;flex:1}
.retry{min-height:44px;padding:0 var(--_sp-6);border:1px solid var(--_border-strong);border-radius:12px;background:var(--_surface);color:var(--_text);font:inherit;font-size:.875rem;font-weight:600;cursor:pointer;flex:none}
.skel{display:flex;gap:var(--_sp-4);padding:var(--_sp-3) var(--_sp-6);overflow:hidden}
.l .skel{flex-direction:column;padding:0}
.sk{flex:none;background:var(--_surface-muted);border-radius:8px;position:relative;overflow:hidden}
.sk::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,var(--_surface),transparent);animation:sh var(--_period-shimmer) var(--_ease-linear) infinite}
:host{--_dir:1}:host(:dir(rtl)){--_dir:-1}
:host([data-bz-offscreen]) .sk::after{animation-play-state:paused}
@keyframes sh{from{transform:translateX(calc(-100% * var(--_dir)))}to{transform:translateX(calc(100% * var(--_dir)))}}
.sk.tile{width:68px;min-height:96px;border-radius:12px}.sk.chip{height:44px;border-radius:999px}
.sk.row{height:48px;width:100%}

/* Design variants (R-31): variant design values use tile
   presentation; marker .wrap[data-variant]. Default, chip and
   list designs above are unchanged. */
.off{display:none;position:absolute;z-index:calc(var(--_z-base) + 3);inset-block-start:0;inset-inline-end:0;padding:var(--_sp-1) var(--_sp-3);border-radius:999px;background:var(--_v-orange);color:var(--_v-white);font-size:.65625rem;font-weight:900;font-variant-numeric:tabular-nums}
.unit{display:none}
.wrap.dv{position:relative;padding:var(--_sp-6);border-radius:20px;box-shadow:0 20px 44px color-mix(in srgb,var(--_v-ink) 50%,transparent)}
.wrap.dv .hrow h2,.wrap.dv .hrow h3,.wrap.dv .hrow h4,.wrap.dv .hrow h5,.wrap.dv .hrow h6,.wrap.dv .hrow p{font-size:1.1875rem;font-weight:800;letter-spacing:-.02em}
.wrap.dv .vall{font-weight:800}
.wrap.dv ul.list{gap:var(--_sp-5);padding:var(--_sp-3) var(--_sp-1)}
.wrap.dv .item{inline-size:104px;padding:var(--_sp-2);border-radius:16px;box-shadow:none}
.wrap.dv .item.sel{box-shadow:none}
.wrap.dv .disc{inline-size:84px;block-size:84px;border-radius:16px;transition:transform var(--_d2) var(--_ease-enter)}
.wrap.dv.cp .disc{inline-size:64px;block-size:64px}
.wrap.dv .badge{display:none}
.wrap.dv .lab{font-size:.8125rem;font-weight:700;min-height:1.3rem}
.wrap.dv .cnt{font-size:.6875rem}
.wrap.dv .unit{display:inline}
@media (hover:hover) and (pointer:fine){.wrap.dv .item:hover .disc{transform:translateY(-5px) scale(1.05);box-shadow:none}
.wrap.dv .item:hover .lab{text-decoration:none}}
.wrap.dv .item[aria-disabled="true"] .disc{background:var(--_surface-muted);color:var(--_text-muted);box-shadow:none;border-color:transparent}
.dv-loud-bazaar{background:var(--_v-cream);color:var(--_text)}
.dv-loud-bazaar .vall{color:var(--_danger-text)}
.dv-loud-bazaar .disc{block-size:96px;border-radius:44px 44px 16px 16px;background:linear-gradient(180deg,var(--_primary-soft),var(--_v-mint-soft));border:2px solid color-mix(in srgb,var(--_primary) 14%,transparent);color:var(--_primary-text)}
.dv-loud-bazaar .item.sel .disc{background:linear-gradient(180deg,var(--_accent),var(--_v-marigold-dark));border-color:var(--_danger-text);color:var(--_v-white);box-shadow:0 12px 22px color-mix(in srgb,var(--_v-marigold2) 38%,transparent)}
.dv-loud-bazaar .item.sel .lab{color:var(--_danger-text)}
.dv-premium-river{background:color-mix(in srgb,var(--_primary) 78%,var(--_v-night));color:var(--_v-cream);border-radius:8px}
.dv-premium-river .hrow h2,.dv-premium-river .hrow h3,.dv-premium-river .hrow h4,.dv-premium-river .hrow p{font-family:serif;font-weight:400;font-size:1.4375rem}
.dv-premium-river .vall{color:var(--_accent);letter-spacing:.14em;text-transform:uppercase;font-size:.6875rem}
.dv-premium-river .disc{border-radius:50%;border:1px solid color-mix(in srgb,var(--_accent) 42%,transparent);background:color-mix(in srgb,var(--_v-white) 5%,transparent);color:var(--_accent)}
.dv-premium-river .item{color:var(--_v-cream)}
.dv-premium-river .cnt{color:color-mix(in srgb,var(--_v-cream) 72%,var(--_primary))}
.dv-premium-river .item.sel .disc{background:var(--_accent);color:color-mix(in srgb,var(--_primary) 78%,var(--_v-night));box-shadow:0 14px 28px color-mix(in srgb,var(--_v-marigold2) 30%,transparent)}
.dv-premium-river .item.sel .lab{color:var(--_accent)}
.dv-neo-brutal{background:var(--_v-white);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:10px 10px 0 var(--_v-ink)}
.dv-neo-brutal .hrow h2,.dv-neo-brutal .hrow h3,.dv-neo-brutal .hrow h4,.dv-neo-brutal .hrow p{text-transform:uppercase}
.dv-neo-brutal .vall{color:var(--_v-pink)}
.dv-neo-brutal .disc{border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink);background:var(--_v-yellow);color:var(--_v-ink)}
.dv-neo-brutal li:nth-child(2) .disc{background:var(--_v-blue-soft)}
.dv-neo-brutal li:nth-child(3) .disc{background:var(--_v-green-soft)}
.dv-neo-brutal li:nth-child(4) .disc{background:var(--_v-pink-soft)}
.dv-neo-brutal li:nth-child(5) .disc{background:var(--_v-lilac-soft)}
.dv-neo-brutal li:nth-child(6) .disc{background:var(--_v-amber-soft)}
.dv-neo-brutal li:nth-child(7) .disc{background:var(--_v-teal-soft)}
.dv-neo-brutal li:nth-child(8) .disc{background:var(--_v-peach-soft)}
.dv-neo-brutal .item.sel .disc{background:var(--_v-pink);color:var(--_v-white);transform:rotate(-3deg)}
.dv-neo-brutal .lab{text-transform:uppercase;font-size:.75rem}
.dv-rickshaw-art{background:var(--_v-paper);color:var(--_text);padding-block-start:calc(var(--_sp-6) + var(--_sp-5))}
.dv-rickshaw-art::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:14px;border-radius:20px 20px 0 0;background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_primary) 78px 104px)}
.dv-rickshaw-art .vall{color:var(--_v-red)}
.dv-rickshaw-art .disc{border-radius:50%;border:3px dashed color-mix(in srgb,var(--_v-green) 45%,transparent);background:radial-gradient(circle at 50% 38%,var(--_v-gold-pale),var(--_v-gold-soft));color:var(--_v-green)}
.dv-rickshaw-art .item.sel .disc{border-color:var(--_v-white);background:var(--_v-red);color:var(--_v-white);box-shadow:0 14px 26px color-mix(in srgb,var(--_v-red) 32%,transparent)}
.dv-rickshaw-art .item.sel .lab{color:var(--_v-red)}
.dv-swiss-grid{background:var(--_v-white);color:var(--_v-ink);border-radius:0}
.dv-swiss-grid .hrow h2,.dv-swiss-grid .hrow h3,.dv-swiss-grid .hrow h4,.dv-swiss-grid .hrow p{font-size:1.375rem;letter-spacing:-.03em}
.dv-swiss-grid .vall{color:var(--_v-swiss)}
.dv-swiss-grid .disc{border-radius:0;background:var(--_v-grey);color:var(--_v-ink)}
.dv-swiss-grid .item.sel .disc{background:var(--_v-swiss);color:var(--_v-white)}
.dv-swiss-grid .item.sel .lab{color:var(--_v-swiss)}
.dv-swiss-grid .lab{letter-spacing:.08em;text-transform:uppercase;font-size:.71875rem}
.dv-night-market{background:var(--_v-night);color:var(--_v-cream);border-radius:24px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 42%,transparent),0 22px 48px color-mix(in srgb,var(--_v-ink) 72%,transparent)}
.dv-night-market .vall{color:var(--_primary-text)}
.dv-night-market .disc{border-radius:24px;background:color-mix(in srgb,var(--_v-white) 6%,transparent);border:1px solid color-mix(in srgb,var(--_v-white) 13%,transparent);color:var(--_v-lilac)}
.dv-night-market .item{color:var(--_v-cream)}
.dv-night-market .cnt{color:color-mix(in srgb,var(--_v-cream) 66%,var(--_v-violet))}
.dv-night-market .item.sel .disc{background:linear-gradient(145deg,var(--_v-violet),var(--_v-magenta));border-color:transparent;color:var(--_v-white);box-shadow:0 16px 32px color-mix(in srgb,var(--_v-magenta) 38%,transparent)}
.dv-night-market .item.sel .lab{color:var(--_v-magenta)}
.dv-deal-machine{background:var(--_v-white);color:var(--_v-ink);border-radius:12px}
.dv-deal-machine .vall{color:var(--_v-orange)}
.dv-deal-machine .disc{border-radius:16px;background:linear-gradient(160deg,var(--_v-cream2),var(--_v-sand));color:var(--_v-orange)}
.dv-deal-machine .item.sel .disc{outline:3px solid var(--_v-orange);outline-offset:2px}
.dv-deal-machine .item.sel .lab{color:var(--_v-orange)}
.dv-deal-machine .off{display:grid}
.dv-soft-clay{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border-radius:32px}
.dv-soft-clay .vall{color:var(--_v-clay)}
.dv-soft-clay .disc{border-radius:30px;background:linear-gradient(150deg,var(--_v-clay-pale),var(--_v-clay-soft));color:var(--_v-clay);box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-white) 62%,transparent),inset 0 -10px 18px color-mix(in srgb,var(--_v-clay) 16%,transparent)}
.dv-soft-clay .item.sel .disc{background:linear-gradient(150deg,var(--_v-clay-ink),color-mix(in srgb,var(--_v-clay-ink) 78%,var(--_v-clay)));color:var(--_v-clay-bg);box-shadow:0 16px 30px color-mix(in srgb,var(--_v-clay-ink) 32%,transparent)}
.dv-soft-clay .item.sel .lab{color:var(--_v-clay)}
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}
.c .item:active{transform:none}.sk::after{display:none}}
:host([motion="reduce"]) *{transition:none!important;animation:none!important}
:host([motion="reduce"]) .c .item:active{transform:none}
:host([motion="reduce"]) .sk::after{display:none}
@media (forced-colors:active){
.disc,.state .disc{background:Canvas;color:CanvasText;border:1px solid ButtonBorder}
.item{color:CanvasText}.cnt,.rsn{color:CanvasText}
.c .item{background:ButtonFace;color:ButtonText;border-color:ButtonBorder}
.item.sel{box-shadow:none;outline:2px solid Highlight;outline-offset:-2px;background:Canvas;color:CanvasText}
.badge{background:Highlight;color:HighlightText;box-shadow:0 0 0 2px Canvas}
.l .chk{color:Highlight}
.item[aria-disabled="true"]{color:GrayText}.item[aria-disabled="true"] .rsn{color:CanvasText}
.arrow,.retry{background:ButtonFace;color:ButtonText;border-color:ButtonBorder;box-shadow:none}
.state,.notice{background:Canvas;color:CanvasText;border:2px solid CanvasText}
.sk{background:Canvas;border:1px dashed CanvasText}.sk::after{display:none}
ul.list{mask-image:none!important}
.item:focus-visible,.arrow:focus-visible,.retry:focus-visible,.vall:focus-visible{outline:3px solid Highlight;box-shadow:none}
}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
`;
class BzCategoryRail extends HTMLElement {
  static get observedAttributes() { return ATTRS; }
  constructor() {
    super(); this.attachShadow({ mode: "open" });
    this._items = null; this._strings = null; this._nodes = new Map();
    this._built = false; this._announced = "";
    for (const p of ["items","strings","value","variant","layout","mode","label",
      "heading","headingLevel","viewAllHref","viewAllLabel","arrows","density",
      "skeletonCount","disabled","disabledReason","loading","error","locale","numerals","motion","theme"])
      if (Object.hasOwn(this, p)) { const v = this[p]; delete this[p]; this[p] = v; }
  }
  _watchOffscreen() {
    if (this._io || typeof IntersectionObserver === "undefined") return;
    this._io = new IntersectionObserver(([e]) =>
      this.toggleAttribute("data-bz-offscreen", !e.isIntersecting));
    this._io.observe(this);
  }
  connectedCallback() { this._watchOffscreen(); this._render(true); this._scrollSel(true); }
  disconnectedCallback() { this._ro?.disconnect(); this._io?.disconnect(); this._io = null; }
  attributeChangedCallback() { if (this.isConnected) this._render(); }
  _a(n) { return this.getAttribute(n); }
  get variant() { const v = this._a("variant");
    return ["tile","chip","list",...DESIGN_VARIANTS].includes(v) ? v : "tile"; }
  _design() { return DESIGN_VARIANTS.includes(this.variant) ? this.variant : null; }
  _presentation() { return this._design() ? "tile" : this.variant; }
  set variant(v) { this.setAttribute("variant", v); }
  get layout() { const v = this._a("layout"), ok = { tile:["auto","scroll","grid"],
    chip:["auto","scroll","wrap"], list:["auto"] }[this._presentation()];
    return ok.includes(v) ? v : "auto"; }
  set layout(v) { this.setAttribute("layout", v); }
  get mode() { return this._a("mode") ?? "navigation"; }
  set mode(v) { this.setAttribute("mode", v); }
  get value() { return this._a("value"); }
  set value(v) { v == null ? this.removeAttribute("value") : this.setAttribute("value", v); }
  get label() { return this._a("label"); } set label(v) { this._set("label", v); }
  get heading() { return this._a("heading"); } set heading(v) { this._set("heading", v); }
  get headingLevel() { return this._a("heading-level") ?? "2"; }
  set headingLevel(v) { this.setAttribute("heading-level", v); }
  get viewAllHref() { return this._a("view-all-href"); }
  set viewAllHref(v) { this._set("view-all-href", v); }
  get viewAllLabel() { return this._a("view-all-label"); }
  set viewAllLabel(v) { this._set("view-all-label", v); }
  get arrows() { const v = this._a("arrows"); return ["auto","always","never"].includes(v) ? v : "auto"; }
  set arrows(v) { this.setAttribute("arrows", v); }
  get density() { return this._a("density") === "compact" ? "compact" : "default"; }
  set density(v) { this.setAttribute("density", v); }
  get skeletonCount() { const n = parseInt(this._a("skeleton-count"), 10);
    return Number.isInteger(n) ? Math.min(24, Math.max(1, n)) : null; }
  set skeletonCount(v) { this.setAttribute("skeleton-count", v); }
  get disabled() { return this.hasAttribute("disabled"); }
  set disabled(v) { this.toggleAttribute("disabled", !!v); }
  get disabledReason() { return this._a("disabled-reason"); }
  set disabledReason(v) { this._set("disabled-reason", v); }
  get loading() { return this.hasAttribute("loading"); }
  set loading(v) { this.toggleAttribute("loading", !!v); }
  get error() { return this._a("error"); } set error(v) { this._set("error", v); }
  get locale() { return this._a("locale"); } set locale(v) { this._set("locale", v); }
  get numerals() { const v = this._a("numerals"); return v === "latn" || v === "beng" ? v : null; }
  set numerals(v) { this._set("numerals", v); }
  get motion() { return this._a("motion") === "reduce" ? "reduce" : "auto"; }
  set motion(v) { this.setAttribute("motion", v); }
  get theme() { return this._a("theme"); } set theme(v) { this._set("theme", v); }
  _set(n, v) { v == null ? this.removeAttribute(n) : this.setAttribute(n, v); }
  get items() { return this._items ?? this._parseItems(); }
  set items(v) { this._items = Array.isArray(v) ? v : null; if (this.isConnected) this._render(); }
  get strings() { return this._strings; }
  set strings(v) { this._strings = v && typeof v === "object" ? v : null;
    if (this.isConnected) this._render(); }
  _parseItems() {
    try { const v = JSON.parse(this._a("items") ?? "null");
      return Array.isArray(v) ? v : []; } catch { return []; }
  }
  _validItems() {
    const seen = new Set(), out = [];
    for (const it of this.items ?? []) {
      if (!it || typeof it.id !== "string" || !it.id || seen.has(it.id)) continue;
      if (typeof it.label !== "string" || !it.label.trim()) continue;
      seen.add(it.id); out.push(it); if (out.length === 64) break;
    }
    return out;
  }
  _locale() { return bzLocale(this); }
  _count(n) {
    /* Category counts are class P: prose follows language, explicit
       numerals choice wins. */
    return bzDig(bzGroup(n), bzSys(this, "P", this._locale()));
  }
  _t(key, vars = {}) {
    const table = bzLocale(this) === "bn" && BN_REVIEWED ? STRINGS.bn : STRINGS.en;
    let t = this._strings?.[key] ?? table[key] ?? STRINGS.en[key] ?? key;
    for (const [k, v] of Object.entries(vars)) t = t.replaceAll(`{${k}}`, v);
    return t;
  }
  _reduced() { return this.motion === "reduce" ||
    matchMedia("(prefers-reduced-motion: reduce)").matches; }
  _scrollable() { return this._presentation() === "chip" ? this.layout !== "wrap"
    : this._presentation() === "tile" && (this.layout === "scroll" ||
      (this.layout === "auto" && this.clientWidth < 768)); }
  _render(first = false) {
    const mode = this.mode, badMode = !["navigation","filter"].includes(mode);
    const items = badMode ? [] : this._validItems();
    const hasError = badMode || this.hasAttribute("error");
    const loading = this.loading && !hasError;
    const state = hasError ? (items.length ? "notice" : "error")
      : loading && !items.length ? "loading" : items.length ? "items" : "empty";
    if (!this._built) {
      this.shadowRoot.innerHTML = `<style>${CSS}</style><div class="wrap"></div>
        <div class="vh" role="status" aria-live="polite"></div>`;
      this._wrap = this.shadowRoot.querySelector(".wrap");
      this._live = this.shadowRoot.querySelector("[role=status]");
      this._built = true;
      this._wrap.addEventListener("click", (e) => this._click(e));
      this._wrap.addEventListener("keydown", (e) => this._keys(e));
      this._wrap.addEventListener("scroll", () => this._overflow(), true);
      this._ro = new ResizeObserver(() => this._overflow());
      this._ro.observe(this);
    }
    const focusId = this.shadowRoot.activeElement?.dataset?.id;
    const w = this._wrap;
    w.lang = this._locale() === "bn" && !BN_REVIEWED && !this._strings ? "en" : this._locale();
    if (loading) w.setAttribute("aria-busy", "true"); else w.removeAttribute("aria-busy");
    w.dataset.variant = this._design() ?? this.variant;
    w.className = "wrap " + this._presentation()[0] + " " + this.layout[0] +
      (this._design() ? ` dv dv-${this._design()}` : "") +
      (this.density === "compact" ? " cp" : "") +
      (this.arrows === "always" ? " aa" : this.arrows === "auto" ? " au" : "") +
      (this._ov ? " ov" : "") + (this._fs ? " fs" : "") + (this._fe ? " fe" : "");
    let head = "";
    if (this.heading) {
      const lv = ["2","3","4","5","6"].includes(this.headingLevel) ? this.headingLevel : null;
      const tag = lv ? `h${lv}` : "p";
      const va = this.viewAllHref && this.viewAllLabel && hrefOk(this.viewAllHref)
        ? `<a class="vall" href="${esc(this.viewAllHref)}"${this.disabled
            ? ' aria-disabled="true" tabindex="-1"' : ""}>${esc(this.viewAllLabel)}</a>` : "";
      head = `<div class="hrow"><${tag}>${esc(this.heading)}</${tag}>${va}</div>`;
    }
    const hint = this.disabled && this.disabledReason
      ? `<p class="hint">${esc(this.disabledReason)}</p>` : "";
    let body = "";
    if (state === "error") {
      body = `<div class="state err"><span class="disc">${icon("error-cross", 24)}</span>
        <div><h3>${esc(this.error || this._t("errorHeading"))}</h3>
        <p>${esc(this._t("errorBody"))}</p></div>
        <button type="button" class="retry" data-retry>${esc(this._t("retry"))}</button></div>`;
    } else if (state === "loading") {
      const n = this.skeletonCount ?? { tile:8, chip:6, list:6 }[this._presentation()];
      const cls = { tile:"tile", chip:"chip", list:"row" }[this._presentation()];
      const widths = [96,120,84,132];
      body = `<div class="skel" aria-hidden="true">${Array.from({ length:n }, (_, i) =>
        `<span class="sk ${cls}"${cls === "chip" ? ` style="width:${widths[i % 4]}px"` : ""}></span>`).join("")}</div>`;
    } else if (state === "empty") {
      body = `<div class="state"><span class="disc">${icon("categories", 20)}</span>
        <p>${esc(this._t("empty"))}</p><slot name="action"></slot></div>`;
    } else {
      const notice = state === "notice" ? `<div class="notice">${icon("error-cross", 16)}
        <p>${esc(this.error || this._t("errorHeading"))}</p>
        <button type="button" class="retry" data-retry>${esc(this._t("retry"))}</button></div>` : "";
      const label = esc(this.label || this._t("categories"));
      const region = mode === "filter"
        ? `<div role="radiogroup" aria-label="${label}"${loading ? ' aria-busy="true"' : ""}>`
        : `<nav aria-label="${label}"${loading ? ' aria-busy="true"' : ""}>`;
      body = `${notice}<div class="railwrap">${region}<ul class="list"></ul>${mode === "filter" ? "</div>" : "</nav>"}
        <button type="button" class="arrow prev" data-arrow="-1" aria-label="${esc(this._t("scrollBack"))}">${icon("chevron-left", 20)}</button>
        <button type="button" class="arrow next" data-arrow="1" aria-label="${esc(this._t("scrollForward"))}">${icon("chevron-right", 20)}</button></div>`;
    }
    const sig = `${state}|${mode}|${head}|${hint}|${this.label}|${this._locale()}|${loading}|${body.includes("notice") ? body : ""}`;
    if (this._sig !== sig) { w.innerHTML = head + hint + body; this._sig = sig; this._nodes.clear(); }
    if (state === "items" || state === "notice") this._patchItems(items, mode);
    const msg = state === "loading" ? this._t("loading")
      : state === "error" || state === "notice" ? (this.error || this._t("errorHeading")) : "";
    if (!first && msg && msg !== this._announced) this._live.textContent = msg;
    this._announced = msg;
    if (focusId && !this.shadowRoot.activeElement) {
      const el = this._nodes.get(focusId)?.querySelector(".item") ||
        this.shadowRoot.querySelector(".item");
      el?.focus({ preventScroll: true });
    }
    this._overflow();
    if (!first) this._scrollSel(false);
  }
  _itemHTML(it, mode) {
    const sel = this.value != null && it.id === this.value;
    const badHref = mode === "navigation" && !hrefOk(it.href);
    const dis = !!it.disabled || badHref;
    const reason = dis ? (it.disabledReason || this._t("unavailableReason")) : "";
    const count = Number.isInteger(it.count) && it.count >= 0 ? it.count : null;
    const key = typeof it.iconKey === "string" ? it.iconKey : null;
    const glyph = key === null ? "generic" : Object.hasOwn(ICONS, key) ? key
      : TINT[key] ? "generic" : "categories";
    const tintSlot = [1,2,3,4,5,6,7,8].includes(it.tint) ? it.tint : TINT[key];
    const discount = Number.isInteger(it.discountPercent)
      && it.discountPercent >= 1 && it.discountPercent <= 99
      && typeof it.discountAsOf === "string" && it.discountAsOf.trim()
      ? it.discountPercent : null;
    const size = this._design() ? (this.density === "compact" ? 28 : 36)
      : this._presentation() === "tile" ? (this.density === "compact" ? 20 : 24)
      : this._presentation() === "list" ? 20 : 16;
    const nameParts = [];
    if (dis) nameParts.push(this._t("unavailable", { label: it.label, reason }));
    else {
      if (count !== null) nameParts.push(this._t("count", { label: it.label, count: this._count(count) }));
      if (sel && mode === "navigation")
        nameParts.push(this._t("current", { label: it.label }));
      if (discount !== null && this._design() === "deal-machine")
        nameParts.push(this._t("discount",
          { percent: this._count(discount), date: it.discountAsOf }));
    }
    const hidden = nameParts.length
      ? `<span class="vh">${esc(nameParts.join(". "))}</span>` : "";
    const inner = `<span class="dw"><span class="disc${key === "categories" ? " all" : ""}"
        ${tintSlot && key !== "categories" ? `style="--_tint:var(--_t${tintSlot})"` : ""}>${key === null && this._presentation() === "chip" ? "" : icon(glyph, size)}</span>
        <span class="badge">${icon("check", 14)}</span>
        ${discount !== null ? `<span class="off" aria-hidden="true">-${esc(this._count(discount))}%</span>` : ""}</span>
      <span class="mid"><span class="lab"><bdi${hidden ? ' aria-hidden="true"' : ""}>${esc(it.label)}</bdi>${hidden}</span>
      ${reason ? `<span class="rsn" aria-hidden="true"><bdi>${esc(reason)}</bdi></span>` : ""}</span>
      <span class="chk">${icon("check", 16)}</span>
      <span class="cnt" aria-hidden="true">${count !== null
        ? `<bdi>${esc(this._count(count))}</bdi> <span class="unit">${esc(this._t("itemsSuffix"))}</span>` : ""}</span>`;
    const cls = `item${sel ? " sel" : ""}`;
    const disAttr = dis || this.disabled ? ' aria-disabled="true"' : "";
    if (mode === "filter") {
      const tab = this.disabled ? -1 : this._rovingId === it.id ? 0 : -1;
      return `<button type="button" class="${cls}" data-id="${esc(it.id)}" role="radio"
        aria-checked="${sel}" tabindex="${tab}"${disAttr} title="${esc(it.label)}">${inner}</button>`;
    }
    if (dis) return `<button type="button" class="${cls}" data-id="${esc(it.id)}"
      ${sel ? 'aria-current="true"' : ""}${disAttr}${this.disabled ? ' tabindex="-1"' : ""}
      title="${esc(it.label)}">${inner}</button>`;
    return `<a class="${cls}" data-id="${esc(it.id)}" href="${esc(it.href)}"
      ${sel ? 'aria-current="true"' : ""}${this.disabled ? ' aria-disabled="true" tabindex="-1"' : ""}
      title="${esc(it.label)}">${inner}</a>`;
  }
  _patchItems(items, mode) {
    const ul = this._wrap.querySelector("ul.list"); if (!ul) return;
    if (mode === "filter") {
      const ids = items.map((i) => i.id);
      if (!ids.includes(this._rovingId))
        this._rovingId = ids.includes(this.value) ? this.value
          : (items.find((i) => !i.disabled) ?? items[0])?.id;
    }
    const keep = new Set();
    items.forEach((it, idx) => {
      keep.add(it.id);
      let li = this._nodes.get(it.id);
      if (!li) { li = document.createElement("li"); this._nodes.set(it.id, li); }
      const html = this._itemHTML(it, mode);
      if (li._html !== html) {
        const hadFocus = li.contains(this.shadowRoot.activeElement);
        li.innerHTML = html; li._html = html;
        if (hadFocus) li.querySelector(".item")?.focus({ preventScroll: true });
      }
      if (ul.children[idx] !== li) ul.insertBefore(li, ul.children[idx] ?? null);
    });
    ul.classList.toggle("has-count",
      items.some((i) => Number.isInteger(i.count) && i.count >= 0));
    for (const [id, li] of this._nodes)
      if (!keep.has(id)) { li.remove(); this._nodes.delete(id); }
  }
  _overflow() {
    const ul = this._wrap?.querySelector("ul.list"); if (!ul) return;
    const scroll = this._scrollable() && ul.scrollWidth > ul.clientWidth + 1;
    this._ov = scroll; this._wrap.classList.toggle("ov", scroll);
    const max = ul.scrollWidth - ul.clientWidth;
    const pos = Math.abs(ul.scrollLeft);
    this._fs = scroll && pos > 1; this._fe = scroll && pos < max - 1;
    this._wrap.classList.toggle("fs", this._fs);
    this._wrap.classList.toggle("fe", this._fe);
    const [prev, next] = this._wrap.querySelectorAll(".arrow");
    prev?.setAttribute("aria-disabled", String(!scroll || pos <= 1));
    next?.setAttribute("aria-disabled", String(!scroll || pos >= max - 1));
  }
  _scrollSel(first) {
    if (!first && this._lastValue === this.value) return;
    this._lastValue = this.value;
    const ul = this._wrap?.querySelector("ul.list");
    if (!ul || !this._scrollable() || this.value == null) return;
    if (!first && this.shadowRoot.activeElement) return;
    const li = this._nodes.get(this.value); if (!li) return;
    const rtl = getComputedStyle(this).direction === "rtl";
    const offset = li.offsetLeft - 28;
    const left = rtl ? -offset : offset;
    ul.scrollTo({ left,
      behavior: first || this._reduced() ? "auto" : "smooth" });
  }
  _click(e) {
    if (e.target.closest("[data-retry]")) {
      this.dispatchEvent(new CustomEvent("bz-category-retry",
        { bubbles: true, composed: true, detail: { origin: "rail" } }));
      return;
    }
    const arrow = e.target.closest("[data-arrow]");
    if (arrow) {
      if (arrow.getAttribute("aria-disabled") === "true") return;
      const ul = this._wrap.querySelector("ul.list");
      const rtl = getComputedStyle(this).direction === "rtl";
      const left = Number(arrow.dataset.arrow) * ul.clientWidth * 0.8 * (rtl ? -1 : 1);
      ul.scrollBy({ left,
        behavior: this._reduced() ? "auto" : "smooth" });
      return;
    }
    if (e.target.closest(".vall") && this.disabled) { e.preventDefault(); return; }
    const item = e.target.closest(".item"); if (!item) return;
    const id = item.dataset.id;
    if (this.disabled || item.getAttribute("aria-disabled") === "true") {
      e.preventDefault(); return;
    }
    if (this.mode === "filter") {
      if (id === this.value) return;
      this.dispatchEvent(new CustomEvent("bz-category-select",
        { bubbles: true, composed: true,
          detail: { id, previousValue: this.value ?? null } }));
      return;
    }
    if (id === this.value && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey
        && e.button === 0) e.preventDefault();
  }
  _keys(e) {
    if (this.mode !== "filter") return;
    const item = e.target.closest(".item"); if (!item) return;
    const els = [...this._wrap.querySelectorAll(".item")];
    const i = els.indexOf(item);
    const rtl = getComputedStyle(this).direction === "rtl";
    const nextKey = rtl ? "ArrowLeft" : "ArrowRight";
    const prevKey = rtl ? "ArrowRight" : "ArrowLeft";
    let j = null;
    if (e.key === nextKey) j = (i + 1) % els.length;
    else if (e.key === prevKey) j = (i - 1 + els.length) % els.length;
    else if (e.key === "Home") j = 0;
    else if (e.key === "End") j = els.length - 1;
    else return;
    e.preventDefault();
    this._rovingId = els[j].dataset.id;
    els.forEach((el, k) => el.tabIndex = k === j ? 0 : -1);
    els[j].setAttribute("data-bz-focus-ring", "");
    els[j].addEventListener("blur",
      () => els[j].removeAttribute("data-bz-focus-ring"), { once: true });
    els[j].focus();
  }
}
if (!customElements.get("bz-category-rail"))
  customElements.define("bz-category-rail", BzCategoryRail);
