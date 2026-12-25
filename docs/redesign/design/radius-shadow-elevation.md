# BazaarUI Redesign — Radius, Border, Shadow and Elevation

Seat 4 of 100, Phase 2 (designer). Design specification only; no product
code is changed by this document. It designs against the Phase 1 record
(`docs/redesign/research-integration.md`): three-tier tokens with only
semantic tokens crossing into components, the existing 16 token names kept
with no rename, dark elevation by lightness tiers, transform/opacity-only
motion with shadow animation banned, forced-colors shadow meaning carried
by a border fallback, and low-end rationing with no `backdrop-filter` ever.

Current state this spec replaces (measured in Phase 1 and re-verified for
this seat): one radius token (`--bz-radius: 12px`) plus raw `4/5/6/8/9/10px`,
`999px` and `50%` literals scattered across components, `calc()` offsets
invented per component, and 13 distinct `box-shadow` values including
coloured glows (teal `rgba(15,118,110,.25)`, red `rgba(220,38,38,.25)`)
and three different fallbacks for the same `--bz-shadow` token. All of
that collapses into the closed scales below. No component may author a
radius, border width, or shadow value outside its alias block after this
spec lands; the validator rules in §11 enforce it.

Laws honoured throughout: zero emoji; custom SVG icons only; no external
assets; single-file components; honesty (elevation never fakes importance
a surface does not have — no glow on sale/danger, no floating price);
colour is never the only signal (selected, focus, and error all carry
geometry, not just hue); dark elevation is lightness first, shadow
second; forced-colors meaning survives with shadows removed; large soft
shadows on scrolling lists are rationed for low-end devices.

---

## 1. Radius scale

### 1.1 Tokens

| Token | Value | Role |
|---|---|---|
| `--bz-radius-xs` | `4px` | Micro geometry: checkbox box, histogram bars, skeleton text bars, inner nested media at minimum, progress track ends when not pill |
| `--bz-radius-sm` | `8px` | Small controls and thumbnails: inputs inside dense rows, OTP cells, stepper buttons, variant swatch tiles, thumbnails <= 96px, menu items, toast icon tile |
| `--bz-radius-md` | `12px` | Default container: cards, inputs, buttons (rectangular), select, coupon box, review/seller cards. Identical to legacy `--bz-radius` |
| `--bz-radius-lg` | `16px` | Large containers: gallery stage, promo banner, filter panel, dropdown/menu panel, popover, dialog on desktop |
| `--bz-radius-xl` | `20px` | Hero surfaces only: empty-state panel, express-checkout panel, showcase hero card. Maximum one `--bz-radius-xl` surface per viewport |
| `--bz-radius-sheet` | `24px` | Bottom sheet and drawer leading corners (top corners of a bottom sheet; leading corners of a side drawer) |
| `--bz-radius-pill` | `999px` | Fully rounded ends: chips, pill buttons, badges, count dots with text, search field, quantity stepper track, progress track, toggle track |
| `--bz-radius-round` | `50%` | True circles only: avatar, icon-only circular button, colour swatch disc, rating dot, timeline node, spinner track |

Rules:

- `--bz-radius` (legacy name, kept per Phase 1 no-rename rule) is defined
  as exactly `--bz-radius-md` (`12px`). Hosts overriding `--bz-radius`
  shift the whole scale proportionally only if they also override the
  other steps; components never read `--bz-radius` directly after
  migration, they read the step their mapping (§1.2) assigns. The legacy
  name exists so existing host themes keep working, not as a component
  input.
- No other radius values exist. `5px`, `6px`, `9px`, `10px` literals in
  the current code all map to the nearest step in §1.2 during migration;
  `calc(var(--bz-radius) - 4px)` style arithmetic is banned except the
  nested-corner formula in §8.2, which is written once per component
  that nests media.
- Radius is never animated. A surface changing radius between states
  (e.g. sheet expanding to full screen) snaps at the breakpoint where it
  becomes full-bleed (§1.3); it does not tween.
- Radius does not encode state. Selected, error, disabled, and focus
  never change a corner radius; they change ring/border geometry (§6, §7).
  A shopper must never have to learn "rounder means selected".
- Bangla/RTL: radius is symmetric in this system (no asymmetric
  "speech-tail" corners), so no logical-property mirroring is needed
  except sheet/drawer leading corners, which use logical properties
  (`border-start-start-radius` etc.) so a drawer opening from the
  inline-end in RTL rounds the correct edge.

### 1.2 Component mapping

