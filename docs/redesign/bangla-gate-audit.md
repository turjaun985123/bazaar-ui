# BazaarUI redesign — Bangla gate audit (applier seat 95)

Static audit only: no build, test, server, or browser was run. Catalog
literals were parsed by a throwaway inventory script (object/pipe forms,
string concatenation handled); render paths were traced by reading every
`STRINGS.bn` / `SBN` / locale-indexed access site. This is explicitly
**not speaker review**: no translation quality is judged anywhere below.
Divergent renderings are named as review input only.

Binding inputs: `docs/redesign/design/system-bangla-strings-glossary.md`
(sections 0, 3.1, 3.6, 3.7, 4.2, 5), `docs/redesign/apply-rulings.md`
R-05 and R-16. Seat 68 (strings tool) is blocked on an execution-risk
flag, so the gate is verified statically here without that tool.
Reviewed Bangla count is zero; no Bangla-support claim is permitted
until native-speaker review is recorded.

## Verdict

**Gate FAILS as shipped in the working tree**, on two render breaches
plus one partial table, even though the majority pattern is correct:

1. `components/category-rail.js` has **no `BN_REVIEWED` constant at
   all** and resolves `STRINGS[bzLocale(this)][key]` directly
   (line 351), with `w.lang = this._locale()` (line 381). In bn locale
   its 12 unreviewed draft Bangla strings render as final, labelled
   `lang="bn"`. This is the exact defect the gate exists to prevent.
2. `showcase/shell.js` renders unreviewed registry Bangla names
   directly: group headings (line 165), foundations and patterns nav
   (lines 170, 172), and the foundations/patterns index fallback
   (line 516) all use `name[prefs.lang]`, ignoring the
   `bnReview: 'unreviewed'` marker every registry row carries.
   Component rows correctly use `name.en` (line 166), so the shell is
   internally inconsistent.
3. `components/price-summary.js` ships a **partial** bn table: 7 of
   118 keys (`heading`, `delivery`, `total`, `payOnDelivery`,
   `payNow`, `itemsSubtotal`, `taxIncluded`). Glossary 3.2/5.2 and
   R-16 require complete-or-absent; partial tables fail. It does not
   render today (`BN_REVIEWED=false` gates it), but the table shape
   itself violates the gate and would silently mix if the flag flipped.

Everything else audited passes or is a labelled seam (section 6).
No surface claims reviewed Bangla; the reviewed count is zero in
every data file checked.

## 1. Per-component catalog inventory

42 component files. `BN_REVIEWED=false` in 39; absent in 3
(cart-line-item, category-rail, image-gallery). No file sets it true.
37 files carry `bz-strings:begin/end` markers; 5 do not
(cart-line-item, empty-state, error-summary, image-gallery,
skeleton-card). English key counts below are the embedded catalog,
except empty-state, whose built-ins are composed in `_builtIn()` and
whose 95 host-addressable keys come from its manifest entry — that
makes the column sum match the manifest exactly (see section 2).

