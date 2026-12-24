# BazaarUI - Showcase patterns section

Phase 2 design specification, designer seat 80 of 100. Design spec only;
no product code is changed by this document. This seat owns the showcase
Patterns section: which composed patterns earn a page, the patterns
index, the pattern page template (live composed demo, composition
diagram and component list, state scenarios, do/don't, copyable
composition snippet), scenario switching, and the lazy-loading budget
per pattern.

Sibling seats own what this section hosts: the shell and its routing
(`showcase-shell-ia.md`, seat 73), the component detail template
(`showcase-component-detail.md`), the home page (`showcase-home.md`),
and every component and pattern contract composed here. Where this spec
fixes a slug, a query key, a stage rule, or a byte budget, that is the
contract those seats and the Phase 3 appliers build against.

Zero emoji anywhere in this spec or in the section it describes,
including demo data, scenario labels, and code snippets. Every glyph is
a custom icon from the delivered icon registry, referenced by key only,
or real text. Token names only; colour values live in the canonical
colour specs. No external fonts, images, libraries, or CDNs. Demo
product art uses delivered `prod-` keys with visible illustration
disclosure; no external image is ever fetched for a demo.

Sources, in precedence order where they conflict:

1. `docs/redesign/research-integration.md` - Phase 1 law, in particular
   the showcase IA directive (Patterns as composed recipes; hash-routed
   lazily mounted shell; curated state presets, not a knob editor;
   global toggles theme, language, numerals, RTL test mode, motion;
   shell plus index at most 60KB gzip, detail route at most 35KB,
   dynamic import per component), the honest demo-data charter
   (fictional-data disclosure, exact arithmetic, deadlines relative
   with absolute end, exact stock, scoped verified claims, simulated
   flows labelled), and the per-surface composition directives.
2. `docs/redesign/design-integration.md` - Phase 2 coordinator rulings
   (canonical colour source, icon naming rulings, `close` canonical,
   undelivered `settings` and `more-vertical` keys).
3. Pattern and composition sources: `pattern-results-page.md` (seat 36,
   the one dedicated pattern spec), `component-checkout-section-sticky-bars.md`
   section 3 (normative host recipe) and section 14 (showcase checkout
   pattern page fixtures), `component-order-lookup-status.md` section
   17.5 (Patterns recipe directive), `component-compare-tray-table.md`
   sections 1 and 18 (Patterns recipe owed), `component-filter-panel-chips.md`
   section 3.4 (host layout recipe, normative for showcase and
   Patterns), `component-cart-drawer.md` section 1 and
   `component-cart-line-item.md` sections 1.2 and 12 (cart page as host
   composition), `component-image-gallery.md` section 1 (product detail
   composition order), `component-market-header.md` section 5 (header
   panels), and `spacing-layout.md` section 11 (surface compositions:
   results, product detail, cart, checkout, account, tracking).
4. Showcase siblings: `showcase-shell-ia.md` (routes `#/patterns` and
   `#/patterns/<pslug>`, pattern manifest, lazy boundaries, budgets,
   focus rules), `showcase-component-detail.md` (preset chips, stage
   frame, code block, copy feedback, do/don't geometry - reused, not
   reinvented), `showcase-home.md` section 7.2 (patterns entry on home).
5. Foundations: `colour-light.md`, `colour-dark-cvd.md`,
   `spacing-layout.md`, `typography.md`, `motion.md`,
   `focus-forced-colors.md`, `radius-shadow-elevation.md`, `buttons.md`,
   `inputs.md`, `badges-chips.md`, `cards-surfaces.md`.

Conflicts between these sources, the side taken, and what seat 85
(systems reconciliation) or audit seat 97 must ratify are collected in
section 16. Nothing in section 16 is hidden.

## 0. Laws the patterns section enforces

1. **A pattern page is a recipe with a live proof, not a screenshot
   gallery.** Every pattern page mounts the real components, imported
   exactly as a consumer imports them, wired by a demo host that obeys
   the same contracts a production host must obey. No mock, no image of
   a page, no re-implementation, no iframe copy.
2. **Only specified patterns get pages.** Admission is by evidence in
   Phase 2 specs (section 1), never by symmetry, roadmap hope, or
   catalogue completeness. There is no coming-soon card, no greyed
   entry, no named-but-undelivered pattern anywhere in the section,
   the index, the sidebar, or home.
3. **Fictional data is labelled where it appears.** The disclosure sits
   above the stage, in the stage caption, and in the snippet, in every
   language mode, and is never dismissible. Plausibility is exactly
   when the label matters: prices, sellers, order IDs, phone numbers,
   and deadlines in demos are invented and say so.
4. **The demo host is a correct host.** It owns state, echoes controlled
   values, verifies money to the poisha, labels sponsored placements,
   and never supplies a default the components themselves refuse to
   invent. Where the demo simulates a host response (pending then
   confirmed, a count fetch, an undo window), the simulation is named
   in the scenario label or caption with its fixed timing disclosed
   before it runs.
5. **Scenarios are curated states, not a knob editor.** A pattern page
   offers named scenarios (section 6), each a real, reachable,
   honestly labelled composition state. There is no freeform attribute
   panel, no JSON editor, no token editor on a pattern page; that
   instrument belongs to component detail pages.
6. **The stage never lies about size.** The stage container inline size
   is printed on the frame, the demo queries that container, and a
   chosen stage width wider than the screen scrolls inside its wrapper
   rather than shrinking while keeping its label.
7. **Composition is documented as wiring, not just markup.** The page
   states which components are used, what the host owns, and which
   events the host answers with which state change. A snippet that
   shows tags without the wiring teaches a page that does not work.
8. **Lazy by pattern, honest about bytes.** The index costs no payload
   beyond the shell. A pattern route loads its route module, its
   default scenario, and only the component files that pattern
   composes (section 11). No pattern preloads another pattern.
9. **Bangla, RTL, dark, forced-colors, and reduced motion are shell
   states applied to the whole page**, demo included, through the five
   global toggles. A pattern page adds no toggle of its own.
10. **No fabricated state.** Counts on the index come from the pattern
    manifest. Byte readouts come from CI-generated manifest data or are
    omitted. Unknown patterns and unknown scenarios say so in words.

## 1. Which patterns get pages

### 1.1 Admission criteria

A composed pattern earns a page only when all three hold:

- **Specified composition.** Phase 2 contains a dedicated pattern spec,
  a normative host-recipe section, an explicit Patterns-recipe
  directive, or a full surface composition in `spacing-layout.md`
  section 11 together with the component placement contracts that fill
  it. A component that merely mentions a surface does not specify the
  surface.
- **Real composition.** At least three library components plus
  host-owned state and event wiring. A single component with
  presentations, however rich, is documented on its detail page.
- **Distinct host contract.** The wiring teaches something no component
  page teaches: cross-component state, stale propagation, parcel
  scoping, draft-versus-applied, enumeration-proof failure, or the
  like. A page that only stacks components in a column is a layout
  example, not a pattern.

### 1.2 Admitted patterns (six)

Journey order is the index order, the sidebar order, and the prev/next
order everywhere:

| # | Slug | Title | Icon key | Specifying evidence |
|---|---|---|---|---|
| 1 | `results-page` | Search and results page | `search` | Dedicated spec `pattern-results-page.md`; spacing 11.1 |
| 2 | `product-detail` | Product detail page | `tag` | Spacing 11.2; gallery composition order; buy-box caps in badges-chips and trust specs; sticky buy bar contract |
| 3 | `compare` | Compare products | `compare` | Compare spec sections 1 and 18: Patterns recipe explicitly owed |
| 4 | `cart` | Cart page and drawer | `cart` | Spacing 11.3; cart-drawer section 1 (cart page is host composition); cart-line-item parcel-grouping host contract |
| 5 | `checkout` | One-page checkout | `check-disc` | Checkout spec section 3 normative host recipe; section 14 showcase pattern page fixtures; spacing 11.4 |
| 6 | `order-tracking` | Order tracking | `truck` | Order-lookup spec section 17.5 Patterns recipe directive; spacing 11.6; timeline and return stack contracts |

Icon keys are manifest data and must exist in the delivered registry;
the validator fails a manifest entry whose icon key is absent (section
15). The icon is decoration beside a text title, never the only label.

### 1.3 Refused patterns, and where their content lives instead

Refusal is a ruling, not a gap to fill with a placeholder. None of the
following appears in the index, sidebar, home, or search as a pattern,
in any state of readiness:

| Candidate | Ruling | Where it is documented |
|---|---|---|
| Search/filter mobile sheet as its own page | Refused: one component presentation (`presentation="sheet"`) inside the results composition; a separate page would duplicate the draft-and-apply contract and drift from it | `results-page` scenario `filter-sheet-draft` (section 8.1) and the filter-panel detail page |
| Header panels (category, account, notifications, location) | Refused: slotted disclosures of one component under a one-panel-at-a-time contract | Market-header detail page; panels appear live inside results and product-detail demos |
| Cart drawer alone | Refused: one component; the pattern is the cart surface that hosts it | `cart` scenario `drawer-review`; cart-drawer detail page |
| Account pages | Refused: spacing 11.5 gives geometry, but no Phase 2 spec composes the account surface or its components; geometry alone fails criterion 1 | Nowhere as a pattern; address-book and wishlist detail pages cover their components |
| Order confirmation | Refused: mentioned as a surface other components feed, never composed by any spec; inventing it would fabricate the post-payment contract | Checkout scenario `unknown-outcome` covers the honest boundary; confirmation waits for a specifying spec |
| Seller shop, category listing, collection | Refused as separate pages: variants of the one results composition with host-declared identity | `results-page` surface kinds, stated in its composition section |
| Flash-sale / campaign page | Refused: countdown, banner, and campaign slot compose inside results and home surfaces; no full-page recipe is specified | Results composition (campaign slot) and the components' detail pages |
| Wishlist page, voucher wallet page, notification centre page | Refused: single-component surfaces with host lists | Their detail pages |
| Home storefront | Refused: that is the showcase home demo, not a marketplace recipe | `showcase-home.md` live mini-demo strip |

A future pattern joins only by meeting section 1.1 in a delivered spec
and adding a manifest entry (section 2.2). The index, sidebar, and
prev/next then pick it up from the manifest with no template change.

## 2. Routes, manifest, and URL state

### 2.1 Routes

Per the shell contract, unchanged by this spec:

- `#/patterns` - patterns index (section 3).
- `#/patterns/<pslug>` - pattern page (section 4), `pslug` from the
  pattern manifest, kebab-case, at most 48 characters.

Unknown `pslug` renders the shell unknown-route view with pattern
suggestions by edit distance and prefix, per shell section 11. It never
redirects to the index silently and never renders a coming-soon page.

### 2.2 Pattern manifest

The pattern manifest is the only source of valid slugs, index content,
sidebar entries, and prev/next order. The router and templates contain
no hardcoded pattern list. Each entry carries:

| Field | Content | Consumed by |
|---|---|---|
| `slug` | kebab-case identifier, never localised | router, links |
| `title` | display title, English plus reviewed Bangla | index, sidebar, `h1`, document title |
| `description` | one sentence, banned-copy clean, English plus Bangla | index card, sidebar is title-only |
| `iconKey` | delivered registry key | index card |
| `components` | ordered list of component slugs composed, each resolving to a registry entry | index fact line, composition list, lazy import set |
| `scenarios` | ordered list of scenario ids and labels (section 6) | scenario row, URL validation |
| `defaultScenario` | scenario id shown when the query is absent | first paint |
| `defaultStageWidth` | one of the stage widths in section 5.3 | first paint |
| `routeBytesGzip`, `componentBytesGzip` | CI-generated sizes | byte readout; absent means omitted, never estimated |

The manifest's index fields (`slug`, `title`, `description`, `iconKey`,
component count, scenario count) ride in the shell bundle inside its
60KB gzip budget. Scenario data, demo fixtures, and composition copy
live in the pattern route module, never in the shell.

### 2.3 Query parameters

Route-local keys for pattern pages, in addition to the shell's five
global preference keys (`theme`, `lang`, `numerals`, `dir`, `motion`):

| Key | Values | Meaning |
|---|---|---|
| `scenario` | scenario id from the manifest | curated composition state (section 6) |
| `section` | `demo`, `composition`, `scenarios`, `guidance`, `code`, `accessibility` | sub-anchor scroll target inside the mounted page |
| `stage` | `320`, `390`, `768`, `1024`, `full` | stage container width (section 5.3) |

Rules, mirroring the shell and detail contracts:

- Changing only `section` is not a route change: no remount, focus
  moves to the section heading only when the change came from
  activating a section link.
- Changing `scenario` or `stage` from the page controls updates the
  query by history replacement; no history entry per switch. A copied
  link reproduces pattern, scenario, stage width, section, and global
  preferences.
- Unknown `scenario` id: the default scenario renders and a caption
  under the scenario row states the requested scenario was not found
  and the default is shown. The pattern page itself is valid, so this
  is never the unknown-route view. Unknown `stage` value: the pattern
  default applies and the bad value is removed by history replacement.
- Visitor interaction inside the demo (typing, filtering, stepping
  quantity) is never serialised into the URL. The scenario id is the
  shareable unit; hand-mutated demo state is not, and the page says so
  through the modified caption (section 6.3).
- Free-text values never appear in pattern queries, so nothing from the
  query is echoed into the DOM except the unknown-scenario caption,
  which renders the requested id as escaped text.

## 3. Patterns index (`#/patterns`)

The shell renders the index from the pattern manifest (shell section
1.2); this section fixes its content model and geometry. It is a list
of six recipes, not a marketing page: no hero, no carousel, no search
field (six entries need none; shell search covers patterns by title),
no filter, no sort.

### 3.1 Anatomy and geometry

DOM order: breadcrumb row (Patterns, current page as text), `h1`
"Patterns", intro paragraph, card list, honesty note. All inside the
shell content column; prose capped at `--bz-shell-reading` (720px),
cards may use the full column.

- Intro: two sentences maximum, `body` role, `--bz-text`: what a
  pattern is (components composed the way a marketplace page composes
  them, with the host wiring stated) and the honesty line (every demo
  runs live on fictional data, labelled on the page). Localised;
  Bangla from the strings catalog, never machine-guessed.
- Card list: one column below 768px viewport; two columns at 768 and
  up, gap `--bz-space-6` (16px). Six cards make three rows of two at
  desktop; an odd future count leaves the last cell empty, never a
  filler card. Journey order fills rows in reading order; visual
  reordering is banned.
- Card: `--bz-surface` fill, 1px `--bz-border`, `--bz-radius-md`,
  shadow level 0, hover shadow level 1 by pre-painted layer opacity
  (no shadow animation), padding `--bz-space-7` (20px), minimum block
  size 148px so rows align. Whole card is one link (stretched-link
  pattern, one tab stop); no nested interactive elements and no live
  fixture inside the card - a live component inside a link is a
  keyboard trap.
- Card content, in order: icon row (icon key at 24px in
  `--bz-primary-text`, aria-hidden, beside the title), title (`h2`
  role, `--bz-text`), description (`body-sm`, `--bz-text`, maximum
  three lines, grapheme-safe clamp with the full text in the link's
  accessible name), fact line (`caption`, `--bz-text-muted`, tabular
  numerals): component count and scenario count from the manifest, for
  example "12 components · 8 scenarios". Counts follow the active
  numeral system. No byte size on the card; bytes are a readout on the
  pattern page, not a selling point.
- Focus: the shell double ring, external variant, on the card link.
  Hover underlines the title; colour is never the only signal.
- Honesty note below the list: one line, `body-sm`, `--bz-text`,
  `info-circle` icon key at 20px: demo data on pattern pages is
  fictional and labelled; patterns not listed here are not specified
  yet and are not promised. The second clause is stated once, here,
  instead of as placeholder cards.

### 3.2 Index states

- The index has no loading state beyond the shell's: manifest data is
  in the shell bundle, so first paint is complete.
- If the manifest is empty (a build defect, not a visitor state), the
  index renders the heading, the intro, and one sentence stating no
  patterns are available in this build, with links to Components and
  Home. It never renders skeleton cards pretending patterns exist.
- No-JS: the shell fallback lists the six pattern titles as text with
  links to the specifying spec files in the repository (section 12.3).

## 4. Pattern page template

One template for all six patterns. Section order is fixed so muscle
memory transfers between patterns and from component detail pages:

1. Breadcrumb (Patterns / pattern title).
2. Title block: title, one-line purpose, fact line.
3. Demo: fictional-data disclosure, scenario row, stage frame with
   toolbar, event and wiring log.
4. Composition: diagram, component list with links, host-owned pieces,
   wiring table.
5. Scenarios: the scenario catalogue in words (what each state proves).
6. Guidance: do/don't pairs and honesty notes.
7. Code: import lines plus composition snippet, copy button.
8. Accessibility notes for the composition.
9. Previous / next pattern links in journey order.

Order rationale: see it live, learn what it is made of, learn its
states, learn its misuse modes, copy it, check its accessibility. The
snippet never precedes the live demo it describes.

### 4.1 Page geometry

The page lives in the shell content column (shell section 2.2). Prose,
composition tables, guidance, and code cap at `--bz-shell-reading`
(720px) except where a table needs the full column and scrolls inside
its labelled region (section 7.3). The demo stage may use the full
column width. Section gap `--bz-space-10` (40px) at 768 and up,
`--bz-space-9` (32px) below; heading-to-content gap `--bz-space-5`
(12px). Headings are `h2` for the six sections, `h3` inside them; the
page owns exactly one `h1` (the pattern title). Demo-internal headings
are offset per section 14.2 and never enter the page outline above
their stage region label.

On-this-page navigation mirrors the detail template: at 1280px and up
a 200px sticky rail at the inline-end listing Demo, Composition,
Scenarios, Guidance, Code, Accessibility; below 1280 a wrapping chip
row under the title block, chips minimum 44px block size. Activating a
link sets `section` by history replacement and moves focus to the
section heading. Current-section indication is weight plus underline,
never colour alone, and scroll tracking never rewrites the URL.

