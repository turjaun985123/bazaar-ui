# BazaarUI — Status, Trust and Commerce-Signal Icons

Seat 15, Phase 2 design. Design spec only; appliers implement from this
file. Companion to `icon-geometry-logo.md` (seat 12), which owns the
geometry language; this file owns 25 keys in that language and restates
nothing it can reference.

Grounding: Phase 1 `docs/redesign/research-integration.md` — colour-vision
law (shape first, word second, lightness third, hue last; success check
in filled disc, warning triangle with bang, danger cross in disc or
octagon, info `i` in outlined circle; two cues minimum for money, stock,
error and selection), trust law (a claim renders only with guarantor,
scope, limit and remedy; one trust badge per entity; banned unqualified
claims; no demo trust defaults), flash-sale urgency ethics (urgency only
as a factual claim with source, consequence and audit trail; absolute end
shown; ended and sold-out persist and never restart), review credibility
(verification tiers replace boolean verified; delivered tier chip reads
"Verified delivery"), and taka/percent law (floored percent, sign and
label with any savings amount).

## 0. Law inherited, not repeated

Every key below: `viewBox="0 0 24 24"`, stroke exactly `1.8`,
`stroke-linecap="round"`, `stroke-linejoin="round"`, `fill="none"` on the
root, `currentColor` only, decorative (`aria-hidden="true"
focusable="false"`), embedded via the seat-12 section 7 helper, hash-
checked against the canonical manifest. Zero emoji, zero icon fonts, zero
external libraries, zero image icons. Inner SVG body is given per key;
the wrapper is generated, never authored per icon.

Decisions this slice makes inside that law:

1. **Semantic silhouettes are four different shapes, not four colours.**
   Success is a disc, warning is a triangle, danger is an **octagon**
   (chosen over the also-permitted disc so danger can never be confused
   with success or info in greyscale at 14px), info is an outlined disc
   whose interior is a vertical `i`, never a check. No semantic state is
   a recoloured copy of another. Each is always paired with its word
   ("Delivered", "Low stock", "Payment failed", "How COD works") — shape
   first, word second, hue last.
2. **Filled variants exist only where the seat-12 allowlist permits.**
   In this slice that is exactly three keys: `check-disc`,
   `warning-triangle`, `star`. Every other key is outline at all times;
   its active or selected state uses pill, weight, underline or label.
   Adding a `-fill` variant (notably for `error-cross`, `flash` or
   `shield-check`, the three appliers will ask for) is a design decision
   recorded in the manifest, never an applier choice. `flash` in
   particular stays outline: marigold is rationed, stars first, and a
   solid bolt beside a countdown is urgency theatre.
3. **Trust glyphs carry no claim by themselves.** `shield`,
   `shield-check`, `lock`, `truck`, `return-arrow`, `award` and
   `verified-seal` may render only inside a claim that names guarantor,
   scope, limit and remedy with a policy href, per Phase 1. A shield
   beside the words "secure payments" is a banned unqualified claim and
   must not render; a shield beside "COD available in Dhaka, pay the
   courier after inspection, refund of any advance within 3 days" is a
   claim the glyph may accompany. No demo trust defaults: absent host
   data renders nothing, not a placeholder shield.
4. **Commerce-signal glyphs carry no invented urgency or saving.**
   `flash` renders only with a real fixed deadline and the absolute end
   date/time in text; it never appears on an ended or sold-out state,
   which persist and never restart. `percent` and `tag` render only with
   a floored percent or a taka amount with sign and label ("Save ৳120",
   "-15%"), never as decoration on an unchanged price. `ticket` renders
   only for a collectable or applied voucher with its terms reachable.
5. **One badge per entity, one seal per surface.** `verified-seal` is
   the verification-tier mark (delivered tier only; ordered tier gets no
   chip and is excluded from product rating). `award` is for a named
   honour with a source and date. The two never appear on the same card:
   scalloped seal and ribboned rosette are distinct silhouettes, but two
   seals on one entity is badge soup and fails review regardless.

## 1. Manifest table

