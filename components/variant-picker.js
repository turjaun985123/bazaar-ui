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
 * key. No network, no storage, no dependencies.
 *
 * Attributes: axis-id, label, kind (size|colour|capacity|pack|text),
 * value, required, show-error, disabled, disabled-reason, hint,
 * options (JSON), states (JSON map optionId to state),
 * low-stock-threshold, mixed-systems, locale, numerals, motion,
 * theme, label-<string-key> for every template.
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
`;
const kebab = (k) => k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
const labelAttr = (k) => "label-" + kebab(k);
const camel = (a) => a.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const ATTRS = [
"axis-id","label","kind","value","required","show-error",
"disabled","disabled-reason","hint","options","states","low-stock-threshold",
"mixed-systems","locale","numerals","motion","theme","label-bn-fallback",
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
    wrap.className = "wrap" + (m.kind === "size" ? " size" : "")
      + (this.hasAttribute("disabled") ? " disabled" : "")
      + (bnText ? " bnText" : "");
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
