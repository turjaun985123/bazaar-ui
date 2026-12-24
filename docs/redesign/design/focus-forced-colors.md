# Focus-ring and forced-colors system

Phase 2 design specification, seat 7 of 100. Scope: the focus indicator
and the forced-colors behaviour of all 32 BazaarUI components. This file
is law for Phase 3 appliers; it contains no product code. It designs
against `docs/redesign/research-integration.md` (Phase 1 record),
specifically: double focus ring, focus never colour-only, focus ring
never marigold or a semantic family, forced-colors block in every
component, `forced-color-adjust: none` banned except swatch discs and
product art with border and name, selected state in `Highlight`, focus
as a `Highlight` outline, shadow meaning replaced by a border fallback,
canonical keyboard keymap and focus fallback chains, and scroll-padding
for sticky chrome.

Zero emoji anywhere in this system, including in focus and state
markers. State is carried by geometry, icon shape, and words; colour is
the last cue, never the only one.

## 1. Principles

1. One focus geometry library-wide. A keyboard user learns one shape:
   a 2px inner band plus a 3px outer band, total footprint 5px. The
   double construction is itself the signal, so it survives greyscale,
   colour-vision deficiency simulation, and arbitrary image
   backgrounds.
2. Focus is never colour-only and never shadow-only. Every indicator
   includes a real `outline`, so it survives forced-colors mode, where
   the user agent removes `box-shadow`.
3. The ring is never marigold (`--bz-accent`, reserved for stars) and
   never a semantic colour (success, warning, danger, sale, saved).
   Focus must not be misread as a state.
4. Selected, checked, current, and focused are four different marks
   that can co-occur without masking each other (section 6).
5. Every one of the 32 components ships a forced-colors block, even
   components whose colour is decorative (price-tag, skeleton-card),
   so the validator rule is unconditional and no component can drift.
6. Nothing about focus moves layout. Ring bands are outline and
   shadow, never border-width changes, margins, or padding changes.

## 2. Token interface

Components consume exactly two semantic focus tokens, through the
private alias block each component already carries. No component reads
a primitive token, and no raw hex appears outside the alias block.

| Semantic token | Private alias | Role |
| --- | --- | --- |
| `--bz-focus-ring` | `--_focus` | Outer band, 3px |
| `--bz-focus-ring-inner` | `--_focus-inner` | Inner band, 2px |

Canonical literals (authored in the alias block, light default plus
dark media-query override, per the Phase 1 token architecture):

| Theme | `--_focus-inner` (2px) | `--_focus` (3px) | Band-to-band contrast |
| --- | --- | --- | --- |
| Light | `#FFFFFF` | `#0A2540` | at least 14:1 |
| Dark | `#050A14` | `#A8D8FF` | at least 12:1 |

Rationale and host-override contract:

- The two bands are near-opposite in luminance in both themes. For
  any background colour, at least one band has at least 4.5:1
  contrast against it (the white/black worst case is the square root
  of 21, about 4.58:1), which clears the WCAG 2.2 non-text 3:1 floor
  with margin. This is the property that makes the ring safe on
  product photography, where the background is unknowable.
- Light theme: the white inner band separates the ring from a
  coloured fill (primary, sale); the dark outer band is the visible
  mark on light surfaces, where the white band disappears into the
  surface by design.
- Dark theme inverts the pair: the near-black inner band separates
  the ring from bright dark-mode fills; the pale blue outer band is
  the visible mark on dark surfaces.
- The outer colour is a deep desaturated blue in light mode and a
  pale blue in dark mode. It is deliberately not the river-teal
  primary, not marigold, and not any semantic hue, so focus cannot be
  confused with selection (primary fill), rating (marigold), or
  error/success (semantic). Under deuteranopia and protanopia
  simulation the bands remain separated by lightness alone.
- A host may override the pair only as a pair, and only if the
  override passes the contrast matrix in section 10.2: band-to-band
  at least 7:1, and for every background in the matrix at least one
  band at least 3:1 (target 4.5:1). Overriding one token alone is a
  validator failure in the theme file.
- No other token may be used for any part of a focus indicator. In
  particular `currentColor`, `--bz-primary`, and `--bz-accent` focus
  outlines in the current code are defects to be replaced.

## 3. Double-ring construction: exact geometry

There are exactly two constructions: external (default) and inset
(clipped containers, section 5). No component invents a third.

### 3.1 External construction (default)

```css
outline: 3px solid var(--_focus);
outline-offset: 2px;
box-shadow: 0 0 0 2px var(--_focus-inner);
```

Geometry, measured outward from the element border box:

| Zone | Distance from border box | Width | Colour |
| --- | --- | --- | --- |
| Inner band | 0px to 2px | 2px | `--_focus-inner` |
| Outer band | 2px to 5px | 3px | `--_focus` |
| Total footprint | 0px to 5px | 5px | - |

- The inner band is a `box-shadow` spread, so it hugs the border box
  with no gap. The outer band is the `outline` at `outline-offset:
  2px`, so it starts exactly where the inner band ends. There is no
  transparent gap in the 5px footprint; a gap would let a busy image
  background break the ring into dashes.
- If the element has an elevation shadow, the focus shadow is
  prepended, never substituted:
  `box-shadow: 0 0 0 2px var(--_focus-inner), var(--_shadow-raised);`
  Elevation must not vanish on focus, and the ring must not vanish
  because a component defined its own shadow.
- The ring appears instantly. `outline` and `box-shadow` are never in
  a `transition` property list, in any motion mode.

### 3.2 Inset construction (clipped containers)

```css
outline: 3px solid var(--_focus);
outline-offset: -5px;
box-shadow: inset 0 0 0 2px var(--_focus-inner);
```

Geometry, measured inward from the element border box:

| Zone | Distance from border edge | Width | Colour |
| --- | --- | --- | --- |
| Inner band | 0px to 2px inward | 2px | `--_focus-inner` |
| Outer band | 2px to 5px inward | 3px | `--_focus` |
| Total intrusion | 0px to 5px inward | 5px | - |

Band order is preserved (inner band adjacent to the element edge,
outer band inside it), so the learned shape is identical; only the
side of the edge changes. The 5px intrusion must be budgeted in the
control padding: no glyph, label, or icon may sit within 7px of the
edge of an inset-ring control (5px ring plus 2px clearance).

### 3.3 Radius inheritance

