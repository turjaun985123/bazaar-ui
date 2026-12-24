# BazaarUI redesign — showcase foundations: typography, spacing and layout

Seat 79 of 100, Phase 2 (design). Design specification only; no product
code is changed by this file. Phase 3 appliers implement against it and
GitHub Actions CI is the only judge.

Slice: how the non-colour foundations are presented on the showcase —
type scale and Bangla specimens, numeral rules, spacing scale,
containers and product grid, control heights, radius, shadow and
elevation, motion durations and easings with reduced-motion behaviour,
and the focus-ring specimen. Colour is seat 77
(`showcase-foundations-colour.md`) and icons are seat 78
(`showcase-foundations-icons.md`); this spec links to both and
duplicates neither.

Canonical inputs, in precedence order where they conflict:

1. `docs/redesign/research-integration.md` — Phase 1 law: hash-routed
   lazily mounted documentation shell; Foundations holds tokens,
   colour, typography, icons, motion, accessibility, localisation,
   honesty; global toggles theme, language, numerals, RTL test mode,
   motion, all persisted and URL-overridable; shell plus index at most
   60KB gzip, any foundations route at most 35KB gzip; honest demo
   data; zero emoji; no external fonts, images, libraries or CDNs.
2. `docs/redesign/design-integration.md` — Phase 2 coordinator rulings,
   including the canonical-source ruling and seat 85 / audit seat 97
   owning token-name and token-count reconciliation inside the
   semantic cap of 52.
3. `showcase-shell-ia.md` (seat 73) — route grammar, closed
   foundations slug list, shell geometry, toggle placement and query
   contract, focus on route and section change, lazy-loading budgets.
4. Foundation specs: `typography.md` (seat 5), `spacing-layout.md`
   (seat 3), `radius-shadow-elevation.md` (seat 4), `motion.md`
   (seat 6), `focus-forced-colors.md` (seat 7), with `buttons.md`,
   `inputs.md`, `badges-chips.md` and `cards-surfaces.md` as interface
   consumers. Where those four disagree with seats 3 to 7 on a token
   name or geometry, seats 3 to 7 win on this page and the disagreement
   is recorded in section 17.

Standing law applied throughout: zero emoji anywhere on these pages,
including specimens and demo copy; every glyph is a custom icon from
the delivered registry, referenced by key only, or real text; the taka
sign is a currency glyph, not an icon, and appears only inside the taka
span of `typography.md` section 7.3; token names only in prose and in
page code — every displayed value is read from the token or the
manifest at runtime, never typed into markup; no external fonts,
images, libraries or CDNs; system font stacks only, no webfont, ever;
counts are computed from data, never typed; touch targets at least
44px; logical properties throughout.

## 0. Decisions taken in this spec

1. **Four existing routes, no new slug.** The shell grammar closes the
   foundations slug list at `tokens`, `colour`, `typography`, `icons`,
   `motion`, `accessibility`, `localisation`, `honesty`. There is no
   `spacing`, `layout` or `radius` slug, so this slice is presented as
   one suite across four of the existing routes (section 1.1) rather
   than inventing a ninth foundations page the shell navigation does
   not know. Conflict C1.
2. **Both scripts, both numeral systems, both themes where comparison
   is the subject.** Type specimens always show Latin and Bangla;
   numeral specimens always show Latin and Bengali digits; radius,
   shadow, elevation and focus specimens always show light and dark
   pinned side by side. The global toggles style the page chrome and
   the prose counts; they never hide half a specimen. This matches the
   colour page decision and for the same reason: hiding one side hides
   the subject.
3. **Values are resolved, not transcribed.** Specimen geometry is
   painted by the tokens themselves (`var(--bz-space-6)` is the bar;
   the token is the specimen), and the number printed beside it is read
   back from computed style at runtime. A typed value would be a second
   source of truth and would rot; a resolved value cannot disagree
   with what components paint.
4. **Copy copies the name, never the value.** Copy affordances copy
   `--bz-space-6` or `var(--bz-space-6)`, a type role name, or a
   container name — never a resolved pixel, rem or millisecond literal.
   Copying a literal would teach exactly the habit the validators ban.
5. **The layout demo is a real container, not a picture of one.** The
   product-grid and threshold specimens run inside a genuine named
   container whose inline size the visitor drags or sets by preset, so
   column counts change by the same container queries components use.
   A screenshot or a static diagram would prove nothing about the
   thresholds.
6. **Motion is replayed, never looped, and never forced.** Each motion
   specimen plays once per activation. There is no autoplay, no loop,
   and no local control that countermands an operating-system reduce
   setting; under reduce the replay presents the end state instantly
   and says so, and a static three-frame strip carries the comparison
   the animation cannot. `motion.md` law: no `full` value exists.
7. **Focus specimens are real focusables.** The focus page is judged
   by pressing Tab through it. A static geometry diagram explains the
   ring bands, but the live specimens are native buttons, links, inputs
   and radio cards carrying the real construction; a painted imitation
   ring on a non-focusable box is banned outside the labelled diagram.
8. **Disputed tokens are shown as disputed.** Where foundation seats
   disagree on a token name (control heights, radius steps, focus
   inner band), the ratified name renders normally and the rival name
   renders in a labelled pending group without a copy button, exactly
   as the colour page treats disputed colour tokens. A foundations
   page that hides an unratified name teaches it as ratified.
9. **Demo amounts are labelled demo data.** Every price, count and
   rating in the numeral specimens is fictional, exact, and labelled
   as demo data in the section introduction, per the honest demo-data
   charter. No specimen implies a real product, seller or offer.

## 1. Routes, data source, page anatomy

### 1.1 Route map

| Route | Page title | This spec owns on it |
| --- | --- | --- |
| `#/foundations/typography` | Typography | Font stacks, type scale roles with Latin and Bangla specimens, weight, tracking and case, numeral rules and taka anatomy, truncation, text scaling, accessible-name templates |
| `#/foundations/tokens` | Tokens | Spacing scale, containers and thresholds, product grid, gutters and shell widths, sticky chrome, density, control heights, radius, border widths, shadow and elevation, separation rules; a link row to the colour page for colour tokens |
| `#/foundations/motion` | Motion | Duration and easing tokens, per-pattern replay specimens, concurrency and direct-manipulation rules, reduced-motion behaviour |
| `#/foundations/accessibility` | Accessibility | Focus-ring specimen (external, inset, per-element, on-fill, on-media), forced-colors mapping summary, scroll-padding contract; links to the other foundations pages for their accessibility rules |

Rules:

- The four routes are siblings, cross-linked by a foundations sub-nav
  strip at the top of each page (section 2.2) in shell navigation
  order: Tokens, Colour, Typography, Icons, Motion, Accessibility,
  Localisation, Honesty. Colour, Icons, Localisation and Honesty are
  links only; this spec designs nothing on them.
- Legacy anchors: `#typography` aliases to
  `#/foundations/typography` and `#tokens` to `#/foundations/tokens`,
  by the shell alias mechanism (history replacement). The American
  spelling of any slug is not a second route; search synonyms cover
  misspellings for findability.
- Each route module and the shared data module (1.3) load lazily on
  first mount, keeping their bytes out of the shell and index budget.
  The data module is shared by the four routes and counted once in
  each route readout that imports it; no route imports a component
  file. Specimen tiles are showcase-owned markup, never
  `bz-product-card` or any other component: these pages document the
  foundations components consume, and must stay readable while every
  component on the site is broken (shell law 2). Where a specimen
  imitates a component surface, it is labelled a specimen, and a link
  to the component detail route sits beside it.
- Document titles follow the shell rule: view name, then BazaarUI,
  with the Bangla view name when `lang=bn`.

### 1.2 Query state

State lives in the hash query so every view is linkable and every CI
screenshot cell is reproducible. Global preference parameters (`theme`,
`lang`, `numerals`, `dir`, `motion`) are shell-owned and valid on all
four routes unchanged. Route-local keys owned by this spec:

| Key | Routes | Values | Meaning |
| --- | --- | --- | --- |
| `section` | all four | section slug from the page manifest | Sub-anchor scroll target, shell section-change semantics |
| `q` | typography, tokens | free text, max 80 chars | Specimen search text |
| `group` | tokens | group slug or `all` | Token group filter |
| `copy` | typography, tokens | `name`, `var` | Copy format |
| `stage` | tokens | integer px, clamped to the stage range in 6.2 | Layout stage container width |
| `density` | tokens | `comfortable`, `compact` | Density specimen scope |
| `pattern` | motion | pattern slug | Motion specimen preselected for replay focus |
| `surface` | accessibility | `all`, `surface`, `fill`, `media`, `clipped` | Focus specimen background filter |

Rules:

- Unknown keys are ignored for rendering and preserved in the address
  bar, per shell grammar. Invalid values for known keys fall back to
  the default and are rewritten out of the URL on the next state
  write; they never render an error page. A stale link is not a user
  fault.
- State writes use history replacement, except activating a section
  link, which follows shell section-change semantics. Filtering,
  dragging the stage and flipping density never spam browser history
  and never move focus or scroll.
- `stage` is written on drag end and on preset activation, not per
  pointer move. Reloading a link with `stage` reproduces the exact
  container width and therefore the exact column count.
- Free-text `q` renders as text, never markup, everywhere including
  the empty state echo.

### 1.3 Data source: one non-colour foundation manifest

