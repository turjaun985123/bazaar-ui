# BazaarUI — Filter panel and applied-filter chips

Seat 31, Phase 2 (designer). Design spec only; no product code.
Components: `bz-filter-panel` (existing, reworked) and
`bz-filter-chips` (new). Zero emoji anywhere: every glyph is a
custom icon referenced by key, or text. Canonical colour values live
only in `colour-light.md` / `colour-dark-cvd.md`; this spec names
tokens and never restates a hex value. Measurements are from
`spacing-layout.md` unless a conflict is flagged in section 14.

## 0. Laws this spec implements

1. **One facet engine, two presentations.** `bz-filter-panel` owns
   exactly one facet DOM tree. `presentation="inline"` renders it as
   a desktop sidebar with immediate apply;
   `presentation="sheet"` renders the same tree inside a native
   dialog as a mobile bottom sheet (or tablet overlay panel) with
   draft-and-apply. Duplicating facet markup per presentation is
   banned. The host sets `presentation` explicitly; the component
   never sniffs viewport width. The host recipe maps container size
   to presentation (section 3.4); the component only obeys.
2. **Applied state is host-owned (controlled).** The `value`
   property is the applied filter state. User actions emit a
   request event carrying the full next value; the host echoes it
   back by setting `value` (synchronously in the handler in the
   documented recipe). If the host does not echo, the control
   reverts to the applied state at the end of the dispatch — the
   component never silently commits applied state on its own. The
   sheet draft is the one internal state: it is unapplied by
   definition and never leaks into chips, URL, or results.
3. **Chips render applied state only.** `bz-filter-chips` derives
   its row from the same `facets` schema and applied `value` the
   panel uses. Draft sheet edits never appear as chips. There is
   no plus-N truncation and no second source of truth.
4. **Result count is host-fed, never computed.** The component does
   not fetch, count, estimate, or compact. Pending shows a spinner
   and no number; ready shows the exact lakh-grouped count; zero
   stays enabled and applies into the empty-state recovery ladder;
   unavailable shows a plain label with no spinner theatre.
5. **No data defaults.** Absent or invalid `facets` renders the
   empty/unavailable state, never invented categories (the legacy
   five-category default is deleted). Absent `value` means no
   filters applied, which is a real state, not a default choice.
   Only presentational/mechanical defaults exist (presentation,
   heading level, expanded groups).
6. **Honesty.** Facet counts are exact or omitted (`null`), never
   compacted, never estimated. A zero-count value is disabled with
   a reason, except a selected zero stays deselectable. Prices are
   integer poisha; an empty price bound is an open bound, never
   zero. No invented prices, deadlines, stock, or delivery claims:
   every such string is host data in the schema.
7. **Render once, patch in place.** Count patches, selection
   patches, and schema patches update nodes in place and preserve
   focus, scroll position, expansion state, and caret. No full
   innerHTML re-render on state change. One delegated listener per
   component.
8. **Colour is never the only signal.** Selected carries check
   glyph plus weight plus border; disabled carries a reason in
   text; error carries icon shape plus words; the sheet count
   carries words, not colour.

## 1. Component boundary

| Piece | Owner | Notes |
|---|---|---|
| Facet schema, applied value, result count, routing/URL | Host | Host fetches counts disjunctively (section 6.3) |
| Facet rendering, draft state, sheet dialog, chips row | These components | No fetch, no router, no storage |
| Filter trigger button in the results toolbar | Host / results toolbar | Opens the sheet; carries active count badge |
| Sort control | Sort select / toolbar | Never duplicated inside the sheet |
| Zero-results recovery (empty state, clear-all surface 3) | Host empty state | Apply with zero results lands there |
| URL grammar | This spec, as pure helpers | Host owns history (section 10.4) |

Clear-all exists on exactly three surfaces with distinct
semantics, and nowhere else: sheet footer (clears draft only,
stays open), chips-row end (clears applied immediately), and the
host empty-state recovery. The inline sidebar header also carries
clear-all; it is the chips-row-end semantics (immediate applied
clear) relocated into the sidebar, not a fourth semantics — when
the sidebar is present the host omits the chips-row clear-all to
avoid two identical controls in one view (section 5.3).

## 2. Token and icon interface

### 2.1 Colour tokens used (names only)

Surfaces and text: `--bz-bg` (page behind sidebar, never a panel
fill), `--bz-surface` (inline panel, facet rows, unselected
chips), `--bz-surface-overlay` (sheet/overlay fill),
`--bz-surface-muted` (disabled fill, neutral wells),
`--bz-surface-inset` (search-within well, switch off track,
skeleton blocks), `--bz-text`, `--bz-text-muted` (facet counts,
hints, reasons — never a price or an error alone), `--bz-border`
(decorative dividers only), `--bz-border-strong` (every control
boundary: checkbox, radio, chip, price input, switch track).

Primary family: `--bz-primary` (checked checkbox fill, switch on
track, count badge fill, apply button fill via the button system),
`--bz-primary-hover`, `--bz-on-primary`, `--bz-primary-soft`
(selected facet chip and applied chip fill), `--bz-primary-text`
(selected chip label, clear-all and show-more link text, info
icon). `--bz-primary` as text is banned.

Semantic: `--bz-danger` (invalid price border), `--bz-danger-text`
(price error text), `--bz-danger-tint` (error row surface only),
`--bz-warning-text` with `--bz-warning-tint` (unavailable-count
notice only, with icon and words), `--bz-success-text` (never for
filter state; reserved if the host slots a confirmation).
`--bz-accent` is marigold and appears only as the rating star
fill, with `--bz-star-stroke` carrying the shape; empty star
stroke is `--bz-border-strong`. Sale and saved tokens never appear
in filtering. `--bz-scrim` behind the sheet only; no text on
scrim. Focus: `--bz-focus-inner` plus `--bz-focus-ring` double
ring (section 9.3).

Dark theme is the same token names with the dark values and the
lightness ladder (inset, muted, bg, surface, raised, overlay);
the sheet is overlay tier, the sidebar is surface tier, selected
chips are primary-soft with primary-text in both themes. The
component carries one alias block mapping these semantic tokens
to private names with light literals and a dark override, per the
Phase 1 token contract; body CSS uses aliases with no fallbacks.

### 2.2 Non-colour tokens

Spacing `--bz-space-1` to `--bz-space-10` (2px to 40px steps as
tabulated in spacing-layout section 1); control heights
`--bz-control-h-min` (44px floor), `--bz-control-h` (48px),
`--bz-control-h-primary` (56px apply); `--bz-gutter` is shell
property and is never re-applied inside these components;
`--bz-header-h-compact` for the sticky sidebar offset. Radius:
`--bz-radius-lg` (16px, inline panel and overlay panel),
`--bz-radius-sheet` (24px, sheet top corners; bottom corners 0),
`--bz-radius-pill` (chips, switch track, count badge, drag
handle), `--bz-radius-md` (12px, search-within field, buttons),
`--bz-radius-sm` (8px, dense price inputs), `--bz-radius-xs`
(4px, checkbox box), `--bz-radius-round` (radio, close-glyph
disc, spinner arc). Border widths: hairline 1px, emphasis 2px
(selected/error geometry), strong 3px (forced-colors and focus
outer band only). Motion: `--bz-duration-1` 120ms,
`--bz-duration-2` 180ms, `--bz-duration-3` 240ms,
`--bz-duration-4` 300ms, `--bz-period-spinner` 900ms;
`--bz-ease-enter`, `--bz-ease-exit`, `--bz-ease-standard`,
`--bz-ease-linear`. Type roles from typography.md: `h2` sheet
title, `title` inline panel heading, `label` group headings and
field labels, `body` facet option labels, `body-sm` reasons and
hints where primary, `small` counts/hints/errors, `button` apply
and chip-action text at `button-sm` size (section 14, conflict
C7), `input` 16px entered text floor, `badge` count badge.

