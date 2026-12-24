# BazaarUI — Empty-State Scenes A (cart, search, filter, wishlist, orders, inbox)

Seat 19, Phase 2 design. Design spec only; appliers copy the exact SVG
bodies below into `bz-empty-state`. Scenes B (reviews, address, payment,
offline, generic) are a sibling seat; together they close the 11-kind set.

Grounding: `research-integration.md` empty-states section (two-axis system:
11 closed kinds drive illustration, 6 closed reasons drive copy/recovery;
error never renders as confirmed emptiness; 120 viewBox; core-icon geometry;
river teal on rice-paper tints; marigold only as reviews star; dashed =
missing thing or add-new affordance) and `icon-geometry-logo.md` (stroke
language, keylines, optical corrections, dashed generic fallback, RTL
registry, manifest hash drift check, greyscale silhouette law).

## 0. Law (non-negotiable)

1. Zero emoji. Custom inline SVG only: no external art, no icon font, no
   image, no `<use>`, no sprite. Each scene is self-contained in the
   component file (duplication + manifest hash, per icon spec section 6.2).
2. No `<text>`, no gradients, no filters, no shadows, no opacity tricks
   inside a scene. Flat token fills and strokes only.
3. Marigold (`--bz-accent`) never appears in scenes A. Its only empty-state
   use in the whole set is the reviews star in scenes B. No sale brick, no
   danger red, no success green in a scene: emptiness is not an error and
   not a celebration. The one hue exception is `--bz-saved` (jam violet)
   on `empty-wishlist`, because saved-ness is that glyph's identity.
4. **Dashed means the missing thing.** Every scene has exactly one dashed
   element: the item, result, or message that is not there. Solid strokes
   are the container that exists (cart, lens, funnel, heart, box, tray);
   the dashed element is what would fill it. Dashed is never decoration,
   never a border style, never used for a second element. (The add-new
   affordance reading of dashed belongs to address/payment in scenes B;
   in scenes A dashed always reads "missing".)
5. Kinds are a closed set of 11; this file defines 6. Reasons are a closed
   set of 6: `first-run`, `cleared`, `no-match`, `unavailable`, `gated`,
   `error`. Reason changes copy, CTAs, and at most one badge delta
   (section 5) — never a new scene, never a recolour.
6. `error` reason never renders as confirmed emptiness: the scene may show
   only beside copy that says the state is unknown, with a retry primary
   action. If the host cannot say whether the list is empty, the heading
   must not say it is.
7. Scenes are decorative: `aria-hidden="true" focusable="false"`, no
   `<title>`, no `role`, no `aria-label`. The heading carries the meaning
   (section 6). A scene is never a button, never focusable, never the
   only carrier of state.

## 1. Shared scaffold and geometry

- Canvas `viewBox="0 0 120 120"`, centre (60, 60). Painted extent stays
  inside x 16..104, y 12..112; the outer 12 units are guaranteed clear so
  the scene never crowds the heading or CTA stack.
- Every scene shares the same two scaffold elements, byte-identical, so
  the six read as one family and swapping kind never shifts layout:
  a bazaar-arch backdrop (the logo arch, simplified to a flat silhouette)
  and a river-wave ground line under it. Arch = the stall that exists;
  wave = the river it stands over. Neither is dashed, neither carries
  state.
- The main glyph is the core icon of the same name scaled x2.2 from the
  24 grid (cart, search, heart are the icon-spec exemplars; filter,
  orders-box, inbox-tray follow the same keylines: landscape for tray,
  square for box, funnel fitted to circle area), re-centred on (60, 62)
  with the icon spec's optical corrections preserved (heart tip
  overshoot, search handle to the corner diagonal, cart asymmetric mass).
  Coordinates are authored to whole units; half units only for symmetry
  about x = 60.
- Stroke weights (user units, round cap and join everywhere):
  - **3.2** — main glyph outline (the container). At md render (120px)
    this paints 3.2px: heavier than an icon, lighter than display art.
  - **2.4** — dashed missing element, interior detail, wave ground line.
  - **4** diameter filled dots only (cart wheels, search centre dot),
    `stroke="none"`. No stroked tiny circles.
  - No other weight exists in scenes A. Applier grep gate: `stroke-width`
    values in scene markup are exactly `3.2` or `2.4`.
- Dash pattern: `stroke-dasharray="6 5"` on every dashed element, tuned
  so a dash lands on each corner of the dashed rects and the dashed
  heart's lobes stay legible. Do not retune per scene.
- Gap rule scaled from icon spec 2.3: minimum clear gap between painted
  stroke edges is 4 units; the dashed element never touches the solid
  container (minimum 5 units clear), so "missing" never reads as
  "attached".

