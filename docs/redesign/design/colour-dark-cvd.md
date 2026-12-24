# BazaarUI redesign — dark-theme colour tokens and colour-vision safety

Phase 2, seat 2 (designer). Design specification only; no product code is
changed by this file. Phase 3 appliers implement against it, GitHub Actions
CI is the only judge, and every numeric claim below is written so CI can
recompute it from the hex values alone.

Inputs: Phase 1 record `docs/redesign/research-integration.md` (contrast,
colour, dark mode, design-token architecture, colour-vision-safe palette,
verification plan) and the existing token names in the shipped components.
Seat 1 designs the light theme in parallel; section 2 states the assumed
shared names and the reconciliation gate between the two seats.

Standing law applied throughout: zero emoji; custom inline SVG icons,
stroke 1.8; no external assets or CDNs; single-file zero-dependency
components; render once, patch in place; no data defaults; colour is never
the only signal; Bangla strings for every user-facing label; RTL logical
properties; integer poisha for money; semantic tokens capped at 52 and only
semantic tokens cross into components; touch targets 44/48/52/56px.

## 1. Measurement conventions (normative)

- Lightness is CIE L\* (CIELAB, D65), written `L*`. It is never HSL/HSV
  lightness. All delta-L values in this file are differences in L\*.
- Hue is the HSV hue angle in degrees, used only to name families
  (for example "primary is bluer than success" means a larger hue angle
  toward blue and a smaller L\*).
- Contrast is the WCAG 2.2 relative-luminance ratio. Text pairs must reach
  4.5:1; large text (at least 24px, or 18.66px at weight 700) and non-text
  pairs (control boundaries, state marks, focus indicators, meaningful
  icon strokes) must reach 3:1. Disabled controls are exempt from WCAG
  contrast but not from the honesty law: a disabled option stays visible
  with its reason in `text-muted`, never hidden by low contrast alone.
- Colour difference under simulation is CIEDE2000, written `dE00`.
- Ratios in section 7 are computed from the exact hex values in section 3,
  rounded to two decimals. CI recomputes; a mismatch is a failure, not a
  rounding tolerance.
- A pair not declared in section 7 is banned. Components may not invent
  foreground/background combinations, opacity-dimmed text, or
  `color-mix` results outside the recipes in section 5.

## 2. Assumed semantic names and token budget

The 16 existing token names are kept, with no rename (Phase 1 token
architecture). Where a name was ambiguous, the assumed meaning is:

- `--bz-danger`, `--bz-success`, `--bz-warning` are the **fill** tokens of
  their families. Their text/on/tint partners are new names
  (`-text`, `on-`, `-tint`).
- `--bz-accent` is the marigold **star fill only**. It is not a general
  accent. The validator bans `--bz-accent` outside rating stars and the
  rating histogram (Phase 1: marigold rationed to stars; count badges move
  to primary fill).
- `--bz-bg` is the page background tier, distinct from `--bz-surface`
  (card tier). `--bz-surface-muted` is the muted-panel tier above surface
  in dark (see section 4 for why muted goes lighter in dark).
- New tier names assumed: `--bz-surface-inset`, `--bz-surface-raised`,
  `--bz-surface-overlay`. New role names assumed: `--bz-border-strong`,
  `--bz-focus-ring`, `--bz-focus-inner`, `--bz-scrim`, `--bz-primary-soft`,
  `--bz-primary-text`, `--bz-sale`, `--bz-on-sale`, `--bz-sale-soft`,
  `--bz-sale-text`, `--bz-saved`, `--bz-saved-soft`, `--bz-saved-text`,
  `--bz-star-edge`, `--bz-info-text`, `--bz-info-tint`, and the
  success/warning/danger `-text`/`on-`/`-tint` partners.
- Info has no fill/on tokens by design (Phase 1: info preferably has no
  separate hue; primary-soft surface plus icon). `--bz-info-text` and
  `--bz-info-tint` exist so an info banner is distinguishable from a
  primary-soft COD panel by more than its icon, but info never gets a
  filled button or badge.
- Saved has no `on-saved` token: saved never carries text on its fill.
  Count badges are primary fill with `on-primary`; the saved chip is
  `saved-soft` with `saved-text` and a filled heart.
- Category tints are **derived recipes, not semantic tokens** (section 5.2).
  They live in the category-rail alias block as private `--_cat-*` values
  selected by category key. They therefore spend zero semantic budget.

Colour spend: **41 semantic colour tokens**. The cap is 52, leaving 11
slots for the non-colour semantics owned by seats 3-6 (radius, shadow,
spacing/control-height, motion, z, font; existing `--bz-radius`,
`--bz-shadow`, `--bz-font` are inside that reserve). Colour spend is
frozen at 41: any future colour token must retire an existing one in the
same change. Primitives (`--bz-p-*`) never cross into components; each
component carries one alias block mapping these semantic names to private
`--_*` names with light literals and a dark override (section 10), and
component body CSS uses the aliases with no fallbacks.

Reconciliation gate with seat 1 (light theme): the family lightness rank
order in section 6.1 and the token names above are the contract. If seat 1
ratifies a different light rank order or a different name, the dark L\*
slots are reassigned to match before Phase 3 applies anything; CI asserts
rank-order equality between themes (section 8.4), so a silent divergence
cannot ship.

## 3. Dark semantic token table (complete)

Warm charcoal neutrals: the rice-paper neutrals of the light theme inverted
along the same warm hue (about 30-40 degrees), never blue-black. Text is
warm white, not pure white, to avoid halation on low-end panels.

### 3.1 Neutrals, borders, focus, scrim

