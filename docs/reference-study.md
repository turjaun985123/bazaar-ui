# Reference study — popular UI libraries and marketplaces

Recorded 2026-12-26 after the owner's verdict that the demo looked
backdated and that reference work was not believable. This file is the
working record behind the core-set polish. A name in
`docs/licences.md` is not reference work; this file records what was
actually looked at, what pattern was taken, and what was changed so
BazaarUI does not become a copy.

Method and honesty: references were inspected through their public
documentation, component catalogues, token references and rendered
example descriptions available to this agent (web search and page
text). No live-browser screenshot session was available to this
subagent, so no screenshot is claimed. Values below are the observed
design-system values and visual patterns, stated in our own words.
No code, icon artwork, font, image or paid block was copied.
MIT-licensed registries (shadcn/ui, Magic UI, Cult UI free set,
Kibo UI, Dice UI, ReUI free set, Tailark free kits, Origin UI) were
studied for patterns only; BazaarUI code remains original,
framework-agnostic Web Components with custom inline SVG icons and
zero external resources. Proprietary systems (Linear, Stripe, Geist,
Daraz, Flipkart, Amazon, Shopify Polaris) were studied as visual
references only.

## What "modern" turned out to mean across references

1. **Token discipline before decoration.** shadcn/ui, Radix, Geist,
   Polaris, Material, Ant and Chakra all feel current because radius,
   spacing, border, shadow and focus form one small consistent scale.
   BazaarUI had the tokens but rationed them: one hairline, one flat
   fill, one pill formula everywhere. The fix is hierarchy inside the
   token system, not more colours.
2. **Type carries the hierarchy.** Linear, Geist and Stripe use tight
   negative tracking as size grows, restrained weights, and tabular
   numerals for money. Marketplace cards (Amazon, Flipkart, Daraz)
   make price the largest, heaviest element on the card. BazaarUI's
   default price (18px/700) and title (14px/600) were too close in
   weight to read as a hierarchy.
3. **Depth is layered and quiet.** Geist uses shadow-as-border plus
   soft stacked shadows; Stripe uses blue-tinted multi-layer shadows;
   Material uses elevation levels; shadcn uses a small shadow and a
   3px translucent focus ring. A flat card with a beige hairline reads
   old even when the palette is warm.
4. **Hover is a designed surface.** Magic UI (Magic Card spotlight,
   Border Beam), Aceternity (card hover highlight that glides,
   spotlight, 3D tilt) and Cult UI (Halo gradient rim) all design the
   hover state, not just the resting state. Restraint rule taken from
   the same sources: one moment per card, hover-gated, reduced-motion
   safe, and the resting state must still look finished. Beam +
   shimmer + meteors stacked together is now generic and is avoided.
5. **Density with alignment beats empty demos.** Polaris, Ant and
   ReUI show components inside realistic, filled layouts. Amazon,
   Flipkart and Daraz pack photo, title, rating, price, discount,
   delivery and CTA into a tight tile where every line earns its
   place. Empty fixture space reads as unfinished.
6. **States are visible in words.** Polaris and Dice UI style hover,
   focus, disabled, empty and error states explicitly; status is
   never colour alone. BazaarUI already does this semantically; the
   polish must make it visible, not remove it.

## Per-reference observations

### shadcn/ui (MIT, patterns only)

- Type: system/Inter-like sans, 14px body, semibold headings, tight
  tracking on larger text, muted foreground for secondary text.
- Spacing: 4px base; card padding around 24px, internal gap around
  24px in composed cards, 8–16px inside controls.
- Radius/border/shadow: base radius about 10px with a derived scale
  (roughly 6/8/10/14/18/22/26px and pill); 1px neutral border; very
  small shadow (`shadow-sm` class of depth).
- Colour/density: neutral zinc-like surfaces, one primary, muted
  surfaces; comfortable density, content-first.
- Motion/states: short transitions; focus-visible ring is a border
  colour change plus a 3px translucent ring; disabled is opacity.
- Pattern taken: radius hierarchy (card larger than control larger
  than chip), quiet border + small shadow, precise focus ring.
- Creative change: BazaarUI keeps warm rice-paper/river-teal tokens
  and the arch motif instead of neutral zinc; focus ring stays the
  existing double ring.

### Magic UI (MIT, patterns only)

