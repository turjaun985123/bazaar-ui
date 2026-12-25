# BazaarUI redesign -- size audit (Phase 3, applier seat 93)

Static measurement only: no build, test, server, or browser was run.
Every figure is the exact committed file bytes, raw and gzip
(zlib level 9, mtime 0, no stored filename), per
`docs/redesign/design/system-size-tiers.md` section 2.1. Library
totals are sums of per-file gzip sizes, never the gzip of a
concatenation. Design tiers s/m/l = 2,600 / 3,500 / 4,500 gzip
bytes are targets, not gates, under ruling R-01 in
`docs/redesign/apply-rulings.md`; the enforceable caps are the
validator table in `tools/validate.mjs`
(`cap = ceil(measured * 1.15) + 1024`).

## 1. Verdict in one paragraph

The 41 redesigned components total 2,093,222 raw /
610,838 gzip bytes; with the legacy `image-gallery`
(blocked seat 11, measured separately below) the 42 files total
2,101,911 raw / 613,965 gzip. That is
6.14x the 100,000-byte library target, and
every redesigned file exceeds its design-tier target
(utilisation 196.1% to
622.3%, mean
403.2% of the summed tier targets).
This is the R-01 position, not a new breach: completeness was
ruled ahead of the tiers. No file exceeds its R-01 validator cap,
but every embedded measured value in that cap table is now stale
(section 3), so the caps must be re-ratified from a fresh
measurement before they are quoted as current. Showcase route
payloads likewise exceed several section 7 caps as actually
wired (section 6); the shell bundle itself fits its 60,000 cap
only because the manifest index projection is not loaded.

## 2. Per-component table (41 redesigned + legacy gallery)

Sorted by gzip descending. Tier is the manifest `sizeTier`;
utilisation is gzip / tier target. `Validator measured` is the
value embedded in `tools/validate.mjs` MEASURED_GZIP; delta is
today minus that value; headroom is cap minus today.

