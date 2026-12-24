# BazaarUI — `bz-seller-card` redesign specification

Seat 44, Phase 2 design. Design spec only; appliers implement from this
file. Zero emoji anywhere in this component, its demo data, or its
strings. Every glyph is a custom-built icon referenced by key only; this
spec contains no raw SVG and appliers copy no path data from it.

Grounding, in precedence order:

1. Phase 1 `docs/redesign/research-integration.md` — seller credibility
   metrics directive (five defined host-computed metrics, no composite
   score, cohort windows with maturity lag, Asia/Dhaka clocks, sample
   tiers, adversarial rounding, Wilson lower bound for ranking,
   arm's-length orders only, capped disclosed exclusions,
   platform-declared zone disruption only, neutral new-seller state,
   identity/payout change resets metrics and tenure), trust law (claim =
   guarantor + scope + limit + remedy or it does not render; one trust
   badge per entity; banned unqualified claims; no demo trust defaults),
   review credibility (verification tiers replace boolean verified),
   API grammar (no data defaults, controlled state, `bz-entity-verb`
   events), Bangla i18n and RTL directives, honesty law.
2. `docs/redesign/design-integration.md` — canonical-source ruling
   (colour-light / colour-dark-cvd own colour values; this spec names
   tokens and invents no hex) and batch 2/3 coordinator rulings.
3. Foundations: `cards-surfaces.md` (seller variant geometry, surface
   tiers, reserved rows), `badges-chips.md` section 4.5 (trust badge is
   a disclosure trigger, one per entity; verified-delivery chip never
   appears on a seller card), `icons-status.md` sections 0, 4.1–4.6
   (`shield` / `shield-check` / `award` / `verified-seal` are
   claim-gated), `spacing-layout.md`, `typography.md`, `buttons.md`,
   `radius-shadow-elevation.md`, `focus-forced-colors.md`, `motion.md`.
4. Siblings: `component-market-footer.md` section 6 (structured claim
   schema, composed claim line, banned vocabulary — reused verbatim in
   section 7 below), `component-rating-stars-summary.md` (seller rating
   strip construction, caps, small-sample law), `icons-core-nav.md`
   (`store`, `chat`, `heart`, `chevron-down` keys and flip registry).
5. Current code `components/seller-card.js` is the migration source, not
   a design input. Its invented defaults are deleted by section 18.

## 0. Non-negotiable law for this slice

1. **Five metrics, no composite.** The seller record is exactly the five
   defined metrics of section 4: response, dispatch on time,
   seller-attributed cancellation, disputes, tenure. There is no total
   score, grade, tier label ("Gold seller"), percentile, star-equivalent
   of the five, or averaged percent anywhere in this component, its
   accessible names, or its events. A host that wants ranking uses the
   per-metric Wilson lower bound of section 5.4 outside the card; the
   card never sorts, ranks, or compares sellers.
2. **All five or none.** A surface shows all five metric cells or no
   metric values at all (compact kind, section 3.4). Cherry-picking the
   flattering subset is a honesty defect, not a layout option. A metric
   whose data is absent or invalid renders its cell in the unavailable
   state (section 11) in its fixed position; it is never dropped so the
   remaining four look complete.
3. **Fraction before percent, sample always visible.** Every rate shows
   its exact numerator and denominator beside any percent, at every
   sample size, in text colour (never muted into invisibility, never
   tooltip-only). Percent forms follow the sample tiers and adversarial
   rounding of section 5; a percent without its fraction does not
   render.
4. **No data defaults.** Absent or invalid host data renders the
   specified empty/unavailable state, never a demo name, rating,
   response rate, follower count, or verified badge. The legacy
   fallbacks (`Seller`, `0`, clamped rating, boolean `verified`,
   display-string percents, compacted follower counts) are deleted.
5. **Trust glyphs are claim-gated.** `shield-check`, `award`, and any
   trust badge render only inside a complete structured claim or
   attestation (sections 6–7). `shield` (empty) never renders on this
   card. `verified-seal` never renders on this card (conflict C4).
   At most one trust glyph appears on the card at a time (section 7.3).
6. **New is neutral.** A new seller is a factual state with the same
   geometry, the same identity treatment, and no warning colour, low
   score, or caution iconography (section 8). Absence of record is
   stated as absence, never scored as failure.
7. **Controlled actions.** Chat, follow, and visit are host-controlled
   requests (section 9). The component never optimistically flips
   following state or increments a follower count; counts change only
   when the host echoes new data.
8. **44px floor, container queries only.** Every interactive element is
   at least `--bz-control-h-min` (44px) in both dimensions at every
   container width. Layout queries the card container at allowlisted
   thresholds only (360 / 400 / 480 / 560 / 768); viewport queries are
   banned inside the component. Render once, patch in place; focus and
   disclosure state survive data refresh.

## 1. Purpose and boundary

The card answers, in fixed order: who is this seller, what exactly has
been checked about them, what is their measured record (five defined
metrics with samples and windows), and how do I reach or follow them.

| # | Region | Question | Renders when |
|---|---|---|---|
| 1 | Identity header | Who is this seller? | Name present (section 11 otherwise) |
| 2 | Identity / trust row | What was checked, by whom, until when? | Complete attestation or claim only |
| 3 | Metric record | What is the measured record? | Full kind; cells individually gated |
| 4 | Record disclosure | How is this calculated, what is excluded? | Full kind, always (method is part of the claim) |
| 5 | Actions | Visit, chat, follow | Each action host-enabled or disabled-with-reason |

Boundary exclusions, owned elsewhere and never duplicated here: product
rating distribution and histogram (`bz-review-summary`), seller chat
thread (`bz-seller-chat`), assurance list beyond one claim (footer
strip / trust-badge seat), returns and warranty terms
(`bz-return-terms`), follower list, shop catalogue. The optional seller
rating summary of section 10 is a shorthand that must match its proof
surface; it is not a sixth metric and never feeds any composite.

DOM order equals visual order equals reading order at every width. No
CSS `order`, no grid placement that reorders focusable content away
from DOM sequence. The five metric cells are always in the section 4
order; hosts cannot reorder them, because order is part of the
definition a buyer learns across sellers.

## 2. Token and icon interface

### 2.1 Colour tokens (names only)

Surfaces and text: `--bz-surface` (card fill), `--bz-surface-inset`
(metric well, avatar/logo well), `--bz-surface-muted` (pressed action
wash, skeleton blocks), `--bz-bg` (page behind the card, never a card
fill), `--bz-text` (name, metric values, fractions, sample sizes,
disclosure prose, claim line), `--bz-text-muted` (metric labels,
window lines, location, follower meta; never a value, fraction, or
limit), `--bz-border` (card hairline, cell dividers),
`--bz-border-strong` (hover edge, secondary button boundary, avatar
well boundary where it must read against a photo).

Primary family: `--bz-primary` (visit-shop fill, following-state check
disc), `--bz-on-primary` (label and check on primary),
`--bz-primary-soft` (trust badge and identity chip fill, following
button wash, selected disclosure wash), `--bz-primary-text` (identity
chip label, disclosure trigger, chat/follow labels where primary).
`--bz-primary` as text is banned.