- Type/spacing: inherits shadcn/Tailwind rhythm; marketing sizes are
  large with tight tracking.
- Radius/border/shadow: cards use border plus animated light
  (Border Beam, Shine Border) or cursor spotlight (Magic Card).
- Colour/density: dark-first marketing surfaces, gradient accents,
  low density, one hero moment per screen.
- Motion/states: beam travels the border; spotlight follows cursor
  and lights the border on hover; number ticker animates values.
- Pattern taken: a single spotlight/depth moment on the media stage
  and a hover state that changes the surface, not only the border
  colour.
- Creative change: no travelling beam and no cursor tracking in a
  commerce card (cost, distraction, reduced-motion risk); a static
  radial spotlight baked into the media stage plus hover lift/zoom.

### Aceternity UI (free components studied as patterns)

- Type/spacing: Tailwind marketing scale, generous padding.
- Radius/border/shadow: rounded cards, glowing borders, layered
  depth in 3D Card (items float at different translateZ).
- Colour/density: dark-first, spotlight gradients, low density.
- Motion/states: Card Hover Effect slides one highlight to the
  hovered card; Card Spotlight is a radial gradient; tilt follows
  the cursor; dark designs need contrast checks in light mode.
- Pattern taken: hover highlight as a designed surface; layered
  depth between media, badge and body.
- Creative change: no 3D tilt on a price card (text must stay
  readable, grid must stay stable); depth comes from shadow stack,
  inset media and badge elevation.

### Cult UI (free set MIT; Pro not used)

- Type/spacing: shadcn tokens (`bg-card`, `text-muted-foreground`,
  `ring-ring`), so radius/colour/dark mode come from the host theme.
- Radius/border/shadow: Halo family uses gradient rim and frosted
  surfaces on buttons, cards, inputs, badges and search.
- Colour/density: niche, expressive pieces (device mockups,
  illustrations, kanban, AI inputs) rather than plain primitives.
- Motion/states: Motion-based, respects prefers-reduced-motion.
- Pattern taken: gradient rim as a single accent edge; components
  inherit host tokens instead of hard-coding a look.
- Creative change: rim becomes a marigold-to-teal arch edge on the
  media stage, driven by existing `--bz-*` tokens, no frosted glass
  over product photos.

### Origin UI (open-source, patterns only)

- Type/spacing: shadcn visual language kept deliberately; input
  heights scale responsively (about 28–48px by size/breakpoint).
- Radius/border/shadow: same token system as shadcn; ghost variant
  is transparent border with hover background.
- Colour/density: application density; variant coverage (avatar
  groups, status dots, dialog scroll/fixed footer) over decoration.
- Motion/states: focus-visible only for keyboard; aria-invalid
  destructive ring; disabled explanation expected.
- Pattern taken: extend primitives with the variants a real product
  needs; keep one visual language.
- Creative change: BazaarUI variants are identity variants, but the
  default must be the strongest application surface, not the plain
  leftover.

### Kibo UI (MIT, patterns only)

- Type/spacing: shadcn CSS variables; composable sub-components.
- Radius/border/shadow: inherits shadcn; complex pieces (Gantt,
  Kanban, editor, colour picker, dropzone, table, tree) composed
  from small exported parts.
- Colour/density: dashboard density, realistic blocks (hero,
  pricing, footer, stats) rather than isolated demos.
- Motion/states: accessibility treated as non-negotiable; reduced
  motion considered; performance by copy-in only what is used.
- Pattern taken: compose from small parts; show components in
  realistic filled layouts.
- Creative change: single-file Web Component keeps parts internal;
  showcase demo data must be filled and realistic.

### Dice UI (MIT, patterns only)

- Type/spacing: shadcn conventions, Tailwind tokens.
- Radius/border/shadow: inherits shadcn; data-variant attributes for
  styling hooks.
- Colour/density: complex accessible pieces (data grid, combobox,
  tags input, stepper, timeline, rating) at application density.
- Motion/states: hover, focus, disabled, empty and error states are
  styled; RTL and screen-reader support named on the homepage.
- Pattern taken: every state styled and named; rating as a
  first-class component pattern.
- Creative change: states stay text-carried (honesty rules), never
  colour-only.

### Motion Primitives (open-source, patterns only)