`detail: dot` means a filled `r 1.3–1.5` circle inside an outline icon
(seat-12 section 5.2), the only filled element permitted outside a
`-fill` variant. `min` is the smallest size from the seat-12 scale at
which the key may render; keys marked 16 or 18 still pass the 14px
squint test for silhouette class, but their interior detail is not
load-bearing below `min`, so the word must carry the meaning there.

| Key | Keyline | RTL | `-fill` | Detail | Elements | Min |
|---|---|---|---|---|---|---|
| `check-disc` | circle r8.4 | keep | yes | — | 2 | 14 |
| `warning-triangle` | triangle, apex overshoot | keep | yes | dot | 3 | 14 |
| `error-cross` | octagon, flat top | keep | no | — | 3 | 14 |
| `info-circle` | circle r8.4 | keep | no | dot | 3 | 14 |
| `clock` | circle r8.4 | keep | no | — | 2 | 14 |
| `calendar` | square, hangers | keep | no | dot | 4 | 16 |
| `shield` | fitted, area of circle | keep | no | — | 1 | 16 |
| `shield-check` | fitted, area of circle | keep | no | — | 2 | 16 |
| `star` | computed polygon | keep | yes | — | 1 | 14 |
| `thumb-up` | landscape mass | keep | no | — | 2 | 18 |
| `thumb-down` | landscape mass | keep | no | — | 2 | 18 |
| `flag` | portrait pole + banner | flip | no | — | 2 | 16 |
| `lock` | square body + shackle | keep | no | dot | 3 | 16 |
| `unlock` | square body + open shackle | keep | no | dot | 3 | 16 |
| `truck` | landscape | flip | no | dot | 4 | 18 |
| `box` | hexagon (isometric cube) | keep | no | — | 3 | 16 |
| `package-check` | square + trapezoid lid | keep | no | — | 3 | 18 |
| `return-arrow` | U-turn, open left | flip | no | — | 2 | 16 |
| `percent` | diagonal + two counters | keep | no | — | 3 | 14 |
| `tag` | diagonal portrait | flip | no | dot | 2 | 16 |
| `ticket` | landscape, side notches | keep | no | — | 2 | 16 |
| `flash` | fitted bolt polygon | keep | no | — | 1 | 14 |
| `gift` | square + lid + bow | keep | no | — | 4 | 18 |
| `award` | circle + ribbons | keep | no | dot | 4 | 18 |
| `verified-seal` | 8-point scallop | keep | no | — | 2 | 16 |

RTL rationale, per seat-12 section 6.3: `flag`, `truck`, `return-arrow`
and `tag` point or travel reading-forward and flip. Everything else
keeps: `clock` (clockwise is physical), `percent` (a math symbol never
mirrors), `thumb-up`/`thumb-down` (handedness is a fixed pictogram, as
with `phone`), `unlock` (the shackle gap stays on the same side so lock
and unlock remain comparable in both directions), `ticket` (the stub is
a physical perforation), and all symmetric or semantic glyphs.

## 2. Semantic status family

The four keys in this section are a closed set. A surface that shows two
of them shows two different silhouettes; a surface that shows one shows
it with its word. Tint surfaces never carry the state meaning.

### 2.1 `check-disc` — success

```svg
<circle cx="12" cy="12" r="8.4"/><path d="M8.2 12.4l2.6 2.6 5-5.4"/>
```

`check-disc-fill` (allowlisted; the Phase 1 success form — check knocked
out of a solid disc, knockout band 2.2 wide so it survives 14px):

```svg
<path fill="currentColor" fill-rule="evenodd" d="M12 3.6a8.4 8.4 0 1 0 0 16.8 8.4 8.4 0 0 0 0-16.8ZM8 11.3l2.8 2.8 5.2-5.6 1.6 1.5-6.8 7.3-4.4-4.4Z"/>
```

Keyline: circle. RTL: keep. Filled: yes, above; outline form is for
neutral completion (progress step done, filter applied), filled form is
the success state proper. 14px: solid disc with a light check notch —
the only filled disc in the set, unmistakable in greyscale; outline form
reads as ring plus tick and must not share a surface with `info-circle`
without words, since both are rings distinguished only inside.

### 2.2 `warning-triangle` — warning

```svg
<path d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3Z"/><path d="M12 9.8v3.4"/><circle cx="12" cy="17.2" r="1.3" fill="currentColor" stroke="none"/>
```

