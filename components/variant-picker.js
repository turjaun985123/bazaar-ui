/**
 * bz-variant-picker - single-axis variant primitive (size, colour,
 * capacity, pack, text). The composite bz-variant-selector was dropped
 * by the scope audit: the host owns any axis/variant matrix and passes
 * each option's state explicitly; this picker derives no cross-axis
 * availability and never pretends to be the composite.
 * Honesty is structural: no default option list, label, selection,
 * stock or price exists. Absent options render the unavailable line;
 * malformed host data renders one data-error panel and no chips.
 * Not-made (dashed, selectable exploration) is never merged with
 * out-of-stock or discontinued (muted, focusable, aria-disabled, words
 * always shown). Colour is never the only signal: selected carries
 * ring + weight + check badge, every non-available state carries
 * words, and a swatch always sits beside its name (fancy name plus
 * plain family where both are supplied).
 * Controlled: activation paints provisionally, emits the request
 * event, and reverts at the end of dispatch unless the host echoes
 * value synchronously. Re-activating the selected option on a
 * required axis emits nothing; on an optional axis it requests
 * clearing. Money is integer poisha, formatted lakh-grouped with the
 * taka sign, Latin tabular digits. Bangla is unreviewed
 * (BN_REVIEWED=false): bn renders labelled English fallback unless
 * the host supplies reviewed strings. Every string is overridable by
 * label-<key> attribute or the strings property, aria templates
 * included. Zero emoji; every glyph is a custom inline SVG icon by
 * key. No network, no storage, no dependencies. variant: loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay; absent/unknown=default (design only; kind/value selection unchanged).
 *
 * Attributes: axis-id, label, kind (size|colour|capacity|pack|text),
 * value, required, show-error, disabled, disabled-reason, hint,
 * options (JSON), states (JSON map optionId to state),
 * low-stock-threshold, mixed-systems, locale, numerals, motion,
 * theme, variant (design), label-<string-key> for every template.
 * Properties: options, states, strings, value, snapshot (read-only),
 * errorCodes (read-only), plus one camelCase property per attribute.
 * Option: { id, label, sublabel?, state?, reason?, otherValue?,
 * mode?, count?, pricePoisha?, unitPricePoisha?, unitLabel?,
 * deltaPoisha?, deltaBaseLabel?, notify?, swatch?, family?,
 * fancyName?, size? }. State is available, orderable, unknown-stock,
 * not-made, out-of-stock or discontinued.
 * Events: bz-variant-change { axisId, value, previousValue, source },
 * bz-variant-invalid { axisId, value, previousValue, readiness,
 * missingAxes } from validate() only.
 * Slots: size-guide (host trigger; no slot, no trigger), hint.
 * Parts: group, legend, chip, chip-label, chip-sublabel, swatch,
 * check-badge, message.
 */
const BN_REVIEWED = false;
const KINDS = ["size", "colour", "capacity", "pack", "text"];
const STATES = ["available", "orderable", "unknown-stock", "not-made",
  "out-of-stock", "discontinued"];
const MODES = ["preorder", "backorder", "made-to-order"];
const SIZE_SYSTEMS = ["alpha", "inch", "shoe-uk-eu", "age", "free"];
const PATTERNS = ["striped", "checked", "dotted", "floral"];
const DESIGN_VARIANTS = ["loud-bazaar", "premium-river", "neo-brutal",
  "rickshaw-art", "swiss-grid", "night-market", "deal-machine", "soft-clay"];
/* bz-strings:begin */
const STRINGS = { en: {
bnFallback:"Bangla translation is in review; showing English.",
groupUnlabelled:"Variant options",
requiredLegend:"{label} (required)",
requiredWord:"required",
chosenColour:"{name} ({family} family)",
outOfStock:"Out of stock",
discontinued:"Discontinued",
notMade:"Not made",
notMadeIn:"Not made in {other}",
unknownStock:"Stock not confirmed",
preorder:"Preorder",
backorder:"Backorder",
madeToOrder:"Made to order",
orderable:"Orderable",
onlyLeft:"Only {n} left",
priceUnavailable:"Price unavailable",
priceWithUnit:"{price} · {unitPrice}/{unit}",
deltaVs:"{delta} vs {base}",
deltaName:"{label}, {delta} compared with {base}",
optionName:"{label}",
optionNameSub:"{label}, {sublabel}",
colourName:"{name}, {family} family",
colourNameSub:"{name}, {family} family, {sublabel}",
stateName:"{name}, {state}",
stateNameReason:"{name}, {state}: {reason}",
notifyName:"{name}, notify available",
announceSelected:"{axis}: {label}",
announceSelectedNoAxis:"{label}",
announceCleared:"{axis} cleared",
announceClearedNoAxis:"Selection cleared",
announceUnavailable:"{label}: {state}",
announceUnavailableReason:"{label}: {reason}",
chooseError:"Choose a {axis}",
chooseErrorGeneric:"Choose an option",
optionsUnavailable:"Options unavailable",
dataErrorHeading:"Options could not be loaded",
dataErrorBody:"These options could not be shown. Check the option data and try again.",
groupDisabled:"Options are temporarily unavailable",
approxColourHint:"Screen colour may differ from the product",
freeSizeWarning:"Measurements not provided by the seller",
ageWarning:"Children of the same age differ in size; check the measurements" } };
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
/* Money in chips: canonical bzMoney figure with the taka glyph;
   digit system follows the money class (numerals attribute). */
const bzMoneyTk = (el, poisha) => "৳" + bzMoney(poisha, bzSys(el, "M", bzLocale(el)), false);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/* Only plain colour values may reach a swatch style. Host swatch
   colours are product data, never theme tokens, so var() is refused. */
