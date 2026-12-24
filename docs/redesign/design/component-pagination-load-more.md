# BazaarUI redesign — pagination-bar and load-more presentation

Phase 2 design specification, seat 33 of 100. Scope: the presentation
redesign of `bz-pagination-bar` and the new `bz-load-more` primitive.
This file is law for Phase 3 appliers; it contains no product code.

Governing inputs, in precedence order:

1. Phase 1 research integration, batch 8: "Pagination versus infinite
   scroll" (the state model), batch 2 pagination-bar directive (fixed
   slot count windowing, href-template URL state, range text, loading
   state, focus preservation, compact mobile), batch 4 Discovery
   (URL-reproducible state), batch 6 loading and error contracts,
   batch 7 API grammar and event grammar.
2. Phase 2 foundations: spacing-layout (seat 3), radius-shadow-elevation
   (seat 4), typography (seat 5), motion (seat 6), focus-forced-colors
   (seat 7), buttons (seat 8), colour-light and colour-dark-cvd
   (seats 1-2, canonical colour values), icons-core-nav (seat 13),
   icons-filled-media (seat 22), icon-manifest-contact-sheet (seat 23).
3. Design integration rulings, including the canonical-source ruling:
   colour values come only from colour-light.md / colour-dark-cvd.md.
   This spec names tokens; it invents no hex values.

Zero emoji anywhere in this system, including in state markers. State
is carried by geometry, icon shape, and words; colour is the last cue,
never the only one.

## 0. The one-paragraph ruling

Infinite scroll is banned as a library pattern on every surface. There
is exactly one state model — a paginated result set addressed by page
number, reproducible from the URL — and two presentations of it.
`bz-pagination-bar` is the canonical presentation for public, linkable,
goal-directed surfaces (search, category, seller listing, reviews
index). `bz-load-more` is the canonical presentation for sequential,
personal, and embedded lists (orders, notifications, wishlist, Q&A
under a product) and the mobile presentation over the same paginated
state in the search/category hybrid. Load-more is not a second state
model: every batch it appends is a numbered page with a real URL, the
pagination bar is present from the first batch in the hybrid, and the
footer is reachable after every batch. Neither component fetches,
observes scroll position, or mutates host state. Both are controlled:
activation emits a cancelable intent event and the host answers by
changing attributes.

There is no `mode` attribute on either component (Phase 1 ruling).
Which presentation a surface uses is a host composition decision,
documented in the Patterns recipe (section 11), never a component
switch.

## 1. The shared state model

Both components render views over this model. The host owns every
field; components derive display only.

| Field | Meaning | Pagination | Load-more |
|---|---|---|---|
| `page` | Current page, 1-based integer | required | derived: last loaded page |
| `pageSize` / batch size | Items per page/batch | for range text | for the button label count |
| `totalPages` | Exact page count, or absent | window + last slot | end detection via host state |
| `totalItems` | Exact item count, or absent | range text | progress + status line |
| `loadedCount` | Items currently in the DOM | range text numerator | status line |
| `hasNext` | A further page exists (cursor surfaces) | prev/next-only form | idle vs end |
| `hrefTemplate` | URL pattern with one `{page}` placeholder | real anchors | next-page anchor form |

Rules of the model:

- **URL-reproducible.** The page is part of the URL on every public
  surface. A copied URL, a crawler, and the back button all land on
  the same page of the same filtered, sorted set. Filter, sort, and
  query state live in the same URL and are preserved by the host's
  href template; the component substitutes only the page value.
- **Canonical page 1.** Page 1 is omitted from the canonical URL
  (`/category/shoes`, not `/category/shoes?page=1`), mirroring the
  sort-default omission rule. `?page=1` is accepted and resolves to
  the same state; the component generates the omitted form when the
  host template marks the parameter optional (section 9.2). A page
  parameter that is absent means page 1; a page parameter that is
  present and invalid is an error state, never a silent page 1.
- **Exact or labelled approximate, never silently exact.** Counts are
  exact only when the backend is exact. An approximate total is
  labelled approximate in words and disables every exact affordance:
  no range text with exact endpoints, no determinate progress bar, no
  last-page slot derived from an approximate total. Approximate
  surfaces use the prev/next-only form (section 4.6) or load-more
  with an uncounted status line.
- **Out of range is never clamped.** `page > totalPages` renders the
  out-of-range state (section 6.7) with a recovery link to the last
  page. Silently rewriting page 99 to page 24 hides a broken link,
  a shrunk catalogue, or a stale bookmark, and breaks the URL
  contract. The current component clamps; that is a defect to remove.
- **Invalid renders nothing.** Absent or invalid totals render no
  bar at all (Phase 1 ruling), not a one-page bar, not page 1 of 1,
  not zeroes. The host's empty state owns the zero-results surface.
- **Dedupe and cursor are host obligations.** Appended batches dedupe
  by product/item id; a cursor is the recommended backend contract
  where the catalogue mutates under the reader. The component cannot
  see items and promises nothing about them.
- **Batch sizes** (host recipe constants, Phase 1): products and
  wishlist 24, reviews and Q&A 10, orders 10-20, notifications 20.
  Rails are capped with a view-all link, never an endless feed.

## 2. Anatomy — bz-pagination-bar

### 2.1 Structure

```
[ range text ........................ ]   (row A, when present)
[ Prev ][ 1 ][ ... ][ 5 ][ 6 ][ 7 ][ ... ][ 24 ][ Next ]   (row B)
```

DOM order is reading order is tab order: range text (not focusable),
then a `nav` landmark containing Previous, the page list, Next. No
visual reordering of focusable elements at any breakpoint.

- The page list is a real list (`ul`/`li`) inside the `nav`, so
  assistive technology announces position in set. Ellipsis items are
  list items with no interactive child.
- Previous and Next are part of the same joined strip as the page
  slots (section 2.3), at the inline-start and inline-end ends.
- Range text sits outside the `nav` landmark: it is status prose
  about the result set, not navigation. It is also not a live region
  by itself; announcement discipline is section 8.5.

### 2.2 Measurements

All spacing from spacing-layout section 1; all heights from section 2
of that spec. Pagination is named there as a `--bz-control-h-min`
(44px floor) control.

| Element | Measurement | Source |
|---|---|---|
| Strip block size | `min-block-size: var(--bz-control-h-min)` (44px floor, grows with Bangla line box / text scaling) | spacing 2.1 |
| Page slot inline size | `min-inline-size: 44px`, grows by content; `padding-inline: var(--bz-space-4)` (8px) so 3- and 4-digit page numbers never touch the border | spacing 1.4, 2 |
| Ellipsis slot inline size | 24px fixed (`--bz-space-8` value), centred glyph, non-interactive | this spec |
| Previous/Next, container 560 and up | icon 16px + gap `--bz-space-4` (8px) + visible label; `padding-inline: var(--bz-space-5)` (12px); `min-inline-size: 96px` | spacing 1.2 icon-to-text |
| Previous/Next, container below 560 | icon-only 44px square, label in accessible name only (section 8.3) | this spec |
| Gap between strip cells | 0 — joined segmented construction, shared borders (section 2.3) | spacing 1.2 exception |
| Gap, range row to strip row | `--bz-space-4` (8px) stacked; `--bz-space-6` (16px) inline when side by side | spacing 1.2 |
| Margin above the whole bar | host-owned; recipe value `--bz-space-8` (24px) below the grid, `--bz-space-9` (32px) above the footer | spacing 1.2, 4.2 |
| Corner radius | outer corners of the strip `--bz-radius-sm` (8px); inner cell corners 0 | radius seat, section 13 conflict C2 |
| Cell border | 1px hairline, `--bz-border-strong` (control boundary, must be discoverable) | colour seat, radius seat |
| Elevation | level 0, no shadow in any state, including current page and hover | radius seat |
| Focus footprint clearance | host container leaves at least 5px clear around the strip, or the strip carries `padding: 5px` inside a clipping ancestor | focus seat 3.1, 5 |

Width arithmetic (why the joined construction is mandatory): at the
280px minimum container (spacing section 10.1, no horizontal page
scroll from 280px up), the compact strip is Previous 44 + five slots
(worst case four page buttons and one ellipsis: 4x44 + 24) + Next 44
= 288px joined, and 44 + 44 + 24 + 44 + 24 + 44 + 44 = 268px in the
two-ellipsis middle position. Separate cells with the mandatory 8px
target separation (spacing 1.2) would need 336px and overflow every
phone below 400px container width. The joined segmented form is the
spacing law's own named exception ("joined into one segmented control
with a shared border"), and it is the only construction that keeps
the 44px floor, the 5-slot compact window, and the no-scroll rule
simultaneously true. At container widths below 360 the four-button
compact position (288px) still exceeds a 280px container by 8px; the
strip therefore allows the ellipsis slot to shrink to 16px below
container 360 (glyph remains centred and legible at `body-sm`), giving
280px exactly. Below a 280px container the surface is outside the
supported range; the strip wraps as a whole (section 2.5) rather than
shrinking targets.

