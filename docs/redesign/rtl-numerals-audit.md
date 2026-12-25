# BazaarUI redesign - RTL and numerals verification audit

Seat 96 of 100, Phase 3 applier/verification. Static audit only:
source reading and grep, plus the two permitted `--check` tool runs
named in section 9. No local build, lint, test, server, or browser
was run. Runtime behaviour is unverified until CI and a live
browser exercise; nothing here claims design quality, Bangla
support, or RTL locale support. `dir="rtl"` is a labelled test
mode (numerals spec section 1), and reviewed Bangla count is zero
(`BN_REVIEWED=false`); unreviewed draft must never render as final.

Scope: 42 files in `components/*.js`. `components/image-gallery.js`
is legacy/blocked (seat 11 execution-risk blocked) and is excluded
from every pass verdict below; it is named BLOCKED, never passed.
The remaining 41 redesigned components, `index.html`, `showcase/`,
`manifest/icons.json`, and `manifest/numerals.json` were audited
against `docs/redesign/apply-rulings.md` (R-10, R-14, R-15, R-17,
R-18 especially) and `docs/redesign/design/system-numerals-locale.md`.

Headline verdict: PARTIAL. The replicated numerals pattern, lakh
grouping, digit folding, logical-property discipline, and showcase
toggle wiring are statically sound. The icon flip registry has not
yet absorbed rulings R-14 to R-18, one component flips an icon the
rulings say must keep, two shimmers never reverse, and several
class M surfaces resolve with the class P default (or hardcode
Latin against an explicit Bengali choice). All code fixes are
named for defect-fix seats 97-98; this seat edited no code.

## 1. Flip registry vs spec and rulings R-15/R-17/R-18

Registry state (`manifest/icons.json`, `--check` clean, section 9):
172 keys / 180 entries, 175 bodies hashed, 5 missing bodies,
23 flip entries over 19 keys, 157 keep entries. The 19 flip keys
are arrow-left, arrow-right, cart, cart-fill, chat, chevron-left,
chevron-right, external, flag, list, return-arrow, sliders, sort,
tag, truck, and the four promo keys (promo-flash-sale,
promo-new-arrival, promo-seller-shop, promo-voucher-collect, each
in slim and inline variants). These match the reconciliation spec
flip tables. Mismatches against the later rulings, all pending
defect-fix registration:

- FAIL (R-14): `prod-mobile` is still a registry entry with
  `bodyStatus: missing` (manifest/icons.json:169 and entry at
  :2867) and is absent from `refusedKeys`. R-14 rules it a refused
  alias (replacement prod-phone) and counts become 171 keys /
  179 entries. Owner: seats 97-98 (registry tool + data regen).
- FAIL (R-15): icon key `undo` is not in the registry at all.
  Both authored bodies are byte-identical
  (components/toast-stack.js:60 and components/empty-state.js:179)
  and both flip in RTL in situ (toast-stack.js:178, :621-622;
  empty-state.js:190, :247, :569), so in-component behaviour is
  correct; registration with the RTL flip flag is missing.
  Owner: seats 97-98.
- FAIL (R-16/R-18): `cash-note`, `coins`, `receipt`,
  `refund-arrow`, and `calculator` are not in the registry,
  although bodies exist in components (payment-picker.js:171-175,
  delivery-options.js:145, order-lookup.js:152,
  order-timeline.js:259, :267). R-16 rules them canonical;
  R-18 rules `refund-arrow` keep (does not flip). Owner: 97-98.
- FAIL (R-17): `empty-cart` registry entry still records
  `rtl: keep` with a note citing reconciliation (manifest/
  icons.json:2451-2465; same in showcase/data/icons.json:2031).
  R-17 corrects it to flip. In-component behaviour is already
  correct: cart-drawer.js:487 flips `.scene`, empty-state.js:498
  wraps the cart scene in `<g class="flip">` with :223 flipping
  it. Only the registry/showcase data is stale, so the showcase
  foundations-icons page (which renders flip from entry data,
  showcase/pages/foundations-icons.js:267, :286) understates it.
  Owner: seats 97-98.

