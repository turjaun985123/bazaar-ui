# BazaarUI — Icon Geometry Language and Logo Mark

Seat 12, Phase 2 design. Design spec only; appliers implement from this file.
Grounding: Phase 1 `docs/redesign/research-integration.md` — iconography
(stroke exactly 1.8, keylines, optical corrections, filled allowlist, size
scale 14–32, namespaces, manifest hash drift check), header logo (custom
inline SVG bazaar arch over river-wave, wordmark real text, home-href lockup,
favicon and showcase use the same mark), and colour-vision silhouette law
(shape first, word second, lightness third, hue last; greyscale silhouette
test; marigold rationed, stars first).

## 0. Non-negotiable law (restated for appliers)

1. Zero emoji, zero icon fonts, zero external icon libraries, zero image
   icons. Every icon is hand-built inline SVG in this geometry language.
2. `viewBox="0 0 24 24"` for every icon (logo is the sole 32 exception,
   section 10; `empty-` scenes 120 and `prod-` art 240 are illustrations,
   not icons, and inherit this language scaled).
3. Stroke exactly `1.8` user units, `stroke-linecap="round"`,
   `stroke-linejoin="round"`, `fill="none"` on the `<svg>` root unless the
   key is a `-fill` variant or a listed filled detail (section 5).
4. Colour is `currentColor` only. An icon never carries its own hue, never
   a gradient, never opacity below 1 to fake a second tone. State colour
   comes from the host control's text colour token.
5. Decorative by default: `aria-hidden="true" focusable="false"`, no
   `<title>`, no `role`. The accessible name lives on the control
   (visible label or visually-hidden span). An icon is never the only
   carrier of meaning where Phase 1 requires a word.
6. Key-based attributes only (`icon="cart"`, `kind="cat-grocery"`). Hosts
   never pass path data, SVG markup, or icon URLs. Unknown key renders
   the generic fallback (section 8), never nothing, never a broken box.
7. Each component embeds only its own subset (section 7). Duplication
   across components is expected and correct; drift between copies is a
   CI failure (section 6).

## 1. Grid, live area, padding

```
 0    2    3              21   22    24
 |----|----|----------------|----|----|
      trim  live area        trim
      zone  (centre-lines)   zone
```

- **Canvas:** 24 x 24. Centre is (12, 12). Coordinates are authored to
  one decimal place maximum (two only where a computed polygon needs it,
  e.g. star). No coordinate may be tuned by eye past 0.1 granularity.
- **Live area:** path centre-lines live inside 3..21 on both axes
  (18 x 18). With the 1.8 stroke (0.9 each side) the painted extent of a
  live-area edge is 2.1..21.9.
- **Trim zone:** 2..22. Painted pixels may enter the trim zone only via
  optical overshoot (section 3) or a round cap on a diagonal terminal.
  Nothing paints outside 1.6..22.4; the outer 1.6 units are guaranteed
  clear so icons never visually touch adjacent text or a badge ring.
- **Padding is part of the icon.** Appliers must not crop, must not add
  CSS padding to compensate, and must size the `<svg>` box exactly to
  the size-scale value (section 4). Alignment is by the 24 box, never by
  the painted glyph.
- **Baseline:** icons align `vertical-align: -0.125em` equivalent inside
  text rows (flex `align-items: center` preferred). Do not baseline-shift
  individual keys; optical centring is baked into the path (section 3).

## 2. Keyline shapes

Every icon is drawn on exactly one primary keyline; secondary elements
align to its edges or to the centre cross (x = 12, y = 12). Keylines are
centre-line dimensions.

| Keyline   | Centre-line bounds            | Use for                                  |
|-----------|-------------------------------|------------------------------------------|
| Square    | x 4..20, y 4..20 (16 x 16)    | containers, cards, grid, document, box   |
| Circle    | cx 12, cy 12, r 8.4           | disc badges, avatar, info, clock         |
| Landscape | x 3..21, y 5..19 (18 x 14)    | card/payment, image, wallet, banner      |
| Portrait  | x 5.5..18.5, y 3..21 (13 x 18)| phone, receipt, document, tag            |
| Diamond   | points (12,3.4) (20.6,12) (12,20.6) (3.4,12) | warning-adjacent, gem, location pin body |

Rules:

- The square is deliberately smaller than the live area: a 16-unit square
  and an r8.4 circle paint to comparable visual weight. Drawing a square
  at 3..21 makes it shout next to every circle; banned.
- Landscape/portrait use the full 18 on their long axis and 14/13 on the
  short axis; the short axis is centred (landscape y 5..19, portrait
  x 5.5..18.5).
