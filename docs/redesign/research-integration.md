# Phase 1 research integration

Integrated decisions accumulate here batch by batch. Raw seat notes are
inputs; this file is the decision record Phase 2 designs against.

## Cross-cutting decisions (batch 1, seats 1-10)

- Icon system: one hand-drawn spec everywhere — 24x24 viewBox, 1.75-1.8px
  stroke, round caps/joins, currentColor, aria-hidden, meaning always
  paired with text. Filled variants only where semantics demand (star,
  heart active, check seal).
- Icon contract: components accept icon KEYS, never raw SVG strings or
  emoji (XSS and consistency). Unknown key falls back to a generic icon.
- Touch targets at least 44px; form field text at least 16px (iOS zoom).
- No full innerHTML re-render on state change where focus/scroll/live
  regions exist (cart drawer, line item, filter panel, category rail,
  breadcrumb): render once, update nodes in place, preserve focus.
- Complete token set with light AND dark values: surface tiers, border
  strong (3:1 non-text), focus ring, success/warning/danger plus tinted
  surfaces, primary-soft, shadow scale, radius scale, spacing scale,
  control height. Colour never the only signal.
- Honesty rules: no invented deadlines, prices, ETAs or stock; specific
  actionable errors; disabled options visible with reasons; urgency
  proportional and factual.
- Localisation readiness: every user-facing string attribute-overridable,
  aria-labels included; Bangla labels and bn-BD numerals must not break
  layout; RTL flips directional icons.
- Modal discipline (drawer, future filter sheet): focus trap incl.
  slotted content, focus return, inert background, Esc, safe-area,
  100dvh, overscroll containment.

## Per-component directives (batch 1)

- address-form: division/district/upazila hierarchy, 64 districts,
  +880 phone normalisation incl. Bengali digits, address-type chips,
  delivery-zone strip, states incl. saved/read-only, native select on
  mobile.
- breadcrumb-trail: single line, collapse middle crumbs, current crumb
  gets space priority, SVG chevron + home icon, title on truncation,
  container queries, no silent demo defaults.
- cart-drawer: count in heading, empty state with CTA (never dead end),
  savings/delivery rows, checkout loading state, continue-shopping
  demoted to text link, focus trap + return, swipe-to-close mobile.
- cart-line-item: seller/delivery/stock metadata rows, save-for-later,
  editable quantity, limit hints, out-of-stock/low-stock/price-changed
  states, undo instead of confirm.
- category-rail: tile + chip variants, All first, key-based category
  icons with per-category tint, edge fades, desktop arrows, roving
  tabindex, active auto-scroll, link-vs-button semantics per item.
- coupon-box: collapsed disclosure default, voucher picker slot, pending
  /invalidated/locked states, saving amount shown, specific errors,
  paste normalisation, 16px input.
- delivery-options: absolute ETA dates, zone label, cutoff, COD per
  method, pickup distance/hours, disabled with reason, icon tiles,
  never default missing price to Free.
- empty-state: kind-driven custom SVG illustrations (cart, search,
  filter, wishlist, orders, inbox, reviews, address, payment, offline,
  generic), primary+secondary CTA, size variants, live announcement
  opt-in, heading level configurable.
- filter-panel: facet counts, active chips + count, mobile bottom sheet
  with draft-and-apply and Show N results, price presets + validation,
  SVG star rating, collapsible groups, show-more.
- flash-sale-countdown: real fixed deadline only, exact end date/time,
  scheduled/live/ending-soon/final-minute/ended states, days unit,
  milestone announcements, gradient confined to accent, no fake default.

## Per-component directives (batch 2, seats 11-20)

- image-gallery: render once/patch, swipe + pan zoom, contain fit default,
  honest alt, thumb buttons not listbox, loading/error/empty states.
- market-footer: trust strip, payment chips generic icons+labels (no brand
  imitation), legal row, contact, seller column, configurable claims,
  href allowlist, 44px rows.
- market-header: sticky on host + compact-on-scroll, utility/location/
  bell/account states, badge pulse + live announce, logical properties,
  custom logo mark, no re-render on count change.
- mobile-bottom-nav: key-based icons, active pill + filled icon, badge on
  icon wrapper, dot/count badges, href support, 52px targets, dark tokens.
- order-timeline: exception states first (cancelled/failed/hold/return/
  refund separate journey), BD stages, ETA range + updated-at honesty,
  terminal delivered all-done, SVG step icons.
- otp-input: state model verifying/success/error/expired/locked, server
  timestamps for resend (never invented), Bengali digit normalisation,
  autofill-safe maxlength, paste run extraction, no value reflection.
- pagination-bar: fixed slot count windowing, href-template URL state,
  range text, loading state, focus preservation, compact mobile.
- payment-picker: fee/total first-class on card, generic icons no brand
  letters, disabled with reason, next-step detail, busy/invalid states.
- price-summary: due-on-delivery amount hero, paid-now/due split, named
  coupon, delivery zone/ETA, pending never Free, tabular numerals.
- price-tag: floored honest percent cap 99, decimal policy, locale,
  range/unit/EMI variants, invalid price never renders zero, tabular.

## Per-component directives (batch 3, seats 21-32)

- product-card: 1:1 media, reserved metadata rows for grid alignment,
  stretched-link single action, 44px wishlist/CTA, added feedback,
  price-unavailable never zero, no-rating state, exact stock only.
- promo-banner: variants hero/slim/inline/split/coupon/neutral, terms and
  ends-at beside claim, campaign-id dismissal persistence, expired state,
  href scheme validation.
- qa-item: answerer role + verified seller treatment, dates, helpful pill
  with thumb SVG, report/not-helpful, unanswered action, count contract.
- quantity-stepper: 44px, SVG plus/minus, limit hints + live announce,
  empty reverts to previous, contextual labels, long-press optional.
- rating-stars: SVG star fractional clip, 44px input targets, descriptive
  labels, clear-to-zero, compact/no-reviews display, forced-colors.
- review-card: verified chip + variant, photo strip, numeric rating,
  seller response, report, host-controlled voted state.
- search-bar: grouped recent/trending/live suggestions, Bangla/Banglish
  folding, clear/camera/mic ghost buttons, async provider with debounce,
  APG combobox complete.
- seller-card: defined metrics with sample size, verification scope
  explained, seller-id events, new-seller state, specific aria labels.
- skeleton-card: delay + timeout-to-error honesty, container aria-busy
  not per-card, geometry shared with real card, transform shimmer paused
  offscreen, plain chrome variant.
- sort-select: keep native select, fix focus loss, SVG sort+chevron,
  color-scheme, 44px, form association.
- toast-stack: queue max 3/2, dedupe by key, warning kind, undo 8-10s,
  polite vs assertive regions, dismissal reasons, safe-area placement.
- variant-picker: SVG check badge, roving tabindex, combination honesty
  with disabled reasons/stock/price delta, size-guide slot, two-tone
  swatches, required/error state.

## Thematic directives (batch 4, seats 33-44)

- Checkout: one page progressive sections, guest phone-first, OTP
  risk-based only, sticky place-order bar with amount in label, per-seller
  parcels/fees explicit, gaps: checkout-section shell, sticky bar, form
  primitives, saved-address picker, payment pending panel, confirmation
  panel, error summary.
- Discovery: one canonical results surface, URL-reproducible state,
  Bangla/Banglish folding, zero-results recovery ladder, sponsored labelled.
- Abandonment: countermeasures must reduce real cost/uncertainty/effort;
  dark-pattern ban list adopted (fake urgency, drip pricing, inflated MRP,
  confirmshaming, coupon theatre, pre-checked add-ons).
- COD trust: risk-tiered advance (delivery-charge advance outside Dhaka),
  split amounts lead copy, inspection rights stated exactly, refund terms
  attached to any advance.
- Mobile banking: PIN never on merchant page, trust-boundary copy, fee
  before handoff, pending-unknown state primary action is check status,
  refund journeys distinct, generic icons only.
- BD patterns: flash-sale rail, voucher wallet collect-then-apply, seller
  chat first-class, campaign slots, sticky buy bar; reject badge soup,
  gamification chance mechanics, popup spam. New components proposed:
  voucher-card/wallet, product-rail, seller-chat, campaign-hero.
- Taka: integer poisha internally, lakh grouping always (en-IN/bn-BD,
  never en-BD), symbol prefix no space, whole taka no decimals else two,
  column decimal consistency, floored percent, no compact money.
- Delivery zones: host-resolved zone tiers (metro/suburb/sadar/upazila/
  remote), service level incl pickup-only/no-service, charge states
  pending/range/exact/free, zone change announced, Eid/monsoon disruption
  records scoped by zone.
- Competitor patterns (Amazon/Shopify/eBay/Etsy): adopt hierarchy,
  delivery promise, review transparency, condition taxonomy, provenance
  labels, shop identity; reject opaque badges, badge stacking, shop
  rating as item rating, auction pressure on fixed price. Proposed:
  buy-box, delivery-promise strip, review-summary, sticky-buy-bar,
  checkout-section, express-checkout-row.

## Thematic directives (batch 5, seats 45-56)

- AliExpress: take trust machine (fulfilment tier promise sheet, shipping
  picker, protection deadline, photo reviews, image search, offer compare),
  refuse growth machine (gamification, bait pricing, popup economy).
- Contrast: WCAG 2.2 AA token-pair matrix in CI (light/dark/fallback),
  semantic colours split text/fill/on/tint, border-strong 3:1, double
  focus ring, known failures: muted-on-muted, accent stars, white-on-fill.
- Focus: native dialog preferred, overlay stack protocol via
  Symbol.for registry, roving tabindex map per component, patch-in-place
  node identity, focus return fallback chain.
- Touch: 44 floor, 48 default, 52 nav, 56 primary sticky; one sticky bar
  at a time replaces bottom nav; one-hand checkout test.
- Performance: per-file gzip budgets tiers 2.6/3.5/4.5KB, library 100KB,
  route 35KB, adoptedStyleSheets, content-visibility, image weight caps,
  CI size/vitals/leak gates. Baseline 77.3KB gzip total.
- Iconography: stroke exactly 1.8, keylines, optical corrections, filled
  allowlist, size scale 14-32, namespaces core/cat-/pay-/empty-, manifest
  hash drift check in CI, ~62 core + 16 category + 6 payment + 11 empty.
- Colour: river teal primary, warm rice-paper neutrals, marigold rationed
  to stars, sale brick-wine separate from danger, price always text
  colour, sale under 5 percent of viewport, COD calm primary-soft.
- Typography: system stacks with Bangla faces appended always, weights
  400-700 only, Bangla line-height table, taka glyph span, tabular nums.
- Motion: duration/easing tokens, transform/opacity only, no flying
  add-to-cart, badge pop once, reduced-motion end-state parity, CI grep.
- Dark mode: elevation by lightness tiers inset/surface/raised/overlay,
  soft tints via color-mix with hex fallback, standalone component dark
  defaults precedence theme attr > host tokens > OS, 3-state toggle.
- Responsive: container queries own component layout (thresholds
  360-1200), viewport only page chrome, product grid 2/3/4/5/6 columns,
  checkout two-column at 900 container, validator breakpoint allowlist.
- Trust: claim = guarantor+scope+limit+remedy or it does not render;
  one trust badge per entity, disclosure trigger, banned unqualified
  claims, no demo trust defaults, bz-trust-badge + assurance-list.

## Thematic directives (batch 6, seats 57-68)

