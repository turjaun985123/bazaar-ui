# BazaarUI showcase responsive behaviour

Phase 2 design specification, designer seat 84 of 100. Design only; no
product code is changed by this document. It is the responsive contract
for the whole showcase: shell chrome and every page type (home,
components index, component detail, foundations, patterns, search,
unknown route). It designs against
`docs/redesign/research-integration.md` (responsive, touch, showcase,
validator and browser-matrix directives), `spacing-layout.md`
(threshold allowlist, gutters, sticky tokens, safe-area, density),
`showcase-shell-ia.md` (routes, header, sidebar, drawer, search entry,
preferences panel), `showcase-home.md`, `showcase-components-index.md`,
`showcase-component-detail.md` (stage frame and width switcher),
`showcase-foundations-colour.md`, `showcase-foundations-icons.md`,
`pattern-results-page.md`, `typography.md` (text scaling),
`focus-forced-colors.md`, `motion.md`, and the standing law: zero
emoji, custom SVG icons requested by key only, no external assets,
single-file zero-dependency Web Components, `--bz-*` tokens, token
names only in this spec, taka default in hosted demos, honesty in
every readout.

Where a sibling page spec sized a layout by viewport width, this spec
re-sizes it by the width the page actually receives inside the shell.
That is not a stylistic preference. The shell sidebar and gutters
consume 352px of a desktop viewport, so a page that designs for
"1024px and up" receives 672px, and a page that designs for a 1200px
column never receives it at any viewport. Section 1 proves the
arithmetic; sections 4 and 5 build every page matrix on it; section
17 records each sibling rule this spec overrides, the side taken, and
the ratification owed by seat 85 (token and manifest reconciliation)
and audit seat 97.

## 0. Laws

1. **Two width systems, never mixed.** Viewport width decides shell
   chrome only: header element set, sidebar versus drawer, search
   entry form, preferences panel form, page gutter step. Container
   width decides everything inside the content column: page grids,
   two-column regions, table form, toolbar form, hosted component
   layout. A page spec that keys an internal layout to viewport width
   is a defect under this spec, however reasonable the number looks.
2. **Threshold allowlist is closed.** Container thresholds are exactly
   360 / 400 / 480 / 560 / 768 / 900 / 1024 / 1200px, plus 168px for
   the compact product card inside hosted demos, per
   `spacing-layout.md` section 3.2 and validator rule V1. Shell
   viewport chrome uses the same values plus 1440px for the gutter
   step (V2 allowlist). No other width threshold exists in showcase
   CSS. In particular 720px, 1100px and 1280px, which appear in
   sibling foundations and detail specs, are not thresholds; section
   17 maps each one onto the allowlist.
3. **The page never scrolls sideways.** At every viewport from 320px
   up, in English and Bangla, LTR and RTL, at 100, 130 and 200
   percent text scaling, and at 200 and 400 percent browser zoom,
   the document has no horizontal scrollbar. Horizontal scrolling
   exists only inside designated regions listed in section 10, each
   labelled, focusable, and visibly affordanced. `overflow-x: hidden`
   on the root or body is banned as a mask (spacing validator V6);
   overflow is fixed at its source or contained in a named region.
4. **320px is a designed floor, not a degradation.** Every page type
   has a complete, usable layout at a 320px viewport (288px content
   column), proven element by element in section 6. Below 320px the
   layout must still render without overlap or clipped controls, but
   no page is designed for it and no acceptance cell gates on it.
5. **Touch floors are absolute.** 44px minimum target in both
   dimensions for every standalone control, 48px default control
   height, 52px for navigation targets where the spacing spec
   requires it, 8px minimum separation between adjacent targets,
   at every width, density, text scale and pointer type. A visually
   smaller pill inside a 44px hit area is allowed only for the
   non-interactive status chip exception and the count-chip
   construction in section 9; interactive pills are 44px tall.
6. **Nothing shrinks to fit by lying.** A stage labelled 768px is
   768px and scrolls inside its wrapper on a 390px screen. A table
   that does not fit scrolls or reflows to labelled cards; columns
   are never dropped, truncated into meaninglessness, or hidden
   behind a disclosure a phone visitor must discover. A label that
   does not fit wraps or its element leaves the header by the drop
   ladder in section 3.3; navigation labels never truncate.
7. **Sticky is a budget, not a habit.** The shell header is always
   sticky. At most one page-level sticky element may join it (one
   toolbar, or one rail, or the detail stage), the combined sticky
   block size is capped in section 3.6, and short viewports
   (landscape phones) unstick the page element rather than letting
   chrome eat the reading area. Hosted demos never add shell sticky
   elements; their sticky chrome is contained in the stage.
8. **Bangla and RTL are layout inputs, not translations applied
   later.** Every measurement in this spec is checked against Bangla
   labels at plus 35 percent text length and Bangla line-height
   reserves, and against a mirrored RTL shell at the smallest
   widths. A layout that fits in English and breaks in Bangla is
   broken. Section 13 gives the per-element rules.
9. **Zoom and text scaling reflow; they never clip.** Browser zoom
   changes effective width and the ordinary rules apply. Text
   scaling grows rem-based spacing, control heights and grid minima
   while px container thresholds stay fixed, so showcase grids key
   their minima in rem (section 7) and fixed-height text containers
   are banned everywhere in the showcase.
10. **Screenshots are evidence, never baselines by stealth.** The
    artifact viewports in section 15 exist so the user can judge
    design on real renders at the gate sizes. No pixel-diff gate
    exists until the user approves baselines, per Phase 1. Captured
    screenshots are CI artifacts, never committed to the repository.

## 1. The width model

### 1.1 Containers

Three nested width contexts exist, and each layout rule names the one
it queries:

| Context | Established on | Queried by |
| --- | --- | --- |
| Viewport | the browser window | shell chrome only (section 3) |
| Content column | the `main` element, named container `bz-shell` | every page layout in sections 4 and 5 |
| Stage | a demo stage frame, named container `bz-shell` again (nested, shadowing the page container) | hosted components inside the stage, exactly as a production host container would |

Naming the stage container `bz-shell` is deliberate: hosted
components query `bz-shell`, `bz-results`, `bz-card` and `bz-panel`
by name (spacing section 3.1), and the stage must answer those
queries with the stage width, not the page width. Nested named
containers shadow outer ones for their subtree, which is precisely
the instrument the detail width switcher needs. The results column
inside a pattern stage establishes `bz-results`; a product card
establishes `bz-card`; drawers and sheets establish `bz-panel`, all
per the spacing spec, unchanged.

This spec moves the page-level `bz-shell` container from the layout
row (sidebar plus content, as `showcase-shell-ia.md` section 2.2
states) onto the `main` content column. The layout row is wider than
the page by the sidebar and gap, so a page querying it would lay out
for width it does not have. Conflict C1, section 17.

Container queries are always named. `container-type: inline-size`
only; size containment is banned (it collapses auto height). A page
mounted without the shell (standalone fixture, print preview of a
fragment) renders its narrow layout by default and enhances at
thresholds; absence of a container is the mobile layout, never a
broken one.

### 1.2 Content column arithmetic

Shell facts, from `showcase-shell-ia.md` section 2.2 and
`spacing-layout.md` section 3.3: shell max inline size
`--bz-shell-wide` (1440px) for the layout row, centred; gutter
`--bz-gutter` is 16px below viewport 560, 20px at 560 to 767, 24px
at 768 to 1023, 32px at 1024 to 1439, 40px at 1440 and up, each
raised symmetrically by safe-area insets (section 8); sidebar 264px
at viewport 1024 and up, absent below; sidebar-to-content gap
`--bz-space-8` (24px) at 1024 to 1439, `--bz-space-10` (40px) at
1440 and up.

Content column width C is therefore:

```text
viewport below 1024:  C = viewport - 2 x gutter
viewport 1024-1439:   C = viewport - 64 - 264 - 24 = viewport - 352
viewport 1440 and up: C = 1440 - 80 - 264 - 40 = 1056 (capped)
```

| Viewport | Gutter | Sidebar + gap | Content C | Note |
| --- | --- | --- | --- | --- |
| 320 | 16 | 0 | 288 | designed floor, section 6 |
| 360 | 16 | 0 | 328 | small-mobile cell |
| 390 | 16 | 0 | 358 | gate viewport 390x844 |
| 480 | 16 | 0 | 448 | |
| 560 | 20 | 0 | 520 | gutter step |
| 768 | 24 | 0 | 720 | tablet portrait |
| 844 | 24 | 0 | 796 | landscape phone, section 7.3 |
| 900 | 24 | 0 | 852 | |
| 1024 | 32 | 288 | 672 | sidebar appears; C drops by 180 |
| 1200 | 32 | 288 | 848 | |
| 1280 | 32 | 288 | 928 | |
| 1440 | 40 | 304 | 1056 | gate viewport 1440x900 |
| 1920 | 40 | 304 | 1056 | cap proof; surplus is page background |

Three consequences govern everything after this section:

- **C is not monotonic in viewport.** Crossing 1024px viewport
  shrinks the content column from 975px (at 1023) to 672px, because
  the sidebar arrives. Page layouts must therefore be pure functions
  of C: a two-column region that appears at C 900 on a wide tablet
  correctly disappears at a 1024px desktop window and returns when
  the window widens enough. Any page rule keyed to viewport width
  gets this backwards, showing its widest layout in the narrowest
  desktop window. This is the single most important responsive fact
  about the showcase.
- **C 1200 never occurs.** The content column caps at 1056px, so the
  1200px container threshold is unreachable for page layouts and the
  `--bz-shell-max` (1200px) cap in sibling page specs never binds.
  Page prose caps at `--bz-shell-reading` (720px) and page regions
  use the full column; nothing waits for 1200. The 1200 threshold
  remains live inside stages, where a pattern stage at Full width on
  a wider host, or a hosted listing, can reach it. Conflict C2.
- **C 1024 occurs only near the gate.** C reaches 1024px at viewport
  1376px and 1056px at 1440px. Layouts gated at C 1024 (detail rail,
  home demo strip four columns, colour table full form is gated
  lower for this reason) are effectively wide-desktop layouts and
  must have a complete form at C 900, which is what a 1280px laptop
  actually receives (C 928).

### 1.3 Bands

Shell chrome bands (viewport width V). Chrome changes only at these
edges; between edges, flexible elements absorb the difference.

| Band | V range | Chrome posture |
| --- | --- | --- |
| V1 | 320 to 479 | drawer, icon-only menu/search/preferences |
| V2 | 480 to 767 | drawer, labelled menu (English), icon search/preferences |
| V3 | 768 to 1023 | drawer for full model, primary links in header, preferences popover |
| V4 | 1024 to 1199 | sidebar, search field button, icon preferences |
| V5 | 1200 and up | sidebar, search field, labelled preferences, repository link |

Page layout bands (content width C). Every page matrix in sections 4
and 5 is written in these bands; 400px is a sub-threshold used only
where a table cell says so (two-button rows, toolbar stacking).

| Band | C range | Typical viewport | Posture |
| --- | --- | --- | --- |
| C1 | below 360 | 320 to 391 | single column, stacked toolbars, card-form tables |
| C2 | 360 to 479 | 392 to 511 | single column, full card metadata in demos |
| C3 | 480 to 559 | 512 to 599 | two-column entry grids begin |
| C4 | 560 to 767 | 600 to 1023, and 1024 to 1119 | two-column grids, controls beside stage not yet |
| C5 | 768 to 899 | 820 to 1023 tablet, 1120 to 1251 desktop | wide single column or split controls |
| C6 | 900 to 1023 | 1252 to 1375 desktop | true two-column page regions |
| C7 | 1024 and up (max 1056) | 1376 and up, gate 1440 | rails and four-column strips |

The overlap in the viewport column is the point: C4 and C5 each
occur on both sides of the sidebar threshold, and the page must not
care which side it is on.

### 1.4 Units

- Container thresholds are px, always (validator V1). They are layout
  geometry and do not drift with root font size.