- A glyph whose silhouette is neither (heart, cart, bell, shield) is
  fitted so its painted area approximates the circle keyline's area and
  its widest extent touches the live-area edge on at most two sides.
- Internal elements snap to a 1-unit sub-grid offset from the keyline
  edge (e.g. lines inside a square at x 7.5 / 16.5), never to arbitrary
  fractions. Half-unit positions are allowed only for symmetry about 12.

### 2.1 Corner radius language

- Outer container corners: `r = 3` (square, landscape, portrait keylines).
- Inner nested corners: `r = outer r - inset`, minimum 1.2. A rect inset
  3 units inside an r3 container gets r1.2 (clamped), never r3 again —
  concentric corners are what make the set look drawn by one hand.
- Small elements (chips, keys, teeth) fully round: radius = half the
  short side (pill), or r1.2 minimum.
- Points that mean direction or sharpness (chevron apex, star points,
  arrow head, roof apex, pin tip) stay pointed; the round join (1.8
  stroke) softens them by exactly 0.9. Never add a fillet arc to a point.
- Organic curves (heart lobes, bell skirt, arch) use cubic beziers with
  control points on the sub-grid; no arc segments except true circles
  and container corners.

### 2.2 Stroke terminals and joins

- All terminals round-capped. A terminal that meets another stroke
  (T-junction, door leg meeting floor) must overlap the target
  centre-line by at least 0.4 so no hairline notch opens at 14px.
- Terminals never end flush against a parallel stroke closer than the
  gap rule (2.3); either join it or stop a full gap short.
- Diagonal terminals (search handle, pencil, slash) end on the trim-zone
  diagonal so the round cap paints to the same visual corner as a square
  keyline corner.
- No stroke may taper, and no shape may fake weight with a doubled
  parallel line. Weight is 1.8 everywhere, including `-fill` outlines.

### 2.3 Gap rules (negative space)

- Minimum clear gap between two painted stroke edges: **1.8 units**
  (one stroke width). Centre-line distance therefore at least 3.6 for
  parallel strokes. This is the single most important legibility rule at
  14px: 1.8 units paints as 1.05px.
- A deliberate break in a stroke (overlap knockout, slash through an
  eye, door opening in a floor line) is exactly **2.2 units** of missing
  centre-line, centred on the crossing element, so the break reads as
  intentional at every size.
- Counters (enclosed negative space: heart interior is not a counter;
  the hole in a tag, a lock shackle void, a magnifier lens) minimum
  inscribed circle diameter **3.2 units**.
- Dots: filled circles only (section 5), diameter **2.6 units**
  (r 1.3) standard, r 1.5 when the dot is the sole detail (info `i`
  stem dot, more-horizontal). A stroked tiny circle is banned — it
  collapses to a blob with a pinhole at 14px.

## 3. Optical corrections

Geometry is corrected so icons *look* equal, not measure equal. These
corrections are mandatory and already baked into the exemplars (section 9).

1. **Circle overshoot:** a circle keyline glyph (r 8.4) extends 0.4
   beyond where a square's edge would sit at equal weight. Points and
   apexes (triangle, star top, roof, pin tip, chevron apex) overshoot
   0.6 beyond the live-area edge they face. Flat edges never overshoot.
2. **Visual centre shift:** glyphs with mass at the top (chevron-down,
   heart, bell, download arrow) shift down 0.4–0.6; mass at the bottom
   (chevron-up, upload) shift up. Chevron-down spans y 9.5..15.5
   (centre 12.5), not 9..15. Heart spans y 4.8..20.4. Star centre sits
   at y 12.3 with top point at 3.4.
3. **Diagonal weight:** a 45-degree stroke paints thinner across its
   bounding box than a horizontal one; diagonal-dominant glyphs
   (search handle, slash, percent) extend 0.5 further along their axis
   to compensate. Stroke width itself never changes.
4. **Asymmetric mass:** cart, reply, tag extend toward their light side
   until left/right painted areas balance about x = 12 within roughly
   10 percent. The cart basket's right edge (20.8) sits further out than
   its handle start (3.2) because the handle is one thin stroke.
5. **Horizontal bars** (menu, list, minus) sit on whole or half units so
   they rasterise evenly at 16/20/24; a bar at y 12.3 smears at every
   size. Verticals likewise.
6. **Aperture widening:** openings (C-shaped arcs, open box, share tray)
   open at least 70 degrees of arc or 4 units of mouth, whichever the
   glyph allows; narrow apertures close up visually at 14px.

## 4. Size scale and detail minimums

Allowed rendered sizes (CSS px, square box): **14, 16, 18, 20, 22, 24,
28, 32**. No other size, no fractional size, no `em`-scaled icon except
where the component's own spec maps its font step onto one of these.

