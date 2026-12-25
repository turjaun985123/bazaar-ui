# BazaarUI — Icon Manifest and Contact-Sheet System

Seat 23, Phase 2 design. Design spec only; appliers implement from this
file. Grounding: `icon-geometry-logo.md` (seat 12) sections 5–8 and 11
(manifest, embedding, RTL registry, generic fallback, silhouette law),
`research-integration.md` iconography and verification directives
(key-only attributes, unknown-key generic fallback, canonical manifest
with hash drift check, contact sheet generated from the manifest at
multiple sizes in light/dark, RTL pairs and forced-colors, screenshotted
into a CI artifact and never committed), and the seat map in
`seat-ledger.md` (seats 13–22 deliver the glyphs; this seat delivers the
registry that binds them).

## 0. Law (restated, non-negotiable)

1. Zero emoji, zero icon fonts, zero external icon libraries, zero image
   icons. Every glyph is hand-built inline SVG in the seat 12 geometry
   language.
2. Hosts pass icon **keys only** (`icon="cart"`, `kind="cat-grocery"`).
   Never path data, never SVG markup, never icon URLs. An unknown,
   empty, or malformed key renders the `generic` fallback (seat 12
   section 8) — never nothing, never a broken box.
3. One canonical manifest is the source of truth. Each component embeds
   only its own subset; duplication across components is expected and
   correct; drift between copies is a CI failure.
4. The contact sheet is generated from the manifest. A hand-maintained
   icon list anywhere — showcase, README, validator — is a defect.
5. Icons are decorative by default (`aria-hidden="true"
   focusable="false"`); the accessible name lives on the control or in
   the paired visible word (section 3.4). An icon is never the only
   carrier of meaning where Phase 1 requires a word.

## 1. Manifest location and format (final)

**Location: `showcase/icon-manifest.js`** — a showcase data module,
sibling to `showcase/registry.js`, same conventions (plain ES module,
zero dependencies, no build step).

Why there, and not elsewhere:

- The showcase Foundations icon page (section 7) imports it directly;
  no second copy for display.
- `tools/validate.mjs` imports it for drift/geometry checks; tools may
  import showcase data, components may not import anything.
- It is **not** under `components/`: nothing in the manifest may become
  a runtime dependency of a single-file component. Components embed
  copied subsets (section 8); the manifest is authoring/CI/showcase
  infrastructure only.
- It is a `.js` module, not JSON: entries carry long SVG body strings
  that reviewers must read and diff, comments can record per-key design
  decisions (allowlist, RTL) beside the entry, and both consumers
  (showcase, validator) are already JS. JSON would force a fetch or a
  build step in the showcase.

**Format:** one exported frozen array, entries sorted by namespace
(core, cat, pay, empty, prod) then key ascending — sort order is
validator-enforced so diffs stay minimal and merge conflicts localise.

```js
/**
 * BazaarUI canonical icon manifest. Source of truth for every icon key.
 * Components embed copied subsets; tools/validate.mjs hash-checks every
 * embedded copy against this file. Edit glyphs here first, then re-copy
 * (docs/redesign/design/icon-manifest-contact-sheet.md section 8).
 */
export const ICON_MANIFEST = Object.freeze([
  Object.freeze({
    key: 'cart',
    namespace: 'core',
    viewBox: '0 0 24 24',
    body: '<path d="M3.2 4.2h2.1l1.5 10.6a2 2 0 0 0 2 1.7h8.4a2 2 0 0 0 2-1.6L20.8 7.4H6.2"/><circle cx="9.8" cy="20.3" r="1.35" fill="currentColor" stroke="none"/><circle cx="17.4" cy="20.3" r="1.35" fill="currentColor" stroke="none"/>',
    sha256: '<64 hex chars, section 4>',
    filled: 'dot-detail',
    rtl: 'flip',
    labelPairing: 'control-label',
    keyline: 'landscape',
    seat: 13,
    pair: 'cart-fill',
    synonyms: ['basket', 'trolley', 'bag'],
    usedBy: ['market-header', 'mobile-bottom-nav', 'cart-drawer'],
  }),
  // ...
]);
```

Derived exports (computed in the module, never hand-maintained):
`ICON_KEYS` (Set of keys), `ICON_BY_KEY` (Map), `ICON_FLIP_KEYS`
(Set where `rtl: 'flip'`). The validator and showcase consume these;
nobody re-derives them elsewhere.

The logo mark (seat 12 section 10) is **not** a manifest entry: it is
not a key, hosts cannot request it, and its 32 viewBox and two-tone
variant break icon rules by design. The contact sheet shows it in a
separate brand strip (section 6.7) sourced from the header component,
with no copy-key affordance.

## 2. Entry schema

