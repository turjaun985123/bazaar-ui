# BazaarUI honesty audit B — disclosure, counts, gating, defaults

Applier seat 92 of 100, Phase 3 verification. Static audit only: no local
build, test, server or browser was run. The only executions were
`node tools/<tool>.mjs --check` for manifest-check, event-check,
icon-registry, token-audit and numerals-check, as permitted. No file other
than this one was edited.

Scope read: `index.html`, `showcase/shell.js`, `showcase/registry.js`,
`showcase/toggles.js`, `showcase/demo.js`, every module in
`showcase/pages/`, `showcase/routes.json`, `showcase/data/demo.json`,
`showcase/data/search-index.json`, `manifest/index.json`,
`manifest/proposed.json`, all 41 files in `manifest/components/`, the 41
redesigned component files (image-gallery excluded, see below), `README.md`,
`docs/privacy.md`, `docs/redesign/apply-rulings.md` (R-01 to R-20), the
demo-data and honesty-copy design specs, `tools/validate.mjs` and the CI
workflow. Line references are to the tree as read on 2026-12-25; parallel
seats were still landing, so a line may have moved by integration time.

Blocked seats 11, 46, 68 and 71 are named, not passed. Concretely in this
slice: seat 11 (`bz-image-gallery`) has no manifest, is not registered, and
is excluded from every count and defaults verdict below; its detail route
renders a blocked state (`showcase/pages/component-detail.js:964-967`),
which is the honest presentation and is not counted as a pass for the
component itself.

## Headline verdict

The component-level honesty machinery is strong and mostly structural:
sponsored, trust, flash, promo, reference-percent, stock-freshness and
rating-denominator gating are enforced in component code, not in copy, and
the no-fabricated-defaults law holds across the 41 redesigned components
with only spec'd exceptions named in section 4. The showcase layer is
weaker than the components it documents. Four findings are release-blocking
in honesty terms, because each makes a visible claim the tree does not
support:

1. **The components index does not exist.** `showcase/routes.json` routes
   `#/components` to `showcase/pages/components.js`; that file is absent,
   so the shell renders its "not available yet" view
   (`showcase/shell.js:599-602`). Every proposed-component link in search
   (`#/components?q=bz-...`, all 29), the home family cards, the shell nav
   and the detail-page related cards land on that missing page. Proposed
   presentation therefore cannot be verified on its primary surface, and
   the route manifest's 60 concrete routes include one route with no page.
2. **README counts and privacy wording are stale or absent.** `README.md:73`
   claims "32 components in five groups"; the tree has 42 component files,
   41 manifests, 41 registered components and 9 groups. The README has no
   privacy section at all, so the exact wording mandated by
   `docs/privacy.md` appears nowhere it is required to appear (section 7).
3. **The results pattern deadline is wall-clock evergreen and contradicts
   its own caption.** `showcase/pages/pattern-results.js:206,600-601`
   computes the promo `ends-at` from `Date.now()` plus half the campaign
   duration, so every reload mints a fresh deadline, while the caption
   beside it (`campaign.caption` from demo.json) states a fixed simulated
   deadline of 24 December 2026, 17:40 Asia/Dhaka. The slotted countdown
   carries the dataset `ends-at`, which no longer equals the banner
   `ends-at`, so `bz-promo-banner` hides the countdown as mismatched
   (`components/promo-banner.js` `_checkCountdown`). The demo therefore
   shows an evergreen banner and no countdown, under a caption describing
   the opposite.
4. **Detail-page flash/promo presets carry a false caption and a static
   wall-clock deadline.** The manifest simulated captions for
   `flash-sale-countdown` and `promo-banner` state "showcase computes a
   real future instant at serve time"; no detail code rewrites `ends-at`
   or supplies `server-now`. The example instant is a typed
   `2027-01-01T00:00:00+06:00`, judged against the visitor's clock, with no
   demo-clock disclosure on the detail page. After that date the "live"
   preset renders ended.

Everything else below is either a pass with evidence or a named,
non-blocking gap. Nothing in this report is a runtime verdict: rendering,
timing and interaction behaviour remain for CI browser-check.

## 1. Demo-data disclosure inventory

Reference: `docs/redesign/design/showcase-demo-data.md` section 8.2
placement matrix. Canonical strings live in `showcase/demo.js:15-24`
(`DISCLOSURE`) and are duplicated in `showcase/data/demo.json`
`disclosure`. Only four pattern pages import `DISCLOSURE`; home, detail,
foundations and checkout type their own disclosure strings (findings
HB-07, HB-08).

