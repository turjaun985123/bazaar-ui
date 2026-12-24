# BazaarUI redesign — Phase 2 design integration

Each designer seat writes one specification under docs/redesign/design/.
This file integrates batches into binding decisions for later seats and
for Phase 3 appliers. Where specifications conflict, the ruling here
wins and is named as a reconciliation item for the audit seats.

Canonical-source ruling: colour-light.md and colour-dark-cvd.md are the
canonical colour token values. Token literals appearing in other
foundation specs (buttons, inputs, badges-chips, cards-surfaces,
icon-geometry-logo placeholders) are interface illustrations only;
appliers take values from the canonical colour tables. Token-name or
token-count disagreements between seats are reconciled by seat 85
(token alias pattern) and audit seat 97, inside the semantic cap of 52.

## Batch 1 — foundations (seats 1-12, complete)

- Colour light (seat 1): 41 semantic colour tokens, warm rice-paper
  surface tiers, river teal primary #09555B, brick-wine sale #7C1D2E,
  jam-violet saved, semantic text/fill/on/tint splits, marigold accent
  narrowed to star/histogram fill only, warning bright burnt amber with
  dark ink on-text, info ratified as no hue (primary-soft plus icon
  plus kind word), category tints narrow lightness band, computed
  contrast matrix all text pairs at least 4.73:1 and non-text at least
  3.45:1, CVD delta-L floors met. Budget flag: 41 colour plus 3
  existing non-colour leaves 8 of 52 for non-colour additions.
- Colour dark and CVD (seat 2): 41 dark tokens, elevation by
  lightness ladder inset to overlay, soft tints color-mix with static
  fallbacks, family lightness rank identical light/dark, primary
  bluer and darker than success, warning distinct from marigold,
  contrast minima text 4.75:1 non-text 3.04:1, Machado severity-1.0
  simulation system with confusable-pair table and named exemptions,
  redundant-encoding law, standalone dark precedence and three-state
  Light/Dark/System toggle. Known limit: on-danger non-text/large
  only, destructive button is danger-tint plus danger-text.
  Reconciliation: seat 2 reserves 11 tokens for non-colour semantics
  against seat 1 leaving 8; seat 85 settles the final count.
- Spacing and layout (seat 3): 4px-base spacing scale as one token
  family, control heights clamped in-token at 44px floor, named
  containers only with threshold allowlist, product grid 2/3/4/5/6,
  compact card below 168px, checkout two columns at 900, filter
  sidebar 256px at 1024, exact sticky chrome heights and published
  header/bottom-bar/scroll-padding tokens, safe-area symmetric gutter
  rule, density restrictions, overflow and Bangla truncation rules,
  surface ASCII patterns, validator rules V1-V9.
- Radius, shadow, elevation (seat 4): radius scale xs4/sm8/md12/lg16/
  xl20/sheet24/pill/round with component mapping, border widths
  hairline/emphasis/strong, separation decision matrix tier vs border
  vs shadow, shadow levels 0-4 exact light/dark, no shadow animation
  (pre-painted layer opacity plus translate), selected is inset ring
  plus second cue never elevation, skeleton and media corner rules,
  forced-colors per level, list items elevation 0 always.
- Typography (seat 5): system stacks with Bangla faces structurally
  appended outside host font variable, mono restricted to IDs/codes,
  tabular numerals, numeral default ratified Latin for price/OTP/
  phone/IDs and Bengali for prose counts/dates, 22-role type scale
  with Latin and Bangla line-heights, only 3 host type tokens, floors
  protected by max(), weight/tracking/case rules with Bangla resets,
  price hierarchy and taka span anatomy, grapheme-safe truncation,
  scaling behaviour, accessible-name template interface, specimen spec.
- Motion (seat 6): duration tokens 0/120/180/240/300 collapsing under
  reduce, four easing curves, transform/opacity allowlist with three
  sanctioned exceptions, 20 per-pattern specs with reduced behaviour
  and end-state parity, concurrency budget, direct-manipulation
  spatial thresholds, canonical dual-trigger reset block, validator
  and browser-matrix rules, System/Reduce toggle, low-end perf
  attribute contract, Phase 1 defect closure map.
- Focus and forced-colors (seat 7): double ring 2px inner plus 3px
  outer, 5px footprint, inset variant for clipped contexts, near-
  opposite luminance token pair guaranteeing a visible band on any
  background, focus-visible decision table, programmatic-focus ring
  mechanism, clipped-container clearance rules and scroll-padding
  formula, per-element indicators, forced-colors closed system-colour
  vocabulary with all-32-component mapping, forced-color-adjust ban
  with closed swatch allowlist, validator and Playwright spec.