### 4.2 Title block

- Breadcrumb: Patterns link, then pattern title as current page text
  with `aria-current="page"`, 44px rows, `aria-label="Breadcrumb"`.
- Title: pattern title, `h1`, display role per typography scale,
  `--bz-text`. Bangla title from the manifest; a missing Bangla title
  renders the English title with `lang="en"` on the span, never a
  machine translation.
- Purpose: one to two sentences, `body`, `--bz-text`, banned-copy
  clean (no superlatives, no unverifiable claims). It states the host
  contract the pattern teaches, not just the surface it shows.
- Fact line: `caption`, `--bz-text-muted`, tabular numerals:
  component count, scenario count, and the byte readout when CI
  manifest data exists ("This page: NN KB gzip, components NN KB"),
  following the numeral setting. Absent byte data omits the readout;
  it is never estimated.

### 4.3 Previous / next

Two-cell row at the page foot, gap `--bz-space-6`, stacked below
560px with DOM order Previous then Next at every width. Each cell is a
link card: eyebrow "Previous pattern" / "Next pattern", title, chevron
icon key (`chevron-left` / `chevron-right`, flipping in RTL). Journey
ends render the disabled form: same box, `--bz-surface-muted` fill,
text "Start of the journey" / "End of the journey", not a link, not
focusable. Wrapping is banned.

## 5. Live demo stage

### 5.1 Disclosure

Directly under the Demo heading, before the scenario row: one line,
`body-sm`, `--bz-text` (full text colour, never muted - disclosure
floor), `info-circle` icon key at 20px: "Live composition. Demo data
is fictional: products, prices, sellers, orders, and people are
invented; the components, arithmetic, and wiring are real." Localised,
never dismissible, present in every scenario including empty and error
states. The stage caption repeats the short form "Fictional demo data"
so a screenshot of the stage alone still carries the disclosure.
Simulated host behaviour is additionally labelled at the scenario that
simulates it (section 6.2), never only here.

### 5.2 Stage frame and demo container

- Frame: padding `--bz-space-7` (20px) at 768 and up, `--bz-space-6`
  (16px) below; `--bz-surface` fill, 1px `--bz-border`,
  `--bz-radius-lg`, shadow level 0. Inside, a 1px dashed `--bz-border`
  boundary marks the demo container box - the box the composed
  components actually query - labelled in the stage toolbar with its
  current inline size in px (Latin numerals, `caption` role, mono).
- The demo root establishes its own named `bz-shell` container at the
  stage width, shadowing the shell's layout-row container. Hosted
  components therefore respond to the stage width the visitor chose,
  not to the documentation column. This is the single most important
  stage rule: without it, a 390px stage inside a 1056px column would
  render desktop compositions in a phone-width box and teach a lie.
  Demo-internal named containers (`bz-results`, `bz-card`, `bz-panel`)
  nest inside the demo root as they would in a production host.
- The demo root is a labelled region: `role="region"`,
  `aria-label` "Live demo: <pattern title>. Fictional demo data."
  Demo-internal landmarks are demoted per section 14.2.

### 5.3 Stage width switcher

Reuses the detail template's instrument, extended by one width because
patterns cross thresholds component demos do not:

- Label above the group: "Stage width". Options as toggle buttons
  (`aria-pressed`, each a tab stop, 44px minimum): `320`, `390`,
  `768`, `1024`, `Full`. 320 is the small-mobile floor, 390 the common
  phone width, 768 the tablet and buy-bar threshold, 1024 the filter
  sidebar and shell sidebar threshold, Full the available column
  width. Numeric labels are Latin numerals with "px" in the accessible
  name ("Stage width 390 pixels").
- Selected option: `--bz-primary-soft` fill, 2px inset ring
  `--bz-primary`, label `--bz-primary-text` weight 600, plus `check`
  icon key at 16px. Identical treatment to scenario chips; selected is
  never colour-only.
- Switching animates frame width only under motion-on (240ms,
  `--bz-ease-standard`; width is a sanctioned chrome exception because
  the frame is demonstrating size). Under reduced motion the width
  snaps. The demo is never transform-scaled to fake a width; text
  stays real size.
- On a screen narrower than the chosen stage width, the frame keeps
  the chosen width and scrolls horizontally inside its wrapper; the
  size readout shows both numbers ("Stage 1024px, screen 390px,
  scrolls"). Shrinking to fit while keeping the label is banned.
- Default width per pattern comes from the manifest (section 8):
  results and product detail default to Full so desktop composition is
  visible first; cart, checkout, and order tracking default to 390
  because their defining contracts are mobile-first; compare defaults
  to 768. The default is a starting instrument setting, stated in the
  toolbar, never a claim about where shoppers are.
- A scenario may declare a recommended stage width (section 6.2).
  Selecting that scenario applies the width and announces it; the
  visitor may change it immediately after, and the composition then
  shows its honest other-width form with the scenario caption
  explaining what changed. Scenario state and stage width are separate
  instruments; the recommendation is the one sanctioned coupling, and
  it is disclosed in the scenario caption ("Shown at 390px stage
  width").

### 5.4 Stage height and internal scroll

Pattern demos are whole pages; their natural height exceeds any
viewport. Two stage height modes, toggle buttons beside the width
switcher, 44px, labelled "Stage height": `Viewport` (default) and
`Full page`.

- Viewport mode: the demo scrolls inside the frame. Block size
  `clamp(560px, 80dvh, 900px)`. The scroll region is focusable
  (`tabindex="0"`), labelled "Demo viewport, scrolls", with
  scroll-padding honouring the demo's own sticky chrome tokens, so
  keyboard focus inside the demo is never hidden under a demo sticky
  bar. Sticky demo chrome (market header, toolbar, summary column)
  sticks within the stage; contained bottom bars (buy bar,
  place-order bar, bottom nav, compare tray) pin to the stage
  block-end in their contained form, exactly as their specs define
  for showcase containment. One sticky bottom bar claims the stage
  edge at a time, per the one-sticky-bar protocol; a scenario that
  would show two is a fixture defect.
- Full page mode: the frame grows to the demo's natural height and
  the documentation page scrolls. Contained bottom bars render in
  flow at the demo's end (their contained form), sticky chrome sticks
  within the stage bounds only. This mode exists for reading the whole
  composition and for screenshot cells; it never claims to be a
  device viewport, and the caption says "Full page height, not a
  viewport".
- Switching height mode preserves demo state, scenario, and scroll
  position proportion; focus stays on the toggle. Height mode is not
  serialised in the URL: it is a reading instrument, not page state.
- Nested-scroll honesty: the frame shows a scroll affordance in
  Viewport mode (the region's own scrollbar plus the caption word
  "scrolls"), wheel and touch scrolling chain to the page at the
  stage's scroll ends (`overscroll-behavior: auto` at the boundary is
  banned inside modal demo overlays only, where the component spec
  owns it).

### 5.5 Overlays inside the demo

Drawer, sheet, dialog, media viewer, toast stack, and header panels
follow the detail template's rule, specialised per component spec:

- Where the component defines a contained form, it renders contained
  in the stage and the caption says "Contained in stage".
- Where the component is inherently viewport-fixed (cart drawer,
  filter sheet dialog, media viewer), the demo trigger sits in the
  stage and the overlay opens over the documentation page as it would
  for a host, with its specified focus trap and return. The caption
  says "Opens over page" before the visitor activates it. Faking a
  contained form the component does not have is banned.
- Opening a demo overlay never moves the documentation page's scroll
  position, and closing returns focus to the demo trigger. The shell
  drawer, search overlay, and preferences panel are never open at the
  same time as a demo overlay; the shell closes its own overlays when
  a demo overlay opens, and the demo host closes demo overlays on
  route change.
- Toasts from the demo render in the demo's toast stack inside the
  stage, never in shell chrome. The shell has no toast surface.

### 5.6 Event and wiring log

Under the stage, full stage width: heading "Events and host wiring"
(`h3` role), caption "Real events from the live demo, newest first,
with the demo host response." Clear button (`trash` icon key plus
"Clear log", ghost, 44px) at the heading row's inline end.

- The demo host subscribes to exactly the events the composition
  wiring table (section 7.4) declares, on the demo root, and logs each
  emission once: event name in mono, identity fields, and the host
  response in words ("Host echoed applied filters; chips and count
  updated"). Payloads that component specs mark do-not-log (search
  query text per keystroke, OTP code, phone number) are logged as
  field names with values withheld: "value withheld by contract".
  The log never becomes a privacy leak the components refused to be.
- An event the demo emits that the wiring table does not declare is
  logged with a danger-tint row and the words "Undeclared event -
  wiring mismatch"; it is never swallowed. Empty log state: one line,
  "No events yet. Interact with the demo." No sample entry is ever
  fabricated.
- The log is capped at the latest 50 entries; older entries drop with
  a final row stating how many were dropped. The cap is stated in the
  caption so absence is not mistaken for non-emission.
