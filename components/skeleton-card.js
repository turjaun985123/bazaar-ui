/**
 * bz-skeleton-card — predictable-layout loading placeholder.
 * kind (closed 8) is required: absent/invalid kind, lines misuse,
 * invalid chrome/motion render nothing (no box, no aria); there is
 * no generic/default shape. lines (int 1-8) is required for
 * line/text and banned on card kinds. chrome card|plain (default
 * card), motion auto|reduce (default auto), theme system|light|dark.
 * Pure presentation: aria-hidden, non-interactive, no text, no
 * strings, no icons, no events, no slots, no badge/chip/star/price
 * shapes. Busy/status semantics and the 0/400/1000/3000ms
 * escalation text/escape belong to the host loading region (one
 * aria-busy container, specific label by 1000ms, still-working plus
 * escape at 3000ms); this card contributes the 8000ms long-wait
 * signal by stopping its shimmer and going static. Error/empty
 * outcomes are never rendered as skeleton. BN_REVIEWED=false: the
 * component ships no strings in any language, so there is no
 * Bangla fallback surface. Zero emoji, zero dependencies.
 */
const BN_REVIEWED = false;
const KINDS = ["product", "list-row", "review", "seller", "order",
  "option", "line", "text"];
const ATTRS = ["kind", "lines", "chrome", "motion", "theme"];
const LINE_W = [88, 64, 76, 52];
const TEXT_W = [96, 92, 88, 64, 94, 78, 90, 58];
const bar = (w, h, r) =>
  `<span class="blk" style="--w:${w};--h:${h}px${r ? `;--r:${r}` : ""}"></span>`;
const bars = (n, seq, h) => Array.from({ length: n },
  (_, i) => bar(seq[i % seq.length] + "%", h)).join("");

/* Geometry per kind, exact spec measures. Product body tracks
   204px standard / 174px compact; list-row min-height 144px. */
const BODY = {
  product: () => `<span class="blk media"></span><div class="body">
    <div class="row title"><span class="blk b1"></span><span class="blk b2"></span></div>
    <div class="row rating"><span class="blk"></span></div>
    <div class="row price"><span class="blk"></span></div>
    <div class="row meta"><span class="blk"></span></div>
    <div class="row cta"><span class="blk"></span></div></div>`,
  review: () => `<div class="stack">
    <div class="head">${bar("40px", 40, "var(--_radius-round)")}${bar("36%", 13)}</div>
    <div class="track" style="--th:20px">${bar("44%", 12)}</div>
    <div class="col" style="--g:9px">${bar("96%", 13)}${bar("78%", 13)}</div>
    <div class="track" style="--th:18px">${bar("30%", 11)}</div>
    <div class="track" style="--th:44px">${bar("132px", 44, "var(--_radius-pill)")}</div></div>`,
  seller: () => `<div class="stack">
    <div class="head" style="--th:48px">${bar("48px", 48, "var(--_radius-md)")}${bar("52%", 15)}</div>
    ${bar("100%", 76, "var(--_radius-md)")}
    <div class="pair">${bar("48%", 44, "var(--_radius-md)")}${bar("48%", 44, "var(--_radius-md)")}</div></div>`,
  order: () => `<div class="stack">
    <div class="track" style="--th:24px">${bar("44%", 14)}</div>
    <div class="track" style="--th:18px">${bar("34%", 11)}</div>
    <div class="thumbs">${bar("56px", 56, "var(--_radius-sm)").repeat(3)}</div>
    <div class="track end" style="--th:24px">${bar("38%", 16)}</div>
    <div class="pair">${bar("48%", 44, "var(--_radius-md)")}${bar("48%", 44, "var(--_radius-md)")}</div></div>`,
  option: () => `<div class="opt">${bar("20px", 20, "var(--_radius-round)")}
    <div class="col" style="--g:8px">${bar("56%", 14)}${bar("78%", 12)}</div></div>`,
  line: (n) => `<div class="linerow">${bar("40px", 40, "var(--_radius-round)")}
    <div class="col grow" style="--g:9px">${bars(n, LINE_W, 13)}</div></div>`,
  text: (n) => `<div class="col" style="--g:10px">${bars(n, TEXT_W, 14)}</div>`,
};
BODY["list-row"] = BODY.product;