- Location: `showcase/foundation-tokens.js`, sibling to
  `showcase/colour-tokens.js` (seat 77) and
  `showcase/icon-manifest.js` (seat 23), plain ES module, no build
  step. It is the only showcase file permitted to contain the
  transcribed foundation literals for this slice, transcribed once
  from seats 3 to 7. Colour literals stay in the colour manifest;
  this module contains no colour value and no colour token entry.
  Conflict C13.
- Entry kinds, closed list: `space`, `control`, `shell`, `gutter`,
  `radius`, `border-width`, `shadow`, `duration`, `period`, `ease`,
  `focus`, `type-role`, `price-role`, `container`, `threshold`,
  `pattern`. Each entry carries: `name` (token name, role name,
  container name or pattern slug), `kind`, `group` (page section
  slug), `role` (one-line role text, English plus Bangla key),
  `status` (`ratified` or `pending`), and the canonical literal or
  literals the validator checks resolved values against. Type-role
  entries additionally carry size, Latin line-height, Bangla
  line-height, default weight and tracking class, transcribed from
  `typography.md` sections 3.2, 6.1 and 7.2. Threshold entries carry
  the threshold width, range name and primary meaning from
  `spacing-layout.md` section 3.2. Pattern entries carry enter and
  exit duration token names, easing token name, animated properties
  and reduced behaviour key, from `motion.md` section 13.
- Demo data (amounts in poisha, counts, specimen sentences, accessible
  name templates) lives in the same module as labelled demo entries,
  so a specimen sentence is data with a Bangla-review state, not a
  string buried in page code.
- Everything countable is computed from this module at render: token
  counts per group, ratified and pending counts, type-role and
  price-role counts, threshold count, pattern count, specimen counts
  in section headings and the header band. No count is typed into
  markup, page copy, the README or a test expectation as a literal.
  Adding a manifest entry adds its specimen row with zero page edits;
  removing one removes the row, and any cross-reference to it fails
  validation rather than rendering a dangling link.
- The validator fails if a foundation literal (a spacing, radius,
  duration or easing value, a type size) appears in a page module
  outside the manifest, if a `--bz-p-*` primitive name appears
  anywhere in showcase code, or if the manifest token set disagrees
  with the ratified inventory without a `pending` status explaining
  the difference.

### 1.4 Runtime value resolution and the unresolved state

- After mount, each token specimen reads its resolved value back from
  a probe element the token actually styles: inline size for spacing,
  block size for control heights, border radius for radius steps,
  computed `box-shadow` for shadow levels, computed
  `transition-duration` for durations, computed
  `transition-timing-function` for easings, computed `font-size`,
  `line-height` and `font-weight` for type roles. The displayed value
  is that reading, formatted in the unit the foundation spec authors
  (rem with px equivalent at the current root size for spacing and
  type; px for radius and control heights; ms for durations).
- Readings are taken in the scope that owns the value. Shadow, radius
  and focus specimens read inside light-pinned and dark-pinned probe
  scopes (the colour page mechanism, seat 77 section 2.1), so both
  themes are shown regardless of shell theme. Duration readings are
  taken twice: in the page scope, and inside a reduced-motion probe
  scope carrying the canonical reset, so the collapsed value is
  displayed from resolution, not asserted from the table.
- If a token does not resolve (missing literal, typo in the manifest,
  token renamed without a manifest update), the specimen renders the
  unresolved state: dashed `--bz-border-strong` outline, diagonal
  hatch from a custom SVG pattern, `error-cross` icon, and the words
  "Token did not resolve" in `--bz-danger-text`. It never renders a
  default value, a blank specimen, or the other theme's value. One
  unresolved specimen fails CI; the state exists so the failure is
  visible to a human, not only to a log.
- Displayed values are selectable text with no copy button; the
  copyable artefact is the name (decision 4). Value text is
  `dir="ltr"` and bidi-isolated in every locale.

### 1.5 Page anatomy, in order

Every page in the suite shares one anatomy; sections differ.

1. **Header band.** Breadcrumb (Foundations, then page name), `h1`,
   one-line law for the page, computed counts from the manifest, and
   the manifest path as copyable text.
2. **Foundations sub-nav strip** (2.2) and **section chip row**
   (2.3). The chip row is sticky under the shell header.
3. **Reference core first.** The token, role or pattern table a
   developer lands to copy from comes before specimens that teach.
   Nobody scrolls past a demo to reach the scale.
4. **Specimens**, in the order sections 3 to 10 specify per page.
5. **Rules and do/do-not pairs**, each pair a live specimen, not a
   screenshot.
6. **Host contract and honesty note**: what a host may override, what
   lapses when they do, and what the page cannot prove (device font
   coverage, forced-colors proof, Bangla review state).

## 2. Shared page chrome and geometry

### 2.1 Frame

- The page mounts in the shell content column. Prose measure is capped
  at `--bz-shell-reading`; specimen stages, tables and the layout
  stage may use the full column. At the 1440px shell the column is
  1056px (shell section 2.2); no specimen in this suite needs more.
- Section stack gap `--bz-space-9` below container 768,
  `--bz-space-10` at 768 and up; section heading to content
  `--bz-space-5`; specimen card padding `--bz-space-6`, compact
  `--bz-space-5` below container 400. These are the spacing rules the
  page documents, applied to itself; the page is a consumer of its own
  table and must pass it.
- Specimen panels: `--bz-surface` fill, 1px `--bz-border` hairline,
  `--bz-radius-md`, elevation 0. A panel that demonstrates elevation
  is the exception and says so in its caption. Demo stages that need a
  contrasting ground use `--bz-bg` with the dotted stage pattern the
  current showcase uses, rebuilt from `--bz-border` dots; the pattern
  is decoration, `aria-hidden`, and removed in forced-colors.
- Every specimen carries a caption row: specimen name (`label` role),
  the token, role or pattern name in mono `caption`, and a copy button
  where decision 4 applies. Captions are real text, never only a
  tooltip.

### 2.2 Foundations sub-nav strip

- One row of eight links in shell order, `body-sm`, weight 600,
  min-block-size 44px, inline padding `--bz-space-5`, radius
  `--bz-radius-sm`. Current page: `--bz-primary-soft` fill,
  `--bz-primary-text` at weight 700, 3px inline-start bar in
  `--bz-primary`, `aria-current="page"` — the shell active treatment,
  never colour-only. The sidebar carries the same current state; the
  strip exists because below 1024px the sidebar is a drawer and
  foundations readers move sideways between pages often.
- Below container 560 the strip scrolls horizontally with edge fades,
  `scroll-padding-inline: 6px`, and the current link scrolled into
  view on mount without moving page scroll. It never wraps into two
  rows that push the reference core down.

### 2.3 Section chip row and toolbar

- Section chips: one per page section, 44px, pill radius, anchor
  behaviour per shell section-change semantics (focus to the section
  heading, instant scroll, `section` in the query). The section whose
  heading most recently passed the scroll-pad line carries
  `aria-current="location"` and the active treatment; scroll tracking
  never moves focus and never rewrites the URL on scroll.
- Toolbar (typography and tokens pages): search input (16px minimum
  font, `search` icon, visible label), group filter chips on the
  tokens page, copy-format segmented control (Name / var(), default
  var). All controls at least 44px, labelled with visible text, state
  in the query, patching rows in place with focus and scroll
  preserved. Result count announced politely and shown as text.
- Sticky geometry: chip row plus toolbar form one sticky block under
  the shell header, 56px at container 768 and up, at most 112px below
  (search full width, then chips scroll row). Scroll-padding for
  section targets accounts for shell header plus sticky block plus
  16px, so an anchored heading is never hidden under either.
- Zero search results render the empty state: `empty-generic` scene,
  heading naming what was searched, the query echoed as text, and a
  clear-search button. Search never hides a group header while a
  pending row inside it matches.

### 2.4 Copy interaction

