# BazaarUI spacing and layout system

Phase 2 design specification, seat 3. Design only; no product code is
changed by this document. It designs against
`docs/redesign/research-integration.md` (responsive, touch, token
architecture, header/navigation, bottom navigation, validator sections)
and the standing law: zero emoji, custom SVG icons at stroke 1.8, no
external assets, single-file zero-dependency Web Components, `--bz-*`
tokens, taka default, render once and patch in place, honesty, form text
at least 16px, Bangla line-height reserves, RTL logical properties.

## 0. Governing rules

1. Container queries own component layout. Viewport queries own page
   chrome only (shell gutters, header row arrangement, bottom-nav
   visibility, footer shell). A component file must not contain a
   viewport width query (validator rule V2, section 12).
2. Container thresholds are exactly, in px of container inline size:
   `360 / 400 / 480 / 560 / 768 / 900 / 1024 / 1200`, plus one
   component-internal threshold, `168`, for the compact product card
   (card inline size). No other width threshold exists anywhere.
3. Touch floors are absolute and density-proof: 44px floor for every
   interactive target, 48px default control, 52px navigation target,
   56px primary sticky action. Compact density never goes below 44px.
4. All spacing comes from the `--bz-space-*` scale (section 1) or the
   named exceptions in section 1.4. Arbitrary padding, margin, gap or
   inset literals are a validator failure.
5. Logical properties only: `margin-inline`, `padding-block`,
   `inset-inline-start`, `border-start-start-radius`, `text-align:
   start`, and so on. Physical properties are banned (validator V3).
6. Components own their internal spacing. Hosts own external spacing
   between components. No component root carries a block-end margin.
7. Every reserved height (card metadata rows, sticky chrome, skeleton
   geometry) is sized for Bangla line-height first; English then fits
   inside the same box with no layout shift when language toggles.
8. `1rem = 16px` at default settings. Every token below is authored in
   rem so user font scaling grows spacing with text; px figures are the
   value at default settings and are the design-review numbers.

## 1. Spacing scale tokens

### 1.1 The scale

A 4px-base scale with 2px and 6px optical steps at the small end.
Tokens are semantic-tier: they cross into components, are not
host-themeable per brand, and count as one scale family against the
semantic token cap (Phase 1 token architecture). Each component maps
the steps it uses into its private alias block (section 1.5); body CSS
uses aliases with no fallbacks.

| Token | Value | px | Name | Primary use |
| --- | --- | --- | --- | --- |
| `--bz-space-0` | `0` | 0 | none | reset, flush joins |
| `--bz-space-1` | `0.125rem` | 2 | hairline | optical nudge only (1.4) |
| `--bz-space-2` | `0.25rem` | 4 | tight | icon-badge offset, dot gap |
| `--bz-space-3` | `0.375rem` | 6 | snug | label-to-hint, chip inner gap |
| `--bz-space-4` | `0.5rem` | 8 | compact | icon-to-text, related rows |
| `--bz-space-5` | `0.75rem` | 12 | cosy | card padding (compact), grid gap (mobile) |
| `--bz-space-6` | `1rem` | 16 | base | card padding, page gutter (mobile), field gap |
| `--bz-space-7` | `1.25rem` | 20 | roomy | panel padding, gutter (small tablet) |
| `--bz-space-8` | `1.5rem` | 24 | loose | section inner gap, gutter (tablet), grid gap (desktop) |
| `--bz-space-9` | `2rem` | 32 | section | between sections (mobile), column gap |
| `--bz-space-10` | `2.5rem` | 40 | major | between sections (desktop), gutter (wide) |
| `--bz-space-11` | `3rem` | 48 | page | page block padding (desktop), empty-state padding |
| `--bz-space-12` | `4rem` | 64 | hero | hero block padding, major page breaks |
| `--bz-space-13` | `5rem` | 80 | display | showcase/marketing bands only |
| `--bz-space-14` | `6rem` | 96 | display-xl | showcase/marketing bands only |

Steps 13 and 14 never appear inside a commerce component; they exist
for page bands (campaign hero, showcase foundations) so those surfaces
also stay on-scale.

### 1.2 Proximity rules (which step, when)

Spacing encodes relationship. The same relationship always takes the
same step, in every component:

| Relationship | Step | px | Examples |
| --- | --- | --- | --- |
| Glyph to its own badge/dot | 2 | 4 | cart badge offset, rating dot |
| Label to hint/error under it | 3 | 6 | field label, hint, error stack |
| Icon to its text label | 4 | 8 | button icon, nav item, chip icon |
| Rows inside one group | 4 | 8 | price rows, spec rows, facet options |
| Title to its first content row | 5 | 12 | card title to rating, panel heading |
| Content inside a card/panel | 5 or 6 | 12/16 | compact card 12, standard card 16 |
| Fields in a form stack | 6 | 16 | checkout fields, address form |
| Groups inside a section | 7 or 8 | 20/24 | variant axis to axis, facet group |
| Sections on one surface | 9 (mobile) / 10 (desktop) | 32/40 | PDP blocks, account panels |
| Page top/bottom breathing room | 9 / 11 | 32/48 | main block padding |
| Empty state / error state padding | 10 block, 6 inline | 40/16 | empty cart, zero results |

Rules:

- A gap is always smaller than the padding of the box that contains it,
  or equal at most. If inner gap exceeds container padding, the
  grouping reads inverted and is a design defect.
- Heading block-start space is at least 1.5x its block-end space
  (for example 24px above, 12px below at step 8/5). First heading in a
  panel takes no block-start space; the panel padding provides it.
- Never stack margin and gap for the same separation. Flex/grid
  containers use `gap`; block stacks use `margin-block-start` on all
  but the first child, or a stack wrapper with `gap`. One mechanism
  per container.
- Inline padding of a control is at least its block padding and at
  least step 5 (12px); primary buttons take step 7 (20px) inline.
- Two adjacent interactive targets are separated by at least step 4
  (8px) of non-interactive space, or are joined into one segmented
  control with a shared border. Target hit areas never overlap.

### 1.3 Directional spacing

- Use `gap` (direction-agnostic) wherever a flex or grid container
  exists; it is the default separation mechanism and is RTL-safe by
  construction.
- Where margin/padding is unavoidable, only the logical forms:
  `margin-inline-start/end`, `padding-inline`, `margin-block`,
  `padding-block-start/end`, `inset-inline-start/end`,
  `inset-block-start/end`.
- Rails and carousels: `scroll-padding-inline: var(--bz-space-6)`
  (16px) so a focused or snapped item never sits flush against the
  edge or under an edge fade.

### 1.4 Named exceptions (the only off-scale literals allowed)

| Literal | Where allowed | Why |
| --- | --- | --- |
| `1px` | borders, dividers, hairlines | device hairline, not spacing |
| `2px` (`--bz-space-1`) | optical alignment of icon to text baseline, badge nudge | glyphs are not optically centred in their box |
| `44px / 48px / 52px / 56px` | control heights (section 2) | touch law, expressed via control tokens |
| `env(safe-area-inset-*)` inside `max()`/`calc()` | sticky chrome, shell gutters | device geometry (section 7) |
| `100%`, `100dvh`, `1fr`, `minmax(...)` | layout sizing | not spacing |
| Aspect ratios `1/1`, `4/3`, `16/9` | media boxes | geometry, not spacing |

Anything else literal in `padding`, `margin`, `gap`, `inset`,
`top/right/bottom/left` (themselves banned), `scroll-padding` or
`scroll-margin` fails validation (V4).

### 1.5 Alias block pattern

