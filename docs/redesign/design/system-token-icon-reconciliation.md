# BazaarUI redesign — token alias pattern, canonical token inventory, canonical icon registry

Seat 85 of 100, Phase 2 (design), systems reconciliation seat. Design spec
only; no product code, no builds. This file settles every token-name,
token-count, icon-key and showcase query-key dispute left open by seats
1–84 and recorded in `docs/redesign/design-integration.md`. Where this
file rules, sibling specs are overridden as listed in section 9
(Conflicts); appliers implement this file, not the overridden text.
Canonical colour values are transcribed from seat 1
(`colour-light.md`) and seat 2 (`colour-dark-cvd.md`) into the ratified
tables of section 2, which are the only places in this file where hex
values appear. Everywhere else, token names only.

Standing law restated because it constrains every ruling below: zero
emoji anywhere; everything custom-built including icons; single-file
zero-dependency Web Components; only semantic tokens cross into
components; semantic cap 52; colour is never the only signal; no
external assets, fonts, CDNs or icon libraries.

## 1. Counting rule and budget verdict

**Ruling 1.1 — the cap counts semantic slots, and a scale family is one
slot.** Seat 1 left 8 slots (41 colour + 3 existing non-colour = 44 of
52); seat 2 reserved 11 (41 colour, existing non-colour inside the
reserve). Both arithmetics are superseded by one explicit rule, which
is the rule seats 3–6 already designed against: a numbered or stepped
scale (`--bz-space-*`, `--bz-radius-*`, `--bz-shadow-*`,
`--bz-duration-*`, `--bz-ease-*`, `--bz-control-h*`) is one semantic
slot, because its steps are one design decision with one host-override
surface, exactly as seat 3 stated for spacing. Colour tokens count
individually, because each carries an independent contrast pair.

Final budget:

| Block | Slots |
|---|---:|
| Colour semantic tokens (section 2) | 41 |
| Spacing scale family | 1 |
| Radius scale family (incl. legacy `--bz-radius`) | 1 |
| Shadow scale family (incl. legacy `--bz-shadow`) | 1 |
| Control-height family | 1 |
| Motion family (durations, easings, loop periods) | 1 |
| Typography family (`--bz-font`, `--bz-font-mono`, `--bz-type-scale`) | 1 |
| Shell geometry family (gutter, shell widths, chrome heights, scroll pads) | 1 |
| Z-index band family | 1 |
| **Total spent** | **49 of 52** |
| Unspent reserve (future colour token only by retirement, section 2.4) | 3 |

Rationale: this honours seat 2's 11-slot non-colour reserve (8 spent,
3 unspent) and seat 1's warning that colour must not grow: colour is
frozen at exactly 41, and the 3 unspent slots are not a licence to add
colour — any new colour token still retires an existing one in the
same change (seat 2 freeze, ratified). The reserve exists for one
future non-colour family (for example a chart-pattern family) without
reopening the cap.

**Ruling 1.2 — private aliases and recipes spend nothing.**
Per-component `--_*` aliases (section 4), category tint recipes
(section 3.3), and component-local geometry (chip heights, badge
sizes, compare sticky offset) are not semantic tokens and never count
against the cap, provided they are derived from, or literal copies of,
the canonical tables and are validator-checked for drift.

## 2. Canonical colour token inventory (41, complete)

### 2.1 How the two 41s reconcile

Seat 1's 41 and seat 2's 41 are different sets. Seat 1 includes six
category tokens (`--bz-cat-1` … `--bz-cat-6`) and excludes
`--bz-sale-soft`, `--bz-sale-text`, `--bz-saved-soft`,
`--bz-saved-text`, `--bz-info-text`, `--bz-info-tint`. Seat 2 includes
those six and treats category tints as private recipes. The final set
is seat 2's set, for three reasons: (a) sale/saved soft+text pairs are
referenced by name across batches 3–6 and have no fallback mapping
that preserves the sale/saved distinction; (b) category tints are
decorative, encode nothing, and are selected by category key, so they
fail the test for a semantic token (a host re-theming category tints
by token would break the equal-lightness band law); (c) 21 category
keys cannot be served by 6 tokens without a recipe layer anyway, so
the recipe layer is the system and the 6 tokens are redundant.

Consequences, each ruled in section 2.3: `--bz-cat-1` … `--bz-cat-6`
are retired as tokens (their light values survive as the seed of the
light recipe band, section 3.3); light values for sale/saved soft and
text are derived by the documented mix recipe (section 2.2); info
keeps its two tokens but has no hue in light (section 2.3).

### 2.2 Derived light values (computation shown)

The documented recipe (seat 2 section 5.1) is: soft tint =
`color-mix(in srgb, family fill P%, surface)`, with P chosen so the
tint lands in the theme's tint lightness band. The recipe reproduces
seat 2's dark fallback hexes exactly (verified by recomputation:
primary-soft, sale-soft and saved-soft dark mixes land byte-identical
on seat 2's static fallbacks), so it is safe to run in reverse for
light. Light tint band, from seat 1's declared tints, is L* 90.5–93.5.

- `--bz-sale-soft` (light): sale fill mixed at 10% into light surface.
  At the dark percentage (20%) the light tint would land at L* 85.1,
  below the band, because the light sale fill is far darker than the
  dark sale fill; 10% lands at L* 92.4, inside the band. Declared
  pairs at the derived value: text on sale-soft 12.30:1, sale-text on
  sale-soft 8.36:1, text-muted on sale-soft 6.00:1 — all pass the
  4.5:1 text floor.
- `--bz-saved-soft` (light): saved fill mixed at 12% (the same
  percentage as dark) into light surface, landing at L* 91.3, inside
  the band. Pairs: text 11.96:1, saved-text 8.00:1, text-muted
  5.83:1 — all pass.
- `--bz-sale-text` (light) equals the `--bz-sale` fill value. Seat 1
  already declares sale as text on surface at 9.96:1, on bg at 8.92:1
  and on surface-muted at 8.24:1, so no separate light text value is
  needed; the token exists because in dark, fill and text diverge
  (dark sale fill cannot carry text duty on raised surfaces). Same
  value, two tokens, one declared pair set — the validator must not
  flag the duplicate value as an undeclared alias (section 4.3,
  exception E-dup-1).
- `--bz-saved-text` (light) equals the `--bz-saved` fill value, by the
  same argument (seat 1: saved on surface 9.82:1). Validator exception
  E-dup-2.
- `--bz-info-tint` / `--bz-info-text` (light) equal
  `--bz-primary-soft` / `--bz-primary-text` values respectively
  (section 2.3). Validator exceptions E-dup-3, E-dup-4.

These four duplicate-value pairs are the only permitted duplicates in
the inventory. In dark all 41 values are distinct except where seat 2
already declares equality, which is none.

### 2.3 Name and role disputes, ruled

