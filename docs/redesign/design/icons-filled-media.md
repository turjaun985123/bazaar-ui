# BazaarUI — Filled Variants and Media/Viewer Icons

Seat 22, Phase 2 design. Design spec only; appliers implement from this file.
Governing law: `icon-geometry-logo.md` (seat 12) sections 0–6 — 24 viewBox,
stroke exactly 1.8 round cap/join, `currentColor` only, live area 3..21,
gap rule (1.8 units painted minimum between stroke edges), counter minimum
3.2 units, dot diameter 2.6–3.0, at most 5 elements, one path at all sizes,
14px squint test, closed `-fill` allowlist, manifest + hash drift check,
RTL registry. This seat owns: the 12 filled variants (section 1) and the
10 media/viewer keys (section 2). Zero emoji anywhere; every glyph below is
hand-built inline SVG path data.

## 0. Construction law for this slice

### 0.1 Fill means state, never decoration

A `-fill` key signals selected / active / saved / semantic-solid. It is
never the only cue: active nav pairs fill with pill + label weight, saved
wishlist pairs `heart-fill` with saved-token colour + label, rating pairs
`star-fill` with the numeric value, semantic fills pair with status text,
`play-fill` sits in a labelled control. No other key may gain a `-fill`
variant; the allowlist is closed (seat 12 section 5.1) and this file
exhausts it: `home`, `categories`, `cart`, `heart`, `bookmark`, `bell`,
`star`, `pin`, `user`, `check-disc`, `warning-triangle`, `play`.

### 0.2 Identical silhouette, two constructions

The filled variant's outer silhouette is byte-identical to the outline
key's outer silhouette. Painted extent, optical centre, and layout box do
not move when state swaps. Interior detail lines are deleted, never kept
as background-coloured strokes. Exactly two constructions are used:

- **Construction A — single-path fill.** One element per silhouette part,
  `fill="currentColor"` on the path, the 1.8 stroke inherited from the
  seat 12 wrapper. Used when no counter must survive: `heart-fill`,
  `bookmark-fill`, `star-fill`, `play-fill`, `categories-fill` (four
  rects), `cart-fill` (open exemplar path), `bell-fill` (body + clapper
  dot), `user-fill` (head + shoulders).
- **Construction B — split fill/stroke with evenodd knockout.** Used when
  a counter must survive (`home-fill` door, `pin-fill` centre hole,
  `check-disc-fill` check, `warning-triangle-fill` bang). Two elements:
  1. fill element: silhouette subpath plus knockout subpath(s) in one
     `d`, `fill="currentColor" fill-rule="evenodd" stroke="none"`;
  2. stroke element: the silhouette subpath alone, `fill="none"`, 1.8
     stroke inherited from the wrapper.
  The split is mandatory, not stylistic: if the knockout subpath were
  stroked, the stroke would paint 0.9 units inside the counter (shrinking
  a 2.4-wide check to 0.6 clear, failing 14px) and could paint outside
  the silhouette where a counter nears an edge. With the split, authored
  counter size equals clear counter size, the counter is true
  transparency (surface shows through; forced-colors safe), and fill plus
  retained stroke are both present at identical painted extent.

Detail dots (cart wheels, bell clapper, image sun) remain
`fill="currentColor" stroke="none"` circles, r 1.3–1.5, per seat 12
section 5.2. No hex, gradient, or opacity appears in any entry below; the
one sanctioned two-token override is `star-fill` in rating use (1.7).

### 0.3 Ownership of base silhouettes

The outline seat owns the outline key's interior detail; this seat owns
the fill transformation. The silhouette `d` printed here is canonical for
both: where seat 12 already fixed the path as an exemplar (`home`,
`cart`, `heart`, `star`) it is reused byte-identical; for the remaining
bases the outline seat adopts the silhouette below unchanged and adds
only interior detail that the fill variant then deletes. If an outline
draft disagrees on the outer silhouette, this file wins for the
silhouette — a fill/outline pair with different extents breaks the
no-layout-shift rule. Ownership labels follow the seat ledger icon map
(13 core navigation/commerce, 14 core actions, 15 status/feedback);
if integration renumbers seats, the label transfers, the geometry does not.