- Buttons (seat 8): closed six variants primary/secondary/ghost/
  danger/sale-context/link-button, sizes 44/48/52/56 min-block-size,
  pending preserves label/width/amount with aria-disabled not native
  disabled, success-echo host-confirmed only, icon-only allowlist and
  name template, group DOM order law, buy/add hierarchy, place-order
  amount-in-label with pending-fee rule, Bangla minima, replicated
  pattern block with hash drift check, validator rules BTN-01..16.
- Inputs (seat 9): field anatomy and spacing, required and optional
  both rendered, full state system light/dark/forced-colors, control
  types incl. number-as-text never type=number, native select chevron
  path, custom-drawn checkbox/radio/switch over native inputs,
  adornments and bidi rules, error summary system, validation timing
  state machine and stable error-code catalog, autocomplete/inputmode
  table, canonical replicated pattern, CI rules.
- Badges and chips (seat 10): shape carries meaning before colour,
  13-kind taxonomy, badge grammar absent/zero/invalid/99-plus/dot,
  exact geometry, token pairs with computed contrast, sale-area
  budget about 2.1% of mobile viewport, icon-wrapper anchoring, 44px
  hit-layer construction, selected never colour-only, chip-row
  overflow fades, stacking bans and per-surface caps with eviction
  priority, pop-once interface, naming templates, replicated CSS.
  New-chip window ratified: first listed within 14 days.
- Cards and surfaces (seat 11): five surface tiers with dark lightness
  ladder, borders vs shadow per context, product card fixed grid
  tracks body 204px so grids align across missing data, four capped
  badge slots, nine card variants with reserved rows, states incl.
  greyscale-safe selected, compact card and list-row variant, section
  panels, divider rules, skeleton box-for-box mapping, performance
  contract, measurable acceptance gates. Surface hexes are interface
  only per canonical-source ruling.
- Icon geometry and logo (seat 12): 24 viewBox live area and keylines,
  corner/stroke/gap/optical-correction language, size scale and detail
  budget, filled-variant closed allowlist with identical-silhouette
  construction, RTL flip registry, key grammar, manifest format with
  SHA-256 drift check, exact ICONS embedding helper, generic fallback
  dashed-square path, logo mark pointed bazaar arch plus hanging lamp
  dot plus river wave with exact monochrome and two-tone path data,
  favicon derivation, wordmark lockup, six exemplar icons with exact
  paths. Two-tone hex fallbacks are placeholders bound to canonical
  colour tokens.

## Batch 2 integration (seats 13-24, icons and illustration)

All 12 seats completed; 24 spec files, 17,187 lines total. Exact SVG
path data delivered for: core nav/commerce 19 outline + 8 filled
(seat 13), core actions 28 (seat 14), status/trust 25 (seat 15),
category A 9 (seat 16), category B 12 (seat 17), payment 11 incl.
6 pay- marks (seat 18), empty scenes A 6 (seat 19), empty scenes B
5 + error overlay (seat 20), product art 10 exact bodies + 10
recipes + 4 view compositions, 24-key closed prod- vocabulary
(seat 21), filled variants 12 + media 10 (seat 22), manifest and
contact-sheet spec with provisional 132-entry registry (seat 23),
promo/trust illustration 4 hero scenes + slim/inline + 3 trust spots
(seat 24). Zero emoji verified per file by each seat.

Coordinator rulings on cross-seat conflicts (binding on later seats):
- R1 cart RTL: cart and cart-fill FLIP (seats 12/13/22); the Phase 1
  never-flip directive is superseded.
- R2 naming: categories is canonical (not categories-grid);
  grid-view is a distinct action key.
- R3 error glyph: error-cross octagon, outline only; no error-disc,
  no semantic-filled error variant.
- R4 share: tray-style share canonical; no share-forward key.
- R5 core count: provisional core-62 cap is stale against delivered
  keys; seat 85 reconciles the canonical registry count. Named gaps
  settings and more-vertical remain unowned; mail, percent and list
  were delivered. Seat 97 either assigns the two gaps or ratifies
  their absence.
- close vs x: close (seat 13) is the canonical key and body; x
  (seat 14) is removed from the registry as an undeclared alias.
  Appliers migrate x usages to close.
