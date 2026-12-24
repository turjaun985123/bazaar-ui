# BazaarUI — Sort select and results toolbar

Phase 2 design specification, seat 32 of 100. Design only; no product
code is changed by this document. Components: `bz-sort-select`
(existing, reworked) and `bz-results-toolbar` (new).

Grounding: `docs/redesign/research-integration.md` (sort UX, discovery,
sponsored and promo ethics, API and event grammar, Bangla i18n, RTL,
keyboard, screen-reader, loading and error sections),
`docs/redesign/design-integration.md` batches 1-2 (foundations and
icons, including coordinator rulings R1-R5 and the close-key ruling),
and the sibling specs `pattern-results-page.md` (grid-only v1, native
select slotted into the toolbar) and `component-filter-panel-chips.md`
(trigger contract, sort never duplicated in the sheet). Measurements
are from `spacing-layout.md`. Colour is referenced by semantic token
name only; canonical values live in `colour-light.md` and
`colour-dark-cvd.md` and nowhere else. Icons are referenced by
registry key only, never raw SVG and never emoji. Zero emoji anywhere
in this spec, including demo data, labels and state markers.

## 0. Decisions this slice ratifies

1. **Native select, closed vocabulary.** Sort is a real `<select>`
   inside `bz-sort-select`. No custom listbox, no segmented sort, no
   sort pills, no sort duplicated inside the filter sheet. Canonical
   values are exactly `relevance`, `best-selling`, `price-asc`,
   `price-desc`, `rating`, `newest` (section 2). The legacy built-in
   option defaults are deleted: absent options render the unavailable
   state, never an invented menu.
2. **Sponsored never enters an explicit sort.** Sponsored insertions
   exist only inside `relevance` order or a labelled curated rail.
   Changing to any other sort removes sponsored insertions from the
   grid; an item that also matches organically remains once, in its
   sorted position, still labelled if its placement is paid. The
   toolbar disclosure line and the per-card chip are both mandatory;
   neither substitutes for the other (section 3).
3. **The count is a scoped fact or it is absent.** Exact and
   lakh-grouped, or labelled approximate, or pending with no number,
   or unavailable with no number. A bare number with no scope, a
   previous count presented as current, and zero dressed as unknown
   (or unknown dressed as zero) are all defects (section 4).
4. **Grid only in v1; no grid/list toggle.** This slice ratifies
   `pattern-results-page.md` decision 7. The `grid-view` and `list`
   icon keys exist in the registry and are not used on this surface.
   Section 5 records the reasoning and the deferred design a future
   seat must follow if measured need ever ratifies a toggle, so no
   applier improvises one.
5. **Sticky below shell 1024, in flow at and above it.** The toolbar
   host sticks under the compact header on mobile and tablet so
   filter and sort stay reachable through a long grid; on desktop
   the sidebar is the sticky element and the toolbar is in flow.
   Notices and chips never stick (section 6.4).
6. **Controlled state, no data defaults.** The host owns sort value,
   options, count, active-filter count, sponsored presence, stale
   state, ranking, fetching and the URL. Components render what they
   are given, emit intents, and never fetch, rank, count, sort items
   or invent. Absent or invalid data renders the specified
   unavailable or error state.
7. **One sort control, one filter trigger, one announcement.** Sort
   exists exactly once on the surface. The filter trigger exists
   only below shell 1024. Result changes announce once through the
   host-owned polite live region; neither component owns a live
   region for results.
8. **Honesty law.** No invented prices, counts, deadlines, stock,
   ratings, sales windows or relevance claims. Every label names the
   actual sort key; every number is host-supplied and scoped.

## 1. Component boundary and composition

| Piece | Owner | Notes |
|---|---|---|
| Ranking, sort keys, tie-breaks, sponsored insertion | Host | Section 2 and 3 are host obligations the UI must make visible |
| Result count, scope, active-filter count | Host | Fed to the toolbar; never derived from rendered items |
| Count, filter trigger, toolbar row layout, sticky behaviour | `bz-results-toolbar` | New component, this spec |
| Sort field, options rendering, hint and error text | `bz-sort-select` | Slotted into the toolbar `sort` slot |
| Filter sheet, facet state, applied chips | `bz-filter-panel`, `bz-filter-chips` | Sibling spec; trigger contract in section 6.3 |
| Notice stack (corrected query, unknown facets, dropped facets, stale, sort description, sponsored disclosure) | Host composition | Line anatomy and templates fixed in section 6.5; data carried by toolbar attributes |
| Grid, pagination, load-more, live region, URL and history | Host composition | Pattern spec sections 10, 11, 13.4 |

Composition on the results surface, in DOM order:

```text
bz-results-toolbar          count and scope, filter trigger, sort slot
  bz-sort-select            slotted, the one sort control
bz-filter-chips             applied state only, omitted when empty
notice stack                host-rendered lines, section 6.5 order
results region              grid, or empty, or error
```

Rules:

- The toolbar never re-emits sort changes. `bz-sort-change` bubbles
  from `bz-sort-select` through the slot unchanged; a second event
  with the same meaning is a defect.
- The toolbar owns no facet state and no ranking logic. The trigger
  carries only the active count the host feeds it.
- `bz-sort-select` also works standalone (a form field on an account
  or seller surface, a review-list sort). Standalone, its hint
  renders inline below the field; in the toolbar the hint is
  external (section 6.2). The vocabulary and honesty rules apply on
  every surface, not only the results page.
- A surface with no facets omits the filter trigger entirely
  (`filter-trigger` absent). An empty region is omitted, never
  rendered as a disabled shell. A surface that cannot sort renders
  the sort control disabled with a reason (section 7), because a
  missing control leaves the shopper guessing; the asymmetry is
  deliberate and matches the pattern spec.
- Neither component fetches, observes scroll, writes storage, or
  touches the URL. The host recipe (section 12.6) owns history.

## 2. The closed sort vocabulary and host obligations

Sort is a closed vocabulary with host obligations, not a free-form
dropdown. The host may offer a subset, in host order, with localised
labels. A canonical value is never attached to a different key:
`price-asc` always means ascending by the declared price basis, on
every surface, in every locale, in the URL.

### 2.1 Canonical values

| Value | Key the host must sort by | Label must name | Description required | Sponsored insertions |
|---|---|---|---|---|
| `relevance` | Host ranking for the submitted query or curated order | That it is relevance, or curated order where the host curates | When curated or personalised: what order this is, in plain words | Allowed, labelled (section 3) |
| `best-selling` | A stated sales metric over a stated window | The metric and the window; the word "popular" is banned as a label | Metric, window, and what counts as a sale | Never |
| `price-asc` | Ascending declared price basis | The basis: item price, or landed total | Basis, plus that coupons and EMI are excluded | Never |
| `price-desc` | Descending declared price basis | The basis, as above | Basis, plus that coupons and EMI are excluded | Never |
| `rating` | Bayesian-shrunk score over verified-delivered reviews only | That it is a weighted rating, not a raw average | The weighting in plain words; raw average is banned as a key | Never |
| `newest` | First-published timestamp | That it is newest first | Optional; the key is fixed by this table | Never |

Host obligations per key:

- **Relevance.** On a collection surface `relevance` means the
  host's curated order and the description must say so; a curated
  order is never labelled as if it were computed relevance.
  Personalised ranking carries a closed reason vocabulary and a
  plain adjacent sentence in the notice stack; bare "for you" copy
  is banned. Personalised price is never above public price.
- **Best-selling.** The label or description states the metric
  (for example units sold, or orders) and the window (for example
  the period the host actually measured). This spec invents no
  window; whatever window the host states must be the window the
  host computed. A paid bump is sponsored, never sales.
- **Price.** The basis is landed total only when the delivery zone
  is known and every delivery charge in the set is exact; otherwise
  item price for the whole set. Bases never mix within one set.
  Pending delivery is never zero and never free. Coupons and EMI
  are excluded and the description says so. One price basis serves
  the price filter and the price sort; a zone change that reprices
  results re-states the basis in the description line. The two
  price options in one menu carry the same basis; a menu whose
  `price-asc` and `price-desc` declare different bases is invalid
  data and renders the error state (section 7).
- **Rating.** The key is the shrunk score, so one five-star review
  does not outrank a long verified history. The rating filter uses
  the raw average while rating sort uses the shrunk score; the
  filter group's hint states both, and the sort description states
  the weighting, so the two numbers are never confused.
- **Newest.** First-published timestamp. Edits, restocks and price
  changes never reset it. A paid bump is sponsored (section 3).

### 2.2 Missing keys, tie-breaks, determinism

- Items missing the sort key sort last in both directions, never
  as zero: no-rating items last under `rating`, price-unavailable
  items last under both price sorts, unknown publish date last
  under `newest`, unmeasured sales last under `best-selling`. A
  measured zero is a real value and sorts as zero; unknown and
  zero are different states and the host must not merge them.
- Tie-breaks are deterministic and end in a stable id. The same
  applied state always produces the same order; randomised order
  is banned outside labelled curated rails.
- Sorting never recomputes facet counts, the result count, or any
  rating summary denominator. It reorders one set; it does not
  redefine it.

### 2.3 Custom values

A host sort outside the canonical six is permitted only as an
extension value matching `custom-` followed by lowercase letters,
digits and hyphens, with a mandatory description naming the actual
key. Rules:

- A custom value never reuses a canonical meaning under a new name,
  and never carries a canonical name with a different meaning.
- A custom sort is an explicit sort: sponsored insertions are
  banned inside it, exactly as in section 3. There is no custom
  relevance loophole.
- A custom value without a description is invalid data: the option
  renders disabled with the unavailable reason (section 7), and if
  it is the selected value the control renders its error state.
- Custom values are URL values like any other (section 2.5); the
  host owns their stability across releases. Renaming a custom
  value breaks shared links and is a host migration, not a
  component concern.

### 2.4 Subsets, order, unavailable sorts, default

- The host offers a subset by supplying fewer options. Option order
  in the menu is host order and is never re-sorted by the
  component, while open or closed.
