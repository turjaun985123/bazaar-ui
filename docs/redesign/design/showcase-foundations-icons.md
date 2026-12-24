# BazaarUI — Showcase Foundations: Icons Page (Contact Sheet Surface)

Seat 78, Phase 2 design. Design spec only; appliers implement from this
file. No product code is authored here.

This seat owns the **page design** of the icons contact sheet: layout,
grouping, search, size ladder, geometry explainer, filled/outline pairs,
RTL indicators, copy-key interaction, count honesty, and the lazy
rendering budget. It does not own the manifest schema, the glyphs, or
the validator.

Grounding, in authority order:

- `icon-manifest-contact-sheet.md` (seat 23) — manifest location
  (`showcase/icon-manifest.js`), closed entry schema, key grammar,
  `filled` / `rtl` / `labelPairing` enums, route `#/foundations/icons`,
  copy-key-only law, greyscale naming test, forced-colors two-layer
  rule, brand strip. Seat 23 section 7 sketches the page; this spec is
  the full page design that section delegates to the showcase seats.
  Where this file and seat 23 disagree, the disagreement is named in
  section 16 with a side taken; seat 85 / audit 97 ratify.
- `icon-geometry-logo.md` (seat 12) — 24 viewBox, live area 3..21,
  keylines, stroke exactly 1.8, gap/counter/dot minimums, size scale
  14/16/18/20/22/24/28/32, filled allowlist, RTL registry, logo mark.
- Family glyph specs: seats 13 (`icons-core-nav.md`), 14
  (`icons-core-actions.md`), 15 (`icons-status.md`), 16/17
  (`icons-category-a.md`, `icons-category-b.md`), 18
  (`icons-payment.md`), 19/20 (`empty-scenes-a.md`,
  `empty-scenes-b.md`), 21 (`product-art.md`), 22
  (`icons-filled-media.md`), 24 (`promo-illustration.md`).
- Foundations tokens by name only: colour (seats 1-2), spacing/layout,
  radius/shadow/elevation, typography, motion, focus/forced-colors.
  This file names tokens; it never restates a value and contains no
  hex colour anywhere.
- Phase 1 directives via `research-integration.md`: contact sheet
  generated from the manifest at multiple sizes in light/dark, RTL
  pairs and forced-colors, screenshotted into a CI artifact and never
  committed; showcase information architecture (Foundations holds
  tokens, icons, typography, colour, motion, accessibility,
  localisation, honesty).

## 0. Law (restated, non-negotiable)

1. Zero emoji anywhere on the page, in strings, in demo data, and in
   this spec. Every pictorial element is a custom hand-built inline
   SVG from the manifest or the seat 12 logo mark. No icon fonts, no
   external icon libraries, no image icons, no external fonts, images,
   frameworks, or CDNs.
2. The page renders **only** what `ICON_MANIFEST` contains. Every
   card, count, filter option, family section, pair, and `usedBy` link
   is derived from manifest data at render time. A hand-maintained
   icon list, count, or family assignment anywhere in page code is a
   defect (seat 23 law 4). Adding a manifest entry adds its card with
   zero page edits; removing one removes it.
3. Copy affordances copy the **key string only** — never SVG markup,
   never path data, never a data URI (seat 23 section 7.3). The sheet
   must not become a path-data distribution channel that bypasses the
   manifest and its hash drift check.
4. Hosts pass keys only; the page teaches that contract and never
   demonstrates the banned forms (no "paste this SVG" snippet, no
   sprite, no `<use>` sharing, no icon URL) except inside the
   explicitly labelled "never" examples of section 7.4, which show
   text only, never live markup.
5. Specimens render through the same wrapper/helper contract
   components use (seat 12 section 7): generated `<svg>` wrapper,
   stroke 1.8, round caps/joins, `fill="none"`, `currentColor`,
   `aria-hidden="true" focusable="false"`, `data-flip` where the
   registry says `flip`. The sheet tests the real mechanism, not a
   page-local imitation.
6. Counts are computed, never typed (section 10). Provisional registry
   numbers in design specs (seat 23 section 5) are not page copy and
   must never be transcribed into the page, the README, or a test
   expectation as a literal.
7. The logo mark is not a manifest entry and has no copy-key
   affordance (seat 23 section 1, section 7.7). It appears only in the
   brand strip (section 9.5).

## 1. Route, shell, and page identity

- Route: `#/foundations/icons` (seat 23 section 7.1). Legacy anchor
  `#icons` aliases to it. The page module dynamically imports
  `showcase/icon-manifest.js` only when the route mounts; the manifest
  bytes stay out of the shell/index budget (section 11).
- Query state lives in the hash query so any view is linkable and any
  screenshot cell is reproducible:
  `#/foundations/icons?q=cart&family=core-nav&size=20&surface=split&rtl=flip&detail=cart`.
  Recognised parameters: `q` (search text), `family`, `rtl`
  (`all|flip|keep`), `filled` (`all|outline|fill`), `size`
  (`16|20|24|32`), `surface` (`light|dark|split`), `grey` (`0|1`),
  `detail` (a key), `test` (naming-test seed, section 9.4). Unknown
  parameters and invalid values are ignored and stripped on the next
  state write; an invalid `detail` key opens nothing and shows no
  error (a stale link is not a user fault). State writes use
  `history.replaceState` semantics — filtering must not spam browser
  history; opening/closing the detail panel is the one exception and
  pushes one entry so Back closes the panel.
- Page title (document and heading): "Icons". Breadcrumb:
  Foundations / Icons. The Foundations index entry for Icons shows the
  computed entry count and links here (seat 23 section 7.8); that count
  is computed from the same manifest import, never typed there either.
- Global showcase toggles (theme system/light/dark, language,
  numerals, RTL test mode, motion) apply to the page **chrome**. The
  specimen surface control (section 5.3) is independent, so specimens
  can be judged against the opposite theme. RTL test mode flips the
  whole page; per-card RTL pairs remain correct inside it (section 8).

## 2. Family grouping (the organising structure)

### 2.1 The nine display families

The grid is grouped into family sections in this fixed order. Order is
a reading order (most-used first, illustration last), not alphabetical
and not manifest sort order; within a family, cards sort by key
ascending, except the pinned entries named below.

| # | Family id | Heading | Contents (source seats) | Card kind |
|---|-----------|---------|-------------------------|-----------|
| 1 | `core-nav` | Core — navigation and commerce | Seat 13 core keys; `generic` fallback pinned first with a "fallback" badge | icon |
| 2 | `core-actions` | Core — actions | Seat 14 core keys | icon |
| 3 | `status` | Status and feedback | Seat 15 semantic/feedback keys (`info`, `check-disc`, `warning-triangle`, `error-disc`, `help`, `clock`, `calendar`, rating and stock signals) | icon |
| 4 | `media` | Media and viewer | Seat 22 media/viewer keys (`play`, `pause`, `rotate`, `zoom-in`, `zoom-out`, `expand`, `compress`, `image`, `video`, `spinner-arc`) | icon |
| 5 | `category` | Category | `cat-` keys, seats 16/17 | icon |
| 6 | `payment` | Payment | `pay-` keys, seat 18 | icon |
| 7 | `trust` | Trust | Seat 15 trust glyphs (shield, seal, lock family) **and** seat 24 `trust-` spot illustrations, in two labelled sub-groups: "Trust glyphs", then "Trust spots" | icon, then scene |
| 8 | `empty` | Empty-state scenes | `empty-` keys, seats 19/20 | scene |
| 9 | `product` | Product art | `prod-` keys, seat 21 | scene |
| 10 | `promo` | Promo illustration | Seat 24 `promo-` hero keys with slim/inline variants | scene |

That is ten rows for nine named families in the seat brief: "core"
splits into navigation/commerce and actions because seats 13 and 14
are distinct vocabularies a reviewer judges separately (nav silhouettes
co-occur in the header/bottom-nav; action silhouettes co-occur in
toolbars). Merging them into one 40-plus card wall defeats the
co-occurrence squint test. The family filter (section 4.2) offers both
"Core" (union) and the two sub-families. Conflict C6, section 16.

