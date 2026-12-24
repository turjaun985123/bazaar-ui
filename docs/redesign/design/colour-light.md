# BazaarUI redesign — light-theme colour token system (final values)

Seat 1 of 100, Phase 2 (design). Design spec only; no product code.
Builds on Phase 1 (`docs/redesign/research-integration.md`): river/paddy
teal primary, warm rice-paper neutrals, marigold rationed to stars, sale
brick-wine separate from danger, price always text colour, sale under
5 percent of viewport, COD calm primary-soft, semantic colours split
text/fill/on/tint, border-strong at 3:1, double focus ring, colour
never the only signal, only semantic tokens cross into components,
semantic cap 52, existing 16 token names kept with no rename.

Method: every ratio below is computed with the WCAG 2.2 relative
luminance formula; every lightness value is CIELAB L* (D65). Text
pairs are declared at 4.5:1 or better (no pair in this spec relies on
the 3:1 large-text allowance, so large text inherits the same pairs).
Non-text pairs (control boundaries, focus, star shape, icon discs) are
declared at 3:1 or better. A pair not listed in section 5 is not a
declared pair and must not be used; section 7 lists the banned ones
explicitly.

## 1. Decisions ratified or overturned

1. **Info has no hue and no tokens — ratified.** There is no
   `--bz-info`, `--bz-info-text`, `--bz-info-tint` or `--bz-on-info`.
   Info surfaces use `--bz-primary-soft` fill, `--bz-primary-text`
   heading and edge, `--bz-text` body, and the hand-built info icon
   (i in an outlined circle) plus a visible or visually-hidden kind
   word. Reason: a fourth semantic hue (the usual blue) would sit on
   top of the teal primary under every colour-vision simulation,
   spend four tokens of the 52 cap, and buy nothing the icon shape
   and word do not already carry. Info is distinguished from success,
   warning and danger by icon shape first, word second, tint third.
2. **`--bz-accent` is redefined as the marigold star fill and nothing
   else.** The name is kept (no-rename law) but its role narrows:
   rating stars and the rating histogram fill only. Every current
   non-star use of `--bz-accent` migrates in the apply phase to
   `--bz-primary`, `--bz-sale` or a semantic fill as appropriate.
   Count badges move to primary fill (Phase 1 CVD directive).
3. **Existing semantic names are the fill role.** `--bz-success`,
   `--bz-warning`, `--bz-danger` are solid fills (icon discs, stock
   dots, solid buttons); text on light surfaces uses the new
   `-text` variants, text on the fill uses `-on-*`, banner surfaces
   use `-tint`. White text on a semantic fill is never assumed:
   `--bz-on-warning` is a dark ink because the warning fill is a
   bright amber (see section 6 for why).
4. **Saved is jam violet, not a red.** `--bz-saved` is a deep
   black-plum violet, separated from danger by lightness and from
   sale by a large blue-axis gap. The filled-versus-outline heart
   plus its text label remain the primary cue; colour is third.
5. **Muted text is dark enough to survive muted surfaces.** The
   known Phase 1 failure (muted-on-muted) is fixed by value, not by
   ban: `--bz-text-muted` passes 4.5:1 on every surface tier, every
   tint and every category tint, so no component needs a special
   case. It is still secondary text only (section 4).
6. **Banner edges use the `-text` variant, not the fill.** A tint
   banner's border edge and icon use `--bz-*-text` (info:
   `--bz-primary-text`), which passes 3:1 against both the tint
   inside and the surface outside. The bright warning fill would
   fail that edge test against its own tint, so fills never draw
   banner edges.
7. **No disabled, skeleton, link-visited or chart tokens.** Disabled
   uses `--bz-text-muted` on `--bz-surface-muted` with
   `aria-disabled` and a reason in `--bz-text`; opacity is banned as
   a state signal. Skeletons are `--bz-surface-inset` blocks on
   `--bz-surface`, decorative and aria-hidden. Links are
   `--bz-primary-text` with a persistent underline, visited or not.
   Charts are single-hue primary with value labels (Phase 1).
