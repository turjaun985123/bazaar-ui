/* bz-search-bar: one APG combobox (list autocomplete, manual
   selection) over grouped host-supplied suggestions. Recent,
   trending and sponsored groups are host assertions only: absent
   data renders absent, the component invents no suggestion, stores
   no history (no storage, cookies or network), and never opens a
   microphone or camera -- voice/camera are request events for the
   host. Bangla/Banglish matching is the host/provider contract;
   labels render verbatim, digit folding (bzFold, R-04 ranges) is
   used only to locate an exact-substring match for emphasis, and
   the typed query is never rewritten. Bangla built-ins are draft
   (BN_REVIEWED=false): bn locale renders labelled English fallback
   (lang="en") unless host strings/labels supplied; zero emoji.
   variant: loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay; absent/unknown=default. */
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
   stroke): the component-search-bar section 3 set plus generic.
   close is canonical (no x key); chevron-right flips in RTL, the
   rest keep. A cat-* item key falls back to generic: section 3
   fixes the embedded set, so no category bodies ship here. */
const ICONS = Object.freeze({
  search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.4 15.4L20.5 20.5"/>',
  close: '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
  mic: '<path d="M9.2 6.3a2.8 2.8 0 0 1 5.6 0v5a2.8 2.8 0 0 1-5.6 0Z"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5v3M8.5 20.5h7"/>',
  camera: '<path d="M9 7l1.3-2.8h3.4L15 7"/><path d="M6 7h12a2.5 2.5 0 0 1 2.5 2.5v8A2.5 2.5 0 0 1 18 20H6a2.5 2.5 0 0 1-2.5-2.5v-8A2.5 2.5 0 0 1 6 7Z"/><circle cx="12" cy="13.5" r="3.2"/>',
  clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.4V12l3.4 2"/>',
  "chevron-right": '<path d="M9.5 6l6 6-6 6"/>',
  "error-cross": '<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
  "info-circle": '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
  "spinner-arc": '<path d="M12 4.4A7.6 7.6 0 1 1 4.4 12"/>',
  generic: '<path d="M7.5 3.9h9a3.6 3.6 0 0 1 3.6 3.6v9a3.6 3.6 0 0 1-3.6 3.6h-9a3.6 3.6 0 0 1-3.6-3.6v-9a3.6 3.6 0 0 1 3.6-3.6Z" stroke-dasharray="3.4 2.6"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
});
const icon = (k, s) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"${k === "chevron-right" ? ' data-flip=""' : ""}>${ICONS[k] || ICONS.generic}</svg>`;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/* bz-strings:begin */
const STRINGS = {
  en: {
    label: "Search products, brands and shops",
    placeholder: "Search products, brands and shops",
    submit: "Search", clear: "Clear search",
    voice: "Search by voice", camera: "Search by image",
    listboxLabel: "Search suggestions",
    recentHeading: "Recent searches", trendingHeading: "Search activity",
    suggestedHeading: "Suggested searches", liveHeading: "Suggestions",
    categoryHeading: "Categories", shopHeading: "Shops",
    sponsoredHeading: "Sponsored", sponsoredWord: "Sponsored",
    clearHistory: "Clear recent searches",
    emptySubmitHint: "Type a product, brand or shop to search",
    cleared: "Search cleared",
    loading: "Searching for suggestions",
    stillSearching: "Still searching for {query}",
    searchAnyway: "Press Enter to search anyway",
    noSuggestions: "No suggestions for {query}",
    searchFor: "Search for {query}",
    suggestionsAvailableOne: "{count} suggestion available",
    suggestionsAvailable: "{count} suggestions available",
    suggestionsShown: "{count} suggestions shown",
    retry: "Retry",
    providerError: "Suggestions could not be loaded.",
    provenance: "{source} · updated {time}",
    voiceListening: "Listening. Speak now.",
    voiceProcessing: "Processing your voice search.",
    cameraProcessing: "Processing your image search.",
  },
  bn: {
    label: "পণ্য, ব্র্যান্ড ও দোকান খুঁজুন",
    placeholder: "পণ্য, ব্র্যান্ড ও দোকান খুঁজুন",
    submit: "খুঁজুন", clear: "খোঁজা মুছুন",
    voice: "কণ্ঠে খুঁজুন", camera: "ছবি দিয়ে খুঁজুন",
    listboxLabel: "খোঁজার পরামর্শ",
    recentHeading: "সাম্প্রতিক খোঁজা", trendingHeading: "ট্রেন্ডিং",
    suggestedHeading: "প্রস্তাবিত খোঁজা", liveHeading: "পরামর্শ",
    categoryHeading: "বিভাগ", shopHeading: "দোকান",
    sponsoredHeading: "স্পনসর করা", sponsoredWord: "স্পনসর করা",
    clearHistory: "সাম্প্রতিক খোঁজা মুছুন",
    emptySubmitHint: "খুঁজতে পণ্য, ব্র্যান্ড বা দোকানের নাম লিখুন",
    cleared: "খোঁজা মোছা হয়েছে",
    loading: "পরামর্শ খোঁজা হচ্ছে",
    stillSearching: "{query} এখনও খোঁজা হচ্ছে",
    searchAnyway: "যেভাবেই হোক খুঁজতে এন্টার চাপুন",
    noSuggestions: "{query} এর জন্য কোনো পরামর্শ নেই",
    searchFor: "{query} খুঁজুন",
    suggestionsAvailableOne: "{count}টি পরামর্শ আছে",
    suggestionsAvailable: "{count}টি পরামর্শ আছে",
    suggestionsShown: "{count}টি পরামর্শ দেখানো হচ্ছে",
    retry: "আবার চেষ্টা করুন",
    providerError: "পরামর্শ লোড করা যায়নি।",
    provenance: "{source} · হালনাগাদ {time}",
    voiceListening: "শুনছি। এখন বলুন।",
    voiceProcessing: "আপনার কণ্ঠের খোঁজা প্রক্রিয়া করা হচ্ছে।",
    cameraProcessing: "আপনার ছবির খোঁজা প্রক্রিয়া করা হচ্ছে।",
  },
};
const BN_REVIEWED = false; /* draft Bangla never renders: labelled English fallback */
/* bz-strings:end */
/* Every string is attribute-overridable (label/placeholder directly,
   the rest as <kebab>-label) and via the strings property. */
const LABEL_ATTRS = {
  label: "label", placeholder: "placeholder", submit: "submit-label",
  clear: "clear-label", voice: "voice-label", camera: "camera-label",
  listboxLabel: "listbox-label", recentHeading: "recent-heading-label",
  trendingHeading: "trending-heading-label",
  suggestedHeading: "suggested-heading-label",
  liveHeading: "live-heading-label",
  categoryHeading: "category-heading-label",
  shopHeading: "shop-heading-label",
  sponsoredHeading: "sponsored-heading-label",
  sponsoredWord: "sponsored-word-label",
  clearHistory: "clear-history-label",
  emptySubmitHint: "empty-submit-hint-label", cleared: "cleared-label",
  loading: "loading-label", stillSearching: "still-searching-label",
  searchAnyway: "search-anyway-label",
  noSuggestions: "no-suggestions-label", searchFor: "search-for-label",
  suggestionsAvailableOne: "suggestions-available-one-label",
  suggestionsAvailable: "suggestions-available-label",
  suggestionsShown: "suggestions-shown-label", retry: "retry-label",
  providerError: "provider-error-label", provenance: "provenance-label",
  voiceListening: "voice-listening-label",
  voiceProcessing: "voice-processing-label",
  cameraProcessing: "camera-processing-label",
};
const KINDS = ["header", "hero", "inline"];
const DESIGN_VARIANTS = ["loud-bazaar", "premium-river", "neo-brutal",
  "rickshaw-art", "swiss-grid", "night-market", "deal-machine", "soft-clay"];
const TRENDING_KIND = Object.keys({ trending: 0 })[0];
const GROUP_KINDS = ["recent", TRENDING_KIND, "suggested", "live", "category", "shop", "sponsored"];
const EMPTY_ORDER = ["recent", TRENDING_KIND, "suggested", "sponsored"];
const TYPING_ORDER = ["live", "category", "shop", "sponsored"];
const ATTRS = [
  "kind", "variant", "hint", "name", "disabled",
  "loading", "submit-pending", "error", "suggestions-error",
  "voice", "camera", "voice-state", "camera-state",
  "voice-error", "camera-error", "min-query-length", "max-length",
  "autocomplete", "locale", "numerals", "motion",
  "theme", "label", "placeholder", "submit-label",
  "clear-label", "voice-label", "camera-label", "listbox-label",
  "recent-heading-label", "trending-heading-label", "suggested-heading-label", "live-heading-label",
  "category-heading-label", "shop-heading-label", "sponsored-heading-label", "sponsored-word-label",
  "clear-history-label", "empty-submit-hint-label", "cleared-label", "loading-label",
  "still-searching-label", "search-anyway-label", "no-suggestions-label", "search-for-label",
  "suggestions-available-one-label", "suggestions-available-label", "suggestions-shown-label", "retry-label",
  "provider-error-label", "provenance-label", "voice-listening-label", "voice-processing-label",
  "camera-processing-label",
];
let SEQ = 0;
const graphemes = (s) => {
  s = String(s);
  try {
    if (typeof Intl !== "undefined" && Intl.Segmenter)
      return [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s)].map((x) => x.segment);
  } catch { /* fall through */ }
  return Array.from(s);
};
const intAttr = (v, min) => {
  if (v == null || !/^-?[0-9]+$/.test(String(v).trim())) return null;
  const n = Number(v);
  return Number.isSafeInteger(n) && n >= min ? n : null;
};
/* Alias block (R-02 applied form): private aliases with light-dark()
   fallbacks carrying canonical seat-85 values. Raw hex lives only
   here. Known limit: explicit theme does not override host-set
   --bz-* tokens on ancestors. */