- The ring always inherits the focused element radius. No focus rule
  sets `border-radius`, and no pseudo-element ring uses a fixed
  radius.
- External: the inner shadow radius is element radius plus 2px; the
  outline radius is element radius plus 2px at its inner edge and
  plus 5px at its outer edge (browser outline behaviour). A pill
  (`border-radius: 999px`) therefore gets a pill ring; a square
  element gets a square ring.
- Inset: the inner band outer radius is the element radius; the
  outer band inner radius is `max(0px, radius - 5px)`. For radii of
  5px or less the outer band corners are square inside a rounded
  edge, which is acceptable and must not be "fixed" with a smaller
  ring.
- Card overlays (section 6.1) use `border-radius: inherit` on the
  stretched-link pseudo-element so the ring matches the card radius
  token exactly at every breakpoint.

### 3.4 Ring on each background family

The same construction is used on every background; this table is the
proof obligation the contrast matrix checks (section 10.2). "Carrying
band" is the band that provides the 3:1 edge against that background;
the other band provides the edge against the carrying band.

| Background | Light theme carrying band | Dark theme carrying band |
| --- | --- | --- |
| Surface / raised surface | Outer `#0A2540` | Outer `#A8D8FF` |
| Muted surface (`--bz-surface-muted`) | Outer | Outer |
| Primary fill (button, selected chip) | Inner `#FFFFFF` against fill; outer against inner | Inner `#050A14` against fill; outer against inner |
| Sale fill (brick-wine) | Inner | Inner |
| Danger / success / warning fill | Inner | Inner |
| Tinted soft surface (primary-soft, semantic tints) | Outer | Outer |
| Product image / photo / gradient | At least one band, per section 2 proof | At least one band, per section 2 proof |
| Scrim-adjacent chrome (drawer edge, sheet) | Inner against scrim; outer against surface | Inner against scrim; outer against surface |
| Marigold (star fill, never a focus background by design) | Outer, if it ever occurs | Inner, if it ever occurs |

Rules that follow:

- A control sitting on a filled background (primary button on a
  primary banner, white CTA on a promo gradient) uses the identical
  external construction. There is no "on-fill" ring variant and no
  `--bz-on-primary` outline; the current promo-banner white outline
  is replaced by the double ring, which is visible on both the
  gradient and the page surface around it.
- Focus on an element over an image (wishlist button over product
  media, gallery stage, thumbnail over photo) uses the external
  construction if the 5px footprint fits inside the media frame, and
  the inset construction if the control is flush with the frame edge.
  The media frame must not clip the ring: `overflow: hidden` on the
  media wrapper is permitted only with the inset construction on
  every focusable descendant.

### 3.5 `prefers-contrast: more`

Under `@media (prefers-contrast: more)` the outer band widens from
3px to 4px and nothing else changes: external `outline-width: 4px`
(total footprint 6px), inset `outline-offset: -6px` (total intrusion
6px). Scroll-padding values in section 5.3 already carry the extra
1px. This block is part of the canonical replicated focus block in
every component that has a focusable element.

## 4. `:focus-visible` versus `:focus`

### 4.1 Decision table

| Control class | Selector | Reason |
| --- | --- | --- |
| Links, buttons, chips, tabs, nav items, pagination, icon buttons, card stretched link, gallery thumbs, histogram rows, radio cards, swatches, stars (rating input), stepper buttons, disclosure summaries | `:focus-visible` | Pointer users do not need the ring; keyboard, switch, and voice users always get it |
| Text inputs, textarea, search input, OTP boxes, price inputs, quantity input, coupon input | `:focus` | Caret context: the ring is needed however focus arrived, including tap |
| Native `select` (sort-select, address-form) | `:focus` | Value is being changed; ring plus border change, section 6.2 |
| Native checkbox / radio / switch input (visually hidden, styled sibling) | `input:focus-visible + sibling` | Ring drawn on the visible track/box/card, never on the hidden input |
| Composite container (rail, radiogroup, gallery) | `:focus-within` supplementary only | May add a container tint; never the sole indicator, and the focused item always carries its own ring |
| Wrapper of a borderless inner input (search-bar, coupon-box, filter price) | wrapper `:focus-within` | The wrapper is the visible field; it carries the full input treatment of section 6.2, and the inner input `outline: none` is allowlisted only in this pairing (section 10.1) |

### 4.2 Hard rules

- `outline: none` and `outline: 0` are banned except the paired
  inner-input case above. There is no `:focus:not(:focus-visible)`
  reset block; components simply do not style `:focus` for the
  `:focus-visible` class of controls, so the user-agent default is
  never suppressed and then forgotten.
- Programmatic focus must show the ring. When a component moves
  focus itself (error summary link target, overlay initial focus,
  focus return per the Phase 1 fallback chain, roving-tabindex arrow
  move, OTP advance), it sets `data-bz-focus-ring` on the target in
  the same task, and the canonical selector list is
  `:focus-visible, [data-bz-focus-ring]:focus`. The attribute is
  removed on `blur` and on `pointerdown` inside the component. This
  closes the gap where a browser heuristic decides a scripted focus
  after a mouse click is not `:focus-visible`.
- Arrow-key moves inside a composite always show the ring on the
  newly focused item, including when selection does not follow focus
  (manual-activation widgets). Focus position and selection are
  separate marks (section 6).
- Focus ring z-order: a focused element that can be overlapped by
  siblings (rail items, grid cards, stacked chips) gets
  `position: relative; z-index: 2` in its focus rule so the full 5px
  footprint paints above neighbours. The stretched-link card ring is
  z-index 2 inside the card; wishlist and CTA buttons are z-index 3
  with their own rings.
- Hover, active, and selected styles never remove or shrink the
  ring. Precedence when states combine: focus ring geometry is
  invariant; only the element fill/border underneath may change.

## 5. Clipped containers and sticky chrome

### 5.1 Decision rule

Use the external construction when the element has at least 6px of
clearance on all four sides inside every clipping ancestor (5px ring
plus 1px anti-clip clearance). Otherwise use the inset construction.
Clearance may be created by container padding (preferred, keeps the
ring outside the control) or the ring moves inside; it may never be
created by shrinking the ring.

### 5.2 Named clipped contexts