| Family | Components | Radius |
|---|---|---|
| Chips / pills | category-rail chips, filter chips, sort pills, delivery-option tags, coupon applied tag | `--bz-radius-pill` |
| Badges | count badge, discount badge, stock badge, verified badge, "COD" badge | `--bz-radius-pill`; discount badge on media may use `--bz-radius-sm` on the corner touching the media edge only when flush-mounted (§8.3), otherwise pill |
| Buttons, rectangular | primary/secondary/ghost buttons in forms, checkout CTA, add-to-cart in card footer | `--bz-radius-md` |
| Buttons, pill | search submit, promo CTA, load-more, sticky mobile CTA | `--bz-radius-pill` |
| Buttons, icon-only | wishlist heart, gallery arrows, drawer close, stepper +/− inside a pill track | `--bz-radius-round` when standalone; `--bz-radius-sm` when seated in a toolbar row of rectangular controls (never mix round and rectangular icon buttons in one row) |
| Inputs | text, phone, address fields, sort-select trigger, coupon code field | `--bz-radius-md` |
| Search field | search-bar main field | `--bz-radius-pill` (the one pill input; it reads as a tappable capsule on mobile) |
| Dense inputs | OTP cells, quantity input inside stepper, price-range min/max | `--bz-radius-sm` |
| Checkbox / radio | filter-panel checkboxes, delivery/payment radio | checkbox `--bz-radius-xs`; radio `--bz-radius-round` |
| Toggle | preference switches | track `--bz-radius-pill`, thumb `--bz-radius-round` |
| Cards | product-card, review-card, seller-card, cart-line-item (when carded), qa-item (when carded), price-summary panel | `--bz-radius-md` |
| Large panels | filter-panel (desktop rail), image-gallery stage, promo-banner, express-checkout panel | `--bz-radius-lg`; empty-state `--bz-radius-xl` |
| Menus / dropdowns | sort-select menu, search suggestions, account menu, overflow menu | panel `--bz-radius-lg`, items `--bz-radius-sm` with 4px panel padding (nested formula §8.2: 16 − 4 = 12 would give md; items deliberately use sm because item height <= 44px makes md read as a pill — this is the one documented exception to the nested formula) |
| Sheets | mobile filter sheet, variant sheet, preferences sheet, address sheet | top corners `--bz-radius-sheet`, bottom corners `0` (flush to viewport edge, safe-area padding inside) |
| Drawers | cart-drawer, mobile nav drawer | leading corners `--bz-radius-sheet`, trailing corners `0`; full-height drawer at >= 768px container keeps sheet radius on leading edge only |
| Dialogs | confirm dialog, OTP dialog, image lightbox frame | `--bz-radius-lg` all corners on desktop; on a <= 480px viewport a dialog that docks to the bottom becomes a sheet (`--bz-radius-sheet` top, `0` bottom) — same component, container-query switch, radius snaps |
| Toasts | toast-stack items | `--bz-radius-md` (they are cards that happen to float; pill toasts are banned because multi-line Bangla text in a pill clips its own padding) |
| Thumbnails | cart-line thumb, gallery thumb strip, review photo thumb, seller logo tile | <= 96px: `--bz-radius-sm`; > 96px: `--bz-radius-md` |
| Media in card | product-card image, promo image | §8: top corners `--bz-radius-md`, bottom `0` when full-bleed; all corners `--bz-radius-sm` when inset with padding |
| Avatars / discs | seller avatar, reviewer avatar, swatch disc, timeline node | `--bz-radius-round` |
| Skeleton | skeleton-card shapes | exactly the radius of the content replaced (§9) |
| Progress / meters | free-delivery progress, stock meter, rating histogram bars | track `--bz-radius-pill`; histogram bar end `--bz-radius-xs` (data end only, baseline end `0`) |
| Sticky chrome | market-header, mobile-bottom-nav, sticky checkout bar | `0` on the viewport-flush edge; the floating variant of the bottom nav (if the host theme floats it) uses `--bz-radius-lg` with 12px viewport inset — never pill, it contains 4–5 targets and a pill reads as one button |
| Breadcrumb / pagination | breadcrumb-trail, pagination-bar page buttons | page buttons `--bz-radius-sm`; current page same radius (state is ring + weight, §6) |

### 1.3 Full-bleed rule

Any surface that touches a viewport edge loses radius on that edge:
sheets (bottom `0`), drawers (trailing `0`), sticky header/nav (`0`),
full-screen gallery/lightbox (`0` everywhere), and a card that becomes
full-width edge-to-edge in a <= 360px container keeps `--bz-radius-md`
only if it also keeps >= 12px page gutter; if the gutter goes to `0`,
radius goes to `0` and separation switches to border-only (§3). Rounded
corners floating against a screen edge with page colour showing through
the notch is a defect, not a style.

---

## 2. Border width scale

| Token | Value | Role |
|---|---|---|
| `--bz-border-width-hairline` | `1px` | Default separation: card edge, divider, input rest edge (with `--bz-border-strong` colour, §3), menu panel edge, thumbnail edge |
| `--bz-border-width-emphasis` | `2px` | State geometry: selected ring, error input edge, current pagination, active tab underline thickness, focus-ring inner band (geometry owned by seat 7, width reserved here) |
| `--bz-border-width-strong` | `3px` | Reserved: forced-colors selected outline and the outer band of the double focus ring only. Never used for decoration |

Rules:

- Borders are solid. Dashed/dotted borders are banned except one case:
  the coupon-box cut line may use a dashed hairline because it depicts a
  physical tear line, and it must be paired with scissors icon + text so
  the meaning is not border-style-only. Dotted "placeholder" borders for
  empty upload/drop zones use dashed hairline plus icon and label, same
  pairing rule.
- Border colour tokens (owned by the colour seat; consumed here):
  `--bz-border` (decorative separation, no contrast floor beyond
  visibility), `--bz-border-strong` (>= 3:1 against adjacent surfaces;
  mandatory wherever the border is the only thing identifying a control
  boundary — inputs, checkboxes, radios, stepper, unselected variant
  tiles), `--bz-primary` (selected), semantic text tokens (error edge
  uses the danger text token, never the fill token).
- A border that identifies a control is never `--bz-border` alone in
  either theme. If removing the border would make the control boundary
  undiscoverable, it is `--bz-border-strong` at hairline width, or
  emphasis width in a semantic colour.
