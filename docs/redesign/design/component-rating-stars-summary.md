# BazaarUI — Rating stars and review summary

Seat 39, Phase 2 (designer). Design spec only; no product code.
Components: `bz-rating-stars` (existing, reworked; display and
interactive-input variants) and `bz-review-summary` (new, proposed in
Phase 1). Zero emoji anywhere: every glyph is a custom icon referenced
by key, or text. Canonical colour values live only in
`colour-light.md` / `colour-dark-cvd.md`; this spec names tokens and
never restates a hex value. Icon geometry lives in `icons-status.md`
(`star`) and `icons-filled-media.md` (`star-fill`); this spec names
keys and never redraws a path. Measurements are from
`spacing-layout.md`, type roles from `typography.md`, motion from
`motion.md`, focus from `focus-forced-colors.md`, unless a conflict is
flagged in section 16.

Inputs: `research-integration.md` batch 3 (`rating-stars`), batch 6
(review credibility), batch 8 (rating distribution display), batch 5
(colour, contrast, iconography), batch 7 (API grammar, event grammar);
`design-integration.md` batch 1 (colour, spacing, typography, motion,
focus) and batch 2 rulings (filled-base ownership: `star` /
`star-fill` belong to the status seat; seat 22 silhouette canonical).

## 0. Laws this spec implements

1. **The honesty law is the design.** A rating surface is a data-
   integrity surface first and a decoration last. Every number shown
   is either host-supplied exact data or derived in-component from
   that data by a formula stated in this spec. Nothing is estimated,
   compacted, seeded, smoothed, or defaulted. Where the data cannot
   support a claim, the claim does not render; a labelled absence
   renders instead.
2. **One verified-delivered denominator.** In `bz-review-summary`,
   the average, the star fill, the histogram, the negative-share
   line, and the photo count all divide by the same number: reviews
   whose delivery is verified (delivered scan, or cash-on-delivery
   collected). Ordered-but-not-delivered, incentivised, and
   affiliated reviews are excluded from every derived figure and
   disclosed as excluded counts (section 7.3). Filtering or sorting
   the review list never recomputes the summary.
3. **Marigold only here.** `--bz-accent` (marigold) appears in this
   library as the filled-star interior and the histogram fill, and
   nowhere else, ever. These two components are its only consumers.
   No badge, price, button, focus ring, banner, or category tint may
   borrow it. The filled-star outline is `--bz-star-stroke`; the
   empty-star outline is `--bz-border-strong`. Marigold never carries
   meaning alone: the numeral and the exact count always accompany
   the stars, and every histogram row carries its percent and count
   as text.
4. **Exact share, never max-normalised.** A histogram fill width is
   the row's exact share of the verified-delivered total. The
   largest row is not stretched to full width. A 60 percent row
   fills 60 percent of its track even when it is the mode.
5. **The average is capped against perfection theatre.** The
   displayed average numeral is at most 4.9 unless every counted
   review is five stars, in which case it is 5.0; symmetrically at
   least 1.1 unless every counted review is one star. The star fill
   always uses the exact unrounded average, so the picture never
   lies even where the numeral is deliberately conservative
   (section 7.4).
6. **Pooling is disclosed, in words, under the average.** If the
   counted reviews pool across variants, sellers, or listings, a
   mandatory sentence under the average says so, names the scope,
   and offers a scope switch when the host can supply the narrower
   distribution. A pooled average that reads as a this-item average
   is a defect, not a styling choice.
7. **No data defaults.** Absent or invalid rating data renders the
   unavailable or no-reviews state, never 0.0, never five empty
   stars presented as a rating, never a demo distribution. Only
   presentational and mechanical defaults exist (size kind, heading
   level, label templates).
8. **Render once, patch in place.** Value, count, distribution,
   filter, and scope patches update nodes in place and preserve
   focus, scroll position, and live-region identity. No full
   innerHTML re-render on state change. One delegated listener per
   component.
9. **Colour is never the only signal.** Filled versus empty is also
   silhouette; selected histogram rows carry check plus ring plus
   weight; the negative-share callout carries words and exact
   counts; aspect scales carry numerals. The histogram uses one hue
   for all rows: no green-to-red valence colouring, because a
   one-star bar is data, not an error.

## 1. Component boundary

| Piece | Owner | Notes |
|---|---|---|
| Review collection, verification tiering, moderation | Host | Component never verifies a purchase |
| The five-count verified-delivered distribution | Host supplies, component derives | Average, total, percents, negative share derived in-component; no host average attribute exists |
| Excluded counts (ordered, incentivised, affiliated) | Host supplies | Required fields; absence is invalid data, not zero (section 10.2) |
| Pooling scope and alternate-scope distributions | Host | Component renders the disclosure and switch, emits the request |
| Review list, its filtering, sorting, pagination | Host | Summary emits filter requests; list state never feeds back into the summary denominator |
| Aspect ratings, photo strip data | Host supplies | Component renders; photo filtering is a host action |
| Star strip geometry and fractional fill | `bz-rating-stars`, replicated inside summary | One construction, section 5; summary does not nest the element (section 16, C7) |
| Interactive rating capture (write-a-review form) | `bz-rating-stars` input variant | Host owns submission, eligibility, and gating policy; review gating is banned host behaviour the component must not assist (section 8.6) |
| Seller rating | Seller card | An item rating is never drawn as a seller rating and vice versa; the two never share a denominator |

Out of scope: review cards, helpful votes, Q&A, sort control,
filter chips row. The summary's reading order reserves positions for
host-composed chips and sort after it (section 6.1); it does not
render them.

## 2. Token and icon interface

### 2.1 Colour tokens used (names only)

Star and histogram (the marigold ration): `--bz-accent` (filled-star
interior, histogram fill; nothing else in either component),
`--bz-star-stroke` (filled-star outline, carries the silhouette at
3:1), `--bz-border-strong` (empty-star outline, histogram track
boundary where the track must read as a control boundary, selected
row ring fallback). Text on `--bz-accent` is banned; no label ever
sits on a star or a bar.

Surfaces and text: `--bz-surface` (summary panel fill, histogram row
resting fill), `--bz-surface-muted` (histogram track fill, aspect
scale track, photo-tile placeholder), `--bz-surface-inset` (skeleton
blocks, pressed row well), `--bz-bg` (page behind the panel, never a
panel fill), `--bz-text` (average numeral, counts, percents, row
labels, disclosure sentences), `--bz-text-muted` (scope sentence
secondary clause, caution line, excluded-count line, no-reviews
text; never the average, never a count the user must decide on
alone). `--bz-border` is decorative dividers only (between summary
blocks, under the heading).

Primary family: `--bz-primary` (aspect scale fill, selected-row
check disc fill), `--bz-on-primary` (check glyph on that disc),
`--bz-primary-soft` (selected histogram row fill, scope-switch
selected segment fill), `--bz-primary-text` (scope-switch selected
label, photo-strip filter action, negative-callout filter action,
clear-rating action). `--bz-primary` as text is banned. The aspect
scale is primary teal precisely so it cannot be mistaken for the
marigold star scale (section 7.7).

Semantic: `--bz-warning-text` with `--bz-warning-tint` and the
`warning-triangle` icon for the negative-share callout surface only,
always with the exact percent and counts in `--bz-text`;
`--bz-danger-text` for the unavailable-data error line and the
interactive required-error line, with `--bz-danger-tint` only behind
the summary error block. Success and sale and saved tokens never
appear in either component: a five-star row is not a success state,
a one-star row is not a danger state, and no rating is a sale.

Focus: `--bz-focus-inner` plus `--bz-focus-ring`, the double ring of
`focus-forced-colors.md` (2px inner, 3px outer band, 5px footprint;
section 12.3). Focus colour is never marigold.

Dark theme is the same token names with the dark values and the
lightness ladder (inset, muted, bg, surface, raised, overlay). The
summary panel is surface tier in both themes; the histogram track is
muted tier; selected rows are primary-soft with primary-text. Each
component carries one alias block mapping these semantic tokens to
private names with light literals and a dark media-query override,
per the Phase 1 token contract; body CSS uses aliases with no
fallbacks. Standalone dark precedence is theme attribute, then host
tokens, then OS preference.

Known contrast facts the design relies on (from the canonical
colour specs; not restated as values here): the marigold fill alone
does not meet 3:1 on light surfaces and is interior decoration; the
`--bz-star-stroke` outline carries the star shape at or above 3:1 on
surface, bg, muted, and raised in light, and the dark star edge does
the same on dark surface and overlay. Therefore the outline is
never removed, thinned, or recoloured to the fill colour, at any
size, in either theme.

### 2.2 Non-colour tokens

Spacing `--bz-space-1` to `--bz-space-10` (2px to 40px steps as
tabulated in spacing-layout section 1). Control heights
`--bz-control-h-min` (44px floor: histogram rows, input star
targets, scope segments, clear action), `--bz-control-h` (48px:
photo filter tile, callout action where it stands alone). Radius:
`--bz-radius-md` (12px, summary panel), `--bz-radius-sm` (8px,
histogram row, callout block, aspect track ends are pill),
`--bz-radius-pill` (histogram track and fill, aspect track and fill,
scope-switch segments), `--bz-radius-xs` (4px, photo thumbs),
`--bz-radius-round` (check disc). Border widths: hairline 1px
(dividers, track boundary), emphasis 2px (selected row ring,
required-error star group outline). Motion: `--bz-duration-1`
120ms, `--bz-duration-2` 180ms, `--bz-ease-standard`,
`--bz-ease-enter`, `--bz-ease-exit`; transform and opacity only,
with the single sanctioned exception in section 13.2. Direction:
`--bz-dir-sign` for the fractional-fill clip origin and histogram
fill origin where a physical transform is unavoidable; logical
properties everywhere else.

