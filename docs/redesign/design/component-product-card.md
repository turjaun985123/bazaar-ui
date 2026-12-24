# BazaarUI — Product card (`bz-product-card`)

Seat 37, Phase 2 (designer). Design spec only; no product code.
One self-contained component file in Phase 3, zero dependencies, no
build step, theming through `--bz-*` semantic tokens only.

Sources, in precedence order where they disagree: the Phase 2
integration rulings in `design-integration.md`; the Phase 1 decisions
in `research-integration.md` (product-card, price presentation, stock
honesty, wishlist, API grammar, event grammar); the foundation specs
`cards-surfaces.md`, `spacing-layout.md`, `badges-chips.md`,
`product-art.md`, `colour-light.md`, `colour-dark-cvd.md`,
`typography.md`, `buttons.md`, `focus-forced-colors.md`, `motion.md`,
`radius-shadow-elevation.md`, and the icon manifest; and the sibling
specs `pattern-results-page.md` and `component-sort-toolbar.md` for
sponsored placement and caps. Section 17 records every conflict this
slice had to settle and the side taken.

## 0. Decisions this slice ratifies

1. **Fixed tracks, body 204px.** The standard card body is a grid of
   fixed row tracks summing to exactly 204px at the default root size
   (section 2.1). Missing rating, missing seller, missing delivery
   line, and unavailable price render their reserved row empty or
   labelled; no row ever collapses. Card height in grid kind is
   therefore `card width + 204px`, and grid rows align without
   subgrid. The sponsored variant keeps the same 204px by clamping
   its title to one line inside the title track (section 7.2);
   disclosure never makes a sponsored card taller than its organic
   neighbours.
2. **Four capped badge slots, one marketing overlay.** Media carries
   exactly four slots A/B/C/D (section 4), each capped at one element.
   Only one marketing chip may overlay media at a time; the wishlist
   control (B) and the illustration disclosure (D) are not marketing
   chips and are never evicted. Discount, stock, and sponsored never
   overlay media: the discount tag lives in the price row, the stock
   line lives in the meta row, and the sponsored chip is the first
   element in the body, before the title in visual and reading order
   (integration ruling, batch 3).
3. **Media precedence is the product-art chain.** Slotted media, then
   photo attributes, then a `prod-` illustration key with a visible
   disclosure chip, then `prod-no-photo` (section 3). Media is always
   1:1, `object-fit: contain`, on the inset well. `cover` is banned.
   A broken photo falls through the chain; it never shows a
   broken-image glyph.
4. **Price is text colour, one sale element.** Current price is
   `--bz-text` at weight 700. The floored percent tag in the price row
   is the card's single sale-coloured element; the call to action is
   always primary, never sale-context, on this component. A percent
   exists only from a lowest-price-in-prior-30-days reference, is
   floored, capped at 99, and suppressed below 5 percent. Missing or
   invalid price renders a labelled unavailable state, never zero.
5. **Exact stock only.** Low stock is derived from an exact host
   count at or below a threshold, never asserted as vague copy.
   Unknown stock is silent in the meta row and is never presented as
   in stock. Out of stock keeps the card visible, dims only the
   media, states the fact in words in the meta row, and replaces the
   add action with a notify action or a disabled-with-reason action
   per host policy.
6. **Three tab stops maximum.** The stretched title link, the
   wishlist toggle, and the call to action. Seller name, rating,
   badges, and media are never separate stops. No quick-view, compare,
   or seller-link stop exists in v1; adding one needs its own ruling
   because it changes the tab-stop budget of every results grid.
7. **Controlled state, integer poisha, no data defaults.** Money is
   integer poisha in attributes and event payloads. Wishlist and
   add-to-cart state are host-controlled; the component emits intent
   events and patches in place, and only the host confirms. Absent or
   invalid product data renders the specified unavailable or empty
   row, never a demo name, price, rating, count, or stock claim.
8. **Compact and list-row are geometry variants, not new components.**
   Compact applies by card container width below 168px wherever the
   card sits; list-row is an explicit `kind` for wide rails, wishlist
   and cart-adjacent surfaces. The results surface stays grid-only in
   v1 per the sibling pattern; list-row is not a results view toggle.

Laws inherited without exception: zero emoji anywhere (every glyph is
a custom icon key from the manifest or real text); icon keys only,
never raw SVG strings from hosts; touch targets at least 44px; colour
never the only signal; logical properties everywhere; no
`backdrop-filter`; no shadow on cards in scrolling lists; patch in
place on state change, never a full re-render that drops focus.

## 1. Component boundary and variants

`bz-product-card` renders one purchasable-or-not product offer: one
product, optionally one variant, from one seller. It is not a seller
card, not a cart line (quantity, removal, and line totals belong to
the cart and wishlist item components), and not a buy box (variant
selection, EMI, assurance list, and delivery promise detail belong to
the product detail surface). Where the list-row variant is composed
inside a cart or wishlist surface, the host surface owns quantity and
removal controls outside this component; the card owns media, title,
rating, price, seller/stock/delivery meta, wishlist toggle, and the
single call to action.

| Variant | Selected by | Geometry | Intended surfaces |
|---|---|---|---|
| Standard grid | `kind="grid"` (default), card container 168px to 320px | Section 2.1, body 204px | Search and category grids, product rails, related products |
| Compact grid | `kind="grid"`, card container below 168px, at or above 128px | Section 2.2, body 174px | Narrow rails, dense mobile grids, sidebar recommendations |
| List-row | `kind="list-row"`, any container at or above 280px | Section 2.3, min-height 144px | Wide rails, wishlist-adjacent lists, seller shop lists |
| Sponsored | `sponsored` boolean on any kind above | Section 7.2, same outer geometry as its kind | Relevance results and labelled curated rails only |

Below a 128px container the card must not be used in any kind; hosts
switch to list-row in a wider container or to a chip pattern. Above a
320px container in grid kind the card does not stretch: it switches
to list-row geometry by container query, so a wide sheet on mobile
and a narrow rail on desktop each get the geometry their width
earns. Viewport width never selects the variant; the card host is
the `bz-card` container and container queries own the switch.

The card chrome is identical in every variant: background
`--bz-surface`, 1px solid `--bz-border`, radius `--bz-radius-lg`
(16px), shadow none, `overflow: clip` so media corners and badge
slots clip cleanly. In a scrolling grid, rail, or list there is no
hover lift and no hover shadow; hover is border colour and title
underline only (section 8). A standalone placement does not gain
elevation either: this component is level 0 everywhere, because a
card that elevates in one slot and not another teaches ranking the
host never stated.

## 2. Geometry

All measurements are exact at a 16px root font size and type scale 1.
Appliers write `rem` for type and spacing tokens for space; the pixel
values here are the design contract the acceptance checks measure.
Fixed tracks are minimums under text scaling: at 200 percent text
zoom or a raised type scale, tracks grow, the title still clamps at
two lines, and no glyph is clipped (section 11.3). The 204px and
174px figures are the unscaled contract, not a clipping ceiling.

### 2.1 Standard grid card (container 168px to 320px)

```
+--------------------------------------------------+
| MEDIA 1:1, inset well, contain fit               | height = card width
| [A new chip]                       (B wishlist)  | slots, section 4
| [C fulfilment chip]        [D illustration chip] |
+--------------------------------------------------+
| padding-block-start 10, padding-inline 12        |
| TITLE, 2 lines reserved             44px         | 14px / 22px, weight 600
|  gap 6                                           |
| RATING row                          20px         | stars 14 + numeric + count
|  gap 6                                           |
| PRICE row                           28px         | 18px / 24px current price
|  gap 4                                           |
| META row (seller / stock / delivery) 20px        | icon 16 + 13px / 18px text
|  gap 10                                          |
| CTA row                             44px         | full-width primary button
| padding-block-end 12                             |
+--------------------------------------------------+
  body = 10 + 44 + 6 + 20 + 6 + 28 + 4 + 20 + 10 + 44 + 12 = 204px
  card height = card width + 204px
```

- The body is a grid with row tracks `44px 20px 28px 20px 44px` and
  the gaps above. `min-height` alone is not sufficient; tracks are
  fixed so a one-line title and a two-line title, a rated and an
  unrated product, produce identical card height.
- Body padding-inline is `--bz-space-5` (12px). When the card
  container reaches 240px, padding-inline grows toward
  `--bz-space-6` (16px) by the clamp the spacing spec sanctions;
  padding growth does not change body height, only inline measure.
- Every text-bearing grid or flex child carries `min-inline-size: 0`
  so truncation works and the page never scrolls sideways.
- In a host grid, cards stretch to the row height and the CTA track
  is the last track, so calls to action align across the row. The
  component must not depend on subgrid; the shadow boundary forbids
  it, and fixed tracks make it unnecessary.
- Host grid gaps follow the spacing product-grid table: 12px below
  the 768px results container, 16px at and above it, 24px only at
  shell-wide. Column counts 2/3/4/5/6 by results container are the
  host pattern's contract, restated in section 9.

### 2.2 Compact grid card (container below 168px, at or above 128px)

```
+--------------------------------+
| MEDIA 1:1                      | height = card width
| [A new chip]     (B wishlist)  |
| [C fulfilment] [D illustration]|
+--------------------------------+
| padding-block-start 8, inline 8|
| TITLE, 2 lines reserved   36px | 13px / 18px, weight 600
|  gap 4                         |
| RATING row                18px | one star 12 + numeric only
|  gap 4                         |
| PRICE row                 24px | 16px / 22px current price
|  gap 2                         |
| META row                  18px | icon 14 + 12px / 16px text
|  gap 8                         |
| CTA row                   44px | full-width, label 14px
| padding-block-end 8            |
+--------------------------------+
  body = 8 + 36 + 4 + 18 + 4 + 24 + 2 + 18 + 8 + 44 + 8 = 174px
  card height = card width + 174px
```