| Context | Construction | Exact rule |
| --- | --- | --- |
| Mobile bottom nav slots | Inset | Slot fills the bar height and touches the safe-area edge, so external would clip. Ring inset 5px around the whole slot, not around the active pill. Icon plus label keep 7px edge clearance. The active pill remains inside the ring; pill and ring never merge |
| Category rail, chip rows, variant chip rows (horizontal scroll) | External with container padding | Rail carries `padding-block: 6px` and `scroll-padding-inline: 6px`; first and last items keep 6px inline clearance via rail padding-inline. If a host variant removes rail padding, items switch to inset; the component must not ship a variant where the external ring clips |
| Gallery thumbnail rail | External with container padding | Same 6px block padding and 6px scroll-padding-inline as rails. Thumbnail ring is around the thumb button, over the photo edge, section 6.6 |
| Filter panel facet lists, sort menu, combobox listbox | Inset | Rows are flush in a scrolling box; ring inset 5px on the row, row padding-inline at least 12px so the ring clears the label and count |
| Drawer, sheet, dialog internal lists | Inset for flush rows; external for padded controls | The overlay itself is never focusable and never ringed; initial focus lands on heading (tabindex -1, no ring) or first control (ring) per Phase 1 overlay rules |
| Table-like rows (price summary is not interactive; histogram rows are) | Inset | Section 6.5 |
| Sticky buy bar, sticky place-order bar, sticky header actions | Inset if flush with bar edge, else external | Bar padding-block at least 6px makes external legal; a full-bleed bar button uses inset |
| Toast action buttons | External | Toast padding at least 8px on all sides; ring must fit inside the toast so it is not clipped by the stack overflow |
| Carousel / product rail cards | External | Rail `padding-block: 6px`, `scroll-padding-inline: 6px`, card ring z-index 2 so it paints over the neighbouring card and the edge fade. Edge fades are `pointer-events: none` and paint below the focused card |

### 5.3 Scroll-padding for sticky chrome

A focused element must never be obscured by sticky chrome, ring
included (WCAG 2.2 focus-not-obscured). Host contract, documented in
the showcase foundations and applied by the showcase itself:

```css
html {
  scroll-padding-top: calc(var(--bz-sticky-top, 64px) + 8px);
  scroll-padding-bottom: calc(var(--bz-sticky-bottom, 64px) + env(safe-area-inset-bottom, 0px) + 8px);
}
```

- `--bz-sticky-top` is the host sticky header height (default 64px,
  so default scroll-padding-top is 72px). `--bz-sticky-bottom` is
  the bottom nav or sticky bar height, whichever is present (default
  64px; with a 56px primary sticky bar the host sets 56px). The 8px
  is 5px ring footprint plus 3px breathing room; it is not
  negotiable downward.
- Only one sticky bar at a time (Phase 1 touch rule), so one bottom
  value is always sufficient; when the bar swaps, the host updates
  the token in the same frame.
- Internal scroll containers (rails, listbox, facet list, drawer
  body, gallery thumb rail) carry `scroll-padding: 6px` on the
  scrolling axis minimum, 8px where a sticky sub-header sits inside
  the container (filter sheet heading), computed as sub-header height
  plus 8px.
- Programmatic `scrollIntoView` for a focused or roving item uses
  `block: "nearest", inline: "nearest"` and relies on scroll-padding;
  `scroll-margin` on items is banned as a substitute because it
  drifts per component. The one exception is the skip-link target
  heading, which carries `scroll-margin-top` equal to the
  scroll-padding-top formula.

## 6. Per-element focus indicators

### 6.1 Cards and stretched links (product-card, seller-card)

- The stretched link is the card action. Its ring is drawn on the
  stretched pseudo-element so the ring frames the whole card, not
  the title text: link `:focus-visible::after` (and
  `[data-bz-focus-ring]:focus::after`) gets the external construction
  with `border-radius: inherit`, `inset: 0`, z-index 2,
  `pointer-events: none` for the ring layer if a second pseudo is
  used; if the stretched pseudo itself is ringed, it keeps its
  click area.
- Card elevation shadow is preserved under the ring per section 3.1.
- Wishlist and add-to-cart buttons are separate tab stops above the
  stretched layer (z-index 3), each with the external construction;
  their ring may overlap the card ring zone but never the card
  content. When the wishlist button is focused, the card ring does
  not also show: one ring per focus position.
- In a grid, the focused card ring paints above adjacent cards
  (z-index 2 on the card host via `:focus-within` stacking only;
  `:focus-within` adds no visible style of its own on the card).
- A non-interactive card (seller-card without action, review-card)
  has no ring and no tabindex. Helpful-vote and similar inner buttons
  ring themselves externally.

### 6.2 Inputs: border plus ring (address-form, search-bar, coupon-box, otp-input, filter price, quantity input, sort-select)

Text-entry focus is border change plus double ring, on `:focus`:

```css
border-color: var(--_focus);
box-shadow: inset 0 0 0 1px var(--_focus), 0 0 0 2px var(--_focus-inner);
outline: 3px solid var(--_focus);
outline-offset: 2px;
```

- The inset 1px shadow thickens the 1px `border-strong` border to a
  visual 2px without layout shift. Border colour becomes the outer
  ring colour so border, inset line, and outer band read as one
  mark, separated from the field by the inner band.
- Invalid plus focused: border and inset line stay danger colour
  (the error mark), the double ring is unchanged, and the error is
  also carried by icon and text. Focus never recolours an error
  away, and error never recolours focus away.
- Valid/success styling never uses the focus geometry; a success
  check icon plus text carries it, border stays `border-strong`.
- OTP boxes: each box is a text input and gets the full treatment on
  `:focus`. The roving group has one tab stop (Phase 1 keymap); the
  focused box ring is external, OTP row gap at least 8px so adjacent
  rings do not touch (5px plus 5px would need 10px; 8px gap means
  rings of neighbouring boxes overlap only if both were focused,
  which cannot happen; the focused ring paints above the neighbour
  border via z-index 2).
- Quantity input inside the stepper: the stepper frame is the field.
  Input `:focus` rings the frame (wrapper `:focus-within` treatment);
  stepper buttons ring themselves with the inset construction
  because they are flush inside the frame. One ring at a time: when
  a button is focused the frame does not ring.
- Search-bar and coupon-box: wrapper carries the input treatment on
  `:focus-within`; the submit/go button inside rings itself inset
  (flush with wrapper edge) on `:focus-visible`, and the wrapper
  ring is suppressed while the button is the focus target
  (`:focus-within` ring applies only when the input matches
  `:focus`, expressed as `:has(> input:focus)` with a
  `:focus-within` fallback that still shows exactly one ring).