### 2.3 Icon keys used (keys only)

| Key | Where | Size | Flip in RTL |
|---|---|---|---|
| `star` | Empty star slot, histogram row numeral companion, aspect-free contexts | 14 / 16 / 20 / 28 per section 4 | Never |
| `star-fill` | Filled star interior construction, compact single-star form | Same scale | Never |
| `check` | Selected histogram row check slot | 16 | Never |
| `warning-triangle` | Negative-share callout | 20 | Never |
| `error-cross` | Unavailable-data block, required-error line | 16 / 20 | Never |
| `image` | Broken photo thumb fallback, no-photo tile | 20 | Never |
| `chevron-down` | Scope disclosure where the switch collapses (section 6.4) | 16 | Never (vertical) |
| `close` | Clear-rating action companion where space allows the icon-plus-text form | 16 | Never |

No other keys. In particular: no `verified-seal` inside the summary
(verification scope is stated in words, section 7.2; a seal glyph
without its qualifying text is a defect), no thumb keys (helpful
votes belong to review cards), no heart or bookmark (saved state is
not a rating), no percent glyph (percents are text). Unknown keys
never occur: the icon set is closed inside these components, and no
attribute accepts an icon key, raw SVG, or emoji.

## 3. Anatomy

### 3.1 `bz-rating-stars`, display variant

One inline row, baseline-aligned, in DOM order:

1. Star strip: five star slots, or the single-star compact form
   (section 4.3). Decorative (`aria-hidden`); the accessible name
   carries the value (section 12.1).
2. Average numeral: one decimal, tabular, `small` role at compact
   and default sizes, `body-strong` at detail size. Present whenever
   a rating claim is made; stars without a numeral are banned in
   every context except a single review's own integer rating inside
   a review card, where the card supplies the numeral.
3. Count: exact, lakh-grouped, in parentheses, `small` role,
   `--bz-text-muted`, present only when the host supplies a count.
   The count is the denominator of the claim and is never compacted
   (no "1.2k"), never rounded, never omitted to make a small sample
   look larger. Where the count is small the host recipe shows it
   anyway; hiding a small denominator is the dishonesty this
   component exists to prevent.

The whole row is one `role="img"` unit with one accessible name
(section 12.1), unless the host wraps it in a link to the reviews
section, in which case the link's name is the rating sentence plus
the destination and the component renders presentationally inside it
(`kind="display"` with `labelled-by-host` behaviour, section 10.1).

### 3.2 `bz-rating-stars`, input variant

A labelled group, in DOM order:

1. Group label (host text, `label` role), associated as the
   radiogroup name. Required; an unlabelled rating input does not
   render its stars (section 9.4).
2. Five star targets, each a 44px minimum square containing a 28px
   star glyph centred, separated by `--bz-space-4` (8px) of
   non-interactive space. Total inline size at default settings:
   5 x 44 + 4 x 8 = 252px, fitting a 320px viewport inside the
   16px page gutter with room for the clear action below, never
   beside, on narrow containers (section 6.3).
3. Descriptive value text beside or below the targets: the word for
   the committed or previewed value (section 8.3), `body-sm` role,
   reserved height of one Bangla line so preview changes never shift
   layout.
4. Clear action (text button, 44px minimum block size) when a value
   is committed and clearing is allowed; absent, not disabled, when
   no value is committed (section 8.4).
5. Hint and error lines under the group, per the inputs foundation:
   hint `body-sm` muted, error `body-sm` danger-text with
   `error-cross` at 16px.

### 3.3 `bz-review-summary`

A panel (`--bz-surface`, `--bz-radius-md`, hairline `--bz-border`,
padding `--bz-space-6` narrow / `--bz-space-8` wide), blocks in
reading order (DOM order is reading order at every container size;
visual columns never reorder it):

1. Heading: host text, `h2` role, level configurable 2-4
   (presentational default 2). Default template names the scope
   honestly, for example "Ratings and reviews" only when the scope
   sentence below qualifies it; the heading alone never claims
   "verified" unless the denominator is verified-delivered, which
   in this component it always is.
2. Scope sentence: the pooling and verification disclosure
   (sections 7.2-7.3), `body-sm`, directly under the heading,
   before any number. A reader meets the denominator's definition
   before the average it produces.