Filled (`-fill`) entries are **not** a family. A `-fill` card renders
adjacent to its outline pair inside the pair's family (section 7),
because fill is a state of the same glyph, not a separate vocabulary.
The `filled` filter can isolate them. This refines seat 23 section
7.2's "Filled" namespace chip into a filter dimension; conflict C5.

### 2.2 How family is derived — schema extension required

The seat 23 entry schema is closed and has no `family` field.
Namespace plus delivering seat derives most families exactly:

- `core` + seat 13 -> `core-nav`; `core` + seat 14 -> `core-actions`;
  `core` + seat 22 media keys -> `media`; `cat` -> `category`;
  `pay` -> `payment`; `empty` -> `empty`; `prod` -> `product`;
  `generic` (seat 12) -> `core-nav`, pinned.
- Seat 15 delivers status **and** trust glyphs in one slice; no
  namespace/seat rule separates them. Seat 22 delivers both `-fill`
  entries (family = pair's family) and media keys; `filled` value
  separates those, so media derivation works.
- Seat 24 `promo-` / `trust-` keys are outside the seat 23 namespace
  enum entirely, carry non-24 viewBoxes, and `promo-` keys have
  hero/slim/inline body variants under one key — the closed schema
  (unique key, fixed viewBox per namespace) cannot represent them.

**Side taken:** the manifest schema gains two things at integration,
ratified by seat 85 / audit 97 (conflicts C1, C2):

1. A required `family` field, closed enum:
   `core-nav | core-actions | status | media | category | payment |
   trust | empty | product | promo`. The validator cross-checks it
   against namespace/seat where a rule exists (a `cat-` key claiming
   `family: payment` fails), so the field records the one judgement
   derivation cannot make (seat 15 status vs trust) without becoming
   free-form. `-fill` entries must carry their pair's family.
2. Namespaces `promo` and `trust` for seat 24 art, with `filled:
   scene`, per-entry viewBox as authored (`0 0 480 320` hero,
   `0 0 240 80` / `0 0 120 80` slim/inline, `0 0 120 90` trust
   spots), and an optional `variant` field
   (`hero | slim | inline | spot | null`); uniqueness becomes
   key+variant. The page renders one card per key with a variant
   switcher (section 6.4), never one card per variant, so card count
   stays a key count.

Until ratification, appliers must not invent a page-side key list to
fake the grouping. The interim page groups by the derivable rule
above, shows seat 15 as one section headed "Status, trust and
commerce signals", and omits promo/trust-spot sections — visibly
incomplete rather than hand-maintained. The acceptance checks in
section 15 are written against the ratified schema.

### 2.3 Family section anatomy

Each family section is a `<section>` with:

- Heading row: family heading (h2), computed count chip
  ("24 keys" — number computed, word from the string table, section
  13.3), one-line family law (section 2.4), and a "copy family keys"
  text button that copies the family's keys newline-joined (keys
  only, same law as copy-key; announced like copy-key). The button is
  absent when a search/filter leaves the family empty, because the
  section itself is then absent (section 4.4).
- Card grid (section 3.3).
- Sections with zero matching cards under the current search/filter
  are removed from the DOM, not hidden — screen-reader heading
  navigation must not land on empty sections. The results summary
  (section 4.4) states how many families are showing.

### 2.4 Family law lines (one line each, under the heading)

These lines are page copy, written once, and state the contract a
reviewer judges the family against. They contain no counts.

- core-nav: "Destination and commerce glyphs. Outline is the resting
  state; filled means current or saved. Every key here co-occurs in
  the header or bottom navigation — judge silhouettes against each
  other."
- core-actions: "Verb glyphs for controls. The accessible name lives
  on the control; the icon is decorative. Directional verbs flip in
  RTL; vertical and rotational verbs keep."
- status: "Shape first, word second, lightness third, hue last. A
  status icon never appears without its visible word, and never by
  colour alone."
- media: "Viewer and transport glyphs. Transport never flips in RTL —
  play points the way media plays, not the way text reads."
- category: "One glyph per category, always beside the category name.
  Tint is decoration; the silhouette and the word carry the meaning."
- payment: "Generic marks only — no brand letters, no logos, no brand
  colours. The host label names the provider in plain text; the mark
  never flips."
- trust: "A trust claim renders only with guarantor, scope, limit and
  remedy in text. These glyphs and spots support a claim; they never
  make one alone."
- empty: "Scenes for the eleven empty kinds. The scene is decorative;
  heading, cause, and actions carry the message. Dashed means the
  missing thing."
- product: "Illustration, never photography. Art sits beside the
  product name with disclosure; it is never presented as a photo of
  the item."
- promo: "Campaign art selected by the structured claim kind, never
  by free choice. No claim, no scene — a neutral banner is text-only.
  Sponsored content never gets a hero scene."

## 3. Page layout and exact measurements

All spacing uses the spacing tokens (`--bz-space-*`); pixel values
below are the design measurements those tokens must realise at the
default root size. Radii use `--bz-radius-*`, surfaces `--bz-surface`,
`--bz-surface-raised`, `--bz-surface-muted`, `--bz-surface-inset`,
text `--bz-text`, `--bz-text-muted`, borders `--bz-border`,
`--bz-border-strong`, focus `--bz-focus-ring` / `--bz-focus-inner`.
No other colour source is permitted on this page.

### 3.1 Page frame

- Content column: max-width 1280px, centred; inline padding 16px
  below 720px viewport, 24px at 720-1100px, 32px above 1100px.
- Vertical rhythm: header band, toolbar (sticky), explainer
  (collapsible, section 7.4), family sections, filled-pairs strip is
  inside families (section 7.1), brand strip, footer note. Gap
  between major blocks 32px desktop, 24px mobile.
- The page must not overflow horizontally at 390x844 or 1440x900
  (program gate). Long keys wrap by breaking after hyphens
  (`overflow-wrap: anywhere` on the key text only, never on chrome).

### 3.2 Header band

- Breadcrumb 13px `--bz-text-muted`, 20px line height.
- H1 "Icons" 32px/40px desktop, 28px/36px mobile, `--bz-text`.
- Law line, one sentence, 16px/24px, max 72ch: "Every icon is a
  custom inline SVG requested by key. Zero emoji, zero icon fonts,
  zero external anything. Copy a key, never the artwork."
- Count summary row (computed, section 10): total keys, per-family
  counts as anchor chips linking to each section, flip count,
  fill-variant count, scene count. Chips: 32px tall, `--bz-radius-pill`,
  `--bz-surface-muted` fill, 13px text; anchor chips are links with
  44px effective target via padding block. On mobile the chip row
  scrolls horizontally inside its own container with scroll-snap;
  the page itself never scrolls sideways.
- Manifest path line, 13px `--bz-font-mono`, `--bz-text-muted`:
  "Source of truth: showcase/icon-manifest.js — this page is
  generated from it." The path is text, not a link (the showcase
  cannot link into the repo file tree portably).

### 3.3 Toolbar (sticky)

- Sticky at the showcase shell header offset; height 56px desktop
  (one row), auto mobile (two rows: search row, then filter scroll
  row). Background `--bz-surface` at full opacity (no translucency
  over specimens — judging colour through a blurred toolbar is a
  defect), bottom border 1px `--bz-border`, shadow
  `--bz-shadow-sticky-bottom` only once stuck (scroll-state class;
  no shadow at rest).
- Contents in order: search input (section 4.1), family filter
  (section 4.2), RTL filter, filled filter, size ladder selector
  (section 5.1), surface selector (section 5.3), greyscale toggle,
  naming-test button. On desktop all fit one row at 1280px content
  width: search flexes (min 220px), the rest are fixed intrinsic
  width. Below 1100px the filter group moves to a second row; below
  720px that row scrolls horizontally with snap, controls never
  shrink below their 44px target.
- Every control: 44px minimum height, visible label (text label above
  on desktop is too tall for 56px; labels are inline-start text
  13px `--bz-text-muted` or `aria-label` plus a visible group caption
  in the second-row layout — no icon-only toolbar control without a
  text label; the greyscale and naming-test controls are text
  buttons). Segmented selectors (size, surface, rtl, filled) are
  radio groups with roving tabindex, selected segment
  `--bz-primary-soft` fill + `--bz-primary-text` + 2px inset border
  `--bz-primary` (selection is never colour alone: selected segment
  also carries weight 600).