- **Info: tokens kept, hue denied in light.** Seat 1 ratified "info
  has no hue and no tokens"; seat 2 kept `--bz-info-text` and
  `--bz-info-tint` with a pale periwinkle dark value. Final ruling:
  the tokens exist (batches 3–6 reference them; removing them would
  force info banners to alias primary tokens, after which a host
  re-theming primary silently re-themes info, and dark info could
  never diverge from a COD panel). In light, info has no hue: its
  values are exactly primary-soft and primary-text, so seat 1's
  visual law holds byte-for-byte. In dark, seat 2's periwinkle values
  stand, because dark primary-soft is a saturated teal panel and an
  info banner identical to a COD panel fails the distinguishability
  seat 2 measured (info-text vs primary-text delta-L 12.0). There is
  no `--bz-info` fill and no `--bz-on-info`, ever; specs referencing
  them migrate to the pair above. Info is still distinguished by icon
  shape first, kind word second, tint third, in both themes.
- **Star stroke name: `--bz-star-stroke` wins; `--bz-star-edge` is
  retired.** Seat 1 named it star-stroke (32 references library-wide),
  seat 2 named it star-edge (6 references). One token, seat 1's name,
  seat 2's dark value. Appliers rename every star-edge reference.
- **Focus names: `--bz-focus-inner` and `--bz-focus-ring` win;
  `--bz-focus-ring-inner` and `--bz-focus-ring-outer` are retired.**
  The outer ring is `--bz-focus-ring` (the name seats 1 and 2 both
  use; 118 references), the inner ring is `--bz-focus-inner` (113
  references). The focus-ring-inner/outer spellings (16 and 11
  references, mostly inputs and OTP) migrate. Geometry (2px inner,
  3px outer, seat 7) is unchanged; only names settle.
- **Sponsored pair: no tokens.** `--bz-sponsored-bg` and
  `--bz-sponsored-text` (badges-chips) are rejected as semantic
  tokens. Sponsored is a disclosure, not a state family; giving it a
  hue invites it to compete with sale and semantic tints, and the
  integration interim ruling already requires the sponsored chip to
  be body-first (word before colour). Canonical mapping:
  sponsored chip = `--bz-surface-muted` fill, `--bz-text-muted`
  label, `--bz-border-strong` edge, visible "Sponsored" word (Bangla
  equivalent attribute-overridable). The same rejection applies to
  the sibling invented pairs in badges-chips: `--bz-new-bg` /
  `--bz-new-text` map to `--bz-primary-soft` / `--bz-primary-text`
  (new-arrival is a calm positive, primary family); `--bz-neutral-soft`
  / `--bz-neutral-text` map to `--bz-surface-muted` / `--bz-text`;
  `--bz-voucher-soft` / `--bz-voucher-text` map to
  `--bz-warning-tint` / `--bz-warning-text` only where the voucher
  surface already carries the ticket icon and expiry word, otherwise
  to the neutral mapping — voucher gold must never become a second
  marigold. Likewise rejected as tokens wherever they appear:
  `--bz-danger-soft`, `--bz-success-soft`, `--bz-warning-soft`
  (the canonical suffix is `-tint` for semantic families, `-soft` for
  primary/sale/saved; soft spellings of semantic families migrate to
  `-tint`), `--bz-disabled-fill`, `--bz-disabled-text`,
  `--bz-text-disabled`, `--bz-placeholder`, `--bz-link`,
  `--bz-skeleton`, `--bz-skeleton-sheen`, `--bz-badge-ring`,
  `--bz-chip-border`, `--bz-primary-soft-text`, `--bz-sale-soft-text`,
  `--bz-primary-active`, `--bz-sale-hover`, `--bz-danger-hover`,
  `--bz-marigold`, `--bz-focus`. Their canonical mappings are the
  ones seats 1 and 2 already declared: disabled = text-muted on
  surface-muted with reason; placeholder = text-muted; link =
  primary-text with underline; skeleton = surface-inset blocks;
  hover/active of sale and danger reuse the fill (no hover token
  exists for non-primary fills; press feedback is motion, not
  colour); primary-active = primary-hover.
- **Category tints: recipes, not tokens** (section 3.3).
  `--bz-cat-*` token references in any spec migrate to the private
  recipe aliases defined there.

### 2.4 The ratified table

Light values: seat 1, plus section 2.2 derivations marked (derived).
Dark values: seat 2. Roles are one line each; full usage law remains
in seats 1 and 2. This table is the single source appliers copy from.

| # | Token | Role | Light | Dark |
|---:|---|---|---|---|
| 1 | `--bz-bg` | Page background | #F6F0E2 | #171513 |
| 2 | `--bz-surface` | Card/panel/sheet fill | #FFFDF7 | #1E1C1A |
| 3 | `--bz-surface-muted` | Quiet bands, neutral chips, disabled fill | #F0E7D3 | #272421 |
| 4 | `--bz-surface-inset` | Wells, input rest, skeleton, progress track | #EAE0C9 | #0F0E0C |
| 5 | `--bz-surface-raised` | Raised cards, sticky chrome, popovers | #FFFEFA | #2E2C28 |
| 6 | `--bz-surface-overlay` | Modal/drawer/menu/toast fill | #FFFFFF | #373431 |
| 7 | `--bz-text` | Primary text, prices, money | #1D2A23 | #F7ECDE |
| 8 | `--bz-text-muted` | Secondary text, meta, was-price | #4C5A50 | #CDBFAC |
| 9 | `--bz-border` | Decorative hairlines only | #D9CFB8 | #4B463F |
| 10 | `--bz-border-strong` | Control boundaries, empty-star stroke | #776F5C | #958A7A |
| 11 | `--bz-primary` | River teal solid fill | #09555B | #1DA3C2 |
| 12 | `--bz-primary-hover` | Primary hover/active fill | #074A50 | #2CBADA |
| 13 | `--bz-on-primary` | Text/icon on primary fills | #FFFFFF | #04262B |
| 14 | `--bz-primary-soft` | Calm tint: COD, info (light), selected soft | #DCEEE9 | #1E3438 |
| 15 | `--bz-primary-text` | Teal text/icons on light/dark surfaces, links | #06444A | #41CBEB |
| 16 | `--bz-sale` | Brick-wine sale fill, one element per card | #7C1D2E | #AD4269 |
| 17 | `--bz-on-sale` | Text/icon on sale fill | #FFFFFF | #FFF2F4 |
| 18 | `--bz-sale-soft` | Sale panel/chip surface | #F2E7E3 (derived) | #3B242A |
| 19 | `--bz-sale-text` | Sale percent/save text, sale badge edge | #7C1D2E (derived) | #FF6FA4 |
| 20 | `--bz-saved` | Jam violet filled heart | #5E2B7A | #FFA6D1 |
| 21 | `--bz-saved-soft` | Saved chip/panel surface | #ECE4E8 (derived) | #392D30 |
| 22 | `--bz-saved-text` | Saved chip label text | #5E2B7A (derived) | #FFC8E2 |
| 23 | `--bz-success` | Paddy green solid fill | #3F822C | #81F135 |
| 24 | `--bz-success-text` | Success heading/edge/text | #2F611F | #8BFD40 |
| 25 | `--bz-on-success` | Glyph/text on success fill | #FFFFFF | #16260A |
| 26 | `--bz-success-tint` | Success banner surface | #E2EFD8 | #29331D |
| 27 | `--bz-warning` | Burnt amber solid fill | #B87D0E | #ED9913 |
| 28 | `--bz-warning-text` | Warning heading/edge/text | #7A4703 | #FFBD54 |
| 29 | `--bz-on-warning` | Glyph/text on warning fill (dark ink) | #241A05 | #2E1A02 |
| 30 | `--bz-warning-tint` | Warning banner surface | #F6E7C8 | #3B2E19 |
| 31 | `--bz-danger` | Clear red solid fill | #B3261E | #ED412B |
| 32 | `--bz-danger-text` | Error heading/edge/text | #9C1F18 | #FF8E80 |
| 33 | `--bz-on-danger` | Glyph/large text on danger fill only | #FFFFFF | #200400 |
| 34 | `--bz-danger-tint` | Danger banner, destructive button surface | #F9E3DE | #4E251E |
| 35 | `--bz-info-text` | Info heading/edge/text (no light hue) | #06444A (derived) | #D1DCFF |
| 36 | `--bz-info-tint` | Info banner surface (no light hue) | #DCEEE9 (derived) | #323133 |
| 37 | `--bz-accent` | Marigold star/histogram fill, nothing else | #F0A202 | #FFC31F |
| 38 | `--bz-star-stroke` | Filled-star outline | #8A5A00 | #BC770F |
| 39 | `--bz-focus-ring` | Outer focus ring | #063F4A | #A2D8FF |
| 40 | `--bz-focus-inner` | Inner focus ring | #FFFFFF | #0D1114 |
| 41 | `--bz-scrim` | Modal/drawer backdrop only | rgb(23 32 27 / 0.56) | rgb(5 4 3 / 0.76) |

