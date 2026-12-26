/**
 * bz-delivery-options — delivery method choice for exactly one parcel.
 * Controlled, form-associated, zero imports. Host resolves zone, fees,
 * absolute Asia/Dhaka ETAs and COD; this file invents none of them.
 * No data defaults: absent options/zone render unavailable, absent or
 * invalid fees render pending words (never Free, never 0), disabled
 * options stay visible and focusable with reasons. Money is integer
 * poisha. Bangla table absent (BN_REVIEWED=false): bn locale renders
 * labelled English fallback until a reviewed table is recorded.
 * Variant: loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay (absent/unknown=default). Slots: recovery, help. Events: bz-delivery-change,
 * bz-delivery-pickup-change, bz-delivery-disabled-attempt.
 */
const BN_REVIEWED = false;
/* bz-strings:begin */
const STRINGS = { en: {
heading:"Delivery method",parcelHeading:"{parcel} — delivery method",
fallbackNote:"Bangla translation is in review; showing English.",
zoneKnown:"Delivery to {zone}",zoneUnknown:"Delivery charges depend on your zone. Add your address to see exact charges.",
zonePickupOnly:"Home delivery is not available in {zone}. Pickup is available.",
zoneUnserviceable:"Home delivery is not available in {zone}.",
zoneChanged:"Zone changed: {previous} to {current}. Delivery charges updated.",
addAddress:"Add address",changeAddress:"Change address",
feePendingAddressNeeded:"Calculated after delivery address",
feePendingZoneUnresolved:"Calculated once delivery zone is confirmed",
feePendingMethodUnselected:"Calculated after a delivery method is chosen",
feePendingSellerConfirming:"Seller confirming delivery charge",
feePendingWeightConfirming:"Calculated after parcel weight is confirmed",
feePendingGeneric:"Calculated at checkout",feeByPickupPoint:"By pickup point",
feeRangeQualifier:"Final charge by zone",freeWithReason:"Free — {reason}",freeWord:"Free",
etaSingle:"Arrives {date}",etaRange:"Arrives {from} – {to}",
etaGlossToday:"today",etaGlossTomorrow:"tomorrow",etaGlossInDays:"in {days} days",
etaPendingAddressNeeded:"Arrival date confirmed after address",
etaPendingSellerConfirming:"Arrival date confirmed by seller",
etaPendingZoneUnresolved:"Arrival date confirmed once delivery zone is confirmed",
etaPendingGeneric:"Arrival date confirmed after address",
dispatchOn:"Ships {date}",orderBy:"Order by {datetime}",
cutoffPassed:"Order-by time for this date has passed — arrival date to be reconfirmed",
codAvailable:"Cash on delivery available",
codAdvance:"Cash on delivery with {amount} paid in advance",
codUnavailableZone:"Cash on delivery not available — not offered in {zone}",
codUnavailableMethod:"Cash on delivery not available — not offered with this delivery method",
codUnavailableItem:"Cash on delivery not available — not available for an item in this parcel",
codUnavailableValue:"Cash on delivery not available — order value over the cash-on-delivery limit",
codUnavailableValueLimit:"Cash on delivery not available — order value over the {limit} cash-on-delivery limit",
codUnavailableSeller:"Cash on delivery not available — seller does not accept cash on delivery",
codUnavailableGeneric:"Cash on delivery not available for this order",
codUnknown:"Cash on delivery to be confirmed for your zone",
codFeeExact:"COD fee {amount}",codFeeFree:"no COD fee",codFeePending:"COD fee calculated at payment",
codDue:"Cash on delivery — {amount} due to rider",
disabledZoneUnserviceable:"Not available for delivery to {zone}",
disabledCutoffPassed:"Order-by time has passed for today",
disabledCapacityFull:"Fully booked for the selected date",
disabledItemRestricted:"Not available for an item in this parcel",
disabledWeightLimit:"Parcel is over this method's weight limit",
disabledAddressIncomplete:"Add your full address to use this method",
disabledDisruption:"Paused in your zone — see notice above",
disabledSellerUnavailable:"Seller is not offering this method now",
disabledPickupClosed:"Pickup point is closed on the selected date",
disabledGeneric:"Not available for this order",optionUnavailable:"Delivery option unavailable",
capacityRemaining:"{count} {scope} left",
pickupList:"Pickup points",pickupReady:"Ready to collect {date}",
pickupHoldDays:"Held for {days} days after that",pickupHoldUntil:"Collect by {date}",
pickupIdRequired:"Bring photo ID",pickupOpenNow:"Open now",
distanceM:"{distance} m away",distanceKm:"{distance} km away",
distanceStraightLine:"{distance} away, straight line",
feeWasNow:"Delivery charge was {was}, now {now}",
etaWasNow:"Arrival was {was}, now {now}",
invalidatedNotice:"Your previous delivery method is not available for this address. Choose another method.",
invalidatedNoticeNamed:"Your previous delivery method ({label}) is not available for this address. Choose another method.",
requiredError:"Choose a delivery method for this parcel",
unavailableHeading:"Delivery options unavailable",
unavailableBody:"Delivery options will appear once your address is added.",
errorHeading:"Delivery options could not be loaded",
errorBody:"Check your address and try again.",
noServiceHeading:"We cannot deliver to this address yet",
noServiceBody:"No delivery method is available for {zone}. Change your address or use a pickup point if one is offered.",
allDisabledNote:"No delivery method is available for this parcel right now.",
loadingStatus:"Loading delivery options for your zone",
groupDisabled:"Delivery options are locked",
selectedAnnounce:"{label} selected. {fee}. {eta}.",
refusedAnnounce:"{label} is not available: {reason}",
cardName:"{label}. {fee}. {eta}. {cod}",
cardNameDisabled:"{label}. {fee}. {eta}. {cod} Not available: {reason}.",
pointName:"{label}. {meta}",
takaAmount:"{amount} taka",takaRange:"{min} to {max} taka"
} };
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
truck:'<path d="M3.4 6h10.8v9.8H3.4Z"/><path d="M14.2 9.8h3.2l3.2 3.6v2.4h-6.4"/><circle cx="7.4" cy="18.4" r="1.5" fill="currentColor" stroke="none"/><circle cx="17" cy="18.4" r="1.5" fill="currentColor" stroke="none"/>',
clock:'<circle cx="12" cy="12" r="8.4"/><path d="M12 7.4V12l3.4 2"/>',
calendar:'<rect x="4" y="5.4" width="16" height="15" rx="3"/><path d="M8 3.8v3.6M16 3.8v3.6M4 10.4h16"/><circle cx="12" cy="15.4" r="1.5" fill="currentColor" stroke="none"/>',
store:'<path d="M4.4 8.8L6.2 4.2h11.6l1.8 4.6a2.6 2.6 0 0 1-5.1 0 2.6 2.6 0 0 1-5 0 2.6 2.6 0 0 1-5.1 0Z"/><path d="M6.6 11.2v7a1.8 1.8 0 0 0 1.8 1.8h7.2a1.8 1.8 0 0 0 1.8-1.8v-7"/><path d="M9.8 20v-3.2a2.2 2.2 0 0 1 4.4 0V20"/>',
box:'<path d="M12 3.8l7.6 4.2v8.4L12 20.6l-7.6-4.2V8Z"/><path d="M4.4 8L12 12.2 19.6 8M12 12.2v8.4"/>',
pin:'<path d="M12 21.4c-4.4-4.6-6.8-8-6.8-11.2a6.8 6.8 0 0 1 13.6 0c0 3.2-2.4 6.6-6.8 11.2Z"/><circle cx="12" cy="10.2" r="2.6"/>',
home:'<path d="M4.2 11.2L12 4l7.8 7.2"/><path d="M6.2 9.6V18a2 2 0 0 0 2 2h7.6a2 2 0 0 0 2-2V9.6"/><path d="M9.8 20v-4.8a2.2 2.2 0 0 1 4.4 0V20"/>',
"warning-triangle":'<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
"check-disc":'<circle cx="12" cy="12" r="8.4"/><path d="M8.2 12.4l2.6 2.6 5-5.4"/>',
"pay-cod":'<path d="M6.2 5.6h11.6a2 2 0 0 1 2 2v10.8a2 2 0 0 1-2 2H6.2a2 2 0 0 1-2-2V7.6a2 2 0 0 1 2-2Z"/><path d="M4.2 9.6h15.6M12 5.6v4"/><circle cx="12" cy="15" r="2.6"/>',
"cash-note":'<path d="M4.6 5.8h14.8a1.6 1.6 0 0 1 1.6 1.6v9.2a1.6 1.6 0 0 1-1.6 1.6H4.6A1.6 1.6 0 0 1 3 16.6V7.4a1.6 1.6 0 0 1 1.6-1.6Z"/><circle cx="12" cy="12" r="3"/>',
"info-circle":'<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
generic:'<path d="M7.5 3.9h9a3.6 3.6 0 0 1 3.6 3.6v9a3.6 3.6 0 0 1-3.6 3.6h-9a3.6 3.6 0 0 1-3.6-3.6v-9a3.6 3.6 0 0 1 3.6-3.6Z" stroke-dasharray="3.4 2.6"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>'};
const icon = (k, s) => `<svg class="${k === "truck" ? "fl" : ""}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" data-icon="${k}">${ICONS[k] || ICONS.generic}</svg>`;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ATTRS = ("parcel-id parcel-label name value pickup-point-id zone-state zone-tier zone-label zone-id previous-zone-label previous-label now required error error-detail loading skeleton-count disabled disabled-reason readonly unavailable-detail address-href pickup-list-label heading-level numerals locale lang theme motion options disruption variant").split(" ");
const DESIGN_VARIANTS = ["loud-bazaar", "premium-river", "neo-brutal", "rickshaw-art",
  "swiss-grid", "night-market", "deal-machine", "soft-clay"];
const BOOLS = new Set(["required", "error", "loading", "disabled", "readonly"]);
const KINDS = ["standard", "express", "same-day", "scheduled", "pickup", "seller-delivery", "other"];
const KIND_ICON = { standard: "truck", "seller-delivery": "truck", express: "clock",
  "same-day": "clock", scheduled: "calendar", pickup: "store", other: "box" };
const ICON_ALLOW = ["truck", "clock", "calendar", "store", "box", "pin", "home"];
const TIERS = ["metro", "suburb", "sadar", "upazila", "remote"];
const PENDING_KEY = { "address-needed": "feePendingAddressNeeded",
  "zone-unresolved": "feePendingZoneUnresolved", "method-unselected": "feePendingMethodUnselected",
  "seller-confirming": "feePendingSellerConfirming", "weight-confirming": "feePendingWeightConfirming" };
const DISABLED_KEY = { "zone-unserviceable": "disabledZoneUnserviceable",
  "cutoff-passed": "disabledCutoffPassed", "capacity-full": "disabledCapacityFull",
  "item-restricted": "disabledItemRestricted", "weight-limit": "disabledWeightLimit",
  "address-incomplete": "disabledAddressIncomplete", disruption: "disabledDisruption",
  "seller-unavailable": "disabledSellerUnavailable", "pickup-closed": "disabledPickupClosed" };
