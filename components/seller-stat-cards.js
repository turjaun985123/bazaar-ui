/**
 * bz-seller-stat-cards — Seller dashboard metric cards with exact host values, signed deltas with their period, and trend lines from host points.
 * Host owns all data: absent or invalid data renders the declared
 * empty, loading, or error state, never invented figures. Money is
 * integer poisha. Bangla unreviewed/absent: bn renders labelled
 * English fallback, lang="en". variant: loud-bazaar|premium-river|
 * neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|
 * soft-clay; absent/unknown=default (shadcn/Magic-grade base).
 */
const BN_REVIEWED = false;
/* bz-strings:begin */
const STRINGS = { en: {
loading:"Loading",
error:"This section is unavailable right now. Your data is unchanged.",
empty:"No metrics yet. Metrics appear here once your shop has activity.",
heading:"Shop performance",
sub:"Today so far, from your shop data.",
up:"up {percent}% {period}",
down:"down {percent}% {period}",
flat:"unchanged {period}",
trend:"Trend for {label}" } };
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
const ICONS={
coins:'<path d="M9.1 14.9A5.4 5.4 0 1 1 14.9 9.1"/><circle cx="14.5" cy="14.5" r="5.4"/><circle cx="14.5" cy="14.5" r="1.3" fill="currentColor" stroke="none"/>',
receipt:'<path d="M6.2 20.2V5.4a1.6 1.6 0 0 1 1.6-1.6h8.4a1.6 1.6 0 0 1 1.6 1.6v14.8l-1.9-1.8-2 1.8-1.9-1.8-2 1.8-1.9-1.8-1.9 1.8Z"/><path d="M9.4 9.2h5.2M9.4 12.8h5.2"/>',
box:'<path d="M12 3.8l7.6 4.2v8.4L12 20.6l-7.6-4.2V8Z"/><path d="M4.4 8L12 12.2 19.6 8M12 12.2v8.4"/>',
'return-arrow':'<path d="M19 18.6v-5.2a4.6 4.6 0 0 0-4.6-4.6H6.2"/><path d="M10 5L5.8 8.8 10 12.6"/>',
'arrow-up':'<path d="M12 19.5V5M5.5 10.5L12 4l6.5 6.5"/>',
'arrow-down':'<path d="M12 4.5V19M5.5 13.5L12 20l6.5-6.5"/>',
store:'<path d="M4.4 8.8L6.2 4.2h11.6l1.8 4.6a2.6 2.6 0 0 1-5.1 0 2.6 2.6 0 0 1-5 0 2.6 2.6 0 0 1-5.1 0Z"/><path d="M6.6 11.2v7a1.8 1.8 0 0 0 1.8 1.8h7.2a1.8 1.8 0 0 0 1.8-1.8v-7"/><path d="M9.8 20v-3.2a2.2 2.2 0 0 1 4.4 0V20"/>'};
const ICON_KEYS=["coins", "receipt", "box", "return-arrow", "arrow-up", "arrow-down", "store"];
const icon=(k,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[k]||ICONS["coins"]}</svg>`;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const TOK=[["surface","FFFDF7","1E1C1A"],["text","1D2A23","F7ECDE"],["text-muted","4C5A50","CDBFAC"],["border","D9CFB8","4B463F"],["border-strong","776F5C","958A7A"],["primary","09555B","1DA3C2"],["primary-soft","DCEEE9","1E3438"],["primary-text","06444A","41CBEB"],["success-text","2F611F","8BFD40"],["warning-text","7A4703","FFBD54"],["warning-tint","F6E7C8","3B2E19"],["danger-text","9C1F18","FF8E80"],["focus-inner","FFFFFF","0D1114"],["focus-ring","063F4A","A2D8FF"]];
const al=(i,v)=>TOK.map(t=>`--_${t[0]}:${v?`var(--bz-${t[0]},#${t[i]})`:"#"+t[i]};`).join("");
const CSS=`:host{${al(1,1)}--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;--_font-mono:var(--bz-font-mono,ui-monospace,"SF Mono",Consolas,monospace),"Noto Sans Bengali","Hind Siliguri",monospace;--_radius-md:var(--bz-radius-md,12px);--_control-h:var(--bz-control-h,max(44px,3rem));--_duration-1:var(--bz-duration-1,120ms);--_ease-standard:var(--bz-ease-standard,cubic-bezier(0.4,0,0.2,1));--_period-spinner:var(--bz-period-spinner,900ms);--_sp1:var(--bz-space-1,0.125rem);--_sp2:var(--bz-space-2,0.25rem);--_sp3:var(--bz-space-3,0.375rem);--_sp4:var(--bz-space-4,0.5rem);--_sp5:var(--bz-space-5,0.75rem);--_sp6:var(--bz-space-6,1rem);display:block;container:bz-panel / inline-size;color-scheme:light;font-family:var(--_font);color:var(--_text)}
@media(prefers-color-scheme:dark){:host{${al(2,1)}color-scheme:dark}}
:host([theme="dark"]){${al(2,0)}color-scheme:dark}:host([theme="light"]){${al(1,0)}color-scheme:light}