Freeze rule: this set is closed. A future colour token requires
retiring one row above in the same change, re-running both contrast
matrices, and recording the retirement in design-integration. The
declared contrast pairs are seat 1 section 5 (light, plus the four
derived pairs in section 2.2 above) and seat 2 section 7 (dark);
a pair not declared there is banned.


## 3. Non-colour families, shell geometry, z bands, category recipes

### 3.1 Canonical non-colour names (interface disputes ruled)

Spacing/radius canonical names win over buttons/inputs interface
names, because seats 3 and 4 own the scales and their names are
already referenced by every later batch.

| Family | Canonical tokens | Retired interface names and migration |
|---|---|---|
| Spacing | `--bz-space-0` … `--bz-space-14` (seat 3 scale, rem values) | `--bz-space-field-gap`, `--bz-space-label-gap`, `--bz-space-message-gap` are private aliases in inputs, never semantic; they alias space steps 6, 3, 3 respectively |
| Radius | `--bz-radius-xs` 4px, `-sm` 8px, `-md` 12px, `-lg` 16px, `-xl` 20px, `-sheet` 24px, `-pill` 999px, `-round` 50%; legacy `--bz-radius` = `-md`, host-facing only | `--bz-radius-control` -> `-md`; `--bz-radius-control-lg` -> `-lg`; `--bz-radius-small` -> `-sm` |
| Shadow | `--bz-shadow-0` … `--bz-shadow-4`, `--bz-shadow-sticky-top`, `--bz-shadow-sticky-bottom` (seat 4 values, light/dark); legacy `--bz-shadow` = `-2`, host-facing only | `--bz-shadow-raised`, `--bz-shadow-overlay`, `--bz-shadow-none`, `--bz-shadow-inset-selected` migrate to `-2`, `-4`, `-0`, and the selected inset ring recipe (not a shadow token) |
| Control height | `--bz-control-h-min` max(44px, 2.75rem), `--bz-control-h` max(44px, 3rem), `--bz-control-h-nav` max(44px, 3.25rem), `--bz-control-h-primary` and `--bz-control-h-lg` max(44px, 3.5rem) | `--bz-control-height` -> `--bz-control-h`; `--bz-control-height-compact` -> `--bz-control-h-min`; `--bz-target`, `--bz-chip-h-s/m/l`, `--bz-badge-h`, `--bz-badge-dot` are component geometry, not tokens |
| Motion | `--bz-duration-0` 0ms, `-1` 120ms, `-2` 180ms, `-3` 240ms, `-4` 300ms; `--bz-ease-enter`, `--bz-ease-exit`, `--bz-ease-standard`, `--bz-ease-linear`; `--bz-period-spinner` 900ms, `--bz-period-shimmer` 1400ms (seat 6) | `--bz-motion-fast`, `--bz-motion-ease`, `--bz-motion-duration-fast`, `--bz-delay-0` migrate to duration-1, ease-standard, duration-1, duration-0 |
| Typography | `--bz-font`, `--bz-font-mono`, `--bz-type-scale` (seat 5; the only three host type tokens) | `--bz-lh-*` line-height names are private aliases, never semantic |
| Border width | private aliases only: hairline 1px, emphasis 1.5px, strong 2px (seat 4 geometry) | `--bz-border-width-*` never crosses as a semantic token; components alias the literal |
| Direction | no token | `--bz-dir-sign`, `--bz-dir` are banned; direction is logical properties plus the icon flip registry |

### 3.2 Shell/sticky heights and z-index bands (new, this seat owns)

Shell geometry family, values per seat 3 section 6 (the shell sets
them; components only read them through aliases):

| Token | Value rule | Set by |
|---|---|---|
| `--bz-gutter` | space-6/7/8/9/10 by viewport band (seat 3 table) | shell |
| `--bz-shell-max` | 75rem | shell (static) |
| `--bz-shell-wide` | 90rem | shell (static) |
| `--bz-shell-reading` | 45rem | shell (static) |
| `--bz-shell-form` | 40rem | shell (static) |
| `--bz-header-h` | current sticky header height (109/65/121px by band and state) | shell, from header state |
| `--bz-header-h-compact` | 61px mobile, 65px otherwise | shell, static per band |
| `--bz-bottom-bar-h` | 64px plus safe-area inset, or 0 | shell |
| `--bz-sticky-bar-h` | 72px plus safe-area inset when a buy/place-order bar is claimed, else `--bz-bottom-bar-h` | shell, claim protocol |
| `--bz-scroll-pad-top` | header-h-compact + 16px | shell |
| `--bz-scroll-pad-bottom` | sticky-bar-h + 16px | shell |

Retired: `--bz-toolbar-h` (toolbar offset is header-h-compact + 16px,
computed, not tokenised), `--bz-sticky-top`, `--bz-sticky-bottom`,
`--bz-compare-sticky-top` (host-passed offset property on the compare
component, not a global token).

Z-index bands. No seat delivered `--bz-z-*` tokens; several specs
invented local literals, including a toast literal near the 32-bit
ceiling. That literal is banned. Bands are global, sparse, and the
only legal global z values; local stacking inside a component
(badge over icon, focus ring over card, sticky table corner) uses
small integers 1–4 inside its own stacking context and is not
tokenised.

| Token | Value | Band contents |
|---|---:|---|
| `--bz-z-base` | 0 | Page flow, cards, rails |
| `--bz-z-sticky` | 100 | Header, bottom nav, sticky action bars, sticky summary/sidebar |
| `--bz-z-popover` | 200 | Menus, sort/filter popovers, search suggestions, tooltips |
| `--bz-z-toast` | 300 | Toast stack (above popover, below scrim: a modal always outranks a toast) |
| `--bz-z-scrim` | 400 | Modal/drawer/sheet backdrop |
| `--bz-z-overlay` | 500 | Drawer, sheet, dialog, lightbox (above its own scrim) |
| `--bz-z-skip` | 600 | Skip link when focused; nothing else, ever |

