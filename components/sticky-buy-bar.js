/* bz-sticky-buy-bar: product-detail commit bar; zero imports, shadow DOM.
Price with basis in the stack, 56px primary, optional 56px add-to-cart
icon action. Integer poisha, lakh grouping, taka prefix no space.
No reference price, percent or savings claim ever renders in the bar
(component-checkout-section-sticky-bars.md 8.2), so no percent can be
invented from a non-lowest-30d reference here. No default selection:
from/range basis relabels the primary Choose options and activation
emits bz-buy-invalid, never a buy. Blocked and disabled actions stay
focusable with aria-disabled and a visible reason line; native
disabled is never used. One sticky bar at a time: fixed mode registers
a claim (priority place-order 40 > buy 30 > compare 20 > bottom nav
10, earliest wins ties) in the shared Symbol.for registry; losers and
host-suppressed or keyboard-open fixed bars are visibility:hidden,
inert and out of tab order and the accessibility tree. Clearance
tokens stay shell-owned; geometry matches the 72px plus safe-area
contract. Overlays inert the bar through the overlay stack (R-03).
Events (event-manifest renames applied, no legacy dual emission):
bz-checkout-continue {productId, variantId, sellerId, source,
pricePoisha, currency} cancelable only as the href-navigation veto;
bz-cart-add {productId, variantId, sellerId, quantity, source,
pricePoisha, currency}; bz-restock-subscribe {productId, variantId,
sellerId, source}; bz-buy-invalid {productId, variantId, sellerId,
reason, source}. All bubbles + composed, identity first.
BN_REVIEWED=false: built-in Bangla is unreviewed, so bn locale without
host strings renders labelled English fallback (lang="en" on the bar);
host strings and label-* attributes render as given. Every string,
including aria templates, is attribute-overridable via label-*. variant: loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay; absent/unknown=default.
*/
const BN_REVIEWED = false;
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
/* bz.sticky-claim.v1: one-sticky-bar claim registry. Entries are
{kind, priority, el, seq, notify, focusPrimary}; highest priority
wins, earliest registration wins ties, losers are notified with
suppressed=true. Focus inside a newly suppressed bar moves to the
winner's primary (or the page heading) and returns on release only
if focus is still where the claim put it. */
const bzClaims = () => {
  const k = Symbol.for("bz.sticky-claim.v1");
  return globalThis[k] ??= { entries: [], seq: 0, winner: null, focusReturn: null };
};
const bzClaimArbitrate = () => {
  const r = bzClaims();
  r.entries = r.entries.filter((e) => e.el.isConnected);
  const sorted = [...r.entries].sort((a, b) =>
    b.priority - a.priority || a.seq - b.seq);
  const winner = sorted[0] || null;
  const prev = r.winner;
  r.winner = winner;
  for (const e of r.entries) e.notify(e !== winner);
  if (r.focusReturn) {
    const { from, to } = r.focusReturn;
    if (winner === from
      && (document.activeElement === to || !to?.isConnected)) {
      r.focusReturn = null;
      from.focusPrimary?.();
    } else if (winner && winner !== prev && winner !== from
      && document.activeElement === to) {
      /* winner changed under a transferred focus: follow the claim */
      const next = winner.focusPrimary?.() || null;
      if (next) r.focusReturn.to = next;
    } else if (!winner) {
      r.focusReturn = null;
      if (document.activeElement === to && from?.isConnected)
        from.focusPrimary?.();
    }
  }
};
const bzClaimRegister = (entry) => {
  const r = bzClaims();
  if (!r.entries.includes(entry)) {
    entry.seq = ++r.seq;
    r.entries.push(entry);
  }
  bzClaimArbitrate();
};
const bzClaimRelease = (entry) => {
  const r = bzClaims();
  const i = r.entries.indexOf(entry);
  if (i >= 0) r.entries.splice(i, 1);
  entry.notify(false);
  bzClaimArbitrate();
};
const bzClaimFocusLost = (entry) => {
  const r = bzClaims();
  const winner = r.winner;
  let to = winner && winner !== entry ? winner.focusPrimary?.() : null;
  if (!to) {
    const h = document.querySelector("h1");
    if (h) {
      if (!h.hasAttribute("tabindex")) h.setAttribute("tabindex", "-1");
      h.focus({ preventScroll: true });
      to = h;
    }
  }
  if (to) r.focusReturn = { from: entry, to: document.activeElement };
};
/* /bz.sticky-claim.v1 */
const IC = {
  cart: '<path d="M3.2 4.2h2.1l1.5 10.6a2 2 0 0 0 2 1.7h8.4a2 2 0 0 0 2-1.6L20.8 7.4H6.2"/><circle cx="9.8" cy="20.3" r="1.35" fill="currentColor" stroke="none"/><circle cx="17.4" cy="20.3" r="1.35" fill="currentColor" stroke="none"/>',
  bell: '<path d="M18.2 13.6V11a6.2 6.2 0 0 0-12.4 0v2.6L4.6 16.4h14.8Z"/><path d="M10.2 20a2.6 2.6 0 0 0 3.6 0"/>',
  check: '<path d="M4 12.8l5.2 5.2L20 6.8"/>',
  "error-cross": '<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
  "spinner-arc": '<path d="M12 4.4A7.6 7.6 0 1 1 4.4 12"/>',
  generic: '<path d="M7.5 3.9h9a3.6 3.6 0 0 1 3.6 3.6v9a3.6 3.6 0 0 1-3.6 3.6h-9a3.6 3.6 0 0 1-3.6-3.6v-9a3.6 3.6 0 0 1 3.6-3.6Z" stroke-dasharray="3.4 2.6"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>'
};
const FLIP = new Set(["cart"]);
const icon = (k, s) => `<svg class="ic${FLIP.has(k) ? " fl" : ""}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" data-icon="${IC[k] ? k : "generic"}">${IC[k] || IC.generic}</svg>`;
/* bz-strings:begin */
const STR = {
  regionLabel: "Buy actions",
  buyNow: "Buy now",
  chooseOptions: "Choose options",
  notifyMe: "Notify me",
  notifySubscribed: "Notification set",
  added: "Added",
  stillWorking: "Still working",
  priceExact: "{amount}",
  priceFrom: "From {amount}",
  priceRange: "{low}–{high}",
  priceUnavailable: "Price unavailable",
  priceWords: "{amount} taka",
  priceWordsPoisha: "{taka} taka {poisha} poisha",
  priceFromWords: "from {amount}",
  priceRangeWords: "{low} to {high}",
  deliveryLater: "Delivery calculated at checkout",
  chooseVariant: "Choose {kind} to see the exact price",
  chooseVariantNoKind: "Choose options to see the exact price",
  dependsVariant: "Price depends on {kind}",
  dependsNoKind: "Price depends on the option you choose",
  outOfStock: "Out of stock",
  notMade: "This combination is not available",
  productUnavailable: "Product unavailable",
  disabledGeneric: "This action is unavailable right now.",
  addToCartName: "Add {name} to cart",
  addToCartNoName: "Add to cart",
  addedName: "{name} added to cart",
  addedNoName: "Added to cart",
  buyName: "{label}, {name}, {amount}, {delivery}",
  buyNameVariant: "{label}, {name}, {variant}, {amount}, {delivery}",
  buyNameNoName: "{label}, {amount}, {delivery}",
  chooseName: "{label} for {name}, {price}",
  chooseNameNoName: "{label}, {price}",
  notifyName: "{label} when {name} is back in stock",
  notifyNameNoName: "{label} when this is back in stock",
  subscribedName: "Notification set for {name}",
  subscribedNoName: "Notification set",
  disabledName: "{action}. {reason}",
  loading: "Buy actions loading",
  errorBuyFailed: "Buying failed. Nothing was charged; try again.",
  errorAddFailed: "Adding to cart failed. Your cart is unchanged; try again.",
  errorNotifyFailed: "Setting the notification failed. No notification was set; try again.",
  errorInvalidData: "This product information could not be shown."
};
/* bz-strings:end */
const kebab = (k) => k.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
const BASE = ("mode suppressed keyboard-open pending pending-action added subscribed loading disabled disabled-reason error error-label product-id product-name variant-id variant-label seller-id variant-kind-label price-basis price-poisha price-min-poisha price-max-poisha stock-state stock-label show-add-to-cart href label locale numerals theme motion variant").split(" ");
const ATTRS = BASE.concat(Object.keys(STR).map((k) => "label-" + kebab(k)));
const BOOLS = new Set(["suppressed", "keyboard-open", "pending", "added",
  "subscribed", "loading", "disabled", "show-add-to-cart"]);
