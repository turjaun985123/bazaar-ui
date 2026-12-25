/**
 * bz-load-more — explicit-button continuation of the one paginated
 * state model shared with bz-pagination-bar. Infinite scroll is
 * banned in this library: nothing here watches scroll position,
 * observes intersections, fetches, or loads on a timer. Every batch
 * appended is a numbered page the host owns; with `href` the control
 * is a real anchor to that next page (crawlable, middle-click,
 * no-JS via host fallback anchors as light-DOM children, visible
 * before upgrade and suppressed after — there is no default slot).
 *
 * Controlled, no data defaults: activation emits cancelable
 * bz-load-more-request {nextPage, loadedCount, totalCount, reason,
 * seq} (identity first; seq is the event-manifest append-race guard)
 * and writes no attribute. The host answers with state="loading",
 * then state="idle" with an updated loaded-count, state="end", or
 * state="error". Shown/total claims come only from exact host
 * counts, never invented: approximate or unknown totals render no
 * determinate progress and no exact fraction, the label count is
 * min(batch-size, total - loaded) only when that remainder is exact
 * (the final partial batch promises only what it delivers), and
 * inconsistent counts suppress the derived claim, not the control.
 * End replaces the control (never a disabled dead end); error keeps
 * loaded items untouched and offers user-activated retry only.
 *
 * Focus contract (host obligations stated): focus stays on the
 * control across idle/loading/idle appends and never jumps into the
 * appended batch uninvited; the host announces the settled batch
 * once in its own polite live region outside the busy container and
 * may offer a skip-to-new-results link. Error moves focus control
 * to retry, end moves it to the end block, host-disable moves it to
 * the component root — never silently to body.
 *
 * Attributes: state, loaded-count, total-count, count-kind,
 * batch-size, next-page, href, label, count-label, status-label,
 * status-loaded-label, status-approx-label, progress-label,
 * end-label, end-unknown-label, error-heading-label, error-message,
 * error-body-label, error-generic-label, retry-label,
 * retry-name-label, stale-label, disabled, stale, locale, numerals,
 * theme, motion. Properties mirror them plus strings. Slot:
 * end-actions. Every rendered string, including accessible names,
 * is attribute-overridable. Zero emoji; custom inline SVG icons by
 * key; single file, no imports. Bangla strings are unreviewed
 * drafts: they never render until speaker review; bn locale shows
 * labelled English fallback (lang="en") unless the host supplies
 * reviewed strings/labels. Numerals are decoupled from language
 * (numerals latn/beng); counts use lakh grouping and URLs/event
 * details always carry Latin digits.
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
/* Exact icon bodies from the delivered icon specs (24 grid, 1.8
   stroke). None of these keys flips in RTL: chevron-down is
   vertical, spinner and refresh are physical clockwise. */
const ICONS = Object.freeze({
  "chevron-down": '<path d="M6 9.5l6 6 6-6"/>',
  "spinner-arc": '<path d="M12 4.4A7.6 7.6 0 1 1 4.4 12"/>',
  "check-disc": '<circle cx="12" cy="12" r="8.4"/><path d="M8.2 12.4l2.6 2.6 5-5.4"/>',
  "warning-triangle": '<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
  refresh: '<path d="M19 12a7 7 0 1 1-2-5"/><path d="M16 3.5h4.5V8"/>',
});
const icon = (key, size) =>
  `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24"`
  + ` fill="none" stroke="currentColor" stroke-width="1.8"`
  + ` stroke-linecap="round" stroke-linejoin="round"`
  + ` aria-hidden="true" focusable="false">${ICONS[key]}</svg>`;