| Component | en keys | bn keys | BN_REVIEWED | bn table | Catalog form |
|---|---|---|---|---|---|
| address-form | 85 | 85 | false | complete | pipe SKEYS/SEN/SBN |
| breadcrumb-trail | 6 | 6 | false | complete | STRINGS{en,bn} |
| cart-drawer | 41 | 0 | false | absent | STRINGS{en only} |
| cart-line-item | 79 | 0 | ABSENT | absent | STR flat-en (no markers) |
| category-menu | 12 | 12 | false | complete | STRINGS{en,bn} |
| category-rail | 12 | 12 | ABSENT | complete | STRINGS{en,bn} |
| checkout-section | 40 | 0 | false | absent | STRINGS{en only} |
| coupon-box | 58 | 0 | false | absent | STRINGS{en only} |
| delivery-options | 88 | 0 | false | absent | STRINGS{en only} |
| empty-state | 95 | 0 | false | absent | COPY/_builtIn composed (no flat catalog) |
| error-summary | 5 | 0 | false | absent | BUILT flat-en (no markers) |
| filter-chips | 10 | 10 | false | complete | STRINGS{en,bn} |
| filter-panel | 32 | 32 | false | complete | STRINGS{en,bn} |
| flash-sale-countdown | 26 | 26 | false | complete | STRINGS{en,bn} |
| image-gallery | 0 | 0 | ABSENT | absent | no catalog/locale (legacy) |
| load-more | 14 | 14 | false | complete | STRINGS{en,bn} |
| market-footer | 38 | 38 | false | complete | STRINGS{en,bn} |
| market-header | 24 | 24 | false | complete | STRINGS{en,bn} |
| mobile-bottom-nav | 12 | 12 | false | complete | STRINGS{en,bn} |
| order-lookup | 52 | 52 | false | complete | STRINGS{en,bn} |
| order-timeline | 181 | 181 | false | complete | STRINGS{en,bn} |
| otp-input | 62 | 62 | false | complete | STRINGS{en,bn} |
| pagination-bar | 17 | 17 | false | complete | STRINGS{en,bn} |
| payment-picker | 111 | 0 | false | absent | STRINGS{en only} |
| phone-field | 72 | 0 | false | absent | STRINGS{en only} |
| price-summary | 118 | 7 | false | partial | STRINGS{en,bn} |
| price-tag | 49 | 0 | false | absent | STRINGS{en only} |
| product-card | 75 | 0 | false | absent | STR flat-en |
| promo-banner | 68 | 68 | false | complete | STRINGS{en,bn} |
| qa-item | 104 | 104 | false | complete | STRINGS{en,bn} |
| quantity-stepper | 60 | 0 | false | absent | STRINGS{en only} |
| rating-stars | 90 | 0 | false | absent | STRINGS{en only} |
| results-toolbar | 19 | 19 | false | complete | STRINGS{en,bn} |
| review-card | 125 | 125 | false | complete | STRINGS{en,bn} |
| search-bar | 32 | 32 | false | complete | STRINGS{en,bn} |
| seller-card | 121 | 0 | false | absent | STR flat-en |
| skeleton-card | 0 | 0 | false | absent | no strings by design |
| sort-select | 11 | 11 | false | complete | STRINGS{en,bn} |
| sticky-buy-bar | 43 | 0 | false | absent | STR flat-en |
| stock-status | 38 | 0 | false | absent | STRINGS{en only} |
| toast-stack | 12 | 0 | false | absent | STRINGS{en only} |
| variant-picker | 41 | 0 | false | absent | STRINGS{en only} |

Table-shape counts: complete draft bn 21, partial 1 (price-summary),
absent 20. Absent is a legal state per R-16 when `BN_REVIEWED=false`
and the fallback is labelled English; partial is not legal in any
state. image-gallery is the blocked seat 11 legacy file: no catalog,
no locale handling, hardcoded English labels, no manifest entry, not
registered in the showcase (R-05). skeleton-card ships no strings in
any language by design, so it has no Bangla surface; its flag is
present and false.

Form drift worth recording for seat 68: the glossary 3.2 canonical
shape is one flat `STRINGS = { en: {...}, bn: {...} }` literal inside
markers. Only 21 files match it (plus 12 en-only variants). Deviations:
address-form pipe-encoded parallel arrays (85/85/85, counts verified
equal), flat English-only `STR` in product-card/seller-card/
sticky-buy-bar/cart-line-item, `BUILT` in error-summary, composed
copy in empty-state. Extraction must handle all five shapes or the
coverage denominator silently shrinks.

## 2. Honest coverage counts

- English catalog keys (denominator): **2,178**. Embedded catalogs
  hold 2,083; empty-state's 95 host keys bring it to 2,178, which
  equals the sum of `strings` arrays across the 41 files in
  `manifest/components/` exactly, and every manifest string count
  matches its component catalog count. image-gallery has no manifest
  and contributes 0.
