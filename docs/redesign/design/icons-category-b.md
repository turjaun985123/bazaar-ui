# BazaarUI — Category Icons B (12 keys)

Seat 17, Phase 2 design. Design spec only; appliers implement from this
file. Parent law: `docs/redesign/design/icon-geometry-logo.md` (seat 12) —
grid, keylines, gap/counter minimums, size scale, manifest, RTL registry.
Tint tokens: `colour-light.md` (`--bz-cat-1..6`) and
`colour-dark-cvd.md` section 5.2 (eight named dark recipes). Where this
file and the geometry law disagree, the geometry law wins.

## 0. Law for this slice (restated, binding)

1. Zero emoji, zero icon fonts, zero external libraries, zero image
   icons. Every glyph below is hand-built inline SVG, authored here.
2. `viewBox="0 0 24 24"`, stroke exactly `1.8`, `stroke-linecap="round"`,
   `stroke-linejoin="round"`, `fill="none"` on the root, colour
   `currentColor` only. The only filled elements are the listed detail
   dots (`fill="currentColor" stroke="none"`, r 1.3–1.5, geometry 5.2).
3. No `-fill` variant exists for any `cat-` key: the filled allowlist
   (geometry 5.1) is closed and contains no category key. Selected
   category is shown by a `primary` tile edge plus label weight plus
   `aria-pressed`/selected state — never by filling the glyph, never by
   a stronger tint. (Flag F2, section 5.)
4. RTL: every `cat-` mark is registry `keep` (geometry 6.3). No
   `data-flip` is ever emitted for these twelve keys, including the
   directional ones (`cat-shoes` toe, `cat-health` diagonal).
5. Decorative by default: `aria-hidden="true" focusable="false"`, no
   `<title>`, no `role`. The category name is always visible text beside
   or below the tile; the icon is never the only carrier of meaning.
6. Hosts pass keys only (`kind="cat-sports"`), never path data. Unknown
   key renders the `generic` fallback (geometry section 8).
7. No brand shapes: no logo, badge, swoosh, grille emblem, wordmark, or
   product silhouette traceable to one maker. Every glyph is a generic
   object (ball, bottle, paw, ring) drawn in this geometry language.
8. One master path per key, all sizes. There is no size-specific
   alternate; a detail that cannot survive 14px was deleted here, not
   deferred to a small-size variant.

## 1. Tile contract (how these twelve are used)

- **Primary size 24px** in a tinted tile with the category label as real
  text. Allowed sizes from the geometry scale: 20, 22, 24, 28 (rail
  tiles), 32 (showcase specimens). 16 is permitted in chips; 14 is the
  legibility floor each glyph was judged at (per-key 14px note), not a
  recommended tile size.
- **Tint is decorative only.** The tile background carries a category
  tint slot (per-key note, section 3); the glyph is drawn in
  `currentColor`, which the host sets to the text token (`--bz-text`).
  The tint encodes nothing: not state, not rank, not identity. In
  greyscale every tint sits in one narrow lightness band (light
  L* 90.5–93.5; dark L* 20.8–21.1), so no category shouts louder than
  another, and text-on-tint contrast is 11.70–12.66 (light matrix,
  `colour-light.md`) / 10.87–10.98 (dark, section 5.2 table).
- **Shape first, word second, lightness third, hue last.** Each glyph
  must pass the greyscale silhouette test at 20–24px inside its tile
  with the label covered, and must not be confusable with any other key
  that can share the rail (section 2). Hue never rescues a weak shape.
- Tile padding is the host's; the 24 box already contains its padding
  (geometry section 1). Appliers must not crop or add compensating
  padding. Touch target is the tile's job (44px floor), never the
  icon's.

### Tint slot assignment (interim, deterministic)