| Token | Dark value | L\* | Role |
|---|---|---:|---|
| `--bz-surface-inset` | `#0F0E0C` | 4.0 | Wells: inputs, media placeholder, skeleton base, code/OTP cells |
| `--bz-bg` | `#171513` | 6.9 | Page background |
| `--bz-surface` | `#1E1C1A` | 10.4 | Cards, sheets at rest, list rows |
| `--bz-surface-muted` | `#272421` | 14.4 | Muted panels, chips at rest, table header, skeleton shimmer band |
| `--bz-surface-raised` | `#2E2C28` | 18.1 | Sticky header, bottom nav, popovers, raised cards |
| `--bz-surface-overlay` | `#373431` | 21.9 | Modal, drawer, menu, toast body |
| `--bz-text` | `#F7ECDE` | 93.9 | Primary text; price always this colour |
| `--bz-text-muted` | `#CDBFAC` | 78.0 | Secondary text, placeholder, disabled reason |
| `--bz-border` | `#4B463F` | 30.0 | Decorative hairlines only; never a control boundary |
| `--bz-border-strong` | `#958A7A` | 58.0 | Control boundaries, empty-star stroke, overlay edge |
| `--bz-focus-ring` | `#A2D8FF` | 84.0 | Outer focus ring (section 6.4) |
| `--bz-focus-inner` | `#0D1114` | 4.9 | Inner focus ring, adjacent to the control |
| `--bz-scrim` | `rgb(5 4 3 / 0.76)` | — | Modal/drawer scrim; alpha token, see section 4 |

### 3.2 Primary (river teal, bluer and darker than success)

| Token | Dark value | L\* | Hue | Role |
|---|---|---:|---:|---|
| `--bz-primary` | `#1DA3C2` | 62.0 | 191 | Primary CTA fill, selected fill, count badge fill |
| `--bz-primary-hover` | `#2CBADA` | 70.0 | 191 | Hover/active fill; hover goes lighter in dark |
| `--bz-on-primary` | `#04262B` | 13.1 | 188 | Text/icon on primary and primary-hover (dark ink, never white) |
| `--bz-primary-soft` | `#1E3438` | 20.1 | 189 | COD calm panel, info-adjacent panel, selected chip background |
| `--bz-primary-text` | `#41CBEB` | 76.0 | 191 | Links, primary-coloured text/icons on dark surfaces |

### 3.3 Sale (brick-wine, darker and bluer than danger)

| Token | Dark value | L\* | Hue | Role |
|---|---|---:|---:|---|
| `--bz-sale` | `#AD4269` | 43.9 | 338 | Sale/discount badge fill only; under 5 percent of viewport |
| `--bz-on-sale` | `#FFF2F4` | 96.5 | 351 | Text on sale fill (the one light on-token) |
| `--bz-sale-soft` | `#3B242A` | 17.3 | 344 | Sale panel background |
| `--bz-sale-text` | `#FF6FA4` | 66.0 | 338 | Sale text, sale badge edge on raised/overlay/media |

Price itself is always `--bz-text` (Phase 1). Sale colour marks the badge
and the discount percent, never the price amount, and savings/free amounts
are text colour with sign and label, never semantic-coloured money.

### 3.4 Saved (wishlist; fill state is the cue)

| Token | Dark value | L\* | Hue | Role |
|---|---|---:|---:|---|
| `--bz-saved` | `#FFA6D1` | 78.0 | 331 | Filled heart; differs from danger by delta-L 24 |
| `--bz-saved-soft` | `#392D30` | 19.9 | 345 | Saved chip/panel background |
| `--bz-saved-text` | `#FFC8E2` | 86.0 | 332 | Saved chip text |

Unsaved is an outline heart in `border-strong`; saved is the same heart
filled in `--bz-saved`. The filled-vs-outline change is the primary cue,
the hue is decoration (section 9).

### 3.5 Star (marigold, rationed)

| Token | Dark value | L\* | Hue | Role |
|---|---|---:|---:|---|
| `--bz-accent` | `#FFC31F` | 82.0 | 44 | Filled star, histogram bar fill. Nothing else. |
| `--bz-star-edge` | `#BC770F` | 56.0 | 36 | Filled-star stroke; keeps the star silhouette on light media |

Empty star: `border-strong` stroke, no fill. Fractional fill is clipped
from the exact unrounded rating, logical-direction aware; below 14px use
one star plus the numeral. The numeral is always present beside stars in
compact contexts, so the star colour never carries the rating alone.

### 3.6 Semantic families (text / fill / on / tint)

| Token | Dark value | L\* | Hue | Role |
|---|---|---:|---:|---|
| `--bz-success` | `#81F135` | 85.9 | 96 | Success fill (paddy yellow-green) |
| `--bz-success-text` | `#8BFD40` | 89.9 | 96 | Success text/icon on dark surfaces and success-tint |
| `--bz-on-success` | `#16260A` | 13.1 | 94 | Text/icon on success fill |
| `--bz-success-tint` | `#29331D` | 19.8 | 87 | Success banner/panel background |
| `--bz-warning` | `#ED9913` | 70.1 | 37 | Warning fill (burnt amber, distinct from marigold) |
| `--bz-warning-text` | `#FFBD54` | 80.9 | 37 | Warning text/icon |
| `--bz-on-warning` | `#2E1A02` | 11.4 | 33 | Text/icon on warning fill |
| `--bz-warning-tint` | `#3B2E19` | 19.9 | 37 | Warning banner/panel background |
| `--bz-danger` | `#ED412B` | 54.0 | 7 | Danger fill (clear red; never sale, never wishlist) |
| `--bz-danger-text` | `#FF8E80` | 71.0 | 7 | Danger text/icon; destructive button label |
| `--bz-on-danger` | `#200400` | 3.6 | 8 | Icon glyph or large text on danger fill only (section 7.3) |
| `--bz-danger-tint` | `#4E251E` | 20.2 | 9 | Danger banner/panel background; destructive button background |
| `--bz-info-text` | `#D1DCFF` | 88.0 | 226 | Info text/icon (pale periwinkle, no fill) |
| `--bz-info-tint` | `#323133` | 20.5 | — | Info banner/panel background |

Dark on-tokens are dark ink because dark-theme fills are light. White text
on a dark-theme fill is the known Phase 1 failure (`white-on-fill`) and is
banned except `on-sale`, whose fill is the one mid-dark fill. The
destructive action is a `danger-tint` button with `danger-text` label and
a `danger-text` edge, not a filled red button (reason in section 7.3).

## 4. Elevation by lightness tiers

Dark elevation is lightness, not shadow. Shadow tokens (seat 4) still
exist but are never the only separator in dark; every tier step is also a
lightness step, and overlay surfaces carry a 1px `border-strong` edge.