Desktop strip width at rest: Previous/Next at their 96px minimum plus
seven 44px slots = 500px; with English "Previous" at `body-sm` 600
the labelled ends measure about 112px each, strip about 532px. Both
fit the 560 container threshold with the range text stacked above.

### 2.3 Joined construction

- Cells share borders: each cell draws its full 1px border and
  overlaps its inline-start neighbour by 1px (`margin-inline-start:
  -1px`, the border-hairline literal exception), so every join is a
  single 1px line, never a 2px double line. The first cell has no
  overlap. In RTL the overlap follows the logical direction; the
  visual result is identical mirrored.
- The current-page cell and the focused cell raise above neighbours
  (`position: relative; z-index: 1`) so their fill, underline, and
  5px focus footprint paint over adjacent borders instead of being
  clipped by them. The focus ring is never clipped by the strip:
  the strip itself has no `overflow: hidden`.
- Hover never changes cell geometry. No cell translates, scales, or
  gains shadow. The strip's total inline size is identical in every
  state for a given window position class (section 3.4).

### 2.4 Layout by container

Container queries only, named containers only (spacing 3.1). The bar
queries `bz-shell` when present and otherwise renders its narrow form;
absence of a container is the mobile layout, never a broken one. It
never queries the viewport.

| Container (`bz-shell`) | Window | Previous/Next | Range text |
|---|---|---|---|
| below 560 | 5 slots | icon-only 44px | row above strip, inline-start |
| 560 to 899 | 7 slots | icon + label | row above strip, inline-start |
| 900 and up | 7 slots | icon + label | same row, inline-start; strip inline-end; gap `--bz-space-6`; row wraps as two units if Bangla range text is long, strip never wraps internally |

- The strip is centred in its row below 900; at 900 and up it aligns
  to the inline-end edge of the results column (under the grid's last
  column), range text to the inline-start edge. This mirrors the
  toolbar convention (count inline-start, control inline-end,
  spacing 11.1).
- With a filter sidebar (container 1024 and up) the bar lives inside
  the results column, not the full shell width, and queries still
  resolve against `bz-shell`. Arithmetic check: at shell 1024 with a
  256px sidebar, 24px column gap, and 32px gutters, the results
  column is about 680px, while strip (about 532px) plus range text
  (about 180px) plus the 16px gap needs about 728px — so at that
  width the row wraps to stacked, range above strip, and the
  side-by-side form appears only when the results column actually
  fits both units (shell roughly 1080 and up with a sidebar, earlier
  without one). The wrap is the designed behaviour, not an overflow:
  the strip never wraps internally and nothing scrolls sideways.
- Density: pagination is never compact-density. The 44px floor is
  already the compact height; `data-density="compact"` on an ancestor
  changes nothing in this component (spacing section 8: compact never
  reduces target separation or the touch floor).

### 2.5 Text scaling and wrapping

- At 200% text scaling (typography section 10) cell inline sizes grow
  with their numerals; the strip may exceed its container. Degradation
  order: (1) range text stacks above (already stacked below 900);
  (2) Previous/Next labels wrap to two lines inside their cells,
  cells grow in block size via `min-block-size`; (3) the strip wraps
  between cells with row gap `--bz-space-4`, each wrapped row keeping
  joined borders within the row. Targets never shrink below 44px,
  numerals never truncate, and the page never scrolls horizontally.
- Page numerals are never truncated or compacted. Page 1000 renders
  as four digits (locale numerals, section 10.2), cell grows.

## 3. The page window

### 3.1 Fixed slot count

The window has a fixed number of slots: 7 at container 560 and up,
5 below 560 (Phase 1). A slot is a page button/link or an ellipsis.
Fixed means: for a given total, the slot count does not change as the
current page moves, so the strip does not breathe, neighbours do not
shift under the pointer, and the Next cell stays under the thumb
across activations. Previous and Next are outside the slot count.

### 3.2 Window algorithm (normative)

Let `T` = total pages, `C` = current page, `S` = slots (7 or 5).

- If `T <= S`: slots are `1 .. T`, no ellipsis.
- If `S = 7` and `T > 7`:
  - `C <= 4`: `1 2 3 4 5 … T`
  - `C >= T - 3`: `1 … T-4 T-3 T-2 T-1 T`
  - otherwise: `1 … C-1 C C+1 … T`
- If `S = 5` and `T > 5`:
  - `C <= 3`: `1 2 3 … T`
  - `C >= T - 2`: `1 … T-2 T-1 T`
  - otherwise: `1 … C … T`

Properties appliers must preserve (all testable, section 12):

1. First and last page are always present when `T > S`. The reader
   can always reach both ends in one activation.
2. The current page is always present and never adjacent to an
   ellipsis that hides exactly one page. An ellipsis always hides at
   least two pages; where the gap would be one page, that page is
   shown instead. (The algorithm above satisfies this at every
   boundary; verify `T = 8, S = 7, C = 5` gives `1 … 4 5 6 7 8`,
   hiding pages 2-3, and `C = 4` gives `1 2 3 4 5 … 8`, hiding 6-7.)
3. Slot count is constant across `C` for fixed `T` and `S`, except
   the `T <= S` case where it equals `T`.
4. The window is a pure function of (`C`, `T`, `S`). No hysteresis,
   no memory of the previous window, no animation of cells entering
   or leaving. The same URL always renders the same window, which is
   what makes screenshots, tests, and shared links agree.

Worked examples, `T = 24`:

| C | 7 slots | 5 slots |
|---|---|---|
| 1 | 1 2 3 4 5 … 24 | 1 2 3 … 24 |
| 4 | 1 2 3 4 5 … 24 | 1 … 4 … 24 |
| 5 | 1 … 4 5 6 … 24 | 1 … 5 … 24 |
| 12 | 1 … 11 12 13 … 24 | 1 … 12 … 24 |
| 20 | 1 … 19 20 21 … 24 | 1 … 20 … 24 |
| 21 | 1 … 20 21 22 23 24 | 1 … 21 … 24 |
| 22 | 1 … 20 21 22 23 24 | 1 … 22 23 24 |
| 24 | 1 … 20 21 22 23 24 | 1 … 22 23 24 |

Boundary note: at `S = 7` the end form first appears
at `C = 21`; `C = 20` is the last middle-form position. Symmetrically
the start form holds through `C = 4` and the middle form starts at
`C = 5`. There is no position where the form flickers between two
shapes for adjacent pages beyond these single transitions.

### 3.3 Ellipsis

- Non-interactive: not a button, not a link, not focusable, no hover
  state, no tooltip, no "jump to page" affordance hidden inside it.
  A jump-to-page input is a different component and is not specified
  here; hosts with very large catalogues rely on filters and search,
  not page-number typing.
- `aria-hidden="true"` on the glyph; the list item remains so list
  position counting stays honest, but the ellipsis contributes no
  accessible name. Screen-reader users hear the page links with their
  numbers; the gap is inferable from the numbers themselves.
- Glyph is the single ellipsis character rendered as text, `body-sm`,
  `--bz-text-muted`, `user-select: none`. It is not an icon key and
  never an emoji or three typed dots in a string (spacing 10.3).
- The ellipsis slot is 24px (16px below container 360, section 2.2)
  and full strip height, so the strip's block size never depends on
  whether an ellipsis is present.

### 3.4 Width stability across positions

Slot count is fixed but cell widths vary with digit count and with
ellipsis presence (24px vs 44px). The strip therefore changes total
width between the start form (one ellipsis) and the middle form (two
ellipsis) by 20px, and when page numbers cross a digit boundary.
This is accepted and bounded: the strip is centred (or inline-end
aligned at 900 and up, where the Next cell's inline-end edge is
fixed), Previous/Next cells never move relative to the strip's ends,
and no cell changes size while the pointer is over it. Appliers must
not add width animation to smooth this; motion law forbids animating
layout geometry here (section 7.4). Hosts that need pixel-fixed Next
position on mobile use the hybrid presentation, where load-more is
the primary control and the bar is the secondary, crawlable form.

## 4. Anatomy — bz-load-more

Load-more is the same state model with the window collapsed to one
question: is there a next page, and may I append it here?

### 4.1 Structure