- Toolbar state is URL state (section 1). Changing any control
  re-renders the grid only, preserving toolbar focus and scroll
  position (seat 23 section 7.8).

### 3.4 Card grid

- Icon families: CSS grid, `repeat(auto-fill, minmax(168px, 1fr))`
  desktop; gap 12px. At 390px viewport (358px content) that yields
  two columns of 173px. Below 360px viewport, one column — a card
  never squeezes under 160px because the key text and two 44px
  actions stop fitting.
- Scene families (empty, product): `minmax(248px, 1fr)`, gap 12px;
  one column at 390px, two at 720px, up to four at 1280px. Promo:
  `minmax(320px, 1fr)` (hero aspect 3:2 needs width to judge);
  one column mobile, two desktop. Trust spots use the scene grid;
  trust glyphs use the icon grid; the two sub-groups are separate
  grids under sub-headings (h3).
- Card: `--bz-surface-raised`, 1px `--bz-border`, `--bz-radius-lg`,
  padding 12px, no shadow at rest; hover raises border to
  `--bz-border-strong` (pointer-fine only); the card itself is not
  clickable and not a link (seat 23 section 7.3).
- Icon card internal layout, top to bottom, fixed heights so rows
  align regardless of key length:
  1. Specimen area: height 96px, `--bz-radius-md`, surface per
     section 5.3; specimen centred at the selected ladder size.
     Flip cards carry the RTL mini-pair in the specimen corner
     (section 8.2) without reducing the main specimen.
  2. Size strip: height 40px, four mini-specimens 16/20/24/32 on a
     shared baseline, each labelled under with its size in 11px
     `--bz-text-muted` (section 5.2).
  3. Key row: key in `--bz-font-mono` 14px/20px `--bz-text`,
     `dir="ltr"` isolated, one line, ellipsis with full key in
     `title` only if it overflows at card width (longest keys are
     `cat-`/`empty-` compounds; scene cards are wider and never
     truncate). Search match highlighting applies here (section 4.3).
  4. Chip row: height 24px; namespace chip, RTL chip (`flip`/`keep`),
     `fill` chip where applicable, `fallback` badge on `generic`
     only. Chips 20px tall, 11px text, `--bz-radius-pill`,
     `--bz-surface-muted`; the `flip` chip additionally carries the
     `arrow-left`/`arrow-right` pair glyphs at 14px (custom icons,
     decorative) so directionality is not text-only. `labelPairing`
     is detail-panel only (seat 23 section 7.3).
  5. Action row: two buttons, each 44px tall, gap 8px: "Copy key"
     (with `copy` icon 18px + text) and "Details" (text only).
     Copy is primary-styled outline (`--bz-primary-text` on
     `--bz-surface`, border `--bz-border-strong`); Details is quiet
     (`--bz-text-muted`). Both labelled for screen readers with the
     key: "Copy key cart", "Details for cart".
- Scene card layout: specimen area aspect-ratio per family (empty
  1:1 capped at 220px tall, product 1:1 capped 248px, trust spot
  4:3, promo hero 3:2, promo slim 3:1, promo inline 3:2 small),
  then key row, chip row (namespace, variant where applicable,
  `scene` chip), action row identical to icon cards. No size strip
  on scene cards — scenes scale by container, and a 16px scene
  specimen teaches a false usage; instead a scale note in the detail
  panel (section 6.4). Promo cards add the variant switcher
  (section 6.4) between specimen and key row, 44px tall.

### 3.5 Detail panel

- Desktop (>=1100px): side sheet, width 420px, fixed to inline-end,
  full height, `--bz-surface-overlay`, `--bz-shadow-3`, slides in
  over the grid (grid does not reflow; specimens under it are not
  being judged while it is open). Non-modal: grid remains scrollable,
  Esc closes, focus returns to the invoking Details button.
- Mobile (<1100px): full sheet, inset 0, modal with focus trap,
  close button 44px at top inline-end, drag handle visual only (no
  swipe-to-close requirement; Back and Close both work).
- Panel content order (section 6.3): key heading, large specimen
  with overlay toggles, size ladder full scale, light/dark pair,
  RTL pair, forced-colors simulation, pair link, metadata table,
  `usedBy` links, copy-key button (full width, 48px), sha256 line.
- Opening a detail sets `detail=<key>` in the URL (push). Deep link
  with `detail` opens the panel on load after first grid paint
  (section 11) and scrolls the card into view behind it.

## 4. Search and filters

### 4.1 Search input

- Label "Search by key", placeholder "Try cart, cat-grocery, basket".
  The placeholder examples are keys/synonyms, chosen from the
  vocabulary, and are the only example keys typed in page code.
- Input: 44px tall, `--bz-radius-md`, `--bz-surface-inset` fill,
  1px `--bz-border`; leading `search` icon 18px decorative; clear
  button (`close` icon, 44px target, label "Clear search") appears
  when non-empty. `type="search"`, `autocomplete="off"`,
  `spellcheck="false"`, `dir="auto"` (Bangla queries type correctly;
  keys are Latin and stay LTR in results).
- Keyboard: `/` anywhere on the page (when not typing in a field)
  focuses search; Esc in search clears then blurs on second press.
  The `/` hint is shown as a kbd chip inside the input inline-end on
  pointer-fine devices only; it is not announced.
- Matching, in rank order: exact key, key prefix, key substring,
  synonym exact, synonym substring, family/namespace word. Query is
  lowercased, trimmed, internal spaces and underscores normalised to
  hyphens (so "cat grocery" finds `cat-grocery`). Synonyms come from
  the manifest `synonyms` field, including Bangla/Banglish terms
  (seat 23 section 2); a synonym match shows a "matched: basket"
  note under the key so the reviewer learns the canonical key.
  Synonyms are never presented as usable attribute values.
- Debounce 80ms after last keystroke; filtering 140-odd entries is
  trivially fast, the debounce exists to avoid live-region chatter,
  not for performance. Results update without moving focus or scroll.

### 4.2 Filters

- Family filter: select-style menu button (44px) listing All
  families, Core (union), the ten family rows with computed counts.
  A menu, not ten chips — ten chips plus the other controls cannot
  fit the toolbar honestly. Selected value shows in the button text:
  "Family: Category".
- RTL filter: segmented All / Flip / Keep. Filled filter: segmented
  All / Outline / Filled. Both combine with search and family by
  AND. Filter state is visible in the results summary and clearable
  in one action ("Clear all" text button, appears when any filter
  or search is active).
- Filter options and their counts are derived from the manifest;
  an option with zero entries (possible only before ratification,
  e.g. promo) is omitted, never shown disabled with a typed zero.

### 4.3 Match highlighting

Matched substring in the key is wrapped in `<mark>` styled
`--bz-primary-soft` background, `--bz-text`, no underline. Highlight
is presentation only; the accessible name of the card actions always
uses the plain key. Synonym matches highlight nothing in the key and
use the "matched:" note instead.

### 4.4 Results summary and empty results

- Summary line above the first family section, 14px
  `--bz-text-muted`, polite live region: "Showing N of M keys in F
  families" with N, M, F computed; when unfiltered it reads
  "Showing all M keys". Updates are debounced with search so screen
  readers hear one announcement per pause, not per keystroke.
- Zero results: the grid area shows the `empty-search` scene
  (custom SVG, decorative), heading "No key matches", one sentence
  naming the active query/filters, and a "Clear search and filters"
  button (44px). This is the page dogfooding the empty-state system.
  The scene is rendered from the manifest entry; if `empty-search`
  is ever renamed, the validator's key-usage check catches this page
  like any component (seat 23 section 6.4).

## 5. Size ladder and specimen surfaces

### 5.1 Ladder selector

Segmented control: 16 / 20 / 24 / 32, default 24. These are the four
sizes a reviewer judges most (inline, control, feature, specimen);
the full seat 12 scale 14/16/18/20/22/24/28/32 appears in the detail
panel and the geometry explainer. Selecting a size re-renders every
visible specimen at that size; specimen area height stays 96px so
the grid never reflows. Size is URL state (`size=`). Scene cards
ignore the ladder (section 3.4).

