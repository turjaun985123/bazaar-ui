# BazaarUI redesign -- size tiers and performance budget (designer seat 92)

Design specification only. No product code is written here. This spec
assigns every catalogued component to a size tier, defines the one
deterministic measurement every budget uses, reconciles the library
and showcase budgets into a single table, prices the replicated costs
that hide inside a single file (icons, pattern blocks, Bangla strings,
token aliases), sets low-end and slow-network budgets, and defines the
breach process. Phase 3 appliers implement the gates in the validator
(seat 90); the tier value itself is stored per component in the API
manifest `sizeTier` field (seat 88, section 13.2).

Inputs, in precedence order where they disagree:

1. `docs/redesign/research-integration.md` -- performance directive:
   baseline 205,554 raw bytes / 77,294 gzip bytes for the shipped 32;
   per-file gzip tiers labelled 2.6 / 3.5 / 4.5 KB; library total
   100 KB gzip; route 35 KB gzip; shell plus index 60 KB gzip;
   token-alias spend capped at +6 KB gzip library-wide inside the
   existing budgets; image weight caps; CI size gates.
2. `docs/redesign/design-integration.md` -- batch rulings; batch 7
   records the 72-entry catalogue (32 shipped + 40 proposed) and the
   open reconciliations this spec must answer on budgets.
3. `docs/redesign/design/system-api-manifest.md` section 13.2 --
   `sizeTier` is `s` / `m` / `l` mapping to 2,600 / 3,500 / 4,500
   gzip bytes; a tier raise is a manifest diff with audit
   ratification, never a silent budget raise; per-spec figures that
   do not match the tiers are planning estimates and the manifest
   tier is the enforceable budget.
4. `docs/redesign/design/system-validator.md` sections 9.2 and
   conflict C5 -- deterministic gzip (zlib level 9, mtime 0, no
   stored filename), exact byte caps in the manifest, group caps as
   additional manifest declarations, alias spend inside file size
   with no separate exemption.
5. Per-component specs under `docs/redesign/design/component-*.md` --
   the size gates grepped for this spec (section 5 tables every gate
   found, including the ones that conflict with the tiers).
6. Showcase specs -- shell/IA section 7.2, components index sections
   7.4 and 16, component detail section 15, docs search section 3.1,
   demo data section 12, patterns section P9, foundations icons
   section 11, global toggles (pre-paint script at most 2 KB gzip).
7. `system-numerals-locale.md` -- replicated numerals core block at
   most 550 bytes gzip per file, date extension at most 700 bytes
   gzip, inside the per-file budgets.
8. `promo-illustration.md`, `empty-scenes-a.md`, `empty-scenes-b.md`,
   `product-art.md` -- scene catalogue byte caps.

Zero emoji anywhere in this spec or in anything it budgets. No
external anything: every byte counted here is same-origin, hand-built,
and shipped in the repository. A budget that can only be met by
loading something external is a failed budget, not a met one.

## 0. Decisions this slice ratifies

- **D1. KB means 1,000 bytes everywhere.** Tier labels 2.6 / 3.5 /
  4.5 KB are exact caps of 2,600 / 3,500 / 4,500 gzip bytes (seats 88
  and 90 already rule this; this spec closes it for every budget in
  the program). Library 100 KB is 100,000 bytes; shell plus index
  60 KB is 60,000; route 35 KB is 35,000. No budget in this program
  uses 1,024. Audit seat 97 ratifies once, for all specs.
- **D2. The tier is a ceiling, not an allocation.** The sum of tier
  caps for the shipped 32 is 120,500 bytes, which exceeds the
  100,000-byte library cap by design. Both gates bind: a file must
  fit its tier AND the shipped set must fit the library cap. The
  library cap is the binding aggregate; it forces average tier
  utilisation at or below 83 percent for the shipped set. A release
  in which every file sits at its tier cap is a failed release even
  though every per-file gate is green.
- **D3. The 100,000-byte library cap governs a shipped release set,
  not the 72-entry catalogue.** The full catalogue cannot fit
  100,000 bytes at any honest tier assignment: 40 proposed files at
  the smallest tier alone sum to 104,000 bytes of cap, and at the
  measured baseline average (2,415 gzip bytes per file) the 72-entry
  catalogue projects to about 173,900 bytes. Section 4 defines the
  admission formula by which the cap grows, batch by batch, in
  public, with a projected full-catalogue ceiling of 190,000 bytes.
  Nobody raises the cap by editing a number; admission evidence
  raises it (section 10).
- **D4. Every catalogued tag has exactly one tier, assigned in
  section 3.** Counts: shipped 32 = 5 s / 14 m / 13 l; proposed 40 =
  15 s / 15 m / 10 l; catalogue 72 = 20 s / 29 m / 23 l. The
  assignment is transcribed into each manifest entry's `sizeTier`;
  this table is the transcription source and the rationale record.
- **D5. Spec gates that exceed the tier are ruled on, not averaged
  away.** Newsletter/push (4,000 per file, 7,500 pair) and the
  notification trio (4,500 each, 11,000 trio) do not map onto the
  tiers; footer and trust specs exclude embedded icon/spot bodies
  from their tier; empty-state scenes may push past the l tier.
  Section 5 rules each one: split, raise tier with named cost, trim
  scope, or retain a tighter sub-cap. No exclusion from measurement
  survives: everything in the file is counted (section 2.3).
- **D6. Group caps are additional gates, never replacements.** Where
  a family spec budgets a pair or trio, the group cap is declared in
  the manifest alongside the per-file tiers and both must pass
  (validator BZV-ONE-007). A group cap looser than the sum of its
  tiers is deleted as dead text; a group cap tighter than the sum is
  the binding constraint and is reported as such.
- **D7. Replicated costs are priced inside the tier.** Icons,
  button/input pattern blocks, the numerals snippet, Bangla strings,
  and the token alias block each carry a planning allowance
  (section 6) measured by ablation in the CI size report. There is
  no exemption line. A component whose replicated allowances leave
  less than 40 percent of its tier for its own logic is mis-tiered
  or over-scoped, and section 5's ruling process applies before
  code is written, not after CI goes red.
- **D8. Showcase sub-caps are ceilings; the allocation table is the
  gate.** The components-index allocation rows as specified
  (22 + 14 + 8 + 24 + 12) sum to 80,000 bytes against a 60,000-byte
  total. Section 7 replaces them with a binding allocation that
  sums to the total. The same reconciliation is applied to the
  detail route, search, patterns, and the icon manifest route.
- **D9. Degradation removes cost, never access.** On slow networks
  and low-end devices the showcase and components shed prefetch,
  live previews, animation, and decorative art weight in a fixed
  order (section 8.4). They never shed content, controls, honesty
  furniture, or the ability to complete a task. A budget met by
  hiding information from poor connections is a honesty failure.
- **D10. No silent cap edits.** Every cap in this spec changes only
  through the breach process in section 10: named owner, measured
  evidence, alternatives priced, audit ratification recorded in the
  commit. The validator prints every cap and its headroom on every
  run so drift is visible before it is a breach.

## 1. Scope and non-goals

In scope: tier assignment for all 72 catalogued tags; the
deterministic measurement definition; raw-byte caps; library total
scenarios; showcase route budgets reconciled into one table; icon,
pattern, Bangla-string, and alias cost accounting; low-end and
slow-network budgets; image and art weight; the breach process;
measurable acceptance checks.

Out of scope, owned elsewhere and only referenced here: the
validator's rule implementation (seat 90, BZV-ONE-007 and the size
report format); the manifest schema (seat 88 -- this spec requests
one schema extension, the group-cap declaration, in section 5.4);
icon path data and the icon manifest (seat 23, seat 85
reconciliation); demo entities (demo-data seat); host-side image
pipelines (section 8.3 gives host guidance caps, not library gates,
because hosts own their product photography); runtime performance
profiling beyond the byte and node budgets in section 8 (motion seat
owns the low-end attribute contract).

## 2. The one measurement

Every budget in this program is measured the same way. A size figure
produced any other way is not comparable and must not be quoted in a
commit, a spec, or a release note.

### 2.1 Deterministic gzip definition

- Algorithm: DEFLATE in a gzip container, zlib level 9.
- Header: mtime 0, no stored filename, no comment, no extra field;
  OS byte fixed by the zlib version in the pinned CI Node (22).
  The validator prints Node, zlib, Unicode, and ICU versions in its
  header (seat 90 section 3.2) so a compressor change is visible in
  the log that judged the commit.