| Component | Tier | Target | Raw | Gzip | Utilisation | Validator measured | Delta | R-01 cap | Headroom |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| address-form | l | 4,500 | 87,796 | 23,948 | 532.2% | 23,007 | +941 | 27,483 | 3,535 |
| filter-panel | l | 4,500 | 86,131 | 23,601 | 524.5% | 23,231 | +370 | 27,740 | 4,139 |
| order-timeline | l | 4,500 | 90,081 | 22,980 | 510.7% | 20,150 | +2,830 | 24,197 | 1,217 |
| promo-banner | l | 4,500 | 79,923 | 22,072 | 490.5% | 22,234 | -162 | 26,594 | 4,522 |
| review-card | m | 3,500 | 84,571 | 21,780 | 622.3% | 21,565 | +215 | 25,824 | 4,044 |
| seller-card | m | 3,500 | 76,427 | 21,487 | 613.9% | 21,329 | +158 | 25,553 | 4,066 |
| payment-picker | l | 4,500 | 78,367 | 21,409 | 475.8% | 21,571 | -162 | 25,831 | 4,422 |
| market-footer | l | 4,500 | 73,152 | 21,309 | 473.5% | 20,085 | +1,224 | 24,122 | 2,813 |
| category-menu | l | 4,500 | 68,744 | 19,787 | 439.7% | 19,137 | +650 | 23,032 | 3,245 |
| rating-stars | l | 4,500 | 70,698 | 18,844 | 418.8% | 18,414 | +430 | 22,201 | 3,357 |
| delivery-options | l | 4,500 | 65,356 | 18,023 | 400.5% | 18,139 | -116 | 21,884 | 3,861 |
| search-bar | l | 4,500 | 62,161 | 17,934 | 398.5% | 17,163 | +771 | 20,762 | 2,828 |
| product-card | l | 4,500 | 60,048 | 17,411 | 386.9% | 16,452 | +959 | 19,944 | 2,533 |
| market-header | l | 4,500 | 65,204 | 17,380 | 386.2% | 16,572 | +808 | 20,082 | 2,702 |
| qa-item | m | 3,500 | 59,465 | 16,811 | 480.3% | 16,628 | +183 | 20,147 | 3,336 |
| phone-field | l | 4,500 | 58,207 | 16,270 | 361.6% | 16,148 | +122 | 19,595 | 3,325 |
| price-summary | m | 3,500 | 57,979 | 16,051 | 458.6% | 16,100 | -49 | 19,539 | 3,488 |
| cart-line-item | l | 4,500 | 49,717 | 15,982 | 355.2% | 15,892 | +90 | 19,300 | 3,318 |
| otp-input | m | 3,500 | 44,454 | 14,103 | 402.9% | 12,489 | +1,614 | 15,387 | 1,284 |
| order-lookup | l | 4,500 | 46,387 | 13,897 | 308.8% | 12,371 | +1,526 | 15,251 | 1,354 |
| variant-picker | m | 3,500 | 46,714 | 13,722 | 392.1% | 13,303 | +419 | 16,323 | 2,601 |
| quantity-stepper | s | 2,600 | 47,831 | 13,490 | 518.8% | 13,187 | +303 | 16,190 | 2,700 |
| flash-sale-countdown | m | 3,500 | 42,608 | 12,971 | 370.6% | 13,094 | -123 | 16,083 | 3,112 |
| cart-drawer | l | 4,500 | 37,725 | 12,708 | 282.4% | 12,307 | +401 | 15,178 | 2,470 |
| toast-stack | m | 3,500 | 39,637 | 12,563 | 358.9% | 12,048 | +515 | 14,880 | 2,317 |
| empty-state | l | 4,500 | 38,060 | 12,500 | 277.8% | 12,080 | +420 | 14,916 | 2,416 |
| category-rail | m | 3,500 | 40,054 | 11,997 | 342.8% | 10,908 | +1,089 | 13,569 | 1,572 |
| pagination-bar | m | 3,500 | 37,368 | 11,815 | 337.6% | 11,656 | +159 | 14,429 | 2,614 |
| sticky-buy-bar | s | 2,600 | 37,250 | 11,681 | 449.3% | 11,779 | -98 | 14,570 | 2,889 |
| results-toolbar | m | 3,500 | 36,491 | 11,123 | 317.8% | 10,932 | +191 | 13,596 | 2,473 |
| sort-select | s | 2,600 | 33,378 | 10,866 | 417.9% | 10,412 | +454 | 12,998 | 2,132 |
| filter-chips | s | 2,600 | 34,251 | 10,851 | 417.3% | 10,748 | +103 | 13,385 | 2,534 |
| stock-status | s | 2,600 | 33,118 | 10,851 | 417.3% | 10,426 | +425 | 13,014 | 2,163 |
| mobile-bottom-nav | m | 3,500 | 34,565 | 10,767 | 307.6% | 10,142 | +625 | 12,688 | 1,921 |
| load-more | s | 2,600 | 32,666 | 10,442 | 401.6% | 10,290 | +152 | 12,858 | 2,416 |
| coupon-box | m | 3,500 | 29,364 | 10,243 | 292.7% | 10,171 | +72 | 12,721 | 2,478 |
| breadcrumb-trail | s | 2,600 | 32,848 | 9,999 | 384.6% | 10,000 | -1 | 12,524 | 2,525 |
| price-tag | s | 2,600 | 30,209 | 9,119 | 350.7% | 8,693 | +426 | 11,021 | 1,902 |
| checkout-section | m | 3,500 | 26,790 | 9,028 | 257.9% | 9,057 | -29 | 11,440 | 2,412 |
| error-summary | s | 2,600 | 22,639 | 7,924 | 304.8% | 7,501 | +423 | 9,651 | 1,727 |
| skeleton-card | s | 2,600 | 14,788 | 5,099 | 196.1% | 4,936 | +163 | 6,701 | 1,602 |
| image-gallery (legacy, blocked) | none | n/a | 8,689 | 3,127 | n/a | 3,129 | -2 | 4,623 | 1,496 |
| **Total, 41 redesigned** | | **151,500** | **2,093,222** | **610,838** | **403.2%** | **592,347** | **+18,491** | **723,203** | **112,365** |
| **Total, 42 incl. legacy** | | | **2,101,911** | **613,965** | | **595,476** | **+18,489** | **727,826** | **113,861** |

