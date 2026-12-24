# bz-compare-tray + bz-compare-table — design specification

Seat 71, Phase 2. Proposed components (not in the shipped 32).
Design spec only; no product code in this file.

Sources, in precedence order: `research-integration.md` Comparison
directive (batch 7) and cross-cutting batches 1, 5, 6, 7;
`design-integration.md` batches 1-5 rulings; sibling
`component-mobile-bottom-nav.md` section 9 (one-sticky-bar claim
protocol, clearance tokens, badge grammar) and
`component-product-card.md` (card action budget, price/stock honesty).
Where this spec and a foundation spec disagree on a token name, the
canonical colour tables win and the disagreement is logged in
section 16.

## 1. What this is, and what it refuses to be

Two components, one composition:

- `bz-compare-tray` — the sticky collection surface. Holds 0-4
  selected items, shows count and thumbnails, offers remove, clear,
  minimise, and the open-compare action. It owns no comparison logic.
- `bz-compare-table` — the comparison surface. One real `<table>`,
  attribute rows, one column per item, in two modes: `offers` (same
  product, different sellers — designed first, the primary mode) and
  `specs` (different products, host-normalised attributes).

Composition: the host owns selection state and URL state. The tray
emits intents; the host answers by setting `items`. Opening compare
is host navigation (route, sheet, or page) — the table is in-flow
content, never a modal the tray spawns. A Patterns recipe (host
composition doc) wires card compare-toggle -> tray -> table route;
that recipe is documentation, not a third component.

Refusals, structural not editorial:

1. **No winner scoring.** No composite score, no "best overall", no
   column crown, no ranking, no recommended badge, no sort-by-score.
   The only comparative marks are factual single-row extremum chips
   (section 7), each naming the row fact it states.
2. **No silent data repair.** Missing, pending, stale, and
   not-applicable values render as labelled states (section 6),
   never as blank, zero, dash-only, or a neighbouring column's value.
3. **No silent eviction.** At the 4-item limit a fifth add is
   rejected with an announced reason and a replace path; the oldest
   item is never dropped to make room.
4. **No invented totals.** A landed total renders only when every
   component of it is exact (section 5.2). Pending delivery is never
   Free and never 0.
5. **No demo defaults.** Absent `items` renders the empty state;
   absent prices render unavailable; no sample product, seller,
   rating, or attribute is baked in.
6. **No paid ordering.** Sponsored offers are labelled and never
   silently first; column order is host order, and the component
   never reorders columns for any reason (section 5.4).

## 2. Limits and the category guard

| Rule | Value |
|---|---|
| Minimum to compare | 2 items; below 2 the open action is disabled with reason |
| Maximum | 4 items, hard cap, both modes, all viewports |
| Fifth add | Rejected; tray announces; host may offer replace picker (slot, section 10.4) |
| Category guard | Host-declared `category-id` per item; mismatched add rejected with announced reason |
| Offers mode identity | All items share one `product-id`; differing product ids in offers mode render the error state |
| Specs mode identity | Distinct `product-id` per column; duplicates render the error state |

- The cap is 4 because a fifth column at 360px leaves under 56px per
  column after the 112px attribute column — below readable measure
  for money. Desktop could fit more; the cap does not fork by
  viewport, because a selection made on desktop must survive resize
  and device switch without eviction.
