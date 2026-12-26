/**
 * bz-qa-item — one question and every host-supplied answer, host order.
 * Disclosure before persuasion: source strip (role, interest,
 * verification scope) precedes answer text; identity, experience and
 * correctness are separate claims and never merge into one badge.
 * No data defaults: absent answers is unavailable, [] is unanswered.
 * Controlled: votes/report/notify emit intents only; paint follows
 * host echo. User text is text, never HTML. Legacy answer/answerer/
 * helpful-count attributes are deleted, not aliased.
 * Bangla draft (BN_REVIEWED=false): bn renders labelled English
 * fallback (lang="en"). variant: loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay; absent/unknown=default.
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
const ICONS = Object.freeze({
  help: '<circle cx="12" cy="12" r="8.4"/><path d="M10 9a2.2 2.2 0 1 1 3.1 2c-.6.3-1.1.8-1.1 1.6v.6"/><circle cx="12" cy="16.8" r="1.3" fill="currentColor" stroke="none"/>',
  store: '<path d="M4.4 8.8L6.2 4.2h11.6l1.8 4.6a2.6 2.6 0 0 1-5.1 0 2.6 2.6 0 0 1-5 0 2.6 2.6 0 0 1-5.1 0Z"/><path d="M6.6 11.2v7a1.8 1.8 0 0 0 1.8 1.8h7.2a1.8 1.8 0 0 0 1.8-1.8v-7"/><path d="M9.8 20v-3.2a2.2 2.2 0 0 1 4.4 0V20"/>',
  "shield-check": '<path d="M12 3.6l6.8 2.4v6c0 4.6-2.9 7.6-6.8 9.2C8.1 19.6 5.2 16.6 5.2 12V6Z"/><path d="M9 12.2l2.2 2.2 4-4.4"/>',
  user: '<circle cx="12" cy="7.8" r="3.2"/><path d="M4.8 20.2c.8-3.6 3.6-5.4 7.2-5.4s6.4 1.8 7.2 5.4"/>',
  check: '<path d="M4 12.8l5.2 5.2L20 6.8"/>',
  "thumb-up": '<path d="M7.4 20.2H4.6a1.4 1.4 0 0 1-1.4-1.4v-6.2a1.4 1.4 0 0 1 1.4-1.4h2.8Z"/><path d="M7.4 12.4l4-7.2c1.8.4 2.6 1.6 2.2 3.4l-.6 2.6h5.2a2 2 0 0 1 2 2.4l-1.2 5a2.4 2.4 0 0 1-2.4 1.8H7.4"/>',
  "thumb-down": '<path d="M7.4 3.8H4.6a1.4 1.4 0 0 0-1.4 1.4v6.2a1.4 1.4 0 0 0 1.4 1.4h2.8Z"/><path d="M7.4 11.6l4 7.2c1.8-.4 2.6-1.6 2.2-3.4l-.6-2.6h5.2a2 2 0 0 0 2-2.4l-1.2-5A2.4 2.4 0 0 0 16.6 3.8H7.4"/>',
  flag: '<path d="M5.6 21V3.8"/><path d="M5.6 4.6h11.8l-2.8 3.6 2.8 3.6H5.6"/>',
  clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.4V12l3.4 2"/>',
  edit: '<path d="M5 19l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L9 18l-4 1Z"/><path d="M14.5 6.5l3 3"/>',
  "eye-off": '<path d="M7.8 6.3c4.8-.4 9.2 1.8 12.7 5.7-.8 1.9-1.6 3.4-2.3 4.7"/><path d="M16.3 17.8c-1.4.5-2.8.7-4.3.7S6 16.5 3.5 12c.6-1.9 1.4-3.4 2.4-4.6"/><path d="M4.5 4.5l15 15"/>',
  "warning-triangle": '<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
  "info-circle": '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
  "chevron-down": '<path d="M6 9.5l6 6 6-6"/>',
  external: '<path d="M10 5H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/><path d="M13.5 4.5h6v6M19.5 4.5L11 13"/>',
  "error-cross": '<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
});
const icon = (k, s = 16) => `<svg class="ic${k === "flag" ? " flip" : ""}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[k]}</svg>`;
/* bz-strings:begin */
const STRINGS = {
en: {
question:"Question",askedBy:"Asked by {name}",askedByYou:"Asked by you",
roleSeller:"Seller",roleBrand:"Brand",roleMarketplace:"Marketplace staff",
roleBuyer:"Buyer",roleCommunity:"Community member",roleAsker:"Asker",
interestSeller:"Sells this item",interestBrand:"Makes this item",
interestMarketplace:"Does not sell this item",interestAsker:"Asked this question",
interestCommunityNone:"No verified purchase shown",
scopeSeller:"Seller account checked by {marketplace}",
scopeSellerPlain:"Seller account check recorded",
scopeBrand:"Brand account checked by {marketplace}",
scopeBrandPlain:"Brand account check recorded",scopeStaff:"Staff account",
scopeNone:"Role not verified",sourceNotStated:"Source not stated",
sourceUnknown:"Source not stated for this answer. Treat it as unverified.",
verifiedDelivery:"Verified delivery",orderedLine:"Ordered, delivery not confirmed",
noVerifiedPurchase:"No verified purchase",incentivised:"Incentivised answer",
chosen:"Chosen by the asker",reconfirmed:"Reconfirmed by {name} on {date}",
reconfirmedPlain:"Reconfirmed on {date}",edited:"Edited {date}",
editedNote:"Edited {date}: {note}",answeredOn:"Answered {date}",
appliesTo:"Applies to: {label}",appliesAll:"Applies to all variants",
variantNote:"Variant note: this answer was for {label}. You are viewing a different variant.",
questionVariant:"Asked about: {label}",
helpful:"Helpful",notHelpful:"Not helpful",voteCount:"{label} ({count})",
voteAriaHelpful:"Mark this answer helpful.",
voteAriaHelpfulCount:"Mark this answer helpful. {count} people found it helpful.",
voteAriaHelpfulPressed:"You marked this answer helpful.",
voteAriaHelpfulPressedCount:"You marked this answer helpful. {count} people found it helpful, including you.",
voteAriaNotHelpful:"Mark this answer not helpful.",
voteAriaNotHelpfulCount:"Mark this answer not helpful. {count} people found it not helpful.",
voteAriaNotHelpfulPressed:"You marked this answer not helpful.",
voteAriaNotHelpfulPressedCount:"You marked this answer not helpful. {count} people found it not helpful, including you.",
saving:"Saving...",voteClosedSuperseded:"Voting closed on superseded answers",
ownVote:"You cannot vote on your own answer",signInVote:"Sign in to vote",
report:"Report",reported:"Reported",reportQuestion:"Report this question",
reportAnswer:"Report this answer by {name}",reportAnswerPlain:"Report this answer",
answerBy:"Answer by {name}, {role}",answerPlain:"Answer, {role}",
unanswered:"No answer yet. Asked {date}.",
expectedSeller:"The seller has been notified",
expectedBrand:"The brand has been notified",
expectedMarketplace:"Marketplace staff have been notified",
expectedCommunity:"Open for community answers",
sla:"The seller answered {percent}% of questions within {window} days (last {sample} questions).",
answerAction:"Answer this question",askAction:"Ask a question",
notify:"Notify me when answered",notifyOn:"You will be notified",
appeal:"Appeal this removal",
duplicate:"This question was already asked. See the original question and its answers.",
duplicateLink:"See the original question",duplicateAnswer:"This answer was merged with another answer.",
superseded:"Superseded by a newer answer on {date}. Kept for the record.",
supersededPlain:"Superseded by a newer answer. Kept for the record.",
showSuperseded:"Show superseded answer",hideSuperseded:"Hide superseded answer",
underReview:"Under review.",pendingAuthor:"Only you can see this until it is approved.",
pendingPublic:"This content is under review.",
heldAuthor:"Only you can see this while it is reviewed.",
removed:"Removed by {by} on {date}. Reason: {reason}.",
removedPlain:"Removed. Reason: {reason}.",
removedByMarketplace:"the marketplace",removedByAuthor:"the author",
removedBySeller:"the seller",removedByBrand:"the brand",
reasonSpam:"spam",reasonAbuse:"abuse",reasonPersonalData:"personal data",
reasonOffTopic:"off-topic",reasonLegal:"legal",reasonOther:"other",
reasonNotStated:"not stated",
unavailableQuestion:"This question could not be loaded.",
unavailableAnswer:"This answer could not be loaded.",
unavailableBody:"The information received was incomplete. Reload the page or check back later.",
dateAria:"{date}",justNow:"just now",
minuteOne:"{count} minute ago",minuteOther:"{count} minutes ago",
hourOne:"{count} hour ago",hourOther:"{count} hours ago",
dayOne:"{count} day ago",dayOther:"{count} days ago",
},
bn: {
question:"প্রশ্ন",askedBy:"জিজ্ঞাসা করেছেন {name}",askedByYou:"আপনি জিজ্ঞাসা করেছেন",
roleSeller:"বিক্রেতা",roleBrand:"ব্র্যান্ড",roleMarketplace:"মার্কেটপ্লেস কর্মী",
roleBuyer:"ক্রেতা",roleCommunity:"কমিউনিটি সদস্য",roleAsker:"প্রশ্নকর্তা",
interestSeller:"এই পণ্যটি বিক্রি করেন",interestBrand:"এই পণ্যটি তৈরি করেন",
interestMarketplace:"এই পণ্যটি বিক্রি করেন না",interestAsker:"এই প্রশ্নটি করেছেন",
interestCommunityNone:"যাচাইকৃত ক্রয় দেখানো হয়নি",
scopeSeller:"{marketplace} দ্বারা বিক্রেতা অ্যাকাউন্ট যাচাইকৃত",
scopeSellerPlain:"বিক্রেতা অ্যাকাউন্ট যাচাইকৃত",
scopeBrand:"{marketplace} দ্বারা ব্র্যান্ড অ্যাকাউন্ট যাচাইকৃত",
scopeBrandPlain:"ব্র্যান্ড অ্যাকাউন্ট যাচাইকৃত",scopeStaff:"কর্মী অ্যাকাউন্ট",
scopeNone:"ভূমিকা যাচাইকৃত নয়",sourceNotStated:"উৎস উল্লেখ নেই",
sourceUnknown:"এই উত্তরের উৎস উল্লেখ নেই। এটিকে অযাচাইকৃত হিসেবে ধরুন।",
verifiedDelivery:"যাচাইকৃত ডেলিভারি",orderedLine:"অর্ডার করা হয়েছে, ডেলিভারি নিশ্চিত নয়",
noVerifiedPurchase:"যাচাইকৃত ক্রয় নেই",incentivised:"প্রণোদিত উত্তর",
chosen:"প্রশ্নকর্তার পছন্দ",reconfirmed:"{name} {date} তারিখে আবার নিশ্চিত করেছেন",
reconfirmedPlain:"{date} তারিখে আবার নিশ্চিত করা হয়েছে",edited:"সম্পাদিত {date}",
editedNote:"সম্পাদিত {date}: {note}",answeredOn:"উত্তর দেওয়া হয়েছে {date}",
appliesTo:"প্রযোজ্য: {label}",appliesAll:"সব ভ্যারিয়েন্টে প্রযোজ্য",
variantNote:"ভ্যারিয়েন্ট নোট: এই উত্তরটি {label}-এর জন্য ছিল। আপনি অন্য ভ্যারিয়েন্ট দেখছেন।",
questionVariant:"জিজ্ঞাসা করা হয়েছে: {label}",
helpful:"সহায়ক",notHelpful:"সহায়ক নয়",voteCount:"{label} ({count})",
voteAriaHelpful:"এই উত্তরটিকে সহায়ক হিসেবে চিহ্নিত করুন।",
voteAriaHelpfulCount:"এই উত্তরটিকে সহায়ক হিসেবে চিহ্নিত করুন। {count} জন এটিকে সহায়ক পেয়েছেন।",
voteAriaHelpfulPressed:"আপনি এই উত্তরটিকে সহায়ক হিসেবে চিহ্নিত করেছেন।",
voteAriaHelpfulPressedCount:"আপনি এই উত্তরটিকে সহায়ক হিসেবে চিহ্নিত করেছেন। আপনি সহ {count} জন এটিকে সহায়ক পেয়েছেন।",
voteAriaNotHelpful:"এই উত্তরটিকে সহায়ক নয় হিসেবে চিহ্নিত করুন।",
voteAriaNotHelpfulCount:"এই উত্তরটিকে সহায়ক নয় হিসেবে চিহ্নিত করুন। {count} জন এটিকে সহায়ক পাননি।",
voteAriaNotHelpfulPressed:"আপনি এই উত্তরটিকে সহায়ক নয় হিসেবে চিহ্নিত করেছেন।",
voteAriaNotHelpfulPressedCount:"আপনি এই উত্তরটিকে সহায়ক নয় হিসেবে চিহ্নিত করেছেন। আপনি সহ {count} জন এটিকে সহায়ক পাননি।",
saving:"সংরক্ষণ হচ্ছে...",voteClosedSuperseded:"প্রতিস্থাপিত উত্তরে ভোট বন্ধ",
ownVote:"নিজের উত্তরে ভোট দিতে পারবেন না",signInVote:"ভোট দিতে সাইন ইন করুন",
report:"রিপোর্ট",reported:"রিপোর্ট করা হয়েছে",reportQuestion:"এই প্রশ্নটি রিপোর্ট করুন",
reportAnswer:"{name}-এর এই উত্তরটি রিপোর্ট করুন",reportAnswerPlain:"এই উত্তরটি রিপোর্ট করুন",
answerBy:"{name}-এর উত্তর, {role}",answerPlain:"উত্তর, {role}",
unanswered:"এখনো উত্তর নেই। জিজ্ঞাসা করা হয়েছে {date}।",
expectedSeller:"বিক্রেতাকে জানানো হয়েছে",expectedBrand:"ব্র্যান্ডকে জানানো হয়েছে",
expectedMarketplace:"মার্কেটপ্লেস কর্মীদের জানানো হয়েছে",
expectedCommunity:"কমিউনিটির উত্তরের জন্য উন্মুক্ত",
sla:"বিক্রেতা {window} দিনের মধ্যে {percent}% প্রশ্নের উত্তর দিয়েছেন (শেষ {sample}টি প্রশ্ন)।",
answerAction:"এই প্রশ্নের উত্তর দিন",askAction:"প্রশ্ন করুন",
notify:"উত্তর এলে আমাকে জানান",notifyOn:"আপনাকে জানানো হবে",
appeal:"এই অপসারণের বিরুদ্ধে আপিল করুন",
duplicate:"এই প্রশ্নটি আগেই করা হয়েছে। মূল প্রশ্ন ও তার উত্তর দেখুন।",
duplicateLink:"মূল প্রশ্নটি দেখুন",duplicateAnswer:"এই উত্তরটি অন্য উত্তরের সঙ্গে মিশিয়ে দেওয়া হয়েছে।",
superseded:"{date} তারিখে নতুন উত্তর দ্বারা প্রতিস্থাপিত। রেকর্ডের জন্য রাখা হয়েছে।",
supersededPlain:"নতুন উত্তর দ্বারা প্রতিস্থাপিত। রেকর্ডের জন্য রাখা হয়েছে।",
showSuperseded:"প্রতিস্থাপিত উত্তর দেখান",hideSuperseded:"প্রতিস্থাপিত উত্তর লুকান",
underReview:"পর্যালোচনাধীন।",pendingAuthor:"অনুমোদনের আগে শুধু আপনিই এটি দেখতে পারবেন।",
pendingPublic:"এই বিষয়বস্তু পর্যালোচনাধীন।",
heldAuthor:"পর্যালোচনার সময় শুধু আপনিই এটি দেখতে পারবেন।",
removed:"{by} {date} তারিখে সরিয়েছেন। কারণ: {reason}।",
removedPlain:"সরানো হয়েছে। কারণ: {reason}।",
removedByMarketplace:"মার্কেটপ্লেস",removedByAuthor:"লেখক",
removedBySeller:"বিক্রেতা",removedByBrand:"ব্র্যান্ড",
reasonSpam:"স্প্যাম",reasonAbuse:"অপব্যবহার",reasonPersonalData:"ব্যক্তিগত তথ্য",
reasonOffTopic:"বিষয়বহির্ভূত",reasonLegal:"আইনি",reasonOther:"অন্যান্য",
reasonNotStated:"উল্লেখ নেই",
unavailableQuestion:"এই প্রশ্নটি লোড করা যায়নি।",
unavailableAnswer:"এই উত্তরটি লোড করা যায়নি।",
unavailableBody:"প্রাপ্ত তথ্য অসম্পূর্ণ ছিল। পৃষ্ঠাটি আবার লোড করুন বা পরে দেখুন।",
dateAria:"{date}",justNow:"এইমাত্র",
minuteOne:"{count} মিনিট আগে",minuteOther:"{count} মিনিট আগে",
hourOne:"{count} ঘণ্টা আগে",hourOther:"{count} ঘণ্টা আগে",
dayOne:"{count} দিন আগে",dayOther:"{count} দিন আগে",
}};
/* bz-strings:end */
const kebab = (s) => s.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
const LABEL_ATTRS = {};
for (const k of Object.keys(STRINGS.en)) LABEL_ATTRS[k] = kebab(k) + "-label";
const esc = (s) => String(s ?? "").replace(/[&<>\"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const text = (s) => esc(s).replace(/\r\n|\r|\n/g, "<br>");
const hrefOk = (h) => {
  if (typeof h !== "string" || !h.trim() || /[\s\\]/.test(h.trim())
      || h.trim().startsWith("//")) return false;
  const v = h.trim();
  if (/^https?:\/\//i.test(v)) {
    try { const u = new URL(v); return !u.username && !u.password; }
    catch { return false; }
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(v)) return false;
  return /^(\/|\.\/|\.\.\/|[A-Za-z0-9._~%/-])/.test(v);
};
const graphemes = (s) => {
  try { return [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s)].map((x) => x.segment); }
  catch { return [...s]; }
};
/* Alias block (R-02 applied form): private aliases with light-dark()
   fallbacks carrying canonical seat-85 values. Raw hex lives only
   here. Known limit: explicit theme does not override host-set
   --bz-* tokens on ancestors. */
const CSS = `:host{color-scheme:light;display:block;container-type:inline-size;container-name:bz-card;
--_surface:var(--bz-surface,light-dark(#FFFDF7,#1E1C1A));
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
--_warning-tint:var(--bz-warning-tint,light-dark(#F6E7C8,#3B2E19));
--_danger-text:var(--bz-danger-text,light-dark(#9C1F18,#FF8E80));
--_danger-tint:var(--bz-danger-tint,light-dark(#F9E3DE,#4E251E));
--_success-text:var(--bz-success-text,light-dark(#2F611F,#8BFD40));
--_success-tint:var(--bz-success-tint,light-dark(#E2EFD8,#29331D));
--_focus-inner:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));
--_focus-ring:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;
--_sp1:var(--bz-space-1,0.125rem);--_sp2:var(--bz-space-2,0.25rem);--_sp3:var(--bz-space-3,0.375rem);--_sp4:var(--bz-space-4,0.5rem);
--_sp5:var(--bz-space-5,0.75rem);--_sp6:var(--bz-space-6,1rem);--_sp7:var(--bz-space-7,1.25rem);
--_r-sm:var(--bz-radius-sm,8px);--_r-md:var(--bz-radius-md,12px);
--_r-lg:var(--bz-radius-lg,16px);--_r-pill:var(--bz-radius-pill,999px);
--_r-round:var(--bz-radius-round,50%);--_ctl:var(--bz-control-h-min,max(44px,2.75rem));
--_d1:var(--bz-duration-1,120ms);--_d2:var(--bz-duration-2,180ms);
--_ease:var(--bz-ease-standard,cubic-bezier(.4,0,.2,1));
font-family:var(--_font);color:var(--_text);letter-spacing:0}
:host([theme="dark"]){color-scheme:dark}:host([theme="light"]){color-scheme:light}
@media(prefers-color-scheme:dark){:host(:not([theme="light"])){color-scheme:dark}}
@media(prefers-reduced-motion:reduce){:host{--_d1:0ms;--_d2:0ms}.discbtn .ic,.pill,.ghost,.act{transition:none}}
:host([motion="reduce"]){--_d1:0ms;--_d2:0ms}
*{box-sizing:border-box}[hidden]{display:none!important}
article{background:transparent;padding-block:var(--_sp6);border-block-end:1px solid var(--_border)}
article.card{background:var(--_surface);border:1px solid var(--_border);border-radius:var(--_r-lg);padding:var(--_sp6)}
article.last{border-block-end:0}
.qhead{display:flex;gap:var(--_sp4);align-items:flex-start}
.disc{flex:none;width:28px;height:28px;border-radius:var(--_r-round);background:var(--_primary-soft);color:var(--_primary-text);display:grid;place-items:center}
.qmain{flex:1;min-width:0}
.eyebrow{font-size:0.75rem;font-weight:600;color:var(--_text-muted);margin:0}
h2,h3,h4{margin:0;font-size:1rem;line-height:1.45;font-weight:600;overflow-wrap:anywhere}
h2 .eyebrow,h3 .eyebrow,h4 .eyebrow{display:block}
.byline,.meta{font-size:0.8125rem;line-height:1.55;color:var(--_text-muted);margin:var(--_sp2) 0 0;overflow-wrap:anywhere}
.meta{color:var(--_text)}.reconf{color:var(--_success-text)}
button,a.act{font:inherit;cursor:pointer}
:focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.ic{flex:none;display:block}.ic.flip:dir(rtl){transform:scaleX(-1)}
.ghost,.act{display:inline-flex;align-items:center;gap:var(--_sp4);min-height:var(--_ctl);min-width:44px;padding:0 var(--_sp5);border:0;border-radius:var(--_r-sm);background:none;color:var(--_text-muted);font-size:0.875rem;font-weight:500;text-decoration:none;transition:color var(--_d1) var(--_ease)}
.act{color:var(--_primary-text);font-weight:600;border:1px solid var(--_border-strong);border-radius:var(--_r-pill);background:var(--_surface)}
.act.primary{background:var(--_primary-soft);border-color:var(--_primary)}
@media(hover:hover) and (pointer:fine){.ghost:hover{color:var(--_text)}.pill:hover{border-color:var(--_primary)}}
[aria-disabled="true"]{cursor:not-allowed}
.well{background:var(--_inset);border:1px solid var(--_border);border-radius:var(--_r-md);padding:var(--_sp5) var(--_sp6);margin-block-start:var(--_sp5)}
.ahead{display:flex;gap:var(--_sp4);align-items:flex-start;flex-wrap:wrap}
.avatar{flex:none;width:32px;height:32px;border-radius:var(--_r-round);background:var(--_muted);color:var(--_text);display:grid;place-items:center;font-size:0.8125rem;font-weight:600;overflow:hidden;position:relative}
.avatar img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.who{flex:1;min-width:160px}.name{font-size:0.9375rem;font-weight:600;overflow-wrap:anywhere}
.strip{display:flex;gap:var(--_sp4);align-items:center;flex-wrap:wrap;min-height:28px;padding:var(--_sp2) calc(var(--_sp4) + var(--_sp1));border-radius:var(--_r-sm);background:var(--_muted);color:var(--_text);font-size:0.8125rem;margin-block-start:var(--_sp3)}
.strip.commercial{background:var(--_primary-soft)}
.strip .role{font-weight:600}.strip.commercial .role{color:var(--_primary-text)}
.chips{display:flex;gap:var(--_sp4);flex-wrap:wrap;align-items:center}
.chip{display:inline-flex;gap:var(--_sp3);align-items:center;min-height:24px;padding:var(--_sp1) calc(var(--_sp4) + var(--_sp1));border-radius:var(--_r-pill);background:var(--_primary-soft);color:var(--_primary-text);font-size:0.8125rem;font-weight:600}
.chip.neutral{background:var(--_muted);color:var(--_text)}
.chosen{display:inline-flex;gap:var(--_sp3);align-items:center;font-size:0.8125rem;font-weight:600}
.chosen .cdot{width:20px;height:20px;border-radius:var(--_r-round);background:var(--_primary);color:var(--_on-primary);display:grid;place-items:center}
.body{font-size:0.9375rem;line-height:1.55;margin:var(--_sp5) 0 0;overflow-wrap:anywhere}
:lang(bn) .body{line-height:1.65}:lang(bn) h2,:lang(bn) h3,:lang(bn) h4{line-height:1.6}
.notice{display:flex;gap:var(--_sp4);align-items:flex-start;border-radius:var(--_r-sm);padding:calc(var(--_sp4) + var(--_sp1)) var(--_sp5);font-size:0.875rem;font-weight:500;line-height:1.5;margin-block-start:var(--_sp5);background:var(--_primary-soft);color:var(--_text);overflow-wrap:anywhere}
.notice.warn{background:var(--_warning-tint)}.notice.warn .ic{color:var(--_warning-text)}
.notice.danger{background:var(--_danger-tint)}.notice.danger .ic{color:var(--_danger-text)}
.notice.success{background:var(--_success-tint);color:var(--_success-text)}
.actions{display:flex;flex-wrap:wrap;gap:var(--_sp4);align-items:center;margin-block-start:var(--_sp5)}
.actions .spacer{flex:1}
.pill{display:inline-flex;align-items:center;gap:var(--_sp4);min-height:var(--_ctl);padding:0 calc(var(--_sp5) + var(--_sp1));border:1.5px solid var(--_border-strong);border-radius:var(--_r-pill);background:var(--_surface);color:var(--_text);font-size:0.875rem;font-weight:600;font-variant-numeric:tabular-nums;transition:border-color var(--_d1) var(--_ease)}
.pill[aria-pressed="true"]{background:var(--_primary-soft);border-color:var(--_primary);box-shadow:inset 0 0 0 1.5px var(--_primary);font-weight:700}
.pill[aria-disabled="true"]{background:var(--_muted);color:var(--_text-muted)}
.reason,.err{font-size:0.8125rem;line-height:1.55;color:var(--_text-muted);margin:var(--_sp4) 0 0}
.err{color:var(--_danger-text)}
.discbtn{display:flex;align-items:center;gap:var(--_sp4);width:100%;min-height:var(--_ctl);border:0;background:none;color:var(--_primary-text);font-size:0.875rem;font-weight:600;text-align:start;padding:0 var(--_sp4);margin-block-start:var(--_sp4)}
.discbtn .ic{transition:transform var(--_d2) var(--_ease)}
.discbtn[aria-expanded="true"] .ic{transform:rotate(180deg)}
.unans p{margin:0;font-size:0.9375rem;line-height:1.55}
.unans .line{display:flex;gap:var(--_sp4);align-items:flex-start}
slot{display:block}slot[name="order-note"]{margin-block-start:var(--_sp5);font-size:0.8125rem;color:var(--_text-muted)}
@container bz-card (max-width:359px){article.card{padding:var(--_sp5)}.well{padding:var(--_sp5)}.avatar{width:28px;height:28px}}
@container bz-card (min-width:560px){article.card{padding:var(--_sp7)}.well{padding:var(--_sp6)}h2,h3,h4{font-size:1.0625rem}}
@media(forced-colors:active){
article,article.card,.well,.strip,.chip,.notice,.disc,.avatar{background:Canvas;color:CanvasText;border:1px solid CanvasText}
.pill,.act,.ghost{background:ButtonFace;color:ButtonText;border:1px solid ButtonText}
.pill[aria-pressed="true"]{outline:2px solid Highlight;outline-offset:2px;font-weight:700}
.pill[aria-disabled="true"]{color:GrayText}.reason{color:CanvasText}
a{color:LinkText;text-decoration:underline}
:focus-visible{outline:3px solid Highlight;box-shadow:none}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
/* Design variants: article[data-variant] marker; default above
   unchanged. Chrome only; slotted content keeps own design. */
article.dv{--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-sand:#FFD9B8;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-mint:#E8F7EE;--_v-rose:#FDE8EC;--_v-mint-soft:#BFE0D6;--_v-amber-dark:#E08A00;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;--_v-amber-soft:#FFE3B3;--_v-teal-soft:#C7F0EA;--_v-peach-soft:#FFD9C7;--_v-gold-pale:#FFF3CF;--_v-gold2:#FFE0A1;--_v-marigold-soft:#F7C65C;--_v-sand2:#FFE7CF;--_accent:var(--bz-accent,#F0A202);position:relative;padding:var(--_sp6);margin-block-end:var(--_sp5);border:1px solid var(--_v-ink);border-radius:20px;background:var(--_v-paper);color:var(--_v-ink);box-shadow:0 20px 44px color-mix(in srgb,var(--_v-ink) 24%,transparent)}
article.dv.last{margin-block-end:0}
article.dv::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:12px;border-radius:20px 20px 0 0;background:transparent}
article.dv h2,article.dv h3,article.dv h4{font-size:1.1875rem;font-weight:800;letter-spacing:-.02em;line-height:1.35}
article.dv .eyebrow{text-transform:uppercase;letter-spacing:.12em;font-size:.6875rem;font-weight:800;margin-block-end:var(--_sp2)}
article.dv .disc{width:38px;height:38px}
article.dv .byline,article.dv .reason{color:color-mix(in srgb,var(--_v-ink) 66%,var(--_v-paper))}
article.dv .meta{color:inherit}
article.dv .reconf{color:var(--_v-green-dark)}
article.dv .err{color:var(--_v-red)}
article.dv .well{border-radius:16px;padding:var(--_sp5);background:var(--_v-grey);border:1px solid color-mix(in srgb,var(--_v-ink) 12%,transparent)}
article.dv .avatar{width:38px;height:38px;font-weight:800}
article.dv .name{font-weight:800}
article.dv .strip{border-radius:10px;background:color-mix(in srgb,var(--_v-ink) 6%,var(--_v-paper));color:inherit}
article.dv .body{font-size:.9375rem;line-height:1.6}
article.dv .notice{border-radius:12px;background:var(--_v-mint);color:var(--_v-ink)}
article.dv .notice.warn{background:var(--_v-amber-soft)}
article.dv .notice.warn .ic{color:var(--_v-amber-dark)}
article.dv .notice.danger{background:var(--_v-rose)}
article.dv .notice.danger .ic{color:var(--_v-red)}
article.dv .notice.success{background:var(--_v-mint);color:var(--_v-green-dark)}
article.dv .notice a,article.dv .reason a{color:inherit;font-weight:700;text-underline-offset:3px}
article.dv .pill,article.dv .act,article.dv .ghost,article.dv .discbtn{transition:transform var(--_d1) var(--_ease);font-weight:700}
article.dv .pill[aria-disabled="true"]{opacity:.55}
article.dv .ghost{color:color-mix(in srgb,var(--_v-ink) 66%,var(--_v-paper))}
article.dv .discbtn{color:inherit;font-weight:800}
article.dv .pill:hover:not([aria-disabled="true"]),article.dv .act:hover{border-color:currentColor}
article.dv .ghost:hover,article.dv .discbtn:hover{text-decoration:underline}
article.dv .pill:active:not([aria-disabled="true"]),article.dv .act:active,article.dv .ghost:active,article.dv .discbtn:active{transform:translateY(1px)}
article.dv :focus-visible{outline:3px solid var(--_v-ink);outline-offset:2px}
article.dv-loud-bazaar{background:var(--_v-cream);border:2px solid var(--_v-green-dark);border-radius:38px 38px 20px 20px;padding-block-start:calc(var(--_sp6) + var(--_sp4));box-shadow:0 18px 38px color-mix(in srgb,var(--_v-marigold) 42%,transparent)}
article.dv-loud-bazaar::before{border-radius:36px 36px 0 0;background:repeating-linear-gradient(90deg,var(--_v-marigold) 0 30px,var(--_v-pink) 30px 60px,var(--_v-green-dark) 60px 90px,var(--_v-red) 90px 120px)}
article.dv-loud-bazaar .disc{width:40px;height:44px;border-radius:999px 999px 12px 12px;background:linear-gradient(180deg,var(--_v-mint-soft),var(--_v-teal-soft));border:2px solid var(--_v-green-dark);color:var(--_v-green-dark)}
article.dv-loud-bazaar .eyebrow{color:var(--_v-red)}
article.dv-loud-bazaar h2,article.dv-loud-bazaar h3,article.dv-loud-bazaar h4{color:var(--_v-green-dark)}
article.dv-loud-bazaar .well{background:var(--_v-paper);border:2px dashed var(--_v-marigold);border-radius:28px 28px 16px 16px;box-shadow:0 12px 26px color-mix(in srgb,var(--_v-marigold) 30%,transparent)}
article.dv-loud-bazaar .avatar{border-radius:999px 999px 10px 10px;background:var(--_v-marigold);border:2px solid var(--_v-red);color:var(--_v-ink)}
article.dv-loud-bazaar .strip{background:var(--_v-gold-soft)}
article.dv-loud-bazaar .strip.commercial{background:var(--_v-teal-soft);color:var(--_v-green-dark)}
article.dv-loud-bazaar .strip .role{color:var(--_v-red)}
article.dv-loud-bazaar .chip{background:var(--_v-teal-soft);color:var(--_v-green-dark);border:1px solid var(--_v-green)}
article.dv-loud-bazaar .chip.neutral{background:var(--_v-gold-soft);color:var(--_v-ink)}
article.dv-loud-bazaar .chosen{color:var(--_v-red)}
article.dv-loud-bazaar .cdot{background:var(--_v-red);color:var(--_v-cream)}
article.dv-loud-bazaar .notice{border:2px dashed var(--_v-marigold);border-radius:16px}
article.dv-loud-bazaar .pill{background:var(--_v-paper);border:2px solid var(--_v-green-dark);color:var(--_v-ink)}
article.dv-loud-bazaar .pill[aria-pressed="true"]{background:linear-gradient(135deg,var(--_v-marigold-soft),var(--_v-marigold));border-color:var(--_v-red);box-shadow:0 10px 22px color-mix(in srgb,var(--_v-marigold) 45%,transparent)}
article.dv-loud-bazaar .act{background:var(--_v-paper);border:2px solid var(--_v-green-dark);color:var(--_v-green-dark)}
article.dv-loud-bazaar .act.primary{background:linear-gradient(135deg,var(--_accent),var(--_v-amber-dark));border-color:var(--_v-red);color:var(--_v-ink);box-shadow:0 10px 22px color-mix(in srgb,var(--_v-marigold) 45%,transparent)}
article.dv-loud-bazaar .ghost{color:var(--_v-red)}
article.dv-loud-bazaar .discbtn{color:var(--_v-green-dark)}
article.dv-loud-bazaar :focus-visible{outline:3px solid var(--_v-red);outline-offset:2px}
article.dv-premium-river{background:linear-gradient(150deg,color-mix(in srgb,var(--_v-green-dark) 78%,var(--_v-night)),var(--_v-night));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_accent) 55%,transparent);border-radius:8px;box-shadow:0 22px 44px color-mix(in srgb,var(--_v-night) 55%,transparent)}
article.dv-premium-river::before{block-size:2px;border-radius:8px 8px 0 0;background:linear-gradient(90deg,transparent,var(--_accent),transparent)}
article.dv-premium-river .disc{border-radius:50%;border:1px solid var(--_accent);background:color-mix(in srgb,var(--_v-cream) 6%,transparent);color:var(--_accent)}
article.dv-premium-river .eyebrow{color:var(--_accent);letter-spacing:.18em}
article.dv-premium-river h2,article.dv-premium-river h3,article.dv-premium-river h4{font-family:serif;font-weight:400;font-size:1.375rem;letter-spacing:0;color:var(--_v-cream)}
article.dv-premium-river .body,article.dv-premium-river .name{font-family:serif}
article.dv-premium-river .body{font-size:1rem}
article.dv-premium-river .byline,article.dv-premium-river .reason,article.dv-premium-river .ghost{color:color-mix(in srgb,var(--_v-cream) 68%,var(--_v-green-dark))}
article.dv-premium-river .reconf{color:var(--_v-green-soft)}
article.dv-premium-river .err{color:var(--_v-pink-soft)}
article.dv-premium-river .well{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 34%,transparent);border-radius:6px}
article.dv-premium-river .avatar{border-radius:50%;border:1px solid var(--_accent);background:transparent;color:var(--_accent)}
article.dv-premium-river .strip{background:color-mix(in srgb,var(--_v-cream) 7%,transparent);border-radius:0;border-inline-start:2px solid var(--_accent)}
article.dv-premium-river .strip .role{color:var(--_accent)}
article.dv-premium-river .chip{background:transparent;border:1px solid var(--_accent);color:var(--_v-gold-pale)}
article.dv-premium-river .chip.neutral{border-color:color-mix(in srgb,var(--_v-cream) 38%,transparent);color:var(--_v-cream)}
article.dv-premium-river .chosen{color:var(--_accent)}
article.dv-premium-river .cdot{background:var(--_accent);color:var(--_v-ink)}
article.dv-premium-river .notice{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_accent) 30%,transparent);border-radius:6px}
article.dv-premium-river .notice.warn{color:var(--_v-gold2)}
article.dv-premium-river .notice.danger{color:var(--_v-pink-soft)}
article.dv-premium-river .notice.success{color:var(--_v-green-soft)}
article.dv-premium-river .notice .ic{color:var(--_accent)}
article.dv-premium-river .pill{background:transparent;border:1px solid color-mix(in srgb,var(--_v-cream) 38%,transparent);border-radius:0;color:var(--_v-cream);letter-spacing:.04em}
article.dv-premium-river .pill[aria-pressed="true"]{background:var(--_accent);border-color:var(--_accent);color:var(--_v-ink);box-shadow:0 14px 28px color-mix(in srgb,var(--_v-marigold) 30%,transparent)}
article.dv-premium-river .act{background:transparent;border:1px solid var(--_accent);border-radius:0;color:var(--_accent);text-transform:uppercase;letter-spacing:.1em;font-size:.8125rem}
article.dv-premium-river .act.primary{background:var(--_accent);color:var(--_v-ink)}
article.dv-premium-river .discbtn{color:var(--_accent);text-transform:uppercase;letter-spacing:.08em}
article.dv-premium-river :focus-visible{outline:3px solid var(--_accent);outline-offset:2px}
article.dv-neo-brutal{background:var(--_v-paper);border:3px solid var(--_v-ink);border-radius:0;box-shadow:10px 10px 0 var(--_v-ink);margin-inline-end:var(--_sp5)}
article.dv-neo-brutal::before{display:none}
article.dv-neo-brutal .disc{border-radius:0;background:var(--_v-yellow);border:3px solid var(--_v-ink);box-shadow:4px 4px 0 var(--_v-ink);color:var(--_v-ink);transform:rotate(-3deg)}
article.dv-neo-brutal .eyebrow{display:inline-block;background:var(--_v-yellow);color:var(--_v-ink);padding:var(--_sp1) var(--_sp3);border:2px solid var(--_v-ink);box-shadow:3px 3px 0 var(--_v-ink);letter-spacing:.1em;margin-block-end:var(--_sp3)}
article.dv-neo-brutal h2,article.dv-neo-brutal h3,article.dv-neo-brutal h4{text-transform:uppercase;font-weight:900;font-size:1.125rem}
article.dv-neo-brutal .well{background:var(--_v-paper);border:3px solid var(--_v-ink);border-radius:0;box-shadow:6px 6px 0 var(--_v-ink)}
article.dv-neo-brutal .avatar{border-radius:0;background:var(--_v-blue-soft);border:3px solid var(--_v-ink);box-shadow:3px 3px 0 var(--_v-ink);color:var(--_v-ink)}
article.dv-neo-brutal .strip{background:var(--_v-green-soft);border:2px solid var(--_v-ink);border-radius:0}
article.dv-neo-brutal .strip.commercial{background:var(--_v-pink-soft)}
article.dv-neo-brutal .strip .role{text-transform:uppercase;color:var(--_v-ink)}
article.dv-neo-brutal .chip{background:var(--_v-pink-soft);border:2px solid var(--_v-ink);border-radius:0;box-shadow:3px 3px 0 var(--_v-ink);color:var(--_v-ink);text-transform:uppercase;font-size:.75rem}
article.dv-neo-brutal .chip.neutral{background:var(--_v-lilac-soft)}
article.dv-neo-brutal .chosen{text-transform:uppercase}
article.dv-neo-brutal .cdot{background:var(--_v-pink);color:var(--_v-cream);border:2px solid var(--_v-ink);border-radius:0}
article.dv-neo-brutal .notice{border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink)}
article.dv-neo-brutal .notice .ic{color:var(--_v-ink)}
article.dv-neo-brutal .pill{background:var(--_v-paper);border:3px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-ink);color:var(--_v-ink);text-transform:uppercase;font-size:.8125rem}
article.dv-neo-brutal .pill[aria-pressed="true"]{background:var(--_v-pink);color:var(--_v-cream)}
article.dv-neo-brutal .pill[aria-disabled="true"]{background:var(--_v-grey)}
article.dv-neo-brutal .pill:hover:not([aria-disabled="true"]),article.dv-neo-brutal .act:hover{box-shadow:6px 6px 0 var(--_v-ink)}
article.dv-neo-brutal .act{background:var(--_v-blue-soft);border:3px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-ink);color:var(--_v-ink);text-transform:uppercase}
article.dv-neo-brutal .act.primary{background:var(--_v-pink);color:var(--_v-cream)}
article.dv-neo-brutal .ghost{background:var(--_v-lilac-soft);border:2px solid var(--_v-ink);border-radius:0;box-shadow:3px 3px 0 var(--_v-ink);color:var(--_v-ink)}
article.dv-neo-brutal .discbtn{text-transform:uppercase;text-decoration:underline}
article.dv-neo-brutal :focus-visible{outline:3px solid var(--_v-ink);outline-offset:3px}
article.dv-rickshaw-art{background:var(--_v-paper);border:2px solid color-mix(in srgb,var(--_v-green) 55%,transparent);border-radius:22px;padding-block-start:calc(var(--_sp6) + var(--_sp5));box-shadow:0 16px 34px color-mix(in srgb,var(--_v-green) 26%,transparent)}
article.dv-rickshaw-art::before{block-size:14px;border-radius:20px 20px 0 0;background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_v-green-dark) 78px 104px)}
article.dv-rickshaw-art .disc{border-radius:50%;border:3px dashed var(--_v-green);background:radial-gradient(circle at 50% 38%,var(--_v-gold-pale),var(--_v-gold2));color:var(--_v-green-dark)}
article.dv-rickshaw-art .eyebrow{color:var(--_v-red)}
article.dv-rickshaw-art h2,article.dv-rickshaw-art h3,article.dv-rickshaw-art h4{color:var(--_v-green-dark)}
article.dv-rickshaw-art .well{background:var(--_v-mint);border:3px dashed color-mix(in srgb,var(--_v-red) 45%,transparent);border-radius:18px}
article.dv-rickshaw-art .avatar{border-radius:50%;background:var(--_v-gold-pale);border:3px dashed var(--_v-green);color:var(--_v-green-dark)}
article.dv-rickshaw-art .strip{background:var(--_v-gold-pale);border:2px dashed color-mix(in srgb,var(--_v-green) 50%,transparent)}
article.dv-rickshaw-art .strip.commercial{background:var(--_v-mint)}
article.dv-rickshaw-art .strip .role{color:var(--_v-green-dark)}
article.dv-rickshaw-art .chip{background:var(--_v-gold-pale);border:2px dashed var(--_v-green);color:var(--_v-green-dark)}
article.dv-rickshaw-art .chip.neutral{background:var(--_v-rose);border-color:var(--_v-red);color:var(--_v-red)}
article.dv-rickshaw-art .chosen{color:var(--_v-red)}
article.dv-rickshaw-art .cdot{background:var(--_v-green);color:var(--_v-cream);border:2px dashed var(--_v-gold)}
article.dv-rickshaw-art .notice{border:3px dashed color-mix(in srgb,var(--_v-green) 45%,transparent);border-radius:16px}
article.dv-rickshaw-art .pill{background:var(--_v-paper);border:3px dashed var(--_v-green);color:var(--_v-green-dark)}
article.dv-rickshaw-art .pill[aria-pressed="true"]{background:var(--_v-red);border-color:var(--_v-red);color:var(--_v-cream);box-shadow:0 12px 24px color-mix(in srgb,var(--_v-red) 32%,transparent)}
article.dv-rickshaw-art .act{background:var(--_v-paper);border:3px dashed var(--_v-green);border-radius:13px;color:var(--_v-green-dark)}
article.dv-rickshaw-art .act.primary{background:linear-gradient(135deg,var(--_v-green),var(--_v-green-dark));border-color:transparent;color:var(--_v-cream);box-shadow:0 5px 0 var(--_v-green-dark)}
article.dv-rickshaw-art .ghost{color:var(--_v-red)}
article.dv-rickshaw-art .discbtn{color:var(--_v-green-dark)}
article.dv-rickshaw-art :focus-visible{outline:3px solid var(--_v-red);outline-offset:2px}
article.dv-swiss-grid{background:var(--_v-paper);border:2px solid var(--_v-ink);border-top:8px solid var(--_v-swiss);border-radius:0;box-shadow:none}
article.dv-swiss-grid::before{display:none}
article.dv-swiss-grid .disc{border-radius:0;background:var(--_v-swiss);color:var(--_v-paper)}
article.dv-swiss-grid .eyebrow{color:var(--_v-swiss);letter-spacing:.16em}
article.dv-swiss-grid h2,article.dv-swiss-grid h3,article.dv-swiss-grid h4{font-size:1.375rem;letter-spacing:-.03em}
article.dv-swiss-grid .well{background:var(--_v-grey);border:0;border-inline-start:6px solid var(--_v-swiss);border-radius:0}
article.dv-swiss-grid .avatar{border-radius:0;background:var(--_v-ink);color:var(--_v-paper)}
article.dv-swiss-grid .strip{background:var(--_v-paper);border-block:2px solid var(--_v-ink);border-radius:0;padding:var(--_sp3) 0}
article.dv-swiss-grid .strip .role{color:var(--_v-swiss);text-transform:uppercase;letter-spacing:.06em}
article.dv-swiss-grid .chip{background:var(--_v-ink);color:var(--_v-paper);border-radius:0;text-transform:uppercase;letter-spacing:.06em;font-size:.75rem}
article.dv-swiss-grid .chip.neutral{background:var(--_v-grey);color:var(--_v-ink);border:1px solid var(--_v-ink)}
article.dv-swiss-grid .chosen{color:var(--_v-swiss);text-transform:uppercase;letter-spacing:.06em}
article.dv-swiss-grid .cdot{background:var(--_v-swiss);color:var(--_v-paper);border-radius:0}
article.dv-swiss-grid .notice{background:var(--_v-grey);border-inline-start:6px solid var(--_v-ink);border-radius:0}
article.dv-swiss-grid .notice.warn{border-inline-start-color:var(--_v-amber-dark)}
article.dv-swiss-grid .notice.danger{border-inline-start-color:var(--_v-swiss)}
article.dv-swiss-grid .notice.success{border-inline-start-color:var(--_v-green)}
article.dv-swiss-grid .pill{background:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink);text-transform:uppercase;letter-spacing:.05em;font-size:.8125rem}
article.dv-swiss-grid .pill[aria-pressed="true"]{background:var(--_v-ink);color:var(--_v-paper);box-shadow:inset 0 -4px 0 var(--_v-swiss)}
article.dv-swiss-grid .act{background:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink);text-transform:uppercase;letter-spacing:.06em}
article.dv-swiss-grid .act.primary{background:var(--_v-swiss);border-color:var(--_v-swiss);color:var(--_v-paper)}
article.dv-swiss-grid .ghost{color:var(--_v-ink);text-decoration:underline}
article.dv-swiss-grid .discbtn{color:var(--_v-swiss);text-transform:uppercase;letter-spacing:.06em}
article.dv-swiss-grid :focus-visible{outline:3px solid var(--_v-swiss);outline-offset:2px}
article.dv-night-market{background:linear-gradient(150deg,var(--_v-night),var(--_v-indigo));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 48%,transparent);border-radius:24px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 36%,transparent),0 22px 48px color-mix(in srgb,var(--_v-magenta) 30%,transparent)}
article.dv-night-market::before{block-size:4px;border-radius:24px 24px 0 0;background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta),var(--_v-lilac))}
article.dv-night-market .disc{border-radius:14px;background:linear-gradient(145deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream);box-shadow:0 14px 30px color-mix(in srgb,var(--_v-magenta) 42%,transparent)}
article.dv-night-market .eyebrow{color:var(--_v-lilac);letter-spacing:.16em}
article.dv-night-market h2,article.dv-night-market h3,article.dv-night-market h4{font-size:1.25rem;background:linear-gradient(90deg,var(--_v-lilac),var(--_v-magenta));-webkit-background-clip:text;background-clip:text;color:transparent}
article.dv-night-market .byline,article.dv-night-market .reason{color:color-mix(in srgb,var(--_v-cream) 66%,var(--_v-violet))}
article.dv-night-market .reconf{color:var(--_v-green-soft)}
article.dv-night-market .err{color:var(--_v-pink-soft)}
article.dv-night-market .well{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_v-violet) 42%,transparent);border-radius:16px;box-shadow:inset 0 1px 0 color-mix(in srgb,var(--_v-cream) 10%,transparent),0 16px 34px color-mix(in srgb,var(--_v-violet) 24%,transparent)}
article.dv-night-market .avatar{border-radius:14px;background:color-mix(in srgb,var(--_v-violet) 34%,var(--_v-indigo));border:1px solid color-mix(in srgb,var(--_v-lilac) 55%,transparent);color:var(--_v-cream)}
article.dv-night-market .strip{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_v-cream) 14%,transparent)}
article.dv-night-market .strip .role{color:var(--_v-lilac)}
article.dv-night-market .chip{background:color-mix(in srgb,var(--_v-violet) 26%,var(--_v-indigo));border:1px solid color-mix(in srgb,var(--_v-violet) 55%,transparent);color:var(--_v-lilac)}
article.dv-night-market .chip.neutral{background:color-mix(in srgb,var(--_v-cream) 8%,transparent);color:var(--_v-cream)}
article.dv-night-market .chosen{color:var(--_v-pink-soft)}
article.dv-night-market .cdot{background:linear-gradient(145deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream)}
article.dv-night-market .notice{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 42%,transparent);border-radius:14px}
article.dv-night-market .notice.warn{color:var(--_v-gold2)}
article.dv-night-market .notice.danger{color:var(--_v-pink-soft)}
article.dv-night-market .notice.success{color:var(--_v-green-soft)}
article.dv-night-market .notice .ic{color:var(--_v-lilac)}
article.dv-night-market .pill{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_v-cream) 20%,transparent);border-radius:14px;color:var(--_v-cream)}
article.dv-night-market .pill[aria-pressed="true"]{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));border-color:transparent;color:var(--_v-cream);box-shadow:0 14px 30px color-mix(in srgb,var(--_v-magenta) 40%,transparent)}
article.dv-night-market .act{background:transparent;border:1px solid color-mix(in srgb,var(--_v-violet) 60%,transparent);border-radius:14px;color:var(--_v-lilac)}
article.dv-night-market .act.primary{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));border-color:transparent;color:var(--_v-cream);box-shadow:0 14px 30px color-mix(in srgb,var(--_v-magenta) 40%,transparent)}
article.dv-night-market .ghost{color:var(--_v-lilac)}
article.dv-night-market .discbtn{color:var(--_v-lilac)}
article.dv-night-market :focus-visible{outline:3px solid var(--_v-lilac);outline-offset:2px}
article.dv-deal-machine{background:var(--_v-cream2);border:1px solid var(--_v-sand);border-radius:12px;padding:var(--_sp5);padding-block-start:calc(var(--_sp5) + var(--_sp4));box-shadow:0 16px 34px color-mix(in srgb,var(--_v-orange) 20%,transparent)}
article.dv-deal-machine::before{block-size:8px;border-radius:12px 12px 0 0;background:linear-gradient(90deg,var(--_v-orange-soft),var(--_v-orange))}
article.dv-deal-machine .disc{border-radius:12px;background:linear-gradient(145deg,var(--_v-orange-soft),var(--_v-orange));color:var(--_v-cream);box-shadow:0 10px 22px color-mix(in srgb,var(--_v-orange) 38%,transparent)}
article.dv-deal-machine .eyebrow{color:var(--_v-orange);letter-spacing:.14em}
article.dv-deal-machine h2,article.dv-deal-machine h3,article.dv-deal-machine h4{text-transform:uppercase;font-style:italic;font-weight:900;font-size:1.125rem}
article.dv-deal-machine .byline,article.dv-deal-machine .reason{color:color-mix(in srgb,var(--_v-ink) 72%,var(--_v-orange))}
article.dv-deal-machine .meta{font-weight:600}
article.dv-deal-machine .well{background:linear-gradient(160deg,var(--_v-cream2),var(--_v-sand2));border:1px solid var(--_v-sand);border-radius:12px;padding:var(--_sp4) var(--_sp5);margin-block-start:var(--_sp4)}
article.dv-deal-machine .avatar{border-radius:12px;background:var(--_v-yellow);border:2px solid var(--_v-orange);color:var(--_v-ink);font-weight:900}
article.dv-deal-machine .strip{background:var(--_v-sand2)}
article.dv-deal-machine .strip.commercial{background:var(--_v-orange);color:var(--_v-cream)}
article.dv-deal-machine .strip.commercial .role{color:var(--_v-cream)}
article.dv-deal-machine .chip{background:var(--_v-yellow);color:var(--_v-ink);font-weight:900;text-transform:uppercase;font-size:.75rem}
article.dv-deal-machine .chip.neutral{background:var(--_v-sand2);color:var(--_v-ink)}
article.dv-deal-machine .chosen{color:var(--_v-orange);text-transform:uppercase}
article.dv-deal-machine .cdot{background:var(--_v-orange);color:var(--_v-cream)}
article.dv-deal-machine .notice{background:var(--_v-sand2);border:1px solid var(--_v-sand);border-radius:10px}
article.dv-deal-machine .notice.warn{background:var(--_v-amber-soft)}
article.dv-deal-machine .notice.danger{background:var(--_v-rose)}
article.dv-deal-machine .notice.success{background:var(--_v-mint)}
article.dv-deal-machine .actions{gap:var(--_sp3)}
article.dv-deal-machine .pill{background:var(--_v-paper);border:2px solid var(--_v-orange);border-radius:10px;color:var(--_v-ink);font-weight:800}
article.dv-deal-machine .pill[aria-pressed="true"]{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));border-color:var(--_v-orange);color:var(--_v-cream);box-shadow:0 10px 22px color-mix(in srgb,var(--_v-orange) 36%,transparent)}
article.dv-deal-machine .act{background:var(--_v-paper);border:2px solid var(--_v-orange);border-radius:10px;color:var(--_v-orange);text-transform:uppercase;font-weight:800}
article.dv-deal-machine .act.primary{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));color:var(--_v-cream)}
article.dv-deal-machine .ghost{color:var(--_v-orange)}
article.dv-deal-machine .discbtn{color:var(--_v-orange);text-transform:uppercase}
article.dv-deal-machine :focus-visible{outline:3px solid var(--_v-orange);outline-offset:2px}
article.dv-soft-clay{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border:1px solid var(--_v-clay-pale);border-radius:32px;box-shadow:0 20px 40px color-mix(in srgb,var(--_v-clay) 22%,transparent),inset 0 1px 0 color-mix(in srgb,var(--_v-cream) 70%,transparent)}
article.dv-soft-clay::before{display:none}
article.dv-soft-clay .disc{border-radius:999px;background:linear-gradient(150deg,var(--_v-clay-pale),var(--_v-clay-soft));color:var(--_v-clay);box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-cream) 62%,transparent),inset 0 -10px 18px color-mix(in srgb,var(--_v-clay) 16%,transparent)}
article.dv-soft-clay .eyebrow{color:var(--_v-clay)}
article.dv-soft-clay h2,article.dv-soft-clay h3,article.dv-soft-clay h4{color:var(--_v-clay-ink);letter-spacing:-.01em}
article.dv-soft-clay .byline,article.dv-soft-clay .reason{color:color-mix(in srgb,var(--_v-clay-ink) 68%,var(--_v-clay-bg))}
article.dv-soft-clay .well{background:linear-gradient(150deg,var(--_v-clay-pale),color-mix(in srgb,var(--_v-clay-soft) 55%,var(--_v-cream)));border:0;border-radius:24px;box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-cream) 62%,transparent)}
article.dv-soft-clay .avatar{border-radius:50%;background:var(--_v-cream);color:var(--_v-clay);box-shadow:0 8px 18px color-mix(in srgb,var(--_v-clay) 24%,transparent)}
article.dv-soft-clay .strip{background:var(--_v-peach-soft);border-radius:999px;padding:var(--_sp2) var(--_sp4)}
article.dv-soft-clay .strip.commercial{background:var(--_v-clay-pale)}
article.dv-soft-clay .strip .role{color:var(--_v-clay)}
article.dv-soft-clay .chip{background:var(--_v-cream);color:var(--_v-clay);box-shadow:0 6px 14px color-mix(in srgb,var(--_v-clay) 18%,transparent)}
article.dv-soft-clay .chip.neutral{background:var(--_v-peach-soft);color:var(--_v-clay-ink)}
article.dv-soft-clay .chosen{color:var(--_v-clay)}
article.dv-soft-clay .cdot{background:var(--_v-clay);color:var(--_v-clay-bg)}
article.dv-soft-clay .notice{border:1px solid var(--_v-clay-pale);border-radius:18px;color:var(--_v-clay-ink)}
article.dv-soft-clay .pill{background:var(--_v-paper);border:1px solid var(--_v-clay-pale);color:var(--_v-clay-ink);box-shadow:0 8px 18px color-mix(in srgb,var(--_v-clay) 16%,transparent)}
article.dv-soft-clay .pill[aria-pressed="true"]{background:var(--_v-clay-ink);border-color:var(--_v-clay-ink);color:var(--_v-clay-bg);box-shadow:0 14px 26px color-mix(in srgb,var(--_v-clay-ink) 32%,transparent)}
article.dv-soft-clay .act{background:var(--_v-paper);border:1px solid var(--_v-clay-pale);color:var(--_v-clay);box-shadow:0 8px 18px color-mix(in srgb,var(--_v-clay) 16%,transparent)}
article.dv-soft-clay .act.primary{background:var(--_v-clay-ink);border-color:transparent;color:var(--_v-clay-bg);box-shadow:0 14px 26px color-mix(in srgb,var(--_v-clay-ink) 32%,transparent)}
article.dv-soft-clay .ghost{color:var(--_v-clay)}
article.dv-soft-clay .discbtn{color:var(--_v-clay)}
article.dv-soft-clay :focus-visible{outline:3px solid var(--_v-clay);outline-offset:2px}
@container bz-card (min-width:560px){article.dv{padding:var(--_sp7)}article.dv-loud-bazaar,article.dv-rickshaw-art{padding-block-start:calc(var(--_sp7) + var(--_sp4))}article.dv-deal-machine{padding:var(--_sp6);padding-block-start:calc(var(--_sp6) + var(--_sp4))}article.dv h2,article.dv h3,article.dv h4{font-size:1.375rem}article.dv-premium-river h2,article.dv-premium-river h3,article.dv-premium-river h4,article.dv-swiss-grid h2,article.dv-swiss-grid h3,article.dv-swiss-grid h4{font-size:1.5rem}article.dv .disc{width:42px;height:42px}article.dv-loud-bazaar .disc{height:48px}article.dv .well{padding:var(--_sp6)}article.dv-deal-machine .well{padding:var(--_sp5) var(--_sp6)}article.dv .body{font-size:1rem}}
@container bz-card (max-width:359px){article.dv{padding:var(--_sp5)}article.dv-loud-bazaar,article.dv-rickshaw-art{padding-block-start:calc(var(--_sp5) + var(--_sp4))}article.dv-deal-machine{padding:var(--_sp4);padding-block-start:calc(var(--_sp4) + var(--_sp4))}article.dv h2,article.dv h3,article.dv h4{font-size:1.0625rem}article.dv-premium-river h2,article.dv-premium-river h3,article.dv-premium-river h4{font-size:1.25rem}article.dv .well{padding:var(--_sp4)}article.dv-neo-brutal{box-shadow:6px 6px 0 var(--_v-ink);margin-inline-end:var(--_sp4)}}
@media(prefers-reduced-motion:reduce){article.dv .pill,article.dv .act,article.dv .ghost,article.dv .discbtn{transition:none}article.dv .pill:active,article.dv .act:active,article.dv .ghost:active,article.dv .discbtn:active{transform:none}}
:host([motion="reduce"]) article.dv .pill,:host([motion="reduce"]) article.dv .act,:host([motion="reduce"]) article.dv .ghost,:host([motion="reduce"]) article.dv .discbtn{transition:none}
:host([motion="reduce"]) article.dv .pill:active,:host([motion="reduce"]) article.dv .act:active,:host([motion="reduce"]) article.dv .ghost:active,:host([motion="reduce"]) article.dv .discbtn:active{transform:none}
@media(forced-colors:active){article.dv,article.dv .well,article.dv .strip,article.dv .chip,article.dv .notice,article.dv .disc,article.dv .avatar{background:Canvas;color:CanvasText;border:1px solid CanvasText;box-shadow:none}article.dv::before{display:none}article.dv h2,article.dv h3,article.dv h4,article.dv .eyebrow,article.dv .byline,article.dv .meta,article.dv .reason,article.dv .err,article.dv .chosen,article.dv .strip .role{background:none;color:CanvasText}article.dv .cdot{background:Highlight;color:HighlightText}article.dv .pill,article.dv .act,article.dv .ghost{background:ButtonFace;color:ButtonText;border:1px solid ButtonText;box-shadow:none}article.dv .pill[aria-pressed="true"]{background:ButtonFace;color:ButtonText;outline:2px solid Highlight;outline-offset:2px;box-shadow:none}article.dv .pill[aria-disabled="true"]{color:GrayText}article.dv .discbtn{color:CanvasText}article.dv a{color:LinkText}article.dv :focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
`;
const DESIGN_VARIANTS = ["loud-bazaar","premium-river","neo-brutal",
"rickshaw-art","swiss-grid","night-market","deal-machine","soft-clay"];
const ATTRS = ["entity-id","question","asker-name","asker-id","asked-at",
"question-applies-to","question-applies-to-label","question-applies-to-id",
"asker-role","answers","moderation-state","body-visible","moderation-note",
"removed-by","removed-at","removal-reason","reason-note","canonical-href",
"canonical-label","canonical-external","expected-answerer","sla",
"current-variant-id","current-variant-label","mixed-experience","viewer-role",
"viewer-id","answer-eligibility","answer-ineligibility-reason","ask-href",
"show-ask","answer-href","show-answer","show-notify","notify-state",
"appeal-href","show-appeal","sign-in-href","question-reported","marketplace-name",
"freshness-note","surface","last","heading-level","loading","disabled",
"disabled-reason","error","locale","numerals","server-now","timezone","theme","motion","variant",
...Object.values(LABEL_ATTRS)];
const PROPS = {entityId:"entity-id",question:"question",askerName:"asker-name",
askerId:"asker-id",askedAt:"asked-at",moderationState:"moderation-state",
expectedAnswerer:"expected-answerer",currentVariantId:"current-variant-id",
viewerRole:"viewer-role",viewerId:"viewer-id",surface:"surface",
headingLevel:"heading-level",locale:"locale",numerals:"numerals",
serverNow:"server-now",error:"error",marketplaceName:"marketplace-name",variant:"variant"};
const ROLES = {seller:["roleSeller","interestSeller","store",1],
brand:["roleBrand","interestBrand","store",1],
marketplace:["roleMarketplace","interestMarketplace","shield-check",1],
"verified-buyer":["roleBuyer",null,"user",0],
community:["roleCommunity",null,"user",0],
asker:["roleAsker","interestAsker","user",0]};
const REASONS = {spam:"reasonSpam",abuse:"reasonAbuse",
"personal-data":"reasonPersonalData","off-topic":"reasonOffTopic",
legal:"reasonLegal",other:"reasonOther"};
let uid = 0;
class BzQaItem extends HTMLElement {
  static get observedAttributes() { return ATTRS; }
  constructor() {
    super(); this.attachShadow({ mode: "open" });
    this._answers = undefined; this._sla = undefined; this._strings = null;
    this._expanded = new Map(); this._uid = ++uid; this._pre = {};
    for (const p of [...Object.keys(PROPS), "answers", "sla", "strings"])
      if (Object.hasOwn(this, p)) { this._pre[p] = this[p]; delete this[p]; }
    const st = document.createElement("style"); st.textContent = CSS;
    this._root = document.createElement("div");
    this.shadowRoot.append(st, this._root);
    this.shadowRoot.addEventListener("click", (e) => this._click(e));
    this.shadowRoot.addEventListener("error", (e) => {
      if (e.target?.tagName === "IMG") e.target.remove();
    }, true);
  }
  connectedCallback() {
    for (const [p, v] of Object.entries(this._pre)) this[p] = v;
    this._pre = {}; this._render();
  }
  attributeChangedCallback(name) {
    if (!this.isConnected) return;
    if (name === "answers") this._answers = undefined;
    if (name === "sla") this._sla = undefined;
    this._render();
  }
  get answers() { return this._answersData().value ?? null; }
  set answers(v) { this._answers = v; if (this.isConnected) this._render(); }
  get sla() { return this._slaData(); }
  set sla(v) { this._sla = v; if (this.isConnected) this._render(); }
  get strings() { return this._strings; }
  set strings(v) { this._strings = v && typeof v === "object" ? v : null;
    if (this.isConnected) this._render(); }
  _answersData() {
    if (this._answers !== undefined)
      return Array.isArray(this._answers) ? { value: this._answers } : { invalid: true };
    const raw = this.getAttribute("answers");
    if (raw === null) return { absent: true };
    try { const v = JSON.parse(raw);
      return Array.isArray(v) ? { value: v } : { invalid: true };
    } catch { return { invalid: true }; }
  }
  _slaData() {
    if (this._sla !== undefined) return this._sla;
    const raw = this.getAttribute("sla");
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
  }
  _locale() { return bzLocale(this); }
  _sys() { return bzSys(this, "P", this._locale()); }
  _t(key, vars = {}) {
    let tpl = this.getAttribute(LABEL_ATTRS[key]);
    if (tpl === null && this._strings && typeof this._strings[key] === "string")
      tpl = this._strings[key];
    if (tpl === null) {
      const loc = this._locale();
      tpl = (loc === "bn" && BN_REVIEWED ? STRINGS.bn[key] : STRINGS.en[key]) ?? key;
    }
    return tpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
  }
  _date(v) {
    if (typeof v !== "string" || !/T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})$/.test(v.trim()))
      return null;
    const d = new Date(v);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  _now() { return this._date(this.getAttribute("server-now")); }
  _future(d) { const n = this._now(); return n && d - n > 5 * 60000; }
  _abs(d) {
    const tz = "Asia/Dhaka"; /* fixed by spec; host timezone override is not honoured */
    let s;
    try { s = new Intl.DateTimeFormat("en-GB",
      { day: "numeric", month: "short", year: "numeric", timeZone: tz }).format(d); }
    catch { s = new Intl.DateTimeFormat("en-GB",
      { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" }).format(d); }
    return bzDig(s, this._sys());
  }
  _rel(d) {
    const n = this._now(); if (!n) return null;
    const diff = n - d; if (diff < 0 || diff >= 30 * 86400000) return null;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return this._t("justNow");
    const pr = new Intl.PluralRules("en");
    const pick = (v, one, other) =>
      this._t(pr.select(v) === "one" ? one : other,
        { count: bzCount(v, this._sys()) });
    if (mins < 60) return pick(mins, "minuteOne", "minuteOther");
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return pick(hrs, "hourOne", "hourOther");
    return pick(Math.floor(hrs / 24), "dayOne", "dayOther");
  }
  _time(d) {
    const abs = this._abs(d), rel = this._rel(d);
    return `<time datetime="${esc(d.toISOString())}" aria-label="${esc(this._t("dateAria", { date: abs }))}" title="${esc(abs)}"><bdi>${esc(rel || abs)}</bdi></time>`;
  }
  _nameHtml(name) {
    const g = graphemes(name);
    if (g.length > 40)
      return `<bdi title="${esc(name)}">${esc(g.slice(0, 40).join(""))}...</bdi>`;
    return `<bdi>${esc(name)}</bdi>`;
  }
  _initials(name) {
    const words = String(name).trim().split(/\s+/).filter(Boolean);
    if (!words.length) return "";
    const first = graphemes(words[0])[0] || "";
    const last = words.length > 1 ? graphemes(words[words.length - 1])[0] || "" : "";
    return first + last;
  }
  _emit(name, detail, cancelable = false) {
    return this.dispatchEvent(new CustomEvent(name,
      { bubbles: true, composed: true, cancelable, detail }));
  }
  _inert() { return this.hasAttribute("disabled") || this.hasAttribute("loading"); }
  _render() {
    const active = this.shadowRoot.activeElement;
    const fk = active?.dataset?.fk;
    this._root.innerHTML = this._html();
    if (fk) {
      const next = this.shadowRoot.querySelector(`[data-fk="${globalThis.CSS.escape(fk)}"]`)
        || this.shadowRoot.querySelector("[data-tombstone]");
      next?.focus({ preventScroll: true });
    }
  }
  _unavailable(kind) {
    const head = kind === "answer" ? "unavailableAnswer" : "unavailableQuestion";
    return `<div class="notice danger">${icon("error-cross")}<span><strong>${esc(this._t(head))}</strong> ${esc(this._t("unavailableBody"))}</span></div>`;
  }
  _notice(kind, ic, inner) {
    return `<div class="notice ${kind}">${icon(ic)}<span>${inner}</span></div>`;
  }
  _reasonText(reason, note) {
    if (reason === "other" && note) return note;
    return this._t(REASONS[reason] || "reasonNotStated");
  }
  _tombstone(by, at, reason, note, targetType, answerId) {
    const d = this._date(at);
    const byKey = { marketplace: "removedByMarketplace", author: "removedByAuthor",
      seller: "removedBySeller", brand: "removedByBrand" }[by];
    const reasonText = this._reasonText(reason, note);
    const msg = byKey && d
      ? this._t("removed", { by: this._t(byKey), date: this._abs(d), reason: reasonText })
      : this._t("removedPlain", { reason: reasonText });
    let appeal = "";
    if (!this._inert() && hrefOk(this.getAttribute("appeal-href")))
      appeal = `<a class="act" data-fk="appeal-${targetType}" href="${esc(this.getAttribute("appeal-href").trim())}">${esc(this._t("appeal"))}</a>`;
    else if (!this._inert() && this.hasAttribute("show-appeal"))
      appeal = `<button type="button" class="act" data-fk="appeal-${targetType}" data-act="appeal" data-target="${targetType}" data-answer="${esc(answerId || "")}">${esc(this._t("appeal"))}</button>`;
    return `<div class="notice danger" data-tombstone data-focus="tombstone" tabindex="-1">${icon("eye-off")}<span>${esc(msg)}</span></div>${appeal ? `<div class="actions">${appeal}</div>` : ""}`;
  }
  _moderationBanner(state, isAuthor) {
    const viewer = this.getAttribute("viewer-role") || "guest";
    let clause = this.getAttribute("moderation-note");
    if (!clause) clause = isAuthor
      ? this._t(state === "held" ? "heldAuthor" : "pendingAuthor")
      : viewer === "moderator" ? "" : this._t("pendingPublic");
    return this._notice(state === "held" ? "warn" : "", "eye-off",
      `<strong>${esc(this._t("underReview"))}</strong> ${esc(clause)}`);
  }
  _reportBtn(targetType, answerId, name, reported) {
    if (reported)
      return `<button type="button" class="ghost" data-fk="report-${targetType}-${esc(answerId || "q")}" aria-disabled="true" aria-label="${esc(this._t("reported"))}">${icon("check", 14)}<span>${esc(this._t("reported"))}</span></button>`;
    const label = targetType === "question" ? this._t("reportQuestion")
      : name ? this._t("reportAnswer", { name }) : this._t("reportAnswerPlain");
    const dis = this._inert() ? ` aria-disabled="true"` : "";
    return `<button type="button" class="ghost" data-fk="report-${targetType}-${esc(answerId || "q")}" data-act="report" data-target="${targetType}" data-answer="${esc(answerId || "")}" aria-label="${esc(label)}"${dis}>${icon("flag")}<span>${esc(this._t("report"))}</span></button>`;
  }
  _action(kind, primary) {
    if (this._inert()) return "";
    const href = this.getAttribute(kind === "ask" ? "ask-href" : "answer-href");
    const label = this._t(kind === "ask" ? "askAction" : "answerAction");
    const cls = `act${primary ? " primary" : ""}`;
    if (hrefOk(href))
      return `<a class="${cls}" data-fk="${kind}" href="${esc(href.trim())}">${esc(label)}</a>`;
    if (this.hasAttribute(kind === "ask" ? "show-ask" : "show-answer"))
      return `<button type="button" class="${cls}" data-fk="${kind}" data-act="${kind}">${esc(label)}</button>`;
    return "";
  }
  _html() {
    const entityId = this.getAttribute("entity-id");
    const question = this.getAttribute("question");
    const askedAt = this._date(this.getAttribute("asked-at"));
    const answersData = this._answersData();
    const surface = this.getAttribute("surface") === "card" ? "card" : "row";
    const last = this.hasAttribute("last") ? " last" : "";
    const dv = DESIGN_VARIANTS.includes(this.getAttribute("variant"))
      ? this.getAttribute("variant") : null;
    const lang = this._locale() === "bn" && !BN_REVIEWED ? "en" : this._locale();
    const busy = this.hasAttribute("loading") ? ` aria-busy="true"` : "";
    const wrap = (inner, labelId) =>
      `<article class="${surface}${last}${dv ? ` dv dv-${dv}` : ""}" data-variant="${dv ?? "default"}" lang="${lang}"${busy}${labelId ? ` aria-labelledby="${labelId}"` : ""}>${inner}</article>`;
    const mod = this.getAttribute("moderation-state") || "published";
    if (!entityId || !question?.trim() || !askedAt || this._future(askedAt)
        || answersData.absent || answersData.invalid
        || !["published","pending","held","removed","duplicate","superseded"].includes(mod))
      return wrap(this._unavailable("question"));
    if (mod === "removed")
      return wrap(this._tombstone(this.getAttribute("removed-by"),
        this.getAttribute("removed-at"), this.getAttribute("removal-reason"),
        this.getAttribute("reason-note"), "question", null));
    const answers = answersData.value;
    const hl = [2,3,4].includes(Number(this.getAttribute("heading-level")))
      ? Number(this.getAttribute("heading-level")) : 3;
    const hid = `q-${this._uid}`;
    const viewerId = this.getAttribute("viewer-id");
    const askerId = this.getAttribute("asker-id");
    const askerName = this.getAttribute("asker-name");
    const ownQ = viewerId && askerId && viewerId === askerId;
    let byline = ownQ ? esc(this._t("askedByYou"))
      : askerName ? esc(this._t("askedBy", { name: "\u0001" })).replace("\u0001", this._nameHtml(askerName)) : "";
    byline += `${byline ? ` <span aria-hidden="true">·</span> ` : ""}${this._time(askedAt)}`;
    let qExtra = "";
    const qApplies = this.getAttribute("question-applies-to");
    if (qApplies === "specific" && this.getAttribute("question-applies-to-label"))
      qExtra += `<p class="meta">${esc(this._t("questionVariant",
        { label: this.getAttribute("question-applies-to-label") }))}</p>`;
    else if (qApplies === "all-variants")
      qExtra += `<p class="meta">${esc(this._t("appliesAll"))}</p>`;
    const askerRole = this.getAttribute("asker-role");
    if (askerRole && ROLES[askerRole] && ["seller","brand","marketplace"].includes(askerRole))
      qExtra += this._strip(askerRole, null, null);
    const bodyVisible = this.getAttribute("body-visible") !== "false";
    let banner = "";
    let qBody = `<h${hl} id="${hid}"><span class="eyebrow">${esc(this._t("question"))}</span><span dir="auto">${text(question)}</span></h${hl}><p class="byline">${byline}</p>${qExtra}`;
    if (mod === "pending" || mod === "held") {
      banner = this._moderationBanner(mod, ownQ);
      if (!bodyVisible)
        qBody = `<h${hl} id="${hid}"><span class="eyebrow">${esc(this._t("question"))}</span></h${hl}><p class="byline">${this._time(askedAt)}</p>`;
    }
    let main = "";
    if (mod === "duplicate") {
      const href = this.getAttribute("canonical-href");
      if (!hrefOk(href))
        return wrap(this._tombstone(null, null, null, null, "question", null));
      const label = this.getAttribute("canonical-label") || this._t("duplicateLink");
      const ext = this.hasAttribute("canonical-external") ? icon("external", 14) : "";
      main = this._notice("", "info-circle",
        `${esc(this._t("duplicate"))} <a href="${esc(href.trim())}">${esc(label)}${ext}</a>`);
    } else if (answers.length === 0) {
      main = this._unanswered(askedAt);
    } else {
      const chosenCount = answers.filter((a) => a && a.askerChosen === true).length;
      const hasNewer = answers.some((a) => a && (a.moderationState || "published") === "published");
      const seenAnswer = new Set();
      main = `<slot name="order-note"></slot>` + answers.map((a) => {
        const id = a && a.id !== undefined && a.id !== null ? String(a.id) : null;
        if (id !== null && seenAnswer.has(id))
          return `<section class="well">${this._unavailable("answer")}</section>`;
        if (id !== null) seenAnswer.add(id);
        return this._answer(a, chosenCount === 1, hasNewer);
      }).join("");
      const elig = this.getAttribute("answer-eligibility");
      if (elig !== "ineligible") {
        const btn = this._action("answer", false);
        if (btn) main += `<div class="actions">${btn}</div>`;
      } else if (this.getAttribute("answer-ineligibility-reason"))
        main += `<p class="reason">${esc(this.getAttribute("answer-ineligibility-reason"))}</p>`;
    }
    const fresh = this.getAttribute("freshness-note");
    const err = this.getAttribute("error");
    const disReason = this.hasAttribute("disabled")
      ? this.getAttribute("disabled-reason") : null;
    return wrap(`<div class="qhead"><span class="disc" aria-hidden="true">${icon("help")}</span><div class="qmain">${qBody}</div>${mod === "published" || mod === "duplicate" ? this._reportBtn("question", null, null, this.hasAttribute("question-reported")) : ""}</div>${banner}${fresh ? this._notice("", "info-circle", esc(fresh)) : ""}${main}<slot name="asker-actions"></slot>${disReason ? `<p class="reason">${esc(disReason)}</p>` : ""}${err ? `<p class="err" role="alert">${esc(err)}</p>` : ""}`, hid);
  }
  _strip(role, scope, experience) {
    const [roleKey, interestKey, ic, commercial] = ROLES[role];
    const parts = [`<span class="role">${esc(this._t(roleKey))}</span>`];
    let interest = interestKey ? this._t(interestKey) : null;
    if (role === "community" && experience === "none" && this.hasAttribute("mixed-experience"))
      interest = this._t("interestCommunityNone");
    if (interest) parts.push(`<span>${esc(interest)}</span>`);
    const mp = this.getAttribute("marketplace-name");
    const scopeForRole = { seller: "seller-account", brand: "brand-account",
      marketplace: "staff-account" }[role];
    const scopeText = scope === "none" ? this._t("scopeNone")
      : scope !== scopeForRole ? null
      : scope === "seller-account"
        ? (mp ? this._t("scopeSeller", { marketplace: mp }) : this._t("scopeSellerPlain"))
      : scope === "brand-account"
        ? (mp ? this._t("scopeBrand", { marketplace: mp }) : this._t("scopeBrandPlain"))
      : this._t("scopeStaff");
    if (scopeText) parts.push(`<span>${esc(scopeText)}</span>`);
    return `<div class="strip${commercial ? " commercial" : ""}">${icon(ic)}${parts.join('<span aria-hidden="true">·</span>')}</div>`;
  }
  _unanswered(askedAt) {
    let inner = `<p class="line">${icon("clock")}<span>${esc(this._t("unanswered", { date: "\u0001" })).replace("\u0001", this._time(askedAt))}</span></p>`;
    const exp = this.getAttribute("expected-answerer");
    const expKey = { seller: "expectedSeller", brand: "expectedBrand",
      marketplace: "expectedMarketplace", community: "expectedCommunity" }[exp];
    if (expKey) inner += `<p class="meta">${icon("clock", 14)} ${esc(this._t(expKey))}</p>`;
    const sla = this._slaData();
    if (sla && Number.isInteger(sla.percent) && sla.percent >= 0 && sla.percent <= 100
        && Number.isInteger(sla.windowDays) && sla.windowDays > 0
        && Number.isInteger(sla.sampleSize) && sla.sampleSize > 0)
      inner += `<p class="meta">${esc(this._t("sla", {
        percent: bzCount(sla.percent, this._sys()),
        window: bzCount(sla.windowDays, this._sys()),
        sample: bzCount(sla.sampleSize, this._sys()) }))}</p>`;
    const viewer = this.getAttribute("viewer-role") || "guest";
    const viewerIsExpected = exp && viewer === exp;
    const elig = this.getAttribute("answer-eligibility");
    let acts = "";
    if (elig !== "ineligible") acts += this._action("answer", !!viewerIsExpected);
    if (!this._inert() && this.hasAttribute("show-notify")) {
      const on = this.getAttribute("notify-state") === "subscribed";
      acts += `<button type="button" class="act${viewerIsExpected ? "" : " primary"}" data-fk="notify" data-act="notify" aria-pressed="${on}">${esc(this._t(on ? "notifyOn" : "notify"))}</button>`;
    }
    acts += this._action("ask", false);
    if (acts) inner += `<div class="actions">${acts}</div>`;
    if (elig === "ineligible" && this.getAttribute("answer-ineligibility-reason"))
      inner += `<p class="reason">${esc(this.getAttribute("answer-ineligibility-reason"))}</p>`;
    return `<div class="well unans">${inner}<slot name="empty-actions"></slot></div>`;
  }
  _validAnswer(a) {
    if (!a || typeof a !== "object" || !a.id || typeof a.body !== "string"
        || !a.body.trim()) return false;
    const d = this._date(a.answeredAt);
    if (!d || this._future(d)) return false;
    for (const k of ["helpfulCount", "notHelpfulCount"])
      if (a[k] !== null && a[k] !== undefined
          && (!Number.isInteger(a[k]) || a[k] < 0)) return false;
    if (a.vote !== undefined && a.vote !== null
        && !["none","helpful","not-helpful"].includes(a.vote)) return false;
    if (a.countBasis !== undefined && a.countBasis !== null
        && !["includes-own","excludes-own"].includes(a.countBasis)) return false;
    const mod = a.moderationState || "published";
    if (!["published","pending","held","removed","duplicate","superseded"].includes(mod))
      return false;
    return true;
  }
  _answer(a, chosenAllowed, hasNewer) {
    if (!this._validAnswer(a))
      return `<section class="well">${this._unavailable("answer")}</section>`;
    const mod = a.moderationState || "published";
    if (mod === "duplicate")
      return `<section class="well">${this._notice("", "info-circle", esc(this._t("duplicateAnswer")))}</section>`;
    if (mod === "removed")
      return `<section class="well">${this._tombstone(a.removedBy, a.removedAt,
        a.removalReason, a.reasonNote, "answer", a.id)}</section>`;
    const roleKnown = ROLES[a.role] && a.answererId;
    const role = roleKnown ? a.role : null;
    const name = roleKnown && typeof a.answererName === "string" && a.answererName.trim()
      ? a.answererName : null;
    const roleWord = role ? this._t(ROLES[role][0]) : this._t("sourceNotStated");
    const aria = name ? this._t("answerBy", { name, role: roleWord })
      : this._t("answerPlain", { role: roleWord });
    const commercial = role && ROLES[role][3];
    let chips = "";
    if (chosenAllowed && a.askerChosen === true)
      chips += `<span class="chosen"><span class="cdot" aria-hidden="true">${icon("check", 12)}</span>${esc(this._t("chosen"))}</span>`;
    if ((role === "verified-buyer" || role === "community") && a.experience === "delivered")
      chips += `<span class="chip">${icon("check", 14)}${esc(this._t("verifiedDelivery"))}</span>`;
    if (a.incentivised === true)
      chips += `<span class="chip neutral">${esc(this._t("incentivised"))}</span>`;
    const avatar = name
      ? `<span class="avatar" aria-hidden="true"><span>${esc(this._initials(name))}</span>${hrefOk(a.avatarUrl) ? `<img alt="" src="${esc(a.avatarUrl.trim())}">` : ""}</span>`
      : `<span class="avatar" aria-hidden="true">${icon("user")}</span>`;
    const strip = role ? this._strip(role, a.verificationScope, a.experience)
      : `<div class="strip">${icon("user")}<span class="role">${esc(this._t("sourceNotStated"))}</span></div>`;
    const head = `<div class="ahead">${avatar}<div class="who">${name ? `<div class="name">${this._nameHtml(name)}</div>` : ""}${strip}</div>${chips ? `<div class="chips">${chips}</div>` : ""}</div>`;
    let notices = "";
    if (!role) notices += this._notice("", "info-circle", esc(this._t("sourceUnknown")));
    const viewerId = this.getAttribute("viewer-id");
    const own = viewerId && a.answererId && viewerId === a.answererId;
    if (mod === "pending" || mod === "held")
      notices += this._moderationBanner(mod, own);
    if (a.freshnessNote) notices += this._notice("", "info-circle", esc(a.freshnessNote));
    const body = a.bodyVisible !== false
      ? `<p class="body" dir="auto">${text(a.body)}</p>` : "";
    let meta = "";
    if (this.hasAttribute("mixed-experience") && role && !commercial) {
      if (a.experience === "ordered") meta += `<p class="byline">${esc(this._t("orderedLine"))}</p>`;
      else if (a.experience === "none" && role !== "community")
        meta += `<p class="byline">${esc(this._t("noVerifiedPurchase"))}</p>`;
    }
    if (a.appliesTo === "specific" && a.appliesToLabel) {
      const cur = this.getAttribute("current-variant-id");
      if (cur && a.appliesToId && cur !== a.appliesToId)
        meta += this._notice("warn", "warning-triangle",
          esc(this._t("variantNote", { label: a.appliesToLabel })));
      else meta += `<p class="meta">${esc(this._t("appliesTo", { label: a.appliesToLabel }))}</p>`;
    } else if (a.appliesTo === "all-variants")
      meta += `<p class="meta">${esc(this._t("appliesAll"))}</p>`;
    const answered = this._date(a.answeredAt);
    let dates = esc(this._t("answeredOn", { date: "\u0001" }))
      .replace("\u0001", this._time(answered));
    const edited = this._date(a.editedAt);
    if (edited && edited > answered && !this._future(edited)) {
      const tpl = a.editNote ? "editedNote" : "edited";
      dates += ` <span aria-hidden="true">·</span> ${icon("edit", 14)} ${esc(this._t(tpl,
        { date: "\u0001", note: a.editNote || "" })).replace("\u0001", this._time(edited))}`;
    }
    const reconf = this._date(a.reconfirmedAt);
    let reconfLine = "";
    if (reconf && reconf >= answered && !this._future(reconf)) {
      const msg = a.reconfirmedByName
        ? this._t("reconfirmed", { name: "\u0002", date: "\u0001" })
        : this._t("reconfirmedPlain", { date: "\u0001" });
      reconfLine = `<p class="meta reconf">${icon("shield-check", 14)} ${esc(msg).replace("\u0002", this._nameHtml(a.reconfirmedByName || "")).replace("\u0001", this._time(reconf))}</p>`;
    }
    meta += `<p class="byline">${dates}</p>${reconfLine}`;
    const inner = `${head}${notices}${body}${meta}${this._votes(a, mod, own, name)}`;
    if (mod === "superseded") {
      const sup = this._date(a.supersededAt);
      const notice = this._notice("", "info-circle", esc(sup
        ? this._t("superseded", { date: this._abs(sup) })
        : this._t("supersededPlain")));
      const expanded = this._expanded.has(a.id)
        ? this._expanded.get(a.id) : !hasNewer;
      const regionId = `sup-${this._uid}-${String(a.id).replace(/[^\w-]/g, "-")}`;
      return `<section class="well" aria-label="${esc(aria)}">${notice}<button type="button" class="discbtn" data-fk="sup-${esc(a.id)}" data-act="superseded" data-answer="${esc(a.id)}" aria-expanded="${expanded}" aria-controls="${regionId}">${icon("chevron-down")}<span>${esc(this._t(expanded ? "hideSuperseded" : "showSuperseded"))}</span></button><div id="${regionId}"${expanded ? "" : " hidden"}>${inner}</div></section>`;
    }
    return `<section class="well" aria-label="${esc(aria)}">${inner}</section>`;
  }
  _votes(a, mod, own, name) {
    const vote = a.vote || "none";
    const basis = a.countBasis;
    const display = (count, kind) => {
      if (count === null || count === undefined || !basis) return null;
      return count + (basis === "excludes-own" && vote === kind ? 1 : 0);
    };
    let reason = null;
    if (mod === "superseded") reason = this._t("voteClosedSuperseded");
    else if (a.voteUnavailableReason) reason = String(a.voteUnavailableReason);
    else if (own) reason = this._t("ownVote");
    else if ((this.getAttribute("viewer-role") || "guest") === "guest")
      reason = this._t("signInVote");
    else if (this.hasAttribute("disabled"))
      reason = this.getAttribute("disabled-reason") || "";
    const reasonId = reason
      ? `vr-${this._uid}-${String(a.id).replace(/[^\w-]/g, "-")}` : "";
    const pending = a.votePending === true;
    const pill = (kind) => {
      const pressed = vote === kind;
      const count = display(kind === "helpful" ? a.helpfulCount : a.notHelpfulCount, kind);
      const label = this._t(kind === "helpful" ? "helpful" : "notHelpful");
      const visible = count === null ? label
        : this._t("voteCount", { label, count: bzCount(count, this._sys()) });
      const ariaKey = kind === "helpful"
        ? (pressed ? (count === null ? "voteAriaHelpfulPressed" : "voteAriaHelpfulPressedCount")
                   : (count === null ? "voteAriaHelpful" : "voteAriaHelpfulCount"))
        : (pressed ? (count === null ? "voteAriaNotHelpfulPressed" : "voteAriaNotHelpfulPressedCount")
                   : (count === null ? "voteAriaNotHelpful" : "voteAriaNotHelpfulCount"));
      const aria = this._t(ariaKey,
        { count: count === null ? "" : bzCount(count, this._sys()) });
      const dis = reason || pending || this._inert();
      return `<button type="button" class="pill" data-fk="vote-${kind}-${esc(a.id)}" data-act="vote" data-answer="${esc(a.id)}" data-kind="${kind}" aria-pressed="${pressed}" aria-label="${esc(aria)}"${dis ? ` aria-disabled="true"` : ""}${reasonId ? ` aria-describedby="${reasonId}"` : ""}>${icon(kind === "helpful" ? "thumb-up" : "thumb-down", 18)}<span><bdi>${esc(visible)}</bdi>${pending ? ` <span>${esc(this._t("saving"))}</span>` : ""}</span></button>`;
    };
    let signIn = "";
    if (reason === this._t("signInVote") && hrefOk(this.getAttribute("sign-in-href")))
      signIn = ` <a href="${esc(this.getAttribute("sign-in-href").trim())}">${esc(this._t("signInVote"))}</a>`;
    return `<div class="actions">${pill("helpful")}${pill("not-helpful")}<span class="spacer"></span>${this._reportBtn("answer", a.id, name, a.reported === true)}</div>${reason ? `<p class="reason" id="${reasonId}">${esc(reason)}${signIn}</p>` : ""}${a.voteError ? `<p class="err" role="alert">${esc(a.voteError)}</p>` : ""}`;
  }
  _click(e) {
    const btn = e.target.closest("[data-act]");
    if (!btn || btn.getAttribute("aria-disabled") === "true") return;
    const entityId = this.getAttribute("entity-id");
    const act = btn.dataset.act;
    if (act === "vote") {
      const answers = this._answersData().value || [];
      const a = answers.find((x) => x && String(x.id) === btn.dataset.answer);
      if (!a) return;
      const previousValue = a.vote || "none";
      const value = previousValue === btn.dataset.kind ? "none" : btn.dataset.kind;
      if (value === previousValue) return;
      this._emit("bz-qa-vote",
        { entityId, answerId: a.id, value, previousValue }, true);
    } else if (act === "report") {
      this._emit("bz-qa-report", { entityId, targetType: btn.dataset.target,
        answerId: btn.dataset.target === "answer" ? btn.dataset.answer : null }, true);
    } else if (act === "ask") this._emit("bz-qa-ask", { entityId });
    else if (act === "answer") this._emit("bz-qa-answer", { entityId });
    else if (act === "appeal")
      this._emit("bz-qa-appeal", { entityId, targetType: btn.dataset.target,
        answerId: btn.dataset.target === "answer" ? btn.dataset.answer : null });
    else if (act === "notify") {
      const previousValue = this.getAttribute("notify-state") === "subscribed"
        ? "subscribed" : "unsubscribed";
      const value = previousValue === "subscribed" ? "unsubscribed" : "subscribed";
      this._emit("bz-qa-notify", { entityId, value, previousValue });
    } else if (act === "superseded") {
      const id = btn.dataset.answer;
      const expanded = btn.getAttribute("aria-expanded") !== "true";
      const answers = this._answersData().value || [];
      const a = answers.find((x) => x && String(x.id) === id);
      this._expanded.set(a ? a.id : id, expanded);
      this._render();
      this._emit("bz-qa-superseded-toggle",
        { entityId, answerId: a ? a.id : id, expanded });
    }
  }
}
for (const [prop, attr] of Object.entries(PROPS)) {
  Object.defineProperty(BzQaItem.prototype, prop, {
    get() { return this.getAttribute(attr); },
    set(v) { v === null || v === undefined
      ? this.removeAttribute(attr) : this.setAttribute(attr, String(v)); },
  });
}
if (!customElements.get("bz-qa-item"))
  customElements.define("bz-qa-item", BzQaItem);