- Native select: same border-plus-ring on `:focus`; the chevron icon
  is `currentColor` and does not change colour on focus.

### 6.3 Radio cards (delivery-options, payment-picker, address type, variant size/colour groups)

- Native radio input, visually hidden but focusable; the card is the
  label. `input:focus-visible + .card` (or `:has(> input:focus-visible)`
  on the label) draws the external construction around the whole
  card. Where cards sit flush in a list with less than 6px gaps, the
  inset construction is used and card padding is at least 12px.
- Selected card: 2px primary border (1px border plus 1px inset
  shadow, no layout shift), primary-soft tint, and a check badge
  (filled disc, check glyph as SVG) at the inline-end top corner.
  Selected is therefore border weight plus tint plus icon, never
  tint alone.
- Selected plus focused: the double ring sits outside (or inside)
  the selected border with the inner band separating ring from
  border, so both marks remain fully visible. The check badge is
  never covered by the ring: badge inset at least 8px from card
  edges.
- Disabled-with-reason card: `aria-disabled`, still arrow-focusable
  (Phase 1), ring shows normally on focus; the reason text is
  full-strength text colour, the card content is muted, and a
  diagonal or lock icon plus words carry the state. A truly disabled
  card (native `disabled`) is not focusable and shows no ring.
- Button-radio fallback (only where Phase 1 permits it) follows the
  identical geometry on the button element with `aria-checked`.

### 6.4 Swatches (variant-picker colour, filter colour facet)

- Swatch button is at least 44px; the colour disc inside is at least
  28px with a 1px `border-strong` ring so white and pale colours are
  visible on light surfaces (2px in forced-colors, section 8).
- Focus: external double ring around the 44px button, never around
  the disc alone, so the target and the indicator agree. In a tight
  swatch grid with gaps under 6px, inset construction on the button.
- Selected: check badge (SVG check in a filled disc) overlapping the
  disc edge plus the colour name in text beside or below the swatch,
  plus `aria-checked`/`aria-pressed` per the group model. Selected
  never relies on a ring colour change, because focus owns the ring.
- Two-tone swatches: both halves inside one disc with the same
  border; the check badge sits on the disc boundary with its own
  surface-coloured outline of 2px so it reads on both halves.

### 6.5 Histogram rows (review-summary, filter rating rows)

- Each row is a button (filter toggle) or a link, one tab stop per
  row where rows are interactive; a purely informational histogram
  has no tab stops and the data is text.
- Focus: inset double ring on the full row (rows are flush), row
  padding-inline at least 12px, padding-block at least 8px. The bar
  track and fill sit inside the ring intrusion zone without being
  covered: bar inset from row edges at least 8px.
- Selected/active filter row: filled check or filled star icon plus
  bold row label plus `aria-pressed`; the bar fill colour does not
  change to signal selection.
- The percent and count are always text at the row end; the bar is
  never the only carrier of the value.

### 6.6 Gallery thumbnails and stage (image-gallery)

- Thumbnail rail is one roving tab stop (Phase 1). Focused thumb:
  external double ring around the thumb button (rail padding per
  section 5.2), radius inherits thumb radius. Current thumb:
  2px primary border (border plus inset shadow) plus `aria-current`;
  current plus focused shows both, inner band separating them,
  exactly as radio cards.
- Stage viewer trigger: inset double ring inside the stage frame
  (the stage is flush with its container), plus a visible zoom icon
  button affordance; focus never relies on the photo content.
- Prev/next buttons over the photo: external construction if their
  5px footprint fits inside the stage, else inset; they are removed
  from tab order where Phase 1 says so, but if focusable they ring
  identically. A button over a photo always has a solid surface
  backing disc so its icon contrast does not depend on the photo;
  the ring then sits on photo plus disc and the double band proof
  applies.

### 6.7 Stars (rating-stars input), chips, pagination, breadcrumb, header/footer links

- Rating input: each star is a 44px button/radio in one roving stop.
  Focus ring is external around the 44px target (star glyph centred,
  ring clear of neighbouring stars by the 44px pitch). The focused
  star also shows the preview fill state, but fill is not the focus
  mark; the ring is. Clear-to-zero control rings as a normal button.
- Chips (category, filter active chips, address type): pill radius
  inherited; external ring in padded rails, inset ring in flush
  wrapped rows where vertical gap is under 6px. Active chip:
  primary fill plus check icon plus `aria-pressed`; active plus
  focused: inner band separates ring from fill (section 3.4).
  Chip remove button is a separate stop with its own ring, inset if
  flush with the chip edge.
- Pagination: external ring per page button/link; current page is
  primary fill plus `aria-current="page"` plus bold numeral; current
  plus focused keeps both marks.
- Breadcrumb and footer/header text links: external ring with pill
  or small radius inherited from link padding box; links keep their
  underline rules (persistent inline, hover/focus in nav) in
  addition to the ring, never instead of it. Link padding-block at
  least 4px so the ring does not strike through adjacent lines;
  line-height and row gap at least 12px in footer link columns.
- Icon-only buttons (wishlist, cart, bell, close, dismiss): external
  ring around the 44px target; badge count sits inside the ring zone
  and is never clipped by it (badge offset at least 2px inside the
  button edge or the button carries 6px clearance in its container).

### 6.8 Switches, checkboxes, segmented control, quantity stepper buttons

- Switch: ring external around the track (minimum 44px target height
  via padding on the label). On state: knob position plus check or
  filled track plus text label; focus ring unchanged by state.
- Checkbox facet rows: native checkbox visible or styled box;
  `input:focus-visible` rings the box externally (box at least 20px,
  row padding gives clearance) or the full row inset where rows are
  flush; one or the other per component, documented in its spec,
  never both.
- Segmented control (filter sort segments): one roving stop; focused
  segment external ring, selected segment primary fill plus bold;
  container padding 6px so the ring is not clipped by the segment
  track.
- Stepper plus/minus: inset ring inside the stepper frame
  (section 6.2); limit state is `aria-disabled` plus reason
  announcement, ring still shows.

## 7. Forced-colors: global mapping

Applies under `@media (forced-colors: active)`. The user agent forces
author colours to the system palette and removes `box-shadow`,
`text-shadow`, and most background images. The design therefore
re-expresses every meaning that colour, tint, gradient, or shadow
carried, using system colours, borders, outlines, and the existing
icon-plus-text redundancy.

