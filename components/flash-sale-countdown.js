/**
 * bz-flash-sale-countdown — a factual deadline instrument, not urgency
 * theatre. It ticks only from a host-supplied, offset-bearing ends-at
 * instant for a named campaign, always with the absolute end in text
 * (Asia/Dhaka) in the same block. No relative duration, no invented
 * deadline, no default heading claim, no price/discount claim, zero
 * sale-coloured area. The flash icon is gated on a real deadline plus
 * the rendered absolute line and is removed at ended/sold-out.
 * Attributes: campaign-id, campaign-version, heading, heading-level,
 * variant (standalone|banner), starts-at, ends-at, server-now,
 * sold-out, sold-count, allocated-count, stock-updated-at, terms-href,
 * terms-label, locale, numerals, disabled, loading, error, error-label,
 * motion, theme. Properties mirror them plus strings (whole-template
 * overrides) and read-only phase / remainingMs. No slots.
 * Events (literal, bubbles+composed, never cancelable):
 * bz-countdown-change, bz-countdown-complete.
 * Bangla catalog below is draft, speaker-review-required: until review
 * is recorded bn renders labelled English fallback (lang="en"); host
 * strings render as supplied. Numerals still follow locale/class.
 */
const BN_REVIEWED = false;
/* bz-strings:begin */
const STRINGS = {
  en: {
    "state.scheduled": "Scheduled", "state.live": "Live",
    "state.endingSoon": "Ending soon", "state.finalMinute": "Final minute",
    "state.ended": "Ended", "state.soldOut": "Sold out",
    "absolute.ends": "Ends {date}, {time} (Asia/Dhaka)",
    "absolute.starts": "Starts {date}, {time} (Asia/Dhaka)",
    "absolute.ended": "Ended {date}, {time} (Asia/Dhaka)",
    "absolute.soldOut": "Sold out before the scheduled end {date}, {time} (Asia/Dhaka)",
    "unit.days": "Days", "unit.hours": "Hours",
    "unit.minutes": "Minutes", "unit.seconds": "Seconds",
    "remaining.dhm": "{d} days {h} hours {m} minutes remaining",
    "remaining.hm": "{h} hours {m} minutes remaining",
    "remaining.m": "{m} minutes remaining",
    "remaining.finalMinute": "{s} seconds remaining",
    "progress.counts": "{sold} of {allocated} sold",
    "progress.updated": "Updated {time} (Asia/Dhaka)",
    "error.unavailable": "Sale timing unavailable",
    "error.body": "The sale timing could not be confirmed. Check the campaign page or try again.",
    "error.moved": "The campaign deadline changed without a new campaign version, so no countdown is shown.",
    "loading": "Loading sale timing",
    "region.name": "{state}. {absolute}",
    "terms.name": "{label} (campaign terms)",
  },
  bn: {
    "state.scheduled": "নির্ধারিত", "state.live": "চলমান",
    "state.endingSoon": "শীঘ্রই শেষ হচ্ছে", "state.finalMinute": "শেষ মিনিট",
    "state.ended": "শেষ হয়েছে", "state.soldOut": "স্টক শেষ",
    "absolute.ends": "শেষ হবে {date}, {time} (এশিয়া/ঢাকা)",
    "absolute.starts": "শুরু হবে {date}, {time} (এশিয়া/ঢাকা)",
    "absolute.ended": "শেষ হয়েছে {date}, {time} (এশিয়া/ঢাকা)",
    "absolute.soldOut": "নির্ধারিত শেষের আগেই স্টক শেষ {date}, {time} (এশিয়া/ঢাকা)",
    "unit.days": "দিন", "unit.hours": "ঘণ্টা",
    "unit.minutes": "মিনিট", "unit.seconds": "সেকেন্ড",
    "remaining.dhm": "{d} দিন {h} ঘণ্টা {m} মিনিট বাকি",
    "remaining.hm": "{h} ঘণ্টা {m} মিনিট বাকি",
    "remaining.m": "{m} মিনিট বাকি",
    "remaining.finalMinute": "{s} সেকেন্ড বাকি",
    "progress.counts": "{allocated}টির মধ্যে {sold}টি বিক্রি হয়েছে",
    "progress.updated": "হালনাগাদ {time} (এশিয়া/ঢাকা)",
    "error.unavailable": "সেলের সময় জানা যাচ্ছে না",
    "error.body": "সেলের সময় নিশ্চিত করা যায়নি। ক্যাম্পেইনের পৃষ্ঠা দেখুন বা আবার চেষ্টা করুন।",
    "error.moved": "নতুন ক্যাম্পেইন সংস্করণ ছাড়াই সময়সীমা বদলেছে, তাই কোনো কাউন্টডাউন দেখানো হচ্ছে না।",
    "loading": "সেলের সময় লোড হচ্ছে",
    "region.name": "{state}। {absolute}",
    "terms.name": "{label} (ক্যাম্পেইনের শর্ত)",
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
  "flash": '<path d="M13.4 3.4L5.8 13.2h4.8L9.2 20.6l7.8-10h-5Z"/>',
  "error-cross": '<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
});
const icon = (key) => `<svg class="bz-icon" viewBox="0 0 24 24" width="18" height="18"`
  + ` fill="none" stroke="currentColor" stroke-width="1.8"`
  + ` stroke-linecap="round" stroke-linejoin="round"`
  + ` aria-hidden="true" focusable="false">${ICONS[key]}</svg>`;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/* Alias block: canonical seat-85 values; light var() fallbacks, dark
   media, explicit theme blocks (apply-rulings R-02). Body CSS uses
   private aliases only. No sale/accent/warning token exists here:
   sale-coloured area is zero by construction. */