*{box-sizing:border-box}
.panel{background:var(--_surface);border:1px solid var(--_border);border-radius:var(--_radius-md);padding:var(--_sp6);box-shadow:0 1px 2px color-mix(in srgb,var(--_text) 6%,transparent)}
.head-row{display:flex;align-items:flex-start;justify-content:space-between;gap:var(--_sp5);flex-wrap:wrap;margin-bottom:var(--_sp5)}
.title{margin:0;font-size:1.125rem;font-weight:750;letter-spacing:-.02em;line-height:1.3}
.sub{color:var(--_text-muted);font-size:.875rem;line-height:1.5;margin:var(--_sp2) 0 0}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(190px,100%),1fr));gap:var(--_sp5)}
.card{background:var(--_surface);border:1px solid var(--_border);border-radius:var(--_radius-md);padding:var(--_sp5);text-align:start;color:inherit;font:inherit;width:100%}
button.card{cursor:pointer;transition:transform var(--_duration-1) var(--_ease-standard)}
@media(hover:hover){button.card:hover{transform:translateY(-3px)}}
.ic{display:inline-grid;place-items:center;width:42px;height:42px;border-radius:12px;background:var(--_primary-soft);color:var(--_primary-text);margin-bottom:var(--_sp4)}
.lab{font-size:.8125rem;font-weight:700;color:var(--_text-muted);letter-spacing:.02em}
.big{font-size:1.625rem;font-weight:850;letter-spacing:-.03em;line-height:1.15;margin:var(--_sp2) 0;font-variant-numeric:tabular-nums}
.delta{display:inline-flex;gap:var(--_sp2);align-items:center;font-size:.8125rem;font-weight:750;color:var(--_success-text)}
.delta.down{color:var(--_danger-text)}
.note{font-size:.8125rem;color:var(--_text-muted);line-height:1.5}
.spark{display:flex;align-items:flex-end;gap:var(--_sp1);height:36px;margin-top:var(--_sp4);color:var(--_primary)}.spark i{flex:1;background:currentColor;border-radius:3px 3px 0 0;min-height:4px}
.chip{display:inline-flex;align-items:center;gap:var(--_sp1);padding:var(--_sp2) var(--_sp4);border-radius:999px;background:var(--_primary-soft);color:var(--_primary-text);font-size:.75rem;font-weight:800;white-space:nowrap}
.chip.warn{background:var(--_warning-tint);color:var(--_warning-text)}
.chip.bad{background:color-mix(in srgb,var(--_danger-text) 14%,var(--_surface));color:var(--_danger-text)}
.chip.ok{background:color-mix(in srgb,var(--_success-text) 14%,var(--_surface));color:var(--_success-text)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:var(--_sp3);min-height:max(44px,var(--_control-h));padding:var(--_sp3) var(--_sp5);background:var(--_primary);border:1.5px solid var(--_primary);border-radius:10px;color:var(--_surface);font:inherit;font-size:.875rem;font-weight:750;cursor:pointer;transition:transform var(--_duration-1) var(--_ease-standard)}
@media(hover:hover){.btn:hover:not([aria-disabled="true"]){transform:translateY(-1px)}}
.btn.ghost{background:var(--_surface);color:var(--_primary-text);border-color:var(--_border-strong)}
.btn.danger{background:var(--_surface);color:var(--_danger-text);border-color:var(--_danger-text)}
.btn[aria-disabled="true"]{opacity:.55;cursor:not-allowed}
button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.tbl-wrap{overflow-x:auto}
table{width:100%;border-collapse:collapse;font-size:.875rem}
caption{text-align:start;font-weight:750;padding-bottom:var(--_sp4)}
th{text-align:start;font-size:.75rem;letter-spacing:.06em;text-transform:uppercase;color:var(--_text-muted);padding:var(--_sp3) var(--_sp4);border-bottom:1px solid var(--_border)}
td{padding:var(--_sp4);border-bottom:1px solid var(--_border);vertical-align:middle}
tr:last-child td{border-bottom:0}
.num{font-family:var(--_font-mono);font-variant-numeric:tabular-nums;white-space:nowrap}
.rowbtn{background:none;border:0;color:var(--_primary-text);font:inherit;font-weight:800;cursor:pointer;padding:var(--_sp2);min-height:44px}
.sortbtn{background:none;border:0;color:inherit;font:inherit;font-weight:800;letter-spacing:inherit;text-transform:inherit;cursor:pointer;display:inline-flex;gap:var(--_sp2);align-items:center;min-height:44px;padding:0}
.fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:var(--_sp5)}
.field{display:grid;gap:var(--_sp3)}
.field.wide{grid-column:1/-1}
.field label,.field legend{font-size:.8125rem;font-weight:750}
.field input,.field select,.field textarea{width:100%;min-height:48px;padding:var(--_sp3) var(--_sp4);border:1.5px solid var(--_border-strong);border-radius:10px;background:var(--_surface);color:var(--_text);font:inherit}
.field textarea{min-height:96px;resize:vertical}
.hint{font-size:.8125rem;color:var(--_text-muted);line-height:1.45}
.err{font-size:.8125rem;color:var(--_danger-text);font-weight:700}
fieldset.field{border:0;padding:0;margin:0}
.radios{display:flex;gap:var(--_sp4);flex-wrap:wrap}
.radios label{display:inline-flex;gap:var(--_sp3);align-items:center;min-height:44px;padding:var(--_sp2) var(--_sp4);border:1.5px solid var(--_border-strong);border-radius:999px;cursor:pointer}
.radios input{width:20px;aspect-ratio:1;min-height:0;accent-color:var(--_primary)}
.actions{display:flex;gap:var(--_sp4);flex-wrap:wrap;margin-top:var(--_sp5)}
.list{display:grid;gap:var(--_sp4)}
.item{display:flex;gap:var(--_sp5);align-items:flex-start;flex-wrap:wrap}
.item .grow{flex:1;min-width:min(220px,100%)}
.item h3,.item h4{margin:0 0 var(--_sp2);font-size:.9375rem;line-height:1.35}
.navlist{display:grid;gap:var(--_sp2);list-style:none;margin:0;padding:0}
.navitem{display:flex;align-items:center;gap:var(--_sp4);width:100%;min-height:48px;padding:var(--_sp3) var(--_sp4);border:0;border-radius:10px;background:transparent;color:inherit;font:inherit;font-weight:650;cursor:pointer;text-align:start}
.navitem:hover{background:var(--_primary-soft)}
.navitem[aria-current="page"]{background:var(--_primary);color:var(--_surface)}
.badge{margin-inline-start:auto;min-width:24px;height:24px;padding:0 var(--_sp2);border-radius:999px;background:var(--_warning-tint);color:var(--_warning-text);display:grid;place-items:center;font-size:.75rem;font-weight:850}
.shop{display:flex;gap:var(--_sp4);align-items:center;margin-bottom:var(--_sp5)}
.shop .ic{margin:0}
.empty,.state{border:1.5px dashed var(--_border-strong);border-radius:var(--_radius-md);padding:var(--_sp6);color:var(--_text-muted);font-size:.9375rem;line-height:1.55}
.state.errstate{border-color:var(--_danger-text);color:var(--_danger-text)}
.skel{height:18px;border-radius:6px;background:var(--_primary-soft);margin:var(--_sp4) 0;transition:opacity var(--_period-spinner) var(--_ease-standard)}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.amt{white-space:nowrap;font-variant-numeric:tabular-nums}
h2,h3,h4,p,li,button,a,label,legend,td,th{overflow-wrap:break-word}
@container bz-panel (max-width:559.98px){.panel{padding:var(--_sp5)}th,td{padding:var(--_sp3)}}
@media(prefers-reduced-motion:reduce){:host{--_duration-1:0ms}.btn,button.card{transition:none}.skel{transition:none}}
:host([motion="reduce"]){--_duration-1:0ms}
@media(forced-colors:active){.panel,.card,.empty,.state,.field input,.field select,.field textarea{background:Canvas;color:CanvasText;border-color:CanvasText;box-shadow:none}.btn,.navitem[aria-current="page"]{background:ButtonFace;color:ButtonText;border:1px solid ButtonText}.chip,.badge,.ic{background:Canvas;color:CanvasText;border:1px solid CanvasText}button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid Highlight;box-shadow:none}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}