| Filled key | Outline base owner | Silhouette source |
|---|---|---|
| `home-fill` | seat 13 | seat 12 exemplar 9.4, reused |
| `categories-fill` | seat 13 | this file 1.2 |
| `cart-fill` | seat 13 | seat 12 exemplar 9.1, reused |
| `heart-fill` | seat 14 | seat 12 exemplar 9.3, reused |
| `bookmark-fill` | seat 14 | this file 1.5 |
| `bell-fill` | seat 13 | this file 1.6 |
| `star-fill` | seat 15 | seat 12 exemplar 9.5, reused |
| `pin-fill` | seat 13 | this file 1.8 |
| `user-fill` | seat 13 | this file 1.9 |
| `check-disc-fill` | seat 15 | this file 1.10 |
| `warning-triangle-fill` | seat 15 | this file 1.11 |
| `play-fill` | seat 22 (this seat) | this file 2.1 |

All markup below is inner SVG only, for the canonical manifest and the
per-component `ICONS` subsets (seat 12 sections 6.2 and 7). Wrapper,
sizes (14–32 scale), `aria-hidden`, and the unknown-key fallback are
seat 12 law and are not restated per icon.

## 1. Filled variants — exact path data

### 1.1 `home-fill` — construction B, door knockout

Silhouette merges the exemplar roof and body into one closed contour:
eaves at (4.2, 11.2) and (19.8, 11.2), apex (12, 4), eave undersides step
in to the exemplar walls x 6.2 / 17.8, floor y 20, bottom corners r2.
Door counter is the exemplar door arch closed along the floor: legs
x 9.8 / 14.2, arch r2.2 peaking at y 13. The stroke element repaints the
floor line across the door mouth, so the door reads as an arch counter
standing on the floor, exactly as in outline. RTL: keep.
14px: door clear width 4.4 units = 2.57px, height 7 units; unmistakable.

```svg
<path fill="currentColor" fill-rule="evenodd" stroke="none" d="M4.2 11.2L12 4l7.8 7.2h-2V18a2 2 0 0 1-2 2H8.2a2 2 0 0 1-2-2v-6.8Z M9.8 20v-4.8a2.2 2.2 0 0 1 4.4 0V20Z"/>
<path fill="none" d="M4.2 11.2L12 4l7.8 7.2h-2V18a2 2 0 0 1-2 2H8.2a2 2 0 0 1-2-2v-6.8Z"/>
```

### 1.2 `categories-fill` — construction A, four filled cells

2x2 grid on the square keyline (4..20). Cells are 6.2 x 6.2, r2, with a
3.6 centre-line cross gap, so the painted cross gap is exactly 1.8 (the
gap-rule minimum) in both outline and fill — the cross is background,
not a knockout, and needs no evenodd. Outline `categories` is these same
four rects stroked only; there is no interior detail to delete. RTL:
keep (symmetric). 14px: each cell paints 4.67px, cross gap 1.05px; the
grid reads as four blocks, distinct from every other bottom-nav
silhouette (roof, trapezoid, heart, circle-plus-shoulders).

```svg
<rect x="4" y="4" width="6.2" height="6.2" rx="2" fill="currentColor"/>
<rect x="13.8" y="4" width="6.2" height="6.2" rx="2" fill="currentColor"/>
<rect x="4" y="13.8" width="6.2" height="6.2" rx="2" fill="currentColor"/>
<rect x="13.8" y="13.8" width="6.2" height="6.2" rx="2" fill="currentColor"/>
```

### 1.3 `cart-fill` — construction A, exemplar path filled