Per Phase 1 token architecture, each component carries one alias block.
Spacing aliases are private and step-named so a reader can audit scale
use without leaving the file:

```css
:host {
  --_sp-2: var(--bz-space-2, 0.25rem);
  --_sp-4: var(--bz-space-4, 0.5rem);
  --_sp-5: var(--bz-space-5, 0.75rem);
  --_sp-6: var(--bz-space-6, 1rem);
  --_ctl:  var(--bz-control-h, max(44px, 3rem));
}
```

The fallback literal appears once, in the alias block, and equals the
canonical table value; body CSS references `--_sp-*` with no fallback.
Fallback drift is a validator failure (Phase 1).

## 2. Control-height scale

### 2.1 Tokens

Control heights are clamped at the 44px floor in the token itself, so
no host theme or density setting can break the touch law:

| Token | Definition | px at default | Use |
| --- | --- | --- | --- |
| `--bz-control-h-min` | `max(44px, 2.75rem)` | 44 | floor: compact controls, icon buttons, chips, stepper buttons, pagination, breadcrumb rows, footer link rows, facet options |
| `--bz-control-h` | `max(44px, 3rem)` | 48 | default: buttons, text inputs, selects, search field, quantity input, tabs |
| `--bz-control-h-nav` | `max(44px, 3.25rem)` | 52 | navigation targets: bottom-nav item, header actions, category-menu rows |
| `--bz-control-h-primary` | `max(44px, 3.5rem)` | 56 | primary sticky action (place order, buy now, add to cart in sticky bar), hero search |
| `--bz-control-h-lg` | `max(44px, 3.5rem)` | 56 | non-sticky prominent form action (checkout continue, OTP verify); same value as primary, separate name so the two can diverge later |

The `max(44px, ...)` clamp means: at default font size the rem value
rules; if a host shrinks root font size, the px floor holds; if the
user scales fonts up, controls grow with text. A host may raise a
control token; a host value below 44px is clamped by the token
definition and must never be honoured by removing the clamp.

### 2.2 Application rules

- Height is `min-block-size`, never fixed `height`, on any control that
  contains text. Bangla labels and 200 percent text zoom grow the
  control; they never clip. Fixed height is allowed only on pure-icon
  square buttons (44x44, 48x48, 52x52) and media boxes.
- Icon buttons are square at the same token as their row's control
  height: header actions 52x52, card wishlist 44x44, drawer close
  44x44, gallery arrows 44x44 (48x48 at container 1024 and up).
- Chips (filter, variant, address type): min-block-size 44px, inline
  padding step 6 (16px), icon-to-text gap step 4 (8px). A visually
  smaller pill inside a 44px hit area is rejected: the pill is the
  target, so the pill is 44px tall. Exception: non-interactive status
  chips (stock, delivery promise) may be 28px tall (1.75rem) because
  they are text, not targets; they must not look tappable.
- Quantity stepper: minus and plus buttons 44x44 each, value input
  min-inline-size 48px, total inline size at least 136px
  (44 + 48 + 44). In compact card context the stepper is not offered;
  the card CTA is a single 44px button.
- Pagination items: 44x44 minimum, gap step 2 (4px) between items,
  prev/next labelled buttons min-inline-size 72px.
- Rating input stars: each star a 44x44 target, gap 0 (targets abut;
  the star glyph is 24px centred in its 44px box).
- OTP boxes: 56px block size, inline size `clamp(44px, 12cqi, 56px)`
  per box; gap step 2 (4px) below container 360, step 4 (8px) at 360
  and up. Six 44px boxes plus five 4px gaps = 284px, which fits the
  288px content width of a 320px viewport inside 16px gutters without
  breaking the 44px floor.
- Form text is at least 16px (`1rem`) in every input, select and
  textarea, at every density and container size. Labels are at least
  14px (`0.875rem`); hints and errors at least 13px (`0.8125rem`).
  Density never reduces font size (section 8).
- Inline prose links are the one target-size exception (WCAG inline
  exception): they take `padding-block: var(--bz-space-1)` (2px) so
  the hit area grows without disturbing line rhythm, and never appear
  as the sole action in a row; row actions are 44px controls.
- Focus ring: 2px outline, 2px offset, on every interactive element.
  The 2px offset is reserved space: controls inside overflow-hidden
  containers sit at least 4px from the clipping edge, or the container
  uses `overflow: visible` / scroll padding so the ring is never cut.

## 3. Containers and breakpoints

### 3.1 Named containers

Hosts (or the showcase shell) establish containers; components query
them. Names prevent a nested container from capturing a query meant
for an outer one.

| Container name | Established on | Queried by |
| --- | --- | --- |
| `bz-shell` | page main wrapper | listing, PDP, cart, checkout, account layouts; footer |
| `bz-results` | product grid wrapper | product grid columns |
| `bz-card` | product card host | compact card internals |
| `bz-panel` | drawer/sheet/dialog panel | panel-internal stacking |

Host recipe (documented in Patterns, shipped in showcase):

```css
.bz-shell   { container: bz-shell / inline-size; }
.bz-results { container: bz-results / inline-size; }
```

Component query form: `@container bz-shell (min-width: 900px) { ... }`.
Unnamed container queries are banned (V1): they silently bind to the
nearest ancestor container, which changes meaning when a host nests
components. `container-type: inline-size` only; `size` containment is
banned because it collapses auto height. Note for hosts: an element
with inline-size containment cannot size to its contents on the inline
axis, so containers are always block-level wrappers with definite
inline size from their parent.

A component that must also work standalone (no host container) renders
its narrow layout by default and enhances at thresholds; absence of a
container is the mobile layout, never a broken one. This is the
standalone-fixture contract from Phase 1.

### 3.2 Threshold table

Each threshold has one primary meaning. Components may use a subset;
they may not invent others.

| Threshold | Range name | Primary meaning |
| --- | --- | --- |
| (below 360) | xs | single-column stacks, 2-column product grid (compact cards), bottom nav, sticky bars |
| 360 | sm | standard mobile: full card metadata, two-button rows fit |
| 400 | sm-plus | category grid 5 tiles, header actions gain labels in contained mode |
| 480 | md-sm | product grid 3 columns; form two-field rows (name/phone) |
| 560 | md | footer 2 columns; cart line item gains side price column; dialog becomes centred card |
| 768 | lg-sm | gallery + info two columns; account sidebar; footer identity + 2 link columns; product grid 4 |
| 900 | lg | checkout and cart two columns with sticky summary; product grid 5 |
| 1024 | xl | filter sidebar appears; PDP three zones; footer full grid; product grid 5 with sidebar results, 6 without |
| 1200 | xl-plus | shell max-width reached; product grid 6; checkout summary widens |

### 3.3 Container padding and gutter per breakpoint

Two different things: the page gutter (shell inline padding, viewport
chrome) and component container padding (inside a panel/card/section,
container-driven). Both are specified so they compose predictably.

Page gutter `--bz-gutter` (set by shell, viewport query, page chrome):

| Viewport inline size | `--bz-gutter` | px |
| --- | --- | --- |
| below 560 | `--bz-space-6` | 16 |
| 560 to 767 | `--bz-space-7` | 20 |
| 768 to 1023 | `--bz-space-8` | 24 |
| 1024 to 1439 | `--bz-space-9` | 32 |
| 1440 and up | `--bz-space-10` | 40 |

