/**
 * bz-toast-stack - transient echo / undo window only.
 * A toast echoes the buyer's own completed action or holds a real
 * reversible-action window (undo fixed at exactly 10000ms). It is
 * never the sole carrier of a money, payment or order failure and
 * never carries an actionable error: kind "error" is echo-only,
 * mirroring a persistent record rendered at its source (bz-alert,
 * inline section, error summary). Durable world-events belong to
 * the notification inbox, a separate deferred surface; nothing here
 * is stored and nothing survives navigation. The component invents
 * no message, kind, deadline or success: invalid pushes return null
 * and render nothing. One polite and one assertive live region,
 * visual-only where the source already announced, pause on hover,
 * focus, touch hold, hidden document and modal cover, resume with
 * the remainder. Escape never dismisses a toast and is never
 * consumed by the stack; it belongs to the topmost overlay. Bangla built-ins are
 * unreviewed (BN_REVIEWED=false): bn renders labelled English
 * fallback unless the host supplies strings. Every component-owned
 * string, including aria text, is overridable by label-* attribute
 * or the strings property. Zero emoji; custom inline SVG icons by
 * key. Zero dependencies, zero storage, zero network.
 * API: push(options)->id|null, dismiss(id)->boolean, clear()->count,
 * focusLatest()->boolean. Events bz-toast-action, bz-toast-dismiss
 * (cancelable for close/swipe only), bz-toast-update; detail carries
 * identity and reason only, never toast text. variant: loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay; absent/unknown=default.
 */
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
void bzRegister; void bzRemove; /* registry is read/subscribed, never written here */
/* bz-strings:begin */
const STRINGS = { en: {
  kindSuccess: "Success", kindInfo: "Information",
  kindWarning: "Warning", kindError: "Error",
  announce: "{kindWord}: {title}. {message}",
  announceTitleOnly: "{kindWord}: {title}",
  undoAvailable: "Undo available for 10 seconds.",
  dismiss: "Dismiss: {title}", count: "{count} times",
  undoAction: "Undo", regionLabel: "Notifications",
  bnFallback: "Bangla translation is in review; showing English." } };