- Input: the exact bytes of the file as committed, UTF-8, LF line
  endings, no BOM, final newline present. No minification, no
  whitespace stripping, no comment removal before measurement: the
  file a host copies is the file that is measured. Readable source
  is a feature of this library; gzip already prices whitespace
  honestly, and a minified measurement would let unreadable code
  pass a budget meant for readable code.
- Output counted: total gzip container bytes, header and trailer
  included. The 18-byte container overhead is part of every file's
  cost because it is part of every transfer.
- One file, one measurement. Component files are never concatenated
  before measurement: hosts import files individually, each transfer
  pays its own container and dictionary reset, and a concatenated
  figure would flatter the library by sharing a dictionary no host
  ever gets. The library total is the sum of per-file gzip sizes,
  never the gzip of the concatenation.
- Showcase payloads are measured per delivered file the same way,
  then summed per route per section 7's counting rules. A route
  figure is a sum of named files; the CI report lists the files.

### 2.2 Raw caps

Gzip alone can hide pathological source (a 40,000-byte file of
repeated text gzips small and parses slowly on a low-end phone).
Each tier therefore also carries a raw cap, derived from the
baseline ratio (205,554 raw / 77,294 gzip = 2.66) with headroom:

| Tier | Gzip cap (bytes) | Raw cap (bytes) | Implied ratio at both caps |
|---|---|---|---|
| s | 2,600 | 7,000 | 2.69 |
| m | 3,500 | 9,500 | 2.71 |
| l | 4,500 | 12,000 | 2.67 |

Both caps must pass. The gzip cap is primary (it prices transfer);
the raw cap is a parse-cost and reviewability guard. A file that
passes gzip and fails raw is carrying repetition that should be a
loop, a table, or a deletion -- the fix is restructuring, not a cap
raise. Library raw total for the shipped 32 is reported but not
capped separately; the per-file raw caps sum to 325,000 bytes and
the baseline is 205,554, so the aggregate has room the per-file caps
already police.

### 2.3 What is counted, what is not

Counted, with no exceptions:

- Everything in the component file: template, styles, alias block,
  embedded icon bodies, pattern blocks, strings tables (English and
  Bangla), data tables (the address division/district table),
  comments, and the licence or header comment if present. The
  footer and trust specs' "excluding embedded icon/spot bodies"
  wording is superseded (section 5.3): a host downloads those
  bodies, so the budget counts them.
