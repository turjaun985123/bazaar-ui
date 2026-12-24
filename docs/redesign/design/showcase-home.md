# BazaarUI — Showcase home page design specification

Seat 74 of 100, Phase 2 design. Slice: the showcase home page only —
hero, what-it-is summary, install / copy-paste quickstart presentation,
component family overview, foundations entry cards, patterns entry,
live mini-demo strip, principles section, and the home footer.

This is a design specification. It contains no product code and changes
no product code. Colour values are token names only; canonical values
live in `colour-light.md` and `colour-dark-cvd.md`. Icon references are
manifest keys only, taken from the delivered icon specifications.
Illustration is the delivered promo illustration system
(`promo-illustration.md`), inlined as SVG. No external fonts, images,
libraries, or CDNs appear anywhere in this design; the home page loads
same-origin files only.

Binding inputs read for this slice: `research-integration.md`
(showcase IA, honest demo-data charter, performance budgets, claim
gating, localisation, RTL, banned-copy and validator directives),
`design-integration.md` batches 1–6 and coordinator rulings R1–R5,
`colour-light.md`, `colour-dark-cvd.md`, `spacing-layout.md`,
`typography.md`, `radius-shadow-elevation.md`, `motion.md`,
`focus-forced-colors.md`, `icon-geometry-logo.md`,
`icon-manifest-contact-sheet.md`, `promo-illustration.md`,
`pattern-results-page.md` headings, and the current `README.md`
component inventory (32 components) as the factual baseline.

---

## 0. Non-negotiable law for this slice

1. **Claim-gated copy.** Every factual claim on the home page is either
   (a) generated at build time from the machine-readable manifest or
   registry, (b) gated on a named CI validator result, or (c) removed.
   No hand-typed counts, sizes, percentages, or superlatives.
2. **No social proof.** No download counts, star counts, fork counts,
   testimonials, logos of users, "trusted by" lines, or usage claims.
   None exist in evidence, so none are designed.
3. **No fake urgency or scarcity.** No countdown, no "limited", no
   stock or viewer numbers, no sale framing anywhere on the home page.
   The home page is documentation, not a campaign.
4. **Copy-a-file is the install story.** BazaarUI has no package
   install step in evidence. The quickstart never shows a package
   manager command, a CDN link, or a registry URL. It shows: copy one
   file, load it with a module script tag, use the tag.
5. **Zero emoji, custom icons only.** Every glyph on the page is a
   delivered manifest icon key rendered as inline SVG, or the logo
   mark from `icon-geometry-logo.md`. No emoji, no icon font, no
   unicode symbol standing in for an icon (no check marks, stars,
   arrows, or bullets typed as characters; list markers are CSS or
   icon keys).
6. **Token names only.** No hex literals, no primitive `--bz-p-*`
   tokens, no raw colour keywords in home-page styles. Semantic
   `--bz-*` tokens only, per the canonical-source ruling.
7. **Real components in the demo strip.** The mini-demos are the
   shipped custom elements, lazily mounted, fed labelled fictional
   data with exact arithmetic. No screenshots, no mock recreations,
   no dead controls.
8. **No dead links.** Every link on the home page resolves to a live
   hash route or a same-repo file. Planned-but-undelivered surfaces
   are never linked; they are omitted, not greyed out with a promise.
9. **One hero scene per page.** The home hero consumes the page's one
   promo hero scene (promo arbitration, `promo-illustration.md`
   section 2.4). Nothing else on the home page may render hero or
   slim promo art, a countdown, or a sale element.
10. **Fictional data is labelled.** Any demo product, price, seller,
    or order value carries the fictional-data disclosure defined in
    section 8.1, adjacent to the data, not in a footnote alone.

---

## 1. Page identity, route, and shell assumptions

### 1.1 Route and title

- Route: the home route of the hash-routed documentation shell
  (research integration, showcase IA). Written here as the root hash
  route; the exact route grammar is owned by the showcase shell seat.
  Legacy tag anchors alias to component detail routes and never land
  on home.
- Document title: `BazaarUI — Single-file Web Components for
  ecommerce marketplaces` (the current title, kept). In Bangla mode
  the title uses the localised string key `home.title`; the brand
  name `BazaarUI` is never translated or transliterated.
- Meta description: one sentence, same claim gate as hero copy
  (section 3.3). No keyword stuffing, no counts unless generated.

### 1.2 What the shell owns (assumed, not designed here)

The shell provides, and home must not duplicate: skip link, sticky
header with logo lockup and primary nav (Home, Components,
Foundations, Patterns), global toggles (theme system/light/dark,
language English/Bangla, numerals, RTL test mode, motion preview —
each at least 44px, persisted, URL-overridable), component search,
and scroll-padding for sticky chrome. Home content starts below the
shell header; home defines no second header, no second search, and
no local theme or language control.

Assumptions home relies on, to be confirmed by the shell seat:

- A1. Shell header height is published as `--bz-header-h` (compact
  `--bz-header-h-compact`) and scroll-padding tokens
  `--bz-scroll-pad-top` / `--bz-scroll-pad-bottom` are applied by
  the shell.
- A2. Route change moves focus to the home `h1` (programmatic focus,
  ring per `focus-forced-colors.md`) and announces the route title;
  initial page load does not autofocus anything.
- A3. The shell sets `lang` and `dir` on the document element from
  the language/RTL toggles, and applies the theme class or media
  query that resolves semantic tokens for light/dark.
- A4. Only the home route's components are imported on home load
  (dynamic import per component; shell plus index budget 60KB gzip,
  detail route 35KB — research integration). Home must therefore
  name its demo components explicitly (section 8) so the applier
  can lazy-mount exactly those and no others.

### 1.3 Page anatomy and DOM order

DOM order is reading order is visual order at every breakpoint. No
CSS reordering of sections.

1. Hero (section 3) — `h1`, claim-gated subhead, two calls to
   action, promo illustration.
2. What it is (section 4) — summary prose plus three fact rows.
3. Quickstart (section 5) — three steps, one code block, copy
   control, result note.
4. Component families (section 6) — family overview cards linking
   to the components index filtered by family.
5. Live mini-demo strip (section 8) — real components, fictional
   data disclosure, reset control.
   (Placed before foundations so the proof precedes the reference;
   numbering below keeps foundations as section 7 for entry-card
   grouping with patterns. DOM order is: 3, 4, 5, 6, 8, 7, 9, 10.
   Appliers follow DOM order, not section numbers.)
6. Foundations entry cards (section 7.1).
7. Patterns entry (section 7.2).
8. Principles (section 9) — four principle cards.
9. Home footer (section 10).

Each numbered block is a `section` element labelled by its heading
(`aria-labelledby`), except the hero, which is labelled by the `h1`.
Heading levels: one `h1` (hero), one `h2` per section, `h3` for card
titles inside a section. No skipped levels. Card titles that are
links keep the heading wrapping the link, never the reverse.

---

## 2. Layout system for home

### 2.1 Shell width and gutters

- Content column: `inline-size: min(100%, var(--bz-shell-max))`
  (1200px), centred, with page gutter `--bz-gutter` per
  `spacing-layout.md` section 3.3: 16px below 560, 20px at
  560–767, 24px at 768–1023, 32px at 1024–1439, 40px at 1440 and
  up, each combined with safe-area insets via `max()`.
- `spacing-layout.md` reserves `--bz-shell-wide` (1440px) for the
  showcase. Home deliberately uses `--bz-shell-max` for prose and
  card grids so line lengths stay readable; only the hero band
  background and the footer background are full-bleed. This is
  Conflicts item C2.
- Full-bleed bands (hero, principles, footer) break out with
  negative inline margin equal to the gutter token; inner content
  re-applies gutter padding inside the shell-max wrapper, per
  `spacing-layout.md` section 3.3.

### 2.2 Vertical rhythm

- Section block padding: `--bz-space-11` (48px) below 768,
  `--bz-space-12` (64px) at 768 and up. Hero uses
  `--bz-space-12` below 768 and `--bz-space-13` (80px) at 1024 and
  up (showcase/marketing band steps, `spacing-layout.md` section 1).
