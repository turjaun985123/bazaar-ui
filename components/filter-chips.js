/**
 * bz-filter-chips — applied-filter chips row (companion to
 * bz-filter-panel; same facets schema and controlled applied value).
 * Chips render applied state only, never a sheet draft. The whole
 * chip is one remove button (check glyph + group-qualified label +
 * close disc; shape and words, never colour alone), painted 44px.
 * Removal and clear-all are controlled requests: the host echoes the
 * next `value` synchronously, or the chip re-enables in place.
 * Unknown group/value ids render removable unknown chips so shared-
 * link drift can always be cleared. No facets are invented; absent
 * value renders nothing and takes no space unless `reserve-space`.
 * Counts are exact and lakh-grouped, never compacted. Money is
 * integer poisha; an open price bound is null, never zero.
 * Zero emoji; custom inline SVG icons by key; single file, no imports.
 * Bangla strings are unreviewed drafts (BN_REVIEWED=false): they
 * never render until speaker review; bn locale shows labelled
 * English fallback with lang="en" unless the host supplies reviewed
 * `strings`/label attributes. Every string, aria included, is a
 * whole-template label-* attribute.
 * Events (literal, bubbles+composed): bz-filter-remove (chip),
 * bz-filter-change (clear-all). Identity `scopeId` first and the
 * discriminator is `source` (event manifest 4.2/4.4).
 * Keyboard: chips are individual tab stops; Enter/Space activate
 * natively, Delete/Backspace remove the focused chip, Home/End and
 * logical Arrow keys move within the row. Focus after removal goes
 * to the next chip, else previous, else clear-all, else the
 * `focus-fallback` element/selector, else this element — never body. variant: loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay; absent/unknown=default.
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
   stroke); close/check are keep-class and never mirror in RTL. */
