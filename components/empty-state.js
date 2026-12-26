/**
 * bz-empty-state — confirmed emptiness, or honest unknown state.
 * kind (11) selects the embedded scene; reason (6) selects copy,
 * badge, frame and recovery. Absent/invalid reason or a forbidden
 * kind+reason pair renders the error presentation (overlay + danger
 * frame + failure copy), never invented first-run. Absent/invalid
 * kind renders empty-generic. Controlled: host supplies kind, reason,
 * copy facts and actions; emits bz-empty-action {kind, reason, tier,
 * actionId}. Slot: detail. Method: focus() delegates to heading. variant: loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay; absent/unknown=default.
 * Bangla built-ins are unreviewed/absent (audit B-01): bn renders
 * labelled English fallback (lang="en") unless host strings/labels
 * are supplied. Zero emoji; all art is custom inline SVG below.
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
const esc = (s) => String(s ?? "").replace(/[&<>"']/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* Closed axes. Matrix: allowed reasons per kind (spec 3.3);
   generic is G for every reason (host copy required). */
const KINDS = ["cart", "search", "filter", "wishlist", "orders", "inbox",
  "reviews", "address", "payment", "offline", "generic"];
const REASONS = ["first-run", "cleared", "no-match", "unavailable", "gated", "error"];
const MATRIX = {
  cart: ["first-run", "cleared", "unavailable", "error"],
  search: REASONS, filter: ["no-match", "unavailable", "error"],
  wishlist: ["first-run", "cleared", "no-match", "unavailable", "error"],
  orders: ["first-run", "no-match", "unavailable", "gated", "error"],
  inbox: REASONS,
  reviews: ["first-run", "no-match", "unavailable", "error"],
  address: REASONS, payment: REASONS,
  offline: ["unavailable", "error"], generic: REASONS,
};
/* collection: error/gated noun; noun: cleared count noun;
   first: [heading, cause] first-run template (null = not allowed). */
const COPY = {
  cart: { c: "cart", noun: ["item", "items"],
    first: ["Your cart is empty", "Items you add will show up here."] },
  search: { c: "search results", noun: ["search", "searches"],
    first: ["No recent searches", "Searches you make will show up here."] },
  filter: { c: "filtered results", noun: ["item", "items"], first: null },
  wishlist: { c: "saved items", noun: ["item", "items"],
    first: ["Nothing saved yet",
      "Save items to compare prices later. Saving does not reserve stock."] },
  orders: { c: "orders", noun: ["order", "orders"],
    first: ["No orders yet",
      "Orders you place will show up here with their delivery status."] },
  inbox: { c: "messages", noun: ["message", "messages"],
    first: ["No messages yet",
      "Messages from sellers and delivery updates will show up here."] },
  reviews: { c: "reviews", noun: ["review", "reviews"],
    first: ["No reviews yet",
      "Reviews from verified deliveries will appear here."] },
  address: { c: "saved addresses", noun: ["address", "addresses"],
    first: ["No saved addresses",
      "Add an address to check out faster next time."] },
  payment: { c: "saved payment methods", noun: ["method", "methods"],
    first: ["No saved payment methods",
      "Saved methods are stored by the payment provider, never on this site."] },
  offline: { c: "connection", noun: ["item", "items"], first: null },
  generic: { c: "items", noun: ["item", "items"], first: null },
};
const CLEARED_H = { cart: "Cart cleared", search: "Recent searches cleared",
  wishlist: "Saved items cleared", inbox: "Messages cleared",
  address: "Saved addresses cleared", payment: "Saved payment methods cleared" };
const NOMATCH_H = { search: null, filter: "No products match these filters",
  wishlist: "No saved items match", orders: "No orders match",
  inbox: "No messages match", reviews: "No reviews match",
  address: "No saved addresses match", payment: "No saved payment methods match" };

/* Scene bodies: geometry byte-exact from empty-scenes-a/b. Paint
   binds through private aliases (R-02): scenes-A inline hex
   fallbacks and --bz-primary container stroke are reconciled to
   the alias block / --bz-primary-text per component spec s10. */
const ARCH = '<path d="M28 102V58c0-20 14-30 32-44 18 14 32 24 32 44v44Z" fill="var(--_primary-soft)" stroke="none"/>';
const WAVE = '<path class="bz-scene-detail" d="M24 108q9-5 18 0t18 0 18 0 18 0" fill="none" stroke="var(--_text-muted)" stroke-width="2.4"/>';
const SCENES = {
  "empty-cart": ARCH
    + '<rect x="50" y="24" width="20" height="16" rx="3" fill="none" stroke="var(--_border-strong)" stroke-width="2.4" stroke-dasharray="6 5"/>'
    + '<path d="M34 44h6l4 26a6 6 0 0 0 6 5h22a6 6 0 0 0 6-5l4-18H44" fill="none" stroke="var(--_primary-text)" stroke-width="3.2"/>'
    + '<path class="bz-scene-detail" d="M54 52v16M66 52v16" fill="none" stroke="var(--_text-muted)" stroke-width="2.4"/>'
    + '<circle cx="51" cy="86" r="4" fill="var(--_primary-text)" stroke="none"/>'
    + '<circle cx="71" cy="86" r="4" fill="var(--_primary-text)" stroke="none"/>' + WAVE,
  "empty-search": ARCH
    + '<circle cx="54" cy="56" r="22" fill="var(--_surface)" stroke="var(--_primary-text)" stroke-width="3.2"/>'
    + '<circle cx="54" cy="56" r="11" fill="none" stroke="var(--_border-strong)" stroke-width="2.4" stroke-dasharray="6 5"/>'
    + '<circle cx="54" cy="56" r="2.5" fill="var(--_border-strong)" stroke="none"/>'
    + '<path d="M70 72L87 89" fill="none" stroke="var(--_primary-text)" stroke-width="3.2"/>' + WAVE,
  "empty-filter": ARCH
    + '<path class="bz-scene-detail" d="M44 28h12M64 28h12" fill="none" stroke="var(--_text-muted)" stroke-width="2.4"/>'
    + '<path d="M36 38h48L66 60v16l-12 8V60Z" fill="var(--_surface)" stroke="var(--_primary-text)" stroke-width="3.2"/>'
    + '<circle cx="60" cy="96" r="7" fill="none" stroke="var(--_border-strong)" stroke-width="2.4" stroke-dasharray="6 5"/>' + WAVE,
  "empty-wishlist": ARCH
    + '<path d="M60 90C43 77 35 67 35 54c0-9 7-16 15-16 4 0 8 2 10 7 2-5 6-7 10-7 8 0 15 7 15 16 0 13-8 23-25 36Z" fill="var(--_surface)" stroke="var(--_saved)" stroke-width="3.2"/>'
    + '<path d="M60 77C50 69 45 63 45 56c0-5 4-9 8-9 3 0 6 2 7 5 1-3 4-5 7-5 4 0 8 4 8 9 0 7-5 13-15 21Z" fill="none" stroke="var(--_border-strong)" stroke-width="2.4" stroke-dasharray="6 5"/>' + WAVE,
  "empty-orders": ARCH
    + '<path d="M36 50l24-12 24 12v32L60 94 36 82Z" fill="var(--_surface)" stroke="var(--_primary-text)" stroke-width="3.2"/>'
    + '<path d="M36 50l24 12 24-12M60 62v32" fill="none" stroke="var(--_primary-text)" stroke-width="2.4"/>'
    + '<rect x="48" y="68" width="24" height="14" rx="3" fill="var(--_surface)" stroke="var(--_border-strong)" stroke-width="2.4" stroke-dasharray="6 5"/>'
    + '<path class="bz-scene-detail" d="M48 44l24 12" fill="none" stroke="var(--_text-muted)" stroke-width="2.4"/>' + WAVE,
  "empty-inbox": ARCH
    + '<rect x="45" y="26" width="30" height="24" rx="3" fill="none" stroke="var(--_border-strong)" stroke-width="2.4" stroke-dasharray="6 5"/>'
    + '<rect x="33" y="46" width="54" height="38" rx="6" fill="var(--_surface)" stroke="var(--_primary-text)" stroke-width="3.2"/>'
    + '<path d="M35 52l25 18 25-18" fill="none" stroke="var(--_primary-text)" stroke-width="2.4"/>' + WAVE,
  "empty-reviews": '<circle class="bz-e-tint" cx="60" cy="58" r="42"/><path class="bz-e-miss" d="M35 41l2.6 7.4 7.9.2-6.2 4.8 2.2 7.5L35 56.5l-6.5 4.4 2.2-7.5-6.2-4.8 7.9-.2Z"/><path class="bz-e-miss" d="M85 41l2.6 7.4 7.9.2-6.2 4.8 2.2 7.5L85 56.5l-6.5 4.4 2.2-7.5-6.2-4.8 7.9-.2Z"/><path class="bz-e-star" d="M60 33l4.1 11.3 12.1.4-9.5 7.5 3.3 11.6L60 57l-10 6.8 3.3-11.6-9.5-7.5 12.1-.4Z"/><path class="bz-e-miss" d="M42 78h36M50 88h20"/><path class="bz-e-line" d="M28 102q8-5 16 0t16 0 16 0 16 0"/>',
  "empty-address": '<circle class="bz-e-tint" cx="60" cy="58" r="42"/><path class="bz-e-miss" d="M60 26c14 0 24 10 24 23 0 16-24 38-24 38S36 65 36 49c0-13 10-23 24-23Z"/><circle class="bz-e-miss" cx="60" cy="49" r="8"/><circle class="bz-e-paper-line" cx="88" cy="86" r="12"/><path class="bz-e-line" d="M88 79v14M81 86h14M24 102q8-5 16 0t16 0 16 0"/>',
  "empty-payment": '<circle class="bz-e-tint" cx="60" cy="58" r="42"/><rect class="bz-e-miss" x="28" y="38" width="62" height="44" rx="10"/><path class="bz-e-miss" d="M28 53h62"/><rect class="bz-e-miss" x="39" y="63" width="15" height="11" rx="3"/><path class="bz-e-miss" d="M62 68.5h17"/><circle class="bz-e-paper-line" cx="86" cy="84" r="14"/><circle class="bz-e-miss" cx="86" cy="84" r="7"/><path class="bz-e-line" d="M24 102q8-5 16 0t16 0 16 0"/>',
  "empty-offline": '<circle class="bz-e-tint" cx="60" cy="58" r="42"/><path class="bz-e-miss" d="M36 50a34 34 0 0 1 48 0M45 63a21 21 0 0 1 30 0M53 75a10 10 0 0 1 14 0"/><circle class="bz-e-dot-miss" cx="60" cy="85" r="4"/><path class="bz-e-line" d="M34 32L88 90M28 104q8-5 16 0t16 0 16 0 16 0"/>',
  "empty-generic": '<path class="bz-e-generic" d="M46 32h28a14 14 0 0 1 14 14v28a14 14 0 0 1-14 14H46a14 14 0 0 1-14-14V46a14 14 0 0 1 14-14Z"/><circle class="bz-e-dot" cx="60" cy="60" r="5"/>',
};
/* Reason badge glyphs: seat 19 s5 geometry exact; error uses the
   seat 20 overlay instead (warning badge superseded). */