- Dividers inside a card (price-summary rows, cart lines in a list,
  review separators) are hairline `--bz-border`, inset to the content
  padding on the inline-start side when they separate list items with
  leading media (so the line starts under the text, not under the
  thumbnail), full-bleed when they separate sections.
- Border width never changes on hover. Hover changes colour or
  elevation (§5); a width change would shift layout inside fixed-height
  controls and is banned. Selected/error width changes are absorbed by
  drawing the emphasis ring as inset `box-shadow` (§6), not as a wider
  border, for the same reason.

---

## 3. Separation: surface tier vs border vs shadow

Three mechanisms separate a surface from what is behind it. Exactly one
is primary per surface; a second may support; all three at full strength
is visual noise and a performance cost.

| Situation | Primary | Support | Forbidden |
|---|---|---|---|
| Card on page background, in a repeating list/grid (product grid, reviews, cart lines, QA) | Hairline border (`--bz-border`) on `--bz-surface` | Surface tier step if page is `--bz-bg` and card is `--bz-surface` | Any shadow (§10 rationing); surface tier alone with no border in light mode (white card on rice-paper bg is under 1.2:1 — invisible edge) |
| Single feature card / hero / promo on page | Shadow elevation 1 | Hairline border | Elevation >= 2 (it is not floating, it is placed) |
| Panel nested inside a card (price breakdown inset, delivery estimate inset, coupon applied state) | Surface tier (`--bz-surface-muted` inset on `--bz-surface`) | None | Border + shadow both; shadow inside a card (nothing inside a card floats above the card) |
| Input / control boundary | `--bz-border-strong` hairline | Inset surface tier (`--bz-surface-inset` in dark, white in light) | Shadow (a shadowed input reads as a button); border in `--bz-border` only |
| Sticky chrome over scrolling content (header, bottom nav, sticky CTA bar) | Shadow elevation 2 on the content-facing edge only | Hairline border on same edge | `backdrop-filter` (banned everywhere, Phase 1); translucent surface (solid only, so text over photos stays readable); shadow on the viewport-flush edge |
| Dropdown / menu / popover / suggestions | Shadow elevation 3 | Hairline border (mandatory in dark, §4.3) | Surface tier alone (it overlaps arbitrary content, tier contrast is not guaranteed) |
| Drawer / sheet / dialog over scrim | Shadow elevation 4 | Scrim (`--bz-scrim`) | Border as primary (the scrim already separates; border optional hairline in dark only) |
| Toast over content | Shadow elevation 3 | Hairline border; semantic icon + word | Coloured shadow/glow; elevation 4 (toasts must not outrank a dialog) |
| Selected tile/chip/card | Emphasis ring (§6) | Check icon / weight / label | Elevation change; shadow colour change |
| Media thumbnail on card | Hairline border `--bz-border` (photos have arbitrary edge colours; a white product photo on a white card needs the edge) | — | Shadow on thumbnails in lists |
| Skeleton on page | Surface tier (`--bz-surface-muted`) | — | Border or shadow (§9: a skeleton must not look like a real, tappable card) |
| Disabled surface | Surface tier flattening (shadow removed, border stays) | Reduced-contrast text + `aria-disabled` semantics | Opacity on the whole component (kills text contrast unpredictably over arbitrary backgrounds) |

Decision order when designing a new surface: (1) Does it overlap
arbitrary scrolling content? -> shadow at its elevation level + border.
(2) Is it one of many repeating items? -> border only. (3) Is it nested
inside another surface? -> tier only. (4) Is it a single placed feature?
-> elevation 1 + border. If none apply, it is page content: no
separation at all.

Dark-mode inversion: in dark, surface tier is primary everywhere
(lightness steps inset < surface < raised < overlay, Phase 1) and shadow
is support. A dark card in a list is `--bz-surface` on `--bz-bg` with a
hairline `--bz-border`; it does not need shadow to read as raised
because the tier step does the work. Shadow in dark exists to ground
overlays over scrims and arbitrary content, not to model light.

---

## 4. Shadow scale and elevation levels

### 4.1 Tokens and exact values

Five levels, 0–4. Each shadow is two layers: a tight contact layer
(grounds the surface) and a soft ambient layer (models distance).
Shadow colour is always a neutral ink, never a brand or semantic colour:
light theme uses the text-ink hue at low alpha; dark theme uses pure
black at higher alpha plus a 1px inset top highlight that simulates the
light catching the top edge (the only "lighting" cue dark mode gets,
since black shadows on near-black surfaces are otherwise invisible).

| Token | Light value | Dark value |
|---|---|---|
| `--bz-shadow-0` | `none` | `none` |
| `--bz-shadow-1` | `0 1px 2px rgb(23 32 28 / 0.06), 0 1px 3px rgb(23 32 28 / 0.08)` | `0 1px 2px rgb(0 0 0 / 0.40), inset 0 1px 0 rgb(255 255 255 / 0.04)` |
| `--bz-shadow-2` | `0 2px 4px rgb(23 32 28 / 0.06), 0 4px 12px rgb(23 32 28 / 0.10)` | `0 2px 6px rgb(0 0 0 / 0.45), inset 0 1px 0 rgb(255 255 255 / 0.05)` |
| `--bz-shadow-3` | `0 4px 8px rgb(23 32 28 / 0.08), 0 12px 32px rgb(23 32 28 / 0.14)` | `0 8px 24px rgb(0 0 0 / 0.55), inset 0 1px 0 rgb(255 255 255 / 0.06)` |
| `--bz-shadow-4` | `0 8px 16px rgb(23 32 28 / 0.10), 0 24px 64px rgb(23 32 28 / 0.20)` | `0 16px 48px rgb(0 0 0 / 0.65), inset 0 1px 0 rgb(255 255 255 / 0.07)` |
| `--bz-shadow-sticky-top` | `0 -2px 8px rgb(23 32 28 / 0.08)` | `0 -2px 12px rgb(0 0 0 / 0.50)` |
| `--bz-shadow-sticky-bottom` | `0 2px 8px rgb(23 32 28 / 0.08)` | `0 2px 12px rgb(0 0 0 / 0.50)` |