1439/1440 here is shell chrome, not a component threshold; the shell
stylesheet is the one place viewport queries and this one extra value
are allowed (V2 allowlist). Gutter is applied once, by the shell:
`padding-inline: max(var(--bz-gutter), env(safe-area-inset-left),
env(safe-area-inset-right))` (section 7). Components never re-apply
page gutter; full-bleed bands (campaign hero, footer background) break
out with negative inline margin equal to the gutter token, and their
inner content re-applies `padding-inline: var(--bz-gutter)` inside a
shell-max-width wrapper.

Component container padding (container query, inside components):

| Container inline size | Panel/section padding | Card padding | Dialog/sheet padding |
| --- | --- | --- | --- |
| below 400 | step 6 (16px) | step 5 (12px); compact card step 4 (8px) | step 6 (16px) |
| 400 to 767 | step 6 (16px) | step 5 (12px) | step 7 (20px) |
| 768 to 1023 | step 8 (24px) | step 6 (16px) | step 8 (24px) |
| 1024 and up | step 8 (24px) | step 6 (16px) | step 8 (24px) |

Block padding of panels equals inline padding, except sticky bars and
headers (section 6) and list rows (step 5 block, 12px, with 44px
min-block-size doing the real work).

## 4. Page shell

### 4.1 Max-widths

| Token | Value | px | Surfaces |
| --- | --- | --- | --- |
| `--bz-shell-max` | `75rem` | 1200 | default: listing, PDP, cart, checkout, account, footer inner |
| `--bz-shell-wide` | `90rem` | 1440 | listing with filter sidebar at very wide viewports, showcase |
| `--bz-shell-reading` | `45rem` | 720 | tracking detail, policy/help text, review list column |
| `--bz-shell-form` | `40rem` | 640 | single-column checkout below 900, auth, address book form |

Shell recipe: `inline-size: min(100%, var(--bz-shell-max));
margin-inline: auto; padding-inline: <gutter rule, 3.3>`.
The listing surface uses `--bz-shell-wide` only when the filter
sidebar is present (container 1024 and up); otherwise
`--bz-shell-max`. Content never stretches past its token: at a 1920px
viewport the listing column is 1440px with 40px gutters inside it and
the remaining space is page background, so line lengths and grid card
sizes stay in the designed range.

### 4.2 Shell vertical rhythm

- Main block padding: step 6 (16px) top on mobile (header already
  provides separation), step 8 (24px) at container 768 and up;
  block-end step 11 (48px) desktop, step 9 (32px) mobile, plus
  bottom-bar clearance where a bottom bar exists (section 6.4).
- Breadcrumb row: min-block-size 44px, margin-block-end step 4 (8px)
  before the page title; title margin-block-end step 6 (16px) before
  first content.
- Section stack gap: step 9 (32px) below container 768, step 10
  (40px) at 768 and up. Section heading to content: step 5 (12px).

### 4.3 Mobile / tablet / desktop summary

| Aspect | Mobile (viewport below 768) | Tablet (768 to 1023) | Desktop (1024 and up) |
| --- | --- | --- | --- |
| Gutter | 16px (20px from 560) | 24px | 32px (40px from 1440) |
| Shell max | full width | 1200px | 1200px, listing-wide 1440px |
| Header | logo row + search row, compact single row | main row + search, no utility strip | utility strip + main row + category row |
| Bottom nav | visible, fixed | visible in portrait contained mode only; hidden when header nav complete | hidden |
| Primary action | sticky bottom bar (56px) | sticky bottom bar in checkout/PDP | in-flow; summary column sticky |
| Filter | bottom sheet | bottom sheet / overlay panel | sidebar at container 1024 |
| Product grid | 2, then 3 from container 480 | 4 from container 768 | 5 from 900, 6 from 1200 |

Viewport decides chrome rows in this table; container decides every
component arrangement inside the shell. A narrow desktop window and a
wide phone in landscape therefore get the same component layouts.

## 5. Grid systems

All grids: `min-inline-size: 0` on every grid child (text truncation
depends on it, section 10), gaps from the scale, no fixed row heights
except reserved metadata rows (section 9.3).

### 5.1 Product grid

Columns are a function of the `bz-results` container only:

| `bz-results` inline size | Columns | Gap | Card inline size (approx, at range start) |
| --- | --- | --- | --- |
| below 480 | 2 | step 5 (12px) | 158px at 328px container: compact |
| 480 to 767 | 3 | step 5 (12px) | 152px at 480: compact; 176px at 560: standard |
| 768 to 899 | 4 | step 6 (16px) | 180px at 768: standard |
| 900 to 1199 | 5 | step 6 (16px) | 167px at 900: compact boundary; 192px at 1024 |
| 1200 and up | 6 | step 6 (16px), step 8 (24px) at shell-wide | 184px at 1200: standard |

```css
.grid { display: grid; grid-template-columns: repeat(2, 1fr);
        gap: var(--bz-space-5); }
@container bz-results (min-width: 480px) {
  .grid { grid-template-columns: repeat(3, 1fr); } }
@container bz-results (min-width: 768px) {
  .grid { grid-template-columns: repeat(4, 1fr);
          gap: var(--bz-space-6); } }
@container bz-results (min-width: 900px) {
  .grid { grid-template-columns: repeat(5, 1fr); } }
@container bz-results (min-width: 1200px) {
  .grid { grid-template-columns: repeat(6, 1fr); } }
```

Rules:

- Never 1 column, never 7. Below a 272px container the 2-column grid
  persists with compact cards (card about 130px); the compact card
  (5.2) is designed to remain legible there.
- Row gap equals column gap. Cards in a row stretch to equal height;
  the card CTA pins to the card block-end (`margin-block-start: auto`)
  so CTAs align across the row regardless of title length.
- Skeleton grid uses the identical template and gap; skeleton card
  geometry equals real card geometry (Phase 1), so loading to loaded
  has zero layout shift.
- With the filter sidebar present (shell container 1024 and up), the
  results container is narrower than the shell, so columns follow the
  results width automatically: a 1200px shell with a 256px sidebar and
  24px gap yields a 920px results container and 5 columns. This is
  correct behaviour, not a special case.
- Sponsored or campaign slots inside the grid occupy whole cells
  (1x1) or a full row (`grid-column: 1 / -1`) with reserved height;
  never a fractional cell that breaks column rhythm.

### 5.2 Compact card (card inline size below 168px)

The card host is the `bz-card` container. Below 168px the compact
variant applies, whatever the viewport:

- Card padding step 4 (8px) instead of step 5/6.
- Media aspect ratio stays 1/1; wishlist button stays 44x44, inset
  step 2 (4px) from the media corner, with a solid surface disc so it
  reads over any image.
- Title: 2 lines reserved (section 10), 14px text.
- Rating row and seller row: seller row hidden in compact (it returns
  in standard); rating row kept, 13px, reserved height held.
- Price block stacks: current price on one line (never truncated,
  section 10), old price and percent on the line below; in standard
  card they may share a line when they fit.
- CTA: full-width 44px button, label may shorten via the component's
  label contract (for example icon plus short label), never below
  13px text.
- Stock/delivery metadata: one row maximum in compact, ellipsis with
  full text in the accessible name.

At 168px and above the standard card applies: padding step 5 (12px),
step 6 (16px) when the card reaches 240px (a container query on
`bz-card` at threshold 168 is the only card-internal query; the 240px
padding step is expressed as `padding: clamp(12px, 6cqi, 16px)` so no
extra threshold is introduced).

### 5.3 Category tiles

Two variants, one geometry. Tile: icon disc 48px, label below, tile
min-block-size 96px (48 disc + 6 gap + two 13px label lines at Bangla
line-height 1.5 = 39px, total 93px rounded up to 96px), label 13px,
maximum 2 lines,
centred, `overflow-wrap: anywhere` forbidden (breaks Bangla conjuncts
visually); long single words ellipsis on line 2.