In-component flip application: 26 `scaleX(-1)` rules in components,
11 in showcase. Every component-local flip set was checked against
the registry: breadcrumb-trail.js:66 (chevron-right, list),
category-menu.js:137 (chevron-right), category-rail.js:30
(chevron-left/right), market-footer.js:127 (chevron-right,
external, chat), market-header.js:118 and mobile-bottom-nav.js:89
(cart, cart-fill), order-timeline.js:278 (truck, return-arrow,
external - refund-arrow correctly absent, per R-18),
pagination-bar.js:94, product-card.js:78 (cart, truck),
review-card.js:83 (flag, tag), seller-card.js:75 (chat,
chevron-right), sort-select.js:101 (sort), sticky-buy-bar.js:166
(cart), search-bar.js:92 (chevron-right), plus single-key flips
for truck in cart-drawer.js:112, cart-line-item.js:354,
price-summary.js:154, address-form.js:94, delivery-options.js:148;
flag in qa-item.js:78; arrow-right/tag in promo-banner.js:265.
All of these are registry flip keys: no non-directional icon was
found flipping, with one exception:

- FAIL (R-18): components/payment-picker.js:183 assigns the flip
  class to `refund-arrow` (`k === "refund-arrow" ? "fl"`), and
  payment-picker.js:325 flips `.fl` under `:dir(rtl)`. R-18 rules
  refund-arrow keeps. order-timeline.js already keeps it.
  Owner: seats 97-98 (one-line class change in payment-picker).

Components with no `:dir(rtl)` rule at all (12 redesigned):
checkout-section, coupon-box, error-summary, flash-sale-countdown,
order-lookup, otp-input, phone-field, price-tag, quantity-stepper,
results-toolbar, stock-status, variant-picker. Static check found
no directional icon, translateX, or physical property in them that
needs mirroring (their chevrons are chevron-down/up, which keep);
flash-sale-countdown is the exception in section 2. Their layout
mirroring rests on logical properties (section 3), unverified at
runtime.

## 2. Direction-sign shimmer, translate, and animation

49 `@keyframes` rules in components + showcase. Directional ones
were checked for sign handling:

- PASS: shimmer sweeps use a `--_dir` sign variable set to -1
  under `:host(:dir(rtl))` in category-rail.js:243-245,
  mobile-bottom-nav.js:282-284, market-footer.js:441-443,
  delivery-options.js:277-286, payment-picker.js:316-325,
  seller-card.js:353-361, category-menu.js:430-432; cart-drawer
  slide uses `translateX(calc(var(--_dir)*100%))`
  (cart-drawer.js:441, :455, :462) and its drag sign at :426;
  toast-stack.js:676 multiplies swipe offset by direction;
  filter-panel.js:490 thumb translate is `--_dir`-signed
  (filter-panel.js:393, :398); skeleton-card.js:93-96 has a
  dedicated reversed RTL sheen keyframe and gradient angle;
  showcase/pages/home.js:105, :123-124 arrow nudge is signed.
- FAIL: components/flash-sale-countdown.js:220-221 shimmer uses
  `var(--_dir)`, and :179 sets `--_dir:1`, but the file has no
  `:dir(rtl)` rule setting `--_dir:-1`. The sweep therefore runs
  LTR in RTL test mode. Owner: seats 97-98.
- FAIL: components/promo-banner.js:422-423 same defect: `--_dir:1`
  at :361, flip rules at :459-460 use `:host-context([dir="rtl"])`
  for icons/art but never set `--_dir:-1`, so the shimmer sweep
  does not reverse. Owner: seats 97-98.
- PARTIAL: showcase/pages/foundations-type.js:259-298 motion
  specimens use unsigned translateX values (slide, knob, sweep,
  switch). These are labelled motion specimens, not product UI;
  in RTL test mode they demonstrate LTR motion only. Cosmetic;
  owner discretion for seats 97-98.