Every entry has exactly these fields; the validator rejects unknown or
missing fields (closed schema, so the manifest cannot accrete drift).

| Field | Type | Rule |
|---|---|---|
| `key` | string | Seat 12 grammar: `^(cat-\|pay-\|empty-\|prod-)?[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*(-fill)?$`. Unique. Names the glyph, not the action. No aliases. |
| `namespace` | enum | `core` \| `cat` \| `pay` \| `empty` \| `prod`. Must agree with the key prefix (absent prefix = `core`). |
| `viewBox` | string | Fixed per namespace: core/cat/pay `0 0 24 24`; empty `0 0 120 120`; prod `0 0 240 240`. No other value, ever. |
| `body` | string | Inner SVG only, no `<svg>` wrapper (wrapper is generated by the embedding helper so stroke law cannot drift). Canonical authored form per section 4.1. |
| `sha256` | string | 64 lowercase hex. Hash of viewBox + normalised body (section 4.2). Recomputed by tool, never typed by hand. |
| `filled` | enum | Section 3.1. |
| `rtl` | enum | `flip` \| `keep`. Section 3.2. No entry merges undecided. |
| `labelPairing` | enum | Section 3.4. |
| `keyline` | enum | `square` \| `circle` \| `landscape` \| `portrait` \| `diamond` \| `freeform` \| `scene` (empty/prod). From seat 12 section 2; drives contact-sheet keyline overlay. |
| `seat` | integer | Delivering Phase 2 seat (13–22; `generic` = 12). Provenance for review routing. |
| `pair` | string \| null | For allowlisted outline keys, the `-fill` counterpart key; for `-fill` keys, the outline key; otherwise `null`. Must be reciprocal. |
| `synonyms` | string[] | Showcase search only (section 6.5). Lowercase words, including Bangla/Banglish terms where natural. **Not** aliases: a synonym is never a valid attribute value. |
| `usedBy` | string[] | Component file basenames (no extension) embedding this key, sorted. Bidirectionally checked (section 5.3). Empty only for showcase-only entries, which must say so via `usedBy: []` plus a comment. |

Deliberately absent: colour (always `currentColor` in core/cat/pay;
scene palette tokens in empty/prod per their seats), size (the size
scale is global, seat 12 section 4), stroke width (1.8, in the wrapper),
accessible name (lives on the control, section 3.4).

### 3.1 `filled` values

| Value | Meaning |
|---|---|
| `outline` | Stroke-only glyph, wrapper `fill="none"` stands. The default voice. |
| `dot-detail` | Outline glyph with filled dot details only (r 1.3–1.5, `fill="currentColor" stroke="none"`): cart wheels, info dot, ellipsis. Seat 12 section 5.2. |
| `fill-variant` | A `-fill` entry: same outer silhouette `d` as its `pair`, `fill="currentColor"` on the path(s), interior detail deleted or knocked out evenodd. Only the seat 12 section 5.1 allowlist may have one. |
| `semantic-filled` | Filled by construction as a status shape (`error-disc`); no outline counterpart, no `-fill` suffix. Closed list, design decision to extend. |
| `scene` | empty/prod illustration: flat token fills permitted under those seats' palette rules; never `currentColor`-only, never gradients/filters/text. |

### 3.2 `rtl` values

`flip` = helper emits `data-flip`; CSS `[dir="rtl"] .bz-icon[data-flip]
{ transform: scaleX(-1); }` mirrors it. `keep` = never mirrored.
Mirrored path data is banned; direction is this registry property only.
Classification law is seat 12 section 6.3: reading-direction and
travel-motion glyphs flip; symmetric glyphs, search, clock/time, media
transport, check/star/heart/home/user/bell/pin/calendar/phone, all
`cat-`/`pay-` marks, and anything carrying digits or taka keep.
`-fill` entries inherit their pair's value; the validator enforces it.

### 3.3 Key grammar notes

- `-fill` is a suffix on the full key (`heart-fill`), core namespace
  only. There is no `cat-*-fill` or `pay-*-fill`.
- Direction words appear in names only for inherently directional
  glyphs (`arrow-left`, `chevron-down`); RTL is registry-driven, never
  new keys.
- `generic` is a reserved core key (the fallback). Hosts must not pass
  it deliberately; components must embed it (section 8).

### 3.4 `labelPairing` values

| Value | Contract |
|---|---|
| `control-label` | Decorative beside a visible label or inside a control with an accessible name (visible text or visually-hidden span). Icon-only controls still carry the name; the icon itself stays `aria-hidden`. |
| `visible-word` | A visible word must accompany the icon on the surface: category names, payment method names, semantic status words, rating value text. Icon + word, never icon alone, never colour alone. |
| `scene-copy` | empty- scenes: heading + one-sentence cause/value + actions per the Phase 1 four-slot formula; scene itself decorative (`aria-hidden`). |
| `art-disclosure` | prod- art: decorative beside an adjacent product name; informative only in gallery, with illustration-of disclosure text. Never presented as a photograph. |

