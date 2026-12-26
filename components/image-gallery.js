/**
 * bz-image-gallery - product media gallery: the gallery browses, it
 * does not inspect. Inline 1:1 contain stage, swipe, arrows, counter,
 * disclosure chips and caption sentence, source filter with exact
 * counts, thumbnail rail with seller/buyer grouping and a labelled
 * divider. Pinch, pan zoom, fullscreen and viewer playback belong to
 * the sibling media viewer; stage activation emits bz-media-open and,
 * when no viewer is wired (viewer="inline", the mechanical default),
 * a bounded inline zoom fallback, inline native-controls video and
 * bounded spin turning keep every tap honest. No dead tap.
 *
 * Honesty is structural. Source, relation, editing and AI involvement
 * are structured item fields rendered as visible words; AI and
 * editing disclosure cannot be suppressed by any attribute, slot,
 * string override, theme or host CSS, and empty disclosure templates
 * fall back to the catalog. There are no data defaults: absent media
 * renders the no-photo state, never invented placeholder photos, and
 * a broken photo falls through to illustration art or prod-no-photo
 * with words, staying in sequence and in every count. Buyer media
 * never blends silently and is never the default hero while seller
 * media exists. Video costs no bytes before play: poster only, and
 * the video URL is assigned only on explicit activation. Controlled
 * state: the host owns media, selection, source filter and reporting
 * outcomes; the component renders what it is given, emits intents,
 * and never fetches, ranks, reorders or hides.
 *
 * Attributes: entity-id, media (JSON array), value, source-filter
 * (all|seller|buyer), viewer (inline|external), label, product-name,
 * selected-variant-id, selected-variant-label, art (prod- key),
 * data-saver, disabled, disabled-reason, loading, error, locale,
 * numerals (latn|beng), motion (system|reduce), theme (system|light|
 * dark), variant (loud-bazaar|premium-river|neo-brutal|rickshaw-art|swiss-grid|night-market|deal-machine|soft-clay; absent/unknown=default), label-<string-key>.
 * Properties mirror the attributes, plus media, strings, and the
 * read-only derived index, count, counts and activeItem. Methods:
 * focus(), next(), previous(), retry(). Slots: none, by design, so
 * host content can never cover disclosure. Parts: stage, caption,
 * filter, rail.
 * Item: { id, kind (image|video|spin|illustration), src, srcset,
 * thumb, zoomSrc, poster, art, view, alt, caption, source, relation,
 * edited[], ai, variantId, variantLabel, width, height, durationSec,
 * captions[], frames[], coverageDeg, syntheticFrames, verified,
 * decorative, lang }.
 * Events: bz-media-change, bz-media-filter-change, bz-media-open,
 * bz-media-report, bz-media-error, bz-media-play, bz-media-pause.
 * Bangla catalog below is a draft (BN_REVIEWED=false): bn renders
 * labelled English fallback unless the host supplies reviewed
 * strings. Zero emoji; every glyph is a custom inline SVG icon by
 * registry key, embedded hash-matched. No dependencies, no storage.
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
/* Icon subset: canonical manifest keys, hash-checked in CI. Do not
   edit path data here; change the manifest and re-copy. */
const ICONS = {
  "chevron-left": '<path d="M14.5 6l-6 6 6 6"/>',
  "chevron-right": '<path d="M9.5 6l6 6-6 6"/>',
  "zoom-in": '<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.4 15.4L20.5 20.5"/><path d="M10.8 8.2v5.2M8.2 10.8h5.2"/>',
  "zoom-out": '<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.4 15.4L20.5 20.5"/><path d="M8.2 10.8h5.2"/>',
  "expand": '<path d="M4.6 9.6V6.6a2 2 0 0 1 2-2h3"/><path d="M14.4 4.6h3a2 2 0 0 1 2 2v3"/><path d="M19.4 14.4v3a2 2 0 0 1-2 2h-3"/><path d="M9.6 19.4h-3a2 2 0 0 1-2-2v-3"/>',
  "play-fill": '<path fill="currentColor" d="M8.4 5.4L18.6 12L8.4 18.6Z"/>',
  "rotate": '<path d="M17.4 17.4A7.6 7.6 0 1 1 17.4 6.6"/><path d="M13.2 6.6h4.2v4.2"/>',
  "image": '<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="8" cy="9" r="1.35" fill="currentColor" stroke="none"/><path d="M3 16l5.8-2.8 3.6 2.4 2.8-1.8L21 16"/>',
  "video": '<rect x="3.4" y="7" width="11.6" height="10" rx="2.4"/><path d="M15 10.6L20.6 7.8v8.4L15 13.4Z"/>',
  "flag": '<path d="M5.6 21V3.8"/><path d="M5.6 4.6h11.8l-2.8 3.6 2.8 3.6H5.6"/>',
  "refresh": '<path d="M19 12a7 7 0 1 1-2-5"/><path d="M16 3.5h4.5V8"/>',
  "check": '<path d="M4 12.8l5.2 5.2L20 6.8"/>',
  "info-circle": '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>',
  "warning-triangle": '<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>',
  "error-cross": '<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
  "spinner-arc": '<path d="M12 4.4A7.6 7.6 0 1 1 4.4 12"/>',
  "close": '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
  "generic": '<path d="M7.5 3.9h9a3.6 3.6 0 0 1 3.6 3.6v9a3.6 3.6 0 0 1-3.6 3.6h-9a3.6 3.6 0 0 1-3.6-3.6v-9a3.6 3.6 0 0 1 3.6-3.6Z" stroke-dasharray="3.4 2.6"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
};
const FLIP = new Set(["chevron-left", "chevron-right", "flag"]);
const icon = (k, s) => `<svg class="ic${FLIP.has(k) ? " fl" : ""}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" data-icon="${ICONS[k] ? k : "generic"}">${ICONS[k] || ICONS.generic}</svg>`;
/* Product art: the closed prod- vocabulary, subject bodies plus the
   injected arch stage, embedded exactly as the registry composes
   them (single-file law: no nested component elements). Unknown and
   view keys resolve to disclosed prod-generic. */
const ART = {
  "prod-generic": ["pa-t6", '<path class="pa-f-muted pa-o6" d="M72 100h96v84a8 8 0 0 1-8 8H80a8 8 0 0 1-8-8Z"/><path class="pa-f-inset pa-o6" d="M72 100l16-24h64l16 24"/><path class="pa-f-none pa-o4" d="M120 76v116"/><g class="pa-detail"><path class="pa-f-none pa-od" d="M72 124h96"/><path class="pa-f-none pa-od" d="M104 100h32"/></g>'],
  "prod-no-photo": ["pa-t0", '<rect class="pa-f-none pa-o4" x="64" y="72" width="112" height="104" rx="10" stroke-dasharray="10 8"/><circle class="pa-dot" cx="94" cy="102" r="5"/><path class="pa-f-none pa-o4" d="M76 160l28-32 20 20 16-14 24 26"/>'],
  "prod-phone": ["pa-t5", '<rect class="pa-f-primary pa-o6" x="88" y="52" width="64" height="140" rx="12"/><rect class="pa-f-soft pa-o4" x="99" y="70" width="42" height="96" rx="4"/><circle class="pa-dot" cx="120" cy="180" r="4"/><g class="pa-detail"><path class="pa-f-none pa-od" d="M110 61h20"/><path class="pa-f-none pa-od" d="M152 92v20M152 122v14"/></g>'],
  "prod-fashion": ["pa-t4", '<path class="pa-f-soft pa-o6" d="M92 66l-24 14 16 30 12-6v88a6 6 0 0 0 6 6h36a6 6 0 0 0 6-6v-88l12 6 16-30-24-14a28 14 0 0 1-56 0Z"/><path class="pa-f-none pa-o4" d="M100 62a24 12 0 0 0 40 0"/><g class="pa-detail"><path class="pa-f-none pa-od" stroke-dasharray="1 7" d="M100 188h40"/><path class="pa-f-none pa-od" stroke-dasharray="1 7" d="M76 100l10 4M164 100l-10 4"/></g>'],
  "prod-grocery": ["pa-t2", '<circle class="pa-f-saved pa-o6" cx="96" cy="92" r="18"/><circle class="pa-f-paper pa-o6" cx="140" cy="88" r="20"/><path class="pa-f-success pa-o6" d="M104 76c2-14 14-22 28-22-2 14-12 22-28 22Z"/><path class="pa-f-success pa-o6" d="M72 108h96l-8 84a8 8 0 0 1-8 7H88a8 8 0 0 1-8-7Z"/><path class="pa-f-none pa-o4" d="M72 108h96"/><g class="pa-detail"><path class="pa-f-none pa-od" d="M108 82c6-8 14-14 22-18"/><path class="pa-f-none pa-od" d="M84 132h72"/></g>'],
  "prod-beauty": ["pa-t4", '<rect class="pa-f-paper pa-o6" x="128" y="140" width="52" height="52" rx="10"/><path class="pa-f-inset pa-o4" d="M128 156h52"/><path class="pa-f-saved pa-o6" d="M76 104h44v88a8 8 0 0 1-8 8H84a8 8 0 0 1-8-8Z"/><path class="pa-f-muted pa-o6" d="M90 104V84h16v20"/><path class="pa-f-none pa-o6" d="M98 84V70h24"/><g class="pa-detail"><path class="pa-f-none pa-od" d="M86 132h24M86 144h24M86 156h16"/><path class="pa-f-none pa-od" d="M154 172c4 6 4 10 0 13-4-3-4-7 0-13Z"/></g>'],
  "prod-electronics": ["pa-t5", '<path class="pa-f-none pa-o6" d="M72 168v-44a48 48 0 0 1 96 0v44"/><rect class="pa-f-primary pa-o6" x="58" y="140" width="30" height="56" rx="12"/><rect class="pa-f-primary pa-o6" x="152" y="140" width="30" height="56" rx="12"/><g class="pa-detail"><rect class="pa-f-none pa-od" x="66" y="152" width="14" height="32" rx="7"/><rect class="pa-f-none pa-od" x="160" y="152" width="14" height="32" rx="7"/><path class="pa-f-none pa-od" d="M167 196c0 10-8 12-16 10"/></g>'],
  "prod-home": ["pa-t3", '<path class="pa-f-primary pa-o6" d="M92 64h56l16 52H76Z"/><path class="pa-f-none pa-o4" d="M76 116h88"/><path class="pa-f-none pa-o6" d="M120 116v64"/><path class="pa-f-muted pa-o6" d="M92 196h56l-6-16h-44Z"/><g class="pa-detail"><path class="pa-f-none pa-od" d="M64 84l-10-6M176 84l10-6M112 50l-4-12"/></g>'],
  "prod-sports": ["pa-t1", '<circle class="pa-f-paper pa-o6" cx="120" cy="128" r="62"/><path class="pa-f-primary pa-o4" d="M120 104l22 16-8 26h-28l-8-26Z"/><g class="pa-detail"><path class="pa-f-none pa-od" d="M120 104V70M142 120l30-12M134 146l20 24M106 146l-20 24M98 120l-30-12"/></g>'],
  "prod-baby": ["pa-t6", '<path class="pa-f-soft pa-o6" d="M92 108h56v76a16 16 0 0 1-16 16h-24a16 16 0 0 1-16-16Z"/><path class="pa-f-muted pa-o6" d="M88 108h64v-14H88Z"/><path class="pa-f-paper pa-o6" d="M104 94c0-16 6-24 16-32 10 8 16 16 16 32Z"/><g class="pa-detail"><path class="pa-f-none pa-od" d="M132 128h10M132 144h10M132 160h10M132 176h10"/></g>'],
  "prod-appliances": ["pa-t1", '<rect class="pa-f-paper pa-o6" x="84" y="48" width="72" height="152" rx="10"/><path class="pa-f-none pa-o4" d="M84 116h72M146 84v20M146 128v28"/><g class="pa-detail"><path class="pa-f-none pa-od" d="M96 172h24M96 182h24M96 192h24"/><circle class="pa-dot" cx="138" cy="66" r="4"/></g>'],
  "prod-books": ["pa-t3", '<rect class="pa-f-saved pa-o6" x="68" y="166" width="96" height="34" rx="6"/><path class="pa-f-none pa-o4" d="M82 166v34"/><rect class="pa-f-soft pa-o6" x="76" y="136" width="96" height="30" rx="6"/><path class="pa-f-none pa-o4" d="M90 136v30"/><rect class="pa-f-primary pa-o6" x="70" y="106" width="96" height="30" rx="6"/><path class="pa-f-none pa-o4" d="M84 106v30"/><g class="pa-detail"><path class="pa-f-none pa-od" d="M96 116h36M96 125h24"/><path class="pa-f-none pa-od" d="M148 147h14M148 156h14"/></g>'],
  "prod-toys": ["pa-t4", '<circle class="pa-f-muted pa-o6" cx="82" cy="84" r="20"/><circle class="pa-f-muted pa-o6" cx="158" cy="84" r="20"/><circle class="pa-f-inset pa-o4" cx="82" cy="84" r="10"/><circle class="pa-f-inset pa-o4" cx="158" cy="84" r="10"/><circle class="pa-f-muted pa-o6" cx="120" cy="128" r="54"/><ellipse class="pa-f-paper pa-o4" cx="120" cy="152" rx="24" ry="16"/><circle class="pa-dot" cx="120" cy="144" r="5"/><g class="pa-detail"><circle class="pa-dot" cx="100" cy="120" r="4"/><circle class="pa-dot" cx="140" cy="120" r="4"/><path class="pa-f-none pa-od" d="M108 156c4 4 8 6 12 6s8-2 12-6"/></g>'],
  "prod-jewellery": ["pa-t3", '<path class="pa-f-soft pa-o6" d="M120 52l28 20-10 24h-36l-10-24Z"/><circle class="pa-f-none pa-o6" cx="120" cy="146" r="46"/><circle class="pa-f-none pa-o4" cx="120" cy="146" r="34"/><path class="pa-f-none pa-o4" d="M120 52L102 96M120 52l18 44"/><g class="pa-detail"><path class="pa-f-none pa-od" d="M94 72h52M102 96l18-24 18 24"/><path class="pa-f-none pa-od" d="M78 66l-10-6M162 66l10-6"/></g>'],
  "prod-footwear": ["pa-t4", '<path class="pa-f-primary pa-o6" d="M60 196v-12c0-18 10-30 28-36l32-14 8-26h20l6 20c8-4 18-2 26 4v64Z"/><path class="pa-f-none pa-o4" d="M60 180h120M92 148c-6 10-8 20-8 32"/><g class="pa-detail"><path class="pa-f-none pa-od" d="M104 140l18-6M112 130l18-6M120 120l18-6"/><path class="pa-f-none pa-od" d="M76 184v8M100 184v8M124 184v8M148 184v8"/></g>'],
  "prod-bags": ["pa-t6", '<path class="pa-f-none pa-o4" d="M96 104C96 76 106 62 120 62c14 0 24 14 24 42M104 104c0-22 7-32 16-32s16 10 16 32"/><path class="pa-f-success pa-o6" d="M76 104h88l6 88a8 8 0 0 1-8 8H78a8 8 0 0 1-8-8Z"/><g class="pa-detail"><path class="pa-f-none pa-od" stroke-dasharray="1 7" d="M84 116h72"/><rect class="pa-f-none pa-od" x="102" y="140" width="36" height="36" rx="6"/></g>'],
  "prod-health": ["pa-t1", '<rect class="pa-f-paper pa-o6" x="92" y="96" width="56" height="104" rx="10"/><rect class="pa-f-muted pa-o6" x="100" y="72" width="40" height="24" rx="6"/><rect class="pa-f-soft pa-o4" x="104" y="124" width="32" height="48" rx="6"/><path class="pa-f-success" d="M116 132h8v10h8v12h-8v10h-8v-10h-8v-12h8Z"/><g class="pa-detail"><path class="pa-f-none pa-od" d="M108 78v12M120 78v12M132 78v12"/><path class="pa-f-none pa-od" d="M108 182h24M108 190h16"/></g>'],
  "prod-automotive": ["pa-t5", '<circle class="pa-f-muted pa-o6" cx="120" cy="128" r="62"/><circle class="pa-f-paper pa-o4" cx="120" cy="128" r="40"/><path class="pa-f-none pa-o4" d="M120 128V88M120 128l38-12M120 128l24 32M120 128l-24 32M120 128l-38-12"/><circle class="pa-f-primary pa-o4" cx="120" cy="128" r="12"/><g class="pa-detail"><path class="pa-f-none pa-od" d="M168 128h10M154 162l7 7M120 176v10M86 162l-7 7M72 128H62M86 94l-7-7M120 80V70M154 94l7-7"/><circle class="pa-dot" cx="134" cy="109" r="4"/><circle class="pa-dot" cx="143" cy="135" r="4"/><circle class="pa-dot" cx="120" cy="152" r="4"/><circle class="pa-dot" cx="97" cy="135" r="4"/><circle class="pa-dot" cx="106" cy="109" r="4"/></g>'],
  "prod-pet": ["pa-t2", '<ellipse class="pa-f-saved pa-o6" cx="72" cy="104" rx="13" ry="17"/><ellipse class="pa-f-saved pa-o6" cx="104" cy="88" rx="13" ry="17"/><ellipse class="pa-f-saved pa-o6" cx="136" cy="88" rx="13" ry="17"/><ellipse class="pa-f-saved pa-o6" cx="168" cy="104" rx="13" ry="17"/><ellipse class="pa-f-saved pa-o6" cx="120" cy="156" rx="36" ry="28"/>'],
  "prod-garden": ["pa-t2", '<path class="pa-f-success pa-o6" d="M120 104C104 78 92 72 84 76c4 18 18 30 36 28Z"/><path class="pa-f-success pa-o6" d="M120 104c16-26 28-32 36-28-4 18-18 30-36 28Z"/><path class="pa-f-none pa-o4" d="M120 128V84"/><path class="pa-f-muted pa-o6" d="M84 140h72l-9 52a8 8 0 0 1-8 8H101a8 8 0 0 1-8-8Z"/><rect class="pa-f-inset pa-o4" x="80" y="128" width="80" height="12" rx="6"/><g class="pa-detail"><path class="pa-f-none pa-od" d="M112 98c-10-10-18-16-24-19M128 98c10-10 18-16 24-19"/><circle class="pa-dot" cx="104" cy="134" r="4"/><circle class="pa-dot" cx="136" cy="134" r="4"/></g>']
};
const artSvg = (key) => {
  const [tint, body] = ART[key] || ART["prod-generic"];
  return `<svg viewBox="0 0 240 240" aria-hidden="true" focusable="false"><path class="pa-stage ${tint}" d="M36 216V118C36 72 74 38 120 26C166 38 204 72 204 118V216Z"/><path class="pa-arch" d="M48 216V120C48 80 80 50 120 40C160 50 192 80 192 120V216"/><ellipse class="pa-ground" cx="120" cy="206" rx="62" ry="9"/><g>${body}</g></svg>`;
};
/* bz-strings:begin */
const STRINGS = { en: {
bnFallback: "Bangla translation is in review; showing English.",
labelRegion: "Product photos",
labelRegionNamed: "Photos of {name}",
labelStage: "Photo {n} of {total}",
labelStageScope: "Photo {n} of {total} in {scope}",
labelStageBrowseHint: "Use arrow keys to browse.",
labelCounter: "{n} / {total}",
labelScopeSeller: "seller photos",
labelScopeBuyer: "buyer photos",
labelPrevious: "Previous photo",
labelNext: "Next photo",
labelFirst: "First photo",
labelLast: "Last photo",
labelZoom: "Zoom",
labelFit: "Fit",
labelZoomIn: "Zoom in",
labelZoomOut: "Zoom out",
labelFullResolution: "Full resolution reached.",
labelPlay: "Play video",
labelPlayDuration: "Play video, {duration}",
labelExpand: "Open in viewer",
labelSpinDrag: "Drag to turn",
labelSpinOpen: "Open turntable",
labelReport: "Report photo",
labelRetry: "Retry photo",
labelThumb: "Show {kind} {n} of {total}",
labelThumbSource: "Show {kind} {n} of {total}, {source}",
labelThumbDisclosure: "Show {kind} {n} of {total}, {disclosure}",
labelThumbFull: "Show {kind} {n} of {total}, {source}, {disclosure}",
labelThumbFailed: "thumbnail failed to load",
labelFilterAll: "All ({n})",
labelFilterSeller: "Seller ({n})",
labelFilterBuyer: "Buyer ({n})",
labelGroupBuyer: "Buyer photos",
labelGroupSeller: "Seller photos",
labelCurrent: "current",
chipAiGenerated: "AI-generated image",
chipAiEnhanced: "AI-enhanced photo",
chipEdited: "Edited photo",
chipBuyer: "Buyer photo",
chipBrand: "Brand image",
chipStock: "Stock photo",
chipRender: "Product render",
chipIllustration: "Illustration",
chipIllustrationScale: "Illustration, not to scale",
chipSample: "Sample shown",
chipRepresentative: "Representative image",
chipVariantMismatch: "Different variant shown",
markerAi: "AI",
markerEdited: "Edited",
sentenceAiGenerated: "This image was generated with AI. It is not a photograph of the product.",
sentenceAiEnhanced: "This photo was enhanced with AI. Details may differ from the product.",
sentenceEdited: "Edited: {edits}.",
sentenceBuyer: "Photo from a buyer.",
sentenceBuyerVerified: "Photo from a buyer, from a delivered order.",
sentenceBrand: "Image supplied by the brand.",
sentenceStock: "Stock photo. The item you receive may differ.",
sentenceRender: "Computer render, not a photograph.",
sentenceIllustration: "Illustration of {label}.",
sentenceSample: "A sample of this product is shown.",
sentenceRepresentative: "Representative image. Colour or finish may differ.",
sentencePhotoShows: "Photo shows {shown}. You selected {selected}.",
sentenceSyntheticFrames: "Some frames are computer-generated.",
sentenceNoCaptions: "No captions provided.",
editCropped: "cropped",
editColourAdjusted: "colour adjusted",
editBackgroundRemoved: "background removed",
editBackgroundReplaced: "background replaced",
editRetouched: "retouched",
editComposited: "composited",
editOther: "other editing",
labelLoading: "Loading photos.",
labelNoPhoto: "No photo available.",
labelEmptyBuyer: "No buyer photos yet.",
labelEmptySeller: "No seller photos yet.",
labelUnavailable: "Photos unavailable.",
labelSelectedUnavailable: "The selected photo is unavailable.",
labelDisabled: "Photos are unavailable right now.",
sentenceLoadFailed: "This photo failed to load.",
sentenceIllustrationInstead: "Illustration shown instead.",
sentenceInvalidItem: "This item could not be shown as supplied.",
sentenceMissingPoster: "This video has no poster image, so it cannot be shown yet.",
labelDescriptionMissing: "Photo {n} of {total}. Description not provided.",
qualityDimensions: "{w} x {h}",
qualityDuration: "Duration {duration}",
qualityFramesFull: "{frames} frames, full 360 degree turn",
qualityFramesPartial: "{frames} frames, {degrees} degree partial turn",
qualityCaptions: "Captions: {languages}",
announceSelection: "{scope} {n} of {total}. {disclosure}",
announceSelectionPlain: "Photo {n} of {total}.",
announceFilter: "{scope}: {n} photos.",
announceZoom: "Zoomed to {scale} percent.",
announceFit: "Back to fit view.",
announceVideoPlay: "Video playing.",
announceVideoPause: "Video paused.",
announceLoadFailed: "This photo failed to load.",
announceRetryOk: "Photo loaded.",
kindPhoto: "photo",
kindVideo: "video",
kindSpin: "turntable",
kindIllustration: "illustration",
sourceSeller: "seller photo",
sourceBuyer: "buyer photo",
sourceBrand: "brand image",
sourceStock: "stock photo",
sourceRender: "product render",
sourceIllustration: "illustration",
viewFront: "front view",
viewDetail: "detail view",
viewPackaging: "packaging view",
viewScale: "scale view" },
bn: {
bnFallback: "বাংলা অনুবাদ পর্যালোচনাধীন; ইংরেজি দেখানো হচ্ছে।",
labelRegion: "পণ্যের ছবি",
labelRegionNamed: "{name}-এর ছবি",
labelStage: "{total}টির মধ্যে {n} নম্বর ছবি",
labelStageScope: "{scope}-এ {total}টির মধ্যে {n} নম্বর ছবি",
labelStageBrowseHint: "ঘুরে দেখতে অ্যারো কী ব্যবহার করুন।",
labelCounter: "{n} / {total}",
labelScopeSeller: "বিক্রেতার ছবি",
labelScopeBuyer: "ক্রেতার ছবি",
labelPrevious: "আগের ছবি",
labelNext: "পরের ছবি",
labelFirst: "প্রথম ছবি",
labelLast: "শেষ ছবি",
labelZoom: "জুম",
labelFit: "ফিট",
labelZoomIn: "জুম ইন",
labelZoomOut: "জুম আউট",
labelFullResolution: "পূর্ণ রেজোলিউশনে পৌঁছেছে।",
labelPlay: "ভিডিও চালান",
labelPlayDuration: "ভিডিও চালান, {duration}",
labelExpand: "ভিউয়ারে খুলুন",
labelSpinDrag: "টেনে ঘোরান",
labelSpinOpen: "টার্নটেবিল খুলুন",
labelReport: "ছবির বিষয়ে জানান",
labelRetry: "ছবি আবার চেষ্টা করুন",
labelThumb: "{total}টির মধ্যে {n} নম্বর {kind} দেখান",
labelThumbSource: "{total}টির মধ্যে {n} নম্বর {kind} দেখান, {source}",
labelThumbDisclosure: "{total}টির মধ্যে {n} নম্বর {kind} দেখান, {disclosure}",
labelThumbFull: "{total}টির মধ্যে {n} নম্বর {kind} দেখান, {source}, {disclosure}",
labelThumbFailed: "থাম্বনেইল লোড হয়নি",
labelFilterAll: "সব ({n})",
labelFilterSeller: "বিক্রেতা ({n})",
labelFilterBuyer: "ক্রেতা ({n})",
labelGroupBuyer: "ক্রেতার ছবি",
labelGroupSeller: "বিক্রেতার ছবি",
labelCurrent: "বর্তমান",
chipAiGenerated: "AI দিয়ে তৈরি ছবি",
chipAiEnhanced: "AI দিয়ে উন্নত করা ছবি",
chipEdited: "সম্পাদিত ছবি",
chipBuyer: "ক্রেতার ছবি",
chipBrand: "ব্র্যান্ডের ছবি",
chipStock: "স্টক ছবি",
chipRender: "পণ্যের রেন্ডার",
chipIllustration: "চিত্রণ",
chipIllustrationScale: "চিত্রণ, মাপ অনুযায়ী নয়",
chipSample: "নমুনা দেখানো হয়েছে",
chipRepresentative: "প্রতিনিধিত্বমূলক ছবি",
chipVariantMismatch: "ভিন্ন ভ্যারিয়েন্ট দেখানো হয়েছে",
markerAi: "AI",
markerEdited: "সম্পাদিত",
sentenceAiGenerated: "এই ছবিটি AI দিয়ে তৈরি। এটি পণ্যের ছবি নয়।",
sentenceAiEnhanced: "এই ছবিটি AI দিয়ে উন্নত করা হয়েছে। বিবরণ পণ্যের থেকে আলাদা হতে পারে।",
sentenceEdited: "সম্পাদিত: {edits}।",
sentenceBuyer: "ক্রেতার দেওয়া ছবি।",
sentenceBuyerVerified: "ক্রেতার দেওয়া ছবি, ডেলিভারি পাওয়া অর্ডার থেকে।",
sentenceBrand: "ব্র্যান্ডের সরবরাহ করা ছবি।",
sentenceStock: "স্টক ছবি। আপনি যা পাবেন তা আলাদা হতে পারে।",
sentenceRender: "কম্পিউটার রেন্ডার, ছবি নয়।",
sentenceIllustration: "{label}-এর চিত্রণ।",
sentenceSample: "এই পণ্যের একটি নমুনা দেখানো হয়েছে।",
sentenceRepresentative: "প্রতিনিধিত্বমূলক ছবি। রঙ বা ফিনিশ আলাদা হতে পারে।",
sentencePhotoShows: "ছবিতে {shown} দেখানো হয়েছে। আপনি {selected} বেছেছেন।",
sentenceSyntheticFrames: "কিছু ফ্রেম কম্পিউটারে তৈরি।",
sentenceNoCaptions: "ক্যাপশন দেওয়া হয়নি।",
editCropped: "ক্রপ করা",
editColourAdjusted: "রঙ ঠিক করা",
editBackgroundRemoved: "পটভূমি সরানো",
editBackgroundReplaced: "পটভূমি বদলানো",
editRetouched: "রিটাচ করা",
editComposited: "কম্পোজিট করা",
editOther: "অন্য সম্পাদনা",
labelLoading: "ছবি লোড হচ্ছে।",
labelNoPhoto: "কোনো ছবি নেই।",
labelEmptyBuyer: "এখনো ক্রেতার ছবি নেই।",
labelEmptySeller: "এখনো বিক্রেতার ছবি নেই।",
labelUnavailable: "ছবি পাওয়া যাচ্ছে না।",
labelSelectedUnavailable: "বাছাই করা ছবিটি পাওয়া যাচ্ছে না।",
labelDisabled: "ছবি এখন পাওয়া যাচ্ছে না।",
sentenceLoadFailed: "এই ছবিটি লোড হয়নি।",
sentenceIllustrationInstead: "পরিবর্তে চিত্রণ দেখানো হয়েছে।",
sentenceInvalidItem: "এই আইটেমটি যেভাবে দেওয়া হয়েছে সেভাবে দেখানো যায়নি।",
sentenceMissingPoster: "এই ভিডিওর পোস্টার ছবি নেই, তাই এখন দেখানো যাচ্ছে না।",
labelDescriptionMissing: "{total}টির মধ্যে {n} নম্বর ছবি। বিবরণ দেওয়া হয়নি।",
qualityDimensions: "{w} x {h}",
qualityDuration: "সময়কাল {duration}",
qualityFramesFull: "{frames}টি ফ্রেম, পূর্ণ ৩৬০ ডিগ্রি ঘূর্ণন",
qualityFramesPartial: "{frames}টি ফ্রেম, {degrees} ডিগ্রি আংশিক ঘূর্ণন",
qualityCaptions: "ক্যাপশন: {languages}",
announceSelection: "{scope} {total}টির মধ্যে {n} নম্বর। {disclosure}",
announceSelectionPlain: "{total}টির মধ্যে {n} নম্বর ছবি।",
announceFilter: "{scope}: {n}টি ছবি।",
announceZoom: "{scale} শতাংশ জুম হয়েছে।",
announceFit: "ফিট দৃশ্যে ফিরেছে।",
announceVideoPlay: "ভিডিও চলছে।",
announceVideoPause: "ভিডিও থেমেছে।",
announceLoadFailed: "এই ছবিটি লোড হয়নি।",
announceRetryOk: "ছবি লোড হয়েছে।",
kindPhoto: "ছবি",
kindVideo: "ভিডিও",
kindSpin: "টার্নটেবিল",
kindIllustration: "চিত্রণ",
sourceSeller: "বিক্রেতার ছবি",
sourceBuyer: "ক্রেতার ছবি",
sourceBrand: "ব্র্যান্ডের ছবি",
sourceStock: "স্টক ছবি",
sourceRender: "পণ্যের রেন্ডার",
sourceIllustration: "চিত্রণ",
viewFront: "সামনের দৃশ্য",
viewDetail: "বিস্তারিত দৃশ্য",
viewPackaging: "প্যাকেজিং দৃশ্য",
viewScale: "মাপের দৃশ্য" } };
/* bz-strings:end */
const KINDS = ["image", "video", "spin", "illustration"];
const SOURCES = ["seller", "buyer", "brand", "stock", "render",
  "illustration", "unknown"];