Deltas from standard, exhaustive: body padding-inline 8px
(`--bz-space-4`); gaps 4/4/2/8; rating count and the five-star strip
drop to one star icon plus the numeric average (the exact count
returns to the accessible name, and to the visual row at 168px and
above); the percent tag is suppressed and the struck reference price
carries the saving inline after the current price at 12px, so the
one-sale-element rule holds with zero sale-coloured elements; the
seller segment of the meta row is hidden (stock and delivery claims
outrank identity at this width, and the seller returns to the
accessible name); the wishlist hit area stays 44 by 44px with a 28px
visible disc; the call to action stays 44px, full width, labelled
with icon plus text, never icon-only. A label-less call to action at
small size is an accessibility failure, not a density feature.

Bangla compact titles need a taller line box than 18px; the title
track is a minimum and grows for Bangla line-height, taking the
compact body above 174px in Bangla rather than clipping conjuncts
(section 11.1). Grid rows still align because the row stretches and
the CTA track stays last.

### 2.3 List-row variant

```
+------------------------------------------------------------------+
| +--------+  [sponsored chip, when present]          (wishlist)   |
| | 88x88  |  TITLE, 2 lines reserved 40px                         |
| | 1:1    |  RATING + SELLER meta row 18px                        |
| | contain|  STOCK / DELIVERY row 18px                            |
| +--------+  PRICE 20px/24px        [ CTA, min-inline 160, 44px ] |
+------------------------------------------------------------------+
  padding 12; column gap 12; media radius 12 (inset well);
  min-height 144px (12 + 40 + 18 + 18 + 44 + 12); media 88px
```

- Media is a fixed square well at inline-start: 88 by 88px, and 72
  by 72px below a 360px container. Radius `--bz-radius-md` (12px)
  on all corners because the media is inset, not flush. The same
  precedence chain and disclosure rules apply; the illustration chip
  sits at the media box bottom inline-end corner and may cover the
  full media width at 72px, which is acceptable because the
  disclosure outranks the artwork.
- Text column rows: title 40px (14px / 20px, two lines reserved),
  rating-and-seller meta 18px, stock/delivery 18px, and a 44px
  bottom row carrying the price at inline-start and the call to
  action at inline-end. Price uses the wide-rail role, 20px weight
  700, with reference and percent tag beside it under the same
  honesty rules as the grid price row.
- The call to action is min-inline-size 160px and 44px tall; below a
  360px container it may shrink to fit the text column but never
  below 120px and never below 44px tall. The wishlist toggle is the
  44 by 44px disc at the top inline-end of the text column, not over
  media, because list-row media is small enough that an overlay disc
  would hide the product.
- Sponsored list-rows grow by the chip row (24px chip plus 4px gap):
  list rows are not grid-aligned, so disclosure takes real height
  here instead of a title line. Min-height becomes 172px.
- Inside a panel or drawer, a host may compose list-rows with
  divider separation; the component itself always renders its own
  card chrome, and the host composition that removes it is the cart
  and wishlist item components' contract, not this one.

### 2.4 Shared measurements

| Element | Standard | Compact | List-row |
|---|---|---|---|
| Card radius | `--bz-radius-lg` 16px | same | same |
| Card border | 1px `--bz-border` | same | same |
| Media | flush, 1:1, top corners 16px, bottom square | same | inset 88px (72px under 360px container), radius 12px |
| Wishlist target | 44 by 44px, disc 32px, heart icon 18px | 44 by 44px, disc 28px, heart 18px | 44 by 44px, disc 32px, heart 18px |
| Badge slot inset | 8px from media edges | 8px | 8px inside media box for slot D only |
| Label chip | min-block 24px, pill, padding-inline 8px, 12px / 600 | same | same |
| Discount tag | min-block 24px, radius 8px, padding-inline 8px, 12px / 700 | suppressed | as standard |
| Call to action | 44px, radius 12px, label 15px / 600, padding-inline 14px | 44px, radius 12px, label 14px / 600 | 44px, radius 12px, label 15px / 600, min-inline 160px |
| Title | 14px / 22px, weight 600, clamp 2 | 13px / 18px, clamp 2 | 14px / 20px, clamp 2 |
| Rating numeric | 13px / 600, tabular | 13px / 600, tabular | 13px / 600, tabular |
| Current price | 18px / 24px, weight 700 | 16px / 22px, weight 700 | 20px / 24px, weight 700 |
| Meta text | 13px / 18px | 12px / 16px | 13px / 18px |

Icon sizes pair with text per the spacing spec: 16px icons beside
13px to 14px text with a 6px gap (`--bz-space-3`), 14px icons in
compact meta and in label chips, 18px heart in the wishlist disc,
18px cart or bell icon in the call to action with a 6px gap. Stroke
is the manifest 1.8 at every size; optical size comes from the box.

## 3. Media: precedence, fit, and disclosure

Every media surface resolves in this exact order, inherited from the
product-art spec section 10.1:

1. **Slotted media.** Host-supplied content in the named `media`
   slot: their own image, video, or viewer. Rendered as-is inside
   the 1:1 box; the component adds no disclosure and no art, and the
   host owns alt text, fit, and honesty for what they slot. Slotted
   content that is interactive is a host defect: it would add a tab
   stop the budget in section 0 does not allow.
2. **Photo attributes.** The `image` URL rendered as an image with
   empty alt (the adjacent title already names the product; repeating
   it as alt is noise), `object-fit: contain`, centred, padding 0,
   lazy loading and async decoding below the fold. No disclosure
   chip: it is a photo, and claiming otherwise is also dishonest.
   Data URIs are banned in this path; they cannot theme and they hide
   weight. The URL must pass the allowlist in section 13.4.
3. **Illustration key.** The `art` attribute carrying a closed
   `prod-` key renders the product-art component decoratively, with
   the visible disclosure chip in slot D reading the host template
   for "Illustration". Art is inset 12 percent inside the well so
   its arch stage is never cropped. An unknown key renders
   `prod-generic` with disclosure; a view key alone is malformed and
   also renders `prod-generic`.
4. **No-photo.** Nothing supplied renders `prod-no-photo`, with no
   disclosure chip. Production no-photo art never implies a specific
   product, and the surrounding rows carry whatever the host knows.

A photo that fails to load falls through to step 3 when an art key
exists, else step 4, in the same box, with no layout shift and no
broken-image glyph. The fall-through patches the media node in place;
focus on the title link, wishlist, or call to action is untouched.
All four outcomes occupy the identical 1:1 box on the
`--bz-surface-inset` well, so transparent art and contain-fit
letterboxing read as one deliberate stage in both themes.

The media box itself is not a separate control. The stretched title
link covers the card (section 12.1), so tapping media opens the
product; the wishlist toggle and badge chips sit above that layer,
and chips are never interactive. There is no hover zoom, no image
scale, and no carousel inside the card; multiple photos belong to the
gallery on the detail surface. A photo count is not rendered on this
component: the card shows one image, and a count would promise a
browsing affordance the card does not have.

## 4. Badge slots and caps

Four slots overlay the media box. Each slot holds at most one
element; a fifth claim goes in the body rows or does not render.
Slots inset 8px (`--bz-space-4`) from the media edges. Chips sit on
solid token fills, never directly on photo pixels, so contrast never
depends on the photograph. Chip text never wraps; a chip is at most
60 percent of the media width, ellipsised beyond that, with the full
text in the accessible name. Slot A max-inline-size is
`calc(100% - 68px)` so it can never reach under the wishlist hit
area; adjacent hit areas never overlap.

```
+--------------------------------------------------+
| [A new chip]                       (B wishlist)  |
|                                                  |
|                                                  |
| [C fulfilment chip]        [D illustration chip] |
+--------------------------------------------------+
```

| Slot | Position | Content, closed set | Cap and eviction |
|---|---|---|---|
| A | top inline-start | New chip only | 1 element, min-block 24px, pill, 12px / 600. Evicted first under every cap below |
| B | top inline-end | Wishlist toggle, 44 by 44px target, visible disc centred inside it | Always reserved. When the host disables the wishlist, the slot is empty and nothing shifts |
| C | bottom inline-start | Fulfilment chip: marketplace-fulfilled or pickup-only | 1 element, min-block 24px, pill. Outranks the new chip; the two never co-render |
| D | bottom inline-end | Illustration disclosure chip | 1 element, min-block 24px, pill. Never evicted, never displaced, exempt from the marketing cap |

Caps, all hard and validator-enforced in fixtures:

- **Three marketing chips per card maximum**, counting the sponsored
  chip in the body, the discount tag in the price row, a stock or
  delivery claim chip if a host composition adds one, and the one
  permitted media overlay chip. Priority when over cap:
  sponsored, then discount, then stock, then delivery or
  cash-on-delivery, then new. New is evicted first; sponsored and
  discount are never evicted by a lesser claim.
- **One marketing overlay maximum.** Slot A (new) and slot C
  (fulfilment) never co-render; fulfilment wins because it changes
  how the shopper receives the product, while newness changes
  nothing about the transaction. Slot D disclosure and the slot B
  control are not marketing and do not count against this cap, which
  is what lets all four slots be occupied at once without badge soup:
  new or fulfilment, wishlist, and disclosure is the fullest legal
  media box.
- **One sale-coloured element maximum.** The discount tag, when it
  renders, is that element. The call to action, sponsored chip, new
  chip, fulfilment chip, and stock line never take sale colour.
- **One trust claim maximum, and not on this card.** Verification
  scope text and trust badges live on seller and detail surfaces. The
  product card renders no trust badge, no verified-delivery chip, and
  no free-text badge of any kind; every chip here is a closed kind
  with structured host data behind it.

Chip paint, token names only, canonical colour tables own the values:

| Chip | Fill | Text | Border | Icon |
|---|---|---|---|---|
| New | `--bz-surface-muted` | `--bz-text` | 1px `--bz-border-strong` | none |
| Fulfilment, marketplace | `--bz-primary-soft` | `--bz-primary-text` | none | `package`, 14px |
| Fulfilment, pickup-only | `--bz-surface-muted` | `--bz-text` | 1px `--bz-border-strong` | `pin`, 14px |
| Illustration disclosure | `--bz-surface` | `--bz-text` | 1px `--bz-border-strong` | none |
| Sponsored (body) | `--bz-surface-muted` | `--bz-text` | 1px `--bz-border-strong` | none |
| Discount tag (price row) | `--bz-sale` | `--bz-on-sale` | none | none |