## 4. Body canonical form and sha256 normalisation

### 4.1 Canonical authored form (what seats 13–22 deliver)

1. Elements only from the allowlist: `path`, `circle`, `rect`, `line`,
   `polyline`, `polygon`, `ellipse`. Core/cat/pay in practice use
   `path` + `circle` (+ rare `rect`); anything else needs a comment.
2. Attributes in authored order, double-quoted, single space between
   attributes, no space before `/>`, no whitespace between elements.
   Attribute order is part of the canonical form: appliers copy bodies
   byte-for-byte, so there is exactly one spelling of each glyph.
3. Numbers: at most one decimal place in core/cat/pay (two only for
   computed polygons, e.g. star); no trailing zeros (`2` not `2.0`,
   `2.5` not `2.50`); leading zero kept (`0.5` not `.5`); no `+` sign;
   no `-0`. Path `d` uses seat 12 exemplar spacing: command letters
   glued to the following number, single spaces between coordinate
   pairs, relative commands where the exemplar style uses them.
4. No `class`, `id`, `style`, `href`, event handlers, `<title>`,
   `<desc>`, `<use>`, `<text>`, `<image>`, `<foreignObject>`,
   gradients, filters, or `stroke-width` in a body (wrapper owns it;
   logo/favicon exceptions are not manifest entries). `stroke-dasharray`
   only on `generic` and dashed empty- scene elements.
5. Fill values: `currentColor` or `none` in core/cat/pay; in
   empty/prod, `var(--bz-*)` semantic tokens with literal fallbacks per
   those seats' palette rules. No hex in core/cat/pay bodies.

### 4.2 Normalisation and hash

Normalisation is applied identically to the manifest body and to every
embedded copy before hashing, so trivial whitespace accidents in a
component do not false-fail, while any real path change does:

1. Trim leading/trailing whitespace.
2. Collapse every whitespace run to one space.
3. Remove the space in ` />` -> `/>` and any space between `>` and `<`.
4. Nothing else is normalised: attribute order, number spelling, and
   command choices are significant. `M3.2 4.2` and `M3.20 4.2` hash
   differently — deliberately, because section 4.1 already fixes one
   spelling and silent respelling is how drift starts.

`sha256` = SHA-256 hex of the UTF-8 string `viewBox + "\n" + normalisedBody`.
Binding the viewBox into the hash prevents a body being transplanted
into the wrong family unnoticed. (This finalises seat 12 section 6.2's
markup-only sketch; the field is named `body`, not `markup`.)

A hash change in review is the signal that a glyph changed: the diff
must show manifest entry + every embedded copy in the same commit.

## 5. Provisional key registry (seats 13–22)

Complete provisional registry: **132 entries** — 62 core + `generic` +
12 `-fill` variants + 16 `cat-` + 6 `pay-` + 11 `empty-` + 24 `prod-`.
Counts follow Phase 1 (~62 core + 16 category + 6 payment + 11 empty)
and the product-art directive (18 category scenes + generic/no-photo +
4 gallery views). Seats 13–22 own the glyphs; if a seat's delivered
spec names a key differently, integration renames here and in that
spec in the same commit — the registry never carries two names for one
glyph. Flip classification per section 3.2. Label codes: **C** =
`control-label`, **W** = `visible-word`, **S** = `scene-copy`,
**A** = `art-disclosure`.

### 5.1 Seat 13 — core navigation/commerce (22, namespace `core`)

| Key | RTL | Filled | Label | Notes |
|---|---|---|---|---|
| `home` | keep | outline | C | `-fill` pair; bottom-nav reference set |
| `categories` | keep | outline | C | 2x2 grid glyph; `-fill` pair |
| `search` | keep | outline | C | Handle stays bottom-right in RTL |
| `cart` | flip | dot-detail | C | `-fill` pair; see ratification R1 |
| `heart` | keep | outline | C | `-fill` pair; saved = fill + token + label |
| `user` | keep | outline | C | `-fill` pair |
| `bell` | keep | outline | C | `-fill` pair; badge on wrapper, not in SVG |
| `store` | keep | outline | C | Shopfront; distinct from `home` silhouette |
| `pin` | keep | outline | C | `-fill` pair; location |
| `menu` | keep | outline | C | Three bars on whole units |
| `chevron-down` | keep | outline | C | Seat 12 exemplar coordinates |
| `chevron-up` | keep | outline | C | Rotation of chevron-down, not a redraw |
| `chevron-left` | flip | outline | C | Pair with chevron-right |
| `chevron-right` | flip | outline | C | Pair with chevron-left |
| `arrow-left` | flip | outline | C | Key names LTR direction |
| `arrow-right` | flip | outline | C | Key names LTR direction |
| `arrow-up` | keep | outline | C | Vertical axis never mirrors |
| `arrow-down` | keep | outline | C | Vertical axis never mirrors |
| `back` | flip | outline | C | Return-arrow glyph, distinct from `arrow-left` |
| `external` | flip | outline | C | Arrow exits toward reading-end top corner |
| `filter` | keep | outline | C | Funnel; distinct from `sort` |
| `sort` | keep | outline | C | Up/down pair, symmetric about x=12 |