Semantic: `--bz-success-text` with `--bz-success-tint` only for a
host-confirmed chat-available state word and icon; `--bz-warning-text`
with `--bz-warning-tint` only for stale-record and paused-shop notices
(always with exact dates in `--bz-text`); `--bz-danger-text` with
`--bz-danger-tint` only for the unavailable-data error block.
Metric values are never coloured by quality: a 61% dispatch rate and a
99% dispatch rate are both `--bz-text`, because colour-coding the
record would be a composite judgement by hue and would fail CVD
redundant-encoding law. Sale, saved, and accent tokens never appear,
except `--bz-accent` with `--bz-star-stroke` inside the optional
single-star rating summary of section 10 (the marigold ration; that
star is then the card's only marigold element).

Focus: `--bz-focus-inner` plus `--bz-focus-ring`, the double ring of
`focus-forced-colors.md` (2px inner, 3px outer, 5px footprint).
Dark theme is the same names with dark values and the lightness
ladder (inset below surface). One alias block maps semantic tokens to
private names with light literals and a dark media-query override;
body CSS uses aliases with no fallbacks. Standalone dark precedence:
theme attribute, then host tokens, then OS preference.

### 2.2 Non-colour tokens

Spacing `--bz-space-1` to `--bz-space-9` as tabulated in
spacing-layout section 1. Control heights `--bz-control-h-min` (44px
floor: disclosure trigger, compact actions), `--bz-control-h` (48px:
visit/chat/follow). Radius `--bz-radius-md` (12px: card, metric well,
avatar well), `--bz-radius-sm` (8px: identity chip inner elements,
skeleton blocks), `--bz-radius-pill` (trust badge, identity chip,
unread count badge), `--bz-radius-round` (following check disc,
presence dot). Shadow `--bz-shadow-0` in lists, `--bz-shadow-1`
standalone (section 3.1); shadow is never animated and never appears
on hover. Motion `--bz-duration-1` (120ms), `--bz-duration-2` (180ms),
`--bz-ease-standard`, `--bz-ease-enter`, `--bz-ease-exit`; transform
and opacity only. Direction `--bz-dir-sign` for the disclosure chevron
rotation sign where a physical transform is unavoidable; logical
properties everywhere else.

Typography roles (typography.md): seller name `h3` (18px/600, Bangla
line-height 1.50 reserved), metric value `body-strong` (15px/600,
tabular numerals), metric label `label-sm` (12px/600; uppercase
transform Latin only, reset for Bangla), fraction and evidence line
`small` (13px), window line `caption` (12px; `small` when Bangla per
the caption rule), meta line `body-sm` (14px), disclosure prose
`body-sm`, claim line `body-sm`, button labels per buttons.md md size
(15px/600).

### 2.3 Icon keys (keys only)

| Key | Where | Size | Flip in RTL |
|---|---|---|---|
| `store` | Avatar-well fallback when no logo and no name initial; visit-shop button | 24 / 18 | Never |
| `chat` | Chat button; chat state line | 18 / 16 | Yes |
| `heart` / `heart-fill` | Follow button, not-following / following | 18 | Never |
| `check` | Following-state companion where space allows | 16 | Never |
| `shield-check` | Identity attestation or protection claim, claim-gated (sections 6–7) | 16 | Never |
| `award` | Named honour only, claim-gated (section 7.2) | 18 | Never |
| `info-circle` | Record-disclosure trigger; stale-record notice | 16 | Never |
| `chevron-down` | Disclosure trigger trailing glyph | 16 | Never (vertical) |
| `clock` | Paused-shop reopen line; chat away line | 16 | Never |
| `calendar` | Tenure cell companion in disclosure only | 16 | Never |
| `star-fill` | Optional rating summary single star (section 10) | 16 | Never |
| `error-cross` | Unavailable-data block | 20 | Never |
| `warning-triangle` | Stale-record notice only, with dates | 16 | Never |

No other keys. In particular: no `shield` (empty shield reads as the
promise itself), no `verified-seal` (reserved for verified-delivery
tier), no `lock` (no credential boundary on this card), no `truck` or
`package-check` as metric decoration (dispatch is a number with a
definition, not a glyph), no percent glyph (percents are text), no
thumb keys. No attribute accepts an icon key, raw SVG, or emoji.
Icons are decorative (`aria-hidden`, non-focusable); the adjacent word
always carries the meaning.

## 3. Anatomy and exact measurements

### 3.1 Shell

- Card: `--bz-surface` fill, 1px `--bz-border`, `--bz-radius-md`
  (12px), padding `--bz-space-6` (16px) on all sides, internal stack
  gap `--bz-space-5` (12px) between regions. No external margin;
  hosts own spacing around the card.
- Context is a presentational enum, `context="list"` (default) or
  `context="standalone"`. List: `--bz-shadow-0`. Standalone:
  `--bz-shadow-1`, `max-inline-size: 720px` (`--bz-shell-reading`).
  A card never gains shadow on hover, focus, or selection; there is
  no selected state for a seller card.
- Container: the card queries its own inline size via the named
  container the host establishes, falling back to its own box when
  standalone. Thresholds used: 400 and 560 only, from the allowlist.
  Below 400 is the mobile layout; 400–559 is the wide-mobile /
  narrow-column layout; 560 and up is the desktop layout. The same
  card in a 340px sidebar on desktop renders the mobile layout.
- Minimum usable container is 280px. Below 280px the host must use a
  list-row or link pattern instead; the component still renders
  without horizontal overflow (metric grid collapses to one column,
  actions stack) but that width is outside the acceptance matrix.

Anatomy (full kind, desktop; LTR diagram, RTL is the mirror):

```
+------------------------------------------------------------------+
| [logo 48] Shop name                    [identity chip]           |
|           District, Division - rating - followers                |
| +--------------------------------------------------------------+ |
| | RESPONSE   DISPATCH   CANCELLED   DISPUTES    TENURE         | |
| | 94%        99%        1.3%        1.3 per 100 3 yr 4 mo      | |
| | median     1,980 of   26 of       3 of 240    active 31 of   | |
| | 42 min     2,000      2,000       orders      41 months      | |
| | 47 of 50   last 90 d  last 90 d   180-day     since Mar 2023 | |
| | chats                                cohort                 | |
| +--------------------------------------------------------------+ |
| (i) How this record is calculated              Updated 24 Dec    |
| [ Visit shop ] [ Chat ] [ Follow ]                               |
+------------------------------------------------------------------+
```

### 3.2 Identity header

- Row: avatar/logo well 48x48px, `--bz-radius-md`, `--bz-surface-inset`
  fill, 1px `--bz-border`; gap `--bz-space-5` (12px) to the text
  block; identity chip (section 6) at inline-end when present and the
  container is 400 or wider, otherwise on its own row below the meta
  line (never squeezed beside a truncating name).
- Logo image: `object-fit: contain` on the inset well (logos are
  never cropped), decorative alt when the name is adjacent. Broken or
  rejected image falls back to the initials form, never a broken-image
  glyph. Initials form: first grapheme cluster of the name (Bangla
  conjunct-safe, section 15), `h3` role, `--bz-primary-text` on
  `--bz-primary-soft`. No name and no logo: `store` icon 24px centred
  in the well — but that state only occurs inside the unavailable
  state of section 11, because a nameless seller card does not render
  as a seller.
- Name: `h3` role, heading level host-set (section 12), maximum two
  lines reserved (min-block-size 54px at Bangla line-height when the
  meta line is absent, so grids align), grapheme-safe ellipsis only
  past two lines with the full name in the accessible name and
  `title`. The name is host text, bidi-isolated, never localised,
  never truncated in the accessible name.
- Meta line (`body-sm`, `--bz-text-muted`, wraps, never truncates):
  location (`{district}, {division}` host text, each part optional,
  omitted entirely when both absent — no "Bangladesh" default), the
  optional rating summary (section 10), and the optional follower
  count (section 10), separated by a centred dot with
  `--bz-space-3` (6px) gaps. Absent parts leave no separator.
- Paused/closed notice, when present (section 8.2), sits between
  header and metric well: full-width inset block, `--bz-radius-md`,
  padding `--bz-space-5`, `clock` icon 16px, `body-sm` text in
  `--bz-text` on `--bz-warning-tint` with a hairline
  `--bz-warning-text` edge. It is content, not a state flicker; the
  card grows by the block and reserved rows above it do not move.

### 3.3 Metric well and cells

- Well: `--bz-surface-inset`, `--bz-radius-md`, padding
  `--bz-space-5` (12px), no border (tone separates; the well contains
  no control). Grid gap `--bz-space-4` (8px) both axes. Cell dividers:
  1px `--bz-border` inline-start edge on every cell except the first
  in its row, implemented so RTL mirrors; dividers are decorative and
  never the only boundary of anything interactive (cells are not
  interactive).
- Cell anatomy, fixed row reserves so all five cells and all cards in
  a grid align across missing data (Bangla line-heights first):
  label row min-block-size 32px (two `label-sm` lines), value row
  24px (`body-strong`, tabular), evidence row min-block-size 40px
  (two `small` lines: fraction, median, or active-months pairing),
  window row min-block-size 36px (two `caption`/`small` lines).
  Cell min-block-size is therefore 32 + 24 + 40 + 36 + 3 x 4px row
  gaps = 144px. Text may wrap past the reserve (the cell and its row
  grow); it never clips, truncates a fraction, or shrinks type.
- Grid templates by container:
  - 560 and up: five equal columns, one row. Each column at 560
    container is (560 - 32 card padding - 24 well padding - 32 gaps)
    / 5 = 94.4px minimum; fractions wrap inside the evidence reserve.
  - 400–559: six-column grid; response, dispatch, cancellation span
    2 each on row one; disputes and tenure span 3 each on row two.
  - Below 400: two columns; response spans both columns on row one
    (it carries the median), dispatch and cancellation row two,
    disputes and tenure row three. At 320 container each half column
    is (320 - 32 - 24 - 8) / 2 = 128px.
- Cell content order is always label, value, evidence, window. The
  value is the percent form of section 5 (or tenure duration); the
  evidence line always carries the exact fraction or pairing; the
  window line always names the cohort in words ("Last 90 days",
  "180-day cohort", "Since {month year}"). A value without its
  evidence and window lines does not render.

### 3.4 Compact kind

`kind="compact"` renders identity header, identity/trust row, and
actions, plus the record-disclosure trigger relabelled "Seller record
and how it is calculated" whose panel contains the five metric cells
in the section 3.3 grid. No metric value is visible while collapsed.
This is the all-five-or-none law applied to density: compact saves
space by hiding the whole record behind a labelled disclosure, never
by showing the best two metrics. Compact min-block-size without an
identity row is 16 + 48 header + 12 + 44 trigger + 12 + 48 actions
+ 16 = 196px at default type; the identity row and meta wrap may grow
it. Compact is for rails and order summaries; product detail and
seller directory surfaces use full kind.

### 3.5 Disclosure row and actions row

- Disclosure row: trigger is a link-button, min-block-size
  `--bz-control-h-min` (44px), `info-circle` 16px + label + 
  `chevron-down` 16px, `--bz-primary-text`, persistent underline on
  the label. The updated-at line ("Record updated {date}") sits at
  inline-end in `small` `--bz-text-muted` at 400 and up, and wraps
  below the trigger under 400. The date is decision-relevant and is
  never omitted when metrics render (section 4.6).
- Actions row: three buttons, `--bz-control-h` (48px), gap
  `--bz-space-4` (8px). At 400 and up: three equal columns (visit,
  chat, follow in DOM order). Below 400: visit and chat share row one
  as equal columns, follow spans row two at 44px (`sm` button size is
  permitted only for this stacked follow, never for visit or chat).
  Button anatomy per buttons.md md: icon 18px, icon-to-label gap
  `--bz-space-4`, label 15px/600, padding-inline `--bz-space-7`
  (20px) primary, `--bz-space-6` (16px) secondary/ghost. Labels never
  truncate; a label that does not fit wraps the button taller, it
  never shrinks type or drops the icon to save width.
- One primary per card: visit shop. Chat and follow are secondary.
  When visit is absent (host supplies no shop destination), chat
  becomes primary; follow is never primary, because following is not
  the decision the card exists for.

## 4. The five defined metrics

Metrics are host-computed from arm's-length activity and supplied as
structured counts (section 12). The component derives only display
forms (percent, fraction order, median unit, tenure duration) from
those counts; it never recomputes a cohort, pools sellers, or accepts
a host-supplied percent. A host-supplied percent field is an unknown
field: ignored at runtime, flagged by the validator. Two sources for
one number is how records drift from reality.

Common contract for the four rate metrics: `numerator`, `denominator`,
`excluded` (count, required, may be zero), `windowStart`, `windowEnd`
(offset datetimes), plus the card-level `asOf` and `epochStart`
(section 4.6). Validation is per metric: numerator and denominator are
non-negative integers, numerator never exceeds denominator, window
length matches the definition within one hour, window end never
exceeds `asOf`, window start never precedes `epochStart`. Any failure
renders that cell unavailable (section 11) and logs; the other cells
are unaffected. Durations are absolute elapsed time; calendar dates
and month boundaries are Asia/Dhaka. The buyer's timezone never moves
a cohort boundary.

### 4.1 Response — rate with median speed

- Denominator: eligible buyer-initiated conversations whose first
  buyer message arrived in the cohort window
  [`asOf` - 90 days, `asOf` - 24 hours). The 24-hour maturity lag
  means every counted conversation has had its full response window;
  a message from three hours ago is not yet evidence.
- Numerator: denominator conversations where the seller sent a
  substantive reply within 24 hours of the first buyer message.
  Automated greetings, away messages, and platform templates are not
  replies and never count, however fast they are.
- Eligible excludes, counted in `excluded` and disclosed in aggregate:
  spam or abuse-flagged threads, platform/system threads, threads
  from the seller's own or affiliated accounts, and buyer messages
  withdrawn before any seller reply was possible. A buyer asking a
  hard question is eligible; difficulty is not an exclusion.
- Median speed: host-supplied `medianResponseMinutes` (integer),
  the median elapsed time to first substantive reply across numerator
  conversations only. Required when numerator is positive, forbidden
  (must be absent) when numerator is zero; a median of zero minutes
  is invalid data, not instant service. Display form is section 5.3.
- Evidence line: "Median {duration}" then "{numerator} of
  {denominator} chats". Window line: "Last 90 days". Label:
  "Responds within 24 hours" — the label states the definition, so
  the percent cannot be misread as any-reply-ever.

### 4.2 Dispatch on time

- Denominator: confirmed orders whose promised dispatch deadline
  falls in [`asOf` - 90 days, `asOf` - 48 hours). The 48-hour maturity
  lag covers carrier scan ingestion; an order whose deadline passed
  yesterday is not yet judged on a scan that may still arrive.
- Numerator: denominator orders with a carrier acceptance scan at or
  before the promised deadline. Label creation, packing, "ready for
  pickup", and seller-marked dispatched are not acceptance and never
  count. All confirmed orders are in the denominator, including
  cash-on-delivery orders and orders later returned.
- Excludes, disclosed in aggregate: orders cancelled by the buyer
  before confirmation completed, confirmed fraud orders reversed by
  the platform, test orders, and orders inside a platform-declared
  zone disruption (section 4.7). Seller stock-outs, courier choice,
  and packaging delays are the metric, not exclusions.
- Evidence line: "{numerator} of {denominator} orders". Window line:
  "Last 90 days". Label: "Dispatched on time".

### 4.3 Seller-attributed cancellation

- Denominator: confirmed orders in the cohort
  [`asOf` - 104 days, `asOf` - 14 days): a 90-day cohort matured 14
  days so late cancellations land in the cohort that caused them.
- Numerator: denominator orders cancelled before carrier acceptance
  for a seller-attributed reason from the closed set: seller
  cancelled, stock-out, listing or price error, failure to dispatch
  by the deadline resulting in cancellation, seller-requested buyer
  cancellation. The last item exists because asking the buyer to
  press cancel does not move attribution.
- Buyer-attributed cancellation (changed mind, wrong address supplied
  by buyer, buyer unreachable after documented attempts) is not in
  the numerator and stays in the denominator; it is not an exclusion,
  because removing it would let sellers shrink the denominator by
  provoking buyer cancels. Excludes are the same closed set as
  dispatch (pre-confirmation buyer cancel, reversed fraud, test,
  declared disruption), disclosed in aggregate.
- Lower is better, and the label says so in words: "Cancelled by
  seller". The cell carries no green/red quality colour (section
  2.1); direction is carried by the label and the disclosure
  definition, identically for every seller.