8. **Token budget.** This spec defines 41 colour semantic tokens.
   With the three existing non-colour tokens (`--bz-radius`,
   `--bz-font`, `--bz-shadow`) the running total is 44 of the 52 cap,
   leaving 8 for all non-colour additions (radius steps, shadow
   steps, control height, motion, z). The token-architecture seat
   owns that remaining budget; colour must not grow past 41 without
   retiring a token here.

## 2. Primitive source values (`--bz-p-*`)

Primitives are authored source for the optional theme.css and the CI
contrast matrix only. Components never reference a `--bz-p-*` name;
the validator fails on primitive references inside components
(Phase 1). Each semantic token maps to exactly one primitive.

| Primitive | Hex | Feeds semantic |
|---|---|---|
| --bz-p-rice-100 | #F6F0E2 | --bz-bg |
| --bz-p-paper-50 | #FFFDF7 | --bz-surface |
| --bz-p-rice-200 | #F0E7D3 | --bz-surface-muted |
| --bz-p-rice-300 | #EAE0C9 | --bz-surface-inset |
| --bz-p-paper-25 | #FFFEFA | --bz-surface-raised |
| --bz-p-paper-0 | #FFFFFF | --bz-surface-overlay, --bz-on-primary, --bz-on-sale, --bz-on-success, --bz-on-danger, --bz-focus-inner |
| --bz-p-ink-900 | #1D2A23 | --bz-text |
| --bz-p-ink-600 | #4C5A50 | --bz-text-muted |
| --bz-p-rice-400 | #D9CFB8 | --bz-border |
| --bz-p-ink-500 | #776F5C | --bz-border-strong |
| --bz-p-river-700 | #09555B | --bz-primary |
| --bz-p-river-800 | #074A50 | --bz-primary-hover |
| --bz-p-river-100 | #DCEEE9 | --bz-primary-soft |
| --bz-p-river-900 | #06444A | --bz-primary-text |
| --bz-p-brick-800 | #7C1D2E | --bz-sale |
| --bz-p-jam-700 | #5E2B7A | --bz-saved |
| --bz-p-paddy-600 | #3F822C | --bz-success |
| --bz-p-paddy-800 | #2F611F | --bz-success-text |
| --bz-p-paddy-100 | #E2EFD8 | --bz-success-tint |
| --bz-p-amber-600 | #B87D0E | --bz-warning |
| --bz-p-amber-900 | #7A4703 | --bz-warning-text |
| --bz-p-amber-950 | #241A05 | --bz-on-warning |
| --bz-p-amber-100 | #F6E7C8 | --bz-warning-tint |
| --bz-p-danger-600 | #B3261E | --bz-danger |
| --bz-p-danger-800 | #9C1F18 | --bz-danger-text |
| --bz-p-danger-100 | #F9E3DE | --bz-danger-tint |
| --bz-p-marigold-500 | #F0A202 | --bz-accent (star fill) |
| --bz-p-marigold-800 | #8A5A00 | --bz-star-stroke |
| --bz-p-river-950 | #063F4A | --bz-focus-ring |
| --bz-p-ink-950 | #17201B at 56% alpha | --bz-scrim |
| --bz-p-cat-river | #DDEEE7 | --bz-cat-1 |
| --bz-p-cat-paddy | #E6F0D8 | --bz-cat-2 |
| --bz-p-cat-marigold | #F7EBC8 | --bz-cat-3 |
| --bz-p-cat-clay | #F6DFD8 | --bz-cat-4 |
| --bz-p-cat-sky | #DFE6F2 | --bz-cat-5 |
| --bz-p-cat-sand | #EFE3D2 | --bz-cat-6 |

Soft tints are literals, not `color-mix` derivations, in the light
theme: every tint above is contrast-critical (text sits on it), and
Phase 1 requires contrast-critical tokens to be literals. The dark
seat may derive its tints with `color-mix` plus hex fallback, but
must land on values that pass the same declared pairs.

## 3. Semantic token table (complete, light theme)

L* is CIELAB lightness, given because section 6 ranks by it.