const safeColor = (s) => {
  const v = String(s ?? "").trim();
  return /^(#[0-9a-f]{3,8}|[a-z]+|rgba?\([\d\s.,%]+\)|hsla?\([\d\s.,%]+\)|oklch\([\d\s.,%]+\)|oklab\([\d\s.,%]+\)|lab\([\d\s.,%]+\)|lch\([\d\s.,%]+\)|color\([a-z0-9\s.,%-]+\))$/i
    .test(v) ? v : "";
};
const ICONS = {
generic:'<path d="M7.5 3.9h9a3.6 3.6 0 0 1 3.6 3.6v9a3.6 3.6 0 0 1-3.6 3.6h-9a3.6 3.6 0 0 1-3.6-3.6v-9a3.6 3.6 0 0 1 3.6-3.6Z" stroke-dasharray="3.4 2.6"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
check:'<path d="M4 12.8l5.2 5.2L20 6.8"/>',
"info-circle":'<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
"warning-triangle":'<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
"error-cross":'<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
ruler:'<path d="M3.8 16.2L16.2 3.8a1.8 1.8 0 0 1 2.5 0l1.5 1.5a1.8 1.8 0 0 1 0 2.5L7.8 20.2a1.8 1.8 0 0 1-2.5 0l-1.5-1.5a1.8 1.8 0 0 1 0-2.5Z"/><path d="M8.2 13.4l2.4 2.4"/><path d="M11.2 10.4l2.4 2.4"/><path d="M14.2 7.4l2.4 2.4"/>'};
const icon = (k, s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" data-icon="${ICONS[k] ? k : "generic"}">${ICONS[k] || ICONS.generic}</svg>`;
/* Alias block from the canonical token table (reconciliation s2.4),
   applied form per ruling R-02: light var() fallbacks, dark media,
   explicit theme blocks. Hex lives only in these alias fallbacks. */
const TOK = [["surface","FFFDF7","1E1C1A"],["surface-muted","F0E7D3","272421"],
["surface-inset","EAE0C9","0F0E0C"],["text","1D2A23","F7ECDE"],
["text-muted","4C5A50","CDBFAC"],["border","D9CFB8","4B463F"],
["border-strong","776F5C","958A7A"],["primary","09555B","1DA3C2"],
["primary-hover","074A50","2CBADA"],["on-primary","FFFFFF","04262B"],
["primary-soft","DCEEE9","1E3438"],["primary-text","06444A","41CBEB"],
["warning-text","7A4703","FFBD54"],
["danger","B3261E","ED412B"],["danger-text","9C1F18","FF8E80"],
["on-danger","FFFFFF","200400"],["danger-tint","F9E3DE","4E251E"],
["focus-inner","FFFFFF","0D1114"],["focus-ring","063F4A","A2D8FF"]];
const al = (i, v) => TOK.map((t) =>
  `--_${t[0]}:${v ? `var(--bz-${t[0]},#${t[i]})` : "#" + t[i]};`).join("");
const CSS = `:host{${al(1,1)}--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;--_radius-md:var(--bz-radius-md,12px);--_radius-sm:var(--bz-radius-sm,8px);--_radius-round:var(--bz-radius-round,50%);--_sp1:var(--bz-space-1,0.125rem);--_sp2:var(--bz-space-2,0.25rem);--_sp3:var(--bz-space-3,0.375rem);--_sp4:var(--bz-space-4,0.5rem);--_sp5:var(--bz-space-5,0.75rem);--_sp6:var(--bz-space-6,1rem);--_h-min:var(--bz-control-h-min,max(44px,2.75rem));--_duration-1:var(--bz-duration-1,120ms);--_ease:var(--bz-ease-standard,cubic-bezier(0.4, 0, 0.2, 1));display:block;color-scheme:light;font-family:var(--_font);color:var(--_text)}
@media(prefers-color-scheme:dark){:host{${al(2,1)}color-scheme:dark}}
:host([theme="dark"]){${al(2,0)}color-scheme:dark}:host([theme="light"]){${al(1,0)}color-scheme:light}
*{box-sizing:border-box}[hidden]{display:none!important}
.wrap{display:block;max-inline-size:100%}
.legendrow{display:flex;align-items:center;gap:var(--_sp4);flex-wrap:wrap;margin-block-end:var(--_sp4)}
.legend{font-size:0.875rem;font-weight:600;line-height:1.4}
.chosen{font-size:0.875rem;font-weight:400;line-height:1.4;color:var(--_text-muted);unicode-bidi:plaintext}
.req{color:var(--_danger-text);font-weight:700}
.guide{margin-inline-start:auto;display:inline-flex;align-items:center;gap:var(--_sp3);color:var(--_primary-text)}
.guide ::slotted(*){min-block-size:var(--_h-min);font:inherit;font-size:0.875rem;font-weight:600;color:var(--_primary-text)}
.hintrow{margin-block-end:var(--_sp4);font-size:0.8125rem;line-height:1.45;color:var(--_text-muted);unicode-bidi:plaintext}
.group{display:flex;flex-wrap:wrap;gap:var(--_sp4);align-items:stretch;padding-block-start:var(--_sp4);padding-inline-end:var(--_sp4)}
.chip{position:relative;display:inline-flex;align-items:flex-start;gap:var(--_sp4);min-block-size:var(--_h-min);min-inline-size:44px;max-inline-size:100%;padding:var(--_sp4) calc(var(--_sp5) + var(--_sp1));border:1.5px solid var(--_border-strong);border-radius:var(--_radius-md);background:var(--_surface);color:var(--_text);font:inherit;text-align:start;cursor:pointer;transition:border-color var(--_duration-1) var(--_ease),background-color var(--_duration-1) var(--_ease)}
.wrap.size .chip{min-inline-size:48px}
.chip .tx{display:flex;flex-direction:column;gap:var(--_sp1);min-inline-size:0}
.wrap.size .chip .tx{align-items:center;text-align:center}
.lab{font-size:0.9375rem;font-weight:500;line-height:1.35;overflow-wrap:anywhere;unicode-bidi:plaintext}
.sub{font-size:0.8125rem;font-weight:400;line-height:1.35;color:var(--_text-muted);overflow-wrap:anywhere;unicode-bidi:plaintext}
.sub.state{font-weight:600}
.chip[aria-checked="true"]{border-color:var(--_primary);background:var(--_primary-soft);box-shadow:inset 0 0 0 1px var(--_primary)}
.chip[aria-checked="true"] .lab{font-weight:700}
.chip[aria-checked="true"] .sub{color:var(--_primary-text)}
.chip.not-made{border-style:dashed;background:var(--_surface-inset)}
.chip.not-made[aria-checked="true"]{border-color:var(--_primary);background:var(--_primary-soft);box-shadow:inset 0 0 0 1px var(--_primary)}
.chip.out-of-stock,.chip.discontinued{border-width:1px;border-color:var(--_border);background:var(--_surface-muted);cursor:not-allowed}
.chip.out-of-stock .lab,.chip.discontinued .lab{color:var(--_text-muted)}
.chip.out-of-stock .sub.state{color:var(--_danger-text)}
.chip.discontinued .sub.state{color:var(--_text-muted)}
.chip.out-of-stock[aria-checked="true"],.chip.discontinued[aria-checked="true"]{border-width:1.5px;border-color:var(--_danger-text);background:var(--_surface-muted);box-shadow:none}
.chip.out-of-stock[aria-checked="true"] .lab,.chip.discontinued[aria-checked="true"] .lab{color:var(--_text)}
.chip .sub.low{color:var(--_warning-text);font-weight:600}
.wrap.disabled .chip{background:var(--_surface-muted);cursor:not-allowed}
.wrap.disabled .chip[aria-checked="true"]{background:var(--_surface-muted)}
@media(hover:hover) and (pointer:fine){
.chip:hover:not(.out-of-stock,.discontinued){border-color:color-mix(in srgb,var(--_border-strong) 45%,var(--_text))}
.chip[aria-checked="true"]:hover:not(.out-of-stock,.discontinued){border-color:var(--_primary-hover)}
.wrap.disabled .chip:hover{border-color:var(--_border-strong)}
.chip:active:not(.out-of-stock,.discontinued){background:var(--_surface-muted)}
.chip[aria-checked="true"]:active:not(.out-of-stock,.discontinued){background:color-mix(in srgb,var(--_primary-soft) 80%,var(--_primary))}}
.chip:focus-visible{outline:none;box-shadow:0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring)}
.chip[aria-checked="true"]:focus-visible{box-shadow:inset 0 0 0 1px var(--_primary),0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring)}
.swatch{flex:none;width:24px;height:24px;margin-block-start:calc(var(--_sp1) / 2);border:1px solid var(--_border-strong);border-radius:var(--_radius-round)}
.pattern{flex:none;width:24px;height:24px;margin-block-start:calc(var(--_sp1) / 2);border:1px solid var(--_border-strong);border-radius:var(--_radius-sm)}
.badge{position:absolute;inset-block-start:calc((var(--_sp3) + var(--_sp1) / 2) * -1);inset-inline-end:calc((var(--_sp3) + var(--_sp1) / 2) * -1);width:18px;height:18px;border-radius:var(--_radius-round);background:var(--_primary);color:var(--_on-primary);box-shadow:0 0 0 2px var(--_surface);display:grid;place-items:center}
.badge.bad{background:var(--_danger);color:var(--_on-danger)}
.stateicon{flex:none;display:inline-grid;place-items:center;margin-block-start:calc(var(--_sp1) / 2);color:var(--_text-muted)}
.msg{display:flex;gap:var(--_sp3);align-items:flex-start;margin:var(--_sp3) 0 0;font-size:0.875rem;font-weight:500;line-height:1.45}
.msg svg{flex:none;margin-block-start:var(--_sp1)}
.msg.err{color:var(--_danger-text)}
.warnrow{display:flex;gap:var(--_sp3);align-items:flex-start;margin:var(--_sp3) 0 0;font-size:0.8125rem;line-height:1.45;color:var(--_warning-text)}
.warnrow.info{color:var(--_text-muted)}
.warnrow svg{flex:none;margin-block-start:calc(var(--_sp1) / 2)}
.emptyrow{display:flex;gap:var(--_sp3);align-items:center;margin:0;font-size:0.875rem;line-height:1.45;color:var(--_text-muted)}
.panel{background:var(--_danger-tint);border:1.5px solid var(--_danger-text);border-radius:var(--_radius-md);padding:var(--_sp6);color:var(--_text)}
.panel h3{display:flex;gap:var(--_sp4);align-items:center;margin:0 0 var(--_sp3);font-size:0.9375rem;font-weight:700;line-height:1.4;color:var(--_danger-text)}
.panel p{margin:0;font-size:0.875rem;line-height:1.45}
.bn{margin:var(--_sp2) 0 0;font-size:0.75rem;line-height:1.45;color:var(--_text-muted)}
.wrap.bnText .legend,.wrap.bnText .chosen,.wrap.bnText .lab,.wrap.bnText .sub,.wrap.bnText .hintrow,.wrap.bnText .msg,.wrap.bnText .warnrow,.wrap.bnText .emptyrow,.wrap.bnText .panel p{line-height:1.6}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media(prefers-reduced-motion:reduce){:host{--_duration-1:0ms}.chip{transition:none}}
:host([motion="reduce"]){--_duration-1:0ms}
@media(forced-colors:active){
.chip{background:Canvas;border-color:ButtonText;color:CanvasText;box-shadow:none}
.chip[aria-checked="true"]{border:2.5px solid Highlight;background:Canvas;box-shadow:none}
.chip.not-made{border-style:dashed;background:Canvas}
.chip.out-of-stock,.chip.discontinued{background:Canvas;border-color:GrayText}
.chip.out-of-stock .lab,.chip.discontinued .lab,.chip.out-of-stock .sub,.chip.discontinued .sub{color:GrayText}
.lab,.sub,.legend,.chosen,.hintrow,.msg,.warnrow,.emptyrow,.bn,.guide{color:CanvasText}
.badge{background:Highlight;color:HighlightText;box-shadow:none}
.badge.bad{background:Highlight;color:HighlightText}
.swatch,.pattern{forced-color-adjust:none;border-color:ButtonText}
.chip:focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}
.panel{background:Canvas;border-color:CanvasText;color:CanvasText}
.panel h3{color:CanvasText}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
/* Design variants: .wrap[data-variant] marker; default above
   unchanged. Chrome only; swatch fills stay host product data. */
.wrap{--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-mint:#E8F7EE;--_v-rose-soft:#FDE8EC;--_v-mint-deep:#BFE0D6;--_v-amber-dark:#E08A00;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;--_v-amber-soft:#FFE3B3;--_v-teal-soft:#C7F0EA;--_v-peach-soft:#FFD9C7;--_v-gold-pale:#FFF3CF;--_v-gold2:#FFE0A1;--_v-sand:#FFE7CF;--_v-marigold2:#F7C65C;--_accent:var(--bz-accent,#F0A202)}
.wrap.dv{position:relative;padding:var(--_sp6);border-radius:20px;box-shadow:0 20px 44px color-mix(in srgb,var(--_v-ink) 28%,transparent)}
.wrap.dv .legend{font-size:1.1875rem;font-weight:800;letter-spacing:-.02em}
.wrap.dv .chosen{font-weight:700}
.wrap.dv .req{color:var(--_v-red)}
.wrap.dv .guide ::slotted(*){color:inherit}
.wrap.dv .group{gap:var(--_sp4);padding-block-start:var(--_sp5);padding-inline-end:var(--_sp4)}
.wrap.dv .chip{min-block-size:56px;padding:var(--_sp5) var(--_sp6);border-radius:16px;transition:transform var(--_duration-1) var(--_ease),opacity var(--_duration-1) var(--_ease)}
.wrap.dv .lab{font-size:1rem;font-weight:700}
.wrap.dv .chip[aria-checked="true"] .lab{font-weight:800}
.wrap.dv .badge{width:22px;height:22px}
.wrap.dv .swatch,.wrap.dv .pattern{width:28px;height:28px}
.wrap.dv .panel{border-radius:16px}
.wrap.dv .msg,.wrap.dv .warnrow{font-weight:600}
.wrap.dv .chip:hover:not(.out-of-stock,.discontinued) .lab{text-decoration:underline}
.wrap.dv .chip:active:not(.out-of-stock,.discontinued){transform:scale(.98)}
.wrap.dv-loud-bazaar{background:var(--_v-cream);color:var(--_text);border:2px solid var(--_primary);border-radius:34px 34px 18px 18px;box-shadow:0 18px 36px color-mix(in srgb,var(--_v-marigold2) 46%,transparent)}
.wrap.dv-loud-bazaar .legend{text-transform:uppercase;letter-spacing:.02em;color:var(--_primary-text)}
.wrap.dv-loud-bazaar .chosen{display:inline-block;padding:var(--_sp2) var(--_sp4);border-radius:999px;background:var(--_v-marigold);color:var(--_v-ink);font-weight:800}
.wrap.dv-loud-bazaar .guide{color:var(--_danger-text);font-weight:800}
.wrap.dv-loud-bazaar .hintrow{background:var(--_v-mint);padding:var(--_sp3) var(--_sp4);border-radius:16px;color:var(--_primary-text)}
.wrap.dv-loud-bazaar .chip{background:linear-gradient(180deg,var(--_v-paper),var(--_v-gold-soft));border:2px solid var(--_primary);border-radius:26px 26px 14px 14px;color:var(--_primary-text)}
.wrap.dv-loud-bazaar .sub{color:color-mix(in srgb,var(--_primary-text) 76%,var(--_v-cream))}
.wrap.dv-loud-bazaar .chip[aria-checked="true"]{background:linear-gradient(135deg,var(--_accent),var(--_v-marigold));border-color:var(--_v-red);color:var(--_v-ink);box-shadow:inset 0 0 0 2px var(--_v-cream),0 12px 24px color-mix(in srgb,var(--_v-marigold) 48%,transparent)}
.wrap.dv-loud-bazaar .chip[aria-checked="true"] .sub{color:var(--_v-ink)}
.wrap.dv-loud-bazaar .badge{background:var(--_v-pink);color:var(--_v-cream);box-shadow:0 0 0 2px var(--_v-cream)}
.wrap.dv-loud-bazaar .swatch{border:2px solid var(--_primary);border-radius:12px 12px 6px 6px;box-shadow:0 0 0 2px var(--_v-mint-deep)}
.wrap.dv-loud-bazaar .pattern{border:2px solid var(--_primary);border-radius:12px 12px 6px 6px}
.wrap.dv-loud-bazaar .msg.err{color:var(--_v-red)}
.wrap.dv-loud-bazaar .panel{background:var(--_v-rose-soft);border:2px solid var(--_v-red)}
.wrap.dv-premium-river{background:color-mix(in srgb,var(--_primary) 76%,var(--_v-night));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_accent) 44%,transparent);border-radius:8px}
.wrap.dv-premium-river .legend{font-family:serif;font-weight:400;font-size:1.5rem;letter-spacing:0}
.wrap.dv-premium-river .chosen{color:var(--_accent);letter-spacing:.14em;text-transform:uppercase;font-size:.6875rem}
.wrap.dv-premium-river .req{color:var(--_v-pink-soft)}
.wrap.dv-premium-river .guide{color:var(--_accent)}
.wrap.dv-premium-river .hintrow{color:color-mix(in srgb,var(--_v-cream) 74%,var(--_primary))}
.wrap.dv-premium-river .chip{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 44%,transparent);border-radius:999px;color:var(--_v-cream)}
.wrap.dv-premium-river .sub{color:color-mix(in srgb,var(--_v-cream) 72%,var(--_primary))}
.wrap.dv-premium-river .chip[aria-checked="true"]{background:var(--_accent);border-color:transparent;color:var(--_v-ink);box-shadow:0 14px 28px color-mix(in srgb,var(--_v-marigold2) 34%,transparent)}
.wrap.dv-premium-river .chip[aria-checked="true"] .sub{color:color-mix(in srgb,var(--_v-ink) 78%,var(--_accent))}
.wrap.dv-premium-river .badge{background:var(--_v-gold);color:var(--_v-ink);box-shadow:0 0 0 2px var(--_v-night)}
.wrap.dv-premium-river .swatch,.wrap.dv-premium-river .pattern{border:1px solid color-mix(in srgb,var(--_accent) 60%,transparent);border-radius:50%}
.wrap.dv-premium-river .msg.err{color:var(--_v-pink-soft)}
.wrap.dv-premium-river .warnrow{color:var(--_v-gold2)}
.wrap.dv-premium-river .emptyrow,.wrap.dv-premium-river .bn{color:color-mix(in srgb,var(--_v-cream) 72%,var(--_primary))}
.wrap.dv-premium-river .panel{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 40%,transparent);color:var(--_v-cream)}
.wrap.dv-premium-river .panel h3{font-family:serif;font-weight:400;color:var(--_accent)}
.wrap.dv-neo-brutal{background:var(--_v-paper);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:10px 10px 0 var(--_v-ink)}
.wrap.dv-neo-brutal .legend{text-transform:uppercase;font-weight:900;letter-spacing:.01em}
.wrap.dv-neo-brutal .chosen{display:inline-block;padding:var(--_sp2) var(--_sp4);background:var(--_v-pink);color:var(--_v-cream);border:2px solid var(--_v-ink);box-shadow:3px 3px 0 var(--_v-ink);font-weight:900}
.wrap.dv-neo-brutal .guide{color:var(--_v-ink);font-weight:900;text-decoration:underline}
.wrap.dv-neo-brutal .hintrow{background:var(--_v-blue-soft);border:2px solid var(--_v-ink);padding:var(--_sp3) var(--_sp4);color:var(--_v-ink);font-weight:600}
.wrap.dv-neo-brutal .chip{background:var(--_v-yellow);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink);color:var(--_v-ink)}
.wrap.dv-neo-brutal .chip:nth-child(2){background:var(--_v-blue-soft)}
.wrap.dv-neo-brutal .chip:nth-child(3){background:var(--_v-green-soft)}
.wrap.dv-neo-brutal .chip:nth-child(4){background:var(--_v-pink-soft)}
.wrap.dv-neo-brutal .chip:nth-child(5){background:var(--_v-lilac-soft)}
.wrap.dv-neo-brutal .chip:nth-child(6){background:var(--_v-amber-soft)}
.wrap.dv-neo-brutal .chip:nth-child(7){background:var(--_v-teal-soft)}
.wrap.dv-neo-brutal .chip:nth-child(8){background:var(--_v-peach-soft)}
.wrap.dv-neo-brutal .lab{text-transform:uppercase;font-size:.875rem;letter-spacing:.04em;font-weight:900}
.wrap.dv-neo-brutal .sub{color:color-mix(in srgb,var(--_v-ink) 78%,var(--_v-paper));font-weight:600}
.wrap.dv-neo-brutal .chip[aria-checked="true"]{background:var(--_v-pink);color:var(--_v-cream);transform:rotate(-1.5deg);box-shadow:7px 7px 0 var(--_v-ink)}
.wrap.dv-neo-brutal .chip[aria-checked="true"] .sub{color:var(--_v-cream)}
.wrap.dv-neo-brutal .badge{background:var(--_v-ink);color:var(--_v-yellow);border:2px solid var(--_v-ink);border-radius:0;box-shadow:none}
.wrap.dv-neo-brutal .swatch,.wrap.dv-neo-brutal .pattern{border:3px solid var(--_v-ink);border-radius:0}
.wrap.dv-neo-brutal .msg.err{color:var(--_v-red)}
.wrap.dv-neo-brutal .panel{background:var(--_v-pink-soft);border:3px solid var(--_v-ink);border-radius:0;box-shadow:6px 6px 0 var(--_v-ink);color:var(--_v-ink)}
.wrap.dv-neo-brutal .panel h3{color:var(--_v-red);text-transform:uppercase}
.wrap.dv-rickshaw-art{background:var(--_v-paper);color:var(--_text);border:2px solid color-mix(in srgb,var(--_v-green) 48%,transparent);border-radius:20px;padding-block-start:calc(var(--_sp6) + var(--_sp5))}
.wrap.dv-rickshaw-art::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:14px;border-radius:18px 18px 0 0;background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_primary) 78px 104px)}
.wrap.dv-rickshaw-art .legend{color:var(--_v-green-dark)}
.wrap.dv-rickshaw-art .chosen{color:var(--_v-red);font-weight:800}
.wrap.dv-rickshaw-art .guide{color:var(--_v-red);font-weight:800}
.wrap.dv-rickshaw-art .hintrow{background:var(--_v-gold-pale);border:2px dashed color-mix(in srgb,var(--_v-green) 50%,transparent);padding:var(--_sp3) var(--_sp4);border-radius:14px;color:var(--_v-green-dark)}
.wrap.dv-rickshaw-art .chip{background:radial-gradient(circle at 50% 30%,var(--_v-gold-pale),var(--_v-gold-soft));border:2px solid var(--_v-green);border-radius:18px;color:var(--_v-green-dark)}
.wrap.dv-rickshaw-art .sub{color:color-mix(in srgb,var(--_v-green-dark) 80%,var(--_v-paper))}
.wrap.dv-rickshaw-art .chip[aria-checked="true"]{background:linear-gradient(150deg,var(--_v-green),var(--_v-green-dark));border-color:var(--_v-green-dark);color:var(--_v-cream);box-shadow:0 14px 26px color-mix(in srgb,var(--_v-green) 36%,transparent)}
.wrap.dv-rickshaw-art .chip[aria-checked="true"] .sub{color:var(--_v-gold-soft)}
.wrap.dv-rickshaw-art .chip.not-made{border:3px dashed var(--_v-red)}
.wrap.dv-rickshaw-art .badge{background:var(--_v-gold);color:var(--_v-ink);border:2px dashed var(--_v-cream);box-shadow:0 0 0 2px var(--_v-green-dark)}
.wrap.dv-rickshaw-art .swatch,.wrap.dv-rickshaw-art .pattern{border:3px dashed color-mix(in srgb,var(--_v-green) 62%,transparent);border-radius:50%}
.wrap.dv-rickshaw-art .msg.err{color:var(--_v-red)}
.wrap.dv-rickshaw-art .panel{background:var(--_v-mint);border:3px dashed color-mix(in srgb,var(--_v-red) 52%,transparent)}
.wrap.dv-swiss-grid{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-block-start:8px solid var(--_v-swiss);border-radius:0;box-shadow:none}
.wrap.dv-swiss-grid .legend{font-size:1.375rem;letter-spacing:-.03em}
.wrap.dv-swiss-grid .chosen{color:var(--_v-swiss);text-transform:uppercase;letter-spacing:.08em;font-size:.75rem;font-weight:800}
.wrap.dv-swiss-grid .req{color:var(--_v-swiss)}
.wrap.dv-swiss-grid .guide{color:var(--_v-ink);font-weight:700;text-decoration:underline}
.wrap.dv-swiss-grid .hintrow{border-inline-start:6px solid var(--_v-swiss);padding-inline-start:var(--_sp4);color:var(--_v-ink)}
.wrap.dv-swiss-grid .chip{background:var(--_v-grey);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink);box-shadow:none}
.wrap.dv-swiss-grid .sub{text-transform:uppercase;letter-spacing:.08em;font-size:.6875rem;color:color-mix(in srgb,var(--_v-ink) 72%,var(--_v-paper))}
.wrap.dv-swiss-grid .chip[aria-checked="true"]{background:var(--_v-swiss);border-color:var(--_v-ink);color:var(--_v-paper);box-shadow:inset 0 0 0 2px var(--_v-paper)}
.wrap.dv-swiss-grid .chip[aria-checked="true"] .sub{color:var(--_v-paper)}
.wrap.dv-swiss-grid .badge{background:var(--_v-ink);color:var(--_v-paper);border-radius:0;box-shadow:0 0 0 2px var(--_v-paper)}
.wrap.dv-swiss-grid .swatch,.wrap.dv-swiss-grid .pattern{border:2px solid var(--_v-ink);border-radius:0}
.wrap.dv-swiss-grid .msg.err{color:var(--_v-swiss)}
.wrap.dv-swiss-grid .panel{background:var(--_v-grey);border:0;border-inline-start:8px solid var(--_v-swiss);border-radius:0;color:var(--_v-ink)}
.wrap.dv-swiss-grid .panel h3{color:var(--_v-swiss);letter-spacing:-.02em}
.wrap.dv-night-market{background:linear-gradient(150deg,var(--_v-night),var(--_v-indigo));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 52%,transparent);border-radius:24px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 38%,transparent),0 22px 48px color-mix(in srgb,var(--_v-magenta) 32%,transparent)}
.wrap.dv-night-market .legend{background:linear-gradient(90deg,var(--_v-lilac),var(--_v-magenta));-webkit-background-clip:text;background-clip:text;color:transparent}
.wrap.dv-night-market .chosen{color:var(--_v-lilac);letter-spacing:.12em;text-transform:uppercase;font-size:.75rem}
.wrap.dv-night-market .req{color:var(--_v-pink-soft)}
.wrap.dv-night-market .guide{color:var(--_v-lilac);font-weight:700}
.wrap.dv-night-market .hintrow{background:color-mix(in srgb,var(--_v-violet) 20%,transparent);padding:var(--_sp3) var(--_sp4);border-radius:12px;color:var(--_v-lilac-soft)}
.wrap.dv-night-market .chip{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_v-cream) 18%,transparent);border-radius:16px;color:var(--_v-cream)}
.wrap.dv-night-market .sub{color:color-mix(in srgb,var(--_v-cream) 68%,var(--_v-violet))}
.wrap.dv-night-market .chip[aria-checked="true"]{background:linear-gradient(145deg,var(--_v-violet),var(--_v-magenta));border-color:transparent;color:var(--_v-paper);box-shadow:0 16px 32px color-mix(in srgb,var(--_v-magenta) 42%,transparent)}
.wrap.dv-night-market .chip[aria-checked="true"] .sub{color:var(--_v-pink-soft)}
.wrap.dv-night-market .badge{background:var(--_v-lilac);color:var(--_v-night);box-shadow:0 0 0 2px var(--_v-night),0 0 18px color-mix(in srgb,var(--_v-lilac) 70%,transparent)}
.wrap.dv-night-market .swatch,.wrap.dv-night-market .pattern{border:1px solid var(--_v-lilac);border-radius:12px}
.wrap.dv-night-market .msg.err{color:var(--_v-pink-soft)}
.wrap.dv-night-market .warnrow{color:var(--_v-gold2)}
.wrap.dv-night-market .emptyrow,.wrap.dv-night-market .bn{color:var(--_v-lilac-soft)}
.wrap.dv-night-market .panel{background:color-mix(in srgb,var(--_v-violet) 16%,transparent);border:1px solid color-mix(in srgb,var(--_v-magenta) 56%,transparent);color:var(--_v-cream)}
.wrap.dv-night-market .panel h3{color:var(--_v-pink-soft)}
.wrap.dv-deal-machine{background:var(--_v-cream2);color:var(--_v-ink);border:1px solid var(--_v-sand);border-radius:12px}
.wrap.dv-deal-machine .legend{text-transform:uppercase;font-weight:900;font-style:italic;letter-spacing:-.01em}
.wrap.dv-deal-machine .chosen{display:inline-block;padding:var(--_sp2) var(--_sp4);border-radius:999px;background:var(--_v-yellow);color:var(--_v-ink);font-weight:900}
.wrap.dv-deal-machine .guide{color:var(--_v-orange);font-weight:800}
.wrap.dv-deal-machine .hintrow{background:var(--_v-sand);padding:var(--_sp3) var(--_sp4);border-radius:8px;color:color-mix(in srgb,var(--_v-ink) 82%,var(--_v-orange))}
.wrap.dv-deal-machine .group{gap:var(--_sp3)}
.wrap.dv-deal-machine .chip{min-block-size:52px;padding:var(--_sp4) var(--_sp5);background:linear-gradient(160deg,var(--_v-cream2),var(--_v-sand));border:2px solid var(--_v-orange);border-radius:10px;color:var(--_v-ink)}
.wrap.dv-deal-machine .lab{font-size:.9375rem;font-weight:800}
.wrap.dv-deal-machine .sub{color:color-mix(in srgb,var(--_v-ink) 72%,var(--_v-orange));font-weight:600}
.wrap.dv-deal-machine .sub.low{color:var(--_v-amber-dark)}
.wrap.dv-deal-machine .chip[aria-checked="true"]{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));border-color:var(--_v-orange);color:var(--_v-cream);box-shadow:0 12px 24px color-mix(in srgb,var(--_v-orange) 38%,transparent)}
.wrap.dv-deal-machine .chip[aria-checked="true"] .sub{color:var(--_v-cream)}
.wrap.dv-deal-machine .badge{background:var(--_v-yellow);color:var(--_v-ink);box-shadow:0 0 0 2px var(--_v-cream2)}
.wrap.dv-deal-machine .swatch,.wrap.dv-deal-machine .pattern{border:2px solid var(--_v-orange);border-radius:8px}
.wrap.dv-deal-machine .msg.err{color:var(--_v-red)}
.wrap.dv-deal-machine .panel{background:var(--_v-sand);border:2px solid var(--_v-orange);border-radius:12px;color:var(--_v-ink)}
.wrap.dv-deal-machine .panel h3{color:var(--_v-red);text-transform:uppercase}
.wrap.dv-soft-clay{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border:1px solid var(--_v-clay-pale);border-radius:32px;box-shadow:0 20px 40px color-mix(in srgb,var(--_v-clay) 24%,transparent)}
.wrap.dv-soft-clay .legend{letter-spacing:-.02em}
.wrap.dv-soft-clay .chosen{color:var(--_v-clay);font-weight:800}
.wrap.dv-soft-clay .guide{color:var(--_v-clay);font-weight:700}
.wrap.dv-soft-clay .hintrow{background:var(--_v-cream);padding:var(--_sp3) var(--_sp5);border-radius:20px;color:color-mix(in srgb,var(--_v-clay-ink) 76%,var(--_v-clay-bg))}
.wrap.dv-soft-clay .chip{background:linear-gradient(150deg,var(--_v-paper),var(--_v-clay-pale));border:1px solid var(--_v-clay-soft);border-radius:999px;color:var(--_v-clay-ink);box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-paper) 66%,transparent),inset 0 -10px 18px color-mix(in srgb,var(--_v-clay) 16%,transparent)}
.wrap.dv-soft-clay .sub{color:color-mix(in srgb,var(--_v-clay-ink) 72%,var(--_v-clay-bg))}
.wrap.dv-soft-clay .chip[aria-checked="true"]{background:linear-gradient(150deg,var(--_v-clay-ink),color-mix(in srgb,var(--_v-clay-ink) 76%,var(--_v-clay)));border-color:transparent;color:var(--_v-clay-bg);box-shadow:0 16px 30px color-mix(in srgb,var(--_v-clay-ink) 34%,transparent)}
.wrap.dv-soft-clay .chip[aria-checked="true"] .sub{color:var(--_v-clay-soft)}
.wrap.dv-soft-clay .badge{background:var(--_v-clay);color:var(--_v-cream);box-shadow:0 0 0 2px var(--_v-clay-bg)}
.wrap.dv-soft-clay .swatch,.wrap.dv-soft-clay .pattern{border:1px solid var(--_v-clay-soft);border-radius:50%}
.wrap.dv-soft-clay .msg.err{color:var(--_v-red)}
.wrap.dv-soft-clay .warnrow{color:var(--_v-amber-dark)}
.wrap.dv-soft-clay .panel{background:var(--_v-clay-pale);border:0;border-radius:24px;color:var(--_v-clay-ink)}
.wrap.dv-soft-clay .panel h3{color:var(--_v-clay)}
.wrap.dv .chip.not-made{border-style:dashed}
.wrap.dv .chip.out-of-stock,.wrap.dv .chip.discontinued{opacity:.78;cursor:not-allowed}
.wrap.dv.disabled .chip{opacity:.72;cursor:not-allowed}
.wrap.dv .chip:focus-visible{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-reduced-motion:reduce){.wrap.dv .chip{transition:none}.wrap.dv .chip:active{transform:none}}
:host([motion="reduce"]) .wrap.dv .chip{transition:none}
:host([motion="reduce"]) .wrap.dv .chip:active{transform:none}
@media(forced-colors:active){.wrap.dv,.wrap.dv .chip,.wrap.dv .panel{background:Canvas;color:CanvasText;border-color:ButtonText;box-shadow:none}.wrap.dv .chip[aria-checked="true"]{border:3px solid Highlight;background:Canvas;color:CanvasText}.wrap.dv .legend,.wrap.dv .chosen,.wrap.dv .hintrow,.wrap.dv .sub,.wrap.dv .msg,.wrap.dv .warnrow,.wrap.dv .emptyrow,.wrap.dv .bn,.wrap.dv .guide{background:none;color:CanvasText}.wrap.dv .badge{background:Highlight;color:HighlightText;box-shadow:none}.wrap.dv .chip:focus-visible{outline:3px solid Highlight;outline-offset:2px}.wrap.dv-rickshaw-art::before{display:none}}
`;
const kebab = (k) => k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
const labelAttr = (k) => "label-" + kebab(k);
const camel = (a) => a.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const ATTRS = [
"axis-id","label","kind","value","required","show-error",
"disabled","disabled-reason","hint","options","states","low-stock-threshold",
"mixed-systems","locale","numerals","motion","theme","variant","label-bn-fallback",
"label-group-unlabelled","label-required-legend","label-required-word","label-chosen-colour","label-out-of-stock","label-discontinued",
"label-not-made","label-not-made-in","label-unknown-stock","label-preorder","label-backorder","label-made-to-order",
"label-orderable","label-only-left","label-price-unavailable","label-price-with-unit","label-delta-vs","label-delta-name",
"label-option-name","label-option-name-sub","label-colour-name","label-colour-name-sub","label-state-name","label-state-name-reason",
"label-notify-name","label-announce-selected","label-announce-selected-no-axis","label-announce-cleared","label-announce-cleared-no-axis","label-announce-unavailable",
"label-announce-unavailable-reason","label-choose-error","label-choose-error-generic","label-options-unavailable","label-data-error-heading","label-data-error-body",
"label-group-disabled","label-approx-colour-hint","label-free-size-warning","label-age-warning"];
const BOOLS = new Set(["required","showError","disabled","mixedSystems"]);
let uid = 0;
class BzVariantPicker extends HTMLElement {
  static get observedAttributes() { return ATTRS; }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._built = false; this._optionsProp = undefined;
    this._statesProp = undefined; this._strings = null;
    this._provisional = undefined; this._rovingId = null;
    this._showError = false; this._annTimer = 0; this._uid = ++uid;
    this._guideHas = false; this._hintHas = false;
    for (const p of [...ATTRS.map(camel), "options", "states", "strings"])
      if (Object.prototype.hasOwnProperty.call(this, p)) {
        const v = this[p]; delete this[p]; this[p] = v;
      }
  }
  connectedCallback() { if (!this._built) this._build(); this._render(); }
  disconnectedCallback() { clearTimeout(this._annTimer); }
  attributeChangedCallback(name) {
    if (name === "options") this._optionsProp = undefined;
    if (name === "states") this._statesProp = undefined;
    if (this._built) this._render();
  }
  get strings() { return this._strings; }
  set strings(v) {
    this._strings = v && typeof v === "object" ? v : null;
    if (this._built) this._render();
  }
  get options() { return this._model().options; }
  set options(v) {
    this._optionsProp = v;
    if (this._built) this._render();
  }
  get states() {
    return this._statesProp !== undefined ? this._statesProp
      : this._parseJsonAttr("states");
  }
  set states(v) {
    this._statesProp = v;
    if (this._built) this._render();
  }
  get value() {
    const v = this.getAttribute("value");
    return v === null || v === "" ? null : v;
  }
  set value(v) {
    if (v === null || v === undefined || v === "") this.removeAttribute("value");
    else this.setAttribute("value", String(v));
  }
  get snapshot() {
    const m = this._model();
    return { axisId: m.axisId, kind: m.kind, value: m.value,
      complete: !!m.selected, readiness: m.readiness,
      missingAxes: m.missingAxes, errorCodes: [...m.errors] };
  }
  get errorCodes() { return [...this._model().errors]; }
  validate() {
    const m = this._model();
    if (m.readiness === "ready") return this.snapshot;
    if (m.readiness === "incomplete") this._showError = true;
    this._render();
    this.focus();
    this.dispatchEvent(new CustomEvent("bz-variant-invalid", {
      bubbles: true, composed: true,
      detail: { axisId: m.axisId, value: m.value,
        previousValue: m.value, readiness: m.readiness,
        missingAxes: m.missingAxes } }));
    return this.snapshot;
  }
  focus() {
    if (!this._built) return false;
    const chip = this._rovingChip();
    if (chip) { chip.focus(); return true; }
    const panel = this.shadowRoot.querySelector(".panel:not([hidden])");
    if (panel) { panel.focus(); return true; }
    return false;
  }
  focusFirstMissing() {
    const m = this._model();
    return m.missingAxes.length ? this.focus() : false;
  }
  _parseJsonAttr(name) {
    const raw = this.getAttribute(name);
    if (raw === null) return undefined;
    try { return JSON.parse(raw); } catch { return null; }
  }
  _t(key, vars) {
    let tpl = null;
    const over = this.getAttribute(labelAttr(key));
    const placeholders = (s) => [...String(s).matchAll(/\{(\w+)\}/g)]
      .map((x) => x[1]).sort().join(",");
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
  _model() {
    const errors = [];
    const kindRaw = this.getAttribute("kind");
    const kind = kindRaw === null ? "text" : kindRaw;
    if (!KINDS.includes(kind)) errors.push("unknown-kind");
    const label = this.getAttribute("label");
    const axisId = this.getAttribute("axis-id") || null;
    const value = this.value;
    let rawOptions = this._optionsProp !== undefined
      ? this._optionsProp : this._parseJsonAttr("options");
    if (rawOptions === undefined) rawOptions = [];
    if (rawOptions === null) {
      if (this._optionsProp === undefined) errors.push("options-malformed");
      rawOptions = [];
    }
    if (!Array.isArray(rawOptions)) {
      errors.push("options-malformed"); rawOptions = [];
    }
    let rawStates = this._statesProp !== undefined
      ? this._statesProp : this._parseJsonAttr("states");
    if (rawStates === null) {
      if (this._statesProp === undefined) errors.push("options-malformed");
      rawStates = {};
    }
    if (rawStates === undefined) rawStates = {};
    if (typeof rawStates !== "object" || Array.isArray(rawStates)) {
      errors.push("options-malformed"); rawStates = {};
    }
    const seen = new Set();
    const options = [];
    for (const raw of rawOptions) {
      if (!raw || typeof raw !== "object") {
        errors.push("options-malformed"); continue;
      }
      const idRaw = raw.id !== undefined ? raw.id : raw.value;
      if (idRaw === undefined || idRaw === null || String(idRaw) === "") {
        errors.push("options-malformed"); continue;
      }
      const id = String(idRaw);
      if (seen.has(id)) errors.push("duplicate-option-id");
      seen.add(id);
      const sw = raw.swatch && typeof raw.swatch === "object" ? raw.swatch : null;
      const fancyName = raw.fancyName || (sw && sw.fancyName) || null;
      const family = raw.family || (sw && sw.family) || null;
      const name = raw.label !== undefined && String(raw.label) !== ""
        ? String(raw.label) : fancyName;
      if (!name) errors.push("colour-name-missing");
      if (fancyName && name === fancyName && !family)
        errors.push("colour-name-missing");
      let state = rawStates[id] !== undefined ? rawStates[id]
        : raw.state !== undefined ? raw.state
        : raw.disabled ? "out-of-stock" : "available";
      if (!STATES.includes(state)) { errors.push("unknown-state"); state = "available"; }
      const money = (field, signed) => {
        if (!(field in raw) || raw[field] === null) return null;
        const v = raw[field];
        if (!Number.isInteger(v) || (!signed && v < 0)) {
          errors.push("price-malformed"); return null;
        }
        return v;
      };
      const pricePoisha = money("pricePoisha", false);
      const unitPricePoisha = money("unitPricePoisha", false);
      const deltaPoisha = money("deltaPoisha", true);
      let count = null;
      if ("count" in raw && raw.count !== null) {
        if (!Number.isInteger(raw.count) || raw.count < 0)
          errors.push("price-malformed");
        else count = raw.count;
      }
      if (state === "available" && count === 0) state = "out-of-stock";
      if (raw.mode !== undefined && raw.mode !== null && !MODES.includes(raw.mode))
        errors.push("unknown-state");
      if (raw.size && raw.size.system && !SIZE_SYSTEMS.includes(raw.size.system))
        errors.push("unknown-kind");
      options.push({ raw, id, name: name || "", fancyName, family,
        sublabel: raw.sublabel ? String(raw.sublabel) : null,
        state, reason: raw.reason ? String(raw.reason) : null,
        otherValue: raw.otherValue ? String(raw.otherValue) : null,
        mode: raw.mode || null,
        modeLabel: raw.modeLabel ? String(raw.modeLabel) : null,
        count, pricePoisha, hasPrice: "pricePoisha" in raw,
        unitPricePoisha,
        unitLabel: raw.unitLabel ? String(raw.unitLabel) : null,
        deltaPoisha,
        deltaBaseLabel: raw.deltaBaseLabel ? String(raw.deltaBaseLabel) : null,
        notify: raw.notify === true,
        freeReason: raw.freeReason ? String(raw.freeReason) : null,
        swatch: raw.swatch || null,
        size: raw.size || null });
    }
    for (const id of Object.keys(rawStates))
      if (!seen.has(id)) errors.push("unknown-option-ref");
    const systems = new Set(options.map((o) => o.size && o.size.system)
      .filter(Boolean));
    if (systems.size > 1 && !this.hasAttribute("mixed-systems"))
      errors.push("mixed-size-systems");
    const selected = value === null ? null
      : options.find((o) => o.id === value) || null;
    if (value !== null && !selected && !errors.includes("options-malformed"))
      errors.push("selection-unresolvable");
    const required = this.hasAttribute("required");
    let readiness;
    if (errors.length) readiness = "data-error";
    else if (!options.length) readiness = "unavailable";
    else if (!selected) readiness = "incomplete";
    else if (selected.state === "available" || selected.state === "orderable")
      readiness = "ready";
    else readiness = selected.state;
    return { axisId, kind, label, value, options, selected, required,
      errors: [...new Set(errors)], readiness,
      missingAxes: required && !selected && options.length && !errors.length
        ? [axisId] : [] };
  }
  _design() {
    const v = this.getAttribute("variant");
    return DESIGN_VARIANTS.includes(v) ? v : null;
  }
  _threshold() {
    const raw = this.getAttribute("low-stock-threshold");
    if (raw === null) return 5;
    const n = Number(raw);
    return Number.isInteger(n) && n >= 1 && n <= 10 ? n : 5;
  }
  _stateWord(o) {
    if (o.state === "out-of-stock") return this._t("outOfStock");
    if (o.state === "discontinued") return this._t("discontinued");
    if (o.state === "unknown-stock") return this._t("unknownStock");
    if (o.state === "not-made") return o.otherValue
      ? this._t("notMadeIn", { other: o.otherValue }) : this._t("notMade");
    if (o.state === "orderable")
      return o.modeLabel || this._t(o.mode && MODES.includes(o.mode)
        ? { preorder: "preorder", backorder: "backorder",
            "made-to-order": "madeToOrder" }[o.mode] : "orderable");
    return null;
  }
  _sublabels(o) {
    const lines = [];
    const moneyBits = [];
    if (o.pricePoisha > 0 && o.unitPricePoisha > 0 && o.unitLabel)
      moneyBits.push(this._t("priceWithUnit", { price: bzMoneyTk(this, o.pricePoisha),
        unitPrice: bzMoneyTk(this, o.unitPricePoisha), unit: o.unitLabel }));
    else if (o.pricePoisha !== null && o.pricePoisha > 0)
      moneyBits.push(bzMoneyTk(this, o.pricePoisha));
    else if (o.pricePoisha === 0)
      moneyBits.push(o.freeReason || this._t("priceUnavailable"));
    else if (o.hasPrice) moneyBits.push(this._t("priceUnavailable"));
    if (o.deltaPoisha !== null && o.deltaBaseLabel)
      moneyBits.push(this._t("deltaVs", {
        delta: (o.deltaPoisha < 0 ? "-" : "+") + bzMoneyTk(this, Math.abs(o.deltaPoisha)),
        base: o.deltaBaseLabel }));
    const patternWord = o.swatch && typeof o.swatch === "object"
      && o.swatch.fill && o.swatch.fill.word ? String(o.swatch.fill.word) : null;
    const sizeBits = [];
    if (o.size) {
      if (o.size.measurementLabel) sizeBits.push(String(o.size.measurementLabel));
      if (o.size.envelopeLabel) sizeBits.push(String(o.size.envelopeLabel));
    }
    const first = [o.sublabel, patternWord, ...sizeBits, ...moneyBits]
      .filter(Boolean).join(" · ");
    if (first) lines.push({ text: first, cls: "" });
    const word = this._stateWord(o);
    if (word) lines.push({ text: o.reason || word, cls: "state",
      icon: o.state === "not-made" || o.state === "unknown-stock"
        ? "info-circle" : null });
    else if (o.count !== null && o.count > 0 && o.count <= this._threshold())
      lines.push({ text: this._t("onlyLeft", {
        n: bzCount(o.count, bzSys(this, "M", bzLocale(this))) }), cls: "low", icon: "warning-triangle" });
    return lines.slice(0, 2);
  }
  _displayName(o) {
    return o.fancyName && o.family && o.name === o.fancyName
      ? this._t("chosenColour", { name: o.name, family: o.family })
      : o.name;
  }
  _ariaName(o) {
    const subs = this._sublabels(o).map((l) => l.text);
    const sub = subs.length ? subs.join(", ") : null;
    let name;
    if (o.fancyName && o.family && o.name === o.fancyName)
      name = sub ? this._t("colourNameSub",
        { name: o.name, family: o.family, sublabel: sub })
        : this._t("colourName", { name: o.name, family: o.family });
    else
      name = sub ? this._t("optionNameSub", { label: o.name, sublabel: sub })
        : this._t("optionName", { label: o.name });
    const word = this._stateWord(o);
    if (word && o.state !== "orderable")
      name = o.reason ? this._t("stateNameReason",
        { name, state: word, reason: o.reason })
        : this._t("stateName", { name, state: word });
    if (o.deltaPoisha !== null && o.deltaBaseLabel)
      name = this._t("deltaName", { label: name,
        delta: (o.deltaPoisha < 0 ? "-" : "+") + bzMoneyTk(this, Math.abs(o.deltaPoisha)),
        base: o.deltaBaseLabel });
    if (o.notify && o.state === "out-of-stock")
      name = this._t("notifyName", { name });
    return name;
  }
  _build() {
    this._built = true;
    const u = this._uid;
    this.shadowRoot.innerHTML = `<style>${CSS}</style>
<div class="wrap">
  <div class="legendrow">
    <span class="legend" part="legend" id="lg-${u}"></span>
    <span class="chosen" id="ch-${u}"></span>
    <span class="guide" hidden>${icon("ruler", 16)}<slot name="size-guide"></slot></span>
  </div>
  <div class="hintrow" id="hi-${u}" hidden><span class="hinttext"></span><slot name="hint"></slot></div>
  <div class="group" part="group" role="radiogroup" id="gr-${u}"></div>
  <p class="emptyrow" hidden>${icon("info-circle", 16)}<span></span></p>
  <div class="warnrows"></div>
  <p class="msg err" part="message" id="ms-${u}" hidden>${icon("error-cross", 16)}<span></span></p>
  <div class="panel" tabindex="-1" hidden><h3>${icon("error-cross", 20)}<span></span></h3><p></p></div>
  <p class="bn" lang="en" hidden></p>
  <span class="sr" role="status" aria-live="polite"></span>
</div>`;
    const root = this.shadowRoot;
    root.querySelector(".group").addEventListener("click", (e) => {
      const chip = e.target.closest(".chip");
      if (chip) this._activate(chip.dataset.id);
    });
    root.querySelector(".group").addEventListener("keydown", (e) =>
      this._onKey(e));
    root.querySelector(".group").addEventListener("focusin", (e) => {
      const chip = e.target.closest(".chip");
      if (chip) { this._rovingId = chip.dataset.id; this._patchTabindex(); }
    });
    for (const slot of root.querySelectorAll("slot"))
      slot.addEventListener("slotchange", () => {
        const has = slot.assignedNodes({ flatten: true })
          .some((n) => n.nodeType === 1 || n.textContent.trim() !== "");
        if (slot.name === "size-guide") this._guideHas = has;
        if (slot.name === "hint") this._hintHas = has;
        this._render();
      });
  }
  _rovingChip() {
    const chips = [...this.shadowRoot.querySelectorAll(".chip")];
    return chips.find((c) => c.tabIndex === 0) || chips[0] || null;
  }
  _patchTabindex() {
    const m = this._model();
    const stop = this._rovingId
      || (m.selected ? m.selected.id : m.options[0]?.id);
    for (const chip of this.shadowRoot.querySelectorAll(".chip"))
      chip.tabIndex = chip.dataset.id === stop ? 0 : -1;
  }
  _announce(text) {
    clearTimeout(this._annTimer);
    this._annTimer = setTimeout(() => {
      const live = this.shadowRoot.querySelector(".sr");
      if (live) { live.textContent = ""; live.textContent = text; }
    }, 150);
  }
  _activate(id, viaArrow) {
    const m = this._model();
    const o = m.options.find((x) => x.id === id);
    if (!o || m.errors.length) return;
    if (this.hasAttribute("disabled")) {
      this._announce(this.getAttribute("disabled-reason")
        || this._t("groupDisabled"));
      return;
    }
    if (o.state === "out-of-stock" || o.state === "discontinued") {
      this._announce(o.reason
        ? this._t("announceUnavailableReason", { label: o.name, reason: o.reason })
        : this._t("announceUnavailable",
          { label: o.name, state: this._stateWord(o) }));
      return;
    }
    const previousValue = m.value;
    const next = id === m.value
      ? (m.required || viaArrow ? undefined : null) : id;
    if (next === undefined || next === previousValue) return;
    this._provisional = next;
    this._render();
    this.dispatchEvent(new CustomEvent("bz-variant-change", {
      bubbles: true, composed: true,
      detail: { axisId: m.axisId, value: next, previousValue,
        source: "user" } }));
    this._provisional = undefined;
    if (next !== null) this._showError = false;
    this._render();
    if (this.value === next) {
      if (next === null)
        this._announce(m.label
          ? this._t("announceCleared", { axis: m.label })
          : this._t("announceClearedNoAxis"));
      else
        this._announce(m.label
          ? this._t("announceSelected", { axis: m.label, label: o.name })
          : this._t("announceSelectedNoAxis", { label: o.name }));
    }
  }
  _onKey(e) {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    const m = this._model();
    const idx = m.options.findIndex((o) => o.id === chip.dataset.id);
    if (idx < 0 || !m.options.length) return;
    const rtl = getComputedStyle(this).direction === "rtl";
    let target = null;
    if (e.key === "ArrowRight") target = idx + (rtl ? -1 : 1);
    else if (e.key === "ArrowLeft") target = idx + (rtl ? 1 : -1);
    else if (e.key === "ArrowDown") target = idx + 1;
    else if (e.key === "ArrowUp") target = idx - 1;
    else if (e.key === "Home") target = 0;
    else if (e.key === "End") target = m.options.length - 1;
    else return;
    e.preventDefault();
    const n = m.options.length;
    const o = m.options[((target % n) + n) % n];
    this._rovingId = o.id;
    this._patchTabindex();
    const el = this.shadowRoot.querySelector(
      `.chip[data-id="${globalThis.CSS.escape(o.id)}"]`);
    if (el) el.focus();
    this._activate(o.id, true);
  }
  _swatchStyle(o) {
    const sw = o.swatch;
    if (!sw) return null;
    if (typeof sw === "string") {
      const c = safeColor(sw);
      return c ? { cls: "swatch", bg: c } : null;
    }
    const fill = sw.fill || {};
    if (fill.type === "two-tone" && Array.isArray(fill.values)) {
      const a = safeColor(fill.values[0]), b = safeColor(fill.values[1]);
      if (!a || !b) return null;
      const rtl = getComputedStyle(this).direction === "rtl";
      return { cls: "swatch",
        bg: `linear-gradient(to bottom ${rtl ? "left" : "right"}, ${a} 50%, ${b} 50%)` };
    }
    if (fill.type === "pattern") {
      const vals = Array.isArray(fill.values) ? fill.values
        : [fill.value, fill.background];
      const a = safeColor(vals[0]), b = safeColor(vals[1]) || a;
      if (!a) return null;
      const pid = PATTERNS.includes(fill.patternId) ? fill.patternId : "dotted";
      const bg = pid === "striped"
        ? `repeating-linear-gradient(45deg, ${a} 0 4px, ${b} 4px 8px)`
        : pid === "checked"
          ? `repeating-linear-gradient(0deg, ${a} 0 4px, transparent 4px 8px), repeating-linear-gradient(90deg, ${a} 0 4px, ${b} 4px 8px)`
          : `radial-gradient(circle at 4px 4px, ${a} 2.5px, transparent 3px), radial-gradient(circle at 12px 12px, ${a} 2.5px, transparent 3px)`;
      return { cls: "pattern", bg, size: pid === "striped" ? null : "16px 16px",
        base: b };
    }
    const c = safeColor(fill.value || sw.value);
    return c ? { cls: "swatch", bg: c } : null;
  }
  _render() {
    if (!this._built) return;
    const m = this._model();
    const root = this.shadowRoot;
    const wrap = root.querySelector(".wrap");
    const locale = bzLocale(this);
    const bnText = locale === "bn"
      || /[ঀ-৿]/.test([m.label || "",
        ...m.options.map((o) => o.name)].join(" "));
    const design = this._design();
    wrap.dataset.variant = design ?? "default";
    wrap.className = "wrap" + (m.kind === "size" ? " size" : "")
      + (this.hasAttribute("disabled") ? " disabled" : "")
      + (bnText ? " bnText" : "")
      + (design ? ` dv dv-${design}` : "");
    wrap.dir = getComputedStyle(this).direction === "rtl" ? "rtl" : "ltr";
    const effective = this._provisional !== undefined
      ? this._provisional : m.value;
    const effectiveOption = effective === null ? null
      : m.options.find((o) => o.id === effective) || null;
    const legendRow = root.querySelector(".legendrow");
    const legend = root.querySelector(".legend");
    const chosen = root.querySelector(".chosen");
    const guide = root.querySelector(".guide");
    const dataError = m.errors.length > 0;
    legendRow.hidden = dataError || (!m.label && !this._guideHas);
    legend.innerHTML = m.label
      ? `${esc(m.label)}${m.required
        ? ` <span class="req" aria-hidden="true">*</span><span class="sr">${esc(this._t("requiredWord"))}</span>` : ""}`
      : "";
    chosen.textContent = effectiveOption
      ? ": " + this._displayName(effectiveOption) : "";
    chosen.hidden = !effectiveOption;
    guide.hidden = !this._guideHas;
    const hintText = this.getAttribute("hint");
    const hintRow = root.querySelector(".hintrow");
    hintRow.hidden = dataError || (!hintText && !this._hintHas);
    hintRow.querySelector(".hinttext").textContent = hintText || "";
    const group = root.querySelector(".group");
    group.hidden = dataError || !m.options.length;
    if (m.label)
      group.setAttribute("aria-label", m.required
        ? this._t("requiredLegend", { label: m.label }) : m.label);
    else group.setAttribute("aria-label", this._t("groupUnlabelled"));
    group.removeAttribute("aria-labelledby");
    if (m.required) group.setAttribute("aria-required", "true");
    else group.removeAttribute("aria-required");
    const showErr = (this.hasAttribute("show-error") || this._showError)
      && m.required && !m.selected && m.options.length && !dataError;
    if (showErr) group.setAttribute("aria-invalid", "true");
    else group.removeAttribute("aria-invalid");
    if (this.hasAttribute("disabled"))
      group.setAttribute("aria-disabled", "true");
    else group.removeAttribute("aria-disabled");
    const described = [];
    if (!hintRow.hidden) described.push(hintRow.id);
    const msg = root.querySelector(".msg");
    if (showErr) described.push(msg.id);
    if (described.length) group.setAttribute("aria-describedby", described.join(" "));
    else group.removeAttribute("aria-describedby");
    /* Patch chips in place: reuse nodes by id so focus, roving
       position and scroll survive state patches. */
    const existing = new Map([...group.querySelectorAll(".chip")]
      .map((c) => [c.dataset.id, c]));
    const hadFocus = group.contains(root.activeElement);
    const stopId = this._rovingId
      || (effectiveOption ? effectiveOption.id : m.options[0]?.id);
    m.options.forEach((o, i) => {
      let chip = existing.get(o.id);
      if (!chip) {
        chip = document.createElement("button");
        chip.type = "button";
        chip.className = "chip";
        chip.setAttribute("role", "radio");
        chip.setAttribute("part", "chip");
        chip.dataset.id = o.id;
        chip.innerHTML = `<span class="sw" hidden></span><span class="tx">
          <span class="lab" part="chip-label"></span>
          <span class="sub" part="chip-sublabel" hidden></span>
          <span class="sub" part="chip-sublabel" hidden></span></span>
          <span class="badge" part="check-badge" hidden></span>`;
      }
      existing.delete(o.id);
      if (group.children[i] !== chip) group.insertBefore(chip, group.children[i] || null);
      const selected = effective === o.id;
      chip.className = "chip " + o.state;
      chip.setAttribute("aria-checked", selected ? "true" : "false");
      const unselectable = o.state === "out-of-stock"
        || o.state === "discontinued" || this.hasAttribute("disabled");
      if (unselectable) chip.setAttribute("aria-disabled", "true");
      else chip.removeAttribute("aria-disabled");
      chip.setAttribute("aria-label", this._ariaName(o));
      chip.tabIndex = o.id === stopId ? 0 : -1;
      chip.querySelector(".lab").textContent = o.name;
      const subs = this._sublabels(o);
      chip.querySelectorAll(".sub").forEach((el, j) => {
        const line = subs[j];
        el.hidden = !line;
        if (line) {
          el.className = "sub " + line.cls;
          el.innerHTML = (line.icon
            ? `<span class="stateicon">${icon(line.icon, 16)}</span> ` : "")
            + esc(line.text);
        }
      });
      const swEl = chip.querySelector(".sw");
      const sw = this._swatchStyle(o);
      swEl.hidden = !sw;
      if (sw) {
        swEl.className = "sw " + sw.cls;
        swEl.setAttribute("part", "swatch");
        swEl.setAttribute("aria-hidden", "true");
        swEl.style.background = sw.bg;
        swEl.style.backgroundSize = sw.size || "";
        swEl.style.backgroundColor = sw.base || "";
      }
      const badge = chip.querySelector(".badge");
      badge.hidden = !selected;
      if (selected) {
        const bad = o.state === "out-of-stock" || o.state === "discontinued";
        badge.className = "badge" + (bad ? " bad" : "");
        const key = bad ? "error-cross" : "check";
        if (badge.dataset.iconKey !== key) {
          badge.dataset.iconKey = key;
          badge.innerHTML = icon(key, 12);
        }
        badge.setAttribute("aria-hidden", "true");
      }
    });
    for (const stale of existing.values()) stale.remove();
    if (hadFocus && !group.contains(root.activeElement) && !group.hidden) {
      const chip = this._rovingChip();
      if (chip) chip.focus();
    }
    const empty = root.querySelector(".emptyrow");
    empty.hidden = dataError || m.options.length > 0;
    empty.querySelector("span").textContent = this._t("optionsUnavailable");
    const warnings = [];
    if (!dataError && m.options.length) {
      if (m.options.some((o) => o.swatch && typeof o.swatch === "object"
        && o.swatch.source === "approximate"))
        warnings.push({ text: this._t("approxColourHint"), info: true });
      if (m.options.some((o) => o.size && o.size.system === "free"
        && !o.size.envelopeLabel && !o.sublabel))
        warnings.push({ text: this._t("freeSizeWarning") });
      if (m.options.some((o) => o.size && o.size.system === "age"
        && !o.size.envelopeLabel && !o.size.measurementLabel && !o.sublabel))
        warnings.push({ text: this._t("ageWarning") });
      if (this.hasAttribute("disabled"))
        warnings.push({ text: this.getAttribute("disabled-reason")
          || this._t("groupDisabled"), info: true });
    }
    const warnRows = root.querySelector(".warnrows");
    warnRows.innerHTML = warnings.map((w) =>
      `<p class="warnrow${w.info ? " info" : ""}">${icon(w.info ? "info-circle" : "warning-triangle", 16)}<span>${esc(w.text)}</span></p>`).join("");
    msg.hidden = !showErr;
    if (showErr) msg.querySelector("span").textContent = m.label
      ? this._t("chooseError", { axis: m.label })
      : this._t("chooseErrorGeneric");
    const panel = root.querySelector(".panel");
    panel.hidden = !dataError;
    if (dataError) {
      panel.querySelector("h3 span").textContent = this._t("dataErrorHeading");
      panel.querySelector("p").textContent = this._t("dataErrorBody");
      panel.setAttribute("role", "group");
      panel.setAttribute("aria-label", this._t("dataErrorHeading"));
    }
    const bn = root.querySelector(".bn");
    const showFallback = locale === "bn" && !BN_REVIEWED && !this._strings;
    bn.hidden = !showFallback;
    if (showFallback) bn.textContent = this._t("bnFallback");
  }
}
for (const attr of ATTRS) {
  const prop = camel(attr);
  if (prop === "options" || prop === "states") continue;
  if (Object.prototype.hasOwnProperty.call(BzVariantPicker.prototype, prop))
    continue;
  Object.defineProperty(BzVariantPicker.prototype, prop, {
    get() {
      return BOOLS.has(prop) ? this.hasAttribute(attr)
        : this.getAttribute(attr);
    },
    set(v) {
      if (BOOLS.has(prop)) this.toggleAttribute(attr, !!v);
      else if (v === null || v === undefined) this.removeAttribute(attr);
      else this.setAttribute(attr, String(v));
    },
  });
}
if (!customElements.get("bz-variant-picker"))
  customElements.define("bz-variant-picker", BzVariantPicker);