| Tier | Token | L\* | Step from previous | Used for |
|---|---|---:|---:|---|
| Inset | `--bz-surface-inset` | 4.0 | — | Input wells, media placeholder, skeleton base |
| Page | `--bz-bg` | 6.9 | +2.9 | Page background behind cards |
| Surface | `--bz-surface` | 10.4 | +3.5 | Cards, rows, sheets at rest |
| Muted | `--bz-surface-muted` | 14.4 | +4.0 | Muted panel on a card, chip at rest, table header |
| Raised | `--bz-surface-raised` | 18.1 | +3.7 | Sticky header/nav, popover, raised card |
| Overlay | `--bz-surface-overlay` | 21.9 | +3.8 | Modal, drawer, menu, toast |

Rules:

- Every adjacent step is at least delta-L 2.9, so the tier order survives
  greyscale and achromatopsia simulation. A component may skip a tier
  (overlay directly on bg) but may never invert one (a raised element
  darker than its parent surface is a defect).
- `surface-muted` is lighter than `surface` in dark, the opposite of its
  light-theme relationship to a white card. The role is "quieter panel
  that still reads as a panel"; in dark, quieter means one step toward the
  reader. Seat 1 reconciliation: the role name is shared, the direction
  of the step is theme-specific and must be documented in both specs.
- Inset elements get a `border-strong` boundary when they are controls
  (inputs, OTP cells, stepper value) because inset-to-surface contrast is
  a tier cue, not a control boundary. Decorative inset (media placeholder)
  may use `border`.
- Scrim `--bz-scrim` is `rgb(5 4 3 / 0.76)`, solid, no backdrop blur
  (Phase 1 performance law bans backdrop-filter). At alpha 0.76 the
  worst-case composite over a white product photo is `#41403F`, against
  which the overlay's `border-strong` edge measures 3.05:1; over
  `surface` the composite is `#0B0A09` and the same edge measures 5.83:1.
  That is why the overlay edge is `border-strong`, never `border`, in
  dark. Text is never placed on scrim.
- Toasts sit on `surface-overlay` with a semantic edge and icon (section
  9); the tint tokens are for inline banners on `surface`, not for toast
  bodies, so a toast stack keeps one body colour and varies edge, icon
  and heading word.

## 5. Soft tints and category tints

### 5.1 Soft tints via color-mix with static fallback

Soft/tint tokens are derived, not authored hues. The derivation mixes the
family fill into `surface` in sRGB (chosen over oklab so the static
fallback hex is exact, not approximate). Percentages differ per family
because the fills sit at different L\*; each recipe lands its tint at
L\* 17-21, dark enough for its `-text` partner at 4.5:1 and light enough
to read as a panel on `surface` (delta-L at least 6.9) with a semantic
edge.

| Token | Recipe (dark) | Static fallback hex | Tint L\* |
|---|---|---|---:|
| `--bz-primary-soft` | `color-mix(in srgb, var(--bz-primary) 18%, var(--bz-surface))` | `#1E3438` | 20.1 |
| `--bz-sale-soft` | `color-mix(in srgb, var(--bz-sale) 20%, var(--bz-surface))` | `#3B242A` | 17.3 |
| `--bz-saved-soft` | `color-mix(in srgb, var(--bz-saved) 12%, var(--bz-surface))` | `#392D30` | 19.9 |
| `--bz-success-tint` | `color-mix(in srgb, var(--bz-success) 11%, var(--bz-surface))` | `#29331D` | 19.8 |
| `--bz-warning-tint` | `color-mix(in srgb, var(--bz-warning) 14%, var(--bz-surface))` | `#3B2E19` | 19.9 |
| `--bz-danger-tint` | `color-mix(in srgb, var(--bz-danger) 23%, var(--bz-surface))` | `#4E251E` | 20.2 |
| `--bz-info-tint` | `color-mix(in srgb, var(--bz-info-text) 11%, var(--bz-surface))` | `#323133` | 20.5 |

Implementation pattern inside each component alias block (spec sketch, not
product code): the alias first takes the static fallback hex, then an
`@supports (background: color-mix(in srgb, red 10%, blue))` block
re-declares it with the recipe. Contrast-critical tokens (all `-text`,
`on-`, fills, borders, focus) are always literals, never mixes.

Host-override consequence, stated plainly: if a host overrides
`--bz-primary`, `primary-soft` follows it through the mix, and the
contrast guarantees in section 7 no longer hold until the host revalidates
its pair. The fallback hex path does not follow host overrides. The docs
(seat 94) must say this; the validator cannot check host values.

Tint surfaces never carry state meaning (Phase 1). A success banner is
identified by its check-in-disc icon, its heading word and its
`success-text` edge; the tint is atmosphere. Tint tokens are therefore
exempt from pairwise separation (section 8.3) precisely because icon,
word and edge carry the state.

### 5.2 Category tints (derived recipes, decorative only)

Eight category recipes for category-rail tiles and product-art category
scenes. Each mixes a saturated category hue into `surface` at a percentage
chosen to land in a narrow lightness band, L\* 20.8-21.1 (band width 0.3),
so no category looks more important than another in greyscale and none can
be mistaken for a state colour. The category icon is drawn in `--bz-text`
and the category name is always present as text; the tint encodes nothing.

| Category key | Hue | Mix into surface | Fallback hex | L\* | text on tint |
|---|---:|---:|---|---:|---:|
| grocery | 130 | 13% | `#223822` | 21.1 | 10.87 |
| fashion | 330 | 23% | `#4F2437` | 20.8 | 10.98 |
| electronics | 215 | 21% | `#253347` | 20.9 | 10.96 |
| home | 24 | 17% | `#422E20` | 20.9 | 10.96 |
| beauty | 275 | 28% | `#442556` | 20.9 | 10.95 |
| sports | 175 | 12% | `#223632` | 20.9 | 10.97 |
| kids | 8 | 22% | `#4D2922` | 21.1 | 10.88 |
| books | 250 | 36% | `#342868` | 21.0 | 10.92 |

The mix source for each row is the fully saturated hue at HSV saturation 75 percent, value 95 percent, authored as a primitive (`--bz-p-cat-*`) authored in theme.css
and the contrast matrix only; the component alias block carries the
fallback hex and the recipe with literal source hex, so no primitive
crosses into the component. Marigold hue is not used as a category tint
(home uses clay, hue 24, at tint strength with a text-colour icon; it is a
background wash, never a product fill). Selected category is marked by a
`primary` edge, filled icon variant and `aria-pressed`/selected state, not
by a stronger tint.