- Largest redesigned: `address-form` 23,948 gzip
  (87,796 raw), then `filter-panel`
  23,601 and
  `order-timeline` 22,980.
- Smallest redesigned: `skeleton-card`
  5,099 gzip, then `error-summary`
  7,924 and `checkout-section`
  9,028. Even the smallest is
  196.1% of its s target.
- Legacy `image-gallery`: 8,689 raw / 3,127 gzip,
  no manifest entry and no tier; it is the only file anywhere
  near tier scale, because it is the pre-redesign file.
- Mean redesigned file: 14,898
  gzip; median 13,722 gzip.
- Raw-byte tier caps (s 7,000 / m 9,500 / l 12,000, spec section
  2.2) are exceeded by every redesigned file as well:
  211.3% to
  890.2% utilisation.

Tier aggregates:

| Tier | Files | Tier target sum | Gzip sum | Mean utilisation | Utilisation range |
|---|---:|---:|---:|---:|---|
| s | 10 | 26,000 | 100,322 | 385.9% | 196.1% to 518.8% |
| m | 14 | 49,000 | 194,461 | 396.9% | 257.9% to 622.3% |
| l | 17 | 76,500 | 316,055 | 413.1% | 277.8% to 532.2% |

Tier assignment does not predict size in the applied corpus: the
two m files `review-card` and `seller-card` are the 5th and 6th
largest files overall, and s-tier `quantity-stepper`
(13,490 gzip)
outweighs l-tier `cart-drawer` and `empty-state`. The tiers record design intent;
they are not a usable size ordering and must not be quoted as one.

## 3. Validator cap table: current or stale

All 42 embedded measured values are stale: 33 files grew,
9 shrank, none matches today exactly (closest:
`breadcrumb-trail` -1 byte, legacy `image-gallery` -2 bytes).
Net drift is +18,489 gzip bytes
(595,476 embedded vs 613,965 today).
No file exceeds its cap, so the gate still passes, but the
headroom it reports is partly fictional: growth since the table
was frozen has silently consumed it.

Largest consumers of their own headroom (delta, and headroom left):

| Component | Delta since table | Headroom left | Headroom as % of cap |
|---|---:|---:|---:|
| order-timeline | +2,830 | 1,217 | 5.0% |
| otp-input | +1,614 | 1,284 | 8.3% |
| order-lookup | +1,526 | 1,354 | 8.9% |
| market-footer | +1,224 | 2,813 | 11.7% |
| category-rail | +1,089 | 1,572 | 11.6% |
| product-card | +959 | 2,533 | 12.7% |
| address-form | +941 | 3,535 | 12.9% |
| market-header | +808 | 2,702 | 13.5% |

Tightest remaining headroom overall: `order-timeline`
1,217 bytes, `otp-input`
1,284, `order-lookup`
1,354. No file is under
5% headroom, so no REVIEW line is owed yet under spec section
2.4, but `order-timeline` at 5.0% is one ordinary feature away
from it. Recommendation, structural only: re-ratify the embedded
measured column from a fresh measurement at the next coordinator
gate (same R-01 formula), so cap headroom means what it prints.
That is a table refresh, not a cap raise in disguise, only if the
delta column above is published with it.

## 4. Library total and growth since the Phase 1 baseline

Phase 1 baseline (32 shipped): 205,554 raw / 77,294 gzip,
2,415 gzip mean. Today:

| Set | Files | Raw | Gzip | Gzip mean | vs 100,000 target |
|---|---:|---:|---:|---:|---:|
| Redesigned | 41 | 2,093,222 | 610,838 | 14,898 | 6.11x |
| Incl. legacy gallery | 42 | 2,101,911 | 613,965 | 14,618 | 6.14x |
| Original 31, redesigned (32 minus gallery) | 31 | 1,696,679 | 488,984 | 15,774 | 4.89x |
| 10 BUILD components | 10 | 396,543 | 121,854 | 12,185 | 1.22x |