- Rail variant (default below shell container 768): horizontal scroll,
  tile inline size 68px, gap step 4 (8px), scroll-snap start,
  `scroll-padding-inline: 16px`, next tile peeks at least 24px at a
  360px viewport (328px content inside gutters - 4x68 tiles - 4x8
  gaps = 24px peek; tile 68px chosen to guarantee this). Edge fade
  24px, fade is
  decorative and never covers a focused tile (scroll padding handles
  it).
- Grid variant (shell container 768 and up, or host-selected):
  columns by container: 400: 5, 560: 6, 768: 8, 1024: 10, 1200: 12;
  gap step 5 (12px), step 6 (16px) at 1024 and up. Below 400 the grid
  variant is 4 columns. Tile stretches to its cell; icon disc stays
  48px centred, so wide cells add air, not bigger glyphs.
- Chip variant: 44px chips (section 2.2) in a wrapping row, gap
  step 4 (8px) both axes; used for filters and sub-categories, not
  top-level categories.

### 5.4 Footer columns

Footer inner width is `--bz-shell-max` (1200px) with shell gutters.
Regions in fixed order (Phase 1): assurance strip, main grid, payment
row, legal row, bottom bar. Empty regions are omitted entirely; the
grid templates below assume identity/contact, link columns and engage
block are present and re-flow when a region is absent (auto-placement,
no empty reserved columns).

| `bz-shell` container | Main grid template | Gap | Link columns |
| --- | --- | --- | --- |
| below 560 | `1fr` stack; identity, then link accordions, then engage | step 8 (24px) | accordion rows, 44px each |
| 560 to 767 | `1fr 1fr` | step 8 (24px) | 2 columns, no accordion |
| 768 to 1023 | `minmax(240px, 1.2fr) 1fr 1fr` | step 8 (24px) | 2 columns beside identity; engage full row below |
| 1024 to 1199 | `minmax(240px, 280px) repeat(3, minmax(120px, 1fr))` | step 8 (24px) | 3 link columns beside identity; engage full row below |
| 1200 and up | `minmax(280px, 320px) repeat(3, 1fr) minmax(260px, 300px)` | step 9 (32px) | 3 link columns plus engage column (link columns at least 156px at 1200) |

- Assurance strip: up to 3 claims; below 560 stacked rows (icon 24px,
  gap step 5), 560 and up `repeat(3, 1fr)` gap step 6; strip block
  padding step 6 (16px).
- Link rows: min-block-size 44px, text 14px, row gap 0 (the 44px box
  is the spacing); column heading margin-block-end step 4 (8px).
- Payment row: chips 32px tall (non-interactive), gap step 4 (8px),
  wraps; block padding step 6.
- Legal row: text 13px, links are 44px rows on mobile (stacked),
  inline with step 6 (16px) gaps at 768 and up; never accordioned.
- Bottom bar: block padding step 6 plus safe-area block-end
  (section 7); bottom-nav clearance added by shell when bottom nav is
  fixed (section 6.4), not by the footer itself.

### 5.5 Checkout and cart columns

| `bz-shell` container | Template | Gap | Summary behaviour |
| --- | --- | --- | --- |
| below 900 | `1fr`, max-inline-size 640px centred | step 8 (24px) between sections | summary in flow after sections; sticky place-order bar carries total (section 6.3) |
| 900 to 1199 | `minmax(0, 1fr) 380px` | step 9 (32px) | summary sticky, `inset-block-start: calc(var(--bz-header-h-compact) + 16px)` |
| 1200 and up | `minmax(0, 1fr) 400px` | step 10 (40px) | summary sticky as above |

At a 900px container the form column is 900 - 380 - 32 = 488px, wide
enough for two-field rows (each field at least 200px with a 16px gap:
200 + 16 + 200 = 416px). Cart uses the same templates with a 360px
summary at 900 and 380px at 1200; cart line items are full-width rows
inside the form column at every size.

Form field grid inside a section: `1fr` below container 480;
`1fr 1fr` with step 6 (16px) gap at 480 and up for paired fields
(name/phone, district/upazila); full-width fields span `1 / -1`.
Field stack gap step 6 (16px); label to control gap step 3 (6px);
hint/error to control gap step 3 (6px), reserved so an appearing error
does not shift following fields by more than its own line (error text
replaces hint text in the same reserved slot where both exist).

### 5.6 Gallery + buy-box (product detail)

| `bz-shell` container | Layout | Gap |
| --- | --- | --- |
| below 768 | stack: gallery (1/1 media, full gutter width), title/price, variants, buy actions in sticky bar | step 6 (16px) |
| 768 to 1023 | `minmax(0, 1fr) 360px`: gallery column, info column (buy-box inside info, below price) | step 8 (24px) |
| 1024 to 1199 | `minmax(0, 480px) minmax(0, 1fr)`: gallery fixed-max, info flexible, buy-box inside info | step 8 (24px) |
| 1200 and up | `480px minmax(360px, 1fr) 300px`: gallery, info, buy-box column sticky | step 8 (24px) |

- Gallery thumbnails: rail below stage at every size, thumb 64x64px
  (72x72 at container 1024 and up), gap step 4 (8px), scroll-snap,
  scroll-padding-inline step 4. Stage aspect ratio 1/1, max block size
  `min(560px, 70dvh)` so the buy actions stay reachable on short
  screens; media letterboxes (`object-fit: contain`) rather than
  cropping when the cap binds.
- Buy-box column (1200 and up): sticky at
  `calc(var(--bz-header-h-compact) + 16px)`, padding step 6 (16px),
  internal stack gap step 5 (12px), primary CTA 56px full width,
  secondary CTA 48px full width, gap step 4 (8px) between them.
- Below 1200 the buy-box is an in-flow panel with identical internal
  spacing; below 768 its primary action moves to the sticky buy bar
  (section 6.3) and the panel keeps price, delivery promise and
  secondary actions. The sticky bar and the in-flow primary never
  render simultaneously (one primary action rule, Phase 1).

### 5.7 Other grids

- Filter sidebar (shell container 1024 and up): listing template
  `256px minmax(0, 1fr)`, gap step 8 (24px); sidebar sticky at
  `calc(var(--bz-header-h-compact) + 16px)`, max-block-size
  `calc(100dvh - var(--bz-header-h-compact) - 32px)`, own scroll with
  `overscroll-behavior: contain`. Below 1024 filters are a bottom
  sheet (mobile) or overlay panel (tablet), never a squeezed sidebar.
- Account: below 768 stacked with a horizontal chip rail for sections;
  768 and up `240px minmax(0, 1fr)` gap step 8; 1024 and up
  `264px minmax(0, 880px)` gap step 9 (32px). Nav rows 48px
  (52px for the account root rows in contained mode), gap step 2.
- Review/QA list: single column, max-inline-size 760px, item gap
  step 8 (24px), item padding step 6 (16px) or divider-separated with
  step 6 block padding; photo strip thumbs 72x72 gap step 4.
- Order/tracking timeline: rail column 32px (icon 24px centred),
  content column `minmax(0, 1fr)`, column gap step 5 (12px), step row
  min-block-size 56px, connector line 2px centred in the rail.
- Comparison/spec table: attribute column 160px sticky inline-start,
  value columns min-inline-size 160px, horizontal scroll below the
  width that fits; cell padding step 4 block / step 5 inline
  (8px/12px), row min-block-size 44px.

