# BazaarUI pattern: search / results page

Phase 2 design specification, seat 36 of 100. Design only; no product
code is changed by this document.

Grounding: `docs/redesign/research-integration.md` (discovery, search-bar,
category-rail, filter-panel and mobile filter UX, sort UX, pagination
versus infinite scroll, header/navigation, empty states, loading and
error states, sponsored and promo ethics, API and event grammar, Bangla
i18n, RTL, keyboard, screen-reader and privacy sections) and
`docs/redesign/design-integration.md` batches 1-2 (foundations and
icons). Layout measurements are from `spacing-layout.md`. Colour is
referenced by semantic token name only; canonical values live in
`colour-light.md` and `colour-dark-cvd.md` and nowhere else. Icons are
referenced by registry key only. Zero emoji anywhere in this pattern,
including demo data, labels and state markers.

## 0. Decisions this pattern ratifies

1. **One canonical results surface.** Search results, a category
   listing, a seller-shop listing and a curated collection are the same
   composition with different host-declared identity, default sort and
   available facets. There is no second "search page" layout and no
   separate "category page" layout to drift apart.
2. **A composition recipe, not a mega-component.** Phase 1 rejected a
   results-list container. The host composes existing components plus
   three new primitives Phase 1 already proposed: `bz-results-toolbar`,
   `bz-filter-chips` and `bz-load-more`. No `bz-results-page` element
   is created; the pattern is the documented host recipe plus the
   contracts below, demonstrated in the showcase Patterns section.
3. **URL-reproducible state.** Every state a shopper can reach by
   tapping, filtering, sorting or paging is encoded in the URL by the
   grammar in section 11, so a shared or reloaded link reproduces the
   same surface. Draft filter state and typed-but-unsubmitted search
   text are the only exceptions, and both are named as such.
4. **Controlled state, no data defaults.** The host owns query,
   category, facets, sort, page, counts and items. Components render
   what they are given, emit intents, and never fetch, rank, count or
   invent. Absent or invalid data renders the specified unavailable or
   empty state, never a demo value, never zero dressed as a fact.
5. **Sponsored is labelled or absent.** A sponsored placement without a
   sponsor name does not render. Sponsored items appear only inside
   relevance order or a labelled curated rail, never inside an explicit
   sort, and are disclosed per card and in the toolbar (section 8).
6. **Zero results is a recovery surface, not a dead end.** Section 9
   fixes the recovery ladder. Sponsored or unrelated products never
   fill a zero-results grid disguised as matches.
7. **Grid only in v1.** There is no grid/list view toggle on this
   surface. The list-row card variant stays reserved for cart and
   wishlist. A view toggle would add a second geometry, a second URL
   state and a second focus model for no measured shopper need; the
   `grid-view` and `list` icon keys exist in the registry but are not
   used here.
8. **Honesty law.** No invented prices, counts, deadlines, stock,
   ratings, delivery promises or relevance claims. Every number on the
   surface is host-supplied, exact or explicitly labelled approximate,
   and scoped (section 6.3).

## 1. Surface identity and variants

The host declares the surface kind; the composition does not sniff the
URL or guess from content.

| Kind | Identity source | Heading | Default sort | Category rail |
|---|---|---|---|---|
| `search` | submitted query | Results for the query, query quoted as host text | `relevance` | refinement links, All first |
| `category` | category id in path | Category name | host-declared, stated in toolbar | sibling categories, current marked |
| `seller` | seller id in path | Shop name | host-declared | shop categories, All first |
| `collection` | collection id in path | Collection name | `relevance` (curated order) | optional; omitted when the collection defines membership |

Rules:

- The default sort is surface-declared host data, never assumed by a
  component. An absent default renders the toolbar sort control in its
  unavailable state (section 7.3); it never silently selects the first
  option.
- `relevance` on a `collection` surface means the host's curated order.
  The toolbar label must say so with a host-supplied description; a
  curated order is never labelled as if it were computed relevance.
- A surface with no facets (small collection) omits the filter trigger,
  the sidebar and the chips row entirely. Empty regions are omitted,
  never rendered as disabled shells.
- Checkout, cart and account surfaces never reuse this pattern; they
  have their own spacing patterns (spacing-layout section 11).

## 2. Anatomy and DOM order

DOM order equals visual order equals reading order equals tab order.
Visual reordering across regions is banned.

```
skip link (host)
bz-market-header            sticky chrome, search retained (section 3)
main  (.bz-shell container)
  bz-breadcrumb-trail       44px row
  page heading block        h1 + result summary line
  corrected-query notice    only when host corrected the query
  category rail             chip rail below shell 1024 (section 4)
  layout row
    aside (shell >= 1024)   category list + bz-filter-panel inline
    results column (.bz-results container)
      bz-results-toolbar    count, filter trigger, sort (section 6)
      bz-filter-chips       applied state only (section 6.4)
      notice stack          stale, unknown facets, sponsored scope
      results region        grid, or empty, or error (sections 7-9)
      pagination / load-more (section 10)
      related rail          optional, labelled, never counted
bz-market-footer
bz-mobile-bottom-nav        fixed, below shell 1024 chrome rules
one polite live region      host-owned, outside the busy region
```

Region rules:

- Exactly one `h1` per surface: the heading block. The results region
  heading, when present for screen-reader structure, is an `h2` that
  may be visually hidden only when the `h1` plus summary already carry
  the same fact visually.
- The live region is rendered once by the host, is never inside a
  re-rendered subtree, and is the only polite announcer for result
  changes on this surface (section 13.4).
- The related rail, when present, sits after pagination, has its own
  `h2`, is capped with a view-all link, and its items are never
  included in the result count, facet counts or page maths.

## 3. Header and search entry

The header is `bz-market-header` per the header/navigation contract;
this pattern fixes only what the results surface depends on.

- Sticky heights are the published spacing values: mobile expanded
  109px compacting to 61px, tablet 65px, desktop sticky part 121px
  compacting to 65px. The shell publishes `--bz-header-h` and
  `--bz-header-h-compact`; nothing on this surface hardcodes a header
  height.
- Search stays primary and visible in every header state, including
  compact. Icon-only collapsed search is rejected. The search field
  shows the submitted query as its controlled value on a `search`
  surface, so the shopper can edit rather than retype.
- Field geometry: `--bz-control-h` (48px) min-block-size, pill radius
  (`--bz-radius-pill`), input text at the `input` type role (1rem
  floor), leading icon key `search` at 20px, clear action icon key
  `close` in a 44px target when a value is present. Camera and mic
  ghost actions, when the host offers them, are 44px targets with icon
  keys `camera` and `mic` and template names; they are omitted, not
  disabled, when the host has no such capability.
- Suggestions follow the search-bar contract: grouped recent, trending
  and live groups, full APG combobox behaviour, Bangla and Banglish
  folding performed by the host provider. The component never rewrites
  the typed query; folding affects matching, not the displayed text.
  Recent and trending groups render only from host data; an absent
  group is omitted, never filled with invented terms.
- Submitting a search, or selecting a suggestion, is a navigation: the
  host pushes one history entry with the new `q` (section 11) and
  resets category, facets, sort and page unless the suggestion itself
  carries a category, in which case that category is set and stated in
  the summary line. Typing alone never touches the URL.
- Two-stage Escape in the search field: first closes the suggestion
  popup, second clears the typed text back to the submitted query.
  Clearing typed text never navigates and never clears applied
  filters.
- The location chip appears only when a zone is set or pricing depends
  on it, per the header contract. A zone change that reprices results
  is announced once and marks the grid stale until fresh data lands
  (section 7.4); prices never change silently under the shopper.

## 4. Category rail

One rail, two presentations, one semantics: category destinations.

- **Below shell container 1024:** a horizontal chip rail under the
  heading block. Chips are links (real anchors with allowlisted
  hrefs encoding the full target state), 44px min-block-size hit area,
  pill radius, gap `--bz-space-4` (8px), `scroll-padding-inline`
  `--bz-space-6` (16px), edge fades 24px that never cover a focused
  chip. The next chip peeks at least 24px at a 360px viewport so
  scrollability is visible without text.
- **At shell container 1024 and up:** the same links render as a
  vertical list at the top of the sidebar (section 5), rows
  `--bz-control-h` (48px) min-block-size, gap `--bz-space-2` (4px).
  The horizontal rail is not also rendered; category navigation exists
  exactly once in the DOM at any width.