Notes:

- `--bz-shadow` (legacy name, kept) is redefined as exactly
  `--bz-shadow-3`. Its current values (`0 12px 32px rgb(15 23 42 /
  0.12)` light, `rgb(0 0 0 / 0.45)` dark) are close to level 3, so hosts
  who consumed it see no jump; components stop reading it directly and
  read their level token. The three divergent per-component fallbacks
  (`0.05`/`0.06`/`0.08` alpha variants) are deleted in migration —
  alias blocks carry the literal level value, body CSS carries no
  fallback (Phase 1 alias law).
- Sticky shadows are single-layer and single-direction: a bottom nav
  casts upward only (`--bz-shadow-sticky-top`), a header casts downward
  only (`--bz-shadow-sticky-bottom`). A full elevation-2 shadow on
  sticky chrome would paint a halo on the viewport-flush edge where
  nothing is behind it — wasted paint on every scroll frame.
- Drawer edge shadow: a side drawer uses `--bz-shadow-4` with the x
  offset signed toward the content via the direction sign token
  (Phase 1 RTL contract): `calc(var(--bz-dir-sign) * -16px) 0 48px …`
  is expressed by aliasing `--bz-shadow-4` and adding the signed contact
  layer in the drawer alias block; the exact drawer value is
  `calc(var(--bz-dir-sign) * -8px) 0 24px rgb(23 32 28 / 0.16)` light,
  `calc(var(--bz-dir-sign) * -8px) 0 24px rgb(0 0 0 / 0.60)` dark,
  replacing the current unsigned `-16px 0 48px` literal that points the
  wrong way in RTL.
- No coloured shadows, ever. The current teal button glow and red danger
  glow are removed: primary buttons are flat (fill + label carry the
  affordance), danger is flat (icon + word carry it). A coloured glow is
  decoration pretending to be elevation and it fails the honesty law on
  sale/danger surfaces.
- No inset shadows except the dark top highlight above and the selected
  ring (§6, which is a ring, not a shadow). Inset "pressed" shadows on
  buttons are banned; pressed state is transform (§5).

### 4.2 Elevation map

| Level | Token | Surfaces | Surface tier (dark) | z-band (interface to overlay seat) |
|---|---|---|---|---|
| 0 — page | `--bz-shadow-0` | Page background, sections, list/grid cards, cart lines, review cards, inputs, chips, badges, skeleton, footer | `--bz-bg` / `--bz-surface` / inset | base |
| 1 — placed | `--bz-shadow-1` | Single feature card, promo banner, price-summary panel on desktop, seller card when standalone (not in a list), express-checkout panel | `--bz-surface-raised` | base |
| 2 — sticky | `--bz-shadow-sticky-*` | market-header, mobile-bottom-nav, sticky add-to-cart / checkout bar, sticky filter bar | `--bz-surface-raised` | sticky chrome band |
| 3 — floating | `--bz-shadow-3` | Dropdown/menu, search suggestions, popover, tooltip, toast, floating action button if any, gallery zoom lens frame | `--bz-surface-overlay` | popover band; toast band above popover, below modal |
| 4 — modal | `--bz-shadow-4` | Drawer, bottom sheet, dialog, lightbox frame | `--bz-surface-overlay` | modal band, above scrim |

Invariants:

- Elevation and z-order never disagree: a level-3 surface is never
  rendered under a level-2 surface. If a menu opens from inside sticky
  chrome it is still level 3 and above the chrome.
- Nothing inside a card exceeds level 0. A dropdown opened from a card
  escapes the card (portal/overlay stack) and becomes level 3 at page
  level; it does not raise the card.
- At most one level-4 surface is visible at a time (overlay stack law);
  a toast (level 3) may coexist with it and stays below it visually
  even if it arrives later — arrival order does not promote a toast
  over a dialog the shopper is interacting with.
- Elevation is not importance. Price, discount, and stock never get
  elevation; a discount badge is level 0 on the media, separated by its
  fill and border, not by floating.

### 4.3 Dark-mode pairing

Every dark elevation pairs shadow with a tier step, because black shadow
alone on a dark page is nearly invisible:

- Level 1 dark: `--bz-surface-raised` + `--bz-shadow-1` (highlight edge
  does most of the work).
- Level 2 dark: `--bz-surface-raised` + sticky shadow + hairline
  `--bz-border` on the content-facing edge (mandatory in dark, optional
  in light).
- Level 3/4 dark: `--bz-surface-overlay` + shadow + hairline
  `--bz-border` on all edges (mandatory). The border is what guarantees
  the panel edge against a dark photo or dark page behind it.
- Light-mode level 3/4 also carry the hairline border; it costs nothing
  and keeps the geometry identical across themes, so theme switching
  never shifts layout by a pixel.

---

## 5. Hover and active elevation

