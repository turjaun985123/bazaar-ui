/**
 * bz-rating-stars - rating display, compact display, interactive
 * rating input, and (kind="summary") the verified-delivery review
 * summary panel, per component-rating-stars-summary.md. The summary
 * surface is folded into this element as a kind because this seat
 * ships one component file; no bz-review-summary element is defined
 * (scope ratification defers that tag).
 *
 * Honesty is structural. For kind="summary" the five-count
 * verified-delivered distribution is the sole input: total, exact
 * average, histogram shares, negative share and percents are derived
 * in-component; there is no host average/total/percent input, and a
 * distribution supplied to display/compact likewise overrides any
 * value/count attributes. Absent or invalid counts render the
 * unavailable state, an all-zero distribution renders no-ratings-yet,
 * and no average is ever invented, clamped, compacted or defaulted.
 * The displayed average numeral is capped at 4.9 (floor 1.1) unless
 * the counted reviews are unanimous at the extreme; the fractional
 * star clip always uses the exact average. Histogram fills are exact
 * shares of the verified-delivered total, never max-normalised.
 * Marigold (--bz-accent) paints only filled-star interiors and
 * histogram fills; colour is never the only signal (numeral, exact
 * lakh-grouped count, percent and words always accompany it).
 * Interactive input is controlled: a commit emits bz-rating-change
 * and paints only when the host echoes value; preview emits nothing
 * (anti-gating: no pre-commit event, equal targets, no pre-selection).
 * Every user-facing string, including aria-label templates, is
 * overridable by its label-* attribute or the strings property.
 * Bangla draft is gated (BN_REVIEWED=false): bn renders labelled
 * English fallback with lang="en"; no Bangla claim is made.
 * Zero emoji; every glyph is a custom inline SVG icon by key.
 * Single file, no imports, no network, no storage. variant: loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay; absent/unknown=default.
 */
const BN_REVIEWED = false;
const KINDS = ["display", "compact", "input", "summary"];
const SCOPES = ["this-variant", "all-variants", "this-seller",
  "all-sellers", "pooled-listings"];