- Type/spacing: Tailwind; text effects split by word/char/line with
  stagger (char about 30ms, word about 50ms, line about 100ms).
- Radius/border/shadow: effects decorate surfaces (spotlight, glow,
  border trail, progressive blur) rather than define them.
- Colour/density: neutral theme; one signature moment per view,
  micro-interactions under 200ms, ambient motion first to cut.
- Motion/states: springs around stiffness 280/damping 18 for label
  morphs; animated/sliding numbers for changing values.
- Pattern taken: motion budget — one signature, few micro, no
  ambient loop in commerce UI; sub-200ms feedback.
- Creative change: price does not animate (money must be stable and
  honest); motion is hover lift, media zoom and press scale only.

### Tailark (free kits MIT; Pro not used)

- Type/spacing: shadcn marketing blocks; Dusk (dark elegant), Veil
  (light minimal) and Mist (content-focused) kits share primitives.
- Radius/border/shadow: consistent tokens across kits; illustrations
  hand-coded, no external images.
- Colour/density: marketing density, hero/feature/pricing/footer
  sections with strong section rhythm.
- Motion/states: Motion-based reveals; dark/light aware.
- Pattern taken: two or three coherent kits from one primitive set;
  section rhythm and filled marketing composition.
- Creative change: BazaarUI's eight variants are the kits; the
  default becomes the reference kit they are judged against.

### ReUI (free set MIT; Pro blocks not used)

- Type/spacing: shadcn tokens; examples composed inside realistic
  dashboard layouts, not isolated playgrounds.
- Radius/border/shadow: inherits shadcn themes (Vega, Nova, Maia,
  Lyra, Mira, New York, Default).
- Colour/density: production density — data grid, filters, kanban,
  calendar, Gantt, file upload, forms, navigation.
- Motion/states: real flows (inline editing, URL-persisted filters,
  per-step validation) shown working.
- Pattern taken: judge a component inside a filled realistic layout;
  isolated empty demo hides weakness.
- Creative change: showcase presets use filled Bangladeshi commerce
  data (taka, COD, delivery, seller) instead of generic SaaS rows.

### Material Design 3 (visual reference)

- Type: Roboto/system; body 14/20 and 16/24, title 22/28, headline
  32/40; weights 400/500/700.
- Spacing: 4dp grid (4/8/12/16/24/32); card padding 16dp; 48dp
  touch targets.
- Radius/border/shadow: shape scale 4/8/12/16/28/full; cards medium
  12 or large 16; elevation level 1 for resting cards, level 2 on
  hover/raised, tonal surface tint with elevation.
- Colour/density: semantic colour roles from a seed; comfortable
  density.
- Motion/states: durations 100–300ms, standard easing
  cubic-bezier(0.2, 0, 0, 1); state layers on hover/press.
- Pattern taken: shape scale by component size; elevation steps;
  state-layer thinking.
- Creative change: arch-topped media stage instead of uniform
  rounded rectangle; elevation tinted with river-teal, not grey.

### Ant Design (visual reference)

- Type: system stack, 14px body with 22px line height, headings
  20–38px weight 500–600.
- Spacing: 4/8/12/16/24/32; card padding 24px (16px nested); table
  cell padding about 16px vertical, 12px horizontal.
- Radius/border/shadow: radius 2/4/6/8, default 6px for buttons,
  inputs and cards; 1px borders, lighter split lines; very light
  tertiary shadow on resting cards.
- Colour/density: daybreak blue primary, alpha text on white,
  dense-but-breathable admin density, size switches for tables.
- Motion/states: sparse functional motion around 200ms; clear
  hover/active/disabled.
- Pattern taken: admin density done well — alignment, split lines,
  size discipline — for seller/admin surfaces.
- Creative change: BazaarUI radius stays larger and warmer for
  commerce; Ant's flatness is not copied into the product card.

### Chakra UI (visual reference)

- Type: system/Inter; sizes 12–36px, body 16/24, small 14/20,
  weights 400–700.
- Spacing: 4px base (4/8/12/16/20/24/32/40).
- Radius/border/shadow: radii 2/4/6/8/12/full; semantic tokens
  (`bg.canvas`, `fg.muted`, `border.subtle`) between palette and
  components; flat by default, shadow steps for popovers/dialogs.
