# BazaarUI — Promo and Hero Illustration System

Seat 24, Phase 2 design. Design spec only; appliers implement from this
file. Grounding: Phase 1 `docs/redesign/research-integration.md`
(promo-banner variants hero/slim/inline/split/coupon/neutral;
structured gated claims; campaign-slot arbitration, one hero plus one
slim plus one countdown per page; flash-sale urgency ethics; voucher
collect-then-apply; custom SVG product imagery with arch stage, flat
fills, no gradients, no text in artwork, no brand marks, byte caps,
illustration disclosure), `icon-geometry-logo.md` (arch identity,
stroke language, greyscale silhouette law, manifest hash drift check,
RTL registry), `colour-light.md` / `colour-dark-cvd.md` (river teal
primary, rice-paper neutrals, marigold rationed to stars, sale
brick-wine under 5 percent of viewport), and `motion.md` (campaign
banners never animate in; dismissal motion is host-owned).

## 0. Non-negotiable law

1. Zero emoji. Zero external art: no image files, no data URIs, no
   icon fonts, no stock, no AI-generated raster. Every scene is
   hand-built inline SVG from the exact bodies in this file.
2. No text in artwork. No letters, digits, percent signs, taka glyph,
   dates, codes, or fake text bars that imitate writing. No brand
   marks, logos, flags, payment marks, or recognisable product
   packaging. A blank tag and a blank voucher are deliberate: the
   claim lives in real, structured, gated text beside the art.
3. The illustration never carries the claim. It may say "a sale", "a
   voucher", "new stock", "a shop" — never how much, until when, for
   whom, or under what terms. If the structured claim fails its gate
   and degrades to a neutral heading, the scene degrades with it
   (section 2.3). Art that implies a benefit the text cannot state
   is a dark pattern and does not render.
4. Sale colour (`--bz-sale`) is rationed: at most one sale-coloured
   element per scene, at most 4 percent of the art panel area, zero
   in three of the four hero scenes, and the page total (art plus
   chips plus countdown accent) stays under 5 percent of the
   viewport (section 7.3).
5. No confetti, no urgency theatre: no lightning bursts, starbursts,
   explosion shapes, speed lines, shaking, pulsing, ticking clocks,
   viewer counts, or "almost gone" motifs in art. Urgency, where it
   exists at all, is a factual structured claim in text with a real
   fixed deadline — never a picture of excitement.
6. Gradients are confined and never under text. Inside illustration
   there are no gradients at all: flat fills only, no
   `<linearGradient>`, no filters, no blur, no shadow in the SVG.
   The only gradient a promo surface may use is the host banner's
   confined accent edge or the countdown accent, outside the art,
   never behind heading, claim, disclosure, or CTA text.
7. Static only. Promo art does not animate in any motion mode —
   no draw-on, parallax, hover zoom, float, wiggle, or rotation.
   Reduced-motion therefore changes nothing in the art; it is
   already at its reduced form (section 9).
8. Decorative by default: `aria-hidden="true" focusable="false"`, no
   `<title>`, no `role`. The accessible name and the claim live in
   adjacent real text (section 10).

## 1. Vocabulary and keys

This spec extends the icon key grammar with two illustration
namespaces. They are illustrations, not icons: they do not take the
24 viewBox, the 1.8 stroke, or `currentColor`-only colour, but they
inherit the arch identity, round caps/joins, silhouette law, and
manifest discipline.

```
key        := ("promo-" | "trust-") name
name       := segment ("-" segment)*
regex      := ^(promo-|trust-)[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*$
```

Closed vocabulary — seven keys, no others, no aliases:

| Key | Kind | viewBox | Section |
|---|---|---|---|
| `promo-flash-sale` | campaign hero | `0 0 480 320` | 4.1 |
| `promo-voucher-collect` | campaign hero | `0 0 480 320` | 4.2 |
| `promo-new-arrival` | campaign hero | `0 0 480 320` | 4.3 |
| `promo-seller-shop` | campaign hero | `0 0 480 320` | 4.4 |
| `trust-delivery` | trust spot | `0 0 120 90` | 6.1 |
| `trust-returns` | trust spot | `0 0 120 90` | 6.2 |
| `trust-cod` | trust spot | `0 0 120 90` | 6.3 |

Slim and inline banner art are size variants of the four `promo-`
keys (`variant="slim" | "inline"`), not new keys (section 5).
Hosts pass keys only, never path data, SVG markup, or art URLs.
Unknown key renders no art and reserves no space — unlike icons
there is no generic fallback scene, because a wrong promo picture
implies a wrong claim; the banner renders text-only.

Scene selection is driven by the structured claim kind, never by
free host choice: a flash-sale claim gets `promo-flash-sale`, a
collectable voucher gets `promo-voucher-collect`, a new-stock
announcement with no numeric benefit gets `promo-new-arrival`, a
seller campaign gets `promo-seller-shop`. A neutral or service
banner gets no scene. Sponsored content never gets a hero scene
(it must not mimic the marketplace hero); sponsored may use the
slim variant only, with its sponsor label in text before the
heading, per Phase 1.

## 2. Claim gating interplay

### 2.1 What the text must carry