| Surface | Required | Found | Verdict |
|---|---|---|---|
| Shell chrome and footer (`showcase/shell.js`) | Footer backstop "Demo data on this page is fictional" on every page | Footer renders licence line, nav and build marker only (`shell.js` renderChrome footer). No fictional line, no privacy link | FAIL (backstop absent) |
| Static no-JS fallback (`index.html:83-149`) | Short form beside demo values | Quickstart shows `name="Wireless Earbuds Pro" price-poisha="124900"` with no fictional caption; component list is honest, image-gallery labelled blocked | FAIL (snippet uncaptioned) |
| Home (`showcase/pages/home.js`) | Full form under demo heading plus short form in strip toolbar; snippet caption | Full form at `home.js:298` (typed variant: "sellers below"), short "Fictional demo data" at `home.js:300`, snippet caption at `home.js:280`, toast labelled "(demo)", seller "Demo seller" | PASS, strings typed not imported |
| Components index (`#/components`) | Short form on every live preview plus index footer line | Page module missing; shell missing-view renders | NOT PRESENT (blocking, headline 1) |
| Component detail playground (`component-detail.js:630`) | Short form caption under heading; Simulated plus fixed timing on simulating presets | "Live component. Demo data is fictional." present; simulated presets carry a Simulated chip (`:633`) and caption plus timing/can-fail note (`:613-617`) | PASS for caption; timing absent where `timingMs` is 0 (flash/promo, headline 4) |
| Component detail states (`component-detail.js:661-680`) | Short form in gallery caption; simulated cells labelled; deadline cells show absolute end | Caption present, but only the example state renders live; every other cell states fixture data is not in this build. No simulated chip and no absolute deadline in cells, because no cell renders a deadline | PARTIAL: honest absence, but the caption "Every state in the component specification" overclaims a gallery of placeholders. 41 of 452 manifest presets carry fixture data (one example per component) |
| Component detail code (`component-detail-controls.js:576-585`) | Caption above code block stating values are fictional demo values | Caption says one file, no build step, snippet generated, sensitive values omitted. No fictional-values sentence | FAIL (caption gap) |
| Component detail event log (`component-detail-controls.js:566-570`) | No separate disclosure; Class D redacted | Caption states declared events only, undeclared detail redacted, Class D redacted to length/count | PASS |
| Pattern: results (`pattern-results.js:255-256,271,273,367`) | Full form at top, short form at screenshot-isolable regions, snippet caption | Full form plus demo-clock caption, region aria-label, short form, snippet caption all present | PASS on disclosure; deadline itself fails (headline 3) |
| Pattern: product (`pattern-product.js:316-317,335,410-414,473,821`) | Full form, short form, Illustration chip, snippet caption | Full form plus demo-clock caption, Illustration badge and figcaption, short form, snippet caption | PASS |
| Pattern: cart (`pattern-cart.js:258-259,270,421,428`) | Full form, short form at drawer/summary, simulated checkout labelled | Full form imported from `DISCLOSURE`, visually-hidden fictional note in heading, simulated checkout in assurance list and button label. Code sketch at `:309-322` has no fictional-values caption and types totals (HB-05) | PASS except code caption |
| Pattern: checkout (`pattern-checkout.js:228-246,372,397,737,924`) | Full form, short form at summary, simulated order labelled, snippet caption | Full-form variant typed inline, region aria-label, "Fictional demo data" in progress line, simulated order stated with no order number, snippet caption present. No demo-clock caption anywhere on the page | PASS except demo-now (section 2) |
| Pattern: order tracking (`pattern-order-tracking.js:463,485,490,575,803,871`) | Full form, short form, demo clock, snippet caption | Full form and demo-clock caption loaded from `demo.js` with typed fallback strings (`:416-417`), fictional order markers, disclosed fictional credential pair, snippet caption | PASS |
| Foundations index and patterns index (shell-rendered, `shell.js` indexFallback) | No demo data, no disclosure needed | Link lists only | PASS |
| Foundations: colour (`foundations-colour.js:493,520`) | Short form wherever a specimen shows price, rating or seller value | A typed "4.6 rating numeral beside stars" chip and was-price specimens render with no fictional/demo label in the section | FAIL (minor: specimen value unlabelled) |
| Foundations: typography/tokens/motion/accessibility (`foundations-type.js:434,468,473`) | Short form for price specimens | "Demo amounts." and "Demo amounts, fictional." captions present; type specimens labelled draft Bangla | PASS |
| Foundations: icons (`foundations-icons.js:33`) | Illustration disclosure for product art | Product-art group text states illustration, never photography, disclosure beside product name. Individual art cells carry key names, not an Illustration chip | PARTIAL |
| Foundations: localisation (`foundations-localisation.js:175,356,376,486`) | Short form on demo specimens | "Fictional demo data" chips on specimens; simulated page language labelled | PASS |
| Foundations: honesty (`foundations-honesty.js:124,141,263,292,300-334`) | Short form on its own demos | Sponsored specimen labelled "Demo Sponsor (fictional)", trust specimen chip, disclosure-forms table quotes the three forms correctly | PASS, except trust specimen states no actual limit/remedy/expiry values (HB-09) |
| Search page and overlay (`search.js:1006-1008`) | No demo data; query-in-address warning | Warning present on the page; overlay has no equivalent line (overlay query is session-only and not in the address, so this is consistent) | PASS |
| README | Fictional labelling for demo values; exact privacy wording | Quickstart values uncaptioned; count stale; no privacy section | FAIL (headline 2) |