- Review credibility: verification tiers replace boolean verified —
  delivered (delivered scan or COD collected, chip "Verified delivery"),
  ordered (no chip, excluded from product rating), none (labelled when
  mixed). Headline average and histogram count verified-delivered only;
  pooling across variants/sellers/listings disclosed in a mandatory
  sentence under the average with scope switch; incentivised and
  affiliated reviews labelled and excluded from the average; review
  gating banned; histogram bars scale to percent of total, integer
  percents sum to 100, counts exact never compacted; small-sample and
  negative-share (25 percent at 2 stars or below) lines; buyer photos
  labelled by source, verified-delivered strip by default. New
  bz-review-summary specified (distribution counts authoritative,
  mismatch renders error state, never invention).
- Q&A credibility: identity, experience, correctness are separate
  claims; closed answerer-role vocabulary (seller, brand, marketplace,
  verified-buyer, community, asker) shown as text with verification
  scope and commercial interest visible; asked/answered/edited/
  reconfirmed dates and variant applicability recorded; superseded
  answers stay accessible with notice; moderation states published/
  pending/held/removed/duplicate/superseded; sellers answer and report
  but never delete or demote critical questions; helpful and
  not-helpful are separate host-controlled counts, one vote per
  account, count contract states whether own vote is included;
  unanswered state shows asked time, expected answerer, next action;
  SLA claims carry denominator and window. No demo defaults.
- Flash-sale urgency ethics: urgency only as a factual claim with
  source, consequence, audit trail (FTC/EU standard adopted as library
  policy). Delete countdown seconds attribute and invented default;
  offset-bearing ends-at required, absolute end shown, starts-at for
  scheduled state, server-now for clock skew, days unit, milestone-only
  announcements, ended/sold-out persist and never restart; extension
  is a disclosed new campaign version; sold-progress requires real
  sold and allocated counts with updated-at, stale data hides the bar;
  exact stock only, vague low-stock copy banned; discount percent from
  lowest price in prior 30 days; banned: evergreen timers, fake viewer
  counts, seeded bars, chance gamification, voucher theatre. BD
  campaign calendar is host-supplied, lunar dates flagged expected.
- Empty states: two-axis system — 11 closed kinds (cart, search,
  filter, wishlist, orders, inbox, reviews, address, payment, offline,
  generic) drive illustration, 6 closed reasons (first-run, cleared,
  no-match, unavailable, gated, error) drive copy and recovery. Error
  reason never renders as confirmed emptiness. Four-slot copy formula
  (state heading, one-sentence cause/value, verb-object primary,
  escape-hatch secondary); recovery ladder undo, loosen constraint,
  nearest alternative, create, retry; never a dead end, never a
  sign-in wall where a guest path exists. Eleven custom SVG scenes
  (120 viewBox) built from core-icon geometry, river teal on
  rice-paper tints, marigold only as reviews star, dashed means
  missing thing or add-new affordance. Icon attribute removed,
  kind/reason/size/heading-level contract, render once and patch.
- Loading states: one contract — acknowledged, pending, long-wait,
  resolved, optimistic; never display certainty the system does not
  have. Thresholds: acknowledgement immediate, skeleton after
  300-400ms, spinner 400-500ms, specific text by 1s, still-working at
  3s, long-wait with escape at 8-10s, timeout to failure or
  unknown-outcome, never an indefinite loader. Skeleton only for
  predictable layout with geometry shared with the real component;
  spinner custom SVG arc; determinate progress only with real
  numerator/denominator. One busy container, status region outside
  it, skeletons aria-hidden. Pending buttons keep label, width, and
  amount context, lock duplicates without dropping focus. Optimistic
  only for low-risk reversible actions; never payment, order, OTP,
  coupon amount, delivery charge, stock. Payment/order timeout routes
  to check-status, never blind retry. Proposed bz-spinner,
  bz-progress, bz-loading-region.
- Error states: five levels — field, section, summary, page,
  network/payment — each with fixed placement, persistence, focus, and
  announcement behaviour. Toast never carries an actionable error.
  Copy formula: what happened, effect on order/money/data, exact next
  action, reference. Adaptive per-rule field messages; validation
  timing blur-check and clear-on-fix, submit validates all; warnings
  non-blocking and distinct from errors. New bz-error-summary
  (GOV.UK pattern: focus to summary, identical wording links, live
  repair, title prefix) and bz-alert (inline/section/banner). Preserve
  all typed input; single-announcement discipline; offline banner with
  queued safe actions and idempotent order/payment; payment errors
  always state money state (not charged / charged with refund path /
  unknown do-not-pay-again with check-status primary).
- Form validation: punish late, reward early; canonical replicated
  field pattern (shell, text, textarea, native select, choice group,
  checkbox/switch, error summary, async status) copied identically
  into single files, not a runtime dependency. Interaction states
  pristine/dirty/touched/submit-attempted crossed with validity
  unchecked/valid/invalid/validating/unknown/warning; unknown never
  renders as invalid; stale async responses ignored. BD phone
  normalisation (Bengali digits, +880 forms) to canonical
  +8801[3-9] form with distinct per-rule messages, operator never
  inferred from prefix. Address cascade division/district/upazila with
  downstream reset announced, postal code optional, missing house/road
  a warning where landmark suffices, delivery serviceability separate
  from address validity. Structured locale-independent error codes,
  form-associated custom elements where supported.
- OTP journeys: OTP is a cost, delay, and attack surface, risk-based
  only — never for browse/cart, not for normal guest COD checkout,
  step-up for high value or risk signals, required for phone login
  and sensitive changes with cooling periods. Number confirmation
  beat before first send; delay ladder with server timestamps
  (resend at 30s, voice channel switch at 60-90s, cooldowns
  30/60/120s, max 3 SMS), superseded-code error distinct from
  wrong-code, 10-minute validity recommended, origin-bound WebOTP
  SMS format, purpose-bound masking sender ID, never-share copy,
  remembered-device sessions instead of re-OTP every login. Fraud
  controls in host contract: +880 allowlist, per-number/IP/device/
  prefix rate limits, spend cap with kill switch, conversion-ratio
  monitoring. Proposed bz-verification-panel and bz-phone-field.
- Seller credibility metrics: five defined host-computed metrics, no
  composite score — response rate with median speed, dispatch on time
  (carrier acceptance scan, all confirmed orders in denominator),
  seller-attributed cancellation, disputes (180-day cohort), tenure
  from first completed sale with active-months pairing. Cohort
  windows with maturity lag, Asia/Dhaka clocks, sample tiers
  (fraction before percent, badge gates higher), rounding adversarial
  to the seller, never 100 or 0 percent at small n, Wilson lower
  bound for ranking, arm's-length orders only, capped disclosed
  exclusions, platform-declared zone disruption only. New-seller
  state neutral, identity/payout change resets metrics and tenure.
- Bangla i18n readiness: locale resolution attribute, ancestor lang,
  document lang, English; language and numerals decoupled via
  numerals latn/beng option (Phase 2 ratifies default: Bengali digits
  for prose counts/dates, Latin for price/OTP/phone/order IDs).
  String tiers: strings property catalog, label attributes, built-in
  English defaults; no literals outside defaults tables, no fragment
  concatenation, whole templates with named placeholders, host content
  escaped data. Money formatted with lakh grouping and manual taka
  prefix, never Intl currency for BDT, never en-BD grouping. Bengali
  digits normalised on input, ASCII emitted; dates ISO instants or
  plain calendar dates rendered in Asia/Dhaka; plurals via
  Intl.PluralRules; bidi isolation; grapheme-safe truncation.
  Showcase English/Bangla and numerals toggles; CI catalog
  completeness and hardcoded-string lint.
- RTL readiness: not ready today; contract is logical properties
  everywhere, direction sign token for physical effects, icon flip
  registry (directional icons flip, search/cart/heart/star/check/
  payment marks never), direction-aware rails/keyboard/swipe with
  sentinel-based arrow states, bidi isolation for every amount,
  percent, range, phone, OTP, ID, and user-generated name; OTP group
  stays LTR by design; Arabic-script letter-spacing disabled.
  Physical-property violations inventoried per component; CI grep
  with documented allowlist; LTR/RTL screenshot and keyboard matrix.
- Design-token architecture: three tiers, only semantic tokens cross
  into components. Primitives (--bz-p-*) are authored source for
  optional theme.css and the contrast matrix, never consumed by
  components; existing 16 token names kept, no rename; semantic
  inventory about 50, hard cap 52, with on-/soft/text role splits,
  surface tiers, border-strong, focus-ring, scrim, radius/shadow
  scales, control-height clamped at 44px floor, motion and z tokens.
  Each component carries one alias block mapping semantic tokens to
  private --_* names with light literals and a dark media-query
  override, fixing standalone dark mode; body CSS uses aliases with
  no fallbacks, ending fallback drift (519 uses, 13 shadow values
  today). Soft tints derive via color-mix with supports fallback;
  contrast-critical tokens are literals. Canonical values in one
  table; validator fails on fallback drift, raw hex outside alias
  block, primitive references, unused aliases. Token spend capped
  +6KB gzip library-wide inside existing budgets.

## Thematic directives (batch 7, seats 69-80)

- API consistency audit (measured: 126 attribute slots, 78 unique
  names, 41 events, 0/32 form-associated, 0/32 disabled/loading/error,
  label override in 12/32): freeze one API grammar. Closed attribute
  types (string, boolean presence-only, enum, int, count, money
  integer poisha, url allowlisted, offset datetime, json with schema),
  one copied parser per type; invalid renders unavailable/empty, never
  0, never a default choice. No data defaults ever — absent/invalid
  structured data renders empty state, empty array honoured; only
  presentational/mechanical defaults permitted. Selection always
  value, identity always entity-id echoed in events, state attributes
  disabled/loading/error, kind for kind enums. Every attribute has a
  camelCase property, pre-upgrade property capture, controlled-state
  contract, form association for the ten form components, named slots
  only, private internals. Redesign ships as one breaking release with
  migration table, no alias shims inside components. Registry becomes
  machine-readable API manifest; validator checks code against it.
- Event audit (41 names, mechanics uniform bubbles+composed, semantics
  not): grammar bz-entity-verb with closed verb list, literal names
  only (no dynamic construction), identity first and unlocalised in
  every payload, change events carry value and previousValue, money
  as integer poisha plus currency with legacy floats deprecated,
  cancelable only where host may veto (toggle, vote, dismiss,
  drawer-close, submit), lifecycle facts carry reason/origin,
  no-op suppression everywhere, paired-emission ordering documented,
  OTP change emits length only (code only on complete), never-log-
  detail warning for sensitive payloads. Quantity-change payload
  unified across emitters; helpful-vote gains entity identity and
  host-controlled counts. Additive fixes first; renames only at the
  breaking release, never dual-emit side-effecting intents. Registry
  event manifest with schema validation in CI.
- Showcase IA: hash-routed lazily mounted documentation shell in the
  static page — Home, Components index, Component detail with states
  matrix and API/accessibility/honesty sub-anchors, Foundations
  (tokens, icons contact sheet from manifest, typography, colour,
  motion, accessibility, localisation, honesty), Patterns (composed
  recipes). Legacy tag anchors alias to detail routes. Taxonomy splits
  Cart and Checkout, adds Forms and Verification and Trust groups.
  Curated state presets, not a knob editor. Global toggles theme
  system/light/dark, language English/Bangla, numerals, RTL test mode,
  motion preview; all 44px, persisted, URL-overridable. Search covers
  attributes/events and Bangla/Banglish synonyms, query in URL.
  Showcase performance budgets: shell plus index at most 60KB gzip,
  detail route at most 35KB, dynamic import per component. Honest
  demo-data charter: fictional-data disclosure, exact arithmetic,
  deadlines relative with absolute end, exact stock, scoped verified
  claims, simulated flows labelled.