/* Alias block (R-02): canonical seat-85 values, hex only here.
   Skeleton paint is surface-inset blocks, surface-muted sheen;
   no skeleton token, no sale/primary/semantic token anywhere. */
const CSS = `:host{--_surface:var(--bz-surface,light-dark(#FFFDF7,#1E1C1A));
--_surface-muted:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));
--_surface-inset:var(--bz-surface-inset,light-dark(#EAE0C9,#0F0E0C));
--_border:var(--bz-border,light-dark(#D9CFB8,#4B463F));
--_border-strong:var(--bz-border-strong,light-dark(#776F5C,#958A7A));
--_radius-xs:var(--bz-radius-xs,4px);--_radius-sm:var(--bz-radius-sm,8px);
--_radius-md:var(--bz-radius-md,12px);--_radius-lg:var(--bz-radius-lg,16px);
--_radius-pill:var(--bz-radius-pill,999px);--_radius-round:var(--bz-radius-round,50%);
--_period-shimmer:var(--bz-period-shimmer,1400ms);
--_ease-linear:var(--bz-ease-linear,linear);
--_sp1:var(--bz-space-1,0.125rem);--_sp4:var(--bz-space-4,0.5rem);
--_sp5:var(--bz-space-5,0.75rem);--_sp6:var(--bz-space-6,1rem);
--_z-base:var(--bz-z-base,0);--_dir:1;
display:block;container-type:inline-size;container-name:bz-card;
color-scheme:light dark;
pointer-events:none;cursor:default}
:host([theme="dark"]){color-scheme:dark}:host([theme="light"]){color-scheme:light}
*{box-sizing:border-box}[hidden]{display:none!important}
.card{position:relative;overflow:clip;background:var(--_surface);
border:1px solid var(--_border);border-radius:var(--_radius-lg);box-shadow:none}
.card[data-chrome="plain"]{background:transparent;border-color:transparent}
.card[data-kind="option"]{border-color:var(--_border-strong)}
.card[data-kind="option"][data-chrome="plain"]{border-color:transparent}
.card[data-kind="line"],.card[data-kind="text"]{background:transparent;
border:0;border-radius:var(--_radius-md)}
.blk{display:block;flex:none;width:var(--w,auto);height:var(--h,auto);
background:var(--_surface-inset);border-radius:var(--r,var(--_radius-xs))}
.sheen{position:absolute;inset:0;z-index:calc(var(--_z-base) + 1);pointer-events:none;
background:linear-gradient(100deg,transparent 30%,var(--_surface-muted) 50%,transparent 70%);
animation:bz-sheen var(--_period-shimmer) var(--_ease-linear) infinite}
@keyframes bz-sheen{from{transform:translateX(calc(var(--_dir) * -100%))}to{transform:translateX(calc(var(--_dir) * 100%))}}
:host(:dir(rtl)){--_dir:-1}
:host(:dir(rtl)) .sheen{background:linear-gradient(260deg,transparent 30%,var(--_surface-muted) 50%,transparent 70%)}
.card[data-paused="true"] .sheen{animation-play-state:paused}
.card[data-longwait="true"] .sheen{display:none}
/* Product / list-row shared tracks; container queries switch the
   skeleton with the real card (compact <168, list form >320). */
.card[data-kind="product"],.card[data-kind="list-row"]{
--dir:column;--cpad:0;--cgap:0;--cmin:auto;--mw:100%;--mh:auto;--mar:1;
--mrad:var(--_radius-lg) var(--_radius-lg) 0 0;--bpad:10px 12px 12px;
--rows:44px 6px 20px 6px 28px 4px 20px 10px 44px;
--tbh:14px;--tbg:8px;--tw1:92%;--tw2:64%;
--rbh:12px;--rbw:44%;--pbh:18px;--pbw:38%;--mbh:12px;--mbw:58%;
--meta-d:flex;--ctaw:100%;--ctaj:stretch;
display:flex;flex-direction:var(--dir);gap:var(--cgap);
padding:var(--cpad);min-block-size:var(--cmin)}
.media{width:var(--mw);height:var(--mh);aspect-ratio:var(--mar);
border-radius:var(--mrad)}
.body{flex:1;min-inline-size:0;display:grid;grid-template-rows:var(--rows);
padding:var(--bpad)}
.body .row{display:flex;flex-direction:column;justify-content:center;min-inline-size:0}
.body .title{grid-row:1;justify-content:flex-start;gap:var(--tbg)}
.body .rating{grid-row:3}.body .price{grid-row:5}
.body .meta{grid-row:7;display:var(--meta-d)}
.body .cta{grid-row:9;align-items:var(--ctaj)}
.title .blk{height:var(--tbh)}.title .b1{width:var(--tw1)}.title .b2{width:var(--tw2)}
.rating .blk{width:var(--rbw);height:var(--rbh)}
.price .blk{width:var(--pbw);height:var(--pbh)}
.meta .blk{width:var(--mbw);height:var(--mbh)}
.cta .blk{width:var(--ctaw);height:44px;border-radius:var(--_radius-md)}
@container bz-card (min-width:240px){.card[data-kind="product"]{--bpad:10px 16px 12px}}
@container bz-card (max-width:167.98px){.card[data-kind="product"]{
--bpad:8px;--rows:36px 4px 18px 4px 24px 2px 18px 8px 44px;
--tbh:12px;--tbg:6px;--rbh:10px;--rbw:40%;--pbh:16px;--pbw:42%;
--mbh:10px;--mbw:56%}}
@container bz-card (max-width:127.98px){.card[data-kind="product"]{display:none}}
.card[data-kind="list-row"]{--dir:row;--cpad:12px;--cgap:12px;--cmin:144px;
--mw:88px;--mh:88px;--mar:auto;--mrad:var(--_radius-md);--bpad:0;
--rows:40px 18px 18px 44px;--tbh:13px;--tbg:7px;--tw1:88%;--tw2:56%;
--rbh:11px;--rbw:48%;--pbh:11px;--pbw:62%;--meta-d:none;
--ctaw:160px;--ctaj:flex-end}
.card[data-kind="list-row"] .rating{grid-row:2}
.card[data-kind="list-row"] .price{grid-row:3}
.card[data-kind="list-row"] .cta{grid-row:4}
@container bz-card (min-width:320.02px){.card[data-kind="product"]{
--dir:row;--cpad:12px;--cgap:12px;--cmin:144px;
--mw:88px;--mh:88px;--mar:auto;--mrad:var(--_radius-md);--bpad:0;
--rows:40px 18px 18px 44px;--tbh:13px;--tbg:7px;--tw1:88%;--tw2:56%;
--rbh:11px;--rbw:48%;--pbh:11px;--pbw:62%;--meta-d:none;
--ctaw:160px;--ctaj:flex-end}
.card[data-kind="product"] .rating{grid-row:2}
.card[data-kind="product"] .price{grid-row:3}
.card[data-kind="product"] .cta{grid-row:4}}
@container bz-card (max-width:359.98px){.card[data-kind="list-row"]{--mw:72px;--mh:72px;--ctaw:120px}}
/* Reserved-row and panel kinds. */
.stack{display:flex;flex-direction:column;gap:var(--_sp5);padding:var(--_sp6)}
.head{display:flex;align-items:center;gap:var(--_sp5);min-block-size:var(--th,40px)}
.track{display:flex;align-items:center;min-block-size:var(--th)}
.track.end{justify-content:flex-end}
.col{display:flex;flex-direction:column;gap:var(--g)}
.col.grow{flex:1;min-inline-size:0}
.pair{display:flex;gap:4%}
.thumbs{display:flex;gap:var(--_sp4);min-block-size:56px}
.opt{display:flex;align-items:flex-start;gap:var(--_sp5);padding:var(--_sp6);min-block-size:76px}
.opt .blk:first-child{margin-block-start:calc(var(--_sp1) / 2)}
.opt .col{flex:1;min-inline-size:0}
.linerow{display:flex;align-items:center;gap:var(--_sp5);min-block-size:56px}
/* Reduced motion replaces shimmer with flat blocks (dual trigger,
   identical sets); data-saver low is static the same way. */
@media (prefers-reduced-motion:reduce){.sheen{animation:none;display:none}}
:host([motion="reduce"]) .sheen{animation:none;display:none}
:host-context([data-bz-perf="low"]) .sheen{display:none}
@media (forced-colors:active){
.card{background:Canvas;border-color:ButtonBorder}
.card[data-chrome="plain"],.card[data-kind="line"],.card[data-kind="text"]{
background:transparent;border-color:transparent}
.blk{background:Canvas;outline:1px dashed GrayText;outline-offset:-1px}
.sheen{display:none}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
`;