Byte-identical `d` to seat 12 exemplar 9.1, per its ruling: filling the
open path solidifies the basket; the implicit closing segment from
(6.2, 7.4) to (3.2, 4.2) paints only the thin wedge between closing line
and handle leg, which reads as a thickened leg, not a stray triangle
(above the rim the filled cross-section is under 0.7 units wide).
Wheel dots are unchanged detail dots. Any basket interior lines the
outline seat adds are deleted here. RTL: flip (trolley travels
reading-forward; the fill flips with the outline, same registry entry).
14px: solid basket trapezoid plus two 1.57px wheel dots; the floor-to-
wheel painted gap is 1.55 units (exemplar geometry, accepted).

```svg
<path fill="currentColor" d="M3.2 4.2h2.1l1.5 10.6a2 2 0 0 0 2 1.7h8.4a2 2 0 0 0 2-1.6L20.8 7.4H6.2"/>
<circle cx="9.8" cy="20.3" r="1.35" fill="currentColor" stroke="none"/>
<circle cx="17.4" cy="20.3" r="1.35" fill="currentColor" stroke="none"/>
```

### 1.4 `heart-fill` — construction A, exemplar path filled

Byte-identical `d` to seat 12 exemplar 9.3. No interior detail exists to
delete; no knockout. Saved state is fill plus saved-token colour plus
label, never colour alone. RTL: keep. 14px: solid lobed silhouette,
notch dip 2 units still visible as a 1.17px waist at the top centre.

```svg
<path fill="currentColor" d="M12 20.4C6.8 16.6 3.8 13.4 3.8 9.9 3.8 7 6 4.8 8.7 4.8c1.4 0 2.7.8 3.3 2 .6-1.2 1.9-2 3.3-2 2.7 0 4.9 2.2 4.9 5.1 0 3.5-3 6.7-8.2 10.5Z"/>
```

### 1.5 `bookmark-fill` — construction A, V-notch silhouette

Portrait glyph: straight sides x 6.2 / 17.8, top y 4 with r2 corners,
side points at y 20.4, notch apex (12, 16.4) — notch depth 4 units so
the V survives fill at small sizes. Outline `bookmark` is the same `d`
stroked only. Silhouette is deliberately unlike `heart-fill` (straight
sides, flat top, V bottom versus lobes and point) for the greyscale
co-occurrence test. RTL: keep. 14px: notch clear depth 2.33px; reads as
a ribbon tag, not a shield (no curved sides) and not a pin (flat top).

```svg
<path fill="currentColor" d="M6.2 20.4V6a2 2 0 0 1 2-2h7.6a2 2 0 0 1 2 2v14.4L12 16.4Z"/>
```

### 1.6 `bell-fill` — construction A, solid dome plus clapper dot

Dome-and-skirt silhouette: crown peaking at (12, 4.4), sides swelling to
x 5.8 / 18.2, skirt flaring to (4.6, 15.6) and (19.4, 15.6), flat skirt
edge y 15.6. No stem or knob: the crown curve alone is the silhouette,
which keeps outline and fill identical without a terminal detail. The
clapper is a detail dot (r1.4, centre (12, 19.8)); its top paints at
18.4, the skirt bottom paints at 16.5, so the painted gap is 1.9 units,
meeting the gap rule. Outline `bell` is the same body stroked only plus
the same dot; any skirt line or inner arc in an outline draft is
interior detail and is deleted here. RTL: keep. 14px: solid dome, flat
base, 1.63px clapper dot separated by a 1.11px gap; distinct from
`pin-fill` (pointed bottom, hole) at every size.

```svg
<path fill="currentColor" d="M4.6 15.6C5.4 13.9 5.8 12.6 5.8 10.6 5.8 7.4 8.5 4.4 12 4.4s6.2 3 6.2 6.2c0 2 .4 3.3 1.2 5Z"/>
<circle cx="12" cy="19.8" r="1.4" fill="currentColor" stroke="none"/>
```

### 1.7 `star-fill` — construction A, exemplar path filled