const BADGE = {
  "first-run": '<path d="M94 24v12M88 30h12" fill="none" stroke="var(--_primary-text)" stroke-width="2.4"/>',
  cleared: '<path d="M88 30a6 6 0 1 1 2 4M88 26v6h6" fill="none" stroke="var(--_primary-text)" stroke-width="2.4"/>',
  "no-match": '<path d="M90 26l8 8M98 26l-8 8" fill="none" stroke="var(--_text-muted)" stroke-width="2.4"/>',
  unavailable: '<path d="M90 24v12M98 24v12" fill="none" stroke="var(--_text-muted)" stroke-width="2.4"/>',
  gated: '<path d="M89 30v-3a5 5 0 0 1 10 0v3M87 30h14v9H87Z" fill="none" stroke="var(--_text-muted)" stroke-width="2.4"/>',
};
const badge = (reason) =>
  '<g class="bz-scene-detail"><circle cx="94" cy="30" r="13" fill="var(--_surface)" stroke="var(--_border-strong)" stroke-width="2.4"/>'
  + BADGE[reason] + "</g>";
const overlay = (kind) => kind === "generic"
  ? '<circle class="bz-e-danger" cx="88" cy="32" r="14"/><path class="bz-e-cross" d="M83 27l10 10M93 27L83 37"/>'
  : '<circle class="bz-e-danger" cx="92" cy="28" r="14"/><path class="bz-e-cross" d="M87 23l10 10M97 23L87 33"/>';

/* Action icons: closed allowlist, exact core geometry (24 grid,
   1.8 stroke). No canonical undo body was delivered by the icon
   seats; undo is authored in the same stroke language (flip). */
const ICONS = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.4 15.4L20.5 20.5"/>',
  sliders: '<path d="M4 5.5h1.5M10.5 5.5H20M4 12h9.5M18.5 12H20M4 18.5h2.5M11.5 18.5H20"/><circle cx="8" cy="5.5" r="2.5"/><circle cx="16" cy="12" r="2.5"/><circle cx="9" cy="18.5" r="2.5"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  refresh: '<path d="M19 12a7 7 0 1 1-2-5"/><path d="M16 3.5h4.5V8"/>',
  lock: '<rect x="5" y="10.6" width="14" height="9.8" rx="2.6"/><path d="M8.4 10.6V7.8a3.6 3.6 0 0 1 7.2 0v2.8"/><circle cx="12" cy="15.4" r="1.5" fill="currentColor" stroke="none"/>',
  home: '<path d="M4.2 11.2L12 4l7.8 7.2"/><path d="M6.2 9.6V18a2 2 0 0 0 2 2h7.6a2 2 0 0 0 2-2V9.6"/><path d="M9.8 20v-4.8a2.2 2.2 0 0 1 4.4 0V20"/>',
  cart: '<path d="M3.2 4.2h2.1l1.5 10.6a2 2 0 0 0 2 1.7h8.4a2 2 0 0 0 2-1.6L20.8 7.4H6.2"/><circle cx="9.8" cy="20.3" r="1.35" fill="currentColor" stroke="none"/><circle cx="17.4" cy="20.3" r="1.35" fill="currentColor" stroke="none"/>',
  heart: '<path d="M12 20.4C6.8 16.6 3.8 13.4 3.8 9.9 3.8 7 6 4.8 8.7 4.8c1.4 0 2.7.8 3.3 2 .6-1.2 1.9-2 3.3-2 2.7 0 4.9 2.2 4.9 5.1 0 3.5-3 6.7-8.2 10.5Z"/>',
  box: '<path d="M12 3.8l7.6 4.2v8.4L12 20.6l-7.6-4.2V8Z"/><path d="M4.4 8L12 12.2 19.6 8M12 12.2v8.4"/>',
  mail: '<path d="M6.6 5.6h10.8a3 3 0 0 1 3 3v6.8a3 3 0 0 1-3 3H6.6a3 3 0 0 1-3-3V8.6a3 3 0 0 1 3-3Z"/><path d="M3.9 7.2L12 13l8.1-5.8"/>',
  star: '<path d="M12 3.4l2.2 6 6.3.2-5 3.8 1.7 6.1L12 16l-5.2 3.5 1.7-6.1-5-3.8 6.3-.2Z"/>',
  "spinner-arc": '<path d="M12 4.4A7.6 7.6 0 1 1 4.4 12"/>',
};
const FLIP_ICONS = new Set(["cart", "sliders", "undo", "empty-cart"]);
/* Closed action-icon allowlist for the primary-icon /
   secondary-icon attributes (manifest enum); unknown keys
   render no icon. Spinner is pending-only, never host-set. */
const ACTION_ICONS = new Set(["plus", "search", "sliders", "undo",
  "refresh", "lock", "home", "cart", "heart", "box", "mail", "star"]);