- For showcase routes: HTML, CSS, JS, manifest projections, demo
  data, schematic sprite, and search index files the route loads,
  per section 7's table. Component files a route imports are
  counted in the route readout at their tier-measured size but
  gated by their own tier, not double-gated into the 35,000-byte
  route cap (shell seat's rule, retained).

Not counted, because they are not delivered to a visitor or host:
design specs, the validator and browser-check tools, CI workflow
files, README, tests and fixtures outside the showcase payload, and
the authored manifest entries (only their generated projections
ship). If a file is ever added to a delivered payload, it enters
the count in the same commit; the route file lists in CI are
derived from the shell's route manifest, not hand-maintained, so a
new payload file cannot slip in uncounted.

### 2.4 Reporting

Every CI run prints, per component: raw bytes, gzip bytes, tier,
headroom to tier cap, headroom to raw cap, and the section 6
ablation breakdown. Then: library total against its cap with
headroom, each group cap against its sum, each showcase route
against section 7, and the five largest files. Headroom below 5
percent of a cap is printed as a REVIEW line (not a failure) so the
next feature's cost is negotiated before it lands, not after.

## 3. Tier assignment for all 72 catalogued tags

Rationale codes, used in the tables so each row stays one line. A
row lists the drivers that set its tier; the absence of a code is
also a claim (a component with no MODAL code that grows a focus trap
has changed scope and owes a re-tier review).

- DATA: structured host data with validation and honest empty/error
  forms (the expensive honesty machinery).
- FORM: form-associated or field-pattern carrier (inputs pattern,
  error wiring, autocomplete discipline).
- MODAL: overlay machinery (focus trap, inert background, Esc,
  scroll lock, overlay-stack participation).
- KEYS: keyboard model beyond tab (roving tabindex, combobox,
  arrow-key grids, typeahead).
- ICONS: embedded icon subset large enough to price (section 6.1).
- SCENE: embedded empty/promo/trust scene bodies.
- MONEY: integer-poisha price grammar replication (numerals block,
  reference-kind gating, tabular anatomy).
- TABLE: embedded reference data table.
- LIST: list rendering with patch-in-place identity preservation.
- TIMER: clock-driven state with milestone announcements.
- MEDIA: media handling (swipe, zoom, source separation).
- SMALL: single-purpose presentational or one-control component;
  the s tier exists for these and they must stay small.

Tier meaning, restated as a scope contract: s (2,600) is one
control or one presentational claim with its honesty states; m
(3,500) is one composite surface with one interaction model; l
(4,500) is a composite with overlay, keyboard, data-table, or
multi-state machinery. A component that needs more than l is two
components (section 5.1) -- there is no xl tier and creating one is
a breach-process decision for the whole program, not a per-file
escape.

### 3.1 Shipped 32

| Tag | Tier | Drivers | Rationale |
|---|---|---|---|
| bz-market-header | l | MODAL, KEYS, ICONS, LIST | Layout-and-triggers shell: sticky states, badges, disclosure triggers, slotted panels; menu internals live in bz-category-menu, which is what keeps the header inside l. |
| bz-category-rail | m | KEYS, ICONS, LIST | Tile/chip rail, roving tabindex, edge fades; spec gate 3,500 adopted verbatim. |
| bz-breadcrumb-trail | s | SMALL | Single-line collapse logic, two icons, no state beyond truncation. |
| bz-mobile-bottom-nav | m | ICONS, LIST | Five destinations, badge grammar, filled-pair icons, safe-area bar. |
| bz-market-footer | l | DATA, ICONS, SCENE | Trust strip, payment chips, claim validation, legal row; spec gate 4,500 adopted, exclusion wording superseded (5.3). |
| bz-search-bar | l | KEYS, FORM, DATA, ICONS | Full combobox: grouped suggestions, async provider, Bangla/Banglish folding, camera/mic ghost actions. The largest discovery file; l is a ceiling it must be engineered to, not a comfort zone. |
| bz-filter-panel | l | MODAL, FORM, DATA, LIST | Facets with counts, mobile draft-and-apply sheet, price validation; chips split out to bz-filter-chips is what keeps it in l. |
| bz-sort-select | s | SMALL, FORM | Native select, one pattern block, focus preservation. |
| bz-pagination-bar | m | SMALL, LIST | Fixed-slot windowing, href-template state, range honesty; more logic than s, no overlay. |
| bz-flash-sale-countdown | m | TIMER, DATA | Real-deadline state machine, milestone announcements, sold-progress honesty. |
| bz-promo-banner | m | DATA, SCENE | Six variants, campaign dismissal, terms/ends-at honesty, slim/inline motifs. |
| bz-product-card | l | MONEY, MEDIA, ICONS, DATA | Reserved-row grid anatomy, wishlist toggle, badge slots, price grammar, art fallback chain. The most replicated surface in the library; l with the section 6 allowances watched closely. |
| bz-price-tag | s | MONEY, SMALL | Price grammar in its smallest carrier; the numerals block is its largest single cost. |
| bz-rating-stars | m | KEYS, FORM | Display plus 44px input mode, fractional clip, clear-to-zero; summary split out keeps it in m. |
| bz-image-gallery | l | MEDIA, KEYS, ICONS | Swipe, thumbnail rail, source separation, honest captions; inspection split to bz-media-viewer keeps browsing in l. |
| bz-variant-picker | m | KEYS, DATA | Single-axis primitive: roving tabindex, disabled reasons, swatches; matrix logic lives in the conditional selector. |
| bz-quantity-stepper | s | SMALL, FORM | One control, bounds honesty, live announce. |
| bz-seller-card | m | DATA, ICONS | Five defined metrics with adversarial rounding, verification scope. |
| bz-review-card | m | DATA, MEDIA | Verification tiers, photo strip, seller response, vote state. |
| bz-qa-item | m | DATA | Role vocabulary, dates, helpful counts, moderation states. |
| bz-cart-line-item | l | MONEY, FORM, DATA, LIST | Seller/delivery/stock rows, editable quantity, price-changed and unavailable states, undo. |
| bz-cart-drawer | l | MODAL, MONEY, LIST, SCENE | Focus trap, savings/delivery rows, empty scene body (about 950 raw bytes) embedded once; spec gate 4,500 adopted. |
| bz-coupon-box | m | FORM, MONEY, DATA | Disclosure, paste normalisation, pending/invalidated/locked states. |
| bz-price-summary | m | MONEY, DATA | Per-parcel ledgers, COD split, pending-never-free; shared by cart and checkout, priced once. |
| bz-delivery-options | l | DATA, MONEY, ICONS | Zone/ETA/cutoff/COD per method, disabled reasons; spec gate 4,500 adopted. |
| bz-payment-picker | l | DATA, MONEY, ICONS | Fee/total first-class, trust-boundary copy, pending-unknown states, pay- mark icons. |
| bz-address-form | l | FORM, DATA, TABLE | Division/district table (at most 1,400 gzip of the file, spec gate), cascade, landmark branch; spec gate 4,500 including table adopted. |
| bz-otp-input | m | FORM, KEYS | Segmented input, paste extraction, Class D handling, resend ladder display; panel split keeps it in m. |
| bz-order-timeline | l | DATA, ICONS, LIST | Exception-first parcel journey, absolute timestamps; spec gate 4,500 adopted. |
| bz-toast-stack | m | LIST, TIMER | Queue, dedupe, undo window, dual live regions; spec gate 3,500 adopted. |
| bz-skeleton-card | s | SMALL | Geometry-matched placeholder, delay/timeout honesty, no data. |
| bz-empty-state | l | SCENE, DATA | Eleven kinds, six reasons, eleven scene bodies; spec gate 4,500 adopted with the scene ruling in 5.3. |

Shipped counts: s 5 (breadcrumb, sort, price-tag, quantity,
skeleton), m 14, l 13. Tier-cap sum 120,500 bytes against the
100,000-byte library cap (D2). Baseline actuals (77,294 total,
2,415 average) sit at 64 percent of cap sum, which is the headroom
the redesign spends on alias blocks, icon subsets, Bangla strings,
and honesty machinery -- and the reason the library cap, not the
tier sum, is the number that must be defended.

### 3.2 Proposed 40

Proposed tiers are planned budgets transcribed from the component
specs where a gate exists, assigned here where none does. A proposed
tier becomes the enforceable budget on shipping (seat 88 section
3.3); changing it between proposal and shipping is a manifest diff
under section 10, visible in review.

| Tag | Tier | Drivers | Rationale |
|---|---|---|---|
| bz-category-menu | l | MODAL, KEYS, ICONS, LIST | Mega-menu disclosure navigation; spec gate 4,500 adopted. |
| bz-filter-chips | s | SMALL, LIST | Active-filter chips with counts; split from filter panel precisely to be small. |
| bz-results-toolbar | m | FORM, DATA | Count, sort entry, sponsored/stale notices; sort vocabulary honesty. |
| bz-load-more | s | SMALL | One button, four host-driven states, determinate bar only with a real total. |
| bz-campaign-slot | m | DATA, SCENE | Campaign placement with terms and expiry honesty; hero scene bodies are showcase/demo weight, not component weight (6.1). |
| bz-compare-tray | m | LIST, ICONS | Tray state, minimised pill, limit honesty; spec gate 3,500 adopted. |
| bz-compare-table | l | DATA, MONEY, LIST | Offers/specs modes, sticky columns, missing-never-no; spec gate 4,500 adopted. |
| bz-stock-status | s | SMALL, DATA | Exact-count derivation, freshness ceilings; spec gate 2,600 adopted. |
| bz-review-summary | m | DATA, LIST | Five-count distribution, histogram toggles, negative-share callout. Flagged risk: aspect ratings plus photo strip may pressure m; the ruling if it overflows is trim (photo strip becomes a slot) before raise (5.2). |
| bz-media-viewer | l | MODAL, MEDIA, KEYS | Pinch/pan zoom, gesture state machine, video/spin honesty. |
| bz-variant-selector | l | DATA, KEYS, LIST | Conditional composite: axis/variant matrix, availability computation. Tier assigned so the scope audit prices admission honestly; if rejected, the entry and tier are removed together. |
| bz-wishlist-item | m | MONEY, DATA, MEDIA | Price-change neutrality, tombstone states, move-to-cart confirmation. |
| bz-wishlist-list | m | LIST, DATA | Guest persistence honesty, claim merge, undo removal. |
| bz-sticky-buy-bar | s | SMALL, MONEY | One bar, price plus buy action, one-sticky-bar rule. |
| bz-free-delivery-progress | s | SMALL, MONEY | Presentational threshold bar, scope/basis honesty; spec gate 2,600 adopted. |
| bz-voucher-card | s | SMALL, MONEY | One voucher, cap-and-realised-amount pairing. |
| bz-voucher-wallet | m | LIST, DATA | Collect-then-apply wallet, expiry states. |
| bz-checkout-section | m | FORM, DATA | Progressive section shell, attemptable blocked commit, error-summary wiring. |
| bz-sticky-place-order-bar | s | SMALL, MONEY | Amount-in-label bar, pending-fee rule. |
| bz-delivery-slot-picker | l | DATA, KEYS, LIST | Absolute-dated slots, exact capacity, cutoff derivation; spec gate 4,500 adopted. |
| bz-address-book | m | LIST, DATA | Saved-address cards, default choice, stale revalidation; spec gate 3,500 adopted. |
| bz-phone-field | l | FORM, DATA | Purpose-aware validation, digit folding, caret-safe formatting; spec gate 4,500 adopted. The normalise core duplicated into address-form is priced in both files (6.2). |
| bz-verification-panel | m | FORM, TIMER, DATA | OTP journey shell around bz-otp-input: confirmation beat, delay ladder, channel switch. |
| bz-newsletter-signup | l | FORM, DATA | Consent machinery: separate purposes, frequency cap refusal, decline cooldown. Spec gate 4,000 per file ruled on in 5.2: tier l with a retained 4,000 sub-cap and the 7,500 pair cap. |
| bz-push-optin | m | FORM, DATA | Permission-state honesty, same consent rules, smaller surface than signup. Pair cap binds the two together (5.2). |
| bz-error-summary | s | SMALL, LIST | Focus-to-summary, identical-wording links, live repair. Small because the copy lives in host error codes, not the file. |
| bz-order-lookup | l | FORM, DATA | Enumeration-proof guest lookup, field allowlist; spec gate 4,500 for the pair's files adopted for lookup. |
| bz-order-status-header | m | DATA | Aggregate derived status, exception-first, money split. Spec gate said 4,500 for each file; trimmed to m here because derivation from parcel data is display logic, and the lookup file carries the form machinery (5.2). |
| bz-return-terms | s | DATA, SMALL | Claim-complete terms rendering; spec gate 2,600 adopted. |
| bz-return-flow | l | FORM, DATA, LIST | Per-line initiation, evidence, handover cost matrix; spec gate 4,500 adopted. |
| bz-refund-summary | m | MONEY, DATA | Three refund clocks, destination ledger; spec gate 3,500 adopted. |
| bz-notification-centre | l | MODAL, LIST, ICONS | Inbox panel, marketing-excluded bell count, host-confirmed read state. Trio ruling in 5.2. |
| bz-notification-list | m | LIST, DATA | Batching, filter sync, load-more continuation. Spec gate 4,500 trimmed to m (5.2). |
| bz-notification-item | s | SMALL, ICONS | One row: kind disc, text, time, actions. Spec gate 4,500 trimmed to s (5.2); a row that needs 4,500 bytes is a list in disguise. |
| bz-spinner | s | SMALL | Custom SVG arc, escalation clock display only. |
| bz-progress | s | SMALL | Determinate only with real numerator/denominator. |
| bz-loading-region | s | SMALL | Busy-region contract, status text escalation. |
| bz-alert | s | SMALL, DATA | Inline/section/banner alert, money-state copy slots. |
| bz-trust-badge | s | DATA, SCENE | One claim, glyph-gated; spec gate 2,600 adopted, exclusion wording superseded (5.3). |
| bz-assurance-list | m | DATA, LIST, SCENE | Capped claim list, banned-vocabulary scan constant; spec gate 3,500 adopted, exclusion superseded (5.3). |

Proposed counts: s 15, m 15, l 10. Tier-cap sum 136,500 bytes.
Catalogue counts: s 20, m 29, l 23; tier-cap sum 257,000 bytes.
The proposed set skews smaller than the shipped set (average cap
3,413 against 3,766) because the redesign splits composites into a
large shell plus small primitives -- which is the correct direction
and the reason the full-catalogue ceiling in section 4 is reachable.

### 3.3 Assignment rules for future components

- A new component proposal names its tier and drivers in its spec,
  priced against section 6 allowances, before any code. A proposal
  with no tier is incomplete and does not enter the manifest.
- Default to the smaller tier and argue up with drivers; "similar
  to X" is not a driver.
- Splitting is preferred to raising: if a surface needs overlay
  machinery plus list machinery plus form machinery, it is probably
  a shell plus a primitive, as header/menu, gallery/viewer,
  filter/chips, and otp/panel already demonstrate.
- A tier change for a shipped component is a breaking-budget event:
  section 10 process, release-note entry, and library-cap impact
  stated in bytes.

## 4. Library total: scenarios and the admission formula

### 4.1 The arithmetic nobody may skip

| Scenario | Files | Tier-cap sum | Projected actual | Cap that binds |
|---|---|---|---|---|
| Baseline today (measured) | 32 shipped | n/a (pre-tier) | 77,294 measured | none yet |
| Redesign release (shipped 32 rewritten) | 32 | 120,500 | 83,000-92,000 (baseline + alias/icon/Bangla spend, minus dead-code removal) | 100,000 hard |
| Redesign + first proposed batch (10 admitted) | 42 | about 154,000 | about 108,000-118,000 | 100,000 + admitted allowance (4.2) |
| Full catalogue | 72 | 257,000 | about 174,000 at baseline average; about 187,000 at redesign average (2,600/file) | 190,000 ceiling (4.3) |

The token-alias spend alone is capped at +6,000 gzip bytes
library-wide (Phase 1), an average of 187 bytes per shipped file;
icon subsets and Bangla strings are the other two structural
additions, priced per file in section 6. The redesign release fits
100,000 with 8,000-17,000 bytes of headroom if -- and only if --
average tier utilisation stays at or below 83 percent. That is a
real constraint on the applier waves: the l-tier files cannot all
land at 4,500.

### 4.2 Admission formula for proposed components

The library cap grows only by admission, in this order:

1. A proposed component is admitted by a named decision (scope
   audit or owner order), never by an applier needing it for a
   pattern.
2. On admission, the cap increases by the lesser of (a) its tier
   cap and (b) its measured gzip size at first green CI plus 10
   percent headroom, rounded up to the nearest 100 bytes. The
   increase, the measurement, and the new cap are recorded in the
   commit and in this spec's successor table (the validator reads
   the cap from one manifest constant; the commit diff is the
   audit trail).