Byte-identical `d` to seat 12 exemplar 9.5. Rating use: host sets the
icon colour to the marigold token; the 1.8 stroke is retained so the
star edge can meet 3:1 — where the colour seat's marigold fill alone
does not, the rating component (and only it) overrides the path stroke
to the darker marigold-adjacent token in CSS. That override is the sole
sanctioned departure from single-`currentColor` in this file; no hex is
baked into markup, and fractional rating clips this same path. RTL:
keep. 14px: solid star, points blunted 0.9 by the round join; the
dense-row rating size.

```svg
<path fill="currentColor" d="M12 3.4l2.2 6 6.3.2-5 3.8 1.7 6.1L12 16l-5.2 3.5 1.7-6.1-5-3.8 6.3-.2Z"/>
```

### 1.8 `pin-fill` — construction B, centre-hole knockout

Teardrop: head circle centre (12, 10.2) r6.6 (top y 3.6, sides x 5.4 /
18.6), sides sweeping to the tip (12, 20.8), point overshoot per seat 12
section 3.1. Centre hole is a knockout circle r2.6 (clear diameter 5.2,
well above the 3.2 counter minimum); the painted ring between hole edge
and outer painted edge is 4.9 units at the sides. Outline `pin` is the
same silhouette stroked only plus a stroked centre circle on the hole
contour; in fill that circle becomes the evenodd knockout. RTL: keep.
14px: hole clear diameter 3.03px inside a solid teardrop; cannot be
confused with `bell-fill` (flat base plus dot) or `bookmark-fill`.

```svg
<path fill="currentColor" fill-rule="evenodd" stroke="none" d="M12 20.8C8.8 17.8 5.4 14.8 5.4 10.2a6.6 6.6 0 0 1 13.2 0c0 4.6-3.4 7.6-6.6 10.6Z M9.4 10.2a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0Z"/>
<path fill="none" d="M12 20.8C8.8 17.8 5.4 14.8 5.4 10.2a6.6 6.6 0 0 1 13.2 0c0 4.6-3.4 7.6-6.6 10.6Z"/>
```

### 1.9 `user-fill` — construction A, solid head and shoulders

Head circle centre (12, 8.2) r3.4 (painted top 3.9, bottom 12.5);
shoulders arc from (5, 20.4) peaking at (12, 15.2) to (19, 20.4),
closed by the bottom chord. Painted gap between head bottom and
shoulder-arc top is 1.8 units exactly (gap-rule minimum), so head and
shoulders stay separate masses in fill. Outline `user` is the same head
circle stroked only plus the same shoulder arc open (no chord); the
chord is the fill closure, and its stroke is the one new painted line in
the filled state — painted extent is unchanged because the chord joins
the arc's existing endpoints. No facial detail in either state. RTL:
keep. 14px: head paints 5px across, gap 1.05px, shoulder mass below;
the bottom-nav account silhouette.

```svg
<circle cx="12" cy="8.2" r="3.4" fill="currentColor"/>
<path fill="currentColor" d="M5 20.4c0-3.2 3.1-5.2 7-5.2s7 2 7 5.2Z"/>
```

### 1.10 `check-disc-fill` — construction B, check knockout

Disc on the circle keyline: centre (12, 12) r8.4. The check is a
knockout polygon: the outline of a 2.4-wide stroke along the polyline
(8, 12.6) to (10.8, 15.2) to (16, 9.6), computed offsets to two decimal
places (seat 12 section 1 allowance for computed polygons). Clear check
width is 2.4 everywhere, above the 2.2 minimum in seat 12 section 5.2;
flat caps perpendicular to each arm; the bottom miter point (10.86,
16.9) and arm tip (16.88, 10.42) stay at least 3.2 units inside the disc
edge. Outline `check-disc` is the same disc stroked only plus the check
as a 1.8 stroke on the same polyline; success is always this filled
disc, never a recoloured outline (seat 12 section 11). RTL: keep
(checks never mirror). 14px: clear check width 1.4px across a 10.5px
disc; allowed inline with status text, 18+ preferred standalone.

