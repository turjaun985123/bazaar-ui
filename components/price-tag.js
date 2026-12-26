/**
 * bz-price-tag — the one price grammar. Integer poisha only; legacy
 * float price/old-price/currency/size are deleted, no shim. A
 * reference renders only with a declared reference-kind; only
 * lowest-30d earns percent/save (floored, capped 99, card chip
 * suppressed below 5). MRP/previous render unstruck with their label
 * (previous always dated, visible on every surface) so no withheld
 * saving is implied. Absent/invalid price is unavailable, never zero.
 * Pending delivery is never Free; Free always carries its reason;
 * EMI is detail-only with total payable and extra cost, never
 * derived. Presentational: no events, no slots, no icons (percent
 * and tag icons are banned in the price row). Every string is
 * overridable by its *-label attribute, then the strings catalog.
 * Bangla draft is gated (BN_REVIEWED=false): bn renders labelled
 * English fallback with lang="en"; no Bangla claim is made. variant: loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay; absent/unknown=default.
 */
const BN_REVIEWED = false;
/* bz-strings:begin */
const STRINGS = { en: {
fallbackNote:"Bangla translation is in review; showing English.",
pending:"Price updating",unavailable:"Price unavailable",
free:"Free · {reason}",freeAria:"Free, {reason}",
from:"From {amount}",fromAria:"From {amount}",
range:"{low} – {high}",rangeAria:"{low} to {high}",
estimated:"Estimated {amount}",estimatedAria:"Estimated {amount}",
off:"{pct}% off",percentAria:"{pct} percent off",
save:"Save {amount}",saveOff:"Save {amount} · {pct}% off",
saveAria:"Save {amount}, {pct} percent off",saveAmountAria:"Save {amount}",
lowest:"Lowest in 30 days {amount}",
lowestAria:"Lowest price in 30 days: {amount}",
mrp:"MRP {amount}",mrpAria:"MRP {amount}",
was:"Was {amount} on {date}",wasAria:"Was {amount} on {date}",
unit:"{amount} / {denominator}",unitAria:"{amount} per {denominator}",
deliveryPending:"Delivery charge calculated at checkout",
deliveryExact:"Delivery {amount}",
deliveryRange:"Delivery {low} – {high} by zone",
deliveryRangeAria:"Delivery {low} to {high} by zone",
deliveryFree:"Free delivery · {reason}",
deliveryFreeAria:"Free delivery, {reason}",
taxIncluded:"VAT included",taxAdded:"VAT added at checkout",
subtotal:"Subtotal",beforeDelivery:"before delivery",
rowAria:"{label} {amount}",rowBeforeAria:"{label} {amount}, before delivery",
minusAria:"minus {amount}",
changed:"Was {was} · Now {now}",
changedUpAria:"Price increased. Was {was}, now {now}",
changedDownAria:"Price decreased. Was {was}, now {now}",
emi:"EMI {monthly} × {months} months",
emiTotal:"Total payable {total} · Extra cost {extra} over cash price",
emiZero:"Total payable {total} · {pct}% EMI — same as cash price",
emiAria:"EMI {monthly} times {months} months. Total payable {total}. Extra cost {extra} over cash price",
emiZeroAria:"EMI {monthly} times {months} months. Total payable {total}, zero percent, same as cash price",
emiTerms:"EMI terms",
takaAria:"{amount} taka",takaPoishaAria:"{amount} taka {poisha} poisha" } };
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
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/* Alias block: canonical seat-85 values as light-dark() fallbacks
   behind host --bz-* tokens (apply-rulings R-02). */
const TOK = [["text","1D2A23","F7ECDE"],["text-muted","4C5A50","CDBFAC"],
["border","D9CFB8","4B463F"],["sale-soft","F2E7E3","3B242A"],
["sale-text","7C1D2E","FF6FA4"],["primary-text","06444A","41CBEB"],
["surface-muted","F0E7D3","272421"],["focus-inner","FFFFFF","0D1114"],
["focus-ring","063F4A","A2D8FF"]];
const ALIAS = TOK.map((t) =>
  `--_${t[0]}:var(--bz-${t[0]},light-dark(#${t[1]},#${t[2]}));`).join("");