- Custom SVG product imagery: closed prod- key family, 18 category
  scenes plus generic/no-photo plus 4 gallery views, square 240
  viewBox master, arch stage signature, three stroke weights, detail
  layer hidden at thumbnail size, flat fills only, no gradients, no
  text in artwork, no brand marks, semantic token palette with
  category tints, marigold never a product fill, greyscale silhouette
  test. Inline SVG only (data URIs banned: cannot theme). Optional
  bz-product-art asset component recommended so the catalogue is not
  duplicated into card/gallery/cart; media precedence slot, photo
  attributes, illustration key, no-photo. Visible illustration
  disclosure wherever demo art stands in for a photo; production
  no-photo never implies a specific product. Card/gallery/cart/
  skeleton media all 1:1. Alt rules: decorative beside adjacent name,
  informative in gallery with Illustration-of disclosure. Byte caps
  per scene and catalogue; validator bans text/gradient/filter in art.
- Price presentation: one price grammar replicated into every price
  surface. Integer poisha attributes and event payloads, legacy taka
  floats parsed as exact decimals for one cycle. Hierarchy by size
  and position, price always text colour weight at most 700. Reference
  price requires reference-kind: only lowest-30d may generate percent
  or save claims, mrp struck labelled with no percent, previous as
  was-price; unlabelled reference does not render. Card percent chip
  only, floored, suppressed below 5 percent; detail amount leads;
  cart/drawer/summary amount rows only; coupon percent always paired
  with cap and realised amount. Tax-state included/added/none replaces
  the VAT hedge; component never computes a rate. Delivery adjacent
  to price on detail, zone-known line on card, drawer subtotal
  labelled before delivery, free only with reason. EMI detail-only
  with total payable and extra cost stated, 0 percent only when total
  equals cash price, never derived by division. Unit pricing for
  grocery with canonical denominators; variable-weight inverts
  hierarchy with estimate range. Ranges with symbol both ends, from
  only when cheapest variant purchasable; variant deltas labelled with
  base. Price-drop requires previous price and date, never bare
  badge, never stacks with sale chip. Symbol span, bidi isolation,
  accessible name spells taka. Tabular numerals everywhere, sign
  column reserved. One sale-coloured element per card. Price states
  available/pending/unavailable/changed/free; missing price is
  unavailable, never zero; increase in cart blocks until acknowledged.
- Stock honesty: five orthogonal axes — fulfilment mode (in-stock,
  preorder, backorder, made-to-order, out-of-stock, discontinued,
  unknown), exact count or null, offer scope (seller plus variant
  plus fulfilment node), freshness, purchase constraint. Low stock
  derived from exact count at or below threshold (default 5, category
  policy 1-10), never asserted; unknown is the default replacing
  silent in-stock. Count is host available-to-promise, never
  decremented or pooled by components. Preorder/backorder/made-to-
  order state money timing and slip cancellation rights. Freshness
  ceilings 60 minutes low counts, 24 hours in-stock; stale qualified,
  expired downgrades to unknown. Cart is not reservation unless host
  holds stock with server expiry shown absolute. Notify-me and
  waitlist are different promises with different copy. Quantity
  limits name which limit binds with closed reason vocabulary, no
  invented default maximum, no silent clamp, limit event emitted.
  Cart stock changes render was/now, unavailable lines excluded from
  payable subtotal with split stated, checkout after acknowledgement.
  Recovery order other variants, other sellers, notify, similar.
  Banned scarcity copy validator-enforced. New bz-stock-status and
  bz-restock-alert.
- Wishlist: two new components bz-wishlist-item and bz-wishlist-list
  plus canonical toggle pattern replicated into card/detail. Entry
  keyed by product plus variant, price-at-save in poisha. Toggle
  optimistic with sequence token, patch in place, focus preserved,
  44px, filled heart with dedicated saved token not danger, contextual
  aria-label with product and scope. No toast on save/unsave except
  first guest save and rollback failure. Item states price-dropped,
  price-increased shown with equal prominence, out-of-stock kept with
  notify opt-in, variant-missing re-selection, seller-changed,
  delisted tombstone never silently deleted. Guest persistence
  honest about device-only or visit-only; claim merge union with
  tombstones and exact-count announcement. Drop claims require
  current price, price-at-save, checked-at; saving is not
  notification consent. Add keeps entry, move removes only after
  confirmed cart add. Multi-list rejected for v1; sharing snapshot
  link with expiry and revoke, private by default; followed shops a
  distinct entity and count. Removal undo 8-10s; empty kind wishlist
  with reason contract, gated reason forbidden. Header badge patched
  in place; mobile nav gains wishlist as fifth item with signal dot
  distinct from count.
- Comparison: build in library as bz-compare-tray plus
  bz-compare-table with offers mode (same product, different sellers)
  designed first and specs mode second, plus composition doc. Limits
  minimum 2, maximum 4; category guard with announced rejection;
  host-controlled state, URL state is host composition. Tray replaces
  mobile bottom nav while visible, minimisable, focus never stolen.
  Real table semantics, sticky header and attribute column, highlight
  differences and hide identical as separate switches, difference
  never colour-only, no winner scoring — only factual single-row
  extremum chips, suppressed when any value missing or pending.
  Offers mode rows total landed cost hero, delivery state, COD
  advance, five seller metrics structured, returns/warranty or not
  stated; sponsored labelled, never silently first. Specs mode: host
  normalises, component converts nothing; missing values render not
  listed / not applicable / explicit no, never blank or zero; unit
  mismatch disables comparison logic for the row; provenance labels.
  Mobile one DOM, horizontal scroll with sticky attribute column.
  Remove with undo, replace picker at limit, silent eviction banned,
  stale items stay visible with reason.
- BD address depth: component embeds only 8 divisions and 64
  districts bilingual with stable IDs (about 1.2KB gzip); upazila,
  thana, union, area lists host-supplied via property or async
  provider with reference dataset in docs. Names are never identity;
  aliases resolve legacy strings; unresolvable prefill renders
  re-select state. Search-first entry over district and upazila/thana
  with division derived, Bangla/Banglish/English folding, full-path
  disambiguation. Detail fields branch by locality kind (city-area,
  rural union, pourashava); ward and city corporation never asked;
  Dhaka area list host/courier-owned. Rural landmark first-class,
  completeness by branch, warnings not false blocking. Postal code
  optional, format-only, soft cross-check. Courier zone is host-
  resolved from locality-change event bz-address-change, never
  computed from district alone. Map pin optional host slot, supplement
  never substitute, privacy copy at capture. New bz-address-book for
  saved addresses with snapshots, dataset version, stale revalidation.
- BD phone depth: purpose-aware bz-phone-field (delivery, account,
  payout, contact) with different allowed kinds, masking, recovery.
  Current address-form validator is inverted on +880 form — correctness
  bug, fix first with regression vectors. Canonical E.164 value,
  national and display forms, kind classification including landline
  and 096 IP-phone trap. Display grouping 4-6 tail-stable, +880
  adornment, trunk absorption, Bengali/Arabic-Indic/fullwidth digit
  folding, caret-safe live formatting. Bounded paste extraction with
  ambiguous-paste choice state, never substring surgery. Payout is
  never labelled phone; provider never inferred from prefix; account-
  name check states; autocomplete off. Alternate number progressive
  disclosure with relationship vocabulary, never used for OTP or
  payout. Landline classified with kind-specific refusal and alternate
  offer. International possible-not-valid validation, country select
  without flag glyphs, delivery stays BD mobile. Masking per surface
  table; rider-call hint and confirmation beat; post-order change
  with old-number notice. Structured per-rule validation codes.
  Compact normalise core duplicated into address-form, shared test
  vectors prevent drift.
- Order tracking: composition surface, six small new components
  (bz-order-lookup, bz-order-status-header, bz-parcel-card,
  bz-delivery-day, bz-delivery-slot-picker,
  bz-notification-preferences) plus extensions. Closed parcel status
  vocabulary with status-at and source; unknown status renders
  unavailable, never placed; malformed data renders error, never
  default stages. Guest lookup order ID plus phone with generic
  failure, enumeration resistance, phone never in URL, field
  allowlist for guest result, OTP step-up only for sensitive actions.
  Order to parcels to items model, per-parcel cards, aggregate header
  exception-first, money paid/due/refund-pending separate. Label
  created versus handed to courier distinct; tracking ID after
  acceptance scan with copy action. Delivery-day rider contact
  time-boxed and masked, COD due hero per parcel, inspection rights
  exact. Attempt-failure reason vocabulary, reschedule request
  lifecycle honesty, slot picker disabled-with-reason. Correction
  editability matrix by status, diff summary, courier-acknowledgement
  state. Notification preferences channel honesty, saved is not
  delivered. Freshness updated-at versus last-checked-at, stale
  thresholds per status, offline labelled. Exception journeys closed
  action matrix with money-state line.
- Returns and refunds: three new components bz-return-terms,
  bz-return-flow, bz-refund-summary; tracking extends order-timeline
  journey attribute; warranty a terms variant, never merged badge;
  exchange a resolution branch. Return claim renders guarantor plus
  window plus condition plus cost bearer plus remedy; order-time
  snapshot governs. Closed eligibility vocabulary host-supplied,
  absence renders not-stated, restrictive cases equal prominence.
  COD door inspection distinct from post-delivery return. Initiation
  per parcel/seller/line, closed reason taxonomy with fault
  attribution, evidence proportional, review step contract summary.
  Handover pickup versus drop-off with cost matrix, unavailable
  visible with reason, never defaulted free. Inspection states with
  rejection reason, evidence, deduction ledger, appeal deadline,
  overdue escalation. Refund destination original method by default,
  COD to mobile banking or bank with name verification, store credit
  opt-in only with expiry, split payments two-destination ledger.
  Three refund clocks absolute with named start trigger, no default
  durations. Partial-return arithmetic itemised including coupon
  recalculation and EMI lender routing. Footer banned claims deleted;
  validator grep-bans easy returns and unqualified secure payments.

## Batch 8 integration (seats 82-85, 87-92; seats 81 and 86 pending)

- Free-delivery thresholds: one new presentational
  bz-free-delivery-progress; delete the drawer's built-in threshold
  block; no progress on product cards or header. Host computes
  eligibility; component never pools sellers or derives subtotal.
  Required closed scope (order/seller/parcel) and basis
  (after/before discounts), no silent defaults; absent or invalid
  renders nothing. Recommended basis: after item/order discounts,
  before delivery/COD/wrap, excluding unavailable, cancelled,
  gift-card and digital lines; basis line always available and
  mandatory visible when a discount is present. Integer poisha
  throughout; absent fee is pending, never free or zero. Multi-parcel
  never aggregates into one bar: summary count plus one row per
  parcel, partial qualification first-class, price-summary carries
  per-parcel delivery rows with reason. Threshold and fee are a
  per-zone pair; zone unknown with varying thresholds hides the bar
  behind a neutral add-address line, never the cheapest zone; zone
  flip shows was/now and checkout acknowledgement if a fee appears.
  Free-delivery coupon state replaces bar and remaining amount and
  names code, scope and method; a discount coupon dropping the cart
  below threshold must state net effect (saving, shortfall, fee, net
  saving). Static bar, no pulse, shimmer, confetti or colour
  escalation; banned copy includes almost-there, hurry, unlock and
  loss framing; no countdown and no filler-item pushing inside the
  component. Patch in place, announce only threshold crossings,
  debounced, no toast. Progressbar carries exact poisha values and a
  whole-template valuetext; forced-colors and RTL rules apply. Hide
  when cart empty, no programme, ineligible, already free for another
  reason, pending/invalid, final payment step, or order placed.