### 4.4 Disputes — 180-day cohort

- Denominator: orders completed (delivered, or cash-on-delivery
  collected) in [`asOf` - 210 days, `asOf` - 30 days): a 180-day
  cohort matured 30 days so every counted order has had its full
  dispute window.
- Numerator: denominator orders with a buyer dispute opened within
  30 days of completion, counted at opening, not at resolution.
  Counting only upheld disputes would reward slow resolution and
  pressured withdrawals; the disclosure separately states how many
  of the numerator were resolved in the buyer's favour, the seller's
  favour, or are still open, when the host supplies that split
  (`disputeOutcomes`, three counts summing to the numerator or the
  split is omitted and logged).
- Display form is per 100 completed orders (section 5.2), because a
  percent of a percent-scale event hides resolution. Label:
  "Disputes per 100 orders". Evidence line: "{numerator} of
  {denominator} orders". Window line: "180-day cohort".

### 4.5 Tenure with active-months pairing

- `firstSaleAt`: datetime of the first completed sale in the current
  epoch (section 4.6), or absent when the host asserts no completed
  sale yet. `activeMonths`: count of distinct Asia/Dhaka calendar
  months, from first sale through `asOf`, containing at least one
  completed sale. `completedSales`: exact count, required when
  `firstSaleAt` is present.
- Value: completed calendar months of tenure at `asOf`, floored,
  with zero parts omitted from the template (never "0 years 7
  months"),
  rendered as years and months ("3 years 4 months", "7 months",
  "Under 1 month" when floored tenure is zero but a first sale
  exists). Tenure is never rounded up; a seller at 11 months 29 days
  is not "1 year".
- Evidence line pairs tenure with activity so an old dormant account
  cannot borrow age: "Active {activeMonths} of {tenureMonths + 1}
  months" plus "{completedSales} completed sales" when space wraps
  to the second evidence line. Window line: "Since {month year of
  firstSaleAt, Asia/Dhaka}".
- Validation: `activeMonths` is at least 1 and never exceeds the
  number of calendar months from first sale through `asOf`;
  `completedSales` is at least `activeMonths`. Failure renders the
  cell unavailable; tenure is never derived from account creation
  date, which the schema deliberately has no field for.

### 4.6 Epoch, freshness, and the updated-at line

- `epochStart`: datetime of the last identity or payout-account
  change, or the seller's start when none. An identity or payout
  change resets all five metrics and tenure: cohorts never reach
  across the epoch boundary, `firstSaleAt` is the first completed
  sale of the new epoch, and the disclosure states "This record
  starts {date}, when the seller's verified identity or payout
  account last changed. Earlier activity is not counted." when
  `epochStart` is after the seller's first activity. Buying an aged
  shop therefore buys no record.
- When the epoch is younger than a metric's window, the window is
  truncated at `epochStart`, the window line states the actual start
  ("Since {date}") instead of "Last 90 days", and sample tiers apply
  to the smaller denominator. The component validates the truncated
  length against `epochStart` and `asOf` instead of the full cohort
  length in this case only.