Light theme has six slots (`--bz-cat-1` river, `-2` paddy, `-3` marigold
pale, `-4` clay, `-5` sky, `-6` sand); dark theme has eight named
recipes (grocery, fashion, electronics, home, beauty, sports, kids,
books). Only `sports` and `books` from this slice have a named dark
recipe. Until the colour seat extends the recipe set to the full
category vocabulary (flag F1), appliers use exactly this assignment —
light slots cycle 1–6 in rail order, dark borrows the named recipe
listed — and must not invent a new hue, mix percentage, or hex.
Neighbours in rail order never share a slot in either theme; a repeated
tint six or more tiles apart is acceptable precisely because the tint
encodes nothing and icon plus label carry identity.

| Key | Light slot | Dark recipe (named source) |
|---|---|---|
| `cat-sports` | `--bz-cat-1` river | sports `#223632` (own) |
| `cat-toys` | `--bz-cat-2` paddy | kids `#4D2922` (borrowed) |
| `cat-books` | `--bz-cat-3` marigold pale | books `#342868` (own) |
| `cat-automotive` | `--bz-cat-4` clay | electronics `#253347` (borrowed) |
| `cat-health` | `--bz-cat-5` sky | grocery `#223822` (borrowed) |
| `cat-baby` | `--bz-cat-6` sand | fashion `#4F2437` (borrowed) |
| `cat-pet` | `--bz-cat-1` river | home `#422E20` (borrowed) |
| `cat-tools` | `--bz-cat-2` paddy | electronics `#253347` (borrowed) |
| `cat-jewellery` | `--bz-cat-3` marigold pale | beauty `#442556` (borrowed) |
| `cat-shoes` | `--bz-cat-4` clay | kids `#4D2922` (borrowed) |
| `cat-bags` | `--bz-cat-5` sky | fashion `#4F2437` (borrowed) |
| `cat-watches` | `--bz-cat-6` sand | electronics `#253347` (borrowed) |

Dark hexes are the section 5.2 static fallbacks; the recipe (hue mix
into `surface`) is the contract, per that spec. Marigold appears only as
the pale light tint wash `--bz-cat-3`, never as glyph colour, text, or
fill area — the star ration is untouched.

## 2. Silhouette map (co-occurrence check within this slice)

All twelve can share one category rail, so all twelve must differ in
silhouette class, not merely in interior detail (geometry section 11).

| Key | Silhouette class | Nearest neighbour in slice | What separates them |
|---|---|---|---|
| `cat-sports` | Full disc, two inner seam arcs | `cat-watches` face | Disc fills the box edge-to-edge; no straps, no hands |
| `cat-toys` | Round-eared head, face dots | `cat-pet` | Continuous head outline with ears; paw is separate dots over a pad |
| `cat-books` | Wide open book, centre dip + spine | `cat-bags` | Flat top with centre notch, pointed bottom centre; no handle |
| `cat-automotive` | Tall vehicle front, shoulder line, two lamp dots | `cat-baby` | Near-square mass, flat bottom, dots low; bottle is narrow with a dome |
| `cat-health` | Diagonal capsule, one split line | `cat-tools` | Rounded diagonal lozenge; hammer is an upright T |
| `cat-baby` | Narrow bottle, dome nipple, collar band | `cat-jewellery` | Straight sides, band near top; ring is a circle under a diamond |
| `cat-pet` | Four toe dots over an oval pad | `cat-toys` | No enclosing outline at all; five separate elements |
| `cat-tools` | Upright hammer T, face line | `cat-health` | Horizontal head bar on a centred handle; only T in the set |
| `cat-jewellery` | Diamond over a ring circle | `cat-watches` | Pointed gem on top, empty band below; no straps, no hands |
| `cat-shoes` | Low wide shoe profile, tongue peak, sole stripe | `cat-books` | Asymmetric profile, peak left-of-centre, flat sole; book is symmetric |
| `cat-bags` | Trapezoid handbag, arch handle, clasp dot | `cat-books` | Handle arch rises above the body; body narrows downward |
| `cat-watches` | Small face circle, straps top and bottom, hands | `cat-sports` / `cat-jewellery` | Straps break the circle top and bottom; hands inside |