- Spacing, control heights, grid minima and prose measures are rem
  based through the `--bz-space-*` and control tokens, so text
  scaling grows them (section 7.2). Pixel figures in this spec are
  values at the default 16px root and are the design-review numbers.
- Stage widths (320 / 390 / 768 / Full) are px instruments, labelled
  in px, and are the one place a px width is the meaning rather
  than an approximation of it. Text inside a 320px stage still
  scales with user text settings; the stage does not fake a device.
- Viewport-relative units: `dvh` for overlay and sticky maxima,
  `svh` never for layout that must not jump when browser chrome
  collapses, `vw` banned for widths (scrollbar overflow, validator
  V6) except the drawer `min(320px, 88vw)` cap inherited from the
  shell spec, which is a cap on a fixed overlay and cannot overflow.
  `100dvw` only for fixed chrome width with safe-area padding.

## 2. Global rules for every page

### 2.1 Overflow discipline

- Every flex and grid child containing text carries
  `min-inline-size: 0`; every grid track containing text is
  `minmax(0, 1fr)` or an auto-fill minmax with a rem floor
  (section 5). Without this, truncation silently fails and the page
  scrolls sideways; it is the most common responsive defect and the
  acceptance suite checks it by measurement, not by grep alone.
- Long unbroken strings (tag names, token names, file paths, URLs,
  build marker) wrap with `overflow-wrap: anywhere` on the mono
  identifier only, never on Bangla or Latin prose, where it breaks
  conjunct shaping and word recognition. Identifiers are
  bidi-isolated and `dir="ltr"` islands (section 13.2).
- Prices, amounts, counts with units and stage readouts never wrap
  internally and never truncate. If an amount does not fit its row,
  the row wraps around it or stacks; the amount is the last thing
  allowed to move and the first thing allowed to keep its box.
- Media and illustration scale by container: `inline-size: 100%`,
  `block-size: auto`, aspect ratio reserved before load so there is
  no layout shift at any width. No image, scene or schematic has a
  fixed px width that can exceed its column; grid minima are
  `minmax(min(100%, <floor>), 1fr)` so a floor wider than the column
  collapses to the column instead of overflowing it. This corrects
  the icons foundations promo grid floor, which as written overflows
  a 288px column. Conflict C6.
- Full-bleed bands (home hero, principles, footer) break out with
  negative inline margin equal to the gutter token and re-apply
  gutter padding inside a shell-max wrapper, per spacing section
  3.3. The breakout is exactly the gutter, never `100vw`, so the
  scrollbar width cannot push the band past the viewport edge. In
  RTL the breakout is symmetric and needs no direction branch. With
  safe-area insets larger than the gutter, the band background still
  bleeds to the physical edge and its inner content keeps the
  symmetric inset padding; background may enter the inset zone,
  interactive content may not (section 8).

### 2.2 Vertical rhythm under width change

- Main block padding: `--bz-space-6` (16px) block-start below C 768,
  `--bz-space-8` (24px) at C 768 and up; block-end `--bz-space-9`
  (32px) below C 768, `--bz-space-11` (48px) at C 768 and up, plus
  safe-area block-end in the footer. Keyed to C, not viewport, so
  the 1024px sidebar transition does not also jump the top padding.
- Section stack gap: `--bz-space-9` (32px) below C 768,
  `--bz-space-10` (40px) at C 768 and up, unless a page spec states
  a tighter rhythm for a task surface (detail sections, index group
  sections); those page values stand and are restated in section 5.
- Reserved heights (card metadata, skeleton geometry, toolbar rows)
  are sized for Bangla line-height first, so a language flip changes
  no box height at any width. Rows that can grow (navigation rows,
  control rows, table card rows) use min-block-size, never fixed
  height, so 200 percent text grows them instead of clipping.

### 2.3 Focus clearance at every width

- The double focus ring (2px inner `--bz-focus-inner`, 3px outer
  `--bz-focus-ring`, 5px footprint, per `focus-forced-colors.md`)
  needs 6px clearance from any clipping edge. Scroll containers
  (chip rows, rails, table regions, code regions, sidebar, drawer)
  carry scroll padding of at least 6px on the axis they scroll, and
  grid gaps are at least `--bz-space-5` (12px) wherever a card ring
  draws outside the card border, so neighbours never clip it.
- Scroll padding on the root: block-start is the measured header
  height plus the stuck page toolbar height where one exists, plus
  16px; block-end is 16px plus safe-area block-end. The shell
  publishes `--bz-header-h` and `--bz-scroll-pad-top` per the
  spacing token contract; a page with a sticky toolbar extends the
  published value while its toolbar is stuck and restores it when
  the toolbar unsticks (short viewport, section 3.6) or unmounts.
  Anchor targets and focused elements are never under sticky chrome
  at any width or text scale; acceptance R18 tabs through each page
  at the floor and gate widths and asserts it by bounding box.
- Skip links reveal fixed at inline-start 16px, block-start 16px,
  above the header, min-block-size 44px, identical final geometry
  in both motion modes and both directions (inline-start mirrors).
  At 320px the revealed link may cover the menu button; it is
  transient, focused, and dismisses on activation or focus loss,
  which is the accepted skip-link trade at every width.

## 3. Shell responsive behaviour

Shell anatomy, routes, navigation model and toggle contract are owned
by `showcase-shell-ia.md`. This section is the responsive law the
shell obeys: what changes at each viewport band, exact measurements,
transition behaviour when the viewport crosses a band with state
open, and the sticky budget. Where this section and the shell spec
disagree on a number, this section wins for responsive behaviour and
section 17 records the conflict.

### 3.1 Shell matrix

| Element | V1 320-479 | V2 480-767 | V3 768-1023 | V4 1024-1199 | V5 1200+ |
| --- | --- | --- | --- | --- | --- |
| Header block size | 56 + 1 hairline | 56 + 1 | 64 + 1 | 64 + 1 | 64 + 1 |
| Menu button | icon `menu`, 44x44 | icon + "Menu" label, 44 min | icon only, 44x44 | absent | absent |
| Logo lockup | mark 28 + wordmark | mark 28 + wordmark | mark 28 + wordmark | mark 28 + wordmark | mark 28 + wordmark |
| Primary links | in drawer | in drawer | in header | in header | in header |
| Search entry | icon `search`, 44x44 | icon, 44x44 | icon, 44x44 | field button, flex 192-320 | field button, flex 192-320 |
| Preferences | icon `sliders`, 44x44 | icon, 44x44 | icon, 44x44 | icon, 44x44 | icon + label, 44 min |
| Repository link | drawer + footer | drawer + footer | drawer + footer | sidebar footer + page footer | header + footers |
| Navigation model | drawer | drawer | drawer | sidebar 264 | sidebar 264 |
| Search overlay form | full sheet | full sheet | dialog 640 max, top offset 96 | dialog | dialog |
| Preferences form | bottom sheet | bottom sheet | popover 360 | popover 360 | popover 360 |
| Footer | stacked | stacked | one row, wraps | one row | one row |
| Bottom bar | none | none | none | none | none |

Header block size is a min-block-size. At 100 percent text it
measures exactly 57px (V1, V2) or 65px (V3 and up) including the
hairline, and `--bz-header-h` publishes that value. Under text
scaling the header grows (section 7.2) and the published token is
the measured height, updated by the shell before scroll padding is
computed; a constant token under scaled text would bury focused
elements under the header. Conflict C8.

### 3.2 Header fit proof and drop ladder

The header is one row, vertically centred, gap `--bz-space-4` (8px)
between control groups, `--bz-space-6` (16px) between logo and
primary navigation, inline padding equal to the gutter rule. The
logo lockup (mark 28px, wordmark in the `h3` role at weight 700,
inline padding `--bz-space-3`) measures at most 132px and never
truncates: the wordmark is short in both scripts and truncating a
brand name to save 20px is never the right trade. Primary links
(Components, Foundations, Patterns) measure at most 330px in English
and 450px in Bangla at plus 35 percent, each min-block-size 44px,
inline padding `--bz-space-5` (12px).

Fit at each band edge, worst case Bangla:

- V1 at 320: gutters 32 + menu 44 + logo 132 + search 44 +
  preferences 44 + gaps 24 = 320. Exact fit with zero slack; the
  logo flexes down to its content width (mark 28 + gap 8 + wordmark
  at most 84 + padding 12 = 132 maximum, typically less) and any
  surplus becomes gap. No target shrinks. This is the floor proof
  for the header; section 6.1 repeats it per page.
- V2 at 480: menu labelled at most 104 (44 target, icon 20, gap 8,
  label, padding) in English; in Bangla the menu label is shown only
  from 560px viewport, because the Bangla menu label at plus 35
  percent pushes the row past 480 with the logo at maximum. Below
  that, menu is icon-only with accessible name "Menu" (Bangla
  equivalent from the strings catalog). The label is an enhancement;
  the accessible name never depends on it.
- V3 at 768: gutters 48 + menu 44 + logo 132 + primary links 450
  (Bangla) + search 44 + preferences 44 + gaps 40 = 802, which
  exceeds 768. The shell spec also places the repository link in
  the header from 768, which cannot fit in either language. Side
  taken: the repository link leaves the header below V5 (it remains
  in the drawer, sidebar footer and page footer, so it is never
  more than one activation away), and in Bangla the primary links
  join the header only from 900px viewport; between 768 and 899 in
  Bangla they live in the drawer, exactly as below 768. In English
  the row fits at 768 (802 - 120 Bangla surplus = 682, inside 768
  with slack absorbed by gaps). Language-dependent chrome is
  acceptable here because the alternative, truncating navigation
  labels, is banned, and because the drawer carries the identical
  model. The header tab-stop budget (at most 4 below 768, at most 7
  at desktop) is preserved in both languages. Conflict C3.
- V4 at 1024: gutters 64 + logo 132 + primary 450 (Bangla) + search
  field flex minimum 192 + preferences icon 44 + gaps 48 = 930,
  inside 1024; the search field flexes up to 320px as width allows.
  The shell spec's fixed 280px search field plus labelled
  preferences plus repository link at 1024 measures over 1030px in
  English and more in Bangla: it does not fit its own band. Side
  taken: search field is flexible 192 to 320px (basis 280), labelled
  preferences and the header repository link wait for V5.
  Conflict C3.
- V5 at 1200: gutters 64 + logo 132 + primary 450 + search minimum
  192 + preferences labelled at most 150 (Bangla) + repository at
  most 96 + gaps 56 = 1140, inside 1200. At 1440 the search field
  reaches its 320px cap and surplus becomes gap; the header inner
  row matches the 1440px shell cap and centres with it.

Drop ladder, in order, whenever measured content exceeds the row
(text scaling, longer reviewed Bangla strings, a future fourth
primary link): repository link first, preferences label second,
search field flexes to its 192px minimum third, menu label fourth,
primary links to the drawer fifth. The logo, menu button, search
entry and preferences button never leave the header and never
shrink below 44px. The ladder is implemented by the band table
above at 100 percent text; under text scaling the same order
applies by measurement, and the header wraps to two rows only after
the ladder is exhausted (section 7.2). No element is ever hidden by
overflow clipping.

### 3.3 Sidebar to drawer transition

- Below V4 the full navigation model lives in the drawer; at V4 and
  up it lives in the sidebar. Exactly one instance is in the
  accessibility tree and tab order at any width: below 1024 the
  sidebar is `display: none`; at 1024 and up the drawer and menu
  button are removed from the DOM, not merely hidden. Exactly one
  link in the shell carries `aria-current="page"` at any time.
- Drawer geometry: inline size `min(320px, 88vw)` (282px at a 320px
  viewport, leaving a 38px scrim strip; 320px from viewport 364 up),
  full block size `100dvh`, anchored inline-start (physical right in
  RTL), leading corners `--bz-radius-sheet`, fill
  `--bz-surface-overlay`, scrim `--bz-scrim`. Inside: header row
  (small lockup, close button 44x44, icon key `close`), search row
  first (44px minimum, icon key `search`), the full model with
  group headings and 44px-minimum rows, footer block with repository
  link and build marker. The drawer scrolls its own content with
  `overscroll-behavior: contain`; inline padding includes the
  symmetric safe-area rule so rows never sit under a landscape
  notch; block-end padding includes safe-area block-end.