- `asOf`: datetime the host computed the record, required whenever
  any metric renders. The disclosure row shows "Record updated
  {date, Asia/Dhaka}". Freshness: at most 48 hours old renders
  normally; older than 48 hours adds the stale notice ("This record
  was last updated {date} and may be out of date.") with
  `warning-triangle` in the disclosure panel and keeps values
  visible with their date; older than 7 days suppresses every
  percent form (fractions and dates remain) because a stale percent
  reads as current. Metrics with no `asOf` do not render.

### 4.7 Exclusions cap and zone disruption

- Exclusions are capped: when `excluded` exceeds 5 percent of
  `excluded + denominator` for a metric, that metric's percent form
  is suppressed (fraction, excluded count, and window remain), the
  cell is badge-ineligible (section 5.4), and the disclosure states
  the excluded count and that it exceeds the cap. Suppression, not
  silence: the buyer sees the fraction and the size of the hole.
- Zone disruption exclusions exist only under a platform declaration:
  the host supplies `disruptionDeclarations` (array of
  `{ id, zoneLabel, startsAt, endsAt }`) and any excluded count
  attributed to disruption without a covering declaration is invalid
  data for that metric. Seller-declared disruption ("courier was
  slow in my area") is not a category. Declaration zone and dates
  render in the disclosure verbatim as host text, escaped.

## 5. Sample tiers, adversarial rounding, ranking bound

### 5.1 Sample tiers (per rate metric, by denominator)

| Denominator | Value form | Evidence | Caution |
|---|---|---|---|
| 0 | No percent; value line reads "No eligible {chats/orders} yet" | "0 of 0" never renders; evidence states the window has no eligible activity | None; this is absence, not failure |
| 1–9 | Fraction only, as the value ("3 of 4") | "Small sample" | Mandatory in cell evidence second line |
| 10–29 | Fraction first, percent after ("47 of 50 · 94%") | Fraction is the lead figure | "Small sample" in disclosure |
| 30–99 | Percent first, fraction in evidence | Exact fraction always | None |
| 100 and up | Percent first, fraction in evidence | Exact fraction always | Badge-eligible sample (5.4) |

Tenure has no sample tier; its pairing line is its sample statement.
The tier boundaries are on the eligible denominator after exclusions,
never on all activity received. A seller with 400 chats of which 6
were eligible renders as a 6-sample seller, and the excluded count in
the disclosure explains the other 394.

### 5.2 Adversarial rounding

Rounding always moves against the seller, and the disclosure states
the method in one sentence so the buyer can audit it: "Percents are
rounded against the seller: good rates round down, bad rates round
up, and perfect or zero rates need 100 samples before they display
as 100% or 0%."

- Good rates (response, dispatch): integer percent, floored.
  47/50 displays 94%; 199/200 displays 99%, never 100%. When the
  numerator equals the denominator and denominator is under 100, the
  percent is capped at 99% (50/50 displays "50 of 50 · 99%"). At
  denominator 100 and up, a truly perfect record displays 100% with
  its fraction. When numerator is positive but the floored percent
  would be 0 (possible only at denominator above 100), display
  "<1%" with the fraction; "0%" beside a positive numerator is a
  false claim of absence.
- Bad rates (cancellation): one-decimal percent, ceiled to the next
  tenth. 1/40 displays 2.5%; 1/300 displays 0.4%, never 0.3%. When
  numerator is zero and denominator is under 100, no percent renders
  (fraction only, per tier form with the percent slot empty); "0%"
  requires denominator 100 and up. When numerator is positive the
  ceiled tenth is at least 0.1%; there is no "<0.1%" form.
- Disputes per 100: one decimal, ceiled to the next tenth.
  3/240 displays "1.3 per 100". Zero disputes follows the bad-rate
  zero rule: fraction only under 100 denominator, "0.0 per 100" at
  100 and up.
- Counts (numerators, denominators, excluded, followers, completed
  sales) are exact integers, lakh-grouped, never compacted. A
  compacted denominator cannot be checked; "12.4k followers" is
  deleted vocabulary on this card.

### 5.3 Median duration form

Median response minutes render ceiled to the display unit, against
the seller: under 60 minutes, whole minutes ceiled ("42 min");
60 to 1,440 minutes, hours to one decimal ceiled (61 minutes
displays "1.1 h", never "1.0 h"). The evidence line always prefixes
"Median", and the disclosure defines it as the median across answered
chats only, so a fast median beside a low response rate cannot be
misread as typical for every buyer.

### 5.4 Wilson lower bound and badge gates

- Ranking, where a host ranks sellers by one metric, uses the Wilson
  score lower bound at 95 percent confidence for that metric's
  numerator and denominator, computed by the host. It is never
  rendered on the card, never averaged across metrics, and never
  converted into a grade. Its purpose is exactly that 3-of-3 does
  not outrank 940-of-1,000.
- Any honour or badge claim that rests on a metric (section 7.2)
  requires that metric's denominator at 100 or above, exclusions
  within the section 4.7 cap, record age at most 48 hours, and the
  claim's stated threshold met by the Wilson lower bound, not by the
  displayed percent. The claim schema carries the gate explicitly
  (`metricGate: { metric, denominator, wilsonLowerBoundPercent,
  thresholdPercent }`) and the component validates denominator,
  freshness, and bound-versus-threshold before the glyph renders;
  failing any gate renders the honour as plain disclosure text with
  no glyph, or omits it when the host marks it glyph-only. A badge
  earned at a small sample is the precise fraud the tiers exist to
  prevent.

## 6. Verified identity tiers

Identity verification is an attestation about checks performed, not a
promise about future behaviour, and it replaces the legacy boolean
`verified` outright. There is no boolean form, no checkmark-only form,
and no tier that renders from a flag.

### 6.1 Closed tiers

| Tier | Checks asserted | Chip label template |
|---|---|---|
| `contact-confirmed` | Phone number confirmed by one-time code | "Phone confirmed by {verifier}" |
| `identity-checked` | Government identity document checked; payout account name matches the identity | "Identity checked by {verifier}" |
| `business-checked` | Trade licence checked and unexpired; identity checked; payout account name matches the licence holder | "Business checked by {verifier}" |

The label names the check and the checker. "Verified seller",
"Trusted seller", and every banned phrase of section 7.4 are
unrenderable: the label is composed from the tier template and the
verifier name, never host free text.

### 6.2 Attestation schema and gating

`identity: { tier, verifier, checkedAt, expiresAt, scope, limit,
remedy, policyHref, policyLabel }`. Every field is required;
`expiresAt` is required for `business-checked` (licence expiry) and
`identity-checked`, and for `contact-confirmed` it is the
reconfirmation deadline. `scope` states what was checked, `limit`
states what was not checked and when the check stops being current,
`remedy` states what a buyer does if the attestation proves wrong
(report path, revocation, refund route), and `policyHref` passes the
section 12.4 allowlist. This is the footer claim schema applied to an
attestation, deliberately: a glyph beside "identity checked" with no
scope, limit, remedy, or policy is the banned unqualified claim in a
new costume.

- Complete and unexpired: identity chip renders (section 6.3) and the
  disclosure panel carries the composed attestation line:
  "{verifier} checked {scope}, current until {expiresAt date}. Not
  covered: {limit}. If this is wrong: {remedy}." plus the policy
  link. Document numbers, phone numbers, and licence numbers are
  never rendered, in any field, at any tier; the schema has no field
  for them and the validator rejects digit sequences that look like
  them inside `scope`.
- Incomplete (any field missing, empty, or href rejected): the whole
  attestation renders nothing. There is no degraded text-only chip,
  because a degraded chip is how the boolean verified returns.
- Expired (`expiresAt` before `asOf`, or before now when no metrics
  render): no chip and no glyph. When the host supplies the expired
  attestation, the disclosure states neutrally "The {tier label}
  check by {verifier} expired on {date} and has not been renewed."
  in `--bz-text-muted`. Expiry is stated as a date fact, never as a
  warning badge on the header, because an expired licence check is
  not evidence of misconduct.
- Absent identity data renders nothing and asserts nothing. Absence
  is not labelled "unverified" on the header; only an explicit host
  attestation of `tier: "none"` with verifier and date renders the
  disclosure sentence "No identity check has been completed for this
  seller, as of {date}." with no chip and no glyph. The component
  never infers "none" from silence.

### 6.3 Chip geometry and behaviour

Identity chip: pill, `--bz-radius-pill`, visual min-block-size 28px
inside a 44px disclosure target (badges-chips section 6.3
construction), `--bz-primary-soft` fill, label `small` weight 600 in
`--bz-primary-text`, `shield-check` 16px when it holds the card's one
trust glyph (section 7.3), `chevron-down` 14px trailing. It is a real
button disclosure trigger (`aria-expanded`, `aria-controls`) opening
the same record panel as section 3.5, scrolled to the attestation
block; it is never a link to a generic policy page as its only
disclosure and never tooltip-only. The chip label never truncates;
at narrow containers it takes its own row (section 3.2) and wraps
taller rather than clipping the verifier name.

## 7. Claim-gated trust glyphs and honours

### 7.1 One structured trust claim

`trustClaim` reuses the market-footer claim schema verbatim:
`{ id, kind, guarantor, scope, limit, remedy, policyHref,
policyLabel }`, closed kinds `delivery`, `returns`, `cod`,
`protection`, `warranty`, `authenticity`. At most one claim renders
on the seller card — the one primary trust badge per entity of
badges-chips 4.5. Further claims belong to the assurance list, not to
more badges on this card. A claim renders only when every field is
present and non-empty and `policyHref` passes the allowlist; any
missing part omits the whole claim with no degraded headline form.

- Visible form: trust badge pill (28px visual in a 44px target,
  `--bz-primary-soft`, label 13px/600, `chevron-down` 14px) whose
  label is composed, never host free text: "Buyer protection by
  {guarantor}", "Returns covered by {guarantor}", and the equivalent
  composed label per kind from the string catalog. The badge is a
  disclosure trigger opening the record panel at the claim block,
  which shows the composed claim line from the footer template
  ("{guarantor} covers {scope}, up to {limit}. If it goes wrong:
  {remedy}.") and the policy link (44px row, `--bz-primary-text`,
  persistent underline, `chevron-right` 14px flipping in RTL).
- Length caps and wrap law match the footer: guarantor 60, scope 120,
  limit 80, remedy 160 characters, validator-enforced; overflow wraps
  and never truncates a limit or remedy, because a truncated limit is
  a false claim. All parts are host text, escaped as data.

### 7.2 Named honours (`award`)

`honour: { id, name, source, awardedAt, metricGate? }`. An honour
renders only with a specific name, a named source, and a date
("Top-rated seller, BazaarUI audit, Nov 2026"); a rosette with no
named honour is badge soup and does not render. When the honour rests
on a metric, `metricGate` is required and section 5.4 gates apply.
The honour line lives in the disclosure panel; on the header it may
appear as a text line under the meta line only when it holds the
card's one trust glyph (section 7.3). Honours never stack: one honour
maximum renders, first in host order, duplicates omitted and logged.

### 7.3 One glyph per card — priority

`shield-check` and `award` never appear together on this card, and
neither appears twice. Exactly one trust glyph slot exists, awarded
by priority: trust claim first (it carries a remedy for the buyer),
identity attestation second, honour third. Lower-priority items still
render their full text in the disclosure panel without a glyph; only
the glyph is rationed, never the information. `shield` (empty) and
`verified-seal` have no slot at any priority (conflict C4): the empty
shield reads as the promise itself, and the seal is reserved for the
verified-delivery review tier, which badges-chips 4.5 already bans
from the seller card. An `authenticity` trust claim on this card
therefore carries `shield-check`, departing from the footer kind
mapping for this surface only (conflict C5).

### 7.4 Banned unqualified vocabulary

The footer banned list applies unchanged, case-insensitive, inside
composed claim lines, attestation scope/limit/remedy, honour names,
and demo data, causing rejection of that item at runtime and
validator failure in fixtures: "secure payments", "easy returns",
"100% safe", "100% genuine", "trusted by millions", "fast delivery",
"fair prices", "nationwide COD", "guaranteed delivery", "best
prices", "risk-free", "hassle-free", plus this card's additions:
"trusted seller", "verified seller" as a bare label, "top seller"
without a named source and date, "best seller" as a quality claim
(a sales-rank claim must state metric and window per Phase 1 and
belongs to a rail heading, not this card). Seller legal names and
shop names are not scanned; a shop legally named with one of these
words is a fact, not a claim.

## 8. New, paused, and closed sellers

### 8.1 New-seller neutral state

Lifecycle is host-asserted (`lifecycle: "new" | "established" |
"paused" | "closed"`); the component never derives it from metrics,
because a quiet established seller and a new seller can share a
denominator. The host contract defines "new" as: no completed sale
yet, or first completed sale within 30 days, or fewer than 10
completed sales in the epoch. The validator checks fixtures against
that definition; runtime trusts the assertion and renders neutrally.

- Geometry is identical: same header, same metric well, same cells,
  same actions. Cells with no eligible activity show the denominator
  zero form of section 5.1; cells with small samples show fractions.
  The well is never replaced by a single explanatory line that hides
  which metrics have begun (conflict C2), and never by a score.
- One neutral sentence renders above the metric well in `body-sm`
  `--bz-text`: "New seller. This record is still building; each
  measure appears as eligible chats and orders complete." No warning
  tint, no caution icon, no muted greying of the whole card, no
  "untrusted" or "untested" vocabulary. Identity attestation, when
  complete, renders exactly as for an established seller; being new
  and being checked are independent facts.
- Chat and follow are fully available to new sellers on the same
  terms; the card never steers buyers away from a new seller by
  disabling actions the host enabled.

### 8.2 Paused and closed

- `paused` requires `pauseReason` (host text) and renders the notice
  block of section 3.2: "Shop paused. {pauseReason}" plus
  "Reopens {date}" with `clock` icon when `reopensAt` is supplied.
  Metrics remain visible with their `asOf` date; staleness law
  (section 4.6) applies unchanged. Chat and visit follow host action
  states (section 9); the component does not auto-disable them,
  because a paused shop may still answer chat about existing orders.
- `closed` renders the notice "This shop is closed." with the host
  reason when supplied, metrics remain as the historical record with
  dates, and follow/chat/visit render only in host-disabled form
  with reasons, or are omitted when the host supplies no actions.
  A closed seller's record is never deleted from the card to make
  room for a fresher seller; history is evidence.

## 9. Actions — visit, chat, follow

Each action is host-controlled data, not component state:
`actions: { visit?, chat?, follow? }`, each
`{ state: "enabled" | "disabled", disabledReason?, pending? }` with
`visit.href` allowlisted when present. An absent action renders no
button and the remaining buttons reflow (two actions: equal columns;
one action: full row at 48px, never stretched past 360px inline).
A disabled action renders visibly disabled with its reason: reason
text in `small` `--bz-text` under the actions row, associated by
`aria-describedby`, never tooltip-only, never colour-only. Disabled
without a reason is invalid data; the button renders disabled with
the catalog reason "Not available" and the omission is logged,
because a dead button with no explanation is a broken promise.

### 9.1 Visit shop

Link when `visit.href` passes the allowlist, button emitting a
request event otherwise; never both, never a dead text label where a
link was rejected (rejected href falls back to the button form only
when the host also sets `visit.request: true`, otherwise the action
is omitted and logged). Label "Visit shop", `store` icon 18px,
primary variant unless absent (section 3.5). Accessible name: "Visit
{name} shop". No stretched-card link: the card contains three
actions and a disclosure, so whole-card click targets are banned on
this component (conflict C6); the name itself is not a link unless
the host wraps the card in its own navigation pattern outside the
component.

### 9.2 Chat

Label "Chat", `chat` icon 18px, secondary variant. Accessible name:
"Chat with {name}". Chat presence is a separate host assertion,
never inferred from the response metric: `chatPresence: { state:
"available" | "away" | "offline", asOf, returnsAt? }`. Presence
renders as a text line under the actions row (`small`, icon 16px)
only when `asOf` is at most 5 minutes old at render: "Available now"
(`--bz-success-text`), "Away, back {time}" or "Offline" (`--bz-text`
with `clock` icon). Stale presence renders nothing; a green dot with
no word and no freshness is banned, and presence never recolours the
chat button. Unread count, when the host supplies `chatUnread`
(exact count), renders as a count badge on the chat button per
badges-chips grammar: visual cap 99+, accessible name carries the
exact count ("Chat with {name}, {n} unread messages"). Absent means
unknown and renders no badge; zero means confirmed none and also
renders no badge; the two are distinguished in data, not display.
Sign-in-required chat is an enabled button whose activation the host
routes to sign-in; it is never rendered disabled to guests when a
guest path exists, and the component never collects credentials.

### 9.3 Follow

Toggle button, secondary variant, `aria-pressed` reflecting the
host-echoed `following` value. Not following: `heart` 18px, label
"Follow". Following: `heart-fill` 18px in `--bz-primary-text`,
`--bz-primary-soft` wash, label "Following", plus `check` 16px where
the button width allows — fill, wash, label, and check are redundant
cues; state is never colour-only and never icon-only. Accessible
names: "Follow {name}" / "Following {name}. Activate to unfollow."
Activation emits the request event (section 13) and paints nothing
new until the host echoes `following`; while `pending` is asserted
by the host, the button keeps its label and width, shows the pending
treatment of buttons.md (spinner arc 18px in the icon slot,
`aria-disabled`, focus retained, duplicate activation locked), and
the follower count does not move. Optimistic follow painting and
optimistic count increments are banned: a count the server has not
confirmed is an invented number. Unfollow needs no confirmation
dialog; the host may offer undo outside the card.

## 10. Rating summary and follower count boundary

- Optional `rating: { value, count, scope, unanimous? }` renders in
  the meta line as the compact single-star form of the rating spec:
  `star-fill` 16px, numeral one decimal, exact count in parentheses.
  Scope is closed: `seller-verified-delivery` (all products from this
  seller, verified-delivery denominator) is the only scope this card
  accepts, and the accessible name says so: "Seller rating {value}
  out of 5 from {count} verified-delivery ratings". Any other scope
  omits the rating and logs; pooling across sellers on a seller card
  is a category error.
- Caps and small samples follow the rating spec: displayed numeral
  capped at 4.9 unless `unanimous` is asserted and count is positive,
  floored at 1.1 symmetrically; count under 10 appends the words
  "few ratings" in the meta line; count zero or absent value renders
  no rating at all (never "0.0", never empty stars). The rating is
  not a metric cell, does not enter the metric well, and its absence
  never leaves a reserved hole in the meta line.
- `followerCount` (exact count) renders in the meta line as
  "{count} followers", lakh-grouped, never compacted, only when
  supplied. It is identity meta, not a performance metric; it never
  appears inside the metric well and never gates any badge.

## 11. States

| State | Rendering |
|---|---|
| Loading | Skeleton with geometry shared box-for-box with full kind: header block (48px well + two text bars), metric well with five cell blocks at the section 3.3 reserves, disclosure row bar, actions row blocks at 48px. Skeleton blocks `--bz-surface-muted`, `--bz-radius-sm`, shimmer transform-only, paused offscreen and under reduced motion. One busy container (`aria-busy` on the card region), skeleton `aria-hidden`, status text outside the busy region. No claim, identity, metric, or action renders during loading; skeleton buttons are not focusable. Loading past the host timeout is the host's error state, never an indefinite skeleton owned by the component. |
| Empty (no seller data) | Renders nothing. A seller card with no name is chrome without content; it never renders an empty-state illustration, a placeholder shop, or the word "Seller". Hosts remove the element. |
| Unavailable (name present, record invalid as a whole, or host `error` asserted) | Header renders; metric well is replaced by the error block: `--bz-danger-tint` fill, hairline `--bz-danger-text` edge, `error-cross` 20px, `body-sm` text "Seller record unavailable. {host message or catalog default}" and a retry action only when the host supplies one in the `retry` slot. Actions render per host data. Identity and claim still render when complete, because their validity is independent of the metrics. |
| Per-metric unavailable | That cell only: label renders, value line reads "Not available", evidence line states the reason class from the closed set ("No data supplied", "Data failed validation", "Record too old to show a rate" for the section 4.6 seven-day suppression of that form), window line renders when known. Never 0, never a dash that could read as zero, never the previous seller's value after a data patch. |
| New | Section 8.1. |
| Paused / closed | Section 8.2. |
| Stale record | Section 4.6 tiers; values keep their date. |
| Expired identity | Section 6.2; neutral disclosure sentence, no chip. |
| Action pending / disabled | Section 9; label, width, and focus preserved. |
| Disclosure open | Panel expands inline below the disclosure row (section 14.3); metric well and actions do not move above it, content below shifts by the panel height. Open state survives data patches that do not remove the panel. |

Invalid structured data never throws into the host page and never
renders partially-parsed numbers: each block (identity, claim,
honour, rating, each metric) validates all-or-nothing and fails to
its specified omission or unavailable form, with a console warning
naming the field. Host text is always escaped as data; an HTML
payload in a shop name, scope, or pause reason renders as text.

## 12. API (Phase 1 grammar)

Grammar recap applied here: closed attribute types (string, boolean
presence-only, enum, int, count, url allowlisted, offset datetime,
json with schema), one copied parser per type; invalid renders
unavailable or empty, never 0, never a default choice; no data
defaults, only presentational or mechanical defaults; identity always
`entity-id`, echoed in every event; state attributes `loading` and
`error`; `kind` for kind enums; every attribute has a camelCase
property; pre-upgrade property capture; controlled-state contract;
named slots only; private internals. The component is not
form-associated; it contains no form control.

### 12.1 Attributes

| Attribute | Type | Default | Meaning |
|---|---|---|---|
| `entity-id` | string | none | Seller identity, echoed in events; never localised, never rendered. Required for any action to emit; actions without it render disabled with catalog reason and log. |
| `name` | string | none (data) | Shop name, host text. Absent or empty renders nothing (section 11). |
| `kind` | enum `full` / `compact` | `full` (presentational) | Section 3.4. |
| `context` | enum `list` / `standalone` | `list` (presentational) | Shadow tier and max width, section 3.1. |
| `heading-level` | enum `2` / `3` / `4` | `3` (presentational) | Name heading element; size role stays `h3`. |
| `lifecycle` | enum `new` / `established` / `paused` / `closed` | none (data) | Section 8. Absent renders no lifecycle sentence or notice; it never defaults to established in copy. |
| `following` | boolean presence-only | absent | Host-echoed follow state. Presence means following; `following="false"` is invalid and treated as absent with a log, per presence-only grammar. |
| `follower-count` | count | none (data) | Exact count, section 10. |
| `loading` | boolean presence-only | absent | Skeleton state, section 11. |
| `error` | string | none | Host error message key or text; presence asserts the unavailable state. |
| `locale` / `numerals` | enum | inherited | Section 15. |
| `seller` | json | none | Structured data, section 12.2. |
| `strings` | json | catalog defaults | Whole-template overrides, section 17. |

Scalar convenience attributes for name, lifecycle, following, and
follower count exist for server-rendered hosts; when both an
attribute and the structured property supply the same field, the
property wins and the duplication is logged. There are no attributes
for rating, response rate, verified, or any metric: those were the
legacy display-string traps and they stay deleted (section 18).

### 12.2 Structured property

```text
seller: {
  name: string,                       // required
  logoSrc?: url,                      // allowlisted, section 12.4
  location?: { district?: string, division?: string },
  lifecycle?: "new" | "established" | "paused" | "closed",
  pauseReason?: string, reopensAt?: datetime,
  rating?: { value: number, count: int,
             scope: "seller-verified-delivery", unanimous?: boolean },
  followerCount?: int, following?: boolean,
  identity?: { tier, verifier, checkedAt, expiresAt,
               scope, limit, remedy, policyHref, policyLabel },
  trustClaim?: { id, kind, guarantor, scope, limit, remedy,
                 policyHref, policyLabel },
  honour?: { id, name, source, awardedAt,
             metricGate?: { metric, denominator,
                            wilsonLowerBoundPercent, thresholdPercent } },
  record?: {
    asOf: datetime, epochStart: datetime,
    response?:    { numerator, denominator, excluded,
                    windowStart, windowEnd, medianResponseMinutes? },
    dispatch?:    { numerator, denominator, excluded,
                    windowStart, windowEnd },
    cancellation?:{ numerator, denominator, excluded,
                    windowStart, windowEnd },
    disputes?:    { numerator, denominator, excluded,
                    windowStart, windowEnd,
                    disputeOutcomes?: { buyer, seller, open } },
    tenure?:      { firstSaleAt?, activeMonths?, completedSales? },
    disruptionDeclarations?: [ { id, zoneLabel, startsAt, endsAt } ]
  },
  actions?: {
    visit?:  { state, disabledReason?, pending?, href?, request? },
    chat?:   { state, disabledReason?, pending? },
    follow?: { state, disabledReason?, pending? }
  },
  chatPresence?: { state: "available" | "away" | "offline",
                   asOf: datetime, returnsAt?: datetime },
  chatUnread?: int
}
```

Validation is all-or-nothing per block (section 11). `record` without
`asOf` or `epochStart` renders every metric cell unavailable.
Unknown fields are ignored at runtime and flagged by the validator;
in particular a host-supplied `percent`, `score`, `grade`, or
`verified` field anywhere in the structure is a validator failure in
fixtures, because its presence means the host is computing a
composite the card must never show.

Slots: `retry` (unavailable-state action), `report` (host report
action rendered at the foot of the disclosure panel, after the
attestation and claim blocks, so reporting is reachable from the
evidence). No slot may inject numbers, badges, or claims into the
header, metric well, or actions row; slots are actions, not data.

### 12.3 Controlled-state contract

`following`, action states, presence, counts, and disclosure-open
(when the host sets `disclosureOpen` property) are controlled: user
activation emits the request event; the component paints the new
state only when the host echoes it, synchronously in the handler or
in a later patch. If the host never echoes, the painted state never
changes and no internal shadow state accumulates. Data patches patch
nodes in place: focus, disclosure state, and scroll position survive
a refresh that does not remove the focused element; a patch that
removes the focused action moves focus to the disclosure trigger,
never to `body`.

### 12.4 URL allowlist

`logoSrc`, `visit.href`, and every `policyHref`: https URLs, or
root-relative and relative paths, only. `javascript:`, `data:` (the
legacy data-URI avatar is deleted; hosts serve logo files),
protocol-relative, and credential-bearing URLs are rejected.
Rejected logo falls back to initials; rejected policy href omits the
whole claim or attestation; rejected visit href follows section 9.1.
External policy links open in a new tab only when the host sets
`target: "_blank"` per link, always with
`rel="noopener noreferrer"` and the visually-hidden suffix "opens in
a new tab" in the link name.

## 13. Events

Grammar `bz-entity-verb`, literal names only, bubbles and composed,
identity first and unlocalised in every payload, no-op suppression
everywhere. Payloads never contain the shop name as identity (names
change; `entityId` is the identity) and never contain metric values,
because analytics must observe the host's own data flow, not the
buyer's reading of the card.

| Event | When | Payload | Cancelable |
|---|---|---|---|
| `bz-seller-visit` | Visit button form activated | `{ entityId }` | No |
| `bz-seller-chat` | Chat activated | `{ entityId }` | No |
| `bz-seller-follow` | Follow toggle activated | `{ entityId, value, previousValue }` where value is the requested following state | Yes — host may veto (for example sign-in wall with its own flow); veto leaves painted state unchanged |
| `bz-seller-disclosure` | Record panel opened or closed by trigger, identity chip, or trust badge | `{ entityId, value, previousValue, origin: "trigger" \| "identity" \| "claim" }` | No |

No hover, impression, metric-view, or presence event. The component
emits nothing on render, on data patch, or on host echo. Re-activating
a pending action emits nothing (duplicate lock, section 9.3).
Activating a disabled action emits nothing; disabled buttons use
`aria-disabled` with activation suppressed in the handler so the
reason stays reachable by keyboard focus, per buttons.md pending and
disabled construction.

## 14. Accessibility

### 14.1 Structure and names

- The card is an `<article>` labelled by the seller name heading.
  The metric well is a list of five items in definition order; each
  cell's accessible text is one composed sentence, not four fragments
  read as separate stops: "Responds within 24 hours: 47 of 50 chats,
  94 percent, median response 42 minutes, last 90 days." Fraction
  precedes percent in speech at every tier, matching the honesty
  order even where the visual leads with percent. Cells are not
  focusable and carry no tabindex; the disclosure trigger is the one
  tab stop for method.
- Identity chip name: the composed chip label plus ", details".
  Trust badge name: the composed badge label plus ", details".
  Buttons per section 9. Disabled reasons are `aria-describedby`
  targets. The updated-at line is plain text in reading order after
  the disclosure trigger.
- Heading level is host-set (section 12.1) so the card nests
  correctly in directory, detail, and order surfaces; the component
  never emits an `h1`.

### 14.2 Focus

Double ring (`--bz-focus-inner` + `--bz-focus-ring`, 5px footprint)
on every interactive element, external construction, tested against
surface, inset, primary fill, and primary-soft in both themes. One
ring per focus position: focusing an inner button never also rings
the card, and the card itself is never focusable (no stretched link,
section 9.1). Grid and rail hosts must leave at least 8px gap so
adjacent rings do not touch; the card adds no negative margin to
steal it back. Focus is never shadow-only in forced-colors
(section 16).

### 14.3 Disclosure behaviour

Trigger, identity chip, and trust badge toggle one inline panel
(`aria-expanded`, `aria-controls` on all three, kept in sync).
Opening moves no focus; the panel follows the disclosure row in DOM
order. Escape inside the panel closes it and returns focus to the
trigger that opened it. The panel contains, in order: metric
definitions (one sentence per metric, from the catalog, stating
denominator, numerator, window, and maturity), exclusion counts per
metric with the cap sentence when triggered, disruption
declarations, epoch sentence when applicable, rounding method
sentence, attestation block, claim block, honour line, expired or
none identity sentence, stale notice, and the `report` slot. Nothing
in the panel is hover-only; every definition reachable by mouse is
reachable by keyboard and touch through the same trigger.

### 14.4 Announcements, targets, scaling

- Live regions: none for metric patches (a record refresh is not
  news). Follow pending-to-confirmed transitions announce politely
  through one visually-hidden status region: "Following {name}" /
  "Unfollowed {name}", only on host echo, never on request. Chat
  unread changes do not announce from the card.
- Targets: every interactive element at least 44x44px; adjacent
  targets separated by at least `--bz-space-4` (8px) of
  non-interactive space; hit areas never overlap. The identity chip
  and trust badge use the 28px-visual-in-44px-target construction
  with the visual centred, so the pill does not grow the header row.
- Text scaling to 200 percent: cells wrap taller inside their
  reserves, grid templates hold by container width, actions wrap
  labels taller, and no fraction, limit, or reason truncates. The
  acceptance matrix includes 200 percent at 320px container.

## 15. Bangla, numerals, and RTL

- Locale resolution: `locale` attribute, ancestor `lang`, document
  `lang`, English. All component strings come from the catalog
  (section 17) as whole templates with named placeholders; no
  fragment concatenation, no literals outside the defaults table.
  Host text (name, location, verifier, claim parts, pause reason) is
  escaped data, rendered in its own language as supplied.
- Numerals are decoupled from language (`numerals="latn" | "beng"`).
  Default per typography ratification: Bengali digits for prose
  counts, fractions, percents, and dates in Bangla locale; Latin
  digits for the same in English locale. The `numerals` override
  changes digit shaping only, never grouping (lakh grouping always),
  rounding, or tier logic. Percent sign placement follows locale;
  the value does not. There is no taka amount on this card; the taka
  law is noted only so appliers do not invent a price field.
- Dates render in Asia/Dhaka from offset datetimes, as calendar dates
  ("24 Dec 2026" / Bangla equivalent), never relative-only ("3 days
  ago" may accompany, never replace, the absolute date in the
  disclosure). Month-year tenure lines use the Dhaka calendar month.
- Bangla layout reserves: every fixed or minimum height in section 3
  is sized at Bangla line-height first, so toggling language causes
  no layout shift in header, cells, or actions. Bangla labels are
  set at the same roles with line-height from the typography table;
  `label-sm` uppercase transform and tracking reset for Bangla;
  disclosure and window text uses `small`, never `caption`, in
  Bangla. Grapheme-safe truncation only where section 3.2 permits it
  (name past two lines); fractions, claim parts, and reasons never
  truncate in either language.
- RTL: logical properties everywhere; the header, metric grid,
  disclosure row, and actions mirror by construction. Icon flips per
  section 2.3 (`chat` and `chevron-right` flip; `store`, `heart`,
  `shield-check`, `award`, `clock`, `calendar`, `star-fill` keep).
  Bidi isolation wraps the shop name, every fraction, percent,
  per-100 figure, date, and verifier name, so a Latin shop name in a
  Bangla sentence and a Bengali-digit fraction in an RTL sentence
  both read in the correct order. Metric cell order does not reverse
  in RTL beyond normal grid mirroring; definition order is preserved
  in DOM and reading order.

## 16. Dark mode, forced colours, reduced motion

- Dark: same token names, lightness ladder (inset well below card
  surface), soft tints via the canonical dark values. Metric values,
  fractions, and sample sizes keep full text contrast on the inset
  well in both themes; muted text on inset is the tightest pair and
  the CI gate, per cards-surfaces. No glow, no shadow increase to
  fake separation, no quality colour-coding appearing only in dark.
- Forced colours: card `Canvas` with 1px `ButtonBorder`; metric well
  `Canvas` with hairline `CanvasText` dividers where tone separation
  disappears; metric values, fractions, sample sizes, window lines,
  and claim limits all `CanvasText` (sample size is evidence, never
  `GrayText`, per focus-forced-colors seller-card row); identity
  chip and trust badge bordered `CanvasText` with glyph and label in
  `CanvasText`; following state `Highlight` / `HighlightText` plus
  label and check; disabled action label `GrayText` with reason in
  `CanvasText`; avatar photo unchanged, initials well `Highlight` /
  `HighlightText`; focus outline `Highlight` per the foundation
  construction; `forced-color-adjust: none` is banned on this card.
- Reduced motion: duration tokens collapse to 0; disclosure panel
  appears instantly (height is never animated in any mode — it is a
  layout property), chevron snaps, skeleton shimmer stops, button
  press scale is removed. End states are identical; no information
  is carried by motion. Hover treatments (border to
  `--bz-border-strong` on the card under fine pointers, button washes)
  are paint-only and instant under reduced motion; touch devices
  never see a stuck hover. No badge pop, count-up animation, or
  percent ticker exists on this card in any mode: numbers arriving
  with animation would be numbers briefly lying.

## 17. String catalog (whole templates)

English defaults with Bangla equivalents; hosts may override whole
templates per locale through the `strings` property, never fragments.
Placeholders are named and typed; a template missing a required
placeholder is rejected and the catalog default renders.

| Key | English | Bangla |
|---|---|---|
| `metric.response.label` | Responds within 24 hours | ২৪ ঘণ্টার মধ্যে উত্তর দেন |
| `metric.dispatch.label` | Dispatched on time | সময়মতো পাঠানো হয়েছে |
| `metric.cancellation.label` | Cancelled by seller | বিক্রেতা বাতিল করেছেন |
| `metric.disputes.label` | Disputes per 100 orders | প্রতি ১০০ অর্ডারে বিরোধ |
| `metric.tenure.label` | Selling since | বিক্রি শুরু |
| `metric.fraction.chats` | {numerator} of {denominator} chats | {denominator}টি চ্যাটের মধ্যে {numerator}টি |
| `metric.fraction.orders` | {numerator} of {denominator} orders | {denominator}টি অর্ডারের মধ্যে {numerator}টি |
| `metric.median` | Median {duration} | মধ্যমা {duration} |
| `metric.smallSample` | Small sample | নমুনা ছোট |
| `metric.noEligible.chats` | No eligible chats yet | এখনো যোগ্য চ্যাট নেই |
| `metric.noEligible.orders` | No eligible orders yet | এখনো যোগ্য অর্ডার নেই |
| `metric.notAvailable` | Not available | পাওয়া যাচ্ছে না |
| `metric.window.90d` | Last 90 days | শেষ ৯০ দিন |
| `metric.window.180d` | 180-day cohort | ১৮০ দিনের দল |
| `metric.window.since` | Since {date} | {date} থেকে |
| `metric.tenure.value` | {years} years {months} months | {years} বছর {months} মাস |
| `metric.tenure.active` | Active {active} of {total} months | {total} মাসের মধ্যে {active} মাস সক্রিয় |
| `metric.completedSales` | {count} completed sales | {count}টি সম্পন্ন বিক্রি |
| `record.updated` | Record updated {date} | রেকর্ড হালনাগাদ {date} |
| `record.how` | How this record is calculated | এই রেকর্ড কীভাবে হিসাব করা হয় |
| `record.rounding` | Percents are rounded against the seller: good rates round down, bad rates round up, and perfect or zero rates need 100 samples before they display as 100% or 0%. | শতাংশ বিক্রেতার বিপক্ষে রাউন্ড করা হয়: ভালো হার নিচে, খারাপ হার উপরে রাউন্ড হয়, এবং নিখুঁত বা শূন্য হার ১০০% বা ০% দেখাতে ১০০টি নমুনা লাগে। |
| `seller.new` | New seller. This record is still building; each measure appears as eligible chats and orders complete. | নতুন বিক্রেতা। এই রেকর্ড এখনো তৈরি হচ্ছে; যোগ্য চ্যাট ও অর্ডার সম্পন্ন হলে প্রতিটি পরিমাপ দেখা যাবে। |
| `seller.paused` | Shop paused. {reason} | দোকান বন্ধ আছে। {reason} |
| `seller.reopens` | Reopens {date} | {date} আবার খুলবে |
| `seller.closed` | This shop is closed. | এই দোকান বন্ধ হয়ে গেছে। |
| `identity.contact` | Phone confirmed by {verifier} | {verifier} ফোন নিশ্চিত করেছেন |
| `identity.identity` | Identity checked by {verifier} | {verifier} পরিচয় যাচাই করেছেন |
| `identity.business` | Business checked by {verifier} | {verifier} ব্যবসা যাচাই করেছেন |
| `identity.line` | {verifier} checked {scope}, current until {date}. Not covered: {limit}. If this is wrong: {remedy}. | {verifier} {scope} যাচাই করেছেন, {date} পর্যন্ত চলমান। আওতাভুক্ত নয়: {limit}। এটি ভুল হলে: {remedy}। |
| `identity.expired` | The {tier} check by {verifier} expired on {date} and has not been renewed. | {verifier}-এর {tier} যাচাই {date} মেয়াদ শেষ হয়েছে এবং নবায়ন হয়নি। |
| `identity.none` | No identity check has been completed for this seller, as of {date}. | {date} পর্যন্ত এই বিক্রেতার কোনো পরিচয় যাচাই সম্পন্ন হয়নি। |
| `claim.line` | {guarantor} covers {scope}, up to {limit}. If it goes wrong: {remedy}. | {guarantor} {scope} কভার করে, সর্বোচ্চ {limit} পর্যন্ত। সমস্যা হলে: {remedy}। |
| `action.visit` | Visit shop | দোকান দেখুন |
| `action.chat` | Chat | চ্যাট |
| `action.follow` | Follow | অনুসরণ করুন |
| `action.following` | Following | অনুসরণ করছেন |
| `action.notAvailable` | Not available | পাওয়া যাচ্ছে না |
| `chat.available` | Available now | এখন পাওয়া যাচ্ছে |
| `chat.away` | Away, back {time} | অনুপস্থিত, {time} ফিরবেন |
| `chat.offline` | Offline | অফলাইন |
| `rating.meta` | {value} ({count} ratings) | {value} ({count}টি রেটিং) |
| `rating.few` | few ratings | অল্প রেটিং |
| `followers` | {count} followers | {count} অনুসরণকারী |
| `record.unavailable` | Seller record unavailable. | বিক্রেতার রেকর্ড পাওয়া যাচ্ছে না। |
| `record.stale` | This record was last updated {date} and may be out of date. | এই রেকর্ড সর্বশেষ {date} হালনাগাদ হয়েছে এবং পুরনো হতে পারে। |

Metric definition sentences for the disclosure panel are catalog
templates in the same table in implementation (`metric.response.def`
and siblings), each stating denominator, numerator, window, and
maturity in one sentence; they are omitted here only to keep this
spec readable, and appliers author them from section 4 verbatim in
meaning, in both languages, before any other string work.

## 18. Migration from current code

Breaking release, no alias shims inside the component, migration table
ships with the release:

| Legacy | Replacement |
|---|---|
| `name` with `Seller` fallback | `name`; absent renders nothing |
| `avatar` URL or data URI, `object-fit: cover`, initial fallback | `seller.logoSrc` allowlisted https/relative, `contain`; initials or `store` well |
| `rating` float clamped 0–5, text star glyph | `seller.rating` structured with count and closed scope; `star-fill` icon; caps of section 10 |
| `reviews` count | `rating.count`, exact, lakh-grouped |
| `response-rate` display string such as "98%" | `record.response` counts; percent derived under section 5 |
| `followers` display string such as "12.4k" | `follower-count` exact count; compact forms deleted |
| `verified` boolean, checkmark disc | `seller.identity` attestation tiers, section 6; boolean deleted |
| `following` boolean, component-owned toggle | Host-echoed `following`; request event, section 9.3 |
| `bz-follow-toggle` / `bz-chat-click` / `bz-shop-click` with `{ name }` | `bz-seller-follow` / `bz-seller-chat` / `bz-seller-visit` with `{ entityId, ... }`, section 13 |
| Always-rendered follow/chat/visit buttons | Host action data with enabled/disabled/pending, section 9 |
| Full `innerHTML` re-render per attribute change | Render once, patch in place, section 12.3 |

Showcase demo data must be fictional and disclosed as such, with
exact arithmetic: demo fractions must produce the displayed percents
under section 5 rounding, demo identity attestations must be
complete with a fictional verifier, and no demo seller may display
100% or 0% below the 100-sample gate.

## 19. Conflicts and the side taken

- C1. Cards-surfaces seller variant (three-column strip: rating /
  on-time / response, 76px fixed) versus Phase 1 seller metrics
  (five defined metrics, no composite). Side: Phase 1. The strip
  becomes the five-cell well of section 3.3 at 144px cell reserve;
  rating leaves the well for the meta line (section 10). A
  three-metric strip is cherry-picking by layout.
- C2. Cards-surfaces new-seller state (one 76px explanatory line
  replacing metrics) versus fraction-before-percent honesty. Side:
  metrics stay visible with small-sample forms, plus one neutral
  sentence (section 8.1). Replacing partial evidence with prose
  hides which measures have begun and reads as a warning.
- C3. Radius-shadow-elevation (seller card radius-md, standalone
  elevation 1, list elevation 0) versus cards-surfaces (all cards
  radius-lg 16, shadow none in lists). Side: radius-shadow-elevation
  for radius and the list/standalone shadow split, expressed as the
  `context` enum; cards-surfaces for surface tiers and reserved
  rows. Seat 85 / audit 97 ratify the radius token name.
- C4. Task expectation that `verified-seal` appears on the seller
  card versus icons-status (seal reserved for verified-delivery
  tier) and badges-chips 4.5 (verified-delivery chip never on a
  seller card). Side: icons-status and badges-chips. Identity uses
  `shield-check` inside a complete attestation; the seal does not
  render here at any tier.
- C5. Market-footer claim kind mapping (`authenticity` carries
  `verified-seal`) versus C4 on this surface. Side: footer mapping
  stands in the footer; on the seller card an authenticity claim
  carries `shield-check` (section 7.3), because the entity under
  judgement is the seller and the seal would assert a delivery
  verification that never happened.
- C6. Focus-forced-colors stretched-link card pattern (named for
  seller-card) versus three actions plus disclosure on one card.
  Side: no stretched link (section 9.1). A whole-card target with
  three inner actions makes accidental navigation the default
  outcome; the focus spec's non-interactive-card clause governs.
- C7. Rating sibling composition recipe (seller rating strip with
  seller scope wording) versus five-metrics-only purity. Side:
  rating renders as meta shorthand under section 10 with closed
  scope and caps, outside the well, never a sixth metric. Deleting
  it would break the sibling contract; promoting it into the well
  would break C1.
- C8. Badges-chips trust badge geometry (shield-check 16px, 28px
  pill in 44px target) versus icons-status minimum sizes
  (`shield-check` min 16, `award` min 18). Side: both, as written —
  shield-check renders at 16, award at 18, and the honour header
  line grows to fit the 18px glyph rather than shrinking it.
- C9. Legacy follow-primary hierarchy versus buttons one-primary
  law and cards-surfaces visit-primary actions. Side: visit primary,
  chat secondary, follow secondary (section 3.5). Follow is a
  subscription, not the transaction the card supports.
- C10. Sample-tier percent suppression threshold: rating spec
  suppresses percents below 10; a stricter seller threshold (below
  30) was considered. Side: rating-aligned tiers (section 5.1) with
  fraction-first ordering at 10–29, because one learnable tier
  system across rating and seller surfaces beats a marginally safer
  second system, and adversarial rounding already removes the
  flattering direction.
- C11. Token-name drift inherited from foundations (`--bz-focus`
  versus `--bz-focus-ring` / `--bz-focus-inner`; chip geometry
  tokens). Side: canonical colour token names win per
  design-integration batch 3 ruling; seat 85 owns final alias
  reconciliation. This spec uses `--bz-focus-inner` and
  `--bz-focus-ring` throughout.

## 20. Acceptance checks (measurable)

Appliers verify every check; a check that cannot be run is reported
unverified, never assumed. SEL numbering is stable for audit seats.

- SEL-01 Five-or-none: full kind renders exactly five metric cells in
  section 4 order at container widths 320, 400, 560, 720; compact
  kind renders zero metric values while collapsed and five inside
  the opened panel; no fixture renders 1–4 values.
- SEL-02 No composite: source and rendered output contain no score,
  grade, tier label, percentile, or averaged percent; a fixture with
  a host `score` or `percent` field renders identically to the same
  fixture without it and the validator flags the field.
- SEL-03 Rounding vectors: 47/50 response displays 94%; 199/200
  dispatch displays 99%; 50/50 displays 99% with fraction; 100/100
  displays 100%; 1/300 cancellation displays 0.4%; 1/40 cancellation
  displays 2.5%; 0/40 cancellation shows fraction with no percent;
  0/100 cancellation displays 0.0%; 3/240 disputes displays 1.3 per
  100; median 61 minutes displays 1.1 h; median 42 minutes displays
  42 min. Each vector also checks the accessible sentence carries
  fraction before percent.
- SEL-04 Sample tiers: denominators 0, 9, 10, 29, 30, 99, 100 render
  the section 5.1 forms exactly, including small-sample wording at
  1–9 in-cell and 10–29 in disclosure, and no "0 of 0" text anywhere.
- SEL-05 Window validation: a metric whose window length differs
  from its section 4 definition by over one hour, whose numerator
  exceeds denominator, or whose window crosses `epochStart` renders
  that cell unavailable with the other four intact; truncated-epoch
  windows render "Since {date}" and validate against the epoch.
- SEL-06 Exclusions cap: excluded at 6 percent of eligible-plus-
  excluded suppresses the percent, keeps fraction and excluded
  count, and states the cap in the panel; disruption exclusions
  without a covering declaration render the cell unavailable.
- SEL-07 Freshness: `asOf` 49 hours old shows the stale notice with
  date; 8 days old suppresses all percent forms and keeps fractions;
  missing `asOf` renders all five cells unavailable.
- SEL-08 Identity gating: complete unexpired attestation renders chip
  with composed label and panel line; removing any one of tier,
  verifier, checkedAt, expiresAt, scope, limit, remedy, policyHref,
  policyLabel renders no chip and no glyph; expired attestation
  renders no chip and the neutral expired sentence; absent identity
  renders nothing and no "unverified" text; legacy `verified`
  attribute renders nothing.
- SEL-09 Claim gating: complete trust claim renders one badge and
  the composed line with policy link; each missing field omits the
  whole claim; banned vocabulary in scope, limit, remedy, or honour
  name rejects that item; a second claim or second honour does not
  render.
- SEL-10 One glyph: fixtures combining claim, identity, and honour in
  every subset render at most one of `shield-check` / `award` in the
  header, by section 7.3 priority, with all text present in the
  panel; `shield` and `verified-seal` appear in no fixture.
- SEL-11 Badge gate: honour with metricGate denominator 99, stale
  record, over-cap exclusions, or Wilson bound below threshold
  renders without the `award` glyph; denominator 100 with bound at
  threshold and fresh record renders it at 18px.
- SEL-12 New seller: lifecycle new renders identical geometry to
  established (header, well, actions within 1px), neutral sentence,
  no warning tint or icon, fraction forms for begun metrics, and
  enabled chat/follow when host-enabled.
- SEL-13 Actions: visit/chat/follow measure at least 44px in both
  dimensions at 320, 400, and 560 container widths; exactly one
  primary; disabled action shows reason text associated by
  `aria-describedby` and emits nothing; pending follow keeps label,
  width, and focus, locks duplicates, and moves no count.
- SEL-14 Controlled follow: activation emits `bz-seller-follow` with
  `{ entityId, value, previousValue }` and paints no change until
  host echo; veto (preventDefault) leaves state unchanged; follower
  count changes only on host data patch and is lakh-grouped exact.
- SEL-15 Chat presence: presence older than 5 minutes renders no
  presence line; fresh available/away/offline render word plus icon;
  no presence fixture recolours the chat button or renders a bare
  dot; unread 128 renders visual 99+ with exact count in the name.
- SEL-16 Rating boundary: rating with non-seller scope omits;
  value 5.0 count 400 without unanimous displays 4.9; count 7
  appends few-ratings wording; count 0 renders no rating; rating
  never appears inside the metric well.
- SEL-17 Disclosure: trigger, identity chip, and trust badge each
  toggle the one panel with synced `aria-expanded`; Escape inside
  returns focus to the opener; panel contains definitions, exclusion
  counts, rounding sentence, attestation and claim blocks in order;
  open state and focus survive a data patch.
- SEL-18 Keyboard and focus: tab order is identity chip / trust badge,
  disclosure trigger, visit, chat, follow (absent items skipped); every stop
  shows the double ring; no cell, card, or name is a tab stop;
  removing the focused action by patch moves focus to the trigger.
- SEL-19 Layout: at 320 container the grid is response-spanning plus
  two rows of two, actions are two-plus-one; at 400 the grid is
  three-plus-two and actions are three columns; at 560 five columns;
  no horizontal overflow at 280, 320, 400, 560, 720, at 200 percent
  text scaling, in English, Bangla, and RTL.
- SEL-20 Bangla and RTL: Bangla locale renders catalog strings,
  Bengali-digit fractions and percents with lakh grouping, `small`
  window text, no uppercase transform on labels, and zero layout
  shift in header/cell/action heights versus English; RTL mirrors
  layout, flips `chat` and `chevron-right` only, and bidi-isolates
  name, fractions, and dates (screenshot and DOM checks).
- SEL-21 Dark and forced colours: dark renders inset well below card
  surface with values and fractions at full text contrast; forced-
  colours renders values, fractions, and sample sizes in
  `CanvasText`, following state in `Highlight`/`HighlightText` with
  label, disabled reason in `CanvasText`, and no
  `forced-color-adjust: none` in source.
- SEL-22 Reduced motion: with reduced motion, disclosure, chevron,
  skeleton, and button press are instant with identical end states;
  no count-up, ticker, or badge pop exists in any mode (source grep
  plus runtime check).
- SEL-23 States: loading skeleton matches full-kind boxes within
  1px and contains no focusable or claim content; empty data renders
  nothing; host error renders header plus error block with identity
  and claim intact; per-metric invalid renders one unavailable cell.
- SEL-24 API and events: pre-upgrade property capture honoured;
  `following="false"` treated as absent with log; rejected URLs
  (javascript, data, protocol-relative) follow section 12.4 fallbacks;
  events carry `entityId` first, no name, no metric values; no event
  fires on render or patch.
- SEL-25 Honesty copy audit: rendered output and demo data contain
  none of the section 7.4 banned phrases, no compacted counts, no
  "Verified seller" bare label, no quality colour-coding of metric
  values in either theme (computed-style check that all five values
  share `--bz-text`).

## 21. Open items for later seats

- Token alias reconciliation (seat 85): `--bz-focus-inner` /
  `--bz-focus-ring` naming, radius-md versus radius-lg for this card
  (C3), and whether metric-well inset needs a dedicated alias.
- Trust-badge seat: whether `bz-trust-badge` shares the section 7.1
  claim schema verbatim with the footer and this card, so one claim
  object renders identically on all three surfaces.
- Seller-chat seat: presence freshness contract (5-minute ceiling
  here) and whether chat availability hours belong to chat or to
  this card's disclosure.
- Audit seat 97: ratify C1–C11, the 100-sample badge gate, the
  5-percent exclusions cap, and the seven-day percent suppression,
  each of which is a policy number this spec fixes so appliers do
  not invent their own.
