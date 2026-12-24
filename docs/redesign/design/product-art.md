# BazaarUI — Product Art System (`prod-` scenes)

Seat 21, Phase 2 design. Design spec only; appliers implement from this
file. Grounding: Phase 1 `docs/redesign/research-integration.md`
(custom SVG product imagery: closed `prod-` family, 18 category scenes
plus generic/no-photo plus 4 gallery views, square 240 viewBox, arch
stage, three stroke weights, detail layer hidden at thumbnail size,
flat fills, no gradients, no text, no brand marks, semantic token
palette with category tints, marigold never a product fill, greyscale
silhouette test, inline SVG only, media precedence, visible
illustration disclosure, 1:1 media, alt rules, byte caps, validator
bans) and `docs/redesign/design/icon-geometry-logo.md` (the `prod-`
namespace inherits the icon geometry language scaled; key grammar;
manifest hash drift check; silhouette-first law).

## 0. Non-negotiable law (restated for appliers)

1. Zero emoji anywhere: artwork, component, showcase, docs. Demo and
   product imagery is custom inline SVG in this language only. No
   stock photos, no icon fonts, no external image URLs for demo art,
   no generated raster images.
2. **Data URIs are banned** for product art in every form
   (`data:image/svg+xml`, `data:image/png`, CSS `url(data:...)`,
   `<img src="data:...">`). A data URI cannot read `--bz-*` tokens,
   cannot hide its detail layer at thumbnail size, and cannot be
   hash-checked against the manifest. Art is inline `<svg>` in the
   shadow DOM of `bz-product-art` (section 9), nothing else.
3. Closed key family. Hosts pass a key (`art="prod-phone"`), never
   path data, never SVG markup, never a URL for illustration. The
   full vocabulary is section 2; anything else renders
   `prod-generic` (unknown key) or `prod-no-photo` (no key, no photo),
   never nothing, never a broken box, never a blank stage.
4. Square master: `viewBox="0 0 240 240"`, rendered 1:1 in card,
   gallery, cart line, wishlist, skeleton. No cropping, no
   `preserveAspectRatio` tricks, no letterboxing; the arch stage is
   composed for the square and the square is the contract.
5. Flat fills only. No gradients (linear, radial, conic), no filters,
   no shadows inside the artwork, no blur, no opacity layering to
   fake a second tone, no patterns. Depth is drawn with flat shapes
   and the three stroke weights (section 4), never with light.
6. No text in artwork: no `<text>`, no letterforms, no digits, no taka
   glyph, no fake label copy, no barcode numerals. A label on a
   bottle or box is drawn as blank ruled lines or a blank panel
   (detail layer), never as glyphs. No brand marks: no logos, no
   recognisable trade dress, no brand colours, no model-specific
   silhouettes (a phone is *a* phone, never *that* phone).
7. Marigold is never a product fill. `--bz-accent` (star fill) and
   `--bz-star-stroke` do not appear in any `prod-` scene; neither does
   `--bz-warning` (too close to marigold at thumbnail size to stay
   honest). `--bz-sale` and `--bz-danger` are also banned as product
   fills: sale and danger are price/state signals, and a red product
   must never read as a discount or an error. The allowed palette is
   the closed mapping in section 5.
8. Visible illustration disclosure wherever demo art stands in for a
   photo (section 10.3). Production `prod-no-photo` never implies a
   specific product: it says "no photo", it does not draw the goods.
9. Media precedence in every consuming component (card, gallery,
   cart, wishlist): **slot > photo attributes > illustration key >
   no-photo** (section 10.1). Illustration never overrides a real
   photo the host supplied, and a host slot never gets silently
   replaced by art.
10. Every scene passes the greyscale silhouette test (section 11.3):
    shape first, word second, lightness third, hue last. If two
    scenes are confusable in pure black on white at 96px, one is
    redrawn; interior detail and tint differences do not count.

## 1. The arch stage — exact construction

Every scene is drawn on the same stage. The stage is the signature:
the pointed bazaar arch of the logo mark (icon spec section 10),
scaled to a shopfront the product stands in, over a ground shadow.
The stage is injected by `bz-product-art`, never authored per scene,
so it cannot drift. A scene body (section 7) is the subject group
only; the component wraps it in this exact stage.

### 1.1 Geometry (240 grid)

```
 0        36   48        120        192   204       240
 |---------|----|----------|----------|----|---------|
           arch  inner     apex       inner arch
           leg   arch      (120,26)   arch  leg
```

- **Canvas:** 240 x 240, centre x = 120. Coordinates are integers;
  half-units only where a symmetric shape forces them. No coordinate
  is tuned by eye past 1 unit.
- **Outer arch (the tint field):** pointed apex at (120, 26), legs at
  x = 36 and x = 204, leg bottoms at y = 216. The curve swells from
  the apex like the logo arch: control geometry is fixed by the path
  in 1.2, not redrawn per scene. Painted extent of the stage is
  x 36..204, y 26..216; the outer 36 units left/right and 24 units
  bottom are guaranteed clear so badges, chips, and card edges never
  collide with the arch.
- **Inner arch (the drawn line):** the same pointed arch inset by
  12 units: apex (120, 40), legs x = 48 / 192, bottoms y = 216,
  stroked at the structure weight (4, section 4) in
  `--bz-border-strong`, fill none. It is a line, not a band: the
  product stands inside it, and subject silhouettes may cross it
  only under the break rule (3.3).
- **Ground:** one flat ellipse, cx 120, cy 206, rx 62, ry 9, fill
  `--bz-surface-inset`, no stroke. It is the only shadow the system
  allows, and it is a shape, not a blur. Every subject's lowest
  painted point rests on or above y = 206 unless the recipe says it
  stands on the ground line (feet, bag base, bottle base at
  y = 196..206).
- **Floor line:** none. The arch legs end at y = 216 and the tint
  field ends with them; there is no horizon stroke, no perspective,
  no wall/floor split. The stage is a flat backdrop, not a room.
- **Apex clearance:** nothing painted above y = 44 except the arch
  itself. The pointed apex void (y 26..44) stays empty in every
  scene; it is how the stage reads as BazaarUI at 64px.
- **Subject live area:** subject centre-lines live inside
  x 56..184, y 52..206 (128 x 154). With the 6-unit silhouette stroke
  the painted extent is x 53..187. A subject that needs the full
  width (fashion sleeves, headphones band) may touch x 52/188
  painted, never beyond. Subjects are centred on x = 120 within
  4 units unless the recipe is deliberately asymmetric (section 8),
  and asymmetric recipes state their counterweight element.

### 1.2 Exact stage markup (component-injected)