3. Admission batches are capped at 10 components per release so the
   cap's growth is reviewed in digestible steps and a batch that
   lands heavy is visible before the next batch is admitted.
4. Retiring or merging a component decreases the cap by its last
   measured size. The cap is a ratchet with a release valve, not a
   one-way valve: bytes freed by deletion do not become a slush
   fund for unrelated growth without the same admission record.

### 4.3 Full-catalogue ceiling

If all 40 proposed components are admitted (including the
conditional variant selector), the projected ceiling is 190,000
gzip bytes for 72 files: an average of 2,639 bytes per file, 74
percent of tier-cap sum. This ceiling is a planning bound for audit
seat 97 to ratify, not a promise: if admission measurements project
past it, the program chooses -- in this order -- trim scope, split
components, drop proposed components, or raise the ceiling through
section 10 with the user-visible cost stated (a host importing the
whole library on a slow connection pays it; a host importing three
files does not, which is why per-file tiers remain the primary
consumer protection and the library total is a discipline gate, not
a user-facing claim).

### 4.4 What the library cap is not

It is not a marketing number. No surface claims "under 100 KB"
without naming the shipped set and date the figure was measured,
generated from the CI size report. A stale size claim is a honesty
violation of the same kind as a stale price.

## 5. Spec gates versus tiers: flags and rulings

Every size gate found by grepping the component specs is tabled
here. Gates that match the assigned tier are adopted. Gates that
conflict get a ruling with the side taken; audit seat 97 ratifies
the rulings, and until ratification the stricter of the two figures
binds.

### 5.1 The ruling menu

Exactly three rulings exist for a gate that exceeds its tier:

- **Split**: the component becomes two tags, each tiered; the
  family group cap (if any) keeps the total honest.
- **Raise**: the tier rises one step, with the cost named in bytes
  against the library cap and the drivers that justify it.
- **Trim**: scope leaves the component (to a slot, a host
  responsibility, or a companion primitive) until the tier fits;
  the trimmed scope is named so it is not silently dropped
  functionality.

"Keep the gate and the tier and hope" is not a ruling. Neither is
excluding part of the file from measurement.

### 5.2 Gate-by-gate rulings

| Spec gate | Tier here | Ruling |
|---|---|---|
| address-form 4,500 incl. table at most 1,400; address-book 3,500 | l / m | Adopted. Table sub-cap retained as a manifest sub-cap (5.4): if the table grows past 1,400, upazila data stays host-supplied; the table never eats the form. |
| cart-drawer 4,500; empty-cart scene about 950 raw | l | Adopted. Scene body priced in 6.1; no second scene may be embedded. |
| category-rail 3,500; category-menu 4,500 | m / l | Adopted. The rail spec's own flag (both files may exceed tiers if icon keys grow) is answered by 6.1: only used keys embed, and a key-count increase past the allowance is a trim-or-raise decision, not an overage. |
| compare-tray 3,500; compare-table 4,500 | m / l | Adopted. |
| delivery-options 4,500; delivery-slot-picker 4,500 | l / l | Adopted. |
| empty-state 4,500 with scene caps (A 5,300 normalised bytes total, B 1,688, overlay 107, reason-badge delta 320) | l | Adopted with the scene ruling in 5.3. |
| free-delivery-progress 2,600 | s | Adopted. |
| market-footer 4,500 excluding icon/spot bodies | l | Tier adopted, exclusion superseded (5.3). Trim path named: payment chips render generic icons from the embedded subset only; trust spots are the three delivered spots, no fourth. |
| newsletter-signup and push-optin: each at most 4,000, pair at most 7,500 | l / m, pair cap 7,500 | Raise with cost, plus retained sub-cap. 4,000 is not a tier; pretending m (3,500) fits consent machinery that the spec priced at 4,000 would force silent scope loss in the honesty-critical path. Signup takes l (cost: +1,000 cap bytes against the library projection versus m), push-optin takes m, the spec's 4,000 per-file figure is retained as a manifest sub-cap on signup so the raise cannot become 4,500 of drift, and the 7,500 pair cap is retained as a group cap -- it binds tighter than l + m = 8,000 and is therefore the real constraint. Audit 97 ratifies the sub-cap mechanism (5.4). |
| notification centre/list/item: each at most 4,500, trio at most 11,000 | l / m / s, trio cap 11,000 retained | Trim. The trio cap (11,000) is tighter than 3 x 4,500 and reveals the spec's real intent: the family is budgeted as a whole. Centre keeps l; list trims to m (batching and filter logic, row rendering delegated to item); item trims to s (one row). Tier sum 10,600 sits under the 11,000 trio cap, so the trio cap is retained for one release as a regression guard, then deleted per D6 if it never binds. |
| order-lookup and order-status-header: each within 4,500 | l / m | Trim status-header to m (3.2 rationale). Lookup keeps l for enumeration-proof form machinery. |
| order-timeline 4,500 | l | Adopted. |
| phone-field 4,500 | l | Adopted. |
| return-terms 2,600; refund-summary 3,500; return-flow 4,500 | s / m / l | Adopted verbatim; the return family is the model of tier-native spec writing. |
| stock-status 2,600 | s | Adopted. |
| toast-stack 3,500 | m | Adopted. |
| trust-badge 2,600, assurance-list 3,500, both excluding icon/spot bodies | s / m | Tiers adopted, exclusion superseded (5.3). The banned-vocabulary constant is priced in 6.2; shortening the banned list to fit is forbidden by the trust spec and by this spec. |
| numerals core block at most 550 gzip, date block at most 700 gzip, inside per-file budgets | n/a | Adopted as pattern allowances (6.2). A file carrying both blocks prices 1,250 bytes of its tier before its own logic; only date-rendering money components may carry both. |
| promo catalogue: hero bodies at most 5,600 total, slim/inline at most 2,600, trust set at most 2,300, shared class block at most 2,600 | n/a | Adopted as scene-catalogue caps (6.1). These are normalised raw bytes for bodies in the manifest; embedding cost per component is only the bodies that component embeds. |