Cross-slice caution for the integrator: `cat-watches` vs core `clock`
and `cat-bags` vs core shopping-bag/cart glyphs must be re-checked when
the core set and category slice A land; the differentiators are the
straps (watch) and the trapezoid-plus-arch-handle (handbag), and neither
pair shares a surface without a label. (Flag F3.)

## 3. The twelve glyphs

Inner SVG body only — the wrapper is generated by the embedding helper
(geometry section 7), which owns `viewBox`, stroke law, and
`aria-hidden`. Coordinates are centre-lines, one decimal maximum.
Bounds are centre-line extents; painted extent adds 0.9 per side and
stays inside the 1.6..22.4 trim guarantee for every key.

### 3.1 `cat-sports` — ball with two seams

```svg
<circle cx="12" cy="12" r="8.4"/><path d="M6.8 5.4c2.6 3.8 2.6 9.4 0 13.2"/><path d="M17.2 5.4c-2.6 3.8-2.6 9.4 0 13.2"/>
```

- **Keyline:** circle (cx 12, cy 12, r 8.4), bounds 3.6..20.4 both axes.
  Seam endpoints sit exactly on the circumference (at x 6.8 the circle
  gives y 5.4/18.6), so each seam joins the ring with no notch and no
  overshoot. Seam bulges reach x 8.8 / 15.2 at mid-height: centre gap
  between seams 6.4, seam-to-ring gap 5.2 — both far above the 3.6
  parallel minimum. No pentagon, no brand panel pattern; two generic
  curved seams read as "ball" for football, tennis, or cricket alike.
- **Flip/keep:** keep (symmetric; `cat-` registry).
- **Tint:** light `--bz-cat-1` river; dark own recipe sports `#223632`.
  Decorative only; glyph in text colour, label mandatory.
- **14px:** disc plus two arcs survive; even if the arcs soften, the
  full-bleed disc is unique in the rail (watch face is smaller and
  strapped). Passes squint test.
- Elements: 3. Detail: none. Fill variant: no.

### 3.2 `cat-toys` — teddy head

```svg
<path d="M12 6.8c-.8-.8-1.8-1.4-2.8-1.8C6.8 3.4 3.8 4.6 3.9 7.2c.1 2 1.3 3 1.7 3.4-1.2 1.8-1 7.2 2 9.2 2 1.4 6.8 1.4 8.8 0 3-2 3.2-7.4 2-9.2.4-.4 1.6-1.4 1.7-3.4.1-2.6-2.9-3.8-5.3-2.2-1 .4-2 1-2.8 1.8Z"/><circle cx="9.6" cy="12.2" r="1.3" fill="currentColor" stroke="none"/><circle cx="14.4" cy="12.2" r="1.3" fill="currentColor" stroke="none"/><path d="M9.8 16.2c1.4 1.2 3 1.2 4.4 0"/>
```

- **Keyline:** circle-fitted organic silhouette (head mass approximates
  the r 8.4 disc area), bounds x 3.9..20.1, y 4.6..20.9. One continuous
  outline carries both round ears — separate ear circles were rejected
  because their overlap with a head circle creates sub-3.2 lens
  counters. Eyes are filled detail dots (r 1.3); smile clear gap to the
  eye dots is exactly 1.8. Muzzle ellipse was deleted: it could not
  keep the 1.8 clear gap to the chin curve at this head size.
- **Flip/keep:** keep (symmetric).
- **Tint:** light `--bz-cat-2` paddy; dark borrows kids `#4D2922`.
  Decorative only.
- **14px:** ears plus two eye dots carry it; the smile may soften to a
  single curve but the eared-head silhouette is unique in the set.
- Elements: 4. Detail: dot. Fill variant: no.

### 3.3 `cat-books` — open book

