# BazaarUI — `bz-category-rail` and `bz-category-menu` redesign specification

Phase 2 design specification, seat 26 of 100. Design only; no product
code is changed by this document.

Grounding: `docs/redesign/research-integration.md` (category-rail,
header/navigation IA, keyboard, screen-reader, API and event grammar,
Bangla i18n, RTL, loading, error, honesty and verification sections),
`docs/redesign/design-integration.md` batches 1-2 (foundations and
icons), and the sibling `pattern-results-page.md` section 4. Layout
measurements are from `spacing-layout.md`. Colour is referenced by
semantic token name only; canonical values live in `colour-light.md`
and `colour-dark-cvd.md` and nowhere else. Icons are referenced by
registry key only. Zero emoji anywhere in this specification,
including demo data, labels and state markers.

## 0. Decisions this slice makes

1. **Two components, one data family.** `bz-category-rail` is the
   redesigned existing component (tile, chip and list presentations).
   `bz-category-menu` is the one new standalone component Phase 1
   proposed for the header category mega-menu. They share the item
   schema, the 21 `cat-` icon keys, the tint assignment and the
   selected-state law, so a category looks and behaves the same in
   the rail, the sidebar list and the menu. The header owns the
   sticky host and slots the menu; it does not own menu internals.
2. **Semantics are chosen by `mode`, not by presentation.** This
   confirms and refines the question `pattern-results-page.md`
   section 16 item 11 left to this seat. Both variants from Phase 1
   still exist, but they are semantic modes, and either presentation
   can carry either mode:
   - `mode="navigation"` (default): category destinations. Items are
     real anchors with allowlisted hrefs, `All` first where an
     unconstrained state exists, exactly zero or one
     `aria-current="true"`, every link a tab stop, no roving
     tabindex, no selection event. This is the results-page rail,
     the home tile grid and the sidebar list.
   - `mode="filter"`: in-place single-select refinement where the
     host routes without navigation. Items are buttons in a
     `radiogroup`, one roving tab stop, arrows move focus only,
     Enter or Space commits, and committing emits
     `bz-category-select`. This is the Phase 1 chip-filter variant.
   The two modes are never mixed inside one instance, and a rail and
   a category facet group never co-exist for the same state
   (results-page section 4). Multi-select category faceting is a
   filter-panel facet group, never this component.
3. **Selected is ring plus weight plus check, never a filled icon,
   never fill alone.** Per the design-integration ruling, the
   selected category in every presentation and both modes carries:
   a 2px inset ring in `--bz-primary`, label weight 700, a `check`
   badge, and the matching ARIA state (`aria-current` or
   `aria-checked`). The category glyph stays outline in both states;
   no `cat-` key has a `-fill` variant. The tile tint does not
   strengthen, the chip does not take a solid primary fill, and
   selection survives greyscale. This diverges from
   `badges-chips.md` 4.9/6.4 and `pattern-results-page.md` section 4
   (solid fill, no check); see Conflicts C1.
4. **The menu is disclosure navigation, never a `menu` role.**
   Category rows with children are disclosure buttons
   (`aria-expanded`) controlling a child-link region; rows without
   children are plain links. No `role="menu"`, no `menuitem`, no
   type-ahead. One panel at a time on the overlay stack, Escape
   returns focus to the trigger, click and hover-intent open on
   desktop, first tap opens on touch.
5. **Controlled state, no data defaults.** The host owns items,
   counts, hrefs and the selected `value`. The component never
   invents categories, never injects an `All` item, never derives a
   count, and never changes `value` by itself: in filter mode it
   emits an intent and repaints only when the host sets `value`.
   Absent or empty items render the empty state; the current file's
   six demo categories and emoji icons are deleted, not migrated.
6. **Render once, patch in place.** Selection, count, disabled and
   overflow changes patch nodes; the rail never re-renders its list
   on state change, so focus, scroll position and live regions
   survive (Phase 1 cross-cutting law, category rail named).
7. **Honesty law.** Counts are exact host integers or absent, never
   compacted, never estimated. A zero count does not disable a
   category by itself; disabling requires a host-asserted reason.
   No prices, deadlines, stock or delivery claims appear anywhere
   in either component.

## 1. Shared item model and icon keys

### 1.1 Item schema (both components)

| Field | Type | Rule |
|---|---|---|
| `id` | string, required | Stable, unlocalised identity. Echoed in events; matched against `value`. Never the label. Duplicate ids: first wins, later duplicates are dropped and fail validation in demo data. |
| `label` | string, required | Visible text, host-localised. Rendered as text, bidi-isolated. An item with an empty label is dropped. |
| `iconKey` | string, optional | Registry key only, from section 1.2 or `categories` for the `All` item. Raw SVG, text glyphs and emoji are invalid values. Unknown key renders the registry `generic` fallback and keeps the label; it never breaks the control. |
| `href` | string | Required in navigation mode and in the menu; ignored in filter mode. Allowlist: same-site relative paths and `https:` URLs. Anything else renders the item disabled-with-reason (section 5) and fails validation in demo data. No `target` is ever set by the component. |
| `count` | integer, optional | Exact count, 0 or greater. Absent omits the number entirely. Negative or non-integer counts are omitted, never clamped to zero. Rendered tabular, never compacted. |
| `disabled` | boolean, optional | Host-asserted unavailability. Requires `disabledReason`. |
| `disabledReason` | string | Required when `disabled` is true; shown in the accessible name and, in list and menu presentations, as visible text. Missing reason falls back to the catalog unavailable string and fails validation in demo data. |
| `tint` | enum `1`..`6`, optional | Light-theme tint slot override. Default is the per-key assignment in section 1.2. Tint is decorative; a host may reassign wholesale but may never encode state, rank or selection in tint. |
| `children` | array, menu only | Subcategory items `{ id, label, href, count?, disabled?, disabledReason? }`. One level only; nested children are ignored. Ignored by the rail. |

Caps (spec decisions for the API manifest): at most 64 rail items,
64 menu categories and 24 children per category. Items beyond the
cap are not rendered and fail validation in demo data; the cap is a
memory and tab-stop guard, not a merchandising rule. Host order is
authoritative and is never re-sorted, in either component, open or
closed.

`All` is a host-supplied first item, conventionally
`id: "all"`, `iconKey: "categories"`, label from the host catalog
(English "All", Bangla draft in section 9). The component does not
inject it, does not move it, and does not treat `value` absence as
`All` selected: absent `value` means no item is current, which is
the correct state on a category page whose sibling rail has no
unconstrained destination.

### 1.2 The 21 category keys, labels and tint assignment

All 21 delivered `cat-` keys (9 from `icons-category-a.md`, 12 from
`icons-category-b.md`) are embeddable by both components. Every key
is outline-only, `rtl: keep`, decorative beside its label, drawn in
`currentColor`. Tint assignment is copied from the two icon specs:
light slot is a `--bz-cat-1`..`--bz-cat-6` token; dark source is a
named recipe from `colour-dark-cvd.md` section 5.2, carried in the
alias block as private `--_cat-*` values. Until seat 85 extends the
dark recipe set, borrowed recipes below are exact; appliers invent
no hue, mix or hex (Conflicts C5).

| Key | English label | Bangla label (draft) | Light tint | Dark recipe source |
|---|---|---|---|---|
| `cat-phone` | Phone | ফোন | `--bz-cat-1` river | electronics (borrowed) |
| `cat-fashion` | Fashion | ফ্যাশন | `--bz-cat-4` clay | fashion |
| `cat-home-living` | Home Living | হোম ও লিভিং | `--bz-cat-6` sand | home |
| `cat-beauty` | Beauty | রূপচর্চা | `--bz-cat-3` marigold pale | beauty |
| `cat-grocery` | Grocery | মুদি বাজার | `--bz-cat-2` paddy | grocery |
| `cat-electronics` | Electronics | ইলেকট্রনিক্স | `--bz-cat-5` sky | electronics |
| `cat-computer` | Computer | কম্পিউটার | `--bz-cat-6` sand | home (borrowed) |
| `cat-appliance` | Appliance | গৃহস্থালি যন্ত্র | `--bz-cat-1` river | electronics (borrowed) |
| `cat-furniture` | Furniture | আসবাবপত্র | `--bz-cat-4` clay | fashion (borrowed) |
| `cat-sports` | Sports | খেলাধুলা | `--bz-cat-1` river | sports |
| `cat-toys` | Toys | খেলনা | `--bz-cat-2` paddy | kids (borrowed) |
| `cat-books` | Books | বই | `--bz-cat-3` marigold pale | books |
| `cat-automotive` | Automotive | যানবাহন | `--bz-cat-4` clay | electronics (borrowed) |
| `cat-health` | Health | স্বাস্থ্য | `--bz-cat-5` sky | grocery (borrowed) |
| `cat-baby` | Baby | শিশু পণ্য | `--bz-cat-6` sand | fashion (borrowed) |
| `cat-pet` | Pet | পোষা প্রাণী | `--bz-cat-1` river | home (borrowed) |
| `cat-tools` | Tools | যন্ত্রপাতি | `--bz-cat-2` paddy | electronics (borrowed) |
| `cat-jewellery` | Jewellery | গহনা | `--bz-cat-3` marigold pale | beauty (borrowed) |
| `cat-shoes` | Shoes | জুতা | `--bz-cat-4` clay | kids (borrowed) |
| `cat-bags` | Bags | ব্যাগ | `--bz-cat-5` sky | fashion (borrowed) |
| `cat-watches` | Watches | ঘড়ি | `--bz-cat-6` sand | electronics (borrowed) |