- `All` is first and means no category constraint. Exactly zero or one
  link carries `aria-current="true"`: the active category, or `All`
  when unconstrained. Re-activating the current category emits nothing
  and does not reload.
- Selected state is never colour-only: `--bz-primary` fill with
  `--bz-on-primary` text, weight 700, plus `aria-current`. Unselected:
  `--bz-surface` fill, 1px `--bz-border-strong` boundary, `--bz-text`.
  Per the design-integration ruling, selected category is ring plus
  label weight plus check where a check is used in facet contexts;
  the rail link uses fill plus weight plus `aria-current` and no check
  icon, because it is a destination, not a facet option. This split is
  flagged in section 16 for the audit seats.
- Optional leading icon per category from the delivered `cat-` keys at
  16px, decorative beside the visible label. `All` uses core key
  `categories`; there is no `cat-all` key. Unknown category icon keys
  fall back to the generic registry fallback and never break the link.
- Optional exact count after the label in `--bz-text-muted`, tabular,
  never compacted. Absent count omits the number; a count of zero
  renders the link disabled-with-reason only when the host asserts the
  category is empty for this query, and the reason is in the accessible
  name. Counts are host data; the rail never derives them from items.
- Activating a category preserves query, sort and facets that remain
  valid in the new category, resets page to 1, and drops
  category-dependent facets. Dropped facets are named in the summary
  notice (section 6.5), never silently discarded.
- A host that needs multi-select category faceting omits this rail and
  uses a `multi` facet group in the filter panel instead. Rail and
  category facet never co-exist; two controls for one state is a
  defect.
- Keyboard: rail links are navigation, so every link is a tab stop;
  no roving tabindex on the link variant. Arrow keys are not
  intercepted. This is the tile/link semantics from Phase 1; the
  roving chip-filter semantics belong to facet chips inside the filter
  panel, not to this rail.

## 5. Layout geometry

All measurements are spacing-layout values. Container queries own
component layout; viewport queries own page chrome only. Thresholds
are exactly the allowlist: 360 / 400 / 480 / 560 / 768 / 900 / 1024 /
1200, plus 168 for the compact card.

### 5.1 Shell

- Shell max-inline-size `--bz-shell-max` (1200px), or
  `--bz-shell-wide` (1440px) only when the filter sidebar is present.
  Gutter `--bz-gutter`: 16px below viewport 560, 20px at 560-767,
  24px at 768-1023, 32px at 1024-1439, 40px at 1440 and up, applied
  once by the shell with the symmetric safe-area rule.
- Main block padding: `--bz-space-6` (16px) block-start below shell
  768, `--bz-space-8` (24px) at 768 and up; block-end
  `--bz-space-9` (32px) mobile, `--bz-space-11` (48px) desktop, plus
  bottom-bar clearance from `--bz-sticky-bar-h` where a bar exists.
- Breadcrumb row min-block-size 44px, margin-block-end
  `--bz-space-4` (8px). Heading block margin-block-end
  `--bz-space-6` (16px) before the rail or layout row. Rail
  margin-block-end `--bz-space-6` (16px).
- No horizontal page scroll from a 280px container up, in English or
  Bangla, LTR or RTL, at 200 percent text zoom. Horizontal scroll
  exists only inside the rail and designated tables.

### 5.2 Sidebar and results column

- At shell container 1024 and up: layout template
  `256px minmax(0, 1fr)`, gap `--bz-space-8` (24px). The sidebar is
  sticky at `calc(var(--bz-header-h-compact) + 16px)`,
  max-block-size `calc(100dvh - var(--bz-header-h-compact) - 32px)`,
  own scroll, `overscroll-behavior: contain`.
- Sidebar content order: category list (section 4), then
  `bz-filter-panel` in inline presentation. Sidebar panel padding
  `--bz-space-8` (24px) at this width per the container-padding table;
  facet groups separated by `--bz-space-7` to `--bz-space-8`
  (20-24px); facet option rows 44px min-block-size, row gap
  `--bz-space-4` (8px).
- Below shell 1024 there is no sidebar and no squeezed column: the
  results column is full shell width and filters live in the sheet
  (section 6.2). Tablet (768-1023) uses the sheet or overlay panel,
  never a narrow sidebar.
- The results column establishes the `bz-results` container; the shell
  establishes `bz-shell`. Unnamed container queries are banned.

### 5.3 Product grid

Columns are a function of the `bz-results` container only:

| `bz-results` inline size | Columns | Gap |
|---|---|---|
| below 480 | 2 | `--bz-space-5` (12px) |
| 480-767 | 3 | `--bz-space-5` (12px) |
| 768-899 | 4 | `--bz-space-6` (16px) |
| 900-1199 | 5 | `--bz-space-6` (16px) |
| 1200 and up | 6 | `--bz-space-6` (16px); `--bz-space-8` (24px) at shell-wide |

- Never 1 column, never 7. Row gap equals column gap. Every grid child
  carries `min-inline-size: 0`.
- Cards are `bz-product-card` with fixed reserved rows so a row aligns
  across missing data; the compact card applies below 168px card
  inline size. Card geometry itself is owned by the cards spec; this
  pattern depends on the alignment property, not the row values.
- Sponsored or campaign slots inside the grid occupy a whole 1x1 cell
  or a full row (`grid-column: 1 / -1`) with reserved height, never a
  fractional cell. A full-row campaign slot is a `bz-campaign-slot`
  composition under promo ethics, not a product card, and is capped by
  the page campaign caps.
- The skeleton grid uses the identical template and gap; skeleton card
  geometry equals real card geometry box-for-box, so loading to loaded
  has zero layout shift.
- Batch size is 24 items (section 10). Appended batches continue the
  same grid; there is no visual seam, divider or "page 2" heading
  inside the grid.

## 6. Toolbar, filter entry and applied chips

### 6.1 Toolbar anatomy

`bz-results-toolbar` carries, in DOM order: result count and scope,
sponsored and stale notices (section 6.5), the mobile filter trigger,
and the sort control (slotted `bz-sort-select`, section 6.3). It owns
no facet state and no ranking logic.

- Height: min-block-size 64px (48px controls plus `--bz-space-4` 8px
  block padding each side), gap `--bz-space-4` (8px) between controls.
  Count text inline-start, sort inline-end. Below shell container 400
  the count stacks on its own 20px row above the control row; the
  current sort value is always visible, never hidden behind an icon.
- Below shell 1024 the toolbar is sticky at
  `inset-block-start: var(--bz-header-h-compact)`, solid
  `--bz-surface-raised` background, 1px `--bz-border` block-end edge,
  no backdrop blur, z below the header and above grid content. The
  filter trigger and sort split the row: filter button and sort select
  each `--bz-control-h` (48px), gap `--bz-space-4` (8px).
- At shell 1024 and up the toolbar is in flow at the top of the
  results column (the sidebar is the sticky element there), background
  transparent over `--bz-bg`, no border. The filter trigger is absent
  because the sidebar is visible; sort remains inline-end.
- Filter trigger: secondary button, icon key `filter` at 20px, label
  template with active count when filters are applied (for example the
  host template "Filters, {n} active"). The count is applied facets
  only, exact, and also carried in the accessible name. Zero applied
  filters shows the plain label with no badge and no zero.
- Sort is never duplicated inside the filter sheet. One sort control
  exists on the surface.

### 6.2 Filter presentations

`bz-filter-panel` is one facet engine with two presentations. The host
sets presentation explicitly from the shell container; the component
never sniffs viewport width.

- **Inline (shell 1024 and up):** immediate-apply. Each committed
  facet change emits exactly one `bz-filter-change`, pushes one
  history entry, resets page to 1 and refreshes results. Price custom
  bounds commit on explicit apply inside the group or on blur with
  valid values, never per keystroke.
- **Sheet (below shell 1024):** native dialog bottom sheet,
  draft-and-apply. Anatomy: drag-handle zone, sticky header 64px with
  active count and 44px close (icon key `close`), scrollable facet
  region, sticky footer with clear-all text button and 56px primary
  apply (`--bz-control-h-primary`). Sheet top corners
  `--bz-radius-sheet` (24px), block-end flush with safe-area padding,
  max-block-size `calc(100dvh - env(safe-area-inset-top) - 24px)`,
  height tracks the visual viewport so the apply bar and a focused
  price input stay above the keyboard. Drag-to-dismiss only from the
  handle or header, never from the scroll region. The sheet overlays
  and inerts the bottom nav.