```svg
<path d="M12 6.4C10 4.8 7 4.2 4 4.6v13.8c3-.4 6 .2 8 1.8 2-1.6 5-2.2 8-1.8V4.6c-3-.4-6 .2-8 1.8Z"/><path d="M12 6.4v13.8"/>
```

- **Keyline:** landscape-fitted, bounds x 4..20, y 4.4..20.2. Top edges
  dip to the spine head at (12, 6.4); bottom edges rise to the spine
  foot at (12, 20.2) — the two centre points are the recognition cue.
  Page text lines were deleted: at legal gap spacing they crowd the
  spine terminal, and the open-book silhouette needs no interior help.
  Spine overlaps both centre points, so no hairline notch opens.
- **Flip/keep:** keep (symmetric; an open book has no reading
  direction).
- **Tint:** light `--bz-cat-3` marigold pale; dark own recipe books
  `#342868`. Decorative only; marigold is the wash, never the glyph.
- **14px:** centre dip, spine, and pointed foot survive; reads as book,
  not as bag (no handle) or box (no flat top).
- Elements: 2. Detail: none. Fill variant: no.

### 3.4 `cat-automotive` — vehicle front

```svg
<path d="M4.6 20.2v-5c0-1.4.9-2.6 2.2-3l.9-5C8.1 5 9.4 3.6 11 3.6h2c1.6 0 2.9 1.4 3.3 3.6l.9 5c1.3.4 2.2 1.6 2.2 3v5Z"/><path d="M6.8 12.2h10.4"/><circle cx="8.6" cy="16.2" r="1.3" fill="currentColor" stroke="none"/><circle cx="15.4" cy="16.2" r="1.3" fill="currentColor" stroke="none"/>
```

- **Keyline:** square-fitted, bounds x 4.6..19.4, y 3.6..20.2. Cabin
  shoulders at y 12.2 are joined by the windscreen/body line; lamp dots
  (r 1.3) sit with exactly 1.8 clear gap to that line above, the floor
  below, and the body sides — the tall front is what makes those gaps
  legal, and it reads as a generic car/van front. No grille bars, no
  badge, no headlamp shape borrowed from any maker: two plain dots.
  Side profile was rejected (wheel counters collapse below 3.2, and it
  collides with core truck/delivery glyphs).
- **Flip/keep:** keep (symmetric front view).
- **Tint:** light `--bz-cat-4` clay; dark borrows electronics
  `#253347`. Decorative only.
- **14px:** outline, shoulder line, and two dots survive as a vehicle
  front; distinct from the narrow bottle by width and flat floor.
- Elements: 4. Detail: dot. Fill variant: no.

### 3.5 `cat-health` — capsule

```svg
<path d="M5 13L13 5a4.3 4.3 0 0 1 6 6L11 19a4.3 4.3 0 0 1-6-6Z"/><path d="M9 15L15 9"/>
```

- **Keyline:** square-fitted diagonal, bounds 3.8..20.2 both axes. End
  semicircle centres (8, 16) and (16, 8), radius 4.3; the split line
  joins the two long sides at the capsule waist. A cross-in-disc was
  rejected: it collides with the semantic disc family (success/danger/
  info, geometry section 11) and a plus alone reads as "add". The
  capsule is pharmacy/healthcare without borrowing any aid
  organisation's emblem. Interior counters either side of the split are
  each well above the 3.2 minimum.
- **Flip/keep:** keep. The diagonal rises to the right in both
  directions of reading; flipping would silently author a second glyph.
- **Tint:** light `--bz-cat-5` sky; dark borrows grocery `#223822`.
  Decorative only. Deliberately not a success-green semantic surface:
  the tint is a wash in the category band, the glyph is text colour.
- **14px:** diagonal lozenge plus split survives; the only diagonal
  silhouette in the rail.
- Elements: 2. Detail: none. Fill variant: no.

### 3.6 `cat-baby` — feeding bottle