Inline markers inside the dataset itself are good: all 8 sellers carry
"(Demo)", orders are `DEMO-2401` to `DEMO-2406`, vouchers are `DEMO200`
and kin, buyer email is on a `.invalid` domain, phone numbers are masked
shapes, addresses carry "(Demo)" markers and `demoAddress: true`. One
dataset defect: `demo-p20` is flagged `sponsored: true` with no sponsor
field; no consumer reads that flag (the results pattern invents its own
sponsored picks, section 5), so the flag is dead data that would suppress
the card whole if a consumer honoured it, since `bz-product-card` requires
`sponsor-name`.

Screenshot/social-preview disclosure (demo-data spec A11) could not be
verified statically; no social-preview asset was found in the tree. Named
as unverified, not passed.

## 2. Demo-now disclosure

Dataset: `demo.json` `meta.demoNow` is `2026-12-24T12:00:00+06:00`,
`showcase/demo.js` refuses to load data whose demoNow differs from the
disclosed constant (`demo.js:46-48`), and `createDemoClock` derives demo
time from a monotonic session clock, never the wall clock (`demo.js:106-122`).
That mechanism is sound. Its disclosure and use are uneven:

- Stated to the visitor on: results pattern, product pattern, order
  tracking pattern (demo-clock caption). Not stated on: home, component
  detail, cart pattern, checkout pattern, foundations honesty (which says
  "one stated demo instant", `foundations-honesty.js:301`, without stating
  it; the demo-data spec section 9.1 requires the honesty page to state
  the demo-now date), shell, search.
- Time-dependent demos that bypass the demo clock: results promo banner
  (headline 3, wall-clock evergreen); detail flash/promo presets
  (headline 4, static 2027 instant, no `server-now`); home stock specimen
  types the demo instant twice as literals (`home.js` mountPrice,
  `checked-at` and `server-now` both `2026-12-24T12:00:00+06:00`) instead
  of importing `DEMO_NOW_ISO` — correct today, drift-prone, and undisclosed
  as a demo clock to the visitor.
- Components that read the wall clock by design (`bz-promo-banner` expiry,
  `bz-flash-sale-countdown` offset from `server-now`, seller-card age when
  `asOf` absent) are host components; the honesty obligation is on the
  showcase to feed them demo time. Where the showcase feeds wall-clock or
  static instants, the component faithfully renders a dishonest demo.

Verdict: demo-now mechanism PASS, disclosure PARTIAL, two surfaces FAIL.

## 3. Count generation audit

Generated correctly (computed from data at render, omission stated on
failure): home component/family counts from the registry
(`home.js:399-408`), home pattern cards from `routes.json` with the
section hidden if the fetch fails (`home.js:420-439`), shell nav count
from `COMPONENTS.length`, detail fact counts and API counts from the
manifest (`component-detail.js:363-368`,
`component-detail-controls.js:338,567,768`), foundations-honesty route and
proposed counts from `routes.json` with typed fallback explicitly refused
(`foundations-honesty.js:444-470`), colour token/pair counts from
`tokens.json`, icon key/entry/flip counts from `icons.json`, localisation
reviewed/unreviewed counts from its string table, search result and corpus
counts from the index entries, pattern scenario/component counts from
their own arrays, results facet/category/result counts computed from the
demo catalogue, cart parcel/item counts derived from demo data.

Snapshot counts inside data files currently agree with their arrays:
`routes.json` counts (60 routes, 42 detail, 8 foundations, 5 patterns, 29
proposed, 1 withheld) match `routes[]`; `search-index.json` corpus (297
entries; 71 component, 5 pattern, 8 foundation, 172 icon, 41 token; 42
shipped, 29 proposed) matches `entries[]`; `manifest/index.json` counts
(42 shipped, 29 proposed, 71 total, 1 missing manifest) match its entries.
Gating is uneven: browser-check asserts only
`routes.json counts.concreteRoutes` against `routes[]`
(`tools/browser-check.mjs:252-255`); manifest-check regenerates
`manifest/index.json` and reports drift; nothing in CI recomputes the
search-index corpus snapshot or the remaining `routes.json` count fields,
and `validate.mjs` copy-scans neither `search-index.json` nor
`icons.json` (excluded at the COPY scope). The honesty page claim that
counts are "generated from manifests, never typed by hand"
(`foundations-honesty.js:178-182`) is therefore true of the pages and
false of the snapshots and of the findings below.