Growth, 42 files vs baseline: raw +1,896,357
(10.23x), gzip +536,671
(7.94x). Composition of the gzip growth:
the 10 BUILD files contribute 121,854 bytes
(22.7% of the growth); the
31 redesigned originals alone are 488,984 gzip,
6.33x the whole baseline library, so file count
is the smaller driver and per-file surface growth is the larger
one. The legacy gallery is essentially unchanged scale
(3,127 gzip) and explains none of the growth.

### 4.1 Measured decomposition (overlapping lenses, not a sum)

Each lens below was measured by ablation where stated: re-gzip
the file with the block removed and sum the per-file deltas
across the 41 redesigned files. Lenses overlap (alias lines live
inside the CSS template; icon bodies contain path data; string
catalogs contain the Bangla bytes), so they must not be added
together. They explain where bytes sit, not a partition.

| Lens | Carriers | Raw bytes | Share of 41-file raw | Ablation gzip delta | Share of 41-file gzip |
|---|---:|---:|---:|---:|---:|
| CSS template (const CSS) | 41 | 383,665 | 18.3% | 105,043 | 17.2% |
| String catalogs (bz-strings blocks) | 37 | 190,748 | 9.1% | 50,237 | 8.2% |
| Comments (all block comments) | 41 | 99,358 | 4.7% | 46,941 | 7.7% |
| Alias lines (private --_ names, R-02 form) | 41 | 61,078 | 2.9% | 20,932 | 3.4% |
| ICONS objects | 35 | 50,666 | 2.4% | 18,513 | 3.0% |

- String catalogs: 190,748 raw inside the bz-strings markers in
  37 files (cart-line-item, empty-state, error-summary and
  skeleton-card carry strings in other forms). Within those
  blocks the English part is 108,527 raw and the bn part 82,221
  raw. Largest catalogs by const STRINGS span: order-timeline
  23,819 raw, review-card 20,410, qa-item 13,491. Bangla script
  totals 22,625 characters across 40 files; non-ASCII bytes
  total 69,572. This is the price of the bilingual surface,
  measured, not an inefficiency claim.
- Alias blocks: 626 alias lines, 61,078 raw, in all 41 files;
  390 light-dark() occurrences in 24 files (the rest use the
  var(--bz-*) fallback form). Ablation delta 20,932 gzip,
  against the Phase 1 alias spend cap of +6,000 library-wide:
  the applied alias form costs about 3.5x that planning cap.
- Icon bodies: ICONS objects 50,666 raw in 35 files (median
  937 raw per carrier, max category-menu 5,013), plus ART
  8,736 raw (product-card), SCENES 4,619 raw (empty-state),
  and inline svg markup 11,861 raw across 39 files; path `d`
  attribute data alone is 33,323 raw. Custom-built icons are a
  real but minority cost: about 3.0% of library gzip by ICONS
  ablation.
- Comments: 99,358 raw (header comments 53,572 of it), ablation
  46,941 gzip. Readable-source law makes this a chosen cost;
  it is named here so nobody discovers it later as waste.
- The residual is component logic and markup: even removing
  every lens above (which double-counts) would not bring the
  library near 100,000. The growth is primarily specified
  surface -- states, honesty copy, keyboard models, validation
  -- implemented per file, as R-01 already ruled.

### 4.2 Duplicated snippet bytes across carriers

| Snippet | Carriers | Raw per copy | Total raw | Extra copies raw (beyond first) |
|---|---:|---:|---:|---:|
| bz-num v1 numerals block | 40 | 1,805 | 72,200 | 70,395 |
| bz-date v1 block | 3 | 2,722 | 8,166 | 5,444 |
| bz.overlay-stack.v1 block | 7 | 898 | 6,286 | 5,388 |