- Opening the sheet deep-copies applied state into draft. Sheet edits
  mutate draft only; applied chips, the grid and the URL do not change
  until apply. Apply commits, emits exactly one `bz-filter-change`
  with value, previousValue and origin, pushes one history entry,
  closes the sheet and returns focus to the filter trigger.
- Every non-apply close (close button, Escape, backdrop, swipe,
  Android back) discards the draft without a confirmation dialog and
  emits `bz-filter-discard` carrying the discarded draft and the
  retained applied state, so the host may offer undo. Silent draft
  retention across opens is banned: reopening always starts from
  applied state.
- Clear-all inside the sheet clears the draft only and stays open.
  Clear-all exists on exactly three surfaces with distinct semantics:
  sheet footer (draft), chips-row end (applied, immediate), and the
  zero-results recovery (applied, immediate). Clear-all never resets
  sort, query or category.
- Presentation switch across the 1024 threshold with a dirty draft
  shows a pending-apply bar in the inline panel; it never silently
  drops or commits the draft. One facet DOM tree total, moved between
  inline container and dialog; duplicating facet markup is banned, and
  relocation preserves applied and draft state. Disconnect never
  resets state.
- Apply-button count: host-fed with pending and unavailable states and
  a sequence token; stale count responses are ignored. Pending shows a
  spinner and no number, never the previous count as current. Ready
  shows the exact lakh-grouped count in the label template, never
  compacted. Zero results stays enabled and applies into the
  zero-results recovery. Unavailable shows the plain label with no
  spinner theatre.
- Facet schema: generic, stable unlocalised ids, closed group kinds
  `multi`, `single`, `toggle`, `rating`, `price`. Absent or invalid
  schema renders the panel unavailable state, never invented
  categories. Host group order is authoritative and never re-sorted
  while open. Recommended group order: delivery and payment, price,
  brand, rating, category attributes, seller, discount (category
  itself is the rail, section 4).
