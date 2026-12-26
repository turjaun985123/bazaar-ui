/* bz-seller-card: seller identity, one claim-gated trust glyph, and
the five defined host-computed metrics (response, dispatch,
cancellation, disputes, tenure) all-or-none with fractions, samples,
windows and adversarial rounding. No composite score, no invented
metric/badge/trust claim; absent data is omitted or labelled
unavailable, never zero. Actions are controlled literal events with
entityId first. BN_REVIEWED=false: Bangla drafts live in the manifest
only; bn locale without host strings renders labelled English
fallback (lang="en" on the article). Zero imports, shadow DOM. variant: loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay; absent/unknown=default. */
const BN_REVIEWED = false;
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
const IC = {
  store: '<path d="M4.4 8.8L6.2 4.2h11.6l1.8 4.6a2.6 2.6 0 0 1-5.1 0 2.6 2.6 0 0 1-5 0 2.6 2.6 0 0 1-5.1 0Z"/><path d="M6.6 11.2v7a1.8 1.8 0 0 0 1.8 1.8h7.2a1.8 1.8 0 0 0 1.8-1.8v-7"/><path d="M9.8 20v-3.2a2.2 2.2 0 0 1 4.4 0V20"/>',
  chat: '<path d="M7.4 4.8h9.2a3 3 0 0 1 3 3v5.6a3 3 0 0 1-3 3H7.4a3 3 0 0 1-3-3V7.8a3 3 0 0 1 3-3Z"/><path d="M8.6 16.4L7.2 20.8l5-4.4"/><path d="M8.4 9.2h7.2"/><path d="M8.4 12.8h4.8"/>',
  heart: '<path d="M12 20.4C6.8 16.6 3.8 13.4 3.8 9.9 3.8 7 6 4.8 8.7 4.8c1.4 0 2.7.8 3.3 2 .6-1.2 1.9-2 3.3-2 2.7 0 4.9 2.2 4.9 5.1 0 3.5-3 6.7-8.2 10.5Z"/>',
  "heart-fill": '<path fill="currentColor" d="M12 20.4C6.8 16.6 3.8 13.4 3.8 9.9 3.8 7 6 4.8 8.7 4.8c1.4 0 2.7.8 3.3 2 .6-1.2 1.9-2 3.3-2 2.7 0 4.9 2.2 4.9 5.1 0 3.5-3 6.7-8.2 10.5Z"/>',
  check: '<path d="M4 12.8l5.2 5.2L20 6.8"/>',
  "shield-check": '<path d="M12 3.6l6.8 2.4v6c0 4.6-2.9 7.6-6.8 9.2C8.1 19.6 5.2 16.6 5.2 12V6Z"/><path d="M9 12.2l2.2 2.2 4-4.4"/>',
  award: '<circle cx="12" cy="10.2" r="6.2"/><path d="M8.6 15.2L7 20.6l3-1.8 2 1.8M15.4 15.2L17 20.6l-3-1.8-2 1.8"/><circle cx="12" cy="10.2" r="1.5" fill="currentColor" stroke="none"/>',
  "info-circle": '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
  "chevron-down": '<path d="M6 9.5l6 6 6-6"/>',
  "chevron-right": '<path d="M9.5 6l6 6-6 6"/>',
  clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.4V12l3.4 2"/>',
  calendar: '<rect x="4" y="5.4" width="16" height="15" rx="3"/><path d="M8 3.8v3.6M16 3.8v3.6M4 10.4h16"/><circle cx="12" cy="15.4" r="1.5" fill="currentColor" stroke="none"/>',
  "star-fill": '<path fill="currentColor" d="M12 3.4l2.2 6 6.3.2-5 3.8 1.7 6.1L12 16l-5.2 3.5 1.7-6.1-5-3.8 6.3-.2Z"/>',
  "error-cross": '<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
  "warning-triangle": '<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
  "spinner-arc": '<path d="M12 4.4A7.6 7.6 0 1 1 4.4 12"/>'
};
const FLIP = new Set(["chat", "chevron-right"]);
const icon = (k, s) => `<svg class="ic${FLIP.has(k) ? " fl" : ""}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" data-icon="${k}">${IC[k]}</svg>`;
/* bz-strings:begin */
const STR = {
  metricResponseLabel: "Responds within 24 hours",
  metricDispatchLabel: "Dispatched on time",
  metricCancellationLabel: "Cancelled by seller",
  metricDisputesLabel: "Disputes per 100 orders",
  metricTenureLabel: "Selling since",
  fractionChats: "{numerator} of {denominator} chats",
  fractionOrders: "{numerator} of {denominator} orders",
  median: "Median {duration}",
  durationMinutes: "{count} min",
  durationHours: "{count} h",
  medianMinutesName: "median response {count} minutes",
  medianHoursName: "median response {count} hours",
  smallSample: "Small sample",
  noEligibleChats: "No eligible chats yet",
  noEligibleOrders: "No eligible orders yet",
  noEligibleChatsEvidence: "No eligible chats in this window",
  noEligibleOrdersEvidence: "No eligible orders in this window",
  notAvailable: "Not available",
  noDataSupplied: "No data supplied",
  dataFailedValidation: "Data failed validation",
  recordTooOldRate: "Record too old to show a rate",
  window90: "Last 90 days",
  window180: "180-day cohort",
  windowSince: "Since {date}",
  windowUnknown: "Window not supplied",
  percent: "{percent}%",
  percentLessThanOne: "<1%",
  fractionPercent: "{fraction} · {percent}",
  per100: "{value} per 100",
  fractionPer100: "{fraction} · {value}",
  cellSentence: "{label}: {evidence}, {window}.",
  cellUnavailableSentence: "{label}: not available. {reason}. {window}.",
  tenureYearsMonths: "{years} years {months} months",
  tenureYearMonths: "1 year {months} months",
  tenureYearsMonth: "{years} years 1 month",
  tenureYearMonth: "1 year 1 month",
  tenureYears: "{years} years",
  tenureYear: "1 year",
  tenureMonths: "{months} months",
  tenureMonth: "1 month",
  tenureUnderMonth: "Under 1 month",
  tenureActive: "Active {active} of {total} months",
  completedSales: "{count} completed sales",
  completedSale: "1 completed sale",
  tenureNoSale: "No completed sale yet",
  tenureNoSaleEvidence: "Tenure starts after the first completed sale",
  tenureNoSaleWindow: "No sale date supplied",
  recordUpdated: "Record updated {date}",
  recordHow: "How this record is calculated",
  recordHowCompact: "Seller record and how it is calculated",
  recordRounding: "Percents are rounded against the seller: good rates round down, bad rates round up, and perfect or zero rates need 100 samples before they display as 100% or 0%.",
  definitionsHeading: "How each measure is counted",
  metricResponseDef: "Response counts eligible buyer-started chats in the last 90 days after a 24-hour wait. A substantive seller reply within 24 hours counts; automated greetings do not. The median covers answered chats only.",
  metricDispatchDef: "Dispatch counts confirmed orders whose promised dispatch deadline fell in the last 90 days after a 48-hour wait. Only carrier acceptance at or before the deadline counts.",
  metricCancellationDef: "Cancellation counts confirmed orders in a 90-day cohort matured for 14 days. Seller-attributed cancellations before carrier acceptance count; buyer cancellations stay in the denominator.",
  metricDisputesDef: "Disputes counts buyer disputes opened within 30 days of completion among orders completed in a 180-day cohort matured for 30 days, counted when opened.",
  metricTenureDef: "Tenure counts completed calendar months since the first completed sale in the current record period, paired with active months and completed sales.",
  excludedLine: "{metric}: {count} excluded.",
  excludedOneLine: "{metric}: 1 excluded.",
  smallSampleDisclosure: "{metric}: small sample ({fraction}).",
  exclusionCapLine: "{metric}: excluded activity exceeds the 5 percent cap, so no percent is shown.",
  disruptionLine: "Platform-declared disruption: {zone}, {starts} to {ends}.",
  disputeOutcomesLine: "Dispute outcomes: {buyer} resolved for the buyer, {seller} for the seller, {open} still open.",
  epochLine: "This record starts {date}, when the identity or payout account on record for the seller last changed. Earlier activity is not counted.",
  sellerNew: "New seller. This record is still building; each measure appears as eligible chats and orders complete.",
  sellerPaused: "Shop paused. {reason}",
  sellerPausedOnly: "Shop paused.",
  sellerReopens: "Reopens {date}",
  sellerClosed: "This shop is closed.",
  sellerClosedReason: "This shop is closed. {reason}",
  identityContact: "Phone confirmed by {verifier}",
  identityIdentity: "Identity checked by {verifier}",
  identityBusiness: "Business checked by {verifier}",
  identityLine: "{verifier} checked {scope}, current until {date}. Not covered: {limit}. If this is wrong: {remedy}.",
  identityExpired: "The {tier} check by {verifier} expired on {date} and has not been renewed.",
  identityNone: "No identity check has been completed for this seller, as of {date}.",
  identityTierContact: "phone",
  identityTierIdentity: "identity",
  identityTierBusiness: "business",
  detailsName: "{label}, details",
  claimDelivery: "Delivery covered by {guarantor}",
  claimReturns: "Returns covered by {guarantor}",
  claimCod: "Cash on delivery covered by {guarantor}",
  claimProtection: "Buyer protection by {guarantor}",
  claimWarranty: "Warranty covered by {guarantor}",
  claimAuthenticity: "Authenticity covered by {guarantor}",
  claimLine: "{guarantor} covers {scope}, up to {limit}. If it goes wrong: {remedy}. Valid until {date}.",
  honourLine: "{name}, {source}, {date}",
  opensNewTab: "opens in a new tab",
  policyName: "{label}, {suffix}",
  actionVisit: "Visit shop",
  actionChat: "Chat",
  actionFollow: "Follow",
  actionFollowing: "Following",
  actionNotAvailable: "Not available",
  visitName: "Visit {name} shop",
  chatName: "Chat with {name}",
  chatUnreadName: "Chat with {name}, {count} unread messages",
  chatUnreadOneName: "Chat with {name}, 1 unread message",
  followName: "Follow {name}",
  followingName: "Following {name}. Activate to unfollow.",
  disabledName: "{action}. {reason}",
  disabledReasonLine: "{action}: {reason}",
  stillWorking: "Still working",
  chatAvailable: "Available now",
  chatAway: "Away, back {time}",
  chatAwayOnly: "Away",
  chatOffline: "Offline",
  ratingMeta: "{value} ({count} ratings)",
  ratingMetaOne: "{value} (1 rating)",
  ratingFew: "few ratings",
  ratingName: "Seller rating {value} out of 5 from {count} verified-delivery ratings",
  ratingNameOne: "Seller rating {value} out of 5 from 1 verified-delivery rating",
  followers: "{count} followers",
  followerOne: "1 follower",
  recordUnavailable: "Seller record unavailable.",
  recordUnavailableMessage: "Seller record unavailable. {message}",
  recordStale: "This record was last updated {date} and may be out of date.",
  loadingLabel: "Loading seller record",
  followStatusFollowing: "Following {name}",
  followStatusUnfollowed: "Unfollowed {name}"
};
/* bz-strings:end */
const kebab = (k) => k.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
const BASE = ("entity-id name kind context heading-level lifecycle following follower-count loading error locale numerals theme motion").split(" ");
const DESIGN_VARIANTS = ["loud-bazaar", "premium-river", "neo-brutal",
  "rickshaw-art", "swiss-grid", "night-market", "deal-machine", "soft-clay"];
const ATTRS = BASE.concat(["seller", "strings", "variant"], Object.keys(STR).map((k) => "label-" + kebab(k)));
const BOOLS = new Set(["following", "loading"]);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const txt = (v) => typeof v === "string" && v.trim() ? v.trim() : null;
const cnt = (v) => Number.isSafeInteger(v) && v >= 0 ? v : null;
const DAY = 86400000, HOUR = 3600000;
const BANNED = [
  "secure payments", "easy returns", "100% safe", "100% genuine",
  "trusted by millions", "fast delivery", "fair prices",
  "nationwide cod", "guaranteed delivery", "best prices", "risk-free",
  "hassle-free", "trusted seller", "genuine guaranteed",
  "secure checkout", "safe payments", "hassle-free returns",
  "100% authentic", "100% original", "authenticity guaranteed",
  "trusted by thousands", "cod everywhere", "verified seller",
  "নিরাপদ পেমেন্ট", "নিরাপদ চেকআউট", "সহজ রিটার্ন",
  "ঝামেলাহীন রিটার্ন", "ঝামেলাহীন", "ঝুঁকিমুক্ত", "ঝুঁকি ছাড়া",
  "১০০% নিরাপদ", "১০০% আসল", "শতভাগ আসল", "আসলের গ্যারান্টি",
  "ডেলিভারির গ্যারান্টি", "বিশ্বস্ত বিক্রেতা", "যাচাইকৃত বিক্রেতা",
  "লক্ষ লক্ষ ক্রেতার আস্থা", "হাজারো ক্রেতার আস্থা", "সেরা বিক্রেতা",
  "শীর্ষ বিক্রেতা", "সেরা দাম", "ন্যায্য দাম", "দ্রুত ডেলিভারি",
  "সারা দেশে ক্যাশ অন ডেলিভারি",
,
  "best seller"];