- Draft Bangla present in source: **949 keys** (21 complete tables
  plus price-summary's 7). These are drafts, not coverage.
- Bangla absent: **1,229 keys** have no bn entry at all
  (2,178 − 949), including price-summary's 111 missing keys.
- Reviewed Bangla: **0**. Coverage numerator is therefore 0 of
  2,178; unreviewed counts as untranslated (glossary 0, 3.7), so the
  honest untranslated count for any coverage line is **2,178**, not
  1,229. Quoting 949/2,178 as coverage would be a false claim.
- Showcase-side catalogs, all unreviewed, reviewed 0 in each:
  toggles preference catalog 45 entries; registry names 63
  (9 groups + 41 components + 8 foundations + 5 patterns);
  routes.json 342 `bnReview: "unreviewed"` entries, 0 reviewed;
  search index `bnReview: "unreviewed"` over 297 entries
  (84 with titleBn, 268 with summaryBn); demo.json `meta.bnReviewed:
  false` with 81 `*Bn` fields; tokens.json `meta.bnReviewed: false`.

## 3. Placeholder and script parity

- Placeholder parity: all **949** paired en/bn templates carry the
  identical placeholder multiset. Zero mismatches, zero bn-only keys,
  zero non-string values on either side. address-form's pipe arrays
  are positionally aligned at 85/85/85.
- Script check (glossary 5.5): 16 bn values contain no Bengali-script
  character. All 16 are placeholder-only or identifier templates
  (`{label}, {count}`, `{group}: {value}`, `{date}`, `+{count}`,
  `01XXX XXXXXX`, `{days} {opens}–{closes} ({timezone})`, and similar
  in category-menu, category-rail, filter-chips, flash-sale-countdown,
  market-footer, order-lookup, order-timeline, qa-item, review-card,
  sort-select). These are exempt-shaped, but no recorded exempt list
  exists in the repo, so a strict script gate would flag all 16.
  Seat 68 should record the exemption per key with a reason.
- Zero English values contain Bengali script (copy-paste guard clean).

## 4. common.* replication and drift

There are **zero `common.*` keys in any component catalog**. The
glossary 3.1/5.10 design — shared strings replicated verbatim under
`common.*` keys, held byte-identical by hash — was not implemented;
each component invented local key names instead (bare camelCase,
`label-*`, dotted family keys all coexist). Byte-identity therefore
cannot be verified per common key because no carriers exist; the
drift check seat 68 was to build has nothing to hash. This is a
spec-implementation gap, not drift between carriers.

The de facto replicated strings that do exist:

- Fallback note: 17 components carry it. English text is identical
  in 16 (`Bangla translation is in review; showing English.`);
  address-form differs (`Bangla text is not available yet; showing
  English.`). Where a bn draft exists it diverges two ways:
  পর্যালোচনায় আছে (order-lookup, order-timeline, otp-input) versus
  পর্যালোচনাধীন (results-toolbar, sort-select). Named for the
  reviewer; not a quality judgement.
- Date-name arrays (outside catalogs): the `bz-date v1` block is
  byte-identical in its 3 carriers (flash-sale-countdown,
  market-footer, promo-banner; sha256 prefix `ae647cbd63d1cd75`,
  2,172 bytes each), including weekday/month Bangla names and
  day-period words. The short month array also appears in
  product-card, seller-card (byte-identical to the bz-date copy,
  sha256 prefix `d277b8eb96b5a314`) and cart-line-item (same values,
  whitespace differs, sha256 prefix `3e7684717a2c2730`). Values agree
  everywhere; only cart-line-item's formatting drifts.
- Same-English-text divergence across catalogs: 8 English templates
  have more than one distinct bn rendering (section 8). Same key
  name with divergent bn: 35 key names, mostly because key names are
  local and the English differs too; the same-English set is the
  meaningful review input.

## 5. Render gate: static proof and breaches

Every `STRINGS.bn` access site in the 21 complete-table components
was traced. In 20 of them the bn table is reachable only behind
`locale === "bn" && BN_REVIEWED` (or an equivalent `_textLocale()` /
`names` derivation), and `BN_REVIEWED` is the literal `false`, so
built-in draft Bangla cannot render. The exceptions and seams:

- **category-rail (breach, verdict item 1):** no flag, direct
  locale indexing, root `lang` follows locale. Draft renders.
- **price-summary (partial table, verdict item 3):** gated correctly
  today; the 7-key table must be completed or removed before any
  review flip, or the flip itself creates silent mixing.
- En-only and flat-en components (19 with strings) resolve to the
  English table or host overrides only; there is no bn table to leak.
  delivery-options and payment-picker even keep a dead
  `BN_REVIEWED && STRINGS.bn?.[key]` branch over an absent table.
- Date Bangla (weekday/month/period names) is gated: bz-date carriers
  pass a reviewed-gated locale (`_textLocale()`, market-footer
  `names`); product-card, cart-line-item, and seller-card show Bangla
  month names only when the host supplied a bn strings catalog
  (`bn()`), i.e. host-asserted Bangla. Bengali digits are the
  numerals axis, not the language gate, and render per numerals
  rules inside otherwise-English fallback; that is by design
  (glossary 3.3) but means `lang="en"` blocks can contain Bengali
  digits in prose counts.
- address-form dataset names: division/district Bangla proper names
  render in bn locale regardless of `BN_REVIEWED` (lines 917, 1031),
  inside a root labelled `lang="en"` during fallback (line 1056).
  Glossary 3.5 classes dataset names as data reviewed separately,
  not catalog keys, so this is not a catalog breach; but the
  `lang="en"` wrapper mislabels Bangla proper names for assistive
  technology, and no dataset review record exists in the repo.
  Recorded as a seam for the reviewer/coordinator to rule on.

Fallback labelling (`lang="en"` on the root plus, in most, a visible
fallback note) is present and correct in the majority. Seams where
English chrome can sit under a bn or inherited lang:

- payment-picker sets the fieldset `lang` to the raw locale
  (line 1102) while rendering English fallback plus the note; the
  note itself inherits the wrong lang.
- category-menu root `lang` follows locale (line 875); per-string
  spans carry `lang="en"` when fallback text is used, so visible
  text is labelled, but any unspanned chrome inherits bn.
- mobile-bottom-nav wrapper `lang` follows locale (line 506);
  landmark and label spans carry per-string lang. Same class.
- promo-banner panel `lang` follows locale (line 1230); heading is
  host copy, claim/status lines are per-string labelled. Same class.
- variant-picker never sets a root lang; English fallback chrome
  inherits the host page lang (bn on a Bangla page), with only the
  fallback note itself marked `lang="en"`.
- sort-select's select element takes the raw locale (line 597) for
  host-supplied options while chrome root is correctly gated;
  defensible, recorded for completeness.

Host strings override: in every component with a strings property or
label attributes, host templates render as given (host asserts its
own review, glossary 3.4), most with placeholder-parity rejection
falling back to the built-in default. Two soft spots: category-rail
and cart-line-item accept host templates with no placeholder check
(missing placeholders render literally or empty), and the flat-en
components with host bn catalogs (product-card, cart-line-item,
seller-card, sticky-buy-bar) fall back per key to built-in English
under a root labelled `lang="bn"` once any host bn key exists, so
untranslated keys are mislabelled rather than marked. Host content
is the host's defect per glossary 3.4, but the lang labelling is the
library's.

## 6. Showcase Bangla surfaces

- Toggles (`showcase/toggles.js`): correct. 45-entry catalog, every
  entry `bnReview: 'unreviewed'` via the `s()` constructor;
  `renderableString` returns Bangla only when reviewed, else English
  flagged untranslated; `countBanglaCoverage` counts unreviewed and
  missing as untranslated and is computed, never typed; the panel
  shows one English marker per contiguous block plus the coverage
  line with computed counts; announcements state the unreviewed
  count. Own-script language option labels (English / বাংলা) and
  Bengali digit examples render as identifiers, as designed.
  Coverage scope limit: the count covers the preference catalog plus
  any route strings registered through `registerRouteStrings` /
  `getCoverage`, and **no page registers route strings**, so the
  panel line honestly says "preference strings" and must not be read
  as library coverage. Shell chrome and component strings are not in
  its denominator.
- Shell (`showcase/shell.js`): chrome strings are English-only by
  construction (`t()` returns `STR.en`); document title uses
  `title.en`. **Breach:** registry group/foundation/pattern Bangla
  names render unreviewed in bn mode (verdict item 2). Component
  names correctly stay English.
- Registry (`showcase/registry.js`): all 63 name entries carry
  `bnReview: 'unreviewed'`; marking is complete, rendering ignores it
  for non-component rows. Header comment honestly records the
  rating-stars divergence from its manifest name.
- Routes (`showcase/routes.json`): 342 unreviewed entries, 0
  reviewed; description states the shell renders English marked.
  True for titles/headings; not true for the registry nav names
  above, which are a separate data path.
- Foundations localisation page: exemplary. First fact is
  "Reviewed Bangla strings: 0", no support claim, fallback specimen
  computed from its 4-entry demo catalog (all unreviewed, English
  shown marked with `lang="en"`), live coverage corroboration counts
  routes.json bnReview entries and the preference catalog at runtime
  and scopes itself honestly. Its statement "unreviewed Bangla never
  renders" is false library-wide today because of category-rail and
  the shell nav; the page copy is correct as policy, wrong as fact
  until those two breaches close.
- Foundations typography page: Bangla specimens render in both modes
  as type specimens, each block labelled with a draft chip
  ("Bangla draft — unreviewed, pending speaker review") and
  `lang="bn"`. This is labelled draft display, the sanctioned
  exception pattern; verdict pass.
- Foundations colour page: states Bangla strings are drafts pending
  speaker review when `bnReviewed` is false; token Bangla role names
  are search haystack data, not rendered copy. Pass.
- Component detail page: documentation renders English only, with a
  visible note in bn mode that the Bangla translation is not yet
  reviewed and is not shown. Pass.
- Search: chrome English marked `lang="en"`; Bangla/Banglish terms
  are searchable; a Bangla match renders the matched draft term in a
  "Matched in Bangla: …" note with no draft marking on the note.
  The term is the user's own query echo in most cases, but
  summaryBn matches can surface draft text the user did not type.
  Minor seam; mark the note or scope it to title matches.
- Demo data: `meta.bnReviewed: false`, note states Bangla strings
  are authored demo copy pending native review; 81 `*Bn` fields
  exist but no page selects them by language (disclosure renders the
  English fields; category/product labels render English names), so
  demo Bangla does not render. Pass, with the fields present as
  future draft data. Fictional-data disclosure is separate and
  present.
- index.html noscript block renders one Bangla sentence
  (`lang="bn"`, unlabelled as draft) beside its English equivalent.
  It is static fallback copy, unreviewed by the same standard;
  either label it or record it as reviewed. Minor seam.

## 7. Support-claim hunt

Scanned README, CHANGELOG, package.json, index.html, showcase
(shell, toggles, registry, pages, data), manifest (all component
entries, index, events, icons, tokens, numerals, proposed),
docs/migration-api.md, docs/privacy.md for Bangla-support claims.

- No surface claims Bangla support, reviewed Bangla, or bilingual
  readiness. Every explicit statement found says the opposite:
  foundations localisation and honesty pages, toggles header and
  panel copy, routes.json description, search header, component
  headers, manifest known-limits entries.
- README (blocked seat 71, README/claim): makes **no** Bangla claim.
  Its only language-adjacent lines are the taka default and a
  roadmap item listing internationalisation as future work. The
  roadmap line is honest but stale relative to the shipped catalog
  machinery; seat 71 should replace it with the reviewed-zero fact,
  not a support claim. No claim breach.
- CHANGELOG: "Bangla and English string catalogs with numeral and
  direction handling in components and the showcase. Bangla strings
  that have not had speaker review are labelled as drafts where they
  appear, never silently presented as reviewed." The first sentence
  is accurate as machinery; the second is falsified by category-rail
  and the shell nav names until those close. Flagged, not a support
  claim.
- Manifests: component `name.bn` fields carry no `bnReview` marker
  in the manifest itself (the registry adds it); rating-stars
  `name.bn` still holds the draft-review sentence instead of a name.
  String descriptions: all 2,178 entries have a bn description;
  1,473 mention draft/review-pending in en or bn text, 705 do not
  (mostly generic template descriptions). Descriptions are
  documentation data and render English-only in the detail page, so
  this is a marking-completeness gap, not a render breach. A handful
  of manifest lines describe locale behaviour neutrally ("primary
  subtag selects English or Bangla") without the unreviewed qualifier
  in the same field; the qualifier exists elsewhere in each entry.
  No manifest claims reviewed Bangla.

## 8. Glossary consistency spot-check (review input only)

Same English template, divergent draft Bangla renderings. No quality
judgement; the reviewer picks one canonical form per term.

- "Categories": ক্যাটাগরি (category-menu, category-rail,
  mobile-bottom-nav) vs বিভাগসমূহ (market-header) vs বিভাগ
  (search-bar). Glossary draft is ক্যাটাগরি.
- "Home": বাসা (address-form, address-type sense) vs হোম
  (mobile-bottom-nav, nav sense). Possibly sense-split; reviewer
  confirms.
- "Pay on delivery": ডেলিভারির সময় পরিশোধ (order-timeline) vs
  ডেলিভারিতে পরিশোধ (price-summary).
- "Show less": কম দেখুন (filter-panel) vs কম দেখান (review-card).
  Register/imperative form differs; glossary register is আপনি-form.
- "{label}, unavailable: {reason}": অনুপলব্ধ (breadcrumb-trail) vs
  পাওয়া যাচ্ছে না (category-menu, category-rail).
- "Legal": আইনি তথ্য (market-footer heading) vs আইনি (qa-item
  reason). Heading-vs-label length split; reviewer confirms.
- "Return received" inside order-timeline alone: ফেরত পাওয়া গেছে
  (stage/status) vs ফেরত পাওয়া (trigger). Intra-component drift.
- Fallback note: পর্যালোচনায় আছে vs পর্যালোচনাধীন (section 4).
- Canonical-term spot checks that agree with the glossary draft:
  cash on delivery ক্যাশ অন ডেলিভারি (market-footer), seller
  বিক্রেতা (qa-item), total মোট (price-summary), search verb খুঁজুন
  (search-bar). Wishlist short label পছন্দ (mobile-bottom-nav)
  against glossary full form পছন্দের তালিকা; short-nav-label
  section of the glossary governs, reviewer confirms.

## 9. Enforcement blind spots (for seat 68 and defect seats)

- `tools/validate.mjs` BZV-COPY-005 checks parity only inside
  bz-strings markers, only for unquoted `[A-Za-z][A-Za-z0-9]*` keys:
  quoted dotted/hyphenated keys (breadcrumb-trail, cart-drawer
  `label-*`, results-toolbar `toolbar.*`, phone-field, sort-select
  `sort.*`, flash-sale `state.*`, market-footer, pagination-bar,
  load-more, mobile-bottom-nav `nav.*`, category-menu/filter
  `label-*`) are invisible to it, as are the pipe form, flat `STR`,
  `BUILT`, and empty-state. It also fails en-only catalogs outright,
  which contradicts R-16 (absent bn with `BN_REVIEWED=false` is
  accepted; partial fails) — the predicate correction R-16 ordered
  is not yet in the validator, or every en-only component is red.
  It never requires the `BN_REVIEWED` constant, so category-rail
  passes it, and it does not check the render gate at all.
- `tools/browser-check.mjs` builds its unreviewed-Bangla blocklist
  only from routes.json `bn` fields (length 4 or more). Component
  catalog drafts, registry names, toggles drafts, demo `*Bn`, and
  search-index Bangla are not in the list, so category-rail rendering
  its draft table in a bn cell would not trip BZC-CELL-003 unless the
  string also appears in routes.json. The shell nav names may trip it
  where they coincide with route navLabels; that is luck, not design.
- No strings manifest exists yet (glossary 3.6 recommended
  `docs/redesign/strings-manifest.json`); review status lives only as
  the baked boolean plus bnReview markers in showcase data. The
  manifest/component string counts agree today (section 2), but
  nothing generated enforces that agreement.

## 10. Required fixes (named, not applied — disjoint ownership)

1. category-rail: add `BN_REVIEWED=false`, gate the bn table behind
   it, label fallback `lang="en"` (owner: category-rail seat /
   defect-fix seat). Until then the gate fails and the CHANGELOG
   labelling sentence is false.
2. showcase/shell.js: render registry group/foundation/pattern names
   through the same reviewed check as component names (English while
   unreviewed), or mark them as draft where they appear.
3. price-summary: complete the bn table to 118 keys or remove the
   7-key partial table to absent (R-16).
4. Lang-labelling seams: payment-picker fieldset lang, variant-picker
   root lang, category-menu/mobile-bottom-nav/promo-banner root lang
   during fallback; flat-en host-bn per-key English fallback labelling.
5. Record the 16 placeholder-only bn exemptions; decide the
   address-form dataset-name lang labelling; label or review the
   index.html noscript Bangla sentence; mark search Bangla-match notes.
6. Seat 68 tool, when unblocked: extract all five catalog shapes,
   enforce complete-or-absent, placeholder parity, script check with
   recorded exemptions, `BN_REVIEWED` presence, common-key drift if
   common keys are ever adopted, and generate the strings manifest
   with per-table review status. Extend the browser-check blocklist
   to component catalogs and registry names.

## Honest limits

Static audit of the working tree at audit time; parallel seats were
editing other files, so counts are exact for the tree as read and can
move under later seats. No runtime, browser, or CI evidence was
produced or claimed; render conclusions are code-path proofs, not
observed renders. Translation quality, register, and terminology
correctness were not judged — that is the native-speaker review this
gate waits on, and reviewed Bangla remains zero.