```svg
<path d="M9.6 7.4c0-2.2 1-3.8 2.4-3.8s2.4 1.6 2.4 3.8"/><path d="M7.4 7.4h9.2v3.2H7.4Z"/><path d="M8.6 10.6v7.2a2.6 2.6 0 0 0 2.6 2.6h1.6a2.6 2.6 0 0 0 2.6-2.6v-7.2"/><path d="M13.4 13.8h2M13.4 17.4h2"/>
```

- **Keyline:** portrait, bounds x 7.4..16.6, y 3.6..20.4. Three stacked
  zones — nipple dome, collar band, body — each stepped wider than the
  one above, which is the bottle read. Collar is 3.2 tall so its band
  does not merge into one bar at small sizes. Measurement ticks join
  the right wall (T-junctions, overlapped per geometry 2.2) at exact
  3.6 centre spacing. The dome counter is narrow by design: it is a
  silhouette bump first; if it fills at 14px the stepped outline still
  reads as a bottle.
- **Flip/keep:** keep (symmetric; ticks stay on the right in RTL — they
  are measurement marks, not reading direction).
- **Tint:** light `--bz-cat-6` sand; dark borrows fashion `#4F2437`.
  Decorative only.
- **14px:** dome, band, and body steps survive; ticks soften but are
  not load-bearing. Narrowest silhouette in the rail.
- Elements: 4. Detail: none. Fill variant: no.

### 3.7 `cat-pet` — paw print

```svg
<ellipse cx="12" cy="16.2" rx="5" ry="3.8"/><circle cx="5" cy="9.4" r="1.5" fill="currentColor" stroke="none"/><circle cx="9.2" cy="6.4" r="1.5" fill="currentColor" stroke="none"/><circle cx="14.8" cy="6.4" r="1.5" fill="currentColor" stroke="none"/><circle cx="19" cy="9.4" r="1.5" fill="currentColor" stroke="none"/>
```

- **Keyline:** circle-fitted, bounds x 3.5..20.5 (toe-dot edges),
  y 4.9..20. Toes are filled detail dots at the r 1.5 sole-detail size:
  stroked toe circles would need r 2.5+ for a legal counter and would
  crowd the pad. Clear gaps: toe-to-toe at least 2.2, inner toe to pad
  3.6, outer toe to pad about 2.5. Pad counter is 8.2 x 5.8 clear. The
  pad is an outline ellipse, not a filled blob, so the glyph stays in
  the outline voice of the set.
- **Flip/keep:** keep (symmetric).
- **Tint:** light `--bz-cat-1` river; dark borrows home `#422E20`.
  Decorative only.
- **14px:** four dots over an oval is unmistakable and is the only
  glyph with no enclosing outline; element count 5 is the set maximum
  and is spent here deliberately.
- Elements: 5. Detail: dot. Fill variant: no.

### 3.8 `cat-tools` — hammer

```svg
<path d="M6.2 4h11.6a1.6 1.6 0 0 1 1.6 1.6v1.4a1.6 1.6 0 0 1-1.6 1.6h-4v9.8a1.8 1.8 0 0 1-3.6 0V8.6h-4A1.6 1.6 0 0 1 4.6 7V5.6A1.6 1.6 0 0 1 6.2 4Z"/><path d="M15.8 4v4.6"/>
```

- **Keyline:** square, bounds x 4.6..19.4, y 4..20.2. One silhouette
  outline: mallet head (y 4..8.6, corner r 1.6) on a centred handle
  (x 10.2..13.8) with a semicircular butt. The face line at x 15.8
  joins head top and bottom edges and sits exactly 3.6 centre-line
  from the head's right edge, marking the striking face. A diagonal
  wrench was rejected: an exact open-jaw silhouette either crowds its
  notch counters below 3.2 or needs overlapping strokes that blob at
  14px. The upright T is honest, generic, and unique in the rail.
- **Flip/keep:** keep. The face line stays right in RTL; mirroring
  would author a second tool.