Motion law (Phase 1): transform/opacity only; shadow animation banned;
paint feedback instant or <= 150ms and never on large surfaces;
reduced-motion end-state parity. Elevation change on hover is therefore
implemented without animating `box-shadow`:

- **Mechanism.** A hoverable placed surface (level 1 feature card,
  standalone seller card, promo banner) carries a pseudo-element layer
  behind it pre-painted with `--bz-shadow-2` at `opacity: 0`. On hover
  (pointer: fine only) the surface translates `translateY(-2px)` and the
  shadow layer fades to `opacity: 1`, both over the hover duration token
  (<= 150ms, ease-out). The shadow itself never interpolates; only
  opacity and transform move, both compositor-cheap.
- **List/grid cards (level 0) do not elevate on hover.** Product cards
  in a grid get border-colour change (`--bz-border` ->
  `--bz-border-strong`) and media treatment (§8.4) on hover, no
  translation, no shadow. Rationale: a grid where every card lifts is
  motion noise, the shadow layers for 20+ cards are exactly the
  large-soft-shadow cost §10 rations, and on touch devices hover does
  not exist so the design must not depend on it. The one exception: a
  product card rendered standalone (related-product hero slot, showcase
  detail) is level 1 and follows the placed-surface rule.
- **Buttons** never change elevation on hover or active. Hover is fill
  colour; active is `transform: translateY(1px)` for rectangular/pill
  buttons and `scale(0.97)` for icon-only circular buttons, duration
  <= 100ms, no shadow change. A button that grows a shadow on hover
  reads as a card.
- **Chips** (filter/category): hover is border-colour + surface tier;
  active/selected is §6. No translation — chips sit in rails where a
  2px lift would clip against the rail's overflow.
- **Menu items**: hover/active is surface tier (`--bz-surface-muted`)
  plus, for keyboard focus, the focus ring (§7). The panel's elevation
  does not change while open.
- **Sticky chrome** never changes elevation on scroll. The common
  "shadow appears after scrolling 4px" pattern is banned: it requires a
  scroll listener or intersection sentinel per component, paints a new
  shadow mid-scroll on low-end devices, and communicates nothing the
  shopper needs. Sticky chrome always carries its sticky shadow.
- **Reduced motion / L1 frugal:** translation and shadow-layer fade are
  removed; hover end state is border-colour/tier only, identical
  geometry. The pseudo-element shadow layer is not painted at all under
  reduced motion (no `opacity: 0` layer left compositing).
- **Touch:** all hover elevation is inside
  `@media (hover: hover) and (pointer: fine)`. Tap feedback is the
  active transform only, so a tap never leaves a stuck lifted state.

---

## 6. Selected state: ring, not elevation

Selection is geometry + icon + text, never elevation and never colour
alone (Phase 1 redundant-encoding law; two cues minimum for selection).

- **Ring construction.** Selected tile/chip/card/option draws an inset
  ring: `box-shadow: inset 0 0 0 2px var(--bz-primary)` layered over
  whatever elevation shadow the surface already has (level 0 in lists,
  so usually the ring is the only shadow). Inset, not outset, so the
  ring never clips against a rail/grid neighbour and never shifts
  layout. The unselected state draws `inset 0 0 0 1px
  var(--bz-border-strong)` where the boundary must be discoverable
  (variant tiles, delivery/payment options) or the plain hairline
  border elsewhere (filter chips), so selected vs unselected differs in
  both width (2px vs 1px) and colour — visible in greyscale and under
  every CVD simulation.
- **Second cue, mandatory.** Every selected surface also carries at
  least one of: check icon in a filled disc at a consistent corner
  (variant tile, delivery option, payment option, swatch), filled vs
  outline icon state (wishlist heart, rating star), weight change
  (600 vs 400) plus underline (tabs, pagination current page), or the
  word itself ("Selected", "Applied" on coupon). A ring alone is never
  shipped.
- **No elevation change.** Selected does not lift, does not gain shadow,
  does not translate. In a variant grid, the selected tile sitting
  higher than its neighbours would imply ranking the shopper did not
  choose.
- **Selected + focus** compose: inset selected ring plus the outset
  double focus ring (§7) — they occupy different bands (inside edge vs
  outside edge) and never merge into one thick ring.
- **Selected + error** (e.g. chosen delivery option becomes unavailable):
  error edge replaces the ring colour with the danger text token at the
  same 2px inset geometry, check disc is replaced by the warning/danger
  icon, and text states the problem. Geometry stays; meaning changes
  through icon + word, not through a new shape.
- **Disabled + selected** (out-of-stock variant previously chosen): ring
  stays at 2px but in `--bz-border-strong`, check disc becomes outline,
  label gains "(out of stock)" text. The shopper can still see what they
  had chosen; the surface flattens to level 0 if it was level 1.

---

## 7. Focus ring geometry interface (seat 7 owns the detail)

This seat reserves the geometry so elevation and focus never fight;
seat 7 specifies colours, offsets per component, and `:focus-visible`
policy.

- Focus is a **double ring outside the surface**: inner band 2px in the
  surface colour (creates separation from any fill), outer band 2px in
  `--bz-focus-ring`, total outset extent 4px from the border edge,
  following the surface's radius (ring radius = surface radius + offset,
  handled by `outline` + `outline-offset` or an outset `box-shadow`
  pair; seat 7 picks the mechanism per component, geometry identical).
- Focus ring is **never shadow-only** and never the elevation shadow
  recoloured. It composes over any elevation level: a focused button
  inside a level-4 dialog shows dialog shadow + focus ring, both.