## 6. Sticky chrome

### 6.1 Header heights

Header is sticky on the host element. Heights are exact and published
(section 6.4); content inside never exceeds them because rows are
fixed-height boxes with truncating text (section 10).

| Variant | Rows | Height |
| --- | --- | --- |
| Mobile expanded (viewport below 768) | logo/actions row 52px + search row 56px (48px field + 4px block padding each side) + 1px border | 109px |
| Mobile compact (scrolled) | single row 60px: logo mark 44px, search field 48px, cart 44px, block padding 6px + 1px border | 61px |
| Tablet (768 to 1023) | main row 64px + 1px border; search inline | 65px |
| Desktop expanded (1024 and up) | utility strip 36px (scrolls away, not sticky) + main row 72px + category row 48px + 1px border | sticky part 121px |
| Desktop compact (scrolled) | main row 64px + 1px border; category row collapsed | 65px |
| Checkout variant | single row 64px (logo, help, step slot) + 1px border, all viewports | 65px |

Compaction rules (Phase 1): hysteresis of 24px scroll travel before
toggling state, never hide-on-scroll, compaction deferred while focus
is inside a collapsing row, search retained in compact state at every
size. Height transition animates `block-size` of the collapsing row
only, 200ms, transform/opacity preferred where possible; under
reduced motion the change is instant. The published token updates at
the start of the transition so scroll-padding and sticky offsets are
correct throughout.

Header internal spacing: inline padding equals shell gutter; logo to
location gap step 6; search flexes with min-inline-size 160px;
action buttons 52x52 with gap step 2 (4px); badge offset inset-block-
start 2px, inset-inline-end 6px from the action box corner.

### 6.2 Bottom navigation

- Bar block size: 64px content (4px block-start padding + 56px item
  box + 4px block-end padding) plus `env(safe-area-inset-bottom)`.
  Item box 56px contains icon 24px, gap 2px, label 11px minimum in
  rem (`0.6875rem`) with reserved Bangla line box 18px
  (11px x 1.6, rounded up); icon + gap + label = 44px centred in the
  56px box, so large text scale grows the bar instead of clipping.
- Items: 5 canonical destinations, each `1fr`, min-inline-size 64px;
  at a 320px viewport each item is 64px and the canonical short Bangla
  labels fit on one line. Active pill: inset step 2 (4px) from item
  edges, radius full.
- Fixed mode (production chrome) vs contained mode (showcase/embedded)
  per Phase 1; fixed mode requires `viewport-fit=cover` and publishes
  its height token. The bar hides while the virtual keyboard is open,
  without content jump: shell bottom clearance stays reserved during
  keyboard display.

### 6.3 Sticky action bars (buy, place-order, compare)

One sticky bar at a time (Phase 1 claim protocol: place-order over buy
over compare tray over bottom nav). Shared geometry so replacement
never shifts content:

| Bar | Block size | Internal layout |
| --- | --- | --- |
| Sticky buy bar | 72px + safe-area | price stack inline-start (min-inline-size 96px), primary CTA 56px flexes, gap step 5 (12px), inline padding gutter, block padding step 4 (8px) |
| Place-order bar | 72px + safe-area | total/due stack inline-start, primary CTA 56px with amount in label, same padding/gap |
| Compare tray | 64px + safe-area | thumbs 44x44 gap step 4, compare CTA 48px |
| Bottom nav | 64px + safe-area | section 6.2 |

Buy and place-order bars share the 72px geometry deliberately: moving
from PDP to checkout, or the bar swapping with bottom nav, changes
content, not clearance. When a 72px bar replaces the 64px bottom nav,
shell clearance grows by 8px and the swap is instant (no animated
height) to avoid content drift under the user's thumb.

### 6.4 Published tokens and scroll padding

The shell owns these tokens; header and bars are built to match them,
and state changes update them. Shadow DOM cannot write to the host's
parent, so publication is a shell contract, not component magic:

| Token | Value | Set by |
| --- | --- | --- |
| `--bz-header-h` | current sticky header height (109px / 65px / 121px per 6.1) | shell, from header `data-state` via `:has()` or host script |
| `--bz-header-h-compact` | compact height (61px mobile, 65px otherwise) | shell, static per breakpoint |
| `--bz-bottom-bar-h` | `calc(64px + env(safe-area-inset-bottom, 0px))`, or 0 when no bar | shell |
| `--bz-sticky-bar-h` | `calc(72px + env(safe-area-inset-bottom, 0px))` when a buy/place-order bar is claimed, else `--bz-bottom-bar-h` | shell, from claim protocol |
| `--bz-scroll-pad-top` | `calc(var(--bz-header-h-compact) + 16px)` | shell |
| `--bz-scroll-pad-bottom` | `calc(var(--bz-sticky-bar-h) + 16px)` | shell |

Shell recipe:

```css
html {
  scroll-padding-block-start: var(--bz-scroll-pad-top);
  scroll-padding-block-end: var(--bz-scroll-pad-bottom);
}
main { padding-block-end: calc(var(--bz-sticky-bar-h) + 32px); }
section[id], [data-anchor] {
  scroll-margin-block-start: var(--bz-scroll-pad-top);
}
```

Rules:

- Scroll padding uses the compact header height, because any scroll
  that brings an anchor into view also triggers compaction; using the
  expanded height would leave a 48px dead gap on mobile.
- Focused elements are never obscured: scroll padding above plus
  `scroll-margin` on interactive rows inside sticky-adjacent lists.
- Toast stack offset: `inset-block-end: calc(var(--bz-sticky-bar-h)
  + 16px)`, inline-end gutter; toasts never cover the primary action.
- Drawer/sheet/dialog panels are exempt from scroll padding (they own
  their scroll), but their internal sticky headers/footers follow the
  same height table: panel header 64px, panel footer padding step 6
  plus safe-area, primary CTA 56px in sheet footers.
- Sticky elements inside components (summary column, sidebar,
  buy-box) offset from `--bz-header-h-compact + 16px` only; they never
  hardcode a header height.

## 7. Safe-area rules

- `viewport-fit=cover` is required host meta for fixed chrome; the
  showcase and Patterns recipe include it. Without it, insets are 0
  and layout still works (graceful, not broken).
- Bottom chrome (bottom nav, sticky bars, sheet footers, toast
  offset): `padding-block-end: max(var(--bz-space-4),
  env(safe-area-inset-bottom))` inside the bar, and the published
  height token includes the inset (6.4) so clearance math is exact.
- Inline insets (landscape notch): shell gutter becomes
  `max(var(--bz-gutter), env(safe-area-inset-left),
  env(safe-area-inset-right))` applied symmetrically via
  `padding-inline`. Symmetric application is deliberate: logical
  padding cannot know which physical side the notch is on without
  direction branching, and 16-40px of extra space on the non-notch
  side is cheaper than a direction bug. Fixed bars use the same
  symmetric rule for their inline padding.
- Top inset: header is sticky at `inset-block-start: 0`; in standalone
  PWA mode the shell adds `padding-block-start:
  env(safe-area-inset-top)` to the header host wrapper and
  `--bz-header-h` grows by the same amount via `calc()`. In browser
  mode the inset is 0 and nothing changes.
- Drawers: inline-end drawer width `min(420px, 100vw)`, padding-inline
  includes the inline inset rule; bottom sheet max-block-size
  `calc(100dvh - env(safe-area-inset-top) - 24px)` so the drag handle
  never sits under a notch; sheet footer padding-block-end includes
  the bottom inset.