Label pairs are illustration and showcase defaults only; the host
owns the strings it passes. The nine Bangla labels from slice A are
copied from that spec; the twelve slice-B labels and every other
Bangla string in this file are drafts requiring Bangla-speaker
review before they ship as built-in defaults (Phase 1 i18n law:
never Banglish, never machine-guessed into production). The key
spelling `cat-jewellery` is closed vocabulary and is never
"corrected".

Core keys used by this slice, by name only: `categories` (All item
and menu trigger), `check` (selected badge), `chevron-down`
(trigger and mobile accordion), `chevron-left` / `chevron-right`
(scroll arrows and menu inline-next marker, directional, they flip
in RTL), `close` (mobile sheet close), `error-cross` (error state),
`generic` (unknown-key fallback). No other icon keys are embedded.

### 1.3 Tint and icon colour law

- Tile and menu discs carry the tint; chip and list rows do not
  (chip fill is `--bz-surface`, list row fill is transparent on its
  panel). Tint appears nowhere else: not on labels, counts, rings
  or the menu panel.
- Icon colour on tint: `--bz-primary-text` in light theme,
  `--bz-text` in dark theme, per `icons-category-a.md` section 1
  and `colour-light.md` section 4. Label is `--bz-text` in both.
  This overrides slice B's text-token-in-both-themes note
  (Conflicts C4).
- The `All` disc is `--bz-primary-soft` with a `--bz-primary-text`
  `categories` glyph in light theme; in dark theme the disc is
  `--bz-primary-soft` and the glyph `--bz-primary-text`. It is the
  one disc that is not a category tint, because `All` is not a
  category.
- Greyscale test: with labels covered and tints rendered grey, all
  21 silhouettes remain nameable and no tile reads as more
  important than another; the tint bands (light L* 90.5-93.5, dark
  L* 20.8-21.1) guarantee the second half, the icon specs guarantee
  the first.

## 2. `bz-category-rail` anatomy and exact measurements

All measurements are `spacing-layout.md` values. Container queries
own layout; thresholds are exactly the allowlist
360 / 400 / 480 / 560 / 768 / 900 / 1024 / 1200. The component
contains no viewport width query.

### 2.1 Presentations

`variant="tile"` (default), `variant="chip"` or `variant="list"`,
chosen by the host. `layout="auto"` (default), `layout="scroll"`,
`layout="grid"` (tile only) or `layout="wrap"` (chip only) refines
overflow behaviour. Invalid `variant` or `layout` values fall back
to the default presentation; an invalid `mode` value renders the
error state instead, because wrong semantics are worse than wrong
geometry (Conflicts C9).

- **Tile, auto:** below container 768 a horizontal scroll rail; at
  768 and up a grid. This is the home-page category surface.
- **Tile, scroll:** scroll rail at every width. **Tile, grid:**
  grid at every width, columns below.
- **Chip, auto or scroll:** horizontal scroll rail at every width.
  This is the results-page rail below shell 1024; it never wraps
  on its own.
- **Chip, wrap:** wrapping row, host-selected only (sub-category
  rows, account surfaces). Gap `--bz-space-4` (8px) both axes.
- **List:** vertical rows at every width. This is the results-page
  sidebar presentation at shell 1024 and up. The host renders the
  rail exactly once in the DOM and changes `variant` from `chip`
  to `list` at its shell threshold; the attribute change patches
  in place and preserves focus identity by item id (section 8.4).
  Category navigation never exists twice in the DOM at any width.

### 2.2 Tile anatomy

One geometry for rail and grid (spacing section 5.3):

- Tile inline size in the scroll rail: 68px fixed, `flex: none`.
  In the grid the tile stretches to its cell; the disc stays 48px
  centred, so wide cells add air, not bigger glyphs.
- Icon disc: 48px circle (`--bz-radius-round`), tint fill, glyph
  24px centred. Compact contexts may use the 20px glyph in a 44px
  disc only where the host sets `density="compact"`; the tile
  inline size and label reserve do not shrink, and no target goes
  below 44px.
- Gap disc to label: `--bz-space-3` (6px).
- Label: `small` role, 0.8125rem (13px), weight 500, centred,
  maximum 2 lines with ellipsis on line 2, reserved box of two
  Bangla lines (13px at Bangla line-height 1.60 = 41.6px) in both
  languages so a language toggle never moves the rail.
  `overflow-wrap: anywhere` is forbidden (it breaks Bangla
  conjunct shaping); long single words ellipsis.
- Tile min-block-size 96px (48 disc + 6 gap + 41.6 label reserve =
  95.6, rounded up). Content is top-aligned; a one-line label
  leaves air below, keeping every disc on one baseline row.
- Tile radius `--bz-radius-md` (12px); the tile surface itself is
  transparent on the page background. The selected ring and the
  focus ring follow this radius.
- Count, when present, is a third line under the label: `small`
  role, `--bz-text-muted`, tabular. Its presence grows the tile
  block size by one reserved line for every tile in the instance
  (if any item has a count, all tiles reserve the count line), so
  discs never misalign. Count is never shown inside the disc and
  never as a badge.
- Check badge (selected only): 20px disc, `--bz-primary` fill,
  `check` glyph 14px in `--bz-on-primary`, 2px separation ring in
  `--bz-surface`, anchored overlapping the icon disc at its
  top-inline-end corner, offset -2px on both axes. It is
  decorative; the state is in ARIA and weight.
- Missing `iconKey`: the disc renders with the `generic` glyph so
  geometry and alignment hold. A tile is never label-only.

Grid columns by container inline size (spacing section 5.3):
below 400: 4; 400: 5; 560: 6; 768: 8; 1024: 10; 1200: 12.
Gap `--bz-space-5` (12px), `--bz-space-6` (16px) at container 1024
and up. Rows are equal height per the reserve rules above.

### 2.3 Chip anatomy

- Min-block-size `--bz-control-h-min` (44px); the pill is the
  target, never a smaller pill inside a hit area. Radius
  `--bz-radius-pill`. Inline padding `--bz-space-6` (16px).
- Contents in order: optional glyph 16px, label, optional count.
  Icon-to-label gap `--bz-space-4` (8px); label-to-count gap
  `--bz-space-3` (6px). No glyph slot is reserved when `iconKey`
  is absent.
- Label: `button-sm` role, 0.875rem (14px), weight 600 (700 when
  selected; Bangla selected step is 400 to 700 per typography
  4.5, applied as weight 700 against the 600 rest weight with the
  ring and check carrying the state where faces substitute).
  Single line, ellipsis at the container edge; the chip
  max-inline-size is 100% of the rail container and the full label
  is in the accessible name and `title`.
- Count: `small` role, `--bz-text-muted`, tabular, bidi-isolated.
- Unselected: `--bz-surface` fill, 1px `--bz-border-strong`
  boundary, `--bz-text` label, glyph `--bz-primary-text` (light)
  or `--bz-text` (dark). Selected: `--bz-primary-soft` fill, 2px
  inset ring `--bz-primary`, weight 700, check badge 18px disc
  overlapping the top-inline-end corner at -6px/-6px (the variant
  chip construction), glyph unchanged outline.
- The chip never carries a tint fill. Category colour in chip
  presentation lives only in the glyph colour rule above; identity
  is glyph silhouette plus label.

### 2.4 List anatomy

- Rows min-block-size `--bz-control-h` (48px), gap `--bz-space-2`
  (4px) between rows, radius `--bz-radius-sm` (8px), inline
  padding `--bz-space-5` (12px).
- Row contents: tinted disc 36px with glyph 20px, gap
  `--bz-space-4` (8px), label `body-sm` role 0.875rem (14px)
  weight 500 (700 selected), then at inline-end a reserved 20px
  check slot (check glyph 16px in `--bz-primary-text` when
  selected, empty otherwise, so counts never shift), then optional
  count `small` muted tabular.
- Unselected row: transparent fill, no border (the sidebar panel
  carries separation). Selected row: `--bz-primary-soft` fill, 2px
  inset ring `--bz-primary`, weight 700, check in the reserved
  slot. Hover row: `--bz-surface-muted` fill.
- Disabled reason, when present, is a second line under the label
  in `small` muted text; the row grows, the disc stays centred on
  the first line.
- The list has no internal scroll cap of its own; the host sidebar
  owns scrolling (`overscroll-behavior: contain` there).

### 2.5 Heading row (optional)

When the host sets `heading`, a heading row renders above the
rail: heading text at `h3` role (1.125rem, weight 600) with the
element level from `heading-level` (`2`..`6` or `none`, default
`2`), and at inline-end an optional view-all link
(`view-all-href` plus `view-all-label`, both required together;
either alone renders neither). The row is min-block-size 44px,
margin-block-end `--bz-space-5` (12px); the view-all link is a
44px target, `button-sm` role, `--bz-primary-text`, underline on
hover and focus. The heading row is omitted entirely when
`heading` is absent; no placeholder space is reserved. In list
presentation the heading row is the sidebar group heading and the
view-all link is normally omitted by the host.

### 2.6 Rail overflow, fades, arrows and scroll behaviour

Applies to tile-scroll and chip-scroll presentations.

- Container: flex row, `flex-wrap: nowrap`, gap `--bz-space-4`
  (8px), `overflow-x: auto`, `scroll-snap-type: x proximity`,
  items `scroll-snap-align: start`, `scroll-padding-inline` 28px
  (computed as `--bz-space-6` plus `--bz-space-5`; see Conflicts
  C6), inline padding `--bz-space-6` (16px) at both ends so the
  first and last items clear the fades, block padding
  `--bz-space-3` (6px) so the external focus ring and the check
  badge are never clipped by the rail's overflow.
- Peek guarantee: at a 360px viewport the next tile peeks at least
  24px (328px content inside gutters, four 68px tiles, four 8px
  gaps). For chips, chip widths vary, so the guarantee is the
  24px edge fade plus a partially visible next chip whenever
  content overflows; the rail never shrinks chips to fit.
