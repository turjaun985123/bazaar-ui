/**
 * bz-price-summary — the money ledger of cart, checkout and confirmation.
 * Controlled and presentational: the host owns every figure, this file
 * verifies integer-poisha arithmetic to the poisha and suppresses all
 * figures on mismatch. Pending delivery/fees are named in words, never
 * Free and never zero; an incomplete total is never labelled Total;
 * COD split amounts lead as a hero; cashback renders below the total
 * and is never subtracted from it. No invented fees, totals, tax,
 * discounts or terms: absent data is pending or unavailable.
 * Bangla table is absent (BN_REVIEWED=false, reviewed count zero):
 * bn locale renders labelled English fallback, no Bangla claim.
 * Slots: assurance, actions, retry.
 * Events: bz-price-summary-acknowledge, bz-price-summary-toggle.
 */
const BN_REVIEWED = false;
/* bz-strings:begin */
const STRINGS = { en: {
heading:"Order summary",headingCart:"Price summary",headingConfirmation:"Payment summary",
fallbackNote:"Bangla translation is in review; showing English.",
updating:"Updating totals",loading:"Loading totals",
empty:"Your cart is empty — totals will appear here.",
unavailable:"Totals unavailable right now. Your items are saved — try again in a moment.",
error:"We could not verify these totals. Nothing has been charged.",
splitError:"The payment split could not be verified. Check the breakdown below before paying.",
detailsLabel:"Order summary details",toggleName:"{heading}. {summary}",
parcel:"Parcel {i} of {n}",parcelSeller:"Parcel {i} of {n} · {seller}",
itemsCount:"{count} items",itemsCountOne:"{count} item",
unavailableItems:"{count} unavailable items not included",
unavailableItemOne:"{count} unavailable item not included",
itemsSubtotal:"Items subtotal",delivery:"Delivery",pickup:"Pickup",free:"Free",
pendingAddress:"Calculated after delivery address",
pendingZone:"Calculated once delivery zone is confirmed",
pendingMethod:"Select a delivery method to see the charge",
pendingSeller:"Seller confirming delivery charge",
pendingGeneric:"Calculated at checkout",pendingPayment:"Calculated at payment",
rangeQualifier:"Final charge by zone at checkout",
wasFreeNowAmount:"Was ৳0 · now {amount}",wasAmountNowFree:"Was {amount} · now ৳0",
wasAmountNowAmount:"Was {was} · now {now}",
feeCod:"Cash on delivery fee",feePayment:"Payment fee",feeService:"Service fee",
feeWrap:"Gift wrap fee",feeInstallation:"Installation fee",feeSelectedByYou:"Selected by you",
coupon:"Coupon {code}",voucher:"Voucher {code}",sellerDiscount:"Seller discount",
platformDiscount:"Platform discount",
percentCap:"{percent}% off, up to {cap}",minSpendMet:"Minimum spend {amount} met",
scopeParcel:"applied to Parcel {i}",scopeOrder:"order-wide",
discountPending:"Amount calculated at checkout",
discountInvalidated:"No longer applies",discountInvalidatedReason:"No longer applies — {reason}",
taxIncluded:"VAT included",taxIncludedAmount:"Includes VAT {amount}",
taxLabel:"VAT",taxPending:"VAT calculated at checkout",
total:"Total",totalPaid:"Total paid",totalBefore:"Total before {pending}",
knownTotal:"Known total",pendingQualifier:"{pending} to be added.",
pendingQualifierCalc:"{pending} still to be calculated.",
pendingDelivery:"Delivery",pendingFees:"Fees",pendingVat:"VAT",pendingDiscount:"Discount amount",
pendingShortDelivery:"delivery",pendingShortVat:"VAT",
pendingShortDiscount:"discount amount",
payOnDelivery:"Pay on delivery",payOnDeliveryBefore:"Pay on delivery (before {pending})",
handToRider:"Hand this amount to the rider.",payNow:"Pay now",nothing:"Nothing",
parcelDue:"Parcel {i} — pay {amount} on delivery",
recap:"Pay {now} now and {due} on delivery.",
recapNothing:"Pay nothing now and {due} on delivery.",
paid:"Paid {amount}",paidBy:"Paid {amount} by {method}",
dueLine:"Pay {amount} on delivery",
refundPending:"Refund pending",refundPendingTimeline:"Refund pending · {timeline}",
savings:"You save {amount} on this order",
cashback:"Cashback after delivery",cashbackNotDeducted:"Not deducted from today's total.",
cashbackCredit:"Credited {credit}. Not deducted from today's total.",
changed:"Total changed",wasLabel:"Was",nowLabel:"Now",reasonDeliveryZone:"Delivery charge updated for your zone.",
reasonDeliveryMethod:"Delivery method changed the charge.",
reasonCouponApplied:"A coupon was applied.",reasonCouponRemoved:"A coupon no longer applies.",
reasonPriceChanged:"An item price changed.",reasonFeeAdded:"A fee was added.",
reasonTaxUpdated:"VAT was updated.",reasonQuantityChanged:"Quantities changed.",
reasonSellerChanged:"The seller changed.",reasonAddressChanged:"Your address changed the charge.",
reasonGeneric:"The total was updated. Review the breakdown below.",
acknowledge:"I understand",
spokenAmount:"{amount} taka",spokenAmountPoisha:"{amount} taka {poisha} poisha",
spokenRow:"{label} {amount}",spokenMinus:"{label}, minus {amount}",
spokenPending:"{label} not yet calculated. {reason}",
spokenFree:"{label} has no charge, {reason}",spokenRange:"{label} {low} to {high} by zone",
spokenTotal:"{label} {amount}",spokenTotalPending:"{label} {amount}. {pending} to be added",
spokenDue:"Pay on delivery {amount}",spokenDuePending:"Pay on delivery {amount} plus {pending}",
spokenPayNow:"Pay now {amount}",spokenPayNowNothing:"Pay now, nothing",
spokenRecap:"Pay {now} now and {due} on delivery",
spokenRecapNothing:"Pay nothing now and {due} on delivery",
spokenChangedUp:"Total increased. Was {was}, now {now}. {reason}",
spokenChangedDown:"Total decreased. Was {was}, now {now}. {reason}",
spokenSavings:"You save {amount} on this order",
spokenCashback:"{label} {amount}. Not deducted from today's total",
listJoin:"{a} and {b}",listJoinMany:"{a}, {b} and {c}"
} }; /* Bangla table absent until a complete reviewed table lands (R-16); bn locale renders labelled English fallback. */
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
"pay-cod":'<path d="M6.2 5.6h11.6a2 2 0 0 1 2 2v10.8a2 2 0 0 1-2 2H6.2a2 2 0 0 1-2-2V7.6a2 2 0 0 1 2-2Z"/><path d="M4.2 9.6h15.6M12 5.6v4"/><circle cx="12" cy="15" r="2.6"/>',
"cash-note":'<path d="M4.6 5.8h14.8a1.6 1.6 0 0 1 1.6 1.6v9.2a1.6 1.6 0 0 1-1.6 1.6H4.6A1.6 1.6 0 0 1 3 16.6V7.4a1.6 1.6 0 0 1 1.6-1.6Z"/><circle cx="12" cy="12" r="3"/>',
truck:'<path d="M3.4 6h10.8v9.8H3.4Z"/><path d="M14.2 9.8h3.2l3.2 3.6v2.4h-6.4"/><circle cx="7.4" cy="18.4" r="1.5" fill="currentColor" stroke="none"/><circle cx="17" cy="18.4" r="1.5" fill="currentColor" stroke="none"/>',
box:'<path d="M12 3.8l7.6 4.2v8.4L12 20.6l-7.6-4.2V8Z"/><path d="M4.4 8L12 12.2 19.6 8M12 12.2v8.4"/>',
ticket:'<path d="M3.8 7.2h16.4v3.2a2.6 2.6 0 0 0 0 5.2v3.2H3.8v-3.2a2.6 2.6 0 0 0 0-5.2Z"/><path d="M15.6 7.2v11.6"/>',
receipt:'<path d="M6.2 20.2V5.4a1.6 1.6 0 0 1 1.6-1.6h8.4a1.6 1.6 0 0 1 1.6 1.6v14.8l-1.9-1.8-2 1.8-1.9-1.8-2 1.8-1.9-1.8-1.9 1.8Z"/><path d="M9.4 9.2h5.2M9.4 12.8h5.2"/>',
"info-circle":'<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
"warning-triangle":'<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
"check-disc":'<circle cx="12" cy="12" r="8.4"/><path d="M8.2 12.4l2.6 2.6 5-5.4"/>',
"error-cross":'<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
"chevron-down":'<path d="M6 9.5l6 6 6-6"/>',
coins:'<path d="M9.1 14.9A5.4 5.4 0 1 1 14.9 9.1"/><circle cx="14.5" cy="14.5" r="5.4"/><circle cx="14.5" cy="14.5" r="1.3" fill="currentColor" stroke="none"/>'};
const icon = (k, s) => `<svg class="ic${k === "truck" ? " flip" : ""}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" data-icon="${k}">${ICONS[k]}</svg>`;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ATTRS = ("variant heading-level heading-label total-poisha previous-total-poisha change-reason change-requires-acknowledgement change-acknowledged payment-kind pay-now-poisha due-on-delivery-poisha advance-reason advance-refund-terms inspection-terms paid-method-label tax-state tax-poisha tax-basis-label savings-poisha savings-basis-label cashback-poisha cashback-label cashback-credit-label refund-pending-poisha refund-timeline-label collapsible open column-decimals loading error locale numerals strings parcels discounts fees theme").split(" ");
const PROPS = ("variant headingLevel headingLabel totalPoisha previousTotalPoisha changeReason changeRequiresAcknowledgement changeAcknowledged paymentKind payNowPoisha dueOnDeliveryPoisha advanceReason advanceRefundTerms inspectionTerms paidMethodLabel taxState taxPoisha taxBasisLabel savingsPoisha savingsBasisLabel cashbackPoisha cashbackLabel cashbackCreditLabel refundPendingPoisha refundTimelineLabel collapsible open columnDecimals loading error locale numerals strings parcels discounts fees theme").split(" ");
const BOOLS = new Set("change-requires-acknowledgement change-acknowledged collapsible open column-decimals loading error".split(" "));
const isMoney = (v) => Number.isSafeInteger(v) && v >= 0;
const isCount = (v) => Number.isSafeInteger(v) && v >= 0;
const str = (v) => typeof v === "string" && v.trim() ? v.trim() : null;
const PENDING_WORDS = { "address-needed": "pendingAddress", "zone-unresolved": "pendingZone",
  "method-unselected": "pendingMethod", "seller-confirming": "pendingSeller" };