const camel = (a) => a.replace(/-([a-z])/g, (_, c) => c.toUpperCase());

class BzSkeletonCard extends HTMLElement {
  static get observedAttributes() { return ATTRS; }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._sig = null; this._waitStart = null; this._timer = null;
    this._off = false; this._hiddenDoc = false;
    for (const p of ATTRS.map(camel)) {
      if (Object.prototype.hasOwnProperty.call(this, p)) {
        const v = this[p]; delete this[p]; this[p] = v;
      }
    }
    this._onVis = () => {
      this._hiddenDoc = document.hidden;
      this._pause();
    };
  }
  connectedCallback() {
    if (!this._root) {
      this.shadowRoot.innerHTML =
        `<style>${CSS}</style><div class="card" aria-hidden="true" hidden></div>`;
      this._root = this.shadowRoot.querySelector(".card");
    }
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
    this._render();
  }
  disconnectedCallback() {
    document.removeEventListener("visibilitychange", this._onVis);
    this._io?.disconnect(); this._io = null;
    clearTimeout(this._timer); this._timer = null;
    /* A DOM move reconnects synchronously and keeps the clock;
       a real removal ends the wait and resets it. */
    queueMicrotask(() => { if (!this.isConnected) this._waitStart = null; });
  }
  attributeChangedCallback() { if (this._root) this._render(); }

  _state() {
    const kind = this.getAttribute("kind");
    const chrome = this.getAttribute("chrome") ?? "card";
    const motion = this.getAttribute("motion") ?? "auto";
    const rawLines = this.getAttribute("lines");
    const lines = rawLines !== null && /^(0|[1-9]\d*)$/.test(rawLines)
      ? Number(rawLines) : null;
    const needsLines = kind === "line" || kind === "text";
    const ok = KINDS.includes(kind)
      && (chrome === "card" || chrome === "plain")
      && (motion === "auto" || motion === "reduce")
      && (needsLines
        ? lines !== null && lines >= 1 && lines <= 8
        : rawLines === null);
    return { ok, kind, chrome, lines };
  }
  _render() {
    const st = this._state();
    const sig = st.ok ? `${st.kind}|${st.chrome}|${st.lines}` : "invalid";
    if (sig !== this._sig) {
      this._sig = sig;
      this._root.hidden = !st.ok;
      if (st.ok) {
        this._root.dataset.kind = st.kind;
        this._root.dataset.chrome = st.chrome;
        this._root.innerHTML =
          `<span class="sheen"></span>${BODY[st.kind](st.lines)}`;
        this._sheen = this._root.querySelector(".sheen");
      } else {
        this._root.innerHTML = "";
        this._sheen = null;
      }
    }
    if (st.ok) this._arm();
    this._pause();
  }
  /* Long-wait escalation: at 8000ms from wait start the shimmer
     stops and blocks go static. Attribute patches never reset
     the clock; only removal (wait end) does. */
  _arm() {
    if (this._waitStart === null) this._waitStart = performance.now();
    const left = 8000 - (performance.now() - this._waitStart);
    this._root.dataset.longwait = String(left <= 0);
    clearTimeout(this._timer);
    if (left > 0) {
      this._timer = setTimeout(() => {
        if (this._root) this._root.dataset.longwait = "true";
      }, left);
    }
  }
  _pause() {
    if (!this._root) return;
    const paused = this._off || this._hiddenDoc;
    this._root.dataset.paused = String(paused);
    if (!paused && this._sheen) {
      /* Phase lock: every card shares the document epoch, at the
         host's shimmer period when the token overrides it. */
      const raw = getComputedStyle(this)
        .getPropertyValue("--_period-shimmer").trim();
      const period = raw.endsWith("ms") ? parseFloat(raw)
        : raw.endsWith("s") ? parseFloat(raw) * 1000 : 1400;
      this._sheen.style.animationDelay =
        `${-(performance.now() % (period > 0 ? period : 1400))}ms`;
    }
  }
}
for (const a of ATTRS) {
  Object.defineProperty(BzSkeletonCard.prototype, camel(a), {
    get() { return this.getAttribute(a); },
    set(v) {
      if (v === null || v === undefined) this.removeAttribute(a);
      else this.setAttribute(a, String(v));
    },
  });
}
if (!customElements.get("bz-skeleton-card")) {
  customElements.define("bz-skeleton-card", BzSkeletonCard);
}