- Edge fades: 24px mask fade at each edge that has hidden content,
  none at a fully scrolled edge. Sentinel elements at both ends
  watched by `IntersectionObserver` toggle `data-fade-start` /
  `data-fade-end`; the mask is logical (start/end), mirrored under
  `dir="rtl"`. Fades are decoration: the 28px scroll padding keeps
  a focused item and its full ring inside the unfaded zone.
- Scrollbar: hidden only where fades signal scrollability
  (`scrollbar-width: none` plus the WebKit rule). In wrap, grid
  and list presentations there is no rail scrollbar to hide.
- Arrows: `arrows="auto"` (default) shows prev/next buttons when
  the container is 768 or wider, content overflows, and the
  pointer is fine or focus is inside the rail; `arrows="always"`
  shows them whenever content overflows; `arrows="never"` removes
  them. Each arrow is a 44px round button, `--bz-surface` fill,
  1px `--bz-border-strong` boundary, shadow elevation 2,
  `chevron-left` / `chevron-right` glyph 20px in `--bz-text`,
  centred on the rail block axis, inset `--bz-space-4` (8px) from
  the inline edge, above the fade. Labels come from the string
  catalog (section 9). An arrow at its scroll end is
  `aria-disabled="true"` and a no-op; it is never natively
  disabled, so focus is never dropped when the end is reached.
  Activating an arrow scrolls by 80% of the rail inline size, at
  most one page width, and emits no event. Arrows are tab stops
  after the items in DOM order; they never intercept item keys.
- Programmatic scroll to selected: on first render with a
  `value`, and when the host changes `value` while focus is
  outside the rail, the rail scrolls so the selected item sits at
  inline-start plus scroll padding, instantly on first render and
  with smooth behaviour capped at `--bz-duration-4` (300ms) on
  later changes. It never scrolls the page block axis: the scroll
  is computed on the rail element only, never `scrollIntoView` on
  the item. If focus is inside the rail, a `value` change does not
  scroll at all; the focused item is already visible. User scroll
  is native with snap; there is no auto-advance, no marquee and
  no scroll-jacking, ever.
- No horizontal page scroll is introduced at any container width
  from 280px up; horizontal scroll exists only inside the rail.

## 3. `bz-category-menu` anatomy and exact measurements

The menu is a disclosure-navigation composite: one trigger button
owned by the component, one panel. It is designed to sit in the
header category row on desktop and to be reachable from the mobile
header or bottom-nav Categories destination through the same
trigger. `presentation="auto"` (default) is a floating panel at
container 768 and up and a sheet below 768; the host may force
`presentation="panel"` or `presentation="sheet"`. Container here is
the header container the host declares; the component reads its own
inline size context and contains no viewport query.

### 3.1 Trigger

- Button, min-block-size `--bz-control-h-nav` (52px) in the header
  category row, `--bz-control-h` (48px) where the host sets
  `density="compact"`. Inline padding `--bz-space-6` (16px), gap
  `--bz-space-4` (8px), radius `--bz-radius-md` (12px).
- Contents: `categories` glyph 20px, label `button` role
  0.9375rem (15px) weight 600 (host `label`, default catalog
  "Categories"), `chevron-down` glyph 16px at inline-end. The
  chevron rotates 180 degrees while open (`--bz-duration-2`,
  `--bz-ease-standard`); under reduced motion it swaps instantly.
- Rest: transparent fill on the header surface, `--bz-text` label
  and glyphs. Hover (fine pointer): `--bz-surface-muted` fill.
  Open: `--bz-primary-soft` fill, label weight 700, chevron
  rotated. The trigger never takes a solid primary fill; it is
  chrome, not the page's primary action.
- `aria-expanded` mirrors panel state, `aria-controls` names the
  panel id inside the same shadow root. No `aria-haspopup="menu"`;
  this is disclosure navigation, and claiming a menu role would
  promise menu keyboard behaviour the component deliberately does
  not implement.
- When `value` names a current category, the trigger label does
  not change to that category name. The trigger names the control,
  not the state; the current category is marked inside the panel
  and in the page heading and breadcrumb.

### 3.2 Desktop panel (container 768 and up)

- Panel: `--bz-surface-overlay` fill, radius `--bz-radius-lg`
  (16px), 1px `--bz-border` edge (1px `--bz-border-strong` in dark
  theme, where tier contrast is not guaranteed), shadow elevation
  3, padding `--bz-space-5` (12px). Positioned below the trigger,
  aligned to the trigger inline-start edge, offset
  `--bz-space-2` (4px) block gap. Max inline size
  `min(64rem, calc(100dvi - 2 * var(--bz-space-6)))`; if the
  trigger sits near the inline-end edge the panel shifts inline
  to stay inside that bound, never off-screen. Max block size
  `calc(100dvh - var(--bz-header-h, 0px) - var(--bz-space-8))`
  with internal scroll per column, `overscroll-behavior: contain`.
  The panel is non-modal: no scrim, no focus trap, background
  remains interactive until an outside interaction closes it.
- Layout grid: category column 280px, gap `--bz-space-6` (16px),
  child region `minmax(0, 1fr)`, optional aside slot 240px at
  container 1024 and up (section 3.5). A 1px `--bz-border` divider
  separates the category column from the child region, inset by
  the panel padding.
- Category column: vertical list, rows min-block-size
  `--bz-control-h` (48px), gap `--bz-space-2` (4px), radius
  `--bz-radius-sm` (8px), inline padding `--bz-space-4` (8px).
  Row contents: tinted disc 36px with glyph 20px, gap
  `--bz-space-4` (8px), label `body-sm` 14px weight 500, reserved
  20px check slot (current category), optional count `small`
  muted tabular, and at inline-end a `chevron-right` glyph 16px
  in `--bz-text-muted` when the category has children. The
  chevron is directional and flips in RTL.
- A category with children is a disclosure button: activating it
  expands its child region; it does not navigate. The category
  destination itself is the first link in the child region
  (section 3.3). A category without children is a plain anchor
  with the same row anatomy and no chevron; activating it
  navigates. This split is deliberate and flagged (Conflicts C7).
- Expanded (previewed) row: `--bz-primary-soft` fill, label
  weight 700, chevron in `--bz-primary-text`. Exactly one row is
  expanded at a time. On open, the expanded row is the category
  named by `value`, or the parent of the child named by `value`,
  when it has children; otherwise the first category with
  children; otherwise none. Hover with intent
  (section 4.3), keyboard focus and activation all move the
  expansion; expansion is cheap and reversible, so it follows
  focus in the category column. When `value` names a child, the
  expanded row on open is that child's parent category, and the
  parent row label takes weight 700 without the ring or check,
  which belong to the child itself.
- Current category row additionally carries the selected law:
  2px inset ring `--bz-primary`, weight 700, check in the
  reserved slot, `aria-current="true"` on its link or button.
  Expanded and current are independent states and compose: a row
  can be both, either or neither, and the two marks occupy
  different geometry (fill versus ring plus check) so they never
  merge into one signal.

### 3.3 Child region

- Header row, min-block-size 44px: the category destination link,
  label from the `allInCategory` template ("All {label}"),
  `button-sm` role weight 700, `--bz-primary-text`, underline on
  hover and focus, with the category glyph 16px before the text.
  This link is the navigation path to the category page.
- Child links in columns: 3 columns at container 1024 and up,
  2 columns at 768-1023, column gap `--bz-space-6` (16px), row
  gap `--bz-space-2` (4px). Each child is an anchor,
  min-block-size 44px, radius `--bz-radius-sm`, inline padding
  `--bz-space-4` (8px), label `body-sm` 14px weight 500, optional
  count `small` muted tabular after the label with
  `--bz-space-3` (6px) gap. Hover: `--bz-surface-muted` fill and
  underline. A child whose id equals `value` carries
  `aria-current="true"`, weight 700 and the check slot mark; the
  child region reserves the same 20px check slot as category rows
  when any child can be current, which is always, so columns
  never shift on selection change.
- Children are host order, column-filled in DOM order (down the
  first column, then the next) only where the host order is
  alphabetical or grouped that way; the default fill is row-wise
  in DOM order so reading order, tab order and visual order agree.
  Visual reordering that diverges from DOM order is banned.
- A category with children but an empty children array after
  validation renders the child region header link only. A
  category whose children are all disabled still expands; each
  disabled child shows its reason (section 5).
- The child region has no heading element; its accessible name is
  the expanded category label via `aria-labelledby` to the
  disclosure button inside the same root. It is a `region` only
  when the host sets `panel-landmark`; by default it carries no
  landmark semantics, because a transient panel must not pollute
  the landmark list.

### 3.4 Mobile sheet (container below 768)

- The panel becomes a sheet: full inline size, anchored to the
  block-end, max block size `calc(100dvh - var(--bz-space-11))`
  (48px of page remains visible at block-start), top corners
  `--bz-radius-sheet` (24px), bottom corners 0, safe-area padding
  inside at block-end, shadow elevation 4, scrim `--bz-scrim`
  behind it. In sheet presentation the menu is modal: focus trap
  including slotted content, inert background, Escape closes,
  focus returns to the trigger. This is the one presentation
  where the overlay is modal, matching the filter-sheet discipline.
- Sheet header row, min-block-size 56px, padding-inline
  `--bz-space-6` (16px): heading text from the trigger label at
  `h2` role with `heading-level` (default `2`), and a `close`
  icon button 44px at inline-end with catalog label. The header
  is sticky inside the sheet scroll region.
- Category list: rows min-block-size `--bz-control-h-nav` (52px),
  disc 40px with glyph 22px, label `body` 15px weight 500,
  check slot and count as desktop, chevron-down 16px for
  categories with children. Rows are separated by 1px
  `--bz-border` dividers inset to the label start.