- PASS: remaining keyframes are rotate (spinners), translateY,
  scale, or opacity only - direction-neutral. Gradient fades are
  RTL-paired where directional: category-rail.js:225-230,
  review-card.js:406-407, filter-chips.js:244-248. The 90deg
  shimmer gradients are symmetric (transparent-surface-transparent)
  and need no pairing. No `background-position` animation found.

## 3. Logical properties census

Counts from grep over CSS text (components; showcase + index.html):

| Measure | Components (42) | Showcase + index |
| --- | ---: | ---: |
| Logical properties (margin/padding/inset/border-inline/block, text-align start/end) | 690 | 401 |
| Physical margin/padding/border-left/right, text-align left/right | 0 | 0 |
| Physical `left:`/`right:` positioning | 3, all in blocked image-gallery.js:124, :126 | 0 |
| `unicode-bidi: isolate` | 48 | 20 |
| `<bdi>` elements | 108 | 29 |
| `dir="ltr"` islands | 10 | 158 |
| `direction: ltr` | 12 | 2 |

Verdict: PASS for the 41 redesigned components. The only physical
positioning in the tree is in BLOCKED image-gallery.js (nav prev/
next and counter badge), excluded from pass verdicts. Apparent
hits in category-rail.js:530, :544 are `scrollTo`/`scrollBy` left
offsets with explicit RTL sign correction - intentional and
correct statically. category-menu.js:283-284 pairs
`transform-origin: top left` with an RTL `top right` override -
intentional. Amount spans carry `direction:ltr` +
`unicode-bidi:isolate` where the numerals spec section 4 requires
it (e.g. price-tag.js:125, cart-drawer.js:488,
product-card.js:243); OTP boxes (otp-input.js:491), phone shell
(phone-field.js:350, :884), coupon input (coupon-box.js:184),
price inputs (filter-panel.js:1056), postal code
(address-form.js:398), and order/phone shells
(order-lookup.js:488, :498) are `dir="ltr"` islands as specified.

## 4. Numeral classes M / P / C in situ

Class law (spec sections 3 and 5): M money/figures Latin by
default, P prose follows language, C codes always Latin; explicit
`numerals="latn|beng"` flips M and P, never C. The replicated
`bzSys` implements exactly this. Every component that renders
numbers was sampled; violations found:

- FAIL: components/mobile-bottom-nav.js:482 resolves the badge
  count with class P. Badge counts are class M (spec 5.2), so
  under Default + Bangla the badge renders Bengali digits where
  Latin is specified. Owner: seats 97-98.
- FAIL: components/pagination-bar.js:559 resolves all pagination
  figures with class P. Page numbers and range figures are
  class M (spec 5.2). Owner: seats 97-98.
- FAIL: components/market-header.js:692-695 `_num` resolves with
  class P and feeds the cart/wishlist/notification badge phrases
  (:1012). The badge accessible name must match the badge surface
  class M (spec 5.2 edge case), not P. Owner: seats 97-98.
- FAIL: components/seller-card.js:495-497 `sys()` is a class P
  default applied to every number, including seller metric
  percents (:677-683), rating numeral and count (:1123-1129),
  and the chat badge (:1050), all class M in spec 5.2. (Tenure
  and follower prose counts at :792-797, :1137 are P and correct
  under the same helper; the fix is a class parameter, not a
  blanket change.) Owner: seats 97-98.
- FAIL: components/order-timeline.js:589-590 `#money` and
  `#moneyAria` hardcode `"latn"`, so explicit `numerals="beng"`
  never flips its money (class M must flip under explicit
  choice). Owner: seats 97-98.
- FAIL: components/product-card.js:621 visible percent chip
  hardcodes `bzDig(d.percent, "latn")` while its accessible name
  at :619 uses the resolved M system; under `numerals="beng"`
  visible and spoken digits disagree. Owner: seats 97-98.