| Token | Hex | L* | Role |
|---|---|---|---|
| --bz-bg | #F6F0E2 | 94.9 | Page background, warm rice paper. Never a card fill. |
| --bz-surface | #FFFDF7 | 99.3 | Default card, panel and sheet fill. |
| --bz-surface-muted | #F0E7D3 | 91.9 | Quiet section bands, neutral chips, table stripes, disabled fill. |
| --bz-surface-inset | #EAE0C9 | 89.4 | Wells: input resting fill where inset style is used, progress track, skeleton blocks, pressed wells. |
| --bz-surface-raised | #FFFEFA | 99.6 | Raised cards and popovers; distinguished from surface by shadow plus border, not lightness alone. |
| --bz-surface-overlay | #FFFFFF | 100.0 | Modal, drawer and menu fill over scrim. The only pure white surface. |
| --bz-text | #1D2A23 | 15.7 | Primary text, headings, prices, money amounts. |
| --bz-text-muted | #4C5A50 | 36.8 | Secondary text: captions, meta, was-price, placeholders paired with a label. |
| --bz-border | #D9CFB8 | 83.4 | Decorative hairlines and dividers only. Never a control boundary. |
| --bz-border-strong | #776F5C | 47.1 | Control boundaries, input borders, empty-star stroke, selected ring fallback, swatch ring. |
| --bz-primary | #09555B | 32.5 | River teal solid fill: primary buttons, count badges, selected solid chips, progress fill. |
| --bz-primary-hover | #074A50 | 28.2 | Hover and active state of primary fills only. |
| --bz-on-primary | #FFFFFF | 100.0 | Text and icons on primary and primary-hover. |
| --bz-primary-soft | #DCEEE9 | 92.7 | Calm tint surface: COD chip, info banner, trust badge, selected soft chip, nav active pill. |
| --bz-primary-text | #06444A | 25.8 | Teal text and icons on light surfaces: links, COD label, info heading, category icons. |
| --bz-sale | #7C1D2E | 27.7 | Brick-wine sale fill and sale percent text. One sale-coloured element per card; under 5 percent of viewport. |
| --bz-on-sale | #FFFFFF | 100.0 | Text and icons on sale fill. |
| --bz-saved | #5E2B7A | 28.1 | Jam violet saved/wishlist filled heart and saved label icon. Never danger, never sale. |
| --bz-success | #3F822C | 48.5 | Paddy green solid fill: success icon disc, in-stock dot (with shape and label), solid confirm where semantic. |
| --bz-success-text | #2F611F | 36.5 | Success heading, banner edge and icon, success text on light surfaces. |
| --bz-on-success | #FFFFFF | 100.0 | Check glyph and text on success fill. |
| --bz-success-tint | #E2EFD8 | 93.0 | Success banner and chip surface. Carries no meaning alone. |
| --bz-warning | #B87D0E | 57.0 | Burnt amber solid fill: warning triangle, low-stock marker (with shape and label). |
| --bz-warning-text | #7A4703 | 35.3 | Warning heading, banner edge and icon, warning text on light surfaces. |
| --bz-on-warning | #241A05 | 10.0 | Bang glyph and text on warning fill. Dark ink, never white. |
| --bz-warning-tint | #F6E7C8 | 92.1 | Warning banner and chip surface. Carries no meaning alone. |
| --bz-danger | #B3261E | 39.7 | Clear red solid fill: danger icon disc, destructive button, out-of-stock marker (with shape and label). |
| --bz-danger-text | #9C1F18 | 34.2 | Error heading, field error text, banner edge and icon, danger text on light surfaces. |
| --bz-on-danger | #FFFFFF | 100.0 | Cross glyph and text on danger fill. |
| --bz-danger-tint | #F9E3DE | 91.8 | Danger banner and chip surface. Carries no meaning alone. |
| --bz-accent | #F0A202 | 72.5 | Marigold star fill and rating histogram fill. Nothing else, ever. |
| --bz-star-stroke | #8A5A00 | 42.3 | Filled-star outline; carries the star shape at 3:1. Empty-star stroke is --bz-border-strong. |
| --bz-focus-ring | #063F4A | 24.0 | Outer focus ring, 2px, offset outside the inner ring. |
| --bz-focus-inner | #FFFFFF | 100.0 | Inner focus ring, 2px, directly around the control. |
| --bz-scrim | rgb(23 32 27 / 0.56) | n/a | Modal and drawer backdrop only. No text ever sits on scrim. |
| --bz-cat-1 | #DDEEE7 | 92.7 | Category tint, river. Decorative only. |
| --bz-cat-2 | #E6F0D8 | 93.5 | Category tint, paddy. Decorative only. |
| --bz-cat-3 | #F7EBC8 | 93.2 | Category tint, marigold pale. Decorative only. |
| --bz-cat-4 | #F6DFD8 | 90.5 | Category tint, clay. Decorative only. |
| --bz-cat-5 | #DFE6F2 | 91.1 | Category tint, sky. Decorative only. |
| --bz-cat-6 | #EFE3D2 | 90.8 | Category tint, sand. Decorative only. |