Typed counts and values hunted and named:

- **HB-01 README count.** `README.md:73` "32 components in five groups",
  and the component tables list 32 tags; 10 shipped tags are missing.
  Validator BZV-API-006 checks README tag presence, so this should already
  be red in CI; it is not gated by generation.
- **HB-02 Registry count vs manifest count.** `showcase/registry.js` holds
  41 component rows (image-gallery absent per R-05), so home and shell
  announce 41 components, while `manifest/index.json`, `routes.json` and
  the search index say 42 shipped. Both numbers are generated; they
  disagree because "shipped" includes the blocked component in one source
  and excludes it in the other. No surface explains the difference. The
  honest label is 41 registered plus 1 blocked, stated wherever the count
  renders.
- **HB-03 Checkout pattern typed cart.** `pattern-checkout.js:42-58` does
  not load `demo.json`; it types the canonical cart (parcels, merchandise
  270900, discount 20000, fees, voucher shares 9221/4208/6571) and the
  trust claim (`:397-399`, limit 500000 poisha, valid to 31 December 2027)
  as literals copied from the dataset. Values agree with `demo.json`
  today; nothing checks them tomorrow. The same page types "3 parcels"
  and "3 parcels, 4 items" in four places (`:168,172,181,480,620`)
  instead of deriving from `PARCELS`.
- **HB-04 Home typed demo values.** `home.js` `DEMO` constants (unit
  124900, reference 199900, delivery 6000) duplicate demo-p01 and the
  canonical delivery fee; the quickstart fallback snippet types the same
  price. Disclosed as fictional, but not generated from the dataset, so
  home can drift from the one fictional world the honesty page claims
  every surface draws from.
- **HB-05 Cart code sketch typed totals.** `pattern-cart.js:311-322` types
  `total-poisha="276900"`, `pay-now-poisha="26000"`,
  `due-on-delivery-poisha="250900"` and `quantity-max="42"` (a max the
  demo data does not state) in the code sketch, with no fictional caption.
- **HB-06 Event-log caps typed in copy.** "Latest 50 entries" is typed in
  checkout, product, order-tracking and results patterns and in
  detail-controls ("Showing latest 50 events"). The cap is implemented as
  a literal 50 in each host; copy and code agree today, by duplication.
- **HB-07 Disclosure strings typed per page.** Home, detail, checkout and
  order-tracking type disclosure variants instead of importing
  `DISCLOSURE` from `demo.js`; wording already diverges ("sellers below",
  "orders, and people are invented"). One fictional world, four disclosure
  texts.
- **HB-08 Foundations type tables typed.** `foundations-type.js` carries
  canonical literals in local tables because the shared foundation
  manifest does not exist (stated in its header). Counts are computed from
  those tables, so the page is internally generated but not
  manifest-generated; a token change in `manifest/tokens.json` will not
  move this page. The colour page, by contrast, fetches `tokens.json`.
- **HB-09 Honesty trust specimen values absent.** `claimDemo()`
  (`foundations-honesty.js:139-141`) renders "up to the stated limit, with
  the stated remedy, until the stated expiry" — no limit, remedy or expiry
  is stated. The specimen demonstrating claim gating would itself fail
  the gate it demonstrates.
- **HB-10 Search index is authored, not generated.** Its description says
  "Authored from" routes, manifests, icons and tokens; no tool regenerates
  it and no CI check diffs it. Counts inside it are snapshots (above).
  Icon entries (172 keys) currently match the icon registry check output
  (172 keys, 180 entries), but that agreement is not enforced for the
  search index.
- **HB-11 Version typed.** `showcase/registry.js` `VERSION = '0.1.0'` and
  `package.json` are separate typed copies; the shell build marker renders
  the registry copy. No generation ties them.
- **HB-12 Detail preset/state counts vs fixture reality.** Counts are
  generated from the manifest, but 411 of 452 presets and all but one
  state per component have no fixture; the generated count therefore
  describes the specification, not the build, and only the per-cell note
  says so.

CI gating that does exist and is named: `tools/validate.mjs` (BZV-COPY-001
to 006 and COPY-RECORD banned/conditional copy, BZV-API-007 defaults,
BZV-EXT external-resource bans), `tools/manifest-check.mjs --check`
(catalogue, proposed set, index drift), `tools/event-check.mjs --check`,
`tools/icon-registry.mjs --check`, `tools/token-audit.mjs --check`,
`tools/numerals-check.mjs --check`, and browser-check route derivation.
Run during this audit: manifest-check reported 42 files, 41 authored, 29
proposed, 1 drift finding (missing image-gallery manifest, the blocked
seat); icon-registry check was clean (172 keys, 180 entries, 5 missing
bodies); event-check, token-audit and numerals-check each reported drift
findings owned by parallel seats (legacy `bz-image-change`, unregistered
payment/undo icon keys per R-15/R-16, stale numerals manifest). Those are
named here, not passed, and are outside this slice. No validator rule
checks disclosure placement, typed counts in showcase copy, demo-clock
use, or the claim register; the honesty page itself states the register
has no validator rule yet (`foundations-honesty.js:199-202`), which is the
correct honest limit and should stay until a rule exists.