## 2. Colour tokens (flat fills only)

Token names are canonical; hex is the light-theme fallback only, copied
from `colour-light.md`. Dark values come from the tokens, never from a
second scene body. No raw hex anywhere else in scene markup.

| Role | Token | Fallback | Used for |
|---|---|---|---|
| Arch backdrop fill | `--bz-primary-soft` | `#DCEEE9` | scaffold arch, all 6 |
| Container fill | `--bz-surface` | `#FFFDF7` | lens, heart, box, tray interiors |
| Container stroke | `--bz-primary` | `#09555B` | main glyph outline (wishlist: `--bz-saved`) |
| Saved stroke | `--bz-saved` | `#5E2B7A` | `empty-wishlist` outline only |
| Dashed missing | `--bz-border-strong` | `#776F5C` | the one dashed element, all 6 |
| Detail stroke | `--bz-text-muted` | `#4C5A50` | interior detail lines, wave |
| Dot fill | `--bz-primary` | `#09555B` | wheels, centre dot |
| Badge fill | `--bz-surface` | `#FFFDF7` | reason badge disc (section 5) |

Greyscale law: with all fills removed, each scene must still be nameable
from silhouette alone (trapezoid cart, lens+handle, funnel, lobed heart,
hexagon box, envelope tray) and the dashed element must still read as
the missing thing. Colour is the third cue, never the first.

## 3. Exact scene bodies

Wrapper (generated by the component, identical for all kinds; `size`
maps to section 4, never host-supplied pixels):

```html
<svg class="bz-empty-scene" viewBox="0 0 120 120" fill="none"
     stroke-linecap="round" stroke-linejoin="round"
     aria-hidden="true" focusable="false"><!-- body below --></svg>
```

Bodies are inner SVG only, manifest entries `empty-cart` etc.
(namespace `empty-`, viewBox 120), hash-checked like core icons.
Elements with `class="bz-scene-detail"` are the size-variant detail
layer (section 4); they are part of the canonical body, hidden by CSS
at sm, never deleted from markup.

### 3.1 `empty-cart` — basket exists, parcel missing

Cart exemplar scaled; dashed parcel hovers where goods would sit.
Registry: `rtl: flip` (trolley travels reading-forward; arch and wave
are symmetric under flip).

```svg
<path d="M28 102V58c0-20 14-30 32-44 18 14 32 24 32 44v44Z" fill="var(--bz-primary-soft,#DCEEE9)" stroke="none"/>
<rect x="50" y="24" width="20" height="16" rx="3" fill="none" stroke="var(--bz-border-strong,#776F5C)" stroke-width="2.4" stroke-dasharray="6 5"/>
<path d="M34 44h6l4 26a6 6 0 0 0 6 5h22a6 6 0 0 0 6-5l4-18H44" fill="none" stroke="var(--bz-primary,#09555B)" stroke-width="3.2"/>
<path class="bz-scene-detail" d="M54 52v16M66 52v16" fill="none" stroke="var(--bz-text-muted,#4C5A50)" stroke-width="2.4"/>
<circle cx="51" cy="86" r="4" fill="var(--bz-primary,#09555B)" stroke="none"/>
<circle cx="71" cy="86" r="4" fill="var(--bz-primary,#09555B)" stroke="none"/>
<path class="bz-scene-detail" d="M24 108q9-5 18 0t18 0 18 0 18 0" fill="none" stroke="var(--bz-text-muted,#4C5A50)" stroke-width="2.4"/>
```

### 3.2 `empty-search` — lens exists, result missing

Search exemplar scaled, handle bottom-right, never flips. Dashed inner
circle is the result that is not in the lens; centre dot is its absent
core. No question mark, no text glyph, ever.

```svg
<path d="M28 102V58c0-20 14-30 32-44 18 14 32 24 32 44v44Z" fill="var(--bz-primary-soft,#DCEEE9)" stroke="none"/>
<circle cx="54" cy="56" r="22" fill="var(--bz-surface,#FFFDF7)" stroke="var(--bz-primary,#09555B)" stroke-width="3.2"/>
<circle cx="54" cy="56" r="11" fill="none" stroke="var(--bz-border-strong,#776F5C)" stroke-width="2.4" stroke-dasharray="6 5"/>
<circle cx="54" cy="56" r="2.5" fill="var(--bz-border-strong,#776F5C)" stroke="none"/>
<path d="M70 72L87 89" fill="none" stroke="var(--bz-primary,#09555B)" stroke-width="3.2"/>
<path class="bz-scene-detail" d="M24 108q9-5 18 0t18 0 18 0 18 0" fill="none" stroke="var(--bz-text-muted,#4C5A50)" stroke-width="2.4"/>
```