const iconSvg = (k) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[k]}</svg>`;

/* Alias block from canonical token table (seat 85 s2.4), R-02 form.
   Retired names reconciled: --bz-link -> primary-text,
   --bz-primary-active -> primary-hover. Raw hex only here. */
const TOK = [["surface", "FFFDF7", "1E1C1A"], ["text", "1D2A23", "F7ECDE"],
  ["text-muted", "4C5A50", "CDBFAC"], ["border", "D9CFB8", "4B463F"],
  ["border-strong", "776F5C", "958A7A"], ["primary", "09555B", "1DA3C2"],
  ["primary-hover", "074A50", "2CBADA"], ["on-primary", "FFFFFF", "04262B"],
  ["primary-soft", "DCEEE9", "1E3438"], ["primary-text", "06444A", "41CBEB"],
  ["saved", "5E2B7A", "FFA6D1"], ["danger", "B3261E", "ED412B"],
  ["danger-text", "9C1F18", "FF8E80"], ["on-danger", "FFFFFF", "200400"],
  ["danger-tint", "F9E3DE", "4E251E"], ["accent", "F0A202", "FFC31F"],
  ["star-stroke", "8A5A00", "BC770F"], ["focus-inner", "FFFFFF", "0D1114"],
  ["focus-ring", "063F4A", "A2D8FF"]];
const al = (i, v) => TOK.map((t) =>
  `--_${t[0]}:${v ? `var(--bz-${t[0]},#${t[i]})` : "#" + t[i]};`).join("");
const CSS = `:host{--_period-spinner:var(--bz-period-spinner,900ms);${al(1, 1)}--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;--_font-mono:var(--bz-font-mono,ui-monospace,"SF Mono",Consolas,monospace),"Noto Sans Bengali","Hind Siliguri",monospace;--_radius-lg:var(--bz-radius-lg,16px);--_radius-pill:var(--bz-radius-pill,999px);--_shadow-0:var(--bz-shadow-0,none);--_duration-2:var(--bz-duration-2,180ms);--_ease-enter:var(--bz-ease-enter,cubic-bezier(0.2,0,0,1));--_sp3:var(--bz-space-3,0.375rem);--_sp4:var(--bz-space-4,0.5rem);--_sp5:var(--bz-space-5,0.75rem);--_sp6:var(--bz-space-6,1rem);--_sp7:var(--bz-space-7,1.25rem);display:block;color-scheme:light;font-family:var(--_font);color:var(--_text)}
@media(prefers-color-scheme:dark){:host{${al(2, 1)}color-scheme:dark}}
:host([theme="dark"]){${al(2, 0)}color-scheme:dark}:host([theme="light"]){${al(1, 0)}color-scheme:light}
*{box-sizing:border-box}[hidden]{display:none!important}
.wrap{display:flex;flex-direction:column;align-items:center;text-align:center;border-radius:0;animation:bzenter var(--_duration-2) var(--_ease-enter)}
@keyframes bzenter{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
.wrap[data-surface="card"]{background:var(--_surface);border:1px solid var(--_border);border-radius:var(--_radius-lg);box-shadow:var(--_shadow-0)}
.wrap[data-error="true"]{background:var(--_danger-tint);border:1px solid var(--_danger-text);border-radius:var(--_radius-lg);box-shadow:var(--_shadow-0)}
.wrap[data-eff="sm"]{--scene:72px;--padb:24px;--padi:16px;--sgap:12px;--hsize:1.0625rem;--hlh:1.5rem;--hbn:1.6875rem;--csize:0.875rem;--clh:1.3125rem;--cbn:1.4375rem;--hcgap:6px;--copyw:400px;--agap:16px;--btnh:48px}
.wrap[data-eff="md"]{--scene:120px;--padb:32px;--padi:24px;--sgap:16px;--hsize:1.25rem;--hlh:1.75rem;--hbn:2rem;--csize:0.9375rem;--clh:1.4375rem;--cbn:1.5625rem;--hcgap:8px;--copyw:480px;--agap:20px;--btnh:48px}
.wrap[data-eff="lg"]{--scene:168px;--padb:48px;--padi:32px;--sgap:20px;--hsize:1.5rem;--hlh:2rem;--hbn:2.375rem;--csize:0.9375rem;--clh:1.4375rem;--cbn:1.5625rem;--hcgap:8px;--copyw:520px;--agap:24px;--btnh:52px}
.wrap{padding:var(--padb) var(--padi)}
.scene{width:var(--scene);height:var(--scene);aspect-ratio:1/1;flex:none}
.scene svg{width:100%;height:100%;display:block}
.wrap[data-eff="sm"] .bz-scene-detail{display:none}
:host(:dir(rtl)) .flip{transform:scaleX(-1);transform-origin:60px 60px}
.bz-e-tint{fill:var(--_primary-soft)}
.bz-e-line{fill:none;stroke:var(--_primary-text);stroke-width:3.6;stroke-linecap:round;stroke-linejoin:round}
.bz-e-miss{fill:none;stroke:var(--_border-strong);stroke-width:3.6;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:7 6}
.bz-e-paper-line{fill:var(--_surface);stroke:var(--_primary-text);stroke-width:3.6;stroke-linecap:round;stroke-linejoin:round}
.bz-e-dot{fill:var(--_primary-text)}.bz-e-dot-miss{fill:var(--_border-strong)}
.bz-e-star{fill:var(--_accent);stroke:var(--_star-stroke);stroke-width:3.6;stroke-linecap:round;stroke-linejoin:round}
.bz-e-generic{fill:none;stroke:var(--_border-strong);stroke-width:3.6;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:12 9}
.bz-e-danger{fill:var(--_danger)}
.bz-e-cross{fill:none;stroke:var(--_on-danger);stroke-width:3.6;stroke-linecap:round}
h2,h3,h4{margin:var(--sgap) 0 0;font-size:var(--hsize);font-weight:700;line-height:var(--hlh);letter-spacing:0;max-inline-size:var(--copyw);overflow-wrap:anywhere}
.wrap[lang="bn"] :is(h2,h3,h4){line-height:var(--hbn)}
.cause{margin:var(--hcgap) 0 0;font-size:var(--csize);font-weight:400;line-height:var(--clh);color:var(--_text-muted);max-inline-size:var(--copyw);overflow-wrap:anywhere}
.wrap[lang="bn"] .cause{line-height:var(--cbn)}
.detail{margin-top:var(--_sp6);max-inline-size:var(--copyw)}
.wrap[data-eff="sm"] .detail{margin-top:var(--_sp5)}
.actions{display:flex;flex-wrap:wrap;gap:var(--_sp5);justify-content:center;margin-top:var(--agap);width:100%}
.actions[data-none="true"]{display:none}
.tier{display:contents}
.act{display:inline-flex;align-items:center;justify-content:center;gap:var(--_sp4);min-block-size:var(--btnh);padding:var(--_sp3) var(--_sp7);border-radius:var(--_radius-pill);font:inherit;font-size:0.9375rem;font-weight:600;line-height:1.35;letter-spacing:0;text-decoration:none;cursor:pointer;overflow-wrap:anywhere}
.act.primary{min-inline-size:160px;background:var(--_primary);border:1px solid var(--_primary);color:var(--_on-primary)}
.act.secondary{min-inline-size:140px;background:var(--_surface);border:1px solid var(--_border-strong);color:var(--_text)}
.act.tertiary{min-block-size:44px;padding:var(--_sp3) var(--_sp5);background:transparent;border:0;color:var(--_primary-text);text-decoration:underline;text-underline-offset:3px;flex-basis:100%}
.act .ic{display:inline-grid;place-items:center;flex:none}
:host(:dir(rtl)) .ic.flip svg{transform:scaleX(-1)}
.spin{display:inline-grid;place-items:center;animation:bzspin var(--_period-spinner) linear infinite}
.wrap[data-paused="true"] .spin{animation-play-state:paused}
@keyframes bzspin{to{transform:rotate(360deg)}}
.act[aria-disabled="true"]{cursor:not-allowed}
@media(hover:hover) and (pointer:fine){.act.primary:hover{background:var(--_primary-hover);border-color:var(--_primary-hover)}.act.secondary:hover{border-color:var(--_primary-text)}}
.act.primary:active{background:var(--_primary-hover)}
.act:active{transform:scale(0.98)}
.act:focus-visible,:is(h2,h3,h4):focus-visible{outline:none;box-shadow:0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring)}
.wrap[data-w="narrow"] .actions{flex-direction:column;align-items:center}
.wrap[data-w="narrow"] .act.primary,.wrap[data-w="narrow"] .act.secondary{width:100%;max-inline-size:360px}
.wrap[data-layout="beside"]{--copyw:480px;flex-direction:row;align-items:flex-start;text-align:start;gap:var(--_sp7)}
.wrap[data-layout="beside"] .col{display:flex;flex-direction:column;align-items:flex-start}
.wrap[data-layout="beside"] :is(h2,h3,h4){margin-top:0}
.wrap[data-layout="beside"] .actions{justify-content:flex-start}
.wrap[data-layout="beside"] .act.tertiary{flex-basis:auto}
.col{display:contents}
.ref{margin:var(--_sp5) 0 0;font-size:0.8125rem;line-height:1.1875rem;color:var(--_text-muted);font-family:var(--_font-mono);overflow-wrap:anywhere}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media(prefers-reduced-motion:reduce){.wrap{animation:none}.spin{animation:none}.act:active{transform:none}}
:host([motion="reduce"]) .wrap{animation:none}:host([motion="reduce"]) .spin{animation:none}:host([motion="reduce"]) .act:active{transform:none}
@media(forced-colors:active){
.wrap[data-surface="card"]{background:Canvas;border-color:GrayText}
.wrap[data-error="true"]{background:Canvas;border:2px solid CanvasText}
.cause,.ref{color:CanvasText}
.bz-e-tint{fill:Canvas}.bz-e-line,.bz-e-paper-line{stroke:CanvasText}.bz-e-paper-line{fill:Canvas}
.bz-e-miss,.bz-e-generic{stroke:GrayText}.bz-e-dot{fill:CanvasText}.bz-e-dot-miss{fill:GrayText}
.bz-e-star{fill:Highlight;stroke:CanvasText}.bz-e-danger{fill:CanvasText}.bz-e-cross{stroke:Canvas}
.scene [stroke]:not([stroke="none"]):not([class]){stroke:CanvasText}
.scene [stroke-dasharray]:not([class]){stroke:GrayText}
.scene [fill]:not([fill="none"]):not([class]){fill:Canvas}
.act.primary{background:ButtonFace;color:ButtonText;border:1px solid ButtonText}
.act.secondary{background:Canvas;color:CanvasText;border-color:CanvasText}
.act.tertiary{color:LinkText}
.act:focus-visible,:is(h2,h3,h4):focus-visible{box-shadow:none;outline:3px solid Highlight;outline-offset:2px}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}