- **Tint:** light `--bz-cat-2` paddy; dark borrows electronics
  `#253347`. Decorative only.
- **14px:** T silhouette plus face line survives; no other glyph has a
  full-width top bar.
- Elements: 2. Detail: none. Fill variant: no.

### 3.9 `cat-jewellery` — ring with stone

```svg
<path d="M12 3.8l3.6 3.4L12 10.6 8.4 7.2Z"/><circle cx="12" cy="15.6" r="5"/>
```

- **Keyline:** portrait-fitted, bounds x 6.6..17.4, y 3.8..20.6. The
  diamond's bottom point touches the band circle at exactly (12, 10.6)
  — a single setting join, strokes overlapping there by design, no
  floating stone and no prong clutter. Band counter is 8.2 clear.
  Facet lines inside the stone were deleted: they split the counter
  into sub-3.2 triangles. The stone is a plain generic diamond outline,
  no brand cut, no sparkle marks (sparkles would read as rating/AI
  decoration and break the element budget at 14px).
- **Flip/keep:** keep (symmetric).
- **Tint:** light `--bz-cat-3` marigold pale; dark borrows beauty
  `#442556`. Decorative only; no gold glyph colour — the stone is text
  colour like every other glyph, marigold ration untouched.
- **14px:** pointed stone over an empty circle survives; separated from
  `cat-watches` by the point on top and the missing straps.
- Elements: 2. Detail: none. Fill variant: no.

### 3.10 `cat-shoes` — trainer profile

```svg
<path d="M3.8 19.6V14c0-1.1.8-2 1.8-2.3l2.4-.4 2.6-4.6c.5-.9 1.7-1.1 2.6-.5 1.8 1.9 3.6 3.4 5.4 4.2 1.1.5 1.8 1.5 1.8 2.7v6.5Z"/><path d="M3.8 16h16.6"/>
```

- **Keyline:** landscape-fitted, bounds x 3.8..20.4, y 6.2..19.6,
  shifted up 0.6 from its natural floor so the low mass centres in the
  tile (optical correction, geometry section 3). Heel at left, tongue
  peak at (10.6, 6.7), lace slope falling to the toe at right, sole
  stripe joining heel and toe walls exactly 3.6 centre-line above the
  floor. Lace ticks were deleted: legal parallel spacing does not fit
  the slope, and the profile plus sole stripe already reads as a shoe.
  No side stripe, swoosh, or panel mark of any maker — the sole stripe
  is horizontal and generic.
- **Flip/keep:** keep, per the `cat-` registry, even though the toe
  points right. The label carries meaning; a mirrored shoe in RTL
  would be a second authored glyph and is banned by geometry 6.3.
- **Tint:** light `--bz-cat-4` clay; dark borrows kids `#4D2922`.
  Decorative only.
- **14px:** asymmetric profile, tongue peak, and sole stripe survive;
  the only low, wide, asymmetric silhouette in the rail.
- Elements: 2. Detail: none. Fill variant: no.

### 3.11 `cat-bags` — handbag

```svg
<path d="M5.4 9.6h13.2l-1 9.2a2 2 0 0 1-2 1.8H8.4a2 2 0 0 1-2-1.8Z"/><path d="M8.6 9.6V7.8a3.4 3.4 0 0 1 6.8 0v1.8"/><circle cx="12" cy="13.8" r="1.3" fill="currentColor" stroke="none"/>
```

- **Keyline:** portrait-fitted, bounds x 5.4..18.6, y 4.4..20.6.
  Trapezoid body narrows downward (top 13.2 wide, floor 7.2 between
  corner arcs); the arch handle (r 3.4) rises clear above the top edge
  and its legs overlap the top edge line. Handle counter is 5.0 wide
  and about 3.4 tall clear. Clasp dot (r 1.3) keeps 2.0 clear gap to
  the top edge. A square tote was rejected: it collides with the core
  shopping-bag glyph; the trapezoid-plus-arch is a handbag, not a
  carrier bag, and carries no monogram, clasp logo, or brand hardware.