```svg
<path fill="currentColor" fill-rule="evenodd" stroke="none" d="M3.6 12a8.4 8.4 0 1 0 16.8 0a8.4 8.4 0 1 0-16.8 0Z M7.18 13.48L10.86 16.9L16.88 10.42L15.12 8.78L10.74 13.5L8.82 11.72Z"/>
<circle cx="12" cy="12" r="8.4" fill="none"/>
```

### 1.11 `warning-triangle-fill` — construction B, bang knockout

Triangle: apex (12, 3.6) with point overshoot, base y 20 from x 3.9 to
20.1; round joins soften all three corners by 0.9. Bang knockouts: a
pill bar x 10.8..13.2 (clear width 2.4), y 8.8..13.4, r1.2 caps; and a
dot circle centre (12, 16.4) r1.6 (clear diameter 3.2, the counter
minimum). Bar-to-dot clear gap 1.4 units; dot bottom (18.0) to base
stroke inner edge (19.1) leaves a 1.1-unit filled bridge, so the dot
never merges with the exterior at small sizes. At the bar's full-width
height the triangle interior leaves at least 1.4 units of fill each side
of the bar. Outline `warning-triangle` is the same triangle stroked
only plus a stroked bang bar and detail dot on these contours; warning
is always triangle-plus-bang, never a recoloured disc. RTL: keep.
14px: bar clear width 1.4px, dot 1.87px, bridge 0.64px — legible inline
with warning text; standalone warning surfaces use 18 or larger.

```svg
<path fill="currentColor" fill-rule="evenodd" stroke="none" d="M12 3.6L20.1 20H3.9Z M10.8 12.2V10a1.2 1.2 0 0 1 2.4 0v2.2a1.2 1.2 0 0 1-2.4 0Z M10.4 16.4a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0-3.2 0Z"/>
<path fill="none" d="M12 3.6L20.1 20H3.9Z"/>
```

### 1.12 `play-fill` — construction A, solid triangle

Same `d` as outline `play` (2.1): left edge x 8.4 from y 5.4 to 18.6,
apex (18.6, 12). The triangle is shifted right so its centroid
(x 11.8) sits on the optical centre; a geometrically centred play
triangle looks left-heavy. No disc is baked in — the host button or
media badge provides any circular container. RTL: keep, always; play
never flips (media transport is LTR by global convention, seat 12
section 6.3). 14px: painted triangle 7 x 8.75px, the densest glyph in
the set, still distinct from `pause` bars and the `video` wedge.

```svg
<path fill="currentColor" d="M8.4 5.4L18.6 12L8.4 18.6Z"/>
```

## 2. Media/viewer icons — exact path data

Viewer toolbar and media-badge keys. All are outline voice except
`pause` (solid bars, justified in 2.2) and `play-fill` (1.12). None of
these keys except `play` has a `-fill` variant; active viewer states use
pill, weight, or label. Every control carrying one of these icons has a
visible label or accessible name; `expand`/`compress` in particular are
never icon-only without a name (2.6).

### 2.1 `play` — outline triangle

Identical `d` to `play-fill`; stroke only. Used where play is an
available action rather than the current state (gallery video badge,
promo play button at rest). RTL: keep, never flips. 14px: hollow
triangle, interior counter well above minimum; if the surface is busy
(photo badge), prefer `play-fill` on a solid host chip — do not add a
disc to the icon.

```svg
<path d="M8.4 5.4L18.6 12L8.4 18.6Z"/>
```

### 2.2 `pause` — solid bars (registered solid glyph)