Per Phase 1, a numeric or benefit claim requires structured fields:
claim kind, percent or amount, cap, minimum spend, eligibility,
code-required or auto-applied, stacking, starts-at and ends-at with
offset, terms href. The disclosure row (eligibility, minimum, cap,
code, absolute end in Asia/Dhaka) sits in the same visual block as
the heading, minimum 12px, full text colour. The art panel is
outside that block's text column and never overlaps it; disclosure
is never placed on, under, or inside the illustration, and no
slot may remove disclosure, sponsored label, countdown, or dismiss
control.

### 2.2 Countdown adjacency

A countdown may sit inside or adjacent to the banner it bounds,
sharing the campaign id. It is a text component, not part of the
scene: no clock, hourglass, or timer is drawn in any scene body.
When the campaign expires, banner, countdown, and art expire
together; the expired state is text on a neutral surface with no
scene (a greyed tag still implies an offer).

### 2.3 Degradation ladder

- Full structured claim present: heading, disclosure, CTA, scene.
- Numeric claim missing qualifiers: the number does not render;
  heading degrades to neutral and the scene is removed (flash-sale
  and voucher-collect scenes are banned in this state, since the
  tag/voucher picture itself promises a benefit). `promo-new-arrival`
  or `promo-seller-shop` may remain only if the neutral heading
  genuinely announces new stock or a seller, with no benefit implied.
- Absent heading: nothing renders, including art. Absent CTA: no
  CTA; art never becomes the CTA and is never separately clickable.
- Dismissed campaign version: art never re-renders for that version.
  A material change is a new version, disclosed as changed in text;
  the art may repeat, the claim may not silently change.

### 2.4 Page arbitration

One hero scene per page, plus at most one slim variant, plus at
most one countdown (Phase 1 campaign-slot caps). Promo, toast, and
interstitial never co-present. Cart and checkout suppress
marketplace and sponsored scenes entirely; an owned-entitlement
voucher in cart/checkout uses the voucher card, not hero art.
Art is inserted in flow with reserved height from first paint —
no pop-in, no layout shift when the scene resolves.

## 3. Campaign hero construction — the arch stage

The hero stage is the product-art arch stage and the logo arch,
scaled up: a pointed bazaar arch backdrop, an inner arch line, a
floor rule the objects stand on, and the river wave beneath. It is
the shared signature that makes a promo panel, a product
illustration, and the logo read as one family. The stage is
byte-identical in all four scenes; only the object group changes.

### 3.1 Grid

- Canvas `0 0 480 320` (3:2). Rendered panel width 320–560px;
  below 320px panel width the hero variant is not used — the banner
  switches to slim/inline art or text-only (section 5.4). The art
  is never cropped by CSS: `preserveAspectRatio="xMidYMid meet"`,
  panel background is the banner surface, letterbox is surface.
- Safe margin 24 units on all sides. Nothing paints outside
  x 60..420, y 16..316 except the wave ends (x 104..376) — the
  stage, not the objects, is the widest element.
- Arch apex at (240, 28), pointed, never round: the point is the
  bazaar identity (logo section 10.2). Arch legs at x 116 and
  x 364, ending at the floor y 292. Inner arch line inset 28 units.
- Object zone x 140..340, y 56..292. Objects stand on the floor
  rule y 292 or hang from the inner apex point (240, 62). No object
  crosses the arch legs; layering over the inner arch line is
  allowed, crossing the outer arch silhouette is not.
- Floor rule x 84..396 at y 292 (wider than the arch: the stall
  front). Wave beneath at y 308, x 104..376, amplitude 14
  peak-to-peak, echoing the logo wave at illustration scale. The
  wave is a divider motif here, never the logo mark itself; the
  lamp dot appears only in `promo-seller-shop` and never together
  with the full arch-plus-wave lockup proportions, so no scene can
  be mistaken for the logo.

### 3.2 Stroke and shape language

Three stroke weights, scaled from the icon language:

| Weight | Units | Use |
|---|---|---|
| Structural | 7 | floor rule, tag edge, counter top |
| Object | 5 | object outlines, wave, hanger, posts |
| Detail | 3.5 | inner arch line, tape lines, perforation, pocket |

- `stroke-linecap="round"`, `stroke-linejoin="round"` everywhere.
- Corner radii: objects r 8–16, nested corners concentric
  (inner r = outer r − inset, minimum 4), points stay pointed
  (arch apex, tag corner) softened only by the round join.
- Minimum clear gap between painted edges: 10 units. Minimum
  detail feature: 7 units (a dot is a filled circle r 3.5 minimum).
  At the smallest hero render (320px panel, scale 0.67) a 3.5-unit
  detail stroke paints 2.3px and a 10-unit gap paints 6.7px —
  legible without a detail layer. There is no thumbnail detail
  layer for promo art; if a detail cannot survive 320px it is
  deleted from the master body.
- Flat fills only. No opacity below 1 to fake a tone, no
  `fill-rule` tricks except true counters (tag hole, voucher
  notches are drawn as stage-coloured circles, section 4.2).
- Silhouette law: each scene must be nameable in pure greyscale at
  320px panel width and confusable with no other scene —
  tag-over-parcels, card-into-wallet, shirt-on-hanger, awning-stall
  are four different silhouette classes. Colour is never the
  difference between two scenes.

### 3.3 Shared stage markup

Every hero body begins with these three elements verbatim, then the
scene object group. Classes are defined once per component
(section 7.2); appliers copy bodies, never redraw them.

