# BazaarUI redesign — showcase foundations: colour page

Seat 77 of 100, Phase 2 (design). Design specification only; no product
code is changed by this file. Phase 3 appliers implement against it and
GitHub Actions CI is the only judge.

Slice: how the colour system is presented on the showcase Foundations
colour page — the semantic token table, surface tiers, family rank,
category tints, colour-vision simulation, do/do-not usage, copy-token
interaction, and theme-toggle interplay.

Canonical inputs: `design/colour-light.md` (seat 1, light values),
`design/colour-dark-cvd.md` (seat 2, dark values and CVD system),
`design-integration.md` (canonical-source ruling: seats 1 and 2 own
colour values; every other spec's literals are illustrations), Phase 1
showcase IA (Foundations holds tokens, icons, typography, colour,
motion, accessibility, localisation, honesty; hash-routed, lazily
mounted, global toggles theme/language/numerals/RTL/motion).

Standing law applied throughout: zero emoji anywhere on the page,
including specimens and demo copy; icons by key only, custom inline
SVG, stroke 1.8, `currentColor`; no external assets, fonts, CDNs,
images or tools; token names only in prose and in page code — swatch
values are read from the token at runtime (section 2.3), never typed
into the page; colour is never the only signal; Bangla strings for
every user-facing label, attribute-overridable; RTL logical
properties; touch targets at least 44px.

## 0. Decisions taken in this spec

1. **Both themes, always.** Every token row, specimen and simulation
   on this page shows its light and dark form side by side regardless
   of the showcase shell theme. There is no Light/Dark/Split specimen
   control on this page (contrast the icon contact sheet, seat 23):
   colour is the one foundation where hiding a theme hides the
   subject. The shell theme styles the page chrome only (section 2.2).
2. **Values are resolved, not transcribed.** The page renders swatches
   from the tokens themselves inside theme-pinned probe scopes and
   reads the resolved value back at runtime for display. A value typed
   into page markup would be a second source of truth and would rot;
   a resolved value cannot disagree with what components paint.
3. **Copy copies the name, never the value.** The copy affordance
   copies `--bz-primary` or `var(--bz-primary)`. Copying a resolved
   literal would teach exactly the raw-hex habit the validator bans.
4. **Simulation is computed, not filtered.** CVD specimens are
   computed per token with the seat 2 Machado pipeline in page
   JavaScript and painted as ordinary CSS swatches. An SVG
   `feColorMatrix` filter over the page is rejected: it applies the
   matrix in sRGB space, not linear space, so its output would not
   match the CI contrast matrix, and a page-wide filter would also
   recolour text and chrome that are not under test.
5. **Disputed tokens are shown as disputed.** Where seats 1 and 2
   disagree on the token inventory, the page renders the disagreement
   in a labelled pending group instead of silently picking a winner
   (section 5.3, conflicts in section 19). A foundations page that
   hides an unratified token teaches it as ratified.
6. **Ratios are computed at runtime from declared pairs.** The pair
   list (foreground, background, theme, class, floor) is data; the
   ratio beside it is computed from the resolved token values when
   the page mounts. Typed ratios would go stale the first time a
   value is retuned.

## 1. Route, data source, page anatomy

### 1.1 Route and state

- Route: `#/foundations/colour`. Legacy anchor `#colour` aliases to
  it. The American spelling is not a second route; search synonyms
  (section 3) cover "color" for findability.
- Query state in the hash, so every view is linkable and every CI
  screenshot cell is reproducible:
  `#/foundations/colour?q=sale&group=semantic&sim=deuteranopia&copy=var`
  with parameters `q` (search text), `group` (group filter key or
  `all`), `sim` (`none`, `protanopia`, `deuteranopia`, `tritanopia`,
  `achromatopsia`), `copy` (`name` or `var`). Unknown parameter
  values fall back to the defaults (`q` empty, `group=all`,
  `sim=none`, `copy=var`) and are rewritten out of the URL; they
  never render an error page.
- The page module and its data module are imported lazily when the
  route mounts, keeping their bytes out of the shell/index budget
  (Phase 1 showcase performance budgets).

### 1.2 Data source: one token manifest module

- Location: `showcase/colour-tokens.js`, sibling to the icon
  manifest, plain ES module, no build step. It is the only showcase
  file permitted to contain colour literals, and those literals are
  transcribed once from the canonical tables of seats 1 and 2.
- Each entry carries: `name` (semantic token name), `group` (section
  5.1 key), `role` (one-line role text, English plus Bangla key),
  `kind` (`surface`, `text`, `border`, `fill`, `on`, `tint`,
  `ring`, `scrim`, `star`, `category`), `status` (`ratified` or
  `pending`), and per-theme declared-pair references. Light and dark
  literal values live in the module's theme blocks, mirroring the
  component alias-block pattern: light literals by default, dark
  literals under the dark theme scope.
- Declared contrast pairs are data in the same module: foreground
  token, background token, theme (`light`, `dark`, or both as two
  rows), class (`text` floor 4.5, `non-text` floor 3.0), and an
  optional known-limit note key (the dark on-danger restriction,
  seat 2 section 7.3, is the one current instance).
- Everything countable on the page — token count, per-group counts,
  pair count, minimum declared ratio per theme — is computed from
  this module at render. No count is typed into markup. Adding a
  manifest entry adds its row with zero page edits; removing one
  removes the row and any pair that referenced it fails validation
  (section 18) rather than rendering a dangling row.
- The validator fails if a colour literal appears in the page module
  itself, if a `--bz-p-*` primitive name appears anywhere in showcase
  code, or if the manifest's token set disagrees with the ratified
  inventory without a `pending` status explaining the difference.

### 1.3 Page anatomy, in order

1. **Header band.** Title "Colour", one-line law ("Semantic tokens
   only. Colour is never the only signal. Light and dark are always
   shown together."), computed counts (ratified tokens, pending
   tokens, declared pairs, minimum text ratio and minimum non-text
   ratio per theme), and the manifest path as copyable text.
2. **Toolbar (sticky).** Search, group filter, copy-format selector,
   simulation selector (section 3). Sticky under the shell header;
   height 56px desktop, wraps to two rows at 112px on narrow
   containers (section 13).
3. **Semantic token table** (sections 4 and 5), grouped, with the
   info explainer row and the pending group.
4. **Surface tiers** (section 6): nested-tier diagram, both themes.
5. **Family rank** (section 7): lightness ladders, both themes.
6. **Declared contrast pairs** (section 8).
7. **Category tints** (section 9).
8. **Colour-vision simulation** (section 10).
9. **Do and do not** (section 11).
10. **Host override and forced-colors notes** (short prose block
    with one live specimen each; sections 14 and 17).

Sections 4 to 8 are the reference core and come before simulation
and usage examples: a developer who lands here to copy a token name
must not scroll past specimens to reach the table.

## 2. Theme pinning and runtime value resolution

### 2.1 Probe scopes

- The page contains two theme-pinned scopes: a light scope carrying
  the explicit light theme attribute and a dark scope carrying the
  explicit dark theme attribute, using the same mechanism seat 2
  section 10.1 defines for components (explicit theme beats host
  tokens and OS preference). Every light swatch is painted inside
  the light scope; every dark swatch inside the dark scope. The
  scopes are layout-transparent wrappers (`display: contents` where
  supported, otherwise unstyled block wrappers that carry no
  background of their own), so pinning never paints a panel behind
  the table.
- `color-scheme` is set per scope (`light` in the light scope,
  `dark` in the dark scope) so any native control inside a specimen
  matches its specimen theme, not the shell theme.
- Specimen panels that need a themed backdrop (surface tiers,
  banners, do/do-not mocks) paint their own backdrop from the
  pinned scope's `--bz-bg` or `--bz-surface`; the table itself sits
  on shell chrome so row text stays in the shell theme and remains
  readable in both shell modes.

### 2.2 Shell theme interplay

- The global showcase theme toggle (System/Light/Dark, seat 2
  section 10.2) restyles the shell and this page's chrome: header
  band, toolbar, table text, borders, section headings.
- It never changes, hides, dims or reorders a specimen. Flipping the
  shell theme while on this page must produce a pixel-identical
  specimen area; only chrome pixels change. This is an acceptance
  check (section 18), not an aspiration.
- The page states this in the header band in one sentence, so a
  reviewer in dark shell mode does not mistake the light column for
  a rendering bug: "Specimens always show both themes. The theme
  toggle changes the page frame only."
- OS theme changes under System behave identically: chrome follows,
  specimens do not move. No specimen node is re-created on a theme
  flip; focus, scroll position, search text and simulation selection
  survive (patch in place, Phase 1 law).

### 2.3 Reading values back

- After mount, for each token and each theme, the page reads the
  resolved value from a probe element inside the matching scope
  (computed style of a property the token feeds: background for
  surface/fill/tint/category kinds, color for text/on kinds,
  border-color for border/ring kinds) and displays it under the
  swatch in monospace, in hex notation for opaque values and in
  functional rgb notation with alpha for `--bz-scrim`.
- Lightness L* is computed from the resolved value (CIELAB, D65, per
  seat 2 section 1) and displayed to one decimal beside the value.
  L* is shown because rank and delta-L rules are stated in L*; a
  reader must be able to verify a rank claim from the page.
- If a token does not resolve in a scope (missing literal, typo in
  the manifest), the cell renders the unresolved state: dashed
  `--bz-border-strong` outline swatch with diagonal hatch (custom
  SVG pattern), `error-cross` icon, and the words
  "Token did not resolve" in `--bz-danger-text`. It never renders a
  default colour, a blank cell, or the other theme's value. One
  unresolved cell fails CI (section 18); the state exists so the
  failure is visible to a human, not only to a log.
- Displayed values are text, selectable, but carry no copy button:
  the copyable artefact is the name (decision 3). The value text is
  `dir="ltr"` and bidi-isolated in every locale (section 15).

## 3. Toolbar: search, filter, copy format, simulation selector

All toolbar controls are at least 44px tall, labelled with visible
text (icon plus word, never icon only), keyboard-operable, and state
is reflected in the URL query (section 1.1) without stealing focus
or scrolling on change.

- **Search.** Text input, 16px minimum font size, `search` icon,
  label "Search tokens", placeholder naming examples ("sale, border,
  cat"). Matches token name, group name and role text, case-folded,
  with Bangla and Banglish synonyms from the manifest (for example
  the Bangla word for colour and common misspellings of token names
  resolve to the same rows). Filtering patches rows in place;
  toolbar focus and scroll position are preserved. Result count is
  announced politely ("14 tokens") and shown as text. Zero results
  render the empty state: `empty-generic` scene, heading "No token
  matches", the query echoed, and a "Clear search" button. Search
  never hides the pending group header while a pending row matches.
- **Group filter.** Chip row: All, Surfaces, Text and borders,
  Primary, Sale and saved, Semantic, Star and focus, Category,
  Pending. Chips are toggle buttons with `aria-pressed`; selected
  chip carries check icon (`check`), weight 600 and primary-soft
  fill — never colour alone. One group at a time; All is the
  default. On narrow containers the chip row scrolls horizontally
  with edge fades and 44px targets; it never wraps into a second
  row that pushes the table down mid-read.
- **Copy format.** Segmented control, two options: "Name" and
  "var()". Default `var`, because `var(--bz-primary)` is what a
  developer pastes into CSS. The choice applies to every copy button
  on the page immediately and is announced ("Copy format: var()").
- **Simulation selector.** Segmented radio group: None, Protanopia,
  Deuteranopia, Tritanopia, Achromatopsia. It drives section 10
  only; the token table always shows true colour (decision in
  section 10.1). Each option label is the full word; abbreviations
  are banned because the audience includes reviewers meeting these
  terms for the first time. A one-line explainer under the selector
  states what the selected simulation removes (for example
  "Deuteranopia: green-cone absent; red and green collapse toward
  the same lightness").

## 4. Semantic token table

### 4.1 Columns and geometry (desktop, container at least 1024px)

A real table with caption "Semantic colour tokens, light and dark",
column headers with `scope="col"`, group header rows spanning all
columns, and row headers (`scope="row"`) on the token name cell.
Columns, inline-start to inline-end:

| Column | Width | Content |
|---|---:|---|
| Token | 232px | Token name, monospace, 14px, weight 600, `--bz-text`; copy button under or beside it |
| Role | min 240px, flexible | Role text, 14px/1.45, `--bz-text`; usage limit line in `--bz-text-muted` where one exists |
| Light | 148px | Light swatch plus resolved value and L* |
| Dark | 148px | Dark swatch plus resolved value and L* |
| Declared pairs | 200px | Pair summary chips (section 4.4) |

- Row minimum height 76px; cell padding 12px block, 16px inline.
  Group header row height 44px, `--bz-surface-muted` fill in shell
  theme, group name 13px weight 700 uppercase-tracked (Latin only;
  Bangla group names are never uppercased or tracked, section 15),
  computed row count at inline-end.
- Row separators are 1px `--bz-border` hairlines. The table frame is
  1px `--bz-border-strong` with 12px radius; the frame is a boundary
  a reader must find, so it takes the strong border.
- The Light and Dark column headers carry a small pinned specimen
  chip (24px square of that theme's `--bz-surface` with its
  `--bz-border-strong` ring) plus the word Light or Dark, so the
  columns are identified by word and chip together, never by swatch
  lightness alone.

### 4.2 Swatch anatomy by token kind

Every swatch is 72px wide by 48px tall on desktop, 8px radius, 1px
inset ring in the pinned theme's `--bz-border-strong` (so a near-
white light surface and a near-black dark surface both have a findable
edge), and is `aria-hidden`: the token name, role and value text carry
the information (section 16). What is painted inside depends on kind,
because a flat chip misrepresents half the system:

- `surface`, `fill`, `tint`, `category`: flat fill of the token. Tint
  and category swatches additionally carry a centred 14px sample
  word ("Aa") in `--bz-text` of the pinned theme, proving text sits
  on them. Fill swatches for semantic families carry their family
  icon in the matching on-token colour: `check-disc-fill` on
  success, `warning-triangle-fill` on warning, `error-cross` on
  danger, `heart-fill` on saved, `percent` on sale, `check` on
  primary. Icon size 20px, centred.
- `text`: the token as text, not as a block. Sample word "Aa" at
  20px weight 600 plus a 12px line "Price and label" (Bangla
  equivalent in Bangla mode) in the token colour, on the pinned
  theme's `--bz-surface` backdrop inside the swatch frame. A text
  token shown as a solid block would invite using it as a fill.
- `on`: sample word "Aa" in the on-token on its own fill token as
  the swatch backdrop (on-primary on primary, on-warning on warning,
  and so on). The pairing is the meaning; the swatch must show it.
- `border`: a 3px horizontal rule in the token across the swatch
  centre on `--bz-surface`, plus a 24px square outline in the token
  at inline-end, showing both divider and boundary uses.
  `--bz-border` rows carry the role limit "Decorative only. Never a
  control boundary." in the role column, not only in prose elsewhere.
- `ring` (focus tokens): a mock button outline — 40px by 24px rounded
  rectangle in `--bz-surface` with the double ring drawn at true
  geometry (2px inner, 3px outer per seat 7; conflict noted in
  section 19) using both focus tokens of the pinned theme. The two
  focus rows show the identical mock; each row's name is the
  difference, which is the honest presentation of a pair that only
  works together.
- `star`: a 24px `star-fill` glyph in `--bz-accent` with
  `--bz-star-stroke` outline on `--bz-surface`, beside a 24px empty
  `star` in `--bz-border-strong`. The accent row and the star-stroke
  row show the same specimen; the role text carries the rationing
  law ("Stars and rating histogram only. Nothing else, ever.").
- `scrim`: the scrim painted over a custom SVG checkerboard (8px
  squares, two neutral steps from the pinned theme's surface tiers)
  with a centred `--bz-surface-overlay` card silhouette (32px by
  20px, 4px radius), showing translucency and the overlay edge
  together. Alpha is displayed in the value line.

Under each swatch: resolved value (monospace 12px) and "L* " plus
one-decimal lightness (12px, `--bz-text-muted`), on one line where
they fit, stacked where they do not. Value text is shell-theme
`--bz-text` on chrome, never painted inside the swatch, so it stays
readable whatever the token colour is.

### 4.3 Row states

- **Hover** (fine pointers only): row background shifts to shell
  `--bz-surface-muted`; the copy button, always visible, gains its
  border. Hover reveals nothing that is not already visible; touch
  and keyboard users lose nothing.
- **Focus within**: the copy button shows the standard double focus
  ring. The row itself is not focusable and not clickable; the copy
  button is the row's only action, labelled "Copy --bz-primary"
  (full token name in the accessible name, section 12).
- **Filtered out**: rows are removed from layout and from the
  accessibility tree together (`hidden`), never opacity-dimmed.
  Group headers with zero visible rows are hidden with them.
- **Pending** (section 5.3): row carries a "Pending ratification"
  chip (warning-triangle icon plus words, `--bz-warning-tint` fill,
  `--bz-warning-text` text and edge) and no copy button; the copy
  cell instead reads "Do not use yet" in `--bz-text-muted`.
- **Unresolved**: section 2.3 state, per theme cell independently.

### 4.4 Declared-pairs cell

- One chip per declared pair involving this token, capped at four
  chips plus a "+N more" button that filters section 8 to this token
  and scrolls to it. Chip text: partner token short name, theme
  letter pair ("L" / "D" as words "Light" / "Dark" in the accessible
  name; the visible chip uses a 12px sun/moon-free text label "light"
  or "dark" in full — abbreviations were rejected for the same reason
  as in section 3), computed ratio to two decimals, and verdict word
  "Pass" with `check` icon or "Fail" with `error-cross` icon.
  Verdict is never colour alone; a passing chip is neutral
  (`--bz-surface-muted`, `--bz-text`), a failing chip is danger-tint
  with danger-text, and the word carries the meaning in greyscale.
- Known-limit pairs (dark on-danger) show the verdict "Non-text
  only" with `warning-triangle` icon instead of Pass/Fail, matching
  seat 2 section 7.3: the page must not present a restricted pair as
  an ordinary pass.
- A token with no declared pair (category tints pair through their
  text-on-tint rows in section 9; scrim pairs with nothing) shows
  the words "No declared pair" plus the reason from the manifest
  ("Backdrop only; no text sits on scrim"). An empty cell is banned:
  empty reads as missing data.

## 5. Token inventory as presented

### 5.1 Groups and ratified rows

Group order is reading order for a developer: surfaces first (the
canvas), then text and borders (the ink), then families in rank
order (section 7), then star/focus/scrim (the exceptions), then
category. The ratified inventory is seat 1's 41 semantic colour
tokens; dark values come from seat 2's table mapped onto seat 1
names (section 19 records the mapping conflicts).

- **Surfaces (6):** `--bz-bg`, `--bz-surface`, `--bz-surface-muted`,
  `--bz-surface-inset`, `--bz-surface-raised`,
  `--bz-surface-overlay`.
- **Text and borders (4):** `--bz-text`, `--bz-text-muted`,
  `--bz-border`, `--bz-border-strong`.
- **Primary (5):** `--bz-primary`, `--bz-primary-hover`,
  `--bz-on-primary`, `--bz-primary-soft`, `--bz-primary-text`.
- **Sale and saved (3):** `--bz-sale`, `--bz-on-sale`, `--bz-saved`.
- **Semantic (12):** success, warning and danger, each as fill,
  `-text`, `on-` and `-tint` (`--bz-success`, `--bz-success-text`,
  `--bz-on-success`, `--bz-success-tint`, and the warning and danger
  equivalents).
- **Star, focus and scrim (5):** `--bz-accent`, `--bz-star-stroke`,
  `--bz-focus-ring`, `--bz-focus-inner`, `--bz-scrim`.
- **Category (6):** `--bz-cat-1` to `--bz-cat-6`.

Role text for each row is the canonical role from seats 1 and 2,
shortened to one line plus a limit line where a ban exists (accent,
border, sale viewport budget, price-is-text-colour). The page does
not paraphrase a ban into softer language.

### 5.2 The info explainer row

Info has no tokens in the ratified inventory (seat 1 decision 1).
The Semantic group ends with a non-token explainer row, visually
distinct (dashed frame, no swatch pair): `info-circle` icon, heading
"Info has no hue and no tokens", body naming the recipe —
`--bz-primary-soft` surface, `--bz-primary-text` heading and edge,
`--bz-text` body, icon shape first and kind word second — and a live
mini banner specimen in each pinned theme. The row has no copy
button; instead, two copy buttons for the two recipe tokens. This
row exists because "where is info blue" is the first question every
reviewer asks, and the answer must be on the page, not in a spec
they have not opened.

### 5.3 Pending group

Seat 2's dark table defines six tokens seat 1's light table does not:
`--bz-sale-soft`, `--bz-sale-text`, `--bz-saved-soft`,
`--bz-saved-text`, `--bz-info-text`, `--bz-info-tint`. Until seat 85
and audit seat 97 ratify the inventory (section 19), these render in
a final group, "Pending ratification", with dark swatch and resolved
dark value shown, light cell reading "No light value ratified", the
pending chip, and no copy button (section 4.3). The group header
states the budget consequence in words: ratifying all six takes the
colour count from 41 to 47 and requires retirements or a cap ruling
inside the 52 semantic cap. When ratification lands, appliers move
rows into their families and delete this group; the page code does
not change, only manifest status fields do.

## 6. Surface tiers presentation

- A nested diagram per theme, side by side: six concentric rounded
  rectangles, outermost `--bz-bg`, then `--bz-surface`, then
  `--bz-surface-muted`, then `--bz-surface-inset` as a well, with
  `--bz-surface-raised` and `--bz-surface-overlay` shown as two
  overlapping cards offset toward inline-end above the nest, each
  with its true border and shadow level. Each tier is labelled with
  token name, resolved L*, and one use word ("Page", "Card",
  "Quiet band", "Well", "Raised card", "Modal"). Labels sit on the
  tier they name, in that theme's `--bz-text`, 12px, so the diagram
  is also a text-on-tier proof.
- Diagram geometry: each panel 100 percent of its column, minimum
  height 280px desktop, 240px mobile; tier insets 16px; corner radii
  step down 16/12/12/8px outer to inner; raised and overlay cards
  120px by 72px minimum. Panels stack vertically below 720px
  container width, light first in reading order in both directions
  (section 15).
- Under the diagram, the elevation rule in words, per theme, because
  the direction differs: light elevation lightens toward overlay
  with shadow and border carrying the last steps; dark elevation is
  a lightness ladder with a minimum step, shadow never the only
  separator, overlay edge always `--bz-border-strong`. The
  `--bz-surface-muted` direction reversal between themes (darker
  than surface in light, lighter in dark) is called out explicitly
  with both L* values computed live; it is the single most
  mis-implemented tier relationship.
- A tier strip under the diagram: six 48px-tall blocks in tier
  order per theme, widths equal, each labelled with name and L*,
  making the monotonic ladder (or its light-theme near-flat top)
  visible as a sequence, not only as a nest.

## 7. Family rank presentation

- Two ladders, light and dark, side by side (stacked on mobile):
  one row per family fill — marigold star, warning, success, danger,
  primary, saved, sale — ordered lightest to darkest by resolved L*
  in that theme, computed at render, never hard-coded order. Each
  row: rank number, family name, 96px by 32px fill swatch with its
  family icon in the on-token colour, resolved L*, and delta-L to
  the next row down.
- Rows whose adjacent delta-L falls below the applicable floor
  (alternative-state floor 12 light / 10 dark; below 8 banned for
  alternative states) carry an exemption marker: `info-circle` icon
  plus the words "Exemption" and its identifier (light exemptions
  from seat 1 section 6; dark E1 to E7 from seat 2 section 8.3),
  linking to the exemption list under the simulation section. The
  ladder must not look cleaner than the system is.
- The three cross-theme inequalities are stated as checked claims
  under the ladders, computed live with pass/fail words: primary
  darker and bluer than success; sale darker and bluer than danger;
  warning distinct from marigold by the stated delta-L. If a retune
  breaks one, the page shows Fail in words; it does not silently
  reorder to hide it.
- Honest note, verbatim intent from seat 2 section 6.3: the pale top
  of the dark ladder (success, saved) is the price of delta-L
  separation and is an owner design verdict, not a CI fact. The page
  says so beside the dark ladder.

## 8. Declared contrast pairs presentation

- A table: Foreground (name plus 24px swatch), Background (name plus
  24px swatch), Theme, Class and floor, Computed ratio, Verdict.
  Ratios computed at runtime from resolved values (decision 6),
  shown to two decimals. Verdict words: Pass, Fail, or Non-text only
  (known-limit), each with its icon (`check`, `error-cross`,
  `warning-triangle`); verdict cell colour is redundant encoding
  only.
- Default sort: by theme, then class, then ratio ascending, so the
  tightest pairs — the ones a retune breaks first — are at the top.
  Column headers are sort buttons with `aria-sort`; sorting patches
  rows in place and preserves focus on the header button.
- A token filter line above the table mirrors section 4.4's "+N
  more" target: when active it reads "Pairs involving --bz-sale"
  with a Clear button; the URL gains no new parameter (the filter is
  a view aid, not a linkable state — recorded as a deliberate
  exception to section 1.1).
- Banned pairs are listed under the table as a closed list with
  reasons, from seat 1 section 7 and seat 2 section 7.4: white on
  warning, text on accent or scrim, primary as text, border as
  control boundary, semantic fill as body text, marigold outside
  stars, price in any colour but `--bz-text`, opacity-dimmed text.
  Each banned row shows a small struck-through specimen (diagonal
  line drawn as custom SVG over the swatch pair, plus the words "Do
  not use") so the ban is recognisable in greyscale and in
  forced-colors.
- The section header states the floors and the computed minima per
  theme, and the sentence: "A pair not listed here is not a declared
  pair and must not be used."

## 9. Category tints presentation

- A tile grid per theme: one tile per category tint, 132px minimum
  width desktop, two columns at 360px, gap 12px. Tile: tint fill,
  category icon in `--bz-primary-text` (light) or `--bz-text`
  (dark, per seat 2 section 5.2 — the difference is labelled, not
  hidden), category name as text, token or recipe key, resolved L*.
  Selected-state specimen on the first tile of each grid: border-
  strong ring, `check` badge, weight 600 label, caption "Selected
  is ring, check and weight. Never a stronger tint."
- The narrow lightness band is stated with computed values: band
  minimum, maximum and span per theme, and the rule that no category
  may look more important than another and tints never encode state,
  price, stock or selection.
- Inventory honesty: light presents six `--bz-cat-*` tokens; dark
  presents eight derived recipes keyed by category name (grocery,
  fashion, electronics, home, beauty, sports, kids, books) that
  spend no semantic budget. The page shows both as they are, with a
  pending-ratification note (section 19): 21 category icon keys
  exist, six light tints and eight dark recipes do not cover them,
  and appliers invent no hues to fill the gap. Tiles for categories
  without a ratified tint render the unresolved state (section 2.3),
  not a borrowed tint.

## 10. Colour-vision simulation presentation

### 10.1 Scope and method

- Simulation applies to this section's specimens only. The token
  table, ladders and pair table always show true colour, because
  their values and ratios describe the real tokens; simulating them
  would make the page lie about its own data. A banner at the top
  of the section states this when a simulation is active.
- Method is seat 2 section 8.1 exactly: Machado, Oliveira and
  Fernandes dichromacy matrices at severity 1.0, applied in linear
  RGB, clamped, re-encoded to sRGB; achromatopsia as equal-luminance
  grey. The matrices are numeric data in the page module, shared by
  import with the validator's contrast module so page and CI cannot
  drift (seat 2 section 8.1). No external tool, library, image or
  filter service is involved; computation is per token on resolved
  values, painted as CSS backgrounds, with family icons as custom
  SVG in simulated on-token colours.
- The section states its limits in words: severity 1.0 dichromacy
  is the worst case for its cone family; anomalous trichromacy is
  reviewed on CI contact sheets, not simulated here; simulation is
  a design check, not a substitute for testing with colour-blind
  users, and the redundant-encoding law (icon, word, lightness,
  hue last) is what actually carries state.

### 10.2 Specimens

When `sim` is `none`, the section shows the selector explainer, the
exemption list, and one original-colour reference row so the section
is never empty. When a simulation is selected:

1. **Family fills.** For each theme, a grid of the seven family
   fills (section 7 order): original swatch 72px by 48px beside
   simulated swatch, same size, each labelled with family name and
   "Original" or the simulation name. Delta-L between adjacent
   simulated rows is computed and shown; pairs under the floor show
   their exemption identifier and cues.
2. **Semantic banners.** Success, warning, danger and info banners
   as live mini specimens (icon, heading word, body line, tint,
   edge) in each theme, original above simulated, proving icon
   shape and word carry the state when hue collapses.
3. **Commerce states.** Stock trio (in stock, low stock, out of
   stock with shape-varying dots and words), sale chip beside
   danger specimen, saved heart beside sale chip, rating stars with
   numeral — the confusable commerce pairs, original beside
   simulated, both themes.
4. **Simulated contrast minima.** The critical declared pairs
   recomputed under the selected simulation, ratio and verdict in
   words, including the on-danger known-limit row with its
   simulated ratio and Non-text only verdict.

Switching simulation patches specimen colours in place; layout,
focus and scroll do not move. Specimen labels never change with
simulation: a simulated swatch is still named by its token and
family, which is the point of the exercise.

### 10.3 Exemption list

Under the specimens, the named exemptions from both themes (seat 1
section 6 co-occurring pairs; seat 2 E1 to E7) as a table: pair,
theme, delta-L computed live, the two non-colour cues in words. An
exemption without its cues written beside it is a defect in the
manifest data and fails validation.

## 11. Do and do not usage

Eight paired specimens. Each pair: Do panel and Do-not panel side by
side (stacked on mobile, Do first), each panel showing the mini
specimen in light and dark pinned mini-panels (each at least 132px
wide, 72px tall), a verdict header with icon and word (`check-disc`
plus "Do", `error-cross` plus "Do not"), and one sentence naming
the tokens involved. Verdict is never colour alone; panels are
framed in `--bz-border-strong` (Do) and dashed `--bz-border-strong`
(Do not) so the distinction survives greyscale and forced-colors.

1. Price in `--bz-text`, was-price muted with label and strikethrough;
   not price in sale or success colour.
2. One sale chip per card with percent text; not sale colour on
   countdown, stock or error.
3. Marigold stars with stroke and numeral; not marigold badge,
   button or price.
4. Semantic banner with icon, kind word, tint and `-text` edge; not
   tint alone, not fill as body text.
5. COD and info on `--bz-primary-soft` with icon and word; not a
   blue info hue, not primary fill for calm states.
6. Control boundary in `--bz-border-strong`, divider in
   `--bz-border`; not hairline border around an input.
7. Saved as filled heart plus label; not danger-red heart, not
   colour-only toggle.
8. Selected chip with ring, check and weight; not tint change alone,
   not category tint as selection.

Demo copy inside specimens follows the honest demo-data charter:
fictional prices are exact, labelled demo data where required, taka
amounts use integer poisha rendering, and no specimen invents a
deadline, stock count or discount claim.

## 12. Copy-token-name interaction

- Every ratified token row, every category tile with a ratified
  token, and the info recipe tokens carry a copy button: `copy`
  icon plus visible word "Copy", minimum 44px by 44px target,
  accessible name "Copy --bz-primary" (token name in full). The
  button copies per the toolbar format: `--bz-primary` in Name
  mode, `var(--bz-primary)` in var mode. Nothing else is ever
  copied: no value, no role text, no trailing punctuation.
- Success: button content patches in place to `check` icon plus
  "Copied" for 2000ms, then reverts; a polite live region announces
  "Copied var(--bz-primary)". Focus stays on the button. Rapid
  repeated copies restart the timer; copying a second token reverts
  the first button immediately, so at most one button reads Copied.
- Failure (clipboard permission denied or API absent): the button
  patches to `warning-triangle` plus "Copy failed", the live region
  announces the failure and the token name, and a read-only text
  field containing the exact copy string appears beside the button,
  pre-selected, so manual copy always works. The field is removed
  on the next successful copy or on Escape, returning focus to the
  button. Failure is never silent and never a dead end.
- Copy buttons are absent where copying would teach a wrong habit:
  pending tokens (section 5.3), unresolved tokens, category recipes
  without a ratified token name, and resolved values (section 2.3).
  Absence is always explained by adjacent words, never a mystery gap.
- Keyboard: copy buttons are ordinary buttons in tab order, one per
  row. With 41 rows plus tiles, tabbing the whole page is long by
  design of the content; the group filter and search are the
  sanctioned shortcuts, and section headings are skip-link targets
  from the shell. No roving tabindex is invented for a document
  table.

## 13. Responsive behaviour

Container queries own the page layout (Phase 1 responsive law);
viewport queries belong to the shell. Breakpoints below are
container widths of the page column.

- **At least 1024px:** full table (section 4.1); tier panels and
  rank ladders side by side; do/do-not pairs side by side; toolbar
  one row, 56px, sticky.
- **720px to 1023px:** table keeps all five columns; Role column
  minimum drops to 180px; swatches shrink to 56px by 40px; Light
  and Dark columns 120px; pairs column 160px with chips wrapping.
  Tier panels side by side; ladders side by side; do/do-not stacked.
- **Below 720px:** each table row becomes a card: token name and
  copy button on the first line, role below, then Light and Dark
  swatches side by side at 50 percent each (minimum height 56px,
  value and L* under each), then pair chips wrapping full width.
  Table semantics are preserved in the accessibility tree (the
  visual reflow does not strip header association); group headers
  remain full-width bands. Tier panels, ladders and do/do-not stack,
  light before dark. Toolbar wraps to two rows (search full width,
  then filter chips scroll row, then copy and simulation selectors
  share a row where they fit); sticky height 112px maximum, and
  scroll-padding accounts for it so anchored sections are never
  hidden under the toolbar.
- **320px floor:** no horizontal page scroll at 320px container
  width in English or Bangla; token names wrap at hyphens
  (`overflow-wrap: anywhere` on the mono name only, never on role
  prose); swatch pair remains side by side down to 320px because
  comparing themes is the page's job; below 320px the page still
  renders without overlap, swatches stacking, as a degradation
  floor rather than a designed layout.
- **200 percent text scaling:** layout follows the below-720px card
  form by container width in rem terms; no fixed-height cell clips
  text; row heights are minima, never fixed.

## 14. Dark, forced-colors and reduced-motion behaviour

- **Dark shell:** chrome uses dark tokens; specimens unchanged
  (section 2.2). The dark column of the table is not "the dark mode
  view" — both columns exist in both shell modes, and the header
  band sentence (section 2.2) prevents the misreading.
- **Forced-colors:** page chrome follows the seat 7 closed
  system-colour vocabulary: surfaces `Canvas`, text `CanvasText`,
  boundaries `ButtonBorder`/`CanvasText`, selected chips `Highlight`
  with `HighlightText`, links `LinkText`, focus a single `Highlight`
  outline at least 2px. Token swatches, simulated swatches, tier
  diagram fills, ladder fills and category tiles are the sanctioned
  swatch exception: `forced-color-adjust: none` with a `CanvasText`
  border and the token name and role in system-coloured text beside
  them, because on this page the colour is the content. Everything
  else — banners, do/do-not mocks, chips, buttons — follows the
  mapping with no opt-out, proving the components survive; verdict
  words and icons carry pass/fail and do/do-not meaning. The page
  states this split in the forced-colors note: "Swatches keep their
  colour here because colour is the content. Components do not."
  Proof is the CI forced-colors emulation screenshot, not an
  in-page simulation (same honesty rule as the icon sheet).
- **Reduced motion:** no transitions on copy feedback, filter
  changes, simulation switching or shell theme flip; the Copied
  state appears and reverts instantly (the 2000ms dwell remains, it
  is information, not motion). No shimmer, pulse or animated
  specimen exists on this page in any mode; simulation switching is
  a colour patch, never an animated morph between simulations,
  which would misrepresent both endpoints.

## 15. Bangla and RTL

- Every user-facing string — headings, toolbar labels, group names,
  role text, verdict words, simulation names and explainers,
  do/do-not sentences, empty and failure states — ships in English
  and Bangla (real Bengali script, never Banglish), attribute-
  overridable, following the global language toggle. Draft Bangla
  strings in the manifest are marked pending speaker review until
  reviewed (Phase 1 law); the page renders the review state nowhere
  visible to readers, but CI tracks unreviewed keys.
- Token names, resolved values, L* figures, ratios and copy strings
  are code: always Latin, monospace where specified, `dir="ltr"`,
  bidi-isolated, unaffected by the numerals toggle. Prose counts
  (token counts, pair counts) follow the numerals toggle (Bengali
  digits for prose counts per typography ratification).
- Bangla line-height follows the typography table (taller than
  Latin); row minima grow, nothing clips. Bangla group headers are
  never uppercased or letter-spaced. Role text truncates never:
  it wraps, in both languages, at every width.
- RTL test mode flips the page by logical properties: column order
  mirrors (Token at inline-start), Light column precedes Dark in
  reading order in both directions, tier diagram offset cards move
  to the new inline-end, ladder delta-L labels follow, simulation
  original precedes simulated in reading order, do precedes do-not.
  Rank numbers, token names and values do not flip. Directional
  icons flip per the registry (`chevron-right` in links); `copy`,
  `check`, `error-cross`, `warning-triangle`, `info-circle`,
  `heart-fill`, `star-fill` and `percent` never flip.
- The fractional star specimen fills from inline-start in both
  directions, matching component behaviour.

## 16. Accessibility

- Swatches are never colour-only and never the carrier: every
  swatch is `aria-hidden` decoration beside token name, role text
  and resolved value. A screen-reader user gets the full table —
  name, role, light value and L*, dark value and L*, declared pairs
  with ratios and verdict words — with no colour perception assumed.
  The tier diagram, ladders and simulation specimens each have a
  visually-hidden text equivalent stating order, values and verdicts
  in words; the visible labels already carry most of it, the hidden
  text adds sequence ("darkest to lightest: sale, danger, ...").
- Heading order: page title h1 (shell-owned), section headings h2,
  group headers and specimen titles h3. No heading is skipped for
  visual size. Table caption plus `scope` attributes per section 4;
  pair table sortable headers expose `aria-sort`.
- Focus: double ring per seat 7 on every interactive element,
  visible against chrome and against specimen panels; focus order
  follows reading order; sticky toolbar never obscures the focused
  element (scroll-padding, section 13). Filtering that hides the
  focused row's copy button moves focus to the search input and
  announces the result count — focus is never dropped to body.
- Live regions: one polite region for copy success/failure, search
  result counts, filter and simulation changes. Simulation change
  announces the simulation name and its one-line explainer. No
  assertive region on this page; nothing here is urgent.
- Targets: copy buttons, chips, selectors and sort headers at least
  44px in both dimensions where they are standalone controls; pair
  chips that are buttons ("+N more") at least 44px tall. Adjacent
  targets keep 8px minimum gap.
- Contrast of the page itself: chrome text pairs are declared pairs
  from the same system; the page is a consumer of the tokens it
  documents and must pass its own table. Specimen text inside pinned
  panels uses declared pairs of that theme only.

## 17. Host override note and honesty limits

- The closing note states the host-override contract in words: hosts
  may override semantic tokens; soft tints derived by color-mix
  follow the override and contrast guarantees lapse until the host
  revalidates against the declared pair list; the fallback-literal
  path does not follow overrides. One live specimen shows a
  deliberately overridden primary in a clearly labelled sandbox
  panel ("Host override example — not a library value") with its
  pair ratios recomputed and verdicts shown, including a failing
  verdict if the example value fails. The example value is chosen
  by appliers from outside the palette and labelled fictional; it
  never appears in the token table.
- The page claims nothing it cannot compute: counts, values, L*,
  ratios, band spans and inequality verdicts are all derived at
  render from the manifest and resolved tokens. Where a claim
  depends on unratified data (pending group, category coverage),
  the page says pending in words. Where simulation is a model, the
  page names the model and its limits (section 10.1).

## 18. Acceptance checks (measurable)

Static and validator checks:

1. Zero emoji in page source, manifest and rendered DOM (scan by
   code-point range, same gate as the rest of the library).
2. No colour literal in the page module; literals only in
   `showcase/colour-tokens.js` theme blocks; no `--bz-p-*` name in
   any showcase file; no external URL, font, image or stylesheet
   reference in the route's modules.
3. Manifest token set equals the ratified 41 plus exactly the
   pending entries with `status: pending`; every declared pair
   references existing tokens; every exemption carries two named
   non-colour cues; every role and label key exists in English and
   Bangla catalogues.
4. Icon keys used on the page (`copy`, `check`, `check-disc`,
   `check-disc-fill`, `warning-triangle`, `warning-triangle-fill`,
   `error-cross`, `info-circle`, `heart-fill`, `star`, `star-fill`,
   `percent`, `search`, `chevron-right`, `empty-generic`) all exist
   in the icon manifest; no raw SVG string in page data.

Rendered checks (browser-check, screenshots to CI artifact, never
committed):

5. Route renders at container widths 320, 390, 720, 1024 and 1440px
   with no horizontal scroll, no clipped text, no overlapping
   swatch labels, in English and Bangla.
6. Specimen-area pixel identity: screenshot the specimen regions
   under shell Light, Dark and System-with-OS-dark; specimen pixels
   identical across the three, chrome pixels differ. Any specimen
   difference fails.
7. Every ratified token resolves in both scopes; zero unresolved
   cells; displayed value matches the canonical table value for
   that token and theme (recomputed from the manifest literals,
   tolerance zero — it is the same source).
8. Every declared pair ratio recomputed independently in CI matches
   the displayed ratio within 0.01; verdict words match the floor
   comparison; known-limit rows read Non-text only.
9. Copy interaction: Name mode copies the exact token name, var mode
   copies the exact `var(...)` string, verified by reading the
   clipboard in the test harness; failure path (clipboard denied)
   shows the pre-selected field with the exact string; pending rows
   expose no copy button.
10. Search and filter: a query matching N tokens shows exactly N
    rows and announces N; zero-result state renders with clear
    action; group filter counts equal manifest group counts; URL
    query round-trips (reload reproduces the view).
11. Simulation: each of the four simulations renders family,
    banner, commerce and minima specimens; simulated swatch values
    match an independent Machado-pipeline computation from the
    canonical values within one sRGB step per channel; table
    swatches remain true colour under every simulation.
12. Forced-colors emulation pass: chrome in system colours, swatch
    exception bordered and named, verdicts readable as words, focus
    outline visible; screenshot reviewed.
13. Reduced-motion pass: no transition or animation computed on any
    page element; copy feedback still appears and reverts.
14. RTL pass: column order, ladder order and specimen order mirror;
    token names, values and ratios remain LTR and unmirrored;
    flip-registry icons flip, keep icons do not.
15. Keyboard pass: full tab order reaches toolbar, every copy
    button and sort header with visible focus; filtering away the
    focused row moves focus to search with announcement; Escape in
    the copy-failure field returns focus to its button.
16. Performance: route modules load lazily (absent from shell/index
    payload); off-screen groups use `content-visibility`; search
    keystroke patch does not re-create specimen nodes (node identity
    asserted for a sample row across filter and theme flips).

## 19. Conflicts, side taken, ratifications owed

1. **Token inventory: 41 versus 41-plus-six.** Seat 1 defines 41
   colour tokens including six category tokens and no info, sale-soft
   or saved-soft tokens. Seat 2 also claims 41 but includes
   `--bz-info-text`, `--bz-info-tint`, `--bz-sale-soft`,
   `--bz-sale-text`, `--bz-saved-soft`, `--bz-saved-text`, treats
   category tints as derived recipes spending no budget, and names
   the star outline `--bz-star-edge` where seat 1 names it
   `--bz-star-stroke`. Both cannot be the inventory. **Side taken:**
   seat 1 names and inventory are the ratified table (integration
   ruling: canonical colour token names win); seat 2 dark values map
   onto seat 1 names, with `--bz-star-edge` treated as the dark
   value of `--bz-star-stroke`; seat 2's six extra tokens render in
   the pending group without copy buttons. **Owed:** seat 85 to
   ratify the final inventory and budget inside the 52 cap (41
   colour plus 3 existing non-colour leaves 8 per seat 1; seat 2
   reserves 11 — the arithmetic itself conflicts), audit seat 97 to
   confirm no component spec already consumes a pending token as if
   ratified.
2. **Info: no hue versus pale periwinkle.** Seat 1 ratifies info as
   primary-soft plus icon plus word, no tokens. Seat 2 gives info
   its own text and tint tokens so banners differ from COD panels by
   more than icon. **Side taken:** seat 1 — the explainer row teaches
   the no-hue recipe; seat 2's info tokens sit in pending. If seat
   85 ratifies info tokens, the explainer row becomes two token rows
   and the recipe text changes; page structure survives either way.
   **Owed:** seat 85 ratification; audit 97 to check alert/toast
   specs (batch 6) against whichever ruling lands.
3. **Category tints: six tokens versus eight recipes versus 21
   keys.** Light has `--bz-cat-1` to `--bz-cat-6`; dark has eight
   keyed recipes; the icon registry has 21 `cat-` keys; integration
   already flags dark recipes incomplete. **Side taken:** present
   all three facts as-is, unresolved tiles for uncovered categories,
   no invented hues. **Owed:** seat 85 to extend or replace the tint
   model and state the category-key-to-tint assignment; audit 97 to
   ratify coverage or the explicit uncovered set.
4. **Family rank order is not identical across themes.** Seat 2
   states rank order light equals dark; seat 1's light ladder
   (marigold, warning, success, danger, primary, saved, sale,
   lightest to darkest) and seat 2's dark ladder (success, marigold,
   saved, warning, primary, danger, sale by the same reading) differ
   in saved and primary placement. **Side taken:** ladders are
   computed from resolved L* per theme and shown as they are; the
   page claims only the three cross-theme inequalities, checked
   live. It does not print "rank order is identical" while showing
   two different orders. **Owed:** seat 85 to ratify whether rank is
   defined on fills, on text tokens in light (seat 2's fallback
   definition), or on the three inequalities alone; audit 97 to
   align CI assertions with the ruling.
5. **Focus ring geometry.** Seat 1 and seat 2 specify 2px inner plus
   2px outer; seat 7 (integration batch 1) specifies 2px inner plus
   3px outer, 5px footprint. **Side taken:** seat 7 geometry in the
   ring specimen and page focus styles, as the focus owner.
   **Owed:** seat 85 to update the colour specs' geometry text or
   record the supersession; audit 97 to verify one geometry in CI.
6. **Specimen theme control.** The icon contact sheet (seat 23)
   offers Light/Dark/Split specimen modes independent of shell
   theme. **Side taken:** colour page offers no specimen theme
   control; both themes always (decision 1). The foundations pages
   therefore differ in toolbar shape. **Owed:** audit 97 to ratify
   the difference as intentional (colour is comparative by nature)
   or direct a Split-style enlargement control that still never
   hides a theme.
7. **On-danger presentation.** Light declares white on danger as an
   ordinary text pass; dark restricts on-danger to non-text and
   large text with a tint-style destructive button. **Side taken:**
   both shown truthfully per theme, dark row and pairs carrying the
   Non-text only verdict. **Owed:** none for this page; recorded so
   appliers do not "fix" the asymmetry into a false uniform pass.
8. **Surface-muted step direction.** Darker than surface in light,
   lighter in dark, same role name. **Side taken:** presented as a
   labelled reversal with live L* values (section 6), not smoothed
   over. **Owed:** seat 85 to confirm the shared-name/opposite-step
   contract in the token architecture spec.

## 20. Handoffs

- **Seat 85 (token architecture):** ratify inventory, budget
  arithmetic, info tokens, category tint model and assignment, rank
  definition, focus geometry text, surface-muted contract; own the
  `showcase/colour-tokens.js` manifest shape against the alias-block
  pattern and the shared simulation-matrix module import.
- **Audit seat 97:** verify no component or pattern spec consumes a
  pending token as ratified; ratify the toolbar difference against
  the icon sheet; align CI contrast and rank assertions with seat
  85 rulings; confirm Bangla catalogue completeness for this page's
  strings and speaker-review state.
- **Phase 3 appliers:** build the route against sections 1 to 18;
  transcribe literals once into the manifest from seats 1 and 2;
  invent no value, hue, ratio or count; where this spec and a
  ratification disagree, the ratification wins and this file is
  updated in the same commit.
- **Owner gate:** pastel top of the dark ladder, warm neutrals in
  both themes, and the tint-style destructive button remain design
  verdicts for the owner's eye on the live page, exactly as seat 2
  section 12 records. This page's job is to make those verdicts
  easy to give: both themes, true values, honest labels.
