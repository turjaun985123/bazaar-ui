/**
 * bz-market-header — sticky marketplace chrome: logo lockup, location,
 * slotted search, wishlist / notifications / account / cart actions
 * with one badge grammar, category disclosure trigger, utility strip,
 * checkout kind, compact-on-scroll with hysteresis.
 *
 * Layout-and-triggers shell only. Search field, category menu,
 * account panel, notification list and location picker are standalone
 * components composed into named slots; this file owns rows, triggers,
 * badges and non-modal disclosure behaviour (one panel at a time,
 * never role="menu"). Category-menu / search / notification internals
 * are deferred-or-build-later: slotted panels only.
 *
 * No data defaults: no default brand, label, count or account state.
 * An action renders only when the host configures it; an absent count
 * means unknown, never zero; invalid counts render as unknown.
 * Controlled state: counts, account/location state, current
 * destination (value) and, when open-panel is present, the open panel
 * are host-owned. Intent events are cancelable where the host may
 * veto; a veto or an ignored controlled request changes nothing.
 * Bell badge counts unread non-offer notifications only; the
 * accessible name states the offers exclusion (audit C-04).
 * Zero emoji; every glyph is a custom icon embedded below by closed
 * key, exact delivered bodies, used keys only.
 *
 * Events (bubbles + composed, literal names):
 *   bz-header-select {id, href} cancelable
 *   bz-header-panel-change {panel, previousPanel, reason} cancelable
 *   bz-header-compact-change {compact, previousCompact, reason}
 *   bz-header-error-dismiss {} cancelable
 * Design variants: variant selects one of loud-bazaar,
 * premium-river, neo-brutal, rickshaw-art, swiss-grid,
 * night-market, deal-machine or soft-clay (R-30 palettes).
 * Absent or unknown values render the default design unchanged;
 * attributes, events, slots and parts are identical in every
 * variant, and search/category/utility content stays host-slotted.
 * Bangla catalog below is draft, speaker-review-required: until
 * review is recorded, bn locale renders labelled English fallback
 * for component chrome; host strings render as supplied.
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
  "heart": '<path d="M12 20.4C6.8 16.6 3.8 13.4 3.8 9.9 3.8 7 6 4.8 8.7 4.8c1.4 0 2.7.8 3.3 2 .6-1.2 1.9-2 3.3-2 2.7 0 4.9 2.2 4.9 5.1 0 3.5-3 6.7-8.2 10.5Z"/>',
  "heart-fill": '<path fill="currentColor" d="M12 20.4C6.8 16.6 3.8 13.4 3.8 9.9 3.8 7 6 4.8 8.7 4.8c1.4 0 2.7.8 3.3 2 .6-1.2 1.9-2 3.3-2 2.7 0 4.9 2.2 4.9 5.1 0 3.5-3 6.7-8.2 10.5Z"/>',
  "bell": '<path d="M18.2 13.6V11a6.2 6.2 0 0 0-12.4 0v2.6L4.6 16.4h14.8Z"/><path d="M10.2 20a2.6 2.6 0 0 0 3.6 0"/>',
  "bell-fill": '<path fill="currentColor" d="M4.6 15.6C5.4 13.9 5.8 12.6 5.8 10.6 5.8 7.4 8.5 4.4 12 4.4s6.2 3 6.2 6.2c0 2 .4 3.3 1.2 5Z"/><circle cx="12" cy="19.8" r="1.4" fill="currentColor" stroke="none"/>',
  "user": '<circle cx="12" cy="7.8" r="3.2"/><path d="M4.8 20.2c.8-3.6 3.6-5.4 7.2-5.4s6.4 1.8 7.2 5.4"/>',
  "user-fill": '<circle cx="12" cy="8.2" r="3.4" fill="currentColor"/><path fill="currentColor" d="M5 20.4c0-3.2 3.1-5.2 7-5.2s7 2 7 5.2Z"/>',
  "cart": '<path d="M3.2 4.2h2.1l1.5 10.6a2 2 0 0 0 2 1.7h8.4a2 2 0 0 0 2-1.6L20.8 7.4H6.2"/><circle cx="9.8" cy="20.3" r="1.35" fill="currentColor" stroke="none"/><circle cx="17.4" cy="20.3" r="1.35" fill="currentColor" stroke="none"/>',
  "cart-fill": '<path fill="currentColor" d="M3.2 4.2h2.1l1.5 10.6a2 2 0 0 0 2 1.7h8.4a2 2 0 0 0 2-1.6L20.8 7.4H6.2"/><circle cx="9.8" cy="20.3" r="1.35" fill="currentColor" stroke="none"/><circle cx="17.4" cy="20.3" r="1.35" fill="currentColor" stroke="none"/>',
  "pin": '<path d="M12 21.4c-4.4-4.6-6.8-8-6.8-11.2a6.8 6.8 0 0 1 13.6 0c0 3.2-2.4 6.6-6.8 11.2Z"/><circle cx="12" cy="10.2" r="2.6"/>',
  "pin-fill": '<path fill="currentColor" fill-rule="evenodd" stroke="none" d="M12 20.8C8.8 17.8 5.4 14.8 5.4 10.2a6.6 6.6 0 0 1 13.2 0c0 4.6-3.4 7.6-6.6 10.6Z M9.4 10.2a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0Z"/><path fill="none" d="M12 20.8C8.8 17.8 5.4 14.8 5.4 10.2a6.6 6.6 0 0 1 13.2 0c0 4.6-3.4 7.6-6.6 10.6Z"/>',
  "menu": '<path d="M4.5 7h15"/><path d="M4.5 12h15"/><path d="M4.5 17h15"/>',
  "chevron-down": '<path d="M6 9.5l6 6 6-6"/>',
  "help": '<circle cx="12" cy="12" r="8.4"/><path d="M10 9a2.2 2.2 0 1 1 3.1 2c-.6.3-1.1.8-1.1 1.6v.6"/><circle cx="12" cy="16.8" r="1.3" fill="currentColor" stroke="none"/>',
  "warning-triangle": '<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
  "error-cross": '<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
  "close": '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
  "spinner-arc": '<path d="M12 4.4A7.6 7.6 0 1 1 4.4 12"/>',
  "generic": '<path d="M7.5 3.9h9a3.6 3.6 0 0 1 3.6 3.6v9a3.6 3.6 0 0 1-3.6 3.6h-9a3.6 3.6 0 0 1-3.6-3.6v-9a3.6 3.6 0 0 1 3.6-3.6Z" stroke-dasharray="3.4 2.6"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
});
const ICON_FLIP = Object.freeze(new Set(["cart", "cart-fill"]));
function icon(key, size) {
  const flip = ICON_FLIP.has(key) ? " data-flip" : "";
  return `<svg class="ic" viewBox="0 0 24 24" width="${size}" height="${size}"`
    + ` fill="none" stroke="currentColor" stroke-width="1.8"`
    + ` stroke-linecap="round" stroke-linejoin="round"`
    + ` aria-hidden="true" focusable="false" data-icon="${ICONS[key] ? key : "generic"}"${flip}>${ICONS[key] || ICONS.generic}</svg>`;
}
/* bz-strings:begin */
const STRINGS = {
  en: {
    actionsNavLabel: "Account and cart",
    categoryNavLabel: "Categories",
    homePhrase: "{brand} home",
    locationPrefix: "Deliver to",
    accountPhrase: ", account for {name}",
    accountPendingPhrase: "Account loading",
    cartBadgeOne: ", {n} item in cart",
    cartBadgeOther: ", {n} items in cart",
    cartBadgeEmpty: ", cart empty",
    wishlistBadgeOne: ", {n} saved item",
    wishlistBadgeOther: ", {n} saved items",
    wishlistBadgeEmpty: ", wishlist empty",
    wishlistDotPhrase: ", new wishlist activity",
    notificationsBadgeOne: ", {n} unread notification, offers excluded",
    notificationsBadgeOther: ", {n} unread notifications, offers excluded",
    notificationsBadgeEmpty: ", no unread notifications, offers excluded",
    notificationsDotPhrase: ", unread notifications, offers excluded",
    notificationsScopePhrase: ", offers excluded",
    accountDotPhrase: ", action needed",
    categoryPanelLabel: "All categories",
    accountPanelLabel: "Account",
    notificationsPanelLabel: "Notifications",
    locationPanelLabel: "Choose delivery location",
    errorDismissLabel: "Dismiss error",
  },
  bn: {
    actionsNavLabel: "অ্যাকাউন্ট ও কার্ট",
    categoryNavLabel: "বিভাগসমূহ",
    homePhrase: "{brand} হোম",
    locationPrefix: "ডেলিভারি এলাকা",
    accountPhrase: ", {name}-এর অ্যাকাউন্ট",
    accountPendingPhrase: "অ্যাকাউন্ট লোড হচ্ছে",
    cartBadgeOne: ", কার্টে {n}টি পণ্য",
    cartBadgeOther: ", কার্টে {n}টি পণ্য",
    cartBadgeEmpty: ", কার্ট খালি",
    wishlistBadgeOne: ", {n}টি সংরক্ষিত পণ্য",
    wishlistBadgeOther: ", {n}টি সংরক্ষিত পণ্য",
    wishlistBadgeEmpty: ", উইশলিস্ট খালি",
    wishlistDotPhrase: ", উইশলিস্টে নতুন কার্যকলাপ",
    notificationsBadgeOne: ", {n}টি অপঠিত নোটিফিকেশন, অফার বাদে",
    notificationsBadgeOther: ", {n}টি অপঠিত নোটিফিকেশন, অফার বাদে",
    notificationsBadgeEmpty: ", অপঠিত নোটিফিকেশন নেই, অফার বাদে",
    notificationsDotPhrase: ", অপঠিত নোটিফিকেশন আছে, অফার বাদে",
    notificationsScopePhrase: ", অফার বাদে",
    accountDotPhrase: ", পদক্ষেপ প্রয়োজন",
    categoryPanelLabel: "সব বিভাগ",
    accountPanelLabel: "অ্যাকাউন্ট",
    notificationsPanelLabel: "নোটিফিকেশন",
    locationPanelLabel: "ডেলিভারির এলাকা বেছে নিন",
    errorDismissLabel: "বন্ধ করুন",
  },
};
const BN_REVIEWED = false; /* draft Bangla never renders: labelled English fallback */
/* bz-strings:end */
const esc = (s) => String(s ?? "").replace(/[&<>"']/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ATTRS = ["kind", "variant", "mode", "compact-state", "value", "open-panel",
  "brand-name", "home-href", "wishlist-label", "cart-label",
  "notifications-label", "category-label", "help-label", "account-label",
  "account-name", "account-state", "location-label", "location-state",
  "location-required", "wishlist-href", "cart-href", "notifications-href",
  "account-href", "location-href", "help-href", "cart-count",
  "wishlist-count", "notifications-count", "wishlist-dot",
  "notifications-dot", "account-dot", "disabled", "loading", "error",
  "error-dismissible", "theme", "motion", "locale", "numerals"];
const BOOLS = new Set(["location-required", "wishlist-dot",
  "notifications-dot", "account-dot", "disabled", "loading",
  "error-dismissible"]);
const COUNTS = new Set(["cart-count", "wishlist-count", "notifications-count"]);
const PANELS = ["category", "account", "notifications", "location"];
const VARIANTS = ["loud-bazaar", "premium-river", "neo-brutal",
  "rickshaw-art", "swiss-grid", "night-market", "deal-machine",
  "soft-clay"];
const camel = (a) => a.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
// Href allowlist: relative and http/https only; protocol-relative,
// other schemes and embedded whitespace/control characters rejected.
function hrefOk(v) {
  if (typeof v !== "string" || !v || /[\s\u0000-\u001f\u007f]/.test(v)) return null;
  if (v.startsWith("//")) return null;
  const m = /^([a-z][a-z0-9+.-]*):/i.exec(v);
  if (m && !/^https?$/i.test(m[1])) return null;
  return v;
}
// Count grammar: absent/invalid = unknown (null), never clamped to 0.
function countOf(v) {
  if (v === null || v === undefined) return null;
  if (typeof v === "number")
    return Number.isSafeInteger(v) && v >= 0 ? v : null;
  const s = bzFold(String(v).trim());
  return /^(0|[1-9][0-9]*)$/.test(s) && Number.isSafeInteger(+s) ? +s : null;
}
let SEQ = 0;
const CSS = `
:host{display:block;container-type:inline-size;container-name:bz-shell;color-scheme:light;
--_raised:var(--bz-surface-raised,light-dark(#FFFEFA,#2E2C28));
--_muted:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));
--_inset:var(--bz-surface-inset,light-dark(#EAE0C9,#0F0E0C));
--_text:var(--bz-text,light-dark(#1D2A23,#F7ECDE));
--_text-muted:var(--bz-text-muted,light-dark(#4C5A50,#CDBFAC));
--_border:var(--bz-border,light-dark(#D9CFB8,#4B463F));
--_border-strong:var(--bz-border-strong,light-dark(#776F5C,#958A7A));
--_primary:var(--bz-primary,light-dark(#09555B,#1DA3C2));
--_on-primary:var(--bz-on-primary,light-dark(#FFFFFF,#04262B));
--_primary-soft:var(--bz-primary-soft,light-dark(#DCEEE9,#1E3438));
--_primary-text:var(--bz-primary-text,light-dark(#06444A,#41CBEB));
--_warning-text:var(--bz-warning-text,light-dark(#7A4703,#FFBD54));
--_danger-text:var(--bz-danger-text,light-dark(#9C1F18,#FF8E80));
--_danger-tint:var(--bz-danger-tint,light-dark(#F9E3DE,#4E251E));
--_focus-ring:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));
--_focus-inner:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));
--_shadow:var(--bz-shadow-sticky-bottom,0 2px 8px rgb(23 32 28 / 0.08));
--_sp-1:var(--bz-space-1,0.125rem);--_sp-2:var(--bz-space-2,0.25rem);--_sp-3:var(--bz-space-3,0.375rem);
--_sp-4:var(--bz-space-4,0.5rem);--_sp-5:var(--bz-space-5,0.75rem);
--_sp-6:var(--bz-space-6,1rem);
--_r-xs:var(--bz-radius-xs,4px);--_r-md:var(--bz-radius-md,12px);
--_r-pill:var(--bz-radius-pill,999px);--_r-round:var(--bz-radius-round,50%);
--_ctl-min:var(--bz-control-h-min,max(44px, 2.75rem));
--_ctl-nav:var(--bz-control-h-nav,max(44px, 3.25rem));
--_shell:var(--bz-shell-max,75rem);
--_d1:var(--bz-duration-1,120ms);--_d3:var(--bz-duration-3,240ms);
--_ease:var(--bz-ease-standard,cubic-bezier(0.4, 0, 0.2, 1));--_period-spinner:var(--bz-period-spinner,900ms);--_ease-linear:var(--bz-ease-linear,linear);--_z-base:var(--bz-z-base,0);
--_z-pop:var(--bz-z-popover,200);--_z-bar:var(--bz-z-sticky,100);
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto);
--_v-white:#FFFFFF;--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;
--_v-ink:#111111;--_v-wine:#7C1D2E;--_v-teal-deep:#063F4A;
--_v-cream-text:#F6F0E2;--_v-marigold:#F0A202;--_v-gold-soft:#FFE9B8;
--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-yellow2:#FFC300;
--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;
--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;
--_v-night2:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;
--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange2:#FF7A18;
--_v-cream2:#FFF6EC;--_v-peach:#FFD9B8;--_v-clay-bg:#FDF1EC;
--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-mint:#E8F7EE;
--_v-rose:#FDE8EC;
color:var(--_text);font-family:var(--_font),"Noto Sans Bengali",
"Hind Siliguri","Noto Sans",Arial,sans-serif;text-size-adjust:100%}
@media(prefers-color-scheme:dark){:host{color-scheme:dark;
--_shadow:var(--bz-shadow-sticky-bottom,0 2px 12px rgb(0 0 0 / 0.50))}}
:host([theme="dark"]){color-scheme:dark}
:host([theme="light"]){color-scheme:light}
:host([mode="sticky"]),:host(:not([mode])){position:sticky;
inset-block-start:var(--_top,0);z-index:var(--_z-bar)}
*{box-sizing:border-box}[hidden]{display:none!important}
bdi{unicode-bidi:isolate}
.vh{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;
clip-path:inset(50%);white-space:nowrap}
.ic{flex:none;display:block}
.ic[data-flip]:dir(rtl){transform:scaleX(-1)}
header{--_gutter:var(--bz-gutter,16px);
--_hc:var(--bz-header-h-compact,61px);
background:var(--_raised);border-block-end:1px solid var(--_border);
box-shadow:var(--_shadow);font-size:0.875rem;line-height:1.45}
header:lang(bn){line-height:1.65}
header.is-disabled{background:var(--_muted)}
@container bz-shell (min-width:560px){header{--_gutter:var(--bz-gutter,20px)}}
@container bz-shell (min-width:768px){header{--_gutter:var(--bz-gutter,24px);
--_hc:var(--bz-header-h-compact,65px)}}
@container bz-shell (min-width:1024px){header{--_gutter:var(--bz-gutter,32px)}}
.col{inline-size:min(100%,var(--_shell));margin-inline:auto;
padding-inline:max(var(--_gutter),env(safe-area-inset-left),
env(safe-area-inset-right))}
.utility{display:none;background:var(--_muted);
border-block-end:1px solid var(--_border);color:var(--_text-muted);
font-size:0.8125rem}
@container bz-shell (min-width:1024px){
header:not(.kind-checkout) .utility.has-util{display:block}}
.utility .col{display:flex;align-items:center;gap:var(--_sp-6);
min-block-size:44px}
.utility ::slotted(a){display:inline-flex;align-items:center;
min-block-size:44px;color:var(--_text);font-weight:600;
text-decoration:none}
.main{display:flex;align-items:center;flex-wrap:wrap;
column-gap:var(--_sp-6);min-block-size:52px}
@container bz-shell (min-width:768px){.main{flex-wrap:nowrap;min-block-size:64px}}
@container bz-shell (min-width:1024px){.main{min-block-size:72px}
header.is-compact .main{min-block-size:64px}}
header.kind-checkout .main{flex-wrap:nowrap;min-block-size:64px}
.logo{display:inline-flex;align-items:center;min-block-size:var(--_ctl-min);
max-inline-size:120px;padding-inline:var(--_sp-4);border:0;
border-radius:var(--_r-md);background:none;color:var(--_text);
font:inherit;text-decoration:none;cursor:pointer;flex:none}
@container bz-shell (min-width:1024px){.logo{max-inline-size:160px}}
.brand{font-size:1.125rem;font-weight:700;letter-spacing:-.01em;
white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.brand:lang(bn){letter-spacing:0}
@container bz-shell (min-width:768px){.brand{font-size:1.25rem}}
.lg-full{display:inline-flex;align-items:center;min-inline-size:0}
.lg-compact{display:none;align-items:center;justify-content:center;
inline-size:44px;block-size:44px;overflow:hidden}
.lg-compact .brand{max-inline-size:72px}
::slotted([slot="logo"]){max-block-size:32px;max-inline-size:120px;
object-fit:contain;pointer-events:none}
@container bz-shell (min-width:1024px){
::slotted([slot="logo"]){max-inline-size:160px}}
::slotted([slot="logo-compact"]){max-block-size:28px;
max-inline-size:44px;object-fit:contain;pointer-events:none}
.home-vh{display:none}
@container bz-shell (max-width:767px){
header.loc-mobile.has-logo-slot .lg-full{inline-size:44px;
overflow:hidden}
header.loc-mobile .home-vh{display:block;position:absolute;
inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);
white-space:nowrap}
header.is-compact .lg-full{display:none}
header.is-compact .lg-compact{display:inline-flex}
header.is-compact .home-vh{display:block;position:absolute;
inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);
white-space:nowrap}}
.cat-tab{display:none}
@container bz-shell (min-width:768px) and (max-width:1023px){
header:not(.kind-checkout) .cat-tab{display:inline-flex}}
.cat-tab-wrap,.logo-wrap,.loc-trigger-wrap,.act-wrap,.cat-desk-wrap{
display:contents}
header.reduce *{animation:none!important;transition:none!important}
@container bz-shell (max-width:767px){.main{column-gap:var(--_sp-4)}}
.loc-wrap{display:none;flex:none;min-inline-size:0}
header.loc-on:not(.kind-checkout) .loc-wrap{display:flex}
@container bz-shell (max-width:767px){
header:not(.loc-mobile) .loc-wrap{display:none}
header.is-compact .loc-wrap{display:none}}
@container bz-shell (min-width:768px) and (max-width:1023px){
header:not(.loc-required) .loc-wrap{display:none}}
.loc-btn{display:inline-flex;align-items:center;gap:var(--_sp-4);
min-block-size:var(--_ctl-min);max-inline-size:96px;
padding-inline:var(--_sp-5);border:1px solid var(--_border-strong);
border-radius:var(--_r-pill);background:none;color:var(--_text);
font:inherit;text-decoration:none;cursor:pointer;min-inline-size:0}
.loc-prefix{display:none}
.loc-label{font-size:0.875rem;font-weight:600;white-space:nowrap;
overflow:hidden;text-overflow:ellipsis;min-inline-size:0}
.loc-chev{display:none;flex:none}
.loc-btn.has-panel .loc-chev{display:block}
.loc-warn{color:var(--_warning-text);flex:none;display:flex}
.spin{display:flex;animation:bz-spin var(--_period-spinner) var(--_ease-linear) infinite}
:host([data-bz-offscreen]) .spin{animation-play-state:paused}
@keyframes bz-spin{to{transform:rotate(360deg)}}
@container bz-shell (min-width:1024px){
.loc-btn{min-block-size:var(--_ctl-nav);max-inline-size:144px;
padding-inline:var(--_sp-4);border-color:transparent;
border-radius:var(--_r-md)}
.loc-lines{display:flex;flex-direction:column;align-items:flex-start;
min-inline-size:0}
.loc-prefix{display:block;font-size:0.75rem;color:var(--_text-muted);
white-space:nowrap}
.loc-prefix:lang(bn){font-size:0.8125rem}}
.search{flex:1 1 100%;order:10;block-size:56px;display:flex;
align-items:center;padding-block:var(--_sp-2);min-inline-size:0}
.search ::slotted(*){flex:1 1 auto;min-inline-size:0}
@container bz-shell (min-width:768px){
.search{flex:1 1 auto;order:0;block-size:auto;padding-block:0;
min-inline-size:240px}}
@container bz-shell (max-width:767px){
header.is-compact .main{flex-wrap:nowrap;min-block-size:60px;
column-gap:var(--_sp-4)}
header.is-compact .search{flex:1 1 auto;order:0;block-size:60px;
padding-block:var(--_sp-3)}}
header.kind-checkout .search{display:none}
.step{display:none;flex:1 1 auto;min-inline-size:0;overflow:hidden;
text-overflow:ellipsis;white-space:nowrap;text-align:center}
header.kind-checkout .step{display:block}
nav.actions{margin-inline-start:auto;flex:none}
@container bz-shell (min-width:768px){nav.actions{margin-inline-start:0}}
nav.actions ul{display:flex;gap:var(--_sp-2);list-style:none;
margin:0;padding:0}
nav.actions li{display:flex}
header.kind-checkout nav.actions{display:none}
@container bz-shell (max-width:767px){
.li-wishlist,.li-account{display:none}
header.is-compact .li-notifications{display:none}}
@container bz-shell (min-width:768px) and (max-width:1023px){
header.loc-required .li-notifications{display:none}}
.act{display:inline-flex;flex-direction:column;align-items:center;
justify-content:center;gap:var(--_sp-1);position:relative;
min-block-size:var(--_ctl-nav);min-inline-size:52px;
padding-inline:var(--_sp-4);border:0;border-radius:var(--_r-md);
background:none;color:var(--_text);font:inherit;text-decoration:none;
cursor:pointer;transition:background-color var(--_d1) var(--_ease)}
@container bz-shell (min-width:768px){.act{min-inline-size:56px}}
@container bz-shell (max-width:767px){
header.is-compact .act{min-inline-size:44px;min-block-size:44px}}
.act[aria-expanded="true"]{background:var(--_primary-soft);
color:var(--_primary-text)}
.act[aria-current="page"]{color:var(--_primary-text)}
.act[aria-current="page"]::after{content:"";position:absolute;
inset-inline:var(--_sp-4);inset-block-end:0;block-size:2px;
background:var(--_primary)}
.act[aria-current="page"] .alab{font-weight:700}
.act[aria-disabled="true"]{color:var(--_text-muted);cursor:default}
.iw{position:relative;inline-size:24px;block-size:24px;display:grid;
place-items:center;flex:none}
.alab{font-size:0.6875rem;font-weight:600;line-height:1.3;max-inline-size:72px;
white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.alab:lang(bn){font-size:0.75rem;line-height:1.45}
@container bz-shell (max-width:767px){
.act .alab{position:absolute;inline-size:1px;block-size:1px;
overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.act-help .alab{position:static;inline-size:auto;block-size:auto;
clip-path:none}}
.bdg{position:absolute;inset-block-start:calc(-1 * var(--_sp-3));inset-inline-end:calc(-1 * var(--_sp-4));
z-index:calc(var(--_z-base) + 1);min-inline-size:20px;block-size:20px;padding:0 var(--_sp-2);
display:inline-flex;align-items:center;justify-content:center;
border-radius:var(--_r-pill);background:var(--_primary);
color:var(--_on-primary);box-shadow:0 0 0 2px var(--_raised);
font-size:0.6875rem;font-weight:700;line-height:1;
font-variant-numeric:tabular-nums;pointer-events:none}
.bdg.dot{inset-block-start:calc(-1 * var(--_sp-1));inset-inline-end:calc(-1 * var(--_sp-1));
min-inline-size:10px;inline-size:10px;block-size:10px;padding:0;
border-radius:var(--_r-round)}
.bdg.pop{animation:bz-pop var(--_d3) var(--_ease)}
@keyframes bz-pop{40%{transform:scale(1.2)}}
.act-err{position:absolute;inset-block-start:var(--_sp-1);
inset-inline-end:var(--_sp-1);color:var(--_danger-text);display:flex}
.help-wrap{display:none;flex:none}
header.kind-checkout .help-wrap.has-help{display:flex}
.catrow{display:contents}
.catrow>*:not(.panel){display:none}
@container bz-shell (min-width:1024px){
header.cat-row-on:not(.kind-checkout):not(.is-compact) .catrow{
display:flex;align-items:center;gap:var(--_sp-2);
min-block-size:48px;padding-block:var(--_sp-1)}
header.cat-row-on:not(.kind-checkout):not(.is-compact)
.catrow>*:not(.panel){display:flex}}
.cat-trig{display:inline-flex;align-items:center;gap:var(--_sp-4);
min-block-size:44px;padding-inline:var(--_sp-6);border:0;
border-radius:var(--_r-md);background:var(--_primary-soft);
color:var(--_primary-text);font:inherit;font-size:0.875rem;
font-weight:600;cursor:pointer;flex:none;
transition:background-color var(--_d1) var(--_ease)}
.cat-trig .chev{transition:transform var(--_d1) var(--_ease)}
.cat-trig[aria-expanded="true"]{background:var(--_primary);
color:var(--_on-primary)}
.cat-trig[aria-expanded="true"] .chev{transform:rotate(180deg)}
.cat-tab{min-inline-size:52px;min-block-size:var(--_ctl-nav);
justify-content:center;padding-inline:var(--_sp-4)}
.cat-links{flex:1 1 auto;min-inline-size:0;overflow-x:auto;
scroll-padding-inline:var(--_sp-6);scrollbar-width:none;
display:flex;align-items:center;gap:var(--_sp-2)}
.cat-links ::slotted(a){display:inline-flex;align-items:center;
min-block-size:44px;padding-inline:var(--_sp-5);border-radius:var(--_r-md);
color:var(--_text);font-size:0.875rem;font-weight:600;
text-decoration:none;white-space:nowrap;flex:none;position:relative}
.cat-links ::slotted(a[aria-current="page"]){font-weight:700;
color:var(--_primary-text);box-shadow:inset 0 -2px 0 var(--_primary)}
.error-row{display:flex;align-items:center;gap:var(--_sp-4);
min-block-size:44px;background:var(--_danger-tint);
border-block-start:1px solid var(--_border);font-size:0.8125rem}
.error-row .col{display:flex;align-items:center;gap:var(--_sp-4);
min-block-size:44px}
.error-ic{color:var(--_danger-text);flex:none;display:flex}
.error-text{flex:1 1 auto;font-weight:600}
.error-x{display:inline-flex;align-items:center;justify-content:center;
inline-size:44px;block-size:44px;border:0;border-radius:var(--_r-md);
background:none;color:var(--_text);cursor:pointer;flex:none}
.panel{position:absolute;z-index:var(--_z-pop);
inset-block-start:calc(100% + var(--_sp-2));
max-block-size:calc(100dvh - var(--_hc) - var(--_sp-6));
overflow:auto;overscroll-behavior:contain}
.panel-account{inline-size:min(320px,calc(100% - 2*var(--_gutter)));
inset-inline-end:max(var(--_gutter),
calc((100% - var(--_shell))/2 + var(--_gutter)))}
.panel-notifications{inline-size:min(380px,calc(100% - 2*var(--_gutter)));
inset-inline-end:max(var(--_gutter),
calc((100% - var(--_shell))/2 + var(--_gutter)))}
.panel-location{inline-size:min(420px,calc(100% - 2*var(--_gutter)));
inset-inline-start:max(var(--_gutter),
calc((100% - var(--_shell))/2 + var(--_gutter)))}
.panel-category{inset-block-start:100%;
inset-inline:max(var(--_gutter),
calc((100% - var(--_shell))/2 + var(--_gutter)))}
@container bz-shell (max-width:767px){
.panel-notifications,.panel-location{inline-size:auto;
inset-inline:var(--_gutter)}}
.skel{display:block;background:var(--_muted);border-radius:var(--_r-xs)}
.skel-ic{inline-size:24px;block-size:24px}
.skel-lab{inline-size:40px;block-size:11px}
.skel-logo{inline-size:96px;block-size:20px}
@media(hover:hover) and (pointer:fine){
.logo:hover,.act:hover:not([aria-expanded="true"]),
.loc-btn:hover,.error-x:hover{background:var(--_muted)}
.cat-trig:hover .cat-lab{text-decoration:underline;
text-decoration-thickness:2px;text-underline-offset:3px}
.cat-links ::slotted(a:hover),.utility ::slotted(a:hover){
background:var(--_muted)}
.act[aria-disabled="true"]:hover{background:none}}
.logo:active,.act:active,.loc-btn:active{background:var(--_inset)}
:focus-visible{outline:none;
box-shadow:0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring)}
.cat-trig:focus-visible,.error-x:focus-visible,
.cat-links ::slotted(a:focus-visible),
.utility ::slotted(a:focus-visible){box-shadow:
inset 0 0 0 2px var(--_focus-inner),inset 0 0 0 5px var(--_focus-ring)}
@container bz-shell (max-width:767px){
.logo:focus-visible,.act:focus-visible,.loc-btn:focus-visible{
box-shadow:inset 0 0 0 2px var(--_focus-inner),
inset 0 0 0 5px var(--_focus-ring)}}
/* Design variants (R-30): eight identities, default unchanged.
   Search, category links and utility content stay host-slotted;
   variant rules frame those slots and restyle header chrome. */
header[data-variant]:not([data-variant="default"]){
transition:background-color var(--_d1) var(--_ease),
color var(--_d1) var(--_ease),border-color var(--_d1) var(--_ease)}
header[data-variant]:not([data-variant="default"]) .search{
padding-inline:var(--_sp-4);border:2px solid transparent}
header[data-variant]:not([data-variant="default"]) .act{
border-radius:var(--_r-round)}
header[data-variant]:not([data-variant="default"]) .cat-trig{
background:transparent;color:inherit}
header[data-variant]:not([data-variant="default"])
.cat-links ::slotted(a){color:inherit}
header[data-variant]:not([data-variant="default"])
.utility ::slotted(a){color:inherit}
header[data-variant]:not([data-variant="default"]).is-disabled{
background:var(--_muted);color:var(--_text-muted)}
@media(hover:hover) and (pointer:fine){
header[data-variant]:not([data-variant="default"]) .act:hover,
header[data-variant]:not([data-variant="default"]) .logo:hover,
header[data-variant]:not([data-variant="default"]) .loc-btn:hover,
header[data-variant]:not([data-variant="default"])
.cat-links ::slotted(a:hover),
header[data-variant]:not([data-variant="default"])
.utility ::slotted(a:hover){
background:color-mix(in srgb,currentColor 12%,transparent)}}
header[data-variant="loud-bazaar"]{background:var(--_v-cream);
color:var(--_text);border-block-end:2px solid var(--_primary)}
header[data-variant="loud-bazaar"] .logo{background:var(--_primary);
color:var(--_v-white);border-radius:var(--_r-md)}
header[data-variant="loud-bazaar"] .search{background:var(--_v-white);
border-color:var(--_primary);border-radius:var(--_r-pill)}
header[data-variant="loud-bazaar"] .act{background:var(--_primary-soft)}
header[data-variant="loud-bazaar"] .bdg{background:var(--_v-marigold);
color:var(--_v-ink);box-shadow:0 0 0 2px var(--_v-cream)}
header[data-variant="loud-bazaar"] .loc-btn{color:var(--_primary-text);
border-color:transparent}
header[data-variant="loud-bazaar"] .catrow{background:var(--_v-wine);
color:var(--_v-gold-soft);border-radius:var(--_r-md)}
header[data-variant="premium-river"]{background:var(--_v-teal-deep);
color:var(--_v-cream-text);border-block-end:1px solid var(--_v-marigold);
border-radius:var(--_r-md)}
header[data-variant="premium-river"] .brand{font-family:serif;
font-weight:400;font-size:1.5rem;letter-spacing:.01em}
header[data-variant="premium-river"] .search{
background:color-mix(in srgb,var(--_v-white) 8%,transparent);
border:1px solid color-mix(in srgb,var(--_v-marigold) 55%,transparent);
border-radius:var(--_r-md)}
header[data-variant="premium-river"] .act{background:transparent;
border:1px solid color-mix(in srgb,var(--_v-white) 35%,transparent)}
header[data-variant="premium-river"] .bdg{background:var(--_v-marigold);
color:var(--_v-ink);box-shadow:0 0 0 2px var(--_v-teal-deep)}
header[data-variant="premium-river"] .loc-btn{color:var(--_v-marigold);
border-color:transparent}
header[data-variant="premium-river"] .loc-prefix{color:var(--_v-gold-soft)}
header[data-variant="premium-river"] .catrow{
border-block-start:1px solid
color-mix(in srgb,var(--_v-marigold) 35%,transparent);
letter-spacing:.14em;text-transform:uppercase;font-size:0.75rem}
header[data-variant="neo-brutal"]{background:var(--_v-yellow);
color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;
box-shadow:8px 8px 0 var(--_v-ink)}
header[data-variant="neo-brutal"] .brand{text-transform:uppercase;
font-weight:900}
header[data-variant="neo-brutal"] .search{background:var(--_v-white);
border:3px solid var(--_v-ink);border-radius:0;
box-shadow:4px 4px 0 var(--_v-ink)}
header[data-variant="neo-brutal"] .act{background:var(--_v-white);
border:3px solid var(--_v-ink);border-radius:0;
box-shadow:4px 4px 0 var(--_v-ink)}
header[data-variant="neo-brutal"] .bdg{background:var(--_v-pink);
color:var(--_v-white);border:2px solid var(--_v-ink);box-shadow:none}
header[data-variant="neo-brutal"] .loc-btn{border:3px solid var(--_v-ink);
border-radius:0;background:var(--_v-yellow2)}
header[data-variant="neo-brutal"] .catrow{background:var(--_v-ink);
color:var(--_v-yellow);text-transform:uppercase}
header[data-variant="rickshaw-art"]{background:var(--_v-paper);
color:var(--_text);border-block-end:2px solid var(--_v-green)}
header[data-variant="rickshaw-art"]::before{content:"";display:block;
block-size:14px;background:repeating-linear-gradient(90deg,
var(--_v-green) 0 26px,var(--_v-marigold) 26px 52px,
var(--_v-red) 52px 78px,var(--_primary) 78px 104px)}
header[data-variant="rickshaw-art"] .search{background:var(--_v-white);
border-color:var(--_v-green);border-radius:var(--_r-pill)}
header[data-variant="rickshaw-art"] .act{background:var(--_v-mint)}
header[data-variant="rickshaw-art"] .bdg{background:var(--_v-red);
color:var(--_v-white);box-shadow:0 0 0 2px var(--_v-paper)}
header[data-variant="rickshaw-art"] .loc-btn{color:var(--_v-red);
border-color:transparent}
header[data-variant="rickshaw-art"] .catrow{background:var(--_v-green);
color:var(--_v-white);border-radius:var(--_r-md)}
header[data-variant="rickshaw-art"] .cat-trig{color:var(--_v-white)}
header[data-variant="rickshaw-art"] .cat-trig[aria-expanded="true"]{
background:var(--_v-green-dark);color:var(--_v-white)}
header[data-variant="swiss-grid"]{background:var(--_v-white);
color:var(--_v-ink);border-block-end:1px solid var(--_v-grey);
border-radius:0;box-shadow:none}
header[data-variant="swiss-grid"] .main{
border-block-end:4px solid var(--_v-ink)}
header[data-variant="swiss-grid"] .brand{font-size:1.5rem;font-weight:900;
letter-spacing:-.03em}
header[data-variant="swiss-grid"] .search{background:var(--_v-grey);
border-radius:0}
header[data-variant="swiss-grid"] .act{background:var(--_v-grey);
border-radius:0}
header[data-variant="swiss-grid"] .bdg{background:var(--_v-swiss);
color:var(--_v-white);box-shadow:0 0 0 2px var(--_v-white)}
header[data-variant="swiss-grid"] .loc-btn{border-color:transparent;
border-radius:0}
header[data-variant="swiss-grid"] .catrow{letter-spacing:.16em;
text-transform:uppercase;font-size:0.75rem}
header[data-variant="night-market"]{background:var(--_v-night);
color:var(--_v-cream-text);border:1px solid var(--_v-violet);
border-radius:24px;box-shadow:0 18px 40px
color-mix(in srgb,var(--_v-violet) 35%,transparent)}
header[data-variant="night-market"] .brand{
background:linear-gradient(90deg,var(--_primary-text),
var(--_v-lilac),var(--_v-magenta));
-webkit-background-clip:text;background-clip:text;color:transparent}
header[data-variant="night-market"] .search{background:var(--_v-night2);
border:1px solid color-mix(in srgb,var(--_v-white) 22%,transparent);
border-radius:var(--_r-pill)}
header[data-variant="night-market"] .act{background:var(--_v-night2);
border-radius:var(--_r-md)}
header[data-variant="night-market"] .bdg{background:var(--_v-magenta);
color:var(--_v-white);box-shadow:0 0 0 2px var(--_v-night)}
header[data-variant="night-market"] .loc-btn{color:var(--_primary-text);
border-color:transparent}
header[data-variant="night-market"] .loc-prefix{color:var(--_v-lilac)}
header[data-variant="night-market"] .catrow{color:var(--_v-lilac);
border-block-start:1px solid
color-mix(in srgb,var(--_v-white) 16%,transparent)}
header[data-variant="deal-machine"]{background:var(--_v-white);
color:var(--_text);border-block-end:2px solid var(--_v-orange);
border-radius:var(--_r-md)}
header[data-variant="deal-machine"] .utility.has-util{display:block;
background:linear-gradient(90deg,var(--_v-orange),var(--_v-orange2));
color:var(--_v-white);border-block-end:0;font-weight:700;
letter-spacing:.04em}
header[data-variant="deal-machine"] .brand{color:var(--_v-orange);
font-weight:900}
header[data-variant="deal-machine"] .search{background:var(--_v-white);
border-color:var(--_v-orange);border-radius:var(--_r-md)}
header[data-variant="deal-machine"] .act{background:var(--_v-peach);
border-radius:var(--_r-md)}
header[data-variant="deal-machine"] .bdg{background:var(--_v-orange);
color:var(--_v-white);box-shadow:0 0 0 2px var(--_v-white)}
header[data-variant="deal-machine"] .loc-btn{color:var(--_v-orange);
border-color:transparent}
header[data-variant="deal-machine"] .catrow{background:var(--_v-cream2);
border-radius:var(--_r-md)}
header[data-variant="soft-clay"]{background:var(--_v-clay-bg);
color:var(--_v-clay-ink);border-block-end:0;border-radius:32px;
box-shadow:0 14px 30px
color-mix(in srgb,var(--_v-clay) 18%,transparent)}
header[data-variant="soft-clay"] .search{background:var(--_v-white);
border-radius:var(--_r-pill);
box-shadow:inset 0 2px 8px
color-mix(in srgb,var(--_v-clay) 16%,transparent)}
header[data-variant="soft-clay"] .act{background:var(--_v-white);
box-shadow:0 8px 18px
color-mix(in srgb,var(--_v-clay) 20%,transparent)}
header[data-variant="soft-clay"] .bdg{background:var(--_v-clay);
color:var(--_v-white);box-shadow:0 0 0 2px var(--_v-clay-bg)}
header[data-variant="soft-clay"] .loc-btn{color:var(--_v-clay);
border-color:transparent}
header[data-variant="soft-clay"] .catrow{background:var(--_v-rose);
border-radius:var(--_r-pill)}
@media(prefers-reduced-motion:reduce){
*{animation:none!important;transition:none!important}}
:host([motion="reduce"]) *{animation:none!important;
transition:none!important}
@media(forced-colors:active){
header{background:Canvas;color:CanvasText;
border-block-end:1px solid ButtonBorder;box-shadow:none}
.utility{background:Canvas;border-block-end:1px solid ButtonBorder;
color:CanvasText}
.utility ::slotted(a){color:LinkText;text-decoration:underline}
.logo,.act,.loc-btn,.error-x{color:ButtonText;background:Canvas}
.cat-trig{background:Canvas;color:ButtonText;
border:1px solid ButtonBorder}
.act[aria-expanded="true"],.cat-trig[aria-expanded="true"]{
background:Highlight;color:HighlightText}
.act[aria-current="page"]{color:ButtonText}
.act[aria-current="page"]::after{background:Highlight}
.bdg{background:Highlight;color:HighlightText;
border:1px solid Highlight;box-shadow:none}
.bdg.dot{background:CanvasText;border:2px solid Canvas}
.loc-btn{border:1px solid ButtonBorder}
.error-row{background:Canvas;border-block-start:1px solid ButtonBorder;
color:CanvasText}
.error-ic,.loc-warn,.act-err{color:CanvasText}
.skel{background:Canvas;outline:1px solid ButtonBorder}
.act[aria-disabled="true"]{color:GrayText}
:focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}
::slotted(a:focus-visible){outline:3px solid Highlight;outline-offset:2px}
.cat-trig:focus-visible,.error-x:focus-visible{
outline:3px solid Highlight;outline-offset:-3px;box-shadow:none}}

@media(forced-colors:active){
header[data-variant]{background:Canvas;color:CanvasText;box-shadow:none;
border:1px solid ButtonBorder}
header[data-variant] .brand{background:none;color:CanvasText;
-webkit-text-fill-color:CanvasText}
header[data-variant] .catrow,header[data-variant] .utility{
background:Canvas;color:CanvasText}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
.loc-prefix,.loc-label{overflow:hidden;text-overflow:ellipsis;min-inline-size:0;max-inline-size:100%}
::slotted(a){overflow:hidden;text-overflow:ellipsis;min-inline-size:0}
`;
const ACTIONS = [
  { id: "wishlist", icon: "heart", label: "wishlist-label",
    href: "wishlist-href", count: "wishlist-count", dot: "wishlist-dot" },
  { id: "notifications", icon: "bell", label: "notifications-label",
    href: "notifications-href", count: "notifications-count",
    dot: "notifications-dot", panel: "notifications" },
  { id: "account", icon: "user", href: "account-href",
    dot: "account-dot", panel: "account" },
  { id: "cart", icon: "cart", label: "cart-label", href: "cart-href",
    count: "cart-count" },
];
class BzMarketHeader extends HTMLElement {
  static observedAttributes = ATTRS;
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._id = "bz-hdr-" + (++SEQ);
    this._over = new Map();
    this._strings = null;
    this._open = "none";
    this._openReason = null;
    this._requested = null;
    this._compact = false;
    this._pendingCompact = null;
    this._w = 0;
    this._rendered = false;
    this._prevCount = {};
    this._sig = {};
    this._focusRegion = null;
    this._hoverTimer = null;
    this._explicitPanel = false;
    const li = (a) => a.panel
      ? `<li class="li-${a.id}"><span class="act-wrap" data-wrap="${a.id}"></span>`
        + (a.panel === "notifications"
          ? `<div class="panel panel-notifications" id="${this._id}-notifications" hidden><slot name="notifications-panel"></slot></div>`
          : `<div class="panel panel-account" id="${this._id}-account" hidden><slot name="account-panel"></slot></div>`)
        + `</li>`
      : `<li class="li-${a.id}"><span class="act-wrap" data-wrap="${a.id}"></span></li>`;
    this.shadowRoot.innerHTML = `<style>${CSS}</style>
<header part="bar">
  <div class="utility"><div class="col"><slot name="utility"></slot></div></div>
  <div class="main col">
    <span class="cat-tab-wrap"></span>
    <span class="logo-wrap"></span>
    <span class="logo-park" hidden><slot name="logo"></slot><slot
      name="logo-compact"></slot></span>
    <div class="loc-wrap"><span class="loc-trigger-wrap"></span>
      <div class="panel panel-location" id="${this._id}-location" hidden>
      <slot name="location-panel"></slot></div></div>
    <div class="search"><slot name="search"></slot></div>
    <div class="step"><slot name="step"></slot></div>
    <nav class="actions"><ul>${ACTIONS.map(li).join("")}</ul></nav>
    <div class="help-wrap"></div>
  </div>
  <nav class="catrow col"><span class="cat-desk-wrap"></span>
    <div class="panel panel-category" id="${this._id}-category" hidden>
    <slot name="category-panel"></slot></div>
    <div class="cat-links"><slot name="category-links"></slot></div>
  </nav>
  <div class="error-row" hidden><div class="col">
    <span class="error-ic">${icon("error-cross", 16)}</span>
    <span class="error-text"></span>
    <button class="error-x" type="button" data-kind="error-dismiss"
      aria-label="Dismiss error" hidden>${icon("close", 20)}</button>
  </div></div>
</header>`;
    const q = (s) => this.shadowRoot.querySelector(s);
    this._r = {
      hdr: q("header"), utility: q(".utility"), main: q(".main"),
      catTabWrap: q(".cat-tab-wrap"), logoWrap: q(".logo-wrap"),
      locWrap: q(".loc-wrap"), locTrigWrap: q(".loc-trigger-wrap"),
      search: q(".search"), nav: q("nav.actions"), catrow: q(".catrow"),
      catDeskWrap: q(".cat-desk-wrap"), catLinks: q(".cat-links"),
      helpWrap: q(".help-wrap"), errRow: q(".error-row"),
      errText: q(".error-text"), errX: q(".error-x"),
      slots: {}, panels: {}, wraps: {}, lis: {},
    };
    for (const s of this.shadowRoot.querySelectorAll("slot"))
      this._r.slots[s.name] = s;
    for (const p of PANELS)
      this._r.panels[p] = q(".panel-" + p);
    for (const a of ACTIONS) {
      this._r.wraps[a.id] = q(`[data-wrap="${a.id}"]`);
      this._r.lis[a.id] = q(".li-" + a.id);
    }
    this._onClick = (e) => this._click(e);
    this._onPointerDown = (e) => this._outside(e);
    this._onFocusIn = (e) => this._focusIn(e);
    this._onKey = (e) => this._key(e);
    this._onScroll = () => this._evalCompact("scroll");
    this._onSlot = () => { if (!this._movingSlot) this._update(); };
    this._onSearchOpen = (e) => {
      if (e.detail && e.detail.open === true && this._open !== "none")
        this._requestPanel("none", "search");
    };
    this.shadowRoot.addEventListener("click", this._onClick);
    for (const s of Object.values(this._r.slots))
      s.addEventListener("slotchange", this._onSlot);
    for (const p of PANELS) {
      const w = this._r.panels[p];
      w.addEventListener("pointerenter", () => this._hover(p, true));
      w.addEventListener("pointerleave", () => this._hover(p, false));
      w.addEventListener("click", (e) => {
        const path = e.composedPath();
        if (this._open === p && path.some((n) => n.tagName === "A"))
          this._requestPanel("none", "link");
      });
    }
    this.addEventListener("bz-search-open-change", this._onSearchOpen);
  }
  // ---- attribute / property plumbing -------------------------------
  _a(name) {
    return this._over.has(name) ? this._over.get(name)
      : this.getAttribute(name);
  }
  _str(name) {
    const v = this._a(name);
    return typeof v === "string" && v.trim() ? v : null;
  }
  _bool(name) {
    return this._over.has(name) ? !!this._over.get(name)
      : this.hasAttribute(name);
  }
  get strings() { return this._strings; }
  set strings(v) {
    this._strings = v && typeof v === "object" ? v : null;
    this._update();
  }
  get compact() { return this._compact; }
  _locale() {
    const o = this._over.get("locale");
    if (typeof o === "string") {
      const p = o.trim().toLowerCase().split(/[-_]/)[0];
      if (p === "bn" || p === "en") return p;
    }
    return bzLocale(this);
  }
  _t(key, vars = {}) {
    const locale = this._locale();
    const host = this._strings?.[key];
    const ph = (s) => (String(s).match(/\{\w+\}/g) || []).sort().join(",");
    let text, lang;
    if (typeof host === "string" && host.trim()
      && ph(host) === ph(STRINGS.en[key])) { text = host; lang = locale; }
    else if (locale === "bn" && BN_REVIEWED) {
      text = STRINGS.bn[key]; lang = "bn";
    } else { text = STRINGS.en[key]; lang = "en"; }
    text = text.replace(/\{(\w+)\}/g,
      (m, k) => vars[k] === undefined ? m : String(vars[k]));
    return [text, lang];
  }
  _num(n) {
    const sys = this._over.has("numerals")
      ? (this._over.get("numerals") === "beng" ? "beng" : "latn")
      : bzSys(this, "M", this._locale());
    return bzCount(n, sys);
  }
  _kind() { return this._a("kind") === "checkout" ? "checkout" : "default"; }
  _variant() {
    const v = this._a("variant");
    return VARIANTS.includes(v) ? v : null;
  }
  _mode() {
    const m = this._a("mode");
    return m === "contained" ? "contained"
      : m === null || m === "sticky" ? "sticky" : "contained";
  }
  _value() {
    const v = this._a("value");
    return ["home", "wishlist", "notifications", "account", "cart"]
      .includes(v) ? v : "none";
  }
  _controlled() { return this.hasAttribute("open-panel"); }
  _assigned(name) {
    const s = this._r.slots[name];
    return s ? s.assignedElements().length > 0 : false;
  }
  _assignedEl(name) {
    return this._r.slots[name]?.assignedElements()[0] || null;
  }
  static {
    const PROPS = { kind: "kind", variant: "variant", mode: "mode", compactState: "compact-state",
      value: "value", openPanel: "open-panel", brandName: "brand-name",
      homeHref: "home-href", wishlistLabel: "wishlist-label",
      cartLabel: "cart-label", notificationsLabel: "notifications-label",
      categoryLabel: "category-label", helpLabel: "help-label",
      accountLabel: "account-label", accountName: "account-name",
      accountState: "account-state", locationLabel: "location-label",
      locationState: "location-state", locationRequired: "location-required",
      wishlistHref: "wishlist-href", cartHref: "cart-href",
      notificationsHref: "notifications-href", accountHref: "account-href",
      locationHref: "location-href", helpHref: "help-href",
      cartCount: "cart-count", wishlistCount: "wishlist-count",
      notificationsCount: "notifications-count", wishlistDot: "wishlist-dot",
      notificationsDot: "notifications-dot", accountDot: "account-dot",
      disabled: "disabled", loading: "loading", error: "error",
      errorDismissible: "error-dismissible", theme: "theme", motion: "motion",
      locale: "locale", numerals: "numerals" };
    for (const [prop, attr] of Object.entries(PROPS)) {
      const reflect = ["value", "open-panel", "compact-state"].includes(attr);
      Object.defineProperty(BzMarketHeader.prototype, prop, {
        configurable: true, enumerable: true,
        get() {
          if (BOOLS.has(attr)) return this._bool(attr);
          if (COUNTS.has(attr)) return countOf(this._a(attr));
          const v = this._a(attr);
          return v === undefined ? null : v;
        },
        set(v) {
          if (reflect) {
            if (v === null || v === undefined) this.removeAttribute(attr);
            else this.setAttribute(attr, String(v));
            return;
          }
          this._over.set(attr,
            BOOLS.has(attr) ? !!v : v === undefined ? null : v);
          this._attrSideEffects(attr);
          this._update();
        },
      });
    }
  }
  _watchOffscreen() {
    if (this._io || typeof IntersectionObserver === "undefined") return;
    this._io = new IntersectionObserver(([e]) =>
      this.toggleAttribute("data-bz-offscreen", !e.isIntersecting));
    this._io.observe(this);
  }
  connectedCallback() {
    this._watchOffscreen();
    for (const name of [...ATTRS.map(camel), "strings"]) {
      if (Object.hasOwn(this, name)) {
        const v = this[name]; delete this[name]; this[name] = v;
      }
    }
    document.addEventListener("pointerdown", this._onPointerDown, true);
    document.addEventListener("focusin", this._onFocusIn, true);
    document.addEventListener("keydown", this._onKey, true);
    addEventListener("scroll", this._onScroll, { passive: true });
    this._ro = new ResizeObserver(() => {
      const w = this.getBoundingClientRect().width;
      if (Math.abs(w - this._w) > 0.5) {
        this._w = w; this._update(); this._evalCompact("host");
      }
    });
    this._ro.observe(this);
    this._w = this.getBoundingClientRect().width;
    if (!this.hasAttribute("data-state"))
      this.setAttribute("data-state", this._compact ? "compact" : "expanded");
    this._update();
    this._evalCompact("host");
    this._rendered = true;
  }
  disconnectedCallback() {
    this._io?.disconnect(); this._io = null;
    document.removeEventListener("pointerdown", this._onPointerDown, true);
    document.removeEventListener("focusin", this._onFocusIn, true);
    document.removeEventListener("keydown", this._onKey, true);
    removeEventListener("scroll", this._onScroll);
    this._ro?.disconnect();
    clearTimeout(this._hoverTimer);
  }
  attributeChangedCallback(name, oldV, newV) {
    if (oldV === newV) return;
    this._over.delete(name);
    this._attrSideEffects(name);
    if (this.isConnected) this._update();
  }
  _attrSideEffects(name) {
    if (name === "open-panel") {
      const v = this.getAttribute("open-panel");
      const next = PANELS.includes(v) ? v : "none";
      if (next !== this._open) {
        const prev = this._open;
        this._applyPanel(next, "host");
        if (this._requested !== next && this._rendered) {
          this.dispatchEvent(new CustomEvent("bz-header-panel-change", {
            bubbles: true, composed: true, cancelable: true,
            detail: { panel: next, previousPanel: prev, reason: "host" },
          }));
        }
      }
      this._requested = null;
    }
    if (name === "compact-state" && this.isConnected)
      this._evalCompact("host");
    if ((name === "disabled" || name === "loading" || name === "kind")
      && this._open !== "none"
      && (this._bool("disabled") || this._bool("loading")
        || this._kind() === "checkout")) {
      const trig = this._triggerFor(this._open);
      const hadFocus = this._r.panels[this._open]
        .contains(this.shadowRoot.activeElement)
        || document.activeElement === this;
      this._applyPanel("none", "host");
      if (hadFocus) trig?.focus();
    }
  }
  // ---- panel state --------------------------------------------------
  _triggerFor(panel) {
    return this.shadowRoot.querySelector(
      `[data-panel-trigger="${panel}"]`);
  }
  _requestPanel(next, reason) {
    if (next === this._open) return false;
    const prev = this._open;
    const ev = new CustomEvent("bz-header-panel-change", {
      bubbles: true, composed: true, cancelable: true,
      detail: { panel: next, previousPanel: prev, reason },
    });
    // Record the request before dispatch: a correct controlled host
    // writes open-panel back synchronously inside its handler, and
    // that write must be recognised as this request being honoured,
    // not re-emitted as a second host panel-change.
    if (this._controlled()) this._requested = next;
    if (!this.dispatchEvent(ev)) { this._requested = null; return false; }
    if (this._controlled()) return true;
    this._applyPanel(next, reason);
    return true;
  }
  _applyPanel(next, reason) {
    this._open = next;
    this._openReason = reason;
    if (reason !== "hover") this._explicitPanel = next !== "none";
    if (next !== "none") {
      const search = this._assignedEl("search");
      if (search && "open" in search) search.open = false;
    }
    this._update();
    if (next === "none") this._evalCompact("scroll");
  }
  _hover(panel, entered) {
    if (panel !== "category") return;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (this._bool("disabled") || this._bool("loading")) return;
    clearTimeout(this._hoverTimer);
    if (entered) {
      if (this._open === "category") return;
      if (this._open !== "none" && this._explicitPanel) return;
      this._hoverTimer = setTimeout(
        () => this._requestPanel("category", "hover"), 180);
    } else if (this._open === "category"
      && this._openReason === "hover") {
      this._hoverTimer = setTimeout(
        () => this._requestPanel("none", "hover"), 240);
    }
  }
  // ---- interaction --------------------------------------------------
  _click(e) {
    const el = e.composedPath().find(
      (n) => n instanceof Element && n.dataset?.kind);
    if (!el || !this.shadowRoot.contains(el)) return;
    const kind = el.dataset.kind;
    if (this._bool("disabled") || this._bool("loading")) {
      e.preventDefault(); return;
    }
    if (kind === "error-dismiss") {
      this.dispatchEvent(new CustomEvent("bz-header-error-dismiss", {
        bubbles: true, composed: true, cancelable: true, detail: {},
      }));
      return;
    }
    if (el.getAttribute("aria-disabled") === "true") {
      e.preventDefault(); return;
    }
    if (kind === "category") {
      clearTimeout(this._hoverTimer);
      this._requestPanel(
        this._open === "category" ? "none" : "category", "trigger");
      return;
    }
    const panel = el.dataset.panelTrigger;
    if (panel) {
      this._requestPanel(this._open === panel ? "none" : panel, "trigger");
      return;
    }
    const id = kind;
    if (this._value() === id) { e.preventDefault(); return; }
    const isAnchor = el.tagName === "A";
    if (isAnchor && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey
      || e.button === 1)) return;
    const ev = new CustomEvent("bz-header-select", {
      bubbles: true, composed: true, cancelable: true,
      detail: { id, href: isAnchor ? el.getAttribute("href") : null },
    });
    if (!this.dispatchEvent(ev)) e.preventDefault();
  }
  _outside(e) {
    if (this._open === "none") return;
    const path = e.composedPath();
    if (path.includes(this._r.panels[this._open])) return;
    if (path.some((n) => n instanceof Element
      && n.dataset?.panelTrigger)) return;
    if (path.some((n) => n instanceof Element
      && n.dataset?.kind === "category")) return;
    this._requestPanel("none", "outside");
  }
  _focusIn(e) {
    const path = e.composedPath();
    if (!path.includes(this)) {
      if (this._focusRegion) {
        this._focusRegion = null; this._evalCompact("scroll");
      }
      if (this._open !== "none"
        && !path.includes(this._r.panels[this._open]))
        this._requestPanel("none", "focus-leave");
      return;
    }
    const trig = (p) => path.includes(this._triggerFor(p));
    this._focusRegion =
      path.includes(this._r.utility) ? "utility"
      : path.includes(this._r.catrow) ? "category"
      : path.includes(this._r.search) ? "search"
      : path.includes(this._r.locWrap) ? "location"
      : path.includes(this._r.lis.notifications) ? "bell"
      : "retained";
    if (this._open !== "none"
      && !path.includes(this._r.panels[this._open])
      && !trig(this._open)
      && !(this._open === "category"
        && path.some((n) => n instanceof Element
          && n.dataset?.kind === "category")))
      this._requestPanel("none", "focus-leave");
  }
  _key(e) {
    if (e.key !== "Escape" || this._open === "none") return;
    // A modal layer registered on the shared stack consumes Escape
    // first; this non-modal disclosure never registers for scroll lock.
    if (bzStack().entries.length) return;
    const panel = this._open;
    if (this._requestPanel("none", "escape"))
      this._triggerFor(panel)?.focus();
  }
  // ---- compaction ---------------------------------------------------
  _evalCompact(reason) {
    if (!this.isConnected) return;
    const cs = this._a("compact-state");
    const forced = cs === "compact" ? true
      : cs === "expanded" ? false : null;
    const enabled = this._mode() === "sticky"
      && this._kind() === "default" && this._w >= 400
      && !(this._w >= 768 && this._w < 1024);
    let target;
    if (!enabled) target = false;
    else if (forced !== null) target = forced;
    else {
      const y = scrollY;
      target = !this._compact && y >= 120 ? true
        : this._compact && y <= 96 ? false : this._compact;
    }
    if (target === this._compact) { this._pendingCompact = null; return; }
    const collapsingFocus = ["utility", "category", "bell", "location"]
      .includes(this._focusRegion)
      || (this._focusRegion === "search" && this._w < 768);
    if (forced === null && enabled
      && (this._open !== "none" || collapsingFocus)) {
      this._pendingCompact = target; return;
    }
    this._pendingCompact = null;
    const prev = this._compact;
    this._compact = target;
    this.setAttribute("data-state", target ? "compact" : "expanded");
    this._update();
    this.dispatchEvent(new CustomEvent("bz-header-compact-change", {
      bubbles: true, composed: true,
      detail: { compact: target, previousCompact: prev,
        reason: forced !== null || reason === "host" ? "host" : "scroll" },
    }));
  }
  // ---- rendering: build once, patch in place ------------------------
  _patch(wrap, key, sig, html, patchFn, onBuild) {
    let el = wrap.firstElementChild;
    if (el && this._sig[key] === sig) { patchFn?.(el); return el; }
    const hadFocus = el && this.shadowRoot.activeElement === el;
    wrap.innerHTML = html;
    el = wrap.firstElementChild;
    this._sig[key] = sig;
    if (el) { patchFn?.(el); onBuild?.(el); }
    if (hadFocus && el) el.focus();
    return el;
  }
  _phrase(a, count, dot) {
    const n = count === null ? "" : this._num(count);
    if (a.id === "cart") {
      if (count === null) return [""];
      if (count === 0) return this._t("cartBadgeEmpty");
      return this._t(count === 1 ? "cartBadgeOne" : "cartBadgeOther", { n });
    }
    if (a.id === "wishlist") {
      if (count === null)
        return dot ? this._t("wishlistDotPhrase") : [""];
      if (count === 0) return this._t("wishlistBadgeEmpty");
      return this._t(count === 1 ? "wishlistBadgeOne"
        : "wishlistBadgeOther", { n });
    }
    if (a.id === "notifications") {
      if (count === null)
        return dot ? this._t("notificationsDotPhrase")
          : this._t("notificationsScopePhrase");
      if (count === 0) return this._t("notificationsBadgeEmpty");
      return this._t(count === 1 ? "notificationsBadgeOne"
        : "notificationsBadgeOther", { n });
    }
    return [""];
  }
  _update() {
    if (!this._r) return;
    const r = this._r;
    const kind = this._kind(), loading = this._bool("loading");
    const disabled = this._bool("disabled");
    const focused = this.shadowRoot.activeElement;
    const focusedId = focused?.dataset?.kind;
    // Open panel whose slot was unassigned closes in the same frame.
    // Controlled mode is exempt: the host owns open-panel, so silently
    // resetting _open would diverge from the attribute and swallow the
    // Escape/outside panel-change request the host is owed (MH-26).
    // The panel simply has no assigned content to show until the host
    // writes a new value or assigns the slot.
    if (this._open !== "none" && !this._controlled()
      && !this._assigned(this._open + "-panel"))
      this._open = "none";
    const locState = this._a("location-state");
    const locOn = kind === "default" && !loading
      && ["unknown", "set", "pending", "unserviceable"].includes(locState)
      && !!this._str("location-label");
    const catOn = kind === "default" && !loading
      && !!this._str("category-label") && this._assigned("category-panel");
    const utilOn = this._assigned("utility")
      || (r.slots.utility.assignedNodes()
        .some((n) => n.textContent?.trim()));
    r.hdr.classList.toggle("kind-checkout", kind === "checkout");
    r.hdr.dataset.variant = this._variant() || "default";
    r.hdr.classList.toggle("is-disabled", disabled);
    r.hdr.classList.toggle("is-compact", this._compact);
    r.hdr.classList.toggle("loc-on", locOn);
    r.hdr.classList.toggle("loc-required", this._bool("location-required"));
    r.hdr.classList.toggle("loc-mobile", locOn
      && (locState === "set" || locState === "unserviceable"
        || this._bool("location-required")));
    r.hdr.classList.toggle("cat-row-on", kind === "default"
      && (catOn || this._assigned("category-links")));
    r.hdr.classList.toggle("has-logo-slot", this._assigned("logo"));
    r.hdr.classList.toggle("reduce", this._a("motion") === "reduce");
    r.hdr.setAttribute("aria-busy", loading ? "true" : "false");
    r.utility.classList.toggle("has-util", !!utilOn);
    r.nav.setAttribute("aria-label", this._t("actionsNavLabel")[0]);
    r.catrow.setAttribute("aria-label", this._t("categoryNavLabel")[0]);
    this.style.position = this._mode() === "sticky" ? "sticky" : "static";
    this.style.setProperty("--_top",
      utilOn && kind === "default" && this._w >= 1024 ? "-44px" : "0px");
    const theme = this._a("theme");
    this.style.colorScheme = theme === "dark" || theme === "light"
      ? theme : "";
    r.search.inert = disabled || loading;
    for (const p of PANELS) {
      const w = r.panels[p];
      // An open panel with no assigned slot content (controlled host
      // state ahead of its content) shows no empty shell.
      w.hidden = this._open !== p || !this._assigned(p + "-panel");
      w.inert = disabled || loading;
      if (p !== "category") {
        w.setAttribute("role", "region");
        w.setAttribute("aria-label", this._t(p + "PanelLabel")[0]);
      }
    }
    this._renderLogo(loading, disabled);
    this._renderLocation(locOn, locState, disabled);
    for (const a of ACTIONS) this._renderAction(a, kind, loading, disabled);
    this._renderCategory(r.catTabWrap, "catTab", true, catOn, disabled);
    this._renderCategory(r.catDeskWrap, "catDesk", false, catOn, disabled);
    this._renderHelp(kind, loading, disabled);
    this._renderError();
    // Focus never falls to body because an action was removed.
    if (focused && focusedId && ACTIONS.some((a) => a.id === focusedId)
      && (r.lis[focusedId].hidden
        || !this.shadowRoot.contains(focused))) {
      const order = ACTIONS.map((a) => a.id);
      const i = order.indexOf(focusedId);
      const next = [...order.slice(i + 1), ...order.slice(0, i).reverse()]
        .find((id) => !r.lis[id].hidden);
      const target = next
        ? r.wraps[next].firstElementChild
        : r.logoWrap.querySelector(".logo");
      target?.focus();
    }
  }
  _renderLogo(loading, disabled) {
    const r = this._r, brand = this._str("brand-name");
    const logoAssigned = this._assigned("logo");
    const compactAssigned = this._assigned("logo-compact");
    const configured = logoAssigned || brand;
    const href = hrefOk(this._a("home-href"));
    const form = loading || !configured ? "empty"
      : href ? "link" : "button";
    const sig = form;
    let el = r.logoWrap.firstElementChild;
    if (!el || this._sig.logo !== sig) {
      const hadFocus = el && this.shadowRoot.activeElement === el;
      this._movingSlot = true;
      const park = this.shadowRoot.querySelector(".logo-park");
      park.append(r.slots.logo, r.slots["logo-compact"]);
      r.logoWrap.innerHTML = form === "empty"
        ? `<span class="logo" aria-hidden="true">${loading
          ? '<span class="skel skel-logo"></span>' : ""}</span>`
        : `<${href ? `a href="${esc(href)}"` : 'button type="button"'}
          class="logo" data-kind="home">
          <span class="lg-full"><span class="brand"></span></span>
          <span class="lg-compact"><span class="brand"></span></span>
          <bdi class="home-vh"></bdi>
          </${href ? "a" : "button"}>`;
      el = r.logoWrap.firstElementChild;
      this._sig.logo = sig;
      this._movingSlot = false;
      if (hadFocus) el.focus();
    }
    if (form === "empty") return;
    const full = el.querySelector(".lg-full");
    const comp = el.querySelector(".lg-compact");
    const brands = el.querySelectorAll(".brand");
    const compactMobile = this._compact && this._w < 768;
    this._movingSlot = true;
    if (compactMobile && !compactAssigned) comp.prepend(r.slots.logo);
    else full.prepend(r.slots.logo);
    comp.prepend(r.slots["logo-compact"]);
    this._movingSlot = false;
    brands[0].textContent = brand || "";
    brands[0].hidden = logoAssigned || !brand;
    brands[1].textContent = brand || "";
    brands[1].hidden = compactAssigned || !brand
      || (compactMobile && logoAssigned);
    const vh = el.querySelector(".home-vh");
    if (brand) {
      const [text, lang] = this._t("homePhrase", { brand });
      vh.textContent = text; vh.lang = lang || "";
    } else vh.textContent = "";
    if (this._value() === "home") el.setAttribute("aria-current", "page");
    else el.removeAttribute("aria-current");
    if (disabled) el.setAttribute("aria-disabled", "true");
    else el.removeAttribute("aria-disabled");
  }
  _renderLocation(on, state, disabled) {
    const wrap = this._r.locTrigWrap;
    if (!on) { wrap.innerHTML = ""; this._sig.location = null; return; }
    const panel = this._assigned("location-panel");
    const href = panel ? null : hrefOk(this._a("location-href"));
    const form = panel ? "panel" : href ? "link" : "button";
    const sig = form + "|" + state;
    const ic = state === "pending"
      ? `<span class="spin">${icon("spinner-arc", 18)}</span>`
      : icon(state === "set" || this._open === "location"
        ? "pin-fill" : "pin", 20);
    const html = `<${href ? `a href="${esc(href)}"` : 'button type="button"'}
      class="loc-btn${panel ? " has-panel" : ""}" data-kind="location"
      ${panel ? `data-panel-trigger="location"
        aria-controls="${this._id}-location"` : ""}>
      <span class="loc-ic">${ic}</span>
      <span class="loc-lines"><span class="loc-prefix"></span>
      <bdi class="loc-label"></bdi></span>
      ${state === "unserviceable"
        ? `<span class="loc-warn">${icon("warning-triangle", 16)}</span>` : ""}
      <span class="loc-chev">${icon("chevron-down", 16)}</span>
      </${href ? "a" : "button"}>`;
    this._patch(wrap, "location", sig, html, (el) => {
      const icEl = el.querySelector(".loc-ic");
      if (icEl.dataset.ic !== ic) { icEl.dataset.ic = ic; icEl.innerHTML = ic; }
      const [prefix, lang] = this._t("locationPrefix");
      const pre = el.querySelector(".loc-prefix");
      pre.textContent = prefix; pre.lang = lang || "";
      el.querySelector(".loc-label").textContent =
        this._str("location-label") || "";
      if (panel)
        el.setAttribute("aria-expanded",
          this._open === "location" ? "true" : "false");
      if (state === "pending") {
        el.setAttribute("aria-disabled", "true");
        el.setAttribute("aria-busy", "true");
      } else {
        el.removeAttribute("aria-busy");
        if (disabled) el.setAttribute("aria-disabled", "true");
        else el.removeAttribute("aria-disabled");
      }
    });
  }
  _renderAction(a, kind, loading, disabled) {
    const li = this._r.lis[a.id], wrap = this._r.wraps[a.id];
    const acctState = this._a("account-state");
    let label = null;
    if (a.id === "account") {
      if (["guest", "signed-in", "pending", "error"].includes(acctState))
        label = acctState === "signed-in"
          ? this._str("account-name") || this._str("account-label")
          : acctState === "pending"
            ? this._str("account-label") || "pending"
            : this._str("account-label");
    } else label = this._str(a.label);
    const configured = !!label;
    li.hidden = !configured && !loading;
    if (li.hidden) { wrap.innerHTML = ""; this._sig[a.id] = null; return; }
    const panel = a.panel && this._assigned(a.panel + "-panel");
    const href = panel ? null : hrefOk(this._a(a.href));
    const form = panel ? "panel" : href ? "link" : "button";
    const current = this._value() === a.id;
    const filled = current || (a.panel && this._open === a.panel);
    const iconKey = filled ? a.icon + "-fill" : a.icon;
    const pending = a.id === "account" && acctState === "pending";
    const sig = [form, loading, pending,
      a.id === "account" ? acctState : ""].join("|");
    const html = `<${href ? `a href="${esc(href)}"` : 'button type="button"'}
      class="act" data-kind="${a.id}"
      ${panel ? `data-panel-trigger="${a.panel}"
        aria-controls="${this._id}-${a.panel}"` : ""}>
      <span class="iw">${loading
        ? '<span class="skel skel-ic"></span>' : icon(iconKey, 24)}
      <span class="bdg" aria-hidden="true" hidden></span></span>
      ${loading || pending
        ? '<span class="skel skel-lab" aria-hidden="true"></span>'
        : '<bdi class="alab"></bdi>'}
      <bdi class="vh phrase"></bdi>
      ${a.id === "account" && acctState === "error" && !loading
        ? `<span class="act-err">${icon("error-cross", 16)}</span>` : ""}
      </${href ? "a" : "button"}>`;
    this._patch(wrap, a.id, sig, html, (el) => {
      if (!loading && el.dataset.iconKey !== iconKey) {
        el.dataset.iconKey = iconKey;
        const tmp = document.createElement("span");
        tmp.innerHTML = icon(iconKey, 24);
        el.querySelector(".iw svg")?.replaceWith(tmp.firstElementChild);
      }
      const alab = el.querySelector(".alab");
      if (alab) alab.textContent = label || "";
      const count = a.count ? countOf(this._a(a.count)) : null;
      const dot = a.dot ? this._bool(a.dot) : false;
      let [phrase, lang] = this._phrase(a, count, dot);
      if (a.id === "account") {
        if (pending) [phrase, lang] = this._t("accountPendingPhrase");
        else {
          const parts = [];
          if (acctState === "signed-in" && label) {
            const [p, l] = this._t("accountPhrase", { name: label });
            parts.push(p); lang = l;
          }
          if (dot) {
            const [p, l] = this._t("accountDotPhrase");
            parts.push(p); lang = lang || l;
          }
          phrase = parts.join("");
        }
      }
      const ph = el.querySelector(".phrase");
      ph.textContent = phrase || ""; ph.lang = lang || "";
      const bdg = el.querySelector(".bdg");
      const showCount = !loading && count !== null && count > 0;
      const showDot = !loading && !showCount && dot && count === null;
      bdg.hidden = !(showCount || showDot);
      bdg.classList.toggle("dot", showDot);
      if (showCount) bdg.textContent = count > 99 ? "99+" : String(count);
      const prev = this._prevCount[a.id];
      if (showCount && this._rendered && prev !== null
        && prev !== undefined && count > prev
        && document.visibilityState === "visible"
        && this._a("motion") !== "reduce"
        && !matchMedia("(prefers-reduced-motion: reduce)").matches
        && !bdg.classList.contains("pop")) {
        bdg.classList.add("pop");
        bdg.addEventListener("animationend",
          () => bdg.classList.remove("pop"), { once: true });
      }
      this._prevCount[a.id] = count;
      if (panel)
        el.setAttribute("aria-expanded",
          this._open === a.panel ? "true" : "false");
      if (current) el.setAttribute("aria-current", "page");
      else el.removeAttribute("aria-current");
      if (pending) {
        el.setAttribute("aria-disabled", "true");
        el.setAttribute("aria-busy", "true");
      } else {
        el.removeAttribute("aria-busy");
        if (disabled || loading) el.setAttribute("aria-disabled", "true");
        else el.removeAttribute("aria-disabled");
      }
    });
  }
  _renderCategory(wrap, key, tablet, on, disabled) {
    if (!on) { wrap.innerHTML = ""; this._sig[key] = null; return; }
    const html = `<button type="button"
      class="cat-trig${tablet ? " cat-tab" : ""}" data-kind="category"
      data-panel-trigger="category"
      aria-controls="${this._id}-category">
      ${icon("menu", tablet ? 24 : 20)}
      <bdi class="cat-lab${tablet ? " vh" : ""}"></bdi>
      ${tablet ? "" : `<span class="chev">${icon("chevron-down", 16)}</span>`}
      </button>`;
    this._patch(wrap, key, "cat", html, (el) => {
      el.querySelector(".cat-lab").textContent =
        this._str("category-label") || "";
      el.setAttribute("aria-expanded",
        this._open === "category" ? "true" : "false");
      if (disabled) el.setAttribute("aria-disabled", "true");
      else el.removeAttribute("aria-disabled");
    }, (el) => {
      el.addEventListener("pointerenter", () => this._hover("category", true));
      el.addEventListener("pointerleave", () => this._hover("category", false));
    });
  }
  _renderHelp(kind, loading, disabled) {
    const wrap = this._r.helpWrap;
    const label = this._str("help-label");
    const on = kind === "checkout" && !!label;
    wrap.classList.toggle("has-help", on);
    if (!on) { wrap.innerHTML = ""; this._sig.help = null; return; }
    const href = hrefOk(this._a("help-href"));
    const html = `<${href ? `a href="${esc(href)}"` : 'button type="button"'}
      class="act act-help" data-kind="help">
      <span class="iw">${icon("help", 24)}</span>
      <bdi class="alab"></bdi></${href ? "a" : "button"}>`;
    this._patch(wrap, "help", href ? "link" : "button", html, (el) => {
      el.querySelector(".alab").textContent = label;
      if (disabled || loading) el.setAttribute("aria-disabled", "true");
      else el.removeAttribute("aria-disabled");
    });
  }
  _renderError() {
    const err = this._str("error");
    const row = this._r.errRow;
    const was = !!this._prevError;
    row.hidden = !err;
    if (err) {
      this._r.errText.textContent = err;
      if (this._rendered && !was) row.setAttribute("role", "alert");
      else if (!was) row.removeAttribute("role");
      const x = this._r.errX;
      x.hidden = !this._bool("error-dismissible");
      x.setAttribute("aria-label", this._t("errorDismissLabel")[0]);
    }
    this._prevError = !!err;
  }
}
if (!customElements.get("bz-market-header"))
  customElements.define("bz-market-header", BzMarketHeader);