```svg
<path class="pa-stage" d="M116 292V180c0-72 52-116 124-152 72 36 124 80 124 152v112Z"/>
<path class="pa-inner" d="M144 292V184c0-58 40-94 96-122 56 28 96 64 96 122v108"/>
<path class="pa-floor" d="M84 292h312"/>
<!-- scene object group here -->
<path class="pa-wave" d="M104 308q34-14 68 0t68 0 68 0 68 0"/>
```

The wave is drawn last so it never sits under an object; objects
stand on the floor rule, the arch stands over the water, exactly
as in the logo.

## 4. Hero scenes — exact bodies

Wrapper (generated by the embedding helper, never authored per
scene): `<svg viewBox="0 0 480 320" aria-hidden="true"
focusable="false">` plus the body. Bodies below are complete,
including the shared stage.

### 4.1 `promo-flash-sale` — blank tag over parcels

A blank price tag hanging from the arch apex over two parcels.
The tag is paper-filled with a sale-coloured edge and hole ring —
the scene's single sale element, about 1.5 percent of panel area.
No percent, no digits, no clock, no lightning: the deadline and
the discount are structured text beside the panel.

```svg
<path class="pa-stage" d="M116 292V180c0-72 52-116 124-152 72 36 124 80 124 152v112Z"/>
<path class="pa-inner" d="M144 292V184c0-58 40-94 96-122 56 28 96 64 96 122v108"/>
<path class="pa-floor" d="M84 292h312"/>
<rect class="pa-paper pa-ink5" x="152" y="206" width="96" height="86" rx="8"/>
<path class="pa-detail" d="M152 234h96M200 206v86"/>
<rect class="pa-muted pa-ink5" x="262" y="230" width="78" height="62" rx="8"/>
<path class="pa-detail" d="M301 230v62"/>
<path class="pa-string" d="M240 62v50"/>
<g transform="rotate(-12 240 146)">
  <rect class="pa-paper pa-sale7" x="196" y="112" width="88" height="68" rx="10"/>
  <rect class="pa-stitch" x="206" y="122" width="68" height="48" rx="6"/>
  <circle class="pa-sale-dot" cx="216" cy="146" r="8"/>
  <circle class="pa-paper" cx="216" cy="146" r="3.5"/>
</g>
<path class="pa-wave" d="M104 308q34-14 68 0t68 0 68 0 68 0"/>
```

Rules: the tag is always blank — stitching and hole only. The
string attaches at the inner apex (240, 62); the tag never swings
(static law). Parcels carry tape lines only, no labels, no fragile
marks, no brand tape. If the claim is not a time-boxed sale with a
real fixed deadline, this scene does not render.

### 4.2 `promo-voucher-collect` — voucher descending into a wallet

A blank voucher card, perforation and seal only, sliding into a
wallet pocket: collect-then-apply drawn literally. Collecting
claims the entitlement; the picture promises no amount, no code,
and no eligibility — those are the voucher card's structured text.

```svg
<path class="pa-stage" d="M116 292V180c0-72 52-116 124-152 72 36 124 80 124 152v112Z"/>
<path class="pa-inner" d="M144 292V184c0-58 40-94 96-122 56 28 96 64 96 122v108"/>
<path class="pa-floor" d="M84 292h312"/>
<g transform="rotate(-6 240 144)">
  <rect class="pa-paper pa-ink5" x="150" y="92" width="180" height="104" rx="12"/>
  <circle class="pa-seal" cx="194" cy="144" r="22"/>
  <circle class="pa-solid" cx="194" cy="144" r="7"/>
  <path class="pa-perf" d="M282 104v80"/>
  <circle class="pa-notch" cx="282" cy="92" r="10"/>
  <circle class="pa-notch" cx="282" cy="196" r="10"/>
</g>
<path class="pa-wallet" d="M140 216a16 16 0 0 1 16-16h168a16 16 0 0 1 16 16v60a16 16 0 0 1-16 16H156a16 16 0 0 1-16-16Z"/>
<path class="pa-pocket" d="M140 236h200"/>
<circle class="pa-paper" cx="316" cy="262" r="7"/>
<path class="pa-wave" d="M104 308q34-14 68 0t68 0 68 0 68 0"/>
```

Rules: the seal is an abstract ring and dot — never a percent,
never a taka glyph, never a star (marigold/star language belongs
to ratings). Notches are stage-coloured circles on the card edge;
they must use the stage class so they read as punched holes in
both themes. The wallet is solid primary with a paper pocket line
and clasp dot; no card slots, no bank marks. Zero sale colour:
a voucher's value is stated on the voucher card, and sale colour
here would imply a discount the collect action does not guarantee.

### 4.3 `promo-new-arrival` — shirt on a hanger

A generic shirt on a hanger under the arch: new stock, no benefit
claim. This is the only hero scene allowed beside a non-numeric
announcement, and the degradation refuge of section 2.3 only when
the heading genuinely announces new stock.

```svg
<path class="pa-stage" d="M116 292V180c0-72 52-116 124-152 72 36 124 80 124 152v112Z"/>
<path class="pa-inner" d="M144 292V184c0-58 40-94 96-122 56 28 96 64 96 122v108"/>
<path class="pa-floor" d="M84 292h312"/>
<path class="pa-string" d="M240 62c0-4 2-6 6-8"/>
<path class="pa-hook" d="M246 54c10-8 24 0 20 12-3 9-16 10-26 18v12"/>
<path class="pa-hanger" d="M240 96l-76 44M240 96l76 44"/>
<path class="pa-paper pa-ink5" d="M198 112l-52 34 34 44 18-14v92a12 12 0 0 0 12 12h60a12 12 0 0 0 12-12v-92l18 14 34-44-52-34a42 42 0 0 1-84 0Z"/>
<path class="pa-band" d="M198 238h84"/>
<rect class="pa-detail-rect" x="252" y="196" width="22" height="22" rx="4"/>
<path class="pa-wave" d="M104 308q34-14 68 0t68 0 68 0 68 0"/>
```