const CSS = `:host{color-scheme:light;display:block;container-type:inline-size;container-name:bz-shell;
--_surface:var(--bz-surface,light-dark(#FFFDF7,#1E1C1A));
--_muted:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));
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
--_focus-inner:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));
--_focus-ring:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));
--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;
--_sp1:var(--bz-space-1,0.125rem);--_sp2:var(--bz-space-2,.25rem);--_sp10:var(--bz-space-10,2.5rem);--_sp3:var(--bz-space-3,.375rem);
--_sp4:var(--bz-space-4,.5rem);--_sp5:var(--bz-space-5,.75rem);
--_sp6:var(--bz-space-6,1rem);--_sp7:var(--bz-space-7,1.25rem);
--_ch:var(--bz-control-h,max(44px,3rem));
--_chpri:var(--bz-control-h-primary,max(44px,3.5rem));
--_r-sm:var(--bz-radius-sm,8px);--_r-md:var(--bz-radius-md,12px);
--_r-lg:var(--bz-radius-lg,16px);--_r-pill:var(--bz-radius-pill,999px);
--_r-round:var(--bz-radius-round,50%);--_period-spinner:var(--bz-period-spinner,900ms);
--_d2:var(--bz-duration-2,180ms);
--_ease-enter:var(--bz-ease-enter,cubic-bezier(0.2, 0, 0, 1));
--_shadow:var(--bz-shadow-3,0 4px 8px rgb(23 32 28/.08),0 12px 32px rgb(23 32 28/.14));
--_z:var(--bz-z-popover,200);
font-family:var(--_font);color:var(--_text)}
@media(prefers-color-scheme:dark){:host{color-scheme:dark}}
:host([theme="dark"]){color-scheme:dark}
:host([theme="light"]){color-scheme:light}
*{box-sizing:border-box}[hidden]{display:none!important}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0}
.vh{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.ic{flex:none;display:block}
:host(:dir(rtl)) [data-flip]{transform:scaleX(-1)}
.wrap{position:relative}
slot[name="label"]::slotted(*){display:block;margin-block-end:var(--_sp4);font-size:0.875rem;font-weight:600;line-height:1.45}
form.shell{display:flex;align-items:center;min-block-size:var(--_ch);
background:var(--_surface);border:1px solid var(--_border-strong);
border-radius:var(--_r-pill);overflow:hidden}
form.shell.hero{min-block-size:var(--_chpri)}
form.shell.inline{border-radius:var(--_r-md)}
@media(hover:hover) and (pointer:fine){
form.shell:hover{border-color:var(--_text-muted)}}
form.shell:focus-within{border-color:var(--_focus-ring);
box-shadow:inset 0 0 0 1px var(--_focus-ring),0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring)}
form.shell.err{border-color:var(--_danger);box-shadow:inset 0 0 0 1px var(--_danger)}
form.shell.err:focus-within{box-shadow:inset 0 0 0 1px var(--_danger),0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring)}
form.shell.dis{background:var(--_muted);border-color:var(--_border)}
.lead{display:grid;place-items:center;flex:none;inline-size:44px;color:var(--_text-muted)}
form.shell:focus-within .lead{color:var(--_primary-text)}
input{flex:1;min-inline-size:0;border:0;outline:0;background:transparent;
padding-block:var(--_sp4);padding-inline:0;font:inherit;font-size:1rem;
line-height:1.4;color:var(--_text);text-align:start}
input::placeholder{color:var(--_text-muted);text-overflow:ellipsis}
input::-webkit-search-cancel-button{display:none}
input:disabled{color:var(--_text-muted);-webkit-text-fill-color:var(--_text-muted)}
.cluster{display:flex;flex:none;align-items:center}
.ghost{flex:none;inline-size:44px;block-size:44px;display:grid;place-items:center;
border-radius:var(--_r-round);color:var(--_text-muted)}
.ghost:hover{background:var(--_muted);color:var(--_text)}
.ghost:active{background:var(--_primary-soft);color:var(--_primary-text);transform:scale(.97)}
.ghost.on{background:var(--_primary-soft);color:var(--_primary-text)}
.ghost.bad{color:var(--_danger-text)}
.ghost:disabled{color:var(--_text-muted);cursor:not-allowed;background:none;transform:none}
.ghost:focus-visible,.submit:focus-visible,.foot button:focus-visible,.retry:focus-visible{
outline:3px solid var(--_focus-ring);outline-offset:-2px;
box-shadow:inset 0 0 0 4px var(--_focus-inner)}
.submit{flex:none;align-self:stretch;min-inline-size:48px;display:inline-flex;
align-items:center;justify-content:center;gap:var(--_sp4);
padding-inline:var(--_sp7);background:var(--_primary);color:var(--_on-primary);
font-size:0.9375rem;font-weight:700;line-height:1.45}
.submit:hover{background:var(--_primary-hover)}
.submit:active{background:var(--_primary-hover);transform:scale(.99)}
.submit .slab{display:none}
.submit:disabled{background:var(--_muted);color:var(--_text-muted);cursor:not-allowed}
.submit[aria-disabled="true"]{cursor:progress}
@container bz-shell (min-width:560px){.submit .slab{display:inline}}
@container bz-shell (min-width:480px){form.shell.hero .submit .slab{display:inline}}
.spin{display:grid;place-items:center;animation:bzspin var(--_period-spinner) linear infinite}
@keyframes bzspin{to{transform:rotate(360deg)}}
.hint{margin:var(--_sp3) var(--_sp6) 0;font-size:0.8125rem;line-height:1.5;color:var(--_text-muted)}
.ferr{display:flex;gap:var(--_sp3);align-items:flex-start;margin:var(--_sp3) var(--_sp6) 0;
font-size:0.875rem;font-weight:500;line-height:1.5;color:var(--_danger-text)}
.ferr .ic{margin-block-start:var(--_sp1)}
.panel{position:absolute;inset-inline:0;inset-block-start:calc(100% + var(--_sp2));
z-index:var(--_z);background:var(--_overlay);border:1px solid var(--_border);
border-radius:var(--_r-lg);box-shadow:var(--_shadow);padding:var(--_sp2);
max-block-size:min(70dvh,30rem);overflow-y:auto;overscroll-behavior:contain;
animation:bzpop var(--_d2) var(--_ease-enter)}
@keyframes bzpop{from{opacity:0;transform:translateY(4px) scale(.98)}}
.group+.group{border-block-start:1px solid var(--_border);margin-inline-start:calc(var(--_sp10) + var(--_sp2))}
.group+.group .ghead,.group+.group .opt{margin-inline-start:calc(-1*calc(var(--_sp10) + var(--_sp2)))}
.ghead{padding:var(--_sp4) var(--_sp5);font-size:0.75rem;font-weight:600;
line-height:1.5;color:var(--_text-muted);text-transform:uppercase;letter-spacing:.04em}
.bn .ghead{text-transform:none;letter-spacing:0}
.prov{display:flex;gap:var(--_sp3);align-items:center;text-transform:none;
letter-spacing:0;font-size:0.8125rem;font-weight:400}
.prov .ic{color:var(--_primary-text)}
.opt{position:relative;display:flex;align-items:center;gap:var(--_sp4);
min-block-size:var(--_ch);padding:var(--_sp4) var(--_sp5);
border-radius:var(--_r-sm);cursor:pointer;color:var(--_text)}
.opt .oic{flex:none;display:grid;place-items:center;color:var(--_text-muted)}
.opt:hover{background:var(--_muted)}
.opt[aria-selected="true"]{background:var(--_primary-soft);font-weight:600}
.opt[aria-selected="true"]::before{content:"";position:absolute;inset-inline-start:0;
inset-block:var(--_sp3);inline-size:3px;border-radius:3px;background:var(--_primary)}
.otext{flex:1;min-inline-size:0}
.prim{display:block;font-size:0.9375rem;line-height:1.5;white-space:nowrap;
overflow:hidden;text-overflow:ellipsis;overflow-wrap:anywhere}
.bn .prim{line-height:1.65}
.sec{display:block;font-size:0.8125rem;line-height:1.5;color:var(--_text-muted);
white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
mark{background:var(--_primary-soft);color:inherit;font-weight:600;
text-decoration:underline;text-decoration-color:var(--_primary-text);
text-underline-offset:2px}
.meta{flex:none;font-size:0.8125rem;line-height:1.5;color:var(--_text-muted);white-space:nowrap}
.spon{flex:none;font-size:0.6875rem;font-weight:700;line-height:1.4;color:var(--_text-muted)}
.chev{flex:none;display:grid;place-items:center;color:var(--_text-muted)}
.row{display:flex;gap:var(--_sp4);align-items:center;padding:var(--_sp5);
font-size:0.875rem;line-height:1.5;color:var(--_text-muted)}
.row .ic{color:var(--_primary-text)}
.row.errrow{background:var(--_danger-tint);border-radius:var(--_r-sm);color:var(--_text)}
.row.errrow .ic{color:var(--_danger-text)}
.row .grow{flex:1;min-inline-size:0}
.retry,.foot button{min-block-size:44px;padding-inline:var(--_sp5);
border-radius:var(--_r-sm);font-size:0.875rem;font-weight:600;color:var(--_primary-text)}
.retry:hover,.foot button:hover{background:var(--_muted)}
.foot{display:flex;flex-wrap:wrap;gap:var(--_sp4);align-items:center;
border-block-start:1px solid var(--_border);padding:var(--_sp4) var(--_sp5)}
:host(.bz-paused) .spin,:host(.bz-paused) .spin .ic,:host(.bz-paused) .skel i{animation-play-state:paused}
@media(prefers-reduced-motion:reduce){
.panel{animation:none}.spin{animation:none}
.ghost:active,.submit:active{transform:none}}
:host([motion="reduce"]) .panel,:host([motion="reduce"]) .spin{animation:none}
:host([motion="reduce"]) .ghost:active,:host([motion="reduce"]) .submit:active{transform:none}
@media(forced-colors:active){
form.shell{background:Field;color:FieldText;border:1.5px solid FieldText}
form.shell:focus-within{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}
input{color:FieldText}input::placeholder{color:GrayText}
.panel{background:Canvas;color:CanvasText;border:2px solid CanvasText;box-shadow:none}
.opt[aria-selected="true"]{background:Highlight;color:HighlightText}
.opt[aria-selected="true"] .meta,.opt[aria-selected="true"] .sec,
.opt[aria-selected="true"] .spon,.opt[aria-selected="true"] .oic{color:HighlightText}
mark{background:none;color:inherit;font-weight:700;text-decoration:underline}
.ghost{border:1px solid ButtonBorder;color:ButtonText}
.submit{background:ButtonFace;color:ButtonText;border:1px solid ButtonBorder}
.ghead,.prov,.meta,.sec,.spon,.hint,.row{color:CanvasText}
.ferr,.row.errrow{color:CanvasText;background:none}
form.shell.dis,input:disabled,.submit:disabled{color:GrayText;border-color:GrayText}}

[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(forced-colors:active){[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
.meta{overflow:hidden;text-overflow:ellipsis;min-inline-size:0;max-inline-size:100%}
/* Design variants: .wrap[data-variant] marker; default above
   unchanged, kind stays orthogonal. Shell + panel only; the
   slotted label keeps its own design. */
.wrap{--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-sand:#FFE7CF;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-mint:#E8F7EE;--_v-mint-soft:#BFE0D6;--_v-teal-soft:#C7F0EA;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;--_v-amber-soft:#FFE3B3;--_v-amber-dark:#E08A00;--_v-gold-pale:#FFF3CF;--_v-gold2:#FFE0A1;--_v-peach-soft:#FFD9C7;--_accent:var(--bz-accent,#F0A202);}
.wrap.dv form.shell{border-width:2px}
.wrap.dv .submit{font-weight:800;transition:transform var(--_d2) var(--_ease-enter)}
.wrap.dv .ghost{transition:transform var(--_d2) var(--_ease-enter)}
.wrap.dv .panel{border-width:2px;padding:var(--_sp3)}
.wrap.dv .opt{border-radius:14px}
.wrap.dv .ghead{font-weight:800}
.wrap.dv .spon{border-radius:999px;padding:var(--_sp1) var(--_sp3);text-transform:uppercase;letter-spacing:.06em}
.wrap.dv .hint{font-weight:600}
.wrap.dv .ghost:focus-visible,.wrap.dv .submit:focus-visible{outline:3px solid currentColor;outline-offset:-3px;box-shadow:none}
.wrap.dv .retry:focus-visible,.wrap.dv .foot button:focus-visible{outline:3px solid currentColor;outline-offset:2px;box-shadow:none}
@container bz-shell (max-width:479px){.wrap.dv .submit{padding-inline:var(--_sp5)}}
@container bz-shell (min-width:900px){.wrap.dv input{font-size:1.0625rem}.wrap.dv .opt{padding:var(--_sp4) var(--_sp6)}}
.dv-loud-bazaar form.shell{background:linear-gradient(180deg,var(--_v-cream),var(--_v-mint-soft));border:2px solid var(--_primary);border-radius:34px 34px 16px 16px;box-shadow:0 14px 28px color-mix(in srgb,var(--_v-marigold) 42%,transparent);color:var(--_text)}
.dv-loud-bazaar form.shell:focus-within{border-color:var(--_v-pink);box-shadow:inset 0 0 0 1px var(--_v-pink),0 0 0 3px color-mix(in srgb,var(--_v-pink) 32%,transparent),0 14px 28px color-mix(in srgb,var(--_v-marigold) 42%,transparent)}
.dv-loud-bazaar .lead{inline-size:38px;block-size:38px;margin-inline-start:var(--_sp2);border:2px solid var(--_v-gold);border-radius:50% 50% 12px 12px;background:var(--_v-marigold);color:var(--_danger-text)}
.dv-loud-bazaar input{padding-inline-start:var(--_sp3);font-weight:600;color:var(--_text)}
.dv-loud-bazaar input::placeholder{color:var(--_primary-text)}
.dv-loud-bazaar .ghost{color:var(--_danger-text)}
.dv-loud-bazaar .ghost:hover{background:var(--_v-gold-soft);color:var(--_danger-text)}
.dv-loud-bazaar .ghost.on{background:var(--_v-gold-soft);color:var(--_primary-text)}
.dv-loud-bazaar .submit{margin:var(--_sp2);border-radius:999px;background:linear-gradient(135deg,var(--_accent),var(--_v-amber-dark));color:var(--_v-ink);box-shadow:0 8px 18px color-mix(in srgb,var(--_v-marigold) 48%,transparent);text-transform:uppercase;letter-spacing:.05em}
.dv-loud-bazaar .submit:hover{background:linear-gradient(135deg,var(--_v-marigold),var(--_v-amber-dark))}
.dv-loud-bazaar .panel{background:var(--_v-cream);border-color:var(--_primary);border-radius:26px 26px 16px 16px;box-shadow:0 20px 40px color-mix(in srgb,var(--_v-marigold) 36%,transparent);color:var(--_text)}
.dv-loud-bazaar .ghead{display:inline-block;margin:var(--_sp2) var(--_sp3);padding:var(--_sp2) var(--_sp4);border-radius:999px;background:var(--_v-teal-soft);color:var(--_danger-text);letter-spacing:.1em}
.dv-loud-bazaar .group+.group{border-block-start-color:color-mix(in srgb,var(--_v-marigold) 55%,transparent)}
.dv-loud-bazaar .opt:hover{background:var(--_v-gold-soft)}
.dv-loud-bazaar .opt[aria-selected="true"]{background:linear-gradient(90deg,var(--_v-marigold),var(--_v-gold-soft));color:var(--_v-ink)}
.dv-loud-bazaar .opt[aria-selected="true"]::before{background:var(--_danger-text)}
.dv-loud-bazaar .opt[aria-selected="true"] .meta,.dv-loud-bazaar .opt[aria-selected="true"] .sec,.dv-loud-bazaar .opt[aria-selected="true"] .oic{color:var(--_v-ink)}
.dv-loud-bazaar mark{background:var(--_v-paper);text-decoration-color:var(--_v-red)}
.dv-loud-bazaar .spon{background:var(--_v-marigold);color:var(--_v-ink)}
.dv-loud-bazaar .meta{color:var(--_primary-text);font-weight:700}
.dv-loud-bazaar .row{color:var(--_primary-text)}
.dv-loud-bazaar .foot{border-block-start-color:color-mix(in srgb,var(--_v-marigold) 55%,transparent)}
.dv-loud-bazaar .foot button,.dv-loud-bazaar .retry{color:var(--_danger-text)}
.dv-loud-bazaar .foot button:hover,.dv-loud-bazaar .retry:hover{background:var(--_v-gold-soft)}
.dv-loud-bazaar .hint{color:var(--_primary-text)}
.dv-premium-river form.shell{background:color-mix(in srgb,var(--_primary) 78%,var(--_v-night));border:1px solid color-mix(in srgb,var(--_accent) 44%,transparent);border-radius:8px;box-shadow:0 18px 36px color-mix(in srgb,var(--_v-night) 38%,transparent);color:var(--_v-cream)}
.dv-premium-river form.shell:focus-within{border-color:var(--_accent);box-shadow:inset 0 0 0 1px var(--_accent),0 0 0 3px color-mix(in srgb,var(--_accent) 28%,transparent),0 18px 36px color-mix(in srgb,var(--_v-night) 38%,transparent)}
.dv-premium-river .lead{color:var(--_accent)}
.dv-premium-river form.shell:focus-within .lead{color:var(--_accent)}
.dv-premium-river input{font-family:serif;font-size:1.0625rem;color:var(--_v-cream)}
.dv-premium-river input::placeholder{color:color-mix(in srgb,var(--_v-cream) 62%,var(--_primary))}
.dv-premium-river .ghost{color:var(--_v-cream)}
.dv-premium-river .ghost:hover{background:color-mix(in srgb,var(--_v-cream) 10%,transparent);color:var(--_accent)}
.dv-premium-river .ghost.on{background:color-mix(in srgb,var(--_accent) 18%,transparent);color:var(--_accent)}
.dv-premium-river .submit{background:var(--_accent);color:var(--_v-ink);font-family:serif;text-transform:uppercase;letter-spacing:.13em;padding-inline:var(--_sp6)}
.dv-premium-river .submit:hover{background:var(--_v-gold2)}
.dv-premium-river .panel{background:color-mix(in srgb,var(--_primary) 76%,var(--_v-night));border:1px solid color-mix(in srgb,var(--_accent) 40%,transparent);border-radius:8px;box-shadow:0 22px 44px color-mix(in srgb,var(--_v-night) 42%,transparent);color:var(--_v-cream)}
.dv-premium-river .ghead{color:var(--_accent);letter-spacing:.18em}
.dv-premium-river .prov{color:color-mix(in srgb,var(--_v-cream) 72%,var(--_primary))}
.dv-premium-river .group+.group{border-block-start-color:color-mix(in srgb,var(--_accent) 28%,transparent)}
.dv-premium-river .opt{color:var(--_v-cream);border-radius:4px}
.dv-premium-river .opt .oic,.dv-premium-river .chev{color:var(--_accent)}
.dv-premium-river .prim{font-family:serif;font-size:1rem}
.dv-premium-river .sec,.dv-premium-river .meta{color:color-mix(in srgb,var(--_v-cream) 68%,var(--_primary))}
.dv-premium-river .opt:hover{background:color-mix(in srgb,var(--_v-cream) 7%,transparent)}
.dv-premium-river .opt[aria-selected="true"]{background:var(--_accent);color:var(--_v-ink)}
.dv-premium-river .opt[aria-selected="true"]::before{background:var(--_v-cream)}
.dv-premium-river .opt[aria-selected="true"] .meta,.dv-premium-river .opt[aria-selected="true"] .sec,.dv-premium-river .opt[aria-selected="true"] .oic{color:var(--_v-ink)}
.dv-premium-river mark{background:transparent;color:var(--_accent);text-decoration-color:var(--_accent);text-decoration-thickness:2px}
.dv-premium-river .opt[aria-selected="true"] mark{color:var(--_v-ink);text-decoration-color:var(--_v-ink)}
.dv-premium-river .spon{background:var(--_v-gold2);color:var(--_v-ink)}
.dv-premium-river .row{color:color-mix(in srgb,var(--_v-cream) 75%,var(--_primary))}
.dv-premium-river .row .ic{color:var(--_accent)}
.dv-premium-river .row.errrow{background:var(--_v-pink-soft);color:var(--_v-ink)}
.dv-premium-river .row.errrow .ic{color:var(--_v-red)}
.dv-premium-river .foot{border-block-start-color:color-mix(in srgb,var(--_accent) 30%,transparent)}
.dv-premium-river .foot button,.dv-premium-river .retry{color:var(--_accent);letter-spacing:.08em;text-transform:uppercase}
.dv-premium-river .foot button:hover,.dv-premium-river .retry:hover{background:color-mix(in srgb,var(--_v-cream) 8%,transparent)}
.dv-premium-river .hint{color:var(--_primary-text)}
.dv-neo-brutal form.shell{background:var(--_v-paper);border:3px solid var(--_v-ink);border-radius:0;box-shadow:6px 6px 0 var(--_v-ink);color:var(--_v-ink);margin-block-end:var(--_sp4)}
.dv-neo-brutal form.shell:focus-within{border-color:var(--_v-ink);box-shadow:6px 6px 0 var(--_v-ink),inset 0 0 0 2px var(--_v-pink)}
.dv-neo-brutal .lead{align-self:stretch;inline-size:48px;background:var(--_v-yellow);color:var(--_v-ink);border-inline-end:3px solid var(--_v-ink)}
.dv-neo-brutal form.shell:focus-within .lead{color:var(--_v-ink)}
.dv-neo-brutal input{padding-inline-start:var(--_sp4);font-weight:800;text-transform:uppercase;letter-spacing:.02em;color:var(--_v-ink)}
.dv-neo-brutal input::placeholder{color:color-mix(in srgb,var(--_v-ink) 60%,var(--_v-paper))}
.dv-neo-brutal .ghost{border-radius:0;border:2px solid var(--_v-ink);background:var(--_v-lilac-soft);color:var(--_v-ink);margin-inline-end:var(--_sp2)}
.dv-neo-brutal .ghost:hover{background:var(--_v-yellow);color:var(--_v-ink)}
.dv-neo-brutal .ghost.on{background:var(--_v-pink);color:var(--_v-cream)}
.dv-neo-brutal .ghost.bad{background:var(--_v-pink-soft);color:var(--_v-red)}
.dv-neo-brutal .submit{background:var(--_v-pink);color:var(--_v-cream);border-inline-start:3px solid var(--_v-ink);text-transform:uppercase;letter-spacing:.06em}
.dv-neo-brutal .submit:hover{background:var(--_v-ink);color:var(--_v-yellow)}
.dv-neo-brutal .panel{background:var(--_v-paper);border:3px solid var(--_v-ink);border-radius:0;box-shadow:8px 8px 0 var(--_v-ink);color:var(--_v-ink)}
.dv-neo-brutal .ghead{display:inline-block;margin:var(--_sp2) var(--_sp3);padding:var(--_sp2) var(--_sp4);border:2px solid var(--_v-ink);background:var(--_v-blue-soft);color:var(--_v-ink);letter-spacing:.1em}
.dv-neo-brutal .group:nth-child(2) .ghead{background:var(--_v-green-soft)}
.dv-neo-brutal .group:nth-child(3) .ghead{background:var(--_v-pink-soft)}
.dv-neo-brutal .group:nth-child(4) .ghead{background:var(--_v-lilac-soft)}
.dv-neo-brutal .group:nth-child(5) .ghead{background:var(--_v-amber-soft)}
.dv-neo-brutal .group+.group{border-block-start:3px solid var(--_v-ink)}
.dv-neo-brutal .opt{border-radius:0;color:var(--_v-ink)}
.dv-neo-brutal .opt .oic{inline-size:32px;block-size:32px;background:var(--_v-teal-soft);border:2px solid var(--_v-ink);color:var(--_v-ink)}
.dv-neo-brutal .sec{color:color-mix(in srgb,var(--_v-ink) 72%,var(--_v-paper))}
.dv-neo-brutal .opt:hover{background:var(--_v-yellow)}
.dv-neo-brutal .opt[aria-selected="true"]{background:var(--_v-pink);color:var(--_v-cream)}
.dv-neo-brutal .opt[aria-selected="true"]::before{background:var(--_v-ink)}
.dv-neo-brutal .opt[aria-selected="true"] .meta,.dv-neo-brutal .opt[aria-selected="true"] .sec{color:var(--_v-cream)}
.dv-neo-brutal .opt[aria-selected="true"] .oic{background:var(--_v-cream);color:var(--_v-ink)}
.dv-neo-brutal mark{background:var(--_v-ink);color:var(--_v-yellow);text-decoration-color:var(--_v-yellow)}
.dv-neo-brutal .spon{background:var(--_v-ink);color:var(--_v-yellow);border-radius:0}
.dv-neo-brutal .meta{color:var(--_v-ink);font-weight:800}
.dv-neo-brutal .row{color:var(--_v-ink)}
.dv-neo-brutal .row.errrow{background:var(--_v-peach-soft);color:var(--_v-ink);border:2px solid var(--_v-ink);border-radius:0}
.dv-neo-brutal .foot{border-block-start:3px solid var(--_v-ink)}
.dv-neo-brutal .foot button,.dv-neo-brutal .retry{color:var(--_v-ink);text-transform:uppercase;letter-spacing:.06em;text-decoration:underline;border-radius:0}
.dv-neo-brutal .foot button:hover,.dv-neo-brutal .retry:hover{background:var(--_v-yellow)}
.dv-neo-brutal .hint{color:var(--_v-ink);text-transform:uppercase;letter-spacing:.08em;font-size:.75rem}
.dv-rickshaw-art form.shell{background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_primary) 78px 104px) top/100% 10px no-repeat,linear-gradient(180deg,var(--_v-paper),var(--_v-gold-pale));border:2px solid color-mix(in srgb,var(--_v-green) 55%,transparent);border-radius:20px;box-shadow:0 14px 28px color-mix(in srgb,var(--_v-green) 25%,transparent);color:var(--_text);padding-block-start:var(--_sp5)}
.dv-rickshaw-art form.shell:focus-within{border-color:var(--_v-red);box-shadow:inset 0 0 0 1px var(--_v-red),0 0 0 3px color-mix(in srgb,var(--_v-red) 25%,transparent),0 14px 28px color-mix(in srgb,var(--_v-green) 25%,transparent)}
.dv-rickshaw-art .lead{inline-size:38px;block-size:38px;margin-inline-start:var(--_sp3);border:2px dashed var(--_v-gold);border-radius:50%;background:var(--_v-green);color:var(--_v-cream)}
.dv-rickshaw-art form.shell:focus-within .lead{color:var(--_v-cream)}
.dv-rickshaw-art input{padding-inline-start:var(--_sp3);font-weight:600;color:var(--_text)}
.dv-rickshaw-art input::placeholder{color:var(--_v-green-dark)}
.dv-rickshaw-art .ghost{color:var(--_v-red)}
.dv-rickshaw-art .ghost:hover{background:var(--_v-gold-pale);color:var(--_v-red)}
.dv-rickshaw-art .ghost.on{background:var(--_v-mint);color:var(--_v-green-dark)}
.dv-rickshaw-art .submit{margin:var(--_sp2);border-radius:13px;background:linear-gradient(135deg,var(--_v-green),var(--_v-green-dark));color:var(--_v-cream);box-shadow:0 4px 0 var(--_v-green-dark);text-transform:uppercase;letter-spacing:.04em}
.dv-rickshaw-art .submit:hover{background:linear-gradient(135deg,var(--_v-green-dark),var(--_v-green))}
.dv-rickshaw-art .panel{background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_primary) 78px 104px) top/100% 10px no-repeat,var(--_v-paper);border-color:color-mix(in srgb,var(--_v-green) 50%,transparent);border-radius:20px;box-shadow:0 20px 40px color-mix(in srgb,var(--_v-green) 22%,transparent);color:var(--_text);padding-block-start:calc(var(--_sp5) + var(--_sp3))}
.dv-rickshaw-art .ghead{color:var(--_v-red);letter-spacing:.1em}
.dv-rickshaw-art .group+.group{border-block-start:2px dashed color-mix(in srgb,var(--_v-green) 40%,transparent)}
.dv-rickshaw-art .opt .oic{color:var(--_v-green)}
.dv-rickshaw-art .opt:hover{background:var(--_v-mint)}
.dv-rickshaw-art .opt[aria-selected="true"]{background:var(--_v-red);color:var(--_v-cream)}
.dv-rickshaw-art .opt[aria-selected="true"]::before{background:var(--_v-gold)}
.dv-rickshaw-art .opt[aria-selected="true"] .meta,.dv-rickshaw-art .opt[aria-selected="true"] .sec,.dv-rickshaw-art .opt[aria-selected="true"] .oic{color:var(--_v-cream)}
.dv-rickshaw-art mark{background:var(--_v-gold-pale);text-decoration-color:var(--_v-green)}
.dv-rickshaw-art .spon{background:var(--_v-green);color:var(--_v-cream)}
.dv-rickshaw-art .meta{color:var(--_v-green-dark);font-weight:700}
.dv-rickshaw-art .row{color:var(--_v-green-dark)}
.dv-rickshaw-art .foot{border-block-start:2px dashed color-mix(in srgb,var(--_v-green) 35%,transparent)}
.dv-rickshaw-art .foot button,.dv-rickshaw-art .retry{color:var(--_v-red)}
.dv-rickshaw-art .foot button:hover,.dv-rickshaw-art .retry:hover{background:var(--_v-mint)}
.dv-rickshaw-art .hint{color:var(--_v-green-dark)}
.dv-swiss-grid form.shell{background:var(--_v-paper);border:2px solid var(--_v-ink);border-block-start:8px solid var(--_v-swiss);border-radius:0;box-shadow:none;color:var(--_v-ink)}
.dv-swiss-grid form.shell:focus-within{border-color:var(--_v-ink);border-block-start-color:var(--_v-swiss);box-shadow:inset 0 0 0 2px var(--_v-swiss)}
.dv-swiss-grid .lead{align-self:stretch;inline-size:48px;background:var(--_v-swiss);color:var(--_v-cream)}
.dv-swiss-grid form.shell:focus-within .lead{color:var(--_v-cream)}
.dv-swiss-grid input{padding-inline-start:var(--_sp4);font-weight:600;letter-spacing:-.01em;color:var(--_v-ink)}
.dv-swiss-grid input::placeholder{color:color-mix(in srgb,var(--_v-ink) 55%,var(--_v-paper))}
.dv-swiss-grid .ghost{border-radius:0;color:var(--_v-ink)}
.dv-swiss-grid .ghost:hover{background:var(--_v-grey);color:var(--_v-ink)}
.dv-swiss-grid .ghost.on{background:var(--_v-ink);color:var(--_v-paper)}
.dv-swiss-grid .ghost.bad{color:var(--_v-swiss)}
.dv-swiss-grid .submit{background:var(--_v-ink);color:var(--_v-paper);text-transform:uppercase;letter-spacing:.08em}
.dv-swiss-grid .submit:hover{background:var(--_v-swiss)}
.dv-swiss-grid .panel{background:var(--_v-paper);border:2px solid var(--_v-ink);border-radius:0;box-shadow:8px 8px 0 var(--_v-grey);color:var(--_v-ink)}
.dv-swiss-grid .ghead{color:var(--_v-ink);border-inline-start:6px solid var(--_v-swiss);padding-inline-start:var(--_sp4);letter-spacing:.14em}
.dv-swiss-grid .group+.group{border-block-start:2px solid var(--_v-ink)}
.dv-swiss-grid .opt{border-radius:0;color:var(--_v-ink)}
.dv-swiss-grid .opt .oic{color:var(--_v-ink)}
.dv-swiss-grid .opt:hover{background:var(--_v-grey)}
.dv-swiss-grid .opt[aria-selected="true"]{background:var(--_v-swiss);color:var(--_v-cream)}
.dv-swiss-grid .opt[aria-selected="true"]::before{background:var(--_v-ink)}
.dv-swiss-grid .opt[aria-selected="true"] .meta,.dv-swiss-grid .opt[aria-selected="true"] .sec,.dv-swiss-grid .opt[aria-selected="true"] .oic{color:var(--_v-cream)}
.dv-swiss-grid mark{background:var(--_v-grey);text-decoration-color:var(--_v-swiss);text-decoration-thickness:3px}
.dv-swiss-grid .spon{background:var(--_v-swiss);color:var(--_v-cream);border-radius:0}
.dv-swiss-grid .meta{color:var(--_v-ink);font-weight:700}
.dv-swiss-grid .row{color:var(--_v-ink)}
.dv-swiss-grid .row.errrow{background:var(--_v-grey);color:var(--_v-ink);border-inline-start:6px solid var(--_v-swiss);border-radius:0}
.dv-swiss-grid .foot{border-block-start:2px solid var(--_v-ink)}
.dv-swiss-grid .foot button,.dv-swiss-grid .retry{color:var(--_v-ink);text-transform:uppercase;letter-spacing:.06em;border-radius:0}
.dv-swiss-grid .foot button:hover,.dv-swiss-grid .retry:hover{background:var(--_v-grey)}
.dv-swiss-grid .hint{color:var(--_v-ink);text-transform:uppercase;letter-spacing:.08em;font-size:.75rem}
.dv-night-market form.shell{background:linear-gradient(135deg,var(--_v-night),var(--_v-indigo));border:1px solid color-mix(in srgb,var(--_v-violet) 48%,transparent);border-radius:18px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 30%,transparent),0 18px 40px color-mix(in srgb,var(--_v-magenta) 24%,transparent);color:var(--_v-cream)}
.dv-night-market form.shell:focus-within{border-color:var(--_v-magenta);box-shadow:inset 0 0 0 1px var(--_v-magenta),0 0 0 3px color-mix(in srgb,var(--_v-magenta) 30%,transparent),0 18px 44px color-mix(in srgb,var(--_v-violet) 42%,transparent)}
.dv-night-market .lead{color:var(--_v-lilac)}
.dv-night-market form.shell:focus-within .lead{color:var(--_v-lilac)}
.dv-night-market input{font-weight:600;color:var(--_v-cream)}
.dv-night-market input::placeholder{color:color-mix(in srgb,var(--_v-cream) 60%,var(--_v-indigo))}
.dv-night-market .ghost{color:var(--_v-cream)}
.dv-night-market .ghost:hover{background:color-mix(in srgb,var(--_v-cream) 10%,transparent);color:var(--_v-lilac)}
.dv-night-market .ghost.on{background:color-mix(in srgb,var(--_v-violet) 36%,transparent);color:var(--_v-cream)}
.dv-night-market .ghost.bad{color:var(--_v-pink-soft)}
.dv-night-market .submit{margin:var(--_sp2);border-radius:14px;background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream);box-shadow:0 12px 26px color-mix(in srgb,var(--_v-magenta) 38%,transparent);text-transform:uppercase;letter-spacing:.05em}
.dv-night-market .submit:hover{background:linear-gradient(90deg,var(--_v-magenta),var(--_v-violet))}
.dv-night-market .panel{background:linear-gradient(160deg,var(--_v-night),var(--_v-indigo));border:1px solid color-mix(in srgb,var(--_v-violet) 42%,transparent);border-radius:18px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 28%,transparent),0 24px 48px color-mix(in srgb,var(--_v-magenta) 28%,transparent);color:var(--_v-cream)}
.dv-night-market .ghead{color:var(--_v-lilac);letter-spacing:.16em}
.dv-night-market .prov{color:color-mix(in srgb,var(--_v-cream) 70%,var(--_v-violet))}
.dv-night-market .group+.group{border-block-start-color:color-mix(in srgb,var(--_v-violet) 30%,transparent)}
.dv-night-market .opt{color:var(--_v-cream)}
.dv-night-market .opt .oic,.dv-night-market .chev{color:var(--_v-lilac)}
.dv-night-market .sec,.dv-night-market .meta{color:color-mix(in srgb,var(--_v-cream) 66%,var(--_v-violet))}
.dv-night-market .opt:hover{background:color-mix(in srgb,var(--_v-cream) 8%,transparent)}
.dv-night-market .opt[aria-selected="true"]{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream)}
.dv-night-market .opt[aria-selected="true"]::before{background:var(--_v-cream)}
.dv-night-market .opt[aria-selected="true"] .meta,.dv-night-market .opt[aria-selected="true"] .sec,.dv-night-market .opt[aria-selected="true"] .oic{color:var(--_v-cream)}
.dv-night-market mark{background:transparent;color:var(--_v-lilac);text-decoration-color:var(--_v-magenta);text-decoration-thickness:2px}
.dv-night-market .spon{background:var(--_v-magenta);color:var(--_v-cream)}
.dv-night-market .row{color:color-mix(in srgb,var(--_v-cream) 75%,var(--_v-violet))}
.dv-night-market .row .ic{color:var(--_v-lilac)}
.dv-night-market .row.errrow{background:var(--_v-pink-soft);color:var(--_v-ink);border-radius:12px}
.dv-night-market .row.errrow .ic{color:var(--_v-red)}
.dv-night-market .foot{border-block-start-color:color-mix(in srgb,var(--_v-violet) 35%,transparent)}
.dv-night-market .foot button,.dv-night-market .retry{color:var(--_v-lilac)}
.dv-night-market .foot button:hover,.dv-night-market .retry:hover{background:color-mix(in srgb,var(--_v-cream) 8%,transparent)}
.dv-night-market .hint{color:var(--_v-violet)}
.dv-deal-machine form.shell{background:var(--_v-cream2);border:2px solid var(--_v-orange);border-radius:10px;box-shadow:0 12px 26px color-mix(in srgb,var(--_v-orange) 22%,transparent);color:var(--_v-ink)}
.dv-deal-machine form.shell:focus-within{border-color:var(--_v-orange-soft);box-shadow:inset 0 0 0 1px var(--_v-orange),0 0 0 3px color-mix(in srgb,var(--_v-orange) 28%,transparent),0 12px 26px color-mix(in srgb,var(--_v-orange) 22%,transparent)}
.dv-deal-machine .lead{color:var(--_v-orange)}
.dv-deal-machine form.shell:focus-within .lead{color:var(--_v-orange)}
.dv-deal-machine input{font-weight:700;font-size:1rem;color:var(--_v-ink)}
.dv-deal-machine input::placeholder{color:color-mix(in srgb,var(--_v-ink) 58%,var(--_v-cream2))}
.dv-deal-machine .ghost{color:var(--_v-orange)}
.dv-deal-machine .ghost:hover{background:var(--_v-sand);color:var(--_v-orange)}
.dv-deal-machine .ghost.on{background:var(--_v-orange);color:var(--_v-cream)}
.dv-deal-machine .ghost.bad{color:var(--_v-red)}
.dv-deal-machine .submit{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));color:var(--_v-ink);text-transform:uppercase;font-style:italic;letter-spacing:.04em;gap:var(--_sp2)}
.dv-deal-machine .submit:hover{background:linear-gradient(135deg,var(--_v-orange),var(--_v-orange-soft))}
.dv-deal-machine .panel{background:var(--_v-cream2);border-color:var(--_v-orange);border-radius:12px;box-shadow:0 18px 36px color-mix(in srgb,var(--_v-orange) 20%,transparent);color:var(--_v-ink);padding:var(--_sp2)}
.dv-deal-machine .ghead{color:var(--_v-orange);letter-spacing:.1em}
.dv-deal-machine .group+.group{border-block-start:2px dashed var(--_v-sand)}
.dv-deal-machine .opt{padding:var(--_sp3) var(--_sp4);border-radius:9px;color:var(--_v-ink)}
.dv-deal-machine .opt .oic{color:var(--_v-orange)}
.dv-deal-machine .opt:hover{background:var(--_v-sand)}
.dv-deal-machine .opt[aria-selected="true"]{background:var(--_v-orange);color:var(--_v-cream)}
.dv-deal-machine .opt[aria-selected="true"]::before{background:var(--_v-yellow)}
.dv-deal-machine .opt[aria-selected="true"] .meta,.dv-deal-machine .opt[aria-selected="true"] .sec,.dv-deal-machine .opt[aria-selected="true"] .oic{color:var(--_v-cream)}
.dv-deal-machine mark{background:var(--_v-yellow);color:var(--_v-ink);text-decoration-color:var(--_v-orange)}
.dv-deal-machine .spon{background:var(--_v-yellow);color:var(--_v-ink)}
.dv-deal-machine .meta{color:var(--_v-orange);font-weight:800}
.dv-deal-machine .row{color:var(--_v-ink)}
.dv-deal-machine .foot{border-block-start:2px dashed var(--_v-sand)}
.dv-deal-machine .foot button,.dv-deal-machine .retry{color:var(--_v-orange);text-transform:uppercase;letter-spacing:.05em}
.dv-deal-machine .foot button:hover,.dv-deal-machine .retry:hover{background:var(--_v-sand)}
.dv-deal-machine .hint{color:var(--_v-orange);text-transform:uppercase;letter-spacing:.06em;font-size:.75rem}
.dv-soft-clay form.shell{background:var(--_v-clay-bg);border:1px solid var(--_v-clay-pale);border-radius:999px;box-shadow:inset 0 6px 14px color-mix(in srgb,var(--_v-cream) 65%,transparent),inset 0 -8px 16px color-mix(in srgb,var(--_v-clay) 14%,transparent),0 16px 32px color-mix(in srgb,var(--_v-clay) 20%,transparent);color:var(--_v-clay-ink)}
.dv-soft-clay form.shell:focus-within{border-color:var(--_v-clay);box-shadow:inset 0 0 0 1px var(--_v-clay),0 0 0 3px color-mix(in srgb,var(--_v-clay) 25%,transparent),0 16px 32px color-mix(in srgb,var(--_v-clay) 20%,transparent)}
.dv-soft-clay .lead{inline-size:38px;block-size:38px;margin-inline-start:var(--_sp2);border-radius:50%;background:var(--_v-paper);color:var(--_v-clay);box-shadow:0 8px 18px color-mix(in srgb,var(--_v-clay) 22%,transparent)}
.dv-soft-clay form.shell:focus-within .lead{color:var(--_v-clay)}
.dv-soft-clay input{padding-inline-start:var(--_sp3);font-weight:600;color:var(--_v-clay-ink)}
.dv-soft-clay input::placeholder{color:color-mix(in srgb,var(--_v-clay) 72%,var(--_v-clay-bg))}
.dv-soft-clay .ghost{color:var(--_v-clay)}
.dv-soft-clay .ghost:hover{background:var(--_v-clay-pale);color:var(--_v-clay)}
.dv-soft-clay .ghost.on{background:var(--_v-clay-soft);color:var(--_v-clay-ink)}
.dv-soft-clay .ghost.bad{color:var(--_v-red)}
.dv-soft-clay .submit{margin:var(--_sp2);border-radius:999px;background:var(--_v-clay-ink);color:var(--_v-clay-bg);letter-spacing:.03em;box-shadow:0 12px 24px color-mix(in srgb,var(--_v-clay-ink) 30%,transparent)}
.dv-soft-clay .submit:hover{background:var(--_v-clay);color:var(--_v-cream)}
.dv-soft-clay .panel{background:var(--_v-clay-bg);border-color:var(--_v-clay-pale);border-radius:28px;box-shadow:0 20px 40px color-mix(in srgb,var(--_v-clay) 22%,transparent);color:var(--_v-clay-ink)}
.dv-soft-clay .ghead{color:var(--_v-clay);letter-spacing:.1em}
.dv-soft-clay .group+.group{border-block-start-color:var(--_v-clay-pale)}
.dv-soft-clay .opt{border-radius:18px;color:var(--_v-clay-ink)}
.dv-soft-clay .opt .oic{color:var(--_v-clay)}
.dv-soft-clay .sec{color:color-mix(in srgb,var(--_v-clay-ink) 68%,var(--_v-clay-bg))}
.dv-soft-clay .opt:hover{background:var(--_v-clay-pale)}
.dv-soft-clay .opt[aria-selected="true"]{background:var(--_v-clay-ink);color:var(--_v-clay-bg)}
.dv-soft-clay .opt[aria-selected="true"]::before{background:var(--_v-clay-soft)}
.dv-soft-clay .opt[aria-selected="true"] .meta,.dv-soft-clay .opt[aria-selected="true"] .sec,.dv-soft-clay .opt[aria-selected="true"] .oic{color:var(--_v-clay-bg)}
.dv-soft-clay mark{background:var(--_v-clay-soft);text-decoration-color:var(--_v-clay)}
.dv-soft-clay .spon{background:var(--_v-clay-pale);color:var(--_v-clay)}
.dv-soft-clay .meta{color:var(--_v-clay);font-weight:700}
.dv-soft-clay .row{color:color-mix(in srgb,var(--_v-clay-ink) 75%,var(--_v-clay-bg))}
.dv-soft-clay .foot{border-block-start-color:var(--_v-clay-pale)}
.dv-soft-clay .foot button,.dv-soft-clay .retry{color:var(--_v-clay);border-radius:999px}
.dv-soft-clay .foot button:hover,.dv-soft-clay .retry:hover{background:var(--_v-clay-pale)}
.dv-soft-clay .hint{color:var(--_v-clay)}
.wrap.dv form.shell.err{border-color:var(--_danger);box-shadow:inset 0 0 0 1px var(--_danger)}
.wrap.dv form.shell.err:focus-within{border-color:var(--_danger);box-shadow:inset 0 0 0 1px var(--_danger),0 0 0 3px color-mix(in srgb,var(--_danger) 30%,transparent)}
.wrap.dv form.shell.dis{opacity:.55;box-shadow:none}
@media(prefers-reduced-motion:reduce){.wrap.dv .submit,.wrap.dv .ghost{transition:none}.wrap.dv .submit:active,.wrap.dv .ghost:active{transform:none}}
:host([motion="reduce"]) .wrap.dv .submit,:host([motion="reduce"]) .wrap.dv .ghost{transition:none}
:host([motion="reduce"]) .wrap.dv .submit:active,:host([motion="reduce"]) .wrap.dv .ghost:active{transform:none}
@media(forced-colors:active){
.wrap.dv form.shell,.wrap.dv .panel{background:Canvas;color:CanvasText;border-color:CanvasText;box-shadow:none}
.wrap.dv input{color:FieldText}
.wrap.dv input::placeholder{color:GrayText}
.wrap.dv .lead,.wrap.dv .ghead,.wrap.dv .meta,.wrap.dv .sec,.wrap.dv .row,.wrap.dv .hint,.wrap.dv .oic,.wrap.dv .chev{background:none;color:CanvasText;border-color:CanvasText;box-shadow:none}
.wrap.dv .submit,.wrap.dv .ghost,.wrap.dv .retry,.wrap.dv .foot button{background:ButtonFace;color:ButtonText;border:1px solid ButtonBorder;box-shadow:none}
.wrap.dv .opt{color:CanvasText}
.wrap.dv .opt[aria-selected="true"]{background:Highlight;color:HighlightText}
.wrap.dv .opt[aria-selected="true"] .meta,.wrap.dv .opt[aria-selected="true"] .sec,.wrap.dv .opt[aria-selected="true"] .oic{color:HighlightText}
.wrap.dv .opt[aria-selected="true"]::before{background:Highlight}
.wrap.dv mark{background:none;color:inherit;text-decoration:underline}
.wrap.dv .spon{background:Canvas;color:CanvasText;border:1px solid CanvasText}
.wrap.dv form.shell:focus-within{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}
.wrap.dv .ghost:focus-visible,.wrap.dv .submit:focus-visible,.wrap.dv .retry:focus-visible,.wrap.dv .foot button:focus-visible{outline:3px solid Highlight;outline-offset:-3px;box-shadow:none}}
`;
class BzSearchBar extends HTMLElement {
  static formAssociated = true;
  static observedAttributes = ATTRS;
  constructor() {
    super();
    const s = this;
    s.attachShadow({ mode: "open" });
    try { s._internals = s.attachInternals(); } catch { s._internals = null; }
    s._uid = "bz-search-" + (++SEQ);
    s._groups = null;          /* null = absent, never a demo default */
    s._provider = null;
    s._providerGroups = null;
    s._providerError = null;
    s._strings = null;
    s._open = false;
    s._openControlled = false;
    s._activeId = null;
    s._value = "";
    s._seq = 0;
    s._abort = null;
    s._debounce = null;
    s._loadingInternal = false;
    s._loadStage = 0;
    s._loadTimers = [];
    s._submitSpin = false;
    s._submitTimer = null;
    s._announceTimer = null;
    s._narrow = true;          /* standalone fixture renders narrow */
    s._nodes = new Map();      /* panel patch cache by stable id */
    s._flat = [];              /* rendered options, navigation order */
    s._over = new Map();       /* property overrides of attributes */
    s.shadowRoot.innerHTML = `<style>${CSS}</style>
<div class="wrap" data-variant="default">
<slot name="label"></slot>
<form class="shell" role="search" novalidate>
<span class="lead">${icon("search", 20)}</span>
<input type="search" role="combobox" dir="auto" autocomplete="off"
  aria-expanded="false" aria-autocomplete="list"
  aria-controls="${s._uid}-list">
<span class="cluster"></span>
<button class="submit" type="submit" aria-label="${esc(s._t("submit"))}"><span class="sglyph">${icon("search", 20)}</span><span class="slab"></span></button>
</form>
<p class="hint" id="${s._uid}-hint" hidden></p>
<p class="ferr" id="${s._uid}-error" hidden>${icon("error-cross", 16)}<span></span></p>
<div class="panel" hidden>
<div class="row loadrow" hidden></div>
<div class="list" id="${s._uid}-list" role="listbox"></div>
<div class="row errrow" hidden>${icon("error-cross", 16)}<span class="grow"></span><button class="retry" type="button"></button></div>
<div class="row emptyrow" hidden>${icon("info-circle", 16)}<span class="grow"></span></div>
<div class="foot" hidden>
<button class="clearhist" type="button" hidden></button>
<button class="searchfor" type="button" hidden></button>
</div>
</div>
<p class="vh" role="status" aria-live="polite"></p>
</div>`;
    const q = (x) => s.shadowRoot.querySelector(x);
    s._r = {
      wrap: q(".wrap"), form: q("form"), input: q("input"),
      cluster: q(".cluster"), submit: q(".submit"),
      sglyph: q(".sglyph"), slab: q(".slab"), hint: q(".hint"),
      ferr: q(".ferr"), ferrText: q(".ferr span"), panel: q(".panel"),
      list: q(".list"), loadrow: q(".loadrow"), errrow: q(".errrow"),
      errText: q(".errrow .grow"), retry: q(".retry"),
      emptyrow: q(".emptyrow"), emptyText: q(".emptyrow .grow"),
      foot: q(".foot"), clearhist: q(".clearhist"),
      searchfor: q(".searchfor"), status: q(".vh"),
    };
    const ghost = (cls, key) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "ghost " + cls; b.dataset.key = key;
      b.innerHTML = icon(key, 20);
      return b;
    };
    s._btnClear = ghost("clear", "close");
    s._btnMic = ghost("mic", "mic");
    s._btnCam = ghost("cam", "camera");
    s._btnClear.addEventListener("click", () => s._clear());
    s._btnMic.addEventListener("click", () =>
      s._emit("bz-search-voice-request", {}, true));
    s._btnCam.addEventListener("click", () =>
      s._emit("bz-search-camera-request", {}, true));
    const inp = s._r.input;
    inp.addEventListener("input", () => s._onInput());
    inp.addEventListener("focus", () => s._onFocus());
    inp.addEventListener("keydown", (e) => s._onKey(e));
    s._r.form.addEventListener("submit", (e) => {
      e.preventDefault();
      s._submitIntent("typed");
    });
    s._r.retry.addEventListener("click", () => {
      s._emit("bz-search-retry", { query: s._value.trim() }, false);
      if (s._provider) s._callProvider(s._value.trim());
    });
    s._r.clearhist.addEventListener("click", () =>
      s._emit("bz-search-recent-clear", {}, true));
    s._r.searchfor.addEventListener("click", () =>
      s._submitIntent("empty-state"));
    s._onDocPointer = (e) => {
      if (s._open && !e.composedPath().includes(s))
        s._requestOpen(false, "outside");
    };
    s._onFocusOut = (e) => {
      const next = e.relatedTarget;
      if (s._open && next && !s.shadowRoot.contains(next) && next !== s)
        s._requestOpen(false, "outside");
    };
    /* A modal overlay registering on the shared stack closes this
       popover: one overlay layer at a time, Escape stays layered. */
    s._onStack = () => {
      if (s._open && bzStack().entries.length)
        s._requestOpen(false, "outside");
    };
    /* Pre-upgrade property capture. */
    for (const p of ["value", "groups", "suggestionProvider", "open",
      "strings", "kind", "variant", "disabled", "loading", "submitPending",
      "voice", "camera", "voiceState", "cameraState"])
      if (Object.prototype.hasOwnProperty.call(s, p)) {
        const v = s[p]; delete s[p]; s[p] = v;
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
    document.addEventListener("pointerdown", s._onDocPointer, true);
    s.shadowRoot.addEventListener("focusout", s._onFocusOut);
    bzStack().subscribers.add(s._onStack);
    if (typeof ResizeObserver !== "undefined") {
      s._ro = new ResizeObserver((es) => {
        const w = es[0]?.contentRect?.width ?? s.clientWidth;
        const narrow = w < 480;
        if (narrow !== s._narrow) { s._narrow = narrow; s._syncShell(); }
      });
      s._ro.observe(s);
    }
    s._sync();
  }
  disconnectedCallback() {
    const s = this;
    s._io?.disconnect();
    document.removeEventListener("pointerdown", s._onDocPointer, true);
    s.shadowRoot.removeEventListener("focusout", s._onFocusOut);
    bzStack().subscribers.delete(s._onStack);
    s._ro?.disconnect();
    clearTimeout(s._debounce);
    s._clearLoadTimers();
    clearTimeout(s._submitTimer);
    clearTimeout(s._announceTimer);
    s._abort?.abort();
  }
  attributeChangedCallback(name) {
    this._over.delete(name);
    if (name === "voice-state") this._announceState("voice");
    if (name === "camera-state") this._announceState("camera");
    if (this.isConnected) this._sync();
  }
  /* ---- attribute / property plumbing ---- */
  _a(name) {
    return this._over.has(name) ? this._over.get(name) : this.getAttribute(name);
  }
  _bool(name) {
    return this._over.has(name) ? !!this._over.get(name) : this.hasAttribute(name);
  }
  _setAttr(name, v) {
    if (v == null || v === false) this.removeAttribute(name);
    else if (v === true) this.setAttribute(name, "");
    else this.setAttribute(name, String(v));
  }
  _kind() {
    const k = this._a("kind");
    return KINDS.includes(k) ? k : "header";
  }
  _design() {
    const v = this._a("variant");
    return DESIGN_VARIANTS.includes(v) ? v : null;
  }
  _locale() { return bzLocale(this); }
  _sys() { return bzSys(this, "P", this._locale()); }
  _minLen() {
    const n = intAttr(this._a("min-query-length"), 0);
    return n == null ? 1 : n;
  }
  _t(key, vars) {
    const attr = this._a(LABEL_ATTRS[key]);
    let tpl = this._strings && typeof this._strings[key] === "string"
      ? this._strings[key]
      : typeof attr === "string" && attr !== "" ? attr : STRINGS.en[key];
    if (vars) for (const [k, v] of Object.entries(vars))
      tpl = tpl.split("{" + k + "}").join(String(v));
    return tpl;
  }
  _emit(name, detail, cancelable) {
    return this.dispatchEvent(new CustomEvent(name,
      { bubbles: true, composed: true, cancelable: !!cancelable, detail }));
  }
  _announce(text) {
    const el = this._r.status;
    el.textContent = "";
    requestAnimationFrame(() => { el.textContent = text; });
  }
  get value() { return this._r?.input.value ?? this._value ?? ""; }
  set value(v) {
    const s = this, inp = s._r?.input, next = v == null ? "" : String(v);
    if (!inp) { s._value = next; return; }
    if (inp.value !== next) {
      const focused = s.shadowRoot.activeElement === inp;
      const caret = focused ? inp.selectionStart : null;
      inp.value = next;
      if (focused && caret != null) {
        const at = Math.min(caret, next.length);
        try { inp.setSelectionRange(at, at); } catch { /* search type */ }
      }
    }
    s._value = next;
    s._syncForm();
    if (s.isConnected) s._sync();
  }
  get groups() { return this._groups; }
  set groups(v) {
    this._groups = Array.isArray(v) ? this._normGroups(v) : null;
    // A host re-applying the same suggestions (controlled-binding
    // sync, re-render) must not drop the keyboard highlight; only a
    // highlight whose item vanished is cleared.
    if (this._activeId && !(this._groups || [])
      .some((g) => g.items.some((i) => i.id === this._activeId)))
      this._activeId = null;
    if (this.isConnected) { this._sync(); this._announceCount(); }
  }
  get suggestionProvider() { return this._provider; }
  set suggestionProvider(fn) {
    const s = this;
    s._provider = typeof fn === "function" ? fn : null;
    if (!s._provider) {
      s._abort?.abort();
      s._loadingInternal = false;
      s._providerGroups = null;
      s._providerError = null;
      clearTimeout(s._debounce);
    } else if (s.isConnected && s._typingMode()) {
      s._scheduleProvider();
    }
    if (s.isConnected) s._sync();
  }
  get open() { return this._open; }
  set open(v) {
    this._openControlled = true;
    this._applyOpen(!!v, "host");
  }
  get strings() { return this._strings; }
  set strings(v) {
    this._strings = v && typeof v === "object" ? { ...v } : null;
    if (this.isConnected) this._sync();
  }
  _syncForm() {
    try { this._internals?.setFormValue(this._value); } catch { /* unsupported */ }
  }
  /* ---- group / item validation: malformed data is dropped or
     degraded, never repaired by invention ---- */
  _normGroups(raw) {
    const out = [], seenGroups = new Set(), seenItems = new Set();
    for (const g of raw) {
      if (!g || typeof g !== "object") continue;
      const id = typeof g.id === "string" && g.id ? g.id : null;
      if (!id || seenGroups.has(id) || !GROUP_KINDS.includes(g.kind)) continue;
      if (!Array.isArray(g.items)) continue;
      const items = [];
      for (const it of g.items) {
        if (!it || typeof it !== "object") continue;
        const iid = typeof it.id === "string" && it.id ? it.id : null;
        const label = typeof it.label === "string" ? it.label : "";
        if (!iid || seenItems.has(iid) || !label.trim()) continue;
        seenItems.add(iid);
        items.push({
          id: iid, label,
          meta: typeof it.meta === "string" && it.meta ? it.meta : null,
          secondary: typeof it.secondary === "string" && it.secondary
            ? it.secondary : null,
          matchLabel: typeof it.matchLabel === "string" && it.matchLabel
            ? it.matchLabel : null,
          iconKey: typeof it.iconKey === "string" &&
            it.iconKey.startsWith("cat-") ? it.iconKey : null,
          matchRanges: Array.isArray(it.matchRanges) ? it.matchRanges : null,
          sponsored: it.sponsored === true || g.kind === "sponsored",
        });
      }
      if (!items.length) continue;
      seenGroups.add(id);
      out.push({
        id, kind: g.kind, items,
        label: typeof g.label === "string" && g.label ? g.label : null,
        sourceLabel: typeof g.sourceLabel === "string" && g.sourceLabel
          ? g.sourceLabel : null,
        updatedAt: typeof g.updatedAt === "string" ? g.updatedAt : null,
        totalCount: Number.isSafeInteger(g.totalCount) &&
          g.totalCount > items.length ? g.totalCount : null,
      });
    }
    return out;
  }
  _typingMode() {
    const q = this._value.trim();
    return q !== "" && graphemes(q).length >= this._minLen();
  }
  _sourceGroups() {
    return this._provider ? this._providerGroups : this._groups;
  }
  _visibleGroups() {
    const src = this._sourceGroups();
    if (!src) return null;
    const order = this._typingMode() ? TYPING_ORDER : EMPTY_ORDER;
    const groups = src.filter((g) => order.includes(g.kind))
      .sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind));
    /* Sponsored rows are never the panel's first row: a sponsored
       group with no organic group ahead of it does not render. */
    if (groups.length && groups.every((g) => g.kind === "sponsored"))
      return [];
    return groups;
  }
  _errorText() {
    const attr = this._a("suggestions-error");
    if (typeof attr === "string" && attr.trim()) return attr;
    return this._providerError;
  }
  _isLoading() { return this._bool("loading") || this._loadingInternal; }
  _hasContent() {
    if (this._bool("disabled")) return false;
    const groups = this._visibleGroups();
    if (groups && groups.some((g) => g.items.length)) return true;
    if (this._errorText()) return true;
    if (this._isLoading() && (this._typingMode() || this._provider)) return true;
    /* Empty state only when the host/provider actually answered:
       absent suggestions never invent a popup. */
    if (this._typingMode() && groups !== null) return true;
    return false;
  }
  /* ---- open state: internal unless the host sets open ---- */
  _requestOpen(next, reason) {
    const s = this;
    if (next && !s._hasContent()) next = false;
    if (next === s._open) { s._syncPanel(); return; }
    if (s._openControlled && reason !== "host") {
      s._emit("bz-search-open-change",
        { open: next, value: next, previousValue: s._open, source: reason, reason },
        false);
      return;
    }
    s._applyOpen(next, reason);
  }
  _applyOpen(next, reason) {
    const s = this;
    if (next && !s._hasContent()) next = false;
    if (next === s._open) { s._syncPanel(); return; }
    const prev = s._open;
    s._open = next;
    if (!next) s._activeId = null;
    s._syncPanel();
    /* open:true is the signal bz-market-header listens for to close
       its own panel (its panel-change reason "search"). */
    s._emit("bz-search-open-change",
      { open: next, value: next, previousValue: prev, source: reason, reason },
      false);
  }
  /* ---- shell sync: nodes render once, patch in place ---- */
  _sync() { this._syncShell(); this._syncPanel(); }
  _syncShell() {
    const s = this, r = s._r, kind = s._kind();
    const disabled = s._bool("disabled");
    const locale = s._locale();
    const hostCopy = !!s._strings ||
      Object.values(LABEL_ATTRS).some((a) => s._a(a));
    r.wrap.lang = locale === "bn" && (BN_REVIEWED || hostCopy) ? "bn" : "en";
    r.wrap.classList.toggle("bn", locale === "bn");
    const dv = s._design();
    r.wrap.dataset.variant = dv ?? "default";
    r.wrap.classList.toggle("dv", !!dv);
    for (const v of DESIGN_VARIANTS)
      r.wrap.classList.toggle("dv-" + v, v === dv);
    r.form.className = "shell" + (kind !== "header" ? " " + kind : "") +
      (disabled ? " dis" : "") + (s._fieldError() ? " err" : "");
    const inp = r.input;
    inp.disabled = disabled;
    inp.placeholder = s._t("placeholder");
    inp.setAttribute("aria-label", s._t("label"));
    const ac = s._a("autocomplete");
    inp.autocomplete = ac === "on" && !s._provider && !s._groups ? "on" : "off";
    /* max-length is a host cap to assert via error; the component
       never silently truncates typed text, so no maxlength is set. */
    const described = [];
    const hint = s._a("hint");
    r.hint.hidden = !(typeof hint === "string" && hint.trim());
    if (!r.hint.hidden) { r.hint.textContent = hint; described.push(r.hint.id); }
    const ferr = s._fieldError();
    r.ferr.hidden = !ferr;
    if (ferr) { r.ferrText.textContent = ferr; described.push(r.ferr.id); }
    if (described.length) inp.setAttribute("aria-describedby", described.join(" "));
    else inp.removeAttribute("aria-describedby");
    inp.setAttribute("aria-invalid", ferr ? "true" : "false");
    /* Trailing cluster: clear replaces mic/camera at constant width;
       below 480 at most one ghost renders (mic before camera). */
    const hasValue = s._value.length > 0;
    const want = [];
    if (hasValue) want.push(s._btnClear);
    else {
      const mic = s._bool("voice"), cam = s._bool("camera");
      if (mic) want.push(s._btnMic);
      if (cam && !(s._narrow && mic)) want.push(s._btnCam);
    }
    for (const b of [...r.cluster.children])
      if (!want.includes(b)) b.remove();
    want.forEach((b, i) => {
      if (r.cluster.children[i] !== b)
        r.cluster.insertBefore(b, r.cluster.children[i] || null);
      b.disabled = disabled;
    });
    s._btnClear.setAttribute("aria-label", s._t("clear"));
    s._btnMic.setAttribute("aria-label", s._t("voice"));
    s._btnCam.setAttribute("aria-label", s._t("camera"));
    s._ghostState(s._btnMic, "voice");
    s._ghostState(s._btnCam, "camera");
    const pending = s._bool("submit-pending");
    r.submit.disabled = disabled;
    r.submit.setAttribute("aria-label", s._t("submit"));
    r.slab.textContent = s._t("submit");
    if (pending) r.submit.setAttribute("aria-disabled", "true");
    else r.submit.removeAttribute("aria-disabled");
    if (pending && !s._submitSpin && !s._submitTimer) {
      s._submitTimer = setTimeout(() => {
        s._submitTimer = null; s._submitSpin = true; s._syncShell();
      }, 400);
    }
    if (!pending) {
      clearTimeout(s._submitTimer); s._submitTimer = null;
      s._submitSpin = false;
    }
    const glyph = pending && s._submitSpin ? "spinner-arc" : "search";
    if (r.sglyph.dataset.key !== glyph) {
      r.sglyph.dataset.key = glyph;
      r.sglyph.innerHTML = icon(glyph, 20);
      r.sglyph.className = "sglyph" + (glyph === "spinner-arc" ? " spin" : "");
    }
    r.list.setAttribute("aria-label", s._t("listboxLabel"));
    r.retry.textContent = s._t("retry");
    r.clearhist.textContent = s._t("clearHistory");
  }
  _fieldError() {
    const e = this._a("error");
    return typeof e === "string" && e.trim() ? e : null;
  }
  _ghostState(btn, which) {
    const s = this;
    const raw = s._a(which + "-state");
    const valid = which === "voice"
      ? ["idle", "listening", "processing", "error"]
      : ["idle", "processing", "error"];
    const state = valid.includes(raw) ? raw : "idle";
    btn.classList.toggle("on", state === "listening");
    btn.classList.toggle("bad", state === "error");
    const key = state === "processing" ? "spinner-arc" : which === "voice" ? "mic" : "camera";
    if (btn.dataset.key !== key) {
      btn.dataset.key = key;
      btn.innerHTML = key === "spinner-arc"
        ? '<span class="spin">' + icon(key, 20) + "</span>" : icon(key, 20);
    }
    const err = s._a(which + "-error");
    btn.title = state === "error" && typeof err === "string" ? err : "";
  }
  _announceState(which) {
    const s = this;
    if (!s.isConnected) return;
    const state = s._a(which + "-state");
    const err = s._a(which + "-error");
    if (which === "voice" && state === "listening")
      s._announce(s._t("voiceListening"));
    else if (which === "voice" && state === "processing")
      s._announce(s._t("voiceProcessing"));
    else if (which === "camera" && state === "processing")
      s._announce(s._t("cameraProcessing"));
    else if (state === "error" && typeof err === "string" && err.trim())
      s._announce(err);
  }
  /* ---- panel patch: option/group nodes keyed by stable id, hover
     and arrow navigation touch attributes only ---- */
  _heading(group) {
    const s = this;
    if (group.kind === TRENDING_KIND) {
      const prov = s._provenance(group);
      /* Neutral heading; the provenance line carries source and
         updated-at, and without both the group reads as suggested. */
      if (prov) return { text: group.label || s._t("trendingHeading"), prov };
      /* Unprovenanced popularity does not render as "Trending". */
      return { text: group.label || s._t("suggestedHeading"), prov: null };
    }
    if (group.label) return { text: group.label, prov: null };
    const key = { recent: "recentHeading", suggested: "suggestedHeading",
      live: "liveHeading", category: "categoryHeading",
      shop: "shopHeading", sponsored: "sponsoredHeading" }[group.kind];
    return { text: s._t(key), prov: null };
  }
  _provenance(group) {
    const s = this;
    if (!group.sourceLabel || !group.updatedAt) return null;
    if (!/(Z|[+-][0-9]{2}:?[0-9]{2})$/.test(group.updatedAt.trim())) return null;
    const then = Date.parse(group.updatedAt);
    if (!Number.isFinite(then)) return null;
    /* Absolute Asia/Dhaka instant from extracted parts; Intl never
       renders a string here, so no unreviewed Bangla can leak through
       a locale formatter while BN_REVIEWED is false. */
    const P = {};
    for (const part of new Intl.DateTimeFormat("en-GB-u-nu-latn",
      { timeZone: "Asia/Dhaka", year: "numeric", month: "numeric",
        day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })
      .formatToParts(new Date(then))) P[part.type] = Number(part.value);
    if (P.hour === 24) P.hour = 0;
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const sys = s._sys();
    const time = bzDig(P.day, sys) + " " + months[P.month - 1] + " "
      + bzDig(P.year, sys) + ", "
      + bzDig(String(P.hour).padStart(2, "0"), sys) + ":"
      + bzDig(String(P.minute).padStart(2, "0"), sys) + " Asia/Dhaka";
    return s._t("provenance", { source: group.sourceLabel, time });
  }
  _optId(itemId) {
    let h = 0;
    for (const c of itemId) h = (h * 31 + c.codePointAt(0)) >>> 0;
    return this._uid + "-opt-" + h.toString(36) + "-" +
      itemId.replace(/[^A-Za-z0-9_-]/g, "-");
  }
  _syncPanel() {
    const s = this, r = s._r;
    if (s._isLoading() && !s._loadTimers.length && s._loadStage === 0)
      s._loadTimers = [400, 1000, 3000].map((ms, i) =>
        setTimeout(() => { s._loadStage = i + 1; s._syncPanel(); }, ms));
    if (!s._isLoading() && (s._loadTimers.length || s._loadStage)) {
      s._clearLoadTimers(); s._loadStage = 0;
    }
    const groups = s._visibleGroups() || [];
    const err = s._errorText();
    const loading = s._isLoading();
    const flat = [];
    const wanted = new Set();
    groups.forEach((group) => {
      const gKey = "g:" + group.id;
      wanted.add(gKey);
      let gEl = s._nodes.get(gKey);
      if (!gEl) {
        gEl = document.createElement("div");
        gEl.className = "group";
        gEl.setAttribute("role", "group");
        gEl.innerHTML = '<div class="ghead" aria-hidden="true"></div>';
        s._nodes.set(gKey, gEl);
      }
      const head = s._heading(group);
      const headSig = head.text + "|" + (head.prov || "");
      if (gEl.dataset.sig !== headSig) {
        gEl.dataset.sig = headSig;
        gEl.setAttribute("aria-label",
          head.prov ? head.text + ". " + head.prov : head.text);
        const hEl = gEl.firstElementChild;
        hEl.textContent = "";
        const t = document.createElement("span");
        t.textContent = head.text;
        hEl.append(t);
        if (head.prov) {
          const p = document.createElement("span");
          p.className = "prov";
          p.innerHTML = icon("info-circle", 16);
          const pt = document.createElement("span");
          pt.textContent = head.prov;
          p.append(pt);
          hEl.append(p);
        }
      }
      r.list.append(gEl);
      group.items.forEach((item, idx) => {
        const oKey = "o:" + item.id;
        wanted.add(oKey);
        let oEl = s._nodes.get(oKey);
        if (!oEl) {
          oEl = document.createElement("div");
          oEl.className = "opt";
          oEl.setAttribute("role", "option");
          oEl.addEventListener("pointerdown", (e) => {
            e.preventDefault();
            const rec = s._flat.find((f) => f.item.id === oEl.dataset.itemId);
            if (rec) s._select(rec);
          });
          oEl.addEventListener("pointerenter", () => {
            if (s._activeId !== oEl.dataset.itemId) {
              s._activeId = oEl.dataset.itemId;
              s._syncActive();
            }
          });
          s._nodes.set(oKey, oEl);
        }
        oEl.dataset.itemId = item.id;
        oEl.id = s._optId(item.id);
        if (group.totalCount) {
          oEl.setAttribute("aria-setsize", String(group.totalCount));
          oEl.setAttribute("aria-posinset", String(idx + 1));
        } else {
          oEl.removeAttribute("aria-setsize");
          oEl.removeAttribute("aria-posinset");
        }
        const sig = JSON.stringify([group.kind, item, s._value.trim(),
          s._t("sponsoredWord")]);
        if (oEl.dataset.sig !== sig) {
          oEl.dataset.sig = sig;
          s._fillOption(oEl, group, item);
        }
        gEl.append(oEl);
        flat.push({ group, item, el: oEl });
      });
    });
    for (const [key, el] of [...s._nodes])
      if (!wanted.has(key)) { el.remove(); s._nodes.delete(key); }
    s._flat = flat;
    if (s._activeId && !flat.some((f) => f.item.id === s._activeId))
      s._activeId = null;
    /* Status rows live outside the listbox. */
    const showLoad = loading && s._loadStage > 0;
    r.loadrow.hidden = !showLoad;
    if (showLoad) {
      const q = s._value.trim();
      const text = s._loadStage >= 2 && q
        ? s._t("stillSearching", { query: q }) : s._t("loading");
      const extra = s._loadStage >= 3 ? " " + s._t("searchAnyway") : "";
      const sig = text + extra;
      if (r.loadrow.dataset.sig !== sig) {
        r.loadrow.dataset.sig = sig;
        r.loadrow.innerHTML = '<span class="spin">' + icon("spinner-arc", 18) + "</span>";
        const t = document.createElement("span");
        t.textContent = sig;
        r.loadrow.append(t);
      }
    }
    r.errrow.hidden = !err;
    if (err) r.errText.textContent = err;
    const empty = !err && !loading && s._typingMode() &&
      s._visibleGroups() !== null && flat.length === 0;
    r.emptyrow.hidden = !empty;
    if (empty)
      r.emptyText.textContent = s._t("noSuggestions", { query: s._value.trim() });
    const hasRecent = groups.some((g) => g.kind === "recent");
    r.clearhist.hidden = !hasRecent;
    r.searchfor.hidden = !empty;
    if (empty)
      r.searchfor.textContent = s._t("searchFor", { query: s._value.trim() });
    r.foot.hidden = !(hasRecent || empty);
    const visible = s._open && s._hasContent();
    r.panel.hidden = !visible;
    if (s._open && !visible && !s._openControlled) {
      s._applyOpen(false, "host");
      return;
    }
    r.input.setAttribute("aria-expanded", visible ? "true" : "false");
    r.list.setAttribute("aria-busy", loading ? "true" : "false");
    s._syncActive();
  }
  _syncActive() {
    const s = this;
    for (const f of s._flat) {
      const on = f.item.id === s._activeId;
      f.el.setAttribute("aria-selected", on ? "true" : "false");
      if (on) f.el.scrollIntoView({ block: "nearest" });
    }
    if (s._open && s._activeId)
      s._r.input.setAttribute("aria-activedescendant", s._optId(s._activeId));
    else s._r.input.removeAttribute("aria-activedescendant");
  }
  _fillOption(oEl, group, item) {
    const s = this;
    oEl.textContent = "";
    const glyphKey = group.kind === "recent" ? "clock"
      : item.iconKey ? "generic" : "search";
    const oic = document.createElement("span");
    oic.className = "oic";
    oic.innerHTML = icon(glyphKey, 20);
    const text = document.createElement("span");
    text.className = "otext";
    const prim = document.createElement("bdi");
    prim.className = "prim";
    s._fillLabel(prim, item);
    text.append(prim);
    const secondary = item.matchLabel || item.secondary;
    if (secondary) {
      const sec = document.createElement("span");
      sec.className = "sec";
      const bdi = document.createElement("bdi");
      bdi.textContent = secondary;
      sec.append(bdi);
      text.append(sec);
    }
    oEl.append(oic, text);
    if (item.meta) {
      const meta = document.createElement("span");
      meta.className = "meta";
      meta.textContent = item.meta;
      oEl.append(meta);
    }
    if (item.sponsored) {
      const sp = document.createElement("span");
      sp.className = "spon";
      sp.textContent = s._t("sponsoredWord");
      oEl.append(sp);
    }
    if (group.kind === "category" || group.kind === "shop") {
      const chev = document.createElement("span");
      chev.className = "chev";
      chev.innerHTML = icon("chevron-right", 16);
      oEl.append(chev);
    }
  }
  /* Emphasis only from host grapheme ranges or an exact substring
     of the typed query (digit-folded per R-04, case-folded) that
     maps 1:1 onto label graphemes. A folded Bangla/Banglish match
     with no mappable range renders plain: never a guessed range,
     never a transliteration. */
  _fillLabel(prim, item) {
    const s = this;
    const labelG = graphemes(item.label);
    let ranges = null;
    if (item.matchRanges && item.matchRanges.length) {
      ranges = [];
      for (const r of item.matchRanges) {
        if (!Array.isArray(r) || r.length !== 2) continue;
        const a = Math.max(0, Math.min(labelG.length, Math.floor(r[0])));
        const b = Math.max(a, Math.min(labelG.length, Math.ceil(r[1])));
        if (b > a) ranges.push([a, b]);
      }
      if (!ranges.length) ranges = null;
    }
    if (!ranges) {
      const q = s._value.trim();
      if (q) {
        const fold = (x) => bzFold(x).toLowerCase();
        const labelF = graphemes(fold(item.label));
        const queryF = graphemes(fold(q));
        if (labelF.length === labelG.length && queryF.length) {
          const hay = labelF.join("\u0001"), needle = queryF.join("\u0001");
          const at = hay.indexOf(needle);
          if (at >= 0) {
            const start = hay.slice(0, at).split("\u0001").length - 1;
            ranges = [[start, start + queryF.length]];
          }
        }
      }
    }
    if (!ranges) { prim.textContent = item.label; return; }
    ranges.sort((a, b) => a[0] - b[0]);
    let pos = 0;
    for (const [a, b] of ranges) {
      if (a < pos) continue;
      if (a > pos) prim.append(document.createTextNode(labelG.slice(pos, a).join("")));
      const mark = document.createElement("mark");
      mark.textContent = labelG.slice(a, b).join("");
      prim.append(mark);
      pos = b;
    }
    if (pos < labelG.length)
      prim.append(document.createTextNode(labelG.slice(pos).join("")));
  }
  /* ---- behaviour ---- */
  _onFocus() {
    const s = this;
    if (s._bool("disabled")) return;
    if (s._provider && s._providerGroups === null && !s._loadingInternal)
      s._callProvider(s._value.trim());
    if (s._hasContent()) s._requestOpen(true, "focus");
  }
  _onInput() {
    const s = this, prev = s._value;
    s._value = s._r.input.value;
    s._activeId = null;
    s._syncForm();
    s._syncShell();
    if (s._value !== prev)
      s._emit("bz-search-change",
        { value: s._value, previousValue: prev }, false);
    if (s._provider && s._typingMode()) s._scheduleProvider();
    else if (s._provider) { clearTimeout(s._debounce); }
    if (s._hasContent()) s._requestOpen(true, "typing");
    else s._syncPanel();
  }
  _onKey(e) {
    const s = this;
    if (s._bool("disabled")) return;
    const flat = s._flat;
    const idx = flat.findIndex((f) => f.item.id === s._activeId);
    const move = (next) => {
      if (!flat.length) return;
      const clamped = Math.max(0, Math.min(flat.length - 1, next));
      s._activeId = flat[clamped].item.id;
      s._syncActive();
    };
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (e.altKey) {
          if (!s._open && s._hasContent()) s._requestOpen(true, "focus");
          break;
        }
        if (!s._open) {
          if (s._hasContent()) s._requestOpen(true, "focus");
          // Activate the first option even when open is controlled
          // and the host has not written it back yet; the highlight
          // is withheld from aria-activedescendant until visible.
          if (flat.length) move(0);
        } else if (flat.length)
          move(idx < 0 ? 0 : (idx + 1) % flat.length);
        break;
      case "ArrowUp":
        e.preventDefault();
        if (!s._open) {
          if (s._hasContent()) s._requestOpen(true, "focus");
          if (flat.length) move(flat.length - 1);
        } else if (flat.length)
          move(idx < 0 ? flat.length - 1 : (idx - 1 + flat.length) % flat.length);
        break;
      case "Home":
        if (s._open && idx >= 0) { e.preventDefault(); move(0); }
        break;
      case "End":
        if (s._open && idx >= 0) { e.preventDefault(); move(flat.length - 1); }
        break;
      case "PageDown":
        if (s._open && flat.length) {
          e.preventDefault(); move((idx < 0 ? -1 : idx) + 5);
        }
        break;
      case "PageUp":
        if (s._open && flat.length) {
          e.preventDefault(); move((idx < 0 ? flat.length : idx) - 5);
        }
        break;
      case "Enter":
        if (s._open && idx >= 0) {
          e.preventDefault();
          s._select(flat[idx]);
        }
        /* No active option: native form submit handles it. */
        break;
      case "Escape":
        if (s._open) {
          e.preventDefault(); e.stopPropagation();
          s._requestOpen(false, "escape");
        } else if (s._value.length) {
          e.preventDefault(); e.stopPropagation();
          s._clear();
        }
        /* Closed and empty: Escape belongs to the layer above. */
        break;
      case "Tab":
        if (s._open) s._requestOpen(false, "tab");
        break;
      default:
        break;
    }
  }
  _clear() {
    const s = this;
    if (s._bool("disabled") || !s._value.length) return;
    const prev = s._value;
    s._value = "";
    s._r.input.value = "";
    s._activeId = null;
    s._syncForm();
    s._r.input.focus();
    try { s._r.input.setSelectionRange(0, 0); } catch { /* search type */ }
    s._syncShell();
    s._emit("bz-search-clear", { previousValue: prev }, false);
    s._emit("bz-search-change", { value: "", previousValue: prev }, false);
    if (s._hasContent()) s._requestOpen(true, "focus");
    else s._syncPanel();
    s._announce(s._t("cleared"));
  }
  _submitIntent(source) {
    const s = this;
    if (s._bool("disabled") || s._bool("submit-pending")) return;
    const idx = s._flat.findIndex((f) => f.item.id === s._activeId);
    if (source === "typed" && s._open && idx >= 0) {
      s._select(s._flat[idx]);
      return;
    }
    const query = s._value.trim();
    if (!query) {
      if (s._hasContent()) s._requestOpen(true, "focus");
      s._announce(s._t("emptySubmitHint"));
      return;
    }
    s._emit("bz-search-submit", { itemId: null, groupId: null, query, source }, true);
    s._requestOpen(false, "submit");
  }
  _select(rec) {
    const s = this;
    if (s._bool("disabled") || s._bool("submit-pending")) return;
    const { group, item } = rec;
    s._value = item.label;
    s._r.input.value = item.label;
    s._activeId = null;
    s._syncForm();
    s._syncShell();
    const proceed = s._emit("bz-search-suggestion-select",
      { itemId: item.id, groupId: group.id, groupKind: group.kind,
        label: item.label, query: item.label }, true);
    if (proceed)
      s._emit("bz-search-submit",
        { itemId: item.id, groupId: group.id, query: item.label,
          source: "suggestion" }, true);
    s._requestOpen(false, "select");
    s._r.input.focus();
  }
  /* ---- provider boundary: debounce, abort, sequence token.
     The component itself performs no network request. ---- */
  _scheduleProvider() {
    const s = this;
    clearTimeout(s._debounce);
    s._debounce = setTimeout(() => s._callProvider(s._value.trim()), 180);
  }
  _callProvider(query) {
    const s = this;
    if (!s._provider) return;
    const seq = ++s._seq;
    s._abort?.abort();
    const ctl = typeof AbortController !== "undefined"
      ? new AbortController() : null;
    s._abort = ctl;
    s._providerError = null;
    s._loadingInternal = true;
    s._syncLoading();
    /* Sequence token is internal: stale provider responses are
       discarded by seq comparison. No bz-search-input emission;
       per-keystroke edits emit bz-search-change only. */
    if (s._hasContent()) s._requestOpen(true, "typing");
    else s._syncPanel();
    let result;
    try {
      result = s._provider(query, { signal: ctl?.signal });
    } catch (err) {
      result = Promise.reject(err);
    }
    Promise.resolve(result).then((data) => {
      if (seq !== s._seq) return;
      const raw = Array.isArray(data) ? data
        : data && Array.isArray(data.groups) ? data.groups : [];
      s._providerGroups = s._normGroups(raw);
      s._providerError = null;
      s._loadingInternal = false;
      s._activeId = null;
      s._syncLoading();
      if (s._hasContent() && s.shadowRoot.activeElement === s._r.input)
        s._requestOpen(true, "typing");
      else s._syncPanel();
      s._announceCount();
    }).catch((err) => {
      if (seq !== s._seq || err?.name === "AbortError") return;
      s._providerGroups = [];
      s._providerError = err && typeof err.message === "string" &&
        err.message.trim() ? err.message : s._t("providerError");
      s._loadingInternal = false;
      s._activeId = null;
      s._syncLoading();
      s._syncPanel();
      s._announce(s._providerError);
    });
  }
  _clearLoadTimers() {
    for (const t of this._loadTimers) clearTimeout(t);
    this._loadTimers = [];
  }
  _syncLoading() {
    const s = this;
    if (s._isLoading()) {
      if (!s._loadTimers.length && s._loadStage === 0) {
        s._loadTimers = [400, 1000, 3000].map((ms, i) =>
          setTimeout(() => { s._loadStage = i + 1; s._syncPanel(); }, ms));
      }
    } else {
      s._clearLoadTimers();
      s._loadStage = 0;
    }
    s._syncPanel();
  }
  _announceCount() {
    const s = this;
    if (!s._open || !s._typingMode()) return;
    clearTimeout(s._announceTimer);
    s._announceTimer = setTimeout(() => {
      const groups = s._visibleGroups() || [];
      const rendered = groups.reduce((n, g) => n + g.items.length, 0);
      if (!rendered) {
        if (!s._errorText())
          s._announce(s._t("noSuggestions", { query: s._value.trim() }));
        return;
      }
      const truncated = groups.some((g) => g.totalCount);
      const count = bzCount(rendered, s._sys());
      s._announce(truncated
        ? s._t("suggestionsShown", { count })
        : rendered === 1
          ? s._t("suggestionsAvailableOne", { count })
          : s._t("suggestionsAvailable", { count }));
    }, 300);
  }
}
/* CamelCase mirrors of attributes, with pre-upgrade capture above. */
const MIRRORS = {
  kind: "kind", variant: "variant", disabled: "disabled", loading: "loading",
  submitPending: "submit-pending", voice: "voice", camera: "camera",
  voiceState: "voice-state", cameraState: "camera-state",
  voiceError: "voice-error", cameraError: "camera-error",
  hint: "hint", name: "name", error: "error",
  suggestionsError: "suggestions-error", locale: "locale",
  numerals: "numerals", motion: "motion", theme: "theme",
  minQueryLength: "min-query-length", maxLength: "max-length",
  label: "label", placeholder: "placeholder",
};
for (const [prop, attr] of Object.entries(MIRRORS)) {
  const isBool = ["disabled", "loading", "submit-pending", "voice",
    "camera"].includes(attr);
  Object.defineProperty(BzSearchBar.prototype, prop, {
    configurable: true, enumerable: true,
    get() { return isBool ? this._bool(attr) : this._a(attr); },
    set(v) {
      this._over.set(attr, v);
      if (this.isConnected) this._sync();
    },
  });
}
if (!customElements.get("bz-search-bar"))
  customElements.define("bz-search-bar", BzSearchBar);