- Variant selection depth: bz-variant-picker stays the single-axis
  primitive; new bz-variant-selector composite owns the axis/variant
  matrix, computes availability, resolves the selected variant and
  emits a complete snapshot. Seller is never an axis; availability
  scope is disclosed. No invented size defaults; empty array
  honoured; stable unlocalised IDs; duplicates or unknown references
  render error/unavailable, never a partial matrix; cap three axes.
  Closed kinds size/colour/capacity/pack/text. Colour is swatch plus
  visible name, fancy name plus plain family, two-tone diagonal,
  pattern SVG plus word, hex-only swatches. Size carries measurement
  sublabel; capacity and pack show full price and unit price; pack is
  not quantity. Chip price delta only exact against a named base;
  incomplete-selection headline is a range over purchasable
  completions only. Not-made versus out-of-stock are distinct:
  not-made stays selectable and clears invalidated later axes with
  announcement; out-of-stock is disabled with reason, focusable, with
  recovery path. No default selection except URL/deep-link, exactly
  one purchasable variant, or explicit host default that resolves
  purchasable. Bangladesh size systems structured (alpha, inch, UK/EU
  shoe, age, free); measurements cm internal, inch-first display;
  free size must carry a measurement envelope or a not-provided
  warning; one-size-fits-all is validator-banned. Image switching by
  role, preload on hover/focus, missing variant image keeps generic
  with a photo-shows caption; CSS recolour of a photo is banned.
  Required error only after buy attempt, error-summary wording
  identical, focus to first missing group, no shake. One tab stop per
  axis, roving tabindex, disabled options arrow-focusable with reason
  announced. Canonical URL is the variant id; resolved variant is the
  single source for price, stock, delivery and quantity max.
- Gallery zoom and media inspection: split inspection out of the
  gallery. bz-image-gallery owns browsing (inline stage, swipe,
  thumbnail rail, source separation, honest captions); new
  bz-media-viewer modal owns pinch/pan zoom, keyboard zoom,
  fullscreen, video and spin. Gallery alone still works: tap emits an
  open intent and falls back to bounded inline zoom, never a dead tap.
  Hover magnification lens, autoplay/muted-loop video, auto-rotating
  360 and upscale-into-blur zoom are rejected. Media model replaces
  images: id, kind image/video/spin, src/srcset/thumb/zoom sources,
  alt, caption, source seller/buyer/brand/stock/render/illustration,
  relation exact/sample/representative, edited flags including
  AI-generated/AI-enhanced disclosure that cannot be suppressed,
  dimensions, variant association, verification tier, poster,
  duration, captions, spin frames and coverage. Legacy items
  normalise to source unknown with no source chip; empty media
  renders no-photo art with no nav, zoom or counter; a failed item
  stays in sequence as an error tile so the count never lies. Stage
  is 1:1 contain fit; visible 44px zoom chip; no hover zoom. Swipe
  axis-locked with rubber-band ends, no wrap-around, ends disabled
  with reason. Variant mismatch shows a photo-shows caption. Viewer
  is a native dialog on the overlay stack; zoom steps 1/1.5/2/3,
  double-tap anchored, pinch and wheel continuous; honest maximum
  never upscales past 1:1 device pixels, and at full resolution zoom
  controls disable with reason. Pan clamped so the product cannot be
  lost; gesture state machine idle/swipe/pan/pinch/dismiss; downward
  dismiss only at fit scale; no item change while zoomed. Keyboard
  zoom/pan/item model with mode announcements; focus returns to the
  exact invoking node. Fullscreen hidden where unsupported.
  Thumbnails 56-64px, full opacity, selected ring plus bar plus
  aria-current; vertical rail at wide containers; no plus-N
  truncation. Buyer and seller media grouped with labelled divider,
  scoped counters, All/Seller/Buyer filter with exact counts, empty
  buyer state never substitutes seller photos; buyer media never the
  default hero; report emits an event, component never hides media.
  Video requires poster, preload none, no bytes before explicit play,
  native controls with caption tracks. Spin earns the 360 label only
  at full coverage, frame count stated, synthetic frames disclosed.
  Quality info line states only host facts; image weight caps and
  loading discipline per performance budget; save-data and slow
  networks reduce prefetch, never information access.
- Rating distribution display: bz-review-summary is a data-integrity
  surface first. One verified-delivered denominator drives average,
  stars, histogram, negative-share line and photo count; filtering or
  sorting the list never recomputes it. Authoritative input is the
  five-count distribution; average, total, percents and negative
  share are derived in-component; no host-supplied average attribute.
  Invalid counts render unavailable, never a partial histogram.
  Container-query layout: two columns wide, stacked narrow; reading
  order heading, scope sentence, average, histogram 5 to 1, negative
  callout, aspects, photo strip, chips, sort. Histogram rows are
  44px toggle buttons with check slot, numeral plus 14px SVG star,
  track, percent and exact count; fill is marigold for all rows, no
  valence colouring; selected state is ring plus check plus weight.
  Fill width is exact share of total, never max-normalised; minimum
  4px sliver only when count is positive; integer percents by largest
  remainder with honest less-than-1 and greater-than-99 forms.
  Average numeral one decimal, capped at 4.9 unless every review is
  five stars (symmetrically 1.1 floor), stars fill from the exact
  unrounded value. One hand-built SVG star path replicated
  everywhere; filled star marigold plus darker stroke meeting 3:1,
  unfilled star border-strong stroke; fractional fill exact and
  logical-direction aware; below 14px use one star plus numeral.
  Negative-share callout triggers at 25 percent or more two-star-or-
  below with total at least 20 and negative count at least 5, sits
  above the histogram, states exact percent and counts, offers a
  filter action that syncs row pressed state; bimodal prefix when
  ratings split; never a positive-spin variant. Aspect ratings max
  four, each with its own count, visually distinct 0-5 scale in
  primary teal, host order preserved, too-few-ratings text under
  ten, seller aspects under a separate subheading. Zero, zero-
  verified, small-sample (percents suppressed to 9, caution line to
  49) and unavailable states are all distinct; zero never renders
  0.0 or empty stars. Star filter multi-select OR, host-controlled,
  denominator invariant, status line shows showing N of M. Chips
  mirror facets; sort stays separate; product-list minimum-rating
  language never reused. Photo strip headed with exact count and
  source scope, max 12 thumbs plus exact plus-N filter tile, broken
  image falls back to no-photo art. One visually-hidden summary
  sentence; bars aria-hidden with row names carrying percent and
  count; Bangla templates, lakh grouping, bidi isolation, RTL fill
  from inline-start.
- Sort UX: sort is a closed vocabulary with host obligations, not a
  free-form dropdown. Native select stays; new bz-results-toolbar
  carries count, sort, mobile filter entry and sponsored/stale
  notices. Canonical values relevance, best-selling, price-asc,
  price-desc, rating, newest; host subsets and localised labels
  allowed, canonical value never attached to a different key; custom
  values require a description. Labels name the actual key:
  best-selling states metric and window, never popular; rating states
  weighting; price label carries basis. Unavailable sorts disabled
  with reason; deterministic tie-breaks ending in stable id;
  randomised order banned outside labelled curated rails. Sponsored
  only inside relevance or curated rail, per-card chip plus toolbar
  disclosure, never in explicit sorts. Default is surface-declared;
  invalid value renders error/unavailable, never the first option;
  precedence URL, host value, surface default. Clear-all never
  resets sort; one price basis for filter and sort; rating filter is
  raw average while rating sort is shrunk score, hint states both.
  Toolbar count exact, lakh-grouped, scope-labelled; sort change
  resets page, scrolls to results top, keeps focus, one announcement;
  stale results stay visible and marked; failure reverts the select
  and keeps old order. Mobile native select, sticky toolbar, filter
  and sort split row at 48px, current value always visible, sort not
  duplicated in the filter sheet. Rating key is Bayesian-shrunk over
  verified-delivered reviews only, raw average banned, no-rating
  sorts last never zero. Price sort is landed total only when zone is
  known and every delivery exact, otherwise item price for the whole
  set; bases never mix; pending never zero or free; coupons and EMI
  excluded and the hint says so. Newest key is first-published
  timestamp; edits and restocks never reset it; paid bump is
  sponsored. URL carries canonical sort only, omitted at default.
- Pagination versus infinite scroll: infinite scroll is banned as a
  library pattern on every current surface. Pagination is the
  canonical state model for public, linkable, goal-directed surfaces;
  load-more is the canonical presentation for sequential, personal
  and embedded lists and the mobile presentation over pagination in
  the search/category hybrid. One new bz-load-more primitive; rework
  bz-pagination-bar with no mode attribute; no results-list
  container, host recipe documented in Patterns. Batch sizes:
  products and wishlist 24, reviews and Q and A 10, orders 10-20,
  notifications 20; rails capped with view-all, never an endless
  feed. Pagination uses real anchors from an allowlisted href
  template, fixed slots (7 desktop, 5 compact), ellipsis
  non-interactive, targets at least 44px, range text only with real
  totals, invalid totals render nothing, out-of-range page never
  silently clamped, controlled activation never mutates page.
  Load-more states idle/loading/end/error host-driven; determinate
  bar only with a real total; error keeps loaded items with retry;
  end replaces the button with status plus actions; no fetch or
  IntersectionObserver inside. Hybrid URL stays paginated, append
  uses replaceState with anchor item id, pagination bar present from
  the first batch, footer reachable after every batch, nothing
  auto-loads near the footer. Back and scroll restoration recipe with
  batch cache keyed by results URL and filter hash. Counts exact
  only when the backend is exact; approximate counts labelled and
  disable exact affordances; dedupe by product id, cursor
  recommended. Every page crawlable even under mobile load-more.
  One polite live region per list, host-owned, outside the busy
  container. Caps on appended DOM with pagination continuation;
  virtualisation rejected; prefetch on intent or idle only, never on
  save-data or slow networks.
- Header and navigation IA: bz-market-header becomes a layout-and-
  triggers shell with slotted panels; one new standalone
  bz-category-menu. Header owns sticky host, rows, badges and
  disclosure triggers, not mega-menu, account, notification or
  location picker internals. Desktop anatomy: utility strip scrolling
  away, sticky main row (logo, location, search, wishlist, bell,
  account, cart), category row collapsing on scroll. Mobile: logo,
  bell, cart, full-row search, location chip only when set or
  pricing-dependent; wishlist and account in bottom nav; compact
  sticky state retains search. Checkout variant is logo, help and
  step slot only. Category mega-menu is disclosure navigation, not a
  menu role; click plus hover intent, touch first tap opens, Escape
  returns focus, one panel at a time on the overlay stack. Location
  states unknown/set/unserviceable/pending; never an IP guess shown
  as chosen; current-location only on explicit tap with privacy copy.
  Account state guest/signed-in/pending replaces free text; guest is
  phone-first sign-in with no competing register; pending reserves
  space, never flashes sign-in then name. Bell signed-in only by
  default; badge absent means unknown, dot means unread, exact count
  capped visually at 99 plus with exact accessible count. Badge
  grammar shared across header, bottom nav and compare tray: cart
  total units, wishlist distinct entries, notifications unread; same
  host source, never disagreeing; absent unknown, zero confirmed
  empty, invalid never clamped to zero; singular/plural templates;
  pulse once on increase only. Search stays primary on every
  surface; icon-only collapsed search rejected. Language segmented
  control with own-script labels, no flags, numerals separate.
  Sticky host publishes header-height tokens; compaction with
  hysteresis, never hide-on-scroll, focus inside a collapsing row
  defers compaction. Skip links host pattern, landmark control,
  unique nav labels. Logo is a custom inline SVG bazaar arch over
  river-wave mark, wordmark real text, home-href lockup link,
  favicon and showcase use the same mark.