const CSS = `:host{display:block;container-type:inline-size;container-name:bz-panel;--_sp-1:var(--bz-space-1,0.125rem);--_sp-2:var(--bz-space-2,0.25rem);--_sp-3:var(--bz-space-3,0.375rem);--_sp-4:var(--bz-space-4,0.5rem);--_sp-5:var(--bz-space-5,0.75rem);--_sp-6:var(--bz-space-6,1rem);--_period-shimmer:var(--bz-period-shimmer,1400ms);--_ease-standard:var(--bz-ease-standard,cubic-bezier(0.4,0,0.2,1));--_dir:1;color-scheme:light dark;color:var(--_text);
--_surface:var(--bz-surface,light-dark(#FFFDF7,#1E1C1A));
--_surface-muted:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));
--_surface-inset:var(--bz-surface-inset,light-dark(#EAE0C9,#0F0E0C));
--_text:var(--bz-text,light-dark(#1D2A23,#F7ECDE));
--_text-muted:var(--bz-text-muted,light-dark(#4C5A50,#CDBFAC));
--_border:var(--bz-border,light-dark(#D9CFB8,#4B463F));
--_border-strong:var(--bz-border-strong,light-dark(#776F5C,#958A7A));
--_primary:var(--bz-primary,light-dark(#09555B,#1DA3C2));
--_primary-soft:var(--bz-primary-soft,light-dark(#DCEEE9,#1E3438));
--_primary-text:var(--bz-primary-text,light-dark(#06444A,#41CBEB));
--_success-text:var(--bz-success-text,light-dark(#2F611F,#8BFD40));
--_warning-text:var(--bz-warning-text,light-dark(#7A4703,#FFBD54));
--_warning-tint:var(--bz-warning-tint,light-dark(#F6E7C8,#3B2E19));
--_danger-text:var(--bz-danger-text,light-dark(#9C1F18,#FF8E80));
--_focus-inner:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));
--_focus-ring:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));
--_radius-md:var(--bz-radius-md,12px);
--_duration-1:var(--bz-duration-1,120ms);
--_scroll-pad-bottom:var(--bz-scroll-pad-bottom,88px);
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;
--_accent:var(--bz-accent,#F0A202);--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;
--_v-marigold:#F6B51E;--_v-pale-gold:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;
--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;
--_v-night:#0D0F1C;--_v-night2:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;
--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-peach:#FFD9B8;--_v-sand:#FFE7CF;
--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;
--_v-clay-mid:#FFE3CF;--_v-mint:#E8F7EE;--_v-rose-soft:#FDE8EC;--_v-mint-soft:#BFE0D6;--_v-marigold-dark:#E08A00;
--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;
--_v-amber-soft:#FFE3B3;--_v-teal-soft:#C7F0EA;--_v-peach-soft:#FFD9C7;--_v-gold-pale:#FFF3CF;--_v-gold-mid:#FFE0A1;
--_v-gold-deep:#F7C65C;font-family:var(--_font)}
:host([theme="dark"]){color-scheme:dark}:host([theme="light"]){color-scheme:light}
*{box-sizing:border-box}[hidden]{display:none!important}svg{flex:none}
h2,h3,h4{margin:0 0 var(--_sp-5);font-size:1rem;line-height:1.35;font-weight:700}
[lang="bn"] h2,[lang="bn"] h3,[lang="bn"] h4{line-height:1.55}
.note{font-size:0.8125rem;line-height:1.45;color:var(--_text-muted);margin:0 0 var(--_sp-5)}
.strip,.banner,.notice,.box{display:flex;gap:calc(var(--_sp-4) + var(--_sp-1));align-items:flex-start;border-radius:var(--_radius-md);
padding:calc(var(--_sp-4) + var(--_sp-1)) var(--_sp-5);margin-block-end:var(--_sp-5);font-size:0.875rem;line-height:1.45}
.strip{background:var(--_primary-soft);font-weight:500}
.strip.unknown{background:var(--_surface-inset)}
.strip.warn{background:var(--_warning-tint)}
.strip .tx,.banner .tx,.notice .tx{flex:1;min-width:0}
.strip svg{color:var(--_primary-text);margin-top:calc(var(--_sp-1)/2)}
.sub{display:block;font-size:0.8125rem;font-weight:400;color:var(--_text-muted)}
.banner{background:var(--_warning-tint);border:1px solid var(--_warning-text)}
.banner svg,.notice svg{color:var(--_warning-text)}
.banner b{display:block;font-size:0.875rem}
.banner span,.notice{font-size:0.8125rem}
.notice{background:var(--_warning-tint);color:var(--_text)}
a.link{color:var(--_primary-text);font-weight:600;display:inline-flex;align-items:center;
min-height:44px;padding-inline:var(--_sp-3)}
.list{display:flex;flex-direction:column;gap:var(--_sp-4)}
.card{background:var(--_surface);border:1.5px solid var(--_border-strong);
border-radius:var(--_radius-md);scroll-margin-block-end:var(--_scroll-pad-bottom)}
.card[data-selected="true"]{border-color:var(--_primary);background:var(--_primary-soft);
box-shadow:inset 0 0 0 1px var(--_primary)}
.card[data-disabled="true"]{background:var(--_surface-muted);border-color:var(--_border)}
.main{display:grid;grid-template-columns:auto auto minmax(0,1fr) auto;column-gap:var(--_sp-5);
align-items:start;padding:calc(var(--_sp-5) + var(--_sp-1)) var(--_sp-6);min-block-size:72px;cursor:pointer;border-radius:var(--_radius-md)}
.card[data-disabled="true"] .main{cursor:not-allowed}
@media(hover:hover) and (pointer:fine){.card:not([data-disabled="true"]):hover{border-color:var(--_text)}}
.vh{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
input.radio{position:absolute;opacity:0;inline-size:22px;block-size:22px;margin:0;cursor:pointer}
.radio-wrap{position:relative;inline-size:22px;block-size:22px;margin-top:calc(var(--_sp-4) + var(--_sp-1)/2)}
.dot{inline-size:22px;block-size:22px;border-radius:50%;border:1.5px solid var(--_border-strong);
background:var(--_surface);display:grid;place-items:center}
.dot::after{content:"";inline-size:10px;block-size:10px;border-radius:50%;
background:var(--_primary);opacity:0;transform:scale(0.95);transition:opacity var(--_duration-1),transform var(--_duration-1)}
.card[data-selected="true"] .dot{border-color:var(--_primary);box-shadow:inset 0 0 0 1px var(--_primary)}
.card[data-selected="true"] .dot::after{opacity:1;transform:scale(1)}
.tile{inline-size:40px;block-size:40px;border-radius:var(--_radius-md);background:var(--_surface-inset);
color:var(--_primary-text);display:grid;place-items:center}
.card[data-selected="true"] .tile{background:var(--_primary-soft)}
.txcol{min-width:0}
.lab{display:block;font-size:0.9375rem;font-weight:600;line-height:1.35;overflow-wrap:anywhere}
.badge{display:inline-block;margin-inline-start:var(--_sp-4);padding:var(--_sp-1) var(--_sp-4);border-radius:999px;
background:var(--_surface-inset);color:var(--_text);font-size:0.75rem;font-weight:600;line-height:1.4}
.desc{display:block;font-size:0.8125rem;line-height:1.45;color:var(--_text-muted)}
.eta{display:block;font-size:0.875rem;font-weight:500;line-height:1.45;margin-top:var(--_sp-2)}
.line{display:flex;gap:var(--_sp-3);align-items:flex-start;font-size:0.8125rem;line-height:1.45;
color:var(--_text-muted);margin-top:var(--_sp-2)}
.cod{font-weight:500;margin-top:var(--_sp-3);color:var(--_text)}
.cod.avail{color:var(--_primary-text)}
.cod.unknown,.cod.unavail{color:var(--_text-muted)}
.reason{color:var(--_text);margin-top:var(--_sp-3)}
.warnline{color:var(--_warning-text)}
.detail{font-size:0.8125rem;line-height:1.5;color:var(--_text);margin-top:var(--_sp-3)}
[lang="bn"] .lab{line-height:1.55}[lang="bn"] .desc,[lang="bn"] .line{line-height:1.6}
.fee{text-align:end;min-inline-size:72px;font-size:1rem;font-weight:600;line-height:1.35;
font-variant-numeric:tabular-nums}
.fee.range{font-size:0.9375rem}
.fee .pend{display:block;font-size:0.8125rem;font-weight:500;color:var(--_text-muted);
max-inline-size:128px;overflow-wrap:anywhere}
.fee .qual,.fee .freason{display:block;font-size:0.8125rem;font-weight:400;color:var(--_text-muted);
max-inline-size:160px;margin-top:var(--_sp-1);overflow-wrap:anywhere}
.fee .free{display:inline-flex;gap:calc(var(--_sp-2) + var(--_sp-1)/2);align-items:center;color:var(--_success-text)}
.am{unicode-bidi:isolate;direction:ltr;white-space:nowrap;font-variant-numeric:tabular-nums}
.tk{font-size:.82em;margin-inline-end:var(--_sp-1)}
.card[data-disabled="true"] .lab,.card[data-disabled="true"] .fee{color:var(--_text-muted)}
.points{padding:0 var(--_sp-6) calc(var(--_sp-5) + var(--_sp-1));display:flex;flex-direction:column;gap:var(--_sp-4)}
.points h4{font-size:0.8125rem;margin:var(--_sp-1) 0 0}
.point{display:grid;grid-template-columns:auto minmax(0,1fr) auto;column-gap:calc(var(--_sp-4) + var(--_sp-1));align-items:start;
min-block-size:48px;padding:calc(var(--_sp-4) + var(--_sp-1)) var(--_sp-5);border:1px solid var(--_border);
border-radius:var(--_radius-md);background:var(--_surface);cursor:pointer}
.point[data-selected="true"]{border-color:var(--_primary);background:var(--_primary-soft);
box-shadow:inset 0 0 0 1px var(--_primary)}
.point[data-disabled="true"]{background:var(--_surface-muted);cursor:not-allowed}
.point .dot{inline-size:20px;block-size:20px}
.point .radio-wrap{inline-size:20px;block-size:20px;margin-top:calc(var(--_sp-1)/2)}
.plab{display:block;font-size:0.875rem;font-weight:600;line-height:1.4}
.pmeta{display:block;font-size:0.8125rem;line-height:1.5;color:var(--_text-muted)}
.pfee{font-size:0.875rem;font-weight:600;text-align:end;font-variant-numeric:tabular-nums}
.box{background:var(--_surface-inset);border:1px solid var(--_border);padding:var(--_sp-6)}
.box svg{color:var(--_text-muted)}
.box b{display:block;font-size:0.9375rem;margin-bottom:var(--_sp-2)}
.box p{margin:0;font-size:0.875rem;line-height:1.5}
.err{color:var(--_danger-text);font-size:0.875rem;font-weight:500;margin-top:var(--_sp-5)}
.groupnote{font-size:0.875rem;line-height:1.5;margin-top:var(--_sp-5)}
.skel{min-block-size:72px;border-radius:var(--_radius-md);background:var(--_surface-inset);
margin-bottom:var(--_sp-4);overflow:hidden;position:relative}
.skel::after{content:"";position:absolute;inset:0;transform:translateX(calc(var(--_dir)*-100%));
background:linear-gradient(90deg,transparent,var(--_surface-muted),transparent);
animation:bzsh var(--_period-shimmer) var(--_ease-standard) infinite}
@keyframes bzsh{to{transform:translateX(calc(var(--_dir)*100%))}}
.card:has(>.main>input:focus-visible),.point:has(>input:focus-visible){
outline:none;box-shadow:0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring)}
a.link:focus-visible{outline:none;box-shadow:0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring);
border-radius:6px}
::slotted(*){display:block;margin-top:var(--_sp-5)}
:host(:dir(rtl)){--_dir:-1}:host(:dir(rtl)) .fl{transform:scaleX(-1)}
@container bz-panel (max-width:359px){.main{padding-inline:var(--_sp-5);column-gap:calc(var(--_sp-4) + var(--_sp-1))}
.tile{inline-size:36px;block-size:36px}.fee{min-inline-size:64px}.points{padding-inline:var(--_sp-5)}}
@container bz-panel (min-width:900px){:host{max-inline-size:640px}}
:host([data-bz-offscreen]) .skel::after{animation-play-state:paused}
@media(prefers-reduced-motion:reduce){:host{--_duration-1:0ms}.skel::after{animation:none}.dot::after{transition:none}}
:host([motion="reduce"]){--_duration-1:0ms}
:host([motion="reduce"]) .skel::after{animation:none}
@media(forced-colors:active){
.card,.point,.strip,.banner,.notice,.box,.tile{background:Canvas;color:CanvasText;border:1.5px solid ButtonText}
.card[data-selected="true"],.point[data-selected="true"]{border:2px solid Highlight;box-shadow:none}
.card[data-disabled="true"],.point[data-disabled="true"]{color:GrayText;border-color:GrayText}
.reason,.eta,.lab,.fee,.cod,.detail,.box p{color:CanvasText}
.dot{border-color:FieldText;background:Canvas}
.card[data-selected="true"] .dot{border-color:Highlight}
.card[data-selected="true"] .dot::after{background:Highlight}
.desc,.line,.sub,.pmeta,.fee .pend,.fee .qual,.fee .freason{color:CanvasText}
.banner{border-width:2px}
.card:has(>.main>input:focus-visible),.point:has(>input:focus-visible),a.link:focus-visible{
outline:3px solid Highlight;outline-offset:2px;box-shadow:none}
.skel{background:Canvas;border:1px solid CanvasText}.skel::after{display:none}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
/* Design variants: #root[data-variant] marker; default design
   above is unchanged. Variant rules restyle the panel, zone
   strip, option cards, selected state, fees, badges and pickup
   points; slotted content keeps its own design. */
#root.dv{position:relative;padding:var(--_sp-6);border-radius:20px;
box-shadow:0 20px 44px color-mix(in srgb,var(--_v-ink) 42%,transparent)}
.dv h2,.dv h3,.dv h4{font-size:1.25rem;font-weight:800;letter-spacing:-.02em}
.dv .list{gap:var(--_sp-5)}
.dv .card{transition:transform var(--_duration-1) var(--_ease-standard)}
.dv .tile{inline-size:48px;block-size:48px;transition:transform var(--_duration-1) var(--_ease-standard)}
.dv .lab{font-size:1rem;font-weight:800}
.dv .eta{font-weight:700}
.dv .fee{font-size:1.125rem;font-weight:900}
.dv .badge{text-transform:uppercase;letter-spacing:.06em;font-size:.6875rem;font-weight:900}
@media(hover:hover) and (pointer:fine){.dv .card:not([data-disabled="true"]):hover{}
.dv .card:not([data-disabled="true"]):hover .tile{}}
.dv .card:has(>.main>input:focus-visible),.dv .point:has(>input:focus-visible),
.dv a.link:focus-visible{outline:none;box-shadow:0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring)}
.dv-premium-river .desc,.dv-premium-river .line,.dv-premium-river .note,.dv-premium-river .sub,
.dv-premium-river .pmeta,.dv-premium-river .fee .pend,.dv-premium-river .fee .qual,
.dv-premium-river .fee .freason,.dv-night-market .desc,.dv-night-market .line,
.dv-night-market .note,.dv-night-market .sub,.dv-night-market .pmeta,
.dv-night-market .fee .pend,.dv-night-market .fee .qual,.dv-night-market .fee .freason{
color:color-mix(in srgb,var(--_v-cream) 76%,var(--_v-night))}
.dv-premium-river .reason,.dv-night-market .reason,.dv-premium-river .cod,
.dv-night-market .cod{color:var(--_v-cream)}
.dv-premium-river .warnline,.dv-night-market .warnline{color:var(--_v-amber-soft)}
.dv-premium-river .err,.dv-night-market .err{color:var(--_v-pink-soft)}
.dv-premium-river .card[data-disabled="true"] .lab,.dv-premium-river .card[data-disabled="true"] .fee,
.dv-night-market .card[data-disabled="true"] .lab,.dv-night-market .card[data-disabled="true"] .fee{
color:color-mix(in srgb,var(--_v-cream) 58%,var(--_v-night))}
.dv-loud-bazaar{background:var(--_v-cream);color:var(--_text);
border:2px solid color-mix(in srgb,var(--_primary) 24%,transparent);
border-start-start-radius:36px;border-start-end-radius:36px}
.dv-loud-bazaar h2,.dv-loud-bazaar h3,.dv-loud-bazaar h4{color:var(--_danger-text)}
.dv-loud-bazaar .strip{background:linear-gradient(120deg,var(--_primary),
color-mix(in srgb,var(--_primary) 68%,var(--_v-night)));
color:var(--_v-cream);border-radius:18px}
.dv-loud-bazaar .strip svg{color:var(--_v-gold)}
.dv-loud-bazaar .strip .sub{color:color-mix(in srgb,var(--_v-cream) 84%,var(--_primary))}
.dv-loud-bazaar .banner{background:var(--_v-amber-soft);border:2px dashed var(--_danger-text);border-radius:18px}
.dv-loud-bazaar .notice{background:var(--_v-rose-soft);border-radius:18px}
.dv-loud-bazaar .box{background:var(--_v-mint);border:2px solid var(--_v-mint-soft);border-radius:20px}
.dv-loud-bazaar .card{background:var(--_v-paper);border:2px solid var(--_v-mint-soft);border-radius:20px}
.dv-loud-bazaar .tile{block-size:56px;border-radius:24px 24px 10px 10px;
background:linear-gradient(180deg,var(--_primary-soft),var(--_v-mint-soft));color:var(--_primary-text)}
.dv-loud-bazaar .badge{background:var(--_v-marigold);color:var(--_v-ink)}
.dv-loud-bazaar .eta{color:var(--_primary-text)}
.dv-loud-bazaar .card[data-selected="true"]{background:linear-gradient(160deg,var(--_v-gold-pale),var(--_v-pale-gold));
border-color:var(--_danger-text);box-shadow:0 14px 28px color-mix(in srgb,var(--_v-marigold) 42%,transparent)}
.dv-loud-bazaar .card[data-selected="true"] .tile{background:linear-gradient(180deg,var(--_accent),var(--_v-marigold-dark));
color:var(--_v-cream)}
.dv-loud-bazaar .card[data-selected="true"] .dot{border-color:var(--_danger-text);box-shadow:none}
.dv-loud-bazaar .card[data-selected="true"] .dot::after{background:var(--_danger-text)}
.dv-loud-bazaar .fee{color:var(--_danger-text)}
.dv-loud-bazaar .point{border:2px solid var(--_v-mint-soft);border-radius:16px;background:var(--_v-paper)}
.dv-loud-bazaar .point[data-selected="true"]{border-color:var(--_danger-text);background:var(--_v-pale-gold);box-shadow:none}
.dv-loud-bazaar a.link{color:var(--_danger-text)}
.dv-premium-river{background:color-mix(in srgb,var(--_primary) 72%,var(--_v-night));
color:var(--_v-cream);border-radius:8px}
.dv-premium-river h2,.dv-premium-river h3,.dv-premium-river h4{
font-family:serif;font-weight:400;font-size:1.5rem;letter-spacing:0}
.dv-premium-river .strip,.dv-premium-river .banner,.dv-premium-river .notice,.dv-premium-river .box{
background:color-mix(in srgb,var(--_v-cream) 6%,transparent);
border:1px solid color-mix(in srgb,var(--_accent) 38%,transparent);border-radius:8px;color:var(--_v-cream)}
.dv-premium-river .strip svg,.dv-premium-river .banner svg,.dv-premium-river .notice svg,
.dv-premium-river .box svg{color:var(--_accent)}
.dv-premium-river .card{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);
border:1px solid color-mix(in srgb,var(--_accent) 30%,transparent);border-radius:8px;color:var(--_v-cream)}
.dv-premium-river .tile{border-radius:50%;background:transparent;
border:1px solid color-mix(in srgb,var(--_accent) 52%,transparent);color:var(--_accent)}
.dv-premium-river .badge{background:transparent;border:1px solid var(--_accent);color:var(--_accent)}
.dv-premium-river .eta{color:var(--_v-cream)}
.dv-premium-river .cod.avail{color:var(--_accent)}
.dv-premium-river .card[data-selected="true"]{background:color-mix(in srgb,var(--_accent) 15%,transparent);
border-color:var(--_accent);box-shadow:0 16px 32px color-mix(in srgb,var(--_v-marigold) 30%,transparent)}
.dv-premium-river .card[data-selected="true"] .tile{background:var(--_accent);
color:color-mix(in srgb,var(--_primary) 72%,var(--_v-night))}
.dv-premium-river .dot{background:transparent;border-color:color-mix(in srgb,var(--_accent) 60%,transparent)}
.dv-premium-river .card[data-selected="true"] .dot{border-color:var(--_accent);box-shadow:none}
.dv-premium-river .card[data-selected="true"] .dot::after{background:var(--_accent)}
.dv-premium-river .fee{font-family:serif;font-weight:400;font-size:1.375rem;color:var(--_accent)}
.dv-premium-river .fee .free{color:var(--_v-green-soft)}
.dv-premium-river .card[data-disabled="true"]{background:transparent;opacity:.68}
.dv-premium-river .point{background:transparent;border:1px solid color-mix(in srgb,var(--_accent) 30%,transparent);
border-radius:8px;color:var(--_v-cream)}
.dv-premium-river .point[data-selected="true"]{border-color:var(--_accent);
background:color-mix(in srgb,var(--_accent) 14%,transparent);box-shadow:none}
.dv-premium-river .skel{background:color-mix(in srgb,var(--_v-cream) 10%,transparent)}
.dv-premium-river a.link{color:var(--_accent);letter-spacing:.1em;text-transform:uppercase;font-size:.75rem}
.dv-neo-brutal{background:var(--_v-paper);color:var(--_v-ink);
border:3px solid var(--_v-ink);border-radius:0;box-shadow:10px 10px 0 var(--_v-ink)}
.dv-neo-brutal h2,.dv-neo-brutal h3,.dv-neo-brutal h4{text-transform:uppercase;font-weight:900;
background:var(--_v-yellow);border:3px solid var(--_v-ink);box-shadow:5px 5px 0 var(--_v-ink);
padding:var(--_sp-3) var(--_sp-4)}
.dv-neo-brutal .strip{background:var(--_v-yellow);border:3px solid var(--_v-ink);border-radius:0;
box-shadow:5px 5px 0 var(--_v-ink);color:var(--_v-ink)}
.dv-neo-brutal .strip svg{color:var(--_v-ink)}
.dv-neo-brutal .banner{background:var(--_v-pink-soft);border:3px solid var(--_v-ink);border-radius:0}
.dv-neo-brutal .notice{background:var(--_v-blue-soft);border:3px solid var(--_v-ink);border-radius:0;color:var(--_v-ink)}
.dv-neo-brutal .box{background:var(--_v-grey);border:3px solid var(--_v-ink);border-radius:0}
.dv-neo-brutal .card{background:var(--_v-paper);border:3px solid var(--_v-ink);border-radius:0;
box-shadow:6px 6px 0 var(--_v-ink)}
.dv-neo-brutal .tile{border:3px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-ink);
background:var(--_v-yellow);color:var(--_v-ink)}
.dv-neo-brutal .card:nth-child(2) .tile{background:var(--_v-blue-soft)}
.dv-neo-brutal .card:nth-child(3) .tile{background:var(--_v-green-soft)}
.dv-neo-brutal .card:nth-child(4) .tile{background:var(--_v-pink-soft)}
.dv-neo-brutal .card:nth-child(5) .tile{background:var(--_v-lilac-soft)}
.dv-neo-brutal .card:nth-child(6) .tile{background:var(--_v-amber-soft)}
.dv-neo-brutal .card:nth-child(7) .tile{background:var(--_v-teal-soft)}
.dv-neo-brutal .card:nth-child(8) .tile{background:var(--_v-peach-soft)}
.dv-neo-brutal .lab{text-transform:uppercase}
.dv-neo-brutal .badge{background:var(--_v-pink);color:var(--_v-cream);border:2px solid var(--_v-ink);
border-radius:0;transform:rotate(-2deg)}
.dv-neo-brutal .dot{border:3px solid var(--_v-ink);border-radius:0;background:var(--_v-paper)}
.dv-neo-brutal .dot::after{border-radius:0;background:var(--_v-pink)}
.dv-neo-brutal .card[data-selected="true"]{background:var(--_v-yellow);
box-shadow:8px 8px 0 var(--_v-ink)}
.dv-neo-brutal .card[data-selected="true"] .tile{background:var(--_v-pink);color:var(--_v-cream);
transform:rotate(-4deg) scale(1.06)}
.dv-neo-brutal .card[data-selected="true"] .dot{border-color:var(--_v-ink);box-shadow:none}
.dv-neo-brutal .fee{background:var(--_v-ink);color:var(--_v-yellow);
padding:var(--_sp-2) var(--_sp-3);transform:rotate(2deg)}
.dv-neo-brutal .fee .pend,.dv-neo-brutal .fee .qual,.dv-neo-brutal .fee .freason{color:var(--_v-amber-soft)}
.dv-neo-brutal .fee .free{color:var(--_v-green-soft)}
.dv-neo-brutal .card[data-disabled="true"]{background:var(--_v-grey);box-shadow:none}
.dv-neo-brutal .card[data-disabled="true"] .tile{background:var(--_v-grey);box-shadow:none}
.dv-neo-brutal .point{background:var(--_v-paper);border:3px solid var(--_v-ink);border-radius:0;
box-shadow:4px 4px 0 var(--_v-ink)}
.dv-neo-brutal .point[data-selected="true"]{background:var(--_v-green-soft);box-shadow:4px 4px 0 var(--_v-ink)}
.dv-neo-brutal a.link{color:var(--_v-ink);text-decoration:underline;text-decoration-color:var(--_v-pink);
text-decoration-thickness:3px;text-underline-offset:3px}
.dv-rickshaw-art{background:var(--_v-paper);color:var(--_text);border-radius:20px;
padding-block-start:calc(var(--_sp-6) + var(--_sp-5))}
.dv-rickshaw-art::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;
block-size:14px;border-radius:20px 20px 0 0;
background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,
var(--_v-red) 52px 78px,var(--_primary) 78px 104px)}
.dv-rickshaw-art h2,.dv-rickshaw-art h3,.dv-rickshaw-art h4{color:var(--_v-green-dark)}
.dv-rickshaw-art .strip{background:var(--_v-gold-pale);border:2px dashed var(--_v-green);
border-radius:18px;color:var(--_v-ink)}
.dv-rickshaw-art .strip svg{color:var(--_v-red)}
.dv-rickshaw-art .banner{background:var(--_v-amber-soft);border:2px dashed var(--_v-red);border-radius:18px}
.dv-rickshaw-art .notice{background:var(--_v-mint);border:2px dashed var(--_v-green);border-radius:18px}
.dv-rickshaw-art .box{background:var(--_v-gold-pale);border:2px dashed var(--_v-gold-deep);border-radius:18px}
.dv-rickshaw-art .card{background:radial-gradient(circle at 50% 0,var(--_v-gold-pale),transparent 72%),var(--_v-paper);
border:3px dashed color-mix(in srgb,var(--_v-green) 48%,transparent);border-radius:20px}
.dv-rickshaw-art .tile{border-radius:50%;border:3px dashed color-mix(in srgb,var(--_v-green) 52%,transparent);
background:radial-gradient(circle at 50% 38%,var(--_v-gold-pale),var(--_v-gold-mid));color:var(--_v-green)}
.dv-rickshaw-art .badge{background:var(--_v-green);color:var(--_v-cream)}
.dv-rickshaw-art .eta{color:var(--_v-green-dark)}
.dv-rickshaw-art .card[data-selected="true"]{background:var(--_v-rose-soft);border:3px solid var(--_v-red);
box-shadow:0 14px 28px color-mix(in srgb,var(--_v-red) 30%,transparent)}
.dv-rickshaw-art .card[data-selected="true"] .tile{background:var(--_v-red);color:var(--_v-cream);
border-color:var(--_v-cream)}
.dv-rickshaw-art .card[data-selected="true"] .lab{color:var(--_v-red)}
.dv-rickshaw-art .dot{border-color:var(--_v-green)}
.dv-rickshaw-art .card[data-selected="true"] .dot{border-color:var(--_v-red);box-shadow:none}
.dv-rickshaw-art .card[data-selected="true"] .dot::after{background:var(--_v-red)}
.dv-rickshaw-art .fee{color:var(--_v-red)}
.dv-rickshaw-art .point{background:var(--_v-paper);
border:2px dashed color-mix(in srgb,var(--_v-green) 48%,transparent);border-radius:16px}
.dv-rickshaw-art .point[data-selected="true"]{background:var(--_v-rose-soft);
border:2px solid var(--_v-red);box-shadow:none}
.dv-rickshaw-art a.link{color:var(--_v-red)}
.dv-swiss-grid{background:var(--_v-paper);color:var(--_v-ink);border-radius:0;box-shadow:none;
border-block-start:8px solid var(--_v-ink)}
.dv-swiss-grid h2,.dv-swiss-grid h3,.dv-swiss-grid h4{font-size:1.5rem;letter-spacing:-.04em;
border-block-end:4px solid var(--_v-ink);padding-block-end:var(--_sp-4)}
.dv-swiss-grid .strip{background:var(--_v-grey);border-inline-start:6px solid var(--_v-swiss);
border-radius:0;color:var(--_v-ink)}
.dv-swiss-grid .strip svg{color:var(--_v-swiss)}
.dv-swiss-grid .banner{background:var(--_v-grey);border:2px solid var(--_v-ink);
border-inline-start:6px solid var(--_v-swiss);border-radius:0}
.dv-swiss-grid .notice{background:var(--_v-grey);border-inline-start:6px solid var(--_v-ink);
border-radius:0;color:var(--_v-ink)}
.dv-swiss-grid .box{background:var(--_v-grey);border:0;border-radius:0}
.dv-swiss-grid .list{gap:0}
.dv-swiss-grid .card{background:transparent;border:0;border-inline-start:6px solid transparent;
border-block-end:2px solid color-mix(in srgb,var(--_v-ink) 18%,transparent);border-radius:0}
.dv-swiss-grid .tile{border-radius:0;background:var(--_v-grey);color:var(--_v-ink)}
.dv-swiss-grid .lab{letter-spacing:-.01em}
.dv-swiss-grid .badge{background:var(--_v-swiss);color:var(--_v-cream);border-radius:0}
.dv-swiss-grid .eta{text-transform:uppercase;letter-spacing:.05em;font-size:.8125rem}
.dv-swiss-grid .dot{border-color:var(--_v-ink);background:var(--_v-paper)}
.dv-swiss-grid .card[data-selected="true"]{background:var(--_v-grey);
border-inline-start-color:var(--_v-swiss);box-shadow:none}
.dv-swiss-grid .card[data-selected="true"] .tile{background:var(--_v-swiss);color:var(--_v-cream)}
.dv-swiss-grid .card[data-selected="true"] .dot{border-color:var(--_v-swiss);box-shadow:none}
.dv-swiss-grid .card[data-selected="true"] .dot::after{background:var(--_v-swiss)}
.dv-swiss-grid .fee{color:var(--_v-swiss);font-size:1.25rem}
.dv-swiss-grid .card[data-disabled="true"]{background:transparent;
color:color-mix(in srgb,var(--_v-ink) 56%,transparent)}
.dv-swiss-grid .point{background:transparent;border:0;
border-block-end:2px solid color-mix(in srgb,var(--_v-ink) 18%,transparent);border-radius:0}
.dv-swiss-grid .point[data-selected="true"]{background:var(--_v-grey);box-shadow:inset 6px 0 0 var(--_v-swiss)}
.dv-swiss-grid a.link{color:var(--_v-swiss)}
.dv-night-market{background:linear-gradient(160deg,var(--_v-night2),var(--_v-night) 58%);
color:var(--_v-cream);border-radius:26px;
box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 46%,transparent),
0 24px 52px color-mix(in srgb,var(--_v-ink) 72%,transparent)}
.dv-night-market h2,.dv-night-market h3,.dv-night-market h4{
background:linear-gradient(90deg,var(--_v-blue-soft),var(--_v-lilac),var(--_v-magenta));
-webkit-background-clip:text;background-clip:text;color:transparent}
.dv-night-market .strip,.dv-night-market .box{
background:color-mix(in srgb,var(--_v-cream) 7%,transparent);
border:1px solid color-mix(in srgb,var(--_v-lilac) 42%,transparent);border-radius:18px;color:var(--_v-cream)}
.dv-night-market .strip svg,.dv-night-market .box svg{color:var(--_v-lilac)}
.dv-night-market .banner{background:color-mix(in srgb,var(--_v-magenta) 18%,transparent);
border:1px solid var(--_v-magenta);border-radius:18px;color:var(--_v-cream)}
.dv-night-market .notice{background:color-mix(in srgb,var(--_v-violet) 26%,transparent);
border-radius:18px;color:var(--_v-cream)}
.dv-night-market .banner svg,.dv-night-market .notice svg{color:var(--_v-pink-soft)}
.dv-night-market .card{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);
border:1px solid color-mix(in srgb,var(--_v-cream) 16%,transparent);border-radius:18px;color:var(--_v-cream)}
.dv-night-market .tile{border-radius:16px;
background:color-mix(in srgb,var(--_v-violet) 24%,transparent);
border:1px solid color-mix(in srgb,var(--_v-lilac) 46%,transparent);color:var(--_v-lilac)}
.dv-night-market .badge{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream)}
.dv-night-market .eta{color:var(--_v-blue-soft)}
.dv-night-market .cod.avail{color:var(--_v-green-soft)}
.dv-night-market .card[data-selected="true"]{
background:linear-gradient(145deg,color-mix(in srgb,var(--_v-violet) 40%,var(--_v-night)),
color-mix(in srgb,var(--_v-magenta) 32%,var(--_v-night)));
border-color:var(--_v-magenta);box-shadow:0 16px 36px color-mix(in srgb,var(--_v-magenta) 38%,transparent)}
.dv-night-market .card[data-selected="true"] .tile{
background:linear-gradient(145deg,var(--_v-violet),var(--_v-magenta));
border-color:transparent;color:var(--_v-cream)}
.dv-night-market .dot{background:var(--_v-night);border-color:var(--_v-lilac)}
.dv-night-market .card[data-selected="true"] .dot{border-color:var(--_v-magenta);box-shadow:none}
.dv-night-market .card[data-selected="true"] .dot::after{background:var(--_v-magenta)}
.dv-night-market .fee{color:var(--_v-pink-soft);
text-shadow:0 0 18px color-mix(in srgb,var(--_v-magenta) 72%,transparent)}
.dv-night-market .fee .free{color:var(--_v-green-soft)}
.dv-night-market .card[data-disabled="true"]{background:transparent;opacity:.62}
.dv-night-market .point{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);
border:1px solid color-mix(in srgb,var(--_v-cream) 16%,transparent);border-radius:16px;color:var(--_v-cream)}
.dv-night-market .point[data-selected="true"]{border-color:var(--_v-magenta);
background:color-mix(in srgb,var(--_v-magenta) 20%,transparent);box-shadow:none}
.dv-night-market .skel{background:color-mix(in srgb,var(--_v-cream) 10%,transparent)}
.dv-night-market a.link{color:var(--_v-blue-soft)}
.dv-deal-machine{background:var(--_v-cream2);color:var(--_v-ink);border-radius:12px;
border:2px solid var(--_v-sand)}
.dv-deal-machine h2,.dv-deal-machine h3,.dv-deal-machine h4{text-transform:uppercase;
background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));color:var(--_v-cream);
border-radius:8px;padding:var(--_sp-3) var(--_sp-4);letter-spacing:.02em}
.dv-deal-machine .strip{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));
color:var(--_v-cream);border-radius:12px;font-weight:700}
.dv-deal-machine .strip svg{color:var(--_v-cream)}
.dv-deal-machine .strip .sub{color:color-mix(in srgb,var(--_v-cream) 88%,var(--_v-orange))}
.dv-deal-machine .banner{background:var(--_v-amber-soft);border:2px dashed var(--_v-orange);border-radius:12px}
.dv-deal-machine .notice{background:var(--_v-mint);border-radius:12px;color:var(--_v-ink)}
.dv-deal-machine .box{background:var(--_v-sand);border:0;border-radius:12px}
.dv-deal-machine .list{gap:var(--_sp-3)}
.dv-deal-machine .main{padding:var(--_sp-4) var(--_sp-5);min-block-size:64px}
.dv-deal-machine .card{background:linear-gradient(160deg,var(--_v-cream2),var(--_v-sand));
border:2px solid var(--_v-peach);border-radius:14px}
.dv-deal-machine .tile{border-radius:14px;background:linear-gradient(160deg,var(--_v-paper),var(--_v-peach));
color:var(--_v-orange);transform:rotate(-3deg)}
.dv-deal-machine .badge{background:var(--_v-orange);color:var(--_v-cream);transform:rotate(-2deg)}
.dv-deal-machine .eta{color:var(--_v-ink)}
.dv-deal-machine .cod.avail{color:var(--_v-green-dark)}
.dv-deal-machine .card[data-selected="true"]{background:linear-gradient(160deg,var(--_v-peach),var(--_v-sand));
border-color:var(--_v-orange);outline:3px solid var(--_v-orange);outline-offset:2px;
box-shadow:0 14px 30px color-mix(in srgb,var(--_v-orange) 34%,transparent)}
.dv-deal-machine .card[data-selected="true"] .tile{background:var(--_v-orange);color:var(--_v-cream)}
.dv-deal-machine .dot{border-color:var(--_v-orange);background:var(--_v-paper)}
.dv-deal-machine .card[data-selected="true"] .dot{border-color:var(--_v-orange);box-shadow:none}
.dv-deal-machine .card[data-selected="true"] .dot::after{background:var(--_v-orange)}
.dv-deal-machine .fee{color:var(--_v-orange);font-size:1.25rem}
.dv-deal-machine .fee .free{color:var(--_v-green-dark)}
.dv-deal-machine .card[data-disabled="true"]{background:var(--_v-grey);border-color:var(--_v-grey)}
.dv-deal-machine .point{background:var(--_v-cream2);border:2px solid var(--_v-sand);border-radius:12px}
.dv-deal-machine .point[data-selected="true"]{background:var(--_v-peach);
border-color:var(--_v-orange);box-shadow:none}
.dv-deal-machine a.link{color:var(--_v-orange)}
.dv-soft-clay{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border-radius:32px;
box-shadow:0 24px 48px color-mix(in srgb,var(--_v-clay) 24%,transparent)}
.dv-soft-clay h2,.dv-soft-clay h3,.dv-soft-clay h4{font-size:1.375rem;color:var(--_v-clay-ink)}
.dv-soft-clay .strip{background:var(--_v-clay-pale);border-radius:20px;color:var(--_v-clay-ink)}
.dv-soft-clay .strip svg{color:var(--_v-clay)}
.dv-soft-clay .banner{background:var(--_v-clay-mid);border:0;border-radius:20px}
.dv-soft-clay .notice{background:var(--_v-mint);border-radius:20px;color:var(--_v-clay-ink)}
.dv-soft-clay .box{background:var(--_v-clay-pale);border:0;border-radius:24px}
.dv-soft-clay .card{background:linear-gradient(150deg,var(--_v-paper),var(--_v-clay-pale));
border:1px solid transparent;border-radius:26px;
box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-paper) 72%,transparent),
inset 0 -10px 18px color-mix(in srgb,var(--_v-clay-soft) 28%,transparent)}
.dv-soft-clay .tile{border-radius:22px;background:linear-gradient(150deg,var(--_v-clay-pale),var(--_v-clay-soft));
color:var(--_v-clay);
box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-paper) 62%,transparent),
inset 0 -10px 18px color-mix(in srgb,var(--_v-clay) 18%,transparent)}
.dv-soft-clay .badge{background:var(--_v-clay-soft);color:var(--_v-clay-ink)}
.dv-soft-clay .eta{color:var(--_v-clay)}
.dv-soft-clay .desc,.dv-soft-clay .line,.dv-soft-clay .note,.dv-soft-clay .sub,
.dv-soft-clay .pmeta{color:color-mix(in srgb,var(--_v-clay-ink) 74%,var(--_v-clay-bg))}
.dv-soft-clay .card[data-selected="true"]{
background:linear-gradient(150deg,var(--_v-clay-ink),
color-mix(in srgb,var(--_v-clay-ink) 76%,var(--_v-clay)));
color:var(--_v-clay-bg);box-shadow:0 18px 36px color-mix(in srgb,var(--_v-clay-ink) 36%,transparent)}
.dv-soft-clay .card[data-selected="true"] .lab,.dv-soft-clay .card[data-selected="true"] .eta,
.dv-soft-clay .card[data-selected="true"] .fee{color:var(--_v-clay-bg)}
.dv-soft-clay .card[data-selected="true"] .desc,.dv-soft-clay .card[data-selected="true"] .line,
.dv-soft-clay .card[data-selected="true"] .cod{color:var(--_v-clay-pale)}
.dv-soft-clay .card[data-selected="true"] .cod.avail{color:var(--_v-green-soft)}
.dv-soft-clay .card[data-selected="true"] .fee .pend,
.dv-soft-clay .card[data-selected="true"] .fee .qual,
.dv-soft-clay .card[data-selected="true"] .fee .freason{color:var(--_v-clay-pale)}
.dv-soft-clay .card[data-selected="true"] .tile{background:var(--_v-clay);color:var(--_v-clay-bg)}
.dv-soft-clay .dot{border-color:var(--_v-clay-soft);background:var(--_v-paper)}
.dv-soft-clay .card[data-selected="true"] .dot{border-color:var(--_v-clay-soft);
background:transparent;box-shadow:none}
.dv-soft-clay .card[data-selected="true"] .dot::after{background:var(--_v-clay-soft)}
.dv-soft-clay .fee{color:var(--_v-clay)}
.dv-soft-clay .card[data-disabled="true"]{background:var(--_v-clay-bg);box-shadow:none}
.dv-soft-clay .point{background:var(--_v-paper);border:1px solid transparent;border-radius:22px}
.dv-soft-clay .point[data-selected="true"]{background:var(--_v-clay-pale);
border-color:var(--_v-clay-soft);box-shadow:none}
.dv-soft-clay a.link{color:var(--_v-clay)}
@media(prefers-reduced-motion:reduce){.dv .card,.dv .tile{transition:none}
.dv .card:not([data-disabled="true"]):hover,
.dv .card:not([data-disabled="true"]):hover .tile{}}
:host([motion="reduce"]) .dv .card,:host([motion="reduce"]) .dv .tile{transition:none}
:host([motion="reduce"]) .dv .card:not([data-disabled="true"]):hover,
:host([motion="reduce"]) .dv .card:not([data-disabled="true"]):hover .tile{}
@media(forced-colors:active){#root.dv{background:Canvas;color:CanvasText;box-shadow:none}
#root.dv::before{display:none}
.dv h2,.dv h3,.dv h4,.dv .fee,.dv .lab,.dv .eta{background:none;color:CanvasText;
border-color:CanvasText;box-shadow:none;text-shadow:none}
.dv .card,.dv .point,.dv .strip,.dv .banner,.dv .notice,.dv .box,.dv .tile{
background:Canvas;color:CanvasText;border:1.5px solid ButtonText;box-shadow:none}
.dv .card[data-selected="true"],.dv .point[data-selected="true"]{
border:2px solid Highlight;box-shadow:none}
.dv .badge{background:ButtonFace;color:ButtonText;border:1px solid ButtonText}
.dv .desc,.dv .line,.dv .note,.dv .sub,.dv .pmeta,.dv .cod,.dv .reason,
.dv .fee .pend,.dv .fee .qual,.dv .fee .freason{color:CanvasText}
.dv .card:has(>.main>input:focus-visible),.dv .point:has(>input:focus-visible),
.dv a.link:focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
`;
const camel = (a) => a.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const txt = (v) => typeof v === "string" && v.trim() ? v.trim() : null;
const poisha = (v) => {
  if (typeof v === "number") return Number.isSafeInteger(v) && v >= 0 ? v : null;
  if (typeof v === "string" && /^(0|[1-9][0-9]*)$/.test(v) && Number.isSafeInteger(+v)) return +v;
  return null;
};
const intVal = (v) => Number.isSafeInteger(v) ? v : null;
function parseDate(v) {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  const [y, m, d] = v.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d
    ? { y, m, d, t: dt.getTime() } : null;
}
function parseOffset(v) {
  if (typeof v !== "string" ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})$/.test(v)) return null;
  const t = Date.parse(v);
  return Number.isNaN(t) ? null : t;
}
const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MO = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
class BzDeliveryOptions extends HTMLElement {
  static formAssociated = true;
  static get observedAttributes() { return ATTRS; }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    try { this._internals = this.attachInternals(); } catch { this._internals = null; }
    this._options = undefined; this._disruption = undefined; this._strings = null;
    this._built = false; this._formDisabled = false; this._cards = new Map();
    for (const p of [...ATTRS.map(camel), "strings"])
      if (p !== "lang" && Object.prototype.hasOwnProperty.call(this, p)) {
        const v = this[p]; delete this[p]; this[p] = v;
      }
  }
  connectedCallback() { this._watchOffscreen(); this._build(); this._render(); }
  disconnectedCallback() { this._io?.disconnect(); this._io = null; }
  _watchOffscreen() {
    if (this._io || typeof IntersectionObserver === "undefined") return;
    this._io = new IntersectionObserver(([e]) =>
      this.toggleAttribute("data-bz-offscreen", !e.isIntersecting));
    this._io.observe(this);
  }
  attributeChangedCallback() { if (this._built) this._render(); }
  formDisabledCallback(d) { this._formDisabled = !!d; if (this._built) this._render(); }
  formResetCallback() { if (this._built) this._render(); }
  formStateRestoreCallback() { if (this._built) this._render(); }
  get options() {
    if (this._options !== undefined) return this._options;
    const raw = this.getAttribute("options");
    if (raw === null) return null;
    try { return JSON.parse(raw); } catch { return null; }
  }
  set options(v) { this._options = v ?? null; if (this._built) this._render(); }
  get disruption() {
    if (this._disruption !== undefined) return this._disruption;
    const raw = this.getAttribute("disruption");
    if (raw === null) return null;
    try { return JSON.parse(raw); } catch { return null; }
  }
  set disruption(v) { this._disruption = v ?? null; if (this._built) this._render(); }
  get strings() { return this._strings; }
  set strings(v) { this._strings = isObj(v) ? v : null; if (this._built) this._render(); }
  _build() {
    if (this._built) return;
    this._built = true;
    this.shadowRoot.innerHTML = `<style>${CSS}</style><div id="root">
      <div id="head"></div><p class="note" id="fallback" hidden></p>
      <div id="top"></div><div class="list" id="list" role="radiogroup"></div>
      <div id="bottom"></div>
      <slot name="recovery"></slot><slot name="help"></slot>
      <p class="vh" role="status" aria-live="polite" id="live"></p></div>`;
    this.$ = {};
    for (const el of this.shadowRoot.querySelectorAll("[id]")) this.$[el.id] = el;
    this.$.list.addEventListener("click", (e) => this._click(e));
    this.$.list.addEventListener("keydown", (e) => this._keydown(e));
    this.$.list.addEventListener("keyup", (e) => {
      if ((e.key === " " || e.key === "Enter") &&
          e.target.closest("input[data-value],input[data-point-input]"))
        e.preventDefault();
    });
  }
  _design() { const v = this.getAttribute("variant");
    return DESIGN_VARIANTS.includes(v) ? v : null; }
  _locale() { return bzLocale(this); }
  _t(key, vars = {}) {
    let tpl = STRINGS.en[key] || key;
    const o = this._strings?.[key];
    if (typeof o === "string") {
      const ph = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
      if (ph(o) === ph(tpl)) tpl = o;
    } else if (this._locale() === "bn" && BN_REVIEWED && STRINGS.bn?.[key]) tpl = STRINGS.bn[key];
    return tpl.replace(/\{(\w+)\}/g, (_, x) => vars[x] ?? "");
  }
  _sys(cls) { return bzSys(this, cls, this._locale()); }
  _money(p, col) {
    return `<bdi class="am"><span class="tk" aria-hidden="true">৳</span>${bzMoney(p, this._sys("M"), col)}</bdi>`;
  }
  _moneyWords(p, col) {
    return this._t("takaAmount", { amount: bzMoney(p, this._sys("M"), col) });
  }
  _dateWords(d, withYear) {
    const wd = WD[new Date(d.t).getUTCDay()];
    const day = bzDig(d.d, this._sys("P"));
    const year = bzDig(d.y, this._sys("P"));
    return `${wd} ${day} ${MO[d.m - 1]}${withYear ? " " + year : ""}`;
  }
  _now() { return parseOffset(this.getAttribute("now")); }
  _dhakaDate(t) {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB",
      { timeZone: "Asia/Dhaka", year: "numeric", month: "numeric", day: "numeric" })
      .formatToParts(new Date(t)).map((x) => [x.type, +x.value]));
    return { y: p.year, m: p.month, d: p.day, t: Date.UTC(p.year, p.month - 1, p.day) };
  }
  _yearFor(d) {
    const now = this._now();
    return !(now !== null && this._dhakaDate(now).y === d.y);
  }
  _etaWords(eta) {
    if (!eta || eta.state !== "known") return null;
    const a = eta.earliest, b = eta.latest;
    let words;
    if (!b || b.t === a.t) words = this._t("etaSingle", { date: this._dateWords(a, this._yearFor(a)) });
    else if (a.y === b.y && a.m === b.m)
      words = this._t("etaRange", {
        from: `${WD[new Date(a.t).getUTCDay()]} ${bzDig(a.d, this._sys("P"))}`,
        to: this._dateWords(b, this._yearFor(b)) });
    else words = this._t("etaRange", {
      from: this._dateWords(a, this._yearFor(a) || a.y !== b.y),
      to: this._dateWords(b, this._yearFor(b) || a.y !== b.y) });
    const now = this._now();
    if (now !== null) {
      const diff = Math.round((a.t - this._dhakaDate(now).t) / 86400000);
      if (diff === 0) words += ", " + this._t("etaGlossToday");
      else if (diff === 1) words += ", " + this._t("etaGlossTomorrow");
      else if (diff > 1 && diff <= 14)
        words += ", " + this._t("etaGlossInDays", { days: bzDig(diff, this._sys("P")) });
    }
    return words;
  }
  _fee(src, zoneUnknown) {
    const pend = (reason) => ({ state: "pending",
      reason: PENDING_KEY[reason] ? reason : "generic" });
    if (!isObj(src)) return pend();
    const uniform = src.feeScope === "zone-uniform";
    if (src.feeState === "exact") {
      const a = poisha(src.amountPoisha);
      if (a === null || a === 0) return pend();
      if (zoneUnknown && !uniform) return pend("address-needed");
      return { state: "exact", amount: a };
    }
    if (src.feeState === "free") {
      const r = txt(src.freeReason);
      if (!r) return pend();
      if (zoneUnknown && !uniform) return pend("address-needed");
      return { state: "free", reason: r };
    }
    if (src.feeState === "range") {
      const lo = poisha(src.minPoisha), hi = poisha(src.maxPoisha);
      if (lo === null || hi === null || lo === 0 || hi <= lo) return pend();
      return { state: "range", min: lo, max: hi, qualifier: txt(src.rangeReason) };
    }
    if (src.feeState === "pending") return pend(src.pendingReason);
    return pend();
  }
  _feeWords(fee, col) {
    if (fee.state === "exact") return this._moneyWords(fee.amount, col);
    if (fee.state === "range") return this._t("takaRange", {
      min: bzMoney(fee.min, this._sys("M"), col), max: bzMoney(fee.max, this._sys("M"), col) });
    if (fee.state === "free") return this._t("freeWithReason", { reason: fee.reason });
    if (fee.byPoint) return this._t("feeByPickupPoint");
    return this._t(PENDING_KEY[fee.reason] || "feePendingGeneric");
  }
  _feeHTML(fee, col) {
    if (fee.state === "exact") return this._money(fee.amount, col);
    if (fee.state === "range")
      return `${this._money(fee.min, col)} – ${this._money(fee.max, col)}` +
        `<span class="qual">${esc(fee.qualifier || this._t("feeRangeQualifier"))}</span>`;
    if (fee.state === "free")
      return `<span class="free">${icon("check-disc", 16)}${esc(this._t("freeWord"))}</span>` +
        `<span class="freason">${esc(fee.reason)}</span>`;
    return `<span class="pend">${esc(this._feeWords(fee, col))}</span>`;
  }
  _eta(src) {
    const e = isObj(src?.eta) ? src.eta : null;
    if (e?.state === "known") {
      const a = parseDate(e.earliestDate);
      const b = e.latestDate == null ? null : parseDate(e.latestDate);
      if (a && (e.latestDate == null || (b && b.t >= a.t)))
        return { state: "known", earliest: a, latest: b };
      return { state: "pending", reason: "generic" };
    }
    if (e?.state === "unavailable" && txt(e.unavailableReason))
      return { state: "unavailable", reason: txt(e.unavailableReason) };
    if (e?.state === "pending") {
      const key = { "address-needed": "etaPendingAddressNeeded",
        "seller-confirming": "etaPendingSellerConfirming",
        "zone-unresolved": "etaPendingZoneUnresolved" }[e.pendingReason];
      return { state: "pending", reason: key || "generic" };
    }
    return { state: "pending", reason: "generic" };
  }
  _etaLine(eta) {
    if (eta.state === "known") return this._etaWords(eta);
    if (eta.state === "unavailable") return eta.reason;
    return this._t(eta.reason === "generic" ? "etaPendingGeneric" : eta.reason);
  }
  _cod(src, zoneUnknown, zoneLabel) {
    const c = isObj(src?.cod) ? src.cod : null;
    if (!c) return { state: "unknown" };
    const uniform = c.codScope === "zone-uniform";
    let out = null;
    if (c.state === "not-applicable") out = { state: "not-applicable" };
    else if (c.state === "available")
      out = zoneUnknown && !uniform ? { state: "unknown" } : { state: "available" };
    else if (c.state === "advance-required") {
      const adv = poisha(c.advancePoisha);
      if (adv === null || adv === 0 || !txt(c.advanceReason) || !txt(c.refundTerms))
        out = { state: "unknown" };
      else if (zoneUnknown && !uniform) out = { state: "unknown" };
      else out = { state: "advance-required", advance: adv,
        advanceKind: c.advanceKind, reason: txt(c.advanceReason),
        refund: txt(c.refundTerms) };
    } else if (c.state === "unavailable") {
      const limit = poisha(c.codLimitPoisha);
      const key = { zone: "codUnavailableZone", method: "codUnavailableMethod",
        item: "codUnavailableItem", seller: "codUnavailableSeller",
        value: limit ? "codUnavailableValueLimit" : "codUnavailableValue" }[c.unavailableReason];
      out = { state: "unavailable",
        words: c.unavailableReason === "other" && txt(c.unavailableDetail)
          ? this._t("codUnavailableGeneric") + " — " + txt(c.unavailableDetail)
          : this._t(key || "codUnavailableGeneric",
              { zone: zoneLabel || "", limit: limit ? "৳" + bzMoney(limit, this._sys("M"), false) : "" }) };
    } else out = { state: "unknown" };
    if (out.state !== "not-applicable" && c.feeState) {
      if (c.feeState === "exact" && poisha(c.feePoisha) > 0)
        out.fee = { state: "exact", amount: poisha(c.feePoisha) };
      else if (c.feeState === "free" && txt(c.feeFreeReason)) out.fee = { state: "free" };
      else if (c.feeState === "pending") out.fee = { state: "pending" };
    }
    if (txt(c.inspectionTerms)) out.inspection = txt(c.inspectionTerms);
    const due = poisha(c.duePoisha);
    if (due !== null && due > 0) out.due = due;
    return out;
  }
  _codWords(cod, col) {
    if (cod.state === "not-applicable") return "";
    let w = cod.state === "available" ? this._t("codAvailable")
      : cod.state === "advance-required"
        ? this._t("codAdvance", { amount: "৳" + bzMoney(cod.advance, this._sys("M"), col) })
        : cod.state === "unavailable" ? cod.words : this._t("codUnknown");
    if (cod.fee?.state === "exact")
      w += "; " + this._t("codFeeExact", { amount: "৳" + bzMoney(cod.fee.amount, this._sys("M"), col) });
    else if (cod.fee?.state === "free") w += "; " + this._t("codFeeFree");
    else if (cod.fee?.state === "pending") w += "; " + this._t("codFeePending");
    return w;
  }
  _codIcon(cod) {
    return cod.state === "available" ? "pay-cod"
      : cod.state === "advance-required" ? "cash-note" : "info-circle";
  }
  _disabledWords(reason, detail, zoneLabel) {
    if (reason === "other" && detail)
      return this._t("disabledGeneric") + " — " + detail;
    const base = this._t(DISABLED_KEY[reason] || "disabledGeneric", { zone: zoneLabel || "" });
    return detail && reason !== "zone-unserviceable" ? base + " — " + detail : base;
  }
  _point(p, zoneUnknown) {
    if (!isObj(p) || !txt(p.id) || /\s/.test(String(p.id))) return null;
    const fee = p.feeState ? this._fee(p, zoneUnknown) : null;
    const dist = intVal(p.distanceMeters);
    return { id: String(p.id), label: txt(p.label), address: txt(p.addressLabel),
      distance: dist !== null && dist >= 0 ? dist : null, basis: p.distanceBasis,
      hours: txt(p.hoursLabel), openNow: p.openNow === true,
      ready: parseDate(p.readyDate), holdDays: intVal(p.holdDays),
      holdUntil: parseDate(p.holdUntilDate), idRequired: p.idRequired === true,
      fee, disabled: p.disabled === true,
      reason: p.disabledReason, detail: txt(p.disabledDetail) };
  }
  _model() {
    const zoneState = this.getAttribute("zone-state");
    const zoneTier = this.getAttribute("zone-tier");
    const zoneLabel = txt(this.getAttribute("zone-label"));
    const zoneOk = ["known", "unknown", "unserviceable", "pickup-only"].includes(zoneState) &&
      (!["known", "pickup-only"].includes(zoneState) || (TIERS.includes(zoneTier) && zoneLabel)) &&
      (zoneState !== "unserviceable" || zoneLabel || true);
    const zoneUnknown = zoneState === "unknown";
    let raw = this._options;
    let malformed = false;
    if (raw === undefined) {
      const attr = this.getAttribute("options");
      if (attr === null) raw = null;
      else { try { raw = JSON.parse(attr); } catch { malformed = true; raw = null; } }
    }
    if (raw !== null && !Array.isArray(raw)) { malformed = true; raw = null; }
    const options = [];
    let badgeSeen = false;
    if (Array.isArray(raw)) {
      const seen = new Set();
      for (const o of raw) {
        if (!isObj(o) || o.value == null || String(o.value) === "") { malformed = true; continue; }
        const value = String(o.value);
        if (seen.has(value)) { malformed = true; continue; }
        seen.add(value);
        const kindOk = KINDS.includes(o.kind);
        const label = txt(o.label);
        const malformedOpt = !kindOk || !label;
        let disabled = o.disabled === true || malformedOpt;
        let reason = o.disabledReason, detail = txt(o.disabledDetail);
        if (malformedOpt && !o.disabled) { reason = "other"; detail = null; }
        if (["unserviceable", "pickup-only"].includes(zoneState) && o.kind !== "pickup" && !disabled) {
          disabled = true; reason = "zone-unserviceable";
          detail = zoneState === "pickup-only" ? "Pickup is available." : detail;
        }
        const cap = intVal(o.capacityRemaining);
        if (cap === 0 && !disabled) { disabled = true; reason = "capacity-full"; }
        const points = o.kind === "pickup" && Array.isArray(o.pickupPoints)
          ? o.pickupPoints.map((p) => this._point(p, zoneUnknown)).filter(Boolean) : [];
        let fee = this._fee(o, zoneUnknown);
        const pointFees = points.map((p) => p.fee).filter(Boolean);
        const feesVary = pointFees.length > 1 &&
          new Set(pointFees.map((f) => JSON.stringify(f))).size > 1;
        const chosenPoint = points.find((p) => p.id === this.getAttribute("pickup-point-id"));
        if (o.kind === "pickup" && feesVary)
          fee = chosenPoint?.fee || { state: "pending", reason: "generic", byPoint: true };
        else if (o.kind === "pickup" && chosenPoint?.fee && !o.feeState) fee = chosenPoint.fee;
        const badge = txt(o.badgeLabel);
        options.push({ value, kind: kindOk ? o.kind : "other",
          label: label || this._t("optionUnavailable"),
          description: txt(o.description),
          icon: o.icon == null ? (KIND_ICON[o.kind] || "box")
            : ICON_ALLOW.includes(o.icon) ? o.icon : "generic",
          badge: badge && !badgeSeen ? badge : null,
          fee, eta: this._eta(o), cod: this._cod(o, zoneUnknown, zoneLabel),
          cutoffAt: parseOffset(o.cutoffAt), dispatch: parseDate(o.dispatchDate),
          windowLabel: txt(o.windowLabel), disabled, reason, detail,
          capacity: cap !== null && cap > 0 && txt(o.capacityScope)
            ? { count: cap, scope: txt(o.capacityScope) } : null,
          points, feesVary,
          previousFee: o.previousFee ? this._fee(o.previousFee, false) : null,
          previousEta: o.previousEta ? this._eta({ eta: { state: "known", ...o.previousEta } }) : null });
        if (badge) badgeSeen = true;
      }
    }
    let disruption = this._disruption;
    if (disruption === undefined) {
      const attr = this.getAttribute("disruption");
      if (attr === null) disruption = null;
      else { try { disruption = JSON.parse(attr); } catch { disruption = null; } }
    }
    if (!isObj(disruption) || !txt(disruption.label)) disruption = null;
    const col = options.some((o) =>
      [o.fee, o.previousFee, ...o.points.map((p) => p.fee)].some((f) => f &&
        ((f.amount ?? f.min ?? 0) % 100 !== 0 || (f.max ?? 0) % 100 !== 0)) ||
      (o.cod.advance ?? 0) % 100 !== 0 || (o.cod.fee?.amount ?? 0) % 100 !== 0);
    return { zoneState, zoneTier, zoneLabel, zoneOk, zoneUnknown, options,
      malformed, hasOptions: Array.isArray(raw) && raw.length > 0, disruption, col };
  }
  _href() {
    const v = this.getAttribute("address-href");
    if (!v || v !== v.trim() || v.startsWith("//")) return null;
    if (v.startsWith("https://") || v.startsWith("/") || v.startsWith("./") ||
        v.startsWith("../") || v.startsWith("#")) return v;
    return null;
  }
  _pointMeta(p) {
    const parts = [];
    if (p.address) parts.push(p.address);
    if (p.distance !== null) {
      const sys = this._sys("P");
      const d = p.distance < 1000
        ? this._t("distanceM", { distance: bzDig(p.distance, sys) })
        : this._t("distanceKm", { distance: bzDig((p.distance / 1000).toFixed(1), sys) });
      parts.push(p.basis === "straight-line"
        ? this._t("distanceStraightLine", { distance: d.replace(/ away$/, "") }) : d);
    }
    if (p.hours) parts.push((p.openNow ? this._t("pickupOpenNow") + "; " : "") + p.hours);
    if (p.ready) parts.push(this._t("pickupReady",
      { date: this._dateWords(p.ready, this._yearFor(p.ready)) }));
    if (p.holdUntil) parts.push(this._t("pickupHoldUntil",
      { date: this._dateWords(p.holdUntil, this._yearFor(p.holdUntil)) }));
    else if (p.holdDays !== null && p.holdDays > 0)
      parts.push(this._t("pickupHoldDays", { days: bzDig(p.holdDays, this._sys("P")) }));
    if (p.idRequired) parts.push(this._t("pickupIdRequired"));
    return parts;
  }
  _cardHTML(o, m, selected) {
    const col = m.col;
    const etaWords = this._etaLine(o.eta);
    const codWords = this._codWords(o.cod, col);
    const reasonWords = o.disabled
      ? this._disabledWords(o.reason, o.detail, m.zoneLabel) : "";
    const now = this._now();
    const cutoffPassed = o.cutoffAt !== null && now !== null && now > o.cutoffAt;
    const lines = [];
    if (o.description) lines.push(`<span class="desc"><bdi>${esc(o.description)}</bdi></span>`);
    lines.push(`<span class="eta">${esc(etaWords)}</span>`);
    if (o.dispatch) lines.push(`<span class="line">${esc(this._t("dispatchOn",
      { date: this._dateWords(o.dispatch, this._yearFor(o.dispatch)) }))}</span>`);
    if (o.windowLabel) lines.push(`<span class="line"><bdi>${esc(o.windowLabel)}</bdi></span>`);
    if (o.cutoffAt !== null && !cutoffPassed) {
      const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB",
        { timeZone: "Asia/Dhaka", hour: "numeric", minute: "2-digit", hour12: true })
        .formatToParts(new Date(o.cutoffAt)).map((x) => [x.type, x.value]));
      const d = this._dhakaDate(o.cutoffAt);
      const time = `${bzDig(p.hour, this._sys("P"))}:${bzDig(p.minute, this._sys("P"))} ${p.dayPeriod.toLowerCase()}`;
      lines.push(`<span class="line">${icon("clock", 14)}${esc(this._t("orderBy",
        { datetime: `${this._dateWords(d, this._yearFor(d))}, ${time}` }))}</span>`);
    }
    if (cutoffPassed) lines.push(`<span class="line warnline">${icon("warning-triangle", 14)}${esc(this._t("cutoffPassed"))}</span>`);
    if (codWords) lines.push(`<span class="line cod ${o.cod.state === "available" ? "avail" :
      o.cod.state === "unknown" ? "unknown" : o.cod.state === "unavailable" ? "unavail" : ""}">${icon(this._codIcon(o.cod), 16)}<span>${esc(codWords)}</span></span>`);
    if (selected && o.cod.state === "advance-required")
      lines.push(`<span class="detail"><bdi>${esc(o.cod.reason)}</bdi> <bdi>${esc(o.cod.refund)}</bdi></span>`);
    if (selected && o.cod.inspection)
      lines.push(`<span class="detail"><bdi>${esc(o.cod.inspection)}</bdi></span>`);
    if (o.capacity) lines.push(`<span class="line">${esc(this._t("capacityRemaining",
      { count: bzDig(o.capacity.count, this._sys("P")), scope: o.capacity.scope }))}</span>`);
    if (o.previousFee && JSON.stringify(o.previousFee) !== JSON.stringify(o.fee)) {
      const up = (o.fee.amount ?? 0) > (o.previousFee.amount ?? 0) ||
        (o.previousFee.state === "free" && o.fee.state === "exact");
      lines.push(`<span class="line ${up ? "warnline" : ""}">${up ? icon("warning-triangle", 14) : ""}${esc(this._t("feeWasNow",
        { was: this._feeWords(o.previousFee, col), now: this._feeWords(o.fee, col) }))}</span>`);
    }
    if (o.previousEta?.state === "known" && o.eta.state === "known" &&
        o.previousEta.earliest.t !== o.eta.earliest.t)
      lines.push(`<span class="line">${esc(this._t("etaWasNow",
        { was: this._dateWords(o.previousEta.earliest, this._yearFor(o.previousEta.earliest)),
          now: this._dateWords(o.eta.earliest, this._yearFor(o.eta.earliest)) }))}</span>`);
    if (o.disabled) lines.push(`<span class="line reason">${icon("info-circle", 16)}<span>${esc(reasonWords)}</span></span>`);
    let points = "";
    if (o.kind === "pickup" && o.points.length) {
      const expanded = selected;
      if (o.points.length === 1) {
        const p = o.points[0];
        if (expanded) points = `<div class="points"><div class="point" data-selected="true">
          <span class="radio-wrap"><span class="dot"></span></span>
          <span><span class="plab"><bdi>${esc(p.label || "")}</bdi></span>
          <span class="pmeta">${this._pointMeta(p).map(esc).join("; ")}</span></span>
          <span class="pfee">${p.fee ? this._feeHTML(p.fee, col) : ""}</span></div></div>`;
      } else {
        const rows = o.points.map((p) => {
          const meta = this._pointMeta(p);
          const pReason = p.disabled
            ? this._disabledWords(p.reason, p.detail, m.zoneLabel) : "";
          const name = this._t("pointName", { label: p.label || this._t("optionUnavailable"),
            meta: [...meta, pReason].filter(Boolean).join(". ") });
          return `<label class="point" data-point="${esc(p.id)}"
            data-selected="${this.getAttribute("pickup-point-id") === p.id}"
            data-disabled="${p.disabled}">
            <span class="radio-wrap"><input class="radio" type="radio" data-point-input="${esc(p.id)}"
              aria-label="${esc(name)}" ${p.disabled ? 'aria-disabled="true"' : ""}
              ${this.getAttribute("pickup-point-id") === p.id ? "checked" : ""}>
              <span class="dot" aria-hidden="true"></span></span>
            <span aria-hidden="true"><span class="plab"><bdi>${esc(p.label || this._t("optionUnavailable"))}</bdi></span>
            <span class="pmeta">${meta.map(esc).join("; ")}</span>
            ${p.disabled ? `<span class="line reason">${icon("info-circle", 14)}<span>${esc(pReason)}</span></span>` : ""}</span>
            <span class="pfee" aria-hidden="true">${o.feesVary && p.fee ? this._feeHTML(p.fee, col) : ""}</span>
            </label>`;
        }).join("");
        points = `<div class="points" role="radiogroup" aria-label="${esc(txt(this.getAttribute("pickup-list-label")) || this._t("pickupList"))}" ${expanded ? "" : "hidden"}>
          <h4 aria-hidden="true">${esc(txt(this.getAttribute("pickup-list-label")) || this._t("pickupList"))}</h4>${rows}</div>`;
      }
    }
    const name = o.disabled
      ? this._t("cardNameDisabled", { label: o.label, fee: this._feeWords(o.fee, col),
          eta: etaWords, cod: codWords, reason: reasonWords })
      : this._t("cardName", { label: o.label, fee: this._feeWords(o.fee, col),
          eta: etaWords, cod: codWords });
    return { name, html: `<label class="main">
      <span class="radio-wrap"><input class="radio" type="radio" data-value="${esc(o.value)}"
        aria-label="${esc(name)}" ${o.disabled ? 'aria-disabled="true"' : ""}
        ${selected ? "checked" : ""}><span class="dot" aria-hidden="true"></span></span>
      <span class="tile" aria-hidden="true">${icon(o.icon, 22)}</span>
      <span class="txcol" aria-hidden="true">
        <span class="lab"><bdi>${esc(o.label)}</bdi>${o.badge ? `<span class="badge"><bdi>${esc(o.badge)}</bdi></span>` : ""}</span>
        ${lines.join("")}</span>
      <span class="fee ${o.fee.state === "range" ? "range" : ""}" aria-hidden="true">${this._feeHTML(o.fee, col)}</span>
      </label>${points}` };
  }
  _setHTML(el, html) { if (el._h !== html) { el._h = html; el.innerHTML = html; } }
  _announce(text) {
    this.$.live.textContent = "";
    requestAnimationFrame(() => { this.$.live.textContent = text; });
  }
  _render() {
    if (!this._built) return;
    const active = this.shadowRoot.activeElement;
    const activeValue = active?.dataset?.value || null;
    const activePoint = active?.dataset?.pointInput || null;
    const m = this._model();
    const locale = this._locale();
    const hostStrings = this._strings && Object.keys(this._strings).length > 0;
    this.$.root.lang = locale === "bn" && (BN_REVIEWED || hostStrings) ? "bn" : "en";
    const dv = this._design();
    this.$.root.dataset.variant = dv ?? "default";
    this.$.root.className = dv ? `dv dv-${dv}` : "";
    const level = ["2", "3", "4"].includes(this.getAttribute("heading-level"))
      ? this.getAttribute("heading-level") : "3";
    const parcelLabel = txt(this.getAttribute("parcel-label"));
    const heading = parcelLabel
      ? this._t("parcelHeading", { parcel: parcelLabel }) : this._t("heading");
    this._setHTML(this.$.head,
      `<h${level} id="heading" tabindex="-1">${esc(heading)}</h${level}>`);
    const fallback = locale === "bn" && !BN_REVIEWED && !hostStrings;
    this.$.fallback.hidden = !fallback;
    if (fallback) this.$.fallback.textContent = this._t("fallbackNote");
    const loading = this.hasAttribute("loading");
    const readonly = this.hasAttribute("readonly");
    const groupDisabled = this.hasAttribute("disabled") || this._formDisabled;
    const value = this.getAttribute("value");
    const selectedOpt = m.options.find((o) => o.value === value && !o.disabled) || null;
    const invalidated = !readonly && value !== null && value !== "" && m.hasOptions &&
      !m.malformed && !selectedOpt;
    /* top: zone strip, disruption, invalidated, group-disabled reason */
    let top = "";
    const href = this._href();
    const link = href ? ` <a class="link" href="${esc(href)}">${esc(this._t(
      m.zoneState === "unknown" ? "addAddress" : "changeAddress"))}</a>` : "";
    if (m.zoneOk && !loading) {
      if (m.zoneState === "known")
        top += `<div class="strip">${icon("pin", 18)}<span class="tx">${esc(this._t("zoneKnown", { zone: m.zoneLabel }))}</span></div>`;
      else if (m.zoneState === "unknown")
        top += `<div class="strip unknown">${icon("pin", 18)}<span class="tx">${esc(this._t("zoneUnknown"))}${link}</span></div>`;
      else if (m.zoneState === "pickup-only")
        top += `<div class="strip warn">${icon("pin", 18)}<span class="tx">${esc(this._t("zonePickupOnly", { zone: m.zoneLabel }))}</span></div>`;
      else top += `<div class="strip warn">${icon("pin", 18)}<span class="tx">${esc(this._t("zoneUnserviceable", { zone: m.zoneLabel || "" }))}${link}</span></div>`;
      const prev = txt(this.getAttribute("previous-zone-label"));
      if (prev && m.zoneLabel && prev !== m.zoneLabel)
        top += `<p class="note">${esc(this._t("zoneChanged", { previous: prev, current: m.zoneLabel }))}</p>`;
    }
    if (m.disruption && !loading) {
      const a = parseDate(m.disruption.startsDate), b = parseDate(m.disruption.endsDate);
      const range = a && b && b.t >= a.t
        ? ` ${this._dateWords(a, this._yearFor(a))} – ${this._dateWords(b, this._yearFor(b))}.` : "";
      top += `<div class="banner">${icon("warning-triangle", 20)}<span class="tx">
        <b><bdi>${esc(m.disruption.label)}</bdi></b>
        ${txt(m.disruption.detail) ? `<span><bdi>${esc(m.disruption.detail)}</bdi>${esc(range)}</span>` : range ? `<span>${esc(range.trim())}</span>` : ""}
        </span></div>`;
    }
    if (invalidated) {
      const prevLabel = txt(this.getAttribute("previous-label"));
      top += `<div class="notice">${icon("warning-triangle", 18)}<span class="tx">${esc(prevLabel
        ? this._t("invalidatedNoticeNamed", { label: prevLabel })
        : this._t("invalidatedNotice"))}</span></div>`;
    }
    if (groupDisabled && !readonly)
      top += `<p class="note">${esc(txt(this.getAttribute("disabled-reason")) || this._t("groupDisabled"))}</p>`;
    this._setHTML(this.$.top, top);
    /* main list / states */
    let bottom = "";
    const showCards = !loading && m.zoneOk && m.hasOptions && !m.malformed &&
      !(this.hasAttribute("error") && !this.hasAttribute("required"));
    this.$.list.setAttribute("role", showCards && !readonly ? "radiogroup" : "presentation");
    this.$.list.setAttribute("aria-label", heading);
    this.$.list.setAttribute("aria-busy", loading ? "true" : "false");
    if (loading) {
      const n = intVal(Number(this.getAttribute("skeleton-count")));
      const count = n !== null && n >= 1 && n <= 4 ? n : 0;
      this._setHTML(this.$.list,
        `<p class="note" role="status">${esc(this._t("loadingStatus"))}</p>` +
        `<div aria-hidden="true">${'<div class="skel"></div>'.repeat(count)}</div>`);
      this._cards.clear();
    } else if (readonly) {
      const o = m.options.find((x) => x.value === value) || null;
      if (o && m.zoneOk && !m.malformed) {
        const codLine = o.cod.due
          ? this._t("codDue", { amount: "৳" + bzMoney(o.cod.due, this._sys("M"), m.col) })
          : this._codWords(o.cod, m.col);
        const point = o.points.find((p) => p.id === this.getAttribute("pickup-point-id")) ||
          (o.points.length === 1 ? o.points[0] : null);
        this._setHTML(this.$.list, `<div class="card"><div class="main" style="cursor:default;grid-template-columns:auto minmax(0,1fr) auto">
          <span class="tile">${icon(o.icon, 22)}</span><span class="txcol">
          <span class="lab"><bdi>${esc(o.label)}</bdi></span>
          <span class="eta">${esc(this._etaLine(o.eta))}</span>
          ${codLine ? `<span class="line cod">${icon(this._codIcon(o.cod), 16)}<span>${esc(codLine)}</span></span>` : ""}
          ${point ? `<span class="line">${icon("pin", 14)}<span><bdi>${esc(point.label || "")}</bdi> ${this._pointMeta(point).map(esc).join("; ")}</span></span>` : ""}
          </span><span class="fee">${this._feeHTML(o.fee, m.col)}</span></div></div>`);
      } else this._setHTML(this.$.list, this._box("unavailable"));
      this._cards.clear();
    } else if (!showCards) {
      const isError = m.malformed || this.hasAttribute("error");
      this._setHTML(this.$.list, this._box(isError ? "error" : "unavailable"));
      this._cards.clear();
    } else {
      /* keyed patch-in-place: card nodes keep identity across data patches */
      if (this.$.list._h) { this.$.list.innerHTML = ""; this.$.list._h = ""; this._cards.clear(); }
      const seen = new Set();
      for (const o of m.options) {
        seen.add(o.value);
        let card = this._cards.get(o.value);
        if (!card) {
          card = document.createElement("div");
          card.className = "card"; card.dataset.value = o.value;
          this._cards.set(o.value, card);
        }
        const selected = selectedOpt?.value === o.value;
        card.dataset.selected = String(selected);
        card.dataset.disabled = String(o.disabled || groupDisabled);
        const { html } = this._cardHTML(o, m, selected);
        if (card._h !== html) { card._h = html; card.innerHTML = html; }
        this.$.list.append(card);
      }
      for (const [v, card] of this._cards)
        if (!seen.has(v)) { card.remove(); this._cards.delete(v); }
      /* roving tabindex: selected, else first choosable, else first */
      const inputs = [...this.$.list.querySelectorAll("input[data-value]")];
      const stop = groupDisabled ? null
        : inputs.find((i) => i.dataset.value === selectedOpt?.value) ||
          inputs.find((i) => !m.options.find((o) => o.value === i.dataset.value)?.disabled) ||
          inputs[0];
      for (const i of inputs) {
        i.tabIndex = i === stop ? 0 : -1;
        i.disabled = groupDisabled;
        i.name = this.getAttribute("name") || "";
      }
      const pointInputs = [...this.$.list.querySelectorAll("input[data-point-input]")];
      const visiblePoints = pointInputs.filter((i) =>
        i.closest(".card")?.dataset.selected === "true");
      const pStop = groupDisabled ? null
        : visiblePoints.find((i) => i.dataset.pointInput === this.getAttribute("pickup-point-id")) ||
          visiblePoints[0];
      for (const i of pointInputs) { i.tabIndex = i === pStop ? 0 : -1; i.disabled = groupDisabled; }
      const choosable = m.options.some((o) => !o.disabled);
      if (!choosable && m.zoneState === "unserviceable")
        bottom += `<div class="box" style="margin-top:12px">${icon("truck", 24)}<span>
          <b>${esc(this._t("noServiceHeading"))}</b>
          <p>${esc(this._t("noServiceBody", { zone: m.zoneLabel || "" }))}${link}</p></span></div>`;
      else if (!choosable)
        bottom += `<p class="groupnote">${esc(this._t("allDisabledNote"))}</p>`;
      if (this.hasAttribute("required") && this.hasAttribute("error") && !selectedOpt)
        bottom += `<p class="err" role="alert">${esc(txt(this.getAttribute("error-detail")) || this._t("requiredError"))}</p>`;
    }
    this._setHTML(this.$.bottom, bottom);
    for (const slot of this.shadowRoot.querySelectorAll("slot"))
      slot.hidden = readonly;
    /* form value + validity: host-confirmed selection only */
    if (this._internals) {
      try {
        this._internals.setFormValue(
          groupDisabled || !selectedOpt ? null : selectedOpt.value);
        if (this.hasAttribute("required") && !selectedOpt && !groupDisabled && !readonly)
          this._internals.setValidity({ valueMissing: true },
            this._t("requiredError"), this.$.head.querySelector("[id=heading]") || undefined);
        else this._internals.setValidity({});
      } catch { /* internals unavailable in some test DOMs */ }
    }
    /* restore focus lost to a patch; never drop to body */
    if ((activeValue || activePoint) && !this.shadowRoot.activeElement) {
      const sel = activePoint
        ? `input[data-point-input="${globalThis.CSS.escape(activePoint)}"]`
        : `input[data-value="${globalThis.CSS.escape(activeValue)}"]`;
      const target = this.$.list.querySelector(sel) ||
        this.$.list.querySelector("input[data-value][tabindex='0']") ||
        this.$.head.querySelector("[id=heading]");
      target?.focus({ preventScroll: true });
    }
    this._modelCache = m;
  }
  _box(kind) {
    const href = this._href();
    const link = href ? ` <a class="link" href="${esc(href)}">${esc(this._t("addAddress"))}</a>` : "";
    if (kind === "error")
      return `<div class="box">${icon("warning-triangle", 24)}<span>
        <b>${esc(this._t("errorHeading"))}</b>
        <p>${esc(txt(this.getAttribute("error-detail")) || this._t("errorBody"))}</p></span></div>`;
    return `<div class="box">${icon("truck", 24)}<span>
      <b>${esc(this._t("unavailableHeading"))}</b>
      <p>${esc(txt(this.getAttribute("unavailable-detail")) || this._t("unavailableBody"))}${link}</p></span></div>`;
  }
  _emit(name, detail) {
    this.dispatchEvent(new CustomEvent(name,
      { bubbles: true, composed: true, cancelable: false, detail }));
  }
  _commit(o, m) {
    if (o.disabled) {
      this._emit("bz-delivery-disabled-attempt", {
        parcelId: txt(this.getAttribute("parcel-id")), value: o.value,
        pickupPointId: null, reason: o.reason || "other" });
      this._announce(this._t("refusedAnnounce", { label: o.label,
        reason: this._disabledWords(o.reason, o.detail, m.zoneLabel) }));
      return;
    }
    if (this.getAttribute("value") === o.value) return;
    const pointId = o.kind === "pickup"
      ? (o.points.length === 1 ? o.points[0].id
        : this.getAttribute("pickup-point-id") &&
          o.points.some((p) => p.id === this.getAttribute("pickup-point-id"))
          ? this.getAttribute("pickup-point-id") : null)
      : null;
    this._emit("bz-delivery-change", {
      parcelId: txt(this.getAttribute("parcel-id")), value: o.value,
      previousValue: this.getAttribute("value"), kind: o.kind,
      zoneId: txt(this.getAttribute("zone-id")),
      zoneTier: TIERS.includes(this.getAttribute("zone-tier"))
        ? this.getAttribute("zone-tier") : null,
      feeState: o.fee.state,
      amountPoisha: o.fee.state === "exact" ? o.fee.amount : null,
      minPoisha: o.fee.state === "range" ? o.fee.min : null,
      maxPoisha: o.fee.state === "range" ? o.fee.max : null,
      currency: "BDT", codState: o.cod.state,
      advancePoisha: o.cod.state === "advance-required" ? o.cod.advance : null,
      pickupPointId: pointId });
    if (o.kind === "pickup" && pointId &&
        this.getAttribute("pickup-point-id") !== pointId)
      this._emitPickup(o, pointId, m);
    this._announce(this._t("selectedAnnounce", { label: o.label,
      fee: this._feeWords(o.fee, m.col), eta: this._etaLine(o.eta) }));
  }
  _emitPickup(o, pointId, m) {
    const p = o.points.find((x) => x.id === pointId);
    const fee = p?.fee || o.fee;
    this._emit("bz-delivery-pickup-change", {
      parcelId: txt(this.getAttribute("parcel-id")), value: o.value,
      pickupPointId: pointId,
      previousPickupPointId: this.getAttribute("pickup-point-id"),
      feeState: fee.state,
      amountPoisha: fee.state === "exact" ? fee.amount : null,
      currency: "BDT" });
  }
  _commitPoint(o, p, m) {
    if (p.disabled) {
      this._emit("bz-delivery-disabled-attempt", {
        parcelId: txt(this.getAttribute("parcel-id")), value: o.value,
        pickupPointId: p.id, reason: p.reason || "other" });
      this._announce(this._t("refusedAnnounce", { label: p.label || o.label,
        reason: this._disabledWords(p.reason, p.detail, m.zoneLabel) }));
      return;
    }
    if (this.getAttribute("pickup-point-id") === p.id &&
        this.getAttribute("value") === o.value) return;
    if (this.getAttribute("value") !== o.value) this._commit(o, m);
    if (this.getAttribute("pickup-point-id") !== p.id) this._emitPickup(o, p.id, m);
  }
  _click(e) {
    if (this.hasAttribute("disabled") || this._formDisabled ||
        this.hasAttribute("readonly") || this.hasAttribute("loading")) return;
    const pointLabel = e.target.closest(".point[data-point]");
    const card = e.target.closest(".card[data-value]");
    if (!card) return;
    e.preventDefault();
    const m = this._modelCache || this._model();
    const o = m.options.find((x) => x.value === card.dataset.value);
    if (!o) return;
    if (pointLabel) {
      const p = o.points.find((x) => x.id === pointLabel.dataset.point);
      pointLabel.querySelector("input")?.focus({ preventScroll: true });
      if (p) this._commitPoint(o, p, m);
      return;
    }
    card.querySelector("input[data-value]")?.focus({ preventScroll: true });
    this._commit(o, m);
  }
  _keydown(e) {
    const input = e.target.closest("input[data-value],input[data-point-input]");
    if (!input || this.hasAttribute("disabled") || this._formDisabled) return;
    const isPoint = input.hasAttribute("data-point-input");
    const group = isPoint
      ? [...input.closest(".points").querySelectorAll("input[data-point-input]")]
      : [...this.$.list.querySelectorAll("input[data-value]")];
    const i = group.indexOf(input);
    const rtl = getComputedStyle(this).direction === "rtl";
    let next = null;
    if (e.key === "ArrowDown" || e.key === (rtl ? "ArrowLeft" : "ArrowRight"))
      next = group[(i + 1) % group.length];
    else if (e.key === "ArrowUp" || e.key === (rtl ? "ArrowRight" : "ArrowLeft"))
      next = group[(i - 1 + group.length) % group.length];
    else if (e.key === "Home") next = group[0];
    else if (e.key === "End") next = group[group.length - 1];
    if (next) {
      e.preventDefault();
      for (const g of group) g.tabIndex = g === next ? 0 : -1;
      next.focus();
      return;
    }
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      const m = this._modelCache || this._model();
      if (isPoint) {
        const card = input.closest(".card[data-value]");
        const o = m.options.find((x) => x.value === card?.dataset.value);
        const p = o?.points.find((x) => x.id === input.dataset.pointInput);
        if (o && p) this._commitPoint(o, p, m);
      } else {
        const o = m.options.find((x) => x.value === input.dataset.value);
        if (o) this._commit(o, m);
      }
    }
  }
}
for (const a of ATTRS) {
  if (a === "options" || a === "disruption" || a === "lang") continue;
  const p = camel(a);
  if (Object.getOwnPropertyDescriptor(BzDeliveryOptions.prototype, p)) continue;
  Object.defineProperty(BzDeliveryOptions.prototype, p, {
    get() { return BOOLS.has(a) ? this.hasAttribute(a) : this.getAttribute(a); },
    set(v) {
      if (BOOLS.has(a)) this.toggleAttribute(a, !!v);
      else if (v == null) this.removeAttribute(a);
      else this.setAttribute(a, String(v));
    } });
}
if (!customElements.get("bz-delivery-options"))
  customElements.define("bz-delivery-options", BzDeliveryOptions);