The new chip renders only from structured freshness data: host
`listed-at` and `server-now`, both offset-bearing, with age between
0 and 14 days inclusive. Either timestamp absent, age negative, or
window passed: no chip. The component never reads the client clock
to invent freshness, and edits, restocks, price changes, re-listing,
and paid bumps never reset the window; a paid bump is sponsored and
labelled as such. Its accessible name carries the listing date.

The fulfilment chip renders only from the closed `fulfilment` enum.
Marketplace-fulfilled is a claim about who ships; the host must only
set it where the marketplace actually fulfils the order. Pickup-only
also appears in the meta row priority (section 5.4) only when slot C
is evicted, which cannot happen while fulfilment outranks new, so in
practice the chip is its single rendering and the meta row stays free
for seller and delivery facts.

## 5. Body rows

Reading order is visual order: sponsored chip when present, title,
rating, price, meta, call to action. Nothing is reordered by CSS.
Each row below states its reserved track, its content contract, and
its absent-data rendering. Reserved rows are the grid-alignment
mechanism; an empty row is a deliberate rendering, not a defect.

### 5.1 Title row (44px standard, 36px compact, 40px list-row)

- Product name at 14px / 22px weight 600 in `--bz-text`, clamped to
  two lines with ellipsis, grapheme-safe so Bangla conjuncts and
  vowel signs are never split. The full name is the stretched link's
  accessible name and the `title` attribute. One-word titles still
  reserve both lines.
- The title is the card's single navigation action: a real link when
  `href` passes the allowlist, otherwise a button that emits the
  open intent for host routing (section 13.5). It is never a
  heading-level guess: `heading-level` (2, 3, or 4; default 3) sets
  the element, the type role sets the size, and the two are
  independent.
- Sponsored cards clamp the title to one line (section 7.2). The
  full name remains in the accessible name; disclosure costs the
  sponsor title space, never the shopper information.
- Absent or empty name is invalid data: the card renders the
  unavailable state (section 8), never an invented placeholder name.

### 5.2 Rating row (20px standard, 18px compact, in meta in list-row)

- Content, standard: five star icons at 14px with fractional fill
  clipped in the logical inline direction, the numeric average at
  13px weight 600 tabular, and the exact review count in parentheses
  at 13px in `--bz-text-muted`. The count is never compacted on the
  card at any magnitude; lakh grouping applies. Filled star portion
  is `--bz-accent` with `--bz-star-stroke` outline; the empty portion
  is `--bz-border-strong` outline with no fill. Marigold appears
  nowhere else on the card.
- The average and the count are a pair. Both present and valid
  (average 0 to 5, count at least 1) renders the row. Count 0, or
  both absent, renders the muted template for "No ratings yet" in
  the same track: never a blank row, never empty stars implying a
  zero score. One present without the other, an average outside
  range, or a non-integer count is invalid data and renders the
  muted template for "Rating unavailable"; the component never
  repairs host data into a plausible number.
- The headline average is the host's verified-delivered figure. The
  card does not compute, shrink, pool, or re-scope ratings; pooling
  disclosure and distribution belong to the detail review summary.
  A host that pools across variants or sellers must not feed the
  pooled figure to this row as if it were the product figure.
- Compact renders one star icon at 12px plus the numeric average;
  the exact count moves to the accessible name. List-row renders
  star strip, numeric, count, and seller name in its 18px meta row,
  seller ellipsised first when space runs out.
- The star strip is decorative beside the numeric text. The row's
  accessible text is the whole template: rated value out of 5, plus
  the exact review count template. The value is announced once.

### 5.3 Price row (28px standard, 24px compact, bottom row in list-row)

- Current price: 18px / 24px weight 700 in `--bz-text`, tabular
  numerals, taka glyph in its own aria-hidden span at 0.82em with no
  literal space before the figures, the whole amount bidi-isolated
  and never wrapping mid-amount. Whole taka shows no decimals; any
  non-zero poisha shows exactly two decimal places. Grouping is lakh
  grouping in both numeral systems. Money is never compacted.
- Reference price: 13px `--bz-text-muted`, rendered only with a
  labelled reference kind. Lowest-in-30-days is the only kind that
  may generate the percent tag. MRP and was-price render struck with
  their kind label and no percent. An unlabelled reference does not
  render at all. A reference at or below the current price is
  invalid: reference and tag are suppressed, the current price
  stands, and the fixture validator flags the host data.
- Percent tag: floored integer percent from the lowest-30-days
  reference, capped at 99, suppressed below 5 percent on the card,
  radius 8px rectangle so it never reads as a filter chip, tabular
  digits, no icon. Reading order is current price, reference, tag.
  The tag glyphs are aria-hidden; the price row's accessible text
  spells the whole claim once, in whole templates: amount in taka,
  reference kind and amount, percent off. Compact suppresses the tag
  and keeps the struck reference (section 2.2).
- Range price: low and high amounts, each with its own taka span,
  joined by the range template. The "from" form renders only when
  the host asserts the cheapest variant is purchasable. A range
  suppresses reference and tag, because a percent against an unnamed
  variant is an ambiguous claim; once a variant is selected the host
  feeds the single price and the normal rules resume.
- Unit price, where the host supplies it for grocery-style goods,
  renders after the current price at 13px muted with its canonical
  denominator label as a whole host string. Overflow eviction order
  inside the row is unit price first, then the reference kind label
  ellipsises, then the reference amount; the current amount and the
  percent tag never truncate and never wrap.
- Price states: `available` renders as above. `pending` renders the
  muted pending template in the row and disables the call to action
  with that reason in the row, not a tooltip. `unavailable`, absent
  price, negative or non-integer poisha, and an unsupported currency
  render the muted unavailable template; never zero, never blank,
  never free. `free` renders only with price 0 and a host reason
  string adjacent in the row; free without a reason is invalid and
  renders unavailable. Delivery charge is never folded into this
  row; it is a meta-row fact (section 5.4) or a detail-surface line.

### 5.4 Meta row: seller, stock, delivery (20px standard, 18px compact)

One line, icon 16px (14px compact) plus 6px gap, single-line
ellipsis, full text in the accessible name. Exactly one primary
claim renders, chosen by this priority, highest first:

1. **Disabled or error reason** for the whole card (section 8).
2. **Stock exception**: out of stock, discontinued, preorder,
   backorder, or made-to-order with its ship date and money-timing
   words, or exact low stock. Icon `error-cross` for out of stock,
   `warning-triangle` for low stock, `clock` for preorder family;
   text in `--bz-danger-text` for out of stock, `--bz-warning-text`
   for low stock, `--bz-text` for the preorder family. Words carry
   the state; colour and icon are redundant encoding.
3. **No-service or pickup-only delivery state** the host resolved
   for the shopper's zone, when slot C is not already carrying
   pickup-only.
4. **Seller plus delivery combined**: seller name segment
   ellipsising at most 55 percent of the row, a separator, then the
   delivery or cash-on-delivery segment ellipsising in the remainder.
   Seller icon `store`; delivery icon `truck`; cash-on-delivery icon
   `pay-cod`. The two never share an icon.
5. **Seller name alone**, ellipsised, full name in `title` and in
   the accessible name. Seller identity is text, never a link and
   never a trust badge on this card.
6. **Delivery or cash-on-delivery alone**: zone-known charge state
   (exact charge, range, pending, or free with its reason adjacent)
   and absolute date where the host supplies one. An absent charge
   is pending, never free and never zero. Cash on delivery states
   any advance scope in the same line; the line never implies
   unconditional cash on delivery.
7. **Empty.** The track holds its height. Unknown stock, in-stock
   above threshold, unknown delivery, and absent seller all render
   here as silence, which is the honest rendering of no claim.

Stock rules inside the priority: low stock derives only from an
exact available-to-promise count for one seller, variant, and
fulfilment node, at or below the threshold (host policy 1 to 10,
default 5). A host-asserted low state without a count is invalid and
renders as unknown. The component never decrements, pools, or
invents a count, and vague scarcity copy is banned in templates and
fixtures. Freshness: a low count older than 60 minutes by host
`stock-checked-at` and `server-now` is suppressed to unknown; an
out-of-stock claim older than 24 hours keeps its words and gains a
checked-at qualification in the accessible name. In-stock above
threshold is silent on the card in all cases.

Compact hides the seller segment: priorities 4 and 5 collapse to the
delivery segment or silence, and the seller name remains in the
accessible name. List-row splits the meta into its two 18px rows:
rating and seller first, stock and delivery second, same priority
inside each row.

### 5.5 Call-to-action row (44px)

- One full-width primary button in grid kind: fill `--bz-primary`,
  label and icon `--bz-on-primary`, 1px transparent border so its
  box matches a secondary exactly, radius 12px, label 15px weight
  600 (14px compact), cart icon 18px plus label, padding-inline
  14px. It is the card region's single primary action. It is never
  sale-context coloured, even inside a flash-sale rail: the discount
  tag already spends the card's sale colour, and money commitment
  stays calm primary.
- Label states, all whole templates: add to cart; choose options
  when a variant must be selected first (activation opens the
  product instead of adding); notify me when out of stock and the
  host offers restock notification (bell icon); added, the
  host-confirmed success echo with check icon; and the pending form,
  which preserves the exact label and width and swaps only the icon
  slot to the spinner arc.
- Out of stock without a notify offer, price pending or unavailable,
  and whole-card disabled render the button disabled with the reason
  already stated in the price or meta row. A disabled call to action
  with no stated reason anywhere on the card is a defect. The button
  is never removed to make room for another claim; the track is
  reserved even when the host sets `action="none"` for display-only
  rails, in which case the track renders empty.
- The accessible name names the product: the add template carries
  the product name placeholder, so a grid of identical visible labels
  is a list of distinct actions to a screen reader. Visible label
  stays short; the name is whole-template, never fragment-joined.

