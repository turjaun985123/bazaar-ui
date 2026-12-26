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
 * bz-checkout-section-toggle, bz-checkout-section-continue. Variant: loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay; absent/unknown=default.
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
const CSS = `:host{${al(1,1)}--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;--_radius-lg:var(--bz-radius-lg,16px);--_radius-md:var(--bz-radius-md,12px);--_radius-sm:var(--bz-radius-sm,8px);--_radius-pill:var(--bz-radius-pill,999px);--_shadow-1:var(--bz-shadow-1,0 1px 2px rgb(23 32 28/.06),0 1px 3px rgb(23 32 28/.08));display:block;container-type:inline-size;container-name:bz-panel;--_sp-1:var(--bz-space-1,0.125rem);--_sp-3:var(--bz-space-3,0.375rem);--_sp-4:var(--bz-space-4,0.5rem);--_sp-5:var(--bz-space-5,0.75rem);--_sp-6:var(--bz-space-6,1rem);--_sp-7:var(--bz-space-7,1.25rem);--_sp-8:var(--bz-space-8,1.5rem);--_sp-13:var(--bz-space-13,5rem);color-scheme:light;font-family:var(--_font);color:var(--_text);--_accent:var(--bz-accent,#F0A202);--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold2:#F6B51E;--_v-marigold-dark:#E08A00;--_v-amber:#FFC300;--_v-honey:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#F7C65C;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-night2:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-lilac-soft:#E3D7FF;--_v-pink-soft:#FFC7D6;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-sand:#FFD9B8;--_v-sand2:#FFE7CF;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-clay-pale2:#FFE3CF;--_v-mint:#E8F7EE;--_v-teal-soft:#C7F0EA;--_v-mint-soft:#BFE0D6;--_v-gold-pale:#FFF3CF;--_v-amber-soft:#FFE3B3;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-rose:#FDE8EC;}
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
/* Design variants: .panel[data-variant] marker; default design above
   unchanged. Chrome only: panel, head banner, step disc, status,
   chip, edit, summary, footer, continue, error, skeleton; slotted
   controls keep their own design. */
.panel.dv{position:relative}
.panel.dv h2,.panel.dv h3{font-size:1.25rem;font-weight:800;letter-spacing:-.02em}
.panel.dv .disc{inline-size:40px;block-size:40px;font-size:1rem;font-weight:800}
.panel.dv .status{font-weight:700}
.panel.dv .summary{font-weight:600}
.panel.dv .cont{}
.panel.dv .edit{}
@media(hover:hover) and (pointer:fine){.panel.dv .cont:hover{}.panel.dv .edit:hover{}}
@media(prefers-reduced-motion:reduce){.panel.dv .cont,.panel.dv .edit{transition:none}.panel.dv .cont:hover,.panel.dv .edit:hover{}}
.panel.dv-loud-bazaar{background:var(--_v-cream);border:2px solid var(--_v-marigold-dark);border-radius:30px;box-shadow:0 18px 36px color-mix(in srgb,var(--_v-marigold2) 30%,transparent)}
.panel.dv-loud-bazaar .head{background:linear-gradient(120deg,var(--_primary),var(--_primary-text));border-radius:22px 22px 22px 6px;padding:var(--_sp-5);color:var(--_on-primary)}
.panel.dv-loud-bazaar h2,.panel.dv-loud-bazaar h3,.panel.dv-loud-bazaar .reason,.panel.dv-loud-bazaar .opt,.panel.dv-loud-bazaar .chev{color:var(--_on-primary)}
.panel.dv-loud-bazaar .status{color:var(--_v-honey);letter-spacing:.1em;text-transform:uppercase;font-size:.75rem}
.panel.dv-loud-bazaar .disc{border-radius:20px 20px 8px 8px;background:linear-gradient(180deg,var(--_accent),var(--_v-amber));border:2px solid var(--_v-cream);color:var(--_v-ink)}
.panel.dv-loud-bazaar .disc.complete{background:var(--_v-green);color:var(--_v-paper)}
.panel.dv-loud-bazaar .disc.needs-attention,.panel.dv-loud-bazaar .disc.stale{background:var(--_v-pink);color:var(--_v-paper)}
.panel.dv-loud-bazaar .disc.error{background:var(--_v-red);color:var(--_v-paper)}
.panel.dv-loud-bazaar .chip{background:var(--_v-yellow);color:var(--_v-ink);transform:rotate(-2deg)}
.panel.dv-loud-bazaar .edit{background:color-mix(in srgb,var(--_on-primary) 16%,transparent);color:var(--_on-primary);border-radius:999px}
.panel.dv-loud-bazaar .edit:hover{background:color-mix(in srgb,var(--_on-primary) 28%,transparent)}
.panel.dv-loud-bazaar .summary{background:linear-gradient(120deg,var(--_v-mint),var(--_v-teal-soft));border:2px dashed var(--_v-marigold-dark);border-radius:16px;padding:var(--_sp-5)}
.panel.dv-loud-bazaar .foot{border-block-start:2px dashed var(--_v-marigold2)}
.panel.dv-loud-bazaar .cont{background:linear-gradient(135deg,var(--_primary),var(--_primary-text));border:0;border-radius:999px;color:var(--_on-primary);box-shadow:0 12px 24px color-mix(in srgb,var(--_primary) 38%,transparent)}
.panel.dv-loud-bazaar .cont:hover{color:var(--_on-primary);border-color:transparent}
.panel.dv-loud-bazaar .errbox{border-width:2px;border-radius:16px}
.panel.dv-loud-bazaar .skel{background:var(--_v-mint-soft)}
.panel.dv-premium-river{background:linear-gradient(160deg,color-mix(in srgb,var(--_primary) 72%,var(--_v-night)),var(--_v-night));border:1px solid color-mix(in srgb,var(--_accent) 45%,transparent);border-radius:10px;color:var(--_v-cream);box-shadow:0 22px 44px color-mix(in srgb,var(--_v-night) 55%,transparent)}
.panel.dv-premium-river .head{border-block-end:1px solid color-mix(in srgb,var(--_accent) 36%,transparent);padding-block-end:var(--_sp-5)}
.panel.dv-premium-river h2,.panel.dv-premium-river h3{font-family:serif;font-weight:400;font-size:1.5rem;color:var(--_v-cream)}
.panel.dv-premium-river .status{color:var(--_accent);letter-spacing:.14em;text-transform:uppercase;font-size:.75rem}
.panel.dv-premium-river .reason,.panel.dv-premium-river .summary{color:var(--_v-cream)}
.panel.dv-premium-river .opt,.panel.dv-premium-river .chev,.panel.dv-premium-river .note{color:color-mix(in srgb,var(--_v-cream) 72%,var(--_primary))}
.panel.dv-premium-river .disc{border-radius:50%;background:transparent;border:1px solid var(--_accent);color:var(--_accent)}
.panel.dv-premium-river .disc.complete{background:linear-gradient(150deg,var(--_v-gold),var(--_accent));border-color:transparent;color:var(--_v-ink)}
.panel.dv-premium-river .disc.needs-attention,.panel.dv-premium-river .disc.stale{background:transparent;border-color:var(--_v-pink-soft);color:var(--_v-pink-soft)}
.panel.dv-premium-river .disc.error{background:var(--_v-red);border-color:transparent;color:var(--_v-paper)}
.panel.dv-premium-river .chip{background:var(--_accent);color:var(--_v-ink);border-radius:2px;letter-spacing:.08em;text-transform:uppercase}
.panel.dv-premium-river .edit{border:1px solid color-mix(in srgb,var(--_accent) 48%,transparent);color:var(--_accent);border-radius:2px}
.panel.dv-premium-river .edit:hover{background:color-mix(in srgb,var(--_accent) 14%,transparent)}
.panel.dv-premium-river .summary{font-family:serif;font-size:1.0625rem;border-inline-start:2px solid var(--_accent);padding-inline-start:var(--_sp-5)}
.panel.dv-premium-river .foot{border-block-start:1px solid color-mix(in srgb,var(--_accent) 36%,transparent)}
.panel.dv-premium-river .cont{background:var(--_accent);border:0;border-radius:2px;color:var(--_v-ink);letter-spacing:.13em;text-transform:uppercase;font-size:.875rem}
.panel.dv-premium-river .cont:hover{color:var(--_v-ink);border-color:transparent}
.panel.dv-premium-river .errbox{background:color-mix(in srgb,var(--_v-red) 22%,var(--_v-night));border-color:var(--_v-pink-soft);border-radius:2px;color:var(--_v-cream)}
.panel.dv-premium-river .errbox strong{color:var(--_v-pink-soft)}
.panel.dv-premium-river .skel{background:color-mix(in srgb,var(--_v-cream) 14%,transparent)}
.panel.dv-premium-river button:focus-visible,.panel.dv-premium-river h2:focus-visible,.panel.dv-premium-river h3:focus-visible{outline:3px solid var(--_accent);outline-offset:2px}
.panel.dv-neo-brutal{background:var(--_v-paper);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:8px 8px 0 var(--_v-ink)}
.panel.dv-neo-brutal .head{border-block-end:3px solid var(--_v-ink);padding-block-end:var(--_sp-5)}
.panel.dv-neo-brutal h2,.panel.dv-neo-brutal h3{color:var(--_v-ink);font-weight:900;text-transform:uppercase}
.panel.dv-neo-brutal .status{color:var(--_v-ink);text-transform:uppercase;letter-spacing:.06em}
.panel.dv-neo-brutal .status.needs-attention,.panel.dv-neo-brutal .status.error{color:var(--_v-pink)}
.panel.dv-neo-brutal .reason,.panel.dv-neo-brutal .opt,.panel.dv-neo-brutal .chev,.panel.dv-neo-brutal .note{color:var(--_v-ink)}
.panel.dv-neo-brutal .opt{text-transform:uppercase}
.panel.dv-neo-brutal .disc{background:var(--_v-yellow);border:3px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-ink);color:var(--_v-ink)}
.panel.dv-neo-brutal .disc.complete{background:var(--_v-green-soft);color:var(--_v-ink)}
.panel.dv-neo-brutal .disc.needs-attention{background:var(--_v-pink);color:var(--_v-paper)}
.panel.dv-neo-brutal .disc.stale{background:var(--_v-amber-soft);color:var(--_v-ink)}
.panel.dv-neo-brutal .disc.error{background:var(--_v-red);color:var(--_v-paper)}
.panel.dv-neo-brutal .chip{background:var(--_v-pink);color:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:0;box-shadow:3px 3px 0 var(--_v-ink);transform:rotate(-2deg);text-transform:uppercase}
.panel.dv-neo-brutal .edit{background:var(--_v-pink-soft);border:3px solid var(--_v-ink);border-radius:0;box-shadow:3px 3px 0 var(--_v-ink);color:var(--_v-ink);text-transform:uppercase}
.panel.dv-neo-brutal .edit:hover{background:var(--_v-yellow)}
.panel.dv-neo-brutal .summary{background:var(--_v-blue-soft);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink);padding:var(--_sp-5);color:var(--_v-ink)}
.panel.dv-neo-brutal .foot{border-block-start:3px solid var(--_v-ink)}
.panel.dv-neo-brutal .cont{background:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-pink);color:var(--_v-yellow);text-transform:uppercase;letter-spacing:.07em}
.panel.dv-neo-brutal .cont:hover{color:var(--_v-yellow);border-color:var(--_v-ink)}
.panel.dv-neo-brutal .errbox{background:var(--_v-rose);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink);color:var(--_v-ink)}
.panel.dv-neo-brutal .errbox strong{color:var(--_v-red)}
.panel.dv-neo-brutal .skel{background:var(--_v-grey);border:2px solid var(--_v-ink);border-radius:0}
.panel.dv-rickshaw-art{background:var(--_v-paper);border:2px solid color-mix(in srgb,var(--_v-green) 35%,transparent);border-radius:22px;padding-block-start:calc(var(--_sp-8) + var(--_sp-5));box-shadow:0 16px 32px color-mix(in srgb,var(--_v-green) 18%,transparent)}
.panel.dv-rickshaw-art::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:14px;border-radius:20px 20px 0 0;background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_primary) 78px 104px)}
.panel.dv-rickshaw-art h2,.panel.dv-rickshaw-art h3{color:var(--_v-green-dark)}
.panel.dv-rickshaw-art .status{color:var(--_v-red);letter-spacing:.1em;text-transform:uppercase;font-size:.75rem}
.panel.dv-rickshaw-art .opt{color:var(--_v-red)}
.panel.dv-rickshaw-art .disc{border-radius:50%;border:3px dashed color-mix(in srgb,var(--_v-green) 55%,transparent);background:radial-gradient(circle at 50% 38%,var(--_v-gold-pale),var(--_v-amber-soft));color:var(--_v-green)}
.panel.dv-rickshaw-art .disc.complete{background:var(--_v-green);border-style:solid;border-color:var(--_v-paper);color:var(--_v-paper)}
.panel.dv-rickshaw-art .disc.needs-attention,.panel.dv-rickshaw-art .disc.stale{background:var(--_v-yellow);border-style:solid;color:var(--_v-ink)}
.panel.dv-rickshaw-art .disc.error{background:var(--_v-red);border-style:solid;color:var(--_v-paper)}
.panel.dv-rickshaw-art .chip{background:var(--_v-red);color:var(--_v-paper);transform:rotate(2deg)}
.panel.dv-rickshaw-art .edit{background:color-mix(in srgb,var(--_v-green) 10%,var(--_v-paper));color:var(--_v-red);border-radius:999px}
.panel.dv-rickshaw-art .edit:hover{background:var(--_v-gold-pale)}
.panel.dv-rickshaw-art .summary{background:radial-gradient(circle at 50% 0,var(--_v-gold-pale),var(--_v-paper) 75%);border:3px dashed color-mix(in srgb,var(--_v-green) 45%,transparent);border-radius:18px;padding:var(--_sp-5)}
.panel.dv-rickshaw-art .foot{border-block-start:3px dashed color-mix(in srgb,var(--_v-green) 40%,transparent)}
.panel.dv-rickshaw-art .cont{background:linear-gradient(135deg,var(--_v-green),var(--_v-green-dark));border:0;border-radius:13px;color:var(--_v-paper);box-shadow:0 5px 0 var(--_v-green-dark)}
.panel.dv-rickshaw-art .cont:hover{color:var(--_v-paper);border-color:transparent}
.panel.dv-rickshaw-art .errbox{border-width:2px;border-radius:18px}
.panel.dv-swiss-grid{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-radius:0;box-shadow:none}
.panel.dv-swiss-grid .head{border-block-end:4px solid var(--_v-ink);padding-block-end:var(--_sp-5)}
.panel.dv-swiss-grid h2,.panel.dv-swiss-grid h3{color:var(--_v-ink);font-size:1.375rem;letter-spacing:-.03em}
.panel.dv-swiss-grid .status{color:var(--_v-swiss);letter-spacing:.12em;text-transform:uppercase;font-size:.75rem}
.panel.dv-swiss-grid .reason,.panel.dv-swiss-grid .chev{color:var(--_v-ink)}
.panel.dv-swiss-grid .opt,.panel.dv-swiss-grid .note{color:color-mix(in srgb,var(--_v-ink) 55%,var(--_v-paper))}
.panel.dv-swiss-grid .disc{background:var(--_v-grey);border:0;border-radius:0;color:var(--_v-ink)}
.panel.dv-swiss-grid .disc.current{background:var(--_v-ink);color:var(--_v-paper)}
.panel.dv-swiss-grid .disc.complete{background:var(--_v-swiss);color:var(--_v-paper)}
.panel.dv-swiss-grid .disc.needs-attention,.panel.dv-swiss-grid .disc.stale{background:var(--_v-yellow);color:var(--_v-ink)}
.panel.dv-swiss-grid .disc.error{background:var(--_v-ink);color:var(--_v-yellow)}
.panel.dv-swiss-grid .chip{background:var(--_v-ink);color:var(--_v-paper);border-radius:0;text-transform:uppercase;letter-spacing:.08em}
.panel.dv-swiss-grid .edit{color:var(--_v-swiss);border-radius:0;text-transform:uppercase;letter-spacing:.08em}
.panel.dv-swiss-grid .edit:hover{background:var(--_v-grey)}
.panel.dv-swiss-grid .summary{border-inline-start:6px solid var(--_v-swiss);padding-inline-start:var(--_sp-5);color:var(--_v-ink)}
.panel.dv-swiss-grid .foot{border-block-start:2px solid var(--_v-ink)}
.panel.dv-swiss-grid .cont{background:var(--_v-swiss);border:0;border-radius:0;color:var(--_v-paper);text-transform:uppercase;letter-spacing:.1em}
.panel.dv-swiss-grid .cont:hover{color:var(--_v-paper);border-color:transparent}
.panel.dv-swiss-grid .errbox{background:var(--_v-grey);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink)}
.panel.dv-swiss-grid .errbox strong{color:var(--_v-swiss)}
.panel.dv-swiss-grid .skel{background:var(--_v-grey);border-radius:0}
.panel.dv-swiss-grid button:focus-visible,.panel.dv-swiss-grid h2:focus-visible,.panel.dv-swiss-grid h3:focus-visible{outline:3px solid var(--_v-swiss);outline-offset:2px}
.panel.dv-night-market{background:linear-gradient(160deg,var(--_v-night2),var(--_v-night));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 45%,transparent);border-radius:26px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 42%,transparent),0 24px 48px color-mix(in srgb,var(--_v-ink) 72%,transparent)}
.panel.dv-night-market .ht{background:linear-gradient(90deg,var(--_v-lilac),var(--_v-magenta));-webkit-background-clip:text;background-clip:text;color:transparent}
.panel.dv-night-market .status{color:var(--_v-lilac);letter-spacing:.12em;text-transform:uppercase;font-size:.75rem}
.panel.dv-night-market .reason,.panel.dv-night-market .summary{color:var(--_v-cream)}
.panel.dv-night-market .opt,.panel.dv-night-market .chev,.panel.dv-night-market .note{color:color-mix(in srgb,var(--_v-cream) 68%,var(--_v-violet))}
.panel.dv-night-market .disc{border-radius:14px;background:linear-gradient(145deg,var(--_v-violet),var(--_v-magenta));border:0;color:var(--_v-paper);box-shadow:0 10px 22px color-mix(in srgb,var(--_v-magenta) 38%,transparent)}
.panel.dv-night-market .disc.complete{background:var(--_v-green-soft);color:var(--_v-ink);box-shadow:none}
.panel.dv-night-market .disc.needs-attention,.panel.dv-night-market .disc.stale{background:var(--_v-yellow);color:var(--_v-ink);box-shadow:none}
.panel.dv-night-market .disc.error{background:var(--_v-red);color:var(--_v-paper);box-shadow:none}
.panel.dv-night-market .chip{background:var(--_v-magenta);color:var(--_v-paper);box-shadow:0 8px 18px color-mix(in srgb,var(--_v-magenta) 40%,transparent)}
.panel.dv-night-market .edit{border:1px solid color-mix(in srgb,var(--_v-cream) 25%,transparent);color:var(--_v-lilac-soft);border-radius:12px}
.panel.dv-night-market .edit:hover{background:color-mix(in srgb,var(--_v-violet) 24%,transparent)}
.panel.dv-night-market .summary{background:color-mix(in srgb,var(--_v-cream) 7%,transparent);border:1px solid color-mix(in srgb,var(--_v-cream) 13%,transparent);border-radius:16px;padding:var(--_sp-5)}
.panel.dv-night-market .foot{border-block-start:1px solid color-mix(in srgb,var(--_v-cream) 13%,transparent)}
.panel.dv-night-market .cont{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));border:0;border-radius:15px;color:var(--_v-paper);box-shadow:0 14px 28px color-mix(in srgb,var(--_v-magenta) 34%,transparent)}
.panel.dv-night-market .cont:hover{color:var(--_v-paper);border-color:transparent}
.panel.dv-night-market .errbox{background:color-mix(in srgb,var(--_v-magenta) 18%,var(--_v-night));border-color:var(--_v-pink);border-radius:16px;color:var(--_v-cream)}
.panel.dv-night-market .errbox strong{color:var(--_v-pink-soft)}
.panel.dv-night-market .skel{background:color-mix(in srgb,var(--_v-cream) 12%,transparent)}
.panel.dv-night-market button:focus-visible,.panel.dv-night-market h2:focus-visible,.panel.dv-night-market h3:focus-visible{outline:3px solid var(--_v-lilac);outline-offset:2px}
.panel.dv-deal-machine{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-sand);border-radius:16px;box-shadow:0 16px 32px color-mix(in srgb,var(--_v-orange) 22%,transparent)}
.panel.dv-deal-machine .head{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));border-radius:14px;padding:var(--_sp-5);color:var(--_v-paper)}
.panel.dv-deal-machine h2,.panel.dv-deal-machine h3{color:var(--_v-paper);font-weight:900;text-transform:uppercase;font-size:1.1875rem}
.panel.dv-deal-machine .status{color:var(--_v-paper);letter-spacing:.1em;text-transform:uppercase;font-size:.75rem}
.panel.dv-deal-machine .reason,.panel.dv-deal-machine .opt,.panel.dv-deal-machine .chev{color:var(--_v-paper)}
.panel.dv-deal-machine .note{color:color-mix(in srgb,var(--_v-ink) 62%,var(--_v-orange))}
.panel.dv-deal-machine .disc{border-radius:12px;background:var(--_v-paper);border:0;color:var(--_v-orange);font-weight:900}
.panel.dv-deal-machine .disc.complete{background:var(--_v-green);color:var(--_v-paper)}
.panel.dv-deal-machine .disc.needs-attention,.panel.dv-deal-machine .disc.stale{background:var(--_v-ink);color:var(--_v-yellow)}
.panel.dv-deal-machine .disc.error{background:var(--_v-red);color:var(--_v-paper)}
.panel.dv-deal-machine .chip{background:var(--_v-ink);color:var(--_v-yellow);border-radius:6px;transform:rotate(-2deg);text-transform:uppercase}
.panel.dv-deal-machine .edit{background:var(--_v-paper);color:var(--_v-orange);border-radius:10px;text-transform:uppercase}
.panel.dv-deal-machine .edit:hover{background:var(--_v-cream2)}
.panel.dv-deal-machine .summary{background:var(--_v-cream2);border:2px solid var(--_v-sand);border-radius:12px;padding:var(--_sp-5);color:var(--_v-ink)}
.panel.dv-deal-machine .foot{background:var(--_v-sand2);border-block-start:0;border-radius:14px;padding:var(--_sp-5)}
.panel.dv-deal-machine .cont{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));border:0;border-radius:9px;color:var(--_v-paper);font-weight:900;text-transform:uppercase;box-shadow:0 10px 22px color-mix(in srgb,var(--_v-orange) 36%,transparent)}
.panel.dv-deal-machine .cont:hover{color:var(--_v-paper);border-color:transparent}
.panel.dv-deal-machine .errbox{border-width:2px;border-radius:12px}
.panel.dv-soft-clay{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border:0;border-radius:34px;box-shadow:0 20px 40px color-mix(in srgb,var(--_v-clay) 18%,transparent)}
.panel.dv-soft-clay h2,.panel.dv-soft-clay h3{color:var(--_v-clay-ink)}
.panel.dv-soft-clay .status{color:var(--_v-clay);letter-spacing:.1em;text-transform:uppercase;font-size:.75rem}
.panel.dv-soft-clay .reason,.panel.dv-soft-clay .summary{color:var(--_v-clay-ink)}
.panel.dv-soft-clay .opt,.panel.dv-soft-clay .chev,.panel.dv-soft-clay .note{color:color-mix(in srgb,var(--_v-clay-ink) 62%,var(--_v-clay))}
.panel.dv-soft-clay .disc{border-radius:16px;background:linear-gradient(150deg,var(--_v-clay-pale2),var(--_v-clay-soft));border:0;color:var(--_v-clay);box-shadow:inset 0 6px 12px color-mix(in srgb,var(--_v-paper) 62%,transparent),inset 0 -8px 14px color-mix(in srgb,var(--_v-clay) 16%,transparent)}
.panel.dv-soft-clay .disc.complete{background:var(--_v-clay-ink);color:var(--_v-clay-bg);box-shadow:none}
.panel.dv-soft-clay .disc.needs-attention,.panel.dv-soft-clay .disc.stale{background:var(--_v-yellow);color:var(--_v-clay-ink);box-shadow:none}
.panel.dv-soft-clay .disc.error{background:var(--_v-red);color:var(--_v-paper);box-shadow:none}
.panel.dv-soft-clay .chip{background:var(--_v-clay-soft);color:var(--_v-clay-ink)}
.panel.dv-soft-clay .edit{background:var(--_v-paper);color:var(--_v-clay);border-radius:999px;box-shadow:0 8px 18px color-mix(in srgb,var(--_v-clay) 20%,transparent)}
.panel.dv-soft-clay .edit:hover{background:var(--_v-clay-pale)}
.panel.dv-soft-clay .summary{background:var(--_v-paper);border-radius:24px;padding:var(--_sp-5);box-shadow:0 12px 26px color-mix(in srgb,var(--_v-clay) 14%,transparent)}
.panel.dv-soft-clay .foot{border-block-start:0}
.panel.dv-soft-clay .cont{background:var(--_v-clay-ink);border:0;border-radius:999px;color:var(--_v-clay-bg);box-shadow:0 14px 26px color-mix(in srgb,var(--_v-clay-ink) 34%,transparent)}
.panel.dv-soft-clay .cont:hover{color:var(--_v-clay-bg);border-color:transparent}
.panel.dv-soft-clay .errbox{background:var(--_v-rose);border:0;border-radius:24px;color:var(--_v-clay-ink)}
.panel.dv-soft-clay .errbox strong{color:var(--_v-clay)}
.panel.dv-soft-clay .skel{background:var(--_v-clay-pale);border-radius:16px}
@media(forced-colors:active){.panel.dv{background:Canvas;color:CanvasText;border:1px solid CanvasText;box-shadow:none}.panel.dv::before{display:none}.panel.dv .head{background:Canvas;color:CanvasText;border:0}.panel.dv h2,.panel.dv h3,.panel.dv .ht,.panel.dv .status,.panel.dv .reason,.panel.dv .summary,.panel.dv .note,.panel.dv .opt{background:none;color:CanvasText}.panel.dv .disc,.panel.dv .chip,.panel.dv .errbox,.panel.dv .skel{background:Canvas;color:CanvasText;border:1px solid CanvasText;box-shadow:none}.panel.dv .edit,.panel.dv .cont{background:ButtonFace;color:ButtonText;border:1px solid ButtonText;box-shadow:none}.panel.dv .foot{background:Canvas;border-block-start:1px solid CanvasText}.panel.dv button:focus-visible,.panel.dv h2:focus-visible,.panel.dv h3:focus-visible{outline:3px solid Highlight;box-shadow:none}}
`;
const SKEYS = Object.keys(STRINGS.en);
const kebab = s => s.replace(/[A-Z]/g, c => "-" + c.toLowerCase());
const BASE = "section-id kind step total-steps status open optional heading-label heading-level summary error-count attention-reason stale-reason blocked-reason blocked-label current-label show-continue next-label continue-label loading error error-label locale numerals motion theme variant".split(" ");
const ATTRS = [...BASE, ...SKEYS.map(k => "label-" + kebab(k))];
const BOOLS = new Set(["open", "optional", "show-continue", "loading"]);
const camel = a => a.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const STATUSES = ["upcoming","current","complete","needs-attention","stale","skipped","blocked","loading","error"];
const DESIGN_VARIANTS = ["loud-bazaar","premium-river","neo-brutal","rickshaw-art","swiss-grid","night-market","deal-machine","soft-clay"];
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
    const dv = DESIGN_VARIANTS.includes(this.g("variant")) ? this.g("variant") : null;
    $.panel.dataset.variant = dv ?? "default";
    $.panel.className = "panel" + (dv ? ` dv dv-${dv}` : "");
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
