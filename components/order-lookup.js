/**
 * bz-order-lookup — guest order lookup: order number + checkout mobile.
 * Enumeration-proof by construction: every host credential verdict is
 * the single state "not-matched", rendering one generic alert with no
 * field marked invalid, so unknown ID, wrong phone and non-guest-
 * visible orders are byte-identical in DOM, focus and announcement.
 * The pair is Class D: it leaves only in bz-order-lookup-submit
 * (never-log), is never persisted, reflected to attributes, put in a
 * URL, or contributed to an outer form (form-associated with a null
 * form value). No value property exists for either field. Local
 * format errors are specific because they derive from the typed value
 * alone. Host owns verification, rate limiting and every verdict;
 * rate-limit/lockout copy is host-fed state, never counted here.
 * Events (event-manifest canonical names): bz-order-lookup-submit
 * (cancelable), bz-order-lookup-step-up {source:"lookup"},
 * bz-order-lookup-request {kind:"support"}. Slot: help-extra.
 * Bangla table is draft (BN_REVIEWED=false): bn locale renders
 * labelled English fallback until speaker review is recorded. variant: loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay; absent/unknown=default.
 */
const BN_REVIEWED = false;
/* bz-strings:begin */
const STRINGS = { en: {
fallbackNote:"Bangla translation is in review; showing English.",
heading:"Track your order",
intro:"Enter the order number and the mobile number used at checkout.",
orderLabel:"Order number",
orderHint:"Shown on your confirmation message.",
orderHintShape:"Shown on your confirmation message, for example the shape {shape}.",
phoneLabel:"Mobile number",
phoneHint:"11 digits starting with 01, the number used at checkout.",
phonePlaceholder:"01XXX XXXXXX",
submit:"Track order",
privacy:"We only use these to find your order. Your number is not shown in the page address.",
helpText:"Having trouble?",
support:"Contact support",
requiredNote:"required",
orderRequired:"Enter your order number.",
orderTooShort:"That order number looks too short. Check your confirmation message.",
orderCharset:"Order numbers use letters, numbers and hyphens only.",
orderCharsetAlnum:"Order numbers use letters and numbers only.",
orderCharsetDigits:"Order numbers use numbers only.",
phoneRequired:"Enter your mobile number.",
phoneInvalidCharacters:"{label} must use digits only, starting with 01.",
phoneTrunkAfterCountry:"Remove the 0 after +880. {label} should read +880 1XXX XXXXXX.",
phoneLandline:"This looks like a landline. Enter a mobile number starting with 01.",
phoneIp:"Numbers starting 096 are internet phone numbers and cannot be used for order lookup. Enter a mobile number starting with 01.",
phoneShortCode:"This is a service or helpline number. Enter a mobile number starting with 01.",
phoneInternational:"Enter the Bangladesh mobile number used at checkout, starting with 01.",
phoneBadThirdDigit:"Mobile numbers start 013 to 019. Check the third digit of {label}.",
phoneWrongLengthShort:"{label} must be 11 digits starting with 01. It is currently {count} digits.",
phoneWrongLengthLong:"{label} must be 11 digits starting with 01. Remove the extra digits.",
phoneFormatOk:"Number format looks right",
submitting:"Looking up your order",
slow:"Still looking. Do not submit again.",
notMatchedHeading:"We could not find that order",
notMatchedBody:"Check the order number and mobile number and try again. Use the mobile number given at checkout.",
reference:"Reference: {reference}",
rateLimitedHeading:"Too many attempts",
rateLimitedBody:"Too many attempts. Try again after {time}.",
rateLimitedReason:"Try again after {time}.",
lockedHeading:"Order lookup is paused for this number",
lockedBody:"Order lookup is paused for this number. Contact support for help with your order.",
networkHeading:"We could not check just now",
networkBody:"Your order was not changed. Check your connection and try again.",
offlineLine:"You are offline. Reconnect to track your order.",
offlineReason:"You are offline. Reconnect to track your order.",
stepUpHeading:"One more check",
stepUpBody:"We will send a code to the mobile number for this order.",
stepUpDestination:"Code destination: {destination}",
sendCode:"Send code",
disabledReasonFallback:"Order lookup is unavailable right now.",
errorHeading:"Order lookup could not be completed",
errorBody:"Something went wrong while checking. Your order was not changed. Try again, or contact support.",
zoneNote:"All times Asia/Dhaka"
/* Draft only; never renders while BN_REVIEWED is false. */
}, bn: {
heading:"অর্ডার ট্র্যাক করুন",orderLabel:"অর্ডার নম্বর",phoneLabel:"মোবাইল নম্বর",
submit:"অর্ডার ট্র্যাক করুন",support:"সাপোর্টে যোগাযোগ করুন",
fallbackNote:"বাংলা অনুবাদ পর্যালোচনায় আছে; ইংরেজি দেখানো হচ্ছে।",intro:"অর্ডার নম্বর এবং চেকআউটে ব্যবহৃত মোবাইল নম্বরটি দিন।",
orderHint:"আপনার নিশ্চিতকরণ বার্তায় দেখানো আছে।",orderHintShape:"আপনার নিশ্চিতকরণ বার্তায় দেখানো আছে, যেমন {shape} আকারের।",
phoneHint:"01 দিয়ে শুরু 11 সংখ্যা, চেকআউটে ব্যবহৃত নম্বরটি।",phonePlaceholder:"01XXX XXXXXX",
privacy:"আমরা এগুলো শুধু আপনার অর্ডার খুঁজতে ব্যবহার করি। আপনার নম্বর পেজের ঠিকানায় দেখানো হয় না।",helpText:"সমস্যা হচ্ছে?",
requiredNote:"আবশ্যক",orderRequired:"আপনার অর্ডার নম্বর দিন।",
orderTooShort:"অর্ডার নম্বরটি ছোট মনে হচ্ছে। আপনার নিশ্চিতকরণ বার্তা দেখুন।",orderCharset:"অর্ডার নম্বরে শুধু অক্ষর, সংখ্যা ও হাইফেন থাকে।",
orderCharsetAlnum:"অর্ডার নম্বরে শুধু অক্ষর ও সংখ্যা থাকে।",orderCharsetDigits:"অর্ডার নম্বরে শুধু সংখ্যা থাকে।",
phoneRequired:"আপনার মোবাইল নম্বর দিন।",phoneInvalidCharacters:"{label}-এ শুধু সংখ্যা থাকতে হবে, 01 দিয়ে শুরু।",
phoneTrunkAfterCountry:"+880-এর পরের 0 সরান। {label} হবে +880 1XXX XXXXXX।",phoneLandline:"এটি ল্যান্ডলাইন মনে হচ্ছে। 01 দিয়ে শুরু মোবাইল নম্বর দিন।",
phoneIp:"096 দিয়ে শুরু নম্বর ইন্টারনেট ফোন নম্বর, অর্ডার খোঁজায় ব্যবহার করা যাবে না। 01 দিয়ে শুরু মোবাইল নম্বর দিন।",phoneShortCode:"এটি সেবা বা হেল্পলাইন নম্বর। 01 দিয়ে শুরু মোবাইল নম্বর দিন।",
phoneInternational:"চেকআউটে ব্যবহৃত বাংলাদেশি মোবাইল নম্বরটি দিন, 01 দিয়ে শুরু।",phoneBadThirdDigit:"মোবাইল নম্বর 013 থেকে 019 দিয়ে শুরু হয়। {label}-এর তৃতীয় সংখ্যাটি দেখুন।",
phoneWrongLengthShort:"{label} 01 দিয়ে শুরু 11 সংখ্যার হতে হবে। এখন {count} সংখ্যা আছে।",phoneWrongLengthLong:"{label} 01 দিয়ে শুরু 11 সংখ্যার হতে হবে। অতিরিক্ত সংখ্যাগুলো সরান।",
phoneFormatOk:"নম্বরের আকার ঠিক মনে হচ্ছে",submitting:"আপনার অর্ডার খোঁজা হচ্ছে",
slow:"এখনো খোঁজা হচ্ছে। আবার জমা দেবেন না।",notMatchedHeading:"ওই অর্ডারটি খুঁজে পাওয়া যায়নি",
notMatchedBody:"অর্ডার নম্বর ও মোবাইল নম্বর দেখে আবার চেষ্টা করুন। চেকআউটে দেওয়া মোবাইল নম্বরটি ব্যবহার করুন।",reference:"রেফারেন্স: {reference}",
rateLimitedHeading:"অনেকবার চেষ্টা করা হয়েছে",rateLimitedBody:"অনেকবার চেষ্টা করা হয়েছে। {time}-এর পরে আবার চেষ্টা করুন।",
rateLimitedReason:"{time}-এর পরে আবার চেষ্টা করুন।",lockedHeading:"এই নম্বরের জন্য অর্ডার খোঁজা বন্ধ আছে",
lockedBody:"এই নম্বরের জন্য অর্ডার খোঁজা বন্ধ আছে। আপনার অর্ডারের সাহায্যের জন্য সাপোর্টে যোগাযোগ করুন।",networkHeading:"এখন যাচাই করা যায়নি",
networkBody:"আপনার অর্ডার বদলায়নি। সংযোগ দেখে আবার চেষ্টা করুন।",offlineLine:"আপনি অফলাইনে আছেন। অর্ডার ট্র্যাক করতে আবার সংযোগ করুন।",
offlineReason:"আপনি অফলাইনে আছেন। অর্ডার ট্র্যাক করতে আবার সংযোগ করুন।",stepUpHeading:"আরেকটি যাচাই",
stepUpBody:"আমরা এই অর্ডারের মোবাইল নম্বরে একটি কোড পাঠাব।",stepUpDestination:"কোড যাবে: {destination}",
sendCode:"কোড পাঠান",disabledReasonFallback:"অর্ডার খোঁজা এখন পাওয়া যাচ্ছে না।",
errorHeading:"অর্ডার খোঁজা সম্পূর্ণ করা যায়নি",errorBody:"যাচাইয়ের সময় কিছু ভুল হয়েছে। আপনার অর্ডার বদলায়নি। আবার চেষ্টা করুন, অথবা সাপোর্টে যোগাযোগ করুন।",
zoneNote:"সব সময় Asia/Dhaka"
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
lock:'<rect x="5" y="10.6" width="14" height="9.8" rx="2.6"/><path d="M8.4 10.6V7.8a3.6 3.6 0 0 1 7.2 0v2.8"/><circle cx="12" cy="15.4" r="1.5" fill="currentColor" stroke="none"/>',
"check-disc":'<circle cx="12" cy="12" r="8.4"/><path d="M8.2 12.4l2.6 2.6 5-5.4"/>',
"warning-triangle":'<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
"error-cross":'<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
"info-circle":'<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
"spinner-arc":'<path d="M12 4.4A7.6 7.6 0 1 1 4.4 12"/>',
generic:'<path d="M7.5 3.9h9a3.6 3.6 0 0 1 3.6 3.6v9a3.6 3.6 0 0 1-3.6 3.6h-9a3.6 3.6 0 0 1-3.6-3.6v-9a3.6 3.6 0 0 1 3.6-3.6Z" stroke-dasharray="3.4 2.6"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>'};
const icon = (k, s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" data-icon="${k}">${ICONS[k] || ICONS.generic}</svg>`;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const ATTRS = ("state slow retry-at reference masked-destination order-id-shape " +
"order-id-min-length order-id-charset order-id-strip-hyphens support-href support-action " +
"offline disabled disabled-reason error heading-level locale numerals lang motion theme strings variant").split(" ");
const BOOLS = new Set(["slow", "order-id-strip-hyphens", "support-action", "offline", "disabled"]);
const STATES = ["idle", "submitting", "not-matched", "rate-limited", "locked",
  "network-error", "step-up-required"];
const DESIGN_VARIANTS = ["loud-bazaar", "premium-river", "neo-brutal",
  "rickshaw-art", "swiss-grid", "night-market", "deal-machine", "soft-clay"];
const DT_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;
const MO = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const parseDT = (v) => {
  if (typeof v !== "string" || !DT_RE.test(v)) return null;
  const t = Date.parse(v);
  return Number.isFinite(t) ? t : null;
};
const fmtDT = (t) => {
  const p = {};
  for (const x of new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", weekday: "short",
    year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit",
    hourCycle: "h23" }).formatToParts(new Date(t))) p[x.type] = x.value;
  const hh = +p.hour % 24, h12 = hh % 12 === 0 ? 12 : hh % 12;
  return `${p.weekday} ${+p.day} ${MO[+p.month - 1]} ${p.year}, ${h12}:${p.minute} ${hh < 12 ? "AM" : "PM"}`;
};
const validUrl = (v) => typeof v === "string" && v.length > 0 &&
  (/^https:\/\//i.test(v) || /^tel:/i.test(v) ||
   (/^\/(?!\/)/.test(v) || /^\.\.?\//.test(v) || /^#/.test(v) || /^[a-z0-9][a-z0-9._~/-]*$/i.test(v)));

/* Phone normalise core (phone-field section 5, lookup purpose):
   BD mobile only; specific non-leaking codes; canonical E.164 out.
   Returns {ok, canonical, national} or {ok:false, code, count}. */
const classifyPhone = (raw) => {
  const s = bzFold(String(raw ?? "")).trim();
  if (!s) return { ok: false, code: "phone_required" };
  if (!/^\+?[0-9\s\-()./]+$/.test(s)) return { ok: false, code: "phone_invalid_characters" };
  const plus = s.startsWith("+");
  const d = s.replace(/\D/g, "");
  if (!d) return { ok: false, code: "phone_invalid_characters" };
  if (plus && !d.startsWith("880")) return { ok: false, code: "phone_international_not_allowed" };
  if (!plus && d.startsWith("00") && !d.startsWith("00880"))
    return { ok: false, code: "phone_international_not_allowed" };
  let nat = null;
  if (d.startsWith("00880")) nat = d.slice(5);
  else if (d.startsWith("880") && (plus || d.length >= 12)) nat = d.slice(3);
  if (nat !== null) {
    if (nat.startsWith("0")) return { ok: false, code: "phone_trunk_after_country" };
    nat = "0" + nat;
  } else nat = d;
  if (nat.startsWith("096") && nat.length === 11) return { ok: false, code: "phone_ip_not_allowed" };
  if (/^0[2-9]/.test(nat) && nat.length >= 9 && nat.length <= 11)
    return { ok: false, code: "phone_landline_not_allowed" };
  if (!nat.startsWith("0") && nat.length <= 6) return { ok: false, code: "phone_short_code" };
  if (/^01[0-2]/.test(nat)) return { ok: false, code: "phone_bad_third_digit" };
  const trunkless = /^1[3-9]\d{8}$/.test(nat);
  if (!/^01[3-9]\d{8}$/.test(nat) && !trunkless)
    return { ok: false, code: "phone_wrong_length", count: nat.length,
      long: nat.length > 11 || (nat.startsWith("1") && nat.length > 10) };
  const national = trunkless ? "0" + nat : nat;
  return { ok: true, national, canonical: "+880" + national.slice(1) };
};
const groupPhone = (national) => national.length > 5
  ? national.slice(0, 5) + " " + national.slice(5) : national;

const CSS = `:host{display:block;container-type:inline-size;container-name:bz-panel;color-scheme:light dark;max-inline-size:520px;
--_surface:var(--bz-surface,light-dark(#FFFDF7,#1E1C1A));
--_surface-muted:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));
--_text:var(--bz-text,light-dark(#1D2A23,#F7ECDE));
--_text-muted:var(--bz-text-muted,light-dark(#4C5A50,#CDBFAC));
--_border:var(--bz-border,light-dark(#D9CFB8,#4B463F));
--_border-strong:var(--bz-border-strong,light-dark(#776F5C,#958A7A));
--_primary:var(--bz-primary,light-dark(#09555B,#1DA3C2));
--_on-primary:var(--bz-on-primary,light-dark(#FFFFFF,#04262B));
--_primary-text:var(--bz-primary-text,light-dark(#06444A,#41CBEB));
--_success:var(--bz-success,light-dark(#3F822C,#81F135));
--_warning:var(--bz-warning,light-dark(#B87D0E,#ED9913));
--_warning-tint:var(--bz-warning-tint,light-dark(#F6E7C8,#3B2E19));
--_warning-text:var(--bz-warning-text,light-dark(#7A4703,#FFBD54));
--_danger-tint:var(--bz-danger-tint,light-dark(#F9E3DE,#4E251E));
--_danger-text:var(--bz-danger-text,light-dark(#9C1F18,#FF8E80));
--_focus-inner:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));
--_focus-ring:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));
--_radius-md:var(--bz-radius-md,12px);
--_duration-1:var(--bz-duration-1,120ms);--_period-spinner:var(--bz-period-spinner,900ms);--_ease-linear:var(--bz-ease-linear,linear);--_ease-enter:var(--bz-ease-enter,cubic-bezier(0.2,0,0,1));--_sp-1:var(--bz-space-1,0.125rem);--_sp-2:var(--bz-space-2,0.25rem);--_sp-3:var(--bz-space-3,0.375rem);--_sp-4:var(--bz-space-4,0.5rem);--_sp-5:var(--bz-space-5,0.75rem);--_sp-6:var(--bz-space-6,1rem);--_sp-7:var(--bz-space-7,1.25rem);--_sp-8:var(--bz-space-8,1.5rem);
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;
font-family:var(--_font);color:var(--_text);line-height:1.5}
:host([theme="dark"]){color-scheme:dark}:host([theme="light"]){color-scheme:light}
*{box-sizing:border-box}[hidden]{display:none!important}svg{flex:none}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
bdi{unicode-bidi:isolate}
.card{background:var(--_surface);border:1px solid var(--_border);border-radius:16px;
padding:var(--_sp-7) var(--_sp-6)}
@container bz-panel (min-width:560px){.card{padding:var(--_sp-8) var(--_sp-7)}}
.note{font-size:0.8125rem;color:var(--_text-muted);margin:0 0 var(--_sp-5)}
.head{display:flex;align-items:center;gap:calc(var(--_sp-4) + var(--_sp-1));color:var(--_primary-text)}
.head h2,.head h3,.head h4{margin:0;font-size:1.25rem;font-weight:700;line-height:1.3;color:var(--_text)}
.intro{font-size:0.875rem;line-height:1.5;color:var(--_text-muted);margin:var(--_sp-4) 0 var(--_sp-7)}
.offline-line{font-size:0.875rem;font-weight:600;color:var(--_text);margin:0 0 var(--_sp-6);
display:flex;gap:var(--_sp-4);align-items:flex-start}
.offline-line svg{color:var(--_text-muted);margin-block-start:calc(var(--_sp-1)/2)}
.alert{display:flex;gap:var(--_sp-5);border-radius:12px;padding:var(--_sp-5) var(--_sp-6);margin-block-end:var(--_sp-7);
border:1px solid var(--_border-strong);animation:bzfade var(--_duration-1) var(--_ease-enter)}
@keyframes bzfade{from{opacity:0}to{opacity:1}}
.alert.danger{background:var(--_danger-tint);border-color:color-mix(in srgb,var(--_danger-text) 40%,transparent)}
.alert.danger>svg{color:var(--_danger-text)}
.alert.warning{background:var(--_warning-tint);border-color:color-mix(in srgb,var(--_warning-text) 40%,transparent)}
.alert.warning>svg{color:var(--_warning-text)}
.alert.neutral{background:var(--_surface-muted)}
.alert.neutral>svg{color:var(--_text-muted)}
.alert h3,.alert h4,.alert h5{margin:0 0 var(--_sp-2);font-size:0.9375rem;font-weight:700;line-height:1.4}
.alert.danger h3,.alert.danger h4,.alert.danger h5{color:var(--_danger-text)}
.alert.warning h3,.alert.warning h4,.alert.warning h5{color:var(--_warning-text)}
.alert p{margin:0;font-size:0.875rem;line-height:1.5}
.alert .ref,.alert .dest{margin-block-start:var(--_sp-3);font-size:0.8125rem;color:var(--_text-muted)}
.alert .act{margin-block-start:var(--_sp-5)}
.field{margin-block-end:var(--_sp-7)}
label{display:block;font-size:0.875rem;font-weight:600;line-height:1.45}
.req{color:var(--_danger-text);margin-inline-start:var(--_sp-2)}
.hint{font-size:0.8125rem;color:var(--_text-muted);margin:var(--_sp-1) 0 var(--_sp-3);line-height:1.5}
.shell{display:flex;align-items:center;min-block-size:52px;background:var(--_surface);
border:1.5px solid var(--_border-strong);border-radius:var(--_radius-md);padding-inline:calc(var(--_sp-5) + var(--_sp-1))}
.shell:focus-within{outline:3px solid var(--_focus-inner);box-shadow:0 0 0 5px var(--_focus-ring)}
.shell.invalid{border-color:var(--_danger-text)}
.lead{display:flex;align-items:center;gap:calc(var(--_sp-4) + var(--_sp-1));color:var(--_text-muted);flex:none}
.prefix{display:flex;align-items:center;gap:calc(var(--_sp-4) + var(--_sp-1));flex:none;font-size:1rem;font-weight:500;color:var(--_text-muted)}
.prefix .div{inline-size:1px;block-size:20px;background:var(--_border)}
input{flex:1;min-inline-size:0;border:0;background:transparent;color:var(--_text);
font:inherit;font-size:1rem;font-weight:600;letter-spacing:0;padding:0 0 0 calc(var(--_sp-4) + var(--_sp-1));
min-block-size:50px;font-variant-numeric:tabular-nums}
input:focus{outline:none}
input::placeholder{color:var(--_text-muted);font-weight:500}
.status-zone{flex:none;inline-size:28px;display:flex;justify-content:flex-end}
.status-zone .ok{color:var(--_success)}.status-zone .warn{color:var(--_warning)}
.msg{display:flex;gap:var(--_sp-3);align-items:flex-start;margin-block-start:var(--_sp-3);font-size:0.875rem;font-weight:500;
color:var(--_danger-text);line-height:1.5}
.msg svg{margin-block-start:var(--_sp-1)}
button{font:inherit;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;
gap:var(--_sp-4);border-radius:999px;font-weight:600;text-decoration:none}
.submit{inline-size:100%;min-block-size:52px;margin-block-start:var(--_sp-2);padding:0 var(--_sp-7);
background:var(--_primary);border:1.5px solid var(--_primary);color:var(--_on-primary);
font-size:1rem}
.secondary{min-block-size:48px;padding:0 var(--_sp-7);background:var(--_surface);
border:1.5px solid var(--_border-strong);color:var(--_text);font-size:0.9375rem}
button[aria-disabled="true"]{opacity:.65;cursor:not-allowed}
:focus-visible{outline:3px solid var(--_focus-inner);box-shadow:0 0 0 5px var(--_focus-ring)}
.shell input:focus-visible{outline:none;box-shadow:none}
.reason{font-size:0.8125rem;color:var(--_text-muted);margin:var(--_sp-4) 0 0;line-height:1.5}
.privacy{display:flex;gap:var(--_sp-4);align-items:flex-start;margin:var(--_sp-6) 0 0;font-size:0.8125rem;
line-height:1.5;color:var(--_text-muted)}
.privacy svg{margin-block-start:calc(var(--_sp-1)/2)}
.help{display:flex;flex-wrap:wrap;align-items:center;gap:var(--_sp-2);margin-block-start:var(--_sp-2);font-size:0.875rem}
.help a,.help button.link{color:var(--_primary-text);font-weight:600;display:inline-flex;
align-items:center;min-block-size:44px;padding:0 var(--_sp-2);background:none;border:0;font-size:0.875rem}
.spin{animation:bzspin var(--_period-spinner) var(--_ease-linear) infinite;display:inline-flex}
@keyframes bzspin{to{transform:rotate(360deg)}}
.spin.paused{animation-play-state:paused}
@media (prefers-reduced-motion:reduce){.alert{animation:none}.spin{animation:none}}
:host([motion="reduce"]) .alert{animation:none}:host([motion="reduce"]) .spin{animation:none}
@media (forced-colors:active){
.card,.alert,.shell{background:Canvas;color:CanvasText;border:1px solid CanvasText}
.shell.invalid{border:2px solid CanvasText}
.submit,.secondary{background:ButtonFace;color:ButtonText;border:1px solid ButtonText}
button[aria-disabled="true"]{color:GrayText}
.help a,.help button.link{color:LinkText;text-decoration:underline}
:focus-visible,.shell:focus-within{outline:3px solid Highlight;box-shadow:none}
.req,.msg,.alert h3,.alert h4,.alert h5{color:CanvasText}}
@media print{.submit,.help{display:none!important}.card,.alert{border:1px solid var(--_border-strong)}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
/* Design variants: .card[data-variant] marker; default above
   unchanged. Chrome only; slotted help keeps its own design. */
.card{--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-deal-sand:#FFD9B8;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-clay-cream:#FFE3CF;--_v-mint:#E8F7EE;--_v-pink-tint:#FDE8EC;--_v-mint-soft:#BFE0D6;--_v-amber-dark:#E08A00;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;--_v-amber-soft:#FFE3B3;--_v-teal-soft:#C7F0EA;--_v-peach-soft:#FFD9C7;--_v-gold-pale:#FFF3CF;--_v-gold2:#FFE0A1;--_v-gold-deep:#F7C65C;--_v-sand:#FFE7CF;--_accent:var(--bz-accent,#F0A202);}
.card.dv{position:relative;padding:var(--_sp-7) var(--_sp-6);box-shadow:0 20px 44px color-mix(in srgb,var(--_v-ink) 28%,transparent)}
.card.dv .head{gap:var(--_sp-5)}
.card.dv .head>svg{inline-size:46px;block-size:46px;padding:var(--_sp-3);border-radius:16px;background:var(--_v-gold-soft);color:var(--_danger-text)}
.card.dv .head h2,.card.dv .head h3,.card.dv .head h4{font-size:1.375rem;font-weight:800;letter-spacing:-.02em;line-height:1.2}
.card.dv .intro{font-size:.9375rem}
.card.dv label{font-size:.8125rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase}
:host([locale="bn"]) .card.dv label,:host([locale="bn"]) .card.dv .submit,:host([locale="bn"]) .card.dv .head h2,:host([locale="bn"]) .card.dv .head h3,:host([locale="bn"]) .card.dv .head h4{text-transform:none;letter-spacing:0}
.card.dv .shell{min-block-size:54px;border-width:2px}
.card.dv .shell.invalid{border-color:var(--_v-red)}
.card.dv input{font-size:1rem}
.card.dv .status-zone .ok{color:var(--_v-green)}
.card.dv .status-zone .warn{color:var(--_v-amber-dark)}
.card.dv .submit{min-block-size:54px;font-size:1rem;font-weight:800;transition:transform var(--_duration-1) var(--_ease-enter),opacity var(--_duration-1) var(--_ease-enter)}
.card.dv .secondary{font-weight:800;transition:transform var(--_duration-1) var(--_ease-enter),opacity var(--_duration-1) var(--_ease-enter)}
.card.dv .submit:active:not([aria-disabled="true"]),.card.dv .secondary:active{transform:scale(.98)}
.card.dv .submit:hover:not([aria-disabled="true"]),.card.dv .secondary:hover{opacity:.94}
.card.dv .alert{border-width:2px;border-radius:16px}
.card.dv .offline-line{padding:var(--_sp-3) var(--_sp-4);border-radius:999px;background:var(--_v-amber-soft);color:var(--_v-ink)}
.card.dv .note{display:inline-block;padding:var(--_sp-2) var(--_sp-4);border-radius:999px;background:var(--_v-grey);color:var(--_v-ink);font-weight:700}
.card.dv .help a,.card.dv .help button.link{font-weight:800}
@container bz-panel (min-width:560px){.card.dv{padding:var(--_sp-8)}.card.dv .head h2,.card.dv .head h3,.card.dv .head h4{font-size:1.625rem}.card.dv .shell{min-block-size:56px}}
@container bz-panel (max-width:559px){.card.dv{padding:var(--_sp-6) var(--_sp-5)}.card.dv .head>svg{inline-size:42px;block-size:42px}}
.card.dv-loud-bazaar{background:var(--_v-cream);color:var(--_v-ink);border:2px solid var(--_primary);border-radius:96px 96px 24px 24px;box-shadow:0 18px 36px color-mix(in srgb,var(--_v-marigold) 42%,transparent)}
.card.dv-loud-bazaar::before{content:"";position:absolute;inset:var(--_sp-3);border:2px dashed var(--_v-marigold);border-radius:84px 84px 16px 16px;pointer-events:none}
.card.dv-loud-bazaar .head{flex-direction:column;text-align:center;gap:var(--_sp-4)}
.card.dv-loud-bazaar .head>svg{border-radius:50%;background:linear-gradient(150deg,var(--_v-marigold),var(--_v-gold-deep));color:var(--_danger-text);box-shadow:0 10px 20px color-mix(in srgb,var(--_v-marigold) 48%,transparent)}
.card.dv-loud-bazaar .head h2,.card.dv-loud-bazaar .head h3,.card.dv-loud-bazaar .head h4{color:var(--_danger-text);text-transform:uppercase;letter-spacing:.02em}
.card.dv-loud-bazaar .intro{text-align:center;color:color-mix(in srgb,var(--_v-ink) 72%,var(--_v-cream))}
.card.dv-loud-bazaar label{color:var(--_primary-text)}
.card.dv-loud-bazaar .hint,.card.dv-loud-bazaar .privacy,.card.dv-loud-bazaar .reason{color:color-mix(in srgb,var(--_v-ink) 64%,var(--_v-cream))}
.card.dv-loud-bazaar .privacy{justify-content:center;text-align:center}
.card.dv-loud-bazaar .help{justify-content:center}
.card.dv-loud-bazaar .shell{background:var(--_v-paper);border-color:var(--_primary);border-radius:999px;color:var(--_primary-text)}
.card.dv-loud-bazaar .lead{color:var(--_danger-text)}
.card.dv-loud-bazaar .prefix{color:var(--_primary-text)}
.card.dv-loud-bazaar .prefix .div{background:var(--_v-mint-soft)}
.card.dv-loud-bazaar input{color:var(--_v-ink)}
.card.dv-loud-bazaar input::placeholder{color:color-mix(in srgb,var(--_v-ink) 48%,var(--_v-paper))}
.card.dv-loud-bazaar .submit{background:linear-gradient(135deg,var(--_accent),var(--_v-amber-dark));border-color:transparent;border-radius:999px;color:var(--_v-ink);text-transform:uppercase;letter-spacing:.04em;box-shadow:0 10px 22px color-mix(in srgb,var(--_v-marigold) 45%,transparent)}
.card.dv-loud-bazaar .secondary{background:var(--_v-teal-soft);border-color:var(--_primary);border-radius:999px;color:var(--_primary-text)}
.card.dv-loud-bazaar .alert{background:var(--_v-gold-soft);border-color:var(--_v-marigold);border-style:dashed}
.card.dv-loud-bazaar .alert.danger{background:var(--_v-pink-tint);border-color:var(--_v-red)}
.card.dv-loud-bazaar .alert.neutral{background:var(--_v-mint);border-color:var(--_primary)}
.card.dv-loud-bazaar .offline-line{background:var(--_v-mint-soft)}
.card.dv-loud-bazaar .help a,.card.dv-loud-bazaar .help button.link{color:var(--_danger-text)}
.card.dv-loud-bazaar :focus-visible:not(input),.card.dv-loud-bazaar .shell:focus-within{outline:3px solid var(--_danger-text);outline-offset:2px}
.card.dv-premium-river{background:linear-gradient(160deg,color-mix(in srgb,var(--_primary) 82%,var(--_v-night)),color-mix(in srgb,var(--_primary) 58%,var(--_v-night)));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_accent) 44%,transparent);border-radius:8px}
.card.dv-premium-river .head>svg{border-radius:50%;background:transparent;border:1px solid color-mix(in srgb,var(--_accent) 58%,transparent);color:var(--_accent)}
.card.dv-premium-river .head h2,.card.dv-premium-river .head h3,.card.dv-premium-river .head h4{font-family:serif;font-weight:400;font-size:1.625rem;letter-spacing:0;color:var(--_v-cream)}
.card.dv-premium-river .intro{padding-block-end:var(--_sp-5);border-bottom:1px solid color-mix(in srgb,var(--_accent) 36%,transparent);color:color-mix(in srgb,var(--_v-cream) 76%,var(--_primary))}
.card.dv-premium-river label{color:var(--_accent);letter-spacing:.14em;font-size:.75rem}
.card.dv-premium-river .hint,.card.dv-premium-river .privacy,.card.dv-premium-river .reason,.card.dv-premium-river .alert .ref,.card.dv-premium-river .alert .dest{color:color-mix(in srgb,var(--_v-cream) 68%,var(--_primary))}
.card.dv-premium-river .req{color:var(--_v-gold2)}
.card.dv-premium-river .shell{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border-color:color-mix(in srgb,var(--_accent) 48%,transparent);border-radius:0;color:var(--_accent)}
.card.dv-premium-river .lead,.card.dv-premium-river .prefix{color:var(--_accent)}
.card.dv-premium-river .prefix .div{background:color-mix(in srgb,var(--_accent) 40%,transparent)}
.card.dv-premium-river input{color:var(--_v-cream);letter-spacing:.03em}
.card.dv-premium-river input::placeholder{color:color-mix(in srgb,var(--_v-cream) 52%,var(--_primary))}
.card.dv-premium-river .status-zone .ok{color:var(--_v-green-soft)}
.card.dv-premium-river .status-zone .warn{color:var(--_v-gold2)}
.card.dv-premium-river .msg{color:var(--_v-pink-soft)}
.card.dv-premium-river .submit{background:linear-gradient(135deg,var(--_accent),var(--_v-gold-deep));border-color:transparent;border-radius:0;color:var(--_v-ink);letter-spacing:.13em;text-transform:uppercase;font-size:.875rem}
.card.dv-premium-river .secondary{background:transparent;border-color:var(--_v-gold);border-radius:0;color:var(--_accent);letter-spacing:.08em;text-transform:uppercase;font-size:.8125rem}
.card.dv-premium-river .alert{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border-color:color-mix(in srgb,var(--_accent) 36%,transparent);border-radius:0;color:var(--_v-cream)}
.card.dv-premium-river .alert.danger>svg,.card.dv-premium-river .alert.danger h3,.card.dv-premium-river .alert.danger h4,.card.dv-premium-river .alert.danger h5{color:var(--_v-pink-soft)}
.card.dv-premium-river .alert.warning>svg,.card.dv-premium-river .alert.warning h3,.card.dv-premium-river .alert.warning h4,.card.dv-premium-river .alert.warning h5{color:var(--_v-gold2)}
.card.dv-premium-river .alert.neutral>svg{color:var(--_accent)}
.card.dv-premium-river .offline-line,.card.dv-premium-river .note{background:color-mix(in srgb,var(--_v-cream) 10%,transparent);color:var(--_v-cream)}
.card.dv-premium-river .help a,.card.dv-premium-river .help button.link{color:var(--_accent)}
.card.dv-premium-river :focus-visible:not(input),.card.dv-premium-river .shell:focus-within{outline:3px solid var(--_accent);outline-offset:2px}
.card.dv-neo-brutal{background:var(--_v-paper);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:8px 8px 0 var(--_v-ink)}
.card.dv-neo-brutal .head>svg{background:var(--_v-yellow);border:3px solid var(--_v-ink);border-radius:0;color:var(--_v-ink);box-shadow:4px 4px 0 var(--_v-ink);transform:rotate(-3deg)}
.card.dv-neo-brutal .head h2,.card.dv-neo-brutal .head h3,.card.dv-neo-brutal .head h4{text-transform:uppercase;font-weight:900}
.card.dv-neo-brutal .intro{color:var(--_v-ink);font-weight:600}
.card.dv-neo-brutal label{text-transform:uppercase;font-weight:900}
.card.dv-neo-brutal .hint,.card.dv-neo-brutal .privacy,.card.dv-neo-brutal .reason{color:color-mix(in srgb,var(--_v-ink) 74%,var(--_v-paper))}
.card.dv-neo-brutal .shell{background:var(--_v-green-soft);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink);color:var(--_v-ink)}
.card.dv-neo-brutal .field:nth-of-type(2) .shell{background:var(--_v-pink-soft)}
.card.dv-neo-brutal .lead,.card.dv-neo-brutal .prefix{color:var(--_v-ink)}
.card.dv-neo-brutal .prefix .div{background:var(--_v-ink)}
.card.dv-neo-brutal input{color:var(--_v-ink);text-transform:uppercase}
.card.dv-neo-brutal input::placeholder{color:color-mix(in srgb,var(--_v-ink) 55%,var(--_v-paper))}
.card.dv-neo-brutal .msg{color:var(--_v-red)}
.card.dv-neo-brutal .submit{background:var(--_v-pink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:6px 6px 0 var(--_v-ink);color:var(--_v-cream);text-transform:uppercase;letter-spacing:.06em;font-weight:900}
.card.dv-neo-brutal .secondary{background:var(--_v-lilac-soft);border:3px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-ink);color:var(--_v-ink);text-transform:uppercase}
.card.dv-neo-brutal .alert{border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink);background:var(--_v-amber-soft)}
.card.dv-neo-brutal .alert.danger{background:var(--_v-pink-tint)}
.card.dv-neo-brutal .alert.neutral{background:var(--_v-blue-soft)}
.card.dv-neo-brutal .offline-line{border:2px solid var(--_v-ink);border-radius:0;box-shadow:3px 3px 0 var(--_v-ink)}
.card.dv-neo-brutal .note{border:2px solid var(--_v-ink);border-radius:0;background:var(--_v-yellow)}
.card.dv-neo-brutal .help a,.card.dv-neo-brutal .help button.link{color:var(--_v-ink);text-decoration:underline;text-decoration-color:var(--_v-pink);text-decoration-thickness:3px}
.card.dv-neo-brutal :focus-visible:not(input),.card.dv-neo-brutal .shell:focus-within{outline:3px solid var(--_v-ink);outline-offset:2px}
.card.dv-rickshaw-art{background:radial-gradient(circle at 50% 0,var(--_v-gold-pale),transparent 72%),var(--_v-paper);color:var(--_v-ink);border:2px solid color-mix(in srgb,var(--_v-green) 45%,transparent);border-radius:20px;padding-block-start:calc(var(--_sp-8) + var(--_sp-5))}
.card.dv-rickshaw-art::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:14px;border-radius:18px 18px 0 0;background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_v-marigold) 26px 52px,var(--_v-red) 52px 78px,var(--_primary) 78px 104px)}
.card.dv-rickshaw-art .head>svg{border-radius:50%;background:var(--_v-green);border:2px dashed var(--_v-gold);color:var(--_v-cream)}
.card.dv-rickshaw-art .head h2,.card.dv-rickshaw-art .head h3,.card.dv-rickshaw-art .head h4{color:var(--_v-green-dark)}
.card.dv-rickshaw-art .intro{color:color-mix(in srgb,var(--_v-ink) 72%,var(--_v-paper))}
.card.dv-rickshaw-art label{color:var(--_v-red);letter-spacing:.1em}
.card.dv-rickshaw-art .hint,.card.dv-rickshaw-art .privacy,.card.dv-rickshaw-art .reason{color:color-mix(in srgb,var(--_v-ink) 64%,var(--_v-paper))}
.card.dv-rickshaw-art .shell{background:var(--_v-gold-pale);border:3px dashed color-mix(in srgb,var(--_v-green) 55%,transparent);border-radius:16px;color:var(--_v-green)}
.card.dv-rickshaw-art .lead{color:var(--_v-green)}
.card.dv-rickshaw-art .prefix{color:var(--_v-green-dark)}
.card.dv-rickshaw-art .prefix .div{background:color-mix(in srgb,var(--_v-green) 40%,transparent)}
.card.dv-rickshaw-art input{color:var(--_v-ink)}
.card.dv-rickshaw-art input::placeholder{color:color-mix(in srgb,var(--_v-ink) 50%,var(--_v-gold-pale))}
.card.dv-rickshaw-art .submit{background:linear-gradient(135deg,var(--_v-green),var(--_v-green-dark));border-color:transparent;border-radius:13px;color:var(--_v-cream);box-shadow:0 5px 0 var(--_v-green-dark)}
.card.dv-rickshaw-art .secondary{background:var(--_v-paper);border:2px dashed var(--_v-red);border-radius:13px;color:var(--_v-red)}
.card.dv-rickshaw-art .alert{background:var(--_v-mint);border:3px dashed color-mix(in srgb,var(--_v-red) 45%,transparent);border-radius:18px}
.card.dv-rickshaw-art .alert.danger{background:var(--_v-pink-tint)}
.card.dv-rickshaw-art .alert.warning{background:var(--_v-gold-soft)}
.card.dv-rickshaw-art .help a,.card.dv-rickshaw-art .help button.link{color:var(--_v-red)}
.card.dv-rickshaw-art :focus-visible:not(input),.card.dv-rickshaw-art .shell:focus-within{outline:3px solid var(--_v-green-dark);outline-offset:2px}
.card.dv-swiss-grid{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-top:8px solid var(--_v-swiss);border-radius:0;box-shadow:none}
.card.dv-swiss-grid .head>svg{background:var(--_v-swiss);border-radius:0;color:var(--_v-cream)}
.card.dv-swiss-grid .head h2,.card.dv-swiss-grid .head h3,.card.dv-swiss-grid .head h4{font-size:1.5rem;letter-spacing:-.03em}
.card.dv-swiss-grid .intro{padding-block-start:var(--_sp-4);border-top:4px solid var(--_v-ink);color:color-mix(in srgb,var(--_v-ink) 78%,var(--_v-grey))}
.card.dv-swiss-grid label{letter-spacing:.12em;font-size:.75rem}
.card.dv-swiss-grid .hint,.card.dv-swiss-grid .privacy,.card.dv-swiss-grid .reason{color:color-mix(in srgb,var(--_v-ink) 66%,var(--_v-grey))}
.card.dv-swiss-grid .field{padding-block-start:var(--_sp-5);border-top:1px solid var(--_v-ink)}
.card.dv-swiss-grid .shell{background:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink)}
.card.dv-swiss-grid .lead{color:var(--_v-swiss)}
.card.dv-swiss-grid .prefix{color:var(--_v-ink)}
.card.dv-swiss-grid .prefix .div{background:var(--_v-ink)}
.card.dv-swiss-grid input{color:var(--_v-ink);font-size:1.0625rem}
.card.dv-swiss-grid input::placeholder{color:color-mix(in srgb,var(--_v-ink) 48%,var(--_v-grey))}
.card.dv-swiss-grid .req,.card.dv-swiss-grid .msg{color:var(--_v-swiss)}
.card.dv-swiss-grid .submit{background:var(--_v-swiss);border-color:transparent;border-radius:0;color:var(--_v-cream);text-transform:uppercase;letter-spacing:.08em}
.card.dv-swiss-grid .secondary{background:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink);text-transform:uppercase;letter-spacing:.06em}
.card.dv-swiss-grid .alert{background:var(--_v-grey);border:0;border-inline-start:6px solid var(--_v-swiss);border-radius:0}
.card.dv-swiss-grid .alert.danger{background:var(--_v-pink-tint)}
.card.dv-swiss-grid .offline-line,.card.dv-swiss-grid .note{border-radius:0;background:var(--_v-grey)}
.card.dv-swiss-grid .help a,.card.dv-swiss-grid .help button.link{color:var(--_v-ink);text-decoration:underline;text-decoration-color:var(--_v-swiss);text-decoration-thickness:3px}
.card.dv-swiss-grid :focus-visible:not(input),.card.dv-swiss-grid .shell:focus-within{outline:3px solid var(--_v-swiss);outline-offset:2px}
.card.dv-night-market{background:linear-gradient(150deg,var(--_v-night),var(--_v-indigo));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 48%,transparent);border-radius:24px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 36%,transparent),0 22px 48px color-mix(in srgb,var(--_v-magenta) 30%,transparent)}
.card.dv-night-market .head>svg{background:color-mix(in srgb,var(--_v-cream) 9%,transparent);border:1px solid color-mix(in srgb,var(--_v-lilac) 44%,transparent);border-radius:14px;color:var(--_v-lilac);box-shadow:0 0 24px color-mix(in srgb,var(--_v-violet) 55%,transparent)}
.card.dv-night-market .head h2,.card.dv-night-market .head h3,.card.dv-night-market .head h4{background:linear-gradient(90deg,var(--_v-lilac),var(--_v-magenta));-webkit-background-clip:text;background-clip:text;color:transparent}
.card.dv-night-market .intro{color:color-mix(in srgb,var(--_v-cream) 74%,var(--_v-violet))}
.card.dv-night-market label{color:var(--_v-lilac);letter-spacing:.12em;font-size:.75rem}
.card.dv-night-market .hint,.card.dv-night-market .privacy,.card.dv-night-market .reason,.card.dv-night-market .alert .ref,.card.dv-night-market .alert .dest{color:color-mix(in srgb,var(--_v-cream) 66%,var(--_v-violet))}
.card.dv-night-market .req{color:var(--_v-pink)}
.card.dv-night-market .shell{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border-color:color-mix(in srgb,var(--_v-cream) 18%,transparent);border-radius:14px;color:var(--_v-lilac)}
.card.dv-night-market .shell.invalid{border-color:var(--_v-pink)}
.card.dv-night-market .lead,.card.dv-night-market .prefix{color:var(--_v-lilac)}
.card.dv-night-market .prefix .div{background:color-mix(in srgb,var(--_v-cream) 20%,transparent)}
.card.dv-night-market input{color:var(--_v-cream)}
.card.dv-night-market input::placeholder{color:color-mix(in srgb,var(--_v-cream) 50%,var(--_v-violet))}
.card.dv-night-market .status-zone .ok{color:var(--_v-green-soft)}
.card.dv-night-market .status-zone .warn{color:var(--_v-gold2)}
.card.dv-night-market .msg{color:var(--_v-pink-soft)}
.card.dv-night-market .submit{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));border-color:transparent;border-radius:15px;color:var(--_v-cream);box-shadow:0 14px 28px color-mix(in srgb,var(--_v-magenta) 38%,transparent)}
.card.dv-night-market .secondary{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border-color:color-mix(in srgb,var(--_v-lilac) 52%,transparent);border-radius:15px;color:var(--_v-lilac)}
.card.dv-night-market .alert{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border-color:color-mix(in srgb,var(--_v-violet) 42%,transparent);color:var(--_v-cream)}
.card.dv-night-market .alert.danger>svg,.card.dv-night-market .alert.danger h3,.card.dv-night-market .alert.danger h4,.card.dv-night-market .alert.danger h5{color:var(--_v-pink-soft)}
.card.dv-night-market .alert.warning>svg,.card.dv-night-market .alert.warning h3,.card.dv-night-market .alert.warning h4,.card.dv-night-market .alert.warning h5{color:var(--_v-gold2)}
.card.dv-night-market .alert.neutral>svg{color:var(--_v-lilac)}
.card.dv-night-market .offline-line,.card.dv-night-market .note{background:color-mix(in srgb,var(--_v-violet) 34%,var(--_v-indigo));color:var(--_v-cream)}
.card.dv-night-market .help a,.card.dv-night-market .help button.link{color:var(--_v-lilac)}
.card.dv-night-market :focus-visible:not(input),.card.dv-night-market .shell:focus-within{outline:3px solid var(--_v-lilac);outline-offset:2px}
.card.dv-deal-machine{background:var(--_v-cream2);color:var(--_v-ink);border:1px solid var(--_v-sand);border-radius:12px;padding:var(--_sp-5)}
.card.dv-deal-machine .head{padding:var(--_sp-4) var(--_sp-5);border-radius:12px;background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));color:var(--_v-cream)}
.card.dv-deal-machine .head>svg{background:var(--_v-yellow);border-radius:10px;color:var(--_v-ink)}
.card.dv-deal-machine .head h2,.card.dv-deal-machine .head h3,.card.dv-deal-machine .head h4{color:var(--_v-cream);text-transform:uppercase;font-style:italic;font-weight:900;font-size:1.25rem}
.card.dv-deal-machine .intro{margin:var(--_sp-4) 0 var(--_sp-5);color:color-mix(in srgb,var(--_v-ink) 74%,var(--_v-orange));font-weight:600}
.card.dv-deal-machine label{color:color-mix(in srgb,var(--_v-orange) 78%,var(--_v-ink));letter-spacing:.08em}
.card.dv-deal-machine .hint,.card.dv-deal-machine .privacy,.card.dv-deal-machine .reason{color:color-mix(in srgb,var(--_v-ink) 66%,var(--_v-cream2))}
.card.dv-deal-machine .field{margin-block-end:var(--_sp-5)}
.card.dv-deal-machine .shell{min-block-size:48px;background:var(--_v-paper);border-color:var(--_v-orange);border-radius:9px;color:var(--_v-orange);box-shadow:0 8px 18px color-mix(in srgb,var(--_v-orange) 22%,transparent)}
.card.dv-deal-machine .lead{color:var(--_v-orange)}
.card.dv-deal-machine .prefix{color:color-mix(in srgb,var(--_v-orange) 78%,var(--_v-ink))}
.card.dv-deal-machine .prefix .div{background:var(--_v-deal-sand)}
.card.dv-deal-machine input{color:var(--_v-ink);font-size:1.0625rem}
.card.dv-deal-machine input::placeholder{color:color-mix(in srgb,var(--_v-ink) 48%,var(--_v-cream2))}
.card.dv-deal-machine .msg{color:var(--_v-red)}
.card.dv-deal-machine .submit{min-block-size:48px;background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));border-color:transparent;border-radius:9px;color:var(--_v-cream);text-transform:uppercase;font-style:italic;letter-spacing:.05em;box-shadow:0 10px 20px color-mix(in srgb,var(--_v-orange) 34%,transparent)}
.card.dv-deal-machine .secondary{background:var(--_v-peach-soft);border-color:var(--_v-orange);border-radius:9px;color:color-mix(in srgb,var(--_v-orange) 78%,var(--_v-ink))}
.card.dv-deal-machine .alert{background:var(--_v-deal-sand);border-color:var(--_v-orange);border-radius:12px}
.card.dv-deal-machine .alert.danger{background:var(--_v-pink-tint);border-color:var(--_v-red)}
.card.dv-deal-machine .note{background:var(--_v-yellow);font-weight:900}
.card.dv-deal-machine .help a,.card.dv-deal-machine .help button.link{color:color-mix(in srgb,var(--_v-orange) 78%,var(--_v-ink))}
.card.dv-deal-machine :focus-visible:not(input),.card.dv-deal-machine .shell:focus-within{outline:3px solid var(--_v-orange);outline-offset:2px}
.card.dv-soft-clay{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border:1px solid var(--_v-clay-pale);border-radius:32px;box-shadow:0 20px 40px color-mix(in srgb,var(--_v-clay) 22%,transparent)}
.card.dv-soft-clay .head>svg{background:var(--_v-cream);border-radius:50%;color:var(--_v-clay);box-shadow:0 8px 18px color-mix(in srgb,var(--_v-clay) 24%,transparent),inset 0 6px 12px color-mix(in srgb,var(--_v-paper) 70%,transparent)}
.card.dv-soft-clay .head h2,.card.dv-soft-clay .head h3,.card.dv-soft-clay .head h4{color:var(--_v-clay-ink)}
.card.dv-soft-clay .intro{color:color-mix(in srgb,var(--_v-clay-ink) 74%,var(--_v-clay-bg))}
.card.dv-soft-clay label{color:color-mix(in srgb,var(--_v-clay) 82%,var(--_v-clay-ink));letter-spacing:.08em}
.card.dv-soft-clay .hint,.card.dv-soft-clay .privacy,.card.dv-soft-clay .reason{color:color-mix(in srgb,var(--_v-clay-ink) 66%,var(--_v-clay-bg))}
.card.dv-soft-clay .shell{background:var(--_v-paper);border-color:var(--_v-clay-pale);border-radius:999px;color:var(--_v-clay);box-shadow:inset 0 6px 14px color-mix(in srgb,var(--_v-clay-soft) 42%,transparent)}
.card.dv-soft-clay .lead{color:var(--_v-clay)}
.card.dv-soft-clay .prefix{color:color-mix(in srgb,var(--_v-clay) 82%,var(--_v-clay-ink))}
.card.dv-soft-clay .prefix .div{background:var(--_v-clay-pale)}
.card.dv-soft-clay input{color:var(--_v-clay-ink)}
.card.dv-soft-clay input::placeholder{color:color-mix(in srgb,var(--_v-clay-ink) 48%,var(--_v-clay-bg))}
.card.dv-soft-clay .msg{color:var(--_v-red)}
.card.dv-soft-clay .submit{background:var(--_v-clay-ink);border-color:transparent;border-radius:999px;color:var(--_v-clay-bg);box-shadow:0 14px 26px color-mix(in srgb,var(--_v-clay-ink) 34%,transparent)}
.card.dv-soft-clay .secondary{background:var(--_v-cream);border-color:var(--_v-clay-pale);border-radius:999px;color:var(--_v-clay)}
.card.dv-soft-clay .alert{background:linear-gradient(150deg,var(--_v-clay-cream),var(--_v-clay-pale));border:0;border-radius:24px;box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-cream) 62%,transparent)}
.card.dv-soft-clay .alert.danger{background:var(--_v-pink-tint)}
.card.dv-soft-clay .offline-line{background:var(--_v-peach-soft);color:var(--_v-clay-ink)}
.card.dv-soft-clay .note{background:var(--_v-clay-cream);color:var(--_v-clay-ink)}
.card.dv-soft-clay .help a,.card.dv-soft-clay .help button.link{color:color-mix(in srgb,var(--_v-clay) 82%,var(--_v-clay-ink))}
.card.dv-soft-clay :focus-visible:not(input),.card.dv-soft-clay .shell:focus-within{outline:3px solid var(--_v-clay-ink);outline-offset:2px}
@container bz-panel (min-width:560px){.card.dv-deal-machine{padding:var(--_sp-6)}.card.dv-loud-bazaar{border-radius:120px 120px 28px 28px}.card.dv-loud-bazaar::before{border-radius:108px 108px 20px 20px}}
@media (prefers-reduced-motion:reduce){.card.dv .submit,.card.dv .secondary{transition:none}.card.dv .submit:active:not([aria-disabled="true"]),.card.dv .secondary:active{transform:none}}
:host([motion="reduce"]) .card.dv .submit,:host([motion="reduce"]) .card.dv .secondary{transition:none}
:host([motion="reduce"]) .card.dv .submit:active:not([aria-disabled="true"]),:host([motion="reduce"]) .card.dv .secondary:active{transform:none}
@media (forced-colors:active){.card.dv,.card.dv .head,.card.dv .head>svg,.card.dv .shell,.card.dv .alert,.card.dv .offline-line,.card.dv .note{background:Canvas;color:CanvasText;border-color:CanvasText;box-shadow:none}.card.dv::before{display:none}.card.dv .head h2,.card.dv .head h3,.card.dv .head h4,.card.dv .intro,.card.dv label,.card.dv .hint,.card.dv .privacy,.card.dv .reason,.card.dv .msg,.card.dv .req,.card.dv .alert h3,.card.dv .alert h4,.card.dv .alert h5,.card.dv .alert .ref,.card.dv .alert .dest{background:none;color:CanvasText}.card.dv .lead,.card.dv .prefix,.card.dv input,.card.dv .status-zone .ok,.card.dv .status-zone .warn{color:CanvasText}.card.dv input::placeholder{color:GrayText}.card.dv .shell.invalid{border:2px solid CanvasText}.card.dv .submit,.card.dv .secondary{background:ButtonFace;color:ButtonText;border:1px solid ButtonText;box-shadow:none}.card.dv .help a,.card.dv .help button.link{color:LinkText}.card.dv :focus-visible:not(input),.card.dv .shell:focus-within{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
`;

class BzOrderLookup extends HTMLElement {
  static observedAttributes = ATTRS;
  static formAssociated = true;
  #props = {};
  #built = false;
  #touched = { order: false, phone: false };
  #shown = { order: null, phone: null };
  #pending = false;
  #prevAlertKey = null;
  #formDisabled = false;
  #internals = null;
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    try { this.#internals = this.attachInternals(); } catch { this.#internals = null; }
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
  }
  #getProp(a) {
    if (a === "variant") return this.#variant() ?? "default";
    if (a in this.#props) return this.#props[a];
    if (BOOLS.has(a)) return this.hasAttribute(a);
    if (a === "strings") return this.#strings().value;
    return this.getAttribute(a);
  }
  #setProp(a, v) {
    if (a === "strings") { this.#props[a] = v; }
    else if (BOOLS.has(a)) {
      if (v) this.setAttribute(a, ""); else this.removeAttribute(a);
      return;
    } else if (v === null || v === undefined) {
      delete this.#props[a]; this.removeAttribute(a); return;
    } else { this.#props[a] = v; this.setAttribute(a, String(v)); return; }
    if (this.isConnected) this.#render();
  }
  connectedCallback() {
    /* Credential pair never rides an outer form submission. */
    try { this.#internals?.setFormValue(null); } catch { /* older engines */ }
    this.#render();
    if (typeof IntersectionObserver === "function" && !this.#io) {
      this.#io = new IntersectionObserver((entries) => {
        const off = entries.some((e) => !e.isIntersecting) || document.hidden;
        this.shadowRoot.querySelector(".spin")?.classList.toggle("paused", off);
      });
      this.#io.observe(this);
    }
  }
  disconnectedCallback() { this.#io?.disconnect(); this.#io = null; }
  #io = null;
  attributeChangedCallback(name) {
    delete this.#props[name];
    if (name === "state") this.#pending = false;
    if (this.isConnected) this.#render();
  }
  formResetCallback() {
    if (!this.#built) return;
    this.#els.order.value = ""; this.#els.phone.value = "";
    this.#touched = { order: false, phone: false };
    this.#shown = { order: null, phone: null };
    this.#render();
  }
  formDisabledCallback(disabled) { this.#formDisabled = !!disabled; this.#render(); }
  #attr(a) {
    const v = a in this.#props ? this.#props[a] : this.getAttribute(a);
    return v === null || v === undefined ? null : String(v);
  }
  #bool(a) { return this.hasAttribute(a) || this.#props[a] === true; }
  #variant() {
    const v = this.#attr("variant");
    return DESIGN_VARIANTS.includes(v) ? v : null;
  }
  #strings() {
    if ("strings" in this.#props) {
      const v = this.#props.strings;
      return { value: v && typeof v === "object" && !Array.isArray(v) ? v : null };
    }
    const raw = this.getAttribute("strings");
    if (raw === null) return { value: null };
    try {
      const v = JSON.parse(raw);
      return { value: v && typeof v === "object" && !Array.isArray(v) ? v : null };
    } catch { return { value: null }; }
  }
  #locale() { return bzLocale(this); }
  #t(key, vars = {}) {
    const host = this.#strings().value;
    let s = null;
    if (host && typeof host[key] === "string") {
      const need = [...(STRINGS.en[key] || "").matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
      if (need.every((n) => host[key].includes(`{${n}}`))) s = host[key];
    }
    if (s === null)
      s = (this.#locale() === "bn" && BN_REVIEWED && STRINGS.bn[key]) || STRINGS.en[key] || key;
    return s.replace(/\{(\w+)\}/g, (_, n) => (n in vars ? String(vars[n]) : `{${n}}`));
  }
  #state() {
    const s = this.#attr("state");
    if (s === null || !STATES.includes(s)) return "idle";
    if (s === "rate-limited" && parseDT(this.#attr("retry-at")) === null) return "network-error";
    return s;
  }
  #minLength() {
    const n = Number(this.#attr("order-id-min-length"));
    return Number.isInteger(n) && n >= 4 && n <= 32 ? n : 4;
  }
  #validateOrder() {
    const compact = bzFold(this.#els.order.value).trim().replace(/\s+/g, "");
    if (!compact) return { code: "order_id_required", key: "orderRequired" };
    const charset = this.#attr("order-id-charset");
    const re = charset === "alnum" ? /^[A-Za-z0-9]+$/
      : charset === "digits" ? /^[0-9]+$/ : /^[A-Za-z0-9-]+$/;
    if (!re.test(compact)) return { code: "order_id_charset",
      key: charset === "alnum" ? "orderCharsetAlnum"
        : charset === "digits" ? "orderCharsetDigits" : "orderCharset" };
    if (compact.replace(/-/g, "").length < this.#minLength())
      return { code: "order_id_too_short", key: "orderTooShort" };
    let orderId = compact.toUpperCase();
    if (this.#bool("order-id-strip-hyphens")) orderId = orderId.replace(/-/g, "");
    return { ok: true, orderId };
  }
  #validatePhone() {
    const r = classifyPhone(this.#els.phone.value);
    if (r.ok) return r;
    const keys = { phone_required: "phoneRequired",
      phone_invalid_characters: "phoneInvalidCharacters",
      phone_trunk_after_country: "phoneTrunkAfterCountry",
      phone_landline_not_allowed: "phoneLandline",
      phone_ip_not_allowed: "phoneIp",
      phone_short_code: "phoneShortCode",
      phone_international_not_allowed: "phoneInternational",
      phone_bad_third_digit: "phoneBadThirdDigit",
      phone_wrong_length: r.long ? "phoneWrongLengthLong" : "phoneWrongLengthShort" };
    return { code: r.code, key: keys[r.code], count: r.count };
  }
  #build() {
    this.shadowRoot.innerHTML = `<style>${CSS}</style>
<div class="card" id="card">
<p class="note" id="fallback" lang="en" hidden></p>
<div class="head">${icon("receipt", 24)}<h2 id="heading"></h2></div>
<p class="intro" id="intro"></p>
<p class="offline-line" id="offlineLine" hidden>${icon("info-circle", 18)}<span id="offlineText"></span></p>
<div class="alert" id="alert" role="group" aria-labelledby="alertHeading" hidden>
<span id="alertIcon"></span><div>
<h3 id="alertHeading" tabindex="-1"></h3>
<p id="alertBody"></p>
<p class="ref" id="alertRef" hidden></p>
<p class="dest" id="alertDest" hidden></p>
<div class="act" id="alertAct" hidden></div>
</div></div>
<form id="form" novalidate>
<div class="field">
<label for="order" id="orderLabel"></label>
<p class="hint" id="orderHint"></p>
<div class="shell" id="orderShell" dir="ltr">
<span class="lead">${icon("receipt", 18)}</span>
<input id="order" name="order-number" type="text" inputmode="text" autocomplete="off"
 autocapitalize="characters" spellcheck="false" autocorrect="off" required aria-required="true">
</div>
<p class="msg" id="orderMsg" hidden></p>
</div>
<div class="field">
<label for="phone" id="phoneLabel"></label>
<p class="hint" id="phoneHint"></p>
<div class="shell" id="phoneShell" dir="ltr">
<span class="prefix" aria-hidden="true"><span>+880</span><span class="div"></span></span>
<input id="phone" name="mobile-number" type="tel" inputmode="tel" autocomplete="tel-national"
 spellcheck="false" autocapitalize="off" autocorrect="off" required aria-required="true">
<span class="status-zone" id="phoneStatus" aria-hidden="true"></span>
</div>
<p class="msg" id="phoneMsg" hidden></p>
<span class="vh" id="phoneOk"></span>
</div>
<div id="formRegion">
<button class="submit" id="submit" type="submit"></button>
<p class="reason" id="submitReason" hidden></p>
</div>
</form>
<p class="privacy">${icon("lock", 16)}<span id="privacy"></span></p>
<div class="help" id="help" hidden><span id="helpText"></span><span id="helpRoute"></span></div>
<slot name="help-extra"></slot>
<span class="vh" id="live" role="status" aria-live="polite"></span>
</div>`;
    const q = (id) => this.shadowRoot.getElementById(id);
    this.#els = { card: q("card"), fallback: q("fallback"), heading: q("heading"),
      intro: q("intro"), offlineLine: q("offlineLine"), offlineText: q("offlineText"),
      alert: q("alert"), alertIcon: q("alertIcon"), alertHeading: q("alertHeading"),
      alertBody: q("alertBody"), alertRef: q("alertRef"), alertDest: q("alertDest"),
      alertAct: q("alertAct"), form: q("form"), orderLabel: q("orderLabel"),
      orderHint: q("orderHint"), orderShell: q("orderShell"), order: q("order"),
      orderMsg: q("orderMsg"), phoneLabel: q("phoneLabel"), phoneHint: q("phoneHint"),
      phoneShell: q("phoneShell"), phone: q("phone"), phoneMsg: q("phoneMsg"),
      phoneStatus: q("phoneStatus"), phoneOk: q("phoneOk"), formRegion: q("formRegion"),
      submit: q("submit"), submitReason: q("submitReason"), privacy: q("privacy"),
      help: q("help"), helpText: q("helpText"), helpRoute: q("helpRoute"), live: q("live") };
    const e = this.#els;
    e.form.addEventListener("submit", (ev) => { ev.preventDefault(); this.#onSubmit(); });
    e.order.addEventListener("input", () => this.#onInput("order"));
    e.phone.addEventListener("input", () => this.#onInput("phone"));
    e.order.addEventListener("blur", () => this.#onBlur("order"));
    e.phone.addEventListener("blur", () => this.#onBlur("phone"));
    this.#built = true;
  }
  #els = null;
  #onInput(which) {
    const e = this.#els, input = e[which];
    const folded = bzFold(input.value);
    if (folded !== input.value) {
      const pos = input.selectionStart;
      input.value = folded;
      try { input.setSelectionRange(pos, pos); } catch { /* selection unsupported */ }
    }
    if (which === "phone") this.#regroupPhone();
    if (this.#shown[which]) {
      const r = which === "order" ? this.#validateOrder() : this.#validatePhone();
      this.#shown[which] = r.ok ? null : r;
    }
    this.#render();
  }
  #regroupPhone() {
    const input = this.#els.phone;
    if (!/^[0-9 ]*$/.test(input.value)) return;
    const digits = input.value.replace(/\D/g, "");
    if (digits.length > 11 || (digits && !digits.startsWith("0") && !digits.startsWith("1"))) return;
    const caretDigits = input.value.slice(0, input.selectionStart ?? 0).replace(/\D/g, "").length;
    const grouped = digits.startsWith("1") && digits.length > 4
      ? digits.slice(0, 4) + " " + digits.slice(4) : groupPhone(digits);
    if (grouped === input.value) return;
    input.value = grouped;
    let pos = 0, seen = 0;
    while (pos < grouped.length && seen < caretDigits) { if (/\d/.test(grouped[pos])) seen++; pos++; }
    try { input.setSelectionRange(pos, pos); } catch { /* selection unsupported */ }
  }
  #onBlur(which) {
    this.#touched[which] = true;
    if (which === "phone") {
      const r = this.#validatePhone();
      if (r.ok) this.#els.phone.value = groupPhone(r.national);
      this.#shown.phone = r.ok ? null : r;
    } else {
      const r = this.#validateOrder();
      this.#shown.order = r.ok ? null : r;
    }
    this.#render();
  }
  #blocked() {
    const s = this.#state();
    return this.#pending || s === "submitting" || s === "rate-limited" || s === "locked" ||
      s === "step-up-required" || this.#bool("offline") || this.#bool("disabled") || this.#formDisabled;
  }
  #onSubmit() {
    if (this.#blocked()) return;
    this.#touched = { order: true, phone: true };
    const o = this.#validateOrder(), p = this.#validatePhone();
    this.#shown.order = o.ok ? null : o;
    this.#shown.phone = p.ok ? null : p;
    this.#render();
    if (!o.ok) { this.#els.order.focus(); return; }
    if (!p.ok) { this.#els.phone.focus(); return; }
    /* Sole exit for the Class D pair: this cancelable event detail.
       Host must never log it; host confirms by setting state. */
    const ev = new CustomEvent("bz-order-lookup-submit", {
      bubbles: true, composed: true, cancelable: true,
      detail: { orderId: o.orderId, phone: p.canonical },
    });
    if (this.dispatchEvent(ev)) { this.#pending = true; this.#render(); }
  }
  #emit(name, detail) {
    this.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true, detail }));
  }
  #supportRoute(promoted) {
    const href = this.#attr("support-href");
    const label = esc(this.#t("support"));
    if (href !== null && validUrl(href))
      return promoted
        ? `<a class="secondary" href="${esc(href)}" style="display:inline-flex;align-items:center;text-decoration:none">${label}</a>`
        : `<a href="${esc(href)}">${label}</a>`;
    if (this.#bool("support-action"))
      return `<button type="button" class="${promoted ? "secondary" : "link"}" data-act="support">${label}</button>`;
    return "";
  }
  #render() {
    if (!this.#built) this.#build();
    const e = this.#els, locale = this.#locale(), state = this.#state();
    const dv = this.#variant();
    e.card.dataset.variant = dv ?? "default";
    e.card.className = "card" + (dv ? ` dv dv-${dv}` : "");
    const bnFallback = locale === "bn" && !BN_REVIEWED;
    e.card.lang = bnFallback ? "en" : locale;
    e.fallback.hidden = !bnFallback;
    if (bnFallback) e.fallback.textContent = this.#t("fallbackNote");
    const lvl = [2, 3, 4].includes(Number(this.#attr("heading-level")))
      ? Number(this.#attr("heading-level")) : 2;
    if (e.heading.tagName !== "H" + lvl) {
      const h = document.createElement("h" + lvl);
      h.id = "heading"; h.textContent = e.heading.textContent;
      e.heading.replaceWith(h); e.heading = h;
    }
    e.heading.textContent = this.#t("heading");
    e.intro.textContent = this.#t("intro");
    const shape = this.#attr("order-id-shape");
    e.orderHint.textContent = shape
      ? this.#t("orderHintShape", { shape }) : this.#t("orderHint");
    e.order.placeholder = shape || "";
    e.phoneHint.textContent = this.#t("phoneHint");
    e.phone.placeholder = this.#t("phonePlaceholder");
    const req = `<span class="req" aria-hidden="true">*</span>` +
      `<span class="vh"> (${esc(this.#t("requiredNote"))})</span>`;
    e.orderLabel.innerHTML = esc(this.#t("orderLabel")) + req;
    e.phoneLabel.innerHTML = esc(this.#t("phoneLabel")) + req;
    e.privacy.textContent = this.#t("privacy");

    const offline = this.#bool("offline");
    e.offlineLine.hidden = !offline;
    if (offline) e.offlineText.textContent = this.#t("offlineLine");

    /* Alert: one region, content keyed only by host state. The
       not-matched render is identical for every credential cause. */
    const error = this.#attr("error");
    let alert = null;
    if (error !== null) alert = { key: "error", tone: "danger", icon: "error-cross",
      heading: this.#t("errorHeading"), body: this.#t("errorBody") };
    else if (state === "not-matched") alert = { key: state, tone: "danger", icon: "error-cross",
      heading: this.#t("notMatchedHeading"), body: this.#t("notMatchedBody") };
    else if (state === "rate-limited") {
      const time = fmtDT(parseDT(this.#attr("retry-at")));
      alert = { key: state, tone: "warning", icon: "warning-triangle",
        heading: this.#t("rateLimitedHeading"),
        body: this.#t("rateLimitedBody", { time }) + " " + this.#t("zoneNote") + "." };
    } else if (state === "locked") alert = { key: state, tone: "danger", icon: "lock",
      heading: this.#t("lockedHeading"), body: this.#t("lockedBody") };
    else if (state === "network-error") alert = { key: state, tone: "neutral", icon: "info-circle",
      heading: this.#t("networkHeading"), body: this.#t("networkBody") };
    else if (state === "step-up-required") alert = { key: state, tone: "neutral", icon: "lock",
      heading: this.#t("stepUpHeading"), body: this.#t("stepUpBody") };

    const alertKey = alert ? alert.key + "|" + alert.heading + "|" + alert.body : null;
    e.alert.hidden = !alert;
    if (alert) {
      e.alert.className = "alert " + alert.tone;
      e.alertIcon.innerHTML = icon(alert.icon, 20);
      const ah = "H" + Math.min(lvl + 1, 6);
      if (e.alertHeading.tagName !== ah) {
        const h = document.createElement(ah.toLowerCase());
        h.id = "alertHeading"; h.tabIndex = -1;
        e.alertHeading.replaceWith(h); e.alertHeading = h;
        e.alert.setAttribute("aria-labelledby", "alertHeading");
      }
      e.alertHeading.textContent = alert.heading;
      e.alertBody.textContent = alert.body;
      const ref = this.#attr("reference");
      e.alertRef.hidden = !(ref && (state === "not-matched" || error !== null));
      if (!e.alertRef.hidden)
        e.alertRef.innerHTML = esc(this.#t("reference", { reference: ref }));
      const dest = this.#attr("masked-destination");
      e.alertDest.hidden = !(dest && state === "step-up-required");
      if (!e.alertDest.hidden)
        e.alertDest.innerHTML = `<bdi dir="ltr">${esc(this.#t("stepUpDestination", { destination: dest }))}</bdi>`;
      let act = "";
      if (state === "step-up-required")
        act = `<button type="button" class="secondary" data-act="step-up">${icon("lock", 16)}<span>${esc(this.#t("sendCode"))}</span></button>`;
      else if (state === "locked") act = this.#supportRoute(true);
      e.alertAct.hidden = !act;
      /* Rewriting identical HTML would replace a focused button and
         drop focus on every blur-triggered render. */
      if (e.alertAct.dataset.html !== act) {
        e.alertAct.dataset.html = act;
        e.alertAct.innerHTML = act;
        const btn = e.alertAct.querySelector("[data-act]");
        if (btn) btn.addEventListener("click", () => {
          if (btn.dataset.act === "step-up")
            this.#emit("bz-order-lookup-step-up", { source: "lookup" });
          else this.#emit("bz-order-lookup-request", { kind: "support" });
        });
      }
      if (this.#prevAlertKey !== null && this.#prevAlertKey !== alertKey)
        e.alertHeading.focus();
    }
    this.#prevAlertKey = alertKey ?? "";

    const submitting = state === "submitting" || this.#pending;
    const disabled = this.#bool("disabled") || this.#formDisabled;
    const readonly = submitting || state === "step-up-required";
    for (const [which, input, shell, msg] of [
      ["order", e.order, e.orderShell, e.orderMsg],
      ["phone", e.phone, e.phoneShell, e.phoneMsg]]) {
      const shown = this.#shown[which];
      input.readOnly = readonly;
      input.disabled = disabled;
      input.setAttribute("aria-describedby",
        (which === "order" ? "orderHint" : "phoneHint phoneOk") + (shown ? " " + msg.id : ""));
      if (shown) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
      shell.classList.toggle("invalid", !!shown);
      msg.hidden = !shown;
      if (shown) {
        const label = this.#t(which === "order" ? "orderLabel" : "phoneLabel");
        msg.innerHTML = icon("error-cross", 16) +
          `<span>${esc(this.#t(shown.key, { label, count: shown.count ?? "" }))}</span>`;
      }
    }
    const phoneOk = this.#touched.phone && !this.#shown.phone &&
      classifyPhone(e.phone.value).ok;
    e.phoneStatus.innerHTML = phoneOk ? `<span class="ok">${icon("check-disc", 18)}</span>` : "";
    e.phoneOk.textContent = phoneOk ? this.#t("phoneFormatOk") : "";

    e.formRegion.setAttribute("aria-busy", submitting ? "true" : "false");
    const reason = state === "rate-limited"
      ? this.#t("rateLimitedReason", { time: fmtDT(parseDT(this.#attr("retry-at"))) })
      : disabled ? (this.#attr("disabled-reason") || this.#t("disabledReasonFallback"))
      : offline ? this.#t("offlineReason") : null;
    const submitBlocked = this.#blocked();
    e.submit.setAttribute("aria-disabled", submitBlocked ? "true" : "false");
    if (reason) e.submit.setAttribute("aria-describedby", "submitReason");
    else e.submit.removeAttribute("aria-describedby");
    e.submit.innerHTML = submitting
      ? `<span class="spin">${icon("spinner-arc", 18)}</span><span>${esc(this.#t("submit"))}</span>`
      : esc(this.#t("submit"));
    e.submitReason.hidden = !reason;
    if (reason) e.submitReason.textContent = reason;
    const liveText = submitting
      ? this.#t("submitting") + (this.#bool("slow") ? ". " + this.#t("slow") : "") : "";
    if (e.live.textContent !== liveText) e.live.textContent = liveText;

    const route = state === "locked" ? "" : this.#supportRoute(false);
    e.help.hidden = !route;
    if (route) {
      e.helpText.textContent = this.#t("helpText");
      if (e.helpRoute.dataset.html !== route) {
        e.helpRoute.dataset.html = route;
        e.helpRoute.innerHTML = route;
        const btn = e.helpRoute.querySelector("[data-act='support']");
        if (btn) btn.addEventListener("click", () =>
          this.#emit("bz-order-lookup-request", { kind: "support" }));
      }
    }
  }
}
if (!customElements.get("bz-order-lookup")) {
  customElements.define("bz-order-lookup", BzOrderLookup);
}