- Gallery-style inspection does not exist on pattern pages: there is
  one live demo, it is wired, and its events are logged. The scenarios
  section (section 6.4) is words, not a second set of fixtures.

## 6. Scenario switching

### 6.1 Scenario row

Anatomy mirrors the detail template's preset row, because it is the
same instrument at composition scale:

- Row of scenario chips, wrapping, gap `--bz-space-4` (8px), above the
  stage frame. Each chip: minimum block size 44px, inline padding
  `--bz-space-6` (16px), `--bz-radius-pill`, `label` type role.
  Unselected: `--bz-surface` fill, 1px `--bz-border-strong`,
  `--bz-text` label. Selected: `--bz-primary-soft` fill, 2px inset
  ring `--bz-primary`, `--bz-primary-text` label weight 600, plus
  `check` icon key at 16px. Hover fill `--bz-surface-muted` on
  unselected, pointer only. Focus: shell double ring. No scale, no
  pop; chrome does not borrow component motion.
- Chips are toggle buttons (`aria-pressed`), one pressed at a time,
  each its own tab stop. No roving tabindex. Maximum scenarios per
  pattern: 8. The cap is a curation forcing function; further states
  belong to component detail galleries, and the scenarios section
  names where they live.
- Labels name the state, not the data: "Zero results", not a product
  name. Labels localise; scenario ids never do. A scenario that
  simulates a host response carries the word "Simulated" in its label
  or caption with the fixed timing ("Simulated host confirms after
  1 second"), and a simulation that can fail says so before it runs.

### 6.2 Scenario definition

Each scenario in the route module declares: id, label, caption (one
sentence: what state this is and what to try), the complete demo host
state assignment (applied atomically), recommended stage width or
none, simulated-flow disclosure or none, and the wiring responses the
demo host will perform. Scenario data is fictional under the charter:
exact arithmetic checkable from visible numbers, deadlines computed
from page load with the absolute end shown, exact stock or no stock
claim, sponsored placements labelled with sponsor names, phone numbers
in the pattern-number form the address spec mandates, order IDs
disclosed as fictional in the caption.

### 6.3 Switching behaviour

- Selecting a scenario applies its host state as one atomic assignment
  and remounts the demo composition, unless the pattern's contract is
  patch-in-place behaviour itself (results refresh, checkout stale
  propagation), in which case the scenario caption says "Patched in
  place" and the demo patches. The distinction is labelled because
  entrance animation on every switch would teach that patching
  re-animates.
- Focus stays on the activated chip. A polite announcement states
  "Scenario: <label>" plus the stage-width change when a recommended
  width was applied. The demo never steals focus on switch; scenarios
  whose subject is focus movement (checkout error summary, filter
  sheet) move focus only when the visitor performs the triggering
  action inside the demo, not on scenario selection.
- The query updates by history replacement (`scenario=<id>`; the
  default scenario omits the parameter). Stage width changes from a
  recommendation update `stage` the same way.
- Visitor interaction inside the demo mutates demo host state through
  the real wiring. The selected chip stays pressed while the state
  remains the scenario's reachable state space (filtering within
  standard results is the scenario working, not a modification). When
  interaction leaves the scenario's declared state space - completing
  checkout, emptying the cart in the multi-parcel scenario - the chip
  selection clears and a caption appears: "Modified from <scenario>"
  with a Reset button (section 6.5). The page never claims a curated
  state name for a hand-driven end state.
- Switching scenario clears the event log and states so in the
  announcement. Log entries from a previous scenario never masquerade
  as the current one's wiring.

### 6.4 Scenarios section (the catalogue in words)

Below Composition, heading "Scenarios": a table or definition list,
one row per scenario in chip order: label, what state it shows, what
it proves (the contract a visitor should test), and simulated-flow
disclosure where applicable. Activating a row's scenario link selects
that scenario and scrolls to the demo (section query plus scenario
query, focus to the Demo heading). Rows are links, 44px minimum, not
a second chip row. States deliberately not scenarios are named with
their home: for example, "Every place-order basis case is a fixture on
the checkout-section detail page; this page scenarios the composition,
not the basis taxonomy."

### 6.5 Reset

Reset button (`refresh` icon key, label "Reset demo", ghost, 44px) in
the stage toolbar. It restores the current scenario's exact host
state, clears the modified caption, and clears the event log. It does
not change stage width, height mode, or any global toggle. Always
enabled; on an unmodified scenario it remounts the demo so entrance
states replay honestly. Focus stays on the button; a polite
announcement confirms "Demo reset to <scenario> scenario."

## 7. Composition documentation

### 7.1 Diagram