Badge fills are mappings, not new tokens: count and dot badges are
`--bz-primary` with `--bz-on-primary` and a `--bz-surface` separation
ring where they overlap media; sale badges are `--bz-sale` with
`--bz-on-sale`; COD and trust badges are `--bz-primary-soft` with
`--bz-primary-text`; neutral badges are `--bz-surface-muted` with
`--bz-text` (plus `--bz-border-strong` when the boundary is
meaningful); semantic chips pair `-tint` with `-text` and an icon.
No badge uses marigold, saved or danger as decoration.

Price colour is a mapping, not a token: current price, totals,
due-on-delivery and EMI amounts are `--bz-text` at weight 700 or
below; was-price is `--bz-text-muted` with strikethrough and a
reference-kind label; savings and free amounts are `--bz-text` with
sign and label, never semantic-coloured money; the sale percent chip
is the single `--bz-sale` element allowed on a card. Pending or
unavailable price renders its labelled state in `--bz-text-muted`,
never zero and never free (honesty law).

## 4. Usage rules per token group

- **Surfaces.** Elevation order in light theme is inset (darkest)
  then muted, bg, surface, raised, overlay (lightest). Cards sit on
  bg; muted bands sit on bg or surface; inset wells sit inside
  surface or muted. Raised and overlay must also carry shadow and a
  border (`--bz-border` decorative, `--bz-border-strong` where the
  boundary identifies the control), because their lightness step
  from surface is under 1 L* and must not be the only cue.
- **Text.** `--bz-text` for anything the user must read to decide:
  prices, stock words, delivery and COD terms, errors' body copy,
  form labels and values (form text 16px or larger). `--bz-text-muted`
  only for secondary meta that remains available elsewhere or is
  restated in text colour at the decision point. Muted never carries
  a price, a deadline, a stock state or an error alone.
- **Borders.** `--bz-border` is decoration; if removing the border
  would hide where a control starts, it must be `--bz-border-strong`.
  Input, select, stepper, chip and swatch boundaries are always
  border-strong. Selected state is border-strong ring plus check
  plus weight, never tint change alone.
- **Primary.** One primary solid action per view region; secondary
  actions are surface fill with border-strong and primary-text or
  text label. `--bz-primary` as text is banned (use
  `--bz-primary-text`); primary fill under `--bz-text` is banned
  (use `--bz-on-primary`). Links are primary-text with persistent
  underline; nav links underline on hover and focus.
- **Sale.** At most one sale-coloured element per card and under
  5 percent of any viewport. Sale colour never marks errors, stock,
  urgency copy or countdowns; a countdown is text colour with its
  absolute end date and time. Sale fill always carries its percent
  or amount as text; the chip is never colour-only.
- **Saved.** Filled heart in `--bz-saved` plus label or accessible
  name; unsaved is outline heart in `--bz-text-muted` or
  `--bz-border-strong` stroke. Saved never appears as a badge fill,
  price colour or error colour.
- **Semantics.** Every semantic surface pairs icon shape, kind word
  and colour: success check in filled disc, warning triangle with
  bang, danger cross in disc or octagon, info i in outlined circle
  on primary-soft. Tint surfaces never carry state meaning alone.
  Stock dots vary shape by state and always sit beside the stock
  word. Warning is never a marketing severity.
- **Stars.** Filled portion `--bz-accent` with `--bz-star-stroke`
  outline; empty portion `--bz-border-strong` outline, no fill.
  Fractional fill is exact and logical-direction aware. The marigold
  fill itself is 2.09:1 on surface by design: the stroke carries the
  shape (5.83:1), the numeral and count carry the value, and the
  fill is interior decoration. Histogram bars are marigold for all
  rows with exact counts; no valence colouring.