- Expanding a category inserts its child list inline below the
  row (accordion): the "All {label}" link first, then child
  links, each min-block-size 48px, padding-inline-start
  `--bz-space-11` (48px) aligning child labels under the category
  label, label `body-sm` 14px. One category expanded at a time;
  expanding another collapses the first in the same frame. Height
  animation is banned: the child list appears at full height,
  content fades in at `--bz-duration-2`, chevron rotates; reduced
  motion removes the fade and the rotation interpolation.
- The sheet scrolls as one region. Expanding a category near the
  block-end scrolls the sheet so the expanded row header stays
  visible; it never scrolls the page behind the scrim.

### 3.5 Aside slot

An optional named slot `panel-aside` renders host content in a
240px column at container 1024 and up in panel presentation only;
below 1024 and in sheet presentation the slot content is not
rendered. The component supplies no default aside content, no
promo, no claim and no image. Host aside content follows the
promo-banner honesty contract (terms and end date beside any
claim) and contains at most one link, which joins the tab order
after the child links. An empty slot collapses the column and the
panel max inline size shrinks accordingly; no empty reserved
column is ever painted.

## 4. Interaction behaviour

### 4.1 Rail activation

- Navigation mode: activating an item follows its href. The
  component emits nothing; navigation is the contract
  (results-page section 12). Activating the current item is a
  no-op: default is prevented, no reload, no event, focus stays.
  Modifier-click, middle-click and context-menu behaviour on
  anchors are native and untouched, including on the current
  item, so open-in-new-tab keeps working.
- Filter mode: activating an item that is not selected emits
  `bz-category-select` once (section 10.3) and does not repaint
  selection; the host sets `value` to confirm, or leaves it to
  veto. Activating the already-selected item emits nothing
  (no-op suppression). Focus stays on the activated item in both
  outcomes. There is no optimistic selection paint: a category
  change re-queries results, which is network work, so selection
  is host-confirmed only.
- Disabled items never activate, never emit and never navigate, in
  either mode (section 5).

### 4.2 Menu open and close

- Trigger activation toggles. Opening moves no focus: focus stays
  on the trigger in panel presentation, and the first Tab enters
  the category column. In sheet presentation, opening moves focus
  to the sheet heading container (programmatic focus, ring per
  focus spec) because the sheet is modal; the close button is the
  first tab stop.
- Close paths: trigger activation, Escape anywhere inside,
  pointer down outside the panel and trigger, focus leaving the
  composite (panel presentation), activating any link inside
  (navigation proceeds; the panel closes first so back-navigation
  returns to a closed menu), and host setting `open` to false.
  Every close returns focus to the trigger when focus was inside
  the panel, except link activation (navigation owns focus) and
  focus-leaving close (focus is already where the user put it).
- One panel at a time: opening registers on the shared overlay
  stack; opening another overlay (account menu, search
  suggestions, drawer) closes this menu first, with reason
  `superseded`. Escape closes exactly the topmost layer.
- The panel never opens on page load, never opens on focus alone,
  and has no autofocus behaviour.

### 4.3 Hover intent (panel presentation only)

- Fine pointers only (`hover: hover` and `pointer: fine`).
  Hovering the trigger for 120ms opens the panel; leaving the
  trigger and panel for 300ms closes it; moving between trigger
  and panel across the 4px gap does not close it (the gap is part
  of the hover region). Clicking the trigger toggles immediately
  and cancels any pending hover timer.
- Hovering a category row for 80ms expands it. Hover expansion
  never moves keyboard focus and never steals an expansion the
  keyboard is currently using: if focus is inside the panel,
  hover does not change the expanded row until the pointer rests
  on a row for the full 80ms and focus is not on a category row.
- Touch and coarse pointers never hover-open. First tap on the
  trigger opens; the tap does not also activate anything inside.
  Tapping a category row expands it; tapping "All {label}" or a
  child navigates. There is no double-tap-to-navigate pattern.
- Hover timers are cancelled on close, on disconnect and on
  presentation change; no timer outlives the component.

### 4.4 Keyboard model (summary; full contract in section 8)

- Rail navigation mode: every link is a tab stop; arrows are not
  intercepted. Rail filter mode: one roving tab stop, inline
  arrows move focus, Home and End jump, Enter or Space commits.
- Menu: Tab from the trigger enters the category column at the
  expanded or current row (one roving stop for the column);
  Up and Down move within the column and expand on focus;
  inline-next arrow or Enter on a disclosure row moves focus to
  the "All {label}" link; Tab then walks the child links;
  inline-previous arrow from any child returns focus to its
  category row; Escape closes and returns focus to the trigger.
  In the sheet, Tab walks header, rows and expanded children in
  DOM order with the modal trap; arrows are optional enhancement
  with the same mapping and never replace Tab.

## 5. States

Every state below applies to both components unless named. Paint
changes are instant or within the motion section 6 budget; no
state is colour-only.

| State | Rail treatment | Menu treatment |
|---|---|---|
| Default | Section 2 anatomy. | Trigger rest; panel closed and removed from tab order and accessibility tree. |
| Hover (fine pointer) | Tile: disc gains 1px inset ring `--bz-border-strong`, label underline offset 2px. No lift, no translation; tiles and chips sit in overflow rails where a lift would clip. Chip and list row: fill `--bz-surface-muted`, boundary darkens to `--bz-primary-text` on chips. | Trigger and rows: `--bz-surface-muted` fill. Category row hover also expands after intent delay. |
| Active (pressed) | Paint change to `--bz-primary-soft` (chip, list) or disc ring `--bz-primary` (tile), plus scale 0.97 at `--bz-duration-1` on chips only; tiles and rows do not scale inside the rail. Reduced motion: paint only, instant. | Trigger and rows paint `--bz-primary-soft`; no scale in the panel. |
| Focus-visible | Double ring per focus spec: 2px inner `--bz-focus-inner` plus 3px outer `--bz-focus-ring`, 5px footprint, radius inherited from tile, chip or row. External ring in padded rails; the 6px block padding and 28px scroll padding guarantee clearance. Focus never lifts and never changes fill. | Same double ring on trigger, rows and links. In flush row stacks the ring is inset where vertical gap is under 6px, per focus spec 6.7. |
| Selected / current | 2px inset ring `--bz-primary`, weight 700, check badge or slot check, `aria-current` (navigation) or `aria-checked` (filter). Composes with focus: inset selected ring plus outset focus ring occupy different bands. | Current row and current child as section 3.2/3.3. Expanded is a separate fill-plus-weight state. |
| Item disabled | Label and glyph `--bz-text-muted`, disc tint replaced by `--bz-surface-muted`, chip boundary dashed `--bz-border-strong`, no hover or active paint, cursor default. Rendered as a button with `aria-disabled="true"` in both modes so the reason is focusable and announced; activation is a no-op. Reason in the accessible name; visible reason line in list presentation, and in tile and chip presentations the reason replaces the count line or follows the label where space allows, never tooltip-only. A selected item that becomes disabled keeps its ring in `--bz-border-strong`, its check becomes outline, and its name gains the reason; the shopper can still see what was chosen. | Same row treatment in category column, child region and sheet. A disabled category with children does not expand. |
| Whole-component disabled | `disabled` attribute: all items `aria-disabled`, removed from tab order, muted as item-disabled, heading and view-all link also inert. `disabled-reason` text renders as a hint line under the heading row or above the rail in `small` muted text. | Trigger natively disabled (genuinely unavailable action), chevron and label muted, panel cannot open. Reason, when supplied, is the trigger accessible description. |
| Loading | `loading` attribute: skeleton geometry box-for-box with the presentation (section 5.1), region `aria-busy="true"`, items not interactive, heading row stays if supplied. Existing items plus `loading` (refresh) keep items visible and interactive, set `aria-busy` on the region and show no skeleton; stale data is labelled by the host, never silently replaced. | Trigger stays operable; panel opens to skeleton rows (section 5.1). `loading` with existing items behaves as rail refresh. |
| Error | Section 5.2. | Section 5.2, inside the panel; trigger unaffected. |
| Empty | Section 5.3. | Section 5.3, inside the panel. |

### 5.1 Loading skeleton geometry

Skeleton count is presentational: `skeleton-count` attribute,
default 8 tiles, 6 chips, 6 list rows, 8 menu rows. Skeleton
shapes match real geometry exactly: tile disc 48px circle plus two
label bars (36px and 24px inline, 10px block, radius
`--bz-radius-xs`) inside the 96px reserve; chip pill 44px with
widths cycling 96px, 120px, 84px, 132px; list and menu rows at
their row heights with disc and label bar. Fill
`--bz-surface-inset` with a transform shimmer band
`--bz-surface-muted` per motion 6.5, paused offscreen and on
hidden document, static under reduced motion. Skeletons are
`aria-hidden`; one polite status announces the catalog loading
string. The component shows the skeleton immediately when
`loading` is set; delaying the attribute to avoid flash is the
host's loading-contract job (skeleton after 300-400ms), and the
component never invents a timeout-to-error: the host sets `error`
when its deadline passes.

### 5.2 Error state

- With no items: an error panel replaces the rail or fills the
  menu panel. Anatomy: `error-cross` glyph 24px in
  `--bz-danger-text` inside a 48px `--bz-danger-tint` disc, error
  heading from the catalog or host `error` attribute text at
  `body-strong` role, one sentence of cause and next action in
  `body-sm` `--bz-text`, and a retry button (secondary variant,
  44px, catalog label) emitting `bz-category-retry`. Panel fill
  `--bz-surface`, 1px `--bz-danger-text` edge, radius
  `--bz-radius-md`, padding `--bz-space-6` (16px) block,
  `--bz-space-6` inline. In tile and chip presentations the panel
  spans the rail container; it does not scroll.