## 4. No-fabricated-defaults audit, 41 components

Method: manifest `default` declarations across all 41 manifests (3,954
attribute/property entries: 2,813 kind `none`, 851 `mechanical`, 260
`presentational`, 16 `policy`, 14 `catalog`; no `data` kind exists), plus
code inspection of every component class for absent-data, empty-array,
selection, quantity, pending-fee and total handling, plus a hunt for
numeric fallbacks (`|| 0`, `?? 0`, `|| 1`, first-option selection).
Policy defaults are the only judgement calls and each carries a rationale:
address-form mode `create` and masking `masked`, coupon-box auto-apply
`suggest-only`, low-stock thresholds (policy 5, derives a label from an
exact count, asserts no stock fact). Presentational defaults are heading
levels, density, skeleton counts and label templates. BZV-API-007 gates
manifest money/count defaults and direct `getAttribute` numeric fallbacks,
with two weaknesses named at the end of this section.

| Class (components) | Absent data | Empty array | Selection | Quantity / money | Verdict |
|---|---|---|---|---|---|
| Navigation (market-header, category-menu, category-rail, breadcrumb-trail, mobile-bottom-nav, market-footer) | Absent items render empty state (menu, rail) or nothing (breadcrumb); absent counts show no number; footer absent identity/claims render nothing | Honoured as empty; category-menu/rail treat absent and empty identically, which is their spec'd empty state, not an unavailable claim | No default selection; rail invents no All item; breadcrumb marks the last crumb current when none is marked (structural inference, `breadcrumb-trail.js` `_parse`; single crumb explicitly marked off is honoured) | Badge counts absent claim neither badge nor zero (toolbar rule, same grammar in header/nav) | PASS with breadcrumb inference named |
| Discovery (search-bar, filter-panel, filter-chips, sort-select, results-toolbar, pagination-bar, load-more, flash-sale-countdown, promo-banner) | Absent facets render empty state; absent sort options unavailable; absent count pending/unavailable, never derived from rendered items; absent page/totals render nothing; absent deadline renders no countdown | Empty facets/chips honoured; chips render applied state only | Sort value absent or invalid renders error, never first option or legacy relevance default (`sort-select.js:18-24`); roving tabindex may rest on first option in variant/delivery/payment without selecting it (aria-checked stays false) | Load-more unknown total renders no fraction or end total; pagination range exact or absent, out-of-range never clamped | PASS |
| Product (product-card, price-tag, rating-stars, stock-status, variant-picker, quantity-stepper, seller-card, review-card, qa-item, sticky-buy-bar) | Absent price pending/unavailable; absent rating "No ratings yet" vs malformed "Rating unavailable" distinguished; absent stock unknown; absent seller metrics omitted or labelled unavailable | Empty distribution (all-zero) renders no-ratings-yet, distinct from absent distribution (unavailable) | Variant value null is incomplete readiness, never a default option (`variant-picker.js:471-485`) | Quantity absent value or min renders unavailable with no number, never 1 (`quantity-stepper.js:345-353`); absent max renders no cap; step default 1 is mechanical. Price percent only from lowest-30d (section 5) | PASS |
| Cart (cart-line-item, cart-drawer, coupon-box, price-summary) | Absent money unavailable, never zero or Free; absent total unavailable; reconciliation mismatch suppresses all figures | `parcels: []` renders empty; all-zero item counts render empty. Cart-drawer also renders empty when parcels absent, no slotted items and item-count absent (`cart-drawer.js:231-232`): absence reads as an empty cart rather than unknown. Named: a host that has not fed data yet shows "empty", mitigated only by the `loading` attribute | Coupon auto-apply defaults to suggest-only (policy, rationale recorded); nothing spends an entitlement without a tap | Pending delivery/fees render named pending words, never Free, never zero, never omitted; incomplete total labelled by exclusions ("Total before delivery", "Known total"), never bare Total (`price-summary.js:49-54,509-515`); drawer checkout label says Subtotal unless total reconciles including delivery | PASS with cart-drawer absence named |
| Checkout (checkout-section, delivery-options, payment-picker) | Absent options/zone unavailable; absent methods empty/pending/unavailable; no default fee, ETA, zone or COD state | Empty options honoured as unavailable/empty per component | No default delivery or payment selection; selected option must match host value and be enabled (`delivery-options.js:816-818`, `payment-picker.js:747-757`) | Pending fee never Free and never zero; Free only with reason in same card; zero payment fee reads "No extra fee", unknown reads pending, never Free or zero taka | PASS |
| Forms (address-form, phone-field, otp-input, error-summary) | Absent lists leave fields unresolved, never invented localities; empty error list renders no summary | Empty list state distinguished from not-loaded (`address-form.js:535-546`); upazila field hides only when a loaded list is empty | No pre-checked consent field exists; mode `create` is a policy default about a new record, not a selection | OTP absent length renders unavailable shape, no invented code length claim beyond host attribute | PASS |
| Orders (order-lookup, order-timeline) | Absent order data renders lookup/empty, never an invented order; absent ETA basis omits ETA rather than estimating | Empty parcels/events render their empty states | No default order or parcel selection | Refund/advance amounts render only from host figures with terms | PASS |
| Feedback (toast-stack, skeleton-card, empty-state) | Absent toast queue renders nothing; skeleton count is a mechanical presentational default (R-16), asserts no data | Empty queue honoured | No selection surface | No money surface | PASS |