- **Focus.** Double ring on every focusable control:
  `box-shadow: 0 0 0 2px var(--bz-focus-inner), 0 0 0 4px
  var(--bz-focus-ring)` or the outline equivalent with the same
  geometry. The outer ring reads against light surfaces, the inner
  ring reads against solid fills, and ring-against-ring is 11.55:1,
  so the pair survives primary, sale, semantic and media
  backgrounds. Focus colour is never marigold or a semantic family
  colour. In forced-colors mode the ring becomes a Highlight
  outline (per-component forced-colors block, Phase 1).
- **Scrim.** Backdrop only, behind overlay surfaces, with inert
  background and focus trap. Overlay edge against scrim-over-bg is
  4.25:1 and against scrim-over-surface 3.96:1 (boundary only; the
  overlay also carries shadow). Nothing is read against scrim.
- **Category tints.** A narrow lightness band, L* 90.5 to 93.5
  (span 3.0), so no category looks more important than another.
  Assignment is by stable category key, chosen by the host, and is
  decorative only: tints never encode state, price, stock or
  selection. Category icon is `--bz-primary-text`, label is
  `--bz-text`, selected adds border-strong ring, check and weight.
- **RTL and strings.** Colour tokens are direction-neutral; any
  directional geometry uses logical properties. No token name or
  value embeds a string; all labels remain Bangla-overridable.

## 5. Declared contrast pairs (computed)

Text pairs, floor 4.5:1. Minimum declared text ratio is 4.73:1
(on-success on success); every other text pair is 4.88:1 or better.

| Foreground | Background | Ratio |
|---|---|---|
| --bz-text | --bz-bg | 13.13 |
| --bz-text | --bz-surface | 14.67 |
| --bz-text | --bz-surface-muted | 12.13 |
| --bz-text | --bz-surface-inset | 11.37 |
| --bz-text | --bz-surface-raised | 14.78 |
| --bz-text | --bz-surface-overlay | 14.92 |
| --bz-text-muted | --bz-bg | 6.40 |
| --bz-text-muted | --bz-surface | 7.15 |
| --bz-text-muted | --bz-surface-muted | 5.92 |
| --bz-text-muted | --bz-surface-inset | 5.55 |
| --bz-text-muted | --bz-surface-raised | 7.21 |
| --bz-text-muted | --bz-surface-overlay | 7.28 |
| --bz-on-primary | --bz-primary | 8.53 |
| --bz-on-primary | --bz-primary-hover | 9.98 |
| --bz-primary-text | --bz-surface | 10.68 |
| --bz-primary-text | --bz-bg | 9.56 |
| --bz-primary-text | --bz-surface-muted | 8.83 |
| --bz-primary-text | --bz-primary-soft | 9.02 |
| --bz-text | --bz-primary-soft | 12.40 |
| --bz-text-muted | --bz-primary-soft | 6.05 |
| --bz-on-sale | --bz-sale | 10.13 |
| --bz-sale | --bz-surface | 9.96 |
| --bz-sale | --bz-bg | 8.92 |
| --bz-sale | --bz-surface-muted | 8.24 |
| --bz-on-success | --bz-success | 4.73 |
| --bz-success-text | --bz-surface | 7.24 |
| --bz-success-text | --bz-bg | 6.48 |
| --bz-success-text | --bz-success-tint | 6.16 |
| --bz-text | --bz-success-tint | 12.48 |
| --bz-text-muted | --bz-success-tint | 6.09 |
| --bz-on-warning | --bz-warning | 4.88 |
| --bz-warning-text | --bz-surface | 7.56 |
| --bz-warning-text | --bz-bg | 6.77 |
| --bz-warning-text | --bz-warning-tint | 6.29 |
| --bz-text | --bz-warning-tint | 12.21 |
| --bz-text-muted | --bz-warning-tint | 5.95 |
| --bz-on-danger | --bz-danger | 6.54 |
| --bz-danger-text | --bz-surface | 7.87 |
| --bz-danger-text | --bz-bg | 7.05 |
| --bz-danger-text | --bz-danger-tint | 6.51 |
| --bz-text | --bz-danger-tint | 12.13 |
| --bz-text-muted | --bz-danger-tint | 5.92 |

Category tints (text floor 4.5:1; icon and ring floor 3:1):

