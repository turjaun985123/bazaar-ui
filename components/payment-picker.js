/**
 * bz-payment-picker — choose how money leaves the buyer, honestly.
 * variant loud-bazaar|premium-river|neo-brutal|rickshaw-art|
 * swiss-grid|night-market|deal-machine|soft-clay (absent/unknown
 * = default). Controlled, form-associated, zero imports; closed kinds
 * only, icon derived from kind, never host-supplied, so brand imitation
 * is unrepresentable. Fee/total on every card pre-handoff; split leads;
 * no credential input in any template branch (PIN only with provider);
 * pending-unknown offers check-status only, never pay-again. Money
 * integer poisha, lakh grouped, reconciled never derived; no defaults.
 * Bangla table absent (BN_REVIEWED=false): bn locale renders
 * labelled English fallback until a reviewed table is recorded.
 * Slots: hint, footnote-extra. Events: bz-payment-change,
 * bz-payment-status-check, bz-payment-cancel-request,
 * bz-payment-retry, bz-payment-error.
 */
const BN_REVIEWED = false;
/* bz-strings:begin */
const STRINGS = { en: {
legend:"Payment method",requiredLegend:"{label} (required)",
fallbackNote:"Bangla translation is in review; showing English.",
loadingStatus:"Loading payment methods",
empty:"No payment methods are available for this order",
errorDefault:"Payment methods could not be loaded. No payment has been taken. Try again.",
wholeInvalid:"Payment options could not be shown. No payment has been taken.",
requiredError:"Choose how you will pay",tryAgain:"Try again",
unavailableTitle:"Payment method unavailable",
unavailableReason:"This payment method cannot be shown right now",
unknownKindReason:"This payment method is not available",
noLongerAvailable:"No longer available — choose another method",
feeExact:"{charger} {fee} · Total with this method {total}",
feeNone:"No extra fee · Total with this method {total}",
feePending:"Fee {reason} · Total before fee {total}",
feePendingDefaultReason:"not yet known — you will see it before you pay",
feeRange:"Fee {min} – {max} depending on amount · Total {totalMin} – {totalMax}",
feeUnavailable:"Fee unavailable while this method is unavailable",
feeWaived:"Fee {fee} · waived with {instrument} · Total {total}",
chargerNeutral:"Fee",chargerMarketplace:"Marketplace fee",
chargerProvider:"Provider fee",chargerBank:"Bank fee",chargerCourier:"Courier fee",
payOnDelivery:"Pay on delivery",payNow:"Pay now",payBy:"Pay by {date}",
firstInstalment:"First instalment",monthly:"Monthly",
totalBeforeFee:"before fee",
codZero:"Pay {due} to the rider on delivery · Nothing to pay now",
codAdvance:"Pay {advance} now + {due} on delivery",
walletCover:"From your wallet balance {balance} · {remaining} left after",
walletShort:"{balance} from wallet + {remainder} by {method}",
walletShortDisabled:"Balance {balance} does not cover this order",
emiSplit:"{count} instalments of {instalment} · Total payable {total}",
codDetailZero:"Nothing to pay now. Hand {due} to the rider when your parcel arrives.",
codDetailAdvance:"Pay {advance} now as the {reason}. Hand {due} to the rider when your parcel arrives.",
parcelDue:"{label} — pay {amount} on delivery",
advanceMethod:"Advance paid by {method} at the next step",
continueTo:"You will continue to {provider} to finish paying {total}.",
redirectTo:"You will be taken to {provider} to finish paying.",
appSwitch:"The {provider} app will open to finish paying.",
paymentRequest:"A payment request for {total} will be sent to your {provider} account. Approve it in the {provider} app.",
cardHandoff:"You will continue to {gateway} to enter your card details.",
cardHandoffNeutral:"You will continue to the payment gateway to enter your card details.",
trustMobile:"Enter your PIN only in {provider}. We never ask for your PIN on this page.",
trustMobileRequest:"Approve the request only in the {provider} app. We never ask for your PIN on this page.",
trustCard:"Enter your card details only on the {gateway} page. We never ask for your full card number on this page.",
trustCardNeutral:"Enter your card details only on the payment gateway page. We never ask for your full card number on this page.",
trustBank:"Send the transfer from your own bank app or branch. We never ask for your bank password.",
footnote:"You finish paying with your provider. This page never asks for your PIN, password, or full card number.",
feeRestate:"Includes {charger} {fee}. The amount you approve with {provider} is {total}.",
accountHint:"Paying from account {label}",
refundTo:"Refunds for this order go back to your {provider} account.",
refundWallet:"Refunds return to your wallet balance.",
walletDetail:"Wallet balance {balance}. Applied to this order {applied}.",
walletExpiry:"Balance expires {date}",
bankVerified:"Account name checked: {name}",
bankCheckName:"Check the account name matches {name} before you send",
paymentReference:"Use reference {ref} so we can match your payment",
emiDetail:"{count} monthly instalments of {instalment} over {tenure} months with {lender}.",
emiTotals:"Total payable {total}. Cash price {cash}. Extra cost of instalments {extra}.",
emiNoExtra:"No extra cost: total payable {total} equals the cash price {cash}.",
emiFeeExtra:"Extra cost of instalments {extra} · Total payable {total}",
emiFeeNone:"No extra fee · Total payable {total}",
emiBreakdown:"EMI breakdown",emiTerms:"EMI terms",
colInstalment:"Instalment",colDue:"Due",colAmount:"Amount",
saving:"Save {amount} with {instrument}. {condition}",
stStarting:"Starting payment",
stStartingMoney:"Do not close this page. You will continue to {provider}.",
stAwaiting:"Waiting for {provider}",
stAwaitingMoney:"Finish paying {total} with {provider}, then come back here. Do not pay a second time.",
stAwaitingMoneyNoTotal:"Finish paying with {provider}, then come back here. Do not pay a second time.",
stUnknown:"We do not know yet if this payment went through",
stUnknownMoney:"Your money may already have been taken. Do not pay again until we confirm.",
stFailed:"Payment did not go through",stSucceeded:"Payment confirmed",
stSucceededMoney:"Paid {total} by {method}. Reference {ref}.",
stSucceededNoRef:"Paid {total} by {method}.",
stSucceededNoTotal:"Paid by {method}.",
failNotCharged:"The payment was not completed. No money was taken. You can try again or choose another method.",
failNotChargedReason:"{reason} No money was taken from your account.",
failRefundPending:"{total} was taken. A refund to {destination} is in progress.",
failRefundPendingBy:"{total} was taken. A refund to {destination} is in progress, expected by {date}.",
failRefundPendingNoTotal:"Money was taken. A refund to {destination} is in progress.",
failRefunded:"{total} was taken and has been refunded to {destination}.",
failRefundedNoTotal:"The amount taken has been refunded to {destination}.",
reference:"Reference {ref}",lastChecked:"Last checked {time}",
checkStatus:"Check payment status",checkRefund:"Check refund status",
finishedPaying:"I have finished paying — check status",
cancelAttempt:"Cancel this attempt",contactSupport:"Contact support",
supportNeverAsk:"Support will never ask for your PIN or code.",
viewOrder:"View order",
stillConfirming:"Still confirming with {provider}. Last checked {time}.",
stillConfirmingNoTime:"Still confirming with {provider}.",
refused:"{label} is not available: {reason}",
nameCard:"{label}. {split} {fee}",
nameCardNoSplit:"{label}. {fee}",
nameDisabled:"{label}. Unavailable. {reason}. {fee}",
nameTrust:"{name} You will finish paying with {provider}; your PIN is never asked for on this page.",
totalUpdated:"{label} updated. Total with this method is now {now}, was {was}.",
splitUpdated:"{label} updated. {split}",
takaAmount:"{amount} taka"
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
"pay-cod":'<path d="M6.2 5.6h11.6a2 2 0 0 1 2 2v10.8a2 2 0 0 1-2 2H6.2a2 2 0 0 1-2-2V7.6a2 2 0 0 1 2-2Z"/><path d="M4.2 9.6h15.6M12 5.6v4"/><circle cx="12" cy="15" r="2.6"/>',
"pay-mobile-banking":'<path d="M8.5 3.4h7a3 3 0 0 1 3 3v11.2a3 3 0 0 1-3 3h-7a3 3 0 0 1-3-3V6.4a3 3 0 0 1 3-3Z"/><circle cx="12" cy="10.6" r="2.9"/><path d="M10 17.4h4"/>',
"pay-card":'<path d="M5.8 5h12.4a2.8 2.8 0 0 1 2.8 2.8v8.4a2.8 2.8 0 0 1-2.8 2.8H5.8A2.8 2.8 0 0 1 3 16.2V7.8A2.8 2.8 0 0 1 5.8 5Z"/><path d="M7.6 8.6h2a1.2 1.2 0 0 1 1.2 1.2v1.2a1.2 1.2 0 0 1-1.2 1.2h-2a1.2 1.2 0 0 1-1.2-1.2V9.8a1.2 1.2 0 0 1 1.2-1.2Z"/><path d="M6.4 15.6h7.2"/>',
"pay-bank-transfer":'<path d="M3.6 9.8L12 4.4l8.4 5.4"/><path d="M5 11.4h14M7.2 11.4V17M12 11.4V17M16.8 11.4V17M4.4 19.8h15.2"/>',
"pay-wallet":'<path d="M6.4 6.2h11.2a2.8 2.8 0 0 1 2.8 2.8v6a2.8 2.8 0 0 1-2.8 2.8H6.4a2.8 2.8 0 0 1-2.8-2.8V9a2.8 2.8 0 0 1 2.8-2.8Z"/><path d="M7.6 6.2v11.6M20.4 9.2h-2.8a2.8 2.8 0 0 0 0 5.6h2.8"/>',
"pay-emi":'<path d="M6.6 5.6h10.8a2.6 2.6 0 0 1 2.6 2.6v8.8a2.6 2.6 0 0 1-2.6 2.6H6.6A2.6 2.6 0 0 1 4 17V8.2a2.6 2.6 0 0 1 2.6-2.6Z"/><path d="M4 10.2h16M8 3.8v3.6M16 3.8v3.6"/><path d="M7.8 13.8v3.2M12 13.8v3.2M16.2 13.8v3.2"/>',
"cash-note":'<path d="M4.6 5.8h14.8a1.6 1.6 0 0 1 1.6 1.6v9.2a1.6 1.6 0 0 1-1.6 1.6H4.6A1.6 1.6 0 0 1 3 16.6V7.4a1.6 1.6 0 0 1 1.6-1.6Z"/><circle cx="12" cy="12" r="3"/>',
coins:'<path d="M9.1 14.9A5.4 5.4 0 1 1 14.9 9.1"/><circle cx="14.5" cy="14.5" r="5.4"/><circle cx="14.5" cy="14.5" r="1.3" fill="currentColor" stroke="none"/>',
receipt:'<path d="M6.2 20.2V5.4a1.6 1.6 0 0 1 1.6-1.6h8.4a1.6 1.6 0 0 1 1.6 1.6v14.8l-1.9-1.8-2 1.8-1.9-1.8-2 1.8-1.9-1.8-1.9 1.8Z"/><path d="M9.4 9.2h5.2M9.4 12.8h5.2"/>',
"refund-arrow":'<path d="M18.8 8.1A7.8 7.8 0 0 0 5.2 8.1M8.6 6.4L5.2 8.1l1.2 3.8"/><circle cx="12" cy="13.4" r="3.4"/>',
calculator:'<path d="M8.4 3.8h7.2a2.6 2.6 0 0 1 2.6 2.6v11.2a2.6 2.6 0 0 1-2.6 2.6H8.4a2.6 2.6 0 0 1-2.6-2.6V6.4a2.6 2.6 0 0 1 2.6-2.6Z M8.6 8.6h6.8"/><circle cx="9.2" cy="13" r="1.3" fill="currentColor" stroke="none"/><circle cx="14.8" cy="13" r="1.3" fill="currentColor" stroke="none"/><circle cx="9.2" cy="17" r="1.3" fill="currentColor" stroke="none"/><circle cx="14.8" cy="17" r="1.3" fill="currentColor" stroke="none"/>',
"check-disc":'<circle cx="12" cy="12" r="8.4"/><path d="M8.2 12.4l2.6 2.6 5-5.4"/>',
"warning-triangle":'<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
"error-cross":'<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
"info-circle":'<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
"chevron-down":'<path d="M6 9.5l6 6 6-6"/>',
generic:'<path d="M7.5 3.9h9a3.6 3.6 0 0 1 3.6 3.6v9a3.6 3.6 0 0 1-3.6 3.6h-9a3.6 3.6 0 0 1-3.6-3.6v-9a3.6 3.6 0 0 1 3.6-3.6Z" stroke-dasharray="3.4 2.6"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
"spinner-arc":'<path d="M12 4.4A7.6 7.6 0 1 1 4.4 12"/>'};
const icon = (k, s) => `<svg class="${k === "spinner-arc" ? "spin" : ""}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" data-icon="${k}">${ICONS[k] || ICONS.generic}</svg>`;
const esc = (s) => String(s ?? "").replace(/[&<>\"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '\"': "&quot;", "'": "&#39;" }[c]));
const ATTRS = ("value name label required disabled loading loading-count invalid error-message error can-retry empty-message status checking attempt-ref last-checked-at money-state failure-reason refund-destination refund-expected-at can-cancel-attempt cancel-consequence support-href order-href locale numerals strings methods theme motion variant").split(" ");
const DESIGN_VARIANTS = ["loud-bazaar", "premium-river", "neo-brutal",
  "rickshaw-art", "swiss-grid", "night-market", "deal-machine", "soft-clay"];
const KINDS = ["cod", "mobile-banking", "card", "bank-transfer", "wallet", "emi"];
const KIND_ICON = { cod: "pay-cod", "mobile-banking": "pay-mobile-banking",
  card: "pay-card", "bank-transfer": "pay-bank-transfer",
  wallet: "pay-wallet", emi: "pay-emi" };
const STATUSES = ["idle", "starting", "awaiting-provider", "pending-unknown", "failed", "succeeded"];
const MONEY_STATES = ["not-charged", "charged-refund-pending", "charged-refunded", "unknown"];
const DISABLED_KINDS = ["not-offered-for-item", "not-offered-for-zone", "amount-limit",
  "account-required", "provider-down", "balance-insufficient", "approval-required", "other"];
const CHARGERS = { marketplace: "chargerMarketplace", provider: "chargerProvider",
  bank: "chargerBank", courier: "chargerCourier" };
const CSS = `:host{display:block;container-type:inline-size;container-name:bz-panel;--_sp-1:var(--bz-space-1,0.125rem);--_sp-2:var(--bz-space-2,0.25rem);--_sp-3:var(--bz-space-3,0.375rem);--_sp-4:var(--bz-space-4,0.5rem);--_sp-5:var(--bz-space-5,0.75rem);--_sp-6:var(--bz-space-6,1rem);--_sp-7:var(--bz-space-7,1.25rem);--_period-shimmer:var(--bz-period-shimmer,1400ms);--_period-spinner:var(--bz-period-spinner,900ms);--_ease-linear:var(--bz-ease-linear,linear);--_dir:1;color-scheme:light dark;color:var(--_text);
--_surface:var(--bz-surface,light-dark(#FFFDF7,#1E1C1A));
--_surface-raised:var(--bz-surface-raised,light-dark(#FFFEFA,#2E2C28));
--_surface-muted:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));
--_text:var(--bz-text,light-dark(#1D2A23,#F7ECDE));
--_text-muted:var(--bz-text-muted,light-dark(#4C5A50,#CDBFAC));
--_border:var(--bz-border,light-dark(#D9CFB8,#4B463F));
--_border-strong:var(--bz-border-strong,light-dark(#776F5C,#958A7A));
--_primary:var(--bz-primary,light-dark(#09555B,#1DA3C2));
--_on-primary:var(--bz-on-primary,light-dark(#FFFFFF,#04262B));
--_primary-soft:var(--bz-primary-soft,light-dark(#DCEEE9,#1E3438));
--_primary-text:var(--bz-primary-text,light-dark(#06444A,#41CBEB));
--_success-text:var(--bz-success-text,light-dark(#2F611F,#8BFD40));
--_success-tint:var(--bz-success-tint,light-dark(#E2EFD8,#29331D));
--_warning-text:var(--bz-warning-text,light-dark(#7A4703,#FFBD54));
--_warning-tint:var(--bz-warning-tint,light-dark(#F6E7C8,#3B2E19));
--_danger-text:var(--bz-danger-text,light-dark(#9C1F18,#FF8E80));
--_danger-tint:var(--bz-danger-tint,light-dark(#F9E3DE,#4E251E));
--_focus-inner:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));
--_focus-ring:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));
--_radius-sm:var(--bz-radius-sm,8px);--_radius-md:var(--bz-radius-md,12px);
--_space-6:var(--bz-space-6,1rem);
--_duration-1:var(--bz-duration-1,120ms);--_duration-2:var(--bz-duration-2,180ms);
--_ease:var(--bz-ease-standard,cubic-bezier(0.4,0,0.2,1));
--_scroll-pad-bottom:var(--bz-scroll-pad-bottom,88px);
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;
--_accent:var(--bz-accent,#F0A202);--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;
--_v-marigold:#F6B51E;--_v-marigold-pale:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;
--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;
--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;
--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;
--_v-orange2:#FF7A18;--_v-cream2:#FFF6EC;--_v-sand:#FFD9B8;--_v-clay-bg:#FDF1EC;
--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;
--_v-mint-pale:#E8F7EE;--_v-rose-pale:#FDE8EC;--_v-mint-soft:#BFE0D6;
--_v-marigold-dark:#E08A00;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;
--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;--_v-amber-soft:#FFE3B3;
--_v-teal-soft:#C7F0EA;--_v-peach-soft:#FFD9C7;--_v-gold-pale:#FFF3CF;
--_v-gold-soft:#FFE0A1;--_v-gold2:#F7C65C;--_v-sand2:#FFE7CF;
font-family:var(--_font)}
:host([theme="dark"]){color-scheme:dark}:host([theme="light"]){color-scheme:light}
*{box-sizing:border-box}[hidden]{display:none!important}svg{flex:none}
fieldset{border:0;margin:0;padding:0;min-inline-size:0;max-inline-size:640px}
legend{font-size:1rem;line-height:1.4;font-weight:700;padding:0;margin-block-end:calc(var(--_sp-4) + var(--_sp-1))}
.note{font-size:0.8125rem;line-height:1.5;color:var(--_text-muted);margin:0 0 calc(var(--_sp-4) + var(--_sp-1))}
.vh{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.list{display:flex;flex-direction:column;gap:calc(var(--_sp-4) + var(--_sp-1))}
.card{background:var(--_surface);border:1.5px solid var(--_border-strong);
border-radius:var(--_radius-md);scroll-margin-block-end:var(--_scroll-pad-bottom)}
.card[data-selected="true"]{border-color:var(--_primary);background:var(--_primary-soft);
box-shadow:inset 0 0 0 1px var(--_primary)}
.card[data-disabled="true"]{background:var(--_surface-muted)}
.main{display:grid;grid-template-columns:auto auto minmax(0,1fr) auto;column-gap:var(--_sp-5);
align-items:start;padding:calc(var(--_sp-5) + var(--_sp-1)) var(--_space-6);min-block-size:64px;cursor:pointer;
border-radius:var(--_radius-md)}
.card[data-disabled="true"] .main,.card[data-locked="true"] .main{cursor:not-allowed}
@media(hover:hover) and (pointer:fine){
.card:not([data-disabled="true"]):not([data-locked="true"]):hover{border-color:var(--_primary-text)}}
input.radio{position:absolute;opacity:0;inline-size:22px;block-size:22px;margin:0;cursor:pointer}
.radio-wrap{position:relative;inline-size:22px;block-size:22px;margin-block-start:calc(var(--_sp-1)/2)}
.dot{inline-size:22px;block-size:22px;border-radius:50%;border:1.5px solid var(--_border-strong);
background:var(--_surface);display:grid;place-items:center}
.dot::after{content:"";inline-size:10px;block-size:10px;border-radius:50%;
background:var(--_primary);opacity:0;transform:scale(0.95);transition:opacity var(--_duration-1) var(--_ease),transform var(--_duration-1) var(--_ease)}
.card[data-selected="true"] .dot{border-color:var(--_primary);box-shadow:inset 0 0 0 1px var(--_primary)}
.card[data-selected="true"] .dot::after{opacity:1;transform:scale(1)}
.card[data-disabled="true"] .dot{border-color:var(--_border)}
.tile{inline-size:44px;block-size:44px;border-radius:var(--_radius-sm);
background:var(--_surface-muted);color:var(--_primary-text);display:grid;place-items:center}
.card[data-selected="true"] .tile{background:var(--_surface)}
.card[data-disabled="true"] .tile{background:var(--_surface);color:var(--_text-muted)}
.txcol{min-width:0}
.lab{display:block;font-size:0.9375rem;font-weight:600;line-height:1.45;overflow-wrap:anywhere}
.card[data-selected="true"] .lab{font-weight:700}
.split{display:block;font-size:0.875rem;font-weight:600;line-height:1.45;margin-top:var(--_sp-1)}
.desc{display:block;font-size:0.8125rem;line-height:1.45;color:var(--_text-muted);margin-top:var(--_sp-1)}
.reason{display:block;font-size:0.8125rem;font-weight:500;line-height:1.45;color:var(--_text-muted);margin-top:var(--_sp-1)}
.feeline{display:block;font-size:0.8125rem;font-weight:500;line-height:1.45;color:var(--_text-muted);margin-top:var(--_sp-2)}
.feeline .am{color:var(--_text);font-weight:600}
.card[data-disabled="true"] .lab,.card[data-disabled="true"] .split,
.card[data-disabled="true"] .feeline .am{color:var(--_text-muted)}
.amt{text-align:end;min-inline-size:72px}
.amt .alab{display:block;font-size:0.75rem;font-weight:500;color:var(--_text-muted);line-height:1.4}
.amt .fig{display:block;font-size:1.0625rem;font-weight:700;line-height:1.35;font-variant-numeric:tabular-nums}
.amt .qual{display:block;font-size:0.75rem;color:var(--_text-muted)}
.card[data-disabled="true"] .amt .fig{color:var(--_text-muted)}
.am{unicode-bidi:isolate;direction:ltr;white-space:nowrap;font-variant-numeric:tabular-nums}
.tk{font-size:.82em;margin-inline-end:var(--_sp-1)}
.detail{border-top:1px dashed var(--_border);margin:0 var(--_space-6) calc(var(--_sp-5) + var(--_sp-1));
padding-block-start:var(--_sp-5);font-size:0.8125rem;line-height:1.55}
.detail p{margin:0 0 var(--_sp-3)}.detail p:last-child{margin-bottom:0}
.detail .am{font-weight:600}
.detail .row{display:flex;gap:var(--_sp-4);align-items:flex-start}
.detail .row svg{margin-top:var(--_sp-1);color:var(--_primary-text)}
.mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;unicode-bidi:isolate;direction:ltr}
table{border-collapse:collapse;inline-size:100%;margin-top:var(--_sp-4);font-variant-numeric:tabular-nums}
th,td{text-align:start;padding:var(--_sp-3) var(--_sp-4);border-bottom:1px solid var(--_border);font-size:0.8125rem}
td:last-child,th:last-child{text-align:end}
button{font:inherit;cursor:pointer;border-radius:var(--_radius-sm);min-block-size:44px;
display:inline-flex;align-items:center;gap:var(--_sp-4);padding:calc(var(--_sp-4) + var(--_sp-1)) var(--_sp-6);font-weight:600}
.btn-primary{min-block-size:48px;background:var(--_primary);color:var(--_on-primary);border:1.5px solid var(--_primary)}
.btn-primary.big{min-block-size:48px}
.btn-secondary{background:var(--_surface);color:var(--_text);border:1.5px solid var(--_border-strong)}
.btn-text{background:transparent;color:var(--_primary-text);border:0;padding-inline:var(--_sp-4)}
button[aria-disabled="true"]{cursor:not-allowed;opacity:.75}
a.link{color:var(--_primary-text);font-weight:600;display:inline-flex;align-items:center;
min-block-size:44px;padding-inline:var(--_sp-3)}
.panel{background:var(--_surface-raised);border:1.5px solid var(--_border-strong);
border-radius:var(--_radius-md);padding:var(--_sp-6);margin-block-end:var(--_sp-5);
animation:bzfade var(--_duration-2) var(--_ease)}
.panel.warn{background:var(--_warning-tint)}
.panel.bad{background:var(--_danger-tint)}
.panel.good{background:var(--_success-tint)}
.panel h3{margin:0;font-size:0.9375rem;line-height:1.45;font-weight:600;
display:flex;gap:calc(var(--_sp-4) + var(--_sp-1));align-items:flex-start}
.panel.warn h3{color:var(--_warning-text)}
.panel.bad h3{color:var(--_danger-text)}
.panel.good h3{color:var(--_success-text)}
.panel p{margin:var(--_sp-4) 0 0;font-size:0.875rem;line-height:1.55}
.panel .acts{display:flex;flex-wrap:wrap;gap:calc(var(--_sp-4) + var(--_sp-1));margin-top:var(--_sp-5);align-items:center}
@keyframes bzfade{from{opacity:0}to{opacity:1}}
.spin{animation:bzspin var(--_period-spinner) var(--_ease-linear) infinite}.spinwrap{display:inline-flex}
@keyframes bzspin{to{transform:rotate(360deg)}}
.errrow{display:flex;gap:var(--_sp-4);align-items:flex-start;color:var(--_danger-text);
font-size:0.875rem;font-weight:500;margin-top:var(--_sp-5)}
.foot{font-size:0.75rem;line-height:1.5;color:var(--_text-muted);margin:var(--_sp-5) 0 0}
.box{background:var(--_surface-muted);border:1.5px solid var(--_border-strong);
border-radius:var(--_radius-md);padding:var(--_sp-6);font-size:0.875rem;line-height:1.55}
.box.bad{background:var(--_danger-tint)}
.box p{margin:0 0 calc(var(--_sp-4) + var(--_sp-1))}.box p:last-child{margin-bottom:0}
.skel{min-block-size:64px;border-radius:var(--_radius-md);background:var(--_surface-muted);
margin-bottom:calc(var(--_sp-4) + var(--_sp-1));overflow:hidden;position:relative}
.skel::after{content:"";position:absolute;inset:0;transform:translateX(calc(var(--_dir)*-100%));
background:linear-gradient(90deg,transparent,var(--_surface),transparent);
animation:bzsh var(--_period-shimmer) var(--_ease) infinite}
@keyframes bzsh{to{transform:translateX(calc(var(--_dir)*100%))}}
.card:has(>label>span>input:focus-visible){outline:none;
box-shadow:0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring)}
button:focus-visible,a.link:focus-visible{outline:none;
box-shadow:0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring)}
::slotted(*){display:block;margin-top:calc(var(--_sp-4) + var(--_sp-1))}
:host(:dir(rtl)){--_dir:-1}:host(:dir(rtl)) .fl{transform:scaleX(-1)}
[lang="bn"] .lab,[lang="bn"] legend{line-height:1.6}
[lang="bn"] .desc,[lang="bn"] .detail,[lang="bn"] .feeline{line-height:1.65}
@container bz-panel (max-width:359px){
.main{grid-template-columns:auto auto minmax(0,1fr);padding-inline:var(--_sp-5)}
.tile{inline-size:40px;block-size:40px}.tile svg{inline-size:24px;block-size:24px}
.amt{grid-column:3;text-align:start;margin-top:var(--_sp-3)}
.amt .alab,.amt .fig,.amt .qual{display:inline;margin-inline-end:var(--_sp-4)}
.detail{margin-inline:var(--_sp-5)}}
@container bz-panel (min-width:560px){
.main{padding-inline:var(--_sp-7)}.lab{font-size:1rem}.amt .fig{font-size:1.125rem}}
:host([data-bz-offscreen]) .skel::after,:host([data-bz-offscreen]) .spin{animation-play-state:paused}
/* Design variants: marker fieldset#fs[data-variant]. Default above unchanged. */
fieldset.dv{position:relative;overflow:hidden;padding:var(--_sp-6);border-radius:24px;
box-shadow:0 20px 44px color-mix(in srgb,var(--_v-ink) 42%,transparent)}
.dv legend{float:inline-start;inline-size:100%;position:relative;
font-size:1.25rem;font-weight:900;letter-spacing:-.02em}
.dv legend+*{clear:inline-start}
.dv .list{gap:var(--_sp-5)}
.dv .card{border-radius:18px;transition:transform var(--_duration-2) var(--_ease)}
@media(hover:hover) and (pointer:fine){
.dv .card:not([data-disabled="true"]):not([data-locked="true"]):hover{}}
.dv .tile{inline-size:52px;block-size:52px;border-radius:16px}
.dv .lab{font-size:1rem;font-weight:800}
.dv .amt .fig{font-size:1.25rem;font-weight:900;letter-spacing:-.02em}
.dv .panel,.dv .box,.dv .skel{border-radius:18px}
.dv button{border-radius:999px}
.dv .card[data-disabled="true"]{opacity:.78}
.dv-loud-bazaar{background:var(--_v-cream);color:var(--_text);border:2px solid var(--_v-marigold-dark)}
.dv-loud-bazaar::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:10px;
background:repeating-linear-gradient(90deg,var(--_v-marigold) 0 34px,var(--_v-pink) 34px 68px,var(--_primary) 68px 102px,var(--_v-green) 102px 136px)}
.dv-loud-bazaar legend{color:var(--_danger-text)}
.dv-loud-bazaar .card{background:var(--_v-paper);border:2px solid var(--_v-marigold-dark)}
.dv-loud-bazaar .tile{border-radius:26px 26px 10px 10px;background:linear-gradient(180deg,var(--_v-mint-pale),var(--_v-mint-soft));color:var(--_primary-text)}
.dv-loud-bazaar .card[data-selected="true"]{background:linear-gradient(135deg,var(--_v-marigold),var(--_accent));
border-color:var(--_danger-text);color:var(--_v-ink);box-shadow:0 14px 28px color-mix(in srgb,var(--_v-marigold) 46%,transparent)}
.dv-loud-bazaar .card[data-selected="true"] .tile{background:var(--_danger-text);color:var(--_v-cream)}
.dv-loud-bazaar .card[data-selected="true"] .desc,.dv-loud-bazaar .card[data-selected="true"] .feeline,
.dv-loud-bazaar .card[data-selected="true"] .amt .alab,.dv-loud-bazaar .card[data-selected="true"] .amt .qual{color:color-mix(in srgb,var(--_v-ink) 76%,var(--_v-marigold))}
.dv-loud-bazaar .amt .fig{color:var(--_danger-text)}
.dv-loud-bazaar .dot{border-color:var(--_v-marigold-dark);background:var(--_v-paper)}
.dv-loud-bazaar .card[data-selected="true"] .dot{border-color:var(--_danger-text);box-shadow:inset 0 0 0 1px var(--_danger-text)}
.dv-loud-bazaar .card[data-selected="true"] .dot::after{background:var(--_danger-text)}
.dv-loud-bazaar .detail{border-top:2px dashed var(--_danger-text)}
.dv-loud-bazaar .panel,.dv-loud-bazaar .box{background:var(--_v-marigold-pale)}
.dv-loud-bazaar .btn-primary{background:linear-gradient(135deg,var(--_primary),var(--_primary-text));
border-color:var(--_primary);color:var(--_v-cream)}
.dv-loud-bazaar .btn-secondary{background:var(--_v-paper);border-color:var(--_v-marigold-dark)}
.dv-loud-bazaar a.link,.dv-loud-bazaar .btn-text{color:var(--_danger-text)}
.dv-premium-river{background:linear-gradient(160deg,color-mix(in srgb,var(--_primary) 74%,var(--_v-night)),var(--_v-night));
color:var(--_v-cream);border-radius:8px}
.dv-premium-river legend,.dv-premium-river .lab,.dv-premium-river .amt .fig{font-family:serif;font-weight:400}
.dv-premium-river legend{font-size:1.5rem}
.dv-premium-river .lab{font-size:1.125rem}
.dv-premium-river .note,.dv-premium-river .desc,.dv-premium-river .reason,.dv-premium-river .feeline,
.dv-premium-river .amt .alab,.dv-premium-river .amt .qual,.dv-premium-river .foot{
color:color-mix(in srgb,var(--_v-cream) 74%,var(--_primary))}
.dv-premium-river .feeline .am{color:var(--_v-cream)}
.dv-premium-river .card{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);
border:1px solid color-mix(in srgb,var(--_accent) 34%,transparent);border-radius:8px}
.dv-premium-river .tile{border-radius:50%;background:transparent;
border:1px solid color-mix(in srgb,var(--_v-gold) 55%,transparent);color:var(--_v-gold2)}
.dv-premium-river .card[data-selected="true"]{background:color-mix(in srgb,var(--_accent) 16%,transparent);
border-color:var(--_v-gold);box-shadow:inset 0 0 0 1px var(--_v-gold),0 16px 32px color-mix(in srgb,var(--_v-marigold) 26%,transparent)}
.dv-premium-river .card[data-selected="true"] .tile{background:linear-gradient(150deg,var(--_v-gold2),var(--_accent));color:var(--_v-ink)}
.dv-premium-river .amt .fig{color:var(--_v-gold)}
.dv-premium-river .dot{background:transparent;border-color:color-mix(in srgb,var(--_accent) 60%,transparent)}
.dv-premium-river .card[data-selected="true"] .dot{border-color:var(--_v-gold);box-shadow:inset 0 0 0 1px var(--_v-gold)}
.dv-premium-river .card[data-selected="true"] .dot::after{background:var(--_v-gold)}
.dv-premium-river .detail{border-top:1px dashed color-mix(in srgb,var(--_accent) 44%,transparent)}
.dv-premium-river .detail .row svg{color:var(--_v-gold2)}
.dv-premium-river .panel,.dv-premium-river .box{background:color-mix(in srgb,var(--_v-cream) 7%,transparent);
border:1px solid color-mix(in srgb,var(--_accent) 36%,transparent);border-radius:8px}
.dv-premium-river .panel h3,.dv-premium-river .errrow{color:var(--_v-gold-soft)}
.dv-premium-river .skel{background:color-mix(in srgb,var(--_v-cream) 10%,transparent)}
.dv-premium-river button{border-radius:4px;letter-spacing:.12em;text-transform:uppercase;font-size:.8125rem}
.dv-premium-river .btn-primary{background:var(--_accent);border-color:var(--_accent);color:var(--_v-ink)}
.dv-premium-river .btn-secondary{background:transparent;color:var(--_v-cream);border-color:color-mix(in srgb,var(--_accent) 55%,transparent)}
.dv-premium-river a.link,.dv-premium-river .btn-text{color:var(--_v-gold2)}
.dv-neo-brutal{background:var(--_v-paper);color:var(--_v-ink);border:3px solid var(--_v-ink);
border-radius:0;box-shadow:10px 10px 0 var(--_v-ink)}
.dv-neo-brutal legend{text-transform:uppercase;font-weight:900}
.dv-neo-brutal .note,.dv-neo-brutal .desc,.dv-neo-brutal .reason,.dv-neo-brutal .feeline,
.dv-neo-brutal .amt .alab,.dv-neo-brutal .amt .qual,.dv-neo-brutal .foot{color:color-mix(in srgb,var(--_v-ink) 72%,var(--_v-paper))}
.dv-neo-brutal .card{background:var(--_v-paper);border:3px solid var(--_v-ink);border-radius:0;
box-shadow:5px 5px 0 var(--_v-ink)}
.dv-neo-brutal .tile{border:3px solid var(--_v-ink);border-radius:0;background:var(--_v-yellow);color:var(--_v-ink)}
.dv-neo-brutal .card:nth-child(2) .tile{background:var(--_v-blue-soft)}
.dv-neo-brutal .card:nth-child(3) .tile{background:var(--_v-green-soft)}
.dv-neo-brutal .card:nth-child(4) .tile{background:var(--_v-pink-soft)}
.dv-neo-brutal .card:nth-child(5) .tile{background:var(--_v-lilac-soft)}
.dv-neo-brutal .card:nth-child(6) .tile{background:var(--_v-amber-soft)}
.dv-neo-brutal .card:nth-child(7) .tile{background:var(--_v-teal-soft)}
.dv-neo-brutal .card:nth-child(8) .tile{background:var(--_v-peach-soft)}
.dv-neo-brutal .lab{text-transform:uppercase;font-size:.875rem;letter-spacing:.03em}
.dv-neo-brutal .card[data-selected="true"]{background:var(--_v-yellow);border-color:var(--_v-ink);
box-shadow:7px 7px 0 var(--_v-ink)}
.dv-neo-brutal .card[data-selected="true"] .tile{background:var(--_v-pink);color:var(--_v-paper);transform:rotate(-3deg)}
.dv-neo-brutal .amt .fig{text-transform:uppercase}
.dv-neo-brutal .dot{border:3px solid var(--_v-ink);border-radius:0;background:var(--_v-paper)}
.dv-neo-brutal .dot::after{border-radius:0;background:var(--_v-pink)}
.dv-neo-brutal .card[data-selected="true"] .dot{border-color:var(--_v-ink);box-shadow:none}
.dv-neo-brutal .detail{border-top:3px solid var(--_v-ink)}
.dv-neo-brutal .detail .row svg{color:var(--_v-ink)}
.dv-neo-brutal .panel,.dv-neo-brutal .box,.dv-neo-brutal .skel{background:var(--_v-rose-pale);
border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink)}
.dv-neo-brutal button{border:3px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-ink);
text-transform:uppercase;letter-spacing:.05em}
.dv-neo-brutal .btn-primary{background:var(--_v-ink);color:var(--_v-yellow)}
.dv-neo-brutal .btn-secondary{background:var(--_v-paper);color:var(--_v-ink)}
.dv-neo-brutal a.link,.dv-neo-brutal .btn-text{color:var(--_v-pink)}
.dv-rickshaw-art{background:var(--_v-paper);color:var(--_text);
padding-block-start:calc(var(--_sp-6) + var(--_sp-5))}
.dv-rickshaw-art::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:14px;
background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_primary) 78px 104px)}
.dv-rickshaw-art legend{color:var(--_v-green-dark)}
.dv-rickshaw-art .card{background:radial-gradient(circle at 50% 0,var(--_v-gold-pale),var(--_v-paper) 72%);
border:3px dashed color-mix(in srgb,var(--_v-green) 52%,transparent);border-radius:20px}
.dv-rickshaw-art .tile{border-radius:50%;border:3px dashed var(--_v-red);
background:radial-gradient(circle at 50% 38%,var(--_v-gold-pale),var(--_v-gold-soft));color:var(--_v-green-dark)}
.dv-rickshaw-art .card[data-selected="true"]{background:var(--_v-red);border:3px solid var(--_v-red);
color:var(--_v-cream);box-shadow:0 16px 30px color-mix(in srgb,var(--_v-red) 36%,transparent)}
.dv-rickshaw-art .card[data-selected="true"] .tile{background:var(--_v-cream);border-color:var(--_v-cream);color:var(--_v-red)}
.dv-rickshaw-art .card[data-selected="true"] .desc,.dv-rickshaw-art .card[data-selected="true"] .feeline,
.dv-rickshaw-art .card[data-selected="true"] .feeline .am,.dv-rickshaw-art .card[data-selected="true"] .amt .alab,
.dv-rickshaw-art .card[data-selected="true"] .amt .qual{color:color-mix(in srgb,var(--_v-cream) 88%,var(--_v-red))}
.dv-rickshaw-art .amt .fig{color:var(--_v-red)}
.dv-rickshaw-art .card[data-selected="true"] .amt .fig{color:var(--_v-cream)}
.dv-rickshaw-art .dot{border:2px dashed var(--_v-green);background:var(--_v-paper)}
.dv-rickshaw-art .card[data-selected="true"] .dot{border-color:var(--_v-cream);box-shadow:none}
.dv-rickshaw-art .card[data-selected="true"] .dot::after{background:var(--_v-cream)}
.dv-rickshaw-art .detail{border-top:2px dashed color-mix(in srgb,var(--_v-cream) 70%,transparent)}
.dv-rickshaw-art .detail .row svg{color:var(--_v-gold-soft)}
.dv-rickshaw-art .panel,.dv-rickshaw-art .box{background:var(--_v-mint-pale);
border:2px dashed color-mix(in srgb,var(--_v-green) 48%,transparent)}
.dv-rickshaw-art .btn-primary{background:linear-gradient(135deg,var(--_v-green),var(--_v-green-dark));
border-color:var(--_v-green-dark);color:var(--_v-cream);border-radius:13px;box-shadow:0 5px 0 var(--_v-green-dark)}
.dv-rickshaw-art .btn-secondary{background:var(--_v-paper);border:2px dashed var(--_v-green);color:var(--_v-green-dark)}
.dv-rickshaw-art a.link,.dv-rickshaw-art .btn-text{color:var(--_v-red)}
.dv-swiss-grid{background:var(--_v-paper);color:var(--_v-ink);border-radius:0;
border-block-start:6px solid var(--_v-ink);box-shadow:none}
.dv-swiss-grid legend{font-size:1.5rem;letter-spacing:-.04em}
.dv-swiss-grid .note,.dv-swiss-grid .desc,.dv-swiss-grid .reason,.dv-swiss-grid .feeline,
.dv-swiss-grid .amt .qual,.dv-swiss-grid .foot{color:color-mix(in srgb,var(--_v-ink) 68%,var(--_v-paper))}
.dv-swiss-grid .list{gap:var(--_sp-2)}
.dv-swiss-grid .card{background:var(--_v-paper);border:0;border-block-end:2px solid var(--_v-grey);
border-inline-start:4px solid var(--_v-ink);border-radius:0}
.dv-swiss-grid .tile{border-radius:0;background:var(--_v-grey);color:var(--_v-ink)}
.dv-swiss-grid .lab{font-size:.8125rem;letter-spacing:.1em;text-transform:uppercase}
.dv-swiss-grid .amt .alab{letter-spacing:.12em;text-transform:uppercase;font-size:.6875rem}
.dv-swiss-grid .card[data-selected="true"]{background:var(--_v-grey);border-inline-start:8px solid var(--_v-swiss);
box-shadow:none}
.dv-swiss-grid .card[data-selected="true"] .tile{background:var(--_v-swiss);color:var(--_v-paper)}
.dv-swiss-grid .card[data-selected="true"] .lab,.dv-swiss-grid .amt .fig{color:var(--_v-swiss)}
.dv-swiss-grid .dot{border:2px solid var(--_v-ink);border-radius:0;background:var(--_v-paper)}
.dv-swiss-grid .dot::after{border-radius:0;background:var(--_v-swiss)}
.dv-swiss-grid .card[data-selected="true"] .dot{border-color:var(--_v-swiss);box-shadow:none}
.dv-swiss-grid .detail{border-top:2px solid var(--_v-ink)}
.dv-swiss-grid .detail .row svg{color:var(--_v-swiss)}
.dv-swiss-grid .panel,.dv-swiss-grid .box,.dv-swiss-grid .skel{background:var(--_v-grey);
border:0;border-block-start:4px solid var(--_v-swiss);border-radius:0}
.dv-swiss-grid button{border-radius:0;letter-spacing:.1em;text-transform:uppercase;font-size:.8125rem}
.dv-swiss-grid .btn-primary{background:var(--_v-swiss);border-color:var(--_v-swiss);color:var(--_v-paper)}
.dv-swiss-grid .btn-secondary{background:var(--_v-paper);border:2px solid var(--_v-ink);color:var(--_v-ink)}
.dv-swiss-grid a.link,.dv-swiss-grid .btn-text{color:var(--_v-swiss)}
.dv-night-market{background:linear-gradient(165deg,var(--_v-indigo),var(--_v-night) 62%);
color:var(--_v-cream);border-radius:26px;
box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 46%,transparent),0 24px 52px color-mix(in srgb,var(--_v-ink) 72%,transparent)}
.dv-night-market legend{background:linear-gradient(90deg,var(--_v-lilac),var(--_v-magenta));
-webkit-background-clip:text;background-clip:text;color:transparent}
.dv-night-market .note,.dv-night-market .desc,.dv-night-market .reason,.dv-night-market .feeline,
.dv-night-market .amt .alab,.dv-night-market .amt .qual,.dv-night-market .foot{
color:color-mix(in srgb,var(--_v-cream) 70%,var(--_v-violet))}
.dv-night-market .feeline .am{color:var(--_v-cream)}
.dv-night-market .card{background:color-mix(in srgb,var(--_v-paper) 6%,transparent);
border:1px solid color-mix(in srgb,var(--_v-lilac) 34%,transparent);border-radius:20px}
.dv-night-market .tile{border-radius:18px;background:var(--_v-indigo);color:var(--_v-lilac);
border:1px solid color-mix(in srgb,var(--_v-lilac) 40%,transparent)}
.dv-night-market .card[data-selected="true"]{background:linear-gradient(145deg,var(--_v-violet),var(--_v-magenta));
border-color:transparent;color:var(--_v-cream);
box-shadow:0 18px 36px color-mix(in srgb,var(--_v-magenta) 42%,transparent)}
.dv-night-market .card[data-selected="true"] .tile{background:color-mix(in srgb,var(--_v-paper) 16%,transparent);
border-color:transparent;color:var(--_v-cream)}
.dv-night-market .card[data-selected="true"] .desc,.dv-night-market .card[data-selected="true"] .feeline,
.dv-night-market .card[data-selected="true"] .amt .alab,.dv-night-market .card[data-selected="true"] .amt .qual{
color:color-mix(in srgb,var(--_v-cream) 86%,var(--_v-violet))}
.dv-night-market .amt .fig{color:var(--_v-pink-soft)}
.dv-night-market .card[data-selected="true"] .amt .fig{color:var(--_v-cream)}
.dv-night-market .dot{background:transparent;border-color:var(--_v-lilac)}
.dv-night-market .card[data-selected="true"] .dot{border-color:var(--_v-cream);box-shadow:none}
.dv-night-market .card[data-selected="true"] .dot::after{background:var(--_v-cream)}
.dv-night-market .detail{border-top:1px dashed color-mix(in srgb,var(--_v-cream) 52%,transparent)}
.dv-night-market .detail .row svg{color:var(--_v-pink-soft)}
.dv-night-market .panel,.dv-night-market .box{background:var(--_v-indigo);
border:1px solid color-mix(in srgb,var(--_v-violet) 44%,transparent)}
.dv-night-market .panel h3,.dv-night-market .errrow{color:var(--_v-pink-soft)}
.dv-night-market .skel{background:var(--_v-indigo)}
.dv-night-market .btn-primary{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));
border-color:transparent;color:var(--_v-cream);
box-shadow:0 14px 30px color-mix(in srgb,var(--_v-magenta) 38%,transparent)}
.dv-night-market .btn-secondary{background:transparent;color:var(--_v-cream);border-color:var(--_v-lilac)}
.dv-night-market a.link,.dv-night-market .btn-text{color:var(--_v-lilac)}
.dv-deal-machine{background:var(--_v-cream2);color:var(--_v-ink);border-radius:12px;
border:2px solid var(--_v-sand)}
.dv-deal-machine legend{color:var(--_v-orange);text-transform:uppercase;letter-spacing:.02em}
.dv-deal-machine .note,.dv-deal-machine .desc,.dv-deal-machine .reason,.dv-deal-machine .feeline,
.dv-deal-machine .amt .qual,.dv-deal-machine .foot{color:color-mix(in srgb,var(--_v-ink) 68%,var(--_v-cream2))}
.dv-deal-machine .list{gap:var(--_sp-3)}
.dv-deal-machine .main{padding:var(--_sp-4) var(--_sp-5)}
.dv-deal-machine .card{background:linear-gradient(160deg,var(--_v-paper),var(--_v-sand2));
border:2px solid var(--_v-sand);border-radius:14px}
.dv-deal-machine .tile{inline-size:46px;block-size:46px;border-radius:14px;
background:linear-gradient(150deg,var(--_v-sand),var(--_v-orange2));color:var(--_v-paper)}
.dv-deal-machine .split{display:inline-block;inline-size:fit-content;padding:var(--_sp-1) var(--_sp-3);
border-radius:999px;background:var(--_v-sand);color:var(--_v-ink)}
.dv-deal-machine .amt .alab{color:var(--_v-orange);font-weight:800;letter-spacing:.08em;text-transform:uppercase}
.dv-deal-machine .card[data-selected="true"]{border-color:var(--_v-orange);
outline:3px solid var(--_v-orange);outline-offset:2px;
box-shadow:0 12px 24px color-mix(in srgb,var(--_v-orange) 30%,transparent)}
.dv-deal-machine .card[data-selected="true"] .tile{background:linear-gradient(150deg,var(--_v-orange2),var(--_v-orange))}
.dv-deal-machine .amt .fig{color:var(--_v-orange);font-size:1.375rem}
.dv-deal-machine .dot{border:2px solid var(--_v-orange);background:var(--_v-paper)}
.dv-deal-machine .card[data-selected="true"] .dot{border-color:var(--_v-orange);box-shadow:inset 0 0 0 1px var(--_v-orange)}
.dv-deal-machine .card[data-selected="true"] .dot::after{background:var(--_v-orange)}
.dv-deal-machine .detail{border-top:2px dashed var(--_v-sand)}
.dv-deal-machine .detail .row svg{color:var(--_v-orange)}
.dv-deal-machine .panel,.dv-deal-machine .box{background:var(--_v-sand2);border:2px solid var(--_v-sand)}
.dv-deal-machine .skel{background:var(--_v-sand2)}
.dv-deal-machine button{border-radius:9px;text-transform:uppercase;letter-spacing:.04em}
.dv-deal-machine .btn-primary{background:linear-gradient(135deg,var(--_v-orange2),var(--_v-orange));
border-color:var(--_v-orange);color:var(--_v-paper)}
.dv-deal-machine .btn-secondary{background:var(--_v-paper);border-color:var(--_v-orange);color:var(--_v-orange)}
.dv-deal-machine a.link,.dv-deal-machine .btn-text{color:var(--_v-orange)}
.dv-soft-clay{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border-radius:32px}
.dv-soft-clay legend{color:var(--_v-clay-ink)}
.dv-soft-clay .note,.dv-soft-clay .desc,.dv-soft-clay .reason,.dv-soft-clay .feeline,
.dv-soft-clay .amt .alab,.dv-soft-clay .amt .qual,.dv-soft-clay .foot{
color:color-mix(in srgb,var(--_v-clay-ink) 70%,var(--_v-clay-bg))}
.dv-soft-clay .feeline .am{color:var(--_v-clay-ink)}
.dv-soft-clay .card{background:linear-gradient(150deg,var(--_v-paper),var(--_v-clay-pale));
border:0;border-radius:26px;
box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-paper) 64%,transparent),inset 0 -10px 18px color-mix(in srgb,var(--_v-clay) 14%,transparent),0 14px 28px color-mix(in srgb,var(--_v-clay) 16%,transparent)}
.dv-soft-clay .tile{border-radius:20px;background:linear-gradient(150deg,var(--_v-clay-pale),var(--_v-clay-soft));
color:var(--_v-clay);
box-shadow:inset 0 6px 12px color-mix(in srgb,var(--_v-paper) 60%,transparent),inset 0 -8px 14px color-mix(in srgb,var(--_v-clay) 18%,transparent)}
.dv-soft-clay .card[data-selected="true"]{background:linear-gradient(150deg,var(--_v-clay-ink),color-mix(in srgb,var(--_v-clay-ink) 76%,var(--_v-clay)));
color:var(--_v-clay-bg);box-shadow:0 18px 34px color-mix(in srgb,var(--_v-clay-ink) 34%,transparent)}
.dv-soft-clay .card[data-selected="true"] .tile{background:var(--_v-clay);color:var(--_v-clay-bg);box-shadow:none}
.dv-soft-clay .card[data-selected="true"] .desc,.dv-soft-clay .card[data-selected="true"] .feeline,
.dv-soft-clay .card[data-selected="true"] .feeline .am,.dv-soft-clay .card[data-selected="true"] .amt .alab,
.dv-soft-clay .card[data-selected="true"] .amt .qual{color:color-mix(in srgb,var(--_v-clay-bg) 82%,var(--_v-clay))}
.dv-soft-clay .amt .fig{color:var(--_v-clay)}
.dv-soft-clay .card[data-selected="true"] .amt .fig{color:var(--_v-clay-soft)}
.dv-soft-clay .dot{border:2px solid var(--_v-clay-soft);background:var(--_v-paper)}
.dv-soft-clay .card[data-selected="true"] .dot{border-color:var(--_v-clay-soft);box-shadow:none}
.dv-soft-clay .card[data-selected="true"] .dot::after{background:var(--_v-clay)}
.dv-soft-clay .detail{border-top:2px dashed color-mix(in srgb,var(--_v-clay-bg) 46%,transparent)}
.dv-soft-clay .detail .row svg{color:var(--_v-clay-soft)}
.dv-soft-clay .panel,.dv-soft-clay .box{background:var(--_v-clay-pale);border:0;border-radius:24px}
.dv-soft-clay .skel{background:var(--_v-clay-pale);border-radius:24px}
.dv-soft-clay .btn-primary{background:var(--_v-clay-ink);border-color:var(--_v-clay-ink);color:var(--_v-clay-bg);
box-shadow:0 14px 28px color-mix(in srgb,var(--_v-clay-ink) 32%,transparent)}
.dv-soft-clay .btn-secondary{background:var(--_v-paper);border-color:transparent;color:var(--_v-clay);
box-shadow:0 10px 20px color-mix(in srgb,var(--_v-clay) 18%,transparent)}
.dv-soft-clay a.link,.dv-soft-clay .btn-text{color:var(--_v-clay)}
@media(prefers-reduced-motion:reduce){
:host{--_duration-1:0ms;--_duration-2:0ms}
.skel::after,.spin,.panel{animation:none}.dot::after{transition:none}
.dv .card{transition:none}.dv .card:hover{}
.dv-neo-brutal .card[data-selected="true"] .tile{transform:none}}
:host([motion="reduce"]){--_duration-1:0ms;--_duration-2:0ms}
:host([motion="reduce"]) .skel::after,:host([motion="reduce"]) .spin,
:host([motion="reduce"]) .panel{animation:none}
:host([motion="reduce"]) .dv .card{transition:none}
:host([motion="reduce"]) .dv .card:hover{}
@media(forced-colors:active){
.card,.panel,.box,.tile{background:Canvas;color:CanvasText;border:1.5px solid ButtonText}
.card[data-selected="true"]{border:2px solid Highlight;box-shadow:none}
.card[data-disabled="true"]{color:GrayText;border-color:GrayText}
.lab,.split,.desc,.reason,.feeline,.feeline .am,.amt .fig,.amt .alab,
.panel h3,.panel p,.foot,.note{color:CanvasText}
.card[data-disabled="true"] .lab,.card[data-disabled="true"] .reason{color:GrayText}
.dot{border-color:FieldText;background:Canvas}
.card[data-selected="true"] .dot{border-color:Highlight}
.card[data-selected="true"] .dot::after{background:Highlight}
.btn-primary,.btn-secondary{background:ButtonFace;color:ButtonText;border:1.5px solid ButtonText}
a.link{color:LinkText}
.card:has(>label>span>input:focus-visible),button:focus-visible,a.link:focus-visible{
outline:3px solid Highlight;outline-offset:2px;box-shadow:none}
.skel{background:Canvas;border:1px solid CanvasText}.skel::after{display:none}
fieldset.dv{background:Canvas;color:CanvasText;border:1px solid CanvasText;box-shadow:none}
fieldset.dv::before{display:none}
.dv .card,.dv .panel,.dv .box,.dv .tile,.dv .skel{background:Canvas;color:CanvasText;
border:1.5px solid ButtonText;box-shadow:none}
.dv .card[data-selected="true"]{border:2px solid Highlight;box-shadow:none;outline:1px solid CanvasText}
.dv legend,.dv .lab,.dv .split,.dv .desc,.dv .reason,.dv .feeline,.dv .feeline .am,
.dv .amt .fig,.dv .amt .alab,.dv .amt .qual,.dv .panel h3,.dv .panel p,.dv .foot,
.dv .note,.dv .errrow{background:none;color:CanvasText}
.dv .card[data-disabled="true"]{color:GrayText;border-color:GrayText;opacity:1}
.dv .dot{background:Canvas;border-color:FieldText;box-shadow:none}
.dv .card[data-selected="true"] .dot{border-color:Highlight;box-shadow:none}
.dv .card[data-selected="true"] .dot::after{background:Highlight}
.dv .btn-primary,.dv .btn-secondary{background:ButtonFace;color:ButtonText;
border:1.5px solid ButtonText;box-shadow:none}
.dv .btn-text{color:ButtonText}.dv a.link{color:LinkText}
.dv .detail{border-top:1px solid CanvasText}.dv .detail .row svg{color:CanvasText}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
`;
const camel = (a) => a.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const txt = (v) => typeof v === "string" && v.trim() ? v.trim() : null;
const poisha = (v) => {
  if (typeof v === "number") return Number.isSafeInteger(v) && v >= 0 ? v : null;
  if (typeof v === "string" && /^[0-9]+$/.test(v) && Number.isSafeInteger(+v)) return +v;
  return null;
};
const count = (v) => {
  const n = poisha(v);
  return n !== null && n >= 1 && n <= 360 ? n : null;
};
function parseDate(v) {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  const [y, m, d] = v.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d
    ? { y, m, d } : null;
}
function parseOffset(v) {
  if (typeof v !== "string" ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:\d{2})$/.test(v)) return null;
  const t = Date.parse(v);
  return Number.isNaN(t) ? null : t;
}
const MO = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function hrefOk(v, tel) {
  if (!v || typeof v !== "string" || v !== v.trim() || v.startsWith("//")) return null;
  if (v.startsWith("https://") || v.startsWith("http://") || v.startsWith("/") ||
      v.startsWith("./") || v.startsWith("../") || v.startsWith("#")) return v;
  if (tel && v.startsWith("tel:")) return v;
  return null;
}
class BzPaymentPicker extends HTMLElement {
  static formAssociated = true;
  static get observedAttributes() { return ATTRS; }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    try { this._internals = this.attachInternals(); } catch { this._internals = null; }
    this._methods = undefined; this._strings = null; this._built = false;
    this._cards = new Map(); this._sigs = {}; this._sel = undefined;
    this._formDisabled = false; this._emiOpen = new Set();
    this._errSent = new Set(); this._lastGood = new Map();
    this._prevStatus = null; this._prevChecking = false;
    this._prevSelSig = null; this._announceTimer = null;
    this._invalidDismissed = false;
    for (const p of [...ATTRS.map(camel), "strings"])
      if (p !== "lang" && Object.prototype.hasOwnProperty.call(this, p)) {
        const v = this[p]; delete this[p]; this[p] = v;
      }
  }
  connectedCallback() { this._watchOffscreen(); this._build(); this._render(); }
  disconnectedCallback() { clearTimeout(this._announceTimer); this._io?.disconnect(); this._io = null; }
  _watchOffscreen() {
    if (this._io || typeof IntersectionObserver === "undefined") return;
    this._io = new IntersectionObserver(([e]) =>
      this.toggleAttribute("data-bz-offscreen", !e.isIntersecting));
    this._io.observe(this);
  }
  attributeChangedCallback(name) {
    if (name === "value") this._sel = undefined;
    if (name === "invalid") this._invalidDismissed = false;
    if (this._built) this._render();
  }
  formDisabledCallback(d) { this._formDisabled = !!d; if (this._built) this._render(); }
  formResetCallback() { this._sel = undefined; if (this._built) this._render(); }
  formStateRestoreCallback() { if (this._built) this._render(); }
  get methods() {
    if (this._methods !== undefined) return this._methods;
    const raw = this.getAttribute("methods");
    if (raw === null) return null;
    try { return JSON.parse(raw); } catch { return null; }
  }
  set methods(v) { this._methods = v ?? null; if (this._built) this._render(); }
  get strings() { return this._strings; }
  set strings(v) { this._strings = isObj(v) ? v : null; if (this._built) this._render(); }
  _build() {
    if (this._built) return;
    this._built = true;
    this.shadowRoot.innerHTML = `<style>${CSS}</style>
<fieldset id="fs"><legend id="legend"></legend>
<p class="note" id="fallback" hidden></p>
<div id="hintwrap"><slot name="hint"></slot></div>
<div id="panel"></div><div id="body"></div>
<div class="list" id="list"></div>
<div id="errrow"></div><p class="foot" id="foot" hidden></p>
<slot name="footnote-extra"></slot></fieldset>
<p class="vh" role="status" aria-live="polite" id="live"></p>
<p class="vh" role="alert" aria-live="assertive" id="alert"></p>`;
    this.$ = {};
    for (const el of this.shadowRoot.querySelectorAll("[id]")) this.$[el.id] = el;
    const list = this.$.list;
    list.addEventListener("click", (e) => this._click(e));
    list.addEventListener("change", (e) => this._change(e));
    list.addEventListener("keydown", (e) => this._keydown(e));
    list.addEventListener("focusin", (e) => {
      const r = e.target.closest("input.radio");
      if (r) for (const x of list.querySelectorAll("input.radio"))
        x.tabIndex = x === r ? 0 : -1;
    });
    this.$.panel.addEventListener("click", (e) => this._panelClick(e));
    this.$.body.addEventListener("click", (e) => {
      if (e.target.closest("[data-retry]") && !this._inert())
        this._emit("bz-payment-retry", {});
    });
  }
  _emit(name, detail, cancelable) {
    return this.dispatchEvent(new CustomEvent(name,
      { bubbles: true, composed: true, cancelable: !!cancelable, detail }));
  }
  _locale() { return bzLocale(this); }
  _tpl(key) {
    let tpl = STRINGS.en[key] || key;
    const o = this._strings?.[key];
    if (typeof o === "string") {
      const ph = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
      if (ph(o) === ph(tpl)) tpl = o;
    } else if (this._locale() === "bn" && BN_REVIEWED && STRINGS.bn?.[key]) tpl = STRINGS.bn[key];
    return tpl;
  }
  _t(key, vars = {}) {
    return this._tpl(key).replace(/\{(\w+)\}/g, (_, x) => vars[x] ?? "");
  }
  /* HTML form: template text and plain vars escaped, money vars raw. */
  _h(key, vars = {}, raw = []) {
    return this._tpl(key).split(/(\{\w+\})/g).map((part) => {
      const m = part.match(/^\{(\w+)\}$/);
      if (!m) return esc(part);
      const v = vars[m[1]] ?? "";
      return raw.includes(m[1]) ? v : esc(v);
    }).join("");
  }
  _sys(cls) { return bzSys(this, cls, this._locale()); }
  _money(p, col) {
    return `<bdi class="am"><span class="tk" aria-hidden="true">৳</span>${bzMoney(p, this._sys("M"), col)}</bdi>`;
  }
  _words(p, col) {
    return this._t("takaAmount", { amount: bzMoney(p, this._sys("M"), col) });
  }
  _dateWords(d) {
    return `${bzDig(d.d, this._sys("P"))} ${MO[d.m - 1]} ${bzDig(d.y, this._sys("P"))}`;
  }
  _dhaka(t, withTime) {
    const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB",
      { timeZone: "Asia/Dhaka", year: "numeric", month: "numeric", day: "numeric",
        hour: "numeric", minute: "2-digit", hour12: true })
      .formatToParts(new Date(t)).map((x) => [x.type, x.value]));
    let s = `${bzDig(+parts.day, this._sys("P"))} ${MO[+parts.month - 1]} ${bzDig(+parts.year, this._sys("P"))}`;
    if (withTime)
      s += `, ${bzDig(parts.hour, this._sys("P"))}:${bzDig(parts.minute, this._sys("P"))} ${String(parts.dayPeriod).toLowerCase()}`;
    return s;
  }
  _inert() { return this.hasAttribute("disabled") || this._formDisabled; }
  _status() {
    const raw = this.getAttribute("status");
    if (raw === null || raw === "") return "idle";
    if (!STATUSES.includes(raw)) return "pending-unknown";
    if (raw === "failed") {
      const ms = this.getAttribute("money-state");
      if (!MONEY_STATES.includes(ms) || ms === "unknown") return "pending-unknown";
    }
    return raw;
  }
  _locked(status) {
    if (["starting", "awaiting-provider", "pending-unknown", "succeeded"].includes(status))
      return true;
    if (status === "failed")
      return this.getAttribute("money-state") === "charged-refund-pending";
    return false;
  }
  _selectedValue() {
    if (this._sel !== undefined) return this._sel;
    const v = this.getAttribute("value");
    return v ? v : null;
  }
  _error(code, value) {
    const sig = code + "|" + (value ?? "");
    if (this._errSent.has(sig)) return;
    this._errSent.add(sig);
    const detail = { code };
    if (value != null) detail.value = value;
    this._emit("bz-payment-error", detail);
  }
  /* Validate one host method. Returns normalized record or
     { invalid:true, code, value, label, kind } — figures of a broken
     card never render. Reconciliation only; nothing is derived. */
  _validate(raw) {
    const bad = (code) => ({ invalid: true, code,
      value: isObj(raw) && typeof raw.value === "string" && raw.value ? raw.value : null,
      label: isObj(raw) ? txt(raw.label) : null,
      kind: isObj(raw) && KINDS.includes(raw.kind) ? raw.kind : null });
    if (!isObj(raw) || typeof raw.value !== "string" || !raw.value.trim() || /\s/.test(raw.value)) return bad("invalid-method");
    if (!KINDS.includes(raw.kind)) return bad("unknown-kind");
    const label = txt(raw.label);
    if (!label) return bad("invalid-method");
    const feeState = raw.feeState;
    if (!["exact", "none", "pending", "range"].includes(feeState)) return bad("invalid-method");
    if (raw.feeChargedBy != null && !CHARGERS[raw.feeChargedBy]) return bad("invalid-method");
    if (raw.handoffKind != null &&
        !["redirect", "app-switch", "payment-request"].includes(raw.handoffKind))
      return bad("invalid-method");
    if (raw.disabledReasonKind != null && !DISABLED_KINDS.includes(raw.disabledReasonKind))
      return bad("invalid-method");
    const base = poisha(raw.baseTotalPoisha);
    if (base === null) return bad("invalid-method");
    const m = { value: raw.value, kind: raw.kind, label,
      description: txt(raw.description), feeState, base,
      feeChargedBy: raw.feeChargedBy || null,
      feePendingReason: txt(raw.feePendingReason),
      disabled: raw.disabled === true,
      disabledReason: txt(raw.disabledReason),
      providerLabel: txt(raw.providerLabel), gatewayLabel: txt(raw.gatewayLabel),
      handoffKind: raw.handoffKind || null,
      accountMaskLabel: txt(raw.accountMaskLabel),
      refundDestinationLabel: txt(raw.refundDestinationLabel),
      raw };
    if (m.disabled && !m.disabledReason) return bad("invalid-method");
    /* Fee reconciliation. */
    if (feeState === "exact") {
      m.fee = poisha(raw.feePoisha); m.total = poisha(raw.totalPoisha);
      if (!m.fee || m.total === null) return bad("invalid-method");
      if (base + m.fee !== m.total) return bad("reconciliation-failed");
    } else if (feeState === "none") {
      m.fee = poisha(raw.feePoisha); m.total = poisha(raw.totalPoisha);
      if (m.fee !== 0 || m.total === null) return bad("invalid-method");
      if (base !== m.total) return bad("reconciliation-failed");
    } else if (feeState === "pending") {
      if (raw.feePoisha != null) return bad("invalid-method");
      if (raw.totalPoisha != null && poisha(raw.totalPoisha) !== base)
        return bad("reconciliation-failed");
      m.total = null;
    } else {
      m.feeMin = poisha(raw.feeMinPoisha); m.feeMax = poisha(raw.feeMaxPoisha);
      m.totalMin = poisha(raw.totalMinPoisha); m.totalMax = poisha(raw.totalMaxPoisha);
      if (!m.feeMin || m.feeMax === null || m.feeMax <= m.feeMin ||
          m.totalMin === null || m.totalMax === null) return bad("invalid-method");
      if (base + m.feeMin !== m.totalMin || base + m.feeMax !== m.totalMax)
        return bad("reconciliation-failed");
      m.total = null;
    }
    /* Effective total for bucket checks: exact total, base before a
       pending fee, or the range span. */
    const effLo = feeState === "range" ? m.totalMin : (m.total ?? base);
    const effHi = feeState === "range" ? m.totalMax : effLo;
    m.effLo = effLo; m.effHi = effHi;
    const bucket = (v) => v == null ? null : poisha(v);
    m.payNow = bucket(raw.payNowPoisha);
    m.due = bucket(raw.dueOnDeliveryPoisha);
    m.later = bucket(raw.laterPoisha);
    if ((raw.payNowPoisha != null && m.payNow === null) ||
        (raw.dueOnDeliveryPoisha != null && m.due === null) ||
        (raw.laterPoisha != null && m.later === null)) return bad("invalid-method");
    const inSpan = (n) => n >= effLo && n <= effHi;
    if (m.kind === "cod") {
      if (m.payNow === null || m.due === null) return bad("invalid-method");
      if (m.later) return bad("reconciliation-failed");
      if (!inSpan(m.payNow + m.due)) return bad("reconciliation-failed");
      m.advanceReason = txt(raw.advanceReason);
      m.advanceRefundTerms = txt(raw.advanceRefundTerms);
      m.inspectionTerms = txt(raw.inspectionTerms);
      m.advanceMethodLabel = txt(raw.advanceMethodLabel);
      if (m.payNow > 0 && (!m.advanceReason || !m.advanceRefundTerms))
        return bad("missing-terms");
      if (raw.parcelDues != null) {
        if (!Array.isArray(raw.parcelDues) || !raw.parcelDues.length)
          return bad("invalid-method");
        m.parcelDues = [];
        let sum = 0;
        for (const p of raw.parcelDues) {
          const amt = isObj(p) ? poisha(p.duePoisha) : null;
          if (!isObj(p) || !txt(p.label) || amt === null) return bad("invalid-method");
          m.parcelDues.push({ label: txt(p.label), amount: amt }); sum += amt;
        }
        if (sum !== m.due) return bad("reconciliation-failed");
      }
    } else if (m.kind === "wallet") {
      m.balance = poisha(raw.balancePoisha);
      m.applied = poisha(raw.appliedPoisha);
      m.remainder = poisha(raw.remainderPoisha);
      m.remainderMethodLabel = txt(raw.remainderMethodLabel);
      if (m.balance === null || m.applied === null || m.remainder === null)
        return bad("invalid-method");
      if (m.applied > m.balance) return bad("reconciliation-failed");
      if (!inSpan(m.applied + m.remainder)) return bad("reconciliation-failed");
      if (m.payNow !== null && !inSpan(m.payNow)) return bad("reconciliation-failed");
      m.balanceExpiresAt = raw.balanceExpiresAt == null ? null : parseDate(raw.balanceExpiresAt);
      if (raw.balanceExpiresAt != null && !m.balanceExpiresAt) return bad("invalid-method");
      if (m.remainder > 0 && !m.remainderMethodLabel && !m.disabled) {
        /* A split with an unnamed remainder is a hole: disable with
           the balance reason instead of presenting it. */
        m.disabled = true; m.walletShort = true;
      }
    } else if (m.kind === "emi") {
      m.instalment = poisha(raw.instalmentPoisha);
      m.instalmentCount = count(raw.instalmentCount);
      m.tenureMonths = count(raw.tenureMonths);
      m.totalPayable = poisha(raw.totalPayablePoisha);
      m.cashPrice = poisha(raw.cashPricePoisha);
      m.extraCost = poisha(raw.extraCostPoisha);
      m.lenderLabel = txt(raw.lenderLabel);
      if (!m.instalment || !m.instalmentCount || !m.tenureMonths ||
          m.totalPayable === null || m.cashPrice === null ||
          m.extraCost === null || !m.lenderLabel) return bad("missing-terms");
      if (m.cashPrice !== base) return bad("reconciliation-failed");
      if (m.extraCost !== m.totalPayable - m.cashPrice || m.extraCost < 0)
        return bad("reconciliation-failed");
      if (feeState === "exact" && m.fee > m.extraCost)
        return bad("reconciliation-failed");
      m.schedule = null;
      if (raw.instalmentSchedule != null) {
        if (!Array.isArray(raw.instalmentSchedule) ||
            raw.instalmentSchedule.length !== m.instalmentCount)
          return bad("invalid-method");
        m.schedule = []; let sum = 0;
        for (const s of raw.instalmentSchedule) {
          const amt = isObj(s) ? poisha(s.amountPoisha) : null;
          if (!isObj(s) || !txt(s.label) || amt === null) return bad("invalid-method");
          const dueAt = s.dueAt == null ? null
            : parseDate(s.dueAt) || (parseOffset(s.dueAt) !== null
              ? { t: parseOffset(s.dueAt) } : null);
          if (s.dueAt != null && !dueAt) return bad("invalid-method");
          m.schedule.push({ label: txt(s.label), amount: amt, dueAt }); sum += amt;
        }
        if (sum !== m.totalPayable) return bad("reconciliation-failed");
      } else if (m.instalment * m.instalmentCount !== m.totalPayable)
        return bad("reconciliation-failed");
      if (m.payNow === null) return bad("invalid-method");
      if (m.payNow !== 0 && m.payNow !== m.instalment &&
          !(m.schedule && m.payNow === m.schedule[0].amount))
        return bad("reconciliation-failed");
      m.firstInstalmentNote = txt(raw.firstInstalmentNote);
      if (m.payNow === 0 && !m.firstInstalmentNote) return bad("missing-terms");
      if (m.later !== null && m.payNow + m.later !== m.totalPayable)
        return bad("reconciliation-failed");
      m.approvalNote = txt(raw.approvalNote);
      m.termsHref = hrefOk(raw.termsHref, false);
    } else {
      /* Prepaid handoff kinds: pay now is the total. */
      if (m.due || m.later) return bad("reconciliation-failed");
      if (m.payNow !== null && !inSpan(m.payNow)) return bad("reconciliation-failed");
      if (m.kind === "bank-transfer") {
        m.accountName = txt(raw.accountName);
        m.accountNameVerified = raw.accountNameVerified === true;
        m.settlementNote = txt(raw.settlementNote);
        m.paymentReference = txt(raw.paymentReference);
        m.payBy = raw.payBy == null ? null : parseDate(raw.payBy);
        if (raw.payBy != null && !m.payBy) return bad("invalid-method");
      }
    }
    if (raw.saving != null) {
      const s = raw.saving;
      const amt = isObj(s) ? poisha(s.amountPoisha) : null;
      if (!isObj(s) || !amt || !txt(s.instrumentLabel) || !txt(s.conditionNote))
        return bad("invalid-method");
      if (amt > effHi && m.kind !== "emi") return bad("reconciliation-failed");
      m.saving = { amount: amt, instrument: txt(s.instrumentLabel),
        condition: txt(s.conditionNote) };
    }
    /* Column-decimals rule: per card. */
    const amounts = [m.fee, m.feeMin, m.feeMax, m.total, m.totalMin, m.totalMax,
      m.payNow, m.due, m.balance, m.applied, m.remainder, m.instalment,
      m.totalPayable, m.cashPrice, m.extraCost, m.saving?.amount]
      .filter((n) => n != null);
    m.col = amounts.some((n) => n % 100 !== 0);
    return m;
  }
  _model() {
    let raw = this._methods;
    let malformed = false;
    if (raw === undefined) {
      const attr = this.getAttribute("methods");
      if (attr === null) raw = null;
      else { try { raw = JSON.parse(attr); } catch { malformed = true; raw = null; } }
    }
    if (raw !== null && !Array.isArray(raw)) { malformed = true; raw = null; }
    const methods = [];
    let duplicate = null;
    if (Array.isArray(raw)) {
      const seen = new Set();
      for (const entry of raw) {
        const v = isObj(entry) && typeof entry.value === "string" ? entry.value : null;
        if (v && seen.has(v)) { duplicate = v; continue; }
        if (v) seen.add(v);
        methods.push(this._validate(entry));
      }
    }
    const status = this._status();
    const locked = this._locked(status);
    const selected = this._selectedValue();
    /* Mid-payment, figures must not change under the buyer: a selected
       card that stops reconciling keeps its last reconciled figures
       while the status panel stays authoritative. */
    for (let i = 0; i < methods.length; i++) {
      const m = methods[i];
      if (!m.invalid && m.value) this._lastGood.set(m.value, m);
      else if (m.invalid && m.value === selected && locked &&
               this._lastGood.has(m.value)) methods[i] = this._lastGood.get(m.value);
    }
    return { methods, malformed, duplicate, status, locked, selected,
      hasMethods: Array.isArray(raw), inert: this._inert() };
  }
  _charger(m) {
    return this._t(m.feeChargedBy ? CHARGERS[m.feeChargedBy] : "chargerNeutral");
  }
  /* fmt(poisha) -> HTML money or spoken words; same templates both. */
  _feeLine(m, fmt, html) {
    const wrap = (key, vars, rawKeys) =>
      html ? this._h(key, vars, rawKeys) : this._t(key, vars);
    if (m.kind === "emi") {
      return m.extraCost > 0
        ? wrap("emiFeeExtra", { extra: fmt(m.extraCost), total: fmt(m.totalPayable) },
            ["extra", "total"])
        : wrap("emiFeeNone", { total: fmt(m.totalPayable) }, ["total"]);
    }
    if (m.disabled && m.raw?.disabledReasonKind === "provider-down" &&
        m.feeState === "pending")
      return wrap("feeUnavailable", {}, []);
    if (m.feeState === "exact") {
      if (m.saving && m.saving.amount === m.fee)
        return wrap("feeWaived", { fee: fmt(m.fee), instrument: m.saving.instrument,
          total: fmt(m.total) }, ["fee", "total"]);
      return wrap("feeExact", { charger: this._charger(m), fee: fmt(m.fee),
        total: fmt(m.total) }, ["fee", "total"]);
    }
    if (m.feeState === "none")
      return wrap("feeNone", { total: fmt(m.total) }, ["total"]);
    if (m.feeState === "range")
      return wrap("feeRange", { min: fmt(m.feeMin), max: fmt(m.feeMax),
        totalMin: fmt(m.totalMin), totalMax: fmt(m.totalMax) },
        ["min", "max", "totalMin", "totalMax"]);
    return wrap("feePending", {
      reason: m.feePendingReason || this._t("feePendingDefaultReason"),
      total: fmt(m.base) }, ["total"]);
  }
  _splitLine(m, fmt, html) {
    const wrap = (key, vars, rawKeys) =>
      html ? this._h(key, vars, rawKeys) : this._t(key, vars);
    if (m.kind === "cod")
      return m.payNow > 0
        ? wrap("codAdvance", { advance: fmt(m.payNow), due: fmt(m.due) },
            ["advance", "due"])
        : wrap("codZero", { due: fmt(m.due) }, ["due"]);
    if (m.kind === "wallet") {
      if (m.walletShort)
        return wrap("walletShortDisabled", { balance: fmt(m.balance) }, ["balance"]);
      if (m.remainder > 0)
        return wrap("walletShort", { balance: fmt(m.applied),
          remainder: fmt(m.remainder), method: m.remainderMethodLabel },
          ["balance", "remainder"]);
      return wrap("walletCover", { balance: fmt(m.balance),
        remaining: fmt(m.balance - m.applied) }, ["balance", "remaining"]);
    }
    if (m.kind === "emi")
      return wrap("emiSplit", {
        count: bzCount(m.instalmentCount, this._sys("P")),
        instalment: fmt(m.instalment), total: fmt(m.totalPayable) },
        ["instalment", "total"]);
    return null;
  }
  _headline(m) {
    if (m.kind === "cod")
      return { label: this._t("payOnDelivery"), amount: m.due };
    if (m.kind === "emi")
      return { label: this._t(m.payNow > 0 ? "firstInstalment" : "monthly"),
        amount: m.instalment };
    if (m.kind === "bank-transfer" && m.payBy)
      return { label: this._t("payBy", { date: this._dateWords(m.payBy) }),
        amount: m.total, min: m.totalMin, max: m.totalMax };
    return { label: this._t("payNow"), amount: m.total,
      min: m.totalMin, max: m.totalMax,
      qual: m.feeState === "pending" ? this._t("totalBeforeFee") : null };
  }
  _provider(m) { return m.providerLabel || m.label; }
  _detailHTML(m) {
    const fmt = (p) => this._money(p, m.col);
    const lines = [];
    const p = (html) => lines.push(`<p>${html}</p>`);
    const host = (s) => p(`<bdi>${esc(s)}</bdi>`);
    if (m.kind === "cod") {
      lines.push(`<p><span class="row">${icon("cash-note", 18)}<span>${m.payNow > 0
        ? this._h("codDetailAdvance", { advance: fmt(m.payNow),
            reason: m.advanceReason, due: fmt(m.due) }, ["advance", "due"])
        : this._h("codDetailZero", { due: fmt(m.due) }, ["due"])}</span></span></p>`);
      if (m.payNow > 0) host(m.advanceRefundTerms);
      if (m.inspectionTerms) host(m.inspectionTerms);
      if (m.parcelDues) for (const d of m.parcelDues)
        p(this._h("parcelDue", { label: d.label, amount: fmt(d.amount) }, ["amount"]));
      if (m.payNow > 0 && m.advanceMethodLabel)
        p(this._h("advanceMethod", { method: m.advanceMethodLabel }, []));
    } else if (m.kind === "mobile-banking") {
      const provider = this._provider(m);
      const total = m.total ?? m.base;
      if (m.handoffKind === "redirect") p(this._h("redirectTo", { provider }, []));
      else if (m.handoffKind === "app-switch") p(this._h("appSwitch", { provider }, []));
      else if (m.handoffKind === "payment-request")
        p(this._h("paymentRequest", { total: fmt(total), provider }, ["total"]));
      else p(this._h("continueTo", { provider, total: fmt(total) }, ["total"]));
      p(`<strong>${esc(this._t(m.handoffKind === "payment-request"
        ? "trustMobileRequest" : "trustMobile", { provider }))}</strong>`);
      if (m.feeState === "exact")
        p(this._h("feeRestate", { charger: this._charger(m), fee: fmt(m.fee),
          provider, total: fmt(m.total) }, ["fee", "total"]));
      if (m.accountMaskLabel)
        p(this._h("accountHint", { label: m.accountMaskLabel }, []));
      if (m.refundDestinationLabel) host(m.refundDestinationLabel);
      else p(this._h("refundTo", { provider }, []));
    } else if (m.kind === "card") {
      p(m.gatewayLabel
        ? this._h("cardHandoff", { gateway: m.gatewayLabel }, [])
        : this._h("cardHandoffNeutral", {}, []));
      p(`<strong>${esc(m.gatewayLabel
        ? this._t("trustCard", { gateway: m.gatewayLabel })
        : this._t("trustCardNeutral"))}</strong>`);
      if (m.feeState === "exact")
        p(this._h("feeRestate", { charger: this._charger(m), fee: fmt(m.fee),
          provider: m.gatewayLabel || m.label, total: fmt(m.total) },
          ["fee", "total"]));
      if (m.refundDestinationLabel) host(m.refundDestinationLabel);
    } else if (m.kind === "bank-transfer") {
      if (m.accountName)
        p(this._h(m.accountNameVerified ? "bankVerified" : "bankCheckName",
          { name: m.accountName }, []));
      if (m.settlementNote) host(m.settlementNote);
      if (m.paymentReference)
        p(this._h("paymentReference", { ref: m.paymentReference }, [])
          .replace(esc(m.paymentReference),
            `<span class="mono">${esc(m.paymentReference)}</span>`));
      p(`<strong>${esc(this._t("trustBank"))}</strong>`);
      if (m.refundDestinationLabel) host(m.refundDestinationLabel);
    } else if (m.kind === "wallet") {
      p(this._h("walletDetail", { balance: fmt(m.balance),
        applied: fmt(m.applied) }, ["balance", "applied"]));
      if (m.remainder > 0 && m.remainderMethodLabel)
        p(this._h("walletShort", { balance: fmt(m.applied),
          remainder: fmt(m.remainder), method: m.remainderMethodLabel },
          ["balance", "remainder"]));
      if (m.balanceExpiresAt)
        p(this._h("walletExpiry", { date: this._dateWords(m.balanceExpiresAt) }, []));
      if (m.refundDestinationLabel) host(m.refundDestinationLabel);
      else p(`<span class="row">${icon("refund-arrow", 18)}<span>${esc(this._t("refundWallet"))}</span></span>`);
    } else if (m.kind === "emi") {
      p(this._h("emiDetail", {
        count: bzCount(m.instalmentCount, this._sys("P")),
        instalment: fmt(m.instalment),
        tenure: bzCount(m.tenureMonths, this._sys("P")),
        lender: m.lenderLabel }, ["instalment"]));
      p(m.extraCost > 0
        ? this._h("emiTotals", { total: fmt(m.totalPayable),
            cash: fmt(m.cashPrice), extra: fmt(m.extraCost) },
            ["total", "cash", "extra"])
        : this._h("emiNoExtra", { total: fmt(m.totalPayable),
            cash: fmt(m.cashPrice) }, ["total", "cash"]));
      if (m.firstInstalmentNote) host(m.firstInstalmentNote);
      if (m.approvalNote) host(m.approvalNote);
      const open = this._emiOpen.has(m.value);
      const rows = (m.schedule || Array.from({ length: m.instalmentCount },
        (_, i) => ({ label: String(i + 1), amount: m.instalment, dueAt: null })))
        .map((s) => `<tr><td><bdi>${esc(s.label)}</bdi></td><td>${
          s.dueAt ? esc(s.dueAt.t != null ? this._dhaka(s.dueAt.t, false)
            : this._dateWords(s.dueAt)) : ""}</td><td>${fmt(s.amount)}</td></tr>`)
        .join("");
      lines.push(`<p><button type="button" class="btn-text" data-emi="${esc(m.value)}"
        aria-expanded="${open}">${icon("calculator", 18)}${esc(this._t("emiBreakdown"))}${icon("chevron-down", 18)}</button></p>
        <div ${open ? "" : "hidden"}><table><thead><tr>
        <th>${esc(this._t("colInstalment"))}</th><th>${esc(this._t("colDue"))}</th>
        <th>${esc(this._t("colAmount"))}</th></tr></thead><tbody>${rows}</tbody></table></div>`);
      if (m.termsHref)
        lines.push(`<p><a class="link" href="${esc(m.termsHref)}">${esc(this._t("emiTerms"))}</a></p>`);
    }
    if (m.saving)
      lines.push(`<p><span class="row">${icon("coins", 18)}<span>${
        this._h("saving", { amount: fmt(m.saving.amount),
          instrument: m.saving.instrument, condition: m.saving.condition },
          ["amount"])}</span></span></p>`);
    return `<div class="detail" id="detail-${esc(m.value)}">${lines.join("")}</div>`;
  }
  _name(m, selected, model) {
    if (m.invalid)
      return this._t("nameDisabled", { label: m.label || this._t("unavailableTitle"),
        reason: m.code === "unknown-kind" ? this._t("unknownKindReason")
          : this._t("unavailableReason"), fee: "" }).replace(/\s+/g, " ").trim();
    const fmt = (p) => this._words(p, m.col);
    const fee = this._feeLine(m, fmt, false) + ".";
    const split = this._splitLine(m, fmt, false);
    let name = split
      ? this._t("nameCard", { label: m.label, split: split + ".", fee })
      : this._t("nameCardNoSplit", { label: m.label, fee });
    if (m.disabled)
      name = this._t("nameDisabled", { label: m.label,
        reason: m.walletShort
          ? this._t("walletShortDisabled", { balance: fmt(m.balance) })
          : m.disabledReason, fee });
    if (m.kind === "mobile-banking")
      name = this._t("nameTrust", { name, provider: this._provider(m) });
    if (selected && m.disabled)
      name += " " + this._t("noLongerAvailable");
    return name;
  }
  _cardHTML(m, model, tabbable) {
    const selected = model.selected != null && m.value === model.selected;
    const locked = model.locked || model.inert;
    const disabled = m.invalid || m.disabled;
    const name = this._name(m, selected, model);
    let inner;
    if (m.invalid) {
      inner = `<span class="txcol"><span class="lab"><bdi>${esc(m.label || this._t("unavailableTitle"))}</bdi></span>
        <span class="reason">${esc(m.code === "unknown-kind"
          ? this._t("unknownKindReason") : this._t("unavailableReason"))}</span></span>`;
    } else {
      const fmt = (p) => this._money(p, m.col);
      const split = this._splitLine(m, fmt, true);
      const head = this._headline(m);
      const fig = head.amount != null ? fmt(head.amount)
        : head.min != null ? `${fmt(head.min)} – ${fmt(head.max)}` : "";
      const reason = m.disabled
        ? `<span class="reason">${esc(m.walletShort
            ? this._t("walletShortDisabled", { balance: this._words(m.balance, m.col) })
            : m.disabledReason)}</span>` : "";
      inner = `<span class="txcol"><span class="lab"><bdi>${esc(m.label)}</bdi></span>
        ${split ? `<span class="split">${split}</span>` : ""}
        ${reason}
        ${m.description && !m.disabled ? `<span class="desc"><bdi>${esc(m.description)}</bdi></span>` : ""}
        ${selected && m.disabled ? `<span class="reason">${esc(this._t("noLongerAvailable"))}</span>` : ""}
        <span class="feeline">${this._feeLine(m, fmt, true)}</span></span>
        <span class="amt"><span class="alab">${esc(head.label)}</span>
        <span class="fig">${fig}</span>
        ${head.qual ? `<span class="qual">${esc(head.qual)}</span>` : ""}</span>`;
    }
    const iconKey = m.invalid && !m.kind ? "generic" : KIND_ICON[m.kind] || "generic";
    return `<label class="main">
      <span class="radio-wrap"><input class="radio" type="radio"
        name="${esc(this.getAttribute("name") || "payment-method")}"
        value="${esc(m.value ?? "")}" data-value="${esc(m.value ?? "")}"
        tabindex="${tabbable ? 0 : -1}" ${selected ? "checked" : ""}
        ${disabled || locked ? 'aria-disabled="true"' : ""}
        ${model.inert ? "disabled" : ""}
        aria-label="${esc(name)}"
        ${selected && !m.invalid ? `aria-describedby="detail-${esc(m.value)}"` : ""}>
        <span class="dot" aria-hidden="true"></span></span>
      <span class="tile">${icon(iconKey, 28)}</span>${inner}</label>
      ${selected && !m.invalid ? this._detailHTML(m) : ""}`;
  }
  _attempted(model) {
    return model.methods.find((m) => !m.invalid && m.value === model.selected) || null;
  }
  _panelHTML(model) {
    const status = model.status;
    if (status === "idle") return "";
    const m = this._attempted(model);
    const provider = m ? this._provider(m) : this._t("legend");
    const methodLabel = m ? m.label : this._t("legend");
    const totalP = m ? (m.kind === "emi" ? m.totalPayable : m.total) : null;
    const fmt = (p) => this._money(p, m ? m.col : false);
    const ref = txt(this.getAttribute("attempt-ref"));
    const checking = this.hasAttribute("checking");
    const inert = model.inert;
    let cls = "", glyph = "info-circle", heading = "", money = "", actions = "";
    const checkBtn = (label, big) =>
      `<button type="button" class="btn-primary${big ? " big" : ""}" data-check
        ${checking || inert ? 'aria-disabled="true"' : ""}>${
        checking ? icon("spinner-arc", 18) : ""}${esc(label)}</button>`;
    if (status === "starting") {
      glyph = "spinner-arc"; heading = this._t("stStarting");
      money = esc(this._t("stStartingMoney", { provider }));
    } else if (status === "awaiting-provider") {
      glyph = m ? KIND_ICON[m.kind] : "info-circle";
      heading = this._t("stAwaiting", { provider });
      money = totalP != null
        ? this._h("stAwaitingMoney", { total: fmt(totalP), provider }, ["total"])
        : esc(this._t("stAwaitingMoneyNoTotal", { provider }));
      actions = checkBtn(this._t("finishedPaying"), false);
      if (this.hasAttribute("can-cancel-attempt"))
        actions += `<button type="button" class="btn-secondary" data-cancel
          ${inert ? 'aria-disabled="true"' : ""}>${esc(this._t("cancelAttempt"))}</button>`;
    } else if (status === "pending-unknown") {
      cls = "warn"; glyph = "warning-triangle";
      heading = this._t("stUnknown"); money = esc(this._t("stUnknownMoney"));
      actions = checkBtn(this._t("checkStatus"), true);
      const support = hrefOk(this.getAttribute("support-href"), true);
      if (support)
        actions += `<a class="link" href="${esc(support)}">${esc(this._t("contactSupport"))}</a>
          <span>${esc(this._t("supportNeverAsk"))}</span>`;
    } else if (status === "failed") {
      cls = "bad"; glyph = "error-cross"; heading = this._t("stFailed");
      const ms = this.getAttribute("money-state");
      const dest = txt(this.getAttribute("refund-destination")) || provider;
      const reason = txt(this.getAttribute("failure-reason"));
      if (ms === "not-charged")
        money = esc(reason
          ? this._t("failNotChargedReason", { reason }) : this._t("failNotCharged"));
      else if (ms === "charged-refund-pending") {
        glyph = "refund-arrow";
        const exp = parseOffset(this.getAttribute("refund-expected-at"));
        money = totalP != null
          ? this._h(exp !== null ? "failRefundPendingBy" : "failRefundPending",
              { total: fmt(totalP), destination: dest,
                date: exp !== null ? this._dhaka(exp, false) : "" }, ["total"])
          : esc(this._t("failRefundPendingNoTotal", { destination: dest }));
        actions = checkBtn(this._t("checkRefund"), false);
      } else if (ms === "charged-refunded") {
        glyph = "refund-arrow";
        money = totalP != null
          ? this._h("failRefunded", { total: fmt(totalP), destination: dest }, ["total"])
          : esc(this._t("failRefundedNoTotal", { destination: dest }));
      }
    } else if (status === "succeeded") {
      cls = "good"; glyph = "check-disc"; heading = this._t("stSucceeded");
      money = totalP != null
        ? this._h(ref ? "stSucceededMoney" : "stSucceededNoRef",
            { total: fmt(totalP), method: methodLabel, ref: ref || "" }, ["total"])
        : esc(this._t("stSucceededNoTotal", { method: methodLabel }));
      const order = hrefOk(this.getAttribute("order-href"), false);
      if (order)
        actions = `${icon("receipt", 18)}<a class="link" href="${esc(order)}">${esc(this._t("viewOrder"))}</a>`;
    }
    const last = parseOffset(this.getAttribute("last-checked-at"));
    const meta = [
      ref && status !== "succeeded"
        ? `<p class="mono">${esc(this._t("reference", { ref }))}</p>` : "",
      last !== null
        ? `<p>${esc(this._t("lastChecked", { time: this._dhaka(last, true) }))}</p>` : "",
      status === "awaiting-provider" && txt(this.getAttribute("cancel-consequence"))
        ? `<p><bdi>${esc(txt(this.getAttribute("cancel-consequence")))}</bdi></p>` : ""
    ].join("");
    return `<div class="panel ${cls}" data-status="${status}">
      <h3>${icon(glyph, 20)}<span>${esc(heading)}</span></h3>
      <p>${money}</p>${meta}
      ${actions ? `<div class="acts">${actions}</div>` : ""}</div>`;
  }
  _patch(el, key, html) {
    if (this._sigs[key] === html) return;
    this._sigs[key] = html;
    el.innerHTML = html;
  }
  _announce(text, assertive) {
    const el = assertive ? this.$.alert : this.$.live;
    el.textContent = "";
    requestAnimationFrame(() => { el.textContent = text; });
  }
  _render() {
    if (!this._built) return;
    const model = this._model();
    const locale = this._locale();
    this.$.fs.setAttribute("lang", locale);
    const dv = DESIGN_VARIANTS.includes(this.getAttribute("variant"))
      ? this.getAttribute("variant") : null;
    this.$.fs.dataset.variant = dv ?? "default";
    this.$.fs.className = dv ? `dv dv-${dv}` : "";
    const label = txt(this.getAttribute("label")) || this._t("legend");
    this.$.legend.textContent = this.hasAttribute("required")
      ? this._t("requiredLegend", { label }) : label;
    const showFallback = locale === "bn" && !BN_REVIEWED && !this._strings;
    this.$.fallback.hidden = !showFallback;
    if (showFallback) this.$.fallback.textContent = this._t("fallbackNote");
    const errorAttr = this.getAttribute("error");
    const loading = this.hasAttribute("loading");
    const wholeBad = model.malformed || model.duplicate !== null;
    if (model.duplicate !== null) this._error("duplicate-value", model.duplicate);
    for (const m of model.methods)
      if (m.invalid && m.value) this._error(m.code, m.value);
    let body = "", showCards = true;
    if (loading) {
      const n = Math.min(8, Math.max(1,
        count(this.getAttribute("loading-count")) || 3));
      body = `<div aria-hidden="true">${'<div class="skel"></div>'.repeat(n)}</div>
        <p class="vh" role="status">${esc(this._t("loadingStatus"))}</p>`;
      showCards = false;
    } else if (errorAttr !== null || wholeBad) {
      const msg = txt(errorAttr) || (wholeBad
        ? this._t("wholeInvalid") : this._t("errorDefault"));
      body = `<div class="box bad"><p>${icon("error-cross", 18)} <bdi>${esc(msg)}</bdi></p>
        ${this.hasAttribute("can-retry")
          ? `<button type="button" class="btn-secondary" data-retry
              ${model.inert ? 'aria-disabled="true"' : ""}>${esc(this._t("tryAgain"))}</button>` : ""}
        </div>`;
      showCards = false;
    } else if (!model.hasMethods || model.methods.length === 0) {
      const msg = txt(this.getAttribute("empty-message")) || this._t("empty");
      body = `<div class="box"><p><bdi>${esc(msg)}</bdi></p></div>`;
      showCards = false;
    }
    this.$.fs.setAttribute("aria-busy", loading ? "true" : "false");
    this._patch(this.$.body, "body", body);
    this._patch(this.$.panel, "panel", showCards ? this._panelHTML(model) : "");
    /* Cards: node identity stable per value; patch content in place. */
    const list = this.$.list;
    if (!showCards) {
      for (const node of this._cards.values()) node.remove();
      this._cards.clear(); this._sigs.cards = {};
    } else {
      this._sigs.cards = this._sigs.cards || {};
      const focusValue = this.shadowRoot.activeElement?.dataset?.value;
      const tabbableValue = (() => {
        const sel = model.methods.find((m) => m.value === model.selected);
        if (sel) return sel.value;
        const firstEnabled = model.methods.find((m) => !m.invalid && !m.disabled);
        return (firstEnabled || model.methods[0])?.value;
      })();
      const seen = new Set();
      model.methods.forEach((m, i) => {
        const key = m.value ?? ("invalid-" + i);
        seen.add(key);
        let node = this._cards.get(key);
        if (!node) {
          node = document.createElement("div");
          node.className = "card";
          this._cards.set(key, node);
        }
        if (list.children[i] !== node) list.insertBefore(node, list.children[i] || null);
        const selected = model.selected != null && m.value === model.selected;
        node.dataset.selected = String(selected);
        node.dataset.disabled = String(!!(m.invalid || m.disabled));
        node.dataset.locked = String(model.locked || model.inert);
        node.dataset.value = m.value ?? "";
        const html = this._cardHTML(m, model, m.value === tabbableValue);
        if (this._sigs.cards[key] !== html) {
          this._sigs.cards[key] = html;
          node.innerHTML = html;
        }
      });
      for (const [key, node] of this._cards)
        if (!seen.has(key)) { node.remove(); this._cards.delete(key);
          delete this._sigs.cards[key]; }
      if (focusValue && this.shadowRoot.activeElement === null) {
        const r = list.querySelector(
          `input.radio[data-value="${globalThis.CSS.escape(focusValue)}"]`);
        if (r) r.focus({ preventScroll: true });
      }
    }
    /* Invalid group row, hidden optimistically after a selection. */
    const invalid = this.hasAttribute("invalid") && !this._invalidDismissed;
    const errMsg = txt(this.getAttribute("error-message")) || this._t("requiredError");
    this._patch(this.$.errrow, "errrow", invalid && showCards
      ? `<p class="errrow" id="group-error">${icon("error-cross", 16)}<span>${esc(errMsg)}</span></p>`
      : "");
    if (invalid && showCards) this.$.fs.setAttribute("aria-invalid", "true");
    else this.$.fs.removeAttribute("aria-invalid");
    const hasHandoff = model.methods.some((m) =>
      ["mobile-banking", "card", "bank-transfer"].includes(m.kind));
    this.$.foot.hidden = !(showCards && hasHandoff);
    if (hasHandoff) this.$.foot.textContent = this._t("footnote");
    const described = [];
    if (!this.$.foot.hidden) { this.$.foot.id = "foot"; described.push("foot"); }
    if (invalid && showCards) described.push("group-error");
    if (described.length) this.$.fs.setAttribute("aria-describedby", described.join(" "));
    else this.$.fs.removeAttribute("aria-describedby");
    /* Form association + validity. */
    const selMethod = model.methods.find((m) => m.value === model.selected);
    const selOk = !!(selMethod && !selMethod.invalid && !selMethod.disabled);
    if (this._internals) {
      try {
        this._internals.setFormValue(selOk ? model.selected : null);
        if (this.hasAttribute("required") && !selOk) {
          const anchor = list.querySelector("input.radio") || undefined;
          this._internals.setValidity({ valueMissing: true }, errMsg, anchor);
        } else this._internals.setValidity({});
      } catch { /* documented fallback: host reads value property */ }
    }
    this._announceTransitions(model, selMethod);
  }
  _announceTransitions(model, selMethod) {
    const status = model.status;
    if (this._prevStatus !== null && status !== this._prevStatus &&
        status !== "idle") {
      const m = this._attempted(model);
      const provider = m ? this._provider(m) : this._t("legend");
      const headings = { starting: this._t("stStarting"),
        "awaiting-provider": this._t("stAwaiting", { provider }),
        "pending-unknown": this._t("stUnknown") + ". " + this._t("stUnknownMoney"),
        failed: this._t("stFailed"), succeeded: this._t("stSucceeded") };
      this._announce(headings[status],
        status === "pending-unknown" || status === "failed");
    }
    this._prevStatus = status;
    const checking = this.hasAttribute("checking");
    if (this._prevChecking && !checking &&
        ["pending-unknown", "awaiting-provider", "failed"].includes(status)) {
      const m = this._attempted(model);
      const provider = m ? this._provider(m) : this._t("legend");
      const last = parseOffset(this.getAttribute("last-checked-at"));
      this._announce(last !== null
        ? this._t("stillConfirming", { provider, time: this._dhaka(last, true) })
        : this._t("stillConfirmingNoTime", { provider }), false);
    }
    this._prevChecking = checking;
    /* Fee/split change on the selected method: polite, debounced. */
    if (selMethod && !selMethod.invalid) {
      const sig = JSON.stringify([selMethod.value, selMethod.feeState,
        selMethod.fee, selMethod.total, selMethod.payNow, selMethod.due]);
      if (this._prevSelSig && this._prevSelSig.value === selMethod.value &&
          this._prevSelSig.sig !== sig) {
        const was = this._prevSelSig.total;
        const now = selMethod.total;
        clearTimeout(this._announceTimer);
        this._announceTimer = setTimeout(() => {
          const fmt = (p) => this._words(p, selMethod.col);
          this._announce(was != null && now != null && was !== now
            ? this._t("totalUpdated", { label: selMethod.label,
                now: fmt(now), was: fmt(was) })
            : this._t("splitUpdated", { label: selMethod.label,
                split: this._splitLine(selMethod, fmt, false) ||
                  this._feeLine(selMethod, fmt, false) }), false);
        }, 600);
      }
      this._prevSelSig = { value: selMethod.value, sig, total: selMethod.total };
    }
  }
  _refuse(m, model) {
    if (model.locked) {
      const provider = m && !m.invalid ? this._provider(m) : this._t("legend");
      const headings = { starting: this._t("stStarting"),
        "awaiting-provider": this._t("stAwaiting", { provider }),
        "pending-unknown": this._t("stUnknown"),
        failed: this._t("stFailed"), succeeded: this._t("stSucceeded") };
      this._announce(headings[model.status] || this._t("stUnknown"), false);
      return;
    }
    const reason = m.invalid
      ? (m.code === "unknown-kind" ? this._t("unknownKindReason")
        : this._t("unavailableReason"))
      : m.walletShort
        ? this._t("walletShortDisabled", { balance: this._words(m.balance, m.col) })
        : m.disabledReason;
    this._announce(this._t("refused",
      { label: m.label || this._t("unavailableTitle"), reason }), false);
  }
  _commit(m, model) {
    if (model.selected === m.value) return;
    const previousValue = model.selected;
    this._sel = m.value;
    this._invalidDismissed = true;
    this._render();
    const detail = { value: m.value, kind: m.kind, previousValue,
      feeState: m.feeState, currency: "BDT" };
    if (m.fee != null) detail.feePoisha = m.fee;
    const total = m.kind === "emi" ? m.totalPayable : m.total;
    if (total != null) detail.totalPoisha = total;
    if (m.payNow != null) detail.payNowPoisha = m.payNow;
    if (m.due != null) detail.dueOnDeliveryPoisha = m.due;
    this._emit("bz-payment-change", detail);
  }
  _click(e) {
    const emiBtn = e.target.closest("[data-emi]");
    if (emiBtn) {
      const v = emiBtn.dataset.emi;
      if (this._emiOpen.has(v)) this._emiOpen.delete(v);
      else this._emiOpen.add(v);
      this._render();
      const btn = this.$.list.querySelector(`[data-emi="${globalThis.CSS.escape(v)}"]`);
      if (btn) btn.focus({ preventScroll: true });
      return;
    }
    if (e.target.closest("a.link")) return;
    const card = e.target.closest(".card");
    if (!card) return;
    const model = this._model();
    const m = model.methods.find((x) => (x.value ?? "") === card.dataset.value);
    if (!m) return;
    if (m.invalid || m.disabled || model.locked || model.inert) {
      e.preventDefault();
      const r = card.querySelector("input.radio");
      if (r && !model.inert) r.focus({ preventScroll: true });
      if (!model.inert) this._refuse(m, model);
    }
  }
  _change(e) {
    const r = e.target.closest("input.radio");
    if (!r) return;
    const model = this._model();
    const m = model.methods.find((x) => x.value === r.dataset.value);
    if (!m || m.invalid || m.disabled || model.locked || model.inert) {
      this._sigs.cards = {};
      this._render();
      if (m && !model.inert) this._refuse(m, model);
      return;
    }
    this._commit(m, model);
  }
  _keydown(e) {
    const r = e.target.closest("input.radio");
    if (!r) return;
    const radios = [...this.$.list.querySelectorAll("input.radio")];
    const i = radios.indexOf(r);
    const rtl = getComputedStyle(this).direction === "rtl";
    let next = null;
    if (e.key === "ArrowDown") next = radios[(i + 1) % radios.length];
    else if (e.key === "ArrowUp") next = radios[(i - 1 + radios.length) % radios.length];
    else if (e.key === "ArrowRight")
      next = radios[(i + (rtl ? -1 : 1) + radios.length) % radios.length];
    else if (e.key === "ArrowLeft")
      next = radios[(i + (rtl ? 1 : -1) + radios.length) % radios.length];
    else if (e.key === "Home") next = radios[0];
    else if (e.key === "End") next = radios[radios.length - 1];
    else if (e.key === " ") {
      e.preventDefault();
      const model = this._model();
      const m = model.methods.find((x) => x.value === r.dataset.value);
      if (!m) return;
      if (m.invalid || m.disabled || model.locked || model.inert) {
        if (!model.inert) this._refuse(m, model);
      } else this._commit(m, model);
      return;
    } else return;
    e.preventDefault();
    if (!next) return;
    next.focus();
    const model = this._model();
    const m = model.methods.find((x) => x.value === next.dataset.value);
    if (!m) return;
    if (m.invalid || m.disabled || model.locked || model.inert) {
      if (!model.inert) this._refuse(m, model);
    } else this._commit(m, model);
  }
  _panelClick(e) {
    const model = this._model();
    if (model.inert) return;
    const m = this._attempted(model);
    if (e.target.closest("[data-check]")) {
      if (this.hasAttribute("checking")) return;
      this._emit("bz-payment-status-check", {
        value: model.selected, kind: m ? m.kind : null,
        checkKind: model.status === "failed" ? "refund" : "payment",
        attemptRef: txt(this.getAttribute("attempt-ref")) });
    } else if (e.target.closest("[data-cancel]")) {
      this._emit("bz-payment-cancel-request", {
        value: model.selected, kind: m ? m.kind : null,
        attemptRef: txt(this.getAttribute("attempt-ref")) }, true);
    }
  }
  /* Error-summary activation target: first enabled radio. */
  focusFirst() {
    const model = this._model();
    const target = model.methods.find((m) => !m.invalid && !m.disabled) ||
      model.methods[0];
    if (!target) return false;
    const r = this.$.list.querySelector(
      `input.radio[data-value="${globalThis.CSS.escape(target.value ?? "")}"]`);
    if (!r) return false;
    r.focus();
    return true;
  }
}
const BOOL_ATTRS = new Set(["required", "disabled", "loading", "invalid",
  "can-retry", "checking", "can-cancel-attempt"]);
for (const attr of ATTRS) {
  if (attr === "methods" || attr === "strings") continue;
  const prop = camel(attr);
  Object.defineProperty(BzPaymentPicker.prototype, prop, {
    configurable: true, enumerable: true,
    get() {
      if (BOOL_ATTRS.has(attr)) return this.hasAttribute(attr);
      if (attr === "value") return this.getAttribute("value");
      return this.getAttribute(attr);
    },
    set(v) {
      if (attr === "value") this._sel = undefined;
      if (BOOL_ATTRS.has(attr)) {
        if (v) this.setAttribute(attr, ""); else this.removeAttribute(attr);
      } else if (v == null) this.removeAttribute(attr);
      else this.setAttribute(attr, String(v));
      if (attr === "value" && this._built) this._render();
    }
  });
}
if (!customElements.get("bz-payment-picker"))
  customElements.define("bz-payment-picker", BzPaymentPicker);