- PARTIAL: components/category-menu.js:679-683 comment says
  counts are class C, but the code implements class M behaviour
  (Latin default, Bengali under explicit choice). Behaviour is
  defensible for menu counts; the comment misstates the class
  and would mislead a future editor into freezing Latin.
  Owner: seats 97-98 (comment correction).
- PASS: class C surfaces stay Latin - OTP (otp-input.js, digits
  never re-digitised; only attempt prose counts use P at :401),
  phone (phone-field.js, address-form.js:198, :345), coupon code
  input (coupon-box.js:184), order/tracking IDs
  (order-lookup.js, order-timeline.js:471), postal code
  (address-form.js:398). No code path was found converting a
  class C sequence to Bengali digits.
- PASS: money surfaces resolving class M correctly include
  price-tag.js (`_sys` M, date P at :333), product-card.js:380,
  cart-line-item, coupon-box, delivery-options and payment-picker
  (class-parameterised `_sys(cls)`), price-summary.js:379 (Latin
  default, Bengali explicit = M behaviour), quantity-stepper
  (M, with spec citation), rating-stars (M tabular / P prose
  split), stock-status (M), sticky-buy-bar (M), variant-picker
  (M), flash-sale-countdown (M segments / P absolute time),
  promo-banner (M/P split). Prose counts resolving P include
  review-card, qa-item, search-bar, toast-stack, load-more,
  results-toolbar, sort-select, breadcrumb-trail, empty-state,
  checkout-section, address-form, category-rail.js:347 (Latin
  default for category counts; heading counts are P in spec 5.2,
  so under Default + Bangla these stay Latin where Bengali is
  specified - minor, same family as the badge findings; owner
  seats 97-98 to confirm against the category-rail spec).
- Interaction with seat 95 Bangla findings (not re-litigated):
  where draft Bangla renders (category-rail, shell registry,
  price-summary partial table), class P defaults keyed to
  `locale="bn"` will also flip prose digits to Bengali beside
  unreviewed text. Fixing the Bangla gate and fixing the class
  defaults are independent; neither masks the other.

## 5. Lakh vectors and money formatting

- PASS: `bzGroup` in the canonical snippet groups last-three then
  twos without limit: 999, 1,000, 99,999, 1,00,000, 1,24,999,
  12,34,567, 1,00,00,000 all follow from the algorithm, and the
  numerals tool ran 149/149 vectors and 141/141 invariants
  (section 9). No `Intl.NumberFormat`, `toLocaleString`, or
  `en-BD`/`en-IN` grouping exists in components or showcase
  (grep: zero hits outside a showcase doc sentence stating the
  ban). No compact money form found.
- PASS: `bzMoney` takes integer poisha, whole taka shows no
  decimals, non-zero poisha shows exactly two, column-decimals
  flag forces two; taka glyph is a separate span/prefix with no
  space (grep for glyph-plus-space in components: zero hits).
  `bzPct` floors via BigInt division and caps at 99.
- PARTIAL: showcase/toggles.js:572-588 `groupLakh` is a second,
  showcase-local grouping formatter (the numerals tool deviation
  "showcase: no bz-num/bz-date carrier" covers this). It groups
  correctly for ordinary values but renders negative sign as
  hyphen-minus (spec: U+2212 in rendered output) and breaks on
  exponent-notation magnitudes. Showcase chrome only; owner
  seats 97-98 if the amount explorer is to carry the copied
  snippet per spec section 8.
- PARTIAL: showcase/pages/pattern-order-tracking.js:295-297 has
  a third local money formatter (`groupLakh` + taka prefix).
  Same deviation family; demo data only, Latin only, so it also
  ignores the numerals toggle. Owner: seats 97-98.

## 6. Digit folding

- PASS: 44 fold regexes audited by the tool: 41 exact, 3 partial,
  0 wrong/invalid. Every component carrier uses the R-10
  canonical escaped form
  `[\u09E6-\u09EF\u0660-\u0669\u06F0-\u06F9\uFF10-\uFF19]`
  byte-identically (hash evidence in section 8). The historical
  invalid fullwidth range (ending U+09EF, R-04) is gone; grep
  found no other invalid range.