- Section heading to section content: `--bz-space-5` (12px) for the
  heading-to-intro gap, `--bz-space-8` (24px) intro-to-content.
- Section intro prose measure: max 65ch, `body` type role, colour
  `--bz-text`. Secondary prose `--bz-text-muted` is permitted only
  where it passes on the band surface in both themes (canonical
  contrast matrix); muted is never used for disclosure text
  (section 8.1) or footer legal text.
- Alternating band surfaces, in DOM order: hero `--bz-surface-muted`
  band on `--bz-bg` page; what-it-is on `--bz-bg`; quickstart on
  `--bz-bg` with inset code well; families on `--bz-bg`; demo strip
  on `--bz-surface` panel with hairline border; foundations and
  patterns on `--bz-bg`; principles on `--bz-primary-soft` band;
  footer on `--bz-surface-muted` band. Adjacent bands always differ
  by surface step or a hairline `--bz-border` divider — never by
  shadow alone, and never by a gradient. Gradients are banned on
  home entirely (no gradient text, no gradient band, no gradient
  button).

### 2.3 Card grids (shared geometry)

All entry cards (families, foundations, principles) share one card
construction so the page reads as one system:

- Surface `--bz-surface`, border hairline `--bz-border`, radius
  `--bz-radius-lg` (16px), elevation 0 at rest (list/entry cards
  are elevation 0 per `radius-shadow-elevation.md`); separation is
  border plus surface step, not shadow.
- Padding `--bz-space-6` (16px) below 768, `--bz-space-7` (20px) at
  768 and up. Internal stack gap `--bz-space-4` (8px); icon-to-title
  gap `--bz-space-5` (12px).
- Icon slot: 24px icon in a 44px square well, radius
  `--bz-radius-md` (12px), fill `--bz-primary-soft`, icon stroke
  `--bz-primary-text`. The well is decorative; the icon is
  `aria-hidden="true" focusable="false"` because the card title
  carries the meaning.
- Title `h3` type role, colour `--bz-text`. Body `body-sm`,
  colour `--bz-text-muted`, max 3 lines at desktop card width;
  copy is written to fit, never truncated with ellipsis (truncation
  would hide the claim gate). Bangla body may take 4 lines; grid
  rows equalise per row, cards never clip.
- Whole-card link construction: one link per card, the link is the
  title text, extended to the card box with a stretched-link
  pseudo-element. Exactly one tab stop per card. No nested
  interactive elements inside a card. A trailing `arrow-right` icon
  (16px, `--bz-primary-text`, flips in RTL) sits at the card's
  inline-end bottom corner as a visual affordance only,
  `aria-hidden`.
- States: hover (fine pointers only) border becomes
  `--bz-border-strong` and the arrow translates 2px toward
  inline-end over `--bz-duration-1` with `--bz-ease-standard`;
  no lift, no shadow growth, no scale. Active: surface becomes
  `--bz-surface-muted`. Focus-visible: double ring per
  `focus-forced-colors.md` (2px inner `--bz-focus-inner`, 3px outer
  `--bz-focus-ring`, 5px footprint), drawn outside the card border
  with clearance so neighbouring cards never clip it — grid gap is
  at least `--bz-space-5` (12px) everywhere for this reason.
  Visited: no colour change (documentation entry cards are not
  prose links; visited styling would imply a read-state the page
  does not track).
- Grid columns: 1 column below 560; 2 columns at 560–1023;
  3 columns at 1024 and up for families (6 cards, 2 rows) and
  foundations (8 cards: 3+3+2, last row left-aligned, never
  stretched); principles 2 columns at 560–1023, 4 columns at 1024
  and up. Grid gap `--bz-space-5` (12px) below 768,
  `--bz-space-8` (24px) at 768 and up.
- Minimum card block size: none fixed; content defines height.
  Touch target is the whole card, always at least 44px in both
  dimensions by construction.

---

## 3. Hero

### 3.1 Anatomy

Two zones: text zone and illustration zone.

- Below 768: single column. Order: eyebrow, `h1`, subhead, CTA row,
  illustration. Illustration panel inline size 100% of content
  column, max 480px, centred.
- 768–1023: single column, text measure max 720px
  (`--bz-shell-reading`), illustration max 560px, centred.
- 1024 and up: two columns, text 7fr / illustration 5fr, column gap
  `--bz-space-10` (40px), zones vertically centred. Text zone max
  measure 65ch. Illustration panel aspect ratio 480/320 (3:2),
  inline size 100% of its column (about 460px at shell-max).
- Hero band: full-bleed `--bz-surface-muted`, bottom hairline
  `--bz-border`. No arch-shaped band edge, no wave divider, no
  decorative blob: the arch lives inside the illustration only.

### 3.2 Illustration (promo system, claim-free use)

- Scene key: `promo-seller-shop` (market stall, viewBox
  `0 0 480 320`), exact body from `promo-illustration.md`
  section 4.4, inlined as SVG in the home markup. Not an `img`,
  not a background, not a data URI, not an external file.
- Why this scene: it is the only hero scene whose subject is the
  marketplace itself rather than an offer. `promo-flash-sale` and
  `promo-voucher-collect` imply a discount or entitlement and are
  banned here by claim gating (promo section 2.3); `promo-new-arrival`
  implies a catalogue claim. `promo-seller-shop` carries zero sale
  elements, so the home page sale-colour budget stays at zero.
- The scene is decorative beside the `h1`: `aria-hidden="true"
  focusable="false"`, no `title`, no `desc`, no role. It contains
  no text, no people, no price, no tag with a value, per promo law.
- Panel construction: radius `--bz-radius-xl` (20px), border
  hairline `--bz-border`, fill from the scene's own stage token
  (`--bz-primary-soft` via the promo class definitions). The SVG
  scales with `inline-size: 100%; block-size: auto`. Below a 320px
  panel width the hero variant is not used (promo section 3.1): at
  viewports where the content column is under 320px (viewport under
  about 352px with gutters), the illustration is omitted entirely
  and the hero is text plus CTAs. No slim variant substitution —
  slim art beside a headline would read as a banner ad.
- No animation in the scene: no floating, no parallax, no draw-on,
  no hover reaction. It is a still illustration in every motion
  mode, which also satisfies reduced-motion by construction.
- Dark mode: scene recolours through its semantic token classes
  only; no path changes, no separate dark asset. Forced-colors:
  section 11.3.
- Arbitration: this scene is the page's one hero scene. The demo
  strip (section 8) must not mount `bz-promo-banner` in hero or
  slim variant, and no trust-spot illustration appears on home
  (trust spots require an adjacent structured claim; home makes
  none).

### 3.3 Copy and its claim gate

Eyebrow (`label-sm` role, Latin uppercase permitted, tracking per
typography section 6; Bangla eyebrow has no uppercase transform and
tracking 0):

- English source: `Ecommerce marketplace components`
- Gate: descriptive category, always true while the library exists.

H1 (`display-sm` 28px below 768, `display` 32px at 768 and up,
weight 700, colour `--bz-text`; Bangla line-height per typography
section 4):

- English source: `Single-file Web Components for ecommerce
  marketplaces`
- Gate: true by construction (one file per component, custom
  elements). The brand name is in the shell header and document
  title; the `h1` states what it is, not the name alone. This
  replaces the current name-only hero heading.

Subhead (`body` role at 768 and up may step to `title` size 16px
weight 400 — applier uses the `body` role scaled by the type-scale
token, never a hand size; max 65ch, colour `--bz-text`):

- English source, three sentences maximum, each sentence gated:
  1. `Copy one file, drop one tag, ship.` — gated on the quickstart
     in section 5 being literally sufficient (validator: standalone
     single-file fixture passes for the quickstart component).
  2. `Every component is one self-contained JavaScript file with no
     dependencies and no build step.` — gated on the validator's
     zero-import check across all component files.
  3. `It works in a plain HTML page and inside any framework that
     renders HTML.` — gated on standard custom-elements behaviour;
     no framework is named unless that framework has a CI fixture.
     Naming React, Vue, Laravel, or Rails (as the current README
     does) requires a passing fixture per named framework, else the
     generic sentence stands. Conflicts item C5.
