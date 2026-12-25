/**
 * bz-mobile-bottom-nav — canonical five-destination mobile bottom
 * navigation: home, categories, cart, wishlist, account, in that
 * order, labels always visible. Zero emoji; every glyph is a
 * custom-built icon embedded below by closed key, filled variant
 * only for the current destination.
 *
 * Controlled: the host owns items, value, badges and suppression.
 * Absent or invalid items render empty, loading or error state,
 * never demo destinations. Activating an enabled non-current item
 * emits one cancelable literal event and never moves the active
 * pill itself; the host routes and sets value.
 * Badge grammar: cart count only, wishlist and account dot only,
 * home and categories never badged. One sticky bar at a time: a
 * higher claim (buy bar, place-order bar, compare tray) sets
 * suppressed; this bar is the lowest-priority claimant.
 * Hide-on-scroll is opt-in only (hide-on-scroll, fixed mode, long
 * browse feeds); absent the attribute the bar never moves.
 * Bangla catalog below is draft, speaker-review-required: until
 * review is recorded, bn locale renders labelled English fallback
 * for component chrome and short nav labels; host copy (item
 * labels, badge phrases, landmark label, strings) renders as given.
 * Events: bz-nav-select {id, href, previousId}, cancelable,
 * bubbles + composed. No other events.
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
// Icon subset: canonical manifest keys, exact delivered bodies
// (icons-core-nav section 4 for the five and their fills).
// Do not edit path data here; change the icon spec and re-copy.
const ICONS = Object.freeze({
  "home": '<path d="M4.2 11.2L12 4l7.8 7.2"/><path d="M6.2 9.6V18a2 2 0 0 0 2 2h7.6a2 2 0 0 0 2-2V9.6"/><path d="M9.8 20v-4.8a2.2 2.2 0 0 1 4.4 0V20"/>',
  "home-fill": '<path fill="currentColor" fill-rule="evenodd" stroke="none" d="M4.2 11.2L12 4l7.8 7.2h-2V18a2 2 0 0 1-2 2H8.2a2 2 0 0 1-2-2v-6.8Z M9.8 20v-4.8a2.2 2.2 0 0 1 4.4 0V20Z"/><path fill="none" d="M4.2 11.2L12 4l7.8 7.2h-2V18a2 2 0 0 1-2 2H8.2a2 2 0 0 1-2-2v-6.8Z"/>',
  "categories": '<path d="M5.6 4h3a1.6 1.6 0 0 1 1.6 1.6v3a1.6 1.6 0 0 1-1.6 1.6h-3A1.6 1.6 0 0 1 4 8.6v-3A1.6 1.6 0 0 1 5.6 4Z"/><path d="M15.4 4h3a1.6 1.6 0 0 1 1.6 1.6v3a1.6 1.6 0 0 1-1.6 1.6h-3a1.6 1.6 0 0 1-1.6-1.6v-3A1.6 1.6 0 0 1 15.4 4Z"/><path d="M5.6 13.8h3a1.6 1.6 0 0 1 1.6 1.6v3a1.6 1.6 0 0 1-1.6 1.6h-3A1.6 1.6 0 0 1 4 18.4v-3a1.6 1.6 0 0 1 1.6-1.6Z"/><path d="M15.4 13.8h3a1.6 1.6 0 0 1 1.6 1.6v3a1.6 1.6 0 0 1-1.6 1.6h-3a1.6 1.6 0 0 1-1.6-1.6v-3a1.6 1.6 0 0 1 1.6-1.6Z"/>',
  "categories-fill": '<rect x="4" y="4" width="6.2" height="6.2" rx="2" fill="currentColor"/><rect x="13.8" y="4" width="6.2" height="6.2" rx="2" fill="currentColor"/><rect x="4" y="13.8" width="6.2" height="6.2" rx="2" fill="currentColor"/><rect x="13.8" y="13.8" width="6.2" height="6.2" rx="2" fill="currentColor"/>',
  "cart": '<path d="M3.2 4.2h2.1l1.5 10.6a2 2 0 0 0 2 1.7h8.4a2 2 0 0 0 2-1.6L20.8 7.4H6.2"/><circle cx="9.8" cy="20.3" r="1.35" fill="currentColor" stroke="none"/><circle cx="17.4" cy="20.3" r="1.35" fill="currentColor" stroke="none"/>',
  "cart-fill": '<path fill="currentColor" d="M3.2 4.2h2.1l1.5 10.6a2 2 0 0 0 2 1.7h8.4a2 2 0 0 0 2-1.6L20.8 7.4H6.2"/><circle cx="9.8" cy="20.3" r="1.35" fill="currentColor" stroke="none"/><circle cx="17.4" cy="20.3" r="1.35" fill="currentColor" stroke="none"/>',
  "heart": '<path d="M12 20.4C6.8 16.6 3.8 13.4 3.8 9.9 3.8 7 6 4.8 8.7 4.8c1.4 0 2.7.8 3.3 2 .6-1.2 1.9-2 3.3-2 2.7 0 4.9 2.2 4.9 5.1 0 3.5-3 6.7-8.2 10.5Z"/>',
  "heart-fill": '<path fill="currentColor" d="M12 20.4C6.8 16.6 3.8 13.4 3.8 9.9 3.8 7 6 4.8 8.7 4.8c1.4 0 2.7.8 3.3 2 .6-1.2 1.9-2 3.3-2 2.7 0 4.9 2.2 4.9 5.1 0 3.5-3 6.7-8.2 10.5Z"/>',
  "user": '<circle cx="12" cy="7.8" r="3.2"/><path d="M4.8 20.2c.8-3.6 3.6-5.4 7.2-5.4s6.4 1.8 7.2 5.4"/>',
  "user-fill": '<circle cx="12" cy="8.2" r="3.4" fill="currentColor"/><path fill="currentColor" d="M5 20.4c0-3.2 3.1-5.2 7-5.2s7 2 7 5.2Z"/>',
  "error-cross": '<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
  "generic": '<path d="M7.5 3.9h9a3.6 3.6 0 0 1 3.6 3.6v9a3.6 3.6 0 0 1-3.6 3.6h-9a3.6 3.6 0 0 1-3.6-3.6v-9a3.6 3.6 0 0 1 3.6-3.6Z" stroke-dasharray="3.4 2.6"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
});
const ICON_FLIP = Object.freeze(new Set(["cart", "cart-fill"]));
function icon(key, size) {
  const flip = ICON_FLIP.has(key) ? " data-flip" : "";
  return `<svg class="ic" viewBox="0 0 24 24" width="${size}" height="${size}"`
    + ` fill="none" stroke="currentColor" stroke-width="1.8"`
    + ` stroke-linecap="round" stroke-linejoin="round"`
    + ` aria-hidden="true" focusable="false"${flip}>${ICONS[key]}</svg>`;
}
/* bz-strings:begin */
const STRINGS = {
  en: {
    "nav.name": "Primary navigation",
    "nav.home": "Home", "nav.categories": "Categories",
    "nav.cart": "Cart", "nav.wishlist": "Wishlist",
    "nav.account": "Account",
    "nav.cart.count.one": "{count} item in cart",
    "nav.cart.count.other": "{count} items in cart",
    "nav.cart.empty": "cart is empty",
    "nav.wishlist.dot": "new activity in wishlist",
    "nav.account.dot": "account needs attention",
    "nav.loading": "Navigation loading",
  },
  /* Bangla drafts: speaker review required; gated, never rendered
     until review is recorded (BN_REVIEWED). Short labels are the
     glossary section 6.6 set, fit-tested at 320px by fixtures. */
  bn: {
    "nav.name": "প্রধান নেভিগেশন",
    "nav.home": "হোম", "nav.categories": "ক্যাটাগরি",
    "nav.cart": "কার্ট", "nav.wishlist": "পছন্দ",
    "nav.account": "অ্যাকাউন্ট",
    "nav.cart.count.one": "কার্টে {count}টি পণ্য",
    "nav.cart.count.other": "কার্টে {count}টি পণ্য",
    "nav.cart.empty": "কার্ট খালি",
    "nav.wishlist.dot": "পছন্দের তালিকায় নতুন কিছু আছে",
    "nav.account.dot": "অ্যাকাউন্টে মনোযোগ দরকার",
    "nav.loading": "নেভিগেশন লোড হচ্ছে",
  },
};
const BN_REVIEWED = false;
/* bz-strings:end */
const esc = (s) => String(s ?? "").replace(/[&<>"']/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ORDER = ["home", "categories", "cart", "wishlist", "account"];
const GLYPH = { home: "home", categories: "categories", cart: "cart",
  wishlist: "heart", account: "user" };
const ATTRS = ["items", "value", "label", "mode", "suppressed",
  "keyboard-open", "hide-on-scroll", "disabled", "loading", "error",
  "error-label", "locale", "numerals", "theme", "motion"];
// Href allowlist: relative, query, fragment, or absolute http/https
// with no embedded credentials, whitespace or control characters.
function hrefOk(h) {
  if (typeof h !== "string" || !h || /[\s\\]/.test(h)
    || /[\u0000-\u001f\u007f]/.test(h) || h.startsWith("//")) return false;
  if (/^https?:\/\//i.test(h)) {
    try {
      const u = new URL(h);
      return (u.protocol === "http:" || u.protocol === "https:")
        && !u.username && !u.password && !!u.hostname;
    } catch { return false; }
  }
  return !/^[a-z][a-z0-9+.-]*:/i.test(h);
}
const CSS = `
:host{display:block;color-scheme:light;
--_surface-raised:var(--bz-surface-raised,#FFFEFA);
--_surface-muted:var(--bz-surface-muted,#F0E7D3);
--_surface-inset:var(--bz-surface-inset,#EAE0C9);
--_text:var(--bz-text,#1D2A23);--_text-muted:var(--bz-text-muted,#4C5A50);
--_border:var(--bz-border,#D9CFB8);--_primary:var(--bz-primary,#09555B);
--_primary-soft:var(--bz-primary-soft,#DCEEE9);
--_primary-text:var(--bz-primary-text,#06444A);
--_on-primary:var(--bz-on-primary,#FFFFFF);
--_danger-text:var(--bz-danger-text,#9C1F18);
--_danger-tint:var(--bz-danger-tint,#F9E3DE);
--_focus-ring:var(--bz-focus-ring,#063F4A);
--_focus-inner:var(--bz-focus-inner,#FFFFFF);
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto);
--_sp-1:var(--bz-space-1,0.125rem);--_sp-2:var(--bz-space-2,0.25rem);--_sp-3:var(--bz-space-3,0.375rem);--_sp-4:var(--bz-space-4,0.5rem);--_sp-6:var(--bz-space-6,1rem);
--_radius-sm:var(--bz-radius-sm,8px);
--_radius-pill:var(--bz-radius-pill,999px);
--_radius-round:var(--bz-radius-round,50%);
--_control-h-nav:var(--bz-control-h-nav,max(44px, 3.25rem));
--_duration-1:var(--bz-duration-1,120ms);
--_duration-3:var(--bz-duration-3,240ms);
--_ease-standard:var(--bz-ease-standard,cubic-bezier(0.4, 0, 0.2, 1));
--_ease-enter:var(--bz-ease-enter,cubic-bezier(0.2, 0, 0, 1));
--_ease-exit:var(--bz-ease-exit,cubic-bezier(0.4, 0, 1, 1));--_period-shimmer:var(--bz-period-shimmer,1400ms);--_ease-linear:var(--bz-ease-linear,linear);--_z-base:var(--bz-z-base,0);
--_shadow-sticky-top:var(--bz-shadow-sticky-top,0 -2px 8px rgb(23 32 28 / 0.08));
--_z-sticky:var(--bz-z-sticky,100);
color:var(--_text);font-family:var(--_font),"Noto Sans Bengali","Hind Siliguri","Noto Sans",Arial,sans-serif}
@media(prefers-color-scheme:dark){:host(:not([theme="light"])){color-scheme:dark;
--_surface-raised:var(--bz-surface-raised,#2E2C28);
--_surface-muted:var(--bz-surface-muted,#272421);
--_surface-inset:var(--bz-surface-inset,#0F0E0C);
--_text:var(--bz-text,#F7ECDE);--_text-muted:var(--bz-text-muted,#CDBFAC);
--_border:var(--bz-border,#4B463F);--_primary:var(--bz-primary,#1DA3C2);
--_primary-soft:var(--bz-primary-soft,#1E3438);
--_primary-text:var(--bz-primary-text,#41CBEB);
--_on-primary:var(--bz-on-primary,#04262B);
--_danger-text:var(--bz-danger-text,#FF8E80);
--_danger-tint:var(--bz-danger-tint,#4E251E);
--_focus-ring:var(--bz-focus-ring,#A2D8FF);
--_focus-inner:var(--bz-focus-inner,#0D1114);
--_shadow-sticky-top:var(--bz-shadow-sticky-top,0 -2px 12px rgb(0 0 0 / 0.50))}}
:host([theme="dark"]){color-scheme:dark;--_surface-raised:#2E2C28;
--_surface-muted:#272421;--_surface-inset:#0F0E0C;--_text:#F7ECDE;
--_text-muted:#CDBFAC;--_border:#4B463F;--_primary:#1DA3C2;
--_primary-soft:#1E3438;--_primary-text:#41CBEB;--_on-primary:#04262B;
--_danger-text:#FF8E80;--_danger-tint:#4E251E;--_focus-ring:#A2D8FF;
--_focus-inner:#0D1114;--_shadow-sticky-top:0 -2px 12px rgb(0 0 0 / 0.50);}
:host([theme="light"]){color-scheme:light;--_surface-raised:#FFFEFA;
--_surface-muted:#F0E7D3;--_surface-inset:#EAE0C9;--_text:#1D2A23;
--_text-muted:#4C5A50;--_border:#D9CFB8;--_primary:#09555B;
--_primary-soft:#DCEEE9;--_primary-text:#06444A;--_on-primary:#FFFFFF;
--_danger-text:#9C1F18;--_danger-tint:#F9E3DE;--_focus-ring:#063F4A;
--_focus-inner:#FFFFFF;--_shadow-sticky-top:0 -2px 8px rgb(23 32 28 / 0.08);}
:host([mode="fixed"]){position:fixed;inset-inline:0;inset-block-end:0;
z-index:var(--_z-sticky)}
:host([data-state="empty"]){display:none}
*{box-sizing:border-box}[hidden]{display:none!important}
bdi{unicode-bidi:isolate}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;
clip-path:inset(50%);white-space:nowrap}
.bar{background:var(--_surface-raised);
border-block-start:1px solid var(--_border);
box-shadow:var(--_shadow-sticky-top);border-radius:0;
padding-block-start:var(--_sp-2);padding-block-end:var(--_sp-2)}
:host([mode="fixed"]) .bar{
padding-block-end:calc(var(--_sp-2) + env(safe-area-inset-bottom));
padding-inline:max(env(safe-area-inset-left),env(safe-area-inset-right));
transition:transform var(--_duration-3) var(--_ease-enter)}
:host([mode="fixed"]) .bar.scroll-hidden{transform:translateY(100%);
transition-timing-function:var(--_ease-exit)}
.bar.suppressed{visibility:hidden}
ul{list-style:none;margin:0;padding:0;display:flex}
li{flex:1 1 0;min-inline-size:0;display:flex}
.item{position:relative;flex:1 1 0;min-inline-size:0;
min-block-size:3.5rem;display:flex;flex-direction:column;
align-items:center;justify-content:center;gap:var(--_sp-1);
padding:0;background:none;border:0;border-radius:0;cursor:pointer;
font:inherit;color:var(--_text-muted);text-decoration:none;
-webkit-tap-highlight-color:transparent;
transition:color var(--_duration-1) var(--_ease-standard)}
.item::before{content:"";position:absolute;inset:var(--_sp-2);
border-radius:var(--_radius-pill);background:transparent;
transition:background-color var(--_duration-1) var(--_ease-standard)}
.item>*{position:relative;z-index:calc(var(--_z-base) + 1)}
@media(hover:hover) and (pointer:fine){
.item:not(.cur):not([aria-disabled="true"]):hover{color:var(--_text)}
.item:not(.cur):not([aria-disabled="true"]):hover::before{
background:var(--_surface-muted)}}
.item:not(.cur):not([aria-disabled="true"]):active{color:var(--_text)}
.item:not(.cur):not([aria-disabled="true"]):active::before{
background:var(--_surface-inset)}
.item.cur{color:var(--_primary-text)}
.item.cur::before{background:var(--_primary-soft)}
.item:focus-visible,.item[data-bz-focus-ring]:focus{outline:3px solid var(--_focus-ring);
outline-offset:-5px;box-shadow:inset 0 0 0 2px var(--_focus-inner);z-index:calc(var(--_z-base) + 2)}
.item[aria-disabled="true"]{cursor:default;color:var(--_text-muted);
background:var(--_surface-muted)}
.item.cur[aria-disabled="true"]{color:var(--_primary-text)}
.iw{position:relative;flex:none;width:24px;height:24px;display:grid;
place-items:center}
.ic{display:block}.ic[data-flip]:dir(rtl){transform:scaleX(-1)}
.lab{display:block;max-inline-size:100%;min-inline-size:0;
min-block-size:1.125rem;padding-inline:var(--_sp-1);
font-size:.6875rem;font-weight:600;line-height:1.3;
letter-spacing:.02em;white-space:nowrap;overflow:hidden;
text-overflow:ellipsis}
.lab:lang(bn){font-size:.75rem;font-weight:400;line-height:1.45;
letter-spacing:0}
.item.cur .lab{font-weight:700}
.badge{position:absolute;z-index:calc(var(--_z-base) + 3);pointer-events:none;
background:var(--_primary);color:var(--_on-primary);
box-shadow:0 0 0 2px var(--_surface-raised)}
.badge.count{inset-block-start:calc(-1 * var(--_sp-3));inset-inline-end:calc(-1 * var(--_sp-4));
min-inline-size:20px;min-block-size:20px;padding:0 var(--_sp-2);
border-radius:var(--_radius-pill);display:grid;place-items:center;
font-size:.6875rem;font-weight:700;line-height:1;letter-spacing:.02em;
font-variant-numeric:tabular-nums}
.badge.dot{inset-block-start:calc(-1 * var(--_sp-1));inset-inline-end:calc(-1 * var(--_sp-1));
width:10px;height:10px;border-radius:var(--_radius-round)}
.badge.pop{animation:bz-pop var(--_duration-3) var(--_ease-standard)}
@keyframes bz-pop{40%{transform:scale(1.2)}}
.skel li{align-items:center;justify-content:center;min-block-size:3.5rem}
.sk{display:block;background:var(--_surface-inset);position:relative;
overflow:hidden}
.sk.icn{width:24px;height:24px;border-radius:var(--_radius-sm);
margin-block-end:var(--_sp-1)}
.sk.lbl{width:36px;height:10px;border-radius:var(--_radius-pill)}
.sk::after{content:"";position:absolute;inset:0;
background:linear-gradient(90deg,transparent,var(--_surface-raised),transparent);
animation:bz-sh var(--_period-shimmer) var(--_ease-linear) infinite}
:host{--_dir:1}:host(:dir(rtl)){--_dir:-1}
:host([data-bz-offscreen]) .sk::after{animation-play-state:paused}
@keyframes bz-sh{from{transform:translateX(calc(-100% * var(--_dir)))}to{transform:translateX(calc(100% * var(--_dir)))}}
.errbar{display:flex;align-items:center;justify-content:center;gap:var(--_sp-4);
min-block-size:4rem;padding-inline:var(--_sp-6);background:var(--_danger-tint);
color:var(--_danger-text);font-size:.8125rem;font-weight:600}
.errbar .msg{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.errbar .ic{flex:none}
@media(orientation:landscape){
:host([mode="fixed"]) .bar{padding-block-start:0;
padding-block-end:env(safe-area-inset-bottom)}
:host([mode="fixed"]) .item{flex-direction:row;gap:var(--_sp-2);
min-block-size:var(--_control-h-nav)}
:host([mode="fixed"]) .skel li{min-block-size:var(--_control-h-nav)}}
@media(prefers-reduced-motion:reduce){
*{transition:none!important;animation:none!important}
.sk::after{display:none}}
:host([motion="reduce"]) *{transition:none!important;animation:none!important}
:host([motion="reduce"]) .sk::after{display:none}
@media(forced-colors:active){
.bar{background:Canvas;border-block-start:1px solid ButtonBorder;
box-shadow:none}
.item{color:CanvasText;background:Canvas}
.item::before{background:Canvas}
.item.cur{color:HighlightText}
.item.cur::before{background:Highlight}
.item[aria-disabled="true"]{color:GrayText;background:Canvas}
.item.cur[aria-disabled="true"]{color:HighlightText}
.badge{background:Highlight;color:HighlightText;
border:1px solid Highlight;box-shadow:none}
.item:focus-visible,.item[data-bz-focus-ring]:focus{
outline:3px solid Highlight;outline-offset:-3px;box-shadow:none}
.item.cur:focus-visible{outline:3px solid HighlightText;outline-offset:-3px}
.sk{background:Canvas;border:1px dashed CanvasText}
.sk::after{display:none}
.errbar{background:Canvas;color:CanvasText}}
`;
class BzMobileBottomNav extends HTMLElement {
  static get observedAttributes() { return ATTRS; }
  constructor() {
    super(); this.attachShadow({ mode: "open" });
    this._items = null; this._strings = null; this._nodes = new Map();
    this._built = false; this._prevCount = null; this._popUntil = 0;
    this._scrollHidden = false;
    this._lastY = 0; this._travel = 0;
    this._onScroll = () => this._scroll();
    for (const p of ["items", "value", "label", "mode", "suppressed",
      "keyboardOpen", "hideOnScroll", "disabled", "loading", "error",
      "errorLabel", "locale", "numerals", "theme", "motion", "strings"])
      if (Object.hasOwn(this, p)) { const v = this[p]; delete this[p]; this[p] = v; }
  }
  _watchOffscreen() {
    if (this._io || typeof IntersectionObserver === "undefined") return;
    this._io = new IntersectionObserver(([e]) =>
      this.toggleAttribute("data-bz-offscreen", !e.isIntersecting));
    this._io.observe(this);
  }
  connectedCallback() {
    this._watchOffscreen();
    this._lastY = window.scrollY || 0;
    window.addEventListener("scroll", this._onScroll, { passive: true });
    this._render(true);
  }
  disconnectedCallback() {
    this._io?.disconnect(); this._io = null;
    window.removeEventListener("scroll", this._onScroll);
  }
  attributeChangedCallback(name) {
    if (name === "hide-on-scroll" || name === "mode"
      || name === "suppressed" || name === "keyboard-open"
      || name === "loading") this._scrollHidden = false;
    if (this.isConnected) this._render();
  }
  _a(n) { return this.getAttribute(n); }
  _setAttr(n, v) { v == null ? this.removeAttribute(n) : this.setAttribute(n, v); }
  get items() {
    return this._itemsSet ? this._items : this._parseItems();
  }
  set items(v) {
    this._itemsSet = true;
    this._items = Array.isArray(v) ? v : null;
    if (this.isConnected) this._render();
  }
  get value() {
    const v = this._a("value");
    return ORDER.includes(v) ? v : null;
  }
  set value(v) { this._setAttr("value", v); }
  get label() {
    return this._label !== undefined ? this._label : this._a("label");
  }
  set label(v) { this._label = v ?? null; if (this.isConnected) this._render(); }
  get mode() { return this._a("mode") === "fixed" ? "fixed" : "contained"; }
  set mode(v) { this._setAttr("mode", v); }
  get suppressed() { return this.hasAttribute("suppressed"); }
  set suppressed(v) { this.toggleAttribute("suppressed", !!v); }
  get keyboardOpen() { return this.hasAttribute("keyboard-open"); }
  set keyboardOpen(v) { this.toggleAttribute("keyboard-open", !!v); }
  get hideOnScroll() { return this.hasAttribute("hide-on-scroll"); }
  set hideOnScroll(v) { this.toggleAttribute("hide-on-scroll", !!v); }
  get disabled() { return this.hasAttribute("disabled"); }
  set disabled(v) { this.toggleAttribute("disabled", !!v); }
  get loading() { return this.hasAttribute("loading"); }
  set loading(v) { this.toggleAttribute("loading", !!v); }
  get error() {
    return this._error !== undefined ? this._error : this._a("error");
  }
  set error(v) { this._error = v ?? null; if (this.isConnected) this._render(); }
  get errorLabel() {
    return this._errorLabel !== undefined
      ? this._errorLabel : this._a("error-label");
  }
  set errorLabel(v) {
    this._errorLabel = v ?? null;
    if (this.isConnected) this._render();
  }
  get locale() { return bzLocale(this); }
  set locale(v) { this._setAttr("locale", v); }
  get numerals() {
    const n = this._a("numerals");
    return n === "latn" || n === "beng" ? n : null;
  }
  set numerals(v) { this._setAttr("numerals", v); }
  get theme() { return this._a("theme"); }
  set theme(v) { this._setAttr("theme", v); }
  get motion() { return this._a("motion") === "reduce" ? "reduce" : "auto"; }
  set motion(v) { this._setAttr("motion", v); }
  get strings() { return this._strings; }
  set strings(v) {
    this._strings = v && typeof v === "object" ? v : null;
    if (this.isConnected) this._render();
  }
  _parseItems() {
    try {
      const v = JSON.parse(this._a("items") ?? "null");
      return Array.isArray(v) ? v : [];
    } catch { return []; }
  }
  _hostString(key) {
    const s = this._strings;
    if (!s) return null;
    const map = typeof s[key] === "string" ? s
      : s[this.locale] && typeof s[this.locale] === "object" ? s[this.locale]
      : null;
    const t = map?.[key];
    if (typeof t !== "string" || !t) return null;
    const want = [...STRINGS.en[key].matchAll(/\{(\w+)\}/g)]
      .map((m) => m[1]).sort().join(",");
    const got = [...t.matchAll(/\{(\w+)\}/g)]
      .map((m) => m[1]).sort().join(",");
    return want === got ? t : null;
  }
  // Returns {text, lang}: host strings render as given; built-in
  // Bangla is draft-gated, so bn locale falls back to labelled
  // English until speaker review is recorded.
  _t(key, vars = {}) {
    const host = this._hostString(key);
    let text = host ?? (this.locale === "bn" && BN_REVIEWED
      ? STRINGS.bn[key] : STRINGS.en[key]);
    const lang = host ? this.locale
      : this.locale === "bn" && BN_REVIEWED ? "bn" : "en";
    for (const [k, v] of Object.entries(vars))
      text = text.replaceAll(`{${k}}`, v);
    return { text, lang };
  }
  _reduced() {
    return this.motion === "reduce"
      || matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  _validItems() {
    const seen = new Set(), byId = new Map();
    for (const it of this.items ?? []) {
      if (!it || !ORDER.includes(it.id) || seen.has(it.id)) continue;
      seen.add(it.id); byId.set(it.id, it);
    }
    return ORDER.filter((id) => byId.has(id)).map((id) => byId.get(id));
  }
  // Badge grammar: cart count only, wishlist/account dot only,
  // home/categories never. Invalid data renders and claims nothing.
  _badge(it) {
    const b = it.badge;
    if (!b || typeof b !== "object") return null;
    if (it.id === "cart" && b.kind === "count") {
      if (!Number.isInteger(b.value) || b.value < 0) return null;
      return { kind: "count", value: b.value };
    }
    if ((it.id === "wishlist" || it.id === "account") && b.kind === "dot")
      return { kind: "dot" };
    return null;
  }
  _phrase(it, badge) {
    if (typeof it.badgeLabel === "string" && it.badgeLabel.trim()
      && badge) return { text: it.badgeLabel, lang: this.locale };
    if (!badge) return null;
    if (badge.kind === "dot")
      return this._t(it.id === "wishlist"
        ? "nav.wishlist.dot" : "nav.account.dot");
    if (badge.value === 0) return this._t("nav.cart.empty");
    const cat = new Intl.PluralRules(this.locale).select(badge.value);
    const key = cat === "one" ? "nav.cart.count.one" : "nav.cart.count.other";
    const count = bzDig(bzGroup(badge.value), bzSys(this, "M", this.locale));
    return this._t(key, { count });
  }
  _render(first = false) {
    const items = this._validItems();
    const usable = items.length >= 3;
    const hasError = !usable && !!this.error
      && typeof this.errorLabel === "string" && !!this.errorLabel.trim();
    const state = usable ? "ready"
      : hasError ? "error"
      : this.loading ? "loading" : "empty";
    if (!this._built) {
      this.shadowRoot.innerHTML = `<style>${CSS}</style><div class="wrap"></div>`;
      this._wrap = this.shadowRoot.querySelector(".wrap");
      this._built = true;
      this._wrap.addEventListener("click", (e) => this._click(e));
      this._wrap.addEventListener("focusin", () => {
        if (this._scrollHidden) {
          this._scrollHidden = false; this._applyChrome();
        }
      });
    }
    const focusId = this.shadowRoot.activeElement?.dataset?.id;
    const w = this._wrap;
    w.lang = this.locale;
    if (state === "empty") {
      if (this._sig !== "empty") { w.innerHTML = ""; this._nodes.clear(); }
      this._sig = "empty";
      this.dataset.state = "empty";
      this._prevCount = null;
      return;
    }
    if (state === "error") {
      const sig = `error|${this.errorLabel}|${this.locale}`;
      if (this._sig !== sig) {
        w.innerHTML = `<div class="bar errbar" role="status">`
          + `${icon("error-cross", 20)}<span class="msg">`
          + `<bdi>${esc(this.errorLabel)}</bdi></span></div>`;
        this._nodes.clear();
      }
      this._sig = sig;
      this.dataset.state = "error";
      this._applyChrome();
      return;
    }
    if (state === "loading") {
      const name = this.label?.trim()
        ? { text: this.label, lang: this.locale } : this._t("nav.loading");
      const sig = `loading|${name.text}|${name.lang}`;
      if (this._sig !== sig) {
        w.innerHTML = `<div class="bar" aria-busy="true" `
          + `aria-label="${esc(name.text)}" lang="${name.lang}">`
          + `<ul class="skel" aria-hidden="true">`
          + Array.from({ length: 5 }, () =>
            `<li><span><span class="sk icn"></span>`
            + `<span class="sk lbl"></span></span></li>`).join("")
          + `</ul></div>`;
        this._nodes.clear();
      }
      this._sig = sig;
      this.dataset.state = "loading";
      this._applyChrome();
      return;
    }
    const name = this.label?.trim()
      ? { text: this.label, lang: this.locale } : this._t("nav.name");
    const sig = `ready|${name.text}|${name.lang}|${this.loading}`;
    if (this._sig !== sig) {
      w.innerHTML = `<nav class="bar" tabindex="-1" `
        + `aria-label="${esc(name.text)}" lang="${name.lang}"`
        + `${this.loading ? ' aria-busy="true"' : ""}><ul></ul></nav>`;
      this._nodes.clear();
    }
    this._sig = sig;
    this._patchItems(items, first);
    this.dataset.state = this.suppressed ? "suppressed"
      : this.keyboardOpen && this.mode === "fixed" ? "keyboard-open"
      : this._scrollHidden ? "scroll-hidden" : "ready";
    this._applyChrome();
    if (focusId && !this.shadowRoot.activeElement) {
      const el = this._nodes.get(focusId)?.querySelector(".item")
        || this.shadowRoot.querySelector(".item")
        || this.shadowRoot.querySelector("nav");
      el?.focus({ preventScroll: true });
    }
  }
  _applyChrome() {
    const bar = this._wrap?.querySelector(".bar");
    if (!bar) return;
    const fixed = this.mode === "fixed";
    const claimed = fixed && (this.suppressed || this.keyboardOpen);
    const containedClaim = !fixed && this.suppressed;
    bar.classList.toggle("suppressed", claimed || containedClaim);
    bar.classList.toggle("scroll-hidden",
      fixed && this._scrollHidden && !claimed);
    const inert = claimed || containedClaim;
    bar.inert = inert;
    if (inert) bar.setAttribute("aria-hidden", "true");
    else bar.removeAttribute("aria-hidden");
  }
  _itemHTML(it) {
    const cur = this.value === it.id;
    const glyph = cur ? `${GLYPH[it.id]}-fill`
      : it.icon === undefined || it.icon === GLYPH[it.id]
        ? GLYPH[it.id] : "generic";
    const hostLabel = typeof it.label === "string" && it.label.trim()
      ? { text: it.label, lang: this.locale }
      : this._t(`nav.${it.id}`);
    const badge = this._badge(it);
    const phrase = this._phrase(it, badge);
    const itemDisabled = it.disabled === true
      && typeof it.disabledReason === "string"
      && !!it.disabledReason.trim();
    const dis = itemDisabled || this.disabled;
    const href = !dis && hrefOk(it.href) ? it.href : null;
    let badgeHTML = "";
    if (badge?.kind === "count" && badge.value > 0)
      badgeHTML = `<span class="badge count" aria-hidden="true">`
        + `${badge.value > 99 ? "99+" : badge.value}</span>`;
    else if (badge?.kind === "dot")
      badgeHTML = `<span class="badge dot" aria-hidden="true"></span>`;
    const suffix = [
      phrase ? `<span class="vh" lang="${phrase.lang}">, `
        + `${esc(phrase.text)}</span>` : "",
      itemDisabled ? `<span class="vh">, `
        + `${esc(it.disabledReason)}</span>` : "",
    ].join("");
    const inner = `<span class="iw">${icon(glyph, 24)}${badgeHTML}</span>`
      + `<span class="lab" lang="${hostLabel.lang}">`
      + `<bdi>${esc(hostLabel.text)}</bdi>${suffix}</span>`;
    const cls = `item${cur ? " cur" : ""}`;
    const aria = `${cur ? ' aria-current="page"' : ""}`
      + `${dis ? ' aria-disabled="true"' : ""}`;
    return href
      ? `<a class="${cls}" data-id="${it.id}" href="${esc(href)}"${aria}>${inner}</a>`
      : `<button type="button" class="${cls}" data-id="${it.id}"${aria}>${inner}</button>`;
  }
  _patchItems(items, first) {
    const ul = this._wrap.querySelector("ul");
    if (!ul) return;
    const keep = new Set();
    let cartCount = null;
    items.forEach((it, idx) => {
      keep.add(it.id);
      let li = this._nodes.get(it.id);
      if (!li) { li = document.createElement("li"); this._nodes.set(it.id, li); }
      const html = this._itemHTML(it);
      if (li._html !== html) {
        const hadFocus = li.contains(this.shadowRoot.activeElement);
        li.innerHTML = html; li._html = html;
        if (hadFocus)
          li.querySelector(".item")?.focus({ preventScroll: true });
      }
      if (ul.children[idx] !== li)
        ul.insertBefore(li, ul.children[idx] ?? null);
      if (it.id === "cart") {
        const b = this._badge(it);
        cartCount = b?.kind === "count" ? b.value : null;
      }
    });
    for (const [id, li] of this._nodes)
      if (!keep.has(id)) { li.remove(); this._nodes.delete(id); }
    // Pop once on a rendered count increase: not on first paint,
    // decrease, same value, dot change or while suppressed/hidden.
    const pop = !first && this._prevCount !== null
      && cartCount !== null && cartCount > this._prevCount
      && document.visibilityState === "visible" && !this._reduced()
      && !this.suppressed && !this.keyboardOpen;
    if (pop) {
      if (this._scrollHidden) {
        this._scrollHidden = false; this._applyChrome();
      }
      const badge = this._nodes.get("cart")?.querySelector(".badge.count");
      if (badge && Date.now() >= this._popUntil) {
        this._popUntil = Date.now() + 240;
        badge.classList.add("pop");
        badge.addEventListener("animationend",
          () => badge.classList.remove("pop"), { once: true });
      }
    }
    this._prevCount = cartCount;
  }
  _scroll() {
    const y = window.scrollY || 0;
    const dy = y - this._lastY;
    this._lastY = y;
    if (this.mode !== "fixed" || !this.hideOnScroll || this.suppressed
      || this.keyboardOpen || this.loading) return;
    if (y < 240) {
      this._travel = 0;
      if (this._scrollHidden) {
        this._scrollHidden = false; this._applyChrome();
        this.dataset.state = "ready";
      }
      return;
    }
    this._travel = Math.sign(dy) === Math.sign(this._travel)
      ? this._travel + dy : dy;
    if (!this._scrollHidden && this._travel >= 64) {
      this._scrollHidden = true; this._travel = 0;
      this._applyChrome(); this.dataset.state = "scroll-hidden";
    } else if (this._scrollHidden && this._travel <= -24) {
      this._scrollHidden = false; this._travel = 0;
      this._applyChrome(); this.dataset.state = "ready";
    }
  }
  _click(e) {
    const item = e.target.closest(".item");
    if (!item) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey
      || e.button !== 0) return;
    const id = item.dataset.id;
    if (this.disabled || item.getAttribute("aria-disabled") === "true"
      || this.suppressed
      || (this.keyboardOpen && this.mode === "fixed")) {
      e.preventDefault(); return;
    }
    if (id === this.value) { e.preventDefault(); return; }
    const it = this._validItems().find((x) => x.id === id);
    const href = it && hrefOk(it.href) ? it.href : null;
    const ev = new CustomEvent("bz-nav-select", {
      bubbles: true, composed: true, cancelable: true,
      detail: { id, href, previousId: this.value },
    });
    if (!this.dispatchEvent(ev)) e.preventDefault();
  }
}
if (!customElements.get("bz-mobile-bottom-nav"))
  customElements.define("bz-mobile-bottom-nav", BzMobileBottomNav);
