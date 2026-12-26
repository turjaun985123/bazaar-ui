/**
 * bz-error-summary — form-level index of blocking errors.
 * Host owns validation and supplies errors (property): array of
 * {id, targetKind:"field"|"section", fieldId?, sectionId?,
 * sectionLabel?, code?, message}. Message renders verbatim as the
 * link text (identical-wording law); host text is always text,
 * never markup. One link per field error in host order, then one
 * labelled line per section error; heading count includes both.
 * Invalid data (duplicate ids/targets, missing id/message/target,
 * unknown targetKind) renders nothing, never a partial list, and
 * emits bz-alert-error {alertId:null, code} (event-manifest merge
 * of bz-error-summary-error). Activation emits cancelable
 * bz-error-summary-activate {errorId, targetKind, fieldId,
 * sectionId, code}; if not canceled, targets[fieldId|sectionId]
 * is called. No dismiss, no timer, no toast surface, no actions:
 * a pay-again or retry control is unrepresentable here, and a
 * section line states the host alert heading (what/effect/next/
 * money-state copy lives in that heading and the section alert).
 * Focus: focusSummary(), or focus-on-render with attempt
 * increments. Live repair patches entries in place; the last
 * repair (errors set to []) announces politely once. Setting
 * errors to null is host reset and announces nothing.
 * Bangla built-ins are unreviewed/absent (BN_REVIEWED=false):
 * built-in templates render labelled English (lang="en") unless
 * the host supplies strings or label attributes. Zero emoji;
 * the only glyph is the exact error-cross octagon below. variant: loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay; absent/unknown=default.
 */
const BN_REVIEWED = false;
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

/* error-cross: canonical octagon, outline only (R3), exact body,
   keyed by its registry name so the embedded key is declared. */
const ICONS = {
  "error-cross": '<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
};
const iconSvg = (k) => '<svg viewBox="0 0 24 24" width="20" height="20" '
  + 'fill="none" stroke="currentColor" stroke-width="1.8" '
  + 'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" '
  + `focusable="false">${ICONS[k]}</svg>`;

/* Alias block from canonical token table (seat 85), R-02 form:
   private aliases, light-dark() fallbacks, raw hex only here. */
const TOK = [["text", "1D2A23", "F7ECDE"], ["border", "D9CFB8", "4B463F"],
  ["danger-text", "9C1F18", "FF8E80"], ["danger-tint", "F9E3DE", "4E251E"],
  ["focus-inner", "FFFFFF", "0D1114"], ["focus-ring", "063F4A", "A2D8FF"]];
const al = () => TOK.map((t) =>
  `--_${t[0]}:var(--bz-${t[0]},light-dark(#${t[1]},#${t[2]}));`).join("");