- No interactive element sits inside a safe-area inset zone: insets
  are padding, never target space.

## 8. Density

Two densities: `comfortable` (default) and `compact`. Density is set
by `data-density="compact"` on the shell or a component host; it is a
spacing change only.

| Property | Comfortable | Compact |
| --- | --- | --- |
| Control height | 48px default (`--bz-control-h`) | 44px (`--bz-control-h-min`) |
| Row min-block-size | 56px list rows, 48px nav rows | 44px |
| Card/panel padding | step 6 (16px) | step 5 (12px) |
| Stack gaps | per section 1.2 | one step down, minimum step 4 (8px) |
| Grid gap | step 6 (16px) desktop | step 5 (12px) |
| Font sizes | unchanged | unchanged, form text still at least 16px |
| Touch floor | 44px | 44px, never below |

Compact is allowed only where the user is scanning many similar rows
with a pointer or large touch area to spare:

- Allowed: filter facet lists (desktop sidebar), spec/comparison
  tables, order-history and account lists at container 768 and up,
  footer link columns at container 1024 and up (rows stay 44px; only
  column gaps tighten), seller dashboard-style tables, showcase
  component index.
- Never compact: checkout and payment surfaces, OTP, quantity
  steppers, primary CTAs, bottom nav, sticky bars, variant picker,
  delivery/payment option cards, anything below container 768 in a
  purchase path, and any surface where an error costs money.
- Compact never reduces: icon-to-text gap below step 4 (8px), target
  separation below step 4, focus-ring offset, Bangla line-height
  reserves, or reserved metadata row heights.
- Density is not a user preference toggle in commerce surfaces; it is
  a host layout choice per surface. Mixing densities inside one
  component is banned; a compact list inside a comfortable panel is
  allowed only at the panel boundary (the list is its own component).

## 9. Alignment and optical spacing

### 9.1 Baselines and rows

- Text rows align on the baseline (`align-items: baseline`) when font
  sizes differ in one row: price + old price + percent, title + count,
  label + value in summary rows. Icon + text rows align centre, with
  the icon optically nudged `translateY(1px)` when paired with 13-14px
  text (glyph mass sits high); the nudge is a transform, never margin,
  so layout boxes stay exact.
- Numbers in columns (price summary, cart totals, spec values) are
  tabular (`font-variant-numeric: tabular-nums`), aligned inline-end,
  with the taka sign in its own span so digits align across rows.
  Amount columns reserve min-inline-size for the widest expected value
  (price summary amount column 112px) so rows do not jitter when
  values update in place.
- Icon sizes pair with text: 14px text takes 16px icon, 16px text
  takes 20px icon, standalone nav/header icons 24px, empty-state
  illustration icons 48px. Icon-to-text gap step 4 (8px) at 16/20px
  icons, step 3 (6px) at 16px icon with 13-14px text. Stroke is 1.8
  at every size (standing law); optical size comes from the box, not
  stroke changes.

### 9.2 Optical corrections

- Buttons with a leading icon: inline-start padding is 4px less than
  inline-end padding (icon mass reads as padding). Example primary:
  `padding-inline: 16px 20px` in LTR terms, authored logically as
  start step 6, end step 7. Trailing chevron buttons mirror this.
- Circular icon buttons: glyph centred geometrically; badge sits at
  inset-block-start 2px / inset-inline-end 6px so it overlaps the
  disc edge, not the glyph.
- Cards: media is flush to card edges (radius clips it); text padding
  step 5/6 applies below media only. A card with a top badge row
  reserves the badge height (24px) inside the media box, never as
  extra card height, so grid rows stay aligned.
- Dividers between list rows inset to the text start (padding-inline-
  start of the row content, typically 16px, or 56px when a leading
  40px thumb/icon plus 16px gap precedes text), so the rule aligns
  with text, not the container edge. Full-bleed dividers only between
  major sections.
- Headings above grids align with the first card's text inset only
  when the heading is inside a panel; page-level headings align with
  the gutter, cards start at the gutter. Never fake alignment with
  negative margins.

### 9.3 Reserved metadata rows (grid alignment)

Product card rows reserve fixed block sizes so cards align in a grid
row and patch-in-place updates never shift neighbours. Sizes assume
Bangla line-height (section 10.2); if typography tokens specify a
larger line-height, the reserve is `calc(lines * 1em * var(--bz-lh-*))`
and grows accordingly.

| Row | Lines | Text | Reserve |
| --- | --- | --- | --- |
| Title | 2 | 14px, lh 1.55 | 44px (`2.75rem`) |
| Rating / sold row | 1 | 13px, lh 1.5 | 20px (`1.25rem`) |
| Price row | 1 | 18px, lh 1.35 | 24px (`1.5rem`) |
| Old price / percent row | 1 | 13px, lh 1.5 | 20px |
| Stock / delivery row | 1 | 13px, lh 1.5 | 20px |
| CTA | 1 | button | 44px |

Row gaps step 2 (4px) between metadata rows, step 4 (8px) before the
CTA. A missing row (no rating, no old price) keeps its reserved box
empty in grid context; in rail context the same reserves apply so rail
cards match grid cards. Skeleton card uses these exact reserves.

## 10. Overflow and truncation

### 10.1 General rules

- Every flex/grid child that contains text gets `min-inline-size: 0`.
  Without it, truncation silently fails and the page scrolls sideways;
  validator V6 greps grid/flex templates for the companion rule in
  component CSS where text children exist (manual review where grep
  cannot prove it).
- No horizontal page scroll at any container width from 280px up, in
  LTR or RTL, English or Bangla, at 200 percent text zoom. Horizontal
  scroll exists only inside designated rails and tables, which carry
  scroll padding and visible affordance (peek or fade).
- Long unbroken strings (URLs, order IDs, phone numbers) use
  `overflow-wrap: anywhere` only in metadata contexts (order detail,
  address display), never in titles or Bangla prose, where it breaks
  conjunct shaping visually. IDs and amounts are bidi-isolated
  (`<bdi>` or `unicode-bidi: isolate`) so RTL layout cannot reorder
  them.

### 10.2 Bangla allowances

Bangla glyphs need more line box than Latin at the same font size:
matra headline, below-baseline conjuncts and vowel signs clip at Latin
line-heights. Minimum line-height multipliers (typography seat owns
the tokens; spacing reserves use these floors):

| Text role | Latin floor | Bangla floor | Reserve basis |
| --- | --- | --- | --- |
| Display / heading | 1.2 | 1.35 | heading reserves |
| Title (card, panel) | 1.35 | 1.55 | 2-line title reserve 44px at 14px |
| Body | 1.5 | 1.65 | paragraph stacks |
| Label / meta | 1.4 | 1.5 | rows, chips, nav labels |
| Button | 1.25 | 1.4 | control min-block-size absorbs it |

- Two-line allowance: any title that can wrap reserves two Bangla
  lines (card title, category tile label, product title in cart line
  item, address name). Single-line truncation is allowed only where
  section 10.3 lists it.
- Controls containing Bangla text use `min-block-size` (section 2.2)
  so the taller line box grows the control; fixed-height text
  containers are banned.
- `letter-spacing` is 0 for Bangla and Arabic script (Phase 1 RTL
  rule); tracking tokens apply to Latin uppercase labels only.
- Truncation is grapheme-safe: CSS line-clamp handles shaping, but
  JS-side truncation (accessible names, titles) must not split a
  conjunct or vowel sign; use `Intl.Segmenter` grapheme boundaries.

### 10.3 Truncation table