3. Average block: average numeral at `display-sm` role (28px,
   weight 700, tabular, `--bz-text`), star strip at 20px glyphs,
   exact verified-delivered count with its noun ("1,284 verified-
   delivery ratings"), and the small-sample caution line when it
   applies (section 7.5). The numeral, stars, and count are one
   accessible unit (section 12.2).
4. Negative-share callout, when triggered (section 7.6): above the
   histogram, never below it, never dismissible.
5. Histogram: five rows, five stars down to one star, each row a
   44px toggle button (section 6.2).
6. Filter status line: "Showing N of M reviews" plus clear-filter
   action, present only while a star filter is active; host-fed
   counts, exact, lakh-grouped.
7. Aspect ratings block, when supplied (section 7.7), under its own
   subheading (`h3` role); seller aspects under a separate
   subheading naming the seller.
8. Photo strip, when supplied (section 7.8), headed with exact
   count and source scope.
9. Excluded-counts line and method note at the panel foot:
   `caption` role (Bangla `small`), full `--bz-text` for the
   excluded counts, muted only for the method clause. Disclosure
   minimum is a floor, not a target: this line is never smaller,
   never lower-contrast, and never behind a disclosure triangle.

Host-composed filter chips and sort control follow the panel in the
page recipe; they are not blocks of this component.

## 4. Star geometry and sizes

### 4.1 One path, replicated

Every star in both components, filled, empty, fractional, compact,
histogram-row, and input, is the single canonical `star` silhouette
from `icons-status.md` section 5.1, byte-identical to the seat-12
exemplar, with `star-fill` as its identical-silhouette filled
construction from `icons-filled-media.md` section 1.7. No second
star geometry exists: no rounded "friendly" star, no half-star path,
no outline-weight variant. Stroke is 1.8 in the 24-unit viewBox at
every rendered size; the stroke scales with the glyph and is never
re-authored per size. Round caps and joins per the icon foundation.

Paint per slot:

- Filled portion: fill `--bz-accent`, stroke `--bz-star-stroke`.
  This two-token paint is the sole sanctioned departure from
  single-`currentColor` icon paint in the library, and it is
  confined to these components.
- Empty portion: fill none, stroke `--bz-border-strong`.
- Input preview portion: same filled paint; preview is distinguished
  by the descriptive text and by `aria-checked` remaining on the
  committed value, never by a third colour. A paler "hover marigold"
  would invent a token and a meaning; banned.
- Disabled input: filled slots keep marigold fill but the group
  carries the disabled reason in text (section 9.3); greying the
  stars into illegibility is banned. The silhouette and numeral
  remain readable.

### 4.2 Size scale

| Kind | Glyph | Gap | Strip inline size | Numeral role | Use |
|---|---|---|---|---|---|
| `compact` | single 14px `star-fill` | 4px to numeral | 14px | `small` | Dense rows, compact card below 168px, table cells |
| `default` | 16px | 2px | 5x16 + 4x2 = 88px | `small` | Product card, list row, seller-adjacent item rating |
| `detail` | 20px | 2px | 5x20 + 4x2 = 108px | `body-strong` | Product detail head, buy-box |
| summary | 20px | 2px | 108px | `display-sm` numeral block | `bz-review-summary` average block (fixed, not a kind) |
| histogram row | 14px | 4px after numeral | 14px | `small` tabular | Row label companion (section 6.2) |
| input | 28px glyph in 44px target | 8px between targets | 252px targets row | descriptive word `body-sm` | Write-a-review form |

Glyph sizes are from the icon size scale (14-32); no intermediate
size exists. The 2px inter-star gap at display sizes is the
`--bz-space-1` optical step, the one sanctioned sub-4px spacing in
these components: stars in a strip are one glyph group, not five
objects. The strip never wraps, never shrinks below its table size,
and never scales with container width; a container too narrow for
the `default` strip gets `compact`, chosen by the host or by the
card's compact threshold, never by squeezing.

### 4.3 Compact single-star form

Below the 14px five-star legibility floor, five stars become mush
and a fractional boundary becomes invisible, so the compact form is
exactly one 14px `star-fill` glyph plus the numeral plus the exact
count: for example a filled star, "4.4", "(1,284)". The single star
is always the filled construction even for a 1.2 average, because in
compact form the star is a category marker ("this number is a
rating") and the numeral carries the value; drawing it empty or
fractional at 14px would claim a precision the glyph cannot show.
This is the one place fill does not encode value, and it is safe
only because the numeral is mandatory and adjacent. Compact form
without a numeral is banned. There is no size below 14px: a host
requesting one gets compact at 14px.

## 5. Fractional fill construction

### 5.1 The construction

The strip is one inline SVG, `aria-hidden="true"`, `focusable=
"false"`, viewBox `0 0 132 24`: five 24-unit star cells at x offsets
0, 27, 54, 81, 108 (3 units of gap, which is 2px at the 16px glyph
size and scales proportionally). Two layers, same five paths:

1. Base layer: all five paths, fill none, stroke
   `--bz-border-strong`.
2. Fill layer: all five paths, fill `--bz-accent`, stroke
   `--bz-star-stroke`, clipped by a single rectangle whose inline
   extent encodes the exact value.

For value `v` (0 to 5, exact, unrounded), let `f = floor(v)` and
`r = v - f`. The clip width in viewBox units is
`W = f * 27 + r * 24`. The gap after a fully filled star is never
counted as fill, and the fractional boundary falls inside the
partial star at exactly `r` of its cell width, so a 4.37 average
fills four stars and 37 percent of the fifth star's cell: W = 4*27
+ 0.37*24 = 116.88. At `v = 5`, W = 132 and the clip is the whole
strip; at `v = 0` the fill layer is omitted entirely (and the
no-rating state, section 9.1, governs whether a strip renders at
all).

Direction: in LTR the clip rectangle starts at x = 0. In RTL it ends
at x = 132 (x = 132 - W), so fill grows from the inline-start edge,
which is the right edge, and the first star in reading order is the
rightmost. The star paths themselves never flip (`star` is a
keep-key in the RTL registry); only the clip origin moves. The
component reads direction from its own computed style, not from an
attribute, so a host `dir` change patches the clip in place.

Each instance generates a unique clip identifier from a per-document
instance counter (never from host data, never random per render, so
patching the value updates the rectangle width without touching the
identifier). The identifier is private internals; hosts never
reference it.

### 5.2 What is banned, and why

- **Per-star width-overlay spans** (the legacy construction: a text
  glyph with an overflow-hidden overlay span at a percent width).
  Text glyphs are not the custom icon, vary by font, and cannot
  carry the two-token paint. Deleted.
- **One clip per star** with per-star percent widths. Five clips
  invite five rounding errors and a boundary that disagrees with
  the numeral; one clip, one formula, one boundary.
- **CSS gradient hard-stop** across the strip. A gradient stop at
  `v/5` of the strip width counts the gaps as fill and misplaces
  the boundary by up to 12 viewBox units; it also paints through
  the empty-star stroke. Banned.
- **Rounding the fill to halves or quarters.** A 4.37 average drawn
  as 4.5 stars overstates; drawn as 4.0 understates. The fill is
  exact to the value supplied, minimum visible increment one
  viewBox unit (about 0.04 of a star at default size). Hosts
  supplying more than two decimal places get exact rendering of
  what they supplied; the numeral still shows one decimal
  (section 7.4), and the accessible name speaks the numeral, not
  the raw float.
- **Animating the fill on load or on value change.** A sweep from
  zero to the value is theatre that momentarily displays a false
  rating. The fill is correct in the first painted frame and
  changes instantaneously on patch (section 13).

### 5.3 Input variant fill

The input variant commits integers only. Each target contains one
star path at 28px; targets at or below the shown value (committed
or previewed) use filled paint, targets above use empty paint. No
fractional clip exists in the input variant, and half-star input is
banned: a half star is a display precision, not a human judgement
the form should solicit, and every downstream denominator in this
spec counts whole-star reviews. A host needing half-star capture
has a different product; this component will not grow it.

## 6. Layout: mobile and desktop

Container queries own layout; viewport queries never appear in
either component file. Thresholds are from the spacing allowlist
only: 360 / 400 / 480 / 560 / 768 / 900 / 1024 / 1200.

### 6.1 Summary panel

- Container below 560px (the mobile case, including 320-430px
  phones): single column, blocks in reading order, panel padding
  `--bz-space-6` (16px) inline and block, block gap
  `--bz-space-7` (20px). Average block is a row: numeral, then a
  column of strip over count, gap `--bz-space-6`; if the count line
  wraps it wraps under the strip, never under the numeral.
- Container 560px and above: two columns, average block and scope
  switch in the first column (fixed 240px), histogram in the
  second (flexible, minimum 280px), column gap `--bz-space-9`
  (32px). Heading and scope sentence span both columns above;
  callout, filter status, aspects, photos, and the foot line span
  both columns below. DOM order is unchanged; grid placement, not
  reordering, makes the columns, so keyboard and screen-reader
  order is identical at both sizes.
- Container 900px and above: panel padding `--bz-space-8` (24px),
  first column 280px. Nothing else changes; the summary does not
  grow a third column, because the histogram track has a legibility
  ceiling (section 6.2) and extra width belongs to the review list
  beside it in the page recipe.
- The panel never carries an external margin; the host owns spacing
  between the summary and the list. The panel is not sticky at any
  size: a sticky average following the reader down the review list
  is persuasion, not information.

### 6.2 Histogram rows

Each row is one toggle button, minimum block size
`--bz-control-h-min` (44px), full panel-column inline size, padding
inline `--bz-space-4` (8px), radius `--bz-radius-sm`, resting fill
`--bz-surface`, hairline border transparent at rest so selection
geometry never shifts. Row grid, inline direction:

| Cell | Inline size | Content |
|---|---|---|
| Check slot | 20px | `check` at 16px in a primary disc when selected; empty reserved space when not, so rows never shift |
| Label | 40px | Numeral (5 to 1) `small` tabular, 4px gap, `star` glyph 14px in filled paint on every row (see below) |
| Track | flexible, minimum 96px | Height 12px, radius pill, fill `--bz-surface-muted`, hairline `--bz-border` boundary |
| Percent | 48px, end-aligned | Integer percent or honest form (section 7.4), `small` tabular |
| Count | 72px, end-aligned | Exact count, lakh-grouped, `small` tabular, `--bz-text` |

The label star is the same filled paint on every row: it labels the
unit ("5-star reviews"), it does not encode the row's value by
fill level, and five differently-filled label stars would compete
with the bars. Row gap is `--bz-space-2` (4px) between the five
buttons; adjacent targets are joined rows in one group with shared
visual rhythm, and the 4px gap plus each row's own border keeps hit
areas from overlapping. At a 320px container with 16px panel padding
the track computes to 320 - 32 (padding) - 16 (row padding) - 20 -
40 - 48 - 72 - 4x8 (cell gaps) = 60px, below the 96px minimum, so
below the 400px container threshold the count cell moves under the
percent cell as a second line inside the same 44px-minimum row
(row block size grows to 56px), restoring the track to at least
96px. Percent and count never truncate, never compact, and never
drop: a row without its count is a bar chart asking to be believed.

Fill inside the track: height 12px, radius pill, fill
`--bz-accent`, inline size exactly `count / total * 100%` of the
track's inner width, growing from inline-start. Minimum visible
sliver 4px when count is positive and the exact width computes
below 4px (section 16, C4 records the honesty trade). Zero count:
no fill element at all, percent "0%", count "0"; the row remains a
toggle only if filtering to an empty set is meaningful for the
host, otherwise it renders as a non-interactive row with the same
geometry and a reason in its accessible name (section 9.5).

Selected row: fill `--bz-primary-soft`, emphasis 2px ring
`--bz-border-strong` inset, check disc visible, label and percent
weight 600. Selection is ring plus check plus weight, never tint
alone, and never marigold: the bar inside a selected row stays
marigold because it is data, while the row chrome turns primary
because it is state. That separation is the marigold ration working
as intended.

### 6.3 Rating-stars layout

Display variant is inline-flex, `vertical-align: baseline` with the
numeral, gap `--bz-space-4` (8px) between strip, numeral, and
count; it wraps as one unbreakable unit (the strip and numeral never
separate across lines; the count may wrap below only in `detail`
kind inside a narrow buy-box, and then with its parentheses intact).
Input variant: label above targets (gap `--bz-space-4`), descriptive
text inline-end of the targets when the container is 480px or wider,
below them otherwise, clear action below the descriptive text on
narrow containers and inline after it on wide ones. The targets row
itself never wraps and never shrinks: 252px is the floor, and a form
column narrower than 252px is a host layout error the component
reports by overflowing visibly rather than by shrinking targets
below 44px.

### 6.4 Scope switch

When the host supplies an alternate scope (section 7.3), the switch
is a segmented control of two or three segments, each minimum block
size 44px, padding inline `--bz-space-5` (12px), radius pill,
resting fill `--bz-surface-muted`, selected fill
`--bz-primary-soft` with `--bz-primary-text` label at weight 600 and
an emphasis ring. Segments sit under the scope sentence, inline-
start aligned, wrapping to a second row rather than truncating a
scope label: a truncated scope label is a disclosure failure.
Segment labels are whole scope phrases supplied by the host from the
closed vocabulary in section 7.3, localised as whole templates,
never fragments. Below a 360px container the switch becomes a
single disclosure button (44px, `chevron-down` 16px) opening the
same segments as a list; the current scope remains readable on the
closed button, because the current scope is the disclosure.

### 6.5 Aspect rows and photo strip

Aspect row: label cell flexible (minimum 120px, wraps to two lines
maximum with grapheme-safe clamp, full label in the accessible
name), scale track flexible minimum 96px height 8px radius pill
fill `--bz-surface-muted`, fill `--bz-primary` at exact
`value / 5 * 100%` from inline-start, numeral cell 40px end-aligned
one decimal tabular, count cell 72px end-aligned exact. Row block
size 32px minimum (non-interactive; aspects are not filters in v1,
section 16, C9). Maximum four aspect rows; a fifth is invalid data,
not a truncation.

Photo strip: thumbs 64x64px, radius `--bz-radius-xs`, gap
`--bz-space-4` (8px), single row with inline scroll and edge fade
only when the count exceeds the visible fit; scroll-snap at thumb
boundaries; no auto-scroll, no carousel buttons at narrow sizes,
44px previous/next buttons at 768px container and above when
overflow exists. Maximum 12 thumbs rendered plus one exact plus-N
filter tile (64x64px, `--bz-surface-muted`, text "+N" with the exact
remainder and the word for photos beneath at `caption` role). The
plus-N tile is a filter action, not a truncation: activating it asks
the host to filter the list to photo reviews. Thumbs are buttons
with 64px targets (above the 44px floor because the thumb is the
target); each carries its source scope in its accessible name
(section 12.2).

## 7. The honesty arithmetic

### 7.1 Authoritative input

The authoritative input to `bz-review-summary` is the five-count
distribution of verified-delivered reviews: counts for 5, 4, 3, 2,
and 1 stars, each a non-negative integer. Everything else is
derived:

- `total = c5 + c4 + c3 + c2 + c1`
- `exact average = (5*c5 + 4*c4 + 3*c3 + 2*c2 + 1*c1) / total`
- row share `= ci / total`; negative share `= (c2 + c1) / total`

There is no host-supplied average attribute, no host-supplied total
attribute, and no host-supplied percent. A host that also sends a
legacy average or total gets it ignored, and the validator flags
the attribute as unknown: two sources for one number is how
summaries drift from lists. If any count is absent, negative,
fractional, or non-numeric, the whole summary renders the
unavailable state (section 9.6); a partial histogram is a false
histogram.

For standalone `bz-rating-stars` display, the host supplies `value`
and optionally `count`. The component cannot verify that the value
came from a verified-delivered denominator, so the host contract
(section 10.1) requires that any value shown with a count on a
product surface is the verified-delivered average, and the
accessible name says "verified-delivery ratings" only when the
host asserts it via `scope` (section 10.1); otherwise the name says
"ratings" and the surface must not imply verification. The summary
is the surface that proves the claim; the strip is the claim's
shorthand, and shorthand must not outrun its proof.

### 7.2 The verified-delivered denominator

Verification tiers, closed vocabulary:

| Tier | Definition | In denominator | Label where shown |
|---|---|---|---|
| `delivered` | Delivered scan recorded, or cash-on-delivery collected | Yes, the only tier counted | "Verified delivery" |
| `ordered` | Order placed, delivery not verified | No | No chip on the review; counted in excluded line |
| `none` | No order link | No | Labelled when mixed into a list; counted in excluded line |

Incentivised reviews (discount, gift, contest entry, refund offered
for a review) and affiliated reviews (seller, staff, family,
paid creator) are excluded from the denominator regardless of tier,
labelled on their cards by the review-card spec, and counted in the
excluded line. Review gating (soliciting only happy customers,
suppressing the form after a low pre-score, routing low scores to a
private channel) is banned host behaviour; the input variant must
not assist it (section 8.6).

The scope sentence states the denominator in words before any
number, from a whole template, for example: "Based on 1,284 ratings
from verified deliveries. Ratings without verified delivery are not
counted." The count in the sentence and the count in the average
block are the same derived total, rendered twice because the
sentence is the definition and the block is the figure; they can
never disagree because both patch from one derived value.

### 7.3 Pooling disclosure and scope switch

Scope is a closed enum; the host declares which scope the supplied
distribution describes:

| Scope value | Meaning | Disclosure sentence (English template) |
|---|---|---|
| `this-variant` | This exact variant, this seller | "Ratings for this variant from this seller." |
| `all-variants` | All variants of the product, this seller | "Ratings pooled across all variants of this product from this seller. Your selected variant may differ." |
| `this-seller` | This product, this seller, variant unspecified | "Ratings for this product from this seller." |
| `all-sellers` | This product, all sellers | "Ratings pooled across all sellers of this product. Delivery and service vary by seller." |
| `pooled-listings` | Multiple listings merged by the marketplace | "Ratings pooled across merged listings for this product." |

Rules:

- The sentence is mandatory at every scope, including the narrowest:
  silence about scope reads as the narrowest claim. It sits under
  the heading and the average block repeats the pooled qualifier in
  its count line when scope is not `this-variant` or `this-seller`
  (for example "1,284 verified-delivery ratings, all variants"), so
  a screenshot of the average alone still carries the qualifier.
- When the host can supply a narrower distribution, it declares the
  available scopes and the switch (section 6.4) offers them.
  Switching emits a request; the host echoes a new distribution and
  scope; the component never re-derives a narrower average from the
  pooled one, because that arithmetic is impossible and pretending
  otherwise is fabrication. Until the host echoes, the old
  distribution stays rendered with its old scope sentence; a
  pending state (section 9.7) marks the switch, never the numbers.
- Pooling across variants with materially different quality (a
  cotton and a synthetic variant under one average) is a host data
  decision this component cannot veto; its duty is that the pooling
  is never invisible. The validator checks that a pooled scope
  renders its sentence; it cannot check the host's conscience.
- Excluded counts render at the panel foot as one line per non-zero
  category, exact and lakh-grouped, for example: "Not counted: 212
  ratings without verified delivery, 18 incentivised ratings, 3
  affiliated ratings." Zero categories are omitted from the line
  (a zero is not a disclosure), but the fields are required in the
  data (section 10.2) so that omission in the line means a true
  zero, not missing data. When all three are zero the line reads
  "Every rating received is counted above." only if the host
  asserts completeness; otherwise no line. The component never
  asserts completeness on the host's behalf.

### 7.4 Rounding, caps, and percent forms

- **Average numeral:** one decimal, rounded half-up from the exact
  average, then capped: if the rounded value would be 5.0 and not
  every counted review is five stars, display 4.9; if it would be
  1.0 and not every counted review is one star, display 1.1. A true
  4.95 average from 999 five-star and one four-star review displays
  "4.9", because "5.0" claims unanimity the data does not contain.
  The star fill and the accessible name's spoken value use the
  displayed numeral for the name and the exact average for the
  fill; the name also carries the count, so "4.9 out of 5, 1,000
  verified-delivery ratings" is checkable against the histogram
  beside it. Standalone display with a count applies the same cap
  when the host asserts `unanimous` is false or absent; a single
  review's integer rating without a count is never capped, because
  one person's five stars is a fact, not an average.
- **Row percents:** integer percents by largest remainder, summing
  to exactly 100 whenever percents render. Remainder ties break
  toward the larger count, then toward the higher star row, so the
  method is deterministic and auditable. Honest edge forms: a
  positive share below 0.5 percent renders "<1%" (never "0%", which
  claims absence); a share above 99.5 percent renders ">99%" unless
  it is exactly 100. When an edge form renders, the largest-
  remainder allocation still sums the underlying integers to 100
  and the edge form replaces only its own display; the counts
  beside the percents are the audit trail. Percent sign placement
  and digit shaping follow locale (section 14); the value does not.
- **Counts:** exact integers, lakh-grouped (1,28,400 style grouping
  for large counts per the taka and numbering law: en-IN / bn-BD
  grouping, never en-BD, never compact). No count in either
  component is ever abbreviated, because an abbreviated denominator
  cannot be checked against the histogram.
- **Aspect numerals:** one decimal, half-up, no cap (an aspect
  average of 5.0 from unanimous aspect ratings is permitted to show
  5.0 only when its own count's ratings are unanimous, which the
  host asserts per aspect; absent the assertion the cap applies
  identically). Aspect value supplied outside 0-5 is invalid data.

### 7.5 Small samples

Sample size changes what may be claimed, not just what is shown:

| Verified-delivered total | Rendering |
|---|---|
| 0 | Zero state (section 9.2); no average, no stars, no histogram |
| 1-9 | Average numeral and stars render with exact count; row percents suppressed (counts only, percent cell shows an en-dash-free blank reserved cell with the suppression stated in the caution line); caution line mandatory: "Based on only N verified-delivery ratings. A few more ratings could change this average a lot." Histogram fills still exact share. Negative callout never triggers. |
| 10-49 | Percents render; caution line mandatory in shorter form: "Based on N verified-delivery ratings." with the count in text colour, not muted, because at this size the count is part of the claim. |
| 50 and above | No caution line; count remains in the average block and scope sentence at every size. |

The thresholds are on the verified-delivered total, never on all
reviews received. A product with 400 unverified ratings and 6
verified ones is a small-sample product and renders as one; the
excluded line explains where the other 394 went. Suppressing
percents below 10 is not hiding data: the counts are all present,
and a percent of 7 is false precision wearing a uniform.

### 7.6 Negative-share and bimodal callouts

Trigger: negative share (two stars or below) at or above 25
percent, total at least 20, and negative count at least 5. All
three conditions, so a 1-of-4 product does not get a warning banner
and a 25-percent share built on 5 negatives in 20 does.

Rendering: a block above the histogram, `--bz-warning-tint` fill,
hairline `--bz-warning-text` edge, `warning-triangle` 20px,
`body-sm` text in `--bz-text`, exact figures, and a filter action
("Show 1- and 2-star reviews") that emits the same filter request
as pressing those two rows, and syncs their pressed state when the
host echoes. Template: "N% of verified-delivery ratings are 2 stars
or below (X of Y)." The percent here is one decimal when the share
is not whole (for example 27.4%), because this percent is the claim
and integer rounding could move it across the trigger line in the
reader's mind; the counts beside it settle any doubt.

Bimodal prefix: when five-star share is at least 40 percent and the
negative trigger also fires, the template prefixes a split warning:
"Ratings are split: many buyers rate this 5 stars and many rate it
2 stars or below." followed by the same exact sentence. A bimodal
product with a 3.8 average is the case where the average most
misleads, so the callout names the split before the figure.

There is no positive-spin variant. No "92% of buyers love this"
callout exists in this component at any threshold, because the
average and histogram already say it and a celebratory banner on
top is marketing inside a data surface. The callout is never
dismissible, never animated in, and never recoloured to danger:
dissatisfied buyers are information, not an error state.

### 7.7 Aspect ratings

Aspects (for example quality, value, delivery, packaging) are
host-defined labels with host-supplied value and own count, maximum
four, host order preserved (the component never sorts aspects by
score; sorting by score is editorialising). Each aspect renders its
own count; an aspect count below 10 renders the text "Too few
ratings" in place of the scale and numeral, with the exact count
still shown, because a 4.8 from 3 ratings is an anecdote with a
decimal point. The scale is primary teal on muted track (section
6.5), visually and chromatically distinct from marigold stars, and
carries no star glyph: aspects are a 0-5 scale, not star ratings,
and borrowing the star would borrow the denominator's credibility
for a different denominator. Seller aspects (dispatch speed,
communication) render under a separate subheading naming the
seller, never interleaved with product aspects, because a fast
courier must not launder a bad product. Aspect values are averages
the host computed over its stated count; the component caps and
formats them (section 7.4) but cannot audit them, so the count
beside each aspect is mandatory and its absence is invalid data.

### 7.8 Photo strip

The strip header states exact count and source scope from a whole
template: "Photos from verified deliveries (N)" by default. Buyer
photos from unverified or incentivised reviews are excluded from
the default strip; if the host includes other sources it must
declare the wider scope and the header says so ("Photos from buyers
(N), including unverified deliveries"). Seller and brand photos
never appear in this strip; they belong to the gallery, and mixing
them here would let studio photography borrow buyer credibility.
Each thumb's accessible name carries its source and its review's
star value where the host supplies it ("Buyer photo, verified
delivery, from a 2-star review"), so a wall of happy photos cannot
silently contradict a negative histogram. A broken image renders
the `image` icon at 20px on `--bz-surface-muted` with the same
accessible name and a "photo unavailable" suffix; the tile stays in
sequence so the count never lies. Alt text for buyer photos is
host-supplied or the template name; the component never invents a
description of a photo it cannot see.

### 7.9 Filter behaviour

Histogram rows are multi-select toggles with OR semantics: pressing
5 and 4 asks the host for reviews rated 5 or 4. Filter state is
host-controlled (section 10.2): the component emits the requested
set, the host echoes it, rows patch pressed state in place, focus
stays on the pressed row. The summary denominator, average, and
histogram never change under filtering; the filter status line
("Showing N of M reviews", host-fed exact counts) is the only
element that acknowledges the filter, plus the clear-filter action
that requests the empty set. Product-list minimum-rating language
("4 stars and up") is never reused here: these rows are exact star
values, and the accessible name of each row says so (section 12.2).
Filtering to a set with zero reviews is the host list's empty
state; the summary remains rendered and unchanged above it, because
the data did not disappear when the filter did.

## 8. Interactive input variant

### 8.1 Semantics

The input variant is a radiogroup of five radio buttons, one tab
stop, roving tabindex, following the APG radio pattern with the
direction rules of section 14.3. It is form-associated: it carries
a `name`, contributes its committed integer value to form data, and
participates in required validation (section 8.5). Value 0 means
unrated and contributes no form entry, so an untouched optional
rating submits absence, not a zero-star review. There is no
pre-selected default value, ever: a form that opens with five stars
already chosen is manufacturing the rating it claims to collect.
Host-supplied initial value is permitted only when editing an
existing review, and the label or hint must say it is the buyer's
previous rating.

### 8.2 Pointer, touch, and preview

- Tap or click on a target commits that value immediately and emits
  one change event (section 10.3). No separate confirm step inside
  the component; submission is the host form's act.
- Hover (fine pointer only) and keyboard focus preview the value:
  stars repaint to the previewed value and the descriptive text
  updates, but `aria-checked` stays on the committed value, no
  event fires, and leaving the group restores the committed paint.
  Preview is paint, not state.
- Touch has no hover preview: the tap is the commit, and the
  descriptive text after commit confirms what was chosen. A
  press-and-drag across stars on touch updates preview while the
  finger is down and commits on release over a target; releasing
  outside the group cancels to the committed value. Drag is an
  enhancement, never the only path.
- No scale, bounce, or pop on hover or commit (the legacy 1.15
  hover scale is deleted): targets do not move under the finger,
  and a rating is not a game. The only motion is the descriptive
  text cross-fade in section 13.

### 8.3 Descriptive labels

Each value has a word, host-overridable as whole strings, defaults:
1 "Poor", 2 "Fair", 3 "Good", 4 "Very good", 5 "Excellent". The
descriptive text shows the word for the previewed or committed
value, or the hint text when unrated and not previewing. Radio
accessible names combine value and word ("4 stars, Very good").
Words are labels for the buyer's judgement, never predictions of
consequence: no label may mention the seller, refunds, or what
happens next, because a label that warns "1 star, seller will be
notified" is gating by copy.

### 8.4 Clearing

When a value is committed and the host allows clearing (the
default for optional ratings), a clear action appears: text button
"Clear rating", 44px minimum block size, `--bz-primary-text`,
optional `close` icon 16px before the text where width allows.
Activating it commits 0, emits one change event with value 0 and
the previous value, returns focus to the first star target, and
restores the hint text. Re-pressing the already-committed star does
not clear: a toggle-off hidden inside a radio is undiscoverable and
breaks the radio contract. Required ratings may disallow clearing
only after a value exists in an edit flow; a required unrated group
has nothing to clear and shows no clear action.

### 8.5 Validation

Required and unrated on submit attempt: error line under the group
(`error-cross` 16px, `--bz-danger-text`, whole-template message
naming the product or aspect where the host supplies it), emphasis
2px `--bz-danger-text` outline around the targets row (geometry
reserved so nothing shifts), `aria-invalid` on the group,
`aria-describedby` to the error, and inclusion in the host error
summary with identical wording. The error clears on the first
commit, not on preview. Validation timing follows the form
foundation: no error before a submit attempt or before the group
has been touched and left; reward early, punish late.

### 8.6 Anti-gating contract

The component provides no API to hide, disable, shrink, delay, or
restyle low values; no event fires before commit that a host could
use to intercept a low score (preview emits nothing); the change
event payload is identical in shape for every value. A host that
routes 1-2 star submissions to a private channel while publishing
3-5 is in breach of the library honesty law, and the showcase
recipe states so. What the component can enforce, it does: equal
targets, equal labels' prominence, equal event shape, no
pre-selection.

## 9. States

### 9.1 Display variant states

| State | Trigger | Rendering |
|---|---|---|
| Rated | Valid value 1-5 (fractional allowed), count supplied or not | Strip, numeral, count if supplied (sections 3.1, 4) |
| Single review | Integer value, no count | Strip and numeral; accessible name "Rated N out of 5" |
| No reviews | Count exactly 0, value absent | No strip, no numeral; text "No ratings yet" `small` muted, with host action slot for a write-review link where the surface allows. Never five empty stars, never 0.0: an empty strip reads as a zero rating, which is a claim about quality, while the truth is absence of evidence. |
| Unavailable | Value absent without count 0, or invalid (out of range, non-numeric) | Nothing renders except a reserved-height blank where the host layout reserved the row (card metadata alignment); accessible name absent because there is no claim. The component never renders a guessed or default rating to fill the space. Hosts log the data error; the buyer sees no fake number. |
| Loading | `loading` state attribute | Skeleton strip: five 16px star silhouettes in `--bz-surface-inset` at strip geometry plus a numeral block 28x14px, `aria-hidden`, container `aria-busy` owned by the host region. Skeleton only after the loading foundation's delay threshold; a rating that arrives within it never flashes a skeleton. |

Value exactly 0 with a positive count is invalid data (a counted
average cannot be 0 on a 1-5 scale) and renders unavailable, not
five empty stars. Value above 5 or below 0 is invalid, never
clamped: clamping a 7 to 5 launders a data bug into a perfect
score.

### 9.2 Summary zero and zero-verified states

- **Zero:** total 0 and all excluded counts 0. Panel renders
  heading, scope sentence in its zero form ("No verified-delivery
  ratings yet."), and the empty-state composition for reviews
  (kind `reviews`, reason `first-run`) in the host recipe; the
  component renders no average block, no histogram, no callout.
  A write-review action may be slotted by the host; it is never
  pre-filled with stars.
- **Zero-verified:** total 0 but excluded counts positive. This is
  a different fact and renders differently: heading, sentence
  stating that ratings exist but none from verified deliveries yet,
  exact excluded counts, and no average or histogram. Collapsing
  this into "No ratings yet" would hide received ratings;
  averaging the unverified ones would break the denominator law.
  The honest middle is the sentence.
- Both states keep the panel geometry's heading and padding so the
  page does not reflow when the first verified rating arrives; the
  histogram region is absent, not skeletonised, because there is
  nothing loading.

### 9.3 Input variant states

| State | Rendering |
|---|---|
| Unrated | All targets empty paint, hint text shown, no clear action, tab stop on first target |
| Previewing | Preview paint and word; committed `aria-checked` unchanged; no event |
| Committed | Filled to value, word shown, clear action if allowed, tab stop on committed target |
| Disabled | Targets non-interactive, `aria-disabled` with reason text adjacent (for example "You can rate after delivery"), paint retained and readable, group removed from tab order. Native `disabled` semantics via form association; reason is mandatory, a silently dead rating input reads as a bug or a gate. |
| Loading | Targets render at final geometry with empty paint and `aria-busy` on the group; preview and commit inert; no skeleton stars, because the geometry is already final and a skeleton would imply the value is loading when only eligibility is. |
| Error | Section 8.5. |
| Read-only (submitted review) | Display variant, not input: a submitted rating is a fact and renders as one. The input variant has no read-only mode; hosts swap components, so no one tabs into a rating they cannot change. |

### 9.4 Invalid configuration

Input variant without a label, summary without a distribution,
display with a fractional count, aspect without a count, photo
strip without a declared scope: each renders its unavailable form
and reports a console error naming the missing field in development
builds. Invalid configuration never renders a partially working
control: an unlabelled radiogroup is worse than no radiogroup.

### 9.5 Zero-count histogram rows

A row with count 0 renders percent "0%", count "0", no fill. It
remains an enabled toggle only when the host declares that
filtering to empty is meaningful (for example to show the empty
state deliberately); by default it is non-interactive with the same
geometry, removed from tab order, and its accessible name carries
the reason ("5-star reviews, 0%, 0 ratings, none to show").
Disabled-with-reason, visible, never hidden: hiding the 1-star row
because it is empty today teaches buyers the row does not exist.

### 9.6 Summary unavailable state

Invalid distribution, missing excluded fields, aspect count
mismatch, or photo count smaller than thumbs supplied: the panel
renders heading, an error block (`--bz-danger-tint`, `error-cross`
20px, `--bz-danger-text` heading word plus `--bz-text` body) stating
ratings are unavailable right now, and no numbers at all. A wrong
average is worse than no average, and a partial histogram is a
wrong average in bar form. The error block is not a toast, does not
auto-dismiss, and carries a host retry action slot where the host
can refetch.

### 9.7 Pending scope switch and filter

While the host fetches an alternate scope or applies a filter, the
current numbers stay rendered and unchanged; the switch or pressed
row carries `aria-busy` and a spinner-arc at 16px replaces the check
in the pending row's check slot. Numbers never blank, never
skeletonise mid-session, and never update optimistically: an
optimistic average is a fabricated average for exactly as long as
it is on screen. Failure reverts pressed state to the last echoed
filter and announces the failure (section 12.4); the numbers were
never wrong, so nothing about them needs reverting.

## 10. API (Phase 1 grammar)

Grammar recap applied here: closed attribute types (string, boolean
presence-only, enum, int, count, json with schema, offset datetime
where relevant); invalid renders unavailable or empty, never 0,
never a default choice; no data defaults, only presentational or
mechanical defaults; selection always `value`; identity always
`entity-id`, echoed in every event; state attributes `disabled`,
`loading`, `error`; `kind` for kind enums; every attribute has a
camelCase property; pre-upgrade property capture; controlled-state
contract; form association for the input variant; named slots only;
private internals. One copied parser per type, shared test vectors
with the rest of the library.

### 10.1 `bz-rating-stars`

| Attribute | Type | Default | Meaning |
|---|---|---|---|
| `kind` | enum `display` / `input` / `compact` | `display` (presentational) | `compact` is display at single-star form; input is section 8 |
| `size` | enum `default` / `detail` | `default` (presentational) | Display glyph size; ignored by compact and input |
| `value` | decimal string, 0-5 | none (data) | Display: exact average or single integer. Input: committed integer, 0 or absent is unrated |
| `count` | count (non-negative int) | none (data) | Denominator shown beside the numeral; 0 with no value is the no-reviews state |
| `scope` | enum of section 7.3, plus `unverified` | none (data) | Asserts what the value pools and whether it is verified-delivered; drives the accessible name's qualifier. Absent scope means the name says "ratings" with no verification claim. |
| `unanimous` | boolean presence-only | absent | Host asserts every counted review shares the extreme value; lifts the 4.9 / 1.1 cap. Asserting it falsely is a host honesty breach the validator cannot detect; the summary never needs it because it derives unanimity from counts. |
| `entity-id` | string | none | Product or review identity, echoed in events; never localised, never rendered |
| `label` | string | template default | Input group label (required for input) or display name override. Whole string, host-localised. |
| `name` | string | none | Form field name, input kind only |
| `required` | boolean presence-only | absent | Input validation, section 8.5 |
| `allow-clear` | boolean presence-only | absent means clear allowed for optional, disallowed state per section 8.4 is expressed by `no-clear` | See conflict C10 |
| `no-clear` | boolean presence-only | absent | Removes the clear action |
| `disabled` / `loading` / `error` | state attributes | absent | Section 9.3; `error` carries the message key or string per form foundation |
| `locale` / `numerals` | enum | inherited | Section 14 |

Legacy migration: `max` is deleted (the scale is five, closed;
a `max` other than 5 was always a different product), `interactive`
becomes `kind="input"`, `count` formatting moves from host string
to exact count with in-component lakh grouping, the text-glyph star
is deleted for the SVG construction. No alias shims inside the
component; migration table ships with the breaking release.

Properties mirror attributes (`value` numeric, `count` numeric or
null, `kind`, `scope`, `entityId`, `label`, `disabled`, `loading`),
with pre-upgrade capture so a property set before definition is
honoured on upgrade. Setting `value` on the input variant is the
host echo; user commit emits the request event and the component
paints the committed value only when the host echoes synchronously
in the handler (the documented recipe), otherwise it reverts at the
end of dispatch. Display value patches update clip width, numeral,
and name in place.

### 10.2 `bz-review-summary`

Structured data is a property, with a JSON attribute form for
server-rendered hosts, schema-validated identically:

```
distribution: {
  counts: { "5": int, "4": int, "3": int, "2": int, "1": int },
  excluded: { ordered: int, incentivised: int, affiliated: int },
  scope: enum (section 7.3),
  availableScopes: [enum]        // optional; enables the switch
}
aspects: [ { id, label, value, count, owner: "product" | "seller",
             unanimous?: boolean } ]   // optional, max 4 product + max 4 seller
photos: { count: int, scope: "verified-delivered" | "all-buyer",
          thumbs: [ { id, src, alt?, stars? } ] }  // optional, max 12 thumbs
filter: [5|4|3|2|1]              // host-controlled pressed set
showing: { shown: int, total: int }  // host-fed, only while filtering
```

Attributes: `entity-id`, `heading` (string), `heading-level` (enum
2/3/4, presentational default 2), `distribution` (JSON form),
`loading`, `error`, `locale`, `numerals`. Slots: `write-review`
(host action in zero states), `retry` (unavailable state),
`method-note` (host method text appended after the excluded line,
never replacing it). No slot may inject numbers into the average
block or histogram; slots are actions and prose, not data.

Validation is all-or-nothing per block: invalid distribution
renders section 9.6 for the whole panel; invalid aspects omit the
aspect block and log, because aspects are supplementary and their
failure must not take the audited histogram down with them; invalid
photos omit the strip likewise. The histogram's integrity outranks
the panel's completeness.

### 10.3 Events

Grammar `bz-entity-verb`, literal names, bubbles and composed,
identity first and unlocalised in every payload, no-op suppression
everywhere (re-pressing a pressed row to the same set, re-committing
the same value, and switching to the current scope emit nothing).

| Event | When | Payload |
|---|---|---|
| `bz-rating-change` | Input commit or clear | `{ entityId, value, previousValue }`; value 0 is a clear. Not cancelable: the host echo contract, not veto, governs. Identical shape for every value (section 8.6). |
| `bz-review-filter-change` | Histogram row toggle, callout action, clear-filter | `{ entityId, stars: [..], previousStars: [..] }` sorted descending. Host echoes via `filter` property. |
| `bz-review-scope-change` | Scope switch activation | `{ entityId, scope, previousScope }`. Host echoes new distribution and scope. |
| `bz-review-photo-select` | Thumb or plus-N tile activation | `{ entityId, photoId }` or `{ entityId, photoId: null, filter: "photos" }` for the tile. |

No preview event, no hover event, no impression event. The summary
emits nothing on render, on filter echo, or on distribution patch;
hosts that need analytics observe their own data flow, not the
buyer's reading.

## 11. Composition recipes

- **Product card:** `kind="compact"` below the 168px card threshold,
  `kind="default"` above, value and exact count always together,
  no-reviews text in the reserved metadata row so grids align.
  One marigold element per card is automatically satisfied: the
  stars are the card's only marigold, and the sale chip is
  brick-wine by law.
- **Product detail head:** `size="detail"` strip plus numeral plus
  count, wrapped in a link to the summary section; link name is the
  rating sentence plus "See all reviews". The summary below is the
  proof; the head strip is the shorthand and must match its scope.
- **Review card:** single integer rating, strip plus numeral, no
  count, no cap. Verification chip belongs to the review-card spec.
- **Write-a-review form:** input variant with product-naming label,
  optional aspect inputs as separate labelled groups (each its own
  radiogroup; aspects are never one combined control), submit owned
  by the host form. Eligibility copy ("You bought this on 12
  December") is host text above the group, never inside it.
- **Seller card:** seller rating uses the same strip construction
  with seller scope wording and its own denominator; item and
  seller strips never appear in one row without labels naming each.

## 12. Accessibility

### 12.1 Display name

One `role="img"` unit, name from a whole template: "Rated 4.4 out
of 5 from 1,284 verified-delivery ratings" (scope-qualified per
sections 7.3 and 10.1; pooled scopes insert their qualifier).
Single review: "Rated 5 out of 5". Compact form name is identical
to default form name; the single star changes nothing spoken.
No-reviews text is plain text, not an image role. The strip SVG is
`aria-hidden` and unfocusable; numeral and count text are inside
the labelled unit and not separately announced, so the rating is
heard once, whole.

### 12.2 Summary structure

- Heading element at the configured level; scope sentence as a
  paragraph; average block as one labelled unit with the section
  12.1 name extended by the caution or pooled qualifier where they
  apply.
- One visually-hidden summary sentence after the heading for
  screen-reader users who want the distribution in one pass:
  "5 stars: 62 percent, 796 ratings. 4 stars: ..." in row order,
  generated from the same derived values as the visible rows. It is
  an addition, never a replacement: the rows remain fully operable
  and named.
- Histogram rows are toggle buttons, `aria-pressed` reflecting the
  host-echoed filter set, names from a whole template: "Show
  5-star reviews only in filter, 62 percent, 796 of 1,284
  verified-delivery ratings" for the unpressed state, with pressed
  state conveyed by `aria-pressed` and the name's verb switching to
  "Remove 5-star reviews from filter" only where the locale
  template supports it without fragment concatenation. Bars, tracks,
  and label stars are `aria-hidden`; percent and count text inside
  the button are presentational duplicates of the name and marked
  so they are not announced twice.
- Callout is a paragraph with its action as a real button after the
  text; it is not an alert role, because it is standing data, not
  an interruption, and announcing it assertively on page load would
  be the audio equivalent of a popup.
- Aspect rows are text: label, numeral, count, with the scale
  `aria-hidden`; a screen reader hears "Quality: 4.6 out of 5, 812
  ratings", never a progressbar percentage that implies loading.
- Photo thumbs are buttons named per section 7.8; the strip header
  is a heading at one level below the panel heading.

### 12.3 Focus

Every interactive element (histogram rows, scope segments, callout
action, clear actions, photo thumbs and tile, input star targets)
shows the double ring on `:focus-visible`: 2px `--bz-focus-inner`
adjacent, 3px `--bz-focus-ring` outside, 5px footprint, geometry
from `focus-forced-colors.md`. Histogram rows are inset-ring
contexts (the row is full-width inside a padded panel): the ring
draws inside the row bounds so it never clips against the panel
edge, with the same two tokens. Input targets ring around the 44px
target, not the 28px glyph. Focus is never marigold, never removed
for mouse users who then tab, and survives every patch: pressing a
row, echoing a filter, and patching counts all preserve the focused
node's identity. Programmatic focus (error summary link to the
input group, clear action returning focus to the first target)
shows the ring via the foundation's programmatic-focus mechanism.

### 12.4 Announcements

One polite live region per component instance, outside any
`aria-busy` container, visually hidden, identity stable across
patches. Announced: filter applied or cleared with the showing
counts once the host echoes them; scope change completed with the
new scope sentence's short form; filter or scope failure; input
commit is not announced (the radio state and descriptive text are
the feedback, and announcing every star press is noise). Preview
announces nothing. Distribution patches from background refresh
announce nothing unless the host marks the refresh as user-initiated;
a rating that changes under a reader is data, not an alert.

### 12.5 Targets and text scaling

All targets meet the 44px floor at default settings and grow with
rem scaling; histogram rows, input targets, and segments are sized
in rem-based tokens so 200 percent text zoom keeps every label,
percent, and count visible with the panel stacking to one column.
Nothing in either component is hover-only: preview, tooltips, and
edge fades all have non-hover equivalents or carry no information.

## 13. Motion

### 13.1 Rules

Durations and easings are the foundation tokens; transform and
opacity only. Permitted motion, exhaustively:

- Descriptive word cross-fade on preview or commit:
  `--bz-duration-1` (120ms), opacity only, reserved height so no
  layout moves.
- Selected-row check disc fade-in on echo: 120ms opacity. The ring
  and fill change instantaneously; state must not appear to arrive
  gradually.
- Photo strip scroll: native scrolling with snap; programmatic
  scroll from the wide-container buttons uses smooth behaviour only
  when reduced motion is not preferred.
- Scope-switch pending spinner: the custom `spinner-arc` rotation
  per the loading foundation, only while pending.

### 13.2 Banned motion

Fill sweep or count-up on load or patch (displays false values
mid-animation); histogram bar grow animation (same reason, and a
bar that grows past its share then settles has lied twice); star
pop, scale, bounce, or stagger on commit or hover; callout slide-in;
skeleton shimmer inside the summary panel (skeleton geometry is
static blocks; shimmer belongs to card grids per the loading
foundation, and a shimmering average implies a number is forming).
The one sanctioned exception to transform/opacity-only in these
components is none: clip width and bar width are set, never
transitioned, so no exception is needed.

### 13.3 Reduced motion

Under `prefers-reduced-motion: reduce`, durations collapse to 0 via
the foundation token reset, the spinner becomes a static arc with
the pending text carrying the state, smooth scroll becomes instant,
and every end state is pixel-identical to the animated end state.
A System/Reduce host toggle, where present, drives the same token
collapse. No information is carried by motion at any setting.

## 14. Bangla, numerals, and RTL

### 14.1 Strings

Every user-facing string is a whole template with named placeholders
in the strings catalog: scope sentences, caution lines, callout,
excluded line, row names, descriptive words, no-reviews text, error
lines. No fragment concatenation, no plural logic outside
`Intl.PluralRules` selection among whole templates. Label attributes
override templates whole. Host content (aspect labels, heading,
photo alt) is escaped data, never markup.

### 14.2 Numerals

Language and numerals are decoupled (`numerals="latn" | "beng"`).
Defaults ratified with the typography foundation: Bengali digits
for prose counts and dates in Bangla UI, Latin digits for price,
OTP, phone, and order IDs. For these components: counts in prose
sentences follow the prose default; the average numeral, row
percents, row counts, and aspect numerals are tabular data and
follow the `numerals` setting as a set, so a histogram never mixes
digit systems between its percent and count cells. Lakh grouping
applies in both digit systems. The decimal separator is the locale
separator from the catalog template, and the average always shows
exactly one fractional digit in either system. Percent sign
placement is template-defined per locale. Every amount-like string
(count, percent, average) is bidi-isolated so surrounding Bangla or
RTL text cannot reorder its digits.

### 14.3 RTL

Logical properties throughout; no physical margin, padding, inset,
or text-align in either file. Fractional fill grows from
inline-start (section 5.1); histogram and aspect fills grow from
inline-start; the check slot, label, percent, and count cells mirror
as a grid. `star`, `star-fill`, `check`, `warning-triangle`,
`error-cross`, `image`, and `close` never flip. Input keyboard:
arrow keys move in visual direction (in RTL, ArrowLeft increases),
Home and End go to the first and last value in reading order, and
the radiogroup's roving tabindex follows the same mapping, per the
RTL foundation's direction-aware keyboard rule. The descriptive
text and clear action mirror with the group. Arabic-script
letter-spacing is disabled wherever a locale uses it; Bangla
tracking resets per the typography foundation.

### 14.4 Bangla layout reserves

Reserved heights are sized for Bangla line-height first: descriptive
text one Bangla line, scope sentence wraps freely with no fixed
height, caution and excluded lines wrap freely, aspect labels clamp
at two Bangla lines. Bangla disclosure text sets at `small` role,
not `caption`. Scope segment labels in Bangla are whole phrases and
wrap to a second row rather than truncate (section 6.4). A language
toggle reflows text inside the same boxes with no component
geometry change.

## 15. Dark mode and forced colours

Dark mode is token substitution only: same geometry, same layout,
same paint roles, dark values from `colour-dark-cvd.md`, elevation
by lightness tier (panel surface, track muted, selected primary-
soft). The marigold fill in dark is brighter and the star edge
keeps the silhouette on light media; the outline is retained in
dark for the same reason as light, because stars over buyer photos
or light thumbnails need their edge in both themes. Standalone
components resolve dark by theme attribute, then host tokens, then
OS preference, with no flash of light panel in a dark page: the
alias block's dark media query is in the first style block.

Forced colours (`forced-colors: active`), per the closed system-
colour vocabulary of `focus-forced-colors.md`:

| Element | Forced-colours paint |
|---|---|
| Filled star portion | `CanvasText` fill, `CanvasText` stroke |
| Empty star portion | No fill, `CanvasText` stroke |
| Fractional boundary | Clip unchanged; filled side solid, empty side outline, numeral carries the value |
| Histogram fill | `CanvasText` |
| Histogram track | `Canvas` with `CanvasText` hairline boundary |
| Selected row | `Highlight` outline emphasis width, check disc `Highlight` with `HighlightText` glyph, weight retained |
| Aspect fill / track | `CanvasText` / `Canvas` with `CanvasText` boundary; numeral carries the value |
| Callout | `Canvas` fill, `CanvasText` text and edge, icon `CanvasText`; words carry the meaning |
| Focus ring | `Highlight` outline per foundation geometry |
| Photo thumbs | Images unchanged; tile text `CanvasText` on `Canvas` with `CanvasText` boundary |

`forced-color-adjust: none` is banned in both components; no
swatch-allowlist entry is claimed, because no colour here is the
product being sold. Greyscale and CVD safety follow from the
redundant encoding law: silhouette plus numeral plus count, check
plus ring plus weight, words plus exact figures. The marigold /
warning proximity in CVD simulation is mitigated by shape and
context: stars sit beside numerals, the callout carries a triangle
and sentences, and the two never act as alternative states of one
control.

## 16. Conflicts and the side taken

- **C1. Star outline token name.** `colour-light.md` names it
  `--bz-star-stroke`; `colour-dark-cvd.md` names the dark token
  `--bz-star-edge`. Side taken: `--bz-star-stroke` in both themes,
  one name, dark value from the dark table. A component cannot alias
  two names for one role without drift. Seat 85 reconciliation owns
  the final registry; appliers use the light name and flag the dark
  table for rename.
- **C2. Focus inner token name.** Colour specs use
  `--bz-focus-inner`; some foundation and component specs use
  `--bz-focus-ring-inner`. Side taken: `--bz-focus-inner` (canonical
  colour source wins per the integration ruling). Seat 85 owns the
  sweep.
- **C3. Average cap versus exactness.** Capping 4.97 to "4.9" is a
  deliberate inexactness inside an exactness spec. Side taken: cap
  the numeral, never the fill, never the histogram, and always show
  the count, so the conservative numeral is checkable and the
  picture stays true. The alternative (printing 5.0 for a
  non-unanimous product) claims unanimity, the stronger falsehood.
- **C4. Minimum histogram sliver versus exact share.** A 4px minimum
  fill for a 0.2 percent row overstates its share visually. Side
  taken: keep the sliver, because a positive count rendered as zero
  width claims absence, and the percent text ("<1%") plus exact
  count correct the picture. The sliver is capped at 4px and never
  applies at zero count.
- **C5. Percent suppression below 10 versus completeness.** Side
  taken: suppress percents, keep every count and exact fill. False
  precision is the greater dishonesty at small n; nothing is hidden,
  only a derived ratio is withheld until it means something.
- **C6. Negative callout position.** Batch 8 reading order lists the
  histogram before the negative callout and also says the callout
  sits above the histogram. Side taken: above, in DOM and visually.
  A warning the reader reaches after studying the bars has been
  demoted by layout; the callout's purpose is to frame the bars.
- **C7. Summary nesting `bz-rating-stars` versus replicating the
  strip.** Nesting reuses code but couples the summary's audited
  average to a host-suppliable value attribute and complicates the
  single accessible unit. Side taken: replicate the section 5
  construction inside the summary from the derived exact average,
  with a shared test-vector suite preventing drift. Single-file
  zero-dependency law already replicates patterns; this is one more
  named replication, hashed like the others.
- **C8. Interactive semantics: native radio inputs versus buttons
  with radio roles.** Native inputs give form association free but
  fight the 44px star-target styling and preview paint across
  browsers. Side taken: buttons with radio roles plus explicit form
  association on the custom element, per the inputs foundation's
  custom-drawn-over-native pattern adapted to a group control. The
  APG keyboard contract is implemented and tested either way.
- **C9. Aspect rows as filters.** Making aspects tappable filters
  is attractive and unrequested; aspect denominators differ from
  the histogram's and filtering by them needs host semantics that
  do not exist yet. Side taken: non-interactive in v1, 32px rows,
  revisit only with a host filtering contract.
- **C10. Clear-action default.** Phase 1 says clear-to-zero exists;
  the API grammar says boolean attributes are presence-only with no
  data defaults, and a present-by-default boolean is a grammar
  violation. Side taken: clear is allowed unless `no-clear` is
  present, expressed as a mechanical presentational default, and
  `allow-clear` is not defined. Seat 85 may ratify or invert; the
  behaviour (clear exists for optional ratings) is not negotiable.
- **C11. Rating numeral digit system in Bangla UI.** Typography
  ratifies Bengali digits for prose counts and Latin for price-like
  data; the average numeral is neither prose nor price. Side taken:
  average, percents, and row counts move as one tabular set under
  the `numerals` setting (section 14.2), prose counts follow prose
  default. Mixed digit systems inside one histogram row would be
  the worst outcome; either consistent choice beats it.
- **C12. Compact star always filled.** Fill not encoding value
  breaks the silhouette law's spirit. Side taken: filled marker
  plus mandatory numeral, only below the five-star legibility
  floor, recorded here so no applier generalises it upward.
- **C13. Legacy `value` clamping and demo defaults.** The current
  component clamps out-of-range values and defaults missing value
  to 0, rendering five empty stars and "0.0". Side taken: both
  deleted under the no-data-defaults law; invalid is unavailable,
  absent-with-zero-count is no-reviews, and neither draws a strip.

## 17. Acceptance checks (measurable)

Data and arithmetic:

1. Distribution {5:796, 4:308, 3:90, 2:40, 1:50} renders total
   1,284, exact average 4.371..., numeral "4.4", clip width
   4*27 + 0.371*24 = 116.9 viewBox units (within 0.1), row percents
   62 / 24 / 7 / 3 / 4 summing to 100, fills at 62.0 / 24.0 / 7.0 /
   3.1 / 3.9 percent of track width (within 1px at a 200px track),
   and no fill stretched to full width.
2. Distribution {5:999, 4:1, 3:0, 2:0, 1:0} renders numeral "4.9",
   fill from exact 4.999, 4-star row percent "<1%" with count 1 and
   a 4px sliver at any track width, 5-star row ">99%". The same
   distribution with the single 4 moved to 5 renders "5.0".
3. Distribution {5:0, 4:0, 3:0, 2:0, 1:999} plus one 2 renders
   numeral "1.1", never "1.0"; unanimous 1-star renders "1.0".
4. Largest-remainder tie: counts producing equal remainders
   allocate by larger count, then higher star row, deterministically
   across 100 repeated renders; percents sum to 100 in every
   vector of the shared suite.
5. Totals 0, 1, 9, 10, 49, 50 render respectively: zero state,
   percents suppressed with caution, percents suppressed with
   caution, percents with caution, percents with caution, percents
   without caution. Zero with excluded {ordered: 40} renders the
   zero-verified state with the exact excluded line and no average.
6. Negative trigger boundary: share 25.0 percent with total 20 and
   negative count 5 renders the callout; total 19, or negative
   count 4, or share 24.9 percent renders none. Bimodal prefix
   renders exactly when five-star share is at least 40 percent and
   the trigger fires. No positive callout exists at any input
   (grep the file and the component for the template; absence is
   the pass).
7. Invalid inputs render unavailable with zero numerals in the
   panel: negative count, fractional count, missing excluded field,
   missing star key, aspect without count (aspect block omitted,
   histogram intact), photo count below thumbs supplied (strip
   omitted, histogram intact).

Honesty surfaces:

8. Every scope value renders its section 7.3 sentence verbatim from
   the catalog, and pooled scopes repeat the qualifier in the
   average count line. Screenshot test: the average block alone,
   cropped, still names its pooling.
9. Filtering rows 5+4 leaves average, histogram widths, percents,
   and counts byte-identical in the DOM; only pressed states and
   the status line change. Denominator invariant under every filter
   combination of the 32 subsets.
10. Excluded line shows exact counts per non-zero category and
    omits zero categories; all-zero excluded with no completeness
    assertion shows no line.
11. No compacted count anywhere: a total of 128400 renders grouped
    in full in scope sentence, average block, row counts, and
    accessible names (string match, both digit systems).

Geometry and interaction:

12. Strip geometry: default strip measures 88px, detail 108px,
    compact 14px plus numeral; input targets measure at least
    44x44px with 8px separation, row total 252px at default
    settings; histogram rows at least 44px block size at 320px,
    390px, 768px, and 1440px containers, track at least 96px at
    every size, percent and count cells never truncated.
13. Fractional boundary: values 0.5, 2.25, 4.37, 4.99 place the
    clip edge within 1px of the section 5.1 formula at default and
    detail sizes, LTR and RTL mirrored.
14. Input keyboard: one tab stop; arrows move and commit per APG
    with RTL direction mapping; Home/End reach 1 and 5; preview on
    focus emits no event; commit emits exactly one
    `bz-rating-change` with correct previousValue; clear emits
    value 0 and focuses the first target; host non-echo reverts
    paint and checked state.
15. Focus ring visible on every interactive element in light, dark,
    and forced-colours screenshots; ring geometry 2px inner plus
    3px outer; focus node identity preserved across filter echo,
    scope echo, and distribution patch.
16. No layout shift: preview word change, selected-row toggle,
    caution-line presence, and language toggle EN/BN each move no
    element outside the component by more than 0px in the showcase
    harness; summary first paint contains final fill widths (no
    animation frames between 0 and final width).

Colour, theme, and motion:

17. Token audit: `--bz-accent` occurs only in star-fill and
    histogram-fill declarations across the library; no hex literal
    outside the alias blocks of these components; no text element
    sits on `--bz-accent`; star outline token present at every size
    in both themes.
18. Contrast pairs from the canonical matrices pass in CI for
    star-stroke on surface/bg/muted/raised (light) and star edge on
    surface/overlay (dark), border-strong empty-star stroke, and
    all text pairs used here; marigold fill is asserted as
    decoration with numeral present, not as a passing pair.
19. Forced-colours screenshot set matches the section 15 table;
    `forced-color-adjust` absent from both files (grep).
20. Reduced motion: all transitions compute to 0 duration, spinner
    static with pending text, end states pixel-identical to
    motion-enabled end states; no fill-width or bar-width transition
    exists in either file at any setting (grep for transition on
    width, clip, or inline-size).
21. Zero emoji in both component files and this spec (codepoint
    grep); every glyph resolves to a section 2.3 key; `star` and
    `star-fill` path data byte-identical to the canonical manifest
    entries (hash check).

Localisation:

22. Bangla render at 320px: scope sentence, caution, callout, and
    excluded line fully visible without truncation; disclosure text
    at `small` role or larger; numerals consistent within the
    histogram under both `numerals` settings; lakh grouping correct
    for 1,284 and 1,28,400 in both digit systems.
23. RTL render: fill grows from the right, histogram cells mirror,
    star glyphs unflipped, ArrowLeft increases the input value,
    counts and percents bidi-isolated and digit-order stable.

Performance and structure:

24. Each component file within its Phase 1 gzip budget tier
    (rating-stars in the smallest tier, review-summary in the
    largest), one delegated listener each, render-once patch-in-
    place verified by node-identity assertions across the state
    matrix, no viewport width query in either file (grep), no
    physical margin/padding/inset property (grep with the
    foundation allowlist).

## 18. Open items for later seats

- Seat 85: token registry reconciliation for C1, C2, C10; confirm
  the marigold validator rule names these two files as the only
  `--bz-accent` consumers.
- Review-card seat: verification chip wording must match section
  7.2 tier labels exactly; incentivised and affiliated labels are
  defined there and counted here.
- Filter-panel seat: the filter panel's minimum-rating facet and
  this histogram are different controls with different semantics;
  shared star construction, separate language (section 7.9).
- Showcase seat: state presets for every section 9 state, the
  section 17 vectors as live presets, EN/BN and numerals and RTL
  toggles exercised on this panel specifically, fictional-data
  disclosure on every demo distribution.
- Audit seat 97: confirm the aspect cap assertion (section 7.4)
  and the bimodal thresholds (section 7.6) against any later
  research; both are judgement calls recorded here, not derived
  facts.