### 3.3 `empty-filter` — funnel exists, nothing came through

Funnel fitted to the circle keyline area; dashed drop below the spout
is the result that never arrived. The two short strokes above the rim
(detail layer) are the facets being applied — solid, because the
filters exist; only the output is missing.

```svg
<path d="M28 102V58c0-20 14-30 32-44 18 14 32 24 32 44v44Z" fill="var(--bz-primary-soft,#DCEEE9)" stroke="none"/>
<path class="bz-scene-detail" d="M44 28h12M64 28h12" fill="none" stroke="var(--bz-text-muted,#4C5A50)" stroke-width="2.4"/>
<path d="M36 38h48L66 60v16l-12 8V60Z" fill="var(--bz-surface,#FFFDF7)" stroke="var(--bz-primary,#09555B)" stroke-width="3.2"/>
<circle cx="60" cy="96" r="7" fill="none" stroke="var(--bz-border-strong,#776F5C)" stroke-width="2.4" stroke-dasharray="6 5"/>
<path class="bz-scene-detail" d="M24 108q9-5 18 0t18 0 18 0 18 0" fill="none" stroke="var(--bz-text-muted,#4C5A50)" stroke-width="2.4"/>
```

Note: the dashed drop sits on the wave line's row; the wave is detail
layer and the drop paints over the arch fill, clear of the wave by the
4-unit gap rule at md/lg. At sm the wave is hidden and the drop stands
alone — intended.

### 3.4 `empty-wishlist` — heart exists, saved item missing

Heart exemplar scaled, outline in `--bz-saved`, never filled (fill
means saved; nothing is saved). Dashed inner heart is the item that
would be saved. This is the only scene whose container stroke is not
primary, and the only permitted non-primary hue in scenes A.

```svg
<path d="M28 102V58c0-20 14-30 32-44 18 14 32 24 32 44v44Z" fill="var(--bz-primary-soft,#DCEEE9)" stroke="none"/>
<path d="M60 90C43 77 35 67 35 54c0-9 7-16 15-16 4 0 8 2 10 7 2-5 6-7 10-7 8 0 15 7 15 16 0 13-8 23-25 36Z" fill="var(--bz-surface,#FFFDF7)" stroke="var(--bz-saved,#5E2B7A)" stroke-width="3.2"/>
<path d="M60 77C50 69 45 63 45 56c0-5 4-9 8-9 3 0 6 2 7 5 1-3 4-5 7-5 4 0 8 4 8 9 0 7-5 13-15 21Z" fill="none" stroke="var(--bz-border-strong,#776F5C)" stroke-width="2.4" stroke-dasharray="6 5"/>
<path class="bz-scene-detail" d="M24 108q9-5 18 0t18 0 18 0 18 0" fill="none" stroke="var(--bz-text-muted,#4C5A50)" stroke-width="2.4"/>
```

### 3.5 `empty-orders` — box exists, order label missing

Parcel on the square keyline, isometric top flap; dashed label is the
order that was never placed. No taka glyph, no tracking barcode
fiction: a blank dashed label says "no order" without inventing data.

```svg
<path d="M28 102V58c0-20 14-30 32-44 18 14 32 24 32 44v44Z" fill="var(--bz-primary-soft,#DCEEE9)" stroke="none"/>
<path d="M36 50l24-12 24 12v32L60 94 36 82Z" fill="var(--bz-surface,#FFFDF7)" stroke="var(--bz-primary,#09555B)" stroke-width="3.2"/>
<path d="M36 50l24 12 24-12M60 62v32" fill="none" stroke="var(--bz-primary,#09555B)" stroke-width="2.4"/>
<rect x="48" y="68" width="24" height="14" rx="3" fill="var(--bz-surface,#FFFDF7)" stroke="var(--bz-border-strong,#776F5C)" stroke-width="2.4" stroke-dasharray="6 5"/>
<path class="bz-scene-detail" d="M48 44l24 12" fill="none" stroke="var(--bz-text-muted,#4C5A50)" stroke-width="2.4"/>
<path class="bz-scene-detail" d="M24 108q9-5 18 0t18 0 18 0 18 0" fill="none" stroke="var(--bz-text-muted,#4C5A50)" stroke-width="2.4"/>
```

The dashed label carries a surface fill so the box centre seam does
not strike through it; the fill is flat token, not a knockout trick.

### 3.6 `empty-inbox` — tray exists, message missing