### 7.1 System colour vocabulary (closed list)

Only these keywords may appear in forced-colors blocks:
`Canvas`, `CanvasText`, `ButtonFace`, `ButtonText`, `ButtonBorder`,
`Field`, `FieldText`, `LinkText`, `Highlight`, `HighlightText`,
`GrayText`, `Mark`, `MarkText`. `AccentColor`, `SelectedItem`, and
other newer keywords are banned until support is uniform, because a
fallback that silently drops to inherited colour would lose the mark.
`transparent` is permitted only where the element must show the
forced background of its parent (for example a badge cut-out).

### 7.2 Global rules

| Meaning in normal mode | Forced-colors expression |
| --- | --- |
| Page / component background | `background: Canvas; color: CanvasText` |
| Raised surface distinguished by shadow | `background: Canvas; border: 1px solid ButtonBorder` (shadow is gone; border carries the boundary) |
| Overlay (drawer, sheet, dialog, popover, toast) | `background: Canvas; border: 2px solid CanvasText` on the exposed edges; scrim becomes transparent and the border alone separates overlay from page |
| Card boundary | `border: 1px solid ButtonBorder` |
| Decorative tint (category tint, primary-soft wash with no state meaning) | Removed: `background: Canvas`, no border added |
| State tint (selected wash, semantic alert tint, COD calm panel) | `background: Canvas; border: 1px solid CanvasText` plus the existing icon and heading word; tint never was the only cue and now carries none |
| Gradient (promo, flash-sale, hero, skeleton shimmer, progress sheen) | `background: Canvas; color: CanvasText; border: 1px solid CanvasText` where the gradient block was a bounded surface; gradient text becomes `CanvasText` solid |
| Primary button | `background: ButtonFace; color: ButtonText; border: 1px solid ButtonBorder` |
| Secondary / ghost button | `background: Canvas; color: ButtonText; border: 1px solid ButtonBorder` (ghost gains a border so the target boundary exists) |
| Link | `color: LinkText; text-decoration: underline` (underline forced on, including nav links) |
| Input field | `background: Field; color: FieldText; border: 1px solid ButtonBorder` |
| Placeholder | `color: GrayText` |
| Selected / checked / current | `background: Highlight; color: HighlightText` plus the existing check icon, bold, or `aria-current` mark; where a full Highlight fill would destroy inner structure (radio card with price rows), use `outline: 2px solid Highlight; outline-offset: -2px` plus check badge in `Highlight`/`HighlightText` instead of fill |
| Focus | Section 7.3 |
| Disabled (native) | `color: GrayText; border-color: GrayText; background: Canvas` (buttons `ButtonFace`); icon inherits `GrayText` via `currentColor` |
| Disabled-with-reason (`aria-disabled`, focusable) | Control content `GrayText`, reason text `CanvasText` at full strength, focus outline still `Highlight`; the reason is information, not part of the disabled control |
| Error | Border `2px solid CanvasText` (weight, not hue), error icon shape, error text `CanvasText`; `Mark`/`MarkText` reserved for text highlighting only, never for error |
| Success / warning / info | Icon shape plus heading word, `CanvasText`, `1px solid CanvasText` border on the alert surface; no system colour is spent on semantics |
| Sale / price emphasis | Price `CanvasText` bold as in normal mode; sale badge `Canvas` background, `CanvasText` text, `1px solid CanvasText` border, percent in words/figures as normal |
| Icons | `currentColor` throughout, inheriting the forced text colour of their context; filled state icons (heart saved, star, check seal) fill `Highlight` with `CanvasText` stroke where the shape needs an edge |
| Skeleton | `background: Canvas; border: 1px dashed GrayText`, animation none; still `aria-hidden` with container `aria-busy` |
| Progress / countdown bar | Track `Canvas` with `1px solid CanvasText` border; fill `Highlight`; value always also text |
| Scrollbar-adjacent edge fades, image overlays, scrims over photos | Removed (`background: transparent`); any text that sat on them gets `background: Canvas; color: CanvasText` backing |

### 7.3 Focus in forced-colors

The inner shadow band is removed by the user agent, so the outline
carries the indicator alone and widens its offset role:

- External contexts: `outline: 3px solid Highlight; outline-offset: 2px`.
  The 2px offset gap shows `Canvas` (or the element background edge),
  separating outline from border so focus and selected-border marks
  stay distinct.
- Inset contexts: `outline: 3px solid Highlight; outline-offset: -3px`
  (flush inside the edge; the 2px inner band space is reclaimed
  because there is no inner band to place).
- Selected plus focused, external: selected fill is `Highlight`, the
  focus outline at 2px offset sits on `Canvas` around it, so a
  `Canvas` gap separates two `Highlight` zones and both read.
- Selected plus focused, inset (flush chip, bottom-nav slot, listbox
  row): outline colour switches to `HighlightText` at
  `outline-offset: -3px`, drawing the ring inside the `Highlight`
  fill. A `Highlight` outline inside a `Highlight` fill is a defect.
- Input focus: border `2px solid CanvasText` (border plus inset
  shadow collapses to a real 2px border; the 1px layout shift is
  accepted in forced-colors only, or pre-reserved by a 2px
  transparent border in the forced-colors block at rest), plus
  `outline: 3px solid Highlight; outline-offset: 2px`. Invalid plus
  focused keeps the 2px border and error icon/text; the outline is
  unchanged.
- `prefers-contrast: more` combined with forced-colors: outline
  width 4px, offsets unchanged.

### 7.4 Data graphics: stars, histogram, badges, dots

- Rating stars, display: filled portion fill `Highlight`, stroke
  `CanvasText` 1px; unfilled portion fill `Canvas`, stroke
  `CanvasText`. Fractional clip keeps the same split. The numeric
  rating text beside the stars is mandatory in all modes, so the
  graphic is redundant, never sole carrier. Marigold is gone and
  nothing depends on it.
- Rating stars, input: same fill rule for the chosen value; focused
  star gets the section 7.3 outline around its 44px target; hover
  preview fill uses `Highlight` at the previewed value with the
  committed value still announced in text.
- Histogram: track `Canvas` with `1px solid CanvasText` border, fill
  `Highlight`, row label and percent/count `CanvasText`. A zero bar
  shows the empty bordered track, not nothing. Active filter row:
  check icon plus bold label (fill colour does not change).