const RELATIONS = ["exact", "sample", "representative"];
const EDITS = ["cropped", "colour-adjusted", "background-removed",
  "background-replaced", "retouched", "composited"];
const EDIT_KEYS = { "cropped": "editCropped",
  "colour-adjusted": "editColourAdjusted",
  "background-removed": "editBackgroundRemoved",
  "background-replaced": "editBackgroundReplaced",
  "retouched": "editRetouched", "composited": "editComposited" };
const VIEWS = ["front", "detail", "packaging", "scale"];
const FILTERS = ["all", "seller", "buyer"];
const DISCLOSURE_KEYS = new Set(["chipAiGenerated", "chipAiEnhanced",
  "chipEdited", "chipBuyer", "chipBrand", "chipStock", "chipRender",
  "chipIllustration", "chipIllustrationScale", "chipSample",
  "chipRepresentative", "chipVariantMismatch", "markerAi",
  "markerEdited", "sentenceAiGenerated", "sentenceAiEnhanced",
  "sentenceEdited", "sentenceBuyer", "sentenceBuyerVerified",
  "sentenceBrand", "sentenceStock", "sentenceRender",
  "sentenceIllustration", "sentenceSample", "sentenceRepresentative",
  "sentencePhotoShows", "sentenceSyntheticFrames",
  "sentenceNoCaptions", "sentenceLoadFailed",
  "sentenceIllustrationInstead"]);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;",
    "'": "&#39;" }[c]));
const kebab = (k) => k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
const camel = (a) => a.replace(/-([a-z0-9])/g,
  (_, c) => c.toUpperCase());
const labelAttr = (k) => "label-" + kebab(k);
/* URL allowlist: https, or same-origin relative. Anything else makes
   the item an error tile; it is never silently dropped. */