## 6. Wishlist toggle and add-to-cart behaviour

### 6.1 Wishlist toggle (slot B)

- A real toggle button, 44 by 44px hit area, visible disc 32px
  (28px compact) in `--bz-surface` with 1px `--bz-border-strong`, so
  it reads over any photograph. It sits above the stretched link
  layer and is never nested inside it. When the host does not offer
  a wishlist on the surface, slot B renders empty at the same
  reserved position; the card does not reflow between surfaces.
- Unsaved: `heart` outline icon in `--bz-text-muted`. Saved:
  `heart-fill` in `--bz-saved`, never danger and never sale. Fill
  state is the cue, colour is support, and `aria-pressed` plus the
  flipped accessible name carry the state in words: the add template
  and remove template, each naming the product. A pressed state that
  is only a colour change fails review.
- Activation emits the cancelable toggle intent (section 13.5). If
  the host does not prevent it, the component patches the disc,
  icon, `aria-pressed`, and name in place optimistically and marks
  the toggle pending; focus stays on the button and nothing else on
  the card moves. The host confirms by setting `wishlisted` to the
  new value, or rolls back by setting the previous value, in which
  case the component patches back in place and the host announces
  the failure through its status region. Wishlist is a low-risk
  reversible action, which is why optimism is permitted here and
  nowhere near money or stock.
- No toast on save or unsave, except the host's first-guest-save
  persistence honesty message and rollback failure. The header and
  bottom-nav wishlist signals patch in place from the same host
  state; the card owns no count.
- The toggle remains operable when the product is out of stock,
  price-unavailable, or sponsored. Saving an unavailable product is
  legitimate; only whole-card disabled disables the toggle, with the
  reason in the meta row.

### 6.2 Add to cart

- Activation emits the add intent with product identity, variant
  identity where selected, quantity 1, and the current price in
  integer poisha plus currency (section 13.5). The component does
  not add anything itself, does not decrement stock, and does not
  open a drawer; the host owns cart state and its consequences.
- On activation the button enters pending: label, width, and amount
  context preserved, icon slot swaps to the spinner, duplicate
  activation locked through `aria-disabled` and `aria-busy` without
  taking native `disabled` while focused, so focus is never dropped
  to the page body. The host confirms by setting the action state to
  added; the button then shows the check icon and the added label
  for 1600ms and returns to rest, or stays added where the host
  models the product as in-cart. Success echo is host-confirmed
  only: no optimistic added state, ever, because cart contents are
  money-adjacent truth.
- Failure restores the exact pre-pending button, keeps focus on it,
  and the host states the error with its money state through the
  card error block or its status region. A price or stock change
  discovered at add time renders was-and-now values in the card rows
  by host patch; it is never carried by a toast alone.
- The cart badge pop and the polite announcement are the host
  surface's job, once, from the same confirmed state. The card
  itself owns no live region for cart events; its button label change
  is not relied on for announcement.
- Choose-options and notify activations follow the same pending
  discipline. Notify subscription is a promise the host must keep
  distinct from a waitlist; the subscribed state renders the
  confirmed template with check icon and stays until the host clears
  it. Saving to wishlist is never treated as notification consent.

## 7. Sponsored variant and host placement contract

### 7.1 What the card renders

- The sponsored chip is the first element in the body, before the
  title in visual and reading order: S label chip, pill radius,
  min-block 24px (20px in compact geometry, section 7.2),
  padding-inline 8px, badge type role at weight 600,
  no icon, fill `--bz-surface-muted`, label `--bz-text`, 1px
  `--bz-border-strong` boundary. Deliberately the quietest chip on
  the card: findable, never attractive, never sale, primary, or
  marigold coloured, never mimicking a marketplace hero.
- Copy is the sponsored template, with the sponsor name visible where
  space allows and always in the accessible name before the product
  name. Sponsor name is required host data. Without it the placement
  does not render: the component renders the unavailable card state
  with no product claim, because an unlabelled paid placement is the
  one rendering this variant must never produce. The chip is never
  on media, never dismissible at card level, and never removable by
  slot content.
- The chip counts toward the three-chip card cap and evicts the new
  chip first. Discount, stock, price, rating, seller, wishlist, and
  call to action behave exactly as on an organic card; paid position
  buys placement and disclosure, never better facts. Personalised
  ranking is a separate disclosure owned by the host pattern; one
  never launders the other, and a personalised price is never above
  the public price.

### 7.2 Geometry inside the fixed body

Sponsored disclosure does not change outer geometry in grid kind.
Inside the standard 204px body, the sponsored header block replaces
the 10px top padding and the 44px two-line title track with: 6px top
padding, the 24px chip, a 4px gap, and a one-line 22px title, then a
4px gap to the rating row. The sum to the rating row is identical to
the organic card, so sponsored and organic cards align track for
track and the call to action never moves. Compact does the same
inside 174px with a smaller chip, because its title track cannot
absorb a 24px chip: 4px top padding, a 20px chip at the 11px badge
type role with 6px padding-inline, a 2px gap, a one-line 18px title,
and the usual 4px gap to the rating row, matching the organic
8px padding plus 36px title track plus 4px gap exactly. The title
clamps to one line with ellipsis; the full name remains in the
accessible name and `title` attribute. List-row instead grows by
28px (section 2.3), because list rows are not grid-aligned and real
height is available.

### 7.3 Host placement caps the card depends on

These are pattern contracts from the sibling specs, restated because
the card's honesty depends on them and the showcase fixtures must
demonstrate them:

- Sponsored items appear only in relevance order or a labelled
  curated rail. Any explicit sort removes sponsored insertions; an
  item that also matches organically remains once, in its sorted
  position, still labelled if its placement is paid. Paid position
  is never smuggled into price, rating, newest, or best-selling
  order.
- Density cap: at most 4 sponsored insertions per batch of 24, at
  most 1 per grid row at the current column count. A host may set a
  lower cap; a higher cap is outside the pattern. No sponsored
  insertion in zero-results, error, or loading states, and none
  inside the filter sheet.
- The toolbar disclosure line names the sponsored count in the batch
  or states presence without a number; it is never a substitute for
  the per-card chip. A sponsored insertion that is not an organic
  match is not counted in result counts, facet counts, or page
  totals; an organic match is counted once and deduplicated by
  product id.
- A full-row campaign slot is a campaign, not a sponsored product,
  and follows promo ethics. Campaign dismissal never dismisses
  product sponsored labels, and vice versa.

## 8. States

State never changes card geometry. No border-width change shifts
layout, no badge appears by pushing content, and no state removes a
reserved row. The one exception is the in-card error block, which is
content and may grow the card below the reserved rows.

| State | Treatment |
|---|---|
| Rest | 1px `--bz-border`, `--bz-surface`, shadow none |
| Hover, fine pointer only | Border to `--bz-border-strong`, title underline. No lift, no shadow, no media zoom, in grid, rail, and list alike. Paint feedback at most 120ms, instant under reduced motion. Touch never sees a stuck hover |
| Focus-visible, title link | Double ring drawn on the stretched layer framing the whole card at card radius: 2px inner band `--bz-focus-inner`, 3px outer band `--bz-focus-ring`, 5px total footprint, painted above neighbours. One ring per focus position |
| Focus-visible, wishlist or CTA | The same double ring on the control itself. The card ring does not also show. Ring is instant, never transitioned, and inherits the control radius |
| Pressed | Call to action and wishlist disc scale to 0.98 for at most 120ms, transform only; removed under reduced motion. The card itself never scales |
| Wishlist pending | Optimistic fill and name already patched, toggle marked busy, duplicate activation ignored until the host confirms or rolls back |
| Add pending | Section 6.2: label and width preserved, spinner in the icon slot, `aria-disabled` plus `aria-busy`, focus retained |
| Added echo | Check icon plus added label for 1600ms after host confirmation, then rest or host-modelled in-cart state |
| Out of stock | Media at 55 percent opacity, slot C fulfilment chip unchanged, title and price at full contrast, stock words in the meta row, call to action becomes notify or disabled-with-reason. Never greyscale-filter alone, never a hidden card |
| Low stock | Exact count words in the meta row with warning icon and text token. No badge, no countdown, no urgency copy beyond the count |
| Preorder, backorder, made-to-order | State words plus ship date and money-timing words in the meta row; call to action label follows the host template for that fulfilment mode. These are distinct from out of stock and from not-made |
| Discontinued | State word in the meta row, media at 55 percent opacity, call to action disabled with the reason in the row. Wishlist stays operable |
| Price pending or unavailable | Labelled row, call to action disabled with the reason in the price row. Wishlist and title link stay operable |
| No rating | Muted no-ratings template in the reserved rating track |
| Media loading | The inset well at final geometry; the photo fades in at most 150ms opacity once decoded. No spinner inside a card media box, no layout shift |
| Media failed | Fall through the precedence chain in the same box, section 3 |
| Whole-card disabled | Title link removed from tab order and rendered as text, wishlist and call to action disabled, reason words in the meta row at full muted contrast, content otherwise readable. Disabled is visible with a reason, never hidden and never tooltip-only |
| In-card error | Inset `--bz-danger-tint` block below the call to action with `error-cross` icon, specific message from the error code template, and a retry action where the host offers one. Reserved rows above it do not move. Toast never carries an actionable card error |
| Unavailable card | Missing identity or name, or sponsored without sponsor: generic or no-photo art, unavailable template in the title track, reserved rows empty, no tab stops. Same outer geometry, so a broken host record cannot break the grid |
| Selected | Not a state of this component. Selection belongs to option cards and compare surfaces; the wishlist fill and added echo are its only persistent marks |

Loading of the card itself is the skeleton card's contract, not a
state here: skeleton geometry copies this card box for box, badges
never fake a sale chip or wishlist disc, and the swap produces zero
layout shift in standard, compact, and list-row geometry alike. The
`loading` attribute on this component means a patch is in flight for
already-rendered data: the card is marked busy, existing facts stay
visible and are not presented as freshly confirmed, and the call to
action follows the pending discipline.

## 9. Responsive behaviour: mobile and desktop