- Filled-base ownership: heart/bookmark belong to seat 13 (seat 22
  attribution to seat 14 is corrected); star/check-disc/
  warning-triangle to seat 15; play to seat 22. Seat 22 filled
  silhouettes are canonical for both states.
- Category count: 21 cat- keys canonical (9 + 12), superseding the
  16 in seat 12/23 counts. Dark category-tint recipes are incomplete
  (seats 16/17 flags); seat 85 extends the dark tint band, appliers
  invent no hues. Selected category is ring + label weight + check,
  never a filled icon (geometry allowlist wins).
- Empty scenes: A arch stage and B tint-disc stage both stand for
  their kinds interim; seat 97 consistency audit unifies or ratifies
  the split. Error reason uses seat 20 overlay + danger frame
  mandatorily; seat 19 warning badge is superseded for error only,
  other reason badges stand.
- promo-/trust- namespace extension (seat 24) accepted into the
  manifest grammar.
- Product art: 10 recipe scenes lack exact bodies; the Phase 3
  product-art applier authors exact bodies from the recipes and
  hashes them into the manifest. Flagged, not hidden.

## Batch 3 integration (seats 25-36, navigation/discovery)

All 12 seats completed (4 failed at first launch with inference rate
limit 429, relaunched smaller and completed; attempts counted in the
ledger). Specs: market-header, category-rail/menu, breadcrumb,
mobile-bottom-nav, market-footer, search-bar, filter-panel/chips,
sort/toolbar, pagination/load-more, flash-sale-countdown,
promo-banner/campaign-slot, results-page pattern. Each carries a
conflicts section with the side taken; recurring drift (focus-inner
token name, chip geometry, badge fill sale vs primary, pop scale,
z-token absence, sponsored placement/tokens) is owned by seat 85
(token/manifest reconciliation) and audit seat 97, with interim
rulings: canonical colour token names win, badge fill primary for
state counts, pop scale 1.2, sponsored chip body-first, category
selected ring+weight+check, grid-only results v1 (no view toggle),
bottom-nav 64px portrait bar, header tablet completeness confirmed
(bottom nav hides from 768 with this header), countdown/banner
expire-together confirmed both sides. No fabricated defaults survive
in any spec; honesty gating is structural (structured claims,
host-fed counts, real deadlines only).

## Batch 4 integration (seats 37-48, product components)

All 12 seats completed in two waves of 6, no failures. Specs:
product-card, price-tag, rating-stars/review-summary, image-gallery,
media-viewer, variant-picker/selector, quantity-stepper, seller-card,
review-card, qa-item, stock-status, wishlist. Honesty is structural
throughout: integer poisha with reference-kind gating (only
lowest-30d earns percent/save), verified-delivered denominator with
exact-share histogram and 4.9 numeral cap, gallery browses/viewer
inspects with honest 1:1 zoom ceiling and unsuppressible AI/edited
disclosure, not-made vs out-of-stock distinct with no default
selection, quantity bounds with binding-limit reasons and no silent
clamp, five seller metrics with adversarial rounding and no
composite, review/Q&A disclosure-before-persuasion and separated
identity/experience/correctness, exact-only stock with freshness
ceilings, wishlist price-change neutrality both directions.
Undelivered icon keys referenced (ruler, rotate-ccw, social-*) and
light soft-token values (sale/saved) are owed by seat 85; interim
fallbacks named in each spec, no hex invented.

## Batch 5 integration (seats 49-60, cart/checkout)

All 12 seats completed in two waves of 6, no failures. Specs:
cart-line-item, cart-drawer, coupon/voucher-card, voucher-wallet,
price-summary, free-delivery-progress, delivery-options,
address-form/book, phone-field, payment-picker, otp/verification,
checkout-section/sticky-bars. Money honesty is structural: integer
poisha, pending never Free/zero, incomplete total never labelled
Total, COD split leads with due-on-delivery, per-parcel ledgers
never aggregated, host totals verified to the poisha with figures
suppressed on mismatch, fee before handoff, PIN never on merchant
page (structural ban), pending-unknown primary action check-status
only, risk-based OTP with Class D code handling, +880 validator
inversion fixed with regression vectors, BD address hierarchy with
landmark-first rural branch, one-page progressive checkout with
attemptable blocked commit and amount-in-label basis taxonomy.
Undelivered keys referenced (coupon/info aliases, briefcase) owned
by seat 85/97; ticket canonical over coupon.