.panel{--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-mint:#E8F7EE;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;--_v-amber-soft:#FFE3B3;--_v-amber-dark:#E08A00;--_v-gold-pale:#FFF3CF;--_v-gold2:#FFE0A1;--_v-sand:#FFE7CF;--_accent:var(--bz-accent,#F0A202)}
.panel.dv{box-shadow:0 20px 44px color-mix(in srgb,var(--_v-ink) 28%,transparent)}
.panel.dv .title{font-size:1.3125rem;font-weight:850}
.panel.dv .card{box-shadow:0 10px 24px color-mix(in srgb,var(--_v-ink) 12%,transparent)}
.panel.dv-loud-bazaar{background:var(--_v-cream);border:2px solid var(--_primary);border-radius:34px 34px 18px 18px}
.panel.dv-loud-bazaar .head-row{background:linear-gradient(120deg,var(--_primary),var(--_primary-text));color:var(--_v-cream);border-radius:24px;padding:var(--_sp5)}
.panel.dv-loud-bazaar .sub{color:var(--_v-gold-soft)}
.panel.dv-loud-bazaar .card{border:2px solid color-mix(in srgb,var(--_primary) 35%,transparent);border-radius:26px 26px 14px 14px;background:var(--_v-paper)}
.panel.dv-loud-bazaar .ic{background:var(--_v-marigold);color:var(--_v-ink);border-radius:50%}
.panel.dv-loud-bazaar .big{color:var(--_danger-text)}
.panel.dv-loud-bazaar .btn{background:linear-gradient(135deg,var(--_accent),var(--_v-amber-dark));border-color:transparent;border-radius:999px;color:var(--_v-ink)}
.panel.dv-loud-bazaar .chip{background:var(--_v-gold-soft);color:var(--_danger-text)}
.panel.dv-loud-bazaar .navitem[aria-current="page"]{background:var(--_danger-text);color:var(--_v-cream)}
.panel.dv-premium-river{background:color-mix(in srgb,var(--_primary) 76%,var(--_v-night));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_accent) 44%,transparent);border-radius:8px}
.panel.dv-premium-river .title{font-family:serif;font-weight:400;font-size:1.625rem}
.panel.dv-premium-river .sub,.panel.dv-premium-river .lab,.panel.dv-premium-river .note,.panel.dv-premium-river th{color:color-mix(in srgb,var(--_v-cream) 74%,var(--_primary))}
.panel.dv-premium-river .card{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 36%,transparent);border-radius:0}
.panel.dv-premium-river .ic{background:transparent;border:1px solid var(--_accent);color:var(--_accent);border-radius:50%}
.panel.dv-premium-river .btn{background:var(--_accent);border-color:transparent;border-radius:0;color:var(--_v-ink);letter-spacing:.12em;text-transform:uppercase;font-size:.8125rem}
.panel.dv-premium-river .btn.ghost,.panel.dv-premium-river .btn.danger{background:transparent;color:var(--_accent);border-color:var(--_accent)}
.panel.dv-premium-river td,.panel.dv-premium-river th{border-color:color-mix(in srgb,var(--_accent) 30%,transparent)}
.panel.dv-premium-river .field input,.panel.dv-premium-river .field select,.panel.dv-premium-river .field textarea{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);color:var(--_v-cream);border-color:color-mix(in srgb,var(--_accent) 48%,transparent);border-radius:0}
.panel.dv-premium-river .navitem[aria-current="page"]{background:var(--_accent);color:var(--_v-ink)}
.panel.dv-premium-river .chip{color:var(--_v-gold2);background:color-mix(in srgb,var(--_accent) 18%,transparent)}
.panel.dv-neo-brutal{background:var(--_v-paper);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:10px 10px 0 var(--_v-ink)}
.panel.dv-neo-brutal .head-row{background:var(--_v-yellow);border:3px solid var(--_v-ink);box-shadow:5px 5px 0 var(--_v-ink);padding:var(--_sp5)}
.panel.dv-neo-brutal .title{text-transform:uppercase;font-weight:900}
.panel.dv-neo-brutal .sub,.panel.dv-neo-brutal .lab,.panel.dv-neo-brutal .note{color:var(--_v-ink)}
.panel.dv-neo-brutal .card{border:3px solid var(--_v-ink);border-radius:0;box-shadow:6px 6px 0 var(--_v-ink);background:var(--_v-blue-soft)}
.panel.dv-neo-brutal .grid .card:nth-child(2){background:var(--_v-green-soft)}
.panel.dv-neo-brutal .grid .card:nth-child(3){background:var(--_v-pink-soft)}
.panel.dv-neo-brutal .grid .card:nth-child(4){background:var(--_v-amber-soft)}
.panel.dv-neo-brutal .ic{background:var(--_v-pink);color:var(--_v-cream);border:3px solid var(--_v-ink);border-radius:0}
.panel.dv-neo-brutal .btn{background:var(--_v-pink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink);color:var(--_v-cream);text-transform:uppercase}
.panel.dv-neo-brutal .btn.ghost{background:var(--_v-lilac-soft);color:var(--_v-ink)}
.panel.dv-neo-brutal .chip{background:var(--_v-yellow);color:var(--_v-ink);border:2px solid var(--_v-ink);border-radius:0}
.panel.dv-neo-brutal .field input,.panel.dv-neo-brutal .field select,.panel.dv-neo-brutal .field textarea{border:3px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-ink)}
.panel.dv-neo-brutal .navitem{border-radius:0}
.panel.dv-neo-brutal .navitem[aria-current="page"]{background:var(--_v-pink);color:var(--_v-cream);border:3px solid var(--_v-ink);box-shadow:4px 4px 0 var(--_v-ink)}
.panel.dv-rickshaw-art{background:var(--_v-paper);border:2px solid color-mix(in srgb,var(--_v-green) 45%,transparent);border-radius:20px;padding-top:calc(var(--_sp6) + var(--_sp5));background-image:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_primary) 78px 104px);background-size:100% 14px;background-repeat:no-repeat}
.panel.dv-rickshaw-art .title{color:var(--_v-green-dark)}
.panel.dv-rickshaw-art .card{border:3px dashed color-mix(in srgb,var(--_v-green) 50%,transparent);border-radius:20px;background:radial-gradient(circle at 50% 0,var(--_v-gold-pale),var(--_v-paper) 72%)}
.panel.dv-rickshaw-art .ic{background:var(--_v-green);color:var(--_v-cream);border:2px dashed var(--_v-gold);border-radius:50%}
.panel.dv-rickshaw-art .btn{background:linear-gradient(135deg,var(--_v-green),var(--_v-green-dark));border-color:transparent;border-radius:13px;color:var(--_v-cream);box-shadow:0 5px 0 var(--_v-green-dark)}
.panel.dv-rickshaw-art .chip{background:var(--_v-mint);color:var(--_v-green-dark)}
.panel.dv-rickshaw-art .navitem[aria-current="page"]{background:var(--_v-red);color:var(--_v-cream)}
.panel.dv-swiss-grid{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-top:8px solid var(--_v-swiss);border-radius:0;box-shadow:none}
.panel.dv-swiss-grid .head-row{border-bottom:4px solid var(--_v-ink);padding-bottom:var(--_sp4)}
.panel.dv-swiss-grid .title{font-size:1.5rem;letter-spacing:-.03em}
.panel.dv-swiss-grid .sub{color:var(--_v-swiss);text-transform:uppercase;letter-spacing:.08em;font-size:.75rem;font-weight:800}
.panel.dv-swiss-grid .card{border:2px solid var(--_v-ink);border-radius:0;background:var(--_v-paper);box-shadow:none}
.panel.dv-swiss-grid .ic{background:var(--_v-swiss);color:var(--_v-cream);border-radius:0}
.panel.dv-swiss-grid .btn{background:var(--_v-swiss);border-color:transparent;border-radius:0;color:var(--_v-cream);text-transform:uppercase;letter-spacing:.08em}
.panel.dv-swiss-grid .btn.ghost{background:var(--_v-paper);color:var(--_v-ink);border-color:var(--_v-ink)}
.panel.dv-swiss-grid .chip{background:var(--_v-grey);color:var(--_v-ink);border-radius:0}
.panel.dv-swiss-grid .field input,.panel.dv-swiss-grid .field select,.panel.dv-swiss-grid .field textarea{border:2px solid var(--_v-ink);border-radius:0}
.panel.dv-swiss-grid .navitem{border-radius:0}
.panel.dv-swiss-grid .navitem[aria-current="page"]{background:var(--_v-swiss);color:var(--_v-cream)}
.panel.dv-night-market{background:linear-gradient(150deg,var(--_v-night),var(--_v-indigo));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 48%,transparent);border-radius:24px}
.panel.dv-night-market .title{background:linear-gradient(90deg,var(--_v-lilac),var(--_v-magenta));-webkit-background-clip:text;background-clip:text;color:transparent}
.panel.dv-night-market .sub,.panel.dv-night-market .lab,.panel.dv-night-market .note,.panel.dv-night-market th{color:color-mix(in srgb,var(--_v-cream) 72%,var(--_v-violet))}
.panel.dv-night-market .card{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_v-violet) 42%,transparent);border-radius:18px}
.panel.dv-night-market .ic{background:color-mix(in srgb,var(--_v-cream) 9%,transparent);border:1px solid color-mix(in srgb,var(--_v-cream) 16%,transparent);color:var(--_v-lilac);border-radius:12px}
.panel.dv-night-market .btn{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));border-color:transparent;border-radius:15px;color:var(--_v-cream)}
.panel.dv-night-market .btn.ghost,.panel.dv-night-market .btn.danger{background:transparent;color:var(--_v-lilac);border-color:var(--_v-violet)}
.panel.dv-night-market td,.panel.dv-night-market th{border-color:color-mix(in srgb,var(--_v-cream) 16%,transparent)}
.panel.dv-night-market .field input,.panel.dv-night-market .field select,.panel.dv-night-market .field textarea{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);color:var(--_v-cream);border-color:color-mix(in srgb,var(--_v-cream) 18%,transparent)}
.panel.dv-night-market .navitem[aria-current="page"]{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream)}
.panel.dv-deal-machine{background:var(--_v-cream2);color:var(--_v-ink);border:1px solid var(--_v-sand);border-radius:12px}
.panel.dv-deal-machine .head-row{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));color:var(--_v-cream);border-radius:10px;padding:var(--_sp5)}
.panel.dv-deal-machine .title{text-transform:uppercase;font-weight:900;font-style:italic}
.panel.dv-deal-machine .sub{color:var(--_v-gold-soft)}
.panel.dv-deal-machine .card{border:1px solid var(--_v-sand);border-radius:14px;background:linear-gradient(160deg,var(--_v-cream2),var(--_v-sand))}
.panel.dv-deal-machine .ic{background:var(--_v-orange);color:var(--_v-cream);border-radius:10px}
.panel.dv-deal-machine .big{color:var(--_v-orange)}
.panel.dv-deal-machine .btn{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));border-color:transparent;border-radius:9px;color:var(--_v-cream);text-transform:uppercase}
.panel.dv-deal-machine .chip{background:var(--_v-yellow);color:var(--_v-ink)}
.panel.dv-deal-machine .navitem[aria-current="page"]{background:var(--_v-orange);color:var(--_v-cream)}
.panel.dv-soft-clay{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border:1px solid var(--_v-clay-pale);border-radius:32px}
.panel.dv-soft-clay .card{border:0;border-radius:26px;background:linear-gradient(150deg,var(--_v-clay-pale),color-mix(in srgb,var(--_v-clay-soft) 45%,var(--_v-cream)));box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-cream) 62%,transparent)}
.panel.dv-soft-clay .ic{background:var(--_v-cream);color:var(--_v-clay);border-radius:50%}
.panel.dv-soft-clay .btn{background:var(--_v-clay-ink);border-color:transparent;border-radius:999px;color:var(--_v-clay-bg)}
.panel.dv-soft-clay .btn.ghost{background:var(--_v-cream);color:var(--_v-clay);border-color:transparent}
.panel.dv-soft-clay .chip{background:var(--_v-cream);color:var(--_v-clay)}
.panel.dv-soft-clay .field input,.panel.dv-soft-clay .field select,.panel.dv-soft-clay .field textarea{border-color:var(--_v-clay-pale);border-radius:16px}
.panel.dv-soft-clay .navitem{border-radius:999px}
.panel.dv-soft-clay .navitem[aria-current="page"]{background:var(--_v-clay-ink);color:var(--_v-clay-bg)}
@media(prefers-reduced-motion:reduce){.panel.dv .btn,.panel.dv button.card{transition:none}}
:host([motion="reduce"]) .panel.dv .btn{transition:none}
@media(forced-colors:active){.panel.dv,.panel.dv .head-row,.panel.dv .card{background:Canvas;color:CanvasText;border-color:CanvasText;box-shadow:none;background-image:none}.panel.dv .title,.panel.dv .sub,.panel.dv .lab,.panel.dv .note{background:none;color:CanvasText}.panel.dv .btn,.panel.dv .navitem[aria-current="page"]{background:ButtonFace;color:ButtonText;border:1px solid ButtonText;box-shadow:none}.panel.dv .chip,.panel.dv .ic{background:Canvas;color:CanvasText;border:1px solid CanvasText}}