Container queries own component layout; viewport width owns only
page chrome. The same card is compact in a narrow desktop rail and
standard in a wide mobile sheet.

| Card container | Variant | Notes |
|---|---|---|
| Below 128px | Must not be used | Host switches pattern; the component does not shrink targets or type to fit |
| 128px to below 168px | Compact grid, body 174px | Wishlist and call to action stay 44px; rating count and seller move to the accessible name |
| 168px to 320px | Standard grid, body 204px | Padding-inline grows 12px toward 16px from a 240px container |
| Above 320px, grid kind | List-row geometry | The card does not stretch; media becomes the inset well |
| Any width at or above 280px, list-row kind | List-row | Media 72px below a 360px container, 88px at and above it |

Host product grid, from the spacing spec, for the fixtures that
exercise this card in context: 2 columns below a 480px results
container, 3 from 480px, 4 from 768px, 5 from 900px, 6 from 1200px;
gap 12px below 768px, 16px at and above, 24px only at shell-wide.
Never 1 column, never 7. With a filter sidebar the results container
is narrower than the shell and columns follow the results width;
that is correct behaviour, not a special case. Sponsored and
campaign slots occupy whole cells or a full row, never a fractional
cell that breaks column rhythm.

Mobile specifics: the two-column grid at phone widths produces
compact cards, which is why compact is a first-class geometry and
not an afterthought. Targets never drop below 44px, the call to
action label never truncates, and price never wraps mid-amount; the
row evicts unit price and reference before it touches the amount.
Desktop specifics: hover exists only under a fine pointer, keyboard
focus rings paint above adjacent cards without shifting the grid,
and the 5px focus footprint is absorbed by the 12px or 16px grid
gap. No horizontal page scroll at any container width from 280px up,
in either direction, either language, at 200 percent text zoom.

## 10. Dark mode, forced colours, reduced motion

### 10.1 Dark mode

Token names are identical; the canonical dark table owns the values.
Separation comes from the lightness ladder plus the 1px border:
media well `--bz-surface-inset` sits below the card
`--bz-surface`, which sits above the page `--bz-bg`. Shadow stays
none in lists in both themes; dark separation is never fixed by
adding shadow or glow. The wishlist disc stays `--bz-surface` with a
`--bz-border-strong` edge so it reads over dark photography. Saved
heart is `--bz-saved` filled, distinct from danger by lightness as
well as hue, with fill state and name as the primary cues. Stars keep
`--bz-accent` fill with the star stroke token carrying the shape;
the numeric rating carries the value in both themes. Standalone
theme precedence is the host contract: theme attribute, then host
tokens, then operating-system preference, with the component alias
block carrying light literals and a dark override so a lone card on
an unthemed page still renders correctly in dark mode.

### 10.2 Forced colours

Under forced colours the card re-expresses every meaning colour
carried, using only the closed system-colour vocabulary:

- Card `Canvas` background, `CanvasText` text, 1px `ButtonBorder`
  boundary. Media photographs are unchanged and take no
  forced-colour declaration; product art recolours through
  `currentColor`, and the no-photo placeholder becomes `Canvas` with
  a `ButtonBorder` boundary and its icon.
- Every chip and tag: `Canvas` background, `CanvasText` text and
  icon, 1px `CanvasText` border. The discount percent, sponsored
  words, new words, fulfilment words, and illustration disclosure
  are text first, so nothing is lost when fills flatten.
- Wishlist: disc `Canvas` with `ButtonBorder` boundary; unsaved
  heart outline `CanvasText`; saved heart filled `Highlight` with
  `CanvasText` stroke, plus `aria-pressed` and the flipped name.
- Rating stars: filled portion `Highlight` fill with `CanvasText`
  stroke, unfilled portion `Canvas` fill with `CanvasText` stroke,
  fractional split preserved, numeric text mandatory as always.
- Call to action: `ButtonFace` background, `ButtonText` label, 1px
  `ButtonBorder`. Disabled action and disabled card content:
  `GrayText`, with the reason text at full `CanvasText` because the
  reason is information, not part of the disabled control.
- Focus: 3px solid `Highlight` outline, offset 2px external. The
  double ring's shadow band is removed by the user agent and must
  not be the only indicator in any mode.
- Out-of-stock media opacity is retained, and the stock words in the
  meta row carry the state without it. Skeleton blocks become
  `Canvas` with a dashed `GrayText` boundary and no animation.
- `forced-color-adjust: none` is banned on this component without
  exception; no part of a product card is data-colour.

### 10.3 Reduced motion and low-end devices

Durations are tokens (`--bz-duration-1` 120ms micro feedback,
`--bz-duration-2` 180ms small state change, `--bz-duration-3` 240ms
badge pop on the host surface) and collapse to zero under either
reduce trigger, operating-system preference or the host `motion`
attribute. Spatial patterns are removed, not merely accelerated:
press scale disappears, hover paint becomes instant, the photo
fade-in becomes a cut, and the spinner becomes a static arc with
still-working words after the pending thresholds. End states are
identical in both modes; `aria-pressed`, busy state, and labels flip
on activation, never at animation end. There is no flying
add-to-cart animation, no badge pop on the card itself, and no
infinite animation inside the card except the pending spinner arc,
which is on the shared allowlist. At low-end degradation levels the
host may cap image candidates and drop prefetch; card geometry,
prices, stock truth, disclosure, and calls to action are identical
at every level. Degradation removes cost, never content.

## 11. Bangla, numerals, and RTL

### 11.1 Bangla

- The system font stack appends Bangla faces structurally, outside
  the host font variable, so a host font override cannot drop Bangla
  coverage. Weights stay within 400 to 700. Letter-spacing is zero
  for Bangla and Arabic script; tracking tokens apply to Latin
  uppercase labels only, and no label on this card is uppercase.
- Line-heights: title 22px accommodates Bangla ascenders and
  descenders at 14px across both reserved lines. Rating, meta, and
  chip rows centre their text in the fixed track with visible
  overflow into the gap rather than clipping; where Bangla line
  boxes exceed a compact track, the track grows (section 2.2) and
  the grid row stretches. Controls use minimum block size so a
  wrapped two-line Bangla call-to-action label grows the button
  inside its 44px track minimum instead of truncating; button labels
  never ellipsise.
- Every user-facing string, accessible names included, is a whole
  template from the strings catalog with named placeholders, never
  fragment concatenation, so Bangla word order is the catalog's
  choice. Bangla templates require review by a Bangla speaker before
  shipping; machine-guessed Bangla and Banglish are both defects.
- Truncation is grapheme-safe. CSS line-clamp handles shaping;
  any script-side shortening for names uses grapheme boundaries and
  never splits a conjunct or vowel sign.

### 11.2 Numerals and money

Numeral default is Latin for price, percent, and rating figures, and
Bengali for prose counts and dates where the host numeral setting
selects it; the `numerals` attribute (`latn` or `beng`) overrides
per card and applies consistently within any one amount, name, or
label. Grouping is lakh grouping in both systems, never western
grouping and never compacted. The taka glyph span, bidi isolation,
decimal policy, and accessible-name spelling of amounts follow
section 5.3 in both numeral systems; the accessible numeral system
matches the visible text. Percent digits stay Latin tabular in the
tag, per the badge system, while its accessible template spells the
percent in the selected system.

### 11.3 RTL

Logical properties everywhere: slots, padding, gaps, and the
stretched link mirror without direction overrides. Slot A sits at
top inline-start and slot B at top inline-end in both directions;
the sponsored chip, title, and rows read in the direction of the
page. Icon flip registry applies by key: `cart` and `truck` flip,
`heart`, `heart-fill`, `star`, `star-fill`, `check`, `bell`,
`store`, `package`, `pin`, `clock`, `warning-triangle`,
`error-cross`, and `pay-cod` keep. Product art never mirrors;
products are physical, and only the disclosure chip placement
follows inline-end. The fractional star fill clips from inline-start
in both directions. Amounts, percents, counts, product names, and
seller names are bidi-isolated so mixed-direction content cannot
reorder figures. Keyboard order is DOM order in both directions;
arrow-key behaviour belongs to rails and grids that own roving
focus, not to the card.

## 12. Accessibility contract

### 12.1 Structure and tab stops

The card is an article with a heading at the host-chosen level. The
title link or button is stretched over the card through a
pseudo-element layer; wishlist and call to action sit above that
layer as separate stops, never nested inside the link. Tab order is
title, wishlist, call to action, matching visual and reading order,
with the sponsored chip read before the title because it precedes it
in the DOM. Rating, price, meta, and chips are static text in reading
order between title and call to action. No part of the card carries
a positive tabindex, and a non-interactive unavailable card carries
no tab stops at all. Focus never moves on a data patch; patching
price, stock, wishlist, or action state preserves the focused node
and its ring.

### 12.2 Names and announcements

- Title link name: the full product name, preceded by the sponsored
  template where sponsored, so paid placement is announced before
  the product it promotes.
- Wishlist name: add or remove template naming the product, flipped
  with `aria-pressed`. Never a bare verb.
- Call-to-action name: the action template naming the product, with
  the reason appended by template where the action is disabled.
- Price, rating, stock, delivery, seller, new-listing date, and
  illustration disclosure are announced once, as whole templates in
  reading order. Visual glyphs that duplicate a template (taka sign,
  percent tag, star strip) are aria-hidden. The same fact is never
  spoken twice.
- The card owns no live region. Host surfaces announce confirmed
  cart and wishlist outcomes once through their polite region.
  Pending and error states on the card are discoverable in place
  through busy state, label, and the error block; nothing on the
  card uses an assertive region.
- Alt text: photo and art are decorative beside the adjacent title
  (empty alt, aria-hidden art), because the title already names the
  product. The illustration disclosure chip is real text and is
  announced; it is the one media fact a screen reader needs that
  sighted shoppers also get.

### 12.3 Keyboard and pointer