- With items present (refresh failed): items stay, and a notice
  row renders above the rail or at the panel top: `error-cross`
  16px, message `body-sm`, retry text button 44px at inline-end,
  `--bz-danger-tint` fill, radius `--bz-radius-sm`, padding
  `--bz-space-4` (8px) block and `--bz-space-5` (12px) inline.
  The notice never covers items and never auto-dismisses.
- Announcement: one polite live region per component, rendered
  once, mutated in place. Error appearance after interaction is
  announced politely with the heading text; it is never an
  assertive alert and never a toast. Initial-render error is in
  the accessibility tree as text without a live announcement.
- The error copy states what happened and the exact next action.
  It never claims the categories are empty, never shows a count,
  and never invents a retry deadline.

### 5.3 Empty state

- `items` absent, `null` or an empty array are the same rendered
  state: no items, no injected `All`, no demo categories. Rail:
  a quiet row, `categories` glyph 20px in `--bz-text-muted`
  inside a 40px `--bz-surface-muted` disc, catalog empty message
  at `body-sm`, and an optional host action through the `action`
  slot (a real link or button, 44px). Menu: the same row inside
  the panel; the trigger remains operable so the state is
  discoverable, unless the host also sets `disabled`.
- Empty is not error: no danger colour, no retry button unless
  the host slots one, and copy that says categories are not
  available here rather than claiming a failure or a confirmed
  zero in the catalogue.
- A rail with exactly one item renders that item; it does not
  centre it, stretch it or hide the rail chrome. Overflow fades
  and arrows simply never appear.

## 6. Responsive behaviour

Container queries only; thresholds from the allowlist. The host
shell owns gutters and sticky chrome; neither component carries a
block-end margin.

| Container | Rail | Menu |
|---|---|---|
| Below 360 | Tile rail scrolls, 68px tiles, peek holds from 320px up; below 320 the peek shrinks but targets and labels never do. Chip rail scrolls. List rows full width. Heading row wraps: view-all link drops below the heading, both keep 44px targets. | Sheet presentation. Trigger label may shorten only through a host-supplied short label; the component never truncates the trigger label below its full text. |
| 360-559 | As section 2. Tile grid (host-forced) 4-5 columns. | Sheet. |
| 560-767 | Tile grid (host-forced) 6 columns. Chip rail still scrolls on results surfaces. | Sheet until 768. |
| 768-1023 | Tile auto becomes grid, 8 columns. Chip rail scrolls; arrows appear on overflow with fine pointer. List unchanged. | Panel, child region 2 columns, no aside. |
| 1024-1199 | Tile grid 10 columns, gap 16px. Results host switches rail to list in the 256px sidebar. | Panel, child region 3 columns, aside slot available. |
| 1200 and up | Tile grid 12 columns. | Panel capped at 64rem; extra width becomes page margin, never wider rows. |

Text scaling: at 200% text zoom every target still meets 44px,
tile labels clamp at 2 lines inside a growing reserve (the
reserve is rem-based and grows with text), chips grow in block
size and scroll rather than wrap or shrink, menu rows grow and
the panel scrolls internally. No horizontal page scroll at any
width from 280px up, English or Bangla, LTR or RTL.

Density: `density="compact"` is the only density value besides
the default. It reduces tile disc to 44px with 20px glyph, list
rows to 44px, menu category rows to 44px and the trigger to 48px.
It never reduces chip height below 44px, never reduces font size,
and never applies to the sheet rows, which stay 52px for touch.

## 7. Colour, dark mode, forced colours, reduced motion

### 7.1 Token usage (names only; values canonical elsewhere)

| Element | Light | Dark |
|---|---|---|
| Tile disc | `--bz-cat-1`..`--bz-cat-6` by assignment | private `--_cat-*` recipe values from `colour-dark-cvd.md` 5.2 |
| All disc | `--bz-primary-soft` | `--bz-primary-soft` |
| Category glyph on disc | `--bz-primary-text` | `--bz-text` |
| Label | `--bz-text` | `--bz-text` |
| Count, chevron rest | `--bz-text-muted` | `--bz-text-muted` |
| Chip rest | `--bz-surface` fill, `--bz-border-strong` boundary | same token names |
| Chip and row selected | `--bz-primary-soft` fill, `--bz-primary` ring | same token names |
| Check badge | `--bz-primary` fill, `--bz-on-primary` glyph, `--bz-surface` separation ring | same token names; on-primary is dark ink in dark theme by token design |
| List and menu row hover | `--bz-surface-muted` | `--bz-surface-muted` |
| Menu panel | `--bz-surface-overlay`, `--bz-border` edge, shadow 3 | `--bz-surface-overlay`, `--bz-border-strong` edge, shadow 3 |
| Sheet scrim | `--bz-scrim` | `--bz-scrim` |
| Error disc and edge | `--bz-danger-tint`, `--bz-danger-text` | same token names |
| Skeleton | `--bz-surface-inset` base, `--bz-surface-muted` band | same token names |
| Focus ring | `--bz-focus-inner` plus `--bz-focus-ring` | same token names |
| Arrows | `--bz-surface` fill, `--bz-border-strong` boundary, `--bz-text` glyph, shadow 2 | `--bz-surface-raised` fill, same boundary and glyph tokens |

Banned in both components: `--bz-accent` (marigold is stars only;
the pale marigold category tint `--bz-cat-3` is a wash, never a
glyph, text or fill colour), `--bz-sale`, `--bz-saved` and
semantic fills as decoration, raw hex outside the alias block,
primitive `--bz-p-*` references, and any tint used as a state
signal. Each component carries one alias block mapping the
semantic tokens it uses to private names with light literals from
the canonical tables and a dark override; body CSS uses aliases
with no fallbacks. Dark precedence follows the standalone rule:
explicit theme attribute on the host, then host token overrides,
then OS preference.

Contrast obligations are inherited from the canonical matrices and
restated as acceptance checks: label on every tint, glyph on every
tint, muted count on surface, primary-text on primary-soft,
on-primary on primary, and ring against page background, surface
and every tint, in both themes, normal and CVD-simulated.

### 7.2 Forced colours

Under `@media (forced-colors: active)`, closed system-colour
vocabulary only, `forced-color-adjust: none` banned:

- Tiles and discs: `Canvas` fill, 1px `ButtonBorder` boundary,
  category tint removed, glyph `CanvasText`, label `CanvasText`.
- Selected tile, chip and row: 2px inset `Highlight` outline plus
  bold label plus check glyph in `Highlight` on `Canvas`; the
  check badge disc becomes `Highlight` fill with `HighlightText`
  glyph and a `Canvas` separation ring. One construction in every
  presentation (the focus spec allowed a choice; this slice picks
  outline-plus-check everywhere so selection geometry matches
  normal mode).
- Chips rest: `ButtonFace` fill, `ButtonText` label,
  `ButtonBorder` boundary. Disabled: `GrayText` label and glyph,
  reason text `CanvasText` (the reason is evidence, not
  decoration).
- Menu panel and sheet: `Canvas` fill, 2px `CanvasText` border on
  exposed edges, shadow removed, scrim transparent. Expanded row:
  `Highlight` fill, `HighlightText` label, glyph and chevron.
  Current row keeps its `Highlight` inset outline and check; when
  a row is both expanded and current, the outline becomes
  `HighlightText` so it survives on the `Highlight` fill.
- Trigger: button rule (`ButtonFace`, `ButtonText`,
  `ButtonBorder`); open state adds the rotated chevron and bold
  label, never colour alone.
- Edge fades removed; arrows become `ButtonFace` buttons with
  `ButtonBorder`; skeleton shapes become dashed `CanvasText`
  borders with no fill distinction; error panel `Canvas` with 2px
  `CanvasText` border, icon shape and heading word carry severity.
- Focus: `Highlight` outline per focus spec 7.3, `HighlightText`
  when the focused element sits on a `Highlight` fill.

### 7.3 Motion

- Rail programmatic scroll: smooth, at most one page width,
  perceived duration at most `--bz-duration-4` (300ms); user
  scroll and snap are native direct manipulation in both modes.
- Menu panel enter: `--bz-duration-2` (180ms), `--bz-ease-enter`,
  opacity 0 to 1, translateY 4px to 0 toward the anchor, scale
  0.98 to 1 with origin at the trigger corner. Exit:
  `--bz-duration-1` (120ms), `--bz-ease-exit`, opacity only.
  Sheet enter: translateY from block-end at `--bz-duration-4`,
  `--bz-ease-enter`, scrim fade at `--bz-duration-3`; exit one
  step faster. Accordion child list: no height animation, fade
  at `--bz-duration-2`, chevron rotation at `--bz-duration-2`.
- Chip press scale 0.97 at `--bz-duration-1`; paint feedback
  instant or at most 120ms on these small surfaces. No hover
  lift, no shadow animation, no badge pop on selection (selection
  is frequent and host-confirmed; a pop would celebrate a state
  the host has not yet confirmed).
- Reduced motion, by OS media query or host `motion="reduce"`
  attribute on either component: durations collapse to 0ms via
  tokens, panel and sheet appear at final geometry in one frame,
  programmatic scroll is instant, press scale and hover
  transforms are absent entirely, skeleton shimmer is a static
  block, chevrons swap instantly. End-state geometry, focus
  position, expanded state and labels are identical across modes;
  arrow keys and dismissal work immediately, never gated on
  animation end. There is deliberately no `motion="full"` value
  countermanding an OS reduce setting.

## 8. Bangla and RTL behaviour

- Locale resolution: `locale` attribute, then ancestor `lang`,
  then document `lang`, then English. The resolved locale sets
  `lang` on the component root container. Bangla labels use the
  Bangla line-height column and reserved boxes (tile label,
  chips, rows, trigger) in both languages, so toggling language
  never shifts chrome.