const CSS = `:host{${ALIAS}
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;
--_s1:var(--bz-space-1,.125rem);--_s2:var(--bz-space-2,.25rem);
--_s3:var(--bz-space-3,.375rem);--_s4:var(--bz-space-4,.5rem);
--_s5:var(--bz-space-5,.75rem);--_tk-gap:.06em;--_chip-h:1.5rem;
--_radius:var(--bz-radius-sm,8px);
display:block;color-scheme:light dark;font-family:var(--_font);color:var(--_text)}
:host([theme="dark"]){color-scheme:dark}:host([theme="light"]){color-scheme:light}
*{box-sizing:border-box}
.root{font-variant-numeric:tabular-nums;line-height:1.3}
.root[lang="bn"]{line-height:1.45}
.row{display:flex;flex-wrap:wrap;align-items:baseline;column-gap:var(--_s4);row-gap:var(--_s2)}
.stack{display:block}
.amt{white-space:nowrap;unicode-bidi:isolate;direction:ltr;font-variant-numeric:tabular-nums}
.tk{font-size:.82em;font-weight:inherit;color:inherit;margin-inline-end:var(--_tk-gap)}
.price{font-weight:700;color:var(--_text);line-height:1.2}
.root[lang="bn"] .price{line-height:1.35}
[data-context="card"] .price{font-size:1.125rem}
[data-context="card-wide"] .price{font-size:1.25rem}
[data-context="detail"] .price{font-size:1.75rem}
[data-context="sticky-bar"] .price{font-size:1.125rem}
[data-context="cart-line"] .price{font-size:1rem}
[data-context="cart-subtotal"] .price{font-size:1.125rem}
[data-context="summary-row"] .price{font-size:.9375rem;font-weight:400}
[data-context="summary-row"] .price.strong{font-weight:600}
[data-context="summary-total"] .price{font-size:1.25rem}
.ref{color:var(--_text-muted);font-weight:400;font-size:.875rem}
[data-context="card-wide"] .ref{font-size:.9375rem}
[data-context="detail"] .ref{font-size:1rem}
[data-context="sticky-bar"] .ref{font-size:.8125rem}
[data-context="sticky-bar"] .ref .tk{font-size:1em}
.wasfig{color:var(--_text-muted)}
.wasfig .amt{text-decoration:line-through;text-decoration-thickness:.0625em}
.chip{display:inline-flex;align-items:center;align-self:center;height:var(--_chip-h);
padding:0 var(--_s4);border-radius:var(--_radius);background:var(--_sale-soft);
color:var(--_sale-text);font-size:.75rem;font-weight:700;line-height:1.2;white-space:nowrap}
.save{color:var(--_sale-text);font-size:.9375rem;font-weight:600;margin-block-start:var(--_s2)}
.basis{margin-block-start:var(--_s1)}
.pct{color:var(--_sale-text);font-size:.8125rem;font-weight:600;white-space:nowrap}
.small{color:var(--_text-muted);font-size:.8125rem;font-weight:400}
.small .tk{font-size:1em}
.unit{margin-block-start:var(--_s1)}
.adj{margin-block-start:var(--_s3)}
.tax{font-size:.75rem}
.root[lang="bn"] .tax{font-size:.8125rem}
.state{color:var(--_text-muted);font-weight:400;font-size:.875rem}
[data-context="detail"] .state{font-size:1rem}
.freeword{font-weight:700;color:var(--_text);line-height:1.2}
[data-context="card"] .freeword,[data-context="sticky-bar"] .freeword{font-size:1.125rem}
[data-context="card-wide"] .freeword,[data-context="summary-total"] .freeword{font-size:1.25rem}
[data-context="detail"] .freeword{font-size:1.75rem}
[data-context="cart-line"] .freeword{font-size:1rem}
[data-context="cart-subtotal"] .freeword{font-size:1.125rem}
[data-context="summary-row"] .freeword{font-size:.9375rem}
.emi{margin-block-start:var(--_s5);padding-block-start:var(--_s5);
border-block-start:1px solid var(--_border);font-size:.9375rem}
.emi .fig{font-weight:600;color:var(--_text)}
.emi .sub{color:var(--_text-muted);font-size:.8125rem;margin-block-start:var(--_s1)}
.emi .sub .amt{color:var(--_text)}
.lender{color:var(--_text-muted);font-size:.8125rem;margin-block-start:var(--_s1)}
a.terms{color:var(--_primary-text);font-size:.8125rem;text-decoration:underline;
display:inline-flex;align-items:center;min-height:44px;padding-inline:var(--_s2)}
a.terms:focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;
box-shadow:0 0 0 2px var(--_focus-inner)}
.ledger{display:flex;align-items:baseline;gap:var(--_s4);padding-block:var(--_s2)}
.ledger .lab{flex:1 1 auto;min-width:0}
.ledger .qual{display:block;color:var(--_text-muted);font-size:.8125rem}
.ledger .cell{flex:none;text-align:end}
.sign{display:inline-block;width:1ch;text-align:center}
.skel{display:block;min-height:1.35em}
.skel i{display:block;width:5.5em;max-width:100%;height:1em;border-radius:var(--_radius);
background:var(--_surface-muted)}
.note{color:var(--_text-muted);font-size:.8125rem;margin-block-start:var(--_s3)}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media(forced-colors:active){
.price,.freeword,.emi .fig{color:CanvasText}
.ref,.small,.state,.save,.pct,.lender,.note,.ledger .qual{color:CanvasText}
.chip{background:Canvas;color:CanvasText;border:1px solid CanvasText}
.emi{border-block-start:1px solid CanvasText}
.skel i{background:Canvas;border:1px solid CanvasText}
a.terms{color:LinkText}
a.terms:focus-visible{outline:3px solid Highlight;box-shadow:none}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
.chip{overflow:hidden;text-overflow:ellipsis;min-inline-size:0;max-inline-size:100%}
/* Design variants: .root[data-variant] marker; default above
   unchanged. Pricing semantics and strings are untouched. */
.root{--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-sand:#FFD9B8;--_v-sand2:#FFE7CF;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-mint:#E8F7EE;--_v-mint-deep:#BFE0D6;--_v-teal-soft:#C7F0EA;--_v-amber-dark:#E08A00;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;--_v-gold-pale:#FFF3CF;--_v-gold2:#FFE0A1;--_accent:var(--bz-accent,#F0A202);--_primary:var(--bz-primary,light-dark(#09555B,#1DA3C2));--_sp1:var(--_s1);--_sp2:var(--_s2);--_sp3:var(--_s3);--_sp4:var(--_s4);--_sp5:var(--_s5);--_sp6:var(--bz-space-6,1rem)}
.dv{position:relative;padding:var(--_sp6);border-radius:20px;box-shadow:0 20px 44px color-mix(in srgb,var(--_v-ink) 28%,transparent)}
.dv .row{column-gap:var(--_sp4);row-gap:var(--_sp2)}
.dv .price,.dv .freeword{font-weight:800;letter-spacing:-.02em}
.dv[data-context="card"] .price,.dv[data-context="card"] .freeword,.dv[data-context="sticky-bar"] .price,.dv[data-context="sticky-bar"] .freeword{font-size:1.375rem}
.dv[data-context="card-wide"] .price,.dv[data-context="card-wide"] .freeword{font-size:1.5rem}
.dv[data-context="detail"] .price,.dv[data-context="detail"] .freeword{font-size:2.25rem}
.dv[data-context="cart-line"] .price,.dv[data-context="cart-line"] .freeword{font-size:1.125rem}
.dv[data-context="cart-subtotal"] .price,.dv[data-context="cart-subtotal"] .freeword,.dv[data-context="summary-total"] .price,.dv[data-context="summary-total"] .freeword{font-size:1.375rem}
.dv[data-context="summary-row"] .price,.dv[data-context="summary-row"] .freeword{font-size:1rem}
.dv .ref{font-weight:600}
.dv .chip{height:auto;min-height:1.75rem;padding:var(--_sp1) var(--_sp4);border-radius:999px;font-weight:900}
.dv .save,.dv .pct{font-weight:800}
.dv .emi{border-radius:14px}
.dv a.terms{padding:var(--_sp2) var(--_sp4);font-weight:800;border-radius:999px;text-decoration:none}
.dv a.terms:hover{text-decoration:underline;text-underline-offset:3px}
.dv a.terms:focus-visible{outline:3px solid var(--_v-ink);outline-offset:2px;box-shadow:0 0 0 5px var(--_accent)}
.dv .skel i{height:1.25em;border-radius:999px}
.dv .ledger{padding-block:var(--_sp3)}
.dv-loud-bazaar{background:var(--_v-cream);color:var(--_text);border:2px solid var(--_primary);border-radius:56px 56px 20px 20px;padding-block-start:calc(var(--_sp6) + var(--_sp4));box-shadow:0 18px 36px color-mix(in srgb,var(--_v-amber-dark) 42%,transparent)}
.dv-loud-bazaar::before{content:"";position:absolute;inset:var(--_sp2);border:2px dashed var(--_v-gold);border-radius:48px 48px 14px 14px;pointer-events:none}
.dv-loud-bazaar .price,.dv-loud-bazaar .freeword{color:var(--_sale-text)}
.dv-loud-bazaar .freeword{text-transform:uppercase;letter-spacing:.01em}
.dv-loud-bazaar .price.wasfig{color:color-mix(in srgb,var(--_sale-text) 62%,var(--_v-cream))}
.dv-loud-bazaar .tk{color:var(--_primary-text)}
.dv-loud-bazaar .chip{background:var(--_v-marigold);color:var(--_v-ink);transform:rotate(-2deg);box-shadow:0 8px 18px color-mix(in srgb,var(--_v-marigold) 48%,transparent)}
.dv-loud-bazaar .ref{color:var(--_primary-text)}
.dv-loud-bazaar .small,.dv-loud-bazaar .state,.dv-loud-bazaar .note,.dv-loud-bazaar .lender,.dv-loud-bazaar .ledger .qual{color:color-mix(in srgb,var(--_primary-text) 82%,var(--_v-cream))}
.dv-loud-bazaar .save,.dv-loud-bazaar .pct{color:var(--_v-red)}
.dv-loud-bazaar .emi{border-block-start:2px dashed var(--_v-marigold)}
.dv-loud-bazaar .emi .fig{color:var(--_sale-text)}
.dv-loud-bazaar a.terms{background:var(--_v-teal-soft);color:var(--_primary-text)}
.dv-loud-bazaar .skel i{background:var(--_v-mint-deep)}
.dv-loud-bazaar .ledger .lab{font-weight:700}
.dv-premium-river{background:color-mix(in srgb,var(--_primary) 76%,var(--_v-night));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_accent) 44%,transparent);border-radius:8px;box-shadow:0 22px 44px color-mix(in srgb,var(--_v-night) 55%,transparent)}
.dv-premium-river .price,.dv-premium-river .freeword{font-family:serif;font-weight:400;letter-spacing:0;color:var(--_v-cream)}
.dv-premium-river .price.wasfig{color:color-mix(in srgb,var(--_v-cream) 62%,var(--_primary))}
.dv-premium-river .tk{color:var(--_accent)}
.dv-premium-river .chip{background:transparent;border:1px solid var(--_accent);border-radius:0;color:var(--_accent);text-transform:uppercase;letter-spacing:.12em}
.dv-premium-river .ref,.dv-premium-river .small,.dv-premium-river .state,.dv-premium-river .note,.dv-premium-river .lender,.dv-premium-river .ledger .qual,.dv-premium-river .emi .sub{color:color-mix(in srgb,var(--_v-cream) 76%,var(--_primary))}
.dv-premium-river .save,.dv-premium-river .pct{color:var(--_v-gold2)}
.dv-premium-river .emi{border-block-start:1px solid color-mix(in srgb,var(--_accent) 40%,transparent);border-radius:0}
.dv-premium-river .emi .fig{color:var(--_v-cream)}
.dv-premium-river .emi .sub .amt{color:var(--_v-gold-soft)}
.dv-premium-river a.terms{color:var(--_accent);text-transform:uppercase;letter-spacing:.13em;border-radius:0}
.dv-premium-river a.terms:focus-visible{outline:3px solid var(--_v-cream);outline-offset:2px}
.dv-premium-river .skel i{background:color-mix(in srgb,var(--_v-cream) 18%,transparent);border-radius:0}
.dv-premium-river .ledger .lab{color:var(--_v-cream)}
.dv-neo-brutal{background:var(--_v-paper);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:8px 8px 0 var(--_v-ink)}
.dv-neo-brutal .price,.dv-neo-brutal .freeword{color:var(--_v-ink);text-transform:uppercase}
.dv-neo-brutal .price.wasfig{color:color-mix(in srgb,var(--_v-ink) 62%,var(--_v-paper))}
.dv-neo-brutal .tk{color:var(--_v-red)}
.dv-neo-brutal .chip{background:var(--_v-pink);color:var(--_v-ink);border:2px solid var(--_v-ink);border-radius:0;box-shadow:3px 3px 0 var(--_v-ink);transform:rotate(-3deg);text-transform:uppercase}
.dv-neo-brutal .ref,.dv-neo-brutal .small,.dv-neo-brutal .note,.dv-neo-brutal .lender,.dv-neo-brutal .ledger .qual,.dv-neo-brutal .emi .sub,.dv-neo-brutal .emi .sub .amt{color:var(--_v-ink)}
.dv-neo-brutal .state{display:inline-block;padding:var(--_sp2) var(--_sp4);background:var(--_v-yellow);color:var(--_v-ink);border:2px solid var(--_v-ink);font-weight:800;text-transform:uppercase}
.dv-neo-brutal .save,.dv-neo-brutal .pct{color:var(--_v-red);text-transform:uppercase}
.dv-neo-brutal .emi{border-block-start:3px solid var(--_v-ink);border-radius:0}
.dv-neo-brutal .emi .fig{display:inline-block;padding:var(--_sp1) var(--_sp3);background:var(--_v-lilac-soft);color:var(--_v-ink)}
.dv-neo-brutal a.terms{background:var(--_v-blue-soft);color:var(--_v-ink);border:2px solid var(--_v-ink);border-radius:0;box-shadow:3px 3px 0 var(--_v-ink);text-transform:uppercase}
.dv-neo-brutal .skel i{background:var(--_v-green-soft);border:2px solid var(--_v-ink);border-radius:0}
.dv-neo-brutal .ledger .lab{font-weight:800;text-transform:uppercase}
.dv-rickshaw-art{background:radial-gradient(circle at 50% 0,var(--_v-gold-pale),var(--_v-paper) 72%);color:var(--_text);border:2px solid color-mix(in srgb,var(--_v-green) 45%,transparent);border-radius:20px;padding-block-start:calc(var(--_sp6) + var(--_sp5))}
.dv-rickshaw-art::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:14px;border-radius:18px 18px 0 0;background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_primary) 78px 104px)}
.dv-rickshaw-art .price,.dv-rickshaw-art .freeword{color:var(--_v-green-dark)}
.dv-rickshaw-art .price.wasfig{color:color-mix(in srgb,var(--_v-green-dark) 68%,var(--_v-paper))}
.dv-rickshaw-art .tk{color:var(--_v-red)}
.dv-rickshaw-art .chip{background:var(--_v-red);color:var(--_v-cream);border:2px dashed var(--_v-gold)}
.dv-rickshaw-art .ref{color:var(--_v-green-dark)}
.dv-rickshaw-art .small,.dv-rickshaw-art .note,.dv-rickshaw-art .lender,.dv-rickshaw-art .ledger .qual,.dv-rickshaw-art .emi .sub{color:color-mix(in srgb,var(--_v-green-dark) 80%,var(--_v-paper))}
.dv-rickshaw-art .state{color:var(--_v-red);font-weight:700}
.dv-rickshaw-art .save,.dv-rickshaw-art .pct{color:var(--_v-red)}
.dv-rickshaw-art .emi{background:var(--_v-mint);border:2px dashed color-mix(in srgb,var(--_v-green) 45%,transparent);padding:var(--_sp4)}
.dv-rickshaw-art .emi .fig,.dv-rickshaw-art .emi .sub .amt{color:var(--_v-green-dark)}
.dv-rickshaw-art a.terms{background:var(--_v-green);color:var(--_v-cream)}
.dv-rickshaw-art .skel i{background:var(--_v-gold-soft)}
.dv-rickshaw-art .ledger .lab{color:var(--_v-green-dark);font-weight:700}
.dv-swiss-grid{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-block-start:8px solid var(--_v-swiss);border-radius:0;box-shadow:none}
.dv-swiss-grid .row{padding-block-end:var(--_sp3);border-block-end:4px solid var(--_v-ink)}
.dv-swiss-grid .price,.dv-swiss-grid .freeword{color:var(--_v-ink);letter-spacing:-.03em}
.dv-swiss-grid .price.wasfig{color:color-mix(in srgb,var(--_v-ink) 60%,var(--_v-paper))}
.dv-swiss-grid .tk{color:var(--_v-swiss)}
.dv-swiss-grid .chip{background:var(--_v-swiss);color:var(--_v-cream);border-radius:0;text-transform:uppercase;letter-spacing:.08em}
.dv-swiss-grid .ref,.dv-swiss-grid .small,.dv-swiss-grid .note,.dv-swiss-grid .lender,.dv-swiss-grid .ledger .qual,.dv-swiss-grid .emi .fig,.dv-swiss-grid .emi .sub,.dv-swiss-grid .emi .sub .amt{color:var(--_v-ink)}
.dv-swiss-grid .state{color:var(--_v-swiss);font-weight:800;text-transform:uppercase;letter-spacing:.08em}
.dv-swiss-grid .save,.dv-swiss-grid .pct{color:var(--_v-swiss);text-transform:uppercase;letter-spacing:.04em}
.dv-swiss-grid .emi{border-block-start:2px solid var(--_v-ink);border-radius:0}
.dv-swiss-grid a.terms{background:var(--_v-grey);color:var(--_v-ink);border-radius:0;text-transform:uppercase;letter-spacing:.08em}
.dv-swiss-grid .skel i{background:var(--_v-grey);border-radius:0}
.dv-swiss-grid .ledger{border-block-end:2px solid var(--_v-ink)}
.dv-swiss-grid .ledger .lab{text-transform:uppercase;letter-spacing:.06em;font-weight:700}
.dv-night-market{background:linear-gradient(150deg,var(--_v-night),var(--_v-indigo));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 48%,transparent);border-radius:24px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 36%,transparent),0 22px 48px color-mix(in srgb,var(--_v-magenta) 30%,transparent)}
.dv-night-market::before{content:"";position:absolute;inset:var(--_sp2);border:1px solid color-mix(in srgb,var(--_v-lilac) 32%,transparent);border-radius:18px;pointer-events:none}
.dv-night-market .price,.dv-night-market .freeword{color:var(--_v-cream);text-shadow:0 0 18px color-mix(in srgb,var(--_v-magenta) 55%,transparent)}
.dv-night-market .price.wasfig{color:color-mix(in srgb,var(--_v-cream) 62%,var(--_v-indigo));text-shadow:none}
.dv-night-market .tk{color:var(--_v-lilac)}
.dv-night-market .chip{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream);box-shadow:0 10px 24px color-mix(in srgb,var(--_v-magenta) 42%,transparent)}
.dv-night-market .ref,.dv-night-market .small,.dv-night-market .note,.dv-night-market .lender,.dv-night-market .ledger .qual,.dv-night-market .emi .sub{color:color-mix(in srgb,var(--_v-cream) 74%,var(--_v-violet))}
.dv-night-market .state{color:var(--_v-pink-soft);font-weight:700}
.dv-night-market .save,.dv-night-market .pct{color:var(--_v-magenta)}
.dv-night-market .emi{border-block-start:1px solid color-mix(in srgb,var(--_v-cream) 18%,transparent)}
.dv-night-market .emi .fig{color:var(--_v-cream)}
.dv-night-market .emi .sub .amt{color:var(--_v-lilac)}
.dv-night-market a.terms{background:color-mix(in srgb,var(--_v-cream) 8%,transparent);color:var(--_v-lilac);border:1px solid color-mix(in srgb,var(--_v-lilac) 42%,transparent)}
.dv-night-market a.terms:focus-visible{outline:3px solid var(--_v-cream);outline-offset:2px}
.dv-night-market .skel i{background:color-mix(in srgb,var(--_v-violet) 34%,var(--_v-indigo))}
.dv-night-market .ledger .lab{color:var(--_v-cream)}
.dv-deal-machine{background:linear-gradient(160deg,var(--_v-cream2),var(--_v-sand2));color:var(--_v-ink);border:2px solid var(--_v-sand);border-block-start:6px solid var(--_v-orange);border-radius:12px;padding:var(--_sp5);box-shadow:0 16px 34px color-mix(in srgb,var(--_v-orange) 30%,transparent)}
.dv-deal-machine .row{column-gap:var(--_sp3)}
.dv-deal-machine .price,.dv-deal-machine .freeword{color:var(--_v-ink);font-style:italic;font-weight:900}
.dv-deal-machine .freeword{color:var(--_v-orange);text-transform:uppercase}
.dv-deal-machine .price.wasfig{color:color-mix(in srgb,var(--_v-ink) 60%,var(--_v-cream2));font-style:normal}
.dv-deal-machine .tk{color:var(--_v-orange)}
.dv-deal-machine .chip{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));color:var(--_v-ink);border-radius:8px;transform:rotate(-2deg);text-transform:uppercase;font-style:italic;box-shadow:0 8px 18px color-mix(in srgb,var(--_v-orange) 38%,transparent)}
.dv-deal-machine .ref{color:var(--_v-ink)}
.dv-deal-machine .small,.dv-deal-machine .note,.dv-deal-machine .lender,.dv-deal-machine .ledger .qual,.dv-deal-machine .emi .sub{color:color-mix(in srgb,var(--_v-ink) 74%,var(--_v-orange))}
.dv-deal-machine .state{color:var(--_v-red);font-weight:900;text-transform:uppercase;font-style:italic}
.dv-deal-machine .save,.dv-deal-machine .pct{color:var(--_v-red)}
.dv-deal-machine .emi{border-block-start:2px dashed var(--_v-orange)}
.dv-deal-machine .emi .fig,.dv-deal-machine .emi .sub .amt{color:var(--_v-ink)}
.dv-deal-machine a.terms{background:var(--_v-yellow);color:var(--_v-ink);border-radius:8px;text-transform:uppercase}
.dv-deal-machine .skel i{background:var(--_v-sand);border-radius:8px}
.dv-deal-machine .ledger .lab{font-weight:800}
.dv-soft-clay{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border:1px solid var(--_v-clay-pale);border-radius:32px;box-shadow:0 20px 40px color-mix(in srgb,var(--_v-clay) 22%,transparent)}
.dv-soft-clay .price,.dv-soft-clay .freeword{color:var(--_v-clay-ink)}
.dv-soft-clay .price.wasfig{color:color-mix(in srgb,var(--_v-clay-ink) 62%,var(--_v-clay-bg))}
.dv-soft-clay .tk{color:var(--_v-clay)}
.dv-soft-clay .chip{background:linear-gradient(150deg,var(--_v-clay-pale),var(--_v-clay-soft));color:var(--_v-clay-ink);box-shadow:inset 0 6px 12px color-mix(in srgb,var(--_v-cream) 62%,transparent),inset 0 -8px 14px color-mix(in srgb,var(--_v-clay) 18%,transparent)}
.dv-soft-clay .ref{color:var(--_v-clay-ink)}
.dv-soft-clay .small,.dv-soft-clay .note,.dv-soft-clay .lender,.dv-soft-clay .ledger .qual,.dv-soft-clay .emi .sub{color:color-mix(in srgb,var(--_v-clay-ink) 74%,var(--_v-clay-bg))}
.dv-soft-clay .state{color:color-mix(in srgb,var(--_v-clay) 78%,var(--_v-clay-ink));font-weight:700}
.dv-soft-clay .save,.dv-soft-clay .pct{color:color-mix(in srgb,var(--_v-clay) 78%,var(--_v-clay-ink))}
.dv-soft-clay .emi{border-block-start:2px dashed var(--_v-clay-soft)}
.dv-soft-clay .emi .fig,.dv-soft-clay .emi .sub .amt{color:var(--_v-clay-ink)}
.dv-soft-clay a.terms{background:var(--_v-clay-ink);color:var(--_v-clay-bg)}
.dv-soft-clay .skel i{background:var(--_v-clay-pale)}
.dv-soft-clay .ledger .lab{color:var(--_v-clay-ink);font-weight:700}
@media(prefers-reduced-motion:reduce){.root.dv *{transition:none;animation:none}}
:host([motion="reduce"]) .root.dv *{transition:none;animation:none}
@media(forced-colors:active){
.root.dv{background:Canvas;color:CanvasText;border-color:CanvasText;box-shadow:none}
.root.dv::before{display:none}
.root.dv .price,.root.dv .freeword,.root.dv .ref,.root.dv .small,.root.dv .state,.root.dv .save,.root.dv .pct,.root.dv .lender,.root.dv .note,.root.dv .ledger .lab,.root.dv .ledger .qual,.root.dv .emi .fig,.root.dv .emi .sub,.root.dv .emi .sub .amt,.root.dv .tk{color:CanvasText;text-shadow:none}
.root.dv .chip{background:Canvas;color:CanvasText;border:1px solid CanvasText;box-shadow:none}
.root.dv .emi{border-color:CanvasText}
.root.dv .skel i{background:Canvas;border:1px solid CanvasText}
.root.dv a.terms{background:ButtonFace;color:ButtonText;border:1px solid ButtonText;box-shadow:none}
.root.dv a.terms:focus-visible{outline:3px solid Highlight;box-shadow:none}}
`;
const CONTEXTS = ["card","card-wide","detail","sticky-bar","cart-line",
  "cart-subtotal","summary-row","summary-total"];