const FEE_LABELS = { cod: "feeCod", payment: "feePayment", service: "feeService",
  wrap: "feeWrap", installation: "feeInstallation" };
const CHANGE_REASONS = { "delivery-zone": "reasonDeliveryZone",
  "delivery-method": "reasonDeliveryMethod", "coupon-applied": "reasonCouponApplied",
  "coupon-removed": "reasonCouponRemoved", "price-changed": "reasonPriceChanged",
  "fee-added": "reasonFeeAdded", "tax-updated": "reasonTaxUpdated",
  "quantity-changed": "reasonQuantityChanged", "seller-changed": "reasonSellerChanged",
  "address-changed": "reasonAddressChanged" };
const CSS = `:host{display:block;container-type:inline-size;container-name:bz-panel;color-scheme:light dark;color:var(--_text);
--_raised:var(--bz-surface-raised,light-dark(#FFFEFA,#2E2C28));
--_muted-bg:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));
--_text:var(--bz-text,light-dark(#1D2A23,#F7ECDE));
--_text-muted:var(--bz-text-muted,light-dark(#4C5A50,#CDBFAC));
--_border:var(--bz-border,light-dark(#D9CFB8,#4B463F));
--_border-strong:var(--bz-border-strong,light-dark(#776F5C,#958A7A));
--_primary:var(--bz-primary,light-dark(#09555B,#1DA3C2));
--_primary-soft:var(--bz-primary-soft,light-dark(#DCEEE9,#1E3438));
--_primary-text:var(--bz-primary-text,light-dark(#06444A,#41CBEB));
--_warning-text:var(--bz-warning-text,light-dark(#7A4703,#FFBD54));
--_warning-tint:var(--bz-warning-tint,light-dark(#F6E7C8,#3B2E19));
--_danger-text:var(--bz-danger-text,light-dark(#9C1F18,#FF8E80));
--_sale-text:var(--bz-sale-text,light-dark(#7C1D2E,#FF6FA4));
--_focus-inner:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));
--_focus-ring:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));
--_radius-md:var(--bz-radius-md,12px);--_radius-lg:var(--bz-radius-lg,16px);
--_shadow-1:var(--bz-shadow-1,0 1px 2px rgb(23 32 28/.06),0 1px 3px rgb(23 32 28/.08));
--_sp1:var(--bz-space-1,0.125rem);--_sp2:var(--bz-space-2,0.25rem);--_sp3:var(--bz-space-3,0.375rem);
--_sp4:var(--bz-space-4,0.5rem);--_sp5:var(--bz-space-5,0.75rem);--_sp6:var(--bz-space-6,1rem);--_sp7:var(--bz-space-7,1.25rem);--_tk-gap:.06em;
--_header-h:var(--bz-header-h-compact,64px);
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;
--_mono:var(--bz-font-mono,ui-monospace,"SF Mono",Consolas,monospace),"Noto Sans Bengali",monospace;
font-family:var(--_font);font-variant-numeric:tabular-nums}
:host([theme="dark"]){color-scheme:dark}:host([theme="light"]){color-scheme:light}
*{box-sizing:border-box}[hidden]{display:none!important}
.panel{background:var(--_raised);border:1px solid var(--_border);border-radius:var(--_radius-lg);
box-shadow:var(--_shadow-1);padding:var(--_sp6)}
@container bz-panel (min-width:560px){.panel{padding:var(--_sp7)}}
@container bz-shell (min-width:900px){.panel{max-block-size:calc(100dvh - var(--_header-h) - 32px);
overflow-y:auto;overscroll-behavior:contain}
.foot{position:sticky;inset-block-end:calc(-1 * var(--_sp6));background:var(--_raised);
padding-block-end:var(--_sp2)}}
.head{margin:0 0 var(--_sp5);font-size:1.25rem;line-height:1.3;font-weight:700}
.panel[lang="bn"] .head{line-height:1.45;letter-spacing:0;text-transform:none}
.toggle{display:flex;align-items:center;justify-content:space-between;gap:var(--_sp6);inline-size:100%;
min-block-size:44px;padding:0;background:none;border:0;color:inherit;font:inherit;text-align:start;cursor:pointer}
.toggle .ic{flex:none}.toggle[aria-expanded="true"] .ic{transform:rotate(180deg)}
button:focus-visible,.panel:focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;
box-shadow:0 0 0 2px var(--_focus-inner)}
.collapsed-line{margin:0 0 var(--_sp3);font-size:.9375rem;line-height:1.45}
.collapsed-line .big{font-size:1.25rem;font-weight:700}
.note{margin:0 0 var(--_sp5);font-size:.8125rem;line-height:1.45;color:var(--_text-muted)}
.vh{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.hero{background:var(--_primary-soft);border-radius:var(--_radius-lg);padding:var(--_sp6);
margin-block-end:var(--_sp6)}
.hero .due-label .ic{color:var(--_primary)}
.hero .due-label{display:flex;align-items:center;gap:var(--_sp4);font-size:.875rem;font-weight:600;line-height:1.3}
.hero .due-fig{font-size:1.5rem;line-height:1.2;font-weight:700;margin-block-start:var(--_sp2)}
.hero .qual,.hero .terms{font-size:.8125rem;line-height:1.45;color:var(--_text-muted);margin:var(--_sp2) 0 0}
.hero .paynow{display:flex;flex-wrap:wrap;justify-content:space-between;gap:var(--_sp6);
margin-block-start:var(--_sp5);font-size:.9375rem;font-weight:600}
.hero .paynow .lab{display:flex;align-items:center;gap:var(--_sp4)}
.hero .sub{margin:var(--_sp3) 0 0;font-size:.8125rem;line-height:1.45}
.split-error,.state-msg{font-size:.9375rem;line-height:1.45;margin:0}
.split-error{display:flex;gap:var(--_sp4);align-items:flex-start;background:var(--_muted-bg);
border-radius:var(--_radius-md);padding:var(--_sp5);margin-block-end:var(--_sp6)}
.state-msg{display:flex;gap:var(--_sp4);align-items:flex-start}
.state-msg.err{color:var(--_danger-text);font-weight:600}
.change{background:var(--_muted-bg);border-radius:var(--_radius-md);padding:var(--_sp5);
margin-block-end:var(--_sp6);font-size:.9375rem;line-height:1.45}
.change.up{background:var(--_warning-tint)}
.change .ch-head{display:flex;align-items:center;gap:var(--_sp4);font-weight:600;margin:0 0 var(--_sp2)}
.change.up .ch-head{color:var(--_warning-text)}
.change p{margin:0 0 var(--_sp2)}
.change .was{text-decoration:line-through;color:var(--_text-muted)}
.change .now{font-weight:700}
.ack{min-block-size:44px;padding:var(--_sp4) var(--_sp6);background:var(--_raised);border:1px solid var(--_border-strong);
border-radius:var(--_radius-md);color:var(--_primary-text);font:inherit;font-size:.9375rem;
font-weight:600;cursor:pointer}
ul.ledger,ul.parcel-rows{list-style:none;margin:0;padding:0}
.parcel{padding-block-start:var(--_sp5)}
.parcel:first-child{padding-block-start:0}
.parcel + .parcel{border-block-start:1px solid var(--_border);margin-block-start:var(--_sp5)}
.parcel-head{display:flex;align-items:center;gap:var(--_sp4);margin:0 0 var(--_sp3);
font-size:.875rem;font-weight:600;line-height:1.3}
.row{display:flex;flex-wrap:wrap;justify-content:space-between;column-gap:var(--_sp6);
padding-block:var(--_sp2);font-size:.9375rem;line-height:1.3}
.panel[lang="bn"] .row{line-height:1.45}
.lab{min-inline-size:0;display:flex;align-items:flex-start;gap:var(--_sp4)}
.lab .ic{flex:none;margin-block-start:calc(var(--_sp1) / 2);color:var(--_text-muted)}
.qual{display:block;font-size:.8125rem;line-height:1.45;color:var(--_text-muted);margin-block-start:var(--_sp1)}
.panel[lang="bn"] .qual{line-height:1.6}
.amt{flex:none;margin-inline-start:auto;text-align:end;white-space:nowrap;unicode-bidi:isolate}
.money{white-space:nowrap;unicode-bidi:isolate}
.sign{display:inline-block;inline-size:1ch;text-align:end}
.tk{font-size:.82em;margin-inline-end:var(--_tk-gap)}
.amt.strong,.row.discount .amt{font-weight:600}
.row.discount .amt.sale{color:var(--_sale-text)}
.row.invalidated .lab-text{text-decoration:line-through}
.pend{color:var(--_text-muted);font-size:.8125rem;white-space:normal}
.free-word{display:inline-flex;align-items:center;gap:var(--_sp3);font-weight:600}
.code{font-family:var(--_mono);font-size:.875em;unicode-bidi:isolate}
.foot{border-block-start:1px solid var(--_border-strong);margin-block-start:var(--_sp5);
padding-block-start:var(--_sp3)}
.total-row{font-weight:600}
.total-row .amt{font-size:1.25rem;line-height:1.2;font-weight:700}
.qualifier{margin:var(--_sp2) 0 0;font-size:.8125rem;line-height:1.45;color:var(--_text)}
.tax-caption{margin:var(--_sp2) 0 0;font-size:.75rem;line-height:1.45;color:var(--_text-muted)}
.recap,.savings-line,.outcome{margin:var(--_sp3) 0 0;font-size:.8125rem;line-height:1.45}
.savings-line{font-weight:600;color:var(--_text)}
.outcome{display:flex;align-items:center;gap:var(--_sp4)}
.cashback-row{margin-block-start:var(--_sp3);border-block-start:1px dashed var(--_border);
padding-block-start:var(--_sp3)}
.slotwrap{margin-block-start:var(--_sp5);font-size:.8125rem;line-height:1.45}
.skel{block-size:16px;border-radius:6px;background:var(--_muted-bg);margin:0 0 calc(var(--_sp4) + var(--_sp1))}
.skel.short{inline-size:55%}.skel.amt-bar{inline-size:30%;margin-inline-start:auto}
:host-context([dir="rtl"]) .flip,:host([dir="rtl"]) .flip{transform:scaleX(-1)}
@media(forced-colors:active){.panel{background:Canvas;color:CanvasText;border:1px solid CanvasText}
.hero,.change,.split-error{background:Canvas;border:1px solid CanvasText}
.foot{border-block-start:1px solid CanvasText;background:Canvas}
.lab .ic,.qual,.pend,.tax-caption,.hero .qual,.hero .terms,.note{color:CanvasText}
.row.discount .amt.sale,.change.up .ch-head,.state-msg.err{color:CanvasText}
.ack{background:ButtonFace;color:ButtonText;border:1px solid ButtonText}
button:focus-visible,.panel:focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
`;
class BzPriceSummary extends HTMLElement {
  static get observedAttributes() { return ATTRS; }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._built = false; this._hasLedger = false;
    this._open = true; this._openCtl = false;
    this._data = {}; this._strings = null; this._stringsSet = false;
    for (const p of PROPS)
      if (Object.prototype.hasOwnProperty.call(this, p)) {
        const v = this[p]; delete this[p]; this[p] = v;
      }
  }
  connectedCallback() { if (!this._built) this._build(); this._render(); }
  attributeChangedCallback(name, _old, value) {
    if (name === "open") { this._openCtl = true; this._open = value !== null; }
    if (this._built) this._render();
  }
  get strings() { return this._strings; }
  set strings(v) {
    this._strings = v && typeof v === "object" && !Array.isArray(v) ? v : null;
    this._stringsSet = true;
    if (this._built) this._render();
  }
  _build() {
    this._built = true;
    this.shadowRoot.innerHTML = `<style>${CSS}</style>
<section class="panel" id="panel" aria-labelledby="hd-text">
<div id="head"></div><p class="note" id="note" hidden></p>
<div id="body">
<div id="hero"></div><div id="change"></div><div id="main"></div><div id="foot"></div>
<div class="slotwrap" id="wrap-assurance" hidden><slot name="assurance"></slot></div>
<div class="slotwrap" id="wrap-actions" hidden><slot name="actions"></slot></div>
<div class="slotwrap" id="wrap-retry" hidden><slot name="retry"></slot></div>
</div></section>`;
    const q = (id) => this.shadowRoot.getElementById(id);
    this.$ = { panel: q("panel"), head: q("head"), note: q("note"), body: q("body"),
      hero: q("hero"), change: q("change"), main: q("main"), foot: q("foot") };
    for (const n of ["assurance", "actions", "retry"]) {
      const slot = this.shadowRoot.querySelector(`slot[name="${n}"]`);
      slot.addEventListener("slotchange", () => this._slots());
    }
    this.shadowRoot.addEventListener("click", (e) => {
      if (e.target.closest("#tg")) this._toggle();
      else if (e.target.closest("#ack")) this._acknowledge();
    });
  }
  _slots(state) {
    for (const n of ["assurance", "actions", "retry"]) {
      const wrap = this.shadowRoot.getElementById(`wrap-${n}`);
      const slot = wrap.querySelector("slot");
      const has = slot.assignedNodes({ flatten: true }).length > 0;
      const allowed = state === "ready" ? n !== "retry"
        : state === "unavailable" ? n === "retry" : false;
      wrap.hidden = !(has && allowed);
    }
  }
  g(a) { const v = this.getAttribute(a); return v && v.trim() ? v.trim() : null; }
  has(a) { return this.hasAttribute(a); }
  _enum(a, values, fallback) { const v = this.g(a); return values.includes(v) ? v : fallback; }
  _moneyAttr(a) {
    const v = this.getAttribute(a);
    if (v === null || !/^(0|[1-9][0-9]*)$/.test(v.trim())) return null;
    const n = Number(v.trim());
    return Number.isSafeInteger(n) ? n : null;
  }
  _structured(name) {
    if (this._data[name] !== undefined) return { value: this._data[name], bad: false };
    const raw = this.getAttribute(name);
    if (raw === null) return { value: null, bad: false };
    try { return { value: JSON.parse(raw), bad: false }; }
    catch { return { value: null, bad: true }; }
  }
  _hostStrings() {
    if (this._stringsSet) return this._strings;
    const raw = this.getAttribute("strings");
    if (raw === null) return null;
    try {
      const v = JSON.parse(raw);
      return v && typeof v === "object" && !Array.isArray(v) ? v : null;
    } catch { return null; }
  }
  _t(key, vars = {}) {
    let tpl = STRINGS.en[key] || key;
    const o = this._hostStrings()?.[key];
    if (typeof o === "string" && o.trim()) {
      const ph = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
      if (ph(o) === ph(tpl)) tpl = o;
    }
    return tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
  }
  _sys() { return this.getAttribute("numerals") === "beng" ? "beng" : "latn"; }
  _fmt(poisha, dec) { return bzMoney(poisha, this._sys(), dec); }
  _spoken(poisha) {
    const taka = Math.floor(poisha / 100), rest = poisha % 100;
    const amount = bzDig(bzGroup(taka), this._sys());
    return rest === 0 ? this._t("spokenAmount", { amount })
      : this._t("spokenAmountPoisha",
          { amount, poisha: bzDig(String(rest).padStart(2, "0"), this._sys()) });
  }
  _amt(poisha, dec, sign = "") {
    return `<span class="money"><span class="sign">${esc(sign)}</span><span class="tk" aria-hidden="true">৳</span>${esc(this._fmt(poisha, dec))}</span>`;
  }
  _join(items) {
    if (items.length <= 1) return items[0] || "";
    if (items.length === 2) return this._t("listJoin", { a: items[0], b: items[1] });
    return this._t("listJoinMany", { a: items.slice(0, -2).join(", "),
      b: items[items.length - 2], c: items[items.length - 1] });
  }
  _delivery(d) {
    if (!d || typeof d !== "object" || Array.isArray(d))
      return { state: "pending", reason: "pendingGeneric" };
    const qual = [str(d.zoneLabel), str(d.methodLabel), str(d.etaLabel)]
      .filter(Boolean).join(" · ");
    const prev = d.previousDelivery && typeof d.previousDelivery === "object"
      ? d.previousDelivery : null;
    const base = { qual, prev };
    if (d.state === "exact" && isMoney(d.amountPoisha) && d.amountPoisha > 0)
      return { ...base, state: "exact", amount: d.amountPoisha };
    if (d.state === "free" && str(d.freeReason))
      return { ...base, state: "free", reason: str(d.freeReason) };
    if (d.state === "range" && isMoney(d.minPoisha) && isMoney(d.maxPoisha)
        && d.minPoisha > 0 && d.minPoisha < d.maxPoisha)
      return { ...base, state: "range", min: d.minPoisha, max: d.maxPoisha };
    if (d.state === "pickup" && str(d.pickupLabel)) {
      if (str(d.freeReason))
        return { ...base, state: "free", pickup: true, reason: str(d.freeReason),
          qual: [str(d.pickupLabel), qual].filter(Boolean).join(" · ") };
      return { ...base, state: "pending", pickup: true,
        reason: PENDING_WORDS[d.pendingReason] || "pendingGeneric",
        qual: [str(d.pickupLabel), qual].filter(Boolean).join(" · ") };
    }
    return { ...base, state: "pending",
      reason: PENDING_WORDS[d.pendingReason] || "pendingGeneric" };
  }
  _model() {
    const variant = this._enum("variant", ["cart", "checkout", "confirmation"], "checkout");
    if (this.has("error")) return { state: "error", variant };
    const parcelsIn = this._structured("parcels");
    const discountsIn = this._structured("discounts");
    const feesIn = this._structured("fees");
    if (parcelsIn.bad || discountsIn.bad || feesIn.bad || !Array.isArray(parcelsIn.value))
      return { state: "unavailable", variant };
    const discountsRaw = discountsIn.value ?? [];
    const feesRaw = feesIn.value ?? [];
    if (!Array.isArray(discountsRaw) || !Array.isArray(feesRaw))
      return { state: "unavailable", variant };
    if (parcelsIn.value.length === 0) return { state: "empty", variant };
    const dup = (arr) => {
      const seen = new Set();
      for (const x of arr) {
        if (!x || typeof x !== "object" || Array.isArray(x) || !str(x.id)) return true;
        if (seen.has(x.id)) return true;
        seen.add(x.id);
      }
      return false;
    };
    if (dup(parcelsIn.value) || dup(discountsRaw) || dup(feesRaw))
      return { state: "unavailable", variant };
    const total = this._moneyAttr("total-poisha");
    if (total === null) return { state: "unavailable", variant };
    const parcels = [];
    for (const p of parcelsIn.value) {
      if (!isMoney(p.itemsSubtotalPoisha)) return { state: "unavailable", variant };
      parcels.push({ id: p.id, seller: str(p.sellerName),
        itemCount: isCount(p.itemCount) ? p.itemCount : null,
        unavailable: isCount(p.unavailableItemCount) ? p.unavailableItemCount : null,
        subtotal: p.itemsSubtotalPoisha, delivery: this._delivery(p.delivery),
        due: isMoney(p.dueOnDeliveryPoisha) ? p.dueOnDeliveryPoisha : null,
        duePresent: p.dueOnDeliveryPoisha !== undefined });
    }
    if (parcels.every((p) => p.itemCount === 0)) return { state: "empty", variant };
    const parcelIndex = new Map(parcels.map((p, i) => [p.id, i]));
    const discounts = [];
    for (const d of discountsRaw) {
      const kind = ["coupon", "voucher", "seller", "platform", "delivery"].includes(d.kind)
        ? d.kind : null;
      if (kind === "delivery") continue;
      const code = str(d.code), label = str(d.label);
      if (!kind && !label) return { state: "error", variant };
      if ((kind === "coupon" || kind === "voucher") && !code && !label)
        return { state: "error", variant };
      let state = ["applied", "pending-amount", "invalidated"].includes(d.state)
        ? d.state : "pending-amount";
      const realised = isMoney(d.realisedPoisha) ? d.realisedPoisha : null;
      if (state === "applied" && realised === null) state = "pending-amount";
      if (state === "applied" && realised === 0) continue;
      discounts.push({ id: d.id, kind, code, label, state, realised,
        percent: Number.isSafeInteger(d.percent) && d.percent >= 1 && d.percent <= 99
          ? d.percent : null,
        cap: isMoney(d.capPoisha) && d.capPoisha > 0 ? d.capPoisha : null,
        minSpend: isMoney(d.minSpendPoisha) && d.minSpendPoisha > 0 ? d.minSpendPoisha : null,
        scope: str(d.scopeParcelId) && parcelIndex.has(d.scopeParcelId)
          ? parcelIndex.get(d.scopeParcelId) : null,
        invalidatedReason: str(d.invalidatedReason) });
    }
    const fees = [];
    for (const f of feesRaw) {
      const kind = ["cod", "payment", "service", "wrap", "installation", "other"]
        .includes(f.kind) ? f.kind : "other";
      const label = str(f.label) || (FEE_LABELS[kind] ? this._t(FEE_LABELS[kind]) : null);
      if (!label) continue;
      let state = "pending", amount = null, reason = null;
      /* Add-on fees (gift wrap, installation) ledger only with buyer
         opt-in recorded; without consent they stay pending, so a total
         that includes them fails reconciliation instead of presenting
         an unchosen charge as chosen. */
      const needsConsent = kind === "wrap" || kind === "installation";
      const consented = !needsConsent
        || (f.optIn === true && f.selectedBy === "buyer");
      if (!consented) {
        reason = "pendingGeneric";
      } else if (f.state === "exact" && isMoney(f.amountPoisha) && f.amountPoisha > 0) {
        state = "exact"; amount = f.amountPoisha;
      } else if (f.state === "free" && str(f.freeReason)) {
        state = "free"; reason = str(f.freeReason);
      } else {
        reason = f.pendingReason === "method-unselected" ? "pendingPayment"
          : PENDING_WORDS[f.pendingReason] || "pendingGeneric";
      }
      fees.push({ id: f.id, kind, label, state, amount, reason,
        selectedByYou: needsConsent && consented && state !== "pending" });
    }
    const taxState = this._enum("tax-state", ["included", "added", "none"], null);
    const taxPoisha = this._moneyAttr("tax-poisha");
    const tax = taxState === "included"
      ? { state: "included", amount: taxPoisha > 0 ? taxPoisha : null }
      : taxState === "none" ? { state: "none" }
      : taxState === "added" && taxPoisha > 0
        ? { state: "added", amount: taxPoisha, basis: str(this.g("tax-basis-label")) }
        : { state: "pending" };
    const pending = [];
    if (parcels.some((p) => p.delivery.state === "pending" || p.delivery.state === "range"))
      pending.push({ kind: "delivery", name: this._t("pendingDelivery"),
        short: this._t("pendingShortDelivery") });
    for (const f of fees) if (f.state === "pending")
      pending.push({ kind: "fee", name: f.label, short: f.label.charAt(0).toLowerCase() + f.label.slice(1) });
    if (tax.state === "pending")
      pending.push({ kind: "tax", name: this._t("pendingVat"),
        short: this._t("pendingShortVat") });
    if (discounts.some((d) => d.state === "pending-amount"))
      pending.push({ kind: "discount", name: this._t("pendingDiscount"),
        short: this._t("pendingShortDiscount") });
    let sum = 0n;
    for (const p of parcels) {
      sum += BigInt(p.subtotal);
      if (p.delivery.state === "exact") sum += BigInt(p.delivery.amount);
    }
    for (const d of discounts) if (d.state === "applied") sum -= BigInt(d.realised);
    for (const f of fees) if (f.state === "exact") sum += BigInt(f.amount);
    if (tax.state === "added") sum += BigInt(tax.amount);
    if (sum !== BigInt(total)) return { state: "error", variant };
    const kind = this._enum("payment-kind",
      ["cod", "partial-advance", "prepaid", "pay-now"], null);
    const payNow = this._moneyAttr("pay-now-poisha");
    const due = this._moneyAttr("due-on-delivery-poisha");
    let splitError = false;
    if (kind === "cod" || kind === "partial-advance") {
      if (payNow === null || due === null) splitError = true;
      else if (BigInt(payNow) + BigInt(due) !== BigInt(total))
        return { state: "error", variant };
      else if (payNow > 0 && (!str(this.g("advance-reason"))
          || !str(this.g("advance-refund-terms")))) splitError = true;
      else if (parcels.some((p) => p.duePresent)) {
        if (parcels.some((p) => p.due === null)
            || parcels.reduce((a, p) => a + BigInt(p.due), 0n) !== BigInt(due))
          splitError = true;
      }
    }
    if (kind === "prepaid" && pending.length === 0 && payNow !== null && payNow !== total)
      return { state: "error", variant };
    const appliedSum = discounts.filter((d) => d.state === "applied")
      .reduce((a, d) => a + d.realised, 0);
    const savings = this._moneyAttr("savings-poisha");
    const savingsOk = savings !== null && savings > 0
      && (savings === appliedSum
        || (savings > appliedSum && !!str(this.g("savings-basis-label"))));
    const cashback = this._moneyAttr("cashback-poisha");
    const prev = this._moneyAttr("previous-total-poisha");
    const refund = this._moneyAttr("refund-pending-poisha");
    const amounts = [total, payNow, due, prev, refund, savingsOk ? savings : null,
      cashback > 0 ? cashback : null, tax.amount ?? null];
    for (const p of parcels) amounts.push(p.subtotal, p.delivery.amount,
      p.delivery.min, p.delivery.max, p.due);
    for (const d of discounts) amounts.push(d.realised, d.cap, d.minSpend);
    for (const f of fees) amounts.push(f.amount);
    const dec = this.has("column-decimals")
      || amounts.some((a) => isMoney(a) && a % 100 !== 0);
    return { state: "ready", variant, total, prev, parcels, discounts, fees, tax,
      pending, kind, payNow, due, splitError, dec,
      savings: savingsOk ? savings : null,
      cashback: cashback > 0 ? cashback : null,
      refund: refund > 0 ? refund : null };
  }
  _row({ iconKey, labelHtml, qual, amountHtml, spoken, cls = "", amtCls = "" }) {
    return `<li><span class="vh">${esc(spoken)}</span><div class="row ${cls}" aria-hidden="true">
<div class="lab">${iconKey ? icon(iconKey, 16) : ""}<span class="lab-text">${labelHtml}${
  qual ? `<span class="qual">${esc(qual)}</span>` : ""}</span></div>
<div class="amt ${amtCls}">${amountHtml}</div></div></li>`;
  }
  _pendingAmt(words) {
    return `<span class="sign"></span>${icon("info-circle", 16)} <span class="pend">${esc(words)}</span>`;
  }
  _freeAmt() {
    return `<span class="sign"></span><span class="free-word">${icon("check-disc", 16)}${esc(this._t("free"))}</span>`;
  }
  _discountLabel(d) {
    if (d.kind === "coupon" && d.code)
      return { html: `${esc(this._t("coupon", { code: "" }).trim())} <span class="code">${esc(d.code)}</span>`,
        text: this._t("coupon", { code: d.code }) };
    if (d.kind === "voucher" && d.code)
      return { html: `${esc(this._t("voucher", { code: "" }).trim())} <span class="code">${esc(d.code)}</span>`,
        text: this._t("voucher", { code: d.code }) };
    const text = d.label || this._t(d.kind === "platform" ? "platformDiscount" : "sellerDiscount");
    return { html: esc(text), text };
  }
  _ledger(m) {
    const dec = m.dec, multi = m.parcels.length > 1;
    const applied = m.discounts.filter((d) => d.state === "applied");
    const saleOne = applied.length === 1;
    const discountRow = (d) => {
      const { html, text } = this._discountLabel(d);
      const quals = [];
      if (d.state === "applied" && d.percent !== null && d.cap !== null)
        quals.push(this._t("percentCap", { percent: bzDig(d.percent, this._sys()),
          cap: `৳${this._fmt(d.cap, dec)}` }));
      if (d.state === "applied" && d.minSpend !== null)
        quals.push(this._t("minSpendMet", { amount: `৳${this._fmt(d.minSpend, dec)}` }));
      if (multi) quals.push(d.scope !== null
        ? this._t("scopeParcel", { i: bzDig(d.scope + 1, this._sys()) })
        : this._t("scopeOrder"));
      const qual = quals.join(" · ");
      if (d.state === "pending-amount")
        return this._row({ iconKey: "ticket", labelHtml: html, qual,
          amountHtml: this._pendingAmt(this._t("discountPending")),
          spoken: this._t("spokenPending", { label: text, reason: this._t("discountPending") }) });
      if (d.state === "invalidated") {
        const words = d.invalidatedReason
          ? this._t("discountInvalidatedReason", { reason: d.invalidatedReason })
          : this._t("discountInvalidated");
        return this._row({ iconKey: "ticket", labelHtml: html, qual, cls: "invalidated",
          amountHtml: `<span class="sign"></span><span class="pend">${esc(words)}</span>`,
          spoken: `${text}. ${words}` });
      }
      return this._row({ iconKey: "ticket", labelHtml: html, qual, cls: "discount",
        amtCls: saleOne ? "sale" : "",
        amountHtml: this._amt(d.realised, dec, "−"),
        spoken: this._t("spokenMinus", { label: text, amount: this._spoken(d.realised) })
          + (qual ? `. ${qual}` : "") });
    };
    let html = `<ul class="ledger">`;
    m.parcels.forEach((p, i) => {
      const headParts = [];
      if (multi || p.seller) headParts.push(p.seller
        ? this._t("parcelSeller", { i: bzDig(i + 1, this._sys()),
            n: bzDig(m.parcels.length, this._sys()), seller: p.seller })
        : this._t("parcel", { i: bzDig(i + 1, this._sys()),
            n: bzDig(m.parcels.length, this._sys()) }));
      if (p.itemCount !== null && p.itemCount > 0)
        headParts.push(this._t(p.itemCount === 1 ? "itemsCountOne" : "itemsCount",
          { count: bzCount(p.itemCount, this._sys()) }));
      if (p.unavailable > 0)
        headParts.push(this._t(p.unavailable === 1 ? "unavailableItemOne" : "unavailableItems",
          { count: bzCount(p.unavailable, this._sys()) }));
      html += `<li class="parcel">`;
      if (headParts.length)
        html += `<p class="parcel-head">${icon("box", 16)}<span>${esc(headParts.join(" · "))}</span></p>`;
      html += `<ul class="parcel-rows">`;
      const itemsQual = !headParts.length && p.itemCount > 0
        ? this._t(p.itemCount === 1 ? "itemsCountOne" : "itemsCount",
            { count: bzCount(p.itemCount, this._sys()) }) : "";
      html += this._row({ labelHtml: esc(this._t("itemsSubtotal")), qual: itemsQual,
        amountHtml: this._amt(p.subtotal, dec),
        spoken: this._t("spokenRow", { label: this._t("itemsSubtotal"),
          amount: this._spoken(p.subtotal) }) });
      const d = p.delivery;
      const dLabel = this._t(d.pickup ? "pickup" : "delivery");
      let dQual = d.qual || "";
      if (d.prev && (d.state === "exact" || d.state === "free")) {
        const prevFree = d.prev.state === "free" && str(d.prev.freeReason);
        const prevAmt = d.prev.state === "exact" && isMoney(d.prev.amountPoisha)
          && d.prev.amountPoisha > 0 ? d.prev.amountPoisha : null;
        let was = "";
        if (prevFree && d.state === "exact")
          was = this._t("wasFreeNowAmount", { amount: `৳${this._fmt(d.amount, dec)}` });
        else if (prevAmt !== null && d.state === "free")
          was = this._t("wasAmountNowFree", { amount: `৳${this._fmt(prevAmt, dec)}` });
        else if (prevAmt !== null && d.state === "exact" && prevAmt !== d.amount)
          was = this._t("wasAmountNowAmount", { was: `৳${this._fmt(prevAmt, dec)}`,
            now: `৳${this._fmt(d.amount, dec)}` });
        if (was) dQual = [was, dQual].filter(Boolean).join(" · ");
      }
      if (d.state === "exact")
        html += this._row({ iconKey: "truck", labelHtml: esc(dLabel), qual: dQual,
          amountHtml: this._amt(d.amount, dec),
          spoken: this._t("spokenRow", { label: dLabel, amount: this._spoken(d.amount) })
            + (dQual ? `. ${dQual}` : "") });
      else if (d.state === "free") {
        const qual = [d.reason, dQual].filter(Boolean).join(" · ");
        html += this._row({ iconKey: "truck", labelHtml: esc(dLabel), qual,
          amountHtml: this._freeAmt(),
          spoken: this._t("spokenFree", { label: dLabel, reason: qual }) });
      } else if (d.state === "range") {
        const qual = [this._t("rangeQualifier"), dQual].filter(Boolean).join(" · ");
        html += this._row({ iconKey: "truck", labelHtml: esc(dLabel), qual,
          amountHtml: `${this._amt(d.min, dec)} – ${this._amt(d.max, dec)}`,
          spoken: this._t("spokenRange", { label: dLabel,
            low: this._spoken(d.min), high: this._spoken(d.max) }) });
      } else {
        const words = this._t(d.reason);
        html += this._row({ iconKey: "truck", labelHtml: esc(dLabel), qual: dQual,
          amountHtml: this._pendingAmt(words),
          spoken: this._t("spokenPending", { label: dLabel, reason: words }) });
      }
      for (const disc of m.discounts) if (disc.scope === i) html += discountRow(disc);
      html += `</ul></li>`;
    });
    for (const disc of m.discounts) if (disc.scope === null) html += discountRow(disc);
    for (const f of m.fees) {
      if (f.state === "exact")
        html += this._row({ labelHtml: esc(f.label),
          qual: f.selectedByYou ? this._t("feeSelectedByYou") : "",
          amountHtml: this._amt(f.amount, dec),
          spoken: this._t("spokenRow", { label: f.label, amount: this._spoken(f.amount) }) });
      else if (f.state === "free")
        html += this._row({ labelHtml: esc(f.label),
          qual: f.selectedByYou ? `${f.reason} · ${this._t("feeSelectedByYou")}` : f.reason,
          amountHtml: this._freeAmt(),
          spoken: this._t("spokenFree", { label: f.label, reason: f.reason }) });
      else {
        const words = this._t(f.reason);
        html += this._row({ labelHtml: esc(f.label),
          amountHtml: this._pendingAmt(words),
          spoken: this._t("spokenPending", { label: f.label, reason: words }) });
      }
    }
    if (m.tax.state === "added")
      html += this._row({ labelHtml: esc(this._t("taxLabel")), qual: m.tax.basis || "",
        amountHtml: this._amt(m.tax.amount, dec),
        spoken: this._t("spokenRow", { label: this._t("taxLabel"),
          amount: this._spoken(m.tax.amount) }) });
    else if (m.tax.state === "pending")
      html += this._row({ labelHtml: esc(this._t("taxLabel")),
        amountHtml: this._pendingAmt(this._t("taxPending")),
        spoken: this._t("spokenPending", { label: this._t("taxLabel"),
          reason: this._t("taxPending") }) });
    html += `</ul>`;
    return html;
  }
  _pendingNames(m) {
    const kinds = [];
    for (const p of m.pending) if (!kinds.includes(p.kind)) kinds.push(p.kind);
    return { kinds,
      names: m.pending.map((p) => p.name),
      shorts: m.pending.map((p) => p.short) };
  }
  _totalLabel(m) {
    const { kinds, names } = this._pendingNames(m);
    if (!kinds.length)
      return m.variant === "confirmation" && m.kind === "prepaid"
        ? this._t("totalPaid") : this._t("total");
    if (kinds.length >= 3) return this._t("knownTotal");
    const labelNames = kinds.map((k) => k === "fee" ? this._t("pendingFees")
      : m.pending.find((p) => p.kind === k).name);
    return this._t("totalBefore", { pending: this._join(labelNames.map((n) => n === "VAT" ? n : n.charAt(0).toLowerCase() + n.slice(1))) });
  }
  _hero(m) {
    if (m.variant === "confirmation") return "";
    if (m.kind !== "cod" && m.kind !== "partial-advance") return "";
    if (m.splitError)
      return `<div class="split-error">${icon("info-circle", 18)}<p class="state-msg">${esc(this._t("splitError"))}</p></div>`;
    const dec = m.dec, pending = m.pending.length > 0;
    const shorts = this._join(this._pendingNames(m).shorts);
    const dueLabel = pending
      ? this._t("payOnDeliveryBefore", { pending: shorts }) : this._t("payOnDelivery");
    const spokenDue = pending
      ? this._t("spokenDuePending", { amount: this._spoken(m.due), pending: shorts })
      : this._t("spokenDue", { amount: this._spoken(m.due) });
    const spokenNow = m.payNow > 0
      ? this._t("spokenPayNow", { amount: this._spoken(m.payNow) })
      : this._t("spokenPayNowNothing");
    const terms = m.payNow > 0
      ? `${this.g("advance-reason")} · ${this.g("advance-refund-terms")}` : "";
    const inspection = str(this.g("inspection-terms")) || "";
    const perParcel = m.parcels.length > 1 && m.parcels.every((p) => p.due !== null)
      ? m.parcels.map((p, i) => this._t("parcelDue",
          { i: bzDig(i + 1, this._sys()), amount: `৳${this._fmt(p.due, dec)}` }))
      : [];
    const vh = [spokenDue, spokenNow, terms, inspection, ...perParcel]
      .filter(Boolean).join(". ");
    return `<div class="hero"><span class="vh">${esc(vh)}</span><div aria-hidden="true">
<p class="due-label">${icon("pay-cod", 20)}<span>${esc(dueLabel)}</span></p>
<p class="due-fig">${this._amt(m.due, dec)}${pending ? ` <span style="font-size:.9375rem;font-weight:400">+ ${esc(shorts)}</span>` : ""}</p>
<p class="qual">${esc(this._t("handToRider"))}</p>
${perParcel.map((s) => `<p class="sub">${esc(s)}</p>`).join("")}
<div class="paynow"><span class="lab">${icon("cash-note", 16)}<span>${esc(this._t("payNow"))}</span></span>
<span>${m.payNow > 0 ? this._amt(m.payNow, dec) : esc(this._t("nothing"))}</span></div>
${terms ? `<p class="terms">${esc(terms)}</p>` : ""}
${inspection ? `<p class="terms">${esc(inspection)}</p>` : ""}
</div></div>`;
  }
  _change(m) {
    if (m.prev === null || m.prev === m.total) return "";
    const dec = m.dec, up = m.total > m.prev;
    const delta = Math.abs(m.total - m.prev);
    const reason = this._t(CHANGE_REASONS[this.g("change-reason")] || "reasonGeneric");
    const spoken = this._t(up ? "spokenChangedUp" : "spokenChangedDown",
      { was: this._spoken(m.prev), now: this._spoken(m.total), reason });
    const ack = this.has("change-requires-acknowledgement")
      && !this.has("change-acknowledged");
    return `<div class="change${up ? " up" : ""}"><span class="vh">${esc(spoken)}</span>
<p class="ch-head" aria-hidden="true">${icon(up ? "warning-triangle" : "info-circle", 18)}<span>${esc(this._t("changed"))}</span></p>
<p aria-hidden="true">${esc(this._t("wasLabel"))} <span class="was">${this._amt(m.prev, dec)}</span> <span aria-hidden="true">·</span> ${esc(this._t("nowLabel"))} <span class="now">${this._amt(m.total, dec)}</span> (${this._amt(delta, dec, up ? "+" : "−")})</p>
<p aria-hidden="true">${esc(reason)}</p>
${ack ? `<button type="button" class="ack" id="ack">${esc(this._t("acknowledge"))}</button>` : ""}
</div>`;
  }
  _foot(m) {
    const dec = m.dec, label = this._totalLabel(m);
    const { names } = this._pendingNames(m);
    const pending = m.pending.length > 0;
    const spokenTotal = pending
      ? this._t("spokenTotalPending", { label, amount: this._spoken(m.total),
          pending: this._join(names) })
      : this._t("spokenTotal", { label, amount: this._spoken(m.total) });
    let html = `<div class="foot"><ul class="ledger">${this._row({
      iconKey: m.variant === "confirmation" ? "receipt" : null,
      labelHtml: esc(label), amountHtml: this._amt(m.total, dec),
      spoken: spokenTotal, cls: "total-row" })}</ul>`;
    if (pending) {
      const hasDiscount = m.pending.some((p) => p.kind === "discount");
      html += `<p class="qualifier" aria-hidden="true">${esc(this._t(
        hasDiscount ? "pendingQualifierCalc" : "pendingQualifier",
        { pending: this._join(names) }))}</p>`;
    }
    if (m.tax.state === "included")
      html += `<p class="tax-caption">${esc(m.tax.amount
        ? this._t("taxIncludedAmount", { amount: `৳${this._fmt(m.tax.amount, dec)}` })
        : this._t("taxIncluded"))}</p>`;
    const splitKnown = (m.kind === "cod" || m.kind === "partial-advance")
      && !m.splitError && m.payNow !== null && m.due !== null;
    if (m.variant === "confirmation") {
      if (m.payNow > 0) {
        const method = str(this.g("paid-method-label"));
        html += `<p class="outcome">${icon("check-disc", 16)}<span>${esc(method
          ? this._t("paidBy", { amount: `৳${this._fmt(m.payNow, dec)}`, method })
          : this._t("paid", { amount: `৳${this._fmt(m.payNow, dec)}` }))}</span></p>`;
      }
      if (m.due > 0)
        html += `<p class="outcome">${icon("pay-cod", 16)}<span>${esc(this._t("dueLine",
          { amount: `৳${this._fmt(m.due, dec)}` }))}</span></p>`;
      if (m.refund !== null) {
        const tl = str(this.g("refund-timeline-label"));
        html += `<p class="outcome">${icon("info-circle", 16)}<span>${esc(tl
          ? this._t("refundPendingTimeline", { timeline: tl })
          : this._t("refundPending"))} · ${this._amt(m.refund, dec)}</span></p>`;
      }
    } else if (splitKnown) {
      html += `<p class="recap" aria-hidden="true">${esc(m.payNow > 0
        ? this._t("recap", { now: `৳${this._fmt(m.payNow, dec)}`,
            due: `৳${this._fmt(m.due, dec)}` })
        : this._t("recapNothing", { due: `৳${this._fmt(m.due, dec)}` }))}</p>`;
    } else if (m.kind === "prepaid" && m.payNow !== null && m.payNow > 0) {
      const method = str(this.g("paid-method-label"));
      html += `<p class="outcome">${icon("check-disc", 16)}<span>${esc(method
        ? this._t("paidBy", { amount: `৳${this._fmt(m.payNow, dec)}`, method })
        : this._t("paid", { amount: `৳${this._fmt(m.payNow, dec)}` }))}</span></p>`;
    }
    if (m.savings !== null) {
      const basis = str(this.g("savings-basis-label"));
      html += `<p class="savings-line"><span class="vh">${esc(this._t("spokenSavings",
        { amount: this._spoken(m.savings) }))}${basis ? `. ${esc(basis)}` : ""}</span><span aria-hidden="true">${esc(this._t("savings",
        { amount: `৳${this._fmt(m.savings, dec)}` }))}${basis ? ` <span aria-hidden="true">·</span> ${esc(basis)}` : ""}</span></p>`;
    }
    if (m.cashback !== null) {
      const label = str(this.g("cashback-label")) || this._t("cashback");
      const credit = str(this.g("cashback-credit-label"));
      const qual = credit ? this._t("cashbackCredit", { credit })
        : this._t("cashbackNotDeducted");
      html += `<ul class="ledger cashback-row">${this._row({ iconKey: "coins",
        labelHtml: esc(label), qual, amountHtml: this._amt(m.cashback, dec),
        spoken: this._t("spokenCashback", { label, amount: this._spoken(m.cashback) })
          + (credit ? `. ${credit}` : "") })}</ul>`;
    }
    return html + `</div>`;
  }
  _set(el, html) {
    if (el._h === html) return;
    const active = this.shadowRoot.activeElement;
    const focusId = active && el.contains(active) ? active.id : null;
    el._h = html; el.innerHTML = html;
    if (focusId) el.querySelector(`#${focusId}`)?.focus();
  }
  _headingText(variant) {
    return str(this.g("heading-label")) || this._t(variant === "cart" ? "headingCart"
      : variant === "confirmation" ? "headingConfirmation" : "heading");
  }
  _collapsedSummary(m) {
    const dec = m.dec;
    if ((m.kind === "cod" || m.kind === "partial-advance") && !m.splitError
        && m.due !== null) {
      const shorts = this._join(this._pendingNames(m).shorts);
      const recap = m.payNow > 0
        ? this._t("spokenRecap", { now: this._spoken(m.payNow), due: this._spoken(m.due) })
        : this._t("spokenRecapNothing", { due: this._spoken(m.due) });
      return `<p class="collapsed-line"><span aria-hidden="true"><span class="big">${this._amt(m.due, dec)}</span>${
        m.pending.length ? ` + ${esc(shorts)}` : ""} · ${esc(this._t("payOnDelivery"))}</span>
<span class="vh">${esc(recap)}${m.pending.length ? `. ${esc(this._join(this._pendingNames(m).names))} to be added` : ""}</span></p>`;
    }
    const label = this._totalLabel(m);
    return `<p class="collapsed-line"><span aria-hidden="true">${esc(label)} <span class="big">${this._amt(m.total, dec)}</span>${
      m.pending.length ? ` <span aria-hidden="true">·</span> ${esc(this._t("pendingQualifier",
        { pending: this._join(this._pendingNames(m).names) }))}` : ""}</span>
<span class="vh">${esc(this._t("spokenTotal", { label, amount: this._spoken(m.total) }))}</span></p>`;
  }
  _toggle() {
    const requested = !this._effectiveOpen;
    const ev = new CustomEvent("bz-price-summary-toggle", { bubbles: true,
      composed: true, cancelable: true, detail: { open: requested } });
    if (!this.dispatchEvent(ev)) return;
    if (!this._openCtl) { this._open = requested; this._render(); }
  }
  _acknowledge() {
    const total = this._moneyAttr("total-poisha");
    const prev = this._moneyAttr("previous-total-poisha");
    this.dispatchEvent(new CustomEvent("bz-price-summary-acknowledge", {
      bubbles: true, composed: true, cancelable: false,
      detail: { changeReason: this.g("change-reason"),
        previousTotalPoisha: prev, totalPoisha: total, currency: "BDT" } }));
  }
  _render() {
    if (!this._built) return;
    const locale = bzLocale(this);
    const hostStrings = this._hostStrings();
    this.$.panel.lang = locale === "bn" && !BN_REVIEWED && !hostStrings ? "en" : locale;
    const loading = this.has("loading");
    this.$.panel.setAttribute("aria-busy", String(loading));
    if (loading && this._hasLedger) {
      this.$.note.hidden = false;
      this.$.note.textContent = this._t("updating");
      return;
    }
    const m = loading ? { state: "loading", variant: this._enum("variant", ["cart", "checkout", "confirmation"], "checkout") } : this._model();
    const heading = this._headingText(m.variant);
    const level = ["2", "3", "4"].includes(this.g("heading-level"))
      ? this.g("heading-level") : "2";
    const ackRequired = m.state === "ready" && m.prev !== null && m.prev !== m.total
      && this.has("change-requires-acknowledgement")
      && !this.has("change-acknowledged");
    const collapsible = this.has("collapsible") && !ackRequired && m.state === "ready";
    const open = ackRequired ? true : this._open;
    this._effectiveOpen = open;
    const collapsed = collapsible && !open;
    const summaryText = collapsed ? this._collapsedSummary(m) : "";
    const headHtml = collapsible
      ? `<h${level} class="head"><button type="button" class="toggle" id="tg"
aria-expanded="${open}" aria-controls="body" aria-label="${esc(this._t("toggleName",
  { heading, summary: this._totalLabel(m) }))}"><span id="hd-text">${esc(heading)}</span>${icon("chevron-down", 18)}</button></h${level}>${summaryText}`
      : `<h${level} class="head" id="hd-text">${esc(heading)}</h${level}>`;
    this._set(this.$.head, headHtml);
    const fallback = locale === "bn" && !BN_REVIEWED && !hostStrings;
    this.$.note.hidden = !fallback;
    this.$.note.textContent = fallback ? this._t("fallbackNote") : "";
    this.$.body.hidden = collapsed;
    if (m.state === "loading") {
      this._set(this.$.hero, ""); this._set(this.$.change, "");
      this._set(this.$.main, `<p class="vh">${esc(this._t("loading"))}</p>
<div aria-hidden="true"><div class="skel short"></div><div class="skel"></div>
<div class="skel amt-bar"></div><div class="skel"></div><div class="skel amt-bar"></div></div>`);
      this._set(this.$.foot, "");
    } else if (m.state !== "ready") {
      this._hasLedger = false;
      const msg = m.state === "empty" ? this._t("empty")
        : m.state === "unavailable" ? this._t("unavailable") : this._t("error");
      this._set(this.$.hero, ""); this._set(this.$.change, "");
      this._set(this.$.main, `<p class="state-msg${m.state === "error" ? " err" : ""}">${
        m.state === "error" ? icon("error-cross", 18) : icon("info-circle", 18)
        }<span>${esc(msg)}</span></p>`);
      this._set(this.$.foot, "");
    } else {
      this._hasLedger = true;
      this._set(this.$.hero, this._hero(m));
      this._set(this.$.change, this._change(m));
      this._set(this.$.main, this._ledger(m));
      this._set(this.$.foot, this._foot(m));
    }
    this._slots(m.state);
    const panel = this.$.panel;
    if (panel.scrollHeight > panel.clientHeight + 1 && !collapsed) {
      panel.tabIndex = 0;
      panel.setAttribute("aria-label", this._t("detailsLabel"));
    } else {
      panel.removeAttribute("tabindex");
      panel.removeAttribute("aria-label");
    }
  }
}
for (let i = 0; i < ATTRS.length; i++) {
  const a = ATTRS[i];
  if (["parcels", "discounts", "fees", "strings", "open"].includes(a)) continue;
  Object.defineProperty(BzPriceSummary.prototype, PROPS[i], {
    get() { return BOOLS.has(a) ? this.hasAttribute(a) : this.getAttribute(a); },
    set(v) {
      if (BOOLS.has(a)) { if (v) this.setAttribute(a, ""); else this.removeAttribute(a); }
      else if (v === null || v === undefined) this.removeAttribute(a);
      else this.setAttribute(a, String(v));
    } });
}
Object.defineProperty(BzPriceSummary.prototype, "open", {
  get() { return this._effectiveOpen ?? this._open; },
  set(v) { if (v) this.setAttribute("open", ""); else this.removeAttribute("open"); } });
for (const name of ["parcels", "discounts", "fees"]) {
  Object.defineProperty(BzPriceSummary.prototype, name, {
    get() { return this._data[name] ?? null; },
    set(v) {
      this._data[name] = v === null || v === undefined ? undefined : v;
      if (this._built) this._render();
    } });
}
if (!customElements.get("bz-price-summary"))
  customElements.define("bz-price-summary", BzPriceSummary);