```
[ status line: Showing 48 of 1,240 ]        (when counts are exact)
[ progress track ============------ ]       (only with exact total)
[        Load more (24 more)        ]       (the control)
```

- One control. No page numbers, no Previous, no window. Going back
  is the browser's back button and the pagination bar in the hybrid;
  load-more never offers "show less" (collapsing appended batches
  destroys scroll position and reading place; hosts that need it use
  pagination).
- The control is a secondary button in the buttons-seat sense
  (surface fill, `--bz-border-strong` boundary, `--bz-text` label),
  pill radius (`--bz-radius-pill`, radius seat names load-more as a
  pill button), because it is a continuation affordance, not the
  primary commit action of the page. It is never primary-filled and
  never sale-coloured: appending results is not a purchase and not a
  promotion.
- When the host supplies `href` (the next page URL), the control is a
  real anchor styled identically, so no-JS, crawlers, middle-click,
  and open-in-new-tab all reach the next page. With JavaScript the
  host intercepts the cancelable request event and appends in place.
  Without `href` it is a `button type="button"`. The two forms are
  visually indistinguishable and share every state in section 6.

### 4.2 Measurements

| Element | Measurement | Source |
|---|---|---|
| Control block size | `min-block-size: var(--bz-control-h)` (48px), grows for two-line Bangla | spacing 2.1, 11.1 listing pattern "Load more 48" |
| Control inline size | `inline-size: min(100%, 320px)`, centred in the results column; full column width below 320px container | this spec |
| Control padding-inline | `--bz-space-7` (20px) minimum; label centred | spacing 1.2 |
| Icon slot | 20px square reserved from first render (buttons seat 5: pending-capable buttons reserve the slot), gap `--bz-space-4` (8px) to label | buttons 5, 6.4 |
| Status line | `small` type role, `--bz-text-muted`, centred, `margin-block-end: var(--bz-space-4)` | typography |
| Progress track | block size 4px (`--bz-space-2` value), `inline-size: min(100%, 320px)` centred, radius `--bz-radius-pill`, track `--bz-surface-inset`, fill `--bz-primary` | radius seat progress row |
| Gap status to track | `--bz-space-3` (6px) | spacing 1.2 |
| Gap track to control | `--bz-space-5` (12px) | spacing 1.2 |
| Margin above block | host-owned; recipe `--bz-space-8` (24px) below grid | spacing 11.1 |
| End-state block | same 320px measure, centred, `padding-block: var(--bz-space-5)` | this spec |
| Error panel | `inline-size: min(100%, 480px)`, padding `--bz-space-6` (16px), radius `--bz-radius-md`, danger tint surface with danger-text edge | colour seat banner rule |

The 320px measure is deliberate: wider reads as a page-level primary
CTA and competes with checkout actions; narrower wraps Bangla labels
at 360px viewports. The control is centred under the grid, never
stretched across a desktop results column.

### 4.3 Label content

- Default label template: "Load more" plus, when the next batch size
  is known exactly, the count in parentheses: "Load more (24 more)".
  The count is the number of items the next activation will append,
  which on the final partial batch is the remainder, not the nominal
  batch size. A label that promises 24 and delivers 7 is a honesty
  defect; the host computes the remainder from exact totals, and
  where the remainder is unknown the count is omitted entirely.
- The label never contains a price, a deadline, a stock claim, or
  urgency language. "Load more before they sell out" is banned copy
  (Phase 1 dark-pattern list).
- Pending preserves the label exactly (buttons 6.4). The label does
  not change to "Loading"; the spinner occupies the reserved icon
  slot and the status line carries the working text after 1s
  (section 6.5).

### 4.4 Status line and progress

- Exact totals: "Showing {loaded} of {total}" with lakh grouping
  (en-IN / bn-BD grouping, never en-BD; Phase 1 taka/count rule
  applies to all counts). Numerals per section 10.2.