- Containers that clip (`overflow: hidden` on media wrappers, rails)
  must leave >= 4px clearance for the ring of any focusable child, or
  the child moves its ring inset (seat 7 exception list). A clipped
  focus ring is a defect equal to no focus ring.
- Focus never changes elevation, radius, or border width. The ring is
  pure addition outside the box; layout does not move when focus lands.
- Forced-colors: focus is `outline: 3px solid Highlight` with
  `outline-offset: 2px` (§10 table), replacing the double ring, which
  the UA would flatten anyway.

---

## 8. Image and media corner treatment

### 8.1 Media wrapper owns the clip

The media wrapper (not the card) carries `overflow: hidden` and the
radius; the `<img>` itself has `border-radius: 0`. Reasons: the card
must not clip focus rings of footer buttons or the selected check disc
overlapping the media corner; the wrapper clipping also clips the
image's own corners during hover scale (§8.4) without touching card
geometry. Aspect-ratio is reserved on the wrapper (Phase 1 image
discipline) so radius geometry is stable before the image loads — a
skeleton and its loaded card have identical corners.

### 8.2 Nested corner formula

When media is inset inside a padded container, inner radius =
outer radius − padding, floored at `--bz-radius-xs`:

```
--_media-radius: max(var(--bz-radius-xs), calc(var(--bz-radius-md) - 8px));
```

Worked cases: card md (12) with 8px media inset -> media radius 4 (xs).
Gallery stage lg (16) with 4px inset thumb rail -> thumbs 12 would be
md, but thumbs <= 96px take sm (8) per §1.2 — the size rule wins over
the formula when they disagree, because a small element with a large
radius reads as a pill. Menu items (§1.2) are the other documented
exception. Every other nesting uses the formula, written once in the
component alias block; no other radius arithmetic is permitted.

### 8.3 Full-bleed media in cards

Product-card and promo media that touch the card edge: top corners
`--bz-radius-md` (matching the card), bottom corners `0`, hairline
border on the wrapper's bottom edge only if the image can be white on
white (product photos: yes, always; promo art with a designed
background: no). Badges overlaid on media sit 8px from the media edges;
a flush discount badge in the top-inline-start corner may square its
media-touching corner to `--bz-radius-sm` so it hugs the card corner
without a gap — the only asymmetric radius in the system besides
sheets/drawers, and it mirrors logically in RTL.

### 8.4 Hover and loading

- Hover zoom on product media: `transform: scale(1.04)` on the img
  inside the clipping wrapper, <= 200ms, pointer-fine only, removed
  under reduced motion. The wrapper radius never changes; the image
  scaling under a fixed rounded clip is the whole effect. No shadow is
  added to media on hover.
- Loading: wrapper background is `--bz-surface-muted` (skeleton tier,
  §9) so the corner geometry reads before decode; failed image renders
  the no-photo art (custom SVG) on the same tier with the same radius
  and keeps the hairline border, per Phase 1 honesty rule.
- Video/poster frames, 360 viewers, and gallery stage: `--bz-radius-lg`
  wrapper; full-screen lightbox media: radius `0` (§1.3).
- Avatar/logo discs: `--bz-radius-round` wrapper with hairline border;
  a non-square seller logo goes in a `--bz-radius-sm` tile with
  `object-fit: contain` on `--bz-surface`, never cropped into a circle.

---

## 9. Skeleton surface treatment

- Skeleton shapes are `--bz-surface-muted` on the page/card tier they
  replace, level 0, no border, no shadow, radius exactly matching the
  replaced content: media block `--bz-radius-md` top / `0` bottom in a
  product card (or sm when inset), title bars `--bz-radius-xs`, price
  bar `--bz-radius-xs`, button block `--bz-radius-md` (or pill where
  the real button is pill), avatar circle `--bz-radius-round`, chip
  `--bz-radius-pill`.
- A skeleton card has the card's radius and padding but **no border and
  no shadow**: it must read as "content arriving", not as an empty
  tappable card. The one exception is a skeleton inside an already-
  bordered panel (price-summary loading), where the panel keeps its
  border and only the inner bars are skeleton.
- Shimmer is a transform-translated overlay gradient inside the clipped
  skeleton shape (Phase 1: converted from background-position), one
  infinite animation per viewport, paused offscreen and on hidden
  document, static (plain muted tier) at L1 frugal and below and under
  reduced motion. The shimmer overlay inherits the shape radius via the
  same clipping wrapper rule as media (§8.1).
- Skeleton geometry must match loaded geometry to the pixel (same
  radius, same reserved aspect-ratio) so content arrival causes no
  corner or layout shift.

---

## 10. Forced-colors fallbacks per elevation level

In forced-colors mode the UA removes shadows and forces system colours.
Every component carries a `@media (forced-colors: active)` block
(Phase 1); for elevation, the rule is: **whatever the shadow meant, a
border now says.**