## Batch 6 integration (seats 61-72, feedback/trust/order)

All 12 seats completed in two waves of 6, no failures. Specs:
toast-stack, notification-centre, skeleton/loading, empty-state,
error-summary/alert, order-timeline, order-lookup/status-header,
delivery-slot-picker, return/refund, trust-badge/assurance,
compare-tray/table, newsletter/push-optin. Feedback honesty is
structural: toast is transient echo/undo only (undo fixed 10s, never
sole carrier of payment/order/money failure), notification inbox is
the durable record with marketing excluded from the bell count and
read state host-confirmed only, loading escalates on a fixed clock
with skeleton box-for-box and no indeterminate progress, empty kinds
are closed with error never rendered as confirmed emptiness,
error-summary/alert copy states what happened, effect, next action
and money state with pay-again unrepresentable while unknown.
Order surfaces are exception-first and parcel-scoped: timeline one
parcel one journey with absolute Asia/Dhaka timestamps and no
countdown/percent, aggregate status derived never host-supplied,
guest lookup enumeration-proof with byte-identical failure, delivery
slots absolute-dated with exact capacity or no claim and cutoff
derived, returns/refunds claim-complete (guarantor, window,
condition, cost, remedy) with three refund clocks and COD payout
destination collected without any PIN field. Trust claims share the
footer schema verbatim across three surfaces, glyph-gated, capped
per placement, banned vocabulary normalised and scanned. Compare
offers mode leads with total landed cost only when every part is
exact, no winner scoring anywhere, missing never equals no.
Newsletter/push consent is unchecked by construction, separate per
purpose, frequency-capped or the card refuses to ask, decline
cooldown 90 days, no confirmshaming. Open reconciliations owned by
seat 85 / audit 97: header bell wording vs marketing exclusion,
more-vertical/settings undelivered keys, empty-scene stage split,
compare add affordance vs product-card tab-stop ban, minimised
compare pill vs one-sticky-bar, trust footer glyph mapping
(award/verified-seal vs shield-check), claim expiry extension
adoption in footer, phone purpose `lookup` ratification, newsletter
decline height asymmetry, Bangla banned-vocabulary and decline
closed set speaker review.

## Batch 7 integration (seats 73-84, showcase)

All 12 seats completed in two waves of 6, no failures. Specs:
shell/IA, home, components index, component detail, foundations
colour, foundations icons, foundations type/spacing, patterns,
demo data, global toggles, docs search, responsive. The showcase is
a hash-routed lazy documentation shell; every count, value and
claim on every page is generated from manifests or gated on a named
CI validator, never typed. Home hero uses the claim-free
promo-seller-shop scene, quickstart is copy-a-file (no package, no
CDN), no download/star/testimonial numbers anywhere. Components
index lists 72 cards (32 shipped + 40 proposed, verified against
disk), proposed never shows live preview or import snippet, static
schematic previews by default with live opt-in capped. Detail pages
are one generated template from the API manifest, presets primary
and shareable, bounded manifest controls second, event log with
Class D redaction, stage at real container width never scaled.
Foundations colour/icons/type pages show both themes and both
scripts always, values resolved at runtime, copy copies names/keys
only. Patterns admitted by evidence: six (results, product detail,
compare, cart, checkout, order tracking), refused patterns named
with their home, no coming-soon. Demo data is one fictional world
at a fixed disclosed demo now with a demo clock, integer poisha,
five-count rating distributions, exact cart arithmetic, disclosure
on every surface. Global toggles: five axes, URL > persisted > OS
> default, URL never persists, chrome and stage flip together,
numerals three-option (Default/Latin/Bengali), Bangla coverage
counted and unreviewed counts as untranslated, RTL labelled test
mode. Docs search: one client-side generated index, deterministic
tiers, no recents persisted, overlay and page share one engine.
Responsive: viewport decides shell chrome, container width decides
page layout, closed threshold allowlist, 320px floor proven per
page, gate viewports 390x844/1440x900 as assertions, screenshot
artifact viewports specified with no pixel-diff gate before
user-approved baselines. Open reconciliations owned by seat 85 /
audit 97: taxonomy group count (shell 7 vs index 9 vs home 6),
shell query-key registry extensions, manifest schema extensions
(family/variant fields), token inventory/budget, header drop
ladder, container placement, home pattern count and rating
specimen, demo-data budget accounting, numerals scope, search kind
parameter.

## Batch 8 integration (seats 85-96, systems)