- Bangla text rules: letter-spacing 0, no uppercase transform, no
  italic synthesis, weight step for selected is to 700, truncation
  is grapheme-safe (CSS line-clamp for paint; any JS-side name
  composition uses grapheme boundaries and never splits a
  conjunct or vowel sign).
- Numerals: counts follow the host numerals setting decoupled
  from language (Latin digits for counts in commerce chrome by
  default, Bengali digits where the host selects them for prose
  counts). Counts are tabular where the face supports it and
  bidi-isolated either way. There are no prices in either
  component, so no taka formatting applies.
- Longest-label design cases: the Bangla labels for appliance,
  home-living and pet in section 1.2 at tile width, and the
  English "Home Living" and "Automotive" at chip width, are the
  acceptance fixtures. If a host label does not fit, it clamps by
  the truncation table; the component never shrinks type to fit.
- RTL: logical properties everywhere; flex and grid direction,
  scroll direction, fades, check-badge corner, menu panel
  alignment, divider and sheet geometry all follow inline
  direction automatically. Directional glyphs flip:
  `chevron-left`, `chevron-right` and the scroll arrows (the
  inline-previous arrow sits at inline-start and points
  inline-previous in both directions). Category glyphs never
  flip, including asymmetric ones (`cat-shoes` toe, `cat-health`
  diagonal, `cat-beauty` tip); their asymmetry is object anatomy.
  The `check` glyph never flips. Horizontal arrow keys follow
  logical direction, read per keydown, never cached: inline-next
  is ArrowRight in LTR and ArrowLeft in RTL. Home and End are
  logical. Keyboard, swipe and icon direction agree on "next".
- Bidi isolation: labels, counts and reasons are isolated
  (`bdi` or `unicode-bidi: isolate`) so a Latin brand-bearing
  label inside Bangla chrome, or the reverse, cannot reorder
  neighbouring counts or chevrons.

## 9. Accessibility contract

### 9.1 Semantics

- Rail navigation mode: a `nav` landmark with the catalog or host
  `label` (default "Categories"), containing a list of links.
  Landmark labels must be unique per page; where a page has both
  the menu and a rail, the host supplies distinct labels (for
  example menu trigger "Categories", rail "Shop by category" or
  "Category"). Exactly zero or one link carries
  `aria-current="true"`. List semantics are preserved under flex
  layout with list and listitem structure.
- Rail filter mode: `radiogroup` with the same label contract,
  items `role="radio"` with `aria-checked`. The group is not a
  landmark. Selection state is in attributes, never colour or
  glyph only.
- Menu: trigger button with `aria-expanded` and `aria-controls`;
  panel contains a list of category rows (disclosure buttons with
  `aria-expanded` and `aria-controls`, or anchors) and the child
  region. No menu, menubar or menuitem roles anywhere. The sheet
  presentation is a modal dialog with `aria-labelledby` to its
  heading inside the same root.
- Host element carries no `tabindex`, role or `aria-label` by
  default. All IDREFs resolve inside the same shadow root;
  cross-boundary naming uses mirrored label strings, never
  `aria-owns` (banned library-wide) and never
  `aria-activedescendant` (combobox only).
- Decorative glyphs: `aria-hidden="true"`, `focusable="false"`, no
  title, no role. The accessible name comes from visible label
  text; no `aria-label` duplicates visible text, preserving
  label-in-name for voice control. Count and reason extend the
  name through visually-hidden template text (section 9.3), not
  an `aria-label` override.

### 9.2 Keyboard

Canonical keymap; native link and button timing is never
re-implemented, and no positive `tabindex` exists anywhere.

Rail, navigation mode:

| Key | Behaviour |
|---|---|
| Tab / Shift+Tab | Moves through every link in DOM order, then arrows when present. |
| Enter | Follows the link. On the current link, no-op. |
| Space | Native page scroll; not intercepted on links. |
| Arrows, Home, End | Not intercepted; native scrolling. |

Rail, filter mode (one roving tab stop):

| Key | Behaviour |
|---|---|
| Tab | Enters at the selected item, or the first enabled item when nothing is selected; leaves the group in one stop. |
| Inline-next / inline-previous arrow | Moves focus to the next or previous item, wrapping at both ends, including disabled items (focusable-with-reason). Focus movement alone never selects. |
| Home / End | Focus first / last item. |
| Enter or Space | Commits the focused enabled item: emits `bz-category-select`. On the selected or a disabled item, no-op with no event. |
| Type-ahead | Not implemented; category sets are short and labelled. |

Menu, panel presentation:

| Key | Behaviour |
|---|---|
| Enter or Space on trigger | Toggles the panel; focus stays on the trigger. |
| Tab from trigger (open) | Enters the category column at the expanded row, else the current row, else the first row. |
| Up / Down in category column | Moves focus and expands the focused row when it has children. Wraps. |
| Home / End in category column | First / last category row, expanding on focus. |
| Inline-next arrow or Enter on disclosure row | Moves focus to the "All {label}" link. Enter on a childless row follows its link. Space on a disclosure row expands without moving focus. |
| Tab in child region | Walks "All {label}" then child links in DOM order, then the aside link when present, then leaves the composite and closes the panel. Shift+Tab reverses. |
| Inline-previous arrow in child region | Returns focus to the expanded category row. |
| Escape | Closes the panel, returns focus to the trigger. |
| Tab past the last element | Closes the panel; focus continues to the next page element. The panel never traps. |

Menu, sheet presentation: modal trap contains header close
button, category rows and expanded children in DOM order; Tab and
Shift+Tab cycle inside; Escape closes and returns focus to the
trigger; Enter or Space on a disclosure row toggles its accordion
section without moving focus; arrows mirror the panel mapping as
enhancement only.

Focus retention: patching items, counts, selection or variant
preserves the focused item identity by id. If the focused item is
removed, focus moves to the next item, else the previous, else
the group roving stop, else the heading, never to `body` by the
component's own doing. Disabling the focused item keeps it
focusable (`aria-disabled`), so tab position never changes under
the user. Scroll-padding on the rail and on the page (sticky
chrome tokens) guarantees a focused item is never obscured by
fades, arrows or the sticky header.

Tab-stop budgets: navigation rail costs one stop per category,
which is why the results rail is short (siblings plus `All`) and
the home tile grid is a deliberate browse surface; filter rail
costs one stop; closed menu costs one stop (the trigger); open
panel costs one column stop plus child links. The header budget
of eight stops counts the menu trigger once.

### 9.3 Accessible names and announcements

Name templates are whole strings with named placeholders, from
the string catalog, never fragment concatenation:

- Item with count: "{label}, {count} products" where the noun is
  host-supplied through the `countLabel` template, because the
  component does not know whether the host counts products,
  shops or listings. Without a host template the count is
  announced as the bare number after the label.
- Current item: name gains the catalog current suffix
  ("{label}, current category") in navigation mode. In filter
  mode `aria-checked` carries the state and no suffix is added.
- Disabled item: "{label}, unavailable: {reason}".
- Arrows: catalog strings "Scroll categories back" and "Scroll
  categories forward".
- Loading, error and empty announcements use the catalog strings
  in section 10.4 through the one polite live region. Selection
  changes are not announced by the rail; the host results summary
  owns that announcement, and double announcement is a defect.
  Menu open and close are not announced beyond `aria-expanded`.

## 10. API

Phase 1 grammar throughout: closed attribute types, every
attribute has a camelCase property, pre-upgrade property capture,
selection always `value`, identity always `id`, state attributes
`disabled` / `loading` / `error`, presentational defaults only,
no data defaults, no alias shims. Both components are
single-file, zero-dependency, and embed only the icon keys they
use from the manifest subset.

### 10.1 `bz-category-rail` attributes and properties

| Attribute | Property | Type | Default | Rule |
|---|---|---|---|---|
| `variant` | `variant` | enum `tile`/`chip`/`list` | `tile` | Presentational. Invalid value falls back to `tile`. |
| `layout` | `layout` | enum `auto`/`scroll`/`grid`/`wrap` | `auto` | Presentational; `grid` valid only with tile, `wrap` only with chip; invalid pairing falls back to `auto`. |
| `mode` | `mode` | enum `navigation`/`filter` | `navigation` | Semantic. Invalid value renders the error state. Changing mode re-renders item semantics and preserves focus by id. |
| `value` | `value` | string | absent | Controlled selected item id. Absent or unmatched means nothing is current or checked; never defaults to the first item or to `All`. |
| `label` | `label` | string | catalog | Landmark or radiogroup label. Must be unique per page where landmarks repeat. |
| `heading` | `heading` | string | absent | Heading row text; absent omits the row. |
| `heading-level` | `headingLevel` | enum `2`..`6`/`none` | `2` | Heading element level, independent of visual role. |
| `view-all-href` | `viewAllHref` | url | absent | With `view-all-label`, renders the view-all link. Allowlist as item href. |
| `view-all-label` | `viewAllLabel` | string | absent | See above; either attribute alone renders neither. |
| `arrows` | `arrows` | enum `auto`/`always`/`never` | `auto` | Scroll presentations only. |
| `density` | `density` | enum `default`/`compact` | `default` | Section 6 limits. |
| `skeleton-count` | `skeletonCount` | int | per variant | Presentational; clamped 1..24. |
| `disabled` | `disabled` | boolean presence | absent | Whole-component disabled, section 5. |
| `disabled-reason` | `disabledReason` | string | absent | Hint text when disabled. |
| `loading` | `loading` | boolean presence | absent | Section 5.1. |
| `error` | `error` | string | absent | Presence renders error state; value is the heading text, empty value uses the catalog heading. |
| `locale` | `locale` | string | resolved | Section 8 resolution. |
| `motion` | `motion` | enum `auto`/`reduce` | `auto` | `reduce` forces reduction; no full value. |
| `items` | `items` | json with schema | absent | Property preferred; attribute parsed with the same schema. Invalid JSON renders the empty state, never demo data. |