const normClaim = (s) => bzFold(String(s ?? ""))
  .toLowerCase().replace(/[\u200B-\u200D\uFEFF]/g, "")
  .replace(/percent/g, "%").replace(/[-_/]+/g, " ")
  .replace(/[.,;:!?'\"()[\]{}]/g, " ").replace(/\s+/g, " ").trim();
const BANNED_TOP_SELLER = " top seller ";
const BANNED_N = BANNED.map(normClaim);
const bannedIn = (s, allowTop) => {
  const n = " " + normClaim(s) + " ";
  if (BANNED_N.some((b) => n.includes(" " + b + " ")
    || n.includes(" " + b) && /%$/.test(b))) return true;
  return !allowTop && n.includes(BANNED_TOP_SELLER);
};
const DEFERRAL = /\b(terms apply|see policy|as per policy|conditions apply|see terms)\b|শর্ত প্রযোজ্য/;
const POLICY_VERB = /\b(guaranteed|assured|protected|trusted|verified)\b/i;
const BOUND_WORD = /\b(order|item|per|each|day|days|month|year|full|amount|paid|price|total|maximum|up to)\b|অর্ডার|প্রতিটি|মোট|সর্বোচ্চ/;
const parseDt = (v, dateOnly) => {
  if (typeof v !== "string") return null;
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:\d{2})$/.test(v)) {
    const t = Date.parse(v); return Number.isFinite(t) ? t : null;
  }
  if (dateOnly && /^\d{4}-\d{2}-\d{2}$/.test(v)) {
    const t = Date.parse(v + "T00:00:00+06:00"); return Number.isFinite(t) ? t : null;
  }
  return null;
};
const validUrl = (v) => {
  if (typeof v !== "string" || !v || /[\s\\]/.test(v) || v.startsWith("//")) return null;
  if (/^https:\/\//i.test(v)) {
    try { const u = new URL(v); return u.username || u.password ? null : v; }
    catch { return null; }
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(v)) return null;
  return /^(\/|\.\/|\.\.\/|[A-Za-z0-9._~%/-])/.test(v) ? v : null;
};
const grapheme = (s) => {
  try {
    const seg = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return seg.segment(s)[Symbol.iterator]().next().value?.segment || "";
  } catch { return [...s][0] || ""; }
};
const CSS = `:host{display:block;container-type:inline-size;container-name:bz-card;color-scheme:light dark;color:var(--_text);
--_surface:var(--bz-surface,light-dark(#FFFDF7,#1E1C1A));--_inset:var(--bz-surface-inset,light-dark(#EAE0C9,#0F0E0C));
--_muted:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));--_text:var(--bz-text,light-dark(#1D2A23,#F7ECDE));
--_text-muted:var(--bz-text-muted,light-dark(#4C5A50,#CDBFAC));--_border:var(--bz-border,light-dark(#D9CFB8,#4B463F));
--_border-strong:var(--bz-border-strong,light-dark(#776F5C,#958A7A));--_primary:var(--bz-primary,light-dark(#09555B,#1DA3C2));
--_primary-hover:var(--bz-primary-hover,light-dark(#074A50,#2CBADA));--_on-primary:var(--bz-on-primary,light-dark(#FFFFFF,#04262B));
--_primary-soft:var(--bz-primary-soft,light-dark(#DCEEE9,#1E3438));--_primary-text:var(--bz-primary-text,light-dark(#06444A,#41CBEB));
--_accent:var(--bz-accent,light-dark(#F0A202,#FFC31F));--_star-stroke:var(--bz-star-stroke,light-dark(#8A5A00,#BC770F));
--_success-text:var(--bz-success-text,light-dark(#2F611F,#8BFD40));--_success-tint:var(--bz-success-tint,light-dark(#E2EFD8,#29331D));
--_warning-text:var(--bz-warning-text,light-dark(#7A4703,#FFBD54));--_warning-tint:var(--bz-warning-tint,light-dark(#F6E7C8,#3B2E19));
--_danger-text:var(--bz-danger-text,light-dark(#9C1F18,#FF8E80));--_danger-tint:var(--bz-danger-tint,light-dark(#F9E3DE,#4E251E));
--_focus-inner:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));--_focus-ring:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));
--_sp1:var(--bz-space-1,0.125rem);--_sp2:var(--bz-space-2,0.25rem);--_sp3:var(--bz-space-3,0.375rem);--_sp4:var(--bz-space-4,0.5rem);--_sp5:var(--bz-space-5,0.75rem);--_sp6:var(--bz-space-6,1rem);--_sp7:var(--bz-space-7,1.25rem);
--_r-sm:var(--bz-radius-sm,8px);--_r-md:var(--bz-radius-md,12px);--_r-pill:var(--bz-radius-pill,999px);
--_h-min:var(--bz-control-h-min,max(44px,2.75rem));--_h:var(--bz-control-h,max(44px,3rem));
--_shadow-0:var(--bz-shadow-0,none);--_shadow-1:var(--bz-shadow-1,0 1px 2px rgb(23 32 28/.06),0 1px 3px rgb(23 32 28/.08));
--_d1:var(--bz-duration-1,120ms);--_spin:var(--bz-period-spinner,900ms);--_shimmer:var(--bz-period-shimmer,1400ms);--_dir:1;
--_ease:var(--bz-ease-standard,cubic-bezier(.4,0,.2,1));--_ease-in:var(--bz-ease-enter,cubic-bezier(.2,0,0,1));--_ease-linear:var(--bz-ease-linear,linear);
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;
font-family:var(--_font);font-variant-numeric:tabular-nums}
:host([theme="dark"]){color-scheme:dark;--_shadow-1:0 1px 2px rgb(0 0 0/.4),inset 0 1px 0 rgb(255 255 255/.04)}
:host([theme="light"]){color-scheme:light}
@media(prefers-color-scheme:dark){:host(:not([theme="light"])){--_shadow-1:0 1px 2px rgb(0 0 0/.4),inset 0 1px 0 rgb(255 255 255/.04)}}
*{box-sizing:border-box}[hidden]{display:none!important}button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0}
svg.ic{flex:none}.vh{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
article{display:flex;flex-direction:column;gap:var(--_sp5);padding:var(--_sp6);background:var(--_surface);color:var(--_text);
border:1px solid var(--_border);border-radius:var(--_r-md);box-shadow:var(--_shadow-0);min-inline-size:0}
article.standalone{box-shadow:var(--_shadow-1);max-inline-size:720px}
.head{display:flex;flex-wrap:wrap;align-items:flex-start;gap:var(--_sp5);min-inline-size:0}
.well{inline-size:48px;block-size:48px;flex:none;display:grid;place-items:center;overflow:hidden;background:var(--_inset);
border:1px solid var(--_border);border-radius:var(--_r-md);color:var(--_primary-text)}
.well img{inline-size:100%;block-size:100%;object-fit:contain;display:block}
.well .initial{font-size:1.125rem;line-height:1.6875rem;font-weight:600;background:var(--_primary-soft);inline-size:100%;block-size:100%;display:grid;place-items:center}
.idtext{flex:1 1 160px;min-inline-size:0}
h2,h3,h4{margin:0;font-size:1.125rem;line-height:1.6875rem;font-weight:600;overflow-wrap:anywhere}
.name{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.meta{display:flex;flex-wrap:wrap;align-items:center;gap:var(--_sp3);margin-block-start:var(--_sp1);font-size:0.875rem;line-height:1.3125rem;color:var(--_text-muted)}
.meta .seg{display:inline-flex;align-items:center;gap:var(--_sp2);min-inline-size:0;overflow-wrap:anywhere}
.rating-star{color:var(--_accent);line-height:0}.rating-star svg path{stroke:var(--_star-stroke)}
.chipwrap{flex:1 1 100%;display:flex;flex-wrap:wrap;gap:var(--_sp4);align-items:center}
.chip{min-inline-size:44px;min-block-size:44px;display:inline-flex;align-items:center;text-align:start}
.chip .pill{min-block-size:28px;display:inline-flex;align-items:center;gap:var(--_sp3);padding:var(--_sp2) calc(var(--_sp4) + var(--_sp1));border-radius:var(--_r-pill);
background:var(--_primary-soft);color:var(--_primary-text);font-size:0.8125rem;line-height:1.1875rem;font-weight:600;overflow-wrap:anywhere}
.chip .chev{transition:transform var(--_d1) var(--_ease)}
.chip[aria-expanded="true"] .chev,.trigger[aria-expanded="true"] .chev{transform:rotate(180deg)}
.trustrow{display:flex;flex-wrap:wrap;gap:var(--_sp4);align-items:center}
.honour{display:inline-flex;align-items:center;gap:var(--_sp3);min-block-size:44px;font-size:0.875rem;line-height:1.3125rem;color:var(--_text)}
.notice{display:flex;gap:var(--_sp4);align-items:flex-start;padding:var(--_sp5);border-radius:var(--_r-md);
background:var(--_warning-tint);border:1px solid var(--_warning-text);color:var(--_text);font-size:0.875rem;line-height:1.3125rem}
.notice svg{margin-block-start:var(--_sp1);color:var(--_warning-text)}
.newline{margin:0;font-size:0.875rem;line-height:1.3125rem;color:var(--_text)}
.metrics{background:var(--_inset);border-radius:var(--_r-md);padding:var(--_sp5)}
.metrics ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--_sp4)}
.cell{min-inline-size:0;min-block-size:144px}
.cell>span[aria-hidden]{display:flex;flex-direction:column;gap:var(--_sp2)}
.clabel,.cvalue,.cevidence,.cwindow{display:block}
.cell:nth-child(1){grid-column:1/-1}
.cell:nth-child(3),.cell:nth-child(5){border-inline-start:1px solid var(--_border);padding-inline-start:var(--_sp4)}
.clabel{min-block-size:32px;font-size:0.75rem;line-height:1rem;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--_text-muted);overflow-wrap:anywhere}
.cvalue{min-block-size:24px;font-size:0.9375rem;line-height:1.5rem;font-weight:600;color:var(--_text);overflow-wrap:anywhere}
.cevidence{min-block-size:40px;font-size:0.8125rem;line-height:1.25rem;color:var(--_text);overflow-wrap:anywhere}
.cwindow{min-block-size:36px;font-size:0.75rem;line-height:1.125rem;color:var(--_text-muted);overflow-wrap:anywhere}
[lang="bn"] .clabel{text-transform:none;letter-spacing:0;line-height:1.25rem}
[lang="bn"] .cwindow{font-size:0.8125rem;line-height:1.25rem}
[lang="bn"] h2,[lang="bn"] h3,[lang="bn"] h4{line-height:1.6875rem}
.discrow{display:flex;flex-wrap:wrap;align-items:center;gap:var(--_sp4)}
.trigger{min-inline-size:44px;min-block-size:var(--_h-min);display:inline-flex;align-items:center;gap:var(--_sp3);color:var(--_primary-text);
font-size:0.875rem;line-height:1.3125rem;font-weight:600;text-align:start}
.trigger .tlabel{text-decoration:underline;text-underline-offset:3px}
.trigger .chev{transition:transform var(--_d1) var(--_ease)}
.updated{font-size:0.8125rem;line-height:1.25rem;color:var(--_text-muted)}
.panel{display:flex;flex-direction:column;gap:var(--_sp5);padding:var(--_sp5);border:1px solid var(--_border);
border-radius:var(--_r-md);background:var(--_surface);font-size:0.875rem;line-height:1.3125rem}
.panel h5{margin:0;font-size:0.875rem;line-height:1.3125rem;font-weight:600}
.panel p{margin:0;overflow-wrap:anywhere}
.panel ul{margin:0;padding-inline-start:var(--_sp7);display:flex;flex-direction:column;gap:var(--_sp2)}
.panel .muted{color:var(--_text-muted)}
.panel .stale{display:flex;gap:var(--_sp4);align-items:flex-start;padding:var(--_sp5);border-radius:var(--_r-md);
background:var(--_warning-tint);border:1px solid var(--_warning-text);color:var(--_text)}
.panel .stale svg{color:var(--_warning-text);margin-block-start:var(--_sp1);flex:none}
.policy{min-inline-size:44px;min-block-size:44px;display:inline-flex;align-items:center;gap:var(--_sp2);color:var(--_primary-text);
font-weight:600;text-decoration:underline;text-underline-offset:3px;overflow-wrap:anywhere}
.actions{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--_sp4)}
.act{position:relative;min-inline-size:44px;min-block-size:var(--_h);display:inline-flex;align-items:center;justify-content:center;gap:var(--_sp4);
padding-inline:var(--_sp6);border-radius:var(--_r-md);border:1px solid var(--_border-strong);background:var(--_surface);color:var(--_text);
font-size:0.9375rem;line-height:1.375rem;font-weight:600;text-decoration:none;text-align:center;overflow-wrap:anywhere;
transition:border-color var(--_d1) var(--_ease),transform var(--_d1) var(--_ease)}
.act.primary{background:var(--_primary);border-color:transparent;color:var(--_on-primary);padding-inline:var(--_sp7)}
.act.following{background:var(--_primary-soft);color:var(--_primary-text)}
.act[aria-disabled="true"]{background:var(--_muted);color:var(--_text-muted);cursor:not-allowed}
.act.primary[aria-disabled="true"]{background:var(--_muted);color:var(--_text-muted)}
.act.follow{grid-column:1/-1;min-block-size:var(--_h-min)}
.act.single{grid-column:1/-1;max-inline-size:360px}
.badge{position:absolute;inset-block-start:calc(var(--_sp3) * -1);inset-inline-end:calc(var(--_sp3) * -1);min-inline-size:20px;min-block-size:20px;padding:0 var(--_sp2);
display:grid;place-items:center;border-radius:var(--_r-pill);background:var(--_primary);color:var(--_on-primary);font-size:0.75rem;line-height:1rem;font-weight:700}
.reasons{display:flex;flex-direction:column;gap:var(--_sp2);font-size:0.8125rem;line-height:1.25rem;color:var(--_text)}
.presence{display:inline-flex;align-items:center;gap:var(--_sp3);font-size:0.8125rem;line-height:1.25rem;color:var(--_text)}
.presence.avail{color:var(--_success-text);background:var(--_success-tint);border-radius:var(--_r-pill);padding:var(--_sp1) calc(var(--_sp4) + var(--_sp1));align-self:flex-start}
.errblock{display:flex;gap:var(--_sp4);align-items:flex-start;padding:var(--_sp5);border-radius:var(--_r-md);
background:var(--_danger-tint);border:1px solid var(--_danger-text);color:var(--_text);font-size:0.875rem;line-height:1.3125rem}
.errblock svg{color:var(--_danger-text);flex:none;margin-block-start:var(--_sp1)}
.errblock .errbody{display:flex;flex-direction:column;gap:var(--_sp4);align-items:flex-start}
slot[name="retry"]::slotted(*),slot[name="report"]::slotted(*){min-block-size:44px;min-inline-size:44px}
.spn{display:inline-flex;animation:bzspin var(--_spin) var(--_ease-linear) infinite}article.paused .spn,article.paused .sk::after{animation-play-state:paused}
@keyframes bzspin{to{transform:rotate(360deg)}}
.skel{display:flex;flex-direction:column;gap:var(--_sp5)}
.sk{position:relative;overflow:hidden;background:var(--_muted);border-radius:var(--_r-sm)}
.sk::after{content:"";position:absolute;inset:0;background:var(--_surface);opacity:.45;transform:translateX(calc(var(--_dir) * -100%));animation:bzshimmer var(--_shimmer) var(--_ease-in) infinite}
@keyframes bzshimmer{to{transform:translateX(calc(var(--_dir) * 100%))}}
.sk-head{display:flex;gap:var(--_sp5);align-items:center}.sk-well{inline-size:48px;block-size:48px;flex:none}
.sk-lines{flex:1;display:flex;flex-direction:column;gap:var(--_sp4)}.sk-line{block-size:16px}.sk-line.short{inline-size:55%}
.sk-metrics{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--_sp4);background:var(--_inset);border-radius:var(--_r-md);padding:var(--_sp5)}
.sk-cell{block-size:144px}.sk-cell:first-child{grid-column:1/-1}
.sk-row{block-size:44px}.sk-actions{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--_sp4)}.sk-act{block-size:48px}.sk-act:last-child{grid-column:1/-1}
:focus-visible{outline:none;box-shadow:0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring)}
:host(:dir(rtl)){--_dir:-1}:host(:dir(rtl)) .fl{transform:scaleX(-1)}
@media(hover:hover) and (pointer:fine){article:hover{border-color:var(--_border-strong)}
.act.primary:not([aria-disabled="true"]):hover{background:var(--_primary-hover)}
.act:not(.primary):not([aria-disabled="true"]):hover{border-color:var(--_primary-text);color:var(--_primary-text)}}
.act:not([aria-disabled="true"]):active{transform:scale(.98)}
@container bz-card (min-width:400px){
.chipwrap{flex:0 1 auto;margin-inline-start:auto;justify-content:flex-end}
.metrics ul{grid-template-columns:repeat(6,1fr)}
.cell:nth-child(1),.cell:nth-child(2),.cell:nth-child(3){grid-column:span 2}
.cell:nth-child(4),.cell:nth-child(5){grid-column:span 3}
.cell:nth-child(3){border-inline-start:1px solid var(--_border);padding-inline-start:var(--_sp4)}
.cell:nth-child(2),.cell:nth-child(5){border-inline-start:1px solid var(--_border);padding-inline-start:var(--_sp4)}
.cell:nth-child(4){border-inline-start:0;padding-inline-start:0}
.sk-metrics{grid-template-columns:repeat(6,1fr)}.sk-cell{grid-column:span 2}.sk-cell:nth-child(4),.sk-cell:nth-child(5){grid-column:span 3}
.actions{grid-template-columns:repeat(3,1fr)}.act.follow{grid-column:auto;min-block-size:var(--_h)}
.actions.two{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.actions.one{grid-template-columns:minmax(0,1fr)}
.updated{margin-inline-start:auto}
.sk-actions{grid-template-columns:repeat(3,1fr)}.sk-act:last-child{grid-column:auto}}
@container bz-card (min-width:560px){
.metrics ul{grid-template-columns:repeat(5,1fr)}
.cell:nth-child(n){grid-column:auto}
.cell:nth-child(4){border-inline-start:1px solid var(--_border);padding-inline-start:var(--_sp4)}
.sk-metrics{grid-template-columns:repeat(5,1fr)}.sk-cell:nth-child(n){grid-column:auto}}
@media (prefers-reduced-motion:reduce){.spn,.sk::after{animation:none}.act,.chip .chev,.trigger .chev{transition:none}
.act:not([aria-disabled="true"]):active{transform:none}}
:host([motion="reduce"]) .spn,:host([motion="reduce"]) .sk::after{animation:none}
:host([motion="reduce"]) .act,:host([motion="reduce"]) .chip .chev,:host([motion="reduce"]) .trigger .chev{transition:none}
:host([motion="reduce"]) .act:not([aria-disabled="true"]):active{transform:none}
@media (forced-colors:active){
article,.panel{background:Canvas;color:CanvasText;border-color:ButtonBorder;box-shadow:none}
.well,.metrics,.sk-metrics{background:Canvas;color:CanvasText;border:1px solid CanvasText}
.well .initial{background:Highlight;color:HighlightText}
.meta,.clabel,.cwindow,.updated,.panel .muted{color:CanvasText}
.cvalue,.cevidence,.reasons,.presence{color:CanvasText}
.cell{border-color:CanvasText}
.chip .pill{background:Canvas;color:CanvasText;border:1px solid CanvasText}
.trigger,.policy{color:LinkText}
.act{background:ButtonFace;color:ButtonText;border-color:ButtonBorder}
.act.primary{background:ButtonFace;color:ButtonText}
.act.following{background:Highlight;color:HighlightText}
.act[aria-disabled="true"]{color:GrayText}
.badge{background:Highlight;color:HighlightText}
.notice,.errblock,.panel .stale,.presence.avail{background:Canvas;color:CanvasText;border-color:CanvasText}
.notice svg,.errblock svg,.panel .stale svg{color:CanvasText}
.rating-star{color:Highlight}.rating-star svg path{stroke:CanvasText}
.sk{background:Canvas;border:1px solid CanvasText}.sk::after{display:none}
:focus-visible{box-shadow:none;outline:3px solid Highlight;outline-offset:2px}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
/* Design variants: article[data-variant] marker; default above
   unchanged. Slotted retry/report keep their own design. */
article.dv{--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-sand:#FFE7CF;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-mint:#E8F7EE;--_v-rose-soft:#FDE8EC;--_v-mint2:#BFE0D6;--_v-amber-dark:#E08A00;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;--_v-amber-soft:#FFE3B3;--_v-gold-pale:#FFF3CF;--_v-gold2:#FFE0A1;--_accent:var(--bz-accent,#F0A202);position:relative;padding:var(--_sp6);gap:var(--_sp5);border-radius:20px;box-shadow:0 20px 44px color-mix(in srgb,var(--_v-ink) 28%,transparent)}
article.dv.standalone{max-inline-size:760px}
article.dv .well{inline-size:64px;block-size:64px;border-radius:18px}
article.dv .well .initial{font-size:1.5rem;line-height:1.75rem;font-weight:800}
article.dv h2,article.dv h3,article.dv h4{font-size:1.375rem;line-height:1.75rem;font-weight:800;letter-spacing:-.02em}
article.dv .meta{font-size:.8125rem;font-weight:600}
article.dv .chip .pill{min-block-size:32px;padding:var(--_sp2) var(--_sp5);font-size:.8125rem;font-weight:800}
article.dv .honour{font-weight:700}
article.dv .metrics,article.dv .sk-metrics{border-radius:16px;padding:var(--_sp5)}
article.dv .clabel{letter-spacing:.1em}
article.dv[lang="bn"] .clabel,article.dv[lang="bn"] .meta,article.dv[lang="bn"] .chip .pill,article.dv[lang="bn"] .act,article.dv[lang="bn"] .honour{letter-spacing:0;text-transform:none}
article.dv .cvalue{font-size:1.0625rem;font-weight:800}
article.dv .trigger{font-weight:800}
article.dv .panel{border-radius:16px;padding:var(--_sp5)}
article.dv .act{border-radius:14px;font-weight:800;transition:transform var(--_d1) var(--_ease),opacity var(--_d1) var(--_ease)}
article.dv .act[aria-disabled="true"],article.dv .act.primary[aria-disabled="true"]{background:var(--_v-grey);color:color-mix(in srgb,var(--_v-ink) 62%,var(--_v-grey));border-color:transparent;box-shadow:none}
article.dv .badge{font-weight:900}
article.dv .presence.avail{font-weight:800}
article.dv :focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
article.dv-loud-bazaar{background:var(--_v-cream);color:var(--_v-ink);border:2px solid var(--_primary);border-radius:36px 36px 18px 18px;box-shadow:0 18px 38px color-mix(in srgb,var(--_v-marigold) 42%,transparent)}
article.dv-loud-bazaar .well{border-radius:32px 32px 14px 14px;background:linear-gradient(180deg,var(--_primary-soft),var(--_v-mint2));border:3px solid var(--_v-gold);color:var(--_primary-text)}
article.dv-loud-bazaar .well .initial{background:transparent}
article.dv-loud-bazaar .name{text-transform:uppercase;letter-spacing:.01em}
article.dv-loud-bazaar .meta{color:color-mix(in srgb,var(--_v-ink) 72%,var(--_v-cream))}
article.dv-loud-bazaar .chip .pill{background:var(--_v-marigold);color:var(--_v-ink);border:2px solid var(--_danger-text)}
article.dv-loud-bazaar .honour{color:var(--_danger-text)}
article.dv-loud-bazaar .metrics,article.dv-loud-bazaar .sk-metrics{background:var(--_v-gold-soft);border:2px dashed var(--_v-marigold)}
article.dv-loud-bazaar .cell{border-color:color-mix(in srgb,var(--_v-marigold) 55%,transparent)}
article.dv-loud-bazaar .clabel{color:var(--_danger-text)}
article.dv-loud-bazaar .cvalue,article.dv-loud-bazaar .cevidence{color:var(--_v-ink)}
article.dv-loud-bazaar .cwindow,article.dv-loud-bazaar .updated{color:color-mix(in srgb,var(--_v-ink) 68%,var(--_v-cream))}
article.dv-loud-bazaar .trigger,article.dv-loud-bazaar .policy{color:var(--_danger-text)}
article.dv-loud-bazaar .panel{background:var(--_v-paper);border:2px dashed var(--_v-marigold);color:var(--_v-ink)}
article.dv-loud-bazaar .notice,article.dv-loud-bazaar .panel .stale{background:var(--_v-gold-soft);border-color:var(--_v-amber-dark);color:var(--_v-ink)}
article.dv-loud-bazaar .errblock{background:var(--_v-rose-soft);border-color:var(--_v-red);color:var(--_v-ink)}
article.dv-loud-bazaar .act{background:var(--_v-paper);border:2px solid var(--_primary);color:var(--_primary-text);border-radius:999px}
article.dv-loud-bazaar .act.primary{background:linear-gradient(135deg,var(--_accent),var(--_v-amber-dark));border-color:transparent;color:var(--_v-ink);box-shadow:0 10px 22px color-mix(in srgb,var(--_v-marigold) 45%,transparent)}
article.dv-loud-bazaar .act.following{background:var(--_v-mint2);color:var(--_primary-text)}
article.dv-loud-bazaar .act:hover{box-shadow:0 14px 28px color-mix(in srgb,var(--_v-marigold) 50%,transparent)}
article.dv-loud-bazaar .badge{background:var(--_v-red);color:var(--_v-cream)}
article.dv-loud-bazaar .presence.avail{background:var(--_v-mint);color:var(--_v-green-dark)}
article.dv-loud-bazaar .rating-star{color:var(--_accent)}
article.dv-loud-bazaar .sk{background:var(--_v-gold-soft)}
article.dv-premium-river{background:color-mix(in srgb,var(--_primary) 76%,var(--_v-night));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_accent) 44%,transparent);border-radius:8px}
article.dv-premium-river .well{border-radius:50%;background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 55%,transparent);color:var(--_accent)}
article.dv-premium-river .well .initial{background:transparent;font-family:serif;font-weight:400}
article.dv-premium-river h2,article.dv-premium-river h3,article.dv-premium-river h4{font-family:serif;font-weight:400;font-size:1.625rem;letter-spacing:0}
article.dv-premium-river .meta{color:color-mix(in srgb,var(--_v-cream) 74%,var(--_primary));letter-spacing:.08em;text-transform:uppercase;font-size:.75rem}
article.dv-premium-river .chip .pill{background:transparent;border:1px solid color-mix(in srgb,var(--_accent) 55%,transparent);color:var(--_accent);letter-spacing:.1em;text-transform:uppercase;font-size:.75rem}
article.dv-premium-river .honour{color:var(--_v-cream)}
article.dv-premium-river .metrics,article.dv-premium-river .sk-metrics{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 36%,transparent);border-radius:0}
article.dv-premium-river .cell{border-color:color-mix(in srgb,var(--_accent) 30%,transparent)}
article.dv-premium-river .clabel{color:var(--_accent);letter-spacing:.16em}
article.dv-premium-river .cvalue{color:var(--_v-cream);font-family:serif;font-weight:400;font-size:1.1875rem}
article.dv-premium-river .cevidence,article.dv-premium-river .reasons{color:color-mix(in srgb,var(--_v-cream) 86%,var(--_primary))}
article.dv-premium-river .cwindow,article.dv-premium-river .updated,article.dv-premium-river .panel .muted{color:color-mix(in srgb,var(--_v-cream) 68%,var(--_primary))}
article.dv-premium-river .trigger,article.dv-premium-river .policy{color:var(--_accent)}
article.dv-premium-river .panel{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 34%,transparent);border-radius:0;color:var(--_v-cream)}
article.dv-premium-river .notice,article.dv-premium-river .errblock,article.dv-premium-river .panel .stale{background:color-mix(in srgb,var(--_v-cream) 7%,transparent);border-color:color-mix(in srgb,var(--_accent) 48%,transparent);color:var(--_v-cream)}
article.dv-premium-river .notice svg,article.dv-premium-river .errblock svg,article.dv-premium-river .panel .stale svg{color:var(--_v-gold2)}
article.dv-premium-river .act{background:transparent;border:1px solid color-mix(in srgb,var(--_accent) 55%,transparent);color:var(--_v-cream);border-radius:0;letter-spacing:.12em;text-transform:uppercase;font-size:.8125rem}
article.dv-premium-river .act.primary{background:var(--_accent);border-color:transparent;color:var(--_v-ink)}
article.dv-premium-river .act.following{background:color-mix(in srgb,var(--_accent) 22%,transparent);color:var(--_accent)}
article.dv-premium-river .act:hover{box-shadow:0 14px 28px color-mix(in srgb,var(--_v-marigold) 30%,transparent)}
article.dv-premium-river .badge{background:var(--_accent);color:var(--_v-ink)}
article.dv-premium-river .presence{color:color-mix(in srgb,var(--_v-cream) 82%,var(--_primary))}
article.dv-premium-river .presence.avail{background:transparent;border:1px solid color-mix(in srgb,var(--_v-green-soft) 55%,transparent);color:var(--_v-green-soft)}
article.dv-premium-river .rating-star{color:var(--_accent)}
article.dv-premium-river .sk{background:color-mix(in srgb,var(--_v-cream) 14%,transparent);border-radius:0}
article.dv-premium-river .sk::after{background:var(--_v-cream)}
article.dv-premium-river :focus-visible{outline:3px solid var(--_accent);outline-offset:2px}
article.dv-neo-brutal{background:var(--_v-paper);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:10px 10px 0 var(--_v-ink)}
article.dv-neo-brutal .well{background:var(--_v-yellow);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink);color:var(--_v-ink);transform:rotate(-2deg)}
article.dv-neo-brutal .well .initial{background:transparent;font-weight:900}
article.dv-neo-brutal .name{text-transform:uppercase;font-weight:900}
article.dv-neo-brutal .meta{color:var(--_v-ink);text-transform:uppercase;letter-spacing:.06em;font-size:.75rem}
article.dv-neo-brutal .chip .pill{background:var(--_v-pink);color:var(--_v-ink);border:2px solid var(--_v-ink);border-radius:0;box-shadow:3px 3px 0 var(--_v-ink);text-transform:uppercase}
article.dv-neo-brutal .honour{background:var(--_v-amber-soft);border:2px solid var(--_v-ink);padding:var(--_sp2) var(--_sp4);color:var(--_v-ink)}
article.dv-neo-brutal .metrics,article.dv-neo-brutal .sk-metrics{background:var(--_v-blue-soft);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink)}
article.dv-neo-brutal .cell{border-color:var(--_v-ink)}
article.dv-neo-brutal .clabel{color:var(--_v-ink)}
article.dv-neo-brutal .cvalue,article.dv-neo-brutal .cevidence{color:var(--_v-ink)}
article.dv-neo-brutal .cwindow,article.dv-neo-brutal .updated{color:color-mix(in srgb,var(--_v-ink) 74%,var(--_v-paper))}
article.dv-neo-brutal .trigger,article.dv-neo-brutal .policy{color:var(--_v-ink)}
article.dv-neo-brutal .panel{background:var(--_v-pink-soft);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink);color:var(--_v-ink)}
article.dv-neo-brutal .notice,article.dv-neo-brutal .panel .stale{background:var(--_v-yellow);border:3px solid var(--_v-ink);border-radius:0;color:var(--_v-ink)}
article.dv-neo-brutal .errblock{background:var(--_v-pink-soft);border:3px solid var(--_v-ink);border-radius:0;color:var(--_v-ink)}
article.dv-neo-brutal .notice svg,article.dv-neo-brutal .errblock svg,article.dv-neo-brutal .panel .stale svg{color:var(--_v-red)}
article.dv-neo-brutal .act{background:var(--_v-lilac-soft);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink);color:var(--_v-ink);text-transform:uppercase;letter-spacing:.05em}
article.dv-neo-brutal .act.primary{background:var(--_v-pink);color:var(--_v-ink)}
article.dv-neo-brutal .act.following{background:var(--_v-green-soft);color:var(--_v-ink)}
article.dv-neo-brutal .act:hover{box-shadow:7px 7px 0 var(--_v-ink)}
article.dv-neo-brutal .badge{background:var(--_v-yellow);color:var(--_v-ink);border:2px solid var(--_v-ink);border-radius:0}
article.dv-neo-brutal .presence.avail{background:var(--_v-green-soft);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink)}
article.dv-neo-brutal .rating-star{color:var(--_v-pink)}
article.dv-neo-brutal .sk{background:var(--_v-pink-soft);border-radius:0}
article.dv-rickshaw-art{background:var(--_v-paper);color:var(--_v-ink);border:2px solid color-mix(in srgb,var(--_v-green) 45%,transparent);border-radius:20px;padding-block-start:calc(var(--_sp6) + var(--_sp5))}
article.dv-rickshaw-art::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:14px;border-radius:20px 20px 0 0;background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_primary) 78px 104px)}
article.dv-rickshaw-art .well{border-radius:50%;background:radial-gradient(circle at 50% 38%,var(--_v-gold-pale),var(--_v-gold2));border:3px dashed color-mix(in srgb,var(--_v-green) 55%,transparent);color:var(--_v-green-dark)}
article.dv-rickshaw-art .well .initial{background:transparent}
article.dv-rickshaw-art .name{color:var(--_v-green-dark)}
article.dv-rickshaw-art .meta{color:var(--_v-red)}
article.dv-rickshaw-art .chip .pill{background:var(--_v-mint);border:2px dashed var(--_v-gold);color:var(--_v-green-dark)}
article.dv-rickshaw-art .honour{color:var(--_v-green-dark)}
article.dv-rickshaw-art .metrics,article.dv-rickshaw-art .sk-metrics{background:var(--_v-gold-pale);border:3px dashed color-mix(in srgb,var(--_v-green) 45%,transparent);border-radius:18px}
article.dv-rickshaw-art .cell{border-color:color-mix(in srgb,var(--_v-green) 38%,transparent)}
article.dv-rickshaw-art .clabel{color:var(--_v-red)}
article.dv-rickshaw-art .cvalue,article.dv-rickshaw-art .cevidence{color:var(--_v-ink)}
article.dv-rickshaw-art .cwindow,article.dv-rickshaw-art .updated{color:color-mix(in srgb,var(--_v-ink) 68%,var(--_v-paper))}
article.dv-rickshaw-art .trigger,article.dv-rickshaw-art .policy{color:var(--_v-red)}
article.dv-rickshaw-art .panel{background:var(--_v-mint);border:3px dashed color-mix(in srgb,var(--_v-red) 45%,transparent);border-radius:18px;color:var(--_v-ink)}
article.dv-rickshaw-art .notice,article.dv-rickshaw-art .panel .stale{background:var(--_v-gold-soft);border:2px dashed var(--_v-amber-dark);color:var(--_v-ink)}
article.dv-rickshaw-art .errblock{background:var(--_v-rose-soft);border:2px dashed var(--_v-red);color:var(--_v-ink)}
article.dv-rickshaw-art .act{background:var(--_v-paper);border:2px dashed var(--_v-red);color:var(--_v-red);border-radius:13px}
article.dv-rickshaw-art .act.primary{background:linear-gradient(135deg,var(--_v-green),var(--_v-green-dark));border:2px solid transparent;color:var(--_v-cream);box-shadow:0 5px 0 var(--_v-green-dark)}
article.dv-rickshaw-art .act.following{background:var(--_v-mint);border-color:var(--_v-green);color:var(--_v-green-dark)}
article.dv-rickshaw-art .act:hover{box-shadow:0 12px 24px color-mix(in srgb,var(--_v-green) 32%,transparent)}
article.dv-rickshaw-art .badge{background:var(--_v-red);color:var(--_v-cream)}
article.dv-rickshaw-art .presence.avail{background:var(--_v-mint);color:var(--_v-green-dark)}
article.dv-rickshaw-art .rating-star{color:var(--_accent)}
article.dv-rickshaw-art .sk{background:var(--_v-gold-soft)}
article.dv-swiss-grid{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-top:8px solid var(--_v-swiss);border-radius:0;box-shadow:none}
article.dv-swiss-grid .well{background:var(--_v-grey);border:0;border-radius:0;color:var(--_v-ink)}
article.dv-swiss-grid .well .initial{background:var(--_v-grey);font-weight:900}
article.dv-swiss-grid h2,article.dv-swiss-grid h3,article.dv-swiss-grid h4{font-size:1.5rem;letter-spacing:-.03em}
article.dv-swiss-grid .meta{color:var(--_v-swiss);text-transform:uppercase;letter-spacing:.08em;font-size:.75rem}
article.dv-swiss-grid .chip .pill{background:var(--_v-swiss);color:var(--_v-cream);border-radius:0;text-transform:uppercase;letter-spacing:.08em;font-size:.75rem}
article.dv-swiss-grid .honour{color:var(--_v-ink);text-transform:uppercase;letter-spacing:.06em;font-size:.8125rem}
article.dv-swiss-grid .metrics,article.dv-swiss-grid .sk-metrics{background:var(--_v-grey);border-top:4px solid var(--_v-ink);border-radius:0}
article.dv-swiss-grid .cell{border-color:color-mix(in srgb,var(--_v-ink) 28%,transparent)}
article.dv-swiss-grid .clabel{color:var(--_v-swiss);letter-spacing:.14em}
article.dv-swiss-grid .cvalue,article.dv-swiss-grid .cevidence{color:var(--_v-ink)}
article.dv-swiss-grid .cwindow,article.dv-swiss-grid .updated{color:color-mix(in srgb,var(--_v-ink) 70%,var(--_v-paper))}
article.dv-swiss-grid .trigger,article.dv-swiss-grid .policy{color:var(--_v-ink)}
article.dv-swiss-grid .panel{background:var(--_v-grey);border:0;border-inline-start:6px solid var(--_v-swiss);border-radius:0;color:var(--_v-ink)}
article.dv-swiss-grid .notice,article.dv-swiss-grid .errblock,article.dv-swiss-grid .panel .stale{background:var(--_v-grey);border:0;border-inline-start:6px solid var(--_v-swiss);border-radius:0;color:var(--_v-ink)}
article.dv-swiss-grid .notice svg,article.dv-swiss-grid .errblock svg,article.dv-swiss-grid .panel .stale svg{color:var(--_v-swiss)}
article.dv-swiss-grid .act{background:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink);text-transform:uppercase;letter-spacing:.08em;font-size:.8125rem}
article.dv-swiss-grid .act.primary{background:var(--_v-swiss);border-color:transparent;color:var(--_v-cream)}
article.dv-swiss-grid .act.following{background:var(--_v-grey);color:var(--_v-ink)}
article.dv-swiss-grid .act:hover{box-shadow:inset 0 -4px 0 var(--_v-swiss)}
article.dv-swiss-grid .badge{background:var(--_v-swiss);color:var(--_v-cream);border-radius:0}
article.dv-swiss-grid .presence.avail{background:var(--_v-grey);border-radius:0;color:var(--_v-ink)}
article.dv-swiss-grid .rating-star{color:var(--_v-swiss)}
article.dv-swiss-grid .sk{background:color-mix(in srgb,var(--_v-ink) 14%,var(--_v-grey));border-radius:0}
article.dv-night-market{background:linear-gradient(150deg,var(--_v-night),var(--_v-indigo));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 48%,transparent);border-radius:24px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 36%,transparent),0 22px 48px color-mix(in srgb,var(--_v-magenta) 30%,transparent)}
article.dv-night-market .well{border-radius:20px;background:color-mix(in srgb,var(--_v-cream) 7%,transparent);border:1px solid color-mix(in srgb,var(--_v-cream) 18%,transparent);color:var(--_v-lilac)}
article.dv-night-market .well .initial{background:transparent}
article.dv-night-market .name{background:linear-gradient(90deg,var(--_v-lilac),var(--_v-magenta));-webkit-background-clip:text;background-clip:text;color:transparent}
article.dv-night-market .meta{color:color-mix(in srgb,var(--_v-cream) 72%,var(--_v-violet))}
article.dv-night-market .chip .pill{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream);box-shadow:0 10px 22px color-mix(in srgb,var(--_v-magenta) 38%,transparent)}
article.dv-night-market .honour{color:var(--_v-cream)}
article.dv-night-market .metrics,article.dv-night-market .sk-metrics{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_v-violet) 42%,transparent);border-radius:18px}
article.dv-night-market .cell{border-color:color-mix(in srgb,var(--_v-violet) 36%,transparent)}
article.dv-night-market .clabel{color:var(--_v-lilac);letter-spacing:.16em}
article.dv-night-market .cvalue{color:var(--_v-cream)}
article.dv-night-market .cevidence,article.dv-night-market .reasons{color:color-mix(in srgb,var(--_v-cream) 86%,var(--_v-violet))}
article.dv-night-market .cwindow,article.dv-night-market .updated,article.dv-night-market .panel .muted{color:color-mix(in srgb,var(--_v-cream) 64%,var(--_v-violet))}
article.dv-night-market .trigger,article.dv-night-market .policy{color:var(--_v-lilac)}
article.dv-night-market .panel{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_v-violet) 42%,transparent);border-radius:18px;color:var(--_v-cream)}
article.dv-night-market .notice,article.dv-night-market .errblock,article.dv-night-market .panel .stale{background:color-mix(in srgb,var(--_v-cream) 7%,transparent);border-color:color-mix(in srgb,var(--_v-magenta) 52%,transparent);color:var(--_v-cream)}
article.dv-night-market .notice svg,article.dv-night-market .errblock svg,article.dv-night-market .panel .stale svg{color:var(--_v-gold2)}
article.dv-night-market .act{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_v-cream) 20%,transparent);color:var(--_v-cream);border-radius:15px}
article.dv-night-market .act.primary{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));border-color:transparent;color:var(--_v-cream);box-shadow:0 14px 28px color-mix(in srgb,var(--_v-magenta) 38%,transparent)}
article.dv-night-market .act.following{background:color-mix(in srgb,var(--_v-violet) 34%,var(--_v-indigo));color:var(--_v-cream)}
article.dv-night-market .act:hover{box-shadow:0 16px 32px color-mix(in srgb,var(--_v-magenta) 42%,transparent)}
article.dv-night-market .badge{background:var(--_v-magenta);color:var(--_v-cream)}
article.dv-night-market .presence{color:color-mix(in srgb,var(--_v-cream) 82%,var(--_v-violet))}
article.dv-night-market .presence.avail{background:transparent;border:1px solid color-mix(in srgb,var(--_v-green-soft) 55%,transparent);color:var(--_v-green-soft)}
article.dv-night-market .rating-star{color:var(--_v-gold)}
article.dv-night-market .sk{background:color-mix(in srgb,var(--_v-violet) 34%,var(--_v-indigo))}
article.dv-night-market .sk::after{background:var(--_v-cream)}
article.dv-night-market :focus-visible{outline:3px solid var(--_v-lilac);outline-offset:2px}
article.dv-deal-machine{background:var(--_v-cream2);color:var(--_v-ink);border:1px solid var(--_v-sand);border-radius:12px;padding:var(--_sp5);gap:var(--_sp4)}
article.dv-deal-machine .well{inline-size:56px;block-size:56px;border-radius:14px;background:linear-gradient(160deg,var(--_v-cream2),var(--_v-sand));border:2px solid var(--_v-orange);color:var(--_v-orange)}
article.dv-deal-machine .well .initial{background:transparent;font-weight:900}
article.dv-deal-machine .name{text-transform:uppercase;font-style:italic;font-weight:900}
article.dv-deal-machine .meta{color:color-mix(in srgb,var(--_v-orange) 72%,var(--_v-ink))}
article.dv-deal-machine .chip .pill{background:var(--_v-yellow);color:var(--_v-ink);font-weight:900}
article.dv-deal-machine .honour{color:color-mix(in srgb,var(--_v-orange) 72%,var(--_v-ink))}
article.dv-deal-machine .metrics,article.dv-deal-machine .sk-metrics{background:var(--_v-paper);border:1px solid var(--_v-sand);border-radius:12px;padding:var(--_sp4)}
article.dv-deal-machine .metrics ul{gap:var(--_sp3)}
article.dv-deal-machine .cell{border-color:var(--_v-sand)}
article.dv-deal-machine .clabel{color:color-mix(in srgb,var(--_v-orange) 78%,var(--_v-ink))}
article.dv-deal-machine .cvalue{color:var(--_v-ink);font-size:1.125rem;font-weight:900}
article.dv-deal-machine .cevidence{color:var(--_v-ink)}
article.dv-deal-machine .cwindow,article.dv-deal-machine .updated{color:color-mix(in srgb,var(--_v-ink) 68%,var(--_v-cream2))}
article.dv-deal-machine .trigger,article.dv-deal-machine .policy{color:color-mix(in srgb,var(--_v-orange) 78%,var(--_v-ink))}
article.dv-deal-machine .panel{background:linear-gradient(160deg,var(--_v-cream2),var(--_v-sand));border:1px solid var(--_v-sand);border-radius:14px;color:var(--_v-ink)}
article.dv-deal-machine .notice,article.dv-deal-machine .panel .stale{background:var(--_v-gold-soft);border-color:var(--_v-amber-dark);color:var(--_v-ink)}
article.dv-deal-machine .errblock{background:var(--_v-rose-soft);border-color:var(--_v-red);color:var(--_v-ink)}
article.dv-deal-machine .actions{gap:var(--_sp3)}
article.dv-deal-machine .act{background:var(--_v-paper);border:2px solid var(--_v-orange);border-radius:9px;color:color-mix(in srgb,var(--_v-orange) 78%,var(--_v-ink));text-transform:uppercase;letter-spacing:.04em}
article.dv-deal-machine .act.primary{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));border-color:transparent;color:var(--_v-cream);box-shadow:0 10px 20px color-mix(in srgb,var(--_v-orange) 34%,transparent)}
article.dv-deal-machine .act.following{background:var(--_v-yellow);border-color:transparent;color:var(--_v-ink)}
article.dv-deal-machine .act:hover{box-shadow:0 14px 26px color-mix(in srgb,var(--_v-orange) 40%,transparent)}
article.dv-deal-machine .badge{background:var(--_v-orange);color:var(--_v-cream)}
article.dv-deal-machine .presence.avail{background:var(--_v-mint);color:var(--_v-green-dark)}
article.dv-deal-machine .rating-star{color:var(--_v-orange)}
article.dv-deal-machine .sk{background:var(--_v-sand)}
article.dv-soft-clay{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border:1px solid var(--_v-clay-pale);border-radius:32px;box-shadow:0 20px 40px color-mix(in srgb,var(--_v-clay) 22%,transparent)}
article.dv-soft-clay .well{border-radius:24px;background:linear-gradient(150deg,var(--_v-clay-pale),var(--_v-clay-soft));border:0;color:var(--_v-clay);box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-cream) 62%,transparent),inset 0 -10px 18px color-mix(in srgb,var(--_v-clay) 16%,transparent)}
article.dv-soft-clay .well .initial{background:transparent}
article.dv-soft-clay .meta{color:color-mix(in srgb,var(--_v-clay-ink) 72%,var(--_v-clay-bg))}
article.dv-soft-clay .chip .pill{background:var(--_v-paper);color:var(--_v-clay);box-shadow:0 8px 18px color-mix(in srgb,var(--_v-clay) 20%,transparent)}
article.dv-soft-clay .honour{color:var(--_v-clay)}
article.dv-soft-clay .metrics,article.dv-soft-clay .sk-metrics{background:linear-gradient(150deg,var(--_v-paper),var(--_v-clay-pale));border:0;border-radius:24px;box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-cream) 62%,transparent)}
article.dv-soft-clay .cell{border-color:color-mix(in srgb,var(--_v-clay) 26%,transparent)}
article.dv-soft-clay .clabel{color:var(--_v-clay)}
article.dv-soft-clay .cvalue,article.dv-soft-clay .cevidence{color:var(--_v-clay-ink)}
article.dv-soft-clay .cwindow,article.dv-soft-clay .updated{color:color-mix(in srgb,var(--_v-clay-ink) 68%,var(--_v-clay-bg))}
article.dv-soft-clay .trigger,article.dv-soft-clay .policy{color:var(--_v-clay)}
article.dv-soft-clay .panel{background:var(--_v-paper);border:1px solid var(--_v-clay-pale);border-radius:24px;color:var(--_v-clay-ink)}
article.dv-soft-clay .notice,article.dv-soft-clay .panel .stale{background:var(--_v-clay-pale);border-color:var(--_v-clay-soft);border-radius:18px;color:var(--_v-clay-ink)}
article.dv-soft-clay .errblock{background:var(--_v-rose-soft);border-color:var(--_v-clay-soft);border-radius:18px;color:var(--_v-clay-ink)}
article.dv-soft-clay .act{background:var(--_v-paper);border:1px solid var(--_v-clay-pale);border-radius:999px;color:var(--_v-clay-ink)}
article.dv-soft-clay .act.primary{background:var(--_v-clay-ink);border-color:transparent;color:var(--_v-clay-bg);box-shadow:0 14px 26px color-mix(in srgb,var(--_v-clay-ink) 34%,transparent)}
article.dv-soft-clay .act.following{background:var(--_v-clay-soft);border-color:transparent;color:var(--_v-clay-ink)}
article.dv-soft-clay .act:hover{box-shadow:0 16px 30px color-mix(in srgb,var(--_v-clay) 28%,transparent)}
article.dv-soft-clay .badge{background:var(--_v-clay-ink);color:var(--_v-clay-bg)}
article.dv-soft-clay .presence.avail{background:var(--_v-mint);color:var(--_v-green-dark)}
article.dv-soft-clay .rating-star{color:var(--_v-clay)}
article.dv-soft-clay .sk{background:var(--_v-clay-pale);border-radius:16px}
@media(prefers-reduced-motion:reduce){article.dv .act,article.dv .chip .chev,article.dv .trigger .chev{transition:none}article.dv .spn,article.dv .sk::after{animation:none}article.dv .act:active{transform:none}}
:host([motion="reduce"]) article.dv .act,:host([motion="reduce"]) article.dv .chip .chev,:host([motion="reduce"]) article.dv .trigger .chev{transition:none}
:host([motion="reduce"]) article.dv .spn,:host([motion="reduce"]) article.dv .sk::after{animation:none}
:host([motion="reduce"]) article.dv .act:active{transform:none}
@media(forced-colors:active){
article.dv,article.dv .metrics,article.dv .sk-metrics,article.dv .panel,article.dv .notice,article.dv .errblock,article.dv .panel .stale,article.dv .well{background:Canvas;color:CanvasText;border-color:CanvasText;box-shadow:none}
article.dv .well .initial{background:Highlight;color:HighlightText}
article.dv .name,article.dv .meta,article.dv .clabel,article.dv .cvalue,article.dv .cevidence,article.dv .cwindow,article.dv .updated,article.dv .honour,article.dv .reasons,article.dv .presence,article.dv .panel .muted{background:none;color:CanvasText}
article.dv .cell{border-color:CanvasText}
article.dv .chip .pill,article.dv .presence.avail{background:Canvas;color:CanvasText;border:1px solid CanvasText;box-shadow:none}
article.dv .act,article.dv .act.primary{background:ButtonFace;color:ButtonText;border-color:ButtonBorder;box-shadow:none}
article.dv .act.following,article.dv .badge{background:Highlight;color:HighlightText;border-color:Highlight;box-shadow:none}
article.dv .act[aria-disabled="true"]{background:ButtonFace;color:GrayText}
article.dv .trigger,article.dv .policy{color:LinkText}
article.dv .notice svg,article.dv .errblock svg,article.dv .panel .stale svg,article.dv .rating-star{color:CanvasText}
article.dv .sk{background:Canvas;border:1px solid CanvasText}article.dv .sk::after{display:none}
article.dv-rickshaw-art::before{display:none}
article.dv :focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
`;
const METRICS = [
  { key: "response", label: "metricResponseLabel", def: "metricResponseDef", unit: "chats", kind: "good", dur: 89 * DAY, lag: 24 * HOUR },
  { key: "dispatch", label: "metricDispatchLabel", def: "metricDispatchDef", unit: "orders", kind: "good", dur: 88 * DAY, lag: 48 * HOUR },
  { key: "cancellation", label: "metricCancellationLabel", def: "metricCancellationDef", unit: "orders", kind: "bad", dur: 90 * DAY, lag: 14 * DAY },
  { key: "disputes", label: "metricDisputesLabel", def: "metricDisputesDef", unit: "orders", kind: "per100", dur: 180 * DAY, lag: 30 * DAY }
];
const CLAIM_LABEL = { delivery: "claimDelivery", returns: "claimReturns", cod: "claimCod",
  protection: "claimProtection", warranty: "claimWarranty", authenticity: "claimAuthenticity" };