Components with no spec gate (the majority of the shipped 32) take
their tier from section 3.1 as the gate. Silence in a spec is not
permission to be large; it is delegation to this table.

### 5.3 The exclusion rulings (footer, trust, empty-state)

Three specs ask for measurement exclusions or overage reporting
instead of a hard tier. Side taken: measurement counts everything
(2.3), and each case gets a concrete path inside the tier:

- **Footer (l, 4,500)**: embedded icons are core keys at section
  6.1 marginal cost; the three trust spots are shared with the
  trust family and priced once per file that embeds them. If claim
  validation pushes the file over, the trim order is: payment-chip
  variants to host slot, then accordion behaviour to native details
  semantics, then column rendering to host markup. Splitting the
  footer file is rejected (single-file law); raising past l does
  not exist. Overage is reported with numbers during development,
  but a red size gate blocks release -- "reported, not hidden" is
  necessary and not sufficient.
- **Trust badge (s, 2,600) and assurance list (m, 3,500)**: the
  spot bodies are the cost risk. Ruling: badge embeds at most one
  spot body (the claim kind it is configured for is host data, so
  in practice the badge embeds the shield-check core icon and the
  spot renders only in list/footer placements -- if the trust
  applier proves a spot is required in the badge, the badge raises
  to m with cost named, and the list stays m; the family total is
  unchanged in cap terms only if the list simultaneously trims,
  otherwise the library projection absorbs +900 and says so).
- **Empty-state (l, 4,500)**: eleven scene bodies at the scene
  specs' caps total about 7,300 normalised raw bytes before the
  component's own logic. Gzip on path data is effective but 4,500
  is tight. Ruling: split is rejected (kind-driven scenes are the
  component's identity; a host importing empty-state must get all
  kinds or the kind contract lies). The path inside l is scene
  simplification by design decision (the empty spec's own rule:
  redrawn simpler, never hand-minified), shared stage geometry
  factored into one template with per-kind deltas, and reason
  badges as one shared delta. If measured size still exceeds
  4,500 after that work, this is the program's named candidate for
  the section 10 process with evidence -- the one file where a
  tier exception would be argued in public, with the scene bytes
  named, rather than smuggled. Until then, 4,500 binds.

### 5.4 Manifest schema extension requested

Seat 88's schema carries `sizeTier` only. This spec requests two
additional optional fields, ratified by audit 97 as a schema
version note (not a fork): `sizeSubCap` (exact gzip byte cap
tighter than the tier, for newsletter-signup 4,000 and the
address table is a part-cap -- see below) and `sizeGroup`
(`{group: string, capBytes: integer}` declared identically on each
member; validator checks the sum). Part-caps inside a file (the
1,400-byte address table) are declared as
`sizePartCaps: [{part: "district-table", capBytes: 1400}]` and
measured by ablation (6.3). If audit 97 rejects the extension, the
fallback is: sub-caps and group caps live in the validator's
pattern-registry data file, still CI-enforced, still diff-visible.
What is not acceptable is the caps living only in spec prose.

## 6. Replicated costs inside a file

A single-file library pays for sharing by copying. This section
prices the copies so tier assignment is arithmetic, not optimism.
All figures are planning allowances in gzip bytes of marginal cost:
the increase in the file's deterministic gzip size attributable to
the block, measured by ablation (6.3). Allowances are ceilings for
planning; the tier cap is the gate.

### 6.1 Icon embedding: only used keys

Law (Phase 1, validator ICO-006): a file embeds exactly the icon
keys it references, plus `generic` (and `prod-generic` /
`prod-no-photo` where the prod family is used). No file embeds the
manifest. The manifest itself (132 provisional entries, growing by
decision) is showcase-route weight only (section 7).

Marginal cost planning figures, from body sizes in the icon specs:

| Embedded body kind | Raw body bytes (typical) | Gzip marginal per key |
|---|---|---|
| Core/cat/pay outline key (24 viewBox, at most 5 elements) | 120-260 | 70-160 |
| Filled pair key | 100-220 | 60-140 |
| Empty scene body (120 viewBox) | 450-950 | 300-650 |
| Trust spot body | 500-800 | 320-520 |
| Promo slim/inline motif | 400-700 | 260-460 |
| Prod art scene (240 viewBox) | 600-1,100 | 380-700 |

Per-tier icon allowance (sum of marginal costs, inside the tier):

| Tier | Core-key count ceiling | Icon allowance (gzip) | Scene bodies |
|---|---|---|---|
| s | 6 | 600 | none, except trust-badge ruling (5.3) |
| m | 10 | 900 | at most 1 |
| l | 16 | 1,400 | at most 2, except empty-state (11, ruled in 5.3) and cart-drawer (1) |

A component needing more keys than its ceiling has three honest
options: render some actions as text (often the better design),
split, or raise with cost. Embedding keys "just in case" for host
configuration is banned: host-configurable icon attributes accept
keys, and the file embeds the keys its own defaults and templates
use plus generic; a host passing a key the file does not embed gets
the generic fallback, which is why the manifest `icons` array
documents exactly which keys are embedded (seat 88 section 10.2)
and hosts choose from that list. Product art follows the same law:
card/gallery/cart embed at most the prod keys their fixtures and
fallbacks need; the full prod catalogue lives in the manifest and
showcase, and the Phase 1 optional product-art asset component, if
ever ratified, would be tiered then -- it is not in the 72 and gets
no budget here.

### 6.2 Pattern blocks

Replicated pattern blocks are byte-identical across files and
hash-checked (validator PAT family). Their cost is paid per file;
the allowance table is the price list appliers plan against.

| Pattern | Carried by | Allowance (gzip marginal) |
|---|---|---|
| Button pattern (buttons section 11) | every file rendering a button | 700 |
| Input/field pattern (inputs section 11) | every FORM file | 900 |
| Numerals core block (bz-num) | every MONEY or count-formatting file | 550 (spec cap) |
| Numerals date extension (bz-date) | date-rendering files only | 700 (spec cap) |
| Focus double-ring block | every interactive file (inside button/input patterns where present; standalone otherwise) | 180 |
| Icon helper + flip set | every file embedding icons | 220 |
| Banned-vocabulary constant | trust family + footer | 300 |
| Phone normalise core | phone-field + address-form (duplicated by design) | 450 each |

Rules: a file carries a pattern only if it renders that pattern
(the validator's unused-pattern check mirrors ICO-006); pattern
allowances are ceilings -- if a pattern block grows past its
allowance, the pattern spec's owner prices the growth across every
carrying file before the change lands, because a 100-byte pattern
growth is a 2,000-byte library growth at 20 carriers. That
multiplier is the single most important number in this section.

### 6.3 Bangla strings and the alias block

**Bangla strings.** Built-in string tables carry English defaults
and Bangla counterparts (string tiers: host catalog, label
attributes, built-in defaults). Bangla script is 3 bytes per
character in UTF-8 before gzip; gzip recovers much of it because
the script's byte patterns repeat, but a Bangla table is never
free. Planning allowance for the full strings table (both
languages, whole templates with named placeholders, no fragment
concatenation): s 300, m 500, l 800 gzip bytes. The Bangla length
budget (+35 percent grapheme clusters over English, glossary
section 8.1) is a layout rule; this allowance is its byte price.
Trim path when strings overflow: move long guidance copy to host
catalog responsibility (the component keeps short labels and
accessible-name templates), never drop Bangla to fit -- a file
that fits by being English-only has failed the library's purpose.
Common strings replicated across files (`common.*`) are
hash-checked for drift and priced in each carrier, same multiplier
warning as patterns.

**Alias block.** Each component maps the semantic tokens it uses
to private names with light literals and dark overrides (validator
TOK-004). Planning figure: about 45 raw bytes per token (both
themes), about 18 gzip marginal bytes per token after repetition;
a 20-token file pays about 360 gzip bytes. Allowance: 500 gzip
bytes per file, and the library-wide alias spend cap of +6,000
bytes (Phase 1) binds the sum. Unused aliases fail CI (TOK-006),
so the allowance cannot be gamed by pre-declaring tokens. Token
count growth (seat 85 reconciliation inside the 52 cap) prices
itself through this allowance: each new semantic token adopted by
20 files costs about 360 library bytes before any component logic
uses it.

**Ablation measurement.** The CI size report attributes marginal
cost by re-gzipping the file with each delimited block (alias
block markers, ICONS object, pattern blocks, strings table,
declared part-caps) replaced by an empty placeholder of the same
syntactic shape, and reporting the delta. Ablation figures are
reporting, not gates -- the tier cap is the gate -- except declared
part-caps (address table 1,400) which gate on their ablation
delta. Ablation exists so a breach conversation starts with "the
strings table grew 212 bytes" instead of "the file is too big".

### 6.4 The 40-percent rule

Sum the allowances a component carries; if they exceed 60 percent
of its tier, the remaining logic budget is under 40 percent and
the component is flagged at spec time. Worked examples:

- bz-price-tag (s, 2,600): numerals 550 + strings 300 + alias 360
  + icons 150 = 1,360 allowances (52 percent); logic 1,240. Fits,
  watched.
- bz-address-form (l, 4,500): input pattern 900 + phone core 450 +
  district table 1,400 (part-cap) + strings 800 + alias 500 +
  icons 300 = 4,350 allowances (97 percent). This is the tightest
  file in the library and the spec's own numbers prove it: the
  form's logic must live in the overlap (allowances are ceilings,
  actuals must come in under), or scope trims in this order:
  address-book features stay in the book, upazila stays
  host-supplied, guidance strings move to host catalog. Flagged
  here so the applier wave plans it first, not discovers it last.