Slots: `action` (empty-state host action only). No item slots;
items are data, because identity, order and state must be
machine-checkable against the API manifest.

### 10.2 `bz-category-menu` attributes and properties

| Attribute | Property | Type | Default | Rule |
|---|---|---|---|---|
| `label` | `label` | string | catalog | Trigger label and sheet heading. |
| `value` | `value` | string | absent | Controlled current category or child id, marked per section 3. Absent marks nothing. |
| `open` | `open` | boolean | uncontrolled | Controlled when the host sets the property or attribute; see section 10.3. |
| `presentation` | `presentation` | enum `auto`/`panel`/`sheet` | `auto` | Invalid value falls back to `auto`. |
| `heading-level` | `headingLevel` | enum `2`..`6`/`none` | `2` | Sheet heading level. |
| `density` | `density` | enum `default`/`compact` | `default` | Trigger and panel rows only; sheet rows stay 52px. |
| `skeleton-count` | `skeletonCount` | int | 8 | Clamped 1..24. |
| `disabled` | `disabled` | boolean presence | absent | Trigger natively disabled. |
| `disabled-reason` | `disabledReason` | string | absent | Trigger accessible description. |
| `loading` | `loading` | boolean presence | absent | Panel skeleton or refresh, section 5.1. |
| `error` | `error` | string | absent | Panel error state, section 5.2. |
| `locale` | `locale` | string | resolved | As rail. |
| `motion` | `motion` | enum `auto`/`reduce` | `auto` | As rail. |
| `items` | `items` | json with schema | absent | Items with optional `children`, section 1.1. |

Slots: `panel-aside` (section 3.5), `action` (empty-state host
action inside the panel). The trigger is component-owned; there
is no trigger slot, because trigger anatomy, expanded state and
focus return are one contract.

### 10.3 Controlled state and events

Event grammar `bz-entity-verb`, literal names only, identity
first and unlocalised in every payload, `bubbles` and `composed`
always true, no-op suppression everywhere, cancelable only where
the host may veto.

| Event | Emitter | Cancelable | Detail | Rule |
|---|---|---|---|---|
| `bz-category-select` | rail, filter mode only | no | `{ id, previousValue }` | Fires once per commit of a different enabled item. `previousValue` is the host `value` at commit time or `null`. The component does not repaint selection; the host sets `value`. Navigation mode and the menu never emit it. Replaces the current file's label-and-index payload; label is display text and index is not identity. |
| `bz-category-menu-toggle` | menu | yes | `{ open, previousOpen, origin }` | `origin` is one of `trigger`, `escape`, `outside`, `focus-leave`, `link`, `hover`, `superseded`, `programmatic`. In uncontrolled mode the component applies the change unless the host cancels. In controlled mode (host has set `open`) the event is an intent and the panel changes only when the host updates `open`; cancellation is then redundant but harmless. Hover-origin toggles fire only on actual open or close, never per timer tick. |
| `bz-category-retry` | both | no | `{ origin }` where origin is `rail` or `menu` | Fires from the error-state retry button. The component does not clear `error` or set `loading`; the host drives both. |

Paired-emission ordering: link activation inside the menu emits
`bz-category-menu-toggle` with `open: false, origin: "link"`
before navigation proceeds; no select event follows. Filter
commit emits exactly one select event and nothing else; the host
results update, not the rail, announces the change. Arrow
activation, hover expansion, scroll and skeleton display emit
nothing.

Controlled `value` contract, restated plainly for appliers: if
the host never updates `value` after `bz-category-select`, the
painted selection never moves. That is correct behaviour, not a
bug; the showcase demo host updates `value` in its listener and
documents the pattern. The same applies to controlled `open`.

### 10.4 String catalog

Built-in English defaults with Bangla drafts; every string is
overridable through the `strings` property catalog or the named
label attributes. No literals outside the defaults table, no
fragment concatenation. Bangla drafts require speaker review
before shipping as defaults (section 1.2).

| Key | English | Bangla (draft) |
|---|---|---|
| `categories` | Categories | ক্যাটাগরি |
| `all` | All | সব |
| `allInCategory` | All {label} | সব {label} |
| `currentCategory` | {label}, current category | {label}, বর্তমান ক্যাটাগরি |
| `unavailable` | {label}, unavailable: {reason} | {label}, পাওয়া যাচ্ছে না: {reason} |
| `unavailableReason` | Unavailable | পাওয়া যাচ্ছে না |
| `scrollBack` | Scroll categories back | ক্যাটাগরি পেছনে স্ক্রল করুন |
| `scrollForward` | Scroll categories forward | ক্যাটাগরি সামনে স্ক্রল করুন |
| `close` | Close categories | ক্যাটাগরি বন্ধ করুন |
| `loading` | Loading categories | ক্যাটাগরি লোড হচ্ছে |
| `errorHeading` | Categories could not be loaded | ক্যাটাগরি লোড করা যায়নি |
| `errorBody` | Check your connection and try again. | সংযোগ পরীক্ষা করে আবার চেষ্টা করুন। |
| `retry` | Try again | আবার চেষ্টা করুন |
| `empty` | No categories are available here. | এখানে কোনো ক্যাটাগরি নেই। |

## 11. Migration from the current file

`components/category-rail.js` today is a chip rail with emoji
icons, six demo defaults, `aria-pressed` buttons that navigate by
script, label-and-index events and full re-render on attribute
change. The redesign is a breaking release with no alias shims:

- `items` entries `{ label, icon, href, active }` become
  `{ id, label, iconKey, href }` plus host `value`. The `icon`
  field is deleted; an emoji or text value in `iconKey` is
  invalid and renders the generic fallback.
- Demo defaults are deleted. No items renders the empty state.
- `active: true` on an item is deleted; selection is the single
  controlled `value`. The current default of selecting the first
  item when nothing is active is deleted.
- Buttons that navigate by `window.location` become anchors in
  navigation mode. `aria-pressed` disappears; navigation uses
  `aria-current`, filter uses radio semantics.
- `bz-category-select` detail `{ label, index }` becomes
  `{ id, previousValue }`, filter mode only.
- Full `innerHTML` re-render on state change becomes render-once
  patch-in-place with focus and scroll preservation.
- Hardcoded colours and the 2px single focus outline become the
  alias block and the double ring. Chip height rises from the
  current padding-derived size to the 44px floor; selected chip
  loses the solid primary fill for ring plus weight plus check.
- `bz-category-menu` is a new file. It completes the header
  surface (slotted panel) without diluting the 32-component gate;
  whether it ships in the same release is the Phase 2 scope
  audit seat's call, and this spec is written so the rail does
  not depend on it.

Size budgets proposed for the API manifest: rail in the 3.5KB
gzip tier, menu in the 4.5KB tier, each embedding only its used
icon subset (rail: the 21 `cat-` keys plus `categories`, `check`,
`chevron-left`, `chevron-right`, `error-cross`, `generic`; menu:
the same plus `chevron-down` and `close`). If the full 21-key
subset breaks the rail tier, the manifest seat splits the subset
by a host-declared key list rather than raising the tier silently
(Conflicts C10).

## 12. Acceptance checks for appliers

Measurable checks; each names its fixture and its pass condition.
Browser cells: mobile 390x844 and desktop 1440x900 minimum, plus
320px width for the peek and Bangla fixtures, light and dark,
English LTR, Bangla, RTL, forced colours, reduced motion.

Geometry and layout:

1. Tile rail at 360px viewport inside 16px gutters: four full
   68px tiles visible, next tile peek at least 24px, gap 8px,
   disc 48px, glyph 24px, tile block size 96px with a two-line
   Bangla label and with a one-line English label.
2. Tile grid column counts at container 399/400/559/560/767/768/
   1023/1024/1199/1200 are 4/5/5/6/6/8/8/10/10/12 with gaps 12px
   below 1024 and 16px at and above.
3. Every interactive target in both components measures at least
   44px in both axes at default settings and at 200% text zoom;
   chips exactly 44px min-block-size, list rows 48px, menu
   category rows 48px, sheet rows 52px, trigger 52px (48px
   compact), arrows and close button 44px.
4. No horizontal page scroll at container widths 280, 320, 360,
   768, 1024 and 1440 in English, Bangla and RTL; rail-internal
   scroll exists only in scroll presentations.
5. Focus ring fully visible on the first, middle and last rail
   item when focused by keyboard, including under the edge fade
   zone; measured clearance between ring outer edge and rail
   clipping edge is at least 1px in both axes.
6. Menu panel at 1440x900: max inline size 1024px, category
   column 280px, child columns 3, aside column 240px when slotted
   and absent (not empty space) when not. At 800px container:
   child columns 2, no aside. Sheet below 768: top radius 24px,
   48px of page visible at block-start, safe-area padding
   present.

States and semantics:

7. Selected item in each presentation and mode shows 2px inset
   ring, weight 700, check mark and correct ARIA state
   (`aria-current` or `aria-checked`), with the category glyph
   outline in both states; greyscale screenshot keeps selection
   identifiable. Exactly zero or one selected mark per instance.
8. Navigation rail: items are anchors, every link a tab stop,
   arrows not intercepted, current link activation produces no
   navigation, no reload and no event; modifier-click on the
   current link still opens a new tab.
9. Filter rail: one tab stop; arrow keys move focus without
   selecting or emitting; Enter commits once with detail
   `{ id, previousValue }`; selection paint does not move until
   the host sets `value`; committing the selected item emits
   nothing.