const DESIGN_VARIANTS = ["loud-bazaar","premium-river","neo-brutal",
  "rickshaw-art","swiss-grid","night-market","deal-machine","soft-clay"];
const BOOLS = new Set(["from","cheapest-purchasable","variable-weight",
  "column-decimals","loading"]);
const MONEY = new Set(["amount-poisha","amount-min-poisha","amount-max-poisha",
  "reference-poisha","previous-amount-poisha","unit-amount-poisha",
  "delivery-poisha","delivery-min-poisha","delivery-max-poisha",
  "emi-monthly-poisha","emi-total-poisha"]);
const kebab = (k) => k.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
const ATTRS = [
"context","state","amount-poisha","amount-min-poisha","amount-max-poisha","from",
"cheapest-purchasable","reference-poisha","reference-kind","reference-at","previous-amount-poisha","free-reason",
"unit-amount-poisha","unit-denominator","variable-weight","delivery-state","delivery-poisha","delivery-min-poisha",
"delivery-max-poisha","delivery-free-reason","tax-state","emi-monthly-poisha","emi-months","emi-total-poisha",
"emi-lender","emi-terms-href","numerals","locale","theme","variant","column-decimals",
"sign","label","loading","fallback-note-label","pending-label","unavailable-label",
"free-label","free-aria-label","from-label","from-aria-label","range-label","range-aria-label",
"estimated-label","estimated-aria-label","off-label","percent-aria-label","save-label","save-off-label",
"save-aria-label","save-amount-aria-label","lowest-label","lowest-aria-label","mrp-label","mrp-aria-label",
"was-label","was-aria-label","unit-label","unit-aria-label","delivery-pending-label","delivery-exact-label",
"delivery-range-label","delivery-range-aria-label","delivery-free-label","delivery-free-aria-label","tax-included-label","tax-added-label",
"subtotal-label","before-delivery-label","row-aria-label","row-before-aria-label","minus-aria-label","changed-label",
"changed-up-aria-label","changed-down-aria-label","emi-label","emi-total-label","emi-zero-label","emi-aria-label",
"emi-zero-aria-label","emi-terms-label","taka-aria-label","taka-poisha-aria-label"];
const camel = (a) => a.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
const IA = (v) => v != null && /^(0|[1-9][0-9]*)$/.test(v)
  && Number.isSafeInteger(+v) ? +v : null;
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

