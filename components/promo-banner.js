/**
 * bz-promo-banner — one campaign's structured, gated claim. The
 * heading names the campaign; the component generates the claim line
 * and inseparable disclosure from structured fields only. A benefit
 * number without complete qualifiers never renders: it degrades to
 * the host fallback-heading with no number and no benefit scene, or
 * renders nothing. No default heading, CTA, percent, amount, code,
 * deadline, eligibility, or urgency copy exists. Sponsored and
 * personalised offers are labelled before the heading. Dismissal is
 * a cancelable identity event; persistence is host-owned (audit
 * P-02: zero component storage). Banner, slotted countdown, and art
 * expire together at the real offset-bearing ends-at; nothing
 * restarts or extends itself. Arbitration among candidates is the
 * deferred bz-campaign-slot surface; this banner declares tier,
 * priority, and identity honestly and renders nothing when
 * dismissed, expired, or sold out.
 * Attributes/properties: see ATTRS (camelCase mirrors), plus claim,
 * strings, read-only phase/gate. Slots: countdown, voucher (coupon).
 * variant: hero|split|slim|inline|coupon|neutral, or design values
 * loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|
 * night-market|deal-machine|soft-clay (inline presentation;
 * absent/unknown = inline default). Events (bubbles+composed):
 * bz-promo-activate/-dismiss (cancelable)/-impression/-copy,
 * bz-campaign-change (manifest deletes bz-promo-change synonym).
 * Bangla catalog is draft, speaker-review-required: bn renders
 * labelled English fallback (lang="en"); host strings as supplied.
 */