### 2.3 Icon keys (closed set, keys only)

Components accept and embed icon keys, never raw SVG strings and
never emoji. Unknown key falls back to `generic`. Every icon is
`aria-hidden="true"`, `focusable="false"`, paired with text.

| Key | Where | Size | RTL |
|---|---|---|---|
| `filter` | Host toolbar trigger (recipe); panel heading is text-only | 20px in trigger | keep |
| `close` | Sheet close button; search-within clear; applied-chip remove glyph | 20px close button, 16px clear, 12px glyph in 20px disc on chip | keep |
| `chevron-down` | Group disclosure (rotates 180deg when expanded) | 20px | keep |
| `check` | Selected facet chip; switch on-thumb glyph | 16px chip, 12px thumb | keep |
| `search` | Search-within-facet leading adornment | 20px | keep |
| `star` / `star-fill` | Rating facet options (outline unselected row, fill selected row) | 16px | keep |
| `error-cross` | Price error row; facets-unavailable state | 16px / 24px | keep |
| `warning-triangle` | Result-count unavailable notice | 16px | keep |
| `info-circle` | Empty-schema and disabled-reason notices | 16px | keep |
| `empty-filter` | Host empty state scene key (slotted, not embedded) | scene | keep |

No `sliders` key is used (`filter` covers the role), no `x` key
(`close` is canonical per integration ruling), no percent glyph
(percent is text). Category facet values may carry a host-supplied
`cat-` namespace key from the delivered category set; it renders
at 16px before the label and is decorative beside the label text.

## 3. Layout anatomy

### 3.1 Inline sidebar (desktop)

Host listing template at `bz-shell` container 1024 and up:
`256px minmax(0, 1fr)`, gap `--bz-space-8` (24px). The sidebar
column is sticky at `calc(var(--bz-header-h-compact) + 16px)`,
max-block-size `calc(100dvh - var(--bz-header-h-compact) - 32px)`,
own scroll, `overscroll-behavior: contain`. Below 1024 there is
never a squeezed sidebar; the host switches presentation to
sheet. The listing shell uses `--bz-shell-wide` (1440px) only
when the sidebar is present.

Panel box: `--bz-surface` fill, 1px `--bz-border` edge (the panel
edge is separation, not a control boundary), `--bz-radius-lg`,
no shadow (shadow is rationed; a sticky sidebar is not raised).
Padding-inline `--bz-space-6` (16px) and padding-block
`--bz-space-6`, leaving 224px of content inside the 256px column
(conflict C10 records why this is not the 24px container-table
value). Compact density is permitted for the facet list in this
presentation only (spacing-layout section 8): it may tighten
stack gaps one step, never below `--bz-space-4`, and never
reduces the 44px row floor, font sizes, or focus clearance.

Anatomy, top to bottom:

```text
+----------------------------------+
| Filters              Clear all   |  header row, min 48px
| 3 active                         |  active-count line, small
+----------------------------------+
| Delivery and payment      [v]    |  group header, 48px
| [x] Cash on delivery      1,240  |  facet row, min 44px
| [ ] Home delivery           980  |
+----------------------------------+
| Price                     [v]    |
| ( Under 500 ) ( 500-1,000 )      |  preset chips, 44px, wrap
| Min [ ৳        ] Max [ ৳      ]  |  custom inputs, 48px
+----------------------------------+
| Rating                    [v]    |
| ( ) 4 and above  [star]    312   |
+----------------------------------+
```

- Header row: heading (`title` role, level from `heading-level`,
  default 2) at inline-start; clear-all link-button at
  inline-end, min-block-size 44px, `button-sm` text,
  `--bz-primary-text`, underline on hover/focus. Clear-all is
  absent (not disabled) when nothing is applied: a dead control
  with no possible effect is not rendered. Gap `--bz-space-4`.
- Active-count line: `small` muted text from the
  `label-active-count` template, rendered only when the applied
  count is above zero; it reserves no height when absent (the
  sidebar is a scroll column, not a grid row, so no alignment
  reserve is owed).
- Group stack: groups separated by 1px `--bz-border` dividers
  inset to the panel padding edge; group block padding
  `--bz-space-4` (8px) above the header, `--bz-space-5` (12px)
  below the last row. First group has no top divider.
- Pending-apply bar (presentation-switch case only, section
  4.4): sticky at the panel block-end, `--bz-surface-overlay`
  fill, top divider, padding `--bz-space-5`, apply button 48px
  full width plus discard link-button 44px. It never appears in
  steady inline use, because inline applies immediately.

### 3.2 Sheet (mobile bottom sheet, tablet overlay)

The sheet is a native `dialog` element shown modally. Bottom
variant (default): inline size 100 percent, block size 92dvh
capped at `calc(100dvh - env(safe-area-inset-top) - 24px)` so the
handle never sits under a notch; top corners
`--bz-radius-sheet`, bottom corners 0; fill
`--bz-surface-overlay`; scrim `--bz-scrim`. It overlays and
inerts everything behind it, including the bottom nav. Sheet
height tracks `visualViewport` so the footer apply bar and a
focused price input stay above the on-screen keyboard; the facet
region shrinks, the header and footer do not.

Overlay variant (`sheet-variant="overlay"`, host-selected for
tablet widths below the sidebar threshold): centred panel,
max-inline-size 560px, max-block-size
`calc(100dvh - env(safe-area-inset-top) - env(safe-area-inset-bottom) - 48px)`,
`--bz-radius-lg` on all corners, no drag handle. Everything else
— draft semantics, header, footer, focus rules — is identical.

Sheet anatomy, top to bottom:

```text
+----------------------------------+
|            [ handle ]            |  drag zone, 24px
| Filters (3)               [x]    |  sticky header, 64px
+----------------------------------+
| facet groups (scroll region)     |  padding-inline step 6/7/8
| ...                              |
+----------------------------------+
| Clear all   [ Show 1,240 results ]| sticky footer, apply 56px
+----------------------------------+
```

- Drag-handle zone: 24px block, handle bar 40px by 4px,
  `--bz-radius-pill`, `--bz-border-strong` fill, centred.
  Drag-to-dismiss works only from the handle zone and header,
  never from the scroll region. The handle is decorative; close
  is always available as a real button.
- Sticky header: 64px panel-header height, padding-inline per
  the dialog/sheet column of spacing-layout 3.3 (step 6 below
  container 400, step 7 at 400 to 767, step 8 at 768 and up),
  bottom divider 1px `--bz-border`. Heading `h2` role with the
  draft active count in the `label-sheet-title` template;
  heading is the initial focus target (`tabindex="-1"`, section
  9.2). Close is a 44x44px ghost icon button, `close` key at
  20px, `--bz-radius-round`, accessible name from
  `label-close`. Title truncates to one line with ellipsis only
  after the count; the count never truncates.
- Scroll region: the one facet tree, padding-inline matching the
  header, padding-block `--bz-space-5`, `overscroll-behavior:
  contain`, scroll-padding-block `--bz-space-6` so a focused row
  is never under the sticky header or footer. Below-fold groups
  use `content-visibility: auto` with a reserved intrinsic size;
  no virtualisation.
- Sticky footer: top divider, padding-inline matching header,
  padding-block-start `--bz-space-5`, padding-block-end
  `max(var(--bz-space-6), env(safe-area-inset-bottom))`. Layout:
  clear-all text button (min 44px, `button-sm`,
  `--bz-primary-text`) at inline-start, gap `--bz-space-5`,
  apply primary button flexing to fill, min-block-size
  `--bz-control-h-primary` (56px), `button-lg` text, radius
  `--bz-radius-md`. Clear-all clears the draft only and the
  sheet stays open; it is absent when the draft is empty and
  the apply button then spans full width. At 320px with Bangla
  labels the footer wraps to two rows (apply full width first in
  visual order is banned — DOM order is clear then apply, and
  wrapping keeps that order top to bottom) rather than shrinking
  either target below 44px.

