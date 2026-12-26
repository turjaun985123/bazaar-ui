/**
 * bz-quantity-stepper - controlled integer quantity control for detail
 * buy box, cart line and added-state product card.
 * Honesty is structural: value and min are required host facts (absent
 * renders unavailable, never a substitute number); absent max means no
 * host-known cap, never an invented ceiling or stock claim. Bounds,
 * step grid and limit reasons are host-supplied only; nothing is
 * silently clamped, snapped or corrected - out-of-range and off-grid
 * values are stated with the binding reason and the host decides.
 * Controlled with pending: a user action emits a request; the host
 * echoes value (commit), sets pending + pending-value + pending-seq
 * synchronously (async confirm), or does nothing (paint reverts at end
 * of dispatch). Pending is never presented as confirmed. Zero removes
 * only where the host opted in with zero-action="remove" (never in
 * detail, never past a minimum above one, never by press-and-hold);
 * removal execution and undo are the host's. Limit buttons stay
 * focusable, aria-disabled, reason stated; entry is number-as-text.
 * variant: loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay; absent/unknown=default. Bangla unreviewed
 * (BN_REVIEWED=false): bn renders labelled English fallback unless the
 * host supplies reviewed strings. Zero emoji; every glyph is a custom
 * inline SVG icon by key. No network, no storage, no dependencies.
 */