| Level | Normal meaning | Forced-colors replacement |
|---|---|---|
| 0 — page/list card | Border separation | `border: 1px solid CanvasText` on cards/tiles that had `--bz-border`; dividers `1px solid CanvasText`; skeleton shapes get `border: 1px dashed CanvasText` with no fill distinction, so "loading" still reads as placeholder, not as empty card |
| 1 — placed | Shadow + border | `box-shadow: none; border: 1px solid CanvasText` — placed vs list card distinction is intentionally dropped; both are simply bounded regions, which is all the information forced-colors users need |
| 2 — sticky | Directional shadow over scroll | `border-block-end: 1px solid CanvasText` (header) / `border-block-start: 1px solid CanvasText` (bottom nav, sticky CTA); surface `Canvas`, text `CanvasText`. The border is what stops scrolling content visually merging into the chrome |
| 3 — floating | Shadow over arbitrary content | `border: 1px solid CanvasText; background: Canvas; color: CanvasText`. Menus additionally: current/hover item `background: Highlight; color: HighlightText`. Toast: border plus its semantic icon and word (already mandatory) — no colour reliance |
| 4 — modal | Shadow + scrim | `border: 2px solid CanvasText; background: Canvas`. The 2px weight (vs 1px at level 3) preserves the modal-above-popover hierarchy in pure geometry. Scrim is not relied on; if the UA keeps it, fine, the border carries the meaning alone |
| Selected (any level) | Inset 2px primary ring + check | `outline: 2px solid Highlight; outline-offset: -2px` (inset geometry preserved) plus the check icon, which inherits `CanvasText`/`HighlightText`. Never `forced-color-adjust: none` to keep the teal ring |
| Focus (any level) | Double ring | `outline: 3px solid Highlight; outline-offset: 2px` (§7). Selected inset + focus outset remain distinguishable by position and weight |
| Error edge | 2px danger inset ring + icon + text | `outline: 2px solid CanvasText; outline-offset: -2px` plus danger icon and error text; error vs selected is carried by icon + words, since both outlines may render similarly — which is exactly why §6 forbids ring-only meaning |
| Media / thumbnail | Hairline border | `border: 1px solid CanvasText` retained (product art itself is exempt from colour forcing only with border + name, Phase 1); swatch discs keep their disc colour with border + name, the one `forced-color-adjust: none` exception alongside product art |
| Disabled | Flattened tier | `color: GrayText; border-color: GrayText`; shadow already absent |

Radius is unchanged in forced-colors: corners are geometry, not colour,
and the UA preserves them.

---

## 11. Performance rules

Low-end law: degradation removes cost, never access. Shadows are paint
cost, and large soft shadows over scrolling content are the most
expensive paint in this system.

1. **List rationing.** Repeating items (product grid/list, cart lines,
   review list, QA list, category rail, order timeline rows) are level
   0: border + tier only, zero shadow paint per item, at every
   capability level including L0 full. This is not a degradation; it is
   the design. A page may carry at most **3 shadowed surfaces in the
   initial viewport** outside sticky chrome and overlays (typically:
   promo banner, one feature card, price-summary). The showcase and
   host recipe state this budget; CI screenshot review counts it.
2. **Blur radius caps.** Ambient blur never exceeds the token values
   (§4.1): 32px at level 3, 64px at level 4, and level 4 exists only
   over a scrim where the page behind is not scrolling. No component
   invents a larger blur. Sticky shadows cap at 8px blur (12px dark)
   because they repaint against scrolling content every frame.
3. **No shadow animation, no shadow on scroll.** `transition:
   box-shadow` and keyframed shadow are banned (Phase 1 property
   allowlist). Hover elevation uses the pre-painted opacity layer (§5),
   pointer-fine only, so touch scrolling never pays for it. Sticky
   shadow is static (§5); no scroll-linked shadow toggling.
4. **No `backdrop-filter`, ever** (Phase 1). Sticky chrome and overlays
   are solid surfaces. Translucent surfaces that would need blur to
   stay readable are banned for the same reason.
5. **Transform-only hover.** Hover/active motion is `translateY` /
   `scale` / `opacity` only. No width/height/top/left animation, no
   border-width animation, no radius animation.
6. **Shadow layers are not promoted.** No `will-change: box-shadow`
   (it does not composite) and no `will-change: transform` left on
   resting cards; the hover layer (§5) exists only on placed surfaces,
   at most a handful per page, never on list items.
7. **Capability ladder.** L1 frugal and below: hover shadow layers not
   painted, skeleton shimmer static (§9), sticky shadow unchanged (it
   is separation, not decoration — removing it would merge chrome into
   content). L2/L3: same geometry; elevation never degrades because
   level 0 lists already cost nothing and overlays are user-summoned.
   What degrades is animation and imagery (Phase 1 loss order), never
   the ability to tell a dialog from the page.
8. **Dark highlight is free.** The inset 1px highlight in dark shadows
   is part of the same `box-shadow` paint; it adds no layer. It is
   never implemented as a separate pseudo-element.

### Validator rules (Phase 3 CI, stated here so appliers build to them)

- Raw `border-radius` values outside the alias block: fail. Allowed
  forms in body CSS: alias references, `0`, `50%` via alias, the §8.2
  nested formula in the alias block.
- Raw `box-shadow` values outside the alias block: fail, except the
  selected/focus ring constructions (§6, §7) which reference colour
  tokens. Coloured shadow (any non-neutral, non-token colour in a
  shadow): fail.
- `backdrop-filter`, `transition: box-shadow`, `transition: all`,
  shadow in `@keyframes`: fail.
- Missing `forced-colors` block in any component: fail (Phase 1).
- `--bz-radius` / `--bz-shadow` read directly in component body CSS
  after migration: fail (legacy names are host-facing only).

---

## 12. Usage table by component family