const TOK = [["surface", "FFFDF7", "1E1C1A"], ["surface-muted", "F0E7D3", "272421"],
  ["surface-inset", "EAE0C9", "0F0E0C"], ["text", "1D2A23", "F7ECDE"],
  ["text-muted", "4C5A50", "CDBFAC"], ["border", "D9CFB8", "4B463F"],
  ["primary", "09555B", "1DA3C2"], ["primary-soft", "DCEEE9", "1E3438"],
  ["primary-text", "06444A", "41CBEB"], ["danger-text", "9C1F18", "FF8E80"],
  ["danger-tint", "F9E3DE", "4E251E"], ["focus-inner", "FFFFFF", "0D1114"],
  ["focus-ring", "063F4A", "A2D8FF"]];
const al = (i, v) => TOK.map((t) => `--_${t[0]}:${v ? `var(--bz-${t[0]},#${t[i]})` : "#" + t[i]};`).join("");
const SHADOW_L = "0 1px 2px rgb(23 32 28 / 0.06),0 1px 3px rgb(23 32 28 / 0.08)";
const SHADOW_D = "0 1px 2px rgb(0 0 0 / 0.40),inset 0 1px 0 rgb(255 255 255 / 0.04)";
const CSS = `
:host{${al(1, 1)}--_shadow-1:var(--bz-shadow-1,${SHADOW_L});--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri","Noto Sans",Arial,sans-serif;--_sp-1:var(--bz-space-1,0.125rem);--_sp-2:var(--bz-space-2,0.25rem);--_sp-3:var(--bz-space-3,0.375rem);--_sp-4:var(--bz-space-4,0.5rem);--_sp-5:var(--bz-space-5,0.75rem);--_sp-6:var(--bz-space-6,1rem);--_sp-8:var(--bz-space-8,1.5rem);--_radius-sm:var(--bz-radius-sm,8px);--_radius-lg:var(--bz-radius-lg,16px);--_radius-pill:var(--bz-radius-pill,999px);--_control-h-min:var(--bz-control-h-min,max(44px,2.75rem));--_duration-1:var(--bz-duration-1,120ms);--_duration-2:var(--bz-duration-2,180ms);--_period-shimmer:var(--bz-period-shimmer,1400ms);--_ease-standard:var(--bz-ease-standard,cubic-bezier(0.4,0,0.2,1));--_dir:1;display:block;color-scheme:light;color:var(--_text);font-family:var(--_font);letter-spacing:0;text-size-adjust:100%;font-variant-numeric:tabular-nums}
@media(prefers-color-scheme:dark){:host{${al(2, 1)}--_shadow-1:var(--bz-shadow-1,${SHADOW_D});color-scheme:dark}}
:host([theme="dark"]){${al(2, 0)}--_shadow-1:${SHADOW_D};color-scheme:dark}
:host([theme="light"]){${al(1, 0)}--_shadow-1:${SHADOW_L};color-scheme:light}
@media(prefers-reduced-motion:reduce){:host{--_duration-1:0ms;--_duration-2:0ms}.sk::after{animation:none}.terms{transition:none}}
:host([motion="reduce"]){--_duration-1:0ms;--_duration-2:0ms}
*{box-sizing:border-box}[hidden]{display:none!important}
.panel{display:flex;flex-direction:column;background:var(--_surface);border:1px solid var(--_border);border-radius:var(--_radius-lg);box-shadow:var(--_shadow-1);padding:var(--_sp-6)}
.panel.banner{background:none;border:0;border-radius:0;box-shadow:none;padding:0}
.panel.ended,.panel.sold-out{background:var(--_surface-muted)}
.panel.banner.ended,.panel.banner.sold-out{background:none}
.panel.error{background:var(--_danger-tint);border-color:var(--_danger-text)}
.copy{display:flex;flex-direction:column;min-inline-size:0}
.hrow{display:flex;flex-wrap:wrap;align-items:center;gap:var(--_sp-4)}
.hrow .bz-icon{flex:none;transform:translateY(var(--_sp-1))}
.head{margin:0;font-size:1.125rem;font-weight:600;line-height:1.35;overflow-wrap:break-word;unicode-bidi:isolate}
.head:lang(bn){line-height:1.6;hyphens:manual}
.pill{display:inline-flex;align-items:center;padding-block:var(--_sp-2);padding-inline:var(--_sp-4);border-radius:var(--_radius-pill);background:var(--_primary-soft);color:var(--_primary-text);font-size:0.75rem;font-weight:600;line-height:1.4;letter-spacing:.04em;text-transform:uppercase}
.pill:lang(bn){letter-spacing:0;text-transform:none;line-height:1.6}
.abs{margin-block-start:var(--_sp-4);display:flex;flex-wrap:wrap;align-items:center;gap:var(--_sp-3) var(--_sp-5);font-size:0.8125rem;line-height:1.5;color:var(--_text)}
.abs:lang(bn){line-height:1.65;hyphens:manual}
.abs time{font-weight:600;white-space:nowrap;unicode-bidi:isolate}
.terms{display:inline-flex;align-items:center;min-block-size:var(--_control-h-min);margin-inline-start:var(--_sp-2);color:var(--_primary-text);font-weight:600;text-decoration:underline;text-underline-offset:3px;transition:color var(--_duration-1)}
.terms[aria-disabled="true"]{color:var(--_text-muted);cursor:not-allowed}
:focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.tiles{display:flex;flex-wrap:wrap;gap:var(--_sp-3);margin-block-start:var(--_sp-5)}
.tile{display:flex;flex-direction:column;align-items:center;gap:var(--_sp-1);min-inline-size:3.75rem;min-block-size:3.5rem;padding-block:var(--_sp-4);padding-inline:var(--_sp-2);border-radius:var(--_radius-sm);background:var(--_surface-inset);text-align:center}
.dig{display:block;min-inline-size:2ch;font-size:1rem;font-weight:700;line-height:1.2;unicode-bidi:isolate}
.dig.swap{animation:bz-swap var(--_duration-2) var(--_ease-standard)}
@keyframes bz-swap{from{opacity:0;transform:translateY(8px)}}
.unit{display:block;font-size:0.75rem;line-height:1.4;color:var(--_text-muted);letter-spacing:.06em;text-transform:uppercase}
.unit:lang(bn){letter-spacing:0;text-transform:none;line-height:1.6}
.prog{margin-block-start:var(--_sp-5);display:flex;flex-direction:column;gap:var(--_sp-3)}
.counts{font-size:0.8125rem;font-weight:600;line-height:1.5;unicode-bidi:isolate}
.track{block-size:0.5rem;border-radius:var(--_radius-pill);background:var(--_surface-inset);overflow:hidden}
.fill{block-size:100%;background:var(--_primary);border-radius:var(--_radius-pill)}
.upd{font-size:0.75rem;line-height:1.45;color:var(--_text-muted);unicode-bidi:isolate}
.errhead{display:flex;align-items:center;gap:var(--_sp-4);margin:0;font-size:0.875rem;font-weight:600;line-height:1.45;color:var(--_danger-text)}
.errbody{margin-block-start:var(--_sp-4);font-size:0.875rem;line-height:1.55;color:var(--_text)}
.skel{display:flex;flex-direction:column}
.sk{position:relative;overflow:hidden;border-radius:var(--_radius-sm);background:var(--_surface-inset)}
:host(:dir(rtl)),:host-context([dir="rtl"]){--_dir:-1}
.sk::after{content:"";position:absolute;inset:0;background:var(--_surface-muted);transform:translateX(calc(var(--_dir)*-100%));animation:bz-shimmer var(--_period-shimmer) var(--_ease-standard) infinite}
@keyframes bz-shimmer{to{transform:translateX(calc(var(--_dir)*100%))}}
.paused .sk::after{animation-play-state:paused}
.sk-h{block-size:1.5rem;inline-size:min(14rem,70%)}
.sk-a{block-size:1.25rem;inline-size:min(20rem,90%);margin-block-start:var(--_sp-4)}
.sk-t{display:flex;gap:var(--_sp-3);margin-block-start:var(--_sp-5)}
.sk-tile{inline-size:3.75rem;block-size:3.5rem;flex:none}
.sr{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@container bz-shell (min-width:768px){
.panel{padding:var(--_sp-8)}
.panel.banner{padding:0}
.main{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:var(--_sp-8);align-items:center}
.tiles{margin-block-start:0;flex-wrap:nowrap}
}
@media(prefers-reduced-motion:reduce){.dig.swap,.sk::after{animation:none}.terms{transition:none}}
:host([motion="reduce"]) .dig.swap,:host([motion="reduce"]) .sk::after{animation:none}
:host([motion="reduce"]) .terms{transition:none}
@media(forced-colors:active){
.panel,.panel.ended,.panel.sold-out,.panel.error{background:Canvas;border:2px solid CanvasText;box-shadow:none;color:CanvasText}
.panel.banner{background:Canvas;border:0}
.tile,.track,.sk{background:Canvas;border:1px solid CanvasText}
.sk{border-style:dashed}.sk::after{display:none}
.pill{background:Canvas;color:CanvasText;border:1px solid CanvasText}
.head,.abs,.dig,.unit,.counts,.upd,.errhead,.errbody{color:CanvasText}
.fill{background:Highlight}
.terms{color:LinkText}
:focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
`;
const ATTRS = ["campaign-id", "campaign-version", "heading", "heading-level",
  "variant", "starts-at", "ends-at", "server-now", "sold-out", "sold-count",
  "allocated-count", "stock-updated-at", "terms-href", "terms-label",
  "locale", "numerals", "disabled", "loading", "error", "error-label",
  "motion", "theme"];
const PROPS = ["campaignId", "campaignVersion", "heading", "headingLevel",
  "variant", "startsAt", "endsAt", "serverNow", "soldOut", "soldCount",
  "allocatedCount", "stockUpdatedAt", "termsHref", "termsLabel", "locale",
  "numerals", "disabled", "loading", "error", "errorLabel", "motion",
  "theme", "strings"];
const BOOL = new Set(["soldOut", "disabled", "loading", "error"]);
const TICKING = new Set(["scheduled", "live", "ending-soon", "final-minute"]);
const STATE_KEY = { scheduled: "state.scheduled", live: "state.live",
  "ending-soon": "state.endingSoon", "final-minute": "state.finalMinute",
  ended: "state.ended", "sold-out": "state.soldOut" };
/* Strict offset-bearing instant: offset-less or impossible values are
   invalid data, never a zone guess or a repaired date. */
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
function parseCount(v) {
  if (typeof v !== "string" || !/^(0|[1-9][0-9]*)$/.test(v.trim())) return null;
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
class BzFlashSaleCountdown extends HTMLElement {
  static get observedAttributes() { return ATTRS; }
  constructor() {
    super(); this.attachShadow({ mode: "open" });
    this._strings = null; this._refl = false; this._built = false;
    this._timer = 0; this._phase = "empty"; this._struct = "";
    this._seen = null; this._moved = false; this._soldLatch = false;
    this._endedLatch = false; this._completeFired = false;
    this._wasTicking = false; this._tileDays = null; this._prevTotal = null;
    this._offset = 0; this._offsetSampled = false; this._miles = new Set();
    this._visible = true; this._pre = {}; this._applyingPre = false;
    for (const p of PROPS) if (Object.hasOwn(this, p)) {
      this._pre[p] = this[p]; delete this[p];
    }
    const style = document.createElement("style");
    style.textContent = CSS;
    this._panel = document.createElement("div");
    this._live = document.createElement("p");
    this._live.className = "sr";
    this._live.setAttribute("aria-live", "polite");
    this._live.setAttribute("aria-atomic", "true");
    this.shadowRoot.append(style, this._panel, this._live);
    this._onVis = () => this._syncPause();
  }
  connectedCallback() {
    this._built = true;
    this._applyingPre = true;
    for (const p of PROPS) if (p in this._pre) this[p] = this._pre[p];
    this._pre = {}; this._applyingPre = false;
    document.addEventListener("visibilitychange", this._onVis);
    if (window.IntersectionObserver) {
      this._io = new IntersectionObserver((es) => {
        this._visible = es.some((e) => e.isIntersecting);
        this._syncPause();
      });
      this._io.observe(this);
    }
    this._render(true);
  }
  disconnectedCallback() {
    this._stop();
    document.removeEventListener("visibilitychange", this._onVis);
    this._io?.disconnect();
  }
  attributeChangedCallback() {
    if (this.isConnected && !this._refl && !this._applyingPre) this._render(false);
  }
  get phase() { return this._phase; }
  set phase(_v) { /* read-only derived */ }
  get remainingMs() {
    const d = this._data();
    if (!d || !TICKING.has(this._phase)) return null;
    const target = this._phase === "scheduled" ? d.starts : d.ends;
    return Math.max(0, target - this._now());
  }
  set remainingMs(_v) { /* read-only derived */ }
  get strings() { return this._strings; }
  set strings(v) {
    this._strings = v && typeof v === "object" ? v : null;
    if (this._built && !this._applyingPre) this._render(false);
  }
  _now() { return Date.now() + this._offset; }
  _data() {
    const id = this.getAttribute("campaign-id");
    const ends = parseInstant(this.getAttribute("ends-at"));
    const startsRaw = this.getAttribute("starts-at");
    const starts = startsRaw === null ? null : parseInstant(startsRaw);
    if (!id || !id.trim() || ends === null) return null;
    if (startsRaw !== null && (starts === null || starts >= ends)) return null;
    return { id, version: this.getAttribute("campaign-version"),
      ends, starts, endsRaw: this.getAttribute("ends-at"),
      startsRaw };
  }
  _sampleOffset() {
    if (this._offsetSampled) return;
    const s = parseInstant(this.getAttribute("server-now"));
    if (s !== null) { this._offset = s - Date.now(); this._offsetSampled = true; }
  }
  _resetCampaign() {
    this._moved = false; this._soldLatch = false; this._endedLatch = false;
    this._completeFired = false; this._wasTicking = false;
    this._tileDays = null; this._prevTotal = null; this._miles = new Set();
    this._offset = 0; this._offsetSampled = false; this._struct = "";
  }
  /* Identity/version/deadline audit: a moved deadline under one version
     is rejected; a new version (or campaign) renders fresh. */
  _audit(d) {
    if (!d) return null;
    const sig = { id: d.id, version: d.version, ends: d.ends, starts: d.starts };
    if (!this._seen) { this._seen = sig; return null; }
    if (sig.id !== this._seen.id || sig.version !== this._seen.version) {
      const prev = { phase: this._phase, version: this._seen.version };
      this._seen = sig; this._resetCampaign();
      return { kind: "new-version", prev };
    }
    if ((sig.ends !== this._seen.ends || sig.starts !== this._seen.starts)
      && !this._moved) {
      this._moved = true;
      return { kind: "deadline-moved", prev: { phase: this._phase, version: sig.version } };
    }
    return null;
  }
  _phaseNow(d, now) {
    if (!d) return "empty";
    if (this._moved) return "error";
    if (this.hasAttribute("error")) return "error";
    if (this.hasAttribute("loading")) return "loading";
    if (this._soldLatch || this.hasAttribute("sold-out")) return "sold-out";
    if (this._endedLatch || now >= d.ends) return "ended";
    if (d.starts !== null && now < d.starts) return "scheduled";
    const rem = d.ends - now;
    if (rem < 60000) return "final-minute";
    if (rem < 3600000) return "ending-soon";
    return "live";
  }
  _placeholders(s) {
    return [...String(s).matchAll(/\{([a-z][a-zA-Z0-9]*)\}/g)]
      .map((m) => m[1]).sort().join(",");
  }
  _t(key, vars = {}) {
    const locale = bzLocale(this), host = this._strings?.[key];
    let tpl, lang;
    if (typeof host === "string" && host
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
  /* Absolute instant text: long date + exact time (seconds shown when
     the deadline's seconds are non-zero), Asia/Dhaka, class-P digits. */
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
  _absLine(key, instant, raw) {
    const { date, time } = this._absParts(instant);
    const [text, lang] = this._t(key, { date, time });
    const at = text.indexOf(date);
    const tt = at >= 0 ? text.indexOf(time, at + date.length) : -1;
    const inner = tt >= 0
      ? esc(text.slice(0, at)) + `<time datetime="${esc(raw)}">`
        + esc(text.slice(at, tt + time.length)) + `</time>`
        + esc(text.slice(tt + time.length))
      : `<time datetime="${esc(raw)}">${esc(text)}</time>`;
    return { html: `<div class="abs" lang="${lang}">${inner}</div>`, text, lang };
  }
  _progress(now) {
    const sold = parseCount(this.getAttribute("sold-count"));
    const alloc = parseCount(this.getAttribute("allocated-count"));
    const updRaw = this.getAttribute("stock-updated-at");
    const upd = parseInstant(updRaw);
    if (sold === null || alloc === null || alloc === 0 || sold > alloc
      || upd === null) return null;
    const age = now - upd;
    if (age < 0 || age > 15 * 60000) return null; // stale: row hides
    return { sold, alloc, upd, updRaw };
  }
  _remainingParts(target, now) {
    const total = Math.max(0, Math.ceil((target - now) / 1000));
    return { total, d: Math.floor(total / 86400),
      h: Math.floor((total % 86400) / 3600),
      m: Math.floor((total % 3600) / 60), s: total % 60 };
  }
  _announce(text) {
    this._live.textContent = "";
    requestAnimationFrame(() => { this._live.textContent = text; });
  }
  _emit(name, detail) {
    this.dispatchEvent(new CustomEvent(name,
      { bubbles: true, composed: true, detail }));
  }
  _stop() { clearTimeout(this._timer); this._timer = 0; }
  _paused() { return document.hidden || !this._visible; }
  _syncPause() {
    this._panel.classList.toggle("paused", this._paused());
    if (this._paused()) { this._stop(); return; }
    if (this.isConnected) this._render(false);
  }
  _schedule(d, now) {
    this._stop();
    if (!TICKING.has(this._phase) || this._paused()) return;
    const target = this._phase === "scheduled" ? d.starts : d.ends;
    const toBoundary = 1000 - (now % 1000);
    const delay = Math.max(10, Math.min(toBoundary, target - now));
    this._timer = setTimeout(() => this._render(false), delay);
  }
  _render(first) {
    if (!this._built) return;
    const id = this.getAttribute("campaign-id");
    const hasId = !!(id && id.trim());
    const d = this._data();
    /* Loading/error need a campaign identity; without one, empty. With
       identity but invalid deadline, host-declared error/loading shows,
       otherwise empty — never a guessed timer. */
    if (!d && hasId && this.hasAttribute("error")) {
      this._phase = "error"; this._stop();
      this._paintError(false); return;
    }
    if (!d && hasId && this.hasAttribute("loading")) {
      this._phase = "loading"; this._stop();
      this._paintLoading(); return;
    }
    if (!d) {
      this._phase = "empty"; this._stop();
      if (this._struct !== "empty") {
        this._struct = "empty"; this._panel.innerHTML = "";
        this._panel.className = ""; this._panel.removeAttribute("aria-busy");
      }
      return;
    }
    const audit = this.hasAttribute("loading") ? null : this._audit(d);
    this._sampleOffset();
    const now = this._now();
    if (this.hasAttribute("sold-out")) this._soldLatch = true;
    const prevPhase = this._phase;
    const prevTotal = this._prevTotal;
    const phase = this._phaseNow(d, now);
    if (phase === "ended") this._endedLatch = true;
    this._phase = phase;
    if (TICKING.has(phase)) {
      this._wasTicking = true;
      if (this._tileDays === null) {
        const target = phase === "scheduled" ? d.starts : d.ends;
        this._tileDays = target - now >= 86400000;
      }
    }
    this._paint(d, phase, now);
    this._schedule(d, now);
    if (first) return;
    /* Events and announcements fire after the DOM patch. */
    if (audit?.kind === "deadline-moved") {
      this._emit("bz-countdown-change", { campaignId: d.id,
        campaignVersion: d.version, endsAt: d.endsRaw, startsAt: d.startsRaw,
        value: "error", previousValue: audit.prev.phase,
        previousCampaignVersion: audit.prev.version, reason: "deadline-moved" });
      const [msg] = this._t("error.unavailable");
      this._announce(msg);
      return;
    }
    if (audit?.kind === "new-version") {
      this._emit("bz-countdown-change", { campaignId: d.id,
        campaignVersion: d.version, endsAt: d.endsRaw, startsAt: d.startsRaw,
        value: phase, previousValue: audit.prev.phase,
        previousCampaignVersion: audit.prev.version, reason: "new-version" });
    } else if (phase !== prevPhase && prevPhase !== "empty"
      && phase !== "loading" && phase !== "error"
      && prevPhase !== "loading" && prevPhase !== "error") {
      if (phase === "ended") {
        if (!this._completeFired) {
          this._completeFired = true;
          this._emit("bz-countdown-complete", { campaignId: d.id,
            campaignVersion: d.version, endsAt: d.endsRaw,
            startsAt: d.startsRaw, reason: "deadline" });
        }
      } else {
        const reason = phase === "sold-out" ? "sold-out"
          : prevPhase === "scheduled" ? "started" : "phase";
        this._emit("bz-countdown-change", { campaignId: d.id,
          campaignVersion: d.version, endsAt: d.endsRaw, startsAt: d.startsRaw,
          value: phase, previousValue: prevPhase,
          previousCampaignVersion: d.version, reason });
      }
    } else if (phase === "ended" && this._wasTicking && !this._completeFired
      && prevPhase !== "ended") {
      this._completeFired = true;
      this._emit("bz-countdown-complete", { campaignId: d.id,
        campaignVersion: d.version, endsAt: d.endsRaw, startsAt: d.startsRaw,
        reason: "deadline" });
    }
    this._milestones(d, phase, prevPhase, now, prevTotal);
  }
  _milestones(d, phase, prevPhase, now, prevTotal) {
    if (phase === prevPhase && !TICKING.has(phase)) return;
    const abs = () => this._absLine(
      phase === "ended" ? "absolute.ended"
        : phase === "sold-out" ? "absolute.soldOut" : "absolute.ends",
      d.ends, d.endsRaw).text;
    if (phase === "ended" && prevPhase !== "ended" && prevPhase !== "empty") {
      this._announce(abs()); return;
    }
    if (phase === "sold-out" && prevPhase !== "sold-out" && prevPhase !== "empty") {
      this._announce(abs()); return;
    }
    if (!TICKING.has(phase)) return;
    const target = phase === "scheduled" ? d.starts : d.ends;
    const remMs = target - now;
    const sys = bzSys(this, "M", bzLocale(this));
    const p = this._remainingParts(target, now);
    const remText = () => {
      const key = phase === "final-minute" ? "remaining.finalMinute"
        : p.d > 0 ? "remaining.dhm" : p.h > 0 ? "remaining.hm" : "remaining.m";
      return this._t(key, { d: bzDig(p.d, sys), h: bzDig(p.h, sys),
        m: bzDig(p.m, sys), s: bzDig(p.s, sys) })[0];
    };
    if (prevPhase === "scheduled" && phase !== "scheduled"
      && !this._miles.has("started")) {
      this._miles.add("started");
      this._announce(remText() + ". " + abs());
      return;
    }
    for (const [mark, ms] of [[60, 3600000], [10, 600000], [1, 60000]]) {
      if (remMs <= ms && !this._miles.has(mark)
        && prevPhase !== "empty" && prevPhase !== "loading") {
        /* Only announce a crossing observed while rendered: the mark
           arms when remaining was above it on an earlier tick. */
        if (prevTotal !== null && prevTotal * 1000 > ms) {
          this._miles.add(mark);
          this._announce(remText() + ". " + abs());
        } else this._miles.add(mark);
      }
    }
  }
  _paintLoading() {
    const tiles = this._tileDays ? 4 : 3;
    const struct = "loading:" + tiles + ":" + this.getAttribute("variant");
    if (this._struct === struct) return;
    this._struct = struct;
    const banner = this.getAttribute("variant") === "banner";
    const [status, lang] = this._t("loading");
    this._panel.className = "panel" + (banner ? " banner" : "");
    this._panel.setAttribute("aria-busy", "true");
    this._panel.lang = lang;
    this._panel.innerHTML = `<div class="skel" aria-hidden="true">`
      + `<div class="sk sk-h"></div><div class="sk sk-a"></div>`
      + `<div class="sk-t">${'<div class="sk sk-tile"></div>'.repeat(tiles)}</div></div>`;
    this._announce(status);
  }
  _paintError(moved) {
    const struct = "error:" + moved + ":" + this.getAttribute("variant")
      + ":" + this.getAttribute("error-label") + ":" + bzLocale(this);
    if (this._struct === struct) return;
    this._struct = struct;
    const banner = this.getAttribute("variant") === "banner";
    const [head, lang] = this._t("error.unavailable");
    const body = this.getAttribute("error-label")?.trim()
      || this._t(moved ? "error.moved" : "error.body")[0];
    this._panel.className = "panel error" + (banner ? " banner" : "");
    this._panel.removeAttribute("aria-busy");
    this._panel.lang = lang;
    this._panel.innerHTML = `<p class="errhead">${icon("error-cross")}`
      + `<span>${esc(head)}</span></p>`
      + `<p class="errbody">${esc(body)}</p>`;
  }
  _paint(d, phase, now) {
    if (phase === "loading") { this._paintLoading(); return; }
    if (phase === "error") { this._paintError(this._moved); return; }
    const banner = this.getAttribute("variant") === "banner";
    const heading = this.getAttribute("heading");
    const levelRaw = this.getAttribute("heading-level");
    const level = ["2", "3", "4", "5", "6", "none"].includes(levelRaw)
      ? levelRaw : banner ? "none" : "2";
    const prog = TICKING.has(phase) ? this._progress(now) : null;
    const termsHref = this.getAttribute("terms-href");
    const termsLabel = this.getAttribute("terms-label");
    const terms = termsHref && termsLabel?.trim() && hrefOk(termsHref)
      ? { href: termsHref.trim(), label: termsLabel } : null;
    const struct = JSON.stringify([phase, banner, heading, level,
      d.endsRaw, d.startsRaw, this._tileDays, bzLocale(this),
      this.getAttribute("numerals"), terms, this.hasAttribute("disabled"),
      prog && [prog.sold, prog.alloc, prog.updRaw],
      this._strings ? Object.keys(this._strings).length : 0,
      this._strings ? JSON.stringify(this._strings) : ""]);
    if (this._struct !== struct) {
      this._struct = struct;
      const focusWasTerms = this.shadowRoot.activeElement
        ?.classList.contains("terms");
      const [stateWord, stateLang] = this._t(STATE_KEY[phase]);
      const ticking = TICKING.has(phase);
      const absMain = phase === "scheduled"
        ? this._absLine("absolute.starts", d.starts, d.startsRaw)
        : this._absLine(phase === "ended" ? "absolute.ended"
          : phase === "sold-out" ? "absolute.soldOut" : "absolute.ends",
          d.ends, d.endsRaw);
      const absSecond = phase === "scheduled"
        ? this._absLine("absolute.ends", d.ends, d.endsRaw) : null;
      const headTag = level === "none" ? "p" : "h" + level;
      const regionTag = banner ? "div" : "section";
      const [regionName] = this._t("region.name",
        { state: stateWord, absolute: absMain.text });
      let termsHtml = "";
      if (terms) {
        const [name] = this._t("terms.name", { label: terms.label });
        termsHtml = this.hasAttribute("disabled")
          ? `<a class="terms" aria-disabled="true" tabindex="-1" aria-label="${esc(name)}">${esc(terms.label)}</a>`
          : `<a class="terms" href="${esc(terms.href)}" aria-label="${esc(name)}">${esc(terms.label)}</a>`;
      }
      const units = this._tileDays
        ? [["d", "unit.days"], ["h", "unit.hours"], ["m", "unit.minutes"], ["s", "unit.seconds"]]
        : [["h", "unit.hours"], ["m", "unit.minutes"], ["s", "unit.seconds"]];
      const tilesHtml = ticking
        ? `<div class="tiles" aria-hidden="true">${units.map(([u, k]) => {
            const [label, ul] = this._t(k);
            return `<span class="tile"><span class="dig" data-u="${u}">00</span>`
              + `<span class="unit" lang="${ul}">${esc(label)}</span></span>`;
          }).join("")}</div>` : "";
      let progHtml = "";
      if (prog) {
        const locale = bzLocale(this), sysP = bzSys(this, "P", locale);
        const [counts, cl] = this._t("progress.counts", {
          sold: bzCount(prog.sold, sysP), allocated: bzCount(prog.alloc, sysP) });
        const c = bzCivil(prog.upd), today = bzCivil(now);
        const sameDay = c.year === today.year && c.month === today.month
          && c.day === today.day;
        const when = (sameDay ? "" : bzDate(c.year, c.month, c.day,
          this._textLocale(), sysP, false, false) + ", ")
          + bzTime(c.hour, c.minute, this._textLocale(), sysP);
        const [updated, ul2] = this._t("progress.updated", { time: when });
        const pct = (prog.sold / prog.alloc) * 100;
        progHtml = `<div class="prog"><span class="counts" lang="${cl}">${esc(counts)}</span>`
          + `<div class="track" aria-hidden="true">`
          + `<div class="fill" style="inline-size:${pct}%"></div></div>`
          + `<span class="upd" lang="${ul2}">${esc(updated)}</span></div>`;
      }
      this._panel.className = "panel" + (banner ? " banner" : "")
        + (phase === "ended" || phase === "sold-out" ? " " + phase : "");
      this._panel.removeAttribute("aria-busy");
      this._panel.lang = stateLang;
      this._panel.innerHTML = `<${regionTag} class="main"`
        + (heading?.trim() ? ` aria-labelledby="bz-fsc-head"`
          : ` aria-label="${esc(regionName)}"`) + `>`
        + `<div class="copy"><div class="hrow">`
        + (ticking ? icon("flash") : "")
        + (heading?.trim()
          ? `<${headTag} class="head" id="bz-fsc-head" lang="${bzLocale(this)}">${esc(heading)}</${headTag}>` : "")
        + `<span class="pill" lang="${stateLang}">${esc(stateWord)}</span></div>`
        + (termsHtml ? absMain.html.replace(/<\/div>$/, termsHtml + "</div>")
          : absMain.html)
        + (absSecond ? absSecond.html : "")
        + `</div>` + tilesHtml + `</${regionTag}>` + progHtml;
      if (focusWasTerms) this._panel.querySelector(".terms")?.focus();
    }
    if (TICKING.has(phase)) this._patchDigits(d, phase, now);
  }
  _patchDigits(d, phase, now) {
    const target = phase === "scheduled" ? d.starts : d.ends;
    const p = this._remainingParts(target, now);
    const sys = bzSys(this, "M", bzLocale(this));
    const jump = this._prevTotal === null || Math.abs(this._prevTotal - p.total) !== 1;
    for (const u of ["d", "h", "m", "s"]) {
      const el = this._panel.querySelector(`[data-u="${u}"]`);
      if (!el) continue;
      const val = bzDig(String(p[u]).padStart(2, "0"), sys);
      if (el.textContent !== val) {
        el.textContent = val;
        if (!jump) {
          el.classList.remove("swap");
          void el.offsetWidth;
          el.classList.add("swap");
        }
      }
    }
    this._prevTotal = p.total;
  }
}
for (const p of PROPS) {
  if (p === "strings") continue;
  const attr = p.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
  Object.defineProperty(BzFlashSaleCountdown.prototype, p, {
    get() {
      if (BOOL.has(p)) return this.hasAttribute(attr);
      const v = this.getAttribute(attr);
      if (p === "soldCount" || p === "allocatedCount") return parseCount(v);
      return v;
    },
    set(v) {
      this._refl = true;
      if (BOOL.has(p)) this.toggleAttribute(attr, !!v);
      else if (v === null || v === undefined) this.removeAttribute(attr);
      else this.setAttribute(attr, String(v));
      this._refl = false;
      if (this._built && this.isConnected && !this._applyingPre) this._render(false);
    },
  });
}
if (!customElements.get("bz-flash-sale-countdown"))
  customElements.define("bz-flash-sale-countdown", BzFlashSaleCountdown);
