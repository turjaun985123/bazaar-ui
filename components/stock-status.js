/**
 * bz-stock-status - the one stock statement for the library (card chip,
 * detail buy-box statement, cart line statement). Honesty is structural:
 * scarcity is an exact host count at or below a disclosed policy
 * threshold, or it is silence. Absent, invalid, contradictory or expired
 * data degrades toward saying less, never toward a more sellable claim:
 * unknown is the default, an undated count does not render, stale claims
 * are qualified in the same block (and never render on a card, which has
 * no room for the qualification), expired claims downgrade to unknown
 * with the count suppressed. Freshness is judged only against host
 * server-now; this file reads no client clock and sets no timer. The
 * count is host available-to-promise for one seller + variant + node:
 * never decremented, pooled, summed or estimated here. Cart is not
 * reservation: a reservation claim renders only from a host hold record
 * with a valid future absolute expiry. Notify-me is not a waitlist and
 * neither is a reservation; this component collects nothing and exposes
 * only a state-gated recovery slot for host recovery content.
 * Presentational and controlled: no events, no fetch, no storage, no
 * dependencies, zero emoji, custom inline SVG icons by key, colour never
 * the only signal (every state has distinct words and icon silhouette).
 * Bangla is unreviewed (BN_REVIEWED=false): bn renders labelled English
 * fallback unless the host supplies reviewed strings. Every string,
 * accessible-name sentences included, is overridable by label-<key>
 * attribute or the strings property; placeholder sets must match exactly.
 * Counts are lakh-grouped, never compacted; numerals="beng" renders
 * Bengali digits for prose counts and dates.
 *
 * Attributes: context (card|detail|cart, default detail), mode
 * (in-stock|preorder|backorder|made-to-order|out-of-stock|discontinued|
 * unknown), count, count-kind (available|allocation), checked-at,
 * server-now (offset datetimes), low-stock-threshold (1-10, policy
 * default 5), scope-label, seller-id, variant-id, entity-id, ships-at
 * (date or offset datetime), money-timing-label, slip-rights-label,
 * threshold-basis-label, cart-quantity, previous-count, previous-mode,
 * hold-state (none|held), hold-expires-at, hold-scope-label,
 * show-confirmation, locale, numerals, motion, theme,
 * label-<string-key> for every template.
 * Properties: one camelCase property per attribute, plus strings and
 * read-only derivedState, isStale, dataQuality.
 * Events: none. Slots: recovery (gated by derived state). variant:
 * loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay; absent/unknown=default. Parts: statement, qualification, recovery.
 */
const BN_REVIEWED = false;
const MODES = ["in-stock", "preorder", "backorder", "made-to-order",
  "out-of-stock", "discontinued", "unknown"];
const ORDERABLE = ["preorder", "backorder", "made-to-order"];
/* Freshness ceilings per claim: [freshMs, staleMs]. Low exact counts are
   the most perishable claim; discontinued asserts no perishable quantity
   and never expires on age alone. */
const MIN = 60000, HOUR = 60 * MIN, DAY = 24 * HOUR;
const CEIL = { low: [60 * MIN, 6 * HOUR], plain: [24 * HOUR, 72 * HOUR],
  orderable: [7 * DAY, 14 * DAY] };