const CSS = `:host{display:block;container-type:inline-size;container-name:bz-shell;color-scheme:light dark;color:var(--_text);
--_raised:var(--bz-surface-raised,light-dark(#FFFEFA,#2E2C28));
--_muted:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));
--_inset:var(--bz-surface-inset,light-dark(#EAE0C9,#0F0E0C));
--_text:var(--bz-text,light-dark(#1D2A23,#F7ECDE));
--_text-muted:var(--bz-text-muted,light-dark(#4C5A50,#CDBFAC));
--_border:var(--bz-border,light-dark(#D9CFB8,#4B463F));
--_border-strong:var(--bz-border-strong,light-dark(#776F5C,#958A7A));
--_primary:var(--bz-primary,light-dark(#09555B,#1DA3C2));
--_primary-hover:var(--bz-primary-hover,light-dark(#074A50,#2CBADA));
--_on-primary:var(--bz-on-primary,light-dark(#FFFFFF,#04262B));
--_danger-text:var(--bz-danger-text,light-dark(#9C1F18,#FF8E80));
--_focus-inner:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));
--_focus-ring:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));
--_gutter:var(--bz-gutter,16px);
--_sp1:var(--bz-space-1,0.125rem);--_sp3:var(--bz-space-3,0.375rem);--_sp4:var(--bz-space-4,0.5rem);--_sp5:var(--bz-space-5,0.75rem);--_sp6:var(--bz-space-6,1rem);
--_radius-md:var(--bz-radius-md,12px);--_radius-sm:var(--bz-radius-sm,8px);
--_ctl-primary:var(--bz-control-h-primary,max(44px, 3.5rem));
--_d1:var(--bz-duration-1,120ms);
--_ease:var(--bz-ease-standard,cubic-bezier(0.4, 0, 0.2, 1));
--_period-spinner:var(--bz-period-spinner,900ms);--_ease-linear:var(--bz-ease-linear,linear);
--_shadow:var(--bz-shadow-sticky-top,0 -2px 8px rgb(23 32 28/.08));
--_z:var(--bz-z-sticky,100);
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;
font-family:var(--_font)}
:host([theme="dark"]){color-scheme:dark}:host([theme="light"]){color-scheme:light}
@media(prefers-color-scheme:dark){:host(:not([theme="light"])){
--_shadow:var(--bz-shadow-sticky-top,0 -2px 12px rgb(0 0 0/.5))}}
:host([theme="dark"]){--_shadow:0 -2px 12px rgb(0 0 0/.5)}
:host([mode="fixed"]){position:fixed;inset-inline:0;inset-block-end:0;z-index:var(--_z)}
:host([data-state="suppressed"]),:host([data-state="keyboard-open"]){visibility:hidden;pointer-events:none}
*{box-sizing:border-box}[hidden]{display:none!important}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0}
svg.ic{flex:none}.vh{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.pslot{display:contents}
.bar{display:flex;flex-wrap:wrap;align-items:center;gap:var(--_sp5);
min-block-size:72px;padding-block:var(--_sp4);
padding-block-end:max(var(--_sp4),env(safe-area-inset-bottom));
padding-inline:max(var(--_gutter),env(safe-area-inset-left),env(safe-area-inset-right));
background:var(--_raised)}
:host([mode="fixed"]) .bar{border-block-start:1px solid var(--_border);box-shadow:var(--_shadow)}
.stack{flex:0 1 auto;min-inline-size:96px;max-inline-size:45%;min-block-size:0}
.price{margin:0;font-size:1.125rem;line-height:1.35;font-weight:700;color:var(--_text);overflow-wrap:anywhere}
.price.unav{font-size:.9375rem;font-weight:600}
.qual{margin:var(--_sp1) 0 0;font-size:.8125rem;line-height:1.45;color:var(--_text);overflow-wrap:anywhere}
.qual.err{color:var(--_danger-text);font-weight:600;display:flex;gap:var(--_sp3);align-items:flex-start}
.qual.err svg{margin-block-start:calc(var(--_sp1) / 2)}
[lang="bn"] .price{line-height:1.55}[lang="bn"] .qual{line-height:1.65}
.am{unicode-bidi:isolate;direction:ltr;white-space:nowrap;font-variant-numeric:tabular-nums}
.tk{font-size:.82em;margin-inline-end:var(--_sp1)}
.add{flex:none;inline-size:56px;block-size:56px;display:grid;place-items:center;
background:var(--_raised);color:var(--_text);border:1px solid var(--_border-strong);
border-radius:var(--_radius-md);-webkit-tap-highlight-color:transparent;
transition:transform var(--_d1) var(--_ease)}
.primary{flex:1 1 160px;min-inline-size:0;min-block-size:var(--_ctl-primary);
display:inline-flex;align-items:center;justify-content:center;gap:var(--_sp4);
padding-block:var(--_sp4);padding-inline:var(--_sp6);background:var(--_primary);color:var(--_on-primary);
border:1px solid transparent;border-radius:var(--_radius-md);
font-size:1rem;font-weight:700;line-height:1.35;text-align:center;text-decoration:none;
-webkit-tap-highlight-color:transparent;transition:transform var(--_d1) var(--_ease)}
[lang="bn"] .primary{line-height:1.55}
.primary .lab{overflow-wrap:anywhere}
.primary.notify{background:var(--_raised);color:var(--_text);border-color:var(--_border-strong)}
.primary.off,.add.off{background:var(--_muted);color:var(--_text-muted);cursor:not-allowed}
.primary[aria-disabled="true"]:not(.off){cursor:pointer}
.add[aria-disabled="true"]:not(.off){cursor:pointer}
.still{font-size:.8125rem;font-weight:600}
.spn{display:inline-flex;animation:bzspin var(--_period-spinner) var(--_ease-linear) infinite}
.bar[data-paused="true"] .spn{animation-play-state:paused}
@keyframes bzspin{to{transform:rotate(360deg)}}
.add:focus-visible,.primary:focus-visible{outline:none;
box-shadow:0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring)}
@media(hover:hover) and (pointer:fine){
.primary:not([aria-disabled="true"]):not(.notify):hover{background:var(--_primary-hover)}
.add:not([aria-disabled="true"]):hover,.primary.notify:not([aria-disabled="true"]):hover{background:var(--_muted)}}
.add:not([aria-disabled="true"]):active,.primary:not([aria-disabled="true"]):active{transform:scale(.97)}
:host(:dir(rtl)) .fl{transform:scaleX(-1)}
.skel{display:flex;align-items:center;gap:var(--_sp5);inline-size:100%}
.sk{display:block;background:var(--_inset);border-radius:var(--_radius-sm)}
.sk.p{inline-size:88px;block-size:20px}.sk.q{inline-size:120px;block-size:14px;margin-block-start:var(--_sp3)}
.sk.a{flex:1;block-size:56px;border-radius:var(--_radius-md)}
@container bz-shell (max-width:359.98px){
.stack{flex:1 1 auto;max-inline-size:none}
.primary{flex:1 1 100%;order:3}}
@media (prefers-reduced-motion:reduce){.spn{animation:none}
.add,.primary{transition:none}.add:active,.primary:active{transform:none}}
:host([motion="reduce"]) .spn{animation:none}
:host([motion="reduce"]) .add,:host([motion="reduce"]) .primary{transition:none}
:host([motion="reduce"]) .add:active,:host([motion="reduce"]) .primary:active{transform:none}
@media (forced-colors:active){
.bar{background:Canvas;color:CanvasText;border-block-start:1px solid CanvasText;box-shadow:none}
.price,.qual,.qual.err{color:CanvasText}
.primary,.add{background:ButtonFace;color:ButtonText;border:1px solid ButtonBorder}
.primary.off,.add.off{color:GrayText}
.sk{background:Canvas;border:1px dashed CanvasText}
.add:focus-visible,.primary:focus-visible{box-shadow:none;outline:3px solid Highlight;outline-offset:2px}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
/* Design variants: .bar[data-variant] marker; default above
   unchanged. Chrome only; no slotted content in this bar. */
.bar{--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-sand:#FFE7CF;--_v-peach:#FFD9B8;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-mint:#E8F7EE;--_v-blue-soft:#A2D8FF;--_v-pink-soft:#FFC7D6;--_v-gold-pale:#FFF3CF;--_v-amber-dark:#E08A00;--_accent:var(--bz-accent,#F0A202);}
.bar.dv{position:relative;gap:var(--_sp5);padding-block-start:var(--_sp5)}
.bar.dv .price{font-size:1.375rem;font-weight:900;letter-spacing:-.02em}
.bar.dv .qual{font-weight:600}
.bar.dv .qual.err{color:var(--_v-red)}
.bar.dv .primary{font-weight:900;letter-spacing:.01em;transition:transform var(--_d1) var(--_ease)}
.bar.dv .add{transition:transform var(--_d1) var(--_ease)}
.bar.dv .add:not([aria-disabled="true"]):hover{box-shadow:0 8px 18px color-mix(in srgb,var(--_v-ink) 22%,transparent)}
.bar.dv .primary:focus-visible,.bar.dv .add:focus-visible{outline:3px solid var(--_accent);outline-offset:2px;box-shadow:none}
.bar.dv .sk{background:color-mix(in srgb,var(--_v-ink) 12%,transparent)}
.bar.dv-loud-bazaar{background:var(--_v-cream);color:var(--_v-ink);border-block-start:3px solid var(--_primary);border-radius:34px 34px 0 0;box-shadow:0 -14px 34px color-mix(in srgb,var(--_v-marigold) 38%,transparent)}
.bar.dv-loud-bazaar .stack{background:var(--_v-gold-soft);border:2px dashed var(--_v-marigold);border-radius:20px 20px 20px 6px;padding:var(--_sp3) var(--_sp5)}
.bar.dv-loud-bazaar .price{color:var(--_v-red)}
.bar.dv-loud-bazaar .tk{color:var(--_v-amber-dark)}
.bar.dv-loud-bazaar .qual{color:var(--_v-green-dark)}
.bar.dv-loud-bazaar .primary{background:linear-gradient(135deg,var(--_accent),var(--_v-marigold));color:var(--_v-ink);border:2px solid var(--_v-red);border-radius:999px;text-transform:uppercase;box-shadow:0 12px 24px color-mix(in srgb,var(--_v-marigold) 48%,transparent)}
.bar.dv-loud-bazaar .primary:not([aria-disabled="true"]):not(.notify):hover{background:linear-gradient(135deg,var(--_v-amber-dark),var(--_accent))}
.bar.dv-loud-bazaar .add{background:var(--_v-mint);color:var(--_v-green-dark);border:2px solid var(--_v-green);border-radius:50%}
.bar.dv-loud-bazaar .primary.notify{background:var(--_v-paper);color:var(--_v-red);border:2px dashed var(--_v-red);box-shadow:none}
.bar.dv-loud-bazaar .primary.off,.bar.dv-loud-bazaar .add.off{background:var(--_v-gold-soft);color:color-mix(in srgb,var(--_v-ink) 58%,var(--_v-cream));border-color:color-mix(in srgb,var(--_v-ink) 24%,transparent);box-shadow:none}
.bar.dv-premium-river{background:color-mix(in srgb,var(--_primary) 76%,var(--_v-night));color:var(--_v-cream);border-block-start:1px solid color-mix(in srgb,var(--_accent) 55%,transparent);border-radius:10px 10px 0 0;box-shadow:0 -16px 38px color-mix(in srgb,var(--_v-night) 55%,transparent)}
.bar.dv-premium-river .stack{border-inline-start:2px solid var(--_accent);padding-inline-start:var(--_sp5)}
.bar.dv-premium-river .price{font-family:serif;font-weight:400;font-size:1.5rem;letter-spacing:0;color:var(--_v-cream)}
.bar.dv-premium-river .tk{color:var(--_accent)}
.bar.dv-premium-river .qual{color:color-mix(in srgb,var(--_v-cream) 74%,var(--_primary));text-transform:uppercase;letter-spacing:.12em;font-size:.6875rem}
.bar.dv-premium-river .qual.err{color:var(--_v-pink-soft)}
.bar.dv-premium-river .primary{background:var(--_accent);color:var(--_v-ink);border-color:transparent;border-radius:4px;text-transform:uppercase;letter-spacing:.14em;font-size:.8125rem;box-shadow:0 14px 28px color-mix(in srgb,var(--_v-marigold) 30%,transparent)}
.bar.dv-premium-river .primary:not([aria-disabled="true"]):not(.notify):hover{background:var(--_v-gold)}
.bar.dv-premium-river .add{background:transparent;color:var(--_accent);border:1px solid color-mix(in srgb,var(--_accent) 60%,transparent);border-radius:50%}
.bar.dv-premium-river .primary.notify{background:transparent;color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_accent) 60%,transparent);box-shadow:none}
.bar.dv-premium-river .primary.off,.bar.dv-premium-river .add.off{background:color-mix(in srgb,var(--_v-cream) 12%,transparent);color:color-mix(in srgb,var(--_v-cream) 52%,var(--_primary));border-color:color-mix(in srgb,var(--_v-cream) 22%,transparent);box-shadow:none}
.bar.dv-premium-river .sk{background:color-mix(in srgb,var(--_v-cream) 16%,transparent)}
.bar.dv-neo-brutal{background:var(--_v-blue-soft);color:var(--_v-ink);border-block-start:3px solid var(--_v-ink);border-radius:0;box-shadow:0 -6px 0 var(--_v-yellow)}
.bar.dv-neo-brutal .stack{background:var(--_v-paper);border:3px solid var(--_v-ink);border-radius:0;padding:var(--_sp3) var(--_sp5);box-shadow:5px 5px 0 var(--_v-ink)}
.bar.dv-neo-brutal .price{color:var(--_v-ink);text-transform:uppercase}
.bar.dv-neo-brutal .qual{color:var(--_v-ink);text-transform:uppercase;letter-spacing:.06em;font-size:.75rem}
.bar.dv-neo-brutal .primary{background:var(--_v-pink);color:var(--_v-paper);border:3px solid var(--_v-ink);border-radius:0;text-transform:uppercase;letter-spacing:.05em;box-shadow:5px 5px 0 var(--_v-ink)}
.bar.dv-neo-brutal .primary:not([aria-disabled="true"]):not(.notify):hover{background:var(--_v-yellow);color:var(--_v-ink)}
.bar.dv-neo-brutal .add{background:var(--_v-yellow);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink)}
.bar.dv-neo-brutal .add:not([aria-disabled="true"]):hover{box-shadow:7px 7px 0 var(--_v-ink)}
.bar.dv-neo-brutal .primary.notify{background:var(--_v-paper);color:var(--_v-ink)}
.bar.dv-neo-brutal .primary.off,.bar.dv-neo-brutal .add.off{background:var(--_v-grey);color:color-mix(in srgb,var(--_v-ink) 55%,var(--_v-paper));box-shadow:none}
.bar.dv-neo-brutal .sk{border-radius:0}
.bar.dv-rickshaw-art{background:var(--_v-paper);color:var(--_v-ink);border-block-start:2px solid color-mix(in srgb,var(--_v-green) 45%,transparent);border-radius:20px 20px 0 0;padding-block-start:calc(var(--_sp6) + var(--_sp5));box-shadow:0 -14px 32px color-mix(in srgb,var(--_v-green) 24%,transparent)}
.bar.dv-rickshaw-art::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:14px;border-radius:20px 20px 0 0;background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_primary) 78px 104px)}
.bar.dv-rickshaw-art .stack{background:radial-gradient(circle at 50% 0,var(--_v-gold-pale),var(--_v-gold-soft));border:3px dashed color-mix(in srgb,var(--_v-green) 50%,transparent);border-radius:16px;padding:var(--_sp3) var(--_sp5)}
.bar.dv-rickshaw-art .price{color:var(--_v-green-dark)}
.bar.dv-rickshaw-art .qual{color:var(--_v-red)}
.bar.dv-rickshaw-art .primary{background:linear-gradient(135deg,var(--_v-green),var(--_v-green-dark));color:var(--_v-cream);border-color:transparent;border-radius:13px;box-shadow:0 5px 0 var(--_v-green-dark)}
.bar.dv-rickshaw-art .primary:not([aria-disabled="true"]):not(.notify):hover{background:linear-gradient(135deg,var(--_v-green-dark),var(--_v-green))}
.bar.dv-rickshaw-art .add{background:var(--_v-gold);color:var(--_v-red);border:3px dashed var(--_v-red);border-radius:50%}
.bar.dv-rickshaw-art .primary.notify{background:var(--_v-paper);color:var(--_v-green-dark);border:3px dashed color-mix(in srgb,var(--_v-green) 55%,transparent);box-shadow:none}
.bar.dv-rickshaw-art .primary.off,.bar.dv-rickshaw-art .add.off{background:var(--_v-mint);color:color-mix(in srgb,var(--_v-ink) 55%,var(--_v-paper));border-color:color-mix(in srgb,var(--_v-green) 30%,transparent);box-shadow:none}
.bar.dv-swiss-grid{background:var(--_v-paper);color:var(--_v-ink);border-block-start:8px solid var(--_v-swiss);border-radius:0;box-shadow:none}
.bar.dv-swiss-grid .stack{border-inline-start:6px solid var(--_v-ink);padding-inline-start:var(--_sp5)}
.bar.dv-swiss-grid .price{color:var(--_v-ink);font-size:1.5rem;letter-spacing:-.03em}
.bar.dv-swiss-grid .qual{color:var(--_v-swiss);text-transform:uppercase;letter-spacing:.1em;font-size:.6875rem;font-weight:800}
.bar.dv-swiss-grid .primary{background:var(--_v-swiss);color:var(--_v-paper);border-color:transparent;border-radius:0;text-transform:uppercase;letter-spacing:.08em;box-shadow:none}
.bar.dv-swiss-grid .primary:not([aria-disabled="true"]):not(.notify):hover{background:var(--_v-ink)}
.bar.dv-swiss-grid .add{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-radius:0}
.bar.dv-swiss-grid .primary.notify{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink)}
.bar.dv-swiss-grid .primary.off,.bar.dv-swiss-grid .add.off{background:var(--_v-grey);color:color-mix(in srgb,var(--_v-ink) 55%,var(--_v-paper));border-color:color-mix(in srgb,var(--_v-ink) 30%,transparent)}
.bar.dv-swiss-grid .sk{border-radius:0}
.bar.dv-night-market{background:linear-gradient(150deg,var(--_v-night),var(--_v-indigo));color:var(--_v-cream);border-block-start:1px solid color-mix(in srgb,var(--_v-violet) 52%,transparent);border-radius:24px 24px 0 0;box-shadow:0 -12px 42px color-mix(in srgb,var(--_v-magenta) 34%,transparent)}
.bar.dv-night-market .stack{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_v-cream) 16%,transparent);border-radius:16px;padding:var(--_sp3) var(--_sp5)}
.bar.dv-night-market .price{background:linear-gradient(90deg,var(--_v-lilac),var(--_v-magenta));-webkit-background-clip:text;background-clip:text;color:transparent}
.bar.dv-night-market .qual{color:color-mix(in srgb,var(--_v-cream) 72%,var(--_v-violet))}
.bar.dv-night-market .qual.err{color:var(--_v-pink-soft)}
.bar.dv-night-market .primary{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream);border-color:transparent;border-radius:15px;box-shadow:0 14px 30px color-mix(in srgb,var(--_v-magenta) 42%,transparent)}
.bar.dv-night-market .primary:not([aria-disabled="true"]):not(.notify):hover{background:linear-gradient(90deg,var(--_v-magenta),var(--_v-violet))}
.bar.dv-night-market .add{background:color-mix(in srgb,var(--_v-cream) 7%,transparent);color:var(--_v-lilac);border:1px solid color-mix(in srgb,var(--_v-cream) 20%,transparent);border-radius:16px}
.bar.dv-night-market .primary.notify{background:transparent;color:var(--_v-lilac);border:1px solid color-mix(in srgb,var(--_v-violet) 58%,transparent);box-shadow:none}
.bar.dv-night-market .primary.off,.bar.dv-night-market .add.off{background:color-mix(in srgb,var(--_v-cream) 10%,transparent);color:color-mix(in srgb,var(--_v-cream) 50%,var(--_v-indigo));border-color:color-mix(in srgb,var(--_v-cream) 18%,transparent);box-shadow:none}
.bar.dv-night-market .sk{background:color-mix(in srgb,var(--_v-violet) 36%,var(--_v-indigo))}
.bar.dv-deal-machine{background:var(--_v-cream2);color:var(--_v-ink);border-block-start:3px solid var(--_v-orange);border-radius:12px 12px 0 0;gap:var(--_sp4);padding-block-start:var(--_sp4);box-shadow:0 -14px 32px color-mix(in srgb,var(--_v-orange) 30%,transparent)}
.bar.dv-deal-machine .stack{background:linear-gradient(160deg,var(--_v-cream2),var(--_v-sand));border:1px solid var(--_v-peach);border-radius:12px;padding:var(--_sp3) var(--_sp4)}
.bar.dv-deal-machine .price{color:var(--_v-orange);font-size:1.5rem;font-style:italic}
.bar.dv-deal-machine .qual{color:color-mix(in srgb,var(--_v-ink) 74%,var(--_v-orange));text-transform:uppercase;letter-spacing:.08em;font-size:.6875rem;font-weight:800}
.bar.dv-deal-machine .primary{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));color:var(--_v-cream);border-color:transparent;border-radius:9px;text-transform:uppercase;font-style:italic;letter-spacing:.04em;box-shadow:0 12px 24px color-mix(in srgb,var(--_v-orange) 40%,transparent)}
.bar.dv-deal-machine .primary:not([aria-disabled="true"]):not(.notify):hover{background:var(--_v-orange)}
.bar.dv-deal-machine .add{background:var(--_v-yellow);color:var(--_v-ink);border:2px solid var(--_v-orange);border-radius:12px}
.bar.dv-deal-machine .primary.notify{background:var(--_v-paper);color:var(--_v-orange);border:2px solid var(--_v-orange);box-shadow:none}
.bar.dv-deal-machine .primary.off,.bar.dv-deal-machine .add.off{background:var(--_v-sand);color:color-mix(in srgb,var(--_v-ink) 55%,var(--_v-cream2));border-color:var(--_v-peach);box-shadow:none}
.bar.dv-soft-clay{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border-block-start:1px solid var(--_v-clay-pale);border-radius:32px 32px 0 0;box-shadow:0 -18px 40px color-mix(in srgb,var(--_v-clay) 24%,transparent)}
.bar.dv-soft-clay .stack{background:linear-gradient(150deg,var(--_v-clay-pale),color-mix(in srgb,var(--_v-clay-soft) 55%,var(--_v-cream)));border-radius:24px;padding:var(--_sp3) var(--_sp5);box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-cream) 62%,transparent),inset 0 -10px 18px color-mix(in srgb,var(--_v-clay) 16%,transparent)}
.bar.dv-soft-clay .price{color:var(--_v-clay-ink)}
.bar.dv-soft-clay .qual{color:var(--_v-clay);font-weight:700}
.bar.dv-soft-clay .primary{background:var(--_v-clay-ink);color:var(--_v-clay-bg);border-color:transparent;border-radius:999px;box-shadow:0 14px 28px color-mix(in srgb,var(--_v-clay-ink) 34%,transparent)}
.bar.dv-soft-clay .primary:not([aria-disabled="true"]):not(.notify):hover{background:var(--_v-clay)}
.bar.dv-soft-clay .add{background:var(--_v-cream);color:var(--_v-clay);border:1px solid var(--_v-clay-pale);border-radius:50%;box-shadow:0 10px 22px color-mix(in srgb,var(--_v-clay) 24%,transparent)}
.bar.dv-soft-clay .primary.notify{background:var(--_v-paper);color:var(--_v-clay-ink);border:1px solid var(--_v-clay-soft);box-shadow:none}
.bar.dv-soft-clay .primary.off,.bar.dv-soft-clay .add.off{background:var(--_v-clay-pale);color:color-mix(in srgb,var(--_v-clay-ink) 56%,var(--_v-clay-bg));border-color:transparent;box-shadow:none}
.bar.dv-soft-clay .sk{border-radius:999px}
@media(prefers-reduced-motion:reduce){.bar.dv .primary,.bar.dv .add{transition:none}.bar.dv .primary:active,.bar.dv .add:active{transform:none}}
:host([motion="reduce"]) .bar.dv .primary,:host([motion="reduce"]) .bar.dv .add{transition:none}
:host([motion="reduce"]) .bar.dv .primary:active,:host([motion="reduce"]) .bar.dv .add:active{transform:none}
@media(forced-colors:active){.bar.dv{background:Canvas;color:CanvasText;border-block-start:1px solid CanvasText;box-shadow:none}.bar.dv::before{background:Canvas}.bar.dv .stack{background:Canvas;border-color:CanvasText;box-shadow:none}.bar.dv .price,.bar.dv .qual,.bar.dv .qual.err{background:none;color:CanvasText}.bar.dv .primary,.bar.dv .add{background:ButtonFace;color:ButtonText;border:1px solid ButtonBorder;box-shadow:none}.bar.dv .primary.off,.bar.dv .add.off{color:GrayText}.bar.dv .sk{background:Canvas;border:1px dashed CanvasText}.bar.dv .primary:focus-visible,.bar.dv .add:focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
`;
const DESIGN_VARIANTS = ["loud-bazaar", "premium-river", "neo-brutal",
  "rickshaw-art", "swiss-grid", "night-market", "deal-machine", "soft-clay"];