const BN_REVIEWED = false;
/* bz-strings:begin */
const STRINGS = {
  en: {
    "sponsored": "Sponsored · {sponsor}",
    "dismiss": "Dismiss {campaign} promotion",
    "dismissed": "Promotion dismissed",
    "claim.percent": "{percent} percent off, up to {cap}",
    "claim.percentUncapped": "{percent} percent off, no cap",
    "claim.percentUpTo": "Up to {percent} percent off, up to {cap}",
    "claim.percentUpToUncapped": "Up to {percent} percent off, no cap",
    "claim.amount": "{amount} off",
    "claim.freeDelivery": "Free delivery on orders of {minimum} or more",
    "claim.freeDeliveryNoMin": "Free delivery with no minimum spend",
    "claim.cashback": "{amount} cashback after delivery, not deducted today",
    "claim.cashbackPercent": "{percent} percent cashback after delivery, up to {cap}, not deducted today",
    "claim.cashbackPercentUncapped": "{percent} percent cashback after delivery, no cap, not deducted today",
    "claim.collect": "Collect this voucher to use it later",
    "disclosure.eligibility": "For {eligibility}",
    "disclosure.minimum": "Minimum spend {minimum}",
    "disclosure.noMinimum": "No minimum spend",
    "disclosure.cap": "Maximum saving {cap}",
    "disclosure.noCap": "No maximum saving cap",
    "disclosure.code": "Use code {code}",
    "disclosure.autoApplied": "Applied automatically",
    "disclosure.collectFirst": "Collect first, then apply at checkout",
    "disclosure.noCode": "No code needed",
    "disclosure.stackable": "Can be combined with other offers",
    "disclosure.exclusive": "Cannot be combined with other offers",
    "disclosure.funder": "Offer by {funder}",
    "disclosure.upTo": "{atMax} of {eligible} eligible items are at the maximum discount",
    "disclosure.ends": "Ends {date}, {time} (Asia/Dhaka)",
    "disclosure.starts": "Starts {date}, {time} (Asia/Dhaka)",
    "disclosure.ongoing": "Ongoing offer, no fixed end date",
    "scope.order": "Applies to the whole order",
    "scope.seller": "Applies to items from this seller",
    "scope.category": "Applies to items in this category",
    "scope.product": "Applies to the listed product",
    "scope.delivery": "Applies to the delivery charge",
    "eligibility.allCustomers": "all customers",
    "eligibility.account": "account holders",
    "eligibility.collected": "customers who collected this voucher",
    "eligibility.category": "eligible category items",
    "eligibility.seller": "items from this seller",
    "eligibility.zone": "the stated delivery zone",
    "eligibility.paymentMethod": "the stated payment method",
    "eligibility.firstOrder": "first orders",
    "funder.marketplace": "the marketplace",
    "funder.seller": "the seller",
    "funder.bank": "the bank",
    "funder.brand": "the brand",
    "funder.paymentProvider": "the payment provider",
    "state.scheduled": "Scheduled",
    "state.ended": "Ended {date}, {time} (Asia/Dhaka)",
    "state.soldOut": "Sold out",
    "changed": "Changed: {description}",
    "reason.viewedCategory": "Shown because you viewed {label}",
    "reason.purchasedCategory": "Shown because you bought from {label}",
    "reason.savedItem": "Shown because you saved an item",
    "reason.followedSeller": "Shown because you follow this seller",
    "reason.location": "Shown for delivery to {label}",
    "reason.accountOffer": "An offer on your account",
    "reason.collectedVoucher": "A voucher you collected",
    "copy.action": "Copy code",
    "copy.done": "Code copied",
    "copy.failed": "Copy failed. Select the code and copy it manually. Nothing was charged.",
    "error.unavailable": "This offer is unavailable",
    "error.body": "The offer could not be confirmed. No charge was made. Check the campaign page or try again.",
    "illustration": "Illustration",
    "loading": "Loading offer",
    "terms.name": "{label} (campaign terms)",
    "announce.live": "{campaign} is now live",
  },
  bn: {
    "sponsored": "স্পনসর করা · {sponsor}",
    "dismiss": "{campaign} প্রমোশন বন্ধ করুন",
    "dismissed": "প্রমোশন বন্ধ করা হয়েছে",
    "claim.percent": "{percent} শতাংশ ছাড়, সর্বোচ্চ {cap}",
    "claim.percentUncapped": "{percent} শতাংশ ছাড়, কোনো সর্বোচ্চ সীমা নেই",
    "claim.percentUpTo": "সর্বোচ্চ {percent} শতাংশ পর্যন্ত ছাড়, সর্বোচ্চ {cap}",
    "claim.percentUpToUncapped": "সর্বোচ্চ {percent} শতাংশ পর্যন্ত ছাড়, কোনো সর্বোচ্চ সীমা নেই",
    "claim.amount": "{amount} ছাড়",
    "claim.freeDelivery": "{minimum} বা তার বেশি অর্ডারে ফ্রি ডেলিভারি",
    "claim.freeDeliveryNoMin": "সর্বনিম্ন খরচ ছাড়াই ফ্রি ডেলিভারি",
    "claim.cashback": "ডেলিভারির পর {amount} ক্যাশব্যাক, আজকের মোট থেকে কাটা হবে না",
    "claim.cashbackPercent": "ডেলিভারির পর {percent} শতাংশ ক্যাশব্যাক, সর্বোচ্চ {cap}, আজকের মোট থেকে কাটা হবে না",
    "claim.cashbackPercentUncapped": "ডেলিভারির পর {percent} শতাংশ ক্যাশব্যাক, কোনো সর্বোচ্চ সীমা নেই, আজকের মোট থেকে কাটা হবে না",
    "claim.collect": "পরে ব্যবহারের জন্য এই ভাউচারটি সংগ্রহ করুন",
    "disclosure.eligibility": "{eligibility}-এর জন্য",
    "disclosure.minimum": "সর্বনিম্ন খরচ {minimum}",
    "disclosure.noMinimum": "সর্বনিম্ন খরচের শর্ত নেই",
    "disclosure.cap": "সর্বোচ্চ সাশ্রয় {cap}",
    "disclosure.noCap": "সর্বোচ্চ সাশ্রয়ের সীমা নেই",
    "disclosure.code": "কোড ব্যবহার করুন {code}",
    "disclosure.autoApplied": "স্বয়ংক্রিয়ভাবে প্রয়োগ হবে",
    "disclosure.collectFirst": "আগে সংগ্রহ করুন, তারপর চেকআউটে প্রয়োগ করুন",
    "disclosure.noCode": "কোড লাগবে না",
    "disclosure.stackable": "অন্য অফারের সঙ্গে মিলিয়ে ব্যবহার করা যাবে",
    "disclosure.exclusive": "অন্য অফারের সঙ্গে মিলিয়ে ব্যবহার করা যাবে না",
    "disclosure.funder": "অফারটি দিচ্ছে {funder}",
    "disclosure.upTo": "যোগ্য {eligible}টি পণ্যের মধ্যে {atMax}টিতে সর্বোচ্চ ছাড়",
    "disclosure.ends": "শেষ হবে {date}, {time} (এশিয়া/ঢাকা)",
    "disclosure.starts": "শুরু হবে {date}, {time} (এশিয়া/ঢাকা)",
    "disclosure.ongoing": "চলমান অফার, নির্দিষ্ট শেষের তারিখ নেই",
    "scope.order": "পুরো অর্ডারে প্রযোজ্য",
    "scope.seller": "এই বিক্রেতার পণ্যে প্রযোজ্য",
    "scope.category": "এই ক্যাটাগরির পণ্যে প্রযোজ্য",
    "scope.product": "তালিকাভুক্ত পণ্যে প্রযোজ্য",
    "scope.delivery": "ডেলিভারি খরচে প্রযোজ্য",
    "eligibility.allCustomers": "সব গ্রাহক",
    "eligibility.account": "অ্যাকাউন্টধারী",
    "eligibility.collected": "যারা এই ভাউচার সংগ্রহ করেছেন",
    "eligibility.category": "যোগ্য ক্যাটাগরির পণ্য",
    "eligibility.seller": "এই বিক্রেতার পণ্য",
    "eligibility.zone": "উল্লেখিত ডেলিভারি এলাকা",
    "eligibility.paymentMethod": "উল্লেখিত পেমেন্ট পদ্ধতি",
    "eligibility.firstOrder": "প্রথম অর্ডার",
    "funder.marketplace": "মার্কেটপ্লেস",
    "funder.seller": "বিক্রেতা",
    "funder.bank": "ব্যাংক",
    "funder.brand": "ব্র্যান্ড",
    "funder.paymentProvider": "পেমেন্ট প্রদানকারী",
    "state.scheduled": "নির্ধারিত",
    "state.ended": "শেষ হয়েছে {date}, {time} (এশিয়া/ঢাকা)",
    "state.soldOut": "স্টক শেষ",
    "changed": "পরিবর্তিত: {description}",
    "reason.viewedCategory": "আপনি {label} দেখেছেন বলে দেখানো হচ্ছে",
    "reason.purchasedCategory": "আপনি {label} থেকে কিনেছেন বলে দেখানো হচ্ছে",
    "reason.savedItem": "আপনি একটি পণ্য সংরক্ষণ করেছেন বলে দেখানো হচ্ছে",
    "reason.followedSeller": "আপনি এই বিক্রেতাকে অনুসরণ করেন বলে দেখানো হচ্ছে",
    "reason.location": "{label}-এ ডেলিভারির জন্য দেখানো হচ্ছে",
    "reason.accountOffer": "আপনার অ্যাকাউন্টের অফার",
    "reason.collectedVoucher": "আপনার সংগ্রহ করা ভাউচার",
    "copy.action": "কোড কপি করুন",
    "copy.done": "কোড কপি করা হয়েছে",
    "copy.failed": "কপি করা যায়নি। কোডটি নির্বাচন করে নিজে কপি করুন। কোনো টাকা কাটা হয়নি।",
    "error.unavailable": "এই অফারটি এখন পাওয়া যাচ্ছে না",
    "error.body": "অফারটি নিশ্চিত করা যায়নি। কোনো টাকা কাটা হয়নি। ক্যাম্পেইনের পৃষ্ঠা দেখুন বা আবার চেষ্টা করুন।",
    "illustration": "চিত্র",
    "loading": "অফার লোড হচ্ছে",
    "terms.name": "{label} (ক্যাম্পেইনের শর্ত)",
    "announce.live": "{campaign} এখন চালু হয়েছে",
  },
};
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
/* bz-date v1: date/time pattern, copy verbatim, hash-checked. */
const BZ_WD_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const BZ_WD_EN_L = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const BZ_MO_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const BZ_MO_EN_L = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const BZ_WD_BN = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহস্পতি", "শুক্র", "শনি"];
const BZ_WD_BN_L = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"];
const BZ_MO_BN = ["জানু", "ফেব্রু", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টে", "অক্টো", "নভে", "ডিসে"];
const BZ_MO_BN_L = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
const bzWeekday = (y, m, d) => new Date(Date.UTC(y, m - 1, d)).getUTCDay();
const bzCivil = (instant) => {
  const parts = {};
  for (const p of new Intl.DateTimeFormat("en-GB-u-nu-latn", {
    timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date(instant))) parts[p.type] = Number(p.value);
  return parts; // { year, month, day, hour, minute } in Asia/Dhaka
};
const bzDate = (y, m, d, locale, sys, long, omitYear) => {
  const wd = bzWeekday(y, m, d);
  const names = locale === "bn"
    ? [long ? BZ_WD_BN_L : BZ_WD_BN, long ? BZ_MO_BN_L : BZ_MO_BN]
    : [long ? BZ_WD_EN_L : BZ_WD_EN, long ? BZ_MO_EN_L : BZ_MO_EN];
  const day = bzDig(d, sys), year = bzDig(y, sys);
  return names[0][wd] + " " + day + " " + names[1][m - 1] + (omitYear ? "" : " " + year);
};
const bzTime = (hour, minute, locale, sys) => {
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  const figure = bzDig(h12, sys) + ":" + bzDig(String(minute).padStart(2, "0"), sys);
  if (locale !== "bn") return figure + (hour < 12 ? " am" : " pm");
  const period = hour < 4 ? "রাত" : hour < 6 ? "ভোর" : hour < 12 ? "সকাল"
    : hour < 15 ? "দুপুর" : hour < 18 ? "বিকাল" : hour < 20 ? "সন্ধ্যা" : "রাত";
  return period + " " + figure;
};
/* /bz-date v1 */
// Icon subset: canonical keys only, exact bodies, hash-checked in CI.
const ICONS = Object.freeze({
  "close": '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
  "arrow-right": '<path d="M4.5 12H19M13.5 5.5L20 12l-6.5 6.5"/>',
  "ticket": '<path d="M3.8 7.2h16.4v3.2a2.6 2.6 0 0 0 0 5.2v3.2H3.8v-3.2a2.6 2.6 0 0 0 0-5.2Z"/><path d="M15.6 7.2v11.6"/>',
  "copy": '<path d="M8.5 15.5h-2a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v2"/><path d="M10.5 8.5h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z"/>',
  "check": '<path d="M4 12.8l5.2 5.2L20 6.8"/>',
  "info-circle": '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
  "tag": '<path d="M4.2 4.2h7.4l8.2 8.2a2.4 2.4 0 0 1 0 3.4l-4 4a2.4 2.4 0 0 1-3.4 0L4.2 11.6Z"/><circle cx="8" cy="8" r="1.4" fill="currentColor" stroke="none"/>',
  "error-cross": '<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
});
const icon = (key, size) => `<svg class="bz-icon${key === "arrow-right" || key === "tag" ? " flip" : ""}"`
  + ` viewBox="0 0 24 24" width="${size}" height="${size}"`
  + ` fill="none" stroke="currentColor" stroke-width="1.8"`
  + ` stroke-linecap="round" stroke-linejoin="round"`
  + ` aria-hidden="true" focusable="false">${ICONS[key]}</svg>`;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/* Promo scenes: exact bodies from promo-illustration.md, keys only.
   Hero viewBox 480x320; slim motif 240x80; inline motif 120x80
   (same motif translated -135 on x). Sale element: flash tag edge
   only, removed in the calm form. */
const STAGE = '<path class="pa-stage" d="M116 292V180c0-72 52-116 124-152 72 36 124 80 124 152v112Z"/>'
  + '<path class="pa-inner" d="M144 292V184c0-58 40-94 96-122 56 28 96 64 96 122v108"/>'
  + '<path class="pa-floor" d="M84 292h312"/>';
const WAVE = '<path class="pa-wave" d="M104 308q34-14 68 0t68 0 68 0 68 0"/>';
const HERO = Object.freeze({
  "promo-flash-sale": STAGE
    + '<rect class="pa-paper pa-ink5" x="152" y="206" width="96" height="86" rx="8"/>'
    + '<path class="pa-detail" d="M152 234h96M200 206v86"/>'
    + '<rect class="pa-muted pa-ink5" x="262" y="230" width="78" height="62" rx="8"/>'
    + '<path class="pa-detail" d="M301 230v62"/>'
    + '<path class="pa-string" d="M240 62v50"/>'
    + '<g transform="rotate(-12 240 146)"><rect class="pa-paper pa-sale7" x="196" y="112" width="88" height="68" rx="10"/>'
    + '<rect class="pa-stitch" x="206" y="122" width="68" height="48" rx="6"/>'
    + '<circle class="pa-sale-dot" cx="216" cy="146" r="8"/><circle class="pa-paper" cx="216" cy="146" r="3.5"/></g>' + WAVE,
  "promo-voucher-collect": STAGE
    + '<g transform="rotate(-6 240 144)"><rect class="pa-paper pa-ink5" x="150" y="92" width="180" height="104" rx="12"/>'
    + '<circle class="pa-seal" cx="194" cy="144" r="22"/><circle class="pa-solid" cx="194" cy="144" r="7"/>'
    + '<path class="pa-perf" d="M282 104v80"/><circle class="pa-notch" cx="282" cy="92" r="10"/>'
    + '<circle class="pa-notch" cx="282" cy="196" r="10"/></g>'
    + '<path class="pa-wallet" d="M140 216a16 16 0 0 1 16-16h168a16 16 0 0 1 16 16v60a16 16 0 0 1-16 16H156a16 16 0 0 1-16-16Z"/>'
    + '<path class="pa-pocket" d="M140 236h200"/><circle class="pa-paper" cx="316" cy="262" r="7"/>' + WAVE,
  "promo-new-arrival": STAGE
    + '<path class="pa-string" d="M240 62c0-4 2-6 6-8"/>'
    + '<path class="pa-hook" d="M246 54c10-8 24 0 20 12-3 9-16 10-26 18v12"/>'
    + '<path class="pa-hanger" d="M240 96l-76 44M240 96l76 44"/>'
    + '<path class="pa-paper pa-ink5" d="M198 112l-52 34 34 44 18-14v92a12 12 0 0 0 12 12h60a12 12 0 0 0 12-12v-92l18 14 34-44-52-34a42 42 0 0 1-84 0Z"/>'
    + '<path class="pa-band" d="M198 238h84"/><rect class="pa-detail-rect" x="252" y="196" width="22" height="22" rx="4"/>' + WAVE,
  "promo-seller-shop": STAGE
    + '<path class="pa-post" d="M164 140v152M316 140v152"/>'
    + '<path class="pa-awning" d="M140 132l22-44h156l22 44a25 20 0 0 1-50 0 25 20 0 0 1-50 0 25 20 0 0 1-50 0 25 20 0 0 1-50 0Z"/>'
    + '<path class="pa-string" d="M240 148v18"/><circle class="pa-paper pa-ink5" cx="240" cy="178" r="12"/>'
    + '<circle class="pa-solid" cx="240" cy="178" r="4"/>'
    + '<rect class="pa-muted pa-ink5" x="176" y="188" width="52" height="36" rx="6"/><path class="pa-detail" d="M176 206h52"/>'
    + '<rect class="pa-paper pa-ink5" x="254" y="188" width="52" height="36" rx="6"/><path class="pa-detail" d="M254 206h52"/>'
    + '<rect class="pa-paper pa-ink5" x="148" y="224" width="184" height="68" rx="8"/>'
    + '<path class="pa-counter" d="M136 224h208"/>' + WAVE,
});
const MOTIF = Object.freeze({
  "promo-flash-sale": '<g transform="rotate(-12 195 42)"><rect class="pa-paper pa-sale5" x="168" y="22" width="54" height="40" rx="7"/>'
    + '<circle class="pa-sale-dot" cx="180" cy="42" r="5"/><circle class="pa-paper" cx="180" cy="42" r="2"/></g>',
  "promo-voucher-collect": '<rect class="pa-paper pa-ink4" x="162" y="22" width="66" height="40" rx="6"/>'
    + '<circle class="pa-seal" cx="180" cy="42" r="9"/><circle class="pa-solid" cx="180" cy="42" r="3"/>'
    + '<path class="pa-perf-slim" d="M212 28v28"/><circle class="pa-notch" cx="212" cy="22" r="5"/>'
    + '<circle class="pa-notch" cx="212" cy="62" r="5"/>',
  "promo-new-arrival": '<path class="pa-paper pa-ink4" d="M182 26l-18 12 12 12 8-6v22h22V44l8 6 12-12-18-12a13 13 0 0 1-26 0Z"/>'
    + '<path class="pa-band-slim" d="M184 58h22"/>',
  "promo-seller-shop": '<path class="pa-awning" d="M158 40l10-18h54l10 18a9.25 8 0 0 1-18.5 0 9.25 8 0 0 1-18.5 0 9.25 8 0 0 1-18.5 0 9.25 8 0 0 1-18.5 0Z"/>'
    + '<path class="pa-post-slim" d="M168 48v18M222 48v18"/><path class="pa-counter-slim" d="M162 66h66"/>',
});
function scene(key, form, calm) {
  if (form === "hero") {
    let body = HERO[key];
    if (calm) body = body.replace("pa-sale7", "pa-ink5").replace("pa-sale-dot", "pa-solid");
    return `<svg class="art-svg" viewBox="0 0 480 320" preserveAspectRatio="xMidYMid meet"`
      + ` aria-hidden="true" focusable="false">${body}</svg>`;
  }
  let motif = MOTIF[key];
  if (calm) motif = motif.replace("pa-sale5", "pa-ink4").replace("pa-sale-dot", "pa-solid");
  if (form === "slim") return `<svg class="art-svg motif" viewBox="0 0 240 80"`
    + ` preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">`
    + `<path class="pa-stage" d="M148 80V34c0-20 22-34 47-34s47 14 47 34v46Z"/>`
    + `<path class="pa-floor-slim" d="M140 74h110"/>${motif}</svg>`;
  return `<svg class="art-svg motif" viewBox="0 0 120 80"`
    + ` preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">`
    + `<path class="pa-stage" d="M18 80V36c0-20 20-34 42-36 22 2 42 16 42 36v44Z"/>`
    + `<path class="pa-floor-slim" d="M10 74h100"/><g transform="translate(-135 0)">${motif}</g></svg>`;
}
/* Alias block: canonical seat-85 values; light var() fallbacks, dark
   media, explicit theme blocks (apply-rulings R-02). Body CSS uses
   private aliases only. No gradient, no accent, sale only as the
   claim chip fill and the flash art tag edge. */
const TOK = [["surface", "FFFDF7", "1E1C1A"], ["surface-raised", "FFFEFA", "2E2C28"],
  ["surface-muted", "F0E7D3", "272421"], ["surface-inset", "EAE0C9", "0F0E0C"],
  ["text", "1D2A23", "F7ECDE"], ["text-muted", "4C5A50", "CDBFAC"],
  ["border", "D9CFB8", "4B463F"], ["border-strong", "776F5C", "958A7A"],
  ["primary", "09555B", "1DA3C2"], ["primary-hover", "074A50", "2CBADA"],
  ["on-primary", "FFFFFF", "04262B"], ["primary-soft", "DCEEE9", "1E3438"],
  ["primary-text", "06444A", "41CBEB"], ["sale", "7C1D2E", "AD4269"],
  ["on-sale", "FFFFFF", "FFF2F4"], ["danger-text", "9C1F18", "FF8E80"],
  ["danger-tint", "F9E3DE", "4E251E"], ["focus-inner", "FFFFFF", "0D1114"],
  ["focus-ring", "063F4A", "A2D8FF"]];
const al = (i, v) => TOK.map((t) => `--_${t[0]}:${v ? `var(--bz-${t[0]},#${t[i]})` : "#" + t[i]};`).join("");
const SHADOW_L = "0 1px 2px rgb(23 32 28 / 0.06),0 1px 3px rgb(23 32 28 / 0.08)";
const SHADOW_D = "0 1px 2px rgb(0 0 0 / 0.40),inset 0 1px 0 rgb(255 255 255 / 0.04)";
const CSS = `
:host{${al(1, 1)}--_shadow-1:var(--bz-shadow-1,${SHADOW_L});--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri","Noto Sans",Arial,sans-serif;--_sp-2:var(--bz-space-2,0.25rem);--_sp-3:var(--bz-space-3,0.375rem);--_sp-4:var(--bz-space-4,0.5rem);--_sp-5:var(--bz-space-5,0.75rem);--_sp-6:var(--bz-space-6,1rem);--_sp-7:var(--bz-space-7,1.25rem);--_sp-8:var(--bz-space-8,1.5rem);--_radius-sm:var(--bz-radius-sm,8px);--_radius-md:var(--bz-radius-md,12px);--_radius-lg:var(--bz-radius-lg,16px);--_radius-pill:var(--bz-radius-pill,999px);--_radius-round:var(--bz-radius-round,50%);--_control-h:var(--bz-control-h,max(44px,3rem));--_control-h-min:var(--bz-control-h-min,max(44px,2.75rem));--_duration-1:var(--bz-duration-1,120ms);--_duration-2:var(--bz-duration-2,180ms);--_period-shimmer:var(--bz-period-shimmer,1400ms);--_ease-standard:var(--bz-ease-standard,cubic-bezier(0.4,0,0.2,1));--_ease-exit:var(--bz-ease-exit,cubic-bezier(0.4,0,1,1));--_dir:1;display:block;color-scheme:light;color:var(--_text);font-family:var(--_font);letter-spacing:0;text-size-adjust:100%;font-variant-numeric:tabular-nums}
@media(prefers-color-scheme:dark){:host{${al(2, 1)}--_shadow-1:var(--bz-shadow-1,${SHADOW_D});color-scheme:dark}}
:host([theme="dark"]){${al(2, 0)}--_shadow-1:${SHADOW_D};color-scheme:dark}
:host([theme="light"]){${al(1, 0)}--_shadow-1:${SHADOW_L};color-scheme:light}
@media(prefers-reduced-motion:reduce){:host{--_duration-1:0ms;--_duration-2:0ms}.sk::after{animation:none}.cta,.dismiss,.copybtn,.terms,.banner.leaving{transition:none}}
:host([motion="reduce"]){--_duration-1:0ms;--_duration-2:0ms}
*{box-sizing:border-box}[hidden]{display:none!important}
.banner{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--_sp-6);background:var(--_surface);border:1px solid var(--_border);border-radius:var(--_radius-md);padding:var(--_sp-5);color:var(--_text)}
.banner.hero,.banner.split{background:var(--_surface-raised);border-radius:var(--_radius-lg);box-shadow:var(--_shadow-1);padding:var(--_sp-6)}
.banner.slim{border-radius:var(--_radius-lg);padding-block:var(--_sp-5);padding-inline:var(--_sp-6)}
.banner.neutral{background:var(--_primary-soft);border-color:var(--_primary-text)}
.banner.ended,.banner.sold-out{background:var(--_surface-muted)}
.banner.error{background:var(--_danger-tint);border-color:var(--_danger-text)}
.banner.leaving{opacity:0;transform:translateY(-8px);transition:opacity var(--_duration-2) var(--_ease-exit),transform var(--_duration-2) var(--_ease-exit)}
.copy{display:flex;flex-direction:column;min-inline-size:0}
.labels{display:flex;flex-wrap:wrap;align-items:center;gap:var(--_sp-4);margin-block-end:var(--_sp-4)}
.sponsored{display:inline-flex;align-items:center;padding-block:var(--_sp-2);padding-inline:var(--_sp-4);border:1px solid var(--_border-strong);border-radius:var(--_radius-pill);background:var(--_surface-muted);color:var(--_text);font-size:0.6875rem;font-weight:700;line-height:1.4;letter-spacing:.04em;text-transform:uppercase;unicode-bidi:isolate}
.sponsored:lang(bn){letter-spacing:0;text-transform:none;line-height:1.6}
.reason,.changed{font-size:0.8125rem;line-height:1.5;color:var(--_text);unicode-bidi:isolate}
.reason{display:inline-flex;align-items:center;gap:var(--_sp-3)}
.pill{display:inline-flex;align-items:center;padding-block:var(--_sp-2);padding-inline:var(--_sp-4);border-radius:var(--_radius-pill);background:var(--_primary-soft);color:var(--_primary-text);font-size:0.75rem;font-weight:600;line-height:1.4}
.dismiss{margin-inline-start:auto;flex:none;inline-size:var(--_control-h-min);block-size:var(--_control-h-min);border:0;border-radius:var(--_radius-round);background:transparent;color:var(--_text);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;transition:background-color var(--_duration-1)}
.dismiss:hover{background:var(--_surface-muted)}
.dismiss:active{background:var(--_primary-soft)}
.head{margin:0;font-size:1.125rem;font-weight:600;line-height:1.35;overflow-wrap:break-word;unicode-bidi:isolate}
.banner.hero .head,.banner.split .head,.banner.slim .head{font-size:1.25rem;font-weight:700}
.head:lang(bn){line-height:1.6;hyphens:manual;letter-spacing:0}
.claim{margin-block-start:var(--_sp-3);display:flex;flex-wrap:wrap;align-items:center;gap:var(--_sp-4);font-size:0.9375rem;line-height:1.5;color:var(--_text)}
.claim:lang(bn){line-height:1.65;hyphens:manual}
.claim b{font-weight:700}
.chip{display:inline-flex;align-items:center;padding-block:var(--_sp-2);padding-inline:var(--_sp-4);border-radius:var(--_radius-sm);background:var(--_sale);color:var(--_on-sale);font-size:0.6875rem;font-weight:700;line-height:1.4;unicode-bidi:isolate}
.disc{margin-block-start:var(--_sp-4);display:flex;flex-wrap:wrap;align-items:center;gap:var(--_sp-2) var(--_sp-4);font-size:0.75rem;line-height:1.5;color:var(--_text)}
.disc:lang(bn){font-size:0.8125rem;line-height:1.65;hyphens:manual}
.disc .sep{color:var(--_text-muted)}
.disc time{font-weight:600;white-space:nowrap;unicode-bidi:isolate}
.disc .bdi{unicode-bidi:isolate}
.terms{display:inline-flex;align-items:center;min-block-size:var(--_control-h-min);color:var(--_primary-text);font-size:0.8125rem;font-weight:600;text-decoration:underline;text-underline-offset:3px;transition:color var(--_duration-1)}
.terms[aria-disabled="true"]{color:var(--_text-muted);cursor:not-allowed}
.cd{margin-block-start:var(--_sp-5)}
.cd[hidden]{display:none!important}
.actions{margin-block-start:var(--_sp-6);display:flex;flex-wrap:wrap;align-items:center;gap:var(--_sp-5)}
.cta{display:inline-flex;align-items:center;justify-content:center;gap:var(--_sp-4);min-block-size:var(--_control-h);padding-block:var(--_sp-3);padding-inline:var(--_sp-7);border:1px solid transparent;border-radius:var(--_radius-pill);background:var(--_primary);color:var(--_on-primary);font:inherit;font-size:0.9375rem;font-weight:700;line-height:1.35;text-align:center;text-decoration:none;cursor:pointer;transition:background-color var(--_duration-1)}
.banner.inline .cta,.banner.coupon .cta,.banner.neutral .cta{min-block-size:var(--_control-h-min)}
.cta:hover{background:var(--_primary-hover)}
.cta[aria-disabled="true"]{background:var(--_surface-muted);color:var(--_text-muted);cursor:not-allowed}
.codewell{display:flex;flex-wrap:wrap;align-items:center;gap:var(--_sp-5);margin-block-start:var(--_sp-5);padding:var(--_sp-4) var(--_sp-5);border:1px dashed var(--_border-strong);border-radius:var(--_radius-md);background:var(--_surface-inset);color:var(--_text)}
.code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:1rem;font-weight:700;letter-spacing:.06em;unicode-bidi:isolate;user-select:all}
.copybtn{display:inline-flex;align-items:center;gap:var(--_sp-4);min-block-size:var(--_control-h-min);padding-inline:var(--_sp-5);border:1px solid var(--_border-strong);border-radius:var(--_radius-pill);background:var(--_surface);color:var(--_text);font:inherit;font-size:0.875rem;font-weight:600;cursor:pointer;transition:background-color var(--_duration-1)}
.copybtn:hover{background:var(--_surface-muted)}
.copybtn[aria-disabled="true"]{color:var(--_text-muted);cursor:not-allowed}
.status{margin-block-start:var(--_sp-4);display:flex;align-items:center;gap:var(--_sp-3);font-size:0.8125rem;line-height:1.5;color:var(--_text)}
.art{min-inline-size:0}
.art-svg{display:block;inline-size:100%;block-size:auto}
.art .tagicon{display:none}
.illabel{display:inline-flex;margin-block-start:var(--_sp-3);padding-block:var(--_sp-2);padding-inline:var(--_sp-4);border:1px solid var(--_border-strong);border-radius:var(--_radius-pill);background:var(--_surface-muted);color:var(--_text);font-size:0.75rem;line-height:1.4}
.tile{flex:none;inline-size:44px;block-size:44px;border-radius:var(--_radius-md);background:var(--_primary-soft);color:var(--_primary-text);display:inline-flex;align-items:center;justify-content:center}
.neutralrow{display:flex;gap:var(--_sp-5);align-items:flex-start}
.errhead{display:flex;align-items:center;gap:var(--_sp-4);margin:0;font-size:1.125rem;font-weight:600;line-height:1.4;color:var(--_danger-text)}
.errbody{margin-block-start:var(--_sp-4);font-size:0.9375rem;line-height:1.55;color:var(--_text)}
.skel{display:flex;flex-direction:column}
.sk{position:relative;overflow:hidden;border-radius:var(--_radius-sm);background:var(--_surface-inset)}
.sk::after{content:"";position:absolute;inset:0;background:var(--_surface-muted);transform:translateX(calc(var(--_dir)*-100%));animation:bz-shimmer var(--_period-shimmer) var(--_ease-standard) infinite}
@keyframes bz-shimmer{to{transform:translateX(calc(var(--_dir)*100%))}}
.paused .sk::after{animation-play-state:paused}
.sk-h{block-size:1.75rem;inline-size:min(16rem,70%)}
.sk-c{block-size:1.25rem;inline-size:min(20rem,85%);margin-block-start:var(--_sp-4)}
.sk-d{block-size:1rem;inline-size:min(26rem,95%);margin-block-start:var(--_sp-4)}
.sk-a{block-size:2.75rem;inline-size:min(10rem,50%);margin-block-start:var(--_sp-6)}
.sr{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
:focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.pa-stage{fill:var(--_primary-soft)}.pa-notch{fill:var(--_primary-soft)}
.pa-paper{fill:var(--_surface)}.pa-muted{fill:var(--_surface-muted)}
.pa-solid{fill:var(--_primary)}
.pa-wallet{fill:var(--_primary);stroke:var(--_text);stroke-width:5;stroke-linejoin:round}
.pa-awning{fill:var(--_primary);stroke:var(--_text);stroke-width:5;stroke-linejoin:round}
.pa-seal{fill:var(--_primary-soft);stroke:var(--_primary);stroke-width:3.5}
.pa-ink5{stroke:var(--_text);stroke-width:5;stroke-linejoin:round}
.pa-ink4{stroke:var(--_text);stroke-width:4;stroke-linejoin:round}
.pa-sale7{stroke:var(--_sale);stroke-width:7;stroke-linejoin:round}
.pa-sale5{stroke:var(--_sale);stroke-width:5;stroke-linejoin:round}
.pa-sale-dot{fill:var(--_sale)}
.pa-inner{fill:none;stroke:var(--_primary-text);stroke-width:3.5;stroke-linecap:round}
.pa-floor{fill:none;stroke:var(--_text);stroke-width:7;stroke-linecap:round}
.pa-floor-slim{fill:none;stroke:var(--_text);stroke-width:4;stroke-linecap:round}
.pa-wave{fill:none;stroke:var(--_primary);stroke-width:5;stroke-linecap:round}
.pa-detail,.pa-detail-rect{fill:none;stroke:var(--_text);stroke-width:3.5;stroke-linecap:round}
.pa-string,.pa-hook{fill:none;stroke:var(--_text);stroke-width:3.5;stroke-linecap:round}
.pa-hanger{fill:none;stroke:var(--_primary);stroke-width:5;stroke-linecap:round}
.pa-post{fill:none;stroke:var(--_text);stroke-width:6;stroke-linecap:round}
.pa-post-slim{fill:none;stroke:var(--_text);stroke-width:4;stroke-linecap:round}
.pa-counter{fill:none;stroke:var(--_text);stroke-width:7;stroke-linecap:round}
.pa-counter-slim{fill:none;stroke:var(--_text);stroke-width:4;stroke-linecap:round}
.pa-pocket{fill:none;stroke:var(--_surface);stroke-width:3.5;stroke-linecap:round}
.pa-band{fill:none;stroke:var(--_primary);stroke-width:10}
.pa-band-slim{fill:none;stroke:var(--_primary);stroke-width:6}
.pa-stitch{fill:none;stroke:var(--_border-strong);stroke-width:3;stroke-dasharray:7 6}
.pa-perf{fill:none;stroke:var(--_border-strong);stroke-width:3.5;stroke-dasharray:2 9;stroke-linecap:round}
.pa-perf-slim{fill:none;stroke:var(--_border-strong);stroke-width:3;stroke-dasharray:2 7;stroke-linecap:round}
:host-context([dir="rtl"]),:host([dir="rtl"]){--_dir:-1}
:host-context([dir="rtl"]) .flip,:host([dir="rtl"]) .flip{transform:scaleX(-1)}
:host-context([dir="rtl"]) .art.motif,:host([dir="rtl"]) .art.motif{transform:scaleX(-1)}
@container bz-shell (min-width:768px){
.banner.hero,.banner.split{padding:var(--_sp-8)}
.banner.inline,.banner.coupon,.banner.neutral{padding:var(--_sp-6)}
.banner.hero .head,.banner.split .head{font-size:1.75rem}
.banner.hero .head.display{font-size:2.25rem}
.banner.has-art.hero{grid-template-columns:minmax(320px,1fr) minmax(320px,560px);column-gap:var(--_sp-8)}
.banner.has-art.split{grid-template-columns:minmax(320px,1fr) minmax(320px,50%);column-gap:var(--_sp-8)}
.banner.has-art.slim{grid-template-columns:minmax(0,1fr) minmax(120px,168px);column-gap:var(--_sp-6)}
.banner.has-art.inline{grid-template-columns:minmax(0,1fr) minmax(72px,96px);column-gap:var(--_sp-5)}
.banner.has-art .art{align-self:center}
}
@container bz-shell (max-width:559px){
.banner.has-art.slim .art-svg.motif,.banner.has-art.inline .art-svg.motif{max-inline-size:96px;margin-inline-start:auto}
}
@container bz-shell (max-width:359px){
.actions .cta{flex:1 1 100%}
}
@media(prefers-reduced-motion:reduce){.sk::after{animation:none}.cta,.dismiss,.copybtn,.terms,.banner.leaving{transition:none}}
:host([motion="reduce"]) .sk::after{animation:none}
:host([motion="reduce"]) .cta,:host([motion="reduce"]) .dismiss,:host([motion="reduce"]) .copybtn,:host([motion="reduce"]) .terms,:host([motion="reduce"]) .banner.leaving{transition:none}
@media(forced-colors:active){
.banner,.banner.hero,.banner.split,.banner.slim,.banner.neutral,.banner.ended,.banner.sold-out,.banner.error{background:Canvas;border:1px solid CanvasText;box-shadow:none;color:CanvasText}
.head,.claim,.disc,.reason,.changed,.status,.errhead,.errbody,.code{color:CanvasText}
.sponsored,.pill,.chip,.illabel{background:Canvas;color:CanvasText;border:1px solid CanvasText}
.cta,.copybtn{background:ButtonFace;color:ButtonText;border:1px solid ButtonBorder}
.dismiss{background:Canvas;color:CanvasText;border:1px solid CanvasText}
.terms{color:LinkText}
.codewell{background:Canvas;border:1px dashed CanvasText}
.tile{background:Canvas;color:CanvasText;border:1px solid CanvasText}
.sk{background:Canvas;border:1px dashed CanvasText}.sk::after{display:none}
.pa-stage,.pa-notch,.pa-paper,.pa-muted,.pa-seal{fill:Canvas}
.pa-solid,.pa-wallet,.pa-awning{fill:CanvasText}
.pa-sale-dot{fill:Highlight}
.pa-sale7,.pa-sale5{stroke:Highlight}
.pa-ink5,.pa-ink4,.pa-inner,.pa-floor,.pa-floor-slim,.pa-wave,.pa-detail,.pa-detail-rect,.pa-string,.pa-hook,.pa-hanger,.pa-post,.pa-post-slim,.pa-counter,.pa-counter-slim,.pa-band,.pa-band-slim,.pa-stitch,.pa-perf,.pa-perf-slim{stroke:CanvasText}
.pa-pocket{stroke:Canvas}
:focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
/* Design variants: .banner[data-variant] marker; design values use
   inline presentation, existing variants unchanged above. Chrome
   only; slotted countdown keeps its own design. */
.banner{--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-sand:#FFD9B8;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-mint-soft:#BFE0D6;--_v-amber-dark:#E08A00;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;--_v-amber-soft:#FFE3B3;--_v-teal-soft:#C7F0EA;--_v-peach-soft:#FFD9C7;--_v-gold-pale:#FFF3CF;--_v-gold2:#FFE0A1;--_v-marigold-soft:#F7C65C;--_v-clay-sand:#FFE3CF;--_accent:var(--bz-accent,#F0A202);}
.banner.dv{position:relative;overflow:hidden;padding:var(--_sp-6);gap:var(--_sp-6);border-radius:20px;box-shadow:0 20px 44px color-mix(in srgb,var(--_v-ink) 28%,transparent)}
.banner.dv .head{font-size:1.375rem;font-weight:800;letter-spacing:-.02em;line-height:1.2}
.banner.dv .head,.banner.dv .claim,.banner.dv .disc,.banner.dv .reason,.banner.dv .changed,.banner.dv .status{color:inherit}
.banner.dv .claim{font-size:1rem}
.banner.dv .disc{font-size:.8125rem}
.banner.dv .chip{border-radius:999px;font-size:.75rem;font-weight:800;letter-spacing:.04em}
.banner.dv .cta{min-block-size:var(--_control-h);font-weight:800;transition:transform var(--_duration-1) var(--_ease-standard)}
.banner.dv .cta:active:not([aria-disabled="true"]){transform:scale(.98)}
.banner.dv .cta[aria-disabled="true"]{background:var(--_surface-muted);color:var(--_text-muted);box-shadow:none}
.banner.dv .dismiss{transition:transform var(--_duration-1) var(--_ease-standard)}
.banner.dv .dismiss:active{transform:scale(.95)}
.banner.dv .art{align-self:center}
.banner.dv .sk{background:color-mix(in srgb,var(--_v-ink) 12%,transparent)}
.banner.dv .sk::after{background:color-mix(in srgb,var(--_v-ink) 8%,transparent)}
.banner.dv :focus-visible{outline:3px solid var(--_v-ink);outline-offset:2px;box-shadow:none}
.banner.dv-loud-bazaar{background:var(--_v-cream);color:var(--_text);border:2px solid var(--_primary);border-radius:44px 44px 20px 20px;box-shadow:0 18px 36px color-mix(in srgb,var(--_v-marigold) 42%,transparent)}
.banner.dv-loud-bazaar .labels{padding-block-end:var(--_sp-4);border-bottom:2px dashed var(--_v-marigold)}
.banner.dv-loud-bazaar .head{color:var(--_sale);text-transform:uppercase;letter-spacing:.01em}
.banner.dv-loud-bazaar .chip{background:var(--_v-marigold);color:var(--_v-ink);transform:rotate(-2deg)}
.banner.dv-loud-bazaar .sponsored{background:var(--_v-gold-soft);border-color:var(--_v-marigold);color:var(--_sale)}
.banner.dv-loud-bazaar .pill{background:var(--_primary-soft);color:var(--_primary-text)}
.banner.dv-loud-bazaar .dismiss{background:var(--_v-gold);color:var(--_sale)}
.banner.dv-loud-bazaar .dismiss:hover{background:var(--_v-marigold-soft)}
.banner.dv-loud-bazaar .cta{background:linear-gradient(135deg,var(--_primary),var(--_primary-text));color:var(--_v-cream);border-radius:999px;box-shadow:0 10px 22px color-mix(in srgb,var(--_v-marigold) 45%,transparent)}
.banner.dv-loud-bazaar .cta:hover{background:linear-gradient(135deg,var(--_accent),var(--_v-amber-dark));color:var(--_v-ink)}
.banner.dv-loud-bazaar .terms{color:var(--_sale)}
.banner.dv-loud-bazaar .illabel{background:var(--_v-mint-soft);border-color:var(--_primary);color:var(--_primary-text)}
.banner.dv-loud-bazaar .pa-stage{fill:var(--_v-mint-soft)}
.banner.dv-loud-bazaar .pa-solid,.banner.dv-loud-bazaar .pa-awning,.banner.dv-loud-bazaar .pa-wallet{fill:var(--_primary)}
.banner.dv-loud-bazaar .pa-wave{stroke:var(--_sale)}
.banner.dv-loud-bazaar .pa-band{stroke:var(--_v-marigold)}
.banner.dv-loud-bazaar .pa-seal{fill:var(--_v-gold-soft);stroke:var(--_sale)}
.banner.dv-premium-river{background:color-mix(in srgb,var(--_primary) 76%,var(--_v-night));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_accent) 44%,transparent);border-radius:8px}
.banner.dv-premium-river .head{font-family:serif;font-weight:400;font-size:1.625rem;letter-spacing:0}
.banner.dv-premium-river .claim{color:var(--_v-gold-soft)}
.banner.dv-premium-river .chip{background:transparent;border:1px solid color-mix(in srgb,var(--_accent) 55%,transparent);border-radius:0;color:var(--_accent);letter-spacing:.14em}
.banner.dv-premium-river .disc{color:color-mix(in srgb,var(--_v-cream) 78%,var(--_primary))}
.banner.dv-premium-river .disc time{color:var(--_v-gold2)}
.banner.dv-premium-river .sponsored,.banner.dv-premium-river .pill{background:transparent;border:1px solid color-mix(in srgb,var(--_accent) 48%,transparent);color:var(--_accent)}
.banner.dv-premium-river .dismiss{background:transparent;border:1px solid color-mix(in srgb,var(--_accent) 55%,transparent);color:var(--_accent)}
.banner.dv-premium-river .dismiss:hover{background:color-mix(in srgb,var(--_v-cream) 8%,transparent)}
.banner.dv-premium-river .cta{background:var(--_accent);color:var(--_v-ink);border-radius:0;letter-spacing:.13em;text-transform:uppercase;font-size:.8125rem}
.banner.dv-premium-river .cta:hover{background:var(--_v-gold-soft)}
.banner.dv-premium-river .terms{color:var(--_accent)}
.banner.dv-premium-river .illabel{background:transparent;border-color:color-mix(in srgb,var(--_accent) 48%,transparent);color:var(--_accent)}
.banner.dv-premium-river .sk{background:color-mix(in srgb,var(--_v-cream) 14%,transparent)}
.banner.dv-premium-river .pa-stage{fill:color-mix(in srgb,var(--_v-teal-soft) 18%,transparent)}
.banner.dv-premium-river .pa-paper{fill:color-mix(in srgb,var(--_v-cream) 10%,transparent)}
.banner.dv-premium-river .pa-solid,.banner.dv-premium-river .pa-awning,.banner.dv-premium-river .pa-wallet{fill:var(--_accent);stroke:var(--_v-cream)}
.banner.dv-premium-river .pa-wave,.banner.dv-premium-river .pa-inner{stroke:var(--_accent)}
.banner.dv-premium-river .pa-floor{stroke:var(--_v-gold2)}
.banner.dv-premium-river .pa-ink5,.banner.dv-premium-river .pa-ink4,.banner.dv-premium-river .pa-detail{stroke:color-mix(in srgb,var(--_v-cream) 72%,var(--_primary))}
.banner.dv-premium-river :focus-visible{outline:3px solid var(--_accent);outline-offset:2px;box-shadow:none}
.banner.dv-neo-brutal{background:var(--_v-paper);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:10px 10px 0 var(--_v-ink)}
.banner.dv-neo-brutal .head{text-transform:uppercase;font-weight:900}
.banner.dv-neo-brutal .chip{background:var(--_v-pink);color:var(--_v-ink);border:2px solid var(--_v-ink);border-radius:0;box-shadow:3px 3px 0 var(--_v-ink);transform:rotate(-3deg)}
.banner.dv-neo-brutal .sponsored{background:var(--_v-blue-soft);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink)}
.banner.dv-neo-brutal .pill{background:var(--_v-pink-soft);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink)}
.banner.dv-neo-brutal .changed{background:var(--_v-amber-soft);border:2px solid var(--_v-ink);padding-block:var(--_sp-2);padding-inline:var(--_sp-4);font-weight:700}
.banner.dv-neo-brutal .dismiss{background:var(--_v-yellow);border:3px solid var(--_v-ink);border-radius:0;box-shadow:3px 3px 0 var(--_v-ink);color:var(--_v-ink)}
.banner.dv-neo-brutal .dismiss:hover{background:var(--_v-pink)}
.banner.dv-neo-brutal .cta{background:var(--_v-pink);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink);text-transform:uppercase;letter-spacing:.06em}
.banner.dv-neo-brutal .cta:hover{background:var(--_v-ink);color:var(--_v-yellow)}
.banner.dv-neo-brutal .terms{color:var(--_v-ink)}
.banner.dv-neo-brutal .illabel{background:var(--_v-yellow);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink)}
.banner.dv-neo-brutal .pa-stage{fill:var(--_v-yellow)}
.banner.dv-neo-brutal .pa-solid,.banner.dv-neo-brutal .pa-awning,.banner.dv-neo-brutal .pa-wallet{fill:var(--_v-pink);stroke:var(--_v-ink)}
.banner.dv-neo-brutal .pa-wave{stroke:var(--_v-ink)}
.banner.dv-neo-brutal .pa-band{stroke:var(--_v-blue-soft)}
.banner.dv-rickshaw-art{background:var(--_v-paper);color:var(--_text);border:2px solid color-mix(in srgb,var(--_v-green) 45%,transparent);border-radius:20px;padding-block-start:calc(var(--_sp-6) + var(--_sp-5))}
.banner.dv-rickshaw-art::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:14px;background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_primary) 78px 104px)}
.banner.dv-rickshaw-art .head{color:var(--_v-green-dark)}
.banner.dv-rickshaw-art .chip{background:var(--_v-red);color:var(--_v-cream);border:2px dashed var(--_v-gold)}
.banner.dv-rickshaw-art .sponsored{background:var(--_v-gold-pale);border:2px dashed color-mix(in srgb,var(--_v-green) 55%,transparent);color:var(--_v-green-dark)}
.banner.dv-rickshaw-art .pill{background:var(--_v-green-soft);color:var(--_v-green-dark)}
.banner.dv-rickshaw-art .dismiss{background:var(--_v-green);border:2px dashed var(--_v-gold);color:var(--_v-cream)}
.banner.dv-rickshaw-art .dismiss:hover{background:var(--_v-green-dark)}
.banner.dv-rickshaw-art .cta{background:linear-gradient(135deg,var(--_v-green),var(--_v-green-dark));color:var(--_v-cream);border-radius:13px;box-shadow:0 5px 0 var(--_v-green-dark)}
.banner.dv-rickshaw-art .cta:hover{background:linear-gradient(135deg,var(--_v-red),var(--_v-green-dark))}
.banner.dv-rickshaw-art .terms{color:var(--_v-red)}
.banner.dv-rickshaw-art .illabel{background:var(--_v-gold-pale);border:2px dashed color-mix(in srgb,var(--_v-red) 45%,transparent);color:var(--_v-red)}
.banner.dv-rickshaw-art .pa-stage{fill:var(--_v-gold-pale)}
.banner.dv-rickshaw-art .pa-solid,.banner.dv-rickshaw-art .pa-wallet{fill:var(--_v-green)}
.banner.dv-rickshaw-art .pa-awning{fill:var(--_v-red)}
.banner.dv-rickshaw-art .pa-wave{stroke:var(--_v-green)}
.banner.dv-rickshaw-art .pa-band{stroke:var(--_v-gold)}
.banner.dv-rickshaw-art .pa-seal{fill:var(--_v-green-soft);stroke:var(--_v-green)}
.banner.dv-swiss-grid{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-top:8px solid var(--_v-swiss);border-radius:0;box-shadow:none}
.banner.dv-swiss-grid .head{font-size:1.5rem;font-weight:900;letter-spacing:-.035em;line-height:1.08}
.banner.dv-swiss-grid .chip{background:var(--_v-swiss);color:var(--_v-paper);border-radius:0}
.banner.dv-swiss-grid .disc{border-top:2px solid var(--_v-ink);padding-block-start:var(--_sp-4);letter-spacing:.02em}
.banner.dv-swiss-grid .sponsored{background:var(--_v-grey);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink)}
.banner.dv-swiss-grid .pill{background:var(--_v-ink);border-radius:0;color:var(--_v-paper)}
.banner.dv-swiss-grid .dismiss{background:var(--_v-grey);border-radius:0;color:var(--_v-ink)}
.banner.dv-swiss-grid .dismiss:hover{background:var(--_v-swiss);color:var(--_v-paper)}
.banner.dv-swiss-grid .cta{background:var(--_v-ink);color:var(--_v-paper);border-radius:0;text-transform:uppercase;letter-spacing:.08em}
.banner.dv-swiss-grid .cta:hover{background:var(--_v-swiss)}
.banner.dv-swiss-grid .terms{color:var(--_v-swiss)}
.banner.dv-swiss-grid .illabel{background:var(--_v-grey);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink)}
.banner.dv-swiss-grid .pa-stage{fill:var(--_v-grey)}
.banner.dv-swiss-grid .pa-solid{fill:var(--_v-swiss)}
.banner.dv-swiss-grid .pa-awning,.banner.dv-swiss-grid .pa-wallet{fill:var(--_v-ink)}
.banner.dv-swiss-grid .pa-wave,.banner.dv-swiss-grid .pa-band{stroke:var(--_v-swiss)}
.banner.dv-night-market{background:linear-gradient(150deg,var(--_v-night),var(--_v-indigo));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 48%,transparent);border-radius:24px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 36%,transparent),0 22px 48px color-mix(in srgb,var(--_v-magenta) 30%,transparent)}
.banner.dv-night-market .head{background:linear-gradient(90deg,var(--_v-lilac),var(--_v-magenta));-webkit-background-clip:text;background-clip:text;color:transparent}
.banner.dv-night-market .chip{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream)}
.banner.dv-night-market .disc{color:color-mix(in srgb,var(--_v-cream) 72%,var(--_v-violet))}
.banner.dv-night-market .sponsored{background:color-mix(in srgb,var(--_v-lilac-soft) 14%,transparent);border:1px solid color-mix(in srgb,var(--_v-lilac) 48%,transparent);color:var(--_v-lilac)}
.banner.dv-night-market .pill{background:color-mix(in srgb,var(--_v-cream) 9%,transparent);color:var(--_v-lilac)}
.banner.dv-night-market .dismiss{background:color-mix(in srgb,var(--_v-cream) 9%,transparent);border:1px solid color-mix(in srgb,var(--_v-cream) 16%,transparent);border-radius:12px;color:var(--_v-lilac)}
.banner.dv-night-market .dismiss:hover{background:color-mix(in srgb,var(--_v-magenta) 28%,transparent);color:var(--_v-cream)}
.banner.dv-night-market .cta{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream);border-radius:15px;box-shadow:0 14px 28px color-mix(in srgb,var(--_v-magenta) 38%,transparent)}
.banner.dv-night-market .cta:hover{background:linear-gradient(90deg,var(--_v-magenta),var(--_v-violet))}
.banner.dv-night-market .terms{color:var(--_v-lilac)}
.banner.dv-night-market .illabel{background:color-mix(in srgb,var(--_v-cream) 8%,transparent);border-color:color-mix(in srgb,var(--_v-violet) 48%,transparent);color:var(--_v-lilac)}
.banner.dv-night-market .sk{background:color-mix(in srgb,var(--_v-violet) 34%,var(--_v-indigo))}
.banner.dv-night-market .pa-stage{fill:color-mix(in srgb,var(--_v-violet) 24%,transparent)}
.banner.dv-night-market .pa-paper{fill:var(--_v-indigo)}
.banner.dv-night-market .pa-solid{fill:var(--_v-magenta)}
.banner.dv-night-market .pa-awning,.banner.dv-night-market .pa-wallet{fill:var(--_v-violet);stroke:var(--_v-lilac)}
.banner.dv-night-market .pa-wave,.banner.dv-night-market .pa-inner{stroke:var(--_v-lilac)}
.banner.dv-night-market .pa-floor{stroke:var(--_v-magenta)}
.banner.dv-night-market .pa-ink5,.banner.dv-night-market .pa-ink4,.banner.dv-night-market .pa-detail{stroke:color-mix(in srgb,var(--_v-cream) 72%,var(--_v-violet))}
.banner.dv-night-market :focus-visible{outline:3px solid var(--_v-lilac);outline-offset:2px;box-shadow:none}
.banner.dv-deal-machine{background:var(--_v-cream2);color:var(--_v-ink);border:1px solid var(--_v-sand);border-inline-start:8px solid var(--_v-orange);border-radius:12px;padding:var(--_sp-5);gap:var(--_sp-4)}
.banner.dv-deal-machine .head{text-transform:uppercase;font-style:italic;font-weight:900;font-size:1.25rem}
.banner.dv-deal-machine .claim{color:color-mix(in srgb,var(--_v-orange) 78%,var(--_v-ink))}
.banner.dv-deal-machine .chip{background:var(--_v-yellow);color:var(--_v-ink);border-radius:6px;font-weight:900;transform:rotate(-2deg)}
.banner.dv-deal-machine .sponsored{background:var(--_v-peach-soft);border-color:var(--_v-orange);color:color-mix(in srgb,var(--_v-orange) 78%,var(--_v-ink))}
.banner.dv-deal-machine .pill{background:var(--_v-amber-soft);color:color-mix(in srgb,var(--_v-orange) 78%,var(--_v-ink))}
.banner.dv-deal-machine .dismiss{background:var(--_v-sand);border-radius:10px;color:color-mix(in srgb,var(--_v-orange) 82%,var(--_v-ink))}
.banner.dv-deal-machine .dismiss:hover{background:var(--_v-yellow)}
.banner.dv-deal-machine .actions{margin-block-start:var(--_sp-5)}
.banner.dv-deal-machine .cta{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));color:var(--_v-cream);border-radius:9px;text-transform:uppercase;letter-spacing:.05em;box-shadow:0 10px 20px color-mix(in srgb,var(--_v-orange) 34%,transparent)}
.banner.dv-deal-machine .cta:hover{background:linear-gradient(135deg,var(--_v-orange),var(--_v-amber-dark))}
.banner.dv-deal-machine .terms{color:color-mix(in srgb,var(--_v-orange) 80%,var(--_v-ink))}
.banner.dv-deal-machine .illabel{background:var(--_v-peach-soft);border-color:var(--_v-sand);color:color-mix(in srgb,var(--_v-orange) 80%,var(--_v-ink))}
.banner.dv-deal-machine .pa-stage{fill:var(--_v-sand)}
.banner.dv-deal-machine .pa-solid,.banner.dv-deal-machine .pa-awning,.banner.dv-deal-machine .pa-wallet{fill:var(--_v-orange)}
.banner.dv-deal-machine .pa-wave{stroke:var(--_v-orange-soft)}
.banner.dv-deal-machine .pa-band{stroke:var(--_v-yellow)}
.banner.dv-soft-clay{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border:1px solid var(--_v-clay-pale);border-radius:32px;box-shadow:0 20px 40px color-mix(in srgb,var(--_v-clay) 22%,transparent)}
.banner.dv-soft-clay .chip{background:var(--_v-paper);color:color-mix(in srgb,var(--_v-clay) 84%,var(--_v-clay-ink));box-shadow:0 8px 18px color-mix(in srgb,var(--_v-clay) 24%,transparent)}
.banner.dv-soft-clay .disc{color:color-mix(in srgb,var(--_v-clay-ink) 76%,var(--_v-clay-bg))}
.banner.dv-soft-clay .sponsored{background:var(--_v-paper);border-color:var(--_v-clay-pale);color:color-mix(in srgb,var(--_v-clay) 84%,var(--_v-clay-ink))}
.banner.dv-soft-clay .pill{background:var(--_v-clay-pale);color:var(--_v-clay-ink)}
.banner.dv-soft-clay .dismiss{background:var(--_v-cream);color:color-mix(in srgb,var(--_v-clay) 84%,var(--_v-clay-ink));box-shadow:0 8px 18px color-mix(in srgb,var(--_v-clay) 24%,transparent)}
.banner.dv-soft-clay .dismiss:hover{background:var(--_v-clay-pale)}
.banner.dv-soft-clay .cta{background:var(--_v-clay-ink);color:var(--_v-clay-bg);border-radius:999px;box-shadow:0 14px 26px color-mix(in srgb,var(--_v-clay-ink) 34%,transparent)}
.banner.dv-soft-clay .cta:hover{background:color-mix(in srgb,var(--_v-clay-ink) 78%,var(--_v-clay))}
.banner.dv-soft-clay .terms{color:color-mix(in srgb,var(--_v-clay) 84%,var(--_v-clay-ink))}
.banner.dv-soft-clay .illabel{background:var(--_v-clay-sand);border-color:var(--_v-clay-pale);color:var(--_v-clay-ink)}
.banner.dv-soft-clay .sk{background:var(--_v-clay-pale)}
.banner.dv-soft-clay .pa-stage{fill:var(--_v-clay-pale)}
.banner.dv-soft-clay .pa-solid{fill:var(--_v-clay)}
.banner.dv-soft-clay .pa-awning,.banner.dv-soft-clay .pa-wallet{fill:var(--_v-clay-soft);stroke:var(--_v-clay-ink)}
.banner.dv-soft-clay .pa-wave{stroke:var(--_v-clay)}
.banner.dv-soft-clay .pa-seal{fill:var(--_v-paper);stroke:var(--_v-clay)}
.banner.dv.ended,.banner.dv.sold-out{background:var(--_surface-muted);color:var(--_text);border-color:var(--_border);box-shadow:none}
.banner.dv.error{background:var(--_danger-tint);color:var(--_text);border-color:var(--_danger-text);box-shadow:none}
.banner.dv.ended::before,.banner.dv.sold-out::before,.banner.dv.error::before{display:none}
.banner.dv.ended .head,.banner.dv.sold-out .head,.banner.dv.error .head{background:none;color:var(--_text)}
.banner.dv.ended .claim,.banner.dv.sold-out .claim,.banner.dv.ended .disc,.banner.dv.sold-out .disc,.banner.dv.ended .reason,.banner.dv.sold-out .reason,.banner.dv.ended .changed,.banner.dv.sold-out .changed,.banner.dv.ended .status,.banner.dv.sold-out .status{color:var(--_text)}
.banner.dv.ended .chip,.banner.dv.sold-out .chip,.banner.dv.ended .sponsored,.banner.dv.sold-out .sponsored,.banner.dv.ended .pill,.banner.dv.sold-out .pill{background:var(--_surface);border-color:var(--_border-strong);color:var(--_text);box-shadow:none}
.banner.dv.ended .dismiss,.banner.dv.sold-out .dismiss,.banner.dv.error .dismiss{background:transparent;border-color:transparent;color:var(--_text);box-shadow:none}
.banner.dv.ended .terms,.banner.dv.sold-out .terms{color:var(--_primary-text)}
@container bz-shell (min-width:768px){
.banner.dv{padding:var(--_sp-8)}
.banner.dv .head{font-size:1.625rem}
.banner.dv-premium-river .head{font-size:1.875rem}
.banner.dv-swiss-grid .head{font-size:1.75rem}
.banner.dv-deal-machine{padding:var(--_sp-6)}
.banner.dv-deal-machine .head{font-size:1.375rem}
.banner.dv-rickshaw-art{padding-block-start:calc(var(--_sp-8) + var(--_sp-5))}
.banner.dv.has-art{grid-template-columns:minmax(0,1fr) minmax(144px,200px);column-gap:var(--_sp-8)}
}
@media(prefers-reduced-motion:reduce){.banner.dv .cta,.banner.dv .dismiss{transition:none}}
:host([motion="reduce"]) .banner.dv .cta,:host([motion="reduce"]) .banner.dv .dismiss{transition:none}
@media(forced-colors:active){
.banner.dv{background:Canvas;color:CanvasText;border:1px solid CanvasText;box-shadow:none}
.banner.dv::before{display:none}
.banner.dv .head,.banner.dv .claim,.banner.dv .disc,.banner.dv .reason,.banner.dv .changed,.banner.dv .status,.banner.dv .errbody{background:none;color:CanvasText}
.banner.dv .errhead{color:CanvasText}
.banner.dv .chip,.banner.dv .sponsored,.banner.dv .pill,.banner.dv .illabel{background:Canvas;color:CanvasText;border:1px solid CanvasText;box-shadow:none}
.banner.dv .cta{background:ButtonFace;color:ButtonText;border:1px solid ButtonBorder;box-shadow:none}
.banner.dv .dismiss{background:Canvas;color:CanvasText;border:1px solid CanvasText;box-shadow:none}
.banner.dv .terms{color:LinkText}
.banner.dv .sk{background:Canvas;border:1px dashed CanvasText}
.banner.dv .pa-stage,.banner.dv .pa-paper,.banner.dv .pa-seal{fill:Canvas}
.banner.dv .pa-solid,.banner.dv .pa-awning,.banner.dv .pa-wallet{fill:CanvasText}
.banner.dv .pa-wave,.banner.dv .pa-inner,.banner.dv .pa-floor,.banner.dv .pa-band,.banner.dv .pa-ink5,.banner.dv .pa-ink4,.banner.dv .pa-detail{stroke:CanvasText}
.banner.dv :focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
`;
const ATTRS = ["campaign-id", "campaign-version", "tier", "variant", "priority",
  "heading", "fallback-heading", "heading-level", "heading-size",
  "claim-kind", "claim-percent", "claim-amount-poisha", "claim-cap-poisha",
  "claim-cap-state", "claim-min-spend-poisha", "claim-min-state",
  "claim-eligibility", "claim-eligibility-label", "claim-scope",
  "claim-code-state", "claim-code", "claim-stacking", "claim-funder",
  "claim-reference-basis", "claim-up-to", "claim-eligible-count",
  "claim-at-max-count", "claim-duration", "starts-at", "ends-at", "server-now",
  "terms-href", "terms-label", "cta-label", "href", "dismissible",
  "dismissed", "sold-out", "retain-ended", "sponsored", "sponsor-name",
  "personalised", "personalisation-reason", "personalisation-label",
  "changed-note", "illustration", "illustration-label", "art-calm",
  "frequency-max-impressions", "frequency-cooldown-hours",
  "frequency-seen-count", "frequency-last-seen-at", "locale", "numerals",
  "disabled", "disabled-label", "loading", "error", "error-label",
  "motion", "theme"];
const PROPS = ATTRS.map((a) => a.replace(/-([a-z])/g, (_, c) => c.toUpperCase()))
  .concat(["claim", "strings"]);
const BOOL = new Set(["claimUpTo", "dismissible", "dismissed", "soldOut",
  "retainEnded", "sponsored", "personalised", "illustrationLabel",
  "artCalm", "disabled", "loading", "error"]);
const VARIANTS = ["hero", "split", "slim", "inline", "coupon", "neutral"];
const DESIGN_VARIANTS = ["loud-bazaar", "premium-river", "neo-brutal",
  "rickshaw-art", "swiss-grid", "night-market", "deal-machine", "soft-clay"];
const TIERS = ["service", "owned", "marketplace", "category", "seller", "sponsored"];
const KINDS = ["percent-off", "amount-off", "free-delivery", "cashback",
  "voucher-collect", "new-arrival", "seller-shop", "service", "neutral"];
const BENEFIT = new Set(KINDS.slice(0, 5));
const ELIG = ["all-customers", "account", "collected", "category", "seller",
  "zone", "payment-method", "first-order"];
const SCOPES = ["order", "seller", "category", "product", "delivery"];
const FUNDERS = ["marketplace", "seller", "bank", "brand", "payment-provider"];
const REASONS = ["viewed-category", "purchased-category", "saved-item",
  "followed-seller", "location", "account-offer", "collected-voucher"];
const SCENE_FOR = { "percent-off": "promo-flash-sale",
  "amount-off": "promo-flash-sale", "voucher-collect": "promo-voucher-collect",
  "new-arrival": "promo-new-arrival", "seller-shop": "promo-seller-shop" };
const CLAIM_ATTRS = ATTRS.filter((a) => a.startsWith("claim-")
  || ["starts-at", "ends-at", "terms-href", "terms-label"].includes(a));
const IMPRESSIONS = new Set();
/* Banned vocabulary (honesty audit union, promo rows): free-text
   heading/CTA/catalog overrides carrying urgency, scarcity,
   confirmshaming, bare for-you, or an ungated number are rejected
   at render, never displayed. */
const BANNED_URGENCY = /\b(hurry|limited time|almost gone|selling fast|last chance|don'?t miss|do not miss|only a few left|high demand|people are viewing|viewers?|grab it|unlock|free money|guaranteed saving|picked for you|just for you|for you|i hate saving|prefer paying full|don'?t want to save)\b/i;
const STACKING_STATES = { stackable: 0, exclusive: 0 };
const NUMBER_CLAIM = /[0-9০-৯]\s*(%|percent|শতাংশ)|৳\s*[0-9০-৯]|\b(tk|taka)\s*[0-9]/i;
const BENEFIT_WORD = /\b(off|discount|save|saving|cashback|voucher|coupon|free)\b|ছাড়|ক্যাশব্যাক|ভাউচার/i;
function cleanText(v, kind) {
  if (!v || !String(v).trim()) return null;
  const s = String(v).trim();
  if (BANNED_URGENCY.test(s) || NUMBER_CLAIM.test(s) || s.includes("!")) return null;
  if (/\bfree\b/i.test(s) && kind !== "free-delivery") return null;
  return s;
}
function parseInstant(v) {
  if (typeof v !== "string") return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/.exec(v.trim());
  if (!m) return null;
  const [y, mo, d, h, mi, s] = [1, 2, 3, 4, 5, 6].map((i) => Number(m[i] || 0));
  const leap = y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
  const dim = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mo - 1];
  if (!dim || d < 1 || d > dim || h > 23 || mi > 59 || s > 59) return null;
  if (m[7] !== "Z") {
    const [oh, om] = m[7].slice(1).split(":").map(Number);
    if (oh > 14 || om > 59 || (oh === 14 && om !== 0)) return null;
  }
  const t = Date.parse(v.trim());
  return Number.isFinite(t) ? t : null;
}
function parseIntStrict(v) {
  if (typeof v !== "string" || !/^-?(0|[1-9][0-9]*)$/.test(v.trim())) return null;
  const n = Number(v.trim());
  return Number.isSafeInteger(n) ? n : null;
}
function hrefOk(h) {
  if (typeof h !== "string" || !h.trim() || h.trim().startsWith("//")) return false;
  try {
    const p = new URL(h.trim(), document.baseURI).protocol;
    return p === "http:" || p === "https:";
  } catch { return false; }
}
class BzPromoBanner extends HTMLElement {
  static get observedAttributes() { return ATTRS; }
  constructor() {
    super(); this.attachShadow({ mode: "open" });
    this._strings = null; this._refl = false; this._built = false;
    this._phase = "empty"; this._gate = "empty"; this._struct = "";
    this._timer = 0; this._seenKey = null; this._lockedSig = null;
    this._moved = false; this._dismissedLocal = false;
    this._soldLatch = false; this._endedLatch = false;
    this._status = null; this._visible = true; this._pre = {};
    this._applyingPre = false; this._impressionTimer = 0;
    for (const p of PROPS) if (Object.hasOwn(this, p)) {
      this._pre[p] = this[p]; delete this[p];
    }
    const style = document.createElement("style");
    style.textContent = CSS;
    this._panel = document.createElement("div");
    this._panel.dataset.variant = "default";
    this._live = document.createElement("p");
    this._live.className = "sr";
    this._live.setAttribute("aria-live", "polite");
    this._live.setAttribute("aria-atomic", "true");
    this.shadowRoot.append(style, this._panel, this._live);
    this._onVis = () => this._syncPause();
    this._panel.addEventListener("click", (e) => this._onClick(e));
    this._panel.addEventListener("slotchange", () => this._checkCountdown());
  }
  connectedCallback() {
    this._built = true;
    this._applyingPre = true;
    for (const p of PROPS) if (p in this._pre) this[p] = this._pre[p];
    this._pre = {}; this._applyingPre = false;
    document.addEventListener("visibilitychange", this._onVis);
    if (window.IntersectionObserver) {
      this._io = new IntersectionObserver((es) => {
        const e = es[es.length - 1];
        this._visible = e.isIntersecting;
        this._syncPause();
        this._impression(e);
      }, { threshold: [0.5] });
      this._io.observe(this);
    }
    this._render(true);
  }
  disconnectedCallback() {
    clearTimeout(this._timer); clearTimeout(this._impressionTimer);
    document.removeEventListener("visibilitychange", this._onVis);
    this._io?.disconnect();
  }
  attributeChangedCallback() {
    if (this.isConnected && !this._refl && !this._applyingPre) this._render(false);
  }
  get phase() { return this._phase; }
  set phase(_v) { /* read-only derived */ }
  get gate() { return this._gate; }
  set gate(_v) { /* read-only derived */ }
  get strings() { return this._strings; }
  set strings(v) {
    this._strings = v && typeof v === "object" ? v : null;
    if (this._built && !this._applyingPre) this._render(false);
  }
  get claim() {
    const out = {};
    for (const a of CLAIM_ATTRS) {
      const p = a.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      out[p] = a === "claim-up-to" ? this.hasAttribute(a) : this.getAttribute(a);
    }
    return out;
  }
  set claim(v) {
    if (!v || typeof v !== "object") return;
    this._refl = true;
    for (const a of CLAIM_ATTRS) {
      const p = a.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      if (!(p in v)) continue;
      if (a === "claim-up-to") this.toggleAttribute(a, !!v[p]);
      else if (v[p] === null || v[p] === undefined) this.removeAttribute(a);
      else this.setAttribute(a, String(v[p]));
    }
    this._refl = false;
    if (this._built && this.isConnected && !this._applyingPre) this._render(false);
  }
  _a(name) { const v = this.getAttribute(name); return v && v.trim() ? v.trim() : null; }
  /* Trusted host clock: when server-now is supplied, phase and expiry
     are judged against it (plus elapsed session time), never silently
     against the visitor wall clock. Absent server-now, wall clock. */
  _now() {
    const raw = this._a("server-now");
    const parsed = raw ? parseInstant(raw) : null;
    if (parsed === null) { this._serverSample = null; return Date.now(); }
    if (!this._serverSample || this._serverSample.raw !== raw)
      this._serverSample = { raw, value: parsed, at: Date.now() };
    return this._serverSample.value + (Date.now() - this._serverSample.at);
  }
  _placeholders(s) {
    return [...String(s).matchAll(/\{([a-z][a-zA-Z0-9]*)\}/g)]
      .map((m) => m[1]).sort().join(",");
  }
  _t(key, vars = {}) {
    const locale = bzLocale(this), host = this._strings?.[key];
    let tpl, lang;
    if (typeof host === "string" && host && !BANNED_URGENCY.test(host)
      && this._placeholders(host) === this._placeholders(STRINGS.en[key])) {
      tpl = host; lang = locale;
    } else if (locale === "bn" && BN_REVIEWED) {
      tpl = STRINGS.bn[key]; lang = "bn";
    } else { tpl = STRINGS.en[key]; lang = "en"; }
    return [tpl.replace(/\{([a-z][a-zA-Z0-9]*)\}/g,
      (m, n) => (n in vars ? String(vars[n]) : m)), lang];
  }
  _textLocale() {
    const locale = bzLocale(this);
    return locale === "bn" && BN_REVIEWED ? "bn" : "en";
  }
  _money(poisha) {
    const sys = bzSys(this, "M", bzLocale(this));
    return "৳" + bzMoney(poisha, sys, false);
  }
  _absParts(instant) {
    const locale = bzLocale(this), sys = bzSys(this, "P", locale);
    const c = bzCivil(instant);
    let sec = 0;
    try {
      for (const p of new Intl.DateTimeFormat("en-GB-u-nu-latn", {
        timeZone: "Asia/Dhaka", second: "2-digit",
      }).formatToParts(new Date(instant)))
        if (p.type === "second") sec = Number(p.value);
    } catch { sec = new Date(instant).getUTCSeconds(); }
    const date = bzDate(c.year, c.month, c.day, this._textLocale(), sys, true, false);
    let time = bzTime(c.hour, c.minute, this._textLocale(), sys);
    if (sec !== 0) {
      const figure = bzDig(String(sec).padStart(2, "0"), sys);
      time = this._textLocale() === "bn"
        ? time + ":" + figure
        : time.replace(/ (am|pm)$/, ":" + figure + " $1");
    }
    return { date, time };
  }
  /* Disclosure item with the absolute instant as a time element whose
     datetime is the exact host instant. */
  _absItem(key, instant, raw) {
    const { date, time } = this._absParts(instant);
    const [text, lang] = this._t(key, { date, time });
    const at = text.indexOf(date);
    const tt = at >= 0 ? text.indexOf(time, at + date.length) : -1;
    const inner = tt >= 0
      ? esc(text.slice(0, at)) + `<time datetime="${esc(raw)}">`
        + esc(text.slice(at, tt + time.length)) + "</time>"
        + esc(text.slice(tt + time.length))
      : `<time datetime="${esc(raw)}">${esc(text)}</time>`;
    return { html: `<span class="bdi" lang="${lang}">${inner}</span>`, text, lang };
  }
  /* The gate matrix. Returns { ok, missing[], data } — missing names
     are attribute names, reported on bz-campaign-change. Absence of
     an explicit-state field is unknown, never the generous reading. */
  _gateEval() {
    const missing = [];
    const need = (cond, name) => { if (!cond) missing.push(name); return cond; };
    const kind = this._a("claim-kind");
    const d = { kind };
    if (!KINDS.includes(kind)) return { ok: false, missing: ["claim-kind"], data: d };
    d.percent = parseIntStrict(this.getAttribute("claim-percent") ?? "");
    d.amount = parseIntStrict(this.getAttribute("claim-amount-poisha") ?? "");
    d.cap = parseIntStrict(this.getAttribute("claim-cap-poisha") ?? "");
    d.capState = this._a("claim-cap-state");
    d.min = parseIntStrict(this.getAttribute("claim-min-spend-poisha") ?? "");
    d.minState = this._a("claim-min-state");
    d.eligibility = this._a("claim-eligibility");
    d.eligibilityLabel = this._a("claim-eligibility-label");
    d.scope = this._a("claim-scope");
    d.codeState = this._a("claim-code-state");
    d.code = this._a("claim-code");
    d.stacking = this._a("claim-stacking");
    d.funder = this._a("claim-funder");
    d.basis = this._a("claim-reference-basis");
    d.upTo = this.hasAttribute("claim-up-to");
    d.eligibleCount = parseIntStrict(this.getAttribute("claim-eligible-count") ?? "");
    d.atMaxCount = parseIntStrict(this.getAttribute("claim-at-max-count") ?? "");
    d.duration = this._a("claim-duration");
    d.startsRaw = this._a("starts-at"); d.endsRaw = this._a("ends-at");
    d.starts = d.startsRaw ? parseInstant(d.startsRaw) : null;
    d.ends = d.endsRaw ? parseInstant(d.endsRaw) : null;
    d.termsHref = this._a("terms-href"); d.termsLabel = this._a("terms-label");
    if (d.startsRaw && d.starts === null) missing.push("starts-at");
    if (d.starts !== null && d.ends !== null && d.starts >= d.ends)
      missing.push("starts-at");
    if (!BENEFIT.has(kind)) {
      if (d.duration === "time-boxed") need(d.ends !== null, "ends-at");
      else if (d.duration === "ongoing") need(!d.endsRaw, "ends-at");
      else if (d.duration !== null) missing.push("claim-duration");
      else if (d.endsRaw) need(d.ends !== null, "ends-at");
      if ((d.termsHref === null) !== (d.termsLabel === null)
        || (d.termsHref && !hrefOk(d.termsHref))) missing.push("terms-href");
      return { ok: missing.length === 0, missing, data: d };
    }
    const hasPct = d.percent !== null, hasAmt = d.amount !== null;
    if (kind === "percent-off") {
      need(hasPct && d.percent >= 1 && d.percent <= 99, "claim-percent");
      need(!hasAmt, "claim-amount-poisha");
    } else if (kind === "amount-off") {
      need(hasAmt && d.amount > 0, "claim-amount-poisha");
      need(!hasPct, "claim-percent");
    } else if (kind === "cashback" || kind === "voucher-collect") {
      need(hasPct !== hasAmt, "claim-percent");
      if (hasPct) need(d.percent >= 1 && d.percent <= 99, "claim-percent");
      if (hasAmt) need(d.amount > 0, "claim-amount-poisha");
    } else { // free-delivery states no number of its own
      need(!hasPct, "claim-percent"); need(!hasAmt, "claim-amount-poisha");
    }
    const capRequired = kind === "percent-off" || kind === "cashback"
      || (kind === "voucher-collect" && hasPct);
    if (capRequired) {
      need(["capped", "uncapped"].includes(d.capState), "claim-cap-state");
      if (d.capState === "capped") need(d.cap !== null && d.cap > 0, "claim-cap-poisha");
      if (d.capState === "uncapped") need(d.cap === null, "claim-cap-poisha");
    }
    need(["minimum", "none"].includes(d.minState), "claim-min-state");
    if (d.minState === "minimum") {
      need(d.min !== null && d.min >= 0, "claim-min-spend-poisha");
      if (kind === "free-delivery")
        need(d.min !== null && d.min > 0, "claim-min-spend-poisha");
    }
    if (d.minState === "none") need(d.min === null, "claim-min-spend-poisha");
    need(ELIG.includes(d.eligibility), "claim-eligibility");
    if (d.eligibility && d.eligibility !== "all-customers")
      need(!!d.eligibilityLabel, "claim-eligibility-label");
    need(SCOPES.includes(d.scope), "claim-scope");
    if (kind === "free-delivery") need(d.scope === "delivery", "claim-scope");
    need(["code-required", "auto-applied", "collect-required", "none"]
      .includes(d.codeState), "claim-code-state");
    if (kind === "voucher-collect")
      need(["collect-required", "code-required"].includes(d.codeState),
        "claim-code-state");
    if (d.codeState === "code-required") need(!!d.code, "claim-code");
    else need(!d.code, "claim-code");
    need(Object.hasOwn(STACKING_STATES, d.stacking), "claim-stacking");
    need(FUNDERS.includes(d.funder), "claim-funder");
    if (hasPct) need(d.basis === "lowest-30d", "claim-reference-basis");
    if (d.upTo) {
      need(hasPct, "claim-up-to");
      need(d.eligibleCount !== null && d.eligibleCount > 0, "claim-eligible-count");
      need(d.atMaxCount !== null && d.atMaxCount >= 0
        && d.atMaxCount <= (d.eligibleCount ?? -1), "claim-at-max-count");
      if (d.eligibleCount > 0 && d.atMaxCount !== null)
        need(d.atMaxCount * 10 >= d.eligibleCount, "claim-at-max-count");
    }
    const ongoingAllowed = kind === "free-delivery" || kind === "cashback";
    need(["time-boxed", "ongoing"].includes(d.duration), "claim-duration");
    if (d.duration === "ongoing") {
      need(ongoingAllowed, "claim-duration");
      need(!d.endsRaw, "ends-at");
    }
    if (d.duration === "time-boxed") need(d.ends !== null, "ends-at");
    need(!!d.termsLabel, "terms-label");
    need(!!d.termsHref && hrefOk(d.termsHref), "terms-href");
    if (this.hasAttribute("personalised")
      && !REASONS.includes(this._a("personalisation-reason")))
      missing.push("personalisation-reason");
    const labelBad = (v) => v && (BANNED_URGENCY.test(v) || NUMBER_CLAIM.test(v));
    if (labelBad(d.eligibilityLabel)) missing.push("claim-eligibility-label");
    if (labelBad(d.termsLabel)) missing.push("terms-label");
    if (labelBad(this._a("personalisation-label")))
      missing.push("personalisation-label");
    return { ok: missing.length === 0, missing: [...new Set(missing)], data: d };
  }
  _identity() {
    const id = this._a("campaign-id"), version = this._a("campaign-version");
    return id && version ? { id, version } : null;
  }
  _variant() {
    let v = this._a("variant");
    if (DESIGN_VARIANTS.includes(v)) return v;
    if (!VARIANTS.includes(v)) v = "inline";
    if (this.hasAttribute("sponsored") && (v === "hero" || v === "split"))
      v = "slim"; // sponsored never mimics the marketplace hero
    return v;
  }
  _design() {
    const v = this._a("variant");
    return DESIGN_VARIANTS.includes(v) ? v : null;
  }
  /* Design values render the default (inline) presentation. */
  _presentation() { return this._design() ? "inline" : this._variant(); }
  _dismissible(tier) {
    if (tier === "marketplace" || tier === "sponsored"
      || this.hasAttribute("sponsored")) return true;
    return this.hasAttribute("dismissible");
  }
  _announce(text) {
    this._live.textContent = "";
    requestAnimationFrame(() => { this._live.textContent = text; });
  }
  _emit(name, detail, cancelable = false) {
    return this.dispatchEvent(new CustomEvent(name,
      { bubbles: true, composed: true, cancelable, detail }));
  }
  _syncPause() {
    this._panel.classList.toggle("paused", document.hidden || !this._visible);
    if (!document.hidden && this._visible && this.isConnected) this._render(false);
  }
  _impression(entry) {
    clearTimeout(this._impressionTimer);
    if (!entry.isIntersecting || entry.intersectionRatio < 0.5) return;
    if (!["live", "scheduled"].includes(this._phase)) return;
    const idn = this._identity(); if (!idn) return;
    const key = idn.id + "@" + idn.version;
    if (IMPRESSIONS.has(key)) return;
    this._impressionTimer = setTimeout(() => {
      if (!this.isConnected || document.hidden
        || !["live", "scheduled"].includes(this._phase)) return;
      IMPRESSIONS.add(key);
      const idn2 = this._identity() || {};
      this._emit("bz-promo-impression", { campaignId: idn2.id ?? null,
        campaignVersion: idn2.version ?? null, tier: this._a("tier"),
        variant: this._variant(), surface: null });
    }, 1000);
  }
  _checkCountdown() {
    const slot = this._panel.querySelector('slot[name="countdown"]');
    const wrap = this._panel.querySelector(".cd");
    if (!slot || !wrap) return;
    const idn = this._identity();
    const assigned = slot.assignedElements();
    const ok = assigned.length > 0 && assigned.every((el) =>
      el.tagName === "BZ-FLASH-SALE-COUNTDOWN" && idn
      && el.getAttribute("campaign-id") === idn.id
      && el.getAttribute("campaign-version") === idn.version
      && el.getAttribute("ends-at") === this.getAttribute("ends-at"));
    wrap.hidden = !ok; // orphan or mismatched countdown never renders
  }
  _render(first) {
    if (!this._built) return;
    const idn = this._identity();
    const key = idn ? idn.id + "@" + idn.version : null;
    if (key !== this._seenKey) {
      this._seenKey = key; this._lockedSig = null; this._moved = false;
      this._dismissedLocal = false; this._soldLatch = false;
      this._endedLatch = false; this._status = null;
    }
    const prevPhase = this._phase, prevGate = this._gate;
    const tier = this._a("tier");
    const kind = this._a("claim-kind");
    const heading = cleanText(this._a("heading"), kind);
    const fallback = cleanText(this._a("fallback-heading"), kind);
    const gate = this._gateEval();
    const d = gate.data;
    /* Silent material change: once a benefit has rendered under this
       id+version, changed claim fields or deadline degrade it until
       a new version with a changed note arrives. */
    const sig = JSON.stringify(CLAIM_ATTRS.map((a) => this.getAttribute(a)));
    if (this._lockedSig !== null && sig !== this._lockedSig) this._moved = true;
    const sponsorName = this._a("sponsor-name");
    const sponsoredBad = this.hasAttribute("sponsored")
      && (!sponsorName || BANNED_URGENCY.test(sponsorName) || NUMBER_CLAIM.test(sponsorName));
    const now = this._now();
    if (this.hasAttribute("sold-out")) this._soldLatch = true;
    if (d.ends !== null && now >= d.ends) this._endedLatch = true;
    let phase, gateState;
    if (!idn || sponsoredBad || this.hasAttribute("dismissed")
      || this._dismissedLocal) {
      phase = this._dismissedLocal || this.hasAttribute("dismissed")
        ? "dismissed" : "empty";
      gateState = "empty";
    } else if (this.hasAttribute("error")) {
      phase = "error"; gateState = "empty";
    } else if (this.hasAttribute("loading")) {
      phase = "loading"; gateState = "empty";
    } else if (!heading && !fallback) {
      phase = "empty"; gateState = "empty";
    } else if (!TIERS.includes(tier) || !KINDS.includes(kind)) {
      phase = fallback && TIERS.includes(tier) ? "degraded" : "empty";
      gateState = phase === "degraded" ? "degraded" : "empty";
    } else if (this._soldLatch) {
      phase = this.hasAttribute("retain-ended") ? "sold-out" : "empty";
      gateState = "empty";
    } else if (this._endedLatch) {
      phase = this.hasAttribute("retain-ended") ? "expired" : "empty";
      gateState = "empty";
    } else if (this._moved || !gate.ok || !heading) {
      phase = fallback ? "degraded" : "empty";
      gateState = phase === "degraded" ? "degraded" : "empty";
    } else if (d.starts !== null && now < d.starts) {
      phase = "scheduled"; gateState = "passed";
    } else {
      phase = "live"; gateState = "passed";
    }
    if (gateState === "passed" && this._lockedSig === null)
      this._lockedSig = sig;
    this._phase = phase; this._gate = gateState;
    this._paint(phase, gate, heading, fallback, tier);
    this._schedule(d, now, phase);
    /* Events after the DOM patch; dismiss is the one exception. */
    const degradedNow = gateState === "degraded"
      && (prevGate !== "degraded" || first);
    if (idn && (degradedNow || (phase !== prevPhase && !first))) {
      const reason = this._moved && gateState === "degraded" ? "claim-moved"
        : gateState === "degraded" ? "claim-degraded"
        : phase === "live" && prevPhase === "scheduled" ? "started"
        : phase === "expired" || (phase === "empty" && prevPhase !== "empty"
            && this._endedLatch) ? "ended"
        : phase === "sold-out" || (phase === "empty" && this._soldLatch)
          ? "sold-out" : "phase";
      this._emit("bz-campaign-change", { campaignId: idn?.id ?? null,
        campaignVersion: idn?.version ?? null, tier,
        variant: this._variant(), value: phase,
        previousValue: first ? "empty" : prevPhase, reason,
        missingFields: gateState === "degraded"
          ? (this._moved ? ["claim-version"] : gate.missing) : null });
    }
    if (!first && phase === "live" && prevPhase === "scheduled" && heading)
      this._announce(this._t("announce.live", { campaign: heading })[0]);
    if (!first && (phase === "expired" || phase === "sold-out") && d.ends)
      this._announce(phase === "sold-out"
        ? this._t("state.soldOut")[0]
        : this._absItem("state.ended", d.ends, d.endsRaw).text);
  }
  _schedule(d, now, phase) {
    clearTimeout(this._timer);
    if (!["live", "scheduled", "degraded"].includes(phase)) return;
    const target = phase === "scheduled" ? d.starts : d.ends;
    if (target === null || target === undefined) return;
    const delay = Math.min(Math.max(10, target - now), 2147483647);
    this._timer = setTimeout(() => this._render(false), delay);
  }
  _sceneKey(phase, d) {
    const variant = this._presentation();
    if (variant === "coupon" || variant === "neutral") return null;
    if (!["live", "scheduled", "degraded"].includes(phase)) return null;
    let derived = SCENE_FOR[d.kind] || null;
    if ((d.kind === "free-delivery" || d.kind === "cashback")
      && d.codeState === "collect-required") derived = "promo-voucher-collect";
    if (phase === "degraded")
      derived = ["promo-new-arrival", "promo-seller-shop"].includes(derived)
        ? derived : null;
    const host = this._a("illustration");
    if (host === "none") return null;
    if (host) return host === derived ? host : null;
    return derived;
  }
  _claimLine(d) {
    const sys = bzSys(this, "M", bzLocale(this));
    const pct = d.percent !== null ? bzDig(d.percent, sys) : null;
    const cap = d.cap !== null ? this._money(d.cap) : null;
    let key, vars;
    if (d.kind === "percent-off" || (d.kind === "voucher-collect" && pct)) {
      key = d.upTo
        ? (d.capState === "capped" ? "claim.percentUpTo" : "claim.percentUpToUncapped")
        : (d.capState === "capped" ? "claim.percent" : "claim.percentUncapped");
      vars = { percent: pct, cap };
    } else if (d.kind === "amount-off"
      || (d.kind === "voucher-collect" && d.amount !== null)) {
      key = "claim.amount"; vars = { amount: this._money(d.amount) };
    } else if (d.kind === "free-delivery") {
      key = d.minState === "minimum" ? "claim.freeDelivery" : "claim.freeDeliveryNoMin";
      vars = { minimum: d.min !== null ? this._money(d.min) : "" };
    } else if (d.kind === "cashback") {
      key = pct ? (d.capState === "capped" ? "claim.cashbackPercent" : "claim.cashbackPercentUncapped") : "claim.cashback";
      vars = pct ? { percent: pct, cap } : { amount: this._money(d.amount) };
    } else return null;
    const [text, lang] = this._t(key, vars);
    const chip = pct && d.kind !== "cashback"
      ? `<span class="chip">${esc(bzDig(d.percent, sys))}%</span>` : "";
    return `<div class="claim" lang="${lang}">${chip}<span><b>${esc(text)}</b></span></div>`;
  }
  _disclosure(d, reduced) {
    const items = [];
    const item = (key, vars) => {
      const [text, lang] = this._t(key, vars);
      items.push(`<span class="bdi" lang="${lang}">${esc(text)}</span>`);
    };
    if (!reduced && BENEFIT.has(d.kind)) {
      const eligKey = "eligibility." + d.eligibility.replace(/-([a-z])/g,
        (_, c) => c.toUpperCase());
      item("disclosure.eligibility",
        { eligibility: d.eligibilityLabel || this._t(eligKey)[0] });
      if (d.minState === "minimum")
        item("disclosure.minimum", { minimum: this._money(d.min) });
      else item("disclosure.noMinimum");
      if (d.capState === "capped")
        item("disclosure.cap", { cap: this._money(d.cap) });
      else if (d.capState === "uncapped") item("disclosure.noCap");
      if (d.codeState === "code-required") {
        const [text, lang] = this._t("disclosure.code", { code: d.code });
        items.push(`<span class="bdi" lang="${lang}">${icon("check", 16)} ${esc(text)}</span>`);
      } else if (d.codeState === "auto-applied") {
        const [text, lang] = this._t("disclosure.autoApplied");
        items.push(`<span class="bdi" lang="${lang}">${icon("check", 16)} ${esc(text)}</span>`);
      } else if (d.codeState === "collect-required") item("disclosure.collectFirst");
      else item("disclosure.noCode");
      item(d.stacking === "stackable"
        ? "disclosure.stackable" : "disclosure.exclusive");
      const funderKey = "funder." + d.funder.replace(/-([a-z])/g,
        (_, c) => c.toUpperCase());
      item("disclosure.funder", { funder: this._t(funderKey)[0] });
      item("scope." + d.scope);
      if (d.upTo) {
        const sys = bzSys(this, "P", bzLocale(this));
        item("disclosure.upTo", { atMax: bzCount(d.atMaxCount, sys),
          eligible: bzCount(d.eligibleCount, sys) });
      }
    }
    if (d.starts !== null && (this._phase === "scheduled" || reduced))
      items.push(this._absItem("disclosure.starts", d.starts, d.startsRaw).html);
    if (d.ends !== null)
      items.push(this._absItem("disclosure.ends", d.ends, d.endsRaw).html);
    else if (!reduced && d.duration === "ongoing") item("disclosure.ongoing");
    if (d.termsHref && d.termsLabel && hrefOk(d.termsHref)) {
      const [name, lang] = this._t("terms.name", { label: d.termsLabel });
      items.push(this.hasAttribute("disabled")
        ? `<a class="terms" data-focus="terms" aria-disabled="true" tabindex="-1" lang="${lang}" aria-label="${esc(name)}">${esc(d.termsLabel)}</a>`
        : `<a class="terms" data-focus="terms" href="${esc(d.termsHref)}" lang="${lang}" aria-label="${esc(name)}">${esc(d.termsLabel)}</a>`);
    }
    if (!items.length) return "";
    return `<div class="disc">${items.join('<span class="sep" aria-hidden="true">·</span>')}</div>`;
  }
  _paint(phase, gate, heading, fallback, tier) {
    const d = gate.data, variant = this._presentation();
    const dv = this._design();
    const dvCls = (dv ? ` dv dv-${dv}` : "")
      + (this._panel.classList.contains("paused") ? " paused" : "");
    const struct = JSON.stringify([phase, ATTRS.map((a) => this.getAttribute(a)),
      bzLocale(this), this._status,
      this._strings ? JSON.stringify(this._strings) : ""]);
    if (this._struct === struct) return;
    this._struct = struct;
    const focusKey = this.shadowRoot.activeElement?.dataset?.focus;
    this._panel.removeAttribute("aria-busy");
    this._panel.dataset.variant = dv ?? "default";
    if (phase === "empty" || phase === "dismissed") {
      this._panel.className = dvCls.trim(); this._panel.innerHTML = ""; return;
    }
    if (phase === "loading") {
      const [status, lang] = this._t("loading");
      this._panel.className = "banner " + variant + dvCls;
      this._panel.setAttribute("aria-busy", "true");
      this._panel.innerHTML = `<div class="skel" aria-hidden="true">`
        + `<div class="sk sk-h"></div><div class="sk sk-c"></div>`
        + `<div class="sk sk-d"></div><div class="sk sk-a"></div></div>`;
      this._announce(status); this._panel.lang = lang; return;
    }
    if (phase === "error") {
      const [head, lang] = this._t("error.unavailable");
      const body = cleanText(this._a("error-label"), d.kind)
        || this._t("error.body")[0];
      this._panel.className = "banner error " + variant + dvCls;
      this._panel.lang = lang;
      this._panel.innerHTML = `<div class="copy"><p class="errhead">`
        + `${icon("error-cross", 18)}<span>${esc(head)}</span></p>`
        + `<p class="errbody">${esc(body)}</p></div>`;
      return;
    }
    const degraded = phase === "degraded";
    const shownHeading = degraded ? fallback : heading;
    const levelRaw = this._a("heading-level");
    const level = ["2", "3", "4", "5", "6", "none"].includes(levelRaw)
      ? levelRaw : (variant === "hero" || variant === "split" ? "2" : "3");
    const headTag = level === "none" ? "p" : "h" + level;
    const display = this._a("heading-size") === "display" ? " display" : "";
    const locale = bzLocale(this);
    /* Label row: sponsored, reason, changed note, state, dismiss:
       before the heading in DOM and reading order. */
    const labels = [];
    if (this.hasAttribute("sponsored")) {
      const [text, lang] = this._t("sponsored",
        { sponsor: this._a("sponsor-name") });
      labels.push(`<span class="sponsored" lang="${lang}">${esc(text)}</span>`);
    }
    if (this.hasAttribute("personalised") && !degraded
      && REASONS.includes(this._a("personalisation-reason"))) {
      const r = this._a("personalisation-reason");
      const key = "reason." + r.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      const [text, lang] = this._t(key,
        { label: this._a("personalisation-label") || "" });
      labels.push(`<span class="reason" lang="${lang}">${icon("info-circle", 20)}<span>${esc(text)}</span></span>`);
    }
    const changed = cleanText(this._a("changed-note"), d.kind);
    if (changed) {
      const [text, lang] = this._t("changed", { description: changed });
      labels.push(`<span class="changed" lang="${lang}">${esc(text)}</span>`);
    }
    if (phase === "scheduled") {
      const [text, lang] = this._t("state.scheduled");
      labels.push(`<span class="pill" lang="${lang}">${esc(text)}</span>`);
    }
    const ended = phase === "expired" || phase === "sold-out";
    const dismissible = this._dismissible(tier) && !ended
      || (ended && this._dismissible(tier));
    if (dismissible) {
      const [name, lang] = this._t("dismiss", { campaign: shownHeading });
      labels.push(`<button type="button" class="dismiss" data-focus="dismiss"`
        + ` data-act="dismiss" lang="${lang}" aria-label="${esc(name)}">`
        + `${icon("close", 20)}</button>`);
    }
    const labelRow = labels.length
      ? `<div class="labels">${labels.join("")}</div>` : "";
    let claimHtml = "", discHtml = "", actionsHtml = "", statusHtml = "";
    if (ended) {
      const line = phase === "sold-out"
        ? `<span lang="${this._t("state.soldOut")[1]}">${esc(this._t("state.soldOut")[0])}</span>`
        : d.ends ? this._absItem("state.ended", d.ends, d.endsRaw).html : "";
      discHtml = line ? `<div class="disc">${line}</div>` : "";
    } else if (degraded) {
      discHtml = this._disclosure(d, true);
    } else {
      claimHtml = BENEFIT.has(d.kind) ? (this._claimLine(d) || "") : "";
      if (d.kind === "voucher-collect") {
        const [text, lang] = this._t("claim.collect");
        claimHtml += `<div class="claim" lang="${lang}"><span>${esc(text)}</span></div>`;
      }
      discHtml = this._disclosure(d, false);
    }
    /* Coupon code block: voucher slot replaces it, never disclosure. */
    let codeHtml = "";
    if (!ended && !degraded && variant === "coupon") {
      codeHtml = `<slot name="voucher">`
        + (d.codeState === "code-required" && d.code
          ? `<div class="codewell">${icon("ticket", 20)}`
            + `<span class="code">${esc(d.code)}</span>`
            + `<button type="button" class="copybtn" data-focus="copy" data-act="copy"`
            + (this.hasAttribute("disabled")
              ? ` aria-disabled="true"` : "")
            + ` lang="${this._t("copy.action")[1]}">${icon("copy", 18)}`
            + `<span>${esc(this._t("copy.action")[0])}</span></button></div>`
          : "")
        + `</slot>`;
    }
    const ctaLabel = cleanText(this._a("cta-label"), d.kind);
    const ctaOk = !ended && ctaLabel
      && !(degraded && BENEFIT_WORD.test(ctaLabel));
    if (ctaOk) {
      const href = this._a("href");
      const navigational = href && hrefOk(href)
        && !/collect|apply|সংগ্রহ/i.test(ctaLabel);
      const inner = `<span>${esc(ctaLabel)}</span>`
        + (navigational ? icon("arrow-right", 18) : "");
      const dis = this.hasAttribute("disabled");
      actionsHtml = `<div class="actions">` + (href && hrefOk(href)
        ? `<a class="cta" data-focus="cta" data-act="cta" href="${esc(href)}"`
          + (dis ? ` aria-disabled="true" tabindex="-1"` : "")
          + ` lang="${locale}">${inner}</a>`
        : `<button type="button" class="cta" data-focus="cta" data-act="cta"`
          + (dis ? ` aria-disabled="true"` : "")
          + ` lang="${locale}">${inner}</button>`) + `</div>`;
    }
    const disabledLabel = cleanText(this._a("disabled-label"), d.kind);
    if (this.hasAttribute("disabled") && disabledLabel)
      statusHtml = `<div class="status" lang="${locale}">${esc(disabledLabel)}</div>`;
    if (this._status) {
      const [text, lang] = this._t(this._status);
      statusHtml += `<div class="status" lang="${lang}">`
        + (this._status === "copy.done" ? icon("check", 16) : "")
        + `<span>${esc(text)}</span></div>`;
    }
    const sceneKey = this._sceneKey(phase, d);
    let artHtml = "";
    if (sceneKey) {
      const form = variant === "hero" || variant === "split" ? "hero"
        : variant === "slim" ? "slim" : "inline";
      const calm = this.hasAttribute("art-calm");
      const [illText, illLang] = this._t("illustration");
      artHtml = `<div class="art${form === "hero" ? "" : " motif"}">`
        + scene(sceneKey, form, calm)
        + (this.hasAttribute("illustration-label")
          ? `<span class="illabel" lang="${illLang}">${esc(illText)}</span>` : "")
        + `</div>`;
    }
    const cdHtml = !ended && BENEFIT.has(d.kind)
      ? `<div class="cd" hidden><slot name="countdown"></slot></div>` : "";
    const neutralTile = variant === "neutral" && !ended
      ? `<span class="tile">${icon("info-circle", 20)}</span>` : "";
    const copyHtml = `${labelRow}`
      + `<${headTag} class="head${display}" id="bz-pb-head" lang="${locale}">${esc(shownHeading)}</${headTag}>`
      + claimHtml + discHtml + cdHtml + codeHtml + actionsHtml + statusHtml;
    this._panel.className = "banner " + variant + dvCls
      + (artHtml ? " has-art" : "")
      + (phase === "expired" ? " ended" : phase === "sold-out" ? " sold-out" : "");
    this._panel.lang = locale;
    this._panel.innerHTML = `<section class="copy" aria-labelledby="bz-pb-head">`
      + (neutralTile
        ? `<div class="neutralrow">${neutralTile}<div>${copyHtml}</div></div>`
        : copyHtml)
      + `</section>` + artHtml;
    this._checkCountdown();
    if (focusKey)
      this._panel.querySelector(`[data-focus="${focusKey}"]`)?.focus();
  }
  _onClick(e) {
    const el = e.target.closest("[data-act]");
    if (!el) return;
    const act = el.dataset.act;
    if (act === "dismiss") { this._dismiss(); return; }
    if (this.hasAttribute("disabled")) { e.preventDefault(); return; }
    if (act === "cta") {
      const idn3 = this._identity() || {};
      this._emit("bz-promo-activate", { campaignId: idn3.id ?? null,
        campaignVersion: idn3.version ?? null, tier: this._a("tier"),
        variant: this._variant(),
        href: this._a("href") && hrefOk(this._a("href")) ? this._a("href") : null });
    } else if (act === "copy") {
      const code = this._a("claim-code");
      const done = (ok) => {
        this._status = ok ? "copy.done" : "copy.failed";
        this._struct = ""; this._render(false);
        this._announce(this._t(this._status)[0]);
        const idn4 = this._identity() || {};
        this._emit("bz-promo-copy", { campaignId: idn4.id ?? null,
          campaignVersion: idn4.version ?? null, tier: this._a("tier"),
          variant: this._variant(), status: ok ? "copied" : "failed" });
      };
      if (code && navigator.clipboard?.writeText)
        navigator.clipboard.writeText(code).then(() => done(true),
          () => done(false));
      else done(false);
    }
  }
  _dismiss() {
    const idn5 = this._identity() || {};
    const proceed = this._emit("bz-promo-dismiss",
      { campaignId: idn5.id ?? null, campaignVersion: idn5.version ?? null,
        tier: this._a("tier"), variant: this._variant(), reason: "user" }, true);
    if (!proceed) return; // host veto: banner stays, nothing persists
    const reduced = this.getAttribute("motion") === "reduce"
      || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const finish = () => {
      this._dismissedLocal = true;
      this._render(false);
      this._announce(this._t("dismissed")[0]);
      const focusables = [...document.querySelectorAll(
        'a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])')]
        .filter((n) => !this.contains(n) && n.offsetParent !== null);
      const after = focusables.find((n) =>
        this.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING);
      (after || focusables[focusables.length - 1])?.focus();
    };
    if (reduced) { finish(); return; }
    this._panel.classList.add("leaving");
    setTimeout(finish, 190);
  }
}
for (const p of PROPS) {
  if (p === "claim" || p === "strings") continue;
  const attr = p.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
  Object.defineProperty(BzPromoBanner.prototype, p, {
    get() {
      if (BOOL.has(p)) return this.hasAttribute(attr);
      return this.getAttribute(attr);
    },
    set(v) {
      this._refl = true;
      if (BOOL.has(p)) this.toggleAttribute(attr, !!v);
      else if (v === null || v === undefined) this.removeAttribute(attr);
      else this.setAttribute(attr, String(v));
      this._refl = false;
      if (this._built && this.isConnected && !this._applyingPre)
        this._render(false);
    },
  });
}
if (!customElements.get("bz-promo-banner"))
  customElements.define("bz-promo-banner", BzPromoBanner);