Envelope on the landscape keyline; dashed letter peeks above the flap,
painted first so the envelope body covers its lower edge. The letter
is dashed because no message has arrived — it is a placeholder shape,
not a message.

```svg
<path d="M28 102V58c0-20 14-30 32-44 18 14 32 24 32 44v44Z" fill="var(--bz-primary-soft,#DCEEE9)" stroke="none"/>
<rect x="45" y="26" width="30" height="24" rx="3" fill="none" stroke="var(--bz-border-strong,#776F5C)" stroke-width="2.4" stroke-dasharray="6 5"/>
<rect x="33" y="46" width="54" height="38" rx="6" fill="var(--bz-surface,#FFFDF7)" stroke="var(--bz-primary,#09555B)" stroke-width="3.2"/>
<path d="M35 52l25 18 25-18" fill="none" stroke="var(--bz-primary,#09555B)" stroke-width="2.4"/>
<path class="bz-scene-detail" d="M24 108q9-5 18 0t18 0 18 0 18 0" fill="none" stroke="var(--bz-text-muted,#4C5A50)" stroke-width="2.4"/>
```

## 4. Size variants (sm / md / lg)

One body per kind, all sizes; size is a render box plus detail-layer
visibility. No size-specific path data, no stroke retuning (weights
scale with the box, which is the point of the 120 grid).

| Size | Render box | Detail layer | Use |
|---|---|---|---|
| `sm` | 72 x 72 px | hidden (`.bz-scene-detail { display: none }`) | drawer, sheet, card-inline empty |
| `md` | 120 x 120 px | shown | default: page section, list surface |
| `lg` | 168 x 168 px | shown | full-page empty, first-run hero |

- At sm the painted main stroke is 1.92px and the dashed stroke 1.44px
  with 3.6px dashes: silhouette and missing-thing still read; interior
  slats, facet strokes, tape line, and wave are exactly what would
  turn to mush, so they are the detail layer. Nothing in the detail
  layer carries meaning — hiding it changes richness, never state.
- Below 72px do not shrink the scene: use the 24px core icon companion
  (icon spec size scale) with the same heading. A 48px scene is a
  squint-test failure by construction.
- Above 168px do not grow the scene: flat shapes at 240px read as
  clip-art and crowd the copy. `lg` is the ceiling.
- The scene box is square and reserved before render (aspect-ratio
  1/1), so kind/reason patching never shifts the heading or CTAs.

## 5. Reason-variant deltas (no new scenes)

Reason drives copy and recovery first (four-slot formula: state
heading, one-sentence cause/value, verb-object primary, escape-hatch
secondary; recovery ladder undo, loosen, nearest alternative, create,
retry). Visually, reason may add **at most one badge delta**: a small
disc at the arch's top-right shoulder, appended after the scene body.
Badge scaffold is identical for every delta; only the inner glyph
changes. Badge is solid `--bz-surface` fill with `--bz-border-strong`
ring so it reads on the arch tint in both themes.

```svg
<!-- badge scaffold: append glyph inside, after scene body -->
<circle cx="94" cy="30" r="13" fill="var(--bz-surface,#FFFDF7)" stroke="var(--bz-border-strong,#776F5C)" stroke-width="2.4"/>
```

| Reason | Delta glyph (exact, inside badge) | Meaning |
|---|---|---|
| `first-run` | `<path d="M94 24v12M88 30h12" fill="none" stroke="var(--bz-primary,#09555B)" stroke-width="2.4"/>` | nothing here yet; add the first |
| `cleared` | `<path d="M88 30a6 6 0 1 1 2 4M88 26v6h6" fill="none" stroke="var(--bz-primary,#09555B)" stroke-width="2.4"/>` | you emptied this; undo exists |
| `no-match` | `<path d="M90 26l8 8M98 26l-8 8" fill="none" stroke="var(--bz-text-muted,#4C5A50)" stroke-width="2.4"/>` | constraint excluded everything |
| `unavailable` | `<path d="M90 24v12M98 24v12" fill="none" stroke="var(--bz-text-muted,#4C5A50)" stroke-width="2.4"/>` | paused / not offered right now |
| `gated` | `<path d="M89 30v-3a5 5 0 0 1 10 0v3M87 30h14v9H87Z" fill="none" stroke="var(--bz-text-muted,#4C5A50)" stroke-width="2.4"/>` | sign-in or permission unlocks it |
| `error` | `<path d="M94 22l8 14H86Z" fill="none" stroke="var(--bz-text-muted,#4C5A50)" stroke-width="2.4"/><circle cx="94" cy="32" r="1.6" fill="var(--bz-text-muted,#4C5A50)" stroke="none"/>` | state unknown; retry, not emptiness |

Rules:

- `first-run` vs `cleared` is the pair that must never blur: first-run
  copy invites creation ("Your cart is empty" + browse primary);
  cleared copy acknowledges the user's action and offers undo first
  ("Cart cleared" + undo primary, browse secondary). Same scene, plus
  badge vs undo badge, different heading — never the same heading.
- Applicability: `no-match` only on search/filter (and wishlist search);
  `gated` only where a guest path was already offered and refused by
  policy, never as a sign-in wall where guest browsing exists;
  `unavailable` for region/service pauses; `error` on any kind, but
  only with unknown-state copy and retry (law 6). Invalid kind/reason
  pairs fall back to `generic` kind + `first-run` copy, never a blank.
- The badge is detail-layer at sm: hidden with `.bz-scene-detail`
  rules (applier adds the class to badge elements). At sm the heading
  alone distinguishes reasons, which it must do anyway.
- Badge glyphs are core-icon geometry at badge scale (plus, undo arc,
  cross, pause bars, lock, warning triangle — semantic shapes per icon
  spec section 11). No badge is ever dashed, coloured semantically, or
  animated. No draw-on, no float, no pulse (motion law).

## 6. Accessibility contract

- Scene wrapper: `aria-hidden="true" focusable="false"` always. The
  heading (host-configured level, default h2) states the empty fact;
  the cause sentence and CTA labels carry reason and recovery. A
  screen-reader user gets the full state with zero scene exposure.
- Live announcement is opt-in per research integration: when emptiness
  results from a user action (cleared, filter applied), the host may
  announce the heading via a polite status region; first-run page
  loads never announce. The scene itself is never in a live region.
- Forced-colors: token fills map to system colours by the token layer;
  `forced-color-adjust: none` on the scene is banned. Silhouette +
  dashed/solid distinction must survive forced-colors — it does,
  because it never depended on hue.
- Contrast: scene strokes are decorative (heading carries meaning), so
  no text-contrast requirement applies; still, `--bz-primary` and
  `--bz-border-strong` both pass 3:1 on `--bz-primary-soft` and
  `--bz-surface` in light theme, and token dark values preserve the
  pairing. Do not weaken tokens to make scenes "softer".

## 7. Manifest and byte budgets

One manifest entry per scene (icon spec 6.2 format: key, namespace
`empty`, viewBox `0 0 120 120`, rtl flag, normalised markup, sha256,
usedBy). Budgets are hard caps on the normalised body markup (wrapper
excluded), uncompressed UTF-8; gzip will land far below. A scene over
budget is redrawn simpler, never minified by hand into unreadable path
data. Badge delta (scaffold + glyph) budget: 320 bytes, shared.

| Key | Elements | Detail elements | Dashed element | RTL | Byte budget |
|---|---|---|---|---|---|
| `empty-cart` | 7 | 2 | parcel rect | flip | 950 |
| `empty-search` | 6 | 1 | inner circle | keep | 900 |
| `empty-filter` | 5 | 2 | drop circle | keep | 850 |
| `empty-wishlist` | 4 | 1 | inner heart | keep | 800 |
| `empty-orders` | 6 | 2 | label rect | keep | 950 |
| `empty-inbox` | 5 | 1 | letter rect | keep | 850 |
| **Total A** | **33** | **9** | 6 (one each) | 1 flip / 5 keep | **5300** |

Element count includes the shared arch and wave. `bz-empty-state`
embeds all 11 scenes (A + B) as one frozen map; per-component subsets
do not apply because the kind is host-chosen at runtime. Drift check:
hash of each embedded body must match the manifest, same CI gate as
core icons.

## 8. Applier checklist

1. Copy bodies byte-exact from section 3; wrapper from section 3 head;
   badge only from section 5, only when reason is not the kind's
   default presentation.
2. Grep gates: zero emoji codepoints; no `<text`, `gradient`, `filter`,
   `opacity` in scene markup; `stroke-width` only `3.2`/`2.4`;
   `stroke-dasharray` only `6 5`, exactly once per scene body;
   `--bz-accent` absent from scenes A; raw hex only as the section 2
   fallbacks.
3. Render all 6 at sm/md/lg, light and dark, greyscale: silhouette
   nameable, dashed element reads as missing, detail layer hides at
   sm, badge hides at sm, no layout shift on kind swap.
4. `dir=rtl`: `empty-cart` flips, the other five do not; search handle
   stays bottom-right in both directions.
5. Screen reader pass: scene silent, heading + cause + CTAs complete;
   cleared announces only when host opted in.
6. Manifest entries added with hashes; drift check green; byte budgets
   in section 7 verified by script, not by eye.