const ID_LABEL = { "contact-confirmed": "identityContact", "identity-checked": "identityIdentity",
  "business-checked": "identityBusiness" };
const ID_TIER = { "contact-confirmed": "identityTierContact", "identity-checked": "identityTierIdentity",
  "business-checked": "identityTierBusiness" };
let SEQ = 0;
class BzSellerCard extends HTMLElement {
  static observedAttributes = ATTRS;
  constructor() {
    super();
    this._uid = ++SEQ;
    this._seller = null; this._strings = null;
    this._open = false; this._opener = "trigger"; this._discControlled = false;
    this._imgFailSrc = null; this._warned = new Set(); this._lastFollowing = null;
    this._lastEntity = null; this._status = ""; this._followReq = null; this._rendered = false;
    const pre = {};
    for (const a of BASE) {
      const p = a.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      if (Object.prototype.hasOwnProperty.call(this, p)) { pre[p] = this[p]; delete this[p]; }
    }
    for (const p of ["seller", "strings", "disclosureOpen", "variant"]) {
      if (Object.prototype.hasOwnProperty.call(this, p)) { pre[p] = this[p]; delete this[p]; }
    }
    this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `<style>${CSS}</style><article hidden></article>`;
    this._art = this.shadowRoot.querySelector("article");
    this.shadowRoot.addEventListener("click", (e) => this._click(e));
    this.shadowRoot.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this._open && e.target.closest?.(".panel")) {
        if (bzStack().entries.length) return;
        e.preventDefault(); e.stopPropagation(); this._toggleDisc(this._opener, true);
      }
    });
    this.shadowRoot.addEventListener("error", (e) => {
      if (e.target?.tagName === "IMG") { this._imgFailSrc = e.target.getAttribute("src"); this._render(); }
    }, true);
    for (const [p, v] of Object.entries(pre)) this[p] = v;
  }
  connectedCallback() {
    this._onVis = () => this._syncPause();
    document.addEventListener("visibilitychange", this._onVis);
    if (typeof IntersectionObserver !== "undefined" && !this._io) {
      this._io = new IntersectionObserver((es) => {
        this._offscreen = !es[es.length - 1]?.isIntersecting;
        this._syncPause();
      });
      this._io.observe(this);
    }
    this._render();
  }
  disconnectedCallback() {
    if (this._onVis) document.removeEventListener("visibilitychange", this._onVis);
    this._io?.disconnect(); this._io = null;
  }
  _syncPause() {
    this._art?.classList.toggle("paused", !!this._offscreen || document.hidden);
  }
  attributeChangedCallback() { if (this.isConnected) this._render(); }
  focus() { this.shadowRoot.querySelector("[data-focus]")?.focus(); }
  get seller() { return this._seller; }
  set seller(v) { this._seller = isObj(v) ? v : null; this._render(); }
  get strings() { return this._strings; }
  set strings(v) { this._strings = isObj(v) ? v : null; this._render(); }
  get disclosureOpen() { return this._open; }
  set disclosureOpen(v) { this._discControlled = true; this._open = !!v; this._render(); }
  get variant() { const v = this.a("variant");
    return DESIGN_VARIANTS.includes(v) ? v : "default"; }
  set variant(v) { if (v === null || v === undefined) this.removeAttribute("variant");
    else this.setAttribute("variant", String(v)); }
  warn(field, why) {
    const k = field + ":" + why;
    this._warned.add(k); /* invalid blocks render unavailable; no console output */
  }
  a(n) { return this.getAttribute(n); }
  s(n) { return txt(this.a(n)); }
  boolAttr(n) {
    if (!this.hasAttribute(n)) return false;
    if (this.a(n) === "false") { this.warn(n, "presence-only boolean; false treated as absent"); return false; }
    return true;
  }
  bn() {
    const s = this._strings || this._jsonAttr("strings");
    return bzLocale(this) === "bn" && !!(s && isObj(s.bn) && Object.keys(s.bn).length);
  }
  sys(cls = "P") {
    const n = this.a("numerals");
    if (n === "latn" || n === "beng") return n;
    /* Class M (metrics, badges, ratings) defaults Latin; class P
       (prose counts, dates) follows a host-asserted Bangla catalog. */
    return cls === "M" ? "latn" : this.bn() ? "beng" : "latn";
  }
  _jsonAttr(n) {
    const raw = this.a(n);
    if (raw === null) return null;
    try { const v = JSON.parse(raw); return isObj(v) ? v : null; }
    catch { this.warn(n, "invalid JSON ignored"); return null; }
  }
  t(k, vars = {}) {
    const loc = bzLocale(this);
    const cat = this._strings || this._jsonAttr("strings");
    const over = this.s("label-" + kebab(k));
    let v = over || (cat && cat[loc] && cat[loc][k]) || (cat && cat[k])
      || (cat && cat.en && cat.en[k]) || STR[k] || k;
    v = String(v);
    const need = [...String(STR[k] || "").matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
    if (need.some((p) => !v.includes("{" + p + "}"))) {
      this.warn("strings." + k, "template missing required placeholder; catalog default used");
      v = String(STR[k] || k);
    }
    return v.replace(/\{(\w+)\}/g, (_, x) => vars[x] ?? "");
  }
  num(n, cls = "P") { return bzCount(n, this.sys(cls)); }
  dec(x, cls = "P") { return bzDig(x.toFixed(1), this.sys(cls)); }
  dateFmt(ms, monthYear) {
    const P = {};
    for (const p of new Intl.DateTimeFormat("en-GB-u-nu-latn",
      { timeZone: "Asia/Dhaka", year: "numeric", month: "numeric", day: "numeric" })
      .formatToParts(new Date(ms))) P[p.type] = Number(p.value);
    const mo = (this.bn()
      ? ["জানু", "ফেব্রু", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টে", "অক্টো", "নভে", "ডিসে"]
      : ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"])[P.month - 1];
    return monthYear ? `${mo} ${bzDig(P.year, this.sys())}`
      : `${bzDig(P.day, this.sys())} ${mo} ${bzDig(P.year, this.sys())}`;
  }
  timeFmt(ms) {
    const s = new Intl.DateTimeFormat("en-GB-u-nu-latn",
      { timeZone: "Asia/Dhaka", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(ms));
    return bzDig(s, this.sys());
  }
  dhakaParts(ms) {
    const P = {};
    for (const p of new Intl.DateTimeFormat("en-GB-u-nu-latn",
      { timeZone: "Asia/Dhaka", year: "numeric", month: "numeric", day: "numeric",
        hour: "numeric", minute: "numeric", second: "numeric", hour12: false })
      .formatToParts(new Date(ms))) if (p.type !== "literal") P[p.type] = Number(p.value);
    if (P.hour === 24) P.hour = 0;
    return P;
  }
  _identity(raw, asOf) {
    if (raw === undefined || raw === null) return null;
    if (!isObj(raw)) { this.warn("seller.identity", "not an object; omitted"); return null; }
    const tier = raw.tier;
    if (tier === "none") {
      const verifier = txt(raw.verifier), checkedAt = parseDt(raw.checkedAt);
      if (!verifier || checkedAt === null) { this.warn("seller.identity", "none tier needs verifier and date; omitted"); return null; }
      return { state: "none", verifier, checkedAt };
    }
    if (!ID_LABEL[tier]) { this.warn("seller.identity.tier", "unknown tier; omitted"); return null; }
    const f = { tier, verifier: txt(raw.verifier), scope: txt(raw.scope), limit: txt(raw.limit),
      remedy: txt(raw.remedy), policyLabel: txt(raw.policyLabel),
      checkedAt: parseDt(raw.checkedAt), expiresAt: parseDt(raw.expiresAt),
      policyHref: validUrl(raw.policyHref), target: raw.target === "_blank" ? "_blank" : null };
    if (!f.verifier || !f.scope || !f.limit || !f.remedy || !f.policyLabel
      || f.checkedAt === null || f.expiresAt === null || !f.policyHref
      || f.expiresAt < f.checkedAt) {
      this.warn("seller.identity", "incomplete attestation; omitted whole"); return null;
    }
    if ([f.verifier, f.scope, f.limit, f.remedy, f.policyLabel].some((x) => bannedIn(x, false))) {
      this.warn("seller.identity", "banned unqualified vocabulary; omitted"); return null;
    }
    if (/(?:\d[\s-]?){7,}/.test(f.scope)) {
      this.warn("seller.identity.scope", "digit sequence resembling a document number; omitted"); return null;
    }
    const ref = asOf !== null ? asOf : Date.now();
    if (f.checkedAt > ref + HOUR) { this.warn("seller.identity", "checked in the future; omitted"); return null; }
    f.state = f.expiresAt < ref ? "expired" : "current";
    return f;
  }
  _claim(raw) {
    if (raw === undefined || raw === null) return null;
    if (!isObj(raw) || !CLAIM_LABEL[raw.kind]) {
      if (raw !== undefined && raw !== null) this.warn("seller.trustClaim", "unknown kind; omitted");
      return null;
    }
    const f = { id: txt(raw.id), kind: raw.kind, guarantor: txt(raw.guarantor),
      scope: txt(raw.scope), limit: txt(raw.limit), remedy: txt(raw.remedy),
      policyLabel: txt(raw.policyLabel), policyHref: validUrl(raw.policyHref),
      validUntil: parseDt(raw.validUntil), asOf: parseDt(raw.asOf),
      target: raw.target === "_blank" ? "_blank" : null };
    const caps = { guarantor: 60, scope: 120, limit: 80, remedy: 160 };
    if (!f.id || !f.guarantor || !f.scope || !f.limit || !f.remedy || !f.policyLabel || !f.policyHref
      || f.validUntil === null || f.asOf === null || f.validUntil <= f.asOf
      || !(/[0-9]/.test(bzFold(f.limit)) || BOUND_WORD.test(f.limit.toLowerCase()))
      || DEFERRAL.test(f.limit.toLowerCase()) || DEFERRAL.test(f.remedy.toLowerCase())
      || POLICY_VERB.test(f.policyLabel.toLowerCase())
      || Object.entries(caps).some(([k, cap]) => [...f[k]].length > cap)) {
      this.warn("seller.trustClaim", "incomplete or over length cap; omitted whole"); return null;
    }
    if ([f.guarantor, f.scope, f.limit, f.remedy, f.policyLabel].some((x) => bannedIn(x, false))) {
      this.warn("seller.trustClaim", "banned unqualified vocabulary; omitted"); return null;
    }
    return f;
  }
  _honour(raw) {
    if (raw === undefined || raw === null) return null;
    if (!isObj(raw)) { this.warn("seller.honour", "not an object; omitted"); return null; }
    const f = { id: txt(raw.id), name: txt(raw.name), source: txt(raw.source), glyphOnly: raw.glyphOnly === true,
      awardedAt: parseDt(raw.awardedAt, true), gate: isObj(raw.metricGate) ? raw.metricGate : null };
    if (!f.id || !f.name || !f.source || f.awardedAt === null) {
      this.warn("seller.honour", "needs id, name, source and date; omitted"); return null;
    }
    if (bannedIn(f.name, true) || bannedIn(f.source, true)) {
      this.warn("seller.honour", "banned unqualified vocabulary; omitted"); return null;
    }
    return f;
  }
  _rateCell(def, raw, rec, declarations) {
    const label = this.t(def.label);
    const base = { key: def.key, label, def: this.t(def.def), state: "unavailable",
      value: this.t("notAvailable"), evidence: [], window: this.t("windowUnknown"),
      sentence: "", excluded: null, denominator: null, cap: false, small: false };
    const unavail = (reasonKey, window) => {
      base.evidence = [this.t(reasonKey)];
      if (window) base.window = window;
      base.sentence = this.t("cellUnavailableSentence",
        { label, reason: this.t(reasonKey), window: base.window });
      return base;
    };
    if (!rec || rec.asOf === null || rec.epochStart === null)
      return unavail(raw === undefined ? "noDataSupplied" : "dataFailedValidation");
    if (raw === undefined || raw === null) return unavail("noDataSupplied");
    if (!isObj(raw)) { this.warn("record." + def.key, "not an object"); return unavail("dataFailedValidation"); }
    const n = cnt(raw.numerator), d = cnt(raw.denominator), ex = cnt(raw.excluded);
    const ws = parseDt(raw.windowStart), we = parseDt(raw.windowEnd);
    const winLabel = ws !== null && ws > rec.asOf - def.dur - def.lag + HOUR
      ? this.t("windowSince", { date: this.dateFmt(ws) })
      : this.t(def.key === "disputes" ? "window180" : "window90");
    if (n === null || d === null || ex === null || n > d || ws === null || we === null
      || we > rec.asOf || ws < rec.epochStart - HOUR || we < ws) {
      this.warn("record." + def.key, "counts or window failed validation");
      return unavail("dataFailedValidation", winLabel);
    }
    const expectEnd = rec.asOf - def.lag, expectStart = expectEnd - def.dur;
    const truncated = rec.epochStart > expectStart + HOUR;
    const windowOk = truncated
      ? Math.abs(ws - rec.epochStart) <= HOUR && Math.abs(we - expectEnd) <= HOUR && we >= ws
      : Math.abs(ws - expectStart) <= HOUR && Math.abs(we - expectEnd) <= HOUR;
    if (!windowOk) {
      this.warn("record." + def.key, "window does not match the defined cohort");
      return unavail("dataFailedValidation", winLabel);
    }
    let median = null;
    if (def.key === "response") {
      if (n > 0) {
        median = cnt(raw.medianResponseMinutes);
        if (!median || median > 1440) {
          this.warn("record.response.medianResponseMinutes", "required, positive and within 24 hours when numerator is positive");
          return unavail("dataFailedValidation", winLabel);
        }
      } else if (raw.medianResponseMinutes !== undefined && raw.medianResponseMinutes !== null) {
        this.warn("record.response.medianResponseMinutes", "must be absent when numerator is zero");
        return unavail("dataFailedValidation", winLabel);
      }
    }
    const dispEx = raw.disruptionExcluded === undefined ? 0 : cnt(raw.disruptionExcluded);
    if (dispEx === null || dispEx > ex
      || (dispEx > 0 && !declarations.some((x) => x.startsAt <= we && x.endsAt >= ws))) {
      this.warn("record." + def.key + ".disruptionExcluded", "no covering platform declaration");
      return unavail("dataFailedValidation", winLabel);
    }
    let outcomes = null;
    if (def.key === "disputes" && raw.disputeOutcomes !== undefined) {
      const o = raw.disputeOutcomes;
      if (isObj(o) && cnt(o.buyer) !== null && cnt(o.seller) !== null && cnt(o.open) !== null
        && o.buyer + o.seller + o.open === n) outcomes = o;
      else this.warn("record.disputes.disputeOutcomes", "split does not sum to numerator; omitted");
    }
    const fraction = this.t(def.unit === "chats" ? "fractionChats" : "fractionOrders",
      { numerator: this.num(n, "M"), denominator: this.num(d, "M") });
    const cap = ex + d > 0 && ex / (ex + d) > 0.05;
    const suppressPct = cap || rec.age > 7 * DAY;
    let pctText = null, pctName = null;
    if (d >= 10 && !suppressPct) {
      if (def.kind === "good") {
        if (n === 0) { if (d >= 100) { pctText = this.t("percent", { percent: this.num(0, "M") }); pctName = pctText; } }
        else {
          const floored = Math.floor(100 * n / d);
          if (floored === 0) { pctText = this.t("percentLessThanOne"); pctName = pctText; }
          else {
            const shown = n === d && d < 100 ? 99 : floored;
            pctText = this.t("percent", { percent: this.num(shown, "M") }); pctName = pctText;
          }
        }
      } else {
        if (n === 0) {
          if (d >= 100) {
            const z = this.dec(0, "M");
            pctText = def.kind === "per100" ? this.t("per100", { value: z }) : this.t("percent", { percent: z });
            pctName = pctText;
          }
        } else {
          const tenth = Math.ceil(1000 * n / d) / 10;
          const shown = this.dec(tenth, "M");
          pctText = def.kind === "per100" ? this.t("per100", { value: shown }) : this.t("percent", { percent: shown });
          pctName = pctText;
        }
      }
    }
    const medianText = median === null ? null : median < 60
      ? this.t("median", { duration: this.t("durationMinutes", { count: this.num(Math.ceil(median), "M") }) })
      : this.t("median", { duration: this.t("durationHours", { count: this.dec(Math.ceil(median / 6) / 10, "M") }) });
    const medianName = median === null ? null : median < 60
      ? this.t("medianMinutesName", { count: this.num(Math.ceil(median), "M") })
      : this.t("medianHoursName", { count: this.dec(Math.ceil(median / 6) / 10, "M") });
    base.state = "ok"; base.excluded = ex; base.denominator = d; base.cap = cap;
    base.small = d >= 10 && d <= 29; base.outcomes = outcomes; base.window = winLabel;
    if (d === 0) {
      base.value = this.t(def.unit === "chats" ? "noEligibleChats" : "noEligibleOrders");
      base.evidence = [this.t(def.unit === "chats" ? "noEligibleChatsEvidence" : "noEligibleOrdersEvidence")];
      base.sentence = this.t("cellSentence", { label, evidence: base.value, window: winLabel });
      return base;
    }
    if (d < 10) {
      base.value = fraction;
      base.evidence = medianText ? [medianText, this.t("smallSample")] : [this.t("smallSample")];
    } else if (d < 30) {
      base.value = pctText
        ? this.t(def.kind === "per100" ? "fractionPer100" : "fractionPercent", { fraction, percent: pctText, value: pctText })
        : fraction;
      base.evidence = medianText ? [medianText] : [fraction];
      if (suppressPct && rec.age > 7 * DAY) base.evidence.push(this.t("recordTooOldRate"));
    } else {
      base.value = pctText || fraction;
      base.evidence = medianText ? [medianText, fraction] : [fraction];
      if (!pctText && suppressPct && rec.age > 7 * DAY) base.evidence.push(this.t("recordTooOldRate"));
    }
    const nameParts = [fraction];
    if (pctName) nameParts.push(pctName);
    if (medianName) nameParts.push(medianName);
    if (d < 10) nameParts.push(this.t("smallSample"));
    base.sentence = this.t("cellSentence",
      { label, evidence: nameParts.join(", "), window: winLabel });
    base.fraction = fraction;
    return base;
  }
  _tenureCell(raw, rec) {
    const label = this.t("metricTenureLabel");
    const base = { key: "tenure", label, def: this.t("metricTenureDef"), state: "unavailable",
      value: this.t("notAvailable"), evidence: [], window: this.t("windowUnknown"),
      sentence: "", excluded: null, denominator: null, cap: false, small: false };
    const unavail = (reasonKey) => {
      base.evidence = [this.t(reasonKey)];
      base.sentence = this.t("cellUnavailableSentence",
        { label, reason: this.t(reasonKey), window: base.window });
      return base;
    };
    if (!rec || rec.asOf === null || rec.epochStart === null)
      return unavail(raw === undefined ? "noDataSupplied" : "dataFailedValidation");
    if (raw === undefined || raw === null) return unavail("noDataSupplied");
    if (!isObj(raw)) { this.warn("record.tenure", "not an object"); return unavail("dataFailedValidation"); }
    if (raw.firstSaleAt === undefined || raw.firstSaleAt === null) {
      const active = raw.activeMonths, sales = raw.completedSales;
      if ((active !== undefined && active !== null && active !== 0)
        || (sales !== undefined && sales !== null && sales !== 0)) {
        this.warn("record.tenure", "counts without a first sale");
        return unavail("dataFailedValidation");
      }
      base.state = "ok"; base.value = this.t("tenureNoSale");
      base.evidence = [this.t("tenureNoSaleEvidence")];
      base.window = this.t("tenureNoSaleWindow");
      base.sentence = this.t("cellSentence",
        { label, evidence: base.value, window: base.window });
      return base;
    }
    const first = parseDt(raw.firstSaleAt);
    const active = cnt(raw.activeMonths), sales = cnt(raw.completedSales);
    if (first === null || first > rec.asOf || first < rec.epochStart - HOUR
      || !active || sales === null || sales < active) {
      this.warn("record.tenure", "first sale, active months or completed sales failed validation");
      return unavail("dataFailedValidation");
    }
    const a = this.dhakaParts(first), b = this.dhakaParts(rec.asOf);
    const monthSpan = (b.year - a.year) * 12 + (b.month - a.month) + 1;
    if (active > monthSpan) {
      this.warn("record.tenure.activeMonths", "exceeds calendar months since first sale");
      return unavail("dataFailedValidation");
    }
    let months = (b.year - a.year) * 12 + (b.month - a.month);
    const lastDay = new Date(Date.UTC(b.year, b.month, 0)).getUTCDate();
    const annivDay = Math.min(a.day, lastDay);
    const bTime = b.hour * 3600 + b.minute * 60 + b.second;
    const aTime = a.hour * 3600 + a.minute * 60 + a.second;
    if (b.day < annivDay || (b.day === annivDay && bTime < aTime)) months -= 1;
    if (months < 0) months = 0;
    const years = Math.floor(months / 12), rem = months % 12;
    base.state = "ok";
    base.value = months === 0 ? this.t("tenureUnderMonth")
      : years && rem ? this.t(years === 1 ? (rem === 1 ? "tenureYearMonth" : "tenureYearMonths")
          : (rem === 1 ? "tenureYearsMonth" : "tenureYearsMonths"),
          { years: this.num(years), months: this.num(rem) })
      : years ? this.t(years === 1 ? "tenureYear" : "tenureYears", { years: this.num(years) })
      : this.t(rem === 1 ? "tenureMonth" : "tenureMonths", { months: this.num(rem) });
    base.evidence = [
      this.t("tenureActive", { active: this.num(active), total: this.num(monthSpan) }),
      sales === 1 ? this.t("completedSale") : this.t("completedSales", { count: this.num(sales) })
    ];
    base.window = this.t("windowSince", { date: this.dateFmt(first, true) });
    base.sentence = this.t("cellSentence",
      { label, evidence: base.value + ", " + base.evidence.join(", "), window: base.window });
    return base;
  }
  _data() {
    const seller = this._seller || this._jsonAttr("seller") || {};
    const entityId = this.s("entity-id");
    const name = txt(seller.name) || this.s("name");
    if (seller.name !== undefined && this.a("name") !== null && txt(seller.name))
      this.warn("name", "structured property wins over attribute");
    const kind = this.a("kind") === "compact" ? "compact" : "full";
    if (this.a("kind") !== null && !["full", "compact"].includes(this.a("kind")))
      this.warn("kind", "unknown enum; full used");
    const context = this.a("context") === "standalone" ? "standalone" : "list";
    const heading = ["2", "3", "4"].includes(this.a("heading-level")) ? this.a("heading-level") : "3";
    const lifecycleRaw = seller.lifecycle !== undefined ? seller.lifecycle : this.a("lifecycle");
    const lifecycle = ["new", "established", "paused", "closed"].includes(lifecycleRaw) ? lifecycleRaw : null;
    if (lifecycleRaw !== undefined && lifecycleRaw !== null && !lifecycle)
      this.warn("lifecycle", "unknown enum; no lifecycle copy rendered");
    let following;
    if (typeof seller.following === "boolean") following = seller.following;
    else {
      if (seller.following !== undefined) this.warn("seller.following", "not boolean; attribute used");
      following = this.boolAttr("following");
    }
    let followerCount = null;
    if (seller.followerCount !== undefined && seller.followerCount !== null) {
      followerCount = cnt(seller.followerCount);
      if (followerCount === null) this.warn("seller.followerCount", "not an exact count; omitted");
    } else if (this.a("follower-count") !== null) {
      const raw = bzFold(this.a("follower-count"));
      followerCount = /^(0|[1-9][0-9]*)$/.test(raw) && Number.isSafeInteger(Number(raw)) ? Number(raw) : null;
      if (followerCount === null) this.warn("follower-count", "not an exact count; omitted");
    }
    const logoSrc = seller.logoSrc === undefined ? null : validUrl(seller.logoSrc);
    if (seller.logoSrc !== undefined && !logoSrc) this.warn("seller.logoSrc", "URL rejected; initials used");
    const loc = isObj(seller.location) ? seller.location : {};
    const location = [txt(loc.district), txt(loc.division)].filter(Boolean);
    let rating = null;
    if (seller.rating !== undefined && seller.rating !== null) {
      const r = seller.rating;
      if (isObj(r) && r.scope === "seller-verified-delivery"
        && typeof r.value === "number" && Number.isFinite(r.value) && r.value > 0 && r.value <= 5
        && cnt(r.count) !== null && r.count > 0) {
        let shown = Math.floor(r.value * 10) / 10;
        shown = Math.max(1.1, Math.min(r.unanimous === true ? 5 : 4.9, shown));
        rating = { shown, count: r.count };
      } else this.warn("seller.rating", "scope, value or count failed validation; omitted");
    }
    const recRaw = isObj(seller.record) ? seller.record : null;
    let rec = null;
    if (recRaw) {
      const asOf = parseDt(recRaw.asOf), epochStart = parseDt(recRaw.epochStart);
      rec = { asOf, epochStart, age: asOf === null ? null : Date.now() - asOf,
        firstActivityAt: parseDt(recRaw.firstActivityAt) };
      if (asOf === null || epochStart === null || epochStart > asOf || rec.age < -HOUR) {
        this.warn("seller.record", "asOf/epochStart missing or inconsistent; metrics unavailable");
        rec = { asOf: null, epochStart: null, age: null, firstActivityAt: null };
      }
    }
    const declarations = [];
    if (recRaw && Array.isArray(recRaw.disruptionDeclarations)) {
      for (const x of recRaw.disruptionDeclarations) {
        const startsAt = isObj(x) ? parseDt(x.startsAt) : null;
        const endsAt = isObj(x) ? parseDt(x.endsAt) : null;
        if (isObj(x) && txt(x.id) && txt(x.zoneLabel) && startsAt !== null && endsAt !== null && endsAt >= startsAt)
          declarations.push({ id: txt(x.id), zoneLabel: txt(x.zoneLabel), startsAt, endsAt });
        else this.warn("record.disruptionDeclarations", "invalid declaration omitted");
      }
    }
    const cells = METRICS.map((def) =>
      this._rateCell(def, recRaw ? recRaw[def.key] : undefined, rec, declarations));
    cells.push(this._tenureCell(recRaw ? recRaw.tenure : undefined, rec));
    const identity = this._identity(seller.identity, rec ? rec.asOf : null);
    const claim = this._claim(seller.trustClaim);
    let honour = this._honour(seller.honour);
    let honourGlyph = false;
    if (honour) {
      if (!honour.gate) honourGlyph = true;
      else {
        const g = honour.gate;
        const cell = cells.find((c) => c.key === g.metric);
        honourGlyph = !!cell && cell.state === "ok" && !cell.cap
          && cnt(g.denominator) !== null && g.denominator >= 100
          && g.denominator === cell.denominator
          && typeof g.wilsonLowerBoundPercent === "number"
          && typeof g.thresholdPercent === "number"
          && g.wilsonLowerBoundPercent >= g.thresholdPercent
          && rec !== null && rec.age !== null && rec.age <= 48 * HOUR;
        if (!honourGlyph) this.warn("seller.honour.metricGate", "badge gate not met; honour renders without glyph");
      }
    }
    if (honour && honour.glyphOnly && !honourGlyph) honour = null;
    const glyph = claim ? "claim" : identity && identity.state === "current" ? "identity"
      : honour && honourGlyph ? "honour" : null;
    const actionsRaw = isObj(seller.actions) ? seller.actions : {};
    const actions = {};
    for (const key of ["visit", "chat", "follow"]) {
      const raw = actionsRaw[key];
      if (raw === undefined || raw === null) continue;
      if (!isObj(raw) || !["enabled", "disabled"].includes(raw.state)) {
        this.warn("seller.actions." + key, "state must be enabled or disabled; action omitted");
        continue;
      }
      const act = { state: raw.state, pending: raw.pending === true,
        reason: txt(raw.disabledReason), href: null, request: raw.request === true };
      if (key === "visit" && raw.href !== undefined && raw.href !== null) {
        act.href = validUrl(raw.href);
        if (!act.href && !act.request) {
          this.warn("seller.actions.visit.href", "URL rejected and no request form; action omitted");
          continue;
        }
        if (!act.href) this.warn("seller.actions.visit.href", "URL rejected; request button used");
      }
      if (act.state === "disabled" && !act.reason)
        this.warn("seller.actions." + key, "disabled without reason; catalog reason used");
      if (lifecycle === "closed" && act.state === "enabled") {
        act.state = "disabled"; act.reason = act.reason || this.t("sellerClosed");
        this.warn("seller.actions." + key, "closed shop actions render disabled only");
      }
      if (!entityId) {
        act.state = "disabled"; act.reason = act.reason || this.t("actionNotAvailable");
        this.warn("entity-id", "required for actions to emit; actions disabled");
      }
      actions[key] = act;
    }
    let presence = null;
    if (isObj(seller.chatPresence)) {
      const p = seller.chatPresence, asOf = parseDt(p.asOf);
      const age = asOf === null ? null : Date.now() - asOf;
      if (["available", "away", "offline"].includes(p.state) && age !== null && age >= -HOUR && age <= 5 * 60000)
        presence = { state: p.state, returnsAt: parseDt(p.returnsAt) };
      else if (p.state !== undefined) this.warn("seller.chatPresence", "stale or invalid; presence omitted");
    }
    let chatUnread = null;
    if (seller.chatUnread !== undefined && seller.chatUnread !== null) {
      chatUnread = cnt(seller.chatUnread);
      if (chatUnread === null) this.warn("seller.chatUnread", "not an exact count; badge omitted");
    }
    return { seller, entityId, name, kind, context, heading, lifecycle, following,
      followerCount, logoSrc, location, rating, rec, declarations, cells,
      identity, claim, honour, glyph, actions, presence, chatUnread,
      pauseReason: txt(seller.pauseReason), closeReason: txt(seller.closeReason) || txt(seller.pauseReason),
      reopensAt: parseDt(seller.reopensAt, true),
      loading: this.boolAttr("loading"),
      error: this.hasAttribute("error") ? (this.s("error") || "") : null };
  }
  _policyLink(f) {
    const name = f.target === "_blank"
      ? ` aria-label="${esc(this.t("policyName", { label: f.policyLabel, suffix: this.t("opensNewTab") }))}"` : "";
    const target = f.target === "_blank" ? ` target="_blank" rel="noopener noreferrer"` : "";
    return `<a class="policy" data-focus="policy" href="${esc(f.policyHref)}"${target}${name}>` +
      `<span dir="auto">${esc(f.policyLabel)}</span>${icon("chevron-right", 14)}</a>`;
  }
  _panel(d) {
    const parts = [];
    if (d.kind === "compact" && d.error === null) parts.push(this._metrics(d));
    parts.push(`<h5>${esc(this.t("definitionsHeading"))}</h5><ul>` +
      d.cells.map((c) => `<li dir="auto">${c.key === "tenure" ? icon("calendar", 16) + " " : ""}${esc(c.def)}</li>`).join("") + `</ul>`);
    const notes = [];
    for (const c of d.error === null ? d.cells : []) {
      if (c.excluded !== null && c.excluded > 0)
        notes.push(c.excluded === 1
          ? this.t("excludedOneLine", { metric: c.label })
          : this.t("excludedLine", { metric: c.label, count: this.num(c.excluded, "M") }));
      if (c.small && c.fraction)
        notes.push(this.t("smallSampleDisclosure", { metric: c.label, fraction: c.fraction }));
      if (c.cap) notes.push(this.t("exclusionCapLine", { metric: c.label }));
      if (c.outcomes) notes.push(this.t("disputeOutcomesLine", {
        buyer: this.num(c.outcomes.buyer, "M"), seller: this.num(c.outcomes.seller, "M"), open: this.num(c.outcomes.open, "M") }));
    }
    for (const x of d.declarations)
      notes.push(this.t("disruptionLine", { zone: x.zoneLabel,
        starts: this.dateFmt(x.startsAt), ends: this.dateFmt(x.endsAt) }));
    if (d.rec && d.rec.epochStart !== null && d.rec.firstActivityAt !== null
      && d.rec.epochStart > d.rec.firstActivityAt)
      notes.push(this.t("epochLine", { date: this.dateFmt(d.rec.epochStart) }));
    if (notes.length)
      parts.push(notes.map((n) => `<p dir="auto">${esc(n)}</p>`).join(""));
    parts.push(`<p dir="auto">${esc(this.t("recordRounding"))}</p>`);
    if (d.identity && d.identity.state === "current") {
      const f = d.identity;
      parts.push(`<div id="bz-identity-${this._uid}"><p dir="auto">${esc(this.t("identityLine", {
        verifier: f.verifier, scope: f.scope, date: this.dateFmt(f.expiresAt),
        limit: f.limit, remedy: f.remedy }))}</p>${this._policyLink(f)}</div>`);
    }
    if (d.claim) {
      const f = d.claim;
      parts.push(`<div id="bz-claim-${this._uid}"><p dir="auto">${esc(this.t("claimLine", {
        guarantor: f.guarantor, scope: f.scope, limit: f.limit, remedy: f.remedy,
        date: this.dateFmt(f.validUntil) }))}</p>${this._policyLink(f)}</div>`);
    }
    if (d.honour)
      parts.push(`<p dir="auto">${esc(this.t("honourLine", { name: d.honour.name,
        source: d.honour.source, date: this.dateFmt(d.honour.awardedAt, true) }))}</p>`);
    if (d.identity && d.identity.state === "expired") {
      const f = d.identity;
      parts.push(`<p class="muted" dir="auto">${esc(this.t("identityExpired", {
        tier: this.t(ID_TIER[f.tier]), verifier: f.verifier, date: this.dateFmt(f.expiresAt) }))}</p>`);
    }
    if (d.identity && d.identity.state === "none")
      parts.push(`<p class="muted" dir="auto">${esc(this.t("identityNone",
        { date: this.dateFmt(d.identity.checkedAt) }))}</p>`);
    if (d.rec && d.rec.asOf !== null && d.rec.age > 48 * HOUR && d.error === null)
      parts.push(`<div class="stale">${icon("warning-triangle", 16)}<p dir="auto">${esc(
        this.t("recordStale", { date: this.dateFmt(d.rec.asOf) }))}</p></div>`);
    parts.push(`<slot name="report"></slot>`);
    return `<div class="panel" id="bz-panel-${this._uid}">${parts.join("")}</div>`;
  }
  _metrics(d) {
    return `<div class="metrics"><ul>` + d.cells.map((c) =>
      `<li class="cell"><span class="vh">${esc(c.sentence)}</span>` +
      `<span aria-hidden="true"><span class="clabel">${esc(c.label)}</span>` +
      `<span class="cvalue"><bdi>${esc(c.value)}</bdi></span>` +
      `<span class="cevidence">${c.evidence.map((e) => `<bdi>${esc(e)}</bdi>`).join("<br>")}</span>` +
      `<span class="cwindow"><bdi>${esc(c.window)}</bdi></span></span></li>`).join("") + `</ul></div>`;
  }
  _chip(d, origin, label, glyphKey) {
    return `<button class="chip" type="button" data-act="disc" data-origin="${origin}" ` +
      `data-focus="${origin}" aria-expanded="${this._open}" aria-controls="bz-panel-${this._uid}" ` +
      `aria-label="${esc(this.t("detailsName", { label }))}"><span class="pill">` +
      (glyphKey ? icon(glyphKey, 16) : "") +
      `<span dir="auto">${esc(label)}</span><span class="chev">${icon("chevron-down", 14)}</span></span></button>`;
  }
  _actions(d) {
    const keys = ["visit", "chat", "follow"].filter((k) => d.actions[k]);
    if (!keys.length) return "";
    const primary = d.actions.visit ? "visit" : d.actions.chat ? "chat" : null;
    const reasons = [];
    const btns = keys.map((key) => {
      const act = d.actions[key];
      const disabled = act.state === "disabled";
      const label = key === "visit" ? this.t("actionVisit")
        : key === "chat" ? this.t("actionChat")
        : this.t(d.following ? "actionFollowing" : "actionFollow");
      let name = key === "visit" ? this.t("visitName", { name: d.name })
        : key === "chat" ? (d.chatUnread
            ? this.t(d.chatUnread === 1 ? "chatUnreadOneName" : "chatUnreadName",
                { name: d.name, count: this.num(d.chatUnread, "M") })
            : this.t("chatName", { name: d.name }))
        : this.t(d.following ? "followingName" : "followName", { name: d.name });
      const reason = disabled ? (act.reason || this.t("actionNotAvailable")) : null;
      if (disabled) {
        name = this.t("disabledName", { action: name, reason });
        reasons.push({ key, text: this.t("disabledReasonLine", { action: label, reason }) });
      }
      const ic = act.pending ? `<span class="spn">${icon("spinner-arc", 18)}</span>`
        : icon(key === "visit" ? "store" : key === "chat" ? "chat"
            : d.following ? "heart-fill" : "heart", 18);
      const check = key === "follow" && d.following && !act.pending ? icon("check", 16) : "";
      const badge = key === "chat" && d.chatUnread
        ? `<span class="badge" aria-hidden="true"><bdi>${esc(this.num(Math.min(d.chatUnread, 99), "M") + (d.chatUnread > 99 ? "+" : ""))}</bdi></span>` : "";
      const cls = `act ${key}${key === primary ? " primary" : ""}` +
        `${key === "follow" && d.following ? " following" : ""}${keys.length === 1 ? " single" : ""}`;
      const common = `class="${cls}" data-focus="${key}" aria-label="${esc(name)}"` +
        (key === "follow" ? ` aria-pressed="${d.following}"` : "") +
        (disabled || act.pending ? ` aria-disabled="true"` : "") +
        (act.pending ? ` aria-busy="true"` : "") +
        (disabled ? ` aria-describedby="bz-reason-${key}-${this._uid}"` : "");
      const inner = `${ic}<span dir="auto">${esc(label)}</span>${check}${badge}` +
        (act.pending ? `<span class="vh">${esc(this.t("stillWorking"))}</span>` : "");
      if (key === "visit" && act.href && !disabled && !act.pending)
        return `<a ${common} data-act="visit" href="${esc(act.href)}">${inner}</a>`;
      return `<button ${common} type="button" data-act="${key}">${inner}</button>`;
    }).join("");
    const reasonHtml = reasons.length ? `<div class="reasons">` + reasons.map((r) =>
      `<span id="bz-reason-${r.key}-${this._uid}" dir="auto">${esc(r.text)}</span>`).join("") + `</div>` : "";
    let presence = "";
    if (d.presence && d.actions.chat) {
      const p = d.presence;
      const text = p.state === "available" ? this.t("chatAvailable")
        : p.state === "away" ? (p.returnsAt !== null && p.returnsAt > Date.now()
            ? this.t("chatAway", { time: this.timeFmt(p.returnsAt) }) : this.t("chatAwayOnly"))
        : this.t("chatOffline");
      presence = `<span class="presence${p.state === "available" ? " avail" : ""}">` +
        `${icon(p.state === "available" ? "chat" : "clock", 16)}<span dir="auto">${esc(text)}</span></span>`;
    }
    return `<div class="actions${keys.length === 2 ? " two" : keys.length === 1 ? " one" : ""}">${btns}</div>${reasonHtml}${presence}`;
  }
  _skeleton(d) {
    const cells = d.kind === "compact" ? "" :
      `<div class="sk-metrics">${"<div class=\"sk sk-cell\"></div>".repeat(5)}</div>`;
    return `<span class="vh" role="status">${esc(this.t("loadingLabel"))}</span>` +
      `<div class="skel" aria-hidden="true"><div class="sk-head"><div class="sk sk-well"></div>` +
      `<div class="sk-lines"><div class="sk sk-line"></div><div class="sk sk-line short"></div></div></div>` +
      `${cells}<div class="sk sk-row"></div><div class="sk-actions">` +
      `${"<div class=\"sk sk-act\"></div>".repeat(3)}</div></div>`;
  }
  _render() {
    if (!this._art) return;
    const active = this.shadowRoot.activeElement;
    const focusKey = active?.dataset?.focus || null;
    const d = this._data();
    const art = this._art;
    art.lang = this.bn() ? "bn" : "en";
    const design = DESIGN_VARIANTS.includes(this.a("variant")) ? this.a("variant") : null;
    art.dataset.variant = design ?? "default";
    art.className = (d.context === "standalone" ? "standalone" : "")
      + (design ? ` dv dv-${design}` : "");
    if (this._offscreen || document.hidden) art.classList.add("paused");
    if (this._rendered && this._lastFollowing !== null && d.name
      && this._lastEntity === d.entityId && d.following !== this._lastFollowing)
      this._status = this.t(d.following ? "followStatusFollowing" : "followStatusUnfollowed", { name: d.name });
    if (d.name) { this._lastFollowing = d.following; this._lastEntity = d.entityId; }
    if (d.loading) {
      art.hidden = false;
      art.removeAttribute("aria-labelledby");
      art.setAttribute("aria-busy", "true");
      art.innerHTML = this._skeleton(d); this._lastHtml = null;
      this._rendered = true;
      return;
    }
    art.setAttribute("aria-busy", "false");
    if (!d.name) {
      art.hidden = true; art.innerHTML = ""; this._lastHtml = null; this._rendered = true; return;
    }
    art.hidden = false;
    const hid = `bz-name-${this._uid}`;
    art.setAttribute("aria-labelledby", hid);
    const showLogo = d.logoSrc && this._imgFailSrc !== d.logoSrc;
    const well = showLogo
      ? `<span class="well"><img src="${esc(d.logoSrc)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"></span>`
      : `<span class="well" aria-hidden="true"><span class="initial" dir="auto">${esc(grapheme(d.name))}</span></span>`;
    const metaSegs = [];
    if (d.location.length)
      metaSegs.push(`<span class="seg" dir="auto">${esc(d.location.join(", "))}</span>`);
    if (d.rating) {
      const value = this.dec(d.rating.shown, "M");
      const meta = d.rating.count === 1
        ? this.t("ratingMetaOne", { value })
        : this.t("ratingMeta", { value, count: this.num(d.rating.count, "M") });
      const name = d.rating.count === 1
        ? this.t("ratingNameOne", { value })
        : this.t("ratingName", { value, count: this.num(d.rating.count, "M") });
      metaSegs.push(`<span class="seg"><span class="vh">${esc(name)}</span>` +
        `<span class="rating-star" aria-hidden="true">${icon("star-fill", 16)}</span>` +
        `<span aria-hidden="true"><bdi>${esc(meta)}</bdi>` +
        (d.rating.count < 10 ? ` ${esc(this.t("ratingFew"))}` : "") + `</span></span>`);
    }
    if (d.followerCount !== null)
      metaSegs.push(`<span class="seg"><bdi>${esc(d.followerCount === 1
        ? this.t("followerOne") : this.t("followers", { count: this.num(d.followerCount) }))}</bdi></span>`);
    const meta = metaSegs.length
      ? `<div class="meta">${metaSegs.join(`<span aria-hidden="true">·</span>`)}</div>` : "";
    let identityChip = "";
    if (d.identity && d.identity.state === "current") {
      const label = this.t(ID_LABEL[d.identity.tier], { verifier: d.identity.verifier });
      identityChip = `<span class="chipwrap">${this._chip(d, "identity", label,
        d.glyph === "identity" ? "shield-check" : null)}</span>`;
    }
    const head = `<div class="head">${well}<div class="idtext">` +
      `<h${d.heading} id="${hid}"><span class="name" dir="auto" title="${esc(d.name)}">${esc(d.name)}</span></h${d.heading}>${meta}</div>${identityChip}</div>`;
    let trust = "";
    if (d.claim) {
      const label = this.t(CLAIM_LABEL[d.claim.kind], { guarantor: d.claim.guarantor });
      trust += this._chip(d, "claim", label, d.glyph === "claim" ? "shield-check" : null);
    }
    if (d.honour && d.glyph === "honour")
      trust += `<span class="honour">${icon("award", 18)}<span dir="auto">${esc(this.t("honourLine", {
        name: d.honour.name, source: d.honour.source,
        date: this.dateFmt(d.honour.awardedAt, true) }))}</span></span>`;
    if (trust) trust = `<div class="trustrow">${trust}</div>`;
    let notice = "";
    if (d.lifecycle === "paused") {
      const text = d.pauseReason ? this.t("sellerPaused", { reason: d.pauseReason }) : this.t("sellerPausedOnly");
      notice = `<div class="notice">${icon("clock", 16)}<span dir="auto">${esc(text)}` +
        (d.reopensAt !== null ? ` ${esc(this.t("sellerReopens", { date: this.dateFmt(d.reopensAt) }))}` : "") +
        `</span></div>`;
    } else if (d.lifecycle === "closed") {
      const text = d.closeReason ? this.t("sellerClosedReason", { reason: d.closeReason }) : this.t("sellerClosed");
      notice = `<div class="notice">${icon("clock", 16)}<span dir="auto">${esc(text)}</span></div>`;
    }
    const newLine = d.lifecycle === "new"
      ? `<p class="newline">${esc(this.t("sellerNew"))}</p>` : "";
    let record = "";
    if (d.error !== null) {
      const text = d.error ? this.t("recordUnavailableMessage", { message: d.error }) : this.t("recordUnavailable");
      record = `<div class="errblock">${icon("error-cross", 20)}<div class="errbody">` +
        `<span dir="auto">${esc(text)}</span><slot name="retry"></slot></div></div>`;
    } else if (d.kind === "full") record = this._metrics(d);
    const updated = d.error === null && d.rec && d.rec.asOf !== null
      ? `<span class="updated"><bdi>${esc(this.t("recordUpdated", { date: this.dateFmt(d.rec.asOf) }))}</bdi></span>` : "";
    const triggerLabel = this.t(d.kind === "compact" ? "recordHowCompact" : "recordHow");
    const disc = `<div class="discrow"><button class="trigger" type="button" data-act="disc" ` +
      `data-origin="trigger" data-focus="trigger" aria-expanded="${this._open}" aria-controls="bz-panel-${this._uid}">` +
      `${icon("info-circle", 16)}<span class="tlabel" dir="auto">${esc(triggerLabel)}</span>` +
      `<span class="chev">${icon("chevron-down", 16)}</span></button>${updated}</div>` +
      (this._open ? this._panel(d) : "");
    const html = head + trust + notice + newLine + record + disc + this._actions(d) +
      `<span class="vh" role="status">${esc(this._status)}</span>`;
    /* Identical re-render must not replace nodes: it would drop focus
       from a surviving control (e.g. logo error after focus landed). */
    if (html !== this._lastHtml) { art.innerHTML = html; this._lastHtml = html; }
    this._rendered = true;
    if (focusKey) {
      const next = art.querySelector(`[data-focus="${focusKey}"]`)
        || art.querySelector('[data-focus="trigger"]');
      if (next && this.shadowRoot.activeElement !== next) next.focus({ preventScroll: true });
    }
  }
  _emit(type, detail, cancelable) {
    return this.dispatchEvent(new CustomEvent(type,
      { bubbles: true, composed: true, cancelable: !!cancelable, detail }));
  }
  _toggleDisc(origin, fromEscape) {
    const d = this._data();
    if (!d.name || d.loading) return;
    const previousValue = this._open;
    const value = !previousValue;
    this._opener = origin;
    if (!this._discControlled) this._open = value;
    this._emit("bz-seller-disclose", { entityId: d.entityId, value, previousValue, origin }, false);
    this._render();
    if (value && (origin === "identity" || origin === "claim")) {
      const block = this.shadowRoot.querySelector(`#bz-${origin}-${this._uid}`);
      const reduce = this.a("motion") === "reduce"
        || matchMedia("(prefers-reduced-motion: reduce)").matches;
      block?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
    }
    if (fromEscape && !value) {
      const opener = this.shadowRoot.querySelector(`[data-focus="${origin}"]`)
        || this.shadowRoot.querySelector('[data-focus="trigger"]');
      opener?.focus({ preventScroll: true });
    }
  }
  _click(e) {
    const el = e.target.closest?.("[data-act]");
    if (!el) return;
    const act = el.dataset.act;
    if (act === "disc") { this._toggleDisc(el.dataset.origin || "trigger", false); return; }
    const d = this._data();
    const state = d.actions[act];
    if (!d.name || !state || state.state === "disabled" || state.pending || !d.entityId) return;
    if (act === "visit") this._emit("bz-seller-visit", { entityId: d.entityId }, false);
    else if (act === "chat") this._emit("bz-seller-chat", { entityId: d.entityId }, false);
    else if (act === "follow") {
      const previousValue = d.following, value = !previousValue;
      this._followReq = value;
      this._emit("bz-seller-follow", { entityId: d.entityId, value, previousValue }, true);
    }
  }
}
for (const a of BASE) {
  const p = a.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  Object.defineProperty(BzSellerCard.prototype, p, {
    get() { return BOOLS.has(a) ? this.boolAttr(a) : this.getAttribute(a); },
    set(v) {
      if (BOOLS.has(a)) { if (v) this.setAttribute(a, ""); else this.removeAttribute(a); }
      else if (v === null || v === undefined) this.removeAttribute(a);
      else this.setAttribute(a, String(v));
    }
  });
}
if (!customElements.get("bz-seller-card")) customElements.define("bz-seller-card", BzSellerCard);