| Element | Behaviour | Full text available via |
| --- | --- | --- |
| Card title | clamp 2 lines, ellipsis | stretched link accessible name, `title` attribute |
| Seller name (card) | 1 line ellipsis | `title`, seller card |
| Breadcrumb crumbs | 1 line ellipsis, middle crumbs collapse first, current crumb priority, max-inline-size 220px per crumb (280px current) | `title` on truncated crumb |
| Category tile label | clamp 2 lines | accessible name |
| Chip label | 1 line ellipsis, chip max-inline-size 100% of container | accessible name, `title` |
| Price / amount | never truncated, never wraps mid-amount; compact card stacks old price below | n/a |
| Header location label | 1 line ellipsis, max-inline-size 160px desktop | `title` |
| Cart line title | clamp 2 lines | link accessible name |
| Address display | wraps fully, no clamp | n/a |
| Review/QA body | no clamp in list; host may clamp at 6 lines with a 44px "read more" control | expansion in place |
| Toast message | clamp 3 lines | action label stays visible; message is not the only copy of critical info |
| Button label | never truncated; button grows (min-block-size) or label shortens via label contract | n/a |
| Table cell | wraps; numeric cells nowrap with tabular figures | horizontal scroll region |

Ellipsis uses the single character `...` rendered by CSS
`text-overflow: ellipsis` (the glyph itself), never three typed dots
in strings.

## 11. Surface layout patterns

Diagrams are schematic; numbers are the law. `[]` is a component or
region, widths in px at the stated container.

### 11.1 Listing (search / category)

Mobile, shell container below 768 (results 2 columns, compact cards):

```
+--------------------------------------------------+
| header (sticky, 109 -> 61 compact)               |
+--------------------------------------------------+
| breadcrumb 44 | title | result count             |
| category chip rail (scroll, 44 chips)            |
| [Filter 48] [Sort select 48]   <- toolbar row    |
+--------------------------------------------------+
| +-------------+ 12 +-------------+               |
| | card        |    | card        |  2 cols     |
| | 1/1 media   |    |             |  gap 12     |
| | title 2 ln  |    |             |             |
| | price / CTA |    |             |             |
| +-------------+    +-------------+               |
| ... rows, sponsored cell or full-row slot ...    |
| [Load more 48] / pagination 44 items             |
+--------------------------------------------------+
| footer                                           |
| bottom nav (fixed, 64 + inset)                   |
+--------------------------------------------------+
```

Desktop, shell container 1024 and up (sidebar + results):

```
+------------------------------------------------------------------+
| utility 36 (scrolls away)                                        |
| header main 72 + category 48 (sticky 121 -> 65)                  |
+------------------------------------------------------------------+
| breadcrumb / title / count                                       |
| +----------+ 24 +----------------------------------------------+ |
| | filter   |    | toolbar: chips + sort                        | |
| | sidebar  |    | +-------+ 16 +-------+ 16 +-------+ 16 ...   | |
| | 256      |    | | card  |    | card  |    | card  |  5 cols  | |
| | sticky   |    | +-------+    +-------+    +-------+          | |
| | own      |    | ...                                          | |
| | scroll   |    | pagination                                   | |
| +----------+    +----------------------------------------------+ |
+------------------------------------------------------------------+
| footer (full grid)                                               |
+------------------------------------------------------------------+
```

Toolbar row: filter button and sort select are 48px, gap step 4;
active filter chips wrap below the toolbar, gap step 4, each chip
44px with a 44px remove target inside the chip box. Results count text
sits inline-start, sort inline-end; below container 400 they stack
(count row 20px, then toolbar).

### 11.2 Product detail

Mobile (below 768):

```
+--------------------------------------------------+
| header compact-capable                           |
| gallery stage 1/1 (max 70dvh)                    |
| thumb rail 64 thumbs, gap 8                      |
| title (wraps, no clamp) | rating row             |
| price block | old price + percent                |
| variant axes (44 chips/swatches, gap 8)          |
| delivery promise strip                           |
| buy-box panel (price, delivery, secondary CTA)   |
| description / specs / reviews / QA sections      |
| related product rail                             |
+--------------------------------------------------+
| sticky buy bar 72 + inset: price | [Buy 56]      |
+--------------------------------------------------+
```

Desktop (1200 and up, three zones):

```
+------------------------------------------------------------------+
| header                                           |
| breadcrumb                                       |
| +-----------+ 24 +----------------+ 24 +-------+ |
| | gallery   |    | title / rating |    | buy-  | |
| | 480       |    | price block    |    | box   | |
| | stage 1/1 |    | variants       |    | 300   | |
| | thumbs 72 |    | delivery strip |    | sticky| |
| +-----------+    | seller card    |    | CTA56 | |
|                  +----------------+    +-------+ |
| description | specs table | reviews | QA         |
| related grid (6 cols at 1200 results)            |
+------------------------------------------------------------------+
```

Section stack gap step 9/10; section heading margin-block-end step 5;
spec table per 5.7; review list max 760px even inside the 1200 shell.

### 11.3 Cart

Mobile (below 900): line items stack, summary in flow, sticky bar
carries total + checkout CTA. Line item: thumb 76x76 (88x88 at
container 560 and up), gap step 5 (12px), title clamp 2, variant/meta
rows 20px reserves, stepper 44 buttons, price inline-end; remove and
save-for-later are 44px text buttons in a row gap step 4. Seller
grouping header row 44px when multi-seller, parcels separated by
step 8 (24px) and a divider.

```
+--------------------------------------------------+
| header (checkout variant on checkout, standard   |
|         header on cart)                          |
| title + item count                               |
| [thumb 76] title 2 lines            price        |
|            variant / delivery meta               |
|            [stepper 44]  [Remove] [Save]         |
| ------------------------------------------------ |
| [thumb 76] ...                                   |
| coupon box (collapsed disclosure 48)             |
| price summary panel                              |
+--------------------------------------------------+
| sticky bar 72 + inset: total | [Checkout 56]     |
+--------------------------------------------------+
```

Desktop (900 and up): `minmax(0,1fr) 360px` gap 32, summary sticky;
line item price column aligns inline-end across items (amount column
112px reserve, section 9.1).

### 11.4 Checkout

One page, progressive sections (Phase 1). Checkout header variant,
no bottom nav, no promo. Sticky place-order bar replaces bottom nav
below container 900; at 900 and up the summary column is sticky and
the place-order CTA lives in it (56px), with the bar absent.

```
Mobile (<900)                 Desktop (>=900)
+------------------------+    +--------------------------------------+
| checkout header 65     |    | checkout header 65                   |
| steps indicator 44     |    | steps indicator                      |
| [1 Address section]    |    | +-------------------+ 32 +---------+ |
| [2 Delivery section]   |    | | 1 Address         |    | summary | |
| [3 Payment section]    |    | | 2 Delivery        |    | 380     | |
| [4 Review section]     |    | | 3 Payment         |    | sticky  | |
| summary in flow        |    | | 4 Review          |    | [Place  | |
+------------------------+    | +-------------------+    |  order  | |
| place-order bar 72     |    |                          |  56]    | |
| total/due | [Place 56] |    |                          +---------+ |
+------------------------+    +--------------------------------------+
```

Section shell: padding step 6 (16px) mobile, step 8 (24px) at
container 768 and up; section gap step 6 (16px) mobile, step 8 (24px)
desktop (tighter than content pages: checkout is one task). Section
heading row 48px with step number disc 28px and edit action 44px when
complete. Option cards (delivery, payment): min-block-size 64px,
padding step 5 block / step 6 inline, radio disc 24px with 44px hit
area, gap step 5 between cards. Error summary at top of the form
column, padding step 6, links are 44px rows.

