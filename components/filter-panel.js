/**
 * bz-filter-panel — one facet engine, two presentations.
 * presentation="inline": desktop sidebar, immediate apply, controlled
 * applied state (host echoes `value`; no echo reverts the control).
 * presentation="sheet": same facet tree in a native dialog, draft-and-
 * apply; non-apply close discards and emits bz-filter-discard.
 * Host owns facets schema, applied value, result count (host-fed with
 * result-count-seq token; zero stays enabled), routing and URL.
 * No data defaults: absent/invalid facets render the empty state. variant: loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay; absent/unknown=default.
 * Money is integer poisha; empty price bound is open (null), never 0.
 * Zero emoji; custom inline SVG icons by key; single file, no imports.
 * Bangla strings are unreviewed drafts (audit B-01): they never render
 * until speaker review; bn locale shows labelled English fallback with
 * lang="en" unless the host supplies reviewed `strings`/label attrs.
 * Events (literal, bubbles+composed): bz-filter-change,
 * bz-filter-draft-change, bz-filter-discard, bz-filter-close
 * (cancelable for programmatic close only), bz-filter-retry.
 * bz-filter-open is the toolbar intent (event manifest); panel does
 * not re-emit it. Payload discriminator is `source`, identity
 * `scopeId` first (event manifest 4.2/4.4, audit V-03).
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
/* Exact icon bodies from the delivered icon specs (24 grid, 1.8
   stroke). Host facet values may name a cat- key; nine cat bodies are
   embedded, other/unknown keys fall back to generic beside the label. */
const ICONS = Object.freeze({
  close: '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
  "chevron-down": '<path d="M6 9.5l6 6 6-6"/>',
  check: '<path d="M4 12.8l5.2 5.2L20 6.8"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.4 15.4L20.5 20.5"/>',
  star: '<path d="M12 3.4l2.2 6 6.3.2-5 3.8 1.7 6.1L12 16l-5.2 3.5 1.7-6.1-5-3.8 6.3-.2Z"/>',
  "star-fill": '<path fill="currentColor" d="M12 3.4l2.2 6 6.3.2-5 3.8 1.7 6.1L12 16l-5.2 3.5 1.7-6.1-5-3.8 6.3-.2Z"/>',
  "error-cross": '<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
  "warning-triangle": '<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
  "info-circle": '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
  "spinner-arc": '<path d="M12 4.4A7.6 7.6 0 1 1 4.4 12"/>',
  generic: '<path d="M7.5 3.9h9a3.6 3.6 0 0 1 3.6 3.6v9a3.6 3.6 0 0 1-3.6 3.6h-9a3.6 3.6 0 0 1-3.6-3.6v-9a3.6 3.6 0 0 1 3.6-3.6Z" stroke-dasharray="3.4 2.6"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
  "cat-phone": '<path d="M8.5 3h7a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3h-7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z"/><path d="M10.5 6.6h3"/><path d="M10.4 17.4h3.2"/>',
  "cat-fashion": '<path d="M9.2 4.2L3.8 7.2l2 3.8L8 9.8v10h8v-10l2.2 1.2 2-3.8-5.4-3Q12 6.8 9.2 4.2Z"/>',
  "cat-home-living": '<path d="M7.6 4h8.8l2.4 7H5.2Z"/><path d="M12 11v9.2"/><path d="M8 20.2h8"/>',
  "cat-beauty": '<path d="M9.2 11.2V6.8L14.8 4.6v6.6"/><path d="M9.6 11.2h4.8a1.8 1.8 0 0 1 1.8 1.8v5.4a1.8 1.8 0 0 1-1.8 1.8H9.6a1.8 1.8 0 0 1-1.8-1.8V13a1.8 1.8 0 0 1 1.8-1.8Z"/><path d="M7.8 15.6h8.4"/>',
  "cat-grocery": '<path d="M12 8.4C10.8 6.8 8.8 6.2 7 7 4.9 7.9 4 10.6 4.7 13.8c.7 3.1 2.7 6.4 4.7 6.4 1 0 1.5-.5 2.6-.5s1.6.5 2.6.5c2 0 4-3.3 4.7-6.4.7-3.2-.2-5.9-2.3-6.8-1.8-.8-3.8-.2-5 1.4Z"/><path d="M12 8.4c0-1.8.6-3.2 1.8-4.2"/>',
  "cat-electronics": '<path d="M5.9 14.8V10.6a6.1 6.1 0 0 1 12.2 0v4"/><rect x="3.4" y="13" width="5" height="7" rx="2.5"/><rect x="15.6" y="13" width="5" height="7" rx="2.5"/>',
  "cat-computer": '<path d="M7 4.6h10a2 2 0 0 1 2 2v9.2H5V6.6a2 2 0 0 1 2-2Z"/><path d="M5 15.8L3.6 19.6h16.8L19 15.8"/>',
  "cat-appliance": '<path d="M7 4h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z"/><circle cx="12" cy="13" r="3.8"/><path d="M7.2 7.2h2.8"/>',
  "cat-furniture": '<path d="M7.2 14.6V6.4A2.4 2.4 0 0 1 9.6 4h4.8a2.4 2.4 0 0 1 2.4 2.4v8.2"/><path d="M12 4v10.6"/><path d="M5.2 14.6h13.6l-1 2.6H6.2Z"/><path d="M7 17.2v3M17 17.2v3"/>',
});
const icon = (k, s) => `<svg class="ic${k === "star-fill" ? " starfill" : ""}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[k] || ICONS.generic}</svg>`;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const clone = (v) => JSON.parse(JSON.stringify(v ?? {}));
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/* bz-strings:begin */
const STRINGS = {
  en: {
    "label-heading": "Filters", "label-sheet-title": "Filters ({count})",
    "label-active-count": "{count} active", "label-close": "Close filters",
    "label-clear-all": "Clear all ({count})", "label-apply": "Show results",
    "label-apply-count": "Show {count} results",
    "label-apply-zero": "Show results (none match)",
    "label-apply-pending": "Counting results",
    "label-count-unavailable": "Result count is unavailable right now. You can still apply these filters.",
    "label-show-more": "Show {count} more", "label-show-less": "Show less",
    "label-search-facet": "Search {group}", "label-clear-search": "Clear {group} search",
    "label-search-no-match": "No options match {query}.",
    "label-option-count": "{label}, {count} results",
    "label-group-selected": "{group}, {count} selected",
    "label-price-min": "Minimum", "label-price-max": "Maximum",
    "label-price-bounds": "Prices from {min} to {max}. Leave a field empty for no limit.",
    "label-price-error-range": "Minimum {min} is more than maximum {max}. Fix the amounts to continue.",
    "label-price-error-invalid": "Enter amounts using digits only, or leave a field empty for no limit.",
    "label-loading": "Loading filters",
    "label-empty": "No filters are available here.",
    "label-error-heading": "Filters could not be loaded",
    "label-error-body": "Check your connection and try again. Applied filters stay as they are.",
    "label-retry": "Try again",
    "label-discarded": "Filter changes discarded. {count} filters stay applied.",
    "label-draft-cleared": "All filter choices cleared.",
    "label-pending-apply": "Apply filter changes",
    "label-pending-discard": "Discard changes",
    "label-zero-reason": "No results with the other filters",
  },
  /* Draft Bangla, speaker review required; never renders while
     BN_REVIEWED is false (labelled English fallback instead). */
  bn: {
    "label-heading": "ফিল্টার", "label-sheet-title": "ফিল্টার ({count})",
    "label-active-count": "{count}টি চালু", "label-close": "ফিল্টার বন্ধ করুন",
    "label-clear-all": "সব মুছুন ({count})", "label-apply": "ফলাফল দেখুন",
    "label-apply-count": "{count}টি ফলাফল দেখুন",
    "label-apply-zero": "ফলাফল দেখুন (কিছু মেলেনি)",
    "label-apply-pending": "ফলাফল গোনা হচ্ছে",
    "label-count-unavailable": "এখন ফলাফলের সংখ্যা পাওয়া যাচ্ছে না। তবু ফিল্টার প্রয়োগ করা যাবে।",
    "label-show-more": "আরও {count}টি দেখুন", "label-show-less": "কম দেখুন",
    "label-search-facet": "{group} খুঁজুন", "label-clear-search": "{group} খোঁজা মুছুন",
    "label-search-no-match": "{query} এর সঙ্গে কিছু মেলেনি।",
    "label-option-count": "{label}, {count}টি ফলাফল",
    "label-group-selected": "{group}, {count}টি বাছাই করা",
    "label-price-min": "সর্বনিম্ন", "label-price-max": "সর্বোচ্চ",
    "label-price-bounds": "দাম {min} থেকে {max}। সীমা না চাইলে ঘর খালি রাখুন।",
    "label-price-error-range": "সর্বনিম্ন {min}, সর্বোচ্চ {max} এর বেশি। পরিমাণ ঠিক করুন।",
    "label-price-error-invalid": "শুধু সংখ্যা লিখুন, অথবা সীমা না চাইলে ঘর খালি রাখুন।",
    "label-loading": "ফিল্টার লোড হচ্ছে",
    "label-empty": "এখানে কোনো ফিল্টার নেই।",
    "label-error-heading": "ফিল্টার লোড করা যায়নি",
    "label-error-body": "সংযোগ দেখে আবার চেষ্টা করুন। প্রয়োগ করা ফিল্টার আগের মতোই আছে।",
    "label-retry": "আবার চেষ্টা করুন",
    "label-discarded": "ফিল্টারের পরিবর্তন বাতিল হয়েছে। {count}টি ফিল্টার প্রয়োগ আছে।",
    "label-draft-cleared": "সব ফিল্টার বাছাই মুছে গেছে।",
    "label-pending-apply": "ফিল্টারের পরিবর্তন প্রয়োগ করুন",
    "label-pending-discard": "পরিবর্তন বাতিল করুন",
    "label-zero-reason": "অন্য ফিল্টারের সঙ্গে কোনো ফলাফল নেই",
  },
};
const BN_REVIEWED = false;
/* bz-strings:end */
const LABEL_KEYS = Object.keys(STRINGS.en);
const ATTRS = [
  "presentation", "sheet-variant", "variant", "open", "facets",
  "value", "currency", "scope-id", "result-count",
  "result-count-state", "result-count-seq", "disabled", "disabled-reason",
  "loading", "error", "heading-level", "locale",
  "numerals", "motion", "theme", "label-heading",
  "label-active-count", "label-clear-all", "label-apply-count", "label-apply-zero",
  "label-apply-pending", "label-count-unavailable", "label-show-more", "label-search-facet",
  "label-search-no-match", "label-option-count", "label-group-selected", "label-price-min",
  "label-price-bounds", "label-price-error-range", "label-price-error-invalid", "label-loading",
  "label-empty", "label-error-heading", "label-error-body", "label-retry",
  "label-discarded", "label-draft-cleared", "label-pending-apply", "label-pending-discard",
  "label-zero-reason",
  "label-sheet-title", "label-close", "label-apply", "label-show-less", "label-clear-search", "label-price-max",
];
const BOOLS = new Set(["open", "disabled", "loading"]);
const camel = (a) => a.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const KINDS = ["multi", "single", "toggle", "rating", "price"];
const DESIGN_VARIANTS = ["loud-bazaar", "premium-river", "neo-brutal",
  "rickshaw-art", "swiss-grid", "night-market", "deal-machine", "soft-clay"];
const isId = (v) => typeof v === "string" && v !== "" && !/\s/.test(v) && v.length <= 128;
const isCount = (v) => v === null || v === undefined ||
  (Number.isSafeInteger(v) && v >= 0);
const isPoisha = (v) => v === null || (Number.isSafeInteger(v) && v >= 0);

/* Schema validation: any defect makes the whole schema invalid and the
   empty/unavailable state renders; never a partial tree, never defaults. */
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
/* Canonical applied value: empty groups omitted, multi in schema order,
   unknown group entries preserved verbatim (shared-link drift stays
   clearable by chips/host; panel never silently drops them). */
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
      else if (isPoisha(v.minPricePoisha ?? null) && isPoisha(v.maxPricePoisha ?? null) &&
          !(v.minPricePoisha == null && v.maxPricePoisha == null)) {
        out[g.id] = { minPricePoisha: v.minPricePoisha ?? null,
                      maxPricePoisha: v.maxPricePoisha ?? null };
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
function groupCountOf(g, value) {
  const v = value?.[g.id];
  if (v === undefined) return 0;
  return Array.isArray(v) ? v.length : 1;
}
/* Search folding: Bangla/Banglish convenience only; displayed labels
   never change. Folds digits, case, diacritics, zero-width marks and a
   small Bangla-to-Latin letter map so transliteration variants match. */
const BN_LATIN = { "অ": "o", "আ": "a", "ই": "i", "ঈ": "i", "উ": "u", "ঊ": "u",
  "এ": "e", "ঐ": "oi", "ও": "o", "ঔ": "ou", "ক": "k", "খ": "kh", "গ": "g",
  "ঘ": "gh", "ঙ": "ng", "চ": "ch", "ছ": "chh", "জ": "j", "ঝ": "jh", "ঞ": "n",
  "ট": "t", "ঠ": "th", "ড": "d", "ঢ": "dh", "ণ": "n", "ত": "t", "থ": "th",
  "দ": "d", "ধ": "dh", "ন": "n", "প": "p", "ফ": "ph", "ব": "b", "ভ": "bh",
  "ম": "m", "য": "y", "র": "r", "ল": "l", "শ": "sh", "ষ": "sh", "স": "s",
  "হ": "h", "ড়": "r", "ঢ়": "rh", "য়": "y", "া": "a", "ি": "i", "ী": "i",
  "ু": "u", "ূ": "u", "ে": "e", "ৈ": "oi", "ো": "o", "ৌ": "ou", "ং": "ng",
  "ঃ": "h", "ঁ": "", "্": "" };
function foldSearch(s) {
  return bzFold(String(s ?? "")).toLowerCase()
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/[\u0980-\u09FF]/g, (c) => BN_LATIN[c] ?? c)
    .normalize("NFD").replace(/[\u0300-\u036F]/g, "")
    .replace(/[^a-z0-9\u0980-\u09FF]+/g, " ").trim();
}
/* URL grammar (pure helpers; host owns history). Draft never serialises. */
export function serializeFilters(value, facets) {
  const v = canonicalValue(facets, value), parts = [];
  for (const g of facets || []) {
    const e = v[g.id];
    if (e === undefined) continue;
    const key = "f." + encodeURIComponent(g.id);
    if (g.kind === "multi") parts.push(key + "=" + e.map(encodeURIComponent).join(","));
    else if (g.kind === "toggle") parts.push(key + "=1");
    else if (g.kind === "price") {
      parts.push(key + "=" + (e.presetId
        ? "preset:" + encodeURIComponent(e.presetId)
        : (e.minPricePoisha ?? "") + "-" + (e.maxPricePoisha ?? "")));
    } else parts.push(key + "=" + encodeURIComponent(e));
  }
  return parts.join("&");
}
export function parseFilters(search, facets) {
  const value = {}, unknown = [], byId = new Map((facets || []).map((g) => [g.id, g]));
  const q = String(search ?? "").replace(/^\?/, "");
  for (const pair of q.split("&")) {
    if (!pair) continue;
    const i = pair.indexOf("=");
    if (i < 0) continue;
    const rawKey = decodeURIComponent(pair.slice(0, i));
    const rawVal = pair.slice(i + 1);
    if (!rawKey.startsWith("f.")) continue;
    const gid = rawKey.slice(2), g = byId.get(gid);
    if (!g) { unknown.push({ groupId: gid, valueId: decodeURIComponent(rawVal) }); continue; }
    if (g.kind === "multi") {
      const ids = rawVal.split(",").map(decodeURIComponent).filter(Boolean);
      const ok = ids.filter((id) => g.values.some((x) => x.id === id));
      for (const id of ids) if (!ok.includes(id)) unknown.push({ groupId: gid, valueId: id });
      if (ok.length) value[gid] = g.values.map((x) => x.id).filter((id) => ok.includes(id));
    } else if (g.kind === "toggle") {
      if (rawVal === "1") value[gid] = true;
      else unknown.push({ groupId: gid, valueId: decodeURIComponent(rawVal) });
    } else if (g.kind === "price") {
      const dec = decodeURIComponent(rawVal);
      if (dec.startsWith("preset:")) {
        const pid = dec.slice(7);
        if (g.presets.some((p) => p.id === pid)) value[gid] = { presetId: pid };
        else unknown.push({ groupId: gid, valueId: pid });
      } else {
        const m = /^(\d*)-(\d*)$/.exec(dec);
        if (m && (m[1] || m[2])) {
          value[gid] = { minPricePoisha: m[1] ? Number(m[1]) : null,
                         maxPricePoisha: m[2] ? Number(m[2]) : null };
        } else unknown.push({ groupId: gid, valueId: dec });
      }
    } else {
      const id = decodeURIComponent(rawVal);
      if (g.values.some((x) => x.id === id)) value[gid] = id;
      else unknown.push({ groupId: gid, valueId: id });
    }
  }
  return { value, unknown };
}
/* Alias block (R-02 applied form): private aliases with light-dark()
   fallbacks carrying canonical seat-85 values. Raw hex lives only here.
   Known limit: explicit theme does not override host-set --bz-* tokens
   on ancestors. */