Two pill bars, centre-line width 2.2, x 7.1..9.3 and 14.7..16.9,
y 5.4..18.6, r1.1. Painted bar width 4.0, painted gap between bars 3.6,
outer painted width 11.6 — matched to `play`/`play-fill` painted extent
so play/pause swap does not jump. Bars are filled with retained stroke:
a stroked-only bar would enclose a 0.4-unit counter sliver that blobs at
14px, and a single 1.8 stroke per bar would read half the weight of
solid play. This is a solid glyph with no outline counterpart, recorded
in the manifest as `detail: "solid"`; it is not a `-fill` allowlist
addition and `pause-fill` must never be created. RTL: keep. 14px: bars
2.33px wide, gap 2.1px.

```svg
<rect x="7.1" y="5.4" width="2.2" height="13.2" rx="1.1" fill="currentColor"/>
<rect x="14.7" y="5.4" width="2.2" height="13.2" rx="1.1" fill="currentColor"/>
```

### 2.3 `rotate` — clockwise arc with corner arrowhead

Arc r7.6 about (12, 12) from (17.4, 17.4) the long way clockwise
(through bottom, left, top) to (17.4, 6.6): 270 degrees of arc, 90-degree
aperture on the right, exceeding the seat 12 aperture minimum.
Arrowhead is a corner polyline into the arc endpoint: arms west to
(13.2, 6.6) and south to (17.4, 10.8), pointing north-east, the
clockwise tangent at that point. Meaning is rotate-clockwise (image
viewer quarter-turn). RTL: keep — clockwise is physical, like `clock`;
a counter-clockwise action is a future `rotate-ccw` key by design
decision, never an RTL flip of this key and never a host-side mirror.
Distinct from `spinner-arc` (no arrowhead, aperture top-left) and from
core `redo` (seat 14; if both appear in one product, rotate lives only
in the media viewer). 14px: arc paints 9.9px across, arrowhead arms
2.45px; the head survives because the arms are full 1.8 strokes.

```svg
<path d="M17.4 17.4A7.6 7.6 0 1 1 17.4 6.6"/>
<path d="M13.2 6.6h4.2v4.2"/>
```

### 2.4 `zoom-in` / `zoom-out` — magnifier plus/minus

Lens and handle are byte-identical to seat 12 exemplar `search`
(circle (10.8, 10.8) r6.3; handle (15.4, 15.4) to (20.5, 20.5)), so the
magnifier family is one geometry. `zoom-in` adds a plus centred on the
lens: arms 5.2 long, tips plus round caps reaching 3.5 from lens centre,
leaving a 1.9-unit painted gap to the lens inner edge. `zoom-out` adds
the horizontal arm only. RTL: keep both — handle stays bottom-right,
the `search` convention; flipping reads as a different tool. The pair
must be labelled (zoom level text or accessible name) because plus/minus
is the only difference. 14px: lens counter 6.3px, plus arm painted
length 4.08px; allowed in dense viewer toolbars, 18 preferred.

```svg
<!-- zoom-in -->
<circle cx="10.8" cy="10.8" r="6.3"/>
<path d="M15.4 15.4L20.5 20.5"/>
<path d="M10.8 8.2v5.2M8.2 10.8h5.2"/>
<!-- zoom-out -->
<circle cx="10.8" cy="10.8" r="6.3"/>
<path d="M15.4 15.4L20.5 20.5"/>
<path d="M8.2 10.8h5.2"/>
```

### 2.5 `expand` — corner brackets out

Four L brackets, vertices at the outer corners (4.6, 4.6), (19.4, 4.6),
(4.6, 19.4), (19.4, 19.4), corner radius 2, arms 5 units along each
edge. Painted gap between opposing arm tips on each edge is 3.0 units.
The hollow centre is the meaning: frame opening outward. RTL: keep
(symmetric). 14px: brackets read as four corner marks; use 18 or larger
in viewer toolbars, 14 only inside a labelled chip.

```svg
<path d="M4.6 9.6V6.6a2 2 0 0 1 2-2h3"/>
<path d="M14.4 4.6h3a2 2 0 0 1 2 2v3"/>
<path d="M19.4 14.4v3a2 2 0 0 1-2 2h-3"/>
<path d="M9.6 19.4h-3a2 2 0 0 1-2-2v-3"/>
```

