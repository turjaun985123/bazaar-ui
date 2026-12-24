# BazaarUI — Mobile bottom navigation (`bz-mobile-bottom-nav`)

Phase 2 design specification, designer seat 28 of 100. Design spec only;
no product code is changed by this document. Zero emoji anywhere in this
spec or in the component it describes: every glyph is a custom icon from
the delivered icon registry, referenced by key only, or real text.

Sources, in precedence order where they conflict:

1. `docs/redesign/research-integration.md` — Phase 1 law (mobile bottom
   navigation depth, badge grammar, API grammar, event grammar, touch,
   keyboard, honesty).
2. `docs/redesign/design-integration.md` — Phase 2 coordinator rulings
   (canonical colour source, cart RTL flip, `categories` key naming).
3. Foundation specs: `spacing-layout.md` (geometry), `colour-light.md`
   and `colour-dark-cvd.md` (canonical colour token values — token names
   only are used here, never hex), `typography.md`, `motion.md`,
   `focus-forced-colors.md`, `radius-shadow-elevation.md`,
   `badges-chips.md`, `buttons.md`.
4. Icon specs: `icons-core-nav.md` (the five outline keys and their
   filled variants), `icons-filled-media.md` (filled construction),
   `icon-geometry-logo.md` (geometry, flip registry, fallback).

Conflicts found between these sources, and the interim ruling this spec
applies, are collected in section 14. Nothing in section 14 is hidden:
each item names the seats involved and what the audit seats must settle.

## 0. Laws this component enforces

1. **Canonical five, fixed order.** Home, Categories, Cart, Wishlist,
   Account. Wishlist is fourth so Account keeps the terminal slot. No
   raised centre action, no sixth item, no seller chat, no notifications
   in this bar; those live elsewhere (Phase 1). Slot identity is stable
   across signed-in and signed-out states: the Account slot never becomes
   a different destination, only its label, href and dot may change.
2. **No data defaults.** Absent or invalid `items` renders the empty,
   loading or error state of section 8 — never a demo five, never
   English labels invented by the component. The shipped component's
   built-in default items are deleted in the apply phase. Only
   presentational defaults exist (`mode="contained"`, motion/theme
   inheritance).
3. **Controlled state.** The host owns `value` (current destination),
   badge data and suppression. Activating an item emits a cancelable
   event and, for anchors, lets the browser or host router navigate; the
   component never sets its own active state. The shipped component's
   self-activation on click is removed.
4. **Active is never colour-only.** Active = primary-soft pill + filled
   icon variant + label weight step + `aria-current="page"`. Any one
   cue may be removed by forced-colors, greyscale or CVD simulation
   without losing the state.
5. **Labels always visible.** Icon-only bottom navigation is banned at
   every width, text scale and density. Hiding labels to save space is
   a defect, not a variant.
6. **One sticky bar at a time.** This bar is the lowest-priority
   claimant in the one-sticky-bar protocol (section 9). A buy bar,
   place-order bar or compare tray replaces it; two fixed bottom bars
   never co-render.
7. **Hide-on-scroll is off by default.** It exists only as an explicit
   host opt-in for long browse feeds (section 9.4). Absent the
   attribute, the bar never moves on scroll.
8. **Honesty.** Badge counts are exact host data or absent. The
   component invents no count, no urgency, no deadline and no
   destination. Invalid badge data renders nothing and claims nothing.
9. **Render once, patch in place.** Badge, value and item updates patch
   existing nodes by item id; focused nodes survive updates. Full
   innerHTML re-render on state change is banned for this component.

## 1. Destinations and icon keys

### 1.1 The canonical five

| Slot | Item `id` | Destination | Outline key | Active (filled) key | Badge kind allowed |
|---|---|---|---|---|---|
| 1 | `home` | Home | `home` | `home-fill` | none, ever |
| 2 | `categories` | Categories | `categories` | `categories-fill` | none, ever |
| 3 | `cart` | Cart | `cart` | `cart-fill` | count only |
| 4 | `wishlist` | Wishlist | `heart` | `heart-fill` | dot only |
| 5 | `account` | Account | `user` | `user-fill` | dot only |

Key facts from the delivered icon specs, binding here:

- There is no `wishlist` icon key and no `account` icon key; the glyphs
  are `heart` and `user` (icons-core-nav section 0). Item ids and icon
  keys are different namespaces and must not be conflated in fixtures.
- `categories` is the 2x2 rounded-grid key. There is no
  `categories-grid` key (design-integration ruling R2).
- The five filled keys are on the closed filled allowlist and keep
  identical silhouettes to their outlines (icons-filled-media section
  0.2): `home-fill` keeps the peak and a knocked-out door,
  `categories-fill` keeps the negative cross, `cart-fill` keeps handle
  and wheel dots outside the solid basket, `heart-fill` is the solid
  lobed point, `user-fill` is solid head and shoulders with the gap
  band retained. Filled silhouettes are canonical for both states; the
  applier copies path data from the manifest, never redraws.
- Icons render at 24px in a 24x24 wrapper, stroke 1.8, `currentColor`,
  `aria-hidden="true"`, `focusable="false"`, no title, no role. The
  accessible name lives on the control (visible label plus the
  visually-hidden badge phrase, section 5.3).
- RTL flip registry: `cart` and `cart-fill` flip in RTL
  (design-integration ruling R1, superseding the Phase 1 never-flip
  directive). `home`, `categories`, `heart`, `user` and their filled
  variants keep. The flip is applied by the shared icon helper's flip
  set, never by a per-component `[dir=rtl]` transform written here.

### 1.2 Omission and rejection

- The host may omit destinations down to three items. Omitted slots
  collapse; remaining items keep canonical relative order and share the
  bar equally. Account, when present, is always last; Home, when
  present, is always first.
- More than five items, duplicate ids, an unknown id, or items out of
  canonical order are host contract violations. Rendering rule (never
  crash, never invent): unknown-id and duplicate items are dropped,
  the first occurrence of an id wins, and order is normalised to
  canonical order. The validator fails fixtures that rely on this
  normalisation; it is a safety net, not an API.
- Fewer than three valid items after normalisation renders the empty
  state (section 8.4), not a two-item bar. A bottom bar with one or two
  destinations is a different pattern and is not this component.
- Item identity is the `id`, echoed unlocalised in every event payload.
  Labels are host copy and may be any language; ids never localise.

### 1.3 Icon key in the item schema

The item schema carries an optional `icon` field (Phase 1 item schema:
id, label, icon key, href, badge). Rules:

- `icon` absent: the canonical outline key for the id is used, and the
  filled key is derived for the active state. This is a mechanical
  presentational derivation from a closed table, not a data default.
- `icon` present and equal to the canonical key for the id: accepted.
- `icon` present and anything else — a different registry key, an
  unknown key, a URL, markup, or a text glyph: the item still renders
  (the destination must not vanish), the glyph falls back to the
  generic fallback icon from icon-geometry-logo section 8, and the
  validator fails the fixture. Hosts never pass raw SVG, path data or
  emoji; there is no code path that injects host markup as an icon.
- The active filled variant is always derived from the canonical table,
  never host-supplied. A host cannot request a filled inactive icon or
  an outline active icon; fill means current destination here, nothing
  else. In particular the Wishlist slot does not use `heart-fill` to
  mean "has saved items" — that meaning belongs to product-card
  wishlist toggles. In this bar, filled heart means only "you are on
  the Wishlist destination", and the dot carries the attention signal.

## 2. Anatomy and exact geometry

All measurements are from `spacing-layout.md` section 6.2 and 6.4
unless a conflict ruling in section 14 says otherwise. Spacing values
come from the `--bz-space-*` scale; the only literals permitted are the
named exceptions of spacing-layout section 1.4 (1px borders, 2px
optical nudge, control heights, safe-area `env()` inside `calc()`).

### 2.1 Portrait bar (the default form)

