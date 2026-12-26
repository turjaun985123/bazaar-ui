/**
 * bz-phone-field — purpose-aware phone entry (component-phone-field.md,
 * audit F-04 lookup purpose, P-03 Class D containment, event-manifest
 * paste rename). Closed purposes delivery|otp|account|payout|contact|
 * alternate|lookup, no default: absent/invalid purpose renders
 * unavailable and guesses nothing. Bangladeshi normalisation is the
 * canonical core: Bengali/Arabic-Indic/extended/fullwidth digits fold
 * to ASCII, the +880 form without trunk 0 is valid, the +880 form
 * with trunk 0 kept is refused as
 * phone_trunk_after_country (the old inverted validator regression).
 * Operator is never inferred from prefix. The number is Class D:
 * value is a write-only property, never an attribute, never reflected,
 * persisted, logged or put in a URL; bz-phone-input carries counts
 * only, bz-phone-change carries the canonical E.164 value once at
 * commit (never-log, no previousValue), confirm/edit carry no digits.
 * International entry is possible-not-valid, account/contact only,
 * host-supplied countries, no guessed default country, no flags.
 * Every rendered string, including accessible names, is overridable
 * by an attribute named after its catalog key or the strings property.
 * Bangla is unreviewed (BN_REVIEWED=false): bn renders labelled
 * English fallback, lang="en", unless host strings. Zero emoji; SVG glyphs; zero deps, no network/storage/logging.
 * variant: loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay;
 * absent/unknown=default.
 */
const BN_REVIEWED = false;
const PURPOSES = ["delivery", "otp", "account", "payout", "contact",
  "alternate", "lookup"];
const INTL_PURPOSES = ["account", "contact"];
const CHECK_STATES = ["unchecked", "checking", "matched", "mismatch",
  "unavailable"];
const EXT_ERRORS = ["required", "phone_invalid_characters",
  "phone_country_required", "phone_trunk_after_country",
  "phone_landline_not_allowed", "phone_ip_not_allowed",
  "phone_short_code", "phone_international_not_allowed",
  "phone_bad_third_digit", "phone_wrong_length",
  "phone_not_registered", "phone_already_registered",
  "phone_rate_limited", "phone_name_mismatch"];
const EXT_WARNINGS = ["warn_alternate_same", "warn_unverified_number",
  "warn_landline_contact"];