| Size | Role                                                        |
|------|-------------------------------------------------------------|
| 14   | inline with 12–13px meta text, chip glyphs, star in dense rows |
| 16   | inline with body text, table/list row glyphs, breadcrumb sep |
| 18   | default control icon (buttons, inputs, nav items)           |
| 20   | header actions, bottom-nav items, card actions              |
| 22   | bottom-nav active, sheet headers                            |
| 24   | empty-state companion, feature rows, logo minimum neighbour |
| 28   | category rail tiles, payment method marks                   |
| 32   | hero/feature illustration-adjacent, showcase specimens       |

Detail budget, judged at **14px** (scale 0.583; 1.8 stroke = 1.05px):

- At most **5 separate elements** (paths + circles) per icon; at most 3
  for icons used at 14 (chevrons, check, plus, star, heart).
- No detail smaller than the section 2.3 minimums. If a detail cannot
  survive 14px, it is deleted from the master path — there is no
  size-specific alternate path. One path, all sizes.
- Parallel interior lines: maximum 2 (e.g. document text lines), spaced
  at least 3.6 centre-line apart, shortened at least 2 units from the
  container walls.
- Teeth, ticks, and serrations: minimum pitch 3.6 units (receipt edge,
  gear). A gear therefore has at most 6 teeth in this system; if it
  needs 8 to read as a gear, use a different metaphor (sliders).
- Every icon must pass the **14px squint test**: rendered at 14 in pure
  black on white and in pure white on black, a reviewer who knows the
  set names it without hesitation, and does not confuse it with any
  other key that can appear on the same surface (section 11).

Touch targets are the control's job (44px floor per Phase 1), never the
icon's; a 14px icon inside a 44px button is correct and expected.

## 5. Filled variants

Outline is the default voice. Fill means *selected / active / saved* —
it is a state signal, never decoration, and never colour-only (Phase 1:
pill + filled icon + weight for active nav).

### 5.1 Allowlist (closed)

A `-fill` variant may exist only for: `home`, `categories` (grid),
`cart`, `heart`, `bookmark`, `bell`, `star`, `pin`, `user`, `check-disc`,
`warning-triangle` (semantic disc/triangle family), `play`. Adding a key
to this list is a design decision recorded in the manifest, not an
applier choice. Everything else is outline at all times; an active state
for a non-allowlisted icon uses weight, pill, underline, or label.

Where each is used: bottom-nav/header active destination (`home-fill`
etc.), saved wishlist (`heart-fill`, in the saved token colour, fill is
the cue per Phase 1), rating value (`star-fill` in marigold with the
darker 1.8 stroke retained so the star edge meets 3:1), semantic status
(`check-disc-fill` success disc, `warning-triangle-fill`), media play.

### 5.2 Construction

- Same outer silhouette path as the outline key, byte-identical `d`.
  `fill="currentColor"` plus the same 1.8 round-joined stroke, so the
  painted extent is identical and swapping states never shifts layout
  or optical centre.
- Interior detail lines are **deleted**, not kept as background-coloured
  strokes. If a counter must survive (grid cell gaps, pin centre hole,
  check inside disc), it is knocked out with `fill-rule="evenodd"` in
  the same path, counter minimum 3.2 units (2.3). The check inside
  `check-disc-fill` is a knockout stroke-shaped subpath, minimum width
  2.2, so it survives 14px.
- Filled detail dots (cart wheels, info dot, more-ellipsis) are the only
  filled elements allowed inside an otherwise outline icon: r 1.3–1.5
  circles, `fill="currentColor" stroke="none"`, listed per key in the
  manifest as `detail: "dot"`.

## 6. Naming, key grammar, manifest

### 6.1 Key grammar

```
key        := [namespace "-"] name ["-fill"]
namespace  := "cat" | "pay" | "empty" | "prod"      ; absent = core
name       := segment ("-" segment)*
segment    := [a-z] [a-z0-9]*                        ; no digits first
regex      := ^(cat-|pay-|empty-|prod-)?[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*(-fill)?$
```

- Core keys are bare (`cart`, `search`, `chevron-down`). Namespaces:
  `cat-` category (16), `pay-` payment generic marks (6, no brand
  letters, no brand colours — Phase 1), `empty-` empty-state scenes
  (11, 120 viewBox), `prod-` product art (240 viewBox). `-fill` is a
  suffix on the full key: `heart-fill`, never `fill-heart`.