const STAR_D = "M12 3.4l2.2 6 6.3.2-5 3.8 1.7 6.1L12 16l-5.2 3.5 1.7-6.1-5-3.8 6.3-.2Z";
/* bz-strings:begin */
const STRINGS = { en: {
bnFallback:"Bangla translation is in review; showing English.",
noRatings:"No ratings yet",
ratedVerified:"Rated {value} out of 5 from {count} verified-delivery ratings",
ratedPlain:"Rated {value} out of 5 from {count} ratings",
ratedUnverified:"Rated {value} out of 5 from {count} ratings without verified delivery",
ratedThisVariant:"Rated {value} out of 5 from {count} verified-delivery ratings for this variant from this seller",
ratedAllVariants:"Rated {value} out of 5 from {count} verified-delivery ratings pooled across all variants of this product from this seller",
ratedThisSeller:"Rated {value} out of 5 from {count} verified-delivery ratings for this product from this seller",
ratedAllSellers:"Rated {value} out of 5 from {count} verified-delivery ratings pooled across all sellers of this product",
ratedPooledListings:"Rated {value} out of 5 from {count} verified-delivery ratings pooled across merged listings for this product",
ratedSingle:"Rated {value} out of 5",
countParen:"({count})",
heading:"Ratings and reviews",
scopeThisVariant:"Based on {count} ratings from verified deliveries, for this variant from this seller. Ratings without verified delivery are not counted.",
scopeAllVariants:"Based on {count} ratings from verified deliveries, pooled across all variants of this product from this seller. Your selected variant may differ. Ratings without verified delivery are not counted.",
scopeThisSeller:"Based on {count} ratings from verified deliveries, for this product from this seller. Ratings without verified delivery are not counted.",
scopeAllSellers:"Based on {count} ratings from verified deliveries, pooled across all sellers of this product. Delivery and service vary by seller. Ratings without verified delivery are not counted.",
scopePooledListings:"Based on {count} ratings from verified deliveries, pooled across merged listings for this product. Ratings without verified delivery are not counted.",
scopeZero:"No verified-delivery ratings yet.",
scopeZeroVerified:"Ratings have been received, but none from verified deliveries yet, so no average is shown.",
scopeLabelThisVariant:"This variant",
scopeLabelAllVariants:"All variants",
scopeLabelThisSeller:"This seller",
scopeLabelAllSellers:"All sellers",
scopeLabelPooledListings:"Merged listings",
scopeSwitchLabel:"Rating scope",
scopeCurrent:"Scope: {scope}",
averageCount:"{count} verified-delivery ratings",
averageCountAllVariants:"{count} verified-delivery ratings, all variants",
averageCountAllSellers:"{count} verified-delivery ratings, all sellers",
averageCountPooledListings:"{count} verified-delivery ratings, merged listings",
cautionSmall:"Based on only {count} verified-delivery ratings. A few more ratings could change this average a lot. Percents are not shown for so few ratings; counts are exact.",
cautionMid:"Based on {count} verified-delivery ratings.",
callout:"{pct}% of verified-delivery ratings are 2 stars or below ({neg} of {total}).",
calloutBimodal:"Ratings are split: many buyers rate this 5 stars and many rate it 2 stars or below. {pct}% of verified-delivery ratings are 2 stars or below ({neg} of {total}).",
calloutAction:"Show 1- and 2-star reviews",
rowShow:"Show {stars}-star reviews in filter, {pct} percent, {count} of {total} verified-delivery ratings",
rowRemove:"Remove {stars}-star reviews from filter, {pct} percent, {count} of {total} verified-delivery ratings",
rowNone:"{stars}-star reviews, {pct} percent, {count} ratings, none to show",
rowShowNoPct:"Show {stars}-star reviews in filter, {count} of {total} verified-delivery ratings",
rowRemoveNoPct:"Remove {stars}-star reviews from filter, {count} of {total} verified-delivery ratings",
rowNoneNoPct:"{stars}-star reviews, {count} ratings, none to show",
vhRow:"{stars} stars: {pct} percent, {count} ratings.",
vhRowNoPct:"{stars} stars: {count} ratings.",
filterStatus:"Showing {shown} of {total} reviews",
clearFilter:"Clear filter",
filterAnnounce:"Filter applied. Showing {shown} of {total} reviews.",
filterCleared:"Filter cleared.",
scopeAnnounce:"Scope changed. {scope}",
aspectHeading:"Aspect ratings",
sellerAspectHeading:"Seller ratings",
aspectName:"{label}: {value} out of 5, {count} ratings",
aspectTooFew:"Too few ratings",
aspectTooFewName:"{label}: too few ratings, {count} ratings",
aspectCount:"{count} ratings",
photoHeadingVerified:"Photos from verified deliveries ({count})",
photoHeadingAll:"Photos from buyers ({count}), including unverified deliveries",
photoNameVerified:"Buyer photo, verified delivery, from a {stars}-star review",
photoNameVerifiedNoStars:"Buyer photo, verified delivery",
photoNameAll:"Buyer photo, from a {stars}-star review",
photoNameAllNoStars:"Buyer photo",
photoNameVerifiedUnavailable:"Buyer photo, verified delivery, from a {stars}-star review, photo unavailable",
photoNameVerifiedNoStarsUnavailable:"Buyer photo, verified delivery, photo unavailable",
photoNameAllUnavailable:"Buyer photo, from a {stars}-star review, photo unavailable",
photoNameAllNoStarsUnavailable:"Buyer photo, photo unavailable",
plusTile:"+{count}",
photosWord:"photos",
plusTileName:"Show all {count} buyer photos",
excludedOrdered:"Not counted: {ordered} ratings without verified delivery.",
excludedIncentivised:"Not counted: {incentivised} incentivised ratings.",
excludedAffiliated:"Not counted: {affiliated} affiliated ratings.",
excludedOrderedIncentivised:"Not counted: {ordered} ratings without verified delivery, {incentivised} incentivised ratings.",
excludedOrderedAffiliated:"Not counted: {ordered} ratings without verified delivery, {affiliated} affiliated ratings.",
excludedIncentivisedAffiliated:"Not counted: {incentivised} incentivised ratings, {affiliated} affiliated ratings.",
excludedAll:"Not counted: {ordered} ratings without verified delivery, {incentivised} incentivised ratings, {affiliated} affiliated ratings.",
completeLine:"Every rating received is counted above.",
summaryErrorTitle:"Ratings unavailable",
summaryErrorBody:"Ratings are unavailable right now. No average is shown rather than a wrong one.",
word1:"Poor",word2:"Fair",word3:"Good",word4:"Very good",word5:"Excellent",
radioName:"{value} stars, {word}",
radioNameOne:"1 star, {word}",
clearRating:"Clear rating",
requiredError:"Choose a rating",
disabledReason:"Rating is not available yet",
inputUnavailable:"Rating input unavailable",
loadingLabel:"Loading ratings" } };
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
const esc = (s) => String(s ?? "").replace(/[&<>\"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ICONS = {
star:'<path d="M12 3.4l2.2 6 6.3.2-5 3.8 1.7 6.1L12 16l-5.2 3.5 1.7-6.1-5-3.8 6.3-.2Z"/>',
"star-fill":'<path fill="currentColor" d="M12 3.4l2.2 6 6.3.2-5 3.8 1.7 6.1L12 16l-5.2 3.5 1.7-6.1-5-3.8 6.3-.2Z"/>',
check:'<path d="M4 12.8l5.2 5.2L20 6.8"/>',
"warning-triangle":'<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
"error-cross":'<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
image:'<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="8" cy="9" r="1.35" fill="currentColor" stroke="none"/><path d="M3 16l5.8-2.8 3.6 2.4 2.8-1.8L21 16"/>',
"chevron-down":'<path d="M6 9.5l6 6 6-6"/>',
close:'<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
"spinner-arc":'<path d="M12 4.4A7.6 7.6 0 1 1 4.4 12"/>'};
const icon = (k, s, cls = "") =>
  `<svg class="${cls}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[k]}</svg>`;
/* Alias block: canonical seat-85 values behind host --bz-* tokens
   (apply-rulings R-02). Hex appears only in these fallbacks. */
const TOK = [["surface","FFFDF7","1E1C1A"],["surface-muted","F0E7D3","272421"],
["surface-inset","EAE0C9","0F0E0C"],["text","1D2A23","F7ECDE"],
["text-muted","4C5A50","CDBFAC"],["border","D9CFB8","4B463F"],
["border-strong","776F5C","958A7A"],["primary","09555B","1DA3C2"],
["on-primary","FFFFFF","04262B"],["primary-soft","DCEEE9","1E3438"],
["primary-text","06444A","41CBEB"],["warning-text","7A4703","FFBD54"],
["warning-tint","F6E7C8","3B2E19"],["danger-text","9C1F18","FF8E80"],
["danger-tint","F9E3DE","4E251E"],["accent","F0A202","FFC31F"],
["star-stroke","8A5A00","BC770F"],["focus-inner","FFFFFF","0D1114"],
["focus-ring","063F4A","A2D8FF"]];
const al = (i, v) => TOK.map((t) =>
  `--_${t[0]}:${v ? `var(--bz-${t[0]},#${t[i]})` : "#" + t[i]};`).join("");
const CSS = `:host{${al(1,1)}--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;--_s1:var(--bz-space-1,0.125rem);--_s2:var(--bz-space-2,0.25rem);--_s3:var(--bz-space-3,0.375rem);--_s4:var(--bz-space-4,0.5rem);--_s5:var(--bz-space-5,0.75rem);--_s6:var(--bz-space-6,1rem);--_s7:var(--bz-space-7,1.25rem);--_s8:var(--bz-space-8,1.5rem);--_s9:var(--bz-space-9,2rem);--_h-min:var(--bz-control-h-min,max(44px,2.75rem));--_r-sm:var(--bz-radius-sm,8px);--_r-md:var(--bz-radius-md,12px);--_r-pill:var(--bz-radius-pill,999px);--_r-xs:var(--bz-radius-xs,4px);--_dur:var(--bz-duration-1,120ms);--_ease:var(--bz-ease-standard,cubic-bezier(0.4, 0, 0.2, 1));--_period-spinner:var(--bz-period-spinner,900ms);--_ease-linear:var(--bz-ease-linear,linear);display:inline-block;color-scheme:light;font-family:var(--_font);color:var(--_text)}
@media(prefers-color-scheme:dark){:host{${al(2,1)}color-scheme:dark}}
:host([theme="dark"]){${al(2,0)}color-scheme:dark}:host([theme="light"]){${al(1,0)}color-scheme:light}
:host([kind="summary"]){display:block}
*{box-sizing:border-box}[hidden]{display:none!important}
button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer}
button:focus-visible{outline:none;box-shadow:0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring)}
.num{font-variant-numeric:tabular-nums lining-nums;unicode-bidi:isolate}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.bn{margin:var(--_s2) 0 0;font-size:0.75rem;line-height:1.45;color:var(--_text-muted)}
.disp{display:inline-flex;align-items:center;gap:var(--_s4);vertical-align:baseline;white-space:nowrap}
.disp .avg{font-size:0.875rem;font-weight:600;line-height:1.4}
.disp.detail .avg{font-size:1rem;font-weight:700}
.disp .cnt{font-size:0.875rem;line-height:1.4;color:var(--_text-muted)}
.strip{display:inline-flex;flex:none;line-height:0}
.strip svg{display:block}
.strip .base path{fill:none;stroke:var(--_border-strong)}
.strip .fillL path{fill:var(--_accent);stroke:var(--_star-stroke)}
.compactStar{color:var(--_accent);line-height:0;display:inline-flex}
.compactStar path{stroke:var(--_star-stroke)}
.norat{font-size:0.875rem;line-height:1.45;color:var(--_text-muted)}
.blank{display:inline-block;min-block-size:20px;min-inline-size:88px}
.skel{display:inline-flex;align-items:center;gap:var(--_s4)}
.skel .sil{color:var(--_surface-inset);line-height:0}
.skel .sil path{fill:var(--_surface-inset);stroke:var(--_surface-inset)}
.skel .blk{width:28px;height:14px;border-radius:var(--_r-xs);background:var(--_surface-inset)}
.inpOuter{container:bz-panel / inline-size}
.inp .lab{display:block;font-size:0.875rem;font-weight:600;line-height:1.45;margin-block-end:var(--_s4)}
.inp .row{display:flex;flex-wrap:wrap;align-items:center;gap:var(--_s4) var(--_s6)}
.inp .targets{display:inline-flex;gap:var(--_s4);border-radius:var(--_r-sm)}
.inp .targets.err{box-shadow:0 0 0 2px var(--_danger-text)}
.starBtn{width:44px;height:44px;min-width:44px;min-height:44px;display:grid;place-items:center;border-radius:var(--_r-sm);line-height:0}
.starBtn path{fill:none;stroke:var(--_border-strong)}
.starBtn.on path{fill:var(--_accent);stroke:var(--_star-stroke)}
.starBtn[aria-disabled="true"]{cursor:not-allowed}
.desc{font-size:0.875rem;line-height:1.6;min-block-size:1.6em;color:var(--_text)}
.clearBtn{display:inline-flex;align-items:center;gap:var(--_s2);min-block-size:var(--_h-min);padding-inline:var(--_s4);color:var(--_primary-text);font-size:0.875rem;font-weight:600;border-radius:var(--_r-sm)}
.hint{margin:var(--_s2) 0 0;font-size:0.875rem;line-height:1.5;color:var(--_text-muted)}
.errLine{display:flex;gap:var(--_s3);align-items:flex-start;margin:var(--_s2) 0 0;font-size:0.875rem;font-weight:500;line-height:1.5;color:var(--_danger-text)}
.errLine svg{flex:none;margin-block-start:var(--_s1)}
.disReason{margin:var(--_s2) 0 0;font-size:0.875rem;line-height:1.5;color:var(--_text-muted)}
@container bz-panel (max-width:479px){.inp .desc{flex-basis:100%}}
.sumOuter{container:bz-panel / inline-size}.sum{background:var(--_surface);border:1px solid var(--_border);border-radius:var(--_r-md);padding:var(--_s6);display:grid;gap:var(--_s7)}
.sum .head{font-size:1.25rem;font-weight:700;line-height:1.35;margin:0}
.sum .scope{margin:0;font-size:0.875rem;line-height:1.55;color:var(--_text)}
.switchWrap{display:flex;flex-wrap:wrap;gap:var(--_s2);align-items:center}
.segBtn{min-block-size:var(--_h-min);padding-inline:var(--_s5);border-radius:var(--_r-pill);background:var(--_surface-muted);color:var(--_text);font-size:0.875rem;line-height:1.4}
.segBtn[aria-pressed="true"]{background:var(--_primary-soft);color:var(--_primary-text);font-weight:600;box-shadow:inset 0 0 0 2px var(--_border-strong)}
.discBtn{display:none;align-items:center;gap:var(--_s2);min-block-size:var(--_h-min);padding-inline:var(--_s5);border-radius:var(--_r-pill);background:var(--_surface-muted);font-size:0.875rem;font-weight:600}
.avgBlock{display:flex;gap:var(--_s6);align-items:flex-start}
.avgBlock .big{font-size:1.75rem;font-weight:700;line-height:1.2}
.avgBlock .col{display:flex;flex-direction:column;gap:var(--_s2)}
.avgBlock .cntLine{font-size:0.875rem;line-height:1.45;color:var(--_text)}
.caution{margin:0;font-size:0.875rem;line-height:1.5;color:var(--_text)}
.callout{display:flex;gap:var(--_s4);align-items:flex-start;background:var(--_warning-tint);border:1px solid var(--_warning-text);border-radius:var(--_r-sm);padding:var(--_s5)}
.callout svg{flex:none;color:var(--_warning-text);margin-block-start:var(--_s1)}
.callout p{margin:0;font-size:0.875rem;line-height:1.55;color:var(--_text)}
.callout .act{margin-block-start:var(--_s2);min-block-size:var(--_h-min);color:var(--_primary-text);font-size:0.875rem;font-weight:600;text-align:start;border-radius:var(--_r-sm);padding-inline:var(--_s2)}
.hist{display:flex;flex-direction:column;gap:var(--_s2)}
.hrow{display:grid;grid-template-columns:20px 40px minmax(96px,1fr) 48px 72px;align-items:center;gap:var(--_s4);min-block-size:var(--_h-min);padding-inline:var(--_s4);border:1px solid transparent;border-radius:var(--_r-sm);background:var(--_surface);text-align:start;width:100%}
.hrow:focus-visible{box-shadow:inset 0 0 0 2px var(--_focus-inner),inset 0 0 0 5px var(--_focus-ring)}
.hrow[aria-pressed="true"]{background:var(--_primary-soft);box-shadow:inset 0 0 0 2px var(--_border-strong)}
.hrow[aria-pressed="true"]:focus-visible{box-shadow:inset 0 0 0 2px var(--_focus-inner),inset 0 0 0 5px var(--_focus-ring)}
.hrow .chk{width:20px;height:20px;display:grid;place-items:center}
.hrow .disc{width:20px;height:20px;border-radius:50%;background:var(--_primary);color:var(--_on-primary);display:grid;place-items:center;line-height:0}
.hrow .spin{color:var(--_primary-text);line-height:0}
.hrow .spin svg{animation:bzspin var(--_period-spinner) var(--_ease-linear) infinite}
#root[data-paused="true"] .hrow .spin svg{animation-play-state:paused}
@keyframes bzspin{to{transform:rotate(360deg)}}
.hrow .rlab{display:inline-flex;align-items:center;gap:var(--_s2);font-size:0.875rem}
.hrow[aria-pressed="true"] .rlab,.hrow[aria-pressed="true"] .pct{font-weight:600}
.hrow .rlab .ls{color:var(--_accent);line-height:0;display:inline-flex}
.hrow .rlab .ls path{stroke:var(--_star-stroke)}
.track{height:12px;border-radius:var(--_r-pill);background:var(--_surface-muted);border:1px solid var(--_border);overflow:hidden;display:flex}
.track .bar{height:100%;border-radius:var(--_r-pill);background:var(--_accent);flex:none}
:host(:dir(rtl)) .track{flex-direction:row-reverse}
.hrow .pct,.hrow .rcnt{font-size:0.875rem;text-align:end}
.hrow .rcnt{color:var(--_text)}
.hrow[aria-disabled="true"]{cursor:default}
.status{display:flex;flex-wrap:wrap;gap:var(--_s2) var(--_s4);align-items:center;font-size:0.875rem;line-height:1.5}
.status .clearBtn{min-block-size:var(--_h-min)}
.subHead{font-size:1rem;font-weight:700;line-height:1.4;margin:0 0 var(--_s4)}
.aspRow{display:grid;grid-template-columns:minmax(120px,1fr) minmax(96px,1fr) 40px 72px;align-items:center;gap:var(--_s4);min-block-size:32px;font-size:0.875rem;line-height:1.45}
.aspRow .alab{overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.aspTrack{height:8px;border-radius:var(--_r-pill);background:var(--_surface-muted);overflow:hidden;display:flex}
.aspTrack .bar{height:100%;border-radius:var(--_r-pill);background:var(--_primary);flex:none}
:host(:dir(rtl)) .aspTrack{flex-direction:row-reverse}
.aspRow .aval,.aspRow .acnt{text-align:end}
.aspRow .acnt{color:var(--_text-muted)}
.photoStrip{display:flex;gap:var(--_s4);overflow-x:auto;scroll-snap-type:x mandatory;padding-block-end:var(--_s2)}
.thumb{flex:none;width:64px;height:64px;border-radius:var(--_r-xs);overflow:hidden;scroll-snap-align:start;background:var(--_surface-muted);display:grid;place-items:center;color:var(--_text-muted);padding:0}
.thumb img{width:100%;height:100%;object-fit:cover;display:block}
.plusTile{flex:none;width:64px;height:64px;border-radius:var(--_r-xs);background:var(--_surface-muted);color:var(--_text);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:var(--_s1);scroll-snap-align:start}
.plusTile .pn{font-size:1rem;font-weight:700;line-height:1.2}
.plusTile .pw{font-size:0.75rem;line-height:1.3;color:var(--_text-muted)}
.foot{border-block-start:1px solid var(--_border);padding-block-start:var(--_s5);font-size:0.875rem;line-height:1.55}
.foot p{margin:0}
.foot .method{color:var(--_text-muted)}
.errBlock{display:flex;gap:var(--_s4);align-items:flex-start;background:var(--_danger-tint);border-radius:var(--_r-sm);padding:var(--_s5)}
.errBlock svg{flex:none;color:var(--_danger-text);margin-block-start:var(--_s1)}
.errBlock .et{font-size:1rem;font-weight:700;color:var(--_danger-text);margin:0}
.errBlock .eb{font-size:0.875rem;line-height:1.55;color:var(--_text);margin:var(--_s2) 0 0}
.sumSkel{display:flex;flex-direction:column;gap:var(--_s5)}
.sumSkel .blk{height:16px;border-radius:var(--_r-xs);background:var(--_surface-inset)}
@container bz-panel (max-width:399px){
.hrow{grid-template-columns:20px 40px minmax(96px,1fr) 72px;grid-template-areas:"chk lab track pct" "chk lab track cnt";min-block-size:56px}
.hrow .chk{grid-area:chk}.hrow .rlab{grid-area:lab}.hrow .track{grid-area:track}
.hrow .pct{grid-area:pct}.hrow .rcnt{grid-area:cnt}
.aspRow{grid-template-columns:minmax(96px,1fr) minmax(64px,1fr) 40px 56px}}
@container bz-panel (max-width:359px){
.discBtn{display:inline-flex}
.segs{display:none;flex-wrap:wrap;gap:var(--_s2)}
.segs.open{display:flex}}
@container bz-panel (min-width:560px){
.sum{grid-template-columns:240px minmax(280px,1fr);column-gap:var(--_s9);grid-auto-flow:dense}
.sum .caution{grid-column:1}
.sum .span{grid-column:1/-1}
.sum .avgBlock{grid-column:1;grid-row:span 2}
.sum .callout,.sum .hist{grid-column:2}}
@container bz-panel (min-width:900px){.sum{padding:var(--_s8);grid-template-columns:280px minmax(280px,1fr)}}
.desc{transition:opacity var(--_dur) var(--_ease)}
@media(prefers-reduced-motion:reduce){:host{--_dur:0ms}.hrow .spin svg{animation:none}.desc{transition:none}.photoStrip{scroll-behavior:auto}}
:host([motion="reduce"]){--_dur:0ms}:host([motion="reduce"]) .hrow .spin svg{animation:none}
@media(forced-colors:active){
.strip .base path{fill:none;stroke:CanvasText}
.strip .fillL path{fill:CanvasText;stroke:CanvasText}
.compactStar{color:CanvasText}.compactStar path{stroke:CanvasText}
.starBtn path{fill:none;stroke:CanvasText}
.starBtn.on path{fill:CanvasText;stroke:CanvasText}
.hrow .rlab .ls{color:CanvasText}.hrow .rlab .ls path{stroke:CanvasText}
.track{background:Canvas;border-color:CanvasText}
.track .bar{background:CanvasText}
.aspTrack{background:Canvas;border:1px solid CanvasText}
.aspTrack .bar{background:CanvasText}
.hrow[aria-pressed="true"]{background:Canvas;box-shadow:inset 0 0 0 2px Highlight}
.hrow .disc{background:Highlight;color:HighlightText}
.segBtn[aria-pressed="true"]{background:Canvas;box-shadow:inset 0 0 0 2px Highlight}
.callout,.errBlock{background:Canvas;border:1px solid CanvasText}
.callout svg,.errBlock svg,.errBlock .et{color:CanvasText}
.sum{background:Canvas;border-color:CanvasText}
.thumb,.plusTile{background:Canvas;border:1px solid CanvasText;color:CanvasText}
button:focus-visible{box-shadow:none;outline:3px solid Highlight;outline-offset:2px}
.hrow:focus-visible{outline:3px solid Highlight;outline-offset:-3px}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
/* Design variants: #root[data-variant] marker; default above
   unchanged. Design values layer over every kind presentation. */
#root.dv{--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-sand2:#FFD9B8;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-clay-mist:#FFE3CF;--_v-mint:#E8F7EE;--_v-rose-soft:#FDE8EC;--_v-mint-soft:#BFE0D6;--_v-amber-dark:#E08A00;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;--_v-amber-soft:#FFE3B3;--_v-teal-soft:#C7F0EA;--_v-peach-soft:#FFD9C7;--_v-gold-pale:#FFF3CF;--_v-gold2:#FFE0A1;--_v-gold-mid:#F7C65C;--_v-sand:#FFE7CF;--_accent:var(--bz-accent,#F0A202);--_sp1:var(--_s1);--_sp2:var(--_s2);--_sp3:var(--_s3);--_sp4:var(--_s4);--_sp5:var(--_s5);--_sp6:var(--_s6);--_sp7:var(--_s7);position:relative;padding:var(--_sp4) var(--_sp5);border-radius:20px;box-shadow:0 20px 44px color-mix(in srgb,var(--_v-ink) 28%,transparent)}
:host([kind="summary"]) #root.dv,:host([kind="input"]) #root.dv{padding:var(--_sp6)}
#root.dv .bn,#root.dv .disp .cnt,#root.dv .norat,#root.dv .hint,#root.dv .disReason,#root.dv .scope,#root.dv .cntLine,#root.dv .caution,#root.dv .callout p,#root.dv .rcnt,#root.dv .aspRow .acnt,#root.dv .foot .method,#root.dv .errBlock .eb{color:color-mix(in srgb,currentColor 76%,transparent)}
#root.dv .disp{gap:var(--_sp4)}
#root.dv .disp .avg{font-size:1.0625rem;font-weight:900;letter-spacing:-.02em}
#root.dv .disp.detail .avg{font-size:1.1875rem}
#root.dv .disp .cnt{font-weight:700}
#root.dv .norat{font-weight:700}
#root.dv .skel .sil{color:color-mix(in srgb,currentColor 22%,transparent)}
#root.dv .skel .sil path{fill:color-mix(in srgb,currentColor 22%,transparent);stroke:color-mix(in srgb,currentColor 22%,transparent)}
#root.dv .skel .blk,#root.dv .sumSkel .blk{background:color-mix(in srgb,currentColor 18%,transparent)}
#root.dv .sum{background:transparent;border:0;padding:0}
#root.dv .sum .head{font-size:1.5rem;font-weight:900;letter-spacing:-.03em;line-height:1.2}
#root.dv .avgBlock .big{font-size:2.5rem;font-weight:900;letter-spacing:-.04em;line-height:1}
#root.dv .avgBlock .cntLine{font-weight:700}
#root.dv .subHead{font-size:1.0625rem;font-weight:900;letter-spacing:-.02em}
#root.dv .inp .lab{font-size:1rem;font-weight:900;letter-spacing:-.02em}
#root.dv .desc{font-weight:800}
#root.dv .targets{gap:var(--_sp3);padding:var(--_sp3);background:color-mix(in srgb,currentColor 7%,transparent)}
#root.dv .targets.err{box-shadow:0 0 0 2px var(--_danger-text)}
#root.dv .starBtn{width:48px;height:48px;min-width:48px;min-height:48px;border-radius:14px;background:color-mix(in srgb,currentColor 8%,transparent)}
#root.dv .starBtn[aria-disabled="true"]{opacity:.45}
#root.dv .clearBtn{font-weight:800}
#root.dv .segBtn,#root.dv .discBtn{background:color-mix(in srgb,currentColor 9%,transparent);color:inherit;font-weight:700}
#root.dv .callout,#root.dv .errBlock{border-radius:16px}
#root.dv .hrow{background:transparent;border-radius:14px}
#root.dv .track{height:14px;background:color-mix(in srgb,currentColor 12%,transparent);border-color:color-mix(in srgb,currentColor 18%,transparent)}
#root.dv .aspTrack{height:10px;background:color-mix(in srgb,currentColor 12%,transparent)}
#root.dv .thumb,#root.dv .plusTile{background:color-mix(in srgb,currentColor 9%,transparent);color:inherit;border-radius:14px}
#root.dv .plusTile .pw{color:inherit;opacity:.75}
#root.dv .foot{border-block-start-color:color-mix(in srgb,currentColor 22%,transparent)}
#root.dv .starBtn,#root.dv .segBtn,#root.dv .discBtn,#root.dv .hrow,#root.dv .thumb,#root.dv .plusTile,#root.dv .clearBtn,#root.dv .callout .act{transition:transform var(--_dur) var(--_ease),opacity var(--_dur) var(--_ease)}
#root.dv .starBtn:active,#root.dv .thumb:active,#root.dv .plusTile:active{transform:scale(1.06)}
#root.dv .segBtn:active,#root.dv .discBtn:active,#root.dv .hrow:active,#root.dv .clearBtn:active{transform:scale(.98)}
#root.dv button:focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px}
#root.dv .hrow:focus-visible{outline:3px solid var(--_accent);outline-offset:-3px}
#root.dv-loud-bazaar{background:var(--_v-cream);color:var(--_v-ink);border:2px solid var(--_primary);border-radius:36px 36px 18px 18px;box-shadow:0 18px 36px color-mix(in srgb,var(--_v-marigold) 45%,transparent)}
#root.dv-loud-bazaar::before{content:"";position:absolute;inset-block-start:0;inset-inline:var(--_sp7);block-size:7px;border-radius:0 0 999px 999px;background:linear-gradient(90deg,var(--_v-marigold),var(--_v-red),var(--_primary))}
#root.dv-loud-bazaar .sum .head,#root.dv-loud-bazaar .inp .lab,#root.dv-loud-bazaar .subHead{color:var(--_v-red);text-transform:uppercase}
#root.dv-loud-bazaar .disp .avg,#root.dv-loud-bazaar .avgBlock .big{background:linear-gradient(135deg,var(--_v-gold-mid),var(--_v-marigold));color:var(--_v-ink);border-radius:999px;padding:var(--_sp1) var(--_sp4)}
#root.dv-loud-bazaar .strip .base path{fill:var(--_v-gold-pale);stroke:var(--_primary)}
#root.dv-loud-bazaar .strip .fillL path{fill:var(--_v-marigold);stroke:var(--_v-amber-dark)}
#root.dv-loud-bazaar .compactStar,#root.dv-loud-bazaar .hrow .rlab .ls{color:var(--_v-marigold)}
#root.dv-loud-bazaar .compactStar path,#root.dv-loud-bazaar .hrow .rlab .ls path{stroke:var(--_v-amber-dark)}
#root.dv-loud-bazaar .targets{background:var(--_v-teal-soft);border:2px dashed var(--_primary);border-radius:24px}
#root.dv-loud-bazaar .starBtn{background:var(--_v-gold-soft);border:2px solid var(--_v-marigold);border-radius:50%}
#root.dv-loud-bazaar .starBtn path{fill:var(--_v-paper);stroke:var(--_primary)}
#root.dv-loud-bazaar .starBtn.on{background:var(--_v-marigold);border-color:var(--_v-red);transform:rotate(-4deg)}
#root.dv-loud-bazaar .starBtn.on path{fill:var(--_v-cream);stroke:var(--_v-red)}
#root.dv-loud-bazaar .desc,#root.dv-loud-bazaar .clearBtn{color:var(--_v-red)}
#root.dv-loud-bazaar .segBtn,#root.dv-loud-bazaar .discBtn{background:var(--_v-mint-soft);color:var(--_primary-text)}
#root.dv-loud-bazaar .segBtn[aria-pressed="true"]{background:var(--_primary);color:var(--_v-cream);box-shadow:inset 0 0 0 2px var(--_v-marigold)}
#root.dv-loud-bazaar .hrow[aria-pressed="true"]{background:var(--_v-gold-soft);box-shadow:inset 0 0 0 2px var(--_v-red)}
#root.dv-loud-bazaar .hrow .disc{background:var(--_v-red);color:var(--_v-cream)}
#root.dv-loud-bazaar .track{background:var(--_v-mint);border-color:var(--_v-mint-soft)}
#root.dv-loud-bazaar .track .bar{background:linear-gradient(90deg,var(--_v-gold-mid),var(--_v-amber-dark))}
#root.dv-loud-bazaar .aspTrack .bar{background:var(--_primary)}
#root.dv-loud-bazaar .callout{background:var(--_v-gold-pale);border:2px dashed var(--_v-marigold)}
#root.dv-loud-bazaar .callout svg{color:var(--_v-amber-dark)}
#root.dv-loud-bazaar .callout .act{color:var(--_v-red);font-weight:800}
#root.dv-loud-bazaar .errBlock{background:var(--_v-rose-soft);border:2px solid var(--_v-red)}
#root.dv-loud-bazaar .errBlock svg,#root.dv-loud-bazaar .errBlock .et,#root.dv-loud-bazaar .errLine{color:var(--_v-red)}
#root.dv-loud-bazaar .thumb{border:2px solid var(--_v-marigold);border-radius:16px}
#root.dv-loud-bazaar .plusTile{background:var(--_v-red);color:var(--_v-cream);border-radius:16px}
#root.dv-premium-river{background:linear-gradient(160deg,color-mix(in srgb,var(--_primary) 74%,var(--_v-night)),var(--_v-night));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_accent) 48%,transparent);border-radius:8px;box-shadow:0 24px 48px color-mix(in srgb,var(--_v-night) 55%,transparent)}
#root.dv-premium-river .sum .head,#root.dv-premium-river .avgBlock .big,#root.dv-premium-river .disp .avg,#root.dv-premium-river .inp .lab,#root.dv-premium-river .subHead{font-family:serif;font-weight:400;letter-spacing:0}
#root.dv-premium-river .sum .head{font-size:1.75rem}
#root.dv-premium-river .avgBlock .big{font-size:3rem;color:var(--_accent)}
#root.dv-premium-river .disp .avg{font-size:1.25rem;color:var(--_accent)}
#root.dv-premium-river .inp .lab,#root.dv-premium-river .subHead{color:var(--_accent)}
#root.dv-premium-river .strip .base path{fill:transparent;stroke:color-mix(in srgb,var(--_v-cream) 55%,transparent)}
#root.dv-premium-river .strip .fillL path{fill:var(--_accent);stroke:var(--_v-gold)}
#root.dv-premium-river .compactStar,#root.dv-premium-river .hrow .rlab .ls{color:var(--_accent)}
#root.dv-premium-river .compactStar path,#root.dv-premium-river .hrow .rlab .ls path{stroke:var(--_v-gold)}
#root.dv-premium-river .targets{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 38%,transparent);border-radius:999px}
#root.dv-premium-river .starBtn{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 45%,transparent);border-radius:50%}
#root.dv-premium-river .starBtn path{fill:transparent;stroke:color-mix(in srgb,var(--_v-cream) 65%,transparent)}
#root.dv-premium-river .starBtn.on{background:var(--_accent);border-color:var(--_accent)}
#root.dv-premium-river .starBtn.on path{fill:var(--_v-night);stroke:var(--_v-night)}
#root.dv-premium-river .desc{color:var(--_v-gold2)}
#root.dv-premium-river .clearBtn,#root.dv-premium-river .callout .act{color:var(--_accent);letter-spacing:.12em;text-transform:uppercase;font-size:.8125rem}
#root.dv-premium-river .segBtn,#root.dv-premium-river .discBtn{background:transparent;border:1px solid color-mix(in srgb,var(--_accent) 42%,transparent);color:var(--_v-cream)}
#root.dv-premium-river .segBtn[aria-pressed="true"]{background:var(--_accent);color:var(--_v-night);box-shadow:none}
#root.dv-premium-river .hrow[aria-pressed="true"]{background:color-mix(in srgb,var(--_v-cream) 7%,transparent);box-shadow:inset 0 0 0 1px var(--_accent)}
#root.dv-premium-river .hrow .disc{background:var(--_accent);color:var(--_v-night)}
#root.dv-premium-river .track{background:color-mix(in srgb,var(--_v-cream) 12%,transparent);border-color:color-mix(in srgb,var(--_accent) 30%,transparent)}
#root.dv-premium-river .track .bar{background:linear-gradient(90deg,var(--_v-gold2),var(--_accent))}
#root.dv-premium-river .aspTrack .bar{background:var(--_v-gold2)}
#root.dv-premium-river .callout{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 40%,transparent);border-radius:8px}
#root.dv-premium-river .callout svg{color:var(--_accent)}
#root.dv-premium-river .errBlock{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid var(--_v-pink-soft);border-radius:8px}
#root.dv-premium-river .errBlock svg,#root.dv-premium-river .errBlock .et,#root.dv-premium-river .errLine{color:var(--_v-pink-soft)}
#root.dv-premium-river .thumb{border:1px solid color-mix(in srgb,var(--_accent) 40%,transparent);border-radius:8px}
#root.dv-premium-river .plusTile{background:color-mix(in srgb,var(--_v-cream) 7%,transparent);color:var(--_accent);border-radius:8px}
#root.dv-neo-brutal{background:var(--_v-paper);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:8px 8px 0 var(--_v-ink)}
#root.dv-neo-brutal .sum .head,#root.dv-neo-brutal .inp .lab,#root.dv-neo-brutal .subHead{text-transform:uppercase;font-weight:900}
#root.dv-neo-brutal .disp .avg{background:var(--_v-yellow);border:2px solid var(--_v-ink);box-shadow:3px 3px 0 var(--_v-ink);padding:var(--_sp1) var(--_sp3)}
#root.dv-neo-brutal .avgBlock .big{background:var(--_v-yellow);border:3px solid var(--_v-ink);box-shadow:5px 5px 0 var(--_v-ink);padding:var(--_sp3) var(--_sp5)}
#root.dv-neo-brutal .disp .cnt{background:var(--_v-pink-soft);border:2px solid var(--_v-ink);padding:var(--_sp1) var(--_sp3);color:var(--_v-ink)}
#root.dv-neo-brutal .strip .base path{fill:var(--_v-paper);stroke:var(--_v-ink)}
#root.dv-neo-brutal .strip .fillL path{fill:var(--_v-yellow);stroke:var(--_v-ink)}
#root.dv-neo-brutal .compactStar,#root.dv-neo-brutal .hrow .rlab .ls{color:var(--_v-yellow)}
#root.dv-neo-brutal .compactStar path,#root.dv-neo-brutal .hrow .rlab .ls path{stroke:var(--_v-ink)}
#root.dv-neo-brutal .targets{background:var(--_v-grey);border:3px solid var(--_v-ink);border-radius:0}
#root.dv-neo-brutal .starBtn{background:var(--_v-yellow);border:3px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-ink)}
#root.dv-neo-brutal .starBtn:nth-child(2){background:var(--_v-blue-soft)}
#root.dv-neo-brutal .starBtn:nth-child(3){background:var(--_v-green-soft)}
#root.dv-neo-brutal .starBtn:nth-child(4){background:var(--_v-pink-soft)}
#root.dv-neo-brutal .starBtn:nth-child(5){background:var(--_v-lilac-soft)}
#root.dv-neo-brutal .starBtn path{fill:var(--_v-paper);stroke:var(--_v-ink)}
#root.dv-neo-brutal .starBtn.on{background:var(--_v-pink);transform:rotate(-4deg)}
#root.dv-neo-brutal .starBtn.on path{fill:var(--_v-cream);stroke:var(--_v-ink)}
#root.dv-neo-brutal .desc{text-transform:uppercase}
#root.dv-neo-brutal .clearBtn{background:var(--_v-lilac-soft);border:2px solid var(--_v-ink);box-shadow:3px 3px 0 var(--_v-ink);color:var(--_v-ink);text-transform:uppercase;border-radius:0}
#root.dv-neo-brutal .segBtn,#root.dv-neo-brutal .discBtn{background:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:0;box-shadow:3px 3px 0 var(--_v-ink);text-transform:uppercase}
#root.dv-neo-brutal .segBtn[aria-pressed="true"]{background:var(--_v-yellow)}
#root.dv-neo-brutal .hrow{border-radius:0}
#root.dv-neo-brutal .hrow[aria-pressed="true"]{background:var(--_v-amber-soft);box-shadow:inset 0 0 0 3px var(--_v-ink)}
#root.dv-neo-brutal .hrow .disc{background:var(--_v-pink);color:var(--_v-cream);border-radius:0}
#root.dv-neo-brutal .track{background:var(--_v-grey);border:2px solid var(--_v-ink);border-radius:0}
#root.dv-neo-brutal .track .bar{background:var(--_v-pink);border-radius:0}
#root.dv-neo-brutal .aspTrack{background:var(--_v-grey);border:2px solid var(--_v-ink);border-radius:0}
#root.dv-neo-brutal .aspTrack .bar{background:var(--_v-violet);border-radius:0}
#root.dv-neo-brutal .callout{background:var(--_v-amber-soft);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink)}
#root.dv-neo-brutal .callout svg{color:var(--_v-ink)}
#root.dv-neo-brutal .callout .act{color:var(--_v-pink);text-transform:uppercase;font-weight:900}
#root.dv-neo-brutal .errBlock{background:var(--_v-pink-soft);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink)}
#root.dv-neo-brutal .errBlock svg,#root.dv-neo-brutal .errBlock .et,#root.dv-neo-brutal .errLine{color:var(--_v-red)}
#root.dv-neo-brutal .thumb{border:3px solid var(--_v-ink);border-radius:0}
#root.dv-neo-brutal .plusTile{background:var(--_v-peach-soft);border:3px solid var(--_v-ink);border-radius:0;color:var(--_v-ink)}
#root.dv-rickshaw-art{background:var(--_v-paper);color:var(--_v-ink);border:2px solid color-mix(in srgb,var(--_v-green) 45%,transparent);border-radius:20px;padding-block-start:calc(var(--_sp6) + var(--_sp5));box-shadow:0 18px 36px color-mix(in srgb,var(--_v-green) 28%,transparent)}
#root.dv-rickshaw-art::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:14px;border-radius:18px 18px 0 0;background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_primary) 78px 104px)}
#root.dv-rickshaw-art .sum .head,#root.dv-rickshaw-art .inp .lab,#root.dv-rickshaw-art .subHead{color:var(--_v-green-dark)}
#root.dv-rickshaw-art .disp .avg,#root.dv-rickshaw-art .avgBlock .big{color:var(--_v-red)}
#root.dv-rickshaw-art .strip .base path{fill:var(--_v-gold-pale);stroke:var(--_v-green);stroke-dasharray:3 3}
#root.dv-rickshaw-art .strip .fillL path{fill:var(--_v-gold);stroke:var(--_v-green-dark)}
#root.dv-rickshaw-art .compactStar,#root.dv-rickshaw-art .hrow .rlab .ls{color:var(--_v-gold)}
#root.dv-rickshaw-art .compactStar path,#root.dv-rickshaw-art .hrow .rlab .ls path{stroke:var(--_v-green-dark)}
#root.dv-rickshaw-art .targets{background:var(--_v-mint);border:3px dashed color-mix(in srgb,var(--_v-green) 50%,transparent);border-radius:24px}
#root.dv-rickshaw-art .starBtn{background:radial-gradient(circle at 50% 38%,var(--_v-gold-pale),var(--_v-gold-soft));border:3px dashed color-mix(in srgb,var(--_v-green) 55%,transparent);border-radius:50%}
#root.dv-rickshaw-art .starBtn path{fill:transparent;stroke:var(--_v-green)}
#root.dv-rickshaw-art .starBtn.on{background:var(--_v-red);border-color:var(--_v-cream);box-shadow:0 10px 20px color-mix(in srgb,var(--_v-red) 35%,transparent)}
#root.dv-rickshaw-art .starBtn.on path{fill:var(--_v-cream);stroke:var(--_v-cream)}
#root.dv-rickshaw-art .desc,#root.dv-rickshaw-art .clearBtn{color:var(--_v-red)}
#root.dv-rickshaw-art .segBtn,#root.dv-rickshaw-art .discBtn{background:var(--_v-mint);color:var(--_v-green-dark)}
#root.dv-rickshaw-art .segBtn[aria-pressed="true"]{background:var(--_v-green);color:var(--_v-cream);box-shadow:inset 0 0 0 2px var(--_v-gold)}
#root.dv-rickshaw-art .hrow[aria-pressed="true"]{background:var(--_v-mint);box-shadow:inset 0 0 0 2px var(--_v-green)}
#root.dv-rickshaw-art .hrow .disc{background:var(--_v-green);color:var(--_v-cream)}
#root.dv-rickshaw-art .track{background:var(--_v-gold-pale);border:2px dashed color-mix(in srgb,var(--_v-green) 45%,transparent)}
#root.dv-rickshaw-art .track .bar{background:linear-gradient(90deg,var(--_v-green),var(--_v-green-dark))}
#root.dv-rickshaw-art .aspTrack .bar{background:var(--_v-red)}
#root.dv-rickshaw-art .callout{background:var(--_v-gold-pale);border:3px dashed var(--_v-marigold)}
#root.dv-rickshaw-art .callout svg{color:var(--_v-amber-dark)}
#root.dv-rickshaw-art .callout .act{color:var(--_v-red);font-weight:800}
#root.dv-rickshaw-art .errBlock{background:var(--_v-rose-soft);border:3px dashed var(--_v-red)}
#root.dv-rickshaw-art .errBlock svg,#root.dv-rickshaw-art .errBlock .et,#root.dv-rickshaw-art .errLine{color:var(--_v-red)}
#root.dv-rickshaw-art .thumb{border:3px dashed color-mix(in srgb,var(--_v-green) 50%,transparent);border-radius:16px}
#root.dv-rickshaw-art .plusTile{background:var(--_v-mint);color:var(--_v-red);border-radius:16px}
#root.dv-swiss-grid{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-block-start:8px solid var(--_v-swiss);border-radius:0;box-shadow:none}
#root.dv-swiss-grid .sum .head{font-size:1.375rem}
#root.dv-swiss-grid .scope{border-inline-start:6px solid var(--_v-swiss);padding-inline-start:var(--_sp4)}
#root.dv-swiss-grid .disp .avg,#root.dv-swiss-grid .avgBlock .big{color:var(--_v-swiss)}
#root.dv-swiss-grid .disp .cnt{text-transform:uppercase;letter-spacing:.08em;font-size:.75rem;font-weight:800;color:var(--_v-ink)}
#root.dv-swiss-grid .strip .base path{fill:var(--_v-grey);stroke:var(--_v-ink)}
#root.dv-swiss-grid .strip .fillL path{fill:var(--_v-swiss);stroke:var(--_v-ink)}
#root.dv-swiss-grid .compactStar,#root.dv-swiss-grid .hrow .rlab .ls{color:var(--_v-swiss)}
#root.dv-swiss-grid .compactStar path,#root.dv-swiss-grid .hrow .rlab .ls path{stroke:var(--_v-ink)}
#root.dv-swiss-grid .targets{background:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:0}
#root.dv-swiss-grid .starBtn{background:var(--_v-grey);border:2px solid var(--_v-ink);border-radius:0}
#root.dv-swiss-grid .starBtn path{fill:var(--_v-paper);stroke:var(--_v-ink)}
#root.dv-swiss-grid .starBtn.on{background:var(--_v-swiss)}
#root.dv-swiss-grid .starBtn.on path{fill:var(--_v-paper);stroke:var(--_v-paper)}
#root.dv-swiss-grid .desc{letter-spacing:.06em;text-transform:uppercase}
#root.dv-swiss-grid .clearBtn{color:var(--_v-swiss);text-transform:uppercase;letter-spacing:.08em;text-decoration:underline;border-radius:0}
#root.dv-swiss-grid .segBtn,#root.dv-swiss-grid .discBtn{background:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:0;text-transform:uppercase;letter-spacing:.06em}
#root.dv-swiss-grid .segBtn[aria-pressed="true"]{background:var(--_v-ink);color:var(--_v-paper);box-shadow:none}
#root.dv-swiss-grid .hrow{border-radius:0;border-block-end:1px solid var(--_v-ink)}
#root.dv-swiss-grid .hrow[aria-pressed="true"]{background:var(--_v-grey);box-shadow:inset 0 0 0 2px var(--_v-ink)}
#root.dv-swiss-grid .hrow .disc{background:var(--_v-swiss);color:var(--_v-paper);border-radius:0}
#root.dv-swiss-grid .track{height:10px;background:var(--_v-grey);border:1px solid var(--_v-ink);border-radius:0}
#root.dv-swiss-grid .track .bar{background:var(--_v-swiss);border-radius:0}
#root.dv-swiss-grid .aspTrack{height:8px;background:var(--_v-grey);border-radius:0}
#root.dv-swiss-grid .aspTrack .bar{background:var(--_v-ink);border-radius:0}
#root.dv-swiss-grid .callout{background:var(--_v-grey);border:0;border-inline-start:6px solid var(--_v-swiss);border-radius:0}
#root.dv-swiss-grid .callout svg{color:var(--_v-swiss)}
#root.dv-swiss-grid .callout .act{color:var(--_v-swiss);text-transform:uppercase;letter-spacing:.06em;font-weight:800}
#root.dv-swiss-grid .errBlock{background:var(--_v-grey);border-inline-start:6px solid var(--_v-swiss);border-radius:0}
#root.dv-swiss-grid .errBlock svg,#root.dv-swiss-grid .errBlock .et,#root.dv-swiss-grid .errLine{color:var(--_v-swiss)}
#root.dv-swiss-grid .thumb{border:2px solid var(--_v-ink);border-radius:0}
#root.dv-swiss-grid .plusTile{background:var(--_v-swiss);color:var(--_v-paper);border-radius:0}
#root.dv-night-market{background:linear-gradient(150deg,var(--_v-night),var(--_v-indigo));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 52%,transparent);border-radius:24px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 36%,transparent),0 22px 48px color-mix(in srgb,var(--_v-magenta) 30%,transparent)}
#root.dv-night-market .sum .head,#root.dv-night-market .avgBlock .big,#root.dv-night-market .disp .avg{background:linear-gradient(90deg,var(--_v-lilac),var(--_v-magenta));-webkit-background-clip:text;background-clip:text;color:transparent}
#root.dv-night-market .inp .lab,#root.dv-night-market .subHead{color:var(--_v-lilac);letter-spacing:.04em}
#root.dv-night-market .strip,#root.dv-night-market .compactStar{filter:drop-shadow(0 0 6px color-mix(in srgb,var(--_v-magenta) 55%,transparent))}
#root.dv-night-market .strip .base path{fill:var(--_v-indigo);stroke:color-mix(in srgb,var(--_v-lilac) 70%,transparent)}
#root.dv-night-market .strip .fillL path{fill:var(--_v-yellow);stroke:var(--_v-magenta)}
#root.dv-night-market .compactStar,#root.dv-night-market .hrow .rlab .ls{color:var(--_v-yellow)}
#root.dv-night-market .compactStar path,#root.dv-night-market .hrow .rlab .ls path{stroke:var(--_v-magenta)}
#root.dv-night-market .targets{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_v-violet) 45%,transparent);border-radius:20px}
#root.dv-night-market .starBtn{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_v-cream) 18%,transparent);border-radius:16px;color:var(--_v-lilac)}
#root.dv-night-market .starBtn path{fill:transparent;stroke:color-mix(in srgb,var(--_v-lilac) 75%,transparent)}
#root.dv-night-market .starBtn.on{background:linear-gradient(145deg,var(--_v-violet),var(--_v-magenta));border-color:transparent;box-shadow:0 14px 28px color-mix(in srgb,var(--_v-magenta) 42%,transparent)}
#root.dv-night-market .starBtn.on path{fill:var(--_v-cream);stroke:var(--_v-cream)}
#root.dv-night-market .desc,#root.dv-night-market .clearBtn{color:var(--_v-lilac)}
#root.dv-night-market .segBtn,#root.dv-night-market .discBtn{background:color-mix(in srgb,var(--_v-cream) 7%,transparent);border:1px solid color-mix(in srgb,var(--_v-cream) 16%,transparent);color:var(--_v-cream)}
#root.dv-night-market .segBtn[aria-pressed="true"]{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream);box-shadow:none}
#root.dv-night-market .hrow[aria-pressed="true"]{background:color-mix(in srgb,var(--_v-violet) 24%,transparent);box-shadow:inset 0 0 0 1px var(--_v-lilac)}
#root.dv-night-market .hrow .disc{background:linear-gradient(145deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream)}
#root.dv-night-market .track{background:color-mix(in srgb,var(--_v-cream) 10%,transparent);border-color:color-mix(in srgb,var(--_v-violet) 40%,transparent)}
#root.dv-night-market .track .bar{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta))}
#root.dv-night-market .aspTrack .bar{background:var(--_v-lilac)}
#root.dv-night-market .callout{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_v-lilac) 48%,transparent)}
#root.dv-night-market .callout svg{color:var(--_v-lilac)}
#root.dv-night-market .callout .act{color:var(--_v-magenta);font-weight:800}
#root.dv-night-market .errBlock{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid var(--_v-magenta)}
#root.dv-night-market .errBlock svg,#root.dv-night-market .errBlock .et,#root.dv-night-market .errLine{color:var(--_v-pink-soft)}
#root.dv-night-market .thumb{border:1px solid color-mix(in srgb,var(--_v-violet) 48%,transparent);border-radius:16px}
#root.dv-night-market .plusTile{background:linear-gradient(145deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream);border-radius:16px}
#root.dv-deal-machine{background:var(--_v-cream2);color:var(--_v-ink);border:1px solid var(--_v-sand2);border-block-start:6px solid var(--_v-orange);border-radius:12px;padding:var(--_sp3) var(--_sp4);box-shadow:0 16px 32px color-mix(in srgb,var(--_v-orange) 26%,transparent)}
:host([kind="summary"]) #root.dv-deal-machine,:host([kind="input"]) #root.dv-deal-machine{padding:var(--_sp5)}
#root.dv-deal-machine .sum .head,#root.dv-deal-machine .inp .lab,#root.dv-deal-machine .subHead{text-transform:uppercase;font-style:italic;font-weight:900}
#root.dv-deal-machine .disp{gap:var(--_sp3)}
#root.dv-deal-machine .disp .avg{background:var(--_v-orange);color:var(--_v-cream);border-radius:999px;padding:var(--_sp1) var(--_sp4);font-style:italic}
#root.dv-deal-machine .avgBlock .big{color:var(--_v-orange);font-style:italic}
#root.dv-deal-machine .disp .cnt{color:var(--_v-orange);font-weight:900}
#root.dv-deal-machine .strip .base path{fill:var(--_v-sand);stroke:var(--_v-sand2)}
#root.dv-deal-machine .strip .fillL path{fill:var(--_v-orange-soft);stroke:var(--_v-orange)}
#root.dv-deal-machine .compactStar,#root.dv-deal-machine .hrow .rlab .ls{color:var(--_v-orange-soft)}
#root.dv-deal-machine .compactStar path,#root.dv-deal-machine .hrow .rlab .ls path{stroke:var(--_v-orange)}
#root.dv-deal-machine .targets{gap:var(--_sp2);padding:var(--_sp2);background:var(--_v-paper);border:1px solid var(--_v-sand2);border-radius:14px}
#root.dv-deal-machine .starBtn{background:linear-gradient(160deg,var(--_v-cream2),var(--_v-sand));border:1px solid var(--_v-sand2);border-radius:12px}
#root.dv-deal-machine .starBtn path{fill:var(--_v-paper);stroke:var(--_v-orange)}
#root.dv-deal-machine .starBtn.on{background:var(--_v-orange);border-color:var(--_v-orange)}
#root.dv-deal-machine .starBtn.on path{fill:var(--_v-cream);stroke:var(--_v-cream)}
#root.dv-deal-machine .desc,#root.dv-deal-machine .clearBtn{color:var(--_v-orange)}
#root.dv-deal-machine .segBtn,#root.dv-deal-machine .discBtn{background:var(--_v-sand);color:var(--_v-ink)}
#root.dv-deal-machine .segBtn[aria-pressed="true"]{background:var(--_v-orange);color:var(--_v-cream);box-shadow:none}
#root.dv-deal-machine .hrow[aria-pressed="true"]{background:var(--_v-sand);box-shadow:inset 0 0 0 2px var(--_v-orange)}
#root.dv-deal-machine .hrow .disc{background:var(--_v-orange);color:var(--_v-cream)}
#root.dv-deal-machine .hrow .pct{color:var(--_v-orange);font-weight:900}
#root.dv-deal-machine .track{background:var(--_v-sand);border-color:transparent}
#root.dv-deal-machine .track .bar{background:linear-gradient(90deg,var(--_v-orange-soft),var(--_v-orange))}
#root.dv-deal-machine .aspTrack .bar{background:var(--_v-orange-soft)}
#root.dv-deal-machine .callout{background:var(--_v-amber-soft);border:1px solid var(--_v-orange)}
#root.dv-deal-machine .callout svg{color:var(--_v-orange)}
#root.dv-deal-machine .callout .act{color:var(--_v-orange);text-transform:uppercase;font-weight:900}
#root.dv-deal-machine .errBlock{background:var(--_v-rose-soft);border:1px solid var(--_v-red)}
#root.dv-deal-machine .errBlock svg,#root.dv-deal-machine .errBlock .et,#root.dv-deal-machine .errLine{color:var(--_v-red)}
#root.dv-deal-machine .thumb{border:1px solid var(--_v-sand2);border-radius:10px}
#root.dv-deal-machine .plusTile{background:var(--_v-yellow);color:var(--_v-ink);border-radius:10px}
#root.dv-soft-clay{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border:1px solid var(--_v-clay-pale);border-radius:32px;box-shadow:0 20px 40px color-mix(in srgb,var(--_v-clay) 22%,transparent)}
#root.dv-soft-clay .sum .head,#root.dv-soft-clay .inp .lab,#root.dv-soft-clay .subHead{font-weight:800}
#root.dv-soft-clay .disp .avg{background:var(--_v-clay-pale);color:var(--_v-clay);border-radius:999px;padding:var(--_sp1) var(--_sp4)}
#root.dv-soft-clay .avgBlock .big{color:var(--_v-clay)}
#root.dv-soft-clay .strip .base path{fill:var(--_v-paper);stroke:var(--_v-clay-soft)}
#root.dv-soft-clay .strip .fillL path{fill:var(--_v-clay-soft);stroke:var(--_v-clay)}
#root.dv-soft-clay .compactStar,#root.dv-soft-clay .hrow .rlab .ls{color:var(--_v-clay-soft)}
#root.dv-soft-clay .compactStar path,#root.dv-soft-clay .hrow .rlab .ls path{stroke:var(--_v-clay)}
#root.dv-soft-clay .targets{background:var(--_v-clay-mist);border:1px solid var(--_v-clay-pale);border-radius:999px}
#root.dv-soft-clay .starBtn{background:linear-gradient(150deg,var(--_v-clay-pale),var(--_v-clay-soft));border-radius:50%;box-shadow:inset 0 6px 12px color-mix(in srgb,var(--_v-cream) 62%,transparent),inset 0 -8px 14px color-mix(in srgb,var(--_v-clay) 16%,transparent)}
#root.dv-soft-clay .starBtn path{fill:var(--_v-paper);stroke:var(--_v-clay)}
#root.dv-soft-clay .starBtn.on{background:linear-gradient(150deg,var(--_v-clay-ink),color-mix(in srgb,var(--_v-clay-ink) 78%,var(--_v-clay)));box-shadow:0 14px 26px color-mix(in srgb,var(--_v-clay-ink) 32%,transparent)}
#root.dv-soft-clay .starBtn.on path{fill:var(--_v-clay-bg);stroke:var(--_v-clay-bg)}
#root.dv-soft-clay .desc,#root.dv-soft-clay .clearBtn{color:var(--_v-clay)}
#root.dv-soft-clay .segBtn,#root.dv-soft-clay .discBtn{background:var(--_v-paper);color:var(--_v-clay-ink)}
#root.dv-soft-clay .segBtn[aria-pressed="true"]{background:var(--_v-clay-ink);color:var(--_v-clay-bg);box-shadow:none}
#root.dv-soft-clay .hrow{border-radius:20px}
#root.dv-soft-clay .hrow[aria-pressed="true"]{background:var(--_v-clay-pale);box-shadow:inset 0 0 0 2px var(--_v-clay-soft)}
#root.dv-soft-clay .hrow .disc{background:var(--_v-clay);color:var(--_v-clay-bg)}
#root.dv-soft-clay .track{background:var(--_v-clay-pale);border-color:transparent}
#root.dv-soft-clay .track .bar{background:linear-gradient(90deg,var(--_v-clay-soft),var(--_v-clay))}
#root.dv-soft-clay .aspTrack .bar{background:var(--_v-clay-soft)}
#root.dv-soft-clay .callout{background:var(--_v-paper);border:1px solid var(--_v-clay-pale);border-radius:24px}
#root.dv-soft-clay .callout svg{color:var(--_v-clay)}
#root.dv-soft-clay .callout .act{color:var(--_v-clay);font-weight:800}
#root.dv-soft-clay .errBlock{background:var(--_v-rose-soft);border:1px solid var(--_v-clay-soft);border-radius:24px}
#root.dv-soft-clay .errBlock svg,#root.dv-soft-clay .errBlock .et,#root.dv-soft-clay .errLine{color:var(--_v-red)}
#root.dv-soft-clay .thumb{border:1px solid var(--_v-clay-pale);border-radius:20px}
#root.dv-soft-clay .plusTile{background:var(--_v-clay-pale);color:var(--_v-clay);border-radius:20px}
@media(prefers-reduced-motion:reduce){#root.dv .starBtn,#root.dv .segBtn,#root.dv .discBtn,#root.dv .hrow,#root.dv .thumb,#root.dv .plusTile,#root.dv .clearBtn,#root.dv .callout .act{transition:none}#root.dv .starBtn:active,#root.dv .segBtn:active,#root.dv .discBtn:active,#root.dv .hrow:active,#root.dv .thumb:active,#root.dv .plusTile:active,#root.dv .clearBtn:active{transform:none}#root.dv .hrow .spin svg{animation:none}}
:host([motion="reduce"]) #root.dv .starBtn,:host([motion="reduce"]) #root.dv .segBtn,:host([motion="reduce"]) #root.dv .discBtn,:host([motion="reduce"]) #root.dv .hrow,:host([motion="reduce"]) #root.dv .thumb,:host([motion="reduce"]) #root.dv .plusTile,:host([motion="reduce"]) #root.dv .clearBtn,:host([motion="reduce"]) #root.dv .callout .act{transition:none}
:host([motion="reduce"]) #root.dv .starBtn:active,:host([motion="reduce"]) #root.dv .segBtn:active,:host([motion="reduce"]) #root.dv .discBtn:active,:host([motion="reduce"]) #root.dv .hrow:active,:host([motion="reduce"]) #root.dv .thumb:active,:host([motion="reduce"]) #root.dv .plusTile:active,:host([motion="reduce"]) #root.dv .clearBtn:active{transform:none}
:host([motion="reduce"]) #root.dv .hrow .spin svg{animation:none}
@media(forced-colors:active){#root.dv{background:Canvas;color:CanvasText;border:1px solid CanvasText;box-shadow:none}#root.dv::before{display:none}#root.dv .sum .head,#root.dv .avgBlock .big,#root.dv .disp .avg,#root.dv .disp .cnt,#root.dv .inp .lab,#root.dv .subHead,#root.dv .desc,#root.dv .clearBtn{background:none;color:CanvasText;box-shadow:none}#root.dv .strip{filter:none}#root.dv .strip .base path{fill:none;stroke:CanvasText}#root.dv .strip .fillL path{fill:CanvasText;stroke:CanvasText}#root.dv .compactStar,#root.dv .hrow .rlab .ls{color:CanvasText;filter:none}#root.dv .compactStar path,#root.dv .hrow .rlab .ls path{stroke:CanvasText}#root.dv .targets,#root.dv .callout,#root.dv .errBlock{background:Canvas;border:1px solid CanvasText;box-shadow:none}#root.dv .starBtn,#root.dv .segBtn,#root.dv .discBtn,#root.dv .thumb,#root.dv .plusTile{background:ButtonFace;color:ButtonText;border:1px solid ButtonText;box-shadow:none}#root.dv .starBtn path{fill:none;stroke:ButtonText}#root.dv .starBtn.on{background:Highlight}#root.dv .starBtn.on path{fill:HighlightText;stroke:HighlightText}#root.dv .segBtn[aria-pressed="true"],#root.dv .hrow[aria-pressed="true"]{background:Canvas;color:CanvasText;box-shadow:inset 0 0 0 2px Highlight}#root.dv .hrow .disc{background:Highlight;color:HighlightText}#root.dv .track,#root.dv .aspTrack{background:Canvas;border:1px solid CanvasText}#root.dv .track .bar,#root.dv .aspTrack .bar{background:CanvasText}#root.dv button:focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}#root.dv .hrow:focus-visible{outline:3px solid var(--_accent);outline-offset:-3px}}
`;
const DESIGN_VARIANTS = ["loud-bazaar","premium-river","neo-brutal",
  "rickshaw-art","swiss-grid","night-market","deal-machine","soft-clay"];
const kebab = (k) => k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
const camel = (a) => a.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const ATTRS = [
"kind","size","value","count","scope","unanimous","variant",
"entity-id","label","name","required","no-clear","disabled",
"disabled-reason","loading","error","hint","heading","heading-level",
"distribution","aspects","photos","filter","showing","complete",
"pending","filter-empty-allowed","labelled-by-host","locale","numerals","theme",
"motion","label-bn-fallback","label-no-ratings","label-rated-verified","label-rated-plain","label-rated-unverified",
"label-rated-this-variant","label-rated-all-variants","label-rated-this-seller","label-rated-all-sellers","label-rated-pooled-listings","label-rated-single",
"label-count-paren","label-heading","label-scope-this-variant","label-scope-all-variants","label-scope-this-seller","label-scope-all-sellers",
"label-scope-pooled-listings","label-scope-zero","label-scope-zero-verified","label-scope-label-this-variant","label-scope-label-all-variants","label-scope-label-this-seller",
"label-scope-label-all-sellers","label-scope-label-pooled-listings","label-scope-switch-label","label-scope-current","label-average-count","label-average-count-all-variants",
"label-average-count-all-sellers","label-average-count-pooled-listings","label-caution-small","label-caution-mid","label-callout","label-callout-bimodal",
"label-callout-action","label-row-show","label-row-remove","label-row-none","label-row-show-no-pct","label-row-remove-no-pct",
"label-row-none-no-pct","label-vh-row","label-vh-row-no-pct","label-filter-status","label-clear-filter","label-filter-announce",
"label-filter-cleared","label-scope-announce","label-aspect-heading","label-seller-aspect-heading","label-aspect-name","label-aspect-too-few",
"label-aspect-too-few-name","label-aspect-count","label-photo-heading-verified","label-photo-heading-all","label-photo-name-verified","label-photo-name-verified-no-stars",
"label-photo-name-all","label-photo-name-all-no-stars","label-photo-name-verified-unavailable","label-photo-name-verified-no-stars-unavailable","label-photo-name-all-unavailable","label-photo-name-all-no-stars-unavailable",
"label-plus-tile","label-photos-word","label-plus-tile-name","label-excluded-ordered","label-excluded-incentivised","label-excluded-affiliated",
"label-excluded-ordered-incentivised","label-excluded-ordered-affiliated","label-excluded-incentivised-affiliated","label-excluded-all","label-complete-line","label-summary-error-title",
"label-summary-error-body","label-word1","label-radio-name","label-radio-name-one","label-clear-rating","label-required-error",
"label-disabled-reason","label-input-unavailable","label-word2","label-word3","label-word4","label-word5",
"label-loading-label"];
const BOOLS = new Set(["unanimous","required","noClear","disabled","loading",
"complete","pending","filterEmptyAllowed","labelledByHost"]);
const isInt = (v) => typeof v === "number" && Number.isSafeInteger(v) && v >= 0;
let clipSeq = 0;

class BzRatingStars extends HTMLElement {
  static formAssociated = true;
  static get observedAttributes() { return ATTRS; }
  constructor() {
    super();
    this.attachShadow({ mode: "open", delegatesFocus: true });
    try { this._internals = this.attachInternals(); } catch { this._internals = null; }
    this._built = false; this._strings = null; this._preview = null;
    this._touched = false; this._submitErr = false; this._drag = null;
    this._suppressClick = 0; this._clipId = "bzclip" + (++clipSeq);
    this._obj = {}; this._broken = new Set(); this._prevFilter = null;
    this._prevScope = null; this._announcedErr = null; this._initial = undefined;
    this._formDisabled = false;
    this._off = false; this._hiddenDoc = false;
    this._onVis = () => { this._hiddenDoc = document.hidden; this._pause(); };
    for (const p of [...ATTRS.map(camel), "strings"])
      if (Object.prototype.hasOwnProperty.call(this, p)) {
        const v = this[p]; delete this[p]; this[p] = v;
      }
    this.addEventListener("invalid", () => {
      this._submitErr = true; if (this._built) this._render();
    });
  }
  connectedCallback() {
    if (this._initial === undefined) this._initial = this.getAttribute("value");
    if (!this._built) this._build();
    document.addEventListener("visibilitychange", this._onVis);
    if (!this._io && typeof IntersectionObserver !== "undefined") {
      this._off = true; /* paused until the observer first reports */
      this._io = new IntersectionObserver((es) => {
        this._off = !es[0]?.isIntersecting;
        this._pause();
      });
      this._io.observe(this);
    }
    this._hiddenDoc = document.hidden;
    this._pause();
    this._render();
  }
  disconnectedCallback() {
    this._preview = null; this._drag = null;
    this._io?.disconnect(); this._io = null;
    document.removeEventListener("visibilitychange", this._onVis);
  }
  _pause() {
    if (this.$) this.$.root.dataset.paused = String(this._off || this._hiddenDoc);
  }
  attributeChangedCallback(name) {
    if (["distribution","aspects","photos","filter","showing"].includes(name))
      delete this._obj[camel(name)];
    if (this._built) this._render();
  }
  formResetCallback() {
    this._touched = false; this._submitErr = false; this._preview = null;
    if (this._initial == null) this.removeAttribute("value");
    else this.setAttribute("value", this._initial);
    if (this._built) this._render();
  }
  formDisabledCallback(d) { this._formDisabled = !!d; if (this._built) this._render(); }
  get strings() { return this._strings; }
  set strings(v) { this._strings = v && typeof v === "object" ? v : null;
    if (this._built) this._render(); }
  focus(options) {
    const m = this._m();
    if (this._built && m.kind === "input" && !m.inputBad) {
      const v = m.value >= 1 ? m.value : 1;
      this.$.starBtns[v - 1].focus(options); return;
    }
    super.focus(options);
  }
  checkValidity() { return this._internals ? this._internals.checkValidity() : true; }
  reportValidity() {
    this._submitErr = true; if (this._built) this._render();
    return this._internals ? this._internals.reportValidity() : true;
  }
  g(a) { return this.getAttribute(a); }
  _objProp(name) {
    if (name in this._obj) return this._obj[name];
    const raw = this.g(kebab(name));
    if (raw === null) return undefined;
    try { return JSON.parse(raw); } catch { return null; }
  }
  _sysTab() { return bzSys(this, "M", bzLocale(this)); }
  _sysProse(locale) { return bzSys(this, "P", locale); }
  _cnt(n, sys) { return bzCount(n, sys); }
  _dec(tenths, sys) {
    return bzDig(Math.floor(tenths / 10) + "." + (tenths % 10), sys);
  }
  _t(key, vars = {}) {
    let tpl = STRINGS.en[key] || key;
    const ph = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
    const attr = this.g("label-" + kebab(key));
    const prop = this._strings?.[key];
    for (const o of [prop, attr])
      if (typeof o === "string" && o.trim() && ph(o) === ph(tpl)) tpl = o;
    return tpl.replace(/\{(\w+)\}/g, (_, x) => vars[x] ?? "");
  }
  _parseCount(raw) {
    if (raw === null) return { present: false, valid: false, value: null };
    const t = bzFold(raw.trim());
    return /^\d+$/.test(t) && Number.isSafeInteger(+t)
      ? { present: true, valid: true, value: +t }
      : { present: true, valid: false, value: null };
  }
  _parseValue(raw) {
    if (raw === null) return { present: false, valid: false, value: null };
    const t = bzFold(raw.trim());
    if (!/^\d+(\.\d+)?$/.test(t)) return { present: true, valid: false, value: null };
    const v = Number(t);
    return Number.isFinite(v)
      ? { present: true, valid: true, value: v }
      : { present: true, valid: false, value: null };
  }
  /* Validate the five-count distribution. Returns null when absent,
     {bad:true} when present but invalid, else the derived model. */
  _dist() {
    const d = this._objProp("distribution");
    if (d === undefined) return null;
    const bad = { bad: true };
    if (!d || typeof d !== "object" || Array.isArray(d)) return bad;
    const c = d.counts, ex = d.excluded;
    if (!c || typeof c !== "object" || !ex || typeof ex !== "object") return bad;
    const counts = {};
    for (const s of [5, 4, 3, 2, 1]) {
      if (!isInt(c[String(s)])) return bad;
      counts[s] = c[String(s)];
    }
    for (const k of ["ordered", "incentivised", "affiliated"])
      if (!isInt(ex[k])) return bad;
    if (!SCOPES.includes(d.scope)) return bad;
    let available = null;
    if (d.availableScopes !== undefined) {
      if (!Array.isArray(d.availableScopes) || d.availableScopes.length > 3
        || d.availableScopes.some((s) => !SCOPES.includes(s))
        || new Set(d.availableScopes).size !== d.availableScopes.length
        || !d.availableScopes.includes(d.scope))
        return bad;
      available = d.availableScopes;
    }
    const total = [5,4,3,2,1].reduce((a, s) => a + counts[s], 0);
    if (!Number.isSafeInteger(total)) return bad;
    const sum = [5,4,3,2,1].reduce((a, s) => a + s * counts[s], 0);
    return { counts, excluded: ex, scope: d.scope, available, total, sum,
      exact: total ? sum / total : null,
      unanimous5: total > 0 && counts[5] === total,
      unanimous1: total > 0 && counts[1] === total };
  }
  _tenthsFromDist(d) {
    /* Half-up one decimal from the exact rational, then the cap. */
    const num = BigInt(d.sum) * 10n, den = BigInt(d.total);
    let t = Number((num * 2n + den) / (den * 2n));
    if (t >= 50 && !d.unanimous5) t = 49;
    if (t <= 10 && !d.unanimous1) t = 11;
    return t;
  }
  _tenthsFromValue(v, capped, unanimous) {
    let t = Math.floor(v * 10 + 0.5 + 1e-9);
    if (capped && !unanimous) {
      if (t >= 50) t = 49;
      if (t === 10) t = 11;
    }
    return t;
  }
  _percents(d) {
    /* Largest remainder, ties to larger count then higher star row. */
    const rows = [5,4,3,2,1].map((s) => {
      const scaled = BigInt(d.counts[s]) * 100n, den = BigInt(d.total);
      return { s, base: Number(scaled / den), rem: scaled % den,
        count: d.counts[s] };
    });
    let left = 100 - rows.reduce((a, r) => a + r.base, 0);
    const order = [...rows].sort((a, b) =>
      a.rem !== b.rem ? (a.rem > b.rem ? -1 : 1)
      : b.count - a.count || b.s - a.s);
    for (const r of order) { if (left <= 0) break; r.base++; left--; }
    const out = {};
    for (const r of rows) {
      const c = d.counts[r.s];
      out[r.s] = c === 0 ? "0"
        : BigInt(c) * 200n < BigInt(d.total) ? "<1"
        : c !== d.total && BigInt(c) * 200n > BigInt(d.total) * 199n ? ">99"
        : String(r.base);
    }
    return out;
  }
  _aspects() {
    const a = this._objProp("aspects");
    if (a === undefined) return null;
    if (!Array.isArray(a)) return null;
    const per = { product: 0, seller: 0 };
    for (const x of a) {
      if (!x || typeof x !== "object" || typeof x.id !== "string" || !x.id
        || typeof x.label !== "string" || !x.label.trim()
        || typeof x.value !== "number" || !Number.isFinite(x.value)
        || x.value < 0 || x.value > 5 || !isInt(x.count)
        || !["product", "seller"].includes(x.owner)) return null;
      if (++per[x.owner] > 4) return null;
    }
    return a;
  }
  _photos() {
    const p = this._objProp("photos");
    if (p === undefined) return null;
    if (!p || typeof p !== "object" || !isInt(p.count)
      || !["verified-delivered", "all-buyer"].includes(p.scope)
      || !Array.isArray(p.thumbs) || p.thumbs.length > 12
      || p.count < p.thumbs.length) return null;
    for (const t of p.thumbs) {
      if (!t || typeof t !== "object" || typeof t.id !== "string" || !t.id
        || typeof t.src !== "string" || !t.src
        || (t.stars !== undefined && ![1,2,3,4,5].includes(t.stars))
        || (t.alt !== undefined && typeof t.alt !== "string")) return null;
    }
    return p;
  }
  _filter() {
    const f = this._objProp("filter");
    if (f === undefined) return [];
    if (!Array.isArray(f) || f.some((s) => ![1,2,3,4,5].includes(s))) return null;
    return [...new Set(f)].sort((a, b) => b - a);
  }
  _showing() {
    const s = this._objProp("showing");
    if (s === undefined || !s || typeof s !== "object"
      || !isInt(s.shown) || !isInt(s.total) || s.shown > s.total) return null;
    return s;
  }
  _m() {
    const kindRaw = this.g("kind");
    const kind = kindRaw === null ? "display"
      : KINDS.includes(kindRaw) ? kindRaw : null;
    const size = this.g("size") === "detail" ? "detail" : "default";
    const dist = this._dist();
    const val = this._parseValue(this.g("value"));
    const cnt = this._parseCount(this.g("count"));
    const scopeRaw = this.g("scope");
    const scopeOk = scopeRaw === null || SCOPES.includes(scopeRaw)
      || scopeRaw === "unverified";
    const m = { kind, size, dist, val, cnt, scope: scopeOk ? scopeRaw : null,
      scopeBad: !scopeOk, unanimous: this.hasAttribute("unanimous"),
      disabled: this.hasAttribute("disabled") || this._formDisabled,
      loading: this.hasAttribute("loading"),
      required: this.hasAttribute("required"),
      noClear: this.hasAttribute("no-clear"),
      pending: this.hasAttribute("pending"),
      complete: this.hasAttribute("complete"),
      filterEmpty: this.hasAttribute("filter-empty-allowed"),
      labelledByHost: this.hasAttribute("labelled-by-host"),
      entityId: this.g("entity-id") };
    /* Input committed value: integer 0-5, absent means unrated. */
    m.value = 0; m.inputBad = false;
    if (val.present) {
      if (!val.valid || !Number.isInteger(val.value) || val.value < 0
        || val.value > 5) m.inputBad = true;
      else m.value = val.value;
    }
    if (kind === "input" && !(this.g("label") || "").trim()) m.inputBad = true;
    return m;
  }
  _stripSvg(exact, glyphPx) {
    const w = glyphPx * 132 / 24;
    const f = Math.floor(exact), r = exact - f;
    const W = exact >= 5 ? 132 : f * 27 + r * 24;
    const rtl = getComputedStyle(this).direction === "rtl";
    const x = rtl ? 132 - W : 0;
    const paths = [0,27,54,81,108].map((o) =>
      `<path transform="translate(${o} 0)" d="${STAR_D}"/>`).join("");
    const fill = W > 0
      ? `<clipPath id="${this._clipId}"><rect x="${x}" y="0" width="${W}" height="24"/></clipPath><g class="fillL" clip-path="url(#${this._clipId})">${paths}</g>`
      : "";
    return `<svg width="${w}" height="${glyphPx}" viewBox="0 0 132 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><g class="base">${paths}</g>${fill}</svg>`;
  }
  _build() {
    this._built = true;
    const rows = [5,4,3,2,1].map((s) =>
      `<button type="button" class="hrow" data-star="${s}" aria-pressed="false" aria-label="${esc(this._t("rowShowNoPct", { stars: s, count: 0, total: 0 }))}">
<span class="chk" aria-hidden="true"></span>
<span class="rlab num" aria-hidden="true"><span class="rn"></span><span class="ls">${icon("star-fill",14)}</span></span>
<span class="track" aria-hidden="true"><span class="bar"></span></span>
<span class="pct num" aria-hidden="true"></span>
<span class="rcnt num" aria-hidden="true"></span></button>`).join("");
    const starBtns = [1,2,3,4,5].map((v) =>
      `<button type="button" class="starBtn" role="radio" data-v="${v}" aria-checked="false"></button>`).join("");
    this.shadowRoot.innerHTML = `<style>${CSS}</style>
<div id="root">
<p class="bn" id="bn" hidden></p>
<div id="dispWrap">
  <span class="disp" id="disp"><span class="strip" id="dispStrip"></span><span class="avg num" id="dispAvg"></span><span class="cnt num" id="dispCnt"></span></span>
  <span class="norat" id="noRat" hidden></span>
  <span class="blank" id="dispBlank" hidden aria-hidden="true"></span>
  <span class="skel" id="dispSkel" hidden aria-hidden="true"><span class="sil" id="skelStrip"></span><span class="blk"></span></span>
</div>
<div class="inpOuter" id="inpOuter" hidden><div class="inp" id="inpWrap">
  <span class="lab" id="inpLab"></span>
  <div class="row">
    <span class="targets" id="targets" role="radiogroup">${starBtns}</span>
    <span class="desc" id="desc" aria-hidden="true"></span>
    <button type="button" class="clearBtn" id="clearBtn" hidden></button>
  </div>
  <p class="hint" id="hint" hidden></p>
  <p class="disReason" id="disReason" hidden></p>
  <p class="errLine" id="errLine" hidden><span id="errIcon"></span><span id="errText"></span></p>
  <span class="norat" id="inpBad" hidden></span>
</div></div>
<div class="sumOuter" id="sumOuter" hidden><section class="sum" id="sumWrap">
  <h2 class="head span" id="sumHead2"></h2>
  <h3 class="head span" id="sumHead3" hidden></h3>
  <h4 class="head span" id="sumHead4" hidden></h4>
  <p class="sr" id="vhDist"></p>
  <p class="scope span" id="scopeP"></p>
  <div class="switchWrap span" id="switchWrap" hidden>
    <button type="button" class="discBtn" id="discBtn" aria-expanded="false"></button>
    <span class="segs" id="segs" role="group"></span>
  </div>
  <div class="avgBlock" id="avgBlock">
    <span class="big num" id="bigAvg" aria-hidden="true"></span>
    <span class="col" aria-hidden="true"><span class="strip" id="sumStrip"></span><span class="cntLine num" id="cntLine"></span></span>
  </div>
  <p class="caution" id="caution" hidden></p>
  <div class="callout" id="callout" hidden><span id="callIcon"></span>
    <div><p id="callText"></p><button type="button" class="act" id="callAct"></button></div></div>
  <div class="hist" id="hist">${rows}</div>
  <div class="status span" id="status" hidden><span id="statusText"></span>
    <button type="button" class="clearBtn" id="clearFilterBtn"></button></div>
  <div class="span" id="aspWrap" hidden>
    <div class="subHead" id="aspHead" role="heading"></div><div id="aspRows"></div>
    <div class="subHead" id="sellerHead" role="heading" hidden></div><div id="sellerRows"></div>
  </div>
  <div class="span" id="photoWrap" hidden>
    <div class="subHead" id="photoHead" role="heading"></div>
    <div class="photoStrip" id="photoStrip"></div>
  </div>
  <div class="errBlock span" id="errBlock" hidden><span id="errBlockIcon"></span>
    <div><p class="et" id="errTitle"></p><p class="eb" id="errBody"></p>
    <slot name="retry"></slot></div></div>
  <div class="span" id="zeroWrap" hidden><slot name="write-review"></slot></div>
  <div class="sumSkel span" id="sumSkel" hidden aria-hidden="true">
    <span class="blk" style="width:60%"></span><span class="blk" style="width:40%"></span><span class="blk" style="width:80%"></span></div>
  <div class="foot span" id="foot" hidden><p id="excludedLine"></p>
    <p class="method"><slot name="method-note"></slot></p></div>
</section></div>
<p class="sr" role="status" aria-live="polite" id="lv"></p>
</div>`;
    this.$ = {};
    for (const el of this.shadowRoot.querySelectorAll("[id]")) this.$[el.id] = el;
    const $ = this.$;
    $.starBtns = [...this.shadowRoot.querySelectorAll(".starBtn")];
    $.hrows = [...this.shadowRoot.querySelectorAll(".hrow")];
    $.skelStrip.innerHTML =
      `<svg width="88" height="16" viewBox="0 0 132 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${[0,27,54,81,108].map((o) => `<path transform="translate(${o} 0)" d="${STAR_D}"/>`).join("")}</svg>`;
    /* One delegated listener set on the shadow root. */
    this.shadowRoot.addEventListener("click", (e) => this._onClick(e));
    this.shadowRoot.addEventListener("keydown", (e) => this._onKey(e));
    this.shadowRoot.addEventListener("pointerover", (e) => this._onHover(e, true));
    this.shadowRoot.addEventListener("pointerout", (e) => this._onHover(e, false));
    this.shadowRoot.addEventListener("focusin", (e) => {
      const b = e.target.closest?.(".starBtn");
      if (b && !this._m().disabled && !this._m().loading) {
        this._preview = +b.dataset.v; this._paintInput();
      }
    });
    this.shadowRoot.addEventListener("focusout", (e) => {
      if (e.target.closest?.(".starBtn")
        && !e.relatedTarget?.closest?.(".starBtn")) {
        this._preview = null; this._touched = true; this._render();
      }
    });
    this.shadowRoot.addEventListener("pointerdown", (e) => {
      const b = e.target.closest?.(".starBtn");
      if (b && e.pointerType === "touch") this._drag = +b.dataset.v;
    });
    this.shadowRoot.addEventListener("pointermove", (e) => {
      if (this._drag === null) return;
      const el = this.shadowRoot.elementFromPoint(e.clientX, e.clientY);
      const b = el?.closest?.(".starBtn");
      this._preview = b ? +b.dataset.v : null;
      this._paintInput();
    });
    this.shadowRoot.addEventListener("pointerup", (e) => {
      if (this._drag === null) return;
      const v = this._preview; this._drag = null; this._preview = null;
      if (v) {
        this._suppressClick = Date.now();
        this._commit(v);
      } else this._paintInput();
    });
    this.shadowRoot.addEventListener("pointercancel", () => {
      this._drag = null; this._preview = null; this._paintInput();
    });
    this.shadowRoot.addEventListener("error", (e) => {
      const img = e.target;
      if (img.tagName === "IMG" && img.dataset.photoId) {
        this._broken.add(img.dataset.photoId); this._render();
      }
    }, true);
  }
  _emit(name, detail) {
    this.dispatchEvent(new CustomEvent(name,
      { bubbles: true, composed: true, detail }));
  }
  _commit(v) {
    const m = this._m();
    if (m.kind !== "input" || m.inputBad || m.disabled || m.loading) return;
    if (v === m.value) { this._paintInput(); return; }
    this._preview = null; this._submitErr = false;
    this._emit("bz-rating-change",
      { entityId: m.entityId, value: v, previousValue: m.value });
    /* Controlled: paint reverts unless the host echoed synchronously. */
    this._render();
  }
  _requestFilter(stars) {
    const m = this._m(), cur = this._filter() || [];
    const next = [...new Set(stars)].sort((a, b) => b - a);
    if (next.join() === cur.join()) return;
    this._emit("bz-review-filter-change",
      { entityId: m.entityId, stars: next, previousStars: cur });
    this._render();
  }
  _onClick(e) {
    const m = this._m();
    const star = e.target.closest?.(".starBtn");
    if (star) {
      if (Date.now() - this._suppressClick < 350) return;
      this._commit(+star.dataset.v); return;
    }
    if (e.target.closest?.("#clearBtn")) {
      this._commit(0);
      this.$.starBtns[0].focus(); return;
    }
    const row = e.target.closest?.(".hrow");
    if (row) {
      if (row.getAttribute("aria-disabled") === "true") return;
      const s = +row.dataset.star, cur = this._filter() || [];
      this._requestFilter(cur.includes(s)
        ? cur.filter((x) => x !== s) : [...cur, s]);
      return;
    }
    if (e.target.closest?.("#callAct")) {
      const cur = this._filter() || [];
      this._requestFilter([...cur, 2, 1]); return;
    }
    if (e.target.closest?.("#clearFilterBtn")) { this._requestFilter([]); return; }
    const seg = e.target.closest?.(".segBtn");
    if (seg) {
      const scope = seg.dataset.scope, cur = m.dist?.scope;
      if (!scope || scope === cur) return;
      this._emit("bz-review-scope-change",
        { entityId: m.entityId, scope, previousScope: cur });
      this._render(); return;
    }
    if (e.target.closest?.("#discBtn")) {
      const open = this.$.segs.classList.toggle("open");
      this.$.discBtn.setAttribute("aria-expanded", String(open)); return;
    }
    const thumb = e.target.closest?.(".thumb,.plusTile");
    if (thumb) {
      if (thumb.classList.contains("plusTile"))
        this._emit("bz-review-photo-select",
          { entityId: m.entityId, photoId: null, filter: "photos" });
      else
        this._emit("bz-review-photo-select",
          { entityId: m.entityId, photoId: thumb.dataset.photoId });
    }
  }
  _onKey(e) {
    const b = e.target.closest?.(".starBtn");
    if (!b) return;
    const m = this._m();
    if (m.disabled || m.loading || m.inputBad) return;
    const rtl = getComputedStyle(this).direction === "rtl";
    const cur = +b.dataset.v;
    let next = null;
    if (e.key === "ArrowRight") next = rtl ? cur - 1 : cur + 1;
    else if (e.key === "ArrowLeft") next = rtl ? cur + 1 : cur - 1;
    else if (e.key === "ArrowUp") next = cur + 1;
    else if (e.key === "ArrowDown") next = cur - 1;
    else if (e.key === "Home") next = 1;
    else if (e.key === "End") next = 5;
    if (next === null) return;
    e.preventDefault();
    next = Math.max(1, Math.min(5, next));
    this.$.starBtns[next - 1].focus();
    this._commit(next);
    /* If the host did not echo, focus stays where the user moved it. */
    if (this.shadowRoot.activeElement !== this.$.starBtns[next - 1])
      this.$.starBtns[next - 1].focus();
  }
  _onHover(e, entering) {
    if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen")
      return;
    const b = e.target.closest?.(".starBtn");
    if (!b) return;
    const m = this._m();
    if (m.disabled || m.loading || m.inputBad) return;
    this._preview = entering ? +b.dataset.v : null;
    this._paintInput();
  }
  _word(v) { return this._t("word" + v); }
  _paintInput() {
    if (!this._built) return;
    const m = this._m(), $ = this.$;
    if (m.kind !== "input") return;
    const shown = m.loading ? 0 : (this._preview ?? m.value);
    $.starBtns.forEach((b, i) => {
      const v = i + 1, on = v <= shown;
      b.classList.toggle("on", on);
      b.innerHTML = icon(on ? "star-fill" : "star", 28);
      b.setAttribute("aria-checked", String(m.value === v));
      b.setAttribute("aria-label", this._t(v === 1 ? "radioNameOne" : "radioName",
        { value: bzDig(v, this._sysTab()), word: this._word(v) }));
      b.tabIndex = (m.value >= 1 ? m.value : 1) === v ? 0 : -1;
      if (m.disabled || m.loading) b.tabIndex = -1;
      if (m.disabled || m.loading) b.setAttribute("aria-disabled", "true");
      else b.removeAttribute("aria-disabled");
    });
    $.desc.textContent = shown >= 1 ? this._word(shown)
      : (this.g("hint") || "");
    $.clearBtn.hidden = !(m.value >= 1 && !m.noClear && !m.disabled
      && !m.loading && !m.inputBad);
    $.clearBtn.innerHTML = icon("close", 16) + esc(this._t("clearRating"));
  }
  _render() {
    if (!this._built) return;
    const $ = this.$, m = this._m(), locale = bzLocale(this);
    const dv = DESIGN_VARIANTS.includes(this.g("variant"))
      ? this.g("variant") : null;
    $.root.dataset.variant = dv ?? "default";
    $.root.classList.toggle("dv", !!dv);
    for (const v of DESIGN_VARIANTS)
      $.root.classList.toggle("dv-" + v, v === dv);
    const bnFallback = locale === "bn" && !BN_REVIEWED && !this._strings;
    $.root.lang = bnFallback ? "en" : locale;
    $.bn.hidden = !(bnFallback && (m.kind === "summary" || m.kind === "input"));
    if (!$.bn.hidden) $.bn.textContent = this._t("bnFallback");
    $.dispWrap.hidden = !(m.kind === "display" || m.kind === "compact" || !m.kind);
    $.inpOuter.hidden = m.kind !== "input";
    $.sumOuter.hidden = m.kind !== "summary";
    if (m.kind === "display" || m.kind === "compact" || !m.kind)
      this._renderDisplay(m, locale);
    else if (m.kind === "input") this._renderInput(m);
    else this._renderSummary(m, locale);
    this._syncForm(m);
  }
  _syncForm(m) {
    if (!this._internals) return;
    try {
      if (m.kind === "input" && !m.inputBad && m.value >= 1)
        this._internals.setFormValue(String(m.value));
      else this._internals.setFormValue(null);
      if (m.kind === "input" && m.required && !m.inputBad && m.value === 0
        && !m.disabled)
        this._internals.setValidity({ valueMissing: true },
          this.g("error") || this._t("requiredError"), this.$.starBtns[0]);
      else this._internals.setValidity({});
    } catch { /* form association unsupported: visual contract stands */ }
  }
  _displayModel(m) {
    /* Returns {state, exact, tenths, count, scope} for display kinds. */
    if (m.dist) {
      if (m.dist.bad) return { state: "unavailable" };
      if (m.dist.total === 0) return { state: "none" };
      return { state: "rated", exact: m.dist.exact,
        tenths: this._tenthsFromDist(m.dist), count: m.dist.total,
        scope: m.dist.scope };
    }
    if (m.scopeBad) return { state: "unavailable" };
    if (m.cnt.present && !m.cnt.valid) return { state: "unavailable" };
    if (!m.val.present)
      return m.cnt.valid && m.cnt.value === 0
        ? { state: "none" } : { state: "unavailable" };
    if (!m.val.valid || m.val.value < 0 || m.val.value > 5)
      return { state: "unavailable" };
    if (m.val.value === 0) return { state: "unavailable" };
    if (m.cnt.valid && m.cnt.value === 0) return { state: "unavailable" };
    const single = !m.cnt.present && Number.isInteger(m.val.value);
    return { state: "rated", exact: m.val.value,
      tenths: this._tenthsFromValue(m.val.value, !single, m.unanimous),
      count: m.cnt.valid ? m.cnt.value : null, scope: m.scope, single };
  }
  _ratedName(m, d, locale) {
    const sys = this._sysTab();
    const vars = { value: this._dec(d.tenths, sys),
      count: d.count === null ? "" : this._cnt(d.count, sys) };
    if (this.g("label")) return this.g("label");
    if (d.count === null) return this._t("ratedSingle",
      { value: bzDig(d.tenths / 10, sys) });
    const key = { "this-variant": "ratedThisVariant",
      "all-variants": "ratedAllVariants", "this-seller": "ratedThisSeller",
      "all-sellers": "ratedAllSellers",
      "pooled-listings": "ratedPooledListings",
      unverified: "ratedUnverified" }[d.scope]
      || (m.dist ? "ratedVerified" : "ratedPlain");
    return this._t(key, vars);
  }
  _renderDisplay(m, locale) {
    const $ = this.$, d = this._displayModel(m), sys = this._sysTab();
    $.disp.hidden = true; $.noRat.hidden = true;
    $.dispBlank.hidden = true; $.dispSkel.hidden = true;
    if (m.loading) { $.dispSkel.hidden = false; return; }
    if (d.state === "none") {
      $.noRat.hidden = false; $.noRat.textContent = this._t("noRatings");
      return;
    }
    if (d.state !== "rated" || !m.kind) { $.dispBlank.hidden = false; return; }
    $.disp.hidden = false;
    $.disp.classList.toggle("detail", m.size === "detail");
    if (m.kind === "compact") {
      $.dispStrip.innerHTML =
        `<span class="compactStar">${icon("star-fill", 14)}</span>`;
    } else {
      $.dispStrip.innerHTML = this._stripSvg(d.exact,
        m.size === "detail" ? 20 : 16);
    }
    $.dispAvg.textContent = this._dec(d.tenths, sys);
    $.dispCnt.hidden = d.count === null;
    $.dispCnt.textContent = d.count === null ? ""
      : this._t("countParen", { count: this._cnt(d.count, sys) });
    if (m.labelledByHost) {
      $.disp.removeAttribute("role"); $.disp.removeAttribute("aria-label");
      $.disp.setAttribute("aria-hidden", "true");
    } else {
      $.disp.removeAttribute("aria-hidden");
      $.disp.setAttribute("role", "img");
      $.disp.setAttribute("aria-label", this._ratedName(m, d, locale));
    }
  }
  _renderInput(m) {
    const $ = this.$;
    $.inpBad.hidden = !m.inputBad;
    $.targets.hidden = m.inputBad; $.desc.hidden = m.inputBad;
    $.inpLab.hidden = m.inputBad;
    if (m.inputBad) {
      $.inpBad.textContent = this._t("inputUnavailable");
      $.hint.hidden = true; $.errLine.hidden = true; $.disReason.hidden = true;
      $.clearBtn.hidden = true;
      return;
    }
    $.inpLab.textContent = this.g("label");
    $.targets.setAttribute("aria-label", this.g("label"));
    if (m.loading) $.targets.setAttribute("aria-busy", "true");
    else $.targets.removeAttribute("aria-busy");
    const errMsg = this.g("error")
      || (m.required && m.value === 0 && (this._submitErr || this._touched)
        ? this._t("requiredError") : null);
    const showErr = !!errMsg && m.value === 0 && !m.disabled;
    $.targets.classList.toggle("err", showErr);
    if (showErr) $.targets.setAttribute("aria-invalid", "true");
    else $.targets.removeAttribute("aria-invalid");
    $.errLine.hidden = !showErr;
    if (showErr) {
      $.errIcon.innerHTML = icon("error-cross", 16);
      $.errText.textContent = errMsg;
    }
    $.hint.hidden = !(this.g("hint") && !showErr);
    if (!$.hint.hidden) $.hint.textContent = this.g("hint");
    $.disReason.hidden = !m.disabled;
    if (m.disabled)
      $.disReason.textContent = this.g("disabled-reason")
        || this._t("disabledReason");
    const describedBy = [showErr ? "errLine" : null,
      !$.hint.hidden ? "hint" : null,
      m.disabled ? "disReason" : null].filter(Boolean).join(" ");
    if (describedBy) $.targets.setAttribute("aria-describedby", describedBy);
    else $.targets.removeAttribute("aria-describedby");
    this._paintInput();
  }
  _scopeLabel(scope) {
    return this._t({ "this-variant": "scopeLabelThisVariant",
      "all-variants": "scopeLabelAllVariants",
      "this-seller": "scopeLabelThisSeller",
      "all-sellers": "scopeLabelAllSellers",
      "pooled-listings": "scopeLabelPooledListings" }[scope]);
  }
  _renderSummary(m, locale) {
    const $ = this.$, d = m.dist, sys = this._sysTab(),
      prose = this._sysProse(locale);
    const level = ["2","3","4"].includes(this.g("heading-level"))
      ? this.g("heading-level") : "2";
    for (const l of ["2","3","4"]) {
      const h = $["sumHead" + l];
      h.hidden = l !== level;
      h.textContent = this.g("heading") || this._t("heading");
    }
    const subLevel = String(Math.min(6, +level + 1));
    for (const h of [$.aspHead, $.sellerHead, $.photoHead])
      h.setAttribute("aria-level", subLevel);
    /* Reset regions; nodes persist, only visibility and text patch. */
    for (const el of [$.avgBlock, $.caution, $.callout, $.hist, $.status,
      $.aspWrap, $.photoWrap, $.errBlock, $.zeroWrap, $.sumSkel, $.foot,
      $.switchWrap, $.scopeP, $.vhDist]) el.hidden = true;
    if (m.loading) {
      $.sumSkel.hidden = false;
      $.sumWrap.setAttribute("aria-busy", "true");
      $.sumWrap.setAttribute("aria-label", this._t("loadingLabel"));
      return;
    }
    $.sumWrap.removeAttribute("aria-busy");
    $.sumWrap.removeAttribute("aria-label");
    if (!d || d.bad) {
      $.errBlock.hidden = false;
      $.errBlockIcon.innerHTML = icon("error-cross", 20);
      $.errTitle.textContent = this._t("summaryErrorTitle");
      $.errBody.textContent = this.g("error") || this._t("summaryErrorBody");
      return;
    }
    const ex = d.excluded;
    const exTotal = ex.ordered + ex.incentivised + ex.affiliated;
    $.scopeP.hidden = false;
    if (d.total === 0) {
      $.scopeP.textContent = this._t(exTotal > 0 ? "scopeZeroVerified" : "scopeZero");
      $.zeroWrap.hidden = false;
      this._renderFoot(m, d, prose);
      return;
    }
    const scopeKey = { "this-variant": "scopeThisVariant",
      "all-variants": "scopeAllVariants", "this-seller": "scopeThisSeller",
      "all-sellers": "scopeAllSellers",
      "pooled-listings": "scopePooledListings" }[d.scope];
    $.scopeP.textContent = this._t(scopeKey,
      { count: this._cnt(d.total, prose) });
    /* Scope switch (controlled; host echoes a new distribution). */
    if (d.available && d.available.length > 1) {
      $.switchWrap.hidden = false;
      $.segs.setAttribute("aria-label", this._t("scopeSwitchLabel"));
      if (m.pending) $.segs.setAttribute("aria-busy", "true");
      else $.segs.removeAttribute("aria-busy");
      const focusedScope = this.shadowRoot.activeElement?.dataset?.scope;
      $.segs.innerHTML = d.available.map((s) =>
        `<button type="button" class="segBtn" data-scope="${s}" aria-pressed="${s === d.scope}">${esc(this._scopeLabel(s))}</button>`).join("");
      $.discBtn.innerHTML = esc(this._t("scopeCurrent",
        { scope: this._scopeLabel(d.scope) })) + icon("chevron-down", 16);
      if (focusedScope) {
        const b = $.segs.querySelector(`[data-scope="${focusedScope}"]`);
        if (b && this.shadowRoot.activeElement !== b) b.focus();
      }
    }
    /* Average block: one accessible unit. */
    const tenths = this._tenthsFromDist(d);
    $.avgBlock.hidden = false;
    $.bigAvg.textContent = this._dec(tenths, sys);
    $.sumStrip.innerHTML = this._stripSvg(d.exact, 20);
    const cntKey = { "all-variants": "averageCountAllVariants",
      "all-sellers": "averageCountAllSellers",
      "pooled-listings": "averageCountPooledListings" }[d.scope]
      || "averageCount";
    $.cntLine.textContent = this._t(cntKey,
      { count: this._cnt(d.total, sys) });
    let caution = null;
    if (d.total < 10) caution = this._t("cautionSmall",
      { count: this._cnt(d.total, prose) });
    else if (d.total < 50) caution = this._t("cautionMid",
      { count: this._cnt(d.total, prose) });
    $.caution.hidden = !caution;
    if (caution) $.caution.textContent = caution;
    $.avgBlock.setAttribute("role", "img");
    $.avgBlock.setAttribute("aria-label",
      this._ratedName(m, { tenths, count: d.total, scope: d.scope }, locale)
      + (caution ? " " + caution : ""));
    /* Negative-share / bimodal callout. */
    const neg = d.counts[2] + d.counts[1];
    const callout = d.total >= 20 && neg >= 5 && neg * 4 >= d.total;
    $.callout.hidden = !callout;
    if (callout) {
      const pctTenths = Number((BigInt(neg) * 2000n + BigInt(d.total))
        / (BigInt(d.total) * 2n));
      const pct = pctTenths % 10 === 0
        ? bzDig(pctTenths / 10, sys) : this._dec(pctTenths, sys);
      const bimodal = d.counts[5] * 5 >= d.total * 2;
      $.callIcon.innerHTML = icon("warning-triangle", 20);
      $.callText.textContent = this._t(bimodal ? "calloutBimodal" : "callout",
        { pct, neg: this._cnt(neg, sys), total: this._cnt(d.total, sys) });
      $.callAct.textContent = this._t("calloutAction");
    }
    /* Histogram: exact shares, largest-remainder percents. */
    $.hist.hidden = false;
    const showPct = d.total >= 10;
    const pcts = showPct ? this._percents(d) : null;
    const filter = this._filter();
    const pressed = filter || [];
    $.vhDist.hidden = false;
    $.vhDist.textContent = [5,4,3,2,1].map((s) => showPct
      ? this._t("vhRow", { stars: bzDig(s, sys),
          pct: bzDig(pcts[s], sys), count: this._cnt(d.counts[s], sys) })
      : this._t("vhRowNoPct", { stars: bzDig(s, sys),
          count: this._cnt(d.counts[s], sys) })).join(" ");
    for (const row of $.hrows) {
      const s = +row.dataset.star, c = d.counts[s];
      const isPressed = pressed.includes(s);
      const inert = c === 0 && !m.filterEmpty;
      row.setAttribute("aria-pressed", String(isPressed));
      if (inert) { row.setAttribute("aria-disabled", "true"); row.tabIndex = -1; }
      else { row.removeAttribute("aria-disabled"); row.tabIndex = 0; }
      if (m.pending && isPressed) row.setAttribute("aria-busy", "true");
      else row.removeAttribute("aria-busy");
      const vars = { stars: bzDig(s, sys),
        pct: showPct ? bzDig(pcts[s], sys) : "",
        count: this._cnt(c, sys), total: this._cnt(d.total, sys) };
      row.setAttribute("aria-label", this._t(
        inert ? (showPct ? "rowNone" : "rowNoneNoPct")
        : isPressed ? (showPct ? "rowRemove" : "rowRemoveNoPct")
        : (showPct ? "rowShow" : "rowShowNoPct"), vars));
      row.querySelector(".rn").textContent = bzDig(s, sys);
      row.querySelector(".pct").textContent = showPct
        ? bzDig(pcts[s], sys) + "%" : "";
      row.querySelector(".rcnt").textContent = this._cnt(c, sys);
      const bar = row.querySelector(".bar");
      if (c === 0) { bar.style.width = "0"; bar.hidden = true; }
      else {
        bar.hidden = false;
        bar.style.width = `max(4px, ${(c / d.total * 100).toFixed(4)}%)`;
      }
      row.querySelector(".chk").innerHTML = m.pending && isPressed
        ? `<span class="spin">${icon("spinner-arc", 16)}</span>`
        : isPressed ? `<span class="disc">${icon("check", 16)}</span>` : "";
    }
    /* Filter status (host-fed counts only). */
    const showing = this._showing();
    $.status.hidden = !(pressed.length && showing);
    if (!$.status.hidden) {
      $.statusText.textContent = this._t("filterStatus",
        { shown: this._cnt(showing.shown, prose),
          total: this._cnt(showing.total, prose) });
      $.clearFilterBtn.textContent = this._t("clearFilter");
    }
    this._renderAspects(m, sys);
    this._renderPhotos(m, prose, sys);
    this._renderFoot(m, d, prose);
    /* Announcements on host echo, never on render or request. */
    const fKey = pressed.join(",");
    if (this._prevFilter !== null && this._prevFilter !== fKey) {
      $.lv.textContent = pressed.length && showing
        ? this._t("filterAnnounce", { shown: this._cnt(showing.shown, prose),
            total: this._cnt(showing.total, prose) })
        : this._t("filterCleared");
    }
    this._prevFilter = fKey;
    if (this._prevScope !== null && this._prevScope !== d.scope)
      $.lv.textContent = this._t("scopeAnnounce",
        { scope: this._scopePText(d, prose) });
    this._prevScope = d.scope;
    if (this.g("error") && this._announcedErr !== this.g("error")) {
      this._announcedErr = this.g("error");
      $.lv.textContent = this.g("error");
    }
  }
  _scopePText(d, prose) {
    const key = { "this-variant": "scopeThisVariant",
      "all-variants": "scopeAllVariants", "this-seller": "scopeThisSeller",
      "all-sellers": "scopeAllSellers",
      "pooled-listings": "scopePooledListings" }[d.scope];
    return this._t(key, { count: this._cnt(d.total, prose) });
  }
  _renderFoot(m, d, prose) {
    const $ = this.$, ex = d.excluded;
    const vars = { ordered: this._cnt(ex.ordered, prose),
      incentivised: this._cnt(ex.incentivised, prose),
      affiliated: this._cnt(ex.affiliated, prose) };
    const key = ex.ordered && ex.incentivised && ex.affiliated ? "excludedAll"
      : ex.ordered && ex.incentivised ? "excludedOrderedIncentivised"
      : ex.ordered && ex.affiliated ? "excludedOrderedAffiliated"
      : ex.incentivised && ex.affiliated ? "excludedIncentivisedAffiliated"
      : ex.ordered ? "excludedOrdered"
      : ex.incentivised ? "excludedIncentivised"
      : ex.affiliated ? "excludedAffiliated" : null;
    const line = key ? this._t(key, vars)
      : m.complete ? this._t("completeLine") : "";
    $.foot.hidden = !line;
    $.excludedLine.textContent = line;
  }
  _renderAspects(m, sys) {
    const $ = this.$, aspects = this._aspects();
    $.aspWrap.hidden = !aspects || !aspects.length;
    if ($.aspWrap.hidden) return;
    $.aspHead.textContent = this._t("aspectHeading");
    $.sellerHead.textContent = this._t("sellerAspectHeading");
    const renderRows = (list) => list.map((a) => {
      const tooFew = a.count < 10;
      const tenths = this._tenthsFromValue(a.value, true, !!a.unanimous);
      const name = tooFew
        ? this._t("aspectTooFewName",
            { label: a.label, count: this._cnt(a.count, sys) })
        : this._t("aspectName", { label: a.label,
            value: this._dec(tenths, sys), count: this._cnt(a.count, sys) });
      const visual = tooFew
        ? `<span class="alab">${esc(a.label)}</span><span>${esc(this._t("aspectTooFew"))}</span><span class="aval"></span>`
        : `<span class="alab">${esc(a.label)}</span><span class="aspTrack"><span class="bar" style="width:${(a.value / 5 * 100).toFixed(4)}%"></span></span><span class="aval num">${esc(this._dec(tenths, sys))}</span>`;
      return `<div class="aspRow"><span class="sr">${esc(name)}</span><span aria-hidden="true" style="display:contents">${visual}<span class="acnt num">${esc(this._t("aspectCount", { count: this._cnt(a.count, sys) }))}</span></span></div>`;
    }).join("");
    const product = aspects.filter((a) => a.owner === "product");
    const seller = aspects.filter((a) => a.owner === "seller");
    $.aspHead.hidden = !product.length;
    $.aspRows.innerHTML = renderRows(product);
    $.sellerHead.hidden = !seller.length;
    $.sellerRows.innerHTML = renderRows(seller);
  }
  _renderPhotos(m, prose, sys) {
    const $ = this.$, photos = this._photos();
    $.photoWrap.hidden = !photos || photos.count === 0;
    if ($.photoWrap.hidden) return;
    const verified = photos.scope === "verified-delivered";
    $.photoHead.textContent = this._t(
      verified ? "photoHeadingVerified" : "photoHeadingAll",
      { count: this._cnt(photos.count, prose) });
    const focusedId = this.shadowRoot.activeElement?.dataset?.photoId;
    let html = photos.thumbs.map((t) => {
      const broken = this._broken.has(t.id);
      const hasStars = t.stars !== undefined;
      const key = (verified ? "photoNameVerified" : "photoNameAll")
        + (hasStars ? "" : "NoStars") + (broken ? "Unavailable" : "");
      const name = this._t(key, { stars: bzDig(t.stars ?? "", sys) });
      const inner = broken ? icon("image", 20)
        : `<img src="${esc(t.src)}" alt="" data-photo-id="${esc(t.id)}" loading="lazy" decoding="async" referrerpolicy="no-referrer">`;
      return `<button type="button" class="thumb" data-photo-id="${esc(t.id)}" aria-label="${esc(name)}">${inner}</button>`;
    }).join("");
    const rest = photos.count - photos.thumbs.length;
    if (rest > 0)
      html += `<button type="button" class="plusTile" aria-label="${esc(this._t("plusTileName", { count: this._cnt(photos.count, prose) }))}"><span class="pn num">${esc(this._t("plusTile", { count: this._cnt(rest, sys) }))}</span><span class="pw">${esc(this._t("photosWord"))}</span></button>`;
    $.photoStrip.innerHTML = html;
    if (focusedId) {
      const b = $.photoStrip.querySelector(`[data-photo-id="${globalThis.CSS.escape(focusedId)}"]`);
      if (b && this.shadowRoot.activeElement !== b) b.focus();
    }
  }
}
for (const a of ATTRS) {
  const p = camel(a);
  if (["distribution","aspects","photos","filter","showing"].includes(a)) {
    Object.defineProperty(BzRatingStars.prototype, p, {
      get() { return this._objProp(p); },
      set(v) { this._obj[p] = v; if (this._built) this._render(); },
    });
  } else if (BOOLS.has(p)) {
    Object.defineProperty(BzRatingStars.prototype, p, {
      get() { return this.hasAttribute(a); },
      set(v) { v ? this.setAttribute(a, "") : this.removeAttribute(a); },
    });
  } else if (p === "variant") {
    Object.defineProperty(BzRatingStars.prototype, p, {
      get() {
        const v = this.getAttribute(a);
        return DESIGN_VARIANTS.includes(v) ? v : "default";
      },
      set(v) { v == null ? this.removeAttribute(a)
        : this.setAttribute(a, String(v)); },
    });
  } else if (p === "value" || p === "count") {
    Object.defineProperty(BzRatingStars.prototype, p, {
      get() {
        const parsed = p === "value"
          ? this._parseValue(this.g(a)) : this._parseCount(this.g(a));
        return parsed.valid ? parsed.value : null;
      },
      set(v) { v == null ? this.removeAttribute(a)
        : this.setAttribute(a, String(v)); },
    });
  } else {
    Object.defineProperty(BzRatingStars.prototype, p, {
      get() { return this.getAttribute(a); },
      set(v) { v == null ? this.removeAttribute(a)
        : this.setAttribute(a, String(v)); },
    });
  }
}
if (!customElements.get("bz-rating-stars"))
  customElements.define("bz-rating-stars", BzRatingStars);