- Banned in hero copy, validator-enforced banned-copy tiers:
  superlatives without a measured comparator (`best`, `fastest`,
  `lightweight` without a generated byte size beside it), urgency
  words, `free` without the licence context (the licence is MIT;
  say `MIT licensed` in the footer, not `free` in the hero),
  `production-ready`, `battle-tested`, `awesome`, and any numeral
  that is not generated. The component count may appear in the
  subhead only as a generated value from the manifest (for example
  rendered from the same data that builds section 6); if generation
  is unavailable, the count is omitted, never typed.

### 3.4 Calls to action

Two CTAs, DOM order primary then secondary, visual order follows DOM
in both directions (RTL mirrors by logical layout, no manual swap):

- Primary: link styled as the primary button variant (`buttons.md`:
  fill `--bz-primary`, text `--bz-on-primary`, min block size 52px
  at this placement, inline padding `--bz-space-8`, radius
  `--bz-radius-md`), label `Browse components`, target the
  components index route. Leading icon: `categories` 20px,
  `aria-hidden`. One primary CTA on the whole home page; no other
  element uses the primary fill except the demo strip's own
  component internals.
- Secondary: link styled as secondary button variant (surface
  `--bz-surface`, border `--bz-border-strong`, text
  `--bz-primary-text`, same 52px block size), label `Read the
  quickstart`, target the in-page quickstart section anchor. The
  anchor scroll respects reduced motion (instant jump under reduce;
  smooth only when motion is allowed and the shell motion toggle
  permits — the unconditional smooth-scroll defect from Phase 1
  must not recur).
- Below 560 the CTAs stack full-width, gap `--bz-space-5` (12px),
  primary first. At 560 and up they sit in a row, gap
  `--bz-space-5`, each shrink-wrapped with min inline size 160px.
- States per `buttons.md`: hover primary fill `--bz-primary-hover`;
  active no scale; focus-visible double ring with 5px clearance
  (CTA row gap and hero padding guarantee clearance); no disabled
  state exists for these links (they always resolve).
- No third CTA. In particular no `Star on GitHub`, no `Download`,
  no `Get started` pointing off-page. The repository link lives in
  the footer (section 10) as a plain link.

### 3.5 Hero acceptance specifics

Covered by checks H1–H8 in section 13.

---

## 4. What it is (summary)

### 4.1 Anatomy

- `h2`: `What BazaarUI is`.
- Intro paragraph, max 65ch, `body` role: what the library is, who
  it is for, and its boundary. English source (each clause gated as
  in 3.3): `BazaarUI is a component library for building ecommerce
  marketplace interfaces: product cards, cart drawers, checkout
  forms, order tracking, and the surfaces around them. Each
  component is a standard Web Component in a single file, themed
  through CSS custom properties, with prices in taka by default.`
  The taka-default clause is gated on the price components'
  documented default currency; if the default changes, the clause
  is regenerated or removed.
- Boundary sentence, required, same paragraph or the next: what it
  is not. English source: `It is not a framework, a storefront
  theme, or a hosted service; there is no account, no package to
  install, and nothing phones home.` The `nothing phones home`
  clause is gated on the validator's network-API ban in components
  and showcase; if that ban is not yet enforced in CI at apply
  time, the clause is cut, not softened. Conflicts item C6.
- Three fact rows under the intro. Each row: icon well (as 2.3),
  fact title (`title` role, weight 600), one-line fact body
  (`body-sm`). Rows stack below 768 with hairline dividers
  (`--bz-border`) between; at 768 and up they form three columns,
  gap `--bz-space-8`, no dividers, no card boxes (facts are prose,
  not entry cards; boxing them would compete with section 6).
  Facts, each with its gate:
  1. Icon `copy`. Title `One file per component`. Body: `The file
     defines the element, its styles, and its icons. Copy the file
     and the component is yours to read, audit, and adapt.` Gate:
     single-file validator plus icon embedding check.
  2. Icon `sliders`. Title `Themed by tokens`. Body: `One set of
     CSS custom properties re-themes every component, including
     dark mode.` Gate: token alias pattern (seat 85) applied to all
     components; until then the body reads `Components read the
     same CSS custom properties, so one theme block restyles the
     library.` Conflicts item C6.
  3. Icon `check-disc`. Title `Honest by construction`. Body:
     `Prices, discounts, stock, and deadlines render only from
     structured data the host supplies. The library invents no
     numbers.` Gate: claim-gating specs across price, stock, and
     countdown components. This fact is the home page's honesty
     statement; it must not be cut for space.
- No statistics band. The three facts carry no numerals. If a
  generated component count is shown anywhere, it appears once, in
  section 6's intro, generated — not repeated as a hero stat.

### 4.2 States

Static section. The only interactive elements are none. Text
selection is normal. No reveal-on-scroll animation (content is
present at first paint; scroll-triggered hiding is banned on home).

---

## 5. Quickstart (install / copy-paste presentation)

### 5.1 Anatomy

- `h2`: `Quickstart`.
- Intro, one sentence: `There is nothing to install. Pick a
  component, copy its file into your project, and use its tag.`
- Three steps as an ordered list. Each step: step number in a 28px
  circle (fill `--bz-primary-soft`, numeral `--bz-primary-text`,
  `label` role; numerals follow the numerals toggle — Bengali
  digits in Bangla prose mode per typography section 2), step title
  (`title` role), step body (`body-sm`, max 65ch). Steps stack
  below 1024; at 1024 and up they sit in three columns above the
  code block, gap `--bz-space-8`.
  1. `Copy the file` — `Take the component file from the repository,
     for example the product card file, and put it in your project.
     It has no dependencies to bring with it.`
  2. `Load it` — `Add one module script tag pointing at the file.
     The component registers itself; loading the same file twice is
     harmless.` Gate: duplicate-registration guard in every
     component (validator).
  3. `Use the tag` — `Write the custom element in your HTML, pass
     data as attributes, and listen for its events. The platform is
     the API.`