`;
const ATTRS="heading-label heading-level items loading error error-label empty-label disabled locale numerals motion theme variant".split(" ");
const PROPS=("headingLabel headingLevel items loading error errorLabel emptyLabel disabled locale numerals motion theme variant strings").split(" ");
const BOOLS=new Set("loading error disabled ".split(" ").filter(Boolean));
class BzSellerStatCards extends HTMLElement{
static get observedAttributes(){return ATTRS}
constructor(){super();this.attachShadow({mode:"open"});this._built=false;this._itemsData=null;this._strings=null;
for(const p of PROPS)if(Object.prototype.hasOwnProperty.call(this,p)){const v=this[p];delete this[p];this[p]=v}}
connectedCallback(){if(!this._built)this._build();this._render()}
attributeChangedCallback(){if(this._built)this._render()}
get items(){return this._itemsData}
set items(v){this._itemsData=Array.isArray(v)?v:null;if(this._built)this._render()}
get strings(){return this._strings}
set strings(v){this._strings=v&&typeof v==="object"?v:null;if(this._built)this._render()}
_build(){this._built=true;this.shadowRoot.innerHTML=`<style>${CSS}</style><section class="panel" id="panel"></section>`;
this.$panel=this.shadowRoot.querySelector("#panel");
this.$panel.addEventListener("click",e=>this._click(e));
this.$panel.addEventListener("input",e=>this._input(e));
this.$panel.addEventListener("change",e=>this._input(e));
this.$panel.addEventListener("submit",e=>{e.preventDefault();this._submit(e)})}
g(a){return this.getAttribute(a)}has(a){return this.hasAttribute(a)}
_id(v){return typeof v==="string"&&v&&!/\s/.test(v)&&v.length<=128?v:null}
_i(v){return Number.isSafeInteger(v)?v:(typeof v==="string"&&/^-?(0|[1-9]\d*)$/.test(v)&&Number.isSafeInteger(+v)?+v:null)}
_t(k,vars={}){let tpl=STRINGS.en[k]||k;const o=this._strings?.[k];
if(typeof o==="string"){const ph=s=>[...s.matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort().join(",");
if(ph(o)===ph(tpl))tpl=o}
return tpl.replace(/\{(\w+)\}/g,(_,x)=>vars[x]??"")}
_m(p){return `৳${bzMoney(p,bzSys(this,"M",bzLocale(this)),false)}`}
_n(n){return bzCount(n,bzSys(this,"P",bzLocale(this)))}
_rows(){let raw=this._itemsData;
if(raw===null){try{raw=JSON.parse(this.g("items")||"null")}catch{raw=null}}
if(!Array.isArray(raw))return[];
const seen=new Set(),out=[];
for(const it of raw.slice(0,64)){if(!it||typeof it!=="object")continue;
const id=this._id(it.id);if(!id||seen.has(id))continue;seen.add(id);out.push(it)}
return out}
_emit(name,detail,cancelable=false){return this.dispatchEvent(new CustomEvent(name,{bubbles:true,composed:true,cancelable,detail}))}
_head(subKey){const level=["2","3","4","5","6"].includes(this.g("heading-level"))?this.g("heading-level"):"2";
const title=this.g("heading-label")||this._t("heading");
return `<div class="head-row"><div><h${level} class="title">${esc(title)}</h${level}>${subKey?`<p class="sub">${esc(this._t(subKey))}</p>`:""}</div>${this._headExtra?this._headExtra():""}</div>`}
_state(){if(this.has("loading"))return `<div class="state" role="status" aria-busy="true">${esc(this._t("loading"))}<div class="skel"></div><div class="skel"></div></div>`;
if(this.has("error"))return `<div class="state errstate" role="alert">${esc(this.g("error-label")||this._t("error"))}</div>`;
return null}
_empty(){return `<div class="empty">${esc(this.g("empty-label")||this._t("empty"))}</div>`}
_render(){if(!this._built)return;const locale=bzLocale(this);
this.$panel.lang=locale==="bn"&&!BN_REVIEWED&&!this._strings?"en":locale;
const dv=["loud-bazaar", "premium-river", "neo-brutal", "rickshaw-art", "swiss-grid", "night-market", "deal-machine", "soft-clay"].includes(this.g("variant"))?this.g("variant"):null;
this.$panel.dataset.variant=dv??"default";
this.$panel.className="panel"+(dv?` dv dv-${dv}`:"");
this.$panel.setAttribute("aria-busy",String(this.has("loading")));
this.$panel.innerHTML=this._body()}
_click(e){const b=e.target.closest("[data-act]");if(!b||b.getAttribute("aria-disabled")==="true")return;this._action(b.dataset.act,b.dataset,e)}
_input(e){if(this._field)this._field(e)}
_submit(e){if(this._form)this._form(e)}

_body(){const st=this._state();if(st)return this._head("sub")+st;
const items=this._rows().filter(it=>typeof it.label==="string"&&it.label);
if(!items.length)return this._head("sub")+this._empty();
const cards=items.map(it=>{const money=this._i(it.valuePoisha),count=this._i(it.count);
const value=money!==null?this._m(money):count!==null?this._n(count):null;
const delta=this._i(it.deltaPercent),period=typeof it.deltaLabel==="string"?it.deltaLabel:"";
let deltaHtml="";
if(delta!==null&&period){const key=delta>0?"up":delta<0?"down":"flat";
deltaHtml=`<span class="delta${delta<0?" down":""}">${icon(delta<0?"arrow-down":"arrow-up",14)}${esc(this._t(key,{percent:this._n(Math.abs(delta)),period}))}</span>`}
const trend=Array.isArray(it.trend)?it.trend.map(v=>this._i(v)).filter(v=>v!==null):[];
let spark="";
if(trend.length>1){const max=Math.max(...trend),min=Math.min(...trend),span=(max-min)||1;
spark=`<span class="spark" role="img" aria-label="${esc(this._t("trend",{label:it.label}))}">${trend.map(v=>`<i style="height:${20+((v-min)/span)*80}%"></i>`).join("")}</span>`}
const iconKey=ICONS[it.iconKey]?it.iconKey:"store";
return `<button type="button" class="card" data-act="select" data-id="${esc(it.id)}" ${this.has("disabled")?'aria-disabled="true"':""}>
<span class="ic">${icon(iconKey,20)}</span><span class="lab">${esc(it.label)}</span>
${value!==null?`<span class="big" style="display:block">${esc(value)}</span>`:""}${deltaHtml}${spark}</button>`}).join("");
return this._head("sub")+`<div class="grid" role="list">${cards}</div>`}
_action(act,d){if(act==="select"&&!this.has("disabled"))
this._emit("bz-seller-stat-select",{statId:d.id,source:"user"})}

}
for(let i=0;i<ATTRS.length;i++){const a=ATTRS[i];
Object.defineProperty(BzSellerStatCards.prototype,PROPS[i],{
get(){return BOOLS.has(a)?this.hasAttribute(a):this.getAttribute(a)},
set(v){if(BOOLS.has(a)){if(v)this.setAttribute(a,"");else this.removeAttribute(a)}
else if(v===null||v===undefined)this.removeAttribute(a);else this.setAttribute(a,String(v))}})}
if(!customElements.get("bz-seller-stat-cards"))customElements.define("bz-seller-stat-cards",BzSellerStatCards);