## 6. Lightness architecture of the state families

### 6.1 Rank order, identical in light and dark

Family rank is defined on the **fill** tokens. The order, darkest to
lightest, is the same in both themes; only the absolute L\* slots move
(light fills sit lower, dark fills sit higher so dark ink can sit on
them). Assumed light slots are seat 1's to ratify; the order is the
contract.

| Rank | Family | Dark fill L\* | Assumed light fill L\* | Phase 1 target honoured |
|---:|---|---:|---:|---|
| 1 | sale | 43.9 | about 38 | Sale darker and bluer than danger |
| 2 | danger | 54.0 | about 48 | Danger clear red, mid-dark in light |
| 3 | primary | 62.0 | about 42-45 in light, see note | Primary deeper/bluer than success |
| 4 | warning | 70.1 | about 62 (fill); warning-text deeper | Warning distinct from marigold |
| 5 | saved | 78.0 | about 58 | Saved differs from danger; fill state is the cue |
| 6 | success | 85.9 | about 56-60 | Success lighter than primary by at least 12 |

Note on the light column: light-theme primary is a deep teal carrying
white text, so its light fill L\* may sit below danger's even though the
dark rank places primary above danger. If seat 1's light values do that,
the rank contract is kept by defining rank on the **text** tokens in light
(primary-text deeper than success-text, sale-text deeper than
danger-text, warning-text deeper than marigold by at least 15) and on
fills in dark, with CI asserting the three Phase 1 inequalities in both
themes rather than a single total order. The three inequalities that must
hold in both themes, and do hold in dark, are:

- primary darker and bluer than success: dark delta-L 24.0, hue 191 vs 96.
- sale darker and bluer than danger: dark delta-L 10.0, hue 338 vs 7
  (338 is bluer, toward magenta/blue, than clear red 7).
- warning distinct from marigold: dark delta-L 12.0 (warning 70.1 vs
  accent 82.0), different tokens, warning hue 37 burnt amber vs marigold
  hue 44; in light, warning-text is deeper than marigold by at least 15.

Star (`accent`, L\* 82.0) and info-text (L\* 88.0) are excluded from the
family rank: the star is a rating mark with a numeral beside it, info has
no fill. Their confusable pairs are handled by named exemptions in
section 8.3, not by rank.

### 6.2 Pairwise delta-L where states co-occur

Alternative states of the same slot (alert/toast kind, stock state, order
or payment status, OTP state) are spaced at least delta-L 10 on fills and
at least delta-L 8 on text tokens, with the text shortfall covered by the
two-cue exemption law (section 8.3). Dark fill spacing:

- success / warning: delta-L 15.9
- warning / danger: delta-L 16.1
- success / danger: delta-L 31.9
- primary / success: delta-L 24.0 (CTA beside a success banner)
- sale / danger: delta-L 10.0 (sale badge vs out-of-stock)
- warning / accent: delta-L 12.0 (low-stock warning vs rating stars)
- saved / danger: delta-L 24.0; saved / sale: delta-L 34.0
- primary / danger and primary / warning: delta-L 8.0 and 8.1. These are
  the two adjacent-rank pairs below 10. They are not confusable under any
  simulation (minimum simulated dE00 43.1 and 45.2, section 8.3) because
  teal separates from red/amber on the blue-yellow axis that survives
  red-green deficiency, and each carries shape plus word (section 9).
  They are recorded as named exemptions E1/E2, not silently passed.

Text-token spacing for the same slots: success-text / warning-text
delta-L 9.0, warning-text / danger-text delta-L 9.9, success-text /
danger-text delta-L 18.9. Stock text (in stock / low stock / out of
stock) therefore separates by lightness even in achromatopsia, before the
icon shape and the words are read.

### 6.3 What the spacing costs, stated honestly

Success fill at L\* 85.9 and saved at L\* 78.0 are pale by construction:
spacing six families 8-16 L\* apart inside the range where dark ink still
reads on the fill forces the top of the rank toward pastel. Success reads
as bright paddy, saved as pale rose. That is the price of delta-L
separation and it is accepted; saturation is kept as high as the L\* slot
allows so hue identity survives at badge size. If the owner's eye rejects
the pastel top rank on the live showcase, the fallback is to compress to
delta-L 8 spacing with more exemptions, which weakens achromatopsia
separation; that trade belongs to the owner, not to a silent retune.

### 6.4 Focus ring

Double ring, geometry is the signal (Phase 1): `box-shadow: 0 0 0 2px
var(--_focus-inner), 0 0 0 4px var(--_focus-ring)` or the outline
equivalent owned by seat 7. The inner ring sits against the control, the
outer ring against the page. The guarantee is disjunctive and declared as
such: at least one ring reaches 3:1 against any background, and the inner
ring reaches 3:1 against the control's own fill.

- focus-ring against surface/muted/raised/overlay: 11.17 / 10.14 / 9.16 /
  8.13. Against black media: 13.80.
- focus-inner against primary fill: 6.38; against sale fill: 3.40;
  against white media: 18.96.
- Focus colour is pale sky (hue 205), never marigold and never a semantic
  family colour; against primary fill the pair separates by delta-L 22.0
  and minimum simulated dE00 15.1, so focus on the primary CTA is visible
  under every simulation. Focus is never shadow-only and never removed
  without replacement; forced-colors focus is section 11.

## 7. Contrast ratio table (dark, all declared pairs)

Only the pairs below may be used. Minimum text ratio in the table is
4.75:1; minimum non-text ratio is 3.04:1. Simulated-contrast minima are
in section 8.2.

### 7.1 Text pairs (threshold 4.5:1)

Neutral text on every tier and tint:

| Foreground | inset | bg | surface | muted | raised | overlay |
|---|---:|---:|---:|---:|---:|---:|
| text | 16.54 | 15.62 | 14.57 | 13.24 | 11.95 | 10.61 |
| text-muted | 10.70 | 10.10 | 9.42 | 8.56 | 7.73 | 6.86 |

| Foreground | primary-soft | sale-soft | saved-soft | success-tint | warning-tint | danger-tint | info-tint |
|---|---:|---:|---:|---:|---:|---:|---:|
| text | 11.23 | 12.24 | 11.31 | 11.36 | 11.32 | 11.20 | 11.10 |
| text-muted | 7.26 | 7.91 | 7.31 | 7.34 | 7.32 | 7.24 | 7.18 |