Rules: a component declares exactly one band token for its outermost
positioned layer; arithmetic on band tokens (`calc(var(--bz-z-*) + 1)`)
is banned — order inside a band is DOM order; nested overlays (dialog
from drawer) stack by DOM order within the overlay band with one
scrim per overlay, never by inventing a higher band. The overlay
stack (focus trap order), not z arithmetic, decides what is on top
(cart-drawer law, ratified).

### 3.3 Category tint recipes for all 21 cat- keys

Category tints are private recipes in the category-rail / product-art
alias blocks, selected by category key, spending zero semantic
budget. The dispute — 6 light tokens vs 8 dark recipes vs 21 keys —
settles as: 21 keys, 8 hue families, one recipe per family per theme.
No hue is invented: the eight hues are exactly seat 2's documented
category hues; every key is assigned to its nearest documented family
by meaning (electronics family also serves appliance, computer,
phone, automotive; home family serves furniture and tools; fashion
family serves bags and shoes; beauty family serves jewellery and
watches; grocery family serves health and pet; kids family serves
toys). Dark recipe is seat 2's documented derivation (fully saturated
source, HSV saturation 75%, value 95%, mixed into dark surface at the
percentage landing in the L* 20.8–21.1 band); seat 2's eight fallback
values stand byte-for-byte for their keys, and family siblings reuse
the family recipe. Light recipe is the same band discipline mirrored:
HSL(hue, 42%, lightness tuned per hue) landing in seat 1's L*
90.5–93.5 band, replacing the retired `--bz-cat-1` … `--bz-cat-6`
literals (which covered only six unnamed slots and cannot key 21
categories). Computed light pairs: text on every light tint is
12.00:1 or better, text-muted 5.85:1 or better; dark text on every
dark tint is 10.85:1 or better (seat 2 table plus family reuse).
Category icon is `--bz-primary-text` in light, `--bz-text` in dark
(seat 2), label is `--bz-text`, selected is ring + weight + check,
never a stronger tint and never a filled icon.

Ratified recipe table (fallback literals; the mix/HSL recipe is the
authoring form, the literal is what alias blocks carry):

| Hue family (hue) | Keys | Light fallback | Dark mix % | Dark fallback |
|---|---|---|---:|---|
| kids (8) | cat-baby, cat-toys | #F3E4E2 | 22% | #4D2922 |
| home (24) | cat-home-living, cat-furniture, cat-tools | #F2E6DE | 17% | #422E20 |
| grocery (130) | cat-grocery, cat-health, cat-pet | #D7EFDB | 13% | #223822 |
| sports (175) | cat-sports | #D4EDEB | 12% | #223632 |
| electronics (215) | cat-electronics, cat-appliance, cat-computer, cat-phone, cat-automotive | #E2E9F3 | 21% | #253347 |
| books (250) | cat-books | #E8E6F5 | 36% | #342868 |
| beauty (275) | cat-beauty, cat-jewellery, cat-watches | #EEE6F5 | 28% | #442556 |
| fashion (330) | cat-fashion, cat-bags, cat-shoes | #F3E2EB | 23% | #4F2437 |

Unknown category key: no tint (surface-muted) plus the `categories`
core icon; never a guessed hue. Marigold hue is not a category family
(home clay at tint strength is the nearest warm, per seat 2).

## 4. Alias pattern (exact template and validator drift rules)

### 4.1 The per-component alias block

Every component carries exactly one alias block, at the top of its
style, mapping each semantic token it uses to a private `--_*` name.
Body CSS references private aliases only, with no fallbacks. The
template below is normative in structure; literal values are copied
from section 2.4 (written here as LIGHT/DARK placeholders because hex
lives only in the ratified tables):

```css
:host {
  /* colour aliases: semantic -> private, light literal as fallback */
  --_surface: var(--bz-surface, LIGHT);
  --_text: var(--bz-text, LIGHT);
  --_primary: var(--bz-primary, LIGHT);
  /* … one line per semantic token this component uses, sorted … */
  /* non-colour aliases */
  --_sp-6: var(--bz-space-6, 1rem);
  --_radius-md: var(--bz-radius-md, 12px);
  --_ctl: var(--bz-control-h, max(44px, 3rem));
  color-scheme: light;
}
@media (prefers-color-scheme: dark) {
  :host {
    --_surface: var(--bz-surface, DARK);
    --_text: var(--bz-text, DARK);
    --_primary: var(--bz-primary, DARK);
    color-scheme: dark;
  }
}
:host([theme="dark"]) {
  --_surface: DARK; --_text: DARK; --_primary: DARK;
  color-scheme: dark;
}
:host([theme="light"]) {
  --_surface: LIGHT; --_text: LIGHT; --_primary: LIGHT;
  color-scheme: light;
}
```

Rules:

1. **Naming.** Private alias = `--_` + semantic name without the
   `bz-` prefix (`--bz-surface-muted` -> `--_surface-muted`,
   `--bz-space-6` -> `--_sp-6` is the one sanctioned shortening, seat
   3). No component invents a private name that shadows another
   semantic token.
2. **Precedence** (seat 2 section 10.1, ratified): explicit `theme`
   attribute on the component wins over host tokens and OS; host
   `--bz-*` tokens win over OS; OS `prefers-color-scheme` wins over
   the light default. `theme="system"` means the OS level. The
   explicit-theme blocks deliberately ignore host variables, so a
   host that sets light tokens plus `theme="dark"` gets true dark;
   a host wanting brand values in both schemes sets them under its
   own `[data-bz-theme="dark"]` selector without the theme attribute.
3. **`:host-context` is rejected.** Seat 2 left the ancestor-attribute
   mechanism to this seat. `:host-context` support is uneven and its
   matching cost is paid by every component on every style recalc;
   instead the shell/showcase sets `theme` on each mount point (or
   relies on host tokens, which inherit through shadow boundaries
   normally). Precedence levels are unchanged. This overrides seat 2
   section 10.1's sketch.
4. **Soft/tint aliases** carry the static fallback literal first,
   then the seat 2 `@supports` color-mix re-declaration inside the
   same scheme block. Contrast-critical aliases (text, on-, fills,
   borders, focus) are always literals, never mixes.
5. **Non-colour aliases** have no dark block unless the value differs
   by theme (shadow steps do; spacing, radius, control height,
   motion, shell geometry and z bands do not). Reduced-motion
   collapse is one canonical dual-trigger block per seat 6, applied
   to the duration aliases, not per-component invention.
6. **Forced-colors** block per component maps aliases to system
   colours per seat 2 section 11 / seat 7; it comes last and wins
   over every scheme block.
7. Theme switching is a patch, never a re-render; no node identity,
   focus, scroll or live-region state is lost on a scheme flip.

### 4.2 How host theming overrides

A host themes by setting semantic `--bz-*` tokens on any ancestor;
they inherit into the shadow tree and the alias `var()` picks them
up. Hosts never set private `--_*` names (validator cannot see host
CSS, so this is a documented contract: private names may change
without notice). A host override that breaks a declared contrast
pair is the host's defect; the docs must say so, and the showcase
foundations page must show the pair matrix so hosts can self-check.
Host overrides of soft/tint tokens replace the recipe result; host
overrides of a fill do not recompute its tint on the fallback path,
and do follow through color-mix where supported — both behaviours
are documented, neither is a bug (seat 2 section 5.1, ratified).

