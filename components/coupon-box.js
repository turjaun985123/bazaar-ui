/**
 * bz-coupon-box — vouchers + typed coupon code. Host evaluates: renders
 * host realised poisha only, never computes/sums discounts; cashback is
 * never subtracted today. Typed code is Class D: memory-only, never
 * reflected, emitted once in bz-coupon-code-submit (never-log).
 * Auto-apply defaults to suggest-only. Bangla unreviewed/absent
 * (audit B-01): bn renders labelled English fallback, lang="en".
 * Slots: applied, suggestion, picker. variant: loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay; absent/unknown=default.
 */
const BN_REVIEWED = false;
/* bz-strings:begin */
const STRINGS = { en: {
heading:"Vouchers and coupon code",applied:"Applied saving {amount}",appliedNA:"Applied voucher",
cashback:"+ {amount} cashback after delivery, not deducted today. Credited {credit}.",
cashbackNA:"Cashback after delivery is not deducted from today's total.",
usable1:"{count} voucher usable for this cart",usableN:"{count} vouchers usable for this cart",
inel1:"{count} collected voucher not usable for this cart",inelN:"{count} collected vouchers not usable for this cart",
invite:"Add a voucher or coupon code",pending:"Rechecking applied vouchers",invalid:"A voucher no longer applies",
loading:"Loading vouchers",error:"Vouchers unavailable",appliedH:"Applied",suggestH:"Suggested voucher",
rankedSaving:"Host-ranked largest saving for this cart",notNow:"Not now",pickerH:"Usable for this cart",
auto:"Collected vouchers may apply automatically; remove one before placing the order if you prefer.",
codeH:"Coupon code",hint:"Have a code from a seller or campaign? Enter it here.",codeLabel:"Coupon code",
apply:"Apply code",checking:"Checking code",still:"Still checking",enterFirst:"Enter a code first.",
codeApplied:"{title} applied. Saving {amount} on this order.",
accepted:"Code accepted. The saving is shown with your applied vouchers.",
notRecog:"That code was not recognised. Check the spelling, or use a voucher above. No saving was applied; your total is unchanged.",
malformed:"Codes look like {format}. Check what you entered. No saving was applied.",
expired:"That voucher expired {when}. No saving was applied.",
belowMin:"That code needs {gap} more of {scope} to reach its {minimum} minimum. No saving was applied yet.",
already:"That voucher is already applied above, saving {amount}.",
stack:"That code cannot combine with {title}. Remove it first, or keep the larger saving of {amount}.",
payMethod:"That code applies when you pay with {method}. No saving was applied.",
locked:"Code entry is paused until {when} after several attempts. Your applied vouchers are unaffected.",
lockedNT:"Code entry is paused after several attempts. Your applied vouchers are unaffected.",
network:"We could not check that code. Your total is unchanged and nothing was applied. Try again, or continue without it.",
account:"Sign in to use that code, so the voucher can be saved to your account. No saving was applied.",
generic:"That code could not be applied. No saving was applied; your total is unchanged.",
was:"Was {amount}. No current saving is claimed while this is checked.",
wasNow:"Saving was {was}, now {now}. {reason}",
rMin:"The eligible subtotal fell below the minimum.",rCap:"The voucher cap was reached.",
rScope:"Fewer items in this cart are eligible.",rFee:"The delivery fee changed.",
rPay:"The payment method changed.",rZone:"The delivery area changed.",rGen:"Your cart changed.",
invLine:"This voucher no longer applies. Saving was {was}; now there is no saving from it.",
invGap:"Add {gap} more of {scope} to use it again.",delta:"Your total increased by {amount}.",
restored:"Voucher restored. Saving {amount} on this order.",
rechecked:"Voucher rechecked. Saving still {amount}.",ack:"Acknowledge",
errorBody:"No saving has been applied from these vouchers. Your total is unchanged.",
disabled:"Vouchers cannot be changed right now. Applied vouchers stay as shown." } };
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
ticket:'<path d="M3.8 7.2h16.4v3.2a2.6 2.6 0 0 0 0 5.2v3.2H3.8v-3.2a2.6 2.6 0 0 0 0-5.2Z"/><path d="M15.6 7.2v11.6"/>',
"chevron-down":'<path d="M6 9.5l6 6 6-6"/>',
"check-disc":'<circle cx="12" cy="12" r="8.4"/><path d="M8.2 12.4l2.6 2.6 5-5.4"/>',
"warning-triangle":'<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
"error-cross":'<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
"spinner-arc":'<path d="M12 4.4A7.6 7.6 0 1 1 4.4 12"/>'};
const icon=(k,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[k]}</svg>`;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
/* Alias block generated from the canonical token table (seat 85 s2.4):
   light var() fallbacks, dark media, explicit theme blocks. */
const TOK=[["surface","FFFDF7","1E1C1A"],["text","1D2A23","F7ECDE"],["text-muted","4C5A50","CDBFAC"],["border","D9CFB8","4B463F"],["border-strong","776F5C","958A7A"],["primary","09555B","1DA3C2"],["primary-soft","DCEEE9","1E3438"],["primary-text","06444A","41CBEB"],["success-text","2F611F","8BFD40"],["warning-text","7A4703","FFBD54"],["warning-tint","F6E7C8","3B2E19"],["danger-text","9C1F18","FF8E80"],["focus-inner","FFFFFF","0D1114"],["focus-ring","063F4A","A2D8FF"]];
const al=(i,v)=>TOK.map(t=>`--_${t[0]}:${v?`var(--bz-${t[0]},#${t[i]})`:"#"+t[i]};`).join("");
const CSS=`:host{${al(1,1)}--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;--_font-mono:var(--bz-font-mono,ui-monospace,"SF Mono",Consolas,monospace),"Noto Sans Bengali","Hind Siliguri",monospace;--_radius-md:var(--bz-radius-md,12px);--_control-h:var(--bz-control-h,max(44px,3rem));--_duration-1:var(--bz-duration-1,120ms);--_ease-standard:var(--bz-ease-standard,cubic-bezier(0.4,0,0.2,1));--_period-spinner:var(--bz-period-spinner,900ms);--_sp1:var(--bz-space-1,0.125rem);--_sp2:var(--bz-space-2,0.25rem);--_sp3:var(--bz-space-3,0.375rem);--_sp4:var(--bz-space-4,0.5rem);--_sp5:var(--bz-space-5,0.75rem);--_sp6:var(--bz-space-6,1rem);display:block;color-scheme:light;font-family:var(--_font);color:var(--_text)}
@media(prefers-color-scheme:dark){:host{${al(2,1)}color-scheme:dark}}
:host([theme="dark"]){${al(2,0)}color-scheme:dark}:host([theme="light"]){${al(1,0)}color-scheme:light}
*{box-sizing:border-box}.panel{background:var(--_surface);border:1px solid var(--_border-strong);border-radius:var(--_radius-md)}
.head{margin:0;font:inherit}.toggle{display:flex;align-items:center;gap:var(--_sp4);width:100%;min-height:56px;padding:var(--_sp5) var(--_sp6);background:none;border:0;border-radius:var(--_radius-md);color:inherit;font:inherit;text-align:start;cursor:pointer}
.tx{flex:1;min-width:0}.title{display:block;font-size:1rem;font-weight:700;line-height:1.35}
.summary{display:block;font-size:0.875rem;line-height:1.45;margin-top:var(--_sp1)}
.chev{flex:none;display:grid;place-items:center;transition:transform var(--_duration-1) var(--_ease-standard)}
.toggle[aria-expanded="true"] .chev{transform:rotate(180deg)}
.body{padding:var(--_sp2) var(--_sp6) var(--_sp6)}[hidden]{display:none!important}
.sec h4{margin:var(--_sp5) 0 var(--_sp4);font-size:0.8125rem;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--_text-muted);line-height:1.45}
:host([locale="bn"]) .sec h4{text-transform:none;letter-spacing:0}
.divider{border:0;border-top:1px dashed var(--_border);margin:var(--_sp5) 0 0}
.note,.msg,.block{font-size:0.875rem;line-height:1.45}.note{color:var(--_text-muted);margin:0 0 var(--_sp4)}
.block{border:1px solid var(--_border-strong);border-radius:10px;padding:var(--_sp5);margin:0 0 var(--_sp4)}
.block.warn{background:var(--_warning-tint);border-color:var(--_warning-text)}.block p{margin:0}.block p+p{margin-top:var(--_sp3)}
.row{display:flex;flex-wrap:wrap;gap:var(--_sp4)}
.field{flex:1 1 160px;min-width:0;display:flex;align-items:center;gap:var(--_sp4);min-height:max(48px,var(--_control-h));padding:0 var(--_sp5);background:var(--_surface);border:1.5px solid var(--_border-strong);border-radius:10px;color:var(--_text-muted)}
.field:focus-within{border-color:var(--_primary);outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.field.bad{border-color:var(--_danger-text);border-width:2px}
input{flex:1;min-width:0;border:0;outline:none;background:transparent;color:var(--_text);font-family:var(--_font-mono);font-size:1rem;font-weight:600;letter-spacing:.04em;padding:calc(var(--_sp4) + var(--_sp1)) 0}
:host([code-case="insensitive"]) input{text-transform:uppercase}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:var(--_sp4);min-height:max(48px,var(--_control-h));min-inline-size:104px;padding:var(--_sp3) var(--_sp6);background:var(--_surface);border:1.5px solid var(--_border-strong);border-radius:10px;color:var(--_primary-text);font:inherit;font-size:0.9375rem;font-weight:600;line-height:1.35;cursor:pointer}
.btn:hover:not([aria-disabled="true"]){background:var(--_primary-soft);border-color:var(--_primary)}
.btn[aria-disabled="true"]{background:var(--_primary-soft);color:var(--_text-muted);cursor:not-allowed}
.ghost{min-height:44px;min-inline-size:0;border-color:transparent;padding:var(--_sp3) var(--_sp5)}
button:focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.msg{display:flex;gap:var(--_sp4);align-items:flex-start;margin:var(--_sp3) 0 0}.msg svg{flex:none;margin-top:calc(var(--_sp1) / 2)}
.msg.err{color:var(--_danger-text)}.msg.warn{color:var(--_warning-text)}.msg.ok{color:var(--_success-text)}
.amt{white-space:nowrap;font-variant-numeric:tabular-nums}
.spin{display:inline-grid;place-items:center;animation:bzspin var(--_period-spinner) linear infinite}.panel[data-paused="true"] .spin{animation-play-state:paused}@keyframes bzspin{to{transform:rotate(360deg)}}
.skel{height:16px;border-radius:6px;background:var(--_primary-soft);margin:var(--_sp4) 0}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
::slotted(*){display:block;margin-bottom:var(--_sp4)}
@media(prefers-reduced-motion:reduce){:host{--_duration-1:0ms}.spin{animation:none}.chev{transition:none}}
:host([motion="reduce"]){--_duration-1:0ms}:host([motion="reduce"]) .spin{animation:none}
@media(forced-colors:active){.panel,.block,.field,.btn{background:Canvas;color:CanvasText;border-color:CanvasText}.divider{border-top:1px solid CanvasText}.field.bad{border:2px solid CanvasText}button:focus-visible,.field:focus-within{outline:3px solid Highlight;box-shadow:none}.msg,.note,.sec h4{color:CanvasText}.skel{background:Canvas;border:1px solid CanvasText}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
/* Design variants: .panel[data-variant] marker; default above
   unchanged. Chrome only; slotted vouchers keep own design. */
.panel{--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-mint:#E8F7EE;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;--_v-amber-soft:#FFE3B3;--_v-amber-dark:#E08A00;--_v-gold-pale:#FFF3CF;--_v-gold2:#FFE0A1;--_v-sand:#FFE7CF;--_accent:var(--bz-accent,#F0A202)}
.panel.dv{box-shadow:0 20px 44px color-mix(in srgb,var(--_v-ink) 28%,transparent)}
.panel.dv .toggle{padding:var(--_sp6)}
.panel.dv .title{font-size:1.1875rem;font-weight:800;letter-spacing:-.02em}
.panel.dv .chev{width:38px;height:38px}
.panel.dv .btn{font-weight:800;transition:transform var(--_duration-1) var(--_ease-standard)}
.panel.dv .btn:hover:not([aria-disabled="true"]){}
.panel.dv-loud-bazaar{background:var(--_v-cream);border:2px solid var(--_primary);border-radius:34px 34px 18px 18px;box-shadow:0 18px 36px color-mix(in srgb,var(--_v-marigold) 42%,transparent)}
.panel.dv-loud-bazaar .toggle{background:linear-gradient(120deg,var(--_primary),var(--_primary-text));color:var(--_v-cream);border-radius:32px 32px 22px 22px}
.panel.dv-loud-bazaar .title{text-transform:uppercase;letter-spacing:.02em}
.panel.dv-loud-bazaar .summary{display:inline-block;margin-top:var(--_sp3);padding:var(--_sp2) var(--_sp4);border-radius:999px;background:var(--_v-marigold);color:var(--_v-ink);font-weight:800}
.panel.dv-loud-bazaar .chev{border-radius:50%;background:var(--_v-gold);color:var(--_danger-text)}
.panel.dv-loud-bazaar .sec h4{color:var(--_danger-text);letter-spacing:.12em;border-bottom:2px dashed var(--_v-marigold);padding-bottom:var(--_sp3)}
.panel.dv-loud-bazaar .divider{border-top:2px dashed var(--_v-marigold)}
.panel.dv-loud-bazaar .field{background:var(--_v-paper);border:2px dashed var(--_primary);border-radius:999px;color:var(--_primary-text)}
.panel.dv-loud-bazaar .btn{background:linear-gradient(135deg,var(--_accent),var(--_v-amber-dark));border-color:transparent;border-radius:999px;color:var(--_v-ink);box-shadow:0 10px 22px color-mix(in srgb,var(--_v-marigold) 45%,transparent)}
.panel.dv-loud-bazaar .ghost{background:transparent;box-shadow:none;color:var(--_danger-text)}
.panel.dv-loud-bazaar .block{background:var(--_v-gold-soft);border:2px solid var(--_v-marigold);border-radius:16px}
.panel.dv-loud-bazaar .skel{background:var(--_v-mint)}
.panel.dv-premium-river{background:color-mix(in srgb,var(--_primary) 76%,var(--_v-night));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_accent) 44%,transparent);border-radius:8px}
.panel.dv-premium-river .toggle{border-bottom:1px solid color-mix(in srgb,var(--_accent) 40%,transparent);border-radius:0}
.panel.dv-premium-river .title{font-family:serif;font-weight:400;font-size:1.5rem;letter-spacing:0}
.panel.dv-premium-river .summary{color:color-mix(in srgb,var(--_v-cream) 78%,var(--_primary))}
.panel.dv-premium-river .chev{border:1px solid color-mix(in srgb,var(--_accent) 55%,transparent);border-radius:50%;color:var(--_accent)}
.panel.dv-premium-river .sec h4{color:var(--_accent);letter-spacing:.18em}
.panel.dv-premium-river .note{color:color-mix(in srgb,var(--_v-cream) 72%,var(--_primary))}
.panel.dv-premium-river .divider{border-top:1px solid color-mix(in srgb,var(--_accent) 36%,transparent)}
.panel.dv-premium-river .field{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 48%,transparent);border-radius:0;color:var(--_accent)}
.panel.dv-premium-river input{color:var(--_v-cream)}
.panel.dv-premium-river .btn{background:var(--_accent);border-color:transparent;border-radius:0;color:var(--_v-ink);letter-spacing:.13em;text-transform:uppercase;font-size:.8125rem}
.panel.dv-premium-river .ghost{background:transparent;color:var(--_accent)}
.panel.dv-premium-river .block{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 34%,transparent);border-radius:0}
.panel.dv-premium-river .msg{color:color-mix(in srgb,var(--_v-cream) 82%,var(--_primary))}
.panel.dv-premium-river .msg.ok{color:var(--_v-green-soft)}
.panel.dv-premium-river .msg.err{color:var(--_v-pink-soft)}
.panel.dv-premium-river .msg.warn{color:var(--_v-gold2)}
.panel.dv-premium-river .skel{background:color-mix(in srgb,var(--_v-cream) 14%,transparent)}
.panel.dv-neo-brutal{background:var(--_v-paper);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:10px 10px 0 var(--_v-ink)}
.panel.dv-neo-brutal .toggle{background:var(--_v-yellow);border-bottom:3px solid var(--_v-ink);border-radius:0}
.panel.dv-neo-brutal .title{text-transform:uppercase;font-weight:900}
.panel.dv-neo-brutal .summary{display:inline-block;margin-top:var(--_sp3);padding:var(--_sp2) var(--_sp4);background:var(--_v-pink);color:var(--_v-cream);border:2px solid var(--_v-ink);box-shadow:3px 3px 0 var(--_v-ink);font-weight:800}
.panel.dv-neo-brutal .chev{background:var(--_v-pink);color:var(--_v-cream);border:3px solid var(--_v-ink);box-shadow:3px 3px 0 var(--_v-ink)}
.panel.dv-neo-brutal .sec h4{display:inline-block;padding:var(--_sp2) var(--_sp4);background:var(--_v-blue-soft);color:var(--_v-ink);border:2px solid var(--_v-ink);letter-spacing:.1em}
.panel.dv-neo-brutal .note{color:var(--_v-ink)}
.panel.dv-neo-brutal .divider{border-top:3px solid var(--_v-ink)}
.panel.dv-neo-brutal .field{background:var(--_v-green-soft);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink);color:var(--_v-ink)}
.panel.dv-neo-brutal input{color:var(--_v-ink);text-transform:uppercase}
.panel.dv-neo-brutal .btn{background:var(--_v-pink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink);color:var(--_v-cream);text-transform:uppercase;letter-spacing:.06em}
.panel.dv-neo-brutal .ghost{background:var(--_v-lilac-soft);color:var(--_v-ink)}
.panel.dv-neo-brutal .block{background:var(--_v-amber-soft);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink)}
.panel.dv-neo-brutal .msg.err{color:var(--_v-red)}
.panel.dv-neo-brutal .msg.ok{color:var(--_v-green-dark)}
.panel.dv-neo-brutal .skel{background:var(--_v-pink-soft);border-radius:0}
.panel.dv-rickshaw-art{background:var(--_v-paper);border:2px solid color-mix(in srgb,var(--_v-green) 45%,transparent);border-radius:20px}
.panel.dv-rickshaw-art .toggle{padding-top:calc(var(--_sp6) + var(--_sp5));background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_primary) 78px 104px) top/100% 14px no-repeat,radial-gradient(circle at 50% 0,var(--_v-gold-pale),transparent 72%);border-radius:18px 18px 0 0}
.panel.dv-rickshaw-art .title{color:var(--_v-green-dark)}
.panel.dv-rickshaw-art .summary{color:var(--_v-red);font-weight:700}
.panel.dv-rickshaw-art .chev{background:var(--_v-green);color:var(--_v-cream);border:2px dashed var(--_v-gold);border-radius:50%}
.panel.dv-rickshaw-art .sec h4{color:var(--_v-red);letter-spacing:.1em}
.panel.dv-rickshaw-art .divider{border-top:3px dashed color-mix(in srgb,var(--_v-green) 50%,transparent)}
.panel.dv-rickshaw-art .field{background:var(--_v-gold-pale);border:3px dashed color-mix(in srgb,var(--_v-green) 55%,transparent);border-radius:16px;color:var(--_v-green)}
.panel.dv-rickshaw-art .btn{background:linear-gradient(135deg,var(--_v-green),var(--_v-green-dark));border-color:transparent;border-radius:13px;color:var(--_v-cream);box-shadow:0 5px 0 var(--_v-green-dark)}
.panel.dv-rickshaw-art .ghost{background:transparent;box-shadow:none;color:var(--_v-red)}
.panel.dv-rickshaw-art .block{background:var(--_v-mint);border:3px dashed color-mix(in srgb,var(--_v-red) 45%,transparent);border-radius:18px}
.panel.dv-rickshaw-art .skel{background:var(--_v-gold-soft)}
.panel.dv-swiss-grid{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-top:8px solid var(--_v-swiss);border-radius:0;box-shadow:none}
.panel.dv-swiss-grid .toggle{border-bottom:4px solid var(--_v-ink);border-radius:0}
.panel.dv-swiss-grid .title{font-size:1.375rem;letter-spacing:-.03em}
.panel.dv-swiss-grid .summary{color:var(--_v-swiss);text-transform:uppercase;letter-spacing:.08em;font-size:.75rem;font-weight:800}
.panel.dv-swiss-grid .chev{background:var(--_v-swiss);color:var(--_v-cream)}
.panel.dv-swiss-grid .sec h4{color:var(--_v-ink);border-inline-start:6px solid var(--_v-swiss);padding-inline-start:var(--_sp4);letter-spacing:.14em}
.panel.dv-swiss-grid .note{color:var(--_v-ink)}
.panel.dv-swiss-grid .divider{border-top:2px solid var(--_v-ink)}
.panel.dv-swiss-grid .field{background:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink)}
.panel.dv-swiss-grid input{color:var(--_v-ink)}
.panel.dv-swiss-grid .btn{background:var(--_v-swiss);border-color:transparent;border-radius:0;color:var(--_v-cream);text-transform:uppercase;letter-spacing:.08em}
.panel.dv-swiss-grid .ghost{background:transparent;color:var(--_v-ink);text-decoration:underline}
.panel.dv-swiss-grid .block{background:var(--_v-grey);border:0;border-inline-start:6px solid var(--_v-swiss);border-radius:0}
.panel.dv-swiss-grid .msg.err{color:var(--_v-swiss)}
.panel.dv-swiss-grid .skel{background:color-mix(in srgb,var(--_v-ink) 14%,var(--_v-grey));border-radius:0}
.panel.dv-night-market{background:linear-gradient(150deg,var(--_v-night),var(--_v-indigo));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 48%,transparent);border-radius:24px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 36%,transparent),0 22px 48px color-mix(in srgb,var(--_v-magenta) 30%,transparent)}
.panel.dv-night-market .toggle{border-radius:24px 24px 0 0}
.panel.dv-night-market .title{background:linear-gradient(90deg,var(--_v-lilac),var(--_v-magenta));-webkit-background-clip:text;background-clip:text;color:transparent}
.panel.dv-night-market .summary{color:color-mix(in srgb,var(--_v-cream) 72%,var(--_v-violet))}
.panel.dv-night-market .chev{background:color-mix(in srgb,var(--_v-cream) 9%,transparent);border:1px solid color-mix(in srgb,var(--_v-cream) 16%,transparent);border-radius:12px;color:var(--_v-lilac)}
.panel.dv-night-market .sec h4{color:var(--_v-lilac);letter-spacing:.16em}
.panel.dv-night-market .note{color:color-mix(in srgb,var(--_v-cream) 70%,var(--_v-violet))}
.panel.dv-night-market .divider{border-top:1px solid color-mix(in srgb,var(--_v-cream) 16%,transparent)}
.panel.dv-night-market .field{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_v-cream) 18%,transparent);border-radius:14px;color:var(--_v-lilac)}
.panel.dv-night-market input{color:var(--_v-cream)}
.panel.dv-night-market .btn{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));border-color:transparent;border-radius:15px;color:var(--_v-cream);box-shadow:0 14px 28px color-mix(in srgb,var(--_v-magenta) 38%,transparent)}
.panel.dv-night-market .ghost{background:transparent;box-shadow:none;color:var(--_v-lilac)}
.panel.dv-night-market .block{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_v-violet) 42%,transparent);border-radius:16px}
.panel.dv-night-market .msg{color:color-mix(in srgb,var(--_v-cream) 84%,var(--_v-violet))}
.panel.dv-night-market .msg.ok{color:var(--_v-green-soft)}
.panel.dv-night-market .msg.err{color:var(--_v-pink-soft)}
.panel.dv-night-market .msg.warn{color:var(--_v-gold2)}
.panel.dv-night-market .skel{background:color-mix(in srgb,var(--_v-violet) 34%,var(--_v-indigo))}
.panel.dv-deal-machine{background:var(--_v-cream2);color:var(--_v-ink);border:1px solid var(--_v-sand);border-radius:12px}
.panel.dv-deal-machine .toggle{padding:var(--_sp5) var(--_sp6);background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));color:var(--_v-cream);border-radius:12px 12px 0 0}
.panel.dv-deal-machine .title{text-transform:uppercase;font-weight:900;font-style:italic}
.panel.dv-deal-machine .summary{display:inline-block;margin-top:var(--_sp3);padding:var(--_sp2) var(--_sp4);border-radius:999px;background:var(--_v-yellow);color:var(--_v-ink);font-weight:900}
.panel.dv-deal-machine .chev{background:color-mix(in srgb,var(--_v-cream) 22%,transparent);border-radius:10px;color:var(--_v-cream)}
.panel.dv-deal-machine .body{padding:var(--_sp2) var(--_sp5) var(--_sp5)}
.panel.dv-deal-machine .sec h4{color:var(--_v-orange);letter-spacing:.1em;margin:var(--_sp4) 0 var(--_sp3)}
.panel.dv-deal-machine .note{color:color-mix(in srgb,var(--_v-ink) 74%,var(--_v-orange))}
.panel.dv-deal-machine .divider{border-top:2px dashed var(--_v-sand)}
.panel.dv-deal-machine .field{background:var(--_v-paper);border:2px solid var(--_v-orange);border-radius:9px;color:var(--_v-orange);box-shadow:0 8px 18px color-mix(in srgb,var(--_v-orange) 22%,transparent)}
.panel.dv-deal-machine input{color:var(--_v-ink)}
.panel.dv-deal-machine .btn{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));border-color:transparent;border-radius:9px;color:var(--_v-cream);text-transform:uppercase;letter-spacing:.05em;box-shadow:0 10px 20px color-mix(in srgb,var(--_v-orange) 34%,transparent)}
.panel.dv-deal-machine .ghost{background:transparent;box-shadow:none;color:var(--_v-orange)}
.panel.dv-deal-machine .block{background:linear-gradient(160deg,var(--_v-cream2),var(--_v-sand));border:1px solid var(--_v-sand);border-radius:14px}
.panel.dv-deal-machine .msg.err{color:var(--_v-red)}
.panel.dv-deal-machine .msg.ok{color:var(--_v-green-dark)}
.panel.dv-deal-machine .skel{background:var(--_v-sand)}
.panel.dv-soft-clay{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border:1px solid var(--_v-clay-pale);border-radius:32px;box-shadow:0 20px 40px color-mix(in srgb,var(--_v-clay) 22%,transparent)}
.panel.dv-soft-clay .toggle{border-radius:32px 32px 0 0}
.panel.dv-soft-clay .summary{color:var(--_v-clay);font-weight:700}
.panel.dv-soft-clay .chev{background:var(--_v-cream);border-radius:50%;color:var(--_v-clay);box-shadow:0 8px 18px color-mix(in srgb,var(--_v-clay) 24%,transparent)}
.panel.dv-soft-clay .sec h4{color:var(--_v-clay);letter-spacing:.1em}
.panel.dv-soft-clay .note{color:color-mix(in srgb,var(--_v-clay-ink) 72%,var(--_v-clay-bg))}
.panel.dv-soft-clay .divider{border-top:2px dashed var(--_v-clay-soft)}
.panel.dv-soft-clay .field{background:var(--_v-paper);border:1px solid var(--_v-clay-pale);border-radius:999px;color:var(--_v-clay);box-shadow:inset 0 6px 14px color-mix(in srgb,var(--_v-clay) 14%,transparent)}
.panel.dv-soft-clay input{color:var(--_v-clay-ink)}
.panel.dv-soft-clay .btn{background:var(--_v-clay-ink);border-color:transparent;border-radius:999px;color:var(--_v-clay-bg);box-shadow:0 14px 26px color-mix(in srgb,var(--_v-clay-ink) 34%,transparent)}
.panel.dv-soft-clay .ghost{background:transparent;box-shadow:none;color:var(--_v-clay)}
.panel.dv-soft-clay .block{background:linear-gradient(150deg,var(--_v-clay-pale),color-mix(in srgb,var(--_v-clay-soft) 55%,var(--_v-cream)));border:0;border-radius:24px;box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-cream) 62%,transparent)}
.panel.dv-soft-clay .msg.err{color:var(--_v-red)}
.panel.dv-soft-clay .msg.ok{color:var(--_v-green-dark)}
.panel.dv-soft-clay .skel{background:var(--_v-clay-pale)}
@media(prefers-reduced-motion:reduce){.panel.dv .btn{transition:none}.panel.dv .btn:hover:not([aria-disabled="true"]){}}
:host([motion="reduce"]) .panel.dv .btn{transition:none}
@media(forced-colors:active){.panel.dv,.panel.dv .toggle,.panel.dv .field,.panel.dv .block{background:Canvas;color:CanvasText;border-color:CanvasText;box-shadow:none}.panel.dv .title,.panel.dv .summary,.panel.dv .sec h4,.panel.dv .note,.panel.dv .msg{background:none;color:CanvasText}.panel.dv .chev{background:Canvas;color:CanvasText;border:1px solid CanvasText}.panel.dv .btn{background:ButtonFace;color:ButtonText;border:1px solid ButtonText;box-shadow:none}.panel.dv .divider{border-top:1px solid CanvasText}}
`;
const ATTRS="cart-context-id applied-saving-poisha applied-cashback-poisha applied-cashback-credit-label applied-count usable-count ineligible-count has-applied has-picker has-suggestion suggested-voucher-id suggestion-ranked-best auto-apply-mode expanded applied-state applied-voucher-id previous-saving-poisha change-reason invalidation-gap-poisha invalidation-scope-label total-delta-poisha acknowledgement-required code-state code-reason code-severity code-format-label code-case code-format code-gap-poisha code-minimum-poisha code-scope-label code-method-label code-applied-title code-saving-poisha code-expired-at unlock-at heading-level disabled disabled-label loading error error-label locale numerals motion theme variant".split(" ");
const PROPS=("cartContextId appliedSavingPoisha appliedCashbackPoisha appliedCashbackCreditLabel appliedCount usableCount ineligibleCount hasApplied hasPicker hasSuggestion suggestedVoucherId suggestionRankedBest autoApplyMode expanded appliedState appliedVoucherId previousSavingPoisha changeReason invalidationGapPoisha invalidationScopeLabel totalDeltaPoisha acknowledgementRequired codeState codeReason codeSeverity codeFormatLabel codeCase codeFormat codeGapPoisha codeMinimumPoisha codeScopeLabel codeMethodLabel codeAppliedTitle codeSavingPoisha codeExpiredAt unlockAt headingLevel disabled disabledLabel loading error errorLabel locale numerals motion theme variant codeValue strings summaryKind").split(" ");
const BOOLS=new Set("has-applied has-picker has-suggestion suggestion-ranked-best expanded acknowledgement-required disabled loading error".split(" "));
class BzCouponBox extends HTMLElement{
static get observedAttributes(){return ATTRS}
constructor(){super();this.attachShadow({mode:"open"});
this._open=false;this._ctl=false;this._built=false;this._code="";this._strings=null;
this._dismissed=null;this._hint=false;this._timer=0;this._still=false;this._seen=null;this._kind="invite";
this._off=false;this._docHidden=false;
this._onVis=()=>{this._docHidden=document.hidden;this._pauseSpin()};
for(const p of PROPS)
if(Object.prototype.hasOwnProperty.call(this,p)){const v=this[p];delete this[p];this[p]=v}}
connectedCallback(){if(!this._built)this._build();
if(this.hasAttribute("expanded")){this._ctl=true;this._open=true}this._render();this._watchSpin()}
_watchSpin(){document.addEventListener("visibilitychange",this._onVis);
this._docHidden=document.hidden;
if(!this._spinIo&&typeof IntersectionObserver!=="undefined"){
this._off=true;/* paused until the observer first reports */
this._spinIo=new IntersectionObserver(es=>{
this._off=!es[0]?.isIntersecting;this._pauseSpin()});
this._spinIo.observe(this.$.panel)}
this._pauseSpin()}
_unwatchSpin(){document.removeEventListener("visibilitychange",this._onVis);
this._spinIo?.disconnect();this._spinIo=null}
_pauseSpin(){if(this.$?.panel)this.$.panel.dataset.paused=String(this._off||this._docHidden)}
disconnectedCallback(){this._unwatchSpin();clearTimeout(this._timer);this._code="";
const i=this.shadowRoot.querySelector("input");if(i)i.value=""}
attributeChangedCallback(n,_o,v){
if(n==="expanded"){this._ctl=true;this._open=v!==null}
if(n==="cart-context-id")this._dismissed=null;
if(n==="code-state"&&v==="applied"){this._code="";this._hint=false;
const i=this.shadowRoot.querySelector("input");if(i)i.value=""}
if(this._built)this._render()}
get codeValue(){return this._code}
set codeValue(v){this._code=String(v??"");const i=this.shadowRoot.querySelector("input");if(i)i.value=this._code}
get strings(){return this._strings}
set strings(v){this._strings=v&&typeof v==="object"?v:null;if(this._built)this._render()}
get summaryKind(){return this._kind}
get expanded(){return this._open}
set expanded(v){this._ctl=true;this._open=!!v;
if(v)this.setAttribute("expanded","");else this.removeAttribute("expanded");
if(this._built)this._render()}
_build(){this._built=true;
this.shadowRoot.innerHTML=`<style>${CSS}</style><div class="panel" id="panel"><div id="hd"></div>
<div class="body" id="bd" hidden><p class="note" id="tn" hidden></p>
<div id="sk" hidden><div class="skel"></div><div class="skel"></div></div>
<section class="sec" id="as" hidden><h4 id="ah"></h4><div id="wn"></div><slot name="applied"></slot></section>
<section class="sec" id="ss" hidden><h4 id="sh"></h4><p class="note" id="ranked" hidden></p><slot name="suggestion"></slot><button type="button" class="btn ghost" id="nn"></button></section>
<section class="sec" id="ps" hidden><h4 id="ph"></h4><slot name="picker"></slot></section>
<div id="cw"><hr class="divider" aria-hidden="true"><section class="sec"><h4 id="ch"></h4>
<p class="note" id="hint"></p><label class="sr" for="inp" id="lb"></label>
<div class="row"><div class="field" id="fld">${icon("ticket",18)}<input id="inp" type="text" dir="ltr" autocomplete="off" spellcheck="false" aria-describedby="hint msg"></div>
<button type="button" class="btn" id="ap"></button></div><p class="msg" id="msg" hidden></p></section></div>
<div id="ew" hidden></div></div><p class="sr" role="status" aria-live="polite" id="lv"></p></div>`;
this.$={};for(const el of this.shadowRoot.querySelectorAll("[id]"))this.$[el.id]=el;
this.$.ap.addEventListener("click",()=>this._submit("button"));
this.$.inp.addEventListener("input",()=>{this._code=this.$.inp.value;this._hint=false});
this.$.inp.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();this._submit("enter")}});
this.$.nn.addEventListener("click",()=>{if(this.has("disabled"))return;
const ev=new CustomEvent("bz-coupon-suggestion-dismiss",{bubbles:true,composed:true,cancelable:true,
detail:{cartContextId:this._id("cart-context-id"),voucherId:this._id("suggested-voucher-id"),source:"button"}});
if(this.dispatchEvent(ev)){this._dismissed=this.getAttribute("cart-context-id")||"";this._render()}})}
g(a){return this.getAttribute(a)}has(a){return this.hasAttribute(a)}
_id(a){const v=this.g(a);return v&&!/\s/.test(v)&&v.length<=128?v:null}
_i(a){const v=this.g(a);return v!==null&&/^(0|[1-9]\d*)$/.test(v)&&Number.isSafeInteger(+v)?+v:null}
_e(a,l,d){const v=this.g(a);return l.includes(v)?v:d}
_t(k,vars={}){let tpl=STRINGS.en[k]||k;const o=this._strings?.[k];
if(typeof o==="string"){const ph=s=>[...s.matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort().join(",");
if(ph(o)===ph(tpl))tpl=o}
return tpl.replace(/\{(\w+)\}/g,(_,x)=>vars[x]??"")}
_m(p,sign=""){return `${sign}৳${bzMoney(p,bzSys(this,"M",bzLocale(this)),false)}`}
_h(s){return esc(s).replace(/(−?৳[0-9০-৯,]+(?:\.[0-9০-৯]+)?)/g,'<bdi class="amt">$1</bdi>')}
_set(el,html){if(el._h===html)return false;el._h=html;el.innerHTML=html;return true}
_date(a){const v=this.g(a);
if(!v||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})$/.test(v))return null;
const d=new Date(v);if(Number.isNaN(d))return null;
const p=Object.fromEntries(new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Dhaka",day:"numeric",month:"short",year:"numeric",hour:"numeric",minute:"2-digit",second:"2-digit",hour12:true}).formatToParts(d).map(x=>[x.type,x.value]));
return `${p.day} ${p.month} ${p.year}, ${p.hour}:${p.minute}${p.second!=="00"?":"+p.second:""} ${p.dayPeriod.toLowerCase()} (Asia/Dhaka)`}
_submit(source){
const st=this._e("code-state",["idle","checking","applied","error","locked"],"idle");
if(this.has("disabled")||this.has("loading")||this.has("error")||st==="checking"||st==="locked")return;
let code=bzFold(this._code).replace(/[\u200B\u200C\u200D\uFEFF]/g,"").trim();
if(this.g("code-format")==="grouped")code=code.replace(/[\s-]/g,"");
if(this.g("code-case")==="insensitive")code=code.toUpperCase();
if(!code){this._hint=true;this._render();this.$.inp.focus();return}
this._hint=false;
this.dispatchEvent(new CustomEvent("bz-coupon-code-submit",{bubbles:true,composed:true,cancelable:false,
detail:{cartContextId:this._id("cart-context-id"),code,source}}))}
_codeMsg(){
const st=this._e("code-state",["idle","checking","applied","error","locked"],"idle");
if(this._hint)return{kind:"hint",text:this._t("enterFirst")};
if(st==="checking")return{kind:"info",text:this._t(this._still?"still":"checking")};
if(st==="applied"){const ti=this.g("code-applied-title"),amt=this._i("code-saving-poisha");
return{kind:"ok",text:ti&&amt>0?this._t("codeApplied",{title:ti,amount:this._m(amt)}):this._t("accepted")}}
if(st!=="error"&&st!=="locked")return null;
const kind=this._e("code-severity",["error","warning"],"error")==="warning"?"warn":"err";
const gap=this._i("code-gap-poisha"),min=this._i("code-minimum-poisha"),amt=this._i("code-saving-poisha");
const scope=this.g("code-scope-label"),ti=this.g("code-applied-title");let text;
switch(st==="locked"?"locked":this._e("code-reason",["not-recognised","malformed","expired-own","below-minimum","already-applied","stack-conflict","payment-method","locked","network-unknown","account-required"],null)){
case"not-recognised":text=this._t("notRecog");break;
case"malformed":text=this.g("code-format-label")?this._t("malformed",{format:this.g("code-format-label")}):this._t("generic");break;
case"expired-own":text=this._date("code-expired-at")?this._t("expired",{when:this._date("code-expired-at")}):this._t("generic");break;
case"below-minimum":text=gap!==null&&min!==null&&scope?this._t("belowMin",{gap:this._m(gap),scope,minimum:this._m(min)}):this._t("generic");break;
case"already-applied":text=amt>0?this._t("already",{amount:this._m(amt)}):this._t("generic");break;
case"stack-conflict":text=ti&&amt>0?this._t("stack",{title:ti,amount:this._m(amt)}):this._t("generic");break;
case"payment-method":text=this.g("code-method-label")?this._t("payMethod",{method:this.g("code-method-label")}):this._t("generic");break;
case"locked":text=this._date("unlock-at")?this._t("locked",{when:this._date("unlock-at")}):this._t("lockedNT");break;
case"network-unknown":text=this._t("network");break;
case"account-required":text=this._t("account");break;
default:text=this._t("generic")}
return{kind,text}}
_summary(){
if(this.has("loading"))return["loading",this._t("loading")];
if(this.has("error"))return["error",this._t("error")];
const aSt=this._e("applied-state",["applied","pending","changed","invalidated","restored"],null);
if(aSt==="pending")return["pending",this._t("pending")];
if(aSt==="invalidated")return["invalidated",this._t("invalid")];
const saving=this._i("applied-saving-poisha");
if(this.has("has-applied")||(this._i("applied-count")||0)>0||saving!==null){
let text=saving>0?this._t("applied",{amount:this._m(saving,"−")}):this._t("appliedNA");
const cb=this._i("applied-cashback-poisha"),credit=this.g("applied-cashback-credit-label");
if(cb>0)text+=" "+(credit?this._t("cashback",{amount:this._m(cb),credit}):this._t("cashbackNA"));
return["applied",text]}
const sys=bzSys(this,"P",bzLocale(this)),u=this._i("usable-count"),n=this._i("ineligible-count");
if(u>0)return["usable",this._t(u===1?"usable1":"usableN",{count:bzCount(u,sys)})];
if(n>0)return["ineligible",this._t(n===1?"inel1":"inelN",{count:bzCount(n,sys)})];
return["invite",this._t("invite")]}
_wasNow(){
const aSt=this._e("applied-state",["applied","pending","changed","invalidated","restored"],null);
const was=this._i("previous-saving-poisha"),now=this._i("applied-saving-poisha"),lines=[];
if(aSt==="pending"&&was!==null)lines.push(this._t("was",{amount:this._m(was,"−")}));
if(aSt==="pending"&&this._still)lines.push(this._t("still"));
if(aSt==="changed"&&was!==null&&now!==null){
const r={"below-minimum":"rMin","cap-reached":"rCap","scope-shrank":"rScope","fee-changed":"rFee","payment-method":"rPay","zone-changed":"rZone"}[this.g("change-reason")]||"rGen";
lines.push(this._t("wasNow",{was:this._m(was),now:this._m(now),reason:this._t(r)}))}
if(aSt==="invalidated"){
if(was!==null)lines.push(this._t("invLine",{was:this._m(was)}));
const gap=this._i("invalidation-gap-poisha"),scope=this.g("invalidation-scope-label");
if(gap>0&&scope)lines.push(this._t("invGap",{gap:this._m(gap),scope}));
const d=this._i("total-delta-poisha");if(d>0)lines.push(this._t("delta",{amount:this._m(d)}))}
if(aSt==="restored"&&now>0)lines.push(this._t("restored",{amount:this._m(now)}));
return[aSt,lines]}
_render(){if(!this._built)return;const $=this.$,locale=bzLocale(this);
$.panel.lang=locale==="bn"&&!BN_REVIEWED&&!this._strings?"en":locale;
const dv=["loud-bazaar","premium-river","neo-brutal","rickshaw-art","swiss-grid","night-market","deal-machine","soft-clay"].includes(this.g("variant"))?this.g("variant"):null;
$.panel.dataset.variant=dv??"default";$.panel.className="panel"+(dv?` dv dv-${dv}`:"");
const level=this._e("heading-level",["2","3","4","5","6","none"],"3");
if($.hd.dataset.level!==level){const foc=$.hd.contains(this.shadowRoot.activeElement);
$.hd.dataset.level=level;const tag=level==="none"?"div":`h${level}`;
$.hd.innerHTML=`<${tag} class="head"><button type="button" class="toggle" id="tg" aria-controls="bd" aria-expanded="false" aria-label="Vouchers and coupon code">${icon("ticket",20)}<span class="tx"><span class="title"></span><span class="summary"></span></span><span class="chev">${icon("chevron-down",18)}</span></button></${tag}>`;
$.tg=$.hd.querySelector(".toggle");
$.tg.addEventListener("click",()=>{const prev=this._open;
const ev=new CustomEvent("bz-coupon-toggle",{bubbles:true,composed:true,cancelable:true,
detail:{cartContextId:this._id("cart-context-id"),value:!prev,previousValue:prev,source:"user"}});
if(!this.dispatchEvent(ev))return;
if(!this._ctl){this._open=!prev;this._render()}});
if(foc)$.tg.focus()}
const[kind,summary]=this._summary();this._kind=kind;
$.hd.querySelector(".title").textContent=this._t("heading");
this._set($.hd.querySelector(".summary"),this._h(summary));
$.tg.setAttribute("aria-expanded",String(this._open));
$.tg.setAttribute("aria-label",`${this._t("heading")}. ${summary.replace(/৳([0-9০-৯,]+(?:\.[0-9০-৯]+)?)/g,"$1 taka")}`);
$.bd.hidden=!this._open;
const loading=this.has("loading"),error=this.has("error"),disabled=this.has("disabled");
const st=this._e("code-state",["idle","checking","applied","error","locked"],"idle");
const[aSt,lines]=this._wasNow();
$.panel.setAttribute("aria-busy",String(loading||st==="checking"||aSt==="pending"));
$.sk.hidden=!loading;
const auto=this._e("auto-apply-mode",["suggest-only","auto-apply"],"suggest-only")==="auto-apply";
$.tn.hidden=!(disabled||auto)||loading||error;
$.tn.textContent=disabled?(this.g("disabled-label")||this._t("disabled")):auto?this._t("auto"):"";
$.as.hidden=loading||!(this.has("has-applied")||lines.length);
$.ah.textContent=this._t("appliedH");
const wnChanged=this._set($.wn,lines.length?`<div class="block${aSt==="invalidated"?" warn":""}">${lines.map((l,i)=>`<p>${i===0&&aSt==="invalidated"?icon("warning-triangle",16)+" ":""}${this._h(l)}</p>`).join("")}${this.has("acknowledgement-required")&&(aSt==="invalidated"||aSt==="changed")?`<button type="button" class="btn ghost" id="ack">${esc(this._t("ack"))}</button>`:""}</div>`:"");
if(wnChanged)$.wn.querySelector("#ack")?.addEventListener("click",()=>{
this.dispatchEvent(new CustomEvent("bz-voucher-acknowledge",{bubbles:true,composed:true,cancelable:false,
detail:{voucherId:this._id("applied-voucher-id"),value:this._i("applied-saving-poisha"),previousValue:this._i("previous-saving-poisha"),currency:"BDT",reason:this._e("change-reason",["below-minimum","cap-reached","scope-shrank","fee-changed","payment-method","zone-changed"],null)}}))});
const dismissed=this._dismissed!==null&&this._dismissed===(this.g("cart-context-id")||"");
$.ss.hidden=loading||error||!this.has("has-suggestion")||dismissed;
$.sh.textContent=this._t("suggestH");$.ranked.hidden=!this.has("suggestion-ranked-best");
$.ranked.textContent=this._t("rankedSaving");$.nn.textContent=this._t("notNow");
$.nn.setAttribute("aria-disabled",String(disabled));
$.ps.hidden=loading||error||!this.has("has-picker");$.ph.textContent=this._t("pickerH");
$.cw.hidden=loading||error;$.ch.textContent=this._t("codeH");
$.hint.textContent=this._t("hint");$.lb.textContent=this._t("codeLabel");$.inp.setAttribute("aria-label",this._t("codeLabel"));
$.inp.setAttribute("autocapitalize",this.g("code-case")==="insensitive"?"characters":"off");
$.inp.disabled=disabled;
const msg=this._codeMsg();$.msg.hidden=!msg;
if(msg){$.msg.className=`msg ${msg.kind==="err"?"err":msg.kind==="warn"?"warn":msg.kind==="ok"?"ok":""}`;
const ic=msg.kind==="err"?icon("error-cross",16):msg.kind==="warn"?icon("warning-triangle",16):msg.kind==="ok"?icon("check-disc",16):"";
this._set($.msg,`${ic}<span>${this._h(msg.text)}</span>`)}
if(msg?.kind==="err")$.inp.setAttribute("aria-invalid","true");else $.inp.removeAttribute("aria-invalid");
$.fld.classList.toggle("bad",msg?.kind==="err");
$.ap.setAttribute("aria-disabled",String(disabled||st==="checking"||st==="locked"));
this._set($.ap,st==="checking"?`<span class="spin">${icon("spinner-arc",18)}</span>${esc(this._t("checking"))}`:esc(this._t("apply")));
$.ew.hidden=!error;
if(error)this._set($.ew,`<div class="block"><p>${icon("error-cross",18)} <strong>${esc(this._t("error"))}</strong></p><p>${esc(this.g("error-label")||this._t("errorBody"))}</p></div>`);
const pending=st==="checking"||aSt==="pending";
if(pending&&!this._timer)this._timer=setTimeout(()=>{this._timer=0;this._still=true;this._render()},3000);
else if(!pending){clearTimeout(this._timer);this._timer=0;this._still=false}
const seen=`${aSt}|${st}|${this.g("code-reason")}|${summary}`;
if(this._seen!==null&&this._seen!==seen){
const savingNow=this._i("applied-saving-poisha");
const say=lines.length&&aSt!=="pending"?lines.join(" "):this._prevASt==="pending"&&(aSt==="applied"||aSt===null)&&savingNow>0?this._t("rechecked",{amount:this._m(savingNow)}):msg&&(st==="error"||st==="locked"||st==="applied")?msg.text:null;
if(say){$.lv.textContent="";requestAnimationFrame(()=>{$.lv.textContent=say})}}
this._seen=seen;this._prevASt=aSt}}
for(let i=0;i<ATTRS.length;i++){const a=ATTRS[i];if(a==="expanded")continue;
Object.defineProperty(BzCouponBox.prototype,PROPS[i],{
get(){return BOOLS.has(a)?this.hasAttribute(a):this.getAttribute(a)},
set(v){if(BOOLS.has(a)){if(v)this.setAttribute(a,"");else this.removeAttribute(a)}
else if(v===null||v===undefined)this.removeAttribute(a);else this.setAttribute(a,String(v))}})}
if(!customElements.get("bz-coupon-box"))customElements.define("bz-coupon-box",BzCouponBox);