- Footer trust and legal: bz-market-footer rebuilt as a data-driven
  identity and accountability surface; every claim, credential,
  channel and link renders only from complete host data; absent or
  invalid renders nothing. Newsletter is a separate
  bz-newsletter-signup composed into a named slot. Fixed region
  order: assurance strip (max three claims), main grid (identity and
  contact, link columns, engage block), payment row, legal row,
  regulatory and bottom bar; empty regions omitted entirely. Trust
  claims use a closed kind vocabulary and render only with
  guarantor, scope, limit, remedy and policy href; visible line
  composed from the four parts, no free-text headline bypass.
  Banned unqualified vocabulary validator-enforced, including secure
  payments, easy returns, 100 percent safe or genuine, trusted by
  millions, fast delivery, fair prices and nationwide COD slogans.
  Payment chips use closed kinds mapped to generic pay icons; host
  label may name the provider in plain text; no logos, brand colours
  or letter tiles; COD scope note and EMI terms link enforced.
  Legal links use closed kinds, version and effective date only from
  data, Bangla legal items first-class with lang and hreflang, legal
  row always visible never accordioned. Legal name distinct from
  brand; address labelled by function; DBID primary credential, trade
  licence with issuer and validity, expired licence suppressed, TIN
  and BIN opt-in only, never NID or licence images. Contact channels
  closed kinds with per-channel structured hours in Asia/Dhaka; 24/7
  only when asserted per channel; no computed open-now badge; call
  cost stated; complaints distinct from support. App links only for
  real listings on official store domains, text link with generic
  icon, no store badge artwork or invented ratings. Newsletter
  consent unchecked and separate, channel-specific, double opt-in
  state honest, discount terms adjacent. Social links closed kinds,
  original geometric marks, domain must match kind, handle shown,
  no follower counts without as-of date. Copyright from host data,
  never client-clock year or brand substitution; region note scoped,
  blanket VAT-included banned. Href allowlist for every link field;
  rejected items omitted, never dead text. Container-query layout,
  mobile accordions for link columns only, every row at least 44px,
  fictional demo identity labelled with placeholder credentials.
- Mobile bottom navigation depth: canonical five destinations in
  fixed order Home, Categories, Cart, Wishlist, Account; wishlist
  fourth so Account keeps the terminal slot; no raised centre FAB;
  six items rejected; seller chat and notifications live elsewhere;
  slot identity stable across auth states. Host may omit down to
  three; more than five, duplicate ids or unknown structure rejected
  by validator. Item schema id, label, icon key, href, badge; icon
  keys closed, categories is a 2x2 rounded grid, cart/heart/account
  path data shared with header. Mobile header keeps logo, search and
  bell only so badges have one source. Badge kinds count and dot are
  semantically distinct: cart count only, wishlist dot only, account
  dot only, home and categories never badged. Count zero or absent
  hides; invalid hides; unknown distinguishable from confirmed zero
  in the host contract; visual cap 99 plus, accessible name exact.
  Accessible name from a visually-hidden span, not an aria-label
  override; badge updates patch in place; pop once on increase; nav
  owns no live region. Active value is an item id, absent or none
  means no current destination; unknown id renders none, never Home;
  exactly zero or one aria-current; pill plus filled icon plus weight
  so state is never colour-only. Selection event cancelable with id,
  href and previous id; no self-activation when href present;
  re-tapping active emits nothing. Labels always visible, 11px
  minimum in rem, reserved Bangla line-height box, canonical short
  Bangla labels designed against 320px; large text scale grows the
  bar. Contained mode default, fixed mode production chrome with
  safe-area insets on all sides, published bottom-bar-height token,
  viewport-fit cover required, bar hides while the virtual keyboard
  is open without content jump. Hide-on-scroll banned by default;
  optional attribute only for long browse feeds if ratified.
  One-sticky-bar claim protocol on a shared registry: place-order bar
  over buy bar over compare tray over bottom nav, shared geometry
  tokens, focus moves to equivalent control or heading, toast offset
  clears the bar. Real anchors with allowlisted href; host router
  owns history. Landscape compact row, foldable slot caps, fixed mode
  hides where header navigation takes over, contained mode never
  self-hides.
- Promo-banner ethics: structured gated claim first; new
  bz-campaign-slot arbitration surface because frequency, hierarchy,
  rotation and dismissal are page-level. Numeric or benefit claims
  require structured fields: claim kind, percent or amount, cap,
  minimum spend, eligibility, code-required or auto-applied,
  stacking, starts-at and ends-at with offset, terms href. A numeric
  claim lacking qualifiers does not render its number; it degrades to
  the neutral heading only. Disclosure row with eligibility,
  minimum, cap, code and absolute end in Asia/Dhaka sits in the same
  visual block, minimum 12px, full text colour, never tooltip or
  terms-link alone; slot content cannot slot away disclosure,
  sponsored label, personalisation reason, countdown or dismiss
  control. No invented defaults; absent heading renders nothing,
  absent CTA renders no CTA. Campaign slot priorities: service and
  safety alerts outrank all, owned entitlement only in cart and
  checkout, then marketplace hero, category or seller, then
  sponsored; page caps one hero plus one slim and one countdown;
  promo, toast and interstitial never co-present; cart and checkout
  suppress marketplace and sponsored tiers. Frequency is host data;
  impression event once per campaign version per session at real
  visibility; no beacon, analytics or fingerprinting; insertion in
  flow with reserved height, no pop-in, no interstitial. Up-to
  claims need appreciable-number substantiation against the lowest
  price in the prior 30 days; proposed floor at least 10 percent of
  eligible items at the maximum, otherwise lower the headline.
  Dismissal requires campaign id and version, cancelable, persistence
  opt-in with one namespaced local key expiring at campaign end;
  dismissed version never re-renders; material change is a new
  version disclosed as changed; dismissal is never a negative
  personalisation signal; confirm-shaming banned; marketplace and
  sponsored tiers always dismissible. Countdown only inside or
  adjacent to the banner it bounds sharing campaign id; orphan and
  evergreen adjacency banned; expired banner and countdown expire
  together. Personalisation requires a closed reason vocabulary and
  plain adjacent sentence; bare for-you copy banned; personalised
  price never above public price. Sponsored requires sponsor name,
  label before heading, cannot mimic the marketplace hero. Auto-
  rotation banned by default; any carousel is a separate controlled
  component with pause, stop on interaction, and never in cart,
  checkout or the LCP slot. Reserved heights prevent layout shift;
  dismissal and expiry resolve synchronously before first render.

## Batch 8 completion (seats 81 and 86)

- Coupon and voucher system: two new components bz-voucher-card and
  bz-voucher-wallet; bz-coupon-box redesigned as the checkout
  composition point (applied vouchers, picker slot, code entry last).
  No separate offer-card: bank, seller, marketplace, free-delivery
  and cashback offers are one entity with orthogonal benefit, funder
  and scope fields. The library never evaluates eligibility, never
  computes a discount from a percent, and never decides stacking
  policy; the host supplies evaluated state and realised amounts in
  integer poisha. Vocabulary ratified: voucher is the entitlement
  instance and user-facing umbrella noun; coupon code and promo code
  are synonyms for the typed string only; promo is a campaign and
  never implies a redeemable code; gift cards, store credit and
  loyalty points are tender or balance, never discount rows; cashback
  is post-purchase credit, never subtracted from today's total.
  Closed fields: benefit percent/fixed/free-delivery/cashback, funder
  marketplace/seller/bank/brand/payment-provider, scope
  all/seller/category/product/delivery, host stack-group, lifecycle
  state collectable/collected/usable/applied/pending/ineligible/
  invalidated/expired/used/revoked/locked. Ineligible is not invalid;
  expired is not used. Voucher card is the one rendering everywhere
  (wallet, picker compact, seller page, collect rail, payment-offer
  line), money attributes integer poisha with explicit suffix, terms
  disclosure a 44px button because terms are part of the claim.
  Wallet is a composition shell: exact counts, host-controlled filter
  tabs, slotted cards, reason-aware empty state without extending the
  closed empty-state kinds; sorting contract usable-by-realised-
  saving, then expiry, then smallest gap, expired/used collapsed
  last; never rank by headline percent. Coupon-box collapsed
  disclosure carries applied saving or usable-for-this-cart count,
  never raw wallet total; expanded order applied rows, picker, code
  entry last; host-controlled, never clears or applies locally.
  Price-summary replaces single discount with named discounts rows in
  application order plus a separate non-subtracted cashback row;
  pending discount shows checking with no amount and total not-final;
  no client-side clamping hiding host arithmetic errors.
  Payment-picker gains an offer object on the method card; free-text
  badge deleted as an offer vehicle; method change revalidates
  vouchers. Collect-then-apply: collecting claims the entitlement,
  does not apply it or guarantee eligibility; collect-by and use-by
  are distinct absolute deadlines; guest account gate renders before
  the tap; collected-but-ineligible stays visible with reason; expiry
  moves to used/expired group, never silent deletion. Eligibility
  copy names the exact basis, eligible subtotal and gap; progress bar
  only with known same-scope subtotal at checkout. Realised saving
  leads, formula second; cap binding stated with the uncapped figure;
  percent never appears pre-cart without cap and minimum in the same
  line. Stacking presentation only: exclusive group radio, stackable
  groups checkboxes, replacement announced with was/now saving before
  confirmation, combination preview pending until host confirms, warn
  if a combination yields less than a single voucher. Absolute expiry
  in Asia/Dhaka, relative phrasing supplement only inside 72 hours,
  no ticking countdown on a card. Auto-apply default is suggest-only;
  host-enabled auto-apply only for collected or public vouchers,
  visible with one-tap remove, consumption at order placement, never
  for typed codes, never preselecting a payment method to chase an
  offer, never voucher-adjusted card prices for uncollected vouchers.
  Error taxonomy structured reason codes with whole-template
  messages; typed-code not-recognised deliberately merges unknown,
  other-account and revoked to prevent enumeration; every error
  states the money effect; a failed attempt never removes an applied
  voucher. Any cart, zone or payment-method mutation moves an applied
  voucher to pending revalidation, then was/now announcement or
  invalidated-kept-visible with the gap to restore; never a silent
  total change. Funder named as guarantor; seller voucher minimum and
  saving scoped to that seller's parcel. Cashback copy states amount,
  funder and host window, not deducted today; fees and discounts
  separate rows never netted. Code entry paste normalisation strips
  whitespace and zero-width characters, folds Bengali digits,
  preserves case in the emitted value unless host declares
  case-insensitivity; Enter submits the code only. Showcase demo one
  coherent labelled fictional scenario teaching the cap; validator
  bans theatre vocabulary and percent-without-cap fixtures.
