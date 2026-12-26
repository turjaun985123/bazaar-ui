/**
 * bz-market-footer — data-driven identity, accountability and
 * navigation footer; variant loud-bazaar|premium-river|neo-brutal|
 * rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay,
 * absent/unknown=default. Zero emoji; custom icons/trust spots.
 * No data defaults: identity, contact, addresses, claims, columns,
 * payments, legal, apps, social, credentials, copyright, region/tax
 * notes and back-to-top render only from complete host data; absent
 * or invalid items are omitted, never replaced by placeholders.
 * Assurance claims (max 3, closed kinds) render only with guarantor,
 * scope, bounded limit, remedy, allowlisted policy link, expiry
 * (validUntil) and a trusted asOf proving it unexpired.
 * Payment chips are non-interactive, label-required, generic icons.
 * Slots: logo (host mark), newsletter (host component; the footer
 * owns only the slot boundary, never a form or consent copy).
 * Events: bz-footer-link-activate {id, region, kind} (cancelable),
 * bz-footer-column-toggle {columnId, value, previousValue}
 * (cancelable), bz-footer-retry {} . All bubbles + composed.
 * Bangla catalog below is draft, speaker-review-required: until
 * review is recorded, bn locale renders labelled English fallback
 * for component chrome; host strings render as supplied.
 */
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
// Icon subset: canonical manifest keys, exact delivered bodies.
// Do not edit path data here; change the icon spec and re-copy.
const ICONS = Object.freeze({
  "shield-check": '<path d="M12 3.6l6.8 2.4v6c0 4.6-2.9 7.6-6.8 9.2C8.1 19.6 5.2 16.6 5.2 12V6Z"/><path d="M9 12.2l2.2 2.2 4-4.4"/>',
  "award": '<circle cx="12" cy="10.2" r="6.2"/><path d="M8.6 15.2L7 20.6l3-1.8 2 1.8M15.4 15.2L17 20.6l-3-1.8-2 1.8"/><circle cx="12" cy="10.2" r="1.5" fill="currentColor" stroke="none"/>',
  "verified-seal": '<path d="M12 3.4l2.8 1.9 3.3.6.6 3.3 1.9 2.8-1.9 2.8-.6 3.3-3.3.6L12 20.6l-2.8-1.9-3.3-.6-.6-3.3L3.4 12l1.9-2.8.6-3.3 3.3-.6Z"/><path d="M8.8 12.4l2.2 2.2 4.2-4.8"/>',
  "phone": '<path d="M6.8 3.8h3.2l1.6 4.8-2.2 1.8c1.6.2 3.4 2.2 4.2 4.2l1.8-2.2 4.8 1.6v3.2a2 2 0 0 1-2 2C11 18.8 5.6 13 4.8 6a2 2 0 0 1 2-2.2Z"/>',
  "mail": '<path d="M6.6 5.6h10.8a3 3 0 0 1 3 3v6.8a3 3 0 0 1-3 3H6.6a3 3 0 0 1-3-3V8.6a3 3 0 0 1 3-3Z"/><path d="M3.9 7.2L12 13l8.1-5.8"/>',
  "chat": '<path d="M7.4 4.8h9.2a3 3 0 0 1 3 3v5.6a3 3 0 0 1-3 3H7.4a3 3 0 0 1-3-3V7.8a3 3 0 0 1 3-3Z"/><path d="M8.6 16.4L7.2 20.8l5-4.4"/><path d="M8.4 9.2h7.2"/><path d="M8.4 12.8h4.8"/>',
  "help": '<circle cx="12" cy="12" r="8.4"/><path d="M10 9a2.2 2.2 0 1 1 3.1 2c-.6.3-1.1.8-1.1 1.6v.6"/><circle cx="12" cy="16.8" r="1.3" fill="currentColor" stroke="none"/>',
  "chevron-down": '<path d="M6 9.5l6 6 6-6"/>',
  "chevron-right": '<path d="M9.5 6l6 6-6 6"/>',
  "external": '<path d="M10 5H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4"/><path d="M13.5 4.5h6v6M19.5 4.5L11 13"/>',
  "download": '<path d="M12 4v11.5M7 10.5l5 5 5-5"/><path d="M5 20h14"/>',
  "arrow-up": '<path d="M12 19.5V5M5.5 10.5L12 4l6.5 6.5"/>',
  "error-cross": '<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
  "pay-cod": '<path d="M6.2 5.6h11.6a2 2 0 0 1 2 2v10.8a2 2 0 0 1-2 2H6.2a2 2 0 0 1-2-2V7.6a2 2 0 0 1 2-2Z"/><path d="M4.2 9.6h15.6M12 5.6v4"/><circle cx="12" cy="15" r="2.6"/>',
  "pay-mobile-banking": '<path d="M8.5 3.4h7a3 3 0 0 1 3 3v11.2a3 3 0 0 1-3 3h-7a3 3 0 0 1-3-3V6.4a3 3 0 0 1 3-3Z"/><circle cx="12" cy="10.6" r="2.9"/><path d="M10 17.4h4"/>',
  "pay-card": '<path d="M5.8 5h12.4a2.8 2.8 0 0 1 2.8 2.8v8.4a2.8 2.8 0 0 1-2.8 2.8H5.8A2.8 2.8 0 0 1 3 16.2V7.8A2.8 2.8 0 0 1 5.8 5Z"/><path d="M7.6 8.6h2a1.2 1.2 0 0 1 1.2 1.2v1.2a1.2 1.2 0 0 1-1.2 1.2h-2a1.2 1.2 0 0 1-1.2-1.2V9.8a1.2 1.2 0 0 1 1.2-1.2Z"/><path d="M6.4 15.6h7.2"/>',
  "pay-bank-transfer": '<path d="M3.6 9.8L12 4.4l8.4 5.4"/><path d="M5 11.4h14M7.2 11.4V17M12 11.4V17M16.8 11.4V17M4.4 19.8h15.2"/>',
  "pay-wallet": '<path d="M6.4 6.2h11.2a2.8 2.8 0 0 1 2.8 2.8v6a2.8 2.8 0 0 1-2.8 2.8H6.4a2.8 2.8 0 0 1-2.8-2.8V9a2.8 2.8 0 0 1 2.8-2.8Z"/><path d="M7.6 6.2v11.6M20.4 9.2h-2.8a2.8 2.8 0 0 0 0 5.6h2.8"/>',
  "pay-emi": '<path d="M6.6 5.6h10.8a2.6 2.6 0 0 1 2.6 2.6v8.8a2.6 2.6 0 0 1-2.6 2.6H6.6A2.6 2.6 0 0 1 4 17V8.2a2.6 2.6 0 0 1 2.6-2.6Z"/><path d="M4 10.2h16M8 3.8v3.6M16 3.8v3.6"/><path d="M7.8 13.8v3.2M12 13.8v3.2M16.2 13.8v3.2"/>',
});
const ICON_FLIP = Object.freeze(new Set(["chevron-right", "external", "chat"]));
function icon(key, size) {
  const flip = ICON_FLIP.has(key) ? " data-flip" : "";
  return `<svg class="ic" viewBox="0 0 24 24" width="${size}" height="${size}"`
    + ` fill="none" stroke="currentColor" stroke-width="1.8"`
    + ` stroke-linecap="round" stroke-linejoin="round"`
    + ` aria-hidden="true" focusable="false"${flip}>${ICONS[key]}</svg>`;
}
// Trust spots: exact delivered bodies, viewBox 0 0 120 90, keep in
// RTL, aria-hidden beside a complete claim only, never repeated.
const SPOTS = Object.freeze({
  "trust-delivery": '<path class="pa-stage" d="M24 80V44c0-20 16-32 36-40 20 8 36 20 36 40v36Z"/><path class="pa-floor-trust" d="M14 80h92"/><rect class="pa-paper pa-ink4" x="34" y="32" width="52" height="44" rx="5"/><path class="pa-detail-trust" d="M34 46h52M60 32v44"/>',
  "trust-returns": '<path class="pa-stage" d="M24 80V44c0-20 16-32 36-40 20 8 36 20 36 40v36Z"/><path class="pa-floor-trust" d="M14 80h92"/><path class="pa-return-arc" d="M90 26a34 26 0 1 0 10 24"/><path class="pa-return-head" d="M100 38v13H87"/><rect class="pa-paper pa-ink4" x="36" y="46" width="48" height="32" rx="5"/><path class="pa-detail-trust" d="M60 46v32"/>',
  "trust-cod": '<path class="pa-stage" d="M24 80V44c0-20 16-32 36-40 20 8 36 20 36 40v36Z"/><path class="pa-floor-trust" d="M14 80h92"/><rect class="pa-paper pa-ink4" x="26" y="28" width="64" height="42" rx="6"/><circle class="pa-seal" cx="58" cy="49" r="11"/><circle class="pa-solid" cx="58" cy="49" r="3.5"/><circle class="pa-paper pa-ink4" cx="90" cy="66" r="13"/><circle class="pa-coin-ring" cx="90" cy="66" r="6.5"/>',
});
const spot = (key) => `<svg class="spot" viewBox="0 0 120 90" aria-hidden="true" focusable="false">${SPOTS[key]}</svg>`;
/* bz-strings:begin */
const STRINGS = {
  en: {
    "assurance.heading": "Assurance and terms",
    "claim.line": "{guarantor} covers {scope}, up to {limit}. If it goes wrong: {remedy}.",
    "claim.kind.delivery": "Delivery", "claim.kind.returns": "Returns",
    "claim.kind.cod": "Cash on delivery", "claim.kind.protection": "Buyer protection",
    "claim.kind.warranty": "Warranty", "claim.kind.authenticity": "Authenticity",
    "claim.validUntil": "Valid until {date}",
    "identity.legalNameLabel": "Legal name",
    "address.kind.registered": "Registered address", "address.kind.office": "Office",
    "address.kind.warehouse": "Warehouse", "address.kind.returns": "Returns address",
    "contact.alwaysOpen": "Open 24/7",
    "contact.hours": "{days} {opens}–{closes} ({timezone})",
    "engage.heading": "Stay connected",
    "social.facebook": "Facebook", "social.instagram": "Instagram",
    "social.youtube": "YouTube", "social.tiktok": "TikTok",
    "social.x": "X", "social.linkedin": "LinkedIn",
    "payment.heading": "Payment methods", "legal.heading": "Legal",
    "legal.suffix": "{version} · effective {date}",
    "legal.effective": "effective {date}",
    "credential.dbid": "DBID", "credential.tradeLicence": "Trade licence",
    "credential.tin": "TIN", "credential.bin": "BIN",
    "credential.validUntil": "valid until {date}",
    "bottom.backToTop": "Back to top",
    "copyright.line": "Copyright {years} {holder}",
    "copyright.holder": "Copyright {holder}",
    "link.newTab": "(opens in a new tab)",
    "state.loading": "Footer loading",
    "state.errorHeading": "Footer unavailable",
  },
  bn: {
    "assurance.heading": "নিশ্চয়তা ও শর্ত",
    "claim.line": "{guarantor} {scope} কভার করে, সর্বোচ্চ {limit} পর্যন্ত। সমস্যা হলে: {remedy}।",
    "claim.kind.delivery": "ডেলিভারি", "claim.kind.returns": "রিটার্ন",
    "claim.kind.cod": "ক্যাশ অন ডেলিভারি", "claim.kind.protection": "ক্রেতা সুরক্ষা",
    "claim.kind.warranty": "ওয়ারেন্টি", "claim.kind.authenticity": "আসল পণ্য",
    "claim.validUntil": "মেয়াদ {date} পর্যন্ত",
    "identity.legalNameLabel": "আইনি নাম",
    "address.kind.registered": "নিবন্ধিত ঠিকানা", "address.kind.office": "অফিস",
    "address.kind.warehouse": "গুদাম", "address.kind.returns": "রিটার্নের ঠিকানা",
    "contact.alwaysOpen": "সারাক্ষণ খোলা",
    "contact.hours": "{days} {opens}–{closes} ({timezone})",
    "engage.heading": "সংযুক্ত থাকুন",
    "social.facebook": "ফেসবুক", "social.instagram": "ইনস্টাগ্রাম",
    "social.youtube": "ইউটিউব", "social.tiktok": "টিকটক",
    "social.x": "এক্স", "social.linkedin": "লিংকডইন",
    "payment.heading": "পেমেন্টের মাধ্যম", "legal.heading": "আইনি তথ্য",
    "legal.suffix": "{version} · কার্যকর {date}",
    "legal.effective": "কার্যকর {date}",
    "credential.dbid": "ডিবিআইডি", "credential.tradeLicence": "ট্রেড লাইসেন্স",
    "credential.tin": "টিআইএন", "credential.bin": "বিআইএন",
    "credential.validUntil": "মেয়াদ {date} পর্যন্ত",
    "bottom.backToTop": "উপরে ফিরুন",
    "copyright.line": "কপিরাইট {years} {holder}",
    "copyright.holder": "কপিরাইট {holder}",
    "link.newTab": "(নতুন ট্যাবে খুলবে)",
    "state.loading": "ফুটার লোড হচ্ছে",
    "state.errorHeading": "ফুটার পাওয়া যাচ্ছে না",
  },
};
/* bz-strings:end */
const BN_REVIEWED = false;
// Banned unqualified vocabulary: footer list plus the trust union and
// drafted Bangla scan entries. Runtime rejection of the item.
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
  "সারা দেশে ক্যাশ অন ডেলিভারি", "best seller",
];
const normClaim = (s) => bzFold(String(s ?? ""))
  .toLowerCase().replace(/[​‌‍﻿]/g, "")
  .replace(/percent/g, "%").replace(/[-_/]+/g, " ")
  .replace(/[.,;:!?'"()[\]{}]/g, " ").replace(/\s+/g, " ").trim();
const BANNED_N = BANNED.map(normClaim);
const banned = (s) => {
  if (typeof s !== "string" || !s) return false;
  const n = " " + normClaim(s) + " ";
  return BANNED_N.some((b) => n.includes(" " + b + " ")
    || n.includes(" " + b) && /%$/.test(b));
};
const esc = (s) => String(s ?? "").replace(/[&<>"]/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const str = (v) => typeof v === "string" && v.trim() ? v.trim() : null;
const obj = (v) => v && typeof v === "object" && !Array.isArray(v) ? v : null;
const arr = (v) => Array.isArray(v) ? v : [];
const graphemes = (s) => {
  try {
    return [...new Intl.Segmenter(undefined,
      { granularity: "grapheme" }).segment(s)].map((x) => x.segment);
  } catch { return Array.from(s); }
};
// Href allowlist: relative, query, fragment, or absolute https with
// no embedded credentials. Host tel:/mailto: are never accepted.
function hrefOk(h) {
  if (typeof h !== "string" || !h || /[\s\\]/.test(h)
    || /[\u0000-\u001f\u007f]/.test(h) || h.startsWith("//")) return false;
  if (/^https:\/\//i.test(h)) {
    try {
      const u = new URL(h);
      return u.protocol === "https:" && !u.username && !u.password
        && !!u.hostname;
    } catch { return false; }
  }
  return !/^[a-z][a-z0-9+.-]*:/i.test(h);
}
function domainOk(h, domain) {
  if (!hrefOk(h) || !/^https:\/\//i.test(h)) return false;
  try {
    const host = new URL(h).hostname.toLowerCase();
    return host === domain || host.endsWith("." + domain);
  } catch { return false; }
}
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const validDate = (s) => typeof s === "string" && ISO_DATE.test(s)
  && !Number.isNaN(Date.parse(s + "T00:00:00Z"))
  && new Date(s + "T00:00:00Z").toISOString().slice(0, 10) === s;
// Offset-bearing datetime, or a plain ISO date read as that day.
function instant(s) {
  if (typeof s !== "string") return null;
  if (ISO_DATE.test(s)) return validDate(s) ? Date.parse(s + "T23:59:59Z") : null;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:?\d{2})$/i.test(s)) return null;
  const t = Date.parse(s);
  return Number.isNaN(t) ? null : t;
}
const CSS = `
:host{display:block;container-type:inline-size;container-name:bz-shell;color-scheme:light;
--_surface:var(--bz-surface,#FFFDF7);--_surface-muted:var(--bz-surface-muted,#F0E7D3);
--_surface-inset:var(--bz-surface-inset,#EAE0C9);--_text:var(--bz-text,#1D2A23);
--_text-muted:var(--bz-text-muted,#4C5A50);--_border:var(--bz-border,#D9CFB8);
--_border-strong:var(--bz-border-strong,#776F5C);--_primary:var(--bz-primary,#09555B);
--_primary-soft:var(--bz-primary-soft,#DCEEE9);--_primary-text:var(--bz-primary-text,#06444A);
--_danger-text:var(--bz-danger-text,#9C1F18);--_danger-tint:var(--bz-danger-tint,#F9E3DE);
--_focus-ring:var(--bz-focus-ring,#063F4A);--_focus-inner:var(--bz-focus-inner,#FFFFFF);
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto);
--_font-mono:var(--bz-font-mono,ui-monospace,"SF Mono",Menlo,Consolas,monospace);
--_sp-1:var(--bz-space-1,0.125rem);--_sp-3:var(--bz-space-3,0.375rem);--_sp-4:var(--bz-space-4,0.5rem);
--_sp-5:var(--bz-space-5,0.75rem);--_sp-6:var(--bz-space-6,1rem);
--_sp-8:var(--bz-space-8,1.5rem);
--_sp-9:var(--bz-space-9,2rem);
--_sp-11:var(--bz-space-11,3rem);--_radius-sm:var(--bz-radius-sm,8px);
--_radius-md:var(--bz-radius-md,12px);--_radius-pill:var(--bz-radius-pill,999px);
--_control-h-min:var(--bz-control-h-min,max(44px, 2.75rem));
--_duration-1:var(--bz-duration-1,120ms);--_duration-2:var(--bz-duration-2,180ms);
--_ease-standard:var(--bz-ease-standard,cubic-bezier(0.4, 0, 0.2, 1));--_period-shimmer:var(--bz-period-shimmer,1400ms);--_ease-linear:var(--bz-ease-linear,linear);
--_shell-max:var(--bz-shell-max,75rem);--_shell-reading:var(--bz-shell-reading,45rem);
color:var(--_text);font-family:var(--_font),"Noto Sans Bengali","Hind Siliguri","Noto Sans",Arial,sans-serif}
@media(prefers-color-scheme:dark){:host(:not([theme="light"])){color-scheme:dark;
--_surface:var(--bz-surface,#1E1C1A);--_surface-muted:var(--bz-surface-muted,#272421);
--_surface-inset:var(--bz-surface-inset,#0F0E0C);--_text:var(--bz-text,#F7ECDE);
--_text-muted:var(--bz-text-muted,#CDBFAC);--_border:var(--bz-border,#4B463F);
--_border-strong:var(--bz-border-strong,#958A7A);--_primary:var(--bz-primary,#1DA3C2);
--_primary-soft:var(--bz-primary-soft,#1E3438);--_primary-text:var(--bz-primary-text,#41CBEB);
--_danger-text:var(--bz-danger-text,#FF8E80);--_danger-tint:var(--bz-danger-tint,#4E251E);
--_focus-ring:var(--bz-focus-ring,#A2D8FF);--_focus-inner:var(--bz-focus-inner,#0D1114)}}
:host([theme="dark"]){color-scheme:dark;--_surface:#1E1C1A;--_surface-muted:#272421;
--_surface-inset:#0F0E0C;--_text:#F7ECDE;--_text-muted:#CDBFAC;--_border:#4B463F;
--_border-strong:#958A7A;--_primary:#1DA3C2;--_primary-soft:#1E3438;
--_primary-text:#41CBEB;--_danger-text:#FF8E80;--_danger-tint:#4E251E;
--_focus-ring:#A2D8FF;--_focus-inner:#0D1114;}
:host([theme="light"]){color-scheme:light;--_surface:#FFFDF7;--_surface-muted:#F0E7D3;
--_surface-inset:#EAE0C9;--_text:#1D2A23;--_text-muted:#4C5A50;--_border:#D9CFB8;
--_border-strong:#776F5C;--_primary:#09555B;--_primary-soft:#DCEEE9;
--_primary-text:#06444A;--_danger-text:#9C1F18;--_danger-tint:#F9E3DE;
--_focus-ring:#063F4A;--_focus-inner:#FFFFFF;}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
:host([motion="reduce"]) *{transition:none!important;animation:none!important}
*{box-sizing:border-box}[hidden]{display:none!important}bdi{unicode-bidi:isolate}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
footer{background:var(--_surface-muted);border-block-start:1px solid var(--_border);font-size:.875rem;line-height:1.5}
footer:lang(bn),footer [lang="bn"]{line-height:1.65}
.wrap{--_gutter:var(--bz-gutter,16px);inline-size:min(100%,var(--_shell-max));margin-inline:auto;
padding-inline:max(var(--_gutter),env(safe-area-inset-left),env(safe-area-inset-right))}
@container bz-shell (min-width:560px){.wrap{--_gutter:var(--bz-gutter,20px)}}
@container bz-shell (min-width:768px){.wrap{--_gutter:var(--bz-gutter,24px)}}
@container bz-shell (min-width:1024px){.wrap{--_gutter:var(--bz-gutter,32px)}}
.region.div{border-block-start:1px solid var(--_border)}
h2,h3,h4,p,ul,address{margin:0}ul{list-style:none;padding:0}
.lab{font-size:.75rem;font-weight:600;line-height:1.4;letter-spacing:.06em;text-transform:uppercase;color:var(--_text)}
.lab:lang(bn),[lang="bn"] .lab{letter-spacing:0;text-transform:none;line-height:1.5}
a{color:var(--_text-muted);text-decoration:none;transition:color var(--_duration-1) var(--_ease-standard)}
a:focus-visible,button:focus-visible{outline:none;box-shadow:0 0 0 2px var(--_focus-inner),0 0 0 4px var(--_focus-ring);border-radius:var(--_radius-sm)}
@media(hover:hover){a:hover{color:var(--_primary-text);text-decoration:underline;text-underline-offset:3px}}
a:active{color:var(--_primary-text);text-decoration:underline}
.ic{flex:none;display:block}.ic[data-flip]:dir(rtl){transform:scaleX(-1)}
.rowlink{display:flex;align-items:center;gap:var(--_sp-3);min-block-size:var(--_control-h-min);padding-block:var(--_sp-3);overflow-wrap:anywhere}
.inline-link{display:inline-flex;align-items:center;gap:var(--_sp-3);min-block-size:var(--_control-h-min);color:var(--_primary-text);text-decoration:underline;text-underline-offset:3px}
.assure{background:var(--_surface);padding-block:var(--_sp-6)}
.claims{display:grid;gap:var(--_sp-5)}
@container bz-shell (min-width:560px){.claims{gap:var(--_sp-6)}
.claims.n1{max-inline-size:var(--_shell-reading)}
.claims.n2{grid-template-columns:repeat(2,minmax(0,1fr))}
.claims.n3{grid-template-columns:repeat(3,minmax(0,1fr))}}
.claim{display:flex;gap:var(--_sp-5);align-items:flex-start;min-inline-size:0}
.claim.iconkind{gap:var(--_sp-4)}.claim.iconkind .ic{color:var(--_text);margin-block-start:var(--_sp-1)}
.spot{inline-size:72px;block-size:auto;flex:none}
@container bz-shell (min-width:560px){.spot{inline-size:96px}}
.pa-stage{fill:var(--_primary-soft)}.pa-paper{fill:var(--_surface)}
.pa-solid{fill:var(--_primary)}
.pa-seal{fill:var(--_primary-soft);stroke:var(--_primary);stroke-width:3.5}
.pa-ink4{stroke:var(--_text);stroke-width:4;stroke-linejoin:round}
.pa-floor-trust{fill:none;stroke:var(--_text);stroke-width:4;stroke-linecap:round}
.pa-detail-trust{fill:none;stroke:var(--_text);stroke-width:3;stroke-linecap:round}
.pa-return-arc,.pa-return-head{fill:none;stroke:var(--_primary);stroke-width:4;stroke-linecap:round;stroke-linejoin:round}
.pa-coin-ring{fill:none;stroke:var(--_primary);stroke-width:3}
.claim h3,.claim h4{font-size:.875rem;font-weight:600;line-height:1.4;color:var(--_text)}
.claim .line{max-inline-size:52ch;color:var(--_text);overflow-wrap:anywhere}
.claim .until{font-size:.8125rem;color:var(--_text-muted)}
.main{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--_sp-8);padding-block:var(--_sp-9)}
@container bz-shell (min-width:768px){.main{padding-block:var(--_sp-11)}}
@container bz-shell (min-width:1200px){.main{gap:var(--_sp-9)}}
.cols{display:contents}
.identity,.engage{min-inline-size:0}
.lockup{display:flex;align-items:center;gap:var(--_sp-3);min-block-size:var(--_control-h-min)}
.lockup a{display:flex;align-items:center;gap:var(--_sp-3);min-block-size:var(--_control-h-min);color:var(--_text)}
::slotted([slot="logo"]){max-block-size:28px;inline-size:auto;pointer-events:none}
.wordmark{font-size:1.375rem;font-weight:700;line-height:1.2;color:var(--_text);overflow-wrap:anywhere}
.stack{display:grid;gap:var(--_sp-4);margin-block-start:var(--_sp-4)}
.stack:empty{display:none}
.legalname{font-weight:600;color:var(--_text)}
.blurb{max-inline-size:42ch;color:var(--_text-muted);overflow-wrap:anywhere}
.addr{font-style:normal;color:var(--_text)}
.addr .lab{display:block;margin-block-end:var(--_sp-3);color:var(--_text-muted)}
.contact{margin-block-start:var(--_sp-5)}
.contact li{min-block-size:var(--_control-h-min)}
.contact .crow{display:flex;align-items:center;gap:var(--_sp-4);min-block-size:var(--_control-h-min);padding-block:var(--_sp-3);color:var(--_text)}
.contact a.crow{color:var(--_primary-text);text-decoration:underline;text-underline-offset:3px}
.contact .ic{color:var(--_primary-text)}
.contact .note{display:block;font-size:.8125rem;line-height:1.6;color:var(--_text-muted);
padding-inline-start:calc(var(--_sp-6) + var(--_sp-1) + var(--_sp-4));padding-block-end:var(--_sp-3)}
.col{min-inline-size:0}
.col .chead{margin-block-end:var(--_sp-4)}
.trig{display:flex;align-items:center;justify-content:space-between;gap:var(--_sp-4);
inline-size:100%;min-block-size:var(--_control-h-min);padding:var(--_sp-3) 0;
background:none;border:0;border-block-end:1px solid var(--_border);color:var(--_text);
font:inherit;text-align:start;cursor:pointer}
.trig .lab{font-size:.75rem}
.trig[aria-expanded="true"] .lab{font-weight:700}
.trig .ic{transition:transform var(--_duration-2) var(--_ease-standard)}
.trig[aria-expanded="true"] .ic{transform:rotate(180deg)}
.trig:focus-visible{box-shadow:inset 0 0 0 2px var(--_focus-inner),inset 0 0 0 4px var(--_focus-ring)}
@media(hover:hover){.trig:hover .lab{color:var(--_primary-text)}}
.col a[aria-current="page"]{color:var(--_text);font-weight:600;text-decoration:underline;text-underline-offset:3px}
.disabled{display:flex;flex-wrap:wrap;align-items:center;min-block-size:var(--_control-h-min);
padding-block:var(--_sp-3);color:var(--_text-muted)}
.disabled .why{flex-basis:100%;font-size:.8125rem;color:var(--_text-muted)}
.engage{display:grid;gap:var(--_sp-6);align-content:start}
.engage.full{grid-column:1/-1}
.news{min-inline-size:0}
@container bz-shell (min-width:768px){.engage.full{display:flex;flex-wrap:wrap;gap:var(--_sp-8)}
.engage.full>*{flex:1 1 260px;min-inline-size:min(260px,100%)}}
.pay{padding-block:var(--_sp-6)}
.pay .lab,.legalrow .lab{margin-block-end:var(--_sp-4)}
.chips{display:flex;flex-wrap:wrap;gap:var(--_sp-4)}
.chip{display:inline-flex;align-items:center;gap:var(--_sp-4);block-size:32px;max-inline-size:100%;
padding-inline:var(--_sp-5);background:var(--_surface);border:1px solid var(--_border-strong);
border-radius:var(--_radius-pill);color:var(--_text);font-weight:600}
.chip .clab{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.notes{display:grid;gap:var(--_sp-3);margin-block-start:var(--_sp-4);max-inline-size:var(--_shell-reading);
font-size:.8125rem;line-height:1.6;color:var(--_text)}
.legalrow{padding-block:var(--_sp-5)}
.legallist{display:grid}
@container bz-shell (min-width:768px){.legallist{display:flex;flex-wrap:wrap;column-gap:var(--_sp-6)}}
.legallist a{display:inline-flex;align-items:center;gap:var(--_sp-3);
min-block-size:var(--_control-h-min);font-size:.8125rem}
.suffix{color:var(--_text-muted)}
.bottom{display:flex;flex-wrap:wrap;align-items:center;column-gap:var(--_sp-8);
row-gap:var(--_sp-4);padding-block:var(--_sp-6) calc(var(--_sp-6) + env(safe-area-inset-bottom))}
.creds{display:flex;flex-wrap:wrap;column-gap:var(--_sp-8);row-gap:var(--_sp-3);font-size:.8125rem}
.cred .v{font-family:var(--_font-mono);font-variant-numeric:tabular-nums;unicode-bidi:isolate}
.cred .meta{color:var(--_text-muted)}
.copy{font-size:.75rem;line-height:1.55;color:var(--_text-muted);max-inline-size:72ch}
.top{margin-inline-start:auto}
.err{display:flex;gap:var(--_sp-5);align-items:flex-start;margin-block:var(--_sp-6);
padding:var(--_sp-6);background:var(--_danger-tint);border:1px solid var(--_border);
border-radius:var(--_radius-md)}
.err .ic{color:var(--_danger-text);flex:none;margin-block-start:var(--_sp-1)}
.err h2,.err h3{font-size:.9375rem;color:var(--_danger-text);margin-block-end:var(--_sp-3)}
.retry{min-block-size:48px;margin-block-start:var(--_sp-5);padding-inline:var(--_sp-6);
background:var(--_surface);border:1px solid var(--_border-strong);
border-radius:var(--_radius-md);color:var(--_text);font:inherit;
font-size:.9375rem;font-weight:600;cursor:pointer}
.skel{display:grid;gap:var(--_sp-6);padding-block:var(--_sp-9)}
.sk{background:var(--_surface-inset);border-radius:var(--_radius-sm);block-size:14px;position:relative;overflow:hidden}
.sk::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,transparent,var(--_surface),transparent);animation:sh var(--_period-shimmer) var(--_ease-linear) infinite}
.sk.w40{inline-size:40%}.sk.w70{inline-size:70%}.sk.chipsk{inline-size:140px;block-size:32px;border-radius:var(--_radius-pill)}
.skrow{display:flex;gap:var(--_sp-4);flex-wrap:wrap}
:host{--_dir:1}:host(:dir(rtl)){--_dir:-1}
:host([data-bz-offscreen]) .sk::after{animation-play-state:paused}
@keyframes sh{from{transform:translateX(calc(-100% * var(--_dir)))}to{transform:translateX(calc(100% * var(--_dir)))}}
@media(prefers-reduced-motion:reduce){.sk::after{display:none}*{transition:none!important;animation:none!important}}
/* Design variants: footer[data-variant] marker; default above
   unchanged. Chrome only; slotted logo/newsletter keep own design. */
footer{--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-peach:#FFD9B8;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-clay-mid:#FFE3CF;--_v-mint:#E8F7EE;--_v-rose-pale:#FDE8EC;--_v-mint-soft:#BFE0D6;--_v-amber-dark:#E08A00;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;--_v-amber-soft:#FFE3B3;--_v-teal-soft:#C7F0EA;--_v-peach-soft:#FFD9C7;--_v-gold-pale:#FFF3CF;--_v-gold2:#FFE0A1;--_v-gold-deep:#F7C65C;--_v-sand:#FFE7CF;--_accent:var(--bz-accent,#F0A202);}
footer.dv{position:relative;border-block-start:4px solid var(--_primary);box-shadow:inset 0 1px 0 color-mix(in srgb,var(--_v-ink) 8%,transparent)}
footer.dv .assure{background:transparent}
footer.dv .lab{letter-spacing:.09em}
footer.dv .lab:lang(bn),footer.dv [lang="bn"] .lab{letter-spacing:0;text-transform:none}
footer.dv .wordmark{font-size:1.625rem;letter-spacing:-.02em}
footer.dv .lockup{position:relative;border-radius:var(--_radius-md)}
footer.dv .wordmark:lang(bn),footer.dv .top a:lang(bn){text-transform:none;font-style:normal;letter-spacing:0}
footer.dv-premium-river .lockup,footer.dv-night-market .lockup{overflow:hidden;padding:var(--_sp-3)}
footer.dv .claim{padding:var(--_sp-6);background:var(--_surface);border:1px solid var(--_border);border-radius:var(--_radius-md);box-shadow:0 1px 2px color-mix(in srgb,var(--_v-ink) 6%,transparent),0 8px 24px color-mix(in srgb,var(--_v-ink) 7%,transparent)}
footer.dv .claim h3,footer.dv .claim h4{font-size:.9375rem;letter-spacing:-.01em}
footer.dv .spot{inline-size:56px}
footer.dv .news{padding:var(--_sp-6);background:var(--_surface);border:1px solid var(--_border);border-radius:var(--_radius-md);box-shadow:0 1px 2px color-mix(in srgb,var(--_v-ink) 6%,transparent),0 8px 24px color-mix(in srgb,var(--_v-ink) 7%,transparent)}
footer.dv .chip{block-size:36px;border-color:var(--_border);box-shadow:0 1px 2px color-mix(in srgb,var(--_v-ink) 7%,transparent);font-size:.8125rem;letter-spacing:.01em}
footer.dv .top a{padding-inline:var(--_sp-5);border:1px solid var(--_border);border-radius:var(--_radius-pill);background:var(--_surface)}
footer.dv a:focus-visible,footer.dv button:focus-visible{outline:2px solid var(--_focus-ring);outline-offset:2px;box-shadow:none}
@container bz-shell (min-width:560px){footer.dv .spot{inline-size:64px}}
@container bz-shell (min-width:1024px){footer.dv .main{gap:var(--_sp-9)}footer.dv .wordmark{font-size:1.75rem}}
footer.dv-loud-bazaar{--_surface:var(--_v-paper);--_surface-muted:var(--_v-cream);--_surface-inset:var(--_v-gold-soft);--_text:var(--_v-ink);--_text-muted:color-mix(in srgb,var(--_v-ink) 70%,var(--_v-cream));--_border:color-mix(in srgb,var(--_v-marigold) 55%,var(--_v-cream));--_border-strong:var(--_v-amber-dark);--_primary:var(--_v-green-dark);--_primary-soft:var(--_v-mint-soft);--_primary-text:var(--_v-green-dark);--_danger-text:var(--_v-red);--_danger-tint:var(--_v-rose-pale);--_focus-ring:var(--_v-red);--_focus-inner:var(--_v-paper);border-block-start:6px solid var(--_v-marigold)}
footer.dv-loud-bazaar .region.div{border-block-start:2px dashed var(--_v-marigold)}
footer.dv-loud-bazaar .lab{color:var(--_v-red)}
footer.dv-loud-bazaar .lockup{box-shadow:inset 0 -4px 0 var(--_v-gold)}
footer.dv-loud-bazaar .wordmark{text-transform:uppercase;font-weight:800;color:var(--_v-green-dark)}
footer.dv-loud-bazaar .claim{background:var(--_v-mint);border:2px solid var(--_v-green-dark);border-radius:44px 44px 18px 18px;box-shadow:0 14px 28px color-mix(in srgb,var(--_v-marigold) 34%,transparent)}
footer.dv-loud-bazaar .news{border:2px solid var(--_v-marigold);border-radius:36px 36px 18px 18px;background:var(--_v-gold-soft)}
footer.dv-loud-bazaar .chip{background:var(--_v-marigold);border-color:var(--_v-amber-dark);color:var(--_v-ink);font-weight:800}
footer.dv-loud-bazaar .trig{border-block-end:2px dashed var(--_v-marigold)}
footer.dv-loud-bazaar .contact .ic{color:var(--_v-red)}
footer.dv-loud-bazaar .top a{background:var(--_v-red);border-color:var(--_v-red);color:var(--_v-cream);font-weight:800}
footer.dv-premium-river{--_surface:color-mix(in srgb,var(--_v-green-dark) 58%,var(--_v-night));--_surface-muted:color-mix(in srgb,var(--_v-green-dark) 74%,var(--_v-night));--_surface-inset:var(--_v-night);--_text:var(--_v-cream);--_text-muted:color-mix(in srgb,var(--_v-cream) 74%,var(--_v-green-dark));--_border:color-mix(in srgb,var(--_accent) 38%,transparent);--_border-strong:var(--_accent);--_primary:var(--_accent);--_primary-soft:color-mix(in srgb,var(--_v-cream) 10%,transparent);--_primary-text:var(--_accent);--_danger-text:var(--_v-pink-soft);--_danger-tint:var(--_v-indigo);--_focus-ring:var(--_accent);--_focus-inner:var(--_v-night);border-block-start:1px solid var(--_accent)}
footer.dv-premium-river .region.div{border-block-start:1px solid color-mix(in srgb,var(--_accent) 28%,transparent)}
footer.dv-premium-river .lab{color:var(--_v-gold-deep);letter-spacing:.18em;font-size:.6875rem}
footer.dv-premium-river .wordmark{font-family:serif;font-weight:400;font-size:1.875rem;letter-spacing:0;color:var(--_v-cream)}
footer.dv-premium-river .claim,footer.dv-premium-river .news{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 34%,transparent);border-radius:8px;box-shadow:0 18px 36px color-mix(in srgb,var(--_v-night) 45%,transparent)}
footer.dv-premium-river .claim h3,footer.dv-premium-river .claim h4{font-family:serif;font-weight:400;font-size:1.0625rem;color:var(--_v-cream)}
footer.dv-premium-river .chip{background:transparent;border-color:color-mix(in srgb,var(--_accent) 45%,transparent);color:var(--_v-gold2);box-shadow:none}
footer.dv-premium-river .trig{border-block-end:1px solid color-mix(in srgb,var(--_accent) 28%,transparent)}
footer.dv-premium-river .contact .ic{color:var(--_accent)}
footer.dv-premium-river .top a{background:transparent;border-color:var(--_accent);border-radius:8px;color:var(--_accent);letter-spacing:.12em;text-transform:uppercase;font-size:.75rem}
footer.dv-neo-brutal{--_surface:var(--_v-paper);--_surface-muted:var(--_v-paper);--_surface-inset:var(--_v-grey);--_text:var(--_v-ink);--_text-muted:color-mix(in srgb,var(--_v-ink) 74%,var(--_v-paper));--_border:var(--_v-ink);--_border-strong:var(--_v-ink);--_primary:var(--_v-pink);--_primary-soft:var(--_v-pink-soft);--_primary-text:color-mix(in srgb,var(--_v-pink) 72%,var(--_v-ink));--_danger-text:var(--_v-red);--_danger-tint:var(--_v-rose-pale);--_focus-ring:var(--_v-ink);--_focus-inner:var(--_v-yellow);border-block-start:3px solid var(--_v-ink);box-shadow:inset 0 8px 0 var(--_v-yellow)}
footer.dv-neo-brutal .region.div{border-block-start:3px solid var(--_v-ink)}
footer.dv-neo-brutal .col .lab,footer.dv-neo-brutal .pay .lab,footer.dv-neo-brutal .legalrow .lab,footer.dv-neo-brutal .engage .lab{display:inline-block;padding:var(--_sp-1) var(--_sp-4);background:var(--_v-yellow);border:2px solid var(--_v-ink);box-shadow:3px 3px 0 var(--_v-ink);color:var(--_v-ink)}
footer.dv-neo-brutal .wordmark{text-transform:uppercase;font-weight:900;color:var(--_v-ink)}
footer.dv-neo-brutal .claim{background:var(--_v-paper);border:3px solid var(--_v-ink);border-radius:0;box-shadow:6px 6px 0 var(--_v-ink)}
footer.dv-neo-brutal .news{background:var(--_v-paper);border:3px solid var(--_v-ink);border-radius:0;box-shadow:8px 8px 0 var(--_v-ink)}
footer.dv-neo-brutal .chip{background:var(--_v-yellow);border:3px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-ink);color:var(--_v-ink);font-weight:800}
footer.dv-neo-brutal .chips li:nth-child(2){background:var(--_v-blue-soft)}
footer.dv-neo-brutal .chips li:nth-child(3){background:var(--_v-green-soft)}
footer.dv-neo-brutal .chips li:nth-child(4){background:var(--_v-pink-soft)}
footer.dv-neo-brutal .chips li:nth-child(5){background:var(--_v-lilac-soft)}
footer.dv-neo-brutal .chips li:nth-child(6){background:var(--_v-amber-soft)}
footer.dv-neo-brutal .chips li:nth-child(7){background:var(--_v-teal-soft)}
footer.dv-neo-brutal .chips li:nth-child(8){background:var(--_v-peach-soft)}
footer.dv-neo-brutal .trig{padding:var(--_sp-3) var(--_sp-4);background:var(--_v-yellow);border:3px solid var(--_v-ink)}
footer.dv-neo-brutal .top a{background:var(--_v-pink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-ink);color:var(--_v-cream);font-weight:800;text-transform:uppercase}
footer.dv-rickshaw-art{--_surface:var(--_v-paper);--_surface-muted:var(--_v-paper);--_surface-inset:var(--_v-gold-pale);--_text:var(--_v-ink);--_text-muted:color-mix(in srgb,var(--_v-ink) 70%,var(--_v-paper));--_border:color-mix(in srgb,var(--_v-green) 45%,var(--_v-paper));--_border-strong:var(--_v-green);--_primary:var(--_v-green);--_primary-soft:var(--_v-gold-pale);--_primary-text:var(--_v-green-dark);--_danger-text:var(--_v-red);--_danger-tint:var(--_v-rose-pale);--_focus-ring:var(--_v-green-dark);--_focus-inner:var(--_v-paper);border-block-start:0;padding-block-start:var(--_sp-5);background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_v-green-dark) 78px 104px) top/100% 14px no-repeat,var(--_v-paper)}
footer.dv-rickshaw-art .region.div{border-block-start:3px dashed color-mix(in srgb,var(--_v-green) 55%,transparent)}
footer.dv-rickshaw-art .lab{color:var(--_v-red)}
footer.dv-rickshaw-art .wordmark{font-weight:800;color:var(--_v-green-dark)}
footer.dv-rickshaw-art .claim{background:var(--_v-gold-pale);border:3px dashed color-mix(in srgb,var(--_v-green) 55%,transparent);border-radius:20px;box-shadow:0 10px 22px color-mix(in srgb,var(--_v-red) 14%,transparent)}
footer.dv-rickshaw-art .news{background:var(--_v-paper);border:3px dashed color-mix(in srgb,var(--_v-red) 55%,transparent);border-radius:20px}
footer.dv-rickshaw-art .chip{background:var(--_v-gold-pale);border:2px dashed var(--_v-green);color:var(--_v-green-dark);font-weight:700}
footer.dv-rickshaw-art .trig{border-block-end:3px dashed color-mix(in srgb,var(--_v-green) 55%,transparent)}
footer.dv-rickshaw-art .contact .ic{color:var(--_v-red)}
footer.dv-rickshaw-art .top a{background:var(--_v-green);border-color:var(--_v-green);color:var(--_v-cream);font-weight:700}
footer.dv-swiss-grid{--_surface:var(--_v-grey);--_surface-muted:var(--_v-paper);--_surface-inset:var(--_v-grey);--_text:var(--_v-ink);--_text-muted:color-mix(in srgb,var(--_v-ink) 68%,var(--_v-paper));--_border:color-mix(in srgb,var(--_v-ink) 18%,var(--_v-paper));--_border-strong:var(--_v-ink);--_primary:var(--_v-swiss);--_primary-soft:var(--_v-rose-pale);--_primary-text:var(--_v-swiss);--_danger-text:var(--_v-swiss);--_danger-tint:var(--_v-rose-pale);--_focus-ring:var(--_v-swiss);--_focus-inner:var(--_v-paper);border-block-start:8px solid var(--_v-swiss);box-shadow:none}
footer.dv-swiss-grid .region.div{border-block-start:2px solid var(--_v-ink)}
footer.dv-swiss-grid .lab{color:var(--_v-ink);letter-spacing:.14em}
footer.dv-swiss-grid .lab::before{content:"";display:inline-block;inline-size:8px;block-size:8px;margin-inline-end:var(--_sp-3);background:var(--_v-swiss)}
footer.dv-swiss-grid .wordmark{font-weight:800;letter-spacing:-.03em;color:var(--_v-ink)}
footer.dv-swiss-grid .claim{background:var(--_v-grey);border:0;border-inline-start:6px solid var(--_v-swiss);border-radius:0;box-shadow:none}
footer.dv-swiss-grid .claim h3,footer.dv-swiss-grid .claim h4{letter-spacing:-.02em}
footer.dv-swiss-grid .news{background:var(--_v-paper);border:2px solid var(--_v-ink);border-inline-start:6px solid var(--_v-swiss);border-radius:0;box-shadow:none}
footer.dv-swiss-grid .chip{background:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:0;box-shadow:none;color:var(--_v-ink);font-weight:700}
footer.dv-swiss-grid .trig{border-block-end:2px solid var(--_v-ink)}
footer.dv-swiss-grid .contact .ic{color:var(--_v-swiss)}
footer.dv-swiss-grid .top a{background:var(--_v-ink);border-color:var(--_v-ink);border-radius:0;color:var(--_v-paper);font-weight:700}
footer.dv-night-market{--_surface:var(--_v-indigo);--_surface-muted:var(--_v-night);--_surface-inset:var(--_v-night);--_text:var(--_v-cream);--_text-muted:color-mix(in srgb,var(--_v-cream) 72%,var(--_v-violet));--_border:color-mix(in srgb,var(--_v-violet) 42%,transparent);--_border-strong:var(--_v-lilac);--_primary:var(--_v-violet);--_primary-soft:color-mix(in srgb,var(--_v-violet) 28%,var(--_v-night));--_primary-text:var(--_v-lilac);--_danger-text:var(--_v-pink-soft);--_danger-tint:var(--_v-indigo);--_focus-ring:var(--_v-lilac);--_focus-inner:var(--_v-night);border-block-start:0;box-shadow:inset 0 1px 0 color-mix(in srgb,var(--_v-violet) 45%,transparent);background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta)) top/100% 3px no-repeat,radial-gradient(60% 120% at 85% 0,color-mix(in srgb,var(--_v-magenta) 22%,transparent),transparent 70%),linear-gradient(160deg,var(--_v-night),var(--_v-indigo))}
footer.dv-night-market .region.div{border-block-start:1px solid color-mix(in srgb,var(--_v-cream) 14%,transparent)}
footer.dv-night-market .lab{color:var(--_v-lilac);letter-spacing:.16em}
footer.dv-night-market .wordmark{background:linear-gradient(90deg,var(--_v-lilac),var(--_v-magenta));-webkit-background-clip:text;background-clip:text;color:transparent;font-weight:800}
footer.dv-night-market .claim{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_v-violet) 45%,transparent);border-radius:24px;box-shadow:0 18px 40px color-mix(in srgb,var(--_v-magenta) 30%,transparent)}
footer.dv-night-market .news{position:relative;overflow:hidden;background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_v-violet) 45%,transparent);border-radius:24px;box-shadow:0 18px 40px color-mix(in srgb,var(--_v-magenta) 26%,transparent)}
footer.dv-night-market .chip{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border-color:color-mix(in srgb,var(--_v-cream) 18%,transparent);color:var(--_v-cream);box-shadow:none}
footer.dv-night-market .trig{border-block-end:1px solid color-mix(in srgb,var(--_v-cream) 14%,transparent)}
footer.dv-night-market .contact .ic{color:var(--_v-lilac)}
footer.dv-night-market .top a{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));border-color:transparent;color:var(--_v-cream);font-weight:800;box-shadow:0 12px 26px color-mix(in srgb,var(--_v-magenta) 36%,transparent)}
footer.dv-deal-machine{--_surface:var(--_v-paper);--_surface-muted:var(--_v-cream2);--_surface-inset:var(--_v-sand);--_text:var(--_v-ink);--_text-muted:color-mix(in srgb,var(--_v-ink) 70%,var(--_v-cream2));--_border:var(--_v-sand);--_border-strong:var(--_v-orange);--_primary:var(--_v-orange);--_primary-soft:var(--_v-sand);--_primary-text:color-mix(in srgb,var(--_v-orange) 76%,var(--_v-ink));--_danger-text:var(--_v-red);--_danger-tint:var(--_v-rose-pale);--_focus-ring:var(--_v-orange);--_focus-inner:var(--_v-paper);border-block-start:6px solid var(--_v-orange);background:linear-gradient(180deg,color-mix(in srgb,var(--_v-sand) 55%,var(--_v-cream2)),var(--_v-cream2))}
footer.dv-deal-machine .region.div{border-block-start:2px dashed var(--_v-sand)}
footer.dv-deal-machine .main{gap:var(--_sp-6);padding-block:var(--_sp-8)}
footer.dv-deal-machine .lab{color:var(--_v-orange);letter-spacing:.12em}
footer.dv-deal-machine .wordmark{text-transform:uppercase;font-style:italic;font-weight:900;color:var(--_v-ink)}
footer.dv-deal-machine .claim{background:var(--_v-paper);border:1px solid var(--_v-sand);border-radius:12px;box-shadow:0 10px 24px color-mix(in srgb,var(--_v-orange) 18%,transparent)}
footer.dv-deal-machine .claim h3,footer.dv-deal-machine .claim h4{font-weight:800}
footer.dv-deal-machine .news{background:var(--_v-paper);border:2px solid var(--_v-orange);border-radius:12px}
footer.dv-deal-machine .chip{background:var(--_v-peach);border-color:var(--_v-orange);border-radius:9px;color:var(--_v-ink);font-weight:800}
footer.dv-deal-machine .trig{padding-inline:var(--_sp-4);background:var(--_v-sand);border-block-end:2px solid var(--_v-orange)}
footer.dv-deal-machine .contact .ic{color:var(--_v-orange)}
footer.dv-deal-machine .bottom{padding-inline:var(--_sp-6);background:var(--_v-peach);border:1px solid var(--_v-sand);border-radius:12px}
footer.dv-deal-machine .top a{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));border-color:transparent;border-radius:9px;color:var(--_v-cream);font-weight:800;text-transform:uppercase}
footer.dv-soft-clay{--_surface:var(--_v-paper);--_surface-muted:var(--_v-clay-bg);--_surface-inset:var(--_v-clay-pale);--_text:var(--_v-clay-ink);--_text-muted:color-mix(in srgb,var(--_v-clay-ink) 72%,var(--_v-clay-bg));--_border:var(--_v-clay-pale);--_border-strong:var(--_v-clay-soft);--_primary:var(--_v-clay);--_primary-soft:var(--_v-clay-pale);--_primary-text:color-mix(in srgb,var(--_v-clay) 80%,var(--_v-clay-ink));--_danger-text:var(--_v-red);--_danger-tint:var(--_v-rose-pale);--_focus-ring:var(--_v-clay);--_focus-inner:var(--_v-paper);border-block-start:4px solid var(--_v-clay-soft);background:linear-gradient(180deg,var(--_v-clay-bg),color-mix(in srgb,var(--_v-clay-pale) 55%,var(--_v-clay-bg)));box-shadow:inset 0 1px 0 var(--_v-paper)}
footer.dv-soft-clay .region.div{border-block-start:2px dashed var(--_v-clay-soft)}
footer.dv-soft-clay .lab{color:var(--_v-clay)}
footer.dv-soft-clay .wordmark{font-weight:800;color:var(--_v-clay-ink)}
footer.dv-soft-clay .claim{background:linear-gradient(150deg,var(--_v-paper),var(--_v-clay-mid));border:1px solid var(--_v-clay-pale);border-radius:32px;box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-paper) 62%,transparent),inset 0 -10px 18px color-mix(in srgb,var(--_v-clay) 14%,transparent),0 16px 32px color-mix(in srgb,var(--_v-clay) 18%,transparent)}
footer.dv-soft-clay .news{background:var(--_v-paper);border:1px solid var(--_v-clay-pale);border-radius:32px;box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-paper) 62%,transparent),inset 0 -10px 18px color-mix(in srgb,var(--_v-clay) 12%,transparent)}
footer.dv-soft-clay .chip{background:var(--_v-clay-pale);border-color:var(--_v-clay-soft);color:var(--_v-clay-ink);box-shadow:inset 0 4px 8px color-mix(in srgb,var(--_v-paper) 55%,transparent)}
footer.dv-soft-clay .trig{padding-inline:var(--_sp-5);background:var(--_v-clay-pale);border:1px solid var(--_v-clay-soft);border-radius:var(--_radius-pill)}
footer.dv-soft-clay .contact .ic{color:var(--_v-clay)}
footer.dv-soft-clay .bottom{padding-inline:var(--_sp-6);background:var(--_v-clay-pale);border-radius:24px}
footer.dv-soft-clay .top a{background:var(--_v-clay-ink);border-color:transparent;color:var(--_v-clay-bg);font-weight:700}
footer.dv-premium-river .lockup::after,footer.dv-night-market .lockup::after{content:"";position:absolute;inset-block:0;inset-inline-start:0;inline-size:45%;pointer-events:none;background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--_v-cream) 32%,transparent),transparent);transform:skewX(-18deg) translateX(calc(var(--_dir)*-170%));animation:bz-dv-shine var(--_period-shimmer) var(--_ease-linear) 3 alternate}
footer.dv-night-market .news::before{content:"";position:absolute;inset-block-start:0;inset-inline-start:0;block-size:2px;inline-size:40%;pointer-events:none;background:linear-gradient(90deg,transparent,var(--_v-magenta),transparent);transform:translateX(calc(var(--_dir)*-110%));animation:bz-dv-beam var(--_period-shimmer) var(--_ease-linear) 3 alternate}
@keyframes bz-dv-shine{from{transform:skewX(-18deg) translateX(calc(var(--_dir)*-170%));opacity:0}to{transform:skewX(-18deg) translateX(calc(var(--_dir)*330%));opacity:1}}
@keyframes bz-dv-beam{from{transform:translateX(calc(var(--_dir)*-110%));opacity:0}to{transform:translateX(calc(var(--_dir)*260%));opacity:1}}
@media(prefers-reduced-motion:reduce){footer.dv .lockup::after,footer.dv .news::before{animation:none;display:none}}
:host([motion="reduce"]) footer.dv .lockup::after,:host([motion="reduce"]) footer.dv .news::before{animation:none;display:none}
@media(forced-colors:active){
footer.dv,footer.dv .assure,footer.dv .claim,footer.dv .news,footer.dv .bottom{background:Canvas;color:CanvasText;border-color:CanvasText;box-shadow:none}
footer.dv .lab,footer.dv .col .lab,footer.dv .pay .lab,footer.dv .legalrow .lab,footer.dv .engage .lab,footer.dv .wordmark,footer.dv .claim h3,footer.dv .claim h4{background:none;color:CanvasText;border-color:CanvasText;box-shadow:none}
footer.dv .lab::before{display:none}
footer.dv .chip,footer.dv .top a{background:Canvas;color:CanvasText;border:1px solid CanvasText;box-shadow:none}
footer.dv .trig{background:Canvas;color:ButtonText;border-color:ButtonBorder;box-shadow:none}
footer.dv .region.div{border-color:ButtonBorder}
footer.dv a{color:LinkText}
footer.dv .lockup::after,footer.dv .news::before{display:none}
footer.dv a:focus-visible,footer.dv button:focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}

@media(forced-colors:active){
footer,.assure{background:Canvas;color:CanvasText}
.region.div,.trig{border-color:ButtonBorder}
a,.inline-link,.contact a.crow{color:LinkText;text-decoration:underline}
.lab,.claim h3,.claim h4,.claim .line,.wordmark,.legalname,.addr,.contact .crow,
.notes,.copy,.suffix,.claim .until,.contact .note,.cred .meta{color:CanvasText}
.chip{background:Canvas;color:CanvasText;border:1px solid CanvasText}
.trig{background:Canvas;color:ButtonText}
.disabled{color:GrayText}.disabled .why{color:CanvasText}
.pa-stage,.pa-paper,.pa-seal{fill:Canvas}
.pa-solid{fill:CanvasText}
.pa-ink4,.pa-floor-trust,.pa-detail-trust{stroke:CanvasText}
.pa-return-arc,.pa-return-head,.pa-coin-ring,.pa-seal{stroke:CanvasText}
.err{background:Canvas;color:CanvasText;border:2px solid CanvasText}
.err .ic,.err h2,.err h3{color:CanvasText}
.retry{background:ButtonFace;color:ButtonText;border-color:ButtonBorder}
.sk{background:Canvas;border:1px dashed GrayText}.sk::after{display:none}
a:focus-visible,button:focus-visible,.trig:focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}

[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
`;
const CLAIM_KINDS = ["delivery", "returns", "cod", "protection", "warranty", "authenticity"];
const CLAIM_VISUAL = { delivery: "trust-delivery", returns: "trust-returns",
  cod: "trust-cod", protection: "shield-check", warranty: "award",
  authenticity: "verified-seal" };
const PAY_KINDS = { cod: "pay-cod", "mobile-banking": "pay-mobile-banking",
  card: "pay-card", "bank-transfer": "pay-bank-transfer",
  wallet: "pay-wallet", emi: "pay-emi" };
const LEGAL_KINDS = ["privacy", "terms", "returns-policy", "refund-policy",
  "shipping-policy", "warranty-policy", "cookie", "accessibility",
  "seller-terms", "buyer-protection", "complaints-process"];
const CONTACT_ICON = { "support-phone": "phone", "complaints-phone": "phone",
  email: "mail", "live-chat": "chat", "help-centre": "help" };
const SOCIAL_DOMAIN = { facebook: "facebook.com", instagram: "instagram.com",
  youtube: "youtube.com", tiktok: "tiktok.com", x: "x.com",
  linkedin: "linkedin.com" };
const BOUND_WORD = /\b(day|days|week|weeks|month|months|year|years|taka|percent|once|full|price|amount|cap|maximum|max|window|order|item|purchase|replacement|refund|repair|service|charge|fee)\b|দিন|সপ্তাহ|মাস|বছর|টাকা|শতাংশ|বার|পূর্ণ|দাম|পরিমাণ/i;
function validClaims(raw, footerAsOf) {
  const out = [], kinds = new Set(), ids = new Set();
  for (const c of arr(raw)) {
    if (out.length >= 3) break;
    if (!obj(c) || !CLAIM_KINDS.includes(c.kind) || kinds.has(c.kind)) continue;
    const id = str(c.id), guarantor = str(c.guarantor), scope = str(c.scope),
      limit = str(c.limit), remedy = str(c.remedy),
      policyLabel = str(c.policyLabel);
    if (!id || ids.has(id) || !guarantor || !scope || !limit || !remedy
      || !policyLabel || !hrefOk(c.policyHref)) continue;
    if (guarantor.length > 60 || scope.length > 120 || limit.length > 80
      || remedy.length > 160 || policyLabel.length > 60) continue;
    if ([guarantor, scope, limit, remedy, policyLabel].some(banned)) continue;
    if (/\b(guaranteed|assured|protected|trusted|verified)\b/i.test(policyLabel)) continue;
    // Runtime limit-shape minimum: a stated bound, not a deferral.
    if (/^(as applicable|terms apply|see policy|see terms|conditions apply)$/i.test(limit)) continue;
    if (!/\d/.test(bzFold(limit)) && !BOUND_WORD.test(limit)) continue;
    if (/^(contact us|see policy|terms apply|as applicable)$/i.test(remedy)) continue;
    let until = null;
    { /* Expiry is required: a claim without validUntil, or without a
         trusted asOf proving it unexpired, does not render. */
      const vu = instant(c.validUntil);
      const asOfRaw = c.asOf ?? footerAsOf;
      const asOf = typeof asOfRaw === "string" && ISO_DATE.test(asOfRaw)
        ? (validDate(asOfRaw) ? Date.parse(asOfRaw + "T00:00:00Z") : null)
        : instant(asOfRaw);
      if (vu === null || asOf === null || asOf > vu) continue;
      until = String(c.validUntil).slice(0, 10);
    }
    kinds.add(c.kind); ids.add(id);
    out.push({ id, kind: c.kind, guarantor, scope, limit, remedy,
      policyHref: c.policyHref, policyLabel, until });
  }
  return out;
}
function validPayments(raw) {
  const out = [], seen = new Set(), ids = new Set();
  for (const p of arr(raw)) {
    if (!obj(p) || !PAY_KINDS[p.kind]) continue;
    const id = str(p.id), label = str(p.label);
    if (!id || ids.has(id) || !label || banned(label)) continue;
    const key = p.kind + "|" + normClaim(label);
    if (seen.has(key)) continue;
    const scopeNote = str(p.scopeNote), feeNote = str(p.feeNote),
      termsLabel = str(p.termsLabel);
    if (p.kind === "cod" && !scopeNote) continue;
    if (p.kind === "emi" && (!termsLabel || !hrefOk(p.termsHref))) continue;
    if ([scopeNote, feeNote, termsLabel].some((s) => s && banned(s))) continue;
    seen.add(key); ids.add(id);
    out.push({ id, kind: p.kind, label, scopeNote, feeNote,
      termsLabel, termsHref: hrefOk(p.termsHref) ? p.termsHref : null });
  }
  return out;
}
function validColumns(raw) {
  const out = [], linkIds = new Set(), colIds = new Set();
  let currentUsed = false;
  for (const col of arr(raw)) {
    if (!obj(col)) continue;
    const id = str(col.id), title = str(col.title);
    if (!id || colIds.has(id) || !title) continue;
    const kind = ["shop", "help", "company", "seller", "custom"].includes(col.kind)
      ? col.kind : null;
    const links = [];
    for (const l of arr(col.links)) {
      if (!obj(l)) continue;
      const lid = str(l.id), label = str(l.label);
      if (!label || (lid && linkIds.has(lid))) continue;
      if (l.disabled === true) {
        const reason = str(l.disabledReason);
        if (!reason) continue;
        if (lid) linkIds.add(lid);
        links.push({ id: lid, label, disabled: true, reason });
        continue;
      }
      if (!hrefOk(l.href)) continue;
      if (lid) linkIds.add(lid);
      const current = l.current === true && !currentUsed;
      if (current) currentUsed = true;
      links.push({ id: lid, label, href: l.href, current,
        external: l.external === true,
        blank: l.target === "_blank",
        lang: typeof l.lang === "string"
          && /^[a-z]{2,3}(-[A-Za-z0-9]+)*$/.test(l.lang) ? l.lang : null });
    }
    if (!links.length) continue;
    colIds.add(id);
    out.push({ id, kind, title, links });
  }
  return out;
}
function validLegal(raw) {
  const out = [], ids = new Set();
  for (const l of arr(raw)) {
    if (!obj(l) || !LEGAL_KINDS.includes(l.kind)) continue;
    const id = str(l.id), label = str(l.label);
    if (!id || ids.has(id) || !label || !hrefOk(l.href)) continue;
    ids.add(id);
    out.push({ id, kind: l.kind, label, href: l.href,
      version: str(l.version),
      effectiveDate: validDate(l.effectiveDate) ? l.effectiveDate : null,
      lang: typeof l.lang === "string"
        && /^[a-z]{2,3}(-[A-Za-z0-9]+)*$/.test(l.lang) ? l.lang : null });
  }
  return out;
}
function validApps(raw) {
  const out = [], seen = new Set(), ids = new Set();
  for (const a of arr(raw)) {
    if (!obj(a) || !["android", "ios"].includes(a.platform)
      || seen.has(a.platform)) continue;
    const id = str(a.id), label = str(a.label);
    const domain = a.platform === "android" ? "play.google.com" : "apps.apple.com";
    if (!id || ids.has(id) || !label || !domainOk(a.href, domain)) continue;
    seen.add(a.platform); ids.add(id);
    out.push({ id, platform: a.platform, label, href: a.href });
  }
  return out;
}
function validSocial(raw) {
  const out = [], seen = new Set(), ids = new Set();
  for (const s of arr(raw)) {
    if (!obj(s) || !SOCIAL_DOMAIN[s.kind]) continue;
    const id = str(s.id), handle = str(s.handle);
    if (!id || ids.has(id) || !handle
      || !domainOk(s.href, SOCIAL_DOMAIN[s.kind])) continue;
    const key = s.kind + "|" + handle.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key); ids.add(id);
    out.push({ id, kind: s.kind, handle, href: s.href });
  }
  return out;
}
function validCredentials(raw, asOf) {
  const out = [], ids = new Set();
  for (const c of arr(raw)) {
    if (!obj(c) || !["dbid", "trade-licence", "tin", "bin"].includes(c.kind)) continue;
    const id = str(c.id), value = str(c.value);
    if (!id || ids.has(id) || !value) continue;
    if ((c.kind === "tin" || c.kind === "bin") && c.showInFooter !== true) continue;
    let issuer = null, validUntil = null;
    if (c.kind === "trade-licence") {
      issuer = str(c.issuer);
      if (!issuer || !validDate(c.validUntil)) continue;
      validUntil = c.validUntil;
      const asOfDate = typeof asOf === "string" ? asOf.slice(0, 10) : null;
      if (validDate(asOfDate) && asOfDate > validUntil) continue;
    }
    ids.add(id);
    out.push({ id, kind: c.kind, value, issuer, validUntil });
  }
  return out.sort((a, b) => (a.kind === "dbid" ? 0 : 1) - (b.kind === "dbid" ? 0 : 1));
}
function validContact(raw) {
  const out = [], ids = new Set();
  for (const c of arr(raw)) {
    if (!obj(c) || !CONTACT_ICON[c.kind]) continue;
    const id = str(c.id), label = str(c.label), value = str(c.value);
    if (!id || ids.has(id) || !label || !value) continue;
    let href = null;
    if (c.kind === "support-phone" || c.kind === "complaints-phone") {
      const digits = bzFold(value).replace(/[\s()-]/g, "");
      if (/^\+?\d{6,15}$/.test(digits)) href = "tel:" + digits;
    } else if (c.kind === "email") {
      if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) href = "mailto:" + value;
    } else {
      if (!hrefOk(c.href)) continue;
      href = c.href;
    }
    let hours = null;
    if (obj(c.hours)) {
      if (c.hours.alwaysOpen === true) hours = { alwaysOpen: true };
      else if (str(c.hours.daysLabel) && str(c.hours.opens)
        && str(c.hours.closes) && str(c.hours.timezone)) {
        hours = { days: str(c.hours.daysLabel), opens: str(c.hours.opens),
          closes: str(c.hours.closes), timezone: str(c.hours.timezone) };
      }
    }
    ids.add(id);
    out.push({ id, kind: c.kind, label, value, href, hours,
      costNote: str(c.costNote) });
  }
  return out;
}
function validAddresses(raw) {
  const out = [], ids = new Set();
  for (const a of arr(raw)) {
    if (!obj(a) || !["registered", "office", "warehouse", "returns"].includes(a.kind)) continue;
    const id = str(a.id);
    const lines = arr(a.lines).map(str).filter(Boolean);
    if (str(a.city)) lines.push(str(a.city));
    if (str(a.postalCode)) lines.push(str(a.postalCode));
    if (!id || ids.has(id) || !lines.length) continue;
    ids.add(id);
    out.push({ id, kind: a.kind, lines });
  }
  return out;
}
const ATTRS = ["identity", "contact", "addresses", "claims", "columns",
  "payments", "legal", "apps", "social", "credentials", "copyright",
  "region-note", "tax-note", "back-to-top", "error", "loading",
  "expanded-columns", "heading-level", "label", "locale", "numerals",
  "theme", "motion", "as-of", "variant"];
const DESIGN_VARIANTS = ["loud-bazaar", "premium-river", "neo-brutal",
  "rickshaw-art", "swiss-grid", "night-market", "deal-machine", "soft-clay"];
const DATA_PROPS = ["identity", "contact", "addresses", "claims", "columns",
  "payments", "legal", "apps", "social", "credentials", "copyright",
  "backToTop", "error"];
const SCALAR_PROPS = { regionNote: "region-note", taxNote: "tax-note",
  headingLevel: "heading-level", label: "label", locale: "locale",
  numerals: "numerals", theme: "theme", motion: "motion", asOf: "as-of" };
const ATTR_OF = { backToTop: "back-to-top" };
for (const p of DATA_PROPS) if (!ATTR_OF[p]) ATTR_OF[p] = p;
class BzMarketFooter extends HTMLElement {
  static get observedAttributes() { return ATTRS; }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._data = {}; this._strings = null; this._pre = {};
    this._expanded = null; this._controlled = false; this._hostExp = null;
    this._wide = false; this._width = 0; this._hasLogo = false;
    this._hasNews = false; this._hadContent = false; this._refl = false;
    for (const p of [...DATA_PROPS, ...Object.keys(SCALAR_PROPS),
      "strings", "loading", "expandedColumns", "variant"]) {
      if (Object.prototype.hasOwnProperty.call(this, p)) {
        this._pre[p] = this[p]; delete this[p];
      }
    }
    this.shadowRoot.innerHTML = `<style>${CSS}</style>
<footer hidden tabindex="-1" data-focus-target>
 <span hidden><slot name="logo"></slot></span>
 <div class="region assure" data-r="assure" hidden><div class="wrap" data-p="assure"></div></div>
 <div class="region" data-r="main" hidden><div class="wrap"><div class="main" data-main>
  <section class="identity" data-identity hidden>
   <div class="lockup" data-lockup hidden></div>
   <div class="stack" data-idstack></div>
  </section>
  <div class="cols" data-cols></div>
  <section class="engage" data-engage hidden>
   <div data-enghead></div>
   <div class="news" data-news hidden><slot name="newsletter"></slot></div>
   <div data-englinks></div>
  </section>
 </div></div></div>
 <div class="region pay" data-r="pay" hidden><div class="wrap" data-p="pay"></div></div>
 <div class="region legalrow" data-r="legal" hidden><div class="wrap" data-p="legal"></div></div>
 <div class="region" data-r="bottom" hidden><div class="wrap"><div class="bottom" data-p="bottom"></div></div></div>
 <div class="region" data-r="state" hidden><div class="wrap" data-p="state"></div></div>
</footer>`;
    this._footer = this.shadowRoot.querySelector("footer");
    this._logoSlot = this.shadowRoot.querySelector('slot[name="logo"]');
    this._logoSlot.addEventListener("slotchange", () => {
      this._hasLogo = this._slotFilled(this._logoSlot); this._render();
    });
    this.shadowRoot.querySelector('slot[name="newsletter"]')
      .addEventListener("slotchange", (e) => {
        this._hasNews = this._slotFilled(e.target); this._render();
      });
    this.shadowRoot.addEventListener("click", (e) => this._onClick(e));
  }
  _slotFilled(slot) {
    return slot.assignedNodes().some((n) => n.nodeType === 1
      || (n.nodeType === 3 && n.textContent.trim()));
  }
  _watchOffscreen() {
    if (this._io || typeof IntersectionObserver === "undefined") return;
    this._io = new IntersectionObserver(([e]) =>
      this.toggleAttribute("data-bz-offscreen", !e.isIntersecting));
    this._io.observe(this);
  }
  connectedCallback() {
    this._watchOffscreen();
    for (const p of Object.keys(this._pre)) this[p] = this._pre[p];
    this._pre = {};
    for (const p of DATA_PROPS) {
      if (this._data[p] === undefined && this.hasAttribute(ATTR_OF[p])) {
        this._data[p] = this._attrData(ATTR_OF[p]);
      }
    }
    if (this.hasAttribute("expanded-columns")) {
      const v = this._attrData("expanded-columns");
      if (Array.isArray(v)) {
        this._controlled = true; this._hostExp = v.filter((x) => typeof x === "string");
      }
    }
    this._render();
    if (window.ResizeObserver) {
      this._ro = new ResizeObserver((entries) => {
        const w = entries[0]?.contentRect?.width ?? this.clientWidth;
        this._onWidth(w);
      });
      this._ro.observe(this);
    }
  }
  disconnectedCallback() { this._ro?.disconnect(); this._io?.disconnect(); this._io = null; }
  _attrData(name) {
    const v = this.getAttribute(name);
    if (v === null || !v.trim()) return null;
    if (name === "copyright" && !v.trim().startsWith("{")) return v;
    try { return JSON.parse(v); } catch { return null; }
  }
  attributeChangedCallback(name, _old, value) {
    if (!this.isConnected || this._refl) return;
    const prop = DATA_PROPS.find((p) => ATTR_OF[p] === name);
    if (prop) this._data[prop] = value === null ? null : this._attrData(name);
    if (name === "expanded-columns") {
      if (value === null) {
        this._expanded = this._hostExp ? new Set(this._hostExp) : this._expanded;
        this._controlled = false; this._hostExp = null;
      } else {
        const v = this._attrData(name);
        if (Array.isArray(v)) {
          this._controlled = true;
          this._hostExp = v.filter((x) => typeof x === "string");
        }
      }
    }
    this._render();
  }
  get strings() { return this._strings; }
  set strings(v) {
    this._strings = obj(v) ? v : null; this._render();
  }
  get loading() { return this.hasAttribute("loading"); }
  set loading(v) {
    this._refl = true;
    if (v) this.setAttribute("loading", ""); else this.removeAttribute("loading");
    this._refl = false; this._render();
  }
  get variant() {
    const v = this.getAttribute("variant");
    return DESIGN_VARIANTS.includes(v) ? v : "default";
  }
  set variant(v) {
    this._refl = true;
    if (v === null || v === undefined || v === "") this.removeAttribute("variant");
    else this.setAttribute("variant", String(v));
    this._refl = false; this._render();
  }
  get expandedColumns() {
    return this._controlled ? [...(this._hostExp ?? [])]
      : this._expanded ? [...this._expanded] : null;
  }
  set expandedColumns(v) {
    if (Array.isArray(v)) {
      this._controlled = true;
      this._hostExp = v.filter((x) => typeof x === "string");
    } else {
      this._expanded = this._hostExp ? new Set(this._hostExp) : this._expanded;
      this._controlled = false; this._hostExp = null;
    }
    this._render();
  }
  _placeholders(s) {
    return [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
  }
  // Returns [text, lang]. Draft Bangla never renders; labelled
  // English fallback stands in until speaker review is recorded.
  _t(key, vars = {}) {
    const locale = bzLocale(this);
    const host = this._strings?.[key];
    let text, lang;
    if (typeof host === "string" && host.trim()
      && this._placeholders(host) === this._placeholders(STRINGS.en[key])) {
      text = host; lang = locale;
    } else if (locale === "bn" && BN_REVIEWED) {
      text = STRINGS.bn[key]; lang = "bn";
    } else { text = STRINGS.en[key]; lang = "en"; }
    text = text.replace(/\{(\w+)\}/g, (m, k) =>
      vars[k] === undefined ? m : String(vars[k]));
    return [text, lang];
  }
  _langAttr(lang) {
    return lang !== bzLocale(this) ? ` lang="${lang}"` : "";
  }
  _date(iso) {
    const locale = bzLocale(this);
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso ?? ""));
    if (!m) return String(iso ?? "");
    const sys = bzSys(this, "P", locale);
    const names = locale === "bn" && BN_REVIEWED ? "bn" : "en";
    return bzDate(+m[1], +m[2], +m[3], names, sys, false, false);
  }
  _patch(el, html) {
    if (!el || el._html === html) return;
    const active = this.shadowRoot.activeElement;
    const fid = active?.dataset?.fid;
    el.innerHTML = html; el._html = html;
    if (fid && !this.shadowRoot.activeElement) {
      this.shadowRoot.querySelector(`[data-fid="${globalThis.CSS.escape(fid)}"]`)?.focus();
    }
  }
  _onWidth(w) {
    const wide = w >= 560;
    const changed = wide !== this._wide || Math.abs(w - this._width) > 1;
    this._width = w;
    if (!changed) return;
    const active = this.shadowRoot.activeElement;
    const fid = active?.dataset?.fid || "";
    const wasWide = this._wide;
    this._wide = wide;
    this._render();
    if (wasWide === wide || !fid) return;
    const colId = fid.split(":")[1];
    if (!colId) return;
    if (wide && fid.startsWith("trig:")) {
      this.shadowRoot.querySelector(
        `[data-col="${globalThis.CSS.escape(colId)}"] a[data-fid]`)?.focus();
    } else if (!wide && fid.startsWith("link:")
      && !this.shadowRoot.activeElement) {
      this.shadowRoot.querySelector(
        `[data-fid="trig:${globalThis.CSS.escape(colId)}"]`)?.focus();
    }
  }
  _onClick(e) {
    const trig = e.target.closest?.("button.trig");
    if (trig) { this._toggle(trig.dataset.col); return; }
    if (e.target.closest?.("button.retry")) {
      this.dispatchEvent(new CustomEvent("bz-footer-retry",
        { bubbles: true, composed: true, cancelable: false, detail: {} }));
      return;
    }
    const a = e.target.closest?.("a[data-fid]");
    if (!a) return;
    const ev = new CustomEvent("bz-footer-link-activate", {
      bubbles: true, composed: true, cancelable: true,
      detail: { id: a.dataset.eid || null, region: a.dataset.region,
        kind: a.dataset.kind || null },
    });
    if (!this.dispatchEvent(ev)) e.preventDefault();
  }
  _toggle(columnId) {
    if (this._wide) return;
    const cols = validColumns(this._data.columns);
    if (!cols.some((c) => c.id === columnId)) return;
    const current = this._expandedSet(cols);
    const previousValue = current.has(columnId);
    const value = !previousValue;
    const ev = new CustomEvent("bz-footer-column-toggle", {
      bubbles: true, composed: true, cancelable: true,
      detail: { columnId, value, previousValue },
    });
    const proceed = this.dispatchEvent(ev);
    if (!proceed || this._controlled) return;
    const next = new Set(current);
    if (value) next.add(columnId); else next.delete(columnId);
    this._expanded = next;
    this._render();
  }
  _expandedSet(cols) {
    if (this._controlled) return new Set(this._hostExp ?? []);
    if (this._expanded) return this._expanded;
    return new Set(cols.length ? [cols[0].id] : []);
  }
  _hl() { return this.getAttribute("heading-level") === "3" ? 3 : 2; }
  _link(o) {
    const label = o.trunc && graphemes(o.label).length > 48
      ? graphemes(o.label).slice(0, 48).join("") + "…" : o.label;
    const title = label !== o.label ? ` title="${esc(o.label)}"` : "";
    const lang = o.lang ? ` lang="${esc(o.lang)}" hreflang="${esc(o.lang)}"` : "";
    const blank = o.blank ? ` target="_blank" rel="noopener noreferrer"` : "";
    const cur = o.current ? ` aria-current="page"` : "";
    const ext = o.external ? icon("external", 14) : "";
    const suffix = o.blank
      ? ` <span class="vh"${this._langAttr(this._t("link.newTab")[1])}>${esc(this._t("link.newTab")[0])}</span>` : "";
    return `<a class="${o.cls || "rowlink"}" href="${esc(o.href)}"${title}${lang}${blank}${cur}`
      + ` data-fid="${esc(o.fid)}" data-eid="${esc(o.id ?? "")}"`
      + ` data-region="${esc(o.region)}" data-kind="${esc(o.kind ?? "")}">`
      + `${o.before || ""}<span><bdi>${esc(label)}</bdi>${o.after || ""}</span>${o.tailIcon || ""}${ext}${suffix}</a>`;
  }
  _claimsHtml(claims) {
    const hl = this._hl();
    const [heading, hlang] = this._t("assurance.heading");
    const items = claims.map((c) => {
      const visual = CLAIM_VISUAL[c.kind];
      const isSpot = visual.startsWith("trust-");
      const [kindName, klang] = this._t("claim.kind." + c.kind);
      const [line, llang] = this._t("claim.line", c);
      const until = c.until
        ? `<p class="until"${this._langAttr(this._t("claim.validUntil")[1])}>${esc(this._t("claim.validUntil", { date: this._date(c.until) })[0])}</p>` : "";
      return `<li class="claim${isSpot ? "" : " iconkind"}">`
        + (isSpot ? spot(visual) : icon(visual, 24))
        + `<div><h${hl + 1}${this._langAttr(klang)}>${esc(kindName)}</h${hl + 1}>`
        + `<p class="line"${this._langAttr(llang)}>${esc(line)}</p>${until}`
        + this._link({ href: c.policyHref, label: c.policyLabel,
            cls: "inline-link", fid: "claim:" + c.id, id: c.id,
            region: "assurance", kind: c.kind, tailIcon: icon("chevron-right", 14) })
        + `</div></li>`;
    }).join("");
    return `<h${hl} class="vh"${this._langAttr(hlang)}>${esc(heading)}</h${hl}>`
      + `<ul class="claims n${claims.length}">${items}</ul>`;
  }
  _identityHtml(idn, addresses, contact) {
    const parts = [];
    if (idn.legalName && idn.legalName !== idn.brandName) {
      const [lab, lang] = this._t("identity.legalNameLabel");
      parts.push(`<p class="legalname"><span${this._langAttr(lang)}>${esc(lab)}: </span><bdi>${esc(idn.legalName)}</bdi></p>`);
    } else if (idn.legalName && !idn.brandName) {
      parts.push(`<p class="legalname"><bdi>${esc(idn.legalName)}</bdi></p>`);
    }
    if (idn.blurb) parts.push(`<p class="blurb">${esc(idn.blurb)}</p>`);
    for (const a of addresses) {
      const [lab, lang] = this._t("address.kind." + a.kind);
      parts.push(`<address class="addr"><span class="lab"${this._langAttr(lang)}>${esc(lab)}</span>`
        + a.lines.map((l) => `<bdi>${esc(l)}</bdi>`).join("<br>") + `</address>`);
    }
    if (contact.length) {
      const rows = contact.map((c) => {
        const inner = `${icon(CONTACT_ICON[c.kind], 18)}<span><bdi>${esc(c.label)}</bdi>: <bdi>${esc(c.value)}</bdi></span>`;
        const main = c.href
          ? `<a class="crow" href="${esc(c.href)}" data-fid="contact:${esc(c.id)}" data-eid="${esc(c.id)}" data-region="contact" data-kind="${esc(c.kind)}">${inner}</a>`
          : `<span class="crow">${inner}</span>`;
        let note = "";
        if (c.hours?.alwaysOpen) {
          const [t, lang] = this._t("contact.alwaysOpen");
          note += `<span${this._langAttr(lang)}>${esc(t)}</span>`;
        } else if (c.hours) {
          const sys = bzSys(this, "P", bzLocale(this));
          const [t, lang] = this._t("contact.hours", {
            days: c.hours.days, opens: bzDig(bzFold(c.hours.opens), sys),
            closes: bzDig(bzFold(c.hours.closes), sys),
            timezone: c.hours.timezone });
          note += `<span${this._langAttr(lang)}>${esc(t)}</span>`;
        }
        if (c.costNote) note += `${note ? ' <span aria-hidden="true">·</span> ' : ""}<span>${esc(c.costNote)}</span>`;
        return `<li>${main}${note ? `<span class="note">${note}</span>` : ""}</li>`;
      }).join("");
      parts.push(`<ul class="contact">${rows}</ul>`);
    }
    return parts.join("");
  }
  _columnHtml(col, expanded) {
    const hl = this._hl();
    const links = col.links.map((l) => {
      if (l.disabled) {
        return `<li><span class="disabled" aria-disabled="true"><span><bdi>${esc(l.label)}</bdi></span><span class="why">${esc(l.reason)}</span></span></li>`;
      }
      return `<li>${this._link({ href: l.href, label: l.label, trunc: true,
        fid: `link:${col.id}:${l.id ?? l.label}`, id: l.id, region: "column",
        kind: col.kind, external: l.external, blank: l.blank,
        current: l.current, lang: l.lang })}</li>`;
    }).join("");
    const headId = "colh-" + col.id.replace(/[^a-zA-Z0-9_-]/g, "-");
    const panelId = "colp-" + col.id.replace(/[^a-zA-Z0-9_-]/g, "-");
    if (this._wide) {
      return `<h${hl} class="lab chead" id="${headId}"><bdi>${esc(col.title)}</bdi></h${hl}>`
        + `<ul id="${panelId}">${links}</ul>`;
    }
    const open = expanded.has(col.id);
    return `<h${hl} class="chead" style="margin:0"><button type="button" class="trig"`
      + ` id="${headId}" aria-expanded="${open}" aria-controls="${panelId}"`
      + ` data-col="${esc(col.id)}" data-fid="trig:${esc(col.id)}">`
      + `<span class="lab"><bdi>${esc(col.title)}</bdi></span>${icon("chevron-down", 18)}</button></h${hl}>`
      + `<ul id="${panelId}" role="region" aria-labelledby="${headId}"${open ? "" : " hidden"}>${links}</ul>`;
  }
  _patchColumns(cols, expanded) {
    const box = this.shadowRoot.querySelector("[data-cols]");
    const active = this.shadowRoot.activeElement;
    const fid = active?.dataset?.fid;
    const existing = new Map([...box.children].map((n) => [n.dataset.col, n]));
    const keep = new Set();
    for (const col of cols) {
      keep.add(col.id);
      let nav = existing.get(col.id);
      if (!nav) {
        nav = document.createElement("nav");
        nav.className = "col"; nav.dataset.col = col.id;
      }
      const headId = "colh-" + col.id.replace(/[^a-zA-Z0-9_-]/g, "-");
      nav.setAttribute("aria-labelledby", headId);
      const html = this._columnHtml(col, expanded);
      if (nav._html !== html) { nav.innerHTML = html; nav._html = html; }
      box.appendChild(nav);
    }
    for (const [id, nav] of existing) if (!keep.has(id)) nav.remove();
    if (fid && !this.shadowRoot.activeElement) {
      this.shadowRoot.querySelector(`[data-fid="${globalThis.CSS.escape(fid)}"]`)?.focus();
    }
  }
  _engageHtml(apps, social) {
    const hl = this._hl();
    const head = (apps.length || social.length)
      ? `<h${hl} class="lab"${this._langAttr(this._t("engage.heading")[1])}>${esc(this._t("engage.heading")[0])}</h${hl}>` : "";
    const rows = [
      ...apps.map((a) => `<li>${this._link({ href: a.href, label: a.label,
        fid: "app:" + a.id, id: a.id, region: "engage", kind: a.platform,
        before: icon("download", 18) })}</li>`),
      ...social.map((s) => {
        const [name, lang] = this._t("social." + s.kind);
        return `<li><a class="rowlink" href="${esc(s.href)}" data-fid="social:${esc(s.id)}" data-eid="${esc(s.id)}" data-region="engage" data-kind="${esc(s.kind)}"><span><span${this._langAttr(lang)}>${esc(name)}</span> — <bdi>${esc(s.handle)}</bdi></span>${icon("external", 14)}</a></li>`;
      }),
    ].join("");
    return { head, links: rows ? `<ul>${rows}</ul>` : "" };
  }
  _payHtml(payments) {
    const hl = this._hl();
    const [heading, lang] = this._t("payment.heading");
    const chips = payments.map((p) =>
      `<li class="chip" title="${esc(p.label)}">${icon(PAY_KINDS[p.kind], 18)}<span class="clab"><bdi>${esc(p.label)}</bdi></span></li>`).join("");
    const notes = payments.flatMap((p) => {
      const out = [];
      if (p.scopeNote) out.push(`<li><bdi>${esc(p.label)}</bdi>: ${esc(p.scopeNote)}</li>`);
      if (p.feeNote) out.push(`<li><bdi>${esc(p.label)}</bdi>: ${esc(p.feeNote)}</li>`);
      if (p.termsLabel && p.termsHref) {
        out.push(`<li>${this._link({ href: p.termsHref, label: p.termsLabel,
          cls: "inline-link", fid: "pay:" + p.id, id: p.id,
          region: "payment-note", kind: p.kind })}</li>`);
      }
      return out;
    }).join("");
    return `<h${hl} class="lab"${this._langAttr(lang)}>${esc(heading)}</h${hl}>`
      + `<ul class="chips">${chips}</ul>`
      + (notes ? `<ul class="notes">${notes}</ul>` : "");
  }
  _legalHtml(legal) {
    const hl = this._hl();
    const [heading, lang] = this._t("legal.heading");
    const items = legal.map((l) => {
      let suffix = "";
      if (l.version && l.effectiveDate) {
        suffix = this._t("legal.suffix",
          { version: l.version, date: this._date(l.effectiveDate) })[0];
      } else if (l.effectiveDate) {
        suffix = this._t("legal.effective",
          { date: this._date(l.effectiveDate) })[0];
      } else if (l.version) suffix = l.version;
      const langAttr = l.lang
        ? ` lang="${esc(l.lang)}" hreflang="${esc(l.lang)}"` : "";
      return `<li><a href="${esc(l.href)}"${langAttr} data-fid="legal:${esc(l.id)}" data-eid="${esc(l.id)}" data-region="legal" data-kind="${esc(l.kind)}"><span><bdi>${esc(l.label)}</bdi>${suffix ? ` <span class="suffix"><span aria-hidden="true">·</span> ${esc(suffix)}</span>` : ""}</span></a></li>`;
    }).join("");
    return `<nav aria-labelledby="bz-legal-h"><h${hl} class="lab" id="bz-legal-h"${this._langAttr(lang)}>${esc(heading)}</h${hl}>`
      + `<ul class="legallist">${items}</ul></nav>`;
  }
  _bottomHtml(creds, copyright, regionNote, taxNote, backToTop) {
    const parts = [];
    if (creds.length) {
      const rows = creds.map((c) => {
        const key = { dbid: "credential.dbid",
          "trade-licence": "credential.tradeLicence",
          tin: "credential.tin", bin: "credential.bin" }[c.kind];
        const [lab, lang] = this._t(key);
        let meta = "";
        if (c.issuer) meta += ` <span aria-hidden="true">·</span> <bdi>${esc(c.issuer)}</bdi>`;
        if (c.validUntil) {
          meta += ` <span aria-hidden="true">·</span> ${esc(this._t("credential.validUntil",
            { date: this._date(c.validUntil) })[0])}`;
        }
        return `<span class="cred"><span${this._langAttr(lang)}>${esc(lab)}</span> <span class="v">${esc(c.value)}</span>${meta ? `<span class="meta">${meta}</span>` : ""}</span>`;
      }).join("");
      parts.push(`<div class="creds">${rows}</div>`);
    }
    const noteItems = [
      copyright ? `<p class="copy"${copyright.lang ? this._langAttr(copyright.lang) : ""}>${esc(copyright.text)}</p>` : "",
      regionNote ? `<p class="copy">${esc(regionNote)}</p>` : "",
      taxNote ? `<p class="copy">${esc(taxNote)}</p>` : "",
    ].join("");
    const notes = noteItems;
    if (notes) parts.push(`<div>${notes}</div>`);
    if (backToTop) {
      parts.push(`<span class="top">${this._link({ href: backToTop.href,
        label: backToTop.label, fid: "top", id: backToTop.id,
        region: "bottom", kind: null, before: icon("arrow-up", 18) })}</span>`);
    }
    return parts.join("");
  }
  _model() {
    const d = this._data;
    const asOf = this.getAttribute("as-of");
    const idnRaw = obj(d.identity) || {};
    const blurb = str(idnRaw.blurb);
    const idn = {
      brandName: str(idnRaw.brandName),
      legalName: str(idnRaw.legalName),
      blurb: blurb && !banned(blurb) ? blurb : null,
      homeHref: hrefOk(idnRaw.homeHref) ? idnRaw.homeHref : null,
    };
    const addresses = validAddresses(d.addresses);
    const contact = validContact(d.contact);
    const claims = validClaims(d.claims, asOf);
    const columns = validColumns(d.columns);
    const payments = validPayments(d.payments);
    const legal = validLegal(d.legal);
    const apps = validApps(d.apps);
    const social = validSocial(d.social);
    const creds = validCredentials(d.credentials, asOf);
    let copyright = null;
    if (typeof d.copyright === "string" && str(d.copyright)) {
      copyright = { text: str(d.copyright), lang: null };
    } else if (obj(d.copyright) && str(d.copyright.holder)) {
      const [text, lang] = str(d.copyright.yearsLabel)
        ? this._t("copyright.line", { years: str(d.copyright.yearsLabel),
            holder: str(d.copyright.holder) })
        : this._t("copyright.holder", { holder: str(d.copyright.holder) });
      copyright = { text, lang };
    }
    const regionRaw = str(this.getAttribute("region-note"));
    const regionNote = regionRaw && !banned(regionRaw) ? regionRaw : null;
    const taxRaw = str(this.getAttribute("tax-note"));
    const taxNote = taxRaw && !banned(taxRaw)
      && !/prices?\s+(include|includes|including)\s+vat/i.test(taxRaw)
      && !/vat\s+included/i.test(taxRaw) ? taxRaw : null;
    let backToTop = null;
    if (obj(d.backToTop) && hrefOk(d.backToTop.href)) {
      backToTop = { href: d.backToTop.href, id: str(d.backToTop.id),
        label: str(d.backToTop.label) || this._t("bottom.backToTop")[0] };
    }
    const identityPresent = !!(idn.brandName || this._hasLogo
      || idn.legalName || idn.blurb || addresses.length || contact.length);
    const engagePresent = !!(this._hasNews || apps.length || social.length);
    const mainPresent = identityPresent || columns.length > 0 || engagePresent;
    const bottomPresent = !!(creds.length || copyright || regionNote
      || taxNote || backToTop);
    const renderable = !!(claims.length || mainPresent || payments.length
      || legal.length || bottomPresent);
    const error = obj(d.error) && str(d.error.message)
      ? { message: str(d.error.message),
          retryLabel: str(d.error.retryLabel) } : null;
    return { idn, addresses, contact, claims, columns, payments, legal,
      apps, social, creds, copyright, regionNote, taxNote, backToTop,
      identityPresent, engagePresent, mainPresent, bottomPresent,
      renderable, error };
  }
  _gridTemplate(m) {
    const w = this._width || this.clientWidth || 0;
    if (w < 560) return "minmax(0,1fr)";
    if (w < 768) return "minmax(0,1fr) minmax(0,1fr)";
    const tracks = [];
    if (m.identityPresent) {
      tracks.push(w >= 1200 ? "minmax(280px,320px)"
        : w >= 1024 ? "minmax(240px,280px)" : "minmax(240px,1.2fr)");
    }
    const maxCols = w >= 1024 ? 3 : 2;
    const n = Math.min(m.columns.length, maxCols);
    for (let i = 0; i < n; i++) {
      tracks.push(m.columns.length === 1
        ? "minmax(120px,320px)" : w >= 1024 ? "minmax(120px,1fr)" : "minmax(0,1fr)");
    }
    if (m.engagePresent && w >= 1200) tracks.push("minmax(260px,300px)");
    return tracks.length ? tracks.join(" ") : "minmax(0,1fr)";
  }
  _render() {
    if (!this._footer) return;
    const design = DESIGN_VARIANTS.includes(this.getAttribute("variant"))
      ? this.getAttribute("variant") : null;
    this._footer.dataset.variant = design ?? "default";
    this._footer.classList.remove("dv",
      ...DESIGN_VARIANTS.map((d) => "dv-" + d));
    if (design) this._footer.classList.add("dv", "dv-" + design);
    const m = this._model();
    const loading = this.hasAttribute("loading");
    const label = str(this.getAttribute("label"));
    if (label) this._footer.setAttribute("aria-label", label);
    else this._footer.removeAttribute("aria-label");
    const regions = {};
    for (const el of this.shadowRoot.querySelectorAll("[data-r]")) {
      regions[el.dataset.r] = el;
    }
    const showState = loading || (!m.renderable && m.error);
    if (!loading && !m.renderable && !m.error) {
      this._footer.hidden = true;
      this._footer.removeAttribute("aria-busy");
      return;
    }
    const hadFocus = !!this.shadowRoot.activeElement;
    this._footer.hidden = false;
    if (loading) this._footer.setAttribute("aria-busy", "true");
    else this._footer.removeAttribute("aria-busy");
    const visible = {
      assure: !showState && m.claims.length > 0,
      main: !showState && m.mainPresent,
      pay: !showState && m.payments.length > 0,
      legal: !showState && m.legal.length > 0,
      bottom: !showState && m.bottomPresent,
      state: !!showState,
    };
    let first = true;
    for (const key of ["assure", "main", "pay", "legal", "bottom", "state"]) {
      regions[key].hidden = !visible[key];
      regions[key].classList.toggle("div", visible[key] && !first && key !== "state");
      if (visible[key] && key !== "state") first = false;
    }
    if (showState) {
      const hl = this._hl();
      let html;
      if (loading) {
        const [t, lang] = this._t("state.loading");
        html = `<p class="vh" role="status"${this._langAttr(lang)}>${esc(t)}</p>`
          + `<div class="skel" aria-hidden="true"><div class="sk w40"></div>`
          + `<div class="sk w70"></div><div class="skrow"><div class="sk chipsk"></div>`
          + `<div class="sk chipsk"></div><div class="sk chipsk"></div></div>`
          + `<div class="sk w70"></div><div class="sk w40"></div></div>`;
      } else {
        const [heading, lang] = this._t("state.errorHeading");
        const role = this._hadContent ? ` role="alert"` : "";
        html = `<div class="err"${role}>${icon("error-cross", 20)}<div>`
          + `<h${hl}${this._langAttr(lang)}>${esc(heading)}</h${hl}>`
          + `<p>${esc(m.error.message)}</p>`
          + (m.error.retryLabel
            ? `<button type="button" class="retry" data-fid="retry">${esc(m.error.retryLabel)}</button>` : "")
          + `</div></div>`;
      }
      this._patch(this.shadowRoot.querySelector('[data-p="state"]'), html);
      if (loading && hadFocus && !this.shadowRoot.activeElement) {
        this._footer.focus();
      }
      return;
    }
    this._hadContent = true;
    if (visible.assure) {
      this._patch(this.shadowRoot.querySelector('[data-p="assure"]'),
        this._claimsHtml(m.claims));
    }
    if (visible.main) {
      const main = this.shadowRoot.querySelector("[data-main]");
      main.style.gridTemplateColumns = this._gridTemplate(m);
      const identityEl = this.shadowRoot.querySelector("[data-identity]");
      identityEl.hidden = !m.identityPresent;
      if (m.identityPresent) {
        const lockup = this.shadowRoot.querySelector("[data-lockup]");
        const showLock = !!(m.idn.brandName || this._hasLogo);
        lockup.hidden = !showLock;
        if (showLock) {
          const word = m.idn.brandName
            ? `<span class="wordmark"><bdi>${esc(m.idn.brandName)}</bdi></span>` : "";
          const inner = `<span data-logoslot></span>${word}`;
          const html = m.idn.homeHref && m.idn.brandName
            ? `<a href="${esc(m.idn.homeHref)}" data-fid="home" data-eid="" data-region="identity" data-kind="">${inner}</a>`
            : inner;
          if (lockup._html !== html) {
            lockup.innerHTML = html; lockup._html = html;
            lockup.querySelector("[data-logoslot]")
              .replaceWith(this._logoSlot);
          } else if (!lockup.contains(this._logoSlot)) {
            lockup.querySelector("[data-logoslot]")?.replaceWith(this._logoSlot);
          }
        }
        this._patch(this.shadowRoot.querySelector("[data-idstack]"),
          this._identityHtml(m.idn, m.addresses, m.contact));
      }
      this._patchColumns(m.columns, this._expandedSet(m.columns));
      const engageEl = this.shadowRoot.querySelector("[data-engage]");
      engageEl.hidden = !m.engagePresent;
      const w = this._width || this.clientWidth || 0;
      engageEl.classList.toggle("full", w >= 768 && w < 1200);
      this.shadowRoot.querySelector("[data-news]").hidden = !this._hasNews;
      const eng = this._engageHtml(m.apps, m.social);
      this._patch(this.shadowRoot.querySelector("[data-enghead]"), eng.head);
      this._patch(this.shadowRoot.querySelector("[data-englinks]"), eng.links);
    }
    if (visible.pay) {
      this._patch(this.shadowRoot.querySelector('[data-p="pay"]'),
        this._payHtml(m.payments));
    }
    if (visible.legal) {
      this._patch(this.shadowRoot.querySelector('[data-p="legal"]'),
        this._legalHtml(m.legal));
    }
    if (visible.bottom) {
      this._patch(this.shadowRoot.querySelector('[data-p="bottom"]'),
        this._bottomHtml(m.creds, m.copyright, m.regionNote, m.taxNote,
          m.backToTop));
    }
  }
}
for (const p of DATA_PROPS) {
  Object.defineProperty(BzMarketFooter.prototype, p, {
    configurable: true, enumerable: true,
    get() { return this._data[p] ?? null; },
    set(v) { this._data[p] = v ?? null; this._render(); },
  });
}
for (const [p, attr] of Object.entries(SCALAR_PROPS)) {
  Object.defineProperty(BzMarketFooter.prototype, p, {
    configurable: true, enumerable: true,
    get() {
      const v = this.getAttribute(attr);
      return p === "headingLevel" ? (v === "3" ? 3 : 2) : v;
    },
    set(v) {
      this._refl = true;
      if (v === null || v === undefined || v === "") this.removeAttribute(attr);
      else this.setAttribute(attr, String(v));
      this._refl = false; this._render();
    },
  });
}
if (!customElements.get("bz-market-footer")) {
  customElements.define("bz-market-footer", BzMarketFooter);
}