Enter activates the title link; Space and Enter activate the
wishlist toggle and call to action as native buttons. No card-level
key handling exists to conflict with grid or rail navigation. Every
target is at least 44px in both dimensions where it is a discrete
control, adjacent targets are separated by at least 8px of
non-interactive space or by slot geometry that keeps hit areas from
overlapping, and the stretched link area never swallows the wishlist
or call-to-action hit areas. Hover content does not exist: nothing
essential is revealed by hover, focus, or long-press.

## 13. API

Grammar per Phase 1: closed attribute types with one copied parser
per type; boolean presence-only; identity always entity id echoed in
events; state attributes `disabled`, `loading`, `error`; `kind` for
kind enums; every attribute has a camelCase property with pre-upgrade
capture; controlled state; named slots only; private internals.
Invalid data renders unavailable or empty, never zero and never a
default choice. Only presentational and mechanical defaults exist,
and each one is named as such below. No data defaults ever: there is
no default name, price, rating, seller, stock state, sponsor, or
image, in the component or in showcase fixtures presented as real.

### 13.1 Attributes and properties

Identity and content:

| Attribute | Property | Type | Default | Meaning |
|---|---|---|---|---|
| `product-id` | `productId` | string id | none, required | Product identity, echoed first in every event payload |
| `variant-id` | `variantId` | string id | none | Selected variant identity; absent means no variant selected |
| `seller-id` | `sellerId` | string id | none | Seller identity for host correlation; never rendered |
| `name` | `name` | string | none, required | Product name, clamped visually, full in accessible name |
| `href` | `href` | allowlisted URL | none | Product destination; absent renders the title as an open-intent button |
| `heading-level` | `headingLevel` | enum 2 / 3 / 4 | 3, presentational | Heading element level, independent of type size |
| `kind` | `kind` | enum `grid` / `list-row` | `grid`, presentational | Geometry variant; compact is container-derived, not an attribute |
| `seller-name` | `sellerName` | string | none | Seller display name for the meta row |

Media:

| Attribute | Property | Type | Default | Meaning |
|---|---|---|---|---|
| `image` | `image` | allowlisted URL | none | Photo URL, precedence step 2 |
| `art` | `art` | closed `prod-` key | none | Illustration key, precedence step 3, always disclosed |
| `fulfilment` | `fulfilment` | enum `marketplace` / `seller` / `pickup-only` | none | Slot C chip for marketplace and pickup-only; seller renders no chip |

Price, all money integer poisha:

| Attribute | Property | Type | Default | Meaning |
|---|---|---|---|---|
| `price-state` | `priceState` | enum `available` / `pending` / `unavailable` / `free` | none | Absent with a valid price means available; absent without one means unavailable |
| `price-poisha` | `pricePoisha` | int, at least 0 | none | Current price, or range low end |
| `price-max-poisha` | `priceMaxPoisha` | int, at least 0 | none | Range high end; must exceed the low end |
| `price-from` | `priceFrom` | boolean presence | absent | Cheapest variant is purchasable; permits the from form |
| `reference-price-poisha` | `referencePricePoisha` | int, at least 0 | none | Reference amount; renders only with its kind |
| `reference-kind` | `referenceKind` | enum `lowest-30d` / `mrp` / `was` | none | Only `lowest-30d` may generate the percent tag |
| `unit-price-poisha` | `unitPricePoisha` | int, at least 0 | none | Unit price where the host offers unit pricing |
| `unit-label` | `unitLabel` | string | none | Whole denominator label; required with unit price |
| `free-reason` | `freeReason` | string | none | Required when `price-state` is `free` |
| `currency` | `currency` | enum `BDT` | `BDT`, mechanical | Taka only in v1; any other value renders price unavailable, never converted |

Rating:

| Attribute | Property | Type | Default | Meaning |
|---|---|---|---|---|
| `rating-average` | `ratingAverage` | decimal 0 to 5 | none | Verified-delivered headline average; valid only with the count |
| `rating-count` | `ratingCount` | count int, at least 0 | none | Exact review count; 0 renders the no-ratings row |

Stock and delivery:

| Attribute | Property | Type | Default | Meaning |
|---|---|---|---|---|
| `stock-state` | `stockState` | enum `unknown` / `in-stock` / `out-of-stock` / `preorder` / `backorder` / `made-to-order` / `discontinued` | `unknown` | Fulfilment mode. There is no asserted low state; low derives from the count |
| `stock-count` | `stockCount` | count int, at least 0 | none | Exact available-to-promise for this seller, variant, and node |
| `stock-threshold` | `stockThreshold` | int 1 to 10 | 5, policy | Low-stock derivation threshold |
| `stock-checked-at` | `stockCheckedAt` | offset datetime | none | Freshness input, read with `server-now` |
| `ship-date` | `shipDate` | plain date | none | Preorder family ship date, rendered absolute in Asia/Dhaka |
| `delivery-state` | `deliveryState` | enum `unknown` / `pending` / `exact` / `range` / `free` / `pickup-only` / `no-service` | `unknown` | Zone-resolved delivery claim state |
| `delivery-charge-poisha` | `deliveryChargePoisha` | int, at least 0 | none | Exact charge, or range low end |
| `delivery-charge-max-poisha` | `deliveryChargeMaxPoisha` | int, at least 0 | none | Range high end |
| `delivery-reason` | `deliveryReason` | string | none | Required for free delivery; scope words for other states |
| `delivery-date` | `deliveryDate` | plain date | none | Absolute delivery date where the host promises one |
| `cod` | `cod` | boolean presence | absent | Cash on delivery offered for this offer and zone |
| `cod-advance-poisha` | `codAdvancePoisha` | int, at least 0 | none | Advance required where cash on delivery is scoped |
| `cod-scope` | `codScope` | string | none | Scope words required with an advance |

Freshness, sponsored, and action state:

| Attribute | Property | Type | Default | Meaning |
|---|---|---|---|---|
| `listed-at` | `listedAt` | offset datetime | none | First-listing instant for the new chip |
| `server-now` | `serverNow` | offset datetime | none | Host server clock for freshness derivation; the client clock is never read |
| `sponsored` | `sponsored` | boolean presence | absent | Paid placement; requires the sponsor name |
| `sponsor-name` | `sponsorName` | string | none | Required with `sponsored`; without it the placement does not render |
| `wishlist` | `wishlist` | boolean presence | absent | Offer the wishlist toggle in slot B |
| `wishlisted` | `wishlisted` | boolean presence | absent | Controlled saved state; implies the toggle is offered |
| `wishlist-pending` | `wishlistPending` | boolean presence | absent | Host confirmation in flight for the toggle |
| `action` | `action` | enum `add` / `none` | `add`, presentational | `none` reserves the CTA track empty for display-only rails |
| `action-state` | `actionState` | enum `idle` / `pending` / `added` / `subscribed` | `idle` | Host-controlled call-to-action state |
| `variant-required` | `variantRequired` | boolean presence | absent | A variant must be chosen before adding; call to action becomes choose-options until `variant-id` is set |
| `notify` | `notify` | boolean presence | absent | Host offers restock notification when out of stock |
| `disabled` | `disabled` | boolean presence | absent | Whole-card disabled, section 8 |
| `disabled-reason` | `disabledReason` | string | none | Visible reason words; required with `disabled` |
| `loading` | `loading` | boolean presence | absent | Patch in flight for rendered data; card marked busy |
| `error` | `error` | string code | none | In-card error code; copy resolves from templates |
| `numerals` | `numerals` | enum `latn` / `beng` | locale-derived | Numeral system, section 11.2 |
| `motion` | `motion` | enum `system` / `reduce` | `system` | Host motion override |
| `theme` | `theme` | enum `system` / `light` / `dark` | `system` | Standalone theme precedence |

Validation summary: negative, fractional, or non-numeric poisha and
counts are invalid and render as absent, never clamped to zero.
Boolean attributes are presence-only; a value of the string false is
still presence and still true, per the grammar. Enum values outside
the closed set render the unavailable or unknown form of that claim
and fail showcase validation. Datetimes without an offset are
invalid for freshness derivation. Duplicate or contradictory claims
resolve by the priority and eviction rules in sections 4 and 5.4,
never by shrinking type or targets.

### 13.2 Slots and methods

One named slot: `media`, precedence step 1, no fallback content of
its own because the chain below it is the fallback. No default slot,
no actions slot, no badge slot: badges are closed kinds from
structured data, and slot content can never displace the sponsored
chip, the disclosure chip, or the wishlist toggle. Methods: `focus()`
delegates to the title action where one exists. No other public
methods; hosts drive the card through attributes and properties and
listen for the events below. Read-only derived property:
`pricePercent` (the floored integer the tag renders, or null where
no tag renders), exposed so hosts and validators can assert the
claim without scraping text.

### 13.3 Templates and error codes

String tiers per Phase 1: `strings` property catalog, then label
attributes, then built-in English defaults. Whole templates with
named placeholders; singular and plural are template choices through
plural rules, never string surgery. Template keys this component
consumes: `label-sponsored` and `label-sponsored-by` with sponsor and
name placeholders; `label-new` with listing date;
`label-fulfilment-marketplace`, `label-fulfilment-pickup`;
`label-illustration`; `label-no-ratings`, `label-rating-unavailable`,
`label-rating` and `label-review-count`; `label-price`,
`label-price-poisha`, `label-price-range`, `label-price-from`,
`label-reference-lowest-30d`, `label-reference-mrp`,
`label-reference-was`, `label-percent-off`, `label-price-pending`,
`label-price-unavailable`, `label-price-free` with reason,
`label-unit-price`; `label-seller`; `label-stock-low`,
`label-stock-out`, `label-stock-discontinued`, `label-stock-preorder`
and its backorder and made-to-order siblings with ship date;
`label-delivery-charge`, `label-delivery-range`,
`label-delivery-pending`, `label-delivery-free` with reason,
`label-delivery-date`, `label-delivery-no-service`,
`label-cod` and `label-cod-advance` with scope;
`label-wishlist-add`, `label-wishlist-remove`, each naming the
product; `label-add-to-cart`, `label-choose-options`,
`label-notify-me`, `label-notify-subscribed`, `label-added`, each
naming the product in the accessible form; `label-card-unavailable`;
`label-error` with reason and `label-retry`.