`warning-triangle-fill` (allowlisted; bang knocked out evenodd):

```svg
<path fill="currentColor" fill-rule="evenodd" d="M12 3.8l8.2 13.9a2 2 0 0 1-1.7 3H5.5a2 2 0 0 1-1.7-3ZM10.9 9.8h2.2v3.4h-2.2ZM12 15.9a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Z"/>
```

Keyline: triangle, apex overshoots to y 3.8, base centre-line y 20.7.
RTL: keep. Filled: yes, above; filled form for inline warning chips,
outline form beside a heading word. 14px: the only triangle in the set;
apex-up silhouette survives even when the bang merges, and the bang dot
is the standard r1.3 detail dot. The bang stem-to-dot painted gap is
1.9 units, inside the seat-12 gap rule.

### 2.3 `error-cross` — danger

```svg
<path d="M8.6 3.6h6.8l5 5v6.8l-5 5H8.6l-5-5V8.6Z"/><path d="M9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>
```

Keyline: octagon fitted to the circle's area, flat top and bottom,
vertices on the live area. RTL: keep. Filled: **no** — not on the
allowlist; danger is carried by octagon shape plus cross plus word plus
lightness rank, which is four cues without fill. If a future design
round wants a solid danger disc, it extends the allowlist in the
manifest and re-decides the disc-versus-octagon question then; appliers
must not improvise it. 14px: flat-topped octagon is the only
eight-sided silhouette in the library and the cross is two full
diagonals; confusable with nothing, including `check-disc-fill`.

### 2.4 `info-circle` — information

```svg
<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="7.6" r="1.5" fill="currentColor" stroke="none"/><path d="M12 11.6v5"/>
```

Keyline: circle. RTL: keep. Filled: no — Phase 1 fixes info as `i` in an
**outlined** circle; a filled info disc would collide with
`check-disc-fill`. 14px: ring with a centred vertical stem and a dot
above it; the dot is r1.5 because it is the sole detail (seat-12 section
2.3) and sits high so dot-to-stem and stem-to-ring painted gaps both
clear 1.8 units. Never a question mark, never a bare `i` without the
ring: the ring is what separates info from body text at small sizes.

## 3. Time

### 3.1 `clock`

```svg
<circle cx="12" cy="12" r="8.4"/><path d="M12 7.4V12l3.4 2"/>
```