### 2.6 `compress` — corner brackets in

Four L brackets with vertices pulled to the inner square (8.8, 8.8),
(15.2, 8.8), (8.8, 15.2), (15.2, 15.2), arms extending outward to the
4.6 / 19.4 edges. Centre void is 6.4 x 6.4 centre-line. This is the
exact inverse construction of `expand` (vertices outer versus inner),
which is what keeps the pair distinguishable in greyscale: `expand` has
a large hollow centre and marks only at the corners, `compress` has
arms reaching every edge and a small centre void. RTL: keep
(symmetric). 14px: the tightest glyph in this slice; 18 or larger
required in toolbars, and the control always carries a name — the pair
is never presented as unlabelled icon-only toggles at 14.

```svg
<path d="M8.8 4.6v4.2H4.6"/>
<path d="M15.2 4.6v4.2h4.2"/>
<path d="M8.8 19.4v-4.2H4.6"/>
<path d="M15.2 19.4v-4.2h4.2"/>
```

### 2.7 `image` — landscape frame, sun dot, hills

Frame on the landscape keyline: x 3..21, y 5..19, r3. Sun is a detail
dot centre (8, 9) r1.35. Hills are one polyline joining the side walls
at (3, 16) and (21, 16) — the corner-arc tangent points, so terminals
overlap the frame centre-line per seat 12 section 2.2 — with peaks
(8.8, 13.2) and (15.2, 13.8) and valley (12.4, 15.6). Painted gap from
sun dot edge to the first hill slope is 1.88 units. Hills are kept low
deliberately: higher peaks would break the gap rule against the sun at
this keyline. RTL: keep (sun position is part of the pictogram; media
glyphs do not mirror). 14px: frame 10.5px wide, sun 1.57px dot, hill
line clear of the frame bottom by 2.5 units painted.

```svg
<rect x="3" y="5" width="18" height="14" rx="3"/>
<circle cx="8" cy="9" r="1.35" fill="currentColor" stroke="none"/>
<path d="M3 16l5.8-2.8 3.6 2.4 2.8-1.8L21 16"/>
```

### 2.8 `video` — camcorder body and lens wedge

Body rect x 3.4..15, y 7..17, r2.4. Lens wedge from the body right wall:
(15, 10.6) to (20.6, 7.8) to (20.6, 16.2) to (15, 13.4), closed along
the wall; wedge terminals overlap the wall centre-line. No interior
detail, no play triangle inside — `video` marks media type, `play`
marks the action, and combining them makes both illegible at 14.
RTL: keep, never flips (lens points reading-forward in the transport
convention, like `play`). 14px: wedge height paints 4.9px; distinct
from `image` (full-width frame) by silhouette alone.

```svg
<rect x="3.4" y="7" width="11.6" height="10" rx="2.4"/>
<path d="M15 10.6L20.6 7.8v8.4L15 13.4Z"/>
```

### 2.9 `spinner-arc` — loading arc, static reduced form

Single 270-degree arc r7.6 about (12, 12), from (12, 4.4) clockwise
through right and bottom to (4.4, 12); aperture is the top-left
quadrant. No track circle: a faint track would need opacity or a second
tone, both banned (seat 12 section 0.4). No arrowhead — that is
`rotate`. Motion is the host's: the wrapper rotates 0 to 360 degrees,
900ms linear, per the motion spec, paused offscreen and on hidden
document. **Reduced form:** under reduced motion the same path renders
static at exactly this orientation (aperture top-left) beside status
text; there is no pulse substitute and no second path. The arc alone is
never the only loading signal — status text or `aria-busy` on the region
carries the meaning. RTL: keep (clockwise is physical). 14px: arc paints
9.9px across, aperture quadrant fully clear; standard sizes 18 (cards)
and 20 (buttons) per the buttons/cards specs.