- Names describe the **glyph**, not the action, where they differ:
  `chevron-down` not `expand`; `heart` not `wishlist`. One glyph, one
  key: aliases are banned (no `basket` beside `cart`). Direction is
  part of the name only for inherently directional glyphs
  (`arrow-left`, `chevron-down`); RTL handling is registry-driven
  (section 6.3), not new keys.
- Keys are a closed vocabulary per component. A component documents the
  exact keys it accepts; anything else is the generic fallback.

### 6.2 Canonical manifest

One canonical manifest is the source of truth for every icon in the
library (counts per Phase 1: ~62 core + 16 `cat-` + 6 `pay-` + 11
`empty-`, plus `prod-` scenes). Entry format:

```json
{
  "key": "cart",
  "namespace": "core",
  "viewBox": "0 0 24 24",
  "keyline": "landscape",
  "rtl": "flip",
  "fillVariant": true,
  "detail": "dot",
  "markup": "<path d=\"M3.2 4.2h2.1l1.5 10.6a2 2 0 0 0 2 1.7h8.4a2 2 0 0 0 2-1.6L20.8 7.4H6.2\"/><circle cx=\"9.8\" cy=\"20.3\" r=\"1.35\" fill=\"currentColor\" stroke=\"none\"/><circle cx=\"17.4\" cy=\"20.3\" r=\"1.35\" fill=\"currentColor\" stroke=\"none\"/>",
  "sha256": "<hex of normalised markup>",
  "usedBy": ["market-header", "mobile-bottom-nav", "cart-drawer"]
}
```

- `markup` is the inner SVG only (no `<svg>` wrapper); the wrapper is
  generated by the embedding helper (section 7) so stroke law cannot
  drift per icon.
- **Normalisation before hashing:** trim, collapse whitespace runs to one
  space, attributes in authored order, numbers as authored. Hash is
  SHA-256 hex of the normalised UTF-8 string.
- **Drift check (CI):** a script extracts every embedded `ICONS` entry
  from every component, normalises, hashes, and compares against the
  manifest. Mismatch, a key embedded but absent from the manifest, or a
  manifest key whose `usedBy` does not list the embedding component is
  a hard CI failure. This is what makes per-component duplication safe.
- Changing a path means changing the manifest entry and every embedded
  copy in the same commit; the hash change is the review signal.

### 6.3 RTL flip registry

Direction is a manifest property (`rtl: "flip" | "keep"`), applied by
CSS, never by authoring mirrored path data:

```css
[dir="rtl"] .bz-icon[data-flip] { transform: scaleX(-1); }
```

The helper emits `data-flip` only for registry `flip` keys.

- **Flip:** `arrow-left/right` (as a pair — the key names the LTR
  direction; RTL renders it pointing the reading-forward way),
  `chevron-left/right`, `back`, `forward`, `reply`, `share-forward`,
  `logout`, `login`, `cart` (trolley travels reading-forward), `truck`
  and delivery-motion glyphs, `undo`, `redo`, `external` (arrow exits
  toward reading-end top corner), `list-indent/outdent`, `send`.
- **Keep (never flip):** all symmetric glyphs; `search` (handle stays
  bottom-right — the near-universal convention, and flipping it reads
  as a different tool); `clock` and time/history (clockwise is
  physical); `play`, `pause`, media transport (LTR by global
  convention); `check`, `star`, `heart`, `home`, `user`, `bell`,
  `pin`, `calendar`, `phone` (handset orientation is a fixed pictogram),
  `pay-` marks, `cat-` marks, the logo mark (section 10.6), digits or
  taka-bearing glyphs (text never mirrors).
- A new directional icon is not mergeable until its registry value is
  decided and recorded; default for an undecided key is `keep` plus a
  design-review flag, never a silent flip.

## 7. Embedding format (what appliers copy)

Each component file carries, near its top, a frozen subset map and one
helper. Copy this shape exactly; only the entries change per component.