### 5.2 Seat 14 — core actions (20, namespace `core`)

| Key | RTL | Filled | Label | Notes |
|---|---|---|---|---|
| `plus` | keep | outline | C | Stepper/add; never ASCII `+` as content |
| `minus` | keep | outline | C | Stepper; never ASCII `-` as content |
| `check` | keep | outline | C | Bare check; disc form is seat 15 |
| `close` | keep | outline | C | Cross; distinct from `error-disc` |
| `edit` | keep | outline | C | Pencil diagonal, fixed pictogram |
| `trash` | keep | outline | C | Delete; always paired with undo or confirm |
| `share-forward` | flip | outline | C | Directional share arrow; see R4 |
| `copy` | keep | outline | C | Overlapping documents |
| `download` | keep | outline | C | Arrow into tray, vertical |
| `upload` | keep | outline | C | Arrow out of tray, vertical |
| `eye` | keep | outline | C | Show password / preview |
| `eye-off` | keep | outline | C | Slash break exactly 2.2 units |
| `lock` | keep | outline | C | Secure/checkout; word carries the claim |
| `refresh` | keep | outline | C | Clockwise arc; time direction is physical |
| `undo` | flip | outline | C | Pair with redo |
| `redo` | flip | outline | C | Pair with undo |
| `send` | flip | outline | C | Paper plane travels reading-forward |
| `reply` | flip | outline | C | Answer arrow |
| `logout` | flip | outline | C | Exits toward reading-end |
| `login` | flip | outline | C | Enters from reading-start |

### 5.3 Seat 15 — status/feedback and commerce support (20, namespace `core`)

| Key | RTL | Filled | Label | Notes |
|---|---|---|---|---|
| `bookmark` | keep | outline | C | `-fill` pair; distinct from `heart` silhouette |
| `star` | keep | outline | W | `-fill` pair; rating value always text too |
| `info` | keep | dot-detail | W | `i` in outlined circle; semantic shape fixed |
| `check-disc` | keep | outline | W | Success shape; `-fill` pair is the filled disc |
| `warning-triangle` | keep | outline | W | Warning shape; `-fill` pair |
| `error-disc` | keep | semantic-filled | W | Cross in filled disc; see R3 |
| `help` | keep | outline | C | Question in circle; distinct from `info` |
| `clock` | keep | outline | C | Hands fixed; never mirrors |
| `calendar` | keep | outline | C | Date/delivery slot |
| `truck` | flip | outline | C | Delivery motion travels reading-forward |
| `package` | keep | outline | C | Parcel/order; distinct from `store` |
| `shield-check` | keep | outline | W | Trust claim; word carries guarantor/scope |
| `phone` | keep | outline | C | Handset is a fixed pictogram |
| `play` | keep | outline | C | Media transport keeps LTR; `-fill` pair |
| `more-horizontal` | keep | dot-detail | C | Overflow; three r1.5 dots |
| `coupon` | keep | outline | C | Ticket with perforation; distinct from `tag` |
| `receipt` | keep | outline | C | Portrait keyline, serration pitch >= 3.6 |
| `tag` | keep | outline | C | Price tag; hole counter >= 3.2 |
| `bolt` | keep | outline | W | Flash sale; word + countdown carry meaning |
| `chat` | keep | outline | C | Bubble, tail fixed; support/Q&A |

Plus the reserved fallback, delivered by seat 12, embedded everywhere
a key is accepted: `generic` — core, keep, dot-detail, C (never
deliberately labelled; its appearance in the showcase is a bug signal).

Known gaps against seat 12's flip list, for integration to ratify or
swap in: no `list`/`list-indent`/`list-outdent`, `settings`/`sliders`,
`more-vertical`, `mail`, or `percent` key in the 62. `filter` covers
the sliders role; percent is text. If a component seat (25–72) proves
a need, it swaps against the least-used core key or the core count
grows by recorded decision — it does not silently add a 63rd glyph.

### 5.4 Seats 16–17 — category (16, namespace `cat`, all keep, label W)