Keyline: circle. RTL: keep, always — hands run clockwise in every
locale. Filled: no. 14px: ring with an L-shaped hand pair pointing up
and lower-right; distinct from `info-circle` (centred vertical stem, no
horizontal arm) and from `check-disc` outline (tick, not hands) by
interior, so clock and info sharing a surface still each need their word
or a time value beside them — which honest UI has anyway ("Ends 11:59
PM", "Delivery in 2–3 days"). Clock alone never implies a deadline;
flash-sale surfaces pair it with the absolute end in text.

### 3.2 `calendar`

```svg
<rect x="4" y="5.4" width="16" height="15" rx="3"/><path d="M8 3.8v3.6M16 3.8v3.6M4 10.4h16"/><circle cx="12" cy="15.4" r="1.5" fill="currentColor" stroke="none"/>
```

Keyline: square body (x 4..20) with hangers overshooting the top edge
into the trim zone. RTL: keep. Filled: no. 14px: squared body with two
hanger ticks on top is the silhouette; header line and centre date dot
are interior and may merge at 14, hence min 16 where the date dot is
load-bearing. One dot only — a grid of date dots is detail that blobs,
and a specific date belongs in text beside the glyph, never drawn in it.

## 4. Trust family

All five keys in this section are claim accompaniments under section 0
rule 3. None renders from a boolean host flag alone; each renders from a
complete claim record or not at all.

### 4.1 `shield`

```svg
<path d="M12 3.6l6.8 2.4v6c0 4.6-2.9 7.6-6.8 9.2C8.1 19.6 5.2 16.6 5.2 12V6Z"/>
```

Keyline: fitted shield, painted area approximating the circle keyline,
point overshooting to y 21.2 centre-line at the bottom tip. RTL: keep.
Filled: no. 14px: pointed-bottom shield outline, empty inside — the
emptiness is the meaning (protection claimed, nothing yet verified).
Min 16: below that the tip and shoulders merge into a blob class shared
with `pin`; at 16 and above the flat shoulders separate it.

### 4.2 `shield-check`

```svg
<path d="M12 3.6l6.8 2.4v6c0 4.6-2.9 7.6-6.8 9.2C8.1 19.6 5.2 16.6 5.2 12V6Z"/><path d="M9 12.2l2.2 2.2 4-4.4"/>
```

Keyline: same shield path byte-identical to `shield`, check inside.
RTL: keep. Filled: no — a solid shield is a badge, and badges are
`verified-seal`'s job. 14px: silhouette identical to `shield`, differing
only inside, so the two **must not share a surface** without words
distinguishing them ("Buyer protection" versus "Verified seller, trade
licence checked 2026-11"). This is the co-occurrence rule applied to
trust: same silhouette, same surface, no words = failed review.

### 4.3 `lock`

```svg
<rect x="5" y="10.6" width="14" height="9.8" rx="2.6"/><path d="M8.4 10.6V7.8a3.6 3.6 0 0 1 7.2 0v2.8"/><circle cx="12" cy="15.4" r="1.5" fill="currentColor" stroke="none"/>
```

Keyline: square body, shackle arch above. RTL: keep. Filled: no. 14px:
arch over a block is the silhouette; keyhole dot is interior detail.
Lock means a boundary the user can inspect: PIN entry handed off to the
provider (PIN never on the merchant page), address or payment data
withheld until the step that needs it. It never decorates a checkout
button as a generic reassurance.

### 4.4 `unlock`

```svg
<rect x="5" y="10.6" width="14" height="9.8" rx="2.6"/><path d="M8.4 10.6V7.8a3.6 3.6 0 0 1 7.1-.9"/><circle cx="12" cy="15.4" r="1.5" fill="currentColor" stroke="none"/>
```

Keyline: identical body to `lock`; shackle stops short on the right,
leaving a gap of roughly 3.6 units between shackle end and body top —
twice the minimum gap, so the opening reads as deliberate. RTL: keep, so
the gap side never swaps between directions. Filled: no. 14px: same
arch-over-block class as `lock`, distinguished by the broken arch; the
pair therefore always carries words ("Locked until payment" / "Unlocked
for editing") and never encodes state by colour. Unlock is a state a
user caused, never a promise that something is open to everyone.

### 4.5 `award`

```svg
<circle cx="12" cy="10.2" r="6.2"/><path d="M8.6 15.2L7 20.6l3-1.8 2 1.8M15.4 15.2L17 20.6l-3-1.8-2 1.8"/><circle cx="12" cy="10.2" r="1.5" fill="currentColor" stroke="none"/>
```

Keyline: circle raised to cy 10.2 so the ribbons fit the live area;
ribbons are two open V tails below the disc. RTL: keep. Filled: no.
14px: disc with two tails is the silhouette, distinct from every plain
disc in the set; centre dot is interior. Min 18 — ribbon tails merge
below that. Award names a specific honour, its source and its date in
adjacent text ("Top-rated seller, BazaarUI audit, Nov 2026"); a rosette
with no named honour is badge soup and must not render.

### 4.6 `verified-seal`

```svg
<path d="M12 3.4l2.8 1.9 3.3.6.6 3.3 1.9 2.8-1.9 2.8-.6 3.3-3.3.6L12 20.6l-2.8-1.9-3.3-.6-.6-3.3L3.4 12l1.9-2.8.6-3.3 3.3-.6Z"/><path d="M8.8 12.4l2.2 2.2 4.2-4.8"/>
```

Keyline: 8-point scallop, outer radius 8.6, inner radius 7.2, vertices
computed at 22.5-degree steps and rounded to one decimal. RTL: keep.
Filled: no. 14px: toothed edge is the silhouette — the only scalloped
glyph in the library, separable from `check-disc`, `award` and `star`
in greyscale without reading the interior check. Reserved for the
delivered verification tier with its chip text ("Verified delivery");
never a boolean "verified" beside a name with no tier, scope or date,
and never stacked with `award` or `shield-check` on the same entity.

## 5. Rating and feedback

### 5.1 `star` — exemplar, reused byte-identical

```svg
<path d="M12 3.4l2.2 6 6.3.2-5 3.8 1.7 6.1L12 16l-5.2 3.5 1.7-6.1-5-3.8 6.3-.2Z"/>
```

This is the seat-12 section 9.5 exemplar path, copied exactly; this
slice does not redraw it. Keyline: computed polygon, outer radius 8.9
about (12, 12.3), top point overshooting to y 3.4. RTL: keep. Filled:
yes, `star-fill` — identical `d` with `fill="currentColor"` and the 1.8
stroke retained in a darker marigold-adjacent token meeting 3:1, per
Phase 1; marigold is rationed and stars are its first claim. Fractional
rating clips this same path, never a second geometry. 14px: five-point
star silhouette, the densest-row rating glyph; outline star means
unrated or empty slot, filled means value, and the numeric rating with
its count always accompanies the row — stars alone never carry a rating
claim, and an item rating is never drawn as a seller rating.

### 5.2 `thumb-up`

```svg
<path d="M7.4 20.2H4.6a1.4 1.4 0 0 1-1.4-1.4v-6.2a1.4 1.4 0 0 1 1.4-1.4h2.8Z"/><path d="M7.4 12.4l4-7.2c1.8.4 2.6 1.6 2.2 3.4l-.6 2.6h5.2a2 2 0 0 1 2 2.4l-1.2 5a2.4 2.4 0 0 1-2.4 1.8H7.4"/>
```

Keyline: landscape mass, cuff block at the left, fist to the right,
thumb rising to y 5.2. RTL: keep. Filled: no — selected feedback state
is pill plus weight plus label ("Helpful, 128"), never a solid thumb.
14px: raised-thumb silhouette class survives, cuff-versus-fist interior
does not, hence min 18 for any surface where up and down sit side by
side. Always labelled; a thumb count without the word is a number
looking for a meaning.

### 5.3 `thumb-down`

```svg
<path d="M7.4 3.8H4.6a1.4 1.4 0 0 0-1.4 1.4v6.2a1.4 1.4 0 0 0 1.4 1.4h2.8Z"/><path d="M7.4 11.6l4 7.2c1.8-.4 2.6-1.6 2.2-3.4l-.6-2.6h5.2a2 2 0 0 0 2-2.4l-1.2-5A2.4 2.4 0 0 0 16.6 3.8H7.4"/>
```

Keyline: exact vertical mirror of `thumb-up` (every y replaced by
24 − y, arc sweeps inverted), not a redraw — the pair is one geometry
in two orientations, so they weigh identically. RTL: keep. Filled: no,
same rule as `thumb-up`. 14px: lowered-thumb silhouette, mirror of
`thumb-up`; min 18 beside its pair for the same reason. Down-votes are
never hidden, greyed into invisibility or recoloured as danger: same
weight, same size, honest count.

### 5.4 `flag`

```svg
<path d="M5.6 21V3.8"/><path d="M5.6 4.6h11.8l-2.8 3.6 2.8 3.6H5.6"/>
```

Keyline: portrait pole at x 5.6, swallowtail banner to x 17.4. RTL:
flip — the banner flies reading-forward. Filled: no. 14px: vertical
pole with a notched banner at the top; the notch is what separates it
from a plain rectangle on a stick and from `bookmark`. Flag means
report or mark for review and always carries that word ("Report this
listing"); it is never a country, language or delivery-region marker —
those are text.

## 6. Fulfilment

### 6.1 `truck`

```svg
<path d="M3.4 6h10.8v9.8H3.4Z"/><path d="M14.2 9.8h3.2l3.2 3.6v2.4h-6.4"/><circle cx="7.4" cy="18.4" r="1.5" fill="currentColor" stroke="none"/><circle cx="17" cy="18.4" r="1.5" fill="currentColor" stroke="none"/>
```

Keyline: landscape, cargo box left, cab stepping down to the right,
filled-dot wheels (stroked wheels blob at small sizes, as with `cart`).
RTL: flip — the truck travels reading-forward. Filled: no. 14px: long
box plus stepped cab is the silhouette; wheels are detail dots, hence
min 18 where the delivery promise is load-bearing. Truck accompanies a
stated promise with scope and limit ("Delivery 2–3 days inside Dhaka,
৳60; outside Dhaka 3–5 days, ৳120, delivery charge in advance") — never
a bare "fast delivery" claim, which is on the banned list.

### 6.2 `box`

```svg
<path d="M12 3.8l7.6 4.2v8.4L12 20.6l-7.6-4.2V8Z"/><path d="M4.4 8L12 12.2 19.6 8M12 12.2v8.4"/>
```

Keyline: hexagon fitted to the live area, isometric cube with a Y seam.
RTL: keep (the cube is symmetric). Filled: no. 14px: hexagon with a Y
inside — the only hexagonal silhouette in the set, distinct from
`error-cross`'s octagon by vertex count and flat-versus-pointed top.
Box means a parcel or stock unit in the abstract ("3 boxes in stock");
a delivered parcel is `package-check`, and the two differ in silhouette
precisely so stock and delivery states never blur.

### 6.3 `package-check`

```svg
<path d="M4.4 8.2L7 4.6h10l2.6 3.6"/><path d="M4.4 8.2h15.2v11H4.4Z"/><path d="M8.8 14l2.4 2.4 4.2-4.6"/>
```

Keyline: square body with a trapezoid lid above it, front view. RTL:
keep. Filled: no. 14px: lidded rectangle silhouette, distinct from
`box`'s hexagon and from `gift`'s bow-topped lid; the interior check is
detail, hence min 18 and the word beside it ("Delivered 24 Dec, signed
by courier scan"). The check here is a delivery fact with a source, not
a generic success — order-complete states use `check-disc-fill` with
their word instead.

### 6.4 `return-arrow`

```svg
<path d="M19 18.6v-5.2a4.6 4.6 0 0 0-4.6-4.6H6.2"/><path d="M10 5L5.8 8.8 10 12.6"/>
```

Keyline: U-turn opening to the left, arrowhead at the reading-start end.
RTL: flip — "back" reverses with reading direction. Filled: no. 14px:
hooked shaft with a left-pointing head; distinct from `undo` class
glyphs by the long vertical drop on the right, which is the parcel going
back down the chain. Return accompanies the actual terms — window,
condition, who pays the courier, refund timing for any advance — never
the banned unqualified "easy returns".

## 7. Commerce signals

### 7.1 `percent`

```svg
<circle cx="7.4" cy="7.4" r="2.8"/><circle cx="16.6" cy="16.6" r="2.8"/><path d="M16.8 4.6L7.2 19.4"/>
```

Keyline: diagonal, counters of 4.0 units clear diameter, slash extended
for diagonal weight (seat-12 section 3.3). RTL: keep — a math symbol
never mirrors. Filled: no. 14px: two rings on a diagonal slash, the
only diagonal-dominant glyph in this slice. Percent renders only with a
floored percent value and the taka saving with sign and label; a percent
glyph on an unchanged or inflated-then-discounted price is coupon
theatre and fails the dark-pattern ban.

### 7.2 `tag`

```svg
<path d="M4.2 4.2h7.4l8.2 8.2a2.4 2.4 0 0 1 0 3.4l-4 4a2.4 2.4 0 0 1-3.4 0L4.2 11.6Z"/><circle cx="8" cy="8" r="1.4" fill="currentColor" stroke="none"/>
```

Keyline: diagonal portrait, point toward the reading-end bottom corner,
hole as a filled detail dot (a stroked hole this small collapses).
RTL: flip, point reading-forward. Filled: no. 14px: pointed tag
silhouette with a dot near the square corner; distinct from `ticket`'s
notched rectangle and from `pin` by the flat top-left corner. Tag means
a price fact — current price, or a genuine reduction with both amounts
in text — never a decorative "sale" flourish.

### 7.3 `ticket`

```svg
<path d="M3.8 7.2h16.4v3.2a2.6 2.6 0 0 0 0 5.2v3.2H3.8v-3.2a2.6 2.6 0 0 0 0-5.2Z"/><path d="M15.6 7.2v11.6"/>
```

Keyline: landscape with semicircular side notches, perforation line
cutting a stub on the right. RTL: keep — stub side is physical. Filled:
no. 14px: notched long rectangle is the silhouette; the perforation is
interior, hence min 16. Ticket is the voucher glyph: collect-then-apply
wallet entries, applied state shown by pill plus weight plus the word
"Applied", terms and expiry reachable from the same surface. An expired
ticket states so in words and keeps its outline — never a recoloured or
crossed-out glyph alone.

### 7.4 `flash`

```svg
<path d="M13.4 3.4L5.8 13.2h4.8L9.2 20.6l7.8-10h-5Z"/>
```

Keyline: fitted bolt polygon, top point overshooting to y 3.4, tail to
y 20.6, mass balanced about x 12. RTL: keep — a bolt has no reading
direction. Filled: **no**, deliberately: outline only, host text colour
only, no marigold fill. 14px: zigzag bolt silhouette, confusable with
nothing else in the library. Flash-sale law binds this glyph hardest:
it renders only beside a real fixed deadline with the absolute end
date/time in text, in scheduled, live or ending-soon states with their
words; it is removed — not greyed, not crossed — when the sale ends or
sells out, and an extension is a disclosed new campaign, never the same
bolt with a moved deadline.

### 7.5 `gift`

```svg
<rect x="4.6" y="10.8" width="14.8" height="9.2" rx="1.6"/><rect x="3.8" y="7.4" width="16.4" height="3.6" rx="1.2"/><path d="M12 7.4V20"/><path d="M12 7.4c-3.8.2-5.4-1-5.2-2.6.2-1.4 2-2 3.4-1.2 1.2.7 1.8 2 1.8 3.8Zm0 0c3.8.2 5.4-1 5.2-2.6-.2-1.4-2-2-3.4-1.2-1.2.7-1.8 2-1.8 3.8Z"/>
```

Keyline: square body, wider lid, ribbon centre-line, two bow loops
above. RTL: keep. Filled: no. 14px: bow-topped box silhouette, distinct
from `package-check` (trapezoid lid, no bow) and `box` (hexagon); bow
loops are interior at small sizes, hence min 18. Gift means an actual
free item or free-delivery threshold with its condition in text ("Free
delivery over ৳1,000"); it never marks a paid bundle as a present.

## 8. Co-occurrence and acceptance

Surfaces where this slice's keys meet, and the silhouette classes that
must stay separable in greyscale at 18px, shuffled, per seat-12 section
11:

- **Status banner:** `check-disc-fill` (solid disc), `warning-triangle`
  (triangle), `error-cross` (octagon), `info-circle` (ring + stem).
  Four shapes, four words, lightness ranks fixed in both themes.
- **Trust strip (footer, buy box):** at most three claims, drawn from
  `shield-check`, `truck`, `return-arrow`, `lock` — shield point,
  stepped cab, hooked arrow, arch over block. `shield` and
  `shield-check` never together; `award` and `verified-seal` never
  together; one trust badge per entity overall.
- **Price row:** `tag` (pointed diagonal), `percent` (diagonal rings),
  `ticket` (notched rectangle), `flash` (bolt). At most two of the four
  on one card; a card showing all four is badge soup whatever the
  silhouettes do.
- **Review row:** `star`/`star-fill`, `thumb-up`, `thumb-down`, `flag`,
  `verified-seal` — star polygon, two mirrored hands, pole and banner,
  scalloped seal. Thumbs at 18 minimum, counts and words always present.
- **Order timeline:** `box` (hexagon), `truck` (landscape cab),
  `package-check` (lidded square), `check-disc` (disc), `clock` (ring
  and hands), `calendar` (hangered square). Progress is check plus
  words, never green alone; a pending step is outline plus its word,
  never a greyed filled glyph.

Acceptance for appliers, in addition to the seat-12 checklist: render
this slice at 14 and 32, light and dark, greyscale and under
deuteranopia, protanopia and tritanopia simulation; name every key from
silhouette alone; confirm the three `-fill` variants and no others
exist; confirm flip keys (`flag`, `truck`, `return-arrow`, `tag`) mirror
in `dir="rtl"` and keep keys — above all `clock`, `percent` and
`unlock` — do not; grep the component for emoji codepoints and for any
`stroke-width` other than `1.8`. A trust, flash, percent, ticket or gift
glyph rendered without its qualifying text is a defect in the component,
not a styling choice, and fails review on that ground alone.