- Facet counts: null omits the count; zero disables the value with a
  reason, except a selected zero stays deselectable. Counts are
  disjunctive (each group's counts computed against all other groups),
  which is the documented host contract. First six values shown with
  show-more; selected values are promoted into the visible set;
  search-within-facet above twelve values, with Bangla and Banglish
  folding by the host.
- Price group: host preset chips in integer poisha plus custom min and
  max inputs, one price selection at a time, no dual-thumb slider in
  v1. Inputs are 16px numeric text inputs (never `type=number`) with
  Bengali digit normalisation, ASCII emitted. Empty bound means open
  bound, never zero. Min greater than max is an inline error that
  blocks price apply with the draft intact. Bounds are distinct from
  selection. One price basis serves filter and sort (section 6.3).
- Rating group: minimum-rating language only. The hint states that the
  filter uses the raw average while rating sort uses the shrunk score
  (section 6.3), so the two numbers are never confused.

### 6.3 Sort

Sort is a closed vocabulary with host obligations, rendered by the
native select inside `bz-sort-select`. Canonical values: `relevance`,
`best-selling`, `price-asc`, `price-desc`, `rating`, `newest`.

- The host may offer a subset and localised labels; a canonical value
  is never attached to a different key. Custom values require a
  host-supplied description rendered as the select hint.
- Labels name the actual key: best-selling states metric and window,
  never "popular"; rating states its weighting; price labels carry
  their basis. The price basis is landed total only when the zone is
  known and every delivery charge is exact, otherwise item price for
  the whole set; bases never mix within a set, and coupons and EMI are
  excluded with the hint saying so.
- Rating sort key is the Bayesian-shrunk score over verified-delivered
  reviews only; raw average is banned as a sort key; no-rating items
  sort last, never as zero. Newest is first-published timestamp; edits
  and restocks never reset it; a paid bump is sponsored (section 8).
- Deterministic tie-breaks end in a stable id. Randomised order is
  banned outside labelled curated rails.
- Unavailable sorts are disabled options with the reason in the label
  or hint, visible, never hidden. An invalid sort value renders the
  control in error/unavailable state, never the first option.
  Precedence: URL value, then host value, then surface default.
- Sort change resets page to 1, scrolls to the results top (instant
  under reduced motion, never animated scroll-to-top), keeps focus on
  the select, pushes one history entry, and announces once. On fetch
  failure the select reverts to the previous value and the old order
  stays, with the error notice stating that (section 7.4).
- Select geometry: `--bz-control-h` (48px), `--bz-radius-md` (12px),
  1px `--bz-border-strong`, `--bz-surface` fill, leading icon key
  `sort` at 20px, trailing chevron icon key `chevron-down` at 16px,
  visible label naming the control (host template, for example "Sort
  by") plus the current value. Form text at the `input` role floor.

### 6.4 Applied filter chips

`bz-filter-chips` renders applied state only, directly below the
toolbar, above the grid.

- One removable chip per applied facet value, group-qualified label
  template ("{group}: {value}"), whole chip is one remove button with
  a 44px hit area, remove glyph icon key `close` at 12px inside the
  chip, decorative. Accessible name template: "Remove filter: {group}:
  {value}". No nested interactive elements.
- Row: gap `--bz-space-4` (8px). Below shell 900 a single scrolling
  row with edge fades and `scroll-padding-inline` 28px so a focused
  chip and its ring stay in the unfaded zone; no plus-N truncation,
  every applied filter reachable. At shell 900 and up the row may wrap.
  The clear-all text button (44px) sits after the last chip, inside
  the row, never sticky.
- Removal applies immediately, emits one `bz-filter-change` with origin
  `chip`, pushes one history entry, resets page to 1, and moves focus
  to the next chip, or the previous chip, or the filter trigger, or
  the results heading; never to body.
- Draft sheet edits never leak into this row. When no filters are
  applied the row is omitted entirely, including its spacing.
- Chip paint: `--bz-primary-soft` fill, `--bz-primary-text` label,
  1px `--bz-primary` boundary, pill radius, weight 600, `button-sm`
  type role. Selected/applied state is carried by label text and the
  remove glyph, never colour alone.

### 6.5 Count, scope and notices

- Toolbar count is exact and lakh-grouped (en-IN / bn-BD grouping,
  never en-BD), scope-labelled by template: the scope names what was
  counted (for example products matching the query and filters, in the
  active category). Approximate counts are labelled approximate in the
  same line and disable exact affordances (exact range text, exact
  apply count). A count the host does not know renders the unavailable
  template, never zero and never a guess.
- Singular and plural are whole templates chosen by plural rules, with
  named placeholders; no fragment concatenation.
- Notice stack order, each notice a single line block with icon plus
  words, gap `--bz-space-4` (8px), margin-block-end `--bz-space-6`
  (16px) before the grid:
  1. Corrected query: what was searched instead, with a link to search
     the original text exactly. The original query is never silently
     replaced.
  2. Unknown facet ids from a shared link: named in the summary, with
     a clear action. Unknown ids are surfaced, never silently dropped
     and never applied as invented facets.
  3. Dropped category-dependent facets after a category change: named.
  4. Stale results: results are from the previous state while fresh
     data loads or after a failure (section 7.4).
  5. Sponsored scope disclosure (section 8).
- Notices use `--bz-primary-soft` fill with `--bz-primary-text`
  heading and edge for info (info has no hue of its own), or
  `--bz-warning-tint` with `--bz-warning-text` edge and icon key
  `warning-triangle` for stale/unknown-facet warnings. Body text is
  `--bz-text`. Icon keys: `info` for info notices. A notice is never
  dismissible when it carries state the shopper needs to interpret the
  grid; dismissing a notice never changes results.

## 7. Results region states

The results region is one busy container. Its status region sits
outside it. Skeletons are aria-hidden. State changes patch in place;
the region is never wholesale re-rendered in a way that drops focus or
scroll.

### 7.1 Default (results present)

Grid of product cards per section 5.3. Each card: one stretched-link
action named by the product, wishlist toggle and add action as
separate 44px stops with product-context names, at most three tab
stops per card. Price is `--bz-text`, weight at most 700, tabular,
taka span anatomy from typography; unavailable price renders its
labelled state, never zero. Stock is exact or unknown, never vague
scarcity. One sale-coloured element per card maximum.

### 7.2 Loading (first load)

- Acknowledgement is immediate: the toolbar count enters its pending
  template and the region sets `aria-busy="true"`.
- Skeleton grid after 300-400ms if data has not landed, identical
  geometry to the real grid, one batch of skeleton cards (24, or the
  host-declared expected batch when smaller). Skeleton blocks are
  `--bz-surface-inset` on `--bz-surface`, decorative, aria-hidden.
- Specific status text by 1s, still-working text at 3s, long-wait with
  an escape action (retry or clear filters) at 8-10s, then timeout to
  the error state. Never an indefinite loader.
- The heading, breadcrumb, rail and toolbar render before results and
  do not wait for the grid; the shopper can change sort or open
  filters during load, which supersedes the in-flight request by
  sequence token.

### 7.3 Empty, disabled and unavailable pieces

- Zero results: section 9. Empty is a confirmed state; it is never
  used for loading, error or unknown data.
- Sort unavailable (no default declared, or host cannot sort): the
  select renders disabled with the reason as its hint text; the grid
  still renders in host order and the count line states the order is
  host-defined. Disabled is visible with a reason, never a missing
  control that leaves the shopper guessing.
- Facet value zero-count: disabled with reason (section 6.2), muted
  text plus dashed border plus reason in the name, never opacity
  alone.
- Pagination with invalid totals renders nothing (section 10); the
  grid and load-more state remain truthful without it.

### 7.4 Refresh, stale and error

- On any state change with results already on screen, the old grid
  stays visible, marked stale: `aria-busy="true"` on the region, stale
  notice in the stack, toolbar count in pending template, controls
  remain operable. The grid is never blanked to skeletons on refresh.
- On success, items patch by product id where identity survives;
  focus inside the grid is preserved by focus-key, else moved per the
  fallback chain (section 13.3). One announcement states the new count
  and scope.
- On failure, the old grid and old order stay, the stale notice
  becomes an error notice (icon key `error-cross`, `--bz-danger-tint`
  fill, `--bz-danger-text` edge and heading, `--bz-text` body) stating
  what failed, that the shown results are the previous ones, and a
  retry action. A failed sort reverts the select value. Toast never
  carries this error; it is persistent in the notice stack until
  resolved or superseded.
- Full-surface error (first load failed, nothing to show): error panel
  in place of the grid, `bz-empty-state` with reason `error` and the
  error overlay plus danger frame, copy stating the state is unknown
  (never "no results"), retry primary, clear-filters secondary when
  filters are applied. Heading level follows the outline (h2 under the
  page h1).

### 7.5 Hover, active, focus per control

Foundation specs own the paint; this pattern fixes which treatment
each control takes so appliers do not improvise per surface.

| Control | Hover (fine pointer only) | Active | Focus-visible |
|---|---|---|---|
| Category link | border to `--bz-border-strong`, label underline | instant paint step, no scale under reduced motion | double ring, external |
| Filter trigger | secondary-button hover | press paint; scale 0.97 full motion only | double ring, external |
| Sort select | border to `--bz-border-strong` | native select behaviour | border plus double ring |
| Applied chip | border darkens one step | instant paint | ring around the visual chip, scroll-padding keeps it unfaded |
| Facet option | border darkens one step | instant paint | inset ring inside panel/sheet scroll region |
| Product card | border to `--bz-border-strong`, title underline; no lift, no shadow, no media zoom in grid | wash darkens one step, no card scale | ring on the stretched link; wishlist rings its own disc only |
| Pagination link | border to `--bz-border-strong` | instant paint | double ring, external |
| Load-more button | secondary-button hover | press paint | double ring, external |
| Recovery actions | button-variant hover | press paint | double ring, external |

Focus ring is the seat-7 double construction: 2px inner band
(`--bz-focus-inner`) plus 3px outer band (`--bz-focus-ring`), 5px
footprint, instant, never transitioned, never marigold, never a
semantic colour. Inset construction inside clipped scroll regions
(sheet facet region, chip row, rail) with the 7px glyph clearance
budget. Sticky chrome never obscures a focused element:
`--bz-scroll-pad-top` and `--bz-scroll-pad-bottom` from spacing
section 6.4 apply, extended by the sticky toolbar height below shell
1024.

## 8. Sponsored labelling

- Sponsored items appear only in `relevance` order or a labelled
  curated rail. Changing to any explicit sort removes sponsored
  insertions from the grid; an item that also matches organically
  remains once, in its sorted position, still labelled if its
  placement is paid. Paid position is never smuggled into price,
  rating, newest or best-selling order.
- Per-card label: sponsored chip, first element in the card body,
  before the title in visual and reading order. Copy template
  "Sponsored" plus sponsor name visible where space allows
  ("Sponsored, {sponsor}") and always in the accessible name before
  the product name ("Sponsored by {sponsor}"). Sponsor name is required
  host data; without it the placement does not render at all. The chip
  is never on media, never dismissible at card level, never removable
  by slot content, and counts toward the card chip cap, evicting the
  new chip first.
- Chip geometry and paint: S label chip, pill radius, min-block-size
  24px, inline padding `--bz-space-4` (8px), `badge` type role at
  weight 600, no icon, `--bz-surface-muted` fill, `--bz-text` label,
  1px `--bz-border-strong` boundary. Deliberately the quietest chip on
  the card: findable, never attractive. Never sale, primary or
  marigold coloured; never mimics a marketplace hero. The dedicated
  sponsored token pair proposed in badges-chips is not in the canonical
  colour tables, so this pattern uses the neutral pair above; see
  section 16.
- Toolbar disclosure: when the current batch contains sponsored
  items, the notice stack carries one disclosure line naming the count
  in this batch and the scope (for example the host template
  "Includes {n} sponsored results in relevance order"). When the host
  cannot state the count, the line states presence without a number.
  No disclosure line renders when no sponsored items are present, and
  the line is never a substitute for per-card labels.
- Counting: the toolbar result count counts matching products.
  A sponsored insertion that is not an organic match is not counted in
  the result count, facet counts or page totals, and the disclosure
  line says the sponsored items are additional. A sponsored item that
  is also an organic match is counted once and deduplicated by product
  id; it never appears twice in one batch.
- Density cap for pattern compliance: at most 4 sponsored insertions
  per batch of 24, at most 1 per grid row at the current column count.
  A host may set a lower cap; a higher cap is outside this pattern.
  No sponsored insertion in the zero-results, error or loading states,
  and none inside the filter sheet.
- A full-row campaign slot in the grid is a campaign, not a sponsored
  product: it follows promo ethics (sponsor name before heading,
  dismissible, page caps of one hero plus one slim plus one countdown,
  disclosure row in the same visual block). Campaign dismissal never
  dismisses product sponsored labels, and vice versa.
- Personalised ranking, when the host applies it, carries a closed
  reason vocabulary and a plain adjacent sentence in the notice stack;
  bare "for you" copy is banned. Personalised price is never above
  public price. Sponsored and personalised are separate disclosures;
  one never launders the other.

## 9. Zero-results recovery

Zero results is confirmed emptiness for the exact applied state. The
grid is replaced by one recovery panel; toolbar, rail, chips and
sidebar remain, so the shopper can see and undo the state that
produced zero.

### 9.1 Panel anatomy

- Panel: max-inline-size `--bz-shell-reading` (720px), centred in the
  results column, padding `--bz-space-10` (40px) block and
  `--bz-space-6` (16px) inline below shell 768, `--bz-space-11` (48px)
  block at 768 and up. Radius `--bz-radius-xl` (20px), 1px
  `--bz-border`, `--bz-surface` fill, shadow none.
- Scene: `bz-empty-state` kind `search` with the `empty-search` scene
  when a query is part of the applied state; kind `filter` with the
  `empty-filter` scene when filters alone produced zero on a category
  or collection surface. Reason `no-match` in both cases. Scene size
  `md` (120px) below shell 768, `lg` (168px) at 768 and up. The scene
  is decorative, aria-hidden, never focusable; the heading carries the
  meaning. The search scene never flips in RTL.
- Copy is the four-slot formula: state heading naming the exact state
  (query and/or applied filters, from whole templates), one-sentence
  cause, verb-object primary action, escape-hatch secondary action.
  Heading type role `h2` (20px), `display-sm` at wide containers;
  body `body` role in `--bz-text-muted`; actions `button` role.
  Action row: primary 48px, secondary 48px, gap `--bz-space-4` (8px),
  stacked full-width below shell 400.
- The panel is announced once via the polite live region when zero
  results from a shopper action (filter applied, chip removed, search
  submitted). A zero-results first load does not announce; the heading
  is in the reading order.

### 9.2 Recovery ladder

In order; each rung renders only from host data, and the first
available rung is the primary action:

1. **Undo the last change**, when the host can restore the previous
   applied state (for example the state before the last filter apply).
   Label names what is restored.
2. **Loosen one constraint:** host-computed relaxations, each with its
   exact resulting count (for example removing one named facet value,
   or widening the price bound). At most three, ordered by resulting
   count descending, each a 44px action. A relaxation without a known
   count is not offered with a number; it may be offered unnumbered
   only as clear-all (rung 3).
3. **Clear all filters** (applied semantics, immediate), when filters
   are applied. Keeps query, category and sort.
4. **Broaden the category** to the parent category or `All`, when a
   category constraint is active, labelled with the target category
   name.
5. **Correct the query:** host spelling or folding suggestion as a
   link ("Search for {suggestion} instead"), plus the exact-text
   search when a correction was already applied. Suggestions are host
   data; the pattern invents no terms.
6. **Nearest alternatives:** host-supplied related searches or
   categories as links, under their own heading, labelled as
   alternatives, never as results.
7. **Escape hatch:** browse the parent category or home, always
   present as the secondary action. Never a sign-in wall where a guest
   path exists.

Below the panel, the host may render a related product rail under its
own heading stating these are not matches for the applied state. The
rail is capped with view-all, its items carry normal card labelling
(including sponsored labels where paid), and it is never counted in
the zero count. If the host has no honest related items, nothing
renders; the panel alone is complete.

### 9.3 What zero results must never do

- Never show sponsored or unrelated products inside the results grid,
  and never relabel the count to include them.
- Never auto-relax filters, auto-correct the query or auto-broaden the
  category without the shopper choosing it; the applied state in the
  URL and chips always matches what produced the screen.
- Never render zero as an error, and never render an error or unknown
  state as zero (section 7.4).
- Never offer a notify-me or waitlist promise unless the host can
  honour it with stated terms; saving a search is a host feature with
  its own consent copy, not a pattern default.

## 10. Pagination and load-more

Infinite scroll is banned on this surface. Pagination is the canonical
state model; load-more is the mobile presentation over the same paged
state.

- Batch size 24. The hybrid URL stays paginated (section 11); every
  page is crawlable and directly linkable even under mobile load-more.
- **Desktop (shell 900 and up):** `bz-pagination-bar` below the grid,
  real anchors from an allowlisted href template, fixed slots (7
  desktop, 5 compact), ellipsis non-interactive, targets at least
  44px, prev/next labelled buttons min-inline-size 72px, gap
  `--bz-space-2` (4px), current page ring plus weight plus
  `aria-current="page"`, range text only with real totals. Invalid
  totals render nothing. An out-of-range page is never silently
  clamped: it renders the zero-results recovery for that page with a
  link to page 1, or the host's not-found surface, host-declared.
- **Mobile (below shell 900):** `bz-load-more` button, 48px,
  full-width below shell 480, pill radius, label template with the
  remaining count only when the total is exact ("Show more, {n}
  remaining"); otherwise the plain label. The pagination bar is
  present from the first batch as well (compact slots), so the footer
  is reachable and page state is visible after every batch. Nothing
  auto-loads near the footer; there is no IntersectionObserver fetch
  inside the component.
- Load-more states are host-driven: idle, loading (label preserved,
  spinner arc icon, duplicate activation locked without dropping
  focus, loaded items stay), end (button replaced by status text plus
  actions such as back-to-top link or clear filters), error (loaded
  items kept, inline error with retry; the button returns to idle
  after the error is stated). A determinate progress bar appears only
  with a real total.
- Appending uses replaceState with the anchor item id (section 11);
  activating a pagination anchor pushes. Back and scroll restoration
  follow the host recipe: batch cache keyed by results URL plus filter
  hash, scroll restored to the anchor item, focus restored by
  focus-key. Dedupe appended items by product id; cursor pagination is
  the recommended host implementation.
- Caps on appended DOM: after four appended batches (96 items) the
  load-more button is replaced by pagination continuation to the next
  page, so DOM size stays bounded on low-end devices. Virtualisation
  is rejected. Prefetch on intent or idle only, never on save-data or
  slow networks.
- Count honesty: exact counts only when the backend is exact.
  Approximate totals label the count approximate, remove exact range
  text and remaining counts, and keep pagination slots only where page
  existence is known.

## 11. URL state grammar

The host owns the router and history. Components own pure helpers that
serialise and parse their slice. The grammar below is the pattern
contract; parameter names are stable and unlocalised.

### 11.1 Parameters

Path carries surface identity (host routing, for example a search path,
a category path with category id, a seller path). Query parameters:

| Parameter | Value | Omitted when |
|---|---|---|
| `q` | submitted query text, percent-encoded UTF-8 | no query (category/collection surface) |
| `cat` | category id (stable, unlocalised) | `All`, or category already in path |
| `f` | facet state, grammar in 11.2 | no facets applied |
| `sort` | canonical sort value | equals the surface default |
| `page` | integer page, 1-based | page 1 |
| `anchor` | product id for load-more restore | not restoring an appended position |

- Defaults are always omitted, so the canonical URL for the default
  state is the bare path. Two URLs that mean the same state must
  canonicalise to one string: parameters in the table order above,
  facet groups and values sorted by id inside `f`.
- `q` preserves the shopper's submitted text exactly (trimmed of
  leading/trailing whitespace, internal whitespace collapsed). Folding
  for matching never rewrites `q`. A corrected query keeps the original
  in `q` and carries the correction in host state surfaced by the
  notice, or navigates to the corrected `q` only on shopper choice.
- Privacy bans: phone, name, address, OTP, coupon code, email, payment
  references, order-id-plus-phone, coordinates, cart or wishlist
  contents and consent tokens never appear in query or fragment.
  `q` is permitted as a host choice with the documented warning that
  shared links share the query. No tracking parameters are added by
  the library, ever.

### 11.2 Facet grammar

`f` is a semicolon-separated list of `groupId:valueId,valueId` entries.

- Group and value ids are stable, unlocalised, URL-safe host ids.
  Labels never appear in the URL.
- `multi` groups list every applied value; `single`, `toggle` and
  `rating` groups list exactly one value; `price` lists
  `minPoisha-maxPoisha` with either side empty for an open bound
  (for example `price:-500000` for up to 5,000 taka, integer poisha,
  never floats, never taka decimals in the URL).
- Unknown group or value ids in a shared link are surfaced in the
  notice stack (section 6.5), are not applied, and are preserved in
  the URL until the shopper changes that group or clears the notice,
  so copying the link does not silently change its meaning. Malformed
  `f` (unparseable) applies no facets and surfaces the same notice;
  it never throws and never invents facets.
- Draft sheet state never touches the URL.

### 11.3 History behaviour

| Action | History | Page reset | Focus |
|---|---|---|---|
| Search submit / suggestion select | push | yes | results heading or stays in field, host-declared once |
| Category link | push (anchor navigation) | yes | heading on full navigation; preserved on in-place routing |
| Inline facet commit | push, one entry | yes | stays on the facet control |
| Sheet apply | push, one entry | yes | returns to filter trigger |
| Sheet open | push state, no query change | no | sheet heading |
| Sheet discard / back | pop the sheet state | no | returns to filter trigger |
| Chip removal | push, one entry | yes | next/previous chip or trigger |
| Clear-all (chips or recovery) | push, one entry | yes | results heading |
| Sort change | push, one entry | yes | stays on select |
| Pagination anchor | push | n/a | results heading |
| Load-more append | replace, with `anchor` | no | stays on load-more button |
| Typing in search or price inputs | none | no | n/a |
| popstate | patch silently, no change emission | from URL | restored by focus-key, else heading |

- No-op suppression: an action that does not change applied state
  (re-tapping current category, applying an unchanged draft, removing
  an absent chip) pushes nothing and emits nothing.
- Rapid inline facet changes each push; the host must not coalesce
  history entries in a way that makes Back skip a state the shopper
  saw. Count and result fetches may be debounced; history may not.

## 12. API contracts

Grammar per Phase 1: closed attribute types, one copied parser per
type, boolean presence-only, selection always `value`, identity always
entity id echoed in events, state attributes `disabled` / `loading` /
`error`, `kind` for kind enums, every attribute has a camelCase
property, pre-upgrade property capture, controlled state, named slots
only, private internals. Events are `bz-entity-verb`, literal names,
`bubbles` and `composed`, identity first and unlocalised in every
payload, change events carry `value` and `previousValue`, no-op
suppression everywhere, cancelable only where the host may veto.

### 12.1 Composition components

| Component | Key attributes / properties | Events (detail) | Notes |
|---|---|---|---|
| `bz-market-header` | host identity, counts, location state | header contract events | Search slotted or composed; counts absent means unknown |
| `bz-search-bar` | `value`, `suggestions` property, `loading`, label templates | `bz-search` ({ value }), `bz-suggestion-select` ({ id, value, categoryId? }), `bz-search-input` ({ value }) | Query is sensitive transient: emitted at intent, never reflected to an attribute by the component, per-keystroke detail marked do-not-log |
| `bz-breadcrumb-trail` | `items` property | none (anchors) | Current crumb priority, middle collapse |
| `bz-category-rail` | `items` property ({ id, label, href, iconKey?, count? }), `value` | `bz-category-select` ({ id, previousValue }) only in in-place routing mode | Anchor mode emits nothing; navigation is the contract |
| `bz-results-toolbar` | `count`, `count-state` (`exact`/`approximate`/`pending`/`unavailable`), `active-filter-count`, `sponsored-count`, `stale`, `filter-trigger` presence, templates | `bz-filter-open` ({ origin }), cancelable | Sort is slotted `bz-sort-select`; toolbar never re-emits sort changes |
| `bz-sort-select` | `value`, `options` property ({ value, label, disabled?, reason? }), `label`, `hint`, `disabled`, `loading`, `error` | `bz-sort-change` ({ value, previousValue }) | Invalid value renders error state, never first option |
| `bz-filter-panel` | `facets` property (schema), `value` (applied), `presentation` (`inline`/`sheet`), `count`, `count-state`, templates | `bz-filter-change` ({ value, previousValue, origin }), `bz-filter-discard` ({ draft, value }) | Origin closed set: `inline`, `sheet-apply`, `chip`, `clear-all`, `recovery` |
| `bz-filter-chips` | `value` (applied), facet label map property, templates | `bz-filter-change` ({ value, previousValue, origin: `chip` or `clear-all` }) | Renders applied state only |
| `bz-product-card` | product identity and display data per card contract, `sponsored` plus `sponsor-name` | card contract events (`bz-add-to-cart`, `bz-wishlist-toggle`, product link is an anchor) | Sponsored without sponsor name suppresses the placement |
| `bz-empty-state` | `kind` (`search`/`filter`), `reason` (`no-match`/`error`), `size` (`md`/`lg`), `heading-level`, copy templates | `bz-empty-cta` ({ actionId }) | No icon attribute; kind drives the scene |
| `bz-pagination-bar` | `page`, `total-pages`, `href-template`, range templates | `bz-page-change` ({ page, previousValue }) in controlled mode | Anchor mode is navigation; controlled activation never mutates page |
| `bz-load-more` | `state` (`idle`/`loading`/`end`/`error`), `remaining-count`, templates | `bz-load-more-activate` ({ }) | No fetch, no observer inside |
| `bz-campaign-slot` | campaign claim data per promo ethics | promo contract events | Full-row grid slot only |

### 12.2 Host state object

The showcase recipe and host documentation use one state shape; field
names are documentation, not a component API:

- `kind`, `query`, `categoryId`, `facets` (applied map by group id),
  `sort`, `page`, `items` (ordered, with per-item `sponsored` and
  `sponsorName` where paid), `totalCount` with `countState`,
  `facetCounts`, `sponsoredCount`, `status`
  (`loading`/`ready`/`stale`/`error`/`zero`), `correction`,
  `unknownFacetIds`, `relaxations` for zero results.
- Absent fields mean unknown or not applicable, never defaults. An
  empty `items` array with `status: ready` is confirmed zero; absent
  `items` with `status: loading` is not zero. The distinction is
  load-bearing and tested.
- Money in state and payloads is integer poisha plus currency; legacy
  float taka is deprecated per Phase 1 and never appears in new
  contracts on this surface.

### 12.3 Strings

Every user-facing string is a whole template with named placeholders,
overridable per locale: heading, summary, count scope, sponsored
disclosure, chip labels, sort labels and hints, apply label, zero
copy, error copy, announcements. No literals outside defaults tables,
no fragment concatenation. Built-in defaults are English; Bangla
defaults ship only as reviewed Bengali script, never Banglish or
machine-guessed text. Host content (query, product names, sponsor
names) is escaped data, bidi-isolated where it sits inside a sentence.

## 13. Accessibility

### 13.1 Landmarks and headings

Skip link first, targeting the results heading. Header, nav (category
rail labelled by template, unique on the page), main, complementary
sidebar labelled by template, contentinfo. Labelled sections do not
become regions unless the host opts into landmark status. Heading
levels follow the outline; visual role is independent of level.

### 13.2 Roles and names

- Native element first: anchors for navigation and pagination, buttons
  for actions, native select for sort, native checkbox/radio/switch
  inside facets, native dialog for the sheet. ARIA fills gaps only;
  `aria-owns` is banned; activedescendant exists only in the search
  combobox with input and options in one root.
- Toolbar is a labelled group, not a `toolbar` role with roving
  tabindex: it contains three unrelated controls, each its own tab
  stop. Calling it a toolbar in copy does not make it the ARIA role.
- Grid is a list of cards (list semantics preserved under grid layout
  via list markup or roles); each card's stretched link is named by
  the product, with sponsored prefix where paid. Wishlist and add
  actions carry product-context names. Decorative icons and scenes are
  aria-hidden and focusable false; meaning is always paired with text.
- Count, scope, sponsored disclosure and stale state are real text in
  reading order, not aria-label overrides. Accessible names preserve
  label-in-name for voice control.
- Price and rating names use the spelled-out templates; visual glyphs
  are aria-hidden so nothing is announced twice.

### 13.3 Keyboard and focus

- Tab order equals DOM order. No positive tabindex. Tab-stop budget:
  skip link, header stops per header contract, breadcrumb links,
  category links, toolbar controls, applied chips, then per card at
  most three stops, pagination anchors, load-more. The sidebar facet
  controls sit in DOM order before the results column at desktop,
  matching visual order.
- Facet groups: native checkbox/radio keyboard behaviour; where
  button-radio is required for disabled-with-reason focusability, the
  full APG pattern with arrows and manual commit where selection
  triggers network. Disabled facet values are focusable-with-reason
  via `aria-disabled` inside roving groups, or non-focusable with the
  reason in adjacent text for native controls; the choice is per group
  kind and consistent within a group. (Badges-chips and the keyboard
  section differ here; see section 16.)
- Sheet: focus trap including slotted content, initial focus on the
  sheet heading, Escape closes exactly one layer via the overlay
  stack, focus returns to the filter trigger with results-heading
  fallback, never body. Background inert while open.
- Focus is never lost to body by the library's own doing. Every patch,
  removal, disable and close has a named destination: chip removal
  (section 6.4), sheet close (trigger), card removal (next card's
  link, else previous, else results heading), load-more end state
  (status text is not focusable; focus moves to the first end-state
  action), error retry success (results heading).
- Programmatic focus to headings uses the seat-7 mechanism and shows
  the ring only where the focus-visible decision table requires it;
  headings never carry `tabindex="0"` in normal tab order.

### 13.4 Announcements

One polite live region, host-owned, outside the busy container. One
announcement per shopper action, page-wide: if the toolbar count text
already changed in reading order, the announcement is the short form
(count and scope), not a duplicate paragraph. Announced: new count
after filter/sort/search/category change, zero results from an action,
stale-to-fresh resolution only when the count changed, load-more
appended count, chip removal result. Not announced: typing,
suggestion list changes beyond the combobox contract, badge count
changes, sponsored presence (it is persistent text), first-load zero.
Assertive region is reserved for blocking errors; results errors are
persistent notices plus one polite announcement, never assertive
unless the shopper's action is blocked with no visible path.

## 14. Bangla, RTL, dark, forced-colors, reduced motion

### 14.1 Bangla

- Locale resolution: attribute, ancestor `lang`, document `lang`,
  English. Resolved locale sets `lang` on component root containers.
  Language and numerals are decoupled: Bengali digits for prose counts
  and dates by default, Latin digits for price, OTP, phone and ids,
  per the typography ratification. Result counts are prose counts and
  follow the host numeral setting; facet counts and pagination numerals
  are tabular and follow the same setting consistently on the surface.
- Bangla line-height column from typography applies to every role on
  this surface; reserved boxes (heading, toolbar, chips, card rows,
  sheet header/footer) are sized for Bangla first, so toggling
  language shifts nothing. Controls use min-block-size, never fixed
  height, so Bangla labels grow the control instead of clipping.
- Letter-spacing is 0 and uppercase transforms are off for Bangla and
  Arabic script. Tracking applies to Latin uppercase labels only.
- Truncation is grapheme-safe; chip labels clamp to one line with the
  full text in the accessible name and `title`; card titles clamp to
  two lines; prices never truncate. Long Bangla category and facet
  labels wrap or ellipsis per the spacing truncation table, never
  `overflow-wrap: anywhere` in prose.
- Query handling: Bangla, Banglish and English queries are all valid
  input. Folding and transliteration matching are host provider
  duties; the surface displays the submitted text verbatim and never
  presents a folded form as what the shopper typed.

### 14.2 RTL

- Logical properties everywhere; the layout mirrors by construction:
  sidebar moves to the inline-start side, toolbar count/sort swap
  sides, chip row and rail scroll direction follow inline direction,
  pagination prev/next swap visually while labels keep meaning.
- Icon flip registry: `chevron-left` and `chevron-right` flip;
  `search`, `filter`, `sort`, `close`, `check`, `info`,
  `warning-triangle`, `error-cross`, `categories` and the
  `empty-search` / `empty-filter` scenes never flip. The search handle
  stays bottom-right in both directions.
- Horizontal arrow keys follow logical direction in rails, chips and
  roving facet groups; vertical arrows never flip; Home and End are
  logical. Direction is read per keydown, never cached.
- Bidi isolation for every amount, percent, range, count inside a
  sentence, and user-generated name (query, product, sponsor, seller).
  Price ranges and facet price labels keep their numeric order in RTL.

### 14.3 Dark mode

- Token values come from `colour-dark-cvd.md`; components carry the
  alias block with light literals and dark override, precedence theme
  attribute, then host tokens, then OS preference. Elevation is by
  lightness ladder: page `--bz-bg`, cards `--bz-surface`, sticky
  toolbar and header `--bz-surface-raised`, sheet
  `--bz-surface-overlay` over `--bz-scrim`.
- The sticky toolbar in dark mode is solid raised surface with a
  `--bz-border` edge; no translucency, no backdrop blur in either
  theme. Sponsored chip, notices and chips use the same token names as
  light; no dark-only token names are introduced by this pattern.
- Selected, sponsored, stale and error states keep their non-colour
  cues in dark mode (weight, label, icon shape, position), per the
  redundant-encoding law. Category tints are decorative only.

### 14.4 Forced-colors

Every component on the surface ships a forced-colors block using the
closed system-colour vocabulary. Pattern-level mapping:

| Region | Forced-colors treatment |
|---|---|
| Header / sticky toolbar | `Canvas` bar, 1px `ButtonBorder` edge, shadow removed |
| Category rail | Tiles/chips `Canvas` with `ButtonBorder`; active `Highlight`/`HighlightText` plus bold; edge fades removed |
| Sidebar / sheet | `Canvas` panel with overlay border rule; facet checked fill `Highlight` with `HighlightText` check; price inputs field rule |
| Toolbar controls | Buttons `ButtonFace`/`ButtonText`/`ButtonBorder`; sort native select field rule, chevron `CanvasText` |
| Applied chips | `Highlight`/`HighlightText` with remove glyph `HighlightText` |
| Notices | `Canvas` with 2px `CanvasText` border; icon shape plus kind word carry severity |
| Product card | `Canvas`, 1px `ButtonBorder`; sponsored chip bordered `CanvasText` with its text; sale badge per badge rule; stars readable per data-graphics rule |
| Empty / error panel | Scene strokes `CanvasText`, dashed/solid distinction preserved; heading and body `CanvasText`; actions button rules |
| Pagination / load-more | Page buttons button rule; current page `Highlight`/`HighlightText` bold; disabled `GrayText` |
| Skeleton | Flat `GrayText` blocks at reduced opacity via default adjustment; geometry identical |

`forced-color-adjust: none` is banned on this surface except the
closed allowlist (colour swatch discs in a colour facet, product art
with border and name). Focus is a `Highlight` outline; focus is never
shadow-only. Selected state is `Highlight` plus check or weight, never
fill alone.

### 14.5 Reduced motion and low-end devices

- Duration tokens collapse to 0ms under either reduce trigger (OS
  media query or host `motion="reduce"`; there is no `full` value).
  Spatial patterns are replaced, not sped up: sheet appears instantly
  with identical geometry, focus and inertness; rail programmatic
  scroll is instant; chip removal reflows in one frame; sort-change
  scroll to results top is instant in both modes.
- Skeleton shimmer and spinner rotation are the only infinite
  animations; under reduce, skeleton is static flat blocks and the
  spinner is a static arc plus status text. Both pause offscreen and
  on hidden document. One shimmer phase group per viewport.
- Hover transforms are absent entirely under reduce; press scale is
  removed while paint feedback remains instant. Card hover never lifts
  in any mode on this surface (section 7.5). No FLIP reordering when
  sort or filters change: items patch or swap instantly. No stagger
  delays. Route changes are instant swaps.
- Low-end degradation removes cost, never access: same prices, stock
  truth, counts and sponsored labels at every level. Loss order:
  prefetch, animation, image resolution, above-fold image count,
  illustration detail, background refresh. Exactly one
  fetchpriority-high image per page; below-fold card media lazy with
  reserved 1:1 boxes. Data-saver states never replace a requested
  photo with illustration silently.

## 15. Acceptance checks for appliers

Measurable; each check names its method. Static validator, browser
matrix (mobile and desktop, light, dark, Bangla, RTL, forced-colors,
reduced-motion, small-mobile, system-dark) and fixture assertions per
Phase 1 verification plan. Zero console errors, zero network beyond
same-origin files, zero emoji in source and rendered scans.

Layout and geometry:

- RP-01. At `bz-results` widths 328, 480, 768, 900 and 1200 the grid
  renders 2, 3, 4, 5 and 6 columns respectively, gaps 12/12/16/16/16px,
  measured from rendered boxes.
- RP-02. At shell widths 1023 and 1024 the sidebar is absent, then
  present at exactly 256px with 24px gap; the filter trigger is
  present, then absent; category navigation exists exactly once in the
  DOM at both widths.
- RP-03. No horizontal page overflow at container widths 280, 320,
  360, 390, 768, 1024 and 1440, in English and Bangla, LTR and RTL, at
  100 and 200 percent text zoom.
- RP-04. Every interactive target on the surface measures at least
  44px block size; toolbar controls 48px; sheet apply 56px; form text
  at least 16px computed.
- RP-05. Skeleton-to-loaded swap shifts no card box by more than 0px
  (identical grid template and card geometry), verified by box
  comparison before and after data lands.
- RP-06. Focused elements are never under sticky header, sticky
  toolbar or bottom bar, verified by keyboard traversal with bounding
  box intersection checks at mobile and desktop widths.

State and honesty:

- RP-07. Fixtures with absent count, absent facets, invalid sort,
  invalid pagination totals and sponsored item without sponsor name
  render respectively: unavailable count template, no filter regions,
  sort error state, no pagination, and no sponsored placement. None
  renders zero, a default option or demo data.
- RP-08. Zero-results fixture renders the recovery panel with
  `empty-search` scene (query present) and `empty-filter` scene
  (filters only), reason `no-match`, no product cards in the grid, no
  sponsored items, and the ladder rungs in section 9.2 order for the
  data supplied.
- RP-09. Error fixture (first load) renders reason `error` copy that
  does not claim emptiness, with retry; refresh-failure fixture keeps
  the previous grid, shows the error notice, and reverts a failed sort
  value.
- RP-10. Sponsored fixtures: sponsored items present in relevance with
  per-card chip before title in DOM order and toolbar disclosure;
  switching to `price-asc` removes sponsored insertions; count excludes
  non-organic sponsored items; cap of 4 per 24 and 1 per row holds.
- RP-11. Approximate-count fixture labels the count approximate and
  removes exact range text and remaining-count labels.

Interaction and URL:

- RP-12. URL round-trip: for a matrix of states (query, category,
  facets including price open bounds, sort, page), serialise then
  parse returns the identical applied state, defaults omitted,
  canonical parameter order, and the rendered surface matches.
- RP-13. Unknown facet id in URL surfaces the notice, applies no
  invented facet, and preserves the id in the URL until that group
  changes. Malformed `f` applies nothing and does not throw.
- RP-14. History: sheet open pushes state, Android back discards draft
  with `bz-filter-discard` emitted once; apply pushes exactly one
  entry and emits exactly one `bz-filter-change`; unchanged apply
  pushes and emits nothing; chip removal pushes once; load-more
  replaces with anchor; popstate patches with no change emission.
- RP-15. Draft isolation: editing the sheet changes neither chips,
  grid, count nor URL before apply; clear-all in sheet clears draft
  only; reopening after discard starts from applied state.
- RP-16. Focus: sheet open lands on heading, close returns to trigger;
  chip removal lands on next chip or trigger; sort change keeps focus
  on the select; no interaction in the matrix leaves focus on body.

Accessibility and modes:

- RP-17. Aria snapshots for default, loading, stale, zero, error and
  sponsored states in English and Bangla; axe pass with the documented
  rule set; combobox, dialog and select keyboard behaviour asserted.
- RP-18. Exactly one polite announcement per shopper action in the
  interaction matrix; first-load zero announces nothing; typing
  announces nothing.
- RP-19. Forced-colors pass: every region in section 14.4 matches its
  mapping; selected, current, sponsored and error states remain
  identifiable without colour; focus outline visible on every control.
- RP-20. Reduced-motion pass: all duration tokens compute to 0ms, no
  animation names run except none, sheet and rail end states identical
  to full motion in geometry, focus and labels.
- RP-21. RTL pass: layout mirrors, chevrons flip, search/filter/sort
  icons and empty scenes do not, arrow keys follow logical direction,
  amounts and ranges keep numeric order.
- RP-22. Dark pass: token pairs from the canonical dark table only; no
  raw hex outside alias blocks; sticky surfaces solid; sponsored and
  notice text meet contrast floors from the colour specs.
- RP-23. Icon audit: every icon on the surface is a registry key from
  the delivered specs (`search`, `close`, `camera`, `mic`,
  `categories`, `filter`, `sort`, `chevron-down`, `chevron-left`,
  `chevron-right`, `check`, `info`, `warning-triangle`, `error-cross`,
  `refresh`, `heart`, `heart-fill`, `star`, `cat-` keys,
  `empty-search`, `empty-filter`); unknown keys render the generic
  fallback; no raw SVG strings or emoji in attributes, fixtures or
  rendered output.
- RP-24. Performance: route component gzip within the 35KB route cap;
  one fetchpriority-high image; appended DOM capped per section 10;
  no prefetch under save-data.

## 16. Conflicts flagged for integration and audit seats

Flagged, not silently resolved. Interim rulings above are marked.

1. **Sponsored chip placement.** Badges-chips places the sponsored
   chip first in the card body and bans media overlay; cards-surfaces
   places a sponsored label in media slot D. Interim: badges-chips
   wins (section 8), because Phase 1 requires the label before the
   heading in reading order. Cards slot D needs amendment or an audit
   ruling.
2. **Sponsored token pair.** Badges-chips proposes dedicated sponsored
   background/text tokens; neither canonical colour table contains
   them, and the semantic cap is already contested (41 colour tokens,
   8 versus 11 reserved for non-colour). Interim: neutral canonical
   pair `--bz-surface-muted` / `--bz-text` / `--bz-border-strong`.
   Seat 85 to ratify or reject the dedicated pair inside the cap.
3. **Chip hit-area construction.** Spacing-layout requires the pill
   itself to be 44px tall and rejects a smaller pill in a 44px hit
   area; badges-chips specifies a 32px visual chip centred in a 44px
   hit layer, and design-integration summarises the hit-layer
   construction as delivered. Interim: this pattern specifies 44px hit
   area and is agnostic on visual pill height pending the audit
   ruling; appliers follow whichever seat 97 ratifies, uniformly.
4. **Selected category cues.** Design-integration rules selected
   category is ring plus label weight plus check, never a filled icon;
   badges-chips rules the category chip selected state is solid primary
   fill plus weight plus `aria-current`, no check. Interim: rail links
   use fill plus weight plus `aria-current` (destination semantics);
   facet-context category options use ring plus weight plus check.
   Audit to confirm the split or unify.
5. **Focus inner token name.** Colour tables name `--bz-focus-inner`;
   focus-forced-colors names `--bz-focus-ring-inner`. Interim: colour
   canonical name `--bz-focus-inner` (section 7.5). Seat 85 alias
   pattern to settle; appliers must not emit both.
6. **Star stroke token name.** Colour-light names `--bz-star-stroke`;
   colour-dark-cvd names `--bz-star-edge`. This pattern does not
   consume either directly (rating inside the card owns it), but the
   card applier needs one name. Seat 85 to settle.
7. **Dark-only soft tokens.** Colour-dark-cvd defines sale-soft,
   sale-text, saved-soft, saved-text and info-text/info-tint with no
   light counterparts; colour-light ratifies info as no-hue and omits
   the others. Interim: this pattern consumes none of them; info
   notices use primary-soft plus primary-text in both themes. Seat 85
   to reconcile the token inventory.
8. **Disabled facet focusability.** Badges-chips makes disabled facet
   options non-focusable; the Phase 1 keyboard section makes disabled
   options focusable-with-reason via `aria-disabled` in roving groups.
   Interim: section 13.3 splits by group kind. The filter-panel
   designer seat and audit seat 97 to ratify one rule.
9. **Card body height.** Cards-surfaces fixes the product card body at
   204px with its own row table; spacing-layout reserved rows sum
   differently and its compact-card deltas differ from cards-surfaces.
   This pattern depends only on row alignment, not the values, but the
   grid and skeleton appliers need one geometry. Audit to settle.
10. **Grid gap threshold.** Cards-surfaces states grid gap 16px at
    container 720px and up; 720 is not in the spacing threshold
    allowlist, and spacing-layout ties gap to the column table.
    Interim: spacing-layout table (section 5.3) wins.
11. **Category rail semantics.** Phase 1 keyboard section describes a
    chip-filter rail variant with roving tabindex and manual
    activation; badges-chips describes the category chip as navigation
    with `aria-current`. Interim: this pattern uses navigation links
    only (section 4) and reserves roving semantics for facet chips.
    The category-rail designer seat to confirm both variants still
    exist and which surfaces use which.

## 17. Out of scope and deferred

- Ranking, relevance computation, spelling correction, folding tables
  and facet-count computation are host services; this pattern specifies
  only how their outputs render and what honesty labels they carry.
- Saved searches, search alerts and notify-me promises are host
  features requiring their own consent and terms design; not defaults
  here.
- Image search, voice search internals and barcode entry are header
  capabilities behind the ghost actions; their capture flows are
  separate patterns.
- Compare tray entry from results cards, quick-view and hover previews
  are not in v1 of this pattern; adding them changes card tab-stop
  budgets and needs its own seat ruling.
- Showcase demo data for this pattern must follow the honest demo-data
  charter: fictional data labelled, exact arithmetic, no real-looking
  complete identifiers, sponsored fixtures labelled as sponsored.
