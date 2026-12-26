/**
 * bz-breadcrumb-trail — breadcrumb path, measurement-driven middle
 * collapse into a counted overflow disclosure. No data defaults:
 * absent items render nothing, invalid items render the error row.
 * Attributes: items (JSON), label, loading, error, retryable,
 * overflow-expanded, locale, numerals, variant (loud-bazaar|
 * premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|
 * deal-machine|soft-clay; absent/unknown=default). Properties
 * mirror them plus strings. Events: bz-breadcrumb-select,
 * bz-breadcrumb-overflow-change, bz-breadcrumb-retry. Item:
 * {id?, label, href?, icon?, current?, disabled?, disabledReason?};
 * last item is current unless marked otherwise.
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
// Icon subset: canonical manifest keys, hash-checked in CI. Do not edit
// path data here; change the manifest and re-copy.
const ICONS = Object.freeze({
  "chevron-right": '<path d="M9.5 6l6 6-6 6"/>',
  "error-cross": '<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
  "home": '<path d="M4.2 11.2L12 4l7.8 7.2"/><path d="M6.2 9.6V18a2 2 0 0 0 2 2h7.6a2 2 0 0 0 2-2V9.6"/><path d="M9.8 20v-4.8a2.2 2.2 0 0 1 4.4 0V20"/>',
  "list": '<path d="M9.5 6.5H20M9.5 12h10.5M9.5 17.5H20"/><circle cx="5.5" cy="6.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="5.5" cy="12" r="1.3" fill="currentColor" stroke="none"/><circle cx="5.5" cy="17.5" r="1.3" fill="currentColor" stroke="none"/>',
});
const ICON_FLIP = Object.freeze(new Set(["chevron-right", "list"]));
function icon(key) {
  const flip = ICON_FLIP.has(key) ? " data-flip" : "";
  return `<svg class="bz-icon" viewBox="0 0 24 24" width="16" height="16"`
    + ` fill="none" stroke="currentColor" stroke-width="1.8"`
    + ` stroke-linecap="round" stroke-linejoin="round"`
    + ` aria-hidden="true" focusable="false"${flip}>${ICONS[key]}</svg>`;
}
/* bz-strings:begin */
const STRINGS = {
  en: { "breadcrumb.nav.name": "Breadcrumb",
    "breadcrumb.overflow.name.one": "Show {count} hidden breadcrumb level",
    "breadcrumb.overflow.name.other": "Show {count} hidden breadcrumb levels",
    "breadcrumb.error": "Breadcrumb unavailable",
    "breadcrumb.retry": "Try again",
    "breadcrumb.disabled.name": "{label}, unavailable: {reason}" },
  bn: { "breadcrumb.nav.name": "ব্রেডক্রাম্ব",
    "breadcrumb.overflow.name.one": "লুকানো {count}টি ব্রেডক্রাম্ব স্তর দেখান",
    "breadcrumb.overflow.name.other": "লুকানো {count}টি ব্রেডক্রাম্ব স্তর দেখান",
    "breadcrumb.error": "ব্রেডক্রাম্ব পাওয়া যাচ্ছে না",
    "breadcrumb.retry": "আবার চেষ্টা করুন",
    "breadcrumb.disabled.name": "{label}, অনুপলব্ধ: {reason}" },
};
/* bz-strings:end */
// Bangla above is draft, speaker-review-required: until review is
// recorded it never renders; labelled English fallback shows instead.
const BN_REVIEWED = false;
/* bz.overlay-stack.v1: canonical overlay registry, copy verbatim. */
const bzStack=()=>{const k=Symbol.for("bz.overlay-stack.v1");
 return globalThis[k]??={entries:[],subscribers:new Set(),lock:null}};
const bzNotify=s=>{for(const f of[...s.subscribers])f()};
const bzRegister=e=>{const s=bzStack(),d=document.documentElement,b=document.body;
 if(!s.entries.length){s.lock=[d.style.overflow,b.style.overflow,b.style.paddingInlineEnd];
  const w=innerWidth-d.clientWidth;d.style.overflow=b.style.overflow="hidden";
  if(w>0)b.style.paddingInlineEnd=w+"px"}
 s.entries.push(e);bzNotify(s)};
const bzRemove=id=>{const s=bzStack(),i=s.entries.findIndex(e=>e.id===id);
 if(i<0)return;s.entries.splice(i,1);
 if(!s.entries.length&&s.lock){document.documentElement.style.overflow=s.lock[0];
  document.body.style.overflow=s.lock[1];document.body.style.paddingInlineEnd=s.lock[2];
  s.lock=null}bzNotify(s)};
