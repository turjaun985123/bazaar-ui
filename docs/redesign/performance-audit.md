# BazaarUI performance audit B — low-end and slow-network (static)

Applier seat 94 of 100, Phase 3 verification. Static audit only: no local
build, test, server, browser, or profiling was run. Counts are source-text
counts taken 2026-12-25 against the working tree as found; parallel seats
were editing, so byte figures are a snapshot, not a release measurement.
Gzip figures are per-file gzip level 9 computed on the raw source bytes;
they are not a claim about what any server sends (compression, caching and
HTTP behaviour are CI/host facts). Rulings R-01 to R-20 in
`docs/redesign/apply-rulings.md` are binding; in particular R-01 makes the
design size tiers targets, not gate failures, so size findings below are
reported as measured cost, never as tier non-compliance.

Scope: 42 files in `components/`, of which 41 are registered in
`showcase/registry.js`. `image-gallery` is the blocked seat 11 file: present
on disk, absent from the registry, never registered by the showcase
(R-05). It is audited as found and flagged separately wherever its verdict
differs, because shipping it as-is and shipping the redesigned gallery are
different decisions. Blocked seats 46, 68 and 71 may change showcase
surfaces this audit reads; findings naming those surfaces need a re-check
when they land.

Laws audited, from Phase 1/2: render-once/patch-in-place; lazy route
loading with a 25,000 gzip-byte first-paint budget and one intent prefetch
at most, suppressed on data-saver/2G (`system-size-tiers.md` section 8);
inline-SVG art only, host imagery lazy with reserved geometry, zoom sources
deferred (section 8.3); infinite animations only spinner (900ms) and
shimmer (1400ms), paused offscreen and on hidden document, removed under
reduced motion (`motion.md` sections 1, 2.2, 7, 9, 11); degradation sheds
cost in a fixed order and never access (size-tiers 8.4, skeleton spec
11.4); index live previews at most 6 mounted and 2 concurrent imports
(size-tiers section 9).

Severity scale: high = a law is broken on a path a slow-network or low-end
visitor actually takes, or cost is paid before any user intent; medium =
law broken in a bounded state, or cost paid on intent without a cap;
low = discipline gap with small or conditional cost.

## 1. Inventories (exact counts)

### 1.1 Corpus weight