const esc = (s) => String(s ?? "").replace(/[&<>"]/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
/* bz-strings:begin */
const STRINGS = {
  en: {
    "loadMore.label": "Load more",
    "loadMore.count": "Load more ({count} more)",
    "loadMore.status": "Showing {loaded} of {total}",
    "loadMore.statusLoaded": "Showing {loaded} results",
    "loadMore.statusApprox": "About {total} results",
    "loadMore.progress": "Results shown",
    "loadMore.end": "You have seen all {total} results",
    "loadMore.endUnknown": "No more results",
    "loadMore.errorHeading": "Could not load more results",
    "loadMore.errorBody":
      "Your {loaded} shown results are unchanged. Check your connection and try again.",
    "loadMore.errorGeneric":
      "Your shown results are unchanged. Check your connection and try again.",
    "loadMore.retry": "Try again",
    "loadMore.retryName": "Try again to load more results",
    "loadMore.stale": "Showing previous results",
  },
  /* Draft Bangla, speaker review required; never renders while
     BN_REVIEWED is false (labelled English fallback instead). */
  bn: {
    "loadMore.label": "আরও দেখুন",
    "loadMore.count": "আরও দেখুন (আরও {count}টি)",
    "loadMore.status": "{total}টির মধ্যে {loaded}টি দেখানো হচ্ছে",
    "loadMore.statusLoaded": "{loaded}টি ফলাফল দেখানো হচ্ছে",
    "loadMore.statusApprox": "প্রায় {total}টি ফলাফল",
    "loadMore.progress": "দেখানো ফলাফল",
    "loadMore.end": "সব {total}টি ফলাফল দেখা হয়েছে",
    "loadMore.endUnknown": "আর কোনো ফলাফল নেই",
    "loadMore.errorHeading": "আরও ফলাফল লোড করা যায়নি",
    "loadMore.errorBody":
      "আপনার দেখানো {loaded}টি ফলাফল অপরিবর্তিত আছে। সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।",
    "loadMore.errorGeneric":
      "আপনার দেখানো ফলাফল অপরিবর্তিত আছে। সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।",
    "loadMore.retry": "আবার চেষ্টা করুন",
    "loadMore.retryName": "আরও ফলাফল লোড করতে আবার চেষ্টা করুন",
    "loadMore.stale": "আগের ফলাফল দেখানো হচ্ছে",
  },
};
/* bz-strings:end */
const BN_REVIEWED = false;
const LABEL_ATTRS = {
  "loadMore.label": "label",
  "loadMore.count": "count-label",
  "loadMore.status": "status-label",
  "loadMore.statusLoaded": "status-loaded-label",
  "loadMore.statusApprox": "status-approx-label",
  "loadMore.progress": "progress-label",
  "loadMore.end": "end-label",
  "loadMore.endUnknown": "end-unknown-label",
  "loadMore.errorHeading": "error-heading-label",
  "loadMore.errorBody": "error-body-label",
  "loadMore.errorGeneric": "error-generic-label",
  "loadMore.retry": "retry-label",
  "loadMore.retryName": "retry-name-label",
  "loadMore.stale": "stale-label",
};
/* Alias block (R-02 applied form): private aliases with light-dark()
   fallbacks carrying canonical seat-85 values. Raw hex lives only
   here. Known limit: explicit theme does not override host-set
   --bz-* tokens on ancestors. */
const CSS = `:host{color-scheme:light;display:block;
--_surface:var(--bz-surface,light-dark(#FFFDF7,#1E1C1A));
--_muted:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));
--_inset:var(--bz-surface-inset,light-dark(#EAE0C9,#0F0E0C));
--_text:var(--bz-text,light-dark(#1D2A23,#F7ECDE));
--_text-muted:var(--bz-text-muted,light-dark(#4C5A50,#CDBFAC));
--_border-strong:var(--bz-border-strong,light-dark(#776F5C,#958A7A));
--_primary:var(--bz-primary,light-dark(#09555B,#1DA3C2));
--_primary-soft:var(--bz-primary-soft,light-dark(#DCEEE9,#1E3438));
--_primary-text:var(--bz-primary-text,light-dark(#06444A,#41CBEB));
--_success-text:var(--bz-success-text,light-dark(#2F611F,#8BFD40));
--_danger-text:var(--bz-danger-text,light-dark(#9C1F18,#FF8E80));
--_danger-tint:var(--bz-danger-tint,light-dark(#F9E3DE,#4E251E));
--_warning-text:var(--bz-warning-text,light-dark(#7A4703,#FFBD54));
--_warning-tint:var(--bz-warning-tint,light-dark(#F6E7C8,#3B2E19));
--_focus-inner:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));
--_focus-ring:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;
--_sp-2:var(--bz-space-2,0.25rem);--_sp-3:var(--bz-space-3,0.375rem);
--_sp-4:var(--bz-space-4,0.5rem);--_sp-5:var(--bz-space-5,0.75rem);
--_sp-6:var(--bz-space-6,1rem);--_sp-7:var(--bz-space-7,1.25rem);
--_radius-md:var(--bz-radius-md,12px);
--_radius-pill:var(--bz-radius-pill,999px);
--_control-h:var(--bz-control-h,max(44px, 3rem));
--_control-h-min:var(--bz-control-h-min,max(44px,2.75rem));
--_d1:var(--bz-duration-1,120ms);--_d3:var(--bz-duration-3,240ms);--_sp-1:var(--bz-space-1,0.125rem);
--_ease-std:var(--bz-ease-standard,cubic-bezier(.4,0,.2,1));
--_ease-linear:var(--bz-ease-linear,linear);
--_period-spinner:var(--bz-period-spinner,900ms);
font-family:var(--_font);color:var(--_text);letter-spacing:0;text-size-adjust:100%}
@media(prefers-color-scheme:dark){:host{color-scheme:dark}}
:host([theme="dark"]){color-scheme:dark}
:host([theme="light"]){color-scheme:light}
*{box-sizing:border-box}[hidden]{display:none!important}
.wrap{display:flex;flex-direction:column;align-items:center;padding:calc(var(--_sp-2) + var(--_sp-1)/2)}
.wrap:focus-visible,.wrap[data-bz-focus-ring]:focus,.end[data-bz-focus-ring]:focus{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.stale{display:inline-flex;align-items:center;gap:var(--_sp-4);padding-block:var(--_sp-3);padding-inline:var(--_sp-5);margin-block-end:var(--_sp-4);border-radius:var(--_radius-pill);background:var(--_warning-tint);color:var(--_warning-text);font-size:.8125rem;line-height:1.5;font-weight:600}
.status{margin-block-end:var(--_sp-4);font-size:.8125rem;line-height:1.5;color:var(--_text-muted);text-align:center;font-variant-numeric:tabular-nums}
.status.with-track{margin-block-end:var(--_sp-3)}
.status:lang(bn),.stale:lang(bn){line-height:1.65}
.num{unicode-bidi:isolate}
.ctl-holder{display:contents}
.track{position:relative;inline-size:min(100%,320px);block-size:var(--_sp-2);margin-block-end:var(--_sp-5);border-radius:var(--_radius-pill);background:var(--_inset);overflow:hidden}
.fill{position:absolute;inset-block:0;inset-inline-start:0;inline-size:100%;transform-origin:0 50%;border-radius:var(--_radius-pill);background:var(--_primary);transition:transform var(--_d3) var(--_ease-std)}
:host(:dir(rtl)) .fill{transform-origin:100% 50%}
.ctl,.retry{display:inline-flex;align-items:center;justify-content:center;gap:var(--_sp-4);inline-size:min(100%,320px);min-block-size:var(--_control-h);padding-block:var(--_sp-4);padding-inline:var(--_sp-7);border:1px solid var(--_border-strong);border-radius:var(--_radius-pill);background:var(--_surface);color:var(--_text);font:inherit;font-size:.9375rem;line-height:1.45;font-weight:600;font-variant-numeric:tabular-nums;text-align:center;text-decoration:none;cursor:pointer;transition:background-color var(--_d1) var(--_ease-std),border-color var(--_d1) var(--_ease-std),color var(--_d1) var(--_ease-std),transform var(--_d1) var(--_ease-std)}
.ctl .slot,.retry .slot{display:inline-flex;inline-size:20px;block-size:20px;flex:none;align-items:center;justify-content:center}
.retry .slot{inline-size:18px;block-size:18px}
.ctl .ic,.retry .ic{flex:none}
.ctl[aria-busy="true"]{cursor:progress}
.ctl[aria-busy="true"] .spin .ic{animation:bzspin var(--_period-spinner) var(--_ease-linear) infinite}
@keyframes bzspin{to{transform:rotate(360deg)}}
.ctl.off,.retry.off{background:var(--_muted);color:var(--_text-muted);cursor:default}
@media(hover:hover) and (pointer:fine){
.ctl:hover,.retry:hover{background:var(--_primary-soft);border-color:var(--_primary);color:var(--_primary-text)}
.ctl.off:hover,.retry.off:hover,.ctl[aria-busy="true"]:hover{background:var(--_muted);border-color:var(--_border-strong);color:var(--_text-muted)}
.ctl[aria-busy="true"]:hover{background:var(--_surface);color:var(--_text)}}
.ctl:active,.retry:active{background:var(--_inset);transform:scale(.98)}
.ctl.off:active,.retry.off:active,.ctl[aria-busy="true"]:active{background:var(--_muted);transform:none}
.ctl[aria-busy="true"]:active{background:var(--_surface)}
.ctl:focus-visible,.retry:focus-visible,.end:focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.end{display:flex;flex-direction:column;align-items:center;gap:var(--_sp-4);inline-size:min(100%,320px);padding-block:var(--_sp-5);text-align:center}
.end .line{display:inline-flex;align-items:center;gap:var(--_sp-4);font-size:.875rem;line-height:1.5;color:var(--_text);font-variant-numeric:tabular-nums}
.end .line .ic{flex:none;color:var(--_success-text)}
.end .acts{display:flex;flex-wrap:wrap;justify-content:center;gap:var(--_sp-4)}
::slotted(*){display:inline-flex;align-items:center;min-block-size:var(--_control-h-min)}
.err{inline-size:min(100%,480px);padding:var(--_sp-6);border:1px solid var(--_danger-text);border-radius:var(--_radius-md);background:var(--_danger-tint);text-align:center}
.err h2{display:flex;align-items:center;justify-content:center;gap:var(--_sp-4);margin:0;font-size:.875rem;line-height:1.45;font-weight:600;color:var(--_danger-text)}
.err h2 .ic{flex:none}
.err p{margin:var(--_sp-4) 0 0;font-size:.8125rem;line-height:1.55;color:var(--_text);font-variant-numeric:tabular-nums}
.err .retry{margin-block-start:var(--_sp-5)}
:host(.bz-paused) .spin,:host(.bz-paused) .spin .ic,:host(.bz-paused) .skel i{animation-play-state:paused}
@media(prefers-reduced-motion:reduce){:host{--_d1:0ms;--_d3:0ms}.ctl[aria-busy="true"] .spin .ic{animation:none}.ctl,.retry,.fill{transition:none}.ctl:active,.retry:active{transform:none}}
:host([motion="reduce"]){--_d1:0ms;--_d3:0ms}
:host([motion="reduce"]) .ctl[aria-busy="true"] .spin .ic{animation:none}
:host([motion="reduce"]) .ctl,:host([motion="reduce"]) .retry,:host([motion="reduce"]) .fill{transition:none}
:host([motion="reduce"]) .ctl:active,:host([motion="reduce"]) .retry:active{transform:none}
@media(forced-colors:active){
.ctl,.retry{background:ButtonFace;color:ButtonText;border-color:ButtonBorder}
.ctl.off,.retry.off{background:Canvas;color:GrayText}
.stale,.err,.end .line,.status{color:CanvasText}
.stale,.err{background:Canvas;border:1px solid CanvasText}
.err h2,.err p,.end .line .ic{color:CanvasText}
.track{background:Canvas;border:1px solid ButtonBorder}
.fill{background:Highlight}
.ctl:focus-visible,.retry:focus-visible,.end:focus-visible,.wrap:focus-visible,.wrap[data-bz-focus-ring]:focus,.end[data-bz-focus-ring]:focus{outline:3px solid Highlight;box-shadow:none}}`;
const ATTRS = ["state", "loaded-count", "total-count", "count-kind",
  "batch-size", "next-page", "href", "label", "count-label",
  "status-label", "status-loaded-label", "status-approx-label",
  "progress-label", "end-label", "end-unknown-label",
  "error-heading-label", "error-message", "error-body-label",
  "error-generic-label", "retry-label", "retry-name-label",
  "stale-label", "disabled", "stale", "locale", "numerals",
  "theme", "motion", "lang"];
const PROPS = {
  state: "state", loadedCount: "loaded-count",
  totalCount: "total-count", countKind: "count-kind",
  batchSize: "batch-size", nextPage: "next-page", href: "href",
  label: "label", countLabel: "count-label",
  statusLabel: "status-label", statusLoadedLabel: "status-loaded-label",
  statusApproxLabel: "status-approx-label",
  progressLabel: "progress-label", endLabel: "end-label",
  endUnknownLabel: "end-unknown-label",
  errorHeadingLabel: "error-heading-label",
  errorMessage: "error-message", errorBodyLabel: "error-body-label",
  errorGenericLabel: "error-generic-label", retryLabel: "retry-label",
  retryNameLabel: "retry-name-label", staleLabel: "stale-label",
  disabled: "disabled", stale: "stale", locale: "locale",
  numerals: "numerals", theme: "theme", motion: "motion",
};
const INT_PROPS = new Set(["loadedCount", "totalCount", "batchSize",
  "nextPage"]);
const BOOL_PROPS = new Set(["disabled", "stale"]);
const LABEL_PROPS = {
  label: "loadMore.label", countLabel: "loadMore.count",
  statusLabel: "loadMore.status",
  statusLoadedLabel: "loadMore.statusLoaded",
  statusApproxLabel: "loadMore.statusApprox",
  progressLabel: "loadMore.progress", endLabel: "loadMore.end",
  endUnknownLabel: "loadMore.endUnknown",
  errorHeadingLabel: "loadMore.errorHeading",
  errorBodyLabel: "loadMore.errorBody",
  errorGenericLabel: "loadMore.errorGeneric",
  retryLabel: "loadMore.retry", retryNameLabel: "loadMore.retryName",
  staleLabel: "loadMore.stale",
};
const STATES = new Set(["idle", "loading", "end", "error"]);
/* Strict integer parse: Bengali digits fold, anything else that is
   not plain digits is invalid data, never a default. */
function parseIntAttr(el, name) {
  const raw = el.getAttribute(name);
  if (raw === null) return { present: false, value: null };
  const s = bzFold(raw.trim());
  if (!/^[0-9]+$/.test(s)) return { present: true, value: null };
  const n = Number(s);
  return { present: true, value: Number.isSafeInteger(n) ? n : null };
}
/* href: relative or absolute https only; protocol-relative, other
   schemes, and credential-bearing URLs fall back to button form.
   Host content is escaped data, never evaluated as markup. */
function validHref(h) {
  if (typeof h !== "string" || !h || /[\s\\]/.test(h)) return null;
  if (h.startsWith("//")) return null;
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(h);
  if (scheme) {
    if (scheme[1].toLowerCase() !== "https") return null;
    const authority = h.slice(scheme[0].length).replace(/^\/\//, "")
      .split(/[/?#]/)[0];
    if (!authority || authority.includes("@")) return null;
  }
  return h;
}
class BzLoadMore extends HTMLElement {
  static get observedAttributes() { return ATTRS; }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._strings = null;
    this._seq = 0;
    this._ctl = null;
    this._pre = {};
    for (const p of [...Object.keys(PROPS), "strings"])
      if (Object.hasOwn(this, p)) { this._pre[p] = this[p]; delete this[p]; }
    const style = document.createElement("style");
    style.textContent = CSS;
    const wrap = document.createElement("div");
    wrap.className = "wrap";
    wrap.tabIndex = -1;
    wrap.innerHTML =
      `<span class="stale" hidden>${icon("warning-triangle", 16)}<span></span></span>`
      + `<div class="status" hidden></div>`
      + `<div class="track" role="progressbar" aria-valuemin="0" hidden>`
      + `<div class="fill"></div></div>`
      + `<span class="ctl-holder"></span>`
      + `<div class="end" tabindex="-1" hidden>`
      + `<span class="line">${icon("check-disc", 20)}<span></span></span>`
      + `<span class="acts"><slot name="end-actions"></slot></span></div>`
      + `<div class="err" hidden><h2>${icon("warning-triangle", 20)}<span></span></h2>`
      + `<p></p><button type="button" class="retry" data-act="retry">`
      + `<span class="slot">${icon("refresh", 18)}</span><span class="lab">${esc(this._t("loadMore.retry"))}</span>`
      + `</button></div>`;
    this.shadowRoot.append(style, wrap);
    this.$ = {
      wrap,
      stale: wrap.querySelector(".stale"),
      status: wrap.querySelector(".status"),
      track: wrap.querySelector(".track"),
      fill: wrap.querySelector(".fill"),
      holder: wrap.querySelector(".ctl-holder"),
      end: wrap.querySelector(".end"),
      err: wrap.querySelector(".err"),
      retry: wrap.querySelector(".retry"),
    };
    this.shadowRoot.addEventListener("click", (e) => this._click(e));
  }
  _focusRing(el) {
    el.setAttribute("data-bz-focus-ring", "");
    el.addEventListener("blur",
      () => el.removeAttribute("data-bz-focus-ring"), { once: true });
    el.focus({ preventScroll: true });
  }
  _watchVisibility() {
    this._io?.disconnect();
    if (typeof IntersectionObserver === "undefined") return;
    this._io = new IntersectionObserver((es) => {
      this.classList.toggle("bz-paused",
        !es[0].isIntersecting || document.hidden);
    });
    this._io.observe(this);
  }
  connectedCallback() {
    this._watchVisibility();
    for (const [p, v] of Object.entries(this._pre)) this[p] = v;
    this._pre = {};
    this._render();
  }
  disconnectedCallback() { this._io?.disconnect(); this._seq = 0; }
  attributeChangedCallback(name) {
    if (!this.isConnected || name === "theme" || name === "motion") return;
    this._render();
  }
  get strings() { return this._strings; }
  set strings(v) {
    this._strings = v && typeof v === "object" ? { ...v } : null;
    if (this.isConnected) this._render();
  }
  _t(key, vars = {}) {
    const base = STRINGS.en[key] || key;
    const ph = (x) => [...String(x).matchAll(/\{(\w+)\}/g)]
      .map((m) => m[1]).sort().join(",");
    let tpl = null;
    const attr = LABEL_ATTRS[key] && this.getAttribute(LABEL_ATTRS[key]);
    if (typeof attr === "string" && attr && ph(attr) === ph(base)) tpl = attr;
    if (!tpl) {
      const o = this._strings?.[key];
      if (typeof o === "string" && o && ph(o) === ph(base)) tpl = o;
    }
    if (!tpl && bzLocale(this) === "bn" && BN_REVIEWED)
      tpl = STRINGS.bn[key] || base;
    if (!tpl) tpl = base;
    return tpl.replace(/\{(\w+)\}/g, (_, x) => vars[x] ?? "");
  }
  _custom(key) {
    const attr = LABEL_ATTRS[key] && this.getAttribute(LABEL_ATTRS[key]);
    return !!attr || typeof this._strings?.[key] === "string";
  }
  _model() {
    const stateRaw = this.getAttribute("state");
    const kind = this.getAttribute("count-kind");
    const loaded = parseIntAttr(this, "loaded-count");
    const total = parseIntAttr(this, "total-count");
    const batch = parseIntAttr(this, "batch-size");
    const next = parseIntAttr(this, "next-page");
    const m = {
      state: stateRaw === null ? "idle" : stateRaw,
      valid: (stateRaw === null || STATES.has(stateRaw))
        && (kind === null || kind === "exact" || kind === "approximate"),
      approximate: kind === "approximate",
      loaded: loaded.present && loaded.value !== null ? loaded.value : null,
      total: total.present && total.value !== null ? total.value : null,
      batch: batch.present && batch.value !== null && batch.value >= 1
        ? batch.value : null,
      nextPage: next.present && next.value !== null && next.value >= 1
        ? next.value : null,
      href: validHref(this.getAttribute("href")),
      disabled: this.hasAttribute("disabled"),
      stale: this.hasAttribute("stale"),
      errorMessage: (this.getAttribute("error-message") || "").trim() || null,
    };
    /* Zero results belong to the host empty state: no end block
       over an empty list, no control promising a batch from none. */
    if (m.total === 0 && (m.loaded === null || m.loaded === 0))
      m.valid = false;
    m.exact = !m.approximate && m.loaded !== null && m.total !== null
      && m.total >= 1 && m.loaded <= m.total;
    m.remainder = m.exact ? m.total - m.loaded : null;
    m.count = m.remainder !== null && m.remainder >= 1 && m.batch !== null
      ? Math.min(m.batch, m.remainder) : null;
    return m;
  }
  _statusText(m, sys) {
    if (m.exact) return this._t("loadMore.status", {
      loaded: bzCount(m.loaded, sys), total: bzCount(m.total, sys),
    });
    if (m.loaded !== null && m.loaded >= 1)
      return this._t("loadMore.statusLoaded",
        { loaded: bzCount(m.loaded, sys) });
    if (m.approximate && m.total !== null && m.total >= 1)
      return this._t("loadMore.statusApprox",
        { total: bzCount(m.total, sys) });
    return null;
  }
  _control(m, sys) {
    const tag = m.href ? "a" : "button";
    if (!this._ctl || this._ctl.tagName.toLowerCase() !== tag) {
      const el = document.createElement(tag);
      if (tag === "button") el.type = "button";
      el.className = "ctl";
      el.dataset.act = "load";
      el.innerHTML = `<span class="slot"></span><span class="lab"></span>`;
      this._ctl = el;
    }
    const el = this._ctl;
    const loading = m.state === "loading";
    const inert = loading || m.disabled;
    /* Pending preserves the label exactly; the spinner takes the
       reserved 20px slot so nothing moves and width never changes. */
    const slot = el.querySelector(".slot");
    const glyph = loading ? "spinner-arc" : "chevron-down";
    if (slot.dataset.glyph !== glyph) {
      slot.innerHTML = icon(glyph, 20);
      slot.dataset.glyph = glyph;
      slot.classList.toggle("spin", loading);
    }
    el.querySelector(".lab").textContent = m.count !== null
      ? this._t("loadMore.count", { count: bzCount(m.count, sys) })
      : this._t("loadMore.label");
    el.classList.toggle("off", m.disabled && !loading);
    if (m.href) { el.setAttribute("href", m.href); el.setAttribute("rel", "next"); }
    else { el.removeAttribute("href"); el.removeAttribute("rel"); }
    if (inert) el.setAttribute("aria-disabled", "true");
    else el.removeAttribute("aria-disabled");
    if (loading) el.setAttribute("aria-busy", "true");
    else el.removeAttribute("aria-busy");
    return el;
  }
  _render() {
    const m = this._model();
    const loc = bzLocale(this);
    const sys = bzSys(this, "P", loc);
    const $ = this.$;
    const active = this.shadowRoot.activeElement;
    const activeAct = active?.dataset?.act || null;
    const hadFocus = !!active;
    $.wrap.lang = loc === "bn" && (BN_REVIEWED
      || (this._strings && Object.keys(this._strings).length))
      ? "bn" : "en";
    const show = m.valid;
    $.stale.hidden = !show || !m.stale;
    $.stale.lastElementChild.textContent = this._t("loadMore.stale");
    const status = show ? this._statusText(m, sys) : null;
    $.status.textContent = status || "";
    $.status.hidden = !status;
    const progress = show && m.exact;
    $.track.hidden = !progress;
    $.status.classList.toggle("with-track", progress);
    if (progress) {
      $.track.setAttribute("aria-label", this._t("loadMore.progress"));
      $.track.setAttribute("aria-valuemax", String(m.total));
      $.track.setAttribute("aria-valuenow", String(m.loaded));
      $.track.setAttribute("aria-valuetext", status);
      $.fill.style.transform = `scaleX(${m.loaded / m.total})`;
    }
    const showCtl = show && (m.state === "idle" || m.state === "loading");
    if (showCtl) {
      const ctl = this._control(m, sys);
      if ($.holder.firstElementChild !== ctl) $.holder.replaceChildren(ctl);
      $.holder.hidden = false;
    } else $.holder.hidden = true;
    $.end.hidden = !(show && m.state === "end");
    if (!$.end.hidden) {
      const exactEnd = !m.approximate && m.total !== null && m.total >= 1
        && (m.loaded === null || m.loaded === m.total);
      $.end.querySelector(".line span").textContent = exactEnd
        ? this._t("loadMore.end", { total: bzCount(m.total, sys) })
        : this._t("loadMore.endUnknown");
    }
    $.err.hidden = !(show && m.state === "error");
    if (!$.err.hidden) {
      $.err.querySelector("h2 span").textContent =
        this._t("loadMore.errorHeading");
      $.err.querySelector("p").textContent = m.errorMessage
        || (m.loaded !== null && m.loaded >= 1
          ? this._t("loadMore.errorBody",
            { loaded: bzCount(m.loaded, sys) })
          : this._t("loadMore.errorGeneric"));
      const retry = $.retry;
      retry.querySelector(".lab").textContent = this._t("loadMore.retry");
      /* Label-in-name: a host retry label becomes the name unless
         the host also overrides the name template. */
      retry.setAttribute("aria-label",
        this._custom("loadMore.retry") && !this._custom("loadMore.retryName")
          ? this._t("loadMore.retry") : this._t("loadMore.retryName"));
      retry.classList.toggle("off", m.disabled);
      if (m.disabled) retry.setAttribute("aria-disabled", "true");
      else retry.removeAttribute("aria-disabled");
    }
    /* Focus successor law: control to retry on error, control to
       end block on end, retry to control on the loading echo,
       anything to the root on host-disable. Never body. */
    if (hadFocus) {
      const lost = !this.shadowRoot.activeElement
        || this.shadowRoot.activeElement === $.wrap;
      const successor = m.disabled ? $.wrap
        : m.state === "error" ? $.retry
        : m.state === "end" ? $.end
        : showCtl ? this._ctl : $.wrap;
      if (m.disabled && activeAct) this._focusRing($.wrap);
      else if (lost && successor)
        this._focusRing(successor);
      else if (activeAct === "load" && m.state === "error")
        this._focusRing($.retry);
      else if (activeAct === "load" && m.state === "end")
        this._focusRing($.end);
      else if (activeAct === "retry" && showCtl && this._ctl)
        this._focusRing(this._ctl);
    }
  }
  _click(e) {
    const el = e.target.closest?.("[data-act]");
    if (!el || !this.shadowRoot.contains(el)) return;
    const m = this._model();
    const reason = el.dataset.act === "retry" ? "retry" : "initial";
    const allowed = m.valid && !m.disabled
      && ((reason === "initial"
        && (m.state === "idle"))
        || (reason === "retry" && m.state === "error"));
    if (!allowed) { e.preventDefault(); return; }
    const ok = this.dispatchEvent(new CustomEvent("bz-load-more-request", {
      bubbles: true, composed: true, cancelable: true,
      detail: {
        nextPage: m.nextPage,
        loadedCount: m.loaded,
        totalCount: m.approximate ? null : m.total,
        reason,
        seq: ++this._seq,
      },
    }));
    if (!ok) e.preventDefault();
    /* Controlled: state and counts are never written here. An
       uncancelled anchor navigates to the next page; button form
       waits for the host echo. No automatic retry ever follows. */
  }
}
for (const [prop, attr] of Object.entries(PROPS)) {
  Object.defineProperty(BzLoadMore.prototype, prop, {
    configurable: true, enumerable: true,
    get() {
      if (BOOL_PROPS.has(prop)) return this.hasAttribute(attr);
      if (INT_PROPS.has(prop)) return parseIntAttr(this, attr).value;
      if (prop === "state")
        return this.getAttribute(attr) || "idle";
      if (LABEL_PROPS[prop])
        return this.getAttribute(attr) || this._t(LABEL_PROPS[prop]);
      return this.getAttribute(attr);
    },
    set(v) {
      if (BOOL_PROPS.has(prop)) { this.toggleAttribute(attr, !!v); return; }
      if (v === null || v === undefined) this.removeAttribute(attr);
      else this.setAttribute(attr, String(v));
    },
  });
}
if (!customElements.get("bz-load-more"))
  customElements.define("bz-load-more", BzLoadMore);