### 3.3 Facet group anatomy (both presentations)

- Group header: disclosure button, min-block-size 48px, full
  width, padding-inline `--bz-space-2` (4px) so the focus ring
  clears the panel edge, gap `--bz-space-4`. Contents: group
  label (`label` role, `--bz-text`, never uppercase-transformed),
  optional selected-count badge (pill, min-inline-size 20px,
  block 20px, `--bz-primary` fill, `--bz-on-primary` `badge`
  text, tabular) shown only when the group has selections in the
  current draft/applied state, chevron `chevron-down` 20px at
  inline-end rotating 180deg when expanded. The badge count is
  part of the button accessible name via template, never colour
  or position alone.
- Group body: stack of option rows, gap `--bz-space-2` (4px)
  between 44px rows; chip-wrap groups use gap `--bz-space-4`
  (8px) both axes. Body indent 0: rows align with the header
  label.
- Option row (multi/single/toggle/rating): min-block-size 44px,
  padding-inline `--bz-space-2`, gap `--bz-space-4` between
  control glyph and label, label `body` role wrapping to two
  lines maximum by copy design (row grows via min-block-size,
  never clips), facet count at inline-end (`small`, muted,
  tabular, baseline-aligned with the label first line), optional
  reason line under the label (`small`, muted) for disabled
  values. The whole row is the label element; the tap target is
  the row, not the 22px glyph.
- Checkbox glyph: 22x22px, `--bz-radius-xs`, 1.5px
  `--bz-border-strong`, `--bz-surface` fill; checked fill
  `--bz-primary`, border `--bz-primary`, `check` glyph 16px in
  `--bz-on-primary`. Radio glyph: 22x22px circle, 1.5px border;
  checked border `--bz-primary` at emphasis weight with a 10px
  `--bz-primary` dot centred. Switch: track 48x28px pill,
  thumb 22px circle `--bz-surface` with 1px `--bz-border-strong`,
  2px inset; on track `--bz-primary` with `check` glyph 12px in
  the thumb; row min-block-size 48px, label at inline-start,
  switch at inline-end. Native inputs are visually hidden but
  focusable and operable, never `display: none`.
- Facet option chips (price presets, and single/multi groups the
  host marks `display: "chips"`): pill, min-block-size 44px —
  the pill is the target, there is no smaller visual pill inside
  a hit layer (conflict C1) — padding-inline `--bz-space-6`
  (16px), icon-to-label gap `--bz-space-4`, label `button-sm`,
  count after the label in muted tabular `small`. Selected:
  `--bz-primary-soft` fill, 1.5px `--bz-primary` border, weight
  700, `check` 16px at inline-start. Unselected: `--bz-surface`
  fill, 1px `--bz-border-strong`, weight 600.
- Search-within-facet: rendered only when a group has more than
  12 values. Field min-block-size 48px, `--bz-radius-md`, 1.5px
  `--bz-border-strong`, `search` adornment 20px muted at
  inline-start, entered text `input` role 16px, clear button
  44x44px at inline-end with `close` 16px, name from
  `label-clear-search` template naming the group. Margin-block
  `--bz-space-4` around the field. Filtering is local view state
  with Bangla/Banglish folding; it emits no event and never
  changes selection. Selected values stay visible even when they
  do not match the search text, pinned above matches with their
  checked state, so a selection can never be hidden by search.
- Show-more: first 6 values visible; selected values are always
  promoted into the visible set (visible count is max(6, selected
  count), host order preserved among promoted). Show-more /
  show-less link-button, min 44px, `button-sm`,
  `--bz-primary-text`, label from templates carrying the exact
  hidden count. Expansion state is per group, preserved across
  presentation switches and schema patches, and is not part of
  `value`.
- Price group: preset chips wrap (gap step 4), then custom
  min/max. Each custom field: visible `label` role label above
  (host template, e.g. minimum/maximum), input row 48px,
  `--bz-radius-sm`, 1.5px `--bz-border-strong`, taka sign as
  text adornment 16px muted in its own span (currency code text
  for non-BDT), entered text `input` role, `dir="ltr"` on the
  control. The two fields sit in a row with gap `--bz-space-4`
  and an aria-hidden dash between them; below 320px content
  width they stack. Bounds hint (`small` muted, host template
  with real catalogue bounds) under the row; error row under the
  hint (section 7). One price selection at a time: choosing a
  preset clears custom, entering a valid custom range clears the
  preset. No dual-thumb slider in v1.
- Rating group: radio rows; each row label is host text (for
  example a minimum-rating phrase), followed by `star` 16px
  (outline, `--bz-border-strong` stroke) or `star-fill` 16px
  (`--bz-accent` fill, `--bz-star-stroke`) on the selected row,
  then the facet count. The numeral in the label carries the
  value; the star is redundant decoration. An explicit
  any-rating option exists only if the host schema includes it;
  clearing is by re-selecting it or clear-all, never by a hidden
  gesture. Rating filter means raw average; if the host also
  sorts by a shrunk rating score, the group hint template states
  both meanings (sort UX ruling).

### 3.4 Host layout recipe (normative for showcase and Patterns)

- `bz-shell` container below 1024: toolbar row (filter trigger
  48px with `filter` icon and active-count badge, sort select
  48px, gap step 4), chips row below the toolbar, panel
  `presentation="sheet"`, closed until the trigger opens it.
- `bz-shell` 1024 and up: sidebar template of section 3.1, panel
  `presentation="inline"`, chips row above results beside sort,
  no filter trigger.
- The host flips `presentation` on container change; the
  component relocates its one facet tree and preserves applied
  state, draft state, expansion, search text, and scroll offset
  of the facet region. Disconnect/reconnect never resets state.
- Results count text sits inline-start in the toolbar, sort
  inline-end; below container 400 they stack. That toolbar is
  host-owned; this spec fixes only the trigger contract: 48px,
  `filter` icon 20px, label from host template, active-count
  badge on the icon wrapper (count of applied selections, absent
  at zero, exact accessible count in the trigger name), and
  `aria-haspopup="dialog"`.

## 4. State model

### 4.1 Applied, draft, and the value shape

`value` is a plain object keyed by group id. Canonical form:
empty groups are omitted; the empty object means no filters.

| Group kind | Value entry | Meaning |
|---|---|---|
| `multi` | array of value ids, schema order | OR within group |
| `single` | one value id string | exactly that value |
| `toggle` | `true` (absent means off) | boolean facet on |
| `rating` | one value id string | minimum-rating option |
| `price` | `{ presetId }` xor `{ minPoisha, maxPoisha }` | one selection; either bound may be `null` (open), never both null |

Money is integer poisha plus the component `currency` code
(default `BDT`, a mechanical locale default; the taka sign is
the adornment for BDT). Groups combine with AND across groups;
the host query semantics are documented, not implemented, here.
Active count is the sum over groups of selected entries (price
and toggle count once each); it is derived, never an attribute.

### 4.2 Inline flow (immediate apply)

Every inline change (checkbox, radio, switch, preset chip,
committed custom price, clear-all) emits exactly one
`bz-filter-change` with the full next value, previous value, and
origin. The host echoes `value`; chips, toolbar count, and
results update from the same echo. There is no apply button and
no draft in steady inline use. Custom price commits on blur or
Enter when valid; typing alone emits nothing.

### 4.3 Sheet flow (draft-and-apply)