Family text on its tint, on surface, and on overlay (banner in a drawer):

| Pair | on own tint/soft | on surface | on surface-overlay |
|---|---:|---:|---:|
| primary-text | 6.84 | 8.87 | 6.46 |
| sale-text | 5.48 | 6.52 | 4.75 |
| saved-text | 9.18 | 11.82 | 8.61 |
| success-text | 10.23 | 13.12 | 9.55 |
| warning-text | 7.96 | 10.24 | 7.46 |
| danger-text | 5.87 | 7.63 | 5.56 |
| info-text | 9.49 | 12.45 | 9.07 |

On-fill text:

| Pair | Ratio |
|---|---:|
| on-primary / primary | 5.37 |
| on-primary / primary-hover | 6.94 |
| on-sale / sale | 5.12 |
| on-warning / warning | 7.25 |
| on-success / success | 11.07 |
| text / category tint (all eight, section 5.2) | 10.87-10.98 |

Placeholder text is `text-muted` on `surface-inset` (10.70) and is never
the only label. Link text is `primary-text` with a persistent underline
(inline) — the underline, not the hue, distinguishes it from `text`.

### 7.2 Non-text pairs (threshold 3:1)

| Pair | Ratio |
|---|---:|
| border-strong / bg | 5.37 |
| border-strong / surface | 5.01 |
| border-strong / surface-muted | 4.55 |
| border-strong / surface-raised | 4.11 |
| border-strong / surface-overlay | 3.65 |
| border-strong / primary-soft | 3.86 |
| border-strong / danger-tint | 3.85 |
| border-strong / info-tint | 3.82 |
| primary / surface | 5.72 |
| primary / surface-overlay | 4.16 |
| danger / surface | 4.36 |
| danger / surface-overlay | 3.18 |
| warning / surface | 7.42 |
| warning / surface-overlay | 5.40 |
| success / surface | 11.78 |
| success / surface-overlay | 8.58 |
| saved / surface | 9.41 |
| saved / surface-overlay | 6.85 |
| accent (filled star) / surface | 10.58 |
| accent / surface-overlay | 7.70 |
| star-edge / surface | 4.68 |
| star-edge / surface-overlay | 3.41 |
| empty-star stroke (border-strong) / surface | 5.01 |
| sale / surface | 3.04 |
| sale-text edge / surface-overlay | 4.75 |
| focus-ring / surface, muted, raised, overlay | 11.17, 10.14, 9.16, 8.13 |
| focus-inner / primary, sale, white media | 6.38, 3.40, 18.96 |
| focus-ring / black media | 13.80 |
| border-strong overlay edge / scrim over white photo | 3.05 |

Sale fill reaches 3:1 only on inset/bg/surface. On muted, raised, overlay
or product media the sale badge carries a 1px `sale-text` edge (4.75:1 on
overlay) — the edge is part of the badge spec, not an optional decoration.
The same edge rule applies to any fill placed on media: primary, danger
and warning badges on photos carry their `-text` edge; success, saved and
accent are light enough to separate from dark media but still take the
edge on light media, where `star-edge` and the dark `on-` ink keep the
silhouette.

### 7.3 The on-danger restriction (known limit, declared)

`on-danger / danger` measures 5.00:1 normally, but under protanopia
simulation the red fill darkens (simulated L\* about 44) and the ratio
falls to 3.63:1 (section 8.2). White on danger fails normally (3.89:1).
No ink colour makes normal-size text on this red fill pass both normal
and protanopia-simulated 4.5:1 at the rank slot danger must occupy.
Therefore:

- `on-danger` is declared for icon glyphs and large text only (3:1 class;
  simulated minimum 3.63:1 passes).
- Normal-size text on `danger` fill is banned. The destructive button is
  `danger-tint` background, `danger-text` label (5.87:1, simulated
  minimum 5.34:1), `danger-text` edge, cross-in-disc icon, and a verb
  label naming the object. A danger badge with a count uses the same
  tint treatment.
- This is a declared known-limit row in the contrast matrix, not a hidden
  failure. If a future seat wants a filled danger button, danger must
  move to about L\* 60 and the whole rank spacing in section 6.2 must be
  re-derived; that is a redesign, not a tweak.

### 7.4 Banned pairs (Phase 1 known failures, closed by construction)

- Muted-on-muted: `text-muted` on any semantic tint is declared above and
  passes (7.18 minimum) because dark tints are dark; the banned form is
  semantic `-text` on another family's tint, and `text-muted` as the only
  carrier of state. State text uses its family `-text` token.
- Accent stars: marigold without `star-edge` on media, and marigold used
  for badges, prices, or highlights, are banned.
- White-on-fill: white or `text` on primary/warning/success/danger fill
  is banned; the `on-` ink tokens are the only foregrounds.
- `border` as a control boundary, focus indicator, or state edge: banned.
  `border` is decoration; boundaries are `border-strong`.
- Opacity-dimmed text or icons to fake a muted state: banned. Use
  `text-muted` / `border-strong` literals so contrast stays computable.
- Semantic colour on money amounts: banned (section 3.3).

## 8. Colour-vision safety system

### 8.1 Simulation method (normative for CI)

- Models: Machado, Oliveira and Fernandes (2009) dichromacy matrices at
  severity 1.0 for protanopia, deuteranopia and tritanopia, plus
  achromatopsia as luminance-only greyscale. Anomalous trichromacy
  (severity 0.6) is reviewed on contact sheets, not gated, because
  dichromacy is the worst case for the same cone family.
- Pipeline, exactly: decode sRGB to linear RGB; apply the 3x3 matrix in
  linear space; clamp each channel to 0-1; re-encode to sRGB; then
  compute L\*, CIEDE2000 and WCAG contrast on the simulated colour.
  Achromatopsia: replace the colour with the grey of equal relative
  luminance, then measure delta-L.
- Matrices (rows are output R, G, B; columns are input R, G, B):