/* /bz.overlay-stack.v1 */
const CSS = `
:host{--_surface:var(--bz-surface,#FFFDF7);--_surface-muted:var(--bz-surface-muted,#F0E7D3);--_surface-inset:var(--bz-surface-inset,#EAE0C9);--_surface-overlay:var(--bz-surface-overlay,#FFFFFF);--_text:var(--bz-text,#1D2A23);--_text-muted:var(--bz-text-muted,#4C5A50);--_border:var(--bz-border,#D9CFB8);--_border-strong:var(--bz-border-strong,#776F5C);--_primary-soft:var(--bz-primary-soft,#DCEEE9);--_primary-text:var(--bz-primary-text,#06444A);--_danger-text:var(--bz-danger-text,#9C1F18);--_focus-ring:var(--bz-focus-ring,#063F4A);--_focus-inner:var(--bz-focus-inner,#FFFFFF);--_shadow-3:var(--bz-shadow-3,0 4px 8px rgb(23 32 28 / 0.08),0 12px 32px rgb(23 32 28 / 0.14));--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto);--_sp-2:var(--bz-space-2,0.25rem);--_sp-8:var(--bz-space-8,1.5rem);--_ease-standard:var(--bz-ease-standard,cubic-bezier(0.4, 0, 0.2, 1));--_sp-3:var(--bz-space-3,0.375rem);--_sp-4:var(--bz-space-4,0.5rem);--_sp-5:var(--bz-space-5,0.75rem);--_radius-xs:var(--bz-radius-xs,4px);--_radius-sm:var(--bz-radius-sm,8px);--_radius-lg:var(--bz-radius-lg,16px);--_radius-pill:var(--bz-radius-pill,999px);--_control-h-min:var(--bz-control-h-min,max(44px,2.75rem));--_duration-1:var(--bz-duration-1,120ms);--_duration-2:var(--bz-duration-2,180ms);--_ease-enter:var(--bz-ease-enter,cubic-bezier(0.2,0,0,1));--_z-popover:var(--bz-z-popover,200);display:block;position:relative;color-scheme:light;color:var(--_text);font-family:var(--_font),"Noto Sans Bengali","Hind Siliguri","Noto Sans",Arial,sans-serif;letter-spacing:0;text-size-adjust:100%}
@media(prefers-color-scheme:dark){:host{--_surface:var(--bz-surface,#1E1C1A);--_surface-muted:var(--bz-surface-muted,#272421);--_surface-inset:var(--bz-surface-inset,#0F0E0C);--_surface-overlay:var(--bz-surface-overlay,#373431);--_text:var(--bz-text,#F7ECDE);--_text-muted:var(--bz-text-muted,#CDBFAC);--_border:var(--bz-border,#4B463F);--_border-strong:var(--bz-border-strong,#958A7A);--_primary-soft:var(--bz-primary-soft,#1E3438);--_primary-text:var(--bz-primary-text,#41CBEB);--_danger-text:var(--bz-danger-text,#FF8E80);--_focus-ring:var(--bz-focus-ring,#A2D8FF);--_focus-inner:var(--bz-focus-inner,#0D1114);--_shadow-3:var(--bz-shadow-3,0 8px 24px rgb(0 0 0 / 0.55),inset 0 1px 0 rgb(255 255 255 / 0.06));color-scheme:dark}}
:host([theme="dark"]){--_surface:#1E1C1A;--_surface-muted:#272421;--_surface-inset:#0F0E0C;--_surface-overlay:#373431;--_text:#F7ECDE;--_text-muted:#CDBFAC;--_border:#4B463F;--_border-strong:#958A7A;--_primary-soft:#1E3438;--_primary-text:#41CBEB;--_danger-text:#FF8E80;--_focus-ring:#A2D8FF;--_focus-inner:#0D1114;--_shadow-3:0 8px 24px rgb(0 0 0 / 0.55),inset 0 1px 0 rgb(255 255 255 / 0.06);color-scheme:dark}
:host([theme="light"]){--_surface:#FFFDF7;--_surface-muted:#F0E7D3;--_surface-inset:#EAE0C9;--_surface-overlay:#FFFFFF;--_text:#1D2A23;--_text-muted:#4C5A50;--_border:#D9CFB8;--_border-strong:#776F5C;--_primary-soft:#DCEEE9;--_primary-text:#06444A;--_danger-text:#9C1F18;--_focus-ring:#063F4A;--_focus-inner:#FFFFFF;--_shadow-3:0 4px 8px rgb(23 32 28 / 0.08),0 12px 32px rgb(23 32 28 / 0.14);color-scheme:light}
@media(prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
:host([motion="reduce"]) *{transition:none!important;animation:none!important}
*{box-sizing:border-box}[hidden]{display:none!important}
nav{font-size:0.875rem;line-height:1.5}nav:lang(bn){line-height:1.65}
ol{list-style:none;margin:0;padding:0;display:flex;flex-wrap:nowrap;align-items:center;min-block-size:var(--_control-h-min)}
li{display:inline-flex;align-items:center;min-inline-size:0;position:relative;flex:0 1 auto}
li.f{flex-shrink:2}li.m{flex-shrink:4}li.p{flex-shrink:3}li.c{flex-shrink:1}li.t{flex:none}
.crumb,.trig,.retry{display:inline-flex;align-items:center;gap:var(--_sp-4);min-block-size:var(--_control-h-min);min-inline-size:0;max-inline-size:220px;padding-block:var(--_sp-2);padding-inline:var(--_sp-4);border:0;border-radius:var(--_radius-sm);background:none;color:var(--_primary-text);font:inherit;text-decoration:none;cursor:pointer;transition:background-color var(--_duration-1) var(--_ease-standard)}
a.crumb:hover,.retry:hover{background:var(--_primary-soft);text-decoration:underline;text-underline-offset:3px}
a.crumb:active{background:var(--_surface-inset)}
:focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner);text-decoration:underline;text-underline-offset:3px}
@media(prefers-contrast:more){:focus-visible{outline:4px solid var(--_focus-ring);outline-offset:2px}}
.trig:focus-visible{text-decoration:none;outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.lab{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-inline-size:0;unicode-bidi:isolate}
.current{color:var(--_text);font-weight:600;cursor:default;max-inline-size:280px}
.plain{color:var(--_text-muted);cursor:default}
.dis{color:var(--_text-muted);background:var(--_surface-muted);cursor:not-allowed}
.why{display:none}
.sep{display:inline-flex;flex:none;margin-inline:var(--_sp-2);color:var(--_text-muted)}
li.last .sep,.panel .sep{display:none}
.bz-icon{flex:none;display:block}
.bz-icon[data-flip]:dir(rtl){transform:scaleX(-1)}
.trig{gap:var(--_sp-3);min-inline-size:44px;justify-content:center;border:1px solid var(--_border-strong);border-radius:var(--_radius-pill);background:var(--_surface);font-weight:600;font-variant-numeric:tabular-nums}
.trig:hover,.trig[aria-expanded="true"]{background:var(--_primary-soft)}
.panel{position:absolute;inset-block-start:calc(100% + var(--_sp-2));inset-inline-start:0;z-index:var(--_z-popover);min-inline-size:240px;max-inline-size:320px;max-block-size:min(60dvh,384px);overflow:auto;overscroll-behavior:contain;list-style:none;margin:0;padding:var(--_sp-2);background:var(--_surface-overlay);border:1px solid var(--_border);border-radius:var(--_radius-lg);box-shadow:var(--_shadow-3);animation:bz-in var(--_duration-2) var(--_ease-enter)}
@keyframes bz-in{from{opacity:0;transform:translateY(4px) scale(0.98)}}
.panel li{display:block}
.panel .crumb{display:flex;max-inline-size:none;padding-inline:var(--_sp-5);text-align:start}
.panel .lab{white-space:normal}
.panel .dis{flex-wrap:wrap}
.panel .why{display:block;flex-basis:100%;color:var(--_text-muted)}
ol.wrap li.c{align-items:flex-start;flex-shrink:5}
ol.wrap .current .lab{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.skel{display:flex;align-items:center;gap:var(--_sp-8);min-block-size:var(--_control-h-min)}
.bar{block-size:14px;border-radius:var(--_radius-xs);background:var(--_surface-inset);flex:none}
.err{display:flex;align-items:center;gap:var(--_sp-4);min-block-size:var(--_control-h-min);flex-wrap:wrap}
.err .bz-icon{color:var(--_danger-text)}
@media(forced-colors:active){
a.crumb{color:LinkText;text-decoration:underline}
.current,.plain,.sep,.err{color:CanvasText}
.dis{color:GrayText;background:Canvas}
.trig{background:ButtonFace;color:ButtonText;border:1px solid ButtonBorder}
.trig[aria-expanded="true"]{outline:2px solid Highlight;outline-offset:2px}
.panel{background:Canvas;border:2px solid CanvasText;box-shadow:none}
.panel a.crumb:hover{background:Highlight;color:HighlightText}
.panel a.crumb:focus-visible{background:Highlight;color:HighlightText;outline:3px solid Highlight;outline-offset:-3px}
.bar{background:Canvas;border:1px dashed GrayText}
:focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
/* Design variants: nav[data-variant] marker; default above
   unchanged. Chrome only; no slotted content in this component. */
nav{--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-sand:#FFD9B8;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-mint:#E8F7EE;--_v-rose:#FDE8EC;--_v-mint-soft:#BFE0D6;--_v-amber-dark:#E08A00;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;--_v-amber-soft:#FFE3B3;--_v-teal-soft:#C7F0EA;--_v-peach-soft:#FFD9C7;--_v-gold-pale:#FFF3CF;--_v-gold2:#FFE0A1;--_v-marigold-soft:#F7C65C;--_v-clay-sand:#FFE3CF;--_v-clay-sand2:#FFE7CF;--_accent:var(--bz-accent,#F0A202)}
nav.dv{position:relative;padding:var(--_sp-3) var(--_sp-4);border-radius:20px;box-shadow:0 18px 38px color-mix(in srgb,var(--_v-ink) 24%,transparent)}
nav.dv .crumb,nav.dv .trig,nav.dv .retry{font-weight:700;transition:transform var(--_duration-1) var(--_ease-standard),opacity var(--_duration-1) var(--_ease-standard)}
nav.dv a.crumb:active,nav.dv .trig:active,nav.dv .retry:active{transform:translateY(1px)}
nav.dv :focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
nav.dv .sep{font-weight:900}
nav.dv .panel{padding:var(--_sp-3)}
nav.dv .err{font-weight:700}
nav.dv-loud-bazaar{--_surface:var(--_v-paper);--_surface-muted:var(--_v-gold-soft);--_surface-inset:var(--_v-marigold-soft);--_surface-overlay:var(--_v-cream);--_text:var(--_v-ink);--_text-muted:color-mix(in srgb,var(--_v-ink) 68%,var(--_v-cream));--_border:var(--_v-marigold);--_border-strong:var(--_v-amber-dark);--_primary-soft:var(--_v-mint-soft);--_primary-text:var(--_v-green-dark);--_danger-text:var(--_v-red);--_focus-ring:var(--_v-red);--_focus-inner:var(--_v-paper);background:var(--_v-cream);color:var(--_v-ink);border:2px solid var(--_v-green-dark);border-radius:34px 34px 18px 18px;box-shadow:inset 0 6px 0 var(--_v-marigold),0 18px 36px color-mix(in srgb,var(--_v-marigold) 42%,transparent)}
nav.dv-loud-bazaar .crumb{background:var(--_v-mint-soft);border:2px solid color-mix(in srgb,var(--_v-green) 34%,transparent);border-radius:999px 999px 12px 12px;color:var(--_v-green-dark)}
nav.dv-loud-bazaar a.crumb:hover{background:var(--_v-gold-soft);color:var(--_v-red)}
nav.dv-loud-bazaar .current{background:linear-gradient(135deg,var(--_accent),var(--_v-amber-dark));border-color:var(--_v-red);color:var(--_v-ink);font-weight:900;letter-spacing:.02em;text-transform:uppercase;box-shadow:0 10px 20px color-mix(in srgb,var(--_v-marigold) 45%,transparent)}
nav.dv-loud-bazaar .sep{color:var(--_v-red)}
nav.dv-loud-bazaar .trig,nav.dv-loud-bazaar .retry{background:var(--_v-gold);border:2px solid var(--_v-green-dark);color:var(--_v-red);font-weight:900}
nav.dv-loud-bazaar .panel{background:var(--_v-cream);border:2px solid var(--_v-marigold);border-radius:28px 28px 16px 16px}
nav.dv-loud-bazaar .bar{background:var(--_v-gold-soft)}
nav.dv-premium-river{--_surface:color-mix(in srgb,var(--_v-green-dark) 58%,var(--_v-night));--_surface-muted:color-mix(in srgb,var(--_v-green-dark) 74%,var(--_v-night));--_surface-inset:var(--_v-night);--_surface-overlay:color-mix(in srgb,var(--_v-green-dark) 66%,var(--_v-night));--_text:var(--_v-cream);--_text-muted:color-mix(in srgb,var(--_v-cream) 72%,var(--_v-green-dark));--_border:color-mix(in srgb,var(--_accent) 38%,transparent);--_border-strong:var(--_accent);--_primary-soft:color-mix(in srgb,var(--_v-cream) 10%,transparent);--_primary-text:var(--_accent);--_danger-text:var(--_v-pink-soft);--_focus-ring:var(--_accent);--_focus-inner:var(--_v-night);background:color-mix(in srgb,var(--_v-green-dark) 72%,var(--_v-night));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_accent) 44%,transparent);border-radius:8px;box-shadow:0 20px 42px color-mix(in srgb,var(--_v-night) 52%,transparent)}
nav.dv-premium-river .crumb,nav.dv-premium-river .retry{font-family:serif;font-size:1rem;font-weight:400;letter-spacing:.03em;border-radius:0;color:var(--_v-cream)}
nav.dv-premium-river a.crumb:hover{background:color-mix(in srgb,var(--_v-cream) 8%,transparent);color:var(--_accent);text-decoration-color:var(--_accent)}
nav.dv-premium-river .current{color:var(--_accent);font-size:1.0625rem;letter-spacing:.14em;text-transform:uppercase;box-shadow:inset 0 -2px 0 var(--_accent)}
nav.dv-premium-river .plain,nav.dv-premium-river .dis{color:color-mix(in srgb,var(--_v-cream) 66%,var(--_v-green-dark))}
nav.dv-premium-river .sep{color:var(--_accent)}
nav.dv-premium-river .trig{background:transparent;border:1px solid color-mix(in srgb,var(--_accent) 55%,transparent);border-radius:50%;color:var(--_v-gold2)}
nav.dv-premium-river .retry{border:1px solid color-mix(in srgb,var(--_accent) 55%,transparent);color:var(--_accent);letter-spacing:.13em;text-transform:uppercase;font-size:.8125rem}
nav.dv-premium-river .panel{background:color-mix(in srgb,var(--_v-green-dark) 62%,var(--_v-night));border:1px solid color-mix(in srgb,var(--_v-gold2) 42%,transparent);border-radius:8px}
nav.dv-premium-river .bar{background:color-mix(in srgb,var(--_v-cream) 16%,transparent)}
nav.dv-neo-brutal{--_surface:var(--_v-paper);--_surface-muted:var(--_v-grey);--_surface-inset:var(--_v-grey);--_surface-overlay:var(--_v-paper);--_text:var(--_v-ink);--_text-muted:color-mix(in srgb,var(--_v-ink) 72%,var(--_v-paper));--_border:var(--_v-ink);--_border-strong:var(--_v-ink);--_primary-soft:var(--_v-yellow);--_primary-text:var(--_v-ink);--_danger-text:var(--_v-red);--_focus-ring:var(--_v-ink);--_focus-inner:var(--_v-yellow);background:var(--_v-paper);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:8px 8px 0 var(--_v-ink)}
nav.dv-neo-brutal .crumb,nav.dv-neo-brutal .retry{background:var(--_v-yellow);border:2px solid var(--_v-ink);border-radius:0;box-shadow:3px 3px 0 var(--_v-ink);color:var(--_v-ink);font-size:.75rem;font-weight:900;letter-spacing:.06em;text-transform:uppercase}
nav.dv-neo-brutal li:nth-child(2) .crumb{background:var(--_v-blue-soft)}
nav.dv-neo-brutal li:nth-child(3) .crumb{background:var(--_v-green-soft)}
nav.dv-neo-brutal li:nth-child(4) .crumb{background:var(--_v-pink-soft)}
nav.dv-neo-brutal li:nth-child(5) .crumb{background:var(--_v-lilac-soft)}
nav.dv-neo-brutal li:nth-child(6) .crumb{background:var(--_v-amber-soft)}
nav.dv-neo-brutal li:nth-child(7) .crumb{background:var(--_v-teal-soft)}
nav.dv-neo-brutal li:nth-child(8) .crumb{background:var(--_v-peach-soft)}
nav.dv-neo-brutal a.crumb:hover{background:var(--_v-yellow)}
nav.dv-neo-brutal li:nth-child(n) .current{background:var(--_v-pink);color:var(--_v-cream);transform:rotate(-2deg)}
nav.dv-neo-brutal li:nth-child(n) .dis{background:var(--_v-grey)}
nav.dv-neo-brutal .sep{color:var(--_v-ink)}
nav.dv-neo-brutal .trig{background:var(--_v-pink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-ink);color:var(--_v-cream)}
nav.dv-neo-brutal .retry{background:var(--_v-pink);color:var(--_v-cream)}
nav.dv-neo-brutal .panel{background:var(--_v-paper);border:3px solid var(--_v-ink);border-radius:0;box-shadow:8px 8px 0 var(--_v-ink)}
nav.dv-neo-brutal .bar{background:var(--_v-pink-soft);border-radius:0}
nav.dv-rickshaw-art{--_surface:var(--_v-paper);--_surface-muted:var(--_v-mint);--_surface-inset:var(--_v-gold-soft);--_surface-overlay:var(--_v-paper);--_text:var(--_v-ink);--_text-muted:color-mix(in srgb,var(--_v-green-dark) 72%,var(--_v-paper));--_border:color-mix(in srgb,var(--_v-green) 45%,transparent);--_border-strong:var(--_v-green);--_primary-soft:var(--_v-mint);--_primary-text:var(--_v-green-dark);--_danger-text:var(--_v-red);--_focus-ring:var(--_v-green-dark);--_focus-inner:var(--_v-paper);background:var(--_v-paper);color:var(--_v-ink);border:2px solid color-mix(in srgb,var(--_v-green) 45%,transparent);border-radius:20px;padding-block-start:calc(var(--_sp-5) + var(--_sp-4))}
nav.dv-rickshaw-art::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:14px;border-radius:18px 18px 0 0;background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_v-green-dark) 78px 104px)}
nav.dv-rickshaw-art .crumb{background:radial-gradient(circle at 50% 38%,var(--_v-gold-pale),var(--_v-gold2));border:2px dashed color-mix(in srgb,var(--_v-green) 52%,transparent);border-radius:999px;color:var(--_v-green-dark)}
nav.dv-rickshaw-art a.crumb:hover{background:var(--_v-mint);color:var(--_v-red)}
nav.dv-rickshaw-art .current{background:var(--_v-red);border:2px dashed var(--_v-gold);color:var(--_v-cream);font-weight:900;box-shadow:0 12px 24px color-mix(in srgb,var(--_v-red) 34%,transparent)}
nav.dv-rickshaw-art .dis{background:var(--_v-mint)}
nav.dv-rickshaw-art .sep{color:var(--_v-red)}
nav.dv-rickshaw-art .trig,nav.dv-rickshaw-art .retry{background:var(--_v-green);border:2px dashed var(--_v-gold);color:var(--_v-cream);font-weight:900}
nav.dv-rickshaw-art .retry{border-radius:13px;box-shadow:0 5px 0 var(--_v-green-dark)}
nav.dv-rickshaw-art .panel{background:var(--_v-paper);border:3px dashed color-mix(in srgb,var(--_v-red) 45%,transparent);border-radius:18px}
nav.dv-rickshaw-art .bar{background:var(--_v-gold-soft)}
nav.dv-swiss-grid{--_surface:var(--_v-paper);--_surface-muted:var(--_v-grey);--_surface-inset:var(--_v-grey);--_surface-overlay:var(--_v-paper);--_text:var(--_v-ink);--_text-muted:color-mix(in srgb,var(--_v-ink) 70%,var(--_v-paper));--_border:var(--_v-ink);--_border-strong:var(--_v-ink);--_primary-soft:var(--_v-grey);--_primary-text:var(--_v-ink);--_danger-text:var(--_v-swiss);--_focus-ring:var(--_v-swiss);--_focus-inner:var(--_v-paper);background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-top:8px solid var(--_v-swiss);border-radius:0;box-shadow:none}
nav.dv-swiss-grid .crumb,nav.dv-swiss-grid .retry{border-radius:0;color:var(--_v-ink);font-size:.75rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;box-shadow:inset 3px 0 0 var(--_v-grey)}
nav.dv-swiss-grid a.crumb:hover{background:var(--_v-grey);color:var(--_v-swiss)}
nav.dv-swiss-grid .current{background:var(--_v-ink);color:var(--_v-paper);box-shadow:inset 0 -4px 0 var(--_v-swiss)}
nav.dv-swiss-grid .sep{color:var(--_v-swiss)}
nav.dv-swiss-grid .trig{background:var(--_v-swiss);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-cream)}
nav.dv-swiss-grid .retry{background:var(--_v-swiss);color:var(--_v-cream);box-shadow:none}
nav.dv-swiss-grid .panel{background:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:0;box-shadow:6px 6px 0 var(--_v-grey)}
nav.dv-swiss-grid .bar{background:color-mix(in srgb,var(--_v-ink) 16%,var(--_v-grey));border-radius:0}
nav.dv-night-market{--_surface:var(--_v-indigo);--_surface-muted:var(--_v-indigo);--_surface-inset:var(--_v-night);--_surface-overlay:var(--_v-indigo);--_text:var(--_v-cream);--_text-muted:color-mix(in srgb,var(--_v-cream) 68%,var(--_v-violet));--_border:color-mix(in srgb,var(--_v-violet) 48%,transparent);--_border-strong:var(--_v-violet);--_primary-soft:color-mix(in srgb,var(--_v-violet) 30%,transparent);--_primary-text:var(--_v-lilac);--_danger-text:var(--_v-pink-soft);--_focus-ring:var(--_v-lilac);--_focus-inner:var(--_v-night);background:linear-gradient(150deg,var(--_v-night),var(--_v-indigo));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 48%,transparent);border-radius:24px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 36%,transparent),0 22px 48px color-mix(in srgb,var(--_v-magenta) 30%,transparent)}
nav.dv-night-market .crumb{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_v-cream) 16%,transparent);border-radius:14px;color:var(--_v-cream)}
nav.dv-night-market a.crumb:hover{background:color-mix(in srgb,var(--_v-violet) 28%,transparent);color:var(--_v-lilac)}
nav.dv-night-market .current{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));border-color:transparent;color:var(--_v-cream);font-weight:900;box-shadow:0 0 18px color-mix(in srgb,var(--_v-magenta) 52%,transparent),0 14px 28px color-mix(in srgb,var(--_v-magenta) 38%,transparent)}
nav.dv-night-market .plain,nav.dv-night-market .dis{color:color-mix(in srgb,var(--_v-cream) 66%,var(--_v-violet))}
nav.dv-night-market .sep{color:var(--_v-lilac)}
nav.dv-night-market .trig{background:color-mix(in srgb,var(--_v-cream) 9%,transparent);border:1px solid color-mix(in srgb,var(--_v-violet) 58%,transparent);border-radius:12px;color:var(--_v-lilac)}
nav.dv-night-market .retry{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));border-radius:14px;color:var(--_v-cream);font-weight:900}
nav.dv-night-market .panel{background:linear-gradient(160deg,var(--_v-indigo),var(--_v-night));border:1px solid color-mix(in srgb,var(--_v-violet) 48%,transparent);border-radius:16px}
nav.dv-night-market .bar{background:color-mix(in srgb,var(--_v-violet) 36%,var(--_v-indigo))}
nav.dv-deal-machine{--_surface:var(--_v-paper);--_surface-muted:var(--_v-rose);--_surface-inset:var(--_v-sand);--_surface-overlay:var(--_v-cream2);--_text:var(--_v-ink);--_text-muted:color-mix(in srgb,var(--_v-ink) 70%,var(--_v-orange));--_border:var(--_v-sand);--_border-strong:var(--_v-orange);--_primary-soft:var(--_v-sand);--_primary-text:var(--_v-orange);--_danger-text:var(--_v-red);--_focus-ring:var(--_v-orange);--_focus-inner:var(--_v-paper);background:var(--_v-cream2);color:var(--_v-ink);border:1px solid var(--_v-sand);border-radius:12px;padding:var(--_sp-2) var(--_sp-3);box-shadow:inset 0 4px 0 var(--_v-orange),0 16px 34px color-mix(in srgb,var(--_v-orange) 26%,transparent)}
nav.dv-deal-machine .crumb,nav.dv-deal-machine .retry{background:var(--_v-paper);border:2px solid var(--_v-orange);border-radius:9px;color:var(--_v-ink);font-size:.8125rem;font-weight:900;font-style:italic;letter-spacing:.03em;text-transform:uppercase;padding-inline:var(--_sp-3)}
nav.dv-deal-machine a.crumb:hover{background:var(--_v-sand);color:var(--_v-orange)}
nav.dv-deal-machine .current{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));border-color:transparent;color:var(--_v-cream);box-shadow:0 10px 20px color-mix(in srgb,var(--_v-orange) 36%,transparent)}
nav.dv-deal-machine .dis{background:var(--_v-rose)}
nav.dv-deal-machine .sep{color:var(--_v-orange);margin-inline:var(--_sp-2)}
nav.dv-deal-machine .trig{background:var(--_v-yellow);border:2px solid var(--_v-orange);border-radius:9px;color:var(--_v-ink);font-weight:900}
nav.dv-deal-machine .retry{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));border-color:transparent;color:var(--_v-cream)}
nav.dv-deal-machine .panel{background:var(--_v-cream2);border:1px solid var(--_v-sand);border-radius:12px}
nav.dv-deal-machine .bar{background:var(--_v-sand)}
nav.dv-soft-clay{--_surface:var(--_v-paper);--_surface-muted:var(--_v-clay-sand);--_surface-inset:var(--_v-clay-pale);--_surface-overlay:var(--_v-clay-bg);--_text:var(--_v-clay-ink);--_text-muted:color-mix(in srgb,var(--_v-clay-ink) 70%,var(--_v-clay-bg));--_border:var(--_v-clay-pale);--_border-strong:var(--_v-clay-soft);--_primary-soft:var(--_v-clay-pale);--_primary-text:var(--_v-clay);--_danger-text:var(--_v-red);--_focus-ring:var(--_v-clay);--_focus-inner:var(--_v-paper);background:var(--_v-clay-bg);color:var(--_v-clay-ink);border:1px solid var(--_v-clay-pale);border-radius:32px;box-shadow:0 20px 40px color-mix(in srgb,var(--_v-clay) 22%,transparent)}
nav.dv-soft-clay .crumb{background:linear-gradient(150deg,var(--_v-paper),var(--_v-clay-pale));border-radius:999px;color:var(--_v-clay-ink);box-shadow:inset 0 6px 12px color-mix(in srgb,var(--_v-cream) 62%,transparent),inset 0 -8px 14px color-mix(in srgb,var(--_v-clay) 14%,transparent)}
nav.dv-soft-clay a.crumb:hover{background:var(--_v-clay-sand2);color:var(--_v-clay)}
nav.dv-soft-clay .current{background:linear-gradient(150deg,var(--_v-clay-ink),color-mix(in srgb,var(--_v-clay-ink) 78%,var(--_v-clay)));color:var(--_v-clay-bg);font-weight:900;box-shadow:0 14px 26px color-mix(in srgb,var(--_v-clay-ink) 32%,transparent)}
nav.dv-soft-clay .dis{background:var(--_v-clay-sand)}
nav.dv-soft-clay .sep{color:var(--_v-clay-soft)}
nav.dv-soft-clay .trig{background:var(--_v-cream);border:1px solid var(--_v-clay-pale);border-radius:50%;color:var(--_v-clay);box-shadow:0 8px 18px color-mix(in srgb,var(--_v-clay) 24%,transparent)}
nav.dv-soft-clay .retry{background:var(--_v-clay-ink);border-radius:999px;color:var(--_v-clay-bg);font-weight:900}
nav.dv-soft-clay .panel{background:var(--_v-clay-bg);border:1px solid var(--_v-clay-pale);border-radius:24px}
nav.dv-soft-clay .bar{background:var(--_v-clay-pale)}
@media(prefers-reduced-motion:reduce){nav.dv .crumb,nav.dv .trig,nav.dv .retry{transition:none}}
:host([motion="reduce"]) nav.dv .crumb,:host([motion="reduce"]) nav.dv .trig,:host([motion="reduce"]) nav.dv .retry{transition:none}
@media(forced-colors:active){nav.dv,nav.dv .crumb,nav.dv .current,nav.dv .plain,nav.dv .dis,nav.dv .panel,nav.dv .err{background:Canvas;color:CanvasText;border-color:CanvasText;box-shadow:none}nav.dv::before{display:none}nav.dv a.crumb{color:LinkText}nav.dv .sep{color:CanvasText}nav.dv .trig,nav.dv .retry{background:ButtonFace;color:ButtonText;border:1px solid ButtonBorder;box-shadow:none}nav.dv .bar{background:Canvas;border:1px dashed GrayText}nav.dv :focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
`;
let uid = 0;
const DESIGN_VARIANTS = ["loud-bazaar", "premium-river", "neo-brutal",
  "rickshaw-art", "swiss-grid", "night-market", "deal-machine", "soft-clay"];
