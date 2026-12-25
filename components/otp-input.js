/**
 * bz-otp-input — risk-based one-time-code entry (verification panel
 * deferred; this file is the otp part of component-otp-verification.md).
 * Closed purposes only: absent/invalid purpose or length (required,
 * 4-8, no default) renders unavailable with no boxes. Cooldown, expiry
 * and attempts are host facts (server instants, host-counted attempts);
 * nothing is invented, decremented or started at mount/click. The code
 * is Class D: memory only, never reflected to an attribute, never
 * logged/persisted, no value attribute or getter. bz-otp-change carries
 * length only; the code leaves once per completion in bz-otp-complete
 * and once per explicit/permitted submit in bz-verification-submit
 * (both never-log). Auto-submit is host opt-in and banned for
 * sensitive-change and payout-change. Bangla unreviewed (audit B-01):
 * bn renders labelled English fallback, lang="en". Zero emoji; every
 * glyph is a custom inline SVG icon by key. No network, no storage.
 */
const BN_REVIEWED = false;
const PURPOSES = ["phone-login","checkout-step-up","guest-order-access","sensitive-change","payout-change"];
const AUTO_OK = ["phone-login","checkout-step-up","guest-order-access"];
/* bz-strings:begin */
const STRINGS = { en: {
label:"Verification code",digit:"Digit {i} of {total}",entered:"{filled} of {length} digits entered",
unavailableH:"Verification is not available right now",
unavailable:"This check cannot be shown right now. Continue with one of the options provided by the shop, or try again later.",
bnFallback:"Bangla translation is in review; showing English.",
hLogin:"Enter your sign-in code",hStep:"One extra check for this order",hGuest:"Confirm it is you",
hSensitive:"Confirm this change",hPayout:"Confirm your payout change",
pDest:"We sent a {length}-digit code to {destination}. {action}",
pNoDest:"Enter the {length}-digit code. {action}",
aLogin:"Enter it to sign in.",aStep:"Enter it to continue with this order.",
aGuest:"Enter it to make changes to this order.",aSensitive:"Enter it to confirm this change.",
aPayout:"Enter it to confirm where your payouts go.",
bySms:"by SMS",byVoice:"by voice call",byEmail:"by email",
sender:"The message comes from {sender}. It may take a minute to arrive.",
rHigh:"Orders of this value need one extra check.",
rDevice:"This device is new to your account, so we need one extra check.",
rUnusual:"We need one extra check before continuing.",
rSensitive:"This change affects your account security, so we need one extra check.",
neverShare:"Never share this code with anyone. We will never ask for it by phone, message, or email.",
verify:"Verify code",verifySensitive:"Confirm change",verifyPayout:"Confirm payout change",
verifying:"Verifying",enterAll:"Enter all {length} digits",
resend:"Resend code",resendWait:"Resend available in {wait}",resendReady:"You can request a new code now.",
sendsOut:"No more codes can be sent to this number right now.",
newCode:"A new code was sent. Earlier codes no longer work.",
expiresAt:"Code expires at {time}",expiresIn:"Code expires in {wait}",
attempts:"{remaining} of {max} attempts left",attempt1:"1 attempt left.",
attempt1Wait:"1 attempt left. After that, you will need to wait before trying again.",
show:"Show code",hide:"Hide code",successH:"Code accepted",success:"Your code was accepted.",
eIncomplete:"Enter all {length} digits of the code.",
eWrong:"That code does not match. Check the newest message and try again.",
eSuperseded:"That is an older code. Enter the code from the newest message.",
eExpired:"That code has expired. Request a new code.",
eLockedAt:"Too many incorrect codes. Try again after {time}.",
eLocked:"Too many incorrect codes. Use one of the options below to continue.",
eRateAt:"Too many codes requested. Try again after {time}.",
eRate:"Too many codes requested. Wait a while before requesting another.",
eSendFailed:"We could not send the code. Check the number and try again.",
eChannel:"We cannot send by {channel} right now.",
eDest:"Codes cannot be sent to this number. Use a mobile number that can receive {channel}.",
eAmbiguous:"That paste contains more than one possible code. Type the code or paste only the code.",
eTooLong:"That looks longer than a {length}-digit code. Paste only the code.",
eUnknown:"We could not check the code just now. Your code is still entered; try verifying again.",
expiredSay:"That code has expired. Request a new code.",successSay:"Code accepted." },
/* Draft Bangla, speaker review required; never renders while
   BN_REVIEWED is false (labelled English fallback instead). */
bn: {
label:"যাচাইকরণ কোড",digit:"{total}টির মধ্যে {i} নম্বর সংখ্যা",
entered:"{length}টি সংখ্যার মধ্যে {filled}টি দেওয়া হয়েছে",unavailableH:"যাচাইকরণ এখন পাওয়া যাচ্ছে না",
unavailable:"এই যাচাই এখন দেখানো যাচ্ছে না। দোকানের দেওয়া বিকল্পগুলোর একটি দিয়ে এগিয়ে যান, অথবা পরে আবার চেষ্টা করুন।",bnFallback:"বাংলা অনুবাদ পর্যালোচনায় আছে; ইংরেজি দেখানো হচ্ছে।",
hLogin:"আপনার সাইন-ইন কোড দিন",hStep:"এই অর্ডারের জন্য আরেকটি যাচাই",
hGuest:"নিশ্চিত করুন এটি আপনিই",hSensitive:"এই পরিবর্তন নিশ্চিত করুন",
hPayout:"আপনার পেআউট পরিবর্তন নিশ্চিত করুন",pDest:"আমরা {destination}-এ {length} সংখ্যার একটি কোড পাঠিয়েছি। {action}",
pNoDest:"{length} সংখ্যার কোডটি দিন। {action}",aLogin:"সাইন ইন করতে এটি দিন।",
aStep:"এই অর্ডার নিয়ে এগিয়ে যেতে এটি দিন।",aGuest:"এই অর্ডারে পরিবর্তন করতে এটি দিন।",
aSensitive:"এই পরিবর্তন নিশ্চিত করতে এটি দিন।",aPayout:"আপনার পেআউট কোথায় যাবে তা নিশ্চিত করতে এটি দিন।",
bySms:"এসএমএসে",byVoice:"ভয়েস কলে",
byEmail:"ইমেইলে",sender:"বার্তাটি {sender} থেকে আসে। পৌঁছাতে এক মিনিট লাগতে পারে।",
rHigh:"এই মূল্যের অর্ডারে আরেকটি যাচাই লাগে।",rDevice:"এই ডিভাইসটি আপনার অ্যাকাউন্টে নতুন, তাই আরেকটি যাচাই লাগবে।",
rUnusual:"এগিয়ে যাওয়ার আগে আরেকটি যাচাই লাগবে।",rSensitive:"এই পরিবর্তন আপনার অ্যাকাউন্টের নিরাপত্তায় প্রভাব ফেলে, তাই আরেকটি যাচাই লাগবে।",
neverShare:"এই কোড কারো সঙ্গে ভাগ করবেন না। আমরা ফোন, বার্তা বা ইমেইলে কখনো এটি চাইব না।",verify:"কোড যাচাই করুন",
verifySensitive:"পরিবর্তন নিশ্চিত করুন",verifyPayout:"পেআউট পরিবর্তন নিশ্চিত করুন",
verifying:"যাচাই করা হচ্ছে",enterAll:"সব {length}টি সংখ্যা দিন",
resend:"কোড আবার পাঠান",resendWait:"{wait} পরে আবার পাঠানো যাবে",
resendReady:"এখন নতুন কোড চাইতে পারেন।",sendsOut:"এই নম্বরে এখন আর কোড পাঠানো যাবে না।",
newCode:"নতুন কোড পাঠানো হয়েছে। আগের কোড আর কাজ করবে না।",expiresAt:"কোডের মেয়াদ শেষ হবে {time}",
expiresIn:"কোডের মেয়াদ শেষ হতে বাকি {wait}",attempts:"{max}টি চেষ্টার মধ্যে {remaining}টি বাকি",
attempt1:"1টি চেষ্টা বাকি।",attempt1Wait:"1টি চেষ্টা বাকি। এরপর আবার চেষ্টা করার আগে অপেক্ষা করতে হবে।",
show:"কোড দেখান",hide:"কোড লুকান",
successH:"যাচাই হয়েছে",success:"আপনার কোড গৃহীত হয়েছে।",
eIncomplete:"কোডের সব {length}টি সংখ্যা দিন।",eWrong:"কোডটি মেলেনি। সবচেয়ে নতুন বার্তা দেখে আবার চেষ্টা করুন।",
eSuperseded:"এটি পুরোনো কোড। সবচেয়ে নতুন বার্তার কোডটি দিন।",eExpired:"কোডটির মেয়াদ শেষ হয়েছে। নতুন কোড চান।",
eLockedAt:"অনেকবার ভুল কোড দেওয়া হয়েছে। {time}-এর পরে আবার চেষ্টা করুন।",eLocked:"অনেকবার ভুল কোড দেওয়া হয়েছে। এগিয়ে যেতে নিচের বিকল্পগুলোর একটি ব্যবহার করুন।",
eRateAt:"অনেকবার কোড চাওয়া হয়েছে। {time}-এর পরে আবার চেষ্টা করুন।",eRate:"অনেকবার কোড চাওয়া হয়েছে। আরেকটি চাওয়ার আগে কিছুক্ষণ অপেক্ষা করুন।",
eSendFailed:"কোড পাঠানো যায়নি। নম্বরটি দেখে আবার চেষ্টা করুন।",eChannel:"এখন {channel} দিয়ে পাঠানো যাচ্ছে না।",
eDest:"এই নম্বরে কোড পাঠানো যাবে না। {channel} পেতে পারে এমন মোবাইল নম্বর ব্যবহার করুন।",eAmbiguous:"এই পেস্টে একাধিক সম্ভাব্য কোড আছে। কোডটি টাইপ করুন অথবা শুধু কোডটি পেস্ট করুন।",
eTooLong:"এটি {length} সংখ্যার কোডের চেয়ে লম্বা মনে হচ্ছে। শুধু কোডটি পেস্ট করুন।",eUnknown:"এখন কোডটি যাচাই করা যায়নি। আপনার কোড দেওয়াই আছে; আবার যাচাই করে দেখুন।",
expiredSay:"কোডটির মেয়াদ শেষ হয়েছে। নতুন কোড চান।",successSay:"যাচাই হয়েছে।" } };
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
const ICONS={
"shield-check":'<path d="M12 3.6l6.8 2.4v6c0 4.6-2.9 7.6-6.8 9.2C8.1 19.6 5.2 16.6 5.2 12V6Z"/><path d="M9 12.2l2.2 2.2 4-4.4"/>',
lock:'<rect x="5" y="10.6" width="14" height="9.8" rx="2.6"/><path d="M8.4 10.6V7.8a3.6 3.6 0 0 1 7.2 0v2.8"/><circle cx="12" cy="15.4" r="1.5" fill="currentColor" stroke="none"/>',
clock:'<circle cx="12" cy="12" r="8.4"/><path d="M12 7.4V12l3.4 2"/>',
refresh:'<path d="M19 12a7 7 0 1 1-2-5"/><path d="M16 3.5h4.5V8"/>',
eye:'<path d="M3.5 12c2.5-4.5 5.5-6.5 8.5-6.5s6 2 8.5 6.5c-2.5 4.5-5.5 6.5-8.5 6.5s-6-2-8.5-6.5Z"/><circle cx="12" cy="12" r="2.8"/>',
"eye-off":'<path d="M7.8 6.3c4.8-.4 9.2 1.8 12.7 5.7-.8 1.9-1.6 3.4-2.3 4.7"/><path d="M16.3 17.8c-1.4.5-2.8.7-4.3.7S6 16.5 3.5 12c.6-1.9 1.4-3.4 2.4-4.6"/><path d="M4.5 4.5l15 15"/>',
"check-disc":'<circle cx="12" cy="12" r="8.4"/><path d="M8.2 12.4l2.6 2.6 5-5.4"/>',
"error-cross":'<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
"warning-triangle":'<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
"info-circle":'<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
generic:'<path d="M7.5 3.9h9a3.6 3.6 0 0 1 3.6 3.6v9a3.6 3.6 0 0 1-3.6 3.6h-9a3.6 3.6 0 0 1-3.6-3.6v-9a3.6 3.6 0 0 1 3.6-3.6Z" stroke-dasharray="3.4 2.6"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>'};
const icon=(k,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[k]||ICONS.generic}</svg>`;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
/* Alias block generated from the canonical token table (seat 85 s2.4):
   light var() fallbacks, dark media, explicit theme blocks. */
const TOK=[["surface","FFFDF7","1E1C1A"],["surface-muted","F0E7D3","272421"],["surface-inset","EAE0C9","0F0E0C"],["text","1D2A23","F7ECDE"],["text-muted","4C5A50","CDBFAC"],["border","D9CFB8","4B463F"],["border-strong","776F5C","958A7A"],["primary","09555B","1DA3C2"],["primary-soft","DCEEE9","1E3438"],["primary-text","06444A","41CBEB"],["on-primary","FFFFFF","04262B"],["success","3F822C","81F135"],["warning-text","7A4703","FFBD54"],["danger","B3261E","ED412B"],["danger-text","9C1F18","FF8E80"],["danger-tint","F9E3DE","4E251E"],["info-text","06444A","D1DCFF"],["focus-inner","FFFFFF","0D1114"],["focus-ring","063F4A","A2D8FF"]];
const al=(i,v)=>TOK.map(t=>`--_${t[0]}:${v?`var(--bz-${t[0]},#${t[i]})`:"#"+t[i]};`).join("");
const CSS=`:host{${al(1,1)}--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;--_radius-sm:var(--bz-radius-sm,8px);--_radius-lg:var(--bz-radius-lg,16px);--_duration-1:var(--bz-duration-1,120ms);--_duration-2:var(--bz-duration-2,180ms);--_ease-standard:var(--bz-ease-standard,cubic-bezier(0.4,0,0.2,1));--_ease-enter:var(--bz-ease-enter,cubic-bezier(0.2,0,0,1));--_sp-1:var(--bz-space-1,0.125rem);--_sp-2:var(--bz-space-2,0.25rem);--_sp-3:var(--bz-space-3,0.375rem);--_sp-4:var(--bz-space-4,0.5rem);--_sp-5:var(--bz-space-5,0.75rem);--_sp-6:var(--bz-space-6,1rem);--_sp-7:var(--bz-space-7,1.25rem);--_z-base:var(--bz-z-base,0);display:block;container-type:inline-size;container-name:bz-panel;color-scheme:light;font-family:var(--_font);color:var(--_text)}
@media(prefers-color-scheme:dark){:host{${al(2,1)}color-scheme:dark}}
:host([theme="dark"]){${al(2,0)}color-scheme:dark}:host([theme="light"]){${al(1,0)}color-scheme:light}
*{box-sizing:border-box}[hidden]{display:none!important}
.wrap{max-inline-size:480px}
.head{display:flex;align-items:center;gap:calc(var(--_sp-4) + var(--_sp-1));margin:0;font-size:1.25rem;font-weight:700;line-height:1.3}
.head svg{flex:none;color:var(--_primary-text)}
.purpose{margin:var(--_sp-4) 0 0;font-size:0.9375rem;line-height:1.5}
.dest{margin:var(--_sp-5) 0 0;font-size:0.9375rem;font-weight:600;font-variant-numeric:tabular-nums}
.dest .chan{font-size:0.875rem;font-weight:400;color:var(--_text-muted)}
.reason{display:flex;gap:var(--_sp-3);align-items:flex-start;margin:var(--_sp-4) 0 0;font-size:0.875rem;line-height:1.45;color:var(--_text-muted)}
.reason svg{flex:none;margin-block-start:calc(var(--_sp-1)/2);color:var(--_info-text)}
.bn{margin:var(--_sp-4) 0 0;font-size:0.8125rem;color:var(--_text-muted)}
.labrow{display:flex;align-items:center;justify-content:space-between;gap:var(--_sp-4);margin-block-start:var(--_sp-7)}
label.lab{font-size:0.875rem;font-weight:600;line-height:1.4}
.eye{flex:none;display:grid;place-items:center;width:44px;height:44px;border:0;border-radius:50%;background:none;color:var(--_primary-text);cursor:pointer}
.hint{margin:var(--_sp-3) 0 0;font-size:0.8125rem;line-height:1.45;color:var(--_text-muted)}
.boxes{display:flex;gap:var(--_sp-2);flex-wrap:wrap;margin-block-start:var(--_sp-3);padding:var(--_sp-1)}
@container bz-panel (min-width:360px){.boxes{gap:var(--_sp-4)}}
.boxes input{width:clamp(44px,12cqi,56px);min-block-size:56px;padding:0;text-align:center;font:inherit;font-size:1.25rem;font-weight:600;line-height:1.2;letter-spacing:0;font-variant-numeric:tabular-nums slashed-zero;color:var(--_text);background:var(--_surface);border:1.5px solid var(--_border-strong);border-radius:var(--_radius-sm);caret-color:var(--_primary);transition:border-color var(--_duration-1) var(--_ease-standard),background-color var(--_duration-1) var(--_ease-standard)}
.boxes input.filled{border-color:var(--_primary);background:var(--_primary-soft)}
@media(hover:hover){.boxes input:hover:not(:disabled){border-color:var(--_text-muted)}}
.boxes input:focus{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner);border-color:var(--_primary);position:relative;z-index:calc(var(--_z-base) + 2)}
.boxes input[aria-invalid="true"]{border-color:var(--_danger);box-shadow:inset 0 0 0 1px var(--_danger);background:var(--_danger-tint)}
.boxes input[readonly]{background:var(--_surface-inset)}
.boxes input:disabled{background:var(--_surface-muted);border-color:var(--_border);color:var(--_text-muted)}
.boxes.masked input{-webkit-text-security:disc}
.msg{display:flex;gap:var(--_sp-3);align-items:flex-start;margin:var(--_sp-3) 0 0;font-size:0.875rem;font-weight:500;line-height:1.45;animation:bzin var(--_duration-2) var(--_ease-enter)}
.msg svg{flex:none;margin-block-start:calc(var(--_sp-1)/2)}.msg.err{color:var(--_danger-text)}.msg.warn{color:var(--_warning-text)}
@keyframes bzin{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
.meta{min-block-size:20px;margin:var(--_sp-4) 0 0;font-size:0.8125rem;line-height:1.45;color:var(--_text-muted);font-variant-numeric:tabular-nums}
.meta p{margin:0}.meta .near,.meta .last{display:flex;gap:var(--_sp-3);align-items:center;color:var(--_warning-text)}
.meta svg{flex:none}
.verify{display:flex;align-items:center;justify-content:center;gap:var(--_sp-4);width:100%;min-height:max(56px,3.5rem);margin-block-start:var(--_sp-6);padding:var(--_sp-4) var(--_sp-6);border:0;border-radius:var(--_radius-sm);background:var(--_primary);color:var(--_on-primary);font:inherit;font-size:1rem;font-weight:700;cursor:pointer}
.verify[aria-disabled="true"]{background:var(--_primary-soft);color:var(--_text-muted);cursor:not-allowed}
.resendrow{display:flex;flex-wrap:wrap;align-items:center;gap:var(--_sp-2) var(--_sp-5);margin-block-start:var(--_sp-5);font-size:0.875rem;line-height:1.45}
.link{display:inline-flex;align-items:center;gap:var(--_sp-3);min-height:44px;padding:var(--_sp-3) var(--_sp-4);border:0;background:none;color:var(--_primary-text);font:inherit;font-size:0.875rem;font-weight:600;cursor:pointer}
.link[aria-disabled="true"]{color:var(--_text-muted);cursor:not-allowed}
button:focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.never{display:flex;gap:var(--_sp-3);align-items:flex-start;margin-block-start:var(--_sp-6);padding-block-start:var(--_sp-6);border-block-start:1px solid var(--_border);font-size:0.8125rem;line-height:1.45;color:var(--_text-muted)}
.never svg{flex:none;margin-block-start:calc(var(--_sp-1)/2)}
.panel{border:1px solid var(--_border);border-radius:var(--_radius-lg);background:var(--_surface);padding:var(--_sp-7)}
.panel .ic{color:var(--_info-text)}.panel.ok .ic{color:var(--_success)}
.panel p{margin:var(--_sp-4) 0 0;font-size:0.9375rem;line-height:1.5}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
::slotted(*){display:block;margin-block-start:var(--_sp-5)}
@media(prefers-reduced-motion:reduce){:host{--_duration-1:0ms;--_duration-2:0ms}.msg{animation:none}.boxes input{transition:none}}
:host([motion="reduce"]){--_duration-1:0ms;--_duration-2:0ms}:host([motion="reduce"]) .msg{animation:none}
@media(forced-colors:active){.boxes input,.panel{background:Canvas;color:CanvasText;border-color:CanvasText}.boxes input.filled{border-width:2px}.boxes input[aria-invalid="true"]{border:2px solid CanvasText;box-shadow:none}.boxes input:disabled{color:GrayText;border-color:GrayText}.boxes input:focus,button:focus-visible{outline:3px solid Highlight;box-shadow:none}.verify{background:ButtonFace;color:ButtonText;border:1px solid ButtonText}.msg,.meta,.hint,.never,.reason,.bn,.dest .chan{color:CanvasText}.never{border-block-start-color:CanvasText}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
`;
const ATTRS="purpose length label hint name disabled readonly masked auto-submit error-code status destination-label channel sender-label reason-code sent-at expires-at resend-available-at server-now attempts-remaining attempts-max attempts-consequence sends-remaining locked-until retry-at resend-pending heading-level locale numerals motion theme".split(" ");
const BOOLS=new Set("disabled readonly masked auto-submit resend-pending attempts-consequence".split(" "));
const ERRORS=["otp_incomplete","otp_wrong","otp_superseded","otp_expired","otp_locked","otp_rate_limited","otp_send_failed","otp_channel_unavailable","otp_destination_invalid","otp_ambiguous_paste","otp_paste_too_long","unknown_check_failed"];
const camel=a=>a.replace(/-([a-z])/g,(_,c)=>c.toUpperCase());
class BzOtpInput extends HTMLElement{
static formAssociated=true;
static get observedAttributes(){return ATTRS}
constructor(){super();this.attachShadow({mode:"open"});
try{this._internals=this.attachInternals()}catch{this._internals=null}
this._d=[];this._built=false;this._strings=null;this._errorParams=null;
this._localErr=null;this._revealed=false;this._remask=0;this._tick=0;
this._anchor=null;this._prevExpired=false;this._prevErr=null;this._prevSent=null;
this._submittedKey=null;this._roving=0;this._formDisabled=false;this._announcedResend=false;
for(const p of[...ATTRS.map(camel),"strings","errorParams"])
if(Object.prototype.hasOwnProperty.call(this,p)){const v=this[p];delete this[p];this[p]=v}}
connectedCallback(){if(!this._built)this._build();this._render()}
disconnectedCallback(){this._clearDigits();clearTimeout(this._remask);clearInterval(this._tick);this._tick=0}
attributeChangedCallback(n,_o,v){
if(n==="server-now"||n==="expires-at"||n==="resend-available-at")this._anchor=null;
if(n==="sent-at"&&v!==this._prevSent){this._submittedKey=null;this._announcedResend=false}
if(n==="status"&&(v==="success"||v==="expired"||v==="locked"))this._clearDigits();
if(n==="error-code"&&v==="otp_superseded")this._clearDigits();
if(n==="error-code"&&v==="otp_expired")this._clearDigits();
if(n==="length")this._d=this._d.slice(0,this._len()||0);
if(this._built)this._render()}
formResetCallback(){this._clearDigits();if(this._built)this._render()}
formDisabledCallback(d){this._formDisabled=!!d;if(this._built)this._render()}
get strings(){return this._strings}
set strings(v){this._strings=v&&typeof v==="object"?v:null;if(this._built)this._render()}
get errorParams(){return this._errorParams}
set errorParams(v){this._errorParams=v&&typeof v==="object"?v:null;if(this._built)this._render()}
clear(){const had=this.shadowRoot.contains(this.shadowRoot.activeElement);
this._clearDigits();this._localErr=null;this._submittedKey=null;
if(this._built)this._render();
if(had)this._inputs()[0]?.focus()}
focus(){const ins=this._inputs();if(!ins.length)return;
const i=this._d.findIndex(d=>!d);(ins[i<0?ins.length-1:i]).focus()}
g(a){return this.getAttribute(a)}has(a){return this.hasAttribute(a)}
_e(a,l,d){const v=this.g(a);return l.includes(v)?v:d}
_i(a){const v=this.g(a);return v!==null&&/^(0|[1-9]\d*)$/.test(v)&&Number.isSafeInteger(+v)?+v:null}
_len(){const n=this._i("length");return n!==null&&n>=4&&n<=8?n:null}
_purpose(){return this._e("purpose",PURPOSES,null)}
_status(){const v=this.g("status");
return v===null?"awaiting-code":this._e("status",["awaiting-code","verifying","success","expired","locked","unavailable"],"unavailable")}
_t(k,vars={}){let tpl=STRINGS.en[k]||k;const o=this._strings?.[k];
if(typeof o==="string"&&o.trim()){const ph=s=>[...s.matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort().join(",");
if(ph(o)===ph(tpl))tpl=o}
return tpl.replace(/\{(\w+)\}/g,(_,x)=>vars[x]??"")}
_instant(a){const v=this.g(a);
if(!v||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})$/.test(v))return null;
const t=Date.parse(v);return Number.isNaN(t)?null:t}
_now(){const sn=this._instant("server-now");
if(sn===null)return Date.now();
if(!this._anchor||this._anchor.sn!==sn)this._anchor={sn,mono:performance.now()};
return sn+(performance.now()-this._anchor.mono)}
_time(ms){const p=Object.fromEntries(new Intl.DateTimeFormat("en-GB",
{timeZone:"Asia/Dhaka",hour:"numeric",minute:"2-digit",hour12:true})
.formatToParts(new Date(ms)).map(x=>[x.type,x.value]));
return `${p.hour}:${p.minute} ${p.dayPeriod.toLowerCase()} (Asia/Dhaka)`}
_wait(ms){const s=Math.max(0,Math.ceil(ms/1000));
return s<60?`${s} second${s===1?"":"s"}`:`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`}
_expired(){return this._status()==="expired"||this.g("error-code")==="otp_expired"||
(this._instant("expires-at")!==null&&this._now()>=this._instant("expires-at"))}
_locked(){return this._status()==="locked"||this.g("error-code")==="otp_locked"}
_filled(){return this._d.filter(Boolean).length}
_complete(){const n=this._len();return n!==null&&this._filled()===n}
_inputs(){return[...this.shadowRoot.querySelectorAll(".boxes input")]}
_clearDigits(){this._d=this._d.map(()=>"");
for(const i of this._inputs()){i.value="";i.classList.remove("filled")}
this._syncForm()}
_syncForm(){try{this._internals?.setFormValue(this._complete()?this._d.join(""):"")}catch{}}
_build(){this._built=true;
this.shadowRoot.innerHTML=`<style>${CSS}</style><div class="wrap" id="wrap">
<div id="main"></div><p class="sr" role="status" aria-live="polite" id="lv"></p>
<p class="sr" role="alert" id="al"></p></div>`;
this.$={};for(const el of this.shadowRoot.querySelectorAll("[id]"))this.$[el.id]=el}
_say(text,assertive){const el=assertive?this.$.al:this.$.lv;
el.textContent="";requestAnimationFrame(()=>{el.textContent=text})}
_emitChange(wasComplete){const n=this._len();
this.dispatchEvent(new CustomEvent("bz-otp-change",{bubbles:true,composed:true,
detail:{filledLength:this._filled(),length:n,complete:this._complete()}}));
if(this._complete()&&!wasComplete){
this.dispatchEvent(new CustomEvent("bz-otp-complete",{bubbles:true,composed:true,
detail:{code:this._d.join("")}}));
if(this.has("auto-submit")&&AUTO_OK.includes(this._purpose()))this._submit()}}
_setDigits(next,focusIdx){const was=this._complete(),before=this._d.join("|");
this._d=next;this._localErr=null;
if(!this._complete())this._submittedKey=null;
this._syncBoxes();this._syncForm();
if(focusIdx!==null&&focusIdx!==undefined)this._inputs()[focusIdx]?.focus();
this._renderMeta();
if(this._d.join("|")!==before)this._emitChange(was)}
_syncBoxes(){this._inputs().forEach((inp,i)=>{
inp.value=this._d[i]||"";inp.classList.toggle("filled",!!this._d[i]);
inp.tabIndex=i===this._roving?0:-1})}
_submit(){if(!this._complete()||this._expired()||this._locked()||
this.has("disabled")||this._formDisabled||this._status()==="verifying")return;
const key=`${this.g("sent-at")||""}|${this._d.join("")}`;
if(this._submittedKey===key)return;this._submittedKey=key;
this.dispatchEvent(new CustomEvent("bz-verification-submit",{bubbles:true,composed:true,
detail:{purpose:this._purpose(),code:this._d.join("")}}))}
_paste(text,at){const n=this._len();if(!n)return;
const runs=bzFold(text).match(/[0-9]+/g)||[];
if(!runs.length)return;
const exact=runs.filter(r=>r.length===n);
if(exact.length>1){this._localErr="otp_ambiguous_paste";this._renderMeta();return}
if(exact.length===1){this._setDigits(exact[0].split(""),n-1);return}
if(runs.length===1&&runs[0].length>n){this._localErr="otp_paste_too_long";this._renderMeta();return}
const run=runs.reduce((a,b)=>b.length>a.length?b:a,"");
if(run.length>n){this._localErr="otp_paste_too_long";this._renderMeta();return}
const next=[...this._d];while(next.length<n)next.push("");
let last=at;for(let k=0;k<run.length&&at+k<n;k++){next[at+k]=run[k];last=at+k}
const firstEmpty=next.findIndex(d=>!d);
this._setDigits(next,firstEmpty<0?n-1:firstEmpty)}
_onInput(i,inp){const raw=inp.value,folded=bzFold(raw),digits=folded.replace(/[^0-9]/g,"");
if(raw.length>1||digits.length>1){this._syncBoxes();this._paste(raw,digits.length===this._len()?0:i);return}
if(raw&&!digits){this._syncBoxes();return}
const next=[...this._d];while(next.length<this._len())next.push("");
next[i]=digits;this._roving=digits&&i<this._len()-1?i+1:i;
this._setDigits(next,digits&&i<this._len()-1?i+1:null)}
_onKey(i,e){const n=this._len(),ins=this._inputs();
const go=j=>{e.preventDefault();this._roving=j;this._syncBoxes();ins[j]?.focus();ins[j]?.select()};
if(e.key==="ArrowRight"&&i<n-1)go(i+1);
else if(e.key==="ArrowLeft"&&i>0)go(i-1);
else if(e.key==="Home")go(0);
else if(e.key==="End")go(n-1);
else if(e.key==="Enter"){e.preventDefault();
if(this._complete())this._submit();
else{this._localErr="otp_incomplete";this._renderMeta();
const f=this._d.findIndex(d=>!d);if(f>=0){this._roving=f;this._syncBoxes();ins[f]?.focus()}}}
else if(e.key==="Backspace"){e.preventDefault();
const next=[...this._d];
if(next[i]){next[i]="";this._roving=i;this._setDigits(next,null)}
else if(i>0){next[i-1]="";this._roving=i-1;this._setDigits(next,i-1)}}
else if(e.key==="Delete"){e.preventDefault();
const next=[...this._d];next[i]="";this._setDigits(next,null)}}
_error(){const host=this._e("error-code",ERRORS,null);
const code=this._expired()?"otp_expired":this._locked()?"otp_locked":
host||this._localErr;
if(!code)return null;
const n=this._len(),warn=["otp_channel_unavailable","unknown_check_failed"].includes(code);
const chan=this._e("channel",["sms","voice","email"],null);
const chanWord=chan?this._t(chan==="sms"?"bySms":chan==="voice"?"byVoice":"byEmail").replace(/^by /,""):"code";
const retry=this._instant("retry-at")??(this._errorParams?.retryAt?Date.parse(this._errorParams.retryAt):null);
const lockedUntil=this._instant("locked-until");
let text;
switch(code){
case"otp_incomplete":text=this._t("eIncomplete",{length:n});break;
case"otp_wrong":text=this._t("eWrong");break;
case"otp_superseded":text=this._t("eSuperseded");break;
case"otp_expired":text=this._t("eExpired");break;
case"otp_locked":text=lockedUntil?this._t("eLockedAt",{time:this._time(lockedUntil)}):this._t("eLocked");break;
case"otp_rate_limited":text=retry&&!Number.isNaN(retry)?this._t("eRateAt",{time:this._time(retry)}):this._t("eRate");break;
case"otp_send_failed":text=this._t("eSendFailed");break;
case"otp_channel_unavailable":text=this._t("eChannel",{channel:chanWord});break;
case"otp_destination_invalid":text=this._t("eDest",{channel:chanWord});break;
case"otp_ambiguous_paste":text=this._t("eAmbiguous");break;
case"otp_paste_too_long":text=this._t("eTooLong",{length:n});break;
case"unknown_check_failed":text=this._t("eUnknown");break;
default:text=this._t("eWrong")}
return{code,kind:warn?"warn":"err",text}}
_renderMeta(){if(!this._built||!this.$.msg)return;
const err=this._error(),n=this._len();
this.$.msg.hidden=!err;
if(err){this.$.msg.className=`msg ${err.kind}`;
this.$.msg.innerHTML=`${icon(err.kind==="warn"?"warning-triangle":"error-cross",16)}<span>${esc(err.text)}</span>`}
for(const inp of this._inputs()){
if(err&&err.kind==="err")inp.setAttribute("aria-invalid","true");
else inp.removeAttribute("aria-invalid")}
const filled=this._filled();
this.$.entered.textContent=this._t("entered",{filled,length:n});
if(this.$.verify){const dis=!this._complete()||this._expired()||this._locked()||
this.has("disabled")||this._formDisabled||this._status()==="verifying";
this.$.verify.setAttribute("aria-disabled",String(dis));
this.$.verify.innerHTML=esc(this._status()==="verifying"?this._t("verifying"):
this._purpose()==="sensitive-change"?this._t("verifySensitive"):
this._purpose()==="payout-change"?this._t("verifyPayout"):this._t("verify"))}
if(this.$.enterAll)this.$.enterAll.hidden=this._complete();
this._renderLines()}
_renderLines(){if(!this.$.meta)return;
const now=this._now(),lines=[];
const exp=this._instant("expires-at");
if(exp!==null&&!this._expired()){
const left=exp-now;
lines.push(left<=120000
?`<p class="near">${icon("clock",16)}<span>${esc(this._t("expiresIn",{wait:this._wait(left)}))}</span></p>`
:`<p>${esc(this._t("expiresAt",{time:this._time(exp)}))}</p>`)}
const rem=this._i("attempts-remaining"),max=this._i("attempts-max");
if(rem!==null&&max!==null&&max>0&&rem<=max&&rem<max){
const sys=bzSys(this,"P",bzLocale(this));
if(rem===1)lines.push(`<p class="last">${icon("warning-triangle",16)}<span>${esc(this._t(this.has("attempts-consequence")?"attempt1Wait":"attempt1"))}</span></p>`);
else lines.push(`<p>${esc(this._t("attempts",{remaining:bzCount(rem,sys),max:bzCount(max,sys)}))}</p>`)}
this.$.meta.innerHTML=lines.join("");
const row=this.$.resendrow;
if(row){const sends=this._i("sends-remaining");
const avail=this._instant("resend-available-at");
const show=avail!==null||sends!==null||this._expired();
row.hidden=!show||this._locked();
if(show&&!this._locked()){
const cooling=avail!==null&&now<avail;
const sig=sends===0?"out":`${cooling}|${this.has("resend-pending")}|${this._expired()}`;
if(row.dataset.sig!==sig){row.dataset.sig=sig;
if(sends===0)row.innerHTML=`<span>${esc(this._t("sendsOut"))}</span>`;
else{row.innerHTML=`<button type="button" class="link" id="resend" aria-disabled="${cooling||this.has("resend-pending")}">${icon("refresh",18)}<span>${esc(this._t("resend"))}</span></button>${cooling?`<span aria-hidden="true" id="wait"></span>`:""}`;
row.querySelector("#resend").addEventListener("click",()=>{
const a=this._instant("resend-available-at");
if((a!==null&&this._now()<a)||this.has("resend-pending")||this.has("disabled"))return;
this.dispatchEvent(new CustomEvent("bz-verification-resend-request",
{bubbles:true,composed:true,detail:{purpose:this._purpose(),
channel:this._e("channel",["sms","voice","email"],null)}}))})}}
if(cooling){const w=row.querySelector("#wait"),btn=row.querySelector("#resend");
const wait=this._t("resendWait",{wait:this._wait(avail-now)});
if(w)w.textContent=wait;
const bucket=Math.ceil((avail-now)/10000);
if(btn&&btn.dataset.bucket!=bucket){btn.dataset.bucket=bucket;
btn.setAttribute("aria-label",`${this._t("resend")}. ${wait}`)}}
else row.querySelector("#resend")?.removeAttribute("aria-label");
if(avail!==null&&!cooling&&sends!==0&&!this._announcedResend&&this._prevSent!==null){
this._announcedResend=true;this._say(this._t("resendReady"))}}}
const needTick=(exp!==null&&!this._expired())||
(this._instant("resend-available-at")!==null&&this._now()<this._instant("resend-available-at"));
if(needTick&&!this._tick)this._tick=setInterval(()=>{
if(document.hidden)return;
const wasExp=this._prevExpired;
if(this._expired()&&!wasExp){this._clearDigits();this._render();
this._say(this._t("expiredSay"));
if(this.shadowRoot.activeElement===document.body)this.$.resendrow?.querySelector("button")?.focus()}
else this._renderLines()},1000);
if(!needTick&&this._tick){clearInterval(this._tick);this._tick=0}
this._prevExpired=this._expired()}
_render(){if(!this._built)return;
const locale=bzLocale(this),bnFallback=locale==="bn"&&!BN_REVIEWED&&!this._strings;
this.$.wrap.lang=bnFallback?"en":locale;
const purpose=this._purpose(),n=this._len(),status=this._status();
const level=this._e("heading-level",["2","3","4","5","6","none"],"2");
const headTag=level==="none"?"div":`h${level}`;
const focusInBoxes=this.shadowRoot.activeElement?.tagName==="INPUT";
if(!purpose||!n||status==="unavailable"){
this._mainKey=null;this._clearDigits();
this.$.main.innerHTML=`<div class="panel">${icon("info-circle",24)}
<${headTag} class="head">${esc(this._t("unavailableH"))}</${headTag}>
<p>${esc(this._t("unavailable"))}</p>${bnFallback?`<p class="bn">${esc(this._t("bnFallback"))}</p>`:""}
<slot name="recovery"></slot></div>`;
this.$.msg=this.$.meta=this.$.verify=this.$.resendrow=null;return}
if(status==="success"){this._mainKey=null;this._clearDigits();
this.$.main.innerHTML=`<div class="panel ok"><span class="ic">${icon("check-disc",24)}</span>
<${headTag} class="head">${esc(this._t("successH"))}</${headTag}>
<p>${esc(this._t("success"))}</p><slot name="recovery"></slot></div>`;
this.$.msg=this.$.meta=this.$.verify=this.$.resendrow=null;
if(this._prevErr!=="success")this._say(this._t("successSay"));
this._prevErr="success";return}
while(this._d.length<n)this._d.push("");this._d=this._d.slice(0,n);
const expired=this._expired(),locked=this._locked();
if(expired||locked)this._clearDigits();
const heads={"phone-login":"hLogin","checkout-step-up":"hStep","guest-order-access":"hGuest","sensitive-change":"hSensitive","payout-change":"hPayout"};
const acts={"phone-login":"aLogin","checkout-step-up":"aStep","guest-order-access":"aGuest","sensitive-change":"aSensitive","payout-change":"aPayout"};
const dest=this.g("destination-label"),sent=this._instant("sent-at");
const purposeText=dest&&sent!==null
?this._t("pDest",{length:n,destination:dest,action:this._t(acts[purpose])})
:this._t("pNoDest",{length:n,action:this._t(acts[purpose])});
const chan=this._e("channel",["sms","voice","email"],null);
const reason=this._e("reason-code",["high-value","new-device","unusual-activity","sensitive-action","host-policy"],null);
const reasonKey={"high-value":"rHigh","new-device":"rDevice","unusual-activity":"rUnusual","sensitive-action":"rSensitive"}[reason];
const sender=this.g("sender-label");
const hint=this.g("hint")||(sender?this._t("sender",{sender}):null);
const label=this.g("label")||this._t("label");
const verifying=status==="verifying";
const boxesDisabled=this.has("disabled")||this._formDisabled||expired||locked;
const key=`${purpose}|${n}|${status}|${expired}|${locked}|${this.has("masked")}|${this._revealed}|${this.has("disabled")}|${this._formDisabled}|${this.has("readonly")}|${dest||""}|${chan||""}|${reason||""}|${hint||""}|${level}|${bnFallback}`;
if(this._mainKey!==key){this._mainKey=key;
this.$.main.innerHTML=`
<${headTag} class="head">${icon("shield-check",24)}<span>${esc(this._t(heads[purpose]))}</span></${headTag}>
<p class="purpose" id="purpose"></p>
${dest?`<p class="dest"><bdi id="dest"></bdi>${chan?` <span class="chan">${esc(this._t(chan==="sms"?"bySms":chan==="voice"?"byVoice":"byEmail"))}</span>`:""}</p>`:""}
${reasonKey?`<p class="reason">${icon("info-circle",16)}<span>${esc(this._t(reasonKey))}</span></p>`:""}
${bnFallback?`<p class="bn">${esc(this._t("bnFallback"))}</p>`:""}
<div class="labrow"><label class="lab" id="lab"></label>
${this.has("masked")?`<button type="button" class="eye" id="eye" aria-pressed="${this._revealed}" aria-label="${esc(this._t(this._revealed?"hide":"show"))}">${icon(this._revealed?"eye-off":"eye",20)}</button>`:""}</div>
${hint?`<p class="hint" id="hint"></p>`:""}
<div class="boxes${this.has("masked")&&!this._revealed?" masked":""}" dir="ltr" role="group" aria-labelledby="lab" aria-describedby="${hint?"hint ":""}msg entered">
${Array.from({length:n},(_,i)=>`<input type="text" inputmode="numeric" pattern="[0-9]*"
autocomplete="${i===0?"one-time-code":"off"}" autocapitalize="off" spellcheck="false"
aria-label="${esc(this._t("digit",{i:i+1,total:n}))}" ${boxesDisabled?"disabled":""} ${verifying||this.has("readonly")?"readonly aria-readonly=\"true\"":""}>`).join("")}
</div>
<p class="sr" id="entered"></p>
<p class="msg" id="msg" hidden></p>
<div class="meta" id="meta"></div>
<p class="hint" id="enterAll">${esc(this._t("enterAll",{length:n}))}</p>
<button type="button" class="verify" id="verify"></button>
<div class="resendrow" id="resendrow" hidden></div>
<p class="never">${icon("lock",16)}<span>${esc(this._t("neverShare"))}</span></p>
<slot name="recovery"></slot><slot name="support"></slot>`;
for(const el of this.shadowRoot.querySelectorAll("[id]"))this.$[el.id]=el;
this._inputs().forEach((inp,i)=>{
inp.addEventListener("input",()=>this._onInput(i,inp));
inp.addEventListener("keydown",e=>this._onKey(i,e));
inp.addEventListener("paste",e=>{e.preventDefault();
this._paste(e.clipboardData?.getData("text")||"",i)});
inp.addEventListener("focus",()=>{this._roving=i;this._syncBoxes();inp.select()});
inp.addEventListener("blur",()=>setTimeout(()=>{
if(this._revealed&&!this.shadowRoot.contains(this.shadowRoot.activeElement)){
this._revealed=false;this._mainKey=null;this._render()}},0))});
this.$.verify.addEventListener("click",()=>{
if(this.$.verify.getAttribute("aria-disabled")==="true"){
if(!this._complete()){this._localErr="otp_incomplete";this._renderMeta();this.focus()}
return}
this._submit()});
this.$.eye?.addEventListener("click",()=>{
this._revealed=!this._revealed;clearTimeout(this._remask);
if(this._revealed)this._remask=setTimeout(()=>{
this._revealed=false;this._mainKey=null;this._render()},10000);
this._mainKey=null;this._render();
this.$.eye?.focus()});
if(focusInBoxes&&!boxesDisabled)this.focus()}
this.$.purpose.textContent=purposeText;
if(dest)this.$.dest.textContent=dest;
this.$.lab.textContent=label;
if(hint&&this.$.hint)this.$.hint.textContent=hint;
this._syncBoxes();this._syncForm();this._renderMeta();
const errCode=this.g("error-code");
if(errCode&&errCode!==this._prevErr&&ERRORS.includes(errCode)){
const err=this._error();if(err)this._say(err.text,true);
if(errCode==="otp_wrong"){const ins=this._inputs();
if(ins[0]){this._roving=0;this._syncBoxes();ins[0].focus();ins[0].select()}}
if(errCode==="otp_superseded")this.focus()}
this._prevErr=errCode;this._prevSent=this.g("sent-at");
if(expired&&focusInBoxes)this.$.resendrow?.querySelector("button")?.focus()}}
for(const a of ATTRS)Object.defineProperty(BzOtpInput.prototype,camel(a),{
get(){return BOOLS.has(a)?this.hasAttribute(a):this.getAttribute(a)},
set(v){if(BOOLS.has(a)){if(v)this.setAttribute(a,"");else this.removeAttribute(a)}
else if(v===null||v===undefined)this.removeAttribute(a);else this.setAttribute(a,String(v))}});
if(!customElements.get("bz-otp-input"))customElements.define("bz-otp-input",BzOtpInput);