Opening deep-copies applied into draft. Sheet edits mutate draft
only and emit `bz-filter-draft-change` (for host count fetching)
with the draft, the retained applied value, and origin. Apply
emits exactly one `bz-filter-change` (origin `apply`) and closes;
the host echo updates applied state and chips. Every non-apply
close — close button, Escape, backdrop, drag-dismiss, Android
back via the host history state — discards the draft without a
confirmation dialog and emits `bz-filter-discard` carrying the
discarded draft and the retained applied value so the host may
offer undo. Silent draft retention across opens is banned: the
next open deep-copies applied again. Clear-all in the sheet
clears draft only, stays open, emits draft-change with origin
`clear-all`. Opening emits `bz-filter-open`; closing for any
reason emits `bz-filter-close` with reason `apply`, `discard`,
or `presentation-switch`, after the change/discard event.

### 4.4 Presentation switch with a dirty draft

If the host flips sheet to inline while the draft differs from
applied, the draft is neither silently dropped nor silently
committed: the inline panel shows the pending-apply bar
(section 3.1) with apply and discard actions, facet rows render
the draft state, and chips still render applied only. Apply from
the bar emits one change (origin `apply`); discard emits
`bz-filter-discard` and rows revert to applied. Flipping inline
to sheet with no draft opens nothing; the sheet opens only via
`open` / the trigger. Flipping while the sheet is open closes
the dialog (reason `presentation-switch`) and applies the same
dirty-draft rule.

### 4.5 Result count contract

Host-fed through `result-count`, `result-count-state`
(`pending` / `ready` / `unavailable`), and `result-count-seq`
(monotonic integer sequence token). The component echoes the
latest draft-change sequence it issued; host responses carrying
an older sequence are ignored by the host recipe, and the
component ignores a `result-count` update whose seq is older
than the last applied seq. Apply-button label by state:

- `ready`, count above zero: `label-apply-count` template with
  the exact lakh-grouped count, never compacted.
- `ready`, count zero: `label-apply-zero` template; the button
  stays enabled and applies into the empty-state recovery
  ladder. Zero is a real answer, not an error.
- `pending`: spinner arc 20px in the reserved icon slot plus
  `label-apply-pending` with no number. The previous count is
  never shown as current. The button stays enabled; applying
  while pending applies the draft as-is.
- `unavailable`: plain `label-apply` with no spinner and no
  number, plus the warning notice row above the footer
  (`warning-triangle` 16px, `small` `--bz-warning-text` on
  `--bz-warning-tint`, host template words). Apply stays enabled.
- Absent count attributes: treated as `unavailable`. The
  component never invents a count to fill the label.

The pending spinner appears after 400ms of pending state
(loading contract); before that the label change alone
acknowledges. Width lock: the apply button keeps its widest
label width within one sheet session so the footer does not
reflow as counts arrive.

### 4.6 Facet counts and disjunctive faceting (host contract)

Each schema value may carry `count`: exact non-negative integer,
or `null`/absent to omit. Counts must be disjunctive: the count
for a value in group G is computed with all other groups'
selections applied and G's own selection ignored, so checking a
second brand never zeroes the first brand's count. In the sheet,
counts reflect the draft; inline, the applied state. The host
patches `facets` with new counts; the component patches count
text in place, never re-sorts values while open, and never moves
focus for a count patch. Host order is authoritative at all
times. Recommended group order for BD marketplaces: delivery and
payment, price, category, brand, rating, category attributes,
seller, discount — a host recipe, not component behaviour.

## 5. Applied chips (`bz-filter-chips`)

### 5.1 Anatomy

One row above results, derived from applied `value` plus
`facets` labels. Each chip is one remove button: group-qualified
label (`Group: value` from the `label-chip` template; price
renders the preset label or a host-templated range phrase with
lakh-grouped taka amounts), then the remove glyph disc. There is
no separate label target and no nested interactive element; the
whole chip removes. Chip geometry: pill, min-block-size 44px
(the pill is the target, conflict C1), padding-inline-start
`--bz-space-6` (16px), padding-inline-end `--bz-space-5` (12px),
gap `--bz-space-4` (8px) between label and disc, disc 20px
circle `--bz-primary` fill with `close` glyph 12px in
`--bz-on-primary`, label `button-sm` with the group part weight
600 and the value part weight 700, fill `--bz-primary-soft`,
border 1.5px `--bz-primary`, label `--bz-primary-text`. A chip
whose label would make it narrower than 44px gets
min-inline-size 44px. Label is one line; a chip wider than the
row caps at 100 percent of the row with ellipsis on the value
part, full text in the accessible name and `title`.

Chip order is schema group order, then schema value order within
the group; price and toggle chips sit at their group position.
Unknown group or value ids in `value` (shared-link drift) render
as removable chips labelled by the `label-chip-unknown` template
carrying the raw id, so the shopper can always clear state the
schema no longer knows; the host results summary also surfaces
unknown ids in words. Chips never render draft selections, sort
state, search query, or category navigation state.

### 5.2 Row overflow

Mobile: single scrolling row, `flex-wrap: nowrap`, gap
`--bz-space-4` (8px), chips `flex: none` with scroll-snap align
start, `scroll-padding-inline: 28px`, padding-block
`--bz-space-3` (6px) so the 5px focus footprint is never
clipped, native scrollbar hidden only where edge fades signal
scrollability. Edge fades are 24px masks at each edge that has
hidden content, toggled by sentinel intersection; fades never
cover a focused chip because scroll padding keeps it and its
ring in the unfaded zone. No plus-N chip, no auto-scroll, no
marquee. At `bz-results` container above 900px the row may wrap
instead of scroll (gap step 4 both axes); wrapping is a container
query decision, never a viewport sniff. The component never
re-applies page gutter; the host places the row inside the
gutter, and a full-bleed mobile row recipe re-applies gutter as
row padding-inline in host CSS.

### 5.3 Removal and clear-all

Activating a chip emits `bz-filter-remove` with group id, value
id, full next value, previous value, and origin `chip-remove`;
the host echoes `value` and pushes one history entry. Removal
applies immediately in both presentations; if the sheet is open
it cannot be reached (modal), so chips and draft never race.
Focus after removal goes to the next chip, else the previous
chip, else the clear-all button if present, else the host
filter trigger or results heading via the `focus-fallback`
contract (section 9.2) — never to body. Clear-all at the row end
(after the last chip, inside the scroll row, never sticky) is a
44px text button emitting `bz-filter-change` with the empty
value and origin `clear-all`; the host omits it when the inline
sidebar header already offers clear-all, and it is absent when
no chips exist. When no filters are applied the whole component
renders nothing and takes no layout space (no empty row, no
reserved height), unless the host sets `reserve-space` for a
toolbar that must not shift, which reserves exactly one 44px
row plus step-3 block padding.

## 6. Facet schema

`facets` is structured data (property, or JSON attribute with
schema validation). Shape:

```text
facets: [
  {
    id: "brand",                 // stable, unlocalised, URL-safe
    label: "Brand",              // host-localised whole string
    kind: "multi",               // multi | single | toggle | rating | price
    display: "rows",             // rows | chips (multi/single only)
    hint: "...",                 // optional whole template
    collapsed: false,            // initial disclosure state
    values: [
      { id: "aarong", label: "Aarong", count: 128,
        icon: "cat-fashion",     // optional key, decorative
        disabled: false, reason: "..." }
    ]
  },
  {
    id: "price", label: "Price", kind: "price",
    presets: [ { id: "under-500", label: "Under ...",
                 minPoisha: null, maxPoisha: 50000, count: 412 } ],
    bounds: { minPoisha: 0, maxPoisha: 25000000 }
  }
]
```