```js
// Icon subset: canonical manifest keys, hash-checked in CI. Do not edit
// path data here; change the manifest and re-copy.
const ICONS = Object.freeze({
  "cart": '<path d="M3.2 4.2h2.1l1.5 10.6a2 2 0 0 0 2 1.7h8.4a2 2 0 0 0 2-1.6L20.8 7.4H6.2"/><circle cx="9.8" cy="20.3" r="1.35" fill="currentColor" stroke="none"/><circle cx="17.4" cy="20.3" r="1.35" fill="currentColor" stroke="none"/>',
  "search": '<circle cx="10.8" cy="10.8" r="6.3"/><path d="M15.4 15.4L20.5 20.5"/>',
  "generic": '<path d="M7.5 3.9h9a3.6 3.6 0 0 1 3.6 3.6v9a3.6 3.6 0 0 1-3.6 3.6h-9a3.6 3.6 0 0 1-3.6-3.6v-9a3.6 3.6 0 0 1 3.6-3.6Z" stroke-dasharray="3.4 2.6"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
});
const ICON_FLIP = Object.freeze(new Set(["cart"])); // RTL registry subset

function icon(key, size = 18) {
  const known = Object.hasOwn(ICONS, key);
  const body = known ? ICONS[key] : ICONS.generic;
  const flip = known && ICON_FLIP.has(key) ? " data-flip" : "";
  return `<svg class="bz-icon" viewBox="0 0 24 24" width="${size}" height="${size}"`
    + ` fill="none" stroke="currentColor" stroke-width="1.8"`
    + ` stroke-linecap="round" stroke-linejoin="round"`
    + ` aria-hidden="true" focusable="false"${flip}>${body}</svg>`;
}
```

Contract:

- `size` must be one of the section 4 scale values; components pass
  literals, never host-supplied numbers.
- For a `-fill` key the entry's markup carries `fill="currentColor"` on
  its path(s); the wrapper stays `fill="none"`. One helper, no variants.
- The `generic` entry is embedded in **every** component that accepts an
  icon key, even if no other key is. It is the unknown-key fallback.
- Icons render once with the component and are patched in place on state
  change (swap `innerHTML` of the icon slot or toggle outline/fill
  entries); re-rendering a header for a badge count change is banned
  (Phase 1). Badge sits on the icon wrapper, not inside the SVG.
- No `<use>`, no sprite sheet, no shadow-DOM `<defs>` sharing: single-file
  components must work copied alone. Duplication is the architecture;
  the manifest hash is the guardrail.
- CSS: `.bz-icon { flex: none; display: block; }` plus the RTL rule in
  6.3. Forced-colors: icons inherit system colour via `currentColor`
  automatically; `forced-color-adjust: none` on an icon is banned.

## 8. Generic fallback icon

Unknown, empty, or malformed key renders this — a dashed rounded square
(dashed = missing thing, per Phase 1 empty-state law) with a centre dot.
It says "something belongs here" without pretending to know what, and it
is visually distinct from every real key at 14px.

```svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
     stroke-linecap="round" stroke-linejoin="round"
     aria-hidden="true" focusable="false">
  <path d="M7.5 3.9h9a3.6 3.6 0 0 1 3.6 3.6v9a3.6 3.6 0 0 1-3.6 3.6h-9a3.6 3.6 0 0 1-3.6-3.6v-9a3.6 3.6 0 0 1 3.6-3.6Z"
        stroke-dasharray="3.4 2.6"/>
  <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/>
</svg>
```

Dash pattern 3.4/2.6 is tuned so a dash lands centred on each corner arc
at the square keyline; do not retune per component. The fallback is
never used as a deliberate design element, never labelled, and its
appearance in the showcase is a bug signal, not a feature.

## 9. Exemplar icons (proof of the language)

Six keys, exact path data, each naming the rules it demonstrates.
Appliers copy these bytes; reviewers judge new icons against them.

### 9.1 `cart` — landscape mass, asymmetric balance, dot detail, RTL flip

```svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
     stroke-linecap="round" stroke-linejoin="round"
     aria-hidden="true" focusable="false">
  <path d="M3.2 4.2h2.1l1.5 10.6a2 2 0 0 0 2 1.7h8.4a2 2 0 0 0 2-1.6L20.8 7.4H6.2"/>
  <circle cx="9.8" cy="20.3" r="1.35" fill="currentColor" stroke="none"/>
  <circle cx="17.4" cy="20.3" r="1.35" fill="currentColor" stroke="none"/>
</svg>
```

One continuous stroke: handle, down-leg, basket floor, up the slanted
front, top rim back to the leg. Basket interior is a counter well above
the 3.2 minimum. Wheels are filled dots (5.2) because stroked wheels
blob at 14px; wheel centres sit under the basket's visual thirds.
`cart-fill` fills the same `d` (basket becomes solid, handle stroke
remains). Registry: `rtl: flip`.

### 9.2 `search` — circle keyline variant, diagonal terminal, never flips

```svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
     stroke-linecap="round" stroke-linejoin="round"
     aria-hidden="true" focusable="false">
  <circle cx="10.8" cy="10.8" r="6.3"/>
  <path d="M15.4 15.4L20.5 20.5"/>
</svg>
```

Lens is smaller than the disc keyline and shifted up-left so lens +
handle balance about (12, 12); handle starts on the lens circumference
(overlap 0.4 into the ring, 2.2) and ends at (20.5, 20.5) so its round
cap paints to the square keyline corner (diagonal compensation, 3.3).
Lens counter diameter 10.8 — the clearest counter in the set. No
`-fill` variant; active search is shown by the field, not the glyph.