Conflict C3: seat 23 section 7.2 puts the full 14-32 scale in the
toolbar selector and section 7.3 puts 14/18/24/32 in the card strip.
Side taken: toolbar and card strip use the brief's 16/20/24/32
ladder; 14px judgement moves to the detail panel (full scale row,
section 6.3), the naming test (18px, 14px squint variant, section
9.4), and the explainer. Rationale: eight segments cannot fit the
toolbar beside the other controls at 390px, and 14/18 in every card
strip spends card height on the two sizes least used for family
comparison. Seat 85 ratifies or restores.

### 5.2 Card size strip

Every icon card always shows 16/20/24/32 mini-specimens on a shared
baseline, independent of the ladder selection, so size behaviour is
visible without touching the toolbar. The selected ladder size in
the strip is marked with a 2px underline `--bz-primary` and weight
600 label. Strip specimens sit on `--bz-surface-inset` so they read
as a scale, not as four more icons competing with the main specimen.
In dark/split surface mode the strip follows the specimen surface
(section 5.3) — a strip that stays light while the specimen goes
dark teaches nothing.

### 5.3 Specimen surface: light / dark / split

Segmented control: Light / Dark / Split, default Split on desktop,
Light on mobile first visit (split halves at 173px card width leave
86px per half — enough for a 32px specimen but cramped with the RTL
mini-pair; the user can still choose Split). Choice persists in URL
only, not storage — a shared link must reproduce the view.

- Light: specimen area `--bz-surface` (light token values), glyph
  `currentColor` = `--bz-text`.
- Dark: specimen area uses the dark-theme token values scoped to the
  specimen container (a `data-theme="dark"` scope, tokens resolve
  dark; no hex, no page-local colour). Glyph colour is the dark
  `--bz-text`. Page chrome is unaffected.
- Split: inline-start half light, inline-end half dark, specimen
  centred straddling the seam so one screenshot judges both (seat 23
  section 7.3). The seam is a hard edge, no gradient. In RTL page
  mode the halves swap with direction (light stays inline-start).
- Scene specimens: the scene's own token palette resolves inside the
  same theme scope; split mode renders the scene twice, clipped to
  each half — scenes are flat token fills, so the seam test is
  exactly how dark-mode scene bugs surface. `prod-` art in split is
  the highest-value screenshot cell on the page.
- Greyscale toggle (toolbar, text button with pressed state) applies
  a greyscale filter to specimen areas only, for silhouette checks
  outside naming-test mode (seat 23 section 7.6). It never applies
  to chrome, chips, or the explainer diagrams. CVD simulation is a
  CI screenshot pass, not an in-page filter (seat 23 section 7.6).

## 6. Card and detail content

### 6.1 Copy-key interaction (exact behaviour)

- Activating "Copy key" writes exactly the key string (e.g. `cart`,
  `cat-grocery`, `heart-fill`) to the clipboard. Nothing else: no
  attribute syntax, no quotes, no newline. The family "copy family
  keys" writes keys newline-joined, no trailing newline.
- Mechanism: async Clipboard API; on rejection or absence, fallback
  selects a temporary read-only input containing the key and uses
  the legacy copy command; if that also fails, the key text in the
  card is selected programmatically and the live region announces
  "Copy failed — key selected, press Ctrl+C" (platform wording from
  the string table). Failure is announced, never silent.
- Success feedback, three channels, none of them a toast dependency:
  button label swaps to "Copied" with `check` icon for 1600ms, then
  restores; polite live region announces "Copied cart"; the key text
  gets a transient `--bz-primary-soft` background for the same
  1600ms. Under reduced motion the label swap is instant and the
  background does not fade (section 12.4). Repeated activation
  re-copies and restarts the timer; the button is never disabled
  during the copied state.
- Copy works identically from card, detail panel, and family button.
  There is no copy-SVG, copy-path, or download affordance anywhere
  on the page, including in the detail panel and brand strip.

### 6.2 Chips and badges

- Namespace chip text: the namespace (`core`, `cat`, `pay`, `empty`,
  `prod`, and after ratification `promo`, `trust`). Family is
  already the section heading; the chip records the key grammar.
- RTL chip: `flip` or `keep`, always present on icon cards, present
  on scene cards with the scene's registry value (`keep` for hero
  and trust spots; slim/inline promo composition flip is shown in
  the detail panel, section 8.3). Direction is a registry property;
  the chip is how a reviewer audits it without opening every detail.
- `fill` chip on `-fill` entries and on `semantic-filled` entries
  the chip reads `filled shape` (e.g. `error-disc`) so the two
  constructions are not confused. `dot-detail` entries get no chip;
  the detail panel names it.
- `generic` carries a `fallback` badge (`--bz-warning-tint` fill,
  `--bz-warning-text`) and its family law note in the detail panel:
  hosts must not pass it deliberately.

### 6.3 Detail panel content

In order, all derived from the entry:

1. Header: key in mono 20px, family + namespace chips, close button.
2. Large specimen: 160px box, glyph at 96px (display size only;
   labelled "shown enlarged — judge at ladder sizes below" so nobody
   approves detail that only exists enlarged). Overlay toggles
   (checkboxes, 44px rows): keyline, live area, centre cross,
   painted-extent trim zone. Overlays are custom SVG guides drawn
   from the entry's `keyline` field and seat 12 geometry (section
   7.4); guide strokes use `--bz-primary` (keyline), `--bz-sale`
   (live area), `--bz-text-muted` dashed (trim). Scene entries get
   viewBox frame + safe-area guides instead of keylines.
3. Full size scale row: 14/16/18/20/22/24/28/32 specimens on a
   shared baseline with size labels; 14px specimen additionally on
   pure light and pure dark mini-cells (the squint-test conditions,
   seat 12 section 4) labelled as such. Scene entries: scale note
   with the family's intended container widths instead.
4. Light and dark specimens side by side at 32px (independent of
   toolbar surface), plus greyscale specimen. Three cells, labelled.
5. RTL pair (section 8.3).
6. Forced-colors simulation cell (section 12.2), labelled
   "simulation — system colours, not proof".
7. Pair row where `pair` is non-null: outline and filled specimens
   side by side at 32px, each with its key and its own copy button;
   activating the pair key swaps the panel to that entry (URL
   updates, focus stays in panel, heading announced).
8. Metadata table: family, namespace, viewBox, filled construction,
   rtl, label pairing (with the pairing contract in words, seat 23
   section 3.4), keyline, delivering seat, synonyms (labelled
   "search synonyms — not valid attribute values").
9. `usedBy`: component links to component detail routes, generated
   from the entry; empty list renders "Showcase only — no component
   embeds this key yet" (honest, not hidden).
10. Copy-key button (full width, 48px) and sha256 line: truncated
    hash in mono 12px with a "copy hash" text button (the hash is
    review metadata, copying it is allowed; it is not artwork).

### 6.4 Promo variant switcher and scene scale notes

- Promo card: segmented Hero / Slim / Inline (44px), specimen
  aspect changes per variant, key and copy behaviour unchanged (one
  key, three bodies). The variant in the URL is not state — variant
  is per-card local state, default Hero, because it is a judging
  aid, not a view worth linking. Detail panel shows all variants
  stacked with byte-cap notes from seat 24 section 11 rendered as
  text ("hero body cap 1400 bytes") — caps are spec constants, not
  manifest data, and are labelled as caps, never as measured sizes
  unless the validator publishes measured sizes into the manifest
  (it does not today; do not fake a measurement).
- Empty/product/trust-spot detail panels state intended container
  widths and the disclosure/label contract for the family.

## 7. Filled vs outline, and the geometry explainer

### 7.1 Pairs inside families

A `-fill` card renders immediately after its outline pair in the
family grid, visually joined: the pair shares a 2px `--bz-border`
bracket on the inline-start edge of the filled card and a "pair"
caption chip naming the outline key. At two-column mobile layout the
pair may wrap to the next row; the bracket and caption keep the
relationship legible. Sorting by key would separate some pairs
(`heart` / `heart-fill` sort adjacent, but `check-disc` /
`check-disc-fill` also do — in practice `-fill` sorts after its base
for every allowlisted key; the page nevertheless orders by pair
explicitly, not by sort luck: primary sort is outline key, filled
follows its pair).