const CSS = `:host{${al()}--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;--_radius-md:var(--bz-radius-md,12px);--_space-1:var(--bz-space-1,0.125rem);--_space-2:var(--bz-space-2,0.25rem);--_space-4:var(--bz-space-4,0.5rem);--_space-5:var(--bz-space-5,0.75rem);--_space-6:var(--bz-space-6,1rem);--_space-7:var(--bz-space-7,1.25rem);--_scroll-pad-top:var(--bz-scroll-pad-top,96px);--_scroll-pad-bottom:var(--bz-scroll-pad-bottom,88px);display:block;color-scheme:light dark;font-family:var(--_font);color:var(--_text);scroll-margin-block-start:var(--_scroll-pad-top);scroll-margin-block-end:var(--_scroll-pad-bottom)}
:host([theme="dark"]){color-scheme:dark}:host([theme="light"]){color-scheme:light}
*{box-sizing:border-box}[hidden]{display:none!important}
.box{background:var(--_danger-tint);border:1.5px solid var(--_danger-text);border-inline-start-width:6px;border-radius:var(--_radius-md);padding:var(--_space-6);scroll-margin-block-start:var(--_scroll-pad-top);scroll-margin-block-end:var(--_scroll-pad-bottom)}
.box:focus{outline:3px solid transparent;box-shadow:0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring)}
.hrow{display:flex;gap:var(--_space-4);align-items:flex-start;color:var(--_danger-text)}
.hrow svg{flex:none;margin-block-start:calc(var(--_space-1) / 2)}
h2,h3{margin:0;font-size:1rem;font-weight:700;line-height:1.35;letter-spacing:0;overflow-wrap:anywhere}
.wrap[lang="bn"] :is(h2,h3){line-height:1.6}
.action{margin:var(--_space-2) 0 0;margin-inline-start:calc(var(--_space-7) + var(--_space-4));font-size:0.875rem;line-height:1.5;color:var(--_text);overflow-wrap:anywhere}
.wrap[lang="bn"] .action{line-height:1.6}
ul{list-style:none;margin:var(--_space-5) 0 0;margin-inline-start:calc(var(--_space-7) + var(--_space-4));padding:0}
li{margin:0;padding:0}
a{display:flex;align-items:center;min-block-size:44px;padding-block:calc(var(--_space-4) + var(--_space-1));font-size:0.875rem;font-weight:500;line-height:1.5;color:var(--_danger-text);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px;overflow-wrap:anywhere}
.wrap[lang="bn"] a{line-height:1.6}
@media(hover:hover) and (pointer:fine){a:hover{text-decoration-thickness:2px}}
a:focus-visible{outline:none;text-decoration-thickness:2px;box-shadow:inset 0 0 0 2px var(--_focus-inner),inset 0 0 0 5px var(--_focus-ring)}
.divider{border-block-start:1px solid var(--_border);margin-block:var(--_space-4)}
.slabel{display:block;margin-block-start:var(--_space-4);font-size:0.75rem;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;color:var(--_danger-text);overflow-wrap:anywhere}
.slabel:lang(bn),.slabel:lang(ar),.slabel:lang(ur),.slabel:lang(fa){letter-spacing:0;text-transform:none}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.wrap[data-narrow="true"] .box{padding:var(--_space-5)}
.wrap[data-narrow="true"] :is(h2,h3){font-size:0.9375rem}
.wrap[data-narrow="true"] :is(.action,ul){margin-inline-start:0}
@media(forced-colors:active){
.box{background:Canvas;border:2px solid CanvasText;border-inline-start:6px solid CanvasText;color:CanvasText}
.hrow,.action,.slabel{color:CanvasText}
.divider{border-block-start-color:CanvasText}
a{color:LinkText}
.box:focus{box-shadow:none;outline:3px solid Highlight;outline-offset:2px}
a:focus-visible{box-shadow:none;outline:3px solid Highlight;outline-offset:-3px}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
/* Design variants: .wrap[data-variant] marker; default above
   unchanged. Shell paints on .box so empty stays invisible. */
.wrap.dv{--_sp1:var(--_space-1);--_sp2:var(--_space-2);--_sp4:var(--_space-4);--_sp5:var(--_space-5);--_sp6:var(--_space-6);--_sp7:var(--_space-7);--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-sand:#FFD9B8;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-mint:#E8F7EE;--_v-rose:#FDE8EC;--_v-mint-soft:#BFE0D6;--_v-amber-dark:#E08A00;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;--_v-amber-soft:#FFE3B3;--_v-teal-soft:#C7F0EA;--_v-peach-soft:#FFD9C7;--_v-gold-pale:#FFF3CF;--_v-gold2:#FFE0A1;--_v-marigold-soft:#F7C65C;--_v-sand2:#FFE7CF;--_accent:var(--bz-accent,#F0A202)}
.wrap.dv .box{position:relative;padding:var(--_sp6) var(--_sp7);border-radius:20px;box-shadow:0 20px 44px color-mix(in srgb,var(--_v-ink) 24%,transparent)}
.wrap.dv .box::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:12px;border-radius:20px 20px 0 0;background:transparent;pointer-events:none}
.wrap.dv .hrow{align-items:center;gap:var(--_sp4)}
.wrap.dv #ic{display:grid;place-items:center;width:44px;height:44px;flex:none}
.wrap.dv #ic svg{width:24px;height:24px;margin:0}
.wrap.dv :is(h2,h3){font-size:1.1875rem;font-weight:800;letter-spacing:-.02em;line-height:1.3}
.wrap.dv[lang="bn"] :is(h2,h3){line-height:1.6;letter-spacing:0;text-transform:none}
.wrap.dv .action{margin:var(--_sp4) 0 0;font-size:.9375rem;font-weight:600}
.wrap.dv ul{margin:var(--_sp5) 0 0}
.wrap.dv li+li{margin-block-start:var(--_sp2)}
.wrap.dv a{min-height:48px;padding:var(--_sp4) var(--_sp5);border-radius:14px;font-size:.9375rem;font-weight:700;text-decoration:none}
.wrap.dv a:hover{text-decoration:underline;text-underline-offset:3px}
.wrap.dv .slabel{margin:var(--_sp5) 0 var(--_sp2);font-size:.6875rem;letter-spacing:.12em}
.wrap.dv .divider{margin-block:var(--_sp5)}
.wrap.dv .box:focus{outline:3px solid var(--_v-ink);outline-offset:3px}
.wrap.dv a:focus-visible{outline:3px solid var(--_v-ink);outline-offset:2px;box-shadow:none}
.wrap.dv-loud-bazaar .box{background:linear-gradient(180deg,var(--_v-cream),var(--_v-gold-soft));border:2px solid var(--_v-green-dark);border-radius:38px 38px 20px 20px;padding-block-start:calc(var(--_sp6) + var(--_sp4));box-shadow:0 18px 38px color-mix(in srgb,var(--_v-marigold) 42%,transparent)}
.wrap.dv-loud-bazaar .box::before{border-radius:36px 36px 0 0;background:repeating-linear-gradient(90deg,var(--_v-marigold) 0 30px,var(--_v-pink) 30px 60px,var(--_v-green-dark) 60px 90px,var(--_v-red) 90px 120px)}
.wrap.dv-loud-bazaar .hrow{color:var(--_v-green-dark)}
.wrap.dv-loud-bazaar #ic{height:52px;border-radius:999px 999px 12px 12px;background:linear-gradient(180deg,var(--_v-mint-soft),var(--_v-teal-soft));border:2px solid var(--_v-green-dark);color:var(--_v-red)}
.wrap.dv-loud-bazaar :is(h2,h3){text-transform:uppercase;letter-spacing:.01em}
.wrap.dv-loud-bazaar .action{color:var(--_v-ink)}
.wrap.dv-loud-bazaar a{background:var(--_v-paper);border:2px solid color-mix(in srgb,var(--_v-green-dark) 28%,transparent);color:var(--_v-red);box-shadow:0 8px 18px color-mix(in srgb,var(--_v-marigold-soft) 45%,transparent)}
.wrap.dv-loud-bazaar a:hover{background:var(--_v-rose);border-color:var(--_v-marigold)}
.wrap.dv-loud-bazaar .slabel{display:inline-block;padding:var(--_sp1) var(--_sp4);border-radius:999px;background:var(--_v-marigold);color:var(--_v-ink)}
.wrap.dv-loud-bazaar .divider{border-block-start:2px dashed var(--_v-amber-dark)}
.wrap.dv-loud-bazaar .box:focus,.wrap.dv-loud-bazaar a:focus-visible{outline:3px solid var(--_v-red);outline-offset:2px}
.wrap.dv-premium-river .box{background:linear-gradient(150deg,color-mix(in srgb,var(--_v-green-dark) 78%,var(--_v-night)),var(--_v-night));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_accent) 55%,transparent);border-radius:8px;box-shadow:0 22px 44px color-mix(in srgb,var(--_v-night) 55%,transparent)}
.wrap.dv-premium-river .box::before{block-size:2px;border-radius:8px 8px 0 0;background:linear-gradient(90deg,transparent,var(--_accent),transparent)}
.wrap.dv-premium-river .hrow{color:var(--_v-cream)}
.wrap.dv-premium-river #ic{border-radius:50%;border:1px solid var(--_accent);background:color-mix(in srgb,var(--_v-cream) 6%,transparent);color:var(--_accent)}
.wrap.dv-premium-river :is(h2,h3){font-family:serif;font-weight:400;font-size:1.4375rem;letter-spacing:0}
.wrap.dv-premium-river .action{font-family:serif;font-size:1rem;color:color-mix(in srgb,var(--_v-cream) 78%,var(--_v-green-dark))}
.wrap.dv-premium-river a{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 32%,transparent);border-radius:0;color:var(--_v-gold-pale);font-weight:600}
.wrap.dv-premium-river a:hover{background:color-mix(in srgb,var(--_v-cream) 10%,transparent);border-color:var(--_accent);color:var(--_v-cream)}
.wrap.dv-premium-river .slabel{color:var(--_accent);letter-spacing:.18em}
.wrap.dv-premium-river .divider{border-block-start:1px solid color-mix(in srgb,var(--_accent) 38%,transparent)}
.wrap.dv-premium-river .box:focus,.wrap.dv-premium-river a:focus-visible{outline:3px solid var(--_accent);outline-offset:2px}
.wrap.dv-neo-brutal .box{background:var(--_v-paper);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:8px 8px 0 var(--_v-ink);margin-inline-end:var(--_sp4);margin-block-end:var(--_sp4)}
.wrap.dv-neo-brutal .box::before{display:none}
.wrap.dv-neo-brutal .hrow{color:var(--_v-ink)}
.wrap.dv-neo-brutal #ic{background:var(--_v-yellow);border:3px solid var(--_v-ink);box-shadow:4px 4px 0 var(--_v-ink);color:var(--_v-ink);transform:rotate(-3deg)}
.wrap.dv-neo-brutal :is(h2,h3){text-transform:uppercase;font-weight:900}
.wrap.dv-neo-brutal .action{color:var(--_v-ink)}
.wrap.dv-neo-brutal a{background:var(--_v-pink-soft);border:3px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-ink);color:var(--_v-ink)}
.wrap.dv-neo-brutal li:nth-child(2) a{background:var(--_v-blue-soft)}
.wrap.dv-neo-brutal li:nth-child(3) a{background:var(--_v-green-soft)}
.wrap.dv-neo-brutal li:nth-child(4) a{background:var(--_v-lilac-soft)}
.wrap.dv-neo-brutal li:nth-child(5) a{background:var(--_v-amber-soft)}
.wrap.dv-neo-brutal li:nth-child(6) a{background:var(--_v-peach-soft)}
.wrap.dv-neo-brutal a:hover{box-shadow:6px 6px 0 var(--_v-ink)}
.wrap.dv-neo-brutal .slabel{display:inline-block;padding:var(--_sp1) var(--_sp4);background:var(--_v-yellow);border:2px solid var(--_v-ink);box-shadow:3px 3px 0 var(--_v-ink);color:var(--_v-ink)}
.wrap.dv-neo-brutal .divider{border-block-start:3px solid var(--_v-ink)}
.wrap.dv-neo-brutal .box:focus,.wrap.dv-neo-brutal a:focus-visible{outline:3px solid var(--_v-ink);outline-offset:3px}
.wrap.dv-rickshaw-art .box{background:var(--_v-paper);color:var(--_v-ink);border:2px solid color-mix(in srgb,var(--_v-green) 55%,transparent);border-radius:22px;padding-block-start:calc(var(--_sp6) + var(--_sp5));box-shadow:0 16px 34px color-mix(in srgb,var(--_v-green) 26%,transparent)}
.wrap.dv-rickshaw-art .box::before{block-size:14px;border-radius:20px 20px 0 0;background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_v-green-dark) 78px 104px)}
.wrap.dv-rickshaw-art .hrow{color:var(--_v-green-dark)}
.wrap.dv-rickshaw-art #ic{border-radius:50%;border:3px dashed var(--_v-green);background:radial-gradient(circle at 50% 38%,var(--_v-gold-pale),var(--_v-gold2));color:var(--_v-green-dark);box-shadow:0 0 0 2px var(--_v-gold)}
.wrap.dv-rickshaw-art .action{color:var(--_v-red);font-weight:700}
.wrap.dv-rickshaw-art a{background:var(--_v-mint);border:3px dashed color-mix(in srgb,var(--_v-red) 48%,transparent);border-radius:16px;color:var(--_v-red)}
.wrap.dv-rickshaw-art a:hover{background:var(--_v-gold-soft);border-color:var(--_v-green)}
.wrap.dv-rickshaw-art .slabel{color:var(--_v-red);letter-spacing:.1em}
.wrap.dv-rickshaw-art .divider{border-block-start:3px dashed color-mix(in srgb,var(--_v-green) 52%,transparent)}
.wrap.dv-rickshaw-art .box:focus,.wrap.dv-rickshaw-art a:focus-visible{outline:3px solid var(--_v-green-dark);outline-offset:2px}
.wrap.dv-swiss-grid .box{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-top:8px solid var(--_v-swiss);border-radius:0;box-shadow:none}
.wrap.dv-swiss-grid .box::before{display:none}
.wrap.dv-swiss-grid .hrow{color:var(--_v-ink);border-bottom:4px solid var(--_v-ink);padding-block-end:var(--_sp4)}
.wrap.dv-swiss-grid #ic{width:40px;height:40px;background:var(--_v-swiss);color:var(--_v-cream)}
.wrap.dv-swiss-grid :is(h2,h3){font-size:1.375rem;letter-spacing:-.03em}
.wrap.dv-swiss-grid .action{color:var(--_v-ink);border-inline-start:6px solid var(--_v-swiss);padding-inline-start:var(--_sp4)}
.wrap.dv-swiss-grid ul{margin-block-start:var(--_sp2)}
.wrap.dv-swiss-grid li+li{margin-block-start:0}
.wrap.dv-swiss-grid a{padding:var(--_sp4) 0;border-bottom:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink);text-decoration:underline;text-underline-offset:4px}
.wrap.dv-swiss-grid a:hover{background:var(--_v-grey);color:var(--_v-swiss)}
.wrap.dv-swiss-grid .slabel{color:var(--_v-swiss);letter-spacing:.14em}
.wrap.dv-swiss-grid .divider{border-block-start:2px solid var(--_v-ink)}
.wrap.dv-swiss-grid .box:focus,.wrap.dv-swiss-grid a:focus-visible{outline:3px solid var(--_v-swiss);outline-offset:2px}
.wrap.dv-night-market .box{background:linear-gradient(150deg,var(--_v-night),var(--_v-indigo));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 48%,transparent);border-radius:24px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 36%,transparent),0 22px 48px color-mix(in srgb,var(--_v-magenta) 32%,transparent)}
.wrap.dv-night-market .box::before{block-size:3px;border-radius:24px 24px 0 0;background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta),var(--_v-lilac))}
.wrap.dv-night-market .hrow{color:var(--_v-cream)}
.wrap.dv-night-market #ic{background:color-mix(in srgb,var(--_v-violet) 34%,var(--_v-indigo));border:1px solid color-mix(in srgb,var(--_v-lilac) 55%,transparent);border-radius:14px;color:var(--_v-cream);box-shadow:0 12px 26px color-mix(in srgb,var(--_v-magenta) 38%,transparent)}
.wrap.dv-night-market :is(h2,h3){background:linear-gradient(90deg,var(--_v-lilac),var(--_v-magenta));-webkit-background-clip:text;background-clip:text;color:transparent}
.wrap.dv-night-market .action{color:color-mix(in srgb,var(--_v-cream) 74%,var(--_v-violet))}
.wrap.dv-night-market a{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_v-cream) 16%,transparent);color:var(--_v-pink-soft)}
.wrap.dv-night-market a:hover{background:color-mix(in srgb,var(--_v-violet) 26%,var(--_v-indigo));border-color:var(--_v-magenta);color:var(--_v-cream);box-shadow:0 14px 30px color-mix(in srgb,var(--_v-magenta) 36%,transparent)}
.wrap.dv-night-market .slabel{color:var(--_v-lilac);letter-spacing:.16em}
.wrap.dv-night-market .divider{border-block-start:1px solid color-mix(in srgb,var(--_v-cream) 16%,transparent)}
.wrap.dv-night-market .box:focus,.wrap.dv-night-market a:focus-visible{outline:3px solid var(--_v-lilac);outline-offset:2px}
.wrap.dv-deal-machine .box{background:var(--_v-cream2);color:var(--_v-ink);border:1px solid var(--_v-sand);border-radius:12px;padding:var(--_sp5);padding-block-start:calc(var(--_sp5) + var(--_sp4));box-shadow:0 16px 34px color-mix(in srgb,var(--_v-orange) 22%,transparent)}
.wrap.dv-deal-machine .box::before{block-size:8px;border-radius:12px 12px 0 0;background:linear-gradient(90deg,var(--_v-orange-soft),var(--_v-orange))}
.wrap.dv-deal-machine .hrow{color:var(--_v-ink)}
.wrap.dv-deal-machine #ic{width:40px;height:40px;background:linear-gradient(145deg,var(--_v-orange-soft),var(--_v-orange));border-radius:12px;color:var(--_v-cream);box-shadow:0 10px 20px color-mix(in srgb,var(--_v-orange) 36%,transparent)}
.wrap.dv-deal-machine :is(h2,h3){text-transform:uppercase;font-style:italic;font-weight:900;font-size:1.125rem}
.wrap.dv-deal-machine .action{display:inline-block;padding:var(--_sp2) var(--_sp4);border-radius:999px;background:var(--_v-yellow);color:var(--_v-ink);font-weight:800}
.wrap.dv-deal-machine ul{margin-block-start:var(--_sp4)}
.wrap.dv-deal-machine a{min-height:44px;padding:var(--_sp2) var(--_sp4);background:var(--_v-paper);border:2px solid var(--_v-orange);border-radius:9px;color:var(--_v-red);font-size:.875rem}
.wrap.dv-deal-machine a:hover{background:var(--_v-sand2);box-shadow:0 10px 20px color-mix(in srgb,var(--_v-orange) 30%,transparent)}
.wrap.dv-deal-machine .slabel{color:var(--_v-orange);letter-spacing:.1em}
.wrap.dv-deal-machine .divider{border-block-start:2px dashed var(--_v-orange-soft)}
.wrap.dv-deal-machine .box:focus,.wrap.dv-deal-machine a:focus-visible{outline:3px solid var(--_v-orange);outline-offset:2px}
.wrap.dv-soft-clay .box{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border:1px solid var(--_v-clay-pale);border-radius:32px;box-shadow:0 20px 40px color-mix(in srgb,var(--_v-clay) 22%,transparent),inset 0 1px 0 color-mix(in srgb,var(--_v-cream) 70%,transparent)}
.wrap.dv-soft-clay .box::before{display:none}
.wrap.dv-soft-clay .hrow{color:var(--_v-clay-ink)}
.wrap.dv-soft-clay #ic{border-radius:999px;background:linear-gradient(150deg,var(--_v-clay-pale),var(--_v-clay-soft));color:var(--_v-clay);box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-cream) 62%,transparent),inset 0 -10px 18px color-mix(in srgb,var(--_v-clay) 16%,transparent)}
.wrap.dv-soft-clay :is(h2,h3){letter-spacing:-.01em}
.wrap.dv-soft-clay .action{color:color-mix(in srgb,var(--_v-clay-ink) 74%,var(--_v-clay-bg))}
.wrap.dv-soft-clay a{background:var(--_v-paper);border:1px solid var(--_v-clay-pale);border-radius:24px;color:var(--_v-clay-ink);box-shadow:0 10px 22px color-mix(in srgb,var(--_v-clay) 14%,transparent)}
.wrap.dv-soft-clay a:hover{background:linear-gradient(150deg,var(--_v-clay-pale),color-mix(in srgb,var(--_v-clay-soft) 55%,var(--_v-cream)));color:var(--_v-clay)}
.wrap.dv-soft-clay .slabel{color:var(--_v-clay);letter-spacing:.1em}
.wrap.dv-soft-clay .divider{border-block-start:2px dashed var(--_v-clay-soft)}
.wrap.dv-soft-clay .box:focus,.wrap.dv-soft-clay a:focus-visible{outline:3px solid var(--_v-clay);outline-offset:2px}
.wrap.dv[data-narrow="true"] .box{padding:var(--_sp5)}
.wrap.dv[data-narrow="true"].dv-loud-bazaar .box,.wrap.dv[data-narrow="true"].dv-rickshaw-art .box{padding-block-start:calc(var(--_sp5) + var(--_sp4))}
.wrap.dv[data-narrow="true"].dv-deal-machine .box{padding-block-start:calc(var(--_sp5) + var(--_sp2))}
.wrap.dv[data-narrow="true"] :is(h2,h3){font-size:1.0625rem}
@media(prefers-reduced-motion:reduce){.wrap.dv .box,.wrap.dv a,.wrap.dv #ic{transition:none}}
:host([motion="reduce"]) .wrap.dv .box,:host([motion="reduce"]) .wrap.dv a,:host([motion="reduce"]) .wrap.dv #ic{transition:none}
@media(forced-colors:active){.wrap.dv .box{background:Canvas;color:CanvasText;border:2px solid CanvasText;box-shadow:none}.wrap.dv .box::before{display:none}.wrap.dv .hrow,.wrap.dv .action,.wrap.dv .slabel{background:none;color:CanvasText}.wrap.dv :is(h2,h3){background:none;color:CanvasText}.wrap.dv #ic{background:Canvas;color:CanvasText;border:1px solid CanvasText;box-shadow:none}.wrap.dv a{background:Canvas;color:LinkText;border:1px solid CanvasText;box-shadow:none}.wrap.dv .divider{border-block-start:1px solid CanvasText}.wrap.dv .box:focus,.wrap.dv a:focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
`;
/* No keyframes anywhere: summary appearance and live-repair
   removal are instant cuts in both motion modes (spec 14.3). */