```text
protanopia    [ 0.152286  1.052583 -0.204868 ]
              [ 0.114503  0.786281  0.099216 ]
              [ -0.003882 -0.048116  1.051998 ]
deuteranopia  [ 0.367322  0.860646 -0.227968 ]
              [ 0.280085  0.672501  0.047413 ]
              [ -0.011820  0.042940  0.968881 ]
tritanopia    [ 1.255528 -0.076749 -0.178779 ]
              [ -0.078411  0.930809  0.147602 ]
              [ 0.004733  0.691367  0.303900 ]
```

- The matrices, pipeline and thresholds live as data in the contrast
  matrix file; the validator and the browser-check screenshot simulation
  import the same module so the two layers cannot drift (Phase 1
  verification plan).

### 8.2 Simulated contrast requirement

Every declared text pair must also reach 4.5:1 under protanopia,
deuteranopia, tritanopia and achromatopsia simulation, and every declared
non-text pair 3:1, with the single declared exception of section 7.3
(on-danger, non-text class). Measured minima for the critical pairs:

| Pair | Normal | Protanopia | Deuteranopia | Tritanopia | Achromatopsia |
|---|---:|---:|---:|---:|---:|
| sale-text / sale-soft | 5.48 | 4.57 | 6.01 | 4.98 | 5.49 |
| danger-text / danger-tint | 5.87 | 5.34 | 6.19 | 5.36 | 5.86 |
| primary-text / primary-soft | 6.84 | 7.44 | 6.48 | 7.21 | 6.78 |
| warning-text / warning-tint | 7.96 | 7.39 | 8.31 | 7.35 | 7.97 |
| saved-text / saved-soft | 9.18 | 8.88 | 9.34 | 9.04 | 9.17 |
| success-text / success-tint | 10.23 | 10.57 | 9.85 | 10.13 | 10.19 |
| info-text / info-tint | 9.49 | 9.73 | 9.41 | 9.52 | 9.58 |
| on-primary / primary | 5.37 | 5.81 | 5.07 | 5.69 | 5.38 |
| on-sale / sale | 5.12 | 6.16 | 4.64 | 5.06 | 5.11 |
| on-warning / warning | 7.25 | 6.44 | 7.73 | 7.05 | 7.26 |
| on-success / success | 11.07 | 11.55 | 10.72 | 10.93 | 11.05 |
| on-danger / danger (non-text) | 5.00 | 3.63 | 5.88 | 4.94 | 4.99 |

Neutral pairs are hue-quiet and move negligibly under simulation; CI
asserts them anyway. The sale-soft recipe percentage (20 percent, section
5.1) was chosen by this table: at 28 percent the tint reaches L\* 19.9 but
protanopia-simulated sale-text contrast falls to 4.28:1 and fails.

### 8.3 Confusable-pair table, targets and exemptions

Targets, from Phase 1: alternative-state colours confusable under any
simulation differ by at least delta-L 12 in light and **delta-L 10 in
dark**, or carry two non-colour cues and a named exemption; below delta-L
8 is banned even with cues for alternative states. Simulated separation
target is dE00 at least 10 under every dichromacy; a pair below that is
"confusable" and must satisfy the delta-L rule or hold an exemption.

| Pair (dark) | delta-L | dE00 protanopia | dE00 deuteranopia | dE00 tritanopia | Achromatopsia delta-L | Verdict |
|---|---:|---:|---:|---:|---:|---|
| success / warning | 15.9 | 16.7 | 8.2 | 58.7 | 16.0 | Pass by delta-L; deuteranopia dE00 8.2 is why the delta-L exists |
| warning / danger | 16.1 | 21.9 | 11.7 | 16.4 | 16.0 | Pass |
| success / danger | 31.9 | 37.6 | 19.3 | 71.4 | 32.0 | Pass |
| primary / success | 23.9 | 50.6 | 52.8 | 17.9 | 23.9 | Pass; primary bluer and darker |
| sale / danger | 10.1 | 30.7 | 24.7 | 14.2 | 10.0 | Pass at the floor; do not compress |
| warning / accent | 11.9 | 10.3 | 8.0 | 10.3 | 12.1 | Pass by delta-L; distinct tokens |
| saved / danger | 24.0 | 43.5 | 34.5 | 25.6 | 24.1 | Pass |
| saved / sale | 34.1 | 33.5 | 29.2 | 29.5 | 34.1 | Pass |
| sale / primary | 18.1 | 27.2 | 26.4 | 71.0 | 18.1 | Pass |
| primary / danger | 8.0 | 43.1 | 47.1 | 63.8 | 8.1 | Exemption E1: not confusable (dE00 at least 43); shape plus word |
| primary / warning | 8.1 | 45.2 | 51.1 | 55.1 | 7.9 | Exemption E2: not confusable (dE00 at least 45); shape plus word |
| success-text / warning-text | 9.0 | 11.4 | 4.2 | 50.8 | 8.9 | Exemption E3: stock/alert text; icon shape plus state word |
| warning-text / danger-text | 9.9 | 17.7 | 11.6 | 10.8 | 9.9 | Pass by delta-L floor for text (8) with cues |
| success-text / danger-text | 18.9 | 27.5 | 15.2 | 62.6 | 18.8 | Pass |
| info-text / primary-text | 12.0 | 6.5 | 11.1 | 18.2 | 12.2 | Pass by delta-L; info icon plus heading word |
| info-text / warning-text | 7.0 | 41.7 | 42.4 | 35.2 | 7.2 | Exemption E4: not confusable; icon plus word |
| info-text / success-text | 2.0 | 45.3 | 43.7 | 17.6 | 1.8 | Exemption E5: not confusable under dichromacy; achromatopsia relies on icon plus word, which are mandatory |
| info-text / danger-text | 17.0 | 32.0 | 35.4 | 37.3 | 17.0 | Pass |
| saved / accent | 4.1 | 42.6 | 34.1 | 8.9 | 4.0 | Exemption E6: not alternative states (heart vs star); shape plus numeral/label |
| accent / success | 3.9 | 6.4 | 2.3 | 48.4 | 3.9 | Exemption E7: not alternative states; star plus numeral vs check plus word; never adjacent as a state pair |
| focus-ring / primary | 22.0 | 15.1 | 17.5 | 15.4 | 21.8 | Pass |
| text / text-muted | 15.9 | 10.7 | 10.6 | 10.6 | 15.7 | Pass |