- **Flip/keep:** keep (symmetric).
- **Tint:** light `--bz-cat-5` sky; dark borrows fashion `#4F2437`.
  Decorative only.
- **14px:** arch over trapezoid survives; clasp dot is reinforcement,
  not load-bearing.
- Elements: 3. Detail: dot. Fill variant: no.

### 3.12 `cat-watches` — wristwatch

```svg
<circle cx="12" cy="12" r="5.6"/><path d="M9.4 6.8L10 3.8h4l.6 3"/><path d="M9.4 17.2l.6 3h4l.6-3"/><path d="M12 9.6V12l2 1.4"/>
```

- **Keyline:** portrait, bounds x 6.4..17.6, y 3.8..20.2. Face circle
  r 5.6 — deliberately smaller than the sports disc (r 8.4) so the two
  circles never match in size on the same rail. Strap ends taper
  slightly inward and their legs overlap the face circumference.
  Hands: minute hand to (12, 9.6), hour hand to (14, 13.4), joined at
  the centre with no centre dot (the join is the pivot). Hand-tip clear
  gaps to the face ring are at least 1.4; longer hands would break the
  gap rule, shorter would not read. No crown nub, no brand dial marks,
  no numeral ticks.
- **Flip/keep:** keep. Clock hands are physical (geometry 6.3) and
  `cat-` marks never flip.
- **Tint:** light `--bz-cat-6` sand; dark borrows electronics
  `#253347`. Decorative only.
- **14px:** straps soften to top/bottom nubs but still break the circle
  silhouette; face plus hands plus nubs cannot be read as the sports
  ball or the jewellery ring, and the label settles watch vs clock.
- Elements: 4. Detail: none. Fill variant: no.

## 4. Manifest entries (canonical, for the integrator)

Namespace `cat` for all twelve; `viewBox` `0 0 24 24`; `rtl` `keep`;
`fillVariant` `false` for all twelve. `markup` is the inner SVG body
exactly as authored in section 3; `sha256` is over the normalised
markup (trim, whitespace collapsed to one space) per geometry 6.2.
`usedBy` is the integrator's to complete when components embed subsets;
any component embedding a key not listed for it is a CI failure.

| Key | Keyline | Elements | Detail | Tint (light / dark source) | sha256 (normalised markup) |
|---|---|---:|---|---|---|
| `cat-sports` | circle | 3 | none | cat-1 / sports | `a5598ea4f307968f4c404af60c5ceb62687893aee25ad3a45ea1fcf02b195be0` |
| `cat-toys` | circle-fitted | 4 | dot | cat-2 / kids | `cc39bf66d5ba0223c3ac47ad782fb918d7ffb440d70091e822c76164317dc5db` |
| `cat-books` | landscape-fitted | 2 | none | cat-3 / books | `91d2c0b69239e930f2dc4abe7542e9a41b5ebbdb4b3d25f00ad98016e7d8651b` |
| `cat-automotive` | square-fitted | 4 | dot | cat-4 / electronics | `9a17729b6037379b20e541d3b71dafb68052509771b4809eac1bafd8f5203831` |
| `cat-health` | square-fitted | 2 | none | cat-5 / grocery | `93fdb88fca30f41f9d74c43469d95a6b1ef4077b958adb60a7ed582eee7a4de8` |
| `cat-baby` | portrait | 4 | none | cat-6 / fashion | `211c8d22bed43b30539738581ac62dd72dbd7e2aedbd71b798243cdd3231a21a` |
| `cat-pet` | circle-fitted | 5 | dot | cat-1 / home | `5fc453e2dae6a792b66bd9dab8f089dab7f94d98a47399726b4d99527e5b80a8` |
| `cat-tools` | square | 2 | none | cat-2 / electronics | `dc41351baad48b1d78a459ad795f5d54fe0321a68349113b23d56329ffd47759` |
| `cat-jewellery` | portrait-fitted | 2 | none | cat-3 / beauty | `91e90e6fd64522bc79d0f4839770cde2b6cbc1662afa822023db62077792b791` |
| `cat-shoes` | landscape-fitted | 2 | none | cat-4 / kids | `78f525a52458b21417cc07755e8374aea407ce732cc801de5a4d748d51c13f16` |
| `cat-bags` | portrait-fitted | 3 | dot | cat-5 / fashion | `b1deaece66a954ac871949553ca5522a018972b42ec857b5dc9eecfe185b4151` |
| `cat-watches` | portrait | 4 | none | cat-6 / electronics | `0a4d01225f05903f6cb3d09dad7b3f55b5429eea12723956a8e7e051b1dd893c` |