Rules: the garment is generic — no print, no logo, no collar
branding, no size label. The band is a woven-stripe abstraction in
primary, never marigold, never sale colour. Other category
garments/objects are not substituted: one scene, one silhouette,
so hosts cannot imply a specific product range the campaign does
not cover. If the campaign is category-specific, the category is
named in text and this scene still renders unchanged, or no scene
renders.

### 4.4 `promo-seller-shop` — market stall

A stall with scalloped awning, hanging lamp, counter, and crates:
a seller's shopfront under the arch. The sign board is the awning
itself and it is blank; the seller name is real text, and any
verification claim is the structured trust badge, never drawn.

```svg
<path class="pa-stage" d="M116 292V180c0-72 52-116 124-152 72 36 124 80 124 152v112Z"/>
<path class="pa-inner" d="M144 292V184c0-58 40-94 96-122 56 28 96 64 96 122v108"/>
<path class="pa-floor" d="M84 292h312"/>
<path class="pa-post" d="M164 140v152M316 140v152"/>
<path class="pa-awning" d="M140 132l22-44h156l22 44a25 20 0 0 1-50 0 25 20 0 0 1-50 0 25 20 0 0 1-50 0 25 20 0 0 1-50 0Z"/>
<path class="pa-string" d="M240 148v18"/>
<circle class="pa-paper pa-ink5" cx="240" cy="178" r="12"/>
<circle class="pa-solid" cx="240" cy="178" r="4"/>
<rect class="pa-muted pa-ink5" x="176" y="188" width="52" height="36" rx="6"/>
<path class="pa-detail" d="M176 206h52"/>
<rect class="pa-paper pa-ink5" x="254" y="188" width="52" height="36" rx="6"/>
<path class="pa-detail" d="M254 206h52"/>
<rect class="pa-paper pa-ink5" x="148" y="224" width="184" height="68" rx="8"/>
<path class="pa-counter" d="M136 224h208"/>
<path class="pa-wave" d="M104 308q34-14 68 0t68 0 68 0 68 0"/>
```

Rules: crates are blank — no produce, no faces, no hands, no
people in any scene (people imply endorsement and invite
skin-tone and gender defaults the library does not make). The
lamp dot is primary, not marigold: marigold is stars and the logo
lamp only. Awning is solid primary with scalloped edge; striped
awnings are banned (stripes read as a specific shop's branding
and moire at small sizes). Zero sale colour.

## 5. Slim and inline banner art

### 5.1 Frame

Slim (`variant="slim"`, viewBox `0 0 240 80`) and inline
(`variant="inline"`, viewBox `0 0 120 80`) reuse the scene's
primary object as a single motif inside a cropped arch. The arch
apex bleeds off the top edge — a crop, not a shrink: the motif is
drawn at slim scale, never the hero body scaled down (hero detail
strokes would paint under 1px).

Slim frame, exact:

```svg
<path class="pa-stage" d="M148 80V34c0-20 22-34 47-34s47 14 47 34v46Z"/>
<path class="pa-floor-slim" d="M140 74h110"/>
<!-- scene motif, centred at (195, 42) -->
```

Inline frame, exact (same motif, translated −135 on x):

```svg
<path class="pa-stage" d="M18 80V36c0-20 20-34 42-36 22 2 42 16 42 36v44Z"/>
<path class="pa-floor-slim" d="M10 74h100"/>
<!-- scene motif with transform="translate(-135 0)" -->
```

No wave, no inner arch line, no floor rule beyond the slim rule at
this size; the cropped arch alone carries the family signature.

### 5.2 Scene motifs — exact bodies

Motifs are centred at (195, 42) in slim coordinates; inline wraps
the same body in `<g transform="translate(-135 0)">`.

`promo-flash-sale` motif — blank tag, sale edge (single sale
element, about 2 percent of the slim panel):

```svg
<g transform="rotate(-12 195 42)">
  <rect class="pa-paper pa-sale5" x="168" y="22" width="54" height="40" rx="7"/>
  <circle class="pa-sale-dot" cx="180" cy="42" r="5"/>
  <circle class="pa-paper" cx="180" cy="42" r="2"/>
</g>
```

`promo-voucher-collect` motif — blank voucher, perforation:

```svg
<rect class="pa-paper pa-ink4" x="162" y="22" width="66" height="40" rx="6"/>
<circle class="pa-seal" cx="180" cy="42" r="9"/>
<circle class="pa-solid" cx="180" cy="42" r="3"/>
<path class="pa-perf-slim" d="M212 28v28"/>
<circle class="pa-notch" cx="212" cy="22" r="5"/>
<circle class="pa-notch" cx="212" cy="62" r="5"/>
```

`promo-new-arrival` motif — shirt, hanger omitted at this size:

```svg
<path class="pa-paper pa-ink4" d="M182 26l-18 12 12 12 8-6v22h22V44l8 6 12-12-18-12a13 13 0 0 1-26 0Z"/>
<path class="pa-band-slim" d="M184 58h22"/>
```

`promo-seller-shop` motif — awning over counter line:

```svg
<path class="pa-awning" d="M158 40l10-18h54l10 18a9.25 8 0 0 1-18.5 0 9.25 8 0 0 1-18.5 0 9.25 8 0 0 1-18.5 0 9.25 8 0 0 1-18.5 0Z"/>
<path class="pa-post-slim" d="M168 48v18M222 48v18"/>
<path class="pa-counter-slim" d="M162 66h66"/>
```

### 5.3 Placement rules

- Art occupies the inline-end 28–36 percent of the banner width,
  full banner height, clipped by the banner radius. The text
  column (heading, disclosure, CTA, dismiss) never overlaps the
  art panel; there is no text over art at any width, and no
  gradient fade from art into text (a fade is a gradient under
  the text edge and is banned). The boundary is the arch edge
  itself or a straight panel edge.
- Slim rendered art width 120–168px, banner height 56–80px.
  Inline rendered art width 72–96px, banner height 48–64px.
  Below 72px art width the motif is removed and the banner is
  text-only (or carries one core icon at 20px); a motif shrunk
  below legibility is decoration noise.
- Split variant: hero art panel at inline-end, text at inline-start,
  same no-overlap rule; the panel is 40–50 percent of banner width
  on desktop, stacked below the text block on mobile with the
  disclosure still adjacent to the heading, never separated by art.
- Coupon variant: no scene art. The voucher card is the visual;
  adding `promo-voucher-collect` beside a collectable card doubles
  the promise. Neutral variant: no art, ever.
- RTL: slim/inline art mirrors as a composition
  (`[dir="rtl"] .pa-art { transform: scaleX(-1) }` on the art
  container) so it stays at the inline-end; there is no text in
  the art to mirror wrongly. Hero art is centred and does not
  mirror. Trust spots do not mirror (section 6).

## 6. Trust-spot illustrations

Small set for the footer trust strip, delivery-promise strip, and
assurance list. ViewBox `0 0 120 90`, rendered 72–120px wide,
always beside a structured claim (guarantor, scope, limit, remedy)
in text. The spot illustrates the topic; it never states the
promise: no shield, no checkmark badge, no padlock, no stars —
those glyphs claim "guaranteed/safe" without terms and are banned
here. Frame is the mini arch stage: backdrop, floor rule, no wave.

Shared frame, exact, first in every trust body:

```svg
<path class="pa-stage" d="M24 80V44c0-20 16-32 36-40 20 8 36 20 36 40v36Z"/>
<path class="pa-floor-trust" d="M14 80h92"/>
```

### 6.1 `trust-delivery` — parcel

```svg
<path class="pa-stage" d="M24 80V44c0-20 16-32 36-40 20 8 36 20 36 40v36Z"/>
<path class="pa-floor-trust" d="M14 80h92"/>
<rect class="pa-paper pa-ink4" x="34" y="32" width="52" height="44" rx="5"/>
<path class="pa-detail-trust" d="M34 46h52M60 32v44"/>
```

No truck, no speed lines, no clock: delivery speed and ETA are
structured text with absolute dates. A truck glyph would promise
a fleet and a speed the host may not have.

### 6.2 `trust-returns` — parcel with return arc

```svg
<path class="pa-stage" d="M24 80V44c0-20 16-32 36-40 20 8 36 20 36 40v36Z"/>
<path class="pa-floor-trust" d="M14 80h92"/>
<path class="pa-return-arc" d="M90 26a34 26 0 1 0 10 24"/>
<path class="pa-return-head" d="M100 38v13H87"/>
<rect class="pa-paper pa-ink4" x="36" y="46" width="48" height="32" rx="5"/>
<path class="pa-detail-trust" d="M60 46v32"/>
```

The arc is a calm return path, drawn once, never animated, never
a circular "refresh" glyph (that reads as reload, not returns).
Return window, condition, and refund route are text; the arc
promises none of them. Registry: keep — the arc direction is
fixed in RTL, matching the icon registry's treatment of physical
rotation (clock/hands precedent).

### 6.3 `trust-cod` — banknote and coin

```svg
<path class="pa-stage" d="M24 80V44c0-20 16-32 36-40 20 8 36 20 36 40v36Z"/>
<path class="pa-floor-trust" d="M14 80h92"/>
<rect class="pa-paper pa-ink4" x="26" y="28" width="64" height="42" rx="6"/>
<circle class="pa-seal" cx="58" cy="49" r="11"/>
<circle class="pa-solid" cx="58" cy="49" r="3.5"/>
<circle class="pa-paper pa-ink4" cx="90" cy="66" r="13"/>
<circle class="pa-coin-ring" cx="90" cy="66" r="6.5"/>
```

No taka glyph, no denomination digits, no hand holding cash, no
bank or mobile-money marks. COD scope, advance split, and
inspection rights are structured text; the calm primary-soft
stage is the COD register (Phase 1: COD calm primary-soft), and
sale colour is banned here — paying on delivery is not a discount.

Trust rules: at most three spots in one strip, one per claim, each
with its own adjacent text; spots never appear without text, never
in a row as a badge wall, and never repeat the same key twice on a
page. A claim with no structured terms gets no spot.

## 7. Palette and token rules