Cross-cutting hunts: no `quantity || 1` or absent-quantity-becomes-1
pattern exists; the only `|| 1`-class fallbacks are quantity-stepper step
(mechanical) and rating input roving tabindex. `|| 0` occurrences are
accumulators over present values, validation arithmetic, or the
cart-drawer free-delivery guard (free with a non-zero or reasonless fee
degrades to pending, `cart-drawer.js:226`), not rendered defaults.
Selection-by-first-option does not occur; first-option references are
roving tabindex only.

Validator weaknesses (named, not passed): BZV-API-007 permits a manifest
money/count default of exactly 0 (`Number(value) !== 0` test), so a
zero-filled money default would pass the gate the honesty page cites; it
checks attributes only, not properties; and its code scan matches only a
direct `getAttribute(...) || <digit>` shape, so an indirect numeric
fallback through a helper would not be caught. The components do not
currently exploit any of these, but the gate is narrower than the claim.

## 5. Sponsored and claim gating

| Gate | Evidence | Verdict |
|---|---|---|
| Sponsored label and sponsor name | Product-card: sponsored without sponsor-name renders the whole card unavailable (`product-card.js:382-383`); label renders before title and inside the accessible name (`:545-555`). Promo-banner: sponsored without a clean sponsor name renders empty; sponsored hero/split degrade to slim; always dismissible. Search-bar: sponsored group labelled, never first row, all-sponsored panel suppressed. Foundations specimen demonstrates suppression | PASS |
| Sponsored cap | Results pattern caps at 2 per demo batch of 8 (`pattern-results.js:66,489-493`), positions 2 and 6 of the batch. The spec cap it cites is 4 per batch of 24 and 1 per row; at batch 8 the demo cap is proportionally stricter, but row geometry is not checked, so two sponsored cards can share a visual row at some widths. Picks are arbitrary batch members relabelled sponsored with their seller as sponsor, not the dataset's sponsored product (demo-p20, which has no sponsor name). Fictional disclosure covers the invention; the dataset flag is dead | PARTIAL |
| Sponsored sort removal | Sponsored insertions exist only in relevance order (`pattern-results.js:492`); any explicit sort removes them, toolbar disclosure follows the same condition (`:638`). Sort-select itself renders no sponsored content and its manifest honesty claim states the host removes insertions in the sort-change commit | PASS |
| Sponsored toolbar disclosure | Results-toolbar renders count-plus-scope when both are valid, presence-only wording when either is missing or contradictory; disclosure is never suppressed by bad data (`results-toolbar.js:550-552,680-703`) | PASS |
| Trust claim schema | Market-footer: closed kinds, max 3, duplicate kinds suppressed, guarantor/scope/limit/remedy/policy label and allowlisted href all required, length caps, banned vocabulary, limit must state a bound (deferral limits and "contact us" remedies rejected at runtime, `market-footer.js:485-512`). Seller-card: one claim, same fields and caps, glyph only inside a complete claim (`seller-card.js:576-596,986-989`) | PASS for schema; see expiry |
| Trust expiry | Footer: `validUntil` optional; when asserted, a trusted `asOf` must prove it unexpired or the claim is omitted. Seller-card: no `validUntil`/`asOf` field exists in the claim schema at all, so a seller claim can never expire. The proposed trust-badge spec requires expiry pairing; neither shipped surface requires expiry itself. The honesty page states "Guarantor, scope, limit, remedy and expiry in the same block, or nothing renders" (`foundations-honesty.js` structural gates), which is stronger than the shipped components | PARTIAL: expiry enforced when asserted in footer, absent in seller-card, optional in both. Page claim overstates |
| Trust placement caps | Footer caps at 3 in-component; seller-card at 1. Per-surface caps (buy box, cart, checkout) are host obligations with no component enforcement, as the trust spec itself records. Checkout pattern renders one typed host-note claim with all fields present (HB-03); price-summary assurance is a host slot with the claim-shape requirement stated in the manifest, not validated in code | PARTIAL, host-enforced by design |
| Flash structured claim and deadline | Countdown ticks only from offset-bearing `ends-at`, absolute end shown, moved deadline under one campaign version renders an error state instead of a new countdown, sold-count claims gated on identity. No default heading, price or discount claim | PASS in component; demo feeding fails (headlines 3-4) |
| Promo structured claim | Claim generated from structured fields only: kind, percent/amount exclusivity, cap state (capped requires cap, uncapped forbids it), minimum state, eligibility plus label, scope, code state, stacking, funder, reference basis must be lowest-30d for percent, up-to requires eligible/at-max counts with at-max at least a tenth of eligible, duration time-boxed requires real `ends-at`, ongoing restricted to free-delivery/cashback, terms label and href required, benefit words and numbers banned in host labels (`promo-banner.js:720-830`). Silent claim change under one id/version degrades the banner. Cashback states not-deducted-today; no credit timing/destination field exists (audit gap G11, still open) | PASS with cashback-timing gap named |
| Reference-kind percent gating | Price-tag and product-card: percent and save derive only from `lowest-30d`, floored in integer arithmetic, capped at 99, card chip suppressed below 5; MRP and previous render labelled and unstruck, previous requires a date; absent kind renders no reference (`price-tag.js:438-481`, `product-card.js:398-404,613-621`). Demo helper `referencePercent` in `demo.js` applies the same rule. Home demo correctly declares `reference-kind="lowest-30d"` | PASS |
| Exact stock freshness | Stock-status: exact count only at or below disclosed threshold, freshness ceilings per claim (low 1h fresh / 6h stale, plain 24h/72h, orderable 7d/14d), age judged only against host `server-now`, no client clock, undated or expired count degrades to unknown with count suppressed, stale claims labelled with checked-at (`stock-status.js:47-52,399-405`). Product-card low-stock uses a simpler 1h staleness test and suppresses the low claim when stale or undated-by-omission only if both timestamps present; a card with count and no timestamps still claims low. Named inconsistency between the two surfaces | PASS for stock-status; PARTIAL for product-card |
| Rating denominator and 4.9 cap | Rating-stars summary: five-count verified-delivered distribution is the sole input, total/average/histogram derived, excluded counts (ordered/incentivised/affiliated) required fields and rendered, scope wording states pooling, small-sample caution suppresses percents, displayed average capped at 4.9 (floor 1.1) unless unanimous, star clip uses exact average (`rating-stars.js:466-540`). Product-card requires average and count together, shows count beside average, caps at 4.9 except single-rating. Demo `ratingSummary` caps identically and derives from counts | PASS |