Error codes are structured and locale-independent: `add-failed`,
`price-changed`, `stock-changed`, `notify-failed`,
`wishlist-failed`, and `invalid-data` for host records the card
cannot render as claims. The `error` attribute carries the code; the
rendered words come from the host template for that code, falling
back to the catalog generic. Codes never change when copy or language
changes. Money and stock error copy states the money and stock
consequence and the exact next action; a code with no consequence
words is a host defect the showcase validator flags.

### 13.4 URL allowlist

`href` accepts relative URLs and absolute `https` URLs. `image`
accepts relative URLs and absolute `https` URLs, with referrer
policy no-referrer and lazy, async decoding; hosts re-host or proxy
seller imagery rather than hotlinking it. Anything else, including
script schemes, data URIs in the photo path, and protocol-relative
URLs to unlisted hosts, is invalid: an invalid `href` renders the
title as an open-intent button, and an invalid `image` falls through
the media chain. The component never fetches, prefetches, or
validates a URL beyond this allowlist and the load error fall-through.

### 13.5 Events

Events are `bz-entity-verb`, literal names only, `bubbles` and
`composed`, identity first and unlocalised in every payload, change
events carry `value` and `previousValue`, no-op suppression
everywhere, cancelable only where the host may veto. No event detail
contains localised strings or user data beyond the identities and
amounts named here.

| Event | Emitter | Cancelable | Detail |
|---|---|---|---|
| `bz-product-open` | Title action | no | `{ productId, variantId, sellerId, sponsored, origin }` where origin is `title` or `choose-options`; identity fields null where absent |
| `bz-wishlist-toggle` | Wishlist toggle | yes | `{ productId, variantId, value, previousValue, sequence }` |
| `bz-cart-add` | Call to action | no | `{ productId, variantId, sellerId, quantity: 1, pricePoisha, currency }` |
| `bz-restock-subscribe` | Notify action | no | `{ productId, variantId, sellerId }` |

Rules: `bz-product-open` fires on title activation whether or not
`href` navigation follows; the component never prevents navigation.
`bz-wishlist-toggle` is the veto point: a host that prevents it
keeps the previous state with no visual patch, and a host that
allows it must confirm or roll back through `wishlisted`. The
sequence is a per-card monotonic integer so stale host responses can
be ignored. `bz-cart-add` fires once per activation, never while
pending, disabled, price-unavailable, or out of stock, and never for
a range price without a selected variant; that activation is
choose-options and fires `bz-product-open` instead. Money in payloads
is integer poisha plus currency, always. Paired ordering: intent
event first, host state patch second, host announcement last, after
the state it describes has rendered.

### 13.6 Migration from the legacy component

Breaking release, no alias shims inside the component:

| Legacy | Replacement |
|---|---|
| `price`, `old-price` as taka numbers | `price-poisha`, `reference-price-poisha` plus `reference-kind`; percent only from `lowest-30d` |
| `currency` symbol string with a taka default | `currency="BDT"` mechanical default; glyph from the type system |
| `rating`, `reviews` with zero defaults | `rating-average` plus `rating-count` as a validated pair; absent renders no-ratings, never zero stars |
| `badge` free-text label | Closed kinds only: new from timestamps, fulfilment enum, sponsored with sponsor name. Free text is deleted |
| `stock` in / low / out with vague low copy | `stock-state` plus exact `stock-count`; low derives, unknown is the default |
| `image` with placeholder glyph and cover fit | Media precedence chain, contain fit, `prod-` art with disclosure, `prod-no-photo` |
| Name defaulting to an untitled placeholder | Absent name renders the unavailable card |
| Heart and star text glyphs | Icon keys `heart` / `heart-fill`, `star` / `star-fill` from the manifest |
| Price in primary colour at weight 800 | Price in `--bz-text` at weight 700; discount tag is the one sale element |
| Hover lift and shadow | Border and underline only in lists; shadow none |
| Full re-render on attribute change | Render once, patch in place, focus preserved |
| `bz-add-to-cart` with float price | `bz-cart-add` with integer poisha and currency |
| `bz-product-click` | `bz-product-open` with identity-first payload |
| `bz-wishlist-toggle` self-toggling attribute | Cancelable intent, optimistic patch, host confirms or rolls back |

## 14. Performance and patch discipline

- `content-visibility: auto` on the card host in list contexts, with
  a host-supplied intrinsic-size estimate per breakpoint (card width
  plus 204px standard, plus 174px compact, 144px list-row). The
  browser remembers true size after first render. Keyboard focus and
  find-in-page must still reach offscreen cards; that is an
  acceptance check, not an assumption.
- No shadow, no backdrop filter, no filter on scrolling cards except
  the out-of-stock media opacity. Media decode is capped to the slot
  size; below-fold images are lazy with async decoding; exactly one
  high-priority image per page is the host pattern's budget.
- Patch in place on every state change: wishlist, added echo, price,
  stock, rating, and media fall-through update nodes and preserve
  focus, scroll, and ring. A full innerHTML re-render of a card in a
  list is a defect. Pre-upgrade properties are captured so host
  frameworks that set properties before definition lose nothing.
- Per-file gzip budgets apply; the card replicates its geometry CSS
  and the button and chip patterns from the foundation specs, embeds
  only the icon keys it uses from the manifest, and embeds no product
  art scene markup: art is the product-art component's catalogue,
  reached by key.
- Icon keys consumed, exhaustive: `heart`, `heart-fill`, `star`,
  `star-fill`, `cart`, `bell`, `check`, `store`, `truck`, `package`,
  `pin`, `clock`, `warning-triangle`, `error-cross`, `pay-cod`, plus
  the `generic` fallback. Hosts pass keys only where a key is
  accepted at all, which on this component is the `art` attribute;
  there is no host icon attribute to abuse.

## 15. Showcase fixtures

Each fixture declares its interactions for the browser-check manifest
so no control ships unexercised. Demo data follows the honest
demo-data charter: fictional-data disclosure on every fixture, exact
arithmetic, illustration disclosure on every art card, sponsored
fixtures labelled with a fictional sponsor, no real-looking complete
identifiers, and no invented claim presented as a real marketplace
fact. Fixture values are chosen by the applier under that charter;
this spec fixes which states must exist, not their numbers.

- Geometry: standard card at container widths 168px, 240px, and
  320px; compact at 128px and 167px; grid kind above 320px showing
  list-row geometry; list-row at 280px, 360px, and wide; each with
  one-line title, two-line title, no rating, no seller, no delivery
  line, and price-unavailable variants in one row.
- Media: slotted media, photo, photo that fails with art key, photo
  that fails without one, each utility art key, a category art key
  with disclosure, unknown art key, absent media, transparent art on
  the inset well, and a tall and a wide photo proving contain fit.
- Badges: new inside and outside its window, new with missing
  timestamps, fulfilment marketplace, fulfilment pickup-only, new
  plus fulfilment proving eviction, sponsored plus new proving
  eviction, discount tag present, discount suppressed below the
  percent floor, and the fullest legal media box.
- Price: available, poisha-bearing, range, from form, unit price,
  reference of each kind, invalid reference, pending, unavailable,
  free with reason, free without reason, unsupported currency, and
  overflow eviction in a compact-width standard card.
- Rating: rated, no ratings, count zero, average without count,
  count without average, out-of-range average, compact single-star
  form, and a long exact count proving no compaction.
- Stock and delivery: unknown, in-stock silent, exact low at and
  above threshold, asserted low without count, stale low, out of
  stock with notify, out of stock without notify, preorder family,
  discontinued, delivery exact, range, pending, free with and
  without reason, no-service, cash on delivery plain and with scoped
  advance, and seller plus delivery combined.
- Actions: wishlist unsaved, saved, pending, rollback, absent slot;
  add idle, pending, added echo, failure with error block;
  choose-options; notify idle, pending, subscribed; display-only
  action none; whole-card disabled with reason; unavailable card.
- Sponsored: standard, compact, and list-row sponsored geometry;
  sponsored without sponsor; sponsored in a grid row with organic
  neighbours proving track alignment; the host placement fixtures
  (relevance batch within cap, explicit sort with insertions
  removed) belong to the pattern showcase and are linked, not
  duplicated.
- Contexts: Bangla labels with Bengali prose numerals, Latin price
  numerals beside Bangla prose, RTL mirror, dark theme, forced-
  colours simulation labelled as simulation, reduced motion, 200
  percent text zoom, and a long unbroken seller name and product
  name proving truncation without sideways scroll.

## 16. Acceptance checks for appliers

Geometry and layout:

- PC-01. At 16px root and type scale 1, standard card body measures
  exactly 204px and card height equals card width plus 204px, at
  container widths 168px, 240px, and 320px, for one-line title,
  two-line title, no-rating, no-seller, no-delivery, and
  price-unavailable variants; all heights in one grid row are equal
  and calls to action share a baseline.
- PC-02. Compact body measures exactly 174px at container widths
  128px and 167px in Latin; the variant switches at exactly 168px by
  container query with viewport held constant, and grid kind above
  320px renders list-row geometry. No card renders below 128px in
  fixtures.
- PC-03. List-row min-height is 144px with 88px media, 72px media
  below a 360px container, and 172px when sponsored. Sponsored
  standard and compact cards measure the same outer height as
  organic neighbours in the same row.
- PC-04. Media box is square within 1px at every fixture width, fit
  is contain, and swapping photo, art, no-photo, and skeleton in the
  same cell changes no box dimension; skeleton swap layout-shift
  contribution is 0 in grid, compact, and list-row contexts.
- PC-05. No horizontal page scroll at container widths from 280px
  up, LTR and RTL, English and Bangla, at 200 percent text zoom.
  Price amounts never wrap or truncate; overflow evicts unit price
  and reference in the stated order.

Badges, media, and claims:

- PC-06. Slot audit over all fixtures: at most one element per slot,
  at most one marketing overlay, at most three marketing chips, at
  most one sale-coloured element, sponsored never on media,
  disclosure never evicted, wishlist slot reserved when absent.
  New-plus-fulfilment and sponsored-plus-new fixtures show the stated
  evictions.