Seat 16 (A): `cat-grocery`, `cat-fashion`, `cat-electronics`,
`cat-home-living`, `cat-beauty`, `cat-health`, `cat-baby-kids`,
`cat-sports`.
Seat 17 (B): `cat-books-media`, `cat-automotive`, `cat-pets`,
`cat-toys-games`, `cat-furniture`, `cat-appliances`, `cat-jewellery`,
`cat-office`.

All `filled: outline` (dot-detail only where the seat spec lists it),
24 viewBox, category tint is a tile surface token — never icon colour.
There is no `cat-all`: the rail's "All" entry uses core `categories`.
Category name is always visible text beside the glyph (label W);
tint never encodes the category.

### 5.5 Seat 18 — payment (6, namespace `pay`, all keep, label W)

`pay-cash`, `pay-card`, `pay-mobile-banking`, `pay-bank`, `pay-wallet`,
`pay-cod`.

Generic marks only: no brand letters, no brand colours, no taka glyph
inside the icon (amounts are text). `pay-cash` (notes/coins in hand or
stack) vs `pay-cod` (parcel + cash exchange) must differ in silhouette,
not detail. Method name and fee/total are always visible text; the
mark never identifies a provider alone.

### 5.6 Seats 19–20 — empty-state scenes (11, namespace `empty`, all keep, label S)

Seat 19 (A): `empty-cart`, `empty-search`, `empty-wishlist`,
`empty-orders`, `empty-notifications`, `empty-reviews`.
Seat 20 (B): `empty-address`, `empty-coupon`, `empty-connection`,
`empty-category`, `empty-generic`.

120 viewBox, `filled: scene`, built from core-icon geometry scaled,
dashed = missing thing or add-new affordance. Scenes never flip as a
whole; any directional element inside is authored neutrally. Selected
by `kind`/`reason` enum on the empty-state component, never by a host
icon attribute.

### 5.7 Seat 21 — product art (24, namespace `prod`, all keep, label A)

18 category scenes mirroring section 5.4 plus two:
`prod-grocery`, `prod-fashion`, `prod-electronics`, `prod-home-living`,
`prod-beauty`, `prod-health`, `prod-baby-kids`, `prod-sports`,
`prod-books-media`, `prod-automotive`, `prod-pets`, `prod-toys-games`,
`prod-furniture`, `prod-appliances`, `prod-jewellery`, `prod-office`,
`prod-handmade`, `prod-seasonal`.
Fallbacks: `prod-generic`, `prod-no-photo`.
Gallery views: `prod-gallery-front`, `prod-gallery-side`,
`prod-gallery-detail`, `prod-gallery-scale`.

240 viewBox, square, `filled: scene`, arch-stage signature, flat fills,
no text/gradient/filter/brand marks in art, marigold never a product
fill. Unknown `prod-` key falls back to `prod-generic` (not core
`generic` — wrong family, wrong viewBox); the embedding component
declares that fallback explicitly.

### 5.8 Seat 22 — filled variants (12, namespace `core`, label as pair)

`home-fill` (keep), `categories-fill` (keep), `cart-fill` (flip),
`heart-fill` (keep), `bookmark-fill` (keep), `bell-fill` (keep),
`star-fill` (keep), `pin-fill` (keep), `user-fill` (keep),
`check-disc-fill` (keep), `warning-triangle-fill` (keep),
`play-fill` (keep).

Exactly the seat 12 section 5.1 allowlist; `filled: fill-variant`;
`pair` points at the outline key and vice versa. Fill means selected /
active / saved, always with a second cue (pill, weight, label, saved
token). `star-fill` keeps the 1.8 stroke in a darker marigold-adjacent
token meeting 3:1; fractional rating clips the same path.

## 6. Validator rules (icon slice of `tools/validate.mjs`)

All rules are hard failures unless marked warning. The validator
imports `showcase/icon-manifest.js`; it never parses this spec.

### 6.1 Manifest self-checks

- Closed schema (section 2); key grammar; namespace/prefix agreement;
  viewBox per namespace; entries sorted namespace-then-key; no
  duplicate keys.
- `sha256` recomputes from viewBox + normalised body (section 4.2).
- `pair` reciprocity; `-fill` keys only on the allowlist; `rtl` of a
  `-fill` equals its pair; `filled` consistent with suffix
  (`-fill` <=> `fill-variant`).
- No two entries share a normalised body hash unless they are a
  declared outline/fill pair sharing a silhouette path by construction
  (bodies still differ by fill attributes) — a duplicate body under two
  keys is an undeclared alias and fails.
- Every entry has a decided `rtl` and `labelPairing`; `synonyms`
  lowercase, no synonym equal to any real key.

### 6.2 Geometry checks (per body, parsed as an SVG fragment)

- Element/attribute allowlist (section 4.1); banned elements and
  attributes fail, including `text`, `image`, `foreignObject`,
  gradients, filters, `use`, `href`, `style`, `class`, `id`, handlers.