```svg
<path d="M12 4.4A7.6 7.6 0 1 1 4.4 12"/>
```

## 3. Manifest entries for this slice

Fields per seat 12 section 6.2. `markup` is the exact inner SVG printed
above; `sha256` is computed over the normalised markup at integration.
`fillVariant` on a filled key means the key itself is the fill variant.
Element counts include detail dots and both construction-B elements.

### 3.1 Filled variants (12)

| Key | Keyline | RTL | Elements | Detail | Construction |
|---|---|---|---|---|---|
| `home-fill` | square | keep | 2 | none | B, door knockout |
| `categories-fill` | square | keep | 4 | none | A, four rects |
| `cart-fill` | landscape | flip | 3 | dot | A, exemplar path |
| `heart-fill` | organic | keep | 1 | none | A, exemplar path |
| `bookmark-fill` | portrait | keep | 1 | none | A |
| `bell-fill` | organic | keep | 2 | dot | A, body + clapper |
| `star-fill` | circle | keep | 1 | none | A, exemplar path |
| `pin-fill` | diamond | keep | 2 | none | B, hole knockout |
| `user-fill` | circle | keep | 2 | none | A, head + shoulders |
| `check-disc-fill` | circle | keep | 2 | none | B, check knockout |
| `warning-triangle-fill` | diamond | keep | 2 | none | B, bang knockouts |
| `play-fill` | square | keep | 1 | none | A |

### 3.2 Media/viewer keys (10)

| Key | Keyline | RTL | Elements | Detail | Fill variant |
|---|---|---|---|---|---|
| `play` | square | keep | 1 | none | yes, `play-fill` |
| `pause` | square | keep | 2 | solid | no, never |
| `rotate` | circle | keep | 2 | none | no |
| `zoom-in` | circle | keep | 3 | none | no |
| `zoom-out` | circle | keep | 2 | none | no |
| `expand` | square | keep | 4 | none | no |
| `compress` | square | keep | 4 | none | no |
| `image` | landscape | keep | 3 | dot | no |
| `video` | landscape | keep | 2 | none | no |
| `spinner-arc` | circle | keep | 1 | none | no |

Registry summary: of these 22 keys only `cart-fill` flips, inheriting
the `cart` registry value. `play` and `play-fill` never flip; `pause`,
`rotate`, `video`, and `spinner-arc` keep by the media-transport /
clockwise-physical rule; the rest are symmetric or fixed pictograms.

## 4. Acceptance checks for appliers

1. Swap test: toggling outline to `-fill` in a bottom-nav slot moves
   nothing — same box, same painted extent, only interior solidity
   changes. Any shift means a silhouette was redrawn; reject.
2. Knockout test: `home-fill` door, `pin-fill` hole, `check-disc-fill`
   check, and `warning-triangle-fill` bang show the surface through
   them on light, dark, and forced-colors renderings. A counter painted
   in a surface colour is a failure.
3. 14px greyscale squint: all 22 keys rendered black on white and white
   on black at 14, shuffled within their co-occurrence groups (bottom
   nav five filled; viewer toolbar `play`/`pause`/`rotate`/`zoom-in`/
   `zoom-out`/`expand`/`compress`; media badges `image`/`video`/
   `play-fill`), each nameable without hesitation.
4. RTL test: in `dir=rtl`, `cart-fill` mirrors; `play`, `play-fill`,
   `pause`, `rotate`, `zoom-in`, `zoom-out`, `video`, and `spinner-arc`
   do not.
5. Grep gate: no emoji codepoints, no `stroke-width` other than the
   wrapper 1.8, no hex `fill=` in these entries, no `pause-fill`, no
   `-fill` key outside the 12 in section 3.1.
6. Manifest drift check green with these 22 entries; outline seats
   13/14/15 adopt the section 0.3 silhouettes in the same commit as any
   interior-detail change.