### 7.2 Pairs strip (comparison surface)

Below the last family section and above the brand strip, a
"Filled pairs" section renders every pair (derived via `pair`
field) as one row per pair: outline at 16/20/24/32, filled at
16/20/24/32, key pair text, and the state sentence: "Fill means
selected, active, or saved — never decoration, never colour alone."
Rows are generated; the count of pairs is computed. This strip is
the surface where a reviewer verifies seat 22's identical-silhouette
law across the whole allowlist at once. It is excluded from search
filtering (it is a comparison surface, not results) but respects
surface mode and greyscale. Under the `filled` filter set to
Outline, the strip hides entirely rather than showing half-pairs.

### 7.3 What the page must teach about fill

- Outline is the default voice; fill is a state signal paired with
  pill/weight/label in real components (seat 12 section 5).
- `semantic-filled` shapes (status discs/triangles) are filled by
  construction and have no outline pair; the pairs strip lists them
  in a separate sub-group so nobody files a missing-pair bug.
- `dot-detail` is neither: outline glyph, filled dots only. The
  explainer (7.4) shows one example enlarged with dots circled.

### 7.4 Stroke and geometry explainer

A collapsible section between toolbar and first family, heading
"How every icon is drawn", collapsed by default on mobile, expanded
by default on desktop first visit (URL `explain=1` forces open;
state is not persisted). All diagrams are custom inline SVG built
from seat 12 geometry; exemplar glyphs are manifest entries rendered
large (`cart`, `search`, `heart`, `home`, `star`, `chevron-down` —
the seat 12 section 9 exemplars), never redrawn page-local paths.

Contents, in order:

1. **The grid diagram**: 240px square showing the 24 viewBox scaled
   x10: outer box, trim zone (2..22), live area (3..21) shaded
   `--bz-primary-soft`, centre cross, 1-unit sub-grid faint lines.
   Caption: "Centre-lines live in 3..21. Painted pixels never leave
   1.6..22.4. Padding is part of the icon — size the box, never crop
   the glyph."
2. **Keylines row**: five 96px cells (square, circle, landscape,
   portrait, diamond) drawn as guides with one exemplar glyph over
   each, labelled with centre-line bounds from seat 12 section 2.
   Caption states the square-is-smaller-than-live-area rule and why.
3. **Stroke specimen**: one exemplar (`search`) at 96px with a
   callout measuring the 1.8 stroke, round cap, and round join;
   beside it the stroke at ladder sizes rendered as painted widths
   (16px icon -> 1.2px stroke; 24px -> 1.8px; 32px -> 2.4px) so
   reviewers see why weight never changes and detail minimums exist.
   Numbers are arithmetic from seat 12, stated as such.
4. **Negative-space rules**: three 96px cells — gap minimum 1.8
   units between painted edges, counter minimum 3.2 units, dot
   diameter 2.6 units — each diagrammed on an exemplar detail with
   dimension lines. Caption: "At 14px the minimum gap paints as
   about one pixel. Detail that cannot survive 14px is deleted from
   the master path; there is no size-specific alternate."
5. **Corner and terminal language**: r3 outer corners, concentric
   inner corners, pointed apexes stay pointed, terminals overlap
   T-junctions by 0.4. One diagram, four callouts.
6. **Optical corrections**: circle overshoot 0.4, apex overshoot
   0.6, visual-centre shift, diagonal compensation — shown as
   before/after pairs using guide overlays on `heart` and
   `chevron-down` (the after is the manifest glyph; the before is
   the same glyph with guides showing the uncorrected position —
   the page must not author a fake "wrong" glyph path).
7. **Size scale table**: 14/16/18/20/22/24/28/32 with role text from
   seat 12 section 4, one exemplar glyph rendered at each size in
   the row. Roles are page copy; sizes are the closed scale.
8. **The contract, in text**: keys only; unknown key renders
   `generic` (shown, with its dashed construction); decorative by
   default, name on the control; `currentColor` only; one path at
   all sizes. A short "never" list as text: never path data, never
   SVG markup, never an icon URL, never an alias, never a recoloured
   icon outside `currentColor`, never `forced-color-adjust: none`
   on an icon.

The explainer is excluded from search/filter and from the results
count. Its diagrams respect dark chrome theme (guides use tokens)
but not specimen surface mode — they are documentation, not
specimens. Under forced-colors the diagrams use `CanvasText` guides
and remain legible (section 12.2).

## 8. RTL flip indicators

### 8.1 The rule the page displays

`rtl: flip` entries mirror in RTL via `data-flip` and the shared CSS
rule; `keep` entries never mirror. Mirrored path data does not
exist. The page displays the registry value; it never reclassifies.
Known open classification: `cart` (seat 23 ratification R1 — seat 12
says flip, Phase 1 said keep). The page shows whatever the manifest
says; when R1 is ratified the manifest changes and the page follows
with zero edits. That is the point of generating the sheet.

### 8.2 Card-level indicator

- Every icon card carries the `flip`/`keep` chip (section 6.2).
- Flip cards additionally show an RTL mini-pair in the specimen
  area corner: the glyph at 20px inside a `dir="rtl"` cell with
  `data-flip` applied, captioned "RTL" in 11px, in a
  `--bz-surface-inset` rounded cell 36x36px at the specimen
  inline-end bottom corner. The main specimen stays centred; the
  mini-pair is an indicator, not a second specimen competing for
  judgement. Keep cards show no mini-pair (absence plus chip is the
  signal; a mini-pair proving non-flip on every keep card doubles
  specimen noise). When the RTL filter is set to Flip, mini-pairs
  enlarge to 24px glyph in a 44px cell and gain an "LTR" caption on
  the main specimen — filtered flip review is a judging mode.
- Scene cards: chip only. Promo slim/inline composition flip is
  demonstrated in the detail panel, not miniaturised on the card.

### 8.3 Detail-panel RTL pair

Every entry's detail panel shows LTR and RTL specimens at 32px side
by side, captioned, rendered through the real helper inside
`dir="ltr"` / `dir="rtl"` containers. Keep entries show the pair
too — proving non-flip for `search`, `clock`, `play` is a review
task, not an assumption (seat 23 section 7.4). For promo entries the
pair shows hero (keep) and slim (composition flip) with captions
naming the variant, because the flip lives in composition, not in a
mirrored glyph.

### 8.4 Page-level RTL

When the showcase RTL test mode (or a real RTL locale) sets
`dir="rtl"` on the page: toolbar order, grid flow, chip rows, detail
sheet side, split-surface halves, and pair brackets all mirror via
logical properties. Keys, hashes, and the manifest path remain
`dir="ltr"` isolated. Specimen mini-pairs remain correct: the LTR
cell is explicitly `dir="ltr"`, the RTL cell `dir="rtl"`, regardless
of page direction. Acceptance check A14 covers this.

## 9. Review modes and strips

### 9.1 Greyscale

Toolbar toggle; specimens only (section 5.3). Pressed state is
announced; URL `grey=1`. Greyscale plus split surface is the
silhouette screenshot cell.

### 9.2 Surface and size as screenshot cells

The combination surface x size x grey x rtl-filter x family is fully
URL-addressable so CI browser-check can screenshot deterministic
cells into the artifact (never committed): at minimum all-families
split 24, dark 16, greyscale 18-equivalent via detail/naming,
flip-filtered, forced-colors emulation, and CVD simulations
(seat 23 sections 7.5-7.6). The page's job is determinism: same URL,
same pixels, no animation on load, no time-dependent content
(`spinner-arc` specimen is static unless motion is allowed and the
card is in view; screenshot cells use reduced-motion emulation).

### 9.3 Loading and error states

- Route mount: shell renders header band skeleton (title, law line,
  count chips as `--bz-surface-muted` blocks) while the manifest
  module loads; toolbar renders disabled with `aria-disabled` and a
  visually-hidden "Loading icon manifest" status. Skeleton duration
  is one module fetch; no spinner icon is needed and none is shown
  (a loading glyph judging itself is a distraction).