/* bz-strings:begin */
const STRINGS = { en: {
bnFallback:"Bangla translation is in review; showing English.",
inStock:"In stock",
inStockCount:"{n} in stock",
onlyLeft:"Only {n} left",
onlyOneLeft:"Only {n} left",
preorder:"Preorder",
backorder:"Backorder",
madeToOrder:"Made to order",
preorderShips:"Preorder · ships {date}",
backorderExpected:"Backorder · expected {date}",
madeToOrderShips:"Made to order · ships {date}",
allocationLow:"Only {n} {mode} slots left",
allocationLowOne:"Only {n} {mode} slot left",
allocationFull:"{mode} allocation full",
outOfStock:"Out of stock",
discontinued:"Discontinued",
discontinuedNote:"This seller will not restock this item",
unknown:"Stock not confirmed",
unknownNote:"The seller has not confirmed stock for this item",
checkedAt:"Checked {time}",
thresholdBasis:"Low-stock label shown at {threshold} or fewer",
shippingNotStated:"Shipping date not stated",
moneyNotStated:"Payment timing not stated — check before ordering",
slipNotStated:"Cancellation terms if the date slips are not stated — check before ordering",
reservedUntil:"Reserved for you until {time}",
reservationEnded:"Your reservation ended at {time}",
cartNotReserved:"Items in your cart are not reserved until your order is confirmed",
insufficient:"Only {n} left — your cart has {m}",
insufficientOne:"Only {n} left — your cart has {m}",
wasCount:"Was {previous} when you added it · now {now}",
wasMode:"Was {previous} when you added it · now {now}",
ariaScope:"{scope}",
ariaBasis:"Low-stock label shown at {threshold} or fewer",
ariaBasisLabel:"{basis}",
ariaChecked:"Checked {time}",
ariaMoney:"{money}",
ariaSlip:"{slip}",
ariaHoldScope:"{scope}" } };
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
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const ICONS = {
"check-disc":'<circle cx="12" cy="12" r="8.4"/><path d="M8.2 12.4l2.6 2.6 5-5.4"/>',
"warning-triangle":'<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
"error-cross":'<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
"info-circle":'<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
clock:'<circle cx="12" cy="12" r="8.4"/><path d="M12 7.4V12l3.4 2"/>'};
const icon = (k, s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[k]}</svg>`;
/* Alias block from the canonical token table (reconciliation s2.4),
   applied form per ruling R-02. Hex lives only in alias fallbacks. */
const TOK = [["text","1D2A23","F7ECDE"],["text-muted","4C5A50","CDBFAC"],
["border-strong","776F5C","958A7A"],["surface-muted","F0E7D3","272421"],
["success-text","2F611F","8BFD40"],["warning-text","7A4703","FFBD54"],
["warning-tint","F6E7C8","3B2E19"],["danger-text","9C1F18","FF8E80"],
["danger-tint","F9E3DE","4E251E"],["info-text","06444A","D1DCFF"],
["info-tint","DCEEE9","323133"]];
const al = (i, v) => TOK.map((t) =>
  `--_${t[0]}:${v ? `var(--bz-${t[0]},#${t[i]})` : "#" + t[i]};`).join("");
const CSS = `:host{${al(1,1)}--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;--_radius-pill:var(--bz-radius-pill,999px);--_sp1:var(--bz-space-1,0.125rem);--_sp2:var(--bz-space-2,0.25rem);--_sp3:var(--bz-space-3,0.375rem);--_sp4:var(--bz-space-4,0.5rem);--_sp5:var(--bz-space-5,0.75rem);display:block;container-type:inline-size;container-name:bz-card;color-scheme:light;font-family:var(--_font);color:var(--_text);text-align:start}
@media(prefers-color-scheme:dark){:host{${al(2,1)}color-scheme:dark}}
:host([theme="dark"]){${al(2,0)}color-scheme:dark}:host([theme="light"]){${al(1,0)}color-scheme:light}
:host([data-state="silent"]){display:none}
*{box-sizing:border-box}[hidden]{display:none!important}
.wrap{display:block;max-inline-size:100%}
.stmt{margin:0;display:flex;align-items:flex-start;gap:var(--_sp4);font-size:0.9375rem;font-weight:600;line-height:1.45;overflow-wrap:anywhere}
.stmt .ic{flex:none;display:inline-grid;place-items:center;margin-block-start:var(--_sp1)}
.stmt .ic svg{display:block}
.num{font-variant-numeric:tabular-nums;white-space:nowrap}
bdi{unicode-bidi:isolate}
.rows{margin-block-start:var(--_sp2);display:flex;flex-direction:column;gap:var(--_sp2)}
.row{font-size:0.8125rem;font-weight:400;line-height:1.45;color:var(--_text-muted);overflow-wrap:anywhere}
.bn{margin:0;margin-block-start:var(--_sp2);font-size:0.75rem;line-height:1.45;color:var(--_text-muted)}
.rec{margin-block-start:var(--_sp5)}
.wrap.bnText .stmt{line-height:1.65}
.wrap.bnText .row,.wrap.bnText .bn{line-height:1.6;letter-spacing:normal}
.st-in .stmt,.st-held .stmt{color:var(--_success-text)}
.st-low .stmt,.st-allocation-low .stmt{color:var(--_warning-text)}
.st-order .stmt{color:var(--_text)}
.st-out .stmt,.st-allocation-full .stmt,.st-insufficient .stmt{color:var(--_danger-text)}
.st-disc .stmt,.st-unknown .stmt{color:var(--_text-muted)}
.wrap.card .stmt{display:inline-flex;align-items:center;gap:var(--_sp3);min-block-size:24px;padding-block:var(--_sp1);padding-inline:var(--_sp4);border:1px solid var(--_border-strong);border-radius:var(--_radius-pill);font-size:0.75rem;line-height:1.35}
.wrap.card .stmt .ic{margin-block-start:0}
.wrap.card.bnText .stmt{line-height:1.6}
.wrap.card.st-low .stmt,.wrap.card.st-allocation-low .stmt{background:var(--_warning-tint);color:var(--_warning-text)}
.wrap.card.st-out .stmt,.wrap.card.st-allocation-full .stmt{background:var(--_danger-tint);color:var(--_danger-text)}
.wrap.card.st-order .stmt{background:var(--_info-tint);color:var(--_info-text)}
.wrap.card.st-disc .stmt{background:var(--_surface-muted);color:var(--_text-muted)}
.wrap.card .rows,.wrap.card .rec,.wrap.card .bn{display:none}
.wrap.disc ::slotted([data-recovery-kind="notify"]){display:none}
@container bz-card (min-width:360px){.rows{flex-direction:column}}
@media(prefers-reduced-motion:reduce){.wrap *{transition:none!important;animation:none!important}}
:host([motion="reduce"]) *{transition:none!important;animation:none!important}
@media(forced-colors:active){
.stmt,.row,.bn{color:CanvasText}
.wrap.card .stmt{background:Canvas;border:1px solid CanvasText;color:CanvasText}
::slotted(*:focus-visible){outline:3px solid Highlight;outline-offset:2px}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
/* Design variants: .wrap[data-variant] marker; default above
   unchanged. State words, icons and colours survive every design:
   the icon disc carries the state tint, dark designs brighten the
   statement state colour instead of flattening it. */
.wrap{--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-sand:#FFD9B8;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-mint:#E8F7EE;--_v-pink-tint:#FDE8EC;--_v-mint-deep:#BFE0D6;--_v-amber-dark:#E08A00;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;--_v-amber-soft:#FFE3B3;--_v-teal-soft:#C7F0EA;--_v-peach-soft:#FFD9C7;--_v-gold-pale:#FFF3CF;--_v-gold2:#FFE0A1;--_v-gold3:#F7C65C;--_v-sand2:#FFE7CF;--_v-clay-pale2:#FFE3CF;--_accent:var(--bz-accent,#F0A202)}
.wrap.dv:not(.card){padding:calc(var(--_sp5) + var(--_sp4));border-radius:20px;box-shadow:0 20px 44px color-mix(in srgb,var(--_v-ink) 24%,transparent)}
.wrap.dv .stmt{align-items:center;gap:var(--_sp4);font-size:1.0625rem;font-weight:800;letter-spacing:-.01em}
.wrap.dv .ic{inline-size:34px;block-size:34px;border-radius:50%}
.wrap.dv .rows{margin-block-start:var(--_sp4);padding:var(--_sp4) var(--_sp5);border-radius:16px}
.wrap.dv .row{font-size:.875rem}
.wrap.dv .bn{color:var(--_text-muted)}
.wrap.dv.card .stmt{padding:var(--_sp3) var(--_sp5);min-block-size:34px;font-size:.8125rem;gap:var(--_sp3)}
.wrap.dv.card .ic{inline-size:22px;block-size:22px}
@container bz-card (min-width:360px){.wrap.dv:not(.card){padding:calc(var(--_sp5) + var(--_sp5))}.wrap.dv .stmt{font-size:1.125rem}.wrap.dv.card .stmt{font-size:.875rem}}
.wrap.dv.st-in .ic,.wrap.dv.st-held .ic{background:var(--_v-mint);color:var(--_v-green-dark)}
.wrap.dv.st-low .ic,.wrap.dv.st-allocation-low .ic{background:var(--_v-amber-soft);color:var(--_warning-text)}
.wrap.dv.st-out .ic,.wrap.dv.st-allocation-full .ic,.wrap.dv.st-insufficient .ic{background:var(--_v-pink-tint);color:var(--_v-red)}
.wrap.dv.st-order .ic{background:var(--_v-teal-soft);color:var(--_info-text)}
.wrap.dv.st-disc .ic,.wrap.dv.st-unknown .ic{background:var(--_v-grey);color:var(--_text-muted)}
.wrap.dv ::slotted(*:focus-visible){outline:3px solid var(--_v-violet);outline-offset:2px}
.wrap.dv-loud-bazaar{color:var(--_text)}
.wrap.dv-loud-bazaar:not(.card){background:linear-gradient(180deg,var(--_v-cream),color-mix(in srgb,var(--_v-mint-deep) 42%,var(--_v-cream)));border:2px solid var(--_info-text);border-radius:36px 36px 18px 18px;box-shadow:0 18px 36px color-mix(in srgb,var(--_v-marigold) 42%,transparent)}
.wrap.dv-loud-bazaar .stmt{inline-size:fit-content;max-inline-size:100%;padding:var(--_sp2) var(--_sp5);background:linear-gradient(120deg,var(--_v-gold-soft),var(--_v-gold3));border:2px dashed var(--_v-amber-dark);border-radius:999px;text-transform:uppercase;letter-spacing:.02em}
.wrap.dv-loud-bazaar .ic{border-radius:999px 999px 10px 10px;border:2px solid var(--_danger-text)}
.wrap.dv-loud-bazaar .rows{background:color-mix(in srgb,var(--_v-paper) 72%,var(--_v-gold-soft));border:2px dashed var(--_v-marigold)}
.wrap.dv-loud-bazaar .row{color:color-mix(in srgb,var(--_text) 82%,var(--_danger-text))}
.wrap.dv-loud-bazaar.card .stmt{background:var(--_v-cream);border:2px solid var(--_info-text);border-radius:22px 22px 10px 10px;box-shadow:0 8px 18px color-mix(in srgb,var(--_v-marigold) 45%,transparent)}
.wrap.dv-premium-river{color:var(--_v-cream)}
.wrap.dv-premium-river:not(.card){background:color-mix(in srgb,var(--_info-text) 80%,var(--_v-night));border:1px solid color-mix(in srgb,var(--_accent) 48%,transparent);border-radius:8px;box-shadow:0 22px 44px color-mix(in srgb,var(--_v-night) 55%,transparent)}
.wrap.dv-premium-river .stmt{inline-size:fit-content;max-inline-size:100%;padding-block-end:var(--_sp3);border-bottom:1px solid color-mix(in srgb,var(--_v-gold) 55%,transparent);font-family:serif;font-size:1.3125rem;font-weight:500;letter-spacing:.01em}
.wrap.dv-premium-river .ic{border:1px solid var(--_v-gold);box-shadow:0 0 0 3px color-mix(in srgb,var(--_v-gold) 18%,transparent)}
.wrap.dv-premium-river .rows{background:color-mix(in srgb,var(--_v-gold-pale) 7%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 34%,transparent);border-radius:6px}
.wrap.dv-premium-river .row,.wrap.dv-premium-river .bn{color:color-mix(in srgb,var(--_v-cream) 80%,var(--_info-text))}
.wrap.dv-premium-river.card .stmt{background:color-mix(in srgb,var(--_info-text) 82%,var(--_v-night));border:1px solid color-mix(in srgb,var(--_accent) 55%,transparent);border-radius:6px;box-shadow:0 10px 24px color-mix(in srgb,var(--_v-night) 45%,transparent)}
.wrap.dv-neo-brutal{color:var(--_v-ink)}
.wrap.dv-neo-brutal:not(.card){background:var(--_v-paper);border:3px solid var(--_v-ink);border-radius:0;box-shadow:inset 0 8px 0 var(--_v-pink),10px 10px 0 var(--_v-ink)}
.wrap.dv-neo-brutal .stmt{inline-size:fit-content;max-inline-size:100%;padding:var(--_sp2) var(--_sp4);background:var(--_v-yellow);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink);text-transform:uppercase;font-weight:900;letter-spacing:.03em;transform:rotate(-1deg)}
.wrap.dv-neo-brutal .ic{border-radius:0;border:3px solid var(--_v-ink);box-shadow:3px 3px 0 var(--_v-ink)}
.wrap.dv-neo-brutal .rows{background:var(--_v-blue-soft);border:2px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-ink)}
.wrap.dv-neo-brutal .row{color:var(--_v-ink)}
.wrap.dv-neo-brutal.card .stmt{background:var(--_v-yellow);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink)}
.wrap.dv-rickshaw-art{color:var(--_text)}
.wrap.dv-rickshaw-art:not(.card){background-color:var(--_v-paper);background-image:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_info-text) 78px 104px);background-size:100% 14px;background-position:top;background-repeat:no-repeat;border:2px solid color-mix(in srgb,var(--_v-green) 55%,transparent);border-radius:20px;padding-block-start:calc(var(--_sp5) + var(--_sp5) + var(--_sp4))}
.wrap.dv-rickshaw-art .stmt{inline-size:fit-content;max-inline-size:100%;padding:var(--_sp2) var(--_sp5);background:var(--_v-gold-pale);border:2px dashed var(--_v-green);border-radius:999px}
.wrap.dv-rickshaw-art .ic{border:3px dashed var(--_v-green)}
.wrap.dv-rickshaw-art .rows{background:var(--_v-mint);border:2px dashed color-mix(in srgb,var(--_v-red) 45%,transparent)}
.wrap.dv-rickshaw-art .row{color:color-mix(in srgb,var(--_text) 85%,var(--_v-green-dark))}
.wrap.dv-rickshaw-art.card .stmt{padding:calc(var(--_sp4) + var(--_sp2)) var(--_sp5) var(--_sp3);background-color:var(--_v-paper);background-image:repeating-linear-gradient(90deg,var(--_v-green) 0 18px,var(--_accent) 18px 36px,var(--_v-red) 36px 54px,var(--_info-text) 54px 72px);background-size:100% 6px;background-position:top;background-repeat:no-repeat;border:2px dashed var(--_v-green);border-radius:999px;box-shadow:0 8px 18px color-mix(in srgb,var(--_v-green) 28%,transparent)}
.wrap.dv-swiss-grid{color:var(--_v-ink)}
.wrap.dv-swiss-grid:not(.card){background:var(--_v-paper);border:2px solid var(--_v-ink);border-top:8px solid var(--_v-swiss);border-radius:0;box-shadow:none}
.wrap.dv-swiss-grid .stmt{inline-size:fit-content;max-inline-size:100%;padding-block-end:var(--_sp2);border-bottom:4px solid var(--_v-swiss);font-size:1rem;text-transform:uppercase;letter-spacing:.07em}
.wrap.dv-swiss-grid .ic{border-radius:0;border:2px solid var(--_v-ink)}
.wrap.dv-swiss-grid .rows{background:var(--_v-grey);border-inline-start:6px solid var(--_v-swiss);border-radius:0}
.wrap.dv-swiss-grid .row{color:color-mix(in srgb,var(--_v-ink) 84%,var(--_v-grey))}
.wrap.dv-swiss-grid.card .stmt{background:var(--_v-paper);border:2px solid var(--_v-ink);border-inline-start:8px solid var(--_v-swiss);border-radius:0;box-shadow:none;letter-spacing:.08em}
.wrap.dv-night-market{color:var(--_v-cream)}
.wrap.dv-night-market:not(.card){background:linear-gradient(150deg,var(--_v-night),var(--_v-indigo));border:1px solid color-mix(in srgb,var(--_v-violet) 48%,transparent);border-radius:24px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 32%,transparent),0 22px 48px color-mix(in srgb,var(--_v-magenta) 30%,transparent)}
.wrap.dv-night-market .stmt{inline-size:fit-content;max-inline-size:100%;padding-block-end:var(--_sp3);border-bottom:3px solid var(--_v-magenta);letter-spacing:.01em}
.wrap.dv-night-market .ic{border-radius:12px;border:1px solid color-mix(in srgb,var(--_v-lilac) 55%,transparent);box-shadow:0 0 18px color-mix(in srgb,currentColor 55%,transparent)}
.wrap.dv-night-market .rows{background:color-mix(in srgb,var(--_v-lilac-soft) 10%,var(--_v-indigo));border:1px solid color-mix(in srgb,var(--_v-lilac) 38%,transparent)}
.wrap.dv-night-market .row,.wrap.dv-night-market .bn{color:color-mix(in srgb,var(--_v-cream) 80%,var(--_v-indigo))}
.wrap.dv-night-market.card .stmt{background:linear-gradient(120deg,var(--_v-night),var(--_v-indigo));border:1px solid color-mix(in srgb,var(--_v-violet) 55%,transparent);border-radius:999px;box-shadow:0 10px 24px color-mix(in srgb,var(--_v-magenta) 38%,transparent)}
.wrap.dv-deal-machine{color:var(--_v-ink)}
.wrap.dv-deal-machine:not(.card){background:linear-gradient(180deg,var(--_v-cream2),var(--_v-sand2));border:2px solid var(--_v-orange);border-top-width:6px;border-radius:14px;box-shadow:0 18px 36px color-mix(in srgb,var(--_v-orange) 30%,transparent)}
.wrap.dv-deal-machine .stmt{inline-size:fit-content;max-inline-size:100%;padding:var(--_sp2) var(--_sp5);background:var(--_v-yellow);border:2px solid var(--_v-orange);border-radius:999px;text-transform:uppercase;font-style:italic;font-weight:900;letter-spacing:.01em}
.wrap.dv-deal-machine .ic{border-radius:10px;border:2px solid var(--_v-orange-soft);box-shadow:0 6px 14px color-mix(in srgb,var(--_v-orange) 35%,transparent)}
.wrap.dv-deal-machine .rows{background:var(--_v-sand);border:2px dashed var(--_v-orange);border-radius:12px}
.wrap.dv-deal-machine .row{color:color-mix(in srgb,var(--_v-ink) 82%,var(--_v-orange))}
.wrap.dv-deal-machine.card .stmt{background:var(--_v-cream2);border:2px solid var(--_v-orange);border-radius:999px;box-shadow:0 8px 18px color-mix(in srgb,var(--_v-orange-soft) 42%,transparent)}
.wrap.dv-soft-clay{color:var(--_v-clay-ink)}
.wrap.dv-soft-clay:not(.card){background:linear-gradient(150deg,var(--_v-clay-bg),var(--_v-clay-pale2));border:1px solid var(--_v-clay-soft);border-radius:32px;box-shadow:0 20px 40px color-mix(in srgb,var(--_v-clay) 24%,transparent),inset 0 2px 0 color-mix(in srgb,var(--_v-paper) 70%,transparent)}
.wrap.dv-soft-clay .stmt{inline-size:fit-content;max-inline-size:100%;padding:var(--_sp2) var(--_sp5);background:var(--_v-clay-pale);border-radius:999px}
.wrap.dv-soft-clay .ic{border-radius:16px;border:1px solid var(--_v-clay-soft);box-shadow:inset 0 6px 12px color-mix(in srgb,var(--_v-paper) 62%,transparent),inset 0 -8px 14px color-mix(in srgb,var(--_v-clay) 18%,transparent)}
.wrap.dv-soft-clay .rows{background:linear-gradient(150deg,var(--_v-peach-soft),color-mix(in srgb,var(--_v-paper) 68%,var(--_v-clay-pale)));border-radius:24px;box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-paper) 55%,transparent)}
.wrap.dv-soft-clay .row,.wrap.dv-soft-clay .bn{color:color-mix(in srgb,var(--_v-clay-ink) 82%,var(--_v-clay-bg))}
.wrap.dv-soft-clay.card .stmt{background:var(--_v-clay-bg);border:1px solid var(--_v-clay-soft);border-radius:999px;box-shadow:0 10px 22px color-mix(in srgb,var(--_v-clay) 26%,transparent)}
.wrap.dv-premium-river.st-in .stmt,.wrap.dv-premium-river.st-held .stmt,.wrap.dv-night-market.st-in .stmt,.wrap.dv-night-market.st-held .stmt{color:var(--_v-green-soft)}
.wrap.dv-premium-river.st-low .stmt,.wrap.dv-premium-river.st-allocation-low .stmt,.wrap.dv-night-market.st-low .stmt,.wrap.dv-night-market.st-allocation-low .stmt{color:var(--_v-gold2)}
.wrap.dv-premium-river.st-out .stmt,.wrap.dv-premium-river.st-allocation-full .stmt,.wrap.dv-premium-river.st-insufficient .stmt,.wrap.dv-night-market.st-out .stmt,.wrap.dv-night-market.st-allocation-full .stmt,.wrap.dv-night-market.st-insufficient .stmt{color:var(--_v-pink-soft)}
.wrap.dv-premium-river.st-order .stmt,.wrap.dv-night-market.st-order .stmt{color:var(--_v-teal-soft)}
.wrap.dv-premium-river.st-disc .stmt,.wrap.dv-premium-river.st-unknown .stmt,.wrap.dv-night-market.st-disc .stmt,.wrap.dv-night-market.st-unknown .stmt{color:color-mix(in srgb,var(--_v-cream) 74%,var(--_v-indigo))}
@media(prefers-reduced-motion:reduce){.wrap.dv *{transition:none;animation:none}}
:host([motion="reduce"]) .wrap.dv *{transition:none;animation:none}
@media(forced-colors:active){.wrap.dv:not(.card),.wrap.dv .stmt,.wrap.dv.card .stmt,.wrap.dv .rows,.wrap.dv[class*="st-"] .ic{background:Canvas;background-image:none;color:CanvasText;border-color:CanvasText;box-shadow:none}.wrap.dv .row,.wrap.dv .bn{color:CanvasText}.wrap.dv ::slotted(*:focus-visible){outline:3px solid Highlight;outline-offset:2px}}
`;
const kebab = (k) => k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
const labelAttr = (k) => "label-" + kebab(k);
const camel = (a) => a.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const STRING_ATTRS = Object.keys(STRINGS.en).map((k) => "label-" + kebab(k));
const ATTRS = [
"context","mode","count","count-kind","checked-at","server-now",
"low-stock-threshold","scope-label","seller-id","variant-id","entity-id","ships-at",
"money-timing-label","slip-rights-label","threshold-basis-label","cart-quantity","previous-count","previous-mode",
"hold-state","hold-expires-at","hold-scope-label","show-confirmation","locale","numerals",
"motion","theme","variant","label-bn-fallback","label-in-stock","label-in-stock-count","label-only-left",
"label-only-one-left","label-preorder","label-backorder","label-made-to-order","label-preorder-ships","label-backorder-expected",
"label-made-to-order-ships","label-allocation-low","label-allocation-low-one","label-allocation-full","label-out-of-stock","label-discontinued",
"label-discontinued-note","label-unknown","label-unknown-note","label-checked-at","label-threshold-basis","label-shipping-not-stated",
"label-money-not-stated","label-slip-not-stated","label-reserved-until","label-reservation-ended","label-cart-not-reserved","label-insufficient",
"label-insufficient-one","label-was-count","label-was-mode","label-aria-scope","label-aria-basis","label-aria-basis-label",
"label-aria-checked","label-aria-money","label-aria-slip","label-aria-hold-scope"];
const DESIGN_VARIANTS = ["loud-bazaar","premium-river","neo-brutal",
  "rickshaw-art","swiss-grid","night-market","deal-machine","soft-clay"];
const COUNT_ATTRS = new Set(["count","cartQuantity","previousCount"]);
/* Strict parsers: attributes are machine data. A count is a canonical
   non-negative safe integer; Bengali digits, signs, decimals and leading
   zeros are invalid and never render as 0. */
const parseCount = (raw) => {
  if (raw === null || raw === undefined) return { value: null, invalid: false };
  const s = String(raw);
  if (!/^(0|[1-9][0-9]*)$/.test(s)) return { value: null, invalid: true };
  const n = Number(s);
  return Number.isSafeInteger(n)
    ? { value: n, invalid: false } : { value: null, invalid: true };
};
const validDate = (y, m, d) => {
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1
    && t.getUTCDate() === d;
};
/* Offset-bearing instant only; a plain date or offset-free time is not
   an instant and proves no freshness. Returns epoch ms or null. */
const parseInstant = (raw) => {
  if (!raw) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/
    .exec(String(raw).trim());
  if (!m) return null;
  const [, y, mo, d, h, mi, s] = m.map((x, i) => i ? Number(x) : x);
  if (!validDate(y, mo, d) || h > 23 || mi > 59 || (s || 0) > 59) return null;
  const t = Date.parse(String(raw).trim());
  return Number.isFinite(t) ? t : null;
};
/* ships-at also accepts a plain calendar date. */
const parseShips = (raw) => {
  if (!raw) return null;
  const s = String(raw).trim();
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (m) {
    const [y, mo, d] = m.slice(1).map(Number);
    return validDate(y, mo, d) ? { date: s, ms: null } : null;
  }
  const ms = parseInstant(s);
  return ms === null ? null : { date: null, ms };
};
const dhakaParts = (ms) => Object.fromEntries(
  new Intl.DateTimeFormat("en-GB-u-nu-latn", { timeZone: "Asia/Dhaka",
    year: "numeric", month: "short", day: "numeric", hour: "numeric",
    minute: "2-digit", hour12: true }).formatToParts(new Date(ms))
    .map((p) => [p.type, p.value]));
class BzStockStatus extends HTMLElement {
  static get observedAttributes() { return ATTRS; }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._built = false;
    this._strings = null;
    for (const p of [...ATTRS.map(camel), "strings"])
      if (Object.prototype.hasOwnProperty.call(this, p)) {
        const v = this[p]; delete this[p]; this[p] = v;
      }
  }
  connectedCallback() { if (!this._built) this._build(); this._render(); }
  attributeChangedCallback() { if (this._built) this._render(); }
  get strings() { return this._strings; }
  set strings(v) {
    this._strings = v && typeof v === "object" ? v : null;
    if (this._built) this._render();
  }
  get derivedState() { return this._derive().state; }
  set derivedState(_v) { /* read-only: setting is ignored */ }
  get isStale() { return this._derive().stale; }
  set isStale(_v) { /* read-only */ }
  get dataQuality() { return this._derive().dataQuality; }
  set dataQuality(_v) { /* read-only */ }
  _t(key, vars) {
    let tpl = null;
    const placeholders = (s) => [...String(s).matchAll(/\{(\w+)\}/g)]
      .map((x) => x[1]).sort().join(",");
    const over = this.getAttribute(labelAttr(key));
    if (over !== null && placeholders(over) === placeholders(STRINGS.en[key]))
      tpl = over;
    if (tpl === null && this._strings) {
      const s = this._strings;
      const cand = typeof s[key] === "string" ? s[key]
        : s[bzLocale(this)] && typeof s[bzLocale(this)][key] === "string"
          ? s[bzLocale(this)][key]
          : s.en && typeof s.en[key] === "string" ? s.en[key] : null;
      if (cand !== null && placeholders(cand) === placeholders(STRINGS.en[key]))
        tpl = cand;
    }
    if (tpl === null) tpl = STRINGS.en[key];
    return String(tpl).replace(/\{(\w+)\}/g, (_, k) =>
      vars && vars[k] !== undefined ? String(vars[k]) : "{" + k + "}");
  }
  _sys() { return bzSys(this, "M", bzLocale(this)); }
  _num(n) { return bzCount(n, this._sys()); }
  _fmtDateTime(ms) {
    const p = dhakaParts(ms);
    return bzDig(`${p.day} ${p.month} ${p.year}, ${p.hour}:${p.minute} `
      + `${String(p.dayPeriod).toLowerCase()}`, this._sys());
  }
  _fmtDate(ships) {
    if (ships.date) {
      const [y, mo, d] = ships.date.split("-").map(Number);
      const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB-u-nu-latn",
        { timeZone: "UTC", year: "numeric", month: "short", day: "numeric" })
        .formatToParts(new Date(Date.UTC(y, mo - 1, d)))
        .map((x) => [x.type, x.value]));
      return bzDig(`${p.day} ${p.month} ${p.year}`, this._sys());
    }
    const p = dhakaParts(ships.ms);
    return bzDig(`${p.day} ${p.month} ${p.year}`, this._sys());
  }
  _modeWord(mode) {
    return this._t({ "in-stock": "inStock", preorder: "preorder",
      backorder: "backorder", "made-to-order": "madeToOrder",
      "out-of-stock": "outOfStock", discontinued: "discontinued",
      unknown: "unknown" }[mode] || "unknown");
  }
  /* Pure derivation: host data in, exactly one state out. Earlier steps
     win; contradictions resolve toward saying less. */
  _derive() {
    const dq = [];
    const ctxRaw = this.getAttribute("context");
    const context = ["card", "detail", "cart"].includes(ctxRaw)
      ? ctxRaw : "detail";
    const modeRaw = this.getAttribute("mode");
    const mode = MODES.includes(modeRaw) ? modeRaw : null;
    const countP = parseCount(this.getAttribute("count"));
    if (countP.invalid) dq.push("count-invalid");
    let count = countP.value;
    const kindRaw = this.getAttribute("count-kind");
    const kind = kindRaw === "allocation" ? "allocation" : "available";
    const thrRaw = this.getAttribute("low-stock-threshold");
    let threshold = 5, thresholdValid = true;
    if (thrRaw !== null) {
      const p = parseCount(thrRaw);
      if (p.invalid || p.value < 1 || p.value > 10) {
        thresholdValid = false; dq.push("threshold-invalid");
      } else threshold = p.value;
    }
    const checkedAt = parseInstant(this.getAttribute("checked-at"));
    const serverNow = parseInstant(this.getAttribute("server-now"));
    let age = null;
    if (checkedAt !== null && serverNow !== null) {
      age = serverNow - checkedAt;
      if (age < -5 * MIN) { dq.push("checked-at-in-future"); age = null; }
      else if (age < 0) age = 0;
    }
    const ships = parseShips(this.getAttribute("ships-at"));
    const shipsPast = ships !== null && serverNow !== null && (ships.ms !== null
      ? ships.ms < serverNow
      : ships.date < (() => { const p = dhakaParts(serverNow);
          const mo = { Jan:"01",Feb:"02",Mar:"03",Apr:"04",May:"05",Jun:"06",
            Jul:"07",Aug:"08",Sep:"09",Oct:"10",Nov:"11",Dec:"12" }[p.month];
          return `${p.year}-${mo}-${String(p.day).padStart(2, "0")}`; })());
    /* Preliminary state before freshness. */
    let state, claim = "plain";
    if (mode === null || mode === "unknown") state = "unknown";
    else if (mode === "discontinued") { state = "discontinued"; count = null; }
    else if (kind === "allocation"
        && (mode === "in-stock" || mode === "out-of-stock")) {
      dq.push("count-kind-conflict"); count = null; state = mode;
    } else if (mode === "in-stock") {
      if (count === 0) state = "out-of-stock";
      else if (count !== null && thresholdValid && count <= threshold) {
        state = "low-stock"; claim = "low";
      } else state = "in-stock";
    } else if (mode === "out-of-stock") {
      if (count !== null && count > 0) {
        dq.push("mode-count-conflict"); state = "unknown"; count = null;
      } else state = "out-of-stock";
    } else { /* orderable modes */
      claim = "orderable";
      if (kind === "allocation" && count === 0) {
        state = "allocation-full"; claim = "plain";
      } else if (kind === "allocation" && count !== null
          && thresholdValid && count <= threshold) {
        state = "allocation-low"; claim = "low";
      } else { state = mode; if (kind !== "allocation") count = null; }
    }
    /* Cart insufficiency is an exact-count claim: low ceilings apply. */
    const cartQty = parseCount(this.getAttribute("cart-quantity")).value;
    let insufficient = false;
    if (context === "cart" && cartQty !== null && count !== null
        && cartQty > count
        && ["in-stock", "low-stock", "out-of-stock"].includes(state)) {
      insufficient = true; claim = "low";
    }
    /* Freshness gates the claim. Discontinued and unknown never expire. */
    let stale = false;
    if (state !== "discontinued" && state !== "unknown") {
      const [freshMs, staleMs] = CEIL[claim];
      if (age === null || age > staleMs
          || (ORDERABLE.includes(state) && shipsPast)) {
        state = "unknown"; count = null; insufficient = false; stale = false;
      } else stale = age > freshMs;
    }
    if (insufficient) state = "insufficient";
    /* Hold overlay: cart only, on a sellable underlying state, valid
       future absolute expiry proven against server-now. */
    let held = false, holdEndedAt = null;
    if (this.getAttribute("hold-state") === "held" && context === "cart") {
      const exp = parseInstant(this.getAttribute("hold-expires-at"));
      if (exp === null || serverNow === null) dq.push("hold-incomplete");
      else if (exp <= serverNow) holdEndedAt = exp;
      else if (["in-stock", "low-stock", "insufficient"].includes(state))
        held = true;
      else dq.push("hold-incomplete");
    }
    if (held) state = "held";
    const orderable = ORDERABLE.includes(state)
      || state === "allocation-low" || state === "allocation-full";
    if (context !== "card" && (ORDERABLE.includes(state)
        || state === "allocation-low")) {
      if (!this.getAttribute("money-timing-label"))
        dq.push("money-timing-missing");
      if (!this.getAttribute("slip-rights-label"))
        dq.push("slip-rights-missing");
    }
    const priority = ["mode-count-conflict", "count-invalid",
      "threshold-invalid", "count-kind-conflict", "checked-at-in-future",
      "hold-incomplete", "money-timing-missing", "slip-rights-missing"];
    return { context, mode, state, stale, count, threshold, thresholdValid,
      checkedAt, serverNow, ships, cartQty, held, holdEndedAt, orderable,
      dataQuality: priority.find((c) => dq.includes(c)) || null };
  }
  _statement(d) {
    const n = d.count === null ? null : this._num(d.count);
    switch (d.state) {
      case "in-stock":
        return d.count !== null && d.context !== "card"
          ? this._t("inStockCount", { n }) : this._t("inStock");
      case "low-stock":
        return d.count === 1 ? this._t("onlyOneLeft", { n })
          : this._t("onlyLeft", { n });
      case "insufficient":
        return d.count === 1
          ? this._t("insufficientOne", { n, m: this._num(d.cartQty) })
          : this._t("insufficient", { n, m: this._num(d.cartQty) });
      case "held":
        return this._t("reservedUntil", { time: this._fmtDateTime(
          parseInstant(this.getAttribute("hold-expires-at"))) });
      case "preorder": case "backorder": case "made-to-order": {
        if (!d.ships) return this._modeWord(d.state);
        const date = this._fmtDate(d.ships);
        return this._t({ preorder: "preorderShips",
          backorder: "backorderExpected",
          "made-to-order": "madeToOrderShips" }[d.state], { date });
      }
      case "allocation-low": {
        const mode = this._modeWord(d.mode).toLowerCase();
        return d.count === 1 ? this._t("allocationLowOne", { n, mode })
          : this._t("allocationLow", { n, mode });
      }
      case "allocation-full":
        return this._t("allocationFull",
          { mode: this._modeWord(d.mode) });
      case "out-of-stock": return this._t("outOfStock");
      case "discontinued": return this._t("discontinued");
      default: return this._t("unknown");
    }
  }
  _rows(d) {
    /* Each row: visible text plus its accessible sentence. */
    const rows = [];
    const push = (text, aria) => rows.push({ text, aria: aria || text });
    if (d.stale && d.checkedAt !== null) {
      const time = this._fmtDateTime(d.checkedAt);
      push(this._t("checkedAt", { time }), this._t("ariaChecked", { time }));
    }
    const scope = this.getAttribute("scope-label");
    if (scope) push(scope, this._t("ariaScope", { scope }));
    if (d.state === "low-stock" || d.state === "allocation-low") {
      const basis = this.getAttribute("threshold-basis-label");
      if (basis) push(basis, this._t("ariaBasisLabel", { basis }));
      else if (this.getAttribute("low-stock-threshold") !== null)
        push(null, this._t("ariaBasis",
          { threshold: this._num(d.threshold) }));
    }
    if (d.orderable && d.state !== "allocation-full") {
      if (!d.ships) push(this._t("shippingNotStated"));
      const money = this.getAttribute("money-timing-label");
      if (money) push(money, this._t("ariaMoney", { money }));
      else push(this._t("moneyNotStated"));
      const slip = this.getAttribute("slip-rights-label");
      if (slip) push(slip, this._t("ariaSlip", { slip }));
      else push(this._t("slipNotStated"));
    }
    if (d.state === "unknown") push(this._t("unknownNote"));
    if (d.state === "discontinued") push(this._t("discontinuedNote"));
    if (d.held) {
      const hs = this.getAttribute("hold-scope-label");
      if (hs) push(hs, this._t("ariaHoldScope", { scope: hs }));
    }
    if (d.holdEndedAt !== null)
      push(this._t("reservationEnded",
        { time: this._fmtDateTime(d.holdEndedAt) }));
    let changed = false;
    if (d.context === "cart") {
      const prevCount = parseCount(
        this.getAttribute("previous-count")).value;
      if (prevCount !== null && d.count !== null && prevCount !== d.count
          && d.state !== "unknown") {
        changed = true;
        push(this._t("wasCount", { previous: this._num(prevCount),
          now: this._num(d.count) }));
      }
      const prevMode = this.getAttribute("previous-mode");
      const nowMode = d.state === "low-stock" || d.state === "held"
        || d.state === "insufficient" ? "in-stock"
        : d.state === "allocation-low" || d.state === "allocation-full"
          ? d.mode : d.state;
      if (MODES.includes(prevMode) && prevMode !== nowMode) {
        changed = true;
        push(this._t("wasMode", { previous: this._modeWord(prevMode)
          .toLowerCase(), now: this._modeWord(nowMode).toLowerCase() }));
      }
      if (!d.held && (d.state === "low-stock"
          || d.state === "insufficient" || changed))
        push(this._t("cartNotReserved"));
    }
    return { rows, changed };
  }
  _silent(d, changed) {
    if (d.context === "card")
      return d.stale || ["in-stock", "unknown", "held",
        "insufficient"].includes(d.state);
    if (d.context === "cart" && d.state === "in-stock" && !changed
        && d.holdEndedAt === null && !this.hasAttribute("show-confirmation"))
      return true;
    return false;
  }
  _build() {
    this._built = true;
    this.shadowRoot.innerHTML = `<style>${CSS}</style>