- Count badge (cart, bell, bottom nav): `background: Highlight;
  color: HighlightText; border: 1px solid Highlight`. The count is
  also in the accessible name, as in normal mode.
- Dot badge (unread, stock dot): fill `CanvasText`, `2px solid Canvas`
  ring so it separates from the icon beneath; stock state also
  varies shape (filled disc in stock, half disc low, hollow disc
  out) and always has adjacent words. A dot alone never carries
  meaning in any mode.
- Status badges (verified, COD, delivery promise, trust): `Canvas`
  background, `CanvasText` text and icon, `1px solid CanvasText`
  border. One trust badge per entity rule is unchanged.
- Timeline (order-timeline): reached steps filled `Highlight` disc
  with `HighlightText` check icon; current step `2px solid
  CanvasText` ring plus bold label plus visually-hidden state text;
  upcoming steps hollow `Canvas` disc, `1px solid GrayText` border,
  `GrayText` label only if the step is genuinely unavailable,
  otherwise `CanvasText`. Connector line `CanvasText` for reached
  segment, `GrayText` dashed for upcoming. Exception states keep
  their icon shape and words.

## 8. `forced-color-adjust` ban and allowlist

- `forced-color-adjust: none` is banned everywhere except the closed
  allowlist below. The default `auto` is not restated; absence is
  the norm and the validator checks for the banned value only.
- Allowlist (exhaustive; adding an entry requires amending this
  section, not a code comment):

| Selector context | Why | Compensating requirements |
| --- | --- | --- |
| variant-picker swatch disc (the disc element only, not the button, label, or check badge) | The colour is the data being chosen | `2px solid ButtonBorder` border on the disc in forced-colors; colour name in text always rendered; selected check badge in `Highlight`/`HighlightText`; focus outline on the button per section 7.3 |
| filter-panel colour facet swatch disc (disc only) | Same data-colour reason | Same border, name, check, and focus requirements |
| CSS-gradient or CSS-colour placeholder that stands in for a product colour (only where no photo exists) | Same data-colour reason | Same border plus name; a placeholder for a photo (no colour data) is not allowlisted and becomes `Canvas` with `ButtonBorder` border and no-photo icon |

- Product art exception, precisely scoped: real product photography
  (`img` in product-card media, image-gallery stage and thumbs,
  review photos, seller avatar photo) is not recoloured by forced-
  colors mode and needs no declaration. It is exempt from the
  recolour expectation, not an allowlist entry: writing
  `forced-color-adjust: none` on an `img` is still a validator
  failure, because the declaration is unnecessary and would mask
  future misuse. Text or badges overlaid on photos get `Canvas`
  backing per section 7.2 so they never depend on photo content.
- Empty-state illustrations, category icons, payment marks, logo
  lockup: never allowlisted. They recolour via `currentColor` to
  `CanvasText` (or `Highlight` for the single accent shape where the
  illustration spec names one). Brand-colour preservation is not a
  reason.
- The swatch disc border colour is declared inside the forced-colors
  block as `ButtonBorder`, so even the allowlisted element takes its
  edge from the system palette; only the fill keeps author colour.
  A white swatch on `Canvas` is therefore visible by its border, and
  a black swatch in a dark forced theme likewise.

## 9. Forced-colors mapping per component family

Every component ships the block; this table names the component-
specific mapping beyond section 7. All 32 components are listed.

### 9.1 Navigation and chrome

| Component | Mapping |
| --- | --- |
| market-header | Bar `Canvas`, bottom border `1px solid ButtonBorder`; logo `CanvasText`; action buttons `ButtonText` on `Canvas` with count badge per 7.4; sticky shadow replaced by the bottom border; search field per input rule |
| mobile-bottom-nav | Bar `Canvas`, top border `1px solid ButtonBorder`; inactive slot `CanvasText`; active slot `Highlight` background, `HighlightText` icon and label, filled icon variant retained; badge per 7.4; focus inset per 7.3, `HighlightText` outline when the focused slot is the active slot |
| market-footer | `Canvas`, top border `1px solid ButtonBorder`; links `LinkText` underlined; trust strip chips bordered `CanvasText`; payment chips `Canvas` with `1px solid ButtonBorder`, generic icon plus label |
| breadcrumb-trail | Links `LinkText` underlined; chevrons `CanvasText`; current crumb `CanvasText` bold, `aria-current` unchanged |
| pagination-bar | Page buttons `ButtonFace`/`ButtonText`/`ButtonBorder`; current page `Highlight`/`HighlightText` bold; disabled prev/next `GrayText` |

### 9.2 Discovery

| Component | Mapping |
| --- | --- |
| search-bar | Wrapper field rule (7.2); suggestions listbox `Canvas`, `2px solid CanvasText` border; active option `Highlight`/`HighlightText`; matched-text emphasis bold plus underline, never `Mark` alone (if `Mark` is used it pairs with bold); clear and camera ghost buttons gain `ButtonBorder` border |
| category-rail | Tiles `Canvas`, `1px solid ButtonBorder`, category tint removed, icon `CanvasText`; active tile `Highlight`/`HighlightText` or 2px `Highlight` inset outline plus bold label (one choice per variant, documented); edge fades removed |
| filter-panel | Panel/sheet `Canvas` with overlay border rule; facet rows inset focus; checkbox box `Field`/`ButtonBorder`, checked fill `Highlight` with `HighlightText` check; switch track `Canvas` bordered, on-state track `Highlight`, knob `HighlightText` with `CanvasText` border; price inputs field rule; active chips `Highlight`/`HighlightText` with remove button `HighlightText`; histogram per 7.4; colour facet swatches per section 8 |
| sort-select | Native select field rule; the user agent renders the popup; chevron `CanvasText` |

### 9.3 Product and social proof

