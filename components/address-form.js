/**
 * bz-address-form — create, edit or show one Bangladesh delivery address.
 * Division/district embedded; upazila/union/area host-supplied (properties
 * or localityProvider). Address/phone property-in, submit-event-out only:
 * never attributes, never stored. Events: bz-address-change (locality ids),
 * bz-address-submit (cancelable, never-log), bz-address-invalid (codes),
 * bz-address-dirty-change, bz-address-edit-request. variant: loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay; absent/unknown=default.
 */
const BN_REVIEWED = false; // Bangla table is draft until speaker review.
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
/* bz-strings:begin */
const SKEYS = "type|home|office|other|labelText|recipient|recipientHint|phone|phoneHint|addAlternate|alternate|alternateHint|relation|relSelf|relFamily|relNeighbour|relGuard|relOther|removeAlternate|find|findHint|clearSearch|division|district|upazila|union|area|selectDivision|selectDistrict|selectUpazila|selectUnion|selectArea|loading|loadFailed|retry|village|house|houseOptional|landmark|landmarkHint|postal|postalHint|instructions|optional|requiredNote|submit|edit|saveDevice|saveAccount|saveGeneric|sharedDevice|makeDefault|makeDefaultHint|isDefault|zonePending|summaryOne|summaryOther|allFixed|reselect|show|hide|results|cleared|selected|zoneUpdated|fallbackNote|kindCity|kindPourashava|kindRural|errRequired|errTooShort|errTooLong|errPhoneLength|errPhonePrefix|errPhoneLandline|errPhoneIp|errNotSelected|errIncDetail|errIncVillage|errIncArea|errPostal|warnHouse|warnLandmark|warnPostal|warnAlternate".split("|");
const SEN = "Address type|Home|Office|Other|Label for this address|Recipient name|The person who will receive the parcel.|Mobile number|11 digits starting with 01. The rider calls this number.|Add another number|Alternate mobile number|Used only if the first number does not answer. Never for codes or payment.|Whose number is this?|Mine|Family|Neighbour|Guard|Someone else|Remove alternate number|Find your area|Type district or upazila — Bangla or English.|Clear area search|Division|District|Upazila / Thana|Union|Area|Select division|Select district|Select upazila|Select union|Select area|Loading areas...|We could not load the area list. You can still continue.|Retry|Village / Para|House / Road / Block|House / holding (if any)|Nearest landmark|School, mosque, market, bridge — what the rider should ask for.|Postal code|Optional. Leave blank if you do not know it.|Delivery instructions|(optional)|Fields marked * are required.|Save address|Edit|Save this address on this device|Save to my account|Save this address|Anyone using this device can see saved addresses.|Make this my default address|This will be preselected for future orders. You can change it any time.|This is your default address|Checking delivery for this area...|There is 1 problem|There are {count} problems|All problems fixed. You can continue.|Saved as: {saved}. Please re-select the district.|Show|Hide|{count} areas found|{level} cleared — please select again.|Selected: {path}|Delivery area updated: {label}|Bangla text is not available yet; showing English.|city area|pourashava|rural union|{field} is required.|{field} must be at least {min} characters.|{field} must be at most {max} characters.|{field} must be 11 digits starting with 01.|{field} must start with 01 and a digit from 3 to 9.|{field} looks like a landline. Delivery needs a mobile number.|{field} is an IP-phone number. Delivery needs a mobile number.|Select {level}.|Add house or road detail, or a landmark.|Add your village or para.|Select your area, or add house detail below.|Postal code must be 4 digits.|No house number — the rider may call you to find the house.|Add a landmark so the rider can find the village.|This code is usually for another district — check it, or leave it blank.|This is the same as the first number.".split("|");
const SBN = "ঠিকানার ধরন|বাসা|অফিস|অন্যান্য|এই ঠিকানার নাম|প্রাপকের নাম|যিনি পার্সেলটি পাবেন।|মোবাইল নম্বর|01 দিয়ে শুরু 11 সংখ্যা। রাইডার এই নম্বরে কল করবেন।|আরেকটি নম্বর যোগ করুন|বিকল্প মোবাইল নম্বর|প্রথম নম্বরে না পেলে শুধু তখনই ব্যবহার হবে। কোড বা পেমেন্টের জন্য নয়।|এটি কার নম্বর?|আমার|পরিবার|প্রতিবেশী|গার্ড|অন্য কেউ|বিকল্প নম্বর সরান|আপনার এলাকা খুঁজুন|জেলা বা উপজেলা লিখুন — বাংলা বা ইংরেজি।|এলাকা খোঁজা মুছুন|বিভাগ|জেলা|উপজেলা / থানা|ইউনিয়ন|এলাকা|বিভাগ বাছুন|জেলা বাছুন|উপজেলা বাছুন|ইউনিয়ন বাছুন|এলাকা বাছুন|এলাকা লোড হচ্ছে...|এলাকার তালিকা লোড করা যায়নি। তবু এগিয়ে যেতে পারবেন।|আবার চেষ্টা করুন|গ্রাম / পাড়া|বাসা / রোড / ব্লক|বাসা / হোল্ডিং (যদি থাকে)|কাছের পরিচিত জায়গা|স্কুল, মসজিদ, বাজার, ব্রিজ — রাইডার যা জিজ্ঞেস করবেন।|পোস্টাল কোড|ঐচ্ছিক। না জানলে খালি রাখুন।|ডেলিভারির নির্দেশনা|(ঐচ্ছিক)|* চিহ্নিত ঘরগুলো আবশ্যক।|ঠিকানা সংরক্ষণ করুন|সম্পাদনা|এই ডিভাইসে ঠিকানা সংরক্ষণ করুন|আমার অ্যাকাউন্টে সংরক্ষণ করুন|এই ঠিকানা সংরক্ষণ করুন|এই ডিভাইস ব্যবহারকারী সবাই সংরক্ষিত ঠিকানা দেখতে পারবেন।|এটিকে আমার ডিফল্ট ঠিকানা করুন|পরের অর্ডারে এটি আগে থেকে বাছাই থাকবে। যেকোনো সময় বদলাতে পারবেন।|এটি আপনার ডিফল্ট ঠিকানা|এই এলাকায় ডেলিভারি যাচাই করা হচ্ছে...|1টি সমস্যা আছে|{count}টি সমস্যা আছে|সব সমস্যা ঠিক হয়েছে। এগিয়ে যেতে পারবেন।|সংরক্ষিত ছিল: {saved}। জেলা আবার বাছুন।|দেখান|লুকান|{count}টি এলাকা পাওয়া গেছে|{level} মুছে গেছে — আবার বাছুন।|বাছাই করা: {path}|ডেলিভারি এলাকা হালনাগাদ: {label}|বাংলা লেখা এখনো পাওয়া যাচ্ছে না; ইংরেজি দেখানো হচ্ছে।|শহর এলাকা|পৌরসভা|গ্রাম ইউনিয়ন|{field} আবশ্যক।|{field} কমপক্ষে {min} অক্ষর হতে হবে।|{field} সর্বোচ্চ {max} অক্ষর হতে হবে।|{field} 01 দিয়ে শুরু 11 সংখ্যার হতে হবে।|{field} 01 দিয়ে শুরু হতে হবে, তৃতীয় সংখ্যা 3 থেকে 9।|{field} ল্যান্ডলাইন মনে হচ্ছে। ডেলিভারিতে মোবাইল নম্বর লাগবে।|{field} আইপি-ফোন নম্বর। ডেলিভারিতে মোবাইল নম্বর লাগবে।|{level} বাছুন।|বাসা বা রোডের বিবরণ, অথবা পরিচিত জায়গা যোগ করুন।|আপনার গ্রাম বা পাড়া যোগ করুন।|আপনার এলাকা বাছুন, অথবা নিচে বাসার বিবরণ দিন।|পোস্টাল কোড 4 সংখ্যার হতে হবে।|বাসার নম্বর নেই — রাইডার বাসা খুঁজতে কল করতে পারেন।|রাইডার গ্রাম খুঁজে পেতে পরিচিত জায়গা যোগ করুন।|এই কোড সাধারণত অন্য জেলার — যাচাই করুন, অথবা খালি রাখুন।|এটি প্রথম নম্বরের মতোই।".split("|");
/* bz-strings:end */
const DIVS = "Barishal|বরিশাল,Chattogram|চট্টগ্রাম,Dhaka|ঢাকা,Khulna|খুলনা,Mymensingh|ময়মনসিংহ,Rajshahi|রাজশাহী,Rangpur|রংপুর,Sylhet|সিলেট".split(",").map((s) => s.split("|"));
const DISTS = [
  "Barguna|বরগুনা,Barishal|বরিশাল,Bhola|ভোলা,Jhalokati|ঝালকাঠি,Patuakhali|পটুয়াখালী,Pirojpur|পিরোজপুর",
  "Bandarban|বান্দরবান,Brahmanbaria|ব্রাহ্মণবাড়িয়া,Chandpur|চাঁদপুর,Chattogram|চট্টগ্রাম,Cumilla|কুমিল্লা,Cox's Bazar|কক্সবাজার,Feni|ফেনী,Khagrachhari|খাগড়াছড়ি,Lakshmipur|লক্ষ্মীপুর,Noakhali|নোয়াখালী,Rangamati|রাঙ্গামাটি",
  "Dhaka|ঢাকা,Faridpur|ফরিদপুর,Gazipur|গাজীপুর,Gopalganj|গোপালগঞ্জ,Kishoreganj|কিশোরগঞ্জ,Madaripur|মাদারীপুর,Manikganj|মানিকগঞ্জ,Munshiganj|মুন্সীগঞ্জ,Narayanganj|নারায়ণগঞ্জ,Narsingdi|নরসিংদী,Rajbari|রাজবাড়ী,Shariatpur|শরীয়তপুর,Tangail|টাঙ্গাইল",
  "Bagerhat|বাগেরহাট,Chuadanga|চুয়াডাঙ্গা,Jashore|যশোর,Jhenaidah|ঝিনাইদহ,Khulna|খুলনা,Kushtia|কুষ্টিয়া,Magura|মাগুরা,Meherpur|মেহেরপুর,Narail|নড়াইল,Satkhira|সাতক্ষীরা",
  "Jamalpur|জামালপুর,Mymensingh|ময়মনসিংহ,Netrokona|নেত্রকোণা,Sherpur|শেরপুর",
  "Bogura|বগুড়া,Chapainawabganj|চাঁপাইনবাবগঞ্জ,Joypurhat|জয়পুরহাট,Naogaon|নওগাঁ,Natore|নাটোর,Pabna|পাবনা,Rajshahi|রাজশাহী,Sirajganj|সিরাজগঞ্জ",
  "Dinajpur|দিনাজপুর,Gaibandha|গাইবান্ধা,Kurigram|কুড়িগ্রাম,Lalmonirhat|লালমনিরহাট,Nilphamari|নীলফামারী,Panchagarh|পঞ্চগড়,Rangpur|রংপুর,Thakurgaon|ঠাকুরগাঁও",
  "Habiganj|হবিগঞ্জ,Moulvibazar|মৌলভীবাজার,Sunamganj|সুনামগঞ্জ,Sylhet|সিলেট",
].map((g, di) => g.split(",").map((s) => { const [en, bn] = s.split("|"); let slug = en.toLowerCase().replace(/[^a-z]/g, ""); if (slug === "coxsbazar") slug = "coxs-bazar"; return { id: "dist-" + slug, slug, en, bn, div: di }; }));
const ALL_DIST = DISTS.flat();
const DIV_ID = DIVS.map((d) => "div-" + d[0].toLowerCase());
const ALIAS = { comilla: "cumilla", kumilla: "cumilla", chittagong: "chattogram", barisal: "barishal", jessore: "jashore", bogra: "bogura", dacca: "dhaka", nawabganj: "chapainawabganj", khagrachari: "khagrachhari", laksmipur: "lakshmipur", netrakona: "netrokona", maulvibazar: "moulvibazar", jhalokathi: "jhalokati", coxsbazar: "coxs-bazar" };
const ICONS = Object.freeze({
  home: '<path d="M4.2 11.2L12 4l7.8 7.2"/><path d="M6.2 9.6V18a2 2 0 0 0 2 2h7.6a2 2 0 0 0 2-2V9.6"/><path d="M9.8 20v-4.8a2.2 2.2 0 0 1 4.4 0V20"/>',
  briefcase: '<path d="M4.4 8.2h15.2a1.8 1.8 0 0 1 1.8 1.8v8.4a1.8 1.8 0 0 1-1.8 1.8H4.4A1.8 1.8 0 0 1 2.6 18.4V10a1.8 1.8 0 0 1 1.8-1.8Z"/><path d="M9 8.2V6.4A2.2 2.2 0 0 1 11.2 4.2h1.6A2.2 2.2 0 0 1 15 6.4v1.8"/><path d="M2.6 13.4h18.8"/>',
  pin: '<path d="M12 21.4c-4.4-4.6-6.8-8-6.8-11.2a6.8 6.8 0 0 1 13.6 0c0 3.2-2.4 6.6-6.8 11.2Z"/><circle cx="12" cy="10.2" r="2.6"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.4 15.4L20.5 20.5"/>',
  "chevron-down": '<path d="M6 9.5l6 6 6-6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  close: '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
  edit: '<path d="M5 19l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L9 18l-4 1Z"/><path d="M14.5 6.5l3 3"/>',
  check: '<path d="M4 12.8l5.2 5.2L20 6.8"/>',
  "check-disc": '<circle cx="12" cy="12" r="8.4"/><path d="M8.2 12.4l2.6 2.6 5-5.4"/>',
  "warning-triangle": '<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
  "error-cross": '<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
  clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.4V12l3.4 2"/>',
  truck: '<path d="M3.4 6h10.8v9.8H3.4Z"/><path d="M14.2 9.8h3.2l3.2 3.6v2.4h-6.4"/><circle cx="7.4" cy="18.4" r="1.5" fill="currentColor" stroke="none"/><circle cx="17" cy="18.4" r="1.5" fill="currentColor" stroke="none"/>',
  store: '<path d="M4.4 8.8L6.2 4.2h11.6l1.8 4.6a2.6 2.6 0 0 1-5.1 0 2.6 2.6 0 0 1-5 0 2.6 2.6 0 0 1-5.1 0Z"/><path d="M6.6 11.2v7a1.8 1.8 0 0 0 1.8 1.8h7.2a1.8 1.8 0 0 0 1.8-1.8v-7"/><path d="M9.8 20v-3.2a2.2 2.2 0 0 1 4.4 0V20"/>',
  generic: '<path d="M7.5 3.9h9a3.6 3.6 0 0 1 3.6 3.6v9a3.6 3.6 0 0 1-3.6 3.6h-9a3.6 3.6 0 0 1-3.6-3.6v-9a3.6 3.6 0 0 1 3.6-3.6Z" stroke-dasharray="3.4 2.6"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
});
const icon = (k, s = 18) => `<svg class="ic${k === "truck" ? " flip" : ""}" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[k] || ICONS.generic}</svg>`;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const seg = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
const glen = (s) => seg ? [...seg.segment(String(s))].length : [...String(s)].length;
function phoneCheck(raw) {
  let d = bzFold(raw).replace(/[\s()-]/g, "");
  if (!d) return { code: "required" };
  if (d.startsWith("+880")) d = "0" + d.slice(4); else if (d.startsWith("880") && d.length > 11) d = "0" + d.slice(3);
  else if (/^1[3-9]\d{8}$/.test(d)) d = "0" + d;
  if (/^096/.test(d)) return { code: "phone_ip_number" };
  if (/^0[2-9]/.test(d)) return { code: "phone_landline" };
  if (!/^\d+$/.test(d) || (d.startsWith("01") && d.length !== 11) || (!d.startsWith("01") && d.length !== 11)) return { code: d.length === 11 ? "phone_bad_prefix" : "phone_wrong_length", params: { expected: 11 } };
  if (!/^01[3-9]\d{8}$/.test(d)) return { code: "phone_bad_prefix" };
  return { canonical: "+880" + d.slice(1), national: d };
}
const groupPhone = (d) => d.length > 5 ? d.slice(0, 5) + " " + d.slice(5, 11) : d;
const CSS = `
:host{display:block;container-type:inline-size;container-name:bz-panel;font-family:var(--_font);color:var(--_text);
--_surface:var(--bz-surface,#FFFDF7);--_surface-inset:var(--bz-surface-inset,#EAE0C9);--_text:var(--bz-text,#1D2A23);--_text-muted:var(--bz-text-muted,#4C5A50);--_border-strong:var(--bz-border-strong,#776F5C);--_primary:var(--bz-primary,#09555B);--_on-primary:var(--bz-on-primary,#FFFFFF);--_primary-soft:var(--bz-primary-soft,#DCEEE9);--_primary-text:var(--bz-primary-text,#06444A);--_success:var(--bz-success,#3F822C);--_warning-text:var(--bz-warning-text,#7A4703);--_warning-tint:var(--bz-warning-tint,#F6E7C8);--_danger:var(--bz-danger,#B3261E);--_danger-text:var(--bz-danger-text,#9C1F18);--_danger-tint:var(--bz-danger-tint,#F9E3DE);--_focus-ring:var(--bz-focus-ring,#063F4A);--_focus-inner:var(--bz-focus-inner,#FFFFFF);
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans","Noto Sans Bengali","Hind Siliguri",sans-serif);--_radius-md:var(--bz-radius-md,12px);--_radius-pill:var(--bz-radius-pill,999px);--_ctl:var(--bz-control-h,max(44px,3rem));--_sp-1:var(--bz-space-1,0.125rem);--_sp-2:var(--bz-space-2,0.25rem);--_sp-3:var(--bz-space-3,0.375rem);--_sp-4:var(--bz-space-4,0.5rem);--_sp-5:var(--bz-space-5,0.75rem);--_sp-6:var(--bz-space-6,1rem);--_sp-7:var(--bz-space-7,1.25rem);--_sp-10:var(--bz-space-10,2.5rem);--_sp-11:var(--bz-space-11,3rem);--_sp-12:var(--bz-space-12,4rem);--_sp-14:var(--bz-space-14,6rem);--_z-popover:var(--bz-z-popover,200);--_period-spinner:var(--bz-period-spinner,900ms);--_ease-linear:var(--bz-ease-linear,linear);color-scheme:light}
@media (prefers-color-scheme:dark){:host{--_surface:var(--bz-surface,#1E1C1A);--_surface-inset:var(--bz-surface-inset,#0F0E0C);--_text:var(--bz-text,#F7ECDE);--_text-muted:var(--bz-text-muted,#CDBFAC);--_border-strong:var(--bz-border-strong,#958A7A);--_primary:var(--bz-primary,#1DA3C2);--_on-primary:var(--bz-on-primary,#04262B);--_primary-soft:var(--bz-primary-soft,#1E3438);--_primary-text:var(--bz-primary-text,#41CBEB);--_success:var(--bz-success,#81F135);--_warning-text:var(--bz-warning-text,#FFBD54);--_warning-tint:var(--bz-warning-tint,#3B2E19);--_danger:var(--bz-danger,#ED412B);--_danger-text:var(--bz-danger-text,#FF8E80);--_danger-tint:var(--bz-danger-tint,#4E251E);--_focus-ring:var(--bz-focus-ring,#A2D8FF);--_focus-inner:var(--bz-focus-inner,#0D1114);color-scheme:dark}}
:host([theme="dark"]){--_surface:#1E1C1A;--_surface-inset:#0F0E0C;--_text:#F7ECDE;--_text-muted:#CDBFAC;--_border-strong:#958A7A;--_primary:#1DA3C2;--_on-primary:#04262B;--_primary-soft:#1E3438;--_primary-text:#41CBEB;--_success:#81F135;--_warning-text:#FFBD54;--_warning-tint:#3B2E19;--_danger:#ED412B;--_danger-text:#FF8E80;--_danger-tint:#4E251E;--_focus-ring:#A2D8FF;--_focus-inner:#0D1114;color-scheme:dark}
:host([theme="light"]){--_surface:#FFFDF7;--_surface-inset:#EAE0C9;--_text:#1D2A23;--_text-muted:#4C5A50;--_border-strong:#776F5C;--_primary:#09555B;--_on-primary:#FFFFFF;--_primary-soft:#DCEEE9;--_primary-text:#06444A;--_success:#3F822C;--_warning-text:#7A4703;--_warning-tint:#F6E7C8;--_danger:#B3261E;--_danger-text:#9C1F18;--_danger-tint:#F9E3DE;--_focus-ring:#063F4A;--_focus-inner:#FFFFFF;color-scheme:light}
*{box-sizing:border-box}[hidden]{display:none!important}
form,.stack{display:grid;gap:var(--_sp-7)}fieldset{border:0;margin:0;padding:0;min-inline-size:0}
.pair{display:grid;gap:var(--_sp-7)}@container bz-panel (min-width:560px){.pair{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:var(--_sp-5)}}
label,legend{display:block;font-size:0.875rem;font-weight:600;line-height:1.35;margin-block-end:var(--_sp-3);padding:0}
:lang(bn) label,:lang(bn) legend,:lang(bn) .hint,:lang(bn) .msg,:lang(bn) .choice{line-height:1.6}
.req{color:var(--_danger-text)}.opt{color:var(--_text-muted);font-weight:400}
.hint{font-size:0.8125rem;line-height:1.45;color:var(--_text-muted);margin:calc(-1*var(--_sp-2)) 0 var(--_sp-3)}
.note{font-size:0.8125rem;color:var(--_text-muted);margin:0}
.wrap{position:relative}
input,select,textarea{inline-size:100%;min-block-size:var(--_ctl);border:1.5px solid var(--_border-strong);border-radius:var(--_radius-md);background:var(--_surface);color:var(--_text);font:inherit;font-size:1rem;line-height:1.4;padding-inline:calc(var(--_sp-5) + var(--_sp-1));scroll-margin-block:var(--_sp-14)}
textarea{min-block-size:96px;padding-block:var(--_sp-5);resize:vertical}
select{appearance:none;-webkit-appearance:none;padding-inline-end:var(--_sp-10)}
select:invalid{color:var(--_text-muted)}
input::placeholder,textarea::placeholder{color:var(--_text-muted)}
input:focus,select:focus,textarea:focus{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
[aria-invalid="true"]{border-color:var(--_danger);box-shadow:inset 0 0 0 .5px var(--_danger)}
[aria-invalid="true"]:focus{outline-color:var(--_danger)}
:disabled{background:var(--_surface-inset);color:var(--_text-muted);cursor:not-allowed}
.chev{position:absolute;inset-inline-end:var(--_sp-5);inset-block-start:50%;translate:0 -50%;color:var(--_text-muted);pointer-events:none;display:flex}
.msg{display:flex;gap:var(--_sp-3);align-items:flex-start;font-size:0.875rem;font-weight:500;line-height:1.45;margin:var(--_sp-3) 0 0}
.msg .ic{flex:none;margin-block-start:var(--_sp-1)}.msg.err{color:var(--_danger-text)}.msg.warn{color:var(--_warning-text)}
.msgrow{display:flex;gap:var(--_sp-5);align-items:flex-start}.msgrow .msg{flex:1}
.count{font-size:0.8125rem;color:var(--_text-muted);font-variant-numeric:tabular-nums;margin-block-start:var(--_sp-3);white-space:nowrap}
.count.near{color:var(--_warning-text);font-weight:600}.count.over{color:var(--_danger-text);font-weight:600}
.vh{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.ic{flex:none;display:block}.flip:dir(rtl){transform:scaleX(-1)}
.chips{display:flex;flex-wrap:wrap;gap:var(--_sp-4)}
.chip{display:inline-flex;align-items:center;gap:var(--_sp-4);min-block-size:44px;padding-inline:var(--_sp-6);border:1.5px solid var(--_border-strong);border-radius:var(--_radius-pill);background:var(--_surface);cursor:pointer;font-size:0.9375rem;font-weight:500;margin:0}
.chip .ck{display:none;color:var(--_primary-text)}
.chip:has(input:checked){background:var(--_primary-soft);box-shadow:inset 0 0 0 2px var(--_primary);font-weight:600}
.chip:has(input:checked) .ck{display:flex}
.chip:has(input:focus-visible),.choice:has(input:focus-visible) .box{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.phone input{padding-inline-start:calc(var(--_sp-12) + var(--_sp-1));padding-inline-end:var(--_sp-10);font-variant-numeric:tabular-nums}
.prefix{position:absolute;inset-inline-start:calc(var(--_sp-5) + var(--_sp-1));inset-block-start:50%;translate:0 -50%;color:var(--_text-muted);font-size:1rem;font-weight:500;border-inline-end:1px solid var(--_border-strong);padding-inline-end:var(--_sp-4);user-select:none;unicode-bidi:isolate}
.ok{position:absolute;inset-inline-end:var(--_sp-5);inset-block-start:50%;translate:0 -50%;color:var(--_success);display:none}
.ok.on{display:flex}
.find input{padding-inline-start:calc(var(--_sp-10) + var(--_sp-2));padding-inline-end:var(--_sp-11)}.find input::-webkit-search-cancel-button{display:none}
.find .lead{position:absolute;inset-inline-start:calc(var(--_sp-5) + var(--_sp-1)/2);inset-block-start:50%;translate:0 -50%;color:var(--_text-muted);display:flex}
.clear{position:absolute;inset-inline-end:var(--_sp-1);inset-block-start:50%;translate:0 -50%}
.results{position:absolute;z-index:var(--_z-popover);inset-inline:0;inset-block-start:calc(100% + var(--_sp-2));margin:0;padding:var(--_sp-2);list-style:none;background:var(--_surface);border:1.5px solid var(--_border-strong);border-radius:var(--_radius-md);max-block-size:400px;overflow:auto}
.results li{min-block-size:48px;padding:var(--_sp-3) var(--_sp-5);border-radius:8px;cursor:pointer;display:grid;align-content:center}
.results li[aria-selected="true"]{background:var(--_primary-soft);box-shadow:inset 0 0 0 2px var(--_primary)}
.results .path{font-size:0.8125rem;color:var(--_text-muted)}
button{font:inherit;cursor:pointer;border-radius:var(--_radius-md);min-block-size:48px;padding-inline:calc(var(--_sp-6) + var(--_sp-1));font-size:0.9375rem;font-weight:600;display:inline-flex;align-items:center;justify-content:center;gap:var(--_sp-4);scroll-margin-block:var(--_sp-14)}
button:focus-visible,a:focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.primary{background:var(--_primary);color:var(--_on-primary);border:1px solid transparent;min-block-size:52px;font-size:1rem;font-weight:700}
.primary[aria-disabled="true"]{opacity:.75;cursor:wait}
.ghost{background:transparent;color:var(--_primary-text);border:1px solid transparent;min-block-size:44px}
.ghost:hover{background:var(--_surface-inset)}
.iconbtn{background:transparent;border:0;color:var(--_text-muted);min-inline-size:44px;min-block-size:44px;padding:0}
.spin{inline-size:18px;block-size:18px;border:2.5px solid currentColor;border-block-start-color:transparent;border-radius:50%;animation:sp var(--_period-spinner) var(--_ease-linear) infinite}
@keyframes sp{to{transform:rotate(360deg)}}
.actions{display:flex;flex-wrap:wrap;gap:var(--_sp-5);align-items:center}
.summary{background:var(--_danger-tint);border:1.5px solid var(--_danger);border-radius:var(--_radius-md);padding:var(--_sp-6)}
.summary h2{font-size:1rem;margin:0 0 var(--_sp-4);color:var(--_danger-text)}
.summary ul{margin:0;padding-inline-start:var(--_sp-7)}
.summary a{color:var(--_danger-text);font-size:0.875rem;font-weight:500;line-height:1.5;display:inline-flex;min-block-size:44px;align-items:center}
.zone{display:flex;gap:calc(var(--_sp-4) + var(--_sp-1));align-items:flex-start;padding:var(--_sp-5) var(--_sp-6);border-radius:var(--_radius-md);border:1.5px solid var(--_border-strong);font-size:0.9375rem;line-height:1.45}
.zone .ic{margin-block-start:var(--_sp-1)}
.zone[data-state="pending"]{background:var(--_surface-inset)}
.zone[data-state="serviceable"]{background:var(--_primary-soft)}
.zone[data-state="pickup-only"]{background:var(--_warning-tint)}
.zone[data-state="not-serviceable"]{background:var(--_danger-tint)}
.zone .charge{unicode-bidi:isolate;font-variant-numeric:tabular-nums}
.choice{display:flex;gap:calc(var(--_sp-4) + var(--_sp-1));align-items:flex-start;min-block-size:44px;cursor:pointer;font-size:0.9375rem;font-weight:400;line-height:1.45;margin:0}
.choice .box{flex:none;inline-size:22px;block-size:22px;margin-block-start:calc(var(--_sp-1)/2);border:1.5px solid var(--_border-strong);border-radius:6px;background:var(--_surface);display:flex;align-items:center;justify-content:center;color:var(--_on-primary)}
.choice .box .ic{display:none}
.choice:has(input:checked) .box{background:var(--_primary);border-color:var(--_primary)}
.choice:has(input:checked) .box .ic{display:block}
.choice:has(input:disabled){color:var(--_text-muted);cursor:not-allowed}
.choice small{display:block;color:var(--_text-muted);font-size:0.8125rem}
.locality{display:flex;gap:var(--_sp-3);align-items:center;font-size:0.8125rem;color:var(--_text-muted);margin:0}
.card{border:1.5px solid var(--_border-strong);border-radius:var(--_radius-md);background:var(--_surface);padding:var(--_sp-6);display:grid;gap:var(--_sp-3)}
.card .top{display:flex;gap:var(--_sp-4);align-items:center;flex-wrap:wrap}
.tag{display:inline-flex;gap:var(--_sp-3);align-items:center;min-block-size:28px;padding-inline:calc(var(--_sp-4) + var(--_sp-1));border-radius:var(--_radius-pill);background:var(--_primary-soft);font-size:0.8125rem;font-weight:600}
.badge{display:inline-flex;gap:var(--_sp-2);align-items:center;min-block-size:24px;padding-inline:var(--_sp-4);border-radius:var(--_radius-pill);background:var(--_primary-soft);color:var(--_primary-text);font-size:0.8125rem;font-weight:600}
.card .name{font-size:1rem;font-weight:600;margin:0}
.card p{margin:0;font-size:0.875rem;line-height:1.5;unicode-bidi:isolate}
.card .muted{color:var(--_text-muted)}
.card .row{display:flex;gap:var(--_sp-3);align-items:center;flex-wrap:wrap}
.card .row .ic{color:var(--_text-muted)}
.phone-num{font-variant-numeric:tabular-nums;direction:ltr;unicode-bidi:isolate}
.spin.paused{animation-play-state:paused}
.summary:focus-visible,.zone:focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
@media (prefers-reduced-motion:reduce){.spin{animation:none}*{transition:none!important}}
:host([motion="reduce"]) .spin{animation:none}:host([motion="reduce"]) *{transition:none!important}
@media (forced-colors:active){
 input,select,textarea,.chip,.card,.results{background:Field;color:FieldText;border-color:ButtonBorder}
 .primary{background:ButtonFace;color:ButtonText;border:1px solid ButtonBorder}
 .ghost,.iconbtn{background:Canvas;color:ButtonText;border:1px solid ButtonBorder}
 .chip:has(input:checked),.choice:has(input:checked) .box{background:Highlight;color:HighlightText}
 .summary,.zone{background:Canvas;color:CanvasText;border:2px solid CanvasText}
 .zone[data-state="pickup-only"]{border-style:dashed}.zone[data-state="not-serviceable"]{border-style:double}
 .msg.err,.msg.warn,.summary h2{color:CanvasText}
 [aria-invalid="true"]{border:2px solid CanvasText}
 button:focus-visible,a:focus-visible,input:focus,select:focus,textarea:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}
 .tag,.badge{background:Canvas;color:CanvasText;border:1px solid CanvasText}
}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
/* Design variants: .root[data-variant] marker; default above
   unchanged. Chrome only; slotted content keeps own design. */
.root{--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-deal-sand:#FFD9B8;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-clay-cream:#FFE3CF;--_v-mint:#E8F7EE;--_v-pink-tint:#FDE8EC;--_v-mint-soft:#BFE0D6;--_v-amber-dark:#E08A00;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;--_v-amber-soft:#FFE3B3;--_v-teal-soft:#C7F0EA;--_v-peach-soft:#FFD9C7;--_v-gold-pale:#FFF3CF;--_v-gold2:#FFE0A1;--_v-sand:#FFE7CF;--_v-marigold-soft:#F7C65C;--_accent:var(--bz-accent,#F0A202);}
.root.dv{position:relative;padding:var(--_sp-6);box-shadow:0 20px 44px color-mix(in srgb,var(--_v-ink) 26%,transparent)}
.root.dv form,.root.dv .stack{gap:var(--_sp-6)}
.root.dv .pair{gap:var(--_sp-6)}
.root.dv label,.root.dv legend{font-size:.9375rem;font-weight:700}
.root.dv legend{font-size:1.0625rem}
.root.dv .choice{font-size:.9375rem;font-weight:500}
.root.dv input,.root.dv select,.root.dv textarea{min-block-size:52px;border-width:2px;font-size:1rem}
.root.dv textarea{min-block-size:104px}
.root.dv select:invalid{color:color-mix(in srgb,currentColor 62%,transparent)}
.root.dv .chip{min-block-size:48px;font-weight:700}
.root.dv .primary{min-block-size:56px;border-width:2px;font-size:1.0625rem;font-weight:800}
.root.dv .primary:active,.root.dv .chip:active{transform:scale(.98)}
.root.dv .ghost{font-weight:800}
.root.dv .summary,.root.dv .zone,.root.dv .card{border-width:2px}
.root.dv .zone[data-state="pending"]{border-style:dashed}
.root.dv .zone[data-state="pickup-only"]{border-style:dotted}
.root.dv .zone[data-state="not-serviceable"]{border-style:double;border-width:3px}
.root.dv .tag,.root.dv .badge{font-weight:800}
.root.dv [aria-invalid="true"]{border-color:var(--_v-red);box-shadow:inset 0 0 0 1px var(--_v-red)}
.root.dv :disabled{opacity:.62}
.root.dv input:focus,.root.dv select:focus,.root.dv textarea:focus,.root.dv :focus-visible{outline:3px solid var(--_accent);outline-offset:2px}
.root.dv:lang(bn) label,.root.dv:lang(bn) legend,.root.dv:lang(bn) .chip{letter-spacing:0;text-transform:none}
.root.dv-premium-river option{background:color-mix(in srgb,var(--_primary) 64%,var(--_v-night));color:var(--_v-cream)}
.root.dv-night-market option{background:var(--_v-indigo);color:var(--_v-cream)}
.root.dv-loud-bazaar{background:var(--_v-cream);color:var(--_text);border:2px solid var(--_primary);border-radius:44px 44px 20px 20px;box-shadow:0 18px 36px color-mix(in srgb,var(--_v-marigold) 42%,transparent)}
.root.dv-loud-bazaar legend{color:var(--_v-red);text-transform:uppercase;letter-spacing:.04em}
.root.dv-loud-bazaar label{color:var(--_primary-text)}
.root.dv-loud-bazaar .hint,.root.dv-loud-bazaar .note,.root.dv-loud-bazaar .opt,.root.dv-loud-bazaar .count{color:color-mix(in srgb,var(--_text) 72%,var(--_v-cream))}
.root.dv-loud-bazaar .req{color:var(--_v-red)}
.root.dv-loud-bazaar input,.root.dv-loud-bazaar select,.root.dv-loud-bazaar textarea{background:var(--_v-paper);border-color:var(--_primary);border-radius:20px 20px 12px 12px;color:var(--_text)}
.root.dv-loud-bazaar .chip{background:linear-gradient(180deg,var(--_v-mint),var(--_v-mint-soft));border-color:var(--_primary);border-radius:28px 28px 14px 14px;color:var(--_primary-text)}
.root.dv-loud-bazaar .chip:has(input:checked){background:linear-gradient(135deg,var(--_primary),var(--_primary-text));box-shadow:inset 0 0 0 2px var(--_v-marigold);color:var(--_v-cream)}
.root.dv-loud-bazaar .choice .box{border-color:var(--_primary);border-radius:8px}
.root.dv-loud-bazaar .choice:has(input:checked) .box{background:var(--_primary);border-color:var(--_primary);color:var(--_v-cream)}
.root.dv-loud-bazaar .primary{background:linear-gradient(135deg,var(--_accent),var(--_v-marigold-soft));border-color:transparent;border-radius:999px;color:var(--_v-ink);box-shadow:0 12px 24px color-mix(in srgb,var(--_v-marigold) 48%,transparent)}
.root.dv-loud-bazaar .ghost{color:var(--_v-red)}
.root.dv-loud-bazaar .ghost:hover{background:var(--_v-gold-soft)}
.root.dv-loud-bazaar .prefix,.root.dv-loud-bazaar .lead{color:var(--_primary-text)}
.root.dv-loud-bazaar .chev{display:grid;place-items:center;inline-size:30px;block-size:30px;border-radius:50%;background:var(--_v-gold);color:var(--_v-red)}
.root.dv-loud-bazaar .ok{color:var(--_v-green)}
.root.dv-loud-bazaar .results{background:var(--_v-paper);border-color:var(--_primary);border-radius:16px}
.root.dv-loud-bazaar .results li[aria-selected="true"]{background:var(--_v-gold-soft);box-shadow:inset 0 0 0 2px var(--_v-marigold)}
.root.dv-loud-bazaar .summary{background:var(--_v-pink-tint);border-color:var(--_v-red);border-radius:20px 20px 12px 12px}
.root.dv-loud-bazaar .summary h2,.root.dv-loud-bazaar .summary a,.root.dv-loud-bazaar .msg.err{color:var(--_v-red)}
.root.dv-loud-bazaar .msg.warn{color:var(--_v-amber-dark)}
.root.dv-loud-bazaar .zone{background:var(--_v-mint);border-color:var(--_v-marigold);border-radius:16px}
.root.dv-loud-bazaar .locality{display:inline-flex;padding:var(--_sp-2) var(--_sp-4);border-radius:999px;background:var(--_v-teal-soft);color:var(--_primary-text);font-weight:700}
.root.dv-loud-bazaar .card{background:var(--_v-gold-soft);border-color:var(--_v-marigold);border-radius:24px 24px 14px 14px}
.root.dv-loud-bazaar .tag{background:var(--_v-marigold);color:var(--_v-ink)}
.root.dv-loud-bazaar .badge{background:var(--_primary);color:var(--_v-cream)}
.root.dv-loud-bazaar input:focus,.root.dv-loud-bazaar select:focus,.root.dv-loud-bazaar textarea:focus,.root.dv-loud-bazaar :focus-visible{outline:3px solid var(--_v-red);outline-offset:2px}
.root.dv-premium-river{background:color-mix(in srgb,var(--_primary) 76%,var(--_v-night));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_accent) 48%,transparent);border-radius:8px;padding:var(--_sp-7)}
.root.dv-premium-river legend,.root.dv-premium-river .card .name,.root.dv-premium-river .summary h2{font-family:serif;font-weight:400;font-size:1.375rem}
.root.dv-premium-river label{color:var(--_accent);letter-spacing:.14em;text-transform:uppercase;font-size:.75rem}
.root.dv-premium-river .choice{letter-spacing:0;text-transform:none;font-size:.9375rem;color:var(--_v-cream)}
.root.dv-premium-river .hint,.root.dv-premium-river .note,.root.dv-premium-river .opt,.root.dv-premium-river .count,.root.dv-premium-river .locality{color:color-mix(in srgb,var(--_v-cream) 74%,var(--_primary))}
.root.dv-premium-river .req{color:var(--_accent)}
.root.dv-premium-river input,.root.dv-premium-river select,.root.dv-premium-river textarea{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 50%,transparent);border-radius:6px;color:var(--_v-cream)}
.root.dv-premium-river input::placeholder,.root.dv-premium-river textarea::placeholder{color:color-mix(in srgb,var(--_v-cream) 58%,var(--_primary))}
.root.dv-premium-river .chip{background:transparent;border:1px solid color-mix(in srgb,var(--_accent) 55%,transparent);border-radius:999px;color:var(--_v-cream)}
.root.dv-premium-river .chip:has(input:checked){background:var(--_accent);box-shadow:none;color:var(--_v-ink)}
.root.dv-premium-river .choice .box{background:transparent;border-color:color-mix(in srgb,var(--_accent) 60%,transparent);border-radius:4px}
.root.dv-premium-river .choice:has(input:checked) .box{background:var(--_accent);border-color:var(--_accent);color:var(--_v-ink)}
.root.dv-premium-river .primary{background:var(--_accent);border-color:transparent;border-radius:6px;color:var(--_v-ink);letter-spacing:.13em;text-transform:uppercase;font-size:.9375rem}
.root.dv-premium-river .ghost{color:var(--_accent)}
.root.dv-premium-river .ghost:hover{background:color-mix(in srgb,var(--_v-cream) 8%,transparent)}
.root.dv-premium-river .prefix,.root.dv-premium-river .chev,.root.dv-premium-river .lead{color:var(--_accent)}
.root.dv-premium-river .prefix{border-inline-end-color:color-mix(in srgb,var(--_accent) 45%,transparent)}
.root.dv-premium-river .ok{color:var(--_v-green-soft)}
.root.dv-premium-river .results{background:color-mix(in srgb,var(--_primary) 64%,var(--_v-night));border-color:color-mix(in srgb,var(--_accent) 48%,transparent);border-radius:6px;color:var(--_v-cream)}
.root.dv-premium-river .results .path{color:color-mix(in srgb,var(--_v-cream) 68%,var(--_primary))}
.root.dv-premium-river .results li[aria-selected="true"]{background:color-mix(in srgb,var(--_accent) 22%,transparent);box-shadow:inset 0 0 0 1px var(--_accent)}
.root.dv-premium-river .summary{background:color-mix(in srgb,var(--_v-pink) 14%,transparent);border-color:var(--_v-pink-soft);border-radius:6px}
.root.dv-premium-river .summary h2,.root.dv-premium-river .summary a,.root.dv-premium-river .msg.err{color:var(--_v-pink-soft)}
.root.dv-premium-river .msg.warn,.root.dv-premium-river .count.near{color:var(--_v-gold2)}
.root.dv-premium-river .zone{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border-color:color-mix(in srgb,var(--_accent) 42%,transparent);border-radius:6px}
.root.dv-premium-river .zone[data-state="serviceable"]{border-color:var(--_v-mint-soft)}
.root.dv-premium-river .card{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 38%,transparent);border-radius:6px}
.root.dv-premium-river .card .muted,.root.dv-premium-river .card .row .ic{color:color-mix(in srgb,var(--_v-cream) 70%,var(--_primary))}
.root.dv-premium-river .tag,.root.dv-premium-river .badge{background:transparent;border:1px solid var(--_accent);color:var(--_accent)}
.root.dv-premium-river [aria-invalid="true"]{border-color:var(--_v-pink-soft);box-shadow:inset 0 0 0 1px var(--_v-pink-soft)}
.root.dv-neo-brutal{background:var(--_v-paper);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:8px 8px 0 var(--_v-ink);margin-inline-end:var(--_sp-4);margin-block-end:var(--_sp-4)}
.root.dv-neo-brutal legend,.root.dv-neo-brutal label{text-transform:uppercase;font-weight:900;letter-spacing:.03em}
.root.dv-neo-brutal .choice{text-transform:none;font-weight:600}
.root.dv-neo-brutal .hint,.root.dv-neo-brutal .note,.root.dv-neo-brutal .opt,.root.dv-neo-brutal .count,.root.dv-neo-brutal .locality{color:var(--_v-ink)}
.root.dv-neo-brutal .req{color:var(--_v-pink)}
.root.dv-neo-brutal input,.root.dv-neo-brutal select,.root.dv-neo-brutal textarea{background:var(--_v-paper);border:3px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-ink);color:var(--_v-ink)}
.root.dv-neo-brutal .chip{border:3px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-ink);color:var(--_v-ink);text-transform:uppercase}
.root.dv-neo-brutal .chips .chip:nth-child(1){background:var(--_v-yellow)}
.root.dv-neo-brutal .chips .chip:nth-child(2){background:var(--_v-blue-soft)}
.root.dv-neo-brutal .chips .chip:nth-child(3){background:var(--_v-green-soft)}
.root.dv-neo-brutal .chip:has(input:checked){background:var(--_v-pink);box-shadow:4px 4px 0 var(--_v-ink);color:var(--_v-cream);transform:rotate(-2deg)}
.root.dv-neo-brutal .choice .box{background:var(--_v-paper);border:3px solid var(--_v-ink);border-radius:0}
.root.dv-neo-brutal .choice:has(input:checked) .box{background:var(--_v-pink);border-color:var(--_v-ink);color:var(--_v-cream)}
.root.dv-neo-brutal .primary{background:var(--_v-pink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink);color:var(--_v-cream);text-transform:uppercase;letter-spacing:.06em}
.root.dv-neo-brutal .ghost{background:var(--_v-lilac-soft);border:3px solid var(--_v-ink);border-radius:0;box-shadow:3px 3px 0 var(--_v-ink);color:var(--_v-ink);text-transform:uppercase}
.root.dv-neo-brutal .ghost:hover{background:var(--_v-yellow)}
.root.dv-neo-brutal .prefix,.root.dv-neo-brutal .chev,.root.dv-neo-brutal .lead{color:var(--_v-ink)}
.root.dv-neo-brutal .prefix{border-inline-end:2px solid var(--_v-ink)}
.root.dv-neo-brutal .ok{color:var(--_v-green-dark)}
.root.dv-neo-brutal .results{background:var(--_v-paper);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink)}
.root.dv-neo-brutal .results li{border-radius:0}
.root.dv-neo-brutal .results li[aria-selected="true"]{background:var(--_v-yellow);box-shadow:inset 0 0 0 2px var(--_v-ink)}
.root.dv-neo-brutal .summary{background:var(--_v-pink-soft);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink)}
.root.dv-neo-brutal .summary h2,.root.dv-neo-brutal .summary a,.root.dv-neo-brutal .msg.err{color:var(--_v-red)}
.root.dv-neo-brutal .zone{background:var(--_v-amber-soft);border:3px solid var(--_v-ink);border-radius:0}
.root.dv-neo-brutal .card{background:var(--_v-peach-soft);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink)}
.root.dv-neo-brutal .card .muted,.root.dv-neo-brutal .card .row .ic{color:var(--_v-ink)}
.root.dv-neo-brutal .tag{background:var(--_v-yellow);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink)}
.root.dv-neo-brutal .badge{background:var(--_v-pink);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-cream)}
.root.dv-neo-brutal input:focus,.root.dv-neo-brutal select:focus,.root.dv-neo-brutal textarea:focus,.root.dv-neo-brutal :focus-visible{outline:3px solid var(--_v-ink);outline-offset:3px}
.root.dv-rickshaw-art{background:var(--_v-paper);color:var(--_text);border:2px solid color-mix(in srgb,var(--_v-green) 45%,transparent);border-radius:20px;padding-block-start:calc(var(--_sp-7) + var(--_sp-5))}
.root.dv-rickshaw-art::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:14px;border-radius:18px 18px 0 0;background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_primary) 78px 104px)}
.root.dv-rickshaw-art legend{color:var(--_v-green-dark);letter-spacing:.03em}
.root.dv-rickshaw-art label{color:var(--_v-green-dark)}
.root.dv-rickshaw-art .hint,.root.dv-rickshaw-art .note,.root.dv-rickshaw-art .opt,.root.dv-rickshaw-art .count,.root.dv-rickshaw-art .locality{color:color-mix(in srgb,var(--_text) 72%,var(--_v-paper))}
.root.dv-rickshaw-art .req{color:var(--_v-red)}
.root.dv-rickshaw-art input,.root.dv-rickshaw-art select,.root.dv-rickshaw-art textarea{background:var(--_v-gold-pale);border:3px dashed color-mix(in srgb,var(--_v-green) 55%,transparent);border-radius:16px;color:var(--_text)}
.root.dv-rickshaw-art .chip{background:radial-gradient(circle at 50% 0,var(--_v-gold-pale),var(--_v-gold-soft));border:3px dashed color-mix(in srgb,var(--_v-green) 50%,transparent);color:var(--_v-green-dark)}
.root.dv-rickshaw-art .chip:has(input:checked){background:var(--_v-red);border:3px dashed var(--_v-gold);box-shadow:0 10px 20px color-mix(in srgb,var(--_v-red) 32%,transparent);color:var(--_v-cream)}
.root.dv-rickshaw-art .choice .box{border:2px dashed var(--_v-green);border-radius:50%}
.root.dv-rickshaw-art .choice:has(input:checked) .box{background:var(--_v-green);border-color:var(--_v-green-dark);color:var(--_v-cream)}
.root.dv-rickshaw-art .primary{background:linear-gradient(135deg,var(--_v-green),var(--_v-green-dark));border-color:transparent;border-radius:14px;color:var(--_v-cream);box-shadow:0 5px 0 var(--_v-green-dark)}
.root.dv-rickshaw-art .ghost{color:var(--_v-red)}
.root.dv-rickshaw-art .ghost:hover{background:var(--_v-gold-pale)}
.root.dv-rickshaw-art .prefix,.root.dv-rickshaw-art .lead{color:var(--_v-green)}
.root.dv-rickshaw-art .chev{display:grid;place-items:center;inline-size:30px;block-size:30px;border:2px dashed var(--_v-gold);border-radius:50%;background:var(--_v-green);color:var(--_v-cream)}
.root.dv-rickshaw-art .ok{color:var(--_v-green)}
.root.dv-rickshaw-art .results{background:var(--_v-paper);border:2px dashed var(--_v-green);border-radius:16px}
.root.dv-rickshaw-art .results li[aria-selected="true"]{background:var(--_v-gold-pale);box-shadow:inset 0 0 0 2px var(--_v-green)}
.root.dv-rickshaw-art .summary{background:var(--_v-mint);border:3px dashed var(--_v-red);border-radius:16px}
.root.dv-rickshaw-art .summary h2,.root.dv-rickshaw-art .summary a,.root.dv-rickshaw-art .msg.err{color:var(--_v-red)}
.root.dv-rickshaw-art .zone{background:var(--_v-gold-pale);border:3px dashed color-mix(in srgb,var(--_v-green) 50%,transparent);border-radius:16px}
.root.dv-rickshaw-art .card{background:var(--_v-mint);border:3px dashed color-mix(in srgb,var(--_v-red) 45%,transparent);border-radius:18px}
.root.dv-rickshaw-art .tag{background:var(--_v-green);color:var(--_v-cream)}
.root.dv-rickshaw-art .badge{background:var(--_v-red);color:var(--_v-cream)}
.root.dv-rickshaw-art input:focus,.root.dv-rickshaw-art select:focus,.root.dv-rickshaw-art textarea:focus,.root.dv-rickshaw-art :focus-visible{outline:3px solid var(--_v-green);outline-offset:2px}
.root.dv-swiss-grid{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-block-start:8px solid var(--_v-swiss);border-radius:0;box-shadow:none}
.root.dv-swiss-grid legend{font-size:1.25rem;letter-spacing:-.03em}
.root.dv-swiss-grid label{letter-spacing:.1em;text-transform:uppercase;font-size:.75rem}
.root.dv-swiss-grid .choice{letter-spacing:0;text-transform:none;font-size:.9375rem}
.root.dv-swiss-grid .hint,.root.dv-swiss-grid .note,.root.dv-swiss-grid .opt,.root.dv-swiss-grid .count,.root.dv-swiss-grid .locality{color:color-mix(in srgb,var(--_v-ink) 72%,var(--_v-paper))}
.root.dv-swiss-grid .req{color:var(--_v-swiss)}
.root.dv-swiss-grid input,.root.dv-swiss-grid select,.root.dv-swiss-grid textarea{background:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink)}
.root.dv-swiss-grid .chip{background:var(--_v-grey);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink);letter-spacing:.06em;text-transform:uppercase;font-size:.8125rem}
.root.dv-swiss-grid .chip:has(input:checked){background:var(--_v-swiss);box-shadow:none;color:var(--_v-cream)}
.root.dv-swiss-grid .choice .box{background:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:0}
.root.dv-swiss-grid .choice:has(input:checked) .box{background:var(--_v-ink);border-color:var(--_v-ink);color:var(--_v-cream)}
.root.dv-swiss-grid .primary{background:var(--_v-swiss);border-color:transparent;border-radius:0;color:var(--_v-cream);letter-spacing:.08em;text-transform:uppercase}
.root.dv-swiss-grid .ghost{color:var(--_v-ink);text-decoration:underline;text-underline-offset:3px}
.root.dv-swiss-grid .ghost:hover{background:var(--_v-grey)}
.root.dv-swiss-grid .prefix,.root.dv-swiss-grid .lead{color:var(--_v-ink)}
.root.dv-swiss-grid .prefix{border-inline-end:2px solid var(--_v-ink)}
.root.dv-swiss-grid .chev{display:grid;place-items:center;inline-size:30px;block-size:30px;background:var(--_v-swiss);color:var(--_v-cream)}
.root.dv-swiss-grid .ok{color:var(--_v-swiss)}
.root.dv-swiss-grid .results{background:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:0}
.root.dv-swiss-grid .results li{border-radius:0}
.root.dv-swiss-grid .results li[aria-selected="true"]{background:var(--_v-grey);box-shadow:inset 6px 0 0 var(--_v-swiss)}
.root.dv-swiss-grid .summary{background:var(--_v-grey);border:0;border-inline-start:6px solid var(--_v-swiss);border-radius:0}
.root.dv-swiss-grid .summary h2,.root.dv-swiss-grid .summary a,.root.dv-swiss-grid .msg.err{color:var(--_v-swiss)}
.root.dv-swiss-grid .zone{background:var(--_v-grey);border:0;border-inline-start:6px solid var(--_v-ink);border-radius:0}
.root.dv-swiss-grid .card{background:var(--_v-grey);border:2px solid var(--_v-ink);border-radius:0}
.root.dv-swiss-grid .card .muted,.root.dv-swiss-grid .card .row .ic{color:color-mix(in srgb,var(--_v-ink) 72%,var(--_v-grey))}
.root.dv-swiss-grid .tag{background:var(--_v-ink);border-radius:0;color:var(--_v-cream)}
.root.dv-swiss-grid .badge{background:var(--_v-swiss);border-radius:0;color:var(--_v-cream)}
.root.dv-swiss-grid input:focus,.root.dv-swiss-grid select:focus,.root.dv-swiss-grid textarea:focus,.root.dv-swiss-grid :focus-visible{outline:3px solid var(--_v-swiss);outline-offset:2px}
.root.dv-night-market{background:linear-gradient(150deg,var(--_v-night),var(--_v-indigo));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 52%,transparent);border-radius:24px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 36%,transparent),0 22px 48px color-mix(in srgb,var(--_v-magenta) 30%,transparent)}
.root.dv-night-market legend{color:var(--_v-lilac);letter-spacing:.06em;text-transform:uppercase}
.root.dv-night-market label{color:var(--_v-lilac);letter-spacing:.1em;text-transform:uppercase;font-size:.75rem}
.root.dv-night-market .choice{letter-spacing:0;text-transform:none;font-size:.9375rem;color:var(--_v-cream)}
.root.dv-night-market .hint,.root.dv-night-market .note,.root.dv-night-market .opt,.root.dv-night-market .count,.root.dv-night-market .locality{color:color-mix(in srgb,var(--_v-cream) 72%,var(--_v-violet))}
.root.dv-night-market .req{color:var(--_v-magenta)}
.root.dv-night-market input,.root.dv-night-market select,.root.dv-night-market textarea{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_v-cream) 20%,transparent);border-radius:14px;color:var(--_v-cream)}
.root.dv-night-market input::placeholder,.root.dv-night-market textarea::placeholder{color:color-mix(in srgb,var(--_v-cream) 55%,var(--_v-violet))}
.root.dv-night-market .chip{background:color-mix(in srgb,var(--_v-violet) 16%,transparent);border:1px solid color-mix(in srgb,var(--_v-violet) 55%,transparent);color:var(--_v-cream)}
.root.dv-night-market .chip:has(input:checked){background:linear-gradient(120deg,var(--_v-violet),var(--_v-magenta));box-shadow:0 12px 26px color-mix(in srgb,var(--_v-magenta) 42%,transparent);color:var(--_v-cream)}
.root.dv-night-market .choice .box{background:transparent;border-color:var(--_v-lilac);border-radius:7px}
.root.dv-night-market .choice:has(input:checked) .box{background:linear-gradient(135deg,var(--_v-violet),var(--_v-magenta));border-color:transparent;color:var(--_v-cream)}
.root.dv-night-market .primary{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));border-color:transparent;border-radius:15px;color:var(--_v-cream);box-shadow:0 14px 30px color-mix(in srgb,var(--_v-magenta) 44%,transparent)}
.root.dv-night-market .ghost{color:var(--_v-lilac)}
.root.dv-night-market .ghost:hover{background:color-mix(in srgb,var(--_v-violet) 20%,transparent)}
.root.dv-night-market .prefix,.root.dv-night-market .chev,.root.dv-night-market .lead{color:var(--_v-lilac)}
.root.dv-night-market .prefix{border-inline-end-color:color-mix(in srgb,var(--_v-cream) 24%,transparent)}
.root.dv-night-market .ok{color:var(--_v-green-soft)}
.root.dv-night-market .results{background:var(--_v-indigo);border:1px solid color-mix(in srgb,var(--_v-violet) 55%,transparent);border-radius:14px;color:var(--_v-cream)}
.root.dv-night-market .results .path{color:color-mix(in srgb,var(--_v-cream) 66%,var(--_v-violet))}
.root.dv-night-market .results li[aria-selected="true"]{background:color-mix(in srgb,var(--_v-violet) 34%,transparent);box-shadow:inset 0 0 0 1px var(--_v-magenta)}
.root.dv-night-market .summary{background:color-mix(in srgb,var(--_v-magenta) 14%,transparent);border-color:var(--_v-pink-soft);border-radius:16px}
.root.dv-night-market .summary h2,.root.dv-night-market .summary a,.root.dv-night-market .msg.err{color:var(--_v-pink-soft)}
.root.dv-night-market .msg.warn,.root.dv-night-market .count.near{color:var(--_v-gold2)}
.root.dv-night-market .zone{background:color-mix(in srgb,var(--_v-violet) 14%,transparent);border-color:color-mix(in srgb,var(--_v-violet) 52%,transparent);border-radius:16px}
.root.dv-night-market .card{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_v-violet) 46%,transparent);border-radius:18px}
.root.dv-night-market .card .name{background:linear-gradient(90deg,var(--_v-lilac),var(--_v-magenta));-webkit-background-clip:text;background-clip:text;color:transparent}
.root.dv-night-market .card .muted,.root.dv-night-market .card .row .ic{color:color-mix(in srgb,var(--_v-cream) 70%,var(--_v-violet))}
.root.dv-night-market .tag{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream)}
.root.dv-night-market .badge{background:var(--_v-lilac-soft);color:var(--_v-ink)}
.root.dv-night-market [aria-invalid="true"]{border-color:var(--_v-pink-soft);box-shadow:inset 0 0 0 1px var(--_v-pink-soft)}
.root.dv-night-market input:focus,.root.dv-night-market select:focus,.root.dv-night-market textarea:focus,.root.dv-night-market :focus-visible{outline:3px solid var(--_v-magenta);outline-offset:2px}
.root.dv-deal-machine{background:var(--_v-cream2);color:var(--_v-ink);border:1px solid var(--_v-deal-sand);border-radius:12px;padding:var(--_sp-5)}
.root.dv-deal-machine form,.root.dv-deal-machine .stack,.root.dv-deal-machine .pair{gap:var(--_sp-5)}
.root.dv-deal-machine legend{color:var(--_v-orange);font-style:italic;font-weight:900;text-transform:uppercase}
.root.dv-deal-machine label{letter-spacing:.06em;text-transform:uppercase;font-size:.8125rem}
.root.dv-deal-machine .choice{letter-spacing:0;text-transform:none;font-size:.9375rem}
.root.dv-deal-machine .hint,.root.dv-deal-machine .note,.root.dv-deal-machine .opt,.root.dv-deal-machine .count,.root.dv-deal-machine .locality{color:color-mix(in srgb,var(--_v-ink) 74%,var(--_v-orange))}
.root.dv-deal-machine .req{color:var(--_v-orange)}
.root.dv-deal-machine input,.root.dv-deal-machine select,.root.dv-deal-machine textarea{background:var(--_v-paper);border:2px solid var(--_v-orange);border-radius:9px;color:var(--_v-ink);box-shadow:0 8px 18px color-mix(in srgb,var(--_v-orange) 20%,transparent)}
.root.dv-deal-machine .chip{background:var(--_v-deal-sand);border:2px solid var(--_v-orange-soft);border-radius:10px;color:var(--_v-ink)}
.root.dv-deal-machine .chip:has(input:checked){background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));box-shadow:none;color:var(--_v-cream)}
.root.dv-deal-machine .choice .box{border-color:var(--_v-orange);border-radius:5px}
.root.dv-deal-machine .choice:has(input:checked) .box{background:var(--_v-orange);border-color:var(--_v-orange);color:var(--_v-cream)}
.root.dv-deal-machine .primary{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));border-color:transparent;border-radius:9px;color:var(--_v-cream);font-style:italic;font-weight:900;letter-spacing:.05em;text-transform:uppercase;box-shadow:0 10px 22px color-mix(in srgb,var(--_v-orange) 38%,transparent)}
.root.dv-deal-machine .ghost{color:var(--_v-orange)}
.root.dv-deal-machine .ghost:hover{background:var(--_v-sand)}
.root.dv-deal-machine .prefix,.root.dv-deal-machine .chev,.root.dv-deal-machine .lead{color:var(--_v-orange)}
.root.dv-deal-machine .prefix{border-inline-end-color:var(--_v-deal-sand)}
.root.dv-deal-machine .ok{color:var(--_v-green-dark)}
.root.dv-deal-machine .results{background:var(--_v-paper);border-color:var(--_v-orange);border-radius:10px}
.root.dv-deal-machine .results li[aria-selected="true"]{background:var(--_v-sand);box-shadow:inset 0 0 0 2px var(--_v-orange)}
.root.dv-deal-machine .summary{background:var(--_v-yellow);border-color:var(--_v-orange);border-radius:10px}
.root.dv-deal-machine .summary h2,.root.dv-deal-machine .summary a,.root.dv-deal-machine .msg.err{color:var(--_v-red)}
.root.dv-deal-machine .zone{background:linear-gradient(160deg,var(--_v-cream2),var(--_v-sand));border-color:var(--_v-deal-sand);border-radius:12px}
.root.dv-deal-machine .card{background:linear-gradient(160deg,var(--_v-cream2),var(--_v-sand));border-color:var(--_v-deal-sand);border-radius:14px}
.root.dv-deal-machine .tag{background:var(--_v-yellow);color:var(--_v-ink)}
.root.dv-deal-machine .badge{background:var(--_v-orange);color:var(--_v-cream)}
.root.dv-deal-machine input:focus,.root.dv-deal-machine select:focus,.root.dv-deal-machine textarea:focus,.root.dv-deal-machine :focus-visible{outline:3px solid var(--_v-orange);outline-offset:2px}
.root.dv-soft-clay{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border:1px solid var(--_v-clay-pale);border-radius:32px;padding:var(--_sp-7);box-shadow:0 20px 40px color-mix(in srgb,var(--_v-clay) 22%,transparent)}
.root.dv-soft-clay legend{color:var(--_v-clay);letter-spacing:.02em}
.root.dv-soft-clay label{color:var(--_v-clay-ink)}
.root.dv-soft-clay .hint,.root.dv-soft-clay .note,.root.dv-soft-clay .opt,.root.dv-soft-clay .count,.root.dv-soft-clay .locality{color:color-mix(in srgb,var(--_v-clay-ink) 72%,var(--_v-clay-bg))}
.root.dv-soft-clay .req{color:var(--_v-clay)}
.root.dv-soft-clay input,.root.dv-soft-clay select,.root.dv-soft-clay textarea{background:var(--_v-paper);border:1px solid var(--_v-clay-pale);border-radius:20px;color:var(--_v-clay-ink);box-shadow:inset 0 6px 14px color-mix(in srgb,var(--_v-clay) 14%,transparent)}
.root.dv-soft-clay .chip{background:linear-gradient(150deg,var(--_v-clay-pale),var(--_v-clay-cream));border:1px solid var(--_v-clay-pale);border-radius:999px;color:var(--_v-clay-ink);box-shadow:inset 0 6px 12px color-mix(in srgb,var(--_v-cream) 62%,transparent)}
.root.dv-soft-clay .chip:has(input:checked){background:var(--_v-clay-ink);box-shadow:0 12px 24px color-mix(in srgb,var(--_v-clay-ink) 30%,transparent);color:var(--_v-clay-bg)}
.root.dv-soft-clay .choice .box{background:var(--_v-paper);border-color:var(--_v-clay-soft);border-radius:9px}
.root.dv-soft-clay .choice:has(input:checked) .box{background:var(--_v-clay);border-color:var(--_v-clay);color:var(--_v-cream)}
.root.dv-soft-clay .primary{background:var(--_v-clay-ink);border-color:transparent;border-radius:999px;color:var(--_v-clay-bg);box-shadow:0 14px 28px color-mix(in srgb,var(--_v-clay-ink) 34%,transparent)}
.root.dv-soft-clay .ghost{color:var(--_v-clay)}
.root.dv-soft-clay .ghost:hover{background:var(--_v-clay-pale)}
.root.dv-soft-clay .prefix,.root.dv-soft-clay .lead{color:var(--_v-clay)}
.root.dv-soft-clay .prefix{border-inline-end-color:var(--_v-clay-pale)}
.root.dv-soft-clay .chev{display:grid;place-items:center;inline-size:32px;block-size:32px;border-radius:50%;background:var(--_v-cream);color:var(--_v-clay);box-shadow:0 8px 18px color-mix(in srgb,var(--_v-clay) 24%,transparent)}
.root.dv-soft-clay .ok{color:var(--_v-green-dark)}
.root.dv-soft-clay .results{background:var(--_v-paper);border:1px solid var(--_v-clay-pale);border-radius:20px;box-shadow:0 16px 32px color-mix(in srgb,var(--_v-clay) 20%,transparent)}
.root.dv-soft-clay .results li{border-radius:14px}
.root.dv-soft-clay .results li[aria-selected="true"]{background:var(--_v-clay-pale);box-shadow:inset 0 0 0 2px var(--_v-clay-soft)}
.root.dv-soft-clay .summary{background:var(--_v-clay-pale);border-color:var(--_v-clay-soft);border-radius:24px}
.root.dv-soft-clay .summary h2,.root.dv-soft-clay .summary a,.root.dv-soft-clay .msg.err{color:var(--_v-red)}
.root.dv-soft-clay .zone{background:var(--_v-clay-cream);border-color:var(--_v-clay-pale);border-radius:24px}
.root.dv-soft-clay .card{background:linear-gradient(150deg,var(--_v-clay-pale),color-mix(in srgb,var(--_v-clay-soft) 55%,var(--_v-cream)));border:0;border-radius:26px;box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-cream) 62%,transparent)}
.root.dv-soft-clay .card .muted,.root.dv-soft-clay .card .row .ic{color:color-mix(in srgb,var(--_v-clay-ink) 72%,var(--_v-clay-bg))}
.root.dv-soft-clay .tag{background:var(--_v-peach-soft);color:var(--_v-clay-ink)}
.root.dv-soft-clay .badge{background:var(--_v-clay);color:var(--_v-cream)}
.root.dv-soft-clay input:focus,.root.dv-soft-clay select:focus,.root.dv-soft-clay textarea:focus,.root.dv-soft-clay :focus-visible{outline:3px solid var(--_v-clay);outline-offset:2px}
@media (prefers-reduced-motion:reduce){.root.dv *{transition:none}.root.dv .primary:active,.root.dv .chip:active{transform:none}}
:host([motion="reduce"]) .root.dv *{transition:none}
:host([motion="reduce"]) .root.dv .primary:active,:host([motion="reduce"]) .root.dv .chip:active{transform:none}
@media (forced-colors:active){
 .root.dv,.root.dv .summary,.root.dv .zone,.root.dv .card,.root.dv .results{background:Canvas;color:CanvasText;border-color:CanvasText;box-shadow:none}
 .root.dv::before{display:none}
 .root.dv label,.root.dv legend,.root.dv .hint,.root.dv .note,.root.dv .msg,.root.dv .locality,.root.dv .card .name{background:none;color:CanvasText}
 .root.dv input,.root.dv select,.root.dv textarea,.root.dv .chip{background:Field;color:FieldText;border-color:ButtonBorder;box-shadow:none}
 .root.dv .chip:has(input:checked),.root.dv .choice:has(input:checked) .box{background:Highlight;color:HighlightText}
 .root.dv .primary,.root.dv .ghost{background:ButtonFace;color:ButtonText;border:1px solid ButtonText;box-shadow:none}
 .root.dv .tag,.root.dv .badge{background:Canvas;color:CanvasText;border:1px solid CanvasText}
 .root.dv input:focus,.root.dv select:focus,.root.dv textarea:focus,.root.dv :focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}
}
`;
const DESIGN_VARIANTS = ["loud-bazaar", "premium-river", "neo-brutal", "rickshaw-art", "swiss-grid", "night-market", "deal-machine", "soft-clay"];
const MODEL = ["labelKind", "labelText", "recipientName", "phone", "alternatePhone", "alternateRelation", "divisionId", "districtId", "upazilaId", "unionId", "areaId", "localityKind", "villagePara", "houseRoad", "landmark", "postalCode", "instructions"];
const emptyModel = () => Object.fromEntries(MODEL.map((k) => [k, k === "localityKind" ? "unknown" : ""]));
class BzAddressForm extends HTMLElement {
  static formAssociated = true;
  static get observedAttributes() { return ["mode", "locale", "numerals", "motion", "theme", "variant", "allow-save-choice", "save-scope", "allow-default-choice", "default-label-kind", "require-upazila", "block-on-pending", "hide-actions", "disabled", "disabled-reason", "form-value-detail", "masking", "submit-pending", "submit-label"]; }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    try { this._internals = this.attachInternals(); } catch { this._internals = null; }
    this._v = emptyModel(); this._base = emptyModel(); this._entityId = null;
    this._dirtied = new Set(); this._reveal = new Set(); this._submitAttempted = false;
    this._lists = { upazila: null, union: null, area: null };
    this._listState = {}; this._seq = { upazila: 0, union: 0, area: 0, search: 0 };
    this._zone = null; this._strings = null; this._provider = null; this._postalPrefixes = null;
    this._pendingValue = null; this._dirty = false; this._altOpen = false; this._revealedPhone = false;
    this._saveChoice = false; this._makeDefault = false; this._isDefault = false; this._baseSave = false; this._baseDefault = false;
    this._snapshot = null; this._reselect = ""; this._built = false; this._formDisabled = false;
    this._titleHeld = false; this._findItems = []; this._findActive = -1; this._lock = false;
    for (const p of ["value", "zone", "strings", "localityProvider", "upazilas", "unions", "areas", "postalPrefixes", "variant"])
      if (Object.prototype.hasOwnProperty.call(this, p)) { const v = this[p]; delete this[p]; this[p] = v; }
  }
  connectedCallback() {
    this._build(); this._renderAll();
    if (typeof IntersectionObserver === "function" && !this._io) {
      this._io = new IntersectionObserver((entries) => {
        const off = entries.some((e) => !e.isIntersecting) || document.hidden;
        this.shadowRoot.querySelector("[data-spin]")?.classList.toggle("paused", off);
      });
      this._io.observe(this);
    }
  }
  disconnectedCallback() { this._io?.disconnect(); this._io = null; clearTimeout(this._remaskTimer); }
  attributeChangedCallback(name) { if (this._built && name !== "theme" && name !== "motion") this._renderAll(); }
  get mode() { const m = this.getAttribute("mode"); return m === null ? "create" : ["create", "edit", "readonly"].includes(m) ? m : "invalid"; }
  set mode(v) { v == null ? this.removeAttribute("mode") : this.setAttribute("mode", v); }
  get locale() { return this.getAttribute("locale"); }
  set locale(v) { v == null ? this.removeAttribute("locale") : this.setAttribute("locale", v); }
  get numerals() { return this.getAttribute("numerals"); }
  set numerals(v) { v == null ? this.removeAttribute("numerals") : this.setAttribute("numerals", v); }
  get motion() { return this.getAttribute("motion") === "reduce" ? "reduce" : "system"; }
  set motion(v) { v == null || v === "system" ? this.removeAttribute("motion") : this.setAttribute("motion", v); }
  get theme() { const t = this.getAttribute("theme"); return ["light", "dark"].includes(t) ? t : "system"; }
  set theme(v) { v == null || v === "system" ? this.removeAttribute("theme") : this.setAttribute("theme", v); }
  get variant() { const v = this.getAttribute("variant"); return DESIGN_VARIANTS.includes(v) ? v : "default"; }
  set variant(v) { v == null ? this.removeAttribute("variant") : this.setAttribute("variant", v); }
  get disabled() { return this.hasAttribute("disabled"); }
  set disabled(v) { this.toggleAttribute("disabled", !!v); }
  _boolAttr(name) { return this.hasAttribute(name); }
  _setBoolAttr(name, v) { this.toggleAttribute(name, !!v); }
  _strAttr(name) { return this.getAttribute(name); }
  _setStrAttr(name, v) { v == null ? this.removeAttribute(name) : this.setAttribute(name, v); }
  get allowSaveChoice() { return this._boolAttr("allow-save-choice"); }
  set allowSaveChoice(v) { this._setBoolAttr("allow-save-choice", v); }
  get saveScope() { return this._strAttr("save-scope"); }
  set saveScope(v) { this._setStrAttr("save-scope", v); }
  get allowDefaultChoice() { return this._boolAttr("allow-default-choice"); }
  set allowDefaultChoice(v) { this._setBoolAttr("allow-default-choice", v); }
  get defaultLabelKind() { return this._strAttr("default-label-kind"); }
  set defaultLabelKind(v) { this._setStrAttr("default-label-kind", v); }
  get requireUpazila() { return this._boolAttr("require-upazila"); }
  set requireUpazila(v) { this._setBoolAttr("require-upazila", v); }
  get blockOnPending() { return this._boolAttr("block-on-pending"); }
  set blockOnPending(v) { this._setBoolAttr("block-on-pending", v); }
  get hideActions() { return this._boolAttr("hide-actions"); }
  set hideActions(v) { this._setBoolAttr("hide-actions", v); }
  get disabledReason() { return this._strAttr("disabled-reason"); }
  set disabledReason(v) { this._setStrAttr("disabled-reason", v); }
  get formValueDetail() { return this._boolAttr("form-value-detail"); }
  set formValueDetail(v) { this._setBoolAttr("form-value-detail", v); }
  get masking() { return this._strAttr("masking"); }
  set masking(v) { this._setStrAttr("masking", v); }
  get submitPending() { return this._boolAttr("submit-pending"); }
  set submitPending(v) { this._setBoolAttr("submit-pending", v); }
  get submitLabel() { return this._strAttr("submit-label"); }
  set submitLabel(v) { this._setStrAttr("submit-label", v); }
  get dirty() { return this._dirty; }
  get validity() { const r = this._validate(); return { valid: r.errors.length === 0, errors: r.errors, warnings: r.warnings }; }
  get zone() { return this._zone; }
  set zone(v) {
    const prev = this._zone;
    this._zone = v && ["pending", "serviceable", "pickup-only", "not-serviceable"].includes(v.state) ? v : null;
    if (this._built) {
      this._renderZone();
      if (prev && this._zone && (prev.state !== this._zone.state || prev.label !== this._zone.label))
        this._announce(this.t("zoneUpdated", { label: this._zone.label || this._zone.state }));
    }
  }
  get strings() { return this._strings; }
  set strings(v) { this._strings = v && typeof v === "object" ? { ...v } : null; if (this._built) this._renderAll(); }
  get localityProvider() { return this._provider; }
  set localityProvider(v) { this._provider = typeof v === "function" ? v : null; if (this._built) this._renderAll(); }
  get upazilas() { return this._lists.upazila; }
  set upazilas(v) { this._setList("upazila", v); }
  get unions() { return this._lists.union; }
  set unions(v) { this._setList("union", v); }
  get areas() { return this._lists.area; }
  set areas(v) { this._setList("area", v); }
  get postalPrefixes() { return this._postalPrefixes; }
  set postalPrefixes(v) { this._postalPrefixes = Array.isArray(v) ? v.map(String) : null; if (this._built) this._renderMessages(); }
  set value(v) { this._applyHostValue(v, false); }
  _lang() { return bzLocale(this); }
  t(key, params = {}) {
    const full = "address." + key;
    let tpl = null;
    if (key === "submit" && this.getAttribute("submit-label")) tpl = this.getAttribute("submit-label");
    else if (this._strings && typeof this._strings[full] === "string") {
      const want = (SEN[SKEYS.indexOf(key)] || "").match(/\{[a-zA-Z]+\}/g) || [];
      const got = this._strings[full].match(/\{[a-zA-Z]+\}/g) || [];
      if (want.slice().sort().join() === got.slice().sort().join()) tpl = this._strings[full];
    }
    if (tpl === null) tpl = this._lang() === "bn" && BN_REVIEWED ? SBN[SKEYS.indexOf(key)] : SEN[SKEYS.indexOf(key)];
    return String(tpl ?? key).replace(/\{([a-zA-Z]+)\}/g, (m, n) => n in params ? String(params[n]) : m);
  }
  _digits(n) { return bzDig(n, bzSys(this, "P", this._lang())); }
  _q(sel) { return this.shadowRoot.querySelector(sel); }
  _field(id) { return this.shadowRoot.querySelector(`[data-f="${id}"]`); }
  _wrap(id) { return this.shadowRoot.querySelector(`[data-w="${id}"]`); }
  _announce(text) { const r = this._q(".live"); if (r) { r.textContent = ""; requestAnimationFrame(() => { r.textContent = text; }); } }
  _emit(name, detail, cancelable = false) {
    return this.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true, cancelable, detail }));
  }
  _build() {
    if (this._built) return;
    this._built = true;
    const F = (id, label, control, opts = {}) => `
      <div data-w="${id}"${opts.hidden ? " hidden" : ""}>
        <label for="f-${id}"><span data-t="${label}"></span>${opts.req ? ' <span class="req" aria-hidden="true">*</span>' : opts.opt ? ' <span class="opt" data-t="optional"></span>' : ""}</label>
        ${opts.hint ? `<p class="hint" id="hint-${id}" data-t="${opts.hint}"></p>` : ""}
        ${control}
        <div class="msgrow"><p class="msg" id="msg-${id}" hidden></p>${opts.counter ? `<span class="count" id="count-${id}" aria-hidden="true"></span>` : ""}</div>
      </div>`;
    const text = (id, attrs = "", hint = false) => `<div class="wrap"><input id="f-${id}" data-f="${id}" ${attrs}${hint ? ` aria-describedby="hint-${id}"` : ""}></div>`;
    const phone = (id) => `<div class="wrap phone" dir="ltr"><span class="prefix" aria-hidden="true">+880</span><input id="f-${id}" data-f="${id}" type="tel" inputmode="tel" autocomplete="${id === "phone" ? "tel-national" : "off"}" aria-describedby="hint-${id}"><span class="ok" data-ok="${id}">${icon("check-disc", 18)}</span></div>`;
    const select = (id, ac) => `<div class="wrap"><select id="f-${id}" data-f="${id}" autocomplete="${ac}" required></select><span class="chev">${icon("chevron-down", 18)}</span></div>`;
    const chip = (kind, ic) => `<label class="chip"><input class="vh" type="radio" name="labelKind" value="${kind}" data-chip="${kind}">${icon(ic)}<span data-t="${kind}"></span><span class="ck">${icon("check", 14)}</span></label>`;
    const choice = (id, label, hint) => `<label class="choice" data-w="${id}" hidden><input class="vh" type="checkbox" data-f="${id}"><span class="box">${icon("check", 14)}</span><span><span data-t="${label}"></span>${hint ? `<small data-t="${hint}"></small>` : ""}</span></label>`;
    this.shadowRoot.innerHTML = `<style>${CSS}</style>
    <div class="root">
      <p class="note" data-fallback hidden data-t="fallbackNote"></p>
      <div data-readonly hidden></div>
      <form novalidate data-form><fieldset data-fieldset><div class="stack">
        <div class="summary" data-summary tabindex="-1" hidden></div>
        <p class="note" data-disabled-reason hidden></p>
        <p class="note" data-reselect hidden></p>
        <p class="note" data-t="requiredNote"></p>
        <fieldset data-w="labelKind"><legend><span data-t="type"></span> <span class="req" aria-hidden="true">*</span></legend>
          <div class="chips">${chip("home", "home")}${chip("office", "briefcase")}${chip("other", "pin")}</div>
          <div class="msgrow"><p class="msg" id="msg-labelKind" hidden></p></div>
        </fieldset>
        ${F("labelText", "labelText", text("labelText", 'type="text" autocomplete="off"'), { hidden: true })}
        <div class="pair">
          ${F("recipientName", "recipient", text("recipientName", 'type="text" autocomplete="name" autocapitalize="words" required', true), { req: true, hint: "recipientHint" })}
          ${F("phone", "phone", phone("phone"), { req: true, hint: "phoneHint" })}
        </div>
        <div>
          <button type="button" class="ghost" data-alt-toggle aria-expanded="false">${icon("plus")}<span data-t="addAlternate">${esc(this.t("addAlternate"))}</span></button>
          <div class="stack" data-alt hidden style="margin-block-start:var(--_sp-5)">
            ${F("alternatePhone", "alternate", phone("alternatePhone"), { opt: true, hint: "alternateHint" })}
            ${F("alternateRelation", "relation", `<div class="wrap"><select id="f-alternateRelation" data-f="alternateRelation" autocomplete="off"><option value=""></option>${["relSelf:self", "relFamily:family", "relNeighbour:neighbour", "relGuard:guard", "relOther:other"].map((s) => { const [k, v] = s.split(":"); return `<option value="${v}" data-t="${k}"></option>`; }).join("")}</select><span class="chev">${icon("chevron-down", 18)}</span></div>`, { opt: true })}
            <div><button type="button" class="ghost" data-alt-remove>${icon("close")}<span data-t="removeAlternate">${esc(this.t("removeAlternate"))}</span></button></div>
          </div>
        </div>
        <div data-w="finder">
          <label for="f-finder"><span data-t="find"></span></label>
          <p class="hint" id="hint-finder" data-t="findHint"></p>
          <div class="wrap find"><span class="lead">${icon("search")}</span>
            <input id="f-finder" type="search" autocomplete="off" enterkeyhint="search" role="combobox" aria-expanded="false" aria-controls="find-list" aria-autocomplete="list" aria-describedby="hint-finder">
            <button type="button" class="iconbtn clear" data-find-clear aria-label="Clear area search" hidden>${icon("close", 16)}</button>
            <ul class="results" id="find-list" role="listbox" hidden></ul>
          </div>
        </div>
        <div class="pair">
          ${F("divisionId", "division", select("divisionId", "address-level1"), { req: true })}
          ${F("districtId", "district", select("districtId", "address-level2"), { req: true })}
        </div>
        ${F("upazilaId", "upazila", select("upazilaId", "off"), { req: true, hidden: true })}
        ${F("unionId", "union", select("unionId", "off"), { req: true, hidden: true })}
        ${F("areaId", "area", select("areaId", "off"), { opt: true, hidden: true })}
        <p class="locality" data-locality hidden>${icon("pin", 14)}<span></span></p>
        <div class="stack" data-details>
          ${F("villagePara", "village", text("villagePara", 'type="text" autocomplete="off" autocapitalize="sentences"'), { hidden: true })}
          ${F("houseRoad", "house", text("houseRoad", 'type="text" autocomplete="street-address" autocapitalize="sentences"'), {})}
          ${F("landmark", "landmark", text("landmark", 'type="text" autocomplete="off" autocapitalize="sentences"', true), { opt: true, hint: "landmarkHint" })}
        </div>
        <slot name="map-pin"></slot>
        <div style="max-inline-size:160px">${F("postalCode", "postal", text("postalCode", 'type="text" inputmode="numeric" autocomplete="postal-code" dir="ltr"', true), { opt: true, hint: "postalHint" })}</div>
        ${F("instructions", "instructions", `<div class="wrap"><textarea id="f-instructions" data-f="instructions" autocomplete="off"></textarea></div>`, { opt: true, counter: true })}
        <div class="zone" data-zone tabindex="-1" hidden></div>
        ${choice("saveChoice", "saveGeneric", null)}
        <p class="note" data-shared hidden data-t="sharedDevice"></p>
        ${choice("makeDefault", "makeDefault", "makeDefaultHint")}
        <p class="note" data-is-default hidden data-t="isDefault"></p>
        <div class="actions" data-actions>
          <button type="submit" class="primary" data-submit><span class="spin" data-spin hidden></span><span data-submit-label></span></button>
          <slot name="actions-extra"></slot>
        </div>
      </div></fieldset></form>
      <div class="vh live" aria-live="polite"></div>
    </div>`;
    this._wire();
  }
  _wire() {
    const root = this.shadowRoot;
    root.querySelector("[data-form]").addEventListener("submit", (e) => { e.preventDefault(); this.requestSubmit(); });
    for (const id of ["labelText", "recipientName", "phone", "alternatePhone", "villagePara", "houseRoad", "landmark", "postalCode", "instructions"]) {
      const el = this._field(id);
      el.addEventListener("input", () => this._onText(id, el));
      el.addEventListener("blur", () => this._onBlur(id));
    }
    for (const id of ["divisionId", "districtId", "upazilaId", "unionId", "areaId", "alternateRelation"]) {
      const el = this._field(id);
      el.addEventListener("change", () => this._onSelect(id, el.value));
      el.addEventListener("blur", () => this._onBlur(id));
    }
    root.querySelectorAll("[data-chip]").forEach((r) => r.addEventListener("change", () => {
      this._v.labelKind = r.value; this._dirtied.add("labelKind"); this._reveal.add("labelKind");
      this._renderBranch(); this._afterChange();
      if (r.value === "other") this._field("labelText").focus();
    }));
    for (const id of ["saveChoice", "makeDefault"])
      this._field(id).addEventListener("change", (e) => { this["_" + id] = e.target.checked; this._checkDirty(); });
    const altToggle = root.querySelector("[data-alt-toggle]");
    altToggle.addEventListener("click", () => { this._altOpen = true; this._renderChrome(); this._field("alternatePhone").focus(); });
    root.querySelector("[data-alt-remove]").addEventListener("click", () => {
      this._v.alternatePhone = ""; this._v.alternateRelation = ""; this._altOpen = false;
      this._dirtied.add("alternatePhone"); this._syncControls(); this._renderChrome(); this._afterChange(); altToggle.focus();
    });
    const finder = this._q("#f-finder");
    let timer = 0;
    finder.addEventListener("input", () => {
      root.querySelector("[data-find-clear]").hidden = !finder.value;
      clearTimeout(timer); timer = setTimeout(() => this._find(finder.value), 200);
    });
    finder.addEventListener("keydown", (e) => this._findKey(e));
    finder.addEventListener("blur", () => setTimeout(() => { if (!root.activeElement || root.activeElement.id !== "f-finder") this._closeFind(); }, 120));
    root.querySelector("[data-find-clear]").addEventListener("click", () => {
      finder.value = ""; root.querySelector("[data-find-clear]").hidden = true; this._closeFind(); finder.focus();
    });
    root.querySelector("#find-list").addEventListener("mousedown", (e) => {
      const li = e.target.closest("[data-find-i]"); if (li) { e.preventDefault(); this._pickFind(Number(li.dataset.findI)); }
    });
    root.addEventListener("click", (e) => {
      if (e.target.closest("[data-retry]") && this._v.districtId) this._loadList("upazila", this._v.districtId);
    });
    root.querySelector("[data-summary]").addEventListener("click", (e) => {
      const a = e.target.closest("[data-focus-field]"); if (!a) return;
      e.preventDefault(); this._focusField(a.dataset.focusField);
    });
  }
  _onText(id, el) {
    let v = el.value;
    if (id === "phone" || id === "alternatePhone") {
      const before = bzFold(v.slice(0, el.selectionStart ?? v.length)).replace(/\D/g, "").length;
      let d = bzFold(v).replace(/[^\d+]/g, "");
      if (d.startsWith("+880")) d = "0" + d.slice(4); else if (d.startsWith("880") && d.length > 11) d = "0" + d.slice(3);
      d = d.replace(/\D/g, "").slice(0, 11);
      v = groupPhone(d);
      if (el.value !== v) {
        el.value = v;
        let pos = 0, seen = 0;
        while (pos < v.length && seen < before) { if (/\d/.test(v[pos])) seen++; pos++; }
        try { el.setSelectionRange(pos, pos); } catch { /* noop */ }
      }
    }
    if (id === "postalCode") { v = bzFold(v).replace(/\D/g, "").slice(0, 6); if (el.value !== v) el.value = v; }
    this._v[id] = v; this._dirtied.add(id);
    if (id === "instructions") this._renderCounter();
    this._afterChange(id);
  }
  _onBlur(id) {
    if (this._dirtied.has(id) || String(this._v[id] ?? "").trim()) this._reveal.add(id);
    this._renderMessages(); this._syncValidity();
  }
  _localityTuple() {
    const v = this._v;
    return { divisionId: v.divisionId || null, districtId: v.districtId || null, upazilaId: v.upazilaId || null, unionId: v.unionId || null, areaId: v.areaId || null, localityKind: this._kind() };
  }
  _emitLocality(previous) {
    const now = this._localityTuple();
    if (JSON.stringify(now) === JSON.stringify(previous)) return;
    this.dispatchEvent(new CustomEvent("bz-address-change", {
      bubbles: true, composed: true,
      detail: { divisionId: now.divisionId, districtId: now.districtId,
        upazilaId: now.upazilaId, unionId: now.unionId, areaId: now.areaId,
        localityKind: now.localityKind, previous },
    }));
  }
  _onSelect(id, value) {
    const previous = this._localityTuple();
    const v = this._v;
    this._dirtied.add(id); this._reveal.add(id);
    if (id === "divisionId") {
      const cleared = v.districtId ? "district" : null;
      Object.assign(v, { divisionId: value, districtId: "", upazilaId: "", unionId: "", areaId: "" });
      if (this._provider) this._lists = { upazila: null, union: null, area: null };
      if (cleared) this._announce(this.t("cleared", { level: this.t("district") }));
    } else if (id === "districtId") {
      const dist = ALL_DIST.find((d) => d.id === value);
      const cleared = v.upazilaId ? "upazila" : null;
      Object.assign(v, { districtId: value, divisionId: dist ? DIV_ID[dist.div] : v.divisionId, upazilaId: "", unionId: "", areaId: "" });
      if (this._provider) this._lists = { upazila: null, union: null, area: null };
      if (cleared) this._announce(this.t("cleared", { level: this.t("upazila") }));
      if (value) this._loadList("upazila", value);
    } else if (id === "upazilaId") {
      Object.assign(v, { upazilaId: value, unionId: "", areaId: "" });
      const entry = (this._lists.upazila || []).find((e) => e.id === value);
      if (entry?.localityKind) v.localityKind = entry.localityKind;
      this._loadChild();
    } else if (id === "unionId" || id === "areaId") {
      v[id] = value;
      const entry = (this._lists[id === "unionId" ? "union" : "area"] || []).find((e) => e.id === value);
      if (entry?.localityKind) v.localityKind = entry.localityKind;
    } else v[id] = value;
    this._syncControls(); this._renderBranch(); this._afterChange(id);
    if (["divisionId", "districtId", "upazilaId", "unionId", "areaId"].includes(id)) this._emitLocality(previous);
  }
  _loadChild() {
    const kind = this._kind();
    if (kind === "rural-union" && this._v.upazilaId) this._loadList("union", this._v.upazilaId);
    if (kind === "city-area" && (this._v.upazilaId || this._v.districtId)) this._loadList("area", this._v.upazilaId || this._v.districtId);
  }
  _setList(level, v) {
    this._lists[level] = Array.isArray(v) ? v.filter((e) => e && e.id) : null;
    this._listState[level] = Array.isArray(v) ? "loaded" : undefined;
    if (this._built) { this._syncControls(); this._renderBranch(); this._renderMessages(); }
  }
  async _loadList(level, parentId) {
    if (!this._provider) return;
    const seq = ++this._seq[level];
    this._listState[level] = "loading"; this._syncControls(); this._renderBranch();
    try {
      const entries = await this._provider({ level, parentId, query: null });
      if (seq !== this._seq[level]) return;
      this._lists[level] = Array.isArray(entries) ? entries.filter((e) => e && e.id) : [];
      this._listState[level] = "loaded";
    } catch {
      if (seq !== this._seq[level]) return;
      this._listState[level] = "failed";
    }
    this._syncControls(); this._renderBranch(); this._renderMessages();
  }
  _kind() {
    const up = (this._lists.upazila || []).find((e) => e.id === this._v.upazilaId);
    const ar = (this._lists.area || []).find((e) => e.id === this._v.areaId);
    const k = up?.localityKind || ar?.localityKind || this._v.localityKind;
    return ["city-area", "pourashava", "rural-union"].includes(k) ? k : "unknown";
  }
  _find(query) {
    const q = bzFold(query).trim().toLowerCase();
    const list = this._q("#find-list"), finder = this._q("#f-finder");
    if (glen(q) < 2) { this._closeFind(); return; }
    const rank = (name) => { const n = name.toLowerCase(); return n.startsWith(q) ? 0 : n.includes(q) ? 1 : 9; };
    const items = [];
    for (const d of ALL_DIST) {
      const r = Math.min(rank(d.en), rank(d.bn), rank(d.slug), ALIAS[q] === d.slug ? 0 : 9,
        Object.keys(ALIAS).some((a) => a.startsWith(q) && ALIAS[a] === d.slug) ? 1 : 9);
      if (r < 9) items.push({ r, kind: "district", dist: d, name: this._lang() === "bn" ? d.bn : d.en, path: `${d.en}, ${DIVS[d.div][0]}` });
    }
    items.sort((a, b) => a.r - b.r);
    const render = () => {
      this._findItems = items.slice(0, 8); this._findActive = this._findItems.length ? 0 : -1;
      list.innerHTML = this._findItems.map((it, i) => `<li role="option" id="find-opt-${i}" data-find-i="${i}" aria-selected="${i === this._findActive}"><span>${esc(it.name)}</span><span class="path">${esc(it.path)}</span></li>`).join("");
      list.hidden = !this._findItems.length;
      finder.setAttribute("aria-expanded", String(!list.hidden));
      if (this._findActive >= 0) finder.setAttribute("aria-activedescendant", "find-opt-0");
      else finder.removeAttribute("aria-activedescendant");
      if (this._findItems.length) this._announce(this.t("results", { count: this._digits(this._findItems.length) }));
    };
    render();
    if (this._provider) {
      const seq = ++this._seq.search;
      Promise.resolve(this._provider({ level: "upazila", parentId: null, query: query.trim() })).then((entries) => {
        if (seq !== this._seq.search || !Array.isArray(entries)) return;
        for (const e of entries) {
          const dist = ALL_DIST.find((d) => d.id === e.districtId);
          if (!dist) continue;
          items.push({ r: 2, kind: "upazila", dist, entry: e, name: this._lang() === "bn" && e.nameBn ? e.nameBn : e.nameEn || e.id, path: `${e.nameEn || e.id} — ${dist.en}, ${DIVS[dist.div][0]}` });
        }
        items.sort((a, b) => a.r - b.r); render();
      }).catch(() => { /* finder provider failure leaves district results */ });
    }
  }
  _closeFind() {
    const list = this._q("#find-list"); if (!list) return;
    list.hidden = true; this._findItems = []; this._findActive = -1;
    const finder = this._q("#f-finder");
    finder.setAttribute("aria-expanded", "false"); finder.removeAttribute("aria-activedescendant");
  }
  _findKey(e) {
    const finder = e.target;
    if (e.key === "Escape") {
      if (bzStack().entries.length) return;
      e.preventDefault(); e.stopPropagation(); this._closeFind(); return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (this._findActive >= 0) this._pickFind(this._findActive);
      return;
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    if (!this._findItems.length) { this._find(finder.value); return; }
    const n = this._findItems.length;
    this._findActive = (this._findActive + (e.key === "ArrowDown" ? 1 : -1) + n) % n;
    this._q("#find-list").querySelectorAll("li").forEach((li, i) => li.setAttribute("aria-selected", String(i === this._findActive)));
    finder.setAttribute("aria-activedescendant", "find-opt-" + this._findActive);
  }
  _pickFind(i) {
    const it = this._findItems[i]; if (!it) return;
    const previous = this._localityTuple();
    const v = this._v;
    Object.assign(v, { divisionId: DIV_ID[it.dist.div], districtId: it.dist.id, upazilaId: "", unionId: "", areaId: "" });
    if (this._provider) this._lists = { upazila: null, union: null, area: null };
    for (const k of ["divisionId", "districtId"]) this._dirtied.add(k);
    if (it.kind === "upazila") {
      if (!this._lists.upazila?.some((e) => e.id === it.entry.id))
        this._lists.upazila = [...(this._lists.upazila || []), it.entry];
      v.upazilaId = it.entry.id; this._dirtied.add("upazilaId");
      if (it.entry.localityKind) v.localityKind = it.entry.localityKind;
    }
    const finder = this._q("#f-finder");
    finder.value = ""; this.shadowRoot.querySelector("[data-find-clear]").hidden = true;
    this._closeFind(); this._syncControls(); this._renderBranch(); this._afterChange("districtId");
    this._emitLocality(previous);
    this._announce(this.t("selected", { path: it.path }));
    if (it.kind === "district" && this._provider) this._loadList("upazila", it.dist.id);
    this._loadChild();
    const target = it.kind === "upazila" || !this._provider && !this._lists.upazila ? this._firstDetail() : this._field("upazilaId");
    target?.focus();
  }
  _firstDetail() {
    const kind = this._kind();
    const id = kind === "rural-union" ? "villagePara" : "houseRoad";
    return this._field(id);
  }
  _applyHostValue(v, force) {
    if (!v || typeof v !== "object") return;
    if (!this._built) { this._pendingValue = v; return; }
    const host = emptyModel();
    for (const k of MODEL) if (v[k] != null) host[k] = String(v[k]);
    if (!["home", "office", "other"].includes(host.labelKind)) host.labelKind = "";
    if (!["self", "family", "neighbour", "guard", "other"].includes(host.alternateRelation)) host.alternateRelation = "";
    this._entityId = v.entityId ?? null;
    this._isDefault = !!v.isDefault;
    if (typeof v.saveChoice === "boolean") this._saveChoice = this._baseSave = v.saveChoice;
    if (typeof v.makeDefault === "boolean") this._makeDefault = this._baseDefault = v.makeDefault;
    this._snapshot = v.snapshot && typeof v.snapshot === "object" ? v.snapshot : null;
    this._reselect = "";
    const dist = ALL_DIST.find((d) => d.id === host.districtId);
    if (host.districtId && !dist) { this._reselect = this._snapshot?.districtEn || host.districtId; host.districtId = ""; }
    if (!host.districtId) {
      const saved = this._snapshot?.districtEn || v.districtName || "";
      if (saved) {
        const q = String(saved).trim().toLowerCase();
        const match = ALL_DIST.find((d) => d.en.toLowerCase() === q || d.bn === saved || d.slug === (ALIAS[q] || q));
        if (match) { host.districtId = match.id; host.divisionId = DIV_ID[match.div]; }
        else this._reselect = String(saved);
      }
    }
    if (host.districtId) { const d = ALL_DIST.find((x) => x.id === host.districtId); if (d) host.divisionId = DIV_ID[d.div]; }
    if (host.phone) { const p = phoneCheck(host.phone); if (p.national) host.phone = groupPhone(p.national); }
    if (host.alternatePhone) { const p = phoneCheck(host.alternatePhone); if (p.national) host.alternatePhone = groupPhone(p.national); this._altOpen = true; }
    this._base = host;
    if (force || !this._dirtied.size) { this._v = { ...host }; this._dirtied.clear(); this._pendingValue = null; }
    else {
      this._pendingValue = v;
      for (const k of MODEL) if (!this._dirtied.has(k)) this._v[k] = host[k];
    }
    this._syncControls(); this._renderAll();
    if (host.districtId && this._provider && !this._lists.upazila) this._loadList("upazila", host.districtId);
  }
  applyValue() { if (this._pendingValue) this._applyHostValue(this._pendingValue, true); }
  reset() {
    this._v = { ...this._base }; this._saveChoice = this._baseSave; this._makeDefault = this._baseDefault; this._dirtied.clear(); this._reveal.clear();
    this._submitAttempted = false; this._pendingValue = null;
    this._altOpen = !!this._v.alternatePhone;
    this._syncControls(); this._renderAll(); this._checkDirty();
  }
  focus() { (this.mode === "readonly" ? this._q("[data-edit]") : this._field("recipientName"))?.focus(); }
  focusFirstError() { const { errors } = this._validate(); if (errors.length) this._focusField(errors[0].field); }
  _focusField(field) {
    if (field === "labelKind") { this.shadowRoot.querySelector("[data-chip]")?.focus(); return; }
    const el = this._field(field); if (!el) return;
    if (this._wrap(field)?.hidden) this._firstDetail()?.focus(); else el.focus();
  }
  validate() {
    this._submitAttempted = true;
    for (const k of MODEL) this._reveal.add(k);
    const { errors } = this._validate();
    this._renderMessages(); this._syncValidity();
    return errors.length === 0;
  }
  requestSubmit() {
    if (this.mode === "readonly" || this.mode === "invalid" || this.disabled || this._formDisabled) return;
    if (this.hasAttribute("submit-pending") || this._lock) return;
    if (this.hasAttribute("block-on-pending") && this._zone?.state === "pending") {
      this._q("[data-zone]")?.focus(); this._announce(this.t("zonePending")); return;
    }
    this._submitAttempted = true;
    for (const k of MODEL) this._reveal.add(k);
    const { errors } = this._validate();
    this._renderMessages(); this._syncValidity();
    if (errors.length) {
      this._q("[data-summary]")?.focus();
      this._emit("bz-address-invalid", { errors });
      return;
    }
    this._lock = true;
    this._emit("bz-address-submit", {
      entityId: this._entityId,
      value: this._modelOut(),
      saveChoice: this.hasAttribute("allow-save-choice") ? this._saveChoice : false,
      makeDefault: this.hasAttribute("allow-default-choice") ? (this._isDefault || this._makeDefault) : false,
    }, true);
    setTimeout(() => { this._lock = false; }, 0);
  }
  _modelOut() {
    const v = this._v, kind = this._kind();
    const dist = ALL_DIST.find((d) => d.id === v.districtId);
    const div = DIV_ID.indexOf(v.divisionId);
    const entryName = (level, id) => { const e = (this._lists[level] || []).find((x) => x.id === id); const snap = this._snapshot || {};
      return e ? { en: e.nameEn || "", bn: e.nameBn || "" } : { en: snap[level + "En"] || "", bn: snap[level + "Bn"] || "" }; };
    const up = entryName("upazila", v.upazilaId), un = entryName("union", v.unionId), ar = entryName("area", v.areaId);
    const unresolved = this._listState.upazila === "failed" || (!v.upazilaId && (this._provider || this._lists.upazila?.length));
    return {
      entityId: this._entityId,
      labelKind: v.labelKind || this._defaultKind() || "other",
      labelText: v.labelText.trim(),
      recipientName: v.recipientName.trim(),
      phone: phoneCheck(v.phone).canonical || "",
      alternatePhone: v.alternatePhone.trim() ? phoneCheck(v.alternatePhone).canonical || null : null,
      alternateRelation: v.alternatePhone.trim() ? v.alternateRelation || null : null,
      divisionId: v.divisionId || null, districtId: v.districtId || null,
      upazilaId: v.upazilaId || null, unionId: v.unionId || null, areaId: v.areaId || null,
      localityKind: kind,
      villagePara: v.villagePara.trim(), houseRoad: v.houseRoad.trim(), landmark: v.landmark.trim(),
      postalCode: v.postalCode.trim() || null,
      instructions: v.instructions.trim(),
      datasetVersion: "1",
      localityResolution: unresolved ? "unresolved" : "resolved",
      snapshot: {
        divisionEn: div >= 0 ? DIVS[div][0] : "", divisionBn: div >= 0 ? DIVS[div][1] : "",
        districtEn: dist?.en || "", districtBn: dist?.bn || "",
        upazilaEn: up.en, upazilaBn: up.bn, unionEn: un.en, unionBn: un.bn, areaEn: ar.en, areaBn: ar.bn,
      },
    };
  }
  _defaultKind() { const k = this.getAttribute("default-label-kind"); return ["home", "office", "other"].includes(k) ? k : null; }
  _validate() {
    const v = this._v, errors = [], warnings = [];
    const err = (field, code, params = {}) => errors.push({ field, code, params });
    const warn = (field, code, params = {}) => warnings.push({ field, code, params });
    const kind = this._kind();
    if (!v.labelKind && !this._defaultKind()) err("labelKind", "selection_required");
    if (v.labelKind === "other" && !v.labelText.trim()) err("labelText", "required");
    if (glen(v.labelText.trim()) > 40) err("labelText", "too_long", { max: 40 });
    const name = v.recipientName.trim();
    if (!name) err("recipientName", "required");
    else if (glen(name) < 2) err("recipientName", "too_short", { min: 2 });
    else if (glen(name) > 80) err("recipientName", "too_long", { max: 80 });
    const phone = phoneCheck(v.phone);
    if (phone.code) err("phone", phone.code, phone.params || {});
    if (v.alternatePhone.trim()) {
      const alt = phoneCheck(v.alternatePhone);
      if (alt.code) err("alternatePhone", alt.code, alt.params || {});
      else if (phone.canonical && alt.canonical === phone.canonical) warn("alternatePhone", "warn_alternate_same");
    }
    if (!v.divisionId) err("divisionId", "not_selected", { level: "division" });
    if (!v.districtId) err("districtId", "not_selected", { level: "district" });
    const upazilaKnown = this._listState.upazila === "loaded" && this._lists.upazila?.length;
    if (!v.upazilaId && (upazilaKnown || this.hasAttribute("require-upazila")) && v.districtId)
      err("upazilaId", "not_selected", { level: "upazila" });
    if (this._listState.upazila === "failed" && !this.hasAttribute("require-upazila"))
      warn("upazilaId", "unknown_check_failed");
    if (kind === "rural-union" && this._lists.union?.length && !v.unionId)
      err("unionId", "not_selected", { level: "union" });
    const house = v.houseRoad.trim(), village = v.villagePara.trim(), landmark = v.landmark.trim();
    if (kind === "city-area") {
      if (this._lists.area?.length && !v.areaId) err("areaId", "address_incomplete", { missing: "area" });
      if (!house) err("houseRoad", "address_incomplete", { missing: "detail" });
      else if (!/\d/.test(bzFold(house)) && !/(road|block|sector|avenue|lane|street|sarak|রোড|ব্লক)/i.test(house)) warn("houseRoad", "warn_no_house_number");
    } else if (kind === "rural-union") {
      if (!village) err("villagePara", "address_incomplete", { missing: "village" });
      else if (!landmark && !house) warn("landmark", "warn_no_landmark");
    } else if (!house && !landmark) err("houseRoad", "address_incomplete", { missing: "detail" });
    for (const id of ["villagePara", "houseRoad", "landmark"])
      if (glen(v[id].trim()) > 200) err(id, "too_long", { max: 200 });
    const postal = bzFold(v.postalCode.trim());
    if (postal && !/^\d{4}$/.test(postal)) err("postalCode", "postal_format");
    else if (postal && this._postalPrefixes?.length && !this._postalPrefixes.some((p) => postal.startsWith(p)))
      warn("postalCode", "warn_postal_mismatch");
    if (glen(v.instructions.trim()) > 200) err("instructions", "too_long", { max: 200 });
    return { errors, warnings };
  }
  _messageFor(item) {
    const labelOf = { recipientName: "recipient", phone: "phone", alternatePhone: "alternate", labelText: "labelText", instructions: "instructions", postalCode: "postal", villagePara: "village", houseRoad: "house", landmark: "landmark", labelKind: "type" };
    const field = this.t(labelOf[item.field] || item.field);
    const p = item.params || {};
    switch (item.code) {
      case "required": case "selection_required": return this.t("errRequired", { field });
      case "too_short": return this.t("errTooShort", { field, min: this._digits(p.min) });
      case "too_long": return this.t("errTooLong", { field, max: this._digits(p.max) });
      case "phone_wrong_length": return this.t("errPhoneLength", { field });
      case "phone_bad_prefix": return this.t("errPhonePrefix", { field });
      case "phone_landline": return this.t("errPhoneLandline", { field });
      case "phone_ip_number": return this.t("errPhoneIp", { field });
      case "not_selected": return this.t("errNotSelected", { level: this.t(p.level) });
      case "address_incomplete": return this.t(p.missing === "village" ? "errIncVillage" : p.missing === "area" ? "errIncArea" : "errIncDetail");
      case "postal_format": return this.t("errPostal");
      case "warn_no_house_number": return this.t("warnHouse");
      case "warn_no_landmark": return this.t("warnLandmark");
      case "warn_postal_mismatch": return this.t("warnPostal");
      case "warn_alternate_same": return this.t("warnAlternate");
      case "unknown_check_failed": return this.t("loadFailed");
      default: return item.code;
    }
  }
  _renderMessages() {
    if (!this._built || this.mode === "readonly" || this.mode === "invalid") return;
    const { errors, warnings } = this._validate();
    const shown = (item) => this._submitAttempted || this._reveal.has(item.field) || item.code === "unknown_check_failed";
    const byField = new Map();
    for (const w of warnings) if (shown(w)) byField.set(w.field, { ...w, warn: true });
    for (const e of errors) if (shown(e)) byField.set(e.field, e);
    for (const id of [...MODEL, "labelKind"]) {
      const msg = this.shadowRoot.querySelector(`#msg-${id}`);
      if (!msg) continue;
      const item = byField.get(id);
      const control = id === "labelKind" ? null : this._field(id);
      if (item) {
        msg.hidden = false;
        msg.className = "msg " + (item.warn ? "warn" : "err");
        msg.innerHTML = `${icon(item.warn ? "warning-triangle" : "error-cross", 16)}<span>${esc(this._messageFor(item))}</span>${item.code === "unknown_check_failed" ? `<button type="button" class="ghost" data-retry><span>${esc(this.t("retry"))}</span></button>` : ""}`;
        if (control && !item.warn) control.setAttribute("aria-invalid", "true"); else control?.removeAttribute("aria-invalid");
        control?.setAttribute("aria-describedby", `${this.shadowRoot.querySelector("#hint-" + id) ? "hint-" + id + " " : ""}msg-${id}`);
      } else {
        msg.hidden = true; msg.innerHTML = "";
        control?.removeAttribute("aria-invalid");
        if (this.shadowRoot.querySelector("#hint-" + id)) control?.setAttribute("aria-describedby", "hint-" + id);
        else control?.removeAttribute("aria-describedby");
      }
    }
    for (const id of ["phone", "alternatePhone"]) {
      const ok = this.shadowRoot.querySelector(`[data-ok="${id}"]`);
      if (ok) ok.classList.toggle("on", !!this._v[id].trim() && !phoneCheck(this._v[id]).code && (this._reveal.has(id) || this._submitAttempted));
    }
    const summary = this._q("[data-summary]");
    const visibleErrors = this._submitAttempted ? errors : [];
    if (visibleErrors.length) {
      summary.hidden = false;
      const heading = visibleErrors.length === 1 ? this.t("summaryOne") : this.t("summaryOther", { count: this._digits(visibleErrors.length) });
      summary.innerHTML = `<h2>${esc(heading)}</h2><ul>${visibleErrors.map((e) => `<li><a href="#" data-focus-field="${e.field}">${esc(this._messageFor(e))}</a></li>`).join("")}${this._zone?.state === "not-serviceable" ? `<li><a href="#" data-focus-field="zone">${esc(this._zone.reason || this._zone.label || "")}</a></li>` : ""}</ul>`;
      if (!this._titleHeld) { this._prevTitle = document.title; document.title = "Error: " + document.title.replace(/^Error: /, ""); this._titleHeld = true; }
    } else {
      const was = !summary.hidden;
      summary.hidden = true; summary.innerHTML = "";
      if (this._titleHeld) { document.title = this._prevTitle ?? document.title.replace(/^Error: /, ""); this._titleHeld = false; }
      if (was && this._submitAttempted) this._announce(this.t("allFixed"));
    }
    summary.querySelector("[data-focus-field='zone']")?.addEventListener("click", (e) => { e.preventDefault(); this._q("[data-zone]")?.focus(); });
  }
  _renderCounter() {
    const c = this._q("#count-instructions"); if (!c) return;
    const n = glen(this._v.instructions);
    c.textContent = `${this._digits(n)} / ${this._digits(200)}`;
    c.className = "count" + (n > 200 ? " over" : n >= 180 ? " near" : "");
  }
  _afterChange() { this._renderMessages(); this._syncFormValue(); this._syncValidity(); this._checkDirty(); }
  _checkDirty() {
    const dirty = MODEL.some((k) => this._v[k] !== this._base[k]) || this._saveChoice !== this._baseSave || this._makeDefault !== this._baseDefault;
    if (dirty !== this._dirty) { this._dirty = dirty; this._emit("bz-address-dirty-change", { dirty }); }
  }
  _syncFormValue() {
    if (!this._internals?.setFormValue) return;
    try {
      const fd = new FormData(), v = this._v;
      fd.set("recipient-name", v.recipientName.trim());
      fd.set("phone", phoneCheck(v.phone).canonical || "");
      fd.set("division-id", v.divisionId); fd.set("district-id", v.districtId);
      fd.set("upazila-id", v.upazilaId); fd.set("union-id", v.unionId); fd.set("area-id", v.areaId);
      fd.set("label-kind", v.labelKind); fd.set("postal-code", v.postalCode.trim());
      if (this.hasAttribute("form-value-detail")) {
        fd.set("label-text", v.labelText.trim());
        fd.set("alternate-phone", v.alternatePhone.trim() ? phoneCheck(v.alternatePhone).canonical || "" : "");
        fd.set("village-para", v.villagePara.trim()); fd.set("house-road", v.houseRoad.trim());
        fd.set("landmark", v.landmark.trim()); fd.set("instructions", v.instructions.trim());
      }
      this._internals.setFormValue(fd);
    } catch { /* form association is progressive enhancement */ }
  }
  _syncValidity() {
    if (!this._internals?.setValidity) return;
    try {
      const { errors } = this._validate();
      if (!errors.length || this.mode !== "create" && this.mode !== "edit") { this._internals.setValidity({}); return; }
      const anchor = errors[0].field === "labelKind" ? this.shadowRoot.querySelector("[data-chip]") : this._field(errors[0].field);
      this._internals.setValidity({ customError: true }, this._messageFor(errors[0]), anchor || undefined);
    } catch { /* never throw without internals support */ }
  }
  formResetCallback() { this.reset(); }
  formDisabledCallback(disabled) { this._formDisabled = !!disabled; this._renderChrome(); }
  formStateRestoreCallback(state) {
    if (state instanceof FormData)
      this._applyHostValue({ divisionId: state.get("division-id") || "", districtId: state.get("district-id") || "", upazilaId: state.get("upazila-id") || "", unionId: state.get("union-id") || "", areaId: state.get("area-id") || "", labelKind: state.get("label-kind") || "", postalCode: state.get("postal-code") || "" }, true);
  }
  _options(select, entries, placeholder, value) {
    const lang = this._lang();
    const nameOf = (e) => String((lang === "bn" ? e.bn || e.nameBn || e.en || e.nameEn : e.en || e.nameEn || e.bn || e.nameBn) || e.id);
    const sorted = [...entries].sort((a, b) => nameOf(a).localeCompare(nameOf(b), lang));
    select.innerHTML = `<option value="">${esc(placeholder)}</option>` + sorted.map((e) => {
      return `<option value="${esc(e.id)}">${esc(nameOf(e))}</option>`;
    }).join("");
    select.value = value || "";
    if (select.value !== (value || "")) select.value = "";
  }
  _syncControls() {
    if (!this._built) return;
    const v = this._v;
    for (const id of ["labelText", "recipientName", "phone", "alternatePhone", "villagePara", "houseRoad", "landmark", "postalCode", "instructions"]) {
      const el = this._field(id);
      if (el && this.shadowRoot.activeElement !== el) el.value = v[id];
    }
    this.shadowRoot.querySelectorAll("[data-chip]").forEach((r) => { r.checked = r.value === v.labelKind; });
    this._options(this._field("divisionId"), DIVS.map((d, i) => ({ id: DIV_ID[i], en: d[0], bn: d[1] })), this.t("selectDivision"), v.divisionId);
    const dists = v.divisionId ? DISTS[DIV_ID.indexOf(v.divisionId)] || [] : ALL_DIST;
    this._options(this._field("districtId"), dists, this.t("selectDistrict"), v.districtId);
    for (const [level, id, ph] of [["upazila", "upazilaId", "selectUpazila"], ["union", "unionId", "selectUnion"], ["area", "areaId", "selectArea"]]) {
      const sel = this._field(id);
      const loading = this._listState[level] === "loading";
      this._options(sel, this._lists[level] || [], loading ? this.t("loading") : this.t(ph), v[id]);
      const noParent = level === "upazila" ? !v.districtId : level === "union" ? !v.upazilaId : !(v.upazilaId || v.districtId);
      sel.disabled = loading || noParent || this.disabled || this._formDisabled;
      sel.required = level !== "area";
      this._wrap(id).setAttribute("aria-busy", String(loading));
    }
    this._field("alternateRelation").value = v.alternateRelation || "";
    this._field("saveChoice").checked = this._saveChoice;
    const md = this._field("makeDefault");
    md.checked = this._isDefault || this._makeDefault;
    md.disabled = this._isDefault || this.disabled || this._formDisabled;
    this._renderCounter();
  }
  _renderBranch() {
    if (!this._built) return;
    const kind = this._kind(), v = this._v;
    this._wrap("labelText").hidden = v.labelKind !== "other";
    const hasUpazilaPath = !!(this._provider || this._lists.upazila);
    this._wrap("upazilaId").hidden = !hasUpazilaPath || this._lists.upazila?.length === 0 && this._listState.upazila === "loaded";
    this._wrap("unionId").hidden = !(kind === "rural-union" && v.upazilaId && (this._provider || this._lists.union?.length));
    this._wrap("areaId").hidden = !(kind === "city-area" && (v.upazilaId || v.districtId) && (this._provider || this._lists.area?.length));
    this._wrap("villagePara").hidden = kind !== "rural-union";
    const houseLabel = this._wrap("houseRoad").querySelector("[data-t]");
    houseLabel.dataset.t = kind === "rural-union" ? "houseOptional" : "house";
    houseLabel.textContent = this.t(houseLabel.dataset.t);
    const details = this._q("[data-details]");
    const order = kind === "rural-union" ? ["villagePara", "landmark", "houseRoad"] : ["villagePara", "houseRoad", "landmark"];
    const active = this.shadowRoot.activeElement;
    for (const id of order) details.appendChild(this._wrap(id));
    if (active && this.shadowRoot.activeElement !== active && active.isConnected) active.focus();
    const dist = ALL_DIST.find((d) => d.id === v.districtId);
    const loc = this._q("[data-locality]");
    if (dist) {
      const other = this._lang() === "bn";
      const up = (this._lists.upazila || []).find((e) => e.id === v.upazilaId);
      const parts = [up ? (other ? up.nameEn : up.nameBn) : "", other ? dist.en : dist.bn].filter(Boolean);
      const kindWord = kind === "city-area" ? this.t("kindCity") : kind === "pourashava" ? this.t("kindPourashava") : kind === "rural-union" ? this.t("kindRural") : "";
      loc.hidden = false;
      loc.querySelector("span").textContent = parts.join(", ") + (kindWord ? " — " + kindWord : "");
    } else loc.hidden = true;
    const reselect = this._q("[data-reselect]");
    reselect.hidden = !this._reselect;
    if (this._reselect) reselect.textContent = this.t("reselect", { saved: this._reselect });
  }
  _renderZone() {
    const zone = this._q("[data-zone]"); if (!zone) return;
    const sig = JSON.stringify(this._zone) + this._lang();
    if (sig === this._zoneSig) return; this._zoneSig = sig;
    if (!this._zone) { zone.hidden = true; zone.innerHTML = ""; zone.removeAttribute("data-state"); return; }
    const z = this._zone;
    const ic = { pending: "clock", serviceable: "truck", "pickup-only": "store", "not-serviceable": "warning-triangle" }[z.state];
    const main = z.state === "pending" ? this.t("zonePending") : z.label || z.reason || "";
    zone.hidden = false; zone.dataset.state = z.state;
    zone.innerHTML = `${icon(ic)}<div>${main ? `<div>${esc(main)}</div>` : ""}${z.etaText ? `<div>${esc(z.etaText)}</div>` : ""}${z.chargeText ? `<div class="charge">${esc(z.chargeText)}</div>` : ""}${z.reason && z.reason !== main ? `<div>${esc(z.reason)}</div>` : ""}<slot name="zone-recovery"></slot></div>`;
  }
  _renderChrome() {
    if (!this._built) return;
    const disabled = this.disabled || this._formDisabled;
    this._q("[data-fieldset]").disabled = disabled;
    const reason = this._q("[data-disabled-reason]");
    reason.hidden = !(disabled && this.getAttribute("disabled-reason"));
    reason.textContent = this.getAttribute("disabled-reason") || "";
    this._q("[data-alt]").hidden = !this._altOpen;
    this._q("[data-alt-toggle]").hidden = this._altOpen;
    this._q("[data-alt-toggle]").setAttribute("aria-expanded", String(this._altOpen));
    const scope = this.getAttribute("save-scope");
    const saveWrap = this._wrap("saveChoice");
    saveWrap.hidden = !this.hasAttribute("allow-save-choice");
    saveWrap.querySelector("[data-t]").textContent = this.t(scope === "device" ? "saveDevice" : scope === "account" ? "saveAccount" : "saveGeneric");
    this._q("[data-shared]").hidden = !(this.hasAttribute("allow-save-choice") && scope === "device");
    this._wrap("makeDefault").hidden = !this.hasAttribute("allow-default-choice");
    this._q("[data-is-default]").hidden = !(this.hasAttribute("allow-default-choice") && this._isDefault);
    this._q("[data-actions]").hidden = this.hasAttribute("hide-actions");
    const submit = this._q("[data-submit]");
    const pending = this.hasAttribute("submit-pending");
    submit.setAttribute("aria-disabled", String(pending));
    this._q("[data-spin]").hidden = !pending;
    this._q("[data-submit-label]").textContent = this.t("submit");
    const finderClear = this.shadowRoot.querySelector("[data-find-clear]");
    finderClear.setAttribute("aria-label", this.t("clearSearch"));
    this._syncControls();
  }
  _renderReadonly() {
    const box = this._q("[data-readonly]");
    const v = this._v, snap = this._snapshot || {};
    const dist = ALL_DIST.find((d) => d.id === v.districtId);
    const lang = this._lang();
    const label = v.labelText.trim() || this.t(["home", "office", "other"].includes(v.labelKind) ? v.labelKind : "other");
    const chipIcon = v.labelKind === "home" ? "home" : v.labelKind === "office" ? "briefcase" : "pin";
    const national = phoneCheck(v.phone).national || bzFold(v.phone).replace(/\D/g, "");
    const masked = this.getAttribute("masking") !== "none" && !this._revealedPhone && national.length === 11;
    const phoneText = masked ? national.slice(0, 5) + "*****" + national.slice(9) : groupPhone(national);
    const path = [snap.upazilaEn && lang !== "bn" ? snap.upazilaEn : snap.upazilaBn, dist ? (lang === "bn" ? dist.bn : dist.en) : snap.districtEn,
      v.divisionId && DIV_ID.includes(v.divisionId) ? DIVS[DIV_ID.indexOf(v.divisionId)][lang === "bn" ? 1 : 0] : snap.divisionEn].filter(Boolean).join(", ");
    const details = [v.villagePara, v.landmark ? `${this.t("landmark")}: ${v.landmark}` : "", v.houseRoad].filter((s) => s && s.trim());
    box.innerHTML = `<div class="card">
      <div class="top"><span class="tag">${icon(chipIcon, 16)}${esc(label)}</span>${this._isDefault ? `<span class="badge">${icon("check-disc", 14)}${esc(this.t("isDefault"))}</span>` : ""}</div>
      ${v.recipientName.trim() ? `<p class="name">${esc(v.recipientName.trim())}</p>` : ""}
      ${national ? `<div class="row"><span class="phone-num">${esc(phoneText)}</span>${this.getAttribute("masking") !== "none" && national.length === 11 ? `<button type="button" class="ghost" data-reveal><span>${esc(this.t(this._revealedPhone ? "hide" : "show"))}</span></button>` : ""}</div>` : ""}
      ${path ? `<div class="row muted">${icon("pin", 14)}<p>${esc(path)}</p></div>` : ""}
      ${details.map((d) => `<p>${esc(d)}</p>`).join("")}
      <div><button type="button" class="ghost" data-edit${this.disabled || this._formDisabled ? " disabled" : ""}>${icon("edit")}<span>${esc(this.t("edit"))}</span></button></div>
    </div>`;
    box.querySelector("[data-edit]").addEventListener("click", () => this._emit("bz-address-edit-request", { entityId: this._entityId }));
    box.querySelector("[data-reveal]")?.addEventListener("click", () => {
      this._revealedPhone = !this._revealedPhone;
      clearTimeout(this._remaskTimer);
      if (this._revealedPhone) this._remaskTimer = setTimeout(() => { this._revealedPhone = false; this._renderReadonly(); }, 30000);
      this._renderReadonly();
    });
  }
  _renderAll() {
    if (!this._built) return;
    if (this._pendingValue && !this._dirtied.size) { const p = this._pendingValue; this._pendingValue = null; this._applyHostValue(p, true); return; }
    const lang = this._lang();
    const root = this._q(".root");
    const dv = DESIGN_VARIANTS.includes(this.getAttribute("variant")) ? this.getAttribute("variant") : null;
    root.dataset.variant = dv ?? "default";
    root.className = "root" + (dv ? ` dv dv-${dv}` : "");
    const fallback = lang === "bn" && !BN_REVIEWED && !this._strings;
    root.setAttribute("lang", fallback ? "en" : lang);
    this.shadowRoot.querySelector("[data-fallback]").hidden = !fallback;
    this.shadowRoot.querySelectorAll("[data-t]").forEach((el) => { el.textContent = this.t(el.dataset.t); });
    const mode = this.mode;
    this._q("[data-form]").hidden = mode === "readonly" || mode === "invalid";
    const ro = this._q("[data-readonly]");
    ro.hidden = mode !== "readonly";
    if (mode === "readonly") this._renderReadonly();
    if (mode === "invalid") ro.innerHTML = "";
    this._syncControls(); this._renderBranch(); this._renderZone(); this._renderChrome(); this._renderMessages();
    this._syncFormValue(); this._syncValidity();
  }
}
if (!customElements.get("bz-address-form")) customElements.define("bz-address-form", BzAddressForm);