- An unavailable sort stays visible as a disabled option with the
  reason in the option text (section 6.2). Hiding an unavailable
  sort is banned: the shopper must be able to see that the sort
  exists and why it cannot be chosen. A disabled option without a
  reason is invalid data; the component renders it enabled rather
  than inventing a reason, and the showcase validator flags the
  fixture (the same rule the filter spec applies to facet values).
- The default sort is surface-declared host data, never assumed by
  a component. Precedence: URL value, then host `value`, then the
  surface default the host declares by setting `value`. An absent
  value, or a value not among the options, renders the error state
  (section 7); it never silently selects the first option. The
  legacy `relevance` default is deleted.
- Clear-all filters never resets sort, query or category. Sort
  survives filter apply, chip removal, category change (where the
  sort remains offered) and pagination.

### 2.5 URL and history (host recipe)

- The URL carries the canonical sort value in a `sort` parameter,
  omitted when it equals the surface default. Custom values are
  carried verbatim. No localised label ever enters the URL.
- A sort change pushes exactly one history entry, resets page to
  1, and refreshes results. Re-selecting the current value pushes
  nothing and emits nothing (no-op suppression).
- An unknown sort value in a shared link is surfaced, never
  silently replaced: the control renders its error state, the grid
  renders in host order with the stale or error notice stating the
  order is host-defined, and the parameter stays in the URL until
  the shopper chooses a valid sort.
- Popstate patches `value` silently with no change emission. Back
  restores the previous sort, page and scroll position per the
  pattern spec; the select shows the restored value with focus
  untouched.

## 3. Sponsored placement and disclosure

- Sponsored items appear only in `relevance` order or a labelled
  curated rail. Changing to any explicit sort (`best-selling`,
  `price-asc`, `price-desc`, `rating`, `newest`, or any `custom-`
  value) removes sponsored insertions from the grid. Paid position
  is never smuggled into a sorted order.
- Per-card label: the sponsored chip is the first element in the
  card body, before the title in visual and reading order, copy
  "Sponsored" plus sponsor name where space allows and always in
  the accessible name before the product name. Sponsor name is
  required host data; without it the placement does not render at
  all. Chip geometry and paint are the pattern spec section 8
  values: S label chip, pill radius, min-block-size 24px,
  inline padding `--bz-space-4` (8px), `badge` type role at weight
  600, no icon, `--bz-surface-muted` fill, `--bz-text` label, 1px
  `--bz-border-strong` boundary. Never sale, primary or marigold
  coloured; never on media; never dismissible at card level.