### 9.3 `heart` — organic curve, visual-centre shift, filled state cue

```svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
     stroke-linecap="round" stroke-linejoin="round"
     aria-hidden="true" focusable="false">
  <path d="M12 20.4C6.8 16.6 3.8 13.4 3.8 9.9 3.8 7 6 4.8 8.7 4.8c1.4 0 2.7.8 3.3 2 .6-1.2 1.9-2 3.3-2 2.7 0 4.9 2.2 4.9 5.1 0 3.5-3 6.7-8.2 10.5Z"/>
</svg>
```

Symmetric about x = 12; lobes peak at y 4.8, tip overshoots to 20.4
(point correction, 3.1) and the whole glyph sits low because its mass
is high (3.2). The centre notch is a shallow 2-unit dip — deeper
notches pinch shut at 14px. `heart-fill` is the identical `d` with
`fill="currentColor"`; saved state is fill + saved-token colour + label,
never colour alone.

### 9.4 `home` — square keyline body, roof overshoot, door counter

```svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
     stroke-linecap="round" stroke-linejoin="round"
     aria-hidden="true" focusable="false">
  <path d="M4.2 11.2L12 4l7.8 7.2"/>
  <path d="M6.2 9.6V18a2 2 0 0 0 2 2h7.6a2 2 0 0 0 2-2V9.6"/>
  <path d="M9.8 20v-4.8a2.2 2.2 0 0 1 4.4 0V20"/>
</svg>
```

Roof apex at y 4 (overshoot above the body), eaves overshoot the walls
by 2 units each side — the overhang is what makes it a house and not an
arrow-up-in-a-box. Walls on x 6.2/17.8, floor y 20 (square keyline
bottom), bottom corners r2 (nested radius, 2.1). Door is an arch
counter 4.4 wide, legs overlapping the floor line (2.2). `home-fill`
fills roof + body silhouette as one path and knocks the door out
evenodd. Registry: `keep`.

### 9.5 `star` — computed polygon, point overshoot, marigold exception

```svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
     stroke-linecap="round" stroke-linejoin="round"
     aria-hidden="true" focusable="false">
  <path d="M12 3.4l2.2 6 6.3.2-5 3.8 1.7 6.1L12 16l-5.2 3.5 1.7-6.1-5-3.8 6.3-.2Z"/>
</svg>
```

True 5-point star: outer radius 8.9 about (12, 12.3), inner radius 3.65,
top point overshoots to y 3.4, lower points rest at y 19.5 (visual
centre shift). Round joins blunt every point by 0.9 — the star reads
friendly, not spiky, and matches the logo's round language. Rating use:
`star-fill` in marigold **with the 1.8 stroke retained in a darker
marigold-adjacent token** meeting 3:1 against the surface (Phase 1);
fractional rating clips this same path, never a second star geometry.

### 9.6 `chevron-down` — minimal glyph, aperture, optical centre

```svg
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
     stroke-linecap="round" stroke-linejoin="round"
     aria-hidden="true" focusable="false">
  <path d="M6 9.5l6 6 6-6"/>
</svg>
```

12 units wide, 6 tall, apex at (12, 15.5): the glyph's optical centre is
y 12.5, half a unit low, because the mass is the apex (3.2). Arms at
45 degrees exactly. This is the floor of the system — one element, no
detail — and the size reference: a chevron at 16 must look the same
weight as `cart` at 16. `chevron-up/left/right` are rotations of these
exact coordinates, not redraws; left/right are registry `flip` pairs.

## 10. The BazaarUI logo mark

### 10.1 Concept

A **bazaar arch** — the pointed canopy arch of a market stall / old-Dhaka
shopfront — standing over a **river wave**: trade over the river, the two
facts of a Bangladeshi bazaar. A hanging lamp dot sits inside the arch.
Three elements, no letterform, no taka glyph, no flag, no gradient.
Silhouette-first: the arch band alone is recognisable at 16px in pure
black (CVD/greyscale law); colour is never load-bearing.

### 10.2 Geometry (32 viewBox)

- Canvas `0 0 32 32`, centre x = 16. Painted extent x 4..28, y 3..27.6.
- Arch band: pointed apex at (16, 3), outer curve swelling to legs at
  x 6 and x 26, legs ending flat at y 22. Band thickness 3.2 at the
  legs, thinning visually toward the apex. Inner arch apex at (16, 6.8),
  inner legs x 9.2 / 22.8. The pointed (not round) apex is the identity:
  a semicircle reads as a generic dome/umbrella; the point reads bazaar.