- Colour/density: semantic colour roles, light/dark pairs.
- Motion/states: fast 150ms, normal 200ms; focus ring tokenised.
- Pattern taken: semantic token layering — components reference
  meaning, not raw colour.
- Creative change: existing `--bz-*` semantic tokens stay; private
  aliases only, no new semantic slots without a ruling.

### Radix UI / Radix Themes (visual reference)

- Type: system stack, 9-size scale (about 12–35px), weights
  400/500/700.
- Spacing: 4px base (4/8/12/16/24/32/40/48); global scaling factor
  for density.
- Radius/border/shadow: radius about 3/4/6/8px by component size,
  configurable globally; hairline slate borders; translucent
  panels; focus ring accent step 8 at 2px with offset.
- Colour/density: 12-step colour scales with a job per step
  (background, component, border, solid, text, high-contrast).
- Motion/states: behaviour from headless primitives; quiet motion.
- Pattern taken: colour steps with jobs; radius by component size;
  visible offset focus ring.
- Creative change: warm scale instead of slate/indigo; arch identity
  instead of translucent panels.

### Geist / Vercel (visual reference)

- Type: Geist Sans, weights 400–600, aggressive negative tracking
  at display sizes (about -2.4px at 48px), sentence case, mono for
  technical labels.
- Spacing: 4px base, scale to large section gaps; 24px gap token.
- Radius/border/shadow: radius 4/6/8/12/16/pill; shadow-as-border
  (`0 0 0 1px rgba(0,0,0,0.08)`) plus stacked soft shadows; cards
  never float on heavy drop shadow.
- Colour/density: near-white canvas, ink text, grey steps for every
  divider/disabled state; one ink primary.
- Motion/states: restrained; focus ring saturated and visible.
- Pattern taken: stacked shadow (border ring + soft elevation +
  ambient), tight tracking, refusal of extra accents.
- Creative change: shadow stack tinted warm/teal; marigold accent
  kept as BazaarUI identity, rationed to media and rating.

### Linear (visual reference)

- Type: Inter Variable, signature weight about 510, semibold about
  590, tight tracking (-0.012em to -0.022em), body about 15px.
- Spacing: multiples of 4/8/16/24/32; container padding 24px.
- Radius/border/shadow: radius 4/6/8/12/16/24/32/full; ultra-thin
  semi-transparent borders; multi-layer shadows with inset variants
  on dark surfaces.
- Colour/density: near-black canvas, luminance hierarchy, one
  indigo-violet accent, success green only for status; dense,
  precise product UI.
- Motion/states: transitions about 100–200ms, ease-out; menus
  slide/fade, context menus scale slightly; reduced motion respected.
- Pattern taken: luminance hierarchy, one accent with a job, fast
  precise motion, medium weight instead of shouting bold everywhere.
- Creative change: light warm commerce surface instead of dark
  monochrome; accent jobs split (teal action, wine sale, marigold
  rating) because marketplace scanning needs them.

### Stripe (visual reference)

- Type: one variable sans, light weights even at display size,
  tracking tightens as size grows, tabular numerals for money.
- Spacing: generous whitespace, card padding at least 16px, vertical
  rhythm 1.4–1.6 line height.
- Radius/border/shadow: tight 4–8px radius; soft diffused shadows,
  blue-tinted multi-layer elevation; focus is a 3px translucent
  ring shadow.
- Colour/density: deep navy text, one vivid primary for action,
  colour only when something needs acting on.
- Motion/states: understated quick transitions, clear hover states.
- Pattern taken: money typography (tabular, confident), tinted
  shadow, colour reserved for action.
- Creative change: price weight is heavy (marketplace scanning),
  not Stripe-light; shadow tint follows river-teal.

### Daraz (marketplace visual reference)

- Type/spacing: compact mobile-first scale; dense grids, campaign
  strips, flash-sale countdown cells.
- Radius/border/shadow: small radius white cards on tinted ground,
  thin borders, minimal shadow; orange brand and sale colour.
- Colour/density: very high density; discount percent, struck
  price, free-delivery and voucher badges compete on every tile.
- Motion/states: campaign urgency (countdowns, rush hours) as UI.
- Pattern taken: Bangladeshi shoppers expect discount, delivery and
  COD facts on the tile, scannable at a glance.