### 4.3 Validator drift rules (token slice, all hard failures)

- **V-T1 raw hex:** no hex literal, `rgb()`/`hsl()` colour literal, or
  named colour anywhere in a component except inside its alias block
  fallback positions, where the literal must equal the section 2.4
  table value for that token and scheme. Category recipe literals
  must equal section 3.3. Scene/art token fills follow their seats'
  palette rules with the same literal-equality check.
- **V-T2 primitive refs:** any `--bz-p-*` reference inside a component
  fails. Primitives exist only in theme.css and the contrast matrix.
- **V-T3 unknown semantic:** any `--bz-*` reference not in sections
  2.4, 3.1 or 3.2 fails — this is what kills retired names
  (star-edge, focus-ring-inner, sponsored pair, cat- tokens,
  control-height) at apply time instead of by review.
- **V-T4 unused alias:** a private alias declared but never referenced
  in body CSS fails (dead weight in a size-budgeted file). Exception:
  none. An alias referenced only inside a media/forced-colors block
  counts as used.
- **V-T5 missing alias:** body CSS referencing a semantic `--bz-*`
  directly, or a private alias with a fallback, fails. Fallbacks live
  in the alias block only, exactly once per token per scheme.
- **V-T6 fallback drift:** alias fallback literal not equal to the
  canonical table (including dark-block literals and soft-tint
  static fallbacks) fails. This is checked against data generated
  from section 2.4/3.3, never against another component.
- **V-T7 duplicate values:** two semantic tokens with identical
  light-and-dark value pairs fail, except the four declared light
  duplicates E-dup-1…4 (section 2.2), which are distinct in dark.
- **V-T8 count:** semantic colour token count in theme.css/manifest
  data equals 41; family count equals 8; total slots at most 52.
- **V-T9 z discipline:** global z-index declarations use band tokens
  only; numeric z literals above 4 fail; the banned near-ceiling
  toast literal fails by this rule.
- **V-T10 accent confinement:** `--bz-accent` (or its alias) outside
  rating-star/histogram selectors fails, per seat 1.


## 5. Canonical icon registry (172 keys)

### 5.1 Reconciliation verdict

Seat 23's provisional registry (132 entries: 62 core + generic + 12
fill + 16 cat + 6 pay + 11 empty + 24 prod) is superseded. Delivered
glyphs exceed it in every family, the provisional core-62 cap is stale
(design-integration R5, ratified), and promo/trust namespaces were
accepted after seat 23 wrote. The canonical registry is **172 keys**:
102 core (90 outline incl. generic and the 8 assignments in section
5.3, plus 12 fill variants), 21 cat, 6 pay, 11 empty, 25 prod, 4
promo, 3 trust. Promo keys additionally carry variants (section 5.4),
so manifest entries number 172 keys with 8 extra promo variant
entries (4 keys × hero/slim/inline = 12 entries for 4 keys), 180
entries total. Counts on every showcase page are generated from the
manifest, never typed.

Naming settlements carried in (design-integration R1–R4 plus batch
flags): `categories` canonical, no `categories-grid` (`grid-view` is
the distinct action key); `close` canonical, `x` removed; tray-style
`share` canonical, no `share-forward`; `error-cross` octagon outline
only, no `error-disc`, no semantic-filled error variant; `ticket`
canonical over `coupon`; `info-circle` canonical over `info`;
`flash` canonical over `bolt`; `box` canonical over `package`;
`chat` delivered by seat 13 (notification-centre flag closed);
selected category is ring + weight + check, never a filled cat icon.
Filled-base ownership: heart/bookmark seat 13, star/check-disc/
warning-triangle seat 15, play seat 22; seat 22 silhouettes canonical
for both states. Cart and cart-fill flip in RTL (R1).

### 5.2 The canonical key list

Family = manifest `family` (section 5.4). ViewBox: core/cat/pay
`0 0 24 24`, empty `0 0 120 120`, prod `0 0 240 240`, promo by
variant, trust spot canvas per seat 24. Flip = RTL registry flag.
Pair = filled-variant pairing (`-fill` key, or the outline key for a
fill entry, or —). Label pairing per seat 23 section 3.4 stands
unchanged and is not repeated per row.

Core outline, navigation/commerce (seat 13, 19 keys, viewBox 24):

| Key | Flip | Pair |
|---|---|---|
| home | keep | home-fill |
| categories | keep | categories-fill |
| cart | flip | cart-fill |
| heart | keep | heart-fill |
| user | keep | user-fill |
| search | keep | — |
| bell | keep | bell-fill |
| pin | keep | pin-fill |
| store | keep | — |
| menu | keep | — |
| close | keep | — |
| chevron-down | keep | — |
| chevron-up | keep | — |
| chevron-left | flip | — |
| chevron-right | flip | — |
| bookmark | keep | bookmark-fill |
| chat | flip | — |
| phone | keep | — |
| mail | keep | — |

Core outline, actions (seat 14, 27 keys; `x` removed, section 5.3):

| Key | Flip | Pair |
|---|---|---|
| plus | keep | — |
| minus | keep | — |
| check | keep | — |
| trash | keep | — |
| edit | keep | — |
| copy | keep | — |
| share | keep | — |
| eye | keep | — |
| eye-off | keep | — |
| filter | keep | — |
| sort | flip | — |
| arrow-left | flip | — |
| arrow-right | flip | — |
| arrow-up | keep | — |
| arrow-down | keep | — |
| external | flip | — |
| download | keep | — |
| upload | keep | — |
| refresh | keep | — |
| sliders | flip | — |
| help | keep | — |
| camera | keep | — |
| mic | keep | — |
| qr-scan | keep | — |
| compare | keep | — |
| list | flip | — |
| grid-view | keep | — |

Core outline, status/trust/support (seat 15, 25 keys):

| Key | Flip | Pair |
|---|---|---|
| check-disc | keep | check-disc-fill |
| warning-triangle | keep | warning-triangle-fill |
| error-cross | keep | — |
| info-circle | keep | — |
| clock | keep | — |
| calendar | keep | — |
| shield | keep | — |
| shield-check | keep | — |
| star | keep | star-fill |
| thumb-up | keep | — |
| thumb-down | keep | — |
| flag | flip | — |
| lock | keep | — |
| unlock | keep | — |
| truck | flip | — |
| box | keep | — |
| package-check | keep | — |
| return-arrow | flip | — |
| percent | keep | — |
| tag | flip | — |
| ticket | keep | — |
| flash | keep | — |
| gift | keep | — |
| award | keep | — |
| verified-seal | keep | — |

Core outline, media (seat 22, 10 keys, all keep — media transport
never mirrors):

| Key | Flip | Pair |
|---|---|---|
| play | keep | play-fill |
| pause | keep | — |
| rotate | keep | — |
| zoom-in | keep | — |
| zoom-out | keep | — |
| expand | keep | — |
| compress | keep | — |
| image | keep | — |
| video | keep | — |
| spinner-arc | keep | — |