/* bz-strings:end */
const ICONS = {
  "check-disc-fill": '<path fill="currentColor" fill-rule="evenodd" stroke="none" d="M3.6 12a8.4 8.4 0 1 0 16.8 0a8.4 8.4 0 1 0-16.8 0Z M7.18 13.48L10.86 16.9L16.88 10.42L15.12 8.78L10.74 13.5L8.82 11.72Z"/><circle cx="12" cy="12" r="8.4" fill="none"/>',
  "info-circle": '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
  "warning-triangle-fill": '<path fill="currentColor" fill-rule="evenodd" stroke="none" d="M12 3.6L20.1 20H3.9Z M10.8 12.2V10a1.2 1.2 0 0 1 2.4 0v2.2a1.2 1.2 0 0 1-2.4 0Z M10.4 16.4a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0Z"/><path fill="none" d="M12 3.6L20.1 20H3.9Z"/>',
  "error-cross": '<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  close: '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>' };
const icon = (k, s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[k]}</svg>`;
const KIND_ICON = { success: "check-disc-fill", info: "info-circle",
  warning: "warning-triangle-fill", error: "error-cross" };
const KINDS = Object.keys(KIND_ICON);
const CATS = { echo: ["success", "info", "warning"], undo: ["success", "info"],
  rollback: ["warning", "error"], "error-echo": ["error"], marketing: ["info"] };
const CAT_ACTIONS = { echo: ["navigate", "retry"], undo: ["undo"],
  rollback: ["retry", "navigate"], "error-echo": ["navigate", "retry"],
  marketing: ["navigate"] };
const PROTECTED = new Set(["undo", "rollback", "error-echo"]);
const SURFACES = ["browse", "product", "cart", "checkout", "account", "seller"];
const UNDO_MS = 10000, QUEUE_CAP = 5;
const DESIGN_VARIANTS = ["loud-bazaar", "premium-river", "neo-brutal",
  "rickshaw-art", "swiss-grid", "night-market", "deal-machine", "soft-clay"];
const kebab = (k) => k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
const camel = (a) => a.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const STRING_ATTRS = Object.keys(STRINGS.en).map((k) => "label-" + kebab(k));
const ATTRS = ["placement", "surface", "locale", "numerals", "motion",
  "theme", "disabled", "variant", ...STRING_ATTRS];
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
const graphemeCount = (s) => {
  try { return [...new Intl.Segmenter(undefined,
    { granularity: "grapheme" }).segment(s)].length; }
  catch { return [...s].length; }
};
/* Alias block from the canonical token table (seat 85 s2.4), R-02
   form: private aliases, canonical light/dark fallbacks, raw hex
   only here. Hairline is --bz-border in light, --bz-border-strong
   in dark (overlay edge rule). */
const TOK = [["surface-overlay", "FFFFFF", "373431"],
  ["surface-muted", "F0E7D3", "272421"], ["text", "1D2A23", "F7ECDE"],
  ["text-muted", "4C5A50", "CDBFAC"], ["primary", "09555B", "1DA3C2"],
  ["primary-soft", "DCEEE9", "1E3438"], ["primary-text", "06444A", "41CBEB"],
  ["success", "3F822C", "81F135"], ["success-text", "2F611F", "8BFD40"],
  ["success-tint", "E2EFD8", "29331D"], ["warning", "B87D0E", "ED9913"],
  ["warning-text", "7A4703", "FFBD54"], ["warning-tint", "F6E7C8", "3B2E19"],
  ["danger", "B3261E", "ED412B"], ["danger-text", "9C1F18", "FF8E80"],
  ["danger-tint", "F9E3DE", "4E251E"], ["focus-inner", "FFFFFF", "0D1114"],
  ["focus-ring", "063F4A", "A2D8FF"]];
const al = (i, v) => TOK.map((t) =>
  `--_${t[0]}:${v ? `var(--bz-${t[0]},#${t[i]})` : "#" + t[i]};`).join("");
const CSS = `:host{--_sp1:var(--bz-space-1,0.125rem);--_sp2:var(--bz-space-2,0.25rem);--_sp3:var(--bz-space-3,0.375rem);--_sp4:var(--bz-space-4,0.5rem);--_sp5:var(--bz-space-5,0.75rem);--_sp6:var(--bz-space-6,1rem);${al(1, 1)}--_hairline:var(--bz-border,#D9CFB8);--_shadow-3:var(--bz-shadow-3,0 4px 8px rgb(23 32 28 / 0.08),0 12px 32px rgb(23 32 28 / 0.14));--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;--_radius-sm:var(--bz-radius-sm,8px);--_radius-md:var(--bz-radius-md,12px);--_radius-pill:var(--bz-radius-pill,999px);--_dur-2:var(--bz-duration-2,180ms);--_dur-3:var(--bz-duration-3,240ms);--_ease-enter:var(--bz-ease-enter,cubic-bezier(0.2,0,0,1));--_ease-exit:var(--bz-ease-exit,cubic-bezier(0.4,0,1,1));--_sticky:var(--bz-sticky-bar-h,env(safe-area-inset-bottom));--_z-toast:var(--bz-z-toast,300);position:fixed;inset-inline-end:max(var(--_sp6),env(safe-area-inset-left),env(safe-area-inset-right));inset-block-end:calc(var(--_sticky) + var(--_sp6));z-index:var(--_z-toast);inline-size:min(360px,calc(100dvw - 32px));max-block-size:calc(100dvh - var(--_sticky) - 96px);pointer-events:none;color-scheme:light;font-family:var(--_font);color:var(--_text);letter-spacing:0}
@media(prefers-color-scheme:dark){:host{${al(2, 1)}--_hairline:var(--bz-border-strong,#958A7A);--_shadow-3:var(--bz-shadow-3,0 8px 24px rgb(0 0 0 / 0.55),inset 0 1px 0 rgb(255 255 255 / 0.06));color-scheme:dark}}
:host([theme="dark"]){${al(2, 0)}--_hairline:#958A7A;--_shadow-3:0 8px 24px rgb(0 0 0 / 0.55),inset 0 1px 0 rgb(255 255 255 / 0.06);color-scheme:dark}
:host([theme="light"]){${al(1, 0)}--_hairline:#D9CFB8;--_shadow-3:0 4px 8px rgb(23 32 28 / 0.08),0 12px 32px rgb(23 32 28 / 0.14);color-scheme:light}
:host([placement="inline"]){position:static;inline-size:100%;max-block-size:none;z-index:auto}
*{box-sizing:border-box}[hidden]{display:none!important}
ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column-reverse;gap:var(--_sp5)}
.bn{margin:0 0 var(--_sp4);padding:var(--_sp3) calc(var(--_sp4) + var(--_sp1));border-radius:var(--_radius-sm);background:var(--_surface-muted);color:var(--_text-muted);font-size:0.75rem;line-height:1.45;pointer-events:auto}
.toast{pointer-events:auto;display:flex;gap:var(--_sp5);align-items:flex-start;min-block-size:56px;padding-block:var(--_sp5);padding-inline:var(--_sp6) var(--_sp5);background:var(--_surface-overlay);border:1px solid var(--_hairline);border-inline-start:4px solid var(--_primary);border-radius:var(--_radius-md);box-shadow:var(--_shadow-3);touch-action:pan-y;animation:bzin var(--_dur-3) var(--_ease-enter)}
.toast[data-kind="success"]{border-inline-start-color:var(--_success)}
.toast[data-kind="warning"]{border-inline-start-color:var(--_warning)}
.toast[data-kind="error"]{border-inline-start-color:var(--_danger)}
.toast.exiting{animation:bzout var(--_dur-2) var(--_ease-exit) forwards}
@keyframes bzin{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@keyframes bzout{from{opacity:1;transform:none}to{opacity:0;transform:translateY(8px)}}
.tile{flex:none;inline-size:28px;block-size:28px;display:grid;place-items:center;border-radius:var(--_radius-sm);background:var(--_primary-soft);color:var(--_primary-text)}
.toast[data-kind="success"] .tile{background:var(--_success-tint);color:var(--_success-text)}
.toast[data-kind="warning"] .tile{background:var(--_warning-tint);color:var(--_warning-text)}
.toast[data-kind="error"] .tile{background:var(--_danger-tint);color:var(--_danger-text)}
.body{flex:1 1 auto;min-inline-size:0}
.title{font-size:.9375rem;font-weight:600;line-height:1.45;overflow-wrap:anywhere;unicode-bidi:isolate}
.badge{display:inline-block;margin-inline-start:var(--_sp4);padding:calc(var(--_sp1) / 2) var(--_sp4);border-radius:var(--_radius-pill);background:var(--_surface-muted);color:var(--_text);font-size:.75rem;font-weight:600;font-variant-numeric:tabular-nums;vertical-align:2px}
.msg{margin-block-start:var(--_sp1);font-size:.8125rem;line-height:1.5;color:var(--_text-muted);overflow-wrap:anywhere;unicode-bidi:isolate}
.bnText .title{line-height:1.6}.bnText .msg{line-height:1.65}
.act{display:inline-flex;align-items:center;gap:var(--_sp3);min-block-size:44px;min-inline-size:44px;margin-block-start:var(--_sp2);padding:var(--_sp3) var(--_sp5);border:0;border-radius:var(--_radius-sm);background:transparent;color:var(--_primary-text);font:inherit;font-size:.875rem;font-weight:600;line-height:1.4;text-decoration:none;cursor:pointer;overflow-wrap:anywhere}
.act:hover{background:var(--_primary-soft);text-decoration:underline;text-underline-offset:3px}
:host(:dir(rtl)) .flip svg{transform:scaleX(-1)}
.close{flex:none;inline-size:44px;block-size:44px;display:grid;place-items:center;margin-block-start:calc(var(--_sp3) * -1);margin-inline-end:calc(var(--_sp3) * -1);padding:0;border:0;border-radius:var(--_radius-sm);background:transparent;color:var(--_text-muted);cursor:pointer}
.close:hover{background:var(--_surface-muted);color:var(--_text)}
.act:focus-visible,.close:focus-visible{outline:none;box-shadow:0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring)}
.sr{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media(prefers-reduced-motion:reduce){.toast,.toast.exiting{animation:none}}
:host([motion="reduce"]) .toast,:host([motion="reduce"]) .toast.exiting{animation:none}
@media(forced-colors:active){
.toast{background:Canvas;color:CanvasText;border:2px solid CanvasText;border-inline-start:4px solid CanvasText;box-shadow:none}
.tile{background:Canvas;color:CanvasText}.msg,.bn{color:CanvasText}
.badge{background:Canvas;color:CanvasText;border:1px solid CanvasText}
.act,.close{background:ButtonFace;color:ButtonText;border:1px solid ButtonBorder}
.act:focus-visible,.close:focus-visible{box-shadow:none;outline:3px solid Highlight;outline-offset:2px}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
/* Design variants: .wrap[data-variant] marker; default above unchanged. */
.wrap{--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-sand:#FFE7CF;--_v-peach:#FFD9C7;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-mint:#E8F7EE;--_v-rose:#FDE8EC;--_v-mint-soft:#BFE0D6;--_v-amber-dark:#E08A00;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;--_v-amber-soft:#FFE3B3;--_v-teal-soft:#C7F0EA;--_v-gold-pale:#FFF3CF;--_v-gold2:#FFE0A1;--_accent:var(--bz-accent,#F0A202);}
.wrap.dv .toast{position:relative;border-radius:20px}
.wrap.dv .tile{inline-size:38px;block-size:38px;border-radius:14px}
.wrap.dv .title{font-size:1rem;font-weight:800;letter-spacing:-.01em}
.wrap.dv .msg{font-size:.875rem}
.wrap.dv .act{border-radius:999px}
.wrap.dv .close{border-radius:50%}
.wrap.dv .bn{border-radius:16px}
.wrap.dv .act:focus-visible,.wrap.dv .close:focus-visible{outline:3px solid var(--_v-pink);outline-offset:2px;box-shadow:none}
.wrap.dv .toast[data-kind="success"]{border-inline-start-color:var(--_v-green)}
.wrap.dv .toast[data-kind="warning"]{border-inline-start-color:var(--_v-amber-dark)}
.wrap.dv .toast[data-kind="error"]{border-inline-start-color:var(--_v-red)}
.wrap.dv .toast[data-kind="info"]{border-inline-start-color:var(--_primary)}
.wrap.dv-loud-bazaar .toast{background:linear-gradient(180deg,var(--_v-cream),var(--_v-mint-soft));color:var(--_text);border:2px solid var(--_primary);border-inline-start:10px solid var(--_v-marigold);border-radius:36px 36px 18px 18px;box-shadow:0 18px 36px color-mix(in srgb,var(--_v-marigold) 42%,transparent)}
.wrap.dv-loud-bazaar .tile{border-radius:19px 19px 10px 10px;border:2px solid color-mix(in srgb,var(--_primary) 35%,transparent)}
.wrap.dv-loud-bazaar .toast[data-kind="success"] .tile{background:var(--_v-mint)}
.wrap.dv-loud-bazaar .toast[data-kind="warning"] .tile{background:var(--_v-gold-soft)}
.wrap.dv-loud-bazaar .toast[data-kind="error"] .tile{background:var(--_v-rose)}
.wrap.dv-loud-bazaar .toast[data-kind="info"] .tile{background:var(--_v-teal-soft)}
.wrap.dv-loud-bazaar .title{text-transform:uppercase;letter-spacing:.02em;color:var(--_danger-text)}
.wrap.dv-loud-bazaar .msg{color:color-mix(in srgb,var(--_text) 78%,var(--_v-cream))}
.wrap.dv-loud-bazaar .badge{background:var(--_v-pink);color:var(--_v-cream)}
.wrap.dv-loud-bazaar .act{background:linear-gradient(135deg,var(--_accent),var(--_v-amber-dark));color:var(--_v-ink);box-shadow:0 10px 22px color-mix(in srgb,var(--_v-marigold) 45%,transparent)}
.wrap.dv-loud-bazaar .act:hover{background:var(--_v-marigold)}
.wrap.dv-loud-bazaar .close{background:var(--_v-gold);color:var(--_danger-text)}
.wrap.dv-loud-bazaar .close:hover{background:var(--_v-gold-soft);color:var(--_danger-text)}
.wrap.dv-loud-bazaar .bn{background:var(--_v-cream);color:var(--_danger-text);border:2px dashed var(--_v-marigold)}
.wrap.dv-premium-river .toast{background:linear-gradient(150deg,color-mix(in srgb,var(--_primary) 78%,var(--_v-night)),var(--_v-night));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_accent) 55%,transparent);border-inline-start:4px solid var(--_accent);border-radius:8px;box-shadow:0 22px 44px color-mix(in srgb,var(--_v-night) 55%,transparent)}
.wrap.dv-premium-river .tile{border-radius:50%;background:color-mix(in srgb,var(--_v-cream) 7%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 55%,transparent);color:var(--_accent)}
.wrap.dv-premium-river .title{font-family:serif;font-weight:400;font-size:1.1875rem;letter-spacing:.01em}
.wrap.dv-premium-river .msg{color:color-mix(in srgb,var(--_v-cream) 76%,var(--_primary))}
.wrap.dv-premium-river .badge{background:transparent;border:1px solid var(--_accent);color:var(--_accent)}
.wrap.dv-premium-river .act{background:var(--_accent);color:var(--_v-ink);border-radius:0;text-transform:uppercase;letter-spacing:.12em;font-size:.8125rem}
.wrap.dv-premium-river .act:hover{background:var(--_v-gold-soft)}
.wrap.dv-premium-river .close{border:1px solid color-mix(in srgb,var(--_accent) 45%,transparent);color:var(--_accent)}
.wrap.dv-premium-river .close:hover{background:color-mix(in srgb,var(--_v-cream) 10%,transparent);color:var(--_accent)}
.wrap.dv-premium-river .bn{background:var(--_v-night);color:var(--_v-cream);border:1px solid var(--_accent);border-radius:8px}
.wrap.dv-neo-brutal .toast{background:var(--_v-paper);color:var(--_v-ink);border:3px solid var(--_v-ink);border-inline-start:12px solid var(--_v-yellow);border-radius:0;box-shadow:8px 8px 0 var(--_v-ink)}
.wrap.dv-neo-brutal .tile{border:3px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-ink);background:var(--_v-yellow);color:var(--_v-ink);transform:rotate(-3deg)}
.wrap.dv-neo-brutal .toast[data-kind="success"] .tile{background:var(--_v-green-soft)}
.wrap.dv-neo-brutal .toast[data-kind="warning"] .tile{background:var(--_v-amber-soft)}
.wrap.dv-neo-brutal .toast[data-kind="error"] .tile{background:var(--_v-pink-soft)}
.wrap.dv-neo-brutal .toast[data-kind="info"] .tile{background:var(--_v-blue-soft)}
.wrap.dv-neo-brutal .title{text-transform:uppercase;font-weight:900;letter-spacing:.01em}
.wrap.dv-neo-brutal .msg{color:var(--_v-ink)}
.wrap.dv-neo-brutal .badge{background:var(--_v-pink);color:var(--_v-cream);border:2px solid var(--_v-ink);border-radius:0}
.wrap.dv-neo-brutal .act{background:var(--_v-pink);color:var(--_v-cream);border:3px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-ink);text-transform:uppercase}
.wrap.dv-neo-brutal .act:hover{background:var(--_v-yellow);color:var(--_v-ink)}
.wrap.dv-neo-brutal .close{background:var(--_v-yellow);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:3px 3px 0 var(--_v-ink)}
.wrap.dv-neo-brutal .close:hover{background:var(--_v-lilac-soft);color:var(--_v-ink)}
.wrap.dv-neo-brutal .bn{background:var(--_v-yellow);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink);font-weight:700}
.wrap.dv-rickshaw-art .toast{background:radial-gradient(circle at 50% 0,var(--_v-gold-pale),var(--_v-paper) 72%);color:var(--_text);border:2px solid color-mix(in srgb,var(--_v-green) 50%,transparent);border-inline-start:8px dashed var(--_v-green);border-radius:20px;padding-block-start:calc(var(--_sp6) + var(--_sp5));box-shadow:0 16px 34px color-mix(in srgb,var(--_v-green) 28%,transparent)}
.wrap.dv-rickshaw-art .toast::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:12px;border-radius:18px 18px 0 0;background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_primary) 78px 104px)}
.wrap.dv-rickshaw-art .tile{border-radius:50%;border:3px dashed color-mix(in srgb,var(--_v-green) 55%,transparent);background:radial-gradient(circle at 50% 38%,var(--_v-gold-pale),var(--_v-gold2))}
.wrap.dv-rickshaw-art .title{color:var(--_v-green-dark)}
.wrap.dv-rickshaw-art .msg{color:color-mix(in srgb,var(--_text) 80%,var(--_v-paper))}
.wrap.dv-rickshaw-art .badge{background:var(--_v-red);color:var(--_v-cream)}
.wrap.dv-rickshaw-art .act{background:linear-gradient(135deg,var(--_v-green),var(--_v-green-dark));color:var(--_v-cream);border-radius:13px;box-shadow:0 5px 0 var(--_v-green-dark)}
.wrap.dv-rickshaw-art .act:hover{background:var(--_v-green-dark)}
.wrap.dv-rickshaw-art .close{position:relative;background:var(--_v-green);color:var(--_v-cream);border:2px dashed var(--_v-gold)}
.wrap.dv-rickshaw-art .close:hover{background:var(--_v-red);color:var(--_v-cream)}
.wrap.dv-rickshaw-art .bn{background:var(--_v-gold-pale);color:var(--_v-green-dark);border:2px dashed var(--_v-green)}
.wrap.dv-swiss-grid .toast{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-top:8px solid var(--_v-swiss);border-inline-start:8px solid var(--_v-ink);border-radius:0;box-shadow:none}
.wrap.dv-swiss-grid .toast[data-kind="error"]{border-inline-start-color:var(--_v-swiss)}
.wrap.dv-swiss-grid .toast[data-kind="info"]{border-inline-start-color:var(--_v-ink)}
.wrap.dv-swiss-grid .tile{background:var(--_v-grey);border-radius:0;border-inline-start:4px solid var(--_v-swiss)}
.wrap.dv-swiss-grid .title{font-size:1.0625rem;letter-spacing:-.03em}
.wrap.dv-swiss-grid .msg{color:color-mix(in srgb,var(--_v-ink) 72%,var(--_v-grey))}
.wrap.dv-swiss-grid .badge{background:var(--_v-swiss);color:var(--_v-cream);border-radius:0;letter-spacing:.08em}
.wrap.dv-swiss-grid .act{background:var(--_v-swiss);color:var(--_v-cream);border-radius:0;text-transform:uppercase;letter-spacing:.08em;font-size:.8125rem}
.wrap.dv-swiss-grid .act:hover{background:var(--_v-ink)}
.wrap.dv-swiss-grid .close{background:var(--_v-grey);color:var(--_v-ink);border-radius:0}
.wrap.dv-swiss-grid .close:hover{background:var(--_v-swiss);color:var(--_v-cream)}
.wrap.dv-swiss-grid .bn{background:var(--_v-grey);color:var(--_v-ink);border-inline-start:6px solid var(--_v-swiss);border-radius:0}
.wrap.dv-night-market .toast{background:linear-gradient(150deg,var(--_v-night),var(--_v-indigo));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 55%,transparent);border-inline-start:4px solid var(--_v-magenta);border-radius:24px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 36%,transparent),0 22px 48px color-mix(in srgb,var(--_v-magenta) 32%,transparent)}
.wrap.dv-night-market .tile{background:color-mix(in srgb,var(--_v-cream) 8%,transparent);border:1px solid color-mix(in srgb,var(--_v-cream) 18%,transparent);color:var(--_v-lilac)}
.wrap.dv-night-market .title bdi{background:linear-gradient(90deg,var(--_v-lilac),var(--_v-magenta));-webkit-background-clip:text;background-clip:text;color:transparent}
.wrap.dv-night-market .msg{color:color-mix(in srgb,var(--_v-cream) 78%,var(--_v-violet))}
.wrap.dv-night-market .badge{background:var(--_v-violet);color:var(--_v-cream)}
.wrap.dv-night-market .act{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream);border-radius:15px;box-shadow:0 14px 28px color-mix(in srgb,var(--_v-magenta) 42%,transparent)}
.wrap.dv-night-market .act:hover{background:linear-gradient(90deg,var(--_v-magenta),var(--_v-violet))}
.wrap.dv-night-market .close{background:color-mix(in srgb,var(--_v-cream) 9%,transparent);border:1px solid color-mix(in srgb,var(--_v-cream) 18%,transparent);border-radius:12px;color:var(--_v-lilac)}
.wrap.dv-night-market .close:hover{background:var(--_v-magenta);color:var(--_v-cream)}
.wrap.dv-night-market .bn{background:var(--_v-indigo);color:var(--_v-cream);border:1px solid var(--_v-violet)}
.wrap.dv-premium-river .toast[data-kind="success"],.wrap.dv-night-market .toast[data-kind="success"]{border-inline-start-color:var(--_v-green-soft)}
.wrap.dv-premium-river .toast[data-kind="warning"],.wrap.dv-night-market .toast[data-kind="warning"]{border-inline-start-color:var(--_v-gold2)}
.wrap.dv-premium-river .toast[data-kind="error"],.wrap.dv-night-market .toast[data-kind="error"]{border-inline-start-color:var(--_v-pink-soft)}
.wrap.dv-premium-river .toast[data-kind="info"]{border-inline-start-color:var(--_accent)}
.wrap.dv-night-market .toast[data-kind="info"]{border-inline-start-color:var(--_v-blue-soft)}
.wrap.dv-premium-river .toast[data-kind="success"] .tile,.wrap.dv-night-market .toast[data-kind="success"] .tile{color:var(--_v-green-soft)}
.wrap.dv-premium-river .toast[data-kind="warning"] .tile,.wrap.dv-night-market .toast[data-kind="warning"] .tile{color:var(--_v-gold2)}
.wrap.dv-premium-river .toast[data-kind="error"] .tile,.wrap.dv-night-market .toast[data-kind="error"] .tile{color:var(--_v-pink-soft)}
.wrap.dv-premium-river .toast[data-kind="info"] .tile{color:var(--_accent)}
.wrap.dv-night-market .toast[data-kind="info"] .tile{color:var(--_v-blue-soft)}
.wrap.dv-deal-machine .toast{background:var(--_v-cream2);color:var(--_v-ink);border:1px solid var(--_v-sand);border-inline-start:8px solid var(--_v-orange);border-radius:12px;padding-block:var(--_sp4);padding-inline:var(--_sp5) var(--_sp4);gap:var(--_sp4);box-shadow:0 14px 30px color-mix(in srgb,var(--_v-orange) 30%,transparent)}
.wrap.dv-deal-machine .tile{inline-size:34px;block-size:34px;border-radius:10px;background:linear-gradient(160deg,var(--_v-cream2),var(--_v-peach))}
.wrap.dv-deal-machine .title{text-transform:uppercase;font-weight:900;font-style:italic;letter-spacing:.01em}
.wrap.dv-deal-machine .msg{color:color-mix(in srgb,var(--_v-ink) 76%,var(--_v-orange));font-size:.8125rem}
.wrap.dv-deal-machine .badge{background:var(--_v-yellow);color:var(--_v-ink);font-weight:900}
.wrap.dv-deal-machine .act{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));color:var(--_v-cream);border-radius:9px;text-transform:uppercase;letter-spacing:.05em;box-shadow:0 10px 20px color-mix(in srgb,var(--_v-orange) 36%,transparent)}
.wrap.dv-deal-machine .act:hover{background:var(--_v-orange)}
.wrap.dv-deal-machine .close{background:var(--_v-sand);color:var(--_v-orange);border-radius:10px}
.wrap.dv-deal-machine .close:hover{background:var(--_v-orange);color:var(--_v-cream)}
.wrap.dv-deal-machine .bn{background:var(--_v-yellow);color:var(--_v-ink);border:1px dashed var(--_v-orange);border-radius:10px;font-weight:700}
.wrap.dv-soft-clay .toast{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border:1px solid var(--_v-clay-pale);border-inline-start:8px solid var(--_v-clay-soft);border-radius:28px;box-shadow:0 20px 40px color-mix(in srgb,var(--_v-clay) 24%,transparent),inset 0 2px 0 color-mix(in srgb,var(--_v-cream) 70%,transparent)}
.wrap.dv-soft-clay .tile{border-radius:16px;background:linear-gradient(150deg,var(--_v-clay-pale),var(--_v-clay-soft));box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-cream) 62%,transparent),inset 0 -10px 18px color-mix(in srgb,var(--_v-clay) 18%,transparent)}
.wrap.dv-soft-clay .title{color:var(--_v-clay-ink)}
.wrap.dv-soft-clay .msg{color:color-mix(in srgb,var(--_v-clay-ink) 74%,var(--_v-clay-bg))}
.wrap.dv-soft-clay .badge{background:var(--_v-clay-soft);color:var(--_v-clay-ink)}
.wrap.dv-soft-clay .act{background:var(--_v-clay-ink);color:var(--_v-clay-bg);box-shadow:0 14px 26px color-mix(in srgb,var(--_v-clay-ink) 32%,transparent)}
.wrap.dv-soft-clay .act:hover{background:var(--_v-clay);color:var(--_v-cream)}
.wrap.dv-soft-clay .close{background:var(--_v-cream);color:var(--_v-clay);box-shadow:0 8px 18px color-mix(in srgb,var(--_v-clay) 24%,transparent)}
.wrap.dv-soft-clay .close:hover{background:var(--_v-clay-pale);color:var(--_v-clay)}
.wrap.dv-soft-clay .bn{background:var(--_v-clay-pale);color:var(--_v-clay-ink);border-radius:18px}
@media(prefers-reduced-motion:reduce){.wrap.dv .toast{animation:none;transition:none}}
:host([motion="reduce"]) .wrap.dv .toast{animation:none;transition:none}
@media(forced-colors:active){.wrap.dv .toast,.wrap.dv .bn{background:Canvas;color:CanvasText;border:2px solid CanvasText;border-inline-start:4px solid CanvasText;box-shadow:none}.wrap.dv .toast::before{display:none}.wrap.dv .toast[data-kind] .tile,.wrap.dv .badge{background:Canvas;color:CanvasText;border:1px solid CanvasText;box-shadow:none}.wrap.dv .title,.wrap.dv .title bdi,.wrap.dv .msg{background:none;color:CanvasText}.wrap.dv .act,.wrap.dv .close{background:ButtonFace;color:ButtonText;border:1px solid ButtonBorder;box-shadow:none}.wrap.dv .act:focus-visible,.wrap.dv .close:focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
`;
const toastRegistry = () => {
  const k = Symbol.for("bz.toastStackRegistry.v1");
  return globalThis[k] ??= { page: null, marketing: 0 };
};
const promoPresent = () => {
  const r = globalThis[Symbol.for("bz.campaignSlotRegistry.v1")];
  if (!r) return false;
  if (typeof r === "boolean") return r;
  if (r instanceof Set || r instanceof Map) return r.size > 0;
  if (Array.isArray(r)) return r.length > 0;
  if (typeof r === "object") {
    if (r.present || r.hero || r.slim) return true;
    for (const key of ["entries", "slots", "claims", "promos"])
      if (Array.isArray(r[key]) && r[key].length) return true;
    if (typeof r.count === "number") return r.count > 0;
  }
  return false;
};
const hrefOk = (href) => {
  if (typeof href !== "string" || !href.trim()) return false;
  const h = href.trim();
  if (h.startsWith("//") || h.includes("\\")) return false;
  if (/^(javascript|data|vbscript):/i.test(h)) return false;
  if (/^https?:\/\//i.test(h)) {
    try { return new URL(h).host === location.host || /^https:\/\//i.test(h); }
    catch { return false; }
  }
  return !/^[a-z][a-z0-9+.-]*:/i.test(h);
};

class BzToastStack extends HTMLElement {
  static get observedAttributes() { return ATTRS; }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._toasts = []; this._seq = 0; this._strings = null;
    this._built = false; this._duplicate = false; this._lastPromote = 0;
    this._promoteTimer = 0; this._ann = { polite: {}, assertive: {} };
    this._sub = () => { this._syncClocks(); this._promote(); };
    this._vis = () => this._syncClocks();
    this._mq = typeof matchMedia !== "undefined"
      ? matchMedia("(max-width: 767px)") : null;
    this._mqFn = () => this._recap();
    for (const p of [...ATTRS.map(camel), "strings"])
      if (Object.prototype.hasOwnProperty.call(this, p)) {
        const v = this[p]; delete this[p]; this[p] = v;
      }
  }
  connectedCallback() {
    if (!this._built) this._build();
    this._claim();
    bzStack().subscribers.add(this._sub);
    document.addEventListener("visibilitychange", this._vis);
    this._mq?.addEventListener?.("change", this._mqFn);
    this._renderChrome(); this._syncClocks(); this._promote();
  }
  disconnectedCallback() {
    bzStack().subscribers.delete(this._sub);
    document.removeEventListener("visibilitychange", this._vis);
    this._mq?.removeEventListener?.("change", this._mqFn);
    const reg = toastRegistry();
    if (reg.page === this) reg.page = null;
    this._syncClocks(); /* clocks pause while disconnected */
  }
  attributeChangedCallback(name, _old, value) {
    if (name === "placement") this._claim();
    if (name === "disabled" && value !== null && this._built)
      this.clear();
    if (name === "surface" && value === "checkout") {
      for (const t of [...this._toasts])
        if (t.state === "queued" && !PROTECTED.has(t.category)
          && t.kind !== "warning")
          this._dismiss(t, "replaced", "surface");
    }
    if (this._built) { this._renderChrome(); this._patchAll(); this._recap(); }
  }
  _claim() {
    const reg = toastRegistry();
    if (this.placement === "inline") {
      this._duplicate = false;
      if (reg.page === this) reg.page = null;
    }
    else if (!reg.page || reg.page === this) {
      reg.page = this; this._duplicate = false;
    } else this._duplicate = true;
    if (this._built) this._renderChrome();
  }
  get placement() {
    return this.getAttribute("placement") === "inline" ? "inline" : "page";
  }
  set placement(v) { this.setAttribute("placement", v); }
  get surface() {
    const v = this.getAttribute("surface");
    return SURFACES.includes(v) ? v : null;
  }
  set surface(v) {
    if (v === null || v === undefined) this.removeAttribute("surface");
    else this.setAttribute("surface", v);
  }
  get locale() { return this._locale(); }
  set locale(v) { this.setAttribute("locale", v); }
  get numerals() { return this.getAttribute("numerals"); }
  set numerals(v) { this.setAttribute("numerals", v); }
  get motion() { return this.getAttribute("motion") || "auto"; }
  set motion(v) { this.setAttribute("motion", v); }
  get theme() { return this.getAttribute("theme") || "system"; }
  set theme(v) { this.setAttribute("theme", v); }
  get variant() { const v = this.getAttribute("variant");
    return DESIGN_VARIANTS.includes(v) ? v : "default"; }
  set variant(v) {
    if (v === null || v === undefined) this.removeAttribute("variant");
    else this.setAttribute("variant", v);
  }
  _design() { return this.variant === "default" ? null : this.variant; }
  _syncVariant() {
    if (!this._built || !this.$?.root) return;
    const dv = this._design();
    this.$.root.dataset.variant = dv ?? "default";
    this.$.root.classList.toggle("dv", !!dv);
    for (const v of DESIGN_VARIANTS)
      this.$.root.classList.toggle("dv-" + v, v === dv);
  }
  get disabled() { return this.hasAttribute("disabled"); }
  set disabled(v) { this.toggleAttribute("disabled", !!v); }
  get strings() { return this._strings; }
  set strings(v) {
    this._strings = v && typeof v === "object" ? v : null;
    if (this._built) { this._renderChrome(); this._patchAll(); }
  }
  get toasts() {
    return this._toasts.map((t) => ({ id: t.id, key: t.key, kind: t.kind,
      category: t.category, state: t.state, count: t.count }));
  }
  get visibleCount() {
    return this._toasts.filter((t) => t.state === "visible").length;
  }
  _locale() { return bzLocale(this); }
  /* Prose class: locale default, numerals attribute overrides.
     The dedupe badge stays Latin tabular per spec section 11.2. */
  _sys() { return bzSys(this, "P", this._locale()); }
  _t(key, vars = {}) {
    let tpl = STRINGS.en[key] || key;
    const ph = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1])
      .sort().join(",");
    for (const o of [this._strings?.[key],
      this.getAttribute("label-" + kebab(key))])
      if (typeof o === "string" && o.trim() && ph(o) === ph(tpl)) tpl = o;
    return tpl.replace(/\{(\w+)\}/g, (_, x) => vars[x] ?? "");
  }
  _reduced() {
    return this.getAttribute("motion") === "reduce"
      || (typeof matchMedia !== "undefined"
        && matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  _build() {
    this._built = true;
    this.shadowRoot.innerHTML = `<style>${CSS}</style>`
      + `<div class="wrap" id="root" data-variant="default">`
      + `<p class="bn" id="bn" lang="en" hidden></p>`
      + `<ul id="list" hidden></ul>`
      + `<div class="sr" id="polite" aria-live="polite" aria-atomic="true"></div>`
      + `<div class="sr" id="assertive" aria-live="assertive" aria-atomic="true"></div>`
      + `</div>`;
    this.$ = {};
    for (const el of this.shadowRoot.querySelectorAll("[id]")) this.$[el.id] = el;
    this._syncVariant();
  }
  _renderChrome() {
    if (!this._built) return;
    this._syncVariant();
    const locale = this._locale();
    const bnFallback = locale === "bn" && !BN_REVIEWED && !this._strings;
    const anyVisible = this.visibleCount > 0;
    const exiting = !!this.$.list.querySelector(".exiting");
    this.$.bn.hidden = !(bnFallback && anyVisible && !this._duplicate);
    if (!this.$.bn.hidden) this.$.bn.textContent = this._t("bnFallback");
    this.$.list.hidden = (!anyVisible && !exiting) || this._duplicate;
    this.$.list.setAttribute("aria-label", this._t("regionLabel"));
    this.$.list.lang = bnFallback ? "en" : locale;
    this.$.list.classList.toggle("bnText", locale === "bn");
  }
  _topmost() {
    const visible = this._toasts.filter((t) => t.state === "visible");
    return visible.sort((a, b) => (b.shown || 0) - (a.shown || 0))[0] || null;
  }
  _covered() {
    if (this.placement === "inline") return false;
    return bzStack().entries.some((e) => e.modal !== false
      && !["menu", "popover", "search-suggestions", "category-menu",
        "account-menu"].includes(e.kind));
  }
  _cap() {
    if (this.placement === "inline") return 1;
    return this._mq?.matches ? 2 : 3;
  }
  _validate(o) {
    if (!o || typeof o !== "object" || Array.isArray(o)) return null;
    if ("type" in o || "actionLabel" in o) return null; /* legacy, no shim */
    const kind = o.kind, category = o.category ?? "echo";
    if (!KINDS.includes(kind) || !CATS[category]?.includes(kind)) return null;
    const title = typeof o.title === "string" ? o.title.trim() : "";
    const message = typeof o.message === "string" ? o.message.trim() : "";
    if ((o.title !== undefined && typeof o.title !== "string")
      || (o.message !== undefined && typeof o.message !== "string")) return null;
    if (!title && !message) return null;
    let action = null;
    if (o.action !== undefined && o.action !== null) {
      const a = o.action;
      if (!a || typeof a !== "object" || Array.isArray(a)) return null;
      if (typeof a.label !== "string" || !a.label.trim()) return null;
      if (!CAT_ACTIONS[category].includes(a.actionKind)) return null;
      if (a.href !== undefined && a.actionKind !== "navigate") return null;
      if (a.href !== undefined && !hrefOk(a.href)) return null;
      action = { label: a.label.trim(), actionKind: a.actionKind,
        href: a.href?.trim() ?? null };
    }
    if (category === "undo" && action?.actionKind !== "undo") return null;
    const idField = (v) => v === undefined || v === null ? null
      : typeof v === "string" && v.trim() ? v : undefined;
    const key = idField(o.key), entityId = idField(o.entityId);
    const campaignId = idField(o.campaignId);
    if (key === undefined || entityId === undefined
      || campaignId === undefined) return null;
    if (category === "marketing" && !campaignId) return null;
    if (category !== "marketing" && campaignId) return null;
    const announce = o.announce ?? "auto";
    if (!["auto", "visual-only"].includes(announce)) return null;
    if (o.returnFocusTo !== undefined && o.returnFocusTo !== null
      && !(o.returnFocusTo instanceof Element)) return null;
    const floor = category === "undo" ? UNDO_MS
      : kind === "warning" || kind === "error" || category === "rollback"
        ? 8000 : 5000;
    let duration;
    if (category === "undo") {
      if (o.duration !== undefined && o.duration !== UNDO_MS) return null;
      duration = UNDO_MS;
    } else if (o.duration === undefined) {
      const g = graphemeCount(title + message);
      const extra = Math.ceil(Math.max(0, g - 40) * 50 / 500) * 500;
      duration = Math.max(floor, Math.min(UNDO_MS, 5000 + extra));
    } else {
      if (typeof o.duration !== "number" || !Number.isFinite(o.duration)
        || o.duration < 0 || o.duration > UNDO_MS) return null;
      if (o.duration === 0) {
        if (!(kind === "warning" || category === "error-echo"
          || category === "rollback")) return null;
      } else if (o.duration < floor) return null;
      duration = o.duration;
    }
    return { kind, category, title, message, action, key, entityId,
      campaignId, announce, duration,
      returnFocusTo: o.returnFocusTo ?? null };
  }
  _suppressedBy(v) {
    const surface = this.surface;
    if (v.category === "marketing") {
      if (surface === "cart" || surface === "checkout") return "surface";
      if (promoPresent()) return "promo";
      if (toastRegistry().marketing >= 1) return "promo";
      return null;
    }
    if (PROTECTED.has(v.category)) return null;
    if (surface === "checkout" && v.kind !== "warning") return "surface";
    if (promoPresent() && v.category === "echo" && !v.action) return "promo";
    return null;
  }
  push(options) {
    if (!this._built) this._build();
    if (this._duplicate || this.disabled) return null;
    const v = this._validate(options);
    if (!v) return null;
    const existing = v.key
      ? this._toasts.find((t) => t.key === v.key && t.state !== "exiting")
      : null;
    if (existing) return this._update(existing, v);
    const t = { ...v, id: `toast-${++this._seq}`, state: "queued",
      count: 1, extensions: 0, remaining: v.duration, timer: 0,
      startedAt: 0, node: null, refs: null, announced: false,
      hover: false, focus: false, hold: false, holdTimer: 0 };
    const suppressedBy = this._suppressedBy(v);
    if (suppressedBy) {
      this._emitDismiss(t, "replaced", suppressedBy);
      return t.id;
    }
    if (v.category === "marketing") toastRegistry().marketing++;
    this._toasts.push(t);
    this._promote();
    this._overflow(t);
    return t.id;
  }
  _update(t, v) {
    const prev = { kind: t.kind, category: t.category, count: t.count };
    this._freeze(t);
    const escalated = (v.kind === "error" && t.kind !== "error")
      || (v.kind === "warning" && ["info", "success"].includes(t.kind))
      || (["rollback", "error-echo"].includes(v.category)
        && !["rollback", "error-echo"].includes(t.category));
    Object.assign(t, v);
    t.count++;
    if (t.state === "visible") {
      if (t.category === "undo") { t.remaining = UNDO_MS; t.startedAt = 0; }
      else if (t.extensions < 3) {
        t.extensions++; t.remaining = t.duration; t.startedAt = 0;
      }
      this._patch(t); this._syncClock(t);
      if (escalated && t.announce === "auto") this._announce(t);
    } else t.remaining = t.duration;
    this.dispatchEvent(new CustomEvent("bz-toast-update", {
      bubbles: true, composed: true,
      detail: { id: t.id, key: t.key, entityId: t.entityId,
        value: { kind: t.kind, category: t.category, count: t.count },
        previousValue: prev } }));
    this._promote();
    return t.id;
  }
  _overflow(incoming) {
    const queued = () => this._toasts.filter((t) => t.state === "queued");
    while (queued().length > QUEUE_CAP) {
      const q = queued();
      const unprotected = q.filter((t) => !PROTECTED.has(t.category)
        && t !== incoming);
      if (!unprotected.length) {
        if (PROTECTED.has(incoming.category)) return; /* cap yields */
        if (incoming.state === "queued") this._dismiss(incoming, "overflow");
        return;
      }
      const rank = (t) => t.kind === "info" ? 0 : t.kind === "success" ? 1 : 2;
      unprotected.sort((a, b) => rank(a) - rank(b)
        || this._toasts.indexOf(a) - this._toasts.indexOf(b));
      this._dismiss(unprotected[0], "overflow");
    }
  }
  _eligible(t) {
    if (t.duration === 0 && this._toasts.some((x) => x !== t
      && x.state === "visible" && x.duration === 0)) return false;
    return true;
  }
  _promote() {
    if (!this._built || this._duplicate || this.disabled) return;
    if (this._covered()) { this._syncClocks(); return; }
    const now = Date.now();
    const wait = this._reduced() ? 0 : 120 - (now - this._lastPromote);
    if (wait > 0 && this.visibleCount < this._cap()
      && this._toasts.some((t) => t.state === "queued" && this._eligible(t))) {
      clearTimeout(this._promoteTimer);
      this._promoteTimer = setTimeout(() => this._promote(), wait);
      return;
    }
    while (this.visibleCount < this._cap()) {
      const q = this._toasts.filter((t) => t.state === "queued"
        && this._eligible(t));
      if (!q.length) break;
      const next = q.find((t) => PROTECTED.has(t.category)) || q[0];
      this._show(next);
      this._lastPromote = Date.now();
      if (!this._reduced()
        && this._toasts.some((t) => t.state === "queued")) {
        clearTimeout(this._promoteTimer);
        this._promoteTimer = setTimeout(() => this._promote(), 120);
        break;
      }
    }
    this._renderChrome();
  }
  _recap() {
    if (!this._built) return;
    let excess = this.visibleCount - this._cap();
    if (excess > 0) {
      const visible = this._toasts.filter((t) => t.state === "visible");
      for (const t of visible.slice(-excess)) {
        this._freeze(t);
        t.state = "queued";
        t.node?.remove(); t.node = null; t.refs = null;
      }
      /* excess returns to queue head in original order */
      const returned = visible.slice(-excess);
      this._toasts = [...returned,
        ...this._toasts.filter((t) => !returned.includes(t))];
    }
    this._renderChrome(); this._promote();
  }
  _show(t) {
    t.state = "visible"; t.shown = ++this._seq;
    const li = document.createElement("li");
    li.className = "toast";
    li.dataset.kind = t.kind; li.dataset.category = t.category;
    t.node = li;
    this._fill(t);
    this.$.list.append(li);
    li.addEventListener("mouseenter", () => { t.hover = true; this._syncClock(t); });
    li.addEventListener("mouseleave", () => { t.hover = false; this._syncClock(t); });
    li.addEventListener("focusin", () => { t.focus = true; this._syncClock(t); });
    li.addEventListener("focusout", (e) => {
      if (!li.contains(e.relatedTarget)) { t.focus = false; this._syncClock(t); }
    });
    this._swipe(t);
    this._renderChrome();
    if (!t.announced && t.announce === "auto") this._announce(t);
    t.announced = true;
    this._syncClock(t);
  }
  _fill(t) {
    const li = t.node;
    const hadFocus = li.contains(this.shadowRoot.activeElement)
      ? (this.shadowRoot.activeElement.classList.contains("act")
        ? "act" : "close") : null;
    li.dataset.kind = t.kind; li.dataset.category = t.category;
    li.replaceChildren();
    const tile = document.createElement("span");
    tile.className = "tile"; tile.setAttribute("aria-hidden", "true");
    tile.innerHTML = icon(KIND_ICON[t.kind], 20);
    const body = document.createElement("div"); body.className = "body";
    if (t.title) {
      const title = document.createElement("div"); title.className = "title";
      const bdi = document.createElement("bdi"); bdi.textContent = t.title;
      title.append(bdi);
      if (t.count >= 2) {
        const badge = document.createElement("span");
        badge.className = "badge";
        badge.setAttribute("aria-hidden", "true");
        badge.textContent = `×${t.count}`;
        const sr = document.createElement("span");
        sr.className = "sr";
        sr.textContent = bzDig(this._t("count", { count: t.count }),
          this._sys());
        title.append(badge, sr);
      }
      body.append(title);
    }
    if (t.message) {
      const msg = document.createElement("div"); msg.className = "msg";
      const bdi = document.createElement("bdi"); bdi.textContent = t.message;
      msg.append(bdi); body.append(msg);
    }
    let act = null;
    if (t.action) {
      act = document.createElement(t.action.href ? "a" : "button");
      if (!t.action.href) act.type = "button";
      else act.href = t.action.href;
      act.className = "act";
      if (t.action.actionKind === "undo") {
        const s = document.createElement("span");
        s.className = "flip"; s.setAttribute("aria-hidden", "true");
        s.innerHTML = icon("undo", 16); act.append(s);
        act.setAttribute("aria-description", bzDig(
          this._t("undoAvailable"), this._sys()));
      }
      act.append(document.createTextNode(t.action.label));
      act.addEventListener("click", () => {
        this.dispatchEvent(new CustomEvent("bz-toast-action", {
          bubbles: true, composed: true,
          detail: { id: t.id, key: t.key, entityId: t.entityId,
            campaignId: t.campaignId, kind: t.kind, category: t.category,
            actionKind: t.action.actionKind } }));
        this._dismiss(t, "action");
      });
      body.append(act);
    }
    const close = document.createElement("button");
    close.type = "button"; close.className = "close";
    close.setAttribute("aria-label",
      this._t("dismiss", { title: t.title || t.message }));
    close.innerHTML = icon("close", 20);
    close.addEventListener("click", () => this._dismiss(t, "close"));
    li.append(tile, body, close);
    t.refs = { act, close };
    if (hadFocus) (hadFocus === "act" && act ? act : close).focus();
  }
  _patch(t) { if (t.node) this._fill(t); }
  _patchAll() {
    for (const t of this._toasts) if (t.state === "visible") this._patch(t);
  }
  _swipe(t) {
    const li = t.node;
    let start = null;
    li.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button, a")) return;
      try { li.setPointerCapture(e.pointerId); } catch { /* optional */ }
      start = { x: e.clientX, y: e.clientY, axis: null, held: false,
        at: Date.now() };
      clearTimeout(t.holdTimer);
      t.holdTimer = setTimeout(() => {
        if (start && !start.axis) { start.held = true; t.hold = true; this._syncClock(t); }
      }, 300);
    });
    li.addEventListener("pointermove", (e) => {
      if (!start) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!start.axis) {
        if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) {
          start = null; clearTimeout(t.holdTimer); return; /* scroll wins */
        }
        if (Math.abs(dx) > 8) { start.axis = "x"; clearTimeout(t.holdTimer); }
        else return;
      }
      const dir = getComputedStyle(this).direction === "rtl" ? -1 : 1;
      const toward = Math.max(0, dx * dir);
      li.style.transform = `translateX(${toward * dir}px)`;
      start.toward = toward;
    });
    const end = () => {
      if (!start) return;
      const s = start; start = null;
      clearTimeout(t.holdTimer);
      if (s.held) {
        t.holdTimer = setTimeout(() => { t.hold = false; this._syncClock(t); }, 2000);
      }
      const threshold = Math.min(64, li.offsetWidth * 0.4);
      if (s.axis === "x" && (s.toward || 0) >= threshold) {
        if (!this._dismiss(t, "swipe")) li.style.transform = "";
      } else li.style.transform = "";
    };
    li.addEventListener("pointerup", end);
    li.addEventListener("pointercancel", end);
  }
  _announce(t) {
    const kindWord = this._t("kind" + t.kind[0].toUpperCase() + t.kind.slice(1));
    let text = t.title && t.message
      ? this._t("announce", { kindWord, title: t.title, message: t.message })
      : this._t("announceTitleOnly",
          { kindWord, title: t.title || t.message });
    if (t.category === "undo")
      text += " " + bzDig(this._t("undoAvailable"), this._sys());
    const region = t.kind === "error" || t.category === "rollback"
      || t.category === "error-echo" ? "assertive" : "polite";
    const slot = this._ann[region];
    slot.pending = text;
    clearTimeout(slot.timer);
    const since = Date.now() - (slot.last || 0);
    const delay = Math.max(0, 300 - since);
    const set = () => {
      const el = this.$[region];
      el.textContent = "";
      const write = () => {
        el.textContent = slot.pending; slot.last = Date.now();
        slot.pending = null;
      };
      if (typeof requestAnimationFrame !== "undefined")
        requestAnimationFrame(write);
      else setTimeout(write, 0);
    };
    if (delay > 0) slot.timer = setTimeout(set, delay);
    else set();
  }
  _paused(t) {
    return t.hover || t.focus || t.hold || document.hidden
      || this._covered() || !this.isConnected;
  }
  _freeze(t) {
    if (t.timer) {
      clearTimeout(t.timer); t.timer = 0;
      if (t.startedAt) t.remaining = Math.max(0,
        t.remaining - (Date.now() - t.startedAt));
      t.startedAt = 0;
    }
  }
  _syncClock(t) {
    if (t.state !== "visible" || t.duration === 0) { this._freeze(t); return; }
    if (this._paused(t)) { this._freeze(t); return; }
    if (t.timer) return;
    t.startedAt = Date.now();
    t.timer = setTimeout(() => { t.timer = 0; this._dismiss(t, "timeout"); },
      t.remaining);
  }
  _syncClocks() { for (const t of this._toasts) this._syncClock(t); }
  _emitDismiss(t, reason, suppressedBy) {
    const detail = { id: t.id, key: t.key, entityId: t.entityId,
      campaignId: t.campaignId, kind: t.kind, category: t.category,
      reason, count: t.count };
    if (reason === "replaced") detail.suppressedBy = suppressedBy;
    const ev = new CustomEvent("bz-toast-dismiss", { bubbles: true,
      composed: true, cancelable: reason === "close" || reason === "swipe",
      detail });
    this.dispatchEvent(ev);
    return !ev.defaultPrevented;
  }
  _dismiss(t, reason, suppressedBy) {
    const idx = this._toasts.indexOf(t);
    if (idx < 0 || t.state === "exiting") return false;
    const wasVisible = t.state === "visible";
    const hadFocus = wasVisible
      && t.node?.contains(this.shadowRoot.activeElement);
    if (!this._emitDismiss(t, reason, suppressedBy)) return false; /* veto */
    this._freeze(t);
    clearTimeout(t.holdTimer);
    this._toasts.splice(idx, 1);
    if (wasVisible && t.node) {
      const node = t.node;
      node.classList.add("exiting");
      node.setAttribute("aria-hidden", "true");
      if ("inert" in node) node.inert = true;
      for (const b of node.querySelectorAll("button, a")) b.tabIndex = -1;
      const remove = () => { node.remove(); this._renderChrome(); };
      if (this._reduced()) remove();
      else setTimeout(remove, 180);
      if (hadFocus) this._focusAfter(t);
    }
    this._renderChrome();
    this._promote();
    return true;
  }
  _focusAfter(dismissed) {
    const target = this._topmost();
    const control = target?.refs?.act || target?.refs?.close;
    if (control) { control.focus(); return; }
    const back = dismissed.returnFocusTo;
    if (back?.isConnected && typeof back.focus === "function") {
      back.focus(); return;
    }
    const heading = document.querySelector(
      "[data-bz-main-heading], h1");
    if (heading) {
      if (!heading.hasAttribute("tabindex")) heading.tabIndex = -1;
      heading.focus();
    }
  }
  dismiss(id) {
    const t = this._toasts.find((x) => x.id === id);
    return t ? this._dismiss(t, "programmatic") : false;
  }
  clear() {
    const live = [...this._toasts];
    let n = 0;
    for (const t of live) if (this._dismiss(t, "clear")) n++;
    return n;
  }
  focusLatest() {
    const t = this._topmost();
    const control = t?.refs?.act || t?.refs?.close;
    if (!control) return false;
    control.focus();
    return true;
  }
}
for (const a of ATTRS) {
  const p = camel(a);
  if (p in BzToastStack.prototype) continue;
  Object.defineProperty(BzToastStack.prototype, p, {
    get() { return this.getAttribute(a); },
    set(v) {
      if (v === null || v === undefined) this.removeAttribute(a);
      else this.setAttribute(a, v);
    } });
}
if (!customElements.get("bz-toast-stack"))
  customElements.define("bz-toast-stack", BzToastStack);