```svg
<svg viewBox="0 0 240 240" aria-hidden="true" focusable="false">
  <path class="pa-stage pa-t{TINT}"
        d="M36 216V118C36 72 74 38 120 26C166 38 204 72 204 118V216Z"/>
  <path class="pa-arch"
        d="M48 216V120C48 80 80 50 120 40C160 50 192 80 192 120V216"/>
  <ellipse class="pa-ground" cx="120" cy="206" rx="62" ry="9"/>
  <!-- scene subject group (section 7) goes here -->
</svg>
```

`{TINT}` is the scene's tint class from the manifest (section 6):
`pa-t1`..`pa-t6`, or `pa-t0` (no tint, `prod-no-photo` only).
Subject paints over the ground ellipse; the ellipse is never redrawn,
moved, or recoloured per scene. A subject wider than the ellipse
(fashion, grocery bag) still sits on the same ellipse: the visible
ground crescents at both sides are correct and expected.

### 1.3 What the stage is not

No second arch, no arch band fill between outer and inner arch (the
12-unit ring is the same tint as the field), no hanging lamp dot
(that is the logo's, and borrowing it makes art read as branding),
no river wave (same reason), no stall counter, awning stripes, or
hanging goods. The stage is a backdrop signature, not a scene.

## 2. Key vocabulary (closed)

Grammar per icon spec 6.1: `prod-` + kebab segments. The family is
exactly 24 keys: 2 utility + 18 category + 4 gallery views.

| Group    | Keys |
|----------|------|
| Utility  | `prod-generic`, `prod-no-photo` |
| Category | `prod-phone`, `prod-fashion`, `prod-grocery`, `prod-beauty`, `prod-electronics`, `prod-home`, `prod-sports`, `prod-baby`, `prod-appliances`, `prod-books`, `prod-toys`, `prod-jewellery`, `prod-footwear`, `prod-bags`, `prod-health`, `prod-automotive`, `prod-pet`, `prod-garden` |
| Views    | `prod-view-front`, `prod-view-detail`, `prod-view-packaging`, `prod-view-scale` |

- The first 8 category scenes are delivered exact in section 7. The
  remaining 10 are drawn by appliers from the recipes in section 8.1;
  the 4 views are compositions, not new drawings (section 8.2).
- Views are not standalone product keys: a view key is only valid
  together with a category key (`art="prod-phone" view="detail"`,
  section 9). `art="prod-view-detail"` alone is a malformed key and
  renders `prod-generic`. The view names exist as manifest keys so
  the composition rules are hash-checked like everything else.
- No `-fill` variants in this family. No aliases (`prod-mobile`
  beside `prod-phone` is banned). Adding a key is a design decision
  recorded in the manifest with a recipe in this file's language,
  never an applier choice. A host category with no scene maps to
  `prod-generic`; hosts never invent keys.

## 3. Composition rules (every scene)

### 3.1 Silhouette first

- One hero subject. At most one supporting element (a jar beside a
  bottle, fruit above a bag) and it must be subordinate: at most
  40 percent of the hero's painted area, touching or overlapping the
  hero so the pair reads as one silhouette, never two products.
- The hero's silhouette must be nameable in pure black at 96px
  without the stage, the tint, or the detail layer. If the name
  needs a detail (a button, a seam, a tick), the silhouette is wrong.
- No scene shares a silhouette class with another scene that can
  appear on the same surface (a category grid shows many at once):
  tall slab (phone), T-shape (fashion), trapezoid bag (grocery),
  bottle+jar (beauty), band+two cups (electronics), cone-on-stem
  (home), disc (sports), bottle-with-teat (baby) are all distinct
  classes, and section 8.1 assigns each remaining scene a class that
  collides with none of these.

### 3.2 Layer order (paint order inside the subject group)

1. Supporting element (behind hero where they overlap).
2. Hero body fill + silhouette stroke.
3. Structure strokes (4-unit): screens, collars, handles, bands —
   the lines that divide the hero into parts.
4. Detail layer (`class="pa-detail"`, section 4.2): everything that
   only reads at large size.
5. Nothing after the detail layer. No highlights, no gloss streaks,
   no sparkle marks: a white diagonal slash on a screen is a
   gradient in disguise and is banned.

### 3.3 Breaks and overlaps

- Subject crossing the inner arch line: allowed only where the
  subject is wider than the arch at that height (sleeves, headphone
  cups), and the arch line is *not* knocked out — the subject fill
  paints over it. Deliberate arch breaks (erasing a segment) are
  banned; they read as rendering errors at thumbnail size.
- A stroke that meets another stroke overlaps its centre-line by at
  least 2 units (the icon spec's 0.4 at 24-grid, scaled). Terminals
  are round-capped; joins round. No tapered strokes, no doubled
  parallel lines faking weight.
- Minimum clear gap between two painted stroke edges: 6 units (one
  silhouette stroke). Centre-line distance at least 12 for parallel
  structure strokes, at least 9 where one is a detail stroke. This
  is the legibility floor at 64px cart size (6 units paints as
  1.6px).
- Counters (enclosed negative space: headphone band void, bag
  handle void, ring hole) minimum inscribed circle diameter 14
  units, so the hole survives at 64px.
- Dots are filled circles only, r 4 standard, r 5 when the dot is the
  sole detail on its part (camera lens, home button). A stroked tiny
  circle is banned (icon spec 2.3, scaled).

### 3.4 Flatness

- Every fill is one flat token colour (section 5). Adjacent flat
  areas are separated by a structure stroke or by a lightness step
  of at least one full token tier; two fills that differ only in hue
  at equal lightness never touch (CVD law).
- No cast shadows except the stage ground ellipse. No drop shadow
  under a floating element: if it floats, it is drawn resting.
- No perspective foreshortening beyond the fixed conventions in
  section 8 (box top face as a parallelogram, book spine offset).
  Products face the viewer, front-on, like goods on a stall shelf.

## 4. Stroke weights and the detail layer

### 4.1 Three weights, no others

| Weight | Name      | Use |
|--------|-----------|-----|
| 6      | silhouette | Hero and supporting-element outer contours. The only weight that must survive at 64px. |
| 4      | structure  | Inner divisions that name the parts: screen edge, collar, handle, band, sole line, inner arch line. Survives at 96px. |
| 2.5    | detail     | Detail layer only (4.2). Reads at 160px and up; hidden below. |

- Stroke colour is `--bz-text` for silhouette and structure,
  `--bz-text-muted` for detail, except the inner arch line
  (`--bz-border-strong`, structure weight). No other stroke colours;
  a coloured outline is a brand mark waiting to happen.
- `stroke-linecap="round"`, `stroke-linejoin="round"` on every
  stroked element, set once by the component CSS (section 9.4), not
  repeated as attributes. `stroke-dasharray` appears exactly once in
  the family: the `prod-no-photo` dashed frame (7.2). Dashed means
  "missing thing" (Phase 1 empty-state law) and is never decoration.
- No stroke width other than 6 / 4 / 2.5 anywhere in a scene body.
  The validator greps for it (section 11).

### 4.2 Detail layer rules

- All detail-weight elements live inside one
  `<g class="pa-detail">` per scene, last in paint order. A scene
  with no detail layer is legal; a scene with detail elements
  outside the group is not.
- Detail is what a shopper sees leaning in: stitching, measurement
  ticks, ball seams, label rules, button rows, leaf veins. Detail
  never carries identity: deleting the whole group must leave a
  scene that still names its category (3.1). If deletion breaks the
  name, promote the element to structure weight or redraw.
- **Hidden at thumbnail size:** the component hides `.pa-detail`
  when the rendered box is under 160px (container query, 9.4).
  Card thumbnails, cart lines (64px), wishlist rows, and gallery
  filmstrip thumbs therefore show silhouette + structure only;
  gallery main stage and detail-page hero show the full drawing.
  There is no size-specific alternate path data: one drawing, one
  layer toggled.
- Detail budget: at most 8 elements in the group, each at least
  10 units long or r 4, spaced by the gap rule (3.3). Stitching is
  a dashed detail stroke — the one sanctioned use of
  `stroke-dasharray` inside a category scene, pattern `1 7` with
  round caps (dots, not dashes), detail weight, muted colour.

## 5. Palette token mapping (closed)

Scenes reference tokens, never hex. The component CSS (9.4) binds
these classes; scene bodies carry classes only, no `fill=`/`stroke=`
colour attributes at all.

| Class | Token | Role |
|-------|-------|------|
| `pa-t0` | `--bz-surface-muted` | Stage tint: no-photo only |
| `pa-t1`..`pa-t6` | `--bz-cat-1`..`--bz-cat-6` | Stage tint per category (manifest, section 6) |
| `pa-arch` | stroke `--bz-border-strong` | Inner arch line |
| `pa-ground` | fill `--bz-surface-inset` | Ground ellipse |
| `pa-f-paper` | fill `--bz-surface` | Light product bodies (ball, jar, box faces) |
| `pa-f-soft` | fill `--bz-primary-soft` | Pale teal parts (screen, shirt body) |
| `pa-f-primary` | fill `--bz-primary` | River-teal hero bodies (phone shell, lamp shade) |
| `pa-f-success` | fill `--bz-success` | Paddy-green bodies (grocery bag, leaf) |
| `pa-f-saved` | fill `--bz-saved` | Jam-violet bodies (beauty bottle, fashion accent) |
| `pa-f-muted` | fill `--bz-surface-muted` | Neutral mid bodies (box, sole, packaging) |
| `pa-f-inset` | fill `--bz-surface-inset` | Recessed parts (jar lid, bag fold) |
| `pa-f-none` | fill none | Stroke-only shapes |
| `pa-o6` | stroke `--bz-text`, width 6 | Silhouette |
| `pa-o4` | stroke `--bz-text`, width 4 | Structure |
| `pa-od` | stroke `--bz-text-muted`, width 2.5 | Detail (inside `.pa-detail` only) |
| `pa-dot` | fill `--bz-text`, no stroke | Filled dots r 4–5 |

Rules:

- One hero fill per scene from {primary, success, saved, paper,
  soft}; supporting elements use a different fill from the same set
  or `pa-f-muted`/`pa-f-inset`. At most 3 fill classes per scene
  besides stage/ground. A scene that needs a fourth colour is two
  scenes arguing; simplify.
- The stage tint is decorative and carries no meaning (colour spec:
  category tints within a narrow lightness band). Tint assignment
  rotates so neighbouring categories in the rail order differ, but
  no shopper is ever expected to learn "green means grocery"; the
  silhouette and the adjacent category word do that work.
- Dark mode needs no scene variants: every token above has a dark
  value in the colour spec, and the stage tint darkens with the
  surface tier. Appliers must not add `prefers-color-scheme`
  branches inside scene bodies.
- Forced-colors mode: the component sets `forced-color-adjust: none`
  on nothing; instead the whole SVG is decorative-or-labelled per
  section 10.2 and the disclosure text remains real text, so nothing
  essential is lost when fills are overridden. (Unlike icons, art
  does not inherit `currentColor`; that is exactly why disclosure
  and alt rules exist.)

## 6. Manifest

One canonical manifest entry per key, same discipline as icons
(icon spec 6.2): normalised markup, SHA-256, drift check. Product
art entries add `tint`, `silhouette`, and `bytes`.

```json
{
  "key": "prod-phone",
  "namespace": "prod",
  "viewBox": "0 0 240 240",
  "tint": "pa-t5",
  "silhouette": "tall-slab",
  "markup": "<g>...subject group only, stage excluded...</g>",
  "sha256": "<hex of normalised markup>",
  "bytes": 0,
  "usedBy": ["bz-product-art"]
}
```

- `markup` is the subject group only. The stage (1.2) is hashed once
  as its own manifest entry `prod-stage` (not a host-facing key).
- All 24 keys are `usedBy: ["bz-product-art"]` and nothing else.
  Card/gallery/cart never embed scene markup; they embed
  `<bz-product-art>` (section 9). This is the whole point of the
  asset component: the catalogue exists once.
- Changing a path means changing the manifest entry and the
  component copy in the same commit; the hash change is the review
  signal. Normalisation: trim, collapse whitespace, attributes in
  authored order, numbers as authored.

### 6.1 Manifest table — delivered scenes (exact bodies in section 7)

| Key | Tint | Silhouette class | Hero fill | Detail elements |
|-----|------|------------------|-----------|-----------------|
| `prod-generic` | `pa-t6` | parcel-box | `pa-f-muted` | tape cross, flap seam |
| `prod-no-photo` | `pa-t0` | dashed-frame | none | none (never) |
| `prod-phone` | `pa-t5` | tall-slab | `pa-f-primary` | speaker slot, side keys |
| `prod-fashion` | `pa-t4` | t-shape | `pa-f-soft` | hem stitching, sleeve stitching |
| `prod-grocery` | `pa-t2` | trapezoid-bag | `pa-f-success` | leaf vein, bag fold line |
| `prod-beauty` | `pa-t4` | bottle-and-jar | `pa-f-saved` | label rules, droplet |
| `prod-electronics` | `pa-t5` | band-and-cups | `pa-f-primary` | cup inner rings, cable |
| `prod-home` | `pa-t3` | cone-on-stem | `pa-f-primary` | glow rays |
| `prod-sports` | `pa-t1` | disc | `pa-f-paper` | seam arcs |
| `prod-baby` | `pa-t6` | bottle-with-teat | `pa-f-soft` | measure ticks, ring dots |

### 6.2 Manifest table — recipe scenes (section 8, applier-drawn)

| Key | Tint | Silhouette class | Hero fill |
|-----|------|------------------|-----------|
| `prod-appliances` | `pa-t1` | tall-box-door | `pa-f-paper` |
| `prod-books` | `pa-t3` | stacked-slabs | `pa-f-saved` |
| `prod-toys` | `pa-t4` | bear-head-ears | `pa-f-muted` |
| `prod-jewellery` | `pa-t3` | ring-and-gem | `pa-f-paper` |
| `prod-footwear` | `pa-t4` | shoe-profile | `pa-f-primary` |
| `prod-bags` | `pa-t6` | tote-and-handles | `pa-f-success` |
| `prod-health` | `pa-t1` | cross-bottle | `pa-f-paper` |
| `prod-automotive` | `pa-t5` | wheel-and-hub | `pa-f-muted` |
| `prod-pet` | `pa-t2` | paw-print | `pa-f-saved` |
| `prod-garden` | `pa-t2` | pot-and-sprout | `pa-f-success` |
| `prod-view-front` | inherits scene | composition | inherits |
| `prod-view-detail` | inherits scene | composition | inherits |
| `prod-view-packaging` | inherits scene | composition | inherits |
| `prod-view-scale` | inherits scene | composition | inherits |

## 7. Delivered scenes — exact SVG bodies

Each body is the subject group only, pasted after the stage markup
(1.2). Classes per section 5. Appliers copy these bytes into the
manifest and the component; reviewers judge recipe scenes against
them. Coordinates are final; do not nudge.

### 7.1 `prod-generic` — unknown-category fallback

A taped parcel. It says "goods", never which goods. Used for unknown
keys and unmapped host categories; never as a deliberate category
choice, never labelled as a product.

```svg
<g>
  <path class="pa-f-muted pa-o6" d="M72 100h96v84a8 8 0 0 1-8 8H80a8 8 0 0 1-8-8Z"/>
  <path class="pa-f-inset pa-o6" d="M72 100l16-24h64l16 24"/>
  <path class="pa-f-none pa-o4" d="M120 76v116"/>
  <g class="pa-detail">
    <path class="pa-f-none pa-od" d="M72 124h96"/>
    <path class="pa-f-none pa-od" d="M104 100h32"/>
  </g>
</g>
```

Top face is the fixed parallelogram convention: inset 16, rise 24.
Tape line (structure) runs the full height so the box reads taped at
64px; flap seam is detail.

### 7.2 `prod-no-photo` — production absence

A dashed frame, a sun dot, a hill line: the universal "image goes
here", drawn in the family language. This is the only scene with no
hero fill, no detail layer, and the `pa-t0` untinted stage. It must
never be tinted, never gain a product, and never carry the
illustration disclosure (it is not an illustration of anything;
section 10.3). Its caption, where one is shown, is host text such as
"No photo yet" — real text outside the artwork.

```svg
<g>
  <rect class="pa-f-none pa-o4" x="64" y="72" width="112" height="104"
        rx="10" stroke-dasharray="10 8"/>
  <circle class="pa-dot" cx="94" cy="102" r="5"/>
  <path class="pa-f-none pa-o4" d="M76 160l28-32 20 20 16-14 24 26"/>
</g>
```

Dash pattern 10/8 lands a dash centred on each corner at this size;
do not retune. Frame stroke is structure weight, not silhouette:
absence is quieter than goods.

### 7.3 `prod-phone`

```svg
<g>
  <rect class="pa-f-primary pa-o6" x="88" y="52" width="64" height="140" rx="12"/>
  <rect class="pa-f-soft pa-o4" x="99" y="70" width="42" height="96" rx="4"/>
  <circle class="pa-dot" cx="120" cy="180" r="4"/>
  <g class="pa-detail">
    <path class="pa-f-none pa-od" d="M110 61h20"/>
    <path class="pa-f-none pa-od" d="M152 92v20M152 122v14"/>
  </g>
</g>
```

Tall slab 64 x 140 centred on x = 120, base y = 192 resting above
the ground ellipse. Screen is the only inner division; speaker slot
and side keys are detail. No notch, no camera pill, no logo dot on
the back — those are model tells, and a camera dot was considered
and rejected for the same reason.

### 7.4 `prod-fashion`

```svg
<g>
  <path class="pa-f-soft pa-o6"
        d="M92 66l-24 14 16 30 12-6v88a6 6 0 0 0 6 6h36a6 6 0 0 0 6-6v-88l12 6 16-30-24-14a28 14 0 0 1-56 0Z"/>
  <path class="pa-f-none pa-o4" d="M100 62a24 12 0 0 0 40 0"/>
  <g class="pa-detail">
    <path class="pa-f-none pa-od" stroke-dasharray="1 7" d="M100 188h40"/>
    <path class="pa-f-none pa-od" stroke-dasharray="1 7" d="M76 100l10 4M164 100l-10 4"/>
  </g>
</g>
```

T-shape: sleeves break the inner arch line at x 68/172 under rule
3.3, fill painting over the arch. Collar is a structure arc; the
neckline void is the counter. Stitching is dotted detail (4.2). No
hanger (the shirt floats on the stage like goods on a rail, base
y = 198), no print, no pocket — prints are brand-adjacent.

### 7.5 `prod-grocery`

```svg
<g>
  <circle class="pa-f-saved pa-o6" cx="96" cy="92" r="18"/>
  <circle class="pa-f-paper pa-o6" cx="140" cy="88" r="20"/>
  <path class="pa-f-success pa-o6" d="M104 76c2-14 14-22 28-22-2 14-12 22-28 22Z"/>
  <path class="pa-f-success pa-o6" d="M72 108h96l-8 84a8 8 0 0 1-8 7H88a8 8 0 0 1-8-7Z"/>
  <path class="pa-f-none pa-o4" d="M72 108h96"/>
  <g class="pa-detail">
    <path class="pa-f-none pa-od" d="M108 82c6-8 14-14 22-18"/>
    <path class="pa-f-none pa-od" d="M84 132h72"/>
  </g>
</g>
```

Trapezoid bag, base y = 199, produce mounding above the rim: two
round fruits (one saved-violet, one paper — never marigold, never
sale-red) and one leaf. The mound is the supporting element, painted
first, overlapping the rim so bag + produce is one silhouette. No
handles (that is `prod-bags`), no label text, no price tag.

### 7.6 `prod-beauty`

```svg
<g>
  <rect class="pa-f-paper pa-o6" x="128" y="140" width="52" height="52" rx="10"/>
  <path class="pa-f-inset pa-o4" d="M128 156h52"/>
  <path class="pa-f-saved pa-o6" d="M76 104h44v88a8 8 0 0 1-8 8H84a8 8 0 0 1-8-8Z"/>
  <path class="pa-f-muted pa-o6" d="M90 104V84h16v20"/>
  <path class="pa-f-none pa-o6" d="M98 84V70h24"/>
  <g class="pa-detail">
    <path class="pa-f-none pa-od" d="M86 132h24M86 144h24M86 156h16"/>
    <path class="pa-f-none pa-od" d="M154 172c4 6 4 10 0 13-4-3-4-7 0-13Z"/>
  </g>
</g>
```

Pump bottle (hero, left) and jar (supporting, right, painted first).
Pump nozzle is a silhouette-weight elbow ending at (122, 70) with a
round cap — the terminal is the tell that this is dispensed, not
drunk. Label is three blank ruled lines, detail only. No droplet
splash, no sparkle, no face, no hair strand.

### 7.7 `prod-electronics`

```svg
<g>
  <path class="pa-f-none pa-o6" d="M72 168v-44a48 48 0 0 1 96 0v44"/>
  <rect class="pa-f-primary pa-o6" x="58" y="140" width="30" height="56" rx="12"/>
  <rect class="pa-f-primary pa-o6" x="152" y="140" width="30" height="56" rx="12"/>
  <g class="pa-detail">
    <rect class="pa-f-none pa-od" x="66" y="152" width="14" height="32" rx="7"/>
    <rect class="pa-f-none pa-od" x="160" y="152" width="14" height="32" rx="7"/>
    <path class="pa-f-none pa-od" d="M167 196c0 10-8 12-16 10"/>
  </g>
</g>
```

Headphones: band arc r 48 over two cups. Cups break the inner arch
(x 58/182) under 3.3. The band void is the counter (diameter well
over the 14 floor). Cable is detail — wireless is the default read,
and the scene must name itself with the cable hidden. No brand
badge on the cup, no microphone boom (that is a headset, a different
promise).

### 7.8 `prod-home`

```svg
<g>
  <path class="pa-f-primary pa-o6" d="M92 64h56l16 52H76Z"/>
  <path class="pa-f-none pa-o4" d="M76 116h88"/>
  <path class="pa-f-none pa-o6" d="M120 116v64"/>
  <path class="pa-f-muted pa-o6" d="M92 196h56l-6-16h-44Z"/>
  <g class="pa-detail">
    <path class="pa-f-none pa-od" d="M64 84l-10-6M176 84l10-6M112 50l-4-12"/>
  </g>
</g>
```

Table lamp: cone shade, stem, trapezoid base at y = 196. Shade rim
is structure. Glow rays are detail and deliberately short — they are
the first thing hidden at thumbnail size, because a lamp must read
as a lamp, not as a sun. The top ray is offset left of the apex
(`M112 50l-4-12`) so it never touches the inner arch apex (120, 40)
at full size.

### 7.9 `prod-sports`

```svg
<g>
  <circle class="pa-f-paper pa-o6" cx="120" cy="128" r="62"/>
  <path class="pa-f-primary pa-o4"
        d="M120 104l22 16-8 26h-28l-8-26Z"/>
  <g class="pa-detail">
    <path class="pa-f-none pa-od" d="M120 104V70M142 120l30-12M134 146l20 24M106 146l-20 24M98 120l-30-12"/>
  </g>
</g>
```

Disc r 62, centre (120, 128), base y = 190. Centre pentagon is
structure weight so the ball reads at 64px; seam spokes are detail.
Pentagon fill is primary, never black-and-white panel realism: flat
two-tone is the family voice. No swoosh-like curve, no brand panel
shapes.

### 7.10 `prod-baby`

```svg
<g>
  <path class="pa-f-soft pa-o6"
        d="M92 108h56v76a16 16 0 0 1-16 16h-24a16 16 0 0 1-16-16Z"/>
  <path class="pa-f-muted pa-o6" d="M88 108h64v-14H88Z"/>
  <path class="pa-f-paper pa-o6"
        d="M104 94c0-16 6-24 16-32 10 8 16 16 16 32Z"/>
  <g class="pa-detail">
    <path class="pa-f-none pa-od" d="M132 128h10M132 144h10M132 160h10M132 176h10"/>
  </g>
</g>
```

Feeding bottle: teat dome (apex y = 62), collar ring, soft body,
base y = 200. Measure ticks are detail, right-aligned inside the
body, no numerals (rule 0.6). No face on the bottle, no animal
print, no pink/blue gender coding — the fill is primary-soft for
every baby product.

## 8. Construction recipes — remaining scenes and views

A recipe is a contract: silhouette class, hero geometry box, parts
in paint order, fills, structure lines, detail list, and the tells
that are banned. Appliers draw within the box; coordinates they
choose must satisfy sections 3–5 and pass section 11. If a recipe
cannot be drawn inside its box without breaking a rule, the applier
stops and flags it — silently widening the box is a design change.

Shared recipe grammar:

- Hero box is given as x range / y range for centre-lines; painted
  extent adds 3 (half the silhouette stroke) each side.
- Corner radii: outer containers r 10–14, nested parts r 6–8, small
  elements fully round. Concentric rule from icon spec 2.1 scaled:
  inner radius = outer radius − inset, minimum 4.
- Every recipe lists its detail group contents; detail is drawn
  last, muted, 2.5 weight, at most 8 elements.

### 8.1 The 10 remaining category scenes

**`prod-appliances`** (tall-box-door, `pa-t1`). Hero: refrigerator
front, box x 84..156, y 48..200, `pa-f-paper`, silhouette stroke,
r 10. Structure: horizontal door split at y = 116 (freezer line),
two vertical handle strokes at x = 146, y 84..104 and y 128..156,
structure weight, round caps. Supporting: none. Detail: vent slots
(3 horizontal detail lines, bottom left), a small status dot r 4
top right. Banned: brand badge, water dispenser recess, magnets,
food visible through a glass door.

**`prod-books`** (stacked-slabs, `pa-t3`). Hero: three stacked books
seen front-on as horizontal slabs, widest x 68..172, total
y 104..200. Bottom slab `pa-f-saved` height 34, middle `pa-f-soft`
height 30 offset x +8, top `pa-f-primary` height 30 offset x −6;
each silhouette stroke, r 6, painted bottom-first. Structure: spine
line 14 units from the left edge of each slab. Detail: two blank
title rules on the top book's spine area, page-edge lines on the
middle slab's right end. Banned: title text, author names, a
standing book beside the stack (second silhouette), glasses on top.

**`prod-toys`** (bear-head-ears, `pa-t4`). Hero: round head circle
cx 120, cy 128, r 54, `pa-f-muted`, silhouette stroke; two ear
circles r 20 at (82, 84) and (158, 84) painted before the head,
same fill, inner-ear circles r 10 `pa-f-inset` structure stroke.
Structure: muzzle ellipse cx 120, cy 152, rx 24, ry 16, `pa-f-paper`
structure stroke; nose filled dot r 5 at (120, 144). Detail: two
eye dots r 4 at (100, 120) and (140, 120) — eyes are detail so the
thumbnail reads "plush toy", not a face staring from a card grid;
mouth curve under the nose. Banned: full body, clothing, bow,
recognisable character features, stitched X eyes.

**`prod-jewellery`** (ring-and-gem, `pa-t3`). Hero: ring band circle
cx 120, cy 146, r 46, stroke-only (`pa-f-none`, silhouette weight
doubled by a second concentric circle r 34 structure weight — the
one sanctioned doubled line, because a band *is* two edges).
Supporting: gem above the band, a pointed-top diamond polygon
centred x 120, y 52..96, `pa-f-soft`, silhouette stroke, one
structure facet line from apex to base corners. Detail: two facet
lines inside the gem, two short sparkle ticks beside the gem
(detail only, never at thumbnail). Banned: marigold/gold fill (rule
0.7 — the band is ink on paper, the gem is pale teal), chain,
earrings pair, brand-style setting prongs beyond two ticks.

**`prod-footwear`** (shoe-profile, `pa-t4`). Hero: single shoe in
profile facing left (toe at x 60, heel at x 180), y 108..196,
`pa-f-primary`, silhouette stroke: toe curve low, tongue rise at
x 128..148 up to y 108, heel counter vertical at x 180. Structure:
sole line at y = 180 full width, toe-cap curve. Supporting: none —
one shoe, never a pair (a pair is two silhouettes and halves the
size). Detail: three lace bars across the tongue, sole tread ticks.
Banned: swoosh-like side mark, brand stripes, high-top collar
reading as a boot, second shoe behind.

**`prod-bags`** (tote-and-handles, `pa-t6`). Hero: tote body
trapezoid x 76..164 at rim y = 104 widening to x 70..170 at base
y = 200, `pa-f-success`, silhouette stroke, r 8 base corners.
Structure: two handle arcs from rim points (96, 104) and (144, 104)
rising to y = 62, structure weight, counters (handle voids) at
least 14 diameter. Detail: front pocket rectangle centre, stitching
dots along the rim. Banned: contents mounding above the rim (that
is grocery), shoulder strap diagonal, logo panel, zipper teeth.

**`prod-health`** (cross-bottle, `pa-t1`). Hero: medicine bottle
x 92..148, y 96..200, `pa-f-paper`, silhouette stroke, r 10;
cap slab x 100..140, y 72..96, `pa-f-muted`. Structure: label panel
rect x 104..136, y 124..172, `pa-f-soft`, structure stroke; cross
inside it: vertical bar x 116..124, y 132..164 and horizontal bar
x 108..132, y 142..154, `pa-f-success`, no stroke — the cross is
shape, not colour, and survives greyscale. Detail: two blank rules
under the label, cap grip ticks. Banned: red cross (danger token
and a protected emblem), pill shapes spilling out, syringe, heart
with pulse line (that is a different promise).

**`prod-automotive`** (wheel-and-hub, `pa-t5`). Hero: tyre circle
cx 120, cy 128, r 62, `pa-f-muted`, silhouette stroke; inner rim
circle r 40, `pa-f-paper`, structure stroke. Structure: five hub
spokes from centre disc r 12 (`pa-f-primary`, structure stroke) to
the rim at 72-degree intervals, structure weight. Detail: tread
ticks around the tyre edge (8 short radial detail lines), lug dots
r 4 between spokes. Banned: a whole car (unnameable at 64px and a
model tell), steering wheel (reads as a toy), speed lines.

**`prod-pet`** (paw-print, `pa-t2`). Hero: main pad ellipse cx 120,
cy 156, rx 36, ry 28, `pa-f-saved`, silhouette stroke. Supporting:
four toe ellipses rx 13, ry 17 at (72, 104), (104, 88), (136, 88),
(168, 104), same fill, silhouette stroke, painted before the pad.
Structure: none — the paw is pure silhouette. Detail: none allowed;
this scene is the family's proof that detail is optional. Banned:
animal face, collar, bone shape (dog-only; the paw covers cat and
dog), claw marks.

**`prod-garden`** (pot-and-sprout, `pa-t2`). Hero: plant pot
trapezoid rim x 84..156 at y = 140, base x 94..146 at y = 200,
`pa-f-muted`, silhouette stroke; rim band rect x 80..160,
y 128..140, `pa-f-inset`, structure stroke. Supporting: sprout —
stem structure stroke from (120, 128) to (120, 84), two leaves
`pa-f-success` silhouette stroke, left leaf sweeping to (84, 76),
right leaf to (156, 76), each a pointed-oval path. Detail: leaf
veins, two soil dots in the rim band. Banned: flowers (marigold
temptation and a different category), watering can beside the pot,
fence, sun with rays.

### 8.2 The 4 gallery views (compositions, not drawings)

Views exist so a gallery built on illustration (demo data, or a
seller with one photo and three illustration slots) still offers
front / detail / packaging / scale without inventing new art. A
view wraps the category scene; the stage, tint, and disclosure are
unchanged. Views never apply to `prod-generic` or `prod-no-photo`:
a detail view of nothing is a lie.

- **`prod-view-front`** — the scene exactly as delivered. This is
  the default and the only view a card or cart line ever shows.
- **`prod-view-detail`** — the subject group scaled 1.7 about the
  scene's focal point (manifest field `focal`, default (120, 128);
  phone focal (120, 120), beauty (98, 140), sports (120, 128)),
  detail layer forced visible regardless of rendered size, stage
  unchanged and *not* scaled. Transform:
  `translate(120 128) scale(1.7) translate(-120 -128)` adjusted to
  the focal point. The subject may bleed past the inner arch and
  past the tint field edge; the SVG viewport clips at 240. Bleed is
  the point: it reads as a crop. Silhouette stroke scales with the
  group (6 becomes 10.2 painted) — accepted for this view only,
  because a real detail photo also shows thicker edges; the
  validator exempts the view transform from the stroke-weight grep
  by checking the untransformed body.
- **`prod-view-packaging`** — the generic parcel (7.1) drawn behind
  and offset: parcel group translated (−28, +18) scaled 0.92,
  subject group translated (+24, −6) scaled 0.88, both over the
  scene's tint stage. The product stands beside its box; neither is
  inside the other. No tape cross on the subject, no label on the
  box. If the scene is `prod-generic` itself, packaging view is
  invalid and falls back to front.
- **`prod-view-scale`** — the scene at front composition plus a
  scale ruler: vertical structure-weight line at x = 196 from
  y = 64 to y = 200, ticks at every 24 units extending 10 left,
  detail-weight tick labels never (no digits, rule 0.6). The ruler
  is drawn in the detail layer's group but forced visible in this
  view. It implies relative size only; host copy must not claim
  centimetres from it, and the disclosure for this view reads
  "Illustration — not to scale" (10.3). A hand for scale is banned:
  hands are people, and people are never product art.

Gallery ordering when mixed with photos: real photos first in host
order, illustration views after, never interleaved to pad a thin
gallery into looking rich. A gallery of 1 photo + 3 views must
disclose on each view thumbnail, not once on the stage.

## 9. `bz-product-art` component interface

One asset component owns the catalogue. Card, gallery, cart line,
wishlist item, and skeleton embed it; none of them embed scene
markup. Single-file rule still holds: the component is one
self-contained `.js` file, zero dependencies, no build, theming via
`--bz-*` only.

### 9.1 Attributes

| Attribute | Values | Default | Meaning |
|-----------|--------|---------|---------|
| `art` | one of the 20 product keys (2 utility + 18 category) | absent | Illustration key. Unknown value renders `prod-generic`; absent renders `prod-no-photo`. |
| `view` | `front` \| `detail` \| `packaging` \| `scale` | `front` | Gallery composition (8.2). Ignored for utility keys. Unknown value renders `front`. |
| `label` | host string | absent | Product name, used only for the informative alt pattern (10.2). Never rendered as visible text by the component. |
| `decorative` | boolean attribute | absent | Forces the decorative pattern (10.2) even in a gallery. Set by card/cart where the name sits adjacent. |
| `disclosure` | `visible` \| `host` \| `none` | `visible` | Who renders the illustration disclosure (10.3). `host` = host renders its own chip and the component renders none; `none` is legal only for `prod-no-photo` and for decorative cart lines whose list already disclosed (10.3). |

No other attributes. In particular: no `src`, no `srcset`, no
`width`/`height` (the box is the host's 1:1 media slot, section
10.1), no colour or tint override, no `icon` attribute. Properties
mirror attributes (`el.art`, `el.view`, `el.label`,
`el.decorative`, `el.disclosure`) with the usual reflect-to-attribute
behaviour; setting a property re-renders in place.

### 9.2 Events, slots, methods

- Events: none. Art is not interactive, never focusable, never a
  button or link. If the media slot is a link (card), the link is
  the host's and wraps the component.
- Slots: none. A host that wants custom media uses the media slot
  of the consuming component (precedence rule 0.9), not a slot
  inside the art.
- Methods: none public. Internal render is synchronous; there is no
  loading state, no error state, no async anything. Art that can
  fail to load is a photo, and photos are the host's path.

### 9.3 Rendering contract

- Shadow DOM contains exactly: one `<svg viewBox="0 0 240 240">`
  (stage + subject, 1.2) and, when disclosure is `visible` and the
  key is not `prod-no-photo`, one disclosure chip (10.3). Nothing
  else: no wrapper divs with backgrounds, no caption, no badge.
- The host element is `display: block; aspect-ratio: 1; width: 100%`
  of its media slot; the SVG fills it. The component never sets its
  own pixel size. Minimum sane render is 48px (cart line); below
  that the host should not show media at all.
- Re-render on attribute change patches the SVG inner markup and
  the chip text in place; it never replaces the host element, so
  focus and layout in a surrounding link survive a key change
  (variant switch changing category art is the known case).
- RTL: art never mirrors. Products are physical; `dir="rtl"` changes
  disclosure chip placement (inline-end) and nothing in the drawing.
  The scale-view ruler stays at x = 196 in both directions (it is a
  measuring edge, not a reading-direction cue).

### 9.4 Component CSS (exact, appliers copy)

```css
:host { display: block; aspect-ratio: 1 / 1; container-type: inline-size; }
svg { display: block; width: 100%; height: 100%; }
.pa-t0 { fill: var(--bz-surface-muted); }
.pa-t1 { fill: var(--bz-cat-1); } .pa-t2 { fill: var(--bz-cat-2); }
.pa-t3 { fill: var(--bz-cat-3); } .pa-t4 { fill: var(--bz-cat-4); }
.pa-t5 { fill: var(--bz-cat-5); } .pa-t6 { fill: var(--bz-cat-6); }
.pa-arch { fill: none; stroke: var(--bz-border-strong); stroke-width: 4; }
.pa-ground { fill: var(--bz-surface-inset); }
.pa-f-paper { fill: var(--bz-surface); }
.pa-f-soft { fill: var(--bz-primary-soft); }
.pa-f-primary { fill: var(--bz-primary); }
.pa-f-success { fill: var(--bz-success); }
.pa-f-saved { fill: var(--bz-saved); }
.pa-f-muted { fill: var(--bz-surface-muted); }
.pa-f-inset { fill: var(--bz-surface-inset); }
.pa-f-none { fill: none; }
.pa-o6, .pa-o4, .pa-od {
  stroke-linecap: round; stroke-linejoin: round;
}
.pa-o6 { stroke: var(--bz-text); stroke-width: 6; }
.pa-o4 { stroke: var(--bz-text); stroke-width: 4; }
.pa-od { stroke: var(--bz-text-muted); stroke-width: 2.5; }
.pa-dot { fill: var(--bz-text); stroke: none; }
@container (max-width: 159px) {
  .pa-detail { display: none; }
}
.pa-detail-forced .pa-detail { display: inline; }
```

The container query is the detail-layer switch (4.2): under 160px
rendered width, detail hides. `view="detail"` and `view="scale"`
add `pa-detail-forced` to the SVG. Where container queries are
unavailable, the fallback is detail always visible — acceptable
degradation, never a JS resize observer (art does not run layout
code).

Disclosure chip CSS belongs to the chip spec; the component
positions it absolute at the inline-end bottom corner of the media
box with the standard media-chip offset, above the SVG, never
overlapping the arch apex.

## 10. Media precedence, alt text, disclosure

### 10.1 Precedence (consuming components)

Every media surface (product card, image gallery, cart line,
wishlist item) resolves media in this exact order:

1. **Slot:** host-supplied media in the component's media slot
   (their own `<img>`, video, 3D viewer). Rendered as-is; the
   component adds no disclosure and no art.
2. **Photo attributes:** host photo URL attributes (`image`,
   `image-alt`, gallery `images` list). Rendered as `<img>` with
   host alt text; no disclosure (it is a photo; claiming otherwise
   is also dishonest).
3. **Illustration key:** `art="prod-..."` with no photo. Renders
   `<bz-product-art>` with disclosure per 10.3.
4. **No-photo:** nothing supplied. Renders `prod-no-photo`, no
   disclosure chip, optional host caption text outside the art.

A broken photo URL (error event) falls through to step 3 if a key
exists, else step 4 — never a broken-image glyph, never the
browser's alt-text box. All four outcomes occupy the same 1:1 box;
skeleton media is the same box with surface-inset blocks, so layout
never shifts between states.

### 10.2 Alt rules

- **Decorative beside a name:** where the product name is adjacent
  visible text (card title, cart line name, wishlist row), art is
  decorative: `aria-hidden="true" focusable="false"` on the SVG, no
  `role`, no `<title>`, no alt text. The name already says what it
  is; announcing "illustration of phone" beside "Phone" is noise.
  Consuming components set `decorative` in these slots; it is the
  default whenever `label` is absent.
- **Informative in gallery:** where art is the main stage content
  and no adjacent name describes the view, art is informative:
  `role="img"` on the SVG with an accessible name of the form
  "Illustration of {label}" (front), "Illustration of {label},
  detail view" / "packaging view" / "scale view, not to scale".
  The word "Illustration" is mandatory in the name — a screen
  reader user gets the same honesty a sighted user gets from the
  chip. If `label` is absent in a gallery, the name is
  "Product illustration" and the host has a data bug to fix.
- `prod-no-photo` is always decorative (it conveys absence, which
  the surrounding UI states in text) unless it is the sole gallery
  content, where its name is "No photo available".
- The disclosure chip is real text and is *not* `aria-hidden`; in
  the decorative pattern it is the only thing a screen reader hears
  from the media box, which is correct: "Illustration" beside a
  product name is information, not noise. In the informative
  pattern the chip is `aria-hidden="true"` because the accessible
  name already carries the disclosure; hearing it twice is noise.

### 10.3 Visible disclosure

- Wherever a category or generic scene stands in for a photo, a
  visible chip reading **"Illustration"** sits on the media box
  (bottom inline-end corner, media-chip style). Scale view reads
  **"Illustration — not to scale"**. The chip is never icon-only,
  never a watermark across the art, never only on hover, never only
  in a tooltip.
- `disclosure="host"` transfers rendering to the host (e.g. a card
  that already has a chip row); the host chip must carry the same
  words. `disclosure="none"` is legal only for `prod-no-photo` and
  for cart/wishlist lines in a list whose header or first line
  already disclosed illustration use — a shopper who saw the card
  disclosure does not need it repeated on every 64px line, but a
  cart reached without the card (shared link, reorder) must
  disclose at list level. Appliers document which case they are in;
  silent `none` is a validator failure (11.2).
- Demo/showcase data always discloses, on every card, no exceptions:
  the showcase is where shoppers and developers learn what the
  library does, and undisclosed demo art teaches the wrong lesson.
- Production hosts using real photos never see the chip; hosts using
  category art as a deliberate catalogue style (a shop that
  illustrates everything) still disclose — style is not a waiver.

## 11. Byte caps and validator bans

### 11.1 Byte caps (uncompressed, normalised markup)

| Item | Cap |
|------|-----|
| One scene body (subject group, stage excluded) | 900 bytes |
| Stage markup (hashed once) | 320 bytes |
| Whole catalogue (20 bodies + stage + view compositions) | 16 KB |
| `bz-product-art` component file, total | 24 KB |

Caps are measured on normalised markup (6) for bodies and on the
shipped file for the component. The delivered bodies in section 7
are all inside the 900-byte cap with headroom for the recipe scenes;
a recipe scene that cannot fit is over-drawn, not under-capped —
simplify the drawing. No minification tricks to meet the cap:
attribute order and whitespace normalisation are the only
compression, so the manifest hash stays reviewable.

### 11.2 Validator bans (CI, hard failures)

The validator scans scene bodies, the component file, and consuming
components' media code. Each ban is a grep or AST check; none is a
style suggestion.

1. Emoji codepoints anywhere in art, component, or showcase media.
2. `data:` URIs in any media path (rule 0.2), including CSS.
3. `<text`, `<tspan`, `<textPath`, `<foreignObject` in scene bodies.
4. `<linearGradient`, `<radialGradient`, `<filter`, `<pattern`,
   `<mask`, `<clipPath` in scene bodies (the view clip is the SVG
   viewport, not a clipPath).
5. `fill=` or `stroke=` colour attributes in scene bodies (classes
   only, section 5); any hex colour in the component outside token
   fallbacks the colour spec sanctions.
6. `--bz-accent`, `--bz-star-stroke`, `--bz-warning`, `--bz-sale`,
   `--bz-danger` referenced in the component (rule 0.7).
7. `stroke-width` values other than 6 / 4 / 2.5 in scene bodies or
   component CSS (view transform exempt per 8.2).
8. `stroke-dasharray` outside `prod-no-photo` frame and dotted
   stitching pattern `1 7` in a detail group.
9. `<image`, `<use`, `<symbol`, external references (`href=` to
   anything) in scene bodies. No sprites, no shared defs: the
   catalogue is inline in one component and hash-checked.
10. `opacity` attributes or CSS opacity inside artwork (flat fills,
    rule 0.5); `transform` in scene bodies outside the view
    compositions.
11. Keys outside the closed vocabulary (section 2) in component,
    showcase, or docs examples; `art=` values that are not
    `prod-` keys.
12. `disclosure="none"` in showcase/demo code, or in a consuming
    component without the documented list-level disclosure (10.3).
13. Scene markup embedded anywhere except `bz-product-art` and the
    manifest (drift check, section 6): a card that inlines a phone
    drawing to save a component import fails CI.
14. Zero-radius circles, zero-length paths, and other placeholder
    geometry in shipped bodies.
15. `<title>` or `role` inside scene bodies (accessible naming is
    the component's job, 10.2, set on the `<svg>` root only).

### 11.3 Acceptance tests (contact sheet)

- **Greyscale silhouette:** all 18 category scenes + generic,
  rendered black-on-white at 96px with stage tint removed and detail
  hidden, shuffled: a reviewer names each category without
  hesitation and confuses none with another. `prod-no-photo` is
  included and must read as absence, not as a nineteenth product.
- **Thumbnail:** every scene at 64px and 96px, light and dark:
  silhouette + structure only, no detail visible, no stroke thinner
  than 1px painted, arch apex void empty.
- **Full size:** every scene at 320px: detail layer visible, gap
  rule holds, no element touches the inner arch except under 3.3,
  disclosure chip clear of the subject.
- **Views:** detail view bleed clips cleanly at the viewport;
  packaging view subject and box do not overlap; scale ruler ticks
  do not touch the subject (if a wide scene collides, the ruler
  moves to x = 204 and the manifest records it per scene).
- **CVD simulation:** deuteranopia / protanopia / tritanopia sheets
  join the Phase 1 screenshot passes. A scene that only works in
  colour fails, same as icons.

## 12. Applier checklist

1. Build `bz-product-art` first, with stage (1.2), CSS (9.4), and
   the 10 delivered bodies (section 7) copied byte-exact.
2. Draw the 10 recipe scenes (8.1) inside their boxes; add manifest
   entries with tint, silhouette class, focal point, hash, bytes.
3. Implement the 4 view compositions (8.2) as transforms over scene
   bodies, never as redraws.
4. Wire card/gallery/cart/wishlist media to the precedence chain
   (10.1) with decorative/informative alt per surface (10.2) and
   disclosure per 10.3; delete any demo photo URLs and data URIs
   the showcase currently uses for product media.
5. Validator bans (11.2) green; byte caps (11.1) measured and
   recorded in the manifest; drift check green.
6. Contact sheets (11.3) rendered and reviewed: greyscale naming,
   64/96px thumbnails, 320px detail, dark mode, CVD simulation.
   Design verdict on the sheets is the owner's, not the applier's.