- One code block (5.2) showing exactly the three steps for one
  component. One component only; a second snippet would invite
  copy-paste drift. The chosen component is the product card (the
  library's most recognisable surface), and the snippet is the
  manifest's canonical example for that component, generated, not
  hand-typed (5.3).
- Under the code block, a result note with icon `info-circle` 20px:
  `That is the whole integration. Load as many or as few components
  as the page needs.` Plus a link `See every component` to the
  components index. The note is prose, not an alert box: no tinted
  panel, no left border bar (alert anatomy is reserved for real
  alerts per the error-summary/alert spec).

### 5.2 Code block presentation

- Container: surface `--bz-surface-inset` well, border hairline
  `--bz-border`, radius `--bz-radius-lg`, elevation 0. Header row
  (block size 48px, bottom hairline): file label at inline-start
  (`body-sm`, weight 600, `--bz-text`, mono for the filename
  portion per typography mono rules — filenames are code), copy
  button at inline-end (5.4). Code region padding `--bz-space-6`
  (16px), `--bz-space-7` (20px) at 768 and up.
- Code text: `--bz-font-mono` stack, size `body-sm` scaled by the
  mono 0.875em rule, line-height 1.6, colour `--bz-text`. Syntax
  colouring, if applied, uses semantic tokens only: tags
  `--bz-primary-text`, attribute names `--bz-text`, attribute values
  `--bz-success-text`, punctuation `--bz-text-muted`, comments
  `--bz-text-muted`. Every syntax colour must pass 4.5:1 on
  `--bz-surface-inset` in both themes from the canonical matrix;
  any role that fails renders as plain `--bz-text`. Syntax colour
  is enhancement only: the snippet is fully legible with colour
  removed (forced-colors, section 11.3), and no meaning is carried
  by colour alone.
- Overflow: the code region scrolls horizontally inside its well;
  the page never scrolls horizontally because of code. The region
  is focusable (`tabindex="0"`) with an accessible name
  (`Quickstart code example`) so keyboard users can scroll it, and
  shows the double focus ring inset variant when focused. Line
  wrapping is off (wrapped code misleads copy-paste); long lines
  scroll. A right-edge fade is banned (it hides code); instead the
  scrollbar remains visible where the platform shows one.
- Direction: code is always LTR (`dir="ltr"` on the code region)
  in every page direction, with bidi isolation from surrounding
  Bangla/RTL prose. The header row follows page direction; the
  filename inside it is bidi-isolated.
- The snippet content rules (what the generated example must and
  must not contain):
  - Module script tag with a same-repo relative path, then the
    element with attributes, then one event listener example. The
    event name is the manifest's real event for that component;
    payload access shown generically, with no invented detail keys.
  - Attribute values are the labelled fictional demo values from
    section 8.2, identical to the live demo below, so the code the
    reader copies is the code that produced the demo they see.
  - No emoji in any attribute value (the current README category
    example uses emoji icon values; that pattern is banned —
    icon-typed attributes take manifest keys only).
  - No external URL, no CDN, no package name, no version pin that
    implies a registry. The path is a file path, because the file
    is the product.
  - Money attributes follow the redesigned API (integer poisha,
    reference-kind gating). The snippet must never show a discount
    percent attribute or an unlabelled reference price. If the
    manifest example cannot yet express this, the snippet shows a
    price with no reference price at all.
  - Max 24 lines at the code measure; if the canonical example is
    longer, the example is shortened in the manifest, not scrolled
    past on home.

### 5.3 Generation and drift control

The snippet is generated from the manifest example at build time
and validated by the snippet checks in research integration
(snippets parse, attributes and icon keys valid, demo arithmetic
exact). A hand-edited home snippet is a build failure. If generation
is unavailable at apply time, the fallback is a static snippet that
the validator parses against the manifest on every CI run; drift
fails CI. Either way, home never ships an example the validator has
not parsed.

### 5.4 Copy button

- Ghost button variant, min block size 44px, inline padding
  `--bz-space-5`, icon `copy` 20px plus visible label `Copy`.
  Visible label is required; icon-only copy is banned here because
  the action's result must be nameable by voice control.
- On activation: copies the exact snippet text (plain text, LF line
  endings, no trailing spaces). Success state: icon swaps to
  `check`, label swaps to `Copied`, for 2000ms, then reverts.
  The swap is announced via a polite live region (`Code copied`)
  that is visually hidden; the button's accessible name does not
  change during the success window (name stability for voice
  control), the live region carries the confirmation.
- Failure state (clipboard permission denied or API unavailable):
  no fake success. The code region text is selected
  programmatically, focus moves to the code region, and the live
  region announces `Copy failed. The code is selected; copy it
  manually.` Label never reads `Copied` unless the clipboard write
  resolved.
- The button never copies anything beyond the visible snippet: no
  appended attribution, no tracking comment, no licence header
  injection.

---

## 6. Component family overview

### 6.1 Taxonomy shown on home

Six families, covering exactly the 32 shipped components. Counts are
generated from the manifest per family; the numbers below are the
expected values at design time and are acceptance-checked against
the manifest, never typed into the page.

| Family | Expected count | Members (tags) |
| --- | --- | --- |
| Navigation and layout | 5 | market-header, category-rail, breadcrumb-trail, mobile-bottom-nav, market-footer |
| Discovery | 6 | search-bar, filter-panel, sort-select, pagination-bar, flash-sale-countdown, promo-banner |
| Product | 9 | product-card, price-tag, rating-stars, image-gallery, variant-picker, quantity-stepper, seller-card, review-card, qa-item |
| Cart | 4 | cart-line-item, cart-drawer, coupon-box, price-summary |
| Checkout | 4 | delivery-options, address-form, payment-picker, otp-input |
| Feedback and state | 4 | toast-stack, skeleton-card, empty-state, order-timeline |

Research integration splits Cart and Checkout (adopted above) and
adds Forms and Verification and Trust groups. Home does not show
those two groups: with the shipped 32, Forms would duplicate
Checkout members and Trust would be empty, and an empty or
duplicated family card is a false claim about the catalogue.
Conflicts item C3 records the side taken for seat 85 / audit 97.

### 6.2 Anatomy

- `h2`: `Components`.
- Intro: one sentence with the generated total, for example
  `32 components in six families. Every one is a live, interactive
  demo in this showcase.` The total and the family count are both
  generated; the `live, interactive demo` clause is gated on every
  component detail route mounting its component (browser-check
  matrix). If any component lacks a live demo, the clause is cut.
- Six family cards (shared geometry, 2.3), each with: icon,
  family title (`h3`), one-line scope body, and a meta line
  (`caption` role, `--bz-text-muted`) reading the generated count
  plus up to three example tag names in mono, for example
  `9 components — bz-product-card, bz-price-tag, bz-rating-stars`.
  Tag names are identifiers: Latin, LTR-isolated, never translated,
  numerals in tag names none. The meta line is text, not links
  (one link per card rule).
- Family icons (delivered keys only): Navigation and layout
  `menu`; Discovery `search`; Product `tag`; Cart `cart`;
  Checkout `shield-check`; Feedback and state `bell`. All
  `aria-hidden` in their wells.
- Card target: components index route filtered to that family
  (filter state in the URL per showcase IA). The link's accessible
  name is the family title plus count, for example `Product, 9
  components`, so the destination is clear out of context.
- Family scope lines (English source, one line each, no claims
  beyond membership):
  - Navigation and layout: `Header, category rail, breadcrumbs,
    bottom navigation, and footer.`
  - Discovery: `Search, filters, sorting, pagination, countdown,
    and campaign banners.`
  - Product: `Cards, prices, ratings, gallery, variants, seller,
    reviews, and questions.`
  - Cart: `Line items, drawer, coupons, and price summary.`
  - Checkout: `Delivery options, address, payment, and one-time
    codes.`
  - Feedback and state: `Toasts, loading skeletons, empty states,
    and order timeline.`
- Under the grid, one text link: `Browse all components` to the
  unfiltered index, with trailing `arrow-right` icon. This is the
  section's only non-card link.

### 6.3 States

Card states per 2.3. No family is ever shown disabled, greyed, or
marked `coming soon`. If a family count generates as zero, the card
is omitted and the intro family count regenerates; a zero-count
card is a build failure (acceptance check F3).

---

## 7. Foundations and patterns entry

### 7.1 Foundations entry cards

- `h2`: `Foundations`.
- Intro: `The shared system under every component: colour, type,
  spacing, icons, motion, and the honesty rules.` No counts of
  tokens or icons unless generated from the token table and icon
  manifest respectively.
- Eight entry cards (shared geometry, 2.3), each linking to its
  foundations route or sub-anchor per showcase IA (tokens, icons
  contact sheet from manifest, typography, colour, motion,
  accessibility, localisation, honesty):
  1. Icon `sliders`. `Design tokens` — `Semantic CSS custom
     properties every component reads. One theme block restyles
     the library.`
  2. Icon `eye`. `Colour` — `Light and dark palettes with computed
     contrast for every text pair.` Gate: canonical contrast
     matrix; `every text pair` means every declared pair in the
     matrix, and the card body must not imply pairs outside it.
  3. Icon `list`. `Typography` — `System font stacks with Bangla
     faces, tabular numerals, and a fixed type scale.` Gate: no
     webfont is loaded; `system` is the claim and it is checkable
     in the network log.
  4. Icon `grid-view`. `Spacing and layout` — `A 4px spacing scale,
     container thresholds, and shell widths.` The `4px` numeral is
     a design constant from `spacing-layout.md`, permitted as a
     typed numeral because it is the spec, not a measurement; if
     the base changes, the card changes with the spec.
  5. Icon `categories`. `Icons` — `A custom-drawn icon set, one
     geometry, delivered as inline SVG.` No icon count unless
     generated from the manifest. The contact sheet route renders
     from the manifest, per research integration.
  6. Icon `refresh`. `Motion` — `Short, tokenised transitions that
     collapse under reduced motion.` Gate: motion token set and
     dual-trigger reset block applied.
  7. Icon `user`. `Accessibility` — `Focus rings, forced-colors
     behaviour, keyboard patterns, and touch targets.` No
     conformance-level claim (no `WCAG AA compliant` badge) unless
     an audit artefact exists and is linked; describing the
     mechanisms is permitted, certifying the outcome is not.
  8. Icon `shield-check`. `Honesty and localisation` — `Claim
     gating, fictional demo data, Bangla strings, and RTL rules.`
     This card is required; honesty is a foundation, not a
     footnote.
- Localisation is folded into card 8 rather than a ninth card, to
  keep the grid 3+3+2 and because the honesty/localisation specs
  share the string-catalog machinery. Conflicts item C4.

### 7.2 Patterns entry

- `h2`: `Patterns`.
- Intro: `Composed recipes that wire components together the way a
  marketplace page does.`
- Exactly one pattern card is designed, because exactly one pattern
  specification is delivered: Search / results page
  (`pattern-results-page.md`). Card (shared geometry, full-width
  variant: spans all grid columns, body max 65ch): icon `filter`,
  title `Search and results page`, body `Header and search entry,
  category rail, filter sidebar or sheet, toolbar, applied chips,
  honest result counts, sponsored labelling, and zero-results
  recovery — composed from the discovery and product components.`
  Target: the patterns route for this recipe. If the patterns
  route is not yet live at apply time, the whole Patterns section
  is omitted from home until it is; a card linking nowhere, or a
  `coming soon` card, is banned.
- No other pattern is named on home. Checkout flow, product detail,
  and cart patterns may be excellent future recipes; until their
  specs are delivered they do not appear, even as text. Naming
  undelivered patterns would be a catalogue claim with no
  catalogue behind it.

---

## 8. Live mini-demo strip

### 8.1 Disclosure (required, adjacent)

- `h2`: `Try it live`.
- Disclosure line directly under the heading, `body-sm`, colour
  `--bz-text` (full text colour, never muted — disclosure minimum
  from typography), icon `info-circle` 20px at inline-start:
  `Demo data is fictional. Products, prices, and sellers below are
  invented for demonstration; the components and their arithmetic
  are real.` This line is present in every language mode (string
  key `home.demo.disclosure`, native-reviewed Bangla), is never
  dismissible, and is repeated in short form (`Fictional demo
  data`) as the demo panel's caption for screenshot contexts.
- Simulated flows are labelled at the flow, not only here: any
  demo control that simulates a host action carries the word
  `demo` in its visible label or adjacent caption (8.3).

### 8.2 Demo selection and data

Four demo cells in one panel. Panel: surface `--bz-surface`,
hairline `--bz-border`, radius `--bz-radius-xl`, padding
`--bz-space-6` below 768 and `--bz-space-8` at 768 and up. Cells:
1 column below 560, 2 columns at 560–1023, 4 columns at 1024 and
up, gap `--bz-space-8`. Each cell: caption (`label` role) naming
the component in mono tag form plus a plain name, the live
component, and a one-line `what to try` hint (`caption`,
`--bz-text-muted`).

The four demos, chosen to prove product, price honesty, quantity
arithmetic, and feedback without touching campaign surfaces:

1. `bz-product-card` — Product card. Fictional data: name
   `Wireless earbuds (demo)`, seller `Demo seller`, price 124900
   poisha (taka 1,249), no reference price (therefore no percent,
   no save claim, no struck price), stock state in-stock with no
   exact count claimed, product art by delivered `prod-` key with
   visible illustration disclosure per product-art spec, wishlist
   toggle functional, add-to-cart button functional (feeds demo 4).
   No rating is shown: a rating without a verified denominator
   would violate the rating spec, and inventing a review count
   for a hero demo is exactly the fake-proof pattern this page
   bans. Hint: `Try the wishlist toggle and add to cart.`
2. `bz-price-tag` with `bz-rating-stars` display — Price and
   rating, shown as two stacked specimens in one cell. Price tag:
   same fictional price, reference price 199900 poisha with
   reference-kind `lowest-30d`, so the percent chip is permitted:
   floor of (1999 − 1249) / 1999 = 37 percent, computed by the
   component, and the cell caption states the basis in words:
   `Percent is computed from the labelled reference price.` Rating
   stars: display-only specimen at a value the caption owns as a
   specimen, with no review count and no verified claim; if the
   rating component cannot render without a denominator, this
   specimen is replaced by `bz-stock-status` in-stock specimen.
   Conflicts item C7. Hint: `The percent appears only with a
   labelled reference price.`
3. `bz-quantity-stepper` plus `bz-price-summary` — Quantity and
   totals. Unit price taka 1,249, quantity starts at 2, bounds 1
   to 5 with binding-limit reason shown at the bounds. Summary
   rows: subtotal taka 2,498 at quantity 2, delivery taka 60
   (labelled demo delivery charge), total taka 2,558. Changing
   quantity recomputes subtotal and total exactly (integer poisha
   throughout: 249800 + 6000 = 255800). No discount row, no free
   delivery claim, no tax hedge: tax state shown as included only
   if the summary component's tax-state attribute is set in the
   demo data, and the caption says so. Hint: `Change the quantity;
   the total recomputes exactly.`
4. Toast feedback — a plain button `Show demo toast` (secondary
   variant, 48px) that pushes a toast through `bz-toast-stack`
   reading `Added to cart (demo)`, and also receives the real
   add-to-cart event from demo 1. The toast is transient echo only,
   per the toast spec; it carries no money or order claim. Hint:
   `Add to cart in the first demo, or use this button.`

Demo data charter compliance: all values fictional and labelled,
arithmetic exact to the poisha, no deadline (no countdown demo on
home — a countdown needs a real deadline and home has none), no
exact stock count, no phone/order/tracking identifiers, no
real-looking seller identity (`Demo seller`, not a plausible shop
name). Prices use lakh grouping and manual taka prefix per the
money grammar; at these magnitudes grouping is `1,249` form.

### 8.3 Interaction, wiring, and reset

- Demos are wired the way a consumer wires them: document-level
  event listeners, host state in the showcase script, no reaching
  into shadow DOM. The wiring code is the same shape the
  quickstart snippet teaches.
- Add-to-cart from demo 1 increments a demo cart count shown in
  the strip's toolbar (8.4) starting at 0 — never seeded with a
  fake count (the Phase 1 seeded badge defect must not recur) —
  and pushes the demo toast. Quantity changes in demo 3 update
  only demo 3's summary; demos do not share a fake cart total
  across cells, because cross-cell totals would imply a checkout
  the strip is not.
- Reset control in the strip toolbar: `Reset demos` ghost button,
  44px, icon `refresh`. Reset restores quantity 2, cart count 0,
  wishlist off, and dismisses toasts. Reset is instant, no
  confirmation, and announced politely (`Demos reset`).
- Loading state: demo cells reserve their final block size before
  components mount (skeleton blocks `--bz-surface-inset`,
  `aria-hidden`, one `Loading demos` status for assistive tech).
  No layout shift when components upgrade; cell min block sizes
  are set from the components' documented geometry. If a component
  fails to load, its cell shows the empty-state error kind with a
  retry that re-imports; the rest of the strip keeps working. A
  silently blank cell is a failure.
- Performance: only the demo components' files are imported for
  home (product-card, price-tag, rating-stars or stock-status,
  quantity-stepper, price-summary, toast-stack, plus their icon
  subsets embedded per single-file law). Import happens when the
  strip approaches the viewport or on first interaction intent,
  whichever the shell's lazy-mount pattern provides; hero and
  quickstart render without waiting for demo code.

### 8.4 Strip toolbar

Row above the cells, inside the panel: at inline-start the short
disclosure caption (`Fictional demo data`, `caption` role,
`--bz-text`); at inline-end the demo cart count (`Demo cart: 0`,
`label` role, numeral tabular, bidi-isolated) and the reset
button. Below 560 the toolbar wraps to two rows, disclosure first.
The cart count is text, not a badge on an icon, so its meaning
survives forced-colors and screen readers without a name template.

---

## 9. Principles

### 9.1 Anatomy

- Full-bleed band, surface `--bz-primary-soft`, hairline dividers
  top and bottom (`--bz-border`). Text on this band uses
  `--bz-text` and `--bz-primary-text` only, both verified on
  primary-soft in the canonical matrix, light and dark.
- `h2`: `Principles`. Intro one sentence: `Four rules every
  component is built and checked against.`
- Four principle cards (shared geometry 2.3, but non-interactive:
  no link, no stretched-link, no hover state, no arrow icon —
  principles are statements, not destinations; making them look
  clickable would be a false affordance). Card surface
  `--bz-surface` on the tinted band for separation.
  1. Icon `copy`. `Single file` — `One component, one JavaScript
     file: element, styles, and icons together. If you only need
     the product card, you ship only the product card.` Gate:
     single-file validator, standalone fixture per component.
  2. Icon `box`. `Zero dependencies` — `Components import nothing.
     No framework, no bundler, no build step, and nothing to break
     when a transitive dependency changes.` Gate: zero-import
     check; `no build step` gated on the showcase and components
     running from plain files.
  3. Icon `categories`. `Zero emoji, custom icons` — `Every icon
     is drawn for this library on one geometry and shipped as
     inline SVG. No emoji, no icon font, no stock glyphs.` Gate:
     rendered emoji scan across light and shadow DOM, icon
     manifest drift check. This principle is stated on home only
     when both gates are green in CI for the deployed build;
     until then the card reads `Custom icons` with the emoji
     sentence cut. The deployed page must never claim a state the
     deployed build has not proven. Conflicts item C6.
  4. Icon `shield-check`. `No invented numbers` — `Discounts need
     a labelled reference price, stock needs an exact count,
     deadlines need a real end time. Missing data renders as
     missing, never as a plausible default.` Gate: claim-gating
     component specs plus banned-copy validator.
- No fifth principle. Accessibility, Bangla, and dark mode are
  foundations (section 7) with their own cards; duplicating them
  as principles would dilute the four rules that differentiate
  this library.

---

## 10. Home footer

The home footer is showcase chrome, not the `bz-market-footer`
component. The component is a marketplace footer for consumers'
storefronts (assurance strip, payment marks, seller links); using
it as the documentation footer would imply payment and assurance
claims the library does not make. Conflicts item C8. The home
footer is plain showcase markup styled with the same tokens.

### 10.1 Anatomy

- Full-bleed band, surface `--bz-surface-muted`, top hairline
  `--bz-border`. Inner shell-max wrapper, gutter padding.
  Block padding `--bz-space-10` (40px) top, `--bz-space-8` (24px)
  bottom, plus safe-area bottom inset.
- Row 1 (identity and nav): logo lockup (mark plus wordmark per
  `icon-geometry-logo.md`, mark 32px, wordmark as SVG or `title`
  role text — never an image file), one-line descriptor
  (`body-sm`, `--bz-text-muted`): `Single-file Web Components for
  ecommerce marketplaces.` Nav columns beside or below:
  - `Explore`: Components, Foundations, Patterns (hash routes;
    Patterns omitted if its route is not live, per 7.2).
  - `Foundations`: Design tokens, Icons, Accessibility, Honesty
    and localisation (sub-anchors).
  - `Project`: Repository (external, icon `external` 16px,
    accessible name includes `opens the GitHub repository` — the
    link text is `GitHub repository`, never `GitHub` alone with a
    star plea), Licence (same-repo licence file route or file),
    README (same-repo file).
  Columns: stacked below 560, 2 columns at 560–1023 (identity full
  width above), identity plus 3 columns at 1024 and up. Column
  headings `label` role, `--bz-text`; links `body-sm`,
  `--bz-text-muted` at rest, `--bz-primary-text` on hover with
  underline offset 3px; every link min block size 44px via padding
  (footer links are touch targets, not 20px text rows). Link list
  gap `--bz-space-2` (4px) between 44px rows.
- Row 2 (legal and honesty line), separated by hairline: at
  inline-start, `MIT licensed. Demo data on this page is
  fictional.` (`caption` role, `--bz-text`, full colour — legal
  and disclosure text is never muted). At inline-end, a
  `Back to top` link with icon `arrow-up` 16px, 44px target,
  respecting reduced motion for its scroll. No copyright year is
  typed: the licence file carries the copyright line, and a typed
  year would go stale or imply a maintenance claim. No version
  number unless generated from the deployed build marker; if the
  build marker (commit SHA meta, per research integration) is
  surfaced, it appears here in mono `caption` as `Build` plus the
  short SHA, generated, never typed.
- Banned in the footer: social links with follower counts, `Made
  with` lines containing emoji or heart glyphs, newsletter signup
  (the newsletter component is a consumer surface; the showcase
  collects no email — privacy directive: no analytics, storage
  limited to disclosed preference keys), language or theme toggles
  (shell owns them), and any assurance/payment/trust claim.

### 10.2 States

Link hover, active, and focus-visible as 2.3 card links but with
underline on hover (prose-link behaviour) and the double focus
ring. External link opens in the same tab (documentation
convention; no `target` surprise), and its accessible name states
the destination.

---

## 11. Dark, forced-colors, reduced motion

### 11.1 Dark mode

- Home defines no dark-specific layout. Every surface, text, border,
  and icon colour resolves through semantic tokens, so the shell's
  theme toggle (system/light/dark) and the standalone dark
  precedence from `colour-dark-cvd.md` recolour the whole page,
  including the hero scene (token classes) and code syntax roles.
- Elevation in dark follows the lightness ladder (inset to overlay);
  home cards stay elevation 0 with hairline borders in both themes,
  so no shadow token appears in home styles at all.
- Images: none, so no dark image variants. The logo lockup uses
  the monochrome or two-tone token-bound form from
  `icon-geometry-logo.md`; two-tone fills bind to canonical tokens,
  never placeholder literals.
- Acceptance runs the full home in dark at mobile and desktop
  widths (section 13); a band that is distinguishable in light but
  merges in dark is a failure (adjacent-band rule, 2.2, both
  themes).

### 11.2 Reduced motion

- Home has almost no motion by design: card arrow nudge (2.3),
  button state colour changes, anchor scrolling, toast entry
  (component-owned), skeleton shimmer (component-owned). Under
  `prefers-reduced-motion: reduce` or the shell motion toggle set
  to Reduce: arrow nudge removed (arrow still present), anchor
  scroll instant, colour transitions duration `--bz-duration-0`,
  and component motion follows the motion spec's reduced behaviour
  with end-state parity. No content is hidden behind an animation
  end state in any mode.
- The hero illustration never animates in any mode (3.2), so there
  is no motion-on hero state to parity-check.
- Smooth scrolling is opt-in by motion allowance, never
  unconditional (Phase 1 defect closure).

### 11.3 Forced-colors

Per `focus-forced-colors.md` closed system-colour vocabulary:

- Bands and cards: backgrounds become `Canvas`, text `CanvasText`,
  borders `CanvasText` hairlines remain visible so card and panel
  boundaries survive. The principles band loses its tint; its
  hairline dividers and card borders carry the structure.
- Links: `LinkText`, underlined in forced-colors even where the
  resting design omits underline (family/foundation card titles
  gain underline; the stretched-link area is unchanged).
- Primary CTA: `ButtonFace` fill, `ButtonText` label, visible
  border; secondary CTA likewise with `ButtonText` border. The two
  CTAs remain distinguishable by label and position, not colour.
- Icons: `currentColor` strokes resolve to the surrounding text
  colour; icon wells lose their tint fill and gain a hairline
  border so the well shape remains. No `forced-color-adjust: none`
  anywhere on home (closed swatch allowlist does not include home
  surfaces).
- Hero illustration: scene fills map to system colours through the
  promo spec's forced-colors behaviour; the panel border remains,
  the scene stays decorative. If the scene becomes illegible noise
  in forced-colors, the applier hides the scene in forced-colors
  and keeps the bordered panel out entirely (text hero) — hiding
  decorative art is always permitted, showing broken art is not.
  Seat 97 ratifies which behaviour ships (Conflicts C9).
- Code block: `Canvas` well, `CanvasText` code, syntax colours
  collapse to `CanvasText` (colour never carried meaning, 5.2),
  border visible, copy button `ButtonFace`/`ButtonText`.
- Focus ring: forced-colors outline per focus spec, visible on
  every interactive element including the code region and cards.
- Demo components carry their own forced-colors mappings (all-32
  mapping in focus spec); home adds no override inside shadow DOM.

---

## 12. Bangla, numerals, RTL

### 12.1 Bangla mode

- Every home string is a string-catalog key (whole templates, named
  placeholders for generated counts; no fragment concatenation, no
  literals outside the defaults table). English sources in this
  spec are the defaults; Bangla strings are native-reviewed before
  shipping, and unreviewed Bangla does not ship — the toggle falls
  back to English for missing keys rather than machine-guessing.
- Layout budgets: Bangla text expands; card bodies budgeted at
  plus 35 percent length, headings may wrap to two lines without
  clipping (no fixed heading heights anywhere on home), CTA labels
  never truncate. Bangla line-heights per typography section 4
  (display 1.30, h2 1.45, body 1.65); containers reserve the Bangla
  line box in both languages so toggling language does not shift
  layout vertically beyond one line per block.
- Numerals: generated counts in prose follow the numerals toggle
  (Bengali digits for prose counts in Bangla mode); prices, tag
  names, code, and the build SHA stay Latin digits always
  (typography section 2). The demo prices keep Latin digits with
  the taka prefix in both modes unless the numerals toggle
  explicitly selects Bengali for prices in the component spec —
  home follows the component, never overrides it.
- Font: system stacks with Bangla faces appended outside the host
  font variable (typography section 1). No webfont download in any
  mode. If no Bangla face exists on the device, text still renders
  in the fallback face at the same sizes; home never shrinks Bangla
  below the type floors to fit.
- Eyebrows and overlines: no uppercase transform, tracking 0 for
  Bangla (typography section 6). Brand name, tag names, filenames,
  and code stay Latin and LTR-isolated inside Bangla prose.

### 12.2 RTL mode

- Logical properties everywhere in home styles; no physical
  left/right margins, paddings, or positioning. The hero columns
  mirror (text at inline-start), card arrow moves to the new
  inline-end and its icon flips (`arrow-right` is a flip key),
  footer columns mirror, toolbar order mirrors.
- Icon flip registry applied as delivered: `cart` flips (ruling
  R1), `arrow-right` and `external` flip; `search`, `heart`,
  `check`, `shield-check`, `copy`, `menu`, `categories`, `tag`,
  `bell`, `sliders`, `box`, `eye`, `list`, `grid-view`, `refresh`,
  `user`, `filter`, `info-circle`, `arrow-up` keep. Home introduces
  no new icon and no new flip decision.
- The hero scene does not mirror (promo scenes are not directional
  diagrams; the stall awning has no reading direction). Code stays
  LTR (5.2). Demo components handle their own RTL per their specs;
  home captions follow page direction with tag names isolated.
- Arabic-script letter-spacing is disabled wherever RTL test mode
  renders Arabic-script strings; Bangla tracking rules are
  unaffected.

---

## 13. Accessibility requirements (home-level)

Component-internal accessibility is owned by component specs; this
section binds the home page composition.

- Landmarks: shell header, `main` containing all home sections,
  footer as `contentinfo`. One `main`, one `h1`. Section headings
  form a complete outline a screen-reader user can navigate by.
- Skip link (shell-owned) targets `main`; home sections are also
  reachable by heading navigation, so no per-section skip links.
- Every interactive element is a real link or button with a visible
  label matching its accessible name (voice control). No clickable
  `div`, no icon-only control on home (copy button has a label,
  reset has a label, back-to-top has a label).
- Focus order equals DOM order equals visual order. Stretched-link
  cards are one tab stop each. The code region is one tab stop.
  Demo components contribute their internal tab stops in cell order.
  Total home tab stops before the footer are countable and asserted
  in acceptance (A6).
- Focus never obscured by sticky shell chrome: shell scroll-padding
  tokens applied; home adds no sticky element of its own.
- Live regions: copy confirmation, demo reset, demo cart count
  change, and toast announcements are polite; nothing on home is
  assertive. The demo cart count updates its text and announces
  `Demo cart: N` politely, throttled so rapid add-to-cart clicks
  announce the final count once.
- Colour independence: family identity is title plus icon plus
  scope text, never tint alone; the primary CTA is distinguished
  by label and position as well as fill; disclosure is text with
  icon, never colour alone; syntax colour carries no meaning.
- Touch targets: every link and button at least 44px in the block
  dimension (cards and CTAs exceed this; footer links padded to
  44px; copy and reset buttons 44px minimum).
- Text scaling: layout holds at 200 percent zoom and at the
  type-scale token maximum (1.25) with no horizontal page scroll,
  no clipped card text, and CTAs wrapping to stacked layout when
  they no longer fit in a row. Code region scrolls internally.
- Alt text: there are no informative images on home. The hero scene
  and all icons are decorative with adjacent text. The logo mark in
  the footer is decorative beside the wordmark text; if the
  wordmark is SVG paths rather than text, the lockup carries an
  accessible name `BazaarUI` once, and the descriptor line remains
  real text.

---

## 14. Measurable acceptance checks

Appliers prove each check in CI (browser-check matrix cells:
mobile 390x844 and desktop 1440x900, light English LTR
reduced-motion core; extended dark, Bangla, RTL, forced-colors,
motion-on end states, small-mobile 320px). Screenshots are CI
artifacts, never committed. A check that cannot run is reported as
unverified, never silently passed.

### Hero and copy

- H1. Exactly one `h1`; its text equals the string-catalog value for
  the active language; heading outline has no skipped levels.
- H2. Hero illustration is inline SVG with the `promo-seller-shop`
  body hash matching the manifest, `aria-hidden` and
  `focusable="false"`, no `img`, no external request for art.
  At 320px viewport the illustration is absent and the hero is
  text plus CTAs with no horizontal overflow.
- H3. No countdown, sale chip, percent, price, or stock claim
  anywhere in the hero DOM, light or shadow.
- H4. Banned-copy grep over rendered home text (both languages)
  returns zero hard-fail phrases; review-flag words each have a
  reviewed allowlist entry or are absent.
- H5. Every numeral in rendered home prose is either generated
  (traced to manifest data in the build log) or on the typed-numeral
  allowlist (4px spacing base, step numbers, demo data values,
  37 percent computed in demo 2, licence name). Zero untraced
  numerals.
- H6. Exactly one primary-fill CTA on the page outside demo
  component shadow DOM; both hero CTAs at least 52px block size,
  at least 44px at 200 percent zoom reflow.
- H7. Secondary CTA anchor scroll is instant under reduced motion
  and under shell motion toggle Reduce; smooth only otherwise.
- H8. Zero emoji in rendered home (light DOM, shadow DOM, aria
  labels, titles, placeholders) by the rendered-scan; zero external
  subresource requests; every request same-origin.

### Quickstart

- Q1. Snippet text equals the manifest canonical example for the
  product card, byte for byte after whitespace normalisation
  defined by the validator; snippet parses, attributes and icon
  keys valid, no emoji value, no external URL, no percent or
  unlabelled reference price.
- Q2. Copy button writes exactly the visible snippet to the
  clipboard (asserted by reading the clipboard in the browser
  check where permitted, else by intercepting the write call);
  success label and live-region announcement occur only after a
  resolved write; simulated denial produces the failure path with
  selection and announcement, and never the word `Copied`.
- Q3. Code region is keyboard-focusable, scrolls horizontally with
  arrow keys, shows the focus ring, and the page shows no
  horizontal overflow at 320, 390, 768, 1024, and 1440 widths.
- Q4. In RTL mode the code region remains LTR and the header row
  mirrors; in Bangla mode code and filename are unchanged Latin.

### Families, foundations, patterns

- F1. Family card count equals the number of non-empty families in
  the manifest taxonomy; each card count equals the manifest count
  for that family; the six counts sum to the generated total in
  the intro; the total equals the manifest component count.
- F2. Every card link resolves to a live route (no dead link, no
  broken anchor, including shadow DOM); filtered index landing
  shows the family filter applied in the URL.
- F3. A zero-count family produces no card (tested with a fixture
  manifest); a missing patterns route produces no Patterns section
  (tested by route-table fixture).
- F4. One tab stop per card; card accessible names include family
  or foundation title (and count for families); focus ring fully
  visible on every card at both core viewports (screenshot plus
  computed-style assertion of ring tokens).
- F5. Foundations cards link to live anchors; icons contact sheet
  renders from the manifest; no token or icon count appears unless
  generated (H5 trace covers this).

### Demo strip

- D1. Disclosure line present, visible, full text colour
  (computed colour equals `--bz-text` resolution), in English and
  Bangla modes, at both core viewports, without scrolling the
  strip into a state where data shows but disclosure does not.
- D2. Demo arithmetic exact: quantity 2 shows subtotal 2,498,
  delivery 60, total 2,558 (taka, Latin digits, lakh grouping);
  quantity 1 and 5 recompute exactly; bounds show binding-limit
  reasons; no discount, free-delivery, or percent element in
  demo 3.
- D3. Demo 1 shows no reference price, no percent, no rating, no
  review count, no exact stock count; illustration disclosure
  visible on the card art. Demo 2 percent reads 37 and its basis
  caption is present; removing the reference-kind in a fixture
  removes the percent.
- D4. Add-to-cart increments the demo cart count from 0 by one per
  activation and pushes one toast per activation; reset restores
  quantity 2, count 0, wishlist off, no toasts; announcements fire
  once per action.
- D5. Only the six named demo component files (plus shell and home
  assets) are requested for the home route; shell plus index stays
  within the 60KB gzip budget; no layout shift in demo cells
  between skeleton and mounted states (cell block sizes equal
  within 1px).
- D6. Simulated component load failure shows the error empty-state
  with working retry in that cell only; other cells remain
  interactive; console shows the failure, page shows no blank cell.
- D7. No countdown or promo-banner element anywhere on home
  (arbitration, 3.2); no trust-spot illustration on home.

### Principles and footer

- P1. Four principle cards, non-interactive (zero tab stops, no
  hover style change asserted by computed style), icons are the
  named manifest keys with matching hashes.
- P2. The zero-emoji principle sentence is present only when the
  deployed build's emoji scan and icon drift check are green
  (build-marker trace); otherwise the shortened card renders.
- P3. Footer contains no `bz-market-footer` element, no payment or
  assurance claim, no newsletter field, no social count; every
  footer link at least 44px block size and resolving; external
  link name states its destination; legal line in full text
  colour.
- P4. Build SHA in footer, if present, equals the deployed build
  marker; licence link resolves to the licence file.

### Cross-cutting

- A1. Dark mode, both core viewports: adjacent bands
  distinguishable (computed surfaces differ), all home text pairs
  meet the canonical matrix minima, hero scene recolours with no
  path change (body hash identical light/dark).
- A2. Forced-colors cell: card and panel borders visible, links
  underlined, CTAs bordered with system colours, focus outline
  visible on every interactive element, code legible with syntax
  colour collapsed, zero `forced-color-adjust: none` in home
  styles.
- A3. Reduced-motion cell: no arrow translation, instant anchor
  scroll, end states identical to motion-on cell (screenshot diff
  of final states, not of mid-animation).
- A4. Bangla cell: no clipped heading or card text, no truncation
  ellipsis in card bodies, prose counts in Bengali digits, prices
  and tags in Latin, layout shift on language toggle at most one
  line per block.
- A5. RTL cell: hero, grids, toolbar, and footer mirror by logical
  layout; flip icons flipped, keep icons unchanged (asserted
  against the flip registry); code LTR; no physical-property
  violations in home styles by grep with the documented allowlist.
- A6. Keyboard-only journey: tab from skip link through hero CTAs,
  quickstart copy and code region, family cards, demo controls,
  foundations cards, pattern card, footer links, back-to-top, with
  visible focus at every stop and no focus loss or trap; tab-stop
  count recorded in the CI report.
- A7. Zero console errors, zero page errors, zero failed requests,
  zero dead or broken links on home in every matrix cell.
- A8. Live Pages verification: deployed home hash-matches the repo
  at the deployed SHA and the build marker matches; deploy green
  without verify-live green is reported deployed-unverified.

---

## 15. Conflicts flagged for integration and audit seats

Side taken is binding for appliers until seat 85 (token/manifest
reconciliation) or audit seat 97 rules otherwise.

- C1. **Hero scene claim gating.** `promo-illustration.md` gates
  scenes on structured campaign claims; a documentation home has no
  campaign claim, so strictly the scene should not render. Side
  taken: `promo-seller-shop` renders as a decorative brand scene
  with no adjacent offer, price, or deadline, because the slice
  order requires a custom inline SVG hero illustration from the
  promo spec and this scene makes no claim. Seat 97 must ratify
  this non-campaign use or commission a dedicated brand scene key
  (for example a `promo-` sibling outside campaign arbitration);
  appliers must not substitute a sale or voucher scene meanwhile.
- C2. **Shell width.** `spacing-layout.md` reserves
  `--bz-shell-wide` for the showcase; home uses `--bz-shell-max`
  for readability, full-bleed bands excepted. Seat 85 ratifies the
  home exception or directs wide with a prose measure cap; either
  way the gutter table is unchanged.
- C3. **Family taxonomy.** Research integration adds Forms and
  Verification and Trust groups; home shows six families over the
  shipped 32 with no empty or duplicated group (6.1). Seat 85/97
  ratifies the six-family home taxonomy or reassigns members so
  the added groups are non-empty without duplication; counts stay
  generated under either ruling.
- C4. **Foundations card set.** Showcase IA lists localisation as
  its own foundations area; home folds it into Honesty and
  localisation (7.1) for grid shape. Audit 97 ratifies the fold or
  accepts a nine-card grid (3+3+3) with a separate Localisation
  card; the honesty card is not removable under either ruling.
- C5. **Framework naming.** Current README names React, Vue,
  Laravel, and Rails; home hero names no framework without a CI
  fixture per framework (3.3). Seat 97 ratifies fixture-gated
  naming across README and home, or supplies the fixtures.
- C6. **Claims ahead of gates.** Three home claims depend on
  validators that Phase 3 must land: zero-emoji principle (9.1),
  nothing-phones-home boundary (4.1), token re-theme fact (4.1).
  Side taken: each claim is gated on its CI evidence in the
  deployed build, with the shortened fallback copy specified.
  Seat 85 confirms the gate wiring (build-marker trace) so copy
  cannot ship ahead of proof.
- C7. **Rating specimen.** The rating spec requires a verified
  denominator; a home specimen has none. Side taken: display-only
  stars with caption ownership and no count, or substitution with
  stock-status if the component cannot render denominator-free
  (8.2). The rating seat's spec wins if it forbids the specimen;
  audit 97 records the outcome.
- C8. **Footer component reuse.** Reusing `bz-market-footer` for
  showcase chrome would import marketplace assurance/payment
  semantics. Side taken: plain showcase footer, same tokens
  (section 10). Audit 97 ratifies; if reuse is directed, the
  component needs a documentation variant with assurance and
  payment regions structurally absent, not hidden.
- C9. **Hero scene in forced-colors.** Promo spec token mapping
  versus hiding decorative art (11.3). Side taken: applier chooses
  by legibility in the forced-colors cell, hiding permitted.
  Seat 97 ratifies one behaviour for consistency with other
  illustration surfaces.
- C10. **Display type for a documentation hero.** Typography
  reserves `display`/`display-sm` for campaign hero and wide
  empty-state headlines; home hero uses them as the showcase
  marketing band (spacing scale already reserves display steps
  for showcase bands). Side taken: display roles permitted for
  the home `h1` only, one per view. Seat 85/97 ratifies or caps
  home at `h1` role (24px) with band padding carrying the
  hierarchy.

---

## 16. Out of scope and deferred

- Showcase shell (header, nav, toggles, search, routing grammar),
  components index, component detail, foundations pages, and
  patterns pages: owned by their seats; home links to them and
  states its assumptions (1.2) only.
- Bangla string authoring: keys and budgets are specified here;
  native-reviewed strings are a localisation deliverable.
- Any new component, icon, illustration scene, or token: none is
  proposed by this slice. Gaps found while applying (for example a
  missing icon key for a foundation card) go to seat 85, never
  invented in home markup.
- Release, tag, and deployment decisions: none. No release or tag
  is created by this specification.