All copies of each snippet are byte-identical (one distinct hash
per snippet, measured from marker to next block comment).
Wider lens: 914 distinct exact lines of 40+ characters appear in
2 or more redesigned files; their extra copies total 187,594
raw bytes (9.0% of 41-file raw; total
carrier bytes 253,773). This includes the snippets above, alias
lines, and repeated pattern lines. Under the single-file law
this duplication is the design, not a defect: a host copies one
file and gets everything. It becomes a reduction candidate only
if the law itself changes (an optional shared module hosts may
import instead), which is a user ruling, not an applier fix.
No minification or golfing recommendation is made; the readable-
source law stands and gzip already prices whitespace honestly.

## 5. Admission formula check: the 10 BUILD components

Spec section 4.2: on admission the library cap grows by the
lesser of (a) tier cap and (b) measured gzip + 10%, rounded up
to the nearest 100. Applied to the 10 BUILD files:

| BUILD component | Tier | Tier cap | Measured gzip | Measured +10% (ceil 100) | Admission allowance |
|---|---|---:|---:|---:|---:|
| category-menu | l | 4,500 | 19,787 | 21,800 | 4,500 |
| phone-field | l | 4,500 | 16,270 | 17,900 | 4,500 |
| order-lookup | l | 4,500 | 13,897 | 15,300 | 4,500 |
| sticky-buy-bar | s | 2,600 | 11,681 | 12,900 | 2,600 |
| results-toolbar | m | 3,500 | 11,123 | 12,300 | 3,500 |
| filter-chips | s | 2,600 | 10,851 | 12,000 | 2,600 |
| stock-status | s | 2,600 | 10,851 | 12,000 | 2,600 |
| load-more | s | 2,600 | 10,442 | 11,500 | 2,600 |
| checkout-section | m | 3,500 | 9,028 | 10,000 | 3,500 |
| error-summary | s | 2,600 | 7,924 | 8,800 | 2,600 |
| **Total** | | **33,500** | **121,854** | | **33,500** |

The tier cap binds in all 10 cases, so the formula would raise
the library cap from 100,000 to 133,500.
Actual 41-file total is 610,838, which is
4.58x even the post-admission
cap. The formula is arithmetically sound but its inputs (tier
caps) no longer describe the corpus, per R-01; running it
honestly produces a cap the library exceeds by design ruling,
not by admission failure. Batch size is compliant: exactly 10,
the section 4.2 per-release maximum.

## 6. Showcase route budgets

Shell bundle as wired (index.html loads showcase.css and
shell.js; shell.js imports registry.js and toggles.js; routes
are fetched from showcase/routes.json):

| File | Raw | Gzip |
|---|---:|---:|
| index.html | 11,845 | 3,954 |
| showcase/shell.js | 38,535 | 11,546 |
| showcase/showcase.css | 18,433 | 4,620 |
| showcase/registry.js | 12,992 | 3,276 |
| showcase/toggles.js | 61,402 | 18,159 |
| showcase/routes.json | 171,875 | 12,329 |
| showcase/demo.js | 6,534 | 2,535 |
| **Shell bundle (first five)** | **143,207** | **41,555** |
| **Shell bundle + routes.json** | | **53,884** |

- Shell plus index cap 60,000 (spec 7.1): 53,884
  with routes.json -- inside cap. But this holds only because
  no manifest index projection is loaded: manifest/index.json
  is 34,955 gzip against its 24,000 cap
  / 20,000 allocation, and loading it would put the shell at
  88,839. registry.js
  (3,276 gzip) is the de facto index
  projection. There is no schematic sprite file; that 12,000
  allocation is unspent, measured as absent, not as zero-cost
  previews.
- Pre-paint script: 986 gzip (2,449 raw) inside index.html,
  inside its 2,000 cap. index.html whole is
  3,954 gzip vs the 3,000 allocation: over.
- First-paint budget 25,000 (spec 8.2): the shell bundle alone
  is 41,555 gzip, over budget before any route module.
  Largest single cause: toggles.js at
  18,159 gzip vs the 11,000 shell-JS
  allocation for router plus chrome plus toggles combined
  (shell.js alone is 11,546). showcase.css
  4,620 is inside its 6,000 allocation.