- Lamp: filled circle cx 16, cy 15, r 2. It hangs in the arch void,
  clear of the inner curve by at least 3 units on every side.
- Wave: one sine stroke under the legs, y 25.8 centre-line, amplitude
  2.4 peak-to-peak, x 4..28 (wider than the arch — the river extends
  past the stall), stroke-width 2.6, round caps. Gap between leg bottoms
  (y 22) and wave crest (y 24.6 painted) is 2.6 units: the arch stands
  *over* the water, never in it.

### 10.3 Exact path data — monochrome (default)

```svg
<svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" focusable="false">
  <path d="M16 3c3.5 3.5 10 6 10 13v6h-3.2v-5.8c0-4.4-3.6-6.6-6.8-9.4-3.2 2.8-6.8 5-6.8 9.4V22H6v-6c0-7 6.5-9.5 10-13Z"/>
  <circle cx="16" cy="15" r="2"/>
  <path d="M4 25.8q4-2.4 8 0t8 0 8 0" fill="none" stroke="currentColor"
        stroke-width="2.6" stroke-linecap="round"/>
</svg>
```

Monochrome is the default everywhere: header on any surface, footer,
print, single-colour contexts, forced-colors. It inherits the lockup
link's text colour.

### 10.4 Exact path data — two-tone (primary + marigold)

Arch and wave in river-teal primary; lamp only in marigold. This is a
rationed exception to "marigold for stars": one 4-unit dot, never text,
never a fill area. Used on the showcase hero, favicon, and splash/OG
surfaces — not in the working header, where monochrome keeps chrome calm.

```svg
<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
  <path fill="var(--bz-primary, #0E5A5A)"
        d="M16 3c3.5 3.5 10 6 10 13v6h-3.2v-5.8c0-4.4-3.6-6.6-6.8-9.4-3.2 2.8-6.8 5-6.8 9.4V22H6v-6c0-7 6.5-9.5 10-13Z"/>
  <circle cx="16" cy="15" r="2" fill="var(--bz-marigold, #E8A020)"/>
  <path d="M4 25.8q4-2.4 8 0t8 0 8 0" fill="none"
        stroke="var(--bz-primary, #0E5A5A)"
        stroke-width="2.6" stroke-linecap="round"/>
</svg>
```

Hex fallbacks are placeholders for the colour seat's final tokens;
appliers bind to `--bz-primary` / `--bz-marigold` and update the
fallbacks when that spec lands. On dark surfaces the primary token's
dark value applies; the marigold dot is unchanged (it passes on both).

### 10.5 Legibility, clear space, minimum size

- **Legible at 24px:** arch band paints 2.4px, lamp 3px diameter, wave
  stroke 1.95px. All three elements distinct; this is the header size.
- **Minimum size:** 20px for the full mark (band 2px, still closed).
  Below 20, use the favicon derivation (10.7), never a shrunk full mark.
  Wordmark lockup minimum: mark 24px (10.8).
- **Clear space:** on all sides, `x` where x = lamp diameter at the
  rendered size (4 units of the 32 grid = 1/8 of mark width). No text,
  badge, border, or other mark inside the clear space. The header cart
  badge never overlaps the logo; they are opposite ends of the bar.
- The mark is never placed on a busy photo without a solid surface
  chip behind it (rice-paper or primary), radius 25 percent of chip.

### 10.6 Misuse rules (validator-reviewable)

Never: stretch or condense (aspect locked 1:1); rotate (the wave is
horizontal, always); mirror in RTL (registry `keep` — a bazaar arch is
symmetric and the wave must not reverse); recolour outside monochrome /
two-tone / reversed-white-on-primary; add outline, shadow, gradient, or
bevel; separate arch from wave or use the wave alone as a logo (the wave
alone is a decorative divider motif only, clearly not the mark); place
the lamp dot elsewhere or add a second dot; set the mark inside a
circle/badge ring (the arch is its own container); animate it (no draw-on,
no wave wiggle — Phase 1 motion law); use it as a generic "market"
category icon (`cat-` keys are separate glyphs).

Reversed version: all three elements white (or surface token) on
primary fill. The lamp does not stay marigold on primary at small sizes
(contrast); at 64px and above it may.

### 10.7 Favicon derivation

Same mark, simplified for 16px: band thickened, lamp enlarged, wave
stroke heavier, painted extent pushed to the edges. Two-tone on a
rice-paper rounded square; maskable variant keeps the mark inside the
central 80 percent safe zone.