- `items` longer than 4 is a host contract violation: render the
  first 4 columns, plus a visible overflow notice naming the exact
  count withheld ("2 more items not shown — compare holds at most
  4"), and fail validation. Never truncate silently.
- The category guard is host data, not component inference: the
  component compares `category-id` strings for equality and knows
  nothing about category taxonomy. Absent `category-id` on any item
  disables the guard for that set (guard unknown is not guard
  passed — no copy claims compatibility).
- Rejection is an event plus an announcement, never a shake, never a
  toast-only message (section 11.3).

## 3. Tray anatomy and geometry

### 3.1 Mobile (container/viewport below 768px): bottom bar

The tray replaces the mobile bottom nav while visible, at the nav's
exact geometry so clearance tokens do not change (bottom-nav
section 9.2: "the compare tray and this bar share the 64px
geometry").

| Part | Measurement |
|---|---|
| Bar block size | 64px content + `env(safe-area-inset-bottom, 0px)` |
| Bar inline padding | `--bz-space-4` (12px) each side |
| Background | `--bz-surface-raised`, 1px `--bz-border` block-start hairline, `--bz-shadow-sticky-top`, radius 0 |
| Thumbnail | 40x40px, `--bz-radius-sm` (8px), 1px `--bz-border` inset ring |
| Thumbnail gap | `--bz-space-2` (4px); cluster max inline size 4 x 40 + 3 x 4 = 172px |
| Remove control on thumbnail | 44x44px hit area centred on a 20px disc at the thumbnail's top inline-end corner, offset -6px block, -6px inline-end; disc `--bz-surface-raised`, 1px `--bz-border-strong`, icon key `close` at 14px |
| Empty slot | 40x40px dashed 1.5px `--bz-border-strong` outline, `--bz-radius-sm`, icon key `plus` at 16px in `--bz-text-muted`, non-interactive (it is a capacity cue, not a button) |
| Count label | "2 of 4" pattern from strings catalog; 13px/600, `--bz-text`, tabular numerals, single line |
| Open action | Primary button, min-block-size 48px, min-inline-size 112px, radius `--bz-radius-md` (12px), icon key `compare` at 18px + text label, never icon-only |
| Minimise control | 44x44px ghost icon button, icon key `chevron-down` at 20px |
| Clear control | Text button, min-block-size 44px, label from catalog; hidden below 360px into the minimised menu state (section 3.4) — never icon-only |

Layout, inline-start to inline-end: thumbnail cluster (items then
empty slots), count label stacked over a one-line hint ("Add 1 more
to compare" below minimum; absent at 2+), spacer, clear, minimise,
open action. At 320px: 12 + 172 + 4 + count (min 44) + clear hidden
+ 44 minimise + 112 open + 12 = 400px overflows; therefore below
400px the count label moves into the open action's accessible name
and the hint line drops, and the thumbnail cluster shrinks to 32px
thumbs (4 x 32 + 3 x 4 = 140px). 320px budget: 12 + 140 + 44 + 112
+ 12 = 320px exactly, gap absorbed by spacer minimum 0. The open
action label never truncates; if the host label still overflows at
200% text scale, the bar grows in block size (min-block-size 64px,
never fixed height) and the shell clearance token follows the
measured height.

Landscape phones (height below 480px): bar content 52px, thumbnails
32px, open action min-block-size 44px — mirroring bottom-nav
landscape geometry so the claim swap stays height-neutral.

### 3.2 Desktop (768px and above): floating tray

| Part | Measurement |
|---|---|
| Position | Fixed, inset-block-end 16px, centred, max-inline-size 880px, inline margin at least 16px |
| Block size | 72px content, padding `--bz-space-4` (12px) block, `--bz-space-5` (16px) inline |
| Surface | `--bz-surface-raised`, 1px `--bz-border`, `--bz-radius-lg` (16px), `--bz-shadow-3` |
| Thumbnail | 48x48px, `--bz-radius-sm`; item name beside thumbnail, max 2 lines, 13px/500, max-inline-size 120px, grapheme-safe ellipsis with `title` |
| Empty slot | 48x48px dashed outline as mobile, with "Add item" caption 12px under it only when the slot is the first empty one |
| Open action | Primary, min-block-size 48px, min-inline-size 144px |
| Clear / minimise | As mobile; clear always visible |

Desktop has no bottom nav to replace, so the tray floats; it still
participates in the claim protocol (section 4) against buy and
place-order bars, because two floating bars stacked is the same
failure as two fixed bars.

### 3.3 Minimised state

- Minimised: a single pill, block size 48px mobile / 48px desktop,
  inline size fit-content max 240px, `--bz-radius-pill`,
  `--bz-surface-raised`, 1px `--bz-border`, `--bz-shadow-3`,
  inset-block-end 12px + safe-area (mobile) / 16px (desktop),
  inset-inline-end 12px / 16px. Contents: icon key `compare` 20px,
  count text ("Compare · 3"), expand chevron icon key `chevron-up`
  16px. Whole pill is one 48px button.
- Minimised tray does **not** hold the sticky claim: the bottom nav
  returns beneath it, and the pill floats above the nav with 12px
  clearance (`--bz-bottom-bar-h` + 12px). This is the one sanctioned
  two-layer bottom arrangement, because the pill is not a bar: it
  claims no full-width edge and blocks no nav target. See conflict
  C2.
- Minimise/expand is host-controlled (`minimised` boolean); the
  component emits the intent and renders what the host sets.
  Minimising never clears selection. Expanding restores the exact
  prior bar; focus moves to the expand control's counterpart
  (minimise button) only if focus was on the pill.

### 3.4 Tray states

| State | Rendering |
|---|---|
| Empty (0 items, or `items` absent/`[]`) | Renders nothing; no bar, no claim, clearance 0. Empty array honoured as data |
| 1 item | Bar visible, open action `aria-disabled` with reason in name ("Add 1 more item to compare"), hint line visible, empty slots shown |
| 2-4 items | Open action enabled; at 4, empty slots gone, hint replaced by "Compare full" catalog string |
| At limit, add attempted | No visual change to items; polite announcement + host replace slot may open (section 10.4) |
| Category mismatch attempted | As at-limit, with category reason string naming both categories if host supplied labels |
| Item stale/unavailable | Thumbnail at 55% opacity, 20px status disc icon key `warning-triangle` bottom inline-start, name gains stale suffix in accessible name; item stays removable, stays counted, table column shows reason (section 6.4) |
| Loading (`loading`, items absent) | Bar geometry with 4 skeleton thumbs 40x40 `--bz-surface-inset`, skeleton open-action block 112x48; `aria-busy="true"`; no labels, no counts claimed |
| Loading with items | Items render normally; busy only on the open action (pending discipline: label and width preserved) |
| Error (`error` + `error-label`) | With items: items win, error ignored visually. Without items: renders nothing (a tray with no items and an error is a host surface problem, not chrome); validation flags missing pair |
| Disabled (`disabled`) | Whole bar visible, controls `aria-disabled`, reason from `disabled-label` in bar accessible description; thumbnails readable; never opacity-dimmed |
| Suppressed (claim lost) | `visibility: hidden`, inert, out of tab order and accessibility tree; selection retained; returns when claim releases |
| Keyboard open (mobile) | Shell sets `keyboard-open`; bar hides instantly, clearance stays reserved, as bottom-nav section 9.3 |

Remove is undoable: removal emits the intent; the host confirms by
updating `items`. The undo affordance is host composition (toast
with undo, 8-10s, per toast spec) — the tray itself never holds a
ghost item. If the host does not update `items`, nothing changes:
controlled means controlled.

## 4. Sticky claim protocol (tray side)

Priority, highest first, per bottom-nav section 9.1: place-order
bar, buy bar, **compare tray**, bottom nav. Exactly one claimant
visible at the bottom edge.

- The registry is shell-owned. The tray's contract: accept
  `suppressed` boolean, reflect `data-state="suppressed"`, and while
  suppressed be `visibility: hidden`, inert, removed from tab order
  and accessibility tree. It never decides on its own that a buy bar
  exists, and never suppresses the nav itself — the shell reads tray
  visibility and sets `suppressed` on the nav.
- The tray claims only while expanded and non-empty. Minimised
  (section 3.3), empty, loading-without-items, and error-without-
  items states hold no claim. A 1-item tray **does** claim: the user
  is mid-task and the open action's reason must stay reachable.
- Swap is an instant cut (`--bz-duration-0`) in both directions, full
  and reduced motion alike. No slide-in announcing new content; the
  first appearance of the tray on first add is also a cut, paired
  with the polite announcement (section 11.3), never focus theft.
- Focus: adding an item never moves focus to the tray. If focus is
  inside the tray when a higher claim suppresses it, the shell moves
  focus per bottom-nav section 9.1 (equivalent control or page
  heading; never `body`). On release, focus returns only if still
  where the claim put it.
- Clearance: while the tray claims on mobile,
  `--bz-sticky-bar-h` = `calc(64px + env(safe-area-inset-bottom,
  0px))` (52px landscape) — identical to the nav value, so content
  does not jump on swap. Desktop floating tray: shell sets
  `--bz-sticky-bar-h` to 88px (72 + 16 inset) while claimed, 0 when
  minimised or absent; minimised pill adds no clearance (it overlays
  content margin, and the shell recipe's 32px content padding keeps
  the last row reachable — pill max block 48px at inline-end corner
  may cover a corner control, so hosts must not place primary
  actions in the bottom inline-end 256x72px zone while a minimised
  tray exists; Patterns recipe states this).
- Toast offset clears the claimed bar:
  `inset-block-end: calc(var(--bz-sticky-bar-h) + 16px)`, shell and
  toast owned. Undo-remove toasts therefore never cover the tray's
  open action.
- Overlays sit above the tray and inert it via the overlay stack.
  The tray is never above a scrim.

## 5. Table anatomy

### 5.1 Structure and geometry

One `<table>` in one scroll container. No per-column cards, no
duplicated mobile DOM: mobile is the same table, horizontally
scrolled, attribute column sticky.

| Part | Measurement |
|---|---|
| Scroll container | `overflow-x: auto`, `overscroll-behavior-x: contain`, scroll-padding-inline-start = attribute column width + 8px |
| Attribute column | 112px mobile (below 640px container), 160px at 640-1023, 200px at 1024+; sticky inset-inline-start 0, `--bz-surface-muted` background, z-index 2 |
| Item column | min-inline-size 148px mobile, 180px at 640+, 220px at 1024+; max-inline-size 280px; equal widths via `table-layout: fixed` with first column fixed |
| Header row | Sticky inset-block-start 0 within page scroll (host sets `--bz-compare-sticky-top`, default 0; shell passes header height), `--bz-surface-raised`, z-index 3; corner cell z-index 4 |
| Header cell content | Media 1:1, max block 160px desktop / 96px mobile, `--bz-radius-md`; title 15px/600 max 3 lines; seller or brand line 13px `--bz-text-muted`; remove button 44x44 top inline-end; per-column primary action (offers: buy/add; specs: view) 44px min-block, full column width |
| Row block padding | `--bz-space-4` (12px) block, `--bz-space-4` inline; attribute label cell 13px/600 `--bz-text`, value cells 14px/400 `--bz-text` |
| Row separator | 1px `--bz-border` block-end on every row; group header row `--bz-surface-muted`, 13px/700, letter-spacing 0.02em Latin only, padding block `--bz-space-3` (8px) |
| Zebra | None. Row identity comes from the sticky label column and separators; zebra plus difference-highlight would be two competing row signals |
| Difference highlight | Section 7.2 |
| Caption | Visible caption above table: mode title + item count + scope sentence (section 5.3), 16px/700 title, 13px scope |

Column count check at 360px viewport, 2 items: 112 + 148 + 148 =
408px, scrolls 48px. That is accepted: shrinking item columns below
148px breaks money measure ("Total ৳1,25,000" at 16px tabular needs
about 128px plus padding). At 4 items mobile the scroll is long;
the sticky attribute column plus sticky header keep orientation,
and a scroll-progress affordance (edge fade 24px inline-end,
`--bz-surface` to transparent, pointer-events none) signals more
columns. Edge fade hides at scroll end (sentinel-based, as rails).

### 5.2 Offers mode rows (designed first)

Fixed row order; host may omit a row only by omitting the data for
every column (row absent) — a row present for one seller and absent
for another renders the missing state, not a dropped row.

1. **Total landed cost (hero row).** 18px/700 tabular, `--bz-text`
   (price is always text colour). Renders only when item price,
   delivery charge, and any mandatory fee are all exact integers.
   Otherwise: "Total not yet known" catalog string at 15px/600 plus
   the known partial labelled exactly ("Item price ৳X; delivery
   pending"). Never a partial sum labelled Total.
2. Item price (integer poisha formatted, section 9).
3. Delivery charge: exact amount, or Free **with reason** ("Free —
   seller promotion" host string), or pending, or range with both
   ends. Absent is pending, never Free.
4. Pay now / due on delivery split: advance amount and due amount,
   each exact or pending; COD availability as explicit yes/no/not
   stated. Due-on-delivery is the emphasised figure when COD exists.
5. Delivery estimate: absolute date range in Asia/Dhaka, zone label,
   cutoff if host-supplied; no relative-only "2-3 days" without
   dates when order date is known to host.
6. Stock: exact count or fulfilment mode words (in stock count,
   preorder with ship date, out of stock); freshness qualifier when
   stale per stock ceilings.
7. Seller metrics, five structured rows, never a composite:
   response rate with median speed; dispatch on time; seller-
   attributed cancellation; disputes (180-day cohort); tenure with
   active months. Each carries sample size or the new-seller neutral
   state; fraction before percent at small n; never 100% or 0% at
   small n (seller-metrics directive). A metric the host cannot
   supply renders "Not stated", not a blank and not a platform
   average.
8. Returns: guarantor + window + condition + cost bearer + remedy,
   or "Returns not stated by this seller". Restrictive terms at
   equal prominence.
9. Warranty: same claim structure, separate row, never merged with
   returns; or "Warranty not stated".
10. Condition / variant identity row when offers differ in variant:
    the exact variant each offer sells, so a cheaper offer for a
    smaller pack is visible as a different thing, with unit price
    where pack sizes differ.

Per-column action row (in header cell): buy/add primary 44px, plus
seller-chat secondary where host offers it. Out-of-stock column:
action becomes notify or disabled-with-reason; column stays fully
readable — an unavailable offer is still comparison information.

### 5.3 Specs mode rows

- Host supplies attribute groups; component converts nothing. Rows
  render in host group order; group header rows span all columns.
- Each value carries host-normalised display string plus structured
  fields for comparison logic: numeric value + unit, or enum, or
  boolean, or text. Rows without structured fields render text and
  take no part in highlight/extremum logic.
- Provenance label per row or per value where host supplies it
  ("Manufacturer spec", "Seller stated", "Marketplace measured") at
  12px `--bz-text-muted` under the value. Unlabelled provenance
  renders nothing — silence, not an implied authority.
- Caption scope sentence names what is compared and the count
  ("Comparing 3 phones across 24 attributes"); offers caption names
  product and seller count ("3 sellers for [product]").

### 5.4 Ordering and sponsorship

- Column order is host order, stable across re-renders; patch in
  place keyed by item id, never re-sort on data refresh.
- Sponsored offer: chip in header cell, body-first placement above
  title, icon key `info` 14px + "Sponsored" catalog string,
  `--bz-primary-soft` fill, `--bz-primary-text` text (info has no
  hue of its own). Sponsored is never silently first: if host order
  puts a sponsored column first, the caption scope sentence must
  carry the disclosure ("Includes a sponsored offer, shown first");
  the component renders that sentence from structured data, hosts
  cannot suppress it. In specs mode sponsored columns are banned —
  a paid product column in a spec table is an ad wearing a table;
  validation rejects `sponsored: true` in specs mode.

## 6. Attribute honesty: the value-state system

Every cell is exactly one state. The states are visually and
verbally distinct; none renders as another.

| State | Meaning | Rendering |
|---|---|---|
| `present` | Host supplied a value | Value text; unit where applicable |
| `explicit-no` | Feature genuinely absent ("No headphone jack", COD not offered) | Icon key `close` 14px + catalog "No" phrasing with the feature named where space allows; `--bz-text`, full contrast — a fact, not a gap |
| `explicit-yes` | Feature present, boolean | Icon key `check` 14px + "Yes"; never check alone |
| `not-applicable` | Attribute does not apply to this item kind (SIM slots on a Wi-Fi tablet) | Catalog "Not applicable", `--bz-text-muted`, icon key `minus` 14px |
| `missing` | Applicable, but host has no data ("not listed") | Catalog "Not listed", `--bz-text-muted`, dashed underline 1px `--bz-border-strong` offset 3px; the dash means missing thing, per empty-state grammar |
| `pending` | Value being fetched/resolved (delivery charge, stock check) | Catalog "Checking…" pattern without ellipsis glyph dependence: "Checking" + spinner arc 14px (custom SVG, motion spec); cell `aria-busy` on the cell only |
| `stale` | Value present but past freshness ceiling | Value + qualifier line 12px `--bz-warning-text` with icon key `clock` 14px ("Price checked 3 hours ago" host template with absolute time) |
| `unavailable` | Item itself delisted/out of scope | Whole column treatment section 6.4; cells render the reason once in header, rows render `not-applicable` styling with reason in accessible name — never repeated error text per cell |
| `unit-mismatch` | Row values in incompatible units host failed to normalise | Values render as supplied; row excluded from highlight/extremum; row label gains info affordance with catalog explanation |

Rules:

1. Missing is not no, and not-applicable is not missing. Collapsing
   any pair is a correctness bug: "Not listed" invites asking the
   seller; "No" closes the question; "Not applicable" closes a
   different question. Fixtures test all three side by side.
2. Never blank, never bare dash, never 0, never "N/A" abbreviation
   alone (screen readers and Bangla readers both deserve the words).
3. A row where every column is `missing` or `not-applicable`
   collapses to a single summary line under the group ("6 attributes
   not listed for any item" with disclosure to expand) — honesty
   without 6 rows of noise. The count is exact and the disclosure is
   a real button, 44px.
4. Boolean rows use explicit-yes/explicit-no only; a boolean host
   value of `null` is `missing`, never coerced to no.

### 6.4 Stale and unavailable columns

Stale items stay visible with reason (Phase 1 directive). Delisted
column: header media 55% opacity, title readable, status line with
icon key `warning-triangle` + reason ("No longer sold by this
seller"), action replaced by remove + host recovery slot (other
sellers / similar). Price cells in a delisted column render
`missing`-style "Not listed" — a delisted price is not a current
price and must not win an extremum chip.

## 7. Difference highlight, hide-identical, extremum chips

Two separate switches, both host-controlled booleans, both off by
default (presentational default, permitted). Switches are real
switch controls, 44px targets, labelled in catalog strings, placed
in a toolbar row above the table with the caption; on mobile the
toolbar wraps to two rows, switches never shrink below 44px.

### 7.1 Hide identical

- Hides rows where all present values are equal **and** no column is
  missing/pending/stale. A row with three equal values and one
  missing is not identical — hiding it would hide the gap.
- Hidden count announced and shown ("8 identical rows hidden") with
  the switch as the way back; rows leave the accessibility tree
  (`hidden`), focus inside a hiding row moves to the switch.
- Group headers with all rows hidden hide too; the collapsed
  all-missing summary (section 6 rule 3) is unaffected.

### 7.2 Highlight differences

- Differing rows get: attribute label cell gains a 3px inline-start
  bar `--bz-primary` plus weight 700; value cells gain
  `--bz-primary-soft` wash. Difference is never colour-only: the bar
  plus label weight plus, for screen readers, the row header name
  gains the catalog suffix "(differs)".
- Identical rows under highlight stay plain; missing-containing rows
  count as differing only if present values differ — a gap alone is
  not a difference claim, it is already labelled in the cell.

### 7.3 Extremum chips (the only comparative mark)

- One chip per row maximum per extremum direction, on the cell(s)
  holding the factual extreme: "Lowest total", "Fastest delivery",
  "Largest battery" — catalog templates naming row + direction.
  Chip: 20px block, padding-inline 8px, `--bz-radius-pill`,
  `--bz-success-tint` fill, `--bz-success-text` text 12px/600, icon
  key `check` 14px. No trophy, no crown, no star.
- Suppression, all mandatory: chip suppressed for the row if any
  column is missing, pending, stale, unavailable, or
  unit-mismatched; if values tie across all columns; if the row is
  boolean/text; if direction-of-better is not host-declared per row
  (`better: "lower" | "higher" | "none"` — absent means none, the
  component never guesses that bigger is better).
- Ties among a subset: each tied cell gets the chip with "Tied"
  prefix template ("Tied: lowest total"). A tie is a fact; hiding
  it would manufacture a winner.
- Chips never aggregate: no column count of chips, no "wins 5 of 8
  rows" summary anywhere, including accessible names and caption.
  Validator greps fixtures for win-count copy.
- Offers hero row: "Lowest total" chip only when every column total
  is exact; one pending delivery suppresses it for all — the
  cheapest-known is not the cheapest.

## 8. Table states

| State | Rendering |
|---|---|
| 0 items | Empty state composition: host places `bz-empty-state` kind `generic` reason `first-run`/`cleared`; table renders nothing (no empty table shell, no fake columns) |
| 1 item | Table renders the single column with caption stating one item and the add-more path; extremum/highlight logic inert; this is a valid deep-link landing, not an error |
| 2-4 items | Full table |
| 5+ items | First 4 + overflow notice (section 2) |
| Loading, no items | Skeleton table: attribute column + 2 column skeletons at exact geometry, header media 1:1 blocks, row bars; `aria-busy` on container, status text outside; delay 300-400ms before skeleton per loading contract |
| Loading, items present | Table stays; per-cell pending only where data is pending; no whole-table dim |
| Error, no items | Error summary pattern: message, effect, next action, reference; retry host action; never an empty table pretending to be data |
| Error, items present | Items render; stale banner above caption with updated-at; error never blanks a working comparison |
| All rows identical (specs) | Table renders; caption scope gains "All listed attributes match" only if zero missing rows too; otherwise no match claim |
| Disabled | Table readable; actions `aria-disabled` with reason; switches operable (reading aids are not commerce actions) |

Render once, patch in place: item add/remove patches columns keyed
by id; value refresh patches cell text nodes; focus, scroll
position of the container, and switch states survive every patch.
Column removal while focus is inside it: focus moves to the same
row's next column cell action, else previous, else caption heading
(tabindex -1). Never `body`.

## 9. Money, numbers, dates

- All money integer poisha in data and events; formatting lakh
  grouping (en-IN/bn-BD, never en-BD), taka symbol prefix no space
  in a dedicated span, whole taka no decimals else two, tabular
  numerals, bidi-isolated. Column decimal consistency: if any value
  in a money row has poisha decimals, all values in that row show
  two decimals.
- Accessible name spells taka ("1,25,000 taka") via catalog template;
  visual symbol never carries the meaning alone.
- Reference price in offers: only with `reference-kind`; only
  `lowest-30d` earns percent/save claims, floored, chip rules per
  price-tag; unlabelled reference does not render. One sale-coloured
  element per column maximum.
- Percents in seller metrics: integer, adversarial rounding, sample
  size adjacent. Counts exact, never compacted (no "1.2k orders").
- Dates: ISO instants or plain dates in data, rendered Asia/Dhaka,
  absolute. Delivery range both ends shown.
- Numerals: Latin for price/IDs, Bengali for prose counts/dates per
  host numerals setting (typography ruling); count label "2 of 4"
  follows prose setting, money never does.

## 10. API

Grammar per Phase 1 API audit: closed types, one parser per type,
invalid renders empty/unavailable never a default choice, identity
always entity-id echoed in events, state attributes
`disabled`/`loading`/`error`, camelCase property per attribute,
pre-upgrade property capture, controlled state, named slots only,
private internals, no data defaults, one breaking release, no alias
shims. Neither component is form-associated.

### 10.1 `bz-compare-tray` attributes/properties

| Attribute | Property | Type | Default | Meaning |
|---|---|---|---|---|
| `items` | `items` | JSON array, schema 10.3 | absent = empty | Selected items; property preferred |
| `mode` | `mode` | enum `offers`/`specs` | none; required with items | Invalid value renders empty + validation error |
| `minimised` | `minimised` | boolean presence | absent = expanded | Host-controlled |
| `suppressed` | `suppressed` | boolean presence | absent | Higher sticky claim owns bottom edge |
| `keyboard-open` | `keyboardOpen` | boolean presence | absent | Shell signal, mobile fixed only |
| `disabled` / `disabled-label` | same camelCase | boolean / string | absent | Section 3.4 |
| `loading` | `loading` | boolean presence | absent | Section 3.4 |
| `error` / `error-label` | same | string code / string | absent | Pair required together |
| `label` | `label` | string | none; required when bar renders | Landmark name, host copy |
| `strings` | `strings` | object property only | built-in English catalog | Whole-template overrides, section 12 |
| `theme` | `theme` | enum per theme contract | inherit | Precedence: attribute, host tokens, OS |
| `motion` | `motion` | enum `auto`/`reduce` | `auto` | No `full`; OS reduce never countermanded |

Boolean presence-only: `minimised="false"` is still minimised;
validator flags the fixture.

### 10.2 `bz-compare-table` attributes/properties

| Attribute | Property | Type | Default | Meaning |
|---|---|---|---|---|
| `items` | `items` | JSON array, schema 10.3 | absent = empty | Columns in host order |
| `mode` | `mode` | enum `offers`/`specs` | none; required with items | Section 5 |
| `rows` | `rows` | JSON array, schema 10.3 | absent = mode default row set from item data | Specs groups / offers row visibility |
| `highlight-differences` | `highlightDifferences` | boolean presence | absent = off | Host-controlled switch state |
| `hide-identical` | `hideIdentical` | boolean presence | absent = off | Host-controlled switch state |
| `sticky-top` | `stickyTop` | int px 0-160 | 0 | Header offset; invalid renders 0 + validation error (mechanical default, permitted) |
| `disabled`/`loading`/`error`/`error-label` | camelCase | as tray | absent | Section 8 |
| `label` | `label` | string | none; required with items | Table accessible name base |
| `strings`/`theme`/`motion` | as tray | | | |

### 10.3 Item and row schemas (structured data)

Item: `id` (stable unlocalised string, required), `productId`,
`sellerId` (offers), `categoryId`, `title` (host string, escaped),
`href` (allowlisted schemes only), `image` {`src`, `alt`,
`illustrationKey` prod- family, `source`}, `sponsored` boolean
(offers only), `status` enum `available`/`stale`/`unavailable` with
`statusLabel` and `checkedAt` instant, `action` {`kind`
`buy`/`add`/`notify`/`view`/`none`, `label`, `disabledReason`},
offers payload {`pricePoisha` int, `referencePoisha` int +
`referenceKind`, `delivery` {`state`
`exact`/`free`/`pending`/`range`, `amountPoisha`, `rangePoisha`
[lo,hi], `freeReason`, `zoneLabel`, `etaStart`, `etaEnd`,
`cutoffAt`}, `cod` {`state` `yes`/`no`/`not-stated`,
`advancePoisha`, `duePoisha`}, `stock` {...stock axes},
`sellerMetrics` {five structured metrics or absent per metric},
`returns`/`warranty` {guarantor, window, condition, costBearer,
remedy} or absent}, specs payload {`values` map rowId -> cell}.

Cell: `state` enum section 6, `display` string, `numeric` number,
`unit` string, `provenance` enum
`manufacturer`/`seller`/`marketplace`/`absent`.

Row (specs): `id`, `label`, `groupId`, `better`
`lower`/`higher`/`none`, `unit`. Row (offers): fixed ids
`total`,`price`,`delivery`,`cod`,`eta`,`stock`,`metric-response`,
`metric-dispatch`,`metric-cancellation`,`metric-disputes`,
`metric-tenure`,`returns`,`warranty`,`variant`; host `rows` may
reorder metric rows only — hero total is always first, returns and
warranty never above price. Invalid schema (duplicate ids, unknown
state, float poisha, negative money): whole component renders the
error state, never a partial table. Float poisha is rejected, not
rounded — rounding money silently is how totals stop matching.

### 10.4 Slots

Named slots only: tray `replace-picker` (host sheet content shown
at limit; tray provides trigger state, host owns picker), table
`column-recovery` per unavailable column via `slot="recovery-<id>"`
is banned (dynamic slot names break manifest validation) — instead
one `recovery` slot whose content host swaps, plus `caption-extra`
for host scope additions that cannot remove mandated disclosures.
No default slot; slotted content inherits focus-trap rules of its
own overlay if it opens one.

### 10.5 Events

Grammar `bz-entity-verb`, literal names, bubbles + composed,
identity first and unlocalised, no-op suppression.

| Event | Cancelable | Detail |
|---|---|---|
| `bz-compare-open` | yes (host may route elsewhere) | `{ itemIds, mode, origin: "tray" }` |
| `bz-compare-remove` | yes (host may veto, e.g. confirm) | `{ itemId, previousItemIds }` |
| `bz-compare-clear` | yes | `{ previousItemIds }` |
| `bz-compare-minimise` / `bz-compare-expand` | yes | `{ itemIds }` |
| `bz-compare-add-rejected` | no (fact) | `{ itemId, reason: "limit" \| "category" \| "duplicate" \| "mode-mismatch", categoryId, existingCategoryId }` |
| `bz-compare-action` | yes | `{ itemId, productId, sellerId, actionKind, pricePoisha, currency: "BDT" }` |
| `bz-compare-switch-change` | no | `{ switch: "highlight-differences" \| "hide-identical", value, previousValue }` |

Add itself is not a tray event: the add control lives on card/detail
(host composition emits its own intent and sets `items`); the tray
only reports rejection when the host asks it to validate via the
`requestAdd(item)` method returning `{ accepted, reason }` and
emitting `bz-compare-add-rejected` on refusal. Money in payloads is
integer poisha plus currency; no floats, no formatted strings.
Events never carry titles or other user-generated text (identity
only), so logging detail is safe.

## 11. Accessibility

### 11.1 Semantics

- Tray: `role="region"` with host `label`; not navigation, not a
  toolbar (controls are few and heterogeneous). Minimised pill is a
  button with `aria-expanded="false"`; minimise button
  `aria-expanded="true"` controlling the bar region id.
- Table: native `<table>`, `<caption>`, column headers
  `<th scope="col">`, row headers `<th scope="row">`, group rows
  `<th scope="rowgroup" colspan>`. No grid role, no aria-rowcount
  games: it is a table, screen readers already know tables.
- Switches: native checkbox styled as switch or `role="switch"` on
  button with `aria-checked`; label text visible, never aria-only.
- Extremum chip text is real text in the cell, read after the value.
- Value-state words are real text; icons `aria-hidden="true"`,
  meaning always paired with text (icon contract).

### 11.2 Keyboard

- Tab order: tray thumbnail removes (inline order), clear, minimise,
  open. Table: toolbar switches, then per-column header actions in
  column order, then in-cell links row by row. No roving tabindex —
  a table is read, not operated as a grid; arrow-key grid navigation
  is explicitly rejected (it breaks screen-reader table mode).
- Esc in tray: minimises only if focus is inside tray and host
  confirms via the cancelable event; Esc never clears selection.
- Focus ring: double ring 2px inner `--bz-focus-inner` + 3px outer
  `--bz-focus-ring`, 5px footprint, instant, never transitioned;
  inset variant inside the scroll container where the ring would
  clip, with scroll-padding guaranteeing clearance on focus scroll.
- Sticky header/column must never cover the focused element:
  scroll-padding on both axes per section 5.1.

### 11.3 Announcements

One polite live region per component, outside any `aria-busy`
container. Announce: item added ("[title] added to compare, 3 of
4"), removed, cleared, rejected with reason, limit reached,
identical-rows hidden count, total becoming exact after pending
("Total for [seller] now known"). Debounce 300ms, coalesce rapid
adds to the final count. Never announce extremum chips or
highlight changes beyond switch state. Assertive region: none —
nothing in compare is an emergency.

### 11.4 Touch and targets

44px floor everywhere; open action 48px; thumbnail remove 44px hit
area over 20px disc; switch rows 44px; header remove 44px. Adjacent
remove hit areas on 40px thumbs with 4px gap overlap by design:
hit areas are clipped to thumbnail bounds plus 2px so neighbours
never steal taps (44px target, 44px pitch: 40 + 4). At 32px compact
thumbs pitch is 36px and hit areas clip to 36px — below floor,
accepted only because the same remove exists at full size in the
table header and the tray remove is a convenience duplicate; see
conflict C4.

## 12. Localisation, Bangla, RTL

- Every user-facing string from the strings catalog: whole templates
  with named placeholders (`{count}`, `{max}`, `{title}`,
  `{seller}`, `{amount}`), no fragment concatenation, no literals
  outside the defaults table. Host titles/labels are escaped data.
- Bangla: line-height per typography table (body 1.65 Bangla),
  letter-spacing reset to 0, no uppercase transform, grapheme-safe
  truncation (never split conjuncts), min sizes grow: open action
  min-inline-size 128px in Bangla, attribute column 128px mobile
  when `lang` starts `bn` (labels run longer), tray count label may
  wrap to two lines growing bar block size — clearance follows
  measured height.
- Numerals per section 9. Bengali digit input normalisation is not
  applicable (no text input in either component).
- RTL: logical properties everywhere; attribute column sticks to
  inline-start (right in RTL) and scroll direction follows;
  thumbnails order inline-start to end; edge fade mirrors.
  Icon flips: `chevron-down`/`chevron-up`/`close`/`plus`/`check`/
  `minus`/`compare` never flip (compare A/B order is data order,
  carried by column order, not glyph); any directional arrow in
  host recovery content flips per registry. Money, percents, dates,
  IDs bidi-isolated (`<bdi>` / `unicode-bidi: isolate`).
- `dir` and `lang` resolve from host element, ancestor, document;
  component sets neither on itself except bidi isolation spans.

## 13. Colour, dark, forced-colors

Token names only; literals live in each component's single alias
block mapping semantic tokens to private `--_*` names with light
literals and dark media-query override (token architecture). Body
CSS uses aliases, no fallbacks, no raw hex, no `--bz-p-*`.

| Part | Token |
|---|---|
| Tray/table surface | `--bz-surface-raised` tray; `--bz-surface` table body |
| Attribute column / group row | `--bz-surface-muted` |
| Borders | `--bz-border` hairlines; `--bz-border-strong` dashed empty slot, missing underline |
| Text / muted | `--bz-text` / `--bz-text-muted` |
| Primary action | `--bz-primary` fill, `--bz-on-primary` text, `--bz-primary-hover` hover |
| Difference wash/bar | `--bz-primary-soft` / `--bz-primary` |
| Extremum chip | `--bz-success-tint` / `--bz-success-text` |
| Sponsored chip | `--bz-primary-soft` / `--bz-primary-text` |
| Stale qualifier | `--bz-warning-text` (text role; warning fill never behind body text) |
| Error | `--bz-danger-text` on `--bz-danger-tint` |
| Skeleton | `--bz-surface-inset` |
| Focus | `--bz-focus-inner` + `--bz-focus-ring` |
| Shadow | `--bz-shadow-sticky-top` mobile tray; `--bz-shadow-3` floating/minimised |

Banned here: `--bz-accent` (marigold is stars only; no star renders
in compare except rating values host-supplied as text — rating row,
if host adds one in specs mode, uses rating-stars component
composition, not a tray/table glyph), `--bz-sale` except the single
reference-price element per column, `--bz-saved`, category tints,
any primitive. Dark: same names, canonical dark values, elevation
by lightness ladder; hairline mandatory in dark (shadow alone does
not separate). Standalone dark precedence: `theme` attribute, host
tokens, OS.

Forced-colors: closed system-colour vocabulary. Tray/table surfaces
`Canvas`, text `CanvasText`, borders `CanvasText` 1px (hairlines
become visible structure), primary action `ButtonFace`/`ButtonText`/
`ButtonBorder`, difference bar `Highlight` with label weight kept,
extremum chip `Canvas` with 1px `CanvasText` border and check icon
kept (chip meaning is its text), sponsored chip bordered likewise,
missing underline `CanvasText` dashed, empty slot dashed
`CanvasText`, focus `Highlight` outline 3px offset 2px, disabled
`GrayText` text with reason kept, thumbnails `forced-color-adjust:
none` is banned (photos are host content; the UA handles them).
Selected/minimised states never rely on fill alone in any mode.

## 14. Motion

- Tray appear/disappear and claim swaps: instant cut,
  `--bz-duration-0`. Minimise/expand: opacity + translateY(8px)
  `--bz-duration-2` (180ms) `--bz-ease-standard`; reduced motion:
  instant, same end state.
- Thumbnail add/remove: opacity only 120ms; no flying thumbnail from
  card to tray, ever. Count label change: no pop (badge pop-once is
  for header/nav counts; tray count is text the user just caused).
- Highlight toggle: wash fades 120ms colour only; hide-identical:
  instant (layout change must not animate rows past the reader).
- Pending spinner: custom SVG arc rotation, paused offscreen and
  under reduced motion (static arc + "Checking" text remains).
- Transform/opacity only; no shadow animation; concurrency budget:
  at most tray transition + one cell patch animation at once.
- `motion="reduce"` and OS reduce collapse durations to 0 via
  tokens; end-state parity tested.

## 15. Performance and size

- Per-file gzip budget tier: tray 3.5KB, table 4.5KB (largest tier;
  schemas and formatters are the cost). Icon subset embedded per
  file via manifest helper: tray keys `compare`, `close`, `plus`,
  `chevron-down`, `chevron-up`, `warning-triangle`; table adds
  `check`, `minus`, `info`, `clock`, `cart`, `chat` (host action
  kinds) — keys only, bodies from manifest, hash drift check.
  Unknown key renders generic fallback, never raw SVG from host.
- Images: host `srcset`, 1:1 crop, `loading="lazy"` below first
  column row, width/height attributes to prevent shift; illustration
  key renders inline SVG art (data URIs banned), with visible
  illustration disclosure where demo art stands in for a photo.
- Patch-in-place rendering; no full innerHTML re-render on items,
  value, switch, or claim changes. `content-visibility: auto` on
  row groups below the fold with intrinsic-size reservation.
- No fetch, no IntersectionObserver, no timers inside either
  component (pending is host state; stale is host timestamps).

## 16. Conflicts and the side taken

- **C1. Product-card action budget vs compare toggle.** Product-card
  spec: "No quick-view, compare, [or extra stops]" on the card —
  title, wishlist, CTA only. Compare needs an add affordance.
  Side taken: card spec wins on the card; compare add lives on
  detail page, list-row kind, and a host-composed long-press/menu
  path on grid cards, plus the tray empty-slot hint. A fourth card
  stop would break grid alignment the card spec proved. Flagged for
  audit seat: if compare adoption needs grid entry, card spec must
  be amended deliberately, not by tray spec.
- **C2. Minimised pill vs one-sticky-bar.** Bottom-nav: exactly one
  claimant at the bottom edge. Minimised pill floats above the
  returned nav. Side taken: pill is not a claimant (not full-width,
  blocks no nav target, 12px clearance); the alternative — nav
  suppressed by a 48px pill — punishes navigation for a parked
  task. Audit seat to ratify.
- **C3. Desktop tray height vs clearance token.** Bottom-nav
  publishes compare at 64px geometry; desktop floating tray is 72px
  + 16px inset. Side taken: 64px law holds where the nav exists
  (mobile); desktop has no nav, shell clearance 88px while claimed.
  Token table in bottom-nav spec needs a desktop row; seat 85 owns.
- **C4. Compact thumbnail remove target.** 32px thumbs at 320px give
  36px clipped hit pitch, below 44px floor. Side taken: accepted
  with duplicate full-size remove in table header and clear-all in
  tray; alternatives (drop a slot, shrink open action below label
  measure) are worse. Recorded as known limit, not hidden.
- **C5. Extremum chip colour.** Success tint implies "good"; a
  lowest total from a poor seller is not good. Side taken: chip
  stays factual text with check; success-tint is the least-wrong
  semantic (it marks the extreme, not approval) and sale/primary
  would imply promotion. If audit prefers neutral
  `--bz-surface-muted` + `--bz-text`, geometry and text unchanged.
- **C6. Hide-identical default.** Research says separate switches,
  silent on defaults. Side taken: both off; hiding rows by default
  hides the missing-data gaps this spec exists to expose.
- **C7. Focus token name.** Sibling specs drift on
  `--bz-focus-inner` naming (design-integration batch 3). Side
  taken: canonical colour names as in bottom-nav table; seat 85
  reconciles.

## 17. Acceptance checks (measurable)

Geometry and claim:

1. At 320/360/390px, tray bar block size 64px + safe-area, no
   horizontal overflow, open action label untruncated, thumbnails
   32px below 400px and 40px at/above.
2. Claim matrix: nav alone; tray claims, nav inert + absent from
   accessibility tree; buy bar claims over tray; release restores
   tray with selection intact; minimised pill + nav both operable,
   pill blocks no nav target (hit-test all five nav centres).
3. Clearance: last content row and focused element scroll clear of
   tray at mobile and desktop heights; toast bottom offset equals
   sticky height + 16px in each claim state.
4. Desktop 768/1024/1440: tray max 880px centred, 72px, radius 16;
   table attribute column 160/200px per breakpoints; item columns
   equal width within 1px.

Honesty fixtures (each must render exactly as section 5-7 state):

5. Offers set with one pending delivery: no total for that column,
   no "Lowest total" chip anywhere, partial labelled, Free appears
   only with reason, absent delivery never renders Free or 0.
6. Specs row with present / explicit-no / not-applicable / missing
   across four columns: four distinct renderings, words present,
   no blank/dash-only/N/A cell in DOM text.
7. Extremum suppression: parametrised over missing, pending, stale,
   unavailable, unit-mismatch, all-tie, `better` absent — chip count
   0 in each; subset tie renders "Tied:" chip on each tied cell.
8. No winner artefacts: grep rendered DOM and fixtures for score,
   best, winner, recommended, wins-count patterns — zero hits;
   sponsored-first fixture renders caption disclosure; specs-mode
   sponsored fixture renders error state.
9. Limit: fifth `requestAdd` returns limit reason, emits rejection,
   items unchanged, announcement text exact; category mismatch and
   duplicate likewise; 5-item `items` renders 4 + overflow notice
   with exact withheld count.
10. Money: poisha integers only (float fixture renders error state),
    lakh grouping asserted on 10000000 poisha, decimal consistency
    per row, accessible name spells taka, bidi isolation present.

States and interaction:

11. Empty/1/2/4 items, loading with/without items, error with/without
    items, disabled, suppressed, keyboard-open: screenshot + DOM
    assertions per section 3.4/8 tables; empty renders no landmark.
12. Patch-in-place: focus inside tray remove and table cell survives
    items/value/switch updates (node identity asserted); column
    removal focus fallback chain asserted; add never moves focus.
13. Switches: hide-identical hides only all-present-equal rows
    (missing-containing row stays), hidden count exact, focus rescue
    to switch; highlight marks differing rows with bar + weight +
    "(differs)" name suffix, not colour alone (greyscale screenshot
    still distinguishes).
14. Keyboard: full tab order asserted; Esc minimises from inside
    tray, never clears; focus ring visible on every control, never
    clipped by sticky header/column at scroll extremes.

Modes and locales:

15. Dark: token-only audit (no hex, no primitive, no fallback in
    body CSS), contrast pairs from canonical matrix, hairline
    visible. Forced-colors: system-colour mapping asserted,
    difference/extremum/sponsored/missing still distinguishable
    without colour.
16. Reduced motion (OS and attribute): all durations 0, end states
    identical, spinner static with text.
17. Bangla fixture (full catalog translation): no overflow at
    320px, line-height and letter-spacing resets asserted, count
    numerals follow prose setting, money Latin tabular. RTL fixture:
    attribute column sticks inline-start, scroll and fade mirror,
    compare/check/close icons unflipped, amounts isolated.
18. 200% text scale: tray grows, clearance follows measured height,
    table scrolls horizontally with sticky column intact, no
    truncated action labels.
19. Size: tray at most 3.5KB gzip, table at most 4.5KB gzip, icon
    bodies hash-match manifest; validator: no emoji codepoints, no
    raw SVG acceptance, boolean-presence fixtures flagged, event
    names literal, schema violations render error not partial table.

## 18. Open items for later seats

- Seat 85: desktop clearance token row (C3), focus-inner name (C7),
  extremum chip token ratification (C5).
- Audit seat 97: minimised-pill claim exception (C2), card compare
  entry point (C1), compact remove target limit (C4).
- Patterns seat: host composition recipe — card/detail add paths,
  tray-to-table routing, URL state, undo-remove toast wiring,
  replace-picker sheet, bottom inline-end exclusion zone for the
  minimised pill.
- Showcase: offers-first demo with honest fictional data (pending
  delivery, missing spec, sponsored-not-first, stale column all
  present in the fixture so the honesty states are the demo).