- Toolbar disclosure: when the current batch contains sponsored
  items, the notice stack carries one disclosure line naming the
  count in this batch and the scope, from the `label-sponsored`
  template (for example "Includes {n} sponsored results in
  relevance order"). When the host cannot state the count, the
  line states presence without a number from
  `label-sponsored-unknown`. No line renders when no sponsored
  items are present, and the line is never a substitute for
  per-card labels. The line is not dismissible: it carries state
  the shopper needs to interpret the grid.
- Counting: the toolbar result count counts matching products. A
  sponsored insertion that is not an organic match is not counted
  in the result count, facet counts or page totals, and the
  disclosure says the sponsored items are additional where that is
  the case (host template wording). A sponsored item that is also
  an organic match is counted once and deduplicated by product id;
  it never appears twice in one batch.
- Density cap for pattern compliance: at most 4 sponsored
  insertions per batch of 24, at most 1 per grid row at the current
  column count. A host may set a lower cap; a higher cap is outside
  this pattern. No sponsored insertion in the zero-results, error
  or loading states, and none inside the filter sheet.
- Contradiction handling: sponsored presence declared while an
  explicit sort is active is a host defect the UI must not hide.
  The disclosure line still renders (presence is a fact), the
  showcase validator fails the fixture, and the host recipe
  acceptance check ST-14 catches it. The component never suppresses
  a disclosure to make a defect invisible.
- A full-row campaign slot in the grid is a campaign, not a
  sponsored product: promo ethics apply (sponsor name before
  heading, dismissible, page caps), and campaign dismissal never
  dismisses product sponsored labels, or the reverse.
- Sponsored and personalised ranking are separate disclosures; one
  never launders the other.

## 4. Result count honesty

The toolbar count line is the shopper's answer to "how much is
here, of what". Four states, host-fed through `count` and
`count-state`:

| `count-state` | Renders | Number shown |
|---|---|---|
| `exact` | `label-count` template with lakh-grouped count and scope | Exact host count |
| `approximate` | `label-count-approx` template, approximate in words, with scope | Host approximate count, labelled |
| `pending` | `label-count-pending` template, spinner after 400ms | None; the previous count is never shown as current |
| `unavailable` | `label-count-unavailable` template | None; never zero, never a guess |

Rules:

- Scope is mandatory for `exact` and `approximate`. The scope names
  what was counted (products matching the query and filters, in
  the active category, in the shop), supplied through the `scope`
  attribute or baked into a host-supplied count template. A count
  with neither renders the unavailable template: a bare number is
  not a fact the shopper can use.
- Grouping is lakh grouping (en-IN / bn-BD grouping, never en-BD),
  in both numeral systems, never compacted. There is no "1.2k
  results" form anywhere on this surface.
- Singular and plural are whole templates chosen by plural rules
  with named placeholders; no fragment concatenation. Zero is a
  real exact count and renders the zero form of the template; it
  is confirmed emptiness, distinct from pending and unavailable.
- Approximate counts disable exact affordances surface-wide: no
  exact range text, no exact apply count, no determinate progress.
  The toolbar's part is the labelled line; pagination and load-more
  obey their own spec. An approximate count is never rounded into
  looking exact, and the component never derives an exact-looking
  figure from it.
- Pending acknowledges immediately: the count text changes in the
  same frame as the shopper action that caused it. The spinner
  (section 7.2) appears only after 400ms of pending, so fast
  responses never flash it. The previous count is not retained in
  the line, in a title, or in the accessible text.
- Stale results keep their facts labelled: while fresh data loads
  the count is `pending` and the stale notice renders; after a
  failure the host either sets `unavailable`, or restores the exact
  previous count together with the stale notice stating the shown
  results are the previous ones. An exact count beside a stale
  grid with no stale notice is a defect.
- The count is host data. It is never derived from rendered items,
  page size, or batch length, and sorting never changes it.
- Count changes are announced once by the host live region (short
  form: count and scope). The count line itself is not a live
  region; making it one double-announces against the host region.

## 5. Grid/list toggle: the question, answered

**No toggle in v1.** The results surface is grid-only at every
container width. The list-row card variant stays reserved for cart
and wishlist, where rows carry quantity and removal actions a grid
cell cannot.

Reasoning, recorded so the decision is revisited on evidence rather
than taste:

- A toggle adds a second card geometry, a second URL state, a
  second focus model and a second sponsored-density definition
  (per row means something different in a list), for no measured
  shopper need on this surface. The grid already adapts 2/3/4/5/6
  columns by container; density is not the missing control.
- Toolbar width is already spent: count and scope, filter trigger
  and sort compete at 320-390px. A toggle would take width from
  the current sort value, which must always be visible, or from
  the scope text, which carries the count's honesty.
- Comparison shopping is served by the sort vocabulary and facets,
  not by row layout. If comparison becomes the need, the compare
  tray is its own seat ruling (pattern spec section 17), not a
  view toggle in disguise.

Deferred design, binding if a future seat ratifies a toggle on
measured need (task success or explicit shopper demand data, not
parity with another marketplace):

- Placement inline-end after sort, never between count and sort;
  the sort value keeps its width first.
- A two-option segmented control, each segment at least 44px,
  48px block size to match the row, icon keys `grid-view` and
  `list` at 20px with visible text labels where width allows and
  accessible names "Grid view" and "List view" always. Active
  state is pressed state plus ring plus weight, never colour
  alone, never a filled glyph (neither key has a fill variant).
- URL parameter `view=list`, omitted at the grid default. Sort,
  count, scope, sponsored rules and page are unchanged by view;
  sponsored density redefined per batch, not per row, before
  launch. Focus stays on the toggle; one announcement names the
  new view and the unchanged count. Item identity and focus-key
  survive the geometry swap; no FLIP animation.
- Until that ruling exists, appliers render no toggle, reserve no
  space for one, and use neither icon key on this surface.
  Acceptance check ST-03 asserts absence.


## 6. Anatomy and exact measurements

All measurements are spacing-layout values. Container queries own
component layout; viewport queries own page chrome only. Thresholds
are exactly the allowlist: 360 / 400 / 480 / 560 / 768 / 900 / 1024 /
1200. Named containers only: the toolbar queries `bz-shell`. A
component with no host container renders its narrow layout by
default; absence of a container is the mobile layout, never a
broken one. The shell gutter is applied once by the shell and is
never re-applied inside these components, except the sticky
full-bleed rule in section 6.4.

### 6.1 Toolbar row

```text
below shell 768 (two rows, sticky):
+--------------------------------------------------+
| 1,240 products matching your filters             |  count row, min 24px
| [ Filter (badge)      ] [ Sort: Price low..  v ] |  controls 48px, split
+--------------------------------------------------+

shell 768 to 1023 (one row, sticky):
+--------------------------------------------------+
| 1,240 products ...  [ Filter ] [ Sort by: ... v ]|
+--------------------------------------------------+

shell 1024 and up (one row, in flow, no trigger):
  1,240 products matching your filters    [ Sort by: ... v ]
```

- Row geometry: control block size `--bz-control-h` (48px), block
  padding `--bz-space-4` (8px) each side, so the one-row toolbar
  min-block-size is 64px. Gap between controls `--bz-space-4`
  (8px). Count text inline-start, sort inline-end. Min-block-size
  everywhere, never fixed height, so Bangla labels and 200 percent
  text grow the bar instead of clipping.
- Below shell 768 the count and scope take their own row above the
  control row: count row min-block-size 24px, row gap
  `--bz-space-4` (8px), toolbar min-block-size 96px
  (8 + 24 + 8 + 48 + 8). The scope sentence is never truncated to
  share a row with two controls at phone widths. This extends the
  pattern spec stacking threshold from 400 to 768; see conflict
  C2 in section 15.
- Below shell 768 the filter trigger and the sort select split the
  control row equally (`flex: 1 1 0` each, `min-inline-size: 0`),
  gap `--bz-space-4`. The current sort value is always visible,
  never hidden behind an icon; at the narrowest widths it may
  ellipsis (section 9) with the full label in the accessible name
  and the native popup.
- Shell 768 to 1023: one row. Count flexes (`flex: 1 1 auto`,
  `min-inline-size: 0`), trigger auto width with min-inline-size
  144px, sort auto width min-inline-size 240px, max-inline-size
  320px, gaps `--bz-space-6` (16px) between count and controls and
  `--bz-space-4` (8px) between trigger and sort.
- Shell 1024 and up: one row, count flexes, sort inline-end at the
  same 240-320px width, no trigger, background transparent over
  `--bz-bg`, no border, no shadow. Margin-block-end
  `--bz-space-6` (16px) before chips, notices or grid, whichever
  follows; following regions own no additional block-start margin,
  so the gap is exactly one token at every width.
- Count text: `body-sm` role (14px) for the scope sentence in
  `--bz-text-muted`, the count figure itself `body-sm` weight 600
  in `--bz-text`, tabular numerals, lakh-grouped. The component
  styles only the `{count}` placeholder span; the rest of the
  template is one text run. Pending and unavailable templates are
  `body-sm` in `--bz-text-muted` with no figure span.
- The toolbar is a labelled group (`role="group"`, name from
  `label-toolbar`), not a `toolbar` role with roving tabindex: it
  contains unrelated controls, each its own tab stop. Calling it a
  toolbar in copy does not make it the ARIA role.

### 6.2 Sort select field

```text
standalone / desktop in toolbar:
  Sort by  [ (sort icon) Price: low to high        (chevron) ]
           Item price only. Coupons and EMI are excluded.   <- hint

below shell 768 in toolbar (label visually hidden):
           [ (sort icon) Price: low to high        (chevron) ]
```

- Field: real `<select>`, `appearance: none`, min-block-size
  `--bz-control-h` (48px), `--bz-radius-md` (12px), 1px
  `--bz-border-strong` boundary, `--bz-surface` fill, value text
  `input` role (16px floor, never below) at weight 600 in
  `--bz-text`. The legacy pill radius is deleted; the search field
  is the one pill input in the system.
- Adornments: leading icon key `sort` at 20px,
  `inset-inline-start: --bz-space-5` (12px), vertically centred,
  `pointer-events: none`, colour `--bz-text-muted`. Trailing icon
  key `chevron-down` at 16px, `inset-inline-end: --bz-space-5`
  (12px), same treatment. Value padding-inline-start
  `calc(var(--bz-space-5) + 20px + var(--bz-space-4))` (40px),
  padding-inline-end `calc(var(--bz-space-5) + 16px +
  var(--bz-space-4))` (36px), so
  value text never runs under either glyph. The chevron does not
  rotate on open: native popup state is not reliably observable,
  and a chevron that lies is worse than a still one.
- Label: visible `label` role (14px, weight 600) in
  `--bz-text-muted`, inline-start of the field, gap `--bz-space-4`
  (8px), associated with the select inside the shadow root. Below
  shell 768 in the toolbar the label is visually hidden (the sort
  icon plus current value carry the visible meaning, and the
  accessible name still begins with the label template); standalone
  and at shell 768 and up the label is visible. The component
  knows the toolbar context from slot assignment and marks itself
  accordingly; a standalone select inside a narrow shell keeps its
  visible label. See conflict C3.
- `color-scheme` matches the theme on the host (`light` in light
  theme, `dark` in dark), so the native popup list, scrollbars and
  option rendering match. A dark toolbar with a white native
  dropdown is a defect. Forced-colors mode leaves `color-scheme`
  to the system.
- Options render in host order. A disabled option's text is the
  label plus the reason, from the `label-disabled-option` template
  ("{label}, {reason}"), so the reason is visible in the native
  popup where the shopper meets the dead option. No prices, counts
  or availability are smuggled into option text beyond the reason
  and the basis naming section 2 requires in the label itself.
- Hint: the current option's description. With
  `hint-placement="inline"` (standalone default) it renders below
  the field, `small` role in `--bz-text-muted`, margin-block-start
  `--bz-space-2` (4px), min-block-size 20px so swapping between
  described and undescribed sorts does not shift following
  content, joined to the select by `aria-describedby` inside the
  root. With `hint-placement="external"` (the toolbar recipe) the
  component renders no hint line; the host renders the same
  description in the notice stack (section 6.5), full width and
  non-sticky, instead of growing the sticky bar. The description
  text is host data in both placements; the component never
  paraphrases it.
- Error text, when present, replaces the hint position inline
  (icon key `error-cross` at 16px plus words, `--bz-danger-text`),
  or joins the notice stack in external placement. Hint and error
  never stack: the error is the more urgent fact, and the
  description returns when the error clears.
- Delegates focus: the host is a single-primary-control component,
  so focus on `bz-sort-select` lands on the internal select.
  Patch-in-place rendering preserves the select node, its focus
  and its open popup across option and value patches; the legacy
  full re-render that dropped focus is deleted.

### 6.3 Filter trigger

- Secondary button per the buttons spec: min-block-size
  `--bz-control-h` (48px), `--bz-radius-md` (12px), `--bz-surface`
  fill, 1px `--bz-border-strong` boundary, label `button` role
  (15px, weight 600) in `--bz-text`, padding-inline
  `--bz-space-6` (16px), icon key `filter` at 20px, icon-to-label
  gap `--bz-space-4` (8px). The word is always present; an
  icon-only filter trigger is banned on this surface.
- Active count badge on the icon wrapper, per the badges grammar:
  pill, min-block-size 20px, min-inline-size 20px,
  padding-inline `--bz-space-2` (4px), `badge` role (11px, weight
  700), tabular, `--bz-primary` fill with `--bz-on-primary` text
  and a 2px ring in the toolbar surface colour, anchored
  `inset-block-start: -6px; inset-inline-end: -6px` on the icon
  wrapper, `pointer-events: none`. The badge is a state count, not
  an alert, so it takes the primary pair, not the sale pair; see
  conflict C9. Visual cap `99+`; the accessible name always
  carries the exact count.
- Badge grammar: absent `active-filter-count` means unknown and
  renders no badge and the plain label; zero renders no badge and
  no zero; 1-99 exact; 100 and above `99+` visually with the exact
  figure in the name. An invalid count (negative, non-integer)
  renders no badge and the plain name, never a zero claim. The
  count is applied facets only, derived by the host from the same
  applied value the chips render; draft sheet edits never move it.
- Accessible name from templates: `label-filter` when zero or
  unknown (for example "Filters"), `label-filter-active` with the
  exact count when applied (for example "Filters, {n} active").
  The visible label stays the plain word at every width; the count
  is carried by the badge visually and the name exactly. See
  conflict C5.
- `aria-haspopup="dialog"` always; `aria-expanded` mirrors sheet
  state through the host-set `filter-expanded` boolean (rendered
  `false` when the attribute is absent), because the toolbar does
  not own the sheet. Activation emits
  `bz-filter-open` (section 12.5) and nothing else; the host opens
  the sheet and records this trigger as the invoker for focus
  return. The trigger is a real `<button type="button">`; Enter
  and Space are native and are never hand-written.

### 6.4 Sticky behaviour

- Below shell 1024 the toolbar host is the sticky element:
  `position: sticky; inset-block-start: var(--bz-header-h-compact)`,
  solid `--bz-surface-raised` background, 1px `--bz-border`
  block-end edge, `--bz-shadow-sticky-bottom` on the content-facing
  edge, no backdrop blur, no translucency in either theme, so text
  over scrolling photos stays readable. Stacking: below the header,
  above grid content, below the filter sheet and every dialog. The
  component declares no global z-index scale; it takes the shell
  stacking contract, and inside the results column its stacking
  context sits above card content and below overlays.
- Full-bleed below shell 1024: the sticky bar breaks out of the
  shell gutter (`margin-inline: calc(-1 * var(--bz-gutter))`) and
  re-applies it as padding with the symmetric safe-area rule,
  `padding-inline: max(var(--bz-gutter), env(safe-area-inset-left),
  env(safe-area-inset-right))`, so cards never scroll visibly in
  the gutter margins beside the bar. At shell 1024 and up the
  breakout and padding are removed and the row aligns with the
  results column.
- The bar sticks for the whole grid scroll and unsticks only at
  the end of its containing column. It never hides on scroll,
  never compacts, and never animates its height or shadow. Border
  and shadow are present at rest as well as stuck: detecting the
  stuck moment would need a scroll observer, and a shadow that
  pops in mid-scroll is motion with no information. No
  IntersectionObserver, no scroll listener, in either component.
- Only the control row sticks. Chips, notices and the sort
  description scroll away with the content; the persistent facts
  while scrolling are the count, the trigger with its badge, and
  the current sort value. Sponsored disclosure is persistent text
  at the top of the grid and per-card chips travel with the cards;
  it does not need the sticky bar, and the bar does not grow to
  carry it.
- Scroll clearance: the shell recipe extends `--bz-scroll-pad-top`
  below shell 1024 to `calc(var(--bz-header-h-compact) +
  var(--bz-toolbar-h) + 16px)`, where `--bz-toolbar-h` is the
  nominal bar height (96px below shell 768, 64px at 768-1023) set
  by the shell, or measured and set by the host where Bangla or
  text zoom grows the bar. The results region carries
  `scroll-margin-block-start` from the same token, so sort-change
  scroll-to-top and anchor jumps land below the bar, and a focused
  card action is never obscured by header plus toolbar. At shell
  1024 and up the pad returns to the spacing-layout value
  (`--bz-header-h-compact + 16px`).
- The bottom nav and any sticky action bar are bottom chrome under
  the one-sticky-bar claim protocol; the top toolbar coexists with
  them and is not part of that claim. The filter sheet overlays
  and inerts the toolbar while open; the toolbar never traps focus
  and never inerts the grid.
- Standalone `bz-sort-select` is never sticky. The sticky and
  full-bleed rules live inside
  `@container bz-shell (width < 1024px)` (range syntax, allowlist
  value), so a toolbar with no `bz-shell` ancestor renders the
  narrow two-row layout in flow, never sticky against an unknown
  header. A host that does not want stickiness does not establish
  the container. There is no `sticky` attribute: stickiness is a
  layout fact of the surface, not a per-instance preference.

### 6.5 Notice lines (host-rendered, anatomy fixed here)

The notice stack sits below the chips row and above the grid, in
this order, each line a single block with icon plus words, stack
gap `--bz-space-4` (8px), margin-block-end `--bz-space-6` (16px)
before the grid:

1. Corrected query, with a link to search the original text.
2. Unknown facet ids from a shared link, named, with a clear
   action.
3. Dropped category-dependent facets after a category change,
   named.
4. Stale results: shown results are from the previous state.
5. Sort description: the current option's description (basis,
   metric and window, weighting, curated order).