Heading "Composition". First, the composition diagram: a text tree in
DOM order, rendered as real text in a `--bz-surface-inset` panel
(1px `--bz-border`, `--bz-radius-md`, padding `--bz-space-6`, mono
`body-sm`, line height 1.55, horizontal scroll for long lines, never
wrapped). Each line names a region or component tag, its role in one
phrase, and its condition where conditional ("only when sponsored
placements exist"). Indentation shows nesting; slot content is marked
as slotted. The diagram is the same tree the snippet's markup follows,
in the same order; validator checks tag order matches (section 15).

The diagram is text, not an image: it is searchable, translatable in
its role phrases (tags never localise), legible in forced-colors and
greyscale, and readable by screen readers as a list. A drawn box
diagram is banned as the only form; if a future seat adds one, the
text tree remains normative.

### 7.2 Component list

Table, one row per composed component in diagram order:

| Column | Content |
|---|---|
| Component | Display name linking to `#/components/<slug>`, tag in mono `caption` beneath |
| Role in this pattern | One sentence: what it owns here |
| Required | Required, Optional (host may omit), or Conditional (renders only when its data exists), with the condition in words |
| Key contract | The one attribute, property, or event the host must get right, named exactly |

Rules:

- Every component in the demo appears in the list, and every listed
  component appears in the demo in at least one scenario. A component
  listed but never mounted is catalogue fiction; a component mounted
  but unlisted is undocumented wiring. Both fail validation.
- Links use the shell's canonical component route form. Until seat 85
  or audit 97 ratifies the slug-versus-tag route conflict (section 16,
  C2), pattern pages link with the shell form `#/components/<slug>`
  and the manifest stores slugs, not tags, for routing.
- Proposed components not in the shipped 32 (for example
  `bz-results-toolbar`, `bz-filter-chips`, `bz-load-more`,
  `bz-compare-tray`) are marked "Proposed" in the Required column with
  the specifying spec named. The demo mounts them only when their
  files ship; before that, the pattern page that needs them does not
  publish. A pattern page never demos a component that does not exist
  and never substitutes a lookalike.

### 7.3 Host-owned pieces

A short list after the component table: what the host owns that no
component provides - page heading and landmarks in production, URL
state, data fetching, money verification, parcel grouping, count
scoping, and the like, per pattern (section 8). Each item states the
obligation in one sentence. This list is where honesty obligations
that live between components are named, so a host cannot read the
component list as the whole contract. Tables scroll horizontally
inside a labelled, focusable region below 768px, per the detail
template; columns are never dropped or truncated.

### 7.4 Wiring table

Table, one row per declared event: event name (mono), emitting
component, host response (the state change the host must perform), and
what breaks if the host does nothing (the component looking broken,
the count lying, focus falling to body). The demo host implements
exactly this table, and the event log (section 5.6) is checked
against it. Events the composition deliberately does not wire (anchor
navigation, for example) are listed with "Navigation is the contract;
no handler" so absence reads as design.

## 8. The six patterns

Each pattern below fixes: slug and defaults, composed components,
scenarios (id, label, what it proves), host-owned obligations, and
do/don't pairs. Component contracts themselves are not restated; the
composition sections of the specifying specs remain normative.

### 8.1 `results-page` - Search and results page

Defaults: scenario `standard-results`, stage Full. Evidence:
`pattern-results-page.md` whole; filter host recipe section 3.4.

Components, diagram order: `bz-market-header` (search retained,
panels slotted), `bz-search-bar`, `bz-breadcrumb-trail`, category rail
(`bz-category-rail` below 1024 stage width; category list in the
sidebar at 1024 and up), `bz-filter-panel` (inline sidebar at 1024 and
up, sheet below), `bz-results-toolbar` (proposed), `bz-sort-select`
slotted in the toolbar, `bz-filter-chips` (proposed), `bz-product-card`
grid, `bz-campaign-slot` (conditional, full-row), `bz-empty-state`
(zero and error forms), `bz-pagination-bar` or `bz-load-more`
(proposed; host chooses one, never both), `bz-market-footer`,
`bz-mobile-bottom-nav` (contained, below 1024). Compare tray is not
composed here; compare entry from cards is the compare pattern's
contract and is stated as such.

Scenarios:

| Id | Label | Proves |
|---|---|---|
| `standard-results` | Standard results | Count scope stated, grid geometry, sponsored item labelled in relevance order |
| `filtered-applied` | Filters applied | Chips render applied state only; chip removal and clear-all emit one change each |
| `filter-sheet-draft` | Filter sheet, draft and apply | Recommended stage 390; draft edits never appear as chips; discard on non-apply close; apply emits once. Simulated count fetch, disclosed timing |
| `zero-results` | Zero results | Recovery ladder; no sponsored or unrelated fill disguised as matches |
| `loading-first` | First load | Skeleton grid box-for-box; absent items with loading status is not zero |
| `stale-and-error` | Stale, then error | Refresh keeps prior results labelled stale; error is never rendered as confirmed emptiness |
| `sponsored-scope` | Sponsored labelling | Sponsor name required or placement suppressed; sponsored absent inside explicit sort |
| `load-more-end` | Load more to the end | Remaining count exact or absent; end state stated, no infinite scroll |

Host owns: query and facet URL grammar, counts and their scope,
ranking, sponsored eligibility, correction of the query, facet counts
with sequence tokens. Do: label sponsored per card and in the toolbar.
Don't: fill zero results with unrelated products. Do: keep draft
filter state out of chips and URL. Don't: silently select a default
sort the surface did not declare.

### 8.2 `product-detail` - Product detail page

Defaults: scenario `standard`, stage Full. Evidence: spacing 11.2;
gallery section 1 composition order; buy-box badge caps; sticky buy
bar contract; seller, review, Q&A, return placement rules.

Components, diagram order: `bz-market-header`, `bz-breadcrumb-trail`,
`bz-image-gallery` with `bz-media-viewer` sibling opened on
`bz-media-open`, title block (host), `bz-rating-stars` detail size
with review summary, `bz-price-tag` detail form, `bz-variant-picker`,
`bz-stock-status` detail context, delivery promise strip (host copy
from structured facts), buy-box panel (host panel composing price,
`bz-quantity-stepper` detail size, buy actions, `bz-trust-badge` plus
assurance list, `bz-return-terms` compact), `bz-seller-card`,
description and specs (host), `bz-review-card` list with summary,
`bz-qa-item` list, related `bz-product-card` rail, `bz-sticky-buy-bar`
(contained, below 768 stage width; buy box carries actions at 768 and
up), `bz-market-footer`. Wishlist and share are host actions outside
the gallery stage; stage corners are disclosure space.

Scenarios:

| Id | Label | Proves |
|---|---|---|
| `standard` | Standard product | Gallery, variant, price, stock, and buy box agree; one primary action |
| `variant-required` | Variant not chosen | No default selection invented; buy blocked with the reason named; not-made versus out-of-stock distinct |
| `out-of-stock` | Out of stock | Notify path replaces buy; price and stock never contradict |
| `sale-reference` | Sale with reference price | Percent only from lowest-30-day reference; amount leads, percent follows |
| `media-disclosure` | Media disclosure | AI/edited and source chips on stage, full sentence in caption, unsuppressible |
| `reviews-and-qa` | Reviews and questions | Verified-delivered denominator, disclosure before persuasion, exact-share histogram |
| `price-unavailable` | Price unavailable | Empty price area, no zero shown, buy actions state why they cannot proceed |

Host owns: variant resolution and its price/stock consequences,
delivery promise facts, related-product selection and labelling,
description and spec content. Do: keep disclosure chips above every
host overlay. Don't: put sale or campaign chips inside the gallery
stage frame. Do: move buy actions into the sticky bar below 768.
Don't: show both bar and buy-box primaries at one width.

### 8.3 `compare` - Compare products

Defaults: scenario `offers`, stage 768. Evidence: compare spec
sections 1 and 18 (recipe owed to this seat; this section is that
recipe's showcase form).

Components, diagram order: `bz-market-header`, results or detail entry
surface (host, represented by `bz-product-card` entries with compare
toggle), `bz-compare-tray` (proposed; contained sticky, minimised
form), `bz-compare-table` (proposed; in-flow route content, offers
mode then specs mode), `bz-toast-stack` (undo-remove), `bz-empty-state`
(zero items), replace-picker sheet (host composition over the tray
contract). Opening compare is host navigation inside the demo stage:
the table replaces the entry surface in the stage, with a back action
returning to it; the tray never spawns a modal.

Scenarios:

| Id | Label | Proves |
|---|---|---|
| `offers` | Offers, same product | Landed total only when every part is exact; pending delivery never Free or zero |
| `specs-missing` | Specs with missing values | Missing never equals no; pending, stale, and not-applicable are labelled states |
| `tray-full` | Tray full, fifth rejected | No silent eviction; rejection announced with replace path |
| `sponsored-not-first` | Sponsored offer | Labelled, never silently first; column order is host order |
| `minimised-tray` | Minimised tray | One-sticky-bar claim and exclusion zone; count and reopen path stated |
| `empty` | Nothing to compare | Empty state composition; no empty table shell, no fake columns |

Host owns: selection state and its URL form, add paths from card and
detail, tray-to-table routing, undo wiring, attribute normalisation
for specs mode. Do: lead offers mode with total landed cost when exact.
Don't: crown a winner, score, or sort by score anywhere. Do: reject
the fifth add with a reason. Don't: evict silently to make room.

### 8.4 `cart` - Cart page and drawer

Defaults: scenario `multi-parcel`, stage 390. Evidence: spacing 11.3;
cart-drawer section 1; cart-line-item parcel contract; free-delivery
progress scopes; trust placement caps.

Components, diagram order: `bz-market-header` (standard kind),
title and count (host), parcel groups (host composition: parcel
heading, `bz-cart-line-item` rows, per-parcel delivery state,
`bz-free-delivery-progress` per scope), `bz-coupon-box` collapsed
disclosure, `bz-price-summary`, assurance list (host-slotted, maximum
three claims, no badge), sticky checkout bar (host bar, contained,
below 900 stage width; summary column sticky at 900 and up),
`bz-cart-drawer` (overlay form of the same cart, opened from the
header cart action), `bz-empty-state`, `bz-toast-stack` (undo remove
and save-for-later), `bz-market-footer`.

Scenarios:

| Id | Label | Proves |
|---|---|---|
| `multi-parcel` | Multi-parcel cart | Per-parcel grouping, fees, and progress scopes never pooled across sellers |
| `single-parcel` | Single parcel, progress | Free-delivery progress from host threshold; exact remaining amount or no claim |
| `price-stock-change` | Price and stock changed | Changes acknowledged explicitly; checkout blocked until acknowledged, reason named |
| `coupon-applied` | Coupon applied and invalid | Realised amount stated; invalid code refuses without removing the applied voucher |
| `drawer-review` | Cart drawer review | Opens over page, labelled; same lines and summary as the page; focus trap and return |
| `empty` | Empty cart | Empty state with recovery; no filler rail dressed as the cart |
| `save-for-later-undo` | Save for later, undo | Simulated host confirms after 1 second; undo window fixed and stated |

Host owns: parcel grouping and headings, totals verified to the
poisha, threshold eligibility per scope, selection state if offered,
checkout handoff. Do: scope free-delivery progress per parcel. Don't:
pool sellers into one threshold. Do: keep the drawer a review surface.
Don't: put delivery-method or payment selection inside the drawer.

### 8.5 `checkout` - One-page checkout

Defaults: scenario `guest-first-paint`, stage 390. Evidence: checkout
spec section 3 normative recipe and section 14 fixture list; spacing
11.4. The section 14 list is longer than eight scenarios by design:
basis-taxonomy and bar-state fixtures live on the checkout-section
detail page, and this page scenarios the composition. The scenarios
section states that division in words.

Components, diagram order: checkout header variant of
`bz-market-header` (logo, help, step slot; no bottom nav, no promo),
progress strip (host, text first), error summary slot
(`bz-error-summary`, absent until first failed attempt), section 1
Contact and address (`bz-checkout-section` composing `bz-phone-field`,
`bz-address-form` / `bz-address-book`, `bz-otp-input` only on risk
step-up), section 2 Delivery (`bz-delivery-options` per parcel,
`bz-delivery-slot-picker` where offered), section 3 Payment
(`bz-payment-picker`), section 4 Review items (`bz-cart-line-item`
rows, coupon box, order note, assurance lines), `bz-price-summary`
(sticky summary column at 900 stage width and up, in flow below),
terms lines (host copy), `bz-sticky-place-order-bar` (contained below
900; contained in the summary column at 900 and up). One primary
commit exists at every width.

Scenarios:

| Id | Label | Proves |
|---|---|---|
| `guest-first-paint` | Guest checkout, first paint | Phone first, no sign-in wall, no OTP in normal COD, sections upcoming and current |
| `saved-address` | Saved address picker | Device-saved honesty sentence; chosen address fills fields visibly; zone consequences flow |
| `otp-step-up` | Simulated OTP step-up | Threshold reason stated before send; panel inside section 1; section cannot complete outstanding |
| `stale-after-edit` | Stale after address edit | Delivery and payment stale with reasons; place-order blocked naming the stale section |
| `blocked-error-summary` | Blocked attempt, error summary | Attemptable blocked commit; summary links expand sections and focus fields; live repair |
| `multi-parcel-pending` | Multi-parcel, pending fee | Per-parcel delivery groups; pending fee never Free; incomplete total never labelled Total |
| `cod-advance-split` | COD advance split | Due-on-delivery leads; advance with refund terms; fee before handoff; PIN never on merchant page |
| `unknown-outcome` | Unknown outcome | Check-status is the only primary action; pay-again unrepresentable while unknown |

Host owns: section state machine and stale propagation, zone and fee
resolution, payment handoff and return landing, totals verification,
terms copy. Do: keep all four sections in the DOM from first paint.
Don't: hide fees behind artificial gating. Do: state the OTP reason
before sending a code. Don't: pre-select a payment method the host
data did not choose.

### 8.6 `order-tracking` - Order tracking

Defaults: scenario `in-transit`, stage 390. Evidence: order-lookup
section 17.5 recipe directive; spacing 11.6 reading shell (max 720px
centred at every stage width); timeline parcel contract; return and
refund stack order.

Components, diagram order: `bz-market-header`, `bz-order-lookup`
(guest entry), `bz-order-status-header` (aggregate status derived,
never host-supplied), parcel cards (host composition: parcel heading,
`bz-order-timeline` one parcel one journey, compact line items,
amount block in price-summary geometry), `bz-delivery-slot-picker`
reschedule where offered, `bz-return-terms` full form,
`bz-return-flow` and `bz-refund-summary` after delivery,
`bz-empty-state` orders form, help and actions row (host),
`bz-market-footer`. Fictional order IDs are disclosed in the scenario
caption and beside the lookup field.

Scenarios:

| Id | Label | Proves |
|---|---|---|
| `guest-lookup` | Guest lookup | Enumeration-proof failure: byte-identical response for wrong ID and wrong phone |
| `in-transit` | In transit, two parcels | Exception-first aggregate; per-parcel timelines; absolute Asia/Dhaka timestamps, no countdown or percent |
| `exception-delayed` | Delivery exception | Exception leads the header; reason, effect, and next action stated |
| `delivered-returns` | Delivered, return window | Claim-complete return terms: guarantor, window, condition, cost, remedy |
| `refund-in-progress` | Refund in progress | Three refund clocks distinguished; COD payout destination without any PIN field |
| `slot-reschedule` | Reschedule delivery slot | Absolute-dated slots, exact capacity or no claim, cutoff derived |
| `empty-orders` | No orders yet | Orders empty state; lookup still offered without implying an account |

Host owns: lookup verification and rate limiting, aggregate derivation
inputs, parcel data, help channels. Do: derive aggregate status from
parcels. Don't: accept a host-supplied aggregate that contradicts
them. Do: scope every timeline to one parcel. Don't: merge parcels
into one journey to look simpler.

## 9. Guidance: do/don't and honesty notes

Geometry and rules reuse the detail template section 10.1 exactly:
pairs side by side at 768px and up (gap `--bz-space-6`), stacked
below, Do first in DOM and visual order; header row `check-disc` plus
"Do" in `--bz-success-text`, `error-cross` plus "Don't" in
`--bz-danger-text`, word carrying the meaning; panel `--bz-surface`,
1px `--bz-border`, `--bz-radius-md`, 3px inline-start edge
`--bz-success` or `--bz-danger`; body is a live mini-fixture where the
misuse renders, or the offending markup or wiring in a small code
block where the misuse is a host behaviour (pooling parcels, filling
zero results), then one to two sentences of rule and consequence.
Don't fixtures are labelled "Misuse example" and obey the demo-data
charter.

- Minimum two pairs, maximum four per pattern, drawn from section 8's
  pairs and the specifying specs' honesty rules. Invented strawman
  guidance is banned; a pattern with fewer recorded misuse modes
  states that plainly rather than padding.
- Honesty notes follow the pairs: the claims this composition refuses
  to make, one line each, `body` role, `shield-check` icon key at 18px
  in `--bz-primary-text` where the note is a refusal guarantee. No
  conformance badge, score, or checkmark graphic appears.

## 10. Code: copyable composition snippet

### 10.1 Snippet structure

Heading "Code". Caption above the block, plain words: "One file per
component. No build step, no dependencies. Adjust paths to where you
place the files. Demo values are fictional." The block shows, in
order:

1. Import lines: one module script element per composed component
   file, in diagram order, paths relative to a host page root using
   manifest file names. Proposed components are included only when
   shipped (section 7.2); the caption never claims a CDN, registry,
   or versioned URL the project does not publish.
2. A blank line, then the composition markup skeleton for the current
   scenario: host regions and component tags in diagram order,
   attributes in manifest order, structured data shown as a named
   host variable assignment rather than inlined fixture JSON, slot
   content indented two spaces per level. Fictional values that must
   appear to make the skeleton readable carry a trailing comment
   marking them demo values.
3. A wiring sketch: event listener registrations naming the host
   handler for each wiring-table row, with handler bodies shown as
   one-line comments stating the state change. The sketch is labelled
   by a comment line: "Host wiring sketch - handlers are yours to
   implement; the contract is the wiring table above."

The snippet is a skeleton, and says so. It is not a runnable store,
and no copy claims otherwise. What it guarantees is exact: tag order,
attribute names, event names, and handler obligations match the live
demo and the wiring table, because all three generate from the same
route-module data.

### 10.2 Generation and copy

- The markup skeleton regenerates when the scenario changes, within
  the same frame as the stage update; a snippet describing a different
  scenario than the stage shows teaches distrust. Visitor interaction
  inside the demo does not regenerate the snippet: hand-driven state
  is not a composition. The block header names the scenario the
  snippet describes.
- Code block geometry, typography, and syntax colouring reuse detail
  template section 6.2: `--bz-surface-inset` fill, 1px `--bz-border`,
  `--bz-radius-md`, padding `--bz-space-6`, mono at `body-sm` with the
  mono-in-context factor, line height 1.55, `--bz-text`, maximum
  block size 480px with internal scroll, horizontal scroll for long
  lines, code never wraps, tab size 2, no line numbers. Token names
  only for syntax colour; fully legible in forced-colors and
  greyscale.
- One copy button per block, header row with file or scenario name in
  mono `caption` at inline-start and the button at inline-end: ghost,
  44px minimum, `copy` icon key at 18px plus "Copy" label. Success:
  label becomes "Copied" with `check` icon key for 2 seconds, polite
  announcement "Code copied." Failure: label states the failure, the
  block text is selected programmatically, announcement states the
  failure. Focus remains on the button. Copied text is the exact
  block text, no added attribution or marketing comment.

## 11. Lazy loading and budgets per pattern

### 11.1 Boundaries

Per shell section 7, specialised for patterns:

| Boundary | Loads when | Contains |
|---|---|---|
| Shell bundle | initial document | pattern manifest index fields (section 2.2) |
| Pattern route module | pattern route first mounts | template rendering, composition copy, diagram, wiring table, guidance, default scenario data |
| Scenario chunk | a non-default scenario is first selected or prefetched | that scenario's host state and fixture data |
| Component file | the pattern first mounts that component | the single self-contained component file, dynamic import, exactly as shipped |

Rules:

- Component files are imported one per component by dynamic import of
  their same-origin relative path, never bundled together. A component
  already defined from another route is never re-imported. The
  showcase proves the single-file claim by consuming the files exactly
  as shipped.
- No pattern preloads another pattern, the search index, or the icon
  manifest. Prefetch follows the shell rule: hover or focus on an
  index card, sidebar entry, prev/next link, or scenario chip for
  120ms, or pointerdown on it, prefetches that route module or
  scenario chunk; suppressed under data saver and 2G or slow-2G.
  Prefetch fetches only; it never executes route code or mounts a
  demo.
- Unmounting a pattern removes its DOM and listeners and closes its
  demo overlays; it never unloads code or undefines custom elements.

### 11.2 Budgets

Deterministic gzip, measured in CI:

| Payload | Budget |
|---|---|
| Patterns index | shell only; manifest index fields inside the 60KB shell budget |
| Pattern route module plus default scenario | at most 35KB gzip, the shell route cap |
| Each additional scenario chunk | at most 10KB gzip |
| Component files a pattern imports | counted in the route readout, budgeted by their own per-file tiers, not double-counted into the 35KB |

Per-pattern component import counts (manifest-derived, stated so the
readout is auditable; counts change only by manifest edit):

| Pattern | Component files imported | Notes |
|---|---|---|
| `results-page` | 13, plus 1 of pagination or load-more | Grid mounts one card definition, many instances |
| `product-detail` | 17 | Media viewer imports on first open intent, not first paint |
| `compare` | 6 | Tray and table are proposed files; page publishes when they ship |
| `cart` | 9 | Drawer file imports on first drawer open, not first paint |
| `checkout` | 14 | OTP file imports only in the step-up scenario |
| `order-tracking` | 10 | Return flow imports only in delivered and refund scenarios |

Deferred-import rule: a component used only by a non-default scenario
or only behind an open intent is imported at that moment, with the
trigger showing its pending state per the buttons spec; the scenario
caption never claims instant availability the network has not
delivered. A pattern whose route module exceeds 35KB splits scenario
data into chunks before it splits composition copy: the wiring table
and diagram are the page's contract and load with the route.

The byte readout in the title block (section 4.2) reports route module
plus default scenario, and component files imported so far, labelled
gzip, tabular numerals. It updates when a scenario chunk or deferred
component loads, with the new total stated; it never decreases and
never estimates.

### 11.3 Loading, error, and race behaviour

- Route mount shows the view skeleton (heading bar, paragraph bars,
  stage block) only if loading exceeds 150ms; the `h1` text is present
  from the first frame from manifest data, so title and focus are
  correct during loading. Stage skeleton blocks reserve the stage
  geometry, are `aria-hidden`, static under reduced motion, with a
  visually hidden "Loading demo" status resolving to silence.
- A failed route or scenario import renders the shell route error view
  naming what failed by slug, with Retry and links to Patterns index
  and Home; focus moves to the error heading; shell chrome keeps
  working. A failed single component import degrades in place: that
  component's stage region renders the error form (`error-cross` icon
  key, what happened, effect, next action, Reload button) while the
  rest of the composition, composition list, wiring table, guidance,
  and snippet still render. Documentation must not die with one demo
  file, and the failure never renders as an empty region that looks
  like an empty state.
- Rapid navigation and rapid scenario switching resolve by mount
  token: the last requested route or scenario wins regardless of
  import resolution order; stale resolutions mount nothing, move no
  focus, and write no title or announcement.
- Offline after first load: visited patterns keep working from cache;
  an unvisited pattern or scenario shows the error view with offline
  wording when the browser reports offline. No service worker, no
  offline promise in copy.

## 12. Page states: unknown, no-JS, broken fixture

### 12.1 Unknown pattern and scenario

Unknown pattern: shell unknown-route view (section 2.1). Unknown
scenario: default scenario plus caption (section 2.3). Unknown
section value: page renders at top, bad value removed by history
replacement. Malformed query: route renders with defaults, query left
in place, shell never throws on a hostile hash.

### 12.2 Broken fixture

A scenario whose fixture data violates a component contract (totals
that do not verify, sponsored placement without sponsor name, complete
section without summary) is a build defect caught by validation
(section 15), not a visitor state. If one reaches production, the
components render their specified refusal states - that is the
contract working - and the event log surfaces any undeclared emission.
The page never patches fixture data at runtime to look finished.

### 12.3 No-JS fallback

Without JavaScript, pattern routes cannot mount; the shell fallback
page lists the six patterns by title and description as text, each
linking to its specifying spec file in the repository, under a heading
stating that live demos need JavaScript. No dead scenario chips, no
disabled stage pretending to work. The index honesty note renders in
the fallback too.

## 13. Dark, forced-colors, reduced motion, Bangla, RTL

These are shell states (section 0, law 9); this section states the
pattern-page obligations under each. Context states are never
duplicated as scenarios.

- **Dark.** Token pairs only, canonical dark values; elevation by
  lightness ladder. Stage frame, diagram panel, tables, and guidance
  panels use the same surface tokens as the detail template. Demo
  components theme through the same tokens; the stage adds no local
  colour. Selected chips and stage options keep ring plus weight plus
  check in both themes.
- **Forced-colors.** Closed system-colour vocabulary per the focus
  spec: text `CanvasText`, surfaces `Canvas`, borders `CanvasText`,
  links `LinkText` underlined, focus `Highlight`, selected chip fill
  `Highlight` with `HighlightText` label and check, diagram and code
  panels bordered `CanvasText` with syntax colour removed, do/don't
  edge colours replaced by the word and icon shape (already the
  carrier). `forced-color-adjust: none` is banned outside the closed
  swatch allowlist, which pattern pages do not use. Every scenario
  state remains separable with colour removed, because the composed
  components guarantee it and the chrome adds no colour-only signal.
- **Reduced motion.** Duration tokens collapse to 0 under the dual
  trigger (OS preference and the shell motion toggle). Stage width
  snaps, scenario switch is instant, skeleton is static, demo
  components show end states identical to motion-on end states. No
  information rides on animation anywhere in the section.
- **Bangla.** All chrome strings from the catalog with reviewed
  Bangla: index, titles, scenario labels and captions, disclosure,
  composition role phrases, guidance, accessibility notes. Tags,
  scenario ids, event names, and code never localise. Bangla
  line-heights per typography roles; no letter-spacing, no uppercase
  transform on Bangla; chips and cards grow in block size, never
  truncate labels. Demo data localises as host content would: product
  and seller names in Bangla script in Bangla mode, still fictional,
  still labelled. Numerals follow the shell numerals toggle with
  typography defaults: Latin for price, OTP, phone, and IDs; Bengali
  for prose counts and dates unless overridden. Money stays Latin
  tabular in every mode.
- **RTL test mode.** Logical properties throughout chrome and stage;
  the demo mirrors as a production host would, including drawer and
  sheet anchoring, chevron and arrow icon flips per the registry flip
  registry, and cart icon flip per coordinator ruling R1. Code blocks
  and the composition diagram remain LTR (`dir="ltr"` on those panels)
  because markup order is not prose; their captions localise and
  mirror. Order IDs, phone numbers, and amounts are bidi-isolated
  inside sentences.
- **200 percent text zoom and 400 percent reflow.** Breakpoints apply
  by effective width; scenario chips wrap, tables scroll in their
  regions, the stage keeps its labelled width and scrolls in its
  wrapper. No chrome target shrinks below 44px at any scale.

## 14. Accessibility contract

### 14.1 Page level

- Exactly one `h1`; section headings `h2`, subsections `h3`; heading
  navigation reaches Demo, Composition, Scenarios, Guidance, Code,
  Accessibility in order. Skip links per shell: to main content, and
  on pattern pages a second skip link "Skip live demo" targeting the
  Composition heading, because a full composition is a long tab
  sequence and keyboard visitors must be able to bypass it without
  the demo being hidden from the tab order for those who enter it.
- Route change focus, drawer and overlay focus return, and
  section-link focus follow shell section 10. Scenario switching and
  stage controls keep focus on the activated control (sections 5.3,
  6.3). Copy feedback announces without moving focus.
- One polite live region for shell announcements (scenario changed,
  demo reset, code copied, stage width applied). Demo-internal live
  regions belong to the composed components and announce demo state;
  the two never duplicate the same message. Assertive announcements
  come only from demo components whose contracts specify them (error
  summary, unknown outcome), never from chrome.
- All chrome targets at least 44px; focus ring is the shell double
  ring with clearance so it never clips against the stage frame,
  chip row, or table scroll regions. Scroll-padding honours the shell
  header token on the page and demo sticky tokens inside the stage.

### 14.2 Demo containment in the accessibility tree

A composed demo contains header, navigation, main, and footer
landmarks in production; inside documentation they would duplicate
the shell's landmarks and corrupt heading navigation. Therefore:

- The demo root is one labelled region (section 5.2). Demo-internal
  banner, contentinfo, and main landmarks are demoted to generic
  containers with their accessible names preserved as region labels
  where the component contract names them; the production landmark
  structure is documented in the composition diagram and snippet,
  where a host copies it. The demo never creates a second banner or
  contentinfo in the documentation page.
- Demo heading levels offset below the Demo `h2`: the demo page title
  renders at `h3` visual role matching its production role, section
  headings at `h4`, through the components' heading-level contracts
  where they exist and host heading choice where the host owns the
  heading. The snippet shows production levels; the composition
  section states the offset rule in one sentence so the difference is
  documented, not discovered.
- Demo skip links are omitted in the stage (the shell skip links and
  the skip-demo link cover the need) and shown in the snippet, where
  a production host needs them.
- Focus trap behaviour inside demo overlays is the components' real
  behaviour. Tab order passes through the demo in DOM order; no
  `tabindex="-1"` is applied to demo fixtures to shorten the sequence.

### 14.3 Names, announcements, and known limits

- Scenario chips, stage options, reset, copy, and clear-log controls
  carry visible text labels; icon-only chrome is banned on pattern
  pages. Accessible names state the instrument and value ("Stage
  width 390 pixels", "Scenario: Zero results").
- The event log is a list, not a live region: entries do not announce
  per emission, because the demo components already announce their
  state changes and double announcement is noise. The log heading and
  caption state what it contains.
- Accessibility notes section per pattern: structured entries (Keyboard,
  Focus, Names and announcements, Touch targets, Motion, Forced
  colors, Language and direction, Known limits) covering the
  composition-level contract only; component-level notes live on
  detail pages and are linked, not copied. Known limits is mandatory:
  a pattern with none recorded renders the records-not-a-guarantee
  sentence from the detail template. No conformance claim, badge, or
  score appears.

## 15. Acceptance checks (measurable)

Automatable in the browser-check suite unless marked matrix/manual.
Viewports: 390x844 and 1440x900 minimum, plus 320px width and 200
percent text scale for chrome checks.

- **P1 Admission.** The manifest contains exactly the six admitted
  slugs; index, sidebar, home patterns entry, and search contain no
  other pattern name, no coming-soon text, and no disabled pattern
  card. Refused candidates from section 1.3 appear nowhere as
  patterns.
- **P2 Index.** Six cards in journey order; each card one tab stop;
  fact-line counts equal manifest component and scenario counts;
  honesty note present; no live component mounted on the index route;
  index payload is shell only.
- **P3 Disclosure.** Fictional-data disclosure present above the stage
  and in the stage caption on every pattern, every scenario, both
  languages, both themes; not dismissible; simulated scenarios name
  the simulation and timing before interaction.
- **P4 Stage truth.** At each stage width, the printed container size
  equals the demo root inline size within 1px; results filter
  presentation is sheet below 1024 stage width and inline at 1024 and
  up regardless of documentation viewport; a stage wider than the
  screen scrolls in its wrapper with both numbers printed; no
  transform scaling of the demo at any width.
- **P5 Scenario switching.** Each scenario applies atomically, updates
  the query by replacement, keeps focus on the chip, announces the
  change, and clears the log; unknown scenario id renders the default
  plus caption; recommended stage width applies and is announced;
  leaving the state space shows the modified caption and Reset
  restores the exact scenario state.
- **P6 Composition integrity.** Diagram tag order equals snippet tag
  order equals demo DOM order; component list equals the set of
  components mounted across scenarios; every component link resolves
  to a registered slug; proposed components are marked and their
  pattern page is absent until their files ship.
- **P7 Wiring honesty.** Every event emitted during scripted demo
  interactions appears in the wiring table and the log; do-not-log
  payloads appear as withheld field names; an injected undeclared
  event renders the mismatch row; the log fabricates no entry and
  caps at 50 with the dropped count stated.
- **P8 Snippet.** Snippet regenerates on scenario change and names
  its scenario; import lines equal the composed file set; copy copies
  exact block text with success and failure feedback; snippet states
  it is a skeleton and marks demo values.
- **P9 Budgets.** Shell plus index at most 60KB gzip; each pattern
  route module plus default scenario at most 35KB gzip; each scenario
  chunk at most 10KB gzip; deferred components (media viewer, cart
  drawer, OTP, return flow) absent from network log until their
  trigger; no pattern route fetches another pattern, the search
  index, or the icon manifest; byte readout equals CI manifest values
  or is absent.
- **P10 Loading and failure.** Skeleton only after 150ms; `h1` correct
  from first frame; failed route shows the error view with focus on
  its heading; failed single component degrades in its region while
  composition, wiring, guidance, and code still render; rapid
  navigation and scenario switching settle on the last request.
- **P11 Money and claims in demos.** Every demo total verifies to the
  poisha from visible rows; pending fees never render Free or zero;
  incomplete totals never labelled Total; sponsored placements carry
  sponsor names; percent claims only from lowest-30-day reference;
  deadlines show absolute ends. Fixture arithmetic is checked from
  rendered text, not fixture source.
- **P12 Keyboard and focus.** Full keyboard walk of each pattern page:
  skip links first, skip-demo bypasses the stage, no focus falls to
  body on route change, scenario switch, overlay open or close, or
  reset; demo overlay traps and returns per component contract; focus
  ring visible and unclipped at every stop, including inside the
  stage scroll region under demo sticky chrome.
- **P13 Landmarks and headings.** Exactly one banner, one main, one
  contentinfo per pattern page; demo region labelled; demo headings
  offset below the Demo heading; heading outline has no skipped level
  in chrome.
- **P14 Context matrix (matrix/manual).** Each pattern in dark,
  forced-colors emulation, reduced motion, Bangla, RTL test mode,
  `beng` numerals, 200 percent text: no overflow at 320px, no
  truncated chrome labels, selected states separable without colour,
  code and diagram LTR in RTL, money Latin tabular, disclosure present
  and legible in every cell.
- **P15 Zero emoji, token names, icon keys.** Validator scan of the
  section's copy, fixtures, and snippets: zero emoji codepoints, zero
  colour literals outside canonical specs, every icon reference a
  delivered registry key, zero external requests from any pattern
  route.

## 16. Conflicts flagged, with the side taken

- **C1. How many patterns exist.** `showcase-home.md` section 7.2
  rules exactly one pattern card is designed because exactly one
  pattern specification is delivered, and names checkout, product
  detail, and cart as undelivered. Later and sibling specs specify
  those compositions normatively (checkout section 3 and 14,
  order-lookup 17.5, compare sections 1 and 18, spacing section 11
  with placement contracts). Side taken: admission by the section 1.1
  evidence criteria, yielding six patterns; home's underlying law (no
  undelivered pattern named anywhere) is preserved and strengthened
  into section 1.3. Home's patterns entry must expand from one card to
  the manifest-driven set or link to the index; audit seat 97
  ratifies the home change, seat 85 confirms no other seat counts
  patterns differently.
- **C2. Component route form.** Shell: `#/components/<slug>` with
  `section` and `preset` query keys. Detail template:
  `#/components/<tag>` with section as a path segment. Side taken:
  shell form for all pattern-page links and manifest data (slugs, not
  tags), because the shell owns routing and the registry. Seat 85 or
  audit 97 ratifies one form library-wide; pattern pages change only
  link generation if the ruling flips.
- **C3. Index richness versus shell rendering.** Shell: patterns index
  is a shell-rendered list (title, one-line description, link) costing
  no extra payload. This spec: cards with icon, fact line, and honesty
  note, still shell-rendered from manifest index fields inside the
  60KB budget. Side taken: richer card, same boundary; if the shell
  budget cannot carry the manifest fields, fact lines drop before
  descriptions do. Seat 85 ratifies the manifest field set against
  the measured shell size.
- **C4. Stage height and internal scroll.** Detail template: stage
  grows naturally, horizontal scroll only. Pattern demos are whole
  pages with sticky and contained bottom bars that only prove
  themselves inside a viewport. Side taken: Viewport height mode with
  internal scroll as default, Full page mode for reading, both
  labelled honestly (section 5.4). Audit seat 97 ratifies the nested
  scroll against keyboard and screen-reader walk results (P12).
- **C5. Scenario-coupled stage width.** Detail template: preset never
  resets stage width. Filter-sheet and drawer scenarios are only
  visible below their container thresholds. Side taken: a scenario may
  recommend and apply a stage width, disclosed and announced, freely
  changeable after (section 5.3). Audit seat 97 ratifies; if refused,
  those scenarios keep the visitor width and explain the threshold in
  the caption instead.
- **C6. Snippet generation depth.** Detail template: snippet generated
  from live playground state, exact markup. A composition's exact
  state includes host data no snippet should inline. Side taken:
  scenario-generated markup skeleton plus wiring sketch, labelled as a
  skeleton, exact in tags, attributes, events, and obligations
  (section 10). Seat 85 ratifies the skeleton contract against the
  manifest generation machinery.
- **C7. Proposed components in admitted patterns.** Results needs
  `bz-results-toolbar`, `bz-filter-chips`, `bz-load-more`; compare
  needs both compare components; none is in the shipped 32. Side
  taken: patterns are admitted on specification evidence, marked
  Proposed in the component list, and publish only when their files
  ship; no lookalike substitution, no coming-soon page meanwhile
  (section 7.2). Audit seat 97 ratifies publish gating per pattern
  against the Phase 3 component build order.
- **C8. Demo landmark demotion.** Production compositions use banner,
  main, and contentinfo; documentation containment demotes them
  (section 14.2), so the demo's accessibility tree differs from the
  snippet's. Side taken: demote in stage, document production form in
  diagram and snippet, state the offset rule on the page. Audit seat
  97 ratifies against heading-navigation checks (P13).
- **C9. Compare admission scope.** The compare recipe was owed to a
  patterns seat generally; this seat admits it as the sixth pattern
  under the same criteria as the five surface patterns. Side taken:
  admitted, journey position after product detail. Audit seat 97
  ratifies journey order and whether compare entry from results cards
  is wired in the results demo or only stated.
- **C10. Token and icon drift inherited.** Focus-inner token naming,
  chip geometry, and undelivered keys (`settings`, `more-vertical`)
  drift across sibling specs per design-integration. Side taken:
  canonical colour token names and delivered icon keys only; this
  spec references no undelivered key. Seat 85 owns reconciliation;
  audit seat 97 verifies P15.

Ratifications owed: seat 85 - C2 route form, C3 manifest fields
against shell budget, C6 snippet generation, C10 token and icon
reconciliation. Audit seat 97 - C1 pattern count and home entry, C4
stage scroll, C5 scenario stage width, C7 publish gating, C8 landmark
demotion, C9 compare admission and journey order.

## 17. Out of scope and deferred

- Component contracts, scenario fixture data values, and Bangla string
  content: owned by component specs, route-module authors, and the
  strings catalog with speaker review. This spec fixes structure,
  labels' obligations, and honesty rules, not copy.
- Search ranking over patterns: the search seat indexes manifest
  titles, descriptions, and scenario labels; this spec supplies those
  fields.
- A drawn composition diagram, pattern video, or screenshot cells:
  refused in section 7.1; screenshots are never state proof.
- Patterns refused in section 1.3 stay refused until a specifying
  spec meets the admission criteria. Their absence is the honest
  state, not a backlog promise, and no surface in the showcase may
  present it as one.