- Sidebar geometry: 264px inline size, sticky at
  `inset-block-start: calc(var(--bz-header-h) + 24px)`,
  `max-block-size: calc(100dvh - var(--bz-header-h) - 48px)`, own
  scroll, `overscroll-behavior: contain`, scroll padding block 6px
  so the focus ring never clips. Rows min-block-size 44px, inline
  padding `--bz-space-5`; Bangla labels wrap to two lines inside
  the row and the row grows. The active link is scrolled into the
  sidebar viewport on route change without moving page scroll.
- Crossing the threshold with the drawer open (window resize,
  rotation, foldable posture change, zoom change): the drawer
  closes, inert releases, scrim removes, and focus moves to the
  sidebar current-page link if focus was inside the drawer,
  otherwise focus is untouched. Crossing downward with focus in the
  sidebar: the drawer does not auto-open; focus moves to the menu
  button, which is the same navigation affordance in the new
  posture, and the move is announced by the menu button's accessible
  name on focus, not by a live region. Scroll position of the page
  is preserved across the crossing in both directions; the content
  column reflows by C and the reading position may shift visually,
  which is inherent to the sidebar arriving and is not masked by
  scroll anchoring tricks that fight the user.
- Motion: drawer enter and exit translate from inline-start at
  `--bz-duration-3`, scrim fades at `--bz-duration-2`, per the shell
  spec and `motion.md`. Reduced motion: instant appear and
  disappear, identical geometry, focus and inert behaviour. No
  edge-swipe to open by default; it may be added only with proof it
  never hijacks hosted demo gestures, and that proof is a Phase 3
  gate, not an assumption.
- The drawer never contains the preference toggles, at any width.
  One home for toggles (the preferences panel) keeps the drawer a
  pure navigation model and keeps its height predictable in
  landscape.

### 3.4 Search overlay and preferences panel forms

- Search overlay: below V3 a full-height sheet (inset 0, safe-area
  padding on all sides, own scroll, input row sticky at its top);
  at V3 and up a dialog of inline size `min(640px, calc(100vw -
  32px))`, block-start offset 96px, radius `--bz-radius-lg`,
  max-block-size `calc(100dvh - 128px)` with the results list
  scrolling inside and the input and footer rows fixed. In a short
  viewport (height below 560px, landscape phones at V3 width) the
  dialog form keeps its width but the top offset collapses to 16px
  and max-block-size becomes `calc(100dvh - 32px)`; a 96px offset in
  a 390px-tall viewport would waste a quarter of the screen.
  Crossing V3 with the overlay open keeps it open, keeps the query
  and highlighted result, and keeps focus in the input; only the
  frame geometry changes.
- Preferences panel: below V3 a bottom sheet, full inline size, top
  corners `--bz-radius-sheet`, max-block-size `calc(100dvh -
  env(safe-area-inset-top) - 24px)`, own scroll, safe-area
  block-end padding; at V3 and up a popover anchored to the
  preferences button, inline size 360px capped at
  `calc(100vw - 32px)`, radius `--bz-radius-lg`, fill
  `--bz-surface-overlay`, padding `--bz-space-6`, toggle groups
  stacked with `--bz-space-6` gaps, each option min-block-size
  48px and min-inline-size 44px, options wrapping to two rows rather
  than shrinking. In Bangla the five groups measure taller; the
  sheet scrolls and the popover caps at `calc(100dvh - header -
  32px)` with own scroll, so no toggle is ever unreachable in
  landscape. Crossing V3 with the panel open behaves as the search
  overlay: state and focus survive, frame changes.
- Both overlays are modal at every width (one focus model), trap
  focus including slotted or hosted content, close on Escape,
  return focus to the invoking header control, and release inert
  before any route change moves focus. Overlay geometry never
  depends on the route beneath it.

### 3.5 Footer

One row at V3 and up (identity line, footer navigation, build
marker), stacked below, wrapping rather than truncating at any
width. Footer links min-block-size 44px. Block padding
`--bz-space-8` plus safe-area block-end. The footer is inside the
shell cap with gutter padding; its background band may bleed full
width per section 2.1. Footer navigation repeats Home, Components,
Foundations, Patterns and the repository link, so every destination
dropped from the header by the ladder remains reachable without
opening the drawer.

### 3.6 Sticky inventory and budget

| Element | Sticky when | Offset | Cap |
| --- | --- | --- | --- |
| Shell header | always | block-start 0 | measured height, section 3.1 |
| Sidebar | V4 and up | header + 24 | `100dvh - header - 48`, own scroll |
| Index toolbar | C 768 and up, height 560 and up | header height | one or two rows, max 112px |
| Foundations toolbar | C 768 and up, height 560 and up | header height | max 112px |
| Detail stage column | C 900 and up, height 640 and up, stage fits | header + 16 | stage block size, section 5.3 |
| Detail on-this-page rail | C 1024 and up | header + 24 | `100dvh - header - 48`, own scroll |
| Search sheet input row | sheet form only | sheet top | 64px row |
| Hosted demo chrome | inside stage only | stage-relative | contained, never shell tokens |

Rules:

- At most one page-level sticky element joins the header. The index
  has no jump rail (section 5.2, conflict C5), so its toolbar is
  the one element; foundations toolbars likewise; detail chooses
  stage or rail by band and never sticks both in a way that traps
  scroll (rail at C7 sits beside a stage that is sticky only while
  the playground section is in view, by normal sticky containment
  within its section).
- Combined sticky block size (header plus page element) must not
  exceed the smaller of 176px and 28 percent of `dvh`. At the
  390x844 gate: header 57 + toolbar at most 112 = 169, inside both
  caps. In landscape 844x390: header 65 + toolbar 56 = 121, which
  is 31 percent of 390 and breaches the percentage cap, so the
  toolbar unsticks. The height condition (560px) in the table is
  the implementable form of the percentage cap for phone heights;
  it is a shell-chrome height query, which spacing validator V2
  does not currently allowlist. Conflict C9, ratification owed.
- Sticky elements have solid fills (`--bz-surface` or
  `--bz-surface-overlay`), never translucency or backdrop blur, so
  content scrolling beneath never degrades text contrast or icon
  judgement. A stuck toolbar gains its bottom hairline and the
  sticky shadow token only once stuck; geometry does not change
  when the shadow appears.
- No bottom bar in the shell at any width. `--bz-bottom-bar-h` and
  `--bz-sticky-bar-h` are 0 for the shell; hosted
  `bz-mobile-bottom-nav` and sticky buy or place-order bars render
  contained inside their stage and publish nothing to the shell.
  A demo that needs a fixed bar to be honest opens over the page
  only where its component spec defines that form, labelled as
  such on the detail page, and returns focus on close.

## 4. Page matrix: summary

One row per page type, one column per content band. Detail and exact
measurements follow in section 5. "Scroll region" means a designated
horizontal scroll region from section 10; the page itself never
scrolls sideways in any cell.

| Page | C1 below 360 | C2-C3 360-559 | C4 560-767 | C5 768-899 | C6 900-1023 | C7 1024-1056 |
| --- | --- | --- | --- | --- | --- | --- |
| Home | 1 col, hero text only below C 320, CTAs stacked | 1 col, hero illustration, CTAs row from C 480 | entry grids 2 col, demo strip 2 col | facts 3 col, steps 3 col, grids 2 col | hero 2 col, grids 3 col | demo strip 4 col, principles 4 col |
| Index | cards 1 col, toolbar stacked, chips scroll row | cards 1 col to C 559 | cards 2 col | cards 2 col, toolbar sticky | cards 3 col | cards 3 col |
| Detail | single column, stage switcher scrolls, tables scroll region | single column | single column, states 2 col from C 576 | stage full, controls 2 col | playground 2 col, anchor chips row | rail 200 + playground 2 col |
| Foundations | prose 1 col, card-form tables, specimen grids 1-2 col | same, grids widen | tier panels stack | tables compact form, toolbars sticky | tables full form | tables full, icon grid 5 col |
| Patterns index | cards 1 col | cards 1-2 col | cards 2 col | cards 2 col | cards 3 col | cards 3 col |
| Pattern recipe | prose + stage, stage scrolls at preset widths | prose + stage | stage full column | stage full column | stage full, notes 2 col where declared | stage full |
| Search | input + chips scroll row + results 1 col | results 1 col | results 1 col, measure capped | results 1 col capped 720 | filters 224 + results | filters 224 + results |
| Unknown route | prose 1 col, actions stacked | actions row | measure capped 720 | capped | capped | capped |

## 5. Page matrices in detail

Measurements below are exact at the default root size. Spacing
tokens are named so appliers do not re-derive them; px values are
the token values at 16px root. Every grid gap is at least
`--bz-space-5` (12px) where a focus ring draws outside a card.

### 5.1 Home

Home content is owned by `showcase-home.md`; this section fixes its
responsive geometry against C. Home uses the full content column;
prose measures cap at 65ch or `--bz-shell-reading` (720px) inside
it. The home spec's `--bz-shell-max` column and viewport-keyed
columns are superseded by the C bands. Conflict C2.

- Hero: single column below C 900 (eyebrow, heading, subhead, CTA
  row, illustration), text measure max 720px, illustration panel
  inline size 100 percent of column, max 480px below C 560, max
  560px at C 560 to 899, centred, aspect ratio 3:2. At C 900 and up
  two columns, text 7fr, illustration 5fr, gap `--bz-space-10`
  (40px), zones vertically centred; at the 1440 gate (C 1056) the
  illustration column measures (1056 - 40) x 5/12 = 423px and the
  text column 593px. Below C 320 the illustration is omitted
  entirely (hero scene minimum, promo spec) and the hero is text
  plus CTAs; at the 320px floor viewport C is 288, so the floor
  hero has no illustration, and at the 390 gate C is 358, so it
  does, panel 358px wide and 239px tall. No slim-scene substitution.
- CTAs: stacked full-width below C 480, gap `--bz-space-5`; row at
  C 480 and up, each min-inline-size 160px, min-block-size 52px,
  gap `--bz-space-5`. In Bangla the two labels at plus 35 percent
  measure at most 210px each; 210 + 210 + 12 = 432, inside C 480.
  Below C 480 stacking is what makes the Bangla labels fit without
  truncation, which buttons never do.
- Entry card grids (families, foundations): 1 column below C 560,
  2 columns C 560 to 899, 3 columns C 900 and up, gap
  `--bz-space-5` below C 768 and `--bz-space-8` (24px) at C 768 and
  up. Card padding `--bz-space-6` below C 768, `--bz-space-7`
  (20px) at C 768 and up. At C 560 two columns measure 274px each;
  at C 900 three columns measure 284px each; at the gate three
  columns measure 336px each. Last-row cards left-align at column
  width, never stretch. Principles grid: 1 column below C 560,
  2 columns C 560 to 1023, 4 columns at C 1024 and up (246px each at
  the gate); four principle cards at C 900 would measure 207px and
  force Bangla body text past six lines, so the fourth column
  waits for C7.
- Facts row: stacked with hairline dividers below C 768; three
  columns at C 768 and up, gap `--bz-space-8`, no dividers, no card
  boxes.
- Quickstart: steps stacked below C 768; three columns at C 768 and
  up above the code block, gap `--bz-space-8` (each step 237px at
  C 768, 336px at the gate). Code block: header row 48px with copy
  button (icon key `copy`, visible label, 44px minimum), code
  region padding `--bz-space-6`, `--bz-space-7` at C 768 and up,
  horizontal scroll region (section 10), always `dir="ltr"`, line
  wrapping off. At C 288 the code region shows roughly 30 mono
  characters before scrolling; that is honest code presentation,
  and the copy button is the narrow-screen path to the full snippet.
