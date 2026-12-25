/**
 * bz-checkout-section — one progressive checkout section shell.
 * Spec: docs/redesign/design/component-checkout-section-sticky-bars.md
 * sections 3-5, 10-13 (section parts only; sticky bars are siblings).
 * Controlled and presentational: holds no order state, fetches nothing,
 * persists nothing, never completes/advances/dismisses by itself. The
 * host owns validity, figures and gates; this shell owns geometry,
 * substantiation degradation and refusal to render unproven states.
 * Complete renders only with a non-empty summary; skipped only when
 * optional; blocked only with a reason; stale only with a stale reason.
 * No default selection, fee, address or amount is ever invented here:
 * money is never slotted into the shell and the summary is host copy.
 * Guest phone-first order, error-summary focus, stale propagation and
 * the amount-basis taxonomy are host composition duties (spec 3, 7, 10)
 * documented in the manifest; focusHeading() is the shell's half.
 * Bangla unreviewed (BN_REVIEWED=false): bn renders labelled English
 * fallback, lang="en", until speaker review is recorded.
 * Slots (named only): default (controls), alert, footer.
 * Events (literal, bubbles+composed, identity first, no PII/summary):
 * bz-checkout-section-toggle, bz-checkout-section-continue.
 */
const BN_REVIEWED = false;
/* bz-strings:begin */
const STRINGS = { en: {
kindContact:"Contact and address",kindDelivery:"Delivery",
kindPayment:"Payment",kindReview:"Review items",
kindCustom:"Checkout section",
statusUpcoming:"Not started",statusCurrent:"In progress",
statusComplete:"Complete",statusAttention:"Needs attention",
statusStale:"Review again",statusSkipped:"Skipped",
statusBlocked:"Unavailable",statusError:"Could not load",
statusLoading:"Loading",
optional:"Optional",edit:"Edit",editAria:"Edit {heading}",
stepOf:"Step {step} of {total}",
toFix:"{count} to fix",
fixLine1:"1 field needs fixing",fixLineN:"{count} fields need fixing",
reviewSection:"Review this section.",
staleAddress:"Your address changed. Check the delivery options and charge.",
staleDelivery:"Your delivery choice changed. Check the payment and total.",
staleItems:"Your items changed. Check this section and the total.",
stalePayment:"Your payment choice changed. Check this section.",
stalePrice:"A price changed. Check the new amount.",
staleStock:"Stock changed. Check your items.",
blockedService:"This section is not available right now.",
blockedMethod:"No option here is available right now.",
blockedRegion:"This section is not available for your area.",
blockedHost:"This section is turned off right now.",
errorHeading:"This section could not be loaded",
errorGeneric:"Check your connection and try again. Your other sections are unchanged.",
loadingLine:"Loading this section",updating:"Updating",
continueTo:"Continue to {next}",continuePlain:"Continue",
skippedDefault:"Nothing added",
fallbackNote:"Bangla translation is in review; showing English." } };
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
const ICONS = {
check:'<path d="M4 12.8l5.2 5.2L20 6.8"/>',
"warning-triangle":'<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
clock:'<circle cx="12" cy="12" r="8.4"/><path d="M12 7.4V12l3.4 2"/>',
lock:'<rect x="5" y="10.6" width="14" height="9.8" rx="2.6"/><path d="M8.4 10.6V7.8a3.6 3.6 0 0 1 7.2 0v2.8"/><circle cx="12" cy="15.4" r="1.5" fill="currentColor" stroke="none"/>',
"error-cross":'<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
"chevron-down":'<path d="M6 9.5l6 6 6-6"/>',
"chevron-up":'<path d="M6 14.5l6-6 6 6"/>',
edit:'<path d="M5 19l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L9 18l-4 1Z"/><path d="M14.5 6.5l3 3"/>'};
const icon = (k, s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[k]}</svg>`;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
/* Alias block: canonical seat-85 values behind host --bz-* tokens;
   raw hex only in alias fallbacks (apply-rulings R-02). Explicit
   theme pins canonical values and does not override host tokens
   set on ancestors: documented known limit. danger-soft in the
   section spec is retired; canonical danger-tint is used. */
const TOK = [["surface-raised","FFFEFA","2E2C28"],["surface-muted","F0E7D3","272421"],
["surface-inset","EAE0C9","0F0E0C"],["text","1D2A23","F7ECDE"],["text-muted","4C5A50","CDBFAC"],
["border","D9CFB8","4B463F"],["border-strong","776F5C","958A7A"],["primary","09555B","1DA3C2"],
["on-primary","FFFFFF","04262B"],["primary-soft","DCEEE9","1E3438"],["primary-text","06444A","41CBEB"],
["warning-text","7A4703","FFBD54"],["warning-tint","F6E7C8","3B2E19"],["danger","B3261E","ED412B"],
["danger-text","9C1F18","FF8E80"],["danger-tint","F9E3DE","4E251E"],
["focus-ring","063F4A","A2D8FF"],["focus-inner","FFFFFF","0D1114"]];
const al = (i, v) => TOK.map(t => `--_${t[0]}:${v ? `var(--bz-${t[0]},#${t[i]})` : "#" + t[i]};`).join("");
const CSS = `:host{${al(1,1)}--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;--_radius-lg:var(--bz-radius-lg,16px);--_radius-md:var(--bz-radius-md,12px);--_radius-sm:var(--bz-radius-sm,8px);--_radius-pill:var(--bz-radius-pill,999px);--_shadow-1:var(--bz-shadow-1,0 1px 2px rgb(23 32 28/.06),0 1px 3px rgb(23 32 28/.08));display:block;container-type:inline-size;container-name:bz-panel;--_sp-1:var(--bz-space-1,0.125rem);--_sp-3:var(--bz-space-3,0.375rem);--_sp-4:var(--bz-space-4,0.5rem);--_sp-5:var(--bz-space-5,0.75rem);--_sp-6:var(--bz-space-6,1rem);--_sp-7:var(--bz-space-7,1.25rem);--_sp-8:var(--bz-space-8,1.5rem);--_sp-13:var(--bz-space-13,5rem);color-scheme:light;font-family:var(--_font);color:var(--_text)}
@media(prefers-color-scheme:dark){:host{${al(2,1)}--_shadow-1:var(--bz-shadow-1,0 1px 2px rgb(0 0 0/.4),inset 0 1px 0 rgb(255 255 255/.04));color-scheme:dark}}
:host([theme="dark"]){${al(2,0)}color-scheme:dark}:host([theme="light"]){${al(1,0)}color-scheme:light}
*{box-sizing:border-box}[hidden]{display:none!important}
.panel{background:var(--_surface-raised);border:1px solid var(--_border);border-radius:var(--_radius-lg);box-shadow:var(--_shadow-1);padding:var(--_sp-6)}
@container bz-panel (min-width:768px){.panel{padding:var(--_sp-8)}}
.head{display:flex;align-items:center;column-gap:var(--_sp-5);min-block-size:48px}
.disc{flex:none;inline-size:28px;block-size:28px;border-radius:50%;display:grid;place-items:center;font-size:.875rem;font-weight:600;font-variant-numeric:tabular-nums;background:var(--_surface-muted);border:1px solid var(--_border-strong);color:var(--_text-muted)}
.disc.current{background:var(--_primary-soft);border:1.5px solid var(--_primary);color:var(--_primary-text)}
.disc.complete{background:var(--_primary);border-color:var(--_primary);color:var(--_on-primary)}
.disc.needs-attention,.disc.stale{background:var(--_warning-tint);border-color:var(--_warning-text);color:var(--_warning-text)}
.disc.skipped{border-style:dashed}
.disc.error{background:var(--_danger-tint);border-color:var(--_danger-text);color:var(--_danger-text)}
.disc.loading{background:var(--_surface-inset);border-color:transparent}
.hwrap{flex:1;min-inline-size:0}
h2,h3{margin:0;font-size:1.125rem;font-weight:600;line-height:1.35;color:var(--_text);scroll-margin-block-start:var(--_sp-13)}
:host([locale="bn"]) h2,:host([locale="bn"]) h3{line-height:1.5}
.tg{display:flex;align-items:center;gap:var(--_sp-4);inline-size:100%;min-block-size:44px;padding:0;background:none;border:0;color:inherit;font:inherit;text-align:start;cursor:pointer}
.tg .ht{flex:1;min-inline-size:0}
.opt{font-size:.8125rem;font-weight:400;color:var(--_text-muted);margin-inline-start:var(--_sp-4)}
.chev{flex:none;inline-size:44px;block-size:44px;display:grid;place-items:center;color:var(--_text-muted)}
.status{margin:var(--_sp-1) 0 0;font-size:.8125rem;line-height:1.45;min-block-size:1.2em;color:var(--_text-muted)}
.status.current,.status.complete{color:var(--_primary-text)}
.status.needs-attention,.status.stale{color:var(--_warning-text)}
.status.error{color:var(--_danger-text)}
.reason{margin:var(--_sp-1) 0 0;font-size:.8125rem;line-height:1.5;color:var(--_text)}
.chip{flex:none;display:inline-flex;align-items:center;min-block-size:24px;padding-inline:var(--_sp-4);border-radius:var(--_radius-pill);background:var(--_danger-tint);color:var(--_danger-text);font-size:.8125rem;font-weight:600;font-variant-numeric:tabular-nums}
.edit{flex:none;display:inline-flex;align-items:center;justify-content:center;gap:var(--_sp-3);min-block-size:44px;min-inline-size:64px;padding-inline:var(--_sp-5);background:none;border:0;border-radius:var(--_radius-md);color:var(--_primary-text);font:inherit;font-size:.9375rem;font-weight:600;cursor:pointer}
.edit:hover{background:var(--_primary-soft)}
.summary{margin:var(--_sp-4) 0 0;font-size:.9375rem;line-height:1.5;color:var(--_text);overflow-wrap:anywhere}
:host([locale="bn"]) .summary{line-height:1.65}
.alert{margin-block-start:var(--_sp-5)}.alert:empty{margin:0}
.errbox{display:flex;gap:var(--_sp-4);align-items:flex-start;margin-block-start:var(--_sp-5);padding:var(--_sp-5);border:1px solid var(--_danger);border-radius:var(--_radius-md);background:var(--_danger-tint);color:var(--_text);font-size:.9375rem;line-height:1.5}
.errbox svg{flex:none;margin-block-start:var(--_sp-1);color:var(--_danger-text)}
.errbox p{margin:0}.errbox strong{color:var(--_danger-text)}
.body{margin-block-start:var(--_sp-6)}
.foot{margin-block-start:var(--_sp-8);border-block-start:1px solid var(--_border);padding-block-start:var(--_sp-6)}
.cont{display:inline-flex;align-items:center;justify-content:center;min-block-size:56px;inline-size:100%;padding-inline:var(--_sp-7);background:var(--_surface-raised);border:1.5px solid var(--_border-strong);border-radius:var(--_radius-md);color:var(--_text);font:inherit;font-size:1rem;font-weight:600;line-height:1.45;cursor:pointer}
.cont:hover{border-color:var(--_primary);color:var(--_primary-text)}
@container bz-panel (min-width:560px){.cont{inline-size:auto;min-inline-size:200px}}
.note{margin:var(--_sp-4) 0 0;font-size:.8125rem;line-height:1.5;color:var(--_text-muted)}
.skel{border-radius:var(--_radius-sm);background:var(--_surface-inset)}
.skel.h{block-size:20px;inline-size:40%}.skel.s{block-size:14px;inline-size:24%;margin-block-start:var(--_sp-3)}
.skel.l{block-size:14px;inline-size:32%;margin-block-start:var(--_sp-7)}.skel.c{block-size:48px;margin-block-start:var(--_sp-3)}
button:focus-visible,h2:focus-visible,h3:focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
@media(forced-colors:active){.panel{background:Canvas;color:CanvasText;border:1px solid CanvasText;box-shadow:none}.disc{background:Canvas;color:CanvasText;border:1px solid CanvasText}.disc.skipped{border-style:dashed}.chip,.errbox{background:Canvas;color:CanvasText;border:1px solid CanvasText}.errbox strong,.status,.reason,.summary,.note,.opt,h2,h3{color:CanvasText}.edit,.cont{background:ButtonFace;color:ButtonText;border:1px solid ButtonText}.skel{background:Canvas;border:1px solid CanvasText}button:focus-visible,h2:focus-visible,h3:focus-visible{outline:3px solid Highlight;box-shadow:none}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
`;
const SKEYS = Object.keys(STRINGS.en);
const kebab = s => s.replace(/[A-Z]/g, c => "-" + c.toLowerCase());
const BASE = "section-id kind step total-steps status open optional heading-label heading-level summary error-count attention-reason stale-reason blocked-reason blocked-label current-label show-continue next-label continue-label loading error error-label locale numerals motion theme".split(" ");
const ATTRS = [...BASE, ...SKEYS.map(k => "label-" + kebab(k))];
const BOOLS = new Set(["open", "optional", "show-continue", "loading"]);
const camel = a => a.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const STATUSES = ["upcoming","current","complete","needs-attention","stale","skipped","blocked","loading","error"];
const STALE = {"address-changed":"staleAddress","delivery-changed":"staleDelivery",
"items-changed":"staleItems","payment-changed":"stalePayment",
"price-changed":"stalePrice","stock-changed":"staleStock"};
const BLOCKED = {"service-unavailable":"blockedService","method-unavailable":"blockedMethod",
"region-unsupported":"blockedRegion","host-disabled":"blockedHost"};
class BzCheckoutSection extends HTMLElement {
  static get observedAttributes() { return ATTRS; }
  constructor() {
    super(); this.attachShadow({ mode: "open" });
    this._built = false; this._strings = null; this._hmode = "";
    for (const p of [...ATTRS.map(camel), "strings"])
      if (Object.prototype.hasOwnProperty.call(this, p)) { const v = this[p]; delete this[p]; this[p] = v; }
  }
  connectedCallback() { if (!this._built) this._build(); this._render(); }
  attributeChangedCallback() { if (this._built) this._render(); }
  get strings() { return this._strings; }
  set strings(v) { this._strings = v && typeof v === "object" ? v : null; if (this._built) this._render(); }
  focusHeading() { this.$?.hdg?.focus(); }
  _build() {
    this._built = true;
    this.shadowRoot.innerHTML = `<style>${CSS}</style>
<section class="panel" id="panel" aria-labelledby="hdg">
<div class="head"><span class="disc" id="disc" aria-hidden="true"></span>
<div class="hwrap"><div id="hslot"></div>
<p class="status" id="status"></p><p class="reason" id="reason" hidden></p></div>
<span class="chip" id="chip" aria-hidden="true" hidden></span>
<button type="button" class="edit" id="edit" hidden></button></div>
<p class="summary" id="summary" hidden></p>
<div class="alert" id="alertwrap"><slot name="alert"></slot></div>
<div class="errbox" id="errbox" hidden></div>
<div class="skels" id="skels" aria-hidden="true" hidden>
<div class="skel h"></div><div class="skel s"></div>
<div class="skel l"></div><div class="skel c"></div>
<div class="skel l"></div><div class="skel c"></div>
<div class="skel l"></div><div class="skel c"></div></div>
<div class="body" id="body"><slot id="bslot"></slot></div>
<div class="foot" id="foot"><button type="button" class="cont" id="cont" hidden></button><slot name="footer"></slot></div>
<p class="note" id="updating" hidden></p>
<p class="note" id="fallback" hidden></p></section>`;
    this.$ = {}; for (const el of this.shadowRoot.querySelectorAll("[id]")) this.$[el.id] = el;
    this.$.edit.addEventListener("click", () => this._toggle(true));
    this.$.cont.addEventListener("click", () => {
      const st = this._effective();
      this.dispatchEvent(new CustomEvent("bz-checkout-section-continue",
        { bubbles: true, composed: true, cancelable: true,
          detail: { sectionId: this._id(), status: st } }));
    });
    this.shadowRoot.querySelectorAll("slot").forEach(s =>
      s.addEventListener("slotchange", () => this._render()));
  }
  g(a) { return this.getAttribute(a); }
  has(a) { return this.hasAttribute(a); }
  _id() { const v = this.g("section-id"); return v && !/\s/.test(v) && v.length <= 128 ? v : null; }
  _i(a) { const v = this.g(a); return v !== null && /^(0|[1-9]\d*)$/.test(v) && Number.isSafeInteger(+v) ? +v : null; }
  _e(a, l, d) { const v = this.g(a); return l.includes(v) ? v : d; }
  _t(k, vars = {}) {
    let tpl = STRINGS.en[k] || k;
    const ph = s => [...s.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(",");
    const attr = this.g("label-" + kebab(k));
    const prop = this._strings?.[k];
    if (typeof attr === "string" && attr && ph(attr) === ph(tpl)) tpl = attr;
    else if (typeof prop === "string" && prop && ph(prop) === ph(tpl)) tpl = prop;
    return tpl.replace(/\{(\w+)\}/g, (_, x) => vars[x] ?? "");
  }
  _summaryText() { const s = this.g("summary"); return s && s.trim() ? s.trim() : null; }
  _effective() {
    if (this.has("error") || this.g("status") === "error") return "error";
    if (this.has("loading") || this.g("status") === "loading") return "loading";
    const st = this._e("status", STATUSES, "upcoming");
    if (st === "complete" && !this._summaryText()) return "needs-attention";
    if (st === "skipped" && !this.has("optional")) return "upcoming";
    if (st === "blocked" && !BLOCKED[this.g("blocked-reason")]) return "upcoming";
    if (st === "stale" && !STALE[this.g("stale-reason")]) return "needs-attention";
    return st;
  }
  _expanded(st) {
    if (st === "current") return true;
    if (st === "blocked" || st === "error" || st === "loading") return false;
    return this.has("open");
  }
  _toggle(requested) {
    const st = this._effective(), cur = this._expanded(st);
    if (st !== "blocked" && requested === cur) return;
    const detail = { sectionId: this._id(), open: st === "blocked" ? false : requested, status: st };
    if (st === "blocked") detail.blockedReason = this.g("blocked-reason");
    this.dispatchEvent(new CustomEvent("bz-checkout-section-toggle",
      { bubbles: true, composed: true, cancelable: true, detail }));
  }
  _heading() {
    const custom = this.g("heading-label");
    if (custom && custom.trim()) return custom.trim();
    return this._t({ "contact-address":"kindContact", delivery:"kindDelivery",
      payment:"kindPayment", review:"kindReview" }[this.g("kind")] || "kindCustom");
  }
  _render() {
    if (!this._built) return;
    const $ = this.$, locale = bzLocale(this);
    const fallback = locale === "bn" && !BN_REVIEWED && !this._strings;
    $.panel.lang = fallback ? "en" : locale;
    $.fallback.hidden = !fallback;
    if (fallback) $.fallback.textContent = this._t("fallbackNote");
    const st = this._effective(), open = this._expanded(st);
    this.dataset.state = st; this.dataset.open = String(open);
    const heading = this._heading();
    const step = this._i("step"), total = this._i("total-steps");
    const stepOk = step !== null && step >= 1 && step <= 9;
    const totalOk = total !== null && total >= 1 && total <= 9 && stepOk && total >= step;
    const prose = bzSys(this, "P", locale);
    const discSys = this._e("numerals", ["latn","beng"], "latn");
    const statusWord = st === "current" && this.g("current-label")?.trim()
      ? this.g("current-label").trim()
      : this._t("status" + st.replace(/(^|-)([a-z])/g, (_, _d, c) => c.toUpperCase())
          .replace("NeedsAttention", "Attention"));
    const errs = this._i("error-count");
    const chipOn = st === "needs-attention" && errs !== null && errs >= 1;
    /* disc */
    const discIcon = { complete:"check", "needs-attention":"warning-triangle",
      stale:"clock", blocked:"lock", error:"error-cross" }[st];
    $.disc.className = "disc " + st;
    const discHtml = discIcon ? icon(discIcon, 16)
      : stepOk && st !== "loading" ? esc(bzDig(step, discSys)) : "";
    if ($.disc._h !== discHtml) { $.disc._h = discHtml; $.disc.innerHTML = discHtml; }
    /* heading: toggle button when collapsible/blocked, plain otherwise.
       Rebuild only on mode/level change; focus is restored. */
    const level = this._e("heading-level", ["2","3"], "2");
    const editOn = !open && ["complete","stale","skipped"].includes(st);
    const collapsible = !editOn && st !== "current" && st !== "loading" && st !== "error";
    const mode = level + (collapsible ? "t" : "p");
    if (this._hmode !== mode) {
      const foc = $.hslot.contains(this.shadowRoot.activeElement);
      this._hmode = mode;
      $.hslot.innerHTML = collapsible
        ? `<h${level} id="hdg" tabindex="-1"><button type="button" class="tg" id="tg" aria-controls="body"><span class="ht"></span><span class="chev" aria-hidden="true"></span></button></h${level}>`
        : `<h${level} id="hdg" tabindex="-1"><span class="ht"></span></h${level}>`;
      $.hdg = $.hslot.querySelector("#hdg");
      $.ht = $.hslot.querySelector(".ht");
      $.tg = $.hslot.querySelector("#tg");
      $.chev = $.hslot.querySelector(".chev");
      if ($.tg) $.tg.addEventListener("click", () => this._toggle(!this._expanded(this._effective())));
      if (foc) ($.tg || $.hdg).focus();
    }
    const optHtml = this.has("optional")
      ? `<span class="opt">${esc(this._t("optional"))}</span>` : "";
    const htHtml = esc(heading) + optHtml;
    if ($.ht._h !== htHtml) { $.ht._h = htHtml; $.ht.innerHTML = htHtml; }
    if ($.tg) {
      $.tg.setAttribute("aria-expanded", String(open));
      if (st === "blocked") $.tg.setAttribute("aria-disabled", "true");
      else $.tg.removeAttribute("aria-disabled");
      const chevHtml = icon(open ? "chevron-up" : "chevron-down", 20);
      if ($.chev._h !== chevHtml) { $.chev._h = chevHtml; $.chev.innerHTML = chevHtml; }
      const parts = [];
      if (totalOk) parts.push(this._t("stepOf",
        { step: bzDig(step, prose), total: bzDig(total, prose) }));
      parts.push(heading + (this.has("optional") ? ", " + this._t("optional") : ""));
      parts.push(statusWord);
      const sum = this._summaryText();
      if (!open && sum && ["complete","stale","skipped"].includes(st)) parts.push(sum);
      if (chipOn) parts.push(this._t("toFix", { count: bzCount(errs, prose) }));
      $.tg.setAttribute("aria-label", parts.join(", "));
    }
    $.status.className = "status " + st;
    $.status.textContent = statusWord;
    $.status.setAttribute("aria-hidden", String(!!$.tg));
    /* reason line */
    let reason = "";
    if (st === "stale") reason = this._t(STALE[this.g("stale-reason")]);
    else if (st === "blocked") reason = this.g("blocked-label")?.trim()
      || this._t(BLOCKED[this.g("blocked-reason")]);
    else if (st === "needs-attention") {
      reason = this.g("attention-reason")?.trim()
        || (this.g("status") === "complete" || this.g("status") === "stale"
            ? this._t("reviewSection")
            : errs >= 1 ? this._t(errs === 1 ? "fixLine1" : "fixLineN",
                { count: bzCount(errs, prose) }) : "");
    }
    $.reason.hidden = !reason; $.reason.textContent = reason;
    /* chip + edit */
    $.chip.hidden = !chipOn;
    if (chipOn) $.chip.textContent = this._t("toFix", { count: bzCount(errs, prose) });
    $.edit.hidden = !editOn;
    if (editOn) {
      const eh = icon("edit", 16) + esc(this._t("edit"));
      if ($.edit._h !== eh) { $.edit._h = eh; $.edit.innerHTML = eh; }
      $.edit.setAttribute("aria-label", this._t("editAria", { heading }));
    }
    /* summary: collapsed decision, never ellipsised, host-masked copy */
    const sum = this._summaryText()
      || (st === "skipped" ? this._t("skippedDefault") : null);
    const sumOn = !!sum && st !== "loading" && st !== "error" && (!open || st === "stale");
    $.summary.hidden = !sumOn;
    if (sumOn) $.summary.textContent = sum;
    /* loading: skeleton only when nothing slotted, else refresh line */
    const hasBody = $.bslot.assignedNodes({ flatten: true })
      .some(n => n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim()));
    const skeleton = st === "loading" && !hasBody && !sum;
    $.skels.hidden = !skeleton;
    $.updating.hidden = !(st === "loading" && !skeleton);
    if (!$.updating.hidden) $.updating.textContent = this._t("updating");
    $.panel.setAttribute("aria-busy", String(st === "loading"));
    /* error box; alert slot stays host composition */
    $.errbox.hidden = st !== "error";
    if (st === "error") {
      const eh = icon("error-cross", 18) + `<p><strong>${esc(this._t("errorHeading"))}</strong><br>${esc(this.g("error-label")?.trim() || this._t("errorGeneric"))}</p>`;
      if ($.errbox._h !== eh) { $.errbox._h = eh; $.errbox.innerHTML = eh; }
    }
    const hasAlert = this.shadowRoot.querySelector('slot[name="alert"]')
      .assignedNodes({ flatten: true })
      .some(n => n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim()));
    $.alertwrap.hidden = !hasAlert || (st === "loading" && skeleton);
    $.body.hidden = !open || skeleton;
    /* footer: only expanded current (host actions) + optional Continue */
    const footOn = open && st === "current";
    $.foot.hidden = !footOn;
    $.cont.hidden = !(footOn && this.has("show-continue"));
    if (!$.cont.hidden) $.cont.textContent = this.g("continue-label")?.trim()
      || (this.g("next-label")?.trim()
        ? this._t("continueTo", { next: this.g("next-label").trim() })
        : this._t("continuePlain"));
  }
}
for (const a of ATTRS) Object.defineProperty(BzCheckoutSection.prototype, camel(a), {
  get() { return BOOLS.has(a) ? this.hasAttribute(a) : this.getAttribute(a); },
  set(v) {
    if (BOOLS.has(a)) { if (v) this.setAttribute(a, ""); else this.removeAttribute(a); }
    else if (v === null || v === undefined) this.removeAttribute(a);
    else this.setAttribute(a, String(v));
  } });
if (!customElements.get("bz-checkout-section")) customElements.define("bz-checkout-section", BzCheckoutSection);