- Mobile filter UX: bz-filter-panel becomes one facet engine with two
  presentations, inline (desktop, immediate-apply) and sheet (mobile,
  draft-and-apply), plus new bz-filter-chips for applied state above
  results. Host sets presentation explicitly; the component never
  sniffs viewport width. One facet DOM tree total, moved between
  inline container and native dialog; duplicating facet markup is
  banned; relocation between sidebar and toolbar slots preserves
  applied and draft state, disconnect never resets. Sheet anatomy:
  drag-handle zone, sticky header with active count and 44px close,
  scrollable facet region, sticky footer with clear-all text button
  and 56px primary apply; near-full height; drag-to-dismiss only
  from handle/header, never the scroll region; overlays and inerts
  bottom nav; sheet height tracks visualViewport so apply bar and
  focused price input stay above the keyboard. Opening deep-copies
  applied into draft; sheet edits mutate draft only; apply commits
  and emits exactly one change event with value, previousValue and
  origin. Every non-apply close discards without a confirmation
  dialog and emits a discard event carrying draft and retained
  applied state so the host may offer undo; silent draft retention
  across opens banned. Clear-all inside the sheet clears draft only
  and stays open; inline has no draft; presentation switch with a
  dirty draft shows a pending-apply bar, never silently drops or
  commits. Result count is host-fed with pending and unavailable
  states and a sequence token; stale count responses ignored; pending
  apply label shows spinner and no number, never the previous count
  as current; ready label exact lakh-grouped count, never compacted;
  zero results stays enabled and applies into the empty-state
  recovery ladder; unavailable shows plain label with no spinner
  theatre. Facet counts null omits, zero disables with reason except
  a selected zero stays deselectable; disjunctive faceting is the
  documented host contract. Generic facet schema with stable ids,
  closed group kinds multi/single/toggle/rating/price; absent or
  invalid schema renders empty/unavailable, never invented
  categories; host order authoritative, never re-sorted while open.
  Recommended BD group order: delivery and payment, price, category,
  brand, rating, category attributes, seller, discount. First six
  values shown with show-more; selected values promoted into the
  visible set; search-within-facet above twelve values with
  Bangla/Banglish folding. No dual-thumb price slider in v1: host
  preset chips in integer poisha plus custom min/max inputs, one
  price selection at a time, 16px numeric text inputs with Bengali
  digit normalisation, empty means open bound never zero, min-greater
  -than-max inline error blocks price apply with draft intact, bounds
  distinct from selection. Chips render applied state only, group-
  qualified labels, 44px remove targets, mobile single scrolling row
  without plus-N truncation, removal applies immediately with focus
  to next chip or trigger. Clear-all exactly three surfaces with
  distinct semantics: sheet footer, chips row end, empty-state
  recovery. Native dialog focus trap; initial focus on sheet heading,
  return to trigger with results-heading fallback, never body; count
  patches never move focus. Render once, patch in place, one
  delegated listener, no virtualisation, content-visibility on
  below-fold groups. URL grammar owned by the component as pure
  helpers, host owns router and history; draft never touches URL;
  apply and chip removal each push one entry; sheet open pushes a
  history state so Android back discards; popstate patches silently
  with no change emission; unknown facet ids in shared links surfaced
  in the results summary. All strings overridable whole templates;
  icons by key; disabled values muted text plus reason, never
  opacity alone.

## Batch 9 integration (seat 93; seats 94-100 pending)

- Toast and notification depth: boundary locked — toast is a
  transient echo of the user's own action or a reversible-action
  window; if losing it loses information it is not a toast. Actionable
  and money-state facts belong to alert/inline/error-summary;
  durable world-events (order status, seller messages, subscribed
  price drops, refund milestones) belong to a notification centre /
  inbox; push is a delivery channel for subscribed inbox content,
  never a separate stream or default marketing surface. Error kind
  kept but echo-only: it may mirror a failure simultaneously rendered
  persistently at its source, never sole carrier, never payment,
  order, OTP, coupon, stock or money facts. Queue: visible cap 3
  desktop, 2 mobile; FIFO queue max 5; overflow drops info then
  success, never warning or undo-bearing; undo/warning preempt queued
  info/success; dropped toasts emit dismissal reason overflow. Dedupe
  by host key updates in place with visible exact count, timer
  extensions capped at 3, no re-announcement unless kind escalates.
  Closed kinds success/info/warning/error with hand-built SVG icons
  plus visually-hidden kind word; warning is not a marketing severity
  dial. Duration from content: 5s base, grapheme-scaled to 10s cap,
  action-bearing minimum 5s, undo fixed 10s everywhere with host
  restorable-window contract, warning 8s minimum, error echo 8s
  minimum. Timer runs only while document visible, not hovered,
  focused or touch-held, and no modal covers the stack; pause
  refcounted across sources, resume uses remaining time. Persistent
  duration-zero only for warning/error-echo, max one at a time, never
  success/info/marketing; nothing survives navigation except inbox.
  Max one action per toast, 44px, verb-plus-object label; navigation,
  undo, and safe-idempotent retry only. Dismissal reasons closed:
  timeout, close, action, swipe, programmatic, replaced, overflow,
  clear. Placement single bottom-inline-end, logical properties,
  bottom offset clears safe-area plus published bottom-bar height;
  z from token scale registered on overlay stack, below modal
  dialogs; non-urgent toasts queue while a modal is open, undo
  generated inside a modal must be visible inside it (mechanism open:
  slotted stack vs popover top layer); checkout suppresses
  info/success except undo and rollback. Swipe dismiss toward
  inline-end with threshold, never from action/close, never the only
  path; entry/exit transform and opacity only; no progress bar or
  countdown ring on toasts. Focus never stolen; focusLatest method
  plus documented host shortcut pattern; dismissal of a focused toast
  follows the focus-return fallback chain, never body. Two separate
  visually-hidden live regions: polite for success/info/warning,
  assertive only for error-echo and rollback; one announcement per
  user action page-wide — if the source surface announces, the toast
  is visual-only or does not exist. Success-confirmation patterns:
  add-to-cart in place first, toast only when badge/drawer not
  visible, deduped per product+variant; coupon confirmation inline
  with realised amount, toast only when applied elsewhere; copy
  inline label swap, never both; wishlist no toast except first guest
  save and rollback; address/OTP/quantity inline only; order placed
  is confirmation panel plus inbox, never toast-only; removal undo
  toast is the highest-value job. Notification centre components
  bz-notification-centre/list/item slotted into header; grouping by
  order/parcel thread and by seller conversation; material
  transitions only, exceptions first and push-eligible; badge grammar
  per header ruling; load-more batches of 20. Frequency caps are host
  policy stated in preference copy: marketing toast max one per
  session and none in cart/checkout; push caps per category with
  quiet hours for non-transactional. Push permission ethics: never
  prompt on load, header, banner or first visit; soft prompt only
  after a user-initiated value moment stating what and how often;
  decline remembered with long cooldown, never a negative signal,
  never circumvented via another surface; granular categories with
  offers default off and separately consented; no pre-checked boxes,
  no confirmshaming. Bangla whole-template copy table supplied for
  toast and inbox strings. API: push with key/kind/title/message/
  action/duration returning id, invalid kind or empty content returns
  null with no toast; events bz-toast-action, bz-toast-dismiss
  (cancelable for close/swipe), bz-toast-update with previousValue;
  show alias deleted at breaking release; component never formats or
  computes money. Size tier 3.5KB gzip.

- Reduced motion and vestibular safety: three-class law recorded per
  pattern — essential information (state change identical in both
  modes; movement never the only signal), essential feedback with
  decorative interpolation (end state instant under reduced), and
  decorative (removed entirely, including displaced end states such
  as hover lift becoming an instant jump). WCAG 2.3.3 adopted as
  library policy, 2.2.2 and 2.3.1 hard floors. Reduced means replace,
  not speed up: no same-slide-faster, no duration shrink as the only
  mechanism for spatial patterns. Per-pattern contract: drawer/sheet
  instant appear/disappear with identical geometry, focus, inert and
  swipe; toast instant insert/remove with identical timing and undo
  window; badge pop removed, count patches in place; skeleton static
  flat blocks, no gradient stripe; countdown ticking text identical
  in both modes, milestone announcements only, ended state text
  labelled never filter-only; rails and carousels scroll instantly,
  no auto-advance ever; gallery swipe tracks finger then cuts, zoom
  step instant with anchor preserved, no inertia; accordion instant
  with chevron swap, height animation banned; hover transforms
  absent entirely under reduced; spinner static arc plus status text;
  progress instant fill to exact value; route transitions instant
  swap; menus instant; timeline pulse deleted in both modes;
  compact-on-scroll header instant class swap; no shake anywhere.
  Direct-manipulation exception: finger-tracked drag, pinch and
  native scrolling permitted 1:1 with zero lag-smoothing and cut to
  end state on release — no momentum, fling, spring or settle.
  Hover, auto-advance, parallax, animated scroll-to-top and FLIP
  reordering are not exceptions. Hard bans in all modes: parallax,
  auto-rotating carousel/360, autoplay motion video, background
  video, marquee, confetti, flying add-to-cart, shake, bounce or
  overshoot easings, large-surface scale, zoom-on-scroll, ken-burns,
  animated gradients on large surfaces, any flashing. Quantitative
  guardrails: large-surface translation at most 300ms once per user
  action, small-element translation at most 12px, UI scale 0.95-1.2,
  infinite animations only from allowlist skeleton sweep and spinner
  rotation, paused offscreen and on hidden document. Detection:
  media query inside shadow DOM is primary; host override attribute
  motion auto/reduce forces reduction, deliberately no full value
  countermanding an OS reduce setting; canonical replicated reset
  block plus duration tokens collapsing to 0ms under either trigger,
  validator enforces trigger parity. Showcase toggle System/Reduce
  only, persisted, URL-overridable, Bangla label, precedence explicit
  Reduce over OS reduce over full, toggle can only add reduction.
  Animation property allowlist transform and opacity; paint feedback
  instant or at most 150ms never on large surfaces; layout, filter,
  shadow and background-position animation banned. Known defects to
  fix: showcase unconditional smooth scrollIntoView calls, wishlist
  hover scale not reset under reduced, drawer reduced coverage gaps,
  no-op reduced blocks deleted, shimmer converted to transform
  overlay with offscreen pause, skip-link top to transform. CI:
  static validator for trigger coverage, property allowlist, infinite
  allowlist, hover-transform resets and banned patterns; browser
  matrix motion by scheme by viewport asserting zero durations and
  no animation names under reduce and end-state parity of geometry,
  focus and labels across modes.
- Colour-vision-safe palette: directed palette is defensible because
  load-bearing distinctions are not hue-only; risks concentrated in
  semantic-set separation, dark mode convergence, accent reuse, and
  forced-colors absence. Semantics distinguished by icon shape first,
  word second, lightness third, hue last: success check in filled
  disc, warning triangle with bang, danger cross in disc or octagon,
  info i in outlined circle. Fixed lightness rank per semantic held
  in both themes; tint surfaces never carry state meaning and are
  exempt from pairwise separation precisely because icon, heading
  word and border edge carry it. Redundant-encoding law: every
  colour-marked state also marked by icon shape, text label, pattern,
  position, weight, underline or filled-vs-outline; two cues minimum
  for money, stock, error and selection. Stock dots never alone and
  shape varies by state; count badges move off marigold to primary
  fill; category tints decorative only within a narrow lightness
  band, never encoding state; charts single-hue with value labels,
  multi-series by pattern plus direct labels; swatches name plus
  check badge plus border-strong ring; savings and free amounts text
  colour with sign and label, never semantic-coloured money; inline
  links persistent underline, nav links underline on hover and focus;
  selection survives greyscale; progress reached state check plus
  words, not green alone; required marker shape plus accessible name.
  Focus ring never marigold or semantic family; double-ring geometry
  is itself the signal; tested against surface, muted, primary fill,
  sale fill and media backgrounds in both themes, normal and
  simulated. Dark mode: semantic pairwise lightness separation at
  least 10 where states co-occur, dark primary bluer and darker than
  dark success, dark warning a distinct token from marigold, soft
  tints checked simulated. Forced-colors: every component carries a
  forced-colors block; forced-color-adjust none banned except swatch
  discs and product art with border and name; selected Highlight,
  stars and histogram readable, shadow meaning gets border fallback,
  focus Highlight outline, icons currentColor inherit system
  colours. CI two layers: token-pair matrix with documented
  simulation matrices asserting contrast normal and simulated,
  confusable-pair separation or named redundant-encoding exemption,
  rank order light equals dark, no identical semantic tokens;
  screenshot simulation contact sheets plus forced-colors and dark
  Playwright passes. Palette targets: primary teal deeper and bluer;
  success yellow-green paddy lighter than primary by at least 12
  lightness; danger clear red mid-dark, never sale or wishlist;
  sale brick-wine darker and bluer than danger by at least 10;
  warning burnt amber deeper than marigold by at least 15; marigold
  stars only; info preferably no separate hue, primary-soft plus
  icon; saved token differs from danger and fill state is the cue.
  Minimum luminance separation law: alternative-state colours
  confusable under any simulation differ by at least 12 lightness
  light and 10 dark, or carry two non-colour cues and a named
  exemption; below 8 banned even with cues.

