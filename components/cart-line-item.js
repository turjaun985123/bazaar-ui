/* bz-cart-line-item: one line, one seller/parcel scope; zero imports.
Stepper cart-size, price-tag cart-line, stock cart patterns replicated.
Remove/save are host intents answered by the fixed 10s undo toast (spec 8). variant: loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay; absent/unknown = default design.
Unreviewed Bangla never renders: bn without host strings falls back to English. */
const BN_REVIEWED = false; /* no built-in Bangla table; labelled English fallback */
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
const IC={trash:'<path d="M4 6.5h16M9.5 6.5V4.5h5v2"/><path d="M6 6.5l1.1 12A2 2 0 0 0 9.1 20h5.8a2 2 0 0 0 2-1.5L18 6.5"/><path d="M10 10.5v6M14 10.5v6"/>',
bookmark:'<path d="M6.8 20.4V5.6A1.8 1.8 0 0 1 8.6 3.8h6.8a1.8 1.8 0 0 1 1.8 1.8v14.8l-5.2-3.8-5.2 3.8Z"/>',
store:'<path d="M4.4 8.8L6.2 4.2h11.6l1.8 4.6a2.6 2.6 0 0 1-5.1 0 2.6 2.6 0 0 1-5 0 2.6 2.6 0 0 1-5.1 0Z"/><path d="M6.6 11.2v7a1.8 1.8 0 0 0 1.8 1.8h7.2a1.8 1.8 0 0 0 1.8-1.8v-7"/><path d="M9.8 20v-3.2a2.2 2.2 0 0 1 4.4 0V20"/>',
truck:'<path d="M3.4 6h10.8v9.8H3.4Z"/><path d="M14.2 9.8h3.2l3.2 3.6v2.4h-6.4"/><circle cx="7.4" cy="18.4" r="1.5" fill="currentColor" stroke="none"/><circle cx="17" cy="18.4" r="1.5" fill="currentColor" stroke="none"/>',
minus:'<path d="M5 12h14"/>',plus:'<path d="M12 5v14M5 12h14"/>',
"warning-triangle":'<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
"error-cross":'<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
"info-circle":'<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
clock:'<circle cx="12" cy="12" r="8.4"/><path d="M12 7.4V12l3.4 2"/>',
"check-disc":'<circle cx="12" cy="12" r="8.4"/><path d="M8.2 12.4l2.6 2.6 5-5.4"/>',
"spinner-arc":'<path d="M12 4.4A7.6 7.6 0 1 1 4.4 12"/>'};
const icon=(k,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" data-icon="${k}">${IC[k]}</svg>`;
/* bz-strings:begin */
const STR={titleUnavail:"Item name unavailable",sellerUnavail:"Seller unavailable",each:"each",was:"Was",now:"Now",
priceUnavail:"Price unavailable",priceUpdating:"Price updating",free:"Free",total:"Line total",
excluded:"Not included in total",totalUnavail:"Total unavailable",discount:"Includes {amount} seller discount",
updating:"Updating",removeName:"Remove {title} from cart",save:"Save for later",
saveName:"Save {title} for later",qtyFor:"Quantity for {title}",decrease:"Decrease quantity of {title}",
increase:"Increase quantity of {title}",qtyUnavail:"Quantity unavailable",qtyDisplay:"Qty {n}",
qtyUpdating:"Updating quantity",qtyUpdatingTo:"Updating quantity to {n}",qtyAnnounce:"Quantity {n}",
qtyBack:"Quantity back to {value}",limitStock:"Only {max} available",limitPerOrder:"Limit {max} per order",
limitPerCustomer:"Limit {max} per customer",limitSellerMax:"Seller limit {max}",limitPromo:"Offer applies up to {max}",
limitMinOrder:"Minimum order {min}",limitPack:"Sold in packs of {step}",limitSellerMin:"Seller minimum {min}",
limitMax:"Maximum is {max}",limitMin:"Minimum is {min}",entryNaN:"Enter a whole number",
entryGrid:"Order in multiples of {step}",boundAbove:"Only {max} available now — reduce quantity to {max} or less",
boundGrid:"Now sold in packs of {step} — choose {below} or {above}",ack:"Keep at new price",
ackName:"Keep {title} at the new price, {now} taka each",ackSeller:"Keep with new seller",
priceIncreased:"Price increased from {was} to {now} each since you added it",
sellerChanged:"Seller changed since you added it — now sold by {seller}",inStock:"In stock",
low:"Only {n} left",insufficient:"Only {n} left — your cart has {m}",out:"Out of stock",
discontinued:"Discontinued — this seller will not restock this item",unknown:"Stock not confirmed",
unknownNote:"The seller has not confirmed stock for this item",preorder:"Preorder · ships {date}",
backorder:"Backorder · expected {date}","made-to-order":"Made to order · ships {date}",
preorderNa:"Preorder",backorderNa:"Backorder",madeToOrderNa:"Made to order",
allocLow:"Only {n} {mode} slots left",allocFull:"{mode} allocation full",shipsNa:"Shipping date not stated",
moneyNa:"Payment timing not stated — check before ordering",
slipNa:"Cancellation rights if the date slips are not stated",checked:"Checked {time}",
wasCount:"Was {p} when you added it",held:"Reserved for you until {time}",
holdEnded:"Your reservation ended at {time}",reduce:"Reduce to {n}",
reduceName:"Reduce {title} to {n}, the available quantity",delivShips:"This item ships separately",
delivPickup:"Pickup only for this item",delivZone:"This item cannot ship to the chosen zone",
delivDispatch:"Dispatches {date}",delivCod:"Cash on delivery is not available for this item",
variantMissing:"This size is no longer available",delisted:"This item is no longer listed",
illustration:"Illustration",noPhoto:"No photo",refLowest:"Lowest in 30 days",refMrp:"MRP"};
/* bz-strings:end */
const ATTRS=("entity-id product-id variant-id seller-id parcel-id title href variant-label variant-swatch sku seller-name node-label grouped surface heading-level image art-key unit-poisha previous-unit-poisha price-changed-at acknowledged reference-poisha reference-kind price-state free-reason line-total-poisha line-discount-poisha quantity quantity-min quantity-max quantity-step quantity-min-reason quantity-max-reason quantity-readonly confirm quantity-pending quantity-pending-value quantity-pending-seq quantity-error stock-mode stock-count stock-count-kind stock-checked-at server-now stock-previous-count stock-previous-mode low-stock-threshold ships-at money-timing-label slip-rights-label hold-state hold-expires-at hold-scope-label show-stock-confirmation delivery-exception delivery-label identity-state payable payable-reason actions pending-action action-error disabled loading numerals locale theme motion variant").split(" ");
const PROPS=("entityId productId variantId sellerId parcelId title href variantLabel variantSwatch sku sellerName nodeLabel grouped surface headingLevel image artKey unitPoisha previousUnitPoisha priceChangedAt acknowledged referencePoisha referenceKind priceState freeReason lineTotalPoisha lineDiscountPoisha quantity quantityMin quantityMax quantityStep quantityMinReason quantityMaxReason quantityReadonly confirm quantityPending quantityPendingValue quantityPendingSeq quantityError stockMode stockCount stockCountKind stockCheckedAt serverNow stockPreviousCount stockPreviousMode lowStockThreshold shipsAt moneyTimingLabel slipRightsLabel holdState holdExpiresAt holdScopeLabel showStockConfirmation deliveryException deliveryLabel identityState payable payableReason actions pendingAction actionError disabled loading numerals locale theme motion variant strings checkoutBlocked derivedState dataQuality").split(" ");
const DV=["loud-bazaar","premium-river","neo-brutal","rickshaw-art","swiss-grid","night-market","deal-machine","soft-clay"];
const CSS=`:host{display:block;container-type:inline-size;container-name:bz-card;color-scheme:light dark;color:var(--_text);
--_surface:var(--bz-surface,light-dark(#FFFDF7,#1E1C1A));--_surface-inset:var(--bz-surface-inset,light-dark(#EAE0C9,#0F0E0C));
--_text:var(--bz-text,light-dark(#1D2A23,#F7ECDE));--_text-muted:var(--bz-text-muted,light-dark(#4C5A50,#CDBFAC));
--_border:var(--bz-border,light-dark(#D9CFB8,#4B463F));--_border-strong:var(--bz-border-strong,light-dark(#776F5C,#958A7A));
--_primary-text:var(--bz-primary-text,light-dark(#06444A,#41CBEB));--_primary-soft:var(--bz-primary-soft,light-dark(#DCEEE9,#1E3438));
--_danger-text:var(--bz-danger-text,light-dark(#9C1F18,#FF8E80));--_danger-tint:var(--bz-danger-tint,light-dark(#F9E3DE,#4E251E));
--_warning-text:var(--bz-warning-text,light-dark(#7A4703,#FFBD54));--_success-text:var(--bz-success-text,light-dark(#2F611F,#8BFD40));
--_info-text:var(--bz-info-text,light-dark(#06444A,#D1DCFF));--_focus-inner:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));
--_focus-ring:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));--_radius-md:var(--bz-radius-md,12px);
--_radius-lg:var(--bz-radius-lg,16px);--_radius-pill:var(--bz-radius-pill,999px);
--_duration-1:var(--bz-duration-1,120ms);--_period-spinner:var(--bz-period-spinner,900ms);
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;--_sp1:var(--bz-space-1,0.125rem);--_sp2:var(--bz-space-2,0.25rem);--_sp3:var(--bz-space-3,0.375rem);--_sp4:var(--bz-space-4,0.5rem);--_sp5:var(--bz-space-5,0.75rem);--_sp6:var(--bz-space-6,1rem);--_sp14:var(--bz-space-14,6rem);--_tk-gap:.06em;--_accent:var(--bz-accent,#F0A202);--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-marigold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-mint:#BFE0D6;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-sand:#FFE7CF;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-blue-soft:#A2D8FF;--_v-pink-soft:#FFC7D6;--_v-gold-pale:#FFF3CF;--_v-gold-soft:#FFE0A1;font-family:var(--_font)}
:host([theme="dark"]){color-scheme:dark}:host([theme="light"]){color-scheme:light}
*{box-sizing:border-box}button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
button[aria-disabled="true"]{cursor:not-allowed}svg{flex:none}[hidden]{display:none!important}
article{position:relative;display:grid;grid-template-columns:88px minmax(0,1fr);gap:var(--_sp5);padding:var(--_sp5);background:var(--_surface);border:1px solid var(--_border);border-radius:var(--_radius-lg);overflow:clip;min-block-size:112px}
:host([surface="panel"]) article{background:transparent;border:0;border-radius:0}
:host([surface="panel"]:not(:last-of-type)) article::after{content:"";position:absolute;inset-inline:calc(var(--_sp14) + var(--_sp6)) var(--_sp5);inset-block-end:0;border-block-end:1px solid var(--_border)}
.m{position:relative;inline-size:88px;block-size:88px;border-radius:var(--_radius-md);background:var(--_surface-inset);overflow:hidden}
.m img,.m slot::slotted(*){inline-size:100%;block-size:100%;object-fit:contain;display:block}
.p{position:absolute;inset:var(--_sp4);border:1.5px dashed var(--_border-strong);border-radius:8px}
article.u .m img,article.u .m slot,article.u .p{opacity:.55}
.ch{position:absolute;inset-block-end:var(--_sp4);inset-inline-end:var(--_sp4);min-block-size:24px;padding:var(--_sp1) var(--_sp4);border-radius:var(--_radius-pill);background:var(--_surface);color:var(--_text);border:1px solid var(--_border-strong);font-size:0.75rem;font-weight:600;line-height:1.125rem}
.c{min-inline-size:0;display:flex;flex-direction:column}.tr{display:flex;gap:var(--_sp4);align-items:flex-start}
h2,h3,h4{flex:1;min-inline-size:0;margin:0;font-size:0.875rem;line-height:1.25rem;font-weight:600;min-block-size:40px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
h2 a,h3 a,h4 a{color:var(--_text);text-decoration:none}
.rm{inline-size:44px;block-size:44px;min-inline-size:44px;display:grid;place-items:center;border-radius:var(--_radius-pill);color:var(--_text-muted);transition:background-color var(--_duration-1),color var(--_duration-1)}
.mt{display:flex;align-items:center;gap:var(--_sp3);min-block-size:18px;font-size:0.8125rem;line-height:1.125rem;color:var(--_text-muted);white-space:nowrap;overflow:hidden}
.sg{overflow:hidden;text-overflow:ellipsis;min-inline-size:0}
.sw{inline-size:20px;block-size:20px;border-radius:50%;border:1px solid var(--_border-strong);flex:none}
.un{display:flex;flex-wrap:wrap;align-items:baseline;gap:var(--_sp2) var(--_sp4);min-block-size:20px;font-size:0.875rem;line-height:1.25rem;font-weight:600}
.ql{font-size:0.8125rem;font-weight:400;color:var(--_text-muted)}
.am{unicode-bidi:isolate;direction:ltr;white-space:nowrap;font-variant-numeric:tabular-nums}
.tk{font-size:.82em;margin-inline-end:var(--_tk-gap)}s.am{color:var(--_text-muted);font-weight:400;text-decoration-thickness:.0625em}
.ex{border-inline-start:3px solid var(--_border-strong);padding-inline-start:var(--_sp5);margin-block:var(--_sp3);display:flex;flex-direction:column;gap:var(--_sp2)}
.ex.dg{border-inline-start-color:var(--_danger-text)}.ex.wn{border-inline-start-color:var(--_warning-text)}
.ex.inf{border-inline-start-color:var(--_info-text)}.ex.ok{border-inline-start-color:var(--_success-text)}
.st{display:flex;gap:var(--_sp4);align-items:flex-start;font-size:0.9375rem;line-height:1.375rem;font-weight:600}
.st svg{margin-block-start:calc(var(--_sp1) + var(--_sp1) / 2)}.st.dg{color:var(--_danger-text)}.st.wn{color:var(--_warning-text)}
.st.inf{color:var(--_info-text)}.st.ok{color:var(--_success-text)}
.qr{font-size:0.8125rem;line-height:1.125rem;color:var(--_text-muted)}
.rc{display:flex;flex-wrap:wrap;gap:var(--_sp4);margin-block-start:var(--_sp4)}.rc ::slotted(button),.rc ::slotted(a){min-block-size:44px}
.sc{min-block-size:44px;padding-inline:calc(var(--_sp5) + var(--_sp1));border:1.5px solid var(--_border-strong);border-radius:var(--_radius-md);font-size:0.875rem;font-weight:600;color:var(--_primary-text);display:inline-flex;align-items:center;gap:var(--_sp4)}
.ar{display:flex;flex-wrap:wrap;align-items:center;gap:var(--_sp2) var(--_sp5);margin-block-start:auto;padding-block-start:var(--_sp3)}
.w{display:flex;flex-direction:column;gap:var(--_sp1)}
.sp{display:flex;align-items:stretch;min-inline-size:136px;min-block-size:44px;border:1.5px solid var(--_border-strong);border-radius:var(--_radius-pill);overflow:hidden;background:var(--_surface)}
.sp.ds{border-style:dashed;background:var(--_surface-inset);align-items:center;justify-content:center;padding-inline:var(--_sp5);font-size:0.875rem;color:var(--_text-muted);text-align:center}
.sp button{inline-size:44px;min-block-size:44px;display:grid;place-items:center;color:var(--_text)}
.sp button[aria-disabled="true"]{color:var(--_text-muted)}
.in{display:flex;align-items:center;background:var(--_surface-inset);border-inline:1px solid var(--_border)}
.sp input{inline-size:48px;min-inline-size:48px;min-block-size:44px;border:0;background:transparent;color:var(--_text);font:inherit;font-size:1rem;font-weight:600;text-align:center;font-variant-numeric:tabular-nums;padding:0}
.sp input[aria-invalid="true"]{color:var(--_danger-text)}
.spn{animation:bzspin var(--_period-spinner) linear infinite}article[data-paused="true"] .spn{animation-play-state:paused}@keyframes bzspin{to{transform:rotate(360deg)}}
.hn,.ms{font-size:0.8125rem;line-height:1.125rem;color:var(--_text-muted);display:flex;gap:var(--_sp3);align-items:flex-start}
.ms{color:var(--_danger-text)}
.qd{min-block-size:44px;display:flex;align-items:center;font-size:0.875rem;font-weight:600}
.sv{min-block-size:44px;padding-inline:var(--_sp4);display:inline-flex;align-items:center;gap:var(--_sp3);font-size:0.875rem;font-weight:600;color:var(--_primary-text);border-radius:var(--_radius-md)}
.sv[aria-disabled="true"],.rm[aria-disabled="true"]{color:var(--_text-muted)}
.to{margin-inline-start:auto;text-align:end;min-inline-size:0}
.tl{font-size:0.6875rem;line-height:0.875rem;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--_text-muted);display:flex;gap:var(--_sp3);justify-content:flex-end;align-items:center}
.ta{font-size:1rem;line-height:1.25rem;font-weight:700}.to.x .ta{color:var(--_text-muted)}
.tq{font-size:0.75rem;line-height:1rem;color:var(--_text-muted)}
[lang="bn"] h2,[lang="bn"] h3,[lang="bn"] h4{line-height:1.55}
[lang="bn"] .mt,[lang="bn"] .qr,[lang="bn"] .hn{line-height:1.6}[lang="bn"] .st{line-height:1.65}
[lang="bn"] .tl{text-transform:none;letter-spacing:normal}
button:focus-visible,a:focus-visible,.sp:focus-within:has(input:focus){outline:none;box-shadow:0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring)}
.sp input:focus{outline:none}
@media(hover:hover) and (pointer:fine){.rm:hover{background:var(--_danger-tint);color:var(--_danger-text)}
h2 a:hover,h3 a:hover,h4 a:hover{text-decoration:underline}
.sp button:hover:not([aria-disabled="true"]){background:var(--_primary-soft);color:var(--_primary-text)}
.sv:hover,.sc:hover{background:var(--_primary-soft)}}
.vh{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.sk{position:absolute;inset:0;background:var(--_surface);padding:var(--_sp5)}
.sk i{display:block;background:var(--_surface-inset);border-radius:8px;block-size:88px;inline-size:88px}
.sk i+i{position:absolute;inset-inline:calc(var(--_sp14) + var(--_sp6)) var(--_sp5);inset-block-start:var(--_sp5);inline-size:auto;block-size:40px}
@container bz-card (max-width:419px){.sv{order:3}.to{order:2}}
@container bz-card (max-width:359px){article{grid-template-columns:72px minmax(0,1fr);min-block-size:96px}
.m,.sk i{inline-size:72px;block-size:72px}.sk i+i{inset-inline-start:var(--_sp14)}
:host([surface="panel"]:not(:last-of-type)) article::after{inset-inline-start:var(--_sp14)}}
@container bz-card (min-width:560px){article{padding:var(--_sp6)}h2,h3,h4{font-size:0.9375rem;line-height:1.375rem;min-block-size:44px}}
@media (prefers-reduced-motion:reduce){.spn{animation:none}.rm{transition:none}}
:host([motion="reduce"]) .spn{animation:none}:host([motion="reduce"]) .rm{transition:none}
:host(:dir(rtl)) .fl{transform:scaleX(-1)}
@media (forced-colors:active){article,.m,.ch,.sp,.sk{background:Canvas;color:CanvasText;border-color:CanvasText}
.mt,.ql,.qr,.hn,.tl,.tq,.to.x .ta,.st{color:CanvasText}.ex{border-inline-start-color:CanvasText}
button,.sc,.sv{color:ButtonText;background:ButtonFace;border-color:ButtonBorder}
button[aria-disabled="true"]{color:GrayText}.in{background:Field}.sp input{color:FieldText}
h2 a,h3 a,h4 a{color:LinkText;text-decoration:underline}
button:focus-visible,a:focus-visible,.sp:focus-within:has(input:focus){box-shadow:none;outline:3px solid Highlight;outline-offset:2px}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
/* Design variants: article[data-variant] marker; default unchanged. */
article.dv h2 a,article.dv h3 a,article.dv h4 a{color:inherit}
article.dv .rm,article.dv .sv,article.dv .sc{color:inherit}
article.dv .sp button,article.dv .sp input{color:inherit}
article.dv .sp input[aria-invalid="true"]{color:var(--_v-pink);font-weight:900;text-decoration:underline wavy}
article.dv .sv[aria-disabled="true"],article.dv .rm[aria-disabled="true"],article.dv .sp button[aria-disabled="true"]{opacity:.45}
article.dv .rm,article.dv .sv,article.dv .sc,article.dv .sp button{transition:transform var(--_duration-1)}
article.dv .rm:hover{}
article.dv .sv:hover,article.dv .sc:hover{}
article.dv .sp button:hover:not([aria-disabled="true"]){}
article.dv .p{border-color:currentColor;opacity:.5}
article.dv .sk{background:transparent}
article.dv .sk i{background:color-mix(in srgb,var(--_v-ink) 14%,transparent)}
article.dv button:focus-visible,article.dv a:focus-visible,article.dv .sp:focus-within:has(input:focus){outline:3px solid var(--_focus-ring);outline-offset:2px}
article.dv.dv-loud-bazaar{background:var(--_v-cream);color:var(--_text);border:2px solid var(--_v-marigold);border-radius:26px;padding-block-start:calc(var(--_sp6) + var(--_sp4));box-shadow:0 16px 34px color-mix(in srgb,var(--_v-marigold) 34%,transparent)}
article.dv-loud-bazaar::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:12px;background:repeating-linear-gradient(90deg,var(--_v-marigold) 0 30px,var(--_v-pink) 30px 60px,var(--_primary-text) 60px 90px,var(--_danger-text) 90px 120px)}
article.dv-loud-bazaar .m{border-radius:44px 44px 16px 16px;border:2px solid var(--_danger-text);background:linear-gradient(180deg,var(--_primary-soft),var(--_v-mint))}
article.dv-loud-bazaar .ch{background:var(--_v-marigold);color:var(--_v-ink);border-color:var(--_danger-text);font-weight:800}
article.dv-loud-bazaar h2,article.dv-loud-bazaar h3,article.dv-loud-bazaar h4{color:var(--_danger-text);font-weight:800;font-size:1rem}
article.dv-loud-bazaar .rm{background:var(--_v-pink);color:var(--_v-cream)}
article.dv-loud-bazaar .mt{color:var(--_primary-text);font-weight:700}
article.dv-loud-bazaar .un{color:var(--_danger-text);font-size:1rem}
article.dv-loud-bazaar .ex{background:var(--_v-marigold-soft);border-inline-start-color:var(--_v-marigold);border-radius:14px;padding-block:var(--_sp4);padding-inline-end:var(--_sp4)}
article.dv-loud-bazaar .sp{background:var(--_v-marigold);color:var(--_v-ink);border:2px solid var(--_danger-text);box-shadow:0 6px 0 color-mix(in srgb,var(--_danger-text) 55%,transparent)}
article.dv-loud-bazaar .in{background:var(--_v-cream);border-inline-color:var(--_danger-text)}
article.dv-loud-bazaar .sv{background:var(--_primary-text);color:var(--_v-cream);border-radius:var(--_radius-pill);font-weight:800}
article.dv-loud-bazaar .sc{background:var(--_danger-text);color:var(--_v-cream);border-color:var(--_danger-text);border-radius:var(--_radius-pill)}
article.dv-loud-bazaar .to{background:var(--_v-marigold-soft);border:2px dashed var(--_danger-text);border-radius:16px;padding:var(--_sp3) var(--_sp4)}
article.dv-loud-bazaar .tl{color:var(--_primary-text)}
article.dv-loud-bazaar .ta{color:var(--_danger-text);font-size:1.25rem;font-weight:900}
article.dv.dv-premium-river{background:linear-gradient(150deg,color-mix(in srgb,var(--_primary-text) 72%,var(--_v-night)),color-mix(in srgb,var(--_primary-text) 38%,var(--_v-night)));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_accent) 55%,transparent);border-radius:8px;box-shadow:0 22px 44px color-mix(in srgb,var(--_v-night) 55%,transparent)}
article.dv-premium-river .m{border-radius:50%;border:2px solid var(--_accent);background:color-mix(in srgb,var(--_v-cream) 8%,transparent)}
article.dv-premium-river .ch{background:var(--_v-night);color:var(--_accent);border-color:var(--_accent);letter-spacing:.1em;text-transform:uppercase;font-size:.625rem}
article.dv-premium-river h2,article.dv-premium-river h3,article.dv-premium-river h4{font-family:serif;font-weight:500;font-size:1.1875rem;letter-spacing:.01em}
article.dv-premium-river .rm{border:1px solid color-mix(in srgb,var(--_accent) 60%,transparent);color:var(--_accent)}
article.dv-premium-river .mt,article.dv-premium-river .ql,article.dv-premium-river .qr,article.dv-premium-river .hn,article.dv-premium-river .tq{color:color-mix(in srgb,var(--_v-cream) 74%,var(--_primary-text))}
article.dv-premium-river .mt{letter-spacing:.12em;text-transform:uppercase;font-size:.6875rem}
article.dv-premium-river .un{color:var(--_accent);font-family:serif;font-size:1.0625rem}
article.dv-premium-river .ex{background:color-mix(in srgb,var(--_v-cream) 7%,transparent);border-inline-start-color:var(--_accent);padding-block:var(--_sp4);padding-inline-end:var(--_sp4)}
article.dv-premium-river .st{color:var(--_v-cream)}
article.dv-premium-river .ms{color:var(--_v-pink-soft)}
article.dv-premium-river .sp{background:transparent;color:var(--_v-cream);border:1px solid var(--_accent);border-radius:0}
article.dv-premium-river .sp button{color:var(--_accent)}
article.dv-premium-river .in{background:transparent;border-inline-color:color-mix(in srgb,var(--_accent) 45%,transparent)}
article.dv-premium-river .sv{color:var(--_accent);letter-spacing:.13em;text-transform:uppercase;font-size:.75rem;border-radius:0}
article.dv-premium-river .sc{background:var(--_accent);color:var(--_v-ink);border-color:var(--_accent);border-radius:0;letter-spacing:.1em;text-transform:uppercase;font-size:.75rem}
article.dv-premium-river .to{border-inline-start:1px solid color-mix(in srgb,var(--_accent) 45%,transparent);padding-inline-start:var(--_sp5)}
article.dv-premium-river .tl{color:var(--_accent);letter-spacing:.16em}
article.dv-premium-river .ta{color:var(--_accent);font-family:serif;font-weight:500;font-size:1.5rem}
article.dv.dv-neo-brutal{background:var(--_v-paper);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:9px 9px 0 var(--_v-ink);margin-inline-end:var(--_sp5);margin-block-end:var(--_sp5)}
article.dv-neo-brutal .m{border:3px solid var(--_v-ink);border-radius:0;background:var(--_v-yellow);box-shadow:5px 5px 0 var(--_v-ink)}
article.dv-neo-brutal .ch{background:var(--_v-pink);color:var(--_v-cream);border:2px solid var(--_v-ink);border-radius:0;font-weight:900;text-transform:uppercase;transform:rotate(-3deg)}
article.dv-neo-brutal h2,article.dv-neo-brutal h3,article.dv-neo-brutal h4{font-weight:900;font-size:1rem;text-transform:uppercase;letter-spacing:-.01em}
article.dv-neo-brutal .rm{background:var(--_v-yellow);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:3px 3px 0 var(--_v-ink)}
article.dv-neo-brutal .mt{color:var(--_v-ink);text-transform:uppercase;font-size:.6875rem;font-weight:800;letter-spacing:.07em}
article.dv-neo-brutal .un{align-self:flex-start;background:var(--_v-yellow);color:var(--_v-ink);border:2px solid var(--_v-ink);box-shadow:3px 3px 0 var(--_v-ink);padding:var(--_sp1) var(--_sp3);font-weight:900}
article.dv-neo-brutal .ql{color:var(--_v-ink)}
article.dv-neo-brutal .ex{background:var(--_v-pink-soft);border:3px solid var(--_v-ink);border-inline-start:8px solid var(--_v-pink);padding:var(--_sp4)}
article.dv-neo-brutal .sp{background:var(--_v-paper);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink)}
article.dv-neo-brutal .in{background:var(--_v-blue-soft);border-inline:3px solid var(--_v-ink)}
article.dv-neo-brutal .sv{background:var(--_v-pink);color:var(--_v-cream);border:3px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-ink);font-weight:900;text-transform:uppercase;font-size:.75rem}
article.dv-neo-brutal .sc{background:var(--_v-ink);color:var(--_v-yellow);border:3px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-pink);text-transform:uppercase}
article.dv-neo-brutal .to{background:var(--_v-ink);padding:var(--_sp3) var(--_sp4);transform:rotate(-1deg)}
article.dv-neo-brutal .tl{color:var(--_v-yellow)}
article.dv-neo-brutal .ta{color:var(--_v-yellow);font-weight:900;font-size:1.25rem}
article.dv-neo-brutal .tq{color:var(--_v-cream)}
article.dv.dv-rickshaw-art{background:var(--_v-paper);color:var(--_text);border:3px dashed color-mix(in srgb,var(--_v-green) 55%,transparent);border-radius:22px;padding-block-start:calc(var(--_sp6) + var(--_sp4));box-shadow:0 16px 34px color-mix(in srgb,var(--_v-green) 26%,transparent)}
article.dv-rickshaw-art::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:14px;background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_primary-text) 78px 104px)}
article.dv-rickshaw-art .m{border-radius:50%;border:3px dashed var(--_v-green);background:radial-gradient(circle at 50% 38%,var(--_v-gold-pale),var(--_v-gold-soft))}
article.dv-rickshaw-art .ch{background:var(--_v-red);color:var(--_v-cream);border-color:var(--_v-cream);font-weight:800}
article.dv-rickshaw-art h2,article.dv-rickshaw-art h3,article.dv-rickshaw-art h4{color:var(--_v-green-dark);font-weight:800;font-size:1rem}
article.dv-rickshaw-art .rm{background:color-mix(in srgb,var(--_v-green) 14%,var(--_v-paper));color:var(--_v-green-dark);border:2px dashed var(--_v-green)}
article.dv-rickshaw-art .mt{color:var(--_v-red);font-weight:700}
article.dv-rickshaw-art .un{color:var(--_v-red);font-size:1rem;font-weight:800}
article.dv-rickshaw-art .ex{background:radial-gradient(circle at 50% 0,var(--_v-gold-pale),transparent 75%);border-inline-start:4px dashed var(--_v-green);padding-block:var(--_sp4);padding-inline-end:var(--_sp4)}
article.dv-rickshaw-art .sp{background:var(--_v-gold-pale);color:var(--_v-green-dark);border:3px dashed var(--_v-green)}
article.dv-rickshaw-art .in{background:var(--_v-paper);border-inline-color:var(--_v-green)}
article.dv-rickshaw-art .sv{background:var(--_v-red);color:var(--_v-cream);border-radius:13px;box-shadow:0 5px 0 var(--_v-green-dark);font-weight:800}
article.dv-rickshaw-art .sc{background:linear-gradient(135deg,var(--_v-green),var(--_v-green-dark));color:var(--_v-cream);border-color:var(--_v-green-dark);border-radius:13px;box-shadow:0 5px 0 var(--_v-green-dark)}
article.dv-rickshaw-art .to{background:var(--_v-gold-pale);border:2px dashed var(--_v-red);border-radius:16px;padding:var(--_sp3) var(--_sp4)}
article.dv-rickshaw-art .tl{color:var(--_v-green-dark)}
article.dv-rickshaw-art .ta{color:var(--_v-red);font-size:1.25rem;font-weight:900}
article.dv.dv-swiss-grid{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-radius:0;padding-block-start:calc(var(--_sp6) + var(--_sp3))}
article.dv-swiss-grid::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:8px;background:var(--_v-swiss)}
article.dv-swiss-grid .m{border:1px solid var(--_v-ink);border-radius:0;background:var(--_v-grey)}
article.dv-swiss-grid .ch{background:var(--_v-swiss);color:var(--_v-cream);border:0;border-radius:0;font-weight:800;text-transform:uppercase;letter-spacing:.08em;font-size:.625rem}
article.dv-swiss-grid h2,article.dv-swiss-grid h3,article.dv-swiss-grid h4{font-size:1.1875rem;font-weight:800;letter-spacing:-.03em;line-height:1.15}
article.dv-swiss-grid .rm{background:var(--_v-grey);color:var(--_v-ink);border-radius:0}
article.dv-swiss-grid .mt{color:var(--_v-ink);text-transform:uppercase;letter-spacing:.09em;font-size:.6875rem;font-weight:700}
article.dv-swiss-grid .un{color:var(--_v-swiss);font-size:1.0625rem;font-weight:800}
article.dv-swiss-grid .ql{color:var(--_v-ink)}
article.dv-swiss-grid .ex{background:var(--_v-grey);border-inline-start:8px solid var(--_v-swiss);padding-block:var(--_sp4);padding-inline-end:var(--_sp4)}
article.dv-swiss-grid .sp{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-radius:0}
article.dv-swiss-grid .in{background:var(--_v-grey);border-inline-color:var(--_v-ink)}
article.dv-swiss-grid .sv{color:var(--_v-ink);border-radius:0;text-transform:uppercase;letter-spacing:.09em;font-size:.75rem;text-decoration:underline;text-decoration-thickness:3px;text-decoration-color:var(--_v-swiss);text-underline-offset:5px}
article.dv-swiss-grid .sc{background:var(--_v-swiss);color:var(--_v-cream);border-color:var(--_v-swiss);border-radius:0;text-transform:uppercase;letter-spacing:.07em}
article.dv-swiss-grid .to{border-block-start:5px solid var(--_v-ink);padding-block-start:var(--_sp3)}
article.dv-swiss-grid .tl{color:var(--_v-swiss);letter-spacing:.14em}
article.dv-swiss-grid .ta{font-size:1.375rem;font-weight:900;letter-spacing:-.02em}
article.dv.dv-night-market{background:linear-gradient(145deg,var(--_v-night),var(--_v-indigo) 58%,color-mix(in srgb,var(--_v-violet) 52%,var(--_v-night)));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 60%,transparent);border-radius:26px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-magenta) 34%,transparent),0 24px 48px color-mix(in srgb,var(--_v-ink) 72%,transparent)}
article.dv-night-market .m{border-radius:22px;border:1px solid color-mix(in srgb,var(--_v-lilac) 55%,transparent);background:color-mix(in srgb,var(--_v-cream) 7%,transparent);box-shadow:0 0 24px color-mix(in srgb,var(--_v-violet) 45%,transparent)}
article.dv-night-market .ch{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream);border:0;font-weight:800}
article.dv-night-market h2,article.dv-night-market h3,article.dv-night-market h4{font-size:1.0625rem;font-weight:800}
article.dv-night-market h2,article.dv-night-market h3,article.dv-night-market h4,article.dv-night-market h2 a,article.dv-night-market h3 a,article.dv-night-market h4 a{background:linear-gradient(90deg,var(--_v-cream),var(--_v-lilac),var(--_v-magenta));-webkit-background-clip:text;background-clip:text;color:transparent}
article.dv-night-market .rm{background:color-mix(in srgb,var(--_v-cream) 10%,transparent);color:var(--_v-magenta)}
article.dv-night-market .mt,article.dv-night-market .ql,article.dv-night-market .qr,article.dv-night-market .hn,article.dv-night-market .tq{color:color-mix(in srgb,var(--_v-cream) 70%,var(--_v-violet))}
article.dv-night-market .un{color:var(--_v-lilac);font-size:1.0625rem;font-weight:800}
article.dv-night-market .ex{background:color-mix(in srgb,var(--_v-cream) 7%,transparent);border-inline-start-color:var(--_v-magenta);border-radius:16px;padding-block:var(--_sp4);padding-inline-end:var(--_sp4)}
article.dv-night-market .st{color:var(--_v-cream)}
article.dv-night-market .ms{color:var(--_v-pink-soft)}
article.dv-night-market .sp{background:color-mix(in srgb,var(--_v-cream) 9%,transparent);color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-lilac) 60%,transparent);box-shadow:0 0 20px color-mix(in srgb,var(--_v-violet) 38%,transparent)}
article.dv-night-market .in{background:transparent;border-inline-color:color-mix(in srgb,var(--_v-lilac) 40%,transparent)}
article.dv-night-market .sv{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream);border-radius:var(--_radius-pill);font-weight:800;box-shadow:0 12px 26px color-mix(in srgb,var(--_v-magenta) 40%,transparent)}
article.dv-night-market .sc{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream);border:0;border-radius:15px;box-shadow:0 12px 26px color-mix(in srgb,var(--_v-magenta) 40%,transparent)}
article.dv-night-market .tl{color:var(--_v-lilac);letter-spacing:.15em}
article.dv-night-market .ta{font-size:1.375rem;font-weight:900;background:linear-gradient(90deg,var(--_v-lilac),var(--_v-magenta));-webkit-background-clip:text;background-clip:text;color:transparent}
article.dv.dv-deal-machine{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-orange);border-radius:14px;padding:var(--_sp4);box-shadow:0 14px 30px color-mix(in srgb,var(--_v-orange) 30%,transparent)}
article.dv-deal-machine .m{border-radius:12px;border:2px solid var(--_v-orange-soft);background:linear-gradient(160deg,var(--_v-cream2),var(--_v-sand))}
article.dv-deal-machine .ch{background:var(--_v-orange);color:var(--_v-cream);border:0;border-radius:8px;font-weight:900;text-transform:uppercase;font-size:.625rem;letter-spacing:.06em}
article.dv-deal-machine h2,article.dv-deal-machine h3,article.dv-deal-machine h4{font-weight:800}
article.dv-deal-machine .rm{background:var(--_v-sand);color:var(--_v-orange);border-radius:12px}
article.dv-deal-machine .mt{color:var(--_v-ink);text-transform:uppercase;font-size:.6875rem;font-weight:800;letter-spacing:.05em}
article.dv-deal-machine .un{color:var(--_v-orange);font-size:1.125rem;font-weight:900}
article.dv-deal-machine .ql{color:var(--_v-ink)}
article.dv-deal-machine .ex{background:var(--_v-cream2);border-inline-start-color:var(--_v-orange);border-radius:10px;padding-block:var(--_sp3);padding-inline-end:var(--_sp4)}
article.dv-deal-machine .sp{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));color:var(--_v-cream);border:2px solid var(--_v-orange);border-radius:12px;box-shadow:0 8px 18px color-mix(in srgb,var(--_v-orange) 42%,transparent)}
article.dv-deal-machine .in{background:color-mix(in srgb,var(--_v-orange) 62%,var(--_v-ink));border-inline-color:color-mix(in srgb,var(--_v-cream) 45%,transparent)}
article.dv-deal-machine .sv{color:var(--_v-orange);border:2px solid var(--_v-orange);border-radius:10px;font-weight:900;text-transform:uppercase;font-size:.75rem}
article.dv-deal-machine .sc{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));color:var(--_v-cream);border-color:var(--_v-orange);border-radius:10px;text-transform:uppercase}
article.dv-deal-machine .to{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));border-radius:12px;padding:var(--_sp3) var(--_sp4)}
article.dv-deal-machine .tl{color:var(--_v-cream)}
article.dv-deal-machine .ta{color:var(--_v-cream);font-size:1.3125rem;font-weight:900}
article.dv-deal-machine .tq{color:var(--_v-cream)}
article.dv.dv-soft-clay{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border:0;border-radius:34px;padding:var(--_sp6);box-shadow:inset 0 10px 20px color-mix(in srgb,var(--_v-cream) 80%,transparent),inset 0 -14px 24px color-mix(in srgb,var(--_v-clay) 15%,transparent),0 20px 40px color-mix(in srgb,var(--_v-clay) 22%,transparent)}
article.dv-soft-clay .m{border-radius:30px;background:linear-gradient(150deg,var(--_v-clay-pale),var(--_v-clay-soft));box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-cream) 65%,transparent),inset 0 -10px 18px color-mix(in srgb,var(--_v-clay) 18%,transparent)}
article.dv-soft-clay .ch{background:var(--_v-clay-ink);color:var(--_v-clay-bg);border:0;font-weight:800}
article.dv-soft-clay h2,article.dv-soft-clay h3,article.dv-soft-clay h4{font-size:1.0625rem;font-weight:700}
article.dv-soft-clay .rm{background:var(--_v-cream);color:var(--_v-clay);box-shadow:0 8px 18px color-mix(in srgb,var(--_v-clay) 24%,transparent)}
article.dv-soft-clay .mt,article.dv-soft-clay .ql,article.dv-soft-clay .qr,article.dv-soft-clay .hn,article.dv-soft-clay .tq{color:var(--_v-clay)}
article.dv-soft-clay .un{color:var(--_v-clay);font-size:1.0625rem;font-weight:800}
article.dv-soft-clay .ex{background:var(--_v-cream);border:0;border-radius:20px;padding:var(--_sp4);box-shadow:inset 0 6px 12px color-mix(in srgb,var(--_v-clay-soft) 45%,transparent)}
article.dv-soft-clay .sp{background:var(--_v-clay-ink);color:var(--_v-clay-bg);border:0;box-shadow:0 14px 26px color-mix(in srgb,var(--_v-clay-ink) 34%,transparent)}
article.dv-soft-clay .in{background:transparent;border-inline-color:color-mix(in srgb,var(--_v-clay-bg) 35%,transparent)}
article.dv-soft-clay .sv{background:var(--_v-cream);color:var(--_v-clay);border-radius:var(--_radius-pill);font-weight:800;box-shadow:inset 0 6px 12px color-mix(in srgb,var(--_v-cream) 90%,transparent),0 10px 20px color-mix(in srgb,var(--_v-clay) 20%,transparent)}
article.dv-soft-clay .sc{background:var(--_v-clay);color:var(--_v-clay-bg);border:0;border-radius:var(--_radius-pill);box-shadow:0 12px 24px color-mix(in srgb,var(--_v-clay) 36%,transparent)}
article.dv-soft-clay .to{background:var(--_v-cream);border-radius:22px;padding:var(--_sp3) var(--_sp5);box-shadow:inset 0 6px 12px color-mix(in srgb,var(--_v-clay-soft) 40%,transparent)}
article.dv-soft-clay .tl{color:var(--_v-clay)}
article.dv-soft-clay .ta{color:var(--_v-clay);font-size:1.25rem;font-weight:800}
@media (prefers-reduced-motion:reduce){article.dv .rm,article.dv .sv,article.dv .sc,article.dv .sp button{transition:none}article.dv .rm:hover,article.dv .sv:hover,article.dv .sc:hover,article.dv .sp button:hover{}}
:host([motion="reduce"]) article.dv .rm,:host([motion="reduce"]) article.dv .sv,:host([motion="reduce"]) article.dv .sc,:host([motion="reduce"]) article.dv .sp button{transition:none}
@media (forced-colors:active){article.dv,article.dv .m,article.dv .ch,article.dv .sp,article.dv .to,article.dv .ex,article.dv .sk{background:Canvas;color:CanvasText;border-color:CanvasText;box-shadow:none}
article.dv::before{background:CanvasText}
article.dv h2,article.dv h3,article.dv h4,article.dv .ta,article.dv .mt,article.dv .un,article.dv .ql,article.dv .qr,article.dv .hn,article.dv .tl,article.dv .tq,article.dv .st,article.dv .ms{background:none;color:CanvasText}
article.dv .in{background:Field}article.dv .sp input{color:FieldText}
article.dv button,article.dv .sc,article.dv .sv{color:ButtonText;background:ButtonFace;border-color:ButtonBorder;box-shadow:none}
article.dv button:focus-visible,article.dv a:focus-visible,article.dv .sp:focus-within:has(input:focus){outline:3px solid Highlight;outline-offset:2px}}
`;
const MO=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const MOB=["জানু","ফেব্রু","মার্চ","এপ্রিল","মে","জুন","জুলাই","আগস্ট","সেপ্টে","অক্টো","নভে","ডিসে"];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
class BzCartLineItem extends HTMLElement{
static observedAttributes=ATTRS;
constructor(){super();this._seq=0;this._strings=null;this._err=null;this._dirty=false;this._imgFail=false;this._suppress=0;
const pre={};for(const p of PROPS){
if(Object.prototype.hasOwnProperty.call(this,p)){pre[p]=this[p];delete this[p];}}
this.attachShadow({mode:"open"});
this.shadowRoot.innerHTML=`<style>${CSS}</style><article><div class="m" part="media"><slot name="media"></slot><img alt="" hidden><div class="p" hidden></div><span class="ch" hidden></span></div><div class="c"><div class="tr"><h3 part="title"><a hidden></a><span></span></h3><button class="rm" part="remove" type="button"></button></div><div class="mt" part="meta"></div><div class="un" part="unit-price"></div><div class="ex" part="exception" hidden><div class="ack" hidden><div class="st wn"></div><div class="qr pc" hidden></div><div class="rc"><button class="sc ackb" type="button"></button></div></div><div class="stk" hidden><div class="st"></div><div class="qr"></div></div><div class="held" hidden><div class="st ok"></div><div class="qr"></div></div><div class="dl st" hidden></div><div class="rj st wn" hidden></div><div class="rc rw" hidden><button class="sc rd" type="button" hidden></button><slot name="recovery"></slot></div></div><div class="ar"><div class="w"><div class="sp" part="stepper" role="group"><button class="mn" type="button"></button><span class="in"><input type="text" inputmode="numeric" autocomplete="off" maxlength="7"><span class="swp" hidden></span></span><button class="pl" type="button"></button></div><div class="qd" hidden></div><div class="hn" id="hint" hidden></div><div class="ms" id="msg" hidden></div></div><button class="sv" part="save" type="button"></button><div class="to" part="total"><div class="tl"></div><div class="ta"></div><div class="tq" hidden></div></div></div></div><div class="sk" aria-hidden="true" hidden><i></i><i></i></div><span class="vh po" aria-live="polite"></span><span class="vh as" aria-live="assertive"></span><span class="vh lr" id="lockreason"></span></article>`;
const q=s=>this.shadowRoot.querySelector(s);
this.R={art:q("article"),ms:q('slot[name="media"]'),img:q("img"),ph:q(".p"),chip:q(".ch"),hd:q("h3"),link:q("h3 a"),tt:q("h3 span"),rm:q(".rm"),mt:q(".mt"),un:q(".un"),ex:q(".ex"),ack:q(".ack"),ackSt:q(".ack .st"),pc:q(".pc"),ackB:q(".ackb"),stk:q(".stk"),stkSt:q(".stk .st"),stkQ:q(".stk .qr"),held:q(".held"),heldSt:q(".held .st"),heldQ:q(".held .qr"),dl:q(".dl"),rj:q(".rj"),rw:q(".rw"),rd:q(".rd"),rs:q('slot[name="recovery"]'),sp:q(".sp"),mn:q(".mn"),pl:q(".pl"),inp:q("input"),swp:q(".swp"),qd:q(".qd"),hn:q(".hn"),msg:q(".ms"),sv:q(".sv"),to:q(".to"),tl:q(".tl"),ta:q(".ta"),tq:q(".tq"),sk:q(".sk"),po:q(".po"),as:q(".as"),lr:q(".lr")};
this._off=false;this._docHidden=false;this._onVis=()=>{this._docHidden=document.hidden;this._pauseSpin()};this._wire();for(const[p,v]of Object.entries(pre))this[p]=v;}
connectedCallback(){this._render();this._watchSpin();}
disconnectedCallback(){this._unwatchSpin();}
_watchSpin(){document.addEventListener("visibilitychange",this._onVis);
this._docHidden=document.hidden;
if(!this._spinIo&&typeof IntersectionObserver!=="undefined"){
this._off=true;/* paused until the observer first reports */
this._spinIo=new IntersectionObserver(es=>{
this._off=!es[0]?.isIntersecting;this._pauseSpin()});
this._spinIo.observe(this.R.art)}
this._pauseSpin()}
_unwatchSpin(){document.removeEventListener("visibilitychange",this._onVis);
this._spinIo?.disconnect();this._spinIo=null}
_pauseSpin(){this.R.art.dataset.paused=String(this._off||this._docHidden)}
attributeChangedCallback(){if(this.isConnected)this._render();}
focus(){const R=this.R;if(!R.link.hidden)R.link.focus();else if(!R.sp.hidden&&!R.inp.hidden)R.inp.focus();else if(!R.rm.hidden)R.rm.focus();}
get strings(){return this._strings;}set strings(v){this._strings=v&&typeof v==="object"?v:null;this._render();}
get payable(){return this._d().pay;}set payable(_){}
get checkoutBlocked(){return this._d().blk;}set checkoutBlocked(_){}
get derivedState(){return this._d().state;}set derivedState(_){}
get dataQuality(){return this._d().qual;}set dataQuality(_){}
a(n){return this.getAttribute(n);}s(n){const v=this.a(n);return v&&v.trim()?v:null;}
b(n){return this.hasAttribute(n);}e(n,vs){const v=this.a(n);return vs.includes(v)?v:null;}
i(n){const v=this.a(n);if(v===null||!/^-?(0|[1-9][0-9]*)$/.test(v))return null;const x=Number(v);return Number.isSafeInteger(x)?x:null;}
m(n){const v=this.a(n);if(v===null||!/^(0|[1-9][0-9]*)$/.test(v))return null;const x=Number(v);return Number.isSafeInteger(x)?x:null;}
dt(n){const v=this.a(n);if(!v||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:\d{2})$/.test(v))return null;const t=Date.parse(v);return Number.isFinite(t)?t:null;}
url(n){const v=this.a(n);if(!v||/\s/.test(v))return null;
if(/^https:\/\//.test(v)||/^\/(?!\/)/.test(v)||/^\.\.?\//.test(v))return v;
return /^[A-Za-z0-9._~%/-]+$/.test(v)&&!v.includes(":")?v:null;}
bn(){const s=this._strings;return bzLocale(this)==="bn"&&!!(s&&s.bn&&Object.keys(s.bn).length);}
t(k,vars={}){const s=this._strings,loc=bzLocale(this);
let v=(s&&s[loc]&&s[loc][k])||(s&&s[k])||(s&&s.en&&s.en[k])||STR[k]||k;
return String(v).replace(/\{(\w+)\}/g,(_,x)=>vars[x]??"");}
amt(p,sys){return `<bdi class="am"><span class="tk" aria-hidden="true">৳</span>${bzMoney(p,sys,false)}</bdi>`;}
amtT(p,sys){const t=Math.floor(p/100),r=p%100;return bzDig(bzGroup(t),sys)+" taka"+(r?" "+bzDig(r,sys)+" poisha":"");}
when(ms,sys){const P={};for(const p of new Intl.DateTimeFormat("en-GB-u-nu-latn",{timeZone:"Asia/Dhaka",year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date(ms)))P[p.type]=Number(p.value);
const h=P.hour%12===0?12:P.hour%12;
return `${bzDig(P.day,sys)} ${(this.bn()?MOB:MO)[P.month-1]} ${bzDig(P.year,sys)}, ${bzDig(h,sys)}:${bzDig(String(P.minute).padStart(2,"0"),sys)} ${P.hour<12?"am":"pm"}`;}
date(v,sys){if(!v)return"";const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
if(m)return `${bzDig(Number(m[3]),sys)} ${(this.bn()?MOB:MO)[Number(m[2])-1]} ${bzDig(m[1],sys)}`;
const t=this.dt("ships-at");return t?this.when(t,sys).split(",")[0]:"";}
_d(){const qual=[],add=c=>{if(!qual.includes(c))qual.push(c);};
const ti=this.s("title");if(!ti)add("title-missing");
const va=this.s("variant-label"),id=this.e("identity-state",["variant-missing","delisted","seller-changed"]);
const vm=id==="variant-missing"||!va;if(vm)add("variant-missing");
const gr=this.b("grouped"),se=this.s("seller-name");if(!gr&&!se)add("seller-missing");
const un=this.m("unit-poisha"),pv=this.m("previous-unit-poisha");
const ps=this.e("price-state",["available","pending","unavailable","free"]),fr=this.s("free-reason");
let pr="available";
if(ps==="pending")pr="pending";else if(ps==="free"&&fr&&(un===null||un===0))pr="free";
else if(ps==="unavailable"||un===null||un===0)pr="unavailable";
if(pr==="unavailable")add("price-invalid");
const ch=pr==="available"&&pv!==null&&pv!==un,inc=ch&&pv<un,ack=this.b("acknowledged");
const need=inc&&!ack,was=ch&&!(inc&&ack);
const ref=this.m("reference-poisha"),rk=this.e("reference-kind",["lowest-30d","mrp","previous"]);
if(ref!==null&&!rk)add("reference-unlabelled");
const sref=pr==="available"&&!ch&&ref!==null&&!!rk&&ref>un;
const tot=this.m("line-total-poisha"),dis=this.m("line-discount-poisha");
if(pr==="available"&&tot===null)add("total-missing");
const q=this.i("quantity"),qmin=this.i("quantity-min"),qmax=this.i("quantity-max");
let st=this.i("quantity-step");if(st===null)st=this.a("quantity-step")?null:1;
const qv=q!==null&&q>=0&&qmin!==null&&qmin>=0&&st!==null&&st>=1&&(qmax===null||qmax>=qmin);
if(!qv)add("quantity-invalid");
const em=qv&&qmax!==null?qmin+Math.floor((qmax-qmin)/st)*st:null;
const out=qv&&(q<qmin||(em!==null&&q>em)),off=qv&&!out&&(q-qmin)%st!==0;
if(out)add("quantity-outside-bounds");
if(qv&&pr==="available"&&tot!==null&&!this.b("quantity-pending")&&tot!==un*q-(dis||0))add("total-mismatch");
let mode=this.e("stock-mode",["in-stock","preorder","backorder","made-to-order","out-of-stock","discontinued","unknown"]);
let cnt=this.i("stock-count");
if(this.a("stock-count")!==null&&(cnt===null||cnt<0)){cnt=null;add("stock-count-invalid");}
const ck=this.e("stock-count-kind",["available","allocation"])||"available";
let th=this.i("low-stock-threshold");
if(this.a("low-stock-threshold")===null)th=5;else if(th===null||th<1||th>10)th=null;
const chk=this.dt("stock-checked-at"),srv=this.dt("server-now");
let stale=false,stock="unknown";const ord=["preorder","backorder","made-to-order"].includes(mode);
if(!mode||mode==="unknown"){stock="unknown";cnt=null;}
else if(mode==="discontinued"){stock="discontinued";cnt=null;}
else{if(mode==="in-stock"&&cnt===0)mode="out-of-stock";
if(mode==="out-of-stock"&&cnt>0){mode="unknown";cnt=null;add("stock-count-invalid");}
if(ck==="allocation"&&!ord){cnt=null;add("stock-count-invalid");}
const ships=this.a("ships-at"),shipsMs=this.dt("ships-at");
const past=ord&&srv!==null&&ships&&((shipsMs!==null&&shipsMs<srv)||(/^\d{4}-\d{2}-\d{2}$/.test(ships)&&Date.parse(ships+"T23:59:59+06:00")<srv));
if(mode==="unknown"||chk===null||srv===null||chk-srv>5*60000){stock="unknown";add("stock-freshness-unprovable");}
else{const age=Math.max(0,srv-chk)/60000;
const low=mode==="in-stock"&&cnt!==null&&th!==null&&cnt>=1&&cnt<=th;
const fresh=low?60:ord?7*1440:1440,staleMax=low?360:ord?14*1440:4320;
if(age>staleMax||past){stock="unknown";add("stock-freshness-unprovable");}
else{stale=age>fresh;
if(ord&&cnt===0&&ck==="allocation")stock="allocation-full";
else if(ord)stock=cnt!==null&&ck==="allocation"&&th!==null&&cnt>=1&&cnt<=th?"allocation-low":mode;
else if(mode==="in-stock")stock=low?"low-stock":"in-stock";else stock=mode;}}}
const ins=(stock==="in-stock"||stock==="low-stock")&&cnt!==null&&qv&&q>cnt;
if(ins)stock="insufficient";
const hex=this.dt("hold-expires-at"),hs=this.e("hold-state",["none","held"]);
const held=hs==="held"&&hex!==null&&srv!==null&&hex>srv;
const he=hs==="held"&&hex!==null&&srv!==null&&hex<=srv;
const delRaw=this.a("delivery-exception");
const del=this.e("delivery-exception",["ships-separately","pickup-only","dispatch-date","zone-unavailable","cod-unavailable"]);
if(delRaw&&!del)add("delivery-kind-invalid");
const sc=id==="seller-changed";
const unav=pr==="unavailable"||stock==="out-of-stock"||stock==="discontinued"||stock==="allocation-full"||id==="delisted"||vm||del==="zone-unavailable"||!qv||(sc&&!ack)||this.a("payable")==="false";
const blk=need||ins||out||(sc&&!ack);
const pend=this.b("quantity-pending")||!!this.e("pending-action",["remove","save"]);
const state=pend?"pending":!qv?"quantity-unavailable":unav?"unavailable":need||(sc&&!ack)?"needs-acknowledgement":ins?"insufficient":"available";
return{qual,ti,va,id,vm,gr,se,un,pv,pr,fr,ch,inc,ack,need,was,ref,rk,sref,tot,dis,q,qmin,qmax,st,qv,em,out,off,mode,cnt,ck,th,chk,srv,stale,stock,ins,held,he,hex,del,sc,unav,pay:!unav,blk,state};}
ann(msg,assertive){const el=assertive?this.R.as:this.R.po;el.textContent="";requestAnimationFrame(()=>{el.textContent=msg;});}
annQ(msg){clearTimeout(this._annT);this._annT=setTimeout(()=>this.ann(msg),150);}
_render(){if(!this.R)return;const d=this._d(),R=this.R,loc=bzLocale(this);
const sysM=bzSys(this,"M",loc),sysP=bzSys(this,"P",loc),T=(k,v)=>this.t(k,v);
const title=d.ti||T("titleUnavail");
R.art.lang=this.bn()?"bn":"en";R.art.classList.toggle("u",d.unav);
const dv=DV.includes(this.a("variant"))?this.a("variant"):null;R.art.dataset.variant=dv||"default";R.art.classList.toggle("dv",!!dv);for(const v of DV)R.art.classList.toggle("dv-"+v,v===dv);
const level=this.e("heading-level",["2","3","4"])||"3";
if(R.hd.tagName!=="H"+level){const h=document.createElement("h"+level);h.setAttribute("part","title");h.append(R.link,R.tt);R.hd.replaceWith(h);R.hd=h;}
const href=this.url("href");R.link.hidden=!href;R.tt.hidden=!!href;
if(href){R.link.href=href;R.link.textContent=title;R.link.title=title;R.link.setAttribute("aria-label",title);
if(/^https:\/\//.test(href)&&!href.startsWith(location.origin))R.link.rel="noopener";else R.link.removeAttribute("rel");}
else{R.tt.textContent=title;R.hd.title=title;}
const actsRaw=this.a("actions");
let acts=actsRaw===null?["remove","save"]:actsRaw.trim()==="none"?[]:actsRaw.trim().split(/\s+/).filter(x=>["remove","save"].includes(x));
if(actsRaw!==null&&actsRaw.trim()!=="none"&&!acts.length)acts=["remove","save"];
const qp=this.b("quantity-pending"),pa=this.e("pending-action",["remove","save"]),dis=this.b("disabled");
R.lr.textContent=qp?T("qtyUpdating"):T("updating");
const lock=(btn,locked)=>{if(locked){btn.setAttribute("aria-disabled","true");btn.setAttribute("aria-describedby","lockreason");}
else{btn.removeAttribute("aria-disabled");btn.removeAttribute("aria-describedby");}btn.disabled=dis;};
R.rm.hidden=!acts.includes("remove");R.rm.innerHTML=icon(pa==="remove"?"spinner-arc":"trash",20);
if(pa==="remove")R.rm.firstChild.classList.add("spn");
R.rm.setAttribute("aria-label",T("removeName",{title}));lock(R.rm,qp||pa==="save");
R.sv.hidden=!acts.includes("save");
R.sv.innerHTML=icon(pa==="save"?"spinner-arc":"bookmark",18)+`<span>${esc(T("save"))}${pa==="save"?" ("+esc(T("updating"))+")":""}</span>`;
if(pa==="save")R.sv.firstChild.classList.add("spn");
R.sv.setAttribute("aria-label",T("saveName",{title}));lock(R.sv,qp||pa==="remove");
const slotMedia=R.ms.assignedNodes().length>0,img=this.url("image"),art=this.s("art-key");
R.ms.hidden=!slotMedia;const showImg=!slotMedia&&!!img&&!this._imgFail;
R.img.hidden=!showImg;if(showImg&&R.img.getAttribute("src")!==img)R.img.src=img;
R.ph.hidden=slotMedia||showImg;R.chip.hidden=slotMedia||showImg;
if(!R.chip.hidden)R.chip.textContent=T(art&&/^prod-[a-z-]+$/.test(art)?"illustration":"noPhoto");
const meta=[],sw=this.s("variant-swatch");
if(sw&&d.va){const cols=sw.split(",").map(x=>x.trim()).filter(x=>/^#[0-9a-fA-F]{3,8}$/.test(x));
if(cols.length)meta.push(`<span class="sw" aria-hidden="true" style="background:${cols.length>1?`linear-gradient(135deg,${cols[0]} 50%,${cols[1]} 50%)`:cols[0]}"></span>`);}
if(d.va)meta.push(`<bdi class="sg">${esc(d.va)}</bdi>`);
if(!d.gr)meta.push(icon("store",16)+`<bdi class="sg">${esc(d.se||T("sellerUnavail"))}</bdi>`);
const node=this.s("node-label");
if(node&&!d.gr)meta.push(`<span aria-hidden="true">·</span><bdi class="sg">${esc(node)}</bdi>`);
const sku=this.s("sku");if(sku)meta.push(`<span aria-hidden="true">·</span><bdi class="sg">SKU ${esc(sku)}</bdi>`);
R.mt.innerHTML=meta.join("");
if(d.pr==="pending")R.un.innerHTML=`<span class="ql">${esc(T("priceUpdating"))}</span>`;
else if(d.pr==="unavailable")R.un.innerHTML=`<span class="ql">${esc(T("priceUnavail"))}</span>`;
else if(d.pr==="free")R.un.innerHTML=`<span>${esc(T("free"))}</span><span class="ql" aria-hidden="true">·</span><span class="ql">${esc(d.fr)}</span>`;
else if(d.was)R.un.innerHTML=`<span class="ql">${esc(T("was"))}</span><span class="am">${this.amt(d.pv,sysM)}</span><span aria-hidden="true">·</span><span class="ql">${esc(T("now"))}</span>${this.amt(d.un,sysM)}<span class="ql">${esc(T("each"))}</span>`;
else R.un.innerHTML=`${this.amt(d.un,sysM)}<span class="ql">${esc(T("each"))}</span>`+(d.sref?`<span class="ql">${esc(T(d.rk==="lowest-30d"?"refLowest":d.rk==="mrp"?"refMrp":"was"))}</span>`+(d.rk==="lowest-30d"?`<s class="am">${this.amt(d.ref,sysM)}</s>`:this.amt(d.ref,sysM)):"");
R.un.setAttribute("aria-label",d.pr==="available"?(d.was?`Was ${this.amtT(d.pv,sysM)}, now ${this.amtT(d.un,sysM)} each`:`${this.amtT(d.un,sysM)} each`):R.un.textContent.trim());
const ackRow=d.need||(d.sc&&!d.ack);R.ack.hidden=!ackRow;
if(ackRow){R.ackSt.innerHTML=icon("warning-triangle",16)+`<span>${esc(d.sc&&!d.need?T("sellerChanged",{seller:d.se||""}):T("priceIncreased",{was:this.amtT(d.pv,sysM),now:this.amtT(d.un,sysM)}))}</span>`;
R.ackB.textContent=T(d.sc&&!d.need?"ackSeller":"ack");
R.ackB.setAttribute("aria-label",T("ackName",{title,now:d.un!==null?bzMoney(d.un,sysM,false):""}));R.ackB.disabled=dis;}
const checkedAt=this.dt("price-changed-at");
R.pc.hidden=!(checkedAt&&(d.ch||(d.inc&&d.ack)));
if(!R.pc.hidden)R.pc.textContent=T("checked",{time:this.when(checkedAt,sysP)});
const stock=this._sv(d,sysP);R.stk.hidden=!stock;
if(stock){R.stkSt.className="st "+stock.cls;R.stkSt.innerHTML=icon(stock.icon,16)+`<span>${esc(stock.text)}</span>`;
R.stkQ.textContent=stock.qual.join(" · ");R.stkQ.hidden=!stock.qual.length;}
R.held.hidden=!(d.held||d.he);
if(d.held||d.he){R.heldSt.innerHTML=icon("check-disc",16)+`<span>${esc(T(d.held?"held":"holdEnded",{time:this.when(d.hex,sysP)}))}</span>`;
const scope=this.s("hold-scope-label");R.heldQ.textContent=scope||"";R.heldQ.hidden=!scope;}
R.dl.hidden=!d.del;
if(d.del){const label=this.s("delivery-label");
const keys={"ships-separately":"delivShips","pickup-only":"delivPickup","zone-unavailable":"delivZone","dispatch-date":"delivDispatch","cod-unavailable":"delivCod"};
const text=label?label.replace("{date}",this.date(this.a("ships-at"),sysP)):T(keys[d.del],{date:this.date(this.a("ships-at"),sysP)});
R.dl.className="st dl"+(d.del==="zone-unavailable"?" dg":"");
R.dl.innerHTML=`<span class="fl">${icon("truck",16)}</span><span>${esc(text)}</span>`;}
const reject=this.s("quantity-error")||this.s("action-error");R.rj.hidden=!reject;
if(reject)R.rj.innerHTML=icon("warning-triangle",16)+`<span>${esc(reject)}</span>`;
const showReduce=d.ins&&d.cnt!==null;R.rd.hidden=!showReduce;
if(showReduce){R.rd.textContent=T("reduce",{n:bzCount(d.cnt,sysP)});
R.rd.setAttribute("aria-label",T("reduceName",{title,n:bzCount(d.cnt,sysP)}));R.rd.disabled=dis;}
const hasRec=R.rs.assignedNodes().length>0;R.rw.hidden=!(showReduce||hasRec);
R.ex.hidden=!(ackRow||stock||d.held||d.he||d.del||reject||showReduce||hasRec||!R.pc.hidden);
R.ex.className="ex "+(d.stock==="out-of-stock"||d.ins||d.id==="delisted"||d.vm||d.del==="zone-unavailable"?"dg":d.stock==="low-stock"||ackRow||reject?"wn":["preorder","backorder","made-to-order","allocation-low"].includes(d.stock)?"inf":d.held||d.stock==="in-stock"?"ok":"");
this._rs(d,title,sysM,sysP,dis,qp);
const excluded=!d.pay;R.to.classList.toggle("x",excluded);
R.tl.innerHTML=(qp?icon("spinner-arc",14):"")+`<span>${esc(T(excluded?"excluded":"total"))}${qp?` <span aria-hidden="true">·</span> `+esc(T("updating")):""}</span>`;
if(qp)R.tl.querySelector("svg").classList.add("spn");
R.ta.innerHTML=d.pr==="free"?esc(T("free")):d.pr==="unavailable"?esc(T("priceUnavail")):d.pr==="pending"?esc(T("priceUpdating")):d.tot===null?esc(T("totalUnavail")):this.amt(d.tot,sysM);
R.to.setAttribute("aria-label",d.tot!==null&&d.pr==="available"?(excluded?"Not included in total: ":"Line total ")+this.amtT(d.tot,sysM):R.ta.textContent.trim());
R.tq.hidden=!(d.dis!==null&&d.dis>0&&d.pr==="available");
if(!R.tq.hidden)R.tq.textContent=T("discount",{amount:this.amtT(d.dis,sysM)});
const loading=this.b("loading");R.sk.hidden=!loading;
this.setAttribute("aria-busy",String(loading||qp||!!pa));}
_sv(d,sysP){const qual=[],pc=this.i("stock-previous-count");
const pm=this.e("stock-previous-mode",["in-stock","preorder","backorder","made-to-order","out-of-stock","discontinued","unknown"]);
if((pc!==null&&pc!==d.cnt)||(pm&&pm!==d.mode))qual.push(this.t("wasCount",{p:pc!==null?bzCount(pc,sysP):pm}));
if(d.stale&&d.chk)qual.push(this.t("checked",{time:this.when(d.chk,sysP)}));
const ord=["preorder","backorder","made-to-order","allocation-low","allocation-full"].includes(d.stock);
if(ord){if(!this.s("ships-at"))qual.push(this.t("shipsNa"));
qual.push(this.s("money-timing-label")||this.t("moneyNa"));
qual.push(this.s("slip-rights-label")||this.t("slipNa"));}
if(d.id==="delisted"&&d.stock!=="unknown")qual.push(this.t("delisted"));
if(d.vm&&d.stock!=="unknown")qual.push(this.t("variantMissing"));
const date=this.date(this.a("ships-at"),sysP),T=(k,v)=>this.t(k,v);
switch(d.stock){
case"in-stock":return this.b("show-stock-confirmation")?{icon:"check-disc",cls:"ok",text:T("inStock"),qual}:null;
case"low-stock":return{icon:"warning-triangle",cls:"wn",text:T("low",{n:bzCount(d.cnt,sysP)}),qual};
case"insufficient":return{icon:"warning-triangle",cls:"dg",text:T("insufficient",{n:bzCount(d.cnt,sysP),m:bzCount(d.q,sysP)}),qual};
case"out-of-stock":return{icon:"error-cross",cls:"dg",text:T("out"),qual};
case"discontinued":return{icon:"info-circle",cls:"",text:T("discontinued"),qual};
case"allocation-low":return{icon:"clock",cls:"inf",text:T("allocLow",{n:bzCount(d.cnt,sysP),mode:d.mode}),qual};
case"allocation-full":return{icon:"error-cross",cls:"dg",text:T("allocFull",{mode:d.mode}),qual};
case"preorder":case"backorder":case"made-to-order":
return{icon:"clock",cls:"inf",text:date?T(d.stock,{date}):T({preorder:"preorderNa",backorder:"backorderNa","made-to-order":"madeToOrderNa"}[d.stock]),qual};
default:
if(d.id==="delisted")return{icon:"info-circle",cls:"",text:T("delisted"),qual};
if(d.vm)return{icon:"info-circle",cls:"",text:T("variantMissing"),qual};
return{icon:"info-circle",cls:"",text:T("unknown"),qual:[T("unknownNote"),...qual]};}}
_lt(d,bound,sysP){if(bound==="max"){
const r=this.e("quantity-max-reason",["stock","per-order","per-customer","seller","promotion"]);
const k={stock:"limitStock","per-order":"limitPerOrder","per-customer":"limitPerCustomer",seller:"limitSellerMax",promotion:"limitPromo"}[r]||"limitMax";
return this.t(k,{max:bzCount(d.em,sysP)});}
const r=this.e("quantity-min-reason",["minimum-order","pack","seller"]);
const k={"minimum-order":"limitMinOrder",pack:"limitPack",seller:"limitSellerMin"}[r]||"limitMin";
return this.t(k,{min:bzCount(d.qmin,sysP),step:bzCount(d.st,sysP)});}
_rs(d,title,sysM,sysP,dis,qp){const R=this.R,T=(k,v)=>this.t(k,v);
const ro=this.b("quantity-readonly")||d.pr==="free"||(d.unav&&!d.ins);
R.sp.setAttribute("aria-label",T("qtyFor",{title}));
if(!d.qv){R.sp.hidden=false;R.qd.hidden=true;R.sp.classList.add("ds");
R.mn.hidden=R.pl.hidden=true;R.inp.hidden=true;R.swp.hidden=true;
if(!R.sp.querySelector(".qu")){const s=document.createElement("span");s.className="qu";R.sp.append(s);}
R.sp.querySelector(".qu").textContent=T("qtyUnavail");R.hn.hidden=R.msg.hidden=true;return;}
const un=R.sp.querySelector(".qu");if(un)un.remove();R.sp.classList.remove("ds");
if(ro){R.sp.hidden=true;R.qd.hidden=false;R.qd.textContent=T("qtyDisplay",{n:bzCount(d.q,sysP)});
R.hn.hidden=true;R.msg.hidden=!this._err;return;}
R.sp.hidden=false;R.qd.hidden=true;R.mn.hidden=R.pl.hidden=R.inp.hidden=false;
const pv=this.i("quantity-pending-value"),shown=qp&&pv!==null?pv:d.q;
const armed=shown===1&&d.qmin===1&&!qp,atMin=shown<=d.qmin,atMax=d.em!==null&&shown>=d.em;
R.mn.innerHTML=icon(armed?"trash":"minus",18);R.pl.innerHTML=icon("plus",18);
R.mn.setAttribute("aria-label",armed?T("removeName",{title}):T("decrease",{title}));
R.pl.setAttribute("aria-label",T("increase",{title}));
const setLim=(btn,lim)=>{if(lim)btn.setAttribute("aria-disabled","true");else btn.removeAttribute("aria-disabled");btn.disabled=dis;};
setLim(R.mn,atMin&&!armed);setLim(R.pl,atMax);
if(!this._dirty)R.inp.value=bzDig(shown,sysM);
R.inp.disabled=dis;
R.inp.setAttribute("aria-label",T("qtyFor",{title})+(qp?", "+T("updating").toLowerCase():""));
R.swp.hidden=!(this.e("confirm",["sync","async"])==="async"||qp);
R.swp.innerHTML=qp?icon("spinner-arc",16):"";if(qp)R.swp.firstChild.classList.add("spn");
R.inp.style.color=qp?"var(--_text-muted)":"";
let hint="";
if(d.out)hint=d.q>(d.em??Infinity)?T("boundAbove",{max:bzCount(d.em,sysP)}):this._lt(d,"min",sysP);
else if(d.off){const below=d.qmin+Math.floor((d.q-d.qmin)/d.st)*d.st;
hint=T("boundGrid",{step:bzCount(d.st,sysP),below:bzCount(below,sysP),above:bzCount(below+d.st,sysP)});}
else if(atMax)hint=this._lt(d,"max",sysP);
else if(atMin&&!armed)hint=this._lt(d,"min",sysP);
else if(d.em!==null&&d.em-shown<=d.st)hint=this._lt(d,"max",sysP);
else if(d.qmin>1)hint=this._lt(d,"min",sysP);
R.hn.hidden=!hint;R.hn.textContent=hint;
const desc=[hint?"hint":"",this._err?"msg":""].filter(Boolean).join(" ");
for(const el of[R.mn,R.pl,R.inp])if(desc)el.setAttribute("aria-describedby",desc);else el.removeAttribute("aria-describedby");
if(this._err){R.msg.hidden=false;R.msg.innerHTML=icon("error-cross",14)+`<span>${esc(this._err.msg)}</span>`;
R.inp.setAttribute("aria-invalid","true");}
else{R.msg.hidden=true;R.inp.removeAttribute("aria-invalid");}}
_base(d){const pv=this.i("quantity-pending-value");return this.b("quantity-pending")&&pv!==null?pv:d.q;}
_req(value,source){const d=this._d();if(!d.qv||this.b("disabled"))return false;
const previousValue=this._base(d);if(value===previousValue){this._render();return false;}
const seq=++this._seq;
this.dispatchEvent(new CustomEvent("bz-quantity-change",{bubbles:true,composed:true,detail:{entityId:this.s("entity-id"),productId:this.s("product-id"),variantId:this.s("variant-id"),sellerId:this.s("seller-id"),parcelId:this.s("parcel-id"),value,previousValue,source,seq}}));
this._err=null;this._dirty=false;const now=this._d();
if(this.b("quantity-pending"))this.annQ(this.t("qtyUpdatingTo",{n:value}));
else if(now.q===value&&source!=="entry")this.annQ(this.t("qtyAnnounce",{n:value}));
this._render();return this.b("quantity-pending")||now.q===value;}
_lim(bound){const d=this._d(),sysP=bzSys(this,"P",bzLocale(this));
this.dispatchEvent(new CustomEvent("bz-quantity-limit",{bubbles:true,composed:true,
detail:{entityId:this.s("entity-id"),bound,value:this._base(d),limit:bound==="max"?d.qmax:d.qmin,
effectiveLimit:bound==="max"?d.em:d.qmin,reason:this.a(bound==="max"?"quantity-max-reason":"quantity-min-reason")}}));
this.ann(this._lt(d,bound,sysP));}
_inv(code,attempted,msg){this._err={code,msg};
this.dispatchEvent(new CustomEvent("bz-quantity-invalid",{bubbles:true,composed:true,
detail:{entityId:this.s("entity-id"),code,attempted}}));this._render();}
_step(dir,source){const d=this._d();if(!d.qv||this.b("disabled"))return false;
const base=this._base(d);
if(dir<0&&base===1&&d.qmin===1&&!this.b("quantity-pending"))return false;
let next;
if(d.off&&base===d.q){const below=d.qmin+Math.floor((d.q-d.qmin)/d.st)*d.st;next=dir>0?below+d.st:below;}
else next=base+dir*d.st;
if(dir>0&&d.em!==null&&next>d.em){this._lim("max");return false;}
if(dir<0&&next<d.qmin){this._lim("min");return false;}
return this._req(next,source);}
_rem(source){if(this.b("disabled"))return;
if(this.b("quantity-pending")||this.e("pending-action",["remove","save"])==="save"){this.ann(this.t("qtyUpdating"));return;}
const d=this._d();
this.dispatchEvent(new CustomEvent("bz-cart-remove",{bubbles:true,composed:true,cancelable:true,
detail:{entityId:this.s("entity-id"),productId:this.s("product-id"),variantId:this.s("variant-id"),sellerId:this.s("seller-id"),parcelId:this.s("parcel-id"),previousValue:d.q,source}}));this._dirty=false;this._render();}
_wire(){const R=this.R;
R.img.addEventListener("error",()=>{this._imgFail=true;this._render();});
R.ms.addEventListener("slotchange",()=>this._render());
R.rs.addEventListener("slotchange",()=>this._render());
R.rm.addEventListener("click",()=>this._rem("button"));
R.sv.addEventListener("click",()=>{if(this.b("disabled"))return;
if(this.b("quantity-pending")||this.e("pending-action",["remove","save"])==="remove"){this.ann(this.t("qtyUpdating"));return;}
const d=this._d();
this.dispatchEvent(new CustomEvent("bz-cart-save",{bubbles:true,composed:true,cancelable:true,
detail:{entityId:this.s("entity-id"),productId:this.s("product-id"),variantId:this.s("variant-id"),sellerId:this.s("seller-id"),parcelId:this.s("parcel-id"),quantity:d.q,unitPoisha:d.un,currency:"BDT"}}));this._render();});
R.ackB.addEventListener("click",()=>{if(this.b("disabled"))return;const d=this._d();
this.dispatchEvent(new CustomEvent("bz-cart-acknowledge",{bubbles:true,composed:true,cancelable:true,
detail:{entityId:this.s("entity-id"),kind:d.need?"price-increase":"seller-change",
previousUnitPoisha:d.pv,unitPoisha:d.un,currency:"BDT"}}));this._render();});
R.rd.addEventListener("click",()=>{const d=this._d();if(d.cnt!==null){const seq=++this._seq;
this.dispatchEvent(new CustomEvent("bz-quantity-change",{bubbles:true,composed:true,
detail:{entityId:this.s("entity-id"),productId:this.s("product-id"),variantId:this.s("variant-id"),sellerId:this.s("seller-id"),parcelId:this.s("parcel-id"),value:d.cnt,previousValue:d.q,source:"recovery",seq}}));this._render();}});
const press=(btn,dir)=>{
btn.addEventListener("pointerdown",e=>{if(e.button!==0||this.b("disabled"))return;
const d=this._d(),base=this._base(d),armed=dir<0&&base===1&&d.qmin===1;
const lim=dir>0?(d.em!==null&&base>=d.em):(base<=d.qmin&&!armed);
if(armed||lim)return;e.preventDefault();this._suppress=Date.now()+400;
if(!this._step(dir,dir>0?"increment":"decrement"))return;
this._holdStart=setTimeout(()=>{this._hold=setInterval(()=>{const dd=this._d(),b=this._base(dd);
if((dir<0&&b<=Math.max(dd.qmin,1))||(dir>0&&dd.em!==null&&b>=dd.em)||!this._step(dir,"repeat"))this._stop();},120);},500);});
btn.addEventListener("click",()=>{if(Date.now()<this._suppress)return;
const d=this._d(),base=this._base(d);
if(dir<0&&base===1&&d.qmin===1&&!this.b("quantity-pending")){this._rem("stepper");return;}
if(dir>0&&d.em!==null&&base>=d.em){this._lim("max");return;}
if(dir<0&&base<=d.qmin){this._lim("min");return;}
this._step(dir,dir>0?"increment":"decrement");});
for(const ev of["pointerup","pointercancel","pointerleave"])btn.addEventListener(ev,()=>this._stop());};
press(R.mn,-1);press(R.pl,1);
R.inp.addEventListener("focus",()=>R.inp.select());
R.inp.addEventListener("input",()=>{this._dirty=true;
if(this._err&&this._parse(R.inp.value).ok){this._err=null;this._render();}});
R.inp.addEventListener("keydown",e=>{
if(e.key==="Enter"){e.preventDefault();this._commit();}
else if(e.key==="Escape"&&(this._dirty||this._err)){e.preventDefault();e.stopPropagation();
this._dirty=false;this._err=null;this._render();R.inp.select();
this.ann(this.t("qtyBack",{value:this._d().q}));}
else if(e.key==="ArrowUp"||e.key==="ArrowDown"){e.preventDefault();this._dirty=false;
this._step(e.key==="ArrowUp"?1:-1,e.key==="ArrowUp"?"increment":"decrement");}
else if(e.key==="PageUp"||e.key==="PageDown"){e.preventDefault();
const d=this._d(),dir=e.key==="PageUp"?1:-1;let next=this._base(d)+dir*10*d.st;
if(d.em!==null)next=Math.min(next,d.em);next=Math.max(next,d.qmin);
if(next===this._base(d))this._lim(dir>0?"max":"min");
else this._req(next,dir>0?"increment":"decrement");}});
R.inp.addEventListener("blur",()=>{if(this._dirty)this._commit();});}
_stop(){clearTimeout(this._holdStart);clearInterval(this._hold);this._hold=null;}
_parse(raw){const d=this._d(),sysP=bzSys(this,"P",bzLocale(this)),s=bzFold(raw).trim();
if(s==="")return{empty:true};
if(!/^[0-9]+$/.test(s))return{code:"not_a_number",msg:this.t("entryNaN")};
const v=Number(s);
if(v===0&&d.qmin===1)return{remove:true,value:0};
if(v<d.qmin)return{code:"below_min",msg:this.t("limitMin",{min:bzCount(d.qmin,sysP)})};
if(d.em!==null&&v>d.em)return{code:"above_max",msg:this.t("limitMax",{max:bzCount(d.em,sysP)})};
if((v-d.qmin)%d.st!==0)return{code:"off_grid",msg:this.t("entryGrid",{step:bzCount(d.st,sysP)})};
return{ok:true,value:v};}
_commit(){const raw=this.R.inp.value,p=this._parse(raw),d=this._d();this._dirty=false;
if(p.empty){this._err=null;this._render();this.ann(this.t("qtyBack",{value:d.q}));return;}
if(p.remove){this._rem("entry");return;}
if(!p.ok){this._inv(p.code,raw,p.msg);return;}
this._err=null;if(p.value===this._base(d)){this._render();return;}
this._req(p.value,"entry");}
}
for(let i=0;i<ATTRS.length;i++){const a=ATTRS[i],p=PROPS[i];
if(p==="payable"||p in BzCartLineItem.prototype)continue;
Object.defineProperty(BzCartLineItem.prototype,p,{get(){return this.getAttribute(a);},
set(v){if(v===null||v===undefined||v===false)this.removeAttribute(a);
else if(v===true)this.setAttribute(a,"");else this.setAttribute(a,String(v));},
enumerable:true,configurable:true});}
if(!customElements.get("bz-cart-line-item"))customElements.define("bz-cart-line-item",BzCartLineItem);