Keyline values ending in `-fitted` mean the silhouette is fitted to
that keyline's visual weight per geometry section 2 (non-keyline
silhouettes approximate the circle keyline's painted area); the
integrator may record them under the base keyline name if the manifest
schema restricts the vocabulary, without changing any path data.

## 5. Flags for the integrator (not applier decisions)

- **F1 — Tint recipes incomplete for this slice.** Dark theme names
  eight category recipes; ten of these twelve keys borrow another
  category's recipe under the interim assignment in section 1. The
  colour seat should extend the recipe set to the full category
  vocabulary (same L* band 20.8–21.1, same text-contrast floor) before
  apply, or ratify the borrowing. Appliers must not invent hues.
- **F2 — Selected-state conflict.** `colour-dark-cvd.md` 5.2 says
  selected category is marked by "primary edge, filled icon variant and
  aria-pressed". The geometry law's filled allowlist (5.1) is closed
  and contains no `cat-` key. This spec follows the geometry law:
  primary edge plus label weight plus `aria-pressed`, outline glyph.
  The integrator should strike or amend the colour spec line.
- **F3 — Cross-slice silhouette re-check owed.** Geometry 6.1 counts 16
  `cat-` keys total; this slice alone authors 12, so the total is
  already stale or slice A is only 4. When slice A and the core set
  land, re-run the greyscale co-occurrence test for the full rail,
  specifically `cat-watches` vs core `clock`, `cat-bags` vs core
  shopping-bag, `cat-automotive` vs core truck, and every B key against
  its A neighbours. Update the manifest count in the same commit.
- **F4 — Spelling is the key.** `cat-jewellery` uses the British
  spelling as assigned; the key is a closed-vocabulary string and must
  not be "corrected" to `cat-jewelry` in any component, or the drift
  check will (correctly) fail.

## 6. Applier checklist

1. Copy the twelve markup strings byte-for-byte from section 3 into the
   manifest and each embedding component's `ICONS` subset; never author
   or retune path data inside a component.
2. Wrapper only via the geometry section 7 helper; sizes only from the
   scale (20/22/24/28/32 for tiles, 16 chips); no `data-flip` for any
   of these keys; verify in `dir="rtl"` that `cat-shoes` and
   `cat-health` do not mirror.
3. Tile: tint slot per section 1 table, glyph `currentColor` from the
   text token, visible category label always present, selected state by
   primary edge plus label weight plus `aria-pressed` — no fill variant,
   no stronger tint.
4. Grep gate: zero emoji codepoints; no `stroke-width` other than 1.8
   in icon markup; no `fill=` hex inside entries (dots are
   `fill="currentColor"` only); no brand name in any key, comment, or
   label.
5. Manifest drift check green against the section 4 hashes; unknown
   `cat-` key renders `generic`, tested with a bogus key.
6. Render the rail at 20 and 24, light and dark, greyscale, labels
   covered: all twelve nameable, none confusable (section 2). Render at
   14 for the squint test. Forced-colors: glyphs inherit system colour
   via `currentColor`; `forced-color-adjust: none` is banned.