| Component | Mapping |
| --- | --- |
| product-card | Card `Canvas`, `1px solid ButtonBorder`; media photo unchanged (section 8), no-photo placeholder `Canvas` bordered with icon; sale badge per 7.2; wishlist heart outline `CanvasText`, saved fill `Highlight` stroke `CanvasText`, label text carries state; rating stars per 7.4; stock dot per 7.4 with words |
| image-gallery | Stage photo unchanged; stage frame `1px solid ButtonBorder`; thumbs photo unchanged with `1px solid ButtonBorder`, current thumb `3px solid Highlight` border (border, so it survives where outline space is clipped) plus `aria-current`; focused thumb outline per 7.3 outside the border; counter text `Canvas` backing chip bordered `CanvasText` |
| price-tag | `CanvasText`; sale price bold, struck MRP `GrayText` only if the struck value is also labelled in text (it is, via visually-hidden template), otherwise `CanvasText`; percent badge per 7.2 |
| rating-stars | Per 7.4, display and input |
| review-card | Card border rule; verified chip bordered `CanvasText` with check icon; photo strip photos unchanged, bordered; helpful button `ButtonFace` rule, voted state `Highlight`/`HighlightText` plus bold count |
| qa-item | Answerer role chip bordered; verified treatment as review-card; helpful/report buttons as review-card |
| seller-card | Card border rule; avatar photo unchanged or initials disc `Highlight`/`HighlightText`; metric values `CanvasText`, sample-size text `CanvasText` (never `GrayText`: it is evidence, not decoration) |

### 9.4 Choice and forms

| Component | Mapping |
| --- | --- |
| variant-picker | Chips button rule, selected chip `Highlight`/`HighlightText` plus check; swatches section 8; disabled option `GrayText` content, reason `CanvasText`, diagonal strike line `GrayText` retained as shape cue; size-guide link `LinkText` |
| delivery-options | Radio cards: card `Canvas` `1px solid ButtonBorder`; selected `2px solid Highlight` inset outline plus check badge `Highlight`/`HighlightText` (fill variant banned here because fee/ETA rows must stay readable); disabled-with-reason per 7.2 |
| payment-picker | As delivery-options; generic payment icons `CanvasText`; fee/total rows `CanvasText` |
| address-form | Fields field rule; error border 2px `CanvasText` plus icon and text; address-type chips as variant chips; saved-address card as radio card |
| coupon-box | Field rule; applied state check icon plus `CanvasText` border weight 2px on the applied panel; voucher picker rows inset focus, selected row `Highlight`/`HighlightText` |
| otp-input | Boxes field rule; filled box border `CanvasText` 2px (state by weight, not hue); error boxes 2px border plus error text; success check icon plus text; resend link `LinkText`, countdown text `CanvasText` |
| quantity-stepper | Frame field rule; buttons `ButtonFace` rule with inset focus; limit-disabled button `GrayText`, reason announced and shown where space allows |

### 9.5 Cart, checkout, and status

| Component | Mapping |
| --- | --- |
| cart-drawer | Overlay border rule; heading count `CanvasText`; empty-state illustration `CanvasText`; checkout primary button button rule; continue-shopping link `LinkText` |
| cart-line-item | Row separators `1px solid ButtonBorder`; stock/price-changed notices icon plus words, bordered panel; undo button button rule; quantity stepper as above |
| price-summary | Rows `CanvasText`; due-on-delivery hero amount bold `CanvasText` with label; savings row sign plus label, `CanvasText`; divider `1px solid ButtonBorder`; definition-list semantics unchanged |
| flash-sale-countdown | Gradient removed: `Canvas`, `2px solid CanvasText` border; digits `CanvasText` tabular; state words (live/ending/ended) carry urgency, never colour; progress fill `Highlight` on bordered track |
| promo-banner | Gradient removed per 7.2; CTA button rule (primary on `Canvas`, not white-on-gradient); dismiss ghost button gains border; terms text `CanvasText` |
| toast-stack | Toast `Canvas`, `2px solid CanvasText` border, kind icon shape plus kind word; undo/action buttons button rule; countdown ring stroke `Highlight`, track `GrayText`, and the remaining time is never the only undo signal (persistent undo affordance per Phase 1) |
| empty-state | Illustration strokes `CanvasText`, single accent shape `Highlight` where specified; heading/body `CanvasText`; primary/secondary CTA button rules |
| skeleton-card | Per 7.2 skeleton rule; geometry identical to product-card so forced-colors layout matches |
| order-timeline | Per 7.4 timeline rule |

## 10. Verification specification

### 10.1 Static validator rules (CI, every component file)

Focus rules:

- F1. Every component with a focusable element contains the canonical
  focus block: external construction values exactly `outline: 3px`,
  `outline-offset: 2px`, `box-shadow: 0 0 0 2px` with the private
  aliases; inset values exactly `outline-offset: -5px` and
  `inset 0 0 0 2px` where the inset construction is used. Any other
  width or offset is a failure, not a warning.
- F2. No `outline: none` or `outline: 0` except the paired inner-
  input allowlist (search-bar, coupon-box, filter price inputs),
  each allowlist entry naming the wrapper `:focus-within`/`:has`
  rule that must exist in the same file.
- F3. No focus rule whose only indicator is `box-shadow`,
  `border-color`, `background`, or `color`. Every `:focus-visible`
  and input `:focus` rule sets `outline` in the same rule or in the
  canonical block it extends.
- F4. Focus colours come only from `--_focus` / `--_focus-inner`
  aliases. `--bz-primary`, `--bz-accent`, semantic tokens, raw hex,
  and `currentColor` in a focus outline are failures.
- F5. Interactive-selector inventory: every selector matching
  `button`, `a[href]`, `input`, `select`, `textarea`, `[tabindex]`
  (excluding `-1`), and every element with a click handler in the
  component manifest has a `:focus-visible` or `:focus` rule per the
  section 4.1 class table. A new interactive element without a focus
  rule fails CI.
- F6. No positive `tabindex`; no `transition` listing `outline` or
  `box-shadow`; no `border-radius` inside a focus rule.
- F7. Inset construction only in the section 5.2 named contexts,
  recorded per component in the manifest; an inset ring elsewhere
  requires amending section 5.2.
- F8. Scroll containers declare `scroll-padding` of at least 6px on
  the scrolling axis; rails declare the 6px block padding. Showcase
  declares the section 5.3 host formula.

Forced-colors rules:

- C1. Every one of the 32 component files contains exactly one
  `@media (forced-colors: active)` block. Zero blocks or two blocks
  both fail.
- C2. Inside the block, colour values come only from the section 7.1
  closed keyword list plus `transparent` and `currentColor`. Raw
  hex, `rgb()`, `color-mix()`, and author tokens are failures.
- C3. `forced-color-adjust: none` appears only on allowlist
  selectors (section 8), matched by selector text against the
  allowlist data file; any other occurrence fails, including on
  `img`.
- C4. Every forced-colors block contains the focus rule for its
  focusable elements (`Highlight` outline, `HighlightText` for inset
  selected contexts where applicable) and a `GrayText` disabled rule
  where the component has a disabled state.