- Low-end devices and slow networks: degradation removes cost, never
  access — same prices, stock truth, delivery charges, COD terms,
  checkout path and order status at every level; loss order is
  prefetch, animation, image resolution, above-fold image count,
  illustration detail, background refresh. Capability signals read in
  trust order saveData as command, prefers-reduced-data as
  enhancement, effectiveType for prefetch/image decisions only never
  displayed or gated on, deviceMemory for batch/animation richness,
  hardwareConcurrency tie-breaker only, online events optimistic and
  confirmed by a real request. One copied capability helper under
  200B gzip in components that need it; data-saver host override wins
  both ways; signals never leave the device by default; absence of
  signal means full experience; connection changes stop prefetch
  without tearing down rendered content. Four-level ladder L0 full,
  L1 frugal (no speculative prefetch, image candidates capped,
  static shimmer, visible-only countdown), L2 data saver (smallest
  adequate image, on-demand thumbs and zoom with size stated, no
  background refresh with checked-at label and manual refresh,
  illustration never a silent replacement for a requested photo), L3
  offline (cached shell and last-known catalog with staleness labels,
  queued safe actions, order/payment never pretend). Per-file gzip
  tiers are also parse budgets with raw caps per tier; no synchronous
  heavy work or layout reads in connectedCallback; attribute JSON
  payload caps in the API manifest; batch caps are memory caps;
  long-task and total-blocking budgets at throttled CPU. One shared
  adoptedStyleSheets stylesheet per module with style-element
  fallback; dynamic values in custom properties, never regenerated
  stylesheet text; content-visibility on list-item components with
  focus and find-in-page verified; delegated listeners; teardown of
  listeners and timers audited. Image discipline: srcset/sizes API
  with correct slot sizes, exactly one fetchpriority-high image per
  page never lazy, below-fold lazy async decoding, reserved
  aspect-ratio, host byte caps per slot, AVIF/WebP/JPEG order with
  JPEG floor, failed image renders no-photo art plus alt and keeps
  gallery count, not-loaded image at data-saver shows alt plus load
  button with approximate size, decode dimensions capped to slot
  times device pixel ratio. Route manifests with gzip sums against
  the 35KB cap; non-critical components load on intent, never
  speculatively at L1/L2; intersection lazy-definition host recipe
  with reserved geometry and real light-DOM fallback content so slow
  or failed JS degrades to a readable page; host caching contract
  versioned immutable component files, brotli, near-zero repeat-visit
  library bytes. Library ships no service worker; documented host
  contract precaches shell and route components, stale-while-
  revalidate catalog with staleness ceiling, image cache cap with
  LRU eviction, never cache payment/OTP/order/authenticated
  responses, update prompt never force-reloads mid-checkout. Queued
  safe actions only (wishlist, save-for-later, notify-me, address
  draft, helpful vote) with honest saved-on-this-phone copy and
  inspectable queue; order, payment, coupon redemption and stock
  reservation never queued as done; offline checkout preserves cart
  and states not-placed. Retry only idempotent work with host
  idempotency keys on order/payment; exponential backoff with jitter,
  attempt honesty, working cancel; suggestions never retried; OTP
  send never auto-retried; read timeouts to failure-with-retry,
  order/payment submit timeout to unknown with check-status primary,
  money state in words, status polling backoff, never copy-written
  as non-charge. Per-surface page-weight budgets as CI gates and host
  contract; checkout and tracking carry no decorative images;
  warm-cache repeat visits under 50KB. System font stack with Bangla
  faces appended, taka glyph span, optional subset webfont documented
  with ceiling and never blocking paint. One infinite animation per
  viewport; shimmer and pulse static at L1 and below; no
  backdrop-filter ever; solid sticky surfaces. DOM and decode
  ceilings, viewer holds current/previous/next decoded images, leak
  gate mount-unmount heap bound. No polling loops; status refresh on
  visibility regain and manual tap with updated-at label. Guest
  persistence host recipe: versioned keys, ids and price-at-save
  only, caps, validated reads, honest empty state on corruption,
  session-only address drafts, device-versus-visit copy matching
  reality. CI profiles slow-3G low-end primary gate, 2G/data-saver
  usability gate, regular 4G regression, desktop unchanged; byte and
  request gates exact, timing gates median-of-three. Showcase proven
  at slow-3G, usable at 2G, per-route byte readout.
- Privacy with no tracking: four-class contract — Class A never
  (analytics, beacons, fingerprinting signals, cookies, cross-site
  identifiers, precise location, contacts, clipboard reads, keystroke
  timing, any network request of its own including error reporting
  and version checks); Class B opt-in component-owned persistence
  for non-personal preferences and campaign dismissal only, default
  persist nothing; Class C host-owned personal data rendered and
  intent-emitted only, never stored or fetched by the library; Class
  D sensitive transient (OTP, phone, address, search query, coupon
  code, payment identifiers) memory-only, never reflected to
  attributes, never persisted, emitted once at intent, marked
  never-log. Shadow DOM is not a privacy boundary and docs say so;
  pseudonymous ids are not anonymous; no invented privacy claims or
  policy links. Storage inventory closed: namespaced bz:v1 keys with
  versioned expiry envelope, no PII ever including hashed, fail
  silent with storage unavailable, shared-device honesty sentence
  mandatory where host persists guest state, clear-all enumerable
  across every bz:v1 key plus host guest data, logout offers clearing
  device-saved guest data, sessionStorage only for non-sensitive
  draft UI state, no storage as identity and no library helper
  minting device ids. Event payload minimisation with sensitivity
  class per event in the registry manifest; identity first, nothing
  the host already knows, display names removed; Class D events
  never-log with address-submit the only phone/address carrier,
  otp-change length only, per-keystroke search documented do-not-log;
  no reflection of Class D values; redaction pattern shipped as
  documentation; showcase readout redacts Class D detail. URL bans:
  phone, name, address, OTP, coupon code, email, payment references,
  order-id-plus-phone, coordinates, cart/wishlist contents and
  consent tokens never in query or fragment; search query permitted
  as host choice with documented warning; share links opaque,
  expiring, revocable, private by default. Cross-origin anchors
  noopener noreferrer, components do not set target blank except
  kind-demanded, host Referrer-Policy obligation documented, no
  library-injected tracking parameters ever. Images default
  referrerpolicy no-referrer; host re-hosts or proxies seller/buyer
  media, rejects tracking pixels, strips EXIF and re-encodes, never
  email-hash avatar services; lazy loading as privacy, video preload
  none, no preconnect to third-party hosts; alt minimisation. Location
  explicit tap only, one-shot, precision minimised to locality,
  manual selection equal-status, never in events beyond locality id
  or Class B storage. Guest is not anonymous; display-name
  minimisation for reviews, Q and A and seller chat; identity change
  clears or re-scopes device state. Consent unchecked, separate,
  channel-specific, withdrawable in the same surface family, never
  bundled with account, checkout, OTP or voucher collection;
  personalisation opt-out actually stops ranking, no personalisation
  from Class D data without explicit consent; library sets no
  cookies and ships no consent banner. Form fields carry stated
  purpose; no email, date of birth, gender, NID or survey fields in
  checkout/address; autocomplete correct per field and off where
  sensitive; optional never blocks or nags; saving an address is a
  separate explicit choice. Masking table for phone, address,
  mobile-banking account, order id, email and OTP on shared devices;
  reveal explicit tap, auto-remask, copy only on explicit action,
  masking is presentation not security. Screenshot surfaces minimise
  and stay honest, no fake protection claims, no PII in toasts or
  page titles. Host obligations documented in a privacy doc with
  data-inventory template, Bangladesh context at pattern level
  explicitly not legal advice, retention and subprocessor honesty.
  Showcase demo data fictional and labelled, no real-looking complete
  phone/order/tracking ids, storage disclosure, no analytics. CI
  static bans on storage/network/cookie/geolocation/notification/
  service-worker APIs and external URLs in components, Class D
  reflection ban, event manifest sensitivity checks, image and anchor
  policy checks, fixture PII bans; runtime network allowlist
  same-origin only, cookie jar empty, storage limited to disclosed
  preference keys, typed sensitive values absent from readout, toasts,
  title, URL and storage.

- Screen readers with shadow DOM: the composed flattened tree is
  what assistive tech sees; internal semantics exposed at host
  position, slotted nodes at slot position; host carries no tabindex,
  role or aria-label by default except form-associated hosts and
  internals-set states. IDREFs never cross shadow boundaries —
  labelledby, describedby, controls, owns, activedescendant, label
  for, headers and fragment hrefs resolve intra-root only, failure
  silent; cross-boundary naming via mirrored aria-label templates,
  slotted text in name computation, or ElementInternals string forms;
  element-reference reflection not depended on in v1. Aria-owns
  banned library-wide; activedescendant only in the combobox with
  input and options in one root, options never slotted from light
  DOM. DOM order is reading order; visual reordering never diverges.
  Form components: formAssociated with attachInternals, setFormValue,
  setValidity anchored internally, reset/disabled/restore callbacks,
  external label names host via internals.labels, internal and
  external names from one string source. DelegatesFocus only for
  single-primary-control components (sort-select, quantity-stepper,
  coupon-box, search-bar); multi-control composites manage internal
  focus landing on checked option or first empty OTP box. Native
  radios and checkboxes styled as cards preferred wherever option set
  is form data; button-radio only where disabled-with-reason
  focusability requires it, with full APG keyboard pattern. Error
  association: describedby hint always, error only when present,
  aria-invalid removed when valid, field errors as describedby text
  plus one summary announcement, never per-field assertive alerts;
  required indicated natively and in label template. Live regions
  stable, rendered once, mutated in place, never inside a re-rendered
  subtree; one polite region per component maximum, assertive only
  for blocking errors; toast two stable regions polite and assertive;
  countdown visible boxes aria-hidden with milestone-only polite
  updates plus absolute end as text; skeletons aria-hidden with
  container aria-busy; clear-then-set for repeat announcements;
  whole overridable templates with named placeholders. Focus
  retargeting: overlay stack stores exact internal node or
  host-plus-internal-selector; native dialog inside root with
  labelledby to internal heading, focus return fallback chain,
  patch-in-place so focused nodes survive data changes. Product card
  one stretched-link action named by product, wishlist and add named
  with product context. Gallery thumbnails plain buttons with
  aria-current, counter as text. Slotted content keeps light-DOM
  semantics; promo heading always component-rendered, slot
  supplementary only; logo lockup name from content, no aria-label
  override, no interactive descendants in logo slot. Name-from-content
  discipline: no aria-label duplicating visible text, label-in-name
  preserved for voice control, visually-hidden prefixes where needed,
  distinct names for input versus submit, visible Min/Max labels.
  Price and rating accessible names via visually-hidden spelled-out
  templates with visual glyphs aria-hidden; role text banned. Every
  heading-bearing component gets heading-level 2-6 plus none, with
  documented defaults; showcase demonstrates correct nesting,
  validator checks outline order. Landmark labels unique and
  collision-proof; footer columns heading plus list; labelled
  sections drop region semantics unless landmark opt-in; header and
  footer elements one instance per page; skip links host pattern
  only. List semantics preserved under flex layout via roles or
  wrappers; price-summary definition list or label-then-amount rows;
  compare table real table in one root; timeline steps carry
  visually-hidden state text. Combobox APG listbox-popup: options
  rendered once per result set, patch selected and activedescendant
  only, expanded/autocomplete attributes, polite result-count status,
  grouped options inside root. Decorative SVG aria-hidden and
  focusable false with no title or role; informative SVG role img
  with template name, default hidden where adjacent text carries
  meaning; glyph leaks deleted in icon migration; icon-only buttons
  must have name templates; avatar and card image alt empty beside
  names, informative alt in gallery. Language: resolved locale sets
  lang on component root container; Bangla aria-labels real Bengali
  script reviewed by a Bangla speaker, never Banglish or
  machine-guessed; accessible names spell currency word, percent,
  rating and date templates; badge exact count in name; OTP digit
  templates; accessible numeral system matches visible text.
  Cross-reader law: native element first, ARIA only to fill gaps, one
  tab stop per composite except OTP and form fields, every state in
  attributes never colour or glyph only, focus never moves on data
  patch. Forced-colors block in every component with system colours,
  selected outline plus check, focus never shadow-only. CI: Playwright
  aria snapshots per component state including Bangla, axe with
  documented rule set and stated limits, behavioural focus/live-region/
  combobox/label/outline assertions, static validator rules for
  cross-root IDREF, aria-owns, role text, icon naming, heading-level
  and forced-colors presence; manual reader matrix per release
  recorded with versions, snapshot pass never reported as
  screen-reader verified.