const esc = (s) => String(s).replace(/[&<>"]/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
class BzStickyBuyBar extends HTMLElement {
  static observedAttributes = ATTRS;
  constructor() {
    super();
    this._strings = null;
    this._claimLost = false;
    this._overlay = false;
    this._echoDone = false; this._echoTimer = null;
    this._still = false; this._stillTimer = null;
    this._primaryTag = null;
    this._off = false; this._hiddenDoc = false;
    this._onVis = () => { this._hiddenDoc = document.hidden; this._pause(); };
    const pre = {};
    for (const a of BASE) {
      const p = a.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      if (Object.prototype.hasOwnProperty.call(this, p)) { pre[p] = this[p]; delete this[p]; }
    }
    if (Object.prototype.hasOwnProperty.call(this, "strings")) {
      pre.strings = this.strings; delete this.strings;
    }
    this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `<style>${CSS}</style>`
      + `<div class="bar" role="region" part="bar">`
      + `<div class="stack" part="stack"><p class="price" part="price"></p>`
      + `<p class="qual" id="bz-qual" part="qualifier"></p></div>`
      + `<button class="add" part="add" type="button" hidden></button>`
      + `<span class="pslot"></span>`
      + `<div class="skel" aria-hidden="true" hidden><div><span class="sk p"></span>`
      + `<span class="sk q"></span></div><span class="sk a"></span></div></div>`;
    const q = (s) => this.shadowRoot.querySelector(s);
    this.R = { bar: q(".bar"), stack: q(".stack"), price: q(".price"),
      qual: q(".qual"), add: q(".add"), pslot: q(".pslot"), skel: q(".skel") };
    this.R.add.addEventListener("click", () => this._onAdd());
    this._claim = { kind: "buy", priority: 30, el: this,
      notify: (lost) => {
        if (lost === this._claimLost) return;
        const hadFocus = !!this.shadowRoot.activeElement;
        this._claimLost = lost;
        this._render();
        if (lost && hadFocus) bzClaimFocusLost(this._claim);
      },
      focusPrimary: () => {
        const p = this._primaryEl();
        if (p && !this._hidden()) { p.focus({ preventScroll: true }); return p; }
        return null;
      } };
    this._onOverlay = () => {
      const open = bzStack().entries.length > 0;
      if (open !== this._overlay) { this._overlay = open; this._render(); }
    };
    for (const [p, v] of Object.entries(pre)) this[p] = v;
  }
  connectedCallback() {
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
    bzStack().subscribers.add(this._onOverlay);
    this._overlay = bzStack().entries.length > 0;
    this._syncClaim();
    this._render();
  }
  disconnectedCallback() {
    this._io?.disconnect(); this._io = null;
    document.removeEventListener("visibilitychange", this._onVis);
    bzStack().subscribers.delete(this._onOverlay);
    bzClaimRelease(this._claim);
    if (this._echoTimer) clearTimeout(this._echoTimer);
    if (this._stillTimer) clearTimeout(this._stillTimer);
    this._echoTimer = this._stillTimer = null;
  }
  attributeChangedCallback(name) {
    if (name === "added") { this._echoDone = false; }
    if (name === "pending" && !this.hasAttribute("pending")) {
      this._still = false;
      if (this._stillTimer) clearTimeout(this._stillTimer);
      this._stillTimer = null;
    }
    if (name === "mode") this._syncClaim();
    if (this.isConnected) this._render();
  }
  _pause() {
    if (this.R) this.R.bar.dataset.paused = String(this._off || this._hiddenDoc);
  }
  _syncClaim() {
    if (this.isConnected && this.getAttribute("mode") === "fixed")
      bzClaimRegister(this._claim);
    else bzClaimRelease(this._claim);
  }
  focusPrimary() { return this._claim.focusPrimary(); }
  focus() { this.focusPrimary(); }
  get strings() { return this._strings; }
  set strings(v) {
    this._strings = v && typeof v === "object" ? v : null;
    if (this.isConnected) this._render();
  }
  a(n) { return this.getAttribute(n); }
  s(n) { const v = this.a(n); return v && v.trim() ? v.trim() : null; }
  b(n) { return this.hasAttribute(n); }
  e(n, vs) { const v = this.a(n); return vs.includes(v) ? v : null; }
  m(n) {
    const v = this.a(n);
    if (v === null || !/^(0|[1-9][0-9]*)$/.test(bzFold(v))) return null;
    const x = Number(bzFold(v));
    return Number.isSafeInteger(x) ? x : null;
  }
  url(n) {
    const v = this.a(n);
    if (!v || /[\s\\]/.test(v) || /[\u0000-\u001f\u007f]/.test(v)
      || v.startsWith("//")) return null;
    if (/^https?:\/\//i.test(v)) {
      try {
        const u = new URL(v);
        return (u.protocol === "http:" || u.protocol === "https:")
          && !u.username && !u.password && !!u.hostname ? v : null;
      } catch { return null; }
    }
    return /^[a-z][a-z0-9+.-]*:/i.test(v) ? null : v;
  }
  _hostBn() {
    const s = this._strings;
    return !!(s && s.bn && typeof s.bn === "object" && Object.keys(s.bn).length);
  }
  t(k, vars = {}) {
    const s = this._strings, loc = bzLocale(this);
    const cand = [this.s("label-" + kebab(k)),
      s && s[loc] && s[loc][k], s && s[k], s && s.en && s.en[k]];
    let v = STR[k] || k;
    const want = [...v.matchAll(/\{(\w+)\}/g)].map((x) => x[1]).sort().join(",");
    for (const c of cand) {
      if (typeof c !== "string" || !c.trim()) continue;
      const got = [...c.matchAll(/\{(\w+)\}/g)].map((x) => x[1]).sort().join(",");
      if (got === want) { v = c; break; }
    }
    return String(v).replace(/\{(\w+)\}/g, (_, x) => vars[x] ?? "");
  }
  _amt(p, sys) {
    return `<bdi class="am"><span class="tk" aria-hidden="true">৳</span>${bzMoney(p, sys, false)}</bdi>`;
  }
  _words(p, sys) {
    const taka = Math.floor(p / 100), rest = p % 100;
    return rest === 0
      ? this.t("priceWords", { amount: bzMoney(p, sys, false) })
      : this.t("priceWordsPoisha", {
          taka: bzDig(bzGroup(taka), sys),
          poisha: bzDig(String(rest).padStart(2, "0"), sys) });
  }
  _hidden() {
    return this.b("suppressed") || this._claimLost
      || (this.b("keyboard-open") && this.a("mode") === "fixed");
  }
  _d() {
    const loc = bzLocale(this);
    const sys = bzSys(this, "M", loc);
    const pid = this.s("product-id"), name = this.s("product-name");
    const variantId = this.s("variant-id");
    const basis = this.e("price-basis", ["exact", "from", "range", "unavailable"]);
    const price = this.m("price-poisha");
    const min = this.m("price-min-poisha"), max = this.m("price-max-poisha");
    let kind = "unavailable", figure = null, lo = null, hi = null;
    if (basis === "exact" && price !== null && price > 0) {
      kind = "exact"; figure = price;
    } else if ((basis === "from" || basis === "range")
      && min !== null && max !== null && min > 0 && max > min) {
      kind = basis; lo = min; hi = max; figure = min;
    }
    /* min >= max, zero, absent or unlabelled basis: unavailable.
       A from/range span with one price is never dressed as exact
       without a selected variant and an exact figure (8.2). */
    const stock = this.e("stock-state", ["in-stock", "out-of-stock", "not-made"]);
    const err = this.e("error",
      ["buy-failed", "add-failed", "notify-failed", "invalid-data"]);
    return { loc, sys, pid, name, variantId, kind, figure, lo, hi, stock, err,
      variantLabel: this.s("variant-label"),
      kindLabel: this.s("variant-kind-label"),
      stockLabel: this.s("stock-label"),
      disabled: this.b("disabled"),
      disabledReason: this.s("disabled-reason"),
      pending: this.b("pending"),
      pendingAction: this.e("pending-action", ["primary", "add"]) || "primary",
      loading: this.b("loading"),
      showAdd: this.b("show-add-to-cart"),
      added: this.b("added"), subscribed: this.b("subscribed"),
      href: this.url("href") };
  }
  /* Primary mode: buy | choose | notify | subscribed | blocked.
     Blocked reasons: variant-required, price-unavailable, not-made,
     disabled, product-unavailable. */
  _mode(d) {
    if (!d.pid || d.err === "invalid-data")
      return { mode: "blocked", reason: "product-unavailable", label: "buyNow" };
    if (d.disabled)
      return { mode: "blocked", reason: "disabled",
        label: d.stock === "out-of-stock" ? "notifyMe" : "buyNow" };
    if (d.stock === "out-of-stock")
      return d.subscribed
        ? { mode: "subscribed", label: "notifySubscribed" }
        : { mode: "notify", label: "notifyMe" };
    if (d.stock === "not-made")
      return { mode: "blocked", reason: "not-made", label: "chooseOptions" };
    if (d.kind === "from" || d.kind === "range")
      return { mode: "blocked", reason: "variant-required", label: "chooseOptions" };
    if (d.kind !== "exact")
      return { mode: "blocked", reason: "price-unavailable", label: "buyNow" };
    return { mode: "buy", label: "buyNow" };
  }
  _qualifier(d, mode) {
    if (d.err && d.err !== "invalid-data") {
      const key = { "buy-failed": "errorBuyFailed",
        "add-failed": "errorAddFailed",
        "notify-failed": "errorNotifyFailed" }[d.err];
      return { text: this.s("error-label") || this.t(key), err: true };
    }
    if (mode.reason === "product-unavailable")
      return { text: this.t("productUnavailable") };
    if (mode.reason === "disabled")
      return { text: d.disabledReason || this.t("disabledGeneric") };
    if (d.stock === "out-of-stock")
      return { text: d.stockLabel || this.t("outOfStock") };
    if (mode.reason === "not-made")
      return { text: d.stockLabel || this.t("notMade") };
    if (d.kind === "exact") return { text: this.t("deliveryLater") };
    if (d.kind === "from")
      return { text: d.kindLabel
        ? this.t("chooseVariant", { kind: d.kindLabel })
        : this.t("chooseVariantNoKind") };
    if (d.kind === "range")
      return { text: d.kindLabel
        ? this.t("dependsVariant", { kind: d.kindLabel })
        : this.t("dependsNoKind") };
    return { text: this.t("priceUnavailable") };
  }
  _priceHTML(d) {
    if (d.kind === "unavailable" || d.err === "invalid-data" || !d.pid)
      return { html: esc(this.t("priceUnavailable")), unav: true };
    let vis, words;
    if (d.kind === "exact") {
      vis = esc(this.t("priceExact", { amount: "\u0001" }))
        .replace("\u0001", this._amt(d.figure, d.sys));
      words = this._words(d.figure, d.sys);
    } else if (d.kind === "from") {
      vis = esc(this.t("priceFrom", { amount: "\u0001" }))
        .replace("\u0001", this._amt(d.lo, d.sys));
      words = this.t("priceFromWords", { amount: this._words(d.lo, d.sys) });
    } else {
      vis = esc(this.t("priceRange", { low: "\u0001", high: "\u0002" }))
        .replace("\u0001", this._amt(d.lo, d.sys))
        .replace("\u0002", this._amt(d.hi, d.sys));
      words = this.t("priceRangeWords", {
        low: this._words(d.lo, d.sys), high: this._words(d.hi, d.sys) });
    }
    return { html: `<span class="vh">${esc(words)}</span>`
      + `<span aria-hidden="true">${vis}</span>`, unav: false, words };
  }
  _primaryName(d, mode, label, priceWords) {
    let name;
    if (mode.mode === "notify")
      name = d.name ? this.t("notifyName", { label, name: d.name })
        : this.t("notifyNameNoName", { label });
    else if (mode.mode === "subscribed")
      name = d.name ? this.t("subscribedName", { name: d.name })
        : this.t("subscribedNoName");
    else if (mode.label === "chooseOptions") {
      const price = priceWords || this.t("priceUnavailable");
      name = d.name ? this.t("chooseName", { label, name: d.name, price })
        : this.t("chooseNameNoName", { label, price });
    } else if (d.kind === "exact" && d.name && d.variantLabel)
      name = this.t("buyNameVariant", { label, name: d.name,
        variant: d.variantLabel, amount: this._words(d.figure, d.sys),
        delivery: this.t("deliveryLater") });
    else if (d.kind === "exact" && d.name)
      name = this.t("buyName", { label, name: d.name,
        amount: this._words(d.figure, d.sys),
        delivery: this.t("deliveryLater") });
    else if (d.kind === "exact")
      name = this.t("buyNameNoName", { label,
        amount: this._words(d.figure, d.sys),
        delivery: this.t("deliveryLater") });
    else name = label;
    if (mode.mode === "blocked")
      name = this.t("disabledName",
        { action: name, reason: this._qualifier(d, mode).text });
    return name;
  }
  _primaryEl() { return this.R.pslot.firstElementChild; }
  _ensurePrimary(tag) {
    if (this._primaryTag === tag && this._primaryEl()) return this._primaryEl();
    const hadFocus = this._primaryEl()
      && this.shadowRoot.activeElement === this._primaryEl();
    const el = document.createElement(tag);
    el.className = "primary";
    el.setAttribute("part", "primary");
    if (tag === "button") el.type = "button";
    el.addEventListener("click", (e) => this._onPrimary(e));
    this.R.pslot.replaceChildren(el);
    this._primaryTag = tag;
    if (hadFocus) el.focus({ preventScroll: true });
    return el;
  }
  _render() {
    const d = this._d();
    const mode = this._mode(d);
    const hidden = this._hidden();
    const { bar, stack, price, qual, add, skel } = this.R;
    const dv = DESIGN_VARIANTS.includes(this.a("variant"))
      ? this.a("variant") : null;
    bar.dataset.variant = dv ?? "default";
    bar.className = "bar" + (dv ? ` dv dv-${dv}` : "");
    bar.lang = d.loc === "bn" && (BN_REVIEWED || this._hostBn()) ? "bn" : "en";
    bar.setAttribute("aria-label",
      this.s("label") || this.t("regionLabel"));
    if (d.loading) {
      bar.setAttribute("aria-busy", "true");
      bar.setAttribute("aria-label",
        this.s("label") || this.t("loading"));
    } else bar.removeAttribute("aria-busy");
    stack.hidden = d.loading;
    add.hidden = d.loading || !d.showAdd || d.stock === "out-of-stock";
    skel.hidden = !d.loading;
    const p = this._priceHTML(d);
    price.className = "price" + (p.unav ? " unav" : "");
    if (price._html !== p.html) { price.innerHTML = p.html; price._html = p.html; }
    const q = this._qualifier(d, mode);
    qual.className = "qual" + (q.err ? " err" : "");
    const qhtml = (q.err ? icon("error-cross", 16) : "")
      + `<span><bdi>${esc(q.text)}</bdi></span>`;
    if (qual._html !== qhtml) { qual.innerHTML = qhtml; qual._html = qhtml; }
    /* primary */
    const label = this.t(mode.label);
    const useAnchor = mode.mode === "buy" && !!d.href && !d.loading;
    const primary = this._ensurePrimary(useAnchor ? "a" : "button");
    primary.hidden = d.loading;
    if (useAnchor) primary.setAttribute("href", d.href);
    const pendingPrimary = d.pending && d.pendingAction === "primary";
    if (pendingPrimary && !this._still && !this._stillTimer)
      this._stillTimer = setTimeout(() => {
        this._stillTimer = null; this._still = true; this._render();
      }, 3000);
    const primaryIcon = mode.mode === "notify" ? icon("bell", 20)
      : mode.mode === "subscribed" ? icon("check", 20) : "";
    const phtml = (pendingPrimary
        ? `<span class="spn">${icon("spinner-arc", 20)}</span>` : primaryIcon)
      + `<span class="lab">${esc(label)}</span>`
      + (pendingPrimary && this._still
        ? `<span class="still">${esc(this.t("stillWorking"))}</span>` : "");
    if (primary._html !== phtml) { primary.innerHTML = phtml; primary._html = phtml; }
    primary.className = "primary"
      + (mode.mode === "notify" || mode.mode === "subscribed" ? " notify" : "")
      + (mode.reason === "disabled" || mode.reason === "product-unavailable"
        || mode.reason === "price-unavailable" ? " off" : "");
    primary.setAttribute("aria-label",
      this._primaryName(d, mode, label, p.words));
    const pDisabled = mode.mode === "blocked" || mode.mode === "subscribed"
      || d.pending;
    primary.setAttribute("aria-disabled", pDisabled ? "true" : "false");
    primary.setAttribute("aria-busy", pendingPrimary ? "true" : "false");
    if (mode.mode === "blocked" || q.err)
      primary.setAttribute("aria-describedby", "bz-qual");
    else primary.removeAttribute("aria-describedby");
    /* add-to-cart icon action */
    if (!add.hidden) {
      const pendingAdd = d.pending && d.pendingAction === "add";
      const echo = d.added && !this._echoDone && mode.mode === "buy";
      if (echo && !this._echoTimer)
        this._echoTimer = setTimeout(() => {
          this._echoTimer = null; this._echoDone = true; this._render();
        }, 1600);
      const ahtml = pendingAdd
        ? `<span class="spn">${icon("spinner-arc", 24)}</span>`
        : icon(echo ? "check" : "cart", 24);
      if (add._html !== ahtml) { add.innerHTML = ahtml; add._html = ahtml; }
      let aname = echo
        ? (d.name ? this.t("addedName", { name: d.name })
          : this.t("addedNoName"))
        : (d.name ? this.t("addToCartName", { name: d.name })
          : this.t("addToCartNoName"));
      const aBlocked = mode.mode === "blocked";
      if (aBlocked)
        aname = this.t("disabledName", { action: aname, reason: q.text });
      add.setAttribute("aria-label", aname);
      add.className = "add" + (mode.reason === "disabled"
        || mode.reason === "product-unavailable"
        || mode.reason === "price-unavailable" ? " off" : "");
      add.setAttribute("aria-disabled",
        aBlocked || d.pending || echo ? "true" : "false");
      add.setAttribute("aria-busy", pendingAdd ? "true" : "false");
      if (aBlocked) add.setAttribute("aria-describedby", "bz-qual");
      else add.removeAttribute("aria-describedby");
    }
    /* claim / keyboard / overlay chrome */
    bar.classList.toggle("suppressed", hidden);
    bar.inert = hidden || this._overlay;
    if (hidden) bar.setAttribute("aria-hidden", "true");
    else bar.removeAttribute("aria-hidden");
    this.dataset.state = this.b("suppressed") || this._claimLost
      ? "suppressed"
      : this.b("keyboard-open") && this.a("mode") === "fixed"
        ? "keyboard-open"
        : d.loading ? "loading"
        : mode.mode === "blocked" ? "blocked"
        : mode.mode;
  }
  _guard(e) {
    if (this._hidden() || this._overlay || this.b("loading")
      || this.b("pending")) {
      if (e) e.preventDefault();
      return false;
    }
    return true;
  }
  _emitInvalid(d, reason) {
    if (!d.pid) return;
    this.dispatchEvent(new CustomEvent("bz-buy-invalid", {
      bubbles: true, composed: true,
      detail: { productId: d.pid, variantId: d.variantId,
        sellerId: this.s("seller-id"), reason, source: "sticky-buy-bar" } }));
  }
  _onPrimary(e) {
    if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey
      || e.button !== 0)) return;
    if (!this._guard(e)) return;
    const d = this._d(), mode = this._mode(d);
    if (mode.mode === "subscribed") { e?.preventDefault(); return; }
    if (mode.mode === "blocked") {
      e?.preventDefault();
      this._emitInvalid(d, mode.reason);
      return;
    }
    if (mode.mode === "notify") {
      this.dispatchEvent(new CustomEvent("bz-restock-subscribe", {
        bubbles: true, composed: true,
        detail: { productId: d.pid, variantId: d.variantId,
          sellerId: this.s("seller-id"), source: "sticky-buy-bar" } }));
      return;
    }
    const ev = new CustomEvent("bz-checkout-continue", {
      bubbles: true, composed: true, cancelable: true,
      detail: { productId: d.pid, variantId: d.variantId,
        sellerId: this.s("seller-id"), source: "buy-now",
        pricePoisha: d.figure, currency: "BDT" } });
    if (!this.dispatchEvent(ev)) e?.preventDefault();
  }
  _onAdd(e) {
    if (!this._guard(e)) return;
    const d = this._d(), mode = this._mode(d);
    if (d.added && !this._echoDone && mode.mode === "buy") return;
    if (mode.mode === "blocked") { this._emitInvalid(d, mode.reason); return; }
    if (mode.mode !== "buy") return;
    this.dispatchEvent(new CustomEvent("bz-cart-add", {
      bubbles: true, composed: true,
      detail: { productId: d.pid, variantId: d.variantId,
        sellerId: this.s("seller-id"), quantity: 1,
        source: "sticky-buy-bar", pricePoisha: d.figure,
        currency: "BDT" } }));
  }
}
for (const a of BASE) {
  const p = a.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  Object.defineProperty(BzStickyBuyBar.prototype, p, {
    get() { return BOOLS.has(a) ? this.hasAttribute(a) : this.getAttribute(a); },
    set(v) {
      if (BOOLS.has(a)) { if (v) this.setAttribute(a, ""); else this.removeAttribute(a); }
      else if (v === null || v === undefined) this.removeAttribute(a);
      else this.setAttribute(a, String(v));
    }
  });
}
if (!customElements.get("bz-sticky-buy-bar"))
  customElements.define("bz-sticky-buy-bar", BzStickyBuyBar);