Rules: ids are stable and never localised; labels are whole
host strings; `count` is exact or `null`; `disabled` requires a
`reason` string or the value renders enabled (a silent dead
option is a schema defect the validator flags, and the component
never invents a reason). Toggle groups have exactly one value
entry whose label is the on-state phrase. Rating values carry
host labels; the component does not parse numerals out of
labels. Price presets are host data in integer poisha; the
component never generates preset ranges. Duplicate ids, unknown
kinds, negative counts, or a price preset with both bounds null
make the whole schema invalid: the component renders the
unavailable state (section 7) rather than a partial facet tree.
An empty array is honoured as an empty schema, distinct from
absent.

## 7. States

Every state below is reachable in the showcase matrix. Hover
applies only under `(hover: hover) and (pointer: fine)`; active
press is an instant paint change plus the motion-spec press
scale; focus is section 9.3; disabled is never opacity alone.

### 7.1 Panel-level

| State | Rendering |
|---|---|
| Default | Facet tree per sections 3.1 to 3.3 |
| Loading (`loading`) | Skeleton: header bar plus per-group header bar and four 44px row bars, `--bz-surface-inset` blocks at the exact geometry of the content replaced, shimmer per motion spec; region `aria-busy="true"`, status text from `label-loading`; no controls focusable inside |
| Error (`error` code) | `error-cross` 24px `--bz-danger-text`, heading and body from host templates naming what failed, retry button 48px emitting `bz-filter-retry`; applied chips outside the panel are unaffected; the component never retries by itself |
| Empty schema (absent/invalid/empty `facets`) | `info-circle` 24px `--bz-primary-text`, `label-empty` words, optional slotted host empty state (`empty` slot, scene key `empty-filter`); no invented groups, no clear-all, apply in sheet becomes a plain close-labelled button |
| Disabled (`disabled`) | Whole tree inert via fieldset semantics, fills `--bz-surface-muted`, labels `--bz-text-muted`, reason text from `disabled-reason` under the header in `small` full-strength muted; sheet can still open to read state, apply and clear absent |
| Pending-apply | Section 4.4 bar; rows show draft, chips show applied |
| Count pending / zero / unavailable | Section 4.5 label rules |

### 7.2 Option-level

| State | Rendering |
|---|---|
| Default | Section 3.3 geometry, `--bz-text` label |
| Hover | Row fill `--bz-surface-muted`; chip border darkens one step toward `--bz-text`; no shadow, no lift |
| Active/pressed | Paint steps one shade darker instantly; press scale per motion spec, removed under reduced motion |
| Selected | Checkbox/radio/switch filled forms; chip primary-soft plus 1.5px primary border plus weight 700 plus `check`; row label weight 600; state never colour-only |
| Focus-visible | Double ring, section 9.3; row focus rings the glyph box, chip focus rings the pill |
| Disabled, count zero | Muted label, dashed chip border or muted glyph, count `0` shown, reason line under label (host template, default words supplied by host, never invented stock claims); not focusable, native `disabled` on the input |
| Disabled, selected zero | Stays enabled and deselectable, selected styling plus reason line; deselecting emits normally |
| Disabled, host reason | As count-zero, with the schema `reason` text; reason is in the accessible description |
| Search no-match (within facet) | `small` muted no-match line from template naming the query; selected pinned values remain; clearing search restores the list with expansion intact |

### 7.3 Price custom-range states

| State | Rendering |
|---|---|
| Empty bound | Open bound; hint states bounds; no zero is implied or emitted |
| Typing | No emission, no validation styling during first entry |
| Valid commit (blur/Enter) | Preset cleared, draft/applied updated, count fetch via draft-change in sheet |
| Min greater than max | Error row: `error-cross` 16px, `small` `--bz-danger-text` weight 600 whole-template message naming both amounts; both inputs `aria-invalid="true"`, border `--bz-danger` at emphasis weight via inset shadow so text does not shift; draft price is not emitted for counting; sheet apply becomes `aria-disabled` and activating it moves focus to the min input and announces the error — it never commits, never closes, draft intact. Inline: the invalid range simply never emits; applied price is unchanged |
| Non-numeric / negative | Normalisation strips currency sign, grouping commas, and spaces, folds Bengali digits; a remaining non-numeric or negative entry is an error row as above with its own template; the typed text is preserved for correction, never silently rewritten to zero |
| Bounds exceeded | Values outside host bounds are accepted as typed and the hint restates real bounds; the component never clamps money silently |

### 7.4 Chip states

Default, hover (border darkens, disc fill steps to
`--bz-primary-hover`), active press, focus-visible double ring
around the pill, and removal-pending: after activation the chip
stays rendered until the host echo, with `aria-disabled="true"`
and no duplicate emission; if the host does not echo, the chip
re-enables in place. Chips have no disabled, loading, or error
state of their own; a chips component with absent `facets` but
present `value` renders unknown-id chips (section 5.1), and with
both absent renders nothing.

## 8. Themes, forced colours, motion

### 8.1 Dark

Same token names, dark values. Sidebar `--bz-surface`, sheet
`--bz-surface-overlay` one lightness step above the page,
dividers `--bz-border`, control boundaries
`--bz-border-strong`, selected chip primary-soft with
primary-text, checked glyph primary with on-primary check, star
fill accent with star-stroke. Elevation is lightness first; the
sheet additionally carries the overlay shadow level, the sidebar
none. No glow, no colour-mix derivation at runtime for
contrast-critical pairs; soft tints are literal token values
with any enhancement layered after a static fallback.

### 8.2 Forced colours

Under `(forced-colors: active)`, per focus-forced-colors 9.2:
panel and sheet `Canvas` with the overlay border rule; facet
rows inset focus; checkbox box `Field` with `ButtonBorder`,
checked fill `Highlight` with `HighlightText` check; switch
track `Canvas` bordered, on track `Highlight`, knob
`HighlightText` with `CanvasText` border; price inputs the field
rule; selected facet chip and applied chip `Highlight` /
`HighlightText` with the remove glyph in `HighlightText`;
unselected chip `ButtonFace` / `ButtonText` with `ButtonBorder`;
count text `CanvasText`; edge fades removed; skeleton blocks
bordered `Canvas`; error row 2px `CanvasText` border plus icon
and words. `forced-color-adjust: none` is banned here (no
swatch allowlist entry in filtering). Shadows and tints carry no
meaning, so nothing is lost when they are removed.

### 8.3 Motion

- Sheet enter: translateY(100 percent) to 0 at
  `--bz-duration-4`, `--bz-ease-enter`; scrim opacity at
  `--bz-duration-3`. Exit one step faster each. Overlay variant
  fades and translates 12px maximum. Focus moves into the sheet
  immediately on open, never after the slide.
- Group disclosure: panel inserts at full height in one frame,
  content fades opacity at `--bz-duration-2`; chevron rotates
  180deg at `--bz-duration-2` `--bz-ease-standard`. Height
  animation is banned.
- Checkbox check, radio dot, switch knob: motion-spec 6.12
  values; switch track colour swaps at `--bz-duration-1` or
  instantly.
- Press feedback: scale 0.97 at `--bz-duration-1` on chips and
  buttons; paint change simultaneous.
- Spinner: custom arc, `--bz-period-spinner` 900ms linear,
  paused offscreen and on hidden document; appears after 400ms
  pending (section 4.5).
- Chip row programmatic scroll (focus reveal) is instant;
  user scroll is native with snap.
- Reduced motion (OS query or host `motion="reduce"`): durations
  collapse to 0, sheet appears/disappears instantly with scrim at
  full opacity in the same frame, no press scale, chevron swaps
  to end rotation, spinner is a static arc plus status words.
  End-state parity is exact: geometry, focus, inert state,
  labels, and action availability identical. Drag-to-dismiss
  tracks the finger 1:1 in both modes; release completes or
  returns instantly under reduce. Swipe threshold and velocity
  follow the motion direct-manipulation rules; dismiss is a
  discard (section 4.3).