- Verification plan and emoji-audit method: one shared text-scan
  module used by validator source scan and browser-check rendered
  scan so rules cannot drift; zero dependencies, Node Unicode
  property escapes, Unicode and ICU versions printed in CI header.
  Layered decode-and-rescan: raw UTF-8 with invalid UTF-8 and BOM
  rejected in product files, percent-decoded data URIs, HTML entity
  decoding, JS and CSS escape decoding, literal fromCodePoint and
  fromCharCode arguments evaluated and scanned, non-literal arguments
  hard fail. Hard-fail rules: emoji presentation, extended
  pictographic minus allowlist, variation selectors anywhere,
  regional indicators, skin-tone modifiers, keycap combiner, tag
  characters, ZWJ unless both neighbours in allowed script ranges
  and never adjacent to a pictograph, range backstops independent of
  ICU version. Text-glyph icon ban by named list plus structural
  rule: element whose entire trimmed text is one or two
  non-alphanumeric glyphs inside a button, link, aria-hidden span or
  icon slot is an icon and must be inline SVG; CSS content glyphs
  banned except counters, quotes or empty; ASCII plus and minus
  banned as sole button content, legal in prose and phone/amount
  contexts. Allowlist closed per-codepoint with context and reason
  as reviewed data, no inline suppression comments: taka sign in
  currency contexts, middot separator never sole content, em and en
  dash, copyright only in legal line, degree only after number,
  ellipsis only pagination/range typography, quotes, Bangla block
  including digits and combining marks, Arabic-Indic digits in tool
  test vectors only. Bangla conjuncts pass via virama and neighbour
  rule; scanner reports grapheme cluster, file, line, column and code
  points, never printing the glyph into CI logs; host-supplied
  content out of scope, icon-typed fields in scope by manifest key.
  Scope every tracked file plus filenames; CI tool output ASCII-only
  PASS/FAIL; commit messages in pushed range scanned. Test-vector
  fixture positive and negative run against the scanner itself every
  CI run. Rendered scan walks light DOM and every shadow root after
  load and interactions, collecting text nodes, aria-label, title,
  placeholder, alt, value, document title and pseudo-element content
  for icon/button/link selectors, identical scanner. External-resource
  scan hard-fails external subresources, CSS import/font-face/url
  beyond same-repo paths, JS network APIs in product/showcase, data
  URIs zero in components and recommended zero in showcase with local
  hand-built favicon file, hardcoded external demo URLs; exact-string
  allowlist for SVG namespace and navigation links; runtime proof
  every browser request same-origin. Icon conformance: canonical
  manifest as data with key, namespace, viewBox, canonical body,
  hash, filled and RTL-flip flags; embedded-subset drift check
  extracts each component icon, normalises, hashes, compares to
  manifest; unknown key, mismatch, unused embedded icon or undeclared
  alias fails. Geometry checks viewBox per family, stroke exactly
  1.8, round caps and joins, fill none except filled allowlist,
  currentColor only in core icons, no text/image/foreignObject/
  gradient/filter in core icons, aria-hidden and focusable false,
  CSS sizing from scale. Icon-key-only attribute validation against
  manifest in defaults, snippets and demo data; raw SVG or non-key
  value fails; unknown key runtime fallback exercised. Contact sheet
  generated in CI from manifest at multiple sizes, light and dark,
  RTL pairs, forced-colors, screenshotted into artifact, never
  committed. Single-file proof static per file plus runtime
  standalone fixture: each component copied alone outside the repo
  tree, minimal and rich examples mounted, defined, rendered, zero
  console errors, zero network beyond the one file, rendered scan
  clean, thumbnail captured. Registry becomes machine-readable API
  manifest with closed attribute types, properties, slots, events
  with detail schemas, icon keys, states, examples and size tier;
  validator cross-checks both directions observedAttributes, literal
  event names and detail keys, bubbles and composed required,
  cancelable only where declared, dynamic event-name construction
  hard fail, grammar checks, snippets parse with valid attributes and
  icon keys and exact demo arithmetic, README checked per attribute
  and event not tag substring. Budgets: per-file gzip tiers assigned
  in manifest, library total, showcase shell and detail, route
  components, deterministic gzip, token-alias spend tracked against
  baseline. Contrast token matrix as data with every declared pair,
  known-failure rows explicit, raw hex outside alias block fails,
  primitive references and unused aliases fail, semantic token cap.
  Breakpoint allowlist container thresholds in components, viewport
  width queries banned in components, forced-colors block required
  where colour conveys state. Motion greps property allowlist, no
  transition all, token durations and easings, keyframe allowlist,
  infinite only spinner/skeleton with offscreen pause, reduced-motion
  block wherever animation exists, banned pattern names. Physical-
  property grep with logical properties required. Banned-copy greps
  two tiers hard-fail phrases and review-flag words with reviewed
  allowlist entries; free requires reason field in structured data.
  Browser-check matrix core gate cells mobile and desktop light
  English LTR reduced-motion, extended dark, Bangla, RTL,
  forced-colors, motion-on end states, small-mobile, system-dark;
  per-cell console, page, failed-request, same-origin, overflow,
  rendered emoji, link scheme and dead/broken assertions including
  shadow DOM; controls derived from manifest interaction declarations
  so new components cannot ship unexercised, each interaction asserts
  declared event once with detail schema and focus preservation;
  screenshots per cell with manifest of route, viewport, theme,
  language, direction, motion, forced-colors and commit SHA, uploaded
  always, no pixel-diff gate until owner approves baselines. Live
  Pages verification: Pages build runs validate and browser-check
  before upload, uploads only showcase payload, build marker meta
  with commit SHA injected; verify-live job fetches live URL with
  propagation retry, asserts 200 and marker equals deployed SHA,
  hash-compares every served file against repo at that SHA, asserts
  no external subresource, runs live smoke subset; deploy green
  without verify-live green reported deployed-unverified. Workflow
  hardening permissions, timeouts, concurrency, lockfile with npm ci,
  action pinning policy. Final report numbers enumerated: commit,
  CI/Pages/verify-live run ids and conclusions, component and fixture
  counts, emoji files/strings/hits/vectors/Unicode versions, external
  violations and request counts, icon manifest and drift, API counts
  and mismatches, sizes, contrast rows and minima, grep violations
  and allowlist counts, browser cells/assertions/errors/overflow/
  links/screenshots, live marker and hash matches, honest limits and
  owner verdict status.

- Keyboard navigation patterns: native first — native link, button,
  checkbox, radio, select, details and dialog models are never
  re-implemented; custom keys only for composites. One tab stop per
  composite widget (radiogroups, tabs, menus, rails, galleries,
  toolbars, OTP group); navigation landmarks are not composites and
  every link is a tab stop. Tab order equals visual order equals DOM
  order; no positive tabindex anywhere, validator-enforced; slot
  placement is a keyboard decision. Arrows move inside widgets with
  preventDefault on handled keys only; Tab, browser shortcuts and
  text-field keys never intercepted outside the field's own model.
  Selection follows focus only where cheap and reversible; where
  selection triggers network, navigation or money, arrows move and
  Enter or Space commits. Disabled options focusable-with-reason via
  aria-disabled and roving inclusion, never the disabled attribute;
  genuinely unavailable actions may disable but focus is moved
  deliberately if they hold it. Focus never lost to body by the
  library's own doing; every patch, removal, disable and close has a
  named destination. Tab-stop budgets per surface: skip link first,
  header eight stops, category rail one roving stop, product card at
  most three stops with stretched link, product-detail core purchase
  path at most twelve stops, modal trap contains only its controls,
  checkout stripped of nav and promo, sticky chrome in tab order
  once in place with bottom nav at end of DOM, repeated actions
  labelled by context with product or entity name. Roving inventory:
  category rail semantics picked per variant (tile link no roving,
  chip filter roving manual activation, never mixed); variant picker
  one stop per axis arrows move and select purchasable, disabled
  arrow-focusable not selectable; gallery thumbnail rail one stop,
  stage one viewer-trigger stop, prev/next removed from tab order;
  rating input clear-to-zero key and arrows based on focused star;
  delivery and payment reference roving plus Home/End and disabled
  focusability; future tabs APG automatic or manual by panel cost;
  category mega-menu disclosure navigation never menu role, true
  action menu roving with type-ahead; combobox activedescendant with
  Home/End, PageUp/PageDown and return-to-typed-text at both ends;
  native radios kept where styling allows; quantity stepper three
  stops, Enter commits and stays focused, no blur to body; OTP one
  roving stop entering at first empty box, Tab exits group, last
  digit never auto-submits without visible verify action; pagination
  anchors tabbed through; toasts never steal focus, no global toast
  shortcut, destructive actions keep persistent undo affordance.
  Canonical keymap per component type table is Phase 2 law; Enter
  versus Space native timing, any hand-written Enter/Space handler is
  a smell flagged by validator along with role button on non-buttons
  and tabindex zero on headings or groups without composite model.
  RTL: horizontal arrows follow logical direction, vertical never
  flip; inline-next is ArrowRight in LTR and ArrowLeft in RTL across
  rails, chips, thumbnails, gallery, rating, tabs and horizontal
  radiogroups; direction read per keydown, never cached; Home and
  End logical; keyboard, swipe and icon flip agree on next; OTP
  group stays LTR with explicit dir; stepper sides swap by logical
  layout with labels carrying meaning. Escape closes exactly one
  topmost layer via the overlay stack registry; combobox popup
  consumes Escape before surrounding dialog cancel; coupon and facet
  disclosures are inline content not Escape-closable; toasts and
  promo never consume Escape; search two-stage Escape closes popup
  then clears query, documented and overridable; non-modal panels
  close on Escape, focus leaving and outside click without trapping.
  Focus retention: patch in place, replacement captures focus
  identity key plus caret and restores same key, else next sibling,
  previous, group roving stop, section heading, invoking trigger,
  never body. Disabled-while-focused controls use aria-disabled so
  tab position never changes with value. Overlay return fallback
  chain invoker, same focus-key in landmark, landmark heading or
  primary control, main heading. Removal focus to next equivalent
  control, undo returns focus to restored item. Initial focus per
  overlay type, never autofocus on page load. Scroll-padding for
  sticky chrome so focused elements are never obscured; focus ring
  double construction consistent offsets; forced-colors focus
  outline; switch and voice control require every action a real
  focusable control with visible label matching accessible name.
  Keyboard-only complete journeys browse to checkout are acceptance
  tests in CI.

## Phase 1 close

All 100 planner/researcher seats completed and integrated above.
Phase 2 designer seats design against this record; open decisions
named per seat are ratified inside Phase 2 design specifications or
explicitly deferred with reason. Scope ruling for Phase 2: the gate
requires the existing 32 components redesigned and live; new
components proposed in research are designed in Phase 2 and built in
Phase 3 only where they replace or complete an existing surface
without diluting the gate, prioritised by the Phase 2 scope audit
seat. No release or tag is created.