- bz-product-card (l, 4,500): button 700 + numerals 550 + strings
  500 + alias 500 + icons 900 = 3,150 (70 percent). Flagged:
  badge-slot and media-chain logic must be lean, or the wishlist
  toggle pattern's strings move to common.* pricing shared with
  wishlist-item.

## 7. Showcase budgets: one reconciled table

Counting rules: deterministic gzip per file (2.1), summed per
route; shell payload counted once in the shell-plus-index figure
and excluded from route-owned figures (a visitor pays it once);
component files gated by tier and reported in the route readout,
not double-gated (2.3); prefetch counted separately and reported,
never hidden inside initial payload (shell spec rule, retained).
All figures gzip bytes. "Target" is the planning figure; "cap" is
the CI gate. Where a showcase spec stated only a cap, target is
set at 85 percent of cap rounded to the nearest 500, so headroom
is planned rather than discovered.

| Payload | Target | Cap (gate) | Source / ruling |
|---|---|---|---|
| Pre-paint script (theme/language, inline) | 1,200 | 2,000 | Global toggles spec; inside shell figure below. |
| Shell plus components index, initial load | 52,000 | 60,000 | Phase 1. Binding allocation in 7.1. Zero component files, zero icon-manifest bytes, zero demo data in this figure. |
| Home route-owned (module + demo slice at most 4,000) | 26,000 | 35,000 | Route cap; demo slice per demo-data spec. Component files for demo cells: tier-gated, readout-counted, lazy after first paint. |
| Component detail route-owned | 30,000 | 35,000 | Allocation in 7.2. Includes detail manifest chunk (cap 8,000) and demo data (cap 10,000). |
| Foundations route-owned (colour / type-spacing) | 26,000 | 35,000 | Route cap; token/type data generated, values resolved at runtime. |
| Foundations icons route-owned incl. icon manifest | 32,000 | 35,000 | Ruling in 7.3: manifest is route-lazy and must fit the route cap with its page module. |
| Patterns index route-owned | 10,000 | 35,000 | Shell plus manifest index fields only. |
| Pattern route module + default scenario | 30,000 | 35,000 | Patterns spec P9. Each additional scenario chunk cap 10,000, lazy on selection. |
| Search: index data | 20,000 | 28,000 split trigger | Docs-search spec. Past 28,000 the index splits by kind; the split is the remedy, not a cap raise. |
| Search: engine + renderer | 8,000 | 10,000 | Docs-search spec. |
| Search combined (data + engine) | 28,000 | 35,000 | Ruling: the shell's 35,000 search-module cap binds the sum, so data at its 28,000 trigger leaves 7,000 for the engine -- the engine target is set to 8,000 and its cap to 10,000 only while data stays at or under 25,000. The combined cap is the gate; the two sub-caps are ceilings (D8). |
| Demo data: core module | 1,700 | 2,000 | Demo-data spec. |
| Demo data: any single data module | 5,000 | 6,000 | Demo-data spec. |
| Demo data: all modules together | 17,000 | 20,000 | Demo-data spec; never loaded together by one route. |
| Demo data: one family scenario chunk | 3,400 | 4,000 | Demo-data spec (per family, superseding per-component preset chunk). |
| Demo data: imported by one detail route | 8,500 | 10,000 | Inside detail allocation (7.2). |
| Manifest index projection (full catalogue) | 20,000 | 24,000 | Seat 88; inside shell-plus-index allocation (7.1). |
| Manifest detail chunk (per component) | 6,800 | 8,000 | Seat 88; inside detail allocation. |
| Schematic sprite (index previews) | 10,000 | 12,000 | Index spec; inside shell-plus-index allocation. |
| Live-preview import on index (per preview) | tier size | tier cap | At most 2 concurrent imports, at most 6 mounted (index spec 7.4); preset chunk cap 4,000 per family chunk. User-requested only, never prefetched. |

### 7.1 Shell plus index: binding allocation (sums to the cap)

The index spec's rows (shell 22,000 + index code 14,000 + index
CSS 8,000 + manifest 24,000 + sprite 12,000 = 80,000) exceed the
60,000 total they claim to allocate. Those rows stand as outer
ceilings for each part in isolation; the binding allocation --
the figures CI gates per part, summing exactly to the cap -- is:

| Part | Allocation (gate) | Ceiling from spec | How it fits |
|---|---|---|---|
| index.html + pre-paint script | 3,000 | pre-paint 2,000 | Semantic shell markup, no inline demo data. |
| Shell JS (router, chrome, toggles) | 11,000 | shell 22,000 (with CSS) | Route modules lazy; shell carries navigation minimum only. |
| Shell + index CSS | 6,000 | index CSS 8,000 | One stylesheet, token-driven, no per-route CSS in initial load. |
| Index route code (render, filter, keyboard) | 8,000 | 14,000 | Search engine is not in initial load; it lazy-loads with the search index on first search focus. |
| Manifest index projection | 20,000 | 24,000 | Card fields plus attribute/event names; if generation exceeds 20,000, attribute/event name arrays split into the lazy search chunk first (index spec's own remedy), card fields never split. |
| Schematic sprite | 12,000 | 12,000 | Static schematics by default; this is the price of zero live previews on load, and it is worth it. |
| **Total** | **60,000** | | |

Headroom is created by parts landing under allocation, reported
per part; one part may borrow another's unused allocation only
while the 60,000 total holds and the borrowing is printed in the
size report. Borrowing that becomes permanent is an allocation
amendment under section 10, not a habit.

### 7.2 Detail route allocation (route-owned, sums to the cap)

| Part | Allocation (gate) |
|---|---|
| Detail template module (render, controls, event log) | 12,000 |
| Manifest detail chunk for the one component | 8,000 |
| Demo data for the route (core + modules + scenario) | 10,000 |
| Strings for active language + route icons | 5,000 |
| **Total route-owned** | **35,000** |

The component file itself (at most 4,500) and any slotted fixture
components load additionally, tier-gated and readout-counted: the
honest worst-case incremental transfer for a detail visit after
shell load is 35,000 + 4,500 = 39,500 bytes, and the route readout
prints the actual figure, not the cap.

### 7.3 Icon manifest route ruling

The shell spec counts the icon manifest in the icons route readout
and flags "if it alone exceeds 35,000" as an open conflict. Ruling:
the manifest module (bodies, hashes, synonyms, usedBy) is budgeted
at 27,000 gzip bytes inside the 35,000 route cap, leaving 8,000
for the page module. At 132 provisional entries that is about 205
gzip bytes per entry; at the foundations-icons planning scale of
200 keys it is 135 per entry, which forces the manifest format to
stay lean (no per-entry prose; labels and synonyms are the growth
risk and are capped by the manifest spec). If the manifest outgrows
27,000, the remedy order is: split by namespace with lazy family
chunks (search forces load of matching families), then trim
synonym lists, then section 10. The contact sheet is generated in
CI as an artifact and never shipped; specimen rendering cost is
node-budgeted in the foundations-icons spec (at most 6 SVG per
card), not byte-budgeted here.

### 7.4 Route readout honesty

The per-route byte readout in the showcase footer is generated
from the same CI measurement that gates the budgets, labelled
gzip, in tabular numerals. It shows route-owned bytes plus
component files actually loaded. A readout that disagrees with the
CI figure by more than 1,000 bytes fails browser-check (shell spec
acceptance, retained). No readout, no claim: if manifest data is
absent the readout is omitted, never estimated.

## 8. Low-end and slow-network budgets

### 8.1 Reference profiles

Budgets are stated against two named profiles so "low-end" is a
measurement, not an adjective:

- **Slow network**: 400 kbit/s down, 400 ms round-trip, the
  effective-2G/3G class common outside metro coverage. At this
  rate 60,000 gzip bytes is about 1.2 seconds of transfer after
  connection setup; 35,000 is about 0.7 seconds; one l-tier
  component file is about 90 ms. These are the numbers the caps
  were chosen against.
- **Low-end device**: entry Android class (the motion spec's
  reference device): parse and first render of a 12,000-raw-byte
  component file must not block input; the raw caps in 2.2 are the
  parse budget.

Byte gates are hard in CI. Timing figures are reported in
browser-check under throttling and gated only on regression (more
than 2x the recorded baseline fails review), because CI runner
timing is too noisy to gate absolutes honestly -- the same rule
the foundations-icons spec applies to interaction timings.

### 8.2 First paint and lazy boundaries

- First paint of any showcase route needs only index.html, the
  pre-paint script (cap 2,000), shell CSS, and shell JS: at most
  25,000 gzip bytes before meaningful text renders. Route modules,
  manifest projections beyond the index figure, demo data, search
  index, icon manifest, and component files are all lazy.
- Lazy boundaries, in load order: shell -> route module -> route
  data (manifest chunk / demo slice) -> component files for
  visible demos -> user-requested extras (live previews, scenario
  chunks, search index on first focus, icon manifest on its
  route). No boundary may be crossed speculatively except the
  single intent prefetch the index and shell specs allow (150 ms /
  120 ms dwell, at most 1 in flight, suppressed on data-saver and
  2G/slow-2G, reported as prefetch bytes).
- Component files are never bundled, never prefetched as a set,
  and never imported by the index on load (0 bytes, index spec
  7.4). A host page importing three components pays three files;
  the library total is never a visitor's transfer unless a host
  chooses to import everything, which the quickstart copy-a-file
  guidance actively discourages.
- Skeleton stages with reserved geometry cover lazy demo cells so
  first paint never waits on component code and layout never
  shifts on upgrade (shell spec 7.3); CLS target 0 on route load
  at gate viewports.

### 8.3 Image and art weight

Library art is inline SVG only: no data URIs, no external images,
no icon fonts, no webfonts (validator EXT family). Art weight
inside components is priced by 6.1 scene allowances and the scene
catalogue caps (promo heroes 5,600 total normalised bytes,
slim/inline 2,600, trust set 2,300, empty scenes per 5.2). A scene
body over its cap is redrawn simpler by design decision, never
hand-minified.

Host product photography is host-owned; the library sets guidance
caps in component docs and demo discipline, not CI gates on host
assets: card thumbnail at most 60,000 bytes, gallery stage image
at most 250,000 bytes, zoom source at most 600,000 bytes, each
with width/height or aspect-ratio reserved, lazy below the fold,
and save-data/slow-network variants selected by the host. Demo
imagery never models an external image URL; demo art is prod-
namespace SVG with illustration disclosure.

### 8.4 Degradation order (cost first, access never)

When data-saver is on, the connection reports 2G/slow-2G, or the
device signals reduced capability, cost is shed in this fixed
order, each step before the next:

1. Prefetch off (all intent prefetch suppressed).
2. Live previews stay schematic until explicit request (already
   the default; the request remains available).
3. Motion reduces to end states (reduced-motion contract); no
   shimmer, no pop, no slide.
4. Decorative scene detail simplifies (detail layer hidden, as at
   thumbnail size in product art); honesty furniture -- sponsored
   chips, disclosure chips, stock and price states -- is never
   decorative and never shed.
5. Demo scenario extras and gallery zoom sources defer until
   requested; the information they carry remains reachable by
   request, with the cost stated by the control's label where the
   pattern requires it.

Never shed at any step: content, controls, accessible names,
error and money-state copy, Bangla strings, focus behaviour, or
the ability to complete checkout, lookup, or return journeys. A
degradation that removes access to meet a byte budget is a defect
filed against this spec, not a budget success.

## 9. Runtime size discipline (DOM and node budgets)

Bytes are not the only size. The following caps, gathered from the
component specs, are part of this budget system and gated in
browser-check fixtures:

- Notification panel at most 100 rendered rows; page placement at
  most 200 with pagination continuation. Virtualisation rejected.
- Index live previews: at most 6 mounted, at most 2 concurrent
  imports.
- List batch sizes: products/wishlist 24, reviews/Q&A 10, orders
  10-20, notifications 20; appended-DOM caps with pagination
  continuation; no infinite scroll anywhere.
- Icons route: at most 6 specimen SVG per card, chunked rendering
  24 cards per idle chunk at 200-key scale.
- Toast queue at most 3 (2 on small screens); one sticky bar at a
  time; sale-coloured area about 2.1 percent of mobile viewport
  (badges-chips budget, a visual-size cap of the same family).

## 10. Budget breach process

### 10.1 Who may raise what

- **Tier assignment for a proposed component**: its spec author
  proposes, this spec's table records, audit 97 ratifies. Before
  shipping, a proposed tier change needs the driver change named.
- **Tier raise for a shipped component**: applier proposes with
  evidence (10.2); the raise is a manifest diff; audit ratification
  recorded in the commit; release note entry. No applier raises a
  tier in the same commit that adds the feature needing it -- the
  raise lands first, alone, so review sees the cost before the
  feature argues for itself.
- **Sub-cap, group-cap, allocation, and route-cap changes**: same
  process; allocation borrowing within a route total is reported,
  not approved, until it becomes permanent (7.1).
- **Library cap**: grows only by the admission formula (4.2) or by
  a section 10 decision naming the shipped set; the 190,000
  full-catalogue ceiling changes only with owner-visible cost
  statement (4.3).
- **Measurement definition (section 2)**: changes only by spec
  amendment with every budget re-baselined in the same commit. A
  compressor or level change that makes files measure smaller is
  a re-baseline, not a saving, and is reported as such.

### 10.2 Evidence required

A breach or raise request carries, in the commit or its linked
spec amendment:

1. The measured figure under section 2, with the ablation
   breakdown naming which block grew.
2. The alternatives priced: split (new tag, its tier, group cap),
   trim (scope named, where it goes), pattern/icon/string savings
   attempted, each with byte figures.
3. Library and route impact in bytes, including the pattern
   multiplier if a shared block changes (6.2).
4. The user cost statement: who pays the extra bytes, on which
   surface, at the slow-network profile (8.1).
5. An expiry or review trigger if the raise is temporary (for
   example, until a named split lands).

A request without the ablation breakdown is returned unreviewed.
"It does not fit" is a symptom; the breakdown is the diagnosis.

### 10.3 No silent edits, no parking lots

- Caps live in exactly one machine-readable place each (manifest
  fields per 5.4, validator constants for route/library caps) and
  in this spec's tables. A diff touching a cap constant without
  the 10.2 evidence fails review by rule, and the validator prints
  cap values every run so an unreviewed change is visible in the
  next CI log regardless.
- WARN-style time-boxed overages follow the validator severity
  model: an overage allowlist entry carries owner and expiry;
  expired entries become errors automatically. There is no
  permanent warning tier for size.
- Stale caps are also defects: a component measuring under 60
  percent of its tier for two consecutive releases is re-tiered
  down or the headroom is justified by named planned scope.
  Headroom hoarding is how budgets stop meaning anything.

## 11. Conflicts and the side taken

- **C1. KB undefined (1,000 vs 1,024).** Specs label tiers in KB
  without defining it (validator C5). Side taken: 1,000 bytes
  everywhere (D1), matching seats 88/90 exact-byte ruling. Audit 97
  ratifies for all specs; any spec figure that meant 1,024 is
  superseded by the exact byte tables here.
- **C2. Library cap 100,000 vs 72-entry catalogue.** Phase 1 set
  the cap when the library was 32 files; batch 7 catalogued 72.
  Side taken: cap governs a shipped release set and grows by
  admission (D3, section 4); the alternative -- pretending 72
  files fit 100,000 -- would force either fake tiers or silent
  scope loss. Audit 97 ratifies the admission formula and the
  190,000 ceiling; the owner sees the ceiling before the proposed
  batch that would cross it.
- **C3. Newsletter 4,000/7,500 and notification 4,500/11,000 vs
  tiers.** Side taken: newsletter raises to l with retained 4,000
  sub-cap and 7,500 pair cap; notification trims list/item to
  m/s under the retained trio cap (5.2). The asymmetry is
  deliberate: consent machinery is honesty-critical and priced by
  its spec, while a notification row at 4,500 is scope that
  belongs in its list. Audit 97 ratifies both and the sub-cap /
  group-cap schema extension (5.4).
- **C4. "Excluding embedded bodies" (footer, trust) and overage
  reporting (empty-state).** Side taken: everything counted (2.3),
  concrete trim paths named (5.3), empty-state named as the one
  public exception candidate if scene simplification is not
  enough. Audit 97 ratifies; the footer/trust spec sentences are
  superseded on measurement, their tiers stand.
- **C5. Index allocation rows sum to 80,000 against a 60,000
  total.** Side taken: rows are ceilings, section 7.1 allocation
  is the gate (D8). Audit 97 ratifies the allocation; the index
  spec's remedy (split attribute/event names to the lazy search
  chunk) is adopted as the first response to manifest growth.