- Core/cat/pay: no `stroke-width` in body (wrapper owns 1.8); fills
  only `currentColor`/`none`; no hex; at most 5 elements (at most 3
  for keys documented as used at 14px: chevrons, check, plus, star,
  heart); dot-detail circles r 1.3–1.5 with `stroke="none"`;
  `stroke-dasharray` only on `generic`.
- Coordinates within the family canvas (core/cat/pay painted extent
  inside 1.6..22.4 per seat 12 section 1, checked on centre-line
  coordinates plus 0.9 stroke allowance); number spelling per
  section 4.1 rule 3.
- empty/prod: token fills only (`var(--bz-*)` with fallback), no
  text/gradient/filter, per-scene byte cap from those seats' specs.
- Wrapper conformance is checked where wrappers are generated: the
  embedding helper shape (section 8) is matched structurally in each
  component — `viewBox` per family, `stroke-width="1.8"`, round caps
  and joins, `fill="none"` on the root, `aria-hidden="true"`,
  `focusable="false"`, sizes only from the 14/16/18/20/22/24/28/32
  scale (literal arguments only, never host-supplied numbers).

### 6.3 Drift and embedding checks

- Extract every embedded icon map from every component (the frozen
  `ICONS` subset, plus `SCENES`/`ART` maps for empty/prod where a
  component embeds those families). Extraction is by parsing the
  module and reading the frozen object literal — never by regex over
  path data.
- Each embedded key must exist in the manifest; its normalised body
  hash must equal the manifest `sha256`; the component must appear in
  the entry's `usedBy`, and every `usedBy` component must embed the
  key (bidirectional — stale `usedBy` fails just as missing does).
- Embedded `ICON_FLIP` set must equal the manifest flip subset for the
  embedded keys: no missing flip, no extra flip.
- **Unused embedded icon fails:** an embedded key (other than
  `generic`) with no reference in the component — attribute enum,
  kind map, default, or render path — is dead weight in a size-budgeted
  file and fails. Dynamic key selection must go through a declared
  closed map in the component so references are statically visible;
  string concatenation building keys is banned.
- **Manifest key used nowhere:** warning during Phase 3 migration,
  hard failure once integration declares the registry final, except
  entries commented showcase-only. This is how the 62-key core stays
  honest.
- Every component accepting an icon key embeds `generic`; every
  component embedding `prod-` keys embeds `prod-generic`.

### 6.4 Key-usage checks outside components