## 9. Accessibility

### 9.1 Roles and semantics

- Inline panel: `section` landmark region labelled by its
  heading. Sheet: native `dialog`, `aria-modal="true"`,
  labelled by the sheet heading. No `menu`, `listbox`, or
  `toolbar` roles anywhere in filtering.
- Each group: `div role="group"` labelled by its disclosure
  button; the button carries `aria-expanded` and
  `aria-controls`. Inside, native inputs: checkbox for `multi`,
  radio group (one tab stop, native arrows) for `single`,
  `rating`, and price presets, `role="switch"` on a native
  checkbox for `toggle`. Chip-display multi groups use toggle
  buttons with `aria-pressed`; chip-display single groups use
  native radios styled as chips. The two models are never mixed
  in one group.
- Facet count is part of the option accessible name via the
  `label-option-count` whole template (label, exact count);
  the visible count span is `aria-hidden` to avoid double
  announcement. Disabled reason is `aria-describedby` text.
  Selected-count badge is in the group button name via template.
- Chips row: region labelled by `label-chips-region`; chips are
  a list of buttons, each name from `label-chip-remove` whole
  template (group, value, remove verb). Clear-all name from
  `label-clear-all` with the exact applied count.
- Apply button name is its visible label (count included);
  pending state sets `aria-busy="true"` on the footer region,
  one busy region per sheet. Price error row is `role="alert"`
  when it appears; the count-unavailable notice is plain text,
  not an alert.
- One polite live region per component, outside any busy
  container: panel announces draft cleared, discard with retained
  count, and price-error focus moves; chips announce removal
  with remaining count. Result-count patches never announce per
  keystroke; the host results region announces applied results
  once. Count patches never move focus.

### 9.2 Keyboard and focus

- Tab order equals visual order equals DOM order; no positive
  tabindex. Checkboxes are individual tab stops (a form, not a
  composite); radio groups one stop with native arrows; chips
  are individual stops; show-more, search clear, disclosure,
  close, clear-all, and apply are stops in place.
- Enter and Space use native button/input timing; no
  hand-written activation handlers. Escape closes exactly one
  topmost layer: in the sheet it discards and closes; it never
  collapses a facet group or clears search first. Facet
  disclosures are inline content, not Escape-closable.
- Sheet open: initial focus on the sheet heading
  (`tabindex="-1"`), so the title and draft count are announced
  before the first control. Focus is trapped including slotted
  content; background is inert. Close returns focus to the
  invoking trigger; if the trigger is gone, to the results
  heading, else the main heading — never body. Apply returns
  focus to the trigger or results heading per host recipe, with
  the results announcement following.
- Removal, clear, disable, and patch focus destinations are
  named in sections 5.3 and 7; a control that becomes disabled
  while focused uses `aria-disabled` so tab position never
  changes with value. Focus identity is preserved across
  presentation relocation by group/value key plus caret for
  text inputs.
- Horizontal arrows follow logical direction where used
  (chip-row Home/End are logical); vertical arrows never flip;
  direction is read per keydown, never cached. Native radio
  arrows are the platform model and are not reimplemented.
- Scroll padding: facet scroll region and chips row keep the
  focused control and its full ring visible (sections 3.2, 5.2);
  sticky header/footer never obscure a focused row.

### 9.3 Focus ring

Double ring on every focusable element: 2px `--bz-focus-inner`
band directly around the control plus 3px `--bz-focus-ring`
outer band, 5px total footprint (focus-forced-colors section 3;
conflict C2). External construction by default; inset
construction inside clipped contexts (facet rows flush in the
scroll region ring the glyph box externally with row padding as
clearance; chips ring the pill externally inside the row block
padding). Text inputs ring on any `:focus`; choice controls and
buttons on `:focus-visible`. Invalid price inputs keep the
danger border inside the ring so focus never erases the error
signal. In forced colours the ring is a `Highlight` outline per
section 8.2. The ring is never removed without replacement and
never colour-only: geometry is the signal.

## 10. Bangla, numerals, and RTL

- Every user-facing string is a whole-template label attribute
  (section 11.3); components never concatenate fragments. Group
  and value labels are host strings in the schema. Accessible
  names use the same templates. Bangla labels use the Bangla
  line-height column (label 1.55, body 1.65, button 1.45) and
  grow controls via min-block-size; nothing clips, no fixed
  text heights. `letter-spacing` is 0 for Bangla and Arabic
  script; no uppercase transform on any label that can contain
  Bangla. Truncation is grapheme-safe; chip labels never split a
  conjunct (ellipsis is CSS on the value part only).
- Numerals: facet counts, active counts, and the apply result
  count are prose counts and follow the host numeral setting
  (Bengali numerals in Bangla prose); prices are Latin tabular
  numerals with lakh grouping, taka sign in its own span. Price
  inputs accept Bengali digits and normalise to integer poisha;
  the emitted value is always numeric poisha, never a formatted
  string. Counts are exact and lakh-grouped where the locale
  requires, never compacted to a k/M form.
- RTL: logical properties throughout (`padding-inline`,
  `inset-inline-start`, logical radius on sheet/overlay leading
  corners). All icons in the closed set are keep-class: filter,
  close, chevron-down, check, search, and star never mirror.
  The switch knob travels toward inline-end; the chips row
  scrolls from inline-start with fades keyed to logical edges;
  the count sits at inline-end of the row. Price inputs and
  amounts are `dir="ltr"` with bidi isolation on the adornment,
  so the taka sign never reorders against Bangla or RTL text;
  labels and hints follow page direction. Mixed-direction value
  labels (a Latin brand inside a Bangla chip) are wrapped in
  bidi isolation so the group qualifier and remove disc keep
  their positions.
- Search-within-facet folds Bangla and Banglish (transliteration
  variants match the host label set); folding is a matching
  convenience only and never rewrites the displayed label.

## 11. API

Grammar per Phase 1: closed attribute types, boolean
presence-only, enums closed, money integer poisha, JSON with
schema, invalid renders unavailable/empty never a default choice,
every attribute has a camelCase property with pre-upgrade capture,
identity echoed unlocalised in events, literal event names only.
Both components are single-file, zero-dependency, shadow-DOM Web
Components. Neither is form-associated: filter state is URL/host
state, not a submitted form value; native inputs inside carry no
form name that leaks to a host form.

### 11.1 `bz-filter-panel` attributes and properties

| Attribute | Property | Type | Default | Meaning |
|---|---|---|---|---|
| `presentation` | `presentation` | enum `inline` / `sheet` | `inline` | Host-set; never sniffed |
| `sheet-variant` | `sheetVariant` | enum `bottom` / `overlay` | `bottom` | Sheet geometry only |
| `open` | `open` | boolean | absent | Sheet open state; setting opens/closes per section 4.3 |
| `facets` | `facets` | JSON array / array | absent | Schema, section 6; absent renders empty state |
| `value` | `value` | JSON object / object | absent = empty object | Applied state, controlled |
| `currency` | `currency` | ISO code string | `BDT` | Money code for price group |
| `result-count` | `resultCount` | count int | absent | Host-fed exact count |
| `result-count-state` | `resultCountState` | enum `pending` / `ready` / `unavailable` | `unavailable` | Apply label state |
| `result-count-seq` | `resultCountSeq` | int | absent | Sequence token, section 4.5 |
| `disabled` | `disabled` | boolean | absent | Whole-panel inert state |
| `disabled-reason` | `disabledReason` | string | absent | Visible reason words |
| `loading` | `loading` | boolean | absent | Skeleton state |
| `error` | `error` | string code | absent | Error state; code selects host template |
| `heading-level` | `headingLevel` | int 2 to 4 | 2 | Heading element level, role unchanged |
| `motion` | `motion` | enum `system` / `reduce` | `system` | Host motion override |
| `theme` | `theme` | enum `system` / `light` / `dark` | `system` | Standalone theme precedence |

