/**
 * bz-skeleton-card — predictable-layout loading placeholder.
 * kind (closed 8) is required: absent/invalid kind, lines misuse,
 * invalid chrome/motion render nothing (no box, no aria); there is
 * no generic/default shape. lines (int 1-8) is required for
 * line/text and banned on card kinds. chrome card|plain (default
 * card), motion auto|reduce (default auto), theme system|light|dark; variant: loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay, absent/unknown=default.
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
const ATTRS = ["kind", "lines", "chrome", "motion", "theme", "variant"];
const DESIGN_VARIANTS = ["loud-bazaar", "premium-river", "neo-brutal",
  "rickshaw-art", "swiss-grid", "night-market", "deal-machine", "soft-clay"];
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
/* Design variants: .card[data-variant] marker; default above is
   unchanged, geometry/tracks identical in every identity (paint,
   radius, border and shadow only). Plain chrome and line/text
   kinds keep their transparent surface; blocks carry the design. */
.card{--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-sand:#FFE7CF;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-mint:#E8F7EE;--_v-mint-soft:#BFE0D6;--_v-amber-dark:#E08A00;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;--_v-amber-soft:#FFE3B3;--_v-teal-soft:#C7F0EA;--_v-peach-soft:#FFD9C7;--_v-gold-pale:#FFF3CF;--_v-gold2:#FFE0A1;--_accent:var(--bz-accent,#F0A202)}
.card.dv:focus-visible{outline:3px solid var(--_accent);outline-offset:2px}
.card.dv-loud-bazaar{background:var(--_v-cream);border:2px solid var(--_v-red);border-radius:34px 34px 18px 18px;box-shadow:0 18px 36px color-mix(in srgb,var(--_v-marigold) 42%,transparent)}
.card.dv-loud-bazaar .blk{background:linear-gradient(180deg,var(--_v-gold-soft),var(--_v-mint));border-radius:999px}
.card.dv-loud-bazaar .media{background:linear-gradient(160deg,var(--_accent),var(--_v-marigold) 48%,var(--_v-pink));border-radius:44px 44px 16px 16px}
.card.dv-loud-bazaar .rating .blk{background:linear-gradient(90deg,var(--_v-teal-soft),var(--_v-mint-soft))}
.card.dv-loud-bazaar .price .blk{background:color-mix(in srgb,var(--_v-red) 52%,var(--_v-cream))}
.card.dv-loud-bazaar .cta .blk{background:linear-gradient(120deg,var(--_v-green),var(--_v-green-dark));border-radius:999px}
.card.dv-loud-bazaar .sheen{background:linear-gradient(90deg,transparent 30%,color-mix(in srgb,var(--_v-paper) 72%,transparent) 50%,transparent 70%)}
.card.dv-premium-river{background:color-mix(in srgb,var(--_v-green-dark) 76%,var(--_v-night));border:1px solid color-mix(in srgb,var(--_accent) 48%,transparent);border-radius:8px;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--_accent) 22%,transparent),0 22px 44px color-mix(in srgb,var(--_v-night) 46%,transparent)}
.card.dv-premium-river .blk{background:color-mix(in srgb,var(--_v-cream) 17%,var(--_v-night));border-radius:2px}
.card.dv-premium-river .media{background:linear-gradient(155deg,color-mix(in srgb,var(--_v-green) 62%,var(--_v-night)),var(--_v-night));border-radius:4px;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--_accent) 55%,transparent)}
.card.dv-premium-river .price .blk{background:color-mix(in srgb,var(--_accent) 68%,var(--_v-night))}
.card.dv-premium-river .cta .blk{background:linear-gradient(120deg,var(--_accent),var(--_v-amber-dark));border-radius:2px}
.card.dv-premium-river .sheen{background:linear-gradient(90deg,transparent 30%,color-mix(in srgb,var(--_v-cream) 24%,transparent) 50%,transparent 70%)}
.card.dv-neo-brutal{background:var(--_v-paper);border:3px solid var(--_v-ink);border-radius:0;box-shadow:8px 8px 0 var(--_v-ink)}
.card.dv-neo-brutal .blk{background:color-mix(in srgb,var(--_v-lilac-soft) 62%,var(--_v-paper));border:2px solid var(--_v-ink);border-radius:0}
.card.dv-neo-brutal .media{background:linear-gradient(150deg,var(--_v-blue-soft),var(--_v-green-soft));border:3px solid var(--_v-ink);border-radius:0}
.card.dv-neo-brutal .title .b1{background:var(--_v-yellow)}
.card.dv-neo-brutal .title .b2{background:var(--_v-blue-soft)}
.card.dv-neo-brutal .rating .blk{background:var(--_v-green-soft)}
.card.dv-neo-brutal .price .blk{background:var(--_v-pink-soft)}
.card.dv-neo-brutal .meta .blk{background:var(--_v-amber-soft)}
.card.dv-neo-brutal .pair .blk{background:var(--_v-peach-soft)}
.card.dv-neo-brutal .cta .blk{background:var(--_v-pink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-ink)}
.card.dv-neo-brutal .sheen{background:linear-gradient(90deg,transparent 30%,color-mix(in srgb,var(--_v-paper) 78%,transparent) 50%,transparent 70%)}
.card.dv-rickshaw-art{background:radial-gradient(circle at 50% 0,var(--_v-gold-pale),var(--_v-paper) 72%);border:2px solid color-mix(in srgb,var(--_v-green) 48%,transparent);border-radius:20px;box-shadow:0 16px 34px color-mix(in srgb,var(--_v-green) 24%,transparent)}
.card.dv-rickshaw-art:not([data-chrome="plain"]):not([data-kind="line"]):not([data-kind="text"])::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:14px;z-index:calc(var(--_z-base) + 1);pointer-events:none;background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_v-gold) 26px 52px,var(--_v-red) 52px 78px,var(--_v-green-dark) 78px 104px)}
.card.dv-rickshaw-art .blk{background:linear-gradient(180deg,var(--_v-gold-pale),var(--_v-gold2));border:2px dashed color-mix(in srgb,var(--_v-green) 42%,transparent);border-radius:999px}
.card.dv-rickshaw-art .media{background:radial-gradient(circle at 50% 38%,var(--_v-gold-pale),var(--_v-gold-soft));border:3px dashed var(--_v-green);border-radius:50% 50% 18px 18px}
.card.dv-rickshaw-art .price .blk{background:color-mix(in srgb,var(--_v-red) 46%,var(--_v-gold-pale))}
.card.dv-rickshaw-art .cta .blk{background:linear-gradient(135deg,var(--_v-green),var(--_v-green-dark));border:0;border-radius:13px;box-shadow:0 5px 0 var(--_v-green-dark)}
.card.dv-rickshaw-art .sheen{background:linear-gradient(90deg,transparent 30%,color-mix(in srgb,var(--_v-cream) 74%,transparent) 50%,transparent 70%)}
.card.dv-swiss-grid{background:var(--_v-paper);border:2px solid var(--_v-ink);border-top:8px solid var(--_v-swiss);border-radius:0;box-shadow:none}
.card.dv-swiss-grid .blk{background:color-mix(in srgb,var(--_v-ink) 15%,var(--_v-grey));border-radius:0}
.card.dv-swiss-grid .media{background:linear-gradient(135deg,var(--_v-swiss) 0 20%,var(--_v-grey) 20%);border-radius:0}
.card.dv-swiss-grid .title .blk{border-inline-start:6px solid var(--_v-swiss)}
.card.dv-swiss-grid .price .blk{background:color-mix(in srgb,var(--_v-ink) 72%,var(--_v-grey))}
.card.dv-swiss-grid .cta .blk{background:var(--_v-swiss);border-radius:0}
.card.dv-swiss-grid .sheen{background:linear-gradient(90deg,transparent 30%,color-mix(in srgb,var(--_v-paper) 80%,transparent) 50%,transparent 70%)}
.card.dv-night-market{background:linear-gradient(150deg,var(--_v-night),var(--_v-indigo));border:1px solid color-mix(in srgb,var(--_v-violet) 52%,transparent);border-radius:24px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 34%,transparent),0 22px 48px color-mix(in srgb,var(--_v-magenta) 30%,transparent)}
.card.dv-night-market .blk{background:color-mix(in srgb,var(--_v-violet) 34%,var(--_v-indigo));border-radius:999px}
.card.dv-night-market .media{background:linear-gradient(145deg,var(--_v-violet),var(--_v-magenta));border-radius:20px;box-shadow:0 16px 32px color-mix(in srgb,var(--_v-magenta) 38%,transparent)}
.card.dv-night-market .price .blk{background:color-mix(in srgb,var(--_v-lilac) 72%,var(--_v-indigo))}
.card.dv-night-market .cta .blk{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));border-radius:15px;box-shadow:0 14px 28px color-mix(in srgb,var(--_v-magenta) 38%,transparent)}
.card.dv-night-market .sheen{background:linear-gradient(90deg,transparent 30%,color-mix(in srgb,var(--_v-lilac) 36%,transparent) 50%,transparent 70%)}
.card.dv-deal-machine{background:var(--_v-cream2);border:1px solid var(--_v-sand);border-radius:12px;box-shadow:0 16px 34px color-mix(in srgb,var(--_v-orange) 26%,transparent)}
.card.dv-deal-machine:not([data-chrome="plain"]):not([data-kind="line"]):not([data-kind="text"])::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:10px;z-index:calc(var(--_z-base) + 1);pointer-events:none;background:linear-gradient(90deg,var(--_v-orange-soft),var(--_v-orange))}
.card.dv-deal-machine .blk{background:linear-gradient(160deg,var(--_v-cream2),var(--_v-sand));border-radius:6px}
.card.dv-deal-machine .media{background:linear-gradient(150deg,var(--_v-yellow),var(--_v-orange-soft) 55%,var(--_v-orange));border-radius:12px}
.card.dv-deal-machine .price .blk{background:var(--_v-yellow)}
.card.dv-deal-machine .cta .blk{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));border-radius:9px;box-shadow:0 10px 20px color-mix(in srgb,var(--_v-orange) 34%,transparent)}
.card.dv-deal-machine .sheen{background:linear-gradient(90deg,transparent 30%,color-mix(in srgb,var(--_v-cream2) 78%,transparent) 50%,transparent 70%)}
.card.dv-soft-clay{background:var(--_v-clay-bg);border:1px solid var(--_v-clay-pale);border-radius:32px;box-shadow:0 20px 40px color-mix(in srgb,var(--_v-clay) 22%,transparent)}
.card.dv-soft-clay .blk{background:linear-gradient(150deg,var(--_v-clay-pale),color-mix(in srgb,var(--_v-clay-soft) 58%,var(--_v-cream)));border-radius:999px;box-shadow:inset 0 6px 12px color-mix(in srgb,var(--_v-paper) 62%,transparent),inset 0 -8px 14px color-mix(in srgb,var(--_v-clay) 15%,transparent)}
.card.dv-soft-clay .media{background:linear-gradient(150deg,var(--_v-clay-soft),var(--_v-clay-pale));border-radius:28px;box-shadow:inset 0 10px 20px color-mix(in srgb,var(--_v-paper) 58%,transparent),inset 0 -12px 22px color-mix(in srgb,var(--_v-clay) 18%,transparent)}
.card.dv-soft-clay .price .blk{background:color-mix(in srgb,var(--_v-clay) 58%,var(--_v-clay-pale))}
.card.dv-soft-clay .cta .blk{background:linear-gradient(150deg,var(--_v-clay-ink),color-mix(in srgb,var(--_v-clay-ink) 76%,var(--_v-clay)));border-radius:999px;box-shadow:0 14px 26px color-mix(in srgb,var(--_v-clay-ink) 32%,transparent)}
.card.dv-soft-clay .sheen{background:linear-gradient(90deg,transparent 30%,color-mix(in srgb,var(--_v-paper) 70%,transparent) 50%,transparent 70%)}
.card.dv[data-chrome="plain"]{background:transparent;border:1px solid transparent;box-shadow:none}
.card.dv[data-kind="line"],.card.dv[data-kind="text"]{background:transparent;border:0;box-shadow:none}
@media (prefers-reduced-motion:reduce){.card.dv,.card.dv .blk{transition:none}.card.dv .sheen{animation:none;display:none}}
:host([motion="reduce"]) .card.dv,:host([motion="reduce"]) .card.dv .blk{transition:none}
:host([motion="reduce"]) .card.dv .sheen{animation:none;display:none}
@media (forced-colors:active){
.card.dv{background:Canvas;border-color:CanvasText;box-shadow:none}
.card.dv[data-chrome="plain"],.card.dv[data-kind="line"],.card.dv[data-kind="text"]{background:transparent;border-color:transparent}
.card.dv .blk,.card.dv .row .blk,.card.dv .pair .blk{background:Canvas;border:0;box-shadow:none}
.card.dv .media,.card.dv .cta .blk{background:Canvas;box-shadow:none}
.card.dv-rickshaw-art:not([data-chrome="plain"]):not([data-kind="line"]):not([data-kind="text"])::before,.card.dv-deal-machine:not([data-chrome="plain"]):not([data-kind="line"]):not([data-kind="text"])::before{display:none}
.card.dv .sheen{display:none}
.card.dv:focus-visible{outline:3px solid Highlight;outline-offset:2px}}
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
    const dv = DESIGN_VARIANTS.includes(this.getAttribute("variant"))
      ? this.getAttribute("variant") : null;
    this._root.dataset.variant = dv ?? "default";
    this._root.className = "card" + (dv ? ` dv dv-${dv}` : "");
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