const BN_REVIEWED = false;
const SIZES = ["card", "cart", "detail"]; const DESIGN_VARIANTS = ["loud-bazaar","premium-river","neo-brutal","rickshaw-art","swiss-grid","night-market","deal-machine","soft-clay"];
const MAX_REASONS = ["stock", "per-order", "per-customer", "seller", "promotion"];
const MIN_REASONS = ["minimum-order", "pack", "seller"];
/* bz-strings:begin */
const STRINGS = { en: {
quantity:"Quantity",bnFallback:"Bangla translation is in review; showing English.",
group:"Quantity for {label}",groupGeneric:"Quantity",
decrease:"Decrease quantity of {label}",decreaseGeneric:"Decrease quantity",
increase:"Increase quantity of {label}",increaseGeneric:"Increase quantity",
remove:"Remove {label} from cart",removeGeneric:"Remove from cart",
inputUnit:"Quantity for {label}, in {unit}",inputUnitGeneric:"Quantity, in {unit}",
inputPending:"Quantity for {label}, updating",inputPendingGeneric:"Quantity, updating",
unavailable:"Quantity unavailable",
unavailableGroup:"Quantity for {label} unavailable",
unavailableGeneric:"Quantity unavailable",
maxStock:"Only {max} available",maxPerOrder:"Limit {max} per order",
maxPerCustomer:"Limit {max} per customer",maxSeller:"Seller limit {max}",
maxPromotion:"Offer applies up to {max}",maxGeneric:"Maximum {max}",
minMinimumOrder:"Minimum order {min}",minPack:"Sold in packs of {step}",
minSeller:"Seller minimum {min}",minGeneric:"Minimum {min}",
errNotNumber:"Enter a whole number",
errBelowMin:"Minimum is {min}",
errBelowMinimumOrder:"Minimum order {min} - enter {min} or more",
errBelowPack:"Sold in packs of {step} - enter {min} or more",
errBelowSeller:"Seller minimum {min} - enter {min} or more",
errAboveMax:"Maximum is {max}",
errAboveStock:"Only {max} available - enter {max} or less",
errAbovePerOrder:"Limit {max} per order - enter {max} or less",
errAbovePerCustomer:"Limit {max} per customer - enter {max} or less",
errAboveSeller:"Seller limit {max} - enter {max} or less",
errAbovePromotion:"Offer applies up to {max} - enter {max} or less",
errOffGrid:"Order in multiples of {step}",
errOffGridPack:"Sold in packs of {step} - order in multiples of {step}",
warnAboveStock:"Only {max} available now - reduce quantity to {max} or less",
warnAbovePerOrder:"Limit is now {max} per order - reduce quantity to {max} or less",
warnAbovePerCustomer:"Limit is now {max} per customer - reduce quantity to {max} or less",
warnAboveSeller:"Seller limit is now {max} - reduce quantity to {max} or less",
warnAbovePromotion:"Offer now applies up to {max} - reduce quantity to {max} or less",
warnAboveGeneric:"Maximum is now {max} - reduce quantity to {max} or less",
warnBelowMinimumOrder:"Minimum order is now {min}",
warnBelowPack:"Now sold in packs of {step} - minimum is {min}",
warnBelowSeller:"Seller minimum is now {min}",
warnBelowGeneric:"Minimum is now {min}",
warnOffGrid:"Now sold in packs of {step} - choose {below} or {above}",
warnOffGridBelow:"Now sold in packs of {step} - choose {below}",
warnOffGridAbove:"Now sold in packs of {step} - choose {above}",
announceQty:"Quantity {value}",announceQtyBound:"Quantity {value}. {reason}.",
updating:"Updating quantity to {value}",updatingReason:"Updating quantity",
backTo:"Quantity back to {value}",
rejected:"Quantity back to {value}. {reason}",
rejectGeneric:"Quantity could not be updated" } };
/* bz-strings:end */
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
const ICONS = {
plus:'<path d="M12 5v14M5 12h14"/>',
minus:'<path d="M5 12h14"/>',
trash:'<path d="M4 6.5h16M9.5 6.5V4.5h5v2"/><path d="M6 6.5l1.1 12A2 2 0 0 0 9.1 20h5.8a2 2 0 0 0 2-1.5L18 6.5"/><path d="M10 10.5v6M14 10.5v6"/>',
"error-cross":'<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
"warning-triangle":'<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
"spinner-arc":'<path d="M12 4.4A7.6 7.6 0 1 1 4.4 12"/>'};
const icon = (k, s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[k]}</svg>`;
/* Alias block generated from the canonical token table (seat 85 s2.4):
   light var() fallbacks, dark media, explicit theme blocks. */
const TOK = [["surface","FFFDF7","1E1C1A"],["surface-muted","F0E7D3","272421"],
["surface-inset","EAE0C9","0F0E0C"],["text","1D2A23","F7ECDE"],
["text-muted","4C5A50","CDBFAC"],["border","D9CFB8","4B463F"],
["border-strong","776F5C","958A7A"],["primary-soft","DCEEE9","1E3438"],
["primary-text","06444A","41CBEB"],["warning","B87D0E","ED9913"],
["warning-text","7A4703","FFBD54"],["danger","B3261E","ED412B"],
["danger-text","9C1F18","FF8E80"],["danger-tint","F9E3DE","4E251E"],
["focus-inner","FFFFFF","0D1114"],["focus-ring","063F4A","A2D8FF"]];
const al = (i, v) => TOK.map((t) =>
  `--_${t[0]}:${v ? `var(--bz-${t[0]},#${t[i]})` : "#" + t[i]};`).join("");
const CSS = `:host{${al(1,1)}--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;--_radius-pill:var(--bz-radius-pill,999px);--_sp1:var(--bz-space-1,0.125rem);--_sp2:var(--bz-space-2,0.25rem);--_sp3:var(--bz-space-3,0.375rem);--_sp4:var(--bz-space-4,0.5rem);--_sp5:var(--bz-space-5,0.75rem);--_sp6:var(--bz-space-6,1rem);--_h-min:var(--bz-control-h-min,max(44px,2.75rem));--_h:var(--bz-control-h,max(44px, 3rem));--_duration-1:var(--bz-duration-1,120ms);--_ease:var(--bz-ease-enter,cubic-bezier(0.2,0,0,1));--_period-spinner:var(--bz-period-spinner,900ms);--_ease-linear:var(--bz-ease-linear,linear);display:inline-block;color-scheme:light;font-family:var(--_font);color:var(--_text)}
@media(prefers-color-scheme:dark){:host{${al(2,1)}color-scheme:dark}}
:host([theme="dark"]){${al(2,0)}color-scheme:dark}:host([theme="light"]){${al(1,0)}color-scheme:light}
*{box-sizing:border-box}[hidden]{display:none!important}
.wrap{display:inline-block;max-inline-size:100%}
.labrow{display:flex;align-items:baseline;justify-content:space-between;gap:var(--_sp4);margin-block-end:var(--_sp3)}
.lab{font-size:0.875rem;font-weight:600;line-height:1.4}
.labhint{font-size:0.8125rem;line-height:1.45;color:var(--_text-muted);text-align:end;unicode-bidi:plaintext}
.frame{display:inline-flex;align-items:stretch;max-inline-size:100%;min-block-size:var(--_h-min);border:1.5px solid var(--_border-strong);border-radius:var(--_radius-pill);background:var(--_surface);transition:border-color var(--_duration-1) var(--_ease)}
.wrap.detail .frame{min-block-size:var(--_h)}
.frame.invalid{border-color:var(--_danger);box-shadow:inset 0 0 0 .5px var(--_danger)}
.frame.warn{border-color:var(--_warning);box-shadow:inset 0 0 0 .5px var(--_warning)}
.frame.focused{border-color:var(--_focus-ring);box-shadow:0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring)}
.frame.invalid.focused{box-shadow:inset 0 0 0 .5px var(--_danger),0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring)}
.frame.warn.focused{box-shadow:inset 0 0 0 .5px var(--_warning),0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring)}
.frame.disabled{background:var(--_surface-muted);border-color:var(--_border)}
.frame.readonly{background:var(--_surface-inset);border-width:1px}
.frame.unavail{border-style:dashed;background:var(--_surface-inset);align-items:center;justify-content:center;min-inline-size:136px;padding-inline:var(--_sp6)}
.wrap.detail .frame.unavail{min-inline-size:152px}
.unavailtext{font-size:0.875rem;line-height:1.45;color:var(--_text-muted);text-align:center;padding-block:var(--_sp4)}
button{flex:none;width:44px;min-height:44px;border:0;padding:0;display:grid;place-items:center;background:transparent;color:var(--_text);cursor:pointer;font:inherit;transition:background-color var(--_duration-1) var(--_ease),color var(--_duration-1) var(--_ease)}
.wrap.detail button{width:48px;min-height:48px}
button.dec{border-start-start-radius:var(--_radius-pill);border-end-start-radius:var(--_radius-pill)}
button.inc{border-start-end-radius:var(--_radius-pill);border-end-end-radius:var(--_radius-pill)}
button[aria-disabled="true"]{color:var(--_text-muted);cursor:not-allowed}
button:disabled{color:var(--_text-muted);cursor:not-allowed}
@media(hover:hover) and (pointer:fine){
.frame:not(.disabled,.readonly,.unavail):hover{border-color:color-mix(in srgb,var(--_border-strong) 55%,var(--_text))}
button:hover:not(:disabled,[aria-disabled="true"]){background:var(--_primary-soft);color:var(--_primary-text)}
button.remove:hover:not(:disabled,[aria-disabled="true"]){background:var(--_danger-tint);color:var(--_danger-text)}
button:active:not(:disabled,[aria-disabled="true"]){background:color-mix(in srgb,var(--_primary-soft) 78%,var(--_primary-text));color:var(--_primary-text)}
button.remove:active:not(:disabled,[aria-disabled="true"]){background:var(--_danger-tint);color:var(--_danger-text)}}
button:focus-visible{outline:none;box-shadow:inset 0 0 0 2px var(--_focus-inner),inset 0 0 0 5px var(--_focus-ring)}
.seg{display:flex;align-items:center;justify-content:center;gap:var(--_sp2);background:var(--_surface-inset);box-shadow:inset 1px 0 0 var(--_border),inset -1px 0 0 var(--_border);padding-inline:var(--_sp3);min-inline-size:48px}
.wrap.detail .seg{min-inline-size:56px}
.frame.readonly .seg{box-shadow:none;border-radius:var(--_radius-pill)}
.frame.disabled .seg{background:var(--_surface-muted)}
input{border:0;background:transparent;color:var(--_text);font:inherit;font-size:1rem;font-weight:600;line-height:1.4;letter-spacing:0;text-align:center;font-variant-numeric:tabular-nums lining-nums;field-sizing:content;min-inline-size:2ch;max-inline-size:100%;padding:0}
input:focus-visible{outline:none}
input:disabled{color:var(--_text-muted)}
input.pending{color:var(--_text-muted)}
.unit{font-size:0.8125rem;color:var(--_text-muted);white-space:nowrap}
.spin{flex:none;display:grid;place-items:center;width:16px;height:16px;color:var(--_text-muted)}
.spin svg{animation:bzspin var(--_period-spinner) var(--_ease-linear) infinite}
.wrap[data-paused="true"] .spin svg{animation-play-state:paused}
.spin.reserve{visibility:hidden}.spin.reserve svg{animation:none}
@keyframes bzspin{to{transform:rotate(360deg)}}
.below{margin-block-start:var(--_sp3)}
.below.reserve{min-block-size:20px}
.msg{display:flex;gap:var(--_sp3);align-items:flex-start;margin:0;font-size:0.875rem;font-weight:500;line-height:1.45}
.msg svg{flex:none;margin-block-start:var(--_sp1)}
.msg.err{color:var(--_danger-text)}.msg.warn{color:var(--_warning-text)}
.hints{display:flex;flex-wrap:wrap;gap:var(--_sp1) var(--_sp5)}
.hint{font-size:0.8125rem;line-height:1.45;color:var(--_text-muted);unicode-bidi:plaintext}
.bn{margin:var(--_sp2) 0 0;font-size:0.75rem;line-height:1.45;color:var(--_text-muted)}
.wrap.bnText .lab,.wrap.bnText .labhint,.wrap.bnText .hint,.wrap.bnText .msg,.wrap.bnText .unavailtext{line-height:1.6}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media(prefers-reduced-motion:reduce){:host{--_duration-1:0ms}.spin svg{animation:none}button,.frame{transition:none}}
:host([motion="reduce"]){--_duration-1:0ms}:host([motion="reduce"]) .spin svg{animation:none}
@media(forced-colors:active){
.frame,.frame.disabled,.frame.readonly{background:Field;border-color:ButtonBorder;color:FieldText}
.frame.invalid,.frame.warn{border-width:2px;box-shadow:none}
.frame.unavail{background:Canvas;border-color:CanvasText}
button{background:ButtonFace;color:ButtonText}
button[aria-disabled="true"],button:disabled{color:GrayText}
.seg{background:Field;box-shadow:none}
input{color:FieldText}input:disabled{color:GrayText}
.frame.focused{box-shadow:none;outline:3px solid Highlight;outline-offset:2px}
button:focus-visible{box-shadow:none;outline:3px solid Highlight;outline-offset:-3px}
.lab,.labhint,.hint,.msg,.bn,.unavailtext,.unit,.spin{color:CanvasText}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
.unit{overflow:hidden;text-overflow:ellipsis;min-inline-size:0;max-inline-size:100%}
/* Design variants: .wrap[data-variant] marker; default above unchanged. */
.wrap{--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-peach:#FFD9B8;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-clay-pale2:#FFE3CF;--_v-mint:#E8F7EE;--_v-rose:#FDE8EC;--_v-mint-deep:#BFE0D6;--_v-amber-dark:#E08A00;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;--_v-amber-soft:#FFE3B3;--_v-teal-soft:#C7F0EA;--_v-peach-soft:#FFD9C7;--_v-gold-pale:#FFF3CF;--_v-gold2:#FFE0A1;--_v-marigold-soft:#F7C65C;--_v-sand:#FFE7CF;--_accent:var(--bz-accent,#F0A202);}
.wrap.dv{position:relative;padding:var(--_sp5);border-radius:20px;box-shadow:0 20px 44px color-mix(in srgb,var(--_v-ink) 28%,transparent)}
.wrap.dv .lab{font-size:1rem;font-weight:800;letter-spacing:-.01em}
.wrap.dv.detail .lab{font-size:1.0625rem}
.wrap.dv .frame{min-block-size:52px;border-width:2px;transition:none}
.wrap.dv.detail .frame{min-block-size:58px}
.wrap.dv .seg{min-inline-size:56px;box-shadow:none}
.wrap.dv.detail .seg{min-inline-size:64px}
.wrap.dv input{font-size:1.125rem;font-weight:800}
.wrap.dv.detail input{font-size:1.25rem}
.wrap.dv button{transition:transform var(--_duration-1) var(--_ease)}
.wrap.dv button:active:not(:disabled,[aria-disabled="true"]){transform:scale(.95)}
.wrap.dv .hint{font-weight:600}
.wrap.dv-loud-bazaar{background:var(--_v-cream);color:var(--_text);border:2px solid var(--_primary-text);border-radius:28px 28px 16px 16px}
.wrap.dv-loud-bazaar .lab{color:var(--_v-red);text-transform:uppercase;letter-spacing:.03em}
.wrap.dv-loud-bazaar .labhint{padding:var(--_sp1) var(--_sp3);border-radius:999px;background:var(--_v-amber-soft);color:var(--_danger-text);font-weight:800}
.wrap.dv-loud-bazaar .frame{background:var(--_v-paper);border-color:var(--_primary-text);border-radius:26px 26px 14px 14px;box-shadow:0 6px 0 var(--_v-marigold)}
.wrap.dv-loud-bazaar button.dec{background:var(--_v-gold-soft);color:var(--_danger-text);border-radius:24px 0 0 12px}
.wrap.dv-loud-bazaar button.inc{background:linear-gradient(135deg,var(--_accent),var(--_v-amber-dark));color:var(--_v-ink);border-radius:0 24px 12px 0}
.wrap.dv-loud-bazaar .seg{background:linear-gradient(180deg,var(--_v-teal-soft),var(--_v-mint-deep))}
.wrap.dv-loud-bazaar input{color:var(--_primary-text)}
.wrap.dv-loud-bazaar .unit{color:var(--_danger-text);font-weight:700}
.wrap.dv-loud-bazaar .hint{color:var(--_primary-text)}
.wrap.dv-loud-bazaar .spin{color:var(--_danger-text)}
.wrap.dv-premium-river{background:color-mix(in srgb,var(--_primary-text) 76%,var(--_v-night));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_accent) 45%,transparent);border-radius:8px}
.wrap.dv-premium-river .lab{font-family:serif;font-weight:400;font-size:1.25rem;letter-spacing:0;color:var(--_v-cream)}
.wrap.dv-premium-river.detail .lab{font-size:1.375rem}
.wrap.dv-premium-river .labhint{color:var(--_accent);text-transform:uppercase;letter-spacing:.14em;font-size:.6875rem;font-weight:700}
.wrap.dv-premium-river .frame{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 50%,transparent);border-radius:4px}
.wrap.dv-premium-river button.dec{background:transparent;color:var(--_accent);border-inline-end:1px solid color-mix(in srgb,var(--_accent) 35%,transparent);border-radius:3px 0 0 3px}
.wrap.dv-premium-river button.inc{background:var(--_accent);color:var(--_v-ink);border-radius:0 3px 3px 0}
.wrap.dv-premium-river .seg{background:transparent}
.wrap.dv-premium-river input{font-family:serif;font-weight:400;font-size:1.25rem;color:var(--_v-cream)}
.wrap.dv-premium-river .unit{color:var(--_accent);text-transform:uppercase;letter-spacing:.1em;font-size:.6875rem}
.wrap.dv-premium-river .hint,.wrap.dv-premium-river .bn{color:color-mix(in srgb,var(--_v-cream) 74%,var(--_primary-text))}
.wrap.dv-premium-river .msg.err{color:var(--_v-pink-soft)}
.wrap.dv-premium-river .msg.warn{color:var(--_v-gold2)}
.wrap.dv-premium-river .spin{color:var(--_accent)}
.wrap.dv-premium-river .unavailtext{color:var(--_v-cream)}
.wrap.dv-neo-brutal{background:var(--_v-paper);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:8px 8px 0 var(--_v-ink)}
.wrap.dv-neo-brutal .lab{text-transform:uppercase;font-weight:900;letter-spacing:.04em}
.wrap.dv-neo-brutal .labhint{padding:var(--_sp1) var(--_sp3);background:var(--_v-pink-soft);border:2px solid var(--_v-ink);color:var(--_v-ink);font-weight:800;transform:rotate(-2deg)}
.wrap.dv-neo-brutal .frame{background:var(--_v-paper);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink)}
.wrap.dv-neo-brutal button.dec{background:var(--_v-yellow);color:var(--_v-ink);border-radius:0}
.wrap.dv-neo-brutal button.inc{background:var(--_v-pink);color:var(--_v-cream);border-radius:0}
.wrap.dv-neo-brutal .seg{background:var(--_v-blue-soft);border-inline:3px solid var(--_v-ink)}
.wrap.dv-neo-brutal input{color:var(--_v-ink);font-weight:900}
.wrap.dv-neo-brutal .unit{color:var(--_v-ink);text-transform:uppercase;font-weight:800}
.wrap.dv-neo-brutal .hint{padding:var(--_sp1) var(--_sp3);background:var(--_v-green-soft);border:2px solid var(--_v-ink);color:var(--_v-ink);font-weight:800}
.wrap.dv-neo-brutal .msg.err{color:var(--_v-red)}
.wrap.dv-neo-brutal .msg.warn{color:var(--_v-amber-dark)}
.wrap.dv-neo-brutal .frame.unavail{background:var(--_v-lilac-soft)}
.wrap.dv-neo-brutal .spin{color:var(--_v-ink)}
.wrap.dv-rickshaw-art{background:linear-gradient(180deg,var(--_v-paper),var(--_v-mint));color:var(--_text);border:2px solid color-mix(in srgb,var(--_v-green) 45%,transparent);border-radius:20px;padding-block-start:calc(var(--_sp5) + var(--_sp5))}
.wrap.dv-rickshaw-art::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:12px;border-radius:18px 18px 0 0;background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_primary-text) 78px 104px)}
.wrap.dv-rickshaw-art .lab{color:var(--_v-green-dark)}
.wrap.dv-rickshaw-art .labhint{color:var(--_v-red);font-weight:800}
.wrap.dv-rickshaw-art .frame{background:var(--_v-gold-pale);border:3px dashed color-mix(in srgb,var(--_v-green) 55%,transparent);border-radius:16px}
.wrap.dv-rickshaw-art button.dec{background:var(--_v-green);color:var(--_v-cream);border-radius:12px 0 0 12px;box-shadow:inset 0 0 0 2px var(--_v-gold)}
.wrap.dv-rickshaw-art button.inc{background:var(--_v-red);color:var(--_v-cream);border-radius:0 12px 12px 0;box-shadow:inset 0 0 0 2px var(--_v-gold-soft)}
.wrap.dv-rickshaw-art .seg{background:radial-gradient(circle at 50% 38%,var(--_v-gold-pale),var(--_v-gold2))}
.wrap.dv-rickshaw-art input{color:var(--_v-green-dark)}
.wrap.dv-rickshaw-art .unit{color:var(--_v-red);font-weight:700}
.wrap.dv-rickshaw-art .hint{color:var(--_v-green-dark)}
.wrap.dv-rickshaw-art .spin{color:var(--_v-green)}
.wrap.dv-swiss-grid{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-block-start:8px solid var(--_v-swiss);border-radius:0;box-shadow:none}
.wrap.dv-swiss-grid .lab{font-size:1.0625rem;letter-spacing:-.02em}
.wrap.dv-swiss-grid .labhint{color:var(--_v-swiss);text-transform:uppercase;letter-spacing:.1em;font-size:.75rem;font-weight:800}
.wrap.dv-swiss-grid .frame{background:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:0}
.wrap.dv-swiss-grid button.dec{background:var(--_v-grey);color:var(--_v-ink);border-inline-end:2px solid var(--_v-ink);border-radius:0}
.wrap.dv-swiss-grid button.inc{background:var(--_v-swiss);color:var(--_v-cream);border-radius:0}
.wrap.dv-swiss-grid .seg{background:var(--_v-paper)}
.wrap.dv-swiss-grid input{color:var(--_v-ink);letter-spacing:-.02em}
.wrap.dv-swiss-grid .unit{color:var(--_v-swiss);text-transform:uppercase;font-weight:800}
.wrap.dv-swiss-grid .hint{color:var(--_v-ink);text-transform:uppercase;letter-spacing:.06em;font-size:.75rem}
.wrap.dv-swiss-grid .msg.err{color:var(--_v-swiss)}
.wrap.dv-swiss-grid .frame.warn{background:var(--_v-rose)}
.wrap.dv-swiss-grid .spin{color:var(--_v-swiss)}
.wrap.dv-night-market{background:linear-gradient(150deg,var(--_v-night),var(--_v-indigo));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 48%,transparent);border-radius:24px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 36%,transparent),0 22px 48px color-mix(in srgb,var(--_v-magenta) 30%,transparent)}
.wrap.dv-night-market .lab{background:linear-gradient(90deg,var(--_v-lilac),var(--_v-magenta));-webkit-background-clip:text;background-clip:text;color:transparent}
.wrap.dv-night-market .labhint{color:var(--_v-lilac);text-transform:uppercase;letter-spacing:.12em;font-size:.75rem;font-weight:800}
.wrap.dv-night-market .frame{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_v-cream) 18%,transparent);border-radius:16px}
.wrap.dv-night-market button.dec{background:color-mix(in srgb,var(--_v-cream) 8%,transparent);color:var(--_v-lilac);border-radius:14px 0 0 14px}
.wrap.dv-night-market button.inc{background:linear-gradient(135deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream);border-radius:0 14px 14px 0;box-shadow:0 10px 24px color-mix(in srgb,var(--_v-magenta) 42%,transparent)}
.wrap.dv-night-market .seg{background:transparent}
.wrap.dv-night-market input{color:var(--_v-cream)}
.wrap.dv-night-market .unit{color:var(--_v-lilac);font-weight:700}
.wrap.dv-night-market .hint,.wrap.dv-night-market .bn{color:color-mix(in srgb,var(--_v-cream) 72%,var(--_v-violet))}
.wrap.dv-night-market .msg.err{color:var(--_v-pink-soft)}
.wrap.dv-night-market .msg.warn{color:var(--_v-gold2)}
.wrap.dv-night-market .spin{color:var(--_v-lilac)}
.wrap.dv-night-market .unavailtext{color:var(--_v-cream)}
.wrap.dv-deal-machine{background:var(--_v-cream2);color:var(--_v-ink);border:1px solid var(--_v-sand);border-radius:12px;padding:var(--_sp4)}
.wrap.dv-deal-machine .lab{text-transform:uppercase;font-style:italic;font-weight:900}
.wrap.dv-deal-machine .labhint{padding:var(--_sp1) var(--_sp3);border-radius:999px;background:var(--_v-marigold-soft);color:var(--_v-ink);font-weight:900}
.wrap.dv-deal-machine .frame{background:var(--_v-paper);border:2px solid var(--_v-orange);border-radius:10px;box-shadow:0 8px 18px color-mix(in srgb,var(--_v-orange) 22%,transparent)}
.wrap.dv-deal-machine button.dec{background:var(--_v-peach);color:var(--_v-orange);border-radius:8px 0 0 8px}
.wrap.dv-deal-machine button.inc{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));color:var(--_v-cream);border-radius:0 8px 8px 0}
.wrap.dv-deal-machine .seg{background:var(--_v-peach-soft);min-inline-size:52px}
.wrap.dv-deal-machine input{color:var(--_v-ink);font-weight:900;font-style:italic}
.wrap.dv-deal-machine .unit{color:var(--_v-orange);text-transform:uppercase;font-weight:800}
.wrap.dv-deal-machine .hint{color:var(--_v-orange);font-weight:700}
.wrap.dv-deal-machine .msg.err{color:var(--_v-red)}
.wrap.dv-deal-machine .msg.warn{color:var(--_v-amber-dark)}
.wrap.dv-deal-machine .spin{color:var(--_v-orange)}
.wrap.dv-soft-clay{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border:1px solid var(--_v-clay-pale);border-radius:32px;box-shadow:0 20px 40px color-mix(in srgb,var(--_v-clay) 22%,transparent)}
.wrap.dv-soft-clay .lab{color:var(--_v-clay-ink)}
.wrap.dv-soft-clay .labhint{color:var(--_v-clay);font-weight:700}
.wrap.dv-soft-clay .frame{background:var(--_v-paper);border:1px solid var(--_v-clay-pale);border-radius:999px;box-shadow:inset 0 6px 14px color-mix(in srgb,var(--_v-clay) 14%,transparent)}
.wrap.dv-soft-clay button.dec{background:var(--_v-clay-pale);color:var(--_v-clay);border-radius:999px 0 0 999px}
.wrap.dv-soft-clay button.inc{background:var(--_v-clay-ink);color:var(--_v-clay-bg);border-radius:0 999px 999px 0}
.wrap.dv-soft-clay .seg{background:linear-gradient(150deg,var(--_v-clay-pale2),color-mix(in srgb,var(--_v-clay-soft) 55%,var(--_v-cream)));box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-cream) 62%,transparent)}
.wrap.dv-soft-clay input{color:var(--_v-clay-ink)}
.wrap.dv-soft-clay .unit{color:var(--_v-clay);font-weight:700}
.wrap.dv-soft-clay .hint{color:color-mix(in srgb,var(--_v-clay-ink) 74%,var(--_v-clay-bg))}
.wrap.dv-soft-clay .msg.err{color:var(--_v-red)}
.wrap.dv-soft-clay .msg.warn{color:var(--_v-amber-dark)}
.wrap.dv-soft-clay .spin{color:var(--_v-clay)}
.wrap.dv button.remove{background:var(--_danger-tint);color:var(--_danger-text)}
.wrap.dv button[aria-disabled="true"],.wrap.dv button:disabled{opacity:.45;cursor:not-allowed}
.wrap.dv input.pending{opacity:.55}
.wrap.dv .frame.invalid{border-color:var(--_danger);box-shadow:inset 0 0 0 1px var(--_danger)}
.wrap.dv .frame.warn{border-color:var(--_warning);box-shadow:inset 0 0 0 1px var(--_warning)}
.wrap.dv .frame.focused{border-color:var(--_focus-ring);box-shadow:0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring)}
.wrap.dv .frame.disabled{background:var(--_surface-muted);border-color:var(--_border);box-shadow:none}
.wrap.dv .frame.disabled button,.wrap.dv .frame.disabled .seg{background:transparent;box-shadow:none}
.wrap.dv .frame.readonly{background:var(--_surface-inset);box-shadow:none}
.wrap.dv .frame.readonly .seg{background:transparent}
.wrap.dv .frame.readonly input{color:var(--_text)}
.wrap.dv .frame.unavail{border-style:dashed}
.wrap.dv button:focus-visible{outline:3px solid var(--_v-amber-dark);outline-offset:2px;box-shadow:none}
.wrap.dv input:focus-visible{outline:3px solid var(--_v-amber-dark);outline-offset:2px}
.wrap.dv-premium-river button:focus-visible,.wrap.dv-premium-river input:focus-visible{outline:3px solid var(--_accent);outline-offset:2px}
.wrap.dv-night-market button:focus-visible,.wrap.dv-night-market input:focus-visible{outline:3px solid var(--_v-lilac);outline-offset:2px}
@media(prefers-reduced-motion:reduce){.wrap.dv button{transition:none}.wrap.dv button:active:not(:disabled,[aria-disabled="true"]){transform:none}}
:host([motion="reduce"]) .wrap.dv button{transition:none}
:host([motion="reduce"]) .wrap.dv button:active:not(:disabled,[aria-disabled="true"]){transform:none}
@media(forced-colors:active){.wrap.dv,.wrap.dv .frame,.wrap.dv .seg{background:Canvas;color:CanvasText;border-color:CanvasText;box-shadow:none}.wrap.dv::before{display:none}.wrap.dv .lab,.wrap.dv .labhint,.wrap.dv .hint,.wrap.dv .msg,.wrap.dv .bn,.wrap.dv .unavailtext,.wrap.dv .unit,.wrap.dv .spin{background:none;color:CanvasText}.wrap.dv button{background:ButtonFace;color:ButtonText;box-shadow:none}.wrap.dv input{color:FieldText}.wrap.dv button:focus-visible,.wrap.dv input:focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
`;
const kebab = (k) => k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
const camel = (a) => a.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const ATTRS = [
"entity-id","label","value","min","max","step",
"min-reason","max-reason","zero-action","size","unit-label","confirm",
"pending","pending-value","pending-seq","error","disabled","readonly",
"name","numerals","max-digits","locale","motion","theme","variant",
"label-quantity","label-bn-fallback","label-group","label-group-generic","label-decrease","label-decrease-generic",
"label-increase","label-increase-generic","label-remove","label-remove-generic","label-input-unit","label-input-unit-generic",
"label-input-pending","label-input-pending-generic","label-unavailable","label-unavailable-group","label-unavailable-generic","label-max-stock",
"label-max-per-order","label-max-per-customer","label-max-seller","label-max-promotion","label-max-generic","label-min-minimum-order",
"label-min-pack","label-min-seller","label-min-generic","label-err-not-number","label-err-below-min","label-err-below-minimum-order",
"label-err-below-pack","label-err-below-seller","label-err-above-max","label-err-above-stock","label-err-above-per-order","label-err-above-per-customer",
"label-err-above-seller","label-err-above-promotion","label-err-off-grid","label-err-off-grid-pack","label-warn-above-stock","label-warn-above-per-order",
"label-warn-above-per-customer","label-warn-above-seller","label-warn-above-promotion","label-warn-above-generic","label-warn-below-minimum-order","label-warn-below-pack",
"label-warn-below-seller","label-warn-below-generic","label-warn-off-grid","label-warn-off-grid-below","label-warn-off-grid-above","label-announce-qty",
"label-announce-qty-bound","label-updating","label-updating-reason","label-back-to","label-rejected","label-reject-generic"];
const BOOLS = new Set(["pending","disabled","readonly"]);
const NUMS = new Set(["value","min","max","step","pendingValue","pendingSeq","maxDigits"]);
class BzQuantityStepper extends HTMLElement {
  static formAssociated = true;
  static get observedAttributes() { return ATTRS; }
  constructor() {
    super();
    this.attachShadow({ mode: "open", delegatesFocus: true });
    try { this._internals = this.attachInternals(); } catch { this._internals = null; }
    this._built = false; this._strings = null; this._seq = 0;
    this._optimistic = null; this._entryError = null; this._dirty = false;
    this._everPending = false; this._hold = null; this._suppressClick = 0;
    this._annTimer = 0; this._limitAt = 0; this._snap = null;
    this._dismissedError = undefined; this._warnKey = null;
    this._formDisabled = false; this._initial = undefined;
    this._iconKey = { dec: null, inc: null, msg: null };
    this._off = false; this._hiddenDoc = false;
    this._onVis = () => { this._hiddenDoc = document.hidden; this._pause(); };
    for (const p of [...ATTRS.map(camel), "strings"])
      if (Object.prototype.hasOwnProperty.call(this, p)) {
        const v = this[p]; delete this[p]; this[p] = v;
      }
  }
  connectedCallback() {
    if (this._initial === undefined) this._initial = this.getAttribute("value");
    if (!this._built) this._build();
    document.addEventListener("visibilitychange", this._onVis);
    if (!this._io && typeof IntersectionObserver !== "undefined") {
      this._off = true; /* paused until the observer first reports */
      this._io = new IntersectionObserver((es) => {
        this._off = !es[0]?.isIntersecting;
        this._pause();
      });
      this._io.observe(this);
    }
    this._hiddenDoc = document.hidden;
    this._pause();
    this._render();
    this._snap = this._snapshot();
    const mm = this._m(), w = this._warning(mm);
    this._warnKey = w ? w.key + ":" + mm.value + ":" + mm.effMax + ":" + mm.min : null;
  }
  disconnectedCallback() {
    this._stopHold(); clearTimeout(this._annTimer);
    this._io?.disconnect(); this._io = null;
    document.removeEventListener("visibilitychange", this._onVis);
  }
  _pause() {
    if (this.$) this.$.wrap.dataset.paused = String(this._off || this._hiddenDoc);
  }
  attributeChangedCallback(name) {
    if (!this._built) return;
    this._render();
    if (["value","pending","pending-value","pending-seq","error"].includes(name))
      queueMicrotask(() => this._checkResolution());
  }
  formResetCallback() {
    this._entryError = null; this._dirty = false;
    if (this._initial === null || this._initial === undefined)
      this.removeAttribute("value");
    else this.setAttribute("value", this._initial);
    if (this._built) this._render();
  }
  formDisabledCallback(d) { this._formDisabled = !!d; if (this._built) this._render(); }
  get strings() { return this._strings; }
  set strings(v) {
    this._strings = v && typeof v === "object" ? v : null;
    if (this._built) this._render();
  }
  get atMin() { const m = this._m(); return !m.unavailable && m.display <= m.min; }
  get atMax() { const m = this._m();
    return !m.unavailable && m.effMax !== null && m.display >= m.effMax; }
  get effectiveMax() { return this._m().effMax; }
  get validity() { return this._m().validity; }
  focus(options) {
    if (this._built && !this.$.input.hidden && !this.$.input.disabled)
      this.$.input.focus(options);
    else super.focus(options);
  }
  stepUp() { this._step(1, "increment"); }
  stepDown() { this._step(-1, "decrement"); }
  g(a) { return this.getAttribute(a); }
  _int(a) {
    const v = this.g(a);
    if (v === null) return { present: false, valid: false, value: null };
    const t = v.trim();
    return /^-?\d+$/.test(t) && Number.isSafeInteger(+t)
      ? { present: true, valid: true, value: +t }
      : { present: true, valid: false, value: null };
  }
  _sys() {
    /* Quantity is a count beside money: Latin default, host may select
       Bengali digits with numerals="beng" (spec 13.4, conflict C10). */
    return bzSys(this, "M", bzLocale(this));
  }
  _fmt(n, grouped) {
    return bzDig(grouped ? bzGroup(n) : String(n), this._sys());
  }
  _t(key, vars = {}) {
    let tpl = STRINGS.en[key] || key;
    const ph = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
    const attr = this.g("label-" + kebab(key));
    const prop = this._strings?.[key];
    for (const o of [prop, attr])
      if (typeof o === "string" && o.trim() && ph(o) === ph(tpl)) tpl = o;
    return tpl.replace(/\{(\w+)\}/g, (_, x) => vars[x] ?? "");
  }
  _vars(m, extra = {}) {
    return { label: this.g("label") || "", unit: this.g("unit-label") || "",
      min: m.min === null ? "" : this._fmt(m.min, true),
      max: m.effMax === null ? "" : this._fmt(m.effMax, true),
      step: this._fmt(m.step, true),
      value: m.value === null ? "" : this._fmt(m.value, false), ...extra };
  }
  _m() {
    const sizeRaw = this.g("size"), zeroRaw = this.g("zero-action");
    const value = this._int("value"), min = this._int("min"),
      max = this._int("max"), stepI = this._int("step");
    let code = null;
    if (sizeRaw !== null && !SIZES.includes(sizeRaw)) code = "unknown-size";
    else if (zeroRaw !== null && !["none","remove"].includes(zeroRaw))
      code = "unknown-zero-action";
    else if (stepI.present && (!stepI.valid || stepI.value < 1))
      code = "step-invalid";
    else if ((min.present && !min.valid) || (max.present && !max.valid) ||
      (value.present && !value.valid)) code = "bound-not-integer";
    else if ((min.valid && min.value < 0) || (max.valid && max.value < 0) ||
      (value.valid && value.value < 0)) code = "bound-negative";
    else if (min.valid && max.valid && min.value > max.value)
      code = "min-above-max";
    else if (zeroRaw === "remove" && min.valid && min.value > 1)
      code = "remove-with-minimum";
    const size = SIZES.includes(sizeRaw) ? sizeRaw : "cart";
    const zeroInDetail = zeroRaw === "remove" && size === "detail" && !code;
    const zero = zeroRaw === "remove" && size !== "detail" ? "remove" : "none";
    const step = stepI.valid && stepI.value >= 1 ? stepI.value : 1;
    const unavailable = !!code || !value.present || !min.present;
    const effMax = !unavailable && max.present
      ? min.value + Math.floor((max.value - min.value) / step) * step : null;
    const pv = this._int("pending-value"), ps = this._int("pending-seq");
    const pending = !unavailable && this.hasAttribute("pending") && pv.valid &&
      pv.value >= 0 && !(ps.valid && ps.value < this._seq);
    const display = unavailable ? null
      : this._optimistic !== null ? this._optimistic
      : pending ? pv.value : value.value;
    let validity = "valid";
    if (code) validity = "data-error";
    else if (unavailable) validity = "unavailable";
    else if (this._entryError) validity = "entry-invalid";
    else if (effMax !== null && value.value > effMax) validity = "above-max";
    else if (value.value < min.value) validity = "below-min";
    else if ((value.value - min.value) % step !== 0) validity = "off-grid";
    return { code, zeroInDetail, size, zero, step, unavailable,
      value: value.valid ? value.value : null,
      min: min.valid ? min.value : null,
      max: max.valid ? max.value : null, effMax, pending,
      pendingValue: pending ? pv.value : null, display, validity,
      minReason: MIN_REASONS.includes(this.g("min-reason"))
        ? this.g("min-reason") : null,
      maxReason: MAX_REASONS.includes(this.g("max-reason"))
        ? this.g("max-reason") : null,
      disabled: this.hasAttribute("disabled") || this._formDisabled,
      readonly: this.hasAttribute("readonly") };
  }
  _maxHint(m) {
    if (m.max === null) return null;
    const key = { stock:"maxStock","per-order":"maxPerOrder",
      "per-customer":"maxPerCustomer",seller:"maxSeller",
      promotion:"maxPromotion" }[m.maxReason] || "maxGeneric";
    return this._t(key, this._vars(m));
  }
  _minHint(m) {
    const key = { "minimum-order":"minMinimumOrder",pack:"minPack",
      seller:"minSeller" }[m.minReason] || "minGeneric";
    return this._t(key, this._vars(m));
  }
  _grid(m, from, dir) {
    const k = (from - m.min) / m.step;
    return m.min + (dir > 0 ? Math.floor(k) + 1 : Math.ceil(k) - 1) * m.step;
  }
  _build() {
    this._built = true;
    this.shadowRoot.innerHTML = `<style>${CSS}</style>
<div class="wrap" id="wrap">
<div class="labrow" id="labrow"><span class="lab" id="lab"></span>
<span class="labhint" id="labhint"></span></div>
<div class="frame" id="frame" part="frame" role="group">
<button class="dec" id="dec" part="decrement" type="button"></button>
<div class="seg" id="seg"><input id="input" part="input" type="text"
inputmode="numeric" autocomplete="off" autocorrect="off"
autocapitalize="off" spellcheck="false" enterkeyhint="done" dir="ltr">
<span class="unit" id="unit" aria-hidden="true"></span>
<span class="spin" id="spin" aria-hidden="true">${icon("spinner-arc",16)}</span></div>
<button class="inc" id="inc" part="increment" type="button"></button>
<span class="unavailtext" id="unavailtext"></span></div>
<div class="below" id="below"><p class="msg" id="msg" part="message">
<span id="msgicon"></span><span id="msgtext"></span></p>
<div class="hints" id="hints" part="hint"><span class="hint" id="hintmin"></span>
<span class="hint" id="hintmax"></span><slot name="hint" id="hintslot"></slot></div></div>
<p class="bn" id="bn"></p><span class="sr" id="lockreason"></span>
<p class="sr" role="status" aria-live="polite" id="lv"></p>
<p class="sr" role="alert" id="al"></p></div>`;
    this.$ = {};
    for (const el of this.shadowRoot.querySelectorAll("[id]")) this.$[el.id] = el;
    const $ = this.$;
    $.dec.addEventListener("click", (e) => this._activate(-1, e));
    $.inc.addEventListener("click", (e) => this._activate(1, e));
    for (const [btn, dir] of [[$.dec,-1],[$.inc,1]]) {
      btn.addEventListener("pointerdown", (e) => this._press(dir, e));
      btn.addEventListener("keydown", (e) => {
        if (e.repeat && (e.key === "Enter" || e.key === " ")) e.preventDefault();
      });
    }
    for (const ev of ["pointerup","pointercancel","pointerleave"])
      this.shadowRoot.addEventListener(ev, () => this._stopHold());
    $.input.addEventListener("focus", () => {
      $.frame.classList.add("focused");
      requestAnimationFrame(() => { try { $.input.select(); } catch {} });
    });
    $.input.addEventListener("blur", () => {
      $.frame.classList.remove("focused");
      this._commitEntry("blur");
    });
    $.input.addEventListener("input", () => {
      this._dirty = true;
      $.input.size = Math.max(2, $.input.value.length);
      if (this._entryError) {
        const check = this._parseEntry($.input.value);
        if (check.ok && check.value !== null) {
          this._entryError = null; this._render();
        }
      }
    });
    $.input.addEventListener("keydown", (e) => this._inputKey(e));
  }
  _snapshot() {
    const m = this._m();
    return { pending: m.pending, pendingValue: m.pendingValue,
      value: m.value, error: this.g("error") };
  }
  _checkResolution() {
    if (!this._built || !this._snap) return;
    const prev = this._snap, now = this._snapshot();
    this._snap = now;
    const m = this._m();
    if (prev.pending && !now.pending && !m.unavailable) {
      if (now.error && now.error !== prev.error &&
          now.error !== this._dismissedError)
        this._say(this._t("rejected",
          this._vars(m, { reason: this._rejectText(m) })), true);
      else if (now.value !== prev.pendingValue)
        this._announceQty(m, now.value);
    } else if (!prev.pending && now.pending) {
      this._announceUpdating(m);
    }
    const warn = this._warning(m);
    const key = warn ? warn.key + ":" + m.value + ":" + m.effMax + ":" + m.min : null;
    if (key && key !== this._warnKey && !this._entryError)
      this._say(warn.text, false);
    this._warnKey = key;
  }
  _rejectText(m) {
    const raw = this.g("error");
    if (!raw || raw === this._dismissedError) return null;
    return STRINGS.en[raw] ? this._t(raw, this._vars(m)) : raw;
  }
  _warning(m) {
    if (m.unavailable) return null;
    if (m.effMax !== null && m.value > m.effMax) {
      const key = { stock:"warnAboveStock","per-order":"warnAbovePerOrder",
        "per-customer":"warnAbovePerCustomer",seller:"warnAboveSeller",
        promotion:"warnAbovePromotion" }[m.maxReason] || "warnAboveGeneric";
      return { key, text: this._t(key, this._vars(m)) };
    }
    if (m.value < m.min) {
      const key = { "minimum-order":"warnBelowMinimumOrder",
        pack:"warnBelowPack",seller:"warnBelowSeller" }[m.minReason]
        || "warnBelowGeneric";
      return { key, text: this._t(key, this._vars(m)) };
    }
    if ((m.value - m.min) % m.step !== 0) {
      const below = this._grid(m, m.value, -1), above = this._grid(m, m.value, 1);
      const hasBelow = below >= m.min,
        hasAbove = m.effMax === null || above <= m.effMax;
      const vars = this._vars(m, { below: this._fmt(below, true),
        above: this._fmt(above, true) });
      const key = hasBelow && hasAbove ? "warnOffGrid"
        : hasBelow ? "warnOffGridBelow" : "warnOffGridAbove";
      return { key, text: this._t(key, vars) };
    }
    return null;
  }
  _render() {
    if (!this._built) return;
    const $ = this.$, m = this._m(), locale = bzLocale(this);
    const bnFallback = locale === "bn" && !BN_REVIEWED && !this._strings;
    $.wrap.lang = bnFallback ? "en" : locale;
    $.wrap.classList.toggle("detail", m.size === "detail");
    $.wrap.classList.toggle("bnText", locale === "bn");
    const dv = DESIGN_VARIANTS.includes(this.g("variant"))
      ? this.g("variant") : null;
    $.wrap.dataset.variant = dv ?? "default";
    $.wrap.classList.toggle("dv", !!dv);
    for (const d of DESIGN_VARIANTS)
      $.wrap.classList.toggle("dv-" + d, d === dv);
    $.bn.hidden = !bnFallback;
    if (bnFallback) $.bn.textContent = this._t("bnFallback");
    if (m.pending) this._everPending = true;
    const label = this.g("label");
    const nameVars = this._vars(m);
    const groupName = label ? this._t("group", nameVars)
      : this._t("groupGeneric", nameVars);
    /* Host-visible state mirrors; data-error carries structured codes. */
    const state = m.unavailable ? "unavailable" : m.pending ? "pending"
      : this._entryError ? "entry-invalid" : m.validity !== "valid"
      ? m.validity : m.display <= m.min ? "at-min"
      : m.effMax !== null && m.display >= m.effMax ? "at-max" : "ready";
    if (this.dataset.state !== state) this.dataset.state = state;
    const code = m.code || (m.zeroInDetail ? "zero-remove-in-detail" : null);
    if (code) { if (this.dataset.error !== code) this.dataset.error = code; }
    else if (this.dataset.error) delete this.dataset.error;
    try {
      if (m.pending) this._internals?.states?.add("pending");
      else this._internals?.states?.delete("pending");
    } catch {}
    $.labrow.hidden = m.size !== "detail" || m.unavailable;
    $.lab.textContent = this._t("quantity", nameVars);
    $.frame.classList.toggle("unavail", m.unavailable);
    $.frame.classList.toggle("disabled", !m.unavailable && m.disabled);
    $.frame.classList.toggle("readonly", !m.unavailable && m.readonly);
    $.frame.classList.toggle("invalid", !!this._entryError && !m.unavailable);
    const warn = this._warning(m);
    const reject = m.unavailable ? null : this._rejectText(m);
    $.frame.classList.toggle("warn",
      !m.unavailable && !this._entryError && !!warn);
    if (m.pending) $.frame.setAttribute("aria-busy", "true");
    else $.frame.removeAttribute("aria-busy");
    $.unavailtext.hidden = !m.unavailable;
    $.dec.hidden = $.inc.hidden = m.unavailable || m.readonly;
    $.seg.hidden = m.unavailable;
    if (m.unavailable) {
      $.frame.setAttribute("aria-label", label
        ? this._t("unavailableGroup", nameVars)
        : this._t("unavailableGeneric", nameVars));
      $.unavailtext.textContent = this._t("unavailable", nameVars);
      $.labhint.textContent = ""; $.below.hidden = true;
      this._syncForm(m, null);
      return;
    }
    $.frame.setAttribute("aria-label", groupName);
    const removeArmed = m.zero === "remove" && m.min === 1 && m.display === 1;
    const decLimit = !removeArmed && m.display <= m.min;
    const incLimit = m.effMax !== null && m.display >= m.effMax;
    const iconSize = m.size === "detail" ? 20 : 18;
    const decIcon = removeArmed ? "trash" : "minus";
    if (this._iconKey.dec !== decIcon + iconSize) {
      this._iconKey.dec = decIcon + iconSize;
      $.dec.innerHTML = icon(decIcon, iconSize);
    }
    if (this._iconKey.inc !== "plus" + iconSize) {
      this._iconKey.inc = "plus" + iconSize;
      $.inc.innerHTML = icon("plus", iconSize);
    }
    $.dec.classList.toggle("remove", removeArmed);
    $.dec.setAttribute("aria-label", removeArmed
      ? (label ? this._t("remove", nameVars) : this._t("removeGeneric", nameVars))
      : (label ? this._t("decrease", nameVars)
        : this._t("decreaseGeneric", nameVars)));
    $.inc.setAttribute("aria-label", label
      ? this._t("increase", nameVars) : this._t("increaseGeneric", nameVars));
    for (const [btn, limit] of [[$.dec, decLimit], [$.inc, incLimit]]) {
      btn.disabled = m.disabled;
      if (limit && !m.disabled) btn.setAttribute("aria-disabled", "true");
      else btn.removeAttribute("aria-disabled");
    }
    if (removeArmed && m.pending && !m.disabled)
      $.dec.setAttribute("aria-disabled", "true");
    /* Input: patch in place; never overwrite uncommitted typed text. */
    const unit = m.size === "detail" ? this.g("unit-label") : null;
    $.input.disabled = m.disabled;
    $.input.readOnly = m.readonly;
    const md = this._int("max-digits");
    $.input.maxLength = md.valid && md.value >= 1 && md.value <= 9
      ? md.value : 7;
    $.input.classList.toggle("pending", m.pending);
    if (!this._dirty) {
      const text = this._fmt(m.display, true);
      if ($.input.value !== text) {
        const focused = this.shadowRoot.activeElement === $.input;
        $.input.value = text;
        if (focused) { try { $.input.select(); } catch {} }
      }
      $.input.size = Math.max(2, text.length);
    }
    $.input.setAttribute("aria-label", m.pending
      ? (label ? this._t("inputPending", nameVars)
        : this._t("inputPendingGeneric", nameVars))
      : unit ? (label ? this._t("inputUnit", nameVars)
        : this._t("inputUnitGeneric", nameVars)) : groupName);
    if (this._entryError) $.input.setAttribute("aria-invalid", "true");
    else $.input.removeAttribute("aria-invalid");
    $.unit.hidden = !unit || m.pending;
    $.unit.textContent = unit || "";
    const reserveSpin = m.size === "detail" || this._everPending ||
      this.g("confirm") === "async";
    $.spin.hidden = !m.pending && !reserveSpin;
    $.spin.classList.toggle("reserve", !m.pending && reserveSpin);
    /* Hints: binding reasons stated per size placement rules. */
    const maxHint = this._maxHint(m), minHint = this._minHint(m);
    const minConstrains = m.min > 1 || m.step > 1;
    let labHint = null, belowMin = null, belowMax = null;
    if (m.size === "detail") {
      if (maxHint) { labHint = maxHint; if (minConstrains) belowMin = minHint; }
      else if (minConstrains) labHint = minHint;
    } else if (m.size === "cart") {
      if (minConstrains || m.display - m.min <= m.step) belowMin = minHint;
      if (m.effMax !== null && m.effMax - m.display <= m.step)
        belowMax = maxHint;
    } else {
      if (m.display <= m.min && !removeArmed) belowMin = minHint;
      if (m.effMax !== null && m.display >= m.effMax) belowMax = maxHint;
    }
    if (removeArmed) belowMin = null;
    $.labhint.textContent = labHint || "";
    $.labhint.id = "labhint";
    /* Message row: entry error, then rejection, then bounds warning. */
    let msg = null, msgKind = null, msgIcon = null;
    if (this._entryError) {
      msg = this._entryError.text; msgKind = "err"; msgIcon = "error-cross";
    } else if (reject) {
      msg = reject; msgKind = "warn"; msgIcon = "warning-triangle";
    } else if (warn) {
      msg = warn.text; msgKind = "warn"; msgIcon = "warning-triangle";
    }
    $.below.hidden = false;
    $.below.classList.toggle("reserve",
      m.size === "detail" && (minConstrains || m.max !== null));
    $.msg.hidden = !msg;
    $.hints.hidden = !!msg;
    if (msg) {
      $.msg.className = "msg " + msgKind;
      if (this._iconKey.msg !== msgIcon) {
        this._iconKey.msg = msgIcon;
        $.msgicon.innerHTML = icon(msgIcon, 16);
      }
      $.msgtext.textContent = msg;
    }
    $.hintmin.hidden = !belowMin; $.hintmin.textContent = belowMin || "";
    $.hintmax.hidden = !belowMax; $.hintmax.textContent = belowMax || "";
    $.hintslot.hidden = !!(belowMin || belowMax);
    const decDesc = [], incDesc = [], inputDesc = [];
    if (labHint && maxHint && labHint === maxHint) {
      incDesc.push("labhint"); inputDesc.push("labhint");
    } else if (labHint) { decDesc.push("labhint"); inputDesc.push("labhint"); }
    if (belowMin && !msg) { decDesc.push("hintmin"); inputDesc.push("hintmin"); }
    if (belowMax && !msg) { incDesc.push("hintmax"); inputDesc.push("hintmax"); }
    if (msg) inputDesc.push("msg");
    $.lockreason.textContent = removeArmed && m.pending
      ? this._t("updatingReason", nameVars) : "";
    if (removeArmed && m.pending) decDesc.push("lockreason");
    const setDesc = (el, ids) => ids.length
      ? el.setAttribute("aria-describedby", [...new Set(ids)].join(" "))
      : el.removeAttribute("aria-describedby");
    setDesc($.dec, decDesc); setDesc($.inc, incDesc);
    setDesc($.input, inputDesc);
    this._syncForm(m, msg);
    /* Focus is never dropped to body by our own patch. */
    const active = this.shadowRoot.activeElement;
    if (active && active.hidden && !$.input.hidden && !$.input.disabled)
      $.input.focus();
  }
  _syncForm(m, msg) {
    try {
      const submit = !m.unavailable && !m.disabled;
      this._internals?.setFormValue(submit ? String(m.value) : null);
      if (this._internals?.setValidity) {
        if (!m.unavailable && (this._entryError ||
            m.validity === "above-max" || m.validity === "below-min"))
          this._internals.setValidity({ customError: true },
            msg || this._t("errNotNumber"), this.$.input);
        else this._internals.setValidity({});
      }
    } catch {}
  }
  _say(text, assertive) {
    const el = assertive ? this.$.al : this.$.lv;
    el.textContent = "";
    requestAnimationFrame(() => { el.textContent = text; });
  }
  _announceQty(m, value) {
    clearTimeout(this._annTimer);
    this._annTimer = setTimeout(() => {
      const now = this._m();
      if (now.unavailable || now.pending) return;
      const atBound = value <= now.min ||
        (now.effMax !== null && value >= now.effMax);
      const reason = value <= now.min && !(now.zero === "remove" &&
        now.min === 1 && value === 1) ? this._minHint(now)
        : now.effMax !== null && value >= now.effMax
        ? this._maxHint(now) : null;
      this._say(atBound && reason
        ? this._t("announceQtyBound", this._vars(now,
            { value: this._fmt(value, false), reason }))
        : this._t("announceQty", this._vars(now,
            { value: this._fmt(value, false) })), false);
    }, 150);
  }
  _announceUpdating(m) {
    clearTimeout(this._annTimer);
    this._annTimer = setTimeout(() => {
      const now = this._m();
      if (now.pending) this._say(this._t("updating",
        this._vars(now, { value: this._fmt(now.pendingValue, false) })), false);
    }, 150);
  }
  _emit(name, detail, cancelable = false) {
    return this.dispatchEvent(new CustomEvent(name,
      { bubbles: true, composed: true, cancelable, detail }));
  }
  _request(next, source) {
    const m = this._m();
    if (m.unavailable || m.disabled || m.readonly) return false;
    const previousValue = m.display;
    if (next === previousValue) return false;
    const seq = ++this._seq;
    const before = this._snapshot();
    this._optimistic = next;
    this._dirty = false; this._entryError = null;
    this._render();
    this._emit("bz-quantity-change", { entityId: this.g("entity-id"),
      value: next, previousValue, source, seq });
    this._optimistic = null;
    const now = this._m();
    const accepted = now.value !== before.value || now.pending ||
      this.hasAttribute("pending");
    this._snap = this._snapshot();
    if (!accepted) {
      this._render();
      this._say(this._t("backTo",
        this._vars(now, { value: this._fmt(now.value, false) })), false);
      return false;
    }
    if (this.g("error")) this._dismissedError = this.g("error");
    this._render();
    if (now.pending) this._announceUpdating(now);
    else if (source !== "entry") this._announceQty(now, now.value);
    return true;
  }
  _limit(dir) {
    const m = this._m();
    if (m.unavailable || m.disabled || m.readonly) return;
    const bound = dir > 0 ? "max" : "min";
    this._emit("bz-quantity-limit", { entityId: this.g("entity-id"), bound,
      value: m.display, limit: dir > 0 ? m.max : m.min,
      effectiveLimit: dir > 0 ? m.effMax : m.min,
      reason: dir > 0 ? m.maxReason : m.minReason });
    const now = Date.now();
    if (now - this._limitAt >= 600) {
      this._limitAt = now;
      this._say(dir > 0 ? this._maxHint(m) : this._minHint(m), false);
    }
  }
  _remove(source) {
    const m = this._m();
    if (m.pending) { this._say(this._t("updatingReason"), false); return; }
    this._dirty = false; this._entryError = null;
    this._emit("bz-quantity-remove", { entityId: this.g("entity-id"),
      previousValue: m.value, source }, true);
    this._render();
  }
  _step(dir, source) {
    const m = this._m();
    if (m.unavailable || m.disabled || m.readonly) return false;
    if (dir < 0 && m.zero === "remove" && m.min === 1 && m.display === 1) {
      if (source === "repeat") return false;
      this._remove("decrement");
      return true;
    }
    const next = this._grid(m, m.display, dir);
    if (dir < 0 && next < m.min) { this._limit(dir); return false; }
    if (dir > 0 && m.effMax !== null && next > m.effMax) {
      this._limit(dir); return false;
    }
    return this._request(next, source);
  }
  _activate(dir, e) {
    if (Date.now() < this._suppressClick) return;
    this._step(dir, dir > 0 ? "increment" : "decrement");
  }
  _press(dir, e) {
    if (e.button !== undefined && e.button !== 0) return;
    const m = this._m();
    if (m.unavailable || m.disabled || m.readonly) return;
    const removeArmed = dir < 0 && m.zero === "remove" &&
      m.min === 1 && m.display === 1;
    const atLimit = dir < 0 ? (!removeArmed && m.display <= m.min)
      : (m.effMax !== null && m.display >= m.effMax);
    if (removeArmed || atLimit) return; /* click handles explanation */
    this._suppressClick = Date.now() + 700;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch {}
    if (!this._step(dir, dir > 0 ? "increment" : "decrement")) return;
    this._stopHold();
    const hold = { dir, timer: 0, interval: 0 };
    this._hold = hold;
    hold.timer = setTimeout(() => {
      hold.interval = setInterval(() => {
        const now = this._m();
        const stop = now.unavailable || now.disabled ||
          (dir < 0 && (now.display <= now.min ||
            (now.zero === "remove" && now.display === 1))) ||
          (dir > 0 && now.effMax !== null && now.display >= now.effMax);
        if (stop || !this._step(dir, "repeat")) this._stopHold();
      }, 120);
    }, 500);
  }
  _stopHold() {
    if (!this._hold) return;
    clearTimeout(this._hold.timer); clearInterval(this._hold.interval);
    this._hold = null;
    this._suppressClick = Date.now() + 350;
  }
  _parseEntry(raw) {
    const m = this._m();
    const text = bzFold(String(raw)).trim();
    if (text === "") return { ok: false, empty: true, value: null };
    if (!/^\d+$/.test(text))
      return { ok: false, code: "not_a_number", value: null };
    const value = Number(text);
    if (!Number.isSafeInteger(value))
      return { ok: false, code: "not_a_number", value: null };
    if (value === 0 && m.zero === "remove" && m.min === 1)
      return { ok: true, remove: true, value };
    if (value < m.min) return { ok: false, code: "below_min", value };
    if (m.max !== null && value > m.max)
      return { ok: false, code: "above_max", value };
    if ((value - m.min) % m.step !== 0)
      return { ok: false, code: "off_grid", value };
    return { ok: true, value };
  }
  _entryErrorText(m, code) {
    const vars = this._vars(m);
    if (code === "not_a_number") return this._t("errNotNumber", vars);
    if (code === "below_min") {
      const key = { "minimum-order":"errBelowMinimumOrder",
        pack:"errBelowPack",seller:"errBelowSeller" }[m.minReason]
        || "errBelowMin";
      return this._t(key, vars);
    }
    if (code === "above_max") {
      const key = { stock:"errAboveStock","per-order":"errAbovePerOrder",
        "per-customer":"errAbovePerCustomer",seller:"errAboveSeller",
        promotion:"errAbovePromotion" }[m.maxReason] || "errAboveMax";
      return this._t(key, vars);
    }
    return this._t(m.minReason === "pack" ? "errOffGridPack" : "errOffGrid",
      vars);
  }
  _commitEntry(how) {
    const m = this._m(), input = this.$.input;
    if (m.unavailable || m.disabled || m.readonly) return;
    if (!this._dirty && !this._entryError) { this._render(); return; }
    const parsed = this._parseEntry(input.value);
    if (parsed.empty) {
      this._dirty = false; this._entryError = null; this._render();
      this._say(this._t("backTo",
        this._vars(m, { value: this._fmt(m.display, false) })), false);
      return;
    }
    if (!parsed.ok) {
      this._entryError = { code: parsed.code,
        text: this._entryErrorText(m, parsed.code) };
      this._emit("bz-quantity-invalid", { entityId: this.g("entity-id"),
        code: parsed.code, attempted: parsed.value });
      this._render();
      return;
    }
    this._entryError = null;
    if (parsed.remove) { this._remove("entry"); return; }
    if (parsed.value === m.display) {
      this._dirty = false; this._render(); return;
    }
    this._request(parsed.value, "entry");
  }
  _inputKey(e) {
    const m = this._m();
    if (e.key === "Enter") {
      e.preventDefault(); this._commitEntry("enter");
    } else if (e.key === "Escape") {
      if (this._dirty || this._entryError) {
        e.preventDefault(); e.stopPropagation();
        this._dirty = false; this._entryError = null; this._render();
        this._say(this._t("backTo",
          this._vars(m, { value: this._fmt(m.display, false) })), false);
      }
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      const dir = e.key === "ArrowUp" ? 1 : -1;
      this._dirty = false; this._entryError = null;
      this._step(dir, dir > 0 ? "increment" : "decrement");
    } else if (e.key === "PageUp" || e.key === "PageDown") {
      e.preventDefault();
      const dir = e.key === "PageUp" ? 1 : -1;
      this._dirty = false; this._entryError = null;
      let target = this._grid(m, m.display, dir) + dir * 9 * m.step;
      if (dir > 0 && m.effMax !== null) target = Math.min(target, m.effMax);
      if (dir < 0) target = Math.max(target, m.min);
      if (target === m.display) this._limit(dir);
      else this._request(target, dir > 0 ? "increment" : "decrement");
    }
  }
}
for (const attr of ATTRS) {
  const prop = camel(attr);
  Object.defineProperty(BzQuantityStepper.prototype, prop, {
    configurable: true, enumerable: true,
    get() {
      if (BOOLS.has(attr)) return this.hasAttribute(attr);
      if (NUMS.has(prop)) {
        const i = this._int(attr);
        return i.valid ? i.value : null;
      }
      return this.getAttribute(attr);
    },
    set(v) {
      if (BOOLS.has(attr)) this.toggleAttribute(attr, !!v);
      else if (v === null || v === undefined) this.removeAttribute(attr);
      else this.setAttribute(attr, String(v));
    },
  });
}
if (!customElements.get("bz-quantity-stepper"))
  customElements.define("bz-quantity-stepper", BzQuantityStepper);