<div class="wrap">
  <div class="block" role="group">
    <p class="stmt" part="statement"><span class="ic"></span><span class="tx"></span></p>
    <div class="rows" part="qualification"></div>
  </div>
  <p class="bn" lang="en" hidden></p>
  <div class="rec" part="recovery" hidden><slot name="recovery"></slot></div>
</div>`;
    this._wrap = this.shadowRoot.querySelector(".wrap");
    this._block = this.shadowRoot.querySelector(".block");
    this._stmt = this.shadowRoot.querySelector(".stmt");
    this._ic = this.shadowRoot.querySelector(".ic");
    this._tx = this.shadowRoot.querySelector(".tx");
    this._rowsEl = this.shadowRoot.querySelector(".rows");
    this._bn = this.shadowRoot.querySelector(".bn");
    this._rec = this.shadowRoot.querySelector(".rec");
    this._rowNodes = [];
  }
  _render() {
    if (!this._built) return;
    const d = this._derive();
    const { rows, changed } = this._rows(d);
    const silent = this._silent(d, changed);
    const locale = bzLocale(this);
    const hostStrings = this._strings !== null
      || STRING_ATTRS.some((a) => this.hasAttribute(a));
    const bnFallback = locale === "bn" && !BN_REVIEWED && !hostStrings;
    this.dataset.state = silent ? "silent" : d.state;
    const cls = { "in-stock": "st-in", "low-stock": "st-low",
      preorder: "st-order", backorder: "st-order",
      "made-to-order": "st-order", "allocation-low": "st-allocation-low",
      "allocation-full": "st-allocation-full",
      "out-of-stock": "st-out", discontinued: "st-disc disc",
      unknown: "st-unknown", held: "st-held",
      insufficient: "st-insufficient" }[d.state];
    const dv = DESIGN_VARIANTS.includes(this.getAttribute("variant"))
      ? this.getAttribute("variant") : null;
    this._wrap.dataset.variant = dv ?? "default";
    this._wrap.className = `wrap ${d.context} ${cls}`
      + (locale === "bn" ? " bnText" : "")
      + (dv ? ` dv dv-${dv}` : "");
    this._wrap.lang = bnFallback ? "en" : locale;
    this._wrap.hidden = silent;
    if (silent) { this._rec.hidden = true; return; }
    const statement = this._statement(d);
    const iconKey = { "in-stock": "check-disc", held: "check-disc",
      "low-stock": "warning-triangle",
      "allocation-low": "warning-triangle",
      preorder: "clock", backorder: "clock", "made-to-order": "clock",
      "allocation-full": "error-cross", "out-of-stock": "error-cross",
      insufficient: "error-cross", discontinued: "info-circle",
      unknown: "info-circle" }[d.state];
    const size = d.context === "card" ? 14 : 16;
    const iconHtml = icon(iconKey, size);
    if (this._ic.innerHTML !== iconHtml) this._ic.innerHTML = iconHtml;
    /* Patch text nodes in place; slot and row identity survive. */
    const rich = (text) => {
      let out = esc(text);
      if (d.count !== null) {
        const n = esc(this._num(d.count));
        out = out.replace(n, `<bdi class="num">${n}</bdi>`);
      }
      return `<bdi>${out}</bdi>`;
    };
    const stmtHtml = rich(statement);
    if (this._tx.innerHTML !== stmtHtml) this._tx.innerHTML = stmtHtml;
    const visible = d.context === "card" ? []
      : rows.filter((r) => r.text !== null);
    while (this._rowNodes.length < visible.length) {
      const el = document.createElement("div");
      el.className = "row";
      this._rowsEl.appendChild(el);
      this._rowNodes.push(el);
    }
    this._rowNodes.forEach((el, i) => {
      if (i >= visible.length) { el.hidden = true; return; }
      el.hidden = false;
      const html = rich(visible[i].text);
      if (el.innerHTML !== html) el.innerHTML = html;
    });
    this._rowsEl.hidden = visible.length === 0;
    const ariaParts = [statement,
      ...(d.context === "card"
        ? rows.filter((r) => r.text === null).map((r) => r.aria)
        : rows.map((r) => r.aria))];
    this._block.setAttribute("aria-label",
      ariaParts.map((s) => String(s).replace(/\.\s*$/, "")).join(". ") + ".");
    this._bn.hidden = !bnFallback || d.context === "card";
    if (!this._bn.hidden) this._bn.textContent = this._t("bnFallback");
    const recoveryStates = ["out-of-stock", "allocation-full", "unknown",
      "discontinued", "insufficient"];
    this._rec.hidden = d.context === "card"
      || !recoveryStates.includes(d.state);
  }
}
/* One camelCase property per attribute, reflecting to the attribute so
   host data stays the single source of truth. */
for (const attr of ATTRS) {
  const prop = camel(attr);
  Object.defineProperty(BzStockStatus.prototype, prop, {
    configurable: true, enumerable: true,
    get() {
      if (prop === "variant") {
        const v = this.getAttribute(attr);
        return DESIGN_VARIANTS.includes(v) ? v : "default";
      }
      if (prop === "showConfirmation") return this.hasAttribute(attr);
      if (COUNT_ATTRS.has(prop))
        return parseCount(this.getAttribute(attr)).value;
      if (prop === "lowStockThreshold") {
        const raw = this.getAttribute(attr);
        if (raw === null) return 5;
        const p = parseCount(raw);
        return p.invalid || p.value < 1 || p.value > 10 ? null : p.value;
      }
      return this.getAttribute(attr);
    },
    set(v) {
      if (prop === "showConfirmation") {
        this.toggleAttribute(attr, !!v); return;
      }
      if (v === null || v === undefined) this.removeAttribute(attr);
      else this.setAttribute(attr, String(v));
    },
  });
}
if (!customElements.get("bz-stock-status"))
  customElements.define("bz-stock-status", BzStockStatus);