```text
+------------------------------------------------------------------+
|  bar: --bz-surface-raised, 1px --bz-border top hairline,         |
|       --bz-shadow-sticky-top, radius 0 (viewport-flush)          |
|  +------------+------------+------------+------------+--------+  |
|  |  ( pill )  |            |            |            |        |  |
|  |   [icon]   |   [icon]   |   [icon]   |   [icon]   | [icon] |  |
|  |   label    |   label    |   label    |   label    | label  |  |
|  +------------+------------+------------+------------+--------+  |
|  safe-area inset zone: padding only, never target space          |
+------------------------------------------------------------------+
   item slot: flex 1 1 0, min-block-size 56px
   bar content block size: 64px = 4 + 56 + 4, plus safe-area inset
```

| Element | Exact geometry |
|---|---|
| Bar content block size | 64px, plus `env(safe-area-inset-bottom)` in fixed mode (section 2.4) |
| Bar block padding | `--bz-space-2` (4px) block-start; block-end `calc(var(--bz-space-2) + env(safe-area-inset-bottom, 0px))` in fixed mode, `--bz-space-2` in contained mode |
| Bar inline padding | `max(env(safe-area-inset-left, 0px), env(safe-area-inset-right, 0px))` in fixed mode (symmetric notch rule, spacing-layout section 7); `0` in contained mode. No page gutter is re-applied: the bar is full-bleed chrome |
| Item slot | `flex: 1 1 0`, `min-inline-size: 0`, `min-block-size: 56px`; at a 320px viewport with five items each slot is exactly 64px inline |
| Item content stack | column, centred both axes: icon wrapper 24x24, gap `--bz-space-1` (2px), label box min-block-size 18px; total 44px centred in the 56px slot (6px clear above icon, 6px below label box) |
| Icon wrapper | 24x24, `position: relative`, `flex: none`; badge anchors here (section 5) |
| Label | single line, `padding-inline: var(--bz-space-1)` (2px), max-inline-size 100%, ellipsis on overflow (section 6.3) |
| Active pill | absolutely positioned behind icon+label, inset `--bz-space-2` (4px) from all slot edges, radius `--bz-radius-pill`; at 320px/five items the pill is 56x48px |
| Top hairline | 1px solid `--bz-border` on the content-facing edge (`border-block-start`) |
| Shadow | `--bz-shadow-sticky-top` (elevation level 2, single upward layer). Contained mode keeps the same shadow so the showcase specimen reads as the production chrome |
| Radius | `0` on every corner. The floating variant mentioned in radius-shadow-elevation is not shipped: no host attribute selects it, and appliers must not add one without a new ruling |

The 52px figure in the Phase 1 touch law is the navigation target
floor, token `--bz-control-h-nav` (`max(44px, 3.25rem)`), not the bar
height. The 56px slot exceeds that floor; the 64px bar is the spacing
spec's exact chrome height and is what the published clearance token
carries. Appliers must not shrink the bar to 52px. See conflict C1.

Target size proof: slot block size 56px is above the 52px nav floor;
slot inline size is 64px at 320px/five items, wider with fewer items
or a wider viewport, and stays above the 44px absolute floor down to a
220px inline size, below which the shell, not this component, is out of
spec. Adjacent slots share edges with no gap: this is a segmented
chrome bar, the documented exception to the 8px target-separation rule,
and hit areas never overlap because each slot is one control.

### 2.2 Density and text scaling

- Density: never compact. `data-density="compact"` on any ancestor has
  no effect inside this component (spacing-layout section 8 lists
  bottom nav under "never compact"). The validator checks that no
  compact rule reaches the bar.
- Text scaling: every height above is a minimum. At 130% and 200% text
  scale the label box and slot grow in rem, the bar grows with them,
  labels stay visible on one line, and the published clearance token is
  recomputed by the shell from the measured bar (section 9.2). A fixed
  pixel `height` anywhere in the bar is a validator failure.
- The reserved Bangla label box (18px at default root) is reserved in
  both languages, so toggling English/Bangla never changes bar height
  at the same text scale.

### 2.3 Landscape compact row (fixed mode only)

Phase 1 requires a landscape compact row; spacing-layout permits the
`orientation` media feature for exactly this component. Rules:

- Applies only when `mode="fixed"` and the viewport is landscape. In
  practice this is a phone in landscape, because fixed mode is hidden
  where header navigation takes over (section 7). Contained mode never
  switches form: a showcase specimen on a landscape desktop keeps the
  portrait anatomy.
- Item content becomes a row: icon wrapper 24x24, gap `--bz-space-2`
  (4px), label on the same baseline row, stack centred in the slot.
- Slot `min-block-size` becomes `--bz-control-h-nav` (52px); bar
  content block size becomes 52px plus safe-area inset, block padding
  `0` block-start and `env(safe-area-inset-bottom, 0px)` block-end.
  This is the one form where the bar itself is 52px, because the label
  no longer stacks under the icon.
- Active pill inset stays `--bz-space-2` (4px); pill block size is
  therefore 44px at default scale.
- Badge anchoring is unchanged (icon wrapper, section 5).
- The shell clearance token follows the measured bar height, so
  entering landscape shrinks clearance by 12px in the same frame; no
  animated height change.
- Labels still truncate with ellipsis as a last resort; at 568px
  landscape width each of five slots is about 113px, which fits icon,
  gap and the canonical labels without truncation in both languages.

### 2.4 Safe-area contract

- Fixed mode requires the host document to declare
  `viewport-fit=cover`. Without it the insets compute to 0 and the bar
  still works, flush to the viewport edge; the showcase and Patterns
  recipes include the meta (spacing-layout section 7).
- Bottom inset is padding inside the bar, below the slots. No
  interactive element ever sits inside an inset zone; the slot hit area
  ends where the inset padding begins.
- Inline insets use the symmetric rule: both inline paddings take the
  larger of the left and right insets, so logical properties never need
  direction branching and RTL cannot put the notch padding on the wrong
  side. The cost is a few pixels on the non-notch side; the benefit is
  that slot order, badge anchoring and focus geometry are identical in
  LTR and RTL.
- Contained mode applies no safe-area padding at all. A contained bar
  inside a host frame that itself clears the inset must not double-pad.
- The published height token includes the inset exactly
  (section 9.2), so shell clearance math is never approximate.

## 3. Colour and token usage

Token names only. Literal values live in the component's single alias
block, copied from the canonical tables in `colour-light.md` and
`colour-dark-cvd.md`; body CSS references private aliases with no
fallbacks (Phase 1 token architecture). No hex appears in this spec and
no hex may appear in the component outside the alias block.

| Part | Token | Notes |
|---|---|---|
| Bar background | `--bz-surface-raised` | Elevation level 2 pairing (radius-shadow-elevation section 4.2) |
| Top hairline | `--bz-border` | Decorative separation; the shadow is the primary edge cue in light, hairline mandatory in dark |
| Shadow | `--bz-shadow-sticky-top` | Single upward layer, level 2 |
| Inactive icon + label | `--bz-text-muted` | Secondary text; passes 4.5:1 on every surface tier by canonical value, so no special case on raised |
| Active pill background | `--bz-primary-soft` | Named in colour-light as the nav active pill surface |
| Active icon + label | `--bz-primary-text` | On primary-soft; declared pair in the canonical matrix |
| Hover (inactive, fine pointer) | background `--bz-surface-muted`, text `--bz-text` | Pill-shaped hover wash with the same inset and radius as the active pill, so hover previews the active geometry without claiming it |
| Hover (active) | pill and text unchanged | Hover never restyles the current destination into looking unselected |
| Pressed (inactive) | background `--bz-surface-inset`, text `--bz-text` | Paint only, no transform, no inset shadow |
| Pressed (active) | unchanged | Re-tapping the current destination is a no-op (section 10.3) |
| Count and dot badge fill | `--bz-primary` | Canonical colour ruling; see conflict C3 |
| Badge text | `--bz-on-primary` | Declared pair with primary in both themes |
| Badge separation ring | `--bz-surface-raised` | The bar surface behind the badge, so the badge reads as punched out of the bar; 2px ring per badges-chips geometry |
| Focus ring | `--bz-focus-ring` outer band, `--bz-focus-inner` inner band | Double-ring construction, section 11.3; token-name conflict C5 |
| Disabled item | label/icon `--bz-text-muted` on `--bz-surface-muted` slot wash, reason in `--bz-text` | No opacity as a state signal, ever |
| Skeleton blocks | `--bz-surface-inset` on the bar surface | Decorative, aria-hidden |
| Error text | `--bz-danger-text` with `--bz-danger-tint` wash if a wash is used | Error is words plus icon key `error-cross` if an icon is shown; never colour alone |