- Demo strip: panel padding `--bz-space-6` below C 768,
  `--bz-space-8` at C 768 and up; cells 1 column below C 560,
  2 columns C 560 to 1023, 4 columns at C 1024 and up, gap
  `--bz-space-8`. At the gate each cell measures (1056 - 48 panel
  padding - 72 gaps) / 4 = 234px, a standard product card width. At
  a 1024px viewport (C 672) the strip is 2 columns of 300px, not the
  4 columns the home spec's viewport rule would produce at 144px
  per cell, which would crush the product card into its compact
  form and misrepresent it. Strip toolbar wraps to two rows below
  C 560, disclosure caption first, demo cart count and reset
  (icon key `refresh`, 44px) second. Hosted toast stack renders
  contained in the panel; its offset clears the panel edge, never
  the shell footer.
- Home footer bands and full-bleed rules per section 2.1; footer
  link columns stacked below C 560, identity plus 2 columns C 560
  to 899, identity plus 3 columns at C 900 and up, every link
  min-block-size 44px.

### 5.2 Components index

Index content is owned by `showcase-components-index.md`. Its
viewport-keyed container, gutter and column table is superseded by
C; its card anatomy, toolbar contents, search and filter behaviour
stand. Conflict C4.

- Card grid: `repeat(auto-fill, minmax(min(100%, 17rem), 1fr))`,
  gap `--bz-space-5` (12px) below C 768, `--bz-space-6` (16px) at
  C 768 to 899, `--bz-space-8` (24px) at C 900 and up. The 17rem
  (272px) floor is the width at which the longest tag line fits
  beside the status chip at 100 percent text; keying it in rem
  means 200 percent text raises the floor to 544px and the grid
  drops to one column instead of squeezing text. Resulting columns:
  1 below C 556, 2 at C 556 to 899 (274px each at C 560, 352px at
  C 720), 3 at C 900 and up (284px at C 900, 336px at the gate).
  Four columns never occur inside the shell and no rule waits for
  them. Preview stage aspect ratio 16:10 at every width; card
  internal tracks fixed so rows align; purpose text reserves two
  Bangla lines and clamps at two, full text in the accessible name.
- No jump rail. The index spec's 224px desktop jump rail duplicates
  the shell sidebar (same groups, same order) and would leave the
  grid 808px at the gate, forcing two 392px cards and wasting the
  widest layout the showcase has. Side taken: group chips in the
  toolbar are the jump and filter control at every width; the
  sidebar is the persistent group navigation at V4 and up; below V4
  the drawer carries it. Conflict C5.
- Toolbar: stacked below C 768 (search row 48px field, chip row
  scrolls inline with snap and edge fade, status and sort and view
  controls wrap to a second row, result count under the chip row),
  not sticky, because a stacked toolbar measures 116 to 136px and
  sticking it under a 57px header at the 390 gate would consume a
  fifth of the viewport to save one scroll. At C 768 and up the
  toolbar is sticky under the header (section 3.6), one row where
  it fits (search flex minimum 220px, group chips wrap to a second
  row inside the toolbar when Bangla labels require it), maximum
  stuck height 112px, and scroll padding accounts for the measured
  stuck height. Chip rows are scroll regions (section 10) with
  44px chips; the selected chip scrolls into view on selection and
  on filter change from the URL, without moving page scroll.
- Search field height `--bz-control-h` (48px), clear button icon
  key `close` at 44px, visible label above the field below C 768
  and as the toolbar group caption at C 768 and up; placeholder is
  never the label. Sort is a native select at 48px. View toggle
  buttons (icon keys `grid-view` and `list`) are 44px with visible
  text labels at C 768 and up, icon plus accessible name below.
- List view: one column at every width; row thumbnail 96x60px,
  72x45px below C 560 with the group label dropped (the group
  heading above already states it); name, tag, purpose and status
  chip never drop. At C 288 the row is thumbnail 72 + gap 12 + text
  column 204, and the status chip wraps below the name rather than
  squeezing the purpose to one word per line.
- Empty filter state, loading and failure states keep the toolbar
  geometry identical so clearing a filter never shifts the controls
  under the visitor's finger. Skeleton cards match real card
  geometry box for box at the current column count.

### 5.3 Component detail

Detail content is owned by `showcase-component-detail.md`, including
the stage frame and width switcher (its section 5.5). This section
fixes the page geometry against C and the switcher behaviour against
the column it sits in. The detail spec's viewport bands, 1200px cap,
12px gutter below 360px and 1280px rail threshold are superseded.
Conflicts C2 and C7.

- Page frame: full content column, no separate cap; prose measure
  max 72ch for purpose text, 65ch for guidance prose. Breadcrumb row
  min-block-size 44px (real `bz-breadcrumb-trail` component, hosted
  at column width; middle crumbs collapse first per its spec).
  Title block stacks at every width; facts row wraps with
  `--bz-space-7` inline gaps; tag line and copy-tag button
  (icon key `copy`, 44px) stay on one row down to C 288 because the
  longest tag in mono plus a 44px button measures under 260px.
- Anchor list: horizontal wrapping row of 44px links under the
  title block below C 1024 (seven links, at most two rows at C 288
  in English, three in Bangla, never a disclosure). At C 1024 and
  up a 200px on-this-page rail at the inline-end, gap
  `--bz-space-8`, sticky per section 3.6, leaving a main column of
  C - 224 (832px at the gate). The rail threshold is C 1024, not
  viewport 1280: at viewport 1280, C is 928 and a 200px rail would
  leave 704px, breaking the playground two-column minimum below.
- Playground: single column in DOM order (preset row, stage,
  controls, event log, code) below C 768. At C 768 to 899 stage full
  width, control panel below in two control columns (each minimum
  240px, gap `--bz-space-6`), event log below controls. At C 900
  and up two columns: stage column flexible minimum 480px, control
  column 320px fixed, gap `--bz-space-8`; the minimum sum is
  480 + 320 + 24 = 824, inside C 900 with the stage at 556px, and
  at the gate with rail present the main column is 832, so the
  stage measures 488px and the arithmetic closes exactly. DOM order
  equals visual order equals tab order at every width; grid
  placement never reorders nodes. The detail spec's two-column rule
  at viewport 1024 would demand 824px from a 672px column; that is
  the clearest case of the viewport fallacy in the sibling specs.
- Stage frame: padding `--bz-space-6` below C 768, `--bz-space-7`
  (20px) at C 768 and up; dashed inner boundary marks the container
  box the component actually sees; toolbar above the frame wraps
  (width switcher, reset button icon key `refresh`, size readout),
  every control 44px with icon plus text label. Stage column sticky
  only under the section 3.6 conditions and only while the
  playground section is in view; a stage taller than the available
  viewport height (full-height components such as cart drawer or
  market header compositions) disables stickiness by manifest flag
  and scrolls in flow, because a sticky stage taller than the
  screen traps its own bottom.