| Surface | Raw bytes | Per-file gzip-9 bytes |
|---|---:|---:|
| 42 component files, sum | 2,101,911 | 613,965 |
| Median component file | 46,387 | — |
| Smallest registered component (skeleton-card) | 14,788 | — |
| Largest component (order-timeline) | 90,081 | — |
| Blocked image-gallery (legacy file) | 8,689 | — |
| index.html | 11,845 | 3,954 |
| showcase/showcase.css | 18,433 | 4,620 |
| showcase/shell.js | 38,535 | 11,546 |
| showcase/registry.js | 12,992 | 3,276 |
| showcase/toggles.js | 61,402 | 18,159 |
| Eager shell set (the five rows above) | 143,207 | 41,555 |
| showcase/routes.json (fetched at boot) | 171,875 | 12,329 |
| showcase/demo.js (loader only) | 6,534 | 2,535 |
| showcase/data/demo.json | 251,300 | 25,005 |
| showcase/data/search-index.json | 230,063 | 28,568 |
| showcase/data/icons.json | 112,883 | 13,851 |
| showcase/data/tokens.json | 32,454 | 5,146 |
| 41 manifest/components/*.json, sum | 5,193,194 | 532,755 |
| One detail manifest, min / median / max raw | 28,780 / 150,822 / 255,093 | 5,638 / 12,994 / 19,826 gzip |

Route page modules (lazy): 14 files, raw 35,022 (foundations-honesty) to
77,259 (pattern-order-tracking); gzip 11,888 to 22,530. Every route-owned
module alone is therefore a five-figure gzip download before its data and
component files.

### 1.2 Render sites

- `innerHTML =` assignments in components: 237 total. Of these, 33 assign
  `shadowRoot.innerHTML` (the one-time skeleton build) and 204 assign a
  sub-region. 15 `replaceChildren(` sites, 271 `textContent =` sites.
- All 42 components define `attributeChangedCallback`; 34 define
  `disconnectedCallback`; 8 do not (section 7).
- Per-component sub-region `innerHTML` counts (shadow build excluded):
  cart-line-item 19, product-card 17, rating-stars 15, address-form 10,
  order-lookup 10, category-menu 8, market-header 8, otp-input 8,
  search-bar 8, cart-drawer 6, checkout-section 6, filter-panel 6,
  phone-field 6, breadcrumb-trail 5, empty-state 5, mobile-bottom-nav 5,
  variant-picker 5, delivery-options 3, market-footer 3, quantity-stepper
  3, seller-card 3, stock-status 3, toast-stack 3, category-rail 2,
  coupon-box 2, error-summary 1 (plus 3 replaceChildren), filter-chips 2,
  flash-sale-countdown 4, load-more 3, order-timeline 0, pagination-bar 2,
  payment-picker 2, price-summary 1, price-tag 1, promo-banner 4,
  qa-item 1, results-toolbar 2, review-card 4, skeleton-card 2,
  sort-select 2, sticky-buy-bar 4, image-gallery 0 (its single assignment
  is the whole shadow root, repeated). Nine components build their shadow
  root without a `shadowRoot.innerHTML` assignment (createElement/style
  append path): breadcrumb-trail, flash-sale-countdown, load-more,
  pagination-bar, promo-banner, qa-item, results-toolbar, review-card,
  sort-select.

### 1.3 Timers, observers, listeners (components only)

- `setTimeout` sites 44, `setInterval` sites 3, `requestAnimationFrame`
  sites 25. `clearTimeout` 60, `clearInterval` 4, `cancelAnimationFrame` 2.
- The 3 intervals: cart-line-item quantity hold-repeat, otp-input resend
  tick, quantity-stepper hold-repeat.
- `new IntersectionObserver` in 23 files, `new ResizeObserver` in 9 files
  (breadcrumb-trail, category-menu, category-rail, empty-state,
  error-summary, market-footer, market-header, pagination-bar, search-bar),
  `new MutationObserver` in 0 files. `.disconnect()` calls: 38.
- `addEventListener` sites 232, `removeEventListener` sites 24. Most adds
  are shadow-internal and die with the shadow tree; document/window adds
  are 16 sites against 18 document/window remove sites (some removes are
  conditional or duplicated across paths).
- `visibilitychange` wiring in 7 files: empty-state,
  flash-sale-countdown, promo-banner, review-card, seller-card,
  skeleton-card, toast-stack.
- AbortController use in 2 files (search-bar, variant-picker).

### 1.4 Animation

- Infinite-animation declarations: 32 lines across 29 of 42 files.
  filter-panel, payment-picker and seller-card carry 2 each (spinner plus
  shimmer); the other 26 carry 1. No file declares an infinite animation
  outside the spinner/shimmer families by name.
- 22 of the 29 infinite files have both an `animation-play-state: paused`
  rule and IntersectionObserver wiring. 7 have neither: cart-drawer,
  cart-line-item, coupon-box, product-card, quantity-stepper,
  rating-stars, sticky-buy-bar.
- Only 6 of the 29 infinite files also listen to `visibilitychange`
  (empty-state, flash-sale-countdown, promo-banner, review-card,
  seller-card, skeleton-card). The other 23 rely on IntersectionObserver
  alone for the hidden-document half of the law.
- Period tokens: `--bz-period-spinner` referenced in 16 files,
  `--bz-period-shimmer` in 11 files. Literal periods in infinite
  declarations in 5 files: empty-state 900ms, product-card 900ms,
  sticky-buy-bar 900ms, quantity-stepper 0.8s, rating-stars 0.9s.
- `prefers-reduced-motion` appears in 37 of 42 files. The 5 without it
  (checkout-section, error-summary, order-timeline, price-summary,
  price-tag) declare no infinite animation; error-summary still has 2
  transition declarations with no reduced-motion block.
- `:host([motion="reduce"])`-style host trigger present in 35 files.
- `data-bz-perf` appears in exactly 1 component file: skeleton-card.
  `saveData`/`data-saver` handling in component files: skeleton-card only
  (a comment plus the `data-bz-perf="low"` CSS rule). No component reads
  `navigator.connection`.
- `will-change`: 0 files. `transition: all`: 0 files. `backdrop-filter`:
  0 files. These three absences are law-compliant and worth keeping.

### 1.5 Media

- `<video`, `<audio`, `<iframe`, `<source`, `preload`, `fetchpriority`:
  0 occurrences in all 42 component files. Video cost before play is
  therefore zero bytes in the shipped set, trivially: there is no video
  component registered, and no component can start a media download on
  mount except through an `<img>` below.
- `<img` in 7 files, 9 sites: cart-line-item 1, image-gallery 2,
  product-card 1, qa-item 1, rating-stars 1, review-card 2, seller-card 1.
- `loading="lazy"` on the img in product-card, rating-stars, review-card
  (both), seller-card, and image-gallery thumbnails. Missing on
  cart-line-item's img, qa-item's avatar img, and image-gallery's main
  img. `decoding="async"` in product-card, rating-stars, seller-card
  only. `referrerpolicy="no-referrer"` in product-card, rating-stars,
  seller-card only.
- `srcset`/`sizes`: 0 occurrences in components and showcase pages.
- External URLs in components: 4 literal occurrences, all non-fetching —
  delivery-options and payment-picker validate host-supplied href prefixes
  (`https://`, `http://`), image-gallery carries the SVG XML namespace.
  No component hardcodes an external image, font, or stylesheet. Host-
  supplied `src` values (product photo, avatar, logo, review photos) can
  of course be external; that is the host's asset, priced by the section
  8.3 guidance caps, not by this audit.
- Data URIs: image-gallery's three built-in placeholder images are
  `data:image/svg+xml` strings generated in-file. No other component
  embeds a data-URI image.

### 1.6 Layout-read sites

Forced-reflow-capable reads (`offsetWidth/Height`, `clientWidth/Height`,
`scrollWidth/Height`, `getBoundingClientRect`, `getComputedStyle`) occur
in 23 component files; the densest are breadcrumb-trail (9 sites),
category-rail (9), category-menu (5), review-card (5), filter-panel (4).
Section 6 classifies which are read-after-write patterns.

## 2. Render-once / patch-in-place

Verdict: largely honoured in the 41 registered components; broken by
design in the blocked gallery; three registered components re-assign
sub-regions unconditionally on every attribute change, which is patch-in-
place in structure but not in cost or focus safety.

What is right, statically: 33 components build the shadow skeleton once
(guarded by a built/root flag or constructor) and thereafter patch named
sub-regions and text nodes; 271 `textContent` patch sites against 204
sub-region `innerHTML` sites shows text patching is the common case.
Several components carry explicit signature guards so an unchanged region
is not rebuilt: market-header `_patch(wrap, key, sig, ...)` compares a
signature before assigning; skeleton-card re-renders only when its
kind/chrome/lines signature changes; otp-input rebuilds its main region
only when a composite key changes (and preserves digits across it);
breadcrumb-trail preserves li node identity across collapse/expand and
restores focus by index after re-appending; filter-panel patches its
facet tree node-by-node (`_patchTree`, `_patchPrice`) and reserves
whole-tree `innerHTML` for loading/error/empty states; category-menu
patches category and child lists (`_patchCats`, `_patchChild`) with
whole-body assignment only on presentation change. Form components keep
the input node itself out of the replaced region in the common path:
cart-line-item's quantity input, address-form's fields, phone-field's and
search-bar's inputs are built once and patched by value/attribute, so
typing state and caret survive attribute echoes. That is the discipline
the law wants, and it is present.

Findings:

- F-01 (medium) cart-line-item, product-card, rating-stars: `_render()`
  runs on every attribute change and unconditionally re-assigns most
  sub-regions (19, 17 and 15 sites). Each assignment re-parses HTML and
  re-creates icon SVG subtrees even when the string is identical; there
  is no signature comparison of the market-header kind. On a results grid
  of 24 product-cards, one host attribute echo per card is 24 full
  sub-region rebuilds. Focus risk is concrete: product-card rebuilds the
  wishlist and CTA buttons' innerHTML, cart-line-item rebuilds remove and
  save button content, rating-stars rebuilds the photo strip and
  distribution segments; if focus sits on a child node inside a rebuilt
  region (an icon span is not focusable, but the photo-strip buttons in
  rating-stars and the stepper-adjacent controls in cart-line-item are
  elements, not text), the focused node is destroyed and focus falls to
  body. The button elements themselves survive in product-card and
  cart-line-item (only their innerHTML changes), so focus on the button
  survives; focus inside rating-stars' rebuilt photo strip does not.
  Scroll risk: rating-stars' photo strip is a horizontal scroller whose
  innerHTML rebuild resets its scroll position on any attribute change,
  including unrelated ones.
- F-02 (medium) otp-input: the main-region rebuild is key-guarded, but
  the key includes masked/revealed/disabled/readonly, so toggling reveal
  or a host disabled echo recreates every digit input. Digits are
  preserved from component state; focus and caret are not restored by the
  rebuild itself (focus handling exists on the input path, not after a
  key-change rebuild). A host that echoes `disabled` while the user is
  mid-code drops focus.
- F-03 (low) address-form: finder results list and zone summary are
  rebuilt by innerHTML per keystroke-debounce and per zone change. The
  finder input itself survives, so typing is safe; the active option node
  is recreated, which is why the component tracks the active index in
  state. Cost is bounded by the result list size, which is host data with
  no static cap in the component.
- F-04 (low) search-bar: suggestion panel groups are rebuilt per sync;
  the input survives. Panel scroll position is not preserved across a
  rebuild, so a scrolled suggestion list jumps to top on each host echo
  of suggestions. Bounded, but visible on slow devices where echoes lag.
- F-05 (high if shipped, currently blocked) image-gallery: `render()`
  assigns the entire `shadowRoot.innerHTML` on connect, on every
  attribute change, on every index change and on images set. Every
  navigation destroys and recreates the stage, both nav buttons, the
  counter and the whole thumbnail strip, re-attaches 5 listener groups,
  and resets thumbnail-strip scroll. Focus is restored only on the
  keyboard path (`refocus()` after arrow keys); clicking a thumbnail or
  nav button destroys the focused button. This is the exact anti-pattern
  the render-once law names, and it is one reason the seat is blocked;
  recorded here so the replacement is measured against it.

## 3. Lazy route loading

Verdict: component code is genuinely lazy; the shell around it is not.
The eager set breaks the first-paint budget before any route module,
data file, or component is fetched, and boot blocks first navigation on
a 171,875-byte route table it already has a fallback for.

What is right: `registry.js` holds only metadata for 41 components
(12,992 raw bytes) and `ensureComponent(slug)` dynamic-imports exactly
one component file, memoised per slug, idempotent once defined.
`registerAll()` exists but has zero call sites in showcase, components,
or index.html — nothing imports the library as a set. Page modules are
dynamic-imported per route and cached in a Map; the search overlay module
is imported on first open; component-detail-controls (54,786 raw) is
imported lazily inside the detail page, not with it; demo.json is fetched
only by pattern pages that mount a composition, through a caching loader;
search-index.json is fetched only when search is used. No component file,
icon manifest, demo data, or search index is in the index load path. That
half of section 8.2 holds.

Findings:

- F-06 (high) Eager shell set is 41,555 gzip bytes against the 25,000
  first-paint budget, and 60,000 is the whole shell-plus-index ceiling in
  acceptance A9. The single largest eager file is toggles.js at 61,402
  raw / 18,159 gzip, statically imported by shell.js, so preference
  machinery for axes most visitors never open is parsed before first
  route paint on every visit. shell.js itself is 38,535 raw. Static
  import means none of this can be deferred by the router; splitting the
  preference panel out of the pre-paint/controller path is the obvious
  seam, but that is a design decision for the coordinator, not this
  audit.
- F-07 (high) Boot awaits `fetch('showcase/routes.json')` (171,875 raw /
  12,329 gzip) before the first `navigate()`, although shell.js carries a
  complete authored FALLBACK_ROUTES table and the fetch failure path
  already renders from it. On the section 8.1 slow-network profile
  (400 kbit/s, 400 ms RTT) that fetch is roughly a quarter-second of
  transfer plus a round trip, spent before the first route module is
  even requested, to learn route metadata the fallback mostly knows.
  Worse, the fetched table is not shared: home.js fetches routes.json
  again for its pattern cards, and foundations-honesty and
  foundations-localisation each fetch it again on their routes. HTTP
  caching may absorb the repeats; nothing in code does. The detail
  manifest fetch count is exactly 1 per detail mount (section 3.1), but
  the route-table fetch count is 1 at boot plus 1 on each of three page
  types, with no in-memory cache.
- F-08 (medium) Intent prefetch discipline is half-implemented.
  `prefetchFor` (nav links) checks saveData and 2G effectiveType and
  delays 120 ms, matching the law's dwell. But the timer is never
  cancelled when the pointer leaves, there is no one-in-flight cap, and
  sweeping the pointer down the sidebar queues a prefetch per link, each
  a 35,000–77,000 raw-byte page module. The search-button prefetch
  (`prefetchSearch`, pointerover and focus) has no saveData/2G check and
  no dwell at all: hovering or tabbing to the search button on a
  data-saver connection immediately downloads search.js (57,203 raw).
  search.js exports a correctly guarded `preloadSearchDocs()` that
  suppresses on saveData/2G; the shell never calls it, and it guards the
  index fetch, not the module import the shell actually triggers.
- F-09 (medium) Pattern routes import every composed component in one
  `Promise.all` with no concurrency cap and no data-saver deferral, plus
  the full demo.json (251,300 raw), before rendering the composition:
  results 14 component files (630,775 raw / 188,681 gzip summed),
  product 10 files (519,131 raw) plus icons.json (112,883 raw) fetched
  alongside demo.json, checkout 8 files (441,588 raw), cart 7 files
  (300,313 raw), order-tracking 3 files (174,528 raw). Visiting a pattern
  route is explicit intent, so this is not speculative waste; but on the
  slow-network profile the results pattern is several seconds of transfer
  before the composition is interactive, all of it contending in
  parallel, and the page shows a loading line rather than progressively
  mounting what has arrived. The section 9 concurrency cap (2) is
  written for index previews; no cap of any kind governs pattern imports.
- F-10 (low) foundations-type is one 74,947 raw-byte module serving four
  foundations routes (tokens, typography, motion, accessibility). A
  visitor opening one pays for all four. It fetches no data file, which
  partly offsets this.

### 3.1 Detail route fetch count

One detail mount performs, in order: 1 fetch of
`manifest/components/<slug>.json` (28,780–255,093 raw bytes; median
150,822), 1 dynamic import of the component file via ensureComponent, 1
dynamic import of breadcrumb-trail for the header trail (skipped when
the slug is breadcrumb-trail itself), and 1 dynamic import of
component-detail-controls.js (54,786 raw) when controls mount. The
manifest is not cached in module state: leaving and returning to the same
detail route re-fetches and re-parses the same manifest, relying entirely
on HTTP cache. The states gallery mounts its live cells only when the
gallery intersects the viewport (IntersectionObserver, disconnects after
first trigger), and only cells whose scenario matches the manifest
example preset render live at all; the rest are text. That part is
disciplined. The manifest weight is not: a median detail visit transfers
more manifest bytes than component bytes, and the manifest is
documentation data, not demo fixture. Severity medium (F-11): the fetch
count is minimal, the fetch size is the problem, and R-01's
completeness-first ruling explains but does not erase the slow-network
cost.

## 4. Image and media discipline

Verdict: strong in the registered set; the blocked gallery fails the
honest-zoom and thumbnail-weight rules.

- No video, audio, iframe, preload, or fetchpriority anywhere in
  components: zero media bytes before an explicit play action is
  vacuously true, and no component speculatively downloads media.
- Host imagery is lazy in product-card, rating-stars, review-card and
  seller-card, with async decoding and no-referrer in three of the four.
  Reserved geometry is by aspect-ratio/media-well CSS in those
  components (static reading; actual CLS is a browser fact).
- F-12 (low) cart-line-item's img has no `loading="lazy"`, no decoding,
  no referrerpolicy; it starts hidden and is unhidden when a src is set,
  so the download starts on host data arrival regardless of viewport
  position. In a long cart list below the fold, every line item's photo
  downloads immediately. qa-item's avatar img likewise has no lazy,
  decoding, or referrerpolicy; avatars are small but a Q&A list mounts
  many.
- F-13 (low) No `srcset`/`sizes` anywhere: a host that supplies one
  image URL gets that bitmap at card size and at detail size alike. The
  components accept a single src string, so the library cannot select a
  save-data variant even when the host has one; section 8.3 puts variant
  selection on the host, but the component API gives the host no slot to
  express it except swapping the attribute itself.
- F-14 (high if shipped, currently blocked) image-gallery zoom is
  dishonest by the section 8.3 standard: click toggles `transform:
  scale(1.8)` on the same bitmap the stage already downloaded. No zoom
  source is fetched on request (good for bytes), but the enlarged view
  is an upscale presented as zoom, with no resolution disclosure.
  Thumbnails use the identical full-size src as the stage (lazy, but
  full weight): a 10-image gallery downloads 10 stage-weight bitmaps to
  render a thumbnail strip, where the law's guidance caps are 60,000
  bytes for a card thumbnail against 250,000 for a stage image. The main
  img has no lazy/decoding/dimensions; aspect-ratio on the stage reserves
  geometry. The three default placeholders are data-URI SVGs, which
  section 8.3 bans for library art (validator EXT family) even though
  they cost no network bytes.

## 5. Animation cost

Verdict: the allowlist holds (spinner and shimmer only, transform-based,
no will-change, no transition-all); offscreen/hidden pause coverage and
period-token discipline do not.

- F-15 (medium) 7 infinite-animation files have no offscreen pause at
  all: cart-drawer, cart-line-item, coupon-box, product-card,
  quantity-stepper, rating-stars, sticky-buy-bar. Their spinners rotate
  while scrolled offscreen and while the document is hidden, for as long
  as the pending state lasts. product-card and rating-stars are the
  costly ones: they mount in grids and lists, so N pending cards are N
  compositor animations with no pause wiring, against the section 7
  budget of one shimmer group plus visible spinners. The other 22
  infinite files wire IntersectionObserver to a paused class/attribute
  correctly in structure.
- F-16 (medium) Hidden-document pause is wired in only 6 of 29 infinite
  files. The motion law requires pause offscreen *and* on hidden
  document; 23 files implement only the first half explicitly.
  IntersectionObserver behaviour in a hidden document is a browser fact
  this audit does not claim; the static fact is the missing
  visibilitychange wiring.
- F-17 (low) Literal periods in 5 files (empty-state, product-card,
  sticky-buy-bar at 900ms; quantity-stepper 0.8s; rating-stars 0.9s)
  mean a host overriding `--bz-period-spinner` gets inconsistent spinner
  speeds across the library, and quantity-stepper's 0.8s is off-token
  entirely. filter-panel's shimmer uses ease-in-out alternate and
  seller-card's shimmer an ease-in token, against the linear period law;
  both still transform-only.
- F-18 (low) error-summary has transitions but no reduced-motion block
  and no motion="reduce" host trigger; the other four files without a
  reduced-motion block declare no transitions either, so they are
  compliant by absence. Trigger parity (media query plus host attribute,
  identical sets) is present in 35 files by selector presence; whether
  the declaration sets are identical is a validator fact, not re-derived
  here.
- Skeleton shimmer is the model implementation: one transform overlay,
  phase-locked to the document epoch, paused offscreen and on hidden
  document, removed under reduced motion and under data-bz-perf="low",
  and stopped entirely at the 8,000 ms long-wait threshold (section 8).

## 6. Layout thrash patterns

Verdict: no write-read loop over unbounded data; one genuine
read-write-read pattern in breadcrumb collapse, plus per-instance style
reads in skeleton phase-locking.

- F-19 (medium) breadcrumb-trail `_layout()` is the measurement-collapse
  path: it reads `clientWidth`, then per item `li._lab.scrollWidth`
  (fresh layout only), then `trigLi.offsetWidth`; computes the hidden
  set; writes by re-appending li nodes between row and panel and setting
  `minInlineSize` per item; then reads `li._lab.scrollWidth` and
  `clientWidth` again per visible item to set titles. The second read
  batch follows DOM writes in the same task, which is the forced-reflow
  shape. Mitigations present: natural widths are measured only on fresh
  item sets, not on every ResizeObserver tick; node identity and focus
  are preserved; a same-children check skips re-append when nothing
  changed; hysteresis (8 px) prevents collapse oscillation. The
  remaining cost is one forced layout per genuine collapse change, on a
  component that appears once per page. Acceptable shape, named because
  it is the only read-after-write loop in the corpus.
- F-20 (low) skeleton-card `_pause()` calls `getComputedStyle(this)` to
  read the shimmer period every time a card unpauses. A 24-card skeleton
  grid scrolling into view performs 24 computed-style reads, each
  potentially forcing style recalculation, to learn a value that is
  almost always the 1400 ms token default. Caching per element or
  reading once per document would remove it; as written it is bounded
  and one-shot per intersection change, not per frame.
- category-menu and market-header read `getBoundingClientRect().width`
  in ResizeObserver callbacks and re-render only when the width changed
  by more than 0.5 px; category-rail reads scrollWidth/clientWidth on
  user arrow activation and on layout sync, not in a loop over items.
  flash-sale-countdown uses `void el.offsetWidth` once to restart a digit
  animation — a deliberate single reflow, not thrash. pagination-bar
  reads computed container name/width during layout sync. None of these
  write inside the read loop. No component reads layout inside a
  scroll handler; the one window scroll listener (mobile-bottom-nav)
  and the shell's header scroll listener are passive class toggles.

## 7. Event listener and timer cleanup on disconnect

Verdict: observers and document listeners are cleaned up well; one
interval leaks; eight components have no disconnect callback, seven of
them harmlessly.

- 23 IntersectionObserver files and 9 ResizeObserver files: every
  observer-owning component disconnects its observers in
  disconnectedCallback (38 `.disconnect()` calls), and document/window
  listeners (pointerdown, focusin, keydown, visibilitychange, scroll)
  are removed with matching capture flags where statically visible.
  Overlay-stack subscribers delete themselves (cart-drawer, category-menu,
  search-bar, sticky-buy-bar, toast-stack). search-bar aborts its
  provider fetch and clears debounce, load-stage, submit and announce
  timers. category-menu clears its timer set. toast-stack pauses its
  clocks on disconnect and removes its matchMedia listener.
- F-21 (medium) cart-line-item has no disconnectedCallback at all, and
  it owns the corpus's riskiest timer: a hold-to-repeat `setInterval`
  plus an announce `setTimeout`. Removing the element mid-hold (cart
  drawer closing, list re-render by the host) leaves the interval running
  against a detached element until the hold logic next runs; nothing
  clears it. The other two intervals are cleaned: otp-input clears its
  tick and remask timer, quantity-stepper stops its hold and announce
  timer.
- The other 7 components without disconnectedCallback (checkout-section,
  image-gallery, order-timeline, price-summary, price-tag, qa-item,
  stock-status) own no timers, no observers, and no document/window
  listeners; their shadow-internal listeners are collected with the
  element. Low severity as a class, recorded so a future timer added to
  any of them is caught by review.
- F-22 (low) address-form clears its remask timer and disconnects its
  observer, but its finder debounce timer and blur-close timer are
  anonymous setTimeout calls that are not stored; disconnecting mid-
  debounce fires them against a detached shadow tree. They touch only
  component state, so the cost is a stray render call, not a leak.
  rating-stars' disconnectedCallback clears preview/drag state only; it
  owns no timers or observers, so this is sufficient.
- Showcase pages return cleanup functions and the shell invokes the
  previous page's cleanup before mounting the next route; home and
  detail disconnect their IntersectionObservers in cleanup. The shell's
  own document keydown and scroll listeners are page-lifetime by design.

## 8. Low-end degradation: cost shed, access kept

Verdict: the skeleton ladder is implemented; almost nothing else in the
library reads the degradation signal, so the fixed shedding order of
section 8.4 is mostly unimplemented outside the showcase prefetch path.

- skeleton-card implements its ladder faithfully: shimmer static under
  reduced motion, motion="reduce", and `:host-context([data-bz-perf=
  "low"])`; the 8,000 ms escalation clock starts at wait start, is not
  reset by attribute patches, survives a synchronous DOM move, resets on
  real removal, and stops the sheen at long-wait. Thresholds, geometry
  and labels do not change at any level — cost is shed, access is not.
  This is the reference implementation for the whole section.
- F-23 (high) `data-bz-perf="low"` is honoured by exactly 1 of 42
  components. The motion spec section 11.2 requires every component to
  inherit it and drop decorative animation (shimmer band, spinner
  rotation, badge pop, digit swap, hover lift) to reduced form. The
  other 28 infinite-animation files, and every hover-lift/badge-pop
  carrier, ignore the attribute entirely. A host that correctly detects
  a low-end device and sets the attribute gets a static skeleton and
  full-cost everything else.
- F-24 (medium) Data-saver handling exists in exactly two showcase
  places: shell `prefetchFor` suppression, and search.js
  `preloadSearchDocs` suppression (which the shell does not call, F-08).
  Nothing else sheds: home live demos mount on intersection regardless
  of saveData; pattern routes download all components plus demo.json
  regardless; detail routes fetch the full manifest regardless; gallery
  zoom sources and demo scenario extras have no deferral path because
  the components carrying them do not read the signal. Steps 2–5 of the
  section 8.4 order (schematic previews, motion reduction, scene
  simplification, deferred extras) are therefore unimplemented as a
  system, even though individual pieces (reduced-motion blocks, lazy
  states gallery) exist.
- What degradation never does, to its credit: no component removes
  content, controls, Bangla strings, or honesty furniture under any
  setting found in source. The failure mode is cost not shed, never
  access removed. That ordering is the right way round.
- Spinner escalation outside skeleton-card is partial: filter-panel,
  results-toolbar, sort-select and search-bar delay spinner appearance
  (400 ms class timers and staged load rows), coupon-box marks still-
  waiting at 3,000 ms, sticky-buy-bar and product-card carry still/echo
  timers. No other component implements the 8,000 ms static escalation;
  whether that is the host's loading-region duty or each component's is a
  spec question the coordinator should settle, because today a pending
  coupon-box or cart-line-item spinner rotates indefinitely (and, per
  F-15, offscreen too).

## 9. Showcase live-preview caps and mounted counts

Static estimates from template structure; actual mounted counts are a
browser fact.

- Home: exactly 6 live components mount (product-card, price-tag,
  stock-status, quantity-stepper, price-summary, toast-stack) — at the
  section 9 cap of 6 mounted, not over it. But they mount on
  IntersectionObserver approach (320 px root margin), not on explicit
  request, and all 6 component files (268,822 raw / 79,485 gzip summed)
  import concurrently via four parallel mount functions, against the cap
  of 2 concurrent imports (F-25, medium). No saveData check gates the
  mount. Home also fetches routes.json and the product-card manifest
  (for the snippet) on every visit, in parallel with the demo imports.
- Components index route: the route table points at
  showcase/pages/components.js, which does not exist in the tree; the
  shell renders its honest missing-page state. There is therefore no
  index live-preview surface to audit yet, and the 6-mounted/2-concurrent
  cap has no implementation to measure. Recorded as a gap, not a
  violation: when the index lands, the cap needs wiring from day one.
- Component detail: 1 stage component + 1 breadcrumb + live state cells
  only for states matching the example preset (structurally 1 in the
  current manifests, since only one scenario id can match), mounted
  lazily on gallery intersection. Within any reasonable cap. Controls
  module loads with the stage, not on demand.
- Pattern routes, mounted estimate per scenario: results roughly 10
  chrome components plus 8 product-cards per batch (24 when load-more is
  exhausted; 8 skeleton-cards in the loading scenario) — the batch cap
  is real and honoured, sponsored insertions capped at 2 per batch;
  product roughly 12 plus review/qa lists from demo data; checkout
  roughly 11 (4 sections, phone, address, 2 delivery, payment, summary,
  error summary, otp when stepped up); cart roughly 7 plus line items
  per parcel; order-tracking 3 composed types with one timeline per
  parcel. These are compositions a host page would also mount; the cost
  finding is the parallel import and demo-data weight (F-09), not the
  mounted count.
- Foundations icons route fetches icons.json (112,883 raw) on its route
  only; colour route fetches tokens.json (32,454 raw) on its route only.
  Both are correctly route-scoped.

## 10. Standalone fixture weight

A consumer copying one file pays that file alone: median 46,387 raw
bytes, range 14,788 (skeleton-card) to 90,081 (order-timeline) among
registered components, with no dependencies, no build step, and no
further fetches from inside the component (zero fetch calls in component
files; host data arrives by attribute/property). That is the honest
standalone story and it holds. The cost is parse and first-render weight
on a low-end device: the median file is roughly four times the 12,000
raw-byte parse-budget reference in size-tiers 8.1, and the largest is
seven times. R-01 records why (alias block, bilingual strings, icons,
replicated patterns in readable source) and re-ratifies caps from the
measured corpus; this audit does not re-litigate that ruling. It records
the consequence: on the slow-network profile, one median component file
is roughly 0.3 s of transfer at its gzip size, and a host page importing
the 10-component product composition pays 519,131 raw bytes of component
source before its own code. The showcase detail fixture is heavier than
the component it documents (F-11): manifest plus controls plus component
plus breadcrumb, with the manifest alone at a 150,822 raw-byte median.

## 11. Verdicts per law

| Law | Verdict |
|---|---|
| Render-once / patch-in-place | Pass with findings F-01 to F-04; blocked gallery fails (F-05) |
| Lazy component loading | Pass: per-slug dynamic import, registerAll unused |
| First-paint budget 25,000 gzip | Fail: eager set 41,555 gzip (F-06), boot blocked on routes.json (F-07) |
| One intent prefetch, data-saver suppressed | Fail: uncapped, uncancelled nav prefetch; unguarded search prefetch (F-08) |
| Route data lazy and scoped | Pass with findings: detail manifest weight (F-11), repeated routes.json fetches (F-07) |
| No external images/fonts, inline SVG art | Pass in registered set; blocked gallery data-URI placeholders fail (F-14) |
| Video zero bytes before play | Pass vacuously: no video surface exists |
| Host imagery lazy, reserved geometry | Pass with findings F-12, F-13 |
| Honest zoom, deferred zoom source | Fail in blocked gallery (F-14); no registered zoom surface |
| Infinite allowlist (spinner/shimmer only) | Pass |
| Offscreen pause | Fail for 7 of 29 infinite files (F-15) |
| Hidden-document pause | Fail for 23 of 29 infinite files (F-16) |
| Period tokens 900/1400 linear | Pass with findings F-17 |
| Reduced motion removes loops | Pass with finding F-18 |
| No will-change / transition-all / backdrop-filter | Pass (zero occurrences) |
| Layout thrash discipline | Pass with findings F-19, F-20 |
| Cleanup on disconnect | Pass with findings F-21, F-22 |
| data-bz-perf="low" honoured library-wide | Fail: 1 of 42 components (F-23) |
| Data-saver shedding order | Fail as a system; skeleton ladder passes (F-24) |
| Degradation never removes access | Pass |
| Skeleton escalation clock | Pass (reference implementation) |
| Index previews at most 6 mounted, 2 concurrent | Unimplemented surface; home at cap but 6 concurrent (F-25) |
| Standalone single-file weight | Pass as designed; measured cost recorded under R-01 |

## 12. Findings by severity

High:
- F-06 eager shell set 41,555 gzip vs 25,000 first-paint budget;
  toggles.js 18,159 gzip parsed before first route.
- F-07 boot awaits routes.json (171,875 raw) despite a complete fallback
  table; three page types re-fetch it with no in-memory cache.
- F-23 data-bz-perf="low" honoured by 1 of 42 components.
- F-05/F-14 blocked image-gallery full re-render, dishonest zoom,
  full-weight thumbnails, data-URI placeholders (high only if shipped
  as-is; currently unregistered).

Medium:
- F-01 unconditional sub-region rebuilds in cart-line-item,
  product-card, rating-stars; focus/scroll risk in rating-stars.
- F-02 otp-input key-change rebuild drops focus/caret.
- F-08 prefetch uncapped/uncancelled; search prefetch unguarded.
- F-09 pattern routes parallel-import all components plus demo.json, no
  concurrency cap, no data-saver deferral.
- F-11 detail manifest median 150,822 raw bytes, uncached across mounts.
- F-15 seven infinite-animation files with no offscreen pause.
- F-16 hidden-document pause missing in 23 of 29 infinite files.
- F-19 breadcrumb collapse read-write-read (mitigated, bounded).
- F-21 cart-line-item hold interval with no disconnect cleanup.
- F-24 data-saver shedding order unimplemented outside prefetch.
- F-25 home demos 6 concurrent imports, intersection-triggered, no
  saveData gate.

Low:
- F-03 address-form finder rebuild cost unbounded by host list size.
- F-04 search-bar suggestion panel scroll reset on rebuild.
- F-10 foundations-type module serves four routes in one download.
- F-12 cart-line-item and qa-item images not lazy/decoded/no-referrer.
- F-13 no srcset/sizes API for host image variants.
- F-17 literal spinner periods in 5 files; two shimmer easing deviations.
- F-18 error-summary transitions without reduced-motion block.
- F-20 skeleton-card computed-style read per unpause.
- F-22 address-form anonymous timers fire after disconnect.

## 13. Honest limits

This is a static audit. It proves what the source contains and what it
cannot do; it does not prove runtime behaviour. Specifically unverified:
actual transfer sizes under the host's compression and caching; first
paint and interaction timings on any device; whether IntersectionObserver
pauses animations in a hidden document in each browser; real CLS from
host imagery; focus and scroll behaviour in a live browser for F-01,
F-02 and F-04; mounted component counts per route; memory retained by
the F-21 interval; and every claim about the blocked seats' surfaces
(image-gallery replacement, seats 46/68/71). CI and the browser matrix
are the runtime judge for all of these, per workspace law. Byte figures
are a snapshot of a tree other seats were editing in parallel; re-measure
before quoting them in a release note. No finding here was verified by
running the code, and none should be closed on this document alone
without the corresponding browser-check assertion.