| Tint | --bz-text | --bz-text-muted | --bz-primary-text | --bz-border-strong | --bz-star-stroke | --bz-focus-ring |
|---|---|---|---|---|---|---|
| --bz-cat-1 | 12.40 | 6.05 | 9.03 | 4.14 | 4.93 | 9.60 |
| --bz-cat-2 | 12.66 | 6.18 | 9.22 | 4.23 | 5.03 | 9.80 |
| --bz-cat-3 | 12.55 | 6.12 | 9.14 | 4.19 | 4.99 | 9.72 |
| --bz-cat-4 | 11.70 | 5.71 | 8.52 | 3.91 | 4.65 | 9.06 |
| --bz-cat-5 | 11.89 | 5.80 | 8.66 | 3.97 | 4.72 | 9.21 |
| --bz-cat-6 | 11.78 | 5.75 | 8.58 | 3.94 | 4.68 | 9.13 |

Non-text pairs, floor 3:1 (boundaries, icon discs, star shape,
focus). Minimum declared non-text ratio is 3.45:1 (warning fill on
surface, the warning triangle silhouette).

| Foreground | Background | Ratio |
|---|---|---|
| --bz-border-strong | --bz-bg | 4.39 |
| --bz-border-strong | --bz-surface | 4.90 |
| --bz-border-strong | --bz-surface-muted | 4.05 |
| --bz-border-strong | --bz-surface-inset | 3.80 |
| --bz-border-strong | --bz-surface-raised | 4.94 |
| --bz-border-strong | --bz-surface-overlay | 4.98 |
| --bz-border-strong | --bz-primary-soft | 4.14 |
| --bz-border-strong | --bz-success-tint | 4.17 |
| --bz-border-strong | --bz-warning-tint | 4.08 |
| --bz-border-strong | --bz-danger-tint | 4.05 |
| --bz-primary | --bz-surface | 8.39 |
| --bz-primary | --bz-bg | 7.51 |
| --bz-saved | --bz-surface | 9.82 |
| --bz-saved | --bz-bg | 8.79 |
| --bz-saved | --bz-surface-muted | 8.12 |
| --bz-saved | --bz-surface-raised | 9.90 |
| --bz-success | --bz-surface | 4.65 |
| --bz-warning | --bz-surface | 3.45 |
| --bz-danger | --bz-surface | 6.43 |
| --bz-success-text | --bz-success-tint | 6.16 |
| --bz-warning-text | --bz-warning-tint | 6.29 |
| --bz-danger-text | --bz-danger-tint | 6.51 |
| --bz-primary-text | --bz-primary-soft | 9.02 |
| --bz-star-stroke | --bz-surface | 5.83 |
| --bz-star-stroke | --bz-bg | 5.22 |
| --bz-star-stroke | --bz-surface-muted | 4.82 |
| --bz-star-stroke | --bz-surface-raised | 5.87 |
| --bz-focus-ring | --bz-surface | 11.36 |
| --bz-focus-ring | --bz-bg | 10.17 |
| --bz-focus-ring | --bz-surface-muted | 9.39 |
| --bz-focus-ring | --bz-surface-inset | 8.80 |
| --bz-focus-ring | --bz-focus-inner | 11.55 |
| --bz-focus-inner | --bz-primary | 8.53 |
| --bz-focus-inner | --bz-primary-hover | 9.98 |
| --bz-focus-inner | --bz-sale | 10.13 |
| --bz-focus-inner | --bz-success | 4.73 |
| --bz-focus-inner | --bz-warning | 3.51 |
| --bz-focus-inner | --bz-danger | 6.54 |
| --bz-focus-inner | --bz-saved | 9.99 |

The CI contrast matrix encodes exactly these declared pairs for the
light theme (dark and fallback matrices belong to the dark seat),
asserts the floors above, and fails on any pair a component uses
that is not declared here.

## 6. Colour-vision separation: lightness ranks and delta-L floors

Fixed lightness rank of solid fills, lightest to darkest, to be held
in the same order in the dark theme (Phase 1: rank order light
equals dark):

marigold star fill 72.5, warning 57.0, success 48.5, danger 39.7,
primary 32.5, saved 28.1, sale 27.7.