6. Sponsored disclosure: count in this batch and scope, or
   presence without a number.

Line anatomy: padding-inline `--bz-space-5` (12px),
padding-block `--bz-space-4` (8px), `--bz-radius-md` (12px),
min-block-size 44px where the line carries an action and 40px
where it is text only, icon at 20px with gap `--bz-space-4` (8px),
text `body-sm` in `--bz-text` with the leading kind phrase at
weight 600. Info lines (corrected query, sort description,
sponsored disclosure) use `--bz-primary-soft` fill,
`--bz-primary-text` heading and edge, icon key `info-circle`;
info has no hue of its own. Warning lines (unknown facets, dropped
facets, stale) use `--bz-warning-tint` fill, `--bz-warning-text`
edge and heading, icon key `warning-triangle`. The error line
(section 7) uses `--bz-danger-tint` fill, `--bz-danger-text` edge
and heading, icon key `error-cross`, and a retry action
(secondary button, 44px, icon key `refresh` at 20px where the host
template includes it). A notice carrying state the shopper needs
to interpret the grid is never dismissible, and dismissing any
notice never changes results. Notices are real text in reading
order, never aria-label overrides, and never toast-carried.

### 6.6 Tokens and icons used (names and keys only)

Colour tokens, names only, values from the canonical tables:
`--bz-bg` (page behind the desktop row, never a control fill),
`--bz-surface` (select and trigger fill), `--bz-surface-raised`
(sticky bar), `--bz-surface-muted` (disabled fill),
`--bz-text`, `--bz-text-muted` (label, scope, hint, adornments;
never a price or an error alone), `--bz-border` (bar edge,
decorative only), `--bz-border-strong` (every control boundary),
`--bz-primary` (badge fill, hover boundary), `--bz-on-primary`
(badge text), `--bz-primary-soft` and `--bz-primary-text` (info
notices, trigger hover), `--bz-warning-tint` and
`--bz-warning-text` (stale and warning lines), `--bz-danger`,
`--bz-danger-text` and `--bz-danger-tint` (error state),
`--bz-focus-inner` and `--bz-focus-ring` (double focus ring).
Sale, saved, accent and category tokens never appear in this
slice; marigold is rationed to stars and never touches sort,
filter, count or sponsored disclosure. Each component carries one
alias block mapping these semantic tokens to private names with
light literals and a dark override; body CSS uses aliases with no
fallbacks, and no raw hex appears outside the alias block.

Non-colour tokens: `--bz-space-2` to `--bz-space-6`,
`--bz-control-h` (48px), `--bz-control-h-min` (44px floor for
notice actions), `--bz-gutter`, `--bz-header-h-compact`,
`--bz-toolbar-h` and `--bz-scroll-pad-top` (shell-published,
section 6.4), `--bz-radius-md` (12px), `--bz-radius-pill` (badge),
border widths hairline 1px and emphasis 2px (error and focus
geometry), `--bz-shadow-sticky-bottom`, `--bz-duration-1` (120ms),
`--bz-period-spinner` (900ms), `--bz-ease-standard`,
`--bz-ease-linear`. Type roles: `input` (16px select value),
`label` (14px sort label), `button` (15px trigger), `body-sm`
(14px count and notices), `small` (13px hint), `badge` (11px count
badge). No new tokens are introduced by this slice;
`--bz-toolbar-h` is a shell-published layout value in the
spacing-layout published-token family, not a component token.

Icon keys, closed set, keys only. Every icon is decorative beside
text: `aria-hidden="true"`, `focusable="false"`, `currentColor`.
Unknown keys fall back to `generic`; raw SVG strings and emoji in
attributes are validator failures.

| Key | Where | Size | RTL |
|---|---|---|---|
| `sort` | Select leading adornment | 20px | flip |
| `chevron-down` | Select trailing adornment | 16px | keep |
| `filter` | Trigger leading icon | 20px | keep |
| `info-circle` | Info notice lines | 20px | keep |
| `warning-triangle` | Stale and warning lines | 20px | keep |
| `error-cross` | Error line and inline error text | 20px line, 16px inline | keep |
| `refresh` | Retry action in the error line | 20px | keep |

`grid-view` and `list` are deliberately absent (section 5). No
`sliders` key is used (`filter` covers the role), no `x` key
(`close` is canonical where a close glyph is needed, and this
slice needs none), no percent glyph (percent is text).

## 7. States

Every state below is reachable in the showcase matrix. Hover
applies only under `(hover: hover) and (pointer: fine)`; active is
the press moment; focus is `:focus-visible` for the trigger and
the select (choice controls), with the seat-7 double ring: 2px
inner band (`--bz-focus-inner`) plus 3px outer band
(`--bz-focus-ring`), 5px footprint, instant, never transitioned,
never marigold, never a semantic colour. Colour is never the only
signal in any state.

### 7.1 Sort select states

| State | Paint and geometry | Semantics and behaviour |
|---|---|---|
| Default | 1px `--bz-border-strong`, `--bz-surface`, value `--bz-text` weight 600, adornments `--bz-text-muted` | Native select; current value is the controlled `value` |
| Hover | Boundary to `--bz-primary`, chevron and sort icon to `--bz-text`; no fill change, no shadow | Fine pointer only; transition `--bz-duration-1` on border colour |
| Active | Boundary `--bz-primary`, fill `--bz-primary-soft` while pressed | Native popup behaviour takes over on activation; no scale on a select |
| Focus-visible | Boundary `--bz-primary` plus external double ring, 5px footprint, never clipped by the sticky bar (bar padding-block 8px plus ring clearance; the bar never uses `overflow: hidden`) | Focus stays on the select across patches, sort changes and refresh |
| Disabled (whole control) | Fill `--bz-surface-muted`, boundary `--bz-border`, value and adornments `--bz-text-muted`, cursor `not-allowed` on fine pointers | Native `disabled`; reason hint always rendered (inline or notice line); grid still renders in host order and the count scope states the order is host-defined |
| Disabled option | Native disabled option, reason in the option text | Visible in the popup, not selectable, never hidden; reason is information, not decoration |
| Loading | Value shows the requested sort (host echoed) or the previous sort (host withheld echo); spinner arc 16px replaces the chevron after 400ms of `loading`, in the same reserved slot, no layout shift | `aria-busy="true"` on the select; control stays enabled and operable, a new choice supersedes the in-flight request by host sequence token; grid stays visible marked stale |
| Error (invalid value or failed sort) | Boundary `--bz-danger` with emphasis geometry (inset shadow over the hairline, no layout shift), error icon plus words in hint position or notice line, value reverted to the previous valid sort by the host | `aria-invalid="true"` only while in error, removed when valid; error text joined by `aria-describedby` inline; the old order stays and the error line says so, with retry |
| Empty (no options) | Disabled field, unavailable reason hint, no chevron spinner, no invented option | Absent, empty or wholly invalid `options` renders unavailable, never the legacy defaults; empty array is honoured as empty, distinct from absent in host data but identical in rendering |
| Stale (grid behind) | Select paint unchanged; the stale fact lives in the notice line and count state | Sort remains changeable while stale; changing it supersedes the stale state |

Dynamic disable rule: a host must not set `disabled` on the select
while it holds focus without first moving focus to the filter
trigger or the results heading. The component patches in place and
never drops focus to body by its own doing; disabling a focused
native control is the one path that can, so the recipe forbids it
and acceptance check ST-18 asserts it.

### 7.2 Toolbar states

| State | Paint and geometry | Semantics and behaviour |
|---|---|---|
| Default | Section 6.1 geometry; sticky raised bar below shell 1024, transparent row at and above | Count, trigger and sort in DOM order; group name from `label-toolbar` |
| Hover / active / focus | Trigger follows secondary-button states: hover `--bz-primary-soft` fill with `--bz-primary` boundary and `--bz-primary-text` label; active press paint with scale 0.97 in full motion only; focus external double ring around the button, badge included in the ring box | Native button timing; no hand-written Enter or Space handler |
| Filter disabled | Trigger in disabled paint (muted fill, muted label and icon, badge suppressed), reason in the notice stack or adjacent text | Native `disabled` only where filtering is genuinely unavailable with a stated reason; a surface with no facets omits the trigger instead (section 1) |
| Count pending | Pending template text, spinner arc 16px after 400ms inline after the text, `aria-hidden`, static arc under reduced motion | No number anywhere in the line; controls remain operable; acknowledgement is immediate even before the spinner |
| Count approximate | Approximate template with the word in the line, figure tabular and lakh-grouped | Exact affordances disabled surface-wide (section 4) |
| Count unavailable | Unavailable template, no figure, no spinner | Never zero, never the previous count; sort and trigger unaffected |
| Zero results | Exact zero count template; trigger and sort remain enabled; recovery panel below per pattern spec | Zero is confirmed emptiness; clear-all keeps sort; sponsored disclosure absent |
| Stale | Stale notice line renders; count pending during refresh, or exact-plus-stale after failure (section 4) | Old grid stays visible, region `aria-busy="true"` host-side; controls operable; never blanked to skeletons on refresh |
| Error (refresh failed) | Error notice line with retry; count unavailable or exact-plus-stale; failed sort value reverted | Persistent in the notice stack until resolved or superseded; toast never carries this error; one polite announcement |
| Empty toolbar | No count data, no trigger, no slotted sort: renders nothing and takes no layout space | A results surface in this state is a host defect the validator flags; the component never renders an empty sticky shell |