- Approximate totals: "Showing {loaded} results" only, or a host
  template that labels the approximation in words ("About {total}
  results"). No exact-looking fraction, no progress bar.
- Unknown totals: status line omitted, or "Showing {loaded} results"
  if the host wants the loaded count stated. Never a fabricated
  denominator.
- Progress bar renders only with an exact total and exact loaded
  count (Phase 1: determinate progress only with a real numerator and
  denominator). Fill inline size is `loaded / total` exactly, from
  the inline-start edge (RTL fills from the right, section 10.3).
  The bar is `role="progressbar"` with `aria-valuemin="0"`,
  `aria-valuemax` = total, `aria-valuenow` = loaded, and a whole-
  template `aria-valuetext` identical in content to the status line,
  so the two never disagree. It is not animated between values
  except a `--bz-duration-2` inline-size transition under full motion
  (motion seat progress-fill pattern); under reduced motion it steps.
- The status line and progress bar update in place on append. They
  are outside the host's busy container and the status line is the
  polite announcement surface (section 8.5); the component does not
  create its own live region.

### 4.5 End state

When there is no next page, the control is replaced — not disabled —
by an end block: a check-disc icon key at 20px in `--bz-success-text`
beside the end template ("You have seen all {total} results" with
exact total, "No more results" without), `body-sm`, `--bz-text`, and
host-supplied escape actions in the `end-actions` slot (back to top,
clear filters, browse categories — host composition, 44px targets,
ghost or link-button form). A disabled "Load more" button at the end
of a list is a dead end and is banned; the end state states the fact
and offers a next step (Phase 1 empty-state recovery ladder applies
in miniature). The end block keeps the control's 320px measure and
approximate block size so the footer does not jump when the last
batch lands; exact height parity is not required because the append
itself already moved the footer.

### 4.6 Prev/next-only form (pagination without totals)

Cursor and approximate surfaces cannot render a window. The same
`bz-pagination-bar` renders, from the same attributes minus
`total-pages`: Previous cell, a non-interactive current-page cell
("Page {page}", `aria-current="page"`, no fill — it is a label, not
a destination), Next cell, joined identically. Next is present only
when `has-next` is true; when false it renders in the disabled form
(section 6.4) so the strip width stays stable, with the reason in
the accessible name. Range text requires exact totals and is omitted
here. This is a data-driven form, not a mode attribute: absence of
`total-pages` plus presence of `has-next` selects it, and supplying
both `total-pages` and `has-next` renders the window form and
ignores `has-next`.


## 5. Tokens and icons

### 5.1 Colour tokens (names only; values canonical in seats 1-2)

Components consume semantic tokens through the private alias block
(Phase 1 token architecture). No primitive `--bz-p-*` reference, no
raw hex outside the alias block, no invented token. The complete set
these two components may consume:

| Token | Used for |
|---|---|
| `--bz-surface` | resting cell and load-more fill |
| `--bz-surface-muted` | hover fill (ghost-quiet cells), disabled fill |
| `--bz-surface-inset` | progress track, pressed well |
| `--bz-text` | cell numerals, labels, end-state text, disabled reason |
| `--bz-text-muted` | range text, status line, ellipsis, disabled label |
| `--bz-border-strong` | every cell boundary, load-more boundary |
| `--bz-primary` | current-page fill, progress fill, hover border step |
| `--bz-primary-hover` | current-page hover fill |
| `--bz-on-primary` | current-page numeral and underline |
| `--bz-primary-soft` | hover fill of page cells and load-more |
| `--bz-primary-text` | hover numeral/label, range-text link if host links it |
| `--bz-success-text` | end-state check icon |
| `--bz-danger-text` | error heading, error icon, retry emphasis |
| `--bz-danger-tint` | error panel surface |
| `--bz-warning-text` | stale-results marker icon and text (section 6.6) |
| `--bz-warning-tint` | stale-results marker surface |
| `--bz-focus-inner` | focus ring inner band, 2px (see conflict C4) |
| `--bz-focus-ring` | focus ring outer band, 3px |

Banned here: `--bz-accent` (marigold is star fill only), `--bz-sale`
and `--bz-saved` (no sale or saved semantics in navigation),
`--bz-border` as a cell boundary (decorative hairline only; a control
boundary the reader must find is `--bz-border-strong`), opacity as a
state signal (colour seat rule 7: disabled is surface-muted fill plus
text-muted label plus `aria-disabled` plus a reason, never a fade),
and any disabled/skeleton token invention — none exist in the
canonical set and none may be coined by appliers.

Non-colour tokens: `--bz-space-*` steps named in sections 2 and 4,
`--bz-control-h-min`, `--bz-control-h`, `--bz-radius-sm`,
`--bz-radius-md`, `--bz-radius-pill`, `--bz-border-width-hairline`,
`--bz-border-width-emphasis` (current-page underline thickness and
error panel edge), `--bz-duration-1`, `--bz-duration-2`,
`--bz-ease-standard`, `--bz-ease-linear`, `--bz-period-spinner`,
`--bz-font`. Shadow tokens: none; both components are elevation 0 in
every state. The legacy `--bz-radius` and `--bz-shadow` names are not
read directly (radius seat rule).

Dark mode needs no component-level colour decisions: every token
above has a canonical dark value (seat 2), elevation stays level 0,
and the alias block carries the dark media-query override per the
standalone-dark contract. Current page remains `--bz-primary` fill
with `--bz-on-primary` numeral in dark; the fill is distinguishable
from `--bz-surface` by the seat-2 lightness ladder and by the
underline plus weight cues, never by hue alone.

### 5.2 Icon keys (keys only, never raw SVG or emoji in host API)

| Key | Where | Size | RTL |
|---|---|---|---|
| `chevron-left` | Previous cell (LTR reading direction) | 16px | flip (registry) |
| `chevron-right` | Next cell | 16px | flip (registry) |
| `chevron-down` | load-more resting icon slot | 20px | keep (vertical) |
| `spinner-arc` | load-more pending slot; pagination loading marker | 20px / 16px | keep |
| `check-disc` | load-more end state | 20px | keep |
| `warning-triangle` | error panel, stale marker | 20px / 16px | keep |
| `refresh` | retry control in error state | 18px | keep |

- Hosts never swap chevron keys for RTL; the flip registry mirrors
  `chevron-left`/`chevron-right` and the DOM order (Previous first)
  places Previous at the inline-start edge in both directions
  (icons-core-nav ruling, design integration R1 family).
- The resting load-more icon is `chevron-down`, not `plus`: the
  action continues downward in reading order, and `plus` already
  means add/stepper in this system. The slot is reserved from first
  render so the pending spinner swap moves nothing.
- All icons are `aria-hidden="true"`, `focusable="false"`,
  `currentColor`, stroke per icon geometry seat. Meaning is always
  paired with text or an accessible name; no icon-only meaning
  anywhere except Previous/Next below container 560, where the
  accessible name carries the full label and the chevron direction
  is redundant with strip position.
- Unknown-key fallback (generic dashed square) must never appear in
  these components: the key set above is closed, and the manifest
  `usedBy` entries for these keys gain `pagination-bar` and
  `load-more` in Phase 3.

### 5.3 Typography

| Element | Role | Weight | Notes |
|---|---|---|---|
| Page numeral | `body-sm` (14px) | 400; current 600 | tabular numerals always |
| Previous/Next label | `body-sm` | 600 | never truncated, never uppercase |
| Range text | `small` (13px) | 400 | `--bz-text-muted`; numerals tabular, lakh-grouped |
| Load-more label | button md label (15px) | 600 | count parenthetical tabular |
| Status line | `small` | 400 | `--bz-text-muted` |
| End-state text | `body-sm` | 400 | `--bz-text` |
| Error heading | `body-sm` | 600 | `--bz-danger-text` |
| Error body | `small` | 400 | `--bz-text` |

Bangla line-height floors (typography seat, spacing 10.2) apply via
`min-block-size` growth; no fixed-height text container anywhere.
Letter-spacing is 0 on every string here; no uppercase transform on
any label, Latin or Bangla.

## 6. States

Every state below exists for both components unless marked for one.
State is host-driven through attributes (section 9); components never
enter loading, error, or end on their own timers or observations.

### 6.1 Default

Pagination: cells `--bz-surface` fill, `--bz-text` numeral,
`--bz-border-strong` hairline. Current page: `--bz-primary` fill,
`--bz-on-primary` numeral at weight 600, underline 2px
(`--bz-border-width-emphasis`) with 3px offset in `--bz-on-primary`,
`aria-current="page"`. Three cues (fill, weight, underline) plus the
programmatic current marker; removing colour entirely (greyscale,
forced-colors off, print) still leaves weight and underline.
Load-more: secondary pill as section 4.1, `chevron-down` in slot.

The current-page cell is not a link and not a button: it is a
non-interactive cell carrying `aria-current="page"`. Activating the
page you are already on must not reload, re-fetch, or emit an event.
(The current implementation renders it as a button that no-ops;
that is a defect: a focusable control that does nothing.) It is
therefore not in the tab order. Keyboard users tab Previous, then
each other page, then Next.

### 6.2 Hover (fine pointer only)

All hover rules inside `@media (hover: hover) and (pointer: fine)`;
touch never gets a stuck hover fill.

- Page cell / Previous / Next: fill `--bz-primary-soft`, numeral or
  label `--bz-primary-text`, border steps to `--bz-primary`. Icon
  inherits label colour.
- Current page: fill `--bz-primary-hover`; underline and weight
  unchanged. Hover on current is paint feedback only; the cell stays
  non-interactive and the cursor stays default.
- Load-more: fill `--bz-primary-soft`, border `--bz-primary`, label
  `--bz-primary-text` (buttons seat secondary hover, verbatim).
- Ellipsis, disabled cells, end block: no hover change.
- Transition: background, border, and colour at `--bz-duration-1`
  with `--bz-ease-standard`. Nothing else transitions on hover; no
  lift, no shadow, no translate (radius seat: list items and
  navigation are elevation 0 always).

### 6.3 Active (pressed)

- Filled current cell: no active state (non-interactive).
- Page cells, Previous, Next, load-more: fill steps to
  `--bz-surface-inset` (pressed well) for the press duration; label
  colour unchanged. No scale transform inside the joined strip —
  scaling a cell would open gaps at the shared borders and move
  neighbours. Load-more, as a standalone pill, takes the buttons-seat
  `scale(.98)` active transform under full motion, removed under
  reduced motion with identical end state.
- Activation itself is section 9.4: intent event, host answers.

### 6.4 Focus-visible and disabled

Focus: the seat-7 double ring, external construction, on every
focusable cell and on the load-more control: 2px inner band
`--bz-focus-inner`, 3px outer band `--bz-focus-ring`, 5px total
footprint, following the cell radius (outer strip corners rounded,
inner joins square). `:focus-visible` only; pointer focus shows no
ring. The focused cell raises above neighbours (section 2.3).
Current-plus-focused cannot occur (current is not focusable);
disabled-plus-focused can (below) and the ring still shows.

Disabled forms, by cause:

- **Boundary disabled** (Previous on page 1, Next on last page or
  `has-next` false): the cell remains rendered, in place, at full
  size, so the strip never changes width at the ends of the range.
  Fill `--bz-surface-muted`, label/icon `--bz-text-muted`, border
  `--bz-border-strong` retained. It is not a link (no `href`), not a
  button, not focusable, and carries `aria-disabled="true"` with the
  reason folded into its accessible name ("Previous page, you are on
  the first page"). Removing the cell, or rendering it focusable
  with a native `disabled` attribute that drops it from the tab
  order silently, are both defects; the visible-but-inert cell with
  a stated reason is the disabled-with-reason law applied to
  navigation boundaries. Cursor default, not `not-allowed`: the
  reader has done nothing wrong.
- **Host disabled** (`disabled` attribute on either component, e.g.
  during checkout submission or a filter transaction): same paint,
  every cell inert, `aria-disabled="true"` on the component's
  interactive children, activation emits nothing. If the currently
  focused cell becomes disabled in the same patch, focus moves
  deliberately to the component root (`tabindex="-1"`) — never
  silently to `body` (buttons 6.3 focus rule).
- Load-more has no boundary-disabled form: no next page is the end
  state (section 4.5), never a disabled button. Host-disabled
  load-more keeps its label and count visible with the reason in
  adjacent host text; a disabled load-more with no stated reason is
  a defect (buttons 6.3).

### 6.5 Loading

Pagination loading (`loading` attribute, host fetching the target
page): the strip stays fully rendered with the *previous* page still
marked current — the current marker moves only when the new page's
results are actually presented, never optimistically on click.
Cells take `aria-disabled="true"` and ignore activation (duplicate
navigation lock) but remain focusable so focus is never dropped;
`aria-busy="true"` on the `nav`. A 16px `spinner-arc` marker appears
inline after the range text (reserved space: the range row carries a
16px slot from first render when the host declares the surface can
load in place, so nothing shifts), label and numerals unchanged, no
opacity dimming anywhere. After 1s the host may append still-working
text to the range line; after the Phase 1 long-wait threshold the
host surfaces an escape (cancel / retry) outside the bar. Timeout
routes to the error state, never to an indefinite spinner and never
to a blind automatic retry.

Load-more loading (`state="loading"`): buttons-seat pending pattern
verbatim — label and count preserved, width locked to the resting
measure, `aria-disabled="true"` plus `aria-busy="true"` on the
control, duplicate activation ignored, focus retained on the
control, cursor `progress` on fine pointers. Spinner timing: the
duplicate lock and `aria-busy` apply from activation; the visible
spinner may wait 400ms to avoid flicker on fast appends (buttons
6.4 names load-more as a low-risk action). Status line updates only
when items actually land; it never pre-counts the incoming batch.
Skeleton cards for the incoming batch are host composition in the
grid, geometry-matched to real cards, under the one-busy-container
rule; the component itself renders no skeleton.

Reduced motion: spinner arc is static (motion seat 6.14), and the
still-working text appears at 1s regardless of motion preference, so
the information channel is identical.

### 6.6 Error and stale

Load-more error (`state="error"`): loaded items stay exactly as they
are — an append failure never unloads, reorders, or blanks the list.
The control is replaced by the error panel (section 4.2): 
`warning-triangle` 20px in `--bz-danger-text`, heading template
("Could not load more results"), body template stating effect and
next action ("Your {loaded} shown results are unchanged. Check your
connection and try again."), and a retry control (secondary pill,
`refresh` icon 18px, label "Try again") that emits the same request
event with `reason: "retry"`. Focus: if focus was on the load-more
control when the error lands, focus moves to the retry control in
the same patch. The error is announced once via the host's assertive
region or by the focus move, never both (single-announcement
discipline), and never by toast — toast never carries an actionable
error. Retry is always user-activated; no automatic retry loop, no
countdown, no invented wait.

Pagination error (`error` attribute with host message): the strip
remains visible with the last confirmed page marked current, cells
inert with `aria-disabled="true"`, and an error line below the strip
(`warning-triangle` 16px, `--bz-danger-text`, `small` 600) carrying
the host's specific message plus a host retry action in the
`error-action` slot. The reader keeps their place and their page
context; the failure is attached to the navigation that failed.

Stale (host marks results stale, e.g. sort change failed and the old
order remains — Phase 1 sort ruling): a stale marker chip above the
bar, `--bz-warning-tint` surface, `warning-triangle` 16px and
`--bz-warning-text` label ("Showing previous results"), and the bar
remains fully operable against the stale set. Stale is a warning,
never an error paint, and never colour-only: icon plus words.

### 6.7 Empty, single-page, and out-of-range

- **Zero results / invalid totals:** component renders nothing
  (section 1). No empty bar, no "Page 1 of 0", no disabled strip.
  The host empty state (kind search/filter, reason no-match) owns
  recovery.
- **Single page** (`total-pages="1"`): no strip. Range text renders
  alone if exact totals are supplied ("Showing 1-18 of 18"), because
  the count is still useful information; without totals, nothing
  renders. Load-more with everything loaded is the end state, which
  the host may suppress entirely on a single-batch list.
- **Out of range** (`page > total-pages`, or `page < 1` with a
  present-but-invalid value): renders the out-of-range panel in
  place of the strip: heading template ("This page does not exist"),
  body stating the fact with exact numbers ("Page {page} was
  requested, but there are {totalPages} pages of results."), and
  recovery actions — a link to the last page (from the href
  template) labelled "Go to the last page ({totalPages})" and a host
  slot for a clear-filters action. No silent clamp, no redirect
  performed by the component, no event emitted on render. This is
  the honest rendering of a stale bookmark or a shrunk catalogue.
- **Load-more empty** (`loaded-count="0"`, `total-count="0"`):
  renders nothing; host empty state owns the surface. Load-more
  never renders an end block over an empty list.

### 6.8 State summary matrix

| State | Pagination | Load-more |
|---|---|---|
| default | strip, current filled + underlined | secondary pill, chevron-down |
| hover | primary-soft fill, primary border | primary-soft fill, primary border |
| active | surface-inset pressed well | pressed well + scale(.98) full motion |
| focus-visible | double ring, cell raised | double ring |
| boundary disabled | inert cell, reason in name | n/a — end state instead |
| host disabled | all cells inert, reason adjacent | inert pill, reason adjacent |
| loading | previous current held, cells locked, spinner by range | pending pattern, label held |
| error | strip held inert + error line + retry slot | panel replaces control, items kept, retry |
| stale | warning chip, bar operable | warning chip above, control operable |
| empty/invalid | renders nothing | renders nothing |
| end | Next boundary-disabled | end block replaces control |
| out-of-range | recovery panel, no clamp | n/a |

## 7. Motion

- Hover/active paint transitions: `--bz-duration-1`, 
  `--bz-ease-standard`, colour properties only.
- Load-more active scale and progress-fill inline-size:
  `--bz-duration-1` / `--bz-duration-2`, transform and inline-size
  respectively; progress fill is the sanctioned layout-property
  exception already named in the motion seat.
- Spinner rotation: `--bz-period-spinner`, `--bz-ease-linear`,
  infinite, paused offscreen and on hidden document.
- Nothing else moves. Window changes, current-marker moves, end-state
  replacement, and error-panel replacement are instant swaps
  (`--bz-duration-0`): navigation state must be readable the frame it
  changes, and cell entrance animation would break the fixed-slot
  width contract. No slide, fade, or stagger on append is specified
  here; appended-item entrance, if the host wants it, is grid
  composition under the motion seat's concurrency budget, and the
  default recipe is none.
- Reduced motion (`prefers-reduced-motion: reduce` and the library
  System/Reduce toggle): all durations collapse per motion tokens,
  scale removed, spinner static with still-working text, progress
  steps. End states are pixel-identical to full-motion end states.
- Low-end / frugal mode: identical to reduced motion for these
  components; there is no decorative motion to shed.

## 8. Accessibility

### 8.1 Landmarks and roles

- Pagination: `nav` element with host-overridable `aria-label`
  (default "Pagination"; when a page carries two bars, top and
  bottom, the host must label them distinctly, e.g. "Pagination,
  top of results" — duplicate unlabelled landmarks are a host defect
  the showcase recipe demonstrates against). Page list is `ul`/`li`.
  Current cell: `aria-current="page"`. No `role="navigation"`
  duplication, no toolbar role, no menu semantics: these are links
  in a list, announced as links in a list.
- Load-more: a button or a link, named by its visible label. No
  landmark. Progress bar role only as section 4.4. End block: plain
  text plus host actions; not a status region by itself.
- Range text and status line: plain text. They become announcements
  only through the host live region discipline (8.5).

### 8.2 Keyboard

- Tab order is DOM order: Previous, page cells in ascending order
  (skipping current and ellipsis, which are not focusable), Next.
  Every page is its own tab stop. Roving tabindex is banned here:
  pagination is navigation, not a composite widget, and each page
  must be reachable and activatable independently, including by
  switch and voice control naming the numeral.
- Enter activates links and buttons natively; Space activates the
  button form of load-more and button-form page cells (section 9.3).
  No arrow-key model, no Home/End, no type-ahead: inventing a widget
  keyboard model for a list of links harms more than it helps.
- Focus preservation across page change (in-place host update): if
  focus was on a page cell and the host re-renders the bar, focus
  lands on the new current page's neighbouring control — specified
  as: the cell for the page that was activated is now current and
  non-focusable, so focus moves to the results heading region
  (`tabindex="-1"`, host-owned) when the host also scrolls to the
  results top, or to the Next cell (Previous if Next is boundary-
  disabled) when the host does not scroll. Focus is never dropped to
  `body` and never left on a detached node. Render-once/patch-in-
  place is mandatory: node identity for unchanged cells is preserved
  across attribute changes (Phase 1 focus ruling).
- Load-more append: focus stays on the load-more control (or moves
  to the retry/end successor per sections 6.5-6.6). Focus never
  jumps into the appended batch uninvited; the announcement (8.5)
  tells the reader new items are above the control. Hosts may offer
  a "skip to new results" link in the end-actions/announcement
  composition; the component does not move focus itself.

### 8.3 Accessible names

Whole templates with named placeholders, host-overridable, never
fragment concatenation (Phase 1 i18n ruling):

| Control | Template (English default) |
|---|---|
| Previous | "Previous page" |
| Previous, boundary | "Previous page, you are on the first page" |
| Next | "Next page" |
| Next, boundary | "Next page, you are on the last page" |
| Page cell | "Page {page}" |
| Current cell | "Page {page}, current page" (via `aria-current` plus name) |
| Load-more | visible label is the name; count parenthetical included |
| Retry | "Try again to load more results" |
| Range text | visible text is the content; no separate label |

Visible Previous/Next labels at container 560 and up are part of the
accessible name (label-in-name): the name begins with the visible
word. Icon-only form below 560 uses the same template as the full
name. Numerals inside names follow section 10.2 and are bidi-isolated
in RTL rendering.

### 8.4 Touch and target size

Every interactive cell is at least 44px in both dimensions at every
container width, density, and text scale. Adjacent cells are joined
(shared border), so hit areas abut without overlapping; the joined
exception is the only sub-8px separation in the component. Load-more
is 48px minimum block size. No target is ever reduced to fit a
window, a label, or a digit count — the window slot count and the
ellipsis width absorb pressure instead (sections 2.2, 3.1).

### 8.5 Announcements

One polite live region per list, host-owned, outside the busy
container (Phase 1 ruling). The components emit events; the host
announces. Canonical announcement templates for the recipe:

- Page change settled: "Page {page} of {totalPages}. Showing
  {from}-{to} of {total} results."
- Batch appended: "{batch} more results loaded. Showing {loaded} of
  {total}."
- End reached (appended with the final batch announcement, not a
  second announcement): "… You have seen all {total} results."
- Load-more error: assertive, once: "Could not load more results.
  Your {loaded} shown results are unchanged." (Or focus move to
  retry instead; never both, section 6.6.)
- Loading itself is not announced; `aria-busy` carries it. Repeated
  activation while loading announces nothing and does nothing.

### 8.6 Forced colors

Per focus seat section 9.1, extended to load-more:

| Element | Forced-colors mapping |
|---|---|
| Page / Previous / Next cells | `ButtonFace` fill, `ButtonText` label/icon, `ButtonBorder` border |
| Current page | `Highlight` fill, `HighlightText` numeral, bold, underline retained |
| Boundary / host disabled | `GrayText` label/icon, `ButtonBorder` border, no fill change |
| Ellipsis, range text, status line | `CanvasText` |
| Load-more control / retry | `ButtonFace` / `ButtonText` / `ButtonBorder` |
| Progress track / fill | track `Canvas` with `ButtonBorder` border; fill `Highlight` |
| End block icon | `CanvasText` (check shape plus words carry meaning) |
| Error panel | `Canvas` fill, `CanvasText` text, 2px `CanvasText` border; icon `CanvasText` |
| Stale chip | `Canvas` fill, `CanvasText` border and text, icon retained |
| Focus | `Highlight` outline per focus seat; never removed |

`forced-color-adjust: none` is banned in both components; nothing
here is a swatch or product art. Shadows are already absent, so no
shadow-to-border substitution is needed.


## 9. API

Phase 1 grammar throughout: closed attribute types, one copied parser
per type, invalid renders unavailable/nothing and never a default
choice, no data defaults ever, every attribute has a camelCase
property with pre-upgrade capture, controlled state, named slots
only, private internals. Presentational/mechanical defaults only
where listed.

### 9.1 bz-pagination-bar attributes and properties

| Attribute | Property | Type | Default | Meaning |
|---|---|---|---|---|
| `page` | `page` | int, 1-based | none — absent renders nothing | Current page. Controlled: activation never writes it. |
| `total-pages` | `totalPages` | int, at least 1 | none | Exact page count. Absent with `has-next` selects prev/next-only form. |
| `total-items` | `totalItems` | count, at least 0 | none | Exact item count for range text. |
| `page-size` | `pageSize` | int, at least 1 | none | Items per page; with `total-items` derives range endpoints. |
| `loaded-count` | `loadedCount` | count | none | Hybrid only: items appended so far; range text uses it when present. |
| `has-next` | `hasNext` | boolean presence | absent = false | Cursor/approximate surfaces only. |
| `count-kind` | `countKind` | enum `exact` / `approximate` | `exact` when totals present | `approximate` suppresses exact range text and last-slot derivation from totals. |
| `href-template` | `hrefTemplate` | url template | none | One `{page}` placeholder; presence makes cells real anchors. |
| `label` | `label` | string | "Pagination" | `nav` aria-label. |
| `previous-label` | `previousLabel` | string | catalog | Visible + accessible Previous text. |
| `next-label` | `nextLabel` | string | catalog | Visible + accessible Next text. |
| `page-label` | `pageLabel` | template | catalog | "Page {page}" template. |
| `range-label` | `rangeLabel` | template | catalog | "Showing {from}-{to} of {total}" template. |
| `loading` | `loading` | boolean presence | absent | Section 6.5. |
| `disabled` | `disabled` | boolean presence | absent | Section 6.4 host-disabled. |
| `error` | `error` | string | none | Host error message; presence renders section 6.6. |
| `stale` | `stale` | boolean presence | absent | Section 6.6 stale marker. |
| `numerals` | `numerals` | enum `latn` / `beng` | locale-derived | Section 10.2. |

Validation: non-integer, negative, or zero `page`/`total-pages`/
`page-size` renders nothing (invalid data, section 1), except a
present `page` greater than a valid `total-pages`, which renders
out-of-range (6.7) because the data is coherent and the reader needs
recovery. `total-items` inconsistent with `total-pages` and
`page-size` (range endpoints beyond the total) suppresses range text
only; the strip still renders. The component never derives
`total-pages` from `total-items`/`page-size` on its own: derivation
is host arithmetic, and a component that guesses a last page from
approximate inputs invents a destination.

### 9.2 href-template contract

- Exactly one `{page}` placeholder, substituted with the Latin-digit
  page integer, URL-encoded. Zero or multiple placeholders: template
  is invalid, cells render in button form, and the defect is
  validator-visible in the showcase; the component does not guess.
- Allowlisted forms: relative URLs (`/category/shoes?page={page}`,
  `?page={page}`, `shoes/{page}`) and absolute `https:` URLs.
  `javascript:`, `data:`, protocol-relative, and credential-bearing
  URLs are rejected to button form. Host content is escaped data;
  the template is never evaluated as markup.
- Canonical page-1 omission: when the placeholder is the entire value
  of a `page` query parameter and the target is page 1, the
  generated href omits the parameter (`/category/shoes`, preserving
  other parameters and their order). Path-segment templates
  (`/category/shoes/{page}`) always substitute, including page 1,
  because omitting a path segment changes the route shape; hosts
  wanting canonical omission use the query form.
- Every generated href is a real, crawlable URL for that page of the
  current filtered/sorted set. Filter, sort, and query preservation
  is entirely in the host template; the component adds, removes, and
  reorders nothing else. Tracking parameters are host policy, never
  added by the component.
- `rel="prev"` / `rel="next"` on the Previous/Next anchors. Page
  cell anchors carry no `rel`. Current cell is not an anchor.
- Anchor activation still emits the intent event first (9.4); if the
  host cancels it, the component prevents the navigation. Uncancelled,
  the browser navigates — full page load, host router, or host
  interception are all conforming, provided the URL and the rendered
  page agree afterwards.

### 9.3 Button form

Without a valid `href-template`, cells are `button type="button"`
with identical paint, names, and states. This form is for embedded,
non-URL surfaces (a reviews block inside a product page, an account
list). On public listing surfaces the anchor form is mandatory in the
recipe; button-form pagination on a crawlable surface is a host
defect, because it breaks shareability, middle-click, and indexing
in one move.

### 9.4 Events

Grammar `bz-entity-verb`, literal names only, bubbles and composed,
identity first and unlocalised, no-op suppression, cancelable only
where the host may veto.

| Event | Cancelable | Detail |
|---|---|---|
| `bz-page-change` | yes | `{ page, previousPage, totalPages, href }` — `href` is the generated URL or `null` in button form; `totalPages` is `null` in prev/next-only form |
| `bz-load-more-request` | yes | `{ loadedCount, totalCount, nextPage, reason }` — `totalCount`/`nextPage` `null` when unknown; `reason` is `"initial"` or `"retry"` |

- `bz-page-change` fires on activation of Previous, Next, or a page
  cell, before any navigation. It never fires for the current page,
  a boundary-disabled cell, a host-disabled bar, or during loading
  (no-op suppression). The component does not write `page` itself;
  the host answers by navigating or by setting `page` (and the
  results) after its fetch. If the host neither navigates nor
  updates, the bar correctly continues to show the old page: the
  component never lies about which page is presented.
- The legacy event name `bz-page-change` and its `page` field are
  retained from the current component; `previousPage`, `totalPages`,
  and `href` are additive. Renaming at the breaking release is
  unnecessary because the name already fits the grammar; dual-emit
  is banned.
- `bz-load-more-request` fires on activation in idle and error
  (retry) states only. The host answers by setting `state="loading"`,
  then `state="idle"` with updated `loaded-count`, `state="end"`, or
  `state="error"` with a message. The component never appends,
  fetches, or observes scroll.
- No lifecycle events (no `bz-pagination-ready`, no scroll or
  impression events). No event detail contains localised strings,
  prices, or user data; page numbers and counts only.

### 9.5 bz-load-more attributes and properties

| Attribute | Property | Type | Default | Meaning |
|---|---|---|---|---|
| `state` | `state` | enum `idle` / `loading` / `end` / `error` | `idle` | Host-driven presentation state. Invalid value renders nothing. |
| `loaded-count` | `loadedCount` | count | none | Items in the DOM; status line and progress numerator. |
| `total-count` | `totalCount` | count | none | Exact total; absent or approximate suppresses progress. |
| `count-kind` | `countKind` | enum `exact` / `approximate` | `exact` when total present | As pagination. |
| `batch-size` | `batchSize` | int, at least 1 | none | Nominal next batch; label count is `min(batchSize, total - loaded)` when both known. |
| `next-page` | `nextPage` | int, 1-based | none | Page the next batch represents; echoed in the event. |
| `href` | `href` | url allowlisted | none | Next-page URL; presence makes the control an anchor. |
| `label` | `label` | template | catalog | "Load more" / "Load more ({count} more)" templates. |
| `status-label` | `statusLabel` | template | catalog | "Showing {loaded} of {total}" template. |
| `end-label` | `endLabel` | template | catalog | End-state template. |
| `error-message` | `errorMessage` | string | catalog generic | Specific host message for the error body. |
| `retry-label` | `retryLabel` | string | catalog | Retry control label. |
| `disabled` | `disabled` | boolean presence | absent | Host-disabled, reason adjacent (6.4). |
| `stale` | `stale` | boolean presence | absent | Stale marker above the control. |
| `numerals` | `numerals` | enum `latn` / `beng` | locale-derived | Section 10.2. |

Slots: `end-actions` (host escape actions in the end state) on
load-more; `error-action` (host retry/escape beside the pagination
error line) on pagination-bar. Named slots only; no default slot, no
slotted page cells, no host-supplied markup inside the strip. String
catalog property (`strings`) follows the Phase 1 i18n tiers: strings
property, then label attributes, then built-in defaults.

## 10. Bangla, numerals, and RTL

### 10.1 Bangla

- Default catalog strings ship in English and Bangla. Canonical
  Bangla defaults (hosts may override via catalog; layout is
  designed against these lengths):

| Key | English | Bangla |
|---|---|---|
| previous | Previous | আগের |
| next | Next | পরের |
| page | Page {page} | পৃষ্ঠা {page} |
| range | Showing {from}-{to} of {total} | {total}টির মধ্যে {from}-{to} দেখানো হচ্ছে |
| load-more | Load more | আরও দেখুন |
| load-more-count | Load more ({count} more) | আরও দেখুন (আরও {count}টি) |
| status | Showing {loaded} of {total} | {total}টির মধ্যে {loaded}টি দেখানো হচ্ছে |
| end | You have seen all {total} results | সব {total}টি ফলাফল দেখা হয়েছে |
| end-unknown | No more results | আর কোনো ফলাফল নেই |
| retry | Try again | আবার চেষ্টা করুন |
| error-heading | Could not load more results | আরও ফলাফল লোড করা যায়নি |
| pagination label | Pagination | পৃষ্ঠা নির্বাচন |

- Bangla labels are never truncated. Previous/Next cells grow
  inline; the strip wraps per section 2.5 before any label is cut.
  Button-label truncation is banned library-wide (spacing 10.3).
- Line-height floors per typography seat; cells use
  `min-block-size` so Bangla conjuncts and vowel signs never clip.
- Locale resolution: `lang` attribute, ancestor `lang`, document
  `lang`, English (Phase 1). Language and numerals are decoupled.

### 10.2 Numerals

- Default: Bengali digits for prose counts (range text, status line,
  end text, load-more count) when locale is Bangla; Latin digits
  otherwise. Page-slot numerals follow the same `numerals` setting:
  they are counts in navigation, not identifiers, prices, OTP, or
  phone numbers, so the typography seat's Latin-for-IDs rule does
  not apply. This is a decision of this seat, flagged as conflict
  C6 for the audit seats because the typography seat does not name
  page numerals explicitly.
- URLs, hrefs, event details, and attribute values are always Latin
  digits and ASCII. Bengali digits in an incoming `page` attribute
  are normalised on parse (Phase 1 input normalisation) and the
  property reflects the integer; the component never writes Bengali
  digits into a URL.
- Grouping: lakh grouping for counts of 1,000 and above in both
  numeral systems (1,240 / ১,২৪০; 1,00,000 / ১,০০,০০০). Page numbers
  are not grouped (page 1000, not 1,000) because they are addresses,
  and grouping inside a 44px cell invites misreading.
- Tabular numerals everywhere a number can change in place.

### 10.3 RTL

- Logical properties only: `margin-inline-start` overlap,
  `padding-inline`, `inset-inline` where needed. No physical
  `left`/`right` in either component; validator grep applies.
- DOM order is Previous, pages ascending, Next in both directions.
  In RTL the strip mirrors: Previous at the right (inline-start),
  page numbers ascending right to left, Next at the left. Chevrons
  flip via the registry; hosts never swap keys. `chevron-down`,
  `spinner-arc`, `check-disc`, `warning-triangle`, and `refresh`
  never flip.
- Numbers, ranges, and counts are bidi-isolated (`unicode-bidi:
  isolate` on numeral spans) so an RTL sentence cannot reorder
  "25-48 of 1,240" into a different claim.
- Progress fill grows from inline-start (right in RTL). The
  load-more control, status line, and end block centre identically.
- Keyboard order follows DOM order, which is visual order in both
  directions; there is no arrow-key model to mirror (8.2).

## 11. Host composition recipe (Patterns)

This section is the recipe Phase 1 ordered documented; it is host
obligation, not component behaviour.

1. **Public listing (search/category/seller):** pagination-bar with
   href-template is always present, from the first batch, at every
   width. Below container 768 the hybrid adds load-more above the
   bar as the primary continuation control; the bar remains the
   crawlable, shareable form. Desktop may omit load-more. Every page
   is crawlable even under mobile load-more: the bar's anchors and
   the load-more anchor href expose every next page to crawlers.
2. **Hybrid append:** activating load-more appends the next page's
   items, updates `loaded-count` on both components, advances the
   bar's `page` to the last loaded page, and `replaceState`s the URL
   to that page with the first appended item's id as the anchor
   fragment. Nothing auto-loads near the footer; the footer is
   reachable after every batch and stays reachable. Prefetch of the
   next batch is allowed on intent (hover/focus of the control) or
   idle only, never on save-data or slow networks, and prefetched
   content is never inserted without activation.
3. **Back and scroll restoration:** the host caches batches keyed by
   results URL plus filter hash. Back returns to the exact appended
   depth and scroll position; forward likewise. A fresh navigation
   to a page URL renders that page alone (not pages 1..N appended),
   with load-more continuing from there.
4. **Appended DOM cap:** the recipe cap is 10 batches or 240 items,
   whichever comes first; beyond it load-more is replaced by the
   pagination bar alone with a "Continue on page {n}" anchor. The
   cap is a recipe constant hosts may lower for low-end surfaces;
   virtualisation is rejected (Phase 1) because it breaks find-in-
   page, screen-reader browsing, and scroll restoration.
5. **Sort/filter change:** resets to page 1, scrolls to results top,
   keeps focus on the control that caused it, one announcement
   (Phase 1 sort ruling). The bar re-renders from new totals; stale
   marker shows only while old results remain presented.
6. **Personal/embedded lists:** load-more alone (orders,
   notifications, wishlist, Q&A), batch sizes per section 1, end
   state with escape actions, error keeps loaded items. Pagination
   alone where the list is goal-directed and deep-linkable (order
   history with many pages is host choice; either presentation
   conforms if the state model holds).
7. **Two bars:** top and bottom bars on one surface share attributes
   and distinct `label` values; activating either updates both.
   Load-more appears once, at the end of the list.

## 12. Acceptance checks for appliers

Measurable, automatable unless marked manual. IDs are stable for the
audit seats. "Container" means `bz-shell` inline size in the showcase
fixture; viewports 320 / 360 / 390 / 768 / 1024 / 1440 unless stated.

Window and anatomy:

- PG-01. For T in {1,2,5,6,7,8,9,24,100,1000} and every C in 1..T,
  rendered slot sequence equals section 3.2 exactly, at S=7 and S=5.
  No ellipsis hides exactly one page in any case.
- PG-02. Slot count is constant across C for fixed T,S (T>S), and the
  strip's block size is identical at every C.
- PG-03. Every interactive cell measures at least 44x44px at
  containers 280, 320, 360, 560, 900, in English and Bangla, at 100%
  and 200% text. No horizontal page scroll at any of these widths,
  LTR or RTL.
- PG-04. Current cell is non-interactive (no link, no button, not in
  tab order), carries `aria-current="page"`, weight 600, underline,
  and primary fill; greyscale screenshot still identifies it.
- PG-05. Previous on page 1 and Next on last page render inert, full
  size, `aria-disabled="true"`, reason in accessible name; strip
  width equals the width at a middle page of the same form class.
- PG-06. Ellipsis cells are non-focusable, `aria-hidden` glyph, no
  hover paint change, 24px wide (16px below container 360).
- PG-07. Joined joins measure a single 1px line at 200% zoom
  screenshot; outer corners radius 8px, inner joins square; focus
  ring on any cell is fully visible, 5px footprint, unclipped by
  neighbours.

State and honesty:

- PG-08. Absent page, absent totals without has-next, invalid totals,
  and T=0 each render no strip and no range text. T=1 renders range
  text only when exact totals are present.
- PG-09. page > T renders the out-of-range panel with exact numbers
  and a last-page link; the `page` attribute is unchanged after
  render and no event fires.
- PG-10. Activation emits exactly one `bz-page-change` with correct
  `page`, `previousPage`, `totalPages`, `href`; the component does
  not write its own `page` attribute; host cancellation prevents
  anchor navigation. Current/boundary/loading/disabled activations
  emit nothing.
- PG-11. href-template: `{page}` substituted Latin-digit; page-1
  query omission preserves other parameters and order; `javascript:`
  and protocol-relative templates fall back to button form; zero or
  two placeholders fall back to button form.
- PG-12. Loading holds the previous current marker, locks cells
  without dropping focus, sets `aria-busy`, dims nothing (computed
  opacity 1 on every cell), and the range-row spinner slot causes
  zero layout shift (strip and range bounding boxes unchanged).
- PG-13. Approximate count-kind renders no exact range text and no
  last-page slot derived from totals; prev/next-only form renders
  from has-next alone.

Load-more:

- LM-01. Control measures at least 48px block, `min(100%, 320px)`
  inline, pill radius, secondary paint in default/hover/active;
  never primary or sale fill in any state.
- LM-02. Label count equals `min(batch-size, total - loaded)` when
  exact, is absent when the remainder is unknown, and is preserved
  verbatim through loading; width during loading equals resting
  width within 1px.
- LM-03. Progress bar present only with exact total and loaded;
  `aria-valuenow/max` and valuetext match the status line; fill
  fraction equals loaded/total within 1px at three sample points.
- LM-04. End state replaces the control (no disabled button in DOM),
  states the exact total when known, and renders slotted actions at
  44px targets. Empty list renders nothing.
- LM-05. Error state keeps a host list fixture byte-identical,
  renders the panel with specific message and retry, moves focus
  from control to retry, and retry emits `bz-load-more-request` with
  `reason: "retry"`. No automatic retry occurs over 10s idle.
- LM-06. With `href`, the control is an anchor to the next page and
  works with JavaScript disabled in the showcase fixture; host
  cancellation of the request event prevents navigation. Without
  `href` it is a button. Paint is identical.
- LM-07. No IntersectionObserver, scroll listener, fetch, or timer
  in either component file (validator grep). Activation is the only
  path to a request event.

Shared:

- SH-01. Keyboard-only walk: tab order equals DOM order, every stop
  shows the double ring, Enter/Space activate per form, focus never
  lands on `body` across page change, loading, error, end, and
  host-disable transitions (scripted focus assertions).
- SH-02. Announcements: exactly one polite announcement per settled
  page change and per appended batch, matching section 8.5
  templates; error announced once or focus-moved, never both.
- SH-03. Bangla fixture at container 320: no truncated label, no
  clipped conjunct (manual screenshot review), Bengali numerals in
  prose counts and page slots under `numerals="beng"`, Latin digits
  in every generated href and event detail.
- SH-04. RTL fixture: strip mirrors, Previous at inline-start,
  chevrons flipped by registry with unchanged keys in code, range
  text order preserved by bidi isolation, progress fills from
  inline-start.
- SH-05. Forced-colors fixture: mapping table section 8.6 verified
  by computed style where the platform exposes it and by screenshot
  otherwise; `forced-color-adjust: none` absent (grep).
- SH-06. Reduced-motion fixture: durations collapse, spinner static
  with still-working text at 1s, no scale, end states identical to
  full-motion screenshots.
- SH-07. Dark fixture: all paint from canonical dark tokens; current
  page identified by fill plus underline plus weight in greyscale
  conversion of the dark screenshot.
- SH-08. Token discipline: no raw hex outside alias blocks, no
  `--bz-p-*` reference, no `--bz-accent`/`--bz-sale`/`--bz-saved`,
  no opacity state signal, no physical left/right properties, no
  emoji (validator greps, zero hits).
- SH-09. Icon discipline: only the seven keys of section 5.2 are
  embedded; manifest `usedBy` updated for both files; unknown-key
  fallback never rendered in fixtures.
- SH-10. Hybrid recipe fixture: bar present from first batch, append
  updates both components and `replaceState` URL with anchor id,
  footer reachable after each batch, back restores depth and scroll,
  DOM cap replaces load-more with pagination continuation.

## 13. Conflicts flagged for reconciliation

- C1. Current-page construction. Radius seat section 6 describes
  selection as an inset 2px ring plus weight and underline, naming
  pagination; focus seat 6.7 and 9.1 describe current page as
  primary fill plus bold (Highlight in forced colors). This spec
  follows the focus seat (fill + weight 600 + underline), because a
  ring-only current cell inside a joined strip is indistinguishable
  from a hovered cell at a glance. Seat 97 to ratify or reverse;
  appliers build the fill form meanwhile.
- C2. Cell radius. Radius seat maps page buttons to
  `--bz-radius-sm` (8px). The joined strip keeps 8px on outer
  corners only; inner joins are square by construction. Buttons seat
  sizes use 10px radius for sm/md, which matches neither; pagination
  follows the radius seat, load-more follows the radius seat's pill
  mapping for load-more. Seat 85/97 to confirm the joined-corner
  reading.
- C3. Focus ring geometry. Buttons seat 6.2 specifies a 2px inner
  plus 2px outer ring (4px footprint, shadow-only); focus seat
  specifies 2px inner plus 3px outer (5px, outline-based) and
  reserves geometry ownership. This spec follows the focus seat
  everywhere, including load-more. Radius seat section 7 (4px) is
  likewise superseded for these components.
- C4. Focus inner token name. Colour seats name `--bz-focus-inner`;
  focus seat names `--bz-focus-ring-inner`. This spec uses the
  colour-seat name per the canonical-source ruling. Seat 85 alias
  reconciliation must pick one name library-wide; appliers alias
  whichever survives without changing paint.
- C5. Spinner period. Buttons seat 6.4 says 0.8s rotation; motion
  seat tokens `--bz-period-spinner` at 900ms. This spec uses the
  motion token. One library-wide value to be ratified by seat 97.
- C6. Page-numeral script. Typography seat ratifies Bengali digits
  for prose counts/dates and Latin for price/OTP/phone/IDs, without
  naming page numerals. This spec treats page numerals as counts
  (locale numerals, `numerals` attribute to override). Audit seats
  to ratify; the attribute makes reversal a default change, not a
  redesign.
- C7. Disabled paint. Buttons seat 6.3 names `--bz-disabled-fill`
  and `--bz-disabled-text`; colour seat rule 7 explicitly creates no
  disabled tokens and prescribes surface-muted fill, text-muted
  label, `aria-disabled`, and a reason. This spec follows the colour
  seat (canonical values) and coins no tokens.
- C8. Compact window versus minimum container. Phase 1 fixes 5
  compact slots and spacing fixes 44px targets with no horizontal
  scroll from a 280px container; separate cells cannot satisfy all
  three (336px needed). The joined construction plus a 16px ellipsis
  below container 360 satisfies all three exactly at 280px. If seat
  97 rejects joined pagination, one of the three Phase 1 numbers
  must move; this spec recommends moving none.
- C9. Existing component defects removed by this spec, for the
  migration table: 40px/36px targets below the 44px floor; text
  glyph chevrons instead of icon keys; self-mutating `page`
  attribute (uncontrolled); silent clamping of out-of-range page;
  current page as a no-op button; opacity disabled paint; invented
  defaults (page 1, total 1) rendering a bar from no data; viewport
  media query instead of named container query; no href form, no
  range endpoints, no loading/error/end states.