Per-page modules (lazy, one per route):

| Page module | Raw | Gzip |
|---|---:|---:|
| showcase/pages/component-detail-controls.js | 54,786 | 16,177 |
| showcase/pages/component-detail.js | 63,024 | 16,322 |
| showcase/pages/foundations-colour.js | 46,395 | 14,484 |
| showcase/pages/foundations-honesty.js | 35,022 | 12,030 |
| showcase/pages/foundations-icons.js | 52,539 | 14,718 |
| showcase/pages/foundations-localisation.js | 35,807 | 11,888 |
| showcase/pages/foundations-type.js | 74,947 | 22,530 |
| showcase/pages/home.js | 43,698 | 12,451 |
| showcase/pages/pattern-cart.js | 38,828 | 12,303 |
| showcase/pages/pattern-checkout.js | 64,942 | 18,547 |
| showcase/pages/pattern-order-tracking.js | 77,259 | 22,223 |
| showcase/pages/pattern-product.js | 58,238 | 17,693 |
| showcase/pages/pattern-results.js | 65,920 | 18,956 |
| showcase/pages/search.js | 57,203 | 15,351 |
| **All 14 page modules (never loaded together)** | **768,608** | **225,673** |

Data JSON:

| File | Raw | Gzip | Budget (spec section 7) | Verdict |
|---|---:|---:|---|---|
| showcase/data/demo.json | 251,300 | 25,005 | demo: single module 6,000; all modules 20,000 | see below |
| showcase/data/icons.json | 112,883 | 13,851 | icon manifest in route: 27,000 | see below |
| showcase/data/search-index.json | 230,063 | 28,568 | search data: 28,000 split trigger | see below |
| showcase/data/tokens.json | 32,454 | 5,146 | inside foundations route 35,000 | see below |
| showcase/routes.json | 171,875 | 12,329 | inside shell-plus-index 60,000 | see below |

Route-owned verdicts (module + data the module actually fetches,
component files excluded per spec 2.3, shell excluded per 7):

- Home: module 12,451 + routes.json 12,329 +
  product-card manifest 18,456
  = 43,236,
  over the 35,000 route cap. Module alone is inside.
- Component detail: detail module 16,322 +
  controls module 16,177 + the one
  component manifest (median 12,994 gzip, range
  5,638 to
  19,826)
  = 45,493 at the median,
  52,325 at the largest manifest,
  over the 35,000 route cap in both cases. The two modules alone
  (32,499) leave only
  2,501 for the manifest chunk against
  its 8,000 allocation; only 3 of 41 component manifests
  (skeleton-card, filter-chips, error-summary) fit 8,000 at all.
- Foundations colour: 14,484 + tokens.json
  5,146 = 19,630, inside 35,000.
- Foundations icons: 14,718 + icons.json
  13,851 = 28,569, inside 35,000;
  icons.json itself is inside the 27,000 manifest ruling.
- Foundations type 22,530, localisation
  11,888 + routes.json =
  24,217, honesty
  12,030 + routes.json =
  24,359: all inside 35,000.
- Patterns: modules alone are inside 35,000
  (cart 12,303, checkout 18,547,
  order-tracking 22,223, product
  17,693, results 18,956),
  but each loads demo.js (2,535) and the whole demo.json
  (25,005): cart 39,843,
  checkout 46,087,
  order-tracking 49,763,
  results 46,496, product
  59,084 (also icons.json).
  All five are over the 35,000 pattern cap as wired. demo.json
  itself records that the single-file form does not meet the
  split-module budgets and must be re-ratified; measured here:
  25,005 gzip vs 6,000 single-module and 20,000 all-modules
  caps, and demo.js 2,535 vs the 2,000 core cap.
- Search: engine 15,351 (cap 10,000) + index data
  28,568 (28,000 split trigger) = 43,919,
  over the 35,000 combined cap, and the data alone has crossed
  the split trigger, so the spec remedy (split by kind) is due
  before any cap discussion.