const PROPS = ["items", "label", "loading", "error", "retryable",
  "overflowExpanded", "locale", "numerals", "theme", "motion", "strings",
  "variant"];
function hrefOk(h) {
  if (typeof h !== "string" || !h.trim() || /[\s\u0000-\u001f\u007f]/.test(h)) return false;
  const v = h.trim();
  if (v.startsWith("//")) return false;
  const m = /^([a-z][a-z0-9+.-]*):/i.exec(v);
  return !m || /^https?$/i.test(m[1]);
}
class BzBreadcrumbTrail extends HTMLElement {
  static get observedAttributes() {
    return ["items", "label", "loading", "error", "retryable",
      "overflow-expanded", "locale", "numerals", "theme", "motion", "variant"];
  }
  constructor() {
    super(); this.attachShadow({ mode: "open" });
    this._raw = undefined; this._parsed = { kind: "empty", items: [] };
    this._strings = null; this._lis = new Map(); this._hidden = [];
    this._expanded = false; this._hostExp = false; this._controlled = false;
    this._refl = false; this._nat = []; this._raf = 0; this._uid = ++uid;
    this._requested = null; this._pre = {};
    for (const p of PROPS) if (Object.hasOwn(this, p)) {
      this._pre[p] = this[p]; delete this[p];
    }
    const style = document.createElement("style");
    style.textContent = CSS; this.shadowRoot.append(style);
    this.shadowRoot.addEventListener("click", (e) => this._click(e));
    this.shadowRoot.addEventListener("keydown", (e) => this._key(e));
    this.shadowRoot.addEventListener("focusout", (e) => {
      if (this._open() && !e.composedPath().includes(this)) this._setOpen(false, true);
    });
    this._outside = (e) => {
      if (this._open() && !e.composedPath().includes(this)) this._setOpen(false, true);
    };
  }
  connectedCallback() {
    if (this.hasAttribute("overflow-expanded")) {
      this._controlled = true; this._hostExp = true;
    }
    for (const p of PROPS) if (p in this._pre) this[p] = this._pre[p];
    this._pre = {};
    if (this._raw === undefined && this.hasAttribute("items"))
      this._setRaw(this._attrItems());
    this._render();
    if (window.ResizeObserver) {
      this._ro = new ResizeObserver(() => {
        cancelAnimationFrame(this._raf);
        this._raf = requestAnimationFrame(() => this._layout(false));
      });
      this._ro.observe(this);
    }
  }
  disconnectedCallback() {
    this._ro?.disconnect(); cancelAnimationFrame(this._raf);
    document.removeEventListener("pointerdown", this._outside, true);
  }
  attributeChangedCallback(name, _old, value) {
    if (!this.isConnected || this._refl) return;
    if (name === "items") { this._setRaw(this._attrItems()); this._closeSilent(); }
    if (name === "overflow-expanded") {
      this._requested = null;
      if (value === null) { this._expanded = this._hostExp; this._controlled = false; }
      else { this._controlled = true; this._hostExp = true; }
    }
    this._render();
  }
  _attrItems() {
    const v = this.getAttribute("items");
    if (v === null || !v.trim()) return null;
    try { return JSON.parse(v); } catch { return { invalid: true }; }
  }
  _setRaw(v) { this._raw = v; this._parsed = this._parse(v); this._hidden = []; }
  _parse(raw) {
    if (raw === null || raw === undefined) return { kind: "empty", items: [] };
    if (!Array.isArray(raw) || raw.length > 64) return { kind: "invalid", items: [] };
    if (!raw.length) return { kind: "empty", items: [] };
    const ids = new Set(), items = []; let currents = 0;
    for (let i = 0; i < raw.length; i++) {
      const it = raw[i];
      if (!it || typeof it !== "object" || typeof it.label !== "string"
        || !it.label.trim()) return { kind: "invalid", items: [] };
      if (it.id !== undefined && (typeof it.id !== "string" || !it.id
        || ids.has(it.id))) return { kind: "invalid", items: [] };
      if (it.id !== undefined) ids.add(it.id);
      if (it.current === true) {
        currents++;
        if (i !== raw.length - 1) return { kind: "invalid", items: [] };
      }
      items.push({ id: it.id ?? null, label: it.label,
        href: typeof it.href === "string" ? it.href.trim() : it.href,
        icon: it.icon, current: it.current === true,
        markedOff: it.current === false, disabled: it.disabled === true,
        reason: typeof it.disabledReason === "string" && it.disabledReason.trim()
          ? it.disabledReason : null, index: i });
    }
    if (currents > 1) return { kind: "invalid", items: [] };
    const last = items[items.length - 1];
    if (!currents && !(items.length === 1 && last.markedOff)) last.current = true;
    if (last.current && last.disabled) return { kind: "invalid", items: [] };
    for (const it of items) {
      if (it.href !== undefined && !hrefOk(it.href)) it.href = undefined;
      if (it.icon !== undefined && it.icon !== "home") it.icon = undefined;
      if (it.disabled && !it.reason) {
        /* Disabled without a reason renders as a non-link ancestor. */
        it.disabled = false; it.href = undefined;
      }
    }
    return { kind: "ok", items };
  }
  get items() { return this._parsed.kind === "ok" ? this._raw : null; }
  set items(v) { this._setRaw(v ?? null); this._closeSilent(); this._render(); }
  get label() {
    const v = this.getAttribute("label");
    return v && v.trim() ? v : this._t("breadcrumb.nav.name")[0];
  }
  set label(v) { this._reflect("label", v); }
  get loading() { return this.hasAttribute("loading"); }
  set loading(v) { this._reflect("loading", v ? "" : null); }
  get error() { return this.getAttribute("error"); }
  set error(v) { this._reflect("error", v); }
  get retryable() { return this.hasAttribute("retryable"); }
  set retryable(v) { this._reflect("retryable", v ? "" : null); }
  get overflowExpanded() { return this._controlled ? this._hostExp : this._expanded; }
  set overflowExpanded(v) {
    this._controlled = true; this._hostExp = !!v; this._requested = null;
    this._reflect("overflow-expanded", v ? "" : null);
  }
  get locale() { return bzLocale(this); }
  set locale(v) { this._reflect("locale", v); }
  get numerals() {
    const v = this.getAttribute("numerals");
    return v === "latn" || v === "beng" ? v : null;
  }
  set numerals(v) { this._reflect("numerals", v); }
  get theme() { return this.getAttribute("theme"); }
  set theme(v) { this._reflect("theme", v); }
  get motion() { return this.getAttribute("motion") === "reduce" ? "reduce" : "auto"; }
  set motion(v) { this._reflect("motion", v); }
  get variant() {
    const v = this.getAttribute("variant");
    return DESIGN_VARIANTS.includes(v) ? v : "default";
  }
  set variant(v) {
    this._reflect("variant",
      v === null || v === undefined || v === "" ? null : String(v));
  }
  get strings() { return this._strings; }
  set strings(v) {
    this._strings = v && typeof v === "object" ? v : null; this._render();
  }
  _reflect(name, v) {
    this._refl = true;
    if (v === null || v === undefined) this.removeAttribute(name);
    else this.setAttribute(name, String(v));
    this._refl = false; this._render();
  }
  _placeholders(s) {
    return [...String(s).matchAll(/\{([a-z][a-zA-Z0-9]*)\}/g)]
      .map((m) => m[1]).sort().join(",");
  }
  _pick(key) {
    const locale = bzLocale(this), host = this._strings?.[key];
    if (typeof host === "string" && host
      && this._placeholders(host) === this._placeholders(STRINGS.en[key]))
      return [host, locale];
    if (locale === "bn" && BN_REVIEWED) return [STRINGS.bn[key], "bn"];
    return [STRINGS.en[key], "en"];
  }
  _t(key, vars = {}) {
    const [tpl, lang] = this._pick(key);
    return [tpl.replace(/\{\{|\}\}|\{([a-z][a-zA-Z0-9]*)\}/g,
      (m, name) => m === "{{" ? "{" : m === "}}" ? "}"
        : name in vars ? String(vars[name]) : m), lang];
  }
  _navLabel() {
    const v = this.getAttribute("label");
    return v && v.trim() ? [v, bzLocale(this)] : this._t("breadcrumb.nav.name");
  }
  _overflowLabel(count) {
    const locale = bzLocale(this);
    const host = this._strings
      && ("breadcrumb.overflow.name.one" in this._strings
        || "breadcrumb.overflow.name.other" in this._strings);
    const lang = host || (locale === "bn" && BN_REVIEWED) ? locale : "en";
    let cat = "other";
    try { cat = new Intl.PluralRules(lang).select(count); } catch { /* other */ }
    const key = `breadcrumb.overflow.name.${cat}`;
    return this._t(STRINGS.en[key] ? key : "breadcrumb.overflow.name.other",
      { count: bzDig(bzGroup(count), bzSys(this, "P", locale)) });
  }
  _open() { return this.overflowExpanded && this._hidden.length > 0; }
  _closeSilent() {
    if (!this._controlled && this._expanded) {
      this._expanded = false; this._refl = true;
      this.removeAttribute("overflow-expanded"); this._refl = false;
    }
    document.removeEventListener("pointerdown", this._outside, true);
  }
  _setOpen(v, emit) {
    const prev = this.overflowExpanded;
    if (this._controlled) {
      if (emit && v !== prev && this._requested !== v) {
        this._requested = v;
        this.dispatchEvent(new CustomEvent("bz-breadcrumb-overflow-change",
          { bubbles: true, composed: true, detail: { value: v,
            previousValue: prev, hiddenCount: this._hidden.length,
            hiddenIds: this._hidden.map((i) => this._parsed.items[i].id) } }));
      }
      this._syncPanel(); return;
    }
    if (v === prev) { this._syncPanel(); return; }
    this._expanded = v; this._refl = true;
    this.toggleAttribute("overflow-expanded", v); this._refl = false;
    this._syncPanel();
    if (emit) this.dispatchEvent(new CustomEvent(
      "bz-breadcrumb-overflow-change", { bubbles: true, composed: true,
        detail: { value: v, previousValue: prev,
          hiddenCount: this._hidden.length,
          hiddenIds: this._hidden.map((i) => this._parsed.items[i].id) } }));
  }
  _syncPanel() {
    if (!this._trig?.isConnected) return;
    const open = this._open();
    this._trig.setAttribute("aria-expanded", String(open));
    this._panel.hidden = !open;
    if (open) {
      document.addEventListener("pointerdown", this._outside, true);
      const hostW = this.clientWidth || 320, w = Math.min(320, hostW);
      this._panel.style.minInlineSize = `${Math.min(240, hostW)}px`;
      this._panel.style.maxInlineSize = `${w}px`;
      const r = this._trig.getBoundingClientRect();
      const vw = document.documentElement.clientWidth;
      const left = Math.max(16, Math.min(r.left, vw - 16 - w));
      const rtl = getComputedStyle(this).direction === "rtl";
      this._panel.style.insetInlineStart =
        `${rtl ? r.right - (left + w) : left - r.left}px`;
    } else document.removeEventListener("pointerdown", this._outside, true);
  }
  _click(e) {
    const t = e.target.closest?.("[data-a]");
    if (!t) return;
    if (t.dataset.a === "trig") this._setOpen(!this.overflowExpanded, true);
    else if (t.dataset.a === "retry") this.dispatchEvent(new CustomEvent(
      "bz-breadcrumb-retry", { bubbles: true, composed: true, detail: {} }));
    else if (t.dataset.a === "crumb") {
      const it = this._parsed.items[Number(t.dataset.i)];
      if (!it) return;
      this.dispatchEvent(new CustomEvent("bz-breadcrumb-select",
        { bubbles: true, composed: true, detail: { id: it.id } }));
      if (t.closest(".panel")) this._setOpen(false, false);
    }
  }
  _key(e) {
    if (e.key === "Escape" && this._open()) {
      if (bzStack().entries.length) return;
      e.preventDefault(); e.stopPropagation();
      this._setOpen(false, true);
      this._trig?.setAttribute("data-bz-focus-ring", ""); this._trig?.focus();
      return;
    }
    const t = e.target.closest?.("[data-a]");
    if (t?.classList.contains("dis") && (e.key === "Enter" || e.key === " "))
      e.preventDefault();
    if (!t?.closest(".panel")
      || !["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const stops = [...this._panel.querySelectorAll("a.crumb,.dis")];
    if (!stops.length) return;
    const i = stops.indexOf(t);
    stops[e.key === "Home" ? 0 : e.key === "End" ? stops.length - 1
      : (i + (e.key === "ArrowDown" ? 1 : -1) + stops.length)
        % stops.length].focus();
  }
  _el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }
  _render() {
    const { kind, items } = this._parsed;
    if (kind === "ok") return this._renderTrail(items);
    this._closeSilent();
    if (kind === "invalid" || this.hasAttribute("error"))
      return this._renderError();
    if (this.loading) return this._renderLoading();
    this.shadowRoot.querySelector("nav")?.remove(); this._trig = null;
  }
  _nav() {
    let nav = this.shadowRoot.querySelector("nav");
    if (!nav) { nav = this._el("nav"); this.shadowRoot.append(nav); }
    const [label, lang] = this._navLabel();
    nav.setAttribute("aria-label", label); nav.lang = lang;
    const dv = this.variant === "default" ? null : this.variant;
    nav.dataset.variant = dv ?? "default";
    nav.className = dv ? `dv dv-${dv}` : "";
    if (this.loading) nav.setAttribute("aria-busy", "true");
    else nav.removeAttribute("aria-busy");
    return nav;
  }
  _renderLoading() {
    const nav = this._nav(); nav.replaceChildren();
    const row = this._el("div", "skel");
    row.setAttribute("aria-hidden", "true");
    for (const w of [64, 88, 112]) {
      const bar = this._el("span", "bar");
      bar.style.inlineSize = `${w}px`; row.append(bar);
    }
    nav.append(row); this._trig = null;
  }
  _renderError() {
    const nav = this._nav(); nav.replaceChildren();
    const row = this._el("div", "err"), ic = this._el("span");
    ic.innerHTML = icon("error-cross"); row.append(ic);
    const hostMsg = this.getAttribute("error");
    const [msg, lang] = hostMsg && hostMsg.trim()
      ? [hostMsg, bzLocale(this)] : this._t("breadcrumb.error");
    const text = this._el("span", "", msg);
    text.setAttribute("role", "status"); text.lang = lang; row.append(text);
    if (this.retryable) {
      const [retry, rlang] = this._t("breadcrumb.retry");
      const btn = this._el("button", "retry", retry);
      btn.type = "button"; btn.dataset.a = "retry"; btn.lang = rlang;
      row.append(btn);
    }
    nav.append(row); this._trig = null;
  }
  _crumbLi(it, items) {
    const key = it.id !== null ? `i:${it.id}` : `n:${it.index}`;
    let li = this._lis.get(key);
    if (!li) { li = this._el("li"); this._lis.set(key, li); }
    const kind = it.current ? "current" : it.disabled ? "dis"
      : it.href !== undefined ? "link" : "plain";
    const sig = `${kind}|${it.icon ?? ""}`;
    if (li._sig !== sig) {
      li._sig = sig; li.replaceChildren();
      const crumb = this._el(kind === "link" ? "a" : "span",
        `crumb ${kind === "link" ? "" : kind}`.trim());
      if (kind === "link") crumb.dataset.a = "crumb";
      if (kind === "current") crumb.setAttribute("aria-current", "page");
      if (kind === "dis") {
        crumb.setAttribute("aria-disabled", "true"); crumb.tabIndex = 0;
        crumb.dataset.a = "dis";
      }
      if (it.icon === "home") {
        const ic = this._el("span"); ic.innerHTML = icon("home");
        crumb.append(ic);
      }
      const lab = this._el("bdi", "lab"); lab.dir = "auto";
      const why = this._el("span", "why");
      const sep = this._el("span", "sep");
      sep.setAttribute("aria-hidden", "true");
      sep.innerHTML = icon("chevron-right");
      crumb.append(lab, why); li.append(crumb, sep);
      li._crumb = crumb; li._lab = lab; li._why = why;
    }
    li._crumb.dataset.i = String(it.index);
    if (kind === "link") li._crumb.href = it.href;
    li._lab.textContent = it.label;
    li._why.textContent = it.disabled ? it.reason : "";
    if (kind === "dis") {
      const [name, lang] = this._t("breadcrumb.disabled.name",
        { label: it.label, reason: it.reason });
      li._crumb.setAttribute("aria-label", name); li._crumb.lang = lang;
    } else {
      li._crumb.removeAttribute("aria-label");
      li._crumb.removeAttribute("lang");
    }
    const n = items.length;
    li.className = it.index === 0 ? "f"
      : it.index === n - 1 ? "c last" : it.index === n - 2 ? "p" : "m";
    li._icon = it.icon === "home";
    return li;
  }
  _renderTrail(items) {
    const nav = this._nav();
    let ol = nav.querySelector("ol.row");
    if (!ol) {
      nav.replaceChildren();
      ol = this._el("ol", "row"); nav.append(ol); this._ol = ol;
      const trigLi = this._el("li", "t"), trig = this._el("button", "trig");
      trig.type = "button"; trig.dataset.a = "trig";
      trig.setAttribute("aria-expanded", "false");
      trig.setAttribute("aria-controls", `bz-bc-panel-${this._uid}`);
      const tic = this._el("span"); tic.innerHTML = icon("list");
      const count = this._el("span", "count"); trig.append(tic, count);
      const sep = this._el("span", "sep");
      sep.setAttribute("aria-hidden", "true");
      sep.innerHTML = icon("chevron-right");
      const panel = this._el("ul", "panel");
      panel.id = `bz-bc-panel-${this._uid}`; panel.hidden = true;
      trigLi.append(trig, sep, panel);
      this._trigLi = trigLi; this._trig = trig;
      this._count = count; this._panel = panel;
    }
    const seen = new Set();
    const lis = items.map((it) => {
      const li = this._crumbLi(it, items); seen.add(li); return li;
    });
    for (const [key, li] of this._lis)
      if (!seen.has(li)) { li.remove(); this._lis.delete(key); }
    this._items = items; this._lisNow = lis;
    const focused = this.shadowRoot.activeElement;
    const focusIdx = focused?.dataset?.i;
    for (const li of lis) this._ol.append(li);
    this._layout(true);
    this._restoreFocus(focused, focusIdx);
  }
  _restoreFocus(was, idx) {
    if (!was || this.shadowRoot.activeElement === was) return;
    if (was.isConnected) {
      if (was.closest?.(".panel") && !this._open()) { this._trig?.focus(); return; }
      if (was === this._trig && !this._trigLi.isConnected) {
        this._ol?.querySelector("a.crumb,.dis")?.focus(); return;
      }
      was.focus?.(); return;
    }
    if (idx !== undefined) this._lisNow?.[Number(idx)]?._crumb?.focus?.();
  }
  _layout(fresh) {
    if (!this._ol?.isConnected || !this._items?.length) return;
    const items = this._items, lis = this._lisNow, n = items.length;
    const W = this.clientWidth;
    if (!W) return;
    if (fresh) this._nat = lis.map((li, i) => Math.min(
      items[i].current ? 280 : 220,
      li._lab.scrollWidth + 16 + (li._icon ? 24 : 0))
      + (i === n - 1 ? 0 : 24));
    const floor = (i) => Math.min(this._nat[i],
      (i === 0 ? 72 : i === n - 1 ? 120 : 88) + (i === n - 1 ? 0 : 24));
    const order = [];
    for (let i = 1; i < n - 2; i++) order.push(i);
    if (n > 2) order.push(n - 2);
    const trigW = this._trigLi.isConnected ? this._trigLi.offsetWidth : 72;
    const total = (hidden) => (hidden.length ? trigW : 0)
      + lis.reduce((sum, _li, i) => sum + (hidden.includes(i) ? 0 : floor(i)), 0);
    let hidden = [];
    if (this._nat.reduce((a, b) => a + b, 0) > W) {
      hidden = [...order];
      for (let k = 0; k <= order.length; k++)
        if (total(order.slice(0, k)) <= W) { hidden = order.slice(0, k); break; }
    }
    if (hidden.length < this._hidden.length
      && this._hidden.every((i) => order.includes(i))
      && W - total(hidden) < 8) hidden = this._hidden;
    const focused = this.shadowRoot.activeElement;
    const focusIdx = focused?.dataset?.i;
    this._hidden = hidden;
    const visible = lis.filter((_, i) => !hidden.includes(i));
    const rowKids = hidden.length
      ? [visible[0], this._trigLi, ...visible.slice(1)] : visible;
    const panelKids = hidden.map((i) => lis[i]);
    const same = (parent, kids) => parent.children.length === kids.length
      && kids.every((k, i) => parent.children[i] === k);
    if (!same(this._ol, rowKids)) for (const k of rowKids) this._ol.append(k);
    if (!same(this._panel, panelKids))
      for (const k of panelKids) this._panel.append(k);
    if (!hidden.length && this._trigLi.isConnected) this._trigLi.remove();
    lis.forEach((li, i) => {
      li.style.minInlineSize = hidden.includes(i) ? "" : `${floor(i)}px`;
    });
    const wrap = total(hidden) > W;
    this._ol.classList.toggle("wrap", wrap);
    if (wrap) lis[n - 1].style.minInlineSize = "0px";
    if (hidden.length) {
      const [name, lang] = this._overflowLabel(hidden.length);
      this._trig.setAttribute("aria-label", name); this._trig.lang = lang;
      this._count.textContent = bzDig(bzGroup(hidden.length),
        bzSys(this, "P", bzLocale(this)));
    } else if (!this._controlled && this._expanded) this._closeSilent();
    this._syncPanel();
    visible.forEach((li) => {
      const i = lis.indexOf(li);
      if (li._lab.scrollWidth > li._lab.clientWidth + 1)
        li._crumb.title = items[i].label;
      else li._crumb.removeAttribute("title");
    });
    this._restoreFocus(focused, focusIdx);
  }
}
if (!customElements.get("bz-breadcrumb-trail"))
  customElements.define("bz-breadcrumb-trail", BzBreadcrumbTrail);