- C5. No `box-shadow`, `text-shadow`, gradient, or `background-image`
  declaration inside the forced-colors block except explicitly
  setting them to `none`.
- C6. Selected/checked/current selectors in normal mode have a
  corresponding forced-colors rule using `Highlight` (fill or
  outline per section 7.2); the validator pairs selectors by the
  state class/attribute names in the manifest.

### 10.2 Contrast matrix additions

The Phase 1 token-pair matrix gains these rows, computed for light
and dark, normal and CVD-simulated (deuteranopia, protanopia,
tritanopia):

- `--_focus` against `--_focus-inner`: at least 7:1 (canonical pair
  exceeds 12:1).
- For each background in section 3.4 (surface, raised, muted,
  primary fill, sale fill, each semantic fill, each soft tint):
  `max(contrast(--_focus, bg), contrast(--_focus-inner, bg))` at
  least 3:1, target 4.5:1. A row where both bands fall below 3:1 is
  a hard failure with no exemption.
- Simulated rows assert the same maxima; hue shift under simulation
  must not drop either band below the floor, which the lightness-
  separated pair guarantees by construction.

### 10.3 Playwright test specification

Browser: Chromium (forced-colors emulation is Chromium-only;
Firefox/Windows High Contrast behaviour is covered by the manual
matrix note in section 11). Emulation via
`page.emulateMedia({ forcedColors: 'active' })` and context option
`forcedColors: 'active'`, crossed with `colorScheme: 'light'` and
`'dark'`, viewports 390x844 and 1440x900.

Normal-mode focus tests (no forced-colors):

- T1. Keyboard-only journey browse to checkout (Phase 1 acceptance):
  at every Tab stop, assert the focused element computed
  `outline-width` is `3px`, `outline-style` is `solid`,
  `outline-offset` is `2px` or `-5px` per its manifest context, and
  `box-shadow` contains the 2px inner band. Assert
  `document.activeElement` is never `body` after any component-
  initiated focus move.
- T2. Focus-not-obscured: for every stop in T1, the focused element
  bounding box expanded by 5px does not intersect the sticky header,
  bottom nav, or sticky bar bounding boxes.
- T3. Clipped-ring pixel check: screenshot each rail, chip row,
  bottom nav, and thumb rail with first, middle, and last items
  focused; assert by image sampling that ring-coloured pixels exist
  on all four sides of the focused item (external) or inside all
  four edges (inset). Screenshots uploaded as artifacts with the
  Phase 1 manifest fields; no pixel-diff gate until baselines are
  owner-approved.
- T4. Programmatic focus: trigger error summary, open and close
  drawer and filter sheet, remove a cart line item, advance OTP;
  assert the ring is computed-visible at each landing point
  (`data-bz-focus-ring` present or `:focus-visible` matches).
- T5. Pointer focus: click a button and a chip; assert no ring
  (outline-style none from the component, caret-context inputs
  excepted: click each input type and assert border-plus-ring).

Forced-colors tests:

- T6. Presence and system mapping: mount every component in its
  showcase states matrix under `forcedColors: 'active'`; assert
  computed `box-shadow` is `none` on cards, drawer, toast, and
  popovers, and that each has a non-none border width. Assert body
  text and background resolve to different colours (Canvas versus
  CanvasText as resolved rgb values in the emulated theme).
- T7. Focus: Tab through the T1 journey under forced-colors; at
  every stop assert computed outline is `3px solid` with offset
  `2px` (external) or `-3px` (inset), and outline colour differs
  from both the element background and the page background. For
  selected-plus-focused inset cases (active bottom-nav slot, active
  chip in flush row, active listbox option) assert outline colour
  equals the selected text colour (HighlightText) and differs from
  the selected background (Highlight).
- T8. Selected states: for each radio card group, chip group,
  swatch group, pagination, category rail, and bottom nav, assert
  the selected element computed background or outline colour differs
  from unselected siblings, and the check icon or bold label is
  present in the accessibility tree snapshot.
- T9. Data graphics: rating display at 0, 2.5, and 5; histogram with
  a zero row; count badge; stock dots in all three states. Assert
  filled versus unfilled star fill colours differ, histogram fill
  differs from track, badge text differs from badge background, and
  the numeric text is present. Screenshot contact sheet per theme.
- T10. Swatch exception: assert the swatch disc computed
  `forced-color-adjust` is `none`, its border width is `2px`, the
  colour name text is visible, and every other element in the
  component computes `forced-color-adjust: auto`. Assert a white
  swatch disc border colour differs from the page background.
- T11. Disabled: native disabled controls compute to the GrayText
  resolved colour and are not tab stops; `aria-disabled` options
  are arrow-focusable, show the T7 outline, and their reason text
  computes to the CanvasText resolved colour, not GrayText.
- T12. Gradients and tints: promo-banner, flash-sale-countdown,
  skeleton-card under forced-colors assert computed
  `background-image` is `none`, text colour differs from background,
  and skeleton animation name is `none`.
- T13. Full-page passes: showcase home, component detail, and
  checkout pattern pages under forced-colors at both viewports and
  both colour schemes; zero console errors, zero horizontal
  overflow, rendered emoji scan clean, screenshots uploaded with
  manifest (route, viewport, theme, forced-colors flag, commit SHA).

## 11. Honest limits

- Playwright forced-colors emulation approximates Windows High
  Contrast themes; it does not prove behaviour in every Windows
  theme or in Firefox forced-colors. A manual pass on Windows with
  at least one dark and one light high-contrast theme is a release
  checklist item, recorded with versions, per the Phase 1 manual
  matrix rule.
- The double-band proof guarantees a 3:1 edge against any single
  background colour; a photograph with a hard edge exactly under the
  ring can still reduce legibility locally. The 5px total width and
  the solid backing discs on over-photo buttons are the mitigation;
  no ring design fully solves arbitrary imagery.
- Hosts that override the focus token pair, remove rail padding, or
  omit the scroll-padding host contract can break guarantees this
  spec makes. The validator covers the library and showcase; host
  compliance is documented contract, checked by the contrast matrix
  only for the canonical pair.
- `data-bz-focus-ring` depends on components setting it at every
  programmatic focus move; T4 covers the named moves, and a missed
  move degrades to the browser `:focus-visible` heuristic, not to
  no focus, because `outline: none` resets are banned.