| Family (components) | Radius | Border | Elevation | Hover / active | Selected | Forced-colors |
|---|---|---|---|---|---|---|
| Header / footer chrome (market-header, market-footer) | 0 flush; search field pill | Hairline on content edge | 2 sticky (header); 0 (footer) | Nav link underline; no lift | Current section: weight + underline | §10 level 2 |
| Bottom nav / sticky CTA (mobile-bottom-nav) | 0 flush (lg if floated) | Hairline top | 2 sticky-top shadow | Active tab icon fill + label weight | Filled icon + weight + label (never colour alone) | Border-block-start; current tab Highlight text |
| Product card (product-card) | md; media md-top/0-bottom | Hairline; media bottom hairline | 0 in grid; 1 standalone | Grid: border-strong + media scale; standalone: §5 lift | n/a (wishlist heart fill is its state) | 1px CanvasText |
| Category rail / chips (category-rail, filter chips) | pill | Hairline strong unselected | 0 | Tier + border colour | §6 ring 2px + check or weight | Highlight inset outline |
| Search (search-bar) | pill field; suggestions lg panel, sm items | Strong hairline field; hairline panel | Field 0; suggestions 3 | Item tier | Highlighted item tier + ring for keyboard | Panel CanvasText border; item Highlight |
| Gallery (image-gallery) | Stage lg; thumbs sm/md; arrows round | Hairline stage + thumbs | Stage 0 (1 if standalone hero); lightbox 4 | Media scale; thumb border | Current thumb §6 ring + position label ("3 of 8") | Thumb Highlight outline |
| Price / rating (price-tag, rating-stars) | Badge pill; stars n/a | Badge none (fill) or hairline | 0 | None | n/a | Badge border CanvasText; stars CanvasText stroke, filled vs outline shape |
| Variant / delivery / payment pickers (variant-picker, delivery-options, payment-picker) | Tile sm (swatch) / md (option row); disc round | Strong hairline unselected | 0 | Border colour | §6 ring + check disc + weight | Highlight inset + check |
| Quantity (quantity-stepper) | Track pill; buttons round-in-track or sm | Strong hairline track | 0 | Button tier; active scale | n/a | ButtonBorder; disabled GrayText |
| Cart (cart-drawer, cart-line-item) | Drawer sheet leading; line md or divider row; thumb sm | Hairline lines | Drawer 4; lines 0 | Line none; remove button tier | n/a | Drawer 2px CanvasText |
| Forms (address-form, otp-input, coupon-box, sort-select) | Input md; OTP sm; select menu lg/sm | Strong hairline; error 2px inset danger | Inputs 0; menu 3 | Border colour; menu item tier | Chosen option check + weight | Error outline + icon + text (§10) |
| Filter (filter-panel) | Rail lg; sheet sheet-top; checkbox xs | Hairline panel; strong checkbox | Rail 0/1; sheet 4 | Row tier | Checkbox fill + check; chip §6 | Highlight check; sheet 2px border |
| Reviews / QA / seller (review-card, qa-item, seller-card) | md; avatar round; photo thumb sm | Hairline | 0 in list; seller standalone 1 | Helpful button tier | Helpful voted: fill + weight + count | 1px CanvasText |
| Summary / timeline (price-summary, order-timeline, pagination-bar, breadcrumb-trail) | Panel md; node round; page btn sm | Hairline panel; timeline rail hairline | Summary 1 desktop / 0 mobile stacked; rest 0 | Page btn tier | Current page ring + weight; reached step check + word | CanvasText borders; current Highlight |
| Promo / countdown / empty (promo-banner, flash-sale-countdown, empty-state) | Banner lg; timer tiles sm; empty xl | Hairline banner | Banner 1; empty 0 (tier only) | Banner §5 lift if linked | n/a | 1px CanvasText; countdown digits CanvasText |
| Toast (toast-stack) | md | Hairline | 3 | None (dismiss button tier) | n/a | 1px CanvasText + icon + word |
| Skeleton (skeleton-card) | Matches replaced content (§9) | None | 0 | None | n/a | Dashed CanvasText |

---

## 13. Migration notes for Phase 3 appliers

- Token additions: `--bz-radius-{xs,sm,md,lg,xl,sheet,pill,round}`,
  `--bz-border-width-{hairline,emphasis,strong}`,
  `--bz-shadow-{0,1,2,3,4,sticky-top,sticky-bottom}`. Counted against
  the Phase 1 semantic cap (~50, hard cap 52): radius 8 + border-width
  3 + shadow 7 = 18 of the budget. If the cap binds, the first cuts are
  `--bz-radius-xl` (fold into lg) and `--bz-shadow-0` (write `none` in
  alias blocks); `--bz-radius-sheet`, the sticky pair, and levels 1–4
  are load-bearing and cut last. Legacy `--bz-radius` and `--bz-shadow`
  remain defined (md / level 3) and do not count as new.
- Every current raw value maps: `4px`->xs, `5/6px`->xs or sm by §1.2
  family, `8px`->sm, `9/10px`->md (inputs/cards) or sm (dense), `12px`->md,
  `999px`->pill, `50%`->round, `calc(radius − 4px)`->§8.2 formula or sm.
  Coloured glows delete outright. The 13 shadow values map to levels
  1–4 / sticky by surface role (§4.2), not by nearest alpha.
- Alias-block literals carry light values; the dark media-query override
  in the same block carries dark shadow values (§4.1) — radius and
  border-width are theme-invariant and appear once.
- This spec does not set z-index values, focus colours, surface tier
  hexes, or motion durations; it fixes the geometry those seats plug
  into (§4.2 z-bands, §7 ring extent, §5 duration ceilings).