- **C6. Search sub-caps (data 28,000 + engine 10,000) exceed the
  shell's 35,000 search cap.** Side taken: combined 35,000 is the
  gate, sub-caps are ceilings with the interaction stated in
  section 7. Audit 97 ratifies.
- **C7. Icon manifest route size unbudgeted ("if it alone exceeds
  35,000").** Side taken: manifest budgeted at 27,000 inside the
  route cap with a split-by-namespace remedy (7.3). Audit 97
  ratifies with seat 85's corrected registry count.
- **C8. Detail route: 35,000 shell-side vs including demo data.**
  Detail spec says shell-side with component dynamic-imported;
  seat 88 acceptance says 35,000 including demo data at most
  10,000. Side taken: route-owned 35,000 includes manifest chunk
  and demo data, excludes only tier-gated component files, and the
  readout prints the honest incremental total (7.2, 7.4). Audit
  97 ratifies the counting rule.
- **C9. Address-form allowances sum to 97 percent of l.** Not a
  spec conflict but an arithmetic flag (6.4): side taken is trim
  order named now, applier wave plans this file first. Audit 97
  notes it as the library's tightest file.
- **C10. Review-summary at m.** Assigned m against histogram +
  aspects + photo-strip scope; side taken: trim (photo strip to
  slot) before raise if it overflows (3.2). Audit 97 ratifies or
  pre-raises to l with the +1,000 cost recorded.

### Audit seat 97 ratification list (consolidated)

1. KB = 1,000 bytes program-wide; exact byte tables in this spec
   supersede KB labels elsewhere (C1).
2. Tier assignment table (section 3): counts 20 s / 29 m / 23 l;
   shipped 5/14/13, proposed 15/15/10 (D4).
3. Library cap as shipped-set cap with admission formula and
   190,000 full-catalogue ceiling (C2).
4. Newsletter l + 4,000 sub-cap + 7,500 pair cap; notification
   l/m/s + 11,000 trio cap for one release (C3).
5. Manifest schema extension: `sizeSubCap`, `sizeGroup`,
   `sizePartCaps`, or the validator-data fallback (5.4).
6. No measurement exclusions; footer/trust/empty-state paths
   (C4).
7. Showcase allocation tables and counting rules (C5, C6, C7,
   C8), including icon manifest 27,000 inside its route.
8. Raw caps 7,000 / 9,500 / 12,000 alongside gzip caps (2.2).
9. Pattern/icon/string/alias allowances and the 40-percent flag
   rule (section 6).
10. Breach process: raise-before-feature, ablation evidence,
    down-tiering of hoarded headroom (section 10).

## 12. Acceptance checks

Each check is measurable in CI (validator plus browser-check) or
by manifest comparison. A check that cannot be automated says so
and names the manual evidence.

- A1. Tier completeness: every manifest entry (72 at spec time)
  carries `sizeTier` in {s, m, l} equal to section 3's table;
  counts generate as 20/29/23. Mutating one entry's tier without
  amending this spec fails the manifest-vs-spec comparison.
- A2. Deterministic measurement: two validator runs on the same
  commit produce byte-identical size reports (except elapsed
  time); the report header names Node/zlib versions; gzip
  parameters are level 9, mtime 0, no filename, verified by a
  fixture file with a known expected size.
- A3. Per-file gates: every shipped file's gzip size is at most
  its tier cap (2,600 / 3,500 / 4,500) and raw size at most its
  raw cap (7,000 / 9,500 / 12,000). Headroom under 5 percent
  prints REVIEW. Unassigned tier fails (BZV-ONE-007).
- A4. Group and sub-caps: newsletter pair sum at most 7,500 with
  signup at most 4,000; notification trio sum at most 11,000;
  address district-table ablation delta at most 1,400. Each cap
  is declared in the manifest (or validator data per 5.4) and
  printed with headroom.
- A5. Library total: sum of shipped per-file gzip sizes at most
  the current library cap (100,000 for the redesign release;
  thereafter per admission record). The report prints cap,
  total, headroom, average per file, and average tier utilisation;
  utilisation over 83 percent on the shipped 32 fails even if
  every per-file gate passes.
- A6. Icon discipline: every file's embedded ICONS keys equal its
  manifest `icons` list plus generic (and prod fallbacks where
  applicable); no unused embedded key; core-key count within the
  tier ceiling (6/10/16) or a ratified exception on record.
- A7. Pattern pricing: ablation deltas for button, input,
  numerals core/date, icon helper, banned-vocabulary, and phone
  core blocks are within section 6.2 allowances in every carrying
  file; a pattern block over allowance fails naming the pattern
  and every carrier's projected growth.
- A8. Strings and alias: strings-table ablation delta within
  300/500/800 by tier; alias delta within 500 per file; library
  alias spend sum at most 6,000. A file fitting its tier only by
  dropping Bangla strings fails the Bangla completeness check
  first -- order of failures is part of the check.
- A9. Showcase initial payload: shell plus index measured from
  the delivered file list at most 60,000, with per-part figures
  against the 7.1 allocation; network log on index load shows
  zero component files, zero icon-manifest bytes, zero demo data,
  zero search index.
- A10. Route budgets: each route-owned payload at most 35,000
  against section 7 allocations; detail chunk at most 8,000;
  demo data per detail route at most 10,000; search combined at
  most 35,000 with data split trigger at 28,000 exercised by a
  fixture index; icon manifest module at most 27,000.
- A11. Readout honesty: footer route readout matches the CI
  figure within 1,000 bytes on every route in browser-check;
  readout absent (not estimated) when manifest data is removed in
  a fixture build.
- A12. Lazy boundaries: browser-check network logs prove the
  8.2 load order; prefetch suppressed under data-saver and
  slow-2G emulation; at most 1 prefetch in flight; live-preview
  imports only after explicit request, at most 2 concurrent, at
  most 6 mounted.
- A13. Degradation: under data-saver emulation, the 8.4 order is
  observed (no prefetch, schematic previews, reduced motion,
  simplified art) while content, controls, accessible names,
  Bangla strings, and honesty furniture remain present and
  operable in the rendered scan. Manual evidence: one
  slow-network pass on a real low-end device per release, owner
  verdict recorded; CI emulation does not substitute for it.
- A14. First paint: throttled browser-check (400 kbit/s, 400 ms
  RTT) reports first meaningful text with at most 25,000 gzip
  bytes transferred; timing regression beyond 2x baseline fails
  review. CLS 0 on route load at 390x844 and 1440x900.
- A15. Art weight: scene bodies within catalogue caps (promo,
  empty, trust, prod) by manifest byte counts; no data URI, no
  external image, no webfont in any delivered file (validator EXT
  family); demo fixtures contain no external image URL.
- A16. Breach-process audit: cap constants in manifest/validator
  match this spec's tables; any commit in the pushed range
  touching a cap constant without the 10.2 evidence block in its
  message or linked amendment is flagged REVIEW in the report.
  Manual evidence: audit 97 ratification record for section 11's
  list, checked off item by item, none silently dropped.
- A17. Zero emoji and zero external resources in every budgeted
  payload, per the validator EMO and EXT families -- a budget met
  by an emoji icon or an external asset is recorded as a failure
  of both families, never as a size success.