First-load loading is a count state, not a toolbar skeleton: the
heading, toolbar and chips render before results and do not wait
for the grid, the count enters pending, and the shopper can change
sort or open filters during load. The skeleton grid is the results
region's concern (pattern spec section 7.2).

### 7.3 Motion

- Border and fill transitions at `--bz-duration-1` (120ms),
  `--bz-ease-standard`. No `transition: all`, no shadow animation,
  no height animation on the sticky bar, no count flip or digit
  roll, no FLIP reordering when sort changes: items patch or swap
  instantly, in both motion modes.
- Trigger press scale 0.97 in full motion; removed under reduce
  while paint feedback remains instant. The select never scales.
- Spinner rotation `--bz-period-spinner` (900ms), `--bz-ease-linear`,
  the only infinite animation in this slice; it pauses offscreen
  and on hidden document, and under reduce it is a static arc plus
  status text. Badge appearance never pops: an active-count change
  is information, not an arrival, and the badge updates in place.
- Sort-change scroll to results top is instant in both modes,
  never animated scroll-to-top. Notice lines appear and leave
  instantly with identical geometry and reading order.
- Duration tokens collapse to 0ms under either reduce trigger (OS
  media query or host `motion="reduce"`; there is no `full`
  value). End states are identical; reduced means replaced, not
  sped up.

## 8. Behaviour

### 8.1 Sort change flow (controlled)

1. The shopper chooses a value in the native popup. The component
   emits exactly one `bz-sort-change` with `value` and
   `previousValue`. Re-selecting the current value emits nothing.
2. The host echoes the new `value` synchronously in the handler
   (optimistic model) or withholds the echo until results land
   (pessimistic model). If the host does neither, the select
   reverts to the controlled value at the end of dispatch: the
   component never silently commits applied state on its own. Both
   models are conforming; the host picks one per surface and the
   stale notice wording matches it.
3. The host pushes one history entry, resets page to 1, scrolls to
   the results top (instant, section 7.3), keeps focus on the
   select, sets the count to pending and the grid stale, and
   fetches. Sponsored insertions are removed or retained per
   section 3 in the same commit, never one frame later.
4. On success the host sets the exact or approximate count with
   scope, clears stale, updates the sponsored disclosure, and
   announces once (new sort label, count and scope, short form).
5. On failure the host reverts `value` to `previousValue` (or never
   echoed it), keeps the old grid and old order, renders the error
   line stating what failed and that the shown results are the
   previous ones, and announces once. Focus never moves.

Sequence discipline: rapid sort changes supersede by host sequence
token; a late response for a superseded sort changes nothing, not
the count, not the disclosure, not the announcement. The component
issues no tokens; it renders the latest host state it is given.

### 8.2 Filter trigger flow

Activation emits one cancelable `bz-filter-open` with
`origin: "trigger"` and the current active count. If the host
cancels, nothing opens and focus stays on the trigger. Otherwise
the host opens the sheet recording the trigger as invoker; sheet
open, draft, apply, discard and focus return follow the filter
spec. One emission total per open: when the sheet opens in
response to this event, the panel does not emit a second
`bz-filter-open`; programmatic opens emit it from the panel with
`origin: "programmatic"`. See conflict C4. Applying filters never
resets sort; the toolbar count, badge and chips update from the
same host echo.

### 8.3 Patch discipline

Render once, patch in place. Count, badge, disclosure data, option
lists and value patch nodes in place and preserve focus, scroll
position and the open native popup where the platform allows. No
full innerHTML re-render on state change. One delegated listener
per component. Disconnect and reconnect never reset state;
relocation between toolbar slot and standalone placement preserves
value and options. Pre-upgrade properties are captured and applied
on upgrade.

## 9. Overflow, truncation, Bangla and RTL

### 9.1 Overflow and truncation

- No horizontal page scroll from a 280px container up, in English
  or Bangla, LTR or RTL, at 200 percent text zoom. The toolbar row
  never scrolls horizontally; controls shrink with
  `min-inline-size: 0` and text truncates inside them.
- Sort value: one line, ellipsis when the field is narrower than
  the label, full label in the accessible name, the native popup
  and `title`. Truncation is grapheme-safe and never removes the
  distinguishing part first: host labels put the key first and the
  basis last only where the basis also appears in the description
  line, so an ellipsised value never becomes a different claim.
- Count and scope: wraps to two lines before it truncates; the
  figure never truncates, never compacts and never ellipsises.
  Scope text may ellipsis on the second line at 280px with the
  full scope in the announcement template; the figure and the
  approximate word are never the part cut.
- Trigger label: one line, ellipsis inside the button at extreme
  widths, badge never truncated away; the name carries the full
  label and exact count. Notice text wraps fully, never
  truncates: a disclosure that ellipsises its scope is not a
  disclosure.
- `title` is never the sole carrier of a truncated string; the
  accessible name always carries the full text.

### 9.2 Bangla

- Locale resolution: attribute, ancestor `lang`, document `lang`,
  English. The resolved locale sets `lang` on each component root
  container. Language and numerals are decoupled through the
  `numerals` attribute (`latn` / `beng`): prose counts (result
  count, active-filter count, sponsored count) follow the host
  numeral setting, Bengali digits for prose counts being the
  ratified default under `numerals="beng"`; sort values are ids
  and never localise. Lakh grouping applies in both numeral
  systems. The badge cap renders in the selected numeral system.
- Bangla line-height column from typography applies to every role
  in this slice; reserved boxes (toolbar rows, hint line, notice
  lines) are sized for Bangla first, so toggling language shifts
  nothing. Controls use min-block-size, never fixed height.
- Letter-spacing is 0 and uppercase transforms are off for Bangla
  and Arabic script. Tracking applies to Latin uppercase labels
  only, and this slice has none.
- Every user-facing string is a whole template with named
  placeholders, overridable per locale: count lines, scope,
  trigger label and name, sort label, option labels and
  descriptions, disabled reasons, sponsored and stale lines,
  announcements. No literals outside defaults tables, no fragment
  concatenation. Built-in defaults are English; Bangla defaults
  ship only as reviewed Bengali script, never Banglish or
  machine-guessed text. This spec therefore specifies template
  keys and placeholders, not Bangla copy.
- Query, category, sponsor and seller names inside scope and
  disclosure sentences are host content: escaped data,
  bidi-isolated where they sit inside a sentence. The surface
  displays submitted text verbatim and never presents a folded
  form as what the shopper typed.

### 9.3 RTL

- Logical properties everywhere; the layout mirrors by
  construction: count and sort swap sides, the trigger and sort
  split row mirrors, badge anchoring follows inline-end, notice
  icons sit at inline-start. No physical left or right in
  component CSS.
- Icon flip registry for this slice: `sort` flips (bars anchor at
  reading-start, arrow at reading-end, per the delivered
  core-actions body); `filter`, `chevron-down`, `info-circle`,
  `warning-triangle`, `error-cross` and `refresh` keep. The
  chevron stays a down chevron in both directions. See conflict
  C6 for the stale manifest and pattern entries.
- Bidi isolation for every count inside a sentence, the scope
  phrase, sponsor names and option labels containing numerals or
  Latin fragments. Price-basis descriptions keep their numeric
  order in RTL. The native select popup follows the document
  direction; option order is host order in both directions.
- Keyboard: the select and button use native models, which the
  platform localises; no arrow keys are intercepted by either
  component, so there is no direction to get wrong. Tab order
  equals DOM order equals visual order in both directions.

## 10. Dark, forced-colors, reduced motion

### 10.1 Dark mode

Token values come from `colour-dark-cvd.md`; the same token names
serve both themes and no dark-only token name is introduced. The
sticky bar is `--bz-surface-raised` on the dark lightness ladder
(inset, muted, bg, surface, raised, overlay), solid, with the
`--bz-border` edge and the dark `--bz-shadow-sticky-bottom` value.
Select and trigger fills are `--bz-surface`; disabled fill
`--bz-surface-muted`; badge, notices and error lines use the same
pairs as light. Precedence: theme attribute, then host tokens,
then OS preference; the alias block carries the dark media query
so a standalone component with no host tokens still renders dark
correctly, and `color-scheme` follows (section 6.2). Selected,
sponsored, stale and error states keep their non-colour cues
(weight, label, icon shape, position) per the redundant-encoding
law. CVD confusable pairs are never the only distinction between
sort, filter, sponsored and stale meanings; words and shapes carry
them.

### 10.2 Forced-colors

Every component ships a forced-colors block using the closed
system-colour vocabulary (`Canvas`, `CanvasText`, `ButtonFace`,
`ButtonText`, `ButtonBorder`, `Field`, `FieldText`, `LinkText`,
`Highlight`, `HighlightText`, `GrayText`, `Mark`, `MarkText`).
`forced-color-adjust: none` is banned in this slice with no
exceptions. Focus is a `Highlight` outline, never shadow-only;
shadows are removed and borders carry every boundary.