## 6. Proposed presentation

The 29 proposed components (campaign-slot through assurance-list) are
correctly unbuilt: no component file, no manifest file, no detail route,
`route: null` in both `routes.json` proposedComponents and the search
index, `preview: null` in `manifest/index.json` so no live preview is
eligible, aliases history-replace to the components index query, and
manifest-check fails if a proposed slug gains a file or manifest or if
the dropped `bz-variant-selector` reappears. Search renders a Proposed
chip, appends "Proposed." to the accessible name, ranks shipped before
proposed, and every proposed summary contains the word proposed. Home
filters proposed out of family counts. The detail page has a spec-mode
renderer that would label a proposed component specification-only with no
preview and no snippet, but no route reaches it for a proposed slug,
which is the correct outcome. The compare pattern is withheld whole: no
route, no sidebar entry, no search entry labelled available; the dataset
compare data exists but no surface renders it.

The failure is the landing surface: all 29 search links, both alias forms
and the honesty page's own proposed count point at a components index
that does not exist (headline 1). Until that page lands, "labelled
proposed everywhere including search index" is true of the index data and
the search UI, and unverifiable on the index page itself. The shell
sidebar also lists no proposed entries, which is honest but means the
only proposed discovery path is search into a missing page.

## 7. Privacy surface claims vs docs/privacy.md exact wording

`docs/privacy.md` mandates two verbatim blocks: the README privacy section
and the showcase privacy page. Neither exists in the tree.