- Icon-key attributes and fields in component defaults, showcase demo
  data, registry snippets, and README examples must be manifest keys
  (and within the component's documented closed set where one exists).
  Raw SVG, emoji, or a non-key string in an icon-typed field fails.
  Synonyms fail here too — they are search terms, not keys.
- The shared emoji/text-glyph scanner (Phase 1 verification directive)
  covers the manifest file itself: bodies and synonyms are scanned
  like any product file.
- Runtime fallback is exercised in browser-check: a bogus key on a
  representative component renders `generic`, console clean.

## 7. Contact-sheet page design

### 7.1 Route and generation

Foundations route `#/foundations/icons` in the showcase shell
(Phase 1 showcase IA: Foundations holds tokens, icons contact sheet
from manifest, typography, colour, motion, accessibility,
localisation, honesty). The page module dynamically imports
`showcase/icon-manifest.js` only when the route mounts, keeping the
manifest's bytes out of the shell/index budget. Every card, count, and
filter option is derived from `ICON_MANIFEST` at render; adding a
manifest entry adds its card with zero page edits. Legacy anchor
`#icons` aliases to the route.

Query state lives in the hash query (`#/foundations/icons?q=cart&ns=core&size=18&mode=dark`)
so a filtered view is linkable and screenshot cells are reproducible.

### 7.2 Page anatomy

1. **Header band:** title "Icons", one-line law (key-based, custom
   inline SVG, zero emoji), live counts computed from the manifest
   (total, per namespace, flip count, fill-variant count), and the
   manifest path. Counts are rendered from data, never typed.
2. **Toolbar (sticky):** search input, namespace filter chips
   (All/Core/Category/Payment/Empty/Product art/Filled), RTL filter
   (All/Flip/Keep), size selector (14/16/18/20/22/24/28/32), surface
   mode (Light/Dark/Split), greyscale toggle, naming-test button.
   All controls 44px floor, labelled, keyboard-operable; state in URL.
3. **Grid:** one card per entry, grouped by namespace with section
   headings in manifest order. Empty/prod cards are wider (scene
   aspect) but follow the same anatomy.
4. **Detail panel:** selecting a card (click or Enter) opens a panel
   (side sheet on desktop, full sheet on mobile) with the full entry:
   large specimen with keyline/live-area overlay toggle, all sizes
   14–32 in a row, light and dark specimens, RTL pair, forced-colors
   simulation, `usedBy` component links, pair link (outline <-> fill),
   sha256 (truncated, full on copy), and copy-key button.

### 7.3 Card anatomy

- Specimen area: icon centred at the selected size on the selected
  surface; Split mode shows light left half / dark right half of the
  same card so one screenshot judges both. A size strip under the
  specimen shows 14/18/24/32 mini-specimens always, so the 14px squint
  test is visible without changing the global size.
- Key in monospace text (the copyable identifier), namespace chip,
  `flip`/`keep` chip, `fill` chip where applicable, label-pairing
  code in the detail panel only (card stays scannable).
- Copy-key button (44px target, `copy` icon + "Copy key" text):
  copies the key string only — never SVG markup, so the sheet cannot
  become a path-data distribution channel that bypasses the manifest.
  Clipboard API with a select-and-copy fallback; success announced via
  a polite live region ("Copied cart") and a transient check state on
  the button. No toast stack dependency.
- Cards are not links; the whole card is not clickable (copy button and
  detail button are the two explicit actions, both labelled with the
  key for screen readers: "Copy key cart", "Details for cart").

### 7.4 RTL pairs

Every `flip` card shows an LTR/RTL pair in its detail panel and, when
the RTL filter is set to Flip, inline on the card: same glyph rendered
normally and inside a `dir="rtl"` container with `data-flip` applied,
captioned LTR / RTL. `keep` cards in the detail panel show the pair
too, proving non-flip (search, clock, play are the reference cases).
The pair is rendered by the same helper contract components use, so
the sheet tests the real mechanism, not a CSS trick local to the page.

### 7.5 Forced-colors

A web page cannot force `forced-colors` on itself; the design is
honest about the two layers:

- **In-page simulation panel** (detail view + a Foundations strip
  showing the semantic set): specimens on `Canvas` with `CanvasText`
  strokes, selected state in `Highlight`/`HighlightText`, disabled in
  `GrayText`, labelled "simulation — system colours, not proof".
  Icons inherit via `currentColor`; `forced-color-adjust: none` is
  banned on icons (swatch/product-art exception does not apply here).
- **Proof layer:** CI browser-check runs the contact-sheet route under
  Playwright forced-colors emulation and screenshots it into the
  artifact (never committed), per the Phase 1 verification directive.
  The sheet must render fully under emulation with no page-level
  opt-outs; that screenshot, not the simulation, is the evidence.

### 7.6 Greyscale naming test

A mode, not a filter accident: "Start naming test" hides all keys,
chips, and copy buttons, applies greyscale to specimens, shuffles card
order with a seed shown in the URL (reproducible for review), and
renders at 18px black-on-white (the seat 12 section 11 conditions).
Each card gains a text input ("Name this icon"); submitting reveals
correct/incorrect per card with the real key, and a summary counts
exact-key matches. Synonyms are accepted as "recognised, wrong key"
and reported separately — the test measures both silhouette clarity
and key vocabulary. Keyboard-first: inputs in tab order, Enter checks
one, "Reveal all" ends the test. Results are local only; nothing is
stored or sent. The same mode at 14px is the squint-test variant
(size selector stays live during the test).

CVD simulation (deuteranopia/protanopia/tritanopia) is a CI screenshot
pass over this route (seat 12 section 11), not an in-page filter the
owner must trust; the greyscale toggle in the toolbar is for quick
silhouette checks outside test mode.

### 7.7 Brand strip

Below the grid, a separate "Logo mark" strip shows the seat 12 mark
(monochrome, two-tone, reversed, favicon cut at 16/32) with clear-space
diagram and misuse list summary. No copy-key, no manifest entry; the
strip exists so reviewers judge mark and icons as one family.

### 7.8 Foundations integration

- Foundations index lists Icons with its computed entry count and
  links the route; sibling Foundations pages (colour, typography)
  cross-link where they reference icon tokens (marigold star rule,
  semantic shapes).
- Component detail pages link each documented icon key to
  `#/foundations/icons?q=<key>`; the sheet's `usedBy` links back to
  component detail routes. Both directions generated from data
  (registry + manifest), so neither can rot silently — validator
  checks `usedBy` tags exist in the registry.
- Global showcase toggles (theme system/light/dark, language,
  numerals, RTL test mode, motion) apply to the sheet chrome; the
  sheet's own Light/Dark/Split specimen control is independent, so
  specimens can be judged against the opposite theme. RTL test mode
  flips the whole page; per-card RTL pairs remain correct inside it.
- Performance: manifest import is route-lazy; cards use
  `content-visibility` for off-screen groups; search/filter re-renders
  the grid only, preserving toolbar focus and scroll position.

## 8. Applier embedding workflow

For each component, in one commit per component (or one consolidated
commit per applier seat, per workspace push law):

1. **Declare the closed key set** the component accepts (from its
   design spec, seats 25–72). If a needed glyph is not in the
   registry, stop: that is a registry change (step 7), not a local
   invention.
2. **Copy bodies byte-for-byte** from `showcase/icon-manifest.js`
   into the component's frozen subset map near the top of the file,
   with the seat 12 section 7 comment. Map names: `ICONS` for
   core/cat/pay (24 viewBox), `SCENES` for empty, `ART` for prod —
   one map per family so the wrapper viewBox is never per-entry data.
3. **Copy the helper** exactly as seat 12 section 7 (one per family
   the component embeds; empty/prod helpers take their viewBox and
   scene sizing from their seats' specs). `ICON_FLIP` subset lists
   exactly the embedded flip keys.
4. **Always embed `generic`** in `ICONS` if the component accepts any
   key; embed `prod-generic` if it embeds `prod-` keys. Unknown key
   renders the fallback; test with a bogus key.
5. **Update `usedBy`** in the manifest for every key added or removed,
   same commit. Sort order maintained.
6. **Verify:** validator drift/geometry/key-usage checks green;
   component rendered at 14 and 32, light and dark, greyscale;
   `dir=rtl` spot-check flip vs keep; bogus-key fallback; emoji scan
   clean. Report counts (keys embedded, bytes added) with the verdict.
7. **Adding a new key** (registry change): design decision recorded
   first — glyph per seat 12 geometry, key name, namespace, `rtl`
   classification, allowlist decision if `-fill`, label pairing,
   synonyms — then manifest entry + embedded copies + `usedBy` +
   contact sheet (automatic) in one commit. The hash is generated by
   the manifest tool (`node tools/icon-manifest.mjs --write` recomputes
   `sha256` fields; `--check` is what CI runs) — an applier seat
   builds that tool from this spec; hand-typed hashes fail review.
8. **Changing a glyph:** edit the manifest body, run `--write`,
   re-copy into every `usedBy` component, same commit. The sha256
   diff across all copies is the review signal. **Renaming a key** is
   a breaking API change: migration table entry, no alias shim, old
   key removed from manifest and components together.

What appliers never do: author path data inside a component, import
the manifest into a component, accept host SVG/URLs, add a sprite or
`<use>` sharing, recolour an icon outside `currentColor`, or ship an
embedded key the component does not reference.

## 9. Ratifications needed at integration

- **R1 — `cart` RTL:** seat 12 section 6.3 classifies `cart` as flip
  (trolley travels reading-forward); the Phase 1 RTL directive says
  cart never flips. This registry follows seat 12 (newer, icon-owned
  spec) and flags it: integration ratifies one, and the loser text is
  corrected. `cart-fill` follows the decision.
- **R2 — grid key name:** seat 12 allowlist says `categories`, its
  co-occurrence rule says `categories-grid`. Registry uses
  `categories` (glyph-as-destination, matches bottom-nav label);
  `categories-grid` must not survive as an alias anywhere.
- **R3 — `error-disc` filled:** semantic danger shape is filled by
  construction but absent from the `-fill` allowlist; registry models
  it as `semantic-filled` with no outline pair. If seat 15 delivers an
  outline error disc instead, it joins the allowlist by decision and
  gains `error-disc-fill`.
- **R4 — share naming:** seat 12 flip list names `share-forward`;
  registry carries that as the only share glyph. If seat 14 delivers a
  tray-and-up-arrow share (keep), the key becomes `share`, rtl keep,
  and seat 12's list is corrected — one glyph, one key either way.
- **R5 — core count:** 62 base keys is a cap, not a quota. The known
  gaps in section 5.3 are the swap candidates if component seats prove
  a need; growth past 62 needs a recorded decision with byte cost.

## 10. Acceptance checklist (for the applier/integration seats)

1. `showcase/icon-manifest.js` exists, 132 entries (or ratified
   count), closed schema, sorted, hashes recompute.
2. Validator: geometry, drift (bidirectional `usedBy`), flip-subset,
   unused-embedded, key-usage, and emoji checks green in CI.
3. Contact sheet at `#/foundations/icons` renders every entry from
   the manifest: sizes 14–32, light/dark/split, RTL pairs,
   forced-colors simulation labelled as such, search/filter,
   copy-key, greyscale naming test; CI screenshots include dark,
   RTL, forced-colors emulation, and CVD simulations, artifact-only.
4. Bogus key renders `generic` in a component and never appears on
   the sheet as a real card state.
5. No component imports the manifest; each embeds only its subset;
   single-file proof passes with icons intact.