Phase 1 delta-L floors, all met:

| Pair | Floor | Actual delta-L |
|---|---|---|
| sale vs danger (sale darker and bluer: b* 14.1 vs 40.4) | 10 | 11.9 |
| warning vs marigold (warning deeper) | 15 | 15.5 |
| success vs primary (success lighter, yellow-green paddy) | 12 | 16.0 |

Alternative-state pairs (states that substitute for each other in
one slot: toast kinds, stock states, banner kinds) all meet the
Phase 1 minimum separation law of 12 where required and never fall
below 8: success vs warning 8.5, success vs danger 8.8, warning vs
danger 17.3, saved vs danger 11.5. This is why the warning fill is a
bright amber with dark on-text instead of a dark amber with white
on-text: a dark amber would collapse onto success and danger in
lightness under deuteranopia and protanopia, while the bright amber
keeps a full rank step above success and stays 15.5 below marigold.
The semantic `-text` variants are all dark by AA necessity and are
exempt from pairwise separation for the same reason tints are
(Phase 1): icon shape, kind word and banner edge carry the state,
colour is the third cue.

Co-occurring pairs that are not alternative states carry named
redundant-encoding exemptions, each with at least two non-colour
cues: saved vs sale (delta-L 0.4; separated by blue axis, b* -35.6
vs 14.1, which survives deuteranopia and protanopia; cues are heart
shape with label versus rectangular percent chip, and fixed
positions on the card); primary vs danger (7.2; blue axis b* -9.6
vs 40.4; cues are button shape and label versus error icon and
word); primary vs saved (4.4; cues are button versus labelled heart
toggle); primary vs sale (4.8; cues are action button versus percent
chip). No exemption is claimed for any alternative-state pair.

## 7. Banned combinations

- `--bz-accent` anywhere except star and histogram fill; marigold
  badges, buttons, focus rings, prices, category fills, product art.
- `--bz-border` as a control boundary, input border, selected ring
  or empty-star stroke.
- `--bz-primary` as text; `--bz-text` or `--bz-text-muted` on
  `--bz-primary`, `--bz-sale`, `--bz-success` or `--bz-danger`
  (use the matching `-on-*`); white on `--bz-warning` (use
  `--bz-on-warning`); any text on `--bz-accent` or `--bz-scrim`.
- Semantic fill as body text (use `-text`); semantic tint without
  icon, kind word and `-text` edge; warning for marketing urgency.
- `--bz-sale` for errors, stock, countdowns or more than one
  element per card; `--bz-danger` for sale or wishlist; `--bz-saved`
  for errors, sale or badges.
- Price, total, savings or free amounts in any colour except
  `--bz-text` (was-price in `--bz-text-muted` with label); pending
  price rendered as zero or free in any colour.
- Category tints encoding state, selection, price or stock; tint
  change as the only selected cue; category icon in a semantic or
  marigold colour.
- Focus ring in marigold or any semantic family colour; single-ring
  focus; focus shown by tint or shadow change alone.
- Opacity, blur or backdrop-filter as a state, disabled or scrim
  substitute; raw hex or `--bz-p-*` references inside components;
  host overrides that break a declared pair (the matrix, not taste,
  arbitrates).

## 8. Handoffs and open items

- **Dark seat:** hold the section 6 rank order and the alternative-
  state delta-L floor of 10 in dark; dark warning stays a distinct
  token from marigold; dark primary stays bluer and darker than dark
  success; declare the dark pair matrix against the same floors.
- **Token-architecture seat:** 41 colour tokens plus 3 existing
  non-colour tokens leaves 8 of the 52 cap for non-colour additions.
  Alias blocks carry these light literals with dark media-query
  overrides; body CSS uses aliases with no fallbacks.
- **Apply phase:** migrate non-star `--bz-accent` uses (18 current
  references library-wide at Phase 1 count) to primary, sale or
  semantic fills; move count badges off marigold to primary; encode
  section 5 as the CI contrast matrix data.
- **Deferred with reason:** host brand re-theming beyond token
  override is out of scope here; any host override must re-pass the
  declared matrix, which is a validator concern, not a colour
  decision. Product-art palette mapping onto category tints belongs
  to the product-imagery seat, bound by the same decorative-only
  rule and the marigold ban.