| Region | Forced-colors treatment |
|---|---|
| Sticky toolbar bar | `Canvas` bar, 1px `ButtonBorder` block-end edge, shadow removed |
| Count and scope text | `CanvasText`; figure weight retained |
| Filter trigger | `ButtonFace` fill, `ButtonText` label and icon, 1px `ButtonBorder` |
| Active count badge | `Highlight` fill, `HighlightText` figure, 1px `Highlight` border; exact count still in the name |
| Sort select | `Field` fill, `FieldText` value, 1px `ButtonBorder`; sort icon and chevron `CanvasText` |
| Sort label, hint | `CanvasText` |
| Disabled control or option | `GrayText` value and boundary, `Canvas` fill; reason text `CanvasText` at full strength |
| Notice lines | `Canvas` fill, 1px `CanvasText` border (2px for error), icon shape plus kind words carry severity |
| Sponsored disclosure | As notice lines; per-card sponsored chip bordered `CanvasText` with its text |
| Spinner | Static arc in `CanvasText`; status text carries the meaning |
| Focus, external | `outline: 3px solid Highlight; outline-offset: 2px` |
| Error select | 2px `CanvasText` boundary plus error icon and words; `Mark` is never spent on error |

### 10.3 Reduced motion

Section 7.3 is the whole contract: durations collapse, press scale
and spinner rotation are removed, scroll is instant, end states
are identical in geometry, focus and labels. Low-end degradation
removes cost, never access: the same count truth, sort labels,
sponsored disclosure and stale facts at every level. Loss order
follows the pattern spec: prefetch, animation, image resolution,
illustration detail; information is never the thing degraded.

## 11. Accessibility contract

### 11.1 Roles, names, structure

- Native element first: button for the trigger, native select for
  sort. ARIA fills gaps only; `aria-owns` is banned library-wide
  and activedescendant does not exist in this slice. The toolbar
  is a labelled group, not a `toolbar` role (section 6.1).
- Sort accessible name: the label template, with the current value
  announced by the native select semantics. Where the label is
  visually hidden below shell 768, the name still begins with the
  label and contains the visible value text, preserving
  label-in-name for voice control. No aria-label duplicates
  visible text; the label element association is in-root, and
  IDREFs never cross the shadow boundary.
- Trigger name: plain label, or label plus exact active count
  (section 6.3). The badge is `aria-hidden`; the count is never
  announced twice and never only as `99+`.
- Count, scope, sponsored disclosure, stale state and sort
  description are real text in reading order, not aria-label
  overrides. Decorative icons are aria-hidden and focusable false;
  meaning is always paired with words.
- Heading structure is the host's: the toolbar contains no
  heading, and the count line is not a heading. Programmatic focus
  to the results heading after recovery actions uses the seat-7
  mechanism; headings never carry `tabindex="0"` in normal order.

### 11.2 Keyboard and focus

- Tab order equals DOM order: filter trigger (where present), then
  sort select, then chips, then grid. Two tab stops in the
  toolbar at most; the count is not focusable. No positive
  tabindex anywhere.
- The select keyboard model is the platform's: arrows, type-ahead,
  Space and Enter to open and commit, Escape to dismiss the popup
  without change. The component intercepts no keys. Selection
  commits on the native change event; where a platform commits on
  arrow keys with the popup closed, that commit is a real sort
  change and follows section 8.1, because the shopper caused it.
- Focus is never lost to body by the library's own doing. Sort
  change keeps focus on the select; sheet close returns focus to
  the trigger; chip removal follows the filter spec chain; error
  retry success lands on the results heading; a control disabled
  while focused follows section 7.1. Patch-in-place rendering
  keeps the focused node identical across count and option
  updates.
- Sticky chrome never obscures a focused element: scroll padding
  per section 6.4, verified by keyboard traversal with bounding
  box intersection checks (ST-06). The focus ring footprint is
  5px and is never clipped by the bar, the row, or the full-bleed
  breakout at any tested width.

### 11.3 Announcements

One polite live region, host-owned, outside the busy results
region. One announcement per shopper action, page-wide, from whole
templates with named placeholders:

- Sort change settled: new sort label, count and scope, short
  form. If the count line already changed in reading order, the
  announcement is the short form, not a duplicate paragraph.
- Filter apply, chip removal, category change: new count and
  scope, including zero results from an action.
- Refresh failure: what failed, that shown results are previous,
  once, polite. Assertive is reserved for blocking errors with no
  visible path; a failed sort with the old order intact is not
  one.
- Not announced: sponsored presence (persistent text), typing,
  badge count changes, first-load zero, pending entry. Stale-to-
  fresh resolution announces only when the count changed.
- Repeat announcements use clear-then-set so identical consecutive
  results still announce. Accessible numeral system matches the
  visible text.

### 11.4 Form association

`bz-sort-select` is form-associated: `static formAssociated =
true`, `attachInternals()`, `setFormValue` with the canonical
value, `setValidity` anchored to the internal select, and reset,
disabled and restore callbacks. Inside a host form it submits,
resets and validates like a native control; reset restores the
host-declared initial `value`, never a component default. An
external label names the host through internals, from the same
string source as the internal label. Where `ElementInternals` is
unavailable the component still renders, validates visually and
emits its change event; it never throws. `bz-results-toolbar` is
not form-associated: count and filter state are URL and host
state, not submitted form values, and no internal control leaks a
form name to a host form.

## 12. API

Grammar per Phase 1: closed attribute types with one copied parser
per type, boolean presence-only, selection always `value`,
identity always entity id echoed in events, state attributes
`disabled` / `loading` / `error`, `kind` for kind enums, every
attribute has a camelCase property with pre-upgrade capture,
controlled state, named slots only, private internals. Invalid
data renders unavailable or error, never zero and never a default
choice. Only presentational and mechanical defaults exist.
Events are `bz-entity-verb`, literal names only, `bubbles` and
`composed`, identity first and unlocalised in every payload,
change events carry `value` and `previousValue`, no-op suppression
everywhere, cancelable only where the host may veto. No event
detail contains localised strings, prices or user data.

### 12.1 `bz-sort-select` attributes and properties

| Attribute | Property | Type | Default | Meaning |
|---|---|---|---|---|
| `value` | `value` | canonical or `custom-` string | none | Controlled selected sort. Absent or not among options renders error state |
| `options` | `options` | JSON array / array of option objects | none | Menu data, section 12.2. Absent renders unavailable |
| `label` | `label` | string template | catalog | Visible and accessible label, for example "Sort by" |
| `hint-placement` | `hintPlacement` | enum `inline` / `external` | `inline` | Description rendering, section 6.2. Toolbar recipe sets `external` |
| `name` | `name` | string | none | Form field name; absent means not submitted |
| `required` | `required` | boolean presence | absent | Form validity requires a valid selected value |
| `disabled` | `disabled` | boolean presence | absent | Whole-control disabled, section 7.1 |
| `disabled-reason` | `disabledReason` | string | none | Visible reason words; required with `disabled` on a results surface |
| `loading` | `loading` | boolean presence | absent | Sort fetch in flight; control stays operable |
| `error` | `error` | string code | none | Error state; code selects the host template, section 12.4 |
| `numerals` | `numerals` | enum `latn` / `beng` | locale-derived | Numerals in labels and descriptions |
| `motion` | `motion` | enum `system` / `reduce` | `system` | Host motion override |
| `theme` | `theme` | enum `system` / `light` / `dark` | `system` | Standalone theme precedence |

Methods: `focus()` delegates to the internal select;
`checkValidity()` and `reportValidity()` follow the form
association contract. Read-only derived property:
`selectedOption` (the option object for `value`, or `null`).
No slots: option content is data, never slotted markup, because
the native popup owns rendering.

### 12.2 Option object schema

```text
options: [
  { value: "relevance",   label: "Relevance",
    description: "..." },
  { value: "price-asc",   label: "Price: low to high",
    description: "Item price only. Coupons and EMI are excluded.",
    priceBasis: "item" },
  { value: "rating",      label: "Top rated, weighted",
    description: "...", disabled: true, reason: "..." }
]
```

- `value`: canonical value or `custom-` extension (section 2.3),
  stable and unlocalised. Duplicate values make the whole menu
  invalid and render the error state rather than a partial menu.
- `label`: whole host-localised string naming the actual key
  (section 2.1). Required; an option without a label is invalid
  data and renders the menu error state.
- `description`: whole host string. Required for `best-selling`,
  `price-asc`, `price-desc`, `rating`, every `custom-` value, and
  for `relevance` when curated or personalised. Missing where
  required disables that option with the unavailable reason, and
  errors the control if it is selected (section 2.3 rule applied
  uniformly).
- `priceBasis`: `item` or `landed`, price options only, both
  price options equal (section 2.1). Structured so the validator
  and acceptance checks can assert the basis the description
  claims; the component renders words, the host owns the maths.
- `disabled` with `reason`: unavailable sort, section 2.4.
  `disabled` without `reason` renders enabled and fails showcase
  validation; the component never invents a reason.

### 12.3 `bz-results-toolbar` attributes and properties

| Attribute | Property | Type | Default | Meaning |
|---|---|---|---|---|
| `count` | `count` | count int, at least 0 | none | Host result count; read only in `exact` and `approximate` states |
| `count-state` | `countState` | enum `exact` / `approximate` / `pending` / `unavailable` | `unavailable` | Count line state, section 4 |
| `scope` | `scope` | string | none | What was counted, host words; required for a numbered line unless the template carries it |
| `active-filter-count` | `activeFilterCount` | count int | none | Applied facets; absent means unknown, zero means none |
| `filter-trigger` | `filterTrigger` | boolean presence | absent | Render the trigger; host sets it below shell 1024 where facets exist |
| `filter-expanded` | `filterExpanded` | boolean presence | absent | Mirrors sheet open state into `aria-expanded` |
| `filter-disabled` | `filterDisabled` | boolean presence | absent | Trigger disabled with reason in the notice stack |
| `sponsored` | `sponsored` | boolean presence | absent | Sponsored items present in the current batch |
| `sponsored-count` | `sponsoredCount` | count int | none | Sponsored items in this batch; absent with `sponsored` means presence without a number |
| `sponsored-scope` | `sponsoredScope` | enum `relevance` / `curated` | none | Placement the disclosure names; required with `sponsored` |
| `stale` | `stale` | boolean presence | absent | Shown results are from the previous state |
| `numerals` | `numerals` | enum `latn` / `beng` | locale-derived | Prose count numerals |
| `motion`, `theme` | same | enum | `system` | As sort select |