### 7.1 Roles

Illustration colour is semantic tokens only — never primitives
(`--bz-p-*`), never hex in markup, never host-supplied colours.
Private `--_pa-*` aliases are defined once in the component and
map roles to semantics; dark mode then needs no path changes
(section 8).

| Role | Class(es) | Token | Use |
|---|---|---|---|
| Stage | `pa-stage`, `pa-notch` | `--bz-primary-soft` | arch backdrop; voucher notches (must match stage) |
| Paper | `pa-paper` | `--bz-surface` | tag, voucher, shirt, crates, counter, note, coin |
| Muted | `pa-muted` | `--bz-surface-muted` | rear parcel, rear crate |
| Ink | `pa-ink5`, `pa-ink4`, `pa-detail*`, `pa-post*`, `pa-floor*`, `pa-string`, `pa-hook`, `pa-counter*` | `--bz-text` | object outlines, tape, floor, string |
| Inner line | `pa-inner` | `--bz-primary-text` | inner arch line only |
| Solid | `pa-solid`, `pa-wallet`, `pa-awning` | `--bz-primary` | wallet, awning, seal dots, lamp dot |
| On-solid line | `pa-pocket` | `--bz-surface` | pocket line and clasp on primary |
| Band | `pa-band`, `pa-band-slim`, `pa-hanger`, `pa-wave`, `pa-return-*`, `pa-coin-ring` | `--bz-primary` (stroke) | shirt band, hanger, wave, return arc |
| Seal ring | `pa-seal` | `--bz-primary-soft` fill, `--bz-primary` stroke | voucher/COD seal |
| Sale | `pa-sale7`, `pa-sale5`, `pa-sale-dot` | `--bz-sale` | flash tag edge and hole ring only |
| Stitch/perf | `pa-stitch`, `pa-perf`, `pa-perf-slim` | `--bz-border-strong` (dashed stroke) | tag stitching, voucher perforation |

Banned in illustration: `--bz-accent` (marigold — stars only),
`--bz-saved`, `--bz-success`, `--bz-warning`, `--bz-danger` and
their tints (semantic state colours must not decorate a promo),
`--bz-cat-1..6` (category tints belong to the category rail; a
promo scene is not a category), `--bz-scrim`, focus tokens, and
any `currentColor` fill that would let host text colour recolour
a scene.

### 7.2 Class definitions (copy once per component)

```css
.pa-stage{fill:var(--bz-primary-soft)}
.pa-notch{fill:var(--bz-primary-soft)}
.pa-paper{fill:var(--bz-surface)}
.pa-muted{fill:var(--bz-surface-muted)}
.pa-solid{fill:var(--bz-primary)}
.pa-wallet{fill:var(--bz-primary);stroke:var(--bz-text);stroke-width:5;stroke-linejoin:round}
.pa-awning{fill:var(--bz-primary);stroke:var(--bz-text);stroke-width:5;stroke-linejoin:round}
.pa-seal{fill:var(--bz-primary-soft);stroke:var(--bz-primary);stroke-width:3.5}
.pa-ink5{stroke:var(--bz-text);stroke-width:5;stroke-linejoin:round}
.pa-ink4{stroke:var(--bz-text);stroke-width:4;stroke-linejoin:round}
.pa-sale7{stroke:var(--bz-sale);stroke-width:7;stroke-linejoin:round}
.pa-sale5{stroke:var(--bz-sale);stroke-width:5;stroke-linejoin:round}
.pa-sale-dot{fill:var(--bz-sale)}
.pa-inner{fill:none;stroke:var(--bz-primary-text);stroke-width:3.5;stroke-linecap:round}
.pa-floor{fill:none;stroke:var(--bz-text);stroke-width:7;stroke-linecap:round}
.pa-floor-slim,.pa-floor-trust{fill:none;stroke:var(--bz-text);stroke-width:4;stroke-linecap:round}
.pa-wave{fill:none;stroke:var(--bz-primary);stroke-width:5;stroke-linecap:round}
.pa-detail,.pa-detail-rect{fill:none;stroke:var(--bz-text);stroke-width:3.5;stroke-linecap:round}
.pa-detail-trust{fill:none;stroke:var(--bz-text);stroke-width:3;stroke-linecap:round}
.pa-string,.pa-hook{fill:none;stroke:var(--bz-text);stroke-width:3.5;stroke-linecap:round}
.pa-hanger{fill:none;stroke:var(--bz-primary);stroke-width:5;stroke-linecap:round}
.pa-post{fill:none;stroke:var(--bz-text);stroke-width:6;stroke-linecap:round}
.pa-post-slim{fill:none;stroke:var(--bz-text);stroke-width:4;stroke-linecap:round}
.pa-counter{fill:none;stroke:var(--bz-text);stroke-width:7;stroke-linecap:round}
.pa-counter-slim{fill:none;stroke:var(--bz-text);stroke-width:4;stroke-linecap:round}
.pa-pocket{fill:none;stroke:var(--bz-surface);stroke-width:3.5;stroke-linecap:round}
.pa-band{fill:none;stroke:var(--bz-primary);stroke-width:10}
.pa-band-slim{fill:none;stroke:var(--bz-primary);stroke-width:6}
.pa-stitch{fill:none;stroke:var(--bz-border-strong);stroke-width:3;stroke-dasharray:7 6}
.pa-perf{fill:none;stroke:var(--bz-border-strong);stroke-width:3.5;stroke-dasharray:2 9;stroke-linecap:round}
.pa-perf-slim{fill:none;stroke:var(--bz-border-strong);stroke-width:3;stroke-dasharray:2 7;stroke-linecap:round}
.pa-return-arc,.pa-return-head{fill:none;stroke:var(--bz-primary);stroke-width:4;stroke-linecap:round;stroke-linejoin:round}
.pa-coin-ring{fill:none;stroke:var(--bz-primary);stroke-width:3}
```