Core, assigned by this seat (8 keys, section 5.3) plus fallback:
`settings` keep, `more-vertical` keep, `ruler` keep, `rotate-ccw`
keep, `briefcase` keep, `sun` keep, `moon` keep, `monitor` keep,
`generic` keep (reserved fallback, seat 12; embedded everywhere a key
is accepted, never passed deliberately). None has a fill pair.

Core fill variants (12 keys, viewBox 24, flip inherited from pair):
`home-fill` keep, `categories-fill` keep, `cart-fill` flip,
`heart-fill` keep, `bookmark-fill` keep, `bell-fill` keep,
`pin-fill` keep, `user-fill` keep, `star-fill` keep,
`check-disc-fill` keep, `warning-triangle-fill` keep, `play-fill`
keep. This is the closed allowlist; no other key gains a `-fill`
variant without a recorded design decision. Fill means selected /
active / saved, always with a second cue.

Category (21 keys, viewBox 24, all keep, label visible-word, no fill
variants): `cat-appliance`, `cat-automotive`, `cat-baby`, `cat-bags`,
`cat-beauty`, `cat-books`, `cat-computer`, `cat-electronics`,
`cat-fashion`, `cat-furniture`, `cat-grocery`, `cat-health`,
`cat-home-living`, `cat-jewellery`, `cat-pet`, `cat-phone`,
`cat-shoes`, `cat-sports`, `cat-tools`, `cat-toys`, `cat-watches`.
(`cat-jewelry` spelling in seat 17 working text is not a key;
`cat-jewellery` is canonical. There is no `cat-all`; the rail All
entry uses core `categories`.)

Payment (6 keys, viewBox 24, all keep, label visible-word, generic
marks only — no brand letters, colours or taka glyph):
`pay-cod`, `pay-mobile-banking`, `pay-card`, `pay-bank-transfer`,
`pay-wallet`, `pay-emi`. Provisional `pay-cash`, `pay-bank` and
`pay-` cash/coins/receipt/refund working names are not keys; cash
payment is `pay-cod` with its visible word, bank payment is
`pay-bank-transfer`.

Empty scenes (11 keys, viewBox 120, all keep, label scene-copy,
filled = scene): `empty-cart`, `empty-search`, `empty-wishlist`,
`empty-orders`, `empty-filter`, `empty-inbox` (seat 19);
`empty-address`, `empty-reviews`, `empty-offline`, `empty-payment`,
`empty-generic` (seat 20). Provisional `empty-notifications` is
`empty-inbox`; `empty-coupon`, `empty-connection`, `empty-category`
were not delivered and are not keys — coupon emptiness uses
`empty-generic` with coupon copy, connection failure uses
`empty-offline`, category emptiness uses `empty-filter` or
`empty-generic` by cause. Error reason uses seat 20's overlay plus
danger frame mandatorily (integration ruling); the overlay is a
composition rule, not a twelfth key.

Product art (25 keys, viewBox 240, all keep, label art-disclosure,
filled = scene): `prod-appliances`, `prod-automotive`, `prod-baby`,
`prod-bags`, `prod-beauty`, `prod-books`, `prod-electronics`,
`prod-fashion`, `prod-footwear`, `prod-garden`, `prod-grocery`,
`prod-health`, `prod-home`, `prod-jewellery`, `prod-mobile`,
`prod-pet`, `prod-phone`, `prod-sports`, `prod-toys`,
`prod-generic`, `prod-no-photo`, `prod-view-front`,
`prod-view-detail`, `prod-view-packaging`, `prod-view-scale`.
Unknown prod key falls back to `prod-generic`, never core `generic`.
The 10 recipe-only scenes flagged in integration remain flagged:
their keys are canonical, their exact bodies are authored by the
Phase 3 product-art applier from seat 21 recipes and hashed into the
manifest; a key without a body fails the manifest validator, so the
gap cannot ship silently.

Promo and trust illustration (7 keys): `promo-flash-sale`,
`promo-new-arrival`, `promo-seller-shop`, `promo-voucher-collect`
(each with hero/slim/inline variants, section 5.4; composition flips
in RTL for slim/inline per seat 24, hero keeps), and `trust-cod`,
`trust-delivery`, `trust-returns` (spot variant only, keep). These
are illustration keys selected by component kind, never host icon
attributes.

### 5.3 Undelivered keys referenced by specs — assigned or refused

Assigned, with exact path bodies in the established geometry (24
viewBox, wrapper stroke 1.8, round caps/joins, `fill="none"` on the
wrapper, currentColor only, at most 5 elements, painted extent inside
the seat 12 live area). Bodies below are canonical; appliers copy
byte-for-byte and the manifest hash binds them.

- `settings` (showcase preferences, header): gear with toothed ring,
  distinct from `sliders` (adjustment) and from `sun` (rays detached
  from the disc). Body:
  `<path d="M12 3.6l1.2 2.3 2.5-.7 1 2.4 2.5.5-.4 2.6 2 1.6-1.7 2 1.7 2-2 1.6.4 2.6-2.5.5-1 2.4-2.5-.7L12 20.4l-1.2-2.3-2.5.7-1-2.4-2.5-.5.4-2.6-2-1.6 1.7-2-1.7-2 2-1.6-.4-2.6 2.5-.5 1-2.4 2.5.7Z"/><circle cx="12" cy="12" r="3.1"/>`
  Keep (symmetric). Label control-label; icon-only use requires the
  accessible name, visible label preferred in showcase chrome.
- `more-vertical` (notification centre, overflow menus): vertical
  ellipsis, the pair of the provisional more-horizontal which was
  never delivered — note `more-horizontal` is therefore not a key
  either; horizontal overflow uses `menu` or a labelled button.
  Body:
  `<circle cx="12" cy="5" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="19" r="1.5" fill="currentColor" stroke="none"/>`
  Keep, dot-detail. Always inside a labelled control ("More actions"
  plus object name).
- `ruler` (variant size guide): diagonal ruler with three ticks.
  Body:
  `<path d="M3.8 16.2L16.2 3.8a1.8 1.8 0 0 1 2.5 0l1.5 1.5a1.8 1.8 0 0 1 0 2.5L7.8 20.2a1.8 1.8 0 0 1-2.5 0l-1.5-1.5a1.8 1.8 0 0 1 0-2.5Z"/><path d="M8.2 13.4l2.4 2.4"/><path d="M11.2 10.4l2.4 2.4"/><path d="M14.2 7.4l2.4 2.4"/>`
  Keep (fixed pictogram, like `edit`). Beside visible "Size guide"
  text; never icon-only.
- `rotate-ccw` (media viewer): counter-clockwise arc with arrowhead;
  distinct from seat 22 `rotate` (clockwise media rotation) — both
  keys stand because the viewer needs both directions and mirroring
  one glyph via flip would also mirror its arrowhead semantics in
  RTL. Body:
  `<path d="M4.6 9.2A8 8 0 1 1 3.4 14"/><path d="M4.2 4.4v5h5"/>`
  Keep (physical rotation direction). Labelled control.