Exemption law: an exemption is a named row (E1-E7) with its two non-colour
cues written beside it in the contrast matrix data. CI fails on any
confusable alternative-state pair that is neither delta-L compliant nor
matched to a named exemption, and on any alternative-state pair below
delta-L 8 regardless of cues. E5-E7 are below 8 only because they are not
alternative states of one slot; if a future component puts info and
success in one slot without icon and word, E5 is void and the design must
change. Tint/soft pairs are exempt as a class for the reason in section
5.1, and that class exemption is itself a named row.

### 8.4 CI assertions (colour layer)

1. Token-pair matrix: every declared pair, normal and simulated contrast,
   thresholds by class, known-limit row for on-danger.
2. Confusable-pair separation or named exemption; delta-L floors; no two
   semantic tokens with identical values; rank inequalities of section
   6.1 in both themes.
3. Raw hex outside alias blocks fails; primitive references in components
   fail; unused aliases fail; semantic token count at most 52, colour
   count exactly 41 unless a retirement is recorded.
4. Screenshot layer: simulation contact sheets (four simulations) plus
   dark and forced-colors Playwright passes; greyscale silhouette check
   for category tiles and product art.

## 9. Redundant-encoding law per state type

Semantics are distinguished by icon shape first, word second, lightness
third, hue last (Phase 1). Every colour-marked state also carries at least
one non-colour cue; money, stock, error and selection carry at least two.
Icons are custom inline SVG, stroke 1.8, `currentColor`, aria-hidden when
adjacent text carries the meaning.

| State type | Colour | Mandatory non-colour cues (minimum) |
|---|---|---|
| Success | success fill/text | Check in filled disc; state word in heading or label ("Delivered", Bangla equivalent); position in timeline with completed step mark |
| Warning | warning fill/text | Triangle with exclamation mark; state word; exact quantity or date where the warning is about stock or time |
| Danger / error | danger fill/text | Cross in disc or octagon; state word; specific actionable error text naming the field and the fix; `aria-invalid` plus described-by error |
| Info | info-text on info-tint | "i" in outlined circle; heading word; never a filled badge |
| Sale / discount | sale fill, on-sale text | Percent numeral with percent sign; struck-through original price in text colour; "Save" amount as text with sign and label |
| Saved / wishlist | saved fill | Filled vs outline heart; accessible name changes ("Save" / "Saved", Bangla equivalents); `aria-pressed` |
| Stock | success/warning/danger text | State word with exact count where known ("Only 3 left" is a count, not a colour); dot, if used, changes shape per state and never appears alone |
| Selection (chip, variant, tab, nav) | primary edge/fill | Check badge or filled icon variant; weight change; `aria-pressed`/`aria-selected`; survives greyscale screenshot |
| Rating | accent star, star-edge | Numeral beside stars; star count shape; histogram bars with percent and exact count labels, single hue |
| Price / savings / free | text colour only | Taka amount in integer poisha rendered per locale; sign and label for savings; "Free" only when the charge is exactly zero and stated |
| Focus | focus-inner + focus-ring | Double-ring geometry (section 6.4); never colour alone, never shadow alone |
| Required field | danger-text marker | Marker shape (asterisk drawn as SVG or text asterisk per seat 9) plus accessible name stating required; colour is the third cue |
| Progress / order timeline | primary/success | Check mark on reached steps; step word; current step weight and `aria-current`; exception states (cancelled, failed, hold) get their own icon and word, never just red |
| Links | primary-text | Persistent underline inline; nav links underline on hover and focus; visited state never colour-only |
| Category | category tint | Category icon in text colour; category name as text; selected state by primary edge plus filled icon |
| Swatches | product colour (host data) | Colour name as text; check badge when selected; border-strong ring; two-tone swatches split diagonally |
| Charts (histogram, any future chart) | single hue | Direct value labels; multi-series by pattern plus direct labels, never a colour-only legend |
| Count badge | primary fill, on-primary | Exact count numeral; accessible name with the count; pulse once on increase only, reduced-motion safe |
| Disabled | text-muted, border-strong | Visible reason text; `aria-disabled` or `disabled`; never opacity alone |

Bangla strings: every state word above ships with a Bangla string in real
Bengali script, attribute-overridable, reviewed by a Bangla speaker before
release (Phase 1: never Banglish, never machine-guessed). Draft strings in
section 10.3 are placeholders for that review, marked as such.

## 10. Theme resolution: standalone precedence and the toggle

### 10.1 Precedence for a standalone component

A component copied alone into any page must theme correctly with no
theme.css, no host tokens and no JavaScript. Scheme resolution, highest
first:

1. **Theme attribute.** `theme="dark"` or `theme="light"` on the component
   or inherited from the nearest ancestor carrying `data-bz-theme`.
   Explicit theme wins over everything except forced-colors (section 11).
2. **Host semantic tokens.** If the host sets `--bz-*` tokens, those
   values are used. Host tokens are scheme-specific values the host
   provides; a host that sets light tokens and also sets
   `theme="dark"` gets the dark literals, because the explicit-theme alias
   block ignores host variables (sketch below). A host that wants brand
   values in both schemes sets them under its own
   `[data-bz-theme="dark"]` selector, re-entering at this level.
3. **Operating system.** `prefers-color-scheme: dark` in the alias block.
   `theme="system"` means exactly this level.
4. **Light.** The default literals. No OS signal, no host tokens, no
   attribute: light.

Spec sketch of the alias-block cascade (each component, private aliases;
values abbreviated):

```css
:host {
  --_surface: var(--bz-surface, #LIGHT_SURFACE);
  --_text: var(--bz-text, #LIGHT_TEXT);
  color-scheme: light;
}
@media (prefers-color-scheme: dark) {
  :host { --_surface: var(--bz-surface, #1E1C1A); --_text: var(--bz-text, #F7ECDE); color-scheme: dark; }
}
:host([theme="dark"]), :host-context([data-bz-theme="dark"]) {
  --_surface: #1E1C1A; --_text: #F7ECDE; color-scheme: dark;
}
:host([theme="light"]), :host-context([data-bz-theme="light"]) {
  --_surface: #LIGHT_SURFACE; --_text: #LIGHT_TEXT; color-scheme: light;
}
```