All 12 seats completed in two waves of 6, no failures. Specs:
token/icon reconciliation, Bangla strings/glossary, numerals/locale,
API manifest, event manifest, validator, browser-check matrix, size
tiers, migration table, docs/README, privacy, route manifests.
Seat 85 settled the token inventory at 49 of 52 slots (41 colour
frozen + 8 non-colour scale families, 3 unspent reserve), derived
light sale/saved soft values by documented recipe with computed
contrast pairs, named z bands, ratified the alias-block template,
and reconciled the icon registry to 172 canonical keys / 180
manifest entries, assigning exact bodies for settings,
more-vertical, ruler, rotate-ccw, briefcase, sun, moon, monitor and
refusing social-*/coupon/info/bolt/x aliases with named fallbacks.
Bangla: strings embedded per component file, shared common keys
hash-checked, unreviewed never renders (labelled English fallback),
~140-term glossary all review-required; reviewed Bangla count is
zero and no Bangla-support claim may be made until native-speaker
review is recorded. Numerals: three classes (money Latin default,
prose follows language, codes always Latin), lakh grouping by fixed
algorithm, replicated bz-num/bz-date snippets hash-checked, verbatim
test vectors. API manifest: closed 39-field schema, authored
semantics plus extracted mechanical facts compared both directions,
nine groups canonical with shell/home as derived rollups. Events:
253 tokens inventoried, 229 canonical, 14 grammar renames, 11
synonyms merged, async veto banned, Class D closed list. Validator:
101 BZV rules, layered decode-and-rescan emoji scanner with closed
allowlist, external-resource hard zero, icon hash drift, token
fidelity, single-file and size checks, banned copy, no inline
suppression. Browser-check: manifest-derived controls, matrix tiers,
keyboard/focus assertions, screenshot artifact with no pixel-diff
before user-approved baselines, verify-live hash comparison, zero
retries. Size: tiers 2600/3500/4500 gzip exact caps plus raw caps,
all 72 tags assigned (20 s / 29 m / 23 l), library cap binds average
utilisation, admission formula for proposed components. Migration:
212 counted breaking rows, one breaking release, no shims, no dual
emission, version recommendation 0.2.0 with 1.0.0 reserved (user
decides, no release ordered). Docs/README: claim register, generated
tables, no external badges, Bangla draft status stated first.
Privacy: four data classes, components zero storage/network/cookies,
Class D structural containment, exact README/showcase wording.
Routes: 9 templates, 51 concrete canonical routes, proposed
components generate no route until shipped, closed query registry.
Remaining ratifications are collected for audit seats 97-100; none
blocks Phase 3 planning, several block specific claims (Bangla,
browser support, conformance) until evidence exists.

## Batch 9 integration (seats 97-100, audits) and Phase 2 close

All 4 audit seats completed, no failures. Phase 2 is complete:
100 designer seats, 100 spec files, 117,945 lines. Consistency
audit collected 808 conflict items across 72 headed Conflicts
sections and disposed of all of them: 76 binding rulings (6
precedence/blanket + 70 deduplicated table rows) and 10 deferred
items with owner and closing evidence (native-speaker Bangla
review, user-eye design verdicts, assistive-tech evidence,
screenshot baselines, Phase 3 measured numbers, version/release,
demo-now cadence, conformance claims). Accessibility audit: 19
findings (4 high, 10 medium, 5 low); highs are zero reviewed
Bangla, unratified axe removal, validator/focus-spec forced-colors
contradiction, and forced-colors mapping covering only the 32
shipped components. Honesty audit: 18 gaps and 80 exact validator
COPY additions; biggest gap is the validator banned-vocabulary
union being narrower than specs claim, plus unscanned runtime host
free text outside trust/newsletter. Scope ratification: of 40
proposed components, BUILD 10 (category-menu, filter-chips,
results-toolbar, load-more, stock-status, sticky-buy-bar,
checkout-section, phone-field, error-summary, order-lookup),
DEFER 29, DROP 1 (variant-selector). Phase 3 seat plan: components
42 + showcase 15 + systems/validator/browser-check 13 + docs/art 5
+ verification/defect-hunt 25 = 100. Verification is the floor and
is never cut; proposed scope cuts first. Bangla ships draft-only
with labelled English fallback until speaker review; version
0.2.0 recommendation is user input only, no tag or release in
Phase 3. Phase 3 builds against the audit-consistency rulings
plus blanket ratification; amendments require a recorded ruling.