- Copy button: `copy` icon at 16px plus visible text "Copy", 44px
  minimum in both dimensions, `aria-label` naming the artefact ("Copy
  token name --bz-space-6"). On success the button swaps to `check`
  icon plus "Copied" for 2000ms and the polite live region announces
  the copied string; the dwell is information, not motion, and is
  identical under reduced motion. Focus never moves.
- Clipboard denial or absence: an inline read-only field appears
  beside the button containing the exact string, pre-selected, with
  the words "Copy this text" and a close button (`close` icon, 44px);
  Escape closes it and returns focus to the copy button. The failure
  path never shows a different string from the success path.
- Pending entries expose no copy button (decision 8). Their caption
  carries a "Pending ratification" chip: `warning-triangle` icon plus
  words, never colour alone.


## 3. Typography page: stacks and type scale

Route `#/foundations/typography`. Page law line: "System stacks only.
Bangla faces are appended outside the host variable, so no override
can drop Bangla coverage. No webfont is loaded to make this page look
better than a buyer's phone."

### 3.1 Stacks section

- The sans stack and mono stack rendered as live text at `body` and
  `h2`, each with the resolved construction shown as copyable CSS in a
  code block: host variable first, `"Noto Sans Bengali"` and
  `"Hind Siliguri"` appended outside the variable, generic last. The
  construction text is generated from the manifest entry, not typed
  into the page, so a stack change updates the specimen and the code
  together.
- Three specimen lines per stack: English, Bangla, and mixed (Bangla
  sentence carrying a Latin brand name and a taka amount). The mixed
  line is the fallback proof: Latin glyphs from the Latin face, Bangla
  glyphs and the taka sign from the Bangla face, one baseline.
- Honesty note, plain words: if Bangla renders in a mismatched face on
  this device, that is the device's font coverage, shown honestly; the
  library ships no font and downloads none to mask it. The note names
  the two appended faces and states the fallthrough order.
- Host contract block: the three host type tokens (`--bz-font`,
  `--bz-font-mono`, `--bz-type-scale`) with defaults read at runtime,
  the clamp range for the scale, and the floors the scale cannot break
  downward (form text, label floor, caption floor), each floor shown
  as a live specimen at the clamped minimum beside its unclamped
  neighbour. Role sizes are stated as spec constants, explicitly not
  host-themable. A host-override sandbox specimen shows a deliberately
  overridden `--bz-font` inside a labelled panel ("Host override
  example — not a library value") with the Bangla line still rendering
  from the appended faces; the example family is chosen by appliers
  from system faces only.
- Mono discipline: the mono specimen shows an order ID, a coupon code
  and a SKU — the three permitted content types — beside a do-not pair
  showing a price and an OTP digit in mono, struck through by the
  do-not treatment (section 3.6) with the rule in words: amounts and
  codes a buyer reads aloud use tabular sans.

### 3.2 Type scale table

- One row per manifest type-role entry, grouped: display and
  headings, body and labels, controls, numerals. Price roles are a
  separate group on the same page (section 4.4), counted separately;
  the page never prints a single typed total for the scale.
  Conflict C8.
- Columns at container 1024 and up: role name (mono, copy button),
  specimen pair (English line, Bangla line, stacked in the cell),
  size (rem and px, read back), line-height Latin and Bangla (read
  back from the two specimen lines), weight, tracking class, used-for
  text. The specimen sentence is the same for every role and includes
  a conjunct-heavy Bangla phrase and a lakh-grouped amount, so
  line-height and tabular behaviour are visible in every row, not
  claimed in a footnote.
- Specimen lines carry `lang="en"` and `lang="bn"` respectively,
  whatever the shell language is: the Bangla line always selects the
  Bangla line-height column, the English line the Latin column. Shell
  language changes chrome and used-for text; it never changes which
  column a specimen line demonstrates.
- Rows are a real table with caption and `scope` headers. Below
  container 720 each row becomes a card (role and copy first line,
  specimen pair, then measurements as a definition list) with table
  semantics preserved in the accessibility tree. Specimen text never
  truncates; display roles wrap inside the cell.
- Floor markers: rows whose size is protected by a floor (input,
  badge, nav-label, caption) carry a "floor" chip (`shield-check`
  icon plus word) and the floor rule in the used-for text. The
  Bangla minimum-size steps (nav-label, badge, caption prose) render
  as a paired sub-row: Latin size specimen and Bangla size specimen
  side by side, each measured, so the one-step-up rule is seen.
- Search matches role name, group and used-for text, with Bangla and
  Banglish synonyms from the manifest. Filtering patches rows in
  place; node identity of surviving rows is preserved.

### 3.3 Weight, tracking and case

- Weight ladder: 400, 500, 600, 700 at `h3` size in English and
  Bangla, each rung labelled with its meaning from `typography.md`
  section 5.1. The 500 rung carries the note that Bangla faces may
  resolve 500 and 600 to 700 and hierarchy must not depend on the
  difference; the ladder is rendered by the device, so on such a
  device the rungs visibly converge and the note explains why that is
  expected, not a bug. No rung above 700 exists; a do-not specimen
  shows the banned heavier weight treatment as text only, never live
  type, because rendering it would require the weight the system
  forbids.
- Italic pair: Latin prose emphasis specimen beside Bangla emphasis
  by weight, with the rule that synthesized oblique is never used for
  Bangla.
- Tracking and case: Latin overline specimen (uppercase transform,
  tracking class from the manifest) beside the same label in Bangla
  with tracking reset and no transform, plus a mixed label (Latin
  brand fragment inside a Bangla sentence) showing the fragment
  inheriting the reset. The accessible name note states the catalog
  string is stored sentence-case; the transform is visual only.

### 3.4 Bangla rules specimens

- Line-height collision pair: the same two-line Bangla paragraph set
  at the Latin line-height and at the Bangla line-height, in bordered
  boxes with baseline guides from a custom SVG pattern, labelled
  do-not and do. The collision or clipping in the do-not box is real
  rendering, not an illustration; if a device face happens not to
  collide, the caption says the box is sized by the Latin value and
  the reserved-box rule exists for faces that do.
- Reserved-box demo: a button specimen and a bottom-nav-item specimen,
  each with a language flip control scoped to the specimen (English /
  Bangla segmented control, 44px options). Flipping changes the label
  and `lang`; the measured block size readout beside each specimen
  does not change, because the box reserves the Bangla line-height in
  both languages. The readout is computed from the specimen box at
  runtime, before and after the flip.
- Minimum-size specimen: bottom-nav labels in both languages inside a
  320px-wide stage frame, five items, labels visible, badge specimen
  on one item. The frame is labelled with its width; the stage never
  shrinks label size to fit.

### 3.5 Truncation, wrapping and scaling

- Card name clamp: English and Bangla product-name specimens in
  reserved two-line boxes, full name in the accessible name, ellipsis
  supplied by CSS. Seller ellipsis specimen with the verified badge
  (`verified-seal` icon) intact while the name shrinks. Price block
  wrapping specimen in a narrow stage: price, reference and chip wrap
  as units; the amount never breaks internally and never shrinks
  below its role size.
- Scaling simulator: segmented control 100 / 130 / 200 percent setting
  the specimen container root-equivalent font size for the specimen
  area only, labelled in words as a simulation of user text scaling,
  applied to a composed mini-layout (product card specimen, summary
  rows, bottom-nav specimen), never to isolated letters. At 200
  percent the mini-layout stacks, labels stay visible, amounts stay
  whole, and nothing scrolls horizontally inside the stage. The
  simulator state is not in the URL; it is a reading aid, not a view
  identity, and it resets on route change.
- The simulator never touches shell chrome or the rest of the page,
  and its control states that real user scaling is done in browser or
  operating-system settings, which this page respects through rem
  sizing everywhere.

### 3.6 Do and do-not treatment

- Pairs render side by side at container 768 and up, stacked below,
  do first in reading order in both directions. Do panel: `check-disc`
  icon plus the word "Do" in `--bz-success-text`. Do-not panel:
  `error-cross` icon plus the words "Do not" in `--bz-danger-text`.
  Meaning is icon plus word plus position, never colour alone, and
  survives greyscale and forced-colors (section 12).
- A do-not specimen that would require banned machinery (a webfont, a
  weight above 700, an emoji, a raw literal) is shown as text
  describing the banned form, never as live rendering. A do-not
  specimen that is merely wrong layout (Latin line-height on Bangla,
  mono price, tracked Bangla) renders live, because seeing the failure
  is the lesson and no law is broken by showing it inside a labelled
  panel.

### 3.7 Specimen copy (exact strings, manifest demo entries)

The manifest carries these strings verbatim; appliers invent no
substitute. Bangla strings are drafts pending speaker review
(conflict C12) and are marked as such in the manifest.

| Slot | English | Bangla |
| --- | --- | --- |
| Scale sentence | Fresh rice, lentils and spices for the week | সপ্তাহের জন্য তাজা চাল, ডাল আর মসলা |
| Conjunct phrase | Trusted seller, honest price, fast delivery | বিশ্বস্ত বিক্রেতা, সঠিক দাম, দ্রুত ডেলিভারি |
| Mixed line | (single stored string, both columns) | BazaarUI থেকে অর্ডার করুন, মাত্র ৳1,250 |
| Heading specimen | Eid collection for the whole family | পুরো পরিবারের জন্য ঈদের সংগ্রহ |
| Button specimen | Add to cart | কার্টে যোগ করুন |
| Nav labels | Home, Categories, Cart, Account | হোম, ক্যাটাগরি, কার্ট, অ্যাকাউন্ট |
| Disclosure specimen | Delivery charge is added at checkout | ডেলিভারি চার্জ চেকআউটে যোগ হবে |

The mixed line is stored once, as the Bangla-cell string, and rendered
in both specimen columns so the fallback behaviour is identical; the
English cell names the slot. Amounts inside specimen copy are demo
data and pass through the taka-span markup, never a bare glyph in a
text node.

## 4. Numerals: Latin and Bengali digits, lakh grouping, taka

This section lives on the typography page, after the scale, and is
also linked from the localisation page. Page introduction labels all
amounts as fictional demo data.

### 4.1 The default rule, as a table

One row per surface class, from `typography.md` section 2.3: price,
OTP, phone and order ID default to Latin digits; prose counts and
dates default to Bengali digits when the host selects Bengali
numerals; either system may be selected per surface and layout must
survive both. Each row shows the same value in both systems as live
specimens, with the default marked by a "default" chip (word, not
colour). The global numerals toggle changes prose counts in page
chrome; it never rewrites these specimen columns, which always show
both. Conflict C9.

### 4.2 Lakh grouping demo

- Amount column specimen: a set of demo amounts in poisha from the
  manifest, rendered as whole taka where poisha is zero and with two
  decimals where any row in the column carries poisha, in Latin digits
  and Bengali digits side by side, end-aligned, tabular, with the
  grouping separators visible. The set includes amounts crossing the
  thousand, lakh and crore boundaries so the 3-then-2 grouping is
  unmistakable, and one amount below one thousand with no separator.
- Grouping anatomy strip: one large amount with bracket annotations
  under each group, drawn as custom SVG, naming the groups in words
  (units, thousand, lakh) in the shell language. Annotations are
  `aria-hidden`; the amount's accessible name is the spoken template
  of section 4.5.
- Amount explorer: a text input (16px, `inputmode="numeric"`, visible
  label "Try an amount in taka") accepting Latin or Bengali digits,
  with or without grouping separators. Output shows the amount
  regrouped in both systems, the taka-span rendering, and the spoken
  template. Invalid input (letters, mixed separators in impossible
  positions, more than two decimal digits) shows an error in words
  with `error-cross` icon and keeps the last valid output; it never
  silently reformats a value it could not parse, and never rounds
  poisha away. Empty input returns to the manifest demo amount. The
  explorer value is not in the URL and is never stored.
- Formatting is computed at runtime from the poisha integer by the
  same grouping rule components use; the page contains no pre-grouped
  amount string. If a shared formatter module exists in the library,
  the page imports it; the page never grows a second formatter.
  Conflict C14.

### 4.3 Tabular and fixed-slot specimens

- Tabular versus proportional columns: the same amount set in both
  settings, end-aligned, with a vertical guide line from custom SVG
  at the units position. The proportional column is the do-not side;
  digit drift is visible, not asserted.
- Fixed-slot row: countdown segment, OTP boxes, quantity value and
  badge count specimens, each in its reserved box, with a scoped
  numeral flip control (Latin / Bengali segmented control). Flipping
  changes digits; measured box widths beside each specimen do not
  change, proving the reserved-box rule where Bengali digits are not
  tabular. OTP specimen uses slashed zero and is labelled "OTP and
  codes only"; the price column beside it shows the unslashed zero
  with the rule that a slashed zero in money reads as an error state.
- Sign column specimen: summary rows with a discount row, minus sign
  U+2212 in a reserved sign slot, figures aligned across rows in both
  numeral systems. Percent chip specimen: floored integer percent, no
  decimal, no space before the percent sign, digits following the
  selected system, accessible name spelling "percent".
- Phone and ID specimens: phone number in tabular sans, order ID in
  mono, each labelled with its numeral default and its wrapping rule
  (nowrap as a unit; mono ID may break anywhere, and only there).

### 4.4 Price hierarchy and taka anatomy

- Live specimens of every price role in the manifest price-role group:
  card, card-lg, detail, bar, line, subtotal, summary row, summary
  total, EMI, unit price. Each specimen shows price, reference with
  its kind label, and chip or save line exactly as the surface allows
  (chip on card, save line on detail, never both, never a sale-coloured
  price). Reference specimens cover the three kinds — MRP struck and
  labelled, was-price, lowest-in-30-days not struck — because the
  typography of the reference is where fake discounts hide.
- Taka anatomy diagram: one amount at `price-detail` size with
  annotation lines (custom SVG) naming the glyph span, its relative
  size, optical margin, baseline alignment and the absence of a space
  character. Beside it, the same amount at badge size showing the
  glyph at full size so it never falls below the label floor. The
  diagram text is duplicated as a plain list for screen readers; the
  SVG is `aria-hidden`.
- Bidi specimen: a Bangla sentence containing an amount, and an RTL
  test-mode sentence containing an amount, showing the amount isolated
  and unbroken while surrounding text mirrors. The amount itself never
  mirrors.

### 4.5 Accessible-name templates

- The template table from `typography.md` section 11.2 rendered from
  manifest entries: template key, English template, Bangla template,
  and one worked example per row in both languages computed from demo
  values. Bangla templates carry their speaker-review state from the
  manifest; unreviewed rows show a "pending speaker review" chip in
  words. This page, unlike the colour page, shows the review state to
  readers, because the templates are the content under judgement.
  Conflict C12.
- Each worked example shows the visual rendering and the spoken name
  as adjacent text, so a reviewer can compare glyphs and speech
  without a screen reader. The taka glyph span is `aria-hidden` in the
  visual rendering; the spoken name spells the currency word.


## 5. Tokens page: spacing scale

Route `#/foundations/tokens`. Page law line: "All spacing comes from
the scale or a named exception. Container queries own component
layout; viewport queries own page chrome only. Colour tokens live on
the colour page." A link row under the header band points to
`#/foundations/colour` and `#/foundations/icons` so the tokens page
never reads as the whole token system.

### 5.1 Scale visual

- One row per manifest space entry, in scale order: token name (mono,
  copy button), step name, a bar whose inline size is the token
  itself, resolved value read back (rem and px), primary use text.
  The bar is painted `--bz-primary-soft` with a 1px `--bz-primary`
  inline-end edge so small steps stay visible; the zero step renders
  as a labelled empty track, never a missing row. Bars are
  `aria-hidden`; the row text carries name, value and use.
- The two display steps that never appear inside a commerce component
  carry a "page bands only" chip in words. The hairline optical step
  carries its exception note: optical nudge only.
- A true-size stack specimen beside the table: nested boxes separated
  by consecutive steps, so proximity rhythm is seen at real size, with
  each gap labelled by token name in the margin. Below container 720
  the stack moves under the table; bars keep true size and the table
  card form keeps the bar at full token width, scrolling the bar track
  horizontally inside its cell for the largest steps rather than
  scaling the bar down. A scaled-down spacing bar is a lie about size.
- Proximity examples: three labelled mini-layouts (icon to text,
  label to hint, section stack) built only from scale steps, each gap
  annotated with its token name. Adjacent-target rule specimen: two
  44px targets separated by the minimum non-interactive gap, and a
  segmented pair joined with a shared border, labelled as the two
  legal forms.
- Named exceptions table: the off-scale literals the system allows
  (hairline border, optical step, control heights, safe-area insets,
  layout sizing, media aspect ratios), each with where and why, from
  `spacing-layout.md` section 1.4. The table is the whole list; the
  caption states that anything else literal in spacing properties
  fails validation.

### 5.2 Directional spacing

- A rail specimen with scroll-padding, edge fade and a focused item,
  operable by keyboard, showing the focused item never sits flush
  against the edge or under the fade. In RTL test mode the rail
  mirrors and the same clearance holds at the new inline-start.
- Logical-properties note with a do/do-not code pair as text: logical
  forms against banned physical forms. Code text only; the banned form
  is never live CSS on the page.

## 6. Tokens page: containers, thresholds and grids

### 6.1 Named containers and threshold table

- Container table from manifest container entries: name (mono, copy
  button), established on, queried by. The host recipe code block is
  generated from the manifest. The caption states the laws: named
  queries only, inline-size containment only, absence of a container
  is the narrow layout, never a broken one.
- Threshold table from manifest threshold entries: threshold width,
  range name, primary meaning, plus the compact-card internal
  threshold as a separate labelled row (card inline size, not shell
  width). The caption states the allowlist law: components may use a
  subset, never invent others. The two named non-threshold values —
  the shell gutter step at wide viewports and the card padding clamp —
  appear in a separate exceptions row so nobody mistakes them for
  thresholds. Conflict C11.

### 6.2 Interactive layout stage

The centrepiece of the tokens page, and the only draggable specimen in
the suite.

- Stage frame: a bordered panel containing a genuine named container
  (`bz-results` for the grid specimen, `bz-shell` for the column
  specimens) whose inline size is set by a range input plus preset
  buttons. Range: 272px to 1280px, step 1px. Presets: one button per
  threshold, labelled with the threshold width, plus one button 1px
  below each threshold is too many targets; instead each preset sets
  the threshold exactly and a single "minus 1px" toggle button
  subtracts one pixel from the current preset, so both sides of every
  boundary are one activation away. All preset buttons at least 44px,
  wrapping in a chip row.
- Readout row, computed at runtime and announced politely on preset
  activation (not per drag frame): stage container width, active
  range name, product-grid column count counted from the rendered
  grid, card inline size measured from a rendered tile, compact or
  standard card state. Readout numbers are tabular and follow the
  numerals toggle as prose counts.
- The range input is a native slider with visible label "Stage width",
  value text showing the width, keyboard operable by arrows with the
  readout updating on change. Dragging never moves focus, never
  scrolls the page, and writes `stage` to the query on release.
- The stage itself never causes horizontal page scroll: the frame is
  the content column width, the inner container is centred, and when
  the set width exceeds the frame the inner container is scaled by
  transform for display only with a visible "shown scaled" note and
  the true width in the readout. Container queries respond to the
  true set width, not the scaled display width, because the container
  box is the true width before the display transform. Below the frame
  width no scaling applies and the specimen is true size.
- Reduced motion: width changes are instant in both modes; the stage
  never animates between presets. There is no transition on the stage
  container in any mode.

### 6.3 Product grid specimen

- Inside the stage container, a grid of specimen tiles (media block
  with custom SVG product-art placeholder shape, two-line name clamp,
  rating row, price block, full-width action button specimen) laid out
  by the real column rules: 2 columns below 480, 3 from 480, 4 from
  768, 5 from 900, 6 from 1200, gaps from the scale, row gap equal to
  column gap, action pinned to the tile block-end. Tiles are labelled
  specimens in the section introduction and link to the product-card
  detail route; they carry no fake product claims, prices are demo
  data, and tile names are generic specimen words in both languages.
- Compact state: when tile inline size falls below the compact
  threshold, tiles switch to compact form (tighter padding, seller row
  hidden, price block stacked, single action) by a container query on
  the tile host, and the readout names the state. Crossing the
  boundary in either direction by dragging is the demonstration;
  the caption states the boundary is card width, not viewport width,
  which is why a wide stage at 5 columns can show compact tiles.
- Skeleton parity strip: one row of skeleton tiles in the identical
  grid template beside the live row, static blocks, no shimmer under
  reduced motion, `aria-hidden` with a visually hidden loading status
  that resolves to silence. Caption: loading to loaded has zero layout
  shift because geometry is shared.
- Sponsored-slot note as text with one full-row slot specimen in the
  grid, reserved height, labelled sponsored in words; fractional cells
  are named as banned.

### 6.4 Column specimens

Below the stage, static-width diagram specimens at labelled container
widths, each a real container at that width inside a scrollable frame
on narrow pages:

- Checkout and cart columns: single column with centred form measure
  below 900; two columns with sticky summary at 900; wider summary at
  1200. Summary stickiness is demonstrated by a short scroll region
  inside the specimen, keyboard scrollable, with the sticky offset
  token named in the caption.
- Filter sidebar: results area with the 256px sidebar appearing at
  container 1024, and the worked example in words — shell, sidebar and
  gap widths yielding the results width and its column count, computed
  from the rendered boxes, not typed.
- Category tiles: rail form with next-tile peek at the labelled width,
  grid form with column counts per threshold, chip form. Tile label
  two-line maximum, disc size constant while cells widen.
- Footer columns: stacked with accordion rows below 560, two columns,
  identity plus link columns, full grid at 1200. Link rows 44px.
- Gallery plus buy-box: stacked below 768, two columns from 768, three
  zones at 1024, as labelled blocks. This is a layout diagram, not a
  gallery; it links to the image-gallery detail route.

### 6.5 Gutters, shell widths, sticky chrome, safe area

- Gutter table from manifest gutter entries: viewport range, token,
  resolved px. Beside it, a shell-width diagram: nested frames for
  the four shell width tokens at labelled widths, reading measure
  frame showing prose capped while stages use the full column.
- Sticky chrome specimen: a scroll region with a header bar and a
  bottom bar, published height tokens named, scroll-padding formula
  shown as code text generated from the manifest, and a focusable item
  list proving a focused item is never obscured by either bar,
  ring included. One sticky bar at a time is stated as law; the
  specimen shows header and bottom bar as the two published edges, not
  two competing bottom bars.
- Safe-area rules as a labelled diagram (custom SVG device frame with
  inset zones hatched and named) plus the symmetric gutter rule in
  words. The diagram is `aria-hidden` with the rules as a text list;
  no specimen pretends to reproduce a notch the visitor's device may
  not have.
- Density specimen: the same control row, list rows and card padding
  in comfortable and compact, scoped by the density control (query
  key `density`), measured heights read back. Compact never goes
  below the 44px floor and never reduces font size; the specimen
  proves both by measurement, and the caption states density is a
  spacing change only.

## 7. Tokens page: control heights

- One row per manifest control entry: token name (mono, copy button),
  definition in words (floor clamp stated), resolved px read back,
  use text, and a live specimen control at that height — button
  specimen for the default, icon button for the floor, navigation row
  for the nav height, sticky action specimen for the primary height.
  Specimens are real buttons with specimen labels, keyboard operable,
  showing the double focus ring.
- Growth proof: a Bangla two-line label specimen and a 200 percent
  text specimen inside the scaling simulator pattern, each growing
  past its token height because height is a minimum, never fixed.
  Measured height readouts sit beside each.
- Floor proof: a host-override sandbox specimen where a deliberately
  undersized control token value is set inside a labelled panel; the
  rendered control still measures at the floor because the clamp lives
  in the token definition. The panel is labelled as a host mistake
  example, not a library value.
- Application rules table: icon buttons square at their row height,
  chips at the floor with the pill as the target, non-interactive
  status chips smaller and never looking tappable, quantity stepper
  geometry, pagination geometry, rating star targets, OTP box
  geometry with the narrow-viewport fit arithmetic shown from measured
  boxes. Each rule links to the component detail route that owns the
  surface.
- Rival control-height names from the inputs and badges specs render
  in the pending group (decision 8), without copy buttons, with the
  side taken stated in words. Conflict C4.

## 8. Tokens page: radius, border, shadow, elevation

### 8.1 Radius and border specimens

- Radius row per manifest radius entry: token name (mono, copy
  button), a tile at true radius (96px square for steps, pill tile at
  control height, round tile as a true circle), resolved px read
  back, role text. Sheet radius tile shows leading corners only, with
  the trailing corners square, and mirrors correctly in RTL test mode
  by logical properties. Legacy radius name appears as a labelled
  alias row pointing at the medium step, copyable, with the rule that
  components read their mapped step, not the legacy name.
- Component mapping table: family, components, radius token, from
  `radius-shadow-elevation.md` section 1.2, rendered from manifest
  data with links to detail routes. Full-bleed rule specimen: a sheet
  tile becoming full-bleed at the stage edge, radius snapping to zero
  at the boundary, never tweened.
- Nested corner specimen: media block inset in a padded card with the
  inner radius from the nested formula, annotation naming the formula
  in words; media wrapper owns the clip, card does not clip focus
  rings of footer controls — proven by tabbing to the footer button
  specimen inside the card.
- Border width row per manifest border-width entry: token, true-width
  rule specimen, role. The strong width is labelled reserved for
  forced-colors selected outline and the focus outer band, never
  decoration.

### 8.2 Shadow and elevation specimens

- Elevation ladder: one tile per level 0 to 4 plus the two sticky
  shadows, each tile labelled with level name, token name (copy
  button), surfaces that live there, and dark surface tier pairing.
  Tiles render in light-pinned and dark-pinned panels side by side
  (decision 2); shell theme changes chrome only, specimen pixels are
  identical across shell themes, and the header band sentence says so.
- Sticky shadow tiles are labelled by cast direction in words —
  casts upward from a bottom bar, casts downward from a header — so
  the token names are never misread as positions. Conflict C6.
- Separation decision specimens: the four questions as labelled
  mini-surfaces — repeating list card (border only), nested panel
  (tier only), single feature card (elevation 1 plus border), overlay
  over content (elevation 3 plus border) — each caption naming primary
  mechanism, support, and what is forbidden. A do-not tile shows all
  three mechanisms at full strength, labelled as noise.
- Hover elevation specimen: a placed feature tile that lifts on hover
  (pointer fine only) by transform with a pre-painted shadow layer
  fading by opacity; the shadow itself never interpolates. A grid card
  specimen beside it does not lift: border strengthens, media
  treatment changes, no translation, no shadow. Under reduced motion
  neither translates and the shadow layer is not painted. Touch
  devices get tap feedback only, no stuck lifted state. Conflict C7.
- Selected specimen: selected tile with inset ring plus check disc,
  unselected tile with hairline, selected plus focused tile composing
  inset selected ring with outset focus ring, selected plus error and
  disabled plus selected variants, each labelled in words. Caption:
  selection is geometry plus icon plus text, never elevation, never
  colour alone.
- Skeleton specimen: muted blocks with no border and no shadow,
  caption stating a skeleton must not look like a tappable card.
- Dark pairing note with the ladder: in dark, tier step is primary
  and shadow is support; level 3 and 4 tiles carry the mandatory
  hairline in both themes so theme switching never shifts layout by a
  pixel. The ladder proves it by measurement: tile boxes identical in
  both pinned panels.


## 9. Motion page: durations, easings, patterns, reduced behaviour

Route `#/foundations/motion`. Page law line: "Transform and opacity
only. Reduced means replace, not speed up. Nothing on this page
autoplays, loops, or countermands your system setting."

### 9.1 Duration and easing tables

- Duration row per manifest duration entry: token name (mono, copy
  button), a bar whose length is proportional to the resolved
  duration, resolved ms read back in the page scope, resolved ms read
  back inside the reduced probe scope, use text. The instant step
  renders as a labelled empty track. Exit-faster-than-enter is shown
  by pairing enter and exit rows for the same surface with the step
  difference named in words.
- Period rows for the two allowlisted loops, labelled as periods, not
  durations, with the reduced behaviour stated: animation removed,
  static presentation, never a collapsed loop. The caption states the
  allowlist is exhaustive and enforced by keyframe name.
- Easing row per manifest ease entry: token name (mono, copy button),
  curve plotted as custom SVG computed at runtime from the resolved
  timing function, character in words, use text. The plot axes are
  labelled progress against time; the curve never leaves the plot box,
  which is the no-overshoot rule made visible. Keyword easings and
  literal curves are named as banned in the caption; the page contains
  none.
- Property allowlist block: transform and opacity, the three
  sanctioned exceptions with their ceilings, and the banned list as
  text. Delay law stated: one zero delay, stagger banned, the single
  computed phase-lock exception named.

### 9.2 Pattern replay specimens

- One specimen card per manifest pattern entry, grouped: surfaces
  (drawer and sheet, toast, scrim, menu and popover), feedback (badge
  pop, press, hover lift, switch and radio and checkbox, progress
  fill, countdown digit swap), media and rails (gallery settle and
  zoom step, rail scroll), loading (skeleton sweep, spinner),
  chrome (header compaction, bottom-bar swap, campaign dismiss, route
  swap, skip link). Each card carries: pattern name, enter and exit
  duration token names, easing token name, animated properties,
  reduced behaviour in words, and a replay button (`play` icon plus
  "Replay" text, 44px).
- Replay plays the pattern once, on a contained specimen stage, using
  the real tokens. It never moves focus, never traps focus, and the
  specimen end state is identical before and after. Activating replay
  again during play cuts to the end state and restarts; input is never
  blocked waiting on motion. Specimen stages are labelled regions;
  decorative moving parts are `aria-hidden`, and the card text states
  what changed so the pattern is understandable without seeing it move.
- Static three-frame strip on every card: start, middle and end frames
  as still specimens, so the path is inspectable without animation,
  in print, and under reduced motion. Frames are custom SVG or styled
  boxes, never captured screenshots.
- Concurrency demonstration: a "play three" control firing three small
  specimens together and a fourth that patches instantly, with the
  budget stated in words — one large surface, at most three small,
  infinite loops only from the allowlist, paused offscreen and on
  hidden document. The demonstration is user-activated only.
- Direct-manipulation specimen: a draggable sheet specimen with 1:1
  tracking, spatial dismiss threshold, and release behaviour per mode:
  bounded settle under full motion, cut to end state under reduce.
  Buttons and Escape operate the same sheet without the gesture; the
  gesture is a shortcut, never the only path.
- Banned patterns listed as text with the reason each is banned
  (flying add-to-cart, confetti, shake, parallax, autoplay, marquee,
  bounce, large-surface scale, flashing, FLIP reordering, animated
  scroll-to-top, timeline pulse). None is demonstrated live; a banned
  pattern does not become acceptable inside a labelled panel when the
  ban is vestibular.

### 9.3 Reduced-motion behaviour on this page

- The page obeys the shell motion toggle (System / Reduce) and the
  operating-system setting with the precedence: explicit Reduce, then
  OS reduce, then full motion. There is no local Full control and no
  specimen-level override.
- Under reduce, every replay presents the end state instantly, the
  card shows a "Reduced: instant end state" chip (`info-circle` icon
  plus words), skeleton and spinner specimens show their static
  presentations, hover lift is absent rather than instant, and the
  duration table reduced column matches the page scope readings.
  When the OS already reduces and the toggle is System, the page
  states that System and Reduce are currently identical, rather than
  pretending a difference.
- Flipping the toggle mid-replay cuts in-flight specimens to their
  end states with identical geometry, focus and labels. Open specimen
  sheets stay open.
- Low-end degradation contract summarised as text: the host attribute,
  what it removes, what it shortens, and that reduce still wins over
  it. The page does not sniff the device and offers no perf toggle;
  the contract is documented, not simulated.
- Showcase's own motion obeys the spec: instant route swaps, instant
  section scroll, skip-link reveal by transform, no smooth scrolling
  anywhere on these pages in either mode.

## 10. Accessibility page: focus-ring specimen

Route `#/foundations/accessibility`. Page law line: "One focus
geometry library-wide: a 2px inner band plus a 3px outer band, 5px
footprint, on every background. Press Tab and judge it yourself."
The page also summarises forced-colors mapping and the scroll-padding
contract, and links to the colour, icons, typography and motion pages
for their accessibility rules. It does not restate component keyboard
maps; those live on component detail routes.

### 10.1 Geometry diagram

- Cross-section diagram of the external construction: border box,
  inner band, outer band, total footprint, drawn as custom SVG with
  dimension labels read from the manifest focus entries. The inset
  construction beside it, same band order, intrusion labelled, with
  the edge-clearance rule for glyphs and labels.
- Radius inheritance specimens: pill, medium radius and square
  focusable specimens showing the ring following the element radius;
  inset specimen at small radius showing square inner corners, with
  the caption that this is acceptable and must not be fixed with a
  smaller ring.
- Contrast-minimum note in words: the two bands are near-opposite in
  luminance so at least one band clears the non-text floor on any
  background, including product photography. Band token names are
  shown with copy buttons; band values are colour and live on the
  colour page, linked, not restated here.
- `prefers-contrast: more` widening stated in words with the widened
  footprint; the page does not simulate the preference.

### 10.2 Live focus specimens by background

Filterable by the `surface` query key. Every specimen is a real
focusable element in reading order; the section introduction instructs
keyboard use and states that pointer activation of the button and link
specimens correctly shows no ring, while input specimens always do.

- On surface and muted surface: button, link, chip, pagination item,
  breadcrumb link specimens.
- On fill: primary button specimen on a primary panel, chip specimen
  on a sale-fill panel, white action specimen on a promo panel. Same
  construction, no on-fill variant; caption states there is none.
- On media: wishlist-style icon button specimen over a custom SVG
  product-art panel, gallery thumbnail specimens over art panels,
  flush-edge variant using the inset construction. Art panels are
  illustration, labelled as such, never presented as photography.
- Clipped contexts: horizontal rail specimen with container padding
  and external rings, flush list rows with inset rings, bottom-nav
  slot specimen with inset ring around the whole slot and the active
  pill inside it, sticky bar specimen. Each caption names the
  construction and the clearance rule that chose it.
- Per-element specimens: card with stretched link (ring frames the
  whole card; wishlist and action buttons are separate stops with
  their own rings; one ring per focus position), text input and
  select specimens (ring however focus arrived), radio card group
  (arrow keys move, ring follows, selection is a separate mark),
  switch and checkbox specimens (ring on the visible track and box),
  quantity stepper buttons, star rating input with 44px targets.
- Selected plus focused, error plus focused, disabled-with-reason plus
  focused specimens, each labelled in words, proving the marks compose
  without masking each other and the ring geometry never changes.
- Programmatic focus specimen: a button that moves focus to a target
  heading and to an error-summary target, showing the ring through the
  programmatic mechanism, with the rule stated that scripted focus
  always shows the ring and the attribute clears on blur and pointer
  down.
- Light and dark: the background specimen set renders in light-pinned
  and dark-pinned panels side by side at container 768 and up, stacked
  below, light first in reading order in both directions. Shell theme
  changes chrome only.

### 10.3 Forced-colors summary

- Mapping table summarised from `focus-forced-colors.md` section 7:
  meaning in normal mode against forced-colors expression, system
  colour vocabulary named as the closed list, focus outline geometry
  for external, inset, selected-plus-focused and input contexts.
- Honesty note: forced-colors cannot be simulated honestly in page
  code, so this page offers no simulation toggle. Proof is the CI
  forced-colors emulation screenshot and the visitor's own system
  setting; the specimens on this page follow the mapping with no
  opt-out, so enabling forced colors in the operating system turns
  this page itself into the specimen. The swatch exception is named
  with its closed allowlist and the rule that brand preservation is
  not a reason.
- Shadow meaning replacement stated: raised surfaces gain borders,
  overlays gain strong borders, decorative tints are removed, state
  tints become bordered surfaces with icon and word.

### 10.4 Scroll-padding and focus-not-obscured

- The host contract code block generated from the manifest: sticky
  height tokens, the clearance formula, internal scroll container
  padding, programmatic scroll rules. Live proof links back to the
  sticky chrome specimen on the tokens page.
- Focus-visible decision table summarised: which control classes ring
  on keyboard focus only, which ring however focus arrived, composite
  container rules, and the ban on removing outlines outside the paired
  inner-input case.


## 11. Responsive behaviour: mobile and desktop

Container queries own page layout; viewport queries belong to the
shell. Widths below are container widths of the page column.

- **At least 1024px:** full tables; Latin and Bangla specimen pairs
  side by side; light and dark pinned panels side by side; do and
  do-not pairs side by side; toolbar one row at 56px; layout stage at
  true size up to the column width.
- **720px to 1023px:** tables keep all columns with specimen cells
  narrowing first; pinned panels stay side by side; do and do-not
  stack; toolbar wraps within the 112px sticky ceiling.
- **Below 720px:** table rows become cards with semantics preserved;
  specimen pairs stack, Latin before Bangla, light before dark;
  sub-nav and chip rows scroll horizontally with edge fades; the
  layout stage scales display only when set wider than the frame,
  with the scaled note visible.
- **320px floor:** no horizontal page scroll at 320px container width
  in English or Bangla on any of the four routes. Token and role names
  wrap at hyphens (overflow-wrap anywhere on the mono name only, never
  on prose). Amount specimens never break internally; the layout wraps
  around them. Below 320px the pages still render without overlap as a
  degradation floor, not a designed layout.
- **200 percent text scaling:** layout follows the card form by
  container width in rem terms; no fixed-height cell clips text; row
  heights are minima; bottom-nav and chip labels stay visible;
  specimen stages grow rather than shrink type. 400 percent zoom
  reflow: no two-dimensional scrolling for reading; horizontal scroll
  survives only inside rails, chip rows, the stage frame and genuinely
  two-dimensional tables, each with visible affordance.
- Touch: every interactive specimen and control is at least 44px in
  both dimensions where standalone, adjacent targets keep at least
  8px separation or a shared segmented border, hover-only treatments
  sit inside hover-capable pointer media, and no specimen requires a
  gesture that has no button or keyboard equivalent.

## 12. Dark, forced-colors and reduced-motion behaviour

- **Dark shell:** chrome uses dark tokens; pinned light and dark
  specimens are unchanged and pixel-identical across shell Light, Dark
  and System-with-OS-dark. No specimen node is re-created on a theme
  flip; focus, scroll, search text, stage width and filter state
  survive. The flip is instant with one-frame transition suppression,
  per shell contract.
- **Forced-colors:** page chrome and every specimen follow the closed
  system-colour vocabulary with no opt-out on these four pages. There
  is no swatch exception here because colour is not the content;
  spacing bars, radius tiles, elevation tiles and motion frames become
  bordered system-coloured boxes with their names and values in text,
  which is the proof that meaning never rode on fill or shadow.
  Elevation tiles gain borders by level; selected specimens use
  Highlight with HighlightText plus check and word; focus is the
  Highlight outline of section 10.3; do and do-not verdicts remain
  icon plus word. Proof is CI emulation plus the visitor's system
  setting, never an in-page simulation.
- **Reduced motion:** no transition or animation computed on any page
  element except the pattern specimens in their reduced end-state
  form; copy feedback, filtering, density and stage changes are
  instant patches; the Copied dwell remains. Skeleton specimens are
  flat blocks; spinner specimens are static arcs with status text.
  Section scroll and route swaps are instant in both modes.

## 13. Bangla and RTL

- Every user-facing string — headings, law lines, toolbar labels,
  group names, role and use text, verdict words, specimen captions,
  empty and failure states — ships in English and Bangla (real Bengali
  script, never Banglish), attribute-overridable, following the global
  language toggle. Draft Bangla strings carry speaker-review state in
  the manifest; CI tracks unreviewed keys, and the template table
  shows the state to readers (section 4.5).
- Token names, role names, container names, resolved values and copy
  strings are code: always Latin, monospace where specified,
  `dir="ltr"`, bidi-isolated, unaffected by the numerals toggle.
  Prose counts, readout numbers and section counts follow the numerals
  toggle. Specimen columns showing both numeral systems never change
  with the toggle (section 4.1).
- Bangla line-height follows the typography table everywhere on these
  pages; row minima grow, nothing clips, reserved boxes hold chrome
  height across language flips. Bangla headings and chips are never
  uppercased or letter-spaced. Role and use text wraps, never
  truncates, in both languages at every width. Truncation specimens
  are the labelled exception and keep full text in accessible names.
- RTL test mode mirrors the pages by logical properties: column order,
  sub-nav and chip order, specimen pair order in layout (reading order
  unchanged: Latin before Bangla, light before dark, do before
  do-not), rail direction, sheet leading corners, drawer specimen edge,
  stage readout order. Token names, values, amounts, phone and ID
  specimens do not flip. Directional icons flip per the registry
  (`arrow-left`, `arrow-right`, `chevron-right`); `copy`, `check`,
  `check-disc`, `error-cross`, `warning-triangle`, `info-circle`,
  `search`, `play`, `shield-check`, `verified-seal` and `percent`
  never flip. The cart icon in any specimen follows the coordinator
  ruling: it flips.
- Language and direction are independent: Bangla LTR and English RTL
  are both valid, reachable, and screenshot-tested states. Bangla
  specimen lines keep `lang="bn"` in RTL mode; direction never
  rewrites language.

## 14. Accessibility of the pages themselves

- Heading order: shell-owned `h1`, section headings `h2`, group and
  specimen titles `h3`; no heading skipped for visual size. Tables
  carry captions and `scope`; the stage readout and result counts use
  one polite live region per page, shared with copy and filter
  announcements. No assertive region exists in this suite; nothing
  here is urgent.
- Visual specimens that carry information have text equivalents:
  spacing bars beside name and value, threshold ruler beside the
  table, easing plots beside character and use, anatomy diagrams
  duplicated as lists, three-frame strips captioned with start and end
  states. Decorative art, dot patterns and hatch fills are
  `aria-hidden`.
- Focus order follows reading order through toolbar, tables, copy
  buttons and specimens. Filtering that hides the focused row's copy
  button moves focus to the search input and announces the result
  count; focus is never dropped to body. Sticky blocks never obscure
  the focused element; scroll-padding accounts for shell header plus
  sticky block.
- The layout stage slider announces width, range name and column count
  on change; preset buttons announce the same readout. Dragging does
  not announce per frame.
- Contrast of the pages themselves: chrome text pairs are declared
  pairs from the colour system; specimen text inside pinned panels
  uses declared pairs of that theme only. The pages are consumers of
  the tokens they document and must pass their own tables.
- Keyboard: every control and specimen action is reachable and
  operable by keyboard alone, including stage presets, density,
  numeral flips, replay, copy failure dismissal and the amount
  explorer. No keyboard trap exists outside shell overlays; specimen
  sheets are contained regions, not modal dialogs, and never trap.

## 15. States: loading, error, empty, unresolved, no-JS

- **Loading:** route skeleton only if loading exceeds 150ms, heading
  present from the first frame, per shell contract. Specimen areas
  reserve geometry so mount causes no layout shift.
- **Route error:** shell error view; these pages add nothing. A failed
  data module import names the foundations data as what failed, never
  claims tokens are missing from the library.
- **Empty search:** section 2.3 empty state with clear action; group
  filter with zero rows removes the group section from the DOM rather
  than hiding it, so heading navigation never lands on empty sections.
- **Unresolved token:** section 1.4 state, visible and CI-failing.
- **Clipboard failure:** section 2.4 inline field path.
- **Amount explorer invalid input:** section 4.2 error in words, last
  valid output kept.
- **No-JS:** the shell fallback index links to component sources and
  the repository; foundations pages without JavaScript show the static
  index entries with one-line descriptions and state that live
  specimens need JavaScript. No dead controls pretend to work, and no
  specimen value is printed statically as if resolved.

## 16. Acceptance checks (measurable)

Static and validator checks:

1. Zero emoji in page source, manifest and rendered DOM on all four
   routes, scanned by code-point range; the taka sign occurs only
   inside taka-span markup.
2. No colour literal, spacing literal, radius literal, duration or
   easing literal, or type size in page modules; literals only in
   `showcase/foundation-tokens.js`; no `--bz-p-*` name in any showcase
   file; no external URL, font, image, stylesheet or script reference
   in the route modules; no `@font-face` anywhere in the suite.
3. Manifest entry set equals the ratified inventory plus exactly the
   pending entries with `status: pending`; every cross-reference
   (pattern to duration token, mapping row to radius token, template
   to demo value) resolves; every label key exists in English and
   Bangla catalogues with review state recorded.
4. Icon keys used in this suite (`copy`, `check`, `check-disc`,
   `error-cross`, `warning-triangle`, `info-circle`, `search`,
   `play`, `close`, `arrow-left`, `arrow-right`, `chevron-right`,
   `shield-check`, `verified-seal`, `percent`, `empty-generic`) all
   exist in the icon manifest; no raw SVG string in page data outside
   the generated diagram builders.

Rendered checks (browser-check, screenshots to CI artifact, never
committed):

5. All four routes render at container widths 320, 390, 720, 1024 and
   1440px with no horizontal page scroll, no clipped text and no
   overlapping captions, in English and Bangla, LTR and RTL.
6. Pinned specimen pixel identity: radius, shadow, elevation and
   focus specimen regions identical under shell Light, Dark and
   System-with-OS-dark; chrome pixels differ. Any specimen difference
   fails.
7. Every ratified token resolves in its scopes; zero unresolved
   specimens; displayed values match manifest canonical values within
   rounding of the displayed unit; reduced-scope duration readings
   are all zero; type specimen computed size, line-height and weight
   match manifest role data in both languages.
8. Counts in header bands, section headings and filter chips equal
   manifest counts computed independently in CI; no count in rendered
   text disagrees with the manifest.
9. Copy interaction: Name mode copies the exact name, var mode the
   exact var string, role and container names copy exactly, verified
   by reading the clipboard in the harness; denied clipboard shows the
   pre-selected field with the exact string; pending rows expose no
   copy button.
10. Search and filter: a query matching N entries shows exactly N rows
    and announces N; zero-result state renders with clear action;
    query round-trips through reload; surviving row node identity is
    preserved across filtering and theme flips.
11. Numerals: every demo amount renders with correct lakh grouping in
    both systems, recomputed independently in CI from the poisha
    integers; decimal consistency holds per column; sign slot aligns
    figures across rows; numeral flip changes digits with zero change
    in measured fixed-slot box widths; explorer regroups valid Latin
    and Bengali input, rejects invalid input in words, and never
    rounds poisha.
12. Layout stage: at each threshold preset and at threshold minus 1px,
    rendered column count, range name, tile width and compact state
    match the spacing spec table; `stage` query round-trips; scaled
    display note appears exactly when set width exceeds frame width;
    slider keyboard operation updates the readout; no horizontal page
    scroll at any stage width.
13. Control heights: measured specimen heights equal resolved token
    values at default root size; Bangla two-line and 200 percent
    specimens measure taller than their tokens with no clipping;
    undersized host sandbox specimen still measures at the floor;
    compact density measures at or above the floor with unchanged
    font sizes.
14. Motion: replay plays each pattern once with token durations and
    easings (computed values asserted); under Reduce and under OS
    reduce emulation, replays land instantly, no element has a running
    animation after settle, skeleton and spinner show static forms,
    hover lift does not translate; end-state geometry, focus and
    labels match the full-motion run; nothing autoplays on mount and
    nothing loops except the two allowlisted specimens while visible.
15. Focus: keyboard pass reaches every specimen and control with the
    double ring visible on surface, fill, media and clipped
    backgrounds in both pinned themes; ring footprint measures 5px
    external and 5px intrusion inset; selected plus focused composes;
    programmatic focus shows the ring; sticky specimens never obscure
    the focused element; pointer activation shows no ring on button
    and link specimens and always shows it on input specimens.
16. Forced-colors emulation pass on all four routes: chrome and
    specimens in system colours, borders carry elevation and
    separation meaning, verdicts readable as icon plus word, focus
    outline visible in external, inset and selected contexts;
    screenshot reviewed.
17. Reduced-motion pass: no transition or animation computed on page
    chrome; copy feedback, filtering, density and stage changes still
    work instantly.
18. Bangla pass: Bangla specimen lines select Bangla line-heights,
    tracking computes to zero and no uppercase transform applies on
    Bangla text, reserved-box flip changes no measured chrome height,
    bottom-nav specimen labels visible at 320px and at 200 percent.
19. Performance: route modules and the data module load lazily and are
    absent from the shell and index payload; each route module plus
    its route-owned data is at most 35KB gzip; off-screen sections use
    content-visibility with reserved geometry; search keystroke patch
    does not re-create specimen nodes.

## 17. Conflicts, side taken, ratifications owed

1. **No spacing, layout or radius route exists.** The shell closes
   foundations slugs at eight and none names this slice's second half.
   **Side taken:** present the suite across `typography`, `tokens`,
   `motion` and `accessibility` (section 1.1); invent no slug, because
   an unlisted route breaks shell navigation, search suggestions and
   the unknown-route contract. **Owed:** audit seat 97 to ratify the
   four-route mapping as the permanent home for spacing and layout, or
   direct a ninth slug with shell navigation, manifest and search
   updated in the same change.
2. **Route-local query keys beyond the shell table.** The shell query
   table names route-local keys only for the components index, detail
   and foundations icons; colour (seat 77) and this spec both need
   section, search and specimen state keys. **Side taken:** follow the
   colour page precedent — closed key list per route (section 1.2),
   global keys untouched, invalid values fall back and rewrite out.
   **Owed:** seat 85 to extend the shell grammar table with the
   foundations key registry so the next foundations seat does not
   re-litigate it; audit 97 to confirm no key collides with a global
   preference key.
3. **Focus geometry and inner-band token name.** Seat 7 specifies 2px
   inner plus 3px outer, 5px footprint, tokens `--bz-focus-ring` and
   `--bz-focus-ring-inner`. The radius seat reserves 2px plus 2px, the
   spacing seat states a 2px outline at 2px offset, badges state a 2px
   offset ring, buttons and inputs name different tokens with
   different band roles, and the icons page names `--bz-focus-inner`.
   **Side taken:** seat 7 geometry and token names everywhere on these
   pages, as focus owner; rival names render only in the pending group
   where a table would otherwise teach them. **Owed:** seat 85 to
   record the supersession and alias migration for every rival name;
   audit 97 to verify one geometry and one name pair in CI across
   components and showcase.
4. **Control-height token names.** Spacing seat: `--bz-control-h-min`,
   `--bz-control-h`, `--bz-control-h-nav`, `--bz-control-h-primary`,
   `--bz-control-h-lg`. Inputs seat: `--bz-control-height` and
   `--bz-control-height-compact`. Badges seat: `--bz-target`.
   **Side taken:** spacing names are ratified on the tokens page;
   rival names are pending rows without copy buttons. **Owed:** seat
   85 to ratify one naming family inside the token cap; audit 97 to
   check no component consumes a pending name as ratified.
5. **Radius values for controls.** Radius seat: rectangular buttons
   and inputs at the medium step, legacy `--bz-radius` equal to that
   step. Buttons seat: control radius steps below the medium step.
   Inputs seat: legacy radius below the medium step plus a small
   radius name the radius scale does not contain. **Side taken:**
   radius scale as ratified; mapping table shows the radius seat
   assignment; buttons and inputs values are not restated as
   alternatives on the page. **Owed:** seat 85 to settle whether
   control radius is a distinct step or the medium step, because
   appliers cannot build both; audit 97 to align button and input
   geometry tables with the ruling before Phase 3 builds them.
6. **Sticky shadow naming and legacy shadow.** `--bz-shadow-sticky-top`
   casts upward from a bottom bar and `--bz-shadow-sticky-bottom`
   casts downward from a header; the names read as positions, the
   values are cast directions. Legacy `--bz-shadow` is redefined as
   the floating level. **Side taken:** present token names verbatim
   with cast direction in words (section 8.2); no rename, per the
   no-rename rule. **Owed:** seat 85 to confirm the naming contract is
   documented wherever the tokens are defined, so the next reader does
   not invert them.
7. **Hover shadow mechanism and drawer duration.** Radius seat:
   pre-painted shadow layer fading by opacity with translation.
   Motion seat text: instant shadow swap as an alternative. Shell
   seat: navigation drawer enters at the medium duration step; motion
   seat: drawer and sheet enter at the large step, exit one step
   faster. **Side taken:** radius mechanism on the tokens page (it
   stays inside the transform and opacity allowlist), motion seat
   durations on the motion page, shell drawer treated as a shell
   exception to be reconciled, not copied into pattern specimens.
   **Owed:** seat 85 to pick one hover mechanism library-wide; audit
   97 to reconcile shell drawer timing with the motion pattern table.
8. **Type scale count.** Integration records a 22-role scale; the
   typography table lists 22 roles plus 10 price roles described as
   part of the scale. **Side taken:** two manifest groups, two
   computed counts, no typed total anywhere (section 3.2). **Owed:**
   seat 85 to ratify whether price roles count inside the role budget
   or as a named extension; audit 97 to confirm no spec claims a total
   the manifest does not produce.
9. **Numerals toggle against per-surface defaults.** Typography
   ratifies defaults per surface; the shell numerals toggle persists a
   global choice applied to counts and hosted surfaces. A global
   Bengali choice read naively would rewrite price and OTP defaults
   the typography seat deliberately set to Latin. **Side taken:**
   specimen columns invariant, prose counts follow the toggle, default
   chips teach the per-surface rule (section 4.1). **Owed:** seat 85
   with the localisation seat to state exactly which surfaces the
   global toggle overrides and which keep ratified defaults; audit 97
   to test the boundary on component detail pages.
10. **Non-colour token count against the semantic cap.** Colour spends
    most of the cap of 52; spacing as one family, control heights,
    shell widths, gutter, radius steps, border widths, shadow levels,
    durations, periods, easings, focus pair and host type tokens must
    fit the remainder under arithmetic the colour seats already
    dispute. **Side taken:** manifest status field carries the dispute
    honestly; ratified rows copyable, pending rows not; counts
    computed, never claimed. **Owed:** seat 85 to publish the final
    cap arithmetic with family-counting rules stated; audit 97 to
    verify the manifest against it.
11. **Non-threshold widths that look like thresholds.** The wide shell
    gutter step and the card padding clamp use widths outside the
    container threshold allowlist. **Side taken:** presented as named
    exceptions, never in the threshold table (section 6.1). **Owed:**
    audit 97 to confirm the validator allowlist names exactly these
    exceptions and no others have crept in.
12. **Bangla review state visibility.** Colour page keeps review state
    out of reader view and tracks it in CI; this spec shows it on the
    template table because the templates are the content. **Side
    taken:** visible chip on template rows, CI tracking everywhere
    else. **Owed:** audit 97 to ratify the difference or direct one
    rule for all foundations pages; a Bangla speaker review remains
    owed before any draft string ships as final.
13. **Manifest split.** Colour tokens, icon manifest and now
    foundation tokens are three data modules; the tokens page could be
    read as owing a single unified token manifest. **Side taken:**
    three modules, one per foundation family, cross-linked; colour
    literals never enter the foundation module and foundation literals
    never enter the colour module. **Owed:** seat 85 to ratify the
    split or direct unification with budget consequences stated;
    audit 97 to check no literal lives in two modules.
14. **Amount formatter ownership.** The numeral demo must format by the
    same grouping rule components use, but no shared formatter module
    is yet ratified; price presentation law lives across Phase 1 and
    the price-tag seat. **Side taken:** page imports the shared
    formatter if it exists and otherwise computes grouping from the
    poisha integer in the data module, labelled as the demo
    implementation of the stated rule; it never ships pre-grouped
    strings. **Owed:** seat 85 to name the canonical formatter home;
    audit 97 to assert page output and component output agree on the
    demo amount set.

## 18. Handoffs and non-goals

- **Seat 85 (systems reconciliation):** ratify query key registry,
  focus name pair and alias migration, control-height naming, control
  radius step, sticky shadow naming contract, hover mechanism, type
  role counting, numerals toggle boundary, semantic cap arithmetic,
  manifest split, formatter home; own the
  `showcase/foundation-tokens.js` schema against the alias-block
  pattern.
- **Audit seat 97:** ratify the four-route mapping or direct a ninth
  slug; verify one focus geometry in CI; reconcile shell drawer
  timing; confirm validator allowlists, Bangla catalogue completeness
  and speaker-review state; assert numeral agreement between page and
  components.
- **Phase 3 appliers:** build the four routes against sections 1 to
  16; transcribe literals once into the manifest from seats 3 to 7;
  invent no value, count, threshold or string; where this spec and a
  ratification disagree, the ratification wins and this file is updated
  in the same commit.
- **Owner gate:** type scale feel at real sizes, spacing rhythm,
  elevation ladder in both themes and motion character remain design
  verdicts for the owner's eye on the live pages. This suite's job is
  to make those verdicts easy to give: true sizes, both scripts, both
  numeral systems, both themes, real containers, replayable patterns,
  and a focus ring judged by Tab.
- **Non-goals:** no token playground or theme builder; no knob editor;
  no live component demos on foundations routes; no colour or icon
  content beyond links; no localisation or honesty page content beyond
  the numeral and template material section 4 owns; no simulation of
  forced-colors, contrast preference or device font coverage.