- routes.json is fetched by the shell and again referenced by
  home, honesty and localisation pages; browser cache makes
  repeat fetches cheap in practice, but the static payload is
  12,329 gzip for 60 concrete routes and it is counted
  once above, in the shell figure.

## 7. Manifest sizes

| File | Raw | Gzip |
|---|---:|---:|
| manifest/index.json | 250,129 | 34,955 |
| manifest/events.json | 298,730 | 18,525 |
| manifest/icons.json | 135,952 | 24,244 |
| manifest/tokens.json | 51,117 | 8,114 |
| manifest/numerals.json | 33,477 | 3,653 |
| manifest/proposed.json | 14,910 | 2,238 |
| manifest/components/*.json (41 files, total) | 5,193,194 | 532,755 |

Per-component manifests: min 5,638
gzip (skeleton-card), median 12,994, max
19,826 (address-form);
38 of 41 exceed the 8,000 detail-chunk allocation. The authored
manifests are not visitor payload except the one detail chunk a
detail route fetches (section 6); the totals above are repo and
tooling weight, reported so they are not mistaken for route
weight. manifest/icons.json
(24,244 gzip) is not what the icons route
loads; showcase/data/icons.json (13,851 gzip) is.

## 8. Honest reduction candidates (structural only)

Named only where the saving is structural. None requires
minification, golfing, or dropping Bangla, icons, or honesty
copy, and none is applied by this seat.

1. Detail-route manifest projection: ship a lean generated
   projection per component instead of the full authored
   manifest (median 12,994 gzip today vs 8,000
   allocation). Largest single route saving available.
2. demo.json split into per-family modules as the demo-data
   spec already budgets (25,005 gzip whole today; pattern
   routes pay for all of it to use a slice).
3. Search index split by kind: the 28,000 trigger is crossed
   (28,568); the spec remedy is the split, not a raise.
4. routes.json slimming or generation from registry data:
   12,329 gzip fetched on every cold load, overlapping
   registry.js facts.
5. toggles.js scope: at
   18,159 gzip it is the largest shell
   file; whatever in it is not needed pre-route could lazy-load
   with the first route that needs it. (Content judgement for
   its owning seat; measured here only.)
6. String catalogs for the largest carriers (order-timeline,
   review-card, qa-item): long guidance copy moving to host
   catalog responsibility is the spec section 6.3 trim path;
   short labels and accessible-name templates stay.
7. Duplicated snippets (section 4.2): 187,594 raw extra-copy
   bytes. Only reachable by changing the single-file law
   (optional shared module); a user ruling, recorded here as
   the measured size of that decision, not a recommendation
   to break the law quietly.

## 9. Honest limits of this audit

- Static bytes only. Parse time, render cost, memory, and
  network behaviour on a low-end device were not measured;
  no browser or server was run, per seat rules.
- Ablation deltas are marginal gzip costs inside each file's
  own dictionary; they do not predict the saving from deleting
  a feature, whose logic and markup would also change.
- Lens boundaries are textual (markers, const spans, line
  patterns). Four components carry strings outside bz-strings
  markers and are undercounted in that lens; ICONS span
  extraction is line-anchored and approximate at the edges.
- Route payloads are sums of files the code statically
  references; caching, compression beyond gzip (brotli), and
  HTTP behaviour would change transferred bytes and were not
  measured. Component files a route mounts are excluded from
  route-owned figures per spec 2.3 and counted in section 2.
- Tier targets and route caps quoted are the Phase 2 design
  figures. R-01 already re-ratified component size as
  targets-not-gates; no equivalent ruling for showcase route
  caps was found in apply-rulings.md, so those verdicts stand
  as measured overages for the coordinator to rule on.
- image-gallery is legacy and blocked (seat 11); its figures
  will change when that seat lands and this table must be
  re-measured then. All figures are a snapshot of the working
  tree at audit time; parallel seats were landing changes.

