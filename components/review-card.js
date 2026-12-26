/**
 * bz-review-card — one buyer review as evidence, not marketing.
 * Disclosure before persuasion: incentivised/affiliated band and
 * moderation banner precede author, rating and body. Identity,
 * experience (verification tier) and correctness stay separate;
 * verified delivery is host-supplied only, never inferred, and every
 * card states counted / not-counted against the product rating.
 * No data defaults: invalid core data renders unavailable, never an
 * invented author, date, rating or count. Controlled: vote, report
 * and expansion emit cancelable intents and paint only on host echo;
 * counts are exact, lakh-grouped, basis explicit. Buyer photos only.
 * User text is text, never HTML. Legacy verified/author/date and
 * bz-helpful-vote are deleted, not aliased.
 * Bangla strings are draft (BN_REVIEWED=false): bn locale renders
 * labelled English fallback (lang="en") until speaker review. variant: loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay; absent/unknown=default.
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
  star: '<path d="M12 3.4l2.2 6 6.3.2-5 3.8 1.7 6.1L12 16l-5.2 3.5 1.7-6.1-5-3.8 6.3-.2Z"/>',
  "star-fill": '<path fill="currentColor" d="M12 3.4l2.2 6 6.3.2-5 3.8 1.7 6.1L12 16l-5.2 3.5 1.7-6.1-5-3.8 6.3-.2Z"/>',
  check: '<path d="M4 12.8l5.2 5.2L20 6.8"/>',
  tag: '<path d="M4.2 4.2h7.4l8.2 8.2a2.4 2.4 0 0 1 0 3.4l-4 4a2.4 2.4 0 0 1-3.4 0L4.2 11.6Z"/><circle cx="8" cy="8" r="1.4" fill="currentColor" stroke="none"/>',
  user: '<circle cx="12" cy="7.8" r="3.2"/><path d="M4.8 20.2c.8-3.6 3.6-5.4 7.2-5.4s6.4 1.8 7.2 5.4"/>',
  edit: '<path d="M5 19l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L9 18l-4 1Z"/><path d="M14.5 6.5l3 3"/>',
  image: '<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="8" cy="9" r="1.35" fill="currentColor" stroke="none"/><path d="M3 16l5.8-2.8 3.6 2.4 2.8-1.8L21 16"/>',
  "thumb-up": '<path d="M7.4 20.2H4.6a1.4 1.4 0 0 1-1.4-1.4v-6.2a1.4 1.4 0 0 1 1.4-1.4h2.8Z"/><path d="M7.4 12.4l4-7.2c1.8.4 2.6 1.6 2.2 3.4l-.6 2.6h5.2a2 2 0 0 1 2 2.4l-1.2 5a2.4 2.4 0 0 1-2.4 1.8H7.4"/>',
  "thumb-down": '<path d="M7.4 3.8H4.6a1.4 1.4 0 0 0-1.4 1.4v6.2a1.4 1.4 0 0 0 1.4 1.4h2.8Z"/><path d="M7.4 11.6l4 7.2c1.8-.4 2.6-1.6 2.2-3.4l-.6-2.6h5.2a2 2 0 0 0 2-2.4l-1.2-5A2.4 2.4 0 0 0 16.6 3.8H7.4"/>',
  flag: '<path d="M5.6 21V3.8"/><path d="M5.6 4.6h11.8l-2.8 3.6 2.8 3.6H5.6"/>',
  store: '<path d="M4.4 8.8L6.2 4.2h11.6l1.8 4.6a2.6 2.6 0 0 1-5.1 0 2.6 2.6 0 0 1-5 0 2.6 2.6 0 0 1-5.1 0Z"/><path d="M6.6 11.2v7a1.8 1.8 0 0 0 1.8 1.8h7.2a1.8 1.8 0 0 0 1.8-1.8v-7"/><path d="M9.8 20v-3.2a2.2 2.2 0 0 1 4.4 0V20"/>',
  clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.4V12l3.4 2"/>',
  "warning-triangle": '<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
  "error-cross": '<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
  "chevron-down": '<path d="M6 9.5l6 6 6-6"/>',
  close: '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
  "spinner-arc": '<path d="M12 4.4A7.6 7.6 0 1 1 4.4 12"/>',
});
const FLIP = new Set(["flag", "tag"]);
const icon = (k, s = 16, cls = "") =>
  `<svg class="ic${FLIP.has(k) ? " flip" : ""}${cls ? " " + cls : ""}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" data-icon="${k}">${ICONS[k]}</svg>`;
/* bz-strings:begin */
const STRINGS = {
en: {
verifiedDelivery:"Verified delivery",counted:"Counted in the product rating.",
countedDelivered:"Delivered {date}. Counted in the product rating.",
notCounted:"Not counted in the product rating.",
notCountedDelivered:"Delivered {date}. Not counted in the product rating.",
orderedLine:"Ordered; delivery not verified. Not counted in the product rating.",
noneLine:"No verified order. Not counted in the product rating.",
verificationNotStated:"Verification not stated.",
incentiveDiscount:"Incentivised review: the reviewer received a discount for writing this review. Not counted in the product rating.",
incentiveGift:"Incentivised review: the reviewer received a gift for writing this review. Not counted in the product rating.",
incentiveFreeProduct:"Incentivised review: the reviewer received a free product for writing this review. Not counted in the product rating.",
incentiveContest:"Incentivised review: the reviewer entered a contest by writing this review. Not counted in the product rating.",
incentiveRefundOffered:"Incentivised review: the reviewer was offered a refund for writing this review. Not counted in the product rating.",
incentiveOther:"Incentivised review: the reviewer received a benefit for writing this review. Not counted in the product rating.",
incentiveDetail:"Incentivised review: {detail} Not counted in the product rating.",
affiliationSeller:"Affiliated review: written by the seller. Not counted in the product rating.",
affiliationStaff:"Affiliated review: written by marketplace staff. Not counted in the product rating.",
affiliationFamily:"Affiliated review: written by a family member of the seller. Not counted in the product rating.",
affiliationPaidCreator:"Affiliated review: written by a paid creator. Not counted in the product rating.",
affiliationBrand:"Affiliated review: written by the brand. Not counted in the product rating.",
nameWithheld:"Name withheld",
reviewBy:"Review by {author}, rated {rating} out of 5",
ratedAria:"Rated {rating} out of 5",
ratingWord1:"Poor",ratingWord2:"Fair",ratingWord3:"Good",
ratingWord4:"Very good",ratingWord5:"Excellent",
noWrittenReview:"No written review.",readMore:"Read more",showLess:"Show less",
edited:"Edited {date}.",
editedRating:"Edited {date}. Rating changed from {from} to {to}.",
variantPurchased:"Variant purchased: {label}.",
variantSeller:"Seller: {name}.",variantListing:"Listing: {label}.",
variantNotStated:"Variant not stated.",
variantMismatch:"Different variant from the one you have selected.",
photosHeader:"Buyer photos from this review ({count})",
photosHeaderUnverified:"Buyer photos from this review ({count}), delivery not verified.",
photoAria:"Buyer photo {n} of {total} from this review",
photoAriaTier:"Buyer photo {n} of {total} from this review, delivery not verified",
photoAriaAlt:"Buyer photo {n} of {total} from this review: {alt}",
photoAriaTierAlt:"Buyer photo {n} of {total} from this review, delivery not verified: {alt}",
photoFlagEdited:"Edited",photoFlagAiGenerated:"AI-generated",
photoFlagAiEnhanced:"AI-enhanced",
photoAriaFlagged:"{name}. {flags}.",
photoAriaUnavailable:"{name}, photo unavailable",
showAllPhotos:"Show all {total} buyer photos from this review",
morePhotos:"+{count}",
sellerResponse:"Seller response",responseFrom:"Response from {seller}",
responseEdited:"Edited {date}",
responseAfterEdit:"The review was edited after this response.",
responsePending:"Only you can see this response while it is checked.",
responseRemoved:"Your response was removed by moderation.",
helpful:"Helpful",notHelpful:"Not helpful",voteCount:"{label} ({count})",
voteAriaHelpful:"Mark this review helpful",
voteAriaHelpfulCount:"Mark this review helpful, {count} votes",
voteAriaHelpfulPressed:"Remove your helpful vote",
voteAriaHelpfulPressedCount:"Remove your helpful vote, {count} votes including yours",
voteAriaNotHelpful:"Mark this review not helpful",
voteAriaNotHelpfulCount:"Mark this review not helpful, {count} votes",
voteAriaNotHelpfulPressed:"Remove your not-helpful vote",
voteAriaNotHelpfulPressedCount:"Remove your not-helpful vote, {count} votes including yours",
saving:"Saving...",voteFailed:"Your vote was not saved. Try again.",
reportFailed:"Your report was not saved. Try again.",
ownVote:"You cannot vote on your own review",
sellerVote:"Sellers cannot vote on reviews of their own products",
signInVote:"Sign in to vote",
unpublishedVote:"Voting opens when the review is published.",
report:"Report",reported:"Reported",
reportReview:"Report this review",
withdrawReport:"Withdraw your report on this review",
reportResponse:"Report this seller response",
withdrawReportResponse:"Withdraw your report on this seller response",
editReview:"Edit",deleteReview:"Delete",
editReviewAria:"Edit your review",deleteReviewAria:"Delete your review",
pendingBanner:"Only you can see this review while it is checked. It is not counted in the product rating yet.",
heldBanner:"This review is held for a closer check. Only you can see it. It is not counted in the product rating yet.",
moderatorBanner:"Moderation state: {state}.",
moderatorBannerReason:"Moderation state: {state}. Reason category: {reason}.",
removedTombstone:"A review was removed by moderation on {date}.",
removedTombstonePlain:"A review was removed by moderation.",
removedReason:"Reason: {reason}.",
reasonSpam:"spam",reasonAbuse:"abuse",
reasonPersonalInformation:"personal information",
reasonOffTopic:"off-topic",reasonPolicy:"policy",
duplicateTombstone:"This review was merged with another review by the same buyer.",
supersededTombstone:"Replaced by a newer review from this buyer on {date}.",
supersededPlain:"Replaced by a newer review from this buyer.",
canonicalAction:"See the kept review",
showRemoved:"Show your removed review",hideRemoved:"Hide your removed review",
unavailableTitle:"Review unavailable",
unavailableBody:"This review is unavailable right now.",
loadingText:"Loading review.",
announceVoteSaved:"Helpful vote saved. {count} helpful votes.",
announceVoteSavedPlain:"Helpful vote saved.",
announceVoteWithdrawn:"Helpful vote withdrawn. {count} helpful votes.",
announceVoteWithdrawnPlain:"Helpful vote withdrawn.",
announceNotHelpfulSaved:"Not-helpful vote saved. {count} not-helpful votes.",
announceNotHelpfulSavedPlain:"Not-helpful vote saved.",
announceNotHelpfulWithdrawn:"Not-helpful vote withdrawn. {count} not-helpful votes.",
announceNotHelpfulWithdrawnPlain:"Not-helpful vote withdrawn.",
announceReportSaved:"Report saved.",
announceReportWithdrawn:"Report withdrawn.",
dateAria:"{date}",relativeDate:"{date} ({relative})",justNow:"just now",
minuteOne:"{count} minute ago",minuteOther:"{count} minutes ago",
hourOne:"{count} hour ago",hourOther:"{count} hours ago",
dayOne:"{count} day ago",dayOther:"{count} days ago",
},
bn: {
verifiedDelivery:"যাচাইকৃত ডেলিভারি",counted:"পণ্যের রেটিংয়ে গণনা করা হয়েছে।",
countedDelivered:"ডেলিভারি {date}। পণ্যের রেটিংয়ে গণনা করা হয়েছে।",
notCounted:"পণ্যের রেটিংয়ে গণনা করা হয়নি।",
notCountedDelivered:"ডেলিভারি {date}। পণ্যের রেটিংয়ে গণনা করা হয়নি।",
orderedLine:"অর্ডার করা হয়েছে; ডেলিভারি যাচাই হয়নি। পণ্যের রেটিংয়ে গণনা করা হয়নি।",
noneLine:"যাচাইকৃত অর্ডার নেই। পণ্যের রেটিংয়ে গণনা করা হয়নি।",
verificationNotStated:"যাচাইয়ের তথ্য উল্লেখ নেই।",
incentiveDiscount:"প্রণোদিত রিভিউ: রিভিউটি লেখার জন্য রিভিউয়ার ছাড় পেয়েছেন। পণ্যের রেটিংয়ে গণনা করা হয়নি।",
incentiveGift:"প্রণোদিত রিভিউ: রিভিউটি লেখার জন্য রিভিউয়ার উপহার পেয়েছেন। পণ্যের রেটিংয়ে গণনা করা হয়নি।",
incentiveFreeProduct:"প্রণোদিত রিভিউ: রিভিউটি লেখার জন্য রিভিউয়ার বিনামূল্যে পণ্য পেয়েছেন। পণ্যের রেটিংয়ে গণনা করা হয়নি।",
incentiveContest:"প্রণোদিত রিভিউ: রিভিউটি লিখে রিভিউয়ার একটি প্রতিযোগিতায় অংশ নিয়েছেন। পণ্যের রেটিংয়ে গণনা করা হয়নি।",
incentiveRefundOffered:"প্রণোদিত রিভিউ: রিভিউটি লেখার জন্য রিভিউয়ারকে ফেরতের প্রস্তাব দেওয়া হয়েছিল। পণ্যের রেটিংয়ে গণনা করা হয়নি।",
incentiveOther:"প্রণোদিত রিভিউ: রিভিউটি লেখার জন্য রিভিউয়ার সুবিধা পেয়েছেন। পণ্যের রেটিংয়ে গণনা করা হয়নি।",
incentiveDetail:"প্রণোদিত রিভিউ: {detail} পণ্যের রেটিংয়ে গণনা করা হয়নি।",
affiliationSeller:"সংশ্লিষ্ট রিভিউ: বিক্রেতার লেখা। পণ্যের রেটিংয়ে গণনা করা হয়নি।",
affiliationStaff:"সংশ্লিষ্ট রিভিউ: মার্কেটপ্লেস কর্মীর লেখা। পণ্যের রেটিংয়ে গণনা করা হয়নি।",
affiliationFamily:"সংশ্লিষ্ট রিভিউ: বিক্রেতার পরিবারের সদস্যের লেখা। পণ্যের রেটিংয়ে গণনা করা হয়নি।",
affiliationPaidCreator:"সংশ্লিষ্ট রিভিউ: অর্থপ্রাপ্ত নির্মাতার লেখা। পণ্যের রেটিংয়ে গণনা করা হয়নি।",
affiliationBrand:"সংশ্লিষ্ট রিভিউ: ব্র্যান্ডের লেখা। পণ্যের রেটিংয়ে গণনা করা হয়নি।",
nameWithheld:"নাম গোপন রাখা হয়েছে",
reviewBy:"{author}-এর রিভিউ, রেটিং ৫-এর মধ্যে {rating}",
ratedAria:"রেটিং ৫-এর মধ্যে {rating}",
ratingWord1:"খারাপ",ratingWord2:"মোটামুটি",ratingWord3:"ভালো",
ratingWord4:"খুব ভালো",ratingWord5:"চমৎকার",
noWrittenReview:"লিখিত রিভিউ নেই।",readMore:"আরও পড়ুন",showLess:"কম দেখান",
edited:"সম্পাদিত {date}।",
editedRating:"সম্পাদিত {date}। রেটিং {from} থেকে {to} হয়েছে।",
variantPurchased:"কেনা ভ্যারিয়েন্ট: {label}।",
variantSeller:"বিক্রেতা: {name}।",variantListing:"তালিকা: {label}।",
variantNotStated:"ভ্যারিয়েন্ট উল্লেখ নেই।",
variantMismatch:"আপনার নির্বাচিত ভ্যারিয়েন্ট থেকে আলাদা।",
photosHeader:"এই রিভিউ থেকে ক্রেতার ছবি ({count})",
photosHeaderUnverified:"এই রিভিউ থেকে ক্রেতার ছবি ({count}), ডেলিভারি যাচাই হয়নি।",
photoAria:"এই রিভিউ থেকে ক্রেতার ছবি {total}-এর মধ্যে {n}",
photoAriaTier:"এই রিভিউ থেকে ক্রেতার ছবি {total}-এর মধ্যে {n}, ডেলিভারি যাচাই হয়নি",
photoAriaAlt:"এই রিভিউ থেকে ক্রেতার ছবি {total}-এর মধ্যে {n}: {alt}",
photoAriaTierAlt:"এই রিভিউ থেকে ক্রেতার ছবি {total}-এর মধ্যে {n}, ডেলিভারি যাচাই হয়নি: {alt}",
photoFlagEdited:"সম্পাদিত",photoFlagAiGenerated:"এআই-তৈরি",
photoFlagAiEnhanced:"এআই-উন্নত",
photoAriaFlagged:"{name}, {flags}",
photoAriaUnavailable:"{name}, ছবি পাওয়া যাচ্ছে না",
showAllPhotos:"এই রিভিউ থেকে ক্রেতার সব {total}টি ছবি দেখান",
morePhotos:"+{count}",
sellerResponse:"বিক্রেতার উত্তর",responseFrom:"{seller}-এর উত্তর",
responseEdited:"সম্পাদিত {date}",
responseAfterEdit:"এই উত্তরের পরে রিভিউটি সম্পাদিত হয়েছে।",
responsePending:"যাচাই চলাকালীন শুধু আপনিই এই উত্তরটি দেখতে পারবেন।",
responseRemoved:"মডারেশন আপনার উত্তরটি সরিয়ে দিয়েছে।",
helpful:"সহায়ক",notHelpful:"সহায়ক নয়",voteCount:"{label} ({count})",
voteAriaHelpful:"এই রিভিউটিকে সহায়ক হিসেবে চিহ্নিত করুন",
voteAriaHelpfulCount:"এই রিভিউটিকে সহায়ক হিসেবে চিহ্নিত করুন, {count}টি ভোট",
voteAriaHelpfulPressed:"আপনার সহায়ক ভোট সরান",
voteAriaHelpfulPressedCount:"আপনার সহায়ক ভোট সরান, আপনারসহ {count}টি ভোট",
voteAriaNotHelpful:"এই রিভিউটিকে সহায়ক নয় হিসেবে চিহ্নিত করুন",
voteAriaNotHelpfulCount:"এই রিভিউটিকে সহায়ক নয় হিসেবে চিহ্নিত করুন, {count}টি ভোট",
voteAriaNotHelpfulPressed:"আপনার সহায়ক নয় ভোট সরান",
voteAriaNotHelpfulPressedCount:"আপনার সহায়ক নয় ভোট সরান, আপনারসহ {count}টি ভোট",
saving:"সংরক্ষণ হচ্ছে...",voteFailed:"আপনার ভোট সংরক্ষিত হয়নি। আবার চেষ্টা করুন।",
reportFailed:"আপনার রিপোর্ট সংরক্ষিত হয়নি। আবার চেষ্টা করুন।",
ownVote:"নিজের রিভিউতে ভোট দিতে পারবেন না",
sellerVote:"বিক্রেতারা নিজের পণ্যের রিভিউতে ভোট দিতে পারবেন না",
signInVote:"ভোট দিতে সাইন ইন করুন",
unpublishedVote:"রিভিউ প্রকাশিত হলে ভোট খুলবে।",
report:"রিপোর্ট",reported:"রিপোর্ট করা হয়েছে",
reportReview:"এই রিভিউটি রিপোর্ট করুন",
withdrawReport:"এই রিভিউতে আপনার রিপোর্ট প্রত্যাহার করুন",
reportResponse:"বিক্রেতার এই উত্তরটি রিপোর্ট করুন",
withdrawReportResponse:"বিক্রেতার এই উত্তরে আপনার রিপোর্ট প্রত্যাহার করুন",
editReview:"সম্পাদনা",deleteReview:"মুছুন",
editReviewAria:"আপনার রিভিউ সম্পাদনা করুন",deleteReviewAria:"আপনার রিভিউ মুছুন",
pendingBanner:"যাচাই চলাকালীন শুধু আপনিই এই রিভিউটি দেখতে পারবেন। এটি এখনো পণ্যের রেটিংয়ে গণনা করা হয়নি।",
heldBanner:"এই রিভিউটি ঘনিষ্ঠ যাচাইয়ের জন্য আটকে রাখা হয়েছে। শুধু আপনিই এটি দেখতে পারবেন। এটি এখনো পণ্যের রেটিংয়ে গণনা করা হয়নি।",
moderatorBanner:"মডারেশনের অবস্থা: {state}।",
moderatorBannerReason:"মডারেশনের অবস্থা: {state}। কারণের ধরন: {reason}।",
removedTombstone:"{date} তারিখে মডারেশন একটি রিভিউ সরিয়ে দিয়েছে।",
removedTombstonePlain:"মডারেশন একটি রিভিউ সরিয়ে দিয়েছে।",
removedReason:"কারণ: {reason}।",
reasonSpam:"স্প্যাম",reasonAbuse:"অপব্যবহার",
reasonPersonalInformation:"ব্যক্তিগত তথ্য",
reasonOffTopic:"বিষয়বহির্ভূত",reasonPolicy:"নীতি",
duplicateTombstone:"এই রিভিউটি একই ক্রেতার অন্য রিভিউয়ের সঙ্গে মিশিয়ে দেওয়া হয়েছে।",
supersededTombstone:"{date} তারিখে এই ক্রেতার নতুন রিভিউ দ্বারা প্রতিস্থাপিত।",
supersededPlain:"এই ক্রেতার নতুন রিভিউ দ্বারা প্রতিস্থাপিত।",
canonicalAction:"রাখা রিভিউটি দেখুন",
showRemoved:"আপনার সরানো রিভিউ দেখান",hideRemoved:"আপনার সরানো রিভিউ লুকান",
unavailableTitle:"রিভিউ পাওয়া যাচ্ছে না",
unavailableBody:"এই রিভিউটি এখন পাওয়া যাচ্ছে না।",
loadingText:"রিভিউ লোড হচ্ছে।",
announceVoteSaved:"সহায়ক ভোট সংরক্ষিত। {count}টি সহায়ক ভোট।",
announceVoteSavedPlain:"সহায়ক ভোট সংরক্ষিত।",
announceVoteWithdrawn:"সহায়ক ভোট প্রত্যাহার করা হয়েছে। {count}টি সহায়ক ভোট।",
announceVoteWithdrawnPlain:"সহায়ক ভোট প্রত্যাহার করা হয়েছে।",
announceNotHelpfulSaved:"সহায়ক নয় ভোট সংরক্ষিত। {count}টি সহায়ক নয় ভোট।",
announceNotHelpfulSavedPlain:"সহায়ক নয় ভোট সংরক্ষিত।",
announceNotHelpfulWithdrawn:"সহায়ক নয় ভোট প্রত্যাহার করা হয়েছে। {count}টি সহায়ক নয় ভোট।",
announceNotHelpfulWithdrawnPlain:"সহায়ক নয় ভোট প্রত্যাহার করা হয়েছে।",
announceReportSaved:"রিপোর্ট সংরক্ষিত।",
announceReportWithdrawn:"রিপোর্ট প্রত্যাহার করা হয়েছে।",
dateAria:"{date}",relativeDate:"{date} ({relative})",justNow:"এইমাত্র",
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
const urlOk = (h) => {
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
   fallbacks carrying canonical colour-light/colour-dark-cvd values.
   Raw hex lives only here. Known limit: explicit theme does not
   override host-set --bz-* tokens on ancestors. */
const CSS = `:host{color-scheme:light;display:block;container-type:inline-size;container-name:bz-card;
--_surface:var(--bz-surface,light-dark(#FFFDF7,#1E1C1A));
--_muted:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));
--_inset:var(--bz-surface-inset,light-dark(#EAE0C9,#0F0E0C));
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
--_danger-tint:var(--bz-danger-tint,light-dark(#F9E3DE,#4E251E));
--_accent:var(--bz-accent,light-dark(#F0A202,#FFC31F));
--_star-stroke:var(--bz-star-stroke,light-dark(#8A5A00,#BC770F));
--_focus-inner:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));
--_focus-ring:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;
--_sp1:var(--bz-space-1,0.125rem);--_sp2:var(--bz-space-2,0.25rem);--_sp3:var(--bz-space-3,0.375rem);--_sp4:var(--bz-space-4,0.5rem);
--_sp5:var(--bz-space-5,0.75rem);--_sp6:var(--bz-space-6,1rem);
--_r-sm:var(--bz-radius-sm,8px);--_r-md:var(--bz-radius-md,12px);
--_r-lg:var(--bz-radius-lg,16px);--_r-pill:var(--bz-radius-pill,999px);
--_r-round:var(--bz-radius-round,50%);--_ctl:var(--bz-control-h-min,max(44px,2.75rem));
--_d1:var(--bz-duration-1,120ms);--_d2:var(--bz-duration-2,180ms);
--_ease:var(--bz-ease-standard,cubic-bezier(.4,0,.2,1));
--_spin:var(--bz-period-spinner,900ms);
font-family:var(--_font);color:var(--_text);letter-spacing:0}
:host([theme="dark"]){color-scheme:dark}:host([theme="light"]){color-scheme:light}
@media(prefers-color-scheme:dark){:host(:not([theme="light"])){color-scheme:dark}}
@media(prefers-reduced-motion:reduce){:host{--_d1:0ms;--_d2:0ms}.spin{animation:none}.readmore .ic,article,.pill{transition:none}}
:host([motion="reduce"]){--_d1:0ms;--_d2:0ms}:host([motion="reduce"]) .spin{animation:none}
*{box-sizing:border-box}[hidden]{display:none!important}
article{background:var(--_surface);border:1px solid var(--_border);border-radius:var(--_r-lg);padding:var(--_sp6);transition:border-color var(--_d1) var(--_ease)}
@media(hover:hover) and (pointer:fine){article:hover{border-color:var(--_border-strong)}}
button,a.act{font:inherit;cursor:pointer}
:focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.ic{flex:none;display:block}.ic.flip:dir(rtl){transform:scaleX(-1)}
.spin{display:inline-flex;animation:bzspin var(--_spin) linear infinite}article.paused .spin{animation-play-state:paused}
@keyframes bzspin{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:reduce){.spin{animation:none}}
:host([motion="reduce"]) .spin{animation:none}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.band{border-radius:var(--_r-md);padding:var(--_sp4) var(--_sp5);min-height:36px;font-size:0.875rem;line-height:1.55;background:var(--_warning-tint);color:var(--_text);margin-block-end:var(--_sp5);overflow-wrap:anywhere}
.band .row,.banner .row{display:flex;gap:var(--_sp4);align-items:flex-start}
.band .row+.row{margin-block-start:var(--_sp2)}
.band .ic{color:var(--_warning-text);margin-block-start:var(--_sp1)}
.banner{border-radius:var(--_r-md);padding:var(--_sp4) var(--_sp5);min-height:36px;font-size:0.875rem;line-height:1.55;background:var(--_inset);color:var(--_text);margin-block-end:var(--_sp5);overflow-wrap:anywhere}
.banner.held{background:var(--_warning-tint)}.banner.held .ic{color:var(--_warning-text)}
.author{display:flex;gap:var(--_sp5);align-items:flex-start;flex-wrap:wrap;min-height:40px}
.avatar{flex:none;width:40px;height:40px;border-radius:var(--_r-round);background:var(--_muted);color:var(--_primary-text);display:grid;place-items:center;font-size:1rem;font-weight:700;border:1px solid var(--_border);overflow:hidden;position:relative}
.avatar img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.who{flex:1;min-width:140px}
.name{font-size:0.9375rem;font-weight:700;line-height:1.45;overflow-wrap:anywhere}
.meta{font-size:0.8125rem;line-height:1.55;color:var(--_text-muted);margin:var(--_sp1) 0 0;overflow-wrap:anywhere}
.verify{margin-inline-start:auto;text-align:end;max-width:100%}
.chip{display:inline-flex;gap:var(--_sp3);align-items:center;min-height:24px;padding:var(--_sp1) var(--_sp4);border-radius:var(--_r-pill);background:var(--_primary-soft);color:var(--_primary-text);font-size:0.8125rem;font-weight:600;line-height:1.5}
.counted{font-size:0.8125rem;line-height:1.55;color:var(--_text-muted);margin:var(--_sp2) 0 0}
.notcounted{font-size:0.8125rem;line-height:1.55;color:var(--_text);margin:0;max-width:34ch}
.rating{display:flex;align-items:center;gap:var(--_sp4);margin-block-start:var(--_sp5);min-height:24px;flex-wrap:wrap}
.stars{display:inline-flex;gap:var(--_sp1)}
.stars .f{color:var(--_accent)}.stars .f path{stroke:var(--_star-stroke)}
.stars .e{color:var(--_border-strong)}
.numeral{font-size:0.9375rem;font-weight:700;font-variant-numeric:tabular-nums}
.word{font-size:0.875rem;color:var(--_text-muted)}
h3,h4,h5{margin:var(--_sp4) 0 0;font-size:1rem;line-height:1.45;font-weight:700;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.body{margin-block-start:var(--_sp4);font-size:0.9375rem;line-height:1.6;overflow-wrap:anywhere}
:lang(bn) .body{line-height:1.7}
.body p{margin:0}.body p+p{margin-block-start:var(--_sp4)}
.body.clamp{display:-webkit-box;-webkit-line-clamp:6;-webkit-box-orient:vertical;overflow:hidden}
@container bz-card (min-width:720px){.body.clamp{-webkit-line-clamp:8}}
.absent{font-size:0.875rem;color:var(--_text-muted);margin:var(--_sp4) 0 0}
.readmore{display:inline-flex;align-items:center;gap:var(--_sp3);min-height:var(--_ctl);min-width:44px;border:0;background:none;color:var(--_primary-text);font-size:0.875rem;font-weight:600;padding:0 var(--_sp3);text-decoration:underline;text-decoration-color:var(--_primary)}
.readmore .ic{transition:transform var(--_d2) var(--_ease)}
.readmore[aria-expanded="true"] .ic{transform:rotate(180deg)}
.edited{display:flex;gap:var(--_sp3);align-items:flex-start;font-size:0.8125rem;line-height:1.55;color:var(--_text-muted);margin-block-start:var(--_sp4)}
.variant{font-size:0.8125rem;line-height:1.55;margin-block-start:var(--_sp5);overflow-wrap:anywhere}
.variant.reserve{min-height:18px}
.variant .lab{color:var(--_text-muted)}.variant bdi{color:var(--_text)}
.mismatch{display:flex;gap:var(--_sp3);align-items:flex-start;font-size:0.8125rem;line-height:1.55;color:var(--_text);margin-block-start:var(--_sp2)}
.mismatch .ic{color:var(--_warning-text)}
.photos{margin-block-start:var(--_sp5)}
.phead{display:flex;gap:var(--_sp3);align-items:center;font-size:0.8125rem;line-height:1.55;color:var(--_text-muted);margin:0}
.strip{display:flex;gap:var(--_sp4);overflow-x:auto;padding-block:var(--_sp3);scroll-snap-type:x proximity}
.strip.fade{mask-image:linear-gradient(to right,black calc(100% - 24px),transparent)}
.strip.fade:dir(rtl){mask-image:linear-gradient(to left,black calc(100% - 24px),transparent)}
.thumb{flex:none;width:72px;padding:0;border:1px solid var(--_border-strong);border-radius:var(--_r-sm);background:var(--_muted);color:var(--_text);scroll-snap-align:start;display:flex;flex-direction:column;overflow:hidden}
.thumb .ph{width:72px;height:72px;display:grid;place-items:center;color:var(--_text-muted)}
.thumb img{width:72px;height:72px;object-fit:cover;display:block}
.thumb .cap{min-height:18px;font-size:0.75rem;line-height:1.125rem;background:var(--_muted);color:var(--_text);padding-inline:var(--_sp2);text-align:center}
.thumb.more{align-items:center;justify-content:center;font-size:0.9375rem;font-weight:700;font-variant-numeric:tabular-nums;min-height:72px}
.strip.has-cap .thumb.more{min-height:90px}
.response{background:var(--_inset);border-radius:var(--_r-md);padding:var(--_sp5);margin-block-start:var(--_sp5)}
.rhead{display:flex;gap:var(--_sp4);align-items:flex-start;flex-wrap:wrap}
.rname{font-size:0.9375rem;font-weight:700;overflow-wrap:anywhere}
.rrole{font-size:0.8125rem;color:var(--_text-muted);line-height:1.55}
.rbody{font-size:0.875rem;line-height:1.6;margin-block-start:var(--_sp4);overflow-wrap:anywhere}
.rbody p{margin:0}.rbody p+p{margin-block-start:var(--_sp4)}
.rbody.clamp{display:-webkit-box;-webkit-line-clamp:6;-webkit-box-orient:vertical;overflow:hidden}
.rnote{font-size:0.8125rem;line-height:1.55;color:var(--_text-muted);margin:var(--_sp4) 0 0}
.rbanner{display:flex;gap:var(--_sp4);align-items:flex-start;font-size:0.875rem;line-height:1.55;margin-block-end:var(--_sp4)}
.helpful{display:flex;flex-wrap:wrap;gap:var(--_sp4);align-items:center;border-block-start:1px solid var(--_border);margin-block-start:var(--_sp6);padding-block-start:var(--_sp5);min-height:var(--_ctl)}
.helpful .spacer{flex:1}
.pill{display:inline-flex;align-items:center;gap:var(--_sp4);min-height:var(--_ctl);min-width:44px;padding:0 calc(var(--_sp5) + var(--_sp1));border:1px solid var(--_border-strong);border-radius:var(--_r-pill);background:var(--_surface);color:var(--_text);font-size:0.875rem;font-weight:600;font-variant-numeric:tabular-nums;transition:border-color var(--_d1) var(--_ease)}
.pill[aria-pressed="true"]{background:var(--_primary-soft);box-shadow:inset 0 0 0 2px var(--_primary);font-weight:700}
.pill[aria-disabled="true"]{background:var(--_muted);color:var(--_text-muted);cursor:not-allowed}
.ghost{display:inline-flex;align-items:center;gap:var(--_sp3);min-height:var(--_ctl);min-width:44px;padding:0 var(--_sp5);border:0;border-radius:var(--_r-sm);background:none;color:var(--_text-muted);font-size:0.875rem;font-weight:500}
.ghost[aria-pressed="true"]{color:var(--_text);font-weight:700;box-shadow:inset 0 0 0 2px var(--_primary)}
.ghost[aria-disabled="true"]{cursor:not-allowed}
.act{display:inline-flex;align-items:center;gap:var(--_sp3);min-height:var(--_ctl);padding:0 var(--_sp5);border:1px solid var(--_border-strong);border-radius:var(--_r-pill);background:var(--_surface);color:var(--_primary-text);font-size:0.875rem;font-weight:600}
.reason,.err{font-size:0.8125rem;line-height:1.55;color:var(--_text-muted);margin:var(--_sp4) 0 0}
.err{display:flex;gap:var(--_sp3);align-items:flex-start;color:var(--_danger-text)}
.tomb{font-size:0.875rem;line-height:1.6;margin:0;overflow-wrap:anywhere}
.tomb .ic{display:inline-block;vertical-align:-3px;margin-inline-end:var(--_sp3)}
.tombacts{display:flex;flex-wrap:wrap;gap:var(--_sp4);margin-block-start:var(--_sp5)}
.unavail{background:var(--_danger-tint);border-radius:var(--_r-lg);padding:var(--_sp6);display:flex;gap:var(--_sp4);align-items:flex-start;font-size:0.875rem;line-height:1.6}
.unavail .ic{color:var(--_danger-text);margin-block-start:var(--_sp1)}
.unavail strong{color:var(--_danger-text)}
slot{display:block}
.skel{background:var(--_inset);border-radius:var(--_r-sm)}
.skelrow{display:flex;gap:var(--_sp5);align-items:center}
@container bz-card (max-width:359px){
article{padding:var(--_sp6) var(--_sp5)}
.verify{flex-basis:100%;margin-inline-start:0;text-align:start}
.notcounted{max-width:none}}
@media print{.band,.banner{break-inside:avoid}}
@media(forced-colors:active){
article,.response,.band,.banner,.chip,.thumb,.avatar{background:Canvas;color:CanvasText;border:1px solid CanvasText}
.band,.banner.held{border-inline-start:3px solid CanvasText}
.pill,.ghost,.act,.readmore{background:ButtonFace;color:ButtonText;border:1px solid ButtonText}
.pill[aria-pressed="true"],.ghost[aria-pressed="true"]{outline:2px solid Highlight;outline-offset:2px;font-weight:700;box-shadow:none}
.pill[aria-disabled="true"]{color:GrayText}
.stars .f{color:CanvasText}.stars .f path{stroke:CanvasText}
.stars .e{color:CanvasText}
.thumb .cap{background:Canvas;color:CanvasText}
:focus-visible{outline:3px solid Highlight;box-shadow:none}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
/* Design variants: article[data-variant] marker; default above
   unchanged. Chrome only; slotted content keeps own design. */
article.dv{--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-sand-deep:#FFD9B8;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-clay-mid:#FFE3CF;--_v-mint:#E8F7EE;--_v-rose-soft:#FDE8EC;--_v-mint-deep:#BFE0D6;--_v-amber-dark:#E08A00;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;--_v-amber-soft:#FFE3B3;--_v-teal-soft:#C7F0EA;--_v-peach-soft:#FFD9C7;--_v-gold-pale:#FFF3CF;--_v-gold2:#FFE0A1;--_v-gold3:#F7C65C;--_v-sand:#FFE7CF;--_accent:var(--bz-accent,#F0A202);
position:relative;padding:var(--_sp6);box-shadow:0 20px 44px color-mix(in srgb,var(--_v-ink) 24%,transparent);transition:opacity var(--_d2) var(--_ease)}
article.dv .avatar{width:48px;height:48px;font-size:1.125rem}
article.dv .name{font-size:1rem;font-weight:800;letter-spacing:-.01em}
article.dv .chip{padding:var(--_sp2) var(--_sp4);font-size:.8125rem;font-weight:800}
article.dv .notcounted{color:inherit;font-weight:700}
article.dv .numeral{font-size:1.25rem;font-weight:900}
article.dv .word{text-transform:uppercase;letter-spacing:.09em;font-size:.75rem;font-weight:800}
article.dv .stars .f{color:var(--_accent)}
article.dv .stars .f path{stroke:var(--_v-amber-dark)}
article.dv .stars .e{color:inherit;opacity:.38}
article.dv h3,article.dv h4,article.dv h5{font-size:1.3125rem;line-height:1.28;letter-spacing:-.025em;font-weight:800}
article.dv .body{font-size:1rem;line-height:1.65}
article.dv .band,article.dv .banner{border-radius:14px}
article.dv .band .ic,article.dv .mismatch .ic{color:var(--_v-red)}
article.dv .mismatch,article.dv .variant bdi{color:inherit}
article.dv .response{border-radius:18px}
article.dv .thumb{border-radius:14px}
article.dv .thumb .ph{color:inherit;opacity:.65}
article.dv .pill,article.dv .act{font-weight:800;transition:transform var(--_d1) var(--_ease),opacity var(--_d1) var(--_ease)}
article.dv .ghost,article.dv .readmore,article.dv .thumb{transition:transform var(--_d1) var(--_ease),opacity var(--_d1) var(--_ease)}
article.dv .pill:active:not([aria-disabled="true"]),article.dv .act:active:not([aria-disabled="true"]),article.dv .ghost:active:not([aria-disabled="true"]),article.dv .thumb:active:not([aria-disabled="true"]){transform:scale(.98)}
article.dv .pill[aria-disabled="true"],article.dv .ghost[aria-disabled="true"]{opacity:.55}
article.dv .err{color:var(--_v-red)}
article.dv .unavail{background:var(--_v-rose-soft);color:var(--_v-ink)}
article.dv .unavail strong,article.dv .unavail .ic{color:var(--_v-red)}
article.dv :focus-visible{outline:3px solid var(--_v-ink);outline-offset:2px;box-shadow:0 0 0 5px var(--_v-gold-soft)}
@media(hover:hover) and (pointer:fine){article.dv .pill:hover:not([aria-disabled="true"]),article.dv .act:hover:not([aria-disabled="true"]){opacity:.92}}
article.dv-loud-bazaar{background:var(--_v-cream);color:var(--_v-ink);border:2px solid var(--_v-green-dark);border-radius:36px 36px 20px 20px;box-shadow:0 18px 38px color-mix(in srgb,var(--_v-marigold) 42%,transparent)}
article.dv-loud-bazaar .avatar{border-radius:24px 24px 12px 12px;background:linear-gradient(180deg,var(--_v-mint-deep),var(--_v-mint));border:2px solid var(--_v-green-dark);color:var(--_v-green-dark)}
article.dv-loud-bazaar .chip{background:var(--_v-green);color:var(--_v-cream);border-radius:999px}
article.dv-loud-bazaar .meta,article.dv-loud-bazaar .counted,article.dv-loud-bazaar .edited,article.dv-loud-bazaar .variant .lab,article.dv-loud-bazaar .phead,article.dv-loud-bazaar .rrole,article.dv-loud-bazaar .rnote,article.dv-loud-bazaar .reason,article.dv-loud-bazaar .absent{color:color-mix(in srgb,var(--_v-ink) 70%,var(--_v-cream))}
article.dv-loud-bazaar .rating{background:var(--_v-gold-soft);border:2px dashed var(--_v-marigold);border-radius:999px;padding:var(--_sp3) var(--_sp5);width:fit-content;max-width:100%}
article.dv-loud-bazaar .word{color:var(--_v-red)}
article.dv-loud-bazaar h3,article.dv-loud-bazaar h4,article.dv-loud-bazaar h5{color:var(--_v-green-dark)}
article.dv-loud-bazaar .band{background:var(--_v-marigold);color:var(--_v-ink);border:2px solid var(--_v-amber-dark)}
article.dv-loud-bazaar .banner{background:var(--_v-mint-deep);color:var(--_v-ink)}
article.dv-loud-bazaar .response{background:var(--_v-gold-soft);border:2px dashed var(--_v-marigold);border-radius:22px 22px 14px 14px}
article.dv-loud-bazaar .rname{color:var(--_v-green-dark)}
article.dv-loud-bazaar .thumb{border:2px solid var(--_v-gold3);border-radius:18px 18px 10px 10px;background:var(--_v-paper);color:var(--_v-ink)}
article.dv-loud-bazaar .thumb .cap{background:var(--_v-gold-soft);color:var(--_v-ink)}
article.dv-loud-bazaar .thumb.more{background:var(--_v-marigold);color:var(--_v-ink)}
article.dv-loud-bazaar .helpful{border-block-start:2px dashed var(--_v-marigold)}
article.dv-loud-bazaar .pill{background:var(--_v-paper);border:2px solid var(--_v-green-dark);color:var(--_v-ink)}
article.dv-loud-bazaar .pill[aria-pressed="true"],article.dv-loud-bazaar .ghost[aria-pressed="true"]{background:var(--_v-green-dark);color:var(--_v-cream);box-shadow:inset 0 0 0 2px var(--_v-marigold)}
article.dv-loud-bazaar .ghost{color:var(--_v-red);font-weight:700}
article.dv-loud-bazaar .act{background:var(--_v-marigold);border:2px solid var(--_v-ink);color:var(--_v-ink)}
article.dv-loud-bazaar .readmore{color:var(--_v-green-dark);text-decoration-color:var(--_v-marigold)}
article.dv-loud-bazaar .skel{background:var(--_v-mint-deep)}
article.dv-premium-river{background:linear-gradient(155deg,var(--_v-green-dark),color-mix(in srgb,var(--_v-green-dark) 48%,var(--_v-night)) 58%,var(--_v-night));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-gold) 55%,transparent);border-radius:10px;box-shadow:0 24px 48px color-mix(in srgb,var(--_v-night) 55%,transparent)}
article.dv-premium-river .avatar{border-radius:50%;background:radial-gradient(circle at 38% 32%,var(--_v-gold3),var(--_v-gold) 58%,var(--_v-amber-dark));border:1px solid var(--_v-gold);color:var(--_v-night);font-family:serif}
article.dv-premium-river .name,article.dv-premium-river .rname{font-family:serif;font-weight:500;font-size:1.0625rem}
article.dv-premium-river .chip{background:transparent;border:1px solid var(--_v-gold);color:var(--_v-gold);border-radius:999px;text-transform:uppercase;letter-spacing:.12em;font-size:.6875rem}
article.dv-premium-river .meta,article.dv-premium-river .counted,article.dv-premium-river .edited,article.dv-premium-river .variant .lab,article.dv-premium-river .phead,article.dv-premium-river .rrole,article.dv-premium-river .rnote,article.dv-premium-river .reason,article.dv-premium-river .absent{color:color-mix(in srgb,var(--_v-cream) 76%,var(--_v-green-dark))}
article.dv-premium-river .notcounted{color:var(--_v-gold2)}
article.dv-premium-river .stars .f{color:var(--_v-gold)}
article.dv-premium-river .numeral{font-family:serif;font-weight:500;font-size:1.375rem;color:var(--_v-gold)}
article.dv-premium-river .word{color:var(--_v-gold);letter-spacing:.16em}
article.dv-premium-river h3,article.dv-premium-river h4,article.dv-premium-river h5{font-family:serif;font-weight:500;font-size:1.5rem;letter-spacing:0}
article.dv-premium-river .body{font-family:serif;font-size:1.0625rem;line-height:1.7}
article.dv-premium-river .band{background:var(--_v-gold2);color:var(--_v-ink);border-inline-start:4px solid var(--_v-gold);border-radius:4px}
article.dv-premium-river .banner{background:color-mix(in srgb,var(--_v-cream) 8%,transparent);color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-gold) 40%,transparent);border-radius:4px}
article.dv-premium-river .response{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_v-gold) 36%,transparent);border-radius:6px}
article.dv-premium-river .thumb{border:1px solid color-mix(in srgb,var(--_v-gold) 45%,transparent);border-radius:6px;background:color-mix(in srgb,var(--_v-cream) 8%,transparent);color:var(--_v-cream)}
article.dv-premium-river .thumb .cap{background:var(--_v-night);color:var(--_v-gold2)}
article.dv-premium-river .thumb.more{background:transparent;color:var(--_v-gold)}
article.dv-premium-river .helpful{border-block-start:1px solid color-mix(in srgb,var(--_v-gold) 36%,transparent)}
article.dv-premium-river .pill{background:transparent;border:1px solid color-mix(in srgb,var(--_v-gold) 55%,transparent);color:var(--_v-cream);text-transform:uppercase;letter-spacing:.08em;font-size:.8125rem}
article.dv-premium-river .pill[aria-pressed="true"],article.dv-premium-river .ghost[aria-pressed="true"]{background:var(--_v-gold);color:var(--_v-ink);box-shadow:none}
article.dv-premium-river .ghost{color:var(--_v-gold2)}
article.dv-premium-river .act{background:var(--_v-gold);border-color:transparent;color:var(--_v-ink);text-transform:uppercase;letter-spacing:.08em;font-size:.8125rem}
article.dv-premium-river .readmore{color:var(--_v-gold);text-decoration-color:var(--_v-gold)}
article.dv-premium-river .err{color:var(--_v-pink-soft)}
article.dv-premium-river .band .ic{color:var(--_v-red)}
article.dv-premium-river .mismatch .ic{color:var(--_v-gold2)}
article.dv-premium-river .unavail{background:color-mix(in srgb,var(--_v-red) 26%,var(--_v-night));color:var(--_v-cream)}
article.dv-premium-river .unavail strong,article.dv-premium-river .unavail .ic{color:var(--_v-pink-soft)}
article.dv-premium-river .skel{background:color-mix(in srgb,var(--_v-cream) 16%,transparent)}
article.dv-premium-river :focus-visible{outline:3px solid var(--_v-gold);outline-offset:2px;box-shadow:0 0 0 5px var(--_v-night)}
article.dv-neo-brutal{background:var(--_v-paper);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:10px 10px 0 var(--_v-ink)}
article.dv-neo-brutal .avatar{border-radius:0;background:var(--_v-yellow);border:3px solid var(--_v-ink);color:var(--_v-ink);box-shadow:4px 4px 0 var(--_v-ink);transform:rotate(-3deg)}
article.dv-neo-brutal .name{text-transform:uppercase}
article.dv-neo-brutal .chip{background:var(--_v-pink);color:var(--_v-cream);border:2px solid var(--_v-ink);border-radius:0;box-shadow:3px 3px 0 var(--_v-ink);text-transform:uppercase;letter-spacing:.06em;transform:rotate(1deg)}
article.dv-neo-brutal .meta,article.dv-neo-brutal .counted,article.dv-neo-brutal .edited,article.dv-neo-brutal .variant .lab,article.dv-neo-brutal .phead,article.dv-neo-brutal .rrole,article.dv-neo-brutal .rnote,article.dv-neo-brutal .reason,article.dv-neo-brutal .absent{color:color-mix(in srgb,var(--_v-ink) 78%,var(--_v-paper))}
article.dv-neo-brutal .numeral{background:var(--_v-yellow);border:2px solid var(--_v-ink);box-shadow:3px 3px 0 var(--_v-ink);padding:0 var(--_sp3)}
article.dv-neo-brutal .word{background:var(--_v-ink);color:var(--_v-yellow);padding:var(--_sp1) var(--_sp3);letter-spacing:.1em}
article.dv-neo-brutal h3,article.dv-neo-brutal h4,article.dv-neo-brutal h5{text-transform:uppercase;font-weight:900;font-size:1.25rem}
article.dv-neo-brutal .band{background:var(--_v-rose-soft);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink)}
article.dv-neo-brutal .banner{background:var(--_v-blue-soft);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink)}
article.dv-neo-brutal .response{background:var(--_v-lilac-soft);border:3px solid var(--_v-ink);border-radius:0;box-shadow:6px 6px 0 var(--_v-ink)}
article.dv-neo-brutal .rname{text-transform:uppercase;font-weight:900}
article.dv-neo-brutal .thumb{border:3px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-ink);background:var(--_v-paper);color:var(--_v-ink)}
article.dv-neo-brutal .thumb .cap{background:var(--_v-blue-soft);color:var(--_v-ink)}
article.dv-neo-brutal .thumb.more{background:var(--_v-peach-soft);color:var(--_v-ink)}
article.dv-neo-brutal .helpful{border-block-start:3px solid var(--_v-ink)}
article.dv-neo-brutal .pill{background:var(--_v-paper);border:3px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-ink);color:var(--_v-ink);text-transform:uppercase;letter-spacing:.04em}
article.dv-neo-brutal .pill[aria-pressed="true"],article.dv-neo-brutal .ghost[aria-pressed="true"]{background:var(--_v-pink);color:var(--_v-cream);box-shadow:4px 4px 0 var(--_v-ink)}
article.dv-neo-brutal .ghost{background:var(--_v-pink-soft);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink)}
article.dv-neo-brutal .act{background:var(--_v-amber-soft);border:3px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-ink);color:var(--_v-ink);text-transform:uppercase}
article.dv-neo-brutal .readmore{color:var(--_v-red);text-decoration-color:var(--_v-ink);text-decoration-thickness:3px}
article.dv-neo-brutal .skel{background:var(--_v-teal-soft);border-radius:0}
@media(hover:hover) and (pointer:fine){article.dv-neo-brutal .pill:hover:not([aria-disabled="true"]){background:var(--_v-green-soft);opacity:1}}
article.dv-rickshaw-art{background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_v-marigold) 26px 52px,var(--_v-red) 52px 78px,var(--_v-green-dark) 78px 104px) top/100% 14px no-repeat,radial-gradient(circle at 50% 0,var(--_v-gold-pale),transparent 70%),var(--_v-paper);color:var(--_v-ink);border:2px solid color-mix(in srgb,var(--_v-green) 45%,transparent);border-radius:22px;padding-block-start:calc(var(--_sp6) + var(--_sp5))}
article.dv-rickshaw-art .avatar{border-radius:50%;background:radial-gradient(circle at 50% 38%,var(--_v-gold-pale),var(--_v-gold2));border:3px dashed var(--_v-green);color:var(--_v-green-dark)}
article.dv-rickshaw-art .chip{background:var(--_v-green);color:var(--_v-cream);border:2px dashed var(--_v-gold);border-radius:999px}
article.dv-rickshaw-art .meta,article.dv-rickshaw-art .counted,article.dv-rickshaw-art .edited,article.dv-rickshaw-art .variant .lab,article.dv-rickshaw-art .phead,article.dv-rickshaw-art .rrole,article.dv-rickshaw-art .rnote,article.dv-rickshaw-art .reason,article.dv-rickshaw-art .absent{color:color-mix(in srgb,var(--_v-ink) 72%,var(--_v-paper))}
article.dv-rickshaw-art .numeral{color:var(--_v-green-dark)}
article.dv-rickshaw-art .word{color:var(--_v-red)}
article.dv-rickshaw-art h3,article.dv-rickshaw-art h4,article.dv-rickshaw-art h5{color:var(--_v-green-dark)}
article.dv-rickshaw-art .band{background:var(--_v-gold-pale);color:var(--_v-ink);border:2px dashed var(--_v-red);border-radius:16px}
article.dv-rickshaw-art .banner{background:var(--_v-mint);color:var(--_v-ink);border:2px dashed var(--_v-green);border-radius:16px}
article.dv-rickshaw-art .response{background:var(--_v-mint);border:3px dashed color-mix(in srgb,var(--_v-red) 45%,transparent);border-radius:18px}
article.dv-rickshaw-art .rname{color:var(--_v-red)}
article.dv-rickshaw-art .thumb{border:3px dashed color-mix(in srgb,var(--_v-green) 55%,transparent);border-radius:16px;background:var(--_v-gold-pale);color:var(--_v-green-dark)}
article.dv-rickshaw-art .thumb .cap{background:var(--_v-gold-pale);color:var(--_v-green-dark)}
article.dv-rickshaw-art .thumb.more{background:var(--_v-red);color:var(--_v-cream)}
article.dv-rickshaw-art .helpful{border-block-start:3px dashed color-mix(in srgb,var(--_v-green) 50%,transparent)}
article.dv-rickshaw-art .pill{background:var(--_v-paper);border:2px dashed var(--_v-green);color:var(--_v-green-dark)}
article.dv-rickshaw-art .pill[aria-pressed="true"],article.dv-rickshaw-art .ghost[aria-pressed="true"]{background:var(--_v-red);color:var(--_v-cream);border:2px solid var(--_v-red);box-shadow:0 10px 20px color-mix(in srgb,var(--_v-red) 32%,transparent)}
article.dv-rickshaw-art .ghost{color:var(--_v-red);font-weight:700}
article.dv-rickshaw-art .act{background:linear-gradient(135deg,var(--_v-green),var(--_v-green-dark));border-color:transparent;border-radius:13px;color:var(--_v-cream);box-shadow:0 5px 0 var(--_v-green-dark)}
article.dv-rickshaw-art .readmore{color:var(--_v-green-dark);text-decoration-color:var(--_v-red)}
article.dv-rickshaw-art .skel{background:var(--_v-gold2)}
article.dv-swiss-grid{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-block-start:10px solid var(--_v-swiss);border-radius:0;box-shadow:none}
article.dv-swiss-grid .avatar{border-radius:0;background:var(--_v-ink);border:0;color:var(--_v-paper);font-weight:900}
article.dv-swiss-grid .chip{background:var(--_v-swiss);color:var(--_v-cream);border-radius:0;text-transform:uppercase;letter-spacing:.1em;font-size:.6875rem}
article.dv-swiss-grid .meta,article.dv-swiss-grid .counted,article.dv-swiss-grid .edited,article.dv-swiss-grid .variant .lab,article.dv-swiss-grid .phead,article.dv-swiss-grid .rrole,article.dv-swiss-grid .rnote,article.dv-swiss-grid .reason,article.dv-swiss-grid .absent{color:color-mix(in srgb,var(--_v-ink) 72%,var(--_v-paper))}
article.dv-swiss-grid .notcounted{border-inline-start:4px solid var(--_v-swiss);padding-inline-start:var(--_sp4)}
article.dv-swiss-grid .rating{border-block:2px solid var(--_v-ink);padding-block:var(--_sp4)}
article.dv-swiss-grid .numeral{font-size:1.375rem}
article.dv-swiss-grid .word{color:var(--_v-swiss)}
article.dv-swiss-grid h3,article.dv-swiss-grid h4,article.dv-swiss-grid h5{font-size:1.5rem;letter-spacing:-.04em}
article.dv-swiss-grid .band{background:var(--_v-grey);color:var(--_v-ink);border-inline-start:8px solid var(--_v-swiss);border-radius:0}
article.dv-swiss-grid .banner{background:var(--_v-grey);color:var(--_v-ink);border-inline-start:8px solid var(--_v-ink);border-radius:0}
article.dv-swiss-grid .band .ic{color:var(--_v-swiss)}
article.dv-swiss-grid .response{background:var(--_v-grey);border-inline-start:6px solid var(--_v-swiss);border-radius:0}
article.dv-swiss-grid .rname{text-transform:uppercase;letter-spacing:.06em;font-size:.875rem}
article.dv-swiss-grid .thumb{border:2px solid var(--_v-ink);border-radius:0;background:var(--_v-grey);color:var(--_v-ink)}
article.dv-swiss-grid .thumb .cap{background:var(--_v-ink);color:var(--_v-paper)}
article.dv-swiss-grid .thumb.more{background:var(--_v-swiss);color:var(--_v-cream)}
article.dv-swiss-grid .helpful{border-block-start:4px solid var(--_v-ink)}
article.dv-swiss-grid .pill{background:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink);text-transform:uppercase;letter-spacing:.06em;font-size:.8125rem}
article.dv-swiss-grid .pill[aria-pressed="true"],article.dv-swiss-grid .ghost[aria-pressed="true"]{background:var(--_v-swiss);color:var(--_v-cream);border-color:var(--_v-swiss);box-shadow:inset 0 0 0 2px var(--_v-paper)}
article.dv-swiss-grid .ghost{color:var(--_v-ink);border-radius:0;text-decoration:underline}
article.dv-swiss-grid .act{background:var(--_v-ink);border-color:var(--_v-ink);border-radius:0;color:var(--_v-paper);text-transform:uppercase;letter-spacing:.06em}
article.dv-swiss-grid .readmore{color:var(--_v-swiss);text-decoration-color:var(--_v-swiss)}
article.dv-swiss-grid .err{color:var(--_v-swiss)}
article.dv-swiss-grid .skel{background:var(--_v-grey);border-radius:0}
article.dv-swiss-grid :focus-visible{outline:3px solid var(--_v-swiss);outline-offset:2px;box-shadow:0 0 0 5px var(--_v-paper)}
article.dv-night-market{background:linear-gradient(150deg,var(--_v-night),var(--_v-indigo) 55%,color-mix(in srgb,var(--_v-violet) 42%,var(--_v-night)));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 55%,transparent);border-radius:26px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 36%,transparent),0 24px 52px color-mix(in srgb,var(--_v-magenta) 30%,transparent)}
article.dv-night-market .avatar{border-radius:18px;background:linear-gradient(145deg,var(--_v-violet),var(--_v-magenta));border:1px solid color-mix(in srgb,var(--_v-cream) 24%,transparent);color:var(--_v-cream);box-shadow:0 12px 26px color-mix(in srgb,var(--_v-magenta) 38%,transparent)}
article.dv-night-market .chip{background:color-mix(in srgb,var(--_v-cream) 10%,transparent);border:1px solid color-mix(in srgb,var(--_v-lilac) 55%,transparent);color:var(--_v-green-soft);border-radius:999px}
article.dv-night-market .meta,article.dv-night-market .counted,article.dv-night-market .edited,article.dv-night-market .variant .lab,article.dv-night-market .phead,article.dv-night-market .rrole,article.dv-night-market .rnote,article.dv-night-market .reason,article.dv-night-market .absent{color:color-mix(in srgb,var(--_v-cream) 74%,var(--_v-violet))}
article.dv-night-market .notcounted{color:var(--_v-pink-soft)}
article.dv-night-market .stars .f{color:var(--_v-gold)}
article.dv-night-market .numeral{color:var(--_v-gold2)}
article.dv-night-market .word{color:var(--_v-lilac)}
article.dv-night-market h3,article.dv-night-market h4,article.dv-night-market h5{background:linear-gradient(90deg,var(--_v-lilac),var(--_v-magenta));-webkit-background-clip:text;background-clip:text;color:transparent}
article.dv-night-market .band{background:color-mix(in srgb,var(--_v-gold2) 18%,var(--_v-night));color:var(--_v-gold2);border:1px solid color-mix(in srgb,var(--_v-gold2) 45%,transparent)}
article.dv-night-market .banner{background:color-mix(in srgb,var(--_v-cream) 8%,transparent);color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-lilac) 40%,transparent)}
article.dv-night-market .band .ic,article.dv-night-market .mismatch .ic{color:var(--_v-gold2)}
article.dv-night-market .response{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_v-violet) 45%,transparent);border-radius:20px}
article.dv-night-market .rname{color:var(--_v-lilac)}
article.dv-night-market .thumb{border:1px solid color-mix(in srgb,var(--_v-cream) 18%,transparent);border-radius:18px;background:color-mix(in srgb,var(--_v-cream) 7%,transparent);color:var(--_v-cream)}
article.dv-night-market .thumb .cap{background:var(--_v-indigo);color:var(--_v-lilac)}
article.dv-night-market .thumb.more{background:linear-gradient(145deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream)}
article.dv-night-market .helpful{border-block-start:1px solid color-mix(in srgb,var(--_v-lilac) 32%,transparent)}
article.dv-night-market .pill{background:color-mix(in srgb,var(--_v-cream) 7%,transparent);border:1px solid color-mix(in srgb,var(--_v-cream) 20%,transparent);color:var(--_v-cream)}
article.dv-night-market .pill[aria-pressed="true"],article.dv-night-market .ghost[aria-pressed="true"]{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream);border-color:transparent;box-shadow:0 14px 28px color-mix(in srgb,var(--_v-magenta) 38%,transparent)}
article.dv-night-market .ghost{color:var(--_v-lilac)}
article.dv-night-market .act{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));border-color:transparent;color:var(--_v-cream);box-shadow:0 14px 28px color-mix(in srgb,var(--_v-magenta) 34%,transparent)}
article.dv-night-market .readmore{color:var(--_v-lilac);text-decoration-color:var(--_v-magenta)}
article.dv-night-market .err{color:var(--_v-pink-soft)}
article.dv-night-market .unavail{background:color-mix(in srgb,var(--_v-red) 24%,var(--_v-night));color:var(--_v-cream)}
article.dv-night-market .unavail strong,article.dv-night-market .unavail .ic{color:var(--_v-pink-soft)}
article.dv-night-market .skel{background:color-mix(in srgb,var(--_v-violet) 34%,var(--_v-indigo))}
article.dv-night-market :focus-visible{outline:3px solid var(--_v-lilac);outline-offset:2px;box-shadow:0 0 0 5px var(--_v-night)}
article.dv-deal-machine{background:linear-gradient(160deg,var(--_v-cream2),var(--_v-sand));color:var(--_v-ink);border:1px solid var(--_v-sand-deep);border-radius:14px;box-shadow:0 16px 34px color-mix(in srgb,var(--_v-orange) 24%,transparent);padding:var(--_sp5)}
article.dv-deal-machine .author{gap:var(--_sp4)}
article.dv-deal-machine .avatar{border-radius:14px;background:linear-gradient(145deg,var(--_v-orange-soft),var(--_v-orange));border:0;color:var(--_v-cream);box-shadow:0 10px 20px color-mix(in srgb,var(--_v-orange) 36%,transparent)}
article.dv-deal-machine .chip{background:var(--_v-yellow);color:var(--_v-ink);border-radius:999px;text-transform:uppercase;letter-spacing:.06em;font-size:.6875rem}
article.dv-deal-machine .meta,article.dv-deal-machine .counted,article.dv-deal-machine .edited,article.dv-deal-machine .variant .lab,article.dv-deal-machine .phead,article.dv-deal-machine .rrole,article.dv-deal-machine .rnote,article.dv-deal-machine .reason,article.dv-deal-machine .absent{color:color-mix(in srgb,var(--_v-ink) 72%,var(--_v-cream2))}
article.dv-deal-machine .notcounted{color:color-mix(in srgb,var(--_v-orange) 68%,var(--_v-ink))}
article.dv-deal-machine .rating{background:linear-gradient(120deg,var(--_v-orange-soft),var(--_v-orange));color:var(--_v-cream);border-radius:10px;padding:var(--_sp3) var(--_sp5);width:fit-content;max-width:100%}
article.dv-deal-machine .stars .f{color:var(--_v-yellow)}
article.dv-deal-machine .numeral{color:var(--_v-cream)}
article.dv-deal-machine .word{color:var(--_v-cream)}
article.dv-deal-machine h3,article.dv-deal-machine h4,article.dv-deal-machine h5{text-transform:uppercase;font-style:italic;font-weight:900;font-size:1.1875rem;letter-spacing:-.01em}
article.dv-deal-machine .body{font-size:.9375rem;line-height:1.55}
article.dv-deal-machine .band{background:var(--_v-sand-deep);color:var(--_v-ink);border:1px solid var(--_v-orange);border-radius:10px}
article.dv-deal-machine .banner{background:var(--_v-sand);color:var(--_v-ink);border:1px solid var(--_v-sand-deep);border-radius:10px}
article.dv-deal-machine .response{background:var(--_v-sand);border:1px solid var(--_v-sand-deep);border-radius:14px}
article.dv-deal-machine .rname{color:color-mix(in srgb,var(--_v-orange) 68%,var(--_v-ink));text-transform:uppercase;letter-spacing:.05em;font-size:.875rem}
article.dv-deal-machine .thumb{border:2px solid var(--_v-sand-deep);border-radius:12px;background:var(--_v-paper);color:var(--_v-ink)}
article.dv-deal-machine .thumb .cap{background:var(--_v-sand-deep);color:var(--_v-ink)}
article.dv-deal-machine .thumb.more{background:var(--_v-orange);color:var(--_v-cream)}
article.dv-deal-machine .helpful{border-block-start:2px dashed var(--_v-sand-deep);gap:var(--_sp3)}
article.dv-deal-machine .pill{background:var(--_v-paper);border:2px solid var(--_v-orange);border-radius:10px;color:var(--_v-ink)}
article.dv-deal-machine .pill[aria-pressed="true"],article.dv-deal-machine .ghost[aria-pressed="true"]{background:var(--_v-orange);color:var(--_v-cream);box-shadow:0 10px 20px color-mix(in srgb,var(--_v-orange) 34%,transparent)}
article.dv-deal-machine .ghost{color:color-mix(in srgb,var(--_v-orange) 68%,var(--_v-ink));font-weight:800}
article.dv-deal-machine .act{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));border-color:transparent;border-radius:10px;color:var(--_v-cream);text-transform:uppercase;letter-spacing:.05em}
article.dv-deal-machine .readmore{color:color-mix(in srgb,var(--_v-orange) 68%,var(--_v-ink));text-decoration-color:var(--_v-orange)}
article.dv-deal-machine .skel{background:var(--_v-sand)}
article.dv-soft-clay{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border:1px solid var(--_v-clay-pale);border-radius:34px;box-shadow:inset 0 10px 20px color-mix(in srgb,var(--_v-paper) 62%,transparent),0 22px 44px color-mix(in srgb,var(--_v-clay) 22%,transparent)}
article.dv-soft-clay .avatar{border-radius:20px;background:linear-gradient(150deg,var(--_v-clay-pale),var(--_v-clay-soft));border:0;color:var(--_v-clay-ink);box-shadow:inset 0 6px 12px color-mix(in srgb,var(--_v-paper) 62%,transparent),inset 0 -8px 14px color-mix(in srgb,var(--_v-clay) 18%,transparent)}
article.dv-soft-clay .chip{background:var(--_v-paper);color:var(--_v-clay);border-radius:999px;box-shadow:0 8px 18px color-mix(in srgb,var(--_v-clay) 20%,transparent)}
article.dv-soft-clay .meta,article.dv-soft-clay .counted,article.dv-soft-clay .edited,article.dv-soft-clay .variant .lab,article.dv-soft-clay .phead,article.dv-soft-clay .rrole,article.dv-soft-clay .rnote,article.dv-soft-clay .reason,article.dv-soft-clay .absent{color:color-mix(in srgb,var(--_v-clay-ink) 72%,var(--_v-clay-bg))}
article.dv-soft-clay .word{color:var(--_v-clay)}
article.dv-soft-clay .numeral{color:var(--_v-clay)}
article.dv-soft-clay .band{background:var(--_v-clay-mid);color:var(--_v-clay-ink);border-radius:20px;box-shadow:inset 0 6px 12px color-mix(in srgb,var(--_v-paper) 55%,transparent)}
article.dv-soft-clay .banner{background:var(--_v-clay-pale);color:var(--_v-clay-ink);border-radius:20px}
article.dv-soft-clay .band .ic{color:var(--_v-clay)}
article.dv-soft-clay .response{background:linear-gradient(150deg,var(--_v-clay-pale),color-mix(in srgb,var(--_v-clay-soft) 55%,var(--_v-cream)));border:0;border-radius:26px;box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-paper) 62%,transparent)}
article.dv-soft-clay .rname{color:var(--_v-clay)}
article.dv-soft-clay .thumb{border:0;border-radius:20px;background:var(--_v-paper);color:var(--_v-clay-ink);box-shadow:0 12px 24px color-mix(in srgb,var(--_v-clay) 20%,transparent)}
article.dv-soft-clay .thumb .cap{background:var(--_v-clay-pale);color:var(--_v-clay-ink)}
article.dv-soft-clay .thumb.more{background:var(--_v-clay-soft);color:var(--_v-clay-ink)}
article.dv-soft-clay .helpful{border-block-start:2px dashed var(--_v-clay-soft)}
article.dv-soft-clay .pill{background:var(--_v-paper);border:1px solid var(--_v-clay-pale);color:var(--_v-clay-ink);box-shadow:0 10px 22px color-mix(in srgb,var(--_v-clay) 18%,transparent)}
article.dv-soft-clay .pill[aria-pressed="true"],article.dv-soft-clay .ghost[aria-pressed="true"]{background:var(--_v-clay-ink);color:var(--_v-clay-bg);box-shadow:0 14px 26px color-mix(in srgb,var(--_v-clay-ink) 32%,transparent)}
article.dv-soft-clay .ghost{color:var(--_v-clay)}
article.dv-soft-clay .act{background:var(--_v-clay-ink);border-color:transparent;color:var(--_v-clay-bg)}
article.dv-soft-clay .readmore{color:var(--_v-clay);text-decoration-color:var(--_v-clay-soft)}
article.dv-soft-clay .skel{background:var(--_v-clay-pale);border-radius:999px}
article.dv-soft-clay :focus-visible{outline:3px solid var(--_v-clay-ink);outline-offset:2px;box-shadow:0 0 0 5px var(--_v-clay-pale)}
@container bz-card (min-width:720px){article.dv{padding:calc(var(--_sp6) + var(--_sp5))}
article.dv .avatar{width:56px;height:56px}
article.dv h3,article.dv h4,article.dv h5{font-size:1.4375rem}
article.dv .body{font-size:1.0625rem}
article.dv .thumb,article.dv .thumb .ph,article.dv .thumb img{width:88px}
article.dv .thumb .ph,article.dv .thumb img{height:88px}}
@container bz-card (max-width:359px){article.dv{padding:var(--_sp6) var(--_sp5)}
article.dv-rickshaw-art{padding-block-start:calc(var(--_sp6) + var(--_sp4))}
article.dv .avatar{width:44px;height:44px}
article.dv h3,article.dv h4,article.dv h5{font-size:1.1875rem}
article.dv .body{font-size:.9375rem}
article.dv .rating{padding:var(--_sp3) var(--_sp4)}}
@media(prefers-reduced-motion:reduce){article.dv,article.dv .pill,article.dv .act,article.dv .ghost,article.dv .readmore,article.dv .thumb{transition:none}
article.dv .pill:active,article.dv .act:active,article.dv .ghost:active,article.dv .thumb:active{transform:none}}
:host([motion="reduce"]) article.dv,:host([motion="reduce"]) article.dv .pill,:host([motion="reduce"]) article.dv .act,:host([motion="reduce"]) article.dv .ghost,:host([motion="reduce"]) article.dv .readmore,:host([motion="reduce"]) article.dv .thumb{transition:none}
:host([motion="reduce"]) article.dv .pill:active,:host([motion="reduce"]) article.dv .act:active,:host([motion="reduce"]) article.dv .ghost:active,:host([motion="reduce"]) article.dv .thumb:active{transform:none}
@media(forced-colors:active){article.dv,article.dv .band,article.dv .banner,article.dv .response,article.dv .chip,article.dv .avatar,article.dv .unavail{background:Canvas;color:CanvasText;border-color:CanvasText;box-shadow:none}
article.dv h3,article.dv h4,article.dv h5,article.dv .meta,article.dv .counted,article.dv .word,article.dv .numeral,article.dv .edited,article.dv .variant .lab,article.dv .phead,article.dv .rrole,article.dv .rnote,article.dv .reason,article.dv .absent,article.dv .err{background:none;color:CanvasText}
article.dv .pill,article.dv .ghost,article.dv .act,article.dv .readmore,article.dv .thumb{background:ButtonFace;color:ButtonText;border-color:ButtonText;box-shadow:none}
article.dv .pill[aria-pressed="true"],article.dv .ghost[aria-pressed="true"]{outline:2px solid Highlight;outline-offset:2px}
article.dv .thumb .cap{background:Canvas;color:CanvasText}
article.dv .stars .f,article.dv .stars .e{color:CanvasText}
article.dv .stars .f path{stroke:CanvasText}
article.dv .skel{background:Canvas;border:1px dashed CanvasText}
article.dv :focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
`;
const ATTRS = ["entity-id","rating","previous-rating","title","body",
"author-name","author-id","author-anonymised","author-avatar","author-location",
"language","reviewed-at","delivered-at","edited-at","verification",
"incentive","incentive-detail","affiliation","variant-id","variant-label",
"variant-seller","variant-listing","variant-context","current-variant-id",
"moderation","moderation-at","public-reason","canonical-review-id",
"queue-reason","unmoderated","viewer-role","viewer-id","voting","vote",
"helpful-count","not-helpful-count","count-basis","counts-hidden",
"vote-disabled-reason","sign-in-href","vote-pending","vote-failed",
"report-failed","reported","collapsible","expanded","response-expanded",
"heading-level","disabled","disabled-reason","loading","error",
"review","photos","response","locale","numerals","server-now","theme","motion","variant",
...Object.values(LABEL_ATTRS)];
const PROPS = {entityId:"entity-id",title:"title",body:"body",
authorName:"author-name",authorId:"author-id",authorAvatar:"author-avatar",
authorLocation:"author-location",language:"language",reviewedAt:"reviewed-at",
deliveredAt:"delivered-at",editedAt:"edited-at",verification:"verification",
incentive:"incentive",incentiveDetail:"incentive-detail",affiliation:"affiliation",
variantId:"variant-id",variantLabel:"variant-label",variantSeller:"variant-seller",
variantListing:"variant-listing",variantContext:"variant-context",
currentVariantId:"current-variant-id",moderation:"moderation",
moderationAt:"moderation-at",publicReason:"public-reason",
canonicalReviewId:"canonical-review-id",queueReason:"queue-reason",
viewerRole:"viewer-role",viewerId:"viewer-id",voting:"voting",vote:"vote",
countBasis:"count-basis",voteDisabledReason:"vote-disabled-reason",
signInHref:"sign-in-href",votePending:"vote-pending",headingLevel:"heading-level",
disabledReason:"disabled-reason",error:"error",locale:"locale",
numerals:"numerals",serverNow:"server-now",theme:"theme",motion:"motion",variant:"variant"};
const BOOL_PROPS = {authorAnonymised:"author-anonymised",unmoderated:"unmoderated",
countsHidden:"counts-hidden",voteFailed:"vote-failed",reportFailed:"report-failed",
reported:"reported",collapsible:"collapsible",expanded:"expanded",
responseExpanded:"response-expanded",disabled:"disabled",loading:"loading"};
const NUM_PROPS = {rating:"rating",previousRating:"previous-rating",
helpfulCount:"helpful-count",notHelpfulCount:"not-helpful-count"};
const INCENTIVES = {discount:"incentiveDiscount",gift:"incentiveGift",
"free-product":"incentiveFreeProduct",contest:"incentiveContest",
"refund-offered":"incentiveRefundOffered",other:"incentiveOther"};
const AFFILIATIONS = {seller:"affiliationSeller",staff:"affiliationStaff",
family:"affiliationFamily","paid-creator":"affiliationPaidCreator",
brand:"affiliationBrand"};
const REASONS = {spam:"reasonSpam",abuse:"reasonAbuse",
"personal-information":"reasonPersonalInformation","off-topic":"reasonOffTopic",
policy:"reasonPolicy"};
const MODS = ["published","pending","held","removed","duplicate","superseded"];
const DESIGN_VARIANTS = ["loud-bazaar","premium-river","neo-brutal","rickshaw-art","swiss-grid","night-market","deal-machine","soft-clay"];
const PATCH_ATTRS = new Set(["vote","helpful-count","not-helpful-count",
"reported","expanded","response-expanded","vote-pending","vote-failed",
"report-failed","counts-hidden","count-basis"]);
let uid = 0;
class BzReviewCard extends HTMLElement {
  static get observedAttributes() { return ATTRS; }
  constructor() {
    super(); this.attachShadow({ mode: "open" });
    this._review = undefined; this._strings = null; this._uid = ++uid;
    this._pre = {}; this._prevEcho = null; this._warned = false;
    this._removedOpen = false;
    const names = [...Object.keys(PROPS), ...Object.keys(BOOL_PROPS),
      ...Object.keys(NUM_PROPS), "review", "strings"];
    for (const p of names)
      if (Object.hasOwn(this, p)) { this._pre[p] = this[p]; delete this[p]; }
    const st = document.createElement("style"); st.textContent = CSS;
    this._root = document.createElement("div");
    this._live = document.createElement("div");
    this._live.className = "sr"; this._live.setAttribute("aria-live", "polite");
    this.shadowRoot.append(st, this._root, this._live);
    this.shadowRoot.addEventListener("click", (e) => this._click(e));
    this.shadowRoot.addEventListener("error", (e) => this._imgError(e), true);
  }
  connectedCallback() {
    for (const [p, v] of Object.entries(this._pre)) this[p] = v;
    this._pre = {};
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
    this.shadowRoot.querySelector("article")?.classList
      .toggle("paused", !!this._offscreen || document.hidden);
  }
  attributeChangedCallback(name) {
    if (!this.isConnected) return;
    if (PATCH_ATTRS.has(name) && this._tryPatch()) return;
    this._render();
  }
  get review() { return this._reviewData().value ?? null; }
  set review(v) {
    const prev = this._data();
    this._review = v;
    if (!this.isConnected) return;
    const next = this._data();
    const patchable = ["vote","helpfulCount","notHelpfulCount","reported",
      "expanded","responseExpanded","votePending","voteFailed","reportFailed",
      "countBasis","countsHidden"];
    const strip = (d) => { const c = { ...d }; for (const k of patchable) delete c[k];
      delete c.photos; delete c.response; return JSON.stringify(c); };
    if (prev.d && next.d && prev.d.entityId === next.d.entityId
        && strip(prev.d) === strip(next.d)
        && JSON.stringify(prev.d.photos) === JSON.stringify(next.d.photos)
        && JSON.stringify(prev.d.response) === JSON.stringify(next.d.response)
        && this._tryPatch()) return;
    this._render();
  }
  get strings() { return this._strings; }
  set strings(v) { this._strings = v && typeof v === "object" ? v : null;
    if (this.isConnected) this._render(); }
  _reviewData() {
    if (this._review !== undefined)
      return this._review && typeof this._review === "object" && !Array.isArray(this._review)
        ? { value: this._review } : { invalid: true };
    const raw = this.getAttribute("review");
    if (raw === null) return { absent: true };
    try { const v = JSON.parse(raw);
      return v && typeof v === "object" && !Array.isArray(v)
        ? { value: v } : { invalid: true };
    } catch { return { invalid: true }; }
  }
  _jsonAttr(name) {
    const raw = this.getAttribute(name);
    if (raw === null) return undefined;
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
  _future(d) { const n = this._now(); return !!(n && d && d - n > 5 * 60000); }
  _abs(d, withTime = false) {
    const opts = { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" };
    if (withTime) Object.assign(opts, { hour: "2-digit", minute: "2-digit", hour12: false });
    return bzDig(new Intl.DateTimeFormat("en-GB", opts).format(d), this._sys());
  }
  _rel(d) {
    const n = this._now(); if (!n) return null;
    const diff = n - d; if (diff < 0 || diff >= 30 * 86400000) return null;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return this._t("justNow");
    const pr = new Intl.PluralRules("en");
    const pick = (v, one, other) =>
      this._t(pr.select(v) === "one" ? one : other, { count: bzCount(v, this._sys()) });
    if (mins < 60) return pick(mins, "minuteOne", "minuteOther");
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return pick(hrs, "hourOne", "hourOther");
    return pick(Math.floor(hrs / 24), "dayOne", "dayOther");
  }
  _time(d, withTime = false, relative = false) {
    const abs = this._abs(d, withTime);
    const rel = relative && !withTime ? this._rel(d) : null;
    const shown = rel ? this._t("relativeDate", { date: abs, relative: rel }) : abs;
    return `<time datetime="${esc(d.toISOString())}" aria-label="${esc(this._t("dateAria", { date: abs }))}" title="${esc(abs)}"><bdi>${esc(shown)}</bdi></time>`;
  }
  _int(v) {
    if (typeof v === "number") return Number.isInteger(v) ? v : null;
    if (typeof v === "string" && /^-?\d+$/.test(bzFold(v.trim())))
      return Number(bzFold(v.trim()));
    return null;
  }
  /* Merge scalar attributes with the review object; property wins. */
  _data() {
    const rd = this._reviewData();
    if (rd.invalid) return { invalid: true };
    const r = rd.value || {};
    const a = (n) => this.getAttribute(n);
    const has = (n) => this.hasAttribute(n);
    const pick = (rv, av) => rv !== undefined ? rv : av;
    const author = r.author && typeof r.author === "object" ? r.author : {};
    const variant = r.variant && typeof r.variant === "object" ? r.variant : null;
    const d = {
      entityId: pick(r.id, a("entity-id")),
      rating: pick(r.rating, a("rating")),
      previousRating: pick(r.previousRating, a("previous-rating")),
      title: pick(r.title, a("title")), body: pick(r.body, a("body")),
      authorName: pick(author.displayName, a("author-name")),
      authorId: pick(author.id, a("author-id")),
      anonymised: pick(author.anonymised, has("author-anonymised") || undefined),
      avatarUrl: pick(author.avatarUrl, a("author-avatar")),
      location: pick(author.location, a("author-location")),
      language: pick(r.language, a("language")),
      reviewedAt: pick(r.reviewedAt, a("reviewed-at")),
      deliveredAt: pick(r.deliveredAt, a("delivered-at")),
      editedAt: pick(r.editedAt, a("edited-at")),
      verification: pick(r.verification, a("verification")),
      incentive: pick(r.incentive, a("incentive")),
      incentiveDetail: pick(r.incentiveDetail, a("incentive-detail")),
      affiliation: pick(r.affiliation, a("affiliation")),
      variant: variant || (a("variant-label") || a("variant-id") ? {
        id: a("variant-id"), label: a("variant-label"),
        sellerName: a("variant-seller"), listingLabel: a("variant-listing") } : null),
      variantContext: pick(r.variantContext, a("variant-context")),
      currentVariantId: pick(r.currentVariantId, a("current-variant-id")),
      moderation: pick(r.moderation, a("moderation")),
      moderationAt: pick(r.moderationAt, a("moderation-at")),
      publicReason: pick(r.publicReason, a("public-reason")),
      canonicalReviewId: pick(r.canonicalReviewId, a("canonical-review-id")),
      queueReason: pick(r.queueReason, a("queue-reason")),
      unmoderated: pick(r.unmoderated, has("unmoderated") || undefined),
      viewerRole: pick(r.viewerRole, a("viewer-role")),
      viewerId: pick(r.viewerId, a("viewer-id")),
      voting: pick(r.voting, a("voting")),
      vote: pick(r.vote, a("vote")),
      helpfulCount: pick(r.helpfulCount, a("helpful-count")),
      notHelpfulCount: pick(r.notHelpfulCount, a("not-helpful-count")),
      countBasis: pick(r.countBasis, a("count-basis")),
      countsHidden: pick(r.countsHidden, has("counts-hidden") || undefined),
      voteDisabledReason: pick(r.voteDisabledReason, a("vote-disabled-reason")),
      signInHref: pick(r.signInHref, a("sign-in-href")),
      votePending: pick(r.votePending, a("vote-pending")),
      voteFailed: pick(r.voteFailed, has("vote-failed") || undefined),
      reportFailed: pick(r.reportFailed, has("report-failed") || undefined),
      reported: pick(r.reported, has("reported") || undefined),
      collapsible: pick(r.collapsible, has("collapsible") || undefined),
      expanded: pick(r.expanded, has("expanded") || undefined),
      responseExpanded: pick(r.responseExpanded, has("response-expanded") || undefined),
      photos: pick(r.photos, this._jsonAttr("photos")),
      response: pick(r.response, this._jsonAttr("response")),
    };
    if (r.id !== undefined && a("entity-id") && String(r.id) !== a("entity-id"))
      return { invalid: true };
    return { d };
  }
  _own(d) {
    return d.viewerRole === "author"
      || !!(d.viewerId && d.authorId && String(d.viewerId) === String(d.authorId));
  }
  _validate(d) {
    if (!d.entityId || (typeof d.entityId !== "string" && typeof d.entityId !== "number"))
      return false;
    d.entityId = String(d.entityId);
    const rating = this._int(d.rating);
    if (rating === null || rating < 1 || rating > 5) return false;
    d.rating = rating;
    if (d.title !== undefined && d.title !== null && typeof d.title !== "string") return false;
    if (d.body !== undefined && d.body !== null && typeof d.body !== "string") return false;
    const name = typeof d.authorName === "string" && d.authorName.trim() ? d.authorName : null;
    if (!name && d.anonymised !== true) return false;
    d.authorName = name;
    const reviewed = this._date(d.reviewedAt);
    if (!reviewed || this._future(reviewed)) return false;
    d.reviewed = reviewed;
    if (d.moderation === undefined || d.moderation === null)
      d.moderation = d.unmoderated === true ? "published" : null;
    if (!MODS.includes(d.moderation)) return false;
    if (d.viewerRole === undefined || d.viewerRole === null) d.viewerRole = "public";
    if (!["public","author","seller","moderator"].includes(d.viewerRole)) return false;
    if (d.incentive !== undefined && d.incentive !== null && !INCENTIVES[d.incentive]) return false;
    if (d.affiliation !== undefined && d.affiliation !== null && !AFFILIATIONS[d.affiliation]) return false;
    if (!["delivered","ordered","none"].includes(d.verification)) d.verification = null;
    if (d.vote !== undefined && d.vote !== null
        && !["helpful","not-helpful","none"].includes(d.vote)) return false;
    if (d.countBasis !== undefined && d.countBasis !== null
        && !["includes-own","excludes-own"].includes(d.countBasis)) return false;
    if (d.votePending !== undefined && d.votePending !== null
        && !["helpful","not-helpful"].includes(d.votePending)) d.votePending = null;
    if (d.voteDisabledReason !== undefined && d.voteDisabledReason !== null
        && !["own-review","seller","sign-in-required","unpublished"].includes(d.voteDisabledReason))
      return false;
    d.pillsShown = d.voting !== "closed" && (d.voting === "open" || d.vote != null
      || d.helpfulCount != null || d.notHelpfulCount != null
      || d.voteDisabledReason != null || this._own(d)
      || d.viewerRole === "seller" || d.moderation === "pending" || d.moderation === "held");
    if (d.pillsShown && d.countsHidden !== true) {
      const h = this._int(d.helpfulCount), n = this._int(d.notHelpfulCount);
      if (h === null || n === null || h < 0 || n < 0) return false;
      d.helpfulCount = h; d.notHelpfulCount = n;
    }
    const prev = this._int(d.previousRating);
    d.previousRating = prev !== null && prev >= 1 && prev <= 5 && prev !== rating ? prev : null;
    d.delivered = this._date(d.deliveredAt);
    if (d.verification === "delivered" && d.delivered && d.delivered > reviewed)
      d.verification = null; /* delivery after the review cannot prove the tier */
    const edited = this._date(d.editedAt);
    d.edited = edited && edited > reviewed && !this._future(edited) ? edited : null;
    d.moderationDate = this._date(d.moderationAt);
    return true;
  }
  _counted(d) {
    return d.verification === "delivered" && !d.incentive && !d.affiliation
      && d.moderation === "published";
  }
  _displayCount(d, kind) {
    if (d.countsHidden === true || !d.countBasis) return null;
    const raw = kind === "helpful" ? d.helpfulCount : d.notHelpfulCount;
    if (typeof raw !== "number") return null;
    return raw + (d.countBasis === "excludes-own" && d.vote === kind ? 1 : 0);
  }
  _emit(name, detail, cancelable = false) {
    return this.dispatchEvent(new CustomEvent(name,
      { bubbles: true, composed: true, cancelable, detail }));
  }
  _inert() { return this.hasAttribute("disabled") || this.hasAttribute("loading"); }
  _announce(msg) { this._live.textContent = ""; this._live.textContent = msg; }
  _echoAnnounce(d) {
    const cur = { vote: d.vote || "none", reported: d.reported === true,
      voteFailed: d.voteFailed === true, reportFailed: d.reportFailed === true };
    const prev = this._prevEcho;
    this._prevEcho = cur;
    if (!prev) return;
    if (cur.voteFailed && !prev.voteFailed) return this._announce(this._t("voteFailed"));
    if (cur.reportFailed && !prev.reportFailed) return this._announce(this._t("reportFailed"));
    if (cur.vote !== prev.vote) {
      const kind = cur.vote === "none" ? prev.vote : cur.vote;
      const count = this._displayCount(d, kind);
      const base = kind === "helpful"
        ? (cur.vote === "none" ? "announceVoteWithdrawn" : "announceVoteSaved")
        : (cur.vote === "none" ? "announceNotHelpfulWithdrawn" : "announceNotHelpfulSaved");
      this._announce(count === null ? this._t(base + "Plain")
        : this._t(base, { count: bzCount(count, this._sys()) }));
    } else if (cur.reported !== prev.reported) {
      this._announce(this._t(cur.reported ? "announceReportSaved" : "announceReportWithdrawn"));
    }
  }
  _render() {
    const active = this.shadowRoot.activeElement;
    const fk = active?.dataset?.fk;
    this._root.innerHTML = this._html();
    this._syncPause();
    this._measure();
    if (fk) {
      const next = this.shadowRoot.querySelector(`[data-fk="${globalThis.CSS.escape(fk)}"]`)
        || this.shadowRoot.querySelector("[data-tombstone]");
      next?.focus({ preventScroll: true });
    }
  }
  _measure() {
    try {
      for (const el of this.shadowRoot.querySelectorAll(".clamp")) {
        if (el.clientHeight > 0 && el.scrollHeight <= el.clientHeight + 1) {
          el.classList.remove("clamp");
          const btn = this.shadowRoot.querySelector(
            `[data-act="expand"][data-target="${el.dataset.clamp}"]`);
          if (btn && btn.getAttribute("aria-expanded") !== "true") btn.hidden = true;
        }
      }
      const strip = this.shadowRoot.querySelector(".strip");
      if (strip && strip.scrollWidth > strip.clientWidth + 1) strip.classList.add("fade");
    } catch { /* measurement is progressive enhancement */ }
  }
  _imgError(e) {
    const img = e.target;
    if (!img || img.tagName !== "IMG") return;
    const thumb = img.closest(".thumb");
    if (thumb) {
      const ph = thumb.querySelector(".ph");
      if (ph) ph.hidden = false;
      const base = thumb.dataset.label || thumb.getAttribute("aria-label") || "";
      thumb.setAttribute("aria-label", this._t("photoAriaUnavailable", { name: base }));
    }
    img.remove();
  }
  _lang() { return this._locale() === "bn" && !BN_REVIEWED ? "en" : this._locale(); }
  _design() { const v = this.getAttribute("variant");
    return DESIGN_VARIANTS.includes(v) ? v : null; }
  _dvAttrs() { const dv = this._design();
    return ` data-variant="${dv ?? "default"}"${dv ? ` class="dv dv-${dv}"` : ""}`; }
  _unavailable(msg) {
    const body = msg || this._t("unavailableBody");
    return `<article${this._dvAttrs()} lang="${this._lang()}"><div class="unavail">${icon("error-cross", 20)}<span><strong>${esc(this._t("unavailableTitle"))}</strong> ${esc(body)}</span></div><slot name="retry"></slot></article>`;
  }
  _skeleton() {
    const bar = (w, h) => `<div class="skel" style="width:${w}px;height:${h}px"></div>`;
    return `<article${this._dvAttrs()} lang="${this._lang()}" aria-busy="true"><span class="sr">${esc(this._t("loadingText"))}</span><div aria-hidden="true"><div class="skelrow"><div class="skel" style="width:40px;height:40px;border-radius:50%"></div><div>${bar(120, 14)}<div style="height:8px"></div>${bar(180, 12)}</div></div><div style="height:12px"></div>${bar(108, 20)}<div style="height:12px"></div>${bar(280, 14)}<div style="height:8px"></div>${bar(240, 14)}<div style="height:8px"></div>${bar(200, 14)}<div style="height:16px"></div>${bar(120, 44)}</div></article>`;
  }
  _paras(body, cls, clampTarget, expanded, langAttr) {
    const paras = String(body).replace(/\r\n|\r/g, "\n").split(/\n[ \t]*\n+/)
      .map((p) => p.trim()).filter(Boolean);
    const inner = paras.map((p) =>
      `<p dir="auto">${esc(p).replace(/\n/g, "<br>")}</p>`).join("");
    const clamp = clampTarget && !expanded ? " clamp" : "";
    const dc = clampTarget ? ` data-clamp="${clampTarget}"` : "";
    return `<div class="${cls}${clamp}"${dc}${langAttr}>${inner}</div>`;
  }
  _readMore(target, expanded) {
    return `<button type="button" class="readmore" data-fk="expand-${target}" data-act="expand" data-target="${target}" aria-expanded="${expanded}"${this._inert() ? ` aria-disabled="true"` : ""}>${icon("chevron-down")}<span>${esc(this._t(expanded ? "showLess" : "readMore"))}</span></button>`;
  }
  _html() {
    if (this.hasAttribute("loading")) return this._skeleton();
    if (this.hasAttribute("error"))
      return this._unavailable(this.getAttribute("error") || null);
    const { d, invalid } = this._data();
    if (invalid || !d || !this._validate(d)) return this._unavailable(null);
    this._echoAnnounce(d);
    const mod = d.moderation, viewer = d.viewerRole;
    if ((mod === "pending" || mod === "held") && viewer !== "author" && viewer !== "moderator") {
      this._warned = true; /* unpublished review: render nothing, no console output */
      return "";
    }
    if (mod === "removed" || mod === "duplicate" || mod === "superseded")
      return this._tombstone(d);
    return this._card(d);
  }
  _tombstone(d) {
    const mod = d.moderation;
    let msg;
    if (mod === "removed") {
      msg = d.moderationDate
        ? this._t("removedTombstone", { date: "\u0001" }) : this._t("removedTombstonePlain");
      if (REASONS[d.publicReason])
        msg += " " + this._t("removedReason", { reason: this._t(REASONS[d.publicReason]) });
    } else if (mod === "duplicate") {
      msg = this._t("duplicateTombstone");
    } else {
      msg = d.moderationDate
        ? this._t("supersededTombstone", { date: "\u0001" }) : this._t("supersededPlain");
    }
    const msgHtml = esc(msg).replace("\u0001",
      d.moderationDate ? this._time(d.moderationDate) : "");
    let acts = "";
    if (d.canonicalReviewId && mod !== "removed")
      acts += `<button type="button" class="act" data-fk="canonical" data-act="canonical"${this._inert() ? ` aria-disabled="true"` : ""}>${esc(this._t("canonicalAction"))}</button>`;
    let ownBody = "";
    if (mod === "removed" && this._own(d) && typeof d.body === "string" && d.body.trim()) {
      ownBody = `<button type="button" class="readmore" data-fk="removed-toggle" data-act="removed-toggle" aria-expanded="${this._removedOpen}">${icon("chevron-down")}<span>${esc(this._t(this._removedOpen ? "hideRemoved" : "showRemoved"))}</span></button>`
        + (this._removedOpen ? this._paras(d.body, "body", null, true, "") : "")
        + `<slot name="appeal"></slot>`;
    }
    return `<article${this._dvAttrs()} lang="${this._lang()}"><p class="tomb" data-tombstone data-focus="tombstone" tabindex="-1">${icon("close")}<span>${msgHtml}</span></p>${acts ? `<div class="tombacts">${acts}</div>` : ""}${ownBody}</article>`;
  }
  _disclosure(d) {
    const rows = [];
    if (d.incentive) {
      const detail = typeof d.incentiveDetail === "string" && d.incentiveDetail.trim()
        ? d.incentiveDetail.trim() : null;
      const text = detail
        ? esc(this._t("incentiveDetail", { detail: "\u0001" }))
            .replace("\u0001", `<bdi dir="auto">${esc(detail)}</bdi>`)
        : esc(this._t(INCENTIVES[d.incentive]));
      rows.push(`<div class="row">${icon("tag")}<span>${text}</span></div>`);
    }
    if (d.affiliation)
      rows.push(`<div class="row">${icon("user")}<span>${esc(this._t(AFFILIATIONS[d.affiliation]))}</span></div>`);
    return rows.length ? `<div class="band">${rows.join("")}</div>` : "";
  }
  _modBanner(d) {
    const mod = d.moderation;
    if (mod !== "pending" && mod !== "held") return "";
    if (d.viewerRole === "moderator") {
      const msg = typeof d.queueReason === "string" && d.queueReason.trim()
        ? this._t("moderatorBannerReason", { state: mod, reason: d.queueReason.trim() })
        : this._t("moderatorBanner", { state: mod });
      return `<div class="banner${mod === "held" ? " held" : ""}"><div class="row">${icon(mod === "held" ? "warning-triangle" : "clock")}<span>${esc(msg)}</span></div></div>`;
    }
    const key = mod === "held" ? "heldBanner" : "pendingBanner";
    return `<div class="banner${mod === "held" ? " held" : ""}"><div class="row">${icon(mod === "held" ? "warning-triangle" : "clock")}<span>${esc(this._t(key))}</span></div></div>`;
  }
  _verify(d) {
    if (d.moderation === "pending" || d.moderation === "held") return "";
    const counted = this._counted(d);
    const date = d.delivered ? this._abs(d.delivered) : null;
    if (d.verification === "delivered") {
      const sentence = counted
        ? (date ? this._t("countedDelivered", { date }) : this._t("counted"))
        : (date ? this._t("notCountedDelivered", { date }) : this._t("notCounted"));
      return `<div class="verify"><span class="chip">${icon("check", 14)}${esc(this._t("verifiedDelivery"))}</span><p class="counted">${esc(sentence)}</p></div>`;
    }
    const key = d.verification === "ordered" ? "orderedLine"
      : d.verification === "none" ? "noneLine" : "verificationNotStated";
    return `<div class="verify"><p class="notcounted">${esc(this._t(key))}</p></div>`;
  }
  _photos(d) {
    if (!Array.isArray(d.photos)) return "";
    const seenPhoto = new Set();
    const accepted = d.photos.filter((p) => p && typeof p === "object"
      && p.source === "buyer" && p.id !== undefined && p.id !== null && urlOk(p.src)
      && !seenPhoto.has(String(p.id)) && seenPhoto.add(String(p.id)));
    if (!accepted.length) return "";
    const total = accepted.length;
    const unverified = d.verification !== "delivered";
    const header = this._t(unverified ? "photosHeaderUnverified" : "photosHeader",
      { count: bzCount(total, this._sys()) });
    const flagsOf = (p) => [p.aiGenerated && "photoFlagAiGenerated",
      p.aiEnhanced && "photoFlagAiEnhanced", p.edited && "photoFlagEdited"]
      .filter(Boolean).map((k) => this._t(k));
    const anyFlag = accepted.slice(0, 6).some((p) => flagsOf(p).length);
    const thumbs = accepted.slice(0, 6).map((p, i) => {
      const alt = typeof p.alt === "string" && p.alt.trim() ? p.alt.trim() : null;
      const vars = { n: bzCount(i + 1, this._sys()), total: bzCount(total, this._sys()), alt: alt || "" };
      let label = this._t(alt ? (unverified ? "photoAriaTierAlt" : "photoAriaAlt")
        : (unverified ? "photoAriaTier" : "photoAria"), vars);
      const flags = flagsOf(p);
      if (flags.length)
        label = this._t("photoAriaFlagged", { name: label, flags: flags.join(", ") });
      const cap = flags.length ? `<span class="cap">${esc(flags.join(" · "))}</span>` : "";
      return `<button type="button" class="thumb" data-fk="photo-${esc(p.id)}" data-act="photo" data-photo="${esc(p.id)}" data-label="${esc(label)}" aria-label="${esc(label)}"${this._inert() ? ` aria-disabled="true"` : ""}><span class="ph" hidden>${icon("image", 20)}</span><img alt="" loading="lazy" src="${esc(p.src.trim())}">${cap}</button>`;
    }).join("");
    const more = total > 6
      ? `<button type="button" class="thumb more" data-fk="photo-all" data-act="photo-all" aria-label="${esc(this._t("showAllPhotos", { total: bzCount(total, this._sys()) }))}"${this._inert() ? ` aria-disabled="true"` : ""}><bdi>${esc(this._t("morePhotos", { count: bzCount(total - 6, this._sys()) }))}</bdi></button>`
      : "";
    return `<div class="photos"><p class="phead">${icon("image")}<span>${esc(header)}</span></p><div class="strip${anyFlag ? " has-cap" : ""}">${thumbs}${more}</div></div>`;
  }
  _response(d) {
    const r = d.response;
    if (!r || typeof r !== "object") return "";
    const rmod = r.moderation || "published";
    if (!MODS.includes(rmod)) return "";
    if (rmod === "removed")
      return d.viewerRole === "seller"
        ? `<div class="response"><p class="rnote" style="margin:0">${esc(this._t("responseRemoved"))}</p></div>` : "";
    if (!["published","pending","held"].includes(rmod)) return "";
    if (rmod !== "published" && d.viewerRole !== "seller") return "";
    if (typeof r.sellerName !== "string" || !r.sellerName.trim()
        || typeof r.body !== "string" || !r.body.trim()) return "";
    const responded = this._date(r.respondedAt);
    if (!responded || responded < d.reviewed || this._future(responded)) return "";
    const rEdited = this._date(r.editedAt);
    const sameDay = !!(d.edited && this._abs(d.edited) === this._abs(responded));
    const expanded = d.responseExpanded === true;
    const collapsible = d.collapsible === true;
    let banner = "";
    if (rmod !== "published")
      banner = `<div class="rbanner">${icon("clock")}<span>${esc(this._t("responsePending"))}</span></div>`;
    let meta = `${esc(this._t("sellerResponse"))} <span aria-hidden="true">·</span> ${this._time(responded, sameDay)}`;
    if (rEdited && rEdited > responded)
      meta += ` <span aria-hidden="true">·</span> ${esc(this._t("responseEdited", { date: "\u0001" })).replace("\u0001", this._time(rEdited))}`;
    const ordering = d.edited && d.edited > responded
      ? `<p class="rnote">${esc(this._t("responseAfterEdit"))}</p>` : "";
    const report = d.viewerRole !== "seller" ? this._reportBtn(d, "response", r.reported === true) : "";
    return `<section class="response" aria-label="${esc(this._t("responseFrom", { seller: r.sellerName.trim() }))}">${banner}<div class="rhead">${icon("store")}<div><div class="rname" dir="auto"><bdi>${esc(r.sellerName.trim())}</bdi></div><div class="rrole">${meta}</div></div><span style="flex:1"></span>${report}</div>${this._paras(r.body, "rbody", collapsible ? "response" : null, expanded, "")}${collapsible ? this._readMore("response", expanded) : ""}${ordering}</section>`;
  }
  _reportBtn(d, target, reported) {
    const label = this._t(target === "response"
      ? (reported ? "withdrawReportResponse" : "reportResponse")
      : (reported ? "withdrawReport" : "reportReview"));
    return `<button type="button" class="ghost" data-fk="report-${target}" data-act="report" data-target="${target}" aria-pressed="${reported}" aria-label="${esc(label)}"${this._inert() ? ` aria-disabled="true"` : ""}>${icon("flag")}<span>${esc(this._t(reported ? "reported" : "report"))}</span></button>`;
  }
  _pill(d, kind, reason, reasonId) {
    const pressed = d.vote === kind;
    const count = this._displayCount(d, kind);
    const label = this._t(kind === "helpful" ? "helpful" : "notHelpful");
    const visible = count === null ? label
      : this._t("voteCount", { label, count: bzCount(count, this._sys()) });
    const ariaKey = (kind === "helpful" ? "voteAriaHelpful" : "voteAriaNotHelpful")
      + (pressed ? "Pressed" : "") + (count === null ? "" : "Count");
    const aria = this._t(ariaKey, { count: count === null ? "" : bzCount(count, this._sys()) });
    const pending = d.votePending === kind;
    const dis = reason || pending || this._inert();
    const ic = pending
      ? `<span class="spin">${icon("spinner-arc", 18)}</span>`
      : icon(kind === "helpful" ? "thumb-up" : "thumb-down", 18);
    return `<button type="button" class="pill" data-fk="vote-${kind}" data-act="vote" data-kind="${kind}" aria-pressed="${pressed}" aria-label="${esc(aria)}"${pending ? ` aria-busy="true"` : ""}${dis ? ` aria-disabled="true"` : ""}${reasonId ? ` aria-describedby="${reasonId}"` : ""}><span data-icon-slot>${ic}</span><span data-count><bdi>${esc(visible)}</bdi>${pending ? ` ${esc(this._t("saving"))}` : ""}</span></button>`;
  }
  _helpfulRow(d) {
    const own = this._own(d);
    let reason = null, reasonKey = null;
    if (d.moderation === "pending" || d.moderation === "held") reasonKey = "unpublishedVote";
    else if (d.voteDisabledReason)
      reasonKey = { "own-review": "ownVote", seller: "sellerVote",
        "sign-in-required": "signInVote", unpublished: "unpublishedVote" }[d.voteDisabledReason];
    else if (own) reasonKey = "ownVote";
    else if (d.viewerRole === "seller") reasonKey = "sellerVote";
    if (reasonKey) reason = this._t(reasonKey);
    else if (this.hasAttribute("disabled")) reason = this.getAttribute("disabled-reason") || "";
    const reasonId = reason && d.pillsShown ? `vr-${this._uid}` : "";
    let pills = "";
    if (d.pillsShown)
      pills = this._pill(d, "helpful", reason, reasonId)
        + this._pill(d, "not-helpful", reason, reasonId);
    let end = "";
    if (own) {
      end = `<button type="button" class="ghost" data-fk="edit" data-act="edit" aria-label="${esc(this._t("editReviewAria"))}"${this._inert() ? ` aria-disabled="true"` : ""}>${icon("edit")}<span>${esc(this._t("editReview"))}</span></button>`
        + `<button type="button" class="ghost" data-fk="delete" data-act="delete" aria-label="${esc(this._t("deleteReviewAria"))}"${this._inert() ? ` aria-disabled="true"` : ""}>${icon("close")}<span>${esc(this._t("deleteReview"))}</span></button>`
        + `<slot name="author-actions"></slot>`;
    } else {
      end = this._reportBtn(d, "review", d.reported === true);
    }
    let signIn = "";
    if (reasonKey === "signInVote" && urlOk(d.signInHref))
      signIn = ` <a href="${esc(d.signInHref.trim())}">${esc(this._t("signInVote"))}</a>`;
    const fail = (kind, on, key) =>
      `<p class="err" data-fail="${kind}" role="alert"${on ? "" : " hidden"}>${icon("error-cross")}<span>${esc(this._t(key))}</span></p>`;
    return `<div class="helpful">${pills}<span class="spacer"></span>${end}</div>`
      + (reason && d.pillsShown ? `<p class="reason" id="${reasonId}">${esc(reason)}${signIn}</p>` : "")
      + fail("vote", d.voteFailed === true, "voteFailed")
      + fail("report", d.reportFailed === true, "reportFailed");
  }
  _card(d) {
    const hl = [3, 4, 5].includes(Number(this.getAttribute("heading-level")))
      ? Number(this.getAttribute("heading-level")) : 3;
    const title = typeof d.title === "string" && d.title.trim() ? d.title.trim() : null;
    const body = typeof d.body === "string" && d.body.trim() ? d.body : null;
    const name = d.authorName;
    const displayName = name || this._t("nameWithheld");
    const initial = name ? graphemes(name.trim())[0] || "" : "";
    const avatarInner = name
      ? `<span aria-hidden="true">${esc(initial)}</span>`
      : icon("user", 20);
    const avatar = `<span class="avatar" aria-hidden="true">${avatarInner}${name && urlOk(d.avatarUrl) ? `<img alt="" loading="lazy" src="${esc(d.avatarUrl.trim())}">` : ""}</span>`;
    let meta = this._time(d.reviewed, false, true);
    if (typeof d.location === "string" && d.location.trim())
      meta += ` <span aria-hidden="true">·</span> <bdi dir="auto">${esc(d.location.trim())}</bdi>`;
    const author = `<div class="author">${avatar}<div class="who"><div class="name" dir="auto"><bdi>${esc(displayName)}</bdi></div><p class="meta">${meta}</p></div>${this._verify(d)}</div>`;
    const stars = [1, 2, 3, 4, 5].map((i) =>
      icon(i <= d.rating ? "star-fill" : "star", 20, i <= d.rating ? "f" : "e")).join("");
    const rating = `<div class="rating" role="img" aria-label="${esc(this._t("ratedAria", { rating: bzCount(d.rating, this._sys()) }))}"><span class="stars" aria-hidden="true">${stars}</span><span class="numeral" aria-hidden="true"><bdi>${esc(bzCount(d.rating, this._sys()))}</bdi></span><span class="word" aria-hidden="true">${esc(this._t("ratingWord" + d.rating))}</span></div>`;
    const langAttr = typeof d.language === "string"
      && /^[a-zA-Z]{2,3}(-[a-zA-Z0-9]+)*$/.test(d.language.trim())
      ? ` lang="${esc(d.language.trim())}"` : "";
    const titleHtml = title
      ? `<h${hl} dir="auto" aria-label="${esc(title)}"${langAttr}>${esc(title)}</h${hl}>` : "";
    const expanded = d.expanded === true;
    const collapsible = d.collapsible === true;
    let bodyHtml;
    if (body) bodyHtml = this._paras(body, "body", collapsible ? "body" : null, expanded, langAttr)
      + (collapsible ? this._readMore("body", expanded) : "");
    else if (!title) bodyHtml = `<p class="absent">${esc(this._t("noWrittenReview"))}</p>`;
    else bodyHtml = "";
    let editedHtml = "";
    if (d.edited) {
      const respAt = d.response ? this._date(d.response.respondedAt) : null;
      const sameDay = !!(respAt && this._abs(d.edited) === this._abs(respAt));
      const msg = d.previousRating
        ? this._t("editedRating", { date: "\u0001",
            from: bzCount(d.previousRating, this._sys()),
            to: bzCount(d.rating, this._sys()) })
        : this._t("edited", { date: "\u0001" });
      editedHtml = `<p class="edited">${icon("edit")}<span>${esc(msg).replace("\u0001", this._time(d.edited, sameDay))}</span></p>`;
    }
    let variantHtml = "";
    const v = d.variant;
    if (v && typeof v.label === "string" && v.label.trim()) {
      let line = esc(this._t("variantPurchased", { label: "\u0001" }))
        .replace("\u0001", `<bdi dir="auto">${esc(v.label.trim())}</bdi>`);
      if (typeof v.sellerName === "string" && v.sellerName.trim())
        line += " " + esc(this._t("variantSeller", { name: "\u0001" }))
          .replace("\u0001", `<bdi dir="auto">${esc(v.sellerName.trim())}</bdi>`);
      if (typeof v.listingLabel === "string" && v.listingLabel.trim())
        line += " " + esc(this._t("variantListing", { label: "\u0001" }))
          .replace("\u0001", `<bdi dir="auto">${esc(v.listingLabel.trim())}</bdi>`);
      variantHtml = `<p class="variant"><span class="lab">${line}</span></p>`;
      if (d.currentVariantId && v.id !== undefined && v.id !== null
          && String(d.currentVariantId) !== String(v.id))
        variantHtml += `<p class="mismatch">${icon("warning-triangle")}<span>${esc(this._t("variantMismatch"))}</span></p>`;
    } else if (d.variantContext === "pooled") {
      variantHtml = `<p class="variant reserve"><span class="lab">${esc(this._t("variantNotStated"))}</span></p>`;
    } else if (d.variantContext === "single") {
      variantHtml = `<p class="variant reserve" aria-hidden="true"></p>`;
    }
    const ariaLabel = title ? null
      : this._t("reviewBy", { author: displayName, rating: bzCount(d.rating, this._sys()) });
    const disReason = this.hasAttribute("disabled")
      ? this.getAttribute("disabled-reason") : null;
    return `<article${this._dvAttrs()} lang="${this._lang()}"${ariaLabel ? ` aria-label="${esc(ariaLabel)}"` : ""}>`
      + this._disclosure(d) + this._modBanner(d) + author + rating
      + titleHtml + bodyHtml + editedHtml + variantHtml
      + this._photos(d) + this._response(d) + this._helpfulRow(d)
      + (disReason && !d.pillsShown ? `<p class="reason">${esc(disReason)}</p>` : "")
      + `</article>`;
  }
  /* Patch controlled echoes in place: focused node identity survives. */
  _tryPatch() {
    const { d, invalid } = this._data();
    if (invalid || !d || !this._validate(d)) return false;
    if (!["published","pending","held"].includes(d.moderation)) return false;
    const root = this.shadowRoot;
    if (!root.querySelector("article")) return false;
    for (const kind of ["helpful", "not-helpful"]) {
      const pill = root.querySelector(`[data-act="vote"][data-kind="${kind}"]`);
      if (d.pillsShown && !pill) return false;
      if (!pill) continue;
      const keepDisabled = pill.getAttribute("aria-disabled") === "true"
        && d.votePending !== kind;
      const fresh = document.createElement("div");
      fresh.innerHTML = this._pill(d, kind, keepDisabled ? "x" : null,
        pill.getAttribute("aria-describedby") || "");
      const next = fresh.firstElementChild;
      pill.setAttribute("aria-pressed", next.getAttribute("aria-pressed"));
      pill.setAttribute("aria-label", next.getAttribute("aria-label"));
      if (next.hasAttribute("aria-busy")) pill.setAttribute("aria-busy", "true");
      else pill.removeAttribute("aria-busy");
      if (next.hasAttribute("aria-disabled")) pill.setAttribute("aria-disabled", "true");
      else pill.removeAttribute("aria-disabled");
      pill.querySelector("[data-icon-slot]").innerHTML =
        next.querySelector("[data-icon-slot]").innerHTML;
      pill.querySelector("[data-count]").innerHTML =
        next.querySelector("[data-count]").innerHTML;
    }
    const rep = root.querySelector('[data-act="report"][data-target="review"]');
    if (rep && !this._own(d)) {
      const reported = d.reported === true;
      rep.setAttribute("aria-pressed", String(reported));
      rep.setAttribute("aria-label", this._t(reported ? "withdrawReport" : "reportReview"));
      rep.querySelector("span").textContent = this._t(reported ? "reported" : "report");
    }
    for (const target of ["body", "response"]) {
      const btn = root.querySelector(`[data-act="expand"][data-target="${target}"]`);
      const region = root.querySelector(`[data-clamp="${target}"]`);
      const expanded = target === "body" ? d.expanded === true : d.responseExpanded === true;
      if (btn) {
        btn.setAttribute("aria-expanded", String(expanded));
        btn.querySelector("span").textContent =
          this._t(expanded ? "showLess" : "readMore");
        if (expanded) btn.hidden = false;
      }
      if (region) region.classList.toggle("clamp", !expanded);
    }
    for (const [kind, on] of [["vote", d.voteFailed === true],
        ["report", d.reportFailed === true]]) {
      const line = root.querySelector(`[data-fail="${kind}"]`);
      if (line) line.hidden = !on;
    }
    this._echoAnnounce(d);
    return true;
  }
  _click(e) {
    const btn = e.target.closest("[data-act]");
    if (!btn || btn.getAttribute("aria-disabled") === "true") return;
    const { d, invalid } = this._data();
    if (invalid || !d || !this._validate(d)) return;
    const entityId = d.entityId;
    const act = btn.dataset.act;
    if (act === "vote") {
      const previousVote = d.vote || "none";
      const vote = previousVote === btn.dataset.kind ? "none" : btn.dataset.kind;
      if (vote === previousVote) return;
      this._emit("bz-review-helpful-vote",
        { entityId, vote, previousVote, value: vote, previousValue: previousVote }, true);
    } else if (act === "report") {
      const target = btn.dataset.target;
      const reported = !(target === "response"
        ? d.response && d.response.reported === true : d.reported === true);
      this._emit("bz-review-report", { entityId, reported, target }, true);
    } else if (act === "photo") {
      const photos = Array.isArray(d.photos) ? d.photos : [];
      const p = photos.find((x) => x && String(x.id) === btn.dataset.photo);
      this._emit("bz-review-photo-select", { entityId, photoId: p ? p.id : btn.dataset.photo });
    } else if (act === "photo-all") {
      const total = (Array.isArray(d.photos) ? d.photos : [])
        .filter((p) => p && p.source === "buyer" && p.id != null && urlOk(p.src)).length;
      this._emit("bz-review-photo-select", { entityId, photoId: null, photoCount: total });
    } else if (act === "expand") {
      const target = btn.dataset.target;
      const previousExpanded = target === "body"
        ? d.expanded === true : d.responseExpanded === true;
      const expanded = !previousExpanded;
      this._emit("bz-review-expand-change",
        { entityId, expanded, previousExpanded, target,
          value: expanded, previousValue: previousExpanded }, true);
    } else if (act === "edit") {
      this._emit("bz-review-edit-request", { entityId });
    } else if (act === "delete") {
      this._emit("bz-review-delete-request", { entityId });
    } else if (act === "canonical") {
      this._emit("bz-review-canonical-select",
        { entityId, canonicalReviewId: d.canonicalReviewId });
    } else if (act === "removed-toggle") {
      this._removedOpen = !this._removedOpen;
      this._render();
    }
  }
}
for (const [prop, attr] of Object.entries(PROPS)) {
  Object.defineProperty(BzReviewCard.prototype, prop, {
    get() { return this.getAttribute(attr); },
    set(v) { v === null || v === undefined
      ? this.removeAttribute(attr) : this.setAttribute(attr, String(v)); },
  });
}
for (const [prop, attr] of Object.entries(BOOL_PROPS)) {
  Object.defineProperty(BzReviewCard.prototype, prop, {
    get() { return this.hasAttribute(attr); },
    set(v) { v ? this.setAttribute(attr, "") : this.removeAttribute(attr); },
  });
}
for (const [prop, attr] of Object.entries(NUM_PROPS)) {
  Object.defineProperty(BzReviewCard.prototype, prop, {
    get() { const v = this.getAttribute(attr); return v === null ? null : Number(bzFold(v)); },
    set(v) { v === null || v === undefined
      ? this.removeAttribute(attr) : this.setAttribute(attr, String(v)); },
  });
}
if (!customElements.get("bz-review-card"))
  customElements.define("bz-review-card", BzReviewCard);