### 11.5 Account

Mobile: identity header block (avatar 56px, name, phone), section chip
rail (44px chips, scroll), active section panel full width, rows 56px
with chevron, gap 0 with inset dividers. Desktop (768 and up):
sidebar 240px (264px at 1024) nav rows 48px, content column panels
stacked gap step 8; forms inside content max-inline-size 640px.
Danger zone (delete account) separated by step 10 (40px) and its own
panel; never adjacent to a primary action.

```
Mobile                        Desktop (>=1024)
+------------------------+    +--------------------------------------+
| identity block         |    | identity block                       |
| chip rail (scroll)     |    | +--------+ 32 +--------------------+ |
| [active panel]         |    | | nav    |    | panel              | |
| rows 56, dividers      |    | | 264    |    | form max 640       | |
+------------------------+    | | rows48 |    | panel              | |
| bottom nav             |    | +--------+    +--------------------+ |
+------------------------+    +--------------------------------------+
```

### 11.6 Tracking (order detail)

Reading shell max 720px centred at every size; wider shells do not
stretch tracking. Order header card: status, order ID (bidi-isolated,
wraps anywhere), placed date, ETA range. Timeline per 5.7 (rail 32px,
rows min 56px). Parcel cards stack gap step 6; line items compact
rows (thumb 56x56, title clamp 2, qty/price inline-end). Amount block
uses price-summary geometry (amount column 112px, due-on-delivery
hero row 32px text). Help/actions row: two 48px buttons gap step 4,
stack below container 400.

```
+--------------------------------------------------+
| header                                           |
|        +----------------------------------+      |
|        | status / order id / ETA          |      |
|        | timeline: o--- placed            |      |
|        |           o--- packed            |      |
|        |           o--- shipped           |      |
|        |           o--- delivered         |      |
|        | parcel items / amounts / help    |      |
|        +----------------------------------+      |
|        max 720, gutter outside                   |
+--------------------------------------------------+
```

## 12. Validator rules

These extend the Phase 1 validator; all are hard failures in CI, run
over component files, showcase CSS and any shipped theme CSS. The
shell stylesheet (page chrome) is the single allowlisted file for V2
and the 1440 gutter value.

- V1 Breakpoint allowlist. Every `@container` width value is one of
  `168, 360, 400, 480, 560, 768, 900, 1024, 1200` px, and every
  container query is named (`bz-shell`, `bz-results`, `bz-card`,
  `bz-panel`). `168` appears only in the product-card (and skeleton-
  card) file. Range syntax (`width >= 900px`) is allowed with the same
  values; `em`/`rem` thresholds are banned (they drift from the px
  table under root font changes; container thresholds are layout
  geometry, not text size).
- V2 Viewport queries banned in components. `@media` width/height
  queries fail in component files. Allowed `@media` in components:
  `prefers-color-scheme`, `prefers-reduced-motion`, `forced-colors`,
  `hover`, `pointer`, `orientation` only where Phase 1 requires it
  (bottom-nav landscape row). Shell/showcase files may use viewport
  width queries for chrome only, values from the allowlist plus 1440.
- V3 Physical property ban. Banned: `margin-left/right`,
  `padding-left/right`, `left`, `right`, `top`/`bottom` where a
  logical form exists (`inset-block-start/end` required; `top: 0` on
  sticky is rewritten), `border-left/right` and corner longhands,
  `text-align: left/right`, `float: left/right`, `clear: left/right`,
  `background-position` with `left/right` keywords, `transform:
  translateX(...)` with a literal sign. Allowlist, each entry
  commented in code with reason: `translateX(calc(var(--bz-dir, 1) *
  ...))` using the direction sign token (drawer slide, rail arrows),
  `box-shadow` offsets (no logical form exists), `background-position`
  percentages, `inset: 0` shorthand (symmetric), keyframe transforms
  on the block axis. The allowlist is enumerated in the validator
  config; new entries need a design-spec amendment, not a code comment
  alone.
- V4 Spacing literals. `padding`, `margin`, `gap`, `inset` and their
  longhands, `scroll-padding`, `scroll-margin`: values must be
  `var(--_sp-*)`, `var(--bz-space-*)`, `var(--bz-gutter)`, `0`, or a
  `calc()`/`max()` composed of those plus `env(safe-area-inset-*)`.
  Literal exceptions: `1px` borders (not spacing properties), `2px`
  optical nudge via `--bz-space-1` only. Any other px/rem literal in
  a spacing property fails, including in shorthand positions.
- V5 Control floors. Interactive selectors (button, a[href], input,
  select, textarea, [role=button], summary, label wrapping a control)
  must declare `min-block-size` from the control tokens
  (`--_ctl*` aliases) or a larger token value. A literal
  `min-block-size`/`height` below 44px on an interactive selector
  fails; fixed `height` on a text-bearing control fails (min-block-
  size required, section 2.2). Form text: `font-size` below `1rem`
  on input/select/textarea fails.
- V6 Overflow guards. `grid-template-columns` with `1fr` tracks must
  use `minmax(0, 1fr)` where a track contains text, or the file
  declares `min-inline-size: 0` on the children; `100vw` width fails
  (scrollbar overflow; use `100%` or `100dvw` only for fixed chrome
  width with safe-area padding). `overflow-x: hidden` on body/html
  fails: it masks defects instead of fixing them; rails declare their
  own `overflow-x: auto`.
- V7 Sticky geometry. `position: sticky/fixed` elements declare their
  block size from section 6 values or tokens; hardcoded header/bar
  heights outside the header, bottom-nav and sticky-bar components
  fail (consumers use `--bz-header-h-compact` / `--bz-sticky-bar-h`).
  More than one fixed bottom bar in a showcase pattern fails the
  browser check (one-sticky-bar protocol).
- V8 Density guard. `[data-density="compact"]` rules may not set
  control heights below `--bz-control-h-min`, font sizes, or gaps
  below `--bz-space-4`; compact selectors in checkout/payment/OTP
  component files fail outright.
- V9 Token discipline (Phase 1, restated for spacing): spacing token
  fallbacks appear only in alias blocks and equal the canonical table;
  raw scale values elsewhere fail under V4; unused spacing aliases
  fail.

Browser-check assertions that pair with these static rules (Phase 1
matrix): no horizontal overflow at 320/360/390/768/1024/1440 widths in
English/Bangla and LTR/RTL; focused element never under sticky chrome
(scroll-padding proof); product grid column count matches section 5.1
at each results-container width; compact card active below 168px card
width; bottom bar and sticky bar never co-present; Bangla two-line
title reserve holds with no card height change between languages.

## 13. Decisions and open items

Decided here: scale steps and names; control token definitions with
the 44px clamp in-token; gutter table; shell max-widths; grid column
tables; compact card at 168px; sticky heights and published-token
contract; safe-area symmetric inline rule; density scope; reserved row
heights; truncation table; validator rules V1-V9.

Deferred with reason:

- Exact Bangla line-height token values: typography seat owns them;
  section 10.2 floors are the contract spacing reserves are built on.
  If typography lands higher, reserves grow via the `calc()` form in
  9.3 with no layout redesign.
- Whether the listing shell-wide 1440px is the default at very wide
  viewports or opt-in per host: host/Patterns decision; both widths
  are specified so either choice is on-system.
- Foldable and dual-screen posture layouts: no threshold in the
  allowlist covers the fold; bottom-nav slot caps (Phase 1) are the
  only fold provision until a host requirement exists.
