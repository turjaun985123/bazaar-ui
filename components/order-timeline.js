/**
 * bz-order-timeline — one parcel, one journey, exception-first.
 * Controlled, zero imports, no data defaults: absent/unknown status or
 * empty events render unavailable; malformed data renders error, never
 * a demo journey. Closed 6-stage delivery spine (return/refund are
 * separate journeys), absolute Asia/Dhaka timestamps, ETA range with
 * provenance and was/now slip (no countdown, no percent), label-created
 * distinct from handed-to-courier (tracking ID suppressed until the
 * acceptance scan), COD due hero at the delivery step, failed attempts
 * kept visible, freshness/stale/offline labelled. Money integer poisha.
 * Bangla draft (BN_REVIEWED=false): bn renders labelled English fallback.
 * variant: loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay; absent/unknown=default.
 * Slot: support-note. Events: bz-parcel-action,
 * bz-parcel-tracking-copy, bz-parcel-tracking-copy-failed.
 */
const BN_REVIEWED = false;
/* bz-strings:begin */
const STRINGS = { en: {
fallbackNote:"Bangla translation is in review; showing English.",
stagePlaced:"Order placed",stageConfirmed:"Confirmed",stagePacked:"Packed",
stageHandedToCourier:"Handed to courier",stageOutForDelivery:"Out for delivery",stageDelivered:"Delivered",
stageReturnRequested:"Return requested",stageReturnApproved:"Return approved",
stageReturnHandedOver:"Return handed over",stageReturnReceived:"Return received",
stageReturnInspected:"Return inspected",stageReturnClosed:"Return closed",
stageRefundApproved:"Refund approved",stageRefundSent:"Refund sent",stageRefundReceived:"Refund received",
statusPlaced:"Order placed",statusConfirmed:"Confirmed",statusPacked:"Packed",statusLabelCreated:"Packed",
statusHandedToCourier:"Handed to courier",statusInTransit:"In transit",statusOutForDelivery:"Out for delivery",
statusDeliveryFailed:"Delivery failed",statusOnHold:"On hold",statusDelivered:"Delivered",statusCancelled:"Cancelled",
statusReturnRequested:"Return requested",statusReturnApproved:"Return approved",statusReturnRejected:"Return rejected",
statusReturnHandedOver:"Return handed over",statusReturnReceived:"Return received",
statusReturnInspected:"Return inspected",statusReturnClosed:"Return closed",
statusRefundPending:"Refund pending",statusRefundApproved:"Refund approved",statusRefundSent:"Refund sent",
statusRefundReceived:"Refund received",statusRefundFailed:"Refund failed",statusUnavailable:"Status unavailable",
kindLabelCreated:"Label created — not yet handed to courier",kindInTransit:"In transit",
kindHubArrived:"Arrived at hub",kindAttemptFailed:"Attempt {count} failed",
kindRescheduleRequested:"Reschedule requested",kindRescheduleConfirmed:"Reschedule confirmed",
kindRescheduleDeclined:"Reschedule declined",kindHoldStarted:"Hold started",kindHoldReleased:"Hold released",
kindAddressCorrected:"Address corrected",kindPhoneCorrected:"Phone number corrected",
kindCodCollected:"Cash collected",kindCancelled:"Cancelled",kindReturnRejected:"Return rejected",
kindRefundFailed:"Refund failed",kindRefundPending:"Refund pending",kindNoteAdded:"Note added",
sourceMarketplace:"Marketplace update",sourceSeller:"Seller update",sourceCourier:"Courier scan",
sourceRider:"Rider update",sourceBuyer:"Recorded from you",sourceSystem:"System update",
currentWord:"Now",attentionWord:"Attention",noScan:"No separate scan recorded",
didNotHappen:"(did not happen)",notDelivered:"(not delivered)",
unavailableBody:"Delivery status is not available for this parcel right now.",
errorHeading:"Delivery status could not be shown",
errorBody:"The tracking information for this parcel is incomplete or inconsistent. Your order itself is not affected.",
loadingStatus:"Loading delivery status",
freshUpdated:"Status updated {datetime}",freshChecked:"Last checked with courier {datetime}",
zoneNote:"All times Asia/Dhaka",
stale:"Last known status — courier not checked since {datetime}. This may have changed.",
offline:"You are offline — showing last known status from {datetime}",
etaExpected:"Expected {range}",etaArrivingToday:"Arriving today, {date}",etaSlot:"{range}, {slot} slot",
etaUpdated:"Updated {datetime}",etaUpdatedMissing:"Estimate time not recorded",
etaOriginally:"Originally expected {range}.",etaBasisCourier:"Courier estimate",
etaBasisSeller:"Seller estimate",etaBasisMarketplace:"Marketplace estimate",etaBasisSlot:"Slot booked",
etaAbsentEarly:"Arrival estimate not available yet",
etaAbsentLate:"Arrival estimate not available — last courier update {datetime}",
etaOverdue:"Later than expected — was expected by {date}. Last courier update {datetime}.",
etaBeforeUpdate:"Estimate before this update: {eta}",
deliveredFact:"Delivered {datetime}",cancelledFact:"Cancelled {datetime}",
returnFact:"{status} {datetime}",refundFact:"{status} {datetime}",
glossToday:"today",glossYesterday:"yesterday",glossDaysAgo:"{count} days ago",glossTomorrow:"tomorrow",
payOnDelivery:"Pay on delivery",nothingToPay:"Nothing to pay on delivery — {amount} paid",
dueUnconfirmed:"Amount due on delivery not confirmed",
advanceLine:"{advance} paid in advance; pay {due} at the door",
paidLine:"Paid {amount}",collectedLine:"Collected {amount} on {datetime}",
collectionUnrecorded:"Delivered — collection of {amount} not yet recorded",
partialLine:"Collected {collected} of {due}; {remaining} still due",
partialNoRemaining:"Collected {collected} of {due}",
moneyMismatch:"Amounts for this parcel do not add up — contact support",
refundLine:"Refund of {amount} to {destination}.",
refundClock:"Clock started at {trigger}, {date}.",refundExpectedBy:"Expected by {date}.",
refundExpectedUnknown:"Expected date not yet confirmed.",
refundPendingLine:"Refund pending: {amount}",
triggerCancellation:"cancellation",triggerReturnReceived:"return received",
triggerReturnInspected:"return inspection",triggerDisputeDecision:"dispute decision",
inspectBeforePay:"You may open and check the parcel before paying.",
inspectAfterPay:"Pay first, then check with the rider present.",
noInspection:"Inspection at the door is not offered for this parcel.",
inspectionTerms:"Door inspection terms",
trackingId:"Tracking ID",copy:"Copy",copied:"Copied",copyFailed:"Copy failed — select the ID to copy it",
trackOn:"Track on {courier}",
failedHeading:"Delivery attempt failed",failedHeadingCount:"Delivery attempt {count} failed",
exhaustedHeading:"Delivery could not be completed",
attemptOf:"Attempt {count} of {max}",nextAttempt:"Next attempt expected {date}",
nextAttemptNone:"Next attempt not yet scheduled",
returningToSeller:"The parcel is returning to the seller.",
noAdvanceRefund:"No advance was paid; nothing to refund.",
holdHeading:"On hold",holdSince:"On hold since {datetime}.",
holdOwnerBuyer:"Waiting for you to release this hold.",holdOwnerSeller:"Waiting for the seller.",
holdOwnerCourier:"Waiting for the courier.",holdOwnerMarketplace:"Waiting for the marketplace.",
cancelledHeading:"Cancelled",cancelledBy:"Cancelled by {who} on {datetime}.",
byBuyer:"you",bySeller:"the seller",byMarketplace:"the marketplace",byCourier:"the courier",bySystem:"the system",
noActionNeeded:"No action needed from you.",
refundFailedHeading:"Refund failed",returnRejectedHeading:"Return rejected",
reasonBuyerUnreachable:"The rider could not reach you by phone.",
reasonBuyerUnavailable:"No one was available to receive the parcel.",
reasonAddressIncomplete:"The address needs more detail to find.",
reasonAddressNotFound:"The rider could not find the address.",
reasonRefusedAtDoor:"The parcel was refused at the door.",
reasonCodNotReady:"Payment was not ready at the door.",
reasonAreaInaccessible:"The area could not be reached (weather or road conditions).",
reasonCourierTime:"The rider ran out of time for this route.",
reasonWrongParcel:"The wrong parcel was sent out for delivery.",
reasonNotRecorded:"The courier did not record a reason.",
holdAddressVerification:"The address needs verification.",holdPaymentVerification:"Payment needs verification.",
holdSellerRequest:"The seller asked for a hold.",holdCourierCapacity:"Courier capacity is full for this route.",
holdWeatherDisruption:"Weather is disrupting delivery.",holdCustomsOrHub:"Held at a hub for processing.",
actionReschedule:"Reschedule delivery",actionContactSupport:"Contact support",
actionContactSeller:"Contact seller",actionConfirmAddress:"Confirm address",
actionConfirmReceipt:"Confirm receipt",actionReportProblem:"Report a problem",
actionCancelOrder:"Cancel order",actionRequestReturn:"Request return",actionViewRefund:"View refund",
rescheduleWaiting:"Reschedule requested {datetime} — waiting for courier confirmation",
summaryStatus:"Parcel status: {status}.",summaryFailed:"Parcel status: delivery attempt {count} failed on {date}.",
summaryDelivered:"Parcel status: delivered {datetime}.",
takaAmount:"{amount} taka"
/* Draft only, glossary terms; never renders while BN_REVIEWED is false. */
}, bn: {
stagePlaced:"অর্ডার হয়েছে",stageConfirmed:"নিশ্চিত হয়েছে",stagePacked:"প্যাক করা হয়েছে",
stageHandedToCourier:"কুরিয়ারে দেওয়া হয়েছে",stageOutForDelivery:"ডেলিভারির জন্য বেরিয়েছে",
stageDelivered:"ডেলিভারি হয়েছে",statusUnavailable:"অবস্থা পাওয়া যাচ্ছে না",
payOnDelivery:"ডেলিভারির সময় পরিশোধ",trackingId:"ট্র্যাকিং নম্বর",copy:"কপি করুন",
loadingStatus:"ডেলিভারির অবস্থা লোড হচ্ছে",
fallbackNote:"বাংলা অনুবাদ পর্যালোচনায় আছে; ইংরেজি দেখানো হচ্ছে।",stageReturnRequested:"ফেরতের অনুরোধ করা হয়েছে",
stageReturnApproved:"ফেরত অনুমোদিত হয়েছে",stageReturnHandedOver:"ফেরত হস্তান্তর করা হয়েছে",
stageReturnReceived:"ফেরত পাওয়া গেছে",stageReturnInspected:"ফেরত পরীক্ষা করা হয়েছে",
stageReturnClosed:"ফেরত বন্ধ হয়েছে",stageRefundApproved:"টাকা ফেরত অনুমোদিত হয়েছে",
stageRefundSent:"টাকা ফেরত পাঠানো হয়েছে",stageRefundReceived:"টাকা ফেরত পাওয়া গেছে",
statusPlaced:"অর্ডার হয়েছে",statusConfirmed:"নিশ্চিত হয়েছে",
statusPacked:"প্যাক করা হয়েছে",statusLabelCreated:"প্যাক করা হয়েছে",
statusHandedToCourier:"কুরিয়ারে দেওয়া হয়েছে",statusInTransit:"পথে আছে",
statusOutForDelivery:"ডেলিভারির জন্য বেরিয়েছে",statusDeliveryFailed:"ডেলিভারি ব্যর্থ হয়েছে",
statusOnHold:"আটকে আছে",statusDelivered:"ডেলিভারি হয়েছে",
statusCancelled:"বাতিল হয়েছে",statusReturnRequested:"ফেরতের অনুরোধ করা হয়েছে",
statusReturnApproved:"ফেরত অনুমোদিত হয়েছে",statusReturnRejected:"ফেরত প্রত্যাখ্যান করা হয়েছে",
statusReturnHandedOver:"ফেরত হস্তান্তর করা হয়েছে",statusReturnReceived:"ফেরত পাওয়া গেছে",
statusReturnInspected:"ফেরত পরীক্ষা করা হয়েছে",statusReturnClosed:"ফেরত বন্ধ হয়েছে",
statusRefundPending:"টাকা ফেরত বাকি আছে",statusRefundApproved:"টাকা ফেরত অনুমোদিত হয়েছে",
statusRefundSent:"টাকা ফেরত পাঠানো হয়েছে",statusRefundReceived:"টাকা ফেরত পাওয়া গেছে",
statusRefundFailed:"টাকা ফেরত ব্যর্থ হয়েছে",kindLabelCreated:"লেবেল তৈরি হয়েছে — এখনো কুরিয়ারে দেওয়া হয়নি",
kindInTransit:"পথে আছে",kindHubArrived:"হাবে পৌঁছেছে",
kindAttemptFailed:"{count} নম্বর চেষ্টা ব্যর্থ হয়েছে",kindRescheduleRequested:"নতুন সময়ের অনুরোধ করা হয়েছে",
kindRescheduleConfirmed:"নতুন সময় নিশ্চিত হয়েছে",kindRescheduleDeclined:"নতুন সময়ের অনুরোধ গ্রহণ করা হয়নি",
kindHoldStarted:"আটকে রাখা শুরু হয়েছে",kindHoldReleased:"আটকে রাখা ছেড়ে দেওয়া হয়েছে",
kindAddressCorrected:"ঠিকানা ঠিক করা হয়েছে",kindPhoneCorrected:"ফোন নম্বর ঠিক করা হয়েছে",
kindCodCollected:"নগদ টাকা নেওয়া হয়েছে",kindCancelled:"বাতিল হয়েছে",
kindReturnRejected:"ফেরত প্রত্যাখ্যান করা হয়েছে",kindRefundFailed:"টাকা ফেরত ব্যর্থ হয়েছে",
kindRefundPending:"টাকা ফেরত বাকি আছে",kindNoteAdded:"নোট যোগ করা হয়েছে",
sourceMarketplace:"মার্কেটপ্লেসের হালনাগাদ",sourceSeller:"বিক্রেতার হালনাগাদ",
sourceCourier:"কুরিয়ারের স্ক্যান",sourceRider:"রাইডারের হালনাগাদ",
sourceBuyer:"আপনার কাছ থেকে রেকর্ড করা",sourceSystem:"সিস্টেমের হালনাগাদ",
currentWord:"এখন",attentionWord:"মনোযোগ দিন",
noScan:"আলাদা স্ক্যান রেকর্ড হয়নি",didNotHappen:"(হয়নি)",
notDelivered:"(ডেলিভারি হয়নি)",unavailableBody:"এই পার্সেলের ডেলিভারির অবস্থা এখন পাওয়া যাচ্ছে না।",
errorHeading:"ডেলিভারির অবস্থা দেখানো যায়নি",errorBody:"এই পার্সেলের ট্র্যাকিং তথ্য অসম্পূর্ণ বা অসঙ্গত। আপনার অর্ডারে এর প্রভাব পড়েনি।",
freshUpdated:"অবস্থা হালনাগাদ হয়েছে {datetime}",freshChecked:"কুরিয়ারের সঙ্গে শেষ যাচাই {datetime}",
zoneNote:"সব সময় Asia/Dhaka",stale:"শেষ জানা অবস্থা — {datetime} থেকে কুরিয়ার যাচাই হয়নি। এটি বদলে যেতে পারে।",
offline:"আপনি অফলাইনে আছেন — {datetime} থেকে শেষ জানা অবস্থা দেখানো হচ্ছে",etaExpected:"আসার কথা {range}",
etaArrivingToday:"আজই আসছে, {date}",etaSlot:"{range}, {slot} স্লট",
etaUpdated:"হালনাগাদ হয়েছে {datetime}",etaUpdatedMissing:"আনুমানিক সময় রেকর্ড হয়নি",
etaOriginally:"আগে আসার কথা ছিল {range}।",etaBasisCourier:"কুরিয়ারের অনুমান",
etaBasisSeller:"বিক্রেতার অনুমান",etaBasisMarketplace:"মার্কেটপ্লেসের অনুমান",
etaBasisSlot:"স্লট বুক করা",etaAbsentEarly:"আসার অনুমান এখনো পাওয়া যাচ্ছে না",
etaAbsentLate:"আসার অনুমান পাওয়া যাচ্ছে না — কুরিয়ারের শেষ হালনাগাদ {datetime}",etaOverdue:"আশার চেয়ে দেরি হচ্ছে — {date}-এর মধ্যে আসার কথা ছিল। কুরিয়ারের শেষ হালনাগাদ {datetime}।",
etaBeforeUpdate:"এই হালনাগাদের আগের অনুমান: {eta}",deliveredFact:"ডেলিভারি হয়েছে {datetime}",
cancelledFact:"বাতিল হয়েছে {datetime}",returnFact:"{status} {datetime}",
refundFact:"{status} {datetime}",glossToday:"আজ",
glossYesterday:"গতকাল",glossDaysAgo:"{count} দিন আগে",
glossTomorrow:"আগামীকাল",nothingToPay:"ডেলিভারিতে কিছু দিতে হবে না — {amount} পরিশোধ করা হয়েছে",
dueUnconfirmed:"ডেলিভারিতে দিতে হবে এমন টাকার পরিমাণ নিশ্চিত হয়নি",advanceLine:"{advance} আগাম পরিশোধ করা হয়েছে; দরজায় {due} দিন",
paidLine:"{amount} পরিশোধ করা হয়েছে",collectedLine:"{datetime}-এ {amount} নেওয়া হয়েছে",
collectionUnrecorded:"ডেলিভারি হয়েছে — {amount} নেওয়ার রেকর্ড এখনো হয়নি",partialLine:"{due}-এর মধ্যে {collected} নেওয়া হয়েছে; {remaining} এখনো বাকি",
partialNoRemaining:"{due}-এর মধ্যে {collected} নেওয়া হয়েছে",moneyMismatch:"এই পার্সেলের টাকার হিসাব মিলছে না — সাপোর্টে যোগাযোগ করুন",
refundLine:"{destination}-এ {amount} ফেরত।",refundClock:"ঘড়ি শুরু হয়েছে {trigger} থেকে, {date}।",
refundExpectedBy:"{date}-এর মধ্যে আসার কথা।",refundExpectedUnknown:"আসার তারিখ এখনো নিশ্চিত হয়নি।",
refundPendingLine:"টাকা ফেরত বাকি: {amount}",triggerCancellation:"বাতিল",
triggerReturnReceived:"ফেরত পাওয়া",triggerReturnInspected:"ফেরত পরীক্ষা",
triggerDisputeDecision:"বিরোধের সিদ্ধান্ত",inspectBeforePay:"পরিশোধের আগে পার্সেল খুলে দেখতে পারবেন।",
inspectAfterPay:"আগে পরিশোধ করুন, তারপর রাইডারের সামনে দেখুন।",noInspection:"এই পার্সেলের জন্য দরজায় পরীক্ষা দেওয়া হয় না।",
inspectionTerms:"দরজায় পরীক্ষার শর্ত",copied:"কপি হয়েছে",
copyFailed:"কপি ব্যর্থ হয়েছে — আইডিটি বেছে নিয়ে কপি করুন",trackOn:"{courier}-এ ট্র্যাক করুন",
failedHeading:"ডেলিভারির চেষ্টা ব্যর্থ হয়েছে",failedHeadingCount:"ডেলিভারির {count} নম্বর চেষ্টা ব্যর্থ হয়েছে",
exhaustedHeading:"ডেলিভারি সম্পূর্ণ করা যায়নি",attemptOf:"{max}টির মধ্যে {count} নম্বর চেষ্টা",
nextAttempt:"পরের চেষ্টা {date} হওয়ার কথা",nextAttemptNone:"পরের চেষ্টা এখনো নির্ধারিত হয়নি",
returningToSeller:"পার্সেলটি বিক্রেতার কাছে ফিরে যাচ্ছে।",noAdvanceRefund:"আগাম টাকা দেওয়া হয়নি; ফেরত দেওয়ার কিছু নেই।",
holdHeading:"আটকে আছে",holdSince:"{datetime} থেকে আটকে আছে।",
holdOwnerBuyer:"এই আটকে রাখা ছাড়তে আপনার অপেক্ষা করা হচ্ছে।",holdOwnerSeller:"বিক্রেতার অপেক্ষা করা হচ্ছে।",
holdOwnerCourier:"কুরিয়ারের অপেক্ষা করা হচ্ছে।",holdOwnerMarketplace:"মার্কেটপ্লেসের অপেক্ষা করা হচ্ছে।",
cancelledHeading:"বাতিল হয়েছে",cancelledBy:"{datetime}-এ {who} বাতিল করেছেন।",
byBuyer:"আপনি",bySeller:"বিক্রেতা",
byMarketplace:"মার্কেটপ্লেস",byCourier:"কুরিয়ার",
bySystem:"সিস্টেম",noActionNeeded:"আপনার কিছু করার দরকার নেই।",
refundFailedHeading:"টাকা ফেরত ব্যর্থ হয়েছে",returnRejectedHeading:"ফেরত প্রত্যাখ্যান করা হয়েছে",
reasonBuyerUnreachable:"রাইডার ফোনে আপনাকে পাননি।",reasonBuyerUnavailable:"পার্সেল নেওয়ার মতো কেউ ছিলেন না।",
reasonAddressIncomplete:"খুঁজে পেতে ঠিকানায় আরও বিবরণ দরকার।",reasonAddressNotFound:"রাইডার ঠিকানা খুঁজে পাননি।",
reasonRefusedAtDoor:"দরজায় পার্সেলটি নিতে অস্বীকার করা হয়েছে।",reasonCodNotReady:"দরজায় পরিশোধ প্রস্তুত ছিল না।",
reasonAreaInaccessible:"এলাকায় পৌঁছানো যায়নি (আবহাওয়া বা রাস্তার অবস্থা)।",reasonCourierTime:"এই রুটের জন্য রাইডারের সময় শেষ হয়ে গেছে।",
reasonWrongParcel:"ডেলিভারির জন্য ভুল পার্সেল পাঠানো হয়েছে।",reasonNotRecorded:"কুরিয়ার কোনো কারণ রেকর্ড করেনি।",
holdAddressVerification:"ঠিকানা যাচাই করা দরকার।",holdPaymentVerification:"পরিশোধ যাচাই করা দরকার।",
holdSellerRequest:"বিক্রেতা আটকে রাখতে বলেছেন।",holdCourierCapacity:"এই রুটে কুরিয়ারের ধারণক্ষমতা পূর্ণ।",
holdWeatherDisruption:"আবহাওয়া ডেলিভারিতে ব্যাঘাত ঘটাচ্ছে।",holdCustomsOrHub:"প্রক্রিয়াকরণের জন্য হাবে আটকে আছে।",
actionReschedule:"ডেলিভারির নতুন সময় ঠিক করুন",actionContactSupport:"সাপোর্টে যোগাযোগ করুন",
actionContactSeller:"বিক্রেতার সঙ্গে যোগাযোগ করুন",actionConfirmAddress:"ঠিকানা নিশ্চিত করুন",
actionConfirmReceipt:"পাওয়ার বিষয়টি নিশ্চিত করুন",actionReportProblem:"সমস্যা জানান",
actionCancelOrder:"অর্ডার বাতিল করুন",actionRequestReturn:"ফেরতের অনুরোধ করুন",
actionViewRefund:"টাকা ফেরত দেখুন",rescheduleWaiting:"{datetime}-এ নতুন সময়ের অনুরোধ করা হয়েছে — কুরিয়ারের নিশ্চিতকরণের অপেক্ষায়",
summaryStatus:"পার্সেলের অবস্থা: {status}।",summaryFailed:"পার্সেলের অবস্থা: {date}-এ ডেলিভারির {count} নম্বর চেষ্টা ব্যর্থ হয়েছে।",
summaryDelivered:"পার্সেলের অবস্থা: {datetime}-এ ডেলিভারি হয়েছে।",takaAmount:"{amount} টাকা"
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
receipt:'<path d="M6.2 20.2V5.4a1.6 1.6 0 0 1 1.6-1.6h8.4a1.6 1.6 0 0 1 1.6 1.6v14.8l-1.9-1.8-2 1.8-1.9-1.8-2 1.8-1.9-1.8-1.9 1.8Z"/><path d="M9.4 9.2h5.2M9.4 12.8h5.2"/>',
"check-disc":'<circle cx="12" cy="12" r="8.4"/><path d="M8.2 12.4l2.6 2.6 5-5.4"/>',
box:'<path d="M12 3.8l7.6 4.2v8.4L12 20.6l-7.6-4.2V8Z"/><path d="M4.4 8L12 12.2 19.6 8M12 12.2v8.4"/>',
truck:'<path d="M3.4 6h10.8v9.8H3.4Z"/><path d="M14.2 9.8h3.2l3.2 3.6v2.4h-6.4"/><circle cx="7.4" cy="18.4" r="1.5" fill="currentColor" stroke="none"/><circle cx="17" cy="18.4" r="1.5" fill="currentColor" stroke="none"/>',
"package-check":'<path d="M4.4 8.2L7 4.6h10l2.6 3.6"/><path d="M4.4 8.2h15.2v11H4.4Z"/><path d="M8.8 14l2.4 2.4 4.2-4.6"/>',
"return-arrow":'<path d="M19 18.6v-5.2a4.6 4.6 0 0 0-4.6-4.6H6.2"/><path d="M10 5L5.8 8.8 10 12.6"/>',
eye:'<path d="M3.5 12c2.5-4.5 5.5-6.5 8.5-6.5s6 2 8.5 6.5c-2.5 4.5-5.5 6.5-8.5 6.5s-6-2-8.5-6.5Z"/><circle cx="12" cy="12" r="2.8"/>',
"check-disc-fill":'<path fill="currentColor" fill-rule="evenodd" stroke="none" d="M3.6 12a8.4 8.4 0 1 0 16.8 0a8.4 8.4 0 1 0-16.8 0Z M7.18 13.48L10.86 16.9L16.88 10.42L15.12 8.78L10.74 13.5L8.82 11.72Z"/><circle cx="12" cy="12" r="8.4" fill="none"/>',
"refund-arrow":'<path d="M18.8 8.1A7.8 7.8 0 0 0 5.2 8.1M8.6 6.4L5.2 8.1l1.2 3.8"/><circle cx="12" cy="13.4" r="3.4"/>',
check:'<path d="M4 12.8l5.2 5.2L20 6.8"/>',
clock:'<circle cx="12" cy="12" r="8.4"/><path d="M12 7.4V12l3.4 2"/>',
calendar:'<rect x="4" y="5.4" width="16" height="15" rx="3"/><path d="M8 3.8v3.6M16 3.8v3.6M4 10.4h16"/><circle cx="12" cy="15.4" r="1.5" fill="currentColor" stroke="none"/>',
"warning-triangle":'<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
"error-cross":'<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
"info-circle":'<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
"pay-cod":'<path d="M6.2 5.6h11.6a2 2 0 0 1 2 2v10.8a2 2 0 0 1-2 2H6.2a2 2 0 0 1-2-2V7.6a2 2 0 0 1 2-2Z"/><path d="M4.2 9.6h15.6M12 5.6v4"/><circle cx="12" cy="15" r="2.6"/>',
copy:'<path d="M8.5 15.5h-2a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v2"/><path d="M10.5 8.5h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Z"/>',
external:'<path d="M10 5H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/><path d="M13.5 4.5h6v6M19.5 4.5L11 13"/>',
generic:'<path d="M7.5 3.9h9a3.6 3.6 0 0 1 3.6 3.6v9a3.6 3.6 0 0 1-3.6 3.6h-9a3.6 3.6 0 0 1-3.6-3.6v-9a3.6 3.6 0 0 1 3.6-3.6Z" stroke-dasharray="3.4 2.6"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>'};
const FLIP = new Set(["truck", "return-arrow", "external"]);
const icon = (k, s) => `<svg class="${FLIP.has(k) ? "fl" : ""}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" data-icon="${k}">${ICONS[k] || ICONS.generic}</svg>`;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const ATTRS = ("entity-id journey status status-at status-source updated-at last-checked-at now " +
"eta-earliest eta-latest eta-updated-at eta-original-earliest eta-original-latest eta-basis slot-label " +
"next-attempt-date max-attempts attempt-count attempts-exhausted returning-to-seller hold-owner " +
"tracking-id tracking-url courier-name payment-method due-on-delivery-poisha paid-poisha advance-poisha " +
"collected-poisha collected-at due-remaining-poisha refund-pending-poisha total-poisha currency inspection " +
"inspection-terms-url refund-destination-label refund-clock-trigger refund-clock-at refund-expected-by " +
"stale-after-minutes offline loading readonly error announce heading-level locale numerals lang theme variant motion " +
"receipt-confirmable events actions strings").split(" ");
const BOOLS = new Set(["attempts-exhausted", "returning-to-seller", "offline", "loading", "readonly", "receipt-confirmable"]);
const DESIGN_VARIANTS = ["loud-bazaar", "premium-river", "neo-brutal", "rickshaw-art",
  "swiss-grid", "night-market", "deal-machine", "soft-clay"];
const JOURNEYS = {
  delivery: { stages: ["placed", "confirmed", "packed", "handed-to-courier", "out-for-delivery", "delivered"],
    icons: ["receipt", "check-disc", "box", "truck", "truck", "package-check"],
    statuses: ["placed", "confirmed", "packed", "label-created", "handed-to-courier", "in-transit",
      "out-for-delivery", "delivery-failed", "on-hold", "delivered", "cancelled"],
    subs: { "label-created": 2, "in-transit": 3, "hub-arrived": 3, "attempt-failed": 4,
      "reschedule-requested": 4, "reschedule-confirmed": 4, "reschedule-declined": 4, "cod-collected": 5 } },
  return: { stages: ["return-requested", "return-approved", "return-handed-over", "return-received",
      "return-inspected", "return-closed"],
    icons: ["return-arrow", "check-disc", "box", "package-check", "eye", "check-disc-fill"],
    statuses: ["return-requested", "return-approved", "return-rejected", "return-handed-over",
      "return-received", "return-inspected", "return-closed"],
    subs: { "return-rejected": 1 } },
  refund: { stages: ["refund-approved", "refund-sent", "refund-received"],
    icons: ["refund-arrow", "refund-arrow", "check-disc-fill"],
    statuses: ["refund-pending", "refund-approved", "refund-sent", "refund-received", "refund-failed"],
    subs: { "refund-pending": 0, "refund-failed": 0 } },
};
const FLOAT_SUBS = ["hold-started", "hold-released", "address-corrected", "phone-corrected", "note-added", "cancelled"];
const SOURCES = ["marketplace", "seller", "courier", "rider", "buyer", "system"];
const REASONS = ["buyer-unreachable", "buyer-unavailable", "address-incomplete", "address-not-found",
  "refused-at-door", "cod-not-ready", "area-inaccessible", "courier-time", "wrong-parcel", "reason-not-recorded"];
const HOLD_REASONS = ["address-verification", "payment-verification", "seller-request", "courier-capacity",
  "weather-disruption", "customs-or-hub", "reason-not-recorded"];
const ACTIONS = ["reschedule", "contact-support", "contact-seller", "confirm-address", "confirm-receipt",
  "report-problem", "cancel-order", "request-return", "view-refund", "copy-tracking"];
const MONEY_ATTRS = ["due-on-delivery-poisha", "paid-poisha", "advance-poisha", "collected-poisha",
  "due-remaining-poisha", "refund-pending-poisha", "total-poisha"];
const STALE_MIN = { "out-for-delivery": 120, "delivery-failed": 720, "on-hold": 720,
  "handed-to-courier": 1440, "in-transit": 1440, placed: 2880, confirmed: 2880, packed: 2880, "label-created": 2880 };
const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MO = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DT_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const parseDT = (v) => {
  if (typeof v !== "string" || !DT_RE.test(v)) return null;
  const t = Date.parse(v);
  return Number.isFinite(t) ? t : null;
};
const parseDate = (v) => {
  if (typeof v !== "string" || !DATE_RE.test(v)) return null;
  const [y, m, d] = v.split("-").map(Number);
  const t = Date.UTC(y, m - 1, d);
  const u = new Date(t);
  return u.getUTCFullYear() === y && u.getUTCMonth() === m - 1 && u.getUTCDate() === d ? { y, m, d, t } : null;
};
const dhakaParts = (t) => {
  const p = {};
  for (const x of new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", weekday: "short",
    year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit",
    hourCycle: "h23" }).formatToParts(new Date(t))) p[x.type] = x.value;
  return { wd: p.weekday, y: +p.year, m: +p.month, d: +p.day, hh: +p.hour % 24, mm: +p.minute };
};
const fmtDT = (t) => {
  const p = dhakaParts(t);
  const h12 = p.hh % 12 === 0 ? 12 : p.hh % 12;
  return `${p.wd} ${p.d} ${MO[p.m - 1]} ${p.y}, ${h12}:${String(p.mm).padStart(2, "0")} ${p.hh < 12 ? "AM" : "PM"}`;
};
const fmtDateObj = (o) => `${WD[new Date(o.t).getUTCDay()]} ${o.d} ${MO[o.m - 1]} ${o.y}`;
const fmtRange = (a, b) => {
  if (a.t === b.t) return fmtDateObj(a);
  if (a.y === b.y && a.m === b.m)
    return `${WD[new Date(a.t).getUTCDay()]} ${a.d} – ${WD[new Date(b.t).getUTCDay()]} ${b.d} ${MO[b.m - 1]} ${b.y}`;
  return `${fmtDateObj(a)} – ${fmtDateObj(b)}`;
};
const dhakaDateT = (t) => { const p = dhakaParts(t); return Date.UTC(p.y, p.m - 1, p.d); };
const validUrl = (v, tel) => typeof v === "string" && v.length > 0 &&
  (/^https:\/\//i.test(v) || (tel && /^tel:/i.test(v)) ||
   (/^\/(?!\/)/.test(v) || /^\.\.?\//.test(v) || /^#/.test(v) || /^[a-z0-9][a-z0-9._~/-]*$/i.test(v)));
const CSS = `:host{display:block;container-type:inline-size;container-name:bz-panel;color-scheme:light dark;max-inline-size:880px;
--_surface:var(--bz-surface,light-dark(#FFFDF7,#1E1C1A));
--_surface-muted:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));
--_surface-inset:var(--bz-surface-inset,light-dark(#EAE0C9,#0F0E0C));
--_text:var(--bz-text,light-dark(#1D2A23,#F7ECDE));
--_text-muted:var(--bz-text-muted,light-dark(#4C5A50,#CDBFAC));
--_border:var(--bz-border,light-dark(#D9CFB8,#4B463F));
--_border-strong:var(--bz-border-strong,light-dark(#776F5C,#958A7A));
--_primary:var(--bz-primary,light-dark(#09555B,#1DA3C2));
--_on-primary:var(--bz-on-primary,light-dark(#FFFFFF,#04262B));
--_primary-soft:var(--bz-primary-soft,light-dark(#DCEEE9,#1E3438));
--_primary-text:var(--bz-primary-text,light-dark(#06444A,#41CBEB));
--_success:var(--bz-success,light-dark(#3F822C,#81F135));
--_on-success:var(--bz-on-success,light-dark(#FFFFFF,#16260A));
--_success-tint:var(--bz-success-tint,light-dark(#E2EFD8,#29331D));
--_success-text:var(--bz-success-text,light-dark(#2F611F,#8BFD40));
--_warning-tint:var(--bz-warning-tint,light-dark(#F6E7C8,#3B2E19));
--_warning-text:var(--bz-warning-text,light-dark(#7A4703,#FFBD54));
--_danger-tint:var(--bz-danger-tint,light-dark(#F9E3DE,#4E251E));
--_danger-text:var(--bz-danger-text,light-dark(#9C1F18,#FF8E80));
--_focus-inner:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));
--_focus-ring:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));
--_radius-md:var(--bz-radius-md,12px);
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;
--_font-mono:var(--bz-font-mono,ui-monospace,"SF Mono",Menlo,Consolas,monospace);
--_sp-1:var(--bz-space-1,0.125rem);--_sp-2:var(--bz-space-2,0.25rem);--_sp-3:var(--bz-space-3,0.375rem);--_sp-4:var(--bz-space-4,0.5rem);--_sp-5:var(--bz-space-5,0.75rem);--_sp-6:var(--bz-space-6,1rem);--_sp-7:var(--bz-space-7,1.25rem);--_sp-10:var(--bz-space-10,2.5rem);--_sp-11:var(--bz-space-11,3rem);--_sp-14:var(--bz-space-14,6rem);font-family:var(--_font);color:var(--_text);line-height:1.45}
:host([theme="dark"]){color-scheme:dark}:host([theme="light"]){color-scheme:light}
*{box-sizing:border-box}[hidden]{display:none!important}svg{flex:none}
:host-context([dir="rtl"]) .fl,:host([dir="rtl"]) .fl{transform:scaleX(-1)}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
bdi,.amt,.dt{unicode-bidi:isolate}.amt{font-variant-numeric:tabular-nums;white-space:nowrap}
.head{display:flex;flex-wrap:wrap;gap:var(--_sp-4) var(--_sp-6);align-items:center;justify-content:space-between;margin-block-end:var(--_sp-5)}
.chip{display:inline-flex;align-items:center;gap:var(--_sp-3);min-height:24px;padding:var(--_sp-1) var(--_sp-4);border-radius:999px;
font-size:0.75rem;font-weight:600;line-height:1.4;background:var(--_surface-muted);color:var(--_text)}
.chip.progress{background:var(--_primary-soft);color:var(--_primary-text)}
.chip.success{background:var(--_success-tint);color:var(--_success-text)}
.chip.danger{background:var(--_danger-tint);color:var(--_danger-text)}
.chip.warning{background:var(--_warning-tint);color:var(--_warning-text)}
.chip.unavailable{background:var(--_surface);border:1px dashed var(--_border-strong)}
.fresh{font-size:0.75rem;color:var(--_text-muted);text-align:end}
.fresh span{display:block}.fresh .zone{display:none}
.fresh.warn{color:var(--_warning-text);font-weight:600}
.fresh.warn svg{vertical-align:-3px;margin-inline-end:var(--_sp-2)}
.note{font-size:0.8125rem;color:var(--_text-muted);margin:0 0 var(--_sp-5)}
.banner{display:flex;gap:var(--_sp-5);border-radius:var(--_radius-md);padding:var(--_sp-5) var(--_sp-6);margin-block-end:var(--_sp-5);
border:1px solid var(--_border-strong)}
.banner.danger{background:var(--_danger-tint);border-color:var(--_danger-text)}
.banner.danger>svg{color:var(--_danger-text)}
.banner.warning{background:var(--_warning-tint);border-color:var(--_warning-text)}
.banner.warning>svg{color:var(--_warning-text)}
.banner h2,.banner h3,.banner h4{margin:0 0 var(--_sp-2);font-size:0.9375rem;line-height:1.4}
.banner.danger h2,.banner.danger h3,.banner.danger h4{color:var(--_danger-text)}
.banner.warning h2,.banner.warning h3,.banner.warning h4{color:var(--_warning-text)}
.banner p{margin:0;font-size:0.875rem;line-height:1.5}
.eta{display:flex;gap:calc(var(--_sp-4) + var(--_sp-1));align-items:flex-start;border-block-end:1px solid var(--_border);
padding:calc(var(--_sp-4) + var(--_sp-1)) 0;margin-block-end:var(--_sp-5);font-size:0.875rem;font-weight:600}
.eta>svg{color:var(--_primary-text);margin-block-start:calc(var(--_sp-1)/2)}
.eta .sub{display:block;font-size:0.8125rem;font-weight:400;color:var(--_text-muted);margin-block-start:var(--_sp-1)}
.eta.overdue{background:var(--_warning-tint);border:1px solid var(--_warning-text);
border-radius:var(--_radius-md);padding:var(--_sp-5) var(--_sp-6)}
.eta.overdue>svg{color:var(--_warning-text)}
.eta.muted{color:var(--_text-muted);font-weight:500}
.money{display:flex;gap:var(--_sp-5);align-items:flex-start;border-radius:var(--_radius-md);
padding:var(--_sp-5) var(--_sp-6);margin-block-end:var(--_sp-6);background:var(--_primary-soft)}
.money>svg{color:var(--_primary-text);margin-block-start:var(--_sp-1)}
.money.success{background:var(--_success-tint)}.money.success>svg{color:var(--_success-text)}
.money.warn{background:var(--_warning-tint)}.money.warn>svg{color:var(--_warning-text)}
.money.muted{background:var(--_surface-muted)}.money.muted>svg{color:var(--_text-muted)}
.money.danger{background:var(--_danger-tint)}.money.danger>svg{color:var(--_danger-text)}
.money .tx{flex:1;min-width:0;font-size:0.875rem;line-height:1.5}
.money .lab{display:block;font-size:0.8125rem;font-weight:600;color:var(--_primary-text)}
.money.success .lab{color:var(--_success-text)}.money.warn .lab{color:var(--_warning-text)}
.money .hero{font-size:1.25rem;font-weight:700;color:var(--_text);font-variant-numeric:tabular-nums}
.money p{margin:var(--_sp-1) 0 0}
ol.spine{list-style:none;margin:0;padding:0}
li.stage{position:relative;padding-inline-start:calc(var(--_sp-11) + var(--_sp-2));padding-block:var(--_sp-2);min-block-size:56px}
li.stage::before{content:"";position:absolute;inset-inline-start:calc(var(--_sp-6) + var(--_sp-1)/4);inset-block-start:calc(var(--_sp-10) + var(--_sp-1));inset-block-end:calc(-1*var(--_sp-3));
width:3px;background:var(--_border);border-radius:2px}
li.stage:last-child::before{display:none}
li.stage[data-state="done"]::before{background:var(--_primary)}
.marker{position:absolute;inset-inline-start:0;inset-block-start:var(--_sp-2);width:36px;height:36px;border-radius:999px;
display:grid;place-items:center;background:var(--_surface);border:2px solid var(--_border-strong);
color:var(--_text-muted)}
li.stage[data-state="done"] .marker{background:var(--_primary);border-color:var(--_primary);color:var(--_on-primary)}
li.stage[data-state="current"] .marker{background:var(--_primary-soft);border:2.5px solid var(--_primary);color:var(--_primary-text)}
li.stage[data-state="exception"] .marker{background:var(--_danger-tint);border:2px solid var(--_danger-text);color:var(--_danger-text)}
li.stage[data-terminal="true"] .marker{background:var(--_success);border-color:var(--_success);color:var(--_on-success)}
.eyebrow{display:block;font-size:0.75rem;font-weight:700;letter-spacing:.04em;color:var(--_primary-text)}
li.stage[data-state="exception"] .eyebrow{color:var(--_danger-text)}
.slabel{font-size:0.9375rem;font-weight:600;line-height:1.4}
li.stage[data-state="current"] .slabel,li.stage[data-state="exception"] .slabel{font-weight:700}
li.stage[data-state="upcoming"] .slabel,li.stage[data-state="didnot"] .slabel{color:var(--_text-muted);font-weight:500}
li.stage[data-state="didnot"] .slabel{text-decoration:line-through}
.when{font-size:0.8125rem;color:var(--_text-muted);line-height:1.45}
.when .loc{overflow-wrap:anywhere}
ul.subs{list-style:none;margin:var(--_sp-3) 0 calc(var(--_sp-4) + var(--_sp-1));padding:0}
li.sub{position:relative;padding-inline-start:0;padding-block:var(--_sp-2);min-block-size:36px}
li.sub .smark{position:absolute;inset-inline-start:calc(-1*(var(--_sp-10) + var(--_sp-3)));inset-block-start:var(--_sp-2);width:24px;height:24px;border-radius:999px;
display:grid;place-items:center;background:var(--_surface);border:1.5px solid var(--_border-strong);color:var(--_text-muted)}
li.sub.bad .smark{background:var(--_danger-tint);border-color:var(--_danger-text);color:var(--_danger-text)}
li.sub .slabel2{font-size:0.875rem;font-weight:500;line-height:1.45}
li.sub .note2{font-size:0.8125rem;color:var(--_text-muted);overflow-wrap:anywhere}
.stepmoney{margin:var(--_sp-4) 0 var(--_sp-5);background:var(--_primary-soft);border-radius:var(--_radius-md);padding:calc(var(--_sp-4) + var(--_sp-1)) calc(var(--_sp-5) + var(--_sp-1));font-size:0.875rem}
.stepmoney .lab{display:block;font-size:0.8125rem;font-weight:600;color:var(--_primary-text)}
.stepmoney .hero{font-size:1.25rem;font-weight:700;font-variant-numeric:tabular-nums}
.stepmoney p{margin:var(--_sp-1) 0 0}.stepmoney.warn{background:var(--_warning-tint)}
.stepmoney.success{background:var(--_success-tint)}
.track{display:flex;flex-wrap:wrap;gap:var(--_sp-4) var(--_sp-5);align-items:center;margin-block-start:var(--_sp-6);font-size:0.875rem}
.track .lab{font-size:0.8125rem;color:var(--_text-muted)}
.track .tid{font-family:var(--_font-mono);font-size:0.875rem;unicode-bidi:isolate;overflow-wrap:anywhere}
button,a.btn{font:inherit;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:var(--_sp-4);
min-height:44px;padding:0 var(--_sp-6);border-radius:10px;border:1.5px solid var(--_border-strong);
background:var(--_surface);color:var(--_text);font-weight:600;text-decoration:none}
button.primary,a.btn.primary{background:var(--_primary);border-color:var(--_primary);color:var(--_on-primary);min-height:48px}
button.danger,a.btn.danger{background:var(--_danger-tint);border-color:var(--_danger-text);color:var(--_danger-text)}
button.ghost{min-height:44px;padding:0 var(--_sp-5);border-color:transparent;color:var(--_primary-text)}
button[aria-disabled="true"],a.btn[aria-disabled="true"]{opacity:.65;cursor:not-allowed}
:focus-visible{outline:3px solid var(--_focus-inner);box-shadow:0 0 0 5px var(--_focus-ring)}
.actions{display:flex;flex-wrap:wrap;gap:var(--_sp-5);margin-block-start:var(--_sp-6)}
.actwrap{display:flex;flex-direction:column;gap:var(--_sp-2)}
.actwrap .why{font-size:0.8125rem;color:var(--_text-muted);max-inline-size:280px}
a.terms{color:var(--_primary-text);font-weight:600;display:inline-flex;align-items:center;min-height:44px}
.sk{background:var(--_surface-inset);border-radius:8px}
.sk.chipb{width:96px;height:24px;border-radius:999px}.sk.line{height:14px;margin:calc(var(--_sp-5) + var(--_sp-1)) 0}
.sk.row{display:flex;gap:var(--_sp-6);align-items:center;margin-block-end:var(--_sp-7)}
.sk.dot{width:36px;height:36px;border-radius:999px;flex:none}.sk.bar{height:14px}
.body{font-size:0.875rem;line-height:1.55;margin:0 0 var(--_sp-5)}
@container bz-panel (min-width:560px){.fresh .zone{display:inline}}
@container bz-panel (max-width:559px){.fresh{text-align:start}}
@container bz-panel (max-width:399px){.actions{flex-direction:column}.actions button,.actions a.btn{width:100%}}
@container bz-panel (min-width:720px){
.money .hero,.stepmoney .hero{font-size:1.5rem}
li.stage{padding-inline-end:calc(var(--_sp-14) + var(--_sp-14) + var(--_sp-2))}li.sub{padding-inline-end:0}
.when{position:absolute;inset-inline-end:0;inset-block-start:var(--_sp-4);width:180px;text-align:end}
li.sub .when{inset-block-start:var(--_sp-3)}
}
@media (forced-colors:active){
.chip,.banner,.money,.stepmoney,.eta.overdue{background:Canvas;color:CanvasText;border:1px solid CanvasText}
.marker{background:Canvas;color:CanvasText;border-color:CanvasText}
li.stage[data-state="done"] .marker,li.stage[data-terminal="true"] .marker{background:Highlight;color:HighlightText}
li.stage[data-state="current"] .marker{border:2.5px solid Highlight;color:CanvasText}
li.stage[data-state="exception"] .marker{border:2.5px solid CanvasText;color:CanvasText}
li.stage::before{background:GrayText}li.stage[data-state="done"]::before{background:Highlight}
a{color:LinkText;text-decoration:underline}
:focus-visible{outline:3px solid Highlight;box-shadow:none}
}
@media print{.actions,.track button,a.terms,.gloss{display:none!important}
.banner,.money,.stepmoney,.chip{border:1px solid var(--_border-strong)}}

[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
/* Design variants: .root[data-variant] marker; default above
   unchanged. Chrome only; slotted support-note keeps own design. */
.root{--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-sand:#FFD9B8;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-clay-cream:#FFE3CF;--_v-mint:#E8F7EE;--_v-pink-pale:#FDE8EC;--_v-teal-soft:#BFE0D6;--_v-amber-dark:#E08A00;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;--_v-amber-soft:#FFE3B3;--_v-mint-soft:#C7F0EA;--_v-peach-soft:#FFD9C7;--_v-gold-pale:#FFF3CF;--_v-gold2:#FFE0A1;--_v-marigold-soft:#F7C65C;--_accent:var(--bz-accent,#F0A202);}
.root.dv{position:relative;overflow:hidden;padding:var(--_sp-6);border-radius:24px;box-shadow:0 20px 44px color-mix(in srgb,var(--_v-ink) 24%,transparent)}
.root.dv .head{margin-block-end:var(--_sp-6)}
.root.dv .chip{min-height:28px;padding:var(--_sp-2) var(--_sp-5);font-size:.75rem;font-weight:800;letter-spacing:.05em;text-transform:uppercase}
.root.dv .fresh{font-size:.75rem;line-height:1.5}
.root.dv .banner,.root.dv .money{padding:var(--_sp-5) var(--_sp-6)}
.root.dv .money .hero,.root.dv .stepmoney .hero{font-size:1.375rem;font-weight:800;letter-spacing:-.02em}
.root.dv .money .lab,.root.dv .stepmoney .lab{font-size:.75rem;font-weight:800;letter-spacing:.07em;text-transform:uppercase}
.root.dv li.stage{padding-inline-start:calc(var(--_sp-11) + var(--_sp-4));padding-block:var(--_sp-3);min-block-size:60px}
.root.dv li.stage::before{inset-inline-start:calc(var(--_sp-6) + var(--_sp-1));inset-block-start:calc(var(--_sp-10) + var(--_sp-2));width:4px}
.root.dv .marker{width:40px;height:40px}
.root.dv li.stage[data-state="current"] .marker,.root.dv li.stage[data-state="exception"] .marker{transform:scale(1.08)}
.root.dv .slabel{font-size:1rem;font-weight:800;letter-spacing:-.01em}
.root.dv .eyebrow{font-size:.6875rem;letter-spacing:.12em;text-transform:uppercase;margin-block-end:var(--_sp-1)}
.root.dv li.sub .smark{inset-inline-start:calc(-1*(var(--_sp-10) + var(--_sp-4) + var(--_sp-1)));width:28px;height:28px}
.root.dv li.sub .slabel2{font-weight:700}
.root.dv .track .tid{padding:var(--_sp-2) var(--_sp-4);font-weight:700}
.root.dv button,.root.dv a.btn{font-weight:800}
.root.dv :focus-visible{outline:3px solid var(--_accent);outline-offset:2px}
:host([locale="bn"]) .root.dv .chip,:host([locale="bn"]) .root.dv .eyebrow,:host([locale="bn"]) .root.dv .money .lab,:host([locale="bn"]) .root.dv .stepmoney .lab{letter-spacing:0;text-transform:none}
.dv-loud-bazaar{background:var(--_v-cream);color:var(--_text);border:2px solid var(--_primary);border-radius:36px 36px 20px 20px;box-shadow:0 18px 38px color-mix(in srgb,var(--_v-marigold) 42%,transparent)}
.dv-loud-bazaar .chip{background:var(--_v-marigold);color:var(--_v-ink)}
.dv-loud-bazaar .chip.success{background:var(--_v-green);color:var(--_v-cream)}
.dv-loud-bazaar .chip.danger{background:var(--_v-red);color:var(--_v-cream)}
.dv-loud-bazaar .chip.warning{background:var(--_v-gold);color:var(--_v-ink)}
.dv-loud-bazaar .chip.unavailable{background:var(--_v-paper);border:2px dashed var(--_v-red);color:var(--_v-red)}
.dv-loud-bazaar .fresh,.dv-loud-bazaar .note,.dv-loud-bazaar .body,.dv-loud-bazaar .when,.dv-loud-bazaar .eta .sub,.dv-loud-bazaar li.sub .note2{color:color-mix(in srgb,var(--_v-ink) 66%,var(--_v-cream))}
.dv-loud-bazaar .fresh.warn{color:var(--_v-amber-dark)}
.dv-loud-bazaar .banner{border-radius:20px}
.dv-loud-bazaar .banner.danger{background:var(--_v-pink-pale);border:2px solid var(--_v-red)}
.dv-loud-bazaar .banner.warning{background:var(--_v-gold-soft);border:2px solid var(--_v-marigold)}
.dv-loud-bazaar .eta{border-block-end:2px dashed var(--_v-marigold);font-weight:800}
.dv-loud-bazaar .eta>svg{color:var(--_v-red)}
.dv-loud-bazaar .eta.overdue{background:var(--_v-gold-soft);border:2px solid var(--_v-marigold);border-radius:18px}
.dv-loud-bazaar .money{background:linear-gradient(135deg,var(--_v-gold-soft),var(--_v-mint-soft));border:2px solid var(--_v-marigold);border-radius:20px}
.dv-loud-bazaar .money>svg,.dv-loud-bazaar .money .lab{color:var(--_v-red)}
.dv-loud-bazaar .money.success{background:var(--_v-mint);border-color:var(--_v-green)}
.dv-loud-bazaar .money.success>svg,.dv-loud-bazaar .money.success .lab{color:var(--_v-green-dark)}
.dv-loud-bazaar .money.warn{background:var(--_v-gold-soft)}
.dv-loud-bazaar .money.danger{background:var(--_v-pink-pale);border-color:var(--_v-red)}
.dv-loud-bazaar .money.muted{background:var(--_v-paper)}
.dv-loud-bazaar li.stage::before{background:var(--_v-gold-soft)}
.dv-loud-bazaar li.stage[data-state="done"]::before{background:linear-gradient(180deg,var(--_accent),var(--_v-marigold-soft))}
.dv-loud-bazaar .marker{background:var(--_v-paper);border:2px solid var(--_primary);border-radius:20px 20px 9px 9px;color:var(--_primary-text)}
.dv-loud-bazaar li.stage[data-state="done"] .marker{background:linear-gradient(180deg,var(--_accent),var(--_v-amber-dark));border-color:var(--_v-red);color:var(--_v-ink)}
.dv-loud-bazaar li.stage[data-state="current"] .marker{background:var(--_v-red);border-color:var(--_v-marigold);color:var(--_v-cream);box-shadow:0 12px 24px color-mix(in srgb,var(--_v-pink) 40%,transparent)}
.dv-loud-bazaar li.stage[data-state="exception"] .marker{background:var(--_v-pink);border-color:var(--_v-red);color:var(--_v-cream)}
.dv-loud-bazaar li.stage[data-terminal="true"] .marker{background:var(--_v-green);border-color:var(--_v-green-dark);color:var(--_v-cream)}
.dv-loud-bazaar .eyebrow{color:var(--_v-red)}
.dv-loud-bazaar li.stage[data-state="upcoming"] .slabel,.dv-loud-bazaar li.stage[data-state="didnot"] .slabel{color:color-mix(in srgb,var(--_v-ink) 58%,var(--_v-cream))}
.dv-loud-bazaar li.sub .smark{background:var(--_v-mint);border:2px solid var(--_v-green);color:var(--_v-green-dark)}
.dv-loud-bazaar li.sub.bad .smark{background:var(--_v-pink-pale);border-color:var(--_v-red);color:var(--_v-red)}
.dv-loud-bazaar .stepmoney{background:var(--_v-gold-soft);border:2px dashed var(--_v-marigold);border-radius:18px}
.dv-loud-bazaar .stepmoney .lab{color:var(--_v-red)}
.dv-loud-bazaar .stepmoney.success{background:var(--_v-mint);border-color:var(--_v-green)}
.dv-loud-bazaar .stepmoney.warn{background:var(--_v-gold-pale)}
.dv-loud-bazaar .track .lab{color:var(--_v-red);font-weight:800;letter-spacing:.06em;text-transform:uppercase}
.dv-loud-bazaar .track .tid{background:var(--_v-paper);border:2px dashed var(--_primary);border-radius:999px;color:var(--_primary-text)}
.dv-loud-bazaar button,.dv-loud-bazaar a.btn{background:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:999px;color:var(--_v-ink)}
.dv-loud-bazaar button.primary,.dv-loud-bazaar a.btn.primary{background:linear-gradient(135deg,var(--_accent),var(--_v-amber-dark));border-color:transparent;box-shadow:0 10px 22px color-mix(in srgb,var(--_v-marigold) 48%,transparent)}
.dv-loud-bazaar button.danger,.dv-loud-bazaar a.btn.danger{background:var(--_v-pink-pale);border-color:var(--_v-red);color:var(--_v-red)}
.dv-loud-bazaar button.ghost{background:transparent;border-color:transparent;color:var(--_v-red)}
.dv-loud-bazaar a.terms{color:var(--_v-red)}
.dv-loud-bazaar .sk{background:var(--_v-mint-soft)}
.dv-loud-bazaar :focus-visible{outline:3px solid var(--_v-red);outline-offset:2px}
.dv-premium-river{background:linear-gradient(160deg,color-mix(in srgb,var(--_primary) 76%,var(--_v-night)),var(--_v-night));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_accent) 44%,transparent);border-radius:8px}
.dv-premium-river .chip{background:transparent;border:1px solid color-mix(in srgb,var(--_accent) 55%,transparent);color:var(--_accent);letter-spacing:.14em}
.dv-premium-river .chip.success{border-color:var(--_v-green-soft);color:var(--_v-green-soft)}
.dv-premium-river .chip.danger{border-color:var(--_v-pink-soft);color:var(--_v-pink-soft)}
.dv-premium-river .chip.warning{border-color:var(--_v-gold2);color:var(--_v-gold2)}
.dv-premium-river .chip.unavailable{border:1px dashed color-mix(in srgb,var(--_v-cream) 55%,transparent);color:var(--_v-cream)}
.dv-premium-river .fresh,.dv-premium-river .note,.dv-premium-river .body,.dv-premium-river .when,.dv-premium-river .eta .sub,.dv-premium-river li.sub .note2{color:color-mix(in srgb,var(--_v-cream) 72%,var(--_primary))}
.dv-premium-river .fresh.warn{color:var(--_v-gold2)}
.dv-premium-river .banner{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border-radius:4px}
.dv-premium-river .banner.danger{border:1px solid var(--_v-pink-soft)}
.dv-premium-river .banner.danger h2,.dv-premium-river .banner.danger h3,.dv-premium-river .banner.danger h4{color:var(--_v-pink-soft)}
.dv-premium-river .banner.warning{border:1px solid var(--_v-gold2)}
.dv-premium-river .banner.warning h2,.dv-premium-river .banner.warning h3,.dv-premium-river .banner.warning h4{color:var(--_v-gold2)}
.dv-premium-river .eta{border-block-end:1px solid color-mix(in srgb,var(--_accent) 40%,transparent);font-family:serif;font-size:1.125rem;font-weight:400}
.dv-premium-river .eta>svg{color:var(--_accent)}
.dv-premium-river .eta.overdue{background:color-mix(in srgb,var(--_v-gold2) 14%,transparent);border:1px solid var(--_v-gold2);border-radius:4px}
.dv-premium-river .money,.dv-premium-river .stepmoney{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 38%,transparent);border-radius:4px}
.dv-premium-river .money>svg,.dv-premium-river .money .lab,.dv-premium-river .stepmoney .lab{color:var(--_accent)}
.dv-premium-river .money .hero,.dv-premium-river .stepmoney .hero{font-family:serif;font-weight:400;font-size:1.5rem;color:var(--_v-cream)}
.dv-premium-river .money.success{border-color:var(--_v-green-soft)}
.dv-premium-river .money.success>svg,.dv-premium-river .money.success .lab{color:var(--_v-green-soft)}
.dv-premium-river .money.warn{border-color:var(--_v-gold2)}
.dv-premium-river .money.danger{border-color:var(--_v-pink-soft)}
.dv-premium-river .money.muted{border-color:color-mix(in srgb,var(--_v-cream) 30%,transparent)}
.dv-premium-river li.stage::before{background:color-mix(in srgb,var(--_v-cream) 18%,transparent)}
.dv-premium-river li.stage[data-state="done"]::before{background:var(--_accent)}
.dv-premium-river .marker{background:transparent;border:1px solid color-mix(in srgb,var(--_accent) 50%,transparent);border-radius:50%;color:var(--_accent)}
.dv-premium-river li.stage[data-state="done"] .marker{background:var(--_accent);border-color:var(--_accent);color:var(--_v-night)}
.dv-premium-river li.stage[data-state="current"] .marker{border:2px solid var(--_accent);color:var(--_v-cream);box-shadow:0 0 0 5px color-mix(in srgb,var(--_accent) 18%,transparent)}
.dv-premium-river li.stage[data-state="exception"] .marker{background:var(--_v-pink-soft);border-color:var(--_v-pink-soft);color:var(--_v-night)}
.dv-premium-river li.stage[data-terminal="true"] .marker{background:var(--_v-green-soft);border-color:var(--_v-green-soft);color:var(--_v-night)}
.dv-premium-river .slabel{font-family:serif;font-size:1.0625rem;font-weight:400;color:var(--_v-cream)}
.dv-premium-river .eyebrow{color:var(--_accent);letter-spacing:.18em}
.dv-premium-river li.stage[data-state="exception"] .eyebrow{color:var(--_v-pink-soft)}
.dv-premium-river li.stage[data-state="upcoming"] .slabel,.dv-premium-river li.stage[data-state="didnot"] .slabel{color:color-mix(in srgb,var(--_v-cream) 58%,var(--_primary))}
.dv-premium-river li.sub .smark{background:transparent;border:1px solid color-mix(in srgb,var(--_accent) 50%,transparent);color:var(--_accent)}
.dv-premium-river li.sub.bad .smark{background:var(--_v-pink-soft);border-color:var(--_v-pink-soft);color:var(--_v-night)}
.dv-premium-river .track .lab{color:var(--_accent);letter-spacing:.12em;text-transform:uppercase}
.dv-premium-river .track .tid{border:1px solid color-mix(in srgb,var(--_accent) 48%,transparent);border-radius:0;color:var(--_accent)}
.dv-premium-river button,.dv-premium-river a.btn{background:transparent;border:1px solid color-mix(in srgb,var(--_accent) 55%,transparent);border-radius:0;color:var(--_v-cream);letter-spacing:.1em;text-transform:uppercase;font-size:.8125rem}
.dv-premium-river button.primary,.dv-premium-river a.btn.primary{background:var(--_accent);border-color:transparent;color:var(--_v-ink)}
.dv-premium-river button.danger,.dv-premium-river a.btn.danger{background:transparent;border-color:var(--_v-pink-soft);color:var(--_v-pink-soft)}
.dv-premium-river button.ghost{border-color:transparent;color:var(--_accent)}
.dv-premium-river a.terms{color:var(--_accent)}
.dv-premium-river .sk{background:color-mix(in srgb,var(--_v-cream) 14%,transparent)}
.dv-premium-river :focus-visible{outline:3px solid var(--_accent);outline-offset:2px}
.dv-neo-brutal{background:var(--_v-paper);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:10px 10px 0 var(--_v-ink)}
.dv-neo-brutal .chip{background:var(--_v-yellow);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink);box-shadow:3px 3px 0 var(--_v-ink)}
.dv-neo-brutal .chip.success{background:var(--_v-green-soft)}
.dv-neo-brutal .chip.danger{background:var(--_v-pink);color:var(--_v-cream)}
.dv-neo-brutal .chip.warning{background:var(--_v-amber-soft)}
.dv-neo-brutal .chip.unavailable{background:var(--_v-grey);border:2px dashed var(--_v-ink)}
.dv-neo-brutal .fresh,.dv-neo-brutal .note,.dv-neo-brutal .body,.dv-neo-brutal .when,.dv-neo-brutal .eta .sub,.dv-neo-brutal li.sub .note2{color:color-mix(in srgb,var(--_v-ink) 72%,var(--_v-paper))}
.dv-neo-brutal .fresh.warn{color:var(--_v-red)}
.dv-neo-brutal .banner{border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink)}
.dv-neo-brutal .banner.danger{background:var(--_v-pink-soft)}
.dv-neo-brutal .banner.danger h2,.dv-neo-brutal .banner.danger h3,.dv-neo-brutal .banner.danger h4{color:var(--_v-red)}
.dv-neo-brutal .banner.warning{background:var(--_v-amber-soft)}
.dv-neo-brutal .banner.warning h2,.dv-neo-brutal .banner.warning h3,.dv-neo-brutal .banner.warning h4{color:var(--_v-ink)}
.dv-neo-brutal .eta{border-block:3px solid var(--_v-ink);padding:var(--_sp-4) 0;font-weight:900;text-transform:uppercase}
.dv-neo-brutal .eta>svg{color:var(--_v-pink)}
.dv-neo-brutal .eta.overdue{background:var(--_v-yellow);border:3px solid var(--_v-ink);border-radius:0;padding:var(--_sp-5)}
.dv-neo-brutal .money{background:var(--_v-amber-soft);border:3px solid var(--_v-ink);border-radius:0;box-shadow:6px 6px 0 var(--_v-ink)}
.dv-neo-brutal .money>svg,.dv-neo-brutal .money .lab{color:var(--_v-pink)}
.dv-neo-brutal .money .hero,.dv-neo-brutal .stepmoney .hero{font-weight:900}
.dv-neo-brutal .money.success{background:var(--_v-green-soft)}
.dv-neo-brutal .money.success>svg,.dv-neo-brutal .money.success .lab{color:var(--_v-green-dark)}
.dv-neo-brutal .money.warn{background:var(--_v-yellow)}
.dv-neo-brutal .money.danger{background:var(--_v-pink-soft)}
.dv-neo-brutal .money.muted{background:var(--_v-grey)}
.dv-neo-brutal li.stage::before{background:color-mix(in srgb,var(--_v-ink) 26%,var(--_v-paper))}
.dv-neo-brutal li.stage[data-state="done"]::before{background:var(--_v-ink)}
.dv-neo-brutal .marker{background:var(--_v-yellow);border:3px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-ink);color:var(--_v-ink)}
.dv-neo-brutal li.stage:nth-child(2) .marker{background:var(--_v-blue-soft)}
.dv-neo-brutal li.stage:nth-child(3) .marker{background:var(--_v-green-soft)}
.dv-neo-brutal li.stage:nth-child(4) .marker{background:var(--_v-pink-soft)}
.dv-neo-brutal li.stage:nth-child(5) .marker{background:var(--_v-lilac-soft)}
.dv-neo-brutal li.stage:nth-child(6) .marker{background:var(--_v-amber-soft)}
.dv-neo-brutal li.stage:nth-child(7) .marker{background:var(--_v-teal-soft)}
.dv-neo-brutal li.stage:nth-child(8) .marker{background:var(--_v-peach-soft)}
.dv-neo-brutal li.stage[data-state="done"] .marker{background:var(--_v-ink);color:var(--_v-cream)}
.dv-neo-brutal li.stage[data-state="current"] .marker{background:var(--_v-pink);color:var(--_v-cream);transform:rotate(-3deg) scale(1.08)}
.dv-neo-brutal li.stage[data-state="exception"] .marker{background:var(--_v-red);color:var(--_v-cream)}
.dv-neo-brutal li.stage[data-terminal="true"] .marker{background:var(--_v-green);color:var(--_v-cream)}
.dv-neo-brutal .slabel{font-weight:900;text-transform:uppercase;font-size:.9375rem}
.dv-neo-brutal .eyebrow{color:var(--_v-pink)}
.dv-neo-brutal li.stage[data-state="upcoming"] .slabel,.dv-neo-brutal li.stage[data-state="didnot"] .slabel{color:color-mix(in srgb,var(--_v-ink) 58%,var(--_v-paper))}
.dv-neo-brutal li.sub .smark{background:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:0;box-shadow:2px 2px 0 var(--_v-ink);color:var(--_v-ink)}
.dv-neo-brutal li.sub.bad .smark{background:var(--_v-pink);color:var(--_v-cream)}
.dv-neo-brutal .stepmoney{background:var(--_v-amber-soft);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink)}
.dv-neo-brutal .stepmoney .lab{color:var(--_v-pink)}
.dv-neo-brutal .stepmoney.success{background:var(--_v-green-soft)}
.dv-neo-brutal .stepmoney.warn{background:var(--_v-yellow)}
.dv-neo-brutal .track .lab{font-weight:900;letter-spacing:.08em;text-transform:uppercase}
.dv-neo-brutal .track .tid{background:var(--_v-yellow);border:2px solid var(--_v-ink);border-radius:0;box-shadow:3px 3px 0 var(--_v-ink)}
.dv-neo-brutal button,.dv-neo-brutal a.btn{background:var(--_v-paper);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink);color:var(--_v-ink);text-transform:uppercase;letter-spacing:.05em}
.dv-neo-brutal button.primary,.dv-neo-brutal a.btn.primary{background:var(--_v-pink);color:var(--_v-cream)}
.dv-neo-brutal button.danger,.dv-neo-brutal a.btn.danger{background:var(--_v-pink-soft);color:var(--_v-red)}
.dv-neo-brutal button.ghost{background:var(--_v-lilac-soft);color:var(--_v-ink)}
.dv-neo-brutal a.terms{color:var(--_v-pink)}
.dv-neo-brutal .sk{background:var(--_v-pink-soft);border-radius:0}
.dv-neo-brutal :focus-visible{outline:3px solid var(--_v-pink);outline-offset:2px}
.dv-rickshaw-art{background:var(--_v-paper);color:var(--_text);border:2px solid color-mix(in srgb,var(--_v-green) 45%,transparent);border-radius:20px;padding-block-start:calc(var(--_sp-7) + var(--_sp-4));box-shadow:0 18px 38px color-mix(in srgb,var(--_v-green) 26%,transparent)}
.dv-rickshaw-art::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:14px;background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_primary) 78px 104px)}
.dv-rickshaw-art .chip{background:var(--_v-mint);border:2px dashed var(--_v-green);color:var(--_v-green-dark)}
.dv-rickshaw-art .chip.success{background:var(--_v-green);border-color:var(--_v-gold);color:var(--_v-cream)}
.dv-rickshaw-art .chip.danger{background:var(--_v-red);border-color:var(--_v-gold);color:var(--_v-cream)}
.dv-rickshaw-art .chip.warning{background:var(--_v-gold-soft);border-color:var(--_v-marigold);color:var(--_v-amber-dark)}
.dv-rickshaw-art .chip.unavailable{background:var(--_v-paper);border-color:var(--_v-red);color:var(--_v-red)}
.dv-rickshaw-art .fresh,.dv-rickshaw-art .note,.dv-rickshaw-art .body,.dv-rickshaw-art .when,.dv-rickshaw-art .eta .sub,.dv-rickshaw-art li.sub .note2{color:color-mix(in srgb,var(--_v-ink) 66%,var(--_v-paper))}
.dv-rickshaw-art .fresh.warn{color:var(--_v-red)}
.dv-rickshaw-art .banner{border-radius:18px}
.dv-rickshaw-art .banner.danger{background:var(--_v-pink-pale);border:3px dashed color-mix(in srgb,var(--_v-red) 55%,transparent)}
.dv-rickshaw-art .banner.warning{background:var(--_v-gold-pale);border:3px dashed var(--_v-marigold)}
.dv-rickshaw-art .eta{background:radial-gradient(circle at 50% 0,var(--_v-gold-pale),transparent 72%);border-block-end:3px dashed color-mix(in srgb,var(--_v-green) 50%,transparent);font-weight:800}
.dv-rickshaw-art .eta>svg{color:var(--_v-green)}
.dv-rickshaw-art .eta.overdue{background:var(--_v-gold-soft);border:3px dashed var(--_v-marigold);border-radius:16px}
.dv-rickshaw-art .money{background:var(--_v-mint);border:3px dashed color-mix(in srgb,var(--_v-green) 55%,transparent);border-radius:18px}
.dv-rickshaw-art .money>svg,.dv-rickshaw-art .money .lab{color:var(--_v-red)}
.dv-rickshaw-art .money .hero,.dv-rickshaw-art .stepmoney .hero{color:var(--_v-green-dark)}
.dv-rickshaw-art .money.success{background:var(--_v-green-soft)}
.dv-rickshaw-art .money.warn{background:var(--_v-gold-soft);border-color:var(--_v-marigold)}
.dv-rickshaw-art .money.danger{background:var(--_v-pink-pale);border-color:var(--_v-red)}
.dv-rickshaw-art .money.muted{background:var(--_v-gold-pale)}
.dv-rickshaw-art li.stage::before{background:repeating-linear-gradient(180deg,color-mix(in srgb,var(--_v-green) 55%,transparent) 0 6px,transparent 6px 12px)}
.dv-rickshaw-art li.stage[data-state="done"]::before{background:repeating-linear-gradient(180deg,var(--_v-red) 0 8px,var(--_accent) 8px 16px)}
.dv-rickshaw-art .marker{background:radial-gradient(circle at 50% 38%,var(--_v-gold-pale),var(--_v-gold-soft));border:3px dashed color-mix(in srgb,var(--_v-green) 55%,transparent);border-radius:50%;color:var(--_v-green-dark)}
.dv-rickshaw-art li.stage[data-state="done"] .marker{background:var(--_v-green);border:3px solid var(--_v-gold);color:var(--_v-cream)}
.dv-rickshaw-art li.stage[data-state="current"] .marker{background:var(--_v-red);border:3px dashed var(--_v-gold);color:var(--_v-cream);box-shadow:0 14px 26px color-mix(in srgb,var(--_v-red) 34%,transparent)}
.dv-rickshaw-art li.stage[data-state="exception"] .marker{background:var(--_v-pink);border:3px solid var(--_v-red);color:var(--_v-cream)}
.dv-rickshaw-art li.stage[data-terminal="true"] .marker{background:var(--_v-green-dark);border:3px solid var(--_v-gold);color:var(--_v-gold-soft)}
.dv-rickshaw-art .slabel{color:var(--_v-green-dark)}
.dv-rickshaw-art .eyebrow{color:var(--_v-red)}
.dv-rickshaw-art li.stage[data-state="upcoming"] .slabel,.dv-rickshaw-art li.stage[data-state="didnot"] .slabel{color:color-mix(in srgb,var(--_v-ink) 58%,var(--_v-paper))}
.dv-rickshaw-art li.sub .smark{background:var(--_v-mint);border:2px dashed var(--_v-green);color:var(--_v-green-dark)}
.dv-rickshaw-art li.sub.bad .smark{background:var(--_v-pink-pale);border-color:var(--_v-red);color:var(--_v-red)}
.dv-rickshaw-art .stepmoney{background:var(--_v-gold-pale);border:3px dashed var(--_v-marigold);border-radius:16px}
.dv-rickshaw-art .stepmoney .lab{color:var(--_v-red)}
.dv-rickshaw-art .stepmoney.success{background:var(--_v-mint);border-color:var(--_v-green)}
.dv-rickshaw-art .stepmoney.warn{background:var(--_v-gold-soft)}
.dv-rickshaw-art .track .lab{color:var(--_v-red);font-weight:800;letter-spacing:.06em;text-transform:uppercase}
.dv-rickshaw-art .track .tid{background:var(--_v-gold-pale);border:3px dashed color-mix(in srgb,var(--_v-green) 55%,transparent);border-radius:999px;color:var(--_v-green-dark)}
.dv-rickshaw-art button,.dv-rickshaw-art a.btn{background:var(--_v-mint);border:2px dashed var(--_v-green);border-radius:13px;color:var(--_v-green-dark)}
.dv-rickshaw-art button.primary,.dv-rickshaw-art a.btn.primary{background:linear-gradient(135deg,var(--_v-green),var(--_v-green-dark));border-color:transparent;color:var(--_v-cream);box-shadow:0 5px 0 var(--_v-green-dark)}
.dv-rickshaw-art button.danger,.dv-rickshaw-art a.btn.danger{background:var(--_v-pink-pale);border-color:var(--_v-red);color:var(--_v-red)}
.dv-rickshaw-art button.ghost{background:transparent;border-color:transparent;color:var(--_v-red)}
.dv-rickshaw-art a.terms{color:var(--_v-green-dark)}
.dv-rickshaw-art .sk{background:var(--_v-gold-soft)}
.dv-rickshaw-art :focus-visible{outline:3px solid var(--_v-green);outline-offset:2px}
.dv-swiss-grid{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-top:8px solid var(--_v-swiss);border-radius:0;box-shadow:none}
.dv-swiss-grid .chip{background:var(--_v-grey);border-inline-start:4px solid var(--_v-swiss);border-radius:0;color:var(--_v-ink);letter-spacing:.08em}
.dv-swiss-grid .chip.success{background:var(--_v-green-soft);border-inline-start-color:var(--_v-green);color:var(--_v-green-dark)}
.dv-swiss-grid .chip.danger{background:var(--_v-swiss);border-inline-start-color:var(--_v-ink);color:var(--_v-cream)}
.dv-swiss-grid .chip.warning{background:var(--_v-gold2);border-inline-start-color:var(--_v-marigold);color:var(--_v-ink)}
.dv-swiss-grid .chip.unavailable{background:var(--_v-grey);border:1px dashed var(--_v-ink);border-inline-start:4px solid var(--_v-swiss)}
.dv-swiss-grid .fresh,.dv-swiss-grid .note,.dv-swiss-grid .body,.dv-swiss-grid .when,.dv-swiss-grid .eta .sub,.dv-swiss-grid li.sub .note2{color:color-mix(in srgb,var(--_v-ink) 68%,var(--_v-grey))}
.dv-swiss-grid .fresh.warn{color:var(--_v-swiss)}
.dv-swiss-grid .banner{background:var(--_v-grey);border:0;border-inline-start:6px solid var(--_v-swiss);border-radius:0}
.dv-swiss-grid .banner.danger h2,.dv-swiss-grid .banner.danger h3,.dv-swiss-grid .banner.danger h4{color:var(--_v-swiss)}
.dv-swiss-grid .banner.warning{background:var(--_v-gold-pale);border-inline-start-color:var(--_v-marigold)}
.dv-swiss-grid .banner.warning h2,.dv-swiss-grid .banner.warning h3,.dv-swiss-grid .banner.warning h4{color:var(--_v-ink)}
.dv-swiss-grid .eta{border-block-end:2px solid var(--_v-ink);font-weight:800;letter-spacing:-.01em}
.dv-swiss-grid .eta>svg{color:var(--_v-swiss)}
.dv-swiss-grid .eta.overdue{background:var(--_v-gold-pale);border:0;border-inline-start:6px solid var(--_v-marigold);border-radius:0}
.dv-swiss-grid .money,.dv-swiss-grid .stepmoney{background:var(--_v-grey);border-inline-start:6px solid var(--_v-swiss);border-radius:0}
.dv-swiss-grid .money>svg,.dv-swiss-grid .money .lab,.dv-swiss-grid .stepmoney .lab{color:var(--_v-swiss)}
.dv-swiss-grid .money .hero,.dv-swiss-grid .stepmoney .hero{font-size:1.5rem;letter-spacing:-.03em}
.dv-swiss-grid .money.success{border-inline-start-color:var(--_v-green)}
.dv-swiss-grid .money.success>svg,.dv-swiss-grid .money.success .lab{color:var(--_v-green-dark)}
.dv-swiss-grid .money.warn{border-inline-start-color:var(--_v-marigold)}
.dv-swiss-grid .money.muted{border-inline-start-color:var(--_v-ink)}
.dv-swiss-grid li.stage::before{background:color-mix(in srgb,var(--_v-ink) 18%,var(--_v-grey))}
.dv-swiss-grid li.stage[data-state="done"]::before{background:var(--_v-ink)}
.dv-swiss-grid .marker{background:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink)}
.dv-swiss-grid li.stage[data-state="done"] .marker{background:var(--_v-ink);color:var(--_v-cream)}
.dv-swiss-grid li.stage[data-state="current"] .marker{background:var(--_v-swiss);border-color:var(--_v-swiss);color:var(--_v-cream)}
.dv-swiss-grid li.stage[data-state="exception"] .marker{background:var(--_v-paper);border-color:var(--_v-swiss);color:var(--_v-swiss)}
.dv-swiss-grid li.stage[data-terminal="true"] .marker{background:var(--_v-green-dark);border-color:var(--_v-green-dark);color:var(--_v-cream)}
.dv-swiss-grid .slabel{letter-spacing:-.02em}
.dv-swiss-grid .eyebrow{color:var(--_v-swiss);letter-spacing:.14em}
.dv-swiss-grid li.stage[data-state="upcoming"] .slabel,.dv-swiss-grid li.stage[data-state="didnot"] .slabel{color:color-mix(in srgb,var(--_v-ink) 58%,var(--_v-grey))}
.dv-swiss-grid li.sub .smark{background:var(--_v-grey);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink)}
.dv-swiss-grid li.sub.bad .smark{background:var(--_v-swiss);border-color:var(--_v-swiss);color:var(--_v-cream)}
.dv-swiss-grid .track .lab{letter-spacing:.1em;text-transform:uppercase;font-weight:800}
.dv-swiss-grid .track .tid{background:var(--_v-grey);border-radius:0}
.dv-swiss-grid button,.dv-swiss-grid a.btn{background:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink);letter-spacing:.06em;text-transform:uppercase}
.dv-swiss-grid button.primary,.dv-swiss-grid a.btn.primary{background:var(--_v-swiss);border-color:var(--_v-swiss);color:var(--_v-cream)}
.dv-swiss-grid button.danger,.dv-swiss-grid a.btn.danger{background:var(--_v-paper);border-color:var(--_v-swiss);color:var(--_v-swiss)}
.dv-swiss-grid button.ghost{border-color:transparent;color:var(--_v-ink);text-decoration:underline}
.dv-swiss-grid a.terms{color:var(--_v-swiss)}
.dv-swiss-grid .sk{background:var(--_v-grey);border-radius:0}
.dv-swiss-grid :focus-visible{outline:3px solid var(--_v-swiss);outline-offset:2px}
.dv-night-market{background:linear-gradient(150deg,var(--_v-night),var(--_v-indigo));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 48%,transparent);border-radius:24px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 36%,transparent),0 22px 48px color-mix(in srgb,var(--_v-magenta) 30%,transparent)}
.dv-night-market .chip{background:var(--_v-indigo);border:1px solid color-mix(in srgb,var(--_v-violet) 55%,transparent);color:var(--_v-lilac)}
.dv-night-market .chip.success{border-color:var(--_v-green-soft);color:var(--_v-green-soft)}
.dv-night-market .chip.danger{border-color:var(--_v-magenta);color:var(--_v-pink-soft)}
.dv-night-market .chip.warning{border-color:var(--_v-gold2);color:var(--_v-gold2)}
.dv-night-market .chip.unavailable{background:transparent;border:1px dashed var(--_v-lilac);color:var(--_v-cream)}
.dv-night-market .fresh,.dv-night-market .note,.dv-night-market .body,.dv-night-market .when,.dv-night-market .eta .sub,.dv-night-market li.sub .note2{color:color-mix(in srgb,var(--_v-cream) 70%,var(--_v-violet))}
.dv-night-market .fresh.warn{color:var(--_v-gold2)}
.dv-night-market .banner{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border-radius:16px}
.dv-night-market .banner.danger{border:1px solid var(--_v-magenta)}
.dv-night-market .banner.danger h2,.dv-night-market .banner.danger h3,.dv-night-market .banner.danger h4{color:var(--_v-pink-soft)}
.dv-night-market .banner.warning{border:1px solid var(--_v-gold2)}
.dv-night-market .banner.warning h2,.dv-night-market .banner.warning h3,.dv-night-market .banner.warning h4{color:var(--_v-gold2)}
.dv-night-market .eta{border-block-end:1px solid color-mix(in srgb,var(--_v-cream) 16%,transparent);font-weight:800}
.dv-night-market .eta>svg{color:var(--_v-lilac)}
.dv-night-market .eta.overdue{background:color-mix(in srgb,var(--_v-gold2) 14%,transparent);border:1px solid var(--_v-gold2);border-radius:14px}
.dv-night-market .money,.dv-night-market .stepmoney{background:linear-gradient(135deg,color-mix(in srgb,var(--_v-violet) 32%,var(--_v-indigo)),color-mix(in srgb,var(--_v-magenta) 24%,var(--_v-indigo)));border:1px solid color-mix(in srgb,var(--_v-violet) 48%,transparent);border-radius:18px;box-shadow:0 16px 32px color-mix(in srgb,var(--_v-magenta) 26%,transparent)}
.dv-night-market .money>svg,.dv-night-market .money .lab,.dv-night-market .stepmoney .lab{color:var(--_v-lilac)}
.dv-night-market .money .hero,.dv-night-market .stepmoney .hero{color:var(--_v-cream)}
.dv-night-market .money.success{border-color:var(--_v-green-soft)}
.dv-night-market .money.success>svg,.dv-night-market .money.success .lab{color:var(--_v-green-soft)}
.dv-night-market .money.warn{border-color:var(--_v-gold2)}
.dv-night-market .money.danger{border-color:var(--_v-magenta)}
.dv-night-market .money.muted{background:var(--_v-indigo)}
.dv-night-market li.stage::before{background:color-mix(in srgb,var(--_v-cream) 14%,transparent)}
.dv-night-market li.stage[data-state="done"]::before{background:linear-gradient(180deg,var(--_v-violet),var(--_v-magenta))}
.dv-night-market .marker{background:var(--_v-indigo);border:1px solid color-mix(in srgb,var(--_v-violet) 55%,transparent);border-radius:14px;color:var(--_v-lilac)}
.dv-night-market li.stage[data-state="done"] .marker{background:linear-gradient(145deg,var(--_v-violet),var(--_v-magenta));border-color:transparent;color:var(--_v-cream);box-shadow:0 14px 28px color-mix(in srgb,var(--_v-magenta) 38%,transparent)}
.dv-night-market li.stage[data-state="current"] .marker{background:linear-gradient(145deg,var(--_v-lilac),var(--_v-magenta));border-color:transparent;color:var(--_v-cream);box-shadow:0 16px 32px color-mix(in srgb,var(--_v-magenta) 44%,transparent)}
.dv-night-market li.stage[data-state="exception"] .marker{background:var(--_v-magenta);border-color:transparent;color:var(--_v-cream)}
.dv-night-market li.stage[data-terminal="true"] .marker{background:var(--_v-green-soft);border-color:transparent;color:var(--_v-night)}
.dv-night-market .eyebrow{color:var(--_v-magenta)}
.dv-night-market li.stage[data-state="upcoming"] .slabel,.dv-night-market li.stage[data-state="didnot"] .slabel{color:color-mix(in srgb,var(--_v-cream) 58%,var(--_v-violet))}
.dv-night-market li.sub .smark{background:var(--_v-indigo);border:1px solid color-mix(in srgb,var(--_v-violet) 55%,transparent);border-radius:9px;color:var(--_v-lilac)}
.dv-night-market li.sub.bad .smark{background:var(--_v-magenta);border-color:transparent;color:var(--_v-cream)}
.dv-night-market .track .lab{color:var(--_v-lilac);letter-spacing:.1em;text-transform:uppercase}
.dv-night-market .track .tid{background:var(--_v-indigo);border:1px solid color-mix(in srgb,var(--_v-violet) 50%,transparent);border-radius:10px;color:var(--_v-lilac)}
.dv-night-market button,.dv-night-market a.btn{background:var(--_v-indigo);border:1px solid color-mix(in srgb,var(--_v-violet) 50%,transparent);border-radius:14px;color:var(--_v-cream)}
.dv-night-market button.primary,.dv-night-market a.btn.primary{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));border-color:transparent;box-shadow:0 14px 28px color-mix(in srgb,var(--_v-magenta) 38%,transparent)}
.dv-night-market button.danger,.dv-night-market a.btn.danger{background:transparent;border-color:var(--_v-magenta);color:var(--_v-pink-soft)}
.dv-night-market button.ghost{background:transparent;border-color:transparent;color:var(--_v-lilac)}
.dv-night-market a.terms{color:var(--_v-lilac)}
.dv-night-market .sk{background:color-mix(in srgb,var(--_v-violet) 34%,var(--_v-indigo))}
.dv-night-market :focus-visible{outline:3px solid var(--_v-lilac);outline-offset:2px}
.dv-deal-machine{background:var(--_v-cream2);color:var(--_v-ink);border:1px solid var(--_v-sand);border-radius:12px;padding:var(--_sp-5);box-shadow:0 16px 34px color-mix(in srgb,var(--_v-orange) 24%,transparent)}
.dv-deal-machine .head{margin-block-end:var(--_sp-4)}
.dv-deal-machine .chip{background:var(--_v-orange);color:var(--_v-cream);font-weight:900;font-style:italic}
.dv-deal-machine .chip.success{background:var(--_v-green)}
.dv-deal-machine .chip.danger{background:var(--_v-red)}
.dv-deal-machine .chip.warning{background:var(--_v-yellow);color:var(--_v-ink)}
.dv-deal-machine .chip.unavailable{background:var(--_v-paper);border:2px dashed var(--_v-orange);color:var(--_v-orange)}
.dv-deal-machine .fresh,.dv-deal-machine .note,.dv-deal-machine .body,.dv-deal-machine .when,.dv-deal-machine li.sub .note2{color:color-mix(in srgb,var(--_v-ink) 70%,var(--_v-cream2))}
.dv-deal-machine .fresh.warn{color:var(--_v-red)}
.dv-deal-machine .banner{background:var(--_v-paper);border:2px solid var(--_v-orange);border-radius:10px;padding:var(--_sp-4) var(--_sp-5)}
.dv-deal-machine .banner.danger{background:var(--_v-pink-pale);border-color:var(--_v-red)}
.dv-deal-machine .banner.warning{background:var(--_v-gold-soft);border-color:var(--_v-marigold)}
.dv-deal-machine .eta{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));border:0;border-radius:10px;padding:var(--_sp-4) var(--_sp-5);color:var(--_v-cream);font-weight:900}
.dv-deal-machine .eta>svg{color:var(--_v-yellow)}
.dv-deal-machine .eta .sub{color:color-mix(in srgb,var(--_v-cream) 86%,var(--_v-orange))}
.dv-deal-machine .eta.overdue{background:linear-gradient(135deg,var(--_v-red),var(--_v-orange));border:0;border-radius:10px}
.dv-deal-machine .eta.muted{background:var(--_v-sand);color:var(--_v-ink)}
.dv-deal-machine .eta.muted>svg{color:var(--_v-orange)}
.dv-deal-machine .money{background:var(--_v-paper);border:2px solid var(--_v-orange);border-radius:10px;padding:var(--_sp-4) var(--_sp-5)}
.dv-deal-machine .money>svg,.dv-deal-machine .money .lab{color:var(--_v-orange)}
.dv-deal-machine .money .hero,.dv-deal-machine .stepmoney .hero{color:var(--_v-orange);font-weight:900;font-style:italic}
.dv-deal-machine .money.success{border-color:var(--_v-green)}
.dv-deal-machine .money.success>svg,.dv-deal-machine .money.success .lab,.dv-deal-machine .money.success .hero{color:var(--_v-green-dark)}
.dv-deal-machine .money.warn{border-color:var(--_v-marigold)}
.dv-deal-machine .money.danger{border-color:var(--_v-red)}
.dv-deal-machine .money.muted{background:var(--_v-sand);border-color:var(--_v-sand)}
.dv-deal-machine li.stage{padding-block:var(--_sp-2);min-block-size:52px}
.dv-deal-machine li.stage::before{background:var(--_v-sand)}
.dv-deal-machine li.stage[data-state="done"]::before{background:var(--_v-orange)}
.dv-deal-machine .marker{background:var(--_v-cream2);border:2px solid var(--_v-orange);border-radius:12px;color:var(--_v-orange)}
.dv-deal-machine li.stage[data-state="done"] .marker{background:var(--_v-orange);color:var(--_v-cream)}
.dv-deal-machine li.stage[data-state="current"] .marker{background:var(--_v-yellow);border-color:var(--_v-orange);color:var(--_v-ink);box-shadow:0 10px 20px color-mix(in srgb,var(--_v-orange) 36%,transparent)}
.dv-deal-machine li.stage[data-state="exception"] .marker{background:var(--_v-red);border-color:var(--_v-red);color:var(--_v-cream)}
.dv-deal-machine li.stage[data-terminal="true"] .marker{background:var(--_v-green);border-color:var(--_v-green);color:var(--_v-cream)}
.dv-deal-machine .slabel{font-size:.9375rem;font-weight:900}
.dv-deal-machine .eyebrow{color:var(--_v-orange);font-style:italic}
.dv-deal-machine li.stage[data-state="upcoming"] .slabel,.dv-deal-machine li.stage[data-state="didnot"] .slabel{color:color-mix(in srgb,var(--_v-ink) 58%,var(--_v-cream2))}
.dv-deal-machine li.sub .smark{background:var(--_v-sand);border:0;border-radius:8px;color:var(--_v-orange)}
.dv-deal-machine li.sub.bad .smark{background:var(--_v-red);color:var(--_v-cream)}
.dv-deal-machine .stepmoney{background:linear-gradient(160deg,var(--_v-cream2),var(--_v-sand));border:1px solid var(--_v-orange);border-radius:10px}
.dv-deal-machine .stepmoney .lab{color:var(--_v-orange)}
.dv-deal-machine .stepmoney.success{border-color:var(--_v-green)}
.dv-deal-machine .stepmoney.warn{border-color:var(--_v-marigold)}
.dv-deal-machine .track .lab{color:var(--_v-orange);font-weight:900;letter-spacing:.08em;text-transform:uppercase}
.dv-deal-machine .track .tid{background:var(--_v-yellow);border-radius:6px;color:var(--_v-ink);font-weight:900}
.dv-deal-machine .actions{gap:var(--_sp-4)}
.dv-deal-machine button,.dv-deal-machine a.btn{background:var(--_v-paper);border:2px solid var(--_v-orange);border-radius:9px;color:var(--_v-orange);text-transform:uppercase;letter-spacing:.04em}
.dv-deal-machine button.primary,.dv-deal-machine a.btn.primary{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));border-color:transparent;color:var(--_v-cream);box-shadow:0 10px 20px color-mix(in srgb,var(--_v-orange) 34%,transparent)}
.dv-deal-machine button.danger,.dv-deal-machine a.btn.danger{background:var(--_v-pink-pale);border-color:var(--_v-red);color:var(--_v-red)}
.dv-deal-machine button.ghost{background:transparent;border-color:transparent;color:var(--_v-orange)}
.dv-deal-machine a.terms{color:var(--_v-orange)}
.dv-deal-machine .sk{background:var(--_v-sand)}
.dv-deal-machine :focus-visible{outline:3px solid var(--_v-orange);outline-offset:2px}
.dv-soft-clay{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border:1px solid var(--_v-clay-pale);border-radius:32px;box-shadow:0 20px 40px color-mix(in srgb,var(--_v-clay) 22%,transparent)}
.dv-soft-clay .chip{background:var(--_v-clay-pale);color:var(--_v-clay)}
.dv-soft-clay .chip.success{background:var(--_v-mint);color:var(--_v-green-dark)}
.dv-soft-clay .chip.danger{background:var(--_v-pink-pale);color:var(--_v-red)}
.dv-soft-clay .chip.warning{background:var(--_v-gold-soft);color:var(--_v-amber-dark)}
.dv-soft-clay .chip.unavailable{background:var(--_v-paper);border:2px dashed var(--_v-clay-soft);color:var(--_v-clay)}
.dv-soft-clay .fresh,.dv-soft-clay .note,.dv-soft-clay .body,.dv-soft-clay .when,.dv-soft-clay .eta .sub,.dv-soft-clay li.sub .note2{color:color-mix(in srgb,var(--_v-clay-ink) 70%,var(--_v-clay-bg))}
.dv-soft-clay .fresh.warn{color:var(--_v-clay)}
.dv-soft-clay .banner{background:color-mix(in srgb,var(--_v-paper) 72%,var(--_v-clay-pale));border:0;border-radius:24px;box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-cream) 62%,transparent)}
.dv-soft-clay .banner.danger{background:var(--_v-pink-pale)}
.dv-soft-clay .banner.warning{background:var(--_v-gold-soft)}
.dv-soft-clay .eta{background:var(--_v-clay-pale);border:0;border-radius:20px;padding:var(--_sp-5);font-weight:800}
.dv-soft-clay .eta>svg{color:var(--_v-clay)}
.dv-soft-clay .eta.overdue{background:var(--_v-gold-soft);border:0;border-radius:20px}
.dv-soft-clay .money,.dv-soft-clay .stepmoney{background:linear-gradient(150deg,var(--_v-clay-pale),color-mix(in srgb,var(--_v-clay-soft) 55%,var(--_v-cream)));border:0;border-radius:24px;box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-cream) 62%,transparent),inset 0 -10px 18px color-mix(in srgb,var(--_v-clay) 14%,transparent)}
.dv-soft-clay .money>svg,.dv-soft-clay .money .lab,.dv-soft-clay .stepmoney .lab{color:var(--_v-clay)}
.dv-soft-clay .money .hero,.dv-soft-clay .stepmoney .hero{color:var(--_v-clay-ink)}
.dv-soft-clay .money.success{background:var(--_v-mint)}
.dv-soft-clay .money.success>svg,.dv-soft-clay .money.success .lab{color:var(--_v-green-dark)}
.dv-soft-clay .money.warn{background:var(--_v-gold-soft)}
.dv-soft-clay .money.danger{background:var(--_v-pink-pale)}
.dv-soft-clay .money.muted{background:var(--_v-clay-cream)}
.dv-soft-clay li.stage::before{background:var(--_v-clay-soft)}
.dv-soft-clay li.stage[data-state="done"]::before{background:var(--_v-clay)}
.dv-soft-clay .marker{background:linear-gradient(150deg,var(--_v-clay-pale),var(--_v-clay-soft));border:0;border-radius:16px;color:var(--_v-clay);box-shadow:inset 0 8px 14px color-mix(in srgb,var(--_v-cream) 60%,transparent),inset 0 -8px 14px color-mix(in srgb,var(--_v-clay) 18%,transparent)}
.dv-soft-clay li.stage[data-state="done"] .marker{background:var(--_v-clay-ink);color:var(--_v-clay-bg)}
.dv-soft-clay li.stage[data-state="current"] .marker{background:var(--_v-clay);color:var(--_v-cream);box-shadow:0 14px 28px color-mix(in srgb,var(--_v-clay) 36%,transparent)}
.dv-soft-clay li.stage[data-state="exception"] .marker{background:var(--_v-red);color:var(--_v-cream)}
.dv-soft-clay li.stage[data-terminal="true"] .marker{background:var(--_v-green);color:var(--_v-cream)}
.dv-soft-clay .eyebrow{color:var(--_v-clay)}
.dv-soft-clay li.stage[data-state="upcoming"] .slabel,.dv-soft-clay li.stage[data-state="didnot"] .slabel{color:color-mix(in srgb,var(--_v-clay-ink) 58%,var(--_v-clay-bg))}
.dv-soft-clay li.sub .smark{background:var(--_v-clay-pale);border:0;border-radius:10px;color:var(--_v-clay)}
.dv-soft-clay li.sub.bad .smark{background:var(--_v-pink-soft);color:var(--_v-red)}
.dv-soft-clay .stepmoney.success{background:var(--_v-mint)}
.dv-soft-clay .stepmoney.warn{background:var(--_v-gold-soft)}
.dv-soft-clay .track .lab{color:var(--_v-clay);font-weight:800;letter-spacing:.06em;text-transform:uppercase}
.dv-soft-clay .track .tid{background:var(--_v-paper);border-radius:999px;color:var(--_v-clay-ink);box-shadow:inset 0 5px 10px color-mix(in srgb,var(--_v-clay) 14%,transparent)}
.dv-soft-clay button,.dv-soft-clay a.btn{background:var(--_v-paper);border:0;border-radius:999px;color:var(--_v-clay-ink);box-shadow:0 10px 22px color-mix(in srgb,var(--_v-clay) 22%,transparent)}
.dv-soft-clay button.primary,.dv-soft-clay a.btn.primary{background:var(--_v-clay-ink);color:var(--_v-clay-bg);box-shadow:0 14px 28px color-mix(in srgb,var(--_v-clay-ink) 34%,transparent)}
.dv-soft-clay button.danger,.dv-soft-clay a.btn.danger{background:var(--_v-pink-pale);color:var(--_v-red)}
.dv-soft-clay button.ghost{background:transparent;box-shadow:none;color:var(--_v-clay)}
.dv-soft-clay a.terms{color:var(--_v-clay)}
.dv-soft-clay .sk{background:var(--_v-clay-pale);border-radius:999px}
.dv-soft-clay :focus-visible{outline:3px solid var(--_v-clay);outline-offset:2px}
.dv-premium-river .eta.muted,.dv-night-market .eta.muted{color:color-mix(in srgb,var(--_v-cream) 72%,var(--_v-violet))}
.dv-deal-machine .eta.muted .sub{color:color-mix(in srgb,var(--_v-ink) 70%,var(--_v-cream2))}
.dv-loud-bazaar li.stage[data-state="exception"] .eyebrow{color:var(--_v-pink)}
.dv-neo-brutal li.stage[data-state="exception"] .eyebrow{color:var(--_v-red)}
.dv-rickshaw-art li.stage[data-state="exception"] .eyebrow{color:var(--_v-pink)}
.dv-swiss-grid li.stage[data-state="exception"] .eyebrow{color:var(--_v-swiss)}
.dv-night-market li.stage[data-state="exception"] .eyebrow{color:var(--_v-pink-soft)}
.dv-deal-machine li.stage[data-state="exception"] .eyebrow{color:var(--_v-red)}
.dv-soft-clay li.stage[data-state="exception"] .eyebrow{color:var(--_v-red)}
.dv-premium-river .banner.danger>svg,.dv-night-market .banner.danger>svg{color:var(--_v-pink-soft)}
.dv-premium-river .banner.warning>svg,.dv-night-market .banner.warning>svg{color:var(--_v-gold2)}
.dv-loud-bazaar .banner.danger>svg,.dv-rickshaw-art .banner.danger>svg,.dv-swiss-grid .banner.danger>svg,.dv-deal-machine .banner.danger>svg,.dv-soft-clay .banner.danger>svg{color:var(--_v-red)}
.dv-neo-brutal .banner.danger>svg{color:var(--_v-pink)}
.dv-loud-bazaar .banner.warning>svg,.dv-rickshaw-art .banner.warning>svg,.dv-soft-clay .banner.warning>svg{color:var(--_v-amber-dark)}
.dv-neo-brutal .banner.warning>svg,.dv-swiss-grid .banner.warning>svg,.dv-deal-machine .banner.warning>svg{color:var(--_v-ink)}
@container bz-panel (min-width:720px){.root.dv{padding:var(--_sp-7)}.root.dv .slabel{font-size:1.0625rem}.root.dv .money .hero,.root.dv .stepmoney .hero{font-size:1.625rem}.dv-deal-machine{padding:var(--_sp-6)}.dv-rickshaw-art{padding-block-start:calc(var(--_sp-7) + var(--_sp-5))}}
@media(prefers-reduced-motion:reduce){.root.dv *{transition:none}}
:host([motion="reduce"]) .root.dv *{transition:none}
@media print{.root.dv{box-shadow:none}}
@media(forced-colors:active){.root.dv,.root.dv .chip,.root.dv .banner,.root.dv .eta,.root.dv .money,.root.dv .stepmoney,.root.dv .marker,.root.dv li.sub .smark,.root.dv .track .tid,.root.dv .sk{background:Canvas;color:CanvasText;border:1px solid CanvasText;box-shadow:none}.root.dv::before{display:none}.root.dv li.stage::before{background:GrayText}.root.dv li.stage[data-state="done"]::before{background:Highlight}.root.dv li.stage[data-state="done"] .marker,.root.dv li.stage[data-state="current"] .marker,.root.dv li.stage[data-terminal="true"] .marker{background:Highlight;color:HighlightText}.root.dv button,.root.dv a.btn{background:ButtonFace;color:ButtonText;border:1px solid ButtonText;box-shadow:none}.root.dv a.terms{color:LinkText}.root.dv :focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
`;
class BzOrderTimeline extends HTMLElement {
  static observedAttributes = ATTRS;
  #props = {};
  #prevStatus = null;
  #announceText = "";
  #announceMode = "polite";
  #copyState = "";
  #lastHtml = "";
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    const pre = {};
    for (const a of ATTRS) {
      const p = camel(a);
      if (Object.prototype.hasOwnProperty.call(this, p)) { pre[p] = this[p]; delete this[p]; }
    }
    for (const a of ATTRS) {
      const p = camel(a);
      Object.defineProperty(this, p, {
        get() { return this.#getProp(a); },
        set(v) { this.#setProp(a, v); },
        enumerable: true, configurable: true,
      });
    }
    for (const [p, v] of Object.entries(pre)) this[p] = v;
    this.shadowRoot.addEventListener("click", (e) => this.#onClick(e));
  }
  #getProp(a) {
    if (a === "variant") {
      const v = a in this.#props ? this.#props[a] : this.getAttribute(a);
      return DESIGN_VARIANTS.includes(v) ? v : "default";
    }
    if (a in this.#props) return this.#props[a];
    if (BOOLS.has(a)) return this.hasAttribute(a);
    if (["events", "actions", "strings"].includes(a)) return this.#structured(a).value;
    return this.getAttribute(a);
  }
  #setProp(a, v) {
    if (["events", "actions", "strings"].includes(a)) {
      this.#props[a] = v;
    } else if (BOOLS.has(a)) {
      if (v) this.setAttribute(a, ""); else this.removeAttribute(a);
      return;
    } else if (v === null || v === undefined) {
      delete this.#props[a];
      this.removeAttribute(a);
      return;
    } else {
      this.#props[a] = v;
      this.setAttribute(a, String(v));
      return;
    }
    if (this.isConnected) this.#render();
  }
  connectedCallback() { this.#render(); }
  attributeChangedCallback(name) {
    delete this.#props[name];
    if (this.isConnected) this.#render();
  }
  #attr(a) {
    const v = a in this.#props ? this.#props[a] : this.getAttribute(a);
    return v === null || v === undefined ? null : String(v);
  }
  #bool(a) { return this.hasAttribute(a) || this.#props[a] === true; }
  #structured(a) {
    if (a in this.#props) return { value: this.#props[a], bad: false };
    const raw = this.getAttribute(a);
    if (raw === null) return { value: null, bad: false };
    try { return { value: JSON.parse(raw), bad: false }; }
    catch { return { value: null, bad: true }; }
  }
  #locale() { return bzLocale(this); }
  #t(key, vars = {}) {
    const host = this.#structured("strings").value;
    let s = null;
    if (host && typeof host === "object" && typeof host[key] === "string") {
      const need = [...(STRINGS.en[key] || "").matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
      if (need.every((n) => host[key].includes(`{${n}}`))) s = host[key];
    }
    if (s === null) s = (this.#locale() === "bn" && BN_REVIEWED && STRINGS.bn[key]) || STRINGS.en[key] || key;
    return s.replace(/\{(\w+)\}/g, (_, n) => (n in vars ? String(vars[n]) : `{${n}}`));
  }
  #money(poisha) { return `৳${bzMoney(poisha, bzSys(this, "M", this.#locale()))}`; }
  #moneyAria(poisha) { return this.#t("takaAmount", { amount: bzMoney(poisha, bzSys(this, "M", this.#locale())) }); }
  #amt(poisha) {
    return `<span class="amt" role="img" aria-label="${esc(this.#moneyAria(poisha))}">${esc(this.#money(poisha))}</span>`;
  }
  #time(t, raw, gloss) {
    const g = gloss ? ` <span class="gloss">(${esc(gloss)})</span>` : "";
    return `<time class="dt" datetime="${esc(raw)}" aria-label="${esc(fmtDT(t))} Asia/Dhaka">${esc(fmtDT(t))}${g}</time>`;
  }
  #gloss(t, now) {
    if (now === null) return "";
    const diff = Math.round((dhakaDateT(now) - dhakaDateT(t)) / 86400000);
    if (diff === 0) return this.#t("glossToday");
    if (diff === 1) return this.#t("glossYesterday");
    if (diff > 1) return this.#t("glossDaysAgo", { count: bzCount(diff, bzSys(this, "P", this.#locale())) });
    return "";
  }
  #model() {
    const m = { state: "ready" };
    const journey = this.#attr("journey");
    const status = this.#attr("status");
    const evS = this.#structured("events");
    const actS = this.#structured("actions");
    const strS = this.#structured("strings");
    m.entityId = this.#attr("entity-id");
    m.journey = journey; m.status = status;
    if (this.#bool("loading")) { m.state = "loading"; return m; }
    if (this.#attr("error") !== null) { m.state = "error"; return m; }
    if (evS.bad || actS.bad || strS.bad) { m.state = "error"; return m; }
    if (strS.value !== null && (typeof strS.value !== "object" || Array.isArray(strS.value))) { m.state = "error"; return m; }
    if (!journey || !status || !m.entityId) { m.state = "unavailable"; return m; }
    if (!JOURNEYS[journey]) { m.state = "error"; return m; }
    const J = JOURNEYS[journey];
    m.J = J;
    if (!J.statuses.includes(status)) { m.state = "unavailable"; return m; }
    if (evS.value === null || (Array.isArray(evS.value) && evS.value.length === 0)) { m.state = "unavailable"; return m; }
    if (!Array.isArray(evS.value)) { m.state = "error"; return m; }
    m.nowRaw = this.#attr("now");
    m.now = m.nowRaw === null ? null : parseDT(m.nowRaw);
    if (m.nowRaw !== null && m.now === null) { m.state = "error"; return m; }
    m.statusAtRaw = this.#attr("status-at");
    m.statusAt = parseDT(m.statusAtRaw);
    if (m.statusAt === null) { m.state = "error"; return m; }
    m.statusSource = this.#attr("status-source");
    if (m.statusSource !== null && !SOURCES.includes(m.statusSource)) { m.state = "error"; return m; }
    for (const a of ["updated-at", "last-checked-at", "eta-updated-at", "collected-at"]) {
      const raw = this.#attr(a);
      m[camel(a)] = raw === null ? null : parseDT(raw);
      m[camel(a) + "Raw"] = raw;
      if (raw !== null && m[camel(a)] === null) { m.state = "error"; return m; }
    }
    const kinds = new Set([...J.stages, ...Object.keys(J.subs), ...FLOAT_SUBS]);
    const ids = new Set();
    let prevT = -Infinity, track = 0, attempts = 0;
    m.events = [];
    for (const e of evS.value) {
      if (!e || typeof e !== "object" || Array.isArray(e)) { m.state = "error"; return m; }
      const at = parseDT(e.at);
      if (typeof e.id !== "string" || !e.id || ids.has(e.id) || !kinds.has(e.kind) || at === null ||
          at < prevT || (m.now !== null && at > m.now + 300000) ||
          (e.source !== undefined && !SOURCES.includes(e.source)) ||
          (e["location-label"] !== undefined && typeof e["location-label"] !== "string") ||
          (e.note !== undefined && (typeof e.note !== "string" || e.note.length > 280)) ||
          (e.kind === "attempt-failed" && e.reason !== undefined && !REASONS.includes(e.reason)) ||
          (e.kind === "hold-started" && e.reason !== undefined && !HOLD_REASONS.includes(e.reason)) ||
          (e.by !== undefined && !SOURCES.includes(e.by)) ||
          (e.amountPoisha !== undefined && (!Number.isSafeInteger(e.amountPoisha) || e.amountPoisha < 0))) {
        m.state = "error"; return m;
      }
      ids.add(e.id); prevT = at;
      const stageIdx = J.stages.indexOf(e.kind);
      let bucket, isSpine = false;
      if (stageIdx >= 0 && !m.events.some((x) => x.isSpine && x.bucket === stageIdx)) {
        bucket = stageIdx; isSpine = true; track = Math.max(track, stageIdx);
      } else if (stageIdx >= 0) { bucket = stageIdx; track = Math.max(track, stageIdx); }
      else if (e.kind in J.subs) bucket = J.subs[e.kind];
      else bucket = track;
      if (e.kind === "attempt-failed") attempts += 1;
      m.events.push({ ...e, atT: at, bucket, isSpine, attemptNo: e.kind === "attempt-failed" ? attempts : null });
    }
    m.attempts = attempts;
    const intAttr = (a, min, max) => {
      const raw = this.#attr(a);
      if (raw === null) return { v: null };
      if (!/^\d+$/.test(raw)) return { bad: true };
      const v = Number(raw);
      return Number.isSafeInteger(v) && v >= min && v <= max ? { v } : { bad: true };
    };
    const ma = intAttr("max-attempts", 1, 9);
    const ac = intAttr("attempt-count", 0, 999);
    const sa = intAttr("stale-after-minutes", 1, 100000);
    if (ma.bad || ac.bad || sa.bad || (ac.v !== null && ac.v !== attempts)) { m.state = "error"; return m; }
    m.maxAttempts = ma.v; m.staleAfter = sa.v;
    m.money = {};
    let anyMoney = false;
    for (const a of MONEY_ATTRS) {
      const raw = this.#attr(a);
      if (raw === null) { m.money[camel(a)] = null; continue; }
      if (!/^\d+$/.test(raw) || !Number.isSafeInteger(Number(raw))) { m.state = "error"; return m; }
      m.money[camel(a)] = Number(raw); anyMoney = true;
    }
    if (anyMoney && this.#attr("currency") !== "BDT") { m.state = "error"; return m; }
    if (!anyMoney && this.#attr("currency") !== null && this.#attr("currency") !== "BDT") { m.state = "error"; return m; }
    if (m.money.collectedPoisha !== null && m.collectedAt === null) { m.state = "error"; return m; }
    if (m.money.advancePoisha !== null && m.money.paidPoisha !== null &&
        m.money.advancePoisha > m.money.paidPoisha) { m.state = "error"; return m; }
    m.moneyMismatch = m.money.totalPoisha !== null && m.money.paidPoisha !== null &&
      m.money.dueOnDeliveryPoisha !== null &&
      m.money.paidPoisha + m.money.dueOnDeliveryPoisha !== m.money.totalPoisha;
    const pm = this.#attr("payment-method");
    if (pm !== null && !["cod", "prepaid", "mixed"].includes(pm)) { m.state = "error"; return m; }
    m.paymentMethod = pm;
    const insp = this.#attr("inspection");
    if (insp !== null && !["inspect-before-pay", "inspect-after-pay", "no-inspection", "unknown"].includes(insp)) {
      m.state = "error"; return m;
    }
    m.inspection = insp;
    const itu = this.#attr("inspection-terms-url");
    if (itu !== null && !validUrl(itu, false)) { m.state = "error"; return m; }
    m.inspectionTermsUrl = itu;
    const pair = (a, b) => {
      const ra = this.#attr(a), rb = this.#attr(b);
      if (ra === null && rb === null) return { v: null };
      if (ra === null || rb === null) return { bad: true };
      const pa = parseDate(ra), pb = parseDate(rb);
      return pa && pb && pb.t >= pa.t ? { v: [pa, pb] } : { bad: true };
    };
    const eta = pair("eta-earliest", "eta-latest");
    const orig = pair("eta-original-earliest", "eta-original-latest");
    if (eta.bad || orig.bad) { m.state = "error"; return m; }
    m.eta = eta.v; m.etaOriginal = orig.v;
    const basis = this.#attr("eta-basis");
    if (basis !== null && !["courier-estimate", "seller-estimate", "marketplace-estimate", "slot-booked"].includes(basis)) {
      m.state = "error"; return m;
    }
    m.etaBasis = basis; m.slotLabel = this.#attr("slot-label");
    const nad = this.#attr("next-attempt-date");
    m.nextAttempt = nad === null ? null : parseDate(nad);
    if (nad !== null && !m.nextAttempt) { m.state = "error"; return m; }
    const ho = this.#attr("hold-owner");
    if (ho !== null && !["buyer", "seller", "courier", "marketplace"].includes(ho)) { m.state = "error"; return m; }
    m.holdOwner = ho;
    const tu = this.#attr("tracking-url");
    if (tu !== null && !validUrl(tu, false)) { m.state = "error"; return m; }
    m.trackingUrl = tu; m.courierName = this.#attr("courier-name");
    m.trackingId = this.#attr("tracking-id");
    m.accepted = m.events.some((e) => e.kind === "handed-to-courier");
    const trig = this.#attr("refund-clock-trigger");
    if (trig !== null && !["cancellation", "return-received", "return-inspected", "dispute-decision"].includes(trig)) {
      m.state = "error"; return m;
    }
    m.refundTrigger = trig;
    const rca = this.#attr("refund-clock-at");
    m.refundClockAt = rca === null ? null : parseDate(rca);
    if (rca !== null && !m.refundClockAt) { m.state = "error"; return m; }
    const reb = this.#attr("refund-expected-by");
    m.refundExpectedBy = reb === null ? null : parseDate(reb);
    if (reb !== null && !m.refundExpectedBy) { m.state = "error"; return m; }
    m.refundDestination = this.#attr("refund-destination-label");
    m.actions = [];
    if (actS.value !== null) {
      if (!Array.isArray(actS.value) || actS.value.length > 3) { m.state = "error"; return m; }
      let primaries = 0;
      for (const a of actS.value) {
        if (!a || typeof a !== "object" || !ACTIONS.includes(a.key) ||
            (a.href !== undefined && !validUrl(a.href, true)) ||
            (a.disabled !== undefined && typeof a.disabled !== "boolean") ||
            (a.disabled && (typeof a["disabled-reason"] !== "string" || !a["disabled-reason"])) ||
            (a.primary !== undefined && typeof a.primary !== "boolean")) { m.state = "error"; return m; }
        if (a.primary && a.key !== "cancel-order") primaries += 1;
        m.actions.push(a);
      }
      if (primaries > 1) { m.state = "error"; return m; }
    }
    const ann = this.#attr("announce");
    if (ann !== null && !["polite", "assertive"].includes(ann)) { m.state = "error"; return m; }
    m.announce = ann;
    const hl = Number(this.#attr("heading-level"));
    m.headingLevel = [2, 3, 4].includes(hl) ? hl : 3;
    m.readonly = this.#bool("readonly");
    m.offline = this.#bool("offline");
    m.exhausted = this.#bool("attempts-exhausted") && status === "delivery-failed";
    m.returning = this.#bool("returning-to-seller");
    // Stage derivation: frozen at last true position on exceptions.
    const lastSpine = m.events.reduce((acc, e) => e.isSpine ? Math.max(acc, e.bucket) : acc, -1);
    const statusStage = { placed: 0, confirmed: 1, packed: 2, "label-created": 2, "handed-to-courier": 3,
      "in-transit": 3, "out-for-delivery": 4, "delivery-failed": 4, delivered: 5,
      "return-requested": 0, "return-approved": 1, "return-rejected": 1, "return-handed-over": 2,
      "return-received": 3, "return-inspected": 4, "return-closed": 5,
      "refund-pending": 0, "refund-approved": 0, "refund-sent": 1, "refund-received": 2 }[status];
    m.exception = ["delivery-failed", "on-hold", "cancelled", "return-rejected", "refund-failed"].includes(status);
    m.terminal = ["delivered", "cancelled", "return-closed", "refund-received"].includes(status) || m.exhausted;
    if (status === "cancelled") m.current = lastSpine;
    else if (status === "on-hold" || status === "refund-failed") m.current = Math.max(0, lastSpine);
    else m.current = statusStage;
    m.lastSpine = lastSpine;
    m.overdue = journey === "delivery" && !m.terminal && m.eta && m.now !== null &&
      dhakaDateT(m.now) > m.eta[1].t;
    return m;
  }
  #chip(m) {
    const map = {
      placed: ["", "box"], confirmed: ["", "box"], packed: ["", "box"], "label-created": ["", "box"],
      "handed-to-courier": ["progress", "truck"], "in-transit": ["progress", "truck"],
      "out-for-delivery": ["progress", "truck"], delivered: ["success", "check"],
      "delivery-failed": ["danger", "warning-triangle"], cancelled: ["danger", "error-cross"],
      "on-hold": ["warning", "clock"], "refund-pending": ["warning", "refund-arrow"],
      "refund-failed": ["danger", "error-cross"], "refund-received": ["success", "check"],
      "return-rejected": ["danger", "error-cross"], "return-closed": ["success", "check"],
    };
    let [tone, ic] = map[m.status] || ["", m.journey === "return" ? "return-arrow" : "refund-arrow"];
    if (m.journey === "return" && !map[m.status]) tone = "";
    if (m.journey === "refund" && ["refund-approved", "refund-sent"].includes(m.status)) tone = "progress";
    const label = this.#t("status" + cap(camel(m.status)));
    return `<span class="chip ${tone}">${icon(ic, 14)}${esc(label)}</span>`;
  }
  #freshness(m) {
    const updT = m.updatedAt ?? m.statusAt;
    const updRaw = m.updatedAtRaw ?? m.statusAtRaw;
    let stale = false, staleSince = null;
    const table = STALE_MIN[m.status];
    if (!m.terminal && table && m.now !== null) {
      const limit = m.staleAfter !== null ? Math.min(m.staleAfter, table * 2) : table;
      staleSince = m.lastCheckedAt ?? updT;
      stale = m.now - staleSince > limit * 60000;
    }
    let inner;
    if (m.offline) {
      inner = `${icon("clock", 14)}${esc(this.#t("offline", { datetime: fmtDT(updT) }))}`;
      return `<div class="fresh warn">${inner}</div>`;
    }
    if (stale) {
      inner = `${icon("clock", 14)}${esc(this.#t("stale", { datetime: fmtDT(staleSince) }))}`;
      return `<div class="fresh warn">${inner}</div>`;
    }
    inner = `<span>${esc(this.#t("freshUpdated", { datetime: fmtDT(updT) }))}` +
      ` <span class="zone"><span aria-hidden="true">·</span> ${esc(this.#t("zoneNote"))}</span></span>`;
    if (m.lastCheckedAt !== null)
      inner += `<span>${esc(this.#t("freshChecked", { datetime: fmtDT(m.lastCheckedAt) }))}</span>`;
    return `<div class="fresh">${inner}</div>`;
  }
  #moneySummaryText(m) {
    const mo = m.money;
    if (m.moneyMismatch) return this.#t("moneyMismatch");
    if (m.status === "cancelled" || m.journey === "refund") {
      if (mo.refundPendingPoisha !== null && mo.refundPendingPoisha > 0)
        return this.#t("refundPendingLine", { amount: this.#money(mo.refundPendingPoisha) });
      if (mo.paidPoisha === 0) return this.#t("noAdvanceRefund");
      return "";
    }
    if (mo.dueOnDeliveryPoisha !== null && mo.dueOnDeliveryPoisha > 0 && m.status !== "delivered")
      return `${this.#t("payOnDelivery")}: ${this.#money(mo.dueOnDeliveryPoisha)}`;
    return "";
  }
  #banner(m) {
    const H = `h${m.headingLevel}`;
    const wrap = (tone, ic, heading, body) =>
      `<section class="banner ${tone}">${icon(ic, 20)}<div><${H}>${esc(heading)}</${H}><p>${body}</p></div></section>`;
    const money = this.#moneySummaryText(m);
    const moneyPart = money ? ` ${esc(money)}.` : "";
    if (m.status === "cancelled") {
      const ev = [...m.events].reverse().find((e) => e.kind === "cancelled");
      const who = ev?.by ? this.#t("by" + cap(ev.by)) : null;
      const when = who
        ? esc(this.#t("cancelledBy", { who, datetime: fmtDT(m.statusAt) }))
        : esc(this.#t("cancelledFact", { datetime: fmtDT(m.statusAt) })) + ".";
      const note = ev?.note ? ` <bdi>${esc(ev.note)}</bdi>` : "";
      return wrap("danger", "error-cross", this.#t("cancelledHeading"),
        `${when}${note}${moneyPart} ${esc(this.#t("noActionNeeded"))}`);
    }
    if (m.status === "delivery-failed") {
      const ev = [...m.events].reverse().find((e) => e.kind === "attempt-failed");
      const reason = this.#t(ev?.reason && ev.reason !== "reason-not-recorded"
        ? "reason" + cap(camel(ev.reason)) : "reasonNotRecorded");
      const heading = m.exhausted ? this.#t("exhaustedHeading")
        : m.attempts > 1 ? this.#t("failedHeadingCount", { count: bzCount(m.attempts, bzSys(this, "P", this.#locale())) })
        : this.#t("failedHeading");
      let body = `${esc(fmtDT(ev ? ev.atT : m.statusAt))}. ${esc(reason)}`;
      if (m.maxAttempts !== null)
        body += ` ${esc(this.#t("attemptOf", { count: m.attempts, max: m.maxAttempts }))}.`;
      if (m.exhausted) {
        if (m.returning) body += ` ${esc(this.#t("returningToSeller"))}`;
        body += moneyPart || ` ${esc(this.#t("noActionNeeded"))}`;
      } else if (m.nextAttempt) {
        body += ` ${esc(this.#t("nextAttempt", { date: fmtDateObj(m.nextAttempt) }))}.`;
        body += moneyPart;
      } else {
        body += ` ${esc(this.#t("nextAttemptNone"))}.`;
        body += moneyPart;
      }
      return wrap("danger", "warning-triangle", heading, body);
    }
    if (m.status === "on-hold") {
      const ev = [...m.events].reverse().find((e) => e.kind === "hold-started");
      const reason = ev?.reason && ev.reason !== "reason-not-recorded"
        ? this.#t("hold" + cap(camel(ev.reason))) : this.#t("reasonNotRecorded");
      const owner = m.holdOwner ? this.#t("holdOwner" + cap(m.holdOwner)) : this.#t("noActionNeeded");
      return wrap("warning", "clock", this.#t("holdHeading"),
        `${esc(this.#t("holdSince", { datetime: fmtDT(ev ? ev.atT : m.statusAt) }))} ${esc(reason)}${moneyPart} ${esc(owner)}`);
    }
    if (m.status === "refund-failed" || m.status === "return-rejected") {
      const ev = [...m.events].reverse().find((e) => e.kind === m.status);
      const heading = this.#t(m.status === "refund-failed" ? "refundFailedHeading" : "returnRejectedHeading");
      const note = ev?.note ? ` <bdi>${esc(ev.note)}</bdi>` : "";
      return wrap("danger", "error-cross", heading,
        `${esc(fmtDT(ev ? ev.atT : m.statusAt))}.${note}${moneyPart} ${esc(this.#t("noActionNeeded"))}`);
    }
    return "";
  }
  #etaStrip(m) {
    if (m.journey !== "delivery") {
      if (m.terminal) {
        const key = m.journey === "return" ? "returnFact" : "refundFact";
        return `<div class="eta">${icon(m.journey === "return" ? "return-arrow" : "refund-arrow", 18)}<div>${
          esc(this.#t(key, { status: this.#t("status" + cap(camel(m.status))), datetime: fmtDT(m.statusAt) }))}</div></div>`;
      }
      return "";
    }
    if (m.status === "delivered") {
      const ev = [...m.events].reverse().find((e) => e.kind === "delivered");
      const src = ev?.source ? ` <span aria-hidden="true">·</span> ${esc(this.#t("source" + cap(ev.source)))}` : "";
      return `<div class="eta">${icon("package-check", 18)}<div>${
        esc(this.#t("deliveredFact", { datetime: fmtDT(ev ? ev.atT : m.statusAt) }))}${src}</div></div>`;
    }
    if (m.status === "cancelled") return "";
    if (!m.eta) {
      const late = m.accepted || ["handed-to-courier", "in-transit", "out-for-delivery", "delivery-failed"].includes(m.status);
      const text = late
        ? this.#t("etaAbsentLate", { datetime: fmtDT(m.statusAt) })
        : this.#t("etaAbsentEarly");
      return `<div class="eta muted">${icon("calendar", 18)}<div>${esc(text)}</div></div>`;
    }
    const range = fmtRange(m.eta[0], m.eta[1]);
    const failedToday = m.now !== null && m.events.some((e) => e.kind === "attempt-failed" &&
      dhakaDateT(e.atT) === dhakaDateT(m.now));
    const arrivingToday = m.status === "out-for-delivery" && m.now !== null &&
      m.eta[1].t === dhakaDateT(m.now) && !failedToday;
    let main;
    if (m.overdue && !["delivery-failed", "on-hold"].includes(m.status)) {
      main = this.#t("etaOverdue", { date: fmtDateObj(m.eta[1]), datetime: fmtDT(m.statusAt) });
    } else if (arrivingToday) {
      main = this.#t("etaArrivingToday", { date: fmtDateObj(m.eta[1]) });
    } else {
      const r = m.slotLabel ? this.#t("etaSlot", { range, slot: m.slotLabel }) : range;
      main = this.#t("etaExpected", { range: r });
      if (m.now !== null && m.eta[0].t === dhakaDateT(m.now) + 86400000)
        main += ` (${this.#t("glossTomorrow")})`;
    }
    const slipped = m.etaOriginal && m.eta[1].t > m.etaOriginal[1].t;
    const subs = [];
    if (slipped) subs.push(this.#t("etaOriginally", { range: fmtRange(m.etaOriginal[0], m.etaOriginal[1]) }));
    if (m.etaBasis) subs.push(this.#t({ "courier-estimate": "etaBasisCourier",
      "seller-estimate": "etaBasisSeller", "marketplace-estimate": "etaBasisMarketplace",
      "slot-booked": "etaBasisSlot" }[m.etaBasis]));
    subs.push(m.etaUpdatedAt !== null
      ? this.#t("etaUpdated", { datetime: fmtDT(m.etaUpdatedAt) })
      : this.#t("etaUpdatedMissing"));
    const demoted = ["delivery-failed", "on-hold"].includes(m.status) &&
      (m.etaUpdatedAt === null || m.etaUpdatedAt < m.statusAt);
    if (demoted) main = this.#t("etaBeforeUpdate", { eta: main });
    const tone = m.overdue && !["delivery-failed", "on-hold"].includes(m.status) ? " overdue" : "";
    const ic = tone ? "warning-triangle" : "calendar";
    return `<div class="eta${tone}">${icon(ic, tone ? 20 : 18)}<div>${esc(main)}${
      subs.map((s) => `<span class="sub">${esc(s)}</span>`).join("")}</div></div>`;
  }
  #inspectionHtml(m) {
    if (!m.inspection || m.inspection === "unknown") return "";
    const key = { "inspect-before-pay": "inspectBeforePay", "inspect-after-pay": "inspectAfterPay",
      "no-inspection": "noInspection" }[m.inspection];
    let h = `<p>${esc(this.#t(key))}</p>`;
    if (m.inspectionTermsUrl)
      h += `<a class="terms" href="${esc(m.inspectionTermsUrl)}">${esc(this.#t("inspectionTerms"))}</a>`;
    return h;
  }
  #refundHtml(m) {
    const mo = m.money;
    if (mo.refundPendingPoisha === null) return "";
    if (mo.refundPendingPoisha === 0 && m.journey !== "refund") return "";
    let text = m.refundDestination
      ? this.#t("refundLine", { amount: this.#money(mo.refundPendingPoisha), destination: m.refundDestination })
      : `${this.#t("refundPendingLine", { amount: this.#money(mo.refundPendingPoisha) })}.`;
    if (m.refundTrigger && m.refundClockAt)
      text += ` ${this.#t("refundClock", {
        trigger: this.#t("trigger" + cap(camel(m.refundTrigger))), date: fmtDateObj(m.refundClockAt) })}`;
    text += ` ${m.refundExpectedBy
      ? this.#t("refundExpectedBy", { date: fmtDateObj(m.refundExpectedBy) })
      : this.#t("refundExpectedUnknown")}`;
    return `<p>${esc(text)}</p>`;
  }
  #moneyLine(m) {
    const mo = m.money;
    if (m.moneyMismatch)
      return `<div class="money danger">${icon("error-cross", 20)}<div class="tx"><p>${esc(this.#t("moneyMismatch"))}</p></div></div>`;
    const refund = this.#refundHtml(m);
    if (m.journey === "refund" || m.status === "cancelled") {
      if (refund) {
        const done = m.status === "refund-received";
        return `<div class="money ${done ? "success" : "warn"}">${icon(done ? "check-disc" : "refund-arrow", 20)}<div class="tx">${refund}</div></div>`;
      }
      if (m.status === "cancelled" && mo.paidPoisha === 0)
        return `<div class="money success">${icon("check-disc", 20)}<div class="tx"><p>${esc(this.#t("noAdvanceRefund"))}</p></div></div>`;
      return "";
    }
    if (m.journey === "return") {
      return refund ? `<div class="money warn">${icon("refund-arrow", 20)}<div class="tx">${refund}</div></div>` : "";
    }
    const due = mo.dueOnDeliveryPoisha;
    if (m.status === "delivered") {
      if (mo.collectedPoisha !== null) {
        let text;
        if (due !== null && mo.collectedPoisha < due) {
          text = mo.dueRemainingPoisha !== null
            ? this.#t("partialLine", { collected: this.#money(mo.collectedPoisha), due: this.#money(due), remaining: this.#money(mo.dueRemainingPoisha) })
            : this.#t("partialNoRemaining", { collected: this.#money(mo.collectedPoisha), due: this.#money(due) });
          return `<div class="money warn">${icon("pay-cod", 20)}<div class="tx"><p>${esc(text)}</p>${refund}</div></div>`;
        }
        text = this.#t("collectedLine", { amount: this.#money(mo.collectedPoisha), datetime: fmtDT(m.collectedAt) });
        return `<div class="money success">${icon("check-disc", 20)}<div class="tx"><p>${esc(text)}</p>${refund}</div></div>`;
      }
      if (due !== null && due > 0)
        return `<div class="money warn">${icon("warning-triangle", 20)}<div class="tx"><p>${
          esc(this.#t("collectionUnrecorded", { amount: this.#money(due) }))}</p>${refund}</div></div>`;
      if (due === 0 && mo.paidPoisha !== null)
        return `<div class="money success">${icon("check-disc", 20)}<div class="tx"><p>${
          esc(this.#t("nothingToPay", { amount: this.#money(mo.paidPoisha) }))}</p>${refund}</div></div>`;
      return refund ? `<div class="money warn">${icon("refund-arrow", 20)}<div class="tx">${refund}</div></div>` : "";
    }
    if (due !== null && due > 0) {
      let extra = "";
      if (mo.advancePoisha !== null && mo.advancePoisha > 0)
        extra += `<p>${esc(this.#t("advanceLine", { advance: this.#money(mo.advancePoisha), due: this.#money(due) }))}</p>`;
      else if (mo.paidPoisha !== null && mo.paidPoisha > 0)
        extra += `<p>${esc(this.#t("paidLine", { amount: this.#money(mo.paidPoisha) }))}</p>`;
      return `<div class="money">${icon("pay-cod", 20)}<div class="tx">
        <span class="lab">${esc(this.#t("payOnDelivery"))}</span>
        <span class="hero amt" role="img" aria-label="${esc(this.#moneyAria(due))}">${esc(this.#money(due))}</span>
        ${extra}${this.#inspectionHtml(m)}${refund}</div></div>`;
    }
    if (due === 0 && mo.paidPoisha !== null)
      return `<div class="money success">${icon("check-disc", 20)}<div class="tx"><p>${
        esc(this.#t("nothingToPay", { amount: this.#money(mo.paidPoisha) }))}</p>${refund}</div></div>`;
    if (due === null && ["cod", "mixed"].includes(m.paymentMethod))
      return `<div class="money muted">${icon("info-circle", 20)}<div class="tx"><p>${
        esc(this.#t("dueUnconfirmed"))}</p>${refund}</div></div>`;
    return refund ? `<div class="money warn">${icon("refund-arrow", 20)}<div class="tx">${refund}</div></div>` : "";
  }
  #subLabel(m, e) {
    if (e.kind === "attempt-failed")
      return `${this.#t("kindAttemptFailed", { count: e.attemptNo })}. ${this.#t(e.reason && e.reason !== "reason-not-recorded" ? "reason" + cap(camel(e.reason)) : "reasonNotRecorded")}`;
    if (e.kind === "hold-started" && e.reason && e.reason !== "reason-not-recorded")
      return `${this.#t("kindHoldStarted")}. ${this.#t("hold" + cap(camel(e.reason)))}`;
    if (e.kind === "cod-collected" && e.amountPoisha !== undefined)
      return `${this.#t("kindCodCollected")} ${this.#money(e.amountPoisha)}`;
    if (m.J.stages.includes(e.kind)) return this.#t("stage" + cap(camel(e.kind)));
    return this.#t("kind" + cap(camel(e.kind)));
  }
  #subIcon(e) {
    return { "label-created": "box", "in-transit": "truck", "hub-arrived": "box",
      "attempt-failed": "warning-triangle", "reschedule-requested": "calendar",
      "reschedule-confirmed": "calendar", "reschedule-declined": "calendar",
      "hold-started": "clock", "hold-released": "clock", "address-corrected": "check-disc",
      "phone-corrected": "check-disc", "cod-collected": "pay-cod", cancelled: "error-cross",
      "return-rejected": "error-cross", "refund-failed": "error-cross",
      "refund-pending": "refund-arrow", "note-added": "info-circle" }[e.kind] || "check-disc";
  }
  #stepMoney(m) {
    const mo = m.money;
    if (m.journey !== "delivery" || m.moneyMismatch || m.status === "cancelled") return "";
    const due = mo.dueOnDeliveryPoisha;
    if (m.status === "delivered") {
      if (mo.collectedPoisha !== null)
        return `<div class="stepmoney success"><p>${esc(this.#t("collectedLine",
          { amount: this.#money(mo.collectedPoisha), datetime: fmtDT(m.collectedAt) }))}</p></div>`;
      if (due !== null && due > 0)
        return `<div class="stepmoney warn"><p>${esc(this.#t("collectionUnrecorded", { amount: this.#money(due) }))}</p></div>`;
      return "";
    }
    if (due === null || due === 0) return "";
    let etaLine = "";
    if (m.eta) etaLine = `<p>${esc(this.#t("etaExpected", { range: fmtRange(m.eta[0], m.eta[1]) }))}</p>`;
    return `<div class="stepmoney"><span class="lab">${esc(this.#t("payOnDelivery"))}</span>
      <span class="hero amt" role="img" aria-label="${esc(this.#moneyAria(due))}">${esc(this.#money(due))}</span>
      ${etaLine}${this.#inspectionHtml(m)}</div>`;
  }
  #spine(m) {
    const J = m.J;
    const items = J.stages.map((stage, i) => {
      const spineEv = m.events.find((e) => e.isSpine && e.bucket === i);
      const subs = m.events.filter((e) => !e.isSpine && e.bucket === i);
      let state;
      if (m.status === "cancelled") state = i <= m.current ? "done" : "didnot";
      else if (m.terminal && i === J.stages.length - 1 && m.status !== "delivery-failed") state = "done";
      else if (m.exhausted && i === J.stages.length - 1) state = "didnot";
      else if (i < m.current) state = "done";
      else if (i === m.current) state = m.exception ? "exception" : "current";
      else state = "upcoming";
      if (m.terminal && !m.exception && state === "current") state = "done";
      const isCurrent = state === "current" || state === "exception";
      const terminalMark = m.status === "delivered" && i === J.stages.length - 1;
      const label = this.#t("stage" + cap(camel(stage)));
      const eyebrow = state === "current" ? `<span class="eyebrow">${esc(this.#t("currentWord"))}</span>`
        : state === "exception" ? `<span class="eyebrow">${esc(this.#t("attentionWord"))}</span>` : "";
      const suffix = state === "didnot"
        ? ` <span>${esc(this.#t(m.exhausted && stage === "delivered" ? "notDelivered" : "didNotHappen"))}</span>` : "";
      let when = "";
      if (spineEv) {
        const src = spineEv.source ? ` <span aria-hidden="true">·</span> ${esc(this.#t("source" + cap(spineEv.source)))}` : "";
        const loc = spineEv["location-label"] ? ` <span aria-hidden="true">·</span> <bdi class="loc">${esc(spineEv["location-label"])}</bdi>` : "";
        when = `<div class="when">${this.#time(spineEv.atT, spineEv.at, this.#gloss(spineEv.atT, m.now))}${src}${loc}</div>`;
      } else if (state === "done") {
        when = `<div class="when">${esc(this.#t("noScan"))}</div>`;
      }
      const note = spineEv?.note ? `<div class="when"><bdi>${esc(spineEv.note)}</bdi></div>` : "";
      const subHtml = subs.length ? `<ul class="subs">${subs.map((e) => {
        const src = e.source ? ` <span aria-hidden="true">·</span> ${esc(this.#t("source" + cap(e.source)))}` : "";
        const loc = e["location-label"] ? ` <span aria-hidden="true">·</span> <bdi class="loc">${esc(e["location-label"])}</bdi>` : "";
        const bad = ["attempt-failed", "cancelled", "return-rejected", "refund-failed"].includes(e.kind);
        return `<li class="sub${bad ? " bad" : ""}"><span class="smark" aria-hidden="true">${icon(this.#subIcon(e), 14)}</span>
          <span class="slabel2">${esc(this.#subLabel(m, e))}</span>
          <div class="when">${this.#time(e.atT, e.at, this.#gloss(e.atT, m.now))}${src}${loc}</div>
          ${e.note ? `<div class="note2"><bdi>${esc(e.note)}</bdi></div>` : ""}</li>`;
      }).join("")}</ul>` : "";
      const stepMoney = stage === "delivered" ? this.#stepMoney(m) : "";
      const iconSize = ["box", "truck", "package-check"].includes(J.icons[i]) ? 20 : 18;
      return `<li class="stage" data-state="${state}"${terminalMark ? ' data-terminal="true"' : ""}${
        isCurrent ? ' aria-current="step"' : ""}>
        <span class="marker" aria-hidden="true">${icon(state === "exception" ? "warning-triangle" : J.icons[i], iconSize)}</span>
        ${eyebrow}<span class="slabel">${esc(label)}${suffix}</span>${when}${note}${subHtml}${stepMoney}</li>`;
    }).join("");
    return `<ol class="spine">${items}</ol>`;
  }
  #tracking(m) {
    if (m.journey !== "delivery" || !m.accepted || !m.trackingId) return "";
    const copyBtn = m.readonly ? "" :
      `<button type="button" class="ghost" data-copy data-focus-key="copy">${icon("copy", 16)}<span>${
        esc(this.#t(this.#copyState === "copied" ? "copied" : "copy"))}</span></button>`;
    const link = m.trackingUrl && m.courierName && !m.readonly
      ? `<a class="btn" href="${esc(m.trackingUrl)}" data-focus-key="track">${esc(this.#t("trackOn", { courier: m.courierName }))}${icon("external", 16)}</a>` : "";
    const failed = this.#copyState === "failed" ? `<span role="status">${esc(this.#t("copyFailed"))}</span>` : "";
    return `<div class="track"><span class="lab">${esc(this.#t("trackingId"))}</span>
      <bdi class="tid" aria-label="${esc(this.#t("trackingId"))} ${esc(m.trackingId.split("").join(" "))}">${esc(m.trackingId)}</bdi>
      ${copyBtn}${link}${failed}</div>`;
  }
  #actions(m) {
    if (m.readonly) return "";
    let list = m.actions.filter((a) => a.key !== "copy-tracking");
    if (m.status !== "delivered" && !this.#bool("receipt-confirmable"))
      list = list.filter((a) => a.key !== "confirm-receipt");
    if (!list.length) return "";
    const lastReschedule = [...m.events].reverse().find((e) => e.kind.startsWith("reschedule-"));
    const html = list.map((a, i) => {
      let disabled = a.disabled === true;
      let reason = a["disabled-reason"] || "";
      if (a.key === "reschedule" && lastReschedule?.kind === "reschedule-requested" && !disabled) {
        disabled = true;
        reason = this.#t("rescheduleWaiting", { datetime: fmtDT(lastReschedule.atT) });
      }
      const label = esc(this.#t("action" + cap(camel(a.key))));
      const cls = a.key === "cancel-order" ? "danger" : a.primary ? "primary" : "";
      const rid = reason ? `bz-ot-why-${i}` : "";
      const described = reason ? ` aria-describedby="${rid}"` : "";
      const control = a.href && !disabled
        ? `<a class="btn ${cls}" href="${esc(a.href)}" data-focus-key="act-${a.key}"${described}>${label}</a>`
        : `<button type="button" class="${cls}" data-action="${esc(a.key)}" data-focus-key="act-${a.key}"${
            disabled ? ' aria-disabled="true"' : ""}${described}>${label}</button>`;
      return `<span class="actwrap">${control}${reason ? `<span class="why" id="${rid}">${esc(reason)}</span>` : ""}</span>`;
    }).join("");
    return `<div class="actions">${html}</div>`;
  }
  #summary(m) {
    let s;
    if (m.status === "delivery-failed") {
      const ev = [...m.events].reverse().find((e) => e.kind === "attempt-failed");
      s = this.#t("summaryFailed", { count: m.attempts, date: fmtDT(ev ? ev.atT : m.statusAt) });
      s += ` ${m.nextAttempt ? this.#t("nextAttempt", { date: fmtDateObj(m.nextAttempt) }) + "." : this.#t("nextAttemptNone") + "."}`;
    } else if (m.status === "delivered") {
      s = this.#t("summaryDelivered", { datetime: fmtDT(m.statusAt) });
      if (m.money.collectedPoisha !== null)
        s += ` ${this.#t("collectedLine", { amount: this.#money(m.money.collectedPoisha), datetime: fmtDT(m.collectedAt) })}.`;
    } else {
      s = this.#t("summaryStatus", { status: this.#t("status" + cap(camel(m.status))) });
      if (m.eta && m.journey === "delivery" && !m.terminal)
        s += ` ${this.#t("etaExpected", { range: fmtRange(m.eta[0], m.eta[1]) })}.`;
    }
    const money = this.#moneySummaryText(m);
    if (money && m.status !== "delivered") s += ` ${money}.`;
    return s;
  }
  #render() {
    const m = this.#model();
    const locale = this.#locale();
    const fallback = locale === "bn" && !BN_REVIEWED
      ? `<p class="note" lang="en">${esc(this.#t("fallbackNote"))}</p>` : "";
    let body = "";
    if (m.state === "loading") {
      const widths = [40, 32, 48, 56, 36];
      body = `<div aria-busy="true"><div class="skel" aria-hidden="true">
        <div class="sk chipb"></div><div class="sk line" style="width:60%"></div>
        ${widths.map((w) => `<div class="sk row"><span class="sk dot"></span><span class="sk bar" style="width:${w}%"></span></div>`).join("")}
        </div></div><p class="vh" role="status">${esc(this.#t("loadingStatus"))}</p>`;
    } else if (m.state === "unavailable") {
      const checked = this.#attr("last-checked-at");
      const checkedT = checked ? parseDT(checked) : null;
      body = `<div class="head"><span class="chip unavailable">${esc(this.#t("statusUnavailable"))}</span></div>
        <p class="body">${esc(this.#t("unavailableBody"))}</p>
        ${checkedT ? `<p class="note">${esc(this.#t("freshChecked", { datetime: fmtDT(checkedT) }))}</p>` : ""}
        ${this.#actions({ ...m, actions: (this.#structured("actions").value || []).filter?.((a) => a && ACTIONS.includes(a.key)) || [],
          events: [], readonly: this.#bool("readonly"), status: null })}`;
    } else if (m.state === "error") {
      const H = `h${[2, 3, 4].includes(Number(this.#attr("heading-level"))) ? Number(this.#attr("heading-level")) : 3}`;
      body = `<section class="banner danger">${icon("error-cross", 20)}<div>
        <${H}>${esc(this.#t("errorHeading"))}</${H}><p>${esc(this.#t("errorBody"))}</p></div></section>
        ${this.#actions({ ...m, actions: (this.#structured("actions").value || []).filter?.((a) => a && ACTIONS.includes(a.key)) || [],
          events: [], readonly: this.#bool("readonly"), status: null })}`;
    } else {
      const summary = this.#summary(m);
      if (m.announce && this.#prevStatus !== null && this.#prevStatus !== m.status) {
        this.#announceText = summary;
        this.#announceMode = m.announce === "assertive" && m.exception ? "assertive" : "polite";
      }
      this.#prevStatus = m.status;
      body = `<div class="head">${this.#chip(m)}${this.#freshness(m)}</div>
        <p class="vh">${esc(summary)}</p>
        ${this.#banner(m)}${this.#etaStrip(m)}${this.#moneyLine(m)}${this.#spine(m)}
        ${this.#tracking(m)}${this.#actions(m)}
        <slot name="support-note"></slot>
        <p class="vh" role="${this.#announceMode || "polite"}" aria-live="${this.#announceMode || "polite"}">${esc(this.#announceText)}</p>`;
    }
    const design = DESIGN_VARIANTS.includes(this.#attr("variant")) ? this.#attr("variant") : null;
    const html = `<style>${CSS}</style><div class="root${design ? ` dv dv-${design}` : ""}" data-variant="${design ?? "default"}" lang="${locale === "bn" && !BN_REVIEWED ? "en" : locale}">${fallback}${body}</div>`;
    if (html === this.#lastHtml) return;
    const active = this.shadowRoot.activeElement;
    const focusKey = active?.dataset?.focusKey;
    this.shadowRoot.innerHTML = html;
    this.#lastHtml = html;
    if (focusKey) this.shadowRoot.querySelector(`[data-focus-key="${focusKey}"]`)?.focus();
  }
  #onClick(e) {
    const copyBtn = e.target.closest("[data-copy]");
    const actBtn = e.target.closest("[data-action]");
    const m = this.#model();
    if (copyBtn) {
      const done = (ok) => {
        this.#copyState = ok ? "copied" : "failed";
        this.#announceText = ok ? this.#t("copied") : this.#t("copyFailed");
        this.#announceMode = "polite";
        this.dispatchEvent(new CustomEvent(
          ok ? "bz-parcel-tracking-copy" : "bz-parcel-tracking-copy-failed",
          { bubbles: true, composed: true, detail: { entityId: m.entityId, journey: m.journey } }));
        this.#lastHtml = "";
        this.#render();
      };
      const fallback = () => {
        /* Clipboard API rejects without permission/focus and is absent
           in insecure contexts; the legacy selection copy still works
           under the click gesture. The ID is already rendered. */
        try {
          const ta = document.createElement("textarea");
          ta.value = m.trackingId;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed"; ta.style.opacity = "0";
          this.shadowRoot.append(ta);
          ta.select();
          const ok = document.execCommand("copy");
          ta.remove();
          copyBtn.focus?.();
          done(ok);
        } catch { done(false); }
      };
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(m.trackingId).then(() => done(true), fallback);
      else fallback();
      return;
    }
    if (!actBtn || actBtn.getAttribute("aria-disabled") === "true") return;
    this.dispatchEvent(new CustomEvent("bz-parcel-action", {
      bubbles: true, composed: true,
      detail: { entityId: m.entityId, journey: m.journey, actionKey: actBtn.dataset.action, status: m.status },
    }));
  }
}
if (!customElements.get("bz-order-timeline")) {
  customElements.define("bz-order-timeline", BzOrderTimeline);
}