- PC-07. Media precedence fixtures resolve in chain order, including
  broken-photo fall-through with and without an art key; every art
  rendering carries the visible disclosure chip; no-photo carries
  none; no data URI appears in any media path.
- PC-08. Percent tag arithmetic is exact integer maths: floored,
  capped at 99, suppressed below 5 percent, absent for MRP and
  was-price references, absent on range prices and compact cards,
  and `pricePercent` agrees with the rendered tag in every fixture.
- PC-09. Invalid-data fixtures render as specified and never as a
  plausible claim: missing name or identity, sponsored without
  sponsor, price absent or malformed, free without reason, rating
  pair broken, asserted low stock without count, stale low count,
  new chip without both timestamps. No fixture shows zero price,
  zero stars, or vague scarcity copy.
- PC-10. Stock priority fixtures show exactly one meta claim in the
  stated priority; in-stock and unknown are silent; seller hides in
  compact and returns in the accessible name; cash-on-delivery scope
  words render wherever an advance exists.

Interaction and accessibility:

- PC-11. Tab order per card is title, wishlist, call to action, and
  nothing else; unavailable cards have no stops. Every discrete
  target measures at least 44px; wishlist and call-to-action hit
  areas never overlap slot chips or each other.
- PC-12. Focus ring footprint measures 5px (2px inner band, 3px
  outer band) on title, wishlist, and call to action, is visible on
  surface, primary fill, and photographic media in light and dark
  fixtures, and paints above grid neighbours without layout shift.
  One ring shows per focus position.
- PC-13. Accessible names match the templates: sponsored before
  product name, wishlist verb flipped with pressed state, call to
  action naming the product, price and percent spelled in taka and
  percent, rating with exact count, illustration disclosure present.
  No fact is announced twice in the aria snapshot.
- PC-14. Wishlist toggle patches in place with focus retained;
  prevented intent changes nothing; rollback restores the exact
  previous rendering. Add pending preserves label and width, locks
  duplicates, retains focus, and shows added only after host
  confirmation. Event payloads match section 13.5 exactly, money as
  integer poisha, and no event fires from a disabled, pending,
  unavailable, or out-of-stock action.
- PC-15. Patching price, stock, rating, wishlist, and action state
  on a focused card preserves the focused node, ring, and scroll
  position. Offscreen cards under content-visibility remain
  reachable by keyboard and find-in-page.

Themes, language, and honesty:

- PC-16. Dark fixtures separate card, inset well, and page by
  lightness with shadows removed; saved heart, stars, sale tag, and
  focus ring remain distinguishable in greyscale and under colour-
  vision simulation, with words and fill state carrying each meaning.
- PC-17. Forced-colours fixtures follow section 10.2 exactly: chips
  bordered with words intact, saved heart filled Highlight, stars
  split Highlight and Canvas, disabled reason at full strength,
  focus outline Highlight, and no forced-colour-adjust declaration
  anywhere in the component.
- PC-18. Reduced-motion fixtures show no press scale, no photo fade,
  static spinner arc with still-working words, and end states
  identical to full motion, including pressed and busy attributes.
- PC-19. Bangla fixtures show no clipped conjuncts in title, meta,
  chips, or call to action at standard and compact widths; numerals
  follow the selected system with lakh grouping in both; RTL
  fixtures mirror slots and rows, flip `cart` and `truck`, keep
  `heart` and `star`, and never mirror product art.
- PC-20. Source and rendered scans are clean: zero emoji in the
  component and every shadow root, no raw SVG accepted from hosts,
  icon keys only from the section 14 list, token names only with no
  invented colour values outside the alias block, no free-text badge
  attribute, and no demo default for name, price, rating, seller,
  stock, or sponsor anywhere in the file.

## 17. Conflicts flagged, with the side taken

1. **Badge slot contents.** Cards-surfaces seats sale in slot A,
   fulfilment or out-of-stock in slot C, and sponsored in slot D.
   Badges-chips bans discount, stock, and sponsored overlays and
   allows only the new chip on media; the batch-3 integration ruling
   confirms the sponsored chip body-first. Side taken: badges-chips
   and the integration ruling. The four slots survive with new
   contents (new, wishlist, fulfilment, illustration disclosure);
   discount moves to the price row, stock words to the meta row, and
   sponsored to the body. Out-of-stock therefore has no overlay
   label; media opacity plus meta words plus the notify action carry
   it. Cards-surfaces section 4 needs the amendment this spec
   describes; audit seat 97 to confirm.
2. **Sponsored chip versus fixed 204px body.** A body-first chip row
   added to the cards-surfaces tracks would make sponsored cards
   taller than organic neighbours. Side taken: both constraints
   hold. The sponsored variant spends title space, not body height
   (section 7.2), in standard and compact geometry; list-row, which
   is not grid-aligned, grows instead. If audit prefers a taller
   sponsored card with a two-line title, section 7.2 is the single
   place to change, and PC-03 changes with it.
3. **Reserved-row arithmetic.** Spacing-layout reserves separate
   price and old-price rows and different gaps; cards-surfaces fixes
   one 28px price row inside the 204px body, and the task for this
   seat fixes 204px. Side taken: cards-surfaces geometry, with
   spacing tokens and proximity rules applied inside it. The
   pattern spec already flags this for audit; the grid and skeleton
   appliers need the single geometry this spec states.
4. **Compact deltas.** Spacing-layout compact keeps a 14px title and
   stacks old price below current; cards-surfaces compact uses a
   13px title inside a 174px body with the reference inline. Side
   taken: cards-surfaces, because compact height must be a fixed
   track sum like the standard card. The Bangla compact title track
   growing past 36px is the stated exception, flagged for the
   typography audit.
5. **Discount tag paint.** Badges-chips specifies a soft sale tint
   and reserves solid sale for count badges; typography specifies
   the card percent chip as sale fill with on-sale text; the
   canonical colour tables define no light sale-soft token. Side
   taken: typography and the canonical tables. The tag is the card's
   one sale element at small area, which keeps the sale-area budget
   with headroom. Seat 85 owns any future sale-soft token inside the
   semantic cap; appliers invent no tint.
6. **Chip height versus meta track.** Badges-chips stock and
   delivery chips are 24px label chips; the cards-surfaces meta row
   is a 20px text track inside the fixed body. Side taken: the meta
   row renders stock and delivery as icon-plus-text lines, not
   chips, preserving 204px. Shape language is preserved where chips
   do render: pill for facts, 8px rectangle for the discount tag.
7. **Row order.** Badges-chips orders the body sponsored, title,
   seller, price, stock, rating. Cards-surfaces orders title,
   rating, price, delivery-or-stock. Side taken: cards-surfaces
   order with sponsored prepended and seller folded into the meta
   row priority, because the fixed tracks are defined in that order
   and rating-before-price matches the results pattern fixtures.
   Seller identity is the cost: it yields to stock and delivery
   claims in the meta row and hides in compact, remaining in the
   accessible name in both cases.
8. **Card radius.** Radius-shadow-elevation maps product cards to
   the 12px step; cards-surfaces sets all cards to 16px. Side taken:
   cards-surfaces, expressed as `--bz-radius-lg` so the scale, not a
   literal, carries the value. Media top corners, focus ring radius,
   and skeleton corners follow the same token. Seat 85 or audit to
   ratify one mapping library-wide.
9. **Call-to-action size.** Buttons sizes the card action as small
   (44px, 14px label, 10px radius) or medium (48px); cards-surfaces
   fixes a 44px track with 15px label and 12px radius inside the
   204px body. Side taken: cards-surfaces geometry with the buttons
   variant, state, pending, and echo contracts unchanged. The 44px
   floor holds in every variant; only label size and radius differ
   from the button table.
10. **Hover lift.** Motion specifies a 2px hover lift for cards;
    cards-surfaces and radius-shadow-elevation ban lift and shadow
    for list and grid cards. Side taken: no lift on this component
    anywhere. Border and underline are the hover signal; a grid of
    lifting cards is motion noise and paint cost on low-end devices.
11. **Focus token name and star stroke name.** Colour tables name
    `--bz-focus-inner` and `--bz-star-stroke`; focus-forced-colors
    and colour-dark-cvd name variants of each. Side taken: canonical
    colour names, per the integration ruling. Appliers emit one name
    per concept; seat 85 settles the alias pattern.
12. **Illustration disclosure versus slot D.** Product-art places
    the disclosure chip at the media bottom inline-end, where
    cards-surfaces seats sponsored or photo count. Side taken:
    product-art. Sponsored is in the body, photo count is not
    rendered on this component, and disclosure owns slot D outright.
13. **List-row height arithmetic.** Cards-surfaces states a 112px
    list-row min-height beside text rows summing to 120px plus
    padding. Side taken: the rows govern, min-height 144px, media
    88px aligned to the top of the text column. A 112px row cannot
    hold a two-line title, two meta rows, and a 44px action without
    overlap.
14. **Wishlist optimism versus controlled state.** The API grammar
    makes state host-controlled; the wishlist research makes the
    toggle optimistic with rollback. Side taken: both, sequenced.
    The intent event is cancelable, the patch is provisional and
    marked pending, and the host echo or rollback is the controlled
    truth. Add-to-cart, being money-adjacent, gets no optimism.

## 18. Out of scope and deferred

- Quick-view, compare entry, hover previews, and seller links on the
  card: each adds a tab stop and needs its own seat ruling.
- Variant selection, EMI, assurance list, delivery promise detail,
  and review distribution: detail-surface components. The card links
  to them; it does not compress them into reserved rows.
- Quantity steppers and removal on list-rows: cart and wishlist item
  components compose those around this card's geometry.
- Personalised ranking reasons, sponsored auction and placement
  computation, rating computation, stock allocation, and delivery
  zone resolution: host services. This spec fixes how their outputs
  render and what honesty labels they carry.
- A results list view: grid-only in v1 per the sibling pattern.
  List-row here serves wide rails and account surfaces, and its
  existence does not reopen the view-toggle question.