const CSS = `:host{color-scheme:light;display:block;
--_surface:var(--bz-surface,light-dark(#FFFDF7,#1E1C1A));
--_muted:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));
--_inset:var(--bz-surface-inset,light-dark(#EAE0C9,#0F0E0C));
--_overlay:var(--bz-surface-overlay,light-dark(#FFFFFF,#373431));
--_text:var(--bz-text,light-dark(#1D2A23,#F7ECDE));
--_text-muted:var(--bz-text-muted,light-dark(#4C5A50,#CDBFAC));
--_border:var(--bz-border,light-dark(#D9CFB8,#4B463F));
--_border-strong:var(--bz-border-strong,light-dark(#776F5C,#958A7A));
--_primary:var(--bz-primary,light-dark(#09555B,#1DA3C2));
--_primary-hover:var(--bz-primary-hover,light-dark(#074A50,#2CBADA));
--_on-primary:var(--bz-on-primary,light-dark(#FFFFFF,#04262B));
--_primary-soft:var(--bz-primary-soft,light-dark(#DCEEE9,#1E3438));
--_primary-text:var(--bz-primary-text,light-dark(#06444A,#41CBEB));
--_danger:var(--bz-danger,light-dark(#B3261E,#ED412B));
--_danger-text:var(--bz-danger-text,light-dark(#9C1F18,#FF8E80));
--_danger-tint:var(--bz-danger-tint,light-dark(#F9E3DE,#4E251E));
--_warning-text:var(--bz-warning-text,light-dark(#7A4703,#FFBD54));
--_warning-tint:var(--bz-warning-tint,light-dark(#F6E7C8,#3B2E19));
--_accent:var(--bz-accent,light-dark(#F0A202,#FFC31F));
--_star-stroke:var(--bz-star-stroke,light-dark(#8A5A00,#BC770F));
--_focus-inner:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));
--_focus-ring:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));
--_scrim:var(--bz-scrim,light-dark(rgb(23 32 27/.56),rgb(5 4 3/.76)));
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;
--_d1:var(--bz-duration-1,120ms);--_d2:var(--bz-duration-2,180ms);
--_d3:var(--bz-duration-3,240ms);--_d4:var(--bz-duration-4,300ms);
--_ease-enter:var(--bz-ease-enter,cubic-bezier(0.2, 0, 0, 1));
--_ease-exit:var(--bz-ease-exit,cubic-bezier(0.4, 0, 1, 1));
--_ease-std:var(--bz-ease-standard,cubic-bezier(.4,0,.2,1));
--_shadow:var(--bz-shadow-4,0 8px 16px rgb(23 32 28/.1),0 24px 64px rgb(23 32 28/.2));
--_sp1:var(--bz-space-1,0.125rem);--_sp2:var(--bz-space-2,0.25rem);--_sp3:var(--bz-space-3,0.375rem);
--_sp4:var(--bz-space-4,0.5rem);--_sp5:var(--bz-space-5,0.75rem);--_sp6:var(--bz-space-6,1rem);
--_sp7:var(--bz-space-7,1.25rem);--_sp8:var(--bz-space-8,1.5rem);
--_r-xs:var(--bz-radius-xs,4px);--_r-sm:var(--bz-radius-sm,8px);--_r-md:var(--bz-radius-md,12px);
--_r-lg:var(--bz-radius-lg,16px);--_r-sheet:var(--bz-radius-sheet,24px);
--_chpri:var(--bz-control-h-primary,max(44px, 3.5rem));
--_period-spinner:var(--bz-period-spinner,900ms);--_period-shimmer:var(--bz-period-shimmer,1400ms);--_dir:1;
font-family:var(--_font);color:var(--_text)}
@media(prefers-color-scheme:dark){:host{color-scheme:dark;--_shadow:none}}
:host([theme="dark"]){color-scheme:dark;--_shadow:none}
:host([theme="light"]){color-scheme:light}
:host(:dir(rtl)){--_dir:-1}
*{box-sizing:border-box}[hidden]{display:none!important}
[data-tree-host]{container-type:inline-size;container-name:bz-panel}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0}
:focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.vh{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.ic{flex:none}.starfill path{fill:var(--_accent);stroke:var(--_star-stroke)}
/* Inline sidebar */
.panel{background:var(--_surface);border:1px solid var(--_border);border-radius:var(--_r-lg);padding:var(--_sp6)}
.ihead{display:flex;align-items:center;gap:var(--_sp4);min-block-size:48px}
.ihead .ttl{flex:1;min-inline-size:0;margin:0;font-size:1.0625rem;line-height:1.4;font-weight:700}
.active-line{margin:0 0 var(--_sp2);font-size:0.8125rem;line-height:1.5;color:var(--_text-muted);font-variant-numeric:tabular-nums}
.clear{min-block-size:44px;padding-inline:var(--_sp4);font-size:0.875rem;line-height:1.45;font-weight:600;color:var(--_primary-text);border-radius:var(--_r-md)}
.clear:hover,.clear:focus-visible{text-decoration:underline;outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.reason-line{margin:var(--_sp2) 0 var(--_sp4);font-size:0.8125rem;line-height:1.5;color:var(--_text-muted)}
.pending{position:sticky;inset-block-end:0;display:flex;flex-wrap:wrap;gap:var(--_sp4);align-items:center;background:var(--_overlay);border-block-start:1px solid var(--_border);padding:var(--_sp5);margin:var(--_sp5) calc(-1*var(--_sp6)) calc(-1*var(--_sp6));border-end-start-radius:var(--_r-lg);border-end-end-radius:var(--_r-lg)}
.pending .apply{flex:1;min-block-size:48px}
/* Sheet dialog */
dialog{position:fixed;inset-block-end:0;inset-block-start:auto;inset-inline:0;margin:0 auto;
inline-size:100%;max-inline-size:100%;block-size:min(92dvh,calc(100dvh - env(safe-area-inset-top) - 24px));
max-block-size:none;padding:0;border:0;background:var(--_overlay);color:var(--_text);
font-family:var(--_font);border-start-start-radius:var(--_r-sheet);
border-start-end-radius:var(--_r-sheet);box-shadow:var(--_shadow);
transform:translateY(100%);transition:transform var(--_d3) var(--_ease-exit)}
dialog.on{transform:none;transition-duration:var(--_d4);transition-timing-function:var(--_ease-enter)}
dialog::backdrop{background:var(--_scrim);opacity:0;transition:opacity var(--_d3)}
dialog.on::backdrop{opacity:1}
dialog[data-variant="overlay"]{inset-block:0;margin:auto;max-inline-size:560px;
block-size:auto;max-block-size:calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 48px);
border-radius:var(--_r-lg);transform:translateY(12px);opacity:0;
transition:transform var(--_d3) var(--_ease-exit),opacity var(--_d3)}
dialog[data-variant="overlay"].on{transform:none;opacity:1}
.sheet{display:flex;flex-direction:column;block-size:100%;max-block-size:inherit}
dialog[data-variant="overlay"] .sheet{max-block-size:calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 48px)}
.handle-zone{flex:none;block-size:24px;display:grid;place-items:center;touch-action:none;cursor:grab}
.handle{inline-size:40px;block-size:4px;border-radius:999px;background:var(--_border-strong)}
.shead{flex:none;display:flex;align-items:center;gap:var(--_sp4);min-block-size:64px;padding-inline:var(--_sp6);border-block-end:1px solid var(--_border);touch-action:none}
.shead .ttl{flex:1;min-inline-size:0;margin:0;font-size:1.25rem;line-height:1.4;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.x{flex:none;inline-size:44px;block-size:44px;display:grid;place-items:center;border-radius:50%}
.x:hover{background:var(--_muted)}
.scroll{flex:1;min-block-size:0;overflow-y:auto;overscroll-behavior:contain;scroll-padding-block:var(--_sp6);padding:var(--_sp5) var(--_sp6)}
.notice{flex:none;display:flex;gap:var(--_sp4);align-items:flex-start;margin:0 var(--_sp6);padding:var(--_sp4) var(--_sp5);border-radius:var(--_r-md);background:var(--_warning-tint);color:var(--_warning-text);font-size:0.8125rem;line-height:1.5;font-weight:600}
.sfoot{flex:none;display:flex;flex-wrap:wrap;align-items:center;gap:var(--_sp5);padding:var(--_sp5) var(--_sp6) max(var(--_sp6),env(safe-area-inset-bottom));border-block-start:1px solid var(--_border)}
.sfoot .apply{flex:1;min-block-size:var(--_chpri);font-size:1rem}
.apply{display:inline-flex;align-items:center;justify-content:center;gap:var(--_sp4);padding:var(--_sp4) var(--_sp7);border-radius:var(--_r-md);background:var(--_primary);color:var(--_on-primary);font-weight:700;line-height:1.45}
.apply:hover{background:var(--_primary-hover)}
.apply:active,.chip:active,.clear:active{transform:scale(.97)}
.apply[aria-disabled="true"]{background:var(--_muted);color:var(--_text-muted);cursor:not-allowed}
.spin{display:grid;place-items:center;inline-size:20px;block-size:20px;animation:bzspin var(--_period-spinner) linear infinite}
@keyframes bzspin{to{transform:rotate(360deg)}}
/* Facet tree */
fieldset.tree{border:0;margin:0;padding:0;min-inline-size:0}
.group{padding-block:var(--_sp4) var(--_sp5)}
.group+.group{border-block-start:1px solid var(--_border)}
.ghead{display:flex;align-items:center;gap:var(--_sp4);inline-size:100%;min-block-size:48px;padding-inline:var(--_sp2);border-radius:var(--_r-md);text-align:start}
.ghead .glab{flex:1;min-inline-size:0;font-size:0.9375rem;line-height:1.5;font-weight:700}
.badge{flex:none;min-inline-size:20px;block-size:20px;padding-inline:var(--_sp3);display:inline-grid;place-items:center;border-radius:999px;background:var(--_primary);color:var(--_on-primary);font-size:0.75rem;font-weight:700;font-variant-numeric:tabular-nums}
.chev{flex:none;display:grid;place-items:center;transition:transform var(--_d2) var(--_ease-std)}
.ghead[aria-expanded="true"] .chev{transform:rotate(180deg)}
.gbody{animation:bzfade var(--_d2) var(--_ease-std)}
@keyframes bzfade{from{opacity:0}}
.hint{margin:0 var(--_sp2) var(--_sp4);font-size:0.8125rem;line-height:1.5;color:var(--_text-muted)}
.rows{display:flex;flex-direction:column;gap:var(--_sp2)}
.row{position:relative;display:flex;align-items:flex-start;gap:var(--_sp4);min-block-size:44px;padding:var(--_sp4) var(--_sp2);border-radius:var(--_r-md);cursor:pointer;font-size:0.9375rem;line-height:1.5}
.row:hover{background:var(--_muted)}
.row.sel{font-weight:600}
.row.off{color:var(--_text-muted);cursor:not-allowed}
.row input{position:absolute;inset-inline-start:var(--_sp2);inset-block-start:var(--_sp4);inline-size:22px;block-size:22px;margin:0;opacity:0;cursor:inherit}
.row input:focus-visible{outline:none;box-shadow:none}
.row input:focus-visible~.glyph{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.glyph{flex:none;inline-size:22px;block-size:22px;margin-block-start:calc(var(--_sp1)/2);display:grid;place-items:center;border:1.5px solid var(--_border-strong);border-radius:var(--_r-xs);background:var(--_surface);color:var(--_on-primary)}
.glyph svg{visibility:hidden}
.row.sel .glyph{background:var(--_primary);border-color:var(--_primary)}
.row.sel .glyph svg{visibility:visible}
.glyph.radio{border-radius:50%;background:var(--_surface)}
.glyph.radio::after{content:"";inline-size:10px;block-size:10px;border-radius:50%;background:var(--_primary);visibility:hidden}
.row.sel .glyph.radio{background:var(--_surface);border:2px solid var(--_primary)}
.row.sel .glyph.radio::after{visibility:visible}
.olab{flex:1;min-inline-size:0}
.olab bdi{overflow-wrap:anywhere}
.oreason{display:block;font-size:0.8125rem;line-height:1.5;color:var(--_text-muted);font-weight:400}
.ocount{flex:none;font-size:0.8125rem;line-height:1.5;color:var(--_text-muted);font-variant-numeric:tabular-nums}
.ostar{flex:none;display:grid;place-items:center;margin-block-start:var(--_sp1);color:var(--_border-strong)}
.row.sel .ostar{color:var(--_accent)}
.oicon{flex:none;display:grid;place-items:center;margin-block-start:var(--_sp1);color:var(--_primary-text)}
/* Switch */
.row.switch{align-items:center;min-block-size:48px}
.row.switch input{inset-inline-start:auto;inset-inline-end:var(--_sp2);inline-size:48px;block-size:28px}
.track{flex:none;position:relative;inline-size:48px;block-size:28px;border-radius:999px;border:1.5px solid var(--_border-strong);background:var(--_inset);transition:background-color var(--_d1) var(--_ease-std)}
.thumb{position:absolute;inset-block-start:calc(var(--_sp1)/2);inset-inline-start:calc(var(--_sp1)/2);inline-size:22px;block-size:22px;border-radius:50%;background:var(--_surface);border:1px solid var(--_border-strong);display:grid;place-items:center;color:var(--_primary-text);transition:transform var(--_d2) var(--_ease-std)}
.thumb svg{visibility:hidden}
.row.sel .track{background:var(--_primary);border-color:var(--_primary)}
.row.sel .thumb{transform:translateX(calc(var(--_dir)*20px))}
.row.sel .thumb svg{visibility:visible}
.row.switch input:focus-visible~.track{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
/* Chips */
.chips{display:flex;flex-wrap:wrap;gap:var(--_sp4)}
.chip{position:relative;display:inline-flex;align-items:center;gap:var(--_sp4);min-block-size:44px;padding-inline:var(--_sp6);border-radius:999px;background:var(--_surface);border:1px solid var(--_border-strong);font-size:0.875rem;line-height:1.45;font-weight:600;text-align:start}
.chip:hover{border-color:var(--_text)}
.chip.sel{background:var(--_primary-soft);border:1.5px solid var(--_primary);color:var(--_primary-text);font-weight:700}
.chip.off{color:var(--_text-muted);border-style:dashed;cursor:not-allowed}
.chip .ocount{color:inherit;opacity:.85}
.chip input{position:absolute;inset:0;margin:0;opacity:0;cursor:inherit}
.chip input:focus-visible{outline:none;box-shadow:none}
.chip:has(input:focus-visible){outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.chip .chk{display:none;color:var(--_primary-text)}
.chip.sel .chk{display:grid;place-items:center}
/* Search within facet */
.search{position:relative;display:flex;align-items:center;gap:var(--_sp4);min-block-size:48px;margin-block:var(--_sp4);padding-inline-start:var(--_sp5);border:1.5px solid var(--_border-strong);border-radius:var(--_r-md);background:var(--_surface);color:var(--_text-muted)}
.search:focus-within{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.search input{flex:1;min-inline-size:0;border:0;outline:none;background:transparent;color:var(--_text);font:inherit;font-size:1rem;line-height:1.5;padding:var(--_sp4) 0}
.search .sclear{flex:none;inline-size:44px;block-size:44px;display:grid;place-items:center;border-radius:50%;color:var(--_text)}
.nomatch{margin:var(--_sp4) var(--_sp2);font-size:0.8125rem;line-height:1.5;color:var(--_text-muted)}
.more{min-block-size:44px;padding-inline:var(--_sp2);font-size:0.875rem;line-height:1.45;font-weight:600;color:var(--_primary-text);border-radius:var(--_r-md)}
.more:hover,.more:focus-visible{text-decoration:underline;outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
/* Price */
.price-fields{display:flex;gap:var(--_sp4);align-items:flex-end;margin-block-start:var(--_sp5)}
.pfield{flex:1;min-inline-size:0}
.pfield label{display:block;margin-block-end:var(--_sp2);font-size:0.875rem;line-height:1.5;font-weight:600}
.pinput{display:flex;align-items:center;gap:var(--_sp3);min-block-size:48px;padding-inline:calc(var(--_sp4) + var(--_sp1));border:1.5px solid var(--_border-strong);border-radius:var(--_r-sm);background:var(--_surface)}
.pinput:focus-within{outline:3px solid var(--_focus-ring);outline-offset:2px;box-shadow:0 0 0 2px var(--_focus-inner)}
.pinput.bad{border-color:var(--_danger);box-shadow:inset 0 0 0 1px var(--_danger)}
.pinput .cur{flex:none;font-size:1rem;color:var(--_text-muted);unicode-bidi:isolate}
.pinput input{flex:1;min-inline-size:0;border:0;outline:none;background:transparent;color:var(--_text);font:inherit;font-size:1rem;font-variant-numeric:tabular-nums;padding:var(--_sp4) 0}
.dash{flex:none;padding-block-end:calc(var(--_sp5) + var(--_sp1));color:var(--_text-muted)}
.bounds{margin:var(--_sp4) var(--_sp2) 0;font-size:0.8125rem;line-height:1.5;color:var(--_text-muted);font-variant-numeric:tabular-nums}
.perror{display:flex;gap:var(--_sp4);align-items:flex-start;margin:var(--_sp4) 0 0;padding:var(--_sp4) var(--_sp5);border-radius:var(--_r-md);background:var(--_danger-tint);color:var(--_danger-text);font-size:0.8125rem;line-height:1.5;font-weight:600}
/* Panel states */
.state{padding:var(--_sp8) var(--_sp4);text-align:center}
.state .sic{display:grid;place-items:center;margin-block-end:var(--_sp5);color:var(--_primary-text)}
.state.err .sic{color:var(--_danger-text)}
.state h3,.state .sh{margin:0 0 var(--_sp4);font-size:1.0625rem;line-height:1.45;font-weight:700}
.state p{margin:0 auto var(--_sp6);max-inline-size:42ch;font-size:0.875rem;line-height:1.55;color:var(--_text-muted)}
.retry{min-block-size:48px;padding-inline:var(--_sp7);border-radius:var(--_r-md);border:1.5px solid var(--_border-strong);font-size:0.9375rem;font-weight:700}
.skel{display:flex;flex-direction:column;gap:var(--_sp4);padding-block:var(--_sp4)}
.skel i{display:block;background:var(--_inset);border-radius:var(--_r-sm);animation:bzshimmer var(--_period-shimmer) ease-in-out infinite alternate}
.skel .sh1{block-size:24px;inline-size:45%}
.skel .sh2{block-size:20px;inline-size:60%;margin-block-start:var(--_sp5)}
.skel .sr{block-size:44px}
@keyframes bzshimmer{from{opacity:.55}to{opacity:1}}
:host([disabled]) .panel,:host([disabled]) dialog{background:var(--_muted)}
:host([disabled]) .row,:host([disabled]) .glab{color:var(--_text-muted)}
@container bz-panel (max-width:359px){.price-fields{flex-direction:column;align-items:stretch}.dash{display:none}}
:host(.bz-paused) .spin,:host(.bz-paused) .spin .ic,:host(.bz-paused) .skel i{animation-play-state:paused}
@media(prefers-reduced-motion:reduce){:host{--_d1:0ms;--_d2:0ms;--_d3:0ms;--_d4:0ms}
.spin,.skel i,.gbody{animation:none}.apply:active,.chip:active,.clear:active{transform:none}}
:host([motion="reduce"]){--_d1:0ms;--_d2:0ms;--_d3:0ms;--_d4:0ms}
:host([motion="reduce"]) .spin,:host([motion="reduce"]) .skel i,:host([motion="reduce"]) .gbody{animation:none}
:host([motion="reduce"]) .apply:active,:host([motion="reduce"]) .chip:active{transform:none}
@media(forced-colors:active){
.panel,dialog{background:Canvas;color:CanvasText;border:2px solid CanvasText}
dialog::backdrop{background:transparent}
.glyph,.track,.chip,.pinput,.search,.retry{border:1.5px solid ButtonBorder;background:Field;color:FieldText}
.row.sel .glyph,.row.sel .track,.badge{background:Highlight;color:HighlightText;border-color:Highlight}
.chip.sel{background:Highlight;color:HighlightText;border:2px solid Highlight}
.apply{background:ButtonFace;color:ButtonText;border:1.5px solid ButtonBorder}
.clear,.more{color:LinkText}.ocount,.hint,.bounds,.nomatch{color:CanvasText}
.notice,.perror{border:2px solid CanvasText;background:Canvas;color:CanvasText}
.skel i{background:Canvas;border:1px solid CanvasText}
.handle{background:CanvasText}
:focus-visible,.row input:focus-visible~.glyph,.chip:has(input:focus-visible),
.search:focus-within,.pinput:focus-within{outline:3px solid Highlight;box-shadow:none}}

[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
/* Design variants: .panel[data-variant] marker, dv classes also on
   dialog; default above unchanged. Chrome only; slotted error/empty
   content keeps its own design. */
.panel.dv,dialog.dv{--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-sand:#FFD9B8;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-clay-cream:#FFE3CF;--_v-mint:#E8F7EE;--_v-rose-soft:#FDE8EC;--_v-mint-deep:#BFE0D6;--_v-amber-dark:#E08A00;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;--_v-amber-soft:#FFE3B3;--_v-teal-soft:#C7F0EA;--_v-peach-soft:#FFD9C7;--_v-gold-pale:#FFF3CF;--_v-gold2:#FFE0A1;--_v-marigold-soft:#F7C65C;--_v-sand-soft:#FFE7CF;--_accent:var(--bz-accent,#F0A202);}
.panel.dv{padding:var(--_sp7)}
.panel.dv .pending{margin-inline:calc(-1*var(--_sp7));margin-block-end:calc(-1*var(--_sp7))}
.dv .ttl{font-size:1.3125rem;font-weight:800;letter-spacing:-.02em;line-height:1.3}
.dv .glab{font-size:1rem;font-weight:800}
.dv .badge{min-inline-size:22px;block-size:22px;animation:dvpop var(--_d3) var(--_ease-enter) 1}
@keyframes dvpop{from{opacity:0}to{opacity:1}}
.dv .row{border-radius:14px}
.dv .glyph{border-radius:7px}
.dv .search,.dv .pinput{border-radius:14px}
.dv .chip{font-weight:700;transition:transform var(--_d1) var(--_ease-std),opacity var(--_d1) var(--_ease-std)}
.dv .apply{font-weight:800;transition:transform var(--_d1) var(--_ease-std)}
.dv button:focus-visible{outline:3px solid var(--_focus-ring);outline-offset:2px}
.dv .chip:has(input:focus-visible),.dv .search:focus-within,.dv .pinput:focus-within,.dv .row input:focus-visible~.glyph,.dv .row.switch input:focus-visible~.track{outline:3px solid var(--_focus-ring);outline-offset:2px}
.panel.dv-loud-bazaar,dialog.dv-loud-bazaar{background:var(--_v-cream);color:var(--_text);border:2px solid var(--_primary);border-radius:44px 44px 20px 20px;box-shadow:0 18px 36px color-mix(in srgb,var(--_v-marigold) 42%,transparent)}
dialog.dv-loud-bazaar{border-radius:44px 44px 0 0}
.dv-loud-bazaar .ihead,.dv-loud-bazaar .shead{background:linear-gradient(120deg,var(--_primary),var(--_primary-text));color:var(--_v-cream);border-radius:36px 36px 18px 18px;padding:var(--_sp5) var(--_sp6)}
.dv-loud-bazaar .ihead{margin:calc(-1*var(--_sp2)) calc(-1*var(--_sp2)) var(--_sp5)}
.dv-loud-bazaar .shead{border-block-end:0}
.dv-loud-bazaar .ihead .clear,.dv-loud-bazaar .shead .x{color:var(--_v-gold-soft)}
.dv-loud-bazaar .active-line{color:var(--_danger-text);font-weight:700}
.dv-loud-bazaar .clear,.dv-loud-bazaar .more{color:var(--_danger-text)}
.dv-loud-bazaar .group+.group{border-block-start:2px dashed var(--_v-marigold)}
.dv-loud-bazaar .glab{color:var(--_danger-text)}
.dv-loud-bazaar .badge{background:var(--_v-marigold);color:var(--_v-ink)}
.dv-loud-bazaar .chev{inline-size:32px;block-size:32px;border-radius:50%;background:var(--_v-gold);color:var(--_danger-text)}
.dv-loud-bazaar .row:hover{background:var(--_v-gold-pale)}
.dv-loud-bazaar .row.sel{background:var(--_v-gold-soft)}
.dv-loud-bazaar .glyph{background:var(--_v-paper);border-color:var(--_primary)}
.dv-loud-bazaar .row.sel .glyph{background:var(--_primary);border-color:var(--_primary)}
.dv-loud-bazaar .glyph.radio::after{background:var(--_primary)}
.dv-loud-bazaar .ocount{color:var(--_danger-text);font-weight:700}
.dv-loud-bazaar .chip{background:var(--_v-paper);border:2px dashed var(--_primary);color:var(--_primary-text)}
.dv-loud-bazaar .chip.sel{background:linear-gradient(135deg,var(--_v-marigold),var(--_v-marigold-soft));border:2px solid var(--_danger-text);color:var(--_v-ink)}
.dv-loud-bazaar .search,.dv-loud-bazaar .pinput{background:var(--_v-paper);border:2px dashed var(--_primary);color:var(--_primary-text)}
.dv-loud-bazaar .apply{background:linear-gradient(135deg,var(--_accent),var(--_v-amber-dark));color:var(--_v-ink);border-radius:999px;box-shadow:0 10px 22px color-mix(in srgb,var(--_v-marigold) 45%,transparent)}
.dv-loud-bazaar .row.sel .track{background:var(--_primary);border-color:var(--_primary)}
.dv-loud-bazaar .pending,.dv-loud-bazaar .sfoot{background:var(--_v-gold-pale);border-block-start:2px dashed var(--_v-marigold)}
.dv-loud-bazaar .notice{background:var(--_v-rose-soft)}
.dv-loud-bazaar .handle{background:var(--_v-marigold)}
.dv-loud-bazaar .state .sic{color:var(--_danger-text)}
.dv-loud-bazaar .skel i{background:var(--_v-mint-deep)}
.panel.dv-premium-river,dialog.dv-premium-river{background:color-mix(in srgb,var(--_primary) 76%,var(--_v-night));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_accent) 44%,transparent);border-radius:10px;box-shadow:0 22px 44px color-mix(in srgb,var(--_v-night) 55%,transparent)}
dialog.dv-premium-river{border-radius:10px 10px 0 0}
.dv-premium-river .ttl,.dv-premium-river .glab{font-family:serif;font-weight:400}
.dv-premium-river .ttl{font-size:1.5rem;letter-spacing:0}
.dv-premium-river .glab{font-size:1.125rem;color:var(--_accent)}
.dv-premium-river .ihead,.dv-premium-river .shead{border-block-end:1px solid color-mix(in srgb,var(--_accent) 40%,transparent)}
.dv-premium-river .shead{padding-inline:var(--_sp7)}
.dv-premium-river .active-line{color:var(--_accent);letter-spacing:.14em;text-transform:uppercase;font-size:.6875rem;font-weight:700}
.dv-premium-river .clear,.dv-premium-river .more{color:var(--_accent)}
.dv-premium-river .group+.group{border-block-start:1px solid color-mix(in srgb,var(--_accent) 36%,transparent)}
.dv-premium-river .badge{background:var(--_accent);color:var(--_v-ink)}
.dv-premium-river .chev{inline-size:32px;block-size:32px;border:1px solid color-mix(in srgb,var(--_accent) 55%,transparent);border-radius:50%;color:var(--_accent)}
.dv-premium-river .row{color:var(--_v-cream)}
.dv-premium-river .row:hover{background:color-mix(in srgb,var(--_v-cream) 7%,transparent)}
.dv-premium-river .ocount,.dv-premium-river .hint,.dv-premium-river .bounds,.dv-premium-river .state p{color:color-mix(in srgb,var(--_v-cream) 72%,var(--_primary))}
.dv-premium-river .glyph{background:transparent;border-color:color-mix(in srgb,var(--_accent) 55%,transparent);color:var(--_v-ink)}
.dv-premium-river .row.sel .glyph{background:var(--_accent);border-color:var(--_accent)}
.dv-premium-river .glyph.radio{background:transparent}
.dv-premium-river .row.sel .glyph.radio{background:transparent;border-color:var(--_accent)}
.dv-premium-river .glyph.radio::after{background:var(--_accent)}
.dv-premium-river .chip{background:transparent;border:1px solid color-mix(in srgb,var(--_accent) 44%,transparent);color:var(--_v-cream);border-radius:2px}
.dv-premium-river .chip.sel{background:var(--_accent);border-color:var(--_accent);color:var(--_v-ink)}
.dv-premium-river .search,.dv-premium-river .pinput{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 48%,transparent);border-radius:0;color:var(--_accent)}
.dv-premium-river .search input,.dv-premium-river .pinput input{color:var(--_v-cream)}
.dv-premium-river .apply{background:var(--_accent);color:var(--_v-ink);border-radius:2px;letter-spacing:.13em;text-transform:uppercase;font-size:.8125rem}
.dv-premium-river .track{background:transparent;border-color:color-mix(in srgb,var(--_accent) 55%,transparent)}
.dv-premium-river .row.sel .track{background:var(--_accent);border-color:var(--_accent)}
.dv-premium-river .pending,.dv-premium-river .sfoot{background:color-mix(in srgb,var(--_primary) 55%,var(--_v-night));border-block-start:1px solid color-mix(in srgb,var(--_accent) 40%,transparent)}
.dv-premium-river .notice,.dv-premium-river .perror{background:color-mix(in srgb,var(--_v-cream) 8%,transparent);color:var(--_v-gold2)}
.dv-premium-river .handle{background:var(--_accent)}
.dv-premium-river .x:hover{background:color-mix(in srgb,var(--_v-cream) 10%,transparent)}
.dv-premium-river .state .sic{color:var(--_accent)}
.dv-premium-river .skel i{background:color-mix(in srgb,var(--_v-cream) 14%,transparent)}
.panel.dv-neo-brutal,dialog.dv-neo-brutal{background:var(--_v-paper);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:10px 10px 0 var(--_v-ink)}
.dv-neo-brutal .ihead,.dv-neo-brutal .shead{background:var(--_v-yellow);border-block-end:3px solid var(--_v-ink);padding:var(--_sp4) var(--_sp5)}
.dv-neo-brutal .ihead{margin:calc(-1*var(--_sp4)) calc(-1*var(--_sp4)) var(--_sp5)}
.dv-neo-brutal .ttl{text-transform:uppercase;font-weight:900}
.dv-neo-brutal .active-line{display:inline-block;padding:var(--_sp2) var(--_sp4);background:var(--_v-pink);color:var(--_v-paper);border:2px solid var(--_v-ink);box-shadow:3px 3px 0 var(--_v-ink);font-weight:800}
.dv-neo-brutal .clear,.dv-neo-brutal .more{color:var(--_v-ink);text-transform:uppercase;font-weight:800}
.dv-neo-brutal .group+.group{border-block-start:3px solid var(--_v-ink)}
.dv-neo-brutal .glab{text-transform:uppercase;letter-spacing:.06em}
.dv-neo-brutal .badge{background:var(--_v-pink);color:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:0;box-shadow:2px 2px 0 var(--_v-ink)}
.dv-neo-brutal .chev{inline-size:32px;block-size:32px;background:var(--_v-pink-soft);border:2px solid var(--_v-ink);box-shadow:3px 3px 0 var(--_v-ink);color:var(--_v-ink)}
.dv-neo-brutal .row{border-radius:0}
.dv-neo-brutal .row:hover{background:var(--_v-blue-soft)}
.dv-neo-brutal .row.sel{background:var(--_v-green-soft)}
.dv-neo-brutal .glyph{background:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-paper)}
.dv-neo-brutal .row.sel .glyph{background:var(--_v-pink);border-color:var(--_v-ink)}
.dv-neo-brutal .glyph.radio::after{background:var(--_v-pink)}
.dv-neo-brutal .ocount{color:var(--_v-ink);font-weight:800}
.dv-neo-brutal .chip{background:var(--_v-amber-soft);border:2px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-ink);color:var(--_v-ink);text-transform:uppercase}
.dv-neo-brutal .chips .chip:nth-child(2){background:var(--_v-blue-soft)}
.dv-neo-brutal .chips .chip:nth-child(3){background:var(--_v-green-soft)}
.dv-neo-brutal .chips .chip:nth-child(4){background:var(--_v-pink-soft)}
.dv-neo-brutal .chips .chip:nth-child(5){background:var(--_v-lilac-soft)}
.dv-neo-brutal .chips .chip:nth-child(6){background:var(--_v-teal-soft)}
.dv-neo-brutal .chips .chip:nth-child(7){background:var(--_v-peach-soft)}
.dv-neo-brutal .chip.sel{background:var(--_v-pink);color:var(--_v-paper);transform:rotate(-1deg)}
.dv-neo-brutal .search{background:var(--_v-green-soft);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink);color:var(--_v-ink)}
.dv-neo-brutal .pinput{background:var(--_v-lilac-soft);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink);color:var(--_v-ink)}
.dv-neo-brutal .search input,.dv-neo-brutal .pinput input{color:var(--_v-ink)}
.dv-neo-brutal .apply{background:var(--_v-pink);color:var(--_v-paper);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink);text-transform:uppercase;letter-spacing:.06em}
.dv-neo-brutal .track{background:var(--_v-paper);border:2px solid var(--_v-ink)}
.dv-neo-brutal .row.sel .track{background:var(--_v-green-soft);border-color:var(--_v-ink)}
.dv-neo-brutal .thumb{border-color:var(--_v-ink)}
.dv-neo-brutal .pending,.dv-neo-brutal .sfoot{background:var(--_v-yellow);border-block-start:3px solid var(--_v-ink)}
.dv-neo-brutal .handle{background:var(--_v-ink);border-radius:0}
.dv-neo-brutal .state .sic{color:var(--_v-pink)}
.dv-neo-brutal .skel i{background:var(--_v-pink-soft);border-radius:0}
.panel.dv-rickshaw-art,dialog.dv-rickshaw-art{background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_primary) 78px 104px) top/100% 14px no-repeat,var(--_v-paper);color:var(--_text);border:2px solid color-mix(in srgb,var(--_v-green) 45%,transparent);border-radius:22px;box-shadow:0 16px 34px color-mix(in srgb,var(--_v-green) 26%,transparent)}
.panel.dv-rickshaw-art{padding-block-start:calc(var(--_sp7) + var(--_sp5))}
dialog.dv-rickshaw-art{border-radius:22px 22px 0 0}
.dv-rickshaw-art .ttl{color:var(--_v-green-dark)}
.dv-rickshaw-art .active-line{color:var(--_v-red);font-weight:800}
.dv-rickshaw-art .clear,.dv-rickshaw-art .more{color:var(--_v-red)}
.dv-rickshaw-art .group+.group{border-block-start:3px dashed color-mix(in srgb,var(--_v-green) 50%,transparent)}
.dv-rickshaw-art .glab{color:var(--_v-green-dark)}
.dv-rickshaw-art .badge{background:var(--_v-red);color:var(--_v-cream);border:2px dashed var(--_v-gold)}
.dv-rickshaw-art .chev{inline-size:32px;block-size:32px;border-radius:50%;background:var(--_v-green);border:2px dashed var(--_v-gold);color:var(--_v-cream)}
.dv-rickshaw-art .row:hover{background:var(--_v-gold-pale)}
.dv-rickshaw-art .row.sel{background:var(--_v-mint)}
.dv-rickshaw-art .glyph{background:radial-gradient(circle at 50% 38%,var(--_v-gold-pale),var(--_v-gold-soft));border:3px dashed color-mix(in srgb,var(--_v-green) 55%,transparent);border-radius:50%;color:var(--_v-cream)}
.dv-rickshaw-art .row.sel .glyph{background:var(--_v-red);border-color:var(--_v-red)}
.dv-rickshaw-art .glyph.radio::after{background:var(--_v-red)}
.dv-rickshaw-art .ocount{color:var(--_v-red);font-weight:700}
.dv-rickshaw-art .chip{background:var(--_v-gold-pale);border:3px dashed color-mix(in srgb,var(--_v-green) 55%,transparent);color:var(--_v-green-dark)}
.dv-rickshaw-art .chip.sel{background:linear-gradient(135deg,var(--_v-green),var(--_v-green-dark));border:3px solid var(--_v-green-dark);color:var(--_v-cream)}
.dv-rickshaw-art .search{background:var(--_v-gold-pale);border:3px dashed color-mix(in srgb,var(--_v-green) 55%,transparent);border-radius:16px;color:var(--_v-green)}
.dv-rickshaw-art .pinput{background:var(--_v-mint);border:3px dashed color-mix(in srgb,var(--_v-green) 55%,transparent);border-radius:16px;color:var(--_v-green)}
.dv-rickshaw-art .apply{background:linear-gradient(135deg,var(--_v-green),var(--_v-green-dark));color:var(--_v-cream);border-radius:13px;box-shadow:0 5px 0 var(--_v-green-dark)}
.dv-rickshaw-art .row.sel .track{background:var(--_v-green);border-color:var(--_v-green)}
.dv-rickshaw-art .pending,.dv-rickshaw-art .sfoot{background:var(--_v-mint);border-block-start:3px dashed color-mix(in srgb,var(--_v-green) 50%,transparent)}
.dv-rickshaw-art .handle{background:var(--_v-red)}
.dv-rickshaw-art .state .sic{color:var(--_v-green)}
.dv-rickshaw-art .skel i{background:var(--_v-gold-soft)}
.panel.dv-swiss-grid,dialog.dv-swiss-grid{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-block-start:8px solid var(--_v-swiss);border-radius:0;box-shadow:none}
.dv-swiss-grid .ttl{font-size:1.375rem;letter-spacing:-.03em}
.dv-swiss-grid .ihead,.dv-swiss-grid .shead{border-block-end:4px solid var(--_v-ink)}
.dv-swiss-grid .active-line{color:var(--_v-swiss);text-transform:uppercase;letter-spacing:.08em;font-size:.75rem;font-weight:800}
.dv-swiss-grid .clear,.dv-swiss-grid .more{color:var(--_v-ink);text-transform:uppercase;letter-spacing:.08em;font-size:.75rem;font-weight:800;text-decoration:underline}
.dv-swiss-grid .group+.group{border-block-start:2px solid var(--_v-ink)}
.dv-swiss-grid .glab{text-transform:uppercase;letter-spacing:.12em;font-size:.8125rem}
.dv-swiss-grid .badge{background:var(--_v-swiss);color:var(--_v-paper);border-radius:0}
.dv-swiss-grid .chev{inline-size:32px;block-size:32px;background:var(--_v-swiss);color:var(--_v-paper);border-radius:0}
.dv-swiss-grid .row{border-radius:0}
.dv-swiss-grid .row:hover{background:var(--_v-grey)}
.dv-swiss-grid .row.sel{background:var(--_v-grey)}
.dv-swiss-grid .glyph{background:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-paper)}
.dv-swiss-grid .row.sel .glyph{background:var(--_v-swiss);border-color:var(--_v-swiss)}
.dv-swiss-grid .glyph.radio::after{background:var(--_v-swiss)}
.dv-swiss-grid .ocount{color:var(--_v-ink);font-weight:700}
.dv-swiss-grid .chip{background:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink);text-transform:uppercase;letter-spacing:.06em;font-size:.8125rem}
.dv-swiss-grid .chip.sel{background:var(--_v-ink);border-color:var(--_v-ink);color:var(--_v-paper)}
.dv-swiss-grid .search,.dv-swiss-grid .pinput{background:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:0;color:var(--_v-ink)}
.dv-swiss-grid .search input,.dv-swiss-grid .pinput input{color:var(--_v-ink)}
.dv-swiss-grid .apply{background:var(--_v-swiss);color:var(--_v-paper);border-radius:0;text-transform:uppercase;letter-spacing:.08em}
.dv-swiss-grid .track{background:var(--_v-grey);border:2px solid var(--_v-ink);border-radius:0}
.dv-swiss-grid .row.sel .track{background:var(--_v-swiss);border-color:var(--_v-swiss)}
.dv-swiss-grid .thumb{border-color:var(--_v-ink);border-radius:0}
.dv-swiss-grid .pending,.dv-swiss-grid .sfoot{background:var(--_v-grey);border-block-start:2px solid var(--_v-ink)}
.dv-swiss-grid .handle{background:var(--_v-swiss);border-radius:0}
.dv-swiss-grid .state .sic{color:var(--_v-swiss)}
.dv-swiss-grid .skel i{background:var(--_v-grey);border-radius:0}
.panel.dv-night-market,dialog.dv-night-market{background:linear-gradient(150deg,var(--_v-night),var(--_v-indigo));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 48%,transparent);border-radius:26px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 36%,transparent),0 22px 48px color-mix(in srgb,var(--_v-magenta) 30%,transparent)}
dialog.dv-night-market{border-radius:26px 26px 0 0}
.dv-night-market .ttl{background:linear-gradient(90deg,var(--_v-lilac),var(--_v-magenta));-webkit-background-clip:text;background-clip:text;color:transparent}
.dv-night-market .ihead,.dv-night-market .shead{border-block-end:1px solid color-mix(in srgb,var(--_v-cream) 16%,transparent)}
.dv-night-market .active-line{color:var(--_v-lilac);letter-spacing:.12em;text-transform:uppercase;font-size:.6875rem;font-weight:700}
.dv-night-market .clear,.dv-night-market .more{color:var(--_v-lilac)}
.dv-night-market .group+.group{border-block-start:1px solid color-mix(in srgb,var(--_v-cream) 16%,transparent)}
.dv-night-market .glab{color:var(--_v-cream)}
.dv-night-market .badge{background:linear-gradient(135deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-paper);box-shadow:0 8px 20px color-mix(in srgb,var(--_v-magenta) 42%,transparent)}
.dv-night-market .chev{inline-size:32px;block-size:32px;background:color-mix(in srgb,var(--_v-cream) 9%,transparent);border:1px solid color-mix(in srgb,var(--_v-cream) 16%,transparent);border-radius:12px;color:var(--_v-lilac)}
.dv-night-market .row{color:var(--_v-cream)}
.dv-night-market .row:hover{background:color-mix(in srgb,var(--_v-cream) 6%,transparent)}
.dv-night-market .row.sel{background:color-mix(in srgb,var(--_v-violet) 22%,transparent)}
.dv-night-market .ocount,.dv-night-market .hint,.dv-night-market .bounds,.dv-night-market .state p{color:color-mix(in srgb,var(--_v-cream) 66%,var(--_v-violet))}
.dv-night-market .glyph{background:transparent;border-color:var(--_v-lilac);color:var(--_v-paper)}
.dv-night-market .row.sel .glyph{background:linear-gradient(145deg,var(--_v-violet),var(--_v-magenta));border-color:transparent}
.dv-night-market .glyph.radio{background:transparent}
.dv-night-market .row.sel .glyph.radio{background:transparent;border-color:var(--_v-magenta)}
.dv-night-market .glyph.radio::after{background:var(--_v-magenta)}
.dv-night-market .chip{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_v-cream) 18%,transparent);color:var(--_v-cream);border-radius:14px}
.dv-night-market .chip.sel{background:linear-gradient(135deg,var(--_v-violet),var(--_v-magenta));border-color:transparent;color:var(--_v-paper);box-shadow:0 14px 28px color-mix(in srgb,var(--_v-magenta) 38%,transparent)}
.dv-night-market .search,.dv-night-market .pinput{background:color-mix(in srgb,var(--_v-cream) 6%,transparent);border:1px solid color-mix(in srgb,var(--_v-violet) 42%,transparent);color:var(--_v-lilac)}
.dv-night-market .search input,.dv-night-market .pinput input{color:var(--_v-cream)}
.dv-night-market .apply{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-paper);border-radius:15px;box-shadow:0 14px 28px color-mix(in srgb,var(--_v-magenta) 38%,transparent)}
.dv-night-market .track{background:color-mix(in srgb,var(--_v-cream) 8%,transparent);border-color:color-mix(in srgb,var(--_v-cream) 22%,transparent)}
.dv-night-market .row.sel .track{background:var(--_v-violet);border-color:var(--_v-violet)}
.dv-night-market .pending,.dv-night-market .sfoot{background:var(--_v-indigo);border-block-start:1px solid color-mix(in srgb,var(--_v-violet) 42%,transparent)}
.dv-night-market .notice,.dv-night-market .perror{background:color-mix(in srgb,var(--_v-cream) 8%,transparent);color:var(--_v-pink-soft)}
.dv-night-market .handle{background:var(--_v-lilac)}
.dv-night-market .x:hover{background:color-mix(in srgb,var(--_v-cream) 10%,transparent)}
.dv-night-market .state .sic{color:var(--_v-lilac)}
.dv-night-market .skel i{background:color-mix(in srgb,var(--_v-violet) 34%,var(--_v-indigo))}
.dv-premium-river .row.off,.dv-premium-river .chip.off,.dv-night-market .row.off,.dv-night-market .chip.off{color:color-mix(in srgb,var(--_v-cream) 58%,var(--_v-night))}
.panel.dv-deal-machine,dialog.dv-deal-machine{background:var(--_v-cream2);color:var(--_v-ink);border:1px solid var(--_v-sand);border-radius:14px;box-shadow:0 16px 34px color-mix(in srgb,var(--_v-orange) 24%,transparent)}
dialog.dv-deal-machine{border-radius:14px 14px 0 0}
.dv-deal-machine .ihead,.dv-deal-machine .shead{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));color:var(--_v-cream);border-radius:12px;padding:var(--_sp4) var(--_sp5)}
.dv-deal-machine .ihead{margin:calc(-1*var(--_sp3)) calc(-1*var(--_sp3)) var(--_sp4)}
.dv-deal-machine .shead{border-block-end:0;border-radius:12px 12px 0 0}
.dv-deal-machine .ttl{text-transform:uppercase;font-weight:900;font-style:italic}
.dv-deal-machine .ihead .clear,.dv-deal-machine .shead .x{color:var(--_v-cream)}
.dv-deal-machine .active-line{display:inline-block;padding:var(--_sp2) var(--_sp4);border-radius:999px;background:var(--_v-yellow);color:var(--_v-ink);font-weight:900}
.dv-deal-machine .clear,.dv-deal-machine .more{color:var(--_v-orange);text-transform:uppercase;font-weight:800}
.dv-deal-machine .group{padding-block:var(--_sp3) var(--_sp4)}
.dv-deal-machine .rows{gap:var(--_sp1)}
.dv-deal-machine .group+.group{border-block-start:2px dashed var(--_v-sand)}
.dv-deal-machine .glab{color:var(--_v-orange);text-transform:uppercase;letter-spacing:.08em;font-size:.875rem}
.dv-deal-machine .badge{background:var(--_v-orange);color:var(--_v-paper)}
.dv-deal-machine .chev{inline-size:32px;block-size:32px;background:color-mix(in srgb,var(--_v-cream) 22%,transparent);border-radius:10px;color:var(--_v-cream)}
.dv-deal-machine .row{border-radius:10px;font-size:.875rem}
.dv-deal-machine .row:hover{background:var(--_v-sand-soft)}
.dv-deal-machine .row.sel{background:var(--_v-sand-soft)}
.dv-deal-machine .glyph{background:var(--_v-paper);border-color:var(--_v-orange);color:var(--_v-paper)}
.dv-deal-machine .row.sel .glyph{background:var(--_v-orange);border-color:var(--_v-orange)}
.dv-deal-machine .glyph.radio::after{background:var(--_v-orange)}
.dv-deal-machine .ocount{color:var(--_v-orange);font-weight:900}
.dv-deal-machine .chip{background:var(--_v-paper);border:1px solid var(--_v-sand);border-radius:10px;color:var(--_v-ink);font-size:.8125rem}
.dv-deal-machine .chip.sel{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));border-color:transparent;color:var(--_v-paper)}
.dv-deal-machine .search,.dv-deal-machine .pinput{background:var(--_v-paper);border:2px solid var(--_v-orange);border-radius:10px;color:var(--_v-orange);box-shadow:0 8px 18px color-mix(in srgb,var(--_v-orange) 22%,transparent)}
.dv-deal-machine .search input,.dv-deal-machine .pinput input{color:var(--_v-ink)}
.dv-deal-machine .apply{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));color:var(--_v-paper);border-radius:10px;text-transform:uppercase;letter-spacing:.05em;box-shadow:0 10px 20px color-mix(in srgb,var(--_v-orange) 34%,transparent)}
.dv-deal-machine .row.sel .track{background:var(--_v-orange);border-color:var(--_v-orange)}
.dv-deal-machine .pending,.dv-deal-machine .sfoot{background:var(--_v-sand-soft);border-block-start:2px dashed var(--_v-sand)}
.dv-deal-machine .handle{background:var(--_v-orange)}
.dv-deal-machine .state .sic{color:var(--_v-orange)}
.dv-deal-machine .skel i{background:var(--_v-sand)}
.panel.dv-soft-clay,dialog.dv-soft-clay{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border:1px solid var(--_v-clay-pale);border-radius:34px;box-shadow:0 20px 40px color-mix(in srgb,var(--_v-clay) 22%,transparent)}
dialog.dv-soft-clay{border-radius:34px 34px 0 0}
.dv-soft-clay .ttl{color:var(--_v-clay-ink)}
.dv-soft-clay .active-line{color:var(--_v-clay);font-weight:700}
.dv-soft-clay .clear,.dv-soft-clay .more{color:var(--_v-clay)}
.dv-soft-clay .group+.group{border-block-start:2px dashed var(--_v-clay-soft)}
.dv-soft-clay .glab{color:var(--_v-clay-ink)}
.dv-soft-clay .badge{background:var(--_v-clay);color:var(--_v-clay-bg)}
.dv-soft-clay .chev{inline-size:34px;block-size:34px;border-radius:50%;background:var(--_v-cream);color:var(--_v-clay);box-shadow:0 8px 18px color-mix(in srgb,var(--_v-clay) 24%,transparent)}
.dv-soft-clay .row{border-radius:20px}
.dv-soft-clay .row:hover{background:var(--_v-clay-cream)}
.dv-soft-clay .row.sel{background:var(--_v-clay-pale)}
.dv-soft-clay .glyph{background:var(--_v-cream);border-color:var(--_v-clay-soft);border-radius:9px;color:var(--_v-clay-bg)}
.dv-soft-clay .row.sel .glyph{background:var(--_v-clay-ink);border-color:var(--_v-clay-ink)}
.dv-soft-clay .glyph.radio::after{background:var(--_v-clay)}
.dv-soft-clay .ocount{color:var(--_v-clay);font-weight:700}
.dv-soft-clay .chip{background:var(--_v-cream);border:1px solid var(--_v-clay-pale);border-radius:999px;color:var(--_v-clay-ink);box-shadow:inset 0 6px 14px color-mix(in srgb,var(--_v-clay) 12%,transparent)}
.dv-soft-clay .chip.sel{background:linear-gradient(150deg,var(--_v-clay-ink),color-mix(in srgb,var(--_v-clay-ink) 78%,var(--_v-clay)));border-color:transparent;color:var(--_v-clay-bg);box-shadow:0 14px 26px color-mix(in srgb,var(--_v-clay-ink) 30%,transparent)}
.dv-soft-clay .search{background:var(--_v-cream);border:1px solid var(--_v-clay-pale);border-radius:999px;color:var(--_v-clay);box-shadow:inset 0 6px 14px color-mix(in srgb,var(--_v-clay) 14%,transparent)}
.dv-soft-clay .pinput{background:var(--_v-cream);border:1px solid var(--_v-clay-pale);border-radius:18px;color:var(--_v-clay)}
.dv-soft-clay .search input,.dv-soft-clay .pinput input{color:var(--_v-clay-ink)}
.dv-soft-clay .apply{background:var(--_v-clay-ink);color:var(--_v-clay-bg);border-radius:999px;box-shadow:0 14px 26px color-mix(in srgb,var(--_v-clay-ink) 34%,transparent)}
.dv-soft-clay .track{background:var(--_v-clay-pale);border-color:var(--_v-clay-soft)}
.dv-soft-clay .row.sel .track{background:var(--_v-clay);border-color:var(--_v-clay)}
.dv-soft-clay .pending,.dv-soft-clay .sfoot{background:var(--_v-clay-cream);border-block-start:2px dashed var(--_v-clay-soft)}
.dv-soft-clay .handle{background:var(--_v-clay-soft)}
.dv-soft-clay .state .sic{color:var(--_v-clay)}
.dv-soft-clay .skel i{background:var(--_v-clay-pale)}
@media(prefers-reduced-motion:reduce){.dv .chip,.dv .apply{transition:none}.dv .badge{animation:none}}
:host([motion="reduce"]) .dv .chip,:host([motion="reduce"]) .dv .apply{transition:none}
:host([motion="reduce"]) .dv .badge{animation:none}
@media(forced-colors:active){
.panel.dv,dialog.dv,.dv .ihead,.dv .shead,.dv .pending,.dv .sfoot{background:Canvas;color:CanvasText;border-color:CanvasText;box-shadow:none}
.dv .ttl{background:none;color:CanvasText}
.dv .chip,.dv .search,.dv .pinput,.dv .glyph,.dv .track{background:Field;color:FieldText;border-color:ButtonBorder;box-shadow:none}
.dv .chip.sel,.dv .row.sel .glyph,.dv .badge{background:Highlight;color:HighlightText;border-color:Highlight}
.dv .apply{background:ButtonFace;color:ButtonText;border:1.5px solid ButtonText;box-shadow:none}
.dv .glab,.dv .active-line,.dv .ocount,.dv .clear,.dv .more{color:CanvasText}
.dv .skel i{background:Canvas;border:1px solid CanvasText}
.dv button:focus-visible,.dv .chip:has(input:focus-visible),.dv .search:focus-within,.dv .pinput:focus-within{outline:3px solid Highlight;box-shadow:none}}
`;
let SEQ = 0;
class BzFilterPanel extends HTMLElement {
  static get observedAttributes() { return ATTRS; }
  constructor() {
    super();
    const s = this;
    s.attachShadow({ mode: "open" });
    s._id = "bz-filter-" + (++SEQ);
    s._facetsProp = undefined; s._valueProp = undefined; s._strings = null;
    s._draft = null; s._sheetOpen = false; s._closing = false;
    s._seq = 0; s._countSeq = -1; s._count = null; s._countState = "unavailable";
    s._expanded = new Map(); s._search = new Map(); s._showAll = new Set();
    s._priceErr = null; s._priceText = {}; s._sig = ""; s._invoker = null;
    s._spinTimer = 0; s._spinOn = false; s._applyW = 0; s._built = false;
    s._suppressOpenAttr = false; s._closeToken = 0;
    for (const p of [...ATTRS.map(camel), "strings"]) {
      if (Object.prototype.hasOwnProperty.call(s, p)) {
        const v = s[p]; delete s[p]; s[p] = v;
      }
    }
  }
  _watchVisibility() {
    this._io?.disconnect();
    if (typeof IntersectionObserver === "undefined") return;
    this._io = new IntersectionObserver((es) => {
      this.classList.toggle("bz-paused",
        !es[0].isIntersecting || document.hidden);
    });
    this._io.observe(this);
  }
  connectedCallback() {
    const s = this;
    s._watchVisibility();
    if (!s._built) s._build();
    s._place();
    s._render();
    if (s.presentation === "sheet" && s.hasAttribute("open") && !s._sheetOpen) {
      s._openSheet("programmatic");
    }
  }
  disconnectedCallback() {
    const s = this;
    s._io?.disconnect();
    clearTimeout(s._spinTimer);
    if (s._sheetOpen) {
      bzRemove(s._id);
      s._restoreInert();
      if (s.$.dlg.open) s.$.dlg.close();
      s._sheetOpen = false;
    }
    /* State (applied, draft, expansion, search) survives reconnect. */
  }
  attributeChangedCallback(name, oldV, newV) {
    const s = this;
    if (oldV === newV || !s._built) return;
    if (name === "facets") s._facetsProp = undefined;
    if (name === "value") s._valueProp = undefined;
    if (name === "presentation") { s._onPresentation(); return; }
    if (name === "open") {
      if (s._suppressOpenAttr) return;
      if (newV !== null && s.presentation === "sheet" && !s._sheetOpen) s._openSheet("programmatic");
      else if (newV === null && s._sheetOpen) s._programmaticClose();
      return;
    }
    if (name.startsWith("result-count")) s._readCount();
    s._render();
  }
  /* Properties: camelCase for every attribute, pre-upgrade captured. */
  _getAttr(a) { return this.getAttribute(a); }
  _setAttr(a, v) {
    if (v === null || v === undefined || v === false) this.removeAttribute(a);
    else if (v === true) this.setAttribute(a, "");
    else this.setAttribute(a, String(v));
  }
  get presentation() { return this._getAttr("presentation") === "sheet" ? "sheet" : "inline"; }
  set presentation(v) { this._setAttr("presentation", v); }
  get sheetVariant() { return this._getAttr("sheet-variant") === "overlay" ? "overlay" : "bottom"; }
  set sheetVariant(v) { this._setAttr("sheet-variant", v); }
  get variant() { const v = this._getAttr("variant");
    return DESIGN_VARIANTS.includes(v) ? v : "default"; }
  set variant(v) { this._setAttr("variant", v); }
  _design() { const v = this._getAttr("variant");
    return DESIGN_VARIANTS.includes(v) ? v : null; }
  get open() { return this._sheetOpen; }
  set open(v) { this._setAttr("open", !!v); }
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
  get resultCount() { return this._count; }
  set resultCount(v) { this._setAttr("result-count", v); }
  get resultCountState() { return this._countState; }
  set resultCountState(v) { this._setAttr("result-count-state", v); }
  get resultCountSeq() {
    const v = this._getAttr("result-count-seq");
    return v !== null && /^-?\d+$/.test(v) ? Number(v) : null;
  }
  set resultCountSeq(v) { this._setAttr("result-count-seq", v); }
  get disabled() { return this.hasAttribute("disabled"); }
  set disabled(v) { this._setAttr("disabled", !!v); }
  get disabledReason() { return this._getAttr("disabled-reason"); }
  set disabledReason(v) { this._setAttr("disabled-reason", v); }
  get loading() { return this.hasAttribute("loading"); }
  set loading(v) { this._setAttr("loading", !!v); }
  get error() { return this._getAttr("error"); }
  set error(v) { this._setAttr("error", v); }
  get headingLevel() {
    const v = Number(this._getAttr("heading-level"));
    return [2, 3, 4].includes(v) ? v : 2;
  }
  set headingLevel(v) { this._setAttr("heading-level", v); }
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
  get strings() { return this._strings; }
  set strings(v) {
    this._strings = v && typeof v === "object" ? v : null;
    if (this._built) this._render();
  }
  get activeCount() { return activeCountOf(this._applied()); }
  get draftValue() { return this._draft ? clone(this._draft) : null; }
  get dirty() { return !!this._draft && !eq(this._draft, this._applied()); }
  openSheet(triggerElement) {
    if (triggerElement) this._invoker = triggerElement;
    if (this.presentation !== "sheet") this.presentation = "sheet";
    this._openSheet(triggerElement ? "trigger" : "programmatic");
  }
  closeSheet(reason = "close") {
    if (!this._sheetOpen) return;
    /* User-fact reasons (back/escape/backdrop/drag) are not vetoable. */
    if (["back", "escape", "backdrop", "drag"].includes(reason)) {
      this._discardClose(reason);
    } else this._programmaticClose();
  }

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
  _current() { return this._draft ?? this._applied(); }
  _loc() { return bzLocale(this); }
  _t(key, vars = {}) {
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
    return tpl.replace(/\{(\w+)\}/g, (_, x) => vars[x] ?? "");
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
  _readCount() {
    const s = this;
    const seq = s.resultCountSeq;
    if (seq !== null && seq < s._countSeq) return; /* stale response ignored */
    if (seq !== null) s._countSeq = seq;
    const rawState = s.getAttribute("result-count-state");
    const rawCount = s.getAttribute("result-count");
    const count = rawCount !== null && /^(0|[1-9]\d*)$/.test(rawCount) &&
      Number.isSafeInteger(Number(rawCount)) ? Number(rawCount) : null;
    if (rawState === "pending") { s._countState = "pending"; s._count = null; }
    else if (rawState === "ready" && count !== null) { s._countState = "ready"; s._count = count; }
    else { s._countState = "unavailable"; s._count = null; }
    clearTimeout(s._spinTimer);
    if (s._countState === "pending") {
      s._spinOn = false;
      s._spinTimer = setTimeout(() => { s._spinOn = true; s._render(); }, 400);
    } else s._spinOn = false;
  }
  _emit(name, detail, cancelable = false) {
    return this.dispatchEvent(new CustomEvent(name,
      { bubbles: true, composed: true, cancelable, detail }));
  }
  _build() {
    const s = this;
    s._built = true;
    s.shadowRoot.innerHTML = `<style>${CSS}</style>
<div class="panel" data-presentation="inline" data-variant="default">
  <div class="ihead"><span class="ttl" data-h></span>
    <button type="button" class="clear" data-act="clear-inline"></button></div>
  <p class="active-line" data-active></p>
  <p class="reason-line" data-reason hidden></p>
  <div data-tree-host="inline"></div>
  <div class="pending" data-pending hidden>
    <button type="button" class="clear" data-act="pending-discard"></button>
    <button type="button" class="apply" data-act="pending-apply"></button>
  </div>
</div>
<dialog data-dlg aria-modal="true" aria-labelledby="${s._id}-title">
  <div class="sheet">
    <div class="handle-zone" data-drag aria-hidden="true"><span class="handle"></span></div>
    <div class="shead" data-drag-head>
      <h2 class="ttl" id="${s._id}-title" tabindex="-1" data-stitle></h2>
      <button type="button" class="x" data-act="close" aria-label="${esc(s._t("label-close"))}">${icon("close", 20)}</button>
    </div>
    <div class="scroll" data-scroll><div data-tree-host="sheet"></div></div>
    <p class="notice" data-notice hidden>${icon("warning-triangle", 16)}<span></span></p>
    <div class="sfoot" data-foot>
      <button type="button" class="clear" data-act="clear-sheet"></button>
      <button type="button" class="apply" data-act="apply"></button>
    </div>
  </div>
</dialog>
<p class="vh" role="status" aria-live="polite" data-live></p>`;
    const q = (sel) => s.shadowRoot.querySelector(sel);
    s.$ = { panel: q(".panel"), head: q("[data-h]"), clearInline: q('[data-act="clear-inline"]'),
      active: q("[data-active]"), reason: q("[data-reason]"), pending: q("[data-pending]"),
      pendingApply: q('[data-act="pending-apply"]'),
      pendingDiscard: q('[data-act="pending-discard"]'),
      dlg: q("[data-dlg]"), stitle: q("[data-stitle]"), close: q('[data-act="close"]'),
      scroll: q("[data-scroll]"), notice: q("[data-notice]"), foot: q("[data-foot]"),
      clearSheet: q('[data-act="clear-sheet"]'), apply: q('[data-act="apply"]'),
      live: q("[data-live]"), handle: q("[data-drag]"), shead: q("[data-drag-head]") };
    s._tree = document.createElement("fieldset");
    s._tree.className = "tree";
    s._readCount();
    const root = s.shadowRoot;
    root.addEventListener("click", (e) => s._onClick(e));
    root.addEventListener("change", (e) => s._onChange(e));
    root.addEventListener("input", (e) => s._onInput(e));
    root.addEventListener("keydown", (e) => s._onKeydown(e));
    root.addEventListener("focusout", (e) => s._onFocusOut(e));
    s.$.dlg.addEventListener("cancel", (e) => {
      e.preventDefault();
      if (s._top()) s._discardClose("escape");
    });
    s.$.dlg.addEventListener("click", (e) => {
      if (e.target !== s.$.dlg || !s._top()) return;
      const r = s.$.dlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right ||
          e.clientY < r.top || e.clientY > r.bottom) s._discardClose("backdrop");
    });
    s._drag(s.$.handle); s._drag(s.$.shead);
    s._vv = () => {
      if (!s._sheetOpen || !window.visualViewport) return;
      s.$.dlg.style.blockSize = s.sheetVariant === "overlay" ? "" :
        Math.min(window.visualViewport.height * 0.92,
          window.visualViewport.height - 24) + "px";
    };
  }
  _place() {
    const s = this, sheet = s.presentation === "sheet";
    const host = s.shadowRoot.querySelector(
      `[data-tree-host="${sheet ? "sheet" : "inline"}"]`);
    if (s._tree.parentElement !== host) host.append(s._tree);
    s.$.panel.hidden = sheet;
    /* Design marker on the panel root; dialog keeps data-variant for
       sheet-variant and carries the same dv classes (state class
       `on` preserved), so both presentations share the identity. */
    const dv = s._design();
    s.$.panel.dataset.variant = dv ?? "default";
    for (const el of [s.$.panel, s.$.dlg]) {
      el.classList.remove("dv", ...DESIGN_VARIANTS.map((d) => "dv-" + d));
      if (dv) el.classList.add("dv", "dv-" + dv);
    }
    s.$.dlg.dataset.variant = s.sheetVariant;
    s.$.handle.hidden = s.sheetVariant === "overlay";
  }
  _onPresentation() {
    const s = this;
    if (s.presentation === "inline" && s._sheetOpen) {
      /* Dirty draft is neither dropped nor committed: pending bar. */
      s._closeDialog("presentation-switch", false);
    }
    s._place();
    s._render();
    if (s.presentation === "sheet" && s.hasAttribute("open") && !s._sheetOpen) {
      s._openSheet("programmatic");
    }
  }
  _stateKind(facets) {
    if (this.loading) return "loading";
    if (this.error) return "error";
    if (!facets || !facets.length) return "empty";
    return "ready";
  }
  _render() {
    const s = this;
    if (!s._built) return;
    s._place();
    const facets = s._facets(), kind = s._stateKind(facets);
    const loc = s._loc();
    const lang = loc === "bn" && (BN_REVIEWED ||
      (s._strings && Object.keys(s._strings).length)) ? "bn" : "en";
    s.$.panel.lang = lang; s.$.dlg.lang = lang;
    s._renderChrome(facets, kind);
    const sig = JSON.stringify([kind, s.disabled, s.currency, lang, s._loc(),
      facets && facets.map((g) => [g.id, g.label, g.kind, g.display, g.hint,
        g.collapsed, g.values?.map((v) => [v.id, v.label, v.icon, v.disabled, v.reason]),
        g.presets?.map((p) => [p.id, p.label]), g.bounds])]);
    if (sig !== s._sig) {
      s._sig = sig;
      s._buildTree(facets, kind);
    }
    s._patchTree(facets, kind);
  }
  _renderChrome(facets, kind) {
    const s = this, applied = s._applied(), current = s._current();
    const appliedN = activeCountOf(applied), currentN = activeCountOf(current);
    const lvl = s.headingLevel, tag = "h" + lvl;
    if (s.$.head.tagName.toLowerCase() !== tag) {
      const h = document.createElement(tag);
      h.className = "ttl"; h.dataset.h = ""; h.id = s._id + "-heading";
      s.$.head.replaceWith(h); s.$.head = h;
    }
    s.$.head.id = s._id + "-heading";
    s.$.head.textContent = s._t("label-heading");
    s.$.panel.setAttribute("role", "region");
    s.$.panel.setAttribute("aria-labelledby", s.$.head.id);
    const showClearInline = kind === "ready" && !s.disabled &&
      (s._draft ? currentN > 0 : appliedN > 0);
    s.$.clearInline.hidden = !showClearInline;
    s.$.clearInline.textContent = s._t("label-clear-all",
      { count: s._cnt(s._draft ? currentN : appliedN) });
    s.$.clearInline.setAttribute("aria-label", s.$.clearInline.textContent);
    s.$.active.hidden = !(kind === "ready" && appliedN > 0);
    s.$.active.textContent = s._t("label-active-count", { count: s._cnt(appliedN) });
    s.$.reason.hidden = !(s.disabled && s.disabledReason);
    s.$.reason.textContent = s.disabledReason || "";
    const pending = !!s._draft && s.presentation === "inline" && kind === "ready";
    s.$.pending.hidden = !pending;
    s.$.pendingApply.textContent = s._t("label-pending-apply");
    s.$.pendingDiscard.textContent = s._t("label-pending-discard");
    /* Sheet chrome */
    s.$.stitle.textContent = s._t("label-sheet-title", { count: s._cnt(currentN) });
    s.$.close.setAttribute("aria-label", s._t("label-close"));
    const footHidden = s.disabled;
    s.$.foot.hidden = footHidden;
    s.$.clearSheet.hidden = !(kind === "ready" && currentN > 0);
    s.$.clearSheet.textContent = s._t("label-clear-all", { count: s._cnt(currentN) });
    s.$.clearSheet.setAttribute("aria-label", s.$.clearSheet.textContent);
    const apply = s.$.apply;
    let label, spin = false;
    if (kind === "empty") label = s._t("label-close");
    else if (s._countState === "ready" && s._count > 0) {
      label = s._t("label-apply-count", { count: s._cnt(s._count) });
    } else if (s._countState === "ready") label = s._t("label-apply-zero");
    else if (s._countState === "pending") { label = s._t("label-apply-pending"); spin = s._spinOn; }
    else label = s._t("label-apply");
    apply.innerHTML = (spin
      ? `<span class="spin">${icon("spinner-arc", 20)}</span>` : "") +
      `<span>${esc(label)}</span>`;
    apply.setAttribute("aria-label", label);
    const blocked = kind === "loading" || !!s._priceErr;
    apply.setAttribute("aria-disabled", blocked ? "true" : "false");
    s.$.foot.setAttribute("aria-busy", s._countState === "pending" ? "true" : "false");
    if (s._sheetOpen && apply.offsetWidth > s._applyW) {
      s._applyW = apply.offsetWidth;
      apply.style.minInlineSize = s._applyW + "px";
    }
    const notice = kind === "ready" && s._countState === "unavailable";
    s.$.notice.hidden = !notice;
    if (notice) s.$.notice.querySelector("span").textContent =
      s._t("label-count-unavailable");
  }
  _buildTree(facets, kind) {
    const s = this, tree = s._tree;
    const focusKey = s._focusKey();
    const scrollTop = s.$.scroll.scrollTop;
    tree.disabled = s.disabled;
    tree.setAttribute("aria-busy", kind === "loading" ? "true" : "false");
    if (kind === "loading") {
      tree.innerHTML = `<div class="skel" role="status" aria-label="${esc(s._t("label-loading"))}">
        <i class="sh1"></i>${"<i class=\"sh2\"></i><i class=\"sr\"></i><i class=\"sr\"></i><i class=\"sr\"></i><i class=\"sr\"></i>".repeat(2)}</div>
        <p class="vh">${esc(s._t("label-loading"))}</p>`;
    } else if (kind === "error") {
      tree.innerHTML = `<div class="state err"><span class="sic">${icon("error-cross", 24)}</span>
        <p class="sh" role="heading" aria-level="${s.headingLevel + 1}">${esc(s._t("label-error-heading"))}</p>
        <p>${esc(s._t("label-error-body"))}</p>
        <button type="button" class="retry" data-act="retry">${esc(s._t("label-retry"))}</button>
        <slot name="error"></slot></div>`;
    } else if (kind === "empty") {
      tree.innerHTML = `<div class="state"><span class="sic">${icon("info-circle", 24)}</span>
        <p>${esc(s._t("label-empty"))}</p><slot name="empty"></slot></div>`;
    } else {
      tree.innerHTML = facets.map((g) => s._groupHtml(g)).join("");
    }
    s.$.scroll.scrollTop = scrollTop;
    s._restoreFocus(focusKey);
  }
  _groupHtml(g) {
    const s = this, gid = esc(g.id), bodyId = `${s._id}-${gid}-body`;
    let inner = "";
    if (g.hint) inner += `<p class="hint">${esc(g.hint)}</p>`;
    if (g.kind === "price") inner += s._priceHtml(g);
    else {
      if (g.values.length > 12) {
        inner += `<div class="search">${icon("search", 20)}
          <input type="search" data-search="${gid}" autocomplete="off"
            aria-label="${esc(s._t("label-search-facet", { group: g.label }))}"
            placeholder="${esc(s._t("label-search-facet", { group: g.label }))}">
          <button type="button" class="sclear" data-act="clear-search" data-g="${gid}"
            aria-label="${esc(s._t("label-clear-search", { group: g.label }))}" hidden>${icon("close", 16)}</button></div>
          <p class="nomatch" data-nomatch="${gid}" hidden></p>`;
      }
      const chips = g.display === "chips" && ["multi", "single"].includes(g.kind);
      inner += `<div class="${chips ? "chips" : "rows"}" data-rows="${gid}">` +
        g.values.map((v) => chips ? s._chipHtml(g, v) : s._rowHtml(g, v)).join("") + "</div>";
      if (g.values.length > 6) {
        inner += `<button type="button" class="more" data-act="more" data-g="${gid}"></button>`;
      }
    }
    return `<div class="group" role="group" data-group="${gid}">
      <button type="button" class="ghead" data-act="toggle-group" data-g="${gid}"
        aria-expanded="true" aria-controls="${bodyId}" aria-label="${esc(g.label)}">
        <span class="glab">${esc(g.label)}</span>
        <span class="badge" data-badge hidden></span>
        <span class="chev">${icon("chevron-down", 20)}</span></button>
      <div class="gbody" id="${bodyId}">${inner}</div></div>`;
  }
  _optionMeta(g, v, selected) {
    const hostOff = v.disabled === true && typeof v.reason === "string" && !!v.reason;
    const zeroOff = v.count === 0 && !selected;
    return { off: hostOff || zeroOff,
      reason: hostOff ? v.reason : zeroOff ? this._t("label-zero-reason") : null };
  }
  _countHtml(v) {
    return v.count === null || v.count === undefined ? "" :
      `<span class="ocount" aria-hidden="true" data-count>${esc(this._cnt(v.count))}</span>`;
  }
  _rowHtml(g, v) {
    const s = this, gid = esc(g.id), vid = esc(v.id);
    const reasonId = `${s._id}-${gid}-${vid}-reason`;
    let glyph, input;
    if (g.kind === "toggle") {
      glyph = `<span class="track" aria-hidden="true"><span class="thumb">${icon("check", 12)}</span></span>`;
      input = `<input type="checkbox" role="switch" data-opt data-g="${gid}" data-v="${vid}">`;
    } else if (g.kind === "multi") {
      glyph = `<span class="glyph" aria-hidden="true">${icon("check", 16)}</span>`;
      input = `<input type="checkbox" data-opt data-g="${gid}" data-v="${vid}">`;
    } else {
      glyph = `<span class="glyph radio" aria-hidden="true"></span>`;
      input = `<input type="radio" name="${s._id}-${gid}" data-opt data-g="${gid}" data-v="${vid}">`;
    }
    const star = g.kind === "rating"
      ? `<span class="ostar" data-star>${icon("star", 16)}</span>` : "";
    const oicon = v.icon ? `<span class="oicon">${icon(v.icon, 16)}</span>` : "";
    const labelFirst = g.kind === "toggle";
    const lab = `<span class="olab"><bdi>${esc(v.label)}</bdi>
      <span class="oreason" id="${reasonId}" data-reason hidden></span></span>`;
    return `<label class="row${g.kind === "toggle" ? " switch" : ""}" data-row="${gid}:${vid}">
      ${input}${labelFirst ? lab + glyph : glyph + oicon + lab}${star}${s._countHtml(v)}</label>`;
  }
  _chipHtml(g, v) {
    const s = this, gid = esc(g.id), vid = esc(v.id);
    const reasonId = `${s._id}-${gid}-${vid}-reason`;
    const inner = `<span class="chk">${icon("check", 16)}</span>` +
      (v.icon ? `<span class="oicon">${icon(v.icon, 16)}</span>` : "") +
      `<bdi>${esc(v.label)}</bdi>${s._countHtml(v)}` +
      `<span class="vh" id="${reasonId}" data-reason hidden></span>`;
    if (g.kind === "multi") {
      return `<button type="button" class="chip" data-chip data-g="${gid}" data-v="${vid}"
        aria-pressed="false">${inner}</button>`;
    }
    return `<label class="chip" data-row="${gid}:${vid}">
      <input type="radio" name="${s._id}-${gid}" data-opt data-g="${gid}" data-v="${vid}">${inner}</label>`;
  }
  _priceHtml(g) {
    const s = this, gid = esc(g.id);
    const presets = g.presets.length
      ? `<div class="chips" data-rows="${gid}">` + g.presets.map((p) =>
          `<label class="chip" data-row="${gid}:${esc(p.id)}">
            <input type="radio" name="${s._id}-${gid}" data-preset data-g="${gid}" data-v="${esc(p.id)}">
            <span class="chk">${icon("check", 16)}</span><bdi>${esc(p.label)}</bdi>${s._countHtml(p)}</label>`).join("") + "</div>"
      : "";
    const cur = s.currency === "BDT" ? "\u09F3" : s.currency;
    const field = (side, labelKey) => `<div class="pfield">
      <label for="${s._id}-${gid}-${side}">${esc(s._t(labelKey))}</label>
      <div class="pinput" data-pwrap="${side}"><span class="cur" aria-hidden="true">${esc(cur)}</span>
      <input id="${s._id}-${gid}-${side}" type="text" inputmode="numeric" dir="ltr"
        autocomplete="off" data-price="${side}" data-g="${gid}"></div></div>`;
    const bounds = g.bounds && (g.bounds.minPoisha != null || g.bounds.maxPoisha != null)
      ? `<p class="bounds">${esc(s._t("label-price-bounds", {
          min: s._money(g.bounds.minPoisha ?? 0),
          max: g.bounds.maxPoisha != null ? s._money(g.bounds.maxPoisha) : "" }))}</p>` : "";
    return presets + `<div class="price-fields">${field("min", "label-price-min")}
      <span class="dash" aria-hidden="true">–</span>${field("max", "label-price-max")}</div>
      ${bounds}<p class="perror" data-perror="${gid}" role="alert" hidden>${icon("error-cross", 16)}<span></span></p>`;
  }
  _selected(g, v, current) {
    const e = current[g.id];
    if (g.kind === "multi") return Array.isArray(e) && e.includes(v.id);
    if (g.kind === "toggle") return e === true;
    return e === v.id;
  }
  _patchTree(facets, kind) {
    const s = this;
    if (kind !== "ready") return;
    const current = s._current();
    for (const g of facets) {
      const groupEl = s._tree.querySelector(`[data-group="${globalThis.CSS.escape(g.id)}"]`);
      if (!groupEl) continue;
      const head = groupEl.querySelector(".ghead");
      const body = groupEl.querySelector(".gbody");
      if (!s._expanded.has(g.id)) s._expanded.set(g.id, !g.collapsed);
      const expanded = s.disabled ? true : s._expanded.get(g.id);
      head.setAttribute("aria-expanded", String(expanded));
      const n = groupCountOf(g, current);
      head.setAttribute("aria-label", n > 0
        ? s._t("label-group-selected", { group: g.label, count: s._cnt(n) }) : g.label);
      const badge = head.querySelector("[data-badge]");
      badge.hidden = n === 0;
      badge.textContent = s._cnt(n);
      body.hidden = !expanded;
      if (g.kind === "price") { s._patchPrice(g, groupEl, current); continue; }
      const query = s._search.get(g.id) || "";
      const searchInput = groupEl.querySelector("[data-search]");
      if (searchInput && document.activeElement !== searchInput &&
          s.shadowRoot.activeElement !== searchInput) searchInput.value = query;
      const clearBtn = groupEl.querySelector('[data-act="clear-search"]');
      if (clearBtn) clearBtn.hidden = !query;
      const folded = foldSearch(query);
      let matchCount = 0;
      const visible = new Set();
      g.values.forEach((v, i) => {
        const sel = s._selected(g, v, current);
        const match = !folded || foldSearch(v.label).includes(folded);
        if (match) matchCount++;
        if (folded) { if (match || sel) visible.add(v.id); }
        else if (s._showAll.has(g.id) || g.values.length <= 6 || i < 6 || sel) visible.add(v.id);
      });
      const nomatch = groupEl.querySelector("[data-nomatch]");
      if (nomatch) {
        nomatch.hidden = !(folded && matchCount === 0);
        nomatch.textContent = s._t("label-search-no-match", { query });
      }
      for (const v of g.values) {
        const sel = s._selected(g, v, current);
        const meta = s._optionMeta(g, v, sel);
        const chip = groupEl.querySelector(`[data-chip][data-v="${globalThis.CSS.escape(v.id)}"]`);
        const row = groupEl.querySelector(`[data-row="${globalThis.CSS.escape(g.id + ":" + v.id)}"]`);
        const el = chip || row;
        if (!el) continue;
        el.hidden = !visible.has(v.id);
        el.classList.toggle("sel", sel);
        el.classList.toggle("off", meta.off);
        const countEl = el.querySelector("[data-count]");
        if (countEl && v.count != null) countEl.textContent = s._cnt(v.count);
        const reasonEl = el.querySelector("[data-reason]");
        if (reasonEl) {
          reasonEl.hidden = !meta.reason;
          reasonEl.textContent = meta.reason || "";
        }
        const name = v.count != null
          ? s._t("label-option-count", { label: v.label, count: s._cnt(v.count) }) : v.label;
        if (chip) {
          chip.setAttribute("aria-pressed", String(sel));
          chip.setAttribute("aria-label", name);
          chip.setAttribute("aria-disabled", meta.off ? "true" : "false");
          if (meta.reason) chip.setAttribute("aria-describedby", reasonEl.id);
          else chip.removeAttribute("aria-describedby");
        } else {
          const input = el.querySelector("[data-opt]");
          input.checked = sel;
          input.setAttribute("aria-label", name);
          input.setAttribute("aria-disabled", meta.off ? "true" : "false");
          if (meta.reason) input.setAttribute("aria-describedby", reasonEl.id);
          else input.removeAttribute("aria-describedby");
          const star = el.querySelector("[data-star]");
          if (star) star.innerHTML = icon(sel ? "star-fill" : "star", 16);
        }
      }
      const more = groupEl.querySelector('[data-act="more"]');
      if (more) {
        const hiddenN = g.values.length - visible.size;
        more.hidden = !!folded || g.values.length <= 6;
        more.textContent = s._showAll.has(g.id)
          ? s._t("label-show-less")
          : s._t("label-show-more", { count: s._cnt(hiddenN) });
      }
    }
  }
  _patchPrice(g, groupEl, current) {
    const s = this, e = current[g.id];
    for (const p of g.presets) {
      const row = groupEl.querySelector(`[data-row="${globalThis.CSS.escape(g.id + ":" + p.id)}"]`);
      if (!row) continue;
      const sel = e?.presetId === p.id;
      const meta = s._optionMeta(g, p, sel);
      row.classList.toggle("sel", sel);
      row.classList.toggle("off", meta.off);
      const input = row.querySelector("[data-preset]");
      input.checked = sel;
      input.setAttribute("aria-disabled", meta.off ? "true" : "false");
      input.setAttribute("aria-label", p.count != null
        ? s._t("label-option-count", { label: p.label, count: s._cnt(p.count) }) : p.label);
      const countEl = row.querySelector("[data-count]");
      if (countEl && p.count != null) countEl.textContent = s._cnt(p.count);
    }
    const text = s._priceText[g.id];
    const err = s._priceErr?.gid === g.id ? s._priceErr : null;
    for (const side of ["min", "max"]) {
      const input = groupEl.querySelector(`[data-price="${side}"]`);
      const wrap = groupEl.querySelector(`[data-pwrap="${side}"]`);
      if (!input) continue;
      if (s.shadowRoot.activeElement !== input) {
        input.value = text ? text[side]
          : e && !e.presetId && e[side === "min" ? "minPricePoisha" : "maxPricePoisha"] != null
            ? bzMoney(e[side === "min" ? "minPricePoisha" : "maxPricePoisha"], "latn", false)
            : "";
      }
      input.setAttribute("aria-invalid", err ? "true" : "false");
      wrap.classList.toggle("bad", !!err);
    }
    const errEl = groupEl.querySelector("[data-perror]");
    if (errEl) {
      errEl.hidden = !err;
      if (err) errEl.querySelector("span").textContent = err.kind === "range"
        ? s._t("label-price-error-range",
            { min: s._money(err.min), max: s._money(err.max) })
        : s._t("label-price-error-invalid");
    }
  }
  _focusKey() {
    const a = this.shadowRoot?.activeElement;
    if (!a || !this._tree.contains(a)) return null;
    return { g: a.dataset?.g, v: a.dataset?.v, act: a.dataset?.act,
      search: a.dataset?.search, price: a.dataset?.price,
      start: a.selectionStart ?? null };
  }
  _restoreFocus(k) {
    if (!k || (!k.g && !k.act)) return;
    const s = this;
    let el = null;
    if (k.price) el = s._tree.querySelector(`[data-price="${k.price}"][data-g="${globalThis.CSS.escape(k.g)}"]`);
    else if (k.search) el = s._tree.querySelector(`[data-search="${globalThis.CSS.escape(k.search)}"]`);
    else if (k.v) el = s._tree.querySelector(
      `[data-g="${globalThis.CSS.escape(k.g)}"][data-v="${globalThis.CSS.escape(k.v)}"]`);
    else if (k.act) el = s._tree.querySelector(`[data-act="${k.act}"][data-g="${globalThis.CSS.escape(k.g || "")}"]`);
    if (el) {
      el.focus();
      if (k.start !== null && el.setSelectionRange) {
        try { el.setSelectionRange(k.start, k.start); } catch { /* noop */ }
      }
    }
  }
  /* Commit paths. Inline: emit request, host echo commits, else revert.
     Draft (sheet/pending): mutate draft, emit draft-change with seq. */
  _commit(next, source) {
    const s = this, facets = s._facets();
    next = canonicalValue(facets, next);
    if (s._draft) {
      if (eq(next, s._draft)) { s._render(); return; }
      s._draft = next;
      s._seq++;
      s._render();
      s._emit("bz-filter-draft-change", { scopeId: s.scopeId,
        draftValue: clone(next), value: clone(s._applied()),
        source: source === "clear-all" ? "clear-all" : "draft", seq: s._seq });
      s._render();
      return;
    }
    const prev = s._applied();
    if (eq(next, prev)) { s._render(); return; }
    s._emit("bz-filter-change", { scopeId: s.scopeId, value: clone(next),
      previousValue: clone(prev), source, currency: s.currency });
    s._render(); /* echo applied, or control reverts to applied state */
  }
  _toggleValue(g, v) {
    const s = this, current = clone(s._current());
    if (g.kind === "multi") {
      const arr = Array.isArray(current[g.id]) ? current[g.id] : [];
      current[g.id] = arr.includes(v.id)
        ? arr.filter((id) => id !== v.id) : [...arr, v.id];
    } else if (g.kind === "toggle") {
      if (current[g.id] === true) delete current[g.id];
      else current[g.id] = true;
    } else current[g.id] = v.id;
    return current;
  }
  _findOption(gid, vid) {
    const g = (this._facets() || []).find((x) => x.id === gid);
    if (!g) return {};
    const v = (g.values || g.presets || []).find((x) => x.id === vid);
    return { g, v };
  }
  _onClick(e) {
    const s = this;
    const btn = e.target.closest("[data-act]");
    const chip = e.target.closest("[data-chip]");
    if (chip) {
      if (s.disabled || chip.getAttribute("aria-disabled") === "true") return;
      const { g, v } = s._findOption(chip.dataset.g, chip.dataset.v);
      if (g && v) s._commit(s._toggleValue(g, v), "inline");
      return;
    }
    /* Disabled-but-focusable rows: activation is a no-op (audit B-05). */
    const row = e.target.closest("[data-row]");
    if (row && row.classList.contains("off")) { e.preventDefault(); return; }
    if (!btn) return;
    const act = btn.dataset.act;
    if (act === "toggle-group") {
      const gid = btn.dataset.g;
      s._expanded.set(gid, !(s._expanded.get(gid) ?? true));
      s._render();
    } else if (act === "more") {
      const gid = btn.dataset.g;
      if (s._showAll.has(gid)) s._showAll.delete(gid); else s._showAll.add(gid);
      s._render();
    } else if (act === "clear-search") {
      s._search.delete(btn.dataset.g);
      s._render();
      s._tree.querySelector(`[data-search="${globalThis.CSS.escape(btn.dataset.g)}"]`)?.focus();
    } else if (act === "retry") {
      s._emit("bz-filter-retry", { scopeId: s.scopeId, error: s.error });
    } else if (act === "clear-inline" || act === "clear-sheet") {
      if (s.disabled) return;
      const wasDraft = !!s._draft;
      s._commit({}, "clear-all");
      if (wasDraft) s._say(s._t("label-draft-cleared"));
    } else if (act === "close") {
      s._discardClose("close");
    } else if (act === "apply") {
      s._apply();
    } else if (act === "pending-apply") {
      s._applyPending();
    } else if (act === "pending-discard") {
      s._discardPending();
    }
  }
  _onChange(e) {
    const s = this, t = e.target;
    if (s.disabled) { s._render(); return; }
    if (t.matches("[data-opt]")) {
      const { g, v } = s._findOption(t.dataset.g, t.dataset.v);
      if (!g || !v) return;
      const sel = s._selected(g, v, s._current());
      if (s._optionMeta(g, v, sel).off) { s._render(); return; }
      /* Radio re-select of current value is a no-op via _commit eq. */
      s._commit(s._toggleValue(g, v), "inline");
    } else if (t.matches("[data-preset]")) {
      const { g, v } = s._findOption(t.dataset.g, t.dataset.v);
      if (!g || !v) return;
      const sel = s._current()[g.id]?.presetId === v.id;
      if (s._optionMeta(g, v, sel).off) { s._render(); return; }
      delete s._priceText[g.id];
      if (s._priceErr?.gid === g.id) s._priceErr = null;
      const next = clone(s._current());
      next[g.id] = { presetId: v.id };
      s._commit(next, "inline");
    }
  }
  _onInput(e) {
    const s = this, t = e.target;
    if (t.matches("[data-search]")) {
      s._search.set(t.dataset.search, t.value);
      s._render();
      const again = s._tree.querySelector(
        `[data-search="${globalThis.CSS.escape(t.dataset.search)}"]`);
      if (again && s.shadowRoot.activeElement !== again) {
        again.focus();
        again.setSelectionRange(again.value.length, again.value.length);
      }
    } else if (t.matches("[data-price]")) {
      const gid = t.dataset.g;
      const cur = s._priceText[gid] || { min: "", max: "" };
      cur[t.dataset.price] = t.value;
      s._priceText[gid] = cur;
    }
  }
  _onKeydown(e) {
    const s = this, t = e.target;
    if (s._sheetOpen && e.key === "Tab") s._trapTab(e);
    if (t.matches?.("[data-price]") && e.key === "Enter") {
      e.preventDefault();
      s._commitPrice(t.dataset.g);
    }
  }
  _onFocusOut(e) {
    const t = e.target;
    if (t.matches?.("[data-price]")) {
      const next = e.relatedTarget;
      if (next?.dataset?.price && next.dataset.g === t.dataset.g) return;
      this._commitPrice(t.dataset.g);
    }
  }
  _parseAmount(text) {
    const cleaned = bzFold(String(text ?? ""))
      .replace(/[\u09F3,\s]/g, "").replace(/^[A-Za-z]{3}/, "");
    if (cleaned === "") return { empty: true };
    const m = /^(\d+)(?:\.(\d{1,2}))?$/.exec(cleaned);
    if (!m) return { invalid: true };
    const poisha = Number(m[1]) * 100 + Number((m[2] || "").padEnd(2, "0"));
    if (!Number.isSafeInteger(poisha)) return { invalid: true };
    return { poisha };
  }
  _commitPrice(gid) {
    const s = this;
    const text = s._priceText[gid];
    if (!text) return;
    const min = s._parseAmount(text.min), max = s._parseAmount(text.max);
    const next = clone(s._current());
    if (min.invalid || max.invalid) {
      s._priceErr = { gid, kind: "invalid" };
      s._render();
      return;
    }
    if (min.empty && max.empty) {
      delete next[gid];
      delete s._priceText[gid];
      if (s._priceErr?.gid === gid) s._priceErr = null;
      s._commit(next, "inline");
      return;
    }
    const minP = min.empty ? null : min.poisha;
    const maxP = max.empty ? null : max.poisha;
    if (minP !== null && maxP !== null && minP > maxP) {
      s._priceErr = { gid, kind: "range", min: minP, max: maxP };
      s._render();
      return;
    }
    if (s._priceErr?.gid === gid) s._priceErr = null;
    delete s._priceText[gid];
    next[gid] = { minPricePoisha: minP, maxPricePoisha: maxP };
    s._commit(next, "inline");
  }
  _apply() {
    const s = this, kind = s._stateKind(s._facets());
    if (kind === "empty") { s._discardClose("close"); return; }
    if (kind === "loading" || kind === "error") return;
    if (s._priceErr) { s._priceBlock(); return; }
    const draft = s._draft ?? s._applied(), prev = s._applied();
    s._draft = null;
    if (!eq(draft, prev)) {
      s._emit("bz-filter-change", { scopeId: s.scopeId, value: clone(draft),
        previousValue: clone(prev), source: "apply", currency: s.currency });
    }
    s._closeDialog("apply", true);
  }
  _priceBlock() {
    const s = this;
    const input = s._tree.querySelector(
      `[data-price="min"][data-g="${globalThis.CSS.escape(s._priceErr.gid)}"]`);
    input?.focus();
    s._say(s._priceErr.kind === "range"
      ? s._t("label-price-error-range",
          { min: s._money(s._priceErr.min), max: s._money(s._priceErr.max) })
      : s._t("label-price-error-invalid"));
  }
  _applyPending() {
    const s = this;
    if (s._priceErr) { s._priceBlock(); return; }
    const draft = s._draft, prev = s._applied();
    s._draft = null;
    if (draft && !eq(draft, prev)) {
      s._emit("bz-filter-change", { scopeId: s.scopeId, value: clone(draft),
        previousValue: clone(prev), source: "apply", currency: s.currency });
    }
    s._render();
  }
  _discardPending() {
    const s = this;
    if (!s._draft) return;
    const discarded = s._draft, retained = s._applied();
    s._draft = null;
    s._priceErr = null; s._priceText = {};
    if (!eq(discarded, retained)) {
      s._emit("bz-filter-discard", { scopeId: s.scopeId,
        draftValue: clone(discarded), value: clone(retained),
        reason: "pending-discard" });
      s._say(s._t("label-discarded", { count: s._cnt(activeCountOf(retained)) }));
    }
    s._render();
  }
  /* Sheet lifecycle */
  _top() {
    const entries = bzStack().entries;
    return entries[entries.length - 1]?.id === this._id;
  }
  _deepActive() {
    let el = document.activeElement;
    while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
    return el;
  }
  _openSheet(source) {
    const s = this;
    if (!s.isConnected || s._sheetOpen) return;
    if (!s._invoker || !s._invoker.isConnected) {
      const deep = s._deepActive();
      if (deep && deep !== document.body && !s.contains(deep)) s._invoker = deep;
    }
    if (!s._draft) s._draft = clone(s._applied());
    s._priceErr = null; s._priceText = {}; s._applyW = 0;
    s.$.apply.style.minInlineSize = "";
    s._closeToken++;
    bzRegister({ id: s._id, kind: "filter-panel",
      close: (r) => s._discardClose(r || "close"), isTop: () => s._top() });
    s._inertSiblings();
    s._sheetOpen = true;
    s._place();
    s._render();
    if (!s.$.dlg.open) s.$.dlg.showModal();
    s.$.stitle.focus();
    requestAnimationFrame(() => s.$.dlg.classList.add("on"));
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", s._vv);
      s._vv();
    }
    void source; /* open intent belongs to the toolbar; no re-emission */
  }
  _programmaticClose() {
    const s = this;
    /* Cancelable close: host may veto a programmatic close only. */
    const ok = s._emit("bz-filter-close",
      { scopeId: s.scopeId, reason: "discard", source: "programmatic" }, true);
    if (!ok) {
      s._suppressOpenAttr = true;
      s.setAttribute("open", "");
      s._suppressOpenAttr = false;
      return;
    }
    s._discardClose("close", true);
  }
  _discardClose(reason, closeAlreadyEmitted = false) {
    const s = this;
    if (!s._sheetOpen) return;
    const discarded = s._draft, retained = s._applied();
    s._draft = null;
    s._priceErr = null; s._priceText = {};
    if (discarded && !eq(discarded, retained)) {
      s._emit("bz-filter-discard", { scopeId: s.scopeId,
        draftValue: clone(discarded), value: clone(retained), reason });
      s._say(s._t("label-discarded", { count: s._cnt(activeCountOf(retained)) }));
    }
    s._closeDialog("discard", true, closeAlreadyEmitted);
  }
  _closeDialog(reason, returnFocus, closeAlreadyEmitted = false) {
    const s = this;
    if (!s._sheetOpen) { s._render(); return; }
    s._sheetOpen = false;
    s.$.dlg.classList.remove("on");
    s.$.dlg.style.transform = "";
    s.$.dlg.style.blockSize = "";
    if (window.visualViewport) {
      window.visualViewport.removeEventListener("resize", s._vv);
    }
    const token = ++s._closeToken;
    const finish = () => {
      if (token !== s._closeToken) return; /* reopened meanwhile */
      if (s.$.dlg.open) s.$.dlg.close();
      bzRemove(s._id);
      s._restoreInert();
      if (s.hasAttribute("open")) {
        s._suppressOpenAttr = true;
        s.removeAttribute("open");
        s._suppressOpenAttr = false;
      }
      if (!closeAlreadyEmitted) {
        s._emit("bz-filter-close", { scopeId: s.scopeId, reason,
          source: reason === "apply" ? "apply" : reason });
      }
      if (returnFocus) s._returnFocus();
      s._render();
    };
    if (s._reduced()) finish();
    else setTimeout(finish, 260);
  }
  _reduced() {
    return this.motion === "reduce" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  _inertSiblings() {
    const s = this;
    s._inerted = [];
    let node = s;
    while (node && node !== document.body) {
      const parent = node.parentElement || node.getRootNode()?.host;
      if (!parent) break;
      for (const sib of parent.children) {
        if (sib !== node && "inert" in sib) {
          s._inerted.push([sib, sib.inert]);
          sib.inert = true;
        }
      }
      node = parent;
    }
  }
  _restoreInert() {
    for (const [el, v] of this._inerted || []) el.inert = v;
    this._inerted = [];
  }
  _returnFocus() {
    const s = this;
    let t = s._invoker;
    if (!t || !t.isConnected) {
      t = document.querySelector("[data-bz-filter-trigger]") ||
        document.querySelector("main h1[tabindex='-1'], h1[tabindex='-1'], main h2[tabindex='-1']");
    }
    if (t?.isConnected && typeof t.focus === "function") t.focus();
  }
  _trapTab(e) {
    const s = this;
    const items = [];
    const walk = (root) => {
      for (const el of root.querySelectorAll("a[href],button,input,select,textarea,summary,[contenteditable],[tabindex],audio[controls],video[controls],slot")) {
        if (el.tagName === "SLOT") {
          for (const a of el.assignedElements()) { if (a.tabIndex >= 0 && !a.disabled && a.getClientRects().length) items.push(a); walk(a.shadowRoot || a); }
          continue;
        }
        if (el.tabIndex < 0 || el.disabled || el.closest("[hidden]")) continue;
        if (el.getClientRects().length) items.push(el);
      }
    };
    walk(s.$.dlg);
    if (!items.length) { e.preventDefault(); s.$.stitle.focus(); return; }
    const i = items.indexOf(s.shadowRoot.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); items.at(-1).focus(); }
    else if (!e.shiftKey && (i === items.length - 1 || i < 0)) {
      e.preventDefault(); items[0].focus();
    }
  }
  _drag(el) {
    const s = this;
    let y0 = null, dy = 0;
    el.addEventListener("pointerdown", (e) => {
      if (!s._sheetOpen || s.sheetVariant === "overlay") return;
      if (e.target.closest("button")) return;
      y0 = e.clientY; dy = 0;
      el.setPointerCapture?.(e.pointerId);
    });
    el.addEventListener("pointermove", (e) => {
      if (y0 === null) return;
      dy = Math.max(0, e.clientY - y0);
      s.$.dlg.style.transition = "none";
      s.$.dlg.style.transform = `translateY(${dy}px)`;
    });
    const end = () => {
      if (y0 === null) return;
      y0 = null;
      s.$.dlg.style.transition = "";
      if (dy > 140 && s._top()) s._discardClose("drag");
      else s.$.dlg.style.transform = "";
      dy = 0;
    };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
  }
}
for (const key of LABEL_KEYS) {
  Object.defineProperty(BzFilterPanel.prototype, camel(key), {
    get() { return this.getAttribute(key); },
    set(v) { this._setAttr(key, v); },
    configurable: true, enumerable: true,
  });
}
if (!customElements.get("bz-filter-panel")) {
  customElements.define("bz-filter-panel", BzFilterPanel);
}
export { BzFilterPanel };