- Creative change: honesty gates stay — percent only from a real
  reference price, delivery/COD only from host data, no invented
  urgency, no countdown without a real end time.

### Flipkart (marketplace visual reference)

- Type/spacing: Roboto-like compact scale, tight mobile density.
- Radius/border/shadow: white cards (about 2px radius) on cool
  blue-grey ground; colour blocks and thin borders over shadow.
- Colour/density: blue header, yellow brand warmth, green discount
  percent, struck MRP, large dark current price, rating on card.
- Motion/states: sale events load onto the same grid without
  rebuilding it.
- Pattern taken: fixed pricing grammar — current price large and
  dark, reference struck and muted, discount in a savings colour.
- Creative change: discount tag uses wine sale token with the
  reference kind named (lowest-30d/MRP/previous), not a bare percent.

### Amazon (marketplace visual reference)

- Type/spacing: humanist sans optimised for small sizes; title
  15–16px clamped to two lines, metadata about 13px, price 20–28px
  weight 700.
- Radius/border/shadow: tight rectangles, minimal decoration,
  hierarchy by size/weight/colour.
- Colour/density: yellow-orange CTA, red deal price, teal links,
  gold stars; photo + title + rating + review count + price +
  delivery date + CTA packed into one tile.
- Motion/states: functional, A/B-tested scanning order; delivery
  promise line directly under price.
- Pattern taken: scanning order and price dominance; delivery fact
  adjacent to price; two-line title clamp.
- Creative change: no Prime-style membership badge, no superscript
  poisha trick; taka amount stays whole and honest, seller and COD
  facts come from host data only.

### Shopify Polaris (visual reference)

- Type: Inter/system, body about 13–14px/20px desktop (16px mobile),
  headings weight 650, sizes about 12–30px; tabular numbers for
  currency.
- Spacing: 4px increments (4/8/12/16/20/24/32); card padding 16 or
  20px; grid gap 16px.
- Radius/border/shadow: radius 4/8/12/full; hairline borders; flat
  base surfaces, light shadow only on elevated surfaces.
- Colour/density: calm merchant-admin density; status badges with
  words; resource list/index table with thumbnail, title, metadata,
  status, selectable rows, sticky headers, bulk actions.
- Motion/states: durations about 100–200ms; clear actions, scannable
  layouts, empty states with next action.
- Pattern taken: seller/admin surfaces need alignment, metadata
  hierarchy and status in words more than decoration.
- Creative change: seller stat card keeps BazaarUI identity and
  eight variants; Polaris calm is the floor, not the ceiling.

## Core-set side-by-side

Core set, in order: product card, market header, category rail,
cart drawer, footer, search bar, checkout summary (price-summary),
seller stat card (orders table does not exist yet). Each entry is
filled when that component is polished and pushed. The default
design must improve, not only the variants, because the default is
what the demo shows first. API, events, slots and parts stay
unchanged; the eight variants keep working; validator and
browser-check stay green without weakening.

### Product card (default) — proof piece

References studied for this piece: shadcn/ui, Magic UI, Aceternity,
Geist, Linear, Stripe, Material 3, Amazon, Flipkart, Daraz.

Three concrete patterns borrowed:

1. Geist/Stripe stacked depth: shadow-as-border ring plus soft
   tinted elevation, strengthening on hover, instead of one flat
   beige hairline.
2. Amazon/Flipkart pricing grammar: price becomes the largest,
   heaviest element (tabular numerals, tight tracking), reference
   price struck and muted, discount tag as a savings badge.
3. Magic UI/Aceternity designed hover surface: media spotlight,
   hover lift and media zoom as one restrained moment, hover-gated
   and reduced-motion safe.

Three creative changes (not a copy):

1. The media stage is inset with an arch outline and a marigold
   spotlight over river-teal — BazaarUI's arch identity made
   structural, not a generic grey product well.
2. Honesty semantics stay visible: percent only from the named
   reference price, delivery/COD/seller facts only from host data,
   illustration disclosure chip kept; no invented urgency badges.
3. Warm rice-paper surface and wine/marigold/teal accent jobs
   replace neutral zinc, Amazon yellow and Daraz orange; the CTA is
   a teal gradient pill-shadow button, not a marketplace clone.

Remaining core entries are intentionally blank until their polish
push lands; filling them early would repeat the original failure.
