/**
 * bz-category-menu — header category mega-menu, disclosure navigation. variant: loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay; absent/unknown=default.
 *
 * One data family with bz-category-rail: same item schema (plus
 * menu-only children, one level), same 21 cat- icon keys, same tint
 * recipes, same selected law (2px inset ring + weight 700 + check,
 * glyph stays outline). Semantics are navigation only: real anchors,
 * category rows with children are disclosure buttons whose destination
 * is the "All {label}" link in the child region. Never role="menu",
 * never menuitem, no type-ahead, no bz-category-select.
 *
 * Presentations: auto (panel at container 768 and up, modal sheet
 * below), panel (non-modal floating disclosure), sheet (modal,
 * accordion), inline (no trigger, panel content only — the form
 * slotted into bz-market-header slot="category-panel", where the
 * header owns the trigger, panel visibility, hover intent, Escape
 * and focus return; also auto-selected when assigned to that slot
 * with no presentation attribute). Inline is a coined value beyond
 * the spec enum, following the filter-panel inline/sheet precedent.
 *
 * Controlled: host owns items, counts, hrefs and value; absent items
 * render the empty state, absent value marks nothing. No categories,
 * counts or All item are ever invented. open is controlled once the
 * host sets the attribute or property; otherwise toggle requests
 * apply unless the host cancels bz-category-menu-toggle.
 *
 * Zero emoji; every glyph is a custom icon embedded below by closed
 * key, exact delivered bodies (24 viewBox, 1.8 stroke), used keys
 * only: all 21 cat- keys plus categories, check, chevron-down,
 * chevron-right, close, error-cross, generic. Unknown iconKey renders
 * the categories glyph with no tint beside the intact label.
 *
 * Events (bubbles + composed, literal names):
 *   bz-category-menu-toggle {open, previousOpen, origin} cancelable,
 *     origin trigger|escape|outside|focus-leave|link|hover|
 *     superseded|programmatic; never in inline presentation
 *   bz-category-retry {origin: "menu"}
 * Every built-in string is overridable by its label-* attribute or
 * the strings property, aria templates included. Bangla catalog is
 * draft, speaker-review-required: BN_REVIEWED is false, so bn locale
 * renders labelled English fallback (lang="en") for component chrome;
 * host strings render as supplied.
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
/* bz.overlay-stack.v1: canonical overlay registry, copy verbatim. */
const bzStack=()=>{const k=Symbol.for("bz.overlay-stack.v1");
 return globalThis[k]??={entries:[],subscribers:new Set(),lock:null}};
const bzNotify=s=>{for(const f of[...s.subscribers])f()};
const bzRegister=e=>{const s=bzStack(),d=document.documentElement,b=document.body;
 if(!s.entries.length){s.lock=[d.style.overflow,b.style.overflow,b.style.paddingInlineEnd];
  const w=innerWidth-d.clientWidth;d.style.overflow=b.style.overflow="hidden";
  if(w>0)b.style.paddingInlineEnd=w+"px"}
 s.entries.push(e);bzNotify(s)};
const bzRemove=id=>{const s=bzStack(),i=s.entries.findIndex(e=>e.id===id);
 if(i<0)return;s.entries.splice(i,1);
 if(!s.entries.length&&s.lock){document.documentElement.style.overflow=s.lock[0];
  document.body.style.overflow=s.lock[1];document.body.style.paddingInlineEnd=s.lock[2];
  s.lock=null}bzNotify(s)};
/* /bz.overlay-stack.v1 */
// Icon subset: canonical manifest keys, exact delivered bodies.
// Do not edit path data here; change the icon spec and re-copy.
const ICONS = Object.freeze({
  "cat-phone": '<path d="M8.5 3h7a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z"/><path d="M10.5 6.6h3"/><path d="M10.4 17.4h3.2"/>',
  "cat-fashion": '<path d="M9.2 4.2L3.8 7.2l2 3.8L8 9.8v10h8v-10l2.2 1.2 2-3.8-5.4-3Q12 6.8 9.2 4.2Z"/>',
  "cat-home-living": '<path d="M7.6 4h8.8l2.4 7H5.2Z"/><path d="M12 11v9.2"/><path d="M8 20.2h8"/>',
  "cat-beauty": '<path d="M9.2 11.2V6.8L14.8 4.6v6.6"/><path d="M9.6 11.2h4.8a1.8 1.8 0 0 1 1.8 1.8v5.4a1.8 1.8 0 0 1-1.8 1.8H9.6a1.8 1.8 0 0 1-1.8-1.8V13a1.8 1.8 0 0 1 1.8-1.8Z"/><path d="M7.8 15.6h8.4"/>',
  "cat-grocery": '<path d="M12 8.4C10.8 6.8 8.8 6.2 7 7 4.9 7.9 4 10.6 4.7 13.8c.7 3.1 2.7 6.4 4.7 6.4 1 0 1.5-.5 2.6-.5s1.6.5 2.6.5c2 0 4-3.3 4.7-6.4.7-3.2-.2-5.9-2.3-6.8-1.8-.8-3.8-.2-5 1.4Z"/><path d="M12 8.4c0-1.8.6-3.2 1.8-4.2"/>',
  "cat-electronics": '<path d="M5.9 14.8V10.6a6.1 6.1 0 0 1 12.2 0v4"/><rect x="3.4" y="13" width="5" height="7" rx="2.5"/><rect x="15.6" y="13" width="5" height="7" rx="2.5"/>',
  "cat-computer": '<path d="M7 4.6h10a2 2 0 0 1 2 2v9.2H5V6.6a2 2 0 0 1 2-2Z"/><path d="M5 15.8L3.6 19.6h16.8L19 15.8"/>',
  "cat-appliance": '<path d="M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z"/><circle cx="12" cy="13" r="3.8"/><path d="M7.2 7.2h2.8"/>',
  "cat-furniture": '<path d="M7.2 14.6V6.4A2.4 2.4 0 0 1 9.6 4h4.8a2.4 2.4 0 0 1 2.4 2.4v8.2"/><path d="M12 4v10.6"/><path d="M5.2 14.6h13.6l-1 2.6H6.2Z"/><path d="M7 17.2v3M17 17.2v3"/>',
  "cat-sports": '<circle cx="12" cy="12" r="8.4"/><path d="M6.8 5.4c2.6 3.8 2.6 9.4 0 13.2"/><path d="M17.2 5.4c-2.6 3.8-2.6 9.4 0 13.2"/>',
  "cat-toys": '<path d="M12 6.8c-.8-.8-1.8-1.4-2.8-1.8C6.8 3.4 3.8 4.6 3.9 7.2c.1 2 1.3 3 1.7 3.4-1.2 1.8-1 7.2 2 9.2 2 1.4 6.8 1.4 8.8 0 3-2 3.2-7.4 2-9.2.4-.4 1.6-1.4 1.7-3.4.1-2.6-2.9-3.8-5.3-2.2-1 .4-2 1-2.8 1.8Z"/><circle cx="9.6" cy="12.2" r="1.3" fill="currentColor" stroke="none"/><circle cx="14.4" cy="12.2" r="1.3" fill="currentColor" stroke="none"/><path d="M9.8 16.2c1.4 1.2 3 1.2 4.4 0"/>',
  "cat-books": '<path d="M12 6.4C10 4.8 7 4.2 4 4.6v13.8c3-.4 6 .2 8 1.8 2-1.6 5-2.2 8-1.8V4.6c-3-.4-6 .2-8 1.8Z"/><path d="M12 6.4v13.8"/>',
  "cat-automotive": '<path d="M4.6 20.2v-5c0-1.4.9-2.6 2.2-3l.9-5C8.1 5 9.4 3.6 11 3.6h2c1.6 0 2.9 1.4 3.3 3.6l.9 5c1.3.4 2.2 1.6 2.2 3v5Z"/><path d="M6.8 12.2h10.4"/><circle cx="8.6" cy="16.2" r="1.3" fill="currentColor" stroke="none"/><circle cx="15.4" cy="16.2" r="1.3" fill="currentColor" stroke="none"/>',
  "cat-health": '<path d="M5 13L13 5a4.3 4.3 0 0 1 6 6L11 19a4.3 4.3 0 0 1-6-6Z"/><path d="M9 15L15 9"/>',
  "cat-baby": '<path d="M9.6 7.4c0-2.2 1-3.8 2.4-3.8s2.4 1.6 2.4 3.8"/><path d="M7.4 7.4h9.2v3.2H7.4Z"/><path d="M8.6 10.6v7.2a2.6 2.6 0 0 0 2.6 2.6h1.6a2.6 2.6 0 0 0 2.6-2.6v-7.2"/><path d="M13.4 13.8h2M13.4 17.4h2"/>',
  "cat-pet": '<ellipse cx="12" cy="16.2" rx="5" ry="3.8"/><circle cx="5" cy="9.4" r="1.5" fill="currentColor" stroke="none"/><circle cx="9.2" cy="6.4" r="1.5" fill="currentColor" stroke="none"/><circle cx="14.8" cy="6.4" r="1.5" fill="currentColor" stroke="none"/><circle cx="19" cy="9.4" r="1.5" fill="currentColor" stroke="none"/>',
  "cat-tools": '<path d="M6.2 4h11.6a1.6 1.6 0 0 1 1.6 1.6v1.4a1.6 1.6 0 0 1-1.6 1.6h-4v9.8a1.8 1.8 0 0 1-3.6 0V8.6h-4A1.6 1.6 0 0 1 4.6 7V5.6A1.6 1.6 0 0 1 6.2 4Z"/><path d="M15.8 4v4.6"/>',
  "cat-jewellery": '<path d="M12 3.8l3.6 3.4L12 10.6 8.4 7.2Z"/><circle cx="12" cy="15.6" r="5"/>',
  "cat-shoes": '<path d="M3.8 19.6V14c0-1.1.8-2 1.8-2.3l2.4-.4 2.6-4.6c.5-.9 1.7-1.1 2.6-.5 1.8 1.9 3.6 3.4 5.4 4.2 1.1.5 1.8 1.5 1.8 2.7v6.5Z"/><path d="M3.8 16h16.6"/>',
  "cat-bags": '<path d="M5.4 9.6h13.2l-1 9.2a2 2 0 0 1-2 1.8H8.4a2 2 0 0 1-2-1.8Z"/><path d="M8.6 9.6V7.8a3.4 3.4 0 0 1 6.8 0v1.8"/><circle cx="12" cy="13.8" r="1.3" fill="currentColor" stroke="none"/>',
  "cat-watches": '<circle cx="12" cy="12" r="5.6"/><path d="M9.4 6.8L10 3.8h4l.6 3"/><path d="M9.4 17.2l.6 3h4l.6-3"/><path d="M12 9.6V12l2 1.4"/>',
  "categories": '<path d="M5.6 4h3a1.6 1.6 0 0 1 1.6 1.6v3a1.6 1.6 0 0 1-1.6 1.6h-3A1.6 1.6 0 0 1 4 8.6v-3A1.6 1.6 0 0 1 5.6 4Z"/><path d="M15.4 4h3a1.6 1.6 0 0 1 1.6 1.6v3a1.6 1.6 0 0 1-1.6 1.6h-3a1.6 1.6 0 0 1-1.6-1.6v-3A1.6 1.6 0 0 1 15.4 4Z"/><path d="M5.6 13.8h3a1.6 1.6 0 0 1 1.6 1.6v3a1.6 1.6 0 0 1-1.6 1.6h-3A1.6 1.6 0 0 1 4 18.4v-3a1.6 1.6 0 0 1 1.6-1.6Z"/><path d="M15.4 13.8h3a1.6 1.6 0 0 1 1.6 1.6v3a1.6 1.6 0 0 1-1.6 1.6h-3a1.6 1.6 0 0 1-1.6-1.6v-3a1.6 1.6 0 0 1 1.6-1.6Z"/>',
  "check": '<path d="M4 12.8l5.2 5.2L20 6.8"/>',
  "chevron-down": '<path d="M6 9.5l6 6 6-6"/>',
  "chevron-right": '<path d="M9.5 6l6 6-6 6"/>',
  "close": '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
  "error-cross": '<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
  "generic": '<path d="M7.5 3.9h9a3.6 3.6 0 0 1 3.6 3.6v9a3.6 3.6 0 0 1-3.6 3.6h-9a3.6 3.6 0 0 1-3.6-3.6v-9a3.6 3.6 0 0 1 3.6-3.6Z" stroke-dasharray="3.4 2.6"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
});
const ICON_FLIP = Object.freeze(new Set(["chevron-right"]));
function icon(key, size) {
  const known = Object.hasOwn(ICONS, key);
  const body = known ? ICONS[key] : ICONS.generic;
  const flip = known && ICON_FLIP.has(key) ? " data-flip" : "";
  return `<svg class="ic" viewBox="0 0 24 24" width="${size}" height="${size}"`
    + ` fill="none" stroke="currentColor" stroke-width="1.8"`
    + ` stroke-linecap="round" stroke-linejoin="round"`
    + ` aria-hidden="true" focusable="false"${flip}>${body}</svg>`;
}
/* Tint recipe family per cat- key (decorative only, seat-85
   reconciliation): slots 1-8 are kids/home/grocery/sports/
   electronics/books/beauty/fashion. Same map as bz-category-rail. */
const TINT = { "cat-baby":1,"cat-toys":1,"cat-home-living":2,"cat-furniture":2,"cat-tools":2,
  "cat-grocery":3,"cat-health":3,"cat-pet":3,"cat-sports":4,"cat-electronics":5,"cat-appliance":5,
  "cat-computer":5,"cat-phone":5,"cat-automotive":5,"cat-books":6,"cat-beauty":7,"cat-jewellery":7,
  "cat-watches":7,"cat-fashion":8,"cat-bags":8,"cat-shoes":8 };