- Width switcher: options 320, 390, 768, Full, as toggle buttons
  (`aria-pressed`, each a tab stop), selected state ring plus weight
  plus icon key `check`. The switcher sets the stage container
  inline size exactly; the component inside reflows by its own
  container queries and is never transform-scaled. Switching
  animates frame width over 240ms under motion-on and snaps under
  reduced motion, with identical end geometry. When the chosen
  width plus frame padding exceeds the column, the frame keeps the
  chosen width and scrolls horizontally inside its wrapper, and the
  readout states both numbers ("Stage 768px, column 358px,
  scrolls"). At the 390 gate (C 358) the 390 and 768 options scroll;
  at the 320 floor (C 288) even the 320 option scrolls by 64px
  including frame padding; Full always fits by definition and is
  the default for wide components. The readout turns
  `--bz-danger-text` with the word "Overflowing" when hosted content
  exceeds its container; overflow is a finding, shown, never
  clipped silently.
- Preset row: wrapping chips, min-block-size 44px, gap
  `--bz-space-4`, maximum 12 presets; at C 288 Bangla preset labels
  wrap to as many rows as they need and the row is never a scroll
  region, because a hidden preset is an undiscoverable state.
  Control panel rows stack label, control, hint; controls are
  native elements at 44px minimum, text inputs at 16px minimum font
  size. Event log max-block-size 320px with internal scroll, cap
  50 entries, payload JSON in a scroll region when a line exceeds
  the panel.
- Code block: header row with copy button, code region max-block
  480px, horizontal scroll region, wrapping off, `dir="ltr"`.
  States gallery: `repeat(auto-fill, minmax(min(100%, 17.5rem),
  1fr))`, gap `--bz-space-6`; one column below C 576, two columns
  at C 576 to 899, three at C 900 and up where the rail is absent,
  two in the 832px main column at the gate. Wide components use
  full-width rows by manifest flag at every width.
- API tables: real tables with captions and scoped headers. The
  wrapper is a labelled scroll region whenever the table minimum
  inline size exceeds the column, which in practice means below
  C 768 for the attributes table (description column minimum 240px
  plus nowrap name column) and at any width under 200 percent text.
  Columns are never dropped or stacked into definition lists; the
  name column does not stick. The region shows its scroll
  affordance only while it actually scrolls (section 10), so a wide
  layout carries no false "more this way" cue.
- Prev/next links: two cells at C 560 and up, stacked below, each
  min-block-size 56px, icons `arrow-left` and `arrow-right`
  flipping in RTL; a missing direction at taxonomy ends is an empty
  cell at wide widths and omitted when stacked, never a wrap-around
  link.

### 5.4 Foundations

Eight pages (tokens, colour, typography, icons, motion,
accessibility, localisation, honesty) share one responsive template;
colour and icons have dedicated specs whose geometry this section
re-keys to C. Conflicts C6 and C7.

- Template: prose measure `--bz-shell-reading` (720px) maximum,
  specimen regions full column width, section gap `--bz-space-10`
  at C 768 and up and `--bz-space-9` below, toolbar sticky under
  the section 3.6 conditions where the page has one (colour, icons,
  tokens), stacked and non-sticky below C 768 for the same reason
  as the index toolbar.
- Colour and tokens tables: full five-column form at C 900 and up
  (light and dark columns 148px each, swatches 72x48px); compact
  form at C 768 to 899 (light and dark columns 120px, swatches
  56x40px, role column minimum 180px, pair chips wrap); card form
  below C 768, each row a card with token name and copy button
  first line, role below, light and dark swatches side by side at
  50 percent each with value and lightness under each, pair chips
  wrapping full width. Table semantics survive the card reflow in
  the accessibility tree. At C 288 each swatch cell measures
  (288 - 32 card padding - 12 gap) / 2 = 122px, wide enough for the
  resolved value in mono at 12px without wrapping mid-value; the
  side-by-side comparison is the page's job and survives to the
  floor. The colour spec's 720px and 1024px container thresholds
  become 768 and 900. Tier panels, family rank ladders and
  do/do-not pairs: side by side at C 768 and up (do/do-not at
  C 900 and up), stacked below, light before dark. Category tint
  tiles: `minmax(min(100%, 8.25rem), 1fr)` grid, gap
  `--bz-space-5`. Contrast pairs table: scroll region below C 768,
  full table above; sort buttons in headers are 44px targets.
- Icons contact sheet: icon card grid
  `repeat(auto-fill, minmax(min(100%, 10.5rem), 1fr))`, gap
  `--bz-space-5`; one column at C 288 (a card never squeezes under
  160px, because key text and two 44px actions stop fitting), two
  columns at the 390 gate (173px each, matching the icons spec's
  own arithmetic), five columns at the 1440 gate (201px each).
  Scene grid floor 15.5rem (248px), promo grid floor
  `min(100%, 20rem)` so a promo card fits the 288px floor column at
  reduced size instead of overflowing it. Card internal fixed
  heights (specimen area 96px, size strip 40px, chip row 24px,
  action row 44px) hold at every column count; key text ellipsis
  with full key in the accessible name and title. Detail panel:
  side sheet 420px at the inline-end at C 900 and up (non-modal,
  grid does not reflow), full sheet modal below C 900 with focus
  trap and 44px close button. The icons spec's viewport thresholds
  720 and 1100 and its 1280px content cap are superseded; at
  viewport 1100 the column is 748px and a 420px side sheet over it
  would cover more than half the grid being judged. Conflict C6.
- Typography page: type scale table as a scroll region below C 768
  and full table above; specimens wrap at measure, never scroll;
  the 100/130/200 percent scaling specimen stacks its mini-layout
  to one column at 200 percent by the rem-floor rule, demonstrating
  section 7.2 on the page that documents it. Numeral and Bangla
  specimens keep tabular alignment at every width; price specimens
  never wrap mid-amount.
- Motion page: pattern cards in the entry-grid geometry of
  section 5.1; duration and easing specimens scale to column width;
  every animated specimen has a static end-state twin visible
  without interaction, so reduced-motion and print readers lose
  nothing. No specimen animates on scroll into view.
- Accessibility, localisation and honesty pages: prose template
  with checklist rows (min-block-size 44px where rows are links or
  disclosures), keyboard tables as scroll regions below C 768,
  Bangla string tables with the Bangla column wrapping fully and
  the key column mono with anywhere-wrap. Localisation specimens
  show English and Bangla side by side at C 768 and up, stacked
  Bangla after English below, so the plus 35 percent growth is
  visible rather than asserted.

### 5.5 Patterns

Patterns index uses the entry-card grid of section 5.1 (1 column
below C 560, 2 at C 560 to 899, 3 at C 900 and up). A pattern recipe
page is prose (720px measure) plus one or more composed stages at
full column width. The stage is the detail stage frame with the
same width switcher (320 / 390 / 768 / Full), the same readout
honesty, and the same scroll-inside-wrapper rule, because a pattern
is a composition whose container behaviour is the lesson. Inside the
stage, the composition establishes its own containers: a results
pattern stage at Full on the 1440 gate is 1056px minus frame padding
(1016px at `--bz-space-7` padding), so its filter sidebar (256px at
stage container 1024) does not appear and filters present as the
sheet form; at a stage width of 768 the product grid is 4 columns;
at 390 it is 2 compact columns; at 320 it is 2 compact columns of
about 140px inside stage gutters. The pattern page states the stage
width at which each posture appears, computed from the stage
container, never from the visitor's viewport. Hosted sticky bars
inside a pattern stage stick within the stage scroll context or
render contained; they never claim shell sticky budget. Pattern
notes, contracts and string tables follow the foundations template
rules. A pattern whose honest minimum width exceeds the column
scrolls inside its stage wrapper with the readout saying so; it is
never scaled down to pretend it fits.

### 5.6 Search

Two surfaces, one results implementation: the overlay (section 3.4)
and the `#/search` route. The route page: heading, search input row
(48px field, clear button 44px, visible label), facet chip row
(scroll region below C 768, wrapping above), result count as polite
live region, results list. Below C 900 results are one column at
720px measure maximum; at C 900 and up a 224px facet column plus
results column, gap `--bz-space-8`, because search facets (group,
kind) are unique to this page and are not duplicated in the sidebar.
Result cards stack name, kind chip, matched attribute or event in
mono, and one-line description wrapping to two Bangla lines; the
whole card is one link, 44px minimum by construction. Zero-result
state is the empty-search scene with recovery actions stacked below
C 480 and in a row above. Query text is rendered as text, never
markup, at every width; an 80-character query wraps in the input's
accessible description and truncates visually in the heading with
the full query in the input itself. The overlay results list caps
at the dialog width and scrolls internally; selecting a result or
"See all results" navigates and closes, per the shell contract.

### 5.7 Unknown route, loading and error views

Unknown-route view: prose at 720px measure, attempted path in a mono
scroll region (truncated at 80 characters with copy button 44px),
recovery actions stacked below C 480, row above, suggestions as
44px link rows. Loading skeletons match the geometry of the view
they replace at the current band, so a route load at any width has
zero layout shift when content mounts; a skeleton that assumes a
different band than the column is a defect. Error views keep the
shell chrome and the column geometry; retry actions are 48px
buttons. No-JS static fallback: single column prose at 720px
measure with the full navigation as plain links at every width,
because the fallback has no sidebar to reserve space for; it must
still pass the 320px floor and print rules.


## 6. Floor and gate proofs

### 6.1 The 320px floor (C 288)

Every page type at a 320px viewport, English and Bangla, LTR and
RTL. Content column 288px, gutter 16px each side, header 57px with
four targets (menu, logo, search, preferences) fitting exactly per
section 3.2. Drawer 282px. No page scrolls sideways; designated
regions scroll internally.

| Page | Floor layout proof |
| --- | --- |
| Home | Hero text plus stacked full-width CTAs (288px each, 52px tall); illustration omitted below C 320; entry cards 1 column 288px; quickstart code scroll region; demo strip 1 column, product card at panel inner width 256px (standard card, above the 168px compact threshold); principles 1 column |
| Index | Toolbar stacked: search field 288px, chip row scroll region with next chip peeking at least 24px, status/sort/view wrap; cards 1 column 288px, preview stage 288x180, tag line and status chip on one row (272px floor satisfied); list rows thumbnail 72 + text 204 |
| Detail | Breadcrumb collapses middle crumb; anchor links wrap to 2 rows English, 3 Bangla; preset chips wrap; stage Full is 256px container (288 - 32 frame padding), stage 320 option scrolls wrapper by 64px with readout; controls 1 column; API tables scroll region; states 1 column |
| Foundations colour | Card-form rows, swatch pair 122px each side by side, token name wraps at hyphens, copy button 44px; toolbar stacked, chip row scroll region |
| Foundations icons | Card grid 1 column 288px, specimen area 96px tall, two 44px actions side by side with 8px gap inside 264px inner width; promo card 288px wide at 3:2; detail panel full sheet |
| Patterns | Index cards 1 column; recipe stage Full 256px container, preset stage widths scroll in wrapper with readout; hosted product grid 2 compact columns inside stage |
| Search | Input 288px, facet chips scroll region, results 1 column, zero-result actions stacked |
| Unknown route | Path scroll region, copy button 44px, recovery actions stacked full width |

Bangla at the floor: navigation rows in the drawer wrap to two
lines and grow; header targets unchanged (icon-only menu below
560px viewport in Bangla, section 3.2); home CTAs stacked so labels
fit; index chips scroll, so longer labels lengthen the scroll row,
not the page; detail anchor links take three rows. RTL at the
floor: drawer anchors physical right, header mirrors, chip and
table scroll regions start at the inline-start (right) edge and
scroll toward inline-end, code and identifiers stay LTR islands.
No element relies on hover at the floor; every action is a visible
44px target.

Below 320px (foldable cover screens, 400 percent zoom on small
windows): gutters stay 16px, grids stay one column by the
`min(100%, floor)` rule, header drop ladder exhausts to menu, logo
mark plus wordmark, search, preferences with gaps at minimum 8px,
and the page still renders without overlap down to a 240px
viewport. This is a degradation floor, asserted for no-overlap and
no-clipped-control only (R4), not a designed layout.

### 6.2 Gate viewport 390x844 (C 358)

The mobile gate. Header 57px, four targets, drawer 320px,
preferences bottom sheet, search full sheet. Home hero illustration
present at 358x239; entry cards 1 column; demo strip 1 column with
product card at 326px panel inner width. Index cards 1 column
358px, toolbar stacked and non-sticky, chip row scrolls. Detail
stage Full container 326px; 390 stage option scrolls wrapper;
anchor links two rows; API tables scroll region. Colour card-form
rows with 157px swatch cells. Icons grid 2 columns of 173px.
Patterns stage Full 326px container, hosted grid 2 compact columns.
Search results 1 column. Combined sticky block is the header only
(57px, 7 percent of 844), because no page toolbar sticks below
C 768; reading area is maximal where screen is scarcest.

### 6.3 Gate viewport 1440x900 (C 1056)

The desktop gate. Header 65px with labelled preferences and
repository link, search field at its 320px cap, sidebar 264px
sticky, content column 1056px. Home hero two columns (text 593,
illustration 423), entry grids 3 columns of 336, demo strip
4 columns of 234, principles 4 columns of 246. Index cards
3 columns of 336, toolbar sticky one row. Detail rail 200px plus
main 832px, playground stage 488px beside controls 320px, states
gallery 2 columns in the main column, API tables full form without
scroll. Colour table full five-column form; icons grid 5 columns
of 201px with 420px side-sheet detail available. Patterns stage
Full container 1016px. Search facet column 224 plus results 808.
Every number in this paragraph is an acceptance assertion (R6), so
the gate screenshot the user judges is the layout the arithmetic
promised, not an approximation of it.

### 6.4 Intermediate widths that must not break

Designs usually fail between the gates. The following widths are
acceptance cells, not afterthoughts: 360 (C 328, small Android),
480 (C 448, menu label arrives), 560 (gutter step, two-column
grids), 768 (C 720, tablet portrait, primary links, popovers),
900 (C 852), 1023 and 1024 as a pair (sidebar transition, C drops
975 to 672, every page reflows by C and nothing overflows in either
state), 1200 (V5 chrome, C 848), 1280 (C 928, C6 two-column
regions on a common laptop), 1920 (cap proof, column stays 1056,
surplus is background, header inner row capped and centred).

## 7. Zoom, text scaling and landscape

### 7.1 Browser zoom

Browser zoom scales CSS pixels; the layout sees a smaller effective
viewport and the ordinary band rules apply. There is no zoom mode.
200 percent zoom on a 1440px window is a 720px effective viewport:
drawer posture, C 672, index cards 2 columns, detail single column
with controls below stage. 400 percent zoom on a 1280px window is
320px effective: the floor layout of section 6.1, complete. WCAG
reflow is therefore satisfied by construction: at 320 CSS px width
there is no two-dimensional scrolling for reading, and horizontal
scroll survives only inside the designated regions of section 10,
which are genuinely two-dimensional (tables, code, chip rows,
stages at chosen widths). Acceptance emulates zoom by viewport
size, which is exactly what the layout sees (R8).

### 7.2 Text scaling (130 and 200 percent)

Text scaling (operating system or browser font-size setting) grows
rem while px container thresholds and viewport width stay fixed.
Consequences, all designed:

- Spacing tokens grow: at 200 percent the mobile gutter is 32px
  each side and the 320px floor column is 256px. Grids keyed with
  rem floors drop columns (index card floor 17rem becomes 544px,
  one column; icon card floor 10.5rem becomes 336px, one column at
  the 390 gate). Prose measures in ch hold line length constant in
  characters. This is why grid floors are rem in section 5 and why
  a px floor anywhere in showcase CSS is a validator finding.
- Control heights are `max(44px, rem)` tokens, so at 200 percent a
  default control is 96px tall and labels never clip. Header,
  toolbar, sidebar rows, drawer rows and chip rows use
  min-block-size and grow; the header wraps to two rows only after
  the drop ladder (section 3.2) is exhausted by measurement, and
  `--bz-header-h` publishes the measured height so scroll padding
  and sticky offsets stay correct. Sticky budget caps (section 3.6)
  are evaluated on measured heights: a toolbar that grows past the
  cap under text scaling unsticks rather than covering the page.
- Stage widths stay px instruments. A 390px stage at 200 percent
  text shows the component with doubled text in a 390px container,
  which is a truthful stress test, and the readout still says
  390px. Hosted components respond by their own rem and container
  rules; compact card, stacked price and grown controls inside the
  stage are correct behaviour, not overflow, unless content exceeds
  the container, which the readout flags.
- Tables: card-form thresholds are container px, so at 200 percent
  text a C 900 colour table stays in full form with doubled text
  and the wrapper becomes a scroll region by the measured-overflow
  rule (section 5.3), rather than by a second threshold. Row
  heights are minima; no cell clips.
- Text spacing overrides (WCAG 1.4.12: line height 1.5, paragraph
  spacing 2em, letter spacing 0.12em, word spacing 0.16em) must not
  clip or overlap any showcase text at the floor or gate widths.
  Reserved-height rows are sized with Bangla line-height headroom,
  which absorbs most of the override; acceptance applies the
  override stylesheet and asserts no clipped text (R9). Letter
  spacing override never applies to Bangla or Arabic script text,
  where tracking breaks shaping; the override test excludes those
  runs by lang attribute.

### 7.3 Landscape phones and short viewports

Landscape phones (for example 844x390, 932x430) take width rules as
written: V3 chrome at 844 (primary links, drawer for the full
model, popover preferences, dialog search with collapsed offset),
C 796 page layouts (index 2 columns, detail controls two columns
below stage, colour compact table). Height rules then apply:

- Page toolbars unstick below 560px viewport height (section 3.6).
  The header remains sticky; 65px of 390 is 17 percent and earns
  its place by carrying search and preferences.
- Drawer, search sheet, preferences sheet and icon detail sheet
  cap at dynamic viewport height with own scroll; their internal
  header and footer rows stay fixed inside the sheet so close and
  primary actions are always reachable without scrolling the sheet.
- Stage frames cap nothing by height; a tall stage scrolls with the
  page. The detail stage is never sticky in landscape (height
  condition, section 3.6). Hosted gallery media inside stages keeps
  its own max-block-size rule from the spacing spec
  (`min(560px, 70dvh)`) so buy actions in a demo stay reachable.
- Safe-area inline insets are largest in landscape (notch or camera
  cutout on one physical side); the symmetric gutter rule
  (section 8) absorbs them without direction branching.
- Rotation mid-task preserves route, query state, preset, stage
  width, overlay open state and focus identity; only geometry
  changes. Acceptance rotates the emulated viewport with the drawer
  open, with search open, and mid-playground-edit, and asserts
  state and focus survive (R10).

Foldables and dual-screen postures get no dedicated layout: width
rules apply to the reported viewport, the drawer and sheet caps use
dynamic viewport height, and hosted bottom-nav slot caps from
Phase 1 are the only fold provision inside demos. A hinge-aware
layout waits for a host requirement and a threshold the allowlist
does not currently contain.

## 8. Safe-area insets

- The shell document carries `viewport-fit=cover`; without it
  insets report zero and layout still works, gracefully, because
  every inset use is inside `max()` or `calc()` with the designed
  spacing as the floor.
- Inline insets: shell gutter becomes `max(var(--bz-gutter),
  env(safe-area-inset-left), env(safe-area-inset-right))` applied
  symmetrically as inline padding. Symmetric application is
  deliberate: logical padding cannot know which physical side the
  notch is on without direction branching, and extra space on the
  non-notch side is cheaper than a direction bug in RTL. Fixed and
  sticky chrome (header inner row, drawer, sheets, popover anchor
  offset) uses the same symmetric rule. Full-bleed band backgrounds
  may paint into the inset zone; their content may not.
- Block-end inset: footer block-end padding, drawer footer,
  preferences sheet, search sheet footer and hosted toast offset
  inside stages each add `env(safe-area-inset-bottom)` to their
  designed padding. The shell has no bottom bar, so no shell
  clearance token grows; scroll padding block-end includes the
  inset so the last focusable element clears the home indicator.
- Block-start inset: in standalone PWA mode the shell adds
  `env(safe-area-inset-top)` to the header wrapper and
  `--bz-header-h` grows by the same amount; in browser mode the
  inset is zero and nothing changes. Sheet max-block-size subtracts
  the top inset so drag handles and close buttons never sit under
  a notch.
- No interactive element sits inside an inset zone: insets are
  padding, never target space. Acceptance cannot emulate real
  insets in every browser engine, so the check is two-part: static
  assertion that every fixed or sticky chrome rule composes its
  padding with the inset functions, and a device or emulator cell
  in the manual matrix (R11). Seat 85 owns whether inset values are
  indirected through showcase tokens for testability; this spec
  requires only that the composition exists and is greppable.

## 9. Touch targets

| Target class | Minimum | Notes |
| --- | --- | --- |
| Standalone control (button, link row, chip, tab-like toggle) | 44x44 | pill is the target; no smaller visual pill inside a hit area, except count chips below |
| Default control (input, select, search field, sort) | 48 block | `--bz-control-h`, form text at least 16px |
| Navigation target (header actions, drawer rows, sidebar rows) | 44 block, 52 where spacing spec requires | rows grow with Bangla wrap |
| Primary action in hosted demos | 56 block | inside stage only; shell CTAs 52 on home |
| Icon button | square at its row token | 44 header/drawer/toolbar, 48 gallery arrows in demos at wide containers |
| Count chip (anchor chip with count, foundations) | 32 visual, 44 hit | block padding composes the hit area; adjacent hit areas separated by at least 8px of non-interactive space, so chip row gap is 8px and row height is 44 |
| Inline prose link | inline exception | block padding `--bz-space-1`; never the sole action in a row; row actions are 44px controls |
| Card link (entry, index, search result) | whole card | one tab stop, stretched link, no nested interactives except the index live-preview button above the link layer |
| Scroll region | focusable, 44px minimum block where it is a chip row | keyboard scrollable, section 10 |

Separation: adjacent targets are separated by at least
`--bz-space-4` (8px) of non-interactive space or joined into one
segmented control with a shared border; hit areas never overlap.
Rating stars and OTP boxes inside hosted demos keep their component
geometry (44px star targets abutting, OTP boxes per spacing
section 2.2, six boxes fitting the 288px floor column). Hover never
reveals content or actions at any width; pointer-fine media queries
may enhance paint (border, arrow nudge) and nothing else, so touch
and keyboard visitors see every fact a mouse visitor sees. Long
press, swipe and edge gestures are never the only path to an action
in the showcase; hosted demo gestures are the component's contract
and are labelled in its caption where they exist.

## 10. Horizontal scroll regions

The closed inventory. Any other horizontal scrolling in the
showcase is a defect. Every region: labelled (`role="region"` with
an accessible name naming its content, or a labelled group where
the region is a chip row), focusable with `tabindex="0"` where its
content is not already fully tabbable, scroll padding at least 6px
inline (16px for chip rows and rails so a focused chip never sits
under the edge fade), `overscroll-behavior: contain` on the inline
axis so a sideways swipe never triggers browser back navigation,
and a visible affordance while it actually scrolls: next-item peek
of at least 24px for chip rows and rails, edge fade of 24px that
never covers a focused item, or a visible scrollbar for code and
tables where the platform shows one. The affordance disappears when
the content fits; a permanent fade on fitting content is a false
cue. Regions scroll toward inline-end; in RTL they start at the
right edge and the peek, fade and snap alignment mirror.

| Region | Where | Affordance | Keyboard |
| --- | --- | --- | --- |
| Chip row | index toolbar, foundations toolbars, search facets, detail anchor row is wrapping and is not a region | peek 24 + fade | tab through chips; region focusable only if chips overflow |
| Code region | home quickstart, detail code, pattern code | scrollbar, no fade (fade hides code) | focusable, named, arrow keys scroll natively |
| Table wrapper | detail API, foundations tables below form threshold, keyboard tables | scrollbar + edge shadow token while scrollable | focusable, named after the table caption |
| Stage wrapper | detail and pattern stages at chosen widths wider than column | readout states both widths + scrollbar | focusable, named with stage width |
| Event log payload | detail playground | scrollbar | inside log region, not separately tabbable |
| Attempted path | unknown route | scrollbar | focusable, named |
| Hosted rails | category rail, gallery thumbs, chip rails inside demos | per component spec, contained in stage | per component contract |

Nested same-axis scroll is banned: a scroll region inside a scroll
region on the same axis (table inside stage wrapper is the one
sanctioned case, because the stage width is the instrument and the
table is the specimen; the wrapper readout makes the nesting
explicit). Vertical page scroll is never trapped by a region except
inside modal overlays, which own their scroll by design.

## 11. Print stylesheet

Printing any route prints the mounted view as a document, not a
screenshot of the app. Rules, all inside the shell stylesheet print
block; page modules add only break rules for their own cards and
tables:

- Suppress: header, sidebar, drawer, search overlay, preferences
  panel, page toolbars, stage width switcher, preset row, control
  panel, event log, copy buttons, reset buttons, skip links, live
  regions, footer navigation. Keep: heading, prose, tables, code,
  guidance, API reference, foundations specimens, build marker line
  in the footer.
- Colour: print in light scheme regardless of shell theme, black
  text on white through print colour rules, token swatches print
  as labelled specimens with their resolved values as text (the
  value is the information; the fill is a courtesy and may be
  dropped by the printer driver without loss). Backgrounds print
  only where they carry meaning (swatches, stage boundary) and the
  layout must remain legible with backgrounds off, which is the
  default in most print dialogs. Forced-colors users printing get
  the same document; no print rule fights the system palette.
- Layout: single column at page width, prose measure unchanged,
  entry and index grids become one column lists with card borders,
  detail rail and anchor row suppressed, playground stage prints at
  its current preset and stage width capped at page width with the
  readout line kept as a caption ("Stage 390px, preset Standard,
  demo data fictional"), states gallery prints as labelled cells in
  two columns where they fit. Tables repeat their header row on
  each page, rows do not break across pages, headings do not orphan
  at a page foot, cards and specimen cells do not break internally.
- Code wraps in print (the one exception to no-wrap), at a smaller
  mono size, because paper has no scroll region; wrapped lines are
  marked by hanging indent so attribute boundaries stay readable.
  Long URLs and paths break anywhere in print only.
- Links: hash-route links print their label only; external links
  print label plus destination in parentheses where the destination
  is not obvious from the label. The footer build line prints the
  version, build marker and route, so a printed page identifies the
  exact build it came from.
- Page setup: A4 and Letter both supported by margin rules alone
  (18mm block, 16mm inline), no fixed page size declaration that
  fights the visitor's paper, page numbers from the browser, no
  running header invented by CSS. Bangla prints with system Bangla
  faces and Bangla line-height reserves; RTL prints mirrored with
  LTR islands intact.
- Acceptance: print-to-PDF cells for home, one detail route,
  colour foundations and one pattern at A4, asserted for suppressed
  chrome, repeated table headers, no clipped code, and legibility
  with backgrounds off (R26). Print is a reading surface; a visitor
  who prints the API table gets the whole contract.

## 12. Dark, forced-colors and reduced motion

Responsive geometry is identical in every scheme and motion mode.
No breakpoint, column count, target size or sticky rule changes with
theme; a layout that only fits in light mode does not fit.

- Dark: shell and page surfaces resolve through semantic tokens
  (`--bz-bg`, `--bz-surface`, `--bz-surface-muted`,
  `--bz-surface-overlay`, `--bz-surface-inset`, `--bz-text`,
  `--bz-text-muted`, `--bz-border`, `--bz-border-strong`,
  `--bz-primary`, `--bz-primary-soft`, `--bz-primary-text`,
  `--bz-on-primary`, `--bz-scrim`, focus tokens). The showcase
  defines no colour of its own. Scheme flip is instant with the
  one-frame transition suppression guard, patches attributes in
  place, and preserves route, scroll, focus, overlay state, preset
  and stage width. Foundations colour specimens are pinned light
  and dark scopes in both shell modes; the table columns never swap
  meaning with the shell theme.
- Forced-colors: chrome maps through the closed system-colour
  vocabulary of `focus-forced-colors.md` (surfaces `Canvas`, text
  `CanvasText`, boundaries `ButtonBorder`, active navigation and
  selected chips `Highlight` with `HighlightText`, focus ring
  `Highlight`, scrim transparent with the overlay gaining a
  `CanvasText` border). Every boundary that carries structure in
  normal mode is a real 1px border, not only a surface step or
  shadow, so removing colour removes no structure and changes no
  geometry: borders already occupy their pixel in both modes.
  Selected states keep non-colour cues (weight, ring, icon key
  `check`, underline, 3px bar) at every width, including the
  collapsed chip rows and card-form tables where colour cues are
  easiest to lose. `forced-color-adjust: none` is banned in
  showcase chrome; the only sanctioned exceptions are the colour
  swatch specimens under the closed allowlist in the focus spec,
  each paired with its resolved value as text. Logo and icons
  render in `CanvasText` monochrome; silhouettes carry the meaning.
- Reduced motion: drawer, sheet, popover, stage width change,
  skip-link reveal and chip scroll-into-view collapse to instant
  cuts or instant scrolls with identical end geometry, focus and
  inert behaviour. The shell contains no smooth-scroll call in
  either mode. Hover paint changes remain; transforms on shell
  elements are limited to the drawer and skip-link translations,
  which vanish under reduce. Hosted demo motion follows the motion
  toggle contract (System or Reduce, never countermanding the
  operating system). Screenshot cells use reduced-motion emulation
  for determinism (section 15), and one motion-on cell per gate
  asserts end-state parity with the reduced cell.

## 13. Bangla and RTL at small widths

### 13.1 Bangla (plus 35 percent)

Bangla labels run up to 35 percent longer than English and Bangla
line-height reserves are taller (typography spec). Every fixed
measurement in this spec was checked at plus 35 percent; the rules
that make it hold:

- Header drop ladder absorbs Bangla first (menu label from 560px
  viewport, primary links from 900px viewport, section 3.2). No
  header label truncates in either language.
- Navigation rows (sidebar, drawer, footer) wrap to two lines and
  grow; group headings wrap; counts follow the numerals setting,
  decoupled from language. Component display names stay Latin as
  proper names of code artefacts, with surrounding chrome in
  Bangla; tag names, slugs, code and build marker stay Latin mono
  in LTR islands.
- Chip rows scroll rather than wrap where they are filters (index,
  foundations, search), so longer labels lengthen the scroll row;
  preset chips and anchor links wrap rather than scroll, because
  hidden states and sections are undiscoverable. The distinction is
  deliberate and consistent: filters scroll, state and section
  choices wrap.
- Buttons never truncate; stacked CTAs below C 480, wrapping facts
  and metadata rows, and min-block-size controls absorb growth.
  Card purpose reserves two Bangla lines; entry card body may take
  four Bangla lines and grid rows equalise. Table card-form role
  text wraps fully; token names wrap at hyphens.
- Letter-spacing is zero and uppercase transforms never apply to
  Bangla text, including eyebrow and caption roles that are tracked
  uppercase in Latin. Truncation, where a spec allows it (card
  titles in hosted demos, chip labels in scroll rows, key text on
  icon cards), is grapheme-safe and never splits a conjunct or
  vowel sign; the full text is in the accessible name.
- Language flip patches strings and the `lang` attribute in place,
  preserving route, scroll, focus, overlay state, preset and stage
  width. Because reserves are Bangla-first, the flip changes no
  header height, row rhythm or card height at any width; acceptance
  measures header and first-card geometry before and after the flip
  at both gates (R20).

### 13.2 RTL

Direction is a test mode for readiness, labelled as such in the
preferences panel; no copy claims Arabic or Urdu support. The shell
mirrors through logical properties only; physical properties are
banned in showcase CSS under the spacing validator, with the
enumerated allowlist (direction-sign token for drawer slide,
box-shadow offsets, symmetric inset shorthand).

- Sidebar anchors inline-start (physical right), drawer slides from
  inline-start, header row mirrors, footer and toolbar order
  mirror, grids flow inline-start to inline-end, scroll regions
  start at the right edge with peek and fade mirrored, sticky rail
  sits at inline-end (physical left on detail at C7).
- Icon flip follows registry flags: directional icons (`arrow-left`,
  `arrow-right`, chevrons, `cart` and `cart-fill` per integration
  ruling R1) flip; `menu`, `close`, `search`, `sliders`, `copy`,
  `check`, `external` per its flag, and the logo mark never flip.
  The stage readout, amounts, counts, slugs and code stay LTR
  islands with bidi isolation, so a mirrored page never reorders a
  price, a tag name or a build marker.
- At small widths RTL is tested at the floor and the mobile gate,
  not only at desktop: drawer from the right at 320px, chip row
  scroll direction and selected-chip reveal, table region scroll
  origin, stage wrapper scroll origin with a 768px stage on a 390px
  screen, and focus ring clearance at the physical left edge where
  mirrored rows end. Keyboard arrows follow logical direction
  (inline-next is ArrowLeft in RTL) in every composite, per Phase 1
  keyboard law, at every width.
- Bangla RTL and English RTL are both valid reachable states;
  language and direction are independent toggles. Acceptance
  includes one Bangla RTL cell at the mobile gate to prove the
  combination, not only each axis alone (R21).

## 14. Accessibility contract (responsive aspects)

Page and shell specs own their semantics; this section owns the
accessibility properties that width, zoom and posture can break.

- Landmarks and heading outline are identical at every width: one
  banner, one main, one contentinfo, three labelled navigation
  landmarks (Primary, Documentation, Footer), one `h1` per route.
  Below V4 the Documentation landmark lives inside the closed
  drawer and is absent from the accessibility tree until opened;
  the header Primary landmark exists only where primary links are
  in the header, and its absence below that width is not a missing
  landmark, because the drawer carries the model. Exactly one
  `aria-current="page"` exists at any width.
- Tab order equals DOM order equals visual order at every band,
  including the detail two-column playground, the search facet
  column, and mirrored RTL layouts. No positive tabindex anywhere.
  Scroll regions are single tab stops; chip rows tab through chips
  (navigation-like) or use roving tabindex only where the owning
  spec declares a composite, never both on one row.
- Focus is never obscured by sticky chrome (section 2.3), never
  clipped by a scroll container edge (6px clearance), never lost to
  the body by a resize, rotation, band crossing, toggle flip or
  overlay form change. Every such transition names its focus
  destination in sections 3.3 and 3.4; acceptance drives each one
  by keyboard (R18, R19).
- Target size, separation and label-in-name hold at every width:
  icon-only controls (menu below label bands, search and
  preferences below V5, view toggle below C 768) carry accessible
  names matching their visible-label forms, so voice control users
  find the same names the labelled forms show. Visible labels
  appear as width allows by the drop ladder, never the reverse.
- Reflow, text resize, text spacing and orientation: no content or
  function is lost in landscape, at 200 percent text, at 400
  percent zoom, or under text-spacing overrides. Orientation is
  never locked. Content that appears on hover appears on focus and
  is present without either where it carries facts.
- Live regions announce route loads, filter result counts, copy
  confirmations and playground resets politely, identically at
  every width; a narrow layout never announces more or less than a
  wide one. The event log is not a live region per entry.
- Contrast and non-colour cues are width-independent by
  construction (tokens, borders, weight, icons), and the collapsed
  forms (card tables, chip rows, stacked toolbars) were checked to
  keep their cues, because small widths are where redundant
  encoding is most often designed away.

## 15. Screenshot artifact viewports

Screenshots exist for two audiences: CI, which asserts geometry and
errors per cell, and the user, whose design verdict is the final
gate. The artifact serves both without becoming a pixel-diff gate
before baselines are approved.

### 15.1 Viewport set

| Cell | Viewport | Purpose |
| --- | --- | --- |
| Gate mobile | 390x844 | every route, core matrix |
| Gate desktop | 1440x900 | every route, core matrix |
| Floor | 320x568 | floor proof, home/index/detail/search |
| Small mobile | 360x800 | common Android, C 328 |
| Tablet portrait | 768x1024 | V3 chrome, C 720 |
| Sidebar transition pair | 1023x768 and 1024x768 | C drop proof, same route both cells |
| Laptop | 1280x800 | C 928, C6 two-column regions |
| Landscape phone | 844x390 | short viewport, unstick proof |
| Cap proof | 1920x1080 | column cap, centred shell |
| Zoom equivalent | 720x450 | 200 percent zoom of the desktop gate |
| Print | A4 PDF | section 11 cells |

Device scale factor 1 for geometry cells, 2 for the user verdict
contact sheet at the two gates so text and icon strokes judge
fairly. Capture mode: reduced-motion emulation, deterministic demo
data, timers and countdowns frozen at disclosed values, lazy
content mounted before capture, sticky elements rendered in place
for viewport captures and made static for full-page captures so
they do not repeat or smear. Full-page capture for home, index and
one detail route at both gates; viewport capture elsewhere, plus a
scrolled capture wherever a sticky toolbar or rail is the subject.

### 15.2 Matrix

Core gate cells (must pass, every route): 390x844 and 1440x900,
light, English, LTR, reduced motion. Extended cells (must pass,
sampled routes: home, index, one detail, colour, icons, one
pattern, search): dark at both gates; Bangla at 390; RTL at 390;
Bangla RTL at 390; forced-colors at 1440; motion-on end states at
both gates; floor, transition pair, landscape and cap cells in
light English. Per cell: console errors, page errors, failed
requests, same-origin violations, horizontal overflow, rendered
emoji scan, dead and broken links, target-size audit, and the
geometry assertions of section 16 that name that cell. Each
screenshot carries a manifest entry (route, viewport, theme,
language, direction, motion, forced-colors, commit SHA) and the
artifact uploads always, pass or fail, so a red run still shows
what broke.

### 15.3 User verdict contact sheet

A curated subset, ordered for judgement rather than coverage: home,
components index, detail for a product component and for an overlay
component, foundations colour, foundations icons, patterns results,
search, each at 390x844 and 1440x900 in light English; then Bangla
home and index at 390; RTL detail at 390; dark home and detail at
1440; forced-colors index at 1440; landscape detail at 844x390;
floor home at 320. One contact sheet image plus the individual
captures, delivered as a CI artifact and linked in the report,
never committed to the repository and never pushed as rendered
frames to GitHub. The verdict questions are the user's: design,
density, Bangla fit, dark balance. Geometry assertions passing is
not presented as design approval.

## 16. Acceptance checks (measurable)

Every check runs in CI (validator plus browser-check matrix) or is a
named manual pass. "Looks right" is not a check. Overflow assertion,
used throughout: document scroll width is at most client width plus
1px, and no element bounding box extends past the viewport inline
edges except inside a designated scroll region, a full-bleed band
background, or a closed overlay.

- R1. Threshold audit: every container query in showcase CSS is
  named and its width is in the allowlist (168 only inside hosted
  product-card contexts); every viewport width query is in shell
  chrome files with values from the allowlist plus 1440; no 720,
  1100 or 1280 threshold survives anywhere.
- R2. Overflow matrix: home, index, one detail, colour, icons, one
  pattern, search and unknown route at viewports 320, 360, 390,
  480, 560, 768, 900, 1023, 1024, 1200, 1280, 1440 and 1920, in
  English LTR, Bangla LTR and English RTL: overflow assertion
  holds on every cell.
- R3. Column arithmetic: content column measures 288 at 320, 358 at
  390, 720 at 768, 672 at 1024, 928 at 1280, 1056 at 1440 and 1920,
  each within 1px; sidebar measures 264 at 1024 and 1440 and is
  absent from the accessibility tree below 1024.
- R4. Below-floor degradation: at 240px viewport, home and index
  render with no overlapping controls and no clipped target;
  overflow assertion may fail only inside designated regions.
- R5. Header fit: at 320, 480, 768, 900, 1024, 1200 and 1440, in
  English and Bangla, header height measures 57 below 768 and 65
  at 768 and up (100 percent text), every header target is at least
  44px in both dimensions, tab stops at most 4 below 768 and at
  most 7 at 1440, and no header label is truncated (scroll width
  equals client width on every label).
- R6. Gate geometry: the section 6.2 and 6.3 measurements assert by
  bounding box on the named routes (hero columns, card columns and
  widths, demo strip cells, detail stage and control widths, rail
  width, icon grid columns, colour table form, search columns).
- R7. Sidebar transition: with drawer open and focus inside,
  resize 1023 to 1024 closes the drawer, releases inert, moves
  focus to the sidebar current-page link, preserves page scroll;
  with focus in the sidebar, resize 1024 to 1023 moves focus to the
  menu button and does not open the drawer; exactly one
  `aria-current="page"` before, during and after.
- R8. Zoom reflow: at effective viewports 720 (200 percent of
  1440) and 320 (400 percent of 1280) the overflow assertion holds
  and every route remains fully operable by keyboard.
- R9. Text scaling: root font size 130 and 200 percent at 390 and
  1440, English and Bangla: overflow assertion holds, no clipped
  text (scroll height equals client height on text containers),
  header height token equals measured header height, sticky budget
  cap holds or the toolbar is unstuck, grid column counts drop by
  the rem-floor rule. Text-spacing override stylesheet at both
  gates: no clipped or overlapping text outside Bangla runs.
- R10. Landscape and rotation: 844x390 on index, detail and search
  shows unsticky page toolbar, sticky header, sheet and dialog
  forms per section 7.3; rotating the emulated viewport with drawer
  open, search open and playground edited preserves state and focus
  identity.
- R11. Safe-area: static assertion that header, drawer, sheets,
  footer and skip link compose padding with the inset functions;
  manual device or emulator pass in landscape confirms no target
  sits in the inset zone.
- R12. Touch audit: every standalone control on every route at 320
  and 390 measures at least 44px in both dimensions, adjacent
  target separation at least 8px, count-chip hit areas 44px with
  non-overlapping hit boxes; inline prose links are the only
  exception and none is the sole action in its row.
- R13. Scroll regions: the section 10 inventory is exhaustive
  (any other element with horizontal overflow fails); each region
  is labelled, focusable where required, shows its affordance only
  while scrollable, contains overscroll, and scrolls by keyboard
  alone; chip row peek measures at least 24px at 360 viewport.
- R14. Stage honesty: detail width switcher at 390 viewport with
  768 selected keeps the stage container at 768px measured, wrapper
  scrolls, readout states both widths; Full equals column minus
  frame padding measured; hosted component layout inside the stage
  matches its container thresholds at 320, 390 and 768 stage widths
  regardless of viewport; overflowing hosted content flags the
  readout with the word "Overflowing".
- R15. Tables and code: API table at 390 scrolls inside its region
  with all columns present and header association intact; colour
  table card form below C 768 preserves table semantics in the
  accessibility tree (aria snapshot); code regions scroll, never
  wrap on screen, stay LTR in RTL mode, and copy exact text.
- R16. Sticky budget: combined sticky block size at both gates and
  in landscape is at most the smaller of 176px and 28 percent of
  viewport height; at most one page sticky element joins the header
  on any route; hosted demo sticky chrome never writes shell
  tokens (computed token values unchanged with demos mounted).
- R17. Overlay forms: search and preferences at 390 (sheet), 768
  (dialog and popover), 844x390 (collapsed dialog offset, capped
  popover) measure per section 3.4; crossing 768 with either open
  preserves query, selection and focus; Escape returns focus to the
  invoking control at every width.
- R18. Focus visibility: keyboard tab through home, index, detail
  and search at 320, 390 and 1440: focused element bounding box is
  never under the header or stuck toolbar, ring never clipped by a
  scroll container, skip links are the first two tab stops and land
  focus with the hash unchanged.
- R19. Toggle preservation: theme, language, numerals, direction
  and motion flips at 390 and 1440 preserve route, scroll position
  within 2px, focus identity, overlay state, preset and stage
  width.
- R20. Bangla fit: Bangla at 320, 390, 768, 1024 and 1440 on all
  sampled routes: overflow assertion holds, no navigation label
  truncated, header drop ladder states match section 3.2, language
  flip changes header height and first-card height by 0px at both
  gates.
- R21. RTL fit: English RTL at 320, 390 and 1440 and Bangla RTL at
  390: drawer anchors inline-start, scroll regions start at the
  inline-start edge, code and amounts stay LTR and correctly
  ordered, icon flip states match the registry, overflow assertion
  holds.
- R22. Dark and forced-colors geometry: bounding boxes of header,
  sidebar, toolbar, first card row and stage frame are identical
  within 1px across light, dark and forced-colors cells at both
  gates; selected states remain identifiable in greyscale and
  forced-colors captures by non-colour cues.
- R23. Reduced motion parity: drawer, sheet, stage width change and
  skip-link reveal end geometry and focus outcomes identical
  between motion-on and reduced cells; no smooth-scroll call exists
  in shell code (static assertion).
- R24. Screenshot artifact: every section 15 cell captured with
  manifest entry, uploaded always, no screenshot committed to the
  repository (static assertion on the diff), contact sheet contains
  exactly the section 15.3 set in order.
- R25. Performance under width change: route load cumulative layout
  shift is 0 at 390x844 and 1440x900 including skeleton to content
  and language flip; resize across 1024 causes no component
  remount (hosted demo state survives).
- R26. Print: A4 PDF cells for home, one detail, colour and one
  pattern show suppressed chrome, repeated table headers, wrapped
  code with hanging indent, build line with route, and legibility
  with backgrounds off; dark shell theme prints light.
- R27. Validator pairing: spacing rules V1 to V9 pass over showcase
  CSS with the shell chrome allowlist exactly as amended by
  section 17 ratifications; physical-property grep passes; grid
  minima in showcase CSS are rem or `min(100%, ...)` forms, never
  bare px floors.
- R28. Manual passes, named and recorded: real-device landscape
  with notch (R11), Bangla speaker review of header and drawer
  labels at floor width, screen-reader pass at 390 with drawer and
  search sheet, user design verdict on the section 15.3 contact
  sheet. Manual pass outcomes are reported with the CI verdict,
  never silently assumed.

## 17. Conflicts, side taken, ratifications owed

- C1. **Container placement.** Shell spec establishes `bz-shell` on
  the layout row; this spec establishes it on the `main` content
  column, with stage frames re-establishing it for hosted demos.
  Side taken: content column, because pages must query the width
  they receive. Seat 85 ratifies the container contract wording;
  audit seat 97 checks no component query relied on layout-row
  width.
- C2. **Shell caps and the unreachable 1200.** Home, detail and
  pattern specs cap content at `--bz-shell-max` (1200px) or design
  two-column regions for it; inside the shell the column caps at
  1056px. Side taken: pages use the full column, prose caps at
  720px or ch measures, no layout waits for C 1200. Seat 97 ratifies
  retiring the 1200 cap for showcase pages; the token itself stands
  for production hosts.
- C3. **Header completeness.** Shell spec places primary links,
  repository link, 280px search field and labelled preferences at
  widths where the measured row does not fit, in English at 1024
  and in Bangla from 768. Side taken: the drop ladder and band
  table in sections 3.1 and 3.2 (repository link to V5, labelled
  preferences to V5, flexible search field 192 to 320, Bangla
  primary links from 900, Bangla menu label from 560). Audit seat
  97 ratifies language-dependent header bands or directs a measured
  alternative with Bangla label evidence.
- C4. **Index geometry.** Index spec keys container, gutters and
  columns to viewport, with a 40px desktop gutter and four columns
  at 1200. Side taken: C bands, shell gutters, rem card floor,
  three columns maximum inside the shell. Seat 97 ratifies.
- C5. **Index jump rail.** Index spec adds a 224px desktop jump
  rail duplicating the sidebar. Side taken: no jump rail; toolbar
  chips plus sidebar or drawer carry group navigation. Audit seat
  97 ratifies or reinstates the rail with the grid cost stated in
  section 5.2 accepted explicitly.
- C6. **Foundations thresholds and floors.** Colour spec uses 720
  and 1024 container thresholds; icons spec uses 720 and 1100
  viewport thresholds, a 1280px content cap, and a promo grid floor
  that overflows the floor column. Side taken: allowlist thresholds
  768 and 900, C-keyed layouts, `min(100%, floor)` grid minima,
  icon detail side sheet from C 900. Seat 85 ratifies threshold
  mapping; audit seat 97 checks specimen judgement is not harmed by
  the narrower desktop column.
- C7. **Detail geometry.** Detail spec uses viewport bands, a 12px
  gutter below 360, two-column playground at viewport 1024 (824px
  of content in a 672px column) and a rail at viewport 1280. Side
  taken: shell gutters at every width, playground two columns at
  C 900, rail at C 1024, anchor chips below. Seat 97 ratifies; the
  stage switcher contract itself is unchanged and adopted whole.
- C8. **Header height token.** Shell spec publishes a constant
  header height per band; under text scaling the header grows.
  Side taken: min-block-size header, measured token publication,
  constants hold at 100 percent text. Seat 85 ratifies the token
  contract amendment (name unchanged, value measured).
- C9. **Height queries in shell chrome.** The sticky budget needs a
  short-viewport rule (height below 560px unsticks page toolbars,
  collapses search dialog offset, caps popovers). Spacing validator
  V2 allowlists viewport width queries in shell chrome only. Side
  taken: shell-only height queries at 560px (and 640px for detail
  stage stickiness) are permitted chrome, never in components or
  page modules. Seat 85 amends the V2 allowlist or directs a
  measured alternative; until ratified, appliers flag the two
  height values in code for the audit.
- C10. **Toolbar stickiness below C 768.** Index and foundations
  specs describe sticky toolbars without a narrow-width exception.
  Side taken: stacked toolbars below C 768 do not stick. Audit
  seat 97 ratifies; the alternative must show the sticky budget at
  390x844 with Bangla toolbar rows measured.
- C11. **Search overlay form at short heights.** Shell spec fixes
  the dialog top offset at 96px from 768 up. Side taken: offset
  collapses to 16px below 560px viewport height. Seat 97 ratifies
  with C9.
- C12. **Grid floors in rem.** Sibling specs state card and grid
  floors in px (272, 280, 168, 248, 320). Side taken: rem floors
  with `min(100%, ...)` so text scaling drops columns instead of
  squeezing text; px figures remain the design-review values at
  default root. Seat 85 ratifies the unit rule for showcase CSS;
  component-internal floors inside hosted demos remain their own
  specs' business.
- C13. **Screenshot baselines.** Phase 1 forbids a pixel-diff gate
  until the user approves baselines; page specs describe screenshot
  cells as acceptance evidence. Side taken: geometry and error
  assertions gate; screenshots are artifacts for the user verdict;
  no baseline is created by this spec. Audit seat 97 confirms no
  applier wires a diff gate early.
- C14. **Patterns and search page ownership.** No dedicated search
  page spec or patterns index spec exists yet in the design folder;
  sections 5.5 and 5.6 design their responsive geometry against the
  shell route contract and the results pattern. Side taken: this
  geometry binds those seats when they write, or they supersede it
  with measured arithmetic against C. Seat 97 reconciles when the
  sibling specs land.

## 18. Applier checklist

1. Establish `bz-shell` on `main`; re-establish it on every stage
   frame; named container queries only, allowlist thresholds only.
2. Implement shell bands V1 to V5 and the header drop ladder exactly
   as tabled; measure Bangla labels before shipping band edges.
3. Key every page layout to C bands; delete viewport-keyed page
   rules inherited from sibling specs per section 17.
4. Grid floors in rem with `min(100%, ...)`; `min-inline-size: 0`
   on text children; no root overflow mask.
5. Sticky budget and short-viewport unstick; publish measured
   header and toolbar heights into scroll padding.
6. Scroll regions only from the section 10 inventory, each labelled,
   focusable, affordanced only while scrollable.
7. Safe-area composition on all fixed and sticky chrome; symmetric
   inline rule; `viewport-fit=cover` in the shell document.
8. Print block per section 11 in the shell stylesheet; page break
   rules in page modules.
9. Screenshot cells and manifest per section 15; contact sheet for
   the user verdict; nothing committed.
10. Acceptance R1 to R28 wired into validator and browser-check;
    manual passes recorded with the CI verdict, design verdict left
    to the user.