Dashed strokes mean exactly two things here, consistent with the
empty-state law (dashed = missing/added thing): stitching on a
tag and a tear line on a voucher. Dashed never means "expired",
"disabled", or "placeholder" in promo art.

### 7.3 Sale-colour budget

- Per scene: at most one sale element; painted sale area at most
  4 percent of the art panel (flash hero tag edge plus hole ring
  is about 1.5 percent; slim motif about 2 percent). The other
  three hero scenes and all trust spots: zero.
- Per page: art sale area plus sale chips plus countdown accent
  stays under 5 percent of the viewport. The campaign slot owns
  this budget: if a flash hero is present, a slim banner on the
  same page carries no sale element (its motif renders with the
  tag edge in ink — the one sanctioned class swap, `pa-sale5` to
  `pa-ink4` and `pa-sale-dot` to `pa-solid`, recorded in the
  manifest as the `calm` variant), and product cards keep their
  one-sale-element-per-card rule.
- Sale colour never fills a background, never colours the stage,
  never colours text inside art (there is none), and never appears
  as a "sale-soft" panel wash behind the claim text.

## 8. Dark mode and forced colours

Dark mode is a token flip, not a redraw. The same bodies render
because every role is a semantic token: stage becomes the dark
primary-soft, paper becomes the dark surface, ink becomes the dark
text colour, solid primary lightens per the dark spec, and the
sale edge uses the dark sale token. Rules:

- No dark-specific path data, no dark-only scene variant, no
  opacity dimming of art in dark mode.
- The stage must remain distinguishable from the banner surface in
  both themes (primary-soft on surface). If a host theme collapses
  that pair, the arch outline gains the inner-line treatment on
  the outer arch as well — a class change, never a redraw — and
  the theme fails review until the token pair is fixed.
- Paper objects on the stage keep their ink outline in both
  themes; the outline is what carries the silhouette when fills
  converge. Greyscale silhouette test runs in both themes.
- Forced colours: stage and paper fills map to `Canvas`, ink and
  inner lines to `CanvasText`, solid and band to `CanvasText`,
  sale edge to `Highlight`. `forced-color-adjust: none` on promo
  art is banned. The scene must remain nameable with fills removed
  — outlines alone carry it, which the bodies already satisfy.

## 9. Motion

Static only, in every mode. No entrance animation for campaign
art (Phase 1/motion law: banners are simply present), no hover
lift or zoom on the art panel, no parallax on scroll, no
confetti on collect, no tag swing, no arc rotation, no countdown
pulse inside art. The only motion a promo surface may have is
host-owned banner dismissal and CTA feedback, governed by
`motion.md`, and neither transforms the illustration. Under
`prefers-reduced-motion: reduce` the art is byte- and pixel-
identical; a reduced-motion block that touches promo art is a
no-op block and fails review. Auto-rotating heroes are banned by
default; a host carousel, where separately ratified, swaps whole
banners (text and art together) with pause and stop-on-interaction,
never cross-fades art under live claim text, and never runs in
cart, checkout, or the LCP slot.

## 10. Disclosure, alt, and naming

- Promo and trust art is decorative beside its claim: the `<svg>`
  carries `aria-hidden="true" focusable="false"`, no `<title>`, no
  `role="img"`, no alt text. Screen readers get heading,
  disclosure, and CTA — the full claim — and nothing from the art.
- Art is never the sole content of a link or button. Where the
  whole banner is one link, its accessible name comes from the
  heading and disclosure text; the art contributes nothing to the
  name. Alt text repeating the claim ("50 percent off today") is
  banned: it duplicates the gated text, drifts from it, and puts
  an ungated number in an attribute.
- Illustration disclosure: hero scenes are generic campaign
  illustration, not product photography, and need no caption while
  the adjacent copy is generic. If a host places a scene beside a
  specific product, price, or seller claim such that a shopper
  could read the parcels/shirt/stall as that product or shop, a
  visible "Illustration" label chip (neutral badge, 12px, beside
  the panel, never on the art) is required — same rule as product
  art standing in for a photo. Demo/showcase use follows the
  honest demo-data charter: fictional campaign, labelled as such,
  with exact arithmetic in the demo claim text.
- Sponsored slim art keeps the sponsor label in text before the
  heading; the art never contains or implies the sponsor's mark.
- Personalisation reason, where present, is a plain adjacent
  sentence in text; art choice is never the personalisation signal.

## 11. Byte caps and manifest

Caps are uncompressed UTF-8 bytes of the inner markup (body only,
excluding the generated `<svg>` wrapper and the shared class
block), matching the product-art byte-cap discipline. Inline SVG
only; data URIs are banned because they cannot theme.