Validation: `exact` or `approximate` without a valid `count`, or
without scope or a host count template, renders the unavailable
line. `pending` and `unavailable` ignore `count` entirely.
`sponsored-count` above zero implies presence; `sponsored-count`
of zero beside `sponsored` is contradictory data and renders the
presence-without-number line, suppressing the number rather than
the disclosure. `sponsored` without `sponsored-scope` renders the
generic presence line and fails showcase validation. Negative or
non-integer counts are invalid data and render as absent, never
as zero.

Named slot: `sort`, for the slotted `bz-sort-select`. No default
slot, no actions slot, no view-toggle slot. Sort fallback content
is empty: a toolbar with no slotted sort renders count and
trigger only, and the results recipe treats the omission as a
host defect. Read-only derived properties: `countText` is not
exposed; hosts announce from their own state and templates, so
there is one source of announcement wording.

### 12.4 Templates and error codes

String tiers per Phase 1: `strings` property catalog, then label
attributes, then built-in English defaults. Whole templates with
named placeholders, never fragments. Template keys:

- Sort: `label-sort`, `label-sort-unavailable`,
  `label-disabled-option` (`{label}`, `{reason}`),
  `label-sort-error`, `announce-sort` (`{sort}`, `{count}`,
  `{scope}`).
- Toolbar: `label-toolbar`, `label-count` (`{count}`, `{scope}`),
  `label-count-approx` (`{count}`, `{scope}`),
  `label-count-pending`, `label-count-unavailable`,
  `label-filter`, `label-filter-active` (`{n}`),
  `label-sponsored` (`{n}`), `label-sponsored-unknown`,
  `label-stale`, `label-error` and `label-retry` for the host
  notice line.

Error codes are structured and locale-independent; copy resolves
from codes through the catalog. Sort error codes: `invalid-value`
(value not among options), `invalid-options` (schema failure),
`fetch-failed` (host sort request failed, previous order kept).
The `error` attribute carries the code; the rendered words come
from the host template for that code, falling back to the catalog
generic. Codes never change when copy or language changes.

### 12.5 Events

| Event | Emitter | Cancelable | Detail |
|---|---|---|---|
| `bz-sort-change` | `bz-sort-select` | no | `{ value, previousValue, origin: "select" }` |
| `bz-filter-open` | `bz-results-toolbar` trigger; `bz-filter-panel` for programmatic opens | yes, from the trigger | `{ origin: "trigger" or "programmatic", activeFilterCount }` with the count `null` when unknown |

- `bz-sort-change` fires once per committed choice, never for
  re-selecting the current value, never on patch, popstate or
  programmatic `value` sets. It is not cancelable: the controlled
  echo is the host's veto (section 8.1), and Phase 1 reserves
  cancelable for toggle, vote, dismiss, drawer-close and submit.
- `bz-filter-open` from the trigger is the cancelable gate before
  the sheet exists; one emission total per open (section 8.2).
  The toolbar never re-emits sort changes and emits no count,
  sponsored or stale lifecycle events.
- Paired ordering: sort change before any host fetch resolves;
  filter-open before sheet focus moves; announcements after the
  state they describe has rendered.

### 12.6 Host recipe (Patterns, normative for showcase)

The host composition that appliers demonstrate and the browser
check exercises: shell establishes `bz-shell` and `bz-results`
containers and publishes `--bz-gutter`, `--bz-header-h-compact`,
`--bz-toolbar-h` and the extended `--bz-scroll-pad-top`; toolbar
with count data, trigger below shell 1024, slotted sort with
`hint-placement="external"`; chips below the toolbar; notice stack
in section 6.5 order fed from the same host state; grid; one
polite live region outside the busy region. URL grammar per the
pattern spec section 11, with `sort` omitted at the surface
default. Showcase demo data follows the honest demo-data charter:
fictional data labelled, exact arithmetic, sponsored fixtures
labelled as sponsored with a fictional sponsor name, no
real-looking complete identifiers.

## 13. Showcase fixtures and migration

Fixtures, each declaring its interactions for the browser-check
manifest so no control ships unexercised: full canonical menu;
subset menu; custom sort with description; custom sort without
description (disabled option); unavailable sort with reason;
invalid value error; absent options unavailable; price basis item
and landed; best-selling with metric and window; count exact,
approximate, pending, unavailable, zero and singular; count
without scope; sponsored in relevance with count, with presence
only, and absent; explicit sort with sponsored removed; stale
refresh and failed sort with revert; trigger badge absent, zero,
exact, capped and unknown; no-facets surface without trigger;
desktop in-flow toolbar; Bangla labels with Bengali prose counts;
RTL mirror; dark; forced-colors simulation labelled as simulation;
reduced motion. Fictional-data disclosure on every fixture.

Migration from the legacy `sort-select.js`, breaking, no shims
inside the component:

| Legacy | Replacement |
|---|---|
| Built-in default options and `relevance` value default | Host-supplied `options` and `value`; absent renders unavailable or error |
| Pill radius, text chevron glyph | `--bz-radius-md`, icon keys `sort` and `chevron-down` |
| Full re-render on attribute change, focus dropped | Render once, patch in place, delegates focus |
| `bz-sort-change` detail `{ value }` | `{ value, previousValue, origin }`, additive |
| `label` attribute only | Template catalog plus label attributes, section 12.4 |
| No form association | Form-associated with internals, section 11.4 |
| No toolbar component | `bz-results-toolbar` owns count, trigger and sticky row |

## 14. Acceptance checks for appliers

Measurable; each check names its method. Static validator, browser
matrix (mobile and desktop, light, dark, Bangla, RTL,
forced-colors, reduced-motion, small-mobile, system-dark) and
fixture assertions per the Phase 1 verification plan. Zero console
errors, zero network beyond same-origin files, zero emoji in
source and rendered scans.

Geometry and sticky behaviour:

- ST-01. At shell containers 320, 390, 767, 768, 1023 and 1024 the
  toolbar renders two-row sticky, two-row sticky, two-row sticky,
  one-row sticky, one-row sticky and one-row in-flow respectively,
  min-block-sizes 96, 96, 96, 64, 64 and 64px, measured from
  rendered boxes; the trigger is present below 1024 and absent at
  1024; exactly one sort control exists at every width.
- ST-02. Every interactive target measures at least 44px block
  size; trigger and select measure 48px; select value text
  computes to at least 16px; badge measures 20px block size and
  never expands the row.
- ST-03. No grid/list toggle, view parameter or `grid-view` /
  `list` icon renders on the results surface at any width.
- ST-04. Sticky proof: scrolled to mid-grid at 390 and 768 shell
  widths, the toolbar top edge sits exactly at
  `--bz-header-h-compact`, the bar background is solid (computed
  colour opaque, no backdrop filter), and cards are not visible
  in the gutter margins beside the bar. At 1024 the toolbar
  scrolls away with content and the sidebar sticks instead.
- ST-05. No horizontal page overflow at container widths 280, 320,
  360, 390, 768, 1024 and 1440, in English and Bangla, LTR and
  RTL, at 100 and 200 percent text zoom; the count figure and the
  approximate word are never truncated.
- ST-06. Keyboard traversal of trigger, sort, chips and the first
  two grid rows never leaves a focused element under the header,
  the sticky toolbar or the bottom bar, verified by bounding box
  intersection at mobile and desktop widths; the 5px focus
  footprint is unclipped in every cell.

Vocabulary, sponsored and count honesty:

- ST-07. Fixtures with absent options, empty options, duplicate
  values, a label-less option, mismatched price bases and an
  invalid selected value render respectively unavailable,
  unavailable, menu error, menu error, menu error and control
  error. None renders a default option, the first option, or demo
  data.
- ST-08. Each canonical value's fixture label and description name
  its key per section 2.1: best-selling states metric and window
  with no "popular" label anywhere in the fixture set, price
  states basis and the coupons-and-EMI exclusion, rating states
  weighting, curated relevance states curated order. A custom
  value without a description renders disabled with reason, and
  selected renders error.
- ST-09. Unavailable sort fixture: the option is present in the
  native popup, disabled, with the reason in its text; choosing
  every enabled option emits exactly one `bz-sort-change` each
  with correct `value` and `previousValue`; re-selecting the
  current value emits nothing.
- ST-10. Count fixtures: exact renders lakh-grouped with scope;
  approximate renders the approximate word and no exact range or
  progress affordance anywhere on the surface; pending renders no
  numeral in the line at any sampled moment and the spinner only
  after 400ms; unavailable renders no numeral; zero renders the
  zero template with sort and trigger enabled; count without
  scope or template renders unavailable. Grouping asserted on a
  seven-figure fixture in both numeral systems.
- ST-11. Sponsored fixtures: relevance batch shows per-card chip
  before title in DOM order plus the disclosure line with batch
  count; presence-only fixture shows the unnumbered line; no
  sponsored items renders no line; switching to `price-asc`
  removes sponsored insertions in the same commit as the sort
  change; the result count excludes non-organic sponsored items;
  density cap of 4 per 24 and 1 per row holds; a sponsored item
  without a sponsor name does not render.
- ST-12. Stale and failure fixtures: refresh keeps the previous
  grid visible with stale line and pending count, controls
  operable; failure keeps the previous grid and order, shows the
  error line with retry, reverts a failed optimistic sort value,
  and announces once. Toast carries none of it.
- ST-13. Badge fixtures: absent count, zero, 1, 99, 100 and
  invalid render no badge, no badge, exact, exact, capped visual
  with exact name, and no badge with plain name respectively;
  draft sheet edits never move the badge.

Interaction, focus and announcements:

- ST-14. Host recipe audit: no fixture or showcase state combines
  an explicit sort with sponsored insertions, a stale grid with
  an exact count and no stale line, or a numbered count with no
  scope. The validator fails such fixtures rather than rendering
  them quietly.
- ST-15. Sort change flow: one history entry, page reset to 1,
  instant scroll to results top, focus remains on the select
  (same node identity), one announcement with sort label, count
  and scope; popstate restores value silently with no emission;
  unknown sort in URL renders error state and preserves the
  parameter until a valid choice.
- ST-16. Trigger flow: activation emits one cancelable
  `bz-filter-open`; cancel opens nothing and keeps focus; confirm
  opens the sheet with focus per the filter spec, emits no second
  open event, and close returns focus to the trigger. Clear-all
  on every surface leaves sort value, URL sort parameter and
  select focus untouched.
- ST-17. Controlled contract: a host that withholds the echo sees
  the select revert at end of dispatch; a host that echoes
  optimistically and then fails sees the revert on failure; rapid
  triple sort change settles on the last choice with superseded
  responses changing nothing.
- ST-18. No interaction in the matrix leaves focus on body,
  including option patch while focused, count patch while the
  trigger is focused, disable-while-focused recipe, and
  disconnect-reconnect of either component. Exactly one polite
  announcement per shopper action; first-load zero and sponsored
  presence announce nothing.
- ST-19. Aria snapshots for default, pending, approximate, stale,
  zero, error, sponsored and disabled states in English and
  Bangla; axe pass with the documented rule set; select and
  button keyboard behaviour asserted as native (no intercepted
  keys, no positive tabindex, no `toolbar` role, no `aria-owns`).

Modes and static gates:

- ST-20. Dark pass: token pairs from the canonical dark table
  only, no raw hex outside alias blocks, sticky bar solid,
  `color-scheme: dark` computed on the select host, disclosure
  and count text meet the colour specs' contrast floors.
- ST-21. Forced-colors pass: every region matches the section 10.2
  mapping; sponsored, stale, error, disabled and badge states
  remain identifiable without colour; focus outline visible on
  trigger and select; no `forced-color-adjust: none` in either
  file.
- ST-22. Reduced-motion pass: duration tokens compute to 0ms, no
  animation runs except none, spinner is a static arc, press
  scale absent, sticky geometry and end states identical to full
  motion.
- ST-23. RTL pass: layout mirrors, `sort` icon flips, `filter`,
  `chevron-down` and notice icons keep, counts and scope keep
  numeric order, tab order matches visual order.
- ST-24. Bangla pass: labels grow controls without clipping at 200
  percent text size, prose counts in Bengali numerals under
  `numerals="beng"` with lakh grouping, no letter-spacing or
  uppercase transform on Bangla text, language toggle shifts no
  reserved box.
- ST-25. Static gates: zero emoji codepoints in both component
  files and fixtures; icon keys subset of section 6.6; no raw SVG
  strings accepted as attributes; no viewport-width queries in
  component files; container thresholds subset of the allowlist;
  token names all from the canonical tables; event names literal
  and details matching section 12.5; per-file gzip within the
  manifest tier for each component.

## 15. Conflicts flagged for integration and audit seats

Flagged, not silently resolved. This spec picks a side so appliers
are never blocked; each item needs a recorded ruling from seat 85
(token and registry reconciliation) or audit seat 97.

- C1. **Notices: toolbar-carried versus notice stack.** Phase 1
  sort UX says the toolbar carries sponsored and stale notices;
  the pattern spec puts them in a notice stack below the chips,
  outside the sticky bar. Side taken: pattern. The toolbar owns
  the data and templates; rendering is the non-sticky stack
  (sections 1, 6.5), because a sticky host containing notices
  either grows the bar or unsticks early. Audit to ratify the
  wording so "carries" is not read as "renders inside".
- C2. **Count stacking threshold.** Pattern spec section 6.1
  stacks the count below shell 400; spacing-layout section 11.1
  puts the count in the title row on mobile. Side taken: count
  stacks above the control row below shell 768 (section 6.1), so
  scope text and two 48px controls never share a phone-width row.
  Cost: sticky bar is 96px rather than 64px on phones. Audit may
  restore 400 if scope templates prove short in Bangla fixtures.
- C3. **Visible sort label on mobile.** Pattern spec section 6.3
  requires a visible label naming the control; the split row at
  320-390px cannot carry label, icon, value and chevron without
  truncating the value to uselessness. Side taken: label visible
  at shell 768 and up and standalone, visually hidden below 768
  in the toolbar, name and value preserved (section 6.2).
- C4. **`bz-filter-open` double emission.** Pattern spec section
  12.1 assigns a cancelable `bz-filter-open` to the toolbar;
  filter spec section 11.4 assigns `bz-filter-open` to the panel
  when the sheet opens. Side taken: one emission total per open,
  trigger request is the cancelable gate, panel emits only for
  programmatic opens (section 8.2). The filter applier must
  implement the suppression; audit to ratify.
- C5. **Active count: label text versus badge.** Pattern spec
  section 6.1 puts the active count in the trigger label template;
  filter spec section 3.4 puts a badge on the icon wrapper with
  the exact count in the name. Side taken: filter spec and badges
  grammar (section 6.3); visible label stays the plain word.
- C6. **`sort` icon flip and body.** Icons-core-actions delivers
  bars-plus-arrow with RTL flip; the icon manifest lists an
  up/down pair with keep, and pattern spec section 14.2 says sort
  never flips. Side taken: delivered body wins, `sort` flips
  (sections 6.6, 9.3). Manifest and pattern entries are stale;
  seat 85 reconciles the registry. The same staleness affects the
  info key: delivered status spec names `info-circle`, pattern
  spec uses `info`; this spec uses `info-circle`.
- C7. **Select geometry.** Inputs section 3 specifies 1.5px
  boundary, 10px radius, 14px inline padding and a 20px chevron;
  radius-shadow-elevation and pattern spec section 6.3 specify
  hairline boundary, `--bz-radius-md` (12px) and a 16px chevron.
  Side taken: radius scale and pattern (section 6.2), matching
  the filter spec conflict C5 ruling. Inputs pattern block needs
  the same amendment so replicated CSS does not drift.
- C8. **Focus inner token name.** Colour tables name
  `--bz-focus-inner`; focus-forced-colors names
  `--bz-focus-ring-inner`. Side taken: canonical colour name
  `--bz-focus-inner`, as the pattern and filter specs also took.
  Appliers must not emit both; seat 85 settles the alias.
- C9. **Count badge colour.** Badges-chips paints count badges in
  the sale pair; filter spec section 2.1 paints the active-filter
  badge in primary. Side taken: primary for state counts, sale
  reserved for alert counts (cart, bell). Audit to ratify the
  split or unify, since both are count badges on one surface.
- C10. **Disabled tokens.** Buttons spec introduces
  `--bz-disabled-fill` and `--bz-disabled-text`, absent from both
  canonical colour tables. Side taken: canonical
  `--bz-surface-muted` and `--bz-text-muted` (section 7). Seat 85
  either admits the disabled pair inside the semantic cap or
  strikes it from buttons.
- C11. **Info tokens.** Colour-light carries info tokens while
  design-integration ratifies info as no hue (primary-soft plus
  icon plus kind word), and colour-dark-cvd carries info-text and
  info-tint with no light counterparts in use. Side taken:
  primary-soft and primary-text in both themes (section 6.5);
  this slice consumes no info token. Seat 85 reconciles the
  inventory.
- C12. **Count-state naming.** This spec and the pattern spec use
  `exact` / `approximate` / `pending` / `unavailable`; the filter
  spec apply count uses `pending` / `ready` / `unavailable` with
  a sequence token. Side taken: pattern naming for the toolbar;
  the host maps one backend state to both attributes. Audit may
  unify on one enum across surfaces.
- C13. **Disabled option focusability.** Phase 1 keyboard section
  makes disabled options focusable-with-reason via `aria-disabled`
  in roving groups; a native select cannot focus a disabled
  option. Side taken: native disabled option with the reason in
  its text (sections 6.2, 7.1), the only construction the native
  popup supports. The roving-group rule stands for facet groups.
- C14. **Sticky shadow.** Pattern spec section 6.1 specifies solid
  raised surface plus border with no shadow; radius-shadow-
  elevation section 3 requires shadow elevation on the
  content-facing edge of sticky chrome. Side taken: border plus
  `--bz-shadow-sticky-bottom` (section 6.4), present at rest and
  stuck alike.
- C15. **Press scale and spinner period.** Buttons spec uses press
  scale 0.98 and a 0.8s spinner; motion spec uses 0.97 and
  `--bz-period-spinner` 900ms. Side taken: motion spec values
  (section 7.3), matching the filter spec conflict C6 ruling.
- C16. **Hover boundary.** Pattern spec section 7.5 hovers the
  sort select border to `--bz-border-strong`, which is already
  its resting boundary. Side taken: hover boundary to
  `--bz-primary` with adornments to `--bz-text` (section 7.1), a
  visible step that spends no new token.

## 16. Out of scope and deferred

- Ranking, relevance computation, sales aggregation, rating
  shrinkage, facet counting and sponsored auction logic are host
  services; this spec fixes only how their outputs render and
  what honesty labels they carry.
- The grid/list toggle is deferred under section 5's gate and
  deferred design. Compare tray entry from results cards and
  quick-view are not in v1 and need their own seat rulings.
- Saved sort preferences, per-category default sorts remembered
  across visits, and sort A/B assignment are host features
  requiring their own consent and disclosure design; the URL
  remains the shareable truth regardless.
- The filter sheet, chips row, pagination and load-more are
  sibling specs; this spec guarantees only the trigger contract,
  the count states they share, and that clear-all never resets
  sort.
- Token-count reconciliation (colour budget versus non-colour
  semantics) is seat 85; this spec introduces no new colour tokens
  and one shell-published layout value, `--bz-toolbar-h`.