/* bz-strings:begin */
const STRINGS = { en: {
"bn-fallback": "Bangla translation is in review; showing English.",
"optional": "(optional)",
"unavailable": "This field is unavailable.",
"international-unavailable": "International entry is unavailable here. Enter a Bangladeshi number.",
"label-delivery": "Mobile number for delivery",
"label-otp": "Mobile number",
"label-account": "Mobile number",
"label-payout": "Mobile banking account number",
"label-contact": "Phone number",
"label-alternate": "Alternate mobile number",
"label-lookup": "Mobile number",
"label-generic": "Mobile number",
"hint-delivery": "11 digits starting with 01. The rider will call this number.",
"hint-otp": "11 digits starting with 01. We will send a code to this number.",
"hint-account": "11 digits starting with 01.",
"hint-payout": "The number registered with your mobile banking account.",
"hint-contact": "Mobile or landline, with area code for landline.",
"hint-alternate": "11 digits starting with 01. Used only if the rider cannot reach the first number. Never used for codes or payment.",
"hint-lookup": "11 digits starting with 01. Use the number given with the order.",
"hint-international": "Select the country, then enter the number. Check the country code and number carefully.",
"placeholder": "01XXX XXXXXX",
"select-country": "Select country",
"country-label": "Country",
"confirm-heading": "Check this number",
"confirm-body-otp": "A code will be sent by SMS to this number.",
"confirm-body-account": "Your account number will change to this number.",
"confirm-body-generic": "Check every digit before you continue.",
"confirm-send": "Send code",
"confirm-edit": "Edit number",
"paste-heading-one": "Use this number from the pasted text?",
"paste-heading-many": "Which number should we use?",
"paste-found-count": "{count} numbers were found. The first 3 are shown; type any other number yourself.",
"paste-cancel": "Cancel",
"paste-none": "No phone number was found in the pasted text.",
"paste-available": "A choice from the pasted text is available below the field.",
"paste-inserted": "Number inserted: {number}.",
"paste-refused": "{kind} cannot be used here.",
"kind-mobile": "Mobile number",
"kind-landline": "Landline",
"kind-ip-phone": "IP phone",
"kind-international": "International number",
"kind-short-code": "Service number",
"check-matched": "Number checked.",
"check-mismatch": "Check this number and try again.",
"error-required": "{label} is required.",
"error-invalid-characters": "{label} must use digits only, starting with 01.",
"error-country-required": "Select the country for this number.",
"error-trunk-after-country": "Remove the 0 after +880. {label} should read +880 1XXX XXXXXX.",
"error-landline-delivery": "This looks like a landline. Delivery needs a mobile number starting with 01 so the rider can call you.",
"error-landline": "This looks like a landline. Enter a mobile number starting with 01.",
"error-landline-payout": "This looks like a landline. Enter the mobile banking account number starting with 01.",
"error-ip-not-allowed": "Numbers starting 096 are internet phone numbers and cannot receive {smsOrCalls}. Enter a mobile number starting with 01.",
"ip-reason-sms": "text messages",
"ip-reason-calls": "rider calls",
"ip-reason-payout": "mobile banking",
"error-short-code": "This is a service or helpline number. Enter a mobile number starting with 01.",
"error-international-delivery": "Delivery needs a Bangladeshi mobile number starting with 01. International numbers cannot receive rider calls.",
"error-international-not-allowed": "{label} must be a Bangladeshi mobile number starting with 01.",
"error-bad-third-digit": "Mobile numbers start 013 to 019. Check the third digit of {label}.",
"error-wrong-length-short": "{label} must be 11 digits starting with 01. It is currently {count} digits.",
"error-wrong-length-long": "{label} must be 11 digits starting with 01. Remove the extra digits.",
"error-wrong-length-range": "{label} must be {min} to {max} digits for the selected country. It is currently {count} digits.",
"error-not-registered": "We could not continue with this number.",
"error-already-registered": "We could not continue with this number.",
"error-rate-limited": "Too many attempts for this number. Wait a while before trying again.",
"error-name-mismatch": "The name does not match this account number. Check the number and try again.",
"warn-alternate-same": "This is the same as the first number. Add a different number, or leave this empty.",
"warn-unverified-number": "We could not check this number. You can continue; we will confirm by SMS.",
"warn-landline-contact": "Landline numbers cannot receive text messages.",
"announce-fixed": "{label} fixed.",
"announce-country": "Country changed to {name} ({dialCode}).",
"masked-name": "{label}, ending in {ending}" } };
/* bz-strings:end */
const STRING_KEYS = Object.keys(STRINGS.en);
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
"check-disc": '<circle cx="12" cy="12" r="8.4"/><path d="M8.2 12.4l2.6 2.6 5-5.4"/>',
"error-cross": '<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
"warning-triangle": '<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
"info-circle": '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
"chevron-down": '<path d="M6 9.5l6 6 6-6"/>',
phone: '<path d="M6.8 3.8h3.2l1.6 4.8-2.2 1.8c1.6.2 3.4 2.2 4.2 4.2l1.8-2.2 4.8 1.6v3.2a2 2 0 0 1-2 2C11 18.8 5.6 13 4.8 6a2 2 0 0 1 2-2.2Z"/>',
"spinner-arc": '<path d="M12 4.4A7.6 7.6 0 1 1 4.4 12"/>' };
const icon = (k, s) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[k]}</svg>`;
const esc = (s) => String(s ?? "").replace(/[&<>\"']/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* Canonical normalise core (phone-field section 5). Pure: folded raw
   text plus purpose/international context in, classification out.
   Regression vectors (spec 5.4): country-code form without trunk
   is valid bd-mobile; trunk kept after country code is refused. */
const groupNational = (d) => d.length > 5 ? d.slice(0, 5) + " " + d.slice(5) : d;
function classify(raw, ctx) {
  const purpose = ctx.purpose, required = ctx.required;
  const folded = bzFold(String(raw ?? "")).trim();
  const out = { kind: null, valid: false, code: null, canonical: null,
    national: null, display: folded, digitCount: 0, params: {} };
  if (!folded) {
    out.valid = !required;
    out.code = required ? "required" : null;
    out.display = "";
    return out;
  }
  if (!/^\+?[\d\s()./-]*$/.test(folded) || (folded.match(/\+/g) || []).length > 1) {
    out.kind = "unknown"; out.code = "phone_invalid_characters";
    out.digitCount = (folded.match(/\d/g) || []).length;
    return out;
  }
  const s = folded.replace(/[\s()./-]/g, "");
  const digits = s.replace(/\D/g, "");
  out.digitCount = digits.length;
  /* International mode: national digits need a chosen country; a full
     +880/880 form identifies Bangladesh by itself. A non-BD country
     choice means national digits are that country's, never BD rules. */
  if (ctx.intlMode && !ctx.country && !s.startsWith("+")
      && !/^(880|00880)/.test(s)) {
    out.kind = "international"; out.code = "phone_country_required";
    return out;
  }
  const bdContext = !ctx.intlMode || !ctx.country
    || ctx.country.dialDigits === "880";
  const mobile = (nat) => {
    out.kind = "bd-mobile"; out.national = nat;
    out.canonical = "+880" + nat.slice(1);
    out.display = groupNational(nat); out.valid = true;
    out.digitCount = 11;
    return out;
  };
  const refused = (kind, code, display) => {
    out.kind = kind; out.code = code; out.valid = false;
    if (display) out.display = display;
    return out;
  };
  if (bdContext) {
  /* Trunk 0 kept after the country code: the inversion bug form. */
  if (/^(\+8800|8800|008800)/.test(s))
    return refused("bd-mobile", "phone_trunk_after_country");
  let m;
  if ((m = /^01[3-9]\d{8}$/.exec(s))) return mobile(s);
  if ((m = /^(?:\+880|880|00880)(1[3-9]\d{8})$/.exec(s))) return mobile("0" + m[1]);
  if ((m = /^1[3-9]\d{8}$/.exec(s))) return mobile("0" + s);
  /* IP-phone 096: looks like a mobile, refused for every purpose. */
  if (/^096\d{8}$/.test(s) || /^(?:\+880|880|00880)96\d{8}$/.test(s))
    return refused("bd-ip-phone", "phone_ip_not_allowed",
      groupNational(s.replace(/^(?:\+880|880|00880)/, "0")));
  /* Bad third digit, national and prefixed forms. */
  if (/^01[0-2]\d{8}$/.test(s) || /^(?:\+880|880|00880)1[0-2]\d{8}$/.test(s)
      || /^1[0-2]\d{8}$/.test(s))
    return refused("bd-mobile", "phone_bad_third_digit");
  /* Short codes and toll-free, before landline shapes. */
  if ((/^\d{3,6}$/.test(s) && !s.startsWith("01")) || /^16\d{3}$/.test(s)
      || /^0800\d{4,7}$/.test(s))
    return refused("bd-short-code", "phone_short_code");
  /* Landline shape only; no area-code table, no existence claim. */
  let landNat = null;
  if (/^0[2-9]\d{7,9}$/.test(s) && s.length >= 9 && s.length <= 11) landNat = s;
  else if ((m = /^(?:\+880|880|00880)([2-9]\d{7,9})$/.exec(s))) landNat = "0" + m[1];
  if (landNat) {
    out.kind = "bd-landline"; out.national = landNat;
    out.canonical = "+880" + landNat.slice(1);
    out.display = folded.startsWith("+") || /^(880|00880)/.test(s)
      ? landNat : folded;
    out.digitCount = landNat.length;
    if (purpose === "contact") { out.valid = true; return out; }
    out.canonical = null;
    return refused("bd-landline", "phone_landline_not_allowed", out.display);
  }
  }
  /* International shape, including 00-prefixed non-BD. */
  const intlDigits = s.startsWith("+") ? digits
    : s.startsWith("00") ? digits.slice(2) : null;
  if (intlDigits !== null && (!intlDigits.startsWith("880")
      || (ctx.intlMode && ctx.country
        && ctx.country.dialDigits !== "880"))) {
    out.kind = "international";
    if (!ctx.intlAllowed)
      return refused("international", "phone_international_not_allowed");
    if (ctx.intlMode && ctx.country
        && !intlDigits.startsWith(ctx.country.dialDigits))
      return refused("international", "phone_country_required");
    if (intlDigits.length < 7 || intlDigits.length > 15
        || intlDigits.startsWith("0")) {
      out.params = { count: intlDigits.length };
      return refused("international", "phone_wrong_length");
    }
    out.canonical = "+" + intlDigits;
    out.display = "+" + intlDigits;
    out.digitCount = intlDigits.length;
    out.valid = true; /* possible, never claimed valid in copy */
    return out;
  }
  /* International mode national entry for a selected country. */
  if (ctx.intlMode && ctx.country && ctx.country.dialDigits !== "880"
      && /^\d+$/.test(s)) {
    out.kind = "international";
    const c = ctx.country;
    if ((c.minLength && s.length < c.minLength)
        || (c.maxLength && s.length > c.maxLength)) {
      out.params = { count: s.length, min: c.minLength, max: c.maxLength };
      return refused("international", "phone_wrong_length");
    }
    if (c.dialDigits.length + s.length < 7
        || c.dialDigits.length + s.length > 15 || s.length < 4) {
      out.params = { count: s.length };
      return refused("international", "phone_wrong_length");
    }
    out.canonical = "+" + c.dialDigits + s;
    out.display = s;
    out.digitCount = s.length;
    out.valid = true;
    return out;
  }
  if (ctx.intlMode && !ctx.country && /^\d+$/.test(s)
      && !/^(01|1[3-9]|0[2-9])/.test(s))
    return refused("international", "phone_country_required");
  /* Wrong length for mobile-shaped attempts; count is national-form
     digits so the copy matches what the user sees. */
  let count = digits.length;
  if ((m = /^(?:\+880|880|00880)(\d*)$/.exec(s))) count = 1 + m[1].length;
  else if (/^1\d*$/.test(s)) count = s.length + 1;
  out.kind = /^(01|1)/.test(s) ? "bd-mobile" : "unknown";
  out.params = { count, expected: 11 };
  return refused(out.kind, "phone_wrong_length");
}
function maskDisplay(r, purpose) {
  const keepLast = purpose === "payout" ? 2 : 3;
  const d = r.display || "";
  if (d.length <= keepLast + 3) return d;
  let seen = 0;
  const total = (d.match(/\d/g) || []).length;
  return d.replace(/\d/g, (ch) => {
    seen += 1;
    return seen <= 3 || seen > total - keepLast ? ch : "*";
  });
}

/* Alias block: canonical seat-85 values, hex only inside fallbacks. */
const TOK = [["surface", "FFFDF7", "1E1C1A"], ["surface-muted", "F0E7D3", "272421"],
["surface-inset", "EAE0C9", "0F0E0C"], ["text", "1D2A23", "F7ECDE"],
["text-muted", "4C5A50", "CDBFAC"], ["border", "D9CFB8", "4B463F"],
["border-strong", "776F5C", "958A7A"], ["primary", "09555B", "1DA3C2"],
["primary-hover", "074A50", "2CBADA"], ["primary-text", "06444A", "41CBEB"], ["on-primary", "FFFFFF", "04262B"],
["success", "3F822C", "81F135"], ["success-text", "2F611F", "8BFD40"],
 ["warning", "B87D0E", "ED9913"],
["warning-text", "7A4703", "FFBD54"], ["danger", "B3261E", "ED412B"], ["danger-text", "9C1F18", "FF8E80"],
 ["info-text", "06444A", "D1DCFF"],
 ["focus-inner", "FFFFFF", "0D1114"],
["focus-ring", "063F4A", "A2D8FF"]];
const al = (i, v) => TOK.map((t) =>
  `--_${t[0]}:${v ? `var(--bz-${t[0]},#${t[i]})` : "#" + t[i]};`).join("");
const CSS = `:host{${al(1, 1)}--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;--_radius-md:var(--bz-radius-md,12px);--_ctl:var(--bz-control-h,max(44px,3rem));--_duration-1:var(--bz-duration-1,120ms);--_ease-standard:var(--bz-ease-standard,cubic-bezier(0.4,0,0.2,1));--_period-spinner:var(--bz-period-spinner,900ms);display:block;container-type:inline-size;container-name:bz-panel;--_sp-1:var(--bz-space-1,0.125rem);--_sp-2:var(--bz-space-2,0.25rem);--_sp-3:var(--bz-space-3,0.375rem);--_sp-4:var(--bz-space-4,0.5rem);--_sp-5:var(--bz-space-5,0.75rem);--_sp-6:var(--bz-space-6,1rem);--_sp-8:var(--bz-space-8,1.5rem);--_ease-linear:var(--bz-ease-linear,linear);color-scheme:light;font-family:var(--_font);color:var(--_text)}
@media(prefers-color-scheme:dark){:host{${al(2, 1)}color-scheme:dark}}
:host([theme="dark"]){${al(2, 0)}color-scheme:dark}:host([theme="light"]){${al(1, 0)}color-scheme:light}
:host([size="compact"]){--_ctl:var(--bz-control-h-min,max(44px,2.75rem))}
:host([size="large"]){--_ctl:var(--bz-control-h-lg,max(44px,3.5rem))}
*{box-sizing:border-box}[hidden]{display:none!important}
.labrow{display:flex;align-items:baseline;gap:var(--_sp-2)}
label.lab{font-size:0.875rem;font-weight:600;line-height:1.35;color:var(--_text)}
:lang(bn) label.lab,:lang(bn) .hint,:lang(bn) .msg,:lang(bn) .panel p{line-height:1.6}
.req{color:var(--_danger-text);font-size:0.875rem;font-weight:600}
.opt{color:var(--_text-muted);font-size:0.875rem;font-weight:400}
.hint{margin:var(--_sp-1) 0 0;font-size:0.8125rem;line-height:1.45;color:var(--_text-muted)}
.bn{margin:var(--_sp-1) 0 0;font-size:0.8125rem;line-height:1.45;color:var(--_text-muted)}
.shell{display:flex;align-items:stretch;direction:ltr;unicode-bidi:isolate;min-block-size:max(44px,var(--_ctl));margin-block-start:var(--_sp-3);padding-inline:calc(var(--_sp-5) + var(--_sp-1));background:var(--_surface);border:1.5px solid var(--_border-strong);border-radius:var(--_radius-md);transition:border-color var(--_duration-1) var(--_ease-standard),background-color var(--_duration-1) var(--_ease-standard)}
@media(hover:hover) and (pointer:fine){.shell:hover{border-color:var(--_text-muted)}}
.shell:focus-within{border-color:var(--_focus-ring);box-shadow:0 0 0 2px var(--_focus-inner),0 0 0 4px var(--_focus-ring)}
.shell.invalid{border-color:var(--_danger);box-shadow:inset 0 0 0 .5px var(--_danger)}
.shell.invalid:focus-within{border-color:var(--_danger);box-shadow:0 0 0 2px var(--_focus-inner),0 0 0 4px var(--_danger)}
.shell.disabled{background:var(--_surface-muted);border-color:var(--_border)}
.shell.readonly{background:var(--_surface-inset);border-width:1px}
.prefix{display:flex;align-items:center;inline-size:40px;flex:none;font-size:1rem;font-weight:500;line-height:1.4;color:var(--_text-muted);font-variant-numeric:tabular-nums;user-select:none}
.divider{flex:none;inline-size:1px;block-size:20px;align-self:center;margin-inline:calc(var(--_sp-4) + var(--_sp-1));background:var(--_border)}
.selwrap{position:relative;display:flex;align-items:center;flex:none;inline-size:132px}
@container bz-panel (min-width:560px){.selwrap{inline-size:168px}}
.selwrap select{inline-size:100%;min-block-size:44px;padding-inline-end:calc(var(--_sp-8) + var(--_sp-2));border:0;background:transparent;color:var(--_text);font:inherit;font-size:1rem;line-height:1.4;appearance:none;-webkit-appearance:none;outline:none;cursor:pointer}
.selwrap .chev{position:absolute;inset-inline-end:var(--_sp-1);display:flex;color:var(--_text-muted);pointer-events:none}
@container bz-panel (max-width:359px){.shell.intl{flex-direction:column;padding-inline:0}.shell.intl .selwrap{inline-size:100%;padding-inline:calc(var(--_sp-5) + var(--_sp-1));border-block-end:1px solid var(--_border)}.shell.intl .divider{display:none}.shell.intl .inrow{padding-inline:calc(var(--_sp-5) + var(--_sp-1))}}
.inrow{display:flex;align-items:center;flex:1;min-inline-size:0}
input.val{flex:1;min-inline-size:0;min-block-size:44px;padding:0;border:0;background:transparent;color:var(--_text);font:inherit;font-size:1rem;font-weight:600;line-height:1.4;letter-spacing:0;font-variant-numeric:tabular-nums;outline:none}
input.val::placeholder{color:var(--_text-muted);font-weight:400}
input.val:disabled{color:var(--_text-muted);cursor:not-allowed}
.status{flex:none;display:grid;place-items:center;inline-size:28px;color:var(--_success)}
.status.warn{color:var(--_warning)}
.status.spin{color:var(--_text-muted)}
.spin .ic{animation:bzspin var(--_period-spinner) var(--_ease-linear) infinite}
@keyframes bzspin{to{transform:rotate(360deg)}}
.msg{display:flex;gap:var(--_sp-3);align-items:flex-start;margin-block-start:var(--_sp-3);font-size:0.875rem;font-weight:500;line-height:1.45}
.msg .ic{flex:none;margin-block-start:var(--_sp-1)}
.msg.err{color:var(--_danger-text)}.msg.warn{color:var(--_warning-text)}
.msg.ok{color:var(--_success-text)}.msg.info{color:var(--_text)}
.msg.info .ic{color:var(--_info-text)}
.panel{margin-block-start:var(--_sp-4);padding:var(--_sp-5);background:var(--_surface-inset);border:1.5px solid var(--_border);border-radius:var(--_radius-md)}
.panel h3{display:flex;align-items:center;gap:var(--_sp-4);margin:0;font-size:0.875rem;font-weight:600;line-height:1.35;color:var(--_text)}
.panel h3:focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.panel h3 .ic{color:var(--_primary-text)}
.panel p{margin:var(--_sp-3) 0 0;font-size:0.875rem;line-height:1.45;color:var(--_text)}
.panel .big{margin-block-start:var(--_sp-4);font-size:1.25rem;font-weight:600;line-height:1.4;font-variant-numeric:tabular-nums;direction:ltr;unicode-bidi:isolate;text-align:start}
.acts{display:flex;flex-wrap:wrap;gap:var(--_sp-4);margin-block-start:var(--_sp-5)}
@container bz-panel (max-width:359px){.acts{flex-direction:column}.acts button{inline-size:100%}}
button{font:inherit;cursor:pointer;border-radius:var(--_radius-md);min-block-size:44px;padding-inline:calc(var(--_sp-6) + var(--_sp-1));font-size:0.9375rem;font-weight:600;display:inline-flex;align-items:center;justify-content:center;gap:var(--_sp-4)}
button:focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.primary{background:var(--_primary);color:var(--_on-primary);border:1px solid transparent}
@media(hover:hover){.primary:hover{background:var(--_primary-hover)}}
.ghost{background:transparent;color:var(--_primary-text);border:1px solid transparent}
.cand{inline-size:100%;justify-content:space-between;background:var(--_surface);color:var(--_text);border:1.5px solid var(--_border-strong);font-variant-numeric:tabular-nums;direction:ltr;unicode-bidi:isolate}
.cand .kind{color:var(--_text-muted);font-size:0.8125rem;font-weight:400}
.cand:disabled{color:var(--_text-muted);cursor:not-allowed;background:var(--_surface-muted)}
.cands{display:grid;gap:var(--_sp-4);margin-block-start:var(--_sp-5)}
.sr{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
::slotted(*){display:block;margin-block-start:var(--_sp-4)}
:host([data-bz-offscreen]) .spin .ic{animation-play-state:paused}
@media(prefers-reduced-motion:reduce){:host{--_duration-1:0ms}.shell{transition:none}.spin .ic{animation:none}}
:host([motion="reduce"]){--_duration-1:0ms}:host([motion="reduce"]) .shell{transition:none}:host([motion="reduce"]) .spin .ic{animation:none}
@media(forced-colors:active){.shell,.panel{background:Field;color:FieldText;border-color:FieldText}.shell.invalid{border-width:2px;box-shadow:none}.shell:focus-within{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}input.val,.selwrap select{color:FieldText}input.val::placeholder{color:GrayText}.prefix,.hint,.bn,.opt,.cand .kind{color:GrayText}.divider{background:GrayText}.shell.disabled,input.val:disabled{color:GrayText;border-color:GrayText}.shell.readonly{border-color:GrayText}.msg,.panel p,.panel h3,label.lab{color:CanvasText}.panel{background:Canvas}button{background:ButtonFace;color:ButtonText;border:1px solid ButtonText}.cand:disabled{color:GrayText}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
/* Design variants: .wrap[data-variant] marker; default above
   unchanged. Chrome only; slotted help keeps its own design. */
.wrap{--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-sand:#FFD9B8;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-mint:#E8F7EE;--_v-rose:#FDE8EC;--_v-mint2:#BFE0D6;--_v-amber-dark:#E08A00;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;--_v-amber-soft:#FFE3B3;--_v-teal-soft:#C7F0EA;--_v-peach-soft:#FFD9C7;--_v-gold-pale:#FFF3CF;--_v-gold2:#FFE0A1;--_v-gold3:#F7C65C;--_v-sand2:#FFE7CF;--_v-peach2:#FFE3CF;--_accent:var(--bz-accent,#F0A202)}
.dv{position:relative;padding:var(--_sp-6);border-radius:20px;box-shadow:0 20px 44px color-mix(in srgb,var(--_v-ink) 28%,transparent)}
.dv label.lab{font-size:1rem;font-weight:800;letter-spacing:-.01em}
.dv .hint,.dv .bn{font-size:.875rem}
.dv .shell{min-block-size:56px;margin-block-start:var(--_sp-4);padding-inline:var(--_sp-6);border-radius:16px}
.dv .shell:focus-within{box-shadow:none}
.dv .shell.invalid{border-color:var(--_danger)}
.dv .shell.disabled{opacity:.68}
.dv .shell.readonly{border-style:dashed}
.dv .prefix{inline-size:44px;block-size:34px;align-self:center;justify-content:center;border-radius:999px;font-weight:800}
.dv .divider{inline-size:2px;block-size:24px}
.dv .selwrap select{font-size:1rem;font-weight:700}
.dv input.val{font-size:1.0625rem;font-weight:700}
.dv .status{inline-size:32px;block-size:32px;align-self:center;border-radius:50%}
.dv .status.warn{color:var(--_warning)}
.dv .msg{padding:var(--_sp-4) var(--_sp-5);border-radius:12px;color:var(--_v-ink)}
.dv .msg.err{background:var(--_v-rose)}
.dv .msg.warn{background:var(--_v-amber-soft)}
.dv .msg.ok{background:var(--_v-mint)}
.dv .msg.info{background:var(--_v-teal-soft)}
.dv .panel{padding:var(--_sp-6);border-radius:18px}
.dv .panel h3{font-size:1rem;font-weight:800}
.dv .panel .big{font-size:1.5rem;font-weight:800}
.dv button{border-radius:999px;font-weight:800;transition:transform var(--_duration-1) var(--_ease-standard)}
.dv button:active{transform:scale(.97)}
.dv .cand:disabled{opacity:.55}
@media(hover:hover) and (pointer:fine){.dv button:hover{opacity:.92}}
@container bz-panel (min-width:560px){.dv{padding:calc(var(--_sp-8) + var(--_sp-2))}.dv label.lab{font-size:1.125rem}.dv .shell{min-block-size:60px}.dv input.val{font-size:1.125rem}}
@container bz-panel (max-width:359px){.dv{padding:var(--_sp-5)}.dv .shell{padding-inline:var(--_sp-5)}.dv .shell.intl{padding-inline:0}}
.dv-loud-bazaar{background:var(--_v-cream);color:var(--_text);border:2px solid var(--_primary);border-radius:36px 36px 18px 18px;box-shadow:0 18px 36px color-mix(in srgb,var(--_v-marigold) 42%,transparent)}
.dv-loud-bazaar label.lab{color:var(--_danger-text);text-transform:uppercase;letter-spacing:.03em}
.dv-loud-bazaar .hint,.dv-loud-bazaar .bn,.dv-loud-bazaar .opt{color:color-mix(in srgb,var(--_text) 78%,var(--_v-cream))}
.dv-loud-bazaar .shell{background:var(--_v-paper);border:2px solid var(--_primary);border-radius:999px}
.dv-loud-bazaar .prefix{background:linear-gradient(135deg,var(--_v-gold),var(--_v-gold3));color:var(--_v-ink)}
.dv-loud-bazaar .divider{background:var(--_v-marigold)}
.dv-loud-bazaar input.val,.dv-loud-bazaar .selwrap select{color:var(--_v-ink)}
.dv-loud-bazaar .chev{color:var(--_primary-text)}
.dv-loud-bazaar .status{background:var(--_v-mint2);color:var(--_v-green-dark)}
.dv-loud-bazaar .panel{background:var(--_v-gold-soft);border:2px dashed var(--_v-marigold)}
.dv-loud-bazaar .panel h3,.dv-loud-bazaar .panel h3 .ic{color:var(--_danger-text)}
.dv-loud-bazaar .primary{background:linear-gradient(135deg,var(--_accent),var(--_v-amber-dark));color:var(--_v-ink);box-shadow:0 10px 22px color-mix(in srgb,var(--_v-marigold) 45%,transparent)}
.dv-loud-bazaar .ghost{color:var(--_danger-text)}
.dv-loud-bazaar .cand{background:var(--_v-paper);border:2px solid var(--_primary);color:var(--_v-ink)}
.dv-loud-bazaar .cand .kind{color:var(--_primary-text)}
.dv-loud-bazaar .shell:focus-within,.dv-loud-bazaar button:focus-visible,.dv-loud-bazaar .panel h3:focus-visible{outline:3px solid var(--_primary);outline-offset:2px}
.dv-premium-river{background:color-mix(in srgb,var(--_primary) 76%,var(--_v-night));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_accent) 44%,transparent);border-radius:8px}
.dv-premium-river label.lab{font-family:serif;font-size:1.375rem;font-weight:400;letter-spacing:0}
.dv-premium-river .req{color:var(--_v-pink-soft)}
.dv-premium-river .hint,.dv-premium-river .bn,.dv-premium-river .opt{color:color-mix(in srgb,var(--_v-cream) 74%,var(--_primary))}
.dv-premium-river .shell{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 48%,transparent);border-radius:0}
.dv-premium-river .prefix{background:transparent;color:var(--_accent);letter-spacing:.06em}
.dv-premium-river .divider{background:color-mix(in srgb,var(--_accent) 52%,transparent)}
.dv-premium-river input.val,.dv-premium-river .selwrap select{color:var(--_v-cream)}
.dv-premium-river input.val::placeholder{color:color-mix(in srgb,var(--_v-cream) 58%,var(--_primary))}
.dv-premium-river input.val:disabled{color:color-mix(in srgb,var(--_v-cream) 55%,var(--_primary))}
.dv-premium-river .chev{color:var(--_accent)}
.dv-premium-river .status{background:color-mix(in srgb,var(--_v-cream) 10%,transparent);color:var(--_accent)}
.dv-premium-river .status.spin{color:var(--_accent)}
.dv-premium-river .msg,.dv-premium-river .msg.err,.dv-premium-river .msg.warn,.dv-premium-river .msg.ok,.dv-premium-river .msg.info{background:color-mix(in srgb,var(--_v-cream) 8%,transparent);color:var(--_v-cream);border-radius:0}
.dv-premium-river .msg.ok{color:var(--_v-green-soft)}
.dv-premium-river .msg.err{color:var(--_v-pink-soft)}
.dv-premium-river .msg.warn{color:var(--_v-gold2)}
.dv-premium-river .panel{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 36%,transparent);border-radius:0}
.dv-premium-river .panel h3,.dv-premium-river .panel h3 .ic{color:var(--_accent);font-family:serif;font-weight:400;font-size:1.1875rem}
.dv-premium-river .panel p{color:var(--_v-cream)}
.dv-premium-river .panel .big{color:var(--_accent);font-family:serif}
.dv-premium-river button{border-radius:0}
.dv-premium-river .primary{background:var(--_accent);color:var(--_v-ink);text-transform:uppercase;letter-spacing:.12em;font-size:.8125rem}
.dv-premium-river .ghost{color:var(--_accent)}
.dv-premium-river .cand{background:transparent;border:1px solid color-mix(in srgb,var(--_accent) 48%,transparent);color:var(--_v-cream)}
.dv-premium-river .cand .kind{color:var(--_v-gold2)}
.dv-premium-river .shell:focus-within,.dv-premium-river button:focus-visible,.dv-premium-river .panel h3:focus-visible{outline:3px solid var(--_accent);outline-offset:2px}
.dv-neo-brutal{background:var(--_v-paper);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:10px 10px 0 var(--_v-ink)}
.dv-neo-brutal label.lab{text-transform:uppercase;font-weight:900}
.dv-neo-brutal .req{color:var(--_v-pink)}
.dv-neo-brutal .hint,.dv-neo-brutal .bn,.dv-neo-brutal .opt{color:var(--_v-ink)}
.dv-neo-brutal .shell{background:var(--_v-green-soft);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink)}
.dv-neo-brutal .prefix{background:var(--_v-yellow);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink);box-shadow:3px 3px 0 var(--_v-ink)}
.dv-neo-brutal .divider{background:var(--_v-ink);inline-size:3px}
.dv-neo-brutal input.val,.dv-neo-brutal .selwrap select{color:var(--_v-ink);text-transform:uppercase}
.dv-neo-brutal .chev{color:var(--_v-ink)}
.dv-neo-brutal .status{background:var(--_v-yellow);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-pink)}
.dv-neo-brutal .msg{border:2px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-ink)}
.dv-neo-brutal .panel{background:var(--_v-blue-soft);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink)}
.dv-neo-brutal .panel h3,.dv-neo-brutal .panel h3 .ic{color:var(--_v-ink);text-transform:uppercase}
.dv-neo-brutal button{border-radius:0;text-transform:uppercase;letter-spacing:.05em}
.dv-neo-brutal .primary{background:var(--_v-pink);border:3px solid var(--_v-ink);color:var(--_v-cream);box-shadow:5px 5px 0 var(--_v-ink)}
.dv-neo-brutal .ghost{background:var(--_v-lilac-soft);border:3px solid var(--_v-ink);color:var(--_v-ink);box-shadow:4px 4px 0 var(--_v-ink)}
.dv-neo-brutal .cand{background:var(--_v-peach-soft);border:3px solid var(--_v-ink);color:var(--_v-ink);box-shadow:4px 4px 0 var(--_v-ink)}
.dv-neo-brutal .cand .kind{color:var(--_v-ink);text-transform:uppercase;font-weight:700}
.dv-neo-brutal .shell:focus-within,.dv-neo-brutal button:focus-visible,.dv-neo-brutal .panel h3:focus-visible{outline:3px solid var(--_v-ink);outline-offset:2px}
.dv-rickshaw-art{background:var(--_v-paper);color:var(--_text);border:2px solid color-mix(in srgb,var(--_v-green) 45%,transparent);padding-block-start:calc(var(--_sp-8) + var(--_sp-5))}
.dv-rickshaw-art::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:14px;border-radius:20px 20px 0 0;background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_primary) 78px 104px)}
.dv-rickshaw-art label.lab{color:var(--_v-green-dark)}
.dv-rickshaw-art .req{color:var(--_v-red)}
.dv-rickshaw-art .hint,.dv-rickshaw-art .bn,.dv-rickshaw-art .opt{color:color-mix(in srgb,var(--_v-green-dark) 78%,var(--_v-paper))}
.dv-rickshaw-art .shell{background:var(--_v-gold-pale);border:3px dashed color-mix(in srgb,var(--_v-green) 55%,transparent);border-radius:16px}
.dv-rickshaw-art .prefix{background:var(--_v-green);border:2px dashed var(--_v-gold);color:var(--_v-cream)}
.dv-rickshaw-art .divider{background:var(--_v-red)}
.dv-rickshaw-art input.val,.dv-rickshaw-art .selwrap select{color:var(--_v-green-dark)}
.dv-rickshaw-art .chev{color:var(--_v-green)}
.dv-rickshaw-art .status{background:var(--_v-mint);color:var(--_v-green)}
.dv-rickshaw-art .msg{border:2px dashed color-mix(in srgb,var(--_v-green) 45%,transparent)}
.dv-rickshaw-art .panel{background:var(--_v-mint);border:3px dashed color-mix(in srgb,var(--_v-red) 45%,transparent);border-radius:18px}
.dv-rickshaw-art .panel h3,.dv-rickshaw-art .panel h3 .ic{color:var(--_v-red)}
.dv-rickshaw-art .primary{background:linear-gradient(135deg,var(--_v-green),var(--_v-green-dark));color:var(--_v-cream);border-radius:13px;box-shadow:0 5px 0 var(--_v-green-dark)}
.dv-rickshaw-art .ghost{color:var(--_v-red)}
.dv-rickshaw-art .cand{background:var(--_v-gold-pale);border:3px dashed color-mix(in srgb,var(--_v-green) 50%,transparent);color:var(--_v-green-dark);border-radius:14px}
.dv-rickshaw-art .cand .kind{color:var(--_v-red)}
.dv-rickshaw-art .shell:focus-within,.dv-rickshaw-art button:focus-visible,.dv-rickshaw-art .panel h3:focus-visible{outline:3px solid var(--_v-green);outline-offset:2px}
.dv-swiss-grid{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-top:8px solid var(--_v-swiss);border-radius:0;box-shadow:none}
.dv-swiss-grid label.lab{text-transform:uppercase;letter-spacing:.08em;font-size:.875rem}
.dv-swiss-grid .req{color:var(--_v-swiss)}
.dv-swiss-grid .hint,.dv-swiss-grid .bn,.dv-swiss-grid .opt{color:var(--_v-ink)}
.dv-swiss-grid .shell{background:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:0}
.dv-swiss-grid .prefix{background:var(--_v-swiss);border-radius:0;color:var(--_v-cream);font-weight:900}
.dv-swiss-grid .divider{background:var(--_v-ink)}
.dv-swiss-grid input.val,.dv-swiss-grid .selwrap select{color:var(--_v-ink);letter-spacing:.04em}
.dv-swiss-grid .chev{color:var(--_v-swiss)}
.dv-swiss-grid .status{background:var(--_v-grey);border-radius:0;color:var(--_v-swiss)}
.dv-swiss-grid .msg{border-inline-start:6px solid var(--_v-swiss);border-radius:0}
.dv-swiss-grid .panel{background:var(--_v-grey);border:0;border-inline-start:6px solid var(--_v-swiss);border-radius:0}
.dv-swiss-grid .panel h3,.dv-swiss-grid .panel h3 .ic{color:var(--_v-ink);text-transform:uppercase;letter-spacing:.1em}
.dv-swiss-grid button{border-radius:0;text-transform:uppercase;letter-spacing:.07em}
.dv-swiss-grid .primary{background:var(--_v-swiss);color:var(--_v-cream)}
.dv-swiss-grid .ghost{color:var(--_v-ink);text-decoration:underline}
.dv-swiss-grid .cand{background:var(--_v-paper);border:2px solid var(--_v-ink);color:var(--_v-ink)}
.dv-swiss-grid .cand .kind{color:var(--_v-swiss);text-transform:uppercase;font-weight:700}
.dv-swiss-grid .shell:focus-within,.dv-swiss-grid button:focus-visible,.dv-swiss-grid .panel h3:focus-visible{outline:3px solid var(--_v-swiss);outline-offset:2px}
.dv-night-market{background:linear-gradient(150deg,var(--_v-night),var(--_v-indigo));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 48%,transparent);border-radius:24px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 36%,transparent),0 22px 48px color-mix(in srgb,var(--_v-magenta) 30%,transparent)}
.dv-night-market label.lab{background:linear-gradient(90deg,var(--_v-lilac),var(--_v-magenta));-webkit-background-clip:text;background-clip:text;color:transparent}
.dv-night-market .req{color:var(--_v-magenta)}
.dv-night-market .hint,.dv-night-market .bn,.dv-night-market .opt{color:color-mix(in srgb,var(--_v-cream) 70%,var(--_v-violet))}
.dv-night-market .shell{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_v-cream) 18%,transparent);border-radius:14px}
.dv-night-market .prefix{background:color-mix(in srgb,var(--_v-violet) 26%,transparent);color:var(--_v-lilac)}
.dv-night-market .divider{background:color-mix(in srgb,var(--_v-cream) 18%,transparent)}
.dv-night-market input.val,.dv-night-market .selwrap select{color:var(--_v-cream)}
.dv-night-market input.val::placeholder{color:color-mix(in srgb,var(--_v-cream) 55%,var(--_v-violet))}
.dv-night-market input.val:disabled{color:color-mix(in srgb,var(--_v-cream) 52%,var(--_v-violet))}
.dv-night-market .chev{color:var(--_v-lilac)}
.dv-night-market .status{background:color-mix(in srgb,var(--_v-cream) 9%,transparent);color:var(--_v-lilac)}
.dv-night-market .status.spin{color:var(--_v-lilac)}
.dv-night-market .msg,.dv-night-market .msg.err,.dv-night-market .msg.warn,.dv-night-market .msg.ok,.dv-night-market .msg.info{background:color-mix(in srgb,var(--_v-cream) 7%,transparent);color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 42%,transparent)}
.dv-night-market .msg.ok{color:var(--_v-green-soft)}
.dv-night-market .msg.err{color:var(--_v-pink-soft)}
.dv-night-market .msg.warn{color:var(--_v-gold2)}
.dv-night-market .panel{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_v-violet) 42%,transparent);border-radius:16px}
.dv-night-market .panel h3,.dv-night-market .panel h3 .ic{color:var(--_v-lilac)}
.dv-night-market .panel p{color:var(--_v-cream)}
.dv-night-market .primary{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream);border-radius:15px;box-shadow:0 14px 28px color-mix(in srgb,var(--_v-magenta) 38%,transparent)}
.dv-night-market .ghost{color:var(--_v-lilac)}
.dv-night-market .cand{background:color-mix(in srgb,var(--_v-violet) 18%,var(--_v-night));border:1px solid color-mix(in srgb,var(--_v-violet) 48%,transparent);color:var(--_v-cream);border-radius:14px}
.dv-night-market .cand .kind{color:var(--_v-lilac)}
.dv-night-market .shell:focus-within,.dv-night-market button:focus-visible,.dv-night-market .panel h3:focus-visible{outline:3px solid var(--_v-lilac);outline-offset:2px}
.dv-deal-machine{background:var(--_v-cream2);color:var(--_v-ink);border:1px solid var(--_v-sand);border-radius:12px;padding:var(--_sp-5)}
.dv-deal-machine label.lab{color:var(--_v-orange);text-transform:uppercase;font-style:italic;font-weight:900}
.dv-deal-machine .req{color:var(--_v-red)}
.dv-deal-machine .hint,.dv-deal-machine .bn,.dv-deal-machine .opt{color:color-mix(in srgb,var(--_v-ink) 74%,var(--_v-orange))}
.dv-deal-machine .shell{min-block-size:52px;background:var(--_v-paper);border:2px solid var(--_v-orange);border-radius:9px;box-shadow:0 8px 18px color-mix(in srgb,var(--_v-orange) 22%,transparent)}
.dv-deal-machine .prefix{background:var(--_v-yellow);border-radius:6px;color:var(--_v-ink);font-weight:900}
.dv-deal-machine .divider{background:var(--_v-sand)}
.dv-deal-machine input.val,.dv-deal-machine .selwrap select{color:var(--_v-ink)}
.dv-deal-machine .chev{color:var(--_v-orange)}
.dv-deal-machine .status{background:var(--_v-sand2);color:var(--_v-orange)}
.dv-deal-machine .msg{border:1px solid var(--_v-sand);border-radius:9px}
.dv-deal-machine .msg.err{color:var(--_v-red)}
.dv-deal-machine .msg.ok{color:var(--_v-green-dark)}
.dv-deal-machine .panel{background:linear-gradient(160deg,var(--_v-cream2),var(--_v-sand2));border:1px solid var(--_v-sand);border-radius:14px}
.dv-deal-machine .panel h3,.dv-deal-machine .panel h3 .ic{color:var(--_v-orange);text-transform:uppercase;font-style:italic}
.dv-deal-machine button{border-radius:9px;text-transform:uppercase;letter-spacing:.04em}
.dv-deal-machine .primary{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));color:var(--_v-cream);box-shadow:0 10px 20px color-mix(in srgb,var(--_v-orange) 34%,transparent)}
.dv-deal-machine .ghost{color:var(--_v-orange)}
.dv-deal-machine .cand{background:var(--_v-paper);border:2px solid var(--_v-orange);color:var(--_v-ink)}
.dv-deal-machine .cand .kind{color:var(--_v-orange);font-weight:700}
.dv-deal-machine .shell:focus-within,.dv-deal-machine button:focus-visible,.dv-deal-machine .panel h3:focus-visible{outline:3px solid var(--_v-orange);outline-offset:2px}
.dv-soft-clay{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border:1px solid var(--_v-clay-pale);border-radius:32px;box-shadow:0 20px 40px color-mix(in srgb,var(--_v-clay) 22%,transparent)}
.dv-soft-clay label.lab{color:var(--_v-clay-ink)}
.dv-soft-clay .req{color:var(--_v-clay)}
.dv-soft-clay .hint,.dv-soft-clay .bn,.dv-soft-clay .opt{color:color-mix(in srgb,var(--_v-clay-ink) 72%,var(--_v-clay-bg))}
.dv-soft-clay .shell{background:var(--_v-paper);border:1px solid var(--_v-clay-pale);border-radius:999px;box-shadow:inset 0 6px 14px color-mix(in srgb,var(--_v-clay) 14%,transparent)}
.dv-soft-clay .prefix{background:var(--_v-clay-pale);color:var(--_v-clay)}
.dv-soft-clay .divider{background:var(--_v-clay-soft)}
.dv-soft-clay input.val,.dv-soft-clay .selwrap select{color:var(--_v-clay-ink)}
.dv-soft-clay .chev{color:var(--_v-clay)}
.dv-soft-clay .status{background:var(--_v-clay-pale);color:var(--_v-clay)}
.dv-soft-clay .msg{border-radius:18px}
.dv-soft-clay .msg.err{color:var(--_v-red)}
.dv-soft-clay .msg.ok{color:var(--_v-green-dark)}
.dv-soft-clay .panel{background:linear-gradient(150deg,var(--_v-peach2),var(--_v-clay-pale));border:0;border-radius:24px;box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-cream) 62%,transparent)}
.dv-soft-clay .panel h3,.dv-soft-clay .panel h3 .ic{color:var(--_v-clay)}
.dv-soft-clay .panel p{color:var(--_v-clay-ink)}
.dv-soft-clay .primary{background:var(--_v-clay-ink);color:var(--_v-clay-bg);box-shadow:0 14px 26px color-mix(in srgb,var(--_v-clay-ink) 34%,transparent)}
.dv-soft-clay .ghost{color:var(--_v-clay)}
.dv-soft-clay .cand{background:var(--_v-paper);border:1px solid var(--_v-clay-pale);color:var(--_v-clay-ink)}
.dv-soft-clay .cand .kind{color:var(--_v-clay)}
.dv-soft-clay .shell:focus-within,.dv-soft-clay button:focus-visible,.dv-soft-clay .panel h3:focus-visible{outline:3px solid var(--_v-clay);outline-offset:2px}
@media(prefers-reduced-motion:reduce){.dv button{transition:none}.dv button:active{transform:none}.dv .spin .ic{animation:none}}
:host([motion="reduce"]) .dv button{transition:none}
:host([motion="reduce"]) .dv button:active{transform:none}
:host([motion="reduce"]) .dv .spin .ic{animation:none}
@media(forced-colors:active){.dv,.dv .shell,.dv .panel,.dv .msg,.dv .msg.err,.dv .msg.warn,.dv .msg.ok,.dv .msg.info,.dv .cand{background:Canvas;color:CanvasText;border-color:CanvasText;box-shadow:none}.dv label.lab,.dv .hint,.dv .bn,.dv .opt,.dv .req,.dv .panel h3,.dv .panel p{background:none;color:CanvasText}.dv .prefix,.dv .status{background:Canvas;color:CanvasText;border:1px solid CanvasText}.dv .divider{background:CanvasText}.dv input.val,.dv .selwrap select{color:FieldText}.dv .primary,.dv .ghost{background:ButtonFace;color:ButtonText;border:1px solid ButtonText;box-shadow:none}.dv-rickshaw-art::before{display:none}.dv .shell:focus-within,.dv button:focus-visible,.dv .panel h3:focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
`;

const ATTRS = ["purpose", "variant", "name", "required", "disabled", "readonly",
  "masked", "international", "country", "size", "label", "hint",
  "autocomplete", "check-state", "check-label",
  "external-error-code", "external-warning-code", "confirming",
  "confirm-label", "loading", "entity-id", "enterkeyhint",
  "locale", "numerals", "theme", "motion", ...STRING_KEYS];
const BOOLS = new Set(["required", "disabled", "readonly", "masked",
  "international", "confirming", "loading"]);
const camel = (a) => a.replace(/-([a-z])/g, (_, c) => c.toUpperCase());

class BzPhoneField extends HTMLElement {
  static formAssociated = true;
  static get observedAttributes() { return [...new Set(ATTRS), "lang"]; }
  constructor() {
    super();
    this.attachShadow({ mode: "open", delegatesFocus: true });
    try { this._internals = this.attachInternals(); }
    catch { this._internals = null; }
    this._built = false;
    this._strings = null;
    this._countries = null;
    this._buffer = "";
    this._initial = "";
    this._committed = undefined;
    this._lastCommitKey = undefined;
    this._dirty = false;
    this._touched = false;
    this._submitAttempted = false;
    this._errorShown = false;
    this._paste = null;
    this._pasteNotice = false;
    this._checkSuppressed = false;
    this._queuedValue = undefined;
    this._focusBuffer = null;
    this._formDisabled = false;
    this._confirmWasShown = false;
    this._form = null;
    this._onSubmit = (e) => {
      if (this._unavailable() || this._isDisabled()) return;
      this._submitAttempted = true;
      const r = this._classify();
      this._errorShown = !r.valid;
      this._absorb(r);
      this._commit(r);
      this._render();
      if (!r.valid) { e.preventDefault(); this.focus(); }
    };
    for (const p of [...ATTRS.map(camel), "value", "countries", "strings"])
      if (Object.hasOwn(this, p)) {
        const v = this[p]; delete this[p]; this[p] = v;
      }
  }
  connectedCallback() {
    this._watchOffscreen();
    if (!this._built) this._build();
    if (this._committed === undefined) {
      const r = this._classify();
      this._committed = r.valid ? r.canonical : null;
    }
    const form = this._internals?.form || this.closest("form");
    if (form && form !== this._form) {
      this._form?.removeEventListener("submit", this._onSubmit);
      this._form = form;
      form.addEventListener("submit", this._onSubmit);
    }
    this._render();
  }
  disconnectedCallback() {
    this._io?.disconnect(); this._io = null;
    this._form?.removeEventListener("submit", this._onSubmit);
    this._form = null;
    this._paste = null;
  }
  _watchOffscreen() {
    if (this._io || typeof IntersectionObserver === "undefined") return;
    this._io = new IntersectionObserver(([e]) =>
      this.toggleAttribute("data-bz-offscreen", !e.isIntersecting));
    this._io.observe(this);
  }
  attributeChangedCallback(name) {
    if (name === "check-state") this._checkSuppressed = false;
    if (name === "external-error-code" || name === "external-warning-code")
      this._pasteNotice = false;
    if (this._built && this.isConnected) this._render();
  }
  formResetCallback() { this.reset(); }
  formDisabledCallback(d) {
    this._formDisabled = !!d;
    if (this._built) this._render();
  }
  formStateRestoreCallback(state) {
    if (typeof state === "string" && state) this._applyHostValue(state, true);
  }
  /* Class D value: write-only property, never an attribute. */
  get value() { return ""; }
  set value(v) { this._applyHostValue(v == null ? "" : String(v), false); }
  get canonicalValue() {
    const r = this._classify();
    return r.valid ? r.canonical : null;
  }
  get validity() {
    if (this._unavailable()) return { valid: true, code: null, kind: null };
    const r = this._classify();
    const ext = this._externalError();
    return { valid: r.valid && !ext, code: ext || r.code, kind: r.kind };
  }
  get countries() { return this._countries; }
  set countries(v) {
    this._countries = Array.isArray(v) ? v.filter((c) => c
      && typeof c.code === "string" && /^[A-Za-z]{2}$/.test(c.code)
      && typeof c.name === "string" && c.name.trim()
      && /^\+?\d{1,4}$/.test(String(c.dialCode ?? ""))).map((c) => ({
        code: c.code.toUpperCase(), name: c.name,
        dialCode: "+" + String(c.dialCode).replace(/\D/g, ""),
        dialDigits: String(c.dialCode).replace(/\D/g, ""),
        minLength: Number.isInteger(c.minLength) ? c.minLength : null,
        maxLength: Number.isInteger(c.maxLength) ? c.maxLength : null,
      })) : null;
    if (this._built) this._render();
  }
  get strings() { return this._strings; }
  set strings(v) {
    this._strings = v && typeof v === "object" ? { ...v } : null;
    if (this._built) this._render();
  }
  focus() {
    if (!this._built) return;
    if (this._classify().code === "phone_country_required"
        && this._intlMode() && !this.$.sel.hidden) this.$.sel.focus();
    else this.$.input.focus();
  }
  select() { this.$?.input.select(); }
  validate() {
    this._submitAttempted = true;
    const r = this._classify();
    this._errorShown = !r.valid;
    this._absorb(r);
    this._commit(r);
    this._render();
    const ext = this._externalError();
    return { valid: r.valid && !ext, code: ext || r.code, kind: r.kind };
  }
  reset() {
    this._forceValue = true;
    this._buffer = this._initial;
    this._dirty = false; this._touched = false;
    this._submitAttempted = false; this._errorShown = false;
    this._paste = null; this._pasteNotice = false;
    this._checkSuppressed = false; this._queuedValue = undefined;
    const r = this._classify();
    this._committed = r.valid ? r.canonical : null;
    this._lastCommitKey = undefined;
    if (this._built) this._render();
  }
  g(a) { return this.getAttribute(a); }
  has(a) { return this.hasAttribute(a); }
  _purpose() {
    const v = this.g("purpose");
    return PURPOSES.includes(v) ? v : null;
  }
  _unavailable() { return !this._purpose(); }
  _isDisabled() {
    return this.has("disabled") || this._formDisabled || this.has("loading")
      || this._unavailable();
  }
  _isReadonly() { return this.has("readonly") || this._confirmShown(); }
  _intlAllowed() {
    return this.has("international") && INTL_PURPOSES.includes(this._purpose());
  }
  _intlMode() {
    return this._intlAllowed() && !!(this._countries && this._countries.length);
  }
  _country() {
    if (!this._intlMode()) return null;
    const code = (this.g("country") || "").toUpperCase();
    return this._countries.find((c) => c.code === code) || null;
  }
  _ctx() {
    return { purpose: this._purpose(), required: this.has("required"),
      intlAllowed: this._intlAllowed(), intlMode: this._intlMode(),
      country: this._country() };
  }
  _classify() { return classify(this._buffer, this._ctx()); }
  _externalError() {
    const v = this.g("external-error-code");
    return EXT_ERRORS.includes(v) ? v : null;
  }
  _externalWarning() {
    const v = this.g("external-warning-code");
    return EXT_WARNINGS.includes(v) ? v : null;
  }
  _checkState() {
    if (this._checkSuppressed) return "unchecked";
    const v = this.g("check-state");
    return CHECK_STATES.includes(v) ? v : "unchecked";
  }
  _t(key, vars = {}) {
    const base = STRINGS.en[key] || key;
    const ph = (x) => [...String(x).matchAll(/\{(\w+)\}/g)]
      .map((m) => m[1]).sort().join(",");
    let tpl = null;
    const attr = this.getAttribute(key);
    if (typeof attr === "string" && attr && ph(attr) === ph(base)) tpl = attr;
    if (!tpl) {
      const o = this._strings?.[key];
      if (typeof o === "string" && o && ph(o) === ph(base)) tpl = o;
    }
    if (!tpl) tpl = base;
    return tpl.replace(/\{(\w+)\}/g, (_, x) => vars[x] ?? "");
  }
  _label() {
    const host = this.g("label");
    if (host && host.trim()) return host;
    const p = this._purpose();
    return this._t(p ? "label-" + p : "label-generic");
  }
  _hint() {
    const host = this.g("hint");
    if (host !== null) return host;
    if (this._intlMode()) return this._t("hint-international");
    const p = this._purpose();
    return p ? this._t("hint-" + p) : "";
  }
  _autocomplete() {
    const p = this._purpose();
    if (p === "account") {
      const v = this.g("autocomplete");
      return ["username", "tel-national", "off"].includes(v) ? v : "tel-national";
    }
    if (p === "payout" || p === "alternate") return "off";
    return "tel-national";
  }
  _errorText(code, r) {
    const label = this._label(), p = this._purpose();
    const vars = { label, count: r?.params?.count ?? r?.digitCount ?? 0,
      min: r?.params?.min ?? "", max: r?.params?.max ?? "" };
    switch (code) {
      case "required": return this._t("error-required", vars);
      case "phone_invalid_characters":
        return this._t("error-invalid-characters", vars);
      case "phone_country_required": return this._t("error-country-required");
      case "phone_trunk_after_country":
        return this._t("error-trunk-after-country", vars);
      case "phone_landline_not_allowed":
        return this._t(p === "delivery" ? "error-landline-delivery"
          : p === "payout" ? "error-landline-payout" : "error-landline");
      case "phone_ip_not_allowed":
        return this._t("error-ip-not-allowed", { smsOrCalls: this._t(
          p === "payout" ? "ip-reason-payout"
          : p === "delivery" || p === "alternate" ? "ip-reason-calls"
          : "ip-reason-sms") });
      case "phone_short_code": return this._t("error-short-code");
      case "phone_international_not_allowed":
        return this._t(p === "delivery" ? "error-international-delivery"
          : "error-international-not-allowed", vars);
      case "phone_bad_third_digit":
        return this._t("error-bad-third-digit", vars);
      case "phone_wrong_length":
        if (r?.params?.min || r?.params?.max)
          return this._t("error-wrong-length-range", vars);
        return this._t(vars.count > 11 ? "error-wrong-length-long"
          : "error-wrong-length-short", vars);
      case "phone_not_registered": return this._t("error-not-registered");
      case "phone_already_registered":
        return this._t("error-already-registered");
      case "phone_rate_limited": return this._t("error-rate-limited");
      case "phone_name_mismatch": return this._t("error-name-mismatch");
      default: return "";
    }
  }
  _warningText(code) {
    return this._t(code === "warn_alternate_same" ? "warn-alternate-same"
      : code === "warn_unverified_number" ? "warn-unverified-number"
      : "warn-landline-contact");
  }
  _say(text) {
    if (!this._built || !text) return;
    const el = this.$.live;
    el.textContent = "";
    requestAnimationFrame(() => { el.textContent = text; });
  }
  _emit(name, detail) {
    this.dispatchEvent(new CustomEvent(name,
      { bubbles: true, composed: true, detail }));
  }
  _identity() {
    return { entityId: this.g("entity-id") || null, purpose: this._purpose() };
  }
  _emitInput(r) {
    this._emit("bz-phone-input", { ...this._identity(),
      digitCount: r.digitCount, complete: r.valid && !!r.canonical });
  }
  _commit(r) {
    if (this._unavailable()) return;
    const value = r.valid ? r.canonical : null;
    const key = String(value) + "|" + String(r.code);
    if (key === this._lastCommitKey) return;
    const first = this._lastCommitKey === undefined;
    this._lastCommitKey = key;
    if (first && value === this._committed && !r.code) return;
    if (!first && value === this._committed && !r.code) return;
    this._committed = value;
    this._emit("bz-phone-change", { ...this._identity(), kind: r.kind,
      valid: r.valid, code: r.code, value });
  }
  _absorb(r) {
    if (r.valid && r.canonical && this._buffer !== r.display) {
      this._buffer = r.display;
      this._forceValue = true;
    }
  }
  _applyHostValue(v, restore) {
    const focused = this._built
      && this.shadowRoot.activeElement === this.$.input;
    if (focused && this._dirty && !restore) {
      this._queuedValue = v;
      return;
    }
    const r = classify(v, this._ctx());
    this._forceValue = true;
    this._buffer = r.valid && r.canonical ? r.display : bzFold(v);
    if (!restore) this._initial = this._buffer;
    this._dirty = false; this._touched = false;
    this._errorShown = false; this._paste = null; this._pasteNotice = false;
    this._committed = r.valid ? r.canonical : null;
    this._lastCommitKey = undefined;
    if (this._built) this._render();
  }
  _confirmShown() {
    if (!this.has("confirming") || this._unavailable()) return false;
    const r = this._classify();
    return r.valid && !!r.canonical;
  }
  _formatLive(raw) {
    const folded = bzFold(raw);
    if (this._intlMode() && this._country()
        && this._country().dialDigits !== "880") return folded;
    const s = folded.replace(/[\s()./-]/g, "");
    if (/^01\d*$/.test(s)) return groupNational(s);
    if (/^1[3-9]\d*$/.test(s) && s.length <= 10)
      return s.length > 4 ? s.slice(0, 4) + " " + s.slice(4) : s;
    return folded;
  }
  _setBufferFromInput() {
    const input = this.$.input;
    const raw = input.value;
    const caretDigits = (raw.slice(0, input.selectionStart ?? raw.length)
      .match(/[\d+]/g) || []).length;
    const formatted = this._formatLive(raw);
    this._buffer = formatted;
    if (formatted !== raw) {
      input.value = formatted;
      let seen = 0, pos = formatted.length;
      for (let i = 0; i < formatted.length; i++) {
        if (/[\d+]/.test(formatted[i])) seen += 1;
        if (seen >= caretDigits) { pos = i + 1; break; }
      }
      if (caretDigits === 0) pos = 0;
      try { input.setSelectionRange(pos, pos); } catch { /* noop */ }
    }
  }
  _onInput() {
    const before = this._buffer;
    this._setBufferFromInput();
    if (this._buffer === before) return;
    this._dirty = true;
    this._pasteNotice = false;
    if (this.g("external-error-code")) this.removeAttribute("external-error-code");
    if (this.g("external-warning-code"))
      this.removeAttribute("external-warning-code");
    const cs = this.g("check-state");
    if (cs === "matched" || cs === "mismatch") this._checkSuppressed = true;
    const r = this._classify();
    if (this._errorShown) {
      this._errorShown = !r.valid;
      if (r.valid && this._submitAttempted)
        this._say(this._t("announce-fixed", { label: this._label() }));
    }
    this._render();
    this._emitInput(r);
  }
  _onBlur() {
    this._touched = true;
    const queued = this._queuedValue;
    this._queuedValue = undefined;
    if (queued !== undefined && this._buffer === this._focusBuffer) {
      this._applyHostValue(queued, false);
      return;
    }
    const r = this._classify();
    if (this._buffer.trim() || this._dirty) this._errorShown = !r.valid;
    this._absorb(r);
    this._commit(r);
    this._render();
  }
  _scanCandidates(text) {
    const folded = bzFold(text);
    const found = [];
    const seen = new Set();
    const push = (raw) => {
      const r = classify(raw, this._ctx());
      const key = r.canonical || raw.replace(/\D/g, "");
      if (seen.has(key)) return;
      seen.add(key);
      found.push({ raw, result: r });
    };
    for (const run of folded.match(/\d{22}/g) || []) {
      const a = run.slice(0, 11), b = run.slice(11);
      if (/^01[3-9]\d{8}$/.test(a) && /^01[3-9]\d{8}$/.test(b)) {
        push(a); push(b);
      }
    }
    const re = /(?:\+880|00880|880)[ -]?1[3-9](?:[ -]?\d){8}|01[3-9](?:[ -]?\d){8}|096(?:[ -]?\d){8}|0[2-9](?:[ -]?\d){7,9}|\+\d[\d -]{6,14}\d/g;
    for (const m of folded.matchAll(re)) {
      const before = folded[m.index - 1] || "";
      const after = folded[m.index + m[0].length] || "";
      if (/\d/.test(before) || /\d/.test(after)) continue;
      push(m[0]);
    }
    return found;
  }
  _insertCandidate(c) {
    const r = c.result;
    this._forceValue = true;
    this._buffer = r.valid && r.canonical ? r.display : bzFold(c.raw);
    this._dirty = true;
    this._paste = null;
    this._errorShown = false;
    this._render();
    this.$.input.focus();
    const end = this.$.input.value.length;
    try { this.$.input.setSelectionRange(end, end); } catch { /* noop */ }
    this._say(this._t("paste-inserted", { number: this._buffer }));
    this._emitInput(this._classify());
    this._emit("bz-phone-confirm", { ...this._identity(),
      source: "paste", outcome: "used" });
  }
  _onPaste(text) {
    if (this._isDisabled() || this.has("readonly")) return;
    const folded = bzFold(text).trim();
    if (!folded) return;
    if (/^\+?[\d\s()./-]+$/.test(folded)) {
      const input = this.$.input;
      const start = input.selectionStart ?? this._buffer.length;
      const end = input.selectionEnd ?? start;
      const merged = this._buffer.slice(0, start) + folded
        + this._buffer.slice(end);
      const r = classify(merged, this._ctx());
      this._forceValue = true;
      this._buffer = r.valid && r.canonical ? r.display : merged;
      this._dirty = true;
      this._pasteNotice = false;
      if (this._errorShown) this._errorShown = !r.valid;
      this._render();
      input.focus();
      const pos = input.value.length;
      try { input.setSelectionRange(pos, pos); } catch { /* noop */ }
      this._emitInput(this._classify());
      return;
    }
    const candidates = this._scanCandidates(folded);
    if (!candidates.length) {
      this._paste = null;
      this._pasteNotice = true;
      this._render();
      this._say(this._t("paste-none"));
      this._emit("bz-phone-confirm", { ...this._identity(),
        source: "paste", outcome: "none-found" });
      return;
    }
    this._paste = candidates;
    this._pasteNotice = false;
    this._render();
    this._say(this._t("paste-available"));
  }
  _build() {
    this._built = true;
    this.shadowRoot.innerHTML = `<style>${CSS}</style>
<div class="wrap" id="wrap">
<div class="labrow"><label class="lab" id="lab" for="val"></label><span class="req" id="req" aria-hidden="true" hidden>*</span><span class="opt" id="opt" hidden></span></div>
<p class="hint" id="hint" hidden></p>
<p class="bn" id="bn" hidden></p>
<div class="shell" id="shell" dir="ltr">
<span class="prefix" id="prefix" aria-hidden="true">+880</span>
<span class="divider" id="divider" aria-hidden="true"></span>
<span class="selwrap" id="selwrap" hidden><select id="sel"></select><span class="chev" aria-hidden="true">${icon("chevron-down", 20)}</span></span>
<span class="inrow"><input class="val" id="val" type="tel" inputmode="tel" spellcheck="false" autocapitalize="off" autocorrect="off"><span class="status" id="status" aria-hidden="true"></span></span>
</div>
<div class="msg" id="msg" hidden></div>
<div id="panel"></div>
<slot name="help"></slot>
<p class="sr" role="status" aria-live="polite" id="live"></p>
</div>`;
    this.$ = {};
    for (const el of this.shadowRoot.querySelectorAll("[id]"))
      this.$[el.id] = el;
    this.$.input = this.$.val;
    const input = this.$.input;
    input.addEventListener("input", () => this._onInput());
    input.addEventListener("focus", () => { this._focusBuffer = this._buffer; });
    input.addEventListener("blur", () => this._onBlur());
    input.addEventListener("beforeinput", (e) => {
      if (e.data && input.value.length + e.data.length > 32
          && e.inputType !== "insertFromPaste"
          && e.inputType !== "insertFromDrop") e.preventDefault();
    });
    input.addEventListener("keydown", (e) => {
      const pos = input.selectionStart;
      if (pos === null || pos !== input.selectionEnd) return;
      if (e.key === "Backspace" && pos > 0 && input.value[pos - 1] === " "
          && /\d/.test(input.value[pos - 2] || "")) {
        e.preventDefault();
        input.value = input.value.slice(0, pos - 2) + input.value.slice(pos);
        try { input.setSelectionRange(pos - 2, pos - 2); } catch { /* noop */ }
        this._onInput();
      } else if (e.key === "Delete" && input.value[pos] === " "
          && /\d/.test(input.value[pos + 1] || "")) {
        e.preventDefault();
        input.value = input.value.slice(0, pos) + input.value.slice(pos + 2);
        try { input.setSelectionRange(pos, pos); } catch { /* noop */ }
        this._onInput();
      }
    });
    input.addEventListener("paste", (e) => {
      const text = e.clipboardData?.getData("text") || "";
      if (!text) return;
      e.preventDefault();
      this._onPaste(text);
    });
    input.addEventListener("drop", (e) => {
      const text = e.dataTransfer?.getData("text") || "";
      if (!text) return;
      e.preventDefault();
      this._onPaste(text);
    });
    this.$.sel.addEventListener("change", () => {
      const code = this.$.sel.value;
      if (code) this.setAttribute("country", code);
      else this.removeAttribute("country");
      const c = this._country();
      if (c) this._say(this._t("announce-country",
        { name: c.name, dialCode: c.dialCode }));
      this._dirty = true;
      this._render();
    });
    this.$.panel.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-act]");
      if (!btn || btn.disabled) return;
      const act = btn.dataset.act;
      if (act === "paste-use") {
        const c = this._paste?.[Number(btn.dataset.i)];
        if (c) this._insertCandidate(c);
      } else if (act === "paste-cancel") {
        this._paste = null;
        this._render();
        this.$.input.focus();
        this._emit("bz-phone-confirm", { ...this._identity(),
          source: "paste", outcome: "cancelled" });
      } else if (act === "confirm-send") {
        this._emit("bz-phone-confirm", { ...this._identity(),
          source: "confirmation", outcome: "used" });
      } else if (act === "confirm-edit") {
        this.removeAttribute("confirming");
        this._render();
        this.$.input.focus();
        this.$.input.select();
        this._emit("bz-phone-edit", { ...this._identity() });
      }
    });
    this.$.panel.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this._paste) {
        this._paste = null;
        this._render();
        this.$.input.focus();
        this._emit("bz-phone-confirm", { ...this._identity(),
          source: "paste", outcome: "cancelled" });
      }
    });
  }
  _syncForm(r, message) {
    if (!this._internals) return;
    try {
      if (this._unavailable() || this.has("disabled") || this._formDisabled) {
        this._internals.setFormValue(null);
        this._internals.setValidity({});
        return;
      }
      this._internals.setFormValue(r.valid && r.canonical ? r.canonical : "");
      const ext = this._externalError();
      const code = ext || r.code;
      if (code && !r.valid || ext) {
        const flags = code === "required" ? { valueMissing: true }
          : { customError: true };
        this._internals.setValidity(flags,
          message || this._errorText(code, r), this.$.input);
      } else this._internals.setValidity({});
    } catch { /* ElementInternals unavailable: render still works. */ }
  }
  _renderPanel(r) {
    const panel = this.$.panel;
    if (this._paste) {
      if (panel._pasteRef === this._paste
          && panel.querySelector('[data-act="paste-cancel"]')) return;
      panel._pasteRef = this._paste;
      const list = this._paste.slice(0, 3);
      const kindKey = { "bd-mobile": "kind-mobile",
        "bd-landline": "kind-landline", "bd-ip-phone": "kind-ip-phone",
        international: "kind-international",
        "bd-short-code": "kind-short-code" };
      const btns = list.map((c, i) => {
        const refusedKind = !c.result.valid;
        const kind = this._t(kindKey[c.result.kind] || "kind-mobile");
        const display = c.result.display || bzFold(c.raw);
        return `<button type="button" class="cand" data-act="paste-use" data-i="${i}"${refusedKind ? " disabled" : ""}><span>${esc(display)}</span><span class="kind">${esc(refusedKind
          ? this._t("paste-refused", { kind }) : kind)}</span></button>`;
      }).join("");
      panel.innerHTML = `<div class="panel" role="group" aria-labelledby="paste-h">
<h3 id="paste-h">${esc(this._t(list.length > 1 || this._paste.length > 1
        ? "paste-heading-many" : "paste-heading-one"))}</h3>
${this._paste.length > 3 ? `<p>${esc(this._t("paste-found-count",
        { count: this._paste.length }))}</p>` : ""}
<div class="cands">${btns}</div>
<div class="acts"><button type="button" class="ghost" data-act="paste-cancel">${esc(this._t("paste-cancel"))}</button></div></div>`;
      this._confirmWasShown = false;
      return;
    }
    if (this._confirmShown()) {
      if (this._confirmWasShown
          && panel.querySelector('[data-act="confirm-send"]')) return;
      const p = this._purpose();
      const body = this._t(p === "otp" ? "confirm-body-otp"
        : p === "account" ? "confirm-body-account" : "confirm-body-generic");
      const send = this.g("confirm-label") || this._t("confirm-send");
      panel.innerHTML = `<div class="panel" role="group" aria-labelledby="confirm-h">
<h3 id="confirm-h" tabindex="-1">${icon("phone", 20)}<span>${esc(this._t("confirm-heading"))}</span></h3>
<p class="big">${esc(r.display)}</p><p>${esc(body)}</p>
<div class="acts"><button type="button" class="primary" data-act="confirm-send">${esc(send)}</button><button type="button" class="ghost" data-act="confirm-edit">${esc(this._t("confirm-edit"))}</button></div></div>`;
      if (!this._confirmWasShown) {
        this._confirmWasShown = true;
        panel.querySelector("#confirm-h")?.focus();
      }
      return;
    }
    this._confirmWasShown = false;
    panel._pasteRef = null;
    panel.innerHTML = "";
  }
  _render() {
    if (!this._built) return;
    const $ = this.$;
    const purpose = this._purpose();
    const unavailable = !purpose;
    const r = unavailable
      ? { kind: null, valid: true, code: null, canonical: null, display: "", digitCount: 0, params: {} }
      : this._classify();
    const locale = bzLocale(this);
    const bnFallback = locale === "bn" && !BN_REVIEWED && !this._strings
      && !STRING_KEYS.some((k) => this.hasAttribute(k));
    $.wrap.lang = bnFallback ? "en" : locale;
    const dv = ["loud-bazaar", "premium-river", "neo-brutal",
      "rickshaw-art", "swiss-grid", "night-market", "deal-machine",
      "soft-clay"].includes(this.g("variant")) ? this.g("variant") : null;
    $.wrap.dataset.variant = dv ?? "default";
    $.wrap.className = "wrap" + (dv ? ` dv dv-${dv}` : "");
    $.lab.textContent = this._label();
    $.req.hidden = !this.has("required");
    $.opt.hidden = this.has("required");
    $.opt.textContent = this._t("optional");
    const hint = unavailable ? "" : this._hint();
    $.hint.hidden = !hint;
    $.hint.textContent = hint;
    $.bn.hidden = !bnFallback;
    $.bn.textContent = this._t("bn-fallback");
    const intlMode = this._intlMode();
    $.shell.classList.toggle("intl", intlMode);
    $.prefix.hidden = intlMode;
    $.divider.hidden = false;
    $.selwrap.hidden = !intlMode;
    if (intlMode) {
      const country = this._country();
      const sig = JSON.stringify(this._countries)
        + "|" + (country?.code || "") + "|" + this._t("select-country");
      if ($.sel.dataset.sig !== sig) {
        $.sel.dataset.sig = sig;
        $.sel.innerHTML = `<option value="">${esc(this._t("select-country"))}</option>`
          + this._countries.map((c) =>
            `<option value="${esc(c.code)}"${country?.code === c.code ? " selected" : ""}>${esc(c.name)} (${esc(c.dialCode)})</option>`).join("");
      }
      $.sel.setAttribute("aria-label", this._t("country-label"));
      $.sel.disabled = this._isDisabled();
    }
    const input = $.input;
    const masked = this.has("masked") && this.has("readonly")
      && r.valid && !!r.canonical;
    const shown = unavailable ? "" : masked ? maskDisplay(r, purpose)
      : this._buffer;
    if (input.value !== shown && (this._forceValue || masked
        || this.shadowRoot.activeElement !== input)) input.value = shown;
    this._forceValue = false;
    input.disabled = this._isDisabled();
    input.readOnly = this._isReadonly();
    input.required = this.has("required") && !unavailable;
    input.setAttribute("autocomplete", this._autocomplete());
    const hostPlaceholder = this.g("placeholder");
    input.placeholder = hostPlaceholder !== null ? hostPlaceholder
      : intlMode ? "" : this._t("placeholder");
    const ekh = this.g("enterkeyhint");
    if (["enter", "done", "go", "next", "previous", "search", "send"]
        .includes(ekh)) input.setAttribute("enterkeyhint", ekh);
    else input.removeAttribute("enterkeyhint");
    if (masked) {
      const ending = (r.canonical || "").slice(purpose === "payout" ? -2 : -3);
      input.setAttribute("aria-label",
        this._t("masked-name", { label: this._label(), ending }));
    } else input.removeAttribute("aria-label");
    const extError = unavailable ? null : this._externalError();
    const showError = !unavailable && (extError
      || (this._errorShown && !r.valid)
      || (this.has("confirming") && !r.valid));
    const errorCode = extError || r.code;
    const checkState = this._checkState();
    const extWarning = unavailable ? null : this._externalWarning();
    const landlineWarn = !unavailable && r.valid
      && r.kind === "bd-landline" && this._touched;
    const warningCode = extWarning
      || (landlineWarn ? "warn_landline_contact" : null);
    let msgKind = null, msgIcon = null, msgText = "";
    if (unavailable) {
      msgKind = "info"; msgIcon = "info-circle";
      msgText = this._t("unavailable");
    } else if (showError && errorCode) {
      msgKind = "err"; msgIcon = "error-cross";
      msgText = this._errorText(errorCode, r);
    } else if (checkState === "mismatch") {
      msgKind = "warn"; msgIcon = "warning-triangle";
      msgText = this.g("check-label") || this._t("check-mismatch");
    } else if (warningCode) {
      msgKind = "warn"; msgIcon = "warning-triangle";
      msgText = this._warningText(warningCode);
    } else if (checkState === "matched") {
      msgKind = "ok"; msgIcon = "check-disc";
      msgText = this.g("check-label") || this._t("check-matched");
    } else if (this._pasteNotice) {
      msgKind = "info"; msgIcon = "info-circle";
      msgText = this._t("paste-none");
    } else if (this._intlAllowed() && !intlMode) {
      msgKind = "info"; msgIcon = "info-circle";
      msgText = this._t("international-unavailable");
    }
    $.msg.hidden = !msgText;
    $.msg.className = "msg" + (msgKind ? " " + msgKind : "");
    $.msg.innerHTML = msgText ? `${icon(msgIcon, 16)}<span>${esc(msgText)}</span>` : "";
    const described = [];
    if (hint) described.push("hint");
    if (msgText) { $.msg.id = "msg"; described.push("msg"); }
    if (described.length)
      input.setAttribute("aria-describedby", described.join(" "));
    else input.removeAttribute("aria-describedby");
    if (showError && errorCode) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
    input.setAttribute("aria-required",
      this.has("required") && !unavailable ? "true" : "false");
    const busy = this.has("loading") || checkState === "checking";
    if (busy) input.setAttribute("aria-busy", "true");
    else input.removeAttribute("aria-busy");
    $.shell.classList.toggle("invalid", !!(showError && errorCode));
    $.shell.classList.toggle("disabled", this._isDisabled());
    $.shell.classList.toggle("readonly", this.has("readonly"));
    let statusHtml = "", statusCls = "status";
    if (!unavailable && busy) {
      statusHtml = icon("spinner-arc", 18); statusCls += " spin";
    } else if (!unavailable && (msgKind === "warn")) {
      statusHtml = icon("warning-triangle", 18); statusCls += " warn";
    } else if (!unavailable && r.valid && r.canonical
        && (this._touched || checkState === "matched")
        && !showError) {
      statusHtml = icon("check-disc", 18);
    }
    $.status.className = statusCls;
    if ($.status.innerHTML !== statusHtml) $.status.innerHTML = statusHtml;
    this._renderPanel(r);
    this._syncForm(r, showError && errorCode ? msgText : "");
  }
}
for (const attr of ATTRS) {
  const prop = camel(attr);
  if (prop in BzPhoneField.prototype) continue;
  Object.defineProperty(BzPhoneField.prototype, prop, {
    get() {
      return BOOLS.has(attr) ? this.hasAttribute(attr)
        : this.getAttribute(attr);
    },
    set(v) {
      if (BOOLS.has(attr)) this.toggleAttribute(attr, !!v);
      else if (v == null) this.removeAttribute(attr);
      else this.setAttribute(attr, String(v));
    },
    enumerable: true, configurable: true,
  });
}
if (!customElements.get("bz-phone-field"))
  customElements.define("bz-phone-field", BzPhoneField);