Notes for appliers: `:host-context` support and the ancestor-attribute
mechanism are seat 85's to ratify; if `:host-context` is rejected, the
host sets `theme` per component or the showcase sets it on each mount
point, and levels 1-4 are unchanged. `color-scheme` must follow the
resolved scheme so native selects, scrollbars and form controls match.
Soft-tint aliases follow section 5.1 inside each scheme block. Theme
switching is a patch, not a re-render: no node identity, focus, scroll or
live-region state may be lost when the scheme flips.

### 10.2 Three-state toggle specification (Light / Dark / System)

- Control: segmented radio group, three options, each at least 48px tall
  and 44px wide, custom inline SVG icons (sun, moon, monitor; stroke 1.8)
  plus a visible text label. Icon-only is banned; the label is the cue
  that survives every simulation.
- Semantics: `role="radiogroup"` with `role="radio"` and `aria-checked`,
  or native radio inputs; arrow keys move within the group, selection
  follows focus or is confirmed with Space per the APG pattern seat 7
  ratifies. Selected option: primary-soft background, primary edge,
  filled icon variant, weight 600 — four cues, colour last.
- Behaviour: Light and Dark set `data-bz-theme` on the root and stop
  listening to the OS. System removes the explicit value (or sets
  `data-bz-theme="system"`) and follows `prefers-color-scheme`, including
  live OS changes while the page is open. The component emits a change
  event with the chosen value; persistence is host-owned. Components never
  write `localStorage`; the showcase persists its own choice and restores
  it before first paint with a small inline host script so there is no
  flash of the wrong scheme. Hosts are told to do the same and to set
  `meta name="theme-color"` per scheme.
- Motion: scheme flip is instant. Transitions are suppressed during the
  flip (a `data-bz-theme-switching` guard for one frame) so hundreds of
  components do not animate colour; under `prefers-reduced-motion` there
  is no transition in any case.
- The toggle never overrides forced-colors: in forced-colors mode the
  toggle still records the preference but system colours win visually
  (section 11).

### 10.3 Strings (draft, Bangla-speaker review required)

| Key | English | Bangla (draft) |
|---|---|---|
| theme.label | Theme | থিম |
| theme.light | Light | হালকা |
| theme.dark | Dark | গাঢ় |
| theme.system | System | সিস্টেম অনুযায়ী |

All four are attribute-overridable like every user-facing string. RTL:
the segmented control follows logical order; sun/moon/monitor icons do not
flip.

## 11. Forced-colors token mapping (summary; seat 7 owns components)

Every component carries a `@media (forced-colors: active)` block.
`forced-color-adjust: none` is banned except swatch discs and product art,
which then keep a border and a name. Shadow-carried meaning gets a border
fallback. Summary mapping; per-component application is seat 7's spec.

| Semantic role | Forced-colors value |
|---|---|
| bg, all surface tiers, all tints/softs, scrim | `Canvas` (scrim becomes transparent; overlay gets `CanvasText` border) |
| text, family `-text` tokens, sale-text, saved-text, info-text | `CanvasText` |
| text-muted (secondary but essential) | `CanvasText`; `GrayText` only for genuinely disabled text with its reason still readable |
| border | `ButtonBorder` |
| border-strong, star-edge, empty-star stroke | `CanvasText` |
| primary fill, primary-hover | `ButtonFace` with `ButtonText` label and `ButtonText` border |
| on-primary, on-sale, on-warning, on-success, on-danger | `ButtonText` on `ButtonFace`, or `CanvasText` glyph on `Canvas` for icon discs |
| sale, saved, accent fills | `Canvas` background, `CanvasText` fill for heart/star silhouette, `CanvasText` border on badges; percent/numeral text carries the meaning |
| success/warning/danger/info fills and edges | `Canvas` background, `CanvasText` border and icon; heading word carries the state |
| selected chip/tab/nav/variant | `Highlight` background, `HighlightText` text, plus check badge and weight |
| links | `LinkText` with persistent underline |
| focus-ring / focus-inner | Single `Highlight` outline, at least 2px, offset so it clears the control border; never shadow |
| category tints | `Canvas`; icon and name in `CanvasText` |
| disabled control | `GrayText` text and border, reason text in `CanvasText` |

Stars and histogram remain readable: filled star is `CanvasText` fill,
empty star is `CanvasText` outline, fractional fill keeps its clip, and
the numeral beside the stars is `CanvasText`. Icons are `currentColor`
and inherit system colours; no icon may hard-code a fill that survives
forced-colors.

## 12. Acceptance checklist for Phase 3

- All 41 dark values present as literals in alias blocks or theme.css;
  no raw hex in component body CSS; no primitive references.
- Contrast matrix rows equal section 7 plus simulated rows of section
  8.2; minima at least 4.5 text / 3.0 non-text, on-danger row declared
  non-text with simulated minimum 3.63.
- Confusable-pair rows equal section 8.3 with exemptions E1-E7 named;
  delta-L floors enforced; rank inequalities hold in both themes.
- Elevation tiers monotonic in L\*; overlay edge is border-strong; scrim
  alpha 0.76, no backdrop blur.
- Soft tints: recipe plus fallback hex, `@supports` pattern; category
  tints inside L\* 20.8-21.1 with text-colour icon and name.
- Standalone fixture: each component alone outside the repo renders dark
  under OS-dark, light under OS-light, and obeys `theme` over both;
  host-token override path exercised.
- Toggle: three states, 48px targets, icon plus label, keyboard pattern,
  System follows live OS change, no flash on reload in the showcase, no
  component writes storage.
- Forced-colors pass per section 11; simulation contact sheets reviewed;
  greyscale check for selection, category and stock.
- Owner gate: pastel top rank (success, saved), warm charcoal neutrals
  and the tint-style destructive button are design verdicts for the
  owner's eye on the live showcase, not CI facts.

## 13. Open items handed to other seats

- Seat 1: ratify light rank slots and the `surface-muted` step direction;
  confirm assumed names in section 2 or trigger the reassignment gate.
- Seat 4: shadow scale that supports, never replaces, lightness tiers.
- Seat 7: focus geometry, forced-colors per component, toggle keyboard
  pattern.
- Seat 8: destructive button as tint style (section 7.3); primary button
  dark-ink label.
- Seat 85: alias-block cascade and `:host-context` decision (section
  10.1); contrast matrix as data with exemptions E1-E7.
- Bangla review: section 10.3 strings and every state word in section 9.