10. Disabled item: focusable, announced with its reason,
    activation emits nothing and navigates nowhere; selected-then-
    disabled keeps a border-strong ring and outline check.
11. Loading with no items: skeleton geometry matches real
    geometry box-for-box in each presentation, `aria-busy` true,
    status announced once, skeleton not focusable. Loading with
    items keeps items interactive with no skeleton.
12. Error with no items and error with items render per section
    5.2; retry emits `bz-category-retry` once and changes no
    state by itself; error copy contains no count, price or
    deadline. Empty items render section 5.3 with no injected
    `All` and no demo categories.
13. Counts: absent count renders no number; count 0 renders 0
    and does not disable; count 123456 renders in full, tabular,
    never compacted; negative count renders no number.

Menu behaviour:

14. Trigger toggles with click, Enter and Space; `aria-expanded`
    mirrors state; focus stays on the trigger on panel open and
    returns to it on Escape, outside pointer down and
    superseded close. Focus leaving the open panel closes it
    without moving focus.
15. Hover: fine-pointer hover opens after about 120ms, leaving
    closes after about 300ms, trigger-to-panel movement does not
    close; coarse-pointer tap opens without activating panel
    content; keyboard focus inside prevents hover from stealing
    expansion except per section 4.3.
16. Category column: Up and Down move and expand, Home and End
    jump, inline-next enters the child region at the "All"
    link, inline-previous from a child returns to the row,
    childless rows are links, disclosure rows never navigate.
    In RTL every horizontal mapping mirrors and category glyphs
    do not mirror.
17. Sheet: modal trap cycles inside, background inert, Escape
    closes with focus return, accordion keeps one section open,
    expanding scrolls the sheet and never the page.
18. One panel at a time: opening a second overlay closes the
    menu with origin `superseded`; Escape closes only the
    topmost layer. Controlled `open` never self-changes;
    uncontrolled toggle respects host cancellation.

Colour, motion, language:

19. Token audit: no raw hex outside alias blocks, no primitive
    references, no `--bz-accent`, `--bz-sale` or `--bz-saved`
    usage, tint only on discs, dark values only from the
    canonical tables and recipe sources in section 1.2.
20. Contrast matrix rows for section 7.1 pairs pass in light and
    dark, normal and CVD-simulated, at the canonical thresholds
    (text 4.5:1, non-text 3:1).
21. Forced colours: selection, expansion, current, disabled,
    error and focus all identifiable with tints and shadows
    removed, per section 7.2; no `forced-color-adjust: none`.
22. Reduced motion (OS and `motion="reduce"`): zero-duration
    transitions, instant panel and sheet, instant programmatic
    scroll, no press scale, static skeleton, end-state geometry
    and focus identical to full motion.
23. Bangla fixtures (section 8 longest labels) fit tile, chip,
    row and trigger without clipping or conjunct breakage at
    320px; language toggle causes no rail height change.
    Accessible names match section 9.3 templates in English and
    Bangla aria snapshots.

Hygiene:

24. Zero emoji codepoints in source, demo data, rendered light
    DOM and every shadow root, by the shared scanner. Icon keys
    in demo data all resolve in the manifest; a bogus key renders
    `generic` with the label intact. No raw SVG strings accepted
    through any attribute.
25. Patch-in-place: changing `value`, a count or a disabled flag
    preserves the focused node identity, rail scroll position
    and live region node. Changing `variant` chip to list
    preserves focus by item id.
26. Standalone fixture: each component copied alone outside the
    repo renders minimal and rich examples with zero console
    errors and zero network requests beyond its own file, in
    light and dark.

## 13. Conflicts and gaps flagged

Each conflict names the sources and the side this spec took.
Audit seats 85 and 97 own final reconciliation.

- **C1 Selected category paint.** `badges-chips.md` 4.9 and 6.4
  and `pattern-results-page.md` section 4 specify solid primary
  fill plus weight plus `aria-current`, no check, for the
  navigation category chip. The design-integration ruling and
  this seat's brief specify ring plus weight plus check, never a
  filled icon. Side taken: ring plus weight plus check in every
  presentation and mode, chip fill `--bz-primary-soft`. Reasons:
  the integration ruling is binding on later seats; one selected
  law across tile, chip, list and menu is learnable; a solid fill
  at rail scale spends the primary-action signal on a destination
  marker. The results pattern's split is superseded for the rail
  it describes; its navigation semantics, `All` first and anchor
  contract are kept exactly.
- **C2 Semantics by variant versus by mode.** Phase 1 keyboard
  inventory couples tile to link semantics and chip to roving
  filter semantics. The results pattern needs chip presentation
  with link semantics. Side taken: semantics follow `mode`,
  presentation is orthogonal (section 0 decision 2). Both Phase 1
  behaviours survive; the coupling does not.
- **C3 Selected ring colour.** `colour-light.md` section 4 says
  border-strong ring; `radius-shadow-elevation.md` section 6 and
  `icons-category-b.md` say `--bz-primary` ring or edge;
  `icons-category-a.md` says border-strong. Side taken:
  `--bz-primary` 2px inset ring everywhere, because the radius
  spec owns selected-ring construction and primary is the
  selection hue in the chip system; border-strong remains the
  unselected boundary and the disabled-selected ring. Seat 85 to
  ratify the token name in the colour tables.
- **C4 Glyph colour on tint.** Slice A and `colour-light.md`:
  `--bz-primary-text` in light, `--bz-text` in dark. Slice B:
  text token in both themes. Side taken: slice A. The light
  contrast figures in slice A (8.52-9.22:1) are computed for
  primary-text; slice B's figures are for label text.
- **C5 Dark tint recipes incomplete.** Eight named dark recipes
  cover 7 of the 21 keys directly; 14 keys borrow a named recipe
  per section 1.2 (integration already flags this for seat 85).
  Side taken: borrow exactly as the icon specs assign, invent
  nothing. Until seat 85 extends the band, dark tiles for
  borrowed keys share hues with their source categories; identity
  is carried by silhouette and label, which the tint law already
  requires.
- **C6 Rail scroll padding.** `spacing-layout.md` and the results
  pattern say 16px; `badges-chips.md` 6.5 says 28px so a focused
  chip clears the 24px fade. Side taken: 28px, computed from
  spacing tokens, because focus visibility outranks the smaller
  inset and the fade width is agreed at 24px by all three.
- **C7 Menu category row is a disclosure button, not a link.**
  Rail rows navigate; menu rows with children expand, and the
  destination is the "All {label}" link in the child region.
  Side taken: disclosure, because a row that both navigates and
  previews children cannot serve touch (first tap must open),
  keyboard (focus must preview before Tab reaches children) and
  hover with one behaviour. Flagged for the audit seats because
  it is the one place category activation does not navigate; if
  overturned, the fallback is link rows with a separate 44px
  expand button per row, at the cost of 21 extra tab stops.
- **C8 Category count in the menu trigger label.** Some
  marketplaces put the current category name in the trigger.
  Side taken: trigger label is stable ("Categories"); current
  state lives in the panel, heading and breadcrumb. A changing
  trigger label breaks label-in-name stability and the header
  tab-stop budget accounting.
- **C9 Invalid enum handling.** Phase 1 says invalid renders
  unavailable or empty, never a default choice. Side taken:
  presentational enums (`variant`, `layout`, `presentation`)
  fall back to their default presentation, because geometry
  fallback cannot misstate data; semantic `mode` renders the
  error state, because guessing semantics can. Flagged because
  the split is this seat's reading of the grammar.
- **C10 Icon subset size.** Embedding all 21 category keys in
  both files may exceed the proposed gzip tiers. Side taken:
  tiers proposed in section 11 with a manifest-seat split by
  host-declared key list as the escape, rather than silently
  raising budgets or dropping keys. The rail must work with any
  subset of the 21; unknown or unembedded keys render `generic`.
- **C11 Retry verb.** `bz-category-retry` assumes `retry` is in
  the closed verb list; the list itself is owned by the API
  manifest seat. If `retry` is not admitted, the fallback is a
  host-slotted retry action in the `action` slot and no event.
- **C12 Bangla draft strings.** Twelve category labels and the
  full string catalog Bangla column are drafts from this seat,
  not speaker-reviewed. They are marked draft everywhere they
  appear and must be reviewed before shipping as built-in
  defaults; hosts may override every one.
- **C13 Tile label line-height.** `spacing-layout.md` 5.3 sizes
  the tile reserve at Bangla line-height 1.5; `typography.md`
  gives `small` a Bangla line-height of 1.60. Side taken:
  typography values, reserve 41.6px, tile min-block-size stays
  96px because 48 + 6 + 41.6 = 95.6. No geometry change results.
- **C14 Forced-colours selected construction.** Focus spec 9.2
  allows the rail either `Highlight` fill or 2px `Highlight`
  inset outline, one choice per variant. Side taken: inset
  outline plus bold plus check in every presentation, matching
  normal-mode geometry.

## 14. Out of scope and deferred

- Header composition, sticky behaviour and the category row
  collapse on scroll: header seat owns the host; this spec owns
  only the trigger and panel contract it slots.
- Bottom-nav Categories destination routing to the menu sheet:
  host composition; the sheet presentation is specified so that
  route needs no second component.
- Subcategory taxonomy, category ranking, personalised ordering
  and count computation: host services. Order is host order.
- Search-within-categories inside the menu: rejected for v1; the
  header search with category scope is the discovery path, and a
  second search field inside a disclosure panel breaks the
  keyboard model. Revisit only with usage evidence.
- Promotional content inside the panel beyond the host aside
  slot contract, and any category badge, sale marker or urgency
  treatment on category items: banned by the stacking and
  honesty rules, not deferred.