const ATTRS = ("action-label heading-one-label heading-many-label "
  + "all-fixed-label field-section-label section-link-label "
  + "heading-level attempt focus-on-render locale numerals motion theme variant").split(" ");
const DESIGN_VARIANTS = ["loud-bazaar","premium-river","neo-brutal",
  "rickshaw-art","swiss-grid","night-market","deal-machine","soft-clay"];
const camel = (a) => a.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const BUILT = {
  "heading-one": "There is a problem",
  "heading-many": "There are {count} problems",
  "all-fixed": "All problems fixed. You can continue.",
  "field-section": ", in the {section} section",
  "section-link": ", go to the {section} section",
};
const isId = (v) => typeof v === "string" && v.trim() !== "";

class BzErrorSummary extends HTMLElement {
  static get observedAttributes() { return ATTRS; }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._built = false; this._mounted = false; this._width = 0;
    this._errors = null; this._targets = null; this._strings = null;
    this._nodes = new Map(); this._count = 0; this._sig = null;
    this._errCode = null; this._focusedAttempt = null;
    this._pendingFixed = false;
    for (const p of [...ATTRS.map(camel), "errors", "targets", "strings"]) {
      if (Object.prototype.hasOwnProperty.call(this, p)) {
        const v = this[p]; delete this[p]; this[p] = v;
      }
    }
  }
  connectedCallback() {
    if (!this._built) this._build();
    if (!this._ro && typeof ResizeObserver !== "undefined") {
      this._ro = new ResizeObserver((es) => {
        const w = es[0]?.contentRect?.width || 0;
        if (Math.abs(w - this._width) > 0.5) { this._width = w; this._render(); }
      });
      this._ro.observe(this);
    }
    this._render();
    this._mounted = true;
  }
  disconnectedCallback() { this._ro?.disconnect(); this._ro = null; }
  attributeChangedCallback() { if (this._built) this._render(); }

  get errors() { return this._errors ? this._errors.map((e) => ({ ...e })) : null; }
  set errors(v) {
    const prev = this._count;
    this._errors = Array.isArray(v)
      ? v.map((e) => (e && typeof e === "object" ? { ...e } : e)) : v;
    /* Repair ends with []; null/undefined is host reset. Only the
       repair transition earns the all-fixed announcement. */
    this._pendingFixed = Array.isArray(v) && prev > 0;
    if (this._built) this._render();
  }
  get targets() { return this._targets; }
  set targets(v) { this._targets = v && typeof v === "object" ? v : null; }
  get strings() { return this._strings; }
  set strings(v) {
    this._strings = v && typeof v === "object" ? v : null;
    if (this._built) this._render();
  }
  get hasErrors() { return this._count > 0; }
  get count() { return this._count; }
  focusSummary() {
    if (!this._built || this._count === 0) return;
    this.$.box.focus({ preventScroll: true });
    this.$.box.scrollIntoView({ behavior: "auto", block: "start" });
  }

  _build() {
    this._built = true;
    this.shadowRoot.innerHTML = `<style>${CSS}</style>
<div class="wrap" id="wrap"><div class="box" id="box" tabindex="-1" hidden>
<div class="hrow"><span id="ic"></span><span id="hdw"></span></div>
<p class="action" id="action" hidden></p><ul id="list"></ul></div>
<div class="sr" id="live" aria-live="polite"></div></div>`;
    this.$ = {};
    for (const el of this.shadowRoot.querySelectorAll("[id]")) this.$[el.id] = el;
    this.$.ic.innerHTML = iconSvg("error-cross");
  }
  g(a) { return this.getAttribute(a); }

  /* Validate whole list; any defect invalidates everything. */
  _validate() {
    const list = this._errors;
    if (list === null || list === undefined) return { entries: [] };
    if (!Array.isArray(list)) return { code: "not-an-array" };
    const ids = new Set(), targets = new Set();
    for (const e of list) {
      if (!e || typeof e !== "object") return { code: "invalid-entry" };
      if (!isId(e.id)) return { code: "missing-id" };
      if (ids.has(e.id)) return { code: "duplicate-id" };
      ids.add(e.id);
      if (e.targetKind !== "field" && e.targetKind !== "section") {
        return { code: "unknown-target-kind" };
      }
      const target = e.targetKind === "field" ? e.fieldId : e.sectionId;
      if (!isId(target)) return { code: "missing-target" };
      const tkey = `${e.targetKind}:${target}`;
      if (targets.has(tkey)) return { code: "duplicate-target" };
      targets.add(tkey);
      if (!isId(e.message)) return { code: "missing-message" };
      if (e.sectionLabel !== undefined && e.sectionLabel !== null
          && typeof e.sectionLabel !== "string") return { code: "invalid-entry" };
      if (e.code !== undefined && e.code !== null
          && typeof e.code !== "string") return { code: "invalid-entry" };
    }
    return { entries: list };
  }

  /* Template resolution: label attribute, then strings catalog,
     then built-in English. Unknown placeholders fall back. */
  _tpl(key, attr, allowed) {
    const check = (t) => typeof t === "string" && t.trim() !== ""
      && [...t.matchAll(/\{(\w+)\}/g)].every((m) => allowed.includes(m[1]))
      && allowed.every((p) => p !== "section" && p !== "count"
        || key === "heading-one" || t.includes(`{${p}}`));
    const fromAttr = this.g(attr);
    if (check(fromAttr)) return { text: fromAttr, host: true };
    const fromCat = this._strings?.[`label-error-summary-${key}`];
    if (check(fromCat)) return { text: fromCat, host: true };
    return { text: BUILT[key], host: false };
  }
  _fill(el, tpl, vals, tplLang) {
    el.lang = tplLang;
    const parts = tpl.text.split(/(\{\w+\})/g).filter(Boolean);
    el.replaceChildren(...parts.map((p) => {
      const m = p.match(/^\{(\w+)\}$/);
      if (!m) return document.createTextNode(p);
      const b = document.createElement("bdi");
      b.textContent = vals[m[1]] ?? "";
      return b;
    }));
  }

  _render() {
    if (!this._built) return;
    const $ = this.$, locale = bzLocale(this);
    const rawLang = (this.g("locale")
      || this.closest("[lang]")?.getAttribute("lang")
      || document.documentElement.getAttribute("lang") || "en")
      .trim().toLowerCase().split(/[-_]/)[0] || "en";
    $.wrap.lang = rawLang;
    $.wrap.dataset.narrow = String(this._width > 0 && this._width < 360);
    const dv = DESIGN_VARIANTS.includes(this.g("variant"))
      ? this.g("variant") : null;
    $.wrap.dataset.variant = dv ?? "default";
    $.wrap.className = "wrap" + (dv ? ` dv dv-${dv}` : "");
    const tplLang = (t) => (t.host ? rawLang : "en");
    const { entries, code } = this._validate();
    const valid = !code;
    const count = valid ? entries.length : 0;
    const prevCount = this._count;
    const focusedId = this.shadowRoot.activeElement?.dataset?.errorId || null;

    /* Invalid data: nothing renders, code event once per defect. */
    if (!valid) {
      if (this._errCode !== code) {
        this._errCode = code;
        this.dispatchEvent(new CustomEvent("bz-alert-error", {
          bubbles: true, composed: true, cancelable: false,
          detail: { alertId: null, code },
        }));
      }
    } else this._errCode = null;

    $.box.hidden = count === 0;
    this.dataset.state = count > 0 ? "errors" : "empty";
    this._count = count;

    if (count > 0) {
      /* Heading at host level, count derived, never host-supplied. */
      const level = this.g("heading-level") === "3" ? "3" : "2";
      if (!this._hd || this._hd.tagName !== `H${level}`) {
        this._hd = document.createElement(`h${level}`);
        $.hdw.replaceChildren(this._hd);
      }
      let one = count === 1;
      try { one = new Intl.PluralRules(locale).select(count) === "one"; }
      catch { /* count rule stands */ }
      /* Heading count defaults Latin; numerals="beng" opts into
       Bengali prose digits (spec section 14.4). */
      const sys = this.g("numerals") === "beng" ? "beng" : "latn";
      const hTpl = one
        ? this._tpl("heading-one", "heading-one-label", ["count"])
        : this._tpl("heading-many", "heading-many-label", ["count"]);
      this._fill(this._hd, hTpl, { count: bzDig(bzGroup(count), sys) }, tplLang(hTpl));

      const action = this.g("action-label");
      $.action.hidden = !isId(action);
      if (isId(action)) { $.action.lang = rawLang; $.action.textContent = action; }

      this._patchList(entries, rawLang, tplLang);
    } else {
      this._patchList([], rawLang, tplLang);
      $.action.hidden = true;
    }

    /* Focused entry removed by a patch: never strand focus. */
    if (focusedId && !this._nodes.has(focusedId)
        && this.shadowRoot.activeElement !== $.box) {
      if (count > 0) $.box.focus({ preventScroll: true });
      else if (document.activeElement === this || !document.activeElement
          || document.activeElement === document.body) {
        this.setAttribute("tabindex", "-1");
        this.focus({ preventScroll: true });
        this.addEventListener("blur",
          () => this.removeAttribute("tabindex"), { once: true });
      }
    }

    /* All-fixed: repair transition only, polite, once. */
    if (valid && count === 0 && prevCount > 0 && this._pendingFixed
        && this._mounted) {
      const t = this._tpl("all-fixed", "all-fixed-label", []);
      $.live.lang = tplLang(t);
      $.live.textContent = "";
      const say = () => { $.live.textContent = t.text; };
      if (typeof requestAnimationFrame !== "undefined") requestAnimationFrame(say);
      else say();
    }
    if (count > 0) $.live.textContent = "";
    this._pendingFixed = false;

    /* Change fact for title-prefix maintenance; no-op suppressed
       by count equality (identical lists patch nothing above). */
    if (count !== prevCount) {
      this.dispatchEvent(new CustomEvent("bz-error-summary-change", {
        bubbles: true, composed: true, cancelable: false,
        detail: { value: count, previousValue: prevCount,
          count, previousCount: prevCount },
      }));
    }

    /* Focus on qualifying attempt only, never on repair patches. */
    if (this._mounted && count > 0 && this.hasAttribute("focus-on-render")) {
      const attempt = this.g("attempt");
      const attemptOk = attempt !== null && /^(0|[1-9]\d*)$/.test(attempt);
      if (attemptOk && this._focusedAttempt !== attempt) {
        this._focusedAttempt = attempt;
        this.focusSummary();
      } else if (!attemptOk && prevCount === 0) {
        this.focusSummary();
      }
    }
    if (count === 0 && this.g("attempt") === null) this._focusedAttempt = null;
  }

  /* Patch in place: surviving nodes keep identity and focus.
     Field links in host order, divider, section lines. */
  _patchList(entries, rawLang, tplLang) {
    const list = this.$.list;
    const fields = entries.filter((e) => e.targetKind === "field");
    const sections = entries.filter((e) => e.targetKind === "section");
    const ordered = [...fields, ...sections];
    const wanted = new Set(ordered.map((e) => e.id));
    for (const [id, rec] of this._nodes) {
      if (!wanted.has(id)) { rec.li.remove(); this._nodes.delete(id); }
    }
    if (this._divider && !(fields.length && sections.length)) {
      this._divider.remove(); this._divider = null;
    }
    if (!this._divider && fields.length && sections.length) {
      this._divider = document.createElement("li");
      this._divider.className = "divider";
      this._divider.setAttribute("aria-hidden", "true");
    }
    const seq = [];
    for (const e of ordered) {
      if (e === sections[0] && this._divider) seq.push(this._divider);
      seq.push(this._nodeFor(e, rawLang, tplLang));
    }
    seq.forEach((node, i) => {
      if (list.children[i] !== node) list.insertBefore(node, list.children[i] || null);
    });
    while (list.children.length > seq.length) list.lastElementChild.remove();
  }

  _nodeFor(e, rawLang, tplLang) {
    let rec = this._nodes.get(e.id);
    if (!rec) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.dataset.errorId = e.id;
      a.addEventListener("click", (ev) => this._activate(e.id, ev));
      li.append(a);
      rec = { li, a, sig: null };
      this._nodes.set(e.id, rec);
    }
    const target = e.targetKind === "field" ? e.fieldId : e.sectionId;
    const sig = JSON.stringify([e.targetKind, target, e.message,
      e.sectionLabel || "", this.g("field-section-label"),
      this.g("section-link-label"),
      this._strings?.["label-error-summary-field-section"] || "",
      this._strings?.["label-error-summary-section-link"] || "", rawLang]);
    if (rec.sig !== sig) {
      rec.sig = sig;
      rec.a.setAttribute("href", `#${encodeURIComponent(target)}`);
      rec.li.querySelector(".slabel")?.remove();
      if (e.targetKind === "section" && isId(e.sectionLabel)) {
        const s = document.createElement("span");
        s.className = "slabel";
        s.lang = rawLang;
        s.textContent = e.sectionLabel;
        rec.li.insertBefore(s, rec.a);
      }
      /* Visible text is the host message, byte-identical; the
         destination suffix is visually hidden aria text only. */
      const main = document.createElement("span");
      main.lang = rawLang;
      main.textContent = e.message;
      const kids = [main];
      if (isId(e.sectionLabel)) {
        const t = e.targetKind === "field"
          ? this._tpl("field-section", "field-section-label", ["section"])
          : this._tpl("section-link", "section-link-label", ["section"]);
        const sr = document.createElement("span");
        sr.className = "sr";
        this._fill(sr, t, { section: e.sectionLabel }, tplLang(t));
        kids.push(sr);
      }
      rec.a.replaceChildren(...kids);
    }
    rec.entry = e;
    return rec.li;
  }

  _activate(id, ev) {
    ev.preventDefault();
    const e = this._nodes.get(id)?.entry;
    if (!e) return;
    const target = e.targetKind === "field" ? e.fieldId : e.sectionId;
    const event = new CustomEvent("bz-error-summary-activate", {
      bubbles: true, composed: true, cancelable: true,
      detail: { errorId: e.id, targetKind: e.targetKind,
        fieldId: e.targetKind === "field" ? e.fieldId : null,
        sectionId: e.targetKind === "section" ? e.sectionId : null,
        code: typeof e.code === "string" ? e.code : null },
    });
    const proceed = this.dispatchEvent(event);
    if (!proceed) return; /* host owns expand-then-focus landing */
    const fn = this._targets?.[target];
    if (typeof fn === "function") fn();
    /* No registered target: dead link is a host wiring defect;
       the component never fishes sibling DOM (spec C3). */
  }
}
for (const a of ATTRS) {
  Object.defineProperty(BzErrorSummary.prototype, camel(a), {
    get() {
      if (a === "focus-on-render") return this.hasAttribute(a);
      if (a === "attempt") {
        const v = this.getAttribute(a);
        return v !== null && /^(0|[1-9]\d*)$/.test(v) ? Number(v) : null;
      }
      return this.getAttribute(a);
    },
    set(v) {
      if (a === "focus-on-render") {
        if (v) this.setAttribute(a, ""); else this.removeAttribute(a);
      } else if (v === null || v === undefined) this.removeAttribute(a);
      else this.setAttribute(a, String(v));
    },
  });
}
if (!customElements.get("bz-error-summary")) {
  customElements.define("bz-error-summary", BzErrorSummary);
}