const ICONS = Object.freeze({
  close: '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
  check: '<path d="M4 12.8l5.2 5.2L20 6.8"/>',
});
const icon = (k, s) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[k]}</svg>`;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clone = (v) => JSON.parse(JSON.stringify(v ?? {}));
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/* bz-strings:begin */
const STRINGS = {
  en: {
    "label-chips-region": "Applied filters",
    "label-chip": "{group}: {value}",
    "label-chip-remove": "Remove filter: {group}: {value}",
    "label-chip-unknown": "Unknown filter {id}",
    "label-chip-removed": "Removed {group}: {value}. {count} filters remain applied.",
    "label-clear-all": "Clear all ({count})",
    "label-cleared": "All filters cleared. {count} filters removed.",
    "label-price-range": "{min} to {max}",
    "label-price-from": "From {min}",
    "label-price-up-to": "Up to {max}",
  },
  /* Draft Bangla, speaker review required; never renders while
     BN_REVIEWED is false (labelled English fallback instead). */
  bn: {
    "label-chips-region": "প্রয়োগ করা ফিল্টার",
    "label-chip": "{group}: {value}",
    "label-chip-remove": "ফিল্টার মুছুন: {group}: {value}",
    "label-chip-unknown": "অজানা ফিল্টার {id}",
    "label-chip-removed": "{group}: {value} মুছে গেছে। {count}টি ফিল্টার প্রয়োগ আছে।",
    "label-clear-all": "সব মুছুন ({count})",
    "label-cleared": "সব ফিল্টার মুছে গেছে। {count}টি ফিল্টার সরানো হয়েছে।",
    "label-price-range": "{min} থেকে {max}",
    "label-price-from": "{min} থেকে শুরু",
    "label-price-up-to": "{max} পর্যন্ত",
  },
};
const BN_REVIEWED = false;
/* bz-strings:end */
const LABEL_KEYS = Object.keys(STRINGS.en);
const ATTRS = [
  "facets", "value", "currency", "scope-id",
  "clear-all", "reserve-space", "focus-fallback", "locale",
  "numerals", "motion", "theme", "variant", "label-chips-region",
  "label-chip", "label-chip-remove", "label-chip-unknown", "label-chip-removed",
  "label-clear-all", "label-cleared", "label-price-range", "label-price-from",
  "label-price-up-to",
];
const camel = (a) => a.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const KINDS = ["multi", "single", "toggle", "rating", "price"];
const DESIGN_VARIANTS = ["loud-bazaar", "premium-river", "neo-brutal", "rickshaw-art", "swiss-grid", "night-market", "deal-machine", "soft-clay"];
const isId = (v) => typeof v === "string" && v !== "" && !/\s/.test(v) && v.length <= 128;
const isCount = (v) => v === null || v === undefined ||
  (Number.isSafeInteger(v) && v >= 0);
const isPoisha = (v) => v === null || (Number.isSafeInteger(v) && v >= 0);

/* Shared facet model with bz-filter-panel: any schema defect makes
   the whole schema invalid (treated as absent here, so applied ids
   stay clearable as unknown chips); never invented facets. */
function validFacets(f) {
  if (!Array.isArray(f)) return false;
  const gids = new Set();
  for (const g of f) {
    if (!g || typeof g !== "object" || !isId(g.id) || gids.has(g.id) ||
        typeof g.label !== "string" || !g.label || !KINDS.includes(g.kind)) return false;
    gids.add(g.id);
    if (g.display !== undefined && !["rows", "chips"].includes(g.display)) return false;
    if (g.kind === "price") {
      if (!Array.isArray(g.presets)) return false;
      const pids = new Set();
      for (const p of g.presets) {
        if (!p || !isId(p.id) || pids.has(p.id) || typeof p.label !== "string" ||
            !p.label || !isPoisha(p.minPoisha ?? null) || !isPoisha(p.maxPoisha ?? null) ||
            (p.minPoisha == null && p.maxPoisha == null) || !isCount(p.count)) return false;
        pids.add(p.id);
      }
      if (g.bounds !== undefined && (!g.bounds ||
          !isPoisha(g.bounds.minPoisha ?? null) || !isPoisha(g.bounds.maxPoisha ?? null))) return false;
    } else {
      if (!Array.isArray(g.values) || !g.values.length) return false;
      if (g.kind === "toggle" && g.values.length !== 1) return false;
      const vids = new Set();
      for (const v of g.values) {
        if (!v || !isId(v.id) || vids.has(v.id) || typeof v.label !== "string" ||
            !v.label || !isCount(v.count)) return false;
        vids.add(v.id);
      }
    }
  }
  return true;
}
/* Canonical applied value: empty groups omitted, multi in schema
   order, unknown group entries preserved verbatim. Price custom
   bounds emit as minPricePoisha/maxPricePoisha (panel form); the
   spec's minPoisha/maxPoisha spelling is accepted on input. */
function canonicalValue(facets, raw) {
  const out = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  const known = new Set((facets || []).map((g) => g.id));
  for (const g of facets || []) {
    const v = raw[g.id];
    if (v === undefined) continue;
    if (g.kind === "multi") {
      if (!Array.isArray(v)) continue;
      const sel = g.values.map((x) => x.id).filter((id) => v.includes(id));
      const extra = v.filter((id) => typeof id === "string" && !sel.includes(id));
      const all = [...sel, ...extra];
      if (all.length) out[g.id] = all;
    } else if (g.kind === "toggle") {
      if (v === true) out[g.id] = true;
    } else if (g.kind === "price") {
      if (!v || typeof v !== "object") continue;
      if (typeof v.presetId === "string" && v.presetId) out[g.id] = { presetId: v.presetId };
      else {
        const min = v.minPricePoisha ?? v.minPoisha ?? null;
        const max = v.maxPricePoisha ?? v.maxPoisha ?? null;
        if (isPoisha(min) && isPoisha(max) && !(min == null && max == null)) {
          out[g.id] = { minPricePoisha: min, maxPricePoisha: max };
        }
      }
    } else if (typeof v === "string" && v) out[g.id] = v;
  }
  for (const k of Object.keys(raw)) if (!known.has(k)) out[k] = clone(raw[k]);
  return out;
}
function activeCountOf(value) {
  let n = 0;
  for (const v of Object.values(value || {})) n += Array.isArray(v) ? v.length : 1;
  return n;
}
/* Alias block (R-02 applied form): private aliases with light-dark()
   fallbacks carrying canonical seat-85 values. Raw hex lives only
   here. Known limit: explicit theme does not override host-set
   --bz-* tokens on ancestors. */
const CSS = `:host{color-scheme:light;display:block;position:relative;
container-type:inline-size;container-name:bz-results;
--_surface:var(--bz-surface,light-dark(#FFFDF7,#1E1C1A));
--_muted:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));
--_text:var(--bz-text,light-dark(#1D2A23,#F7ECDE));
--_border-strong:var(--bz-border-strong,light-dark(#776F5C,#958A7A));
--_primary:var(--bz-primary,light-dark(#09555B,#1DA3C2));
--_primary-hover:var(--bz-primary-hover,light-dark(#074A50,#2CBADA));
--_on-primary:var(--bz-on-primary,light-dark(#FFFFFF,#04262B));
--_primary-soft:var(--bz-primary-soft,light-dark(#DCEEE9,#1E3438));
--_primary-text:var(--bz-primary-text,light-dark(#06444A,#41CBEB));
--_focus-inner:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));
--_focus-ring:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;
--_sp1:var(--bz-space-1,0.125rem);--_sp2:var(--bz-space-2,0.25rem);--_sp3:var(--bz-space-3,0.375rem);--_sp4:var(--bz-space-4,0.5rem);--_sp5:var(--bz-space-5,0.75rem);--_sp6:var(--bz-space-6,1rem);--_sp8:var(--bz-space-8,1.5rem);--_d1:var(--bz-duration-1,120ms);--_r-pill:var(--bz-radius-pill,999px);--_r-round:var(--bz-radius-round,50%);
font-family:var(--_font);color:var(--_text)}
@media(prefers-color-scheme:dark){:host{color-scheme:dark}}
:host([theme="dark"]){color-scheme:dark}
:host([theme="light"]){color-scheme:light}
*{box-sizing:border-box}[hidden]{display:none!important}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0}
:focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.vh{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.ic{flex:none}
.region.reserve{min-block-size:56px}
.row{display:flex;flex-wrap:nowrap;align-items:center;gap:var(--_sp4);list-style:none;
margin:0;padding-block:var(--_sp3);padding-inline:0;overflow-x:auto;
scroll-snap-type:x proximity;scroll-padding-inline:calc(var(--_sp8) + var(--_sp2));scrollbar-width:none}
.row::-webkit-scrollbar{display:none}
.row>li{flex:none;scroll-snap-align:start;display:flex}
.row>li.sentinel{inline-size:1px;block-size:1px}
.row>li.sentinel:first-child{margin-inline-end:calc(-1*calc(var(--_sp4) + var(--_sp1)/2))}
.row>li.sentinel:last-child{margin-inline-start:calc(-1*calc(var(--_sp4) + var(--_sp1)/2))}
.row[data-fade-start][data-fade-end]{mask-image:linear-gradient(to right,transparent,currentColor 24px,currentColor calc(100% - 24px),transparent)}
.row[data-fade-end]:not([data-fade-start]){mask-image:linear-gradient(to right,currentColor calc(100% - 24px),transparent)}
.row[data-fade-start]:not([data-fade-end]){mask-image:linear-gradient(to right,transparent,currentColor 24px)}
:host(:dir(rtl)) .row[data-fade-end]:not([data-fade-start]){mask-image:linear-gradient(to left,currentColor calc(100% - 24px),transparent)}
:host(:dir(rtl)) .row[data-fade-start]:not([data-fade-end]){mask-image:linear-gradient(to left,transparent,currentColor 24px)}
@container bz-results (min-width:900px){.row{flex-wrap:wrap;overflow:visible;mask-image:none!important}}
.chip{display:inline-flex;align-items:center;gap:var(--_sp4);min-block-size:44px;
min-inline-size:44px;max-inline-size:100%;padding-inline:var(--_sp6) var(--_sp5);
border:1.5px solid var(--_primary);border-radius:var(--_r-pill);
background:var(--_primary-soft);color:var(--_primary-text);
font-size:0.875rem;line-height:1.45;letter-spacing:0;text-align:start;
transition:transform var(--_d1)}
.chip>span{display:inline-flex;align-items:center}
.chip .lab{display:block;min-inline-size:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.chip .g{font-weight:600}
.chip .v{font-weight:700;unicode-bidi:isolate}
.chip .disc{flex:none;inline-size:20px;block-size:20px;display:grid;place-items:center;
border-radius:var(--_r-round);background:var(--_primary);color:var(--_on-primary)}
.chip.unknown{border-style:dashed;border-color:var(--_border-strong);
background:var(--_muted);color:var(--_text)}
.chip.unknown .disc{background:var(--_text);color:var(--_surface)}
@media(hover:hover) and (pointer:fine){
.chip:hover{border-color:var(--_primary-hover)}
.chip:hover .disc{background:var(--_primary-hover)}
.chip.unknown:hover{border-color:var(--_text)}
.chip.unknown:hover .disc{background:var(--_text)}}
.chip:active,.clear:active{transform:scale(.97)}
.chip[aria-disabled="true"],.clear[aria-disabled="true"]{cursor:wait}
.clear{min-block-size:44px;padding-inline:var(--_sp5);border-radius:var(--_r-pill);
font-size:0.875rem;line-height:1.45;font-weight:600;color:var(--_primary-text);
white-space:nowrap;font-variant-numeric:tabular-nums;transition:transform var(--_d1)}
.clear:hover,.clear:focus-visible{text-decoration:underline;outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
[lang="bn"] .chip,[lang="bn"] .clear{line-height:1.6}
@media(prefers-reduced-motion:reduce){:host{--_d1:0ms}
.chip:active,.clear:active{transform:none}.row{scroll-behavior:auto}}
:host([motion="reduce"]){--_d1:0ms}
:host([motion="reduce"]) .chip:active,:host([motion="reduce"]) .clear:active{transform:none}
@media(forced-colors:active){
.chip{background:Highlight;color:HighlightText;border:2px solid Highlight}
.chip .disc{background:Highlight;color:HighlightText;border:1px solid HighlightText}
.chip.unknown{background:Canvas;color:CanvasText;border:2px dashed CanvasText}
.chip.unknown .disc{background:Canvas;color:CanvasText;border-color:CanvasText}
.clear{background:ButtonFace;color:ButtonText;border:1.5px solid ButtonBorder}
.row{mask-image:none!important}
:focus-visible{outline:3px solid Highlight;box-shadow:none}}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
.clear{overflow:hidden;text-overflow:ellipsis;min-inline-size:0;max-inline-size:100%}
/* Design variants: .region[data-variant] marker; default above
   unchanged. Chrome only; no slotted content in this component. */
.region{--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-sand:#FFE7CF;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-mint:#E8F7EE;--_v-rose:#FDE8EC;--_v-mint-soft:#BFE0D6;--_v-amber-dark:#E08A00;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;--_v-amber-soft:#FFE3B3;--_v-teal-soft:#C7F0EA;--_v-peach-soft:#FFD9C7;--_v-gold-pale:#FFF3CF;--_v-gold2:#FFE0A1;--_accent:var(--bz-accent,#F0A202);}
.region.dv{position:relative;padding:var(--_sp5);border-radius:20px;box-shadow:0 20px 44px color-mix(in srgb,var(--_v-ink) 28%,transparent)}
.region.dv .row{gap:var(--_sp4);padding-block:var(--_sp2)}
.region.dv .chip{min-block-size:48px;gap:var(--_sp3);padding-inline:var(--_sp5) var(--_sp4);font-size:.9375rem;font-weight:700;transition:transform var(--_d1),opacity var(--_d1)}
.region.dv .disc{inline-size:24px;block-size:24px}
.region.dv .clear{min-block-size:48px;padding-inline:var(--_sp5);font-weight:800;text-decoration:none;transition:transform var(--_d1),opacity var(--_d1)}
.region.dv .chip.unknown{border-style:dashed}
.region.dv .chip[aria-disabled="true"],.region.dv .clear[aria-disabled="true"]{opacity:.66}
.region.dv .chip:focus-visible,.region.dv .clear:focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.region.dv-loud-bazaar{background:linear-gradient(160deg,var(--_v-cream),var(--_v-gold-soft));border:2px solid var(--_primary);border-radius:34px 34px 18px 18px;box-shadow:0 18px 36px color-mix(in srgb,var(--_v-marigold) 42%,transparent)}
.region.dv-loud-bazaar .chip{background:linear-gradient(180deg,var(--_v-paper),var(--_v-mint-soft));border:2px solid var(--_primary);border-radius:999px 999px 16px 16px;color:var(--_primary-text);box-shadow:0 8px 18px color-mix(in srgb,var(--_primary) 20%,transparent)}
.region.dv-loud-bazaar .chip .g{color:var(--_v-red);text-transform:uppercase;letter-spacing:.06em;font-size:.75rem}
.region.dv-loud-bazaar .chip>span:first-child{color:var(--_v-green)}
.region.dv-loud-bazaar .disc{background:linear-gradient(135deg,var(--_accent),var(--_v-amber-dark));color:var(--_v-ink);border:2px solid var(--_v-red)}
.region.dv-loud-bazaar .chip:hover{border-color:var(--_v-red);background:linear-gradient(180deg,var(--_v-cream),var(--_v-gold-soft))}
.region.dv-loud-bazaar .chip.unknown{background:var(--_v-rose);border-color:var(--_v-red);color:var(--_v-ink)}
.region.dv-loud-bazaar .chip.unknown .disc{background:var(--_v-red);color:var(--_v-cream)}
.region.dv-loud-bazaar .clear{background:var(--_v-marigold);color:var(--_v-ink);border:2px solid var(--_v-red);border-radius:999px;text-transform:uppercase;letter-spacing:.05em}
.region.dv-loud-bazaar .clear:hover{background:var(--_v-gold)}
.region.dv-premium-river{background:color-mix(in srgb,var(--_primary) 76%,var(--_v-night));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_accent) 44%,transparent);border-radius:8px}
.region.dv-premium-river .chip{font-family:serif;background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 48%,transparent);border-radius:6px;color:var(--_v-cream)}
.region.dv-premium-river .chip .g{color:var(--_accent);text-transform:uppercase;letter-spacing:.14em;font-size:.6875rem}
.region.dv-premium-river .chip .v{font-size:1.0625rem;font-weight:400}
.region.dv-premium-river .chip>span:first-child{color:var(--_accent)}
.region.dv-premium-river .disc{background:transparent;color:var(--_accent);border:1px solid var(--_accent)}
.region.dv-premium-river .chip:hover{background:color-mix(in srgb,var(--_v-cream) 12%,transparent);border-color:var(--_accent)}
.region.dv-premium-river .chip.unknown{background:transparent;border-color:color-mix(in srgb,var(--_v-pink-soft) 60%,transparent);color:color-mix(in srgb,var(--_v-cream) 78%,var(--_primary))}
.region.dv-premium-river .chip.unknown .disc{background:transparent;color:var(--_v-pink-soft);border-color:var(--_v-pink-soft)}
.region.dv-premium-river .clear{color:var(--_accent);border:1px solid color-mix(in srgb,var(--_accent) 40%,transparent);border-radius:6px;text-transform:uppercase;letter-spacing:.13em;font-size:.8125rem}
.region.dv-premium-river .clear:hover{background:color-mix(in srgb,var(--_v-cream) 8%,transparent)}
.region.dv-premium-river .chip:focus-visible,.region.dv-premium-river .clear:focus-visible{outline:3px solid var(--_accent);outline-offset:2px;box-shadow:0 0 0 2px var(--_v-night)}
.region.dv-neo-brutal{background:var(--_v-paper);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:10px 10px 0 var(--_v-ink)}
.region.dv-neo-brutal .row{gap:var(--_sp5);padding-block:var(--_sp3);padding-inline:var(--_sp2)}
.region.dv-neo-brutal .chip{background:var(--_v-yellow);border:3px solid var(--_v-ink);border-radius:0;color:var(--_v-ink);box-shadow:5px 5px 0 var(--_v-ink);text-transform:uppercase;letter-spacing:.04em}
.region.dv-neo-brutal .row>li:nth-child(8n+3) .chip{background:var(--_v-blue-soft)}
.region.dv-neo-brutal .row>li:nth-child(8n+4) .chip{background:var(--_v-green-soft)}
.region.dv-neo-brutal .row>li:nth-child(8n+5) .chip{background:var(--_v-pink-soft)}
.region.dv-neo-brutal .row>li:nth-child(8n+6) .chip{background:var(--_v-lilac-soft)}
.region.dv-neo-brutal .row>li:nth-child(8n+7) .chip{background:var(--_v-amber-soft)}
.region.dv-neo-brutal .row>li:nth-child(8n+8) .chip{background:var(--_v-teal-soft)}
.region.dv-neo-brutal .row>li:nth-child(8n+1) .chip{background:var(--_v-peach-soft)}
.region.dv-neo-brutal .disc{background:var(--_v-pink);color:var(--_v-cream);border:2px solid var(--_v-ink);border-radius:0}
.region.dv-neo-brutal .chip:hover{box-shadow:2px 2px 0 var(--_v-ink)}
.region.dv-neo-brutal .row>li .chip.unknown{background:var(--_v-grey);border-style:dashed}
.region.dv-neo-brutal .chip.unknown .disc{background:var(--_v-ink);color:var(--_v-yellow)}
.region.dv-neo-brutal .clear{background:var(--_v-pink);color:var(--_v-cream);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink);text-transform:uppercase;letter-spacing:.05em}
.region.dv-neo-brutal .clear:hover{box-shadow:2px 2px 0 var(--_v-ink)}
.region.dv-rickshaw-art{background:var(--_v-paper);color:var(--_text);border:2px solid color-mix(in srgb,var(--_v-green) 45%,transparent);border-radius:20px;padding-block-start:calc(var(--_sp6) + var(--_sp5))}
.region.dv-rickshaw-art::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:14px;border-radius:18px 18px 0 0;background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_primary) 78px 104px)}
.region.dv-rickshaw-art .chip{background:radial-gradient(circle at 50% 0,var(--_v-gold-pale),var(--_v-gold2));border:3px dashed color-mix(in srgb,var(--_v-green) 55%,transparent);border-radius:18px;color:var(--_v-green-dark)}
.region.dv-rickshaw-art .chip .g{color:var(--_v-red);text-transform:uppercase;letter-spacing:.08em;font-size:.75rem}
.region.dv-rickshaw-art .chip>span:first-child{color:var(--_v-green)}
.region.dv-rickshaw-art .disc{background:var(--_v-green);color:var(--_v-cream);border:2px dashed var(--_v-gold)}
.region.dv-rickshaw-art .chip:hover{border-color:var(--_v-red)}
.region.dv-rickshaw-art .chip.unknown{background:var(--_v-mint);border-color:var(--_v-red);color:var(--_v-ink)}
.region.dv-rickshaw-art .chip.unknown .disc{background:var(--_v-red);border-color:var(--_v-cream)}
.region.dv-rickshaw-art .clear{background:var(--_v-cream);color:var(--_v-red);border:2px dashed color-mix(in srgb,var(--_v-red) 45%,transparent);border-radius:999px}
.region.dv-rickshaw-art .clear:hover{border-color:var(--_v-red)}
.region.dv-swiss-grid{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-top:8px solid var(--_v-swiss);border-radius:0;box-shadow:none}
.region.dv-swiss-grid .chip{background:var(--_v-grey);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink);text-transform:uppercase;letter-spacing:.06em;font-size:.8125rem}
.region.dv-swiss-grid .chip .g{color:var(--_v-swiss)}
.region.dv-swiss-grid .chip>span:first-child{color:var(--_v-swiss)}
.region.dv-swiss-grid .disc{background:var(--_v-swiss);color:var(--_v-cream);border-radius:0}
.region.dv-swiss-grid .chip:hover{background:var(--_v-paper);border-color:var(--_v-swiss)}
.region.dv-swiss-grid .chip:hover .disc{background:var(--_v-ink)}
.region.dv-swiss-grid .chip.unknown{background:var(--_v-paper);border-style:dashed}
.region.dv-swiss-grid .chip.unknown .disc{background:var(--_v-ink)}
.region.dv-swiss-grid .clear{background:var(--_v-ink);color:var(--_v-cream);border-radius:0;text-transform:uppercase;letter-spacing:.08em}
.region.dv-swiss-grid .clear:hover{background:var(--_v-swiss)}
.region.dv-swiss-grid .chip:focus-visible,.region.dv-swiss-grid .clear:focus-visible{outline:3px solid var(--_v-swiss);outline-offset:2px;box-shadow:0 0 0 2px var(--_v-paper)}
.region.dv-night-market{background:linear-gradient(150deg,var(--_v-night),var(--_v-indigo));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 48%,transparent);border-radius:24px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 36%,transparent),0 22px 48px color-mix(in srgb,var(--_v-magenta) 30%,transparent)}
.region.dv-night-market .chip{background:linear-gradient(120deg,color-mix(in srgb,var(--_v-violet) 34%,var(--_v-indigo)),color-mix(in srgb,var(--_v-magenta) 26%,var(--_v-indigo)));border:1px solid color-mix(in srgb,var(--_v-lilac) 55%,transparent);border-radius:999px;color:var(--_v-cream);box-shadow:0 10px 24px color-mix(in srgb,var(--_v-magenta) 32%,transparent)}
.region.dv-night-market .chip .g{color:var(--_v-lilac);text-transform:uppercase;letter-spacing:.1em;font-size:.6875rem}
.region.dv-night-market .chip>span:first-child{color:var(--_v-lilac)}
.region.dv-night-market .disc{background:linear-gradient(135deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-cream) 35%,transparent)}
.region.dv-night-market .chip:hover{border-color:var(--_v-magenta);box-shadow:0 12px 30px color-mix(in srgb,var(--_v-magenta) 46%,transparent)}
.region.dv-night-market .chip.unknown{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border-color:color-mix(in srgb,var(--_v-pink-soft) 55%,transparent);color:var(--_v-pink-soft);box-shadow:none}
.region.dv-night-market .chip.unknown .disc{background:transparent;color:var(--_v-pink-soft);border-color:var(--_v-pink-soft)}
.region.dv-night-market .clear{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);color:var(--_v-lilac);border:1px solid color-mix(in srgb,var(--_v-violet) 48%,transparent);border-radius:999px}
.region.dv-night-market .clear:hover{border-color:var(--_v-magenta);color:var(--_v-cream)}
.region.dv-night-market .chip:focus-visible,.region.dv-night-market .clear:focus-visible{outline:3px solid var(--_v-lilac);outline-offset:2px;box-shadow:0 0 0 2px var(--_v-night)}
.region.dv-deal-machine{background:var(--_v-cream2);color:var(--_v-ink);border:1px solid var(--_v-sand);border-radius:12px;padding:var(--_sp4)}
.region.dv-deal-machine .row{gap:var(--_sp3)}
.region.dv-deal-machine .chip{min-block-size:44px;gap:var(--_sp2);padding-inline:var(--_sp4) var(--_sp3);background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));border:2px solid var(--_v-orange);border-radius:10px;color:var(--_v-cream);text-transform:uppercase;font-style:italic;font-weight:900;letter-spacing:.03em;box-shadow:0 8px 18px color-mix(in srgb,var(--_v-orange) 34%,transparent)}
.region.dv-deal-machine .chip .g{color:var(--_v-yellow);letter-spacing:.08em;font-size:.6875rem}
.region.dv-deal-machine .chip>span:first-child{color:var(--_v-yellow)}
.region.dv-deal-machine .disc{background:var(--_v-yellow);color:var(--_v-ink);border-radius:8px}
.region.dv-deal-machine .chip:hover{background:linear-gradient(135deg,var(--_v-orange),var(--_v-orange-soft));border-color:var(--_v-ink)}
.region.dv-deal-machine .chip.unknown{background:var(--_v-sand);border:2px dashed var(--_v-orange);color:var(--_v-ink);font-style:normal;box-shadow:none}
.region.dv-deal-machine .chip.unknown .g{color:var(--_v-orange)}
.region.dv-deal-machine .chip.unknown .disc{background:var(--_v-orange);color:var(--_v-cream)}
.region.dv-deal-machine .clear{background:var(--_v-ink);color:var(--_v-yellow);border-radius:10px;text-transform:uppercase;font-style:italic;letter-spacing:.04em}
.region.dv-deal-machine .clear:hover{background:var(--_v-orange);color:var(--_v-cream)}
.region.dv-soft-clay{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border:1px solid var(--_v-clay-pale);border-radius:32px;padding:var(--_sp6);box-shadow:0 20px 40px color-mix(in srgb,var(--_v-clay) 22%,transparent)}
.region.dv-soft-clay .chip{background:linear-gradient(150deg,var(--_v-paper),var(--_v-clay-pale));border:1px solid var(--_v-clay-pale);border-radius:999px;color:var(--_v-clay-ink);box-shadow:inset 0 6px 12px color-mix(in srgb,var(--_v-cream) 62%,transparent),inset 0 -8px 14px color-mix(in srgb,var(--_v-clay) 16%,transparent),0 10px 20px color-mix(in srgb,var(--_v-clay) 18%,transparent)}
.region.dv-soft-clay .chip .g{color:var(--_v-clay);letter-spacing:.04em}
.region.dv-soft-clay .chip>span:first-child{color:var(--_v-clay)}
.region.dv-soft-clay .disc{background:var(--_v-clay-soft);color:var(--_v-clay-ink)}
.region.dv-soft-clay .chip:hover{border-color:var(--_v-clay-soft)}
.region.dv-soft-clay .chip:hover .disc{background:var(--_v-clay-ink);color:var(--_v-clay-bg)}
.region.dv-soft-clay .chip.unknown{background:var(--_v-clay-bg);border-color:var(--_v-clay-soft)}
.region.dv-soft-clay .chip.unknown .disc{background:transparent;border:1px dashed var(--_v-clay);color:var(--_v-clay)}
.region.dv-soft-clay .clear{background:var(--_v-clay-ink);color:var(--_v-clay-bg);border-radius:999px}
.region.dv-soft-clay .clear:hover{background:var(--_v-clay)}
@container bz-results (max-width:400px){.region.dv{padding:var(--_sp4)}.region.dv .chip{font-size:.875rem}.region.dv-soft-clay{padding:var(--_sp5)}.region.dv-rickshaw-art{padding-block-start:calc(var(--_sp6) + var(--_sp4))}}
@container bz-results (min-width:1024px){.region.dv{padding:var(--_sp6)}.region.dv-deal-machine{padding:var(--_sp5)}.region.dv-rickshaw-art{padding-block-start:calc(var(--_sp6) + var(--_sp6))}}
@media(prefers-reduced-motion:reduce){.region.dv .chip,.region.dv .clear{transition:none}.region.dv .chip:active,.region.dv .clear:active{transform:none}}
:host([motion="reduce"]) .region.dv .chip,:host([motion="reduce"]) .region.dv .clear{transition:none}
:host([motion="reduce"]) .region.dv .chip:active,:host([motion="reduce"]) .region.dv .clear:active{transform:none}
@media(forced-colors:active){.region.dv{background:Canvas;color:CanvasText;border-color:CanvasText;box-shadow:none}.region.dv::before{display:none}.region.dv .chip{background:ButtonFace;color:ButtonText;border:2px solid ButtonText;box-shadow:none}.region.dv .chip.unknown{background:Canvas;color:CanvasText;border:2px dashed CanvasText}.region.dv .disc{background:ButtonFace;color:ButtonText;border:1px solid ButtonText}.region.dv .chip .g,.region.dv .chip .v{color:ButtonText}.region.dv .clear{background:ButtonFace;color:ButtonText;border:1.5px solid ButtonBorder;box-shadow:none}.region.dv .chip:focus-visible,.region.dv .clear:focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
`;

class BzFilterChips extends HTMLElement {
  static get observedAttributes() { return ATTRS; }
  constructor() {
    super();
    const s = this;
    s.attachShadow({ mode: "open" });
    s._facetsProp = undefined; s._valueProp = undefined; s._strings = null;
    s._ffEl = null; s._built = false; s._nodes = new Map();
    s._pendingKey = null; s._pendingClear = false;
    s._announce = null; s._announceCleared = null; s._io = null;
    for (const p of [...ATTRS.map(camel), "strings"]) {
      if (Object.prototype.hasOwnProperty.call(s, p)) {
        const v = s[p]; delete s[p]; s[p] = v;
      }
    }
  }
  connectedCallback() {
    const s = this;
    if (!s._built) s._build();
    s._observe();
    s._render();
  }
  disconnectedCallback() {
    this._io?.disconnect();
    /* Applied state survives reconnect; nothing resets. */
  }
  attributeChangedCallback(name, oldV, newV) {
    const s = this;
    if (oldV === newV || !s._built) return;
    if (name === "facets") s._facetsProp = undefined;
    if (name === "value") s._valueProp = undefined;
    s._render();
  }
  /* Properties: camelCase for every attribute, pre-upgrade captured. */
  _getAttr(a) { return this.getAttribute(a); }
  _setAttr(a, v) {
    if (v === null || v === undefined || v === false) this.removeAttribute(a);
    else if (v === true) this.setAttribute(a, "");
    else this.setAttribute(a, String(v));
  }
  get facets() { return this._facets(); }
  set facets(v) { this._facetsProp = v; if (this._built) this._render(); }
  get value() { return clone(this._applied()); }
  set value(v) { this._valueProp = v; if (this._built) this._render(); }
  get currency() {
    const c = this._getAttr("currency");
    return c && /^[A-Z]{3}$/.test(c) ? c : "BDT";
  }
  set currency(v) { this._setAttr("currency", v); }
  get scopeId() { const v = this._getAttr("scope-id"); return isId(v) ? v : null; }
  set scopeId(v) { this._setAttr("scope-id", v); }
  get clearAll() { return this.hasAttribute("clear-all"); }
  set clearAll(v) { this._setAttr("clear-all", !!v); }
  get reserveSpace() { return this.hasAttribute("reserve-space"); }
  set reserveSpace(v) { this._setAttr("reserve-space", !!v); }
  get focusFallback() { return this._ffEl ?? this._getAttr("focus-fallback"); }
  set focusFallback(v) {
    if (v && typeof v === "object" && typeof v.focus === "function") {
      this._ffEl = v;
    } else { this._ffEl = null; this._setAttr("focus-fallback", v); }
  }
  get locale() { return this._getAttr("locale"); }
  set locale(v) { this._setAttr("locale", v); }
  get numerals() { return this._getAttr("numerals"); }
  set numerals(v) { this._setAttr("numerals", v); }
  get motion() { return this._getAttr("motion") === "reduce" ? "reduce" : "system"; }
  set motion(v) { this._setAttr("motion", v); }
  get theme() {
    const v = this._getAttr("theme");
    return ["light", "dark"].includes(v) ? v : "system";
  }
  set theme(v) { this._setAttr("theme", v); }
  get variant() { const v = this._getAttr("variant");
    return DESIGN_VARIANTS.includes(v) ? v : "default"; }
  set variant(v) { this._setAttr("variant", v); }
  get strings() { return this._strings; }
  set strings(v) {
    this._strings = v && typeof v === "object" ? v : null;
    if (this._built) this._render();
  }
  get activeCount() { return activeCountOf(this._applied()); }

  _facets() {
    const s = this;
    if (s._facetsProp !== undefined) return validFacets(s._facetsProp) ? s._facetsProp : null;
    const a = s.getAttribute("facets");
    if (a === null) return null;
    try { const f = JSON.parse(a); return validFacets(f) ? f : null; }
    catch { return null; }
  }
  _applied() {
    const s = this, facets = s._facets();
    if (s._valueProp !== undefined) return canonicalValue(facets, s._valueProp);
    const a = s.getAttribute("value");
    if (a === null) return {};
    try { return canonicalValue(facets, JSON.parse(a)); } catch { return {}; }
  }
  _loc() { return bzLocale(this); }
  _tpl(key) {
    const s = this;
    let tpl = s.getAttribute(key);
    if (typeof tpl !== "string" || !tpl) {
      const o = s._strings?.[key];
      const base = STRINGS.en[key] || key;
      if (typeof o === "string" && o) {
        const ph = (x) => [...x.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
        tpl = ph(o) === ph(base) ? o : base;
      } else if (s._loc() === "bn" && BN_REVIEWED) tpl = STRINGS.bn[key] || base;
      else tpl = base;
    }
    return tpl;
  }
  _t(key, vars = {}) {
    return this._tpl(key).replace(/\{(\w+)\}/g, (_, x) => vars[x] ?? "");
  }
  _cnt(n) { return bzCount(n, bzSys(this, "P", this._loc())); }
  _money(poisha) {
    const amt = bzMoney(poisha, bzSys(this, "M", this._loc()), false);
    return this.currency === "BDT" ? "\u09F3" + amt : this.currency + " " + amt;
  }
  _say(text) {
    const el = this.$.live;
    el.textContent = "";
    requestAnimationFrame(() => { el.textContent = text; });
  }
  _emit(name, detail) {
    return this.dispatchEvent(new CustomEvent(name,
      { bubbles: true, composed: true, cancelable: false, detail }));
  }
  /* Chip descriptors in schema group order, then schema value order;
     unknown ids last, in value order. Each carries its own removal. */
  _chips() {
    const s = this, facets = s._facets(), value = s._applied(), out = [];
    const seen = new Map();
    const push = (c) => {
      const base = c.groupId + "\u0000" + (c.valueId ?? c.kind);
      const n = seen.get(base) || 0;
      seen.set(base, n + 1);
      c.key = base + "\u0000" + n;
      c.occurrence = n;
      out.push(c);
    };
    const unknownText = (id) => s._t("label-chip-unknown", { id: String(id) });
    for (const g of facets || []) {
      const v = value[g.id];
      if (v === undefined) continue;
      if (g.kind === "multi") {
        for (const id of v) {
          const def = g.values.find((x) => x.id === id);
          push({ groupId: g.id, valueId: id, kind: "multi",
            groupText: g.label, unknown: !def,
            valueText: def ? def.label : unknownText(id) });
        }
      } else if (g.kind === "toggle") {
        push({ groupId: g.id, valueId: g.values[0].id, kind: "toggle",
          groupText: g.label, unknown: false, valueText: g.values[0].label });
      } else if (g.kind === "price") {
        if (v.presetId) {
          const def = g.presets.find((x) => x.id === v.presetId);
          push({ groupId: g.id, valueId: v.presetId, kind: "price",
            groupText: g.label, unknown: !def,
            valueText: def ? def.label : unknownText(v.presetId) });
        } else {
          const min = v.minPricePoisha, max = v.maxPricePoisha;
          const text = min != null && max != null
            ? s._t("label-price-range", { min: s._money(min), max: s._money(max) })
            : min != null ? s._t("label-price-from", { min: s._money(min) })
            : s._t("label-price-up-to", { max: s._money(max) });
          push({ groupId: g.id, valueId: null, kind: "price",
            groupText: g.label, unknown: false, valueText: text });
        }
      } else {
        const def = g.values.find((x) => x.id === v);
        push({ groupId: g.id, valueId: v, kind: g.kind,
          groupText: g.label, unknown: !def,
          valueText: def ? def.label : unknownText(v) });
      }
    }
    const known = new Set((facets || []).map((g) => g.id));
    for (const gid of Object.keys(value)) {
      if (known.has(gid)) continue;
      const v = value[gid];
      if (Array.isArray(v)) {
        v.forEach((entry, arrayIndex) => {
          push({ groupId: gid, arrayIndex,
            valueId: typeof entry === "string" ? entry : null,
            kind: "unknown", groupText: gid, unknown: true,
            valueText: unknownText(typeof entry === "string" ? entry : gid) });
        });
      } else {
        push({ groupId: gid,
          valueId: typeof v === "string" ? v : null,
          kind: "unknown", groupText: gid, unknown: true,
          valueText: unknownText(typeof v === "string" ? v : gid) });
      }
    }
    return out;
  }
  _nextWithout(chip, value) {
    const next = clone(value);
    const v = next[chip.groupId];
    if (Array.isArray(v) && chip.arrayIndex !== undefined) {
      const kept = v.filter((_, i) => i !== chip.arrayIndex);
      if (kept.length) next[chip.groupId] = kept;
      else delete next[chip.groupId];
    } else if (Array.isArray(v)) {
      let seen = -1;
      const kept = v.filter((entry) => {
        if (entry !== chip.valueId) return true;
        seen += 1;
        return seen !== chip.occurrence;
      });
      if (kept.length) next[chip.groupId] = kept;
      else delete next[chip.groupId];
    } else delete next[chip.groupId];
    return next;
  }
  _build() {
    const s = this;
    s._built = true;
    s.shadowRoot.innerHTML = `<style>${CSS}</style>
<div class="region" part="region" data-region data-variant="default" hidden>
  <ul class="row" part="list" data-row>
    <li class="sentinel" aria-hidden="true" data-sentinel="start"></li>
    <li data-clear-li hidden><button type="button" class="clear" part="clear-all" data-clear></button></li>
    <li class="sentinel" aria-hidden="true" data-sentinel="end"></li>
  </ul>
</div>
<p class="vh" role="status" aria-live="polite" data-live></p>`;
    const q = (sel) => s.shadowRoot.querySelector(sel);
    s.$ = { region: q("[data-region]"), row: q("[data-row]"),
      clearLi: q("[data-clear-li]"), clear: q("[data-clear]"),
      live: q("[data-live]"),
      sentinels: [...s.shadowRoot.querySelectorAll("[data-sentinel]")] };
    const root = s.shadowRoot;
    root.addEventListener("click", (e) => s._onClick(e));
    root.addEventListener("keydown", (e) => s._onKeydown(e));
  }
  _observe() {
    const s = this;
    if (typeof IntersectionObserver !== "function") return;
    if (!s._io) {
      s._io = new IntersectionObserver((entries) => {
        for (const e of entries) {
          const edge = e.target.dataset.sentinel;
          s.$.row.toggleAttribute("data-fade-" + edge, !e.isIntersecting);
        }
      }, { root: s.$.row, threshold: 0 });
    }
    for (const el of s.$.sentinels) s._io.observe(el);
  }
  _chipNode(chip) {
    const s = this;
    const name = s._t("label-chip-remove",
      { group: chip.groupText, value: chip.valueText });
    let li = s._nodes.get(chip.key);
    if (!li) {
      li = document.createElement("li");
      li.innerHTML = `<button type="button" class="chip" part="chip" aria-label="${esc(name)}">
        <span part="chip-check">${icon("check", 16)}</span>
        <span class="lab" part="chip-label"></span>
        <span class="disc" part="chip-remove" aria-hidden="true">${icon("close", 12)}</span>
      </button>`;
      li.querySelector("button").dataset.key = chip.key;
      s._nodes.set(chip.key, li);
    }
    const btn = li.querySelector("button");
    btn.classList.toggle("unknown", !!chip.unknown);
    const visible = s._t("label-chip",
      { group: chip.groupText, value: chip.valueText });
    btn.setAttribute("aria-label", name);
    btn.title = visible;
    if (s._pendingKey === chip.key) btn.setAttribute("aria-disabled", "true");
    else btn.removeAttribute("aria-disabled");
    /* Group weight 600, value weight 700, bidi-isolated value; the
       template words around the placeholders stay whole. */
    const tpl = s._tpl("label-chip");
    const lab = btn.querySelector(".lab");
    const parts = tpl.split(/(\{group\}|\{value\})/g);
    lab.innerHTML = parts.map((p) => p === "{group}"
      ? `<span class="g">${esc(chip.groupText)}</span>`
      : p === "{value}" ? `<span class="v">${esc(chip.valueText)}</span>`
      : esc(p)).join("");
    return li;
  }
  _render() {
    const s = this;
    if (!s._built) return;
    const dv = s.variant === "default" ? null : s.variant;
    s.$.region.dataset.variant = dv ?? "default";
    s.$.region.classList.toggle("dv", !!dv);
    for (const d of DESIGN_VARIANTS) s.$.region.classList.toggle("dv-" + d, d === dv);
    const chips = s._chips();
    const loc = s._loc();
    const hostStrings = (s._strings && Object.keys(s._strings).length) ||
      LABEL_KEYS.some((k) => s.hasAttribute(k));
    s.$.region.lang = loc === "bn" && (BN_REVIEWED || hostStrings) ? "bn" : "en";
    /* Focus identity: remember a focused chip before patching. */
    const active = s.shadowRoot.activeElement;
    const focusKey = active?.dataset?.key || null;
    const focusIndex = focusKey
      ? [...s.$.row.querySelectorAll("button[data-key]")]
          .findIndex((b) => b.dataset.key === focusKey) : -1;
    const hadFocus = !!focusKey || active === s.$.clear;
    /* Patch in place by key; surviving chips keep node and focus. */
    const wanted = new Set(chips.map((c) => c.key));
    for (const [key, li] of [...s._nodes]) {
      if (!wanted.has(key)) { li.remove(); s._nodes.delete(key); }
    }
    let anchor = s.$.sentinels[0];
    for (const chip of chips) {
      const li = s._chipNode(chip);
      if (anchor.nextElementSibling !== li) anchor.after(li);
      anchor = li;
    }
    const showClear = s.clearAll && chips.length > 0;
    s.$.clearLi.hidden = !showClear;
    if (showClear) {
      s.$.clear.textContent = s._t("label-clear-all",
        { count: s._cnt(chips.length) });
      if (s._pendingClear) s.$.clear.setAttribute("aria-disabled", "true");
      else s.$.clear.removeAttribute("aria-disabled");
      if (anchor.nextElementSibling !== s.$.clearLi) anchor.after(s.$.clearLi);
    }
    const empty = chips.length === 0;
    s.$.region.hidden = empty && !s.reserveSpace;
    s.$.region.classList.toggle("reserve", empty && s.reserveSpace);
    s.$.row.hidden = empty;
    if (empty) {
      s.$.region.removeAttribute("role");
      s.$.region.removeAttribute("aria-label");
      s.$.region.setAttribute("aria-hidden", "true");
    } else {
      s.$.region.setAttribute("role", "region");
      s.$.region.setAttribute("aria-label", s._t("label-chips-region"));
      s.$.region.removeAttribute("aria-hidden");
    }
    /* A patch that moved the focused node can drop focus in some
       engines; restore it to the surviving chip or clear-all. */
    if (hadFocus && !s.shadowRoot.activeElement) {
      if (focusKey && wanted.has(focusKey)) {
        s._nodes.get(focusKey)?.querySelector("button")?.focus();
      } else if (!focusKey && showClear) s.$.clear.focus();
    }
    /* Removal echo landed: announce exact remaining count and move
       focus next, else previous, else clear-all, else fallback. */
    if (s._announce && !wanted.has(s._announce.key)) {
      const a = s._announce;
      s._announce = null;
      s._pendingKey = null;
      s._say(s._t("label-chip-removed", { group: a.group, value: a.value,
        count: s._cnt(chips.length) }));
    }
    if (s._announceCleared !== null && empty) {
      const n = s._announceCleared;
      s._announceCleared = null;
      s._pendingClear = false;
      s._say(s._t("label-cleared", { count: s._cnt(n) }));
    }
    if (hadFocus && focusKey && !wanted.has(focusKey)) {
      const target = chips[Math.min(focusIndex, chips.length - 1)];
      if (target) s._nodes.get(target.key)?.querySelector("button")?.focus();
      else if (showClear) s.$.clear.focus();
      else s._focusFallback();
    } else if (hadFocus && !focusKey && empty) {
      s._focusFallback();
    }
  }
  _focusFallback() {
    const s = this;
    let el = s._ffEl;
    if (!el) {
      const sel = s.getAttribute("focus-fallback");
      if (sel) {
        try { el = document.querySelector(sel); } catch { el = null; }
      }
    }
    if (el && el.isConnected && typeof el.focus === "function") { el.focus(); return; }
    if (!s.hasAttribute("tabindex")) s.setAttribute("tabindex", "-1");
    s.focus();
  }
  _remove(chip) {
    const s = this;
    if (s._pendingKey || s._pendingClear) return;
    const previous = s._applied();
    const next = s._nextWithout(chip, previous);
    if (eq(next, previous)) return;
    s._pendingKey = chip.key;
    s._announce = { key: chip.key, group: chip.groupText, value: chip.valueText };
    s._render();
    s._emit("bz-filter-remove", { scopeId: s.scopeId,
      groupId: chip.groupId, valueId: chip.valueId,
      value: clone(next), previousValue: clone(previous),
      source: "chip-remove" });
    /* No echo during dispatch: chip re-enables in place and no
       removal is announced, because none happened. */
    s._announce = null; s._pendingKey = null;
    s._render();
  }
  _clearAll() {
    const s = this;
    if (s._pendingKey || s._pendingClear) return;
    const previous = s._applied();
    if (!Object.keys(previous).length) return;
    s._pendingClear = true;
    s._announceCleared = s._chips().length;
    s._render();
    s._emit("bz-filter-change", { scopeId: s.scopeId, value: {},
      previousValue: clone(previous), source: "clear-all",
      currency: s.currency });
    s._announceCleared = null; s._pendingClear = false;
    s._render();
  }
  _onClick(e) {
    const s = this;
    if (e.target.closest("[data-clear]")) { s._clearAll(); return; }
    const btn = e.target.closest("button[data-key]");
    if (!btn || btn.getAttribute("aria-disabled") === "true") return;
    const chip = s._chips().find((c) => c.key === btn.dataset.key);
    if (chip) s._remove(chip);
  }
  _onKeydown(e) {
    const s = this;
    const btn = e.target.closest?.("button[data-key]");
    if (!btn) return;
    const chips = s._chips();
    const i = chips.findIndex((c) => c.key === btn.dataset.key);
    if (i < 0) return;
    const focusAt = (j) => {
      const c = chips[Math.max(0, Math.min(j, chips.length - 1))];
      if (c) s._nodes.get(c.key)?.querySelector("button")?.focus();
    };
    if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      if (btn.getAttribute("aria-disabled") !== "true") s._remove(chips[i]);
    } else if (e.key === "Home") { e.preventDefault(); focusAt(0); }
    else if (e.key === "End") { e.preventDefault(); focusAt(chips.length - 1); }
    else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const rtl = getComputedStyle(s.$.row).direction === "rtl";
      const forward = rtl ? e.key === "ArrowLeft" : e.key === "ArrowRight";
      focusAt(i + (forward ? 1 : -1));
    }
  }
}
for (const key of LABEL_KEYS) {
  Object.defineProperty(BzFilterChips.prototype, camel(key), {
    get() { return this.getAttribute(key); },
    set(v) { this._setAttr(key, v); },
    configurable: true, enumerable: true,
  });
}
if (!customElements.get("bz-filter-chips")) {
  customElements.define("bz-filter-chips", BzFilterChips);
}
export { BzFilterChips };