Banned in this component: `--bz-accent` (marigold is stars only; the
shipped component's marigold badge migrates to primary), `--bz-sale`
and `--bz-on-sale` (sale colour is for price claims; a cart count is
not a sale), `--bz-saved` for the active heart (fill plus pill carry
the state; saved violet would claim a saved-state meaning the bar does
not own), any `--bz-p-*` primitive, any category tint, and any
opacity-dimmed text.

Dark theme: the same token names with dark canonical values. Elevation
is by the lightness ladder plus the mandatory hairline; the active pill
is the dark primary-soft tint with primary-text on it; badge fill is
dark primary with dark on-primary ink (white text on a dark-theme fill
is banned by colour-dark-cvd). Theme precedence is the library rule:
`theme` attribute on the host element, then host `--bz-*` tokens, then
OS `prefers-color-scheme`. A standalone bar with no host tokens renders
correctly in both OS themes from its alias block alone.

## 4. Typography

| Element | Role | Size | Weight | Line-height |
|---|---|---|---|---|
| Item label, Latin | `nav-label` | 0.6875rem (11px) floor | 600 inactive, 700 active | 1.30, reserved box 18px |
| Item label, Bangla | `nav-label` Bangla step | 0.75rem (12px), floor 0.6875rem | 400 inactive, 700 active | 1.45, reserved box 18px |
| Badge count | `badge` | 0.6875rem (11px) in both languages | 700 | 1, tabular numerals |

Rules:

- The Bangla weight step is 400 to 700, never 500/600-dependent,
  because many Bangla faces ship only those weights (typography
  section 4.5). Latin keeps 600 to 700. Hierarchy never depends on a
  500-vs-600 difference in either language.
- Letter-spacing `+0.02em` on Latin labels and badge digits; reset to
  `0` under `:lang(bn)`. No uppercase transform in either language.
- Font stack is the system stack with Bangla faces structurally
  appended, per typography section 2; the component reads the host font
  token and never overrides the Bangla tail.
- Badge digits are Latin tabular numerals in both languages
  (badges-chips section 2). The exact count in the accessible name
  follows the host numeral setting; the visual badge does not.
- Labels are host copy. Canonical short Bangla labels were not
  delivered by the foundation seats (conflict C9); the host copy table
  owns them, designed against the 320px/five-slot fit test in
  section 13. If a label does not fit, the host shortens the label;
  the component never shrinks below the floor, wraps to two lines, or
  drops the label.

## 5. Badge grammar

One badge per item maximum, count xor dot, anchored to the icon
wrapper. This is the shared header/bottom-nav/compare-tray grammar from
one host source: the same host value feeds the header cart badge and
this bar's cart badge, and the two must never disagree. On mobile the
header keeps logo, search and bell only, so this bar is the single
visible badge surface for cart, wishlist and account; the grammar is
still shared so tablet and desktop headers agree with it.

### 5.1 Which item may carry which badge

| Item | Count | Dot | Rationale |
|---|---|---|---|
| `home` | banned | banned | Home has no quantity and no unread state |
| `categories` | banned | banned | Browsing is not an inbox |
| `cart` | yes, total units | banned | A known count is never downgraded to a dot to hide volume |
| `wishlist` | banned in this bar | yes | Dot only here; the header wishlist may carry the distinct-entries count on larger viewports |
| `account` | banned | yes | Attention signal only; the account surface states what needs action |

A badge that violates this table is suppressed at render and flagged by
the validator in fixtures. If both a count and a dot somehow arrive for
one item, the count wins and the dot is suppressed (badges-chips cap
rule), and the fixture is flagged.

### 5.2 Count badge states (cart)

| Host value | Visual | Accessible name |
|---|---|---|
| Badge absent / `null` | nothing | plain label; count is unknown and the name claims nothing |
| `0` | nothing | label plus host empty phrase (for example the host's "empty" wording); confirmed empty is distinguishable from unknown in the contract even though both render no badge |
| `1` to `99` | exact number | label plus host exact-count phrase |
| `100` and above | `99+` | label plus host exact-count phrase with the true number, never "99 plus" |
| Negative, non-integer, non-numeric, `NaN` | nothing | plain label; invalid never clamps to zero and never renders a guessed number |

Count means total units in the cart, not distinct lines. The component
does not compute, cap-check or reconcile the value against any other
surface; it renders the host's number under the rules above.

### 5.3 Dot badge states (wishlist, account)

- Dot present means "something needs attention" with no quantity claim:
  wishlist new activity, account action needed. The account surface
  itself states the action; the dot never carries the reason.
- Dot absent means no attention signal. There is no "unknown dot"
  state distinct from absent; hosts that do not know omit the badge.
- The dot never pulses, blinks or animates. Appearance and removal are
  instant paint changes with no pop (pop is count-increase only).

### 5.4 Geometry and anchoring

From badges-chips sections 2 and 6.1, with the fill-token ruling of
conflict C3:

| Property | Count badge | Dot badge |
|---|---|---|
| Size | min-block-size 20px, min-inline-size 20px, padding `0 5px` | 10px circle |
| Radius | `--bz-radius-pill` | `--bz-radius-round` |
| Ring | 2px solid `--bz-surface-raised` (the bar surface) | same |
| Fill / text | `--bz-primary` / `--bz-on-primary` | `--bz-primary`, no text |
| Anchor | absolute in icon wrapper, `inset-block-start: -6px`, `inset-inline-end: -8px` | `inset-block-start: -2px`, `inset-inline-end: -2px`, centre on the icon's top-inline-end corner |
| Growth | a two-digit badge and `99+` (about 34px wide at most) grow toward inline-start from the anchor, never past the slot's inline-end edge into the neighbour | n/a |
| Pointer | `pointer-events: none`; the slot owns the whole target | same |
| Stacking | above icon and pill, below any overlay; never above a sheet or dialog | same |

Logical properties only: RTL mirrors the anchor automatically with no
`[dir=rtl]` override. At 320px/five items the cart slot is 64px, the
icon wrapper spans 20px to 44px within the slot, and a `99+` badge
anchored 8px past the wrapper's inline-end edge ends at 52px, inside
the slot. The badge top sits flush with the slot top (icon top is 6px
inside the slot, badge offset is -6px); it never crosses the bar's top
hairline. See conflict C6 for the focus-ring clearance interaction.

### 5.5 Accessible name construction

- The badge element itself is `aria-hidden="true"`. Its fact lives in
  the control's name exactly once.
- Name = visible label text, then a visually-hidden span containing
  the host-supplied badge phrase. No `aria-label` override on the
  control: name-from-content keeps the visible label as the start of
  the name, which voice-control users depend on.
- The phrase is a whole host-supplied string per state (exact count,
  empty, new activity, action needed), from the host copy table with
  the same placeholders as badges-chips section 9 and typography
  section 11. The component never concatenates fragments, never
  pluralises, and never formats the number itself. Item field:
  `badgeLabel` (section 10.2).
- `badgeLabel` is required whenever a badge object is present,
  including count `0`. A badge without its phrase renders the visual
  badge only if the phrase is genuinely not needed — it always is — so
  the rule is: badge present without `badgeLabel` is a host contract
  violation; the visual badge still renders (sighted users must not
  lose the signal for a copy bug) and the validator fails the fixture.
- Badge updates patch the badge text and the visually-hidden phrase in
  place. The nav owns no live region and announces nothing; the surface
  that caused a change announces once through its own polite region
  (for example the add-to-cart confirmation). If that surface
  announces, this badge is visual-only, and double announcement is a
  defect in the causing surface, not something this component fixes by
  staying silent about its own name.

### 5.6 Pop-once motion

- Trigger: rendered count increases versus the previously rendered
  value, the document is visible, and the increase is not the initial
  render. Decrease, same value, first paint, dot appearance, and
  becoming visible after suppression never pop.
- Motion: transform scale 1 to 1.2 at 40% to 1, total
  `--bz-duration-3` (240ms), `--bz-ease-standard` both phases, origin
  centre. Scale ceiling 1.2 is the motion spec's value (conflict C4).
  The count text swaps instantly at pop start; digits are never
  interpolated or rolled.
- Rapid increases coalesce: a second increase during a pop patches the
  number but does not restart or queue the animation.
- Reduced motion (`prefers-reduced-motion` or `motion="reduce"`): no
  pop at all; the count patches in place with identical end state. No
  substitute colour flash or size change.
- No flying add-to-cart, no dot travelling to the badge, in any mode.

## 6. Item states

### 6.1 State matrix

Every state below is specified for light, dark, forced-colors
(section 12) and reduced motion (section 12.3). Paint transitions use
`--bz-duration-1` (120ms) for colour/background only, the sanctioned
small-surface exception in motion section 4; geometry never animates
between item states.

| State | Icon | Label | Pill / wash | Name / ARIA |
|---|---|---|---|---|
| Default inactive | outline key, `--bz-text-muted` | 600 Latin / 400 Bangla, `--bz-text-muted` | none | label (+ badge phrase) |
| Hover inactive (fine pointer only) | outline, `--bz-text` | weight unchanged, `--bz-text` | `--bz-surface-muted` wash, pill geometry | unchanged |
| Pressed inactive | outline, `--bz-text` | unchanged weight, `--bz-text` | `--bz-surface-inset` wash | unchanged; activation on release/click per native control |
| Active (current) | filled key, `--bz-primary-text` | 700, `--bz-primary-text` | `--bz-primary-soft` pill | `aria-current="page"` on exactly this item |
| Active + hover/pressed | filled, unchanged | unchanged | unchanged | unchanged; re-tap is a no-op |
| Focus-visible | as underlying state | as underlying state | as underlying state, plus inset double ring around the whole slot (section 11.3) | unchanged; ring never merges with pill |
| Disabled item | outline (filled if it is also current), `--bz-text-muted` | `--bz-text-muted`, weight as underlying state | `--bz-surface-muted` slot wash | `aria-disabled="true"`, reason phrase in name, still focusable (section 8.2) |
| Loading (items present) | unchanged | unchanged | unchanged | `aria-busy="true"` on the nav; items stay operable |
| Suppressed (claim/keyboard) | not rendered to sight or AT | — | — | inert, removed from tab order and accessibility tree while suppressed (section 9) |

Hover rules: `@media (hover: hover) and (pointer: fine)` only; touch
devices never get a stuck hover wash. Hover never changes weight, icon
fill or badge. There is no hover-only information anywhere in the bar.

### 6.2 Active determination

- `value` holds the current item id, or is absent/`"none"` for no
  current destination (for example on a product page reached from
  search, a policy page, or checkout where the bar is suppressed
  anyway).
- Unknown id renders no active item. It never falls back to Home. The
  shipped component's index-or-label `active` attribute and its
  default-to-first behaviour are deleted; migration is in section 10.5.
- Exactly zero or one item carries `aria-current="page"` at any time.
  `aria-current` value is `"page"`, not `"true"`: these are page
  destinations.
- Changing `value` patches pill, icon key, weight and `aria-current`
  in place on the two affected slots. Focus is never moved by a value
  change.

### 6.3 Label truncation

- One line, ellipsis, `min-inline-size: 0` on the label so the slot
  geometry is never pushed by a long label. The full label remains in
  the DOM and in the accessible name; truncation is visual only.
- No `title` attribute is added by the component. A tooltip on a
  primary destination is a crutch for a label that should have been
  shortened by the host.
- Truncation at 320px with the host's canonical labels is a fixture
  failure to fix in copy, not in CSS (section 13, check A3). At 200%
  text scale truncation is acceptable and expected for the longest
  label; the icon, pill and name still identify the destination, and
  the label remains visible in part, never hidden.

## 7. Modes and responsive behaviour

### 7.1 Contained mode (default)

- `mode="contained"` or attribute absent. The bar is a normal block in
  flow, full inline size of its container, portrait anatomy always,
  no safe-area padding, never self-hides at any width, never
  hide-on-scroll, never keyboard-hidden. This is the showcase,
  embedded and standalone-fixture form.
- A contained bar with no host container renders the narrow layout;
  absence of a container is the mobile layout, never a broken one.

### 7.2 Fixed mode (production chrome)

- `mode="fixed"`: `position: fixed`, `inset-block-end: 0`,
  `inset-inline: 0`, safe-area padding per section 2.4, published
  clearance per section 9.2, claim protocol per section 9.1.
- Visibility by viewport is shell chrome, owned by the shell
  stylesheet, never by a viewport width query inside this component
  (spacing-layout validator V2; the `orientation` query of section 2.3
  is the single permitted exception):
  - Below 768px viewport: fixed bar visible. The mobile header keeps
    logo, search and bell; wishlist and account live here.
  - 768px to 1023px: fixed bar hidden when the tablet header carries
    the complete action set (spacing-layout section 4.3). A host whose
    tablet header is incomplete keeps the bar by shell rule and owns
    the badge-source agreement.
  - 1024px and up: fixed bar hidden; header navigation owns the
    destinations. The component does not render a desktop variant,
    a sidebar variant or a top-bar variant.
- Hiding by shell rule uses `display: none` on the host element and
  sets the clearance token to 0 in the same shell rule, so content
  never reserves space for an absent bar. The component itself does
  not observe viewport width.
- Checkout surfaces: the shell does not render the fixed bar at all
  (checkout is stripped of nav), and the place-order bar claims the
  bottom edge. This is composition, not a component state.

### 7.3 Container behaviour

The component contains no container queries and no width thresholds of
its own. Slot width is pure flex division, so the same bar is correct
in a 320px phone frame, a 390px phone, a tablet portrait shell that
keeps it, and a narrow showcase column. The named-container system
(`bz-shell`) governs page layout around the bar, not the bar itself.

## 8. Whole-component states: disabled, loading, error, empty

State attributes follow the Phase 1 grammar: `disabled`, `loading`,
`error` are the state attributes; `kind` is not used by this component
(it has no kind enum). Every state below also has a camelCase property
(section 10).

### 8.1 `disabled` (whole bar)

- Boolean presence attribute. All items become non-activating:
  anchors lose their `href` behaviour (rendered without navigation,
  `aria-disabled="true"`), buttons use `aria-disabled` not the native
  `disabled` attribute, so tab position never changes with state.
- Visual: inactive treatment for every slot, `--bz-surface-muted`
  wash, active pill retained if a value is set (current destination is
  still a fact even when navigation is temporarily unavailable).
- Whole-bar disabled is for host-level freezes (for example a blocking
  overlay the shell has not made inert). The normal overlay path is
  inertness from the overlay stack, not this attribute; hosts must not
  use `disabled` to simulate suppression, because suppressed bars also
  leave the tab order and accessibility tree (section 9.1).

### 8.2 Disabled item

- Item field `disabled: true` with a required `disabledReason` host
  phrase. The item stays focusable with `aria-disabled="true"` so the
  reason is discoverable by keyboard and screen reader; activation
  (click, Enter, Space) does nothing and emits nothing.
- Name: label, then badge phrase if any, then the reason phrase, all
  as visually-hidden suffixes after the visible label.
- A disabled item without a reason is a host contract violation: it
  renders enabled (a destination must not silently die) and the
  validator fails the fixture. Disabled options are visible with
  reasons, per the honesty law; there is no reasonless disabled state.
- If the disabled item is the current destination, pill, filled icon
  and `aria-current` remain; only activation is removed.

### 8.3 `loading`

Two distinct cases, never conflated:

- **Items present + `loading`:** the bar renders normally,
  `aria-busy="true"` on the nav landmark, items remain operable, no
  spinner replaces any icon or label. This covers badge refresh and
  route transition. Busy clears when the host clears the attribute;
  the component has no timeout and invents no completion.
- **Items absent + `loading`:** skeleton bar. Five skeleton slots at
  exact portrait geometry (64px content, slot stack shapes: 24px
  circle-ish icon block at `--bz-radius-sm`, label bar 36x10px at
  `--bz-radius-pill`, both `--bz-surface-inset`), `aria-busy="true"`,
  no landmark name claim beyond the host `label`, no focusable
  elements, no badges, no active pill. Skeleton is geometry, not fake
  destinations: no labels, no icons, no hrefs. Shimmer follows the
  motion spec (transform sweep, paused offscreen, removed under
  reduced motion leaving flat blocks).
- Loading never renders the canonical five as if they were data.

### 8.4 Empty

- `items` absent, `items="[]"`, or fewer than three valid items after
  normalisation, without `loading` or `error`: the component renders
  nothing. No landmark, no bar surface, no reserved height. In fixed
  mode the shell clearance token is 0 (the shell reads the empty
  state, section 9.2). An empty array is honoured as data, not treated
  as missing data to be filled with defaults.
- There is no empty-state illustration or call to action inside a
  navigation bar. Recovery from a host that failed to supply
  destinations is a host surface concern.

### 8.5 `error`

- `error` attribute carries a host error code string (for example a
  fetch failure code); `error-label` carries the host-supplied,
  localised message. Both or neither: a code without a message renders
  the empty state and fails validation, because an unlabelled error
  bar helps no one.
- With items absent: a 64px bar surface with the message in
  `--bz-danger-text` at `caption` size minimum, centred, single line
  with ellipsis, plus the `error-cross` icon key at 20px if the host
  message alone might read as a label. No destinations, no retry
  button inside the nav (retry is host composition outside the
  landmark), `role="status"` on the message so its appearance is
  announced once, politely.
- With items present: items win. The bar renders normally and the
  error is ignored visually; a stale badge fetch must not take down
  navigation. The host clears `error` when its data recovers.
- Error text is host copy stating what failed in actionable terms. The
  component supplies no default error wording in any language.

## 9. One-sticky-bar claim protocol, clearance, keyboard, hide-on-scroll

### 9.1 Claim protocol

Priority, highest first: place-order bar, buy bar, compare tray,
bottom nav. Exactly one claimant is visible at the bottom edge at any
time.

- The registry is shell-owned composition (a shared registry on the
  shell, per Phase 1), because shadow DOM cannot publish tokens or
  geometry to the page. This component's side of the contract is:
  it accepts a `suppressed` boolean attribute, reflects it as
  `data-state="suppressed"`, and while suppressed it is
  `visibility: hidden`, inert, and removed from the tab order and
  accessibility tree. It never decides on its own that a buy bar
  exists.
- Swap is an instant cut in both directions (`--bz-duration-0`), in
  full and reduced motion alike. The bar does not slide out and back
  in to announce new content (motion section 6.17, content swap).
- Focus: if focus is inside the bar when a higher claim suppresses it,
  the shell moves focus to the equivalent control in the claiming bar
  where one exists (cart destination to the buy bar's cart affordance
  is the shell's mapping to define), otherwise to the page heading.
  Focus never falls to `body` by the library's doing. When the claim
  releases, focus returns to the previously focused slot only if focus
  is still where the claim put it; if the user has moved on, nothing
  is yanked back.
- Toast offset clears whichever bar is claimed:
  `inset-block-end: calc(var(--bz-sticky-bar-h) + 16px)` on the toast
  stack, owned by the shell and toast specs. Toasts never cover the
  bar or the claiming bar's primary action.
- Overlays (drawer, sheet, dialog) sit above the bar in the stacking
  order and inert it through the overlay stack. The bar is never above
  a scrim, and badges never render above a sheet.

### 9.2 Published clearance tokens (shell contract)

The shell owns these tokens; the bar is built to match them and state
changes update them in the same frame (spacing-layout section 6.4):

| Token | Value |
|---|---|
| `--bz-bottom-bar-h` | `calc(64px + env(safe-area-inset-bottom, 0px))` portrait fixed; `calc(52px + env(safe-area-inset-bottom, 0px))` landscape fixed; grown value at large text scale measured from the bar; `0` when the bar is absent, empty, or shell-hidden |
| `--bz-sticky-bar-h` | `calc(72px + env(safe-area-inset-bottom, 0px))` while a buy or place-order bar is claimed; the compare tray and this bar share the 64px geometry; otherwise `--bz-bottom-bar-h` |
| `--bz-scroll-pad-bottom` | `calc(var(--bz-sticky-bar-h) + 16px)` |

Shell recipe obligations: `scroll-padding-block-end` on the root from
`--bz-scroll-pad-bottom`, main content block-end padding of
`calc(var(--bz-sticky-bar-h) + 32px)`, so the last content row and any
focused element can always scroll clear of the bar. When a 72px bar
replaces the 64px nav, clearance grows by 8px instantly; content under
the user's thumb does not drift through an animated height.

While suppressed by claim or keyboard (sections 9.1, 9.3), clearance
follows the claiming bar or stays reserved respectively; it never
collapses and re-expands under reading content.

### 9.3 Virtual keyboard

- Fixed mode only. While the virtual keyboard is open the bar hides,
  so it never floats above the keyboard or covers the focused field.
- Detection is shell-owned (visualViewport tracking lives in the
  shell, which also owns the header); the shell sets the
  `keyboard-open` boolean attribute on this component. The component
  does not sniff viewport height itself.
- Hide is instant, the bar becomes inert and leaves the tab order and
  accessibility tree, and shell bottom clearance stays reserved during
  keyboard display so content does not jump when the keyboard closes
  and the bar returns.
- Contained mode ignores `keyboard-open`.

### 9.4 Hide-on-scroll (opt-in, gated)

Phase 1: hide-on-scroll is banned by default; an optional attribute
only for long browse feeds if ratified. This spec defines the
attribute and its rules so the behaviour, if ratified, is already
designed; shipping it enabled anywhere is the ratification decision
(conflict C8). Rules when `hide-on-scroll` is present in fixed mode:

- Reveal/hide by scroll direction with hysteresis: hide only after
  64px of continuous downward travel past a 240px scroll depth;
  reveal after 24px of upward travel, or immediately at scroll depth
  under 240px. Never scrubbed 1:1 to scroll position.
- Motion: `translateY(0)` to `translateY(100%)` at
  `--bz-duration-3` (240ms), `--bz-ease-exit` hiding,
  `--bz-ease-enter` revealing, transform only (motion section 6.17).
  Reduced motion: instant appear/disappear at the same thresholds.
- Reveal-on-focus-within in both motion modes: keyboard focus entering
  the bar, or a badge pop, reveals it immediately. A hidden bar is
  inert and out of the tab order only while fully hidden; the moment
  focus would enter it, it is revealed first. In practice the shell
  keeps the bar reachable: sequential keyboard navigation reaches the
  bar at its DOM position (end of document) and that focus reveals it.
- Never hides while a higher claim is active (the claim already
  replaced it), while the keyboard is open, during a route transition
  (`loading`), or on cart, checkout, account and product surfaces.
  Surface eligibility is host composition: the host sets the attribute
  only on long browse feeds. The component enforces the state
  exclusions; it cannot know the surface.
- Clearance token does not change when the bar hides on scroll;
  content must not reflow because chrome moved. The space the bar
  vacates is reading space, not layout space.
- Contained mode ignores `hide-on-scroll`.

## 10. API

Grammar per Phase 1 API audit: closed attribute types, one parser per
type, invalid renders empty/unavailable never a default choice,
selection always `value`, identity always entity id echoed in events,
state attributes `disabled`/`loading`/`error`, every attribute has a
camelCase property, pre-upgrade property capture, controlled state,
named slots only, private internals. This component is not
form-associated. One breaking release; no alias shims inside the
component.

### 10.1 Attributes and properties

| Attribute | Property | Type | Default | Meaning |
|---|---|---|---|---|
| `items` | `items` | JSON array, schema section 10.2 | absent = empty state | Destinations. Property accepts the array directly and is the preferred path for hosts with a framework |
| `value` | `value` | enum: `home` / `categories` / `cart` / `wishlist` / `account` / `none` | absent = none | Current destination id, host-controlled |
| `label` | `label` | string | none; required when items render | Landmark accessible name, host copy in the page language |
| `mode` | `mode` | enum: `contained` / `fixed` | `contained` | Production chrome vs in-flow specimen. Invalid value renders contained |
| `suppressed` | `suppressed` | boolean presence | absent | A higher sticky claim owns the bottom edge (section 9.1) |
| `keyboard-open` | `keyboardOpen` | boolean presence | absent | Shell keyboard signal, fixed mode only |
| `hide-on-scroll` | `hideOnScroll` | boolean presence | absent = never hides | Opt-in browse-feed behaviour, section 9.4 |
| `disabled` | `disabled` | boolean presence | absent | Whole-bar disable, section 8.1 |
| `loading` | `loading` | boolean presence | absent | Section 8.3 |
| `error` | `error` | string code | absent | Section 8.5; requires `error-label` |
| `error-label` | `errorLabel` | string | absent | Host error message |
| `theme` | `theme` | enum per library theme contract | inherit | Theme precedence section 3 |
| `motion` | `motion` | enum: `auto` / `reduce` | `auto` | There is no `full` value; nothing countermands an OS reduce setting |

Boolean attributes are presence-only: `disabled="false"` is still
disabled, and the validator flags the fixture. String attributes are
never reflected back from property sets except `value` and `mode`,
which the host may read for routing; reflection never triggers a
re-render loop.

### 10.2 Item schema

```text
{
  id: "home" | "categories" | "cart" | "wishlist" | "account",  required
  label: string,            required, host copy, visible text
  icon: string,             optional, canonical key for the id only
  href: string,             optional, allowlisted URL (section 10.4)
  badge: { kind: "count", value: integer }
       | { kind: "dot" },   optional, per-item kind table section 5.1
  badgeLabel: string,       required when badge present, host phrase
  disabled: boolean,        optional
  disabledReason: string    required when disabled is true
}
```

- Unknown fields are ignored. Missing `id` or `label` drops the item
  (normalisation, section 1.2). A label that is empty or whitespace
  drops the item; an icon-only slot is never rendered as a repair.
- `items` JSON that fails to parse renders the empty state (or error
  state if `error` is set), never a partial guess.
- Property sets patch in place by id: badge-only changes touch only
  the badge node and phrase; label changes touch only the label text;
  adding or removing an item inserts or removes one slot and preserves
  focus on surviving slots. If the focused slot is removed, focus
  moves to the next surviving slot, else the previous, else the nav
  landmark (programmatically focusable, `tabindex="-1"`, never a tab
  stop), never to `body`.

### 10.3 Events

One event. Grammar `bz-entity-verb`, literal name, bubbles and
composed, identity first and unlocalised.

| Event | Cancelable | Detail | When |
|---|---|---|---|
| `bz-nav-select` | yes | `{ id, href, previousId }` | Primary unmodified activation of an enabled item that is not the current destination |

- `href` is the item's allowlisted href or `null` for button items.
  `previousId` is the current `value` id or `null`.
- With an href, the event fires before navigation; `preventDefault()`
  vetoes navigation so the host router can take over. Without a veto,
  the anchor navigates natively and the host router owns history. The
  component never calls history APIs itself.
- Without an href, the item is a real `<button type="button">`; the
  host listens, routes, and sets `value`. Until the host sets `value`,
  the active pill does not move. This is the controlled contract and
  is tested as such.
- Re-activating the current destination emits nothing and, for anchors,
  prevents the default reload. Scroll-to-top on re-tap is not built in;
  a host that wants it listens at shell level.
- Disabled items, whole-bar disabled, suppressed and keyboard-hidden
  states emit nothing.
- Modified clicks (ctrl, cmd, shift, alt, middle button) on anchors
  are not intercepted and emit nothing; the browser's open-in-new-tab
  behaviour is the user's, not the router's.
- No other events: no badge-change, claim-change or visibility events.
  Those are host-owned state the host already knows.

### 10.4 Href allowlist

- Allowed: relative references (`/path`, `./path`, `../path`, `path`,
  `#fragment`, `?query`) and absolute `http:` / `https:` URLs.
- Rejected: `javascript:`, `data:`, `vbscript:`, any other scheme,
  protocol-relative `//host` references, and values with embedded
  whitespace or control characters.
- A rejected href degrades the item to a button (identity and label
  preserved, selection event still fires with `href: null`) and the
  validator fails the fixture. A rejected href is never rendered into
  the DOM, not even escaped.
- No `target` support. External destinations navigate in place unless
  the host router intercepts the cancelable event.

### 10.5 Migration from the shipped component

| Shipped | Redesigned |
|---|---|
| Built-in default items with text-glyph icons | Deleted; absent items = empty state; icons by key only |
| `active` as index or label, defaults to first | `value` as item id, absent/`none` = no current, unknown = none |
| `items` of `{label, icon, badge}` with numeric badge | Schema section 10.2; badge is a kind object with host phrase |
| Click sets own active state, emits `{label, index}` | Controlled; emits cancelable `bz-nav-select` with `{id, href, previousId}`; re-tap emits nothing |
| Buttons only, no href | Real anchors when href present, buttons otherwise |
| Sticky-in-box positioning, marigold badge, single focus outline | Contained/fixed modes, primary badge, inset double ring, safe-area and claim protocol |

## 11. Accessibility

### 11.1 Landmark and structure

- One `<nav>` landmark with the host `label` as its accessible name.
  The header navigation landmark and this landmark must have distinct
  names in host copy. If `label` is absent the nav renders unlabelled
  and the validator fails the fixture; the component invents no
  English landmark name.
- Items are a list in DOM order equal to canonical order equal to
  visual order in LTR, and mirrored visual order in RTL with DOM order
  unchanged. Tab order equals DOM order.
- The bar sits at the end of the document DOM in shell composition, so
  sequential navigation reaches page content before the bottom chrome,
  matching its visual position. Sticky chrome appears in tab order
  once, in place.
- No menu role, no tablist role, no toolbar role. These are navigation
  links/buttons in a landmark; APG composite patterns do not apply.

### 11.2 Keyboard

- Every enabled item is one tab stop. There is no roving tabindex:
  navigation landmarks are not composites and every link is a tab stop
  (Phase 1 keyboard law). Five items, five stops, in DOM order.
- Enter activates anchors and buttons natively. Space activates
  buttons natively and does not activate anchors, per platform
  behaviour; the component adds no key handlers to paper over the
  difference, because host routing should prefer hrefs.
- No arrow-key, Home/End or type-ahead handling. Arrow keys scroll the
  page; hijacking them in a nav landmark is a defect.
- No positive tabindex anywhere. The landmark's programmatic-focus
  `tabindex="-1"` (section 10.2) is the only tabindex in the component.
- Disabled items remain tab stops with `aria-disabled` and reason in
  name (section 8.2). Suppressed, keyboard-hidden and fully
  scroll-hidden bars contribute zero tab stops.
- Focus is never lost to `body` by the component's own doing: patch,
  removal, disable, suppression and claim release each have the named
  destination specified in sections 9.1 and 10.2.

### 11.3 Focus indicator

Inset double ring around the whole slot (focus-forced-colors section
5, mobile bottom nav row), because the slot touches the bar edges and
an external ring would clip:

- Construction: 2px inner band in `--bz-focus-inner` at the slot edge,
  3px outer band in `--bz-focus-ring` inside it, 5px total intrusion,
  drawn with outline plus inset shadow so it survives forced-colors.
  The ring appears instantly and is never in a transition list.
- The ring wraps the slot, not the active pill. Pill and ring are
  distinct geometries and never merge into one shape. Known clearance
  tension with the 4px pill inset and the badge position is conflict
  C6; the interim rule is that the badge paints above the ring and the
  ring remains visible on all four sides of the slot.
- Focus-visible only: pointer activation does not paint the ring;
  keyboard focus always does. Programmatic focus after claim release
  paints the ring (the user must see where focus landed).
- Focused slot is never obscured by other chrome: the bar is the
  bottom chrome, and shell scroll-padding keeps page focus clear of
  it (section 9.2).

### 11.4 Names, announcements, touch

- Names per section 5.5. The current destination is conveyed by
  `aria-current="page"`, not by appending "(current)" to the name.
- The component owns no live region except the error message
  `role="status"` (section 8.5). Badge changes, value changes and
  suppression are not announced by the bar.
- Touch: slot targets per section 2.1; no target smaller than 44px in
  either axis in any mode, form or text scale. Long-press does
  nothing; there is no context menu, drag or swipe gesture on the bar.

## 12. Dark, forced-colors, reduced motion, Bangla, RTL

### 12.1 Dark

Section 3 token mapping with dark canonical values. The bar surface is
the raised tier, hairline mandatory, shadow the dark sticky-top value,
active pill dark primary-soft with primary-text, badge dark primary
with dark on-primary ink. No component-level dark overrides beyond the
alias block's dark values; a host token override that breaks a declared
pair is a host defect.

### 12.2 Forced-colors

Per focus-forced-colors section 7 mapping for this component:

| Part | Forced-colors rendering |
|---|---|
| Bar | `Canvas` background, `border-block-start: 1px solid ButtonBorder`, shadow removed |
| Inactive slot | `CanvasText` icon and label on `Canvas` |
| Active slot | `Highlight` background (pill geometry retained), `HighlightText` icon and label, filled icon variant retained, weight step retained |
| Count and dot badge | `Highlight` background, `HighlightText` text, `1px solid Highlight` border; count also in the accessible name as always |
| Focus, inactive slot | inset outline in `Highlight` per the inset construction |
| Focus, active slot | inset outline in `HighlightText` at `outline-offset: -3px`, inside the `Highlight` zone, so ring and selection stay separable |
| Disabled item | `GrayText` label/icon, reason still in name |
| Skeleton | dashed `CanvasText` border shapes, no fill distinction |
| Error message | `CanvasText` text; icon retained; meaning never colour-only |

`forced-color-adjust: none` is banned in this component with no
exceptions: there are no swatches or product art here to protect.

### 12.3 Reduced motion

Triggers: OS `prefers-reduced-motion: reduce` or `motion="reduce"`,
whichever applies; precedence explicit reduce, then OS, then full.
There is no `full` value.

- Badge pop: removed entirely (section 5.6).
- Hide-on-scroll: instant appear/disappear at identical thresholds.
- Claim swap and keyboard hide: already instant in both modes.
- Paint transitions: duration tokens collapse to 0; hover/pressed/active
  paints are instant with identical end states.
- Skeleton shimmer: animation removed, flat blocks.
- End-state parity is total: same geometry, focus behaviour,
  inertness, labels and available actions in both modes.

### 12.4 Bangla

- All copy is host-supplied: labels, badge phrases, disabled reasons,
  landmark label, error message. The component contains no user-facing
  string in any language.
- Metrics per section 4: 12px Bangla label step, 400-to-700 weight
  step, tracking reset, reserved 18px box in both languages so a
  language toggle never moves the bar or the content above it.
- Badge digits stay Latin tabular; the exact count phrase follows host
  numeral policy. Mixed-direction phrases (Bangla text with a Latin
  number) render through the visually-hidden span with correct bidi
  isolation from the surrounding label; the component sets no manual
  direction on the phrase.
- Grapheme safety: truncation is CSS ellipsis on the whole label,
  never JavaScript substring, so conjuncts and combining marks are
  never split by the component.

### 12.5 RTL

- DOM order stays canonical; flex layout mirrors visual order so Home
  sits at inline-start and Account at the terminal inline-end.
- `cart` and `cart-fill` flip via the icon helper flip set; the other
  four glyphs keep. Badge anchor uses logical insets and mirrors with
  no extra rule. Pill, focus ring and safe-area padding are symmetric
  by construction (section 2.4).
- No physical properties anywhere in the component: no `left`/`right`,
  no physical margins, paddings, borders or text alignment
  (spacing-layout validator V3). The validator greps for them.

## 13. Acceptance checks for appliers

Measurable checks; each names its fixture and its pass condition.
Geometry is measured in a real browser at default root font size
unless stated. Screenshots are CI artifacts for the owner's design
verdict; the numeric assertions are the gate.

**Geometry and anatomy**

- A1. Five items, contained, 320px inline size: bar content block size
  64px; each slot 64px inline and at least 56px block; icon wrapper
  24x24 centred in its slot; label box 18px; active pill inset 4px on
  all sides. Pass: all measurements within 1px.
- A2. Same fixture at 360px and 390px: slots divide equally, no
  horizontal overflow, no slot below 52px block size.
- A3. Canonical English and host Bangla labels at 320px: no label
  truncates. Pass is measured `scrollWidth <= clientWidth` per label;
  a failure is fixed in host copy or reported as a copy defect, never
  by shrinking type.
- A4. Three-item and four-item fixtures: slots share the bar equally,
  canonical order preserved, Account last when present.
- A5. Fixed mode with simulated safe-area insets (bottom 34px, left
  47px, right 0): bar block size 64 + 34 = 98px; slots end above the
  inset zone; inline padding 47px on both sides; clearance token
  equals measured bar height.
- A6. Fixed landscape fixture: row form, bar content 52px plus inset,
  labels on the icon row, badge anchor unchanged.
- A7. Text scale 130% and 200% at 320px: labels visible, bar taller
  than at 100%, no clipped label box, no horizontal page scroll,
  clearance token matches measured height.

**Badges**

- B1. Cart count fixtures absent / 0 / 1 / 9 / 99 / 100 / 12345 /
  -1 / 1.5 / non-numeric: visual badge and accessible name match the
  table in section 5.2 exactly, including exact count behind `99+`.
- B2. Wishlist and account dot fixtures; dot-plus-count conflict
  fixture renders count only; badge on home/categories fixture renders
  no badge. Validator flags the invalid fixtures.
- B3. Badge anchor measured in LTR and RTL: count badge offset -6px
  block-start, -8px inline-end from the icon wrapper; `99+` badge
  inline-end edge inside its slot at 320px.
- B4. Pop: count 2 to 3 pops once (240ms, scale peak 1.2); 3 to 2, 3
  to 3, initial render at 3, and dot appearance do not pop; rapid
  3 to 4 to 5 during one pop patches the number without restarting;
  reduced motion never pops. Document-hidden increase does not pop on
  return to visible.

**State and API**

- C1. `value` fixtures: each id, absent, `none`, unknown id. Exactly
  the matching slot, or no slot, has pill + filled icon + weight 700 +
  `aria-current="page"`; unknown never activates Home.
- C2. Controlled contract: activating a button item emits
  `bz-nav-select` with `{id, href: null, previousId}` and does not
  move the pill until the host sets `value`. Anchor item with a
  vetoing listener does not navigate; without a veto it navigates.
- C3. Re-activating the current item emits nothing and does not reload.
  Ctrl/cmd/middle click on an anchor is not intercepted.
- C4. Invalid items fixtures: six items, duplicate id, unknown id, out
  of order, missing label, unparseable JSON, `items="[]"`, two valid
  items. Rendering matches sections 1.2 and 8.4; no demo destinations
  ever appear.
- C5. Href fixtures: relative, https, `javascript:`, `data:`,
  protocol-relative. Rejected hrefs never reach the DOM; the item
  degrades to a button and still emits selection.
- C6. Disabled item with reason: focusable, `aria-disabled`, reason in
  name, activation emits nothing. Disabled without reason renders
  enabled and fails validation. Whole-bar `disabled` keeps tab stops
  and the active pill, blocks activation.
- C7. Loading with items: operable, `aria-busy`. Loading without
  items: skeleton geometry equals A1, zero focusable elements, no
  labels or icons. Error with code and label and no items: message
  bar with `role="status"`. Error with items: items render normally.
- C8. Patch-in-place: focus the cart slot, change badge count, label
  and `value` from the host; the focused node is the same node and
  keeps focus throughout. Remove the focused item; focus lands on the
  next slot per section 10.2, never `body`.

**Keyboard, focus, claims**

- D1. Tab through a composed page: bar contributes exactly one stop
  per enabled or disabled item, in DOM order, after page content; no
  positive tabindex; arrow keys do not move between slots.
- D2. Focus each slot by keyboard: inset double ring visible on all
  four sides of the slot (pixel sampling), distinct from the active
  pill on the active slot; pointer activation paints no ring.
- D3. Claim swap: claim a buy bar while focus is in the nav; nav
  becomes inert and leaves tab order and accessibility tree in the
  same frame, focus lands on the shell-mapped equivalent or heading,
  clearance becomes the 72px geometry instantly, toast offset clears
  the claiming bar. Release restores the nav; focus returns only if
  unmoved since the claim.
- D4. Keyboard-open signal: bar hides instantly, clearance unchanged,
  focus in the page field is undisturbed; clearing the signal restores
  the bar with no content jump.
- D5. Hide-on-scroll absent: scrolling a long fixture never moves the
  bar. Present: hide/reveal thresholds and hysteresis of section 9.4
  hold, focus entry reveals, reduced motion swaps instantly, and the
  bar never hides during `loading` or under a higher claim.

**Theme, language, direction**

- E1. Light and dark fixtures: token pairs as tabled in section 3;
  contrast matrix recomputed from canonical values passes text 4.5:1
  and non-text 3:1 for every pair this component uses, including
  muted-on-raised and primary-text-on-primary-soft.
- E2. Forced-colors fixture: active slot `Highlight`/`HighlightText`
  with filled icon and weight retained; badge `Highlight` with count
  in name; focused active slot ring separable from selection; no
  `forced-color-adjust: none` in the file.
- E3. Bangla fixture at 320px: 12px labels, 400/700 weight step, no
  truncation, bar height identical to the English fixture at the same
  scale. Language toggle causes zero layout shift of the bar.
- E4. RTL fixture: visual order mirrored, DOM order canonical, cart
  glyph flipped, other glyphs unflipped, badge on the mirrored corner,
  focus ring and pill geometry unchanged.
- E5. Greyscale screenshot of the five slots, active and inactive:
  every destination identifiable by silhouette and label without hue;
  active identifiable by pill, fill and weight without hue.

**Static validation**

- F1. Grep: zero emoji codepoints; no raw SVG or path data supplied by
  host-facing API; icon keys used are exactly the ten keys of
  section 1.1 plus `error-cross` and the generic fallback.
- F2. Grep: no hex outside the alias block; no `--bz-p-*` reference;
  no `--bz-accent`, `--bz-sale` or `--bz-saved` reference; no physical
  properties; no viewport width query (orientation query only); no
  literal spacing outside the named exceptions; no `height` fixed
  pixel value on bar or slot.
- F3. File budget: the component, with its ten embedded icon bodies,
  stays inside its Phase 1 per-file gzip tier; the applier reports the
  measured size against the tier rather than asserting it here.
- F4. API manifest entry for this component matches section 10 exactly
  (attributes, types, event name and payload), checked by the registry
  validator.

## 14. Conflicts flagged for audit seats

Interim rulings applied above are marked; each item needs a settling
ruling from the named seat so Phase 3 does not re-litigate it per file.

- **C1. Bar height 52px vs 64px.** The seat brief says "52px bar";
  spacing-layout section 6.2 specifies a 64px bar with a 56px slot,
  and Phase 1's 52px is the navigation target floor
  (`--bz-control-h-nav`). Interim ruling: 64px portrait bar, 56px
  slot, 52px landscape row bar (section 2.3). If a 52px portrait bar
  is truly intended, spacing-layout section 6.2/6.4, the clearance
  tokens and the compare-tray geometry must change together; this
  component must not diverge alone.
- **C2. Safe-area block-end padding.** spacing-layout section 6.2
  gives 4px + 56px + 4px + inset; section 7 gives
  `max(--bz-space-4, inset)` (8px floor), which makes the bar 68px
  with no inset and breaks the published token. Interim ruling: the
  specific geometry wins, padding is `calc(4px + inset)`. Seat 3 to
  correct section 7 or the token table.
- **C3. Badge fill: sale vs primary.** badges-chips sections 3, 4.1
  and its replicated CSS use `--bz-sale`/`--bz-on-sale` for count and
  dot badges; colour-light section 3 and colour-dark-cvd sections 2
  and 3.2 assign count and dot badges to `--bz-primary`/
  `--bz-on-primary`, and design-integration makes the colour specs
  canonical. Interim ruling: primary fill everywhere in this bar.
  Seat 10's replicated badge block needs the same correction for
  header and compare tray, or a coordinator ruling that badges-chips
  owns badge fill against the canonical-source ruling.
- **C4. Badge pop scale 1.18 vs 1.2.** badges-chips section 8 says
  1.18; motion section 6.4 says 1.2 at 40%. Interim ruling: motion
  owns motion, 1.2. One of the two specs to be corrected so the shared
  pop is byte-identical across header, nav and tray.
- **C5. Focus token name and literals.** focus-forced-colors names
  `--bz-focus-ring-inner`; both canonical colour specs name
  `--bz-focus-inner`, and the focus spec's literal pair differs from
  the canonical colour values. Interim ruling: canonical colour names
  and values win per design-integration. Seat 85 (token alias pattern)
  to settle the single name library-wide.
- **C6. Focus clearance vs pill and badge geometry.**
  focus-forced-colors requires no glyph or label within 7px of an
  inset-ring slot edge and pill inside ring; spacing geometry puts the
  pill inset at 4px, the icon top 6px inside the slot, and the count
  badge flush with the slot top. Interim ruling: ring wraps the slot,
  badge paints above the ring, ring visible on all four sides
  (check D2). Audit to choose: deepen pill inset to 6px in
  spacing-layout, or relax the 7px clearance for this component with
  the pixel evidence recorded.
- **C7. Slot minimum inline size.** spacing-layout states
  min-inline-size 64px per item, which overflows below 320px or with
  large inline safe-area insets. Interim ruling: 64px is the design
  point at 320px/five items; slots flex below it, staying above the
  44px floor to a 220px bar. Seat 3 to restate as a design point, not
  a hard minimum.
- **C8. Hide-on-scroll ratification.** Phase 1 bans it by default with
  an optional attribute "only for long browse feeds if ratified";
  motion section 6.17 already specifies the pattern. This spec defines
  the gated attribute (section 9.4) but enabling it on any surface is
  the unmade ratification decision. Coordinator/owner ruling owed
  before Phase 3 wires it to a real feed.
- **C9. Canonical Bangla labels not delivered.** Phase 1 and
  typography assume canonical short Bangla labels designed against
  320px; no foundation file lists them. Interim ruling: host copy
  owns them, fit is acceptance check A3/E3. A copy seat should publish
  the five labels and badge phrases so fixtures stop inventing them.
- **C10. Z-index token missing.** radius-shadow-elevation assigns this
  bar to the sticky chrome band but no `--bz-z-*` token name is
  delivered in the foundation batch, and the semantic token budget is
  contested between seats 1 and 2. Interim ruling: shell stacking
  order (content, sticky chrome, popover/toast, modal) with no
  component-invented z literal beyond the shell band value. Seat 85 to
  name the band tokens inside the cap.
- **C11. Tablet fixed-bar visibility.** spacing-layout section 4.3
  shows the bottom nav on tablet "in portrait contained mode only;
  hidden when header nav complete", which leaves production tablet
  portrait dependent on header completeness. Interim ruling: shell
  rule per section 7.2. The header component spec must confirm the
  tablet action set carries wishlist and account, or tablet portrait
  loses those destinations.
- **C12. Active heart colour.** icons-core-nav pairs saved wishlist
  state with the saved token; colour specs reserve `--bz-saved` for
  the saved-state heart. Interim ruling: in this bar the active heart
  is `--bz-primary-text` like every active slot, because fill here
  means current destination, not saved state (section 1.3). Audit to
  confirm no surface reads the nav heart as a saved indicator.

## 15. Non-goals

- No desktop, sidebar, rail or top-bar variant; header navigation owns
  large viewports.
- No notifications, seller chat, search or menu destination in the
  bar; no overflow "more" slot. Six destinations is a rejected design,
  not a configuration.
- No floating, pill-shaped or inset-card bar variant.
- No badge on Home or Categories under any host data; no count on
  Wishlist or Account in this bar; no price, discount or stock signal
  of any kind.
- No scroll-to-top on re-tap, no long-press menu, no swipe gestures,
  no haptic or sound feedback contract.
- No routing, history, analytics or badge-fetching logic. The host
  owns data, navigation and announcements; this component renders
  destinations and reports selection intent.
