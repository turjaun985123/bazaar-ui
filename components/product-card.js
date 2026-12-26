/* bz-product-card: one product offer; zero imports, shadow DOM.
Fixed body tracks 204/174/144px, four capped badge slots, media
precedence slot > photo > disclosed prod- art > prod-no-photo.
Percent only from lowest-30d reference, floored, suppressed under 5.
Integer poisha, lakh grouping. Absent data is omitted or labelled
unavailable, never zero or invented. BN_REVIEWED=false: built-in
Bangla drafts live in the manifest only; bn locale without host
strings renders labelled English fallback (lang="en" on the article).
All 20 prod- scenes embedded (10 exact s7 + 10 recipe s8.1 bodies);
unknown and view keys fall back to disclosed prod-generic.
package icon is canonical box per reconciliation.
Default design: reference-study polish (stacked depth, arch media
stage, price-led hierarchy, designed hover). Design variants (variant attribute, R-30): loud-bazaar,
premium-river, neo-brutal, rickshaw-art, swiss-grid, night-market,
deal-machine, soft-clay. Absent or unknown variant renders the
default design unchanged. Variant palettes are private --_v-*
literal aliases enumerated in tools/token-audit.mjs. Trust and
demand facts render only with their companion data: identity check
needs checker and date, brand shop needs brand name, sold count
needs its as-of date, claimed percent derives from sold over
allocated, sale end needs server-now and a future instant. */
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
const IC = {
  heart: '<path d="M12 20.4C6.8 16.6 3.8 13.4 3.8 9.9 3.8 7 6 4.8 8.7 4.8c1.4 0 2.7.8 3.3 2 .6-1.2 1.9-2 3.3-2 2.7 0 4.9 2.2 4.9 5.1 0 3.5-3 6.7-8.2 10.5Z"/>',
  "heart-fill": '<path fill="currentColor" d="M12 20.4C6.8 16.6 3.8 13.4 3.8 9.9 3.8 7 6 4.8 8.7 4.8c1.4 0 2.7.8 3.3 2 .6-1.2 1.9-2 3.3-2 2.7 0 4.9 2.2 4.9 5.1 0 3.5-3 6.7-8.2 10.5Z"/>',
  star: '<path d="M12 3.4l2.2 6 6.3.2-5 3.8 1.7 6.1L12 16l-5.2 3.5 1.7-6.1-5-3.8 6.3-.2Z"/>',
  "star-fill": '<path fill="currentColor" d="M12 3.4l2.2 6 6.3.2-5 3.8 1.7 6.1L12 16l-5.2 3.5 1.7-6.1-5-3.8 6.3-.2Z"/>',
  cart: '<path d="M3.2 4.2h2.1l1.5 10.6a2 2 0 0 0 2 1.7h8.4a2 2 0 0 0 2-1.6L20.8 7.4H6.2"/><circle cx="9.8" cy="20.3" r="1.35" fill="currentColor" stroke="none"/><circle cx="17.4" cy="20.3" r="1.35" fill="currentColor" stroke="none"/>',
  bell: '<path d="M18.2 13.6V11a6.2 6.2 0 0 0-12.4 0v2.6L4.6 16.4h14.8Z"/><path d="M10.2 20a2.6 2.6 0 0 0 3.6 0"/>',
  check: '<path d="M4 12.8l5.2 5.2L20 6.8"/>',
  store: '<path d="M4.4 8.8L6.2 4.2h11.6l1.8 4.6a2.6 2.6 0 0 1-5.1 0 2.6 2.6 0 0 1-5 0 2.6 2.6 0 0 1-5.1 0Z"/><path d="M6.6 11.2v7a1.8 1.8 0 0 0 1.8 1.8h7.2a1.8 1.8 0 0 0 1.8-1.8v-7"/><path d="M9.8 20v-3.2a2.2 2.2 0 0 1 4.4 0V20"/>',
  truck: '<path d="M3.4 6h10.8v9.8H3.4Z"/><path d="M14.2 9.8h3.2l3.2 3.6v2.4h-6.4"/><circle cx="7.4" cy="18.4" r="1.5" fill="currentColor" stroke="none"/><circle cx="17" cy="18.4" r="1.5" fill="currentColor" stroke="none"/>',
  box: '<path d="M12 3.8l7.6 4.2v8.4L12 20.6l-7.6-4.2V8Z"/><path d="M4.4 8L12 12.2 19.6 8M12 12.2v8.4"/>',
  pin: '<path d="M12 21.4c-4.4-4.6-6.8-8-6.8-11.2a6.8 6.8 0 0 1 13.6 0c0 3.2-2.4 6.6-6.8 11.2Z"/><circle cx="12" cy="10.2" r="2.6"/>',
  clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.4V12l3.4 2"/>',
  "warning-triangle": '<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
  "error-cross": '<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
  "pay-cod": '<path d="M6.2 5.6h11.6a2 2 0 0 1 2 2v10.8a2 2 0 0 1-2 2H6.2a2 2 0 0 1-2-2V7.6a2 2 0 0 1 2-2Z"/><path d="M4.2 9.6h15.6M12 5.6v4"/><circle cx="12" cy="15" r="2.6"/>',
  "spinner-arc": '<path d="M12 4.4A7.6 7.6 0 1 1 4.4 12"/>',
  generic: '<path d="M7.5 3.9h9a3.6 3.6 0 0 1 3.6 3.6v9a3.6 3.6 0 0 1-3.6 3.6h-9a3.6 3.6 0 0 1-3.6-3.6v-9a3.6 3.6 0 0 1 3.6-3.6Z" stroke-dasharray="3.4 2.6"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>'
};
const FLIP = new Set(["cart", "truck"]);
const icon = (k, s) => `<svg class="ic${FLIP.has(k) ? " fl" : ""}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" data-icon="${IC[k] ? k : "generic"}">${IC[k] || IC.generic}</svg>`;
/* prod- art: 20 bodies (10 exact product-art s7 + 10 recipe s8.1)
+ injected stage, subject inners synced to showcase/data/icons.json.
Unknown and view keys resolve to disclosed prod-generic. */
const ART = {
  "prod-generic": ["pa-t6", '<path class="pa-f-muted pa-o6" d="M72 100h96v84a8 8 0 0 1-8 8H80a8 8 0 0 1-8-8Z"/><path class="pa-f-inset pa-o6" d="M72 100l16-24h64l16 24"/><path class="pa-f-none pa-o4" d="M120 76v116"/><g class="pa-detail"><path class="pa-f-none pa-od" d="M72 124h96"/><path class="pa-f-none pa-od" d="M104 100h32"/></g>'],
  "prod-no-photo": ["pa-t0", '<rect class="pa-f-none pa-o4" x="64" y="72" width="112" height="104" rx="10" stroke-dasharray="10 8"/><circle class="pa-dot" cx="94" cy="102" r="5"/><path class="pa-f-none pa-o4" d="M76 160l28-32 20 20 16-14 24 26"/>'],
  "prod-phone": ["pa-t5", '<rect class="pa-f-primary pa-o6" x="88" y="52" width="64" height="140" rx="12"/><rect class="pa-f-soft pa-o4" x="99" y="70" width="42" height="96" rx="4"/><circle class="pa-dot" cx="120" cy="180" r="4"/><g class="pa-detail"><path class="pa-f-none pa-od" d="M110 61h20"/><path class="pa-f-none pa-od" d="M152 92v20M152 122v14"/></g>'],
  "prod-fashion": ["pa-t4", '<path class="pa-f-soft pa-o6" d="M92 66l-24 14 16 30 12-6v88a6 6 0 0 0 6 6h36a6 6 0 0 0 6-6v-88l12 6 16-30-24-14a28 14 0 0 1-56 0Z"/><path class="pa-f-none pa-o4" d="M100 62a24 12 0 0 0 40 0"/><g class="pa-detail"><path class="pa-f-none pa-od" stroke-dasharray="1 7" d="M100 188h40"/><path class="pa-f-none pa-od" stroke-dasharray="1 7" d="M76 100l10 4M164 100l-10 4"/></g>'],
  "prod-grocery": ["pa-t2", '<circle class="pa-f-saved pa-o6" cx="96" cy="92" r="18"/><circle class="pa-f-paper pa-o6" cx="140" cy="88" r="20"/><path class="pa-f-success pa-o6" d="M104 76c2-14 14-22 28-22-2 14-12 22-28 22Z"/><path class="pa-f-success pa-o6" d="M72 108h96l-8 84a8 8 0 0 1-8 7H88a8 8 0 0 1-8-7Z"/><path class="pa-f-none pa-o4" d="M72 108h96"/><g class="pa-detail"><path class="pa-f-none pa-od" d="M108 82c6-8 14-14 22-18"/><path class="pa-f-none pa-od" d="M84 132h72"/></g>'],
  "prod-beauty": ["pa-t4", '<rect class="pa-f-paper pa-o6" x="128" y="140" width="52" height="52" rx="10"/><path class="pa-f-inset pa-o4" d="M128 156h52"/><path class="pa-f-saved pa-o6" d="M76 104h44v88a8 8 0 0 1-8 8H84a8 8 0 0 1-8-8Z"/><path class="pa-f-muted pa-o6" d="M90 104V84h16v20"/><path class="pa-f-none pa-o6" d="M98 84V70h24"/><g class="pa-detail"><path class="pa-f-none pa-od" d="M86 132h24M86 144h24M86 156h16"/><path class="pa-f-none pa-od" d="M154 172c4 6 4 10 0 13-4-3-4-7 0-13Z"/></g>'],
  "prod-electronics": ["pa-t5", '<path class="pa-f-none pa-o6" d="M72 168v-44a48 48 0 0 1 96 0v44"/><rect class="pa-f-primary pa-o6" x="58" y="140" width="30" height="56" rx="12"/><rect class="pa-f-primary pa-o6" x="152" y="140" width="30" height="56" rx="12"/><g class="pa-detail"><rect class="pa-f-none pa-od" x="66" y="152" width="14" height="32" rx="7"/><rect class="pa-f-none pa-od" x="160" y="152" width="14" height="32" rx="7"/><path class="pa-f-none pa-od" d="M167 196c0 10-8 12-16 10"/></g>'],
  "prod-home": ["pa-t3", '<path class="pa-f-primary pa-o6" d="M92 64h56l16 52H76Z"/><path class="pa-f-none pa-o4" d="M76 116h88"/><path class="pa-f-none pa-o6" d="M120 116v64"/><path class="pa-f-muted pa-o6" d="M92 196h56l-6-16h-44Z"/><g class="pa-detail"><path class="pa-f-none pa-od" d="M64 84l-10-6M176 84l10-6M112 50l-4-12"/></g>'],
  "prod-sports": ["pa-t1", '<circle class="pa-f-paper pa-o6" cx="120" cy="128" r="62"/><path class="pa-f-primary pa-o4" d="M120 104l22 16-8 26h-28l-8-26Z"/><g class="pa-detail"><path class="pa-f-none pa-od" d="M120 104V70M142 120l30-12M134 146l20 24M106 146l-20 24M98 120l-30-12"/></g>'],
  "prod-baby": ["pa-t6", '<path class="pa-f-soft pa-o6" d="M92 108h56v76a16 16 0 0 1-16 16h-24a16 16 0 0 1-16-16Z"/><path class="pa-f-muted pa-o6" d="M88 108h64v-14H88Z"/><path class="pa-f-paper pa-o6" d="M104 94c0-16 6-24 16-32 10 8 16 16 16 32Z"/><g class="pa-detail"><path class="pa-f-none pa-od" d="M132 128h10M132 144h10M132 160h10M132 176h10"/></g>'],
  "prod-appliances": ["pa-t1", '<rect class="pa-f-paper pa-o6" x="84" y="48" width="72" height="152" rx="10"/><path class="pa-f-none pa-o4" d="M84 116h72M146 84v20M146 128v28"/><g class="pa-detail"><path class="pa-f-none pa-od" d="M96 172h24M96 182h24M96 192h24"/><circle class="pa-dot" cx="138" cy="66" r="4"/></g>'],
  "prod-books": ["pa-t3", '<rect class="pa-f-saved pa-o6" x="68" y="166" width="96" height="34" rx="6"/><path class="pa-f-none pa-o4" d="M82 166v34"/><rect class="pa-f-soft pa-o6" x="76" y="136" width="96" height="30" rx="6"/><path class="pa-f-none pa-o4" d="M90 136v30"/><rect class="pa-f-primary pa-o6" x="70" y="106" width="96" height="30" rx="6"/><path class="pa-f-none pa-o4" d="M84 106v30"/><g class="pa-detail"><path class="pa-f-none pa-od" d="M96 116h36M96 125h24"/><path class="pa-f-none pa-od" d="M148 147h14M148 156h14"/></g>'],
  "prod-toys": ["pa-t4", '<circle class="pa-f-muted pa-o6" cx="82" cy="84" r="20"/><circle class="pa-f-muted pa-o6" cx="158" cy="84" r="20"/><circle class="pa-f-inset pa-o4" cx="82" cy="84" r="10"/><circle class="pa-f-inset pa-o4" cx="158" cy="84" r="10"/><circle class="pa-f-muted pa-o6" cx="120" cy="128" r="54"/><ellipse class="pa-f-paper pa-o4" cx="120" cy="152" rx="24" ry="16"/><circle class="pa-dot" cx="120" cy="144" r="5"/><g class="pa-detail"><circle class="pa-dot" cx="100" cy="120" r="4"/><circle class="pa-dot" cx="140" cy="120" r="4"/><path class="pa-f-none pa-od" d="M108 156c4 4 8 6 12 6s8-2 12-6"/></g>'],
  "prod-jewellery": ["pa-t3", '<path class="pa-f-soft pa-o6" d="M120 52l28 20-10 24h-36l-10-24Z"/><circle class="pa-f-none pa-o6" cx="120" cy="146" r="46"/><circle class="pa-f-none pa-o4" cx="120" cy="146" r="34"/><path class="pa-f-none pa-o4" d="M120 52L102 96M120 52l18 44"/><g class="pa-detail"><path class="pa-f-none pa-od" d="M94 72h52M102 96l18-24 18 24"/><path class="pa-f-none pa-od" d="M78 66l-10-6M162 66l10-6"/></g>'],
  "prod-footwear": ["pa-t4", '<path class="pa-f-primary pa-o6" d="M60 196v-12c0-18 10-30 28-36l32-14 8-26h20l6 20c8-4 18-2 26 4v64Z"/><path class="pa-f-none pa-o4" d="M60 180h120M92 148c-6 10-8 20-8 32"/><g class="pa-detail"><path class="pa-f-none pa-od" d="M104 140l18-6M112 130l18-6M120 120l18-6"/><path class="pa-f-none pa-od" d="M76 184v8M100 184v8M124 184v8M148 184v8"/></g>'],
  "prod-bags": ["pa-t6", '<path class="pa-f-none pa-o4" d="M96 104C96 76 106 62 120 62c14 0 24 14 24 42M104 104c0-22 7-32 16-32s16 10 16 32"/><path class="pa-f-success pa-o6" d="M76 104h88l6 88a8 8 0 0 1-8 8H78a8 8 0 0 1-8-8Z"/><g class="pa-detail"><path class="pa-f-none pa-od" stroke-dasharray="1 7" d="M84 116h72"/><rect class="pa-f-none pa-od" x="102" y="140" width="36" height="36" rx="6"/></g>'],
  "prod-health": ["pa-t1", '<rect class="pa-f-paper pa-o6" x="92" y="96" width="56" height="104" rx="10"/><rect class="pa-f-muted pa-o6" x="100" y="72" width="40" height="24" rx="6"/><rect class="pa-f-soft pa-o4" x="104" y="124" width="32" height="48" rx="6"/><path class="pa-f-success" d="M116 132h8v10h8v12h-8v10h-8v-10h-8v-12h8Z"/><g class="pa-detail"><path class="pa-f-none pa-od" d="M108 78v12M120 78v12M132 78v12"/><path class="pa-f-none pa-od" d="M108 182h24M108 190h16"/></g>'],
  "prod-automotive": ["pa-t5", '<circle class="pa-f-muted pa-o6" cx="120" cy="128" r="62"/><circle class="pa-f-paper pa-o4" cx="120" cy="128" r="40"/><path class="pa-f-none pa-o4" d="M120 128V88M120 128l38-12M120 128l24 32M120 128l-24 32M120 128l-38-12"/><circle class="pa-f-primary pa-o4" cx="120" cy="128" r="12"/><g class="pa-detail"><path class="pa-f-none pa-od" d="M168 128h10M154 162l7 7M120 176v10M86 162l-7 7M72 128H62M86 94l-7-7M120 80V70M154 94l7-7"/><circle class="pa-dot" cx="134" cy="109" r="4"/><circle class="pa-dot" cx="143" cy="135" r="4"/><circle class="pa-dot" cx="120" cy="152" r="4"/><circle class="pa-dot" cx="97" cy="135" r="4"/><circle class="pa-dot" cx="106" cy="109" r="4"/></g>'],
  "prod-pet": ["pa-t2", '<ellipse class="pa-f-saved pa-o6" cx="72" cy="104" rx="13" ry="17"/><ellipse class="pa-f-saved pa-o6" cx="104" cy="88" rx="13" ry="17"/><ellipse class="pa-f-saved pa-o6" cx="136" cy="88" rx="13" ry="17"/><ellipse class="pa-f-saved pa-o6" cx="168" cy="104" rx="13" ry="17"/><ellipse class="pa-f-saved pa-o6" cx="120" cy="156" rx="36" ry="28"/>'],
  "prod-garden": ["pa-t2", '<path class="pa-f-success pa-o6" d="M120 104C104 78 92 72 84 76c4 18 18 30 36 28Z"/><path class="pa-f-success pa-o6" d="M120 104c16-26 28-32 36-28-4 18-18 30-36 28Z"/><path class="pa-f-none pa-o4" d="M120 128V84"/><path class="pa-f-muted pa-o6" d="M84 140h72l-9 52a8 8 0 0 1-8 8H101a8 8 0 0 1-8-8Z"/><rect class="pa-f-inset pa-o4" x="80" y="128" width="80" height="12" rx="6"/><g class="pa-detail"><path class="pa-f-none pa-od" d="M112 98c-10-10-18-16-24-19M128 98c10-10 18-16 24-19"/><circle class="pa-dot" cx="104" cy="134" r="4"/><circle class="pa-dot" cx="136" cy="134" r="4"/></g>']
};
const artSvg = (key) => {
  const [tint, body] = ART[key];
  return `<svg viewBox="0 0 240 240" aria-hidden="true" focusable="false"><path class="pa-stage ${tint}" d="M36 216V118C36 72 74 38 120 26C166 38 204 72 204 118V216Z"/><path class="pa-arch" d="M48 216V120C48 80 80 50 120 40C160 50 192 80 192 120V216"/><ellipse class="pa-ground" cx="120" cy="206" rx="62" ry="9"/><g>${body}</g></svg>`;
};
/* bz-strings:begin */
const STR = {
  sponsored: "Sponsored", sponsoredBy: "Sponsored by {sponsor}",
  sponsoredName: "Sponsored by {sponsor}: {name}",
  new: "New", newListed: "New, listed {date}",
  fulfilmentMarketplace: "Marketplace fulfilled", fulfilmentPickup: "Pickup only",
  illustration: "Illustration", noRatings: "No ratings yet",
  ratingUnavailable: "Rating unavailable",
  rating: "Rated {average} out of 5", reviewCount: "{count} reviews",
  reviewCountOne: "1 review",
  price: "{amount} taka", pricePoisha: "{taka} taka {poisha} poisha",
  priceRange: "{low} to {high} taka", priceFrom: "From {amount} taka",
  from: "From", referenceLowest30d: "Lowest in 30 days {amount} taka",
  referenceMrp: "MRP {amount} taka", referencePrevious: "Previous price {amount} taka",
  refLowestShort: "Lowest in 30 days", refMrpShort: "MRP", refPreviousShort: "Previous",
  percentOff: "{percent} percent off", save: "Save {amount} taka",
  pricePending: "Price pending", priceUnavailable: "Price unavailable",
  priceFree: "Free: {reason}", free: "Free", unitPrice: "{amount} taka {unit}",
  seller: "Sold by {seller}",
  stockLow: "Only {count} left", stockOut: "Out of stock",
  stockDiscontinued: "Discontinued", stockPreorder: "Preorder, ships {date}",
  stockBackorder: "Backorder, expected {date}",
  stockMadeToOrder: "Made to order, ships {date}",
  stockShipsUnknown: "Shipping date not stated",
  stockChecked: "Checked {date}",
  deliveryCharge: "Delivery {amount} taka",
  deliveryRange: "Delivery {low} to {high} taka",
  deliveryPending: "Delivery charge pending",
  deliveryFree: "Free delivery: {reason}",
  deliveryDate: "Delivery by {date}", deliveryNoService: "No delivery to your area",
  deliveryPickup: "Pickup only", cod: "Cash on delivery",
  codAdvance: "Cash on delivery, {amount} taka advance: {scope}",
  codAdvanceNoScope: "Cash on delivery with advance, scope not stated",
  wishlistAdd: "Save {name} to wishlist",
  wishlistRemove: "Remove {name} from wishlist",
  saved: "Saved", saveLabel: "Save",
  addToCart: "Add to cart", addToCartName: "Add {name} to cart",
  chooseOptions: "Choose options", chooseOptionsName: "Choose options for {name}",
  notifyMe: "Notify me", notifyMeName: "Notify me when {name} is back in stock",
  notifySubscribed: "Notification set",
  notifySubscribedName: "Notification set for {name}",
  added: "Added", addedName: "{name} added to cart",
  stillWorking: "Still working",
  actionDisabled: "{action}. {reason}",
  cardUnavailable: "Product unavailable",
  error: "{reason}", retry: "Retry",
  errorAddFailed: "Adding to cart failed. Your cart is unchanged; try again.",
  errorPriceChanged: "The price changed. Check the current price before adding.",
  errorStockChanged: "Stock changed. Check availability before adding.",
  errorNotifyFailed: "Setting the notification failed. No notification was set; try again.",
  errorWishlistFailed: "Saving to wishlist failed. Your wishlist is unchanged; try again.",
  errorInvalidData: "This product information could not be shown.",
  identityChecked: "Identity checked by {verifier} on {date}",
  brandShop: "Brand shop: {brand}",
  deliveryIncluded: "Delivery included",
  soldCount: "{count} sold as of {date}",
  flashSale: "Flash sale",
  saleEnds: "Sale ends {date}",
  claimedPercent: "{percent}% claimed"
};
/* bz-strings:end */
const kebab = (k) => k.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
const BASE = ("product-id variant-id seller-id name href heading-level kind variant category-label seller-name seller-identity-checked identity-checked-by identity-checked-at brand-shop brand-name image art fulfilment price-state price-poisha price-max-poisha price-from reference-price-poisha reference-kind unit-price-poisha unit-label free-reason currency rating-average rating-count stock-state stock-count stock-threshold stock-checked-at ship-date delivery-state delivery-charge-poisha delivery-charge-max-poisha delivery-reason delivery-date cod cod-advance-poisha cod-scope sold-count sold-as-of sale-allocated-count sale-ends-at listed-at server-now sponsored sponsor-name wishlist wishlisted wishlist-pending action action-state variant-required notify disabled disabled-reason loading error locale numerals motion theme").split(" ");
const ATTRS = BASE.concat(Object.keys(STR).map((k) => "label-" + kebab(k)));
const BOOLS = new Set(["price-from", "cod", "seller-identity-checked", "brand-shop", "sponsored", "wishlist", "wishlisted", "wishlist-pending", "variant-required", "notify", "disabled", "loading"]);
const CSS = `:host{--_period-spinner:var(--bz-period-spinner,900ms);display:block;container:bz-card / inline-size;color-scheme:light dark;color:var(--_text);
--_surface:var(--bz-surface,light-dark(#FFFDF7,#1E1C1A));--_muted:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));
--_inset:var(--bz-surface-inset,light-dark(#EAE0C9,#0F0E0C));--_text:var(--bz-text,light-dark(#1D2A23,#F7ECDE));
--_text-muted:var(--bz-text-muted,light-dark(#4C5A50,#CDBFAC));--_border:var(--bz-border,light-dark(#D9CFB8,#4B463F));
--_border-strong:var(--bz-border-strong,light-dark(#776F5C,#958A7A));--_primary:var(--bz-primary,light-dark(#09555B,#1DA3C2));
--_primary-hover:var(--bz-primary-hover,light-dark(#074A50,#2CBADA));--_on-primary:var(--bz-on-primary,light-dark(#FFFFFF,#04262B));
--_primary-soft:var(--bz-primary-soft,light-dark(#DCEEE9,#1E3438));--_primary-text:var(--bz-primary-text,light-dark(#06444A,#41CBEB));
--_sale:var(--bz-sale,light-dark(#7C1D2E,#AD4269));--_on-sale:var(--bz-on-sale,light-dark(#FFFFFF,#FFF2F4));
--_saved:var(--bz-saved,light-dark(#5E2B7A,#FFA6D1));--_accent:var(--bz-accent,light-dark(#F0A202,#FFC31F));
--_star-stroke:var(--bz-star-stroke,light-dark(#8A5A00,#BC770F));--_success:var(--bz-success,light-dark(#3F822C,#81F135));
--_danger-text:var(--bz-danger-text,light-dark(#9C1F18,#FF8E80));--_danger-tint:var(--bz-danger-tint,light-dark(#F9E3DE,#4E251E));
--_warning-text:var(--bz-warning-text,light-dark(#7A4703,#FFBD54));--_focus-inner:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));
--_focus-ring:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));
--_cat1:light-dark(#D4EDEB,#223632);--_cat2:light-dark(#D7EFDB,#223822);
--_cat3:light-dark(#F2E6DE,#422E20);--_cat4:light-dark(#F3E2EB,#4F2437);
--_cat5:light-dark(#E2E9F3,#253347);--_cat6:light-dark(#F3E4E2,#4D2922);--_cat7:light-dark(#EEE6F5,#442556);
--_radius-md:var(--bz-radius-md,12px);--_radius-lg:var(--bz-radius-lg,16px);--_radius-pill:var(--bz-radius-pill,999px);
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;--_sp1:var(--bz-space-1,0.125rem);--_sp2:var(--bz-space-2,0.25rem);--_sp3:var(--bz-space-3,0.375rem);--_sp4:var(--bz-space-4,0.5rem);--_sp5:var(--bz-space-5,0.75rem);--_sp6:var(--bz-space-6,1rem);--_sp7:var(--bz-space-7,1.25rem);--_sp8:var(--bz-space-8,1.5rem);--_sp11:var(--bz-space-11,3rem);
--_duration-2:var(--bz-duration-2,180ms);--_ease-enter:var(--bz-ease-enter,cubic-bezier(0.2, 0, 0, 1));
--_v-white:#FFFFFF;--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold2:#F6B51E;--_v-gold-soft:#FFE9B8;
--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-yellow2:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;
--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-night2:#1A1F42;
--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange2:#FF7A18;
--_v-cream2:#FFF6EC;--_v-peach:#FFD9B8;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;
--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-sand:#FFE3CF;--_v-mint:#E8F7EE;--_v-rose:#FDE8EC;
--_tk-gap:.06em;--_z-base:var(--bz-z-base,0);font-family:var(--_font)}
:host([theme="dark"]){color-scheme:dark}:host([theme="light"]){color-scheme:light}
*{box-sizing:border-box}[hidden]{display:none!important}button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0}
svg.ic{flex:none}.vh{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
article{--adir:column;--apad:0;--agap:0;--amin:auto;--mw:100%;--mh:auto;--mrad:0;--bpad:calc(var(--_sp4) + var(--_sp1)) clamp(var(--_sp5),6cqi,var(--_sp6)) var(--_sp5);--bpadsp:var(--_sp3) clamp(var(--_sp5),6cqi,var(--_sp6)) var(--_sp5);--bcol:minmax(0,1fr);
--ba:"title" "." "rating" "." "price" "." "meta" "." "cta";--br:44px 6px 20px 6px 28px 4px 20px 10px 44px;
--basp:"spon" "." "title" "." "rating" "." "price" "." "meta" "." "cta";--brsp:24px 4px 22px 4px 20px 6px 28px 4px 20px 10px 44px;
--sponr:0px;--ttf:0.875rem;--ttl:1.375rem;--prf:1.125rem;--prl:1.5rem;--mtf:0.8125rem;--mtl:1.125rem;--ctaf:0.9375rem;--ctamw:0px;--disc:32px;
--d-strip:inline-flex;--d-one:none;--d-tag:inline-flex;--d-seller:inline;--d-lseller:none;--tclamp:2;--tclamp-sp:1;--chipf:0.75rem;--sponh:24px;
position:relative;display:flex;flex-wrap:wrap;flex-direction:var(--adir);gap:var(--agap);padding:var(--apad);min-block-size:var(--amin);
background:var(--_surface);border:1px solid var(--_border);border-radius:var(--_radius-lg);overflow:clip}
article.sp{--ba:var(--basp);--br:var(--brsp);--bpad:var(--bpadsp);--sponr:28px}
.media{position:relative;flex:none;inline-size:var(--mw);block-size:var(--mh);aspect-ratio:1;background:var(--_inset);border-radius:var(--mrad);overflow:hidden}
.media img,.media .art,.media slot{display:block;inline-size:100%;block-size:100%}
.media img{object-fit:contain;object-position:center}
.media .art{padding:12%}.media .art svg{inline-size:100%;block-size:100%;display:block}
.media slot::slotted(*){inline-size:100%;block-size:100%;object-fit:contain;display:block}
article.dim .media img,article.dim .media .art,article.dim .media slot{opacity:.55}
.pa-stage{stroke:none}.pa-t0{fill:var(--_muted)}.pa-t1{fill:var(--_cat1)}.pa-t2{fill:var(--_cat2)}.pa-t3{fill:var(--_cat3)}
.pa-t4{fill:var(--_cat4)}.pa-t5{fill:var(--_cat5)}.pa-t6{fill:var(--_cat6)}.pa-t7{fill:var(--_cat7)}
.pa-arch{fill:none;stroke:var(--_border-strong);stroke-width:4}.pa-ground{fill:var(--_inset)}
.pa-f-paper{fill:var(--_surface)}.pa-f-soft{fill:var(--_primary-soft)}.pa-f-primary{fill:var(--_primary)}
.pa-f-success{fill:var(--_success)}.pa-f-saved{fill:var(--_saved)}.pa-f-muted{fill:var(--_muted)}
.pa-f-inset{fill:var(--_inset)}.pa-f-none{fill:none}.pa-dot{fill:var(--_text)}
.pa-o6{stroke:var(--_text);stroke-width:6}.pa-o4{stroke:var(--_text);stroke-width:4}
.pa-od{stroke:var(--_text-muted);stroke-width:2.5}
.media .art svg *{stroke-linecap:round;stroke-linejoin:round}
.chip{position:absolute;z-index:calc(var(--_z-base) + 2);pointer-events:none;display:inline-flex;align-items:center;gap:var(--_sp2);min-block-size:24px;
max-inline-size:60%;padding:var(--_sp1) var(--_sp4);border-radius:var(--_radius-pill);font-size:var(--chipf);font-weight:600;line-height:1.125rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.chip .tx{overflow:hidden;text-overflow:ellipsis}
.slot-a{inset-block-start:var(--_sp4);inset-inline-start:var(--_sp4);max-inline-size:calc(100% - 68px);background:var(--_muted);color:var(--_text);border:1px solid var(--_border-strong)}
.slot-c{inset-block-end:var(--_sp4);inset-inline-start:var(--_sp4);background:var(--_muted);color:var(--_text);border:1px solid var(--_border-strong)}
.slot-c.mk{background:var(--_primary-soft);color:var(--_primary-text);border-color:transparent}
.slot-d{inset-block-end:var(--_sp4);inset-inline-end:var(--_sp4);background:var(--_surface);color:var(--_text);border:1px solid var(--_border-strong)}
.body{flex:1;min-inline-size:0;display:grid;grid-template-columns:var(--bcol);grid-template-areas:var(--ba);grid-template-rows:var(--br);padding:var(--bpad)}
.body>*{min-inline-size:0}
.spon{grid-area:spon;align-self:start;justify-self:start;display:inline-flex;align-items:center;min-block-size:var(--sponh);
max-inline-size:100%;padding:var(--_sp1) var(--_sp4);border-radius:var(--_radius-pill);background:var(--_muted);color:var(--_text);
border:1px solid var(--_border-strong);font-size:var(--chipf);font-weight:600;line-height:1.125rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
h2,h3,h4{grid-area:title;margin:0;font-size:var(--ttf);line-height:var(--ttl);font-weight:600;overflow:hidden}
.tt{display:-webkit-box;-webkit-line-clamp:var(--tclamp);-webkit-box-orient:vertical;overflow:hidden;color:var(--_text);text-decoration:none}
article.sp .tt{-webkit-line-clamp:var(--tclamp-sp)}
a.tt::after,button.tt::after{content:"";position:absolute;inset:0;z-index:calc(var(--_z-base) + 1);border-radius:var(--_radius-lg)}
button.tt{text-align:start;inline-size:100%}
.wish{position:absolute;z-index:calc(var(--_z-base) + 3);inset-block-start:var(--_sp1);inset-inline-end:var(--_sp1);inline-size:44px;block-size:44px;display:grid;place-items:center;border-radius:var(--_radius-pill)}
.wish .disc{inline-size:var(--disc);block-size:var(--disc);display:grid;place-items:center;border-radius:50%;
background:var(--_surface);border:1px solid var(--_border-strong);color:var(--_text-muted)}
.wish[aria-pressed="true"] .disc{color:var(--_saved)}
.wish[aria-disabled="true"] .disc{color:var(--_text-muted)}
.row{display:flex;align-items:center;gap:var(--_sp3);overflow:hidden;white-space:nowrap}
.rating{grid-area:rating;font-size:0.8125rem;line-height:1.125rem;color:var(--_text-muted)}
.stars{position:relative;display:var(--d-strip);flex:none;line-height:0}
.stars .base{display:inline-flex}.stars .base svg path{fill:none;stroke:var(--_border-strong)}
.stars .fill{position:absolute;inset-block:0;inset-inline-start:0;overflow:hidden}
.stars .fill .in{display:inline-flex}.stars .fill svg path{fill:var(--_accent);stroke:var(--_star-stroke)}
.one{display:var(--d-one);color:var(--_accent);line-height:0}.one svg path{fill:var(--_accent);stroke:var(--_star-stroke)}
.avg{font-weight:600;color:var(--_text);font-variant-numeric:tabular-nums}
.cnt{font-variant-numeric:tabular-nums}.lseller{display:var(--d-lseller);overflow:hidden;text-overflow:ellipsis}
.price{grid-area:price;font-size:var(--prf);line-height:var(--prl);font-weight:700;color:var(--_text)}
.am{unicode-bidi:isolate;direction:ltr;white-space:nowrap;font-variant-numeric:tabular-nums}
.tk{font-size:.82em;margin-inline-end:var(--_tk-gap)}
.ref{font-size:0.8125rem;font-weight:400;color:var(--_text-muted);overflow:hidden;text-overflow:ellipsis;min-inline-size:0}
.ref s{text-decoration-thickness:.0625em}.unit{font-size:0.8125rem;font-weight:400;color:var(--_text-muted);overflow:hidden;text-overflow:ellipsis;min-inline-size:0}
.tag{display:var(--d-tag);align-items:center;min-block-size:24px;padding:var(--_sp1) var(--_sp4);border-radius:8px;background:var(--_sale);
color:var(--_on-sale);font-size:0.75rem;font-weight:700;line-height:1.125rem;font-variant-numeric:tabular-nums;flex:none}
.pend,.unav{font-size:0.875rem;font-weight:600;color:var(--_text-muted)}
.free-r{font-size:0.8125rem;font-weight:400;color:var(--_text-muted);overflow:hidden;text-overflow:ellipsis}
.meta{grid-area:meta;font-size:var(--mtf);line-height:var(--mtl);color:var(--_text-muted)}
.meta .tx{overflow:hidden;text-overflow:ellipsis;min-inline-size:0}
.meta .seg-seller{display:var(--d-seller);max-inline-size:55%;overflow:hidden;text-overflow:ellipsis}
.meta.dg{color:var(--_danger-text)}.meta.wn{color:var(--_warning-text)}.meta.strong{color:var(--_text)}
.cta{grid-area:cta;position:relative;z-index:calc(var(--_z-base) + 3);align-self:center;justify-self:stretch;min-inline-size:var(--ctamw);
min-block-size:44px;display:inline-flex;align-items:center;justify-content:center;gap:var(--_sp3);padding-inline:calc(var(--_sp5) + var(--_sp1));
background:var(--_primary);color:var(--_on-primary);border:1px solid transparent;border-radius:var(--_radius-md);
font-size:var(--ctaf);font-weight:600;line-height:1.25rem;white-space:nowrap}
.cta[aria-disabled="true"]{background:var(--_muted);color:var(--_text-muted);cursor:not-allowed}
.spn{animation:bzspin var(--_period-spinner) linear infinite}article[data-paused="true"] .spn{animation-play-state:paused}@keyframes bzspin{to{transform:rotate(360deg)}}
.err{flex:1 1 100%;margin:0 var(--_sp5) var(--_sp5);padding:calc(var(--_sp4) + var(--_sp1)) var(--_sp5);border-radius:var(--_radius-md);background:var(--_danger-tint);
color:var(--_danger-text);font-size:0.8125rem;line-height:1.125rem;display:flex;gap:var(--_sp3);align-items:flex-start}
.err svg{margin-block-start:calc(var(--_sp1) / 2)}
a.tt:focus-visible,button.tt:focus-visible{outline:none;box-shadow:0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring)}
.wish:focus-visible,.cta:focus-visible{outline:none}
a.tt:focus-visible::after,button.tt:focus-visible::after{box-shadow:0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring);z-index:calc(var(--_z-base) + 4)}
.wish:focus-visible,.cta:focus-visible{box-shadow:0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring)}
@media(hover:hover) and (pointer:fine){article:hover{border-color:var(--_border-strong)}
article:hover .tt{text-decoration:underline}.cta:not([aria-disabled="true"]):hover{background:var(--_primary-hover)}}
.cta:active,.wish:active .disc{transform:scale(.98)}
:host(:dir(rtl)) .fl{transform:scaleX(-1)}
[lang="bn"] h2,[lang="bn"] h3,[lang="bn"] h4{line-height:1.55}
[lang="bn"] .meta,[lang="bn"] .rating{line-height:1.6}
@container bz-card (max-width:167.98px){article{--bpad:var(--_sp4);--bpadsp:var(--_sp2) var(--_sp4) var(--_sp4);--br:36px 4px 18px 4px 24px 2px 18px 8px 44px;
--brsp:20px 2px 18px 4px 18px 4px 24px 2px 18px 8px 44px;--ttf:0.8125rem;--ttl:1.125rem;--prf:1rem;--prl:1.375rem;
--mtf:0.75rem;--mtl:1rem;--ctaf:0.875rem;--disc:28px;--d-strip:none;--d-one:inline-flex;--d-tag:none;--d-seller:none;--chipf:0.6875rem;--sponh:20px}}
@container bz-card (max-width:359.98px){:host([kind="list-row"]) article{--mw:72px;--mh:72px;--ctamw:120px}}
:host([kind="list-row"]) article{--adir:row;--apad:var(--_sp5);--agap:var(--_sp5);--amin:144px;--mw:88px;--mh:88px;--mrad:var(--_radius-md);
--bpad:0;--bpadsp:0;--bcol:minmax(0,1fr) auto;--ba:"spon spon" "title title" "rating rating" "meta meta" "price cta";
--br:var(--sponr) 40px 18px 18px 44px;--basp:"spon spon" "title title" "rating rating" "meta meta" "price cta";
--brsp:var(--sponr) 40px 18px 18px 44px;--ttf:0.875rem;--ttl:1.25rem;--prf:1.25rem;--prl:1.5rem;--ctamw:160px;--d-lseller:inline;--d-seller:none;--tclamp-sp:2}
:host([kind="list-row"]) .media{aspect-ratio:auto}
:host([kind="list-row"]) h2,:host([kind="list-row"]) h3,:host([kind="list-row"]) h4{padding-inline-end:var(--_sp11)}
:host([kind="list-row"]) .cta{justify-self:end;margin-inline-start:var(--_sp5)}
@container bz-card (min-width:320.02px){:host(:not([kind="list-row"])) article{--adir:row;--apad:var(--_sp5);--agap:var(--_sp5);--amin:144px;--mw:88px;--mh:88px;--mrad:var(--_radius-md);
--bpad:0;--bpadsp:0;--bcol:minmax(0,1fr) auto;--ba:"spon spon" "title title" "rating rating" "meta meta" "price cta";
--br:var(--sponr) 40px 18px 18px 44px;--basp:"spon spon" "title title" "rating rating" "meta meta" "price cta";
--brsp:var(--sponr) 40px 18px 18px 44px;--ttf:0.875rem;--ttl:1.25rem;--prf:1.25rem;--prl:1.5rem;--ctamw:160px;--d-lseller:inline;--d-seller:none;--tclamp-sp:2}
:host(:not([kind="list-row"])) .media{aspect-ratio:auto}
:host(:not([kind="list-row"])) h2,:host(:not([kind="list-row"])) h3,:host(:not([kind="list-row"])) h4{padding-inline-end:var(--_sp11)}
:host(:not([kind="list-row"])) .cta{justify-self:end;margin-inline-start:var(--_sp5)}}
/* Default design polish (reference-study.md): stacked tinted depth,
inset arch media stage with marigold spotlight, price-led type
hierarchy, designed hover surface. Variants below are unchanged. */
article[data-variant="default"]{--ttf:0.9375rem;--ttl:1.25rem;--prf:1.375rem;--prl:1.75rem;--ctaf:0.9375rem;
border-color:transparent;border-radius:calc(var(--_radius-lg) + var(--_sp2));
background:linear-gradient(180deg,var(--_surface),color-mix(in srgb,var(--_surface) 82%,var(--_muted)));
box-shadow:0 0 0 1px var(--_border),0 1px 2px color-mix(in srgb,var(--_primary) 14%,transparent),0 16px 36px -18px color-mix(in srgb,var(--_primary) 55%,transparent);
transition:transform var(--_duration-2) var(--_ease-enter)}
article[data-variant="default"] .media{margin:var(--_sp4) var(--_sp4) 0;inline-size:calc(100% - var(--_sp4) - var(--_sp4));
border-radius:calc(var(--_radius-lg) + var(--_sp2)) calc(var(--_radius-lg) + var(--_sp2)) var(--_radius-md) var(--_radius-md);
background:radial-gradient(circle at 50% 78%,color-mix(in srgb,var(--_accent) 34%,transparent),transparent 58%),radial-gradient(circle at 82% 12%,color-mix(in srgb,var(--_primary-soft) 72%,transparent),transparent 46%),linear-gradient(165deg,var(--_primary-soft),var(--_inset) 72%)}
article[data-variant="default"] .media::before{content:"";position:absolute;z-index:calc(var(--_z-base) + 1);inset-block-start:var(--_sp5);inset-inline:var(--_sp6);block-size:72%;border:1px solid color-mix(in srgb,var(--_primary) 34%,transparent);border-block-end:0;border-radius:999px 999px 0 0;pointer-events:none}
article[data-variant="default"] .media::after{content:"";position:absolute;z-index:calc(var(--_z-base) + 1);inset-inline:0;inset-block-end:0;block-size:34%;background:linear-gradient(180deg,transparent,color-mix(in srgb,var(--_primary) 16%,transparent));pointer-events:none}
article[data-variant="default"] .media .art{padding:9%}
article[data-variant="default"] .media .art,article[data-variant="default"] .media img,article[data-variant="default"] .media slot{transition:transform var(--_duration-2) var(--_ease-enter)}
article[data-variant="default"] .chip{border-color:transparent;background:color-mix(in srgb,var(--_surface) 90%,transparent);box-shadow:0 4px 14px color-mix(in srgb,var(--_primary) 24%,transparent);font-weight:700}
article[data-variant="default"] .slot-c.mk{background:var(--_primary);color:var(--_on-primary)}
article[data-variant="default"] .wish .disc{inline-size:36px;block-size:36px;border-color:transparent;background:color-mix(in srgb,var(--_surface) 92%,transparent);box-shadow:0 6px 18px color-mix(in srgb,var(--_primary) 28%,transparent)}
article[data-variant="default"] h2,article[data-variant="default"] h3,article[data-variant="default"] h4{font-weight:700;letter-spacing:-.015em}
article[data-variant="default"] .avg{background:var(--_muted);border-radius:var(--_radius-pill);padding:0 var(--_sp3)}
article[data-variant="default"] .price{font-weight:800;letter-spacing:-.03em}
article[data-variant="default"] .tag{background:linear-gradient(135deg,var(--_sale),color-mix(in srgb,var(--_sale) 72%,var(--_accent)));border-radius:var(--_radius-pill);box-shadow:0 5px 14px color-mix(in srgb,var(--_sale) 38%,transparent)}
article[data-variant="default"] .meta{font-weight:600}
article[data-variant="default"] .cta{background:linear-gradient(135deg,var(--_primary),var(--_primary-hover));border-radius:calc(var(--_radius-md) + var(--_sp1));font-weight:700;letter-spacing:-.01em;box-shadow:0 10px 22px -10px color-mix(in srgb,var(--_primary) 72%,transparent)}
article[data-variant="default"] .cta[aria-disabled="true"]{background:var(--_muted);box-shadow:none}
:host([kind="list-row"]) article[data-variant="default"] .media{margin:0;inline-size:var(--mw);border-radius:var(--_radius-md)}
@container bz-card (min-width:320.02px){:host(:not([kind="list-row"])) article[data-variant="default"] .media{margin:0;inline-size:var(--mw);border-radius:var(--_radius-md)}}
@container bz-card (max-width:167.98px){article[data-variant="default"]{--ttf:0.8125rem;--ttl:1.125rem;--prf:1.0625rem;--prl:1.375rem}
article[data-variant="default"] .media{margin:var(--_sp3) var(--_sp3) 0;inline-size:calc(100% - var(--_sp3) - var(--_sp3))}}
@media(hover:hover) and (pointer:fine){article[data-variant="default"]:hover{transform:translateY(-4px);border-color:transparent}
article[data-variant="default"]:hover .media .art,article[data-variant="default"]:hover .media img,article[data-variant="default"]:hover .media slot{transform:scale(1.05)}
article[data-variant="default"] .cta:not([aria-disabled="true"]):hover{background:linear-gradient(135deg,var(--_primary-hover),var(--_primary))}}
@media (prefers-reduced-motion:reduce){article[data-variant="default"],article[data-variant="default"] .media .art,article[data-variant="default"] .media img,article[data-variant="default"] .media slot{transition:none}}
@media(hover:hover) and (pointer:fine) and (prefers-reduced-motion:reduce){article[data-variant="default"]:hover,article[data-variant="default"]:hover .media .art,article[data-variant="default"]:hover .media img,article[data-variant="default"]:hover .media slot{transform:none}}
:host([motion="reduce"]) article[data-variant="default"],:host([motion="reduce"]) article[data-variant="default"] .media .art,:host([motion="reduce"]) article[data-variant="default"] .media img,:host([motion="reduce"]) article[data-variant="default"] .media slot{transition:none}
@media(hover:hover) and (pointer:fine){:host([motion="reduce"]) article[data-variant="default"]:hover,:host([motion="reduce"]) article[data-variant="default"]:hover .media .art,:host([motion="reduce"]) article[data-variant="default"]:hover .media img,:host([motion="reduce"]) article[data-variant="default"]:hover .media slot{transform:none}}
@media (forced-colors:active){article[data-variant="default"],article[data-variant="default"] .chip,article[data-variant="default"] .wish .disc,article[data-variant="default"] .tag,article[data-variant="default"] .cta{box-shadow:none}}
/* Design variants (R-30): resolved marker article[data-variant];
absent or unknown variant keeps the default design above. */
.voff{position:absolute;z-index:calc(var(--_z-base) + 3);inset-block-start:var(--_sp5);inset-inline-start:var(--_sp5);padding:var(--_sp2) var(--_sp5);font-weight:800;font-size:0.8125rem;line-height:1.125rem;font-variant-numeric:tabular-nums}
.vflash{position:absolute;z-index:calc(var(--_z-base) + 3);inset-block-end:0;inset-inline:0;display:flex;justify-content:space-between;gap:var(--_sp4);padding:var(--_sp3) var(--_sp5);font-size:0.75rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase}
.vband{flex:none;block-size:25px;background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_primary) 78px 104px)}
.veyebrow{font-size:0.75rem;font-weight:700;letter-spacing:.18em;text-transform:uppercase}
.vseller{display:flex;align-items:center;gap:var(--_sp3);font-size:0.8125rem;font-weight:700;overflow:hidden;white-space:nowrap}
.vseller .tx{overflow:hidden;text-overflow:ellipsis}
.vchips{display:flex;flex-wrap:wrap;gap:var(--_sp3)}
.vchips i{font-style:normal;font-size:0.6875rem;font-weight:800;line-height:1rem;padding:var(--_sp2) var(--_sp4);border-radius:var(--_radius-pill)}
.vsave{font-size:0.8125rem;font-weight:800}
.vmeta2{display:flex;justify-content:space-between;gap:var(--_sp4);font-size:0.75rem;font-weight:600;opacity:.78}
.vstock{block-size:8px;border-radius:var(--_radius-pill);overflow:hidden}
.vstock b{display:block;block-size:100%}
.meta.vhide{display:none}
:host article[data-variant]:not([data-variant="default"]){--adir:column;--apad:0;--agap:0;--amin:auto;--mw:100%;--mrad:0;--vmh:204px;flex-direction:column;flex-wrap:nowrap;transition:transform var(--_duration-2) var(--_ease-enter)}
:host article[data-variant]:not([data-variant="default"]) .media{aspect-ratio:auto;block-size:var(--vmh)}
:host article[data-variant]:not([data-variant="default"]) .media img{object-fit:cover}
:host article[data-variant]:not([data-variant="default"]) .media .art{padding:var(--_sp4)}
:host article[data-variant]:not([data-variant="default"]) .body{display:flex;flex-direction:column;gap:var(--_sp3);padding:calc(var(--_sp5) + var(--_sp2)) var(--_sp5) var(--_sp5)}
:host article[data-variant]:not([data-variant="default"]) h2,:host article[data-variant]:not([data-variant="default"]) h3,:host article[data-variant]:not([data-variant="default"]) h4{font-size:1.125rem;line-height:1.375rem;padding-inline-end:0}
:host article[data-variant]:not([data-variant="default"]) .price{font-size:1.875rem;line-height:2.25rem;font-weight:800;letter-spacing:-.03em}
:host article[data-variant]:not([data-variant="default"]) .price .ref,:host article[data-variant]:not([data-variant="default"]) .price .tag,:host article[data-variant]:not([data-variant="default"]) .lseller{display:none}
:host article[data-variant]:not([data-variant="default"]) .cta{justify-self:stretch;margin-inline-start:0;min-block-size:48px;border-radius:var(--_radius-pill);font-weight:800}
:host article[data-variant]:not([data-variant="default"]) .wish{inset-block-start:var(--_sp4);inset-inline-end:var(--_sp4)}
:host article[data-variant]:not([data-variant="default"]) .wish .disc{inline-size:40px;block-size:40px}
:host article[data-variant]:not([data-variant="default"]) .media .art,:host article[data-variant]:not([data-variant="default"]) .media img{transition:transform var(--_duration-2) var(--_ease-enter)}
@media(hover:hover) and (pointer:fine){:host article[data-variant]:not([data-variant="default"]):hover{transform:translateY(-6px)}
:host article[data-variant]:not([data-variant="default"]):hover .media .art,:host article[data-variant]:not([data-variant="default"]):hover .media img{transform:scale(1.06) rotate(-1deg)}}
/* loud-bazaar */
:host article[data-variant="loud-bazaar"]{--vmh:222px;background:var(--_v-cream);color:var(--_text);border:0;border-radius:152px 152px 24px 24px;box-shadow:0 20px 44px color-mix(in srgb,var(--_v-ink) 55%,transparent)}
:host article[data-variant="loud-bazaar"] .media{background:radial-gradient(circle at 50% 82%,var(--_v-marigold2) 0 30%,var(--_accent) 31% 42%,var(--_sale) 43% 62%,var(--_primary) 63%)}
:host article[data-variant="loud-bazaar"] .media::before{content:"";position:absolute;inset-block-start:var(--_sp5);inset-inline:var(--_sp5);block-size:118px;border:2px dashed color-mix(in srgb,var(--_v-cream) 45%,transparent);border-block-end:0;border-radius:140px 140px 0 0;pointer-events:none}
:host article[data-variant="loud-bazaar"] .voff{inset-block-start:var(--_sp8);inset-inline-start:0;background:var(--_sale);color:var(--_v-gold-soft);border-radius:0 var(--_radius-pill) var(--_radius-pill) 0}
:host article[data-variant="loud-bazaar"] .wish .disc{background:var(--_v-cream);color:var(--_sale)}
:host article[data-variant="loud-bazaar"] .vseller{color:var(--_text-muted)}
:host article[data-variant="loud-bazaar"] .vchips i{background:var(--_primary-soft);color:var(--_primary-text)}
:host article[data-variant="loud-bazaar"] .vchips i:nth-child(2){background:var(--_v-gold-soft);color:var(--_star-stroke)}
:host article[data-variant="loud-bazaar"] .price{color:var(--_sale)}
:host article[data-variant="loud-bazaar"] .vsave{color:var(--_v-green)}
:host article[data-variant="loud-bazaar"] .cta{background:linear-gradient(135deg,var(--_primary),var(--_primary-text));color:var(--_v-cream)}
/* premium-river */
:host article[data-variant="premium-river"]{--vmh:238px;background:color-mix(in srgb,var(--_primary) 72%,var(--_v-night));color:var(--_v-cream);border:0;border-radius:8px;box-shadow:0 26px 54px color-mix(in srgb,var(--_v-ink) 65%,transparent)}
:host article[data-variant="premium-river"] .media{background:radial-gradient(circle at 50% 72%,color-mix(in srgb,var(--_accent) 22%,transparent),transparent 55%),linear-gradient(165deg,var(--_primary),var(--_v-night) 78%)}
:host article[data-variant="premium-river"] .media::after{content:"";position:absolute;inset-block-end:var(--_sp7);inset-inline:0;margin-inline:auto;inline-size:150px;block-size:74px;border:1px solid color-mix(in srgb,var(--_accent) 45%,transparent);border-block-end:0;border-radius:90px 90px 0 0;pointer-events:none}
:host article[data-variant="premium-river"] .voff{background:transparent;color:var(--_accent);border:1px solid color-mix(in srgb,var(--_accent) 55%,transparent);letter-spacing:.14em}
:host article[data-variant="premium-river"] .wish .disc{background:color-mix(in srgb,var(--_v-ink) 25%,transparent);color:var(--_accent);border-color:color-mix(in srgb,var(--_v-cream) 30%,transparent)}
:host article[data-variant="premium-river"] .veyebrow{color:var(--_accent);letter-spacing:.3em}
:host article[data-variant="premium-river"] h2,:host article[data-variant="premium-river"] h3,:host article[data-variant="premium-river"] h4{font-family:serif;font-weight:400;font-size:1.625rem;line-height:1.15}
:host article[data-variant="premium-river"] .vseller,:host article[data-variant="premium-river"] .rating,:host article[data-variant="premium-river"] .meta{color:color-mix(in srgb,var(--_v-cream) 72%,var(--_primary))}
:host article[data-variant="premium-river"] .vchips i{background:color-mix(in srgb,var(--_v-cream) 10%,transparent);color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_accent) 40%,transparent)}
:host article[data-variant="premium-river"] .price{font-family:serif;font-weight:400;color:var(--_v-cream)}
:host article[data-variant="premium-river"] .vsave{color:var(--_accent)}
:host article[data-variant="premium-river"] .cta{background:var(--_accent);color:var(--_v-ink);border-radius:4px;letter-spacing:.13em;text-transform:uppercase;font-size:0.75rem}
/* neo-brutal */
:host article[data-variant="neo-brutal"]{--vmh:198px;background:var(--_v-white);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:10px 10px 0 var(--_v-ink)}
:host article[data-variant="neo-brutal"] .media{background:radial-gradient(circle at 82% 18%,var(--_v-pink) 0 26px,transparent 27px),repeating-linear-gradient(45deg,var(--_v-yellow) 0 18px,var(--_v-yellow2) 18px 36px);border-block-end:3px solid var(--_v-ink)}
:host article[data-variant="neo-brutal"] .voff{background:var(--_v-pink);color:var(--_v-white);border:3px solid var(--_v-ink);border-radius:0;transform:rotate(-5deg);box-shadow:4px 4px 0 var(--_v-ink)}
:host article[data-variant="neo-brutal"] .wish .disc{background:var(--_v-white);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-ink)}
:host article[data-variant="neo-brutal"] h2,:host article[data-variant="neo-brutal"] h3,:host article[data-variant="neo-brutal"] h4{font-weight:900;text-transform:uppercase;font-size:1.1875rem}
:host article[data-variant="neo-brutal"] .vseller{background:var(--_focus-ring);align-self:flex-start;padding:var(--_sp2) var(--_sp4);border:2px solid var(--_v-ink);box-shadow:3px 3px 0 var(--_v-ink)}
:host article[data-variant="neo-brutal"] .vchips i{background:var(--_v-yellow);color:var(--_v-ink);border:2px solid var(--_v-ink);border-radius:0}
:host article[data-variant="neo-brutal"] .price{color:var(--_v-ink)}
:host article[data-variant="neo-brutal"] .cta{background:var(--_v-ink);color:var(--_v-yellow);border-radius:0;text-transform:uppercase;letter-spacing:.07em}
@media(hover:hover) and (pointer:fine){:host article[data-variant="neo-brutal"]:hover{box-shadow:14px 14px 0 var(--_v-pink)}}
/* rickshaw-art */
:host article[data-variant="rickshaw-art"]{--vmh:202px;background:var(--_v-paper);color:var(--_text);border:0;border-radius:20px;box-shadow:0 18px 40px color-mix(in srgb,var(--_v-ink) 50%,transparent)}
:host article[data-variant="rickshaw-art"] .media{background:radial-gradient(circle at 50% 38%,var(--_v-gold-soft),var(--_v-peach) 55%,var(--_v-marigold2))}
:host article[data-variant="rickshaw-art"] .voff{inset-inline-start:auto;inset-inline-end:var(--_sp5);background:var(--_v-red);color:var(--_v-white);inline-size:60px;block-size:60px;display:grid;place-items:center;border-radius:50%;border:3px dashed var(--_v-white);transform:rotate(11deg)}
:host article[data-variant="rickshaw-art"] .wish{inset-inline-end:auto;inset-inline-start:var(--_sp5)}
:host article[data-variant="rickshaw-art"] .wish .disc{background:var(--_v-white);color:var(--_v-red)}
:host article[data-variant="rickshaw-art"] .vseller{color:var(--_v-green)}
:host article[data-variant="rickshaw-art"] .vchips i{background:var(--_v-mint);color:var(--_v-green)}
:host article[data-variant="rickshaw-art"] .vchips i:nth-child(2){background:var(--_v-rose);color:var(--_v-red)}
:host article[data-variant="rickshaw-art"] .price{color:var(--_v-red)}
:host article[data-variant="rickshaw-art"] .vsave{color:var(--_v-green)}
:host article[data-variant="rickshaw-art"] .cta{background:linear-gradient(135deg,var(--_v-green),var(--_v-green-dark));color:var(--_v-white);border-radius:13px;box-shadow:0 5px 0 var(--_v-green-dark)}
/* swiss-grid */
:host article[data-variant="swiss-grid"]{--vmh:216px;background:var(--_v-white);color:var(--_v-ink);border:0;border-radius:0;box-shadow:0 14px 34px color-mix(in srgb,var(--_v-ink) 45%,transparent)}
:host article[data-variant="swiss-grid"] .media{background:linear-gradient(90deg,var(--_v-grey) 0 68%,var(--_v-swiss) 68%)}
:host article[data-variant="swiss-grid"] .voff{inset-block-start:auto;inset-block-end:var(--_sp4);inset-inline-start:auto;inset-inline-end:var(--_sp3);background:transparent;color:var(--_v-white);font-size:2rem;font-weight:900;letter-spacing:-.05em;writing-mode:vertical-rl;padding:0}
:host article[data-variant="swiss-grid"] .wish .disc{background:var(--_v-white);color:var(--_v-ink)}
:host article[data-variant="swiss-grid"] .veyebrow{color:color-mix(in srgb,var(--_v-ink) 55%,var(--_v-white));letter-spacing:.2em}
:host article[data-variant="swiss-grid"] h2,:host article[data-variant="swiss-grid"] h3,:host article[data-variant="swiss-grid"] h4{font-size:1.4375rem;letter-spacing:-.035em;line-height:1.08}
:host article[data-variant="swiss-grid"] .vseller{color:color-mix(in srgb,var(--_v-ink) 55%,var(--_v-white))}
:host article[data-variant="swiss-grid"] .vchips i{background:var(--_v-grey);color:var(--_v-ink);border-radius:0}
:host article[data-variant="swiss-grid"] .price{color:var(--_v-ink)}
:host article[data-variant="swiss-grid"] .vsave{color:var(--_v-swiss)}
:host article[data-variant="swiss-grid"] .cta{background:var(--_v-ink);color:var(--_v-white);border-radius:0}
/* night-market */
:host article[data-variant="night-market"]{--vmh:216px;background:var(--_v-night);color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 45%,var(--_v-night));border-radius:26px;box-shadow:0 24px 52px color-mix(in srgb,var(--_v-ink) 80%,transparent)}
:host article[data-variant="night-market"] .media{background:radial-gradient(circle at 50% 68%,color-mix(in srgb,var(--_v-magenta) 38%,transparent),transparent 58%),radial-gradient(circle at 18% 18%,color-mix(in srgb,var(--_primary-text) 35%,transparent),transparent 42%),linear-gradient(180deg,var(--_v-night2),var(--_v-night))}
:host article[data-variant="night-market"] .voff{background:linear-gradient(90deg,var(--_v-magenta),var(--_v-orange2));color:var(--_v-white);border-radius:var(--_radius-pill)}
:host article[data-variant="night-market"] .wish .disc{background:color-mix(in srgb,var(--_v-white) 12%,transparent);color:var(--_v-white);border-color:color-mix(in srgb,var(--_v-white) 22%,transparent);border-radius:13px}
:host article[data-variant="night-market"] .vseller,:host article[data-variant="night-market"] .rating,:host article[data-variant="night-market"] .meta{color:color-mix(in srgb,var(--_v-cream) 62%,var(--_v-violet))}
:host article[data-variant="night-market"] .vchips i{background:color-mix(in srgb,var(--_v-white) 9%,transparent);color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-white) 16%,transparent)}
:host article[data-variant="night-market"] .price{background:linear-gradient(90deg,var(--_primary-text),var(--_v-lilac),var(--_v-magenta));-webkit-background-clip:text;background-clip:text;color:transparent}
:host article[data-variant="night-market"] .vsave{color:var(--_primary-text)}
:host article[data-variant="night-market"] .cta{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-white);border-radius:15px}
/* deal-machine */
:host article[data-variant="deal-machine"]{--vmh:176px;background:var(--_v-white);color:var(--_v-ink);border:0;border-radius:12px;box-shadow:0 14px 32px color-mix(in srgb,var(--_v-ink) 50%,transparent)}
:host article[data-variant="deal-machine"] .media{background:radial-gradient(circle at 50% 80%,var(--_v-peach),transparent 62%),linear-gradient(135deg,var(--_v-cream2),var(--_v-sand))}
:host article[data-variant="deal-machine"] .voff{inset-block-start:0;inset-inline-start:0;background:linear-gradient(135deg,var(--_v-orange2),var(--_v-orange));color:var(--_v-white);border-radius:12px 0 16px 0}
:host article[data-variant="deal-machine"] .vflash{background:var(--_v-orange);color:var(--_v-white)}
:host article[data-variant="deal-machine"] .wish .disc{background:var(--_v-white);color:var(--_v-orange)}
:host article[data-variant="deal-machine"] h2,:host article[data-variant="deal-machine"] h3,:host article[data-variant="deal-machine"] h4{font-size:1rem;line-height:1.32}
:host article[data-variant="deal-machine"] .vseller{color:color-mix(in srgb,var(--_v-ink) 60%,var(--_v-white))}
:host article[data-variant="deal-machine"] .vchips i{background:var(--_v-cream2);color:var(--_v-orange);border-radius:5px}
:host article[data-variant="deal-machine"] .vchips i:nth-child(2){background:var(--_v-mint);color:var(--_v-green)}
:host article[data-variant="deal-machine"] .price{color:var(--_v-orange);font-size:1.75rem}
:host article[data-variant="deal-machine"] .vsave{color:var(--_v-green)}
:host article[data-variant="deal-machine"] .vstock{background:var(--_v-sand)}
:host article[data-variant="deal-machine"] .vstock b{background:linear-gradient(90deg,var(--_v-orange2),var(--_v-orange))}
:host article[data-variant="deal-machine"] .cta{background:linear-gradient(135deg,var(--_v-orange2),var(--_v-orange));color:var(--_v-white);border-radius:9px}
/* soft-clay */
:host article[data-variant="soft-clay"]{--vmh:206px;background:var(--_v-clay-bg);color:var(--_v-clay-ink);border:0;border-radius:36px;box-shadow:inset 0 2px 0 var(--_v-white),0 22px 42px color-mix(in srgb,var(--_v-ink) 50%,transparent)}
:host article[data-variant="soft-clay"] .media{margin:var(--_sp5);inline-size:calc(100% - var(--_sp5) - var(--_sp5));border-radius:28px;background:radial-gradient(circle at 50% 78%,color-mix(in srgb,var(--_v-white) 40%,transparent),transparent 55%),linear-gradient(150deg,var(--_v-clay-pale),var(--_v-clay-soft));box-shadow:inset 0 -14px 28px color-mix(in srgb,var(--_v-clay) 16%,transparent),inset 0 10px 20px color-mix(in srgb,var(--_v-white) 60%,transparent)}
:host article[data-variant="soft-clay"] .voff{background:var(--_v-white);color:var(--_v-clay);border-radius:var(--_radius-pill)}
:host article[data-variant="soft-clay"] .wish .disc{background:var(--_v-white);color:var(--_v-clay)}
:host article[data-variant="soft-clay"] .vseller{color:color-mix(in srgb,var(--_v-clay-ink) 62%,var(--_v-clay-bg))}
:host article[data-variant="soft-clay"] .vchips i{background:var(--_v-white);color:var(--_v-clay)}
:host article[data-variant="soft-clay"] .price{color:var(--_v-clay)}
:host article[data-variant="soft-clay"] .vsave{color:var(--_v-green)}
:host article[data-variant="soft-clay"] .cta{background:var(--_v-clay-ink);color:var(--_v-clay-bg)}
@media (prefers-reduced-motion:reduce){.spn{animation:none}.cta:active,.wish:active .disc{transform:none}:host article[data-variant]:not([data-variant="default"]),:host article[data-variant]:not([data-variant="default"]) .media .art,:host article[data-variant]:not([data-variant="default"]) .media img{transition:none}}
@media(hover:hover) and (pointer:fine) and (prefers-reduced-motion:reduce){:host article[data-variant]:not([data-variant="default"]):hover,:host article[data-variant]:not([data-variant="default"]):hover .media .art,:host article[data-variant]:not([data-variant="default"]):hover .media img{transform:none}}
:host([motion="reduce"]) .spn{animation:none}
:host([motion="reduce"]) .cta:active,:host([motion="reduce"]) .wish:active .disc{transform:none}
:host([motion="reduce"]) article[data-variant]:not([data-variant="default"]),:host([motion="reduce"]) article[data-variant]:not([data-variant="default"]) .media .art,:host([motion="reduce"]) article[data-variant]:not([data-variant="default"]) .media img{transition:none}
@media(hover:hover) and (pointer:fine){:host([motion="reduce"]) article[data-variant]:not([data-variant="default"]):hover,:host([motion="reduce"]) article[data-variant]:not([data-variant="default"]):hover .media .art,:host([motion="reduce"]) article[data-variant]:not([data-variant="default"]):hover .media img{transform:none}}
@media (forced-colors:active){article,.media,.chip,.spon,.tag,.wish .disc{background:Canvas;color:CanvasText;border-color:CanvasText}
.rating,.meta,.ref,.unit,.pend,.unav,.free-r{color:CanvasText}.tt{color:LinkText}
.cta{background:ButtonFace;color:ButtonText;border-color:ButtonBorder}
.cta[aria-disabled="true"]{color:GrayText}
.wish[aria-pressed="true"] .disc{color:Highlight}
.stars .fill svg path,.one svg path{fill:Highlight;stroke:CanvasText}
.stars .base svg path{fill:Canvas;stroke:CanvasText}
.pa-stage,.pa-ground{fill:Canvas}.pa-arch{stroke:ButtonBorder}
[class*="pa-f-"]{fill:Canvas}.pa-dot{fill:CanvasText}
.pa-o6,.pa-o4,.pa-od{stroke:CanvasText}
:host article[data-variant]:not([data-variant="default"]),:host article[data-variant]:not([data-variant="default"]) .media,:host article[data-variant]:not([data-variant="default"]) .body{background:Canvas;color:CanvasText;border-color:CanvasText;box-shadow:none}
.voff,.vflash,.vchips i{background:Canvas;color:CanvasText;border:1px solid CanvasText}
.vstock{background:Canvas;border:1px solid CanvasText}.vstock b{background:Highlight}
a.tt:focus-visible::after,button.tt:focus-visible::after,.wish:focus-visible,.cta:focus-visible{box-shadow:none;outline:3px solid Highlight;outline-offset:2px}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
.cta{overflow:hidden;text-overflow:ellipsis;min-inline-size:0;max-inline-size:100%}
`;
const MO = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MOB = ["জানু", "ফেব্রু", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টে", "অক্টো", "নভে", "ডিসে"];
const VARIANTS = ["loud-bazaar", "premium-river", "neo-brutal", "rickshaw-art", "swiss-grid", "night-market", "deal-machine", "soft-clay"];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
class BzProductCard extends HTMLElement {
  static observedAttributes = ATTRS;
  constructor() {
    super();
    this._seq = 0; this._strings = null; this._imgFailSrc = null;
    this._wishOverride = null; this._wishPending = false;
    this._ctaPending = false; this._echoTimer = null; this._echoDone = false;
    this._artKey = undefined; this._imgSrc = undefined; this._level = 3;
    this._off = false; this._docHidden = false;
    this._onVis = () => { this._docHidden = document.hidden; this._pauseSpin(); };
    const pre = {};
    for (const a of BASE) {
      const p = a.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      if (Object.prototype.hasOwnProperty.call(this, p)) { pre[p] = this[p]; delete this[p]; }
    }
    if (Object.prototype.hasOwnProperty.call(this, "strings")) { pre.strings = this.strings; delete this.strings; }
    this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `<style>${CSS}</style><article part="card"><div class="media" part="media"><slot name="media"></slot><img alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" hidden><div class="art" hidden></div><span class="chip slot-a" part="badge-new" hidden></span><span class="chip slot-c" part="badge-fulfilment" hidden></span><span class="chip slot-d" part="badge-illustration" hidden></span><span class="voff" part="badge-discount" hidden></span><div class="vflash" part="sale-strip" hidden></div></div><div class="vband" part="variant-band" hidden></div><div class="body" part="body"><span class="spon" part="sponsored" hidden></span><div class="veyebrow" part="category" hidden></div><h3 part="title"></h3><div class="vseller" part="seller" hidden></div><button class="wish" part="wishlist" type="button" hidden></button><div class="rating row" part="rating"></div><div class="vchips" part="variant-chips" hidden></div><div class="price row" part="price"></div><div class="vsave" part="variant-save" hidden></div><div class="vmeta2" part="variant-meta" hidden></div><div class="vstock" part="variant-stock" hidden><b></b></div><div class="meta row" part="meta"></div><button class="cta" part="cta" type="button"></button></div><div class="err" part="error" hidden></div></article>`;
    const q = (s) => this.shadowRoot.querySelector(s);
    this.R = { art: q("article"), media: q(".media"), slot: q('slot[name="media"]'), img: q("img"),
      artBox: q(".art"), chipA: q(".slot-a"), chipC: q(".slot-c"), chipD: q(".slot-d"),
      spon: q(".spon"), hd: q("h3"), wish: q(".wish"), rating: q(".rating"),
      price: q(".price"), meta: q(".meta"), cta: q(".cta"), err: q(".err"),
      voff: q(".voff"), vflash: q(".vflash"), vband: q(".vband"), veyebrow: q(".veyebrow"),
      vseller: q(".vseller"), vchips: q(".vchips"), vsave: q(".vsave"),
      vmeta2: q(".vmeta2"), vstock: q(".vstock") };
    this.R.slot.addEventListener("slotchange", () => this._render());
    this.R.img.addEventListener("error", () => { this._imgFailSrc = this.R.img.getAttribute("src"); this._render(); });
    this.R.wish.addEventListener("click", () => this._onWish());
    this.R.cta.addEventListener("click", () => this._onCta());
    for (const [p, v] of Object.entries(pre)) this[p] = v;
  }
  connectedCallback() { this._render(); this._watchSpin(); }
  disconnectedCallback() {
    this._unwatchSpin();
    if (this._echoTimer) clearTimeout(this._echoTimer);
  }
  _watchSpin() {
    document.addEventListener("visibilitychange", this._onVis);
    this._docHidden = document.hidden;
    if (!this._spinIo && typeof IntersectionObserver !== "undefined") {
      this._off = true; /* paused until the observer first reports */
      this._spinIo = new IntersectionObserver((es) => {
        this._off = !es[0]?.isIntersecting;
        this._pauseSpin();
      });
      this._spinIo.observe(this.R.art);
    }
    this._pauseSpin();
  }
  _unwatchSpin() {
    document.removeEventListener("visibilitychange", this._onVis);
    this._spinIo?.disconnect(); this._spinIo = null;
  }
  _pauseSpin() {
    this.R.art.dataset.paused = String(this._off || this._docHidden);
  }
  attributeChangedCallback(name) {
    if (name === "wishlisted" || name === "wishlist-pending") { this._wishOverride = null; this._wishPending = false; }
    if (name === "action-state") { this._ctaPending = false; this._echoDone = false; }
    if (this.isConnected) this._render();
  }
  focus() { const t = this.R.hd.querySelector("a,button"); if (t) t.focus(); }
  get strings() { return this._strings; }
  set strings(v) { this._strings = v && typeof v === "object" ? v : null; this._render(); }
  get pricePercent() { const d = this._d(); if (d.kind === "grid" && this.clientWidth && this.clientWidth < 168) return null; return d.percent; }
  a(n) { return this.getAttribute(n); }
  s(n) { const v = this.a(n); return v && v.trim() ? v.trim() : null; }
  b(n) { return this.hasAttribute(n); }
  e(n, vs) { const v = this.a(n); return vs.includes(v) ? v : null; }
  i(n) { const v = this.a(n); if (v === null || !/^-?(0|[1-9][0-9]*)$/.test(bzFold(v))) return null; const x = Number(bzFold(v)); return Number.isSafeInteger(x) ? x : null; }
  m(n) { const v = this.a(n); if (v === null || !/^(0|[1-9][0-9]*)$/.test(bzFold(v))) return null; const x = Number(bzFold(v)); return Number.isSafeInteger(x) ? x : null; }
  dt(n) { const v = this.a(n); if (!v || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:\d{2})$/.test(v)) return null; const t = Date.parse(v); return Number.isFinite(t) ? t : null; }
  url(n) {
    const v = this.a(n); if (!v || /\s/.test(v)) return null;
    if (/^https:\/\//.test(v) || /^\/(?!\/)/.test(v) || /^\.\.?\//.test(v)) return v;
    return /^[A-Za-z0-9._~%/-]+$/.test(v) && !v.includes(":") ? v : null;
  }
  bn() { const s = this._strings; return bzLocale(this) === "bn" && !!(s && s.bn && Object.keys(s.bn).length); }
  t(k, vars = {}) {
    const s = this._strings, loc = bzLocale(this);
    const over = this.s("label-" + kebab(k));
    let v = over || (s && s[loc] && s[loc][k]) || (s && s[k]) || (s && s.en && s.en[k]) || STR[k] || k;
    return String(v).replace(/\{(\w+)\}/g, (_, x) => vars[x] ?? "");
  }
  amt(p, sys) { return `<bdi class="am"><span class="tk" aria-hidden="true">৳</span>${bzMoney(p, sys, false)}</bdi>`; }
  dateStr(v, sys) {
    if (!v) return "";
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
    if (!m) return "";
    const mo = Number(m[2]); if (mo < 1 || mo > 12) return "";
    return `${bzDig(Number(m[3]), sys)} ${(this.bn() ? MOB : MO)[mo - 1]} ${bzDig(m[1], sys)}`;
  }
  dateMs(ms, sys) {
    const P = {};
    for (const p of new Intl.DateTimeFormat("en-GB-u-nu-latn", { timeZone: "Asia/Dhaka", year: "numeric", month: "numeric", day: "numeric" }).formatToParts(new Date(ms))) P[p.type] = Number(p.value);
    return `${bzDig(P.day, sys)} ${(this.bn() ? MOB : MO)[P.month - 1]} ${bzDig(P.year, sys)}`;
  }
  _d() {
    const loc = bzLocale(this);
    const sysP = bzSys(this, "M", loc), sysProse = bzSys(this, "P", loc);
    const pid = this.s("product-id"), name = this.s("name");
    const sponsored = this.b("sponsored"), sponsor = this.s("sponsor-name");
    const unavail = !pid || !name || (sponsored && !sponsor);
    const kind = this.e("kind", ["grid", "list-row"]) || "grid";
    const currency = this.a("currency");
    const curOk = currency === null || currency === "BDT";
    const price = this.m("price-poisha"), priceMax = this.m("price-max-poisha");
    const ps = this.e("price-state", ["available", "pending", "unavailable", "free"]);
    const freeReason = this.s("free-reason");
    let priceState = "unavailable";
    if (!curOk) priceState = "unavailable";
    else if (ps === "pending") priceState = "pending";
    else if (ps === "free" && freeReason && (price === null || price === 0)) priceState = "free";
    else if (ps === "unavailable" || ps === "free") priceState = "unavailable";
    else if (price !== null && price > 0) priceState = "available";
    else if (price === 0 && freeReason) priceState = "free";
    const range = priceState === "available" && priceMax !== null && priceMax > price;
    const ref = this.m("reference-price-poisha");
    const refKind = this.e("reference-kind", ["lowest-30d", "mrp", "previous"]);
    const showRef = priceState === "available" && !range && ref !== null && !!refKind && ref > price;
    let percent = null;
    if (showRef && refKind === "lowest-30d") {
      const p = bzPct(ref, price);
      if (p >= 5) percent = p;
    }
    const unit = this.m("unit-price-poisha"), unitLabel = this.s("unit-label");
    const avgRaw = this.a("rating-average"), cntRaw = this.a("rating-count");
    let avg = null, cnt = null;
    if (avgRaw !== null && /^(0|[1-9][0-9]*)(\.[0-9]+)?$/.test(bzFold(avgRaw))) avg = Number(bzFold(avgRaw));
    if (cntRaw !== null && /^(0|[1-9][0-9]*)$/.test(bzFold(cntRaw))) cnt = Number(bzFold(cntRaw));
    let rating = "none";
    if (avg !== null && cnt !== null && avg >= 0 && avg <= 5 && cnt >= 1) rating = "rated";
    else if ((avgRaw === null && cntRaw === null) || (cnt === 0 && (avgRaw === null || (avg !== null && avg >= 0 && avg <= 5)))) rating = "none";
    else rating = "unavailable";
    let stock = this.e("stock-state", ["unknown", "in-stock", "out-of-stock", "preorder", "backorder", "made-to-order", "discontinued"]) || "unknown";
    let count = this.i("stock-count");
    if (count !== null && count < 0) count = null;
    let th = this.i("stock-threshold");
    if (this.a("stock-threshold") === null) th = 5; else if (th === null || th < 1 || th > 10) th = null;
    const checked = this.dt("stock-checked-at"), serverNow = this.dt("server-now");
    let low = false, staleOut = false;
    if (stock === "in-stock" && count === 0) stock = "out-of-stock";
    if (stock === "in-stock" && count !== null && th !== null && count <= th) {
      /* Low-stock is a freshness claim: without both timestamps it
         does not render, matching stock-status. */
      const fresh = checked !== null && serverNow !== null
        && serverNow - checked <= 3600000 && checked - serverNow <= 3600000;
      low = fresh;
    }
    if (stock === "out-of-stock" && checked !== null && serverNow !== null && serverNow - checked > 86400000) staleOut = true;
    const listed = this.dt("listed-at");
    let isNew = false;
    if (listed !== null && serverNow !== null) {
      const age = serverNow - listed;
      isNew = age >= 0 && age <= 14 * 86400000;
    }
    const fulfil = this.e("fulfilment", ["marketplace", "seller", "pickup-only"]);
    const wishOffered = this.b("wishlist") || this.b("wishlisted");
    const wishlisted = this._wishOverride !== null ? this._wishOverride : this.b("wishlisted");
    const action = this.e("action", ["add", "none"]) || "add";
    const actionState = this.e("action-state", ["idle", "pending", "added", "subscribed"]) || "idle";
    const variantId = this.s("variant-id");
    const needVariant = (this.b("variant-required") && !variantId) || (range && !variantId);
    const disabled = this.b("disabled");
    const variant = this.e("variant", VARIANTS);
    const category = this.s("category-label");
    const verifiedBy = this.s("identity-checked-by");
    const verifiedAt = this.s("identity-checked-at");
    const identityChecked = this.b("seller-identity-checked") && !!verifiedBy
      && !!this.dateStr(verifiedAt, sysProse);
    const brand = this.s("brand-name");
    const brandShop = this.b("brand-shop") && !!brand;
    const sold = this.i("sold-count");
    const soldAsOf = this.s("sold-as-of");
    const soldOk = sold !== null && sold >= 0 && !!this.dateStr(soldAsOf, sysProse);
    const allocated = this.i("sale-allocated-count");
    const claimed = soldOk && allocated !== null && allocated > 0 && sold <= allocated
      ? Math.floor((sold * 100) / allocated) : null;
    const saleEndsAt = this.dt("sale-ends-at");
    const saleLive = saleEndsAt !== null && serverNow !== null && saleEndsAt > serverNow;
    return { variant, category, identityChecked, verifiedBy, verifiedAt,
      brandShop, brand, sold: soldOk ? sold : null, soldAsOf, claimed,
      saleEndsAt, saleLive, loc, sysP, sysProse, pid, name, sponsored, sponsor, unavail, kind,
      price, priceMax, priceState, freeReason, range, ref, refKind, showRef, percent,
      unit: unit !== null && unitLabel ? unit : null, unitLabel,
      avg, cnt, rating, stock, count, low, staleOut, checked, serverNow, listed, isNew,
      fulfil, wishOffered, wishlisted, action, actionState, variantId, needVariant, disabled };
  }
  _meta(d) {
    const T = (k, v) => this.t(k, v);
    if (d.disabled) return { critical: true, icon: "error-cross", cls: "strong", text: this.s("disabled-reason") || T("cardUnavailable") };
    const ship = this.dateStr(this.s("ship-date"), d.sysProse);
    if (d.stock === "out-of-stock") return { critical: true, icon: "error-cross", cls: "dg", text: T("stockOut"),
      extra: d.staleOut ? T("stockChecked", { date: this.dateMs(d.checked, d.sysProse) }) : "" };
    if (d.stock === "discontinued") return { critical: true, icon: "error-cross", cls: "dg", text: T("stockDiscontinued") };
    if (["preorder", "backorder", "made-to-order"].includes(d.stock)) {
      const key = d.stock === "preorder" ? "stockPreorder" : d.stock === "backorder" ? "stockBackorder" : "stockMadeToOrder";
      return { critical: true, icon: "clock", cls: "strong", text: ship ? T(key, { date: ship }) : T("stockShipsUnknown") };
    }
    if (d.low) return { critical: true, icon: "warning-triangle", cls: "wn", text: T("stockLow", { count: bzCount(d.count, d.sysProse) }) };
    const dstate = this.e("delivery-state", ["unknown", "pending", "exact", "range", "free", "pickup-only", "no-service"]) || "unknown";
    const dcharge = this.m("delivery-charge-poisha"), dmax = this.m("delivery-charge-max-poisha");
    const dreason = this.s("delivery-reason"), ddate = this.dateStr(this.s("delivery-date"), d.sysProse);
    let delivery = null, dIcon = "truck";
    if (dstate === "no-service") { delivery = T("deliveryNoService"); dIcon = "pin"; }
    else if (dstate === "pickup-only" && d.fulfil !== "pickup-only") { delivery = T("deliveryPickup"); dIcon = "pin"; }
    else if (dstate === "exact" && dcharge !== null) delivery = T("deliveryCharge", { amount: bzMoney(dcharge, d.sysP, false) });
    else if (dstate === "range" && dcharge !== null && dmax !== null && dmax > dcharge)
      delivery = T("deliveryRange", { low: bzMoney(dcharge, d.sysP, false), high: bzMoney(dmax, d.sysP, false) });
    else if (dstate === "free" && dreason) delivery = T("deliveryFree", { reason: dreason });
    else if (dstate === "pending" || dstate === "exact" || dstate === "range" || dstate === "free") delivery = T("deliveryPending");
    if (delivery && ddate && dstate !== "no-service" && dstate !== "pickup-only")
      delivery = [delivery, T("deliveryDate", { date: ddate })].join(" \u00b7 ");
    let codText = null;
    if (this.b("cod")) {
      const adv = this.m("cod-advance-poisha"), scope = this.s("cod-scope");
      if (adv !== null && adv > 0) codText = scope
        ? T("codAdvance", { amount: bzMoney(adv, d.sysP, false), scope })
        : T("codAdvanceNoScope");
      else codText = T("cod");
    }
    const seller = this.s("seller-name");
    const shipSeg = delivery && codText ? [delivery, codText].join(" \u00b7 ") : delivery || codText;
    const shipIcon = delivery ? dIcon : "pay-cod";
    if (dstate === "no-service" || (dstate === "pickup-only" && d.fulfil !== "pickup-only"))
      return { critical: true, icon: dIcon, cls: "strong", text: delivery };
    if (seller && shipSeg) return { icon: shipIcon, cls: "", seller, text: shipSeg };
    if (seller) return { icon: "store", cls: "", sellerOnly: true, text: T("seller", { seller }) };
    if (shipSeg) return { icon: shipIcon, cls: "", text: shipSeg };
    return null;
  }
  _ctaMode(d) {
    if (d.unavail || d.action === "none") return { mode: "none" };
    if (d.disabled) return { mode: "disabled", reason: this.s("disabled-reason") || this.t("cardUnavailable") };
    if (d.stock === "discontinued") return { mode: "disabled", reason: this.t("stockDiscontinued") };
    if (d.stock === "out-of-stock") {
      if (this.b("notify")) return { mode: "notify" };
      return { mode: "disabled", reason: this.t("stockOut") };
    }
    if (d.priceState === "pending") return { mode: "disabled", reason: this.t("pricePending") };
    if (d.priceState === "unavailable") return { mode: "disabled", reason: this.t("priceUnavailable") };
    if (d.needVariant) return { mode: "choose" };
    return { mode: "add" };
  }
  _render() {
    if (!this.R) return;
    const d = this._d(), R = this.R, T = (k, v) => this.t(k, v);
    R.art.lang = this.bn() ? "bn" : "en";
    R.art.classList.toggle("sp", d.sponsored && !d.unavail);
    R.art.classList.toggle("dim", ["out-of-stock", "discontinued"].includes(d.stock) && !d.unavail);
    R.art.setAttribute("aria-busy", this.b("loading") ? "true" : "false");
    const V = !d.unavail && d.variant ? d.variant : null;
    R.art.dataset.variant = V || "default";
    const slotted = R.slot.assignedNodes().length > 0 && !d.unavail;
    const imgUrl = d.unavail ? null : this.url("image");
    const showImg = !slotted && !!imgUrl && this._imgFailSrc !== imgUrl;
    let artKey = null, disclose = false;
    if (!slotted && !showImg) {
      const raw = this.s("art");
      if (d.unavail) artKey = raw && ART[raw] && raw !== "prod-no-photo" ? "prod-generic" : "prod-no-photo";
      else if (raw && ART[raw] && raw !== "prod-no-photo") { artKey = raw; disclose = true; }
      else if (raw) { artKey = "prod-generic"; disclose = true; }
      else artKey = "prod-no-photo";
    }
    R.slot.hidden = !slotted;
    if (showImg && this._imgSrc !== imgUrl) { R.img.src = imgUrl; this._imgSrc = imgUrl; }
    R.img.hidden = !showImg;
    if (artKey !== this._artKey) {
      R.artBox.innerHTML = artKey ? artSvg(artKey) : "";
      this._artKey = artKey;
    }
    R.artBox.hidden = !artKey;
    R.chipD.hidden = !disclose;
    if (disclose) R.chipD.innerHTML = `<span class="tx">${esc(T("illustration"))}</span>`;
    const showFulfil = !V && !d.unavail && (d.fulfil === "marketplace" || d.fulfil === "pickup-only");
    R.chipC.hidden = !showFulfil;
    if (showFulfil) {
      R.chipC.classList.toggle("mk", d.fulfil === "marketplace");
      R.chipC.innerHTML = icon(d.fulfil === "marketplace" ? "box" : "pin", 14) +
        `<span class="tx">${esc(T(d.fulfil === "marketplace" ? "fulfilmentMarketplace" : "fulfilmentPickup"))}</span>`;
    }
    const showNew = !V && !d.unavail && d.isNew && !showFulfil && !d.sponsored;
    R.chipA.hidden = !showNew;
    if (showNew) {
      R.chipA.innerHTML = `<span class="tx">${esc(T("new"))}</span>`;
      R.chipA.title = T("newListed", { date: this.dateMs(d.listed, d.sysProse) });
    }
    R.spon.hidden = !(d.sponsored && !d.unavail);
    if (!R.spon.hidden) R.spon.textContent = T("sponsoredBy", { sponsor: d.sponsor });
    const level = [2, 3, 4].includes(this.i("heading-level")) ? this.i("heading-level") : 3;
    if (level !== this._level) {
      const nh = document.createElement("h" + level);
      nh.setAttribute("part", "title");
      R.hd.replaceWith(nh); R.hd = nh; this._level = level;
    }
    const href = d.unavail || d.disabled ? null : this.url("href");
    const titleName = d.unavail ? T("cardUnavailable")
      : d.sponsored ? T("sponsoredName", { sponsor: d.sponsor, name: d.name }) : d.name;
    const titleText = d.unavail ? T("cardUnavailable") : d.name;
    const wantTag = d.unavail || d.disabled ? "span" : href ? "a" : "button";
    let tt = R.hd.firstElementChild;
    if (!tt || tt.tagName.toLowerCase() !== wantTag) {
      tt = document.createElement(wantTag);
      tt.className = "tt";
      if (wantTag === "button") tt.type = "button";
      R.hd.replaceChildren(tt);
      if (wantTag !== "span") tt.addEventListener("click", () => this._emitOpen("title"));
    }
    if (wantTag === "a") tt.href = href;
    tt.textContent = titleText;
    tt.title = titleText;
    if (wantTag !== "span") tt.setAttribute("aria-label", titleName);
    else tt.removeAttribute("aria-label");
    R.wish.hidden = d.unavail || !d.wishOffered;
    if (!R.wish.hidden) {
      const pend = this.b("wishlist-pending") || this._wishPending;
      R.wish.setAttribute("aria-pressed", d.wishlisted ? "true" : "false");
      R.wish.setAttribute("aria-label", T(d.wishlisted ? "wishlistRemove" : "wishlistAdd", { name: d.name }));
      R.wish.setAttribute("aria-disabled", d.disabled || pend ? "true" : "false");
      R.wish.setAttribute("aria-busy", pend ? "true" : "false");
      R.wish.innerHTML = `<span class="disc">${icon(d.wishlisted ? "heart-fill" : "heart", 18)}</span><span class="vh">${esc(T(d.wishlisted ? "saved" : "saveLabel"))}</span>`;
    }
    if (d.unavail) R.rating.innerHTML = "";
    else if (d.rating === "rated") {
      const avgCap = d.cnt === 1 ? d.avg : Math.min(4.9, Math.max(1.1, d.avg));
      const avgTxt = bzDig(avgCap.toFixed(1), d.sysP);
      const cntTxt = bzCount(d.cnt, d.sysProse);
      const vh = T("rating", { average: avgTxt }) + ", " +
        (d.cnt === 1 ? T("reviewCountOne") : T("reviewCount", { count: cntTxt }));
      const strip = `<span class="stars"><span class="base">${icon("star", 14).repeat(5)}</span><span class="fill" style="inline-size:${(d.avg / 5) * 100}%"><span class="in">${icon("star-fill", 14).repeat(5)}</span></span></span>`;
      const seller = this.s("seller-name");
      R.rating.innerHTML = `<span class="vh">${esc(vh)}</span><span class="row" aria-hidden="true">${strip}<span class="one">${icon("star-fill", 12)}</span><span class="avg">${esc(avgTxt)}</span><span class="cnt">(${esc(cntTxt)})</span>${seller ? `<span class="lseller"><span aria-hidden="true">·</span> ${esc(seller)}</span>` : ""}</span>`;
    } else {
      R.rating.innerHTML = `<span>${esc(T(d.rating === "none" ? "noRatings" : "ratingUnavailable"))}</span>`;
    }
    if (d.unavail) R.price.innerHTML = "";
    else if (d.priceState === "pending") R.price.innerHTML = `<span class="pend">${esc(T("pricePending"))}</span>`;
    else if (d.priceState === "unavailable") R.price.innerHTML = `<span class="unav">${esc(T("priceUnavailable"))}</span>`;
    else if (d.priceState === "free") {
      R.price.innerHTML = `<span class="vh">${esc(T("priceFree", { reason: d.freeReason }))}</span><span class="row" aria-hidden="true"><span>${esc(T("free"))}</span><span class="free-r">${esc(d.freeReason)}</span></span>`;
    } else {
      let vh, vis;
      if (d.range && !this.b("price-from")) {
        vh = T("priceRange", { low: bzMoney(d.price, d.sysP, false), high: bzMoney(d.priceMax, d.sysP, false) });
        vis = `${this.amt(d.price, d.sysP)}<span aria-hidden="true">–</span>${this.amt(d.priceMax, d.sysP)}`;
      } else if (this.b("price-from")) {
        vh = T("priceFrom", { amount: bzMoney(d.price, d.sysP, false) });
        vis = `<span class="ref">${esc(T("from"))}</span>${this.amt(d.price, d.sysP)}`;
      } else {
        const r = d.price % 100;
        vh = r ? T("pricePoisha", { taka: bzDig(bzGroup(Math.floor(d.price / 100)), d.sysP), poisha: bzDig(String(r).padStart(2, "0"), d.sysP) })
          : T("price", { amount: bzMoney(d.price, d.sysP, false) });
        vis = this.amt(d.price, d.sysP);
      }
      if (d.showRef) {
        const rk = d.refKind === "lowest-30d" ? "referenceLowest30d" : d.refKind === "mrp" ? "referenceMrp" : "referencePrevious";
        const sk = d.refKind === "lowest-30d" ? "refLowestShort" : d.refKind === "mrp" ? "refMrpShort" : "refPreviousShort";
        vh += ", " + T(rk, { amount: bzMoney(d.ref, d.sysP, false) });
        vis += `<span class="ref">${esc(T(sk))} ${d.refKind === "lowest-30d" ? `<s>${this.amt(d.ref, d.sysP)}</s>` : this.amt(d.ref, d.sysP)}</span>`;
      }
      if (d.percent !== null) {
        vh += ", " + T("percentOff", { percent: bzDig(d.percent, d.sysP) }) +
          ", " + T("save", { amount: bzMoney(d.ref - d.price, d.sysP, false) });
        vis += `<span class="tag">${bzDig(d.percent, d.sysP)}%</span>`;
      }
      if (d.unit !== null && !d.range) {
        vh += ", " + T("unitPrice", { amount: bzMoney(d.unit, d.sysP, false), unit: d.unitLabel });
        vis += `<span class="unit">${this.amt(d.unit, d.sysP)} ${esc(d.unitLabel)}</span>`;
      }
      R.price.innerHTML = `<span class="vh">${esc(vh)}</span><span class="row" aria-hidden="true">${vis}</span>`;
    }
    const meta = d.unavail ? null : this._meta(d);
    R.meta.className = "meta row" + (meta && meta.cls ? " " + meta.cls : "");
    if (!meta) R.meta.innerHTML = "";
    else {
      const vh = (meta.seller ? T("seller", { seller: meta.seller }) + ", " : "") + meta.text + (meta.extra ? ", " + meta.extra : "");
      const seg = meta.seller
        ? `<span class="seg-seller">${esc(meta.seller)}</span><span aria-hidden="true">·</span><span class="tx">${esc(meta.text)}</span>`
        : `<span class="tx">${esc(meta.text)}</span>`;
      R.meta.innerHTML = `<span class="vh">${esc(vh)}</span><span class="row" aria-hidden="true">${icon(meta.icon, 16)}${seg}</span>`;
      R.meta.title = vh;
    }
    R.vband.hidden = V !== "rickshaw-art";
    R.veyebrow.hidden = !(V && d.category);
    if (!R.veyebrow.hidden) R.veyebrow.textContent = d.category;
    const sellerName = this.s("seller-name");
    R.vseller.hidden = !(V && sellerName);
    if (!R.vseller.hidden) {
      const checked = d.identityChecked
        ? T("identityChecked", { verifier: d.verifiedBy, date: this.dateStr(d.verifiedAt, d.sysProse) }) : "";
      R.vseller.innerHTML = (d.identityChecked ? icon("check", 15) : "") +
        `<span class="tx">${esc(sellerName)}</span>` +
        (checked ? `<span class="vh">${esc(checked)}</span>` : "");
      R.vseller.title = checked || sellerName;
    }
    const dstate2 = this.e("delivery-state", ["unknown", "pending", "exact", "range", "free", "pickup-only", "no-service"]) || "unknown";
    const chips = [];
    if (V && dstate2 === "free" && this.s("delivery-reason"))
      chips.push({ tx: T("deliveryIncluded"), title: T("deliveryFree", { reason: this.s("delivery-reason") }) });
    if (V && this.b("cod")) chips.push({ tx: T("cod"), title: T("cod") });
    if (V && d.brandShop) chips.push({ tx: T("brandShop", { brand: d.brand }), title: T("brandShop", { brand: d.brand }) });
    if (V && d.fulfil === "marketplace") chips.push({ tx: T("fulfilmentMarketplace"), title: T("fulfilmentMarketplace") });
    R.vchips.hidden = !chips.length;
    if (chips.length) R.vchips.innerHTML = chips.map((ch) =>
      `<i title="${esc(ch.title)}">${esc(ch.tx)}</i>`).join("");
    R.vsave.hidden = !(V && d.percent !== null);
    if (!R.vsave.hidden) {
      const rk = d.refKind === "lowest-30d" ? "refLowestShort" : d.refKind === "mrp" ? "refMrpShort" : "refPreviousShort";
      R.vsave.textContent = T("save", { amount: bzMoney(d.ref - d.price, d.sysP, false) }) +
        ", " + T(rk) + " " + T("percentOff", { percent: bzDig(d.percent, d.sysP) });
    }
    const dcharge2 = this.m("delivery-charge-poisha");
    const meta2 = [];
    if (V && d.sold !== null) meta2.push(T("soldCount", { count: bzCount(d.sold, d.sysProse), date: this.dateStr(d.soldAsOf, d.sysProse) }));
    if (V && dstate2 === "exact" && dcharge2 !== null)
      meta2.push(T("deliveryCharge", { amount: bzMoney(dcharge2, d.sysP, false) }));
    R.vmeta2.hidden = !meta2.length;
    if (meta2.length) R.vmeta2.innerHTML = meta2.map((tx) => `<span>${esc(tx)}</span>`).join("");
    R.vstock.hidden = !(V === "deal-machine" && d.claimed !== null);
    if (!R.vstock.hidden) {
      R.vstock.firstElementChild.style.inlineSize = d.claimed + "%";
      R.vstock.title = T("claimedPercent", { percent: bzDig(d.claimed, d.sysP) });
    }
    R.voff.hidden = !(V && d.percent !== null);
    if (!R.voff.hidden) R.voff.textContent = "-" + bzDig(d.percent, d.sysP) + "%";
    R.vflash.hidden = !(V === "deal-machine" && (d.saleLive || d.claimed !== null));
    if (!R.vflash.hidden) {
      const ends = d.saleLive ? T("saleEnds", { date: this.dateMs(d.saleEndsAt, d.sysProse) }) : "";
      const cl = d.claimed !== null ? T("claimedPercent", { percent: bzDig(d.claimed, d.sysP) }) : "";
      R.vflash.innerHTML = `<span>${esc(T("flashSale"))}</span><span>${esc([ends, cl].filter(Boolean).join(", "))}</span>`;
    }
    R.meta.classList.toggle("vhide", !!V && !(meta && meta.critical));
    const c = this._ctaMode(d);
    R.cta.hidden = c.mode === "none";
    if (c.mode !== "none") {
      const pending = this._ctaPending || d.actionState === "pending" || this.b("loading");
      let label, name, ic;
      if (c.mode === "notify" && d.actionState === "subscribed") {
        label = T("notifySubscribed"); name = T("notifySubscribedName", { name: d.name }); ic = "check";
      } else if (c.mode === "notify") {
        label = T("notifyMe"); name = T("notifyMeName", { name: d.name }); ic = "bell";
      } else if (c.mode === "choose") {
        label = T("chooseOptions"); name = T("chooseOptionsName", { name: d.name }); ic = "cart";
      } else if (c.mode === "add" && d.actionState === "added" && !this._echoDone) {
        label = T("added"); name = T("addedName", { name: d.name }); ic = "check";
        if (!this._echoTimer) this._echoTimer = setTimeout(() => {
          this._echoTimer = null; this._echoDone = true; this._render();
        }, 1600);
      } else {
        label = T("addToCart"); name = T("addToCartName", { name: d.name }); ic = "cart";
      }
      const dis = c.mode === "disabled";
      if (dis) name = T("actionDisabled", { action: name, reason: c.reason });
      R.cta.setAttribute("aria-label", name);
      R.cta.setAttribute("aria-disabled", dis || pending ? "true" : "false");
      R.cta.setAttribute("aria-busy", pending ? "true" : "false");
      R.cta.innerHTML = pending
        ? `<span class="spn">${icon("spinner-arc", 18)}</span><span>${esc(label)}</span><span class="vh">${esc(T("stillWorking"))}</span>`
        : `${icon(ic, 18)}<span>${esc(label)}</span>`;
    }
    const errCode = this.e("error", ["add-failed", "price-changed", "stock-changed", "notify-failed", "wishlist-failed", "invalid-data"]);
    R.err.hidden = !errCode || d.unavail;
    if (!R.err.hidden) {
      const key = { "add-failed": "errorAddFailed", "price-changed": "errorPriceChanged",
        "stock-changed": "errorStockChanged", "notify-failed": "errorNotifyFailed",
        "wishlist-failed": "errorWishlistFailed", "invalid-data": "errorInvalidData" }[errCode];
      R.err.innerHTML = `${icon("error-cross", 16)}<span>${esc(T("error", { reason: T(key) }))}</span>`;
    }
    this._mode = c.mode;
  }
  _emitOpen(origin) {
    const d = this._d();
    if (d.unavail || d.disabled) return;
    this.dispatchEvent(new CustomEvent("bz-product-open", { bubbles: true, composed: true,
      detail: { productId: d.pid, variantId: d.variantId, sellerId: this.s("seller-id"),
        sponsored: d.sponsored, origin } }));
  }
  _onWish() {
    const d = this._d();
    if (d.unavail || d.disabled || this.b("wishlist-pending") || this._wishPending) return;
    const value = !d.wishlisted, previousValue = d.wishlisted;
    const ev = new CustomEvent("bz-wishlist-toggle", { bubbles: true, composed: true, cancelable: true,
      detail: { productId: d.pid, variantId: d.variantId, value, previousValue, sequence: ++this._seq } });
    if (this.dispatchEvent(ev)) {
      this._wishOverride = value; this._wishPending = true; this._render();
    }
  }
  _onCta() {
    const d = this._d(), c = this._ctaMode(d);
    if (c.mode === "none" || c.mode === "disabled" || this._ctaPending ||
        d.actionState === "pending" || this.b("loading")) return;
    if (c.mode === "choose") { this._emitOpen("choose-options"); return; }
    if (c.mode === "notify") {
      if (d.actionState === "subscribed") return;
      this._ctaPending = true; this._render();
      this.dispatchEvent(new CustomEvent("bz-restock-subscribe", { bubbles: true, composed: true,
        detail: { productId: d.pid, variantId: d.variantId, sellerId: this.s("seller-id") } }));
      return;
    }
    this._ctaPending = true; this._render();
    this.dispatchEvent(new CustomEvent("bz-cart-add", { bubbles: true, composed: true,
      detail: { productId: d.pid, variantId: d.variantId, sellerId: this.s("seller-id"),
        quantity: 1, pricePoisha: d.priceState === "free" ? 0 : d.price, currency: "BDT" } }));
  }
}
for (const a of BASE) {
  const p = a.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  Object.defineProperty(BzProductCard.prototype, p, {
    get() { return BOOLS.has(a) ? this.hasAttribute(a) : this.getAttribute(a); },
    set(v) {
      if (BOOLS.has(a)) { if (v) this.setAttribute(a, ""); else this.removeAttribute(a); }
      else if (v === null || v === undefined) this.removeAttribute(a);
      else this.setAttribute(a, String(v));
    }
  });
}
if (!customElements.get("bz-product-card")) customElements.define("bz-product-card", BzProductCard);