```svg
<!-- favicon.svg, 32 viewBox, rendered 16 / 32 / 180 -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="7" fill="#FAF6EE"/>
  <path fill="#0E5A5A"
        d="M16 4.2c3.2 3.2 8.8 5.4 8.8 11.4v5h-3.8v-4.8c0-3.8-3-5.7-5-7.9-2 2.2-5 4.1-5 7.9v4.8H7.2v-5C7.2 9.6 12.8 7.4 16 4.2Z"/>
  <circle cx="16" cy="15.2" r="2.3" fill="#E8A020"/>
  <path d="M5.5 24.6q3.5-2.2 7 0t7 0 7 0" fill="none" stroke="#0E5A5A"
        stroke-width="3" stroke-linecap="round"/>
</svg>
```

At 16px: band 1.9px, lamp 2.3px, wave 1.5px — arch + dot + wave all
survive; that trio is the recognition test. Ship `favicon.svg` plus
32px PNG fallback and 180px apple-touch (same file, no radius — the OS
masks it). Showcase and header use the section 10.3/10.4 mark, not the
favicon simplification (Phase 1: same mark family, size-appropriate cut).

### 10.8 Wordmark lockup

- Wordmark is **real text**, never outlined paths: `BazaarUI` in the
  system sans stack (Bangla faces appended per typography law),
  weight **700 maximum** — `Bazaar` at 700, `UI` at 400, same size, no
  space. Letter-spacing `-0.01em`. Never italic, never all-caps,
  never a display font; the mark carries the identity, the word stays
  honest text (selectable, translatable, screen-reader native).
- Horizontal lockup (header/footer): mark left, wordmark right,
  gap = 0.25 x mark width (6px at 24px mark), wordmark cap-height
  centred on the arch body (optically: text baseline at 78 percent of
  mark height). Mark 24px with 20px wordmark in the desktop header;
  mark 24px with 18px wordmark on mobile; footer mark 28px / 22px.
- Stacked lockup (showcase hero, splash): mark centred above wordmark,
  gap 0.375 x mark width, mark minimum 48px.
- The whole lockup is one home link (`href` to home) with the name from
  content — visible wordmark text is the accessible name; the SVG is
  `aria-hidden`, no `aria-label` override, no interactive descendants
  (Phase 1 a11y law). Mark-only contexts (collapsed header, favicon,
  app icon) carry a visually-hidden "BazaarUI home" span instead.
- Host shops do not get this lockup: `market-header`'s logo slot is the
  host's own mark under the same geometry/clear-space rules; BazaarUI
  lockup appears in the showcase and library attribution only.

## 11. CVD / silhouette acceptance

Per Phase 1: shape first, word second, lightness third, hue last.

- **Greyscale test:** the full set rendered black-on-white at 18px,
  shuffled, must be nameable key-by-key. Any pair confusable in
  greyscale (e.g. `bell` vs `pin`, `heart` vs `bookmark`) is redrawn
  until silhouettes differ — interior detail differences do not count.
- **Co-occurrence rule:** icons that share a surface (bottom nav five:
  home, categories-grid, cart, heart, user) must differ in silhouette
  class: roof-triangle, 2x2 squares, trapezoid+basket, lobed heart,
  circle+shoulders. This set is the reference; new surfaces pass the
  same check before merge.
- **Semantic shapes are fixed:** success = check in filled disc,
  warning = triangle with bang, danger = cross in disc/octagon,
  info = `i` in outlined circle. No semantic state is ever a recoloured
  version of another state's glyph.
- **Filled vs outline** is a redundant cue, always paired with label
  weight / pill / text (active nav, saved wishlist). Simulation contact
  sheets (deuteranopia, protanopia, tritanopia) at 14/18/24 join the
  Phase 1 CI screenshot passes; an icon that only works in colour fails.

## 12. Applier checklist

1. Copy entries from the manifest into the component's `ICONS` subset;
   never author path data inside a component.
2. Wrapper only via the section 7 helper; sizes only from section 4.
3. Unknown key falls back to `generic`; test it by passing a bogus key.
4. RTL: `data-flip` set from the registry subset; verify in `dir=rtl`
   that flip keys mirror and keep keys (search, clock, play, logo) do not.
5. Grep gate: no emoji codepoints, no `stroke-width` other than `1.8`
   in icon markup (logo wave 2.6 and favicon 3 are the named exceptions),
   no `fill=` hex inside icon entries except `-fill`/dot `currentColor`.
6. Manifest drift check green; new key = manifest entry + registry
   value + allowlist decision (if `-fill`) in the same commit.
7. Render the component's icons at 14 and 32, light and dark, greyscale:
   squint test (4) and silhouette test (11) pass before review.