- `briefcase` (address book office type): body:
  `<path d="M4.4 8.2h15.2a1.8 1.8 0 0 1 1.8 1.8v8.4a1.8 1.8 0 0 1-1.8 1.8H4.4A1.8 1.8 0 0 1 2.6 18.4V10a1.8 1.8 0 0 1 1.8-1.8Z"/><path d="M9 8.2V6.4A2.2 2.2 0 0 1 11.2 4.2h1.6A2.2 2.2 0 0 1 15 6.4v1.8"/><path d="M2.6 13.4h18.8"/>`
  Keep. Address-type icon beside visible type word; `store` is no
  longer the office fallback.
- `sun` / `moon` / `monitor` (theme toggle, seat 2 section 10.2):
  bodies:
  sun: `<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7"/>`
  moon: `<path d="M20.2 14.8A8.6 8.6 0 1 1 9.2 3.8a7 7 0 0 0 11 11Z"/>`
  monitor: `<path d="M4.4 4.8h15.2a1.8 1.8 0 0 1 1.8 1.8v9.6a1.8 1.8 0 0 1-1.8 1.8H4.4A1.8 1.8 0 0 1 2.6 16.2V6.6a1.8 1.8 0 0 1 1.8-1.8Z"/><path d="M12 18v2.2"/><path d="M8.6 20.4h6.8"/>`
  All keep (theme icons do not flip, seat 2). Always with visible
  text label in the segmented control; icon-only theme toggle is
  banned.

Refused, with named fallback (absence ratified, not a gap):

- `social-*` (market footer): refused. Brand marks are external
  identity, not custom-built glyphs; drawing lookalike brand glyphs
  is both a trademark and an honesty problem. Fallback: text links
  with the network name as visible text (plus `external` icon where
  the link leaves the site). No social icon keys will be added
  without an owner ruling on brand-mark licensing.
- `coupon` alias: refused; canonical key is `ticket`. `info` alias:
  refused; canonical is `info-circle`. `bolt` alias: refused;
  canonical is `flash`. Synonyms may list coupon/info/bolt for
  showcase search; synonyms are never valid attribute values
  (seat 23 law).
- `x`: refused and removed (integration ruling); canonical is
  `close`. Seat 14's `x` body is not copied anywhere.
- `more-horizontal`, `share-forward`, `categories-grid`,
  `error-disc`, `package`, `pay-cash`, `empty-notifications`:
  refused as above; fallbacks named in section 5.2.

### 5.4 Manifest schema extensions

Seat 23's closed schema stands, with three extensions (showcase
seats' requests, ratified):

1. **`family` field** (required, enum): `core`, `cat`, `pay`,
   `empty`, `prod`, `promo`, `trust`. It replaces seat 23's
   `namespace` field name (same values plus promo/trust, which
   integration already accepted into the grammar); key prefix must
   agree with family (`cat-`/`pay-`/`empty-`/`prod-`/`promo-`/
   `trust-`, absent prefix = core). Key grammar extends to
   `^(cat-|pay-|empty-|prod-|promo-|trust-)?[a-z][a-z0-9]*(-[a-z][a-z0-9]*)*(-fill)?$`,
   with `-fill` legal in core only.
2. **`variant` field** (required, enum): `default` for every
   core/cat/pay/empty/prod key; `hero`, `slim`, `inline` for promo
   keys (viewBoxes 480×320, 240×80, 120×80 respectively, per seat
   24); `spot` for trust keys. No other variant values exist; a
   component selects variant by its own layout, never by host
   attribute.
3. **Uniqueness is key+variant.** The manifest primary key is the
   pair (`key`, `variant`); `key` alone is unique except across promo
   variants. Sort order: family (core, cat, pay, empty, prod, promo,
   trust), then key, then variant (hero, slim, inline). The sha256
   binds viewBox + normalised body as seat 23 defined, so variants
   hash independently. `pair`, `rtl`, `filled`, `labelPairing`,
   `keyline`, `seat`, `synonyms`, `usedBy` fields stand as seat 23
   defined; for promo/trust, `filled` is `scene`, `labelPairing` is
   `scene-copy` for promo and `visible-word` for trust (trust spot
   always beside its claim word). Seat provenance for the 8 assigned
   keys is 85.

Validator additions: family/prefix agreement, variant legality per
family, key+variant uniqueness, promo variant completeness (all
three variants present for every promo key, or the key fails),
duplicate-body check across key+variant pairs (declared outline/fill
silhouette sharing excepted as seat 23 defined). Contact sheet gains
promo/trust family filters and a variant selector for promo cards;
counts remain generated.


## 6. Showcase shell query-key registry (closed)

The shell registry (showcase-shell-ia) plus extensions requested by
showcase seats (kind, section, stage, scenario, preset, mode) settle
into one closed table. A query key not in this table is invalid:
the shell ignores it and removes it by history replacement on load,
exactly as it already does for invalid global values. No seat adds a
key without amending this table.

Global preference keys (every route; precedence URL > persisted > OS
> default; URL never persists by itself):

| Key | Values | Default |
|---|---|---|
| `theme` | `system`, `light`, `dark` | persisted, else `system` |
| `lang` | `en`, `bn` | persisted, else `en` |
| `numerals` | `latn`, `beng` | persisted, else per-surface default (typography seat); the three-option Default/Latin/Bengali toggle maps Default to omitting the key |
| `dir` | `ltr`, `rtl` | persisted, else `ltr` (RTL is a labelled test mode) |
| `motion` | `system`, `reduce` | persisted, else `system` |

Route-local keys (valid only on their route; carried across route
changes only where the shell spec already requires it, otherwise
dropped on navigation):

| Route | Key | Values | Ruling |
|---|---|---|---|
| components index | `q` | free text, max 80 chars | index filter text |
| components index | `group` | group slug from shell taxonomy | index group filter |
| component detail | `section` | `overview`, `examples`, `states`, `api`, `accessibility`, `honesty` | sub-anchor scroll; not a route change |
| component detail | `preset` | preset slug from detail manifest | unknown slug renders default preset with notice |
| component detail | `stage` | stage width slug from detail manifest (container widths, never scaled) | **new, ratified**: stage width is linkable state; value is a slug, never a raw pixel number, so links survive stage-width retuning |
| patterns | `scenario` | scenario id from pattern manifest | curated composition state; unknown scenario says so in words |
| patterns | `stage` | same stage slug set as detail | one stage vocabulary across detail and patterns |
| foundations icons | `q` | free text, max 80 chars | contact-sheet search |
| foundations icons | `ns` | family value (`core`, `cat`, `pay`, `empty`, `prod`, `promo`, `trust`, `filled`) | renamed in meaning only: `ns` now filters the manifest `family` field (section 5.4); the key spelling stays `ns` so published links survive |
| foundations icons | `size` | 14, 16, 18, 20, 22, 24, 28, 32 | specimen size |
| foundations icons | `mode` | `light`, `dark`, `split` | **ratified with disambiguation**: `mode` is the specimen surface mode on this route only; it never means theme (that is `theme`), and the two may differ so specimens can be judged against the opposite theme |
| search | `q` | free text, max 80 chars | search query |
| search | `kind` | `component`, `pattern`, `foundation`, `token`, `icon` | **new, ratified**: result-kind filter; default kind omits the key; invalid kind ignored and removed |