Methods: `openSheet(triggerElement)` records the invoker for
focus return and opens; `closeSheet()` discards per section 4.3.
Read-only derived properties: `activeCount`, `draftValue`
(sheet draft or pending draft, else `null`), `dirty` (draft
differs from applied). Named slots: `empty`, `error` (host may
slot its own empty/error composition; default rendering per
section 7.1). No unnamed slot; facet content is never slotted,
because the engine owns the tree.

### 11.2 `bz-filter-chips` attributes and properties

| Attribute | Property | Type | Default | Meaning |
|---|---|---|---|---|
| `facets` | `facets` | JSON array / array | absent | Same schema object as the panel |
| `value` | `value` | JSON object / object | absent = empty | Applied state, controlled |
| `currency` | `currency` | ISO code string | `BDT` | Price chip amounts |
| `clear-all` | `clearAll` | boolean | absent | Show row-end clear-all |
| `reserve-space` | `reserveSpace` | boolean | absent | Reserve one row when empty |
| `motion`, `theme` | same | enum | `system` | As panel |

Read-only derived: `activeCount`. No slots, no methods. Setting
`value` patches chips in place by group/value key; a chip that
survives a patch keeps focus and identity.

### 11.3 Label templates (whole strings, host-overridable)

Defaults are English; every one is replaceable per locale,
aria labels included. Placeholders are named, never positional
fragments.

Panel: `label-heading`, `label-sheet-title` (`{count}`),
`label-active-count` (`{count}`), `label-close`,
`label-clear-all` (`{count}`), `label-apply`,
`label-apply-count` (`{count}`), `label-apply-zero`,
`label-apply-pending`, `label-count-unavailable`,
`label-show-more` (`{count}`), `label-show-less`,
`label-search-facet` (`{group}`), `label-clear-search`
(`{group}`), `label-search-no-match` (`{query}`),
`label-option-count` (`{label}`, `{count}`),
`label-group-selected` (`{group}`, `{count}`),
`label-price-min`, `label-price-max`, `label-price-bounds`
(`{min}`, `{max}`), `label-price-error-range` (`{min}`,
`{max}`), `label-price-error-invalid`, `label-loading`,
`label-empty`, `label-error-heading`, `label-error-body`,
`label-retry`, `label-discarded` (`{count}`),
`label-draft-cleared`, `label-pending-apply`,
`label-pending-discard`.
Chips: `label-chips-region`, `label-chip` (`{group}`,
`{value}`), `label-chip-remove` (`{group}`, `{value}`),
`label-chip-unknown` (`{id}`), `label-chip-removed`
(`{group}`, `{value}`, `{count}`), `label-clear-all`
(`{count}`).

### 11.4 Events

All events bubble and are composed; names are literals; identity
(group/value ids) is first and unlocalised; change events carry
`value` and `previousValue`; no-op suppression everywhere (an
action that would not change state emits nothing); none is
cancelable except where noted. Paired ordering: draft-change
before any count response is applied; change or discard before
close; remove before the host echo patch.

| Event | When | Detail |
|---|---|---|
| `bz-filter-change` | Inline commit, sheet apply, pending-bar apply, chips clear-all | `value`, `previousValue`, `origin` (`inline`, `apply`, `clear-all`), `currency` |
| `bz-filter-draft-change` | Any sheet draft edit incl. sheet clear-all | `draftValue`, `value` (retained applied), `origin` (`draft`, `clear-all`), `seq` |
| `bz-filter-discard` | Non-apply sheet close, pending-bar discard | `draftValue` (discarded), `value` (retained), `reason` (`close`, `escape`, `backdrop`, `drag`, `back`, `presentation-switch`, `pending-discard`) |
| `bz-filter-remove` | Applied chip activation | `groupId`, `valueId`, `value`, `previousValue`, `origin: "chip-remove"` |
| `bz-filter-open` | Sheet opens | `value`, `origin` (`trigger`, `programmatic`) |
| `bz-filter-close` | Sheet closes, after change/discard | `reason` (`apply`, `discard`, `presentation-switch`) |
| `bz-filter-retry` | Error-state retry activation | `error` code echoed |

`bz-filter-close` is the one cancelable event: a host may veto a
programmatic close (never an Escape or back discard, which are
user facts). The host recipe echoes `value` synchronously inside
`bz-filter-change` / `bz-filter-remove` handlers, pushes one
history entry per applied change, fetches disjunctive counts and
the result count on draft-change keyed by `seq`, and announces
applied results in its own results region.

### 11.5 URL grammar (pure helpers)

The component module exports pure helpers `serializeFilters`
and `parseFilters`; the host owns router and history. Grammar:
`f.<groupId>=<valueId>,<valueId>` for multi (schema order),
`f.<groupId>=<valueId>` for single/rating, `f.<groupId>=1` for
toggle, `f.<groupId>=preset:<presetId>` or
`f.<groupId>=<minPoisha>-<maxPoisha>` with an empty side for an
open bound for price. Ids are percent-encoded; unknown group or
value ids are returned in an `unknown` list, never dropped
silently and never applied. Draft never touches the URL; apply
and chip removal each push one entry; sheet open pushes a
history state so Android back discards; popstate patches `value`
silently with no change emission. Sort state is a separate
parameter owned by the toolbar and is never reset by clear-all.

### 11.6 Migration from the legacy panel (breaking, no shims)

| Legacy | Replacement |
|---|---|
| `categories` JSON names plus built-in defaults | `facets` schema; no defaults |
| `min-price` / `max-price` taka floats | Price group in schema; integer poisha in `value` |
| `currency` symbol string | `currency` ISO code, default `BDT` |
| `bz-filter-change` detail `{categories, minPrice, maxPrice, minRating, inStockOnly}` | Section 11.4 detail with full `value` / `previousValue` / `origin` |
| Always-inline sidebar, star character labels, type=number inputs | Presentation contract, `star`/`star-fill` keys, number-as-text inputs |

## 12. Showcase fixtures

Fictional-data disclosure on every fixture; exact arithmetic;
no real brand counts presented as fact. Fixtures: inline sidebar
with all five kinds; sheet draft flow with pending, ready,
zero, and unavailable counts; chips row overflow at 320px;
selected-zero deselectable; invalid price range; search-within
above 12 values; empty schema; loading skeleton; error with
retry; disabled with reason; Bangla labels with Bengali prose
counts and Latin prices; RTL mirror; dark; forced-colours
simulation labelled as simulation; reduced motion. Each fixture
declares its interactions for the browser-check manifest so no
control ships unexercised.

## 13. Acceptance checks for appliers

Geometry and layout (measure, do not eyeball):

1. At shell containers 1024 and 1440 the sidebar column is
   256px, gap 24px, panel padding-inline 16px, sticky offset
   `header-h-compact + 16px`; at 768 and 390 no sidebar exists
   and the sheet is the presentation.
2. Every interactive target measures at least 44px block size:
   facet rows, chips (pill itself 44px), disclosure headers
   48px, close 44x44, clear-all 44, show-more 44, apply 56,
   price inputs 48, search field 48 with 44 clear button.
3. Sheet at 390x844: block size 92dvh capped by the safe-area
   formula, header 64px, footer apply 56px plus safe-area
   padding, facet region is the only scroller; with the keyboard
   open (visualViewport shrunk) the apply bar and focused price
   input remain visible.