- PARTIAL (tool deviations, owning seat decides):
  showcase/pages/component-detail-controls.js:71 `foldDigits`
  misses Extended Arabic-Indic U+06F0-U+06F9;
  showcase/pages/search.js:52-53 fold only Bengali and only
  fullwidth respectively. Search normalisation is the sanctioned
  partial case (spec 7.1); a digit field must fold all four
  (spec 7.2). If component-detail-controls feeds a digit field,
  it is a defect. Owner: seats 97-98 to classify and fix.

## 7. Showcase RTL test mode and toggles

- PASS: five axes (theme, language, numerals, direction, motion)
  in showcase/toggles.js:128; direction labelled "Direction (RTL
  test)" with status text stating it is not an Arabic or Urdu
  translation (:465-475); RTL strip rendered by shell
  (showcase/shell.js:681, toggles.js:1195-1219) with exit button;
  document title gains the "(RTL test)" suffix
  (toggles.js:718-724, shell.js:554); pre-paint script inlined in
  index.html:12 so RTL does not flash LTR.
- PASS: numerals Default/Latin/Bengali; Default is absence in URL,
  storage, and mount attribute (toggles.js:706-708); class C
  always Latin in `numeralSystemFor` (:592-600) and
  `resolvePreferences` (:664-671); status and announce strings
  state codes stay Latin (:456-463, :495-499), matching spec
  section 5.1 wording. Bengali numerals + RTL together: axes are
  independent in resolution and stamping (:638-715), so the
  combination is reachable via URL (`numerals=beng` + `dir=rtl`,
  showcase/routes.json:106-122) and storage; runtime rendering
  of the combination is unverified.
- PASS: URL handling - hash query keys theme/lang/numerals/dir/
  motion with allowlisted values, invalid values stripped,
  malformed hash falls back safely (toggles.js:638-656 and
  pre-paint :731 onward); routes.json documents the same keys.
- PARTIAL: toggles.js Bangla strings for the panel (including RTL
  strip and numerals status) are draft catalog entries; whether
  they render only under the labelled-fallback rule is seat 95
  territory and was not re-audited here beyond noting the
  interaction in section 4.

## 8. Carriers, hashes, and dates

- PASS: bz-num v1 carriers 40, match 40, drift 0, unclosed 0.
  Canonical: 44 lines, 1735 bytes, sha256
  3ec5fc3f1f113ca1aed0ea2cdeea2424440e8c7a34f02d892b30968050175daf
  (manifest/numerals.json). Non-carriers: BLOCKED
  image-gallery.js, and skeleton-card.js (renders no number;
  spec decides - named, not passed silently).
- PASS: bz-date v1 carriers 3 (flash-sale-countdown,
  promo-banner, market-footer), match 3, drift 0. Canonical:
  33 lines, 2657 bytes, sha256
  2189430fd2d63721244128a5edb739f766df494c2719002e038214dd5622753e.
  `bzCivil` extracts Asia/Dhaka parts via
  `Intl.DateTimeFormat("en-GB-u-nu-latn", {timeZone:"Asia/Dhaka"})`
  and never renders an Intl string directly.
- PARTIAL: only 3 of 41 components carry bz-date; 27
  `DateTimeFormat` call sites exist across components/showcase,
  most hand-rolled per component. All but the ones below pin
  `timeZone: "Asia/Dhaka"` (verified by reading each options
  object). The replication discipline that holds for bz-num does
  not hold for dates; drift risk is real but no wrong output was
  proven statically.
- FAIL: components/search-bar.js:870-883 provenance time uses
  `Intl.RelativeTimeFormat("bn-BD")` / `DateTimeFormat` with
  `dateStyle:"medium"` and no `timeZone`, rendering the Intl
  string directly. Three breaches in one path: absolute dates
  must render in Asia/Dhaka; Intl must never produce a rendered
  string (spec preamble); and `bn-BD` Intl output is unreviewed
  Bangla rendering as final while `BN_REVIEWED=false`
  (search-bar.js:152). Owner: seats 97-98.