| Required location | Found | Verdict |
|---|---|---|
| README privacy section, verbatim | No privacy section in README at all | FAIL |
| Showcase privacy page, verbatim ("Privacy on this site") | No privacy route in `routes.json`, no page module, no shell footer link. The honesty foundations page paraphrases the contract (classes table, five keys named, honest limits) at `foundations-honesty.js:354-390` | FAIL as exact wording; paraphrase is accurate |
| Five preference keys disclosure | Honesty page names all five keys and "written only when a toggle changes"; toggles panel and shell dialog note say only "Preferences are stored on this device only" (`shell.js:63`, `toggles.js:431`), without naming keys, values, or that clearing site data removes them | PARTIAL |
| Documentation search query warning | Search page carries a warning in different words (`search.js:1006-1008`): link sharing, nothing sent to a server. It omits browser-history retention and the no-recents statement from the exact wording. Overlay retains the last query in session memory, destroyed by clear, never persisted (`search.js:720-721`), matching the contract ceiling | PARTIAL |
| Demo data fictional and labelled (privacy page sentence) | True on most surfaces, exceptions in section 1 | PARTIAL |
| Components collect nothing, no network, no storage, no cookies | Static scan: no `localStorage`, `sessionStorage`, cookie, fetch, XHR, WebSocket or sendBeacon in any of the 41 redesigned components; showcase storage is the five toggle keys only. Console warnings named as a deviation in `docs/privacy.md` are gone from the 41 components (no `console.*` found), so that deviation note is now stale in the favourable direction | PASS statically; runtime proof is browser-check's, not run here |
| Never-log and redaction in showcase | Detail event log redacts Class D to length/count and undeclared detail wholesale; pattern logs withhold phone, code, query and credential values by contract statements and code | PASS statically |
| Banned privacy claim shapes | No "fully private", named-law compliance, or invented policy link found in showcase copy; honesty page explicitly refuses legal-compliance and host-truth claims. Validator COPY rules ban several of these shapes | PASS |

Net: the mechanisms match the contract; the mandated exact wording is
missing from both mandated locations, and the two places a visitor can
actually read privacy text (honesty page, search page) paraphrase it.
Either the wording lands verbatim or `docs/privacy.md` stops claiming it
is reproduced verbatim so every surface says the same thing.

## 8. Remaining named gaps, in order

1. Components index page missing; proposed links, family cards and nav
   land on the shell missing-view. (Headline 1)
2. README stale count, missing tags, uncaptioned quickstart values, no
   privacy section. (HB-01, section 7)
3. Results pattern promo deadline wall-clock evergreen, caption
   contradiction, slotted countdown hidden by ends-at mismatch.
   (Headline 3)
4. Detail flash/promo static 2027 deadline, false serve-time caption, no
   demo-clock disclosure. (Headline 4)
5. Shell footer fictional backstop and privacy link absent; static
   fallback snippet uncaptioned. (Section 1)
6. Detail code caption and cart code sketch lack fictional-values
   captions; states gallery caption overclaims placeholder cells.
7. Count disagreement 41 registered vs 42 shipped with no on-surface
   explanation, including the blocked component. (HB-02)
8. Typed demo values in checkout pattern, home and cart sketch can drift
   from demo.json unchecked. (HB-03 to HB-05)
9. Trust expiry optional in footer, absent in seller-card, while the
   honesty page claims expiry is required; honesty trust specimen states
   no values. (Section 5, HB-09)
10. Product-card low-stock claim without timestamps; sponsored demo picks
    arbitrary, dataset sponsored flag dead, row cap unchecked.
11. Search-index and routes snapshot counts not regenerated or diffed in
    CI; disclosure placement, typed counts and demo-clock use have no
    validator rule. (Section 3)
12. BZV-API-007 zero-default allowance and attribute-only, direct-shape
    scan narrower than the defaults claim. (Section 4)
13. Colour foundations rating specimen unlabelled; icons product-art
    cells lack per-cell Illustration chip; demo-now unstated on home,
    detail, cart, checkout and honesty pages.
14. Cashback credit timing/destination still unfielded in promo claims
    (audit G11); per-surface trust placement caps host-enforced only.
15. Blocked seats 11, 46, 68, 71 named, not passed; image-gallery
    excluded from all verdicts above. Parallel-seat drift reported by
    event-check, token-audit and numerals-check named in section 3, not
    passed.

## 9. Honest limits of this audit

Static reading only. No component was rendered, no showcase page was
loaded, no CI run was observed; every "renders" statement above means
"the code path, read statically, produces this", and browser-check in CI
is the runtime judge. Bangla strings were checked for presence and
labelling, not correctness; they are unreviewed by the project's own
record and no Bangla-support claim is made or passed here. Counts of
presets, defaults and snapshot agreement were computed from the JSON in
the tree at read time and will move as parallel seats land. Where a spec
and the code disagreed, the code was reported as found and the spec cited
as the obligation; no ruling in R-01 to R-20 was found to conflict with
any verdict above, and R-05 (registry excludes image-gallery until its
seat lands) is the recorded reason for the 41 vs 42 count split in HB-02,
which remains a labelling gap rather than a ruling breach.