| Key | Variant | viewBox | Sale elements | Byte cap | RTL | Used by |
|---|---|---|---|---|---|---|
| `promo-flash-sale` | hero | `0 0 480 320` | 1 (tag edge) | 1400 | keep | campaign-hero, promo-banner hero/split |
| `promo-flash-sale` | slim/inline | `0 0 240 80` / `0 0 120 80` | 1, or 0 calm | 600 | flip composition | promo-banner slim/inline |
| `promo-voucher-collect` | hero | `0 0 480 320` | 0 | 1400 | keep | campaign-hero, voucher collect rail |
| `promo-voucher-collect` | slim/inline | `0 0 240 80` / `0 0 120 80` | 0 | 600 | flip composition | promo-banner slim/inline |
| `promo-new-arrival` | hero | `0 0 480 320` | 0 | 1400 | keep | campaign-hero, promo-banner hero/split |
| `promo-new-arrival` | slim/inline | `0 0 240 80` / `0 0 120 80` | 0 | 600 | flip composition | promo-banner slim/inline |
| `promo-seller-shop` | hero | `0 0 480 320` | 0 | 1600 | keep | campaign-hero, seller page header |
| `promo-seller-shop` | slim/inline | `0 0 240 80` / `0 0 120 80` | 0 | 600 | flip composition | promo-banner slim/inline |
| `trust-delivery` | spot | `0 0 120 90` | 0 | 700 | keep | footer trust strip, delivery promise |
| `trust-returns` | spot | `0 0 120 90` | 0 | 800 | keep | footer trust strip, assurance list |
| `trust-cod` | spot | `0 0 120 90` | 0 | 800 | keep | footer trust strip, COD assurance |

Catalogue caps: four hero bodies together at most 5600 bytes; all
slim/inline motifs plus frames at most 2600 bytes; trust set at
most 2300 bytes; shared class block at most 2600 bytes, embedded
once per component that renders art. A component embeds only the
scenes it can render (promo-banner: four keys, both variants;
campaign-hero: four hero bodies; footer: three trust spots).
Duplication across components is expected; drift is a CI failure.

Manifest discipline matches the icon manifest: one canonical entry
per key/variant with normalised markup (trim, collapse whitespace,
attributes in authored order), SHA-256 of the normalised string,
`usedBy` list, and a drift check extracting embedded bodies from
every component. Changing a path means changing the manifest and
every embedded copy in the same commit. The `calm` flash motif
(section 7.3) is a manifest-recorded variant, not an applier edit.

Validator bans in promo/trust art markup: `<text>`, `<image>`,
`<linearGradient>`, `<radialGradient>`, `<filter>`, `<use>` with
external href, any `href`/`xlink:href`, hex colours, `opacity`
below 1, emoji codepoints, and any class outside the `pa-` set
defined in section 7.2.

## 12. Banned motifs

Never in promo or trust illustration, in any variant:

- Confetti, streamers, fireworks, starbursts, explosion/price-burst
  shapes, radiating "shine" lines, sparkles.
- Lightning bolts, flames, rockets, speed lines, motion blur —
  speed and heat metaphors for a sale.
- Clocks, hourglasses, calendars with circled dates, countdown
  digits — time pressure drawn instead of stated.
- Percent signs, digits, taka glyphs, price labels, barcodes, QR
  codes, voucher codes, fake text bars, signatures.
- Brand marks, logos, flags, payment-brand colours or letterforms,
  recognisable packaging, shop signage with lettering.
- People, faces, hands, mascots, animals — endorsement and
  demographic defaults the library does not make.
- Shields, padlocks, checkmark badges, stars, rosettes, medals,
  "verified" seals with ticks — unqualified trust claims.
- Gift boxes with bows, treasure chests, coins raining, money bags
  with currency marks — windfall theatre. (A plain parcel and a
  plain banknote are allowed; celebration dressing is not.)
- Shopping-cart overflowing with goods, queues, crowd silhouettes,
  "sold" stamps, low-stock flames — social-proof and scarcity
  theatre.
- Striped awnings, bunting/pennant strings, festival lanterns tied
  to a specific religious or national festival — the campaign
  calendar is host-supplied and lunar dates are flagged expected;
  art must not assert a festival the claim text has not named.
- Marigold fills, sale-coloured backgrounds, gradient washes,
  photographic textures, drop shadows inside the SVG.

## 13. Applier checklist

1. Copy bodies and the class block from this file; never author
   path data inside a component. Scene key comes from the
   structured claim kind; unknown key renders text-only.
2. Verify the gate before the art: no qualifiers, no number, no
   flash/voucher scene. Expired or dismissed version: no scene.
3. One hero, one slim, one countdown per page; cart/checkout
   suppress marketplace scenes; coupon and neutral variants carry
   no art; sponsored is slim-only with sponsor label in text.
4. Text never overlaps art; disclosure in the text block at 12px
   minimum, full text colour; no gradient under any text.
5. Sale budget: one sale element in flash art, zero elsewhere;
   page total under 5 percent of viewport; calm motif when a
   flash hero and a slim banner share a page.
6. Grep/validator gate: no emoji, no `<text>`, no gradient/filter/
   image elements, no hex, no opacity, no classes outside `pa-`.
7. Render light, dark, forced-colours, and greyscale at minimum
   sizes (hero 320px panel, slim 120px, inline 72px, trust 72px):
   each scene nameable, none confusable, RTL slim/inline mirrored
   as composition, hero and trust unmirrored.
8. Manifest drift check green; byte caps per section 11 respected;
   art `aria-hidden`, banner name from heading plus disclosure.