const safeUrl = (v) => {
  if (typeof v !== "string") return null;
  const s = v.trim();
  if (!s || /[\s<>"']/.test(s)) return null;
  if (/^https:\/\//i.test(s)) return s;
  if (/^(?:\/|\.\/|\.\.\/)[^/]/.test(s) || s === "/") return s;
  if (/^[a-z0-9._~-]+(?:\/[a-z0-9._~!$&()*+,;=:@%-]*)*$/i.test(s)
    && !/:/.test(s)) return s;
  return null;
};
const safeSrcset = (v) => {
  if (typeof v !== "string" || !v.trim()) return null;
  const parts = v.split(",").map((p) => p.trim()).filter(Boolean);
  const out = [];
  for (const part of parts) {
    const [url, ...rest] = part.split(/\s+/);
    if (!safeUrl(url)) return null;
    if (rest.length > 1
      || (rest.length === 1 && !/^\d+(?:\.\d+)?[wx]$/.test(rest[0])))
      return null;
    out.push(part);
  }
  return out.length ? out.join(", ") : null;
};
const BASE = ("entity-id media value source-filter viewer label "
  + "product-name selected-variant-id selected-variant-label art "
  + "data-saver disabled disabled-reason loading error locale "
  + "numerals motion theme variant").split(" ");
const ATTRS = BASE.concat(
  Object.keys(STRINGS.en).map((k) => "label-" + kebab(k)));
const BOOLS = new Set(["dataSaver", "disabled", "loading"]);
/* Alias block: private aliases with light-dark() fallbacks carrying
   canonical values (apply-rulings R-02). Hex lives only here. */
const STYLES = `
:host{--_surface:var(--bz-surface,light-dark(#FFFDF7,#1E1C1A));--_surface-muted:var(--bz-surface-muted,light-dark(#F0E7D3,#272421));--_surface-inset:var(--bz-surface-inset,light-dark(#EAE0C9,#0F0E0C));--_surface-overlay:var(--bz-surface-overlay,light-dark(#FFFFFF,#373431));--_text:var(--bz-text,light-dark(#1D2A23,#F7ECDE));--_text-muted:var(--bz-text-muted,light-dark(#4C5A50,#CDBFAC));--_border:var(--bz-border,light-dark(#D9CFB8,#4B463F));--_border-strong:var(--bz-border-strong,light-dark(#776F5C,#958A7A));--_primary:var(--bz-primary,light-dark(#09555B,#1DA3C2));--_primary-hover:var(--bz-primary-hover,light-dark(#074A50,#2CBADA));--_on-primary:var(--bz-on-primary,light-dark(#FFFFFF,#04262B));--_primary-soft:var(--bz-primary-soft,light-dark(#DCEEE9,#1E3438));--_primary-text:var(--bz-primary-text,light-dark(#06444A,#41CBEB));--_warning:var(--bz-warning,light-dark(#B87D0E,#ED9913));--_warning-text:var(--bz-warning-text,light-dark(#7A4703,#FFBD54));--_warning-tint:var(--bz-warning-tint,light-dark(#F6E7C8,#3B2E19));--_danger-text:var(--bz-danger-text,light-dark(#9C1F18,#FF8E80));--_danger-tint:var(--bz-danger-tint,light-dark(#F9E3DE,#4E251E));--_success:var(--bz-success,light-dark(#3F822C,#81F135));--_saved:var(--bz-saved,light-dark(#5E2B7A,#FFA6D1));--_focus-ring:var(--bz-focus-ring,light-dark(#063F4A,#A2D8FF));--_focus-inner:var(--bz-focus-inner,light-dark(#FFFFFF,#0D1114));--_cat1:light-dark(#D4EDEB,#223632);--_cat2:light-dark(#D7EFDB,#223822);--_cat3:light-dark(#F2E6DE,#422E20);--_cat4:light-dark(#F3E2EB,#4F2437);--_cat5:light-dark(#E2E9F3,#253347);--_cat6:light-dark(#F3E4E2,#4D2922);--_cat7:light-dark(#EEE6F5,#442556);--_font:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto),"Noto Sans Bengali","Hind Siliguri",sans-serif;--_sp1:var(--bz-space-1,0.125rem);--_sp2:var(--bz-space-2,0.25rem);--_sp3:var(--bz-space-3,0.375rem);--_sp4:var(--bz-space-4,0.5rem);--_sp5:var(--bz-space-5,0.75rem);--_radius-sm:var(--bz-radius-sm,8px);--_radius-lg:var(--bz-radius-lg,16px);--_radius-pill:var(--bz-radius-pill,999px);--_radius-round:var(--bz-radius-round,50%);--_shadow-1:var(--bz-shadow-1,0 1px 2px rgb(23 32 28 / 0.06),0 1px 3px rgb(23 32 28 / 0.08));--_shadow-2:var(--bz-shadow-2,0 2px 4px rgb(23 32 28 / 0.06),0 4px 12px rgb(23 32 28 / 0.10));--_h-min:var(--bz-control-h-min,max(44px,2.75rem));--_duration-1:var(--bz-duration-1,120ms);--_duration-2:var(--bz-duration-2,180ms);--_duration-3:var(--bz-duration-3,240ms);--_duration-4:var(--bz-duration-4,300ms);--_ease-enter:var(--bz-ease-enter,cubic-bezier(0.2,0,0,1));--_ease-standard:var(--bz-ease-standard,cubic-bezier(0.4,0,0.2,1));--_ease-linear:var(--bz-ease-linear,linear);--_period-spinner:var(--bz-period-spinner,900ms);--_period-shimmer:var(--bz-period-shimmer,1400ms);--_type-scale:var(--bz-type-scale,1);--_z-base:var(--bz-z-base,0);display:block;container:bz-panel / inline-size;color-scheme:light dark;font-family:var(--_font);color:var(--_text)}
:host([theme="dark"]){color-scheme:dark}:host([theme="light"]){color-scheme:light}
:host(:dir(rtl)) .fl{transform:scaleX(-1)}
*{box-sizing:border-box}[hidden]{display:none!important}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;padding:0}
button:disabled{cursor:not-allowed}
.ic{flex:none;display:block}
.vh{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.wrap{display:block;max-inline-size:100%}
.stage{position:relative;aspect-ratio:1;inline-size:100%;max-block-size:min(560px,70dvh);background:var(--_surface-inset);border:1px solid var(--_border);border-radius:var(--_radius-lg);overflow:hidden;touch-action:pan-y}
.stage.hero{box-shadow:var(--_shadow-1)}
.media{position:absolute;inset:0;display:grid;place-items:center;overflow:hidden}
.zoomwrap{inline-size:100%;block-size:100%;display:grid;place-items:center;transition:transform var(--_duration-3) var(--_ease-enter)}
.zoomwrap.dragging{transition:none}
.media img.main,.media video.main{inline-size:100%;block-size:100%;object-fit:contain;display:block}
.media .art{inline-size:100%;block-size:100%;display:grid;place-items:center;padding:6%}
.media .art svg{inline-size:100%;block-size:100%;max-inline-size:480px;display:block}
@media(hover:hover) and (pointer:fine){
.stage[data-kind="image"]:not(.zoomed) img.main{transition:transform var(--_duration-2) var(--_ease-standard)}
.stage[data-kind="image"]:not(.zoomed):hover img.main{transform:scale(1.04)}}
.pa-stage{stroke:none}.pa-t0{fill:var(--_surface-muted)}.pa-t1{fill:var(--_cat1)}.pa-t2{fill:var(--_cat2)}.pa-t3{fill:var(--_cat3)}
.pa-t4{fill:var(--_cat4)}.pa-t5{fill:var(--_cat5)}.pa-t6{fill:var(--_cat6)}.pa-t7{fill:var(--_cat7)}
.pa-arch{fill:none;stroke:var(--_border-strong);stroke-width:4}.pa-ground{fill:var(--_surface-inset)}
.pa-f-paper{fill:var(--_surface)}.pa-f-soft{fill:var(--_primary-soft)}.pa-f-primary{fill:var(--_primary)}
.pa-f-success{fill:var(--_success)}.pa-f-saved{fill:var(--_saved)}.pa-f-muted{fill:var(--_surface-muted)}
.pa-f-inset{fill:var(--_surface-inset)}.pa-f-none{fill:none}.pa-dot{fill:var(--_text)}
.pa-o6{stroke:var(--_text);stroke-width:6}.pa-o4{stroke:var(--_text);stroke-width:4}
.pa-od{stroke:var(--_text-muted);stroke-width:2.5}
.art svg *{stroke-linecap:round;stroke-linejoin:round}
.thumb .pa-detail{display:none}
.chips{position:absolute;inset-block-start:var(--_sp4);inset-inline-start:var(--_sp4);z-index:calc(var(--_z-base) + 2);display:flex;flex-direction:column;align-items:flex-start;gap:var(--_sp3);max-inline-size:calc(100% - var(--_sp4) * 2);pointer-events:none}
.dchip{display:inline-flex;align-items:center;gap:var(--_sp2);min-block-size:28px;padding-block:var(--_sp1);padding-inline:var(--_sp5);border-radius:var(--_radius-pill);font-size:0.75rem;font-weight:600;line-height:1.35;background:var(--_primary-soft);color:var(--_primary-text);border:1px solid var(--_primary-text)}
.dchip.warn{background:var(--_warning-tint);color:var(--_warning-text);border-color:var(--_warning)}
.nav{position:absolute;inset-block-start:50%;translate:0 -50%;z-index:calc(var(--_z-base) + 2);inline-size:44px;block-size:44px;border-radius:var(--_radius-round);display:grid;place-items:center;background:var(--_surface);color:var(--_text);border:1px solid var(--_border);box-shadow:var(--_shadow-2);transition:background-color var(--_duration-1) var(--_ease-standard)}
.nav.prev{inset-inline-start:var(--_sp4)}.nav.next{inset-inline-end:var(--_sp4)}
.nav:disabled{color:var(--_text-muted);box-shadow:none}
.counter{position:absolute;inset-block-end:var(--_sp4);inset-inline-start:var(--_sp4);z-index:calc(var(--_z-base) + 2);min-block-size:28px;display:inline-flex;align-items:center;padding-inline:var(--_sp5);border-radius:var(--_radius-pill);background:var(--_surface-overlay);color:var(--_text);border:1px solid var(--_border);box-shadow:var(--_shadow-2);font-size:0.75rem;font-weight:600;font-variant-numeric:tabular-nums;unicode-bidi:isolate}
.pillbtn{position:absolute;inset-block-end:var(--_sp4);inset-inline-end:var(--_sp4);z-index:calc(var(--_z-base) + 2);min-block-size:var(--_h-min);display:inline-flex;align-items:center;gap:var(--_sp3);padding-inline:var(--_sp5);border-radius:var(--_radius-pill);background:var(--_surface);color:var(--_text);border:1px solid var(--_border);box-shadow:var(--_shadow-2);font-size:0.875rem;font-weight:600;transition:background-color var(--_duration-1) var(--_ease-standard)}
.zoomrow{position:absolute;inset-block-end:var(--_sp4);inset-inline-end:var(--_sp4);z-index:calc(var(--_z-base) + 2);display:flex;gap:var(--_sp3)}
.zoomrow .pillbtn{position:static}
.pillbtn:disabled{color:var(--_text-muted);box-shadow:none}
.play{position:absolute;inset-block-start:50%;inset-inline-start:50%;translate:-50% -50%;z-index:calc(var(--_z-base) + 2);inline-size:56px;block-size:56px;border-radius:var(--_radius-round);display:grid;place-items:center;background:var(--_primary);color:var(--_on-primary);box-shadow:var(--_shadow-2);transition:background-color var(--_duration-1) var(--_ease-standard)}
.play:hover{background:var(--_primary-hover)}
.duration{position:absolute;inset-block-end:var(--_sp4);inset-inline-end:var(--_sp4);z-index:calc(var(--_z-base) + 2);min-block-size:28px;display:inline-flex;align-items:center;padding-inline:var(--_sp5);border-radius:var(--_radius-pill);background:var(--_surface);color:var(--_text);border:1px solid var(--_border);font-size:0.75rem;font-weight:600;font-variant-numeric:tabular-nums;unicode-bidi:isolate}
.spinwait{position:absolute;inset-block-start:50%;inset-inline-start:50%;translate:-50% -50%;z-index:calc(var(--_z-base) + 2);color:var(--_text-muted)}
.spinwait svg{animation:bz-spin var(--_period-spinner) var(--_ease-linear) infinite}
@keyframes bz-spin{to{transform:rotate(360deg)}}
.skel{position:absolute;inset:0;background:var(--_surface-inset)}
.skel::after{content:"";position:absolute;inset:0;background:var(--_surface-muted);opacity:0;animation:bz-sheen var(--_period-shimmer) var(--_ease-linear) var(--_duration-4) infinite}
@keyframes bz-sheen{0%{opacity:0}50%{opacity:0.55}100%{opacity:0}}
.wrap[data-offscreen] .skel::after,.wrap[data-offscreen] .spinwait svg{animation-play-state:paused}
.caption{min-block-size:40px;margin-block-start:var(--_sp4);font-size:calc(0.75rem * var(--_type-scale));line-height:1.55;color:var(--_text)}
.wrap.bnText .caption{font-size:calc(0.8125rem * var(--_type-scale));line-height:1.65}
.caption p{margin:0}
.caption .hostcap{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;unicode-bidi:plaintext}
.caption .quality{color:var(--_text-muted)}
.caption .reason{font-weight:600}
.actions{display:flex;flex-wrap:wrap;gap:var(--_sp4);margin-block-start:var(--_sp2)}
.ghost{min-block-size:var(--_h-min);display:inline-flex;align-items:center;gap:var(--_sp3);padding-inline:var(--_sp4);border-radius:var(--_radius-pill);color:var(--_primary-text);font-size:0.875rem;font-weight:600;transition:background-color var(--_duration-1) var(--_ease-standard)}
.ghost:hover{background:var(--_primary-soft)}
.filter{display:flex;flex-wrap:wrap;gap:var(--_sp4);margin-block-start:var(--_sp5)}
.fchip{min-block-size:var(--_h-min);display:inline-flex;align-items:center;border-radius:var(--_radius-pill)}
.fchip .vis{min-block-size:32px;display:inline-flex;align-items:center;gap:var(--_sp3);padding-inline:var(--_sp5);border-radius:var(--_radius-pill);background:var(--_surface);color:var(--_text);border:1px solid var(--_border-strong);font-size:0.875rem;font-weight:500;transition:background-color var(--_duration-1) var(--_ease-standard)}
.fchip[aria-pressed="true"] .vis{background:var(--_primary);color:var(--_on-primary);border-color:var(--_primary);font-weight:600}
.fchip:disabled .vis{color:var(--_text-muted);border-color:var(--_border)}
.rail{display:flex;gap:var(--_sp4);overflow-x:auto;scroll-snap-type:inline proximity;scroll-padding-inline:var(--_sp4);padding-block:var(--_sp3);padding-inline:var(--_sp2);margin-block-start:var(--_sp5);scrollbar-width:thin}
.rail.fade-end{mask-image:linear-gradient(to right,currentColor calc(100% - 24px),transparent)}
:host(:dir(rtl)) .rail.fade-end{mask-image:linear-gradient(to left,currentColor calc(100% - 24px),transparent)}
.thumb{flex:none;position:relative;inline-size:64px;block-size:64px;border-radius:var(--_radius-sm);border:1px solid var(--_border);background:var(--_surface-inset);overflow:hidden;scroll-snap-align:start;padding:0}
.thumb img{inline-size:100%;block-size:100%;object-fit:contain;display:block}
.thumb .art{inline-size:100%;block-size:100%;display:grid;place-items:center;padding:8%}
.thumb .art svg{inline-size:100%;block-size:100%;display:block}
.thumb[aria-current="true"]{border:2px solid var(--_primary);box-shadow:inset 0 0 0 1px var(--_primary)}
.thumb .bar{position:absolute;inset-inline:0;inset-block-end:0;block-size:4px;background:var(--_primary)}
.thumb:disabled{color:var(--_text-muted)}
.markers{position:absolute;inset-block-end:calc(var(--_sp1) * 2);inset-inline-start:calc(var(--_sp1) * 2);display:flex;gap:var(--_sp1);pointer-events:none}
.marker{min-block-size:20px;display:inline-flex;align-items:center;gap:var(--_sp1);padding-inline:var(--_sp2);border-radius:var(--_radius-pill);background:var(--_surface);color:var(--_text);border:1px solid var(--_border);font-size:0.75rem;font-weight:600;line-height:1.2}
.marker.err{color:var(--_danger-text);background:var(--_danger-tint);border-color:var(--_danger-text)}
.tduration{position:absolute;inset-block-end:calc(var(--_sp1) * 2);inset-inline-end:calc(var(--_sp1) * 2);min-block-size:20px;display:inline-flex;align-items:center;padding-inline:var(--_sp2);border-radius:var(--_radius-pill);background:var(--_surface);color:var(--_text);border:1px solid var(--_border);font-size:0.75rem;font-weight:600;font-variant-numeric:tabular-nums;unicode-bidi:isolate;pointer-events:none}
.divider{flex:none;display:flex;align-items:stretch;gap:var(--_sp3);padding-inline:var(--_sp2)}
.divider .rule{inline-size:1px;background:var(--_border-strong)}
.divider .word{writing-mode:vertical-rl;font-size:0.75rem;font-weight:600;color:var(--_text-muted);align-self:center;white-space:nowrap}
:host(:dir(rtl)) .divider .word,.wrap.bnText .divider .word{writing-mode:horizontal-tb}
.bn{margin:var(--_sp2) 0 0;font-size:0.75rem;line-height:1.45;color:var(--_text-muted)}
@container bz-panel (min-width:1024px){
.thumb{inline-size:72px;block-size:72px}
.nav{inline-size:48px;block-size:48px}}
button:focus-visible{outline:none;box-shadow:0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring)}
.thumb[aria-current="true"]:focus-visible{box-shadow:inset 0 0 0 1px var(--_primary),0 0 0 2px var(--_focus-inner),0 0 0 5px var(--_focus-ring)}
[data-bz-focus-ring]:focus{outline:3px solid currentColor;outline-offset:2px}
@media(prefers-contrast:more){:focus-visible,[data-bz-focus-ring]:focus{outline-width:4px}}
@media(prefers-reduced-motion:reduce){
:host{--_duration-1:0ms;--_duration-2:0ms;--_duration-3:0ms}
*{transition:none!important}
.stage img.main{transform:none}
.skel::after,.spinwait svg{animation:none}}
:host([motion="reduce"]){--_duration-1:0ms;--_duration-2:0ms;--_duration-3:0ms}
:host([motion="reduce"]) *{transition:none!important}
:host([motion="reduce"]) .stage img.main{transform:none}
:host([motion="reduce"]) .skel::after,:host([motion="reduce"]) .spinwait svg{animation:none}
@media(forced-colors:active){
.stage{background:Canvas;border-color:CanvasText;box-shadow:none}
.nav,.pillbtn,.counter,.duration,.marker,.tduration{background:ButtonFace;color:ButtonText;border:1px solid ButtonBorder;box-shadow:none}
.nav:disabled,.pillbtn:disabled{color:GrayText}
.play{background:ButtonFace;color:ButtonText;border:1px solid ButtonBorder;box-shadow:none}
.dchip{background:Canvas;color:CanvasText;border:1px solid CanvasText}
.fchip .vis{background:ButtonFace;color:ButtonText;border:1px solid ButtonBorder}
.fchip[aria-pressed="true"] .vis{background:Highlight;color:HighlightText;border-color:Highlight}
.thumb{background:Canvas;border-color:CanvasText}
.thumb[aria-current="true"]{border:2px solid Highlight;box-shadow:none}
.thumb .bar{background:Highlight}
.divider .rule{background:CanvasText}
.caption,.caption .quality,.divider .word,.bn{color:CanvasText}
.rail{mask-image:none}
.pa-stage,.pa-ground{fill:Canvas}.pa-arch{stroke:ButtonBorder}
[class*="pa-f-"]{fill:Canvas}.pa-dot{fill:CanvasText}
.pa-o6,.pa-o4,.pa-od{stroke:CanvasText}
button:focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}
[data-bz-focus-ring]:focus{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
h1,h2,h3,h4,p,li,button,a,label,legend{overflow-wrap:break-word}
/* Design variants: .wrap[data-variant] marker; default above
   unchanged. Chrome only; disclosure words stay visible. */
.wrap{--_v-cream:#FFF8EC;--_v-paper:#FFFDF4;--_v-ink:#111111;--_v-marigold:#F6B51E;--_v-gold-soft:#FFE9B8;--_v-pink:#FF3D71;--_v-yellow:#FFD23F;--_v-gold:#FFC300;--_v-green:#0A7A42;--_v-green-dark:#065C31;--_v-red:#C8102E;--_v-swiss:#E30613;--_v-grey:#F2F2F2;--_v-night:#0D0F1C;--_v-indigo:#1A1F42;--_v-violet:#7B2FF7;--_v-magenta:#F107A3;--_v-lilac:#B16CFF;--_v-orange:#F85606;--_v-orange-soft:#FF7A18;--_v-cream2:#FFF6EC;--_v-sand:#FFE7CF;--_v-clay-bg:#FDF1EC;--_v-clay:#D9481C;--_v-clay-ink:#3D2C29;--_v-clay-soft:#FFAB8F;--_v-clay-pale:#FFE0CF;--_v-mint:#E8F7EE;--_v-blue-soft:#A2D8FF;--_v-green-soft:#B8F1CC;--_v-pink-soft:#FFC7D6;--_v-lilac-soft:#E3D7FF;--_v-amber-soft:#FFE3B3;--_v-amber-dark:#E08A00;--_v-gold-pale:#FFF3CF;--_v-teal-soft:#C7F0EA;--_v-peach-soft:#FFD9C7;--_accent:var(--bz-accent,#F0A202);}
.wrap.dv{position:relative;padding:calc(var(--_sp5) + var(--_sp4));border-radius:20px;box-shadow:0 20px 44px color-mix(in srgb,var(--_v-ink) 28%,transparent)}
.wrap.dv .stage{box-shadow:none}
.wrap.dv .chips{inset-block-start:var(--_sp5);inset-inline-start:var(--_sp5);gap:var(--_sp3)}
.wrap.dv .dchip{min-block-size:32px;padding-inline:var(--_sp5);font-weight:800;letter-spacing:.02em}
.wrap.dv .nav{inline-size:48px;block-size:48px}
.wrap.dv .nav.prev{inset-inline-start:var(--_sp5)}
.wrap.dv .nav.next{inset-inline-end:var(--_sp5)}
.wrap.dv .counter{inset-block-end:var(--_sp5);inset-inline-start:var(--_sp5);min-block-size:32px;font-weight:800}
.wrap.dv .pillbtn{inset-block-end:var(--_sp5);inset-inline-end:var(--_sp5);font-weight:800}
.wrap.dv .duration{inset-block-end:var(--_sp5);inset-inline-end:var(--_sp5);font-weight:800}
.wrap.dv .zoomrow{inset-block-end:var(--_sp5);inset-inline-end:var(--_sp5);gap:var(--_sp3)}
.wrap.dv .caption{margin-block-start:var(--_sp5);font-size:.875rem;line-height:1.6}
.wrap.dv .actions{gap:var(--_sp4);margin-block-start:var(--_sp3)}
.wrap.dv .ghost{font-weight:800}
.wrap.dv .filter{gap:var(--_sp4);margin-block-start:var(--_sp5)}
.wrap.dv .fchip .vis{min-block-size:36px;font-weight:700}
.wrap.dv .rail{gap:var(--_sp4);margin-block-start:var(--_sp5);padding-block:var(--_sp4);padding-inline:var(--_sp2)}
.wrap.dv .thumb{inline-size:72px;block-size:72px}
.wrap.dv .thumb .bar{block-size:5px}
.wrap.dv .divider{gap:var(--_sp3);padding-inline:var(--_sp2)}
.wrap.dv .divider .word{font-weight:800;letter-spacing:.08em}
.wrap.dv .bn{margin-block-start:var(--_sp4)}
.wrap.dv .nav:disabled,.wrap.dv .pillbtn:disabled,.wrap.dv .fchip:disabled .vis{opacity:.45}
.wrap.dv .thumb,.wrap.dv .nav,.wrap.dv .pillbtn,.wrap.dv .play,.wrap.dv .fchip .vis{transition:transform var(--_duration-2) var(--_ease-enter)}
.wrap.dv .thumb:active,.wrap.dv .nav:active,.wrap.dv .pillbtn:active,.wrap.dv .fchip:active .vis{transform:scale(.97)}
.wrap.dv .play:active{transform:scale(.95)}
.wrap.dv .marker.err{background:var(--_v-pink-soft);color:var(--_v-red);border-color:var(--_v-red)}
.wrap.dv button:focus-visible{outline:3px solid var(--_accent);outline-offset:2px}
@container bz-panel (min-width:1024px){
.wrap.dv{padding:calc(var(--_sp5) + var(--_sp5))}
.wrap.dv .thumb{inline-size:84px;block-size:84px}
.wrap.dv-deal-machine .thumb{inline-size:72px;block-size:72px}
.wrap.dv .nav{inline-size:52px;block-size:52px}}
.wrap.dv-loud-bazaar{background:var(--_v-cream);color:var(--_text)}
.dv-loud-bazaar .stage{background:linear-gradient(180deg,var(--_v-teal-soft),var(--_v-mint));border:3px solid var(--_primary);border-radius:180px 180px 18px 18px;box-shadow:0 18px 36px color-mix(in srgb,var(--_v-marigold) 42%,transparent)}
.dv-loud-bazaar .pa-stage{fill:var(--_v-mint)}
.dv-loud-bazaar .pa-arch{stroke:var(--_v-amber-dark)}
.dv-loud-bazaar .dchip{background:var(--_v-marigold);color:var(--_v-ink);border:2px solid var(--_primary)}
.dv-loud-bazaar .dchip.warn{background:var(--_danger-text);color:var(--_v-cream);border-color:var(--_v-gold)}
.dv-loud-bazaar .nav{background:var(--_v-gold);color:var(--_v-ink);border:2px solid var(--_primary)}
.dv-loud-bazaar .nav:hover{background:var(--_v-marigold)}
.dv-loud-bazaar .counter{background:var(--_primary);color:var(--_v-cream);border-color:transparent}
.dv-loud-bazaar .pillbtn{background:linear-gradient(135deg,var(--_accent),var(--_v-amber-dark));color:var(--_v-ink);border-color:transparent;box-shadow:0 10px 22px color-mix(in srgb,var(--_v-marigold) 45%,transparent)}
.dv-loud-bazaar .play{background:var(--_danger-text);color:var(--_v-cream);border:3px solid var(--_v-gold)}
.dv-loud-bazaar .duration{background:var(--_v-gold-soft);color:var(--_v-ink);border-color:var(--_v-marigold)}
.dv-loud-bazaar .caption{color:var(--_text)}
.dv-loud-bazaar .caption .reason{color:var(--_danger-text)}
.dv-loud-bazaar .ghost{color:var(--_danger-text)}
.dv-loud-bazaar .ghost:hover{background:var(--_v-gold-soft)}
.dv-loud-bazaar .fchip .vis{background:var(--_v-paper);color:var(--_primary-text);border:2px solid var(--_primary);text-transform:uppercase;letter-spacing:.04em}
.dv-loud-bazaar .fchip[aria-pressed="true"] .vis{background:var(--_primary);color:var(--_v-cream);border-color:var(--_v-marigold)}
.dv-loud-bazaar .thumb{background:var(--_v-mint);border:2px solid color-mix(in srgb,var(--_primary) 35%,transparent);border-radius:36px 36px 10px 10px}
.dv-loud-bazaar .thumb:hover{border-color:var(--_v-amber-dark)}
.dv-loud-bazaar .thumb[aria-current="true"]{border:3px solid var(--_v-amber-dark);box-shadow:0 10px 20px color-mix(in srgb,var(--_v-marigold) 40%,transparent)}
.dv-loud-bazaar .thumb .bar{background:var(--_v-marigold)}
.dv-loud-bazaar .marker,.dv-loud-bazaar .tduration{background:var(--_v-gold-soft);color:var(--_v-ink);border-color:var(--_v-marigold)}
.dv-loud-bazaar .divider .rule{background:var(--_v-marigold)}
.dv-loud-bazaar .divider .word{color:var(--_danger-text);text-transform:uppercase}
.dv-loud-bazaar .skel{background:var(--_v-teal-soft)}
.dv-loud-bazaar button:focus-visible{outline:3px solid var(--_v-red)}
.wrap.dv-premium-river{background:color-mix(in srgb,var(--_primary) 78%,var(--_v-night));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_accent) 44%,transparent);border-radius:8px}
.dv-premium-river .stage{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 48%,transparent);border-radius:6px}
.dv-premium-river .pa-stage{fill:color-mix(in srgb,var(--_primary) 62%,var(--_v-night))}
.dv-premium-river .pa-arch{stroke:var(--_accent)}
.dv-premium-river .dchip{background:transparent;color:var(--_accent);border:1px solid color-mix(in srgb,var(--_accent) 58%,transparent);text-transform:uppercase;letter-spacing:.1em;font-size:.6875rem}
.dv-premium-river .dchip.warn{background:var(--_accent);color:var(--_v-ink);border-color:transparent}
.dv-premium-river .nav{background:transparent;color:var(--_accent);border:1px solid color-mix(in srgb,var(--_accent) 55%,transparent);box-shadow:none}
.dv-premium-river .nav:hover{background:color-mix(in srgb,var(--_accent) 16%,transparent)}
.dv-premium-river .counter{background:transparent;color:var(--_accent);border:1px solid color-mix(in srgb,var(--_accent) 48%,transparent);box-shadow:none;letter-spacing:.12em}
.dv-premium-river .pillbtn{background:var(--_accent);color:var(--_v-ink);border-color:transparent;border-radius:0;text-transform:uppercase;letter-spacing:.13em;font-size:.75rem;box-shadow:none}
.dv-premium-river .play{background:var(--_accent);color:var(--_v-ink);box-shadow:0 14px 28px color-mix(in srgb,var(--_v-marigold) 30%,transparent)}
.dv-premium-river .duration{background:transparent;color:var(--_accent);border-color:color-mix(in srgb,var(--_accent) 48%,transparent)}
.dv-premium-river .caption{font-family:serif;font-size:1rem;color:var(--_v-cream)}
.dv-premium-river .caption .quality{color:color-mix(in srgb,var(--_v-cream) 72%,var(--_primary))}
.dv-premium-river .caption .reason{color:var(--_accent)}
.dv-premium-river .ghost{color:var(--_accent);text-transform:uppercase;letter-spacing:.12em;font-size:.75rem}
.dv-premium-river .ghost:hover{background:color-mix(in srgb,var(--_accent) 14%,transparent)}
.dv-premium-river .fchip .vis{background:transparent;color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_accent) 44%,transparent);border-radius:0;text-transform:uppercase;letter-spacing:.12em;font-size:.75rem}
.dv-premium-river .fchip[aria-pressed="true"] .vis{background:var(--_accent);color:var(--_v-ink);border-color:transparent}
.dv-premium-river .thumb{background:color-mix(in srgb,var(--_v-cream) 5%,transparent);border:1px solid color-mix(in srgb,var(--_accent) 36%,transparent);border-radius:4px}
.dv-premium-river .thumb:hover{border-color:var(--_accent)}
.dv-premium-river .thumb[aria-current="true"]{border:2px solid var(--_accent);box-shadow:0 12px 24px color-mix(in srgb,var(--_v-marigold) 28%,transparent)}
.dv-premium-river .thumb .bar{background:var(--_accent)}
.dv-premium-river .marker,.dv-premium-river .tduration{background:var(--_v-night);color:var(--_accent);border-color:color-mix(in srgb,var(--_accent) 52%,transparent);border-radius:0}
.dv-premium-river .divider .rule{background:color-mix(in srgb,var(--_accent) 55%,transparent)}
.dv-premium-river .divider .word{color:var(--_accent);text-transform:uppercase;letter-spacing:.16em}
.dv-premium-river .bn{color:color-mix(in srgb,var(--_v-cream) 72%,var(--_primary))}
.dv-premium-river .skel{background:color-mix(in srgb,var(--_v-cream) 12%,transparent)}
.dv-premium-river .spinwait{color:var(--_accent)}
.dv-premium-river button:focus-visible{outline:3px solid var(--_accent)}
.wrap.dv-neo-brutal{background:var(--_v-paper);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:10px 10px 0 var(--_v-ink)}
.dv-neo-brutal .stage{background:var(--_v-amber-soft);border:3px solid var(--_v-ink);border-radius:0;box-shadow:6px 6px 0 var(--_v-ink)}
.dv-neo-brutal .pa-stage{fill:var(--_v-amber-soft)}
.dv-neo-brutal .pa-arch{stroke:var(--_v-ink)}
.dv-neo-brutal .dchip{background:var(--_v-pink);color:var(--_v-cream);border:2px solid var(--_v-ink);border-radius:0;box-shadow:3px 3px 0 var(--_v-ink);text-transform:uppercase}
.dv-neo-brutal .dchip.warn{background:var(--_v-yellow);color:var(--_v-ink)}
.dv-neo-brutal .nav{background:var(--_v-yellow);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-ink)}
.dv-neo-brutal .nav:hover{background:var(--_v-pink-soft)}
.dv-neo-brutal .counter{background:var(--_v-pink);color:var(--_v-cream);border:2px solid var(--_v-ink);border-radius:0;box-shadow:3px 3px 0 var(--_v-ink)}
.dv-neo-brutal .pillbtn{background:var(--_v-blue-soft);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:4px 4px 0 var(--_v-ink);text-transform:uppercase}
.dv-neo-brutal .play{background:var(--_v-pink);color:var(--_v-cream);border:3px solid var(--_v-ink);border-radius:0;box-shadow:5px 5px 0 var(--_v-ink)}
.dv-neo-brutal .duration{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-radius:0}
.dv-neo-brutal .caption{color:var(--_v-ink);font-weight:600}
.dv-neo-brutal .caption .quality{color:var(--_v-ink)}
.dv-neo-brutal .caption .reason{color:var(--_v-red);text-transform:uppercase}
.dv-neo-brutal .ghost{background:var(--_v-lilac-soft);color:var(--_v-ink);border:2px solid var(--_v-ink);border-radius:0;padding-inline:var(--_sp4);text-transform:uppercase}
.dv-neo-brutal .ghost:hover{background:var(--_v-yellow)}
.dv-neo-brutal .fchip .vis{background:var(--_v-paper);color:var(--_v-ink);border:3px solid var(--_v-ink);border-radius:0;box-shadow:3px 3px 0 var(--_v-ink);text-transform:uppercase}
.dv-neo-brutal .fchip[aria-pressed="true"] .vis{background:var(--_v-pink);color:var(--_v-cream);border-color:var(--_v-ink)}
.dv-neo-brutal .thumb{background:var(--_v-yellow);border:3px solid var(--_v-ink);border-radius:0}
.dv-neo-brutal .thumb:nth-of-type(2){background:var(--_v-blue-soft)}
.dv-neo-brutal .thumb:nth-of-type(3){background:var(--_v-green-soft)}
.dv-neo-brutal .thumb:nth-of-type(4){background:var(--_v-pink-soft)}
.dv-neo-brutal .thumb:nth-of-type(5){background:var(--_v-lilac-soft)}
.dv-neo-brutal .thumb:nth-of-type(6){background:var(--_v-peach-soft)}
.dv-neo-brutal .thumb:hover{box-shadow:4px 4px 0 var(--_v-ink)}
.dv-neo-brutal .thumb[aria-current="true"]{border-color:var(--_v-ink);box-shadow:5px 5px 0 var(--_v-pink)}
.dv-neo-brutal .thumb .bar{background:var(--_v-pink)}
.dv-neo-brutal .marker,.dv-neo-brutal .tduration{background:var(--_v-yellow);color:var(--_v-ink);border:2px solid var(--_v-ink);border-radius:0}
.dv-neo-brutal .divider .rule{inline-size:3px;background:var(--_v-ink)}
.dv-neo-brutal .divider .word{color:var(--_v-ink);text-transform:uppercase}
.dv-neo-brutal .bn{color:var(--_v-ink)}
.dv-neo-brutal .skel{background:var(--_v-pink-soft)}
.dv-neo-brutal button:focus-visible{outline:3px solid var(--_v-pink)}
.wrap.dv-rickshaw-art{background:var(--_v-paper);color:var(--_text);padding-block-start:calc(var(--_sp5) + var(--_sp5) + var(--_sp4))}
.dv-rickshaw-art::before{content:"";position:absolute;inset-block-start:0;inset-inline:0;block-size:14px;border-radius:20px 20px 0 0;background:repeating-linear-gradient(90deg,var(--_v-green) 0 26px,var(--_accent) 26px 52px,var(--_v-red) 52px 78px,var(--_primary) 78px 104px)}
.dv-rickshaw-art .stage{background:radial-gradient(circle at 50% 38%,var(--_v-gold-pale),var(--_v-gold-soft));border:3px dashed color-mix(in srgb,var(--_v-green) 55%,transparent);border-radius:160px 160px 20px 20px}
.dv-rickshaw-art .pa-stage{fill:var(--_v-gold-pale)}
.dv-rickshaw-art .pa-arch{stroke:var(--_v-green)}
.dv-rickshaw-art .dchip{background:var(--_v-green);color:var(--_v-cream);border:2px dashed var(--_v-gold)}
.dv-rickshaw-art .dchip.warn{background:var(--_v-red);color:var(--_v-cream);border-color:var(--_v-gold)}
.dv-rickshaw-art .nav{background:var(--_v-green);color:var(--_v-cream);border:2px dashed var(--_v-gold)}
.dv-rickshaw-art .nav:hover{background:var(--_v-green-dark)}
.dv-rickshaw-art .counter{background:var(--_v-red);color:var(--_v-cream);border:2px dashed var(--_v-gold)}
.dv-rickshaw-art .pillbtn{background:linear-gradient(135deg,var(--_v-green),var(--_v-green-dark));color:var(--_v-cream);border-color:transparent;border-radius:13px;box-shadow:0 5px 0 var(--_v-green-dark)}
.dv-rickshaw-art .play{background:var(--_v-red);color:var(--_v-cream);border:3px dashed var(--_v-gold);box-shadow:0 12px 24px color-mix(in srgb,var(--_v-red) 34%,transparent)}
.dv-rickshaw-art .duration{background:var(--_v-gold-pale);color:var(--_v-green-dark);border:2px dashed color-mix(in srgb,var(--_v-green) 50%,transparent)}
.dv-rickshaw-art .caption{color:var(--_v-green-dark)}
.dv-rickshaw-art .caption .reason{color:var(--_v-red)}
.dv-rickshaw-art .ghost{color:var(--_v-red)}
.dv-rickshaw-art .ghost:hover{background:var(--_v-gold-pale)}
.dv-rickshaw-art .fchip .vis{background:var(--_v-gold-pale);color:var(--_v-green-dark);border:3px dashed color-mix(in srgb,var(--_v-green) 55%,transparent)}
.dv-rickshaw-art .fchip[aria-pressed="true"] .vis{background:var(--_v-green);color:var(--_v-cream);border-color:var(--_v-gold)}
.dv-rickshaw-art .thumb{background:var(--_v-gold-pale);border:3px dashed color-mix(in srgb,var(--_v-green) 50%,transparent);border-radius:50%}
.dv-rickshaw-art .thumb:hover{border-color:var(--_v-red)}
.dv-rickshaw-art .thumb[aria-current="true"]{border:3px solid var(--_v-red);box-shadow:0 12px 24px color-mix(in srgb,var(--_v-red) 30%,transparent)}
.dv-rickshaw-art .thumb .bar{background:var(--_v-red)}
.dv-rickshaw-art .marker,.dv-rickshaw-art .tduration{background:var(--_v-gold-pale);color:var(--_v-green-dark);border:2px dashed color-mix(in srgb,var(--_v-green) 50%,transparent)}
.dv-rickshaw-art .divider .rule{background:repeating-linear-gradient(180deg,var(--_v-green) 0 8px,var(--_accent) 8px 16px,var(--_v-red) 16px 24px)}
.dv-rickshaw-art .divider .word{color:var(--_v-red);text-transform:uppercase}
.dv-rickshaw-art .bn{color:var(--_v-green-dark)}
.dv-rickshaw-art .skel{background:var(--_v-gold-soft)}
.dv-rickshaw-art button:focus-visible{outline:3px solid var(--_v-green)}
.wrap.dv-swiss-grid{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-top:8px solid var(--_v-swiss);border-radius:0;box-shadow:none}
.dv-swiss-grid .stage{background:var(--_v-grey);border:2px solid var(--_v-ink);border-radius:0}
.dv-swiss-grid .pa-stage{fill:var(--_v-grey)}
.dv-swiss-grid .pa-arch{stroke:var(--_v-ink)}
.dv-swiss-grid .dchip{background:var(--_v-ink);color:var(--_v-paper);border-color:transparent;border-radius:0;text-transform:uppercase;letter-spacing:.1em;font-size:.6875rem}
.dv-swiss-grid .dchip.warn{background:var(--_v-swiss);color:var(--_v-paper)}
.dv-swiss-grid .nav{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-radius:0;box-shadow:none}
.dv-swiss-grid .nav:hover{background:var(--_v-swiss);color:var(--_v-paper);border-color:var(--_v-swiss)}
.dv-swiss-grid .counter{background:var(--_v-ink);color:var(--_v-paper);border-color:transparent;border-radius:0;letter-spacing:.1em;box-shadow:none}
.dv-swiss-grid .pillbtn{background:var(--_v-swiss);color:var(--_v-paper);border-color:transparent;border-radius:0;text-transform:uppercase;letter-spacing:.08em;box-shadow:none}
.dv-swiss-grid .play{background:var(--_v-swiss);color:var(--_v-paper);border-radius:0;box-shadow:none}
.dv-swiss-grid .duration{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-radius:0}
.dv-swiss-grid .caption{color:var(--_v-ink);border-inline-start:6px solid var(--_v-swiss);padding-inline-start:var(--_sp5)}
.dv-swiss-grid .caption .quality{color:color-mix(in srgb,var(--_v-ink) 68%,var(--_v-grey))}
.dv-swiss-grid .caption .reason{color:var(--_v-swiss);text-transform:uppercase;letter-spacing:.06em}
.dv-swiss-grid .ghost{color:var(--_v-ink);text-decoration:underline;text-underline-offset:3px;text-transform:uppercase;letter-spacing:.06em}
.dv-swiss-grid .ghost:hover{background:var(--_v-grey)}
.dv-swiss-grid .fchip .vis{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-ink);border-radius:0;text-transform:uppercase;letter-spacing:.08em;font-size:.75rem}
.dv-swiss-grid .fchip[aria-pressed="true"] .vis{background:var(--_v-swiss);color:var(--_v-paper);border-color:var(--_v-swiss)}
.dv-swiss-grid .thumb{background:var(--_v-grey);border:2px solid var(--_v-ink);border-radius:0}
.dv-swiss-grid .thumb:hover{border-color:var(--_v-swiss)}
.dv-swiss-grid .thumb[aria-current="true"]{border:3px solid var(--_v-swiss);box-shadow:none}
.dv-swiss-grid .thumb .bar{background:var(--_v-swiss);block-size:6px}
.dv-swiss-grid .marker,.dv-swiss-grid .tduration{background:var(--_v-ink);color:var(--_v-paper);border-color:transparent;border-radius:0}
.dv-swiss-grid .divider .rule{inline-size:4px;background:var(--_v-swiss)}
.dv-swiss-grid .divider .word{color:var(--_v-ink);text-transform:uppercase;letter-spacing:.14em}
.dv-swiss-grid .bn{color:var(--_v-ink)}
.dv-swiss-grid .skel{background:color-mix(in srgb,var(--_v-ink) 14%,var(--_v-grey));border-radius:0}
.dv-swiss-grid button:focus-visible{outline:3px solid var(--_v-swiss)}
.wrap.dv-night-market{background:linear-gradient(150deg,var(--_v-night),var(--_v-indigo));color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-violet) 48%,transparent);border-radius:24px;box-shadow:0 0 0 1px color-mix(in srgb,var(--_v-violet) 36%,transparent),0 22px 48px color-mix(in srgb,var(--_v-magenta) 30%,transparent)}
.dv-night-market .stage{background:color-mix(in srgb,var(--_v-violet) 14%,var(--_v-night));border:1px solid color-mix(in srgb,var(--_v-violet) 52%,transparent);border-radius:20px;box-shadow:0 0 32px color-mix(in srgb,var(--_v-violet) 34%,transparent)}
.dv-night-market .pa-stage{fill:var(--_v-indigo)}
.dv-night-market .pa-arch{stroke:var(--_v-lilac)}
.dv-night-market .dchip{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream);border-color:transparent;box-shadow:0 10px 24px color-mix(in srgb,var(--_v-magenta) 38%,transparent)}
.dv-night-market .dchip.warn{background:var(--_v-amber-soft);color:var(--_v-ink)}
.dv-night-market .nav{background:color-mix(in srgb,var(--_v-cream) 8%,transparent);color:var(--_v-lilac);border:1px solid color-mix(in srgb,var(--_v-cream) 18%,transparent);border-radius:14px;box-shadow:none}
.dv-night-market .nav:hover{border-color:var(--_v-magenta);color:var(--_v-magenta)}
.dv-night-market .counter{background:color-mix(in srgb,var(--_v-cream) 8%,transparent);color:var(--_v-lilac);border:1px solid color-mix(in srgb,var(--_v-cream) 18%,transparent);border-radius:14px;box-shadow:none}
.dv-night-market .pillbtn{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream);border-color:transparent;border-radius:15px;box-shadow:0 14px 28px color-mix(in srgb,var(--_v-magenta) 38%,transparent)}
.dv-night-market .play{background:linear-gradient(145deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream);box-shadow:0 16px 34px color-mix(in srgb,var(--_v-magenta) 44%,transparent)}
.dv-night-market .duration{background:color-mix(in srgb,var(--_v-cream) 8%,transparent);color:var(--_v-lilac);border-color:color-mix(in srgb,var(--_v-cream) 18%,transparent);border-radius:14px}
.dv-night-market .caption{color:var(--_v-cream)}
.dv-night-market .caption .quality{color:color-mix(in srgb,var(--_v-cream) 70%,var(--_v-violet))}
.dv-night-market .caption .reason{color:var(--_v-lilac)}
.dv-night-market .ghost{color:var(--_v-lilac)}
.dv-night-market .ghost:hover{background:color-mix(in srgb,var(--_v-violet) 22%,transparent)}
.dv-night-market .fchip .vis{background:color-mix(in srgb,var(--_v-cream) 7%,transparent);color:var(--_v-cream);border:1px solid color-mix(in srgb,var(--_v-cream) 18%,transparent)}
.dv-night-market .fchip[aria-pressed="true"] .vis{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta));color:var(--_v-cream);border-color:transparent}
.dv-night-market .thumb{background:var(--_v-indigo);border:1px solid color-mix(in srgb,var(--_v-cream) 18%,transparent);border-radius:16px}
.dv-night-market .thumb:hover{border-color:var(--_v-lilac)}
.dv-night-market .thumb[aria-current="true"]{border:2px solid var(--_v-magenta);box-shadow:0 0 22px color-mix(in srgb,var(--_v-magenta) 48%,transparent)}
.dv-night-market .thumb .bar{background:linear-gradient(90deg,var(--_v-violet),var(--_v-magenta))}
.dv-night-market .marker,.dv-night-market .tduration{background:var(--_v-indigo);color:var(--_v-lilac);border-color:color-mix(in srgb,var(--_v-violet) 52%,transparent)}
.dv-night-market .divider .rule{background:linear-gradient(180deg,var(--_v-violet),var(--_v-magenta))}
.dv-night-market .divider .word{color:var(--_v-lilac);text-transform:uppercase;letter-spacing:.14em}
.dv-night-market .bn{color:color-mix(in srgb,var(--_v-cream) 70%,var(--_v-violet))}
.dv-night-market .skel{background:color-mix(in srgb,var(--_v-violet) 34%,var(--_v-indigo))}
.dv-night-market .spinwait{color:var(--_v-lilac)}
.dv-night-market button:focus-visible{outline:3px solid var(--_v-lilac)}
.wrap.dv-deal-machine{background:var(--_v-cream2);color:var(--_v-ink);border:1px solid var(--_v-sand);border-radius:12px;padding:var(--_sp5)}
.dv-deal-machine .stage{background:linear-gradient(160deg,var(--_v-cream2),var(--_v-sand));border:3px solid var(--_v-orange);border-radius:16px;box-shadow:0 14px 30px color-mix(in srgb,var(--_v-orange) 26%,transparent)}
.dv-deal-machine .pa-stage{fill:var(--_v-sand)}
.dv-deal-machine .pa-arch{stroke:var(--_v-orange)}
.dv-deal-machine .dchip{background:var(--_v-orange);color:var(--_v-cream);border-color:transparent;border-radius:8px;text-transform:uppercase;font-style:italic}
.dv-deal-machine .dchip.warn{background:var(--_v-yellow);color:var(--_v-ink)}
.dv-deal-machine .nav{background:var(--_v-orange);color:var(--_v-cream);border-color:transparent;border-radius:12px;box-shadow:0 10px 20px color-mix(in srgb,var(--_v-orange) 34%,transparent)}
.dv-deal-machine .nav:hover{background:var(--_v-orange-soft)}
.dv-deal-machine .counter{background:var(--_v-yellow);color:var(--_v-ink);border:2px solid var(--_v-orange);border-radius:8px;box-shadow:none}
.dv-deal-machine .pillbtn{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));color:var(--_v-cream);border-color:transparent;border-radius:9px;text-transform:uppercase;font-style:italic;box-shadow:0 10px 20px color-mix(in srgb,var(--_v-orange) 34%,transparent)}
.dv-deal-machine .play{background:linear-gradient(135deg,var(--_v-orange-soft),var(--_v-orange));color:var(--_v-cream);box-shadow:0 14px 28px color-mix(in srgb,var(--_v-orange) 40%,transparent)}
.dv-deal-machine .duration{background:var(--_v-paper);color:var(--_v-orange);border:2px solid var(--_v-orange);border-radius:8px}
.dv-deal-machine .caption{color:var(--_v-ink);margin-block-start:var(--_sp4)}
.dv-deal-machine .caption .quality{color:color-mix(in srgb,var(--_v-ink) 72%,var(--_v-orange))}
.dv-deal-machine .caption .reason{color:var(--_v-orange);text-transform:uppercase}
.dv-deal-machine .ghost{color:var(--_v-orange);text-transform:uppercase}
.dv-deal-machine .ghost:hover{background:var(--_v-sand)}
.dv-deal-machine .filter{margin-block-start:var(--_sp4)}
.dv-deal-machine .fchip .vis{background:var(--_v-paper);color:var(--_v-ink);border:2px solid var(--_v-orange);border-radius:9px;text-transform:uppercase}
.dv-deal-machine .fchip[aria-pressed="true"] .vis{background:var(--_v-orange);color:var(--_v-cream);border-color:var(--_v-orange)}
.dv-deal-machine .rail{gap:var(--_sp3);margin-block-start:var(--_sp4)}
.dv-deal-machine .thumb{inline-size:64px;block-size:64px;background:var(--_v-paper);border:2px solid var(--_v-sand);border-radius:12px}
.dv-deal-machine .thumb:hover{border-color:var(--_v-orange-soft)}
.dv-deal-machine .thumb[aria-current="true"]{border:3px solid var(--_v-orange);box-shadow:0 10px 20px color-mix(in srgb,var(--_v-orange) 30%,transparent)}
.dv-deal-machine .thumb .bar{background:var(--_v-orange)}
.dv-deal-machine .marker,.dv-deal-machine .tduration{background:var(--_v-yellow);color:var(--_v-ink);border-color:var(--_v-orange);border-radius:6px}
.dv-deal-machine .divider .rule{background:var(--_v-orange)}
.dv-deal-machine .divider .word{color:var(--_v-orange);text-transform:uppercase;font-style:italic}
.dv-deal-machine .bn{color:color-mix(in srgb,var(--_v-ink) 72%,var(--_v-orange))}
.dv-deal-machine .skel{background:var(--_v-sand)}
.dv-deal-machine button:focus-visible{outline:3px solid var(--_v-orange)}
.wrap.dv-soft-clay{background:var(--_v-clay-bg);color:var(--_v-clay-ink);border:1px solid var(--_v-clay-pale);border-radius:32px;box-shadow:0 20px 40px color-mix(in srgb,var(--_v-clay) 22%,transparent)}
.dv-soft-clay .stage{background:linear-gradient(150deg,var(--_v-clay-pale),var(--_v-clay-bg));border:1px solid var(--_v-clay-pale);border-radius:28px;box-shadow:inset 0 10px 22px color-mix(in srgb,var(--_v-cream) 62%,transparent),inset 0 -14px 24px color-mix(in srgb,var(--_v-clay) 14%,transparent)}
.dv-soft-clay .pa-stage{fill:var(--_v-clay-pale)}
.dv-soft-clay .pa-arch{stroke:var(--_v-clay-soft)}
.dv-soft-clay .dchip{background:var(--_v-cream);color:var(--_v-clay);border:1px solid var(--_v-clay-pale);box-shadow:0 8px 18px color-mix(in srgb,var(--_v-clay) 20%,transparent)}
.dv-soft-clay .dchip.warn{background:var(--_v-clay-soft);color:var(--_v-clay-ink);border-color:transparent}
.dv-soft-clay .nav{background:var(--_v-cream);color:var(--_v-clay);border:1px solid var(--_v-clay-pale);box-shadow:0 10px 22px color-mix(in srgb,var(--_v-clay) 24%,transparent)}
.dv-soft-clay .nav:hover{background:var(--_v-clay-pale)}
.dv-soft-clay .counter{background:var(--_v-cream);color:var(--_v-clay-ink);border:1px solid var(--_v-clay-pale);box-shadow:0 8px 18px color-mix(in srgb,var(--_v-clay) 20%,transparent)}
.dv-soft-clay .pillbtn{background:var(--_v-clay-ink);color:var(--_v-clay-bg);border-color:transparent;box-shadow:0 14px 26px color-mix(in srgb,var(--_v-clay-ink) 34%,transparent)}
.dv-soft-clay .play{background:var(--_v-clay);color:var(--_v-cream);box-shadow:0 16px 30px color-mix(in srgb,var(--_v-clay) 38%,transparent)}
.dv-soft-clay .duration{background:var(--_v-cream);color:var(--_v-clay-ink);border:1px solid var(--_v-clay-pale)}
.dv-soft-clay .caption{color:var(--_v-clay-ink)}
.dv-soft-clay .caption .quality{color:color-mix(in srgb,var(--_v-clay-ink) 70%,var(--_v-clay-bg))}
.dv-soft-clay .caption .reason{color:var(--_v-clay)}
.dv-soft-clay .ghost{color:var(--_v-clay)}
.dv-soft-clay .ghost:hover{background:var(--_v-clay-pale)}
.dv-soft-clay .fchip .vis{background:var(--_v-cream);color:var(--_v-clay-ink);border:1px solid var(--_v-clay-pale)}
.dv-soft-clay .fchip[aria-pressed="true"] .vis{background:var(--_v-clay-ink);color:var(--_v-clay-bg);border-color:transparent}
.dv-soft-clay .thumb{background:linear-gradient(150deg,var(--_v-clay-pale),var(--_v-clay-soft));border:1px solid var(--_v-clay-pale);border-radius:22px}
.dv-soft-clay .thumb:hover{border-color:var(--_v-clay-soft)}
.dv-soft-clay .thumb[aria-current="true"]{border:3px solid var(--_v-clay);box-shadow:0 14px 28px color-mix(in srgb,var(--_v-clay) 30%,transparent)}
.dv-soft-clay .thumb .bar{background:var(--_v-clay)}
.dv-soft-clay .marker,.dv-soft-clay .tduration{background:var(--_v-cream);color:var(--_v-clay);border-color:var(--_v-clay-pale)}
.dv-soft-clay .divider .rule{background:var(--_v-clay-soft)}
.dv-soft-clay .divider .word{color:var(--_v-clay);text-transform:uppercase}
.dv-soft-clay .bn{color:color-mix(in srgb,var(--_v-clay-ink) 70%,var(--_v-clay-bg))}
.dv-soft-clay .skel{background:var(--_v-clay-pale)}
.dv-soft-clay button:focus-visible{outline:3px solid var(--_v-clay)}
@media(prefers-reduced-motion:reduce){.wrap.dv .thumb,.wrap.dv .nav,.wrap.dv .pillbtn,.wrap.dv .play,.wrap.dv .fchip .vis{transition:none}}
:host([motion="reduce"]) .wrap.dv .thumb,:host([motion="reduce"]) .wrap.dv .nav,:host([motion="reduce"]) .wrap.dv .pillbtn,:host([motion="reduce"]) .wrap.dv .play,:host([motion="reduce"]) .wrap.dv .fchip .vis{transition:none}
@media(forced-colors:active){
.wrap.dv{background:Canvas;color:CanvasText;border-color:CanvasText;box-shadow:none}
.wrap.dv::before{display:none}
.wrap.dv .stage,.wrap.dv .thumb{background:Canvas;border-color:CanvasText;box-shadow:none}
.wrap.dv .pa-stage{fill:Canvas}
.wrap.dv .pa-arch{stroke:ButtonBorder}
.wrap.dv .dchip{background:Canvas;color:CanvasText;border:1px solid CanvasText;box-shadow:none}
.wrap.dv .nav,.wrap.dv .pillbtn,.wrap.dv .counter,.wrap.dv .duration,.wrap.dv .marker,.wrap.dv .tduration,.wrap.dv .play{background:ButtonFace;color:ButtonText;border:1px solid ButtonBorder;box-shadow:none}
.wrap.dv .caption,.wrap.dv .caption .quality,.wrap.dv .caption .reason,.wrap.dv .divider .word,.wrap.dv .bn,.wrap.dv .ghost{color:CanvasText}
.wrap.dv .ghost{background:Canvas;border-color:CanvasText;box-shadow:none}
.wrap.dv .fchip .vis{background:ButtonFace;color:ButtonText;border:1px solid ButtonBorder;box-shadow:none}
.wrap.dv .fchip[aria-pressed="true"] .vis{background:Highlight;color:HighlightText;border-color:Highlight}
.wrap.dv .thumb[aria-current="true"]{border:3px solid Highlight;box-shadow:none}
.wrap.dv .thumb .bar,.wrap.dv .divider .rule{background:Highlight}
.wrap.dv .skel{background:Canvas;border:1px dashed CanvasText}
.wrap.dv button:focus-visible{outline:3px solid Highlight;outline-offset:2px;box-shadow:none}}
`;
const DESIGN_VARIANTS = ["loud-bazaar", "premium-river", "neo-brutal",
  "rickshaw-art", "swiss-grid", "night-market", "deal-machine",
  "soft-clay"];
let uid = 0;
class BzImageGallery extends HTMLElement {
  static get observedAttributes() { return ATTRS; }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._built = false;
    this._mediaProp = undefined;
    this._strings = null;
    this._internalValue = null;
    this._internalFilter = null;
    this._optimisticValue = undefined;
    this._optimisticFilter = undefined;
    this._failed = new Map();
    this._thumbFailed = new Set();
    this._errorFired = new Set();
    this._zoom = 1;
    this._panX = 0;
    this._panY = 0;
    this._playingId = null;
    this._videoEl = null;
    this._spinFrame = 0;
    this._spinId = null;
    this._pendingId = null;
    this._annTimer = 0;
    this._uid = ++uid;
    this._railSig = "";
    this._io = null;
    this._preloaded = new Set();
    for (const p of [...ATTRS.map(camel), "media", "strings"])
      if (Object.prototype.hasOwnProperty.call(this, p)) {
        const v = this[p]; delete this[p]; this[p] = v;
      }
  }
  connectedCallback() {
    if (!this._built) this._build();
    this._render();
    if (!this._io && typeof IntersectionObserver !== "undefined") {
      this._io = new IntersectionObserver((entries) => {
        for (const e of entries)
          this._wrap.toggleAttribute("data-offscreen",
            !e.isIntersecting);
      });
      this._io.observe(this);
    }
  }
  disconnectedCallback() {
    clearTimeout(this._annTimer);
    if (this._io) { this._io.disconnect(); this._io = null; }
    this._stopVideo("left-item", true);
  }
  attributeChangedCallback(name) {
    if (name === "media") this._mediaProp = undefined;
    if (name === "value") this._optimisticValue = undefined;
    if (name === "source-filter") this._optimisticFilter = undefined;
    if (this._built) this._render();
  }
  get strings() { return this._strings; }
  set strings(v) {
    this._strings = v && typeof v === "object" ? v : null;
    if (this._built) this._render();
  }
  get media() { return this._model().items.map((i) => i.raw); }
  set media(v) {
    this._mediaProp = v;
    if (this._built) this._render();
  }
  get value() {
    const m = this._model();
    return m.active ? m.active.id : null;
  }
  set value(v) {
    if (v === null || v === undefined || v === "")
      this.removeAttribute("value");
    else this.setAttribute("value", String(v));
  }
  get sourceFilter() { return this._model().scope; }
  set sourceFilter(v) {
    if (v === null || v === undefined || v === "")
      this.removeAttribute("source-filter");
    else this.setAttribute("source-filter", String(v));
  }
  get index() { return this._model().index; }
  get count() { return this._model().scoped.length; }
  get counts() { return { ...this._model().counts }; }
  get activeItem() {
    const m = this._model();
    return m.active ? m.active.raw : null;
  }
  focus() {
    if (!this._built) return false;
    const m = this._model();
    const thumb = m.active
      ? this.shadowRoot.querySelector(
        `.thumb[data-id="${globalThis.CSS.escape(m.active.id)}"]`) : null;
    const target = thumb
      || this.shadowRoot.querySelector(".thumb:not([disabled])")
      || this.shadowRoot.querySelector(".nav:not([disabled])");
    if (target) { target.focus(); return true; }
    return false;
  }
  next() { return this._step(1, "api"); }
  previous() { return this._step(-1, "api"); }
  retry() {
    const m = this._model();
    if (!m.active || !this._failed.has(m.active.id)) return false;
    this._retryItem(m.active);
    return true;
  }
  _entityId() { return this.getAttribute("entity-id") || null; }
  _locale() { return bzLocale(this); }
  _num(n) {
    return bzCount(n, bzSys(this, "P", this._locale()));
  }
  _duration(sec) {
    if (!Number.isFinite(sec) || sec < 0) return null;
    const total = Math.round(sec);
    const mins = Math.floor(total / 60);
    const secs = String(total % 60).padStart(2, "0");
    return bzDig(`${mins}:${secs}`,
      bzSys(this, "P", this._locale()));
  }
  _t(key, vars) {
    const placeholders = (s) => [...String(s).matchAll(/\{(\w+)\}/g)]
      .map((x) => x[1]).sort().join(",");
    const usable = (cand) => typeof cand === "string"
      && placeholders(cand) === placeholders(STRINGS.en[key])
      && (!DISCLOSURE_KEYS.has(key) || cand.trim() !== "");
    let tpl = null;
    const over = this.getAttribute(labelAttr(key));
    if (over !== null && usable(over)) tpl = over;
    if (tpl === null && this._strings) {
      const s = this._strings;
      const cand = typeof s[key] === "string" ? s[key]
        : s[this._locale()]
          && typeof s[this._locale()][key] === "string"
          ? s[this._locale()][key]
          : s.en && typeof s.en[key] === "string" ? s.en[key] : null;
      if (cand !== null && usable(cand)) tpl = cand;
    }
    if (tpl === null) tpl = STRINGS.en[key];
    return String(tpl).replace(/\{(\w+)\}/g, (_, k) =>
      vars && vars[k] !== undefined ? String(vars[k]) : "{" + k + "}");
  }
  _parseMedia() {
    let raw = this._mediaProp !== undefined ? this._mediaProp : null;
    let malformed = false;
    if (this._mediaProp === undefined) {
      const attr = this.getAttribute("media");
      if (attr === null || attr.trim() === "") raw = null;
      else {
        try { raw = JSON.parse(attr); } catch { malformed = true; }
      }
    }
    if (raw === null || raw === undefined)
      return { list: [], malformed };
    if (!Array.isArray(raw)) return { list: [], malformed: true };
    return { list: raw, malformed };
  }
  _normalize(raw) {
    const item = { raw, id: null, kind: "image", error: null,
      source: "unknown", relation: null, edited: [], ai: null,
      art: null, view: null, group: "seller" };
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      item.error = "invalid-item";
      return item;
    }
    if (raw.id === undefined || raw.id === null
      || String(raw.id) === "") {
      item.error = "invalid-item";
      return item;
    }
    item.id = String(raw.id);
    item.kind = KINDS.includes(raw.kind) ? raw.kind : "image";
    if (raw.kind !== undefined && !KINDS.includes(raw.kind))
      item.error = "invalid-item";
    item.source = SOURCES.includes(raw.source) ? raw.source : "unknown";
    if (item.kind === "illustration" && item.source === "unknown")
      item.source = "illustration";
    item.group = item.source === "buyer" ? "buyer" : "seller";
    item.relation = RELATIONS.includes(raw.relation)
      ? raw.relation : null;
    if (Array.isArray(raw.edited))
      item.edited = raw.edited.map(String);
    else if (raw.edited !== undefined && raw.edited !== null)
      item.edited = [String(raw.edited)];
    item.ai = ["none", "generated", "enhanced"].includes(raw.ai)
      ? raw.ai : null;
    item.art = typeof raw.art === "string" && ART[raw.art]
      ? raw.art : null;
    item.view = VIEWS.includes(raw.view) ? raw.view : null;
    item.alt = typeof raw.alt === "string" ? raw.alt : null;
    item.caption = typeof raw.caption === "string"
      ? raw.caption : null;
    item.decorative = raw.decorative === true;
    item.lang = typeof raw.lang === "string" ? raw.lang : null;
    item.variantId = raw.variantId !== undefined
      && raw.variantId !== null ? String(raw.variantId) : null;
    item.variantLabel = typeof raw.variantLabel === "string"
      ? raw.variantLabel : null;
    item.width = Number.isInteger(raw.width) && raw.width > 0
      ? raw.width : null;
    item.height = Number.isInteger(raw.height) && raw.height > 0
      ? raw.height : null;
    item.durationSec = Number.isFinite(raw.durationSec)
      && raw.durationSec >= 0 ? raw.durationSec : null;
    item.verified = raw.verified === "delivered" ? "delivered" : null;
    item.src = safeUrl(raw.src);
    item.srcset = safeSrcset(raw.srcset);
    item.thumb = safeUrl(raw.thumb);
    item.poster = safeUrl(raw.poster);
    item.zoomSrc = safeUrl(raw.zoomSrc);
    item.frames = Array.isArray(raw.frames)
      ? raw.frames.map(safeUrl) : null;
    item.coverageDeg = Number.isFinite(raw.coverageDeg)
      ? raw.coverageDeg : null;
    item.syntheticFrames = raw.syntheticFrames === true;
    item.captions = Array.isArray(raw.captions)
      ? raw.captions.filter((c) => c && typeof c === "object"
        && safeUrl(c.src)).map((c) => ({ src: safeUrl(c.src),
        srclang: typeof c.srclang === "string" ? c.srclang : null,
        label: typeof c.label === "string" ? c.label : null,
        kind: ["captions", "subtitles", "descriptions"]
          .includes(c.kind) ? c.kind : "captions" }))
      : (raw.captions !== undefined ? [] : null);
    if (!item.error) {
      if (item.kind === "image") {
        if (raw.src !== undefined && !item.src)
          item.error = "invalid-url";
        else if (!item.src && !item.art) item.error = "invalid-item";
      } else if (item.kind === "video") {
        if (!item.poster) item.error = "missing-poster";
        else if (!item.src) item.error = "invalid-url";
      } else if (item.kind === "spin") {
        if (!item.poster) item.error = "missing-poster";
        else if (!item.frames || item.frames.length < 8
          || item.frames.some((f) => !f)
          || item.coverageDeg === null
          || item.coverageDeg <= 0 || item.coverageDeg > 360)
          item.error = "invalid-item";
      } else if (item.kind === "illustration") {
        if (raw.src !== undefined && raw.src !== null)
          item.error = "invalid-item";
        else if (!item.art) item.error = "invalid-item";
      }
    }
    return item;
  }
  _model() {
    const { list, malformed } = this._parseMedia();
    const items = list.map((raw) => this._normalize(raw));
    const seen = new Set();
    let duplicate = false;
    for (const item of items) {
      if (item.id === null) continue;
      if (seen.has(item.id)) duplicate = true;
      seen.add(item.id);
    }
    const hostError = this.getAttribute("error");
    const invalidList = malformed || duplicate
      || items.some((i) => i.id === null);
    const seller = items.filter((i) => i.group === "seller");
    const buyer = items.filter((i) => i.group === "buyer");
    const ordered = [...seller, ...buyer];
    const counts = { all: items.length, seller: seller.length,
      buyer: buyer.length };
    let scope = this._optimisticFilter !== undefined
      ? this._optimisticFilter
      : this.getAttribute("source-filter") !== null
        ? this.getAttribute("source-filter")
        : this._internalFilter || "all";
    if (!FILTERS.includes(scope)) scope = "all";
    const scoped = scope === "all" ? ordered
      : ordered.filter((i) => i.group === scope);
    const controlled = this.hasAttribute("value");
    const wanted = this._optimisticValue !== undefined
      ? this._optimisticValue
      : controlled ? this.getAttribute("value")
        : this._internalValue;
    let active = null;
    let invalidSelection = false;
    if (wanted !== null && wanted !== undefined && wanted !== "") {
      active = scoped.find((i) => i.id === String(wanted)) || null;
      if (!active) invalidSelection = true;
    } else if (scoped.length) {
      active = scoped[0];
    }
    return { items, ordered, seller, buyer, counts, scope, scoped,
      active, index: active ? scoped.indexOf(active) : -1,
      invalidList, invalidSelection, hostError,
      duplicate, malformed, controlled };
  }
  _fallbackArt(item) {
    if (item && item.art) return item.art;
    const hostArt = this.getAttribute("art");
    if (hostArt && ART[hostArt]) return hostArt;
    return "prod-no-photo";
  }
  _isFailed(item) {
    return Boolean(item.error) || this._failed.has(item.id);
  }
  _disclosure(item, model) {
    const chips = [];
    const sentences = [];
    const failed = this._isFailed(item);
    const artShown = item.kind === "illustration"
      || (failed && (item.kind !== "illustration"));
    if (item.ai === "generated") {
      chips.push({ text: this._t("chipAiGenerated"), warn: true,
        icon: "info-circle" });
      sentences.push(this._t("sentenceAiGenerated"));
    } else if (item.ai === "enhanced") {
      chips.push({ text: this._t("chipAiEnhanced"), warn: true,
        icon: "info-circle" });
      sentences.push(this._t("sentenceAiEnhanced"));
    }
    const editWords = item.edited.map((e) =>
      EDIT_KEYS[e] ? this._t(EDIT_KEYS[e]) : this._t("editOther"));
    const synthetic = item.kind === "spin" && item.syntheticFrames;
    if (item.edited.length || synthetic) {
      chips.push({ text: this._t("chipEdited"), warn: true,
        icon: "warning-triangle" });
      if (item.edited.length)
        sentences.push(this._t("sentenceEdited",
          { edits: [...new Set(editWords)].join(", ") }));
    }
    if (synthetic) sentences.push(this._t("sentenceSyntheticFrames"));
    const sourceChip = { buyer: "chipBuyer", brand: "chipBrand",
      stock: "chipStock", render: "chipRender" }[item.source];
    if (sourceChip)
      chips.push({ text: this._t(sourceChip), warn: false });
    if (item.source === "buyer")
      sentences.push(this._t(item.verified === "delivered"
        ? "sentenceBuyerVerified" : "sentenceBuyer"));
    else if (item.source === "brand")
      sentences.push(this._t("sentenceBrand"));
    else if (item.source === "stock")
      sentences.push(this._t("sentenceStock"));
    else if (item.source === "render")
      sentences.push(this._t("sentenceRender"));
    if (item.kind === "illustration" || artShown && failed) {
      const scale = item.view === "scale";
      chips.push({ text: this._t(scale
        ? "chipIllustrationScale" : "chipIllustration"), warn: false,
        icon: "image" });
      if (item.kind === "illustration")
        sentences.push(this._t("sentenceIllustration",
          { label: this.getAttribute("product-name")
            || this._t("labelRegion") }));
    }
    let relationChip = null;
    if (item.relation === "sample") {
      relationChip = { text: this._t("chipSample"), warn: false };
      sentences.push(this._t("sentenceSample"));
    } else if (item.relation === "representative") {
      relationChip = { text: this._t("chipRepresentative"),
        warn: false };
      sentences.push(this._t("sentenceRepresentative"));
    }
    const selectedVariantId = this.getAttribute("selected-variant-id");
    const mismatch = selectedVariantId !== null
      && item.variantId !== null
      && item.variantId !== selectedVariantId;
    if (mismatch) {
      sentences.push(this._t("sentencePhotoShows", {
        shown: item.variantLabel || item.variantId,
        selected: this.getAttribute("selected-variant-label")
          || selectedVariantId }));
      if (!relationChip)
        relationChip = { text: this._t("chipVariantMismatch"),
          warn: false };
    }
    if (relationChip) chips.push(relationChip);
    if (failed) {
      if (item.error === "missing-poster")
        sentences.push(this._t("sentenceMissingPoster"));
      else if (item.error === "invalid-item"
        || item.error === "invalid-url")
        sentences.push(this._t("sentenceInvalidItem"));
      else sentences.push(this._t("sentenceLoadFailed"));
      if (item.kind !== "illustration")
        sentences.push(this._t("sentenceIllustrationInstead"));
    }
    return { chips: chips.slice(0, 3), allChips: chips, sentences };
  }
  _kindWord(item) {
    return this._t({ image: "kindPhoto", video: "kindVideo",
      spin: "kindSpin", illustration: "kindIllustration" }[item.kind]);
  }
  _sourceWord(item) {
    const key = { seller: "sourceSeller", buyer: "sourceBuyer",
      brand: "sourceBrand", stock: "sourceStock",
      render: "sourceRender",
      illustration: "sourceIllustration" }[item.source];
    return key ? this._t(key) : null;
  }
  _quality(item) {
    const bits = [];
    if (item.width && item.height)
      bits.push(this._t("qualityDimensions",
        { w: this._num(item.width), h: this._num(item.height) }));
    if (item.kind === "video" && item.durationSec !== null)
      bits.push(this._t("qualityDuration",
        { duration: this._duration(item.durationSec) }));
    if (item.kind === "spin" && item.frames
      && item.coverageDeg !== null)
      bits.push(item.coverageDeg === 360
        ? this._t("qualityFramesFull",
          { frames: this._num(item.frames.length) })
        : this._t("qualityFramesPartial",
          { frames: this._num(item.frames.length),
            degrees: this._num(item.coverageDeg) }));
    if (item.kind === "video") {
      if (item.captions && item.captions.length)
        bits.push(this._t("qualityCaptions", { languages:
          item.captions.map((c) => c.label || c.srclang)
            .filter(Boolean).join(", ") }));
      else if (item.captions && item.captions.length === 0)
        bits.push(this._t("sentenceNoCaptions"));
    }
    return bits;
  }
  _build() {
    this._built = true;
    this.shadowRoot.innerHTML = `<style>${STYLES}</style>
<div class="wrap" data-variant="default">
  <div class="stage" part="stage" role="group"
    aria-describedby="cap-${this._uid}">
    <div class="media"></div>
    <div class="chips" aria-hidden="false"></div>
    <div class="stagectl"></div>
  </div>
  <div class="caption" part="caption" id="cap-${this._uid}"></div>
  <div class="filter" part="filter" role="group" hidden></div>
  <div class="rail" part="rail" hidden></div>
  <p class="bn" hidden></p>
  <div class="vh" aria-live="polite"></div>
</div>`;
    this._wrap = this.shadowRoot.querySelector(".wrap");
    this._stage = this.shadowRoot.querySelector(".stage");
    this._mediaBox = this.shadowRoot.querySelector(".media");
    this._chipsBox = this.shadowRoot.querySelector(".chips");
    this._ctlBox = this.shadowRoot.querySelector(".stagectl");
    this._captionBox = this.shadowRoot.querySelector(".caption");
    this._filterBox = this.shadowRoot.querySelector(".filter");
    this._railBox = this.shadowRoot.querySelector(".rail");
    this._bnNote = this.shadowRoot.querySelector(".bn");
    this._live = this.shadowRoot.querySelector(".vh");
    this.shadowRoot.addEventListener("click", (e) => this._onClick(e));
    this.shadowRoot.addEventListener("keydown",
      (e) => this._onKeydown(e));
    this.shadowRoot.addEventListener("dblclick",
      (e) => this._onDblClick(e));
    this.shadowRoot.addEventListener("error",
      (e) => this._onMediaError(e), true);
    this.shadowRoot.addEventListener("load",
      (e) => this._onMediaLoad(e), true);
    this._stage.addEventListener("pointerdown",
      (e) => this._onPointerDown(e));
    this._stage.addEventListener("pointermove",
      (e) => this._onPointerMove(e));
    this._stage.addEventListener("pointerup",
      (e) => this._onPointerUp(e));
    this._stage.addEventListener("pointercancel",
      (e) => this._onPointerUp(e));
    this._railBox.addEventListener("scroll",
      () => this._updateRailFade(), { passive: true });
  }
  _announce(text) {
    clearTimeout(this._annTimer);
    this._live.textContent = "";
    this._annTimer = setTimeout(() => {
      this._live.textContent = text;
    }, 40);
  }
  _regionLabel() {
    const label = this.getAttribute("label");
    const name = this.getAttribute("product-name");
    if (label) return label.replace(/\{name\}/g, name || "");
    return name ? this._t("labelRegionNamed", { name })
      : this._t("labelRegion");
  }
  _scopeWord(scope) {
    return scope === "buyer" ? this._t("labelScopeBuyer")
      : this._t("labelScopeSeller");
  }
  _stageLabel(model) {
    const { active, scoped, scope, index } = model;
    if (!active) return this._regionLabel();
    const base = scope === "all"
      ? this._t("labelStage", { n: this._num(index + 1),
          total: this._num(scoped.length) })
      : this._t("labelStageScope", { n: this._num(index + 1),
          total: this._num(scoped.length),
          scope: this._scopeWord(scope) });
    const kind = this._kindWord(active);
    const source = this._sourceWord(active);
    const facts = source && active.source !== "unknown"
      ? `${kind}, ${source}` : kind;
    return `${base}. ${facts}. ${this._t("labelStageBrowseHint")}`;
  }
  _altFor(item, model) {
    if (item.decorative) return "";
    if (item.alt !== null && item.alt !== "") return item.alt;
    if (item.alt === "" && !item.decorative)
      return this._t("labelDescriptionMissing",
        { n: this._num(model.index + 1),
          total: this._num(model.scoped.length) });
    return this._t("labelDescriptionMissing",
      { n: this._num(model.index + 1),
        total: this._num(model.scoped.length) });
  }
  _mediaHtml(model) {
    const { active } = model;
    const zoomStyle = this._zoom > 1
      ? ` style="transform:translate(${this._panX}px,${this._panY}px) scale(${this._zoom})"`
      : "";
    if (!active)
      return `<div class="zoomwrap"><div class="art" aria-hidden="true">${artSvg("prod-no-photo")}</div></div>`;
    const failed = this._isFailed(active);
    if (failed || active.kind === "illustration") {
      const key = active.kind === "illustration" && !failed
        ? active.art : this._fallbackArt(active);
      const label = this._t("sentenceIllustration",
        { label: this.getAttribute("product-name")
          || this._t("labelRegion") });
      const view = active.view
        ? `, ${this._t("view" + active.view[0].toUpperCase()
          + active.view.slice(1))}` : "";
      return `<div class="zoomwrap"${zoomStyle}><div class="art" role="img" aria-label="${esc(label + view)}">${artSvg(key)}</div></div>`;
    }
    if (active.kind === "video") {
      return `<div class="zoomwrap"><img class="main" src="${esc(active.poster)}" alt="${esc(this._altFor(active, model))}"${active.lang ? ` lang="${esc(active.lang)}"` : ""} data-stage-img></div>`;
    }
    if (active.kind === "spin") {
      const frame = this._spinId === active.id && this._spinFrame > 0
        && active.frames[this._spinFrame]
        ? active.frames[this._spinFrame] : active.poster;
      return `<div class="zoomwrap"><img class="main" src="${esc(frame)}" alt="${esc(this._altFor(active, model))}"${active.lang ? ` lang="${esc(active.lang)}"` : ""} data-stage-img draggable="false"></div>`;
    }
    const src = this._zoom > 1 && active.zoomSrc
      ? active.zoomSrc : active.src;
    return `<div class="zoomwrap"${zoomStyle}><img class="main" src="${esc(src)}"${active.srcset ? ` srcset="${esc(active.srcset)}" sizes="(max-width: 560px) 100vw, 560px"` : ""} alt="${esc(this._altFor(active, model))}"${active.lang ? ` lang="${esc(active.lang)}"` : ""}${active.decorative ? ` aria-hidden="true"` : ""} data-stage-img draggable="false"></div>`;
  }
  _controlsHtml(model, state) {
    const { active, scoped, index } = model;
    const disabled = this.hasAttribute("disabled")
      || this.hasAttribute("loading");
    const playing = this._playingId !== null;
    let html = "";
    if (state === "ready" && scoped.length > 1) {
      const prevOff = disabled || playing || index <= 0;
      const nextOff = disabled || playing
        || index >= scoped.length - 1;
      html += `<button type="button" class="nav prev" data-act="prev" aria-label="${esc(index <= 0 ? this._t("labelFirst") : this._t("labelPrevious"))}"${prevOff ? " disabled" : ""}>${icon("chevron-left", 24)}</button>`;
      html += `<button type="button" class="nav next" data-act="next" aria-label="${esc(index >= scoped.length - 1 ? this._t("labelLast") : this._t("labelNext"))}"${nextOff ? " disabled" : ""}>${icon("chevron-right", 24)}</button>`;
      html += `<span class="counter" aria-hidden="true">${esc(this._t("labelCounter", { n: this._num(index + 1), total: this._num(scoped.length) }))}</span>`;
    }
    if (state === "loading" && scoped.length > 1 && active)
      html += `<span class="counter" aria-hidden="true">${esc(this._t("labelCounter", { n: this._num(index + 1), total: this._num(scoped.length) }))}</span>`;
    if (state !== "ready" || !active) return html;
    const failed = this._isFailed(active);
    if (active.kind === "video" && !failed) {
      if (playing) {
        html += `<button type="button" class="pillbtn" data-act="expand" aria-label="${esc(this._t("labelExpand"))}"${disabled ? " disabled" : ""}>${icon("expand", 18)}<span>${esc(this._t("labelExpand"))}</span></button>`;
      } else {
        const dur = active.durationSec !== null
          ? this._duration(active.durationSec) : null;
        const playLabel = dur
          ? this._t("labelPlayDuration", { duration: dur })
          : this._t("labelPlay");
        html += `<button type="button" class="play" data-act="play" aria-label="${esc(playLabel)}"${disabled ? " disabled" : ""}>${icon("play-fill", 26)}</button>`;
        if (dur)
          html += `<span class="duration" aria-hidden="true">${esc(dur)}</span>`;
      }
      return html;
    }
    if (failed) return html;
    if (this._zoom > 1) {
      const ceiling = this._zoomCeiling(model);
      const atCeiling = this._zoom >= ceiling - 0.001;
      html += `<div class="zoomrow">`
        + `<button type="button" class="pillbtn" data-act="zoom-out" aria-label="${esc(this._t("labelZoomOut"))}"${disabled ? " disabled" : ""}>${icon("zoom-out", 18)}<span>${esc(this._t("labelZoomOut"))}</span></button>`
        + `<button type="button" class="pillbtn" data-act="zoom-in" aria-label="${esc(atCeiling ? this._t("labelFullResolution") : this._t("labelZoomIn"))}"${disabled || atCeiling ? " disabled" : ""}>${icon("zoom-in", 18)}<span>${esc(this._t("labelZoomIn"))}</span></button>`
        + `<button type="button" class="pillbtn" data-act="fit" aria-label="${esc(this._t("labelFit"))}"${disabled ? " disabled" : ""}>${icon("zoom-out", 18)}<span>${esc(this._t("labelFit"))}</span></button>`
        + `</div>`;
      return html;
    }
    if (active.kind === "spin") {
      const external = this.getAttribute("viewer") === "external";
      const word = external ? this._t("labelSpinOpen")
        : this._t("labelSpinDrag");
      html += `<button type="button" class="pillbtn" data-act="spin" aria-label="${esc(word)}"${disabled ? " disabled" : ""}>${icon("rotate", 18)}<span>${esc(word)}</span></button>`;
      return html;
    }
    html += `<button type="button" class="pillbtn" data-act="zoom" aria-label="${esc(this._t("labelZoom"))}"${disabled ? " disabled" : ""}>${icon("zoom-in", 18)}<span>${esc(this._t("labelZoom"))}</span></button>`;
    return html;
  }
  _captionHtml(model, state) {
    const { active } = model;
    const parts = [];
    if (this.hasAttribute("disabled"))
      parts.push(`<p class="reason">${esc(this.getAttribute("disabled-reason") || this._t("labelDisabled"))}</p>`);
    if (state === "loading") {
      parts.push(`<p>${esc(this._t("labelLoading"))}</p>`);
      return parts.join("");
    }
    if (state === "invalid-list" || state === "host-error") {
      parts.push(`<p>${esc(this._t("labelUnavailable"))}</p>`);
      return parts.join("");
    }
    if (state === "empty") {
      parts.push(`<p>${esc(this._t("labelNoPhoto"))}</p>`);
      return parts.join("");
    }
    if (state === "empty-scope") {
      parts.push(`<p>${esc(this._t(model.scope === "buyer"
        ? "labelEmptyBuyer" : "labelEmptySeller"))}</p>`);
      return parts.join("");
    }
    if (state === "invalid-selection") {
      parts.push(`<p>${esc(this._t("labelSelectedUnavailable"))}</p>`);
      return parts.join("");
    }
    if (!active) return parts.join("");
    if (active.caption)
      parts.push(`<p class="hostcap"${active.lang ? ` lang="${esc(active.lang)}"` : ""}>${esc(active.caption)}</p>`);
    const { sentences } = this._disclosure(active, model);
    if (sentences.length)
      parts.push(`<p class="disc">${esc(sentences.join(" "))}</p>`);
    const quality = this._quality(active);
    if (quality.length)
      parts.push(`<p class="quality">${esc(quality.join(", "))}</p>`);
    const disabled = this.hasAttribute("disabled")
      || this.hasAttribute("loading");
    const actions = [];
    if (active.kind !== "illustration")
      actions.push(`<button type="button" class="ghost" data-act="report" aria-label="${esc(this._t("labelReport"))}"${disabled ? " disabled" : ""}>${icon("flag", 18)}<span>${esc(this._t("labelReport"))}</span></button>`);
    if (this._failed.has(active.id))
      actions.push(`<button type="button" class="ghost" data-act="retry" aria-label="${esc(this._t("labelRetry"))}"${disabled ? " disabled" : ""}>${icon("refresh", 18)}<span>${esc(this._t("labelRetry"))}</span></button>`);
    if (actions.length)
      parts.push(`<div class="actions">${actions.join("")}</div>`);
    return parts.join("");
  }
  _filterHtml(model) {
    const { counts, scope } = model;
    const disabled = this.hasAttribute("disabled")
      || this.hasAttribute("loading");
    const chip = (value, key, n) => {
      const pressed = scope === value;
      return `<button type="button" class="fchip" data-filter="${value}" aria-pressed="${pressed}"${disabled ? " disabled" : ""}><span class="vis">${pressed ? icon("check", 16) : ""}<span>${esc(this._t(key, { n: this._num(n) }))}</span></span></button>`;
    };
    return chip("all", "labelFilterAll", counts.all)
      + chip("seller", "labelFilterSeller", counts.seller)
      + chip("buyer", "labelFilterBuyer", counts.buyer);
  }
  _thumbName(item, model, position) {
    const total = model.scoped.length;
    const kind = this._kindWord(item);
    const source = item.source !== "unknown"
      ? this._sourceWord(item) : null;
    const { allChips } = this._disclosure(item, model);
    const disclosure = allChips.length
      ? allChips.map((c) => c.text).join(", ") : null;
    const vars = { n: this._num(position + 1),
      total: this._num(total), kind, source, disclosure };
    let name;
    if (source && disclosure) name = this._t("labelThumbFull", vars);
    else if (source) name = this._t("labelThumbSource", vars);
    else if (disclosure) name = this._t("labelThumbDisclosure", vars);
    else name = this._t("labelThumb", vars);
    if (item.kind === "illustration" && item.view)
      name += `, ${this._t("view" + item.view[0].toUpperCase()
        + item.view.slice(1))}`;
    if (this._thumbFailed.has(item.id))
      name += `, ${this._t("labelThumbFailed")}`;
    return name;
  }
  _thumbHtml(item, model, position) {
    const active = model.active && item.id === model.active.id;
    const disabled = this.hasAttribute("disabled")
      || this.hasAttribute("loading");
    const failed = this._isFailed(item)
      || this._thumbFailed.has(item.id);
    const thumbSrc = item.thumb || item.poster || item.src;
    let media;
    if (!failed && item.kind !== "illustration" && thumbSrc)
      media = `<img src="${esc(thumbSrc)}" alt="" loading="lazy" decoding="async" data-thumb-img="${esc(item.id)}">`;
    else
      media = `<span class="art" aria-hidden="true">${artSvg(item.kind === "illustration" && !failed ? item.art : this._fallbackArt(item))}</span>`;
    const markers = [];
    if (item.ai === "generated" || item.ai === "enhanced")
      markers.push(`<span class="marker">${esc(this._t("markerAi"))}</span>`);
    if (failed)
      markers.push(`<span class="marker err">${icon("error-cross", 14)}</span>`);
    else if (item.kind === "video")
      markers.push(`<span class="marker">${icon("play-fill", 14)}</span>`);
    else if (item.kind === "spin")
      markers.push(`<span class="marker">${icon("rotate", 14)}</span>`);
    else if (item.kind === "illustration")
      markers.push(`<span class="marker">${icon("image", 14)}</span>`);
    if (item.edited.length
      || (item.kind === "spin" && item.syntheticFrames))
      markers.push(`<span class="marker">${esc(this._t("markerEdited"))}</span>`);
    const dur = item.kind === "video" && item.durationSec !== null
      ? `<span class="tduration" aria-hidden="true">${esc(this._duration(item.durationSec))}</span>`
      : "";
    return `<button type="button" class="thumb" data-id="${esc(item.id)}" tabindex="${active ? "0" : "-1"}"${active ? ` aria-current="true"` : ""} aria-label="${esc(this._thumbName(item, model, position))}"${disabled ? " disabled" : ""}>${media}<span class="markers" aria-hidden="true">${markers.slice(0, 2).join("")}</span>${dur}${active ? `<span class="bar" aria-hidden="true"></span>` : ""}</button>`;
  }
  _renderRail(model, state) {
    const show = (state === "ready" || state === "loading"
      || state === "invalid-selection")
      && model.scoped.length > 1;
    this._railBox.hidden = !show;
    if (!show) { this._railSig = ""; return; }
    const sig = [model.scope,
      model.scoped.map((i) => i.id).join(","),
      this.hasAttribute("disabled"), this.hasAttribute("loading"),
      [...this._failed.keys()].join(","),
      [...this._thumbFailed].join(","),
      this._locale(), this.getAttribute("numerals") || "",
      this.getAttribute("selected-variant-id") || ""].join("|");
    if (sig !== this._railSig) {
      this._railSig = sig;
      let html = "";
      let dividerDone = false;
      model.scoped.forEach((item, position) => {
        if (model.scope === "all" && !dividerDone
          && item.group === "buyer" && model.counts.seller > 0) {
          dividerDone = true;
          html += `<span class="divider" aria-hidden="true"><span class="rule"></span><span class="word">${esc(this._t("labelGroupBuyer"))}</span></span>`;
        }
        html += this._thumbHtml(item, model, position);
      });
      this._railBox.innerHTML = html;
    } else {
      for (const thumb of this._railBox.querySelectorAll(".thumb")) {
        const isActive = model.active
          && thumb.dataset.id === model.active.id;
        thumb.tabIndex = isActive ? 0 : -1;
        if (isActive) thumb.setAttribute("aria-current", "true");
        else thumb.removeAttribute("aria-current");
        const bar = thumb.querySelector(".bar");
        if (isActive && !bar) {
          const span = document.createElement("span");
          span.className = "bar";
          span.setAttribute("aria-hidden", "true");
          thumb.appendChild(span);
        } else if (!isActive && bar) bar.remove();
      }
    }
    this._updateRailFade();
  }
  _updateRailFade() {
    if (!this._railBox || this._railBox.hidden) return;
    const el = this._railBox;
    const scrollable = el.scrollWidth > el.clientWidth + 1;
    const atEnd = Math.abs(el.scrollLeft)
      >= el.scrollWidth - el.clientWidth - 1;
    el.classList.toggle("fade-end", scrollable && !atEnd);
  }
  _render() {
    if (!this._built) return;
    const focusKey = this.shadowRoot.activeElement
      ? (this.shadowRoot.activeElement.dataset.act
        || this.shadowRoot.activeElement.dataset.id
        || this.shadowRoot.activeElement.dataset.filter
        || null) : null;
    const focusKind = this.shadowRoot.activeElement
      ? (this.shadowRoot.activeElement.dataset.act ? "act"
        : this.shadowRoot.activeElement.dataset.id ? "id"
          : this.shadowRoot.activeElement.dataset.filter
            ? "filter" : null) : null;
    const model = this._model();
    const locale = this._locale();
    const hostStrings = Boolean(this._strings);
    const bnFallback = locale === "bn" && !BN_REVIEWED
      && !hostStrings;
    this._wrap.classList.toggle("bnText", locale === "bn");
    const dv = DESIGN_VARIANTS.includes(this.getAttribute("variant"))
      ? this.getAttribute("variant") : null;
    this._wrap.dataset.variant = dv ?? "default";
    this._wrap.classList.toggle("dv", Boolean(dv));
    for (const name of DESIGN_VARIANTS)
      this._wrap.classList.toggle(`dv-${name}`, name === dv);
    this._wrap.lang = bnFallback ? "en" : locale;
    this._bnNote.hidden = !bnFallback;
    if (bnFallback) this._bnNote.textContent = this._t("bnFallback");
    this.setAttribute("role", "region");
    this.setAttribute("aria-label", this._regionLabel());
    let state = "ready";
    if (this.hasAttribute("loading")) state = "loading";
    else if (model.hostError) state = "host-error";
    else if (model.invalidList) state = "invalid-list";
    else if (!model.items.length) state = "empty";
    else if (!model.scoped.length) state = "empty-scope";
    else if (model.invalidSelection) state = "invalid-selection";
    this._state = state;
    this._stage.dataset.kind = model.active
      ? model.active.kind : "none";
    this._stage.classList.toggle("zoomed", this._zoom > 1);
    this._stage.setAttribute("aria-label",
      state === "ready" ? this._stageLabel(model)
        : this._regionLabel());
    const playingHere = this._videoEl && model.active
      && this._playingId === model.active.id;
    if (!playingHere) {
      if (this._videoEl) this._stopVideo("left-item", false);
      this._mediaBox.innerHTML = state === "loading"
        ? `<div class="skel" aria-hidden="true"></div>`
        : this._mediaHtml(model);
    }
    const chips = state === "ready" && model.active
      ? this._disclosure(model.active, model).chips : [];
    this._chipsBox.innerHTML = chips.map((chip) =>
      `<span class="dchip${chip.warn ? " warn" : ""}">${chip.icon ? icon(chip.icon, 14) : ""}<span>${esc(chip.text)}</span></span>`).join("");
    this._ctlBox.innerHTML = this._controlsHtml(model, state);
    this._captionBox.innerHTML = this._captionHtml(model, state);
    const showFilter = (model.counts.seller > 0
      && model.counts.buyer > 0)
      || state === "empty-scope";
    this._filterBox.hidden = !showFilter
      || state === "invalid-list" || state === "host-error";
    if (!this._filterBox.hidden)
      this._filterBox.innerHTML = this._filterHtml(model);
    this._renderRail(model, state);
    clearTimeout(this._pendingTimer);
    const stageImg = this.shadowRoot.querySelector(
      "img.main[data-stage-img]");
    if (state === "ready" && stageImg && !stageImg.complete) {
      this._pendingTimer = setTimeout(() => {
        if (stageImg.isConnected && !stageImg.complete) {
          const wait = document.createElement("span");
          wait.className = "spinwait";
          wait.setAttribute("aria-hidden", "true");
          wait.innerHTML = icon("spinner-arc", 24);
          this._ctlBox.appendChild(wait);
        }
      }, 300);
    }
    if (focusKey && !this.shadowRoot.activeElement) {
      const selector = focusKind === "act"
        ? `[data-act="${focusKey}"]`
        : focusKind === "id"
          ? `.thumb[data-id="${globalThis.CSS.escape(focusKey)}"]`
          : `[data-filter="${focusKey}"]`;
      const target = this.shadowRoot.querySelector(selector);
      if (target && !target.disabled)
        target.focus({ preventScroll: true });
    }
  }
  _fireError(item, reason) {
    const key = `${item.id}|${reason}`;
    if (this._errorFired.has(key)) return;
    this._errorFired.add(key);
    this.dispatchEvent(new CustomEvent("bz-media-error", {
      bubbles: true, composed: true,
      detail: { entityId: this._entityId(), value: item.id,
        reason } }));
  }
  _announceSelection(model) {
    const { active, scoped, index } = model;
    if (!active) return;
    const { allChips } = this._disclosure(active, model);
    if (allChips.length) {
      const scope = active.group === "buyer"
        ? this._t("labelGroupBuyer") : this._t("labelGroupSeller");
      this._announce(this._t("announceSelection", {
        scope, n: this._num(index + 1),
        total: this._num(scoped.length),
        disclosure: allChips.map((c) => c.text).join(", ") }));
    } else {
      this._announce(this._t("announceSelectionPlain", {
        n: this._num(index + 1), total: this._num(scoped.length) }));
    }
  }
  _select(item, origin) {
    const model = this._model();
    if (!item || (model.active && model.active.id === item.id))
      return false;
    if (this.hasAttribute("disabled")
      || this.hasAttribute("loading")) return false;
    if (this._playingId !== null) return false;
    const previousValue = model.active ? model.active.id : null;
    const scope = model.scope;
    const index = model.scoped.findIndex((i) => i.id === item.id);
    this._exitZoom(false);
    if (this._spinId !== item.id) {
      this._spinId = null;
      this._spinFrame = 0;
    }
    const controlled = this.hasAttribute("value");
    if (controlled) this._optimisticValue = item.id;
    else this._internalValue = item.id;
    this._render();
    this.dispatchEvent(new CustomEvent("bz-media-change", {
      bubbles: true, composed: true,
      detail: { entityId: this._entityId(), value: item.id,
        previousValue, index, scope, origin } }));
    if (controlled && this.getAttribute("value") !== item.id) {
      this._optimisticValue = undefined;
      this._render();
      return true;
    }
    this._announceSelection(this._model());
    if (["swipe", "arrow", "thumb", "keyboard"].includes(origin)) {
      const thumb = this.shadowRoot.querySelector(
        `.thumb[data-id="${globalThis.CSS.escape(item.id)}"]`);
      if (thumb) thumb.scrollIntoView(
        { block: "nearest", inline: "nearest" });
    }
    return true;
  }
  _step(dir, origin) {
    const model = this._model();
    if (!model.active) return false;
    const target = model.scoped[model.index + dir];
    if (!target) return false;
    return this._select(target, origin);
  }
  _setFilter(next) {
    const model = this._model();
    if (!FILTERS.includes(next) || next === model.scope) return false;
    if (this.hasAttribute("disabled")
      || this.hasAttribute("loading")) return false;
    if (this._playingId !== null) return false;
    const previousValue = model.scope;
    const previousItem = model.active;
    const controlled = this.hasAttribute("source-filter");
    if (controlled) this._optimisticFilter = next;
    else this._internalFilter = next;
    this._exitZoom(false);
    this._render();
    const after = this._model();
    this.dispatchEvent(new CustomEvent("bz-media-filter-change", {
      bubbles: true, composed: true,
      detail: { entityId: this._entityId(), value: next,
        previousValue, counts: { ...after.counts } } }));
    let moved = null;
    if (previousItem
      && !after.scoped.some((i) => i.id === previousItem.id)
      && after.scoped.length) {
      moved = after.scoped[0];
      const controlledValue = this.hasAttribute("value");
      if (controlledValue) this._optimisticValue = moved.id;
      else this._internalValue = moved.id;
      this._render();
      this.dispatchEvent(new CustomEvent("bz-media-change", {
        bubbles: true, composed: true,
        detail: { entityId: this._entityId(), value: moved.id,
          previousValue: previousItem.id, index: 0,
          scope: next, origin: "filter" } }));
      if (controlledValue
        && this.getAttribute("value") !== moved.id)
        this._optimisticValue = undefined;
    }
    if (controlled
      && this.getAttribute("source-filter") !== next) {
      this._optimisticFilter = undefined;
      if (moved && !this.hasAttribute("value"))
        this._internalValue = previousItem
          ? previousItem.id : null;
      this._render();
      return true;
    }
    const scopeWord = next === "all" ? this._t("labelRegion")
      : this._scopeWord(next);
    this._announce(this._t("announceFilter", {
      scope: scopeWord, n: this._num(after.scoped.length) }));
    return true;
  }
  _openIntent(intent) {
    const model = this._model();
    if (!model.active) return;
    this.dispatchEvent(new CustomEvent("bz-media-open", {
      bubbles: true, composed: true,
      detail: { entityId: this._entityId(),
        value: model.active.id, index: model.index,
        scope: model.scope, intent } }));
  }
  _zoomCeiling(model) {
    const item = model.active;
    if (!item || item.kind === "illustration") return 3;
    const img = this.shadowRoot.querySelector("img.main");
    if (!img || !img.naturalWidth) return 3;
    const stageWidth = this._stage.clientWidth || 1;
    const dpr = window.devicePixelRatio || 1;
    const natural = item.zoomSrc && item.width
      ? item.width : img.naturalWidth;
    return Math.max(1, Math.min(3, natural / (stageWidth * dpr)));
  }
  _applyZoom() {
    const wrap = this.shadowRoot.querySelector(".zoomwrap");
    if (wrap)
      wrap.style.transform = this._zoom > 1
        ? `translate(${this._panX}px,${this._panY}px) scale(${this._zoom})`
        : "";
    this._stage.classList.toggle("zoomed", this._zoom > 1);
  }
  _clampPan() {
    const rect = this._stage.getBoundingClientRect();
    const maxX = Math.max(0, (this._zoom - 1) * rect.width / 2);
    const maxY = Math.max(0, (this._zoom - 1) * rect.height / 2);
    this._panX = Math.max(-maxX, Math.min(maxX, this._panX));
    this._panY = Math.max(-maxY, Math.min(maxY, this._panY));
  }
  _setZoom(scale, announce = true) {
    const model = this._model();
    const ceiling = this._zoomCeiling(model);
    const next = Math.max(1, Math.min(ceiling, scale));
    if (next === this._zoom) {
      if (scale > ceiling && ceiling <= 1.001)
        this._announce(this._t("labelFullResolution"));
      return;
    }
    this._zoom = next;
    if (next === 1) { this._panX = 0; this._panY = 0; }
    this._clampPan();
    this._render();
    if (announce)
      this._announce(next === 1 ? this._t("announceFit")
        : this._t("announceZoom",
          { scale: this._num(Math.round(next * 100)) }));
  }
  _exitZoom(announce = true) {
    if (this._zoom === 1) return;
    this._zoom = 1;
    this._panX = 0;
    this._panY = 0;
    if (this._built) this._render();
    if (announce) this._announce(this._t("announceFit"));
  }
  _activateStage() {
    const model = this._model();
    const item = model.active;
    if (!item || this._state !== "ready") return;
    if (this.hasAttribute("disabled")
      || this.hasAttribute("loading")) return;
    if (this._isFailed(item)) return;
    const external = this.getAttribute("viewer") === "external";
    if (item.kind === "video") return;
    if (item.kind === "spin") {
      if (external) this._openIntent("spin");
      else {
        const pill = this.shadowRoot.querySelector(
          '[data-act="spin"]');
        if (pill) pill.focus();
      }
      return;
    }
    if (external) { this._openIntent("inspect"); return; }
    if (this._zoom > 1) this._exitZoom();
    else this._setZoom(1.5);
  }
  _playInline() {
    const model = this._model();
    const item = model.active;
    if (!item || item.kind !== "video" || this._isFailed(item))
      return;
    const video = document.createElement("video");
    video.className = "main";
    video.controls = true;
    video.playsInline = true;
    video.preload = "none";
    video.setAttribute("aria-label", this._altFor(item, model));
    if (item.lang) video.lang = item.lang;
    for (const track of item.captions || []) {
      const el = document.createElement("track");
      el.src = track.src;
      el.kind = track.kind;
      if (track.srclang) el.srclang = track.srclang;
      if (track.label) el.label = track.label;
      video.appendChild(el);
    }
    video.addEventListener("playing", () => {
      this._playingId = item.id;
      this.dispatchEvent(new CustomEvent("bz-media-play", {
        bubbles: true, composed: true,
        detail: { entityId: this._entityId(), value: item.id } }));
      this._announce(this._t("announceVideoPlay"));
      this._render();
    });
    video.addEventListener("pause", () => {
      if (this._videoEl !== video || video.ended) return;
      if (this._playingId === item.id) {
        this._playingId = null;
        this.dispatchEvent(new CustomEvent("bz-media-pause", {
          bubbles: true, composed: true,
          detail: { entityId: this._entityId(), value: item.id,
            reason: "user" } }));
        this._announce(this._t("announceVideoPause"));
        this._render();
      }
    });
    video.addEventListener("ended", () => {
      this._playingId = null;
      this.dispatchEvent(new CustomEvent("bz-media-pause", {
        bubbles: true, composed: true,
        detail: { entityId: this._entityId(), value: item.id,
          reason: "ended" } }));
      this._announce(this._t("announceVideoPause"));
      this._stopVideo("ended", true);
      this._render();
    });
    video.addEventListener("error", () => {
      this._playingId = null;
      this.dispatchEvent(new CustomEvent("bz-media-pause", {
        bubbles: true, composed: true,
        detail: { entityId: this._entityId(), value: item.id,
          reason: "error" } }));
      this._failed.set(item.id, "load-failed");
      this._stopVideo("error", true);
      this._render();
      this._fireError(item, "load-failed");
      this._announce(this._t("announceLoadFailed"));
    }, true);
    this._videoEl = video;
    this._playingId = item.id;
    this._mediaBox.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.className = "zoomwrap";
    wrap.appendChild(video);
    this._mediaBox.appendChild(wrap);
    video.src = item.src;
    const played = video.play();
    if (played && played.catch) played.catch(() => {
      if (this._videoEl === video && video.paused)
        this._playingId = null;
    });
    this._render();
  }
  _stopVideo(reason, silent) {
    const video = this._videoEl;
    if (!video) { this._playingId = null; return; }
    const wasPlaying = this._playingId !== null;
    const value = this._playingId;
    this._videoEl = null;
    this._playingId = null;
    try { video.pause(); } catch { /* already stopped */ }
    video.removeAttribute("src");
    try { video.load(); } catch { /* no source to unload */ }
    video.remove();
    if (wasPlaying && !silent && value)
      this.dispatchEvent(new CustomEvent("bz-media-pause", {
        bubbles: true, composed: true,
        detail: { entityId: this._entityId(), value, reason } }));
  }
  _retryItem(item) {
    const src = item.kind === "video" ? item.poster
      : item.kind === "spin" ? item.poster : item.src;
    if (!src) return;
    const probe = new Image();
    probe.onload = () => {
      this._failed.delete(item.id);
      this._errorFired.delete(`${item.id}|load-failed`);
      this._render();
      this._announce(this._t("announceRetryOk"));
    };
    probe.onerror = () => {
      this._render();
      this._fireError(item, "load-failed");
      this._announce(this._t("announceLoadFailed"));
    };
    probe.src = src;
  }
  _onClick(e) {
    if (this._suppressClickUntil
      && Date.now() < this._suppressClickUntil) return;
    const thumb = e.target.closest(".thumb");
    if (thumb) {
      const model = this._model();
      const item = model.scoped.find((i) => i.id === thumb.dataset.id);
      if (item) this._select(item, "thumb");
      return;
    }
    const filter = e.target.closest("[data-filter]");
    if (filter) { this._setFilter(filter.dataset.filter); return; }
    const button = e.target.closest("[data-act]");
    if (button) {
      const model = this._model();
      const item = model.active;
      switch (button.dataset.act) {
        case "prev": this._step(-1, "arrow"); break;
        case "next": this._step(1, "arrow"); break;
        case "zoom": this._activateStage(); break;
        case "zoom-in": this._setZoom(
          [1.5, 2, 3].find((s) => s > this._zoom + 0.001) || 3);
          break;
        case "zoom-out": {
          const steps = [1, 1.5, 2, 3]
            .filter((s) => s < this._zoom - 0.001);
          this._setZoom(steps.length ? steps[steps.length - 1] : 1);
          break;
        }
        case "fit": this._exitZoom(); break;
        case "expand": this._openIntent("inspect"); break;
        case "play":
          if (this.getAttribute("viewer") === "external")
            this._openIntent("play");
          else this._playInline();
          break;
        case "spin":
          if (this.getAttribute("viewer") === "external")
            this._openIntent("spin");
          break;
        case "report":
          if (item)
            this.dispatchEvent(new CustomEvent("bz-media-report", {
              bubbles: true, composed: true,
              detail: { entityId: this._entityId(), value: item.id,
                source: item.source, kind: item.kind } }));
          break;
        case "retry": if (item) this._retryItem(item); break;
      }
      return;
    }
    if (e.target.closest(".stage")
      && !e.target.closest("video"))
      this._activateStage();
  }
  _onDblClick(e) {
    if (!e.target.closest(".stage")
      || e.target.closest("button, video")) return;
    const model = this._model();
    if (!model.active || model.active.kind === "video"
      || model.active.kind === "spin") return;
    if (this.getAttribute("viewer") === "external") return;
    if (this._zoom > 1) this._exitZoom();
    else this._setZoom(2);
  }
  _onKeydown(e) {
    const target = e.target;
    const rtl = getComputedStyle(this).direction === "rtl";
    const advanceKey = rtl ? "ArrowLeft" : "ArrowRight";
    const retreatKey = rtl ? "ArrowRight" : "ArrowLeft";
    if (this._zoom > 1) {
      if (e.key === "Escape") {
        e.preventDefault();
        this._exitZoom();
        const pill = this.shadowRoot.querySelector(
          '[data-act="zoom"]');
        if (pill) pill.focus();
        return;
      }
      if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        this._setZoom([1.5, 2, 3]
          .find((s) => s > this._zoom + 0.001) || 3);
        return;
      }
      if (e.key === "-") {
        e.preventDefault();
        const steps = [1, 1.5, 2, 3]
          .filter((s) => s < this._zoom - 0.001);
        this._setZoom(steps.length ? steps[steps.length - 1] : 1);
        return;
      }
      if (e.key === "0") {
        e.preventDefault();
        this._exitZoom();
        return;
      }
      if ([advanceKey, retreatKey, "ArrowUp", "ArrowDown"]
        .includes(e.key)
        && !target.closest("[data-filter]")) {
        e.preventDefault();
        const step = 48;
        if (e.key === advanceKey) this._panX -= step;
        if (e.key === retreatKey) this._panX += step;
        if (e.key === "ArrowUp") this._panY += step;
        if (e.key === "ArrowDown") this._panY -= step;
        this._clampPan();
        this._applyZoom();
        return;
      }
    }
    const spinPill = target.closest
      && target.closest('[data-act="spin"]');
    if (spinPill && (e.key === advanceKey || e.key === retreatKey)) {
      e.preventDefault();
      this._turnSpin(e.key === advanceKey ? 1 : -1);
      return;
    }
    if (target.closest
      && target.closest("[data-filter], .actions")) return;
    const thumb = target.closest && target.closest(".thumb");
    if (thumb) {
      const model = this._model();
      if (e.key === advanceKey || e.key === retreatKey) {
        e.preventDefault();
        const moved = this._step(
          e.key === advanceKey ? 1 : -1, "keyboard");
        if (moved) {
          const next = this.shadowRoot.querySelector(
            '.thumb[aria-current="true"]');
          if (next) next.focus({ preventScroll: true });
        }
      } else if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        const item = e.key === "Home"
          ? model.scoped[0]
          : model.scoped[model.scoped.length - 1];
        if (item && this._select(item, "keyboard")) {
          const next = this.shadowRoot.querySelector(
            '.thumb[aria-current="true"]');
          if (next) next.focus({ preventScroll: true });
        }
      }
      return;
    }
    if (target.closest && target.closest(".stage")
      && (e.key === advanceKey || e.key === retreatKey)) {
      e.preventDefault();
      this._step(e.key === advanceKey ? 1 : -1, "keyboard");
    }
  }
  _turnSpin(delta) {
    const model = this._model();
    const item = model.active;
    if (!item || item.kind !== "spin" || this._isFailed(item))
      return;
    const count = item.frames.length;
    if (this._spinId !== item.id) {
      this._spinId = item.id;
      this._spinFrame = 0;
    }
    let next = this._spinFrame + delta;
    if (item.coverageDeg === 360)
      next = ((next % count) + count) % count;
    else next = Math.max(0, Math.min(count - 1, next));
    if (next === this._spinFrame) return;
    this._spinFrame = next;
    const img = this.shadowRoot.querySelector("img.main");
    if (img) img.src = item.frames[next];
    if (next % 5 === 0)
      this._announce(this._t("labelStage", {
        n: this._num(next + 1), total: this._num(count) }));
  }
  _onMediaError(e) {
    const el = e.target;
    if (!el || el.tagName !== "IMG") return;
    const model = this._model();
    if (el.hasAttribute("data-thumb-img")) {
      const id = el.getAttribute("data-thumb-img");
      if (!this._thumbFailed.has(id)) {
        this._thumbFailed.add(id);
        this._railSig = "";
        this._render();
      }
      return;
    }
    if (el.hasAttribute("data-stage-img") && model.active) {
      const item = model.active;
      if (!this._failed.has(item.id)) {
        this._failed.set(item.id, "load-failed");
        this._render();
        this._fireError(item, "load-failed");
        this._announce(this._t("announceLoadFailed"));
      }
    }
  }
  _onMediaLoad(e) {
    const el = e.target;
    if (!el || el.tagName !== "IMG"
      || !el.hasAttribute("data-stage-img")) return;
    this._preloadNeighbours();
  }
  _preloadNeighbours() {
    if (this.hasAttribute("data-saver")) return;
    const connection = navigator.connection;
    if (connection && (connection.saveData
      || ["slow-2g", "2g"].includes(connection.effectiveType)))
      return;
    const model = this._model();
    if (!model.active) return;
    const queue = [model.scoped[model.index + 1],
      model.scoped[model.index - 1]]
      .filter((i) => i && i.kind === "image" && i.src
        && !this._isFailed(i) && !this._preloaded.has(i.id));
    const loadNext = () => {
      const item = queue.shift();
      if (!item) return;
      this._preloaded.add(item.id);
      const probe = new Image();
      probe.onload = loadNext;
      probe.onerror = loadNext;
      probe.src = item.src;
    };
    loadNext();
  }
  _onPointerDown(e) {
    if (e.target.closest("button, video")) return;
    if (!this._pointers) this._pointers = new Map();
    this._pointers.set(e.pointerId,
      { x: e.clientX, y: e.clientY });
    if (this._pointers.size === 2) {
      const [a, b] = [...this._pointers.values()];
      this._pinchStart = Math.hypot(a.x - b.x, a.y - b.y);
      this._pinchDone = false;
      this._gesture = null;
      return;
    }
    this._gesture = { x: e.clientX, y: e.clientY,
      time: performance.now(), locked: false, dx: 0, dy: 0,
      panX: this._panX, panY: this._panY,
      spinX: e.clientX, spinMoved: 0 };
    try { this._stage.setPointerCapture(e.pointerId); }
    catch { /* capture is best-effort */ }
  }
  _onPointerMove(e) {
    if (!this._pointers || !this._pointers.has(e.pointerId))
      return;
    this._pointers.set(e.pointerId,
      { x: e.clientX, y: e.clientY });
    if (this._pointers.size === 2 && !this._pinchDone) {
      const [a, b] = [...this._pointers.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (Math.abs(dist - this._pinchStart) > 24) {
        this._pinchDone = true;
        this._suppressClickUntil = Date.now() + 350;
        const model = this._model();
        if (model.active && model.active.kind !== "video") {
          if (this.getAttribute("viewer") === "external")
            this._openIntent(model.active.kind === "spin"
              ? "spin" : "inspect");
          else if (model.active.kind !== "spin")
            this._setZoom(2);
        }
      }
      return;
    }
    const g = this._gesture;
    if (!g) return;
    const model = this._model();
    const item = model.active;
    if (!item || this._state !== "ready") return;
    g.dx = e.clientX - g.x;
    g.dy = e.clientY - g.y;
    if (this._zoom > 1) {
      if (Math.abs(g.dx) > 4 || Math.abs(g.dy) > 4) {
        g.locked = true;
        this._panX = g.panX + g.dx;
        this._panY = g.panY + g.dy;
        this._clampPan();
        this._applyZoom();
      }
      return;
    }
    if (item.kind === "spin"
      && this.getAttribute("viewer") !== "external"
      && !this._isFailed(item)) {
      const travel = e.clientX - g.spinX;
      const frames = Math.trunc(travel / 8);
      if (frames !== 0) {
        g.locked = true;
        g.spinX += frames * 8;
        const rtl = getComputedStyle(this).direction === "rtl";
        this._turnSpin(rtl ? -frames : frames);
      }
      return;
    }
    if (item.kind === "video" || this._playingId !== null) return;
    if (!g.locked) {
      if (Math.abs(g.dx) > 10
        && Math.abs(g.dx) > 1.5 * Math.abs(g.dy))
        g.locked = true;
      else return;
    }
    const rtl = getComputedStyle(this).direction === "rtl";
    const advanceDrag = rtl ? g.dx > 0 : g.dx < 0;
    const atEnd = advanceDrag
      ? model.index >= model.scoped.length - 1
      : model.index <= 0;
    const wrap = this.shadowRoot.querySelector(".zoomwrap");
    if (wrap) {
      wrap.classList.add("dragging");
      wrap.style.transform = atEnd
        ? "" : `translate(${g.dx}px,0px)`;
    }
  }
  _onPointerUp(e) {
    if (this._pointers) this._pointers.delete(e.pointerId);
    const g = this._gesture;
    this._gesture = null;
    if (!g || !g.locked) return;
    this._suppressClickUntil = Date.now() + 350;
    const wrap = this.shadowRoot.querySelector(".zoomwrap");
    if (wrap) {
      wrap.classList.remove("dragging");
      wrap.style.transform = this._zoom > 1
        ? `translate(${this._panX}px,${this._panY}px) scale(${this._zoom})`
        : "";
    }
    if (this._zoom > 1) return;
    const model = this._model();
    if (!model.active || model.active.kind === "spin"
      || model.active.kind === "video") return;
    const width = this._stage.clientWidth || 1;
    const elapsed = Math.max(1, performance.now() - g.time);
    const velocity = Math.abs(g.dx) / elapsed;
    const commit = Math.abs(g.dx) > width * 0.25
      || (velocity > 0.5 && Math.abs(g.dx) > width * 0.1);
    if (!commit) return;
    const rtl = getComputedStyle(this).direction === "rtl";
    const advance = rtl ? g.dx > 0 : g.dx < 0;
    this._step(advance ? 1 : -1, "swipe");
  }
}
for (const attr of ATTRS) {
  const prop = camel(attr);
  if (["media", "value", "sourceFilter"].includes(prop)) continue;
  Object.defineProperty(BzImageGallery.prototype, prop, {
    get() {
      return BOOLS.has(prop) ? this.hasAttribute(attr)
        : this.getAttribute(attr);
    },
    set(v) {
      if (BOOLS.has(prop)) {
        if (v) this.setAttribute(attr, "");
        else this.removeAttribute(attr);
      } else if (v === null || v === undefined) {
        this.removeAttribute(attr);
      } else this.setAttribute(attr, String(v));
    },
    configurable: true, enumerable: true });
}
if (!customElements.get("bz-image-gallery"))
  customElements.define("bz-image-gallery", BzImageGallery);