/* Design variants: .wrap[data-variant] marker; default above
   unchanged. Chrome/scene/actions only; slotted detail keeps
   its own design. Error keeps a danger outline in every design. */
.wrap{--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-sand:#FFD9B8;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-mint-soft:#BFE0D6;--_v-amber-dark:#E08A00;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;--_v-amber-soft:#FFE3B3;--_v-teal-soft:#C7F0EA;--_v-peach-soft:#FFD9C7;--_v-gold-pale:#FFF3CF;--_v-gold2:#FFE0A1;--_v-marigold-soft:#F7C65C;--_v-sand2:#FFE7CF;--_v-clay-pale2:#FFE3CF;--_accent:var(--bz-accent,#F0A202)}
.wrap.dv{position:relative;overflow:hidden;border-radius:24px;box-shadow:0 20px 44px color-mix(in srgb,var(--_v-ink) 24%,transparent)}
.wrap.dv[data-error="true"]{outline:2px solid var(--_danger-text);outline-offset:-2px}
.wrap.dv .scene{padding:var(--_sp5)}
.wrap.dv :is(h2,h3,h4){font-size:1.5rem;line-height:1.25;font-weight:800;letter-spacing:-.02em}
.wrap.dv[data-eff="sm"] :is(h2,h3,h4){font-size:1.1875rem}
.wrap.dv .cause{font-size:1rem;line-height:1.55}
.wrap.dv .act{font-weight:800;transition:transform var(--_duration-2) var(--_ease-enter)}
.wrap.dv[lang="bn"] :is(h2,h3,h4,.act){letter-spacing:0;text-transform:none}
.wrap.dv[lang="bn"] :is(h2,h3,h4){line-height:var(--hbn)}
.wrap.dv[lang="bn"] .cause{line-height:var(--cbn)}
.wrap.dv-loud-bazaar{background:var(--_v-cream);color:var(--_text);border:2px solid var(--_primary);border-radius:40px 40px 20px 20px;box-shadow:0 18px 36px color-mix(in srgb,var(--_v-marigold) 42%,transparent)}
.wrap.dv-loud-bazaar .scene{border-radius:999px 999px 20px 20px;background:linear-gradient(180deg,var(--_primary-soft),var(--_v-mint-soft));border:2px dashed var(--_v-marigold-soft)}
.wrap.dv-loud-bazaar :is(h2,h3,h4){color:var(--_danger-text);text-transform:uppercase;letter-spacing:.01em}
.wrap.dv-loud-bazaar .cause{color:var(--_text-muted)}
.wrap.dv-loud-bazaar .bz-e-tint{fill:var(--_v-mint-soft)}
.wrap.dv-loud-bazaar .bz-e-miss{stroke:var(--_v-amber-dark)}
.wrap.dv-loud-bazaar .act.primary{background:linear-gradient(135deg,var(--_accent),var(--_v-amber-dark));border-color:transparent;color:var(--_v-ink);box-shadow:0 10px 22px color-mix(in srgb,var(--_v-gold-soft) 80%,transparent)}
.wrap.dv-loud-bazaar .act.primary:hover{background:var(--_v-marigold)}
.wrap.dv-loud-bazaar .act.secondary{background:var(--_v-paper);border:2px solid var(--_primary);color:var(--_primary-text)}
.wrap.dv-loud-bazaar .act.secondary:hover{background:var(--_v-gold-soft)}
.wrap.dv-loud-bazaar .act.tertiary{color:var(--_danger-text)}
.wrap.dv-loud-bazaar .ref{color:var(--_danger-text)}
.wrap.dv-loud-bazaar :is(.act,h2,h3,h4):focus-visible{outline:3px solid var(--_v-red);outline-offset:2px}
.wrap.dv-premium-river{background:color-mix(in srgb,var(--_primary) 76%,var(--_v-night));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_accent) 44%,transparent);border-radius:8px;box-shadow:0 22px 48px color-mix(in srgb,var(--_v-night) 55%,transparent)}
.wrap.dv-premium-river .scene{border-radius:50%;background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 45%,transparent)}
.wrap.dv-premium-river :is(h2,h3,h4){font-family:serif;font-weight:400;font-size:1.75rem;letter-spacing:0;color:var(--_v-cream)}
.wrap.dv-premium-river[data-eff="sm"] :is(h2,h3,h4){font-size:1.375rem}
.wrap.dv-premium-river .cause{color:color-mix(in srgb,var(--_v-cream) 78%,var(--_primary))}
.wrap.dv-premium-river .bz-e-tint{fill:color-mix(in srgb,var(--_v-teal-soft) 18%,transparent)}
.wrap.dv-premium-river .bz-e-line{stroke:var(--_accent)}
.wrap.dv-premium-river .bz-e-miss{stroke:var(--_v-gold2)}
.wrap.dv-premium-river .bz-e-paper-line{fill:var(--_v-indigo);stroke:var(--_accent)}
.wrap.dv-premium-river .bz-e-dot{fill:var(--_accent)}
.wrap.dv-premium-river .bz-e-generic{stroke:var(--_v-gold2)}
.wrap.dv-premium-river .bz-e-star{fill:var(--_accent);stroke:var(--_v-gold)}
.wrap.dv-premium-river .scene :is([stroke="var(--_primary-text)"]){stroke:var(--_accent)}
.wrap.dv-premium-river .scene :is([stroke="var(--_border-strong)"],[stroke="var(--_text-muted)"]){stroke:var(--_v-gold2)}
.wrap.dv-premium-river .scene :is([stroke="var(--_saved)"]){stroke:var(--_v-pink-soft)}
.wrap.dv-premium-river .scene :is([fill="var(--_surface)"]){fill:var(--_v-indigo)}
.wrap.dv-premium-river .scene :is([fill="var(--_primary-soft)"]){fill:color-mix(in srgb,var(--_v-cream) 8%,transparent)}
.wrap.dv-premium-river .scene :is([fill="var(--_primary-text)"]){fill:var(--_accent)}
.wrap.dv-premium-river .act.primary{background:var(--_accent);border-color:transparent;border-radius:0;color:var(--_v-ink);text-transform:uppercase;letter-spacing:.12em;font-size:.8125rem}
.wrap.dv-premium-river .act.primary:hover{background:var(--_v-gold)}
.wrap.dv-premium-river .act.secondary{background:transparent;border:1px solid color-mix(in srgb,var(--_accent) 55%,transparent);border-radius:0;color:var(--_accent)}
.wrap.dv-premium-river .act.secondary:hover{background:color-mix(in srgb,var(--_v-teal-soft) 14%,transparent)}
.wrap.dv-premium-river .act.tertiary{color:var(--_accent)}
.wrap.dv-premium-river .ref{color:color-mix(in srgb,var(--_v-cream) 66%,var(--_primary))}
.wrap.dv-premium-river :is(.act,h2,h3,h4):focus-visible{outline:3px solid var(--_v-gold);outline-offset:2px}
.wrap.dv-neo-brutal{background:var(--_v-paper);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:10px 10px 0 var(--_v-ink)}
.wrap.dv-neo-brutal .scene{background:var(--_v-yellow);border:3px solid var(--_v-ink);border-radius:0;box-shadow:6px 6px 0 var(--_v-ink);transform:rotate(-2deg)}
.wrap.dv-neo-brutal :is(h2,h3,h4){font-weight:900;text-transform:uppercase;letter-spacing:-.01em}
.wrap.dv-neo-brutal .cause{color:var(--_v-ink)}
.wrap.dv-neo-brutal .bz-e-tint{fill:var(--_v-paper)}
.wrap.dv-neo-brutal :is(.bz-e-line,.bz-e-miss,.bz-e-generic){stroke:var(--_v-ink)}
.wrap.dv-neo-brutal .bz-e-paper-line{fill:var(--_v-paper);stroke:var(--_v-ink)}
.wrap.dv-neo-brutal .bz-e-dot{fill:var(--_v-ink)}
.wrap.dv-neo-brutal .bz-e-star{fill:var(--_v-pink);stroke:var(--_v-ink)}
.wrap.dv-neo-brutal .scene :is([stroke="var(--_primary-text)"],[stroke="var(--_border-strong)"],[stroke="var(--_text-muted)"]){stroke:var(--_v-ink)}
.wrap.dv-neo-brutal .scene :is([stroke="var(--_saved)"]){stroke:var(--_v-pink)}
.wrap.dv-neo-brutal .scene :is([fill="var(--_surface)"],[fill="var(--_primary-soft)"]){fill:var(--_v-paper)}
.wrap.dv-neo-brutal .scene :is([fill="var(--_primary-text)"]){fill:var(--_v-ink)}
.wrap.dv-neo-brutal .act.primary{background:var(--_v-pink);border:3px solid var(--_v-ink);border-radius:0;color:var(--_v-cream);text-transform:uppercase;letter-spacing:.06em;box-shadow:5px 5px 0 var(--_v-ink)}
.wrap.dv-neo-brutal .act.primary:hover{background:var(--_v-yellow);color:var(--_v-ink)}
.wrap.dv-neo-brutal .act.secondary{background:var(--_v-blue-soft);border:3px solid var(--_v-ink);border-radius:0;color:var(--_v-ink);text-transform:uppercase;box-shadow:5px 5px 0 var(--_v-ink)}
.wrap.dv-neo-brutal .act.secondary:hover{background:var(--_v-green-soft)}
.wrap.dv-neo-brutal .act.tertiary{color:var(--_v-ink);text-decoration-color:var(--_v-pink);text-decoration-thickness:3px}
.wrap.dv-neo-brutal .ref{color:var(--_v-ink)}
.wrap.dv-neo-brutal :is(.act,h2,h3,h4):focus-visible{outline:3px solid var(--_v-pink);outline-offset:3px}
.wrap.dv-rickshaw-art{background:var(--_v-paper);color:var(--_text);border:2px solid color-mix(in srgb,var(--_v-green) 45%,transparent);border-radius:20px}
.wrap.dv-rickshaw-art::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:14px;background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_primary) 78px 104px)}
.wrap.dv-rickshaw-art .scene{border-radius:50%;border:3px dashed color-mix(in srgb,var(--_v-green) 45%,transparent);background:radial-gradient(circle at 50% 38%,var(--_v-gold-pale),var(--_v-gold-soft))}
.wrap.dv-rickshaw-art :is(h2,h3,h4){color:var(--_v-green-dark)}
.wrap.dv-rickshaw-art .cause{color:var(--_text-muted)}
.wrap.dv-rickshaw-art .bz-e-tint{fill:var(--_v-gold-soft)}
.wrap.dv-rickshaw-art :is(.bz-e-line,.bz-e-generic){stroke:var(--_v-green)}
.wrap.dv-rickshaw-art .bz-e-miss{stroke:var(--_v-red)}
.wrap.dv-rickshaw-art .bz-e-paper-line{fill:var(--_v-paper);stroke:var(--_v-green)}
.wrap.dv-rickshaw-art .bz-e-dot{fill:var(--_v-red)}
.wrap.dv-rickshaw-art .scene :is([stroke="var(--_primary-text)"]){stroke:var(--_v-green)}
.wrap.dv-rickshaw-art .scene :is([stroke="var(--_border-strong)"]){stroke:var(--_v-red)}
.wrap.dv-rickshaw-art .scene :is([fill="var(--_primary-soft)"]){fill:var(--_v-green-soft)}
.wrap.dv-rickshaw-art .act.primary{background:linear-gradient(135deg,var(--_v-green),var(--_v-green-dark));border-color:transparent;border-radius:13px;color:var(--_v-cream);box-shadow:0 5px 0 var(--_v-green-dark)}
.wrap.dv-rickshaw-art .act.primary:hover{background:var(--_v-green-dark)}
.wrap.dv-rickshaw-art .act.secondary{background:var(--_v-gold-pale);border:2px dashed var(--_v-red);border-radius:13px;color:var(--_v-red)}
.wrap.dv-rickshaw-art .act.secondary:hover{background:var(--_v-gold-soft)}
.wrap.dv-rickshaw-art .act.tertiary{color:var(--_v-red)}
.wrap.dv-rickshaw-art .ref{color:var(--_v-green-dark)}
.wrap.dv-rickshaw-art :is(.act,h2,h3,h4):focus-visible{outline:3px solid var(--_v-green);outline-offset:2px}
.wrap.dv-swiss-grid{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-top:8px solid var(--_v-swiss);border-radius:0;box-shadow:none;align-items:flex-start;text-align:start}
.wrap.dv-swiss-grid .actions{justify-content:flex-start}
.wrap.dv-swiss-grid[data-w="narrow"] .actions{align-items:flex-start}
.wrap.dv-swiss-grid .scene{background:var(--_v-grey);border-inline-start:6px solid var(--_v-swiss);border-radius:0}
.wrap.dv-swiss-grid :is(h2,h3,h4){font-size:1.625rem;letter-spacing:-.03em}
.wrap.dv-swiss-grid[data-eff="sm"] :is(h2,h3,h4){font-size:1.25rem}
.wrap.dv-swiss-grid .cause{color:var(--_v-ink)}
.wrap.dv-swiss-grid .bz-e-tint{fill:var(--_v-grey)}
.wrap.dv-swiss-grid :is(.bz-e-line,.bz-e-miss,.bz-e-generic){stroke:var(--_v-ink)}
.wrap.dv-swiss-grid .bz-e-paper-line{fill:var(--_v-paper);stroke:var(--_v-ink)}
.wrap.dv-swiss-grid .bz-e-dot{fill:var(--_v-swiss)}
.wrap.dv-swiss-grid .bz-e-star{fill:var(--_v-swiss);stroke:var(--_v-ink)}
.wrap.dv-swiss-grid .scene :is([stroke="var(--_primary-text)"],[stroke="var(--_border-strong)"],[stroke="var(--_text-muted)"]){stroke:var(--_v-ink)}
.wrap.dv-swiss-grid .scene :is([stroke="var(--_saved)"]){stroke:var(--_v-swiss)}
.wrap.dv-swiss-grid .scene :is([fill="var(--_surface)"]){fill:var(--_v-paper)}
.wrap.dv-swiss-grid .scene :is([fill="var(--_primary-soft)"]){fill:var(--_v-grey)}
.wrap.dv-swiss-grid .scene :is([fill="var(--_primary-text)"]){fill:var(--_v-swiss)}
.wrap.dv-swiss-grid .act.primary{background:var(--_v-swiss);border-color:transparent;border-radius:0;color:var(--_v-cream);text-transform:uppercase;letter-spacing:.08em}
.wrap.dv-swiss-grid .act.primary:hover{background:var(--_v-ink)}
.wrap.dv-swiss-grid .act.secondary{background:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink);text-transform:uppercase;letter-spacing:.08em}
.wrap.dv-swiss-grid .act.secondary:hover{background:var(--_v-grey)}
.wrap.dv-swiss-grid .act.tertiary{color:var(--_v-ink);text-decoration-color:var(--_v-swiss);text-decoration-thickness:3px}
.wrap.dv-swiss-grid .ref{color:var(--_v-swiss);text-transform:uppercase;letter-spacing:.08em}
.wrap.dv-swiss-grid :is(.act,h2,h3,h4):focus-visible{outline:3px solid var(--_v-swiss);outline-offset:2px}
.wrap.dv-night-market{background:radial-gradient(circle at 50% 0,color-mix(in srgb,var(--_v-magenta) 26%,transparent),transparent 68%),linear-gradient(150deg,var(--_v-night),var(--_v-indigo));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 48%,transparent);border-radius:24px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 36%,transparent),0 22px 48px color-mix(in srgb,var(--_v-magenta) 30%,transparent)}
.wrap.dv-night-market .scene{border-radius:24px;background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_v-lilac-soft) 34%,transparent);box-shadow:0 16px 32px color-mix(in srgb,var(--_v-magenta) 26%,transparent)}
.wrap.dv-night-market :is(h2,h3,h4){background:linear-gradient(90deg,var(--_v-lilac),var(--_v-magenta));-webkit-background-clip:text;background-clip:text;color:transparent}
.wrap.dv-night-market .cause{color:color-mix(in srgb,var(--_v-cream) 72%,var(--_v-violet))}
.wrap.dv-night-market .bz-e-tint{fill:color-mix(in srgb,var(--_v-violet) 30%,transparent)}
.wrap.dv-night-market .bz-e-line{stroke:var(--_v-lilac)}
.wrap.dv-night-market .bz-e-miss{stroke:var(--_v-pink-soft)}
.wrap.dv-night-market .bz-e-paper-line{fill:var(--_v-indigo);stroke:var(--_v-lilac)}
.wrap.dv-night-market .bz-e-dot{fill:var(--_v-magenta)}
.wrap.dv-night-market .bz-e-generic{stroke:var(--_v-lilac)}
.wrap.dv-night-market .bz-e-star{fill:var(--_v-yellow);stroke:var(--_v-magenta)}
.wrap.dv-night-market .scene :is([stroke="var(--_primary-text)"]){stroke:var(--_v-lilac)}
.wrap.dv-night-market .scene :is([stroke="var(--_border-strong)"],[stroke="var(--_text-muted)"]){stroke:var(--_v-pink-soft)}
.wrap.dv-night-market .scene :is([stroke="var(--_saved)"]){stroke:var(--_v-magenta)}
.wrap.dv-night-market .scene :is([fill="var(--_surface)"]){fill:var(--_v-indigo)}
.wrap.dv-night-market .scene :is([fill="var(--_primary-soft)"]){fill:color-mix(in srgb,var(--_v-violet) 30%,transparent)}
.wrap.dv-night-market .scene :is([fill="var(--_primary-text)"]){fill:var(--_v-magenta)}
.wrap.dv-night-market .act.primary{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));border-color:transparent;border-radius:15px;color:var(--_v-cream);box-shadow:0 14px 28px color-mix(in srgb,var(--_v-magenta) 38%,transparent)}
.wrap.dv-night-market .act.primary:hover{background:var(--_v-magenta)}
.wrap.dv-night-market .act.secondary{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_v-lilac) 55%,transparent);border-radius:15px;color:var(--_v-lilac)}
.wrap.dv-night-market .act.secondary:hover{background:color-mix(in srgb,var(--_v-violet) 26%,transparent)}
.wrap.dv-night-market .act.tertiary{color:var(--_v-lilac)}
.wrap.dv-night-market .ref{color:color-mix(in srgb,var(--_v-cream) 66%,var(--_v-violet))}
.wrap.dv-night-market :is(.act,h2,h3,h4):focus-visible{outline:3px solid var(--_v-magenta);outline-offset:2px}
.wrap.dv-deal-machine{background:var(--_v-cream2);color:var(--_v-ink);border:1px solid var(--_v-sand2);border-radius:12px}
.wrap.dv-deal-machine::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:8px;background:linear-gradient(90deg,var(--_v-orange-soft),var(--_v-orange))}
.wrap.dv-deal-machine[data-eff="md"]{--scene:96px}
.wrap.dv-deal-machine[data-eff="lg"]{--scene:128px}
.wrap.dv-deal-machine .scene{background:linear-gradient(160deg,var(--_v-paper),var(--_v-amber-soft));border:2px solid var(--_v-orange);border-radius:16px;box-shadow:0 12px 24px color-mix(in srgb,var(--_v-orange) 26%,transparent)}
.wrap.dv-deal-machine :is(h2,h3,h4){margin-top:var(--_sp4);font-weight:900;font-style:italic;text-transform:uppercase;letter-spacing:-.01em}
.wrap.dv-deal-machine .cause{color:color-mix(in srgb,var(--_v-ink) 74%,var(--_v-orange))}
.wrap.dv-deal-machine .actions{gap:var(--_sp4);margin-top:var(--_sp5)}
.wrap.dv-deal-machine .bz-e-tint{fill:var(--_v-sand)}
.wrap.dv-deal-machine :is(.bz-e-line,.bz-e-generic){stroke:var(--_v-orange)}
.wrap.dv-deal-machine .bz-e-miss{stroke:var(--_v-amber-dark)}
.wrap.dv-deal-machine .bz-e-paper-line{fill:var(--_v-paper);stroke:var(--_v-orange)}
.wrap.dv-deal-machine .bz-e-dot{fill:var(--_v-orange)}
.wrap.dv-deal-machine .bz-e-star{fill:var(--_v-yellow);stroke:var(--_v-orange)}
.wrap.dv-deal-machine .scene :is([stroke="var(--_primary-text)"]){stroke:var(--_v-orange)}
.wrap.dv-deal-machine .scene :is([stroke="var(--_border-strong)"]){stroke:var(--_v-amber-dark)}
.wrap.dv-deal-machine .scene :is([fill="var(--_primary-soft)"]){fill:var(--_v-sand)}
.wrap.dv-deal-machine .scene :is([fill="var(--_primary-text)"]){fill:var(--_v-orange)}
.wrap.dv-deal-machine .act.primary{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));border-color:transparent;border-radius:9px;color:var(--_v-cream);text-transform:uppercase;letter-spacing:.05em;box-shadow:0 10px 20px color-mix(in srgb,var(--_v-orange) 34%,transparent)}
.wrap.dv-deal-machine .act.primary:hover{background:var(--_v-orange)}
.wrap.dv-deal-machine .act.secondary{background:var(--_v-paper);border:2px solid var(--_v-orange);border-radius:9px;color:var(--_v-orange);text-transform:uppercase}
.wrap.dv-deal-machine .act.secondary:hover{background:var(--_v-sand2)}
.wrap.dv-deal-machine .act.tertiary{color:var(--_v-orange)}
.wrap.dv-deal-machine .ref{color:var(--_v-orange)}
.wrap.dv-deal-machine :is(.act,h2,h3,h4):focus-visible{outline:3px solid var(--_v-orange);outline-offset:2px}
.wrap.dv-soft-clay{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border:1px solid var(--_v-clay-pale);border-radius:32px;box-shadow:0 20px 40px color-mix(in srgb,var(--_v-clay) 22%,transparent)}
.wrap.dv-soft-clay .scene{border-radius:30px;background:linear-gradient(150deg,var(--_v-clay-pale2),var(--_v-clay-soft));box-shadow:inset 0 8px 16px color-mix(in srgb,var(--_v-cream) 62%,transparent),inset 0 -10px 18px color-mix(in srgb,var(--_v-clay) 16%,transparent)}
.wrap.dv-soft-clay :is(h2,h3,h4){color:var(--_v-clay-ink)}
.wrap.dv-soft-clay .cause{color:color-mix(in srgb,var(--_v-clay-ink) 72%,var(--_v-clay-bg))}
.wrap.dv-soft-clay .bz-e-tint{fill:var(--_v-clay-pale)}
.wrap.dv-soft-clay .bz-e-line{stroke:var(--_v-clay)}
.wrap.dv-soft-clay :is(.bz-e-miss,.bz-e-generic){stroke:var(--_v-clay-soft)}
.wrap.dv-soft-clay .bz-e-paper-line{fill:var(--_v-paper);stroke:var(--_v-clay)}
.wrap.dv-soft-clay .bz-e-dot{fill:var(--_v-clay)}
.wrap.dv-soft-clay .bz-e-star{fill:var(--_v-clay-soft);stroke:var(--_v-clay)}
.wrap.dv-soft-clay .scene :is([stroke="var(--_primary-text)"]){stroke:var(--_v-clay)}
.wrap.dv-soft-clay .scene :is([stroke="var(--_border-strong)"],[stroke="var(--_text-muted)"]){stroke:var(--_v-clay-soft)}
.wrap.dv-soft-clay .scene :is([stroke="var(--_saved)"]){stroke:var(--_v-clay)}
.wrap.dv-soft-clay .scene :is([fill="var(--_surface)"]){fill:var(--_v-paper)}
.wrap.dv-soft-clay .scene :is([fill="var(--_primary-soft)"]){fill:var(--_v-clay-pale)}
.wrap.dv-soft-clay .scene :is([fill="var(--_primary-text)"]){fill:var(--_v-clay)}
.wrap.dv-soft-clay .act.primary{background:var(--_v-clay-ink);border-color:transparent;color:var(--_v-clay-bg);box-shadow:0 14px 26px color-mix(in srgb,var(--_v-clay-ink) 34%,transparent)}
.wrap.dv-soft-clay .act.primary:hover{background:var(--_v-clay)}
.wrap.dv-soft-clay .act.secondary{background:var(--_v-peach-soft);border:1px solid var(--_v-clay-pale);color:var(--_v-clay-ink);box-shadow:inset 0 6px 14px color-mix(in srgb,var(--_v-cream) 55%,transparent)}
.wrap.dv-soft-clay .act.secondary:hover{background:var(--_v-clay-pale)}
.wrap.dv-soft-clay .act.tertiary{color:var(--_v-clay)}
.wrap.dv-soft-clay .ref{color:var(--_v-clay)}
.wrap.dv-soft-clay :is(.act,h2,h3,h4):focus-visible{outline:3px solid var(--_v-clay);outline-offset:2px}
@media(prefers-reduced-motion:reduce){.wrap.dv .act{transition:none}}
:host([motion="reduce"]) .wrap.dv .act{transition:none}
@media(forced-colors:active){.wrap.dv{background:Canvas;color:CanvasText;border-color:CanvasText;box-shadow:none}
.wrap.dv::before{display:none}
.wrap.dv .scene{background:Canvas;border-color:CanvasText;box-shadow:none;transform:none}
.wrap.dv :is(h2,h3,h4){background:none;color:CanvasText}
.wrap.dv .cause,.wrap.dv .ref{color:CanvasText}
.wrap.dv .act.primary,.wrap.dv .act.secondary{background:ButtonFace;color:ButtonText;border:1px solid ButtonText;box-shadow:none}
.wrap.dv .act.tertiary{color:LinkText}
.wrap.dv :is(.act,h2,h3,h4):focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
`;

const ATTRS = ("kind reason query count reference primary-pending heading cause "
  + "primary-label primary-href primary-action primary-icon "
  + "secondary-label secondary-href secondary-action secondary-icon "
  + "tertiary-label tertiary-href tertiary-action "
  + "size layout surface heading-level announce locale numerals motion theme variant").split(" ");
const TIERS = ["primary", "secondary", "tertiary"];
const camel = (a) => a.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const graphemes = (s) => {
  try { return [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s)].map((x) => x.segment); }
  catch { return [...s]; }
};

class BzEmptyState extends HTMLElement {
  static get observedAttributes() { return ATTRS; }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._built = false; this._strings = null; this._width = 0;
    this._announced = null; this._mounted = false; this._eff = "md";
    this._off = false; this._hiddenDoc = false;
    this._onVis = () => { this._hiddenDoc = document.hidden; this._pause(); };
    for (const p of [...ATTRS.map(camel), "strings"]) {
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
    this._mounted = true;
  }
  disconnectedCallback() {
    this._ro?.disconnect(); this._ro = null;
    this._io?.disconnect(); this._io = null;
    document.removeEventListener("visibilitychange", this._onVis);
  }
  _pause() {
    if (this.$) this.$.wrap.dataset.paused = String(this._off || this._hiddenDoc);
  }
  attributeChangedCallback() { if (this._built) this._render(); }
  get strings() { return this._strings; }
  set strings(v) { this._strings = v && typeof v === "object" ? v : null; if (this._built) this._render(); }
  get effectiveReason() { return this._state().reason; }
  get effectiveSize() { return this._eff; }
  focus() { this._hd?.focus(); }

  _build() {
    this._built = true;
    this.shadowRoot.innerHTML = `<style>${CSS}</style>
<div class="wrap" id="wrap"><div class="scene" id="scene"></div><div class="col" id="col">
<span id="hdw"></span><p class="cause" id="cause"></p>
<div class="detail" id="detail" hidden><slot name="detail"></slot></div>
<div class="actions" id="actions">${TIERS.map((t) =>
      `<span class="tier" data-tier="${t}"></span>`).join("")}</div>
<p class="ref" id="ref" hidden></p></div>
<div class="sr" id="live" aria-live="off"></div></div>`;
    this.$ = {};
    for (const el of this.shadowRoot.querySelectorAll("[id]")) this.$[el.id] = el;
    this._tiers = {};
    for (const el of this.shadowRoot.querySelectorAll("[data-tier]")) {
      this._tiers[el.dataset.tier] = { box: el, node: null, type: null };
    }
    this.shadowRoot.querySelector("slot").addEventListener("slotchange", (e) => {
      this.$.detail.hidden = e.target.assignedNodes({ flatten: true }).length === 0;
    });
  }
  g(a) { return this.getAttribute(a); }
  _enum(a, list, dflt) { const v = this.g(a); return list.includes(v) ? v : dflt; }
  /* Rendered truth: invalid kind -> generic scene; absent/invalid
     reason or forbidden pair -> error presentation, unknown copy. */
  _state() {
    const rawKind = this.g("kind"), rawReason = this.g("reason");
    const kindOk = KINDS.includes(rawKind), reasonOk = REASONS.includes(rawReason);
    const kind = kindOk ? rawKind : "generic";
    const forbidden = kindOk && reasonOk && !MATRIX[kind].includes(rawReason);
    const unknown = !reasonOk || forbidden;
    return { kind, kindOk, reason: unknown ? "error" : rawReason, unknown,
      claimed: reasonOk ? rawReason : null };
  }
  _count() {
    const v = this.g("count");
    return v !== null && /^(0|[1-9]\d*)$/.test(v) && Number.isSafeInteger(+v) ? +v : null;
  }
  _template(kind, reason, slot, st) {
    const key = `label-empty-${kind}-${reason}-${slot}`;
    const built = this._builtIn(kind, reason, slot, st);
    const o = this._strings?.[key];
    if (typeof o === "string" && o) {
      const ph = [...o.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);
      const allowed = ["collection", "query", "count", "constraint", "scope", "reference"];
      if (ph.every((p) => allowed.includes(p))) return o;
    }
    return built;
  }
  _builtIn(kind, reason, slot, st) {
    const c = COPY[kind].c;
    if (st.unknown || kind === "generic") {
      if (slot === "heading") return kind === "generic" && !st.kindOk || kind === "generic"
        ? "We could not load this" : `We could not load your ${c}`;
      return "We do not know whether anything is here. Nothing was changed.";
    }
    if (reason === "error") {
      if (kind === "offline") return slot === "heading"
        ? "We could not check your connection"
        : "We do not know whether you are offline. Nothing was changed.";
      return slot === "heading" ? `We could not load your ${c}`
        : `Your ${c} may still be there. Nothing was changed.`;
    }
    if (reason === "first-run") return COPY[kind].first[slot === "heading" ? 0 : 1];
    if (reason === "cleared") {
      if (slot === "heading") return CLEARED_H[kind];
      const n = this._count(), noun = COPY[kind].noun;
      const undo = /undo/i.test(this.g("primary-label") || "")
        || /undo/i.test(this.g("primary-action") || "");
      const base = n === null ? "What you removed is no longer here."
        : `{count} ${n === 1 ? noun[0] : noun[1]} removed.`;
      return undo ? `${base} Undo is available for a short time.` : base;
    }
    if (reason === "no-match") {
      if (slot === "heading") return kind === "search"
        ? (this.g("query") ? "No results for {query}" : "No results for your search")
        : NOMATCH_H[kind];
      return kind === "filter"
        ? "Removing one filter may show more products."
        : kind === "search" ? "Check the spelling, or try a shorter search."
        : "Check the spelling, or clear the search to see everything here.";
    }
    if (reason === "unavailable") {
      if (kind === "offline") return slot === "heading" ? "You are offline"
        : "Your cart and saved items are still on this device.";
      const h = { cart: "Your cart is unavailable right now",
        search: "Search is unavailable right now",
        filter: "Filtering is unavailable right now",
        wishlist: "Saved items are unavailable right now",
        orders: "Your orders are unavailable right now",
        inbox: "Messages are unavailable right now",
        reviews: "Reviews are unavailable right now",
        address: "Saved addresses are unavailable right now",
        payment: "Saved payment methods are unavailable right now" }[kind];
      return slot === "heading" ? h
        : "This is paused for now. The rest of the shop still works.";
    }
    /* gated */
    if (slot === "heading") return `Sign in to see your ${c}`;
    return kind === "orders"
      ? "Orders placed as a guest can be tracked with the order number and phone."
      : "Sign in to see what you saved to your account. You can keep browsing as a guest.";
  }
  /* Whole-template interpolation; query/reference/count/collection
     are bidi-isolated text, never markup. Query truncates at 40
     graphemes visibly; full text returned for the accessible name. */
  _fill(tpl, kind, locale) {
    const q = this.g("query") || "", ref = this.g("reference") || "";
    const n = this._count();
    const sys = bzSys(this, "P", locale);
    const parts = graphemes(q);
    const qShort = parts.length > 40 ? parts.slice(0, 40).join("") + "…" : q;
    const vals = { collection: COPY[kind].c, query: qShort, reference: ref,
      constraint: qShort, scope: qShort,
      count: n === null ? "" : bzDig(bzGroup(n), sys) };
    const html = esc(tpl).replace(/\{(\w+)\}/g,
      (_, k) => `<bdi>${esc(vals[k] ?? "")}</bdi>`);
    const full = tpl.replace(/\{(\w+)\}/g,
      (_, k) => (k === "query" || k === "constraint" || k === "scope" ? q : vals[k] ?? ""));
    return { html, full, truncated: parts.length > 40 };
  }
  _hrefOk(href) {
    if (!href || href.startsWith("//") || /[\s\\]/.test(href)) return false;
    if (/^https:\/\//i.test(href)) return true;
    return !/^[a-z][a-z0-9+.-]*:/i.test(href);
  }
  _render() {
    if (!this._built) return;
    const $ = this.$, st = this._state(), locale = bzLocale(this);
    const size = this._enum("size", ["sm", "md", "lg"], "md");
    const w = this._width;
    const eff = w > 0 && w < 280 ? "sm"
      : w > 0 && w < 560 && size === "lg" ? "md" : size;
    this._eff = eff;
    const error = st.reason === "error";
    const wrap = $.wrap;
    wrap.dataset.eff = eff;
    wrap.dataset.error = String(error);
    wrap.dataset.surface = this._enum("surface", ["plain", "card"], "plain");
    wrap.dataset.w = w > 0 && w < 480 ? "narrow" : "wide";
    wrap.dataset.layout = this.g("layout") === "beside" && size === "sm" && w >= 560
      ? "beside" : "stacked";
    const dv = ["loud-bazaar", "premium-river", "neo-brutal", "rickshaw-art",
      "swiss-grid", "night-market", "deal-machine", "soft-clay"]
      .includes(this.g("variant")) ? this.g("variant") : null;
    wrap.dataset.variant = dv ?? "default";
    wrap.className = "wrap" + (dv ? ` dv dv-${dv}` : "");
    this._pause();
    const hostCopy = !!(this.g("heading") || this.g("cause"));
    wrap.lang = locale === "bn" && !BN_REVIEWED && !this._strings && !hostCopy
      ? "en" : locale;

    /* Scene + badge/overlay, patched only when the body changes. */
    const showBadge = !error && BADGE[st.reason]
      && !(st.kind === "address" && st.reason === "first-run")
      && !(st.kind === "offline" && st.reason === "unavailable");
    const scene = SCENES[`empty-${st.kind}`];
    const body = (st.kind === "cart" ? `<g class="flip">${scene}</g>` : scene)
      + (error ? overlay(st.kind) : showBadge ? badge(st.reason) : "");
    if (this._sceneBody !== body) {
      this._sceneBody = body;
      $.scene.innerHTML = `<svg class="bz-empty-scene" viewBox="0 0 120 120" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
    }

    /* Heading: real heading at host level, node patched in place. */
    const level = this._enum("heading-level", ["2", "3", "4"], "2");
    if (!this._hd || this._hd.tagName !== `H${level}`) {
      const focused = this._hd && this.shadowRoot.activeElement === this._hd;
      const hd = document.createElement(`h${level}`);
      hd.tabIndex = -1;
      $.hdw.replaceChildren(hd);
      this._hd = hd;
      if (focused) hd.focus();
    }
    const headingTpl = this.g("heading")
      || this._template(st.kind, st.reason, "heading", st);
    const causeTpl = this.g("cause")
      || this._template(st.kind, st.reason, "cause", st);
    const heading = this._fill(headingTpl, st.kind, locale);
    const cause = this._fill(causeTpl, st.kind, locale);
    if (this._hdHtml !== heading.html) { this._hdHtml = heading.html; this._hd.innerHTML = heading.html; }
    if (heading.truncated) this._hd.setAttribute("aria-label", heading.full);
    else this._hd.removeAttribute("aria-label");
    if (this._causeHtml !== cause.html) { this._causeHtml = cause.html; $.cause.innerHTML = cause.html; }

    /* Reference: error only, host-supplied only. */
    const ref = error ? this.g("reference") : null;
    $.ref.hidden = !ref;
    if (ref) {
      const tpl = this._strings?.["label-empty-reference"];
      const t = typeof tpl === "string" && tpl.includes("{reference}")
        && [...tpl.matchAll(/\{(\w+)\}/g)].every((m) => m[1] === "reference")
        ? tpl : "Reference {reference}";
      $.ref.innerHTML = this._fill(t, st.kind, locale).html;
    }

    /* Actions: label + exactly one of href/action renders a tier. */
    let any = false;
    for (const tier of TIERS) {
      const label = this.g(`${tier}-label`);
      const href = this.g(`${tier}-href`), action = this.g(`${tier}-action`);
      const type = !label || (href && action) ? null
        : href ? (this._hrefOk(href) ? "a" : null) : action ? "button" : null;
      const slot = this._tiers[tier];
      if (!type) {
        if (slot.node) {
          if (this.shadowRoot.activeElement === slot.node) this._hd.focus();
          slot.box.replaceChildren(); slot.node = null; slot.type = null;
        }
        continue;
      }
      any = true;
      if (!slot.node || slot.type !== type) {
        const focused = slot.node && this.shadowRoot.activeElement === slot.node;
        const node = document.createElement(type);
        if (type === "button") node.type = "button";
        node.className = `act ${tier}`;
        node.addEventListener("click", (e) => this._activate(tier, e));
        slot.box.replaceChildren(node);
        slot.node = node; slot.type = type; slot.html = null;
        if (focused) node.focus();
      }
      const node = slot.node;
      if (type === "a") node.setAttribute("href", href);
      const pending = tier === "primary" && this.hasAttribute("primary-pending");
      const iconKey = pending ? "spinner-arc"
        : tier === "tertiary" ? null : this.g(`${tier}-icon`);
      const iconHtml = iconKey && ICONS[iconKey]
        && (pending || ACTION_ICONS.has(iconKey))
        ? `<span class="${pending ? "spin" : "ic"}${FLIP_ICONS.has(iconKey) && !pending ? " flip" : ""}">${iconSvg(iconKey)}</span>` : "";
      const html = iconHtml + `<span>${esc(label)}</span>`;
      if (slot.html !== html) { slot.html = html; node.innerHTML = html; }
      if (pending) node.setAttribute("aria-disabled", "true");
      else node.removeAttribute("aria-disabled");
    }
    $.actions.dataset.none = String(!any);

    /* Announcement: never on mount, once per heading+cause change. */
    const announce = this._enum("announce", ["off", "polite", "assertive"], "off");
    $.live.setAttribute("aria-live", announce);
    const say = `${heading.full} ${cause.full}`;
    if (this._mounted && announce !== "off" && this._announced !== null
        && this._announced !== say) {
      $.live.textContent = "";
      requestAnimationFrame(() => { $.live.textContent = say; });
    }
    this._announced = say;
  }
  _activate(tier, e) {
    const href = this.g(`${tier}-href`), action = this.g(`${tier}-action`);
    if (tier === "primary" && this.hasAttribute("primary-pending")) {
      e.preventDefault(); return;
    }
    const st = this._state();
    this.dispatchEvent(new CustomEvent("bz-empty-action", {
      bubbles: true, composed: true, cancelable: !!action && !href,
      detail: { kind: st.kind, reason: st.reason, tier,
        actionId: href ? null : action },
    }));
    /* Link tiers emit then navigate; button tiers are host intents.
       A vetoed button event needs no rollback: state is controlled. */
  }
}
for (const a of ATTRS) {
  Object.defineProperty(BzEmptyState.prototype, camel(a), {
    get() { return a === "primary-pending" ? this.hasAttribute(a) : this.getAttribute(a); },
    set(v) {
      if (a === "primary-pending") {
        if (v) this.setAttribute(a, ""); else this.removeAttribute(a);
      } else if (v === null || v === undefined) this.removeAttribute(a);
      else this.setAttribute(a, String(v));
    },
  });
}
if (!customElements.get("bz-empty-state")) {
  customElements.define("bz-empty-state", BzEmptyState);
}