Refused extensions: no `density` key (density is a host layout
choice, not a visitor preference, seat 3); no `variant` key (promo
variant is layout-selected, section 5.4); no free-form `state` key
(preset/scenario are the closed forms of state); no per-component
attribute keys in the URL beyond preset slugs (bounded manifest
controls are session state, not link state, or links rot when APIs
change). Free-text `q` values render as text, never markup, including
in the document title.

## 7. What appliers do with this file (order of work)

1. Generate token data from sections 2.4, 3.1, 3.2, 3.3 (theme.css,
   contrast matrix, validator tables) — generated, never retyped.
2. Rename retired references per sections 2.3, 3.1, 5.1, 5.3 in the
   same commit as the component that uses them; validator V-T3 and
   the icon key-usage check make leftovers fail loudly.
3. Build the manifest from section 5.2 plus delivered bodies, with
   the section 5.4 schema; embed subsets per seat 23 section 8.
4. Implement the alias template (section 4.1) in every component;
   delete any `:host-context` usage.
5. Implement the query registry (section 6) in the shell; unknown
   keys are stripped, never honoured.

## 8. Acceptance checklist

- Token data: 41 colour rows byte-equal to section 2.4; 8 non-colour
  families; 49 slots spent of 52; derived light values present with
  their declared pairs in the contrast matrix.
- Validator: V-T1…V-T10 green; no retired name survives anywhere in
  components, showcase data, registry snippets or README examples.
- Icons: manifest 172 keys / 180 entries, schema section 5.4, hashes
  recompute, promo variants complete, assigned 8 bodies byte-equal to
  section 5.3, refused keys absent, bogus key renders `generic`.
- Alias blocks: one per component, template-conformant, unused-alias
  and fallback-drift checks green, standalone fixture themes
  correctly under OS-light, OS-dark, theme attribute and host tokens.
- Shell: query keys exactly section 6; invalid key/value stripped;
  stage/scenario/preset/kind/mode links reproduce their views.

## 9. Conflicts — every ruling that overrides a sibling spec

1. **colour-light (seat 1):** `--bz-cat-1` … `--bz-cat-6` retired as
   tokens (recipes, section 3.3); "info has no tokens" overridden to
   "info tokens exist, no light hue" (section 2.3); budget arithmetic
   (8 left) superseded by the slot rule (section 1). Seat 1's light
   values, pairs, bans and star-stroke/focus-inner names stand.
2. **colour-dark-cvd (seat 2):** `--bz-star-edge` renamed
   `--bz-star-stroke`; category recipes extended from 8 keys to 21
   keys via hue families (section 3.3); `:host-context` sketch
   rejected (section 4.1 rule 3); budget arithmetic (11 reserve)
   restated as 8 spent + 3 unspent under the slot rule. Seat 2's dark
   values, rank law, exemptions and toggle spec stand.
3. **spacing-layout (seat 3):** `--bz-toolbar-h` retired;
   `--bz-space-*-gap` names demoted to private aliases. Scale,
   control heights and shell heights stand and are canonical.
4. **radius-shadow-elevation (seat 4):** `--bz-border-width-*`
   demoted to private aliases; shadow alias spellings retired
   (section 3.1). Scales stand.
5. **typography (seat 5):** `--bz-text-disabled`, `--bz-link`,
   `--bz-placeholder`, `--bz-sale-text` light assumption resolved by
   mapping/derivation (sections 2.2–2.3); `--bz-lh-*` private only.
   Three host type tokens stand.
6. **motion (seat 6):** `--bz-motion-*`/`--bz-delay-0` spellings in
   later specs migrate to duration/ease names. Scale stands.
7. **buttons (seat 8) / inputs (seat 9):** interface token names
   (`--bz-radius-control*`, `--bz-control-height*`,
   `--bz-radius-small`, `--bz-space-*-gap`, `--bz-focus-ring-outer`,
   `--bz-danger-soft`, `--bz-disabled-*`, `--bz-motion-*`) retired in
   favour of canonical names (sections 2.3, 3.1). Component behaviour
   specs stand.
8. **badges-chips (seat 10):** sponsored/new/neutral/voucher token
   pairs rejected, mappings in section 2.3; chip/badge geometry names
   are component-local, not tokens.
9. **icon-manifest-contact-sheet (seat 23):** provisional 132-entry
   registry superseded by 172 keys / 180 entries; `namespace` field
   renamed `family` with promo/trust added; `variant` field and
   key+variant uniqueness added; `error-disc` semantic-filled model
   replaced by `error-cross` outline (R3); `share-forward` replaced
   by `share` (R4); core-62 cap declared stale (R5). Schema,
   hashing, drift and contact-sheet design otherwise stand.
10. **icons-core-actions (seat 14):** `x` removed, migrate to
    `close`. **icons-status (seat 15):** `info`/`bolt`/`coupon`
    spellings in referencing specs migrate to
    `info-circle`/`flash`/`ticket`. **icons-category-b (seat 17):**
    `cat-jewelry` is not a key. **icons-payment (seat 18):**
    provisional cash/bank names are not keys (section 5.2).
    **empty-scenes (seats 19–20):** `empty-notifications` is
    `empty-inbox`; coupon/connection/category empties use named
    fallbacks. **product-art (seat 21):** 25 keys canonical incl.
    view keys; recipe-only bodies remain an applier obligation, not
    a registry gap.
11. **Component specs (batches 3–6):** every reference to a retired
    token name (star-edge, focus-ring-inner/outer, sponsored pair,
    cat- tokens, soft-spelled semantic tints, control-height,
    toolbar-h, compare-sticky-top as a global) or refused icon key
    (x, coupon, info, bolt, social-*, more-horizontal) migrates per
    sections 2.3, 3.1, 3.2, 5.3. Undelivered-key fallbacks named in
    those specs (ruler, rotate-ccw, briefcase, settings,
    more-vertical) are superseded by the assigned bodies.
    Toast-stack's near-ceiling z literal is banned (section 3.2);
    header/bottom-nav/search/sort/breadcrumb z-token absence flags
    are closed by the band table.
12. **Showcase specs (batch 7):** query-key registry closed as
    section 6 (stage/scenario/kind/mode ratified with the stated
    meanings; `ns` filters family); manifest schema extensions as
    section 5.4; token inventory/budget as sections 1–3. Taxonomy
    group count, header drop ladder and other batch-7 flags not named
    in this seat's slice remain with audit seat 97.
13. **design-integration interim rulings:** confirmed and made final
    where this file rules (R1 cart flip, R2 categories/grid-view, R3
    error-cross, R4 share, close over x, 21 cat keys, promo/trust
    namespace, sponsored body-first, canonical colour names win).
    Interim fallbacks for sale/saved light values and undelivered
    icons are replaced by sections 2.2 and 5.3.

## 10. Open items handed on

- Audit seat 97: taxonomy group count, empty-scene stage split,
  header bell wording vs marketing exclusion, compare add affordance,
  trust glyph mapping, Bangla string review — none blocked by this
  file.
- Owner gate: light category tint chroma (section 3.3 recipes) and
  the sponsored chip's neutral mapping are design verdicts for the
  owner's eye on the live showcase; the band law and word-first rule
  hold regardless of tint retuning within the band.
- Phase 3: product-art recipe bodies (10 scenes) authored and hashed;
  manifest tool built from seat 23 section 8 plus section 5.4.