- PARTIAL: components/qa-item.js:431 accepts a host `timezone`
  attribute overriding Asia/Dhaka for absolute dates. Spec fixes
  Asia/Dhaka; if the qa-item component spec sanctions the
  override, record it, else remove. Owner: seats 97-98.
- PASS: review-card.js:612 and qa-item.js:433-436 format with
  en-GB + Asia/Dhaka then re-digitise via `bzDig` with the P
  system; price-tag.js:327-334 extracts Dhaka parts and renders
  day/month/year with P digits. Year figures are never grouped.

## 9. Check-tool evidence (authoring evidence, runtime unverified)

- `node tools/icon-registry.mjs --check`: exit 0. Output:
  "icon-registry: check ok (172 keys / 180 entries, 175 bodies
  hashed, 5 missing, 23 flip entries (19 keys), hashes recompute,
  no drift)". Note this passes because the registry is internally
  consistent; it does not yet encode R-14 to R-18 (section 1).
- `node tools/numerals-check.mjs --check`: exit 1, one gate
  failure: "manifest/numerals.json stale; regenerate with node
  tools/numerals-check.mjs". The underlying scan is clean:
  61 files (42 components, 19 showcase), bz-num carriers 40/40
  match, bz-date 3/3 match, fold regexes 44 (41 exact, 3 partial,
  0 wrong), banned formatters 0, vectors 149/149, invariants
  141/141. Staleness is line-number drift in recorded deviations
  (e.g. component-detail-controls fold at line 71, manifest says
  70). Regeneration is a defect-fix/coordinator action; this seat
  did not regenerate. Owner: seats 97-98 or coordinator regen.

## 10. Prioritised findings for defect-fix seats 97-98

1. payment-picker.js:183 flips refund-arrow; R-18 says keep.
2. Registry: remove prod-mobile + add refusedKeys entry (R-14,
   counts 171/179); register undo with flip (R-15); register
   cash-note, coins, receipt, refund-arrow (keep), calculator
   (R-16/R-18); empty-cart keep to flip (R-17) in
   manifest/icons.json source data and showcase/data/icons.json.
3. search-bar.js:870-883 Intl rendered string, missing
   Asia/Dhaka, unreviewed bn-BD output.
4. Class M resolved as P: mobile-bottom-nav.js:482,
   pagination-bar.js:559, market-header.js:692-695,
   seller-card.js:495-497 (metric/rating/badge surfaces).
5. Explicit Bengali ignored: order-timeline.js:589-590 money
   hardcoded Latin; product-card.js:621 percent chip hardcoded
   Latin against its own accessible name.
6. Shimmer sign: flash-sale-countdown.js:179/220 and
   promo-banner.js:361/422 never set `--_dir:-1` under RTL.
7. Regenerate manifest/numerals.json (stale line numbers only).
8. Classify showcase partial folds (component-detail-controls
   .js:71, search.js:52-53) against spec 7.1/7.2; fix if digit
   fields. Showcase second/third formatters (toggles.js:572,
   pattern-order-tracking.js:295) vs spec section 8 snippet.
9. Minor: category-menu.js:680 class comment; category-rail
   .js:347 count class vs spec 5.2; qa-item.js:431 timezone
   override vs fixed Asia/Dhaka; foundations-type.js motion
   specimens unsigned in RTL.

## 11. Honest limits

Static reading only. Not verified: actual RTL layout mirroring,
scroll behaviour in RTL (category-rail sign logic read, not run),
bidi rendering of amounts beside Bangla text, screen-reader
output, showcase toggle interaction in a browser, CI verdicts,
and every component's full number surface (sampling was complete
for class resolution helpers and flip sets, targeted for
individual render sites). image-gallery.js is BLOCKED (seat 11)
and excluded from all pass verdicts. Bangla wording quality and
design quality are not claimed; both remain the user's verdict.