- Import failure: error panel with `error-disc` glyph if available
  from chrome-embedded icons, else text only; message "The icon
  manifest failed to load", the module path, and a Reload button.
  Never a blank page, never a partial grid presented as complete.
- A manifest that loads but fails schema sanity (duplicate key,
  unknown namespace) renders the same error panel naming the defect
  class; the page does not silently drop bad entries — a dropped
  card would falsify the count (section 10). CI validator is the
  real gate; this is defence in depth.

### 9.4 Greyscale naming test

Retained from seat 23 section 7.6, page mechanics specified here:

- Entry: toolbar "Naming test" text button. Activation sets
  `test=<seed>` in the URL (seed generated once, shown in the test
  header, reproducible for review), hides keys/chips/actions/size
  strips, greyscales specimens, shuffles card order within the
  current filter scope (default scope: all icon families; scene
  families excluded — naming a scene is a different test), renders
  at 18px on light surface regardless of toolbar surface/size.
  Toolbar collapses to test header: seed, progress "answered N of
  M", size toggle 18/14 (squint variant), Reveal all, Exit test.
- Each card: specimen, text input labelled "Name this icon"
  (visually-hidden label includes position, e.g. "Name icon 7 of
  62"), Check button 44px. Enter checks one card: exact key match
  marks correct (`check-disc` glyph + "Correct — cart" text);
  synonym match marks "Recognised, wrong key — the key is cart";
  otherwise "Not yet" with one retry before reveal is offered per
  card. Feedback is text plus glyph, never colour alone.
- Reveal all ends the test: every card shows its key, summary counts
  exact / recognised / missed, computed from answers. Results are
  local only; nothing stored or sent. Exit restores the pre-test
  URL state exactly (filters, size, surface, scroll position).
- Keyboard-first: inputs in tab order in shuffled visual order,
  focus moves to next unanswered input after a correct check.
  Reduced motion: no shuffle animation, cards simply reorder.

### 9.5 Brand strip

Below the pairs strip: "Logo mark" section per seat 23 section 7.7 —
monochrome, two-tone, reversed, favicon cut at 16/32, clear-space
diagram, misuse summary. No copy-key, no count contribution, sourced
from the header component's mark. The strip states in text that the
mark is not an icon key and cannot be requested by hosts.

### 9.6 Footer note

One paragraph: how to add or change an icon (manifest first, re-copy
subsets, hash diff is the review signal — seat 23 section 8 summary),
and where the geometry law lives. Text links to sibling Foundations
pages (colour, typography, motion, accessibility, localisation).
No counts, no key lists.

## 10. Count honesty

1. Every number rendered on the page is computed from
   `ICON_MANIFEST` (and, for `usedBy`, from the entry) at render
   time: total keys, per-family counts, flip count, fill-variant
   count, pair count, scene count, results N of M, naming-test
   progress and summary, Foundations index count.
2. No literal count appears in page code, page copy, tests, or
   screenshot expectations. Browser-check asserts relationships
   (rendered cards == manifest length under no filter; family counts
   sum to total; pairs strip rows == entries with non-null `pair`
   divided by two), never absolute numbers. The provisional 132 in
   seat 23 section 5 and the seat 15/16/17 slice counts already
   disagree with each other (conflict C4); the page must be correct
   for whatever the ratified registry contains.
3. Variant bodies (promo hero/slim/inline) do not inflate the key
   count: one card per key, variants inside the card. If the schema
   extension (C2) is rejected and variants become separate entries,
   the page must deduplicate by key for display and the count
   definition must be re-ratified — silently counting bodies as
   keys is the dishonest outcome this section exists to prevent.
4. "Showing N of M" always names both numbers; a filtered view never
   presents N as the total. Family heading counts under filtering
   show "N of M in this family" when N < M.
5. Byte sizes, where shown, are either measured from the loaded
   manifest strings at runtime (body length, labelled "body bytes,
   measured") or labelled caps from spec. Estimated or remembered
   sizes are banned. Default: detail panel shows measured body
   bytes; promo caps shown as caps (section 6.4).
6. Numerals follow the showcase numerals setting (section 13.2);
   the underlying computed value is identical in every numeral
   system. Keys and hashes never localise.

## 11. Lazy rendering and performance budget

The registry is 130-plus keys today and grows by decision, not by
accident; the budget is written for 200 keys so growth does not
silently break the page.

### 11.1 Loading

- Manifest module is route-lazy (dynamic import on route mount).
  Shell/index payload contains zero manifest bytes. Acceptance:
  network log on showcase home shows no `icon-manifest.js` request;
  navigating to the route fetches it once.
- Page module itself (grid, toolbar, explainer, detail) is one
  showcase module; no per-family code splitting — the code is small,
  the data is the weight, and data is already lazy.

### 11.2 Rendering

- First paint renders chrome, header counts, toolbar, and the first
  family's cards. Remaining family sections render in idle chunks
  (`requestIdleCallback` with 100ms timeout fallback to rAF) of at
  most 24 cards per chunk, in family order, so the page is
  interactive before the full grid exists. A deep link with
  `family=` or `detail=` prioritises that family first.
- Off-screen sections use `content-visibility: auto` with
  `contain-intrinsic-size` set from the section's computed card
  count and card height, so scrollbar geometry is stable before
  render. Placeholder sections have correct heading and count from
  the start (headings are cheap; cards are the cost) — heading
  navigation and find-in-page for family names work immediately.
  Find-in-page for a not-yet-rendered key is the known trade-off;
  search (section 4) is the supported path and forces full render
  of matches synchronously.
- Search/filter re-render is synchronous for the matching set
  (filtering 200 entries and building at most 200 small cards is
  well inside one frame budget on low-end hardware; if a future
  registry breaks that, chunk by the same 24-card rule and show the
  results summary before the grid completes).
- Specimen SVG node budget: each icon card carries main specimen +
  4 strip specimens + optional RTL mini = at most 6 `<svg>` per
  card; scene cards 1 (2 in split). At 200 keys worst case roughly
  1100 inline SVGs. That is the ceiling the chunking and
  content-visibility exist to manage; the page must not add
  decorative SVGs beyond explainer diagrams (at most 20) and chrome
  icons. No `<use>` sprite deduplication — banned by the embedding
  law, and the budget above is met without it.
- No layout shift after first paint: specimen areas, strips, chip
  rows, and action rows are fixed-height (section 3.4); count chips
  reserve width via skeleton blocks of final size; detail panel
  overlays, never reflows. CLS target 0 on route load at 390x844
  and 1440x900 in browser-check.
- Interaction budgets, measured in browser-check on the CI runner
  and reported, not gated to flaky absolutes: search keystroke to
  updated summary under 100ms; ladder size change to repaint under
  100ms; detail open under 100ms. Regressions beyond 2x the
  recorded baseline fail review even if under the cap.
- Images: none. Fonts: system stack via `--bz-font` /
  `--bz-font-mono`. The page adds zero network requests beyond the
  manifest module.

## 12. Dark, forced-colors, reduced motion

### 12.1 Dark theme

Chrome follows the showcase theme; specimens follow surface mode
(section 5.3). In dark chrome with light specimens (and vice versa)
both must remain legible — that independence is a feature for
judging. Category tint bands, semantic tints, and scene palettes
resolve through tokens in whichever theme scope the specimen sits;
the page never hard-codes a specimen colour. The marigold star rule
(star fill is the rationed marigold exception, seat 12) is displayed
as the manifest/token system renders it; the page adds no special
casing — if the star looks wrong in dark, that is a token bug the
sheet exists to expose.

### 12.2 Forced-colors

Two layers, per seat 23 section 7.5, page mechanics:

- In-page simulation: detail-panel cell and a Foundations strip
  showing the semantic set (`info`, `check-disc`,
  `warning-triangle`, `error-disc`, `star`, `heart`, `lock`,
  `check`) on `Canvas` with `CanvasText` strokes, selected example
  in `Highlight`/`HighlightText`, disabled example in `GrayText`,
  labelled "simulation — system colours, not proof". The semantic
  set is named in page code as keys (a display list, not a registry
  list — if a key is renamed the validator key-usage check catches
  it; the set is a teaching selection, and section 10 does not
  forbid naming keys, it forbids hand-maintaining the registry).
- Real forced-colors: `forced-color-adjust: none` is banned on
  icons, specimens, chips, and explainer guides. The one allowed
  exception class (colour swatches on the colour page) does not
  exist here. Split-surface halves collapse to `Canvas` under
  forced-colors — the seam may disappear; labels "Light"/"Dark"
  under split specimens in detail view keep the cells identifiable.
  Focus ring uses the forced-colors focus tokens from the focus
  spec. CI proof is Playwright forced-colors emulation screenshot
  of this route, artifact-only.

### 12.3 CVD

No in-page CVD filter. CI screenshots this route under
deuteranopia/protanopia/tritanopia simulation (seat 12 section 11).
Page obligation: deterministic rendering (section 9.2) and the
greyscale toggle for quick silhouette checks.

### 12.4 Reduced motion

- Page load: no entrance animation ever (determinism, section 9.2),
  so reduced motion changes nothing there.
- Detail panel: slide transition uses `--bz-duration-*` /
  `--bz-ease-*` tokens; under `prefers-reduced-motion` or the
  showcase motion toggle off, panel appears instantly, no slide.
- Copy feedback: label swap instant, no fade (section 6.1).
- `spinner-arc` specimen: rotates only when motion is allowed and
  the card is in view; static arc otherwise, and always static in
  the size strip and naming test. It is the only animated specimen
  on the page; promo/empty/product scenes never animate here even
  if their components animate in situ (judging stills).
- Toolbar stuck shadow and hover border changes are instant state
  changes, not transitions, in both motion modes.
- Naming-test shuffle: instant reorder, no FLIP animation.

## 13. Bangla and localisation

### 13.1 What localises, what never does

Localised (via showcase language setting): all chrome strings —
headings, family headings and law lines, toolbar labels, buttons,
chips' words (`flip`/`keep` are registry terms; they localise as
words but the registry value in detail metadata stays the enum),
results summary, explainer text, naming-test feedback, empty and
error states. Never localised: keys, namespace ids, hashes, the
manifest path, size numbers' unit (px), viewBox strings. Keys render
in mono, `dir="ltr"`, isolated with `<bdi>` so surrounding Bangla
text cannot reorder them.

### 13.2 Numerals

Counts, sizes, and progress follow the showcase numerals setting
(Latin or Bangla digits) per the numerals/locale seat (87). The
computed value is the same; only glyphs change. Size ladder labels
(16/20/24/32) follow the setting; the URL parameter stays Latin
digits. Conflict/dependency C7: exact numeral policy is seat 87's;
this page consumes it and must not hard-code either system.

### 13.3 String table

Page strings are keyed entries in the showcase string table (seat 86
owns Bangla translation and glossary). This spec fixes the English
source strings where wording is load-bearing (law line, family law
lines, copy announcements, simulation label, naming-test feedback,
never list). Bangla translations are owed by seat 86; appliers ship
the string keys with English source and mark untranslated entries
through the normal showcase mechanism — never machine-invented
Bangla in page code, and never English silently presented as
translated. Search synonyms in Bangla/Banglish come from manifest
data (seat 23), not from the string table.

### 13.4 Bangla typography on this page

Family law lines and explainer text must remain legible in Bangla at
the specified sizes: line-height for body text on this page is at
least 1.6 when language is Bangla (conjuncts and matras need the
room), headings at least 1.4. Card fixed heights (section 3.4) are
sized for two-line Bangla button labels ("Copy key" / "Details"
equivalents) — action buttons allow label wrap to two lines inside
the 44px height at 13px, never truncation. Chip text at 11px is
Latin registry vocabulary; localised chip words render at 12px
minimum in Bangla. These are floors the typography seat's scale
must satisfy on this page; conflict C7 if the scale disagrees.

## 14. Accessibility

- Landmarks: one `main`, family sections labelled by their h2,
  toolbar as a `region` labelled "Icon filters", detail panel as
  `dialog` (mobile modal) / `complementary` labelled with the key
  (desktop non-modal). Skip links at page top: "Skip to search",
  "Skip to icon grid", and per-family skip is via heading navigation
  (ten skip links is noise).
- Heading order: h1 Icons; h2 per family, pairs strip, brand strip,
  explainer; h3 trust sub-groups, semantic-filled sub-group, detail
  panel sections. No skipped levels; card keys are not headings
  (140 headings would destroy heading navigation) — cards are list
  items in a list per family, key text is plain text.
- Keyboard: full operability without pointer. Tab order: skip
  links, breadcrumb, count anchor chips, toolbar (search, family
  menu, segmented groups with roving tabindex and arrow-key
  selection, toggles), explainer toggle, then grid. Grid uses
  roving tabindex per family list: one tab stop per family, arrow
  keys move card focus (Left/Right by one, Up/Down by column count,
  Home/End to family ends, PageUp/PageDown to previous/next
  family), Enter or Space on a focused card opens detail, `C` on a
  focused card copies its key (announced; documented in the grid
  instructions line, visually-hidden plus a visible hint under the
  toolbar on pointer-fine). Copy and Details buttons remain
  reachable by Tab from the focused card (focus moves card ->
  Copy -> Details -> next family tab stop). Focus is always
  visible: `--bz-focus-ring` 2px offset ring on cards and controls,
  never removed, never colour-only.
- Screen readers: specimens are `aria-hidden` (decorative); the
  card's accessible description is key + family + rtl + filled
  construction, exposed via visually-hidden text in the list item.
  Results summary and copy announcements are polite live regions
  (one shared region, debounced). Detail panel opening moves focus
  to its heading (tabindex -1) and announces key + family; closing
  returns focus to the invoking button. Naming test inputs are
  labelled per section 9.4.
- Targets: every interactive element at least 44x44px effective.
  Segmented segments at least 44px tall and 44px wide (size ladder
  numerals get padding, not smaller targets). Count anchor chips
  44px effective via padding (section 3.2).
- Contrast: chrome text and chips meet the colour seats' token
  contrast contract in both themes; specimen glyphs are
  `currentColor` on token surfaces by construction. The `flip`
  chip's arrow glyphs are decorative beside text, never the sole
  indicator. Selected segmented state is fill + weight + border
  (section 3.3), copied state is label + glyph (section 6.1),
  naming-test correctness is text + glyph (section 9.4) — no state
  on this page is colour alone.
- Zoom/reflow: usable at 320px viewport width and 200% zoom with no
  horizontal page scroll (grid collapses to one column, toolbar
  filter row scrolls internally). Text spacing overrides must not
  clip card content: fixed heights in section 3.4 are minimums
  (`min-height`) wherever text lives; specimen areas are the only
  truly fixed boxes.

## 15. Acceptance checks (measurable)

For applier/integration seats and browser-check. All count assertions
are relational (section 10); no check hard-codes a registry size.

- A1. Route `#/foundations/icons` renders one card per manifest key
  under no filter: DOM card count == number of distinct keys in
  `ICON_MANIFEST`; family heading counts sum to the same total;
  header total equals it. Adding a fixture entry to a test manifest
  adds exactly one card in its family with zero page edits.
- A2. No hand-maintained registry: page source contains no array of
  icon keys except the search placeholder examples, the explainer
  exemplar selection, and the forced-colors semantic set (each
  named in this spec); validator key-usage check covers those.
- A3. Search: query `cart` ranks `cart` first; a synonym query
  surfaces its key with the "matched:" note; `cat grocery` finds
  `cat-grocery`; zero-result state shows `empty-search` scene and
  clear action; summary announces N of M; focus and scroll do not
  move while typing.
- A4. Filters combine by AND; family menu counts equal computed
  family sizes; clearing restores full grid; URL reflects state and
  a pasted URL reproduces the view exactly.
- A5. Size ladder: selecting 16/20/24/32 re-renders main specimens
  at exactly that CSS size (measured bounding box), grid does not
  reflow (card positions unchanged), size strip always shows
  16/20/24/32 with selected size marked.
- A6. Surface: light/dark/split render per section 5.3 in both
  chrome themes; split seam at specimen centre; scene split renders
  both theme scopes; greyscale affects specimens only.
- A7. Copy: clipboard content after Copy equals the key string
  exactly (regex `^[a-z][a-z0-9-]*$`, no markup, no newline);
  family copy equals newline-joined keys; failure path announces
  and selects; no copy-SVG affordance exists anywhere in the DOM.
- A8. Pairs: every `-fill` card is adjacent to its pair with
  bracket/caption; pairs strip row count == pair count derived from
  `pair` field; semantic-filled listed separately; detail pair row
  swaps entries both ways.
- A9. RTL: every card shows correct `flip`/`keep` chip against the
  manifest; flip cards show RTL mini-pair rendered with `data-flip`
  inside `dir="rtl"`; detail pairs prove flip and non-flip;
  `search`, `clock`, `play` visibly do not mirror.
- A10. Explainer: grid/keyline/stroke/gap diagrams render from
  custom SVG; exemplar glyphs are manifest entries (hash-identical
  bodies); never-list present as text; explainer excluded from
  results count.
- A11. Counts: no literal registry count in page code/copy/tests
  (grep-auditable); filtered family headings show N of M; promo
  variants count once per key.
- A12. Lazy/perf: manifest not requested before route mount; first
  paint interactive with first family rendered; remaining sections
  chunk-render (at most 24 cards per idle chunk); CLS 0 at 390x844
  and 1440x900; no horizontal overflow at either size; console
  errors 0; interaction timings within section 11.2 budgets.
- A13. Dark/forced/reduced: dark chrome + each surface mode
  screenshot-clean; forced-colors emulation screenshot in CI
  artifact, page fully legible, no `forced-color-adjust: none` on
  icons (grep); simulation labelled as simulation; reduced-motion
  emulation shows instant panel, static `spinner-arc`, no entrance
  animation.
- A14. Bangla/RTL: with language Bangla, chrome strings come from
  the string table (untranslated entries marked, none invented),
  keys remain LTR mono isolated, counts follow numerals setting;
  with `dir="rtl"`, toolbar/grid/sheet/split mirror, mini-pairs
  stay correct, no overflow at 390x844.
- A15. Accessibility: keyboard-only completion of search, filter,
  ladder, copy (button and `C` shortcut), detail open/close, naming
  test; focus visible at every stop; live regions announce results
  and copy; heading order valid; all targets at least 44px
  (measured); 320px width and 200% zoom without page-level
  horizontal scroll.
- A16. Naming test: seed in URL reproduces shuffle; exact/synonym/
  miss feedback correct; summary counts computed; exit restores
  prior state and scroll; nothing persisted or sent (network log
  clean).
- A17. Zero emoji and zero hex in page source and rendered strings
  (CI scanners); zero external requests beyond showcase modules and
  the manifest; brand strip present with no copy affordance and no
  count contribution.
- A18. Error honesty: manifest import failure and schema-defect
  fixture both render the error panel, never a partial grid;
  bogus `detail` key opens nothing and errors nowhere.

## 16. Conflicts, sides taken, ratifications owed

- **C1. `family` field vs closed schema (seat 23 section 2).**
  Seat 15 status/trust split is not derivable from namespace+seat.
  Side taken: add required `family` enum with validator
  cross-checks (section 2.2). Rejected alternative: page-side key
  list (violates seat 23 law 4) and merged status+trust section
  (fails the brief's family grouping). Owed: seat 85 schema
  ratification, audit 97 consistency pass over seats 13-22 family
  assignments.
- **C2. Promo/trust namespaces and variants vs manifest schema
  (seat 23 sections 1-2 vs seat 24 sections 1, 11).** Seat 24 art
  has no manifest home: namespaces, viewBoxes, and hero/slim/inline
  variants under one key all break the closed schema. Side taken:
  extend the same manifest (`promo`/`trust` namespaces, `filled:
  scene`, optional `variant`, uniqueness key+variant); one card per
  key. Rejected: separate illustration manifest (two sources of
  truth, sheet would need two imports and two count definitions).
  Owed: seat 85 ratification; seat 24 byte caps and `usedBy`
  migrated into entries; validator geometry rules extended for
  scene viewBoxes. Interim behaviour specified in section 2.2.
- **C3. Size ladder values (brief 16/20/24/32 vs seat 23 sections
  7.2-7.3 full scale + 14/18/24/32 strip).** Side taken: brief's
  ladder in toolbar and card strip; full scale and 14px squint in
  detail/explainer/naming test (section 5.1). Owed: seat 85
  ratification; if restored, toolbar layout at 390px must be
  re-specified, not just re-labelled.
- **C4. Registry counts disagree across specs.** Seat 23 section 5:
  132 entries, seat 15 = 20, category = 16. Seat 15 spec: 25 keys.
  Seats 16+17: 9+12 = 21 category keys. Seat 22 media keys sit
  inside/outside the 62-core cap unclearly. Side taken: page is
  count-agnostic and derives everything (section 10); no number in
  this spec is a promise. Owed: seat 85 canonical registry
  reconciliation (already tracked in design-integration), audit 97
  honesty pass. This page must not be used as evidence for any
  count until then.
- **C5. Filled as filter dimension vs seat 23 "Filled" chip.**
  Side taken: `-fill` cards live with their pair's family; filled
  is a filter, not a family (section 2.1). Owed: seat 85
  ratification; audit 97 checks no other spec promises a Filled
  section.
- **C6. Core split into two families vs brief's single "core".**
  Side taken: `core-nav` + `core-actions` sections, union available
  in the family filter (section 2.1). Owed: seat 85 ratification;
  if merged, section order and filter simplify but co-occurrence
  review weakens — recorded so the trade is explicit.
- **C7. Bangla strings, numerals, type floors (seats 86/87,
  typography seat).** This page consumes string table, numerals
  policy, and type scale; Bangla line-height floors and button-wrap
  allowances (section 13.4) may exceed the typography scale's
  defaults. Side taken: page floors win on this page. Owed: seat 86
  translations for section 13.3 strings, seat 87 numeral policy,
  audit 98 accessibility check of Bangla rendering at 390px.
- **C8. Inherited ratifications this page displays but does not
  decide:** seat 23 R1 (`cart` flip vs keep), R2 (`categories` key
  name), R3 (`error-disc` semantic-filled), R4 (`share-forward`),
  R5 (62-core cap). The page renders manifest truth for all five;
  each ratification changes data, not page design. Owed: seat 85 /
  audit 97 as already recorded in seat 23 section 9.
- **C9. Showcase shell assumptions (seats 73-77, 79-84 not yet
  integrated at writing).** Sticky offset, theme/language/numerals/
  RTL/motion toggles, string-table mechanism, and component detail
  route shape are assumed from seat 23 section 7.8 and Phase 1 IA.
  Side taken: page specifies its needs (sections 1, 3.3, 13) and
  degrades gracefully (own toolbar sticky under shell header;
  toggles absent = chrome defaults, specimens unaffected). Owed:
  integration seat reconciles shell contract; audit 97 checks route
  and toggle names match sibling Foundations pages.

## 17. Applier checklist

1. Import manifest route-lazily; derive families, counts, filters,
   pairs, and links from data; write no key list beyond the three
   named display selections.
2. Build toolbar, grid, cards, detail panel, explainer, pairs
   strip, brand strip, naming test to sections 3-9 measurements;
   tokens by name only, zero hex, zero emoji, zero external
   anything.
3. Copy-key only, with fallback and announcements (section 6.1).
4. Chunked rendering, content-visibility, CLS 0 (section 11).
5. Dark/split/greyscale/forced-colors/reduced-motion per section
   12; Bangla/RTL per sections 8.4 and 13; keyboard and live
   regions per section 14.
6. Prove A1-A18 in browser-check/CI; screenshots (light, dark,
   split, greyscale, flip-filtered, forced-colors, CVD) into the
   artifact, never committed.
7. Do not ship interim grouping (section 2.2) as final: C1/C2
   ratification is a launch gate for the family sections, and the
   page must say so in the integration report if it ships before
   ratification.