4. No horizontal page scroll at 320/360/390/768/1024/1440 in
   English, Bangla, and RTL; chips row scrolls internally on
   mobile with no plus-N chip and wraps above results container
   900px.
5. Focus ring footprint is 5px and never clipped by the facet
   scroll region, chips row, or sticky header/footer at any
   tested width.

Behaviour (assert event counts and focus, not screenshots):

6. Inline: one checkbox toggle emits exactly one
   `bz-filter-change` with full value/previousValue/origin;
   host echo checks the box; no echo reverts it; chips update
   from the same echo; focus stays on the row.
7. Sheet: open deep-copies applied; three draft edits emit
   three draft-changes and zero changes; chips unchanged;
   apply emits exactly one change and closes; reopening shows
   applied state, not the old draft.
8. Discard paths (close, Escape, backdrop, drag from handle,
   back) each emit one discard with draft and retained applied,
   zero changes, focus returns to trigger; drag starting in the
   scroll region never dismisses.
9. Count states: pending label contains no numeral and shows
   the spinner only after 400ms; ready shows the exact
   lakh-grouped count; zero label applies and lands on the host
   empty state with the button enabled throughout; unavailable
   shows the plain label plus notice; a stale-seq count update
   changes nothing.
10. Facet counts: `null` omits, zero disables with reason and
    is not focusable, selected zero deselects and emits; counts
    patch in place without moving focus or re-sorting values.
11. Price: preset and custom are mutually exclusive; empty
    bound emits `null`, never 0; Bengali-digit entry normalises
    to poisha; min greater than max shows the error row, blocks
    sheet apply with focus moved to the min input, emits no
    change, and preserves the draft; no slider exists.
12. Chips: applied only (draft edits add no chips), whole chip
    is one button with no nested interactive, removal emits one
    remove event and focus lands on next chip / previous /
    clear-all / trigger in that order, never body; unknown ids
    render removable unknown chips; empty value renders nothing
    and takes no space unless `reserve-space`.
13. Clear-all semantics: sheet footer clears draft and stays
    open; chips-row and sidebar clear applied immediately;
    exactly the surfaces of section 1 exist; sort state is
    untouched by every clear.
14. Presentation switch with dirty draft shows the
    pending-apply bar; neither silent commit nor silent drop
    occurs; expansion, search text, and facet scroll offset
    survive the switch; disconnect/reconnect resets nothing.
15. Search-within appears only above 12 values, folds
    Bangla/Banglish, pins selected values visible, emits no
    event; show-more reveals beyond 6 with selected promoted
    and exact hidden count in the label.
16. Keyboard-only journey: trigger to sheet heading to first
    group to apply to results heading with no focus loss to
    body at any step; radio arrows native; Escape discards
    once; chips removable by keyboard with named focus
    destinations.
17. URL helpers: serialize/parse round-trip for all five kinds
    including open price bounds; unknown ids returned in
    `unknown`; draft state never serialises.
18. Static gates: zero emoji codepoints in both component
    files and fixtures; no hex literal outside the alias block;
    icon keys subset of section 2.3 plus host `cat-` keys; no
    raw SVG strings accepted as attributes; no `type=number`;
    no positive tabindex; no viewport-width sniffing in
    component code; token names all from the canonical tables.
19. Dark, forced-colours, and reduced-motion cells pass the
    same interaction assertions with end-state parity; selected
    state is identifiable in greyscale and in forced colours
    without colour.
20. Bangla cell: labels grow controls without clipping at 200
    percent text size, prose counts in Bengali numerals, prices
    Latin tabular lakh-grouped, RTL cell mirrors layout with
    keep-class icons unmirrored and price fields LTR.

## 14. Conflicts flagged for integration (seat 85 / audit 97)

This spec picks a side so appliers are never blocked; each item
needs a recorded ruling.

- C1 Chip geometry. Spacing-layout 2.2: the pill is the target,
  44px tall, a smaller visual pill inside a hit area is
  rejected, padding-inline step 6, icon gap step 4.
  Badges-chips 2/6.3: 32px visual chip inside a 44px hit layer,
  padding 12px, gap 6px. This spec follows spacing-layout
  (the brief's measurement source) for facet and applied chips.
- C2 Focus ring. Spacing-layout 2.2 says 2px outline, 2px
  offset. Focus-forced-colors section 3 and colour-light
  section 4 define the double ring, 2px inner plus 3px outer,
  5px footprint. This spec follows the focus spec.
- C3 Chip remove target. Focus-forced-colors 6.7 describes a
  separate remove-button tab stop; badges-chips 4.8/6.3 and
  Phase 1 mobile-filter ruling make the whole chip one remove
  button. This spec follows whole-chip removal.
- C4 Selected chip fill. Focus-forced-colors 6.7 says primary
  fill; badges-chips 6.4 and colour-light mappings say
  primary-soft with primary-text plus check and weight. This
  spec follows primary-soft.
- C5 Input geometry. Inputs section 3/5.4: radius 10px fields,
  6px checkbox, 14px inline padding, 10px glyph gap.
  Radius-shadow-elevation 1.2: inputs radius-md 12px, dense
  price inputs radius-sm 8px, checkbox radius-xs 4px. This
  spec follows the radius scale and spacing steps (gap step 4).
- C6 Button geometry. Buttons section 4: radius 10/12px,
  padding-inline 14/18/20px, press scale 0.98, spinner 0.8s.
  Radius scale says rectangular buttons radius-md; motion spec
  says press scale 0.97 and spinner period 900ms. This spec
  follows radius-md, motion press, and the 900ms period; apply
  is the buttons sticky-primary size (56px) in the sheet footer.
- C7 Chip type size. Badges-chips: interactive chips 13px,
  selected weight 700. Typography: `button-sm` 14px weight 600,
  `button` 15px; no 13px interactive role exists (`small` is
  meta). This spec uses `button-sm` 14px, weight 600 unselected
  and 700 selected/applied-value.
- C8 Icon registry drift. Icon-manifest still lists
  `error-disc` and `share-forward` and 16 category keys;
  integration rulings R3/R4 and the category ruling supersede
  them (`error-cross` outline only, tray share, 21 `cat-`
  keys, `close` canonical over `x`). This spec uses only
  post-ruling keys; seat 85 reconciles the manifest.
- C9 Switch and segmented geometry in inputs (track 48x28,
  thumb 22) is adopted as-is; it has no spacing-layout
  counterpart. Flagged only so the token audit records the
  numbers as component geometry, not new tokens.
- C10 Sidebar padding. Spacing-layout 3.3 panel padding at
  container 1024 and up is step 8 (24px), which inside the
  fixed 256px sidebar leaves 208px and cramps the two price
  fields; the same spec allows compact density for desktop
  facet lists. This spec uses step 6 (16px) inline padding in
  the sidebar and the 3.3 dialog/sheet column in the sheet.
- C11 Clear-all surface count. Phase 1 names exactly three
  clear-all surfaces (sheet footer, chips-row end, empty
  state); the desktop sidebar header is a fourth location.
  This spec treats sidebar clear-all as the chips-row-end
  semantics relocated, with the host omitting the row-end
  control when the sidebar is present (section 1). Audit to
  ratify or remove the sidebar control.

## 15. Open items deferred with reason

- Results toolbar component (trigger, count, sort, sponsored and
  stale notices) is a sibling seat; section 3.4 fixes only the
  trigger contract it must honour.
- Empty-state recovery ladder composition is the empty-state
  seat; this spec guarantees only that zero-results apply is
  enabled and lands there with applied chips intact.
- Token-count reconciliation (colour budget versus non-colour
  semantics) is seat 85; this spec introduces no new tokens.