class BzPriceTag extends HTMLElement {
  static observedAttributes = ATTRS;
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._strings = null;
    this._money = {};
    this.shadowRoot.innerHTML = `<style>${CSS}</style><div class="root" data-variant="default"></div>`;
    this._root = this.shadowRoot.querySelector(".root");
    const pre = {};
    for (const p of [...ATTRS.map(camel), "strings"])
      if (Object.prototype.hasOwnProperty.call(this, p)) {
        pre[p] = this[p]; delete this[p];
      }
    for (const a of ATTRS) {
      const p = camel(a);
      Object.defineProperty(this, p, {
        configurable: true, enumerable: true,
        get: () => BOOLS.has(a) ? this.hasAttribute(a)
          : MONEY.has(a) ? this._moneyVal(a)
          : a === "emi-months" ? IA(this.getAttribute(a))
          : this.getAttribute(a),
        set: (v) => {
          if (BOOLS.has(a)) { v ? this.setAttribute(a, "") : this.removeAttribute(a); }
          else if (MONEY.has(a)) {
            this._money[a] = Number.isSafeInteger(v) && v >= 0 ? v : null;
            this._render();
          } else if (v === null || v === undefined) this.removeAttribute(a);
          else this.setAttribute(a, String(v));
        },
      });
    }
    Object.defineProperty(this, "strings", {
      configurable: true, enumerable: true,
      get: () => this._strings,
      set: (v) => { this._strings = v && typeof v === "object" ? v : null; this._render(); },
    });
    for (const [p, v] of Object.entries(pre)) this[p] = v;
  }
  connectedCallback() { this._render(); }
  attributeChangedCallback(n, o, v) {
    if (o === v) return;
    if (MONEY.has(n)) delete this._money[n];
    this._render();
  }
  _moneyVal(a) {
    return a in this._money ? this._money[a] : IA(this.getAttribute(a));
  }
  _e(a, list, d) { const v = this.getAttribute(a); return list.includes(v) ? v : d; }
  _tplRaw(k) {
    const base = STRINGS.en[k];
    const ph = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
    for (const cand of [this.getAttribute(kebab(k) + "-label"),
      typeof this._strings?.[k] === "string" ? this._strings[k] : null])
      if (cand && ph(cand) === ph(base)) return cand;
    return base;
  }
  /* vars: name -> {h: html, t: text} or plain string for both. */
  _tpl(k, vars = {}) { return this._renderTpl(this._tplRaw(k), vars); }
  _t(k, vars = {}) { return this._tpl(k, vars).t; }
  /* Split a template at its last separator run before the named
     placeholder, so head and tail can carry different styles while
     the host template punctuation is preserved exactly. Returns
     [headHtml, tailHtml] or null when there is no separator. */
  _tplSplit(k, vars, placeholder) {
    const raw = this._tplRaw(k);
    const at = raw.indexOf("{" + placeholder + "}");
    if (at < 0) return null;
    const head = raw.slice(0, at);
    let sep = null;
    for (const m of head.matchAll(/\s+\p{P}\s+|\s+\p{P}|\p{P}\s+/gu)) sep = m;
    if (!sep) return null;
    const headHtml = this._renderTpl(head.slice(0, sep.index), vars).h;
    const tailTpl = head.slice(sep.index + sep[0].length) + raw.slice(at);
    const tailHtml = esc(sep[0].replace(/^\s+/, ""))
      + this._renderTpl(tailTpl, vars).h;
    return [headHtml, tailHtml];
  }
  _renderTpl(tpl, vars = {}) {
    let h = "", t = "";
    for (const part of tpl.split(/(\{\w+\})/)) {
      const m = part.match(/^\{(\w+)\}$/);
      if (!m) { h += esc(part); t += part; continue; }
      const v = vars[m[1]] ?? "";
      if (typeof v === "object") { h += v.h; t += v.t; }
      else { h += esc(v); t += v; }
    }
    return { h, t };
  }
  _sys() { return bzSys(this, "M", bzLocale(this)); }
  _amt(p, cls = "") {
    const fig = bzMoney(p, this._sys(), this.hasAttribute("column-decimals"));
    return { h: `<bdi class="amt ${cls}"><span class="tk" aria-hidden="true">৳</span>${fig}</bdi>`,
      t: this._spoken(p) };
  }
  _spoken(p) {
    const sys = this._sys();
    const taka = bzDig(bzGroup(Math.floor(p / 100)), sys), rest = p % 100;
    return rest === 0
      ? this._t("takaAria", { amount: taka })
      : this._t("takaPoishaAria",
        { amount: taka, poisha: bzDig(String(rest), sys) });
  }
  _date() {
    const v = this.getAttribute("reference-at");
    if (!v || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/.test(v))
      return null;
    const d = new Date(v);
    if (Number.isNaN(d.getTime())) return null;
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB",
      { timeZone: "Asia/Dhaka", day: "numeric", month: "numeric", year: "numeric" })
      .formatToParts(d).map((x) => [x.type, x.value]));
    const sys = bzSys(this, "P", bzLocale(this));
    return `${bzDig(p.day, sys)} ${MONTHS[+p.month - 1]} ${bzDig(p.year, sys)}`;
  }
  _href() {
    const v = this.getAttribute("emi-terms-href");
    if (!v || /[\s\\]/.test(v) || v.startsWith("//")) return null;
    if (/^https:\/\//i.test(v)) {
      try { new URL(v); return v; } catch { return null; }
    }
    if (/^[a-z][a-z0-9+.-]*:/i.test(v)) return null;
    return v;
  }
  _render() {
    const ctx = this._e("context", CONTEXTS, "card");
    const locale = bzLocale(this);
    const root = this._root;
    root.dataset.context = ctx;
    root.lang = locale === "bn" && !BN_REVIEWED && !this._strings ? "en" : locale;
    const dv = DESIGN_VARIANTS.includes(this.getAttribute("variant"))
      ? this.getAttribute("variant") : null;
    root.dataset.variant = dv ?? "default";
    root.className = "root" + (dv ? ` dv dv-${dv}` : "");
    const lines = [];   /* {cls, h} visual, aria-hidden as a block */
    const say = [];     /* accessible sentences, visual order */
    let link = "";
    const amount = this._moneyVal("amount-poisha");
    const min = this._moneyVal("amount-min-poisha");
    const max = this._moneyVal("amount-max-poisha");
    const rangeCtx = ["card", "card-wide", "detail"].includes(ctx);
    const hasRange = rangeCtx && min !== null && max !== null && min <= max
      && amount === null;
    const rangeBad = rangeCtx && amount === null
      && (this.hasAttribute("amount-min-poisha") || this.hasAttribute("amount-max-poisha"))
      && !hasRange;
    const state = this._e("state",
      ["available", "pending", "unavailable", "changed", "free"], null);
    const freeReason = (this.getAttribute("free-reason") || "").trim();
    const ledger = ["cart-subtotal", "summary-row", "summary-total"].includes(ctx);

    const delivery = () => {
      const ds = this._e("delivery-state", ["pending", "exact", "range", "free"], null);
      let out = null;
      if (ds === "exact") {
        const fee = this._moneyVal("delivery-poisha");
        if (fee !== null) out = this._tpl("deliveryExact", { amount: this._amt(fee) });
      } else if (ds === "range") {
        const lo = this._moneyVal("delivery-min-poisha");
        const hi = this._moneyVal("delivery-max-poisha");
        if (lo !== null && hi !== null && lo <= hi) {
          const v = { low: this._amt(lo), high: this._amt(hi) };
          out = { h: this._tpl("deliveryRange", v).h,
            t: this._tpl("deliveryRangeAria", v).t };
        }
      } else if (ds === "free") {
        const r = (this.getAttribute("delivery-free-reason") || "").trim();
        if (r) out = { h: this._tpl("deliveryFree", { reason: r }).h,
          t: this._tpl("deliveryFreeAria", { reason: r }).t };
      }
      if (!out) {
        if (ctx !== "detail") return;
        out = this._tpl("deliveryPending");
      } else if (ctx !== "detail" && ctx !== "card" && ctx !== "card-wide") return;
      lines.push({ cls: "small adj", h: out.h });
      say.push(out.t);
    };
    const tax = () => {
      if (ctx !== "detail" && ctx !== "summary-total") return;
      const ts = this._e("tax-state", ["included", "added", "none"], null);
      if (ts !== "included" && ts !== "added") return;
      const o = this._tpl(ts === "included" ? "taxIncluded" : "taxAdded");
      lines.push({ cls: "small tax adj", h: o.h });
      say.push(o.t);
    };
    const unit = () => {
      if (!["card", "card-wide", "detail", "cart-line"].includes(ctx)) return;
      const u = this._moneyVal("unit-amount-poisha");
      const den = this._e("unit-denominator",
        ["kg", "g", "l", "ml", "piece", "pack", "100g", "100ml"], null);
      if (u === null || !den) return;
      const d = bzDig(den, this._sys());
      const o = { h: this._tpl("unit", { amount: this._amt(u), denominator: d }).h,
        t: this._tpl("unitAria", { amount: this._amt(u), denominator: d }).t };
      lines.push({ cls: "small unit", h: o.h });
      say.push(o.t);
    };
    const emi = (cash) => {
      if (ctx !== "detail" || cash === null || cash <= 0) return;
      const monthly = this._moneyVal("emi-monthly-poisha");
      const total = this._moneyVal("emi-total-poisha");
      const months = IA(this.getAttribute("emi-months"));
      if (monthly === null || total === null || months === null
        || months < 2 || months > 60 || total < cash) return;
      const extra = total - cash;
      const mSys = bzSys(this, "P", locale);
      const head = this._tpl("emi", { monthly: this._amt(monthly),
        months: bzDig(String(months), mSys) });
      const sub = extra > 0
        ? this._tpl("emiTotal", { total: this._amt(total), extra: this._amt(extra) })
        : this._tpl("emiZero", { total: this._amt(total),
          pct: bzDig("0", this._sys()) });
      const lender = (this.getAttribute("emi-lender") || "").trim();
      lines.push({ cls: "emi", h: `<span class="fig">${head.h}</span>`
        + `<span class="sub" style="display:block">${sub.h}</span>`
        + (lender ? `<span class="lender" style="display:block">${esc(lender)}</span>` : "") });
      say.push(this._tpl(extra > 0 ? "emiAria" : "emiZeroAria",
        { monthly: this._amt(monthly), months: bzDig(String(months), mSys),
          total: this._amt(total), extra: this._amt(extra) }).t);
      const href = this._href();
      if (href) link = `<a class="terms" href="${esc(href)}"`
        + (/^https:\/\//i.test(href) ? ` rel="noopener"` : "")
        + `>${esc(this._tpl("emiTerms").t)}</a>`;
    };
    const reference = (cash) => {
      if (!["card", "card-wide", "detail", "sticky-bar"].includes(ctx)) return;
      const ref = this._moneyVal("reference-poisha");
      const kind = this._e("reference-kind", ["lowest-30d", "mrp", "previous"], null);
      if (ref === null || !kind || cash === null || cash <= 0) return;
      if (kind === "previous" && !this._date()) return;
      const discount = kind === "lowest-30d" && ref > cash;
      const pct = discount ? bzPct(ref, cash) : 0;
      if (ref <= cash && !(kind === "lowest-30d" && ctx === "detail")) return;
      const label = kind === "lowest-30d"
        ? { h: this._tpl("lowest", { amount: this._amt(ref) }).h,
            t: this._tpl("lowestAria", { amount: this._amt(ref) }).t }
        : kind === "mrp"
          ? { h: this._tpl("mrp", { amount: this._amt(ref) }).h,
              t: this._tpl("mrpAria", { amount: this._amt(ref) }).t }
          : { h: this._tpl("was", { amount: this._amt(ref), date: this._date() }).h,
              t: this._tpl("wasAria", { amount: this._amt(ref), date: this._date() }).t };
      const pctText = bzDig(String(pct), this._sys());
      if (ctx === "detail") {
        if (discount) {
          const save = ref - cash;
          const o = pct >= 1
            ? { h: this._tpl("saveOff", { amount: this._amt(save), pct: pctText }).h,
                t: this._tpl("saveAria", { amount: this._amt(save), pct: pctText }).t }
            : { h: this._tpl("save", { amount: this._amt(save) }).h,
                t: this._tpl("saveAmountAria", { amount: this._amt(save) }).t };
          lines.push({ cls: "save", h: o.h });
          say.push(o.t);
        }
        lines.push({ cls: "ref basis", h: label.h });
        say.push(label.t);
      } else if (ctx === "sticky-bar") {
        lines[0].h += ` <span class="ref">${label.h}</span>`;
        say.push(label.t);
        if (discount && pct >= 1) {
          lines[0].h += ` <span class="pct">${this._tpl("off", { pct: pctText }).h}</span>`;
          say.push(this._tpl("percentAria", { pct: pctText }).t);
        }
      } else {
        lines[0].h += ` <span class="ref">${label.h}</span>`;
        say.push(label.t);
        if (discount && pct >= 5) {
          lines[0].h += ` <span class="chip">${this._tpl("off", { pct: pctText }).h}</span>`;
          say.push(this._tpl("percentAria", { pct: pctText }).t);
        }
      }
    };

    if (this.hasAttribute("loading")) {
      lines.push({ cls: "skel", h: "<i></i>" });
    } else if (state === "pending" || state === "unavailable") {
      const o = this._tpl(state);
      lines.push({ cls: "state", h: o.h });
      say.push(o.t);
    } else if (state === "free" && (amount === null || amount === 0)) {
      if (!freeReason) {
        const o = this._tpl("unavailable");
        lines.push({ cls: "state", h: o.h });
        say.push(o.t);
      } else {
        const o = { h: this._tpl("free", { reason: freeReason }).h,
          t: this._tpl("freeAria", { reason: freeReason }).t };
        const parts = this._tplSplit("free", { reason: freeReason }, "reason");
        lines.push({ cls: "row", h: !parts
          ? `<span class="freeword">${o.h}</span>`
          : `<span class="freeword">${parts[0]}</span>`
            + `<span class="ref">${parts[1]}</span>` });
        say.push(o.t);
        delivery(); tax();
      }
    } else if (state === "changed" && amount !== null && amount > 0
      && this._moneyVal("previous-amount-poisha") !== null
      && this._moneyVal("previous-amount-poisha") !== amount
      && this._moneyVal("previous-amount-poisha") > 0) {
      const was = this._moneyVal("previous-amount-poisha");
      const o = this._tpl("changed", { was: this._amt(was), now: this._amt(amount) });
      const parts = this._tplSplit("changed",
        { was: this._amt(was), now: this._amt(amount) }, "now");
      lines.push({ cls: "row", h: !parts
        ? `<span class="price">${o.h}</span>`
        : `<span class="price wasfig">${parts[0]}</span>`
          + `<span class="price">${parts[1]}</span>` });
      say.push(this._tpl(amount > was ? "changedUpAria" : "changedDownAria",
        { was: this._amt(was), now: this._amt(amount) }).t);
      unit(); delivery(); tax();
    } else if (hasRange && min > 0) {
      const v = { low: this._amt(min), high: this._amt(max) };
      const rangeHtml = min === max ? this._amt(min).h : this._tpl("range", v).h;
      const rangeText = min === max ? this._spoken(min) : this._tpl("rangeAria", v).t;
      const est = this.hasAttribute("variable-weight");
      const o = est
        ? { h: this._tpl("estimated", { amount: { h: rangeHtml, t: rangeText } }).h,
            t: this._tpl("estimatedAria", { amount: { h: rangeHtml, t: rangeText } }).t }
        : { h: rangeHtml, t: rangeText };
      lines.push({ cls: "row", h: `<span class="price">${o.h}</span>` });
      say.push(o.t);
      unit(); delivery(); tax();
    } else if (amount !== null && amount > 0 && !rangeBad) {
      if (ledger) {
        const minus = ctx === "summary-row" && this.getAttribute("sign") === "minus";
        const label = (this.getAttribute("label") || "").trim()
          || (ctx === "cart-subtotal" ? this._t("subtotal") : "");
        const ds = this._e("delivery-state", ["pending", "exact", "range", "free"], null);
        const before = ctx === "cart-subtotal" && ds !== "exact";
        const amtSay = minus
          ? this._tpl("minusAria", { amount: this._amt(amount) }).t
          : this._spoken(amount);
        lines.push({ cls: "ledger", h:
          `<span class="lab">${esc(label)}`
          + (before ? `<span class="qual">${esc(this._tpl("beforeDelivery").t)}</span>` : "")
          + `</span><span class="cell"><span class="sign">${minus ? "−" : ""}</span>`
          + `<span class="price${minus ? " strong" : ""}">${this._amt(amount).h}</span></span>` });
        say.push(label
          ? this._tpl(before ? "rowBeforeAria" : "rowAria",
            { label, amount: { h: "", t: amtSay } }).t
          : amtSay);
        tax();
      } else {
        const from = this.hasAttribute("from")
          && this.hasAttribute("cheapest-purchasable")
          && ["card", "card-wide", "detail", "sticky-bar"].includes(ctx);
        const o = from
          ? { h: this._tpl("from", { amount: this._amt(amount) }).h,
              t: this._tpl("fromAria", { amount: this._amt(amount) }).t }
          : { h: this._amt(amount).h, t: this._spoken(amount) };
        lines.push({ cls: "row", h: `<span class="price">${o.h}</span>` });
        say.push(o.t);
        if (!from) reference(amount);
        unit(); delivery(); tax(); emi(amount);
      }
    } else {
      const o = this._tpl("unavailable");
      lines.push({ cls: "state", h: o.h });
      say.push(o.t);
    }

    if (locale === "bn" && !BN_REVIEWED && !this._strings && ctx === "detail"
      && !this.hasAttribute("loading"))
      lines.push({ cls: "note", h: esc(this._t("fallbackNote")) });

    const visual = lines.map((l) =>
      `<div class="${l.cls}">${l.h}</div>`).join("");
    const spoken = say.filter(Boolean).join(". ")
      .replace(/\.\./g, ".");
    const html = `<div aria-hidden="true">${visual}</div>`
      + (link ? `<div>${link}</div>` : "")
      + (spoken ? `<span class="vh">${esc(spoken.endsWith(".") ? spoken : spoken + ".")}</span>` : "");
    if (root._h === html) return;
    const refocus = root.contains(this.shadowRoot.activeElement)
      && this.shadowRoot.activeElement?.classList.contains("terms");
    root._h = html;
    root.innerHTML = html;
    if (refocus) root.querySelector("a.terms")?.focus();
  }
}
if (!customElements.get("bz-price-tag"))
  customElements.define("bz-price-tag", BzPriceTag);