/* bz-strings:begin */
const STRINGS = {
  en: {
    "label-categories": "Categories",
    "label-all-in-category": "All {label}",
    "label-current": "{label}, current category",
    "label-unavailable": "{label}, unavailable: {reason}",
    "label-unavailable-reason": "Unavailable",
    "label-count": "{label}, {count}",
    "label-close": "Close categories",
    "label-loading": "Loading categories",
    "label-error-heading": "Categories could not be loaded",
    "label-error-body": "Check your connection and try again.",
    "label-retry": "Try again",
    "label-empty": "No categories are available here.",
  },
  /* Bangla drafts: speaker review required before production use. */
  bn: {
    "label-categories": "ক্যাটাগরি",
    "label-all-in-category": "সব {label}",
    "label-current": "{label}, বর্তমান ক্যাটাগরি",
    "label-unavailable": "{label}, পাওয়া যাচ্ছে না: {reason}",
    "label-unavailable-reason": "পাওয়া যাচ্ছে না",
    "label-count": "{label}, {count}",
    "label-close": "ক্যাটাগরি বন্ধ করুন",
    "label-loading": "ক্যাটাগরি লোড হচ্ছে",
    "label-error-heading": "ক্যাটাগরি লোড করা যায়নি",
    "label-error-body": "সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।",
    "label-retry": "আবার চেষ্টা করুন",
    "label-empty": "এখানে কোনো ক্যাটাগরি নেই।",
  },
};
const BN_REVIEWED = false; /* draft Bangla never renders: labelled English fallback */
/* bz-strings:end */
const esc = (s) => String(s ?? "").replace(/[&<>"']/g,
  (c) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
/* Href allowlist: same-site relative and https only; protocol-relative,
   other schemes and embedded whitespace/control characters rejected.
   No target is ever set by the component. */
const hrefOk = (h) => typeof h === "string" && h !== ""
  && !/[\s\u0000-\u001f\u007f]/.test(h) && !h.startsWith("//")
  && (/^https:\/\//i.test(h) || !/^[a-z][a-z0-9+.-]*:/i.test(h));
const DESIGN_VARIANTS = ["loud-bazaar","premium-river","neo-brutal",
  "rickshaw-art","swiss-grid","night-market","deal-machine","soft-clay"];
const ATTRS = ["label","value","open","presentation","variant","heading-level",
  "density","skeleton-count","disabled","disabled-reason","loading",
  "error","locale","numerals","motion","theme","items","panel-landmark",
  "label-categories","label-all-in-category","label-current",
  "label-unavailable","label-unavailable-reason","label-count","label-close",
  "label-loading","label-error-heading","label-error-body","label-retry",
  "label-empty"];
let SEQ = 0;
const OPEN_MENUS = new Set(); /* one non-modal panel at a time */
/* Alias block (R-02 applied form): private aliases with light-dark()
   fallbacks carrying canonical seat-85 values. Raw hex lives only
   here. Known limit: explicit theme does not override host-set
   --bz-* tokens on ancestors. */
const CSS = `
:host{display:block;position:relative;container-type:inline-size;container-name:bz-shell;
color-scheme:light;
--_surface:var(--bz-surface,light-dark(#FFFDF7,#1E1C1A));
--_surface-muted:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));
--_surface-inset:var(--bz-surface-inset,light-dark(#EAE0C9,#0F0E0C));
--_overlay:var(--bz-surface-overlay,light-dark(#FFFFFF,#373431));
--_text:var(--bz-text,light-dark(#1D2A23,#F7ECDE));
--_text-muted:var(--bz-text-muted,light-dark(#4C5A50,#CDBFAC));
--_border:var(--bz-border,light-dark(#D9CFB8,#4B463F));
--_border-strong:var(--bz-border-strong,light-dark(#776F5C,#958A7A));
--_primary:var(--bz-primary,light-dark(#09555B,#1DA3C2));
--_primary-soft:var(--bz-primary-soft,light-dark(#DCEEE9,#1E3438));
--_primary-text:var(--bz-primary-text,light-dark(#06444A,#41CBEB));
--_danger-text:var(--bz-danger-text,light-dark(#9C1F18,#FF8E80));
--_danger-tint:var(--bz-danger-tint,light-dark(#F9E3DE,#4E251E));
--_focus-ring:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));
--_focus-inner:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));
--_scrim:var(--bz-scrim,light-dark(rgb(23 32 27 / 0.56),rgb(5 4 3 / 0.76)));
--_t1:light-dark(#F3E4E2,#4D2922);--_t2:light-dark(#F2E6DE,#422E20);
--_t3:light-dark(#D7EFDB,#223822);--_t4:light-dark(#D4EDEB,#223632);
--_t5:light-dark(#E2E9F3,#253347);--_t6:light-dark(#E8E6F5,#342868);
--_t7:light-dark(#EEE6F5,#442556);--_t8:light-dark(#F3E2EB,#4F2437);
--_glyph:var(--_primary-text);
--_shadow3:var(--bz-shadow-3,0 4px 8px rgb(23 32 28 / 0.08), 0 12px 32px rgb(23 32 28 / 0.14));
--_shadow4:var(--bz-shadow-4,0 8px 16px rgb(23 32 28 / 0.10), 0 24px 64px rgb(23 32 28 / 0.20));
--_d1:var(--bz-duration-1,120ms);--_d2:var(--bz-duration-2,180ms);
--_d3:var(--bz-duration-3,240ms);--_d4:var(--bz-duration-4,300ms);
--_ease-enter:var(--bz-ease-enter,cubic-bezier(0.2, 0, 0, 1));
--_ease-exit:var(--bz-ease-exit,cubic-bezier(0.4, 0, 1, 1));
--_ease-std:var(--bz-ease-standard,cubic-bezier(0.4, 0, 0.2, 1));--_font:var(--bz-font,system-ui, -apple-system, "Segoe UI", Roboto);--_sp-2:var(--bz-space-2,0.25rem);--_sp-3:var(--bz-space-3,0.375rem);--_sp-4:var(--bz-space-4,0.5rem);--_sp-5:var(--bz-space-5,0.75rem);--_sp-6:var(--bz-space-6,1rem);--_sp-8:var(--bz-space-8,1.5rem);--_sp-10:var(--bz-space-10,2.5rem);--_sp-11:var(--bz-space-11,3rem);--_period-shimmer:var(--bz-period-shimmer,1400ms);--_ease-linear:var(--bz-ease-linear,linear);--_z-base:var(--bz-z-base,0);--_z-popover:var(--bz-z-popover,200);--_z-scrim:var(--bz-z-scrim,400);--_z-overlay:var(--bz-z-overlay,500);--_header-h:var(--bz-header-h,0px);
font-family:var(--_font),
"Noto Sans Bengali","Hind Siliguri","Noto Sans",Arial,sans-serif;
color:var(--_text);letter-spacing:0}
@media (prefers-color-scheme:dark){:host{color-scheme:dark;
--_glyph:var(--_text);
--_shadow3:var(--bz-shadow-3,0 8px 24px rgb(0 0 0 / 0.55), inset 0 1px 0 rgb(255 255 255 / 0.06));
--_shadow4:var(--bz-shadow-4,0 16px 48px rgb(0 0 0 / 0.65), inset 0 1px 0 rgb(255 255 255 / 0.07))}}
:host([theme="dark"]){color-scheme:dark;--_glyph:var(--_text)}
:host([theme="light"]){color-scheme:light;--_glyph:var(--_primary-text)}
*{box-sizing:border-box}[hidden]{display:none!important}
bdi{unicode-bidi:isolate}.ic{flex:none}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;
clip-path:inset(50%);white-space:nowrap}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
a{color:inherit}
:focus-visible{outline:none;
box-shadow:inset 0 0 0 2px var(--_focus-inner),
inset 0 0 0 5px var(--_focus-ring)}
.sel:focus-visible{box-shadow:inset 0 0 0 2px var(--_primary),
inset 0 0 0 4px var(--_focus-inner),inset 0 0 0 7px var(--_focus-ring)}
:host(:dir(rtl)) [data-flip]{transform:scaleX(-1)}
/* Trigger (standalone presentations only) */
.trig{display:inline-flex;align-items:center;gap:var(--_sp-4);min-height:52px;
padding:0 var(--_sp-6);border-radius:12px;font-size:.9375rem;font-weight:600;
line-height:1.5;text-align:start}
.cp .trig{min-height:48px}
.trig .chev-t{transition:transform var(--_d2) var(--_ease-std)}
.trig[aria-expanded="true"]{background:var(--_primary-soft);font-weight:700}
.trig[aria-expanded="true"] .chev-t{transform:rotate(180deg)}
.trig:disabled{color:var(--_text-muted);cursor:default}
@media (hover:hover) and (pointer:fine){
.trig:hover:not(:disabled){background:var(--_surface-muted)}
.trig[aria-expanded="true"]:hover{background:var(--_primary-soft)}}
.trig:active:not(:disabled){background:var(--_primary-soft)}
/* Panel chrome */
.panel{background:var(--_overlay);border:1px solid var(--_border);
border-radius:16px;box-shadow:var(--_shadow3);padding:var(--_sp-5);
display:flex;flex-direction:column}
.p-panel{position:absolute;z-index:var(--_z-popover);
inset-block-start:calc(100% + var(--_sp-2));inset-inline-start:0;
inline-size:min(64rem,calc(100dvi - 32px));
max-block-size:calc(100dvh - var(--_header-h) - var(--_sp-8));
animation:bz-menu-in var(--_d2) var(--_ease-enter);
transform-origin:top left}
:host(:dir(rtl)) .p-panel{transform-origin:top right}
@keyframes bz-menu-in{from{opacity:0;transform:translateY(4px) scale(.98)}}
.p-panel.closing{opacity:0;transition:opacity var(--_d1) var(--_ease-exit)}
.p-inline{inline-size:100%}
.scrim{position:fixed;inset:0;z-index:var(--_z-scrim);
background:var(--_scrim);animation:bz-fade var(--_d3) var(--_ease-enter)}
@keyframes bz-fade{from{opacity:0}}
.p-sheet{position:fixed;z-index:var(--_z-overlay);
inset-inline:0;inset-block-end:0;border-start-start-radius:24px;border-start-end-radius:24px;
border-block-end:0;box-shadow:var(--_shadow4);padding:0;
max-block-size:calc(100dvh - 48px);overflow-y:auto;
overscroll-behavior:contain;
padding-block-end:env(safe-area-inset-bottom);
animation:bz-sheet-in var(--_d4) var(--_ease-enter)}
@keyframes bz-sheet-in{from{transform:translateY(100%)}}
.p-sheet.closing{transform:translateY(100%);
transition:transform var(--_d3) var(--_ease-exit)}
.sheet-head{position:sticky;inset-block-start:0;z-index:calc(var(--_z-base) + 2);display:flex;
align-items:center;gap:var(--_sp-4);min-height:56px;padding:0 var(--_sp-6);
background:var(--_overlay);border-block-end:1px solid var(--_border)}
.sheet-head .ttl{flex:1;min-width:0;margin:0;font-size:1.125rem;
font-weight:600;line-height:1.4;overflow:hidden;
text-overflow:ellipsis;white-space:nowrap}
.sheet-head .ttl:focus-visible{outline:3px solid var(--_focus-ring);outline-offset:-3px;
box-shadow:inset 0 0 0 2px var(--_focus-inner),
inset 0 0 0 5px var(--_focus-ring)}
.x{flex:none;width:44px;height:44px;display:grid;place-items:center;
border-radius:50%}
@media (hover:hover) and (pointer:fine){.x:hover{background:var(--_surface-muted)}}
nav{display:flex;flex-direction:column;flex:1;min-height:0}
.body{flex:1;min-height:0}
.grid{display:grid;grid-template-columns:280px minmax(0,1fr);
gap:var(--_sp-6);flex:1;min-height:0}
.p-sheet .grid,.grid.narrow{grid-template-columns:minmax(0,1fr)}
.grid.solo{grid-template-columns:minmax(0,1fr)}
.p-panel:has(.grid.solo){inline-size:min(22rem,calc(100dvi - 32px))}
.aside{display:none;min-width:0}
@container bz-shell (min-width:1024px){
.grid.has-aside{grid-template-columns:280px minmax(0,1fr) 240px}
.grid.has-aside .aside{display:block}}
/* Category column */
ul.cats{list-style:none;margin:0;padding:0;display:flex;
flex-direction:column;gap:var(--_sp-2);overflow-y:auto;
overscroll-behavior:contain;min-height:0}
.p-inline ul.cats,.p-sheet ul.cats{overflow:visible}
.row{display:flex;align-items:center;gap:var(--_sp-4);width:100%;
min-height:48px;padding:var(--_sp-2) var(--_sp-4);border-radius:8px;text-align:start;
text-decoration:none;position:relative}
.cp .row{min-height:44px}
.p-sheet .row{min-height:52px;padding:var(--_sp-2) var(--_sp-6);border-radius:0}
.p-sheet li+li .row{border-block-start:1px solid var(--_border)}
.disc{display:grid;place-items:center;width:36px;height:36px;
border-radius:50%;background:var(--_tint,var(--_surface-muted));
color:var(--_glyph);flex:none}
.p-sheet .disc{width:40px;height:40px}
.disc.all{background:var(--_primary-soft);color:var(--_primary-text)}
.mid{flex:1;min-width:0;display:flex;flex-direction:column}
.lab{display:block;font-size:.875rem;font-weight:500;line-height:1.55;
white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.p-sheet .lab{font-size:.9375rem}
.rsn{display:block;font-size:.8125rem;line-height:1.5;
color:var(--_text-muted)}
.chk{width:20px;flex:none;display:grid;place-items:center;
color:var(--_primary-text);visibility:hidden}
.sel .chk{visibility:visible}
.cnt{flex:none;font-size:.8125rem;color:var(--_text-muted);
font-variant-numeric:tabular-nums}
.chev{flex:none;display:grid;place-items:center;color:var(--_text-muted)}
.p-sheet .chev{transition:transform var(--_d2) var(--_ease-std)}
.row[aria-expanded="true"] .chev{color:var(--_primary-text)}
.p-sheet .row[aria-expanded="true"] .chev{transform:rotate(180deg)}
.row.exp{background:var(--_primary-soft)}
.row.exp .lab,.row.parent .lab{font-weight:700}
.row.sel,.kid.sel{font-weight:700;
box-shadow:inset 0 0 0 2px var(--_primary)}
.row.sel .lab,.kid.sel .lab{font-weight:700}
.row.sel[aria-disabled="true"],.kid.sel[aria-disabled="true"]{
box-shadow:inset 0 0 0 2px var(--_border-strong)}
.row.sel[aria-disabled="true"] .chk,
.kid.sel[aria-disabled="true"] .chk{color:var(--_text-muted)}
@media (hover:hover) and (pointer:fine){
.row:hover:not([aria-disabled="true"]),
.kid:hover:not([aria-disabled="true"]){background:var(--_surface-muted)}
.kid:hover:not([aria-disabled="true"]) .lab{
text-decoration:underline;text-underline-offset:2px}}
.row:active:not([aria-disabled="true"]),
.kid:active:not([aria-disabled="true"]){background:var(--_primary-soft)}
.row[aria-disabled="true"],.kid[aria-disabled="true"]{
cursor:default;color:var(--_text-muted)}
.row[aria-disabled="true"] .disc{background:var(--_surface-muted);
color:var(--_text-muted)}
/* Child region */
.child{min-width:0;overflow-y:auto;overscroll-behavior:contain;
min-height:0;border-inline-start:1px solid var(--_border);
padding-inline-start:var(--_sp-6)}
.p-inline .child{overflow:visible}
.grid.narrow .child{border-inline-start:0;padding-inline-start:0;
border-block-start:1px solid var(--_border);padding-block-start:var(--_sp-4)}
.all-link{display:inline-flex;align-items:center;gap:var(--_sp-4);
min-height:44px;padding:0 var(--_sp-4);border-radius:8px;font-size:.875rem;
font-weight:700;color:var(--_primary-text);text-decoration:none}
.all-link:hover{text-decoration:underline;text-underline-offset:2px}
.all-link:focus-visible{text-decoration:underline;outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner);
text-underline-offset:2px}
.all-link[aria-disabled="true"]{color:var(--_text-muted);
cursor:default;text-decoration:none}
ul.kids{list-style:none;margin:0;padding:0;display:grid;
grid-template-columns:minmax(0,1fr);gap:var(--_sp-2) var(--_sp-6)}
@container bz-shell (min-width:768px){ul.kids{grid-template-columns:repeat(2,minmax(0,1fr))}}
@container bz-shell (min-width:1024px){ul.kids{grid-template-columns:repeat(3,minmax(0,1fr))}}
.p-sheet ul.kids{grid-template-columns:minmax(0,1fr)}
.kid{display:flex;align-items:center;gap:var(--_sp-3);min-height:44px;
padding:var(--_sp-2) var(--_sp-4);border-radius:8px;text-decoration:none;width:100%;
text-align:start}
.p-sheet .kid{min-height:48px;padding-inline-start:var(--_sp-11);
padding-inline-end:var(--_sp-6)}
.p-sheet .acc .all-link{margin-inline-start:var(--_sp-10)}
.acc{animation:bz-fade var(--_d2) var(--_ease-enter)}
/* States */
.state{display:flex;align-items:center;gap:var(--_sp-5);padding:var(--_sp-6);
border-radius:12px;background:var(--_surface);font-size:.875rem;
line-height:1.55}
.state .disc{width:40px;height:40px;background:var(--_surface-muted);
color:var(--_text-muted)}
.state.err{border:1px solid var(--_danger-text)}
.state.err .disc{width:48px;height:48px;background:var(--_danger-tint);
color:var(--_danger-text)}
.state h3{margin:0 0 var(--_sp-2);font-size:.9375rem;line-height:1.45}
.state p{margin:0}
.notice{display:flex;align-items:center;gap:var(--_sp-4);margin-block-end:var(--_sp-5);
padding:var(--_sp-4) var(--_sp-5);border-radius:8px;background:var(--_danger-tint);
font-size:.875rem;line-height:1.55}
.notice .ic{color:var(--_danger-text)}
.notice p{margin:0;flex:1}
.retry{min-height:44px;padding:0 var(--_sp-6);border:1px solid var(--_border-strong);
border-radius:12px;background:var(--_surface);font-size:.875rem;
font-weight:600;flex:none}
@media (hover:hover) and (pointer:fine){
.retry:hover{background:var(--_surface-muted)}}
.skel{display:flex;flex-direction:column;gap:var(--_sp-2)}
.sk{height:48px;border-radius:8px;background:var(--_surface-inset);
position:relative;overflow:hidden}
.p-sheet .sk{height:52px;border-radius:0}
.sk::after{content:"";position:absolute;inset:0;
background:linear-gradient(90deg,transparent,var(--_surface-muted),transparent);
animation:bz-sh var(--_period-shimmer) var(--_ease-linear) infinite}
:host{--_dir:1}:host(:dir(rtl)){--_dir:-1}
:host([data-bz-offscreen]) .sk::after{animation-play-state:paused}
@keyframes bz-sh{from{transform:translateX(calc(-100% * var(--_dir)))}to{transform:translateX(calc(100% * var(--_dir)))}}
@media (prefers-reduced-motion:reduce){
*{transition:none!important;animation:none!important}.sk::after{display:none}}
:host([motion="reduce"]) *{transition:none!important;animation:none!important}
:host([motion="reduce"]) .sk::after{display:none}
@media (forced-colors:active){
.panel,.p-sheet,.state,.notice{background:Canvas;color:CanvasText;
border:2px solid CanvasText;box-shadow:none}
.scrim{background:transparent}
.sheet-head{background:Canvas;border-block-end:1px solid CanvasText}
.trig,.x,.retry{background:ButtonFace;color:ButtonText;
border:1px solid ButtonBorder}
.trig[aria-expanded="true"]{font-weight:700}
.disc,.state .disc,.state.err .disc{background:Canvas;
color:CanvasText;border:1px solid ButtonBorder}
.row,.kid,.all-link{color:CanvasText}
.cnt,.chev{color:CanvasText}
.row.exp{background:Highlight;color:HighlightText}
.row.exp .lab,.row.exp .cnt,.row.exp .chev{color:HighlightText}
.row.sel,.kid.sel{box-shadow:none;outline:2px solid Highlight;
outline-offset:-2px;background:Canvas;color:CanvasText}
.row.exp.sel{outline-color:HighlightText;background:Highlight;
color:HighlightText}
.chk{color:Highlight}
.row.exp .chk{color:HighlightText}
.row[aria-disabled="true"],.kid[aria-disabled="true"],
.all-link[aria-disabled="true"]{color:GrayText}
.row[aria-disabled="true"] .rsn,
.kid[aria-disabled="true"] .rsn{color:CanvasText}
.child{border-color:CanvasText}
.sk{background:Canvas;border:1px dashed CanvasText}.sk::after{display:none}
:focus-visible,.sel:focus-visible{box-shadow:none;
outline:3px solid Highlight;outline-offset:-3px}
.row.exp:focus-visible{outline:3px solid HighlightText;outline-offset:-3px}}

[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
/* Design variants: .root[data-variant] marker; default above
   unchanged. Chrome only; slotted aside/action keep own design. */
.root.dv{--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-sand:#FFE7CF;--_v-peach:#FFD9B8;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-clay-cream:#FFE3CF;--_v-mint:#E8F7EE;--_v-rose-soft:#FDE8EC;--_v-mint-soft:#BFE0D6;--_v-amber-dark:#E08A00;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;--_v-amber-soft:#FFE3B3;--_v-teal-soft:#C7F0EA;--_v-peach-soft:#FFD9C7;--_v-gold-pale:#FFF3CF;--_v-gold2:#FFE0A1;--_v-gold3:#F7C65C;--_accent:var(--bz-accent,#F0A202);}
.root.dv .trig{min-height:56px;padding:0 var(--_sp-8);gap:var(--_sp-4);font-size:1rem;font-weight:800;letter-spacing:-.01em;border:2px solid transparent;box-shadow:0 14px 30px color-mix(in srgb,var(--_v-ink) 20%,transparent)}
.root.dv.cp .trig{min-height:48px;padding:0 var(--_sp-6)}
.root.dv .trig>.ic{width:36px;height:36px;padding:var(--_sp-4);border-radius:12px}
.root.dv .chev-t{display:grid;place-items:center;width:28px;height:28px;border-radius:50%}
.root.dv .trig:disabled{opacity:.55}
.root.dv .panel{border-width:2px;box-shadow:0 24px 56px color-mix(in srgb,var(--_v-ink) 28%,transparent)}
.root.dv .p-panel,.root.dv .p-inline{padding:var(--_sp-6)}
.root.dv .p-sheet nav{padding:var(--_sp-4)}
.root.dv .sheet-head{min-height:64px;padding:0 var(--_sp-6);border-block-end-width:2px}
.root.dv .sheet-head .ttl{font-size:1.25rem;font-weight:800;letter-spacing:-.02em}
.root.dv .x{border:2px solid transparent}
.root.dv .grid{gap:var(--_sp-8)}
.root.dv ul.cats{gap:var(--_sp-3)}
.root.dv .row{min-height:56px;padding:var(--_sp-3) var(--_sp-4);gap:var(--_sp-4);border-radius:14px;border:2px solid transparent}
.root.dv.cp .row{min-height:48px}
.root.dv .p-sheet li+li .row{border-block-start:0}
.root.dv .disc{width:44px;height:44px;transition:transform var(--_d2) var(--_ease-enter)}
.root.dv .lab{font-size:.9375rem;font-weight:700}
.root.dv .cnt{padding:var(--_sp-2) var(--_sp-3);border-radius:999px;font-size:.75rem;font-weight:800}
.root.dv .chev{width:28px;height:28px;border-radius:50%}
.root.dv .child{border-inline-start-width:2px;padding-inline-start:var(--_sp-8)}
.root.dv .grid.narrow .child{border-inline-start-width:0;border-block-start-width:2px;padding-inline-start:0;padding-block-start:var(--_sp-5)}
.root.dv ul.kids{gap:var(--_sp-3) var(--_sp-4)}
.root.dv .kid{min-height:48px;padding:var(--_sp-3) var(--_sp-4);gap:var(--_sp-3);border-radius:12px;border:2px solid transparent}
.root.dv .p-sheet .kid{padding-inline-start:var(--_sp-10);padding-inline-end:var(--_sp-4)}
.root.dv .all-link{min-height:48px;padding:0 var(--_sp-5);gap:var(--_sp-4);border-radius:999px;border:2px solid transparent;font-size:.9375rem;font-weight:800}
.root.dv .state{padding:var(--_sp-6);gap:var(--_sp-5);border-radius:18px;border:2px solid transparent}
.root.dv .state.err .disc{background:var(--_v-rose-soft);color:var(--_v-red)}
.root.dv .notice{padding:var(--_sp-4) var(--_sp-5);gap:var(--_sp-4);border-radius:14px}
.root.dv .retry{min-height:48px;padding:0 var(--_sp-6);border-width:2px;border-radius:999px;font-weight:800}
.root.dv .sk{height:56px;border-radius:14px}
.root.dv .row[aria-disabled="true"],.root.dv .kid[aria-disabled="true"]{opacity:.58}
.root.dv .row[aria-disabled="true"] .disc{background:var(--_v-grey);color:color-mix(in srgb,var(--_v-ink) 55%,var(--_v-cream));border-color:transparent;box-shadow:none}
.root.dv :focus-visible{outline:3px solid var(--_v-ink);outline-offset:-3px;box-shadow:0 0 0 6px var(--_accent)}
.root.dv .trig:focus-visible,.root.dv .all-link:focus-visible,.root.dv .retry:focus-visible{outline:3px solid var(--_accent);outline-offset:2px}
@container bz-shell (min-width:768px){.root.dv .p-panel,.root.dv .p-inline{padding:var(--_sp-8)}.root.dv .disc{width:48px;height:48px}.root.dv .row{min-height:60px}.root.dv.cp .row{min-height:52px}.root.dv .lab{font-size:1rem}}
.root.dv-loud-bazaar .trig{background:linear-gradient(120deg,var(--_primary),color-mix(in srgb,var(--_primary) 68%,var(--_v-green-dark)));color:var(--_v-cream);border-color:var(--_v-marigold);border-radius:28px 28px 14px 14px;box-shadow:0 14px 30px color-mix(in srgb,var(--_v-marigold) 44%,transparent)}
.root.dv-loud-bazaar .trig>.ic{background:var(--_v-marigold);color:var(--_v-red);border-radius:18px 18px 8px 8px}
.root.dv-loud-bazaar .chev-t{background:var(--_v-gold);color:var(--_v-red)}
.root.dv-loud-bazaar .trig[aria-expanded="true"]{background:linear-gradient(120deg,var(--_accent),var(--_v-amber-dark));color:var(--_v-ink);border-color:var(--_v-red)}
.root.dv-loud-bazaar .panel{background:var(--_v-cream);color:var(--_v-ink);border-color:var(--_primary);border-radius:44px 44px 20px 20px;box-shadow:0 24px 52px color-mix(in srgb,var(--_v-marigold) 38%,transparent)}
.root.dv-loud-bazaar .p-sheet{border-radius:36px 36px 0 0}
.root.dv-loud-bazaar .sheet-head{background:linear-gradient(120deg,var(--_primary),color-mix(in srgb,var(--_primary) 68%,var(--_v-green-dark)));color:var(--_v-cream);border-block-end-color:var(--_v-marigold)}
.root.dv-loud-bazaar .sheet-head .ttl{text-transform:uppercase;letter-spacing:.03em}
.root.dv-loud-bazaar .x{background:var(--_v-gold);color:var(--_v-red);border-radius:50%}
.root.dv-loud-bazaar .disc{border-radius:22px 22px 10px 10px;background:linear-gradient(180deg,var(--_primary-soft),var(--_v-mint-soft));border:2px solid color-mix(in srgb,var(--_primary) 24%,transparent);color:var(--_primary-text)}
.root.dv-loud-bazaar .cnt{background:var(--_v-gold-soft);color:var(--_v-red)}
.root.dv-loud-bazaar .chev{background:var(--_v-gold-soft);color:var(--_v-red)}
.root.dv-loud-bazaar .child{border-color:var(--_v-marigold);border-style:dashed}
.root.dv-loud-bazaar .row.exp{background:var(--_v-gold-soft);border-color:var(--_v-marigold)}
.root.dv-loud-bazaar .row.sel,.root.dv-loud-bazaar .kid.sel{background:linear-gradient(120deg,var(--_accent),var(--_v-amber-dark));color:var(--_v-ink);border-color:var(--_v-red);box-shadow:0 12px 26px color-mix(in srgb,var(--_v-marigold) 42%,transparent)}
.root.dv-loud-bazaar .row.sel .disc{background:var(--_v-red);color:var(--_v-cream);border-color:var(--_v-cream)}
.root.dv-loud-bazaar .sel .cnt{background:var(--_v-red);color:var(--_v-cream)}
.root.dv-loud-bazaar .sel .chk{color:var(--_v-red)}
.root.dv-loud-bazaar .all-link{background:var(--_v-red);color:var(--_v-cream)}
.root.dv-loud-bazaar .retry{background:linear-gradient(120deg,var(--_accent),var(--_v-amber-dark));color:var(--_v-ink);border-color:transparent}
.root.dv-loud-bazaar .state{background:var(--_v-gold-soft);border-color:var(--_v-marigold)}
.root.dv-loud-bazaar .sk{background:var(--_v-mint)}
@media (hover:hover) and (pointer:fine){.root.dv-loud-bazaar .row:hover:not([aria-disabled="true"]),.root.dv-loud-bazaar .kid:hover:not([aria-disabled="true"]){background:var(--_v-gold-soft)}.root.dv-loud-bazaar .trig:hover:not(:disabled){border-color:var(--_v-red);box-shadow:0 18px 36px color-mix(in srgb,var(--_v-marigold) 52%,transparent)}}
.root.dv-premium-river .trig{background:color-mix(in srgb,var(--_primary) 82%,var(--_v-night));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_accent) 55%,transparent);border-radius:8px;font-family:serif;font-size:1.125rem;font-weight:400;letter-spacing:.01em}
.root.dv-premium-river .trig>.ic{background:transparent;border:1px solid color-mix(in srgb,var(--_accent) 60%,transparent);border-radius:50%;color:var(--_accent)}
.root.dv-premium-river .chev-t{border:1px solid color-mix(in srgb,var(--_accent) 55%,transparent);color:var(--_accent)}
.root.dv-premium-river .trig[aria-expanded="true"]{background:color-mix(in srgb,var(--_primary) 64%,var(--_v-night));border-color:var(--_accent)}
.root.dv-premium-river .panel{background:linear-gradient(160deg,color-mix(in srgb,var(--_primary) 80%,var(--_v-night)),color-mix(in srgb,var(--_primary) 56%,var(--_v-night)));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_accent) 44%,transparent);border-radius:10px;box-shadow:0 26px 56px color-mix(in srgb,var(--_v-night) 58%,transparent)}
.root.dv-premium-river .p-sheet{border-radius:18px 18px 0 0}
.root.dv-premium-river .sheet-head{background:color-mix(in srgb,var(--_v-cream) 4%,transparent);color:var(--_v-cream);border-block-end:1px solid color-mix(in srgb,var(--_accent) 40%,transparent)}
.root.dv-premium-river .sheet-head .ttl{font-family:serif;font-size:1.5rem;font-weight:400;letter-spacing:0}
.root.dv-premium-river .x{border:1px solid color-mix(in srgb,var(--_accent) 55%,transparent);border-radius:50%;color:var(--_accent)}
.root.dv-premium-river .disc{border-radius:50%;border:1px solid color-mix(in srgb,var(--_accent) 48%,transparent);background:color-mix(in srgb,var(--_v-cream) 6%,transparent);color:var(--_accent)}
.root.dv-premium-river .lab{font-family:serif;font-size:1.0625rem;font-weight:600;letter-spacing:.01em}
.root.dv-premium-river .rsn{color:color-mix(in srgb,var(--_v-cream) 72%,var(--_primary))}
.root.dv-premium-river .cnt{border:1px solid color-mix(in srgb,var(--_accent) 45%,transparent);color:var(--_accent)}
.root.dv-premium-river .chev{color:var(--_accent)}
.root.dv-premium-river .child{border-color:color-mix(in srgb,var(--_accent) 36%,transparent)}
.root.dv-premium-river .row.exp{background:color-mix(in srgb,var(--_v-cream) 9%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--_accent) 55%,transparent)}
.root.dv-premium-river .row.sel,.root.dv-premium-river .kid.sel{background:linear-gradient(120deg,var(--_v-gold3),var(--_accent));color:var(--_v-ink);border-color:transparent;box-shadow:0 14px 30px color-mix(in srgb,var(--_v-gold3) 34%,transparent)}
.root.dv-premium-river .row.sel .disc{background:color-mix(in srgb,var(--_primary) 82%,var(--_v-night));color:var(--_accent);border-color:transparent}
.root.dv-premium-river .sel .cnt{border-color:var(--_v-ink);color:var(--_v-ink)}
.root.dv-premium-river .sel .chk{color:var(--_v-ink)}
.root.dv-premium-river .all-link{background:var(--_accent);color:var(--_v-ink);border-radius:0;text-transform:uppercase;letter-spacing:.12em;font-size:.8125rem}
.root.dv-premium-river .retry{background:var(--_accent);color:var(--_v-ink);border-color:transparent;border-radius:0;text-transform:uppercase;letter-spacing:.12em}
.root.dv-premium-river .state{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border-color:color-mix(in srgb,var(--_accent) 34%,transparent);color:var(--_v-cream)}
.root.dv-premium-river .notice{background:color-mix(in srgb,var(--_v-cream) 9%,transparent);color:var(--_v-cream)}
.root.dv-premium-river .sk{background:color-mix(in srgb,var(--_v-cream) 14%,transparent)}
@media (hover:hover) and (pointer:fine){.root.dv-premium-river .row:hover:not([aria-disabled="true"]),.root.dv-premium-river .kid:hover:not([aria-disabled="true"]){background:color-mix(in srgb,var(--_v-cream) 8%,transparent)}.root.dv-premium-river .trig:hover:not(:disabled){border-color:var(--_accent)}}
.root.dv-neo-brutal .trig{background:var(--_v-yellow);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:6px 6px 0 var(--_v-ink);text-transform:uppercase;letter-spacing:.04em;font-weight:900}
.root.dv-neo-brutal .trig>.ic{background:var(--_v-pink);color:var(--_v-cream);border:2px solid var(--_v-ink);border-radius:0}
.root.dv-neo-brutal .chev-t{background:var(--_v-cream);color:var(--_v-ink);border:2px solid var(--_v-ink);border-radius:0}
.root.dv-neo-brutal .trig[aria-expanded="true"]{background:var(--_v-pink);color:var(--_v-cream)}
.root.dv-neo-brutal .panel{background:var(--_v-paper);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:10px 10px 0 var(--_v-ink)}
.root.dv-neo-brutal .sheet-head{background:var(--_v-yellow);color:var(--_v-ink);border-block-end:3px solid var(--_v-ink)}
.root.dv-neo-brutal .sheet-head .ttl{text-transform:uppercase;font-weight:900}
.root.dv-neo-brutal .x{background:var(--_v-pink);color:var(--_v-cream);border:3px solid var(--_v-ink);border-radius:0;box-shadow:3px 3px 0 var(--_v-ink)}
.root.dv-neo-brutal .row,.root.dv-neo-brutal .kid{border-radius:0}
.root.dv-neo-brutal .disc{border-radius:0;border:3px solid var(--_v-ink);box-shadow:4px 4px 0 var(--_v-ink);background:var(--_v-yellow);color:var(--_v-ink)}
.root.dv-neo-brutal li:nth-child(2) .disc{background:var(--_v-blue-soft)}
.root.dv-neo-brutal li:nth-child(3) .disc{background:var(--_v-green-soft)}
.root.dv-neo-brutal li:nth-child(4) .disc{background:var(--_v-pink-soft)}
.root.dv-neo-brutal li:nth-child(5) .disc{background:var(--_v-lilac-soft)}
.root.dv-neo-brutal li:nth-child(6) .disc{background:var(--_v-amber-soft)}
.root.dv-neo-brutal li:nth-child(7) .disc{background:var(--_v-teal-soft)}
.root.dv-neo-brutal li:nth-child(8) .disc{background:var(--_v-peach-soft)}
.root.dv-neo-brutal .lab{text-transform:uppercase;font-size:.8125rem;letter-spacing:.03em;font-weight:900}
.root.dv-neo-brutal .cnt{background:var(--_v-cream);color:var(--_v-ink);border:2px solid var(--_v-ink);border-radius:0}
.root.dv-neo-brutal .chev{background:var(--_v-cream);color:var(--_v-ink);border:2px solid var(--_v-ink);border-radius:0}
.root.dv-neo-brutal .child{border-color:var(--_v-ink)}
.root.dv-neo-brutal .row.exp{background:var(--_v-blue-soft);border-color:var(--_v-ink);box-shadow:4px 4px 0 var(--_v-ink)}
.root.dv-neo-brutal .row.sel,.root.dv-neo-brutal .kid.sel{background:var(--_v-pink);color:var(--_v-cream);border-color:var(--_v-ink);box-shadow:inset 0 0 0 2px var(--_v-ink),5px 5px 0 var(--_v-ink)}
.root.dv-neo-brutal .row.sel .disc{background:var(--_v-yellow);color:var(--_v-ink);transform:rotate(-3deg)}
.root.dv-neo-brutal .sel .chk{color:var(--_v-yellow)}
.root.dv-neo-brutal .all-link{background:var(--_v-ink);color:var(--_v-yellow);border-color:var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-pink);text-transform:uppercase}
.root.dv-neo-brutal .retry{background:var(--_v-pink);color:var(--_v-cream);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink);text-transform:uppercase}
.root.dv-neo-brutal .state{background:var(--_v-amber-soft);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink)}
.root.dv-neo-brutal .notice{border-radius:0;border:2px solid var(--_v-ink)}
.root.dv-neo-brutal .sk{background:var(--_v-pink-soft);border:2px solid var(--_v-ink);border-radius:0}
@media (hover:hover) and (pointer:fine){.root.dv-neo-brutal .row:hover:not([aria-disabled="true"]),.root.dv-neo-brutal .kid:hover:not([aria-disabled="true"]){background:var(--_v-amber-soft);border-color:var(--_v-ink);box-shadow:4px 4px 0 var(--_v-ink)}.root.dv-neo-brutal .trig:hover:not(:disabled){background:var(--_v-yellow);box-shadow:8px 8px 0 var(--_v-ink)}}
.root.dv-rickshaw-art .trig{background:repeating-linear-gradient(90deg,var(--_v-green) 0 18px,var(--_accent) 18px 36px,var(--_v-red) 36px 54px,var(--_primary) 54px 72px) bottom/100% 8px no-repeat,linear-gradient(var(--_v-paper),var(--_v-paper));color:var(--_v-green-dark);border:2px solid var(--_v-green);border-radius:999px;padding:0 var(--_sp-8) var(--_sp-3)}
.root.dv-rickshaw-art .trig>.ic{background:var(--_v-green);color:var(--_v-cream);border:2px dashed var(--_v-gold);border-radius:50%}
.root.dv-rickshaw-art .chev-t{background:var(--_v-red);color:var(--_v-cream);border:2px dashed var(--_v-gold)}
.root.dv-rickshaw-art .trig[aria-expanded="true"]{border-color:var(--_v-red);box-shadow:0 14px 30px color-mix(in srgb,var(--_v-red) 30%,transparent)}
.root.dv-rickshaw-art .panel{background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_primary) 78px 104px) top/100% 14px no-repeat,radial-gradient(circle at 50% 0,var(--_v-gold-pale),var(--_v-paper) 58%);color:var(--_v-ink);border-color:color-mix(in srgb,var(--_v-green) 48%,transparent);border-radius:24px}
.root.dv-rickshaw-art .p-panel,.root.dv-rickshaw-art .p-inline{padding-block-start:calc(var(--_sp-8) + var(--_sp-4))}
.root.dv-rickshaw-art .p-sheet{border-radius:28px 28px 0 0}
.root.dv-rickshaw-art .sheet-head{background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_primary) 78px 104px) top/100% 14px no-repeat,linear-gradient(var(--_v-paper),var(--_v-paper));color:var(--_v-green-dark);border-block-end:3px dashed color-mix(in srgb,var(--_v-green) 50%,transparent);padding-block-start:var(--_sp-5)}
.root.dv-rickshaw-art .x{background:var(--_v-green);color:var(--_v-cream);border:2px dashed var(--_v-gold);border-radius:50%}
.root.dv-rickshaw-art .disc{border-radius:50%;border:3px dashed color-mix(in srgb,var(--_v-green) 48%,transparent);background:radial-gradient(circle at 50% 38%,var(--_v-gold-pale),var(--_v-gold2));color:var(--_v-green)}
.root.dv-rickshaw-art .cnt{background:var(--_v-mint);color:var(--_v-green-dark);border:2px dashed color-mix(in srgb,var(--_v-green) 45%,transparent)}
.root.dv-rickshaw-art .chev{color:var(--_v-red)}
.root.dv-rickshaw-art .child{border-color:color-mix(in srgb,var(--_v-green) 50%,transparent);border-style:dashed}
.root.dv-rickshaw-art .row.exp{background:var(--_v-gold-pale);border-color:var(--_v-gold)}
.root.dv-rickshaw-art .row.sel,.root.dv-rickshaw-art .kid.sel{background:var(--_v-red);color:var(--_v-cream);border-color:transparent;box-shadow:0 14px 28px color-mix(in srgb,var(--_v-red) 34%,transparent)}
.root.dv-rickshaw-art .row.sel .disc{background:var(--_v-cream);color:var(--_v-red);border-color:var(--_v-cream)}
.root.dv-rickshaw-art .sel .cnt{background:var(--_v-gold);color:var(--_v-green-dark);border-color:transparent}
.root.dv-rickshaw-art .sel .chk{color:var(--_v-cream)}
.root.dv-rickshaw-art .all-link{background:linear-gradient(135deg,var(--_v-green),var(--_v-green-dark));color:var(--_v-cream);border-radius:13px;box-shadow:0 5px 0 var(--_v-green-dark)}
.root.dv-rickshaw-art .retry{background:linear-gradient(135deg,var(--_v-green),var(--_v-green-dark));color:var(--_v-cream);border-color:transparent;border-radius:13px;box-shadow:0 5px 0 var(--_v-green-dark)}
.root.dv-rickshaw-art .state{background:var(--_v-mint);border:3px dashed color-mix(in srgb,var(--_v-red) 45%,transparent)}
.root.dv-rickshaw-art .sk{background:var(--_v-gold-soft)}
@media (hover:hover) and (pointer:fine){.root.dv-rickshaw-art .row:hover:not([aria-disabled="true"]),.root.dv-rickshaw-art .kid:hover:not([aria-disabled="true"]){background:var(--_v-mint)}.root.dv-rickshaw-art .trig:hover:not(:disabled){border-color:var(--_v-red)}}
.root.dv-swiss-grid .trig{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-block-start:8px solid var(--_v-swiss);border-radius:0;box-shadow:none;text-transform:uppercase;letter-spacing:.08em;font-size:.9375rem}
.root.dv-swiss-grid .trig>.ic{background:var(--_v-swiss);color:var(--_v-cream);border-radius:0}
.root.dv-swiss-grid .chev-t{background:var(--_v-ink);color:var(--_v-cream);border-radius:0}
.root.dv-swiss-grid .trig[aria-expanded="true"]{background:var(--_v-ink);color:var(--_v-cream)}
.root.dv-swiss-grid .panel{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-block-start:8px solid var(--_v-swiss);border-radius:0;box-shadow:none}
.root.dv-swiss-grid .sheet-head{background:var(--_v-paper);color:var(--_v-ink);border-block-end:4px solid var(--_v-ink)}
.root.dv-swiss-grid .sheet-head .ttl{font-size:1.375rem;letter-spacing:-.03em}
.root.dv-swiss-grid .x{background:var(--_v-swiss);color:var(--_v-cream);border-radius:0}
.root.dv-swiss-grid .row,.root.dv-swiss-grid .kid{border-radius:0;border-inline-start:6px solid transparent;border-block-end:1px solid var(--_v-grey)}
.root.dv-swiss-grid .disc{border-radius:0;background:var(--_v-grey);color:var(--_v-ink)}
.root.dv-swiss-grid .lab{text-transform:uppercase;font-size:.8125rem;letter-spacing:.07em}
.root.dv-swiss-grid .cnt{background:var(--_v-ink);color:var(--_v-cream);border-radius:0}
.root.dv-swiss-grid .chev{color:var(--_v-swiss)}
.root.dv-swiss-grid .child{border-color:var(--_v-ink)}
.root.dv-swiss-grid .row.exp{background:var(--_v-grey);border-inline-start-color:var(--_v-swiss)}
.root.dv-swiss-grid .row.sel,.root.dv-swiss-grid .kid.sel{background:var(--_v-swiss);color:var(--_v-cream);border-inline-start-color:var(--_v-ink);box-shadow:none}
.root.dv-swiss-grid .row.sel .disc{background:var(--_v-cream);color:var(--_v-swiss)}
.root.dv-swiss-grid .sel .chk{color:var(--_v-cream)}
.root.dv-swiss-grid .all-link{background:var(--_v-swiss);color:var(--_v-cream);border-radius:0;text-transform:uppercase;letter-spacing:.08em;font-size:.8125rem}
.root.dv-swiss-grid .retry{background:var(--_v-swiss);color:var(--_v-cream);border-color:transparent;border-radius:0;text-transform:uppercase;letter-spacing:.08em}
.root.dv-swiss-grid .state{background:var(--_v-grey);border-inline-start:6px solid var(--_v-swiss);border-radius:0}
.root.dv-swiss-grid .notice{background:var(--_v-rose-soft);border-radius:0}
.root.dv-swiss-grid .sk{background:var(--_v-grey);border-radius:0}
@media (hover:hover) and (pointer:fine){.root.dv-swiss-grid .row:hover:not([aria-disabled="true"]),.root.dv-swiss-grid .kid:hover:not([aria-disabled="true"]){background:var(--_v-grey)}.root.dv-swiss-grid .trig:hover:not(:disabled){background:var(--_v-grey);box-shadow:none}}
.root.dv-night-market .trig{background:linear-gradient(120deg,var(--_v-night),var(--_v-indigo));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 55%,transparent);border-radius:18px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 36%,transparent),0 16px 36px color-mix(in srgb,var(--_v-magenta) 32%,transparent)}
.root.dv-night-market .trig>.ic{background:linear-gradient(145deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream);border-radius:12px;box-shadow:0 10px 24px color-mix(in srgb,var(--_v-magenta) 45%,transparent)}
.root.dv-night-market .chev-t{background:color-mix(in srgb,var(--_v-cream) 10%,transparent);border:1px solid color-mix(in srgb,var(--_v-cream) 18%,transparent);border-radius:12px;color:var(--_v-lilac)}
.root.dv-night-market .trig[aria-expanded="true"]{border-color:var(--_v-magenta);box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-magenta) 48%,transparent),0 18px 40px color-mix(in srgb,var(--_v-magenta) 42%,transparent)}
.root.dv-night-market .panel{background:linear-gradient(150deg,var(--_v-night),var(--_v-indigo));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 48%,transparent);border-radius:24px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 36%,transparent),0 26px 56px color-mix(in srgb,var(--_v-magenta) 30%,transparent)}
.root.dv-night-market .p-sheet{border-radius:28px 28px 0 0}
.root.dv-night-market .sheet-head{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);color:var(--_v-cream);border-block-end:1px solid color-mix(in srgb,var(--_v-cream) 16%,transparent)}
.root.dv-night-market .sheet-head .ttl{background:linear-gradient(90deg,var(--_v-lilac),var(--_v-magenta));-webkit-background-clip:text;background-clip:text;color:transparent}
.root.dv-night-market .x{background:color-mix(in srgb,var(--_v-cream) 9%,transparent);border:1px solid color-mix(in srgb,var(--_v-cream) 18%,transparent);border-radius:14px;color:var(--_v-lilac)}
.root.dv-night-market .disc{border-radius:16px;background:color-mix(in srgb,var(--_v-cream) 7%,transparent);border:1px solid color-mix(in srgb,var(--_v-cream) 14%,transparent);color:var(--_v-lilac);box-shadow:0 10px 24px color-mix(in srgb,var(--_v-violet) 28%,transparent)}
.root.dv-night-market .rsn{color:color-mix(in srgb,var(--_v-cream) 70%,var(--_v-violet))}
.root.dv-night-market .cnt{background:color-mix(in srgb,var(--_v-violet) 28%,transparent);color:var(--_v-lilac);border:1px solid color-mix(in srgb,var(--_v-violet) 45%,transparent)}
.root.dv-night-market .chev{color:var(--_v-lilac)}
.root.dv-night-market .child{border-color:color-mix(in srgb,var(--_v-violet) 42%,transparent)}
.root.dv-night-market .row.exp{background:color-mix(in srgb,var(--_v-violet) 22%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--_v-violet) 55%,transparent)}
.root.dv-night-market .row.sel,.root.dv-night-market .kid.sel{background:linear-gradient(120deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream);border-color:transparent;box-shadow:0 16px 34px color-mix(in srgb,var(--_v-magenta) 40%,transparent)}
.root.dv-night-market .row.sel .disc{background:color-mix(in srgb,var(--_v-cream) 18%,transparent);color:var(--_v-cream);border-color:color-mix(in srgb,var(--_v-cream) 35%,transparent)}
.root.dv-night-market .sel .cnt{background:color-mix(in srgb,var(--_v-night) 55%,transparent);color:var(--_v-cream);border-color:color-mix(in srgb,var(--_v-cream) 28%,transparent)}
.root.dv-night-market .sel .chk{color:var(--_v-cream)}
.root.dv-night-market .all-link{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream);border-radius:14px;box-shadow:0 14px 30px color-mix(in srgb,var(--_v-magenta) 38%,transparent)}
.root.dv-night-market .retry{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream);border-color:transparent;border-radius:14px;box-shadow:0 14px 30px color-mix(in srgb,var(--_v-magenta) 38%,transparent)}
.root.dv-night-market .state{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border-color:color-mix(in srgb,var(--_v-violet) 42%,transparent);color:var(--_v-cream)}
.root.dv-night-market .notice{background:color-mix(in srgb,var(--_v-cream) 9%,transparent);color:var(--_v-cream)}
.root.dv-night-market .sk{background:color-mix(in srgb,var(--_v-violet) 34%,var(--_v-indigo))}
@media (hover:hover) and (pointer:fine){.root.dv-night-market .row:hover:not([aria-disabled="true"]),.root.dv-night-market .kid:hover:not([aria-disabled="true"]){background:color-mix(in srgb,var(--_v-cream) 8%,transparent)}.root.dv-night-market .trig:hover:not(:disabled){border-color:var(--_v-magenta)}}
.root.dv-deal-machine .trig{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));color:var(--_v-cream);border-color:transparent;border-radius:12px;box-shadow:0 14px 30px color-mix(in srgb,var(--_v-orange) 36%,transparent);text-transform:uppercase;font-style:italic;font-weight:900;letter-spacing:.02em;min-height:52px;padding:0 var(--_sp-6)}
.root.dv-deal-machine .trig>.ic{background:var(--_v-yellow);color:var(--_v-ink);border-radius:10px}
.root.dv-deal-machine .chev-t{background:color-mix(in srgb,var(--_v-cream) 24%,transparent);color:var(--_v-cream);border-radius:10px}
.root.dv-deal-machine .trig[aria-expanded="true"]{background:linear-gradient(135deg,var(--_v-ink),var(--_v-clay-ink));color:var(--_v-yellow)}
.root.dv-deal-machine .panel{background:var(--_v-cream2);color:var(--_v-ink);border-color:var(--_v-sand);border-radius:14px;box-shadow:0 20px 44px color-mix(in srgb,var(--_v-orange) 24%,transparent)}
.root.dv-deal-machine .p-panel,.root.dv-deal-machine .p-inline{padding:var(--_sp-5)}
.root.dv-deal-machine .p-sheet{border-radius:20px 20px 0 0}
.root.dv-deal-machine .sheet-head{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));color:var(--_v-cream);border-block-end:0}
.root.dv-deal-machine .sheet-head .ttl{text-transform:uppercase;font-style:italic;font-weight:900}
.root.dv-deal-machine .x{background:color-mix(in srgb,var(--_v-cream) 24%,transparent);color:var(--_v-cream);border-radius:10px}
.root.dv-deal-machine .row{min-height:48px;padding:var(--_sp-2) var(--_sp-4);gap:var(--_sp-3);border-radius:10px}
.root.dv-deal-machine .disc{width:40px;height:40px;border-radius:12px;background:linear-gradient(160deg,var(--_v-cream2),var(--_v-sand));border:1px solid var(--_v-sand);color:var(--_v-orange)}
.root.dv-deal-machine .lab{font-size:.875rem;font-weight:800}
.root.dv-deal-machine .cnt{background:var(--_v-yellow);color:var(--_v-ink);font-weight:900}
.root.dv-deal-machine .chev{color:var(--_v-orange)}
.root.dv-deal-machine .child{border-color:var(--_v-sand);border-style:dashed}
.root.dv-deal-machine .kid{min-height:44px;border-radius:9px}
.root.dv-deal-machine .row.exp{background:var(--_v-peach);border-color:var(--_v-orange-soft)}
.root.dv-deal-machine .row.sel,.root.dv-deal-machine .kid.sel{background:linear-gradient(120deg,var(--_v-orange-soft),var(--_v-orange));color:var(--_v-cream);border-color:transparent;box-shadow:0 12px 28px color-mix(in srgb,var(--_v-orange) 36%,transparent)}
.root.dv-deal-machine .row.sel .disc{background:var(--_v-yellow);color:var(--_v-orange);border-color:var(--_v-cream)}
.root.dv-deal-machine .sel .cnt{background:var(--_v-ink);color:var(--_v-yellow)}
.root.dv-deal-machine .sel .chk{color:var(--_v-cream)}
.root.dv-deal-machine .all-link{background:var(--_v-orange);color:var(--_v-cream);border-radius:9px;text-transform:uppercase;font-style:italic}
.root.dv-deal-machine .retry{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));color:var(--_v-cream);border-color:transparent;border-radius:9px;text-transform:uppercase;font-style:italic}
.root.dv-deal-machine .state{background:linear-gradient(160deg,var(--_v-cream2),var(--_v-sand));border-color:var(--_v-sand)}
.root.dv-deal-machine .sk{background:var(--_v-sand);height:48px;border-radius:10px}
@media (hover:hover) and (pointer:fine){.root.dv-deal-machine .row:hover:not([aria-disabled="true"]),.root.dv-deal-machine .kid:hover:not([aria-disabled="true"]){background:var(--_v-sand)}.root.dv-deal-machine .trig:hover:not(:disabled){box-shadow:0 18px 36px color-mix(in srgb,var(--_v-orange) 44%,transparent)}}
.root.dv-soft-clay .trig{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border:1px solid var(--_v-clay-pale);border-radius:999px;box-shadow:0 16px 34px color-mix(in srgb,var(--_v-clay) 24%,transparent)}
.root.dv-soft-clay .trig>.ic{background:linear-gradient(150deg,var(--_v-clay-pale),var(--_v-clay-soft));color:var(--_v-clay);border-radius:50%;box-shadow:inset 0 6px 12px color-mix(in srgb,var(--_v-cream) 62%,transparent)}
.root.dv-soft-clay .chev-t{background:var(--_v-paper);color:var(--_v-clay);box-shadow:0 8px 18px color-mix(in srgb,var(--_v-clay) 24%,transparent)}
.root.dv-soft-clay .trig[aria-expanded="true"]{background:var(--_v-clay-ink);color:var(--_v-clay-bg);border-color:transparent}
.root.dv-soft-clay .panel{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border:1px solid var(--_v-clay-pale);border-radius:32px;box-shadow:0 24px 50px color-mix(in srgb,var(--_v-clay) 24%,transparent)}
.root.dv-soft-clay .p-sheet{border-radius:32px 32px 0 0}
.root.dv-soft-clay .sheet-head{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border-block-end:2px dashed var(--_v-clay-soft)}
.root.dv-soft-clay .x{background:var(--_v-paper);color:var(--_v-clay);border-radius:50%;box-shadow:0 8px 18px color-mix(in srgb,var(--_v-clay) 24%,transparent)}
.root.dv-soft-clay .row{border-radius:20px}
.root.dv-soft-clay .disc{border-radius:18px;background:linear-gradient(150deg,var(--_v-clay-pale),var(--_v-clay-soft));color:var(--_v-clay);box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-cream) 62%,transparent),inset 0 -10px 18px color-mix(in srgb,var(--_v-clay) 16%,transparent)}
.root.dv-soft-clay .cnt{background:var(--_v-paper);color:var(--_v-clay)}
.root.dv-soft-clay .chev{color:var(--_v-clay)}
.root.dv-soft-clay .child{border-color:var(--_v-clay-soft);border-style:dashed}
.root.dv-soft-clay .kid{border-radius:16px}
.root.dv-soft-clay .row.exp{background:var(--_v-clay-pale)}
.root.dv-soft-clay .row.sel,.root.dv-soft-clay .kid.sel{background:linear-gradient(150deg,var(--_v-clay-ink),color-mix(in srgb,var(--_v-clay-ink) 78%,var(--_v-clay)));color:var(--_v-clay-bg);border-color:transparent;box-shadow:0 16px 32px color-mix(in srgb,var(--_v-clay-ink) 34%,transparent)}
.root.dv-soft-clay .row.sel .disc{background:var(--_v-clay-soft);color:var(--_v-clay-ink);box-shadow:none}
.root.dv-soft-clay .sel .cnt{background:var(--_v-clay);color:var(--_v-cream)}
.root.dv-soft-clay .sel .chk{color:var(--_v-clay-soft)}
.root.dv-soft-clay .all-link{background:var(--_v-clay-ink);color:var(--_v-clay-bg)}
.root.dv-soft-clay .retry{background:var(--_v-clay-ink);color:var(--_v-clay-bg);border-color:transparent}
.root.dv-soft-clay .state{background:linear-gradient(150deg,var(--_v-clay-pale),color-mix(in srgb,var(--_v-clay-soft) 55%,var(--_v-cream)));border-radius:24px;box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-cream) 62%,transparent)}
.root.dv-soft-clay .notice{background:var(--_v-rose-soft);border-radius:18px}
.root.dv-soft-clay .sk{background:var(--_v-clay-pale);border-radius:16px}
@media (hover:hover) and (pointer:fine){.root.dv-soft-clay .row:hover:not([aria-disabled="true"]),.root.dv-soft-clay .kid:hover:not([aria-disabled="true"]){background:var(--_v-clay-cream)}.root.dv-soft-clay .trig:hover:not(:disabled){border-color:var(--_v-clay-soft)}}
@media (prefers-reduced-motion:reduce){.root.dv .disc,.root.dv .chev-t,.root.dv .p-sheet .chev{transition:none}}
:host([motion="reduce"]) .root.dv .disc,:host([motion="reduce"]) .root.dv .chev-t{transition:none}
@media (forced-colors:active){
.root.dv .panel,.root.dv .sheet-head,.root.dv .state,.root.dv .notice{background:Canvas;color:CanvasText;border-color:CanvasText;box-shadow:none}
.root.dv .trig,.root.dv .x,.root.dv .retry,.root.dv .all-link{background:ButtonFace;color:ButtonText;border-color:ButtonBorder;box-shadow:none}
.root.dv .disc,.root.dv .trig>.ic,.root.dv .chev-t,.root.dv .cnt{background:Canvas;color:CanvasText;border-color:ButtonBorder;box-shadow:none}
.root.dv .sheet-head .ttl{background:none;color:CanvasText}
.root.dv .row,.root.dv .kid,.root.dv .lab,.root.dv .rsn,.root.dv .chev,.root.dv .chk{color:CanvasText}
.root.dv .row.exp{background:Highlight;color:HighlightText;box-shadow:none}
.root.dv .row.sel,.root.dv .kid.sel{background:Highlight;color:HighlightText;box-shadow:none;outline:2px solid Highlight;outline-offset:-2px}
.root.dv .sel .lab,.root.dv .sel .cnt,.root.dv .sel .chk,.root.dv .row.exp .lab,.root.dv .row.exp .cnt,.root.dv .row.exp .chev{background:none;color:HighlightText}
.root.dv .child{border-color:CanvasText}
.root.dv .sk{background:Canvas;border:1px dashed CanvasText;box-shadow:none}
.root.dv .row[aria-disabled="true"],.root.dv .kid[aria-disabled="true"]{color:GrayText;opacity:1}
.root.dv :focus-visible{outline:3px solid Highlight;outline-offset:-3px;box-shadow:none}}
`;
class BzCategoryMenu extends HTMLElement {
  static get observedAttributes() { return ATTRS; }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._id = "bz-catmenu-" + (++SEQ);
    this._items = null;
    this._strings = null;
    this._open = false;          /* applied state, standalone only */
    this._expanded = null;       /* category id with open child region */
    this._rovingId = null;
    this._nodes = new Map();     /* category id -> li, patch in place */
    this._built = false;
    this._announced = "";
    this._w = 0;
    this._timers = new Set();
    this._inerted = [];
    this._registered = false;
    this._closing = false;
    for (const p of ["items","strings","open","label","value",
      "presentation","variant","headingLevel","density","skeletonCount",
      "disabled","disabledReason","loading","error","locale",
      "numerals","motion","theme","panelLandmark"])
      if (Object.hasOwn(this, p)) { const v = this[p]; delete this[p]; this[p] = v; }
    this._onDocPointer = (e) => this._outside(e);
    this._onDocFocus = (e) => this._focusLeave(e);
    this._onDocKey = (e) => this._escape(e);
    this._onStack = () => {
      /* A modal layer registered above an open non-modal panel
         supersedes it; a sheet stays under the new layer. */
      if (this._open && this._pres() === "panel"
        && bzStack().entries.length)
        this._request(false, "superseded");
    };
  }
  _watchOffscreen() {
    if (this._io || typeof IntersectionObserver === "undefined") return;
    this._io = new IntersectionObserver(([e]) =>
      this.toggleAttribute("data-bz-offscreen", !e.isIntersecting));
    this._io.observe(this);
  }
  connectedCallback() {
    this._watchOffscreen();
    this._build();
    document.addEventListener("pointerdown", this._onDocPointer, true);
    document.addEventListener("focusin", this._onDocFocus, true);
    document.addEventListener("keydown", this._onDocKey, true);
    bzStack().subscribers.add(this._onStack);
    this._ro = new ResizeObserver(() => {
      const w = this.getBoundingClientRect().width;
      if (Math.abs(w - this._w) > 0.5) { this._w = w; this._render(); }
    });
    this._ro.observe(this);
    this._w = this.getBoundingClientRect().width;
    if (this.hasAttribute("open") && this._pres() !== "inline"
      && !this.disabled) this._applyOpen(false);
    this._render(true);
  }
  disconnectedCallback() {
    this._io?.disconnect(); this._io = null;
    document.removeEventListener("pointerdown", this._onDocPointer, true);
    document.removeEventListener("focusin", this._onDocFocus, true);
    document.removeEventListener("keydown", this._onDocKey, true);
    bzStack().subscribers.delete(this._onStack);
    this._ro?.disconnect();
    this._clearTimers();
    OPEN_MENUS.delete(this);
    if (this._registered) { bzRemove(this._id); this._registered = false; }
    this._restoreInert();
    this._open = false;
  }
  attributeChangedCallback(name, oldV, newV) {
    if (oldV === newV || !this._built) return;
    if (name === "open") {
      /* Host is the source: apply silently, never echo an event. */
      if (this._pres() !== "inline") {
        if (newV !== null && !this._open && !this.disabled)
          this._applyOpen(true);
        else if (newV === null && this._open) this._applyClose(true);
      }
    }
    if (name === "disabled" && newV !== null && this._open)
      this._request(false, "programmatic", true);
    if (name === "disabled" && newV === null && !this._open
      && this.hasAttribute("open") && this._pres() !== "inline")
      this._applyOpen(true);
    if (name === "presentation") this._presChanged();
    if (this.isConnected) this._render();
  }
  _a(n) { return this.getAttribute(n); }
  _set(n, v) { v == null ? this.removeAttribute(n) : this.setAttribute(n, v); }
  get label() { return this._a("label"); } set label(v) { this._set("label", v); }
  get value() { return this._a("value"); } set value(v) { this._set("value", v); }
  get open() { return this._pres() === "inline" ? false : this._open; }
  set open(v) { this.toggleAttribute("open", !!v); }
  get presentation() {
    const v = this._a("presentation");
    return ["auto","panel","sheet","inline"].includes(v) ? v : "auto";
  }
  set presentation(v) { this._set("presentation", v); }
  get variant() { const v = this._a("variant");
    return DESIGN_VARIANTS.includes(v) ? v : "default"; }
  set variant(v) { this._set("variant", v); }
  _design() { return this.variant === "default" ? null : this.variant; }
  get headingLevel() { return this._a("heading-level") ?? "2"; }
  set headingLevel(v) { this._set("heading-level", v); }
  get density() { return this._a("density") === "compact" ? "compact" : "default"; }
  set density(v) { this._set("density", v); }
  get skeletonCount() {
    const n = parseInt(this._a("skeleton-count"), 10);
    return Number.isInteger(n) ? Math.min(24, Math.max(1, n)) : null;
  }
  set skeletonCount(v) { this._set("skeleton-count", v); }
  get disabled() { return this.hasAttribute("disabled"); }
  set disabled(v) { this.toggleAttribute("disabled", !!v); }
  get disabledReason() { return this._a("disabled-reason"); }
  set disabledReason(v) { this._set("disabled-reason", v); }
  get loading() { return this.hasAttribute("loading"); }
  set loading(v) { this.toggleAttribute("loading", !!v); }
  get error() { return this._a("error"); } set error(v) { this._set("error", v); }
  get locale() { return this._a("locale"); } set locale(v) { this._set("locale", v); }
  get numerals() { return this._a("numerals"); }
  set numerals(v) { this._set("numerals", v); }
  get motion() { return this._a("motion") === "reduce" ? "reduce" : "auto"; }
  set motion(v) { this._set("motion", v); }
  get theme() { return this._a("theme"); } set theme(v) { this._set("theme", v); }
  get panelLandmark() { return this.hasAttribute("panel-landmark"); }
  set panelLandmark(v) { this.toggleAttribute("panel-landmark", !!v); }
  get items() { return this._items ?? this._parseItems(); }
  set items(v) {
    this._items = Array.isArray(v) ? v : null;
    if (this.isConnected) this._render();
  }
  get strings() { return this._strings; }
  set strings(v) {
    this._strings = v && typeof v === "object" ? v : null;
    if (this.isConnected) this._render();
  }
  static {
    const LABEL_PROPS = { labelCategories: "label-categories",
      labelAllInCategory: "label-all-in-category", labelCurrent: "label-current",
      labelUnavailable: "label-unavailable",
      labelUnavailableReason: "label-unavailable-reason",
      labelCount: "label-count", labelClose: "label-close",
      labelLoading: "label-loading", labelErrorHeading: "label-error-heading",
      labelErrorBody: "label-error-body", labelRetry: "label-retry",
      labelEmpty: "label-empty" };
    for (const [prop, key] of Object.entries(LABEL_PROPS)) {
      Object.defineProperty(BzCategoryMenu.prototype, prop, {
        configurable: true, enumerable: true,
        get() { return this.getAttribute(key); },
        set(v) { this._set(key, v); },
      });
    }
  }
  /* Host request methods: emit the toggle intent, origin
     programmatic; controlled hosts confirm by setting open. */
  show() { this._request(true, "programmatic"); }
  hide() { this._request(false, "programmatic"); }
  toggle() { this._request(!this._open, "programmatic"); }
  _parseItems() {
    try {
      const v = JSON.parse(this._a("items") ?? "null");
      return Array.isArray(v) ? v : [];
    } catch { return []; }
  }
  /* Shared schema with bz-category-rail, plus menu-only children.
     Caps: 64 categories, 24 children each; duplicate ids first-wins
     across both levels; empty labels dropped; host order kept. */
  _validItems() {
    const seen = new Set(), out = [];
    const clean = (it, kids) => {
      if (!it || typeof it.id !== "string" || !it.id || seen.has(it.id))
        return null;
      if (typeof it.label !== "string" || !it.label.trim()) return null;
      seen.add(it.id);
      const o = { ...it, children: [] };
      if (kids && Array.isArray(it.children))
        for (const c of it.children) {
          const k = clean(c, false);
          if (k) o.children.push(k);
          if (o.children.length === 24) break;
        }
      return o;
    };
    for (const it of this.items ?? []) {
      const o = clean(it, true);
      if (o) out.push(o);
      if (out.length === 64) break;
    }
    return out;
  }
  _locale() { return bzLocale(this); }
  /* Returns [text, lang]: host attribute, then strings property
     (placeholder-checked), then reviewed Bangla, else labelled
     English fallback while BN_REVIEWED is false. */
  _t(key, vars = {}) {
    const locale = this._locale();
    const ph = (s) => (String(s).match(/\{\w+\}/g) || []).sort().join(",");
    let text = this._a(key), lang = locale;
    if (typeof text !== "string" || !text.trim()) {
      const host = this._strings?.[key];
      if (typeof host === "string" && host.trim()
        && ph(host) === ph(STRINGS.en[key])) text = host;
      else if (locale === "bn" && BN_REVIEWED) text = STRINGS.bn[key];
      else { text = STRINGS.en[key]; lang = "en"; }
    }
    text = text.replace(/\{(\w+)\}/g,
      (m, k) => vars[k] === undefined ? m : String(vars[k]));
    return [text, lang];
  }
  _tx(key, vars) { /* escaped text, lang-labelled when fallback */
    const [text, lang] = this._t(key, vars);
    return lang !== this._locale()
      ? `<span lang="${lang}">${esc(text)}</span>` : esc(text);
  }
  _count(n) {
    /* Menu counts are class M: Latin default, Bengali only under an
       explicit numerals choice. */
    const sys = bzSys(this, "M", this._locale());
    return bzDig(bzGroup(n), sys);
  }
  _reduced() {
    return this.motion === "reduce"
      || matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  _fine() {
    return matchMedia("(hover: hover) and (pointer: fine)").matches;
  }
  _pres() {
    const p = this.presentation;
    if (p !== "auto") return p;
    if (!this.hasAttribute("presentation")
      && this.assignedSlot?.name === "category-panel") return "inline";
    return this._w >= 768 ? "panel" : "sheet";
  }
  _controlled() { return this.hasAttribute("open"); }
  _timer(fn, ms) {
    const id = setTimeout(() => { this._timers.delete(id); fn(); }, ms);
    this._timers.add(id);
    return id;
  }
  _clearTimers() {
    for (const id of this._timers) clearTimeout(id);
    this._timers.clear();
    this._hoverOpen = this._hoverClose = this._hoverRow = null;
  }
  /* ---- open / close -------------------------------------------- */
  _request(open, origin, force = false) {
    if (this._pres() === "inline") return;
    if (open === this._open) return; /* no-op suppression */
    if (open && this.disabled) return;
    if (open && bzStack().entries.length) return; /* modal above */
    const ev = new CustomEvent("bz-category-menu-toggle", {
      bubbles: true, composed: true, cancelable: true,
      detail: { open, previousOpen: this._open, origin },
    });
    const proceed = this.dispatchEvent(ev);
    if (!force && (!proceed || this._controlled())) return;
    if (open) this._applyOpen(true);
    else this._applyClose(
      ["escape","outside","superseded","trigger","programmatic"]
        .includes(origin));
    if (this.isConnected) this._render();
  }
  _applyOpen(focusSheet) {
    for (const m of [...OPEN_MENUS])
      if (m !== this) m._request(false, "superseded");
    OPEN_MENUS.add(this);
    this._open = true;
    this._closing = false;
    this._expanded = this._defaultExpanded(this._validItems());
    this._rovingId = this._expanded ?? this.value;
    if (this._pres() === "sheet") this._sheetOn();
    if (focusSheet && this._pres() === "sheet")
      requestAnimationFrame(() => this._sheetTitle?.focus());
  }
  _applyClose(focusReturn) {
    const hadFocus = !!this.shadowRoot.activeElement
      && this.shadowRoot.activeElement !== this._trig;
    this._open = false;
    OPEN_MENUS.delete(this);
    this._clearTimers();
    if (this._registered) { bzRemove(this._id); this._registered = false; }
    this._restoreInert();
    this._closing = !this._reduced() && this._pres() !== "inline";
    if (this._closing)
      this._timer(() => { this._closing = false; this._render(); },
        this._pres() === "sheet" ? 240 : 120);
    if (focusReturn && hadFocus) this._trig?.focus();
  }
  _sheetOn() {
    if (!this._registered) {
      bzRegister({ id: this._id, kind: "category-menu" });
      this._registered = true;
    }
    this._inertSiblings();
  }
  _inertSiblings() {
    this._restoreInert();
    let node = this;
    while (node.parentElement) {
      const parent = node.parentElement;
      for (const sib of parent.children)
        if (sib !== node && "inert" in sib) {
          this._inerted.push([sib, sib.inert]);
          sib.inert = true;
        }
      node = parent;
      if (node === document.body) break;
    }
  }
  _restoreInert() {
    for (const [el, v] of this._inerted) el.inert = v;
    this._inerted = [];
  }
  _presChanged() {
    /* Presentation switch while open: modal duties follow the new
       form; inline hands visibility to the header wrapper. */
    if (!this._open) return;
    if (this._pres() === "sheet") this._sheetOn();
    else {
      if (this._registered) { bzRemove(this._id); this._registered = false; }
      this._restoreInert();
      if (this._pres() === "inline") {
        this._open = false;
        OPEN_MENUS.delete(this);
      }
    }
  }
  _defaultExpanded(items) {
    const expandable = (it) => it.children.length && !it.disabled;
    const cur = items.find((it) => it.id === this.value);
    if (cur && expandable(cur)) return cur.id;
    const parent = items.find((it) =>
      it.children.some((c) => c.id === this.value));
    if (parent && expandable(parent)) return parent.id;
    return items.find(expandable)?.id ?? null;
  }
  _outside(e) {
    if (!this._open || this._pres() !== "panel") return;
    if (e.composedPath().includes(this)) return;
    this._request(false, "outside");
  }
  _focusLeave(e) {
    if (!this._open || this._pres() !== "panel") return;
    if (e.composedPath().includes(this)) return;
    this._request(false, "focus-leave");
  }
  _escape(e) {
    if (e.key !== "Escape" || !this._open) return;
    const entries = bzStack().entries;
    if (this._pres() === "sheet") {
      if (entries[entries.length - 1]?.id !== this._id) return;
    } else if (entries.length) return; /* modal layer consumes first */
    e.preventDefault();
    e.stopPropagation();
    this._request(false, "escape");
  }
  /* ---- skeleton ------------------------------------------------- */
  _build() {
    if (this._built) return;
    this.shadowRoot.innerHTML = `<style>${CSS}</style>
<div class="root" data-variant="default">
  <span class="trig-wrap"></span>
  <div class="scrim" hidden></div>
  <div class="panel" id="${this._id}-panel" hidden>
    <div class="sheet-head" hidden></div>
    <nav><div class="body"></div></nav>
  </div>
  <div class="vh" role="status" aria-live="polite"></div>
</div>`;
    const q = (s) => this.shadowRoot.querySelector(s);
    this._root = q(".root");
    this._trigWrap = q(".trig-wrap");
    this._scrim = q(".scrim");
    this._panel = q(".panel");
    this._sheetHead = q(".sheet-head");
    this._nav = q("nav");
    this._body = q(".body");
    this._live = q("[role=status]");
    this._built = true;
    this.shadowRoot.addEventListener("click", (e) => this._click(e));
    this.shadowRoot.addEventListener("keydown", (e) => this._keys(e));
    this.shadowRoot.addEventListener("focusin", (e) => this._focusIn(e));
    this.shadowRoot.addEventListener("pointerover",
      (e) => this._hover(e, true));
    this.shadowRoot.addEventListener("pointerout",
      (e) => this._hover(e, false));
    this._scrim.addEventListener("pointerdown", () => {
      if (this._open && this._pres() === "sheet")
        this._request(false, "outside");
    });
  }
  _trigLabel() {
    const host = this.label;
    if (typeof host === "string" && host.trim()) return [host, this._locale()];
    return this._t("label-categories");
  }
  _render(first = false) {
    if (!this._built) return;
    const pres = this._pres();
    const items = this._validItems();
    const hasError = this.hasAttribute("error");
    const loading = this.loading && !hasError;
    const state = hasError ? (items.length ? "notice" : "error")
      : loading && !items.length ? "loading"
      : items.length ? "items" : "empty";
    const visible = pres === "inline" || this._open || this._closing;
    const focusKey = this.shadowRoot.activeElement?.dataset?.fk;
    const catsScroll = this._body.querySelector("ul.cats")?.scrollTop;
    const childScroll = this._body.querySelector(".child")?.scrollTop;
    this._root.lang = this._locale();
    const dv = this._design();
    this._root.dataset.variant = dv ?? "default";
    this._root.className = "root" + (dv ? ` dv dv-${dv}` : "")
      + (this.density === "compact" ? " cp" : "");
    /* Trigger */
    if (pres === "inline") {
      if (this._trig) { this._trigWrap.innerHTML = ""; this._trig = null; }
    } else {
      if (!this._trig) {
        this._trigWrap.innerHTML =
          `<button type="button" class="trig" data-fk="trig"
            aria-expanded="false" aria-controls="${this._id}-panel"></button>
           <span class="vh" id="${this._id}-reason"></span>`;
        this._trig = this._trigWrap.querySelector(".trig");
      }
      const [label, lang] = this._trigLabel();
      const html = `${icon("categories", 20)}<span${
        lang !== this._locale() ? ` lang="${lang}"` : ""}>${esc(label)}</span>`
        + `<span class="chev-t">${icon("chevron-down", 16)}</span>`;
      if (this._trig._html !== html) {
        this._trig.innerHTML = html;
        this._trig._html = html;
      }
      this._trig.setAttribute("aria-expanded", String(this._open));
      this._trig.disabled = this.disabled;
      /* Modal sheet: trigger leaves the tab order while open;
         programmatic focus return on close still works. */
      this._trig.tabIndex = pres === "sheet" && this._open ? -1 : 0;
      const reason = this._trigWrap.querySelector(".vh");
      reason.textContent = this.disabledReason ?? "";
      if (this.disabledReason)
        this._trig.setAttribute("aria-describedby", reason.id);
      else this._trig.removeAttribute("aria-describedby");
    }
    /* Panel + sheet head */
    this._panel.className = "panel p-" + pres
      + (this._closing && !this._open ? " closing" : "");
    this._panel.hidden = !visible;
    this._panel.inert = this._closing && !this._open;
    this._scrim.hidden = !(pres === "sheet" && visible);
    const [navLabel] = this._trigLabel();
    this._nav.setAttribute("aria-label", navLabel);
    if (loading) this._nav.setAttribute("aria-busy", "true");
    else this._nav.removeAttribute("aria-busy");
    if (pres === "sheet") {
      const lv = ["2","3","4","5","6"].includes(this.headingLevel)
        ? this.headingLevel : null;
      const tag = lv ? `h${lv}` : "p";
      const [label, lang] = this._trigLabel();
      const [closeLabel] = this._t("label-close");
      const html = `<${tag} class="ttl" data-focus-target tabindex="-1" data-fk="sheet-title"
          id="${this._id}-title"${
          lang !== this._locale() ? ` lang="${lang}"` : ""}>${esc(label)}</${tag}>
        <button type="button" class="x" data-close data-fk="close"
          aria-label="${esc(closeLabel)}">${icon("close", 20)}</button>`;
      if (this._sheetHead._html !== html) {
        this._sheetHead.innerHTML = html;
        this._sheetHead._html = html;
        this._sheetTitle = this._sheetHead.querySelector(".ttl");
      }
      this._sheetHead.hidden = false;
      this._panel.setAttribute("role", "dialog");
      this._panel.setAttribute("aria-modal", "true");
      this._panel.setAttribute("aria-labelledby", `${this._id}-title`);
    } else {
      this._sheetHead.hidden = true;
      this._panel.removeAttribute("role");
      this._panel.removeAttribute("aria-modal");
      this._panel.removeAttribute("aria-labelledby");
    }
    /* Body */
    if (state === "items" || state === "notice")
      this._renderGrid(items, pres, state === "notice");
    else this._renderState(state, pres);
    /* Announcement: loading/error after interaction, once. */
    const msg = !visible ? ""
      : state === "loading" ? this._t("label-loading")[0]
      : state === "error" || state === "notice"
        ? (this.error || this._t("label-error-heading")[0]) : "";
    if (!first && msg && msg !== this._announced)
      this._live.textContent = msg;
    this._announced = msg;
    /* Focus + scroll survive patching. */
    if (focusKey && !this.shadowRoot.activeElement) {
      const el = this.shadowRoot.querySelector(
        `[data-fk="${globalThis.CSS.escape(focusKey)}"]`);
      el?.focus({ preventScroll: true });
    }
    const cats = this._body.querySelector("ul.cats");
    if (cats && catsScroll) cats.scrollTop = catsScroll;
    const child = this._body.querySelector(".child");
    if (child && childScroll) child.scrollTop = childScroll;
    if (pres === "panel" && visible) this._clampPanel();
    else this._panel.style.translate = "";
  }
  _clampPanel() {
    /* Shift inline so the floating panel stays inside the viewport
       bound; translate is separate from the enter animation. */
    requestAnimationFrame(() => {
      if (!this._open) return;
      const r = this._panel.getBoundingClientRect();
      const shift = r.left < 16 ? 16 - r.left
        : r.right > innerWidth - 16 ? innerWidth - 16 - r.right : 0;
      this._panel.style.translate = shift ? `${shift}px 0` : "";
    });
  }
  _renderState(state, pres) {
    let html = "";
    if (state === "error") {
      html = `<div class="state err"><span class="disc">${
        icon("error-cross", 24)}</span><div>
        <h3>${this.error ? esc(this.error)
          : this._tx("label-error-heading")}</h3>
        <p>${this._tx("label-error-body")}</p></div>
        <button type="button" class="retry" data-retry data-fk="retry">${
        this._tx("label-retry")}</button></div>`;
    } else if (state === "loading") {
      const n = this.skeletonCount ?? 8;
      html = `<div class="skel" aria-hidden="true">${
        '<span class="sk"></span>'.repeat(n)}</div>`;
    } else {
      html = `<div class="state"><span class="disc">${
        icon("categories", 20)}</span>
        <p>${this._tx("label-empty")}</p>
        <slot name="action"></slot></div>`;
    }
    if (this._body._sig !== state + html) {
      this._body.innerHTML = html;
      this._body._sig = state + html;
      this._nodes.clear();
    }
  }
  _renderGrid(items, pres, notice) {
    /* Keep expansion valid; inline seeds its default once visible. */
    const expandable = items.filter((it) => it.children.length && !it.disabled);
    if (!expandable.some((it) => it.id === this._expanded))
      /* Sheet accordion may legitimately have nothing expanded;
         panel and inline always preview one category. */
      this._expanded = pres === "sheet"
        ? null : this._defaultExpanded(items);
    const noticeHtml = notice
      ? `<div class="notice">${icon("error-cross", 16)}
         <p>${this.error ? esc(this.error)
           : this._tx("label-error-heading")}</p>
         <button type="button" class="retry" data-retry data-fk="retry">${
         this._tx("label-retry")}</button></div>` : "";
    const narrow = pres !== "sheet" && this._w < 768;
    const sig = `grid|${pres}|${narrow}|${noticeHtml}`;
    if (this._body._sig !== sig) {
      this._body.innerHTML = `${noticeHtml}
        <div class="grid${narrow ? " narrow" : ""}">
          <ul class="cats"></ul>
          ${pres === "sheet" ? ""
            : `<section class="child" id="${this._id}-child"></section>`}
          <div class="aside"><slot name="panel-aside"></slot></div>
        </div>`;
      this._body._sig = sig;
      this._nodes.clear();
      const slot = this._body.querySelector('slot[name="panel-aside"]');
      slot.addEventListener("slotchange", () => this._render());
    }
    const grid = this._body.querySelector(".grid");
    const aside = this._body.querySelector('slot[name="panel-aside"]');
    grid.classList.toggle("solo",
      !items.some((it) => it.children.length));
    grid.classList.toggle("has-aside",
      pres !== "sheet" && aside.assignedElements().length > 0);
    this._patchCats(items, pres);
    if (pres !== "sheet") this._patchChild(items, pres);
  }
  _patchCats(items, pres) {
    const ul = this._body.querySelector("ul.cats");
    if (!ul) return;
    const ids = items.map((it) => it.id);
    if (!ids.includes(this._rovingId))
      this._rovingId = ids.includes(this._expanded) ? this._expanded
        : ids.includes(this.value) ? this.value : ids[0];
    const keep = new Set();
    items.forEach((it, idx) => {
      keep.add(it.id);
      let li = this._nodes.get(it.id);
      if (!li) { li = document.createElement("li"); this._nodes.set(it.id, li); }
      const html = this._rowHTML(it, pres)
        + (pres === "sheet" && it.children.length
          ? `<div class="acc" id="${this._id}-acc-${esc(it.id)}"${
              it.id === this._expanded ? "" : " hidden"}>${
              it.id === this._expanded ? this._childHTML(it, pres) : ""
            }</div>` : "");
      if (li._html !== html) {
        const hadFocus = li.contains(this.shadowRoot.activeElement);
        const fk = this.shadowRoot.activeElement?.dataset?.fk;
        li.innerHTML = html;
        li._html = html;
        if (hadFocus && fk)
          li.querySelector(`[data-fk="${globalThis.CSS.escape(fk)}"]`)
            ?.focus({ preventScroll: true });
      }
      if (ul.children[idx] !== li)
        ul.insertBefore(li, ul.children[idx] ?? null);
    });
    for (const [id, li] of this._nodes)
      if (!keep.has(id)) { li.remove(); this._nodes.delete(id); }
  }
  _patchChild(items, pres) {
    const section = this._body.querySelector(".child");
    if (!section) return;
    const it = items.find((x) => x.id === this._expanded);
    const html = it ? this._childHTML(it, pres) : "";
    if (section._html !== html) {
      const fk = this.shadowRoot.activeElement?.dataset?.fk;
      const hadFocus = section.contains(this.shadowRoot.activeElement);
      section.innerHTML = html;
      section._html = html;
      if (hadFocus && fk)
        (section.querySelector(`[data-fk="${globalThis.CSS.escape(fk)}"]`)
          || this._body.querySelector(".row.exp"))
          ?.focus({ preventScroll: true });
    }
    section.hidden = !it;
    if (it) {
      section.setAttribute("aria-labelledby", `${this._id}-row-${it.id}`);
      if (this.panelLandmark) section.setAttribute("role", "region");
      else section.removeAttribute("role");
    }
  }
  /* Accessible-name suffix templates, whole strings, never
     fragment concatenation. Returns [html, hasSuffix]. */
  _nameSuffix(it, dis, reason, sel) {
    const count = Number.isInteger(it.count) && it.count >= 0
      ? it.count : null;
    const parts = [];
    if (dis) parts.push(this._t("label-unavailable",
      { label: it.label, reason }));
    else {
      if (count !== null) parts.push(this._t("label-count",
        { label: it.label, count: this._count(count) }));
      if (sel) parts.push(this._t("label-current", { label: it.label }));
    }
    if (!parts.length) return ["", false];
    const lang = parts[0][1];
    return [`<span class="vh"${
      lang !== this._locale() ? ` lang="${lang}"` : ""}>${
      esc(parts.map((p) => p[0]).join(". "))}</span>`, true];
  }
  _discHTML(it, size) {
    const key = typeof it.iconKey === "string" ? it.iconKey : null;
    const glyph = key === null ? "generic"
      : Object.hasOwn(ICONS, key) ? key : "categories";
    const tintSlot = [1,2,3,4,5,6,7,8].includes(it.tint)
      ? it.tint : TINT[key];
    return `<span class="disc${key === "categories" ? " all" : ""}"${
      tintSlot && key !== "categories"
        ? ` style="--_tint:var(--_t${tintSlot})"` : ""}>${
      icon(glyph, size)}</span>`;
  }
  _rowHTML(it, pres) {
    const sel = this.value != null && it.id === this.value;
    const parent = !sel && it.children.some((c) => c.id === this.value);
    const hasKids = it.children.length > 0;
    const badHref = !hasKids && !hrefOk(it.href);
    const dis = !!it.disabled || badHref;
    const reason = dis
      ? (it.disabledReason || this._t("label-unavailable-reason")[0]) : "";
    const count = Number.isInteger(it.count) && it.count >= 0
      ? it.count : null;
    const exp = it.id === this._expanded && hasKids && !dis;
    const [suffix, hasSuffix] = this._nameSuffix(it, dis, reason, sel);
    const inner = `${this._discHTML(it, pres === "sheet" ? 22 : 20)}
      <span class="mid"><span class="lab"><bdi${
        hasSuffix ? ' aria-hidden="true"' : ""}>${esc(it.label)}</bdi>${
        suffix}</span>
      ${reason ? `<span class="rsn" aria-hidden="true"><bdi>${
        esc(reason)}</bdi></span>` : ""}</span>
      <span class="chk">${icon("check", 16)}</span>
      ${count !== null ? `<span class="cnt" aria-hidden="true"><bdi>${
        esc(this._count(count))}</bdi></span>` : ""}
      ${hasKids ? `<span class="chev">${icon(
        pres === "sheet" ? "chevron-down" : "chevron-right", 16)}</span>` : ""}`;
    const cls = `row${sel ? " sel" : ""}${exp ? " exp" : ""}${
      parent ? " parent" : ""}`;
    const tab = this.disabled ? -1
      : pres === "sheet" ? 0 : this._rovingId === it.id ? 0 : -1;
    const common = `class="${cls}" id="${this._id}-row-${esc(it.id)}"
      data-row="${esc(it.id)}" data-fk="row:${esc(it.id)}"
      tabindex="${tab}" title="${esc(it.label)}"${
      sel ? ' aria-current="true"' : ""}${
      dis || this.disabled ? ' aria-disabled="true"' : ""}`;
    if (hasKids)
      return `<button type="button" ${common} aria-expanded="${exp}"
        aria-controls="${pres === "sheet"
          ? `${this._id}-acc-${esc(it.id)}` : `${this._id}-child`}">${
        inner}</button>`;
    if (dis)
      return `<button type="button" ${common}>${inner}</button>`;
    return `<a ${common} href="${esc(it.href)}">${inner}</a>`;
  }
  _childHTML(it, pres) {
    const allDis = !!it.disabled || !hrefOk(it.href);
    const allReason = allDis
      ? (it.disabledReason || this._t("label-unavailable-reason")[0]) : "";
    const [allText, allLang] = this._t("label-all-in-category",
      { label: it.label });
    const allInner = `${icon(
      typeof it.iconKey === "string" && Object.hasOwn(ICONS, it.iconKey)
        ? it.iconKey : "categories", 16)}<span${
      allLang !== this._locale() ? ` lang="${allLang}"` : ""}><bdi>${
      esc(allText)}</bdi></span>${
      allReason ? `<span class="rsn" aria-hidden="true"><bdi>${
        esc(allReason)}</bdi></span>` : ""}`;
    const all = allDis
      ? `<button type="button" class="all-link" data-all="${esc(it.id)}"
           data-fk="all:${esc(it.id)}" aria-disabled="true"
           ${this.disabled ? 'tabindex="-1"' : ""}>${allInner}</button>`
      : `<a class="all-link" data-all="${esc(it.id)}"
           data-fk="all:${esc(it.id)}" href="${esc(it.href)}"
           ${this.disabled ? 'aria-disabled="true" tabindex="-1"' : ""}>${
           allInner}</a>`;
    const kids = it.children.map((c) => {
      const sel = this.value != null && c.id === this.value;
      const dis = !!c.disabled || !hrefOk(c.href);
      const reason = dis
        ? (c.disabledReason || this._t("label-unavailable-reason")[0]) : "";
      const count = Number.isInteger(c.count) && c.count >= 0
        ? c.count : null;
      const [suffix, hasSuffix] = this._nameSuffix(c, dis, reason, sel);
      const inner = `<span class="mid"><span class="lab"><bdi${
          hasSuffix ? ' aria-hidden="true"' : ""}>${esc(c.label)}</bdi>${
          suffix}</span>
        ${reason ? `<span class="rsn" aria-hidden="true"><bdi>${
          esc(reason)}</bdi></span>` : ""}</span>
        <span class="chk">${icon("check", 16)}</span>
        ${count !== null ? `<span class="cnt" aria-hidden="true"><bdi>${
          esc(this._count(count))}</bdi></span>` : ""}`;
      const cls = `kid${sel ? " sel" : ""}`;
      const common = `class="${cls}" data-kid="${esc(c.id)}"
        data-fk="kid:${esc(c.id)}" title="${esc(c.label)}"${
        sel ? ' aria-current="true"' : ""}${
        dis || this.disabled ? ' aria-disabled="true"' : ""}${
        this.disabled ? ' tabindex="-1"' : ""}`;
      return `<li>${dis
        ? `<button type="button" ${common}>${inner}</button>`
        : `<a ${common} href="${esc(c.href)}">${inner}</a>`}</li>`;
    }).join("");
    return `${all}${kids ? `<ul class="kids">${kids}</ul>` : ""}`;
  }
  /* ---- interaction ---------------------------------------------- */
  _expand(id, focusAll = false) {
    if (this._expanded !== id) {
      this._expanded = id;
      this._render();
    }
    if (focusAll)
      this.shadowRoot.querySelector(`[data-fk="all:${globalThis.CSS.escape(id)}"]`)
        ?.focus();
  }
  _click(e) {
    if (e.target.closest("[data-retry]")) {
      this.dispatchEvent(new CustomEvent("bz-category-retry", {
        bubbles: true, composed: true, detail: { origin: "menu" },
      }));
      return;
    }
    if (e.target.closest("[data-close]")) {
      this._request(false, "trigger");
      return;
    }
    if (e.target.closest(".trig")) {
      this._clearTimers();
      this._request(!this._open, "trigger");
      return;
    }
    const row = e.target.closest("[data-row]");
    const link = e.target.closest("a[data-row],a[data-kid],a[data-all]");
    if (this.disabled) { e.preventDefault(); return; }
    if (row && row.tagName === "BUTTON") {
      e.preventDefault();
      if (row.getAttribute("aria-disabled") === "true") return;
      const id = row.dataset.row;
      const pres = this._pres();
      if (pres === "sheet") {
        /* Accordion toggle, focus stays on the row. */
        this._expanded = this._expanded === id ? null : id;
        this._render();
        if (this._expanded === id)
          this.shadowRoot
            .querySelector(`[data-fk="row:${globalThis.CSS.escape(id)}"]`)
            ?.scrollIntoView({ block: "nearest" });
      } else this._expand(id); /* panel/inline: never collapses */
      return;
    }
    if (link) {
      const id = link.dataset.row ?? link.dataset.kid ?? link.dataset.all;
      const modified = e.metaKey || e.ctrlKey || e.shiftKey || e.altKey
        || e.button !== 0;
      if (link.getAttribute("aria-current") === "true" && !modified) {
        e.preventDefault(); /* current destination: no reload */
        return;
      }
      if (!modified && this._open && this._pres() !== "inline")
        this._request(false, "link");
    }
  }
  _focusIn(e) {
    const row = e.target.closest?.("[data-row]");
    if (!row) return;
    this._rovingId = row.dataset.row;
    /* Expansion follows focus in the category column, panel and
       inline only; the sheet accordion never expands on Tab. */
    if (this._pres() !== "sheet"
      && row.getAttribute("aria-expanded") === "false"
      && row.getAttribute("aria-disabled") !== "true")
      this._expand(row.dataset.row);
  }
  _hover(e, entering) {
    if (!this._fine()) return;
    const pres = this._pres();
    const row = e.target.closest?.("[data-row]");
    if (row && entering && pres !== "sheet"
      && row.getAttribute("aria-expanded") === "false"
      && row.getAttribute("aria-disabled") !== "true") {
      clearTimeout(this._hoverRow);
      const id = row.dataset.row;
      this._hoverRow = this._timer(() => {
        /* Hover never steals an expansion the keyboard is using. */
        const ae = this.shadowRoot.activeElement;
        if (ae?.dataset?.row) return;
        this._expand(id);
      }, 80);
    }
    if (pres !== "panel") return; /* header owns inline hover intent */
    const inTrig = !!e.target.closest?.(".trig");
    const inPanel = !!e.target.closest?.(".panel");
    if (!inTrig && !inPanel) return;
    if (entering) {
      clearTimeout(this._hoverClose);
      this._hoverClose = null;
      if (!this._open && !this._hoverOpen && !this._hoverAsked) {
        this._hoverAsked = true;
        this._hoverOpen = this._timer(() => {
          this._hoverOpen = null;
          this._request(true, "hover");
        }, 120);
      }
    } else {
      const to = e.relatedTarget;
      if (to && this.shadowRoot.contains(to)
        && (to.closest?.(".trig") || to.closest?.(".panel"))) return;
      clearTimeout(this._hoverOpen);
      this._hoverOpen = null;
      this._hoverAsked = false;
      if (this._open && !this._hoverClose)
        this._hoverClose = this._timer(() => {
          this._hoverClose = null;
          /* Keyboard focus inside the panel holds it open. */
          const ae = this.shadowRoot.activeElement;
          if (ae && ae !== this._trig
            && this._panel.contains(ae)) return;
          this._request(false, "hover");
        }, 300);
    }
  }
  _keys(e) {
    const pres = this._pres();
    const row = e.target.closest?.("[data-row]");
    const inChild = e.target.closest?.(".child,.acc");
    const rtl = getComputedStyle(this).direction === "rtl";
    const nextKey = rtl ? "ArrowLeft" : "ArrowRight";
    const prevKey = rtl ? "ArrowRight" : "ArrowLeft";
    if (pres === "sheet" && e.key === "Tab") {
      this._trapTab(e);
      return;
    }
    if (row) {
      const rows = [...this.shadowRoot.querySelectorAll("[data-row]")];
      const i = rows.indexOf(row);
      let j = null;
      if (e.key === "ArrowDown") j = (i + 1) % rows.length;
      else if (e.key === "ArrowUp")
        j = (i - 1 + rows.length) % rows.length;
      else if (e.key === "Home") j = 0;
      else if (e.key === "End") j = rows.length - 1;
      else if (e.key === nextKey
        && row.getAttribute("aria-expanded") !== null
        && row.getAttribute("aria-disabled") !== "true") {
        e.preventDefault();
        this._expand(row.dataset.row, true);
        return;
      } else if (e.key === "Enter" && pres !== "sheet"
        && row.tagName === "BUTTON"
        && row.getAttribute("aria-expanded") !== null
        && row.getAttribute("aria-disabled") !== "true") {
        /* Enter enters the child region; Space (native click)
           expands in place. Sheet Enter toggles via native click. */
        e.preventDefault();
        this._expand(row.dataset.row, true);
        return;
      } else return;
      e.preventDefault();
      this._rovingId = rows[j].dataset.row;
      rows.forEach((el, k) => {
        if (pres !== "sheet") el.tabIndex = k === j ? 0 : -1;
      });
      rows[j].focus();
      return;
    }
    if (inChild && e.key === prevKey) {
      e.preventDefault();
      this.shadowRoot
        .querySelector(`[data-fk="row:${globalThis.CSS.escape(this._expanded ?? "")}"]`)
        ?.focus();
    }
  }
  _trapTab(e) {
    const els = [...this.shadowRoot.querySelectorAll(
      ".sheet-head .x,[data-row],.acc a[href],.acc button,.acc input,.acc select,.acc textarea,.acc summary,.acc [contenteditable],.acc [tabindex],[data-retry]")]
      .filter((el) => el.tabIndex >= 0 && !el.disabled
        && el.offsetParent !== null);
    const slotted = [...this.shadowRoot.querySelectorAll("slot")]
      .flatMap((s) => s.assignedElements())
      .flatMap((el) => [el, ...el.querySelectorAll(
        "a[href],button:not([disabled]),input,select,textarea,summary,[contenteditable],[tabindex],audio[controls],video[controls]")])
      .filter((el) => el.tabIndex >= 0
        && (el.checkVisibility?.() ?? true));
    const all = [...els, ...slotted];
    if (!all.length) return;
    const ae = this.shadowRoot.activeElement;
    const i = all.indexOf(ae);
    if (e.shiftKey && i <= 0) {
      e.preventDefault();
      all[all.length - 1].focus();
    } else if (!e.shiftKey && (i === all.length - 1 || i < 0)) {
      e.preventDefault();
      all[0].focus();
    }
  }
}
if (!customElements.get("bz-category-menu"))
  customElements.define("bz-category-menu", BzCategoryMenu);
