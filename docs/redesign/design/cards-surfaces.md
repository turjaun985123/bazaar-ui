# BazaarUI redesign — Card and surface system

Seat 11, Phase 2 (designer). Design spec only; no product code.
Applies to all 32 single-file, zero-dependency Web Components and to the
proposed card family (voucher, order, parcel, address, wishlist item).

## 0. Laws this spec obeys (non-negotiable)

1. **Zero emoji.** Every glyph is custom inline SVG (24x24 viewBox,
   1.8px stroke, round caps/joins, `currentColor`) or text. No emoji in
   badges, stock rows, ratings, empty wells, or demo data.
2. **Custom SVG product art** stands in for photos only where disclosed;
   production no-photo art never implies a specific product.
3. **1:1 media, `object-fit: contain`.** Card, gallery, cart, wishlist,
   and skeleton media are all square. Artwork/photos are never cropped
   to fill (`cover` is banned on product media).
4. **Reserved metadata rows.** Every optional row owns fixed height
   whether or not it has content, so grid rows align across cards.
5. **Shadow rationing on scrolling lists.** Cards in any scrolling
   grid/rail/list carry a border and **no shadow**. Shadow is spent only
   on raised panels and overlays (section 2).
6. **Dark elevation by lightness**, not by shadow and not by glow
   (section 1). Shadow in dark mode is a separation aid only.
7. **`content-visibility: auto`** on list-item components with a
   reserved intrinsic size (section 10).
8. **Skeleton geometry is shared with the real card** — same boxes,
   same heights, zero layout shift on swap (section 9).
9. Colour is never the only signal: selection, stock, sale, and state
   each carry a second cue (check badge, word, shape, position).
10. Touch targets >= 44px; form text >= 16px; price is always text
    colour, weight <= 700; one sale-coloured element per card maximum.
11. Logical properties everywhere (`inset-inline-start`, `padding-inline`,
    `border-start-start-radius`, ...). Diagrams below read LTR; RTL is
    the mirror image.
12. No `backdrop-filter` ever. Sticky/overlay surfaces are solid.

---

## 1. Surface tiers

Five tiers. A component may nest at most **page > card > inset** (or
overlay > inset). Never card-in-card on the same tier; never raised
inside a card; never inset directly on page without a card/panel
parent (an inset on the page reads as a hole, not a well).

| Tier | Token | Light | Dark | Role |
|---|---|---|---|---|
| Page | `--bz-bg` | `#F6F1E8` warm rice paper | `#12100E` | App/page background. Nothing interactive sits directly on it except text and ghost controls. |
| Inset well | `--bz-surface-inset` | `#EFE7D8` | `#161310` | Recessed area **inside** a card/panel: media well, summary block, code field, metric strip, selected-option fill base. Always darker than its parent in both themes. |
| Card | `--bz-surface` | `#FFFDF8` | `#1E1B17` | Default container: product/review/seller/voucher/order/parcel/address/option cards, list rows, section panels in a stack. |
| Raised panel | `--bz-surface-raised` | `#FFFDF8` | `#26221D` | One per view region, floats over page: checkout summary column, buy-box, sticky summary card, account profile header. Distinguished from card by shadow (light) / lightness step (dark). |
| Overlay | `--bz-surface-overlay` | `#FFFDF8` | `#2E2923` | Drawer, bottom sheet, dialog, popover, menu, toast. Always over `--bz-scrim` (except toast/menu). Highest lightness in dark. |

Supporting tokens:

| Token | Light | Dark | Notes |
|---|---|---|---|
| `--bz-border` | `#E3D9C8` | `#38312A` | Hairline separation. Decorative; never the only boundary of an interactive element. |
| `--bz-border-strong` | `#8A7D68` | `#8D8071` | >= 3:1 against card and page. Boundaries of selectable cards, inputs, swatches; hover edge. |
| `--bz-scrim` | `rgb(28 22 14 / 0.48)` | `rgb(0 0 0 / 0.64)` | Under drawer/sheet/dialog only. |
| `--bz-primary-soft` | `#E0EFEA` | `#17322C` | Selected-card wash, COD calm strip, info tint. Tint never carries state alone. |
| `--bz-sale-soft` | `#F7E3E0` | `#3A211E` | Sale chip wash. One sale element per card. |
| `--bz-skeleton` | `#E9E0CF` | `#2A2620` | Skeleton blocks (section 9). |
| `--bz-skeleton-sheen` | `rgb(255 253 248 / 0.55)` | `rgb(255 253 248 / 0.08)` | Transform-swept overlay only. |

Dark-mode lightness ladder (relative, card = base): page is darkest,
inset sits **below** card (recessed), raised is one step above card,
overlay two steps above card. Each step is roughly +4 to +6 L*
(`#12100E` page < `#161310` inset < `#1E1B17` card < `#26221D` raised
< `#2E2923` overlay). If a host theme overrides one tier, it must
override all five and preserve this ordering; the contrast matrix in
CI checks text pairs on every tier, not only on card.

Rules:

- **Light theme:** page is tinted, card/raised/overlay are near-white.
  Tier separation at rest comes from the page tint + 1px border;
  shadow marks only raised/overlay.
- **Dark theme:** separation comes from the lightness ladder + 1px
  border. Shadow values stay but are near-invisible by design; never
  increase shadow to "fix" dark separation — raise the tier instead.
- Text tokens (`--bz-text`, `--bz-text-muted`) are validated on page,
  inset, card, raised, and overlay in both themes. Muted text on inset
  is the tightest pair and is the CI gate.
- A surface never changes tier on hover/selected. State is shown by
  border, wash, badge, and ring (section 6), not by jumping tiers.
- Media wells are inset tier in both themes, so transparent product
  art and `contain`-fit letterboxing read as one deliberate stage.

### Radius scale (shared by every card)

| Token | Value | Used for |
|---|---|---|
| `--bz-radius-sm` | `8px` | Chips, small buttons inside cards, thumb tiles |
| `--bz-radius-md` | `12px` | Media well inner radius, inset blocks, inputs |
| `--bz-radius-lg` | `16px` | **All cards**, list rows, option cards |
| `--bz-radius-xl` | `20px` | Section panels, raised panels, sheets (top corners), dialogs |
| `--bz-radius-pill` | `999px` | Badges, stepper, filter chips |

Nested radius rule: inner radius = outer radius − inset distance.
A 16px card with 8px media inset gets a 12px media radius (clamped to
the scale, not computed per component). Flush media (product card,
section 3) inherits the card's top corners exactly.

### Shadow scale (rationed)

| Token | Light value | Dark value | Allowed on |
|---|---|---|---|
| `--bz-shadow-none` | `none` | `none` | Every card in a scrolling grid/rail/list; list rows; option cards; section panels in a stack |
| `--bz-shadow-raised` | `0 2px 8px rgb(28 22 14 / 0.08), 0 12px 32px rgb(28 22 14 / 0.10)` | `0 2px 8px rgb(0 0 0 / 0.40)` | Raised panel only (max 1–2 per viewport) |
| `--bz-shadow-overlay` | `0 8px 24px rgb(28 22 14 / 0.16), 0 24px 64px rgb(28 22 14 / 0.18)` | `0 8px 24px rgb(0 0 0 / 0.55)` | Drawer, sheet, dialog, menu, toast |
| `--bz-shadow-inset-selected` | `inset 0 0 0 1px var(--bz-primary)` | same | Selected card second border line (section 6); this is a ring, not elevation |

Shadow is never animated (paint cost; motion allowlist is transform
and opacity only). Shadow never appears on hover in a list.

---

## 2. Borders vs shadow per context

| Context | Boundary | Shadow | Radius | Why |
|---|---|---|---|---|
| Product grid (2–6 col) | 1px `--bz-border` | none | 16 | Scrolling list; dozens of shadows = paint cost on low-end GPUs and visual noise. Page tint separates. |
| Product rail (horizontal scroll) | 1px `--bz-border` | none | 16 | Same; edge fade is a page-colour gradient mask on the rail container, not per card. |
| Cart / wishlist list rows | 1px `--bz-border`, or divider-only inside a panel (section 8) | none | 16 standalone, 0 inside panel | Rows are one surface; shadow per row fragments the list. |
| Review / seller / order / parcel cards in a feed | 1px `--bz-border` | none | 16 | Feed = scrolling list. |
| Selectable option cards (address, payment, delivery, variant) | 1px `--bz-border-strong` at rest | none | 16 | Boundary must meet 3:1 because it defines the control. Selected adds inset ring (section 6). |
| Checkout section panels (stacked) | 1px `--bz-border` | none | 20 | Stack reads as one column; shadow per section is rationed away. |
| Checkout summary column / buy-box | 1px `--bz-border` | `--bz-shadow-raised` | 20 | The one raised panel per checkout view. Sticky; solid surface. |
| Account section panels | 1px `--bz-border` | none | 20 | Same stack rule as checkout. Profile header may be the single raised panel. |
| Bottom sheet / drawer | 1px `--bz-border` on the exposed edges | `--bz-shadow-overlay` + scrim | 20 top corners (sheet), 0 on docked edge (drawer) | Overlay tier. |
| Dialog / popover / menu / toast | 1px `--bz-border` | `--bz-shadow-overlay` | 20 dialog, 16 menu/toast | Overlay tier. |
| Inset well inside any card | none, or 1px `--bz-border` if it contains a control | none | 12 | Tone separates; border only where a boundary is functional. |
| Voucher card | 1px `--bz-border` + dashed perforation divider | none | 16 | Perforation is the one dashed element in the system (section 8). |

Forced-colors mode: every shadow meaning gets a border fallback —
raised/overlay gain `1px solid CanvasText` outline, selected uses
`Highlight`, skeleton blocks use `GrayText` at 40% via
`forced-color-adjust` default (never `none` on cards).

---

## 3. Product card anatomy (the reference card)

The product card is the geometry reference. Skeleton card copies it
exactly; other variants declare their deltas against it (section 5).

```
+--------------------------------------------------+
| MEDIA 1:1, inset well, contain fit               |  height = card width
| [sale chip]                        (wishlist 44) |  badge slots, section 4
| [fulfilment chip]              [sponsored label] |
+--------------------------------------------------+
| body padding-inline 12, padding-block 10 / 12    |
| TITLE 2 lines reserved              44px         |  14px / 22px, weight 600
|  gap 6                                           |
| RATING row                          20px         |  stars 14 + numeric + count
|  gap 6                                           |
| PRICE row                           28px         |  18px/24 current + was + chip
|  gap 4                                           |
| DELIVERY / STOCK row                20px         |  icon 16 + 13px/18 text
|  gap 10                                          |
| CTA row                             44px         |  full-width button
+--------------------------------------------------+
  body total = 10+44+6+20+6+28+4+20+10+44+12 = 204px
  card total height = card width + 204px
```

Implementation shape (spec, not code): the body is a grid with fixed
row tracks `44px 20px 28px 20px 44px` and the gaps above; rows never
collapse, shrink, or grow with content. `min-height` alone is not
sufficient — tracks are fixed so a one-line title and a two-line title
produce identical card height.

Row contracts:

- **Media.** `aspect-ratio: 1 / 1`, width 100% of card, flush to the
  card's top and side edges, top corners at card radius (16px),
  bottom corners square. Background `--bz-surface-inset`. Photo/art:
  `object-fit: contain`, centred, padding 0 for photos, 12% inset for
  SVG product art (art has its own arch stage; the well must not crop
  it). Failed/absent image renders no-photo art in the same box; the
  box never changes size. Alt is empty beside the adjacent title.
- **Title.** 14px, line-height 22px (Bangla-safe: accommodates
  ascenders/descenders without clipping), weight 600, `--bz-text`,
  max 2 lines, line-clamp with ellipsis, `title` attribute carries the
  full name. Reserved 44px even for a one-word title. The title is the
  stretched link: one tab stop for the whole card (wishlist and CTA
  are separate stops above it via stacking, never nested interactive
  elements inside the link).
- **Rating row (20px).** Star strip 14px icons (fractional clip),
  numeric rating 13px weight 600 tabular, count 13px muted in
  parentheses, exact count never compacted on the card below 10,000;
  above that, host-formatted. No-rating state renders muted text
  "No ratings yet" (attribute-overridable) in the same 20px — never a
  blank row, never zero stars implying a zero score. Verified-delivered
  scope is a detail-page concern; the card shows the headline number
  only.
- **Price row (28px).** Current price 18px/24px weight 700,
  `--bz-text` (never primary, never sale colour), taka symbol in its
  own span, tabular numerals, bidi-isolated. Was-price 13px muted,
  struck, only with a labelled reference kind; percent chip (sale
  wash, sale text, 12px weight 700, pill, height 20px) only from
  lowest-30d reference, floored, suppressed below 5%. Chip **or**
  struck was-price emphasis — the chip is the card's single
  sale-coloured element. Price-unavailable renders "Price unavailable"
  14px muted in the 28px row; never 0, never blank. Range prices show
  both ends with symbols; "from" only when the cheapest variant is
  purchasable.
- **Delivery/stock row (20px).** One line, 13px/18px, icon 16px +
  6px gap, single-line ellipsis. Priority when space forces a choice:
  stock exception (out of stock / exact low count) > delivery promise
  (zone-known line, e.g. charge state + absolute date) > seller name.
  Exact stock only ("Only 3 left" from a real count <= threshold);
  vague scarcity copy is banned. Free delivery only with its reason.
  Unknown stock renders nothing **in the row** — the row height stays.
- **CTA row (44px).** Full-width primary button, radius 12, label
  15px weight 600. Added feedback swaps label + check icon in place,
  same width/height, no layout shift, announced politely. Out of
  stock: CTA becomes secondary "Notify me" or disabled-with-reason
  per host policy — height unchanged. Price-unavailable disables the
  CTA with the reason in the price row, not a tooltip.

Card chrome: background `--bz-surface`, 1px `--bz-border`, radius 16,
shadow none, `overflow: clip` on the card so media corners and badge
slots clip cleanly. No inner padding around media.

Grid behaviour: host grid gap 12px mobile / 16px >= 720px container;
columns 2/3/4/5/6 by container width (container queries own layout;
viewport only owns page chrome). Because every card is
`width + 204px`, rows align without subgrid; subgrid may be used by
the host as an enhancement but components must not depend on it
(shadow DOM boundary).

---

## 4. Badge slots (media overlay)

Four slots, hard caps. Badge soup is banned: if a fifth claim wants
in, it goes in the body rows or it does not render.

```
+--------------------------------------------------+
| [A sale chip]                      (B wishlist)  |
|                                                  |
|                                                  |
| [C fulfilment]                   [D sponsored]   |
+--------------------------------------------------+
  inset 8px from media edges; B is 44x44 hit area,
  32px visible disc centred inside it
```

| Slot | Position | Content | Cap |
|---|---|---|---|
| A | top-inline-start | Sale percent chip **or** campaign label | 1 element, height 22px, pill, 12px/700 |
| B | top-inline-end | Wishlist toggle, 44x44 target, 32px disc `--bz-surface` at 92% opacity (solid in forced-colors), heart SVG 18px | Always reserved; absent wishlist = empty slot, nothing shifts |
| C | bottom-inline-start | Fulfilment chip ("Marketplace fulfilled", "Pickup only") or out-of-stock label | 1 element, height 22px; out-of-stock wins over fulfilment |
| D | bottom-inline-end | "Sponsored" label (12px muted on surface disc) or photo count on gallery-entry cards | 1 element; sponsored disclosure is never displaced |

Rules: chips sit on solid surface/wash fills, never directly on photo
pixels (contrast). Text in slots never wraps; max chip width 60% of
media width, ellipsis beyond. Slots never overlap the wishlist hit
area: A max-width is `calc(100% - 68px)`. One trust badge per entity
across the whole card; verification scope text lives on seller/detail
surfaces, not as a second chip here.

---

## 5. Card variants — shared vs distinct geometry

Shared by **all** variants: radius 16, 1px border (strong for
selectable), shadow none in lists, surface tier = card, body padding
16px (12px product/compact), row-gap scale 4/6/10/16, header row
pattern (leading icon/avatar 40px + title block + trailing action
44px), divider rules (section 8), state system (section 6),
`content-visibility` treatment in lists (section 10).

| Variant | Distinct geometry | Reserved rows |
|---|---|---|
| **Product** | Section 3. Flush 1:1 media, badge slots, CTA row. Body padding 12. Height = width + 204. | Title 44, rating 20, price 28, delivery/stock 20, CTA 44 |
| **Review** | No media header; avatar 40 + name/verified-delivery chip row (40), star row 20 with numeric + date, body text (not height-reserved; reviews are a feed, not an aligned grid), variant line 18, photo strip 72px square thumbs (1:1, contain, gap 8, horizontal scroll, max 6 + "+N" tile), seller-response inset block, helpful row 44 (thumb pill + report). Padding 16. | Header 40, stars 20, variant 18 (reserved, empty if none), helpful 44. Photo strip and response render only when present — feed cards may differ in height; internal rows may not jump when data patches in. |
| **Seller** | Avatar/logo 48 (radius 12, inset well), name 16/22 weight 600 + verification chip, metric strip = inset well, 3 columns (rating / on-time / response), each metric value 16/22 tabular + label 12/16 + sample size 12 muted; strip height 76 fixed. New-seller state replaces metrics with one 76px explanatory line — same box. Actions row 44: Visit shop (primary) + Chat (secondary). Padding 16. | Header 48, metric strip 76, actions 44 |
| **Voucher** | Two-zone card: value zone (inline-start, min 96px, primary-soft or sale-soft wash) + terms zone; dashed perforation divider vertical with two notch circles (16px, page-colour fill, border arc) on the perforation line. Value 20/26 weight 700 + "off" label; scope line 13/18; min-spend + cap line 13/18; expiry absolute date 13/18; collect/applied CTA 44 in terms zone or full-width footer. States: collectable, collected, applied (check + primary ring), expired/used (muted, value struck, reason word — expired is not used), ineligible (reason line, CTA disabled-with-reason). No ticking countdown on the card. Height min 128, terms rows reserved. | Value zone full height, scope 18, conditions 18, expiry 18, CTA 44 |
| **Order** | Header row: order id (mono-ish tabular 14/20, bidi-isolated) + status chip; placed date 13 muted; item thumb strip 56px squares (1:1 contain, gap 8, max 4 + "+N"); total row 24 (label muted + amount 16/22 weight 700 tabular); parcel count line 18 when > 1 parcel; actions row 44 (Track primary, Details secondary). Exception status (cancelled/failed/return) leads with icon + word, never colour alone. Padding 16. | Header 24, date 18, thumbs 56, total 24, actions 44 |
| **Parcel** | Child of order, never nested card-in-card: inside an order panel it is a divider-separated block; standalone it is a card. Header: parcel label + seller name + status chip; ETA range absolute dates 14/20; item rows (thumb 48 + name 2-line + qty/price); delivery charge row 20 with zone label; timeline slot (order-timeline component) below a divider. Padding 16. | Header 24, ETA 20, charge 20; item rows 56 each |
| **Address** (selectable) | Radio-card: radio disc 20 at inline-start, label chip (Home/Office) + name 15/22 weight 600, address lines 14/20 (max 3, reserved min 40), phone 14 tabular bidi-isolated, zone strip (inset, 32px: zone label + charge state) when zone resolved, edit action 44 trailing. Default badge is text chip, not colour. Selected state per section 6. Padding 16, gap 12. | Name 22, address min 40, phone 20, zone 32 (reserved when picker is in checkout) |
| **Payment option** (selectable) | Radio-card: generic payment icon tile 40 (inset well, radius 12, key-based SVG, no brand letters/marks), method name 15/22 + next-step detail 13/18, trailing fee/total block: fee 13 muted + total 16/22 weight 700 tabular — fee and total are first-class, always visible, never behind disclosure. Offer line (bank/seller/marketplace/free-delivery) 18 reserved when offers exist on the surface. Disabled: visible with reason line, radio disabled, content muted but readable. Padding 16. Min height 76. | Name+detail 40, offer 18 (surface-level reservation), fee/total block 40 |
| **Delivery option** (selectable) | Radio-card: icon tile 40 (truck/pickup SVG key), method name 15/22, ETA absolute date range 14/20, cutoff + COD-per-method line 13/18, pickup distance/hours line 13/18 when pickup; trailing charge 16/22 weight 700 or "Free" with reason adjacent. Missing price never defaults to Free — renders "Charge to confirm" pending state. Disabled with reason. Padding 16. Min height 76. | Name 22, ETA 20, meta 18, charge block 24 |

Anatomy sketches (LTR):

```
REVIEW                              SELLER
+-----------------------------+     +-----------------------------+
| (av) Name [Verified del.]   |     | [logo] Shop name [chip]     |
| ***** 5  12 Dec 2026        |     | +-------------------------+ |
| Body text, wraps freely...  |     | | 4.8    96%     1h      | |
| Variant: Size L, Blue       |     | | rating on-time response | |
| [72][72][72][+3]            |     | | (2,140) (1,980) (860)   | |
| +-------------------------+ |     | +-------------------------+ |
| | Seller response ...     | |     | [ Visit shop ] [ Chat ]     |
| +-------------------------+ |     +-----------------------------+
| (thumb Helpful 24)  Report  |
+-----------------------------+

VOUCHER                             ORDER
+--------+--------------------+     +-----------------------------+
|  10%   | Seller voucher     |     | Order #123456   [Shipped]   |
|  off   | Min spend 500      |     | Placed 20 Dec 2026          |
|        | Cap 200 - Exp 31 Dec|    | [56][56][56][+2]            |
|        | [ Collect ]        |     | Total 1,240   2 parcels     |
+--------+--------------------+     | [ Track ] [ Details ]       |
   dashed perforation + notches     +-----------------------------+

ADDRESS / PAYMENT / DELIVERY (selectable radio-cards)
+--------------------------------------------------+
| (o) [icon] Name / method            Fee 20       |
|     detail line 13/18               Total 1,260  |
|     meta line (ETA / zone / COD)                 |
+--------------------------------------------------+
  (o) = radio 20px; whole card is the label; check
  badge appears top-inline-end when selected
```

---

## 6. States: hover, selected, focus-within, disabled, pressed

State must never change card geometry. No border-width changes that
shift layout (selected uses inset ring, not a 2px border), no height
changes, no badge appearing that pushes content (badges overlay or
own reserved slots).

| State | Treatment | Notes |
|---|---|---|
| Rest | 1px `--bz-border` (strong on selectable), surface tier per section 1 | |
| Hover | Only under `@media (hover: hover) and (pointer: fine)`: border -> `--bz-border-strong`; title underline (product/order link cards). **No lift, no shadow, no media zoom** in grids/rails/lists. Raised panel and overlay are exempt from hover entirely. | Paint-only, <= 150ms border-color transition; instant under reduced motion. Touch devices never see a stuck hover. |
| Focus-visible (inner control) | Double ring on the control: `outline: 2px solid var(--bz-focus-ring); outline-offset: 2px` plus 2px surface-coloured gap ring via box-shadow `0 0 0 4px var(--bz-surface)` under the outline where the control sits on media. | Ring tested against surface, inset, primary fill, sale fill, and media in both themes. Never marigold, never semantic family. |
| Focus-within (card) | Card border -> `--bz-border-strong` **and** outer ring `box-shadow: 0 0 0 2px var(--bz-bg), 0 0 0 4px var(--bz-focus-ring)` when focus is on the stretched link or CTA. When focus is on wishlist only, ring the wishlist disc, not the whole card. | Focus is never shadow-only in forced-colors: `outline: 2px solid Highlight`. The ring is outside the border so layout is untouched; grid gap 12 absorbs the 4px. |
| Selected (option/address/voucher-applied) | Three cues minimum: (1) border `--bz-primary` + `inset 0 0 0 1px var(--bz-primary)` ring (reads as 2px, shifts nothing), (2) `--bz-primary-soft` wash over surface, (3) filled check badge 20px top-inline-end (primary disc, on-primary check SVG) **or** filled radio. Greyscale-distinguishable. | Wash is a background layer, not a tier change. Selected + focus-within compose: ring outside, selection inside. |
| Pressed / active | Background wash darkens one step (`color-mix` 6% text into surface) for <= 150ms; no scale on cards. Buttons inside cards may scale 0.98, removed under reduced motion. | |
| Disabled option | Content at 55% opacity **except** the reason line (full muted, 13px, icon + words); radio/CTA disabled; card not clickable; boundary stays border-strong so the option remains findable. | Disabled options are visible with reasons, never hidden, never tooltip-only. |
| Out of stock (product) | Media at 55% opacity + slot-C label "Out of stock"; title/price stay full contrast; CTA per section 3. Never greyscale-filter alone, never hide the card. | Exact-count low stock is a delivery/stock row line, not a badge. |
| Loading (in-card action) | CTA keeps label, width, and amount context; spinner SVG arc 18px replaces leading icon slot; duplicate activation locked without dropping focus. Card geometry frozen. | Skeleton is for first load of predictable layout only (section 9), never for in-card actions. |
| Error (in-card) | Inset danger-soft block with icon + specific message + retry action; card height may grow by the block (error is content, not a state flicker) but reserved rows above it do not move. | Toast never carries an actionable card error. |

---

## 7. Compact card (container < 168px) and list-row variant

Container queries own this, never viewport width: the same card in a
narrow rail on desktop is compact; in a wide sheet on mobile it is not.

### Compact product card — container width < 168px

```
+------------------------+
| MEDIA 1:1              |  height = width (< 168)
| [sale]        (heart)  |
+------------------------+
| pad 8                  |
| TITLE 2 lines   36px   |  13px / 18px
| RATING          18px   |  star 12 + numeric only
| PRICE           24px   |  16px/22 current; was-price
|                        |  moves inline after, 12px
| DELIVERY/STOCK  18px   |  12px/16, icon 14
| CTA             44px   |  label 14px, icon+text
+------------------------+
  body = 8+36+4+18+4+24+2+18+8+44+8 = 174px
  card height = width + 174px
```

Deltas from standard: body padding-inline 8; gaps 4/4/2/8; rating
count dropped (numeric + one star icon, count returns at >= 168px);
percent chip suppressed (was-price carries the saving; one sale
element rule); fulfilment slot C suppressed (sponsored slot D never
suppressed); wishlist hit area stays 44x44 (visible disc 28px);
title 13/18 still 2 lines reserved (36px). CTA never drops below
44px and never becomes icon-only — a label-less CTA at small size is
an accessibility failure, not a density feature. Below 128px
container the card must not be used; hosts switch to list-row or
chip patterns instead.

Standard card applies 168px–320px container. Above 320px (detail
buy-box, wide sheet) the product card does not stretch: media caps
at 320px and the layout becomes list-row (below) or buy-box pattern.

### List-row variant — cart and wishlist

Horizontal card. Same border/radius/surface; media becomes a fixed
square well at inline-start.

```
+--------------------------------------------------------------+
| +--------+  Title 2 lines 14/20              [remove 44]    |
| | 88x88  |  Variant / seller meta 13/18                     |
| | 1:1    |  Stock / delivery line 13/18                     |
| | contain|  Price 16/22 bold   [stepper 44]   line total   |
| +--------+                                                   |
+--------------------------------------------------------------+
  padding 12; gap 12; media radius 12 (inset well);
  min-height 112 (88 + 2*12); rows: 40 / 18 / 18 / 44
```

- Media 88x88 desktop, 72x72 under 360px container; 1:1 contain on
  inset well; no-photo art identical box.
- Title 2 lines reserved (40px); meta row 18 reserved (variant,
  seller, save-for-later context); stock/delivery row 18 reserved —
  price-changed, low-stock, and out-of-stock states render here with
  was/now values, never as a toast.
- Bottom row 44: unit price (tabular) inline-start, quantity stepper
  (44px targets) centre, line total inline-end. Wishlist row swaps
  stepper for price-at-save line ("Saved at ৳1,100 — now ৳990",
  drop and increase shown with equal prominence) + Add button 44.
- Remove/save actions are 44px icon buttons top-inline-end with
  contextual aria-labels; removal offers undo 8–10s, never a confirm
  dialog.
- Inside a cart drawer or panel, rows drop their own border/radius
  and separate by inset dividers (section 8) — one surface, many rows.
  Standalone in a wishlist page they keep full card chrome.
- Unavailable lines stay in place, media 55% opacity, excluded from
  payable subtotal with the split stated in the summary; checkout
  proceeds only after acknowledgement.

---

## 8. Section panels and divider rules

### Section panel anatomy (checkout and account)

```
+--------------------------------------------------+
| (1) Section title 17/24        [Edit]  [chevron] |  header 56
|     summary line 13/18 muted (collapsed state)   |
+--------------------------------------------------+  divider, full-bleed
| body padding 20 (16 < 560 container)             |
|   content blocks, gap 16                         |
|   [ inset well: summary / zone / COD strip ]     |
+--------------------------------------------------+  divider, full-bleed
| footer: [secondary]            [primary 48]      |  when actions exist
+--------------------------------------------------+
  radius 20, border 1px, shadow none in stack
```

- Header height 56px fixed: step disc 28px (number or check SVG;
  completed = primary fill + check, current = primary ring + number,
  upcoming = border-strong ring + number; word state in aria-label),
  title 17px/24 weight 600, trailing Edit/chevron 44px target.
  Account panels omit the step disc; title aligns to padding edge.
- Collapsed/completed summary line 13/18 muted under the title inside
  the same header block (header grows to 74px — a deliberate,
  host-driven state change, animated never; instant swap).
- Body padding 20px, 16px under 560px container; block gap 16px;
  form fields full width, two-column only >= 900px container.
- One inset well maximum per section (order summary, COD split strip,
  zone notice). Nested wells are banned.
- Footer action row only when the section owns its commit action;
  primary 48px, secondary ghost/text. The sticky place-order bar is
  a separate raised surface, not a panel footer.
- Error summary for the section renders as first body block
  (danger-soft inset, icon + list of field links), focus moves to it
  on submit failure.
- Account list panels: rows 56px (icon 20 + label 15/22 + value muted
  + chevron), inset dividers between rows, whole row is the target.

### Divider rules

| Rule | Value |
|---|---|
| Thickness / colour | 1px `--bz-border`, always. Never 2px, never border-strong (that is a control boundary, not a divider). |
| Full-bleed divider | Section header/body/footer boundaries; panel-to-panel inside one surface. Spans padding edge to padding edge of the **card**, i.e. touches card edges. |
| Inset divider | Between list rows inside a panel/drawer: starts at content inline-start (padding edge, or text edge when rows have leading media/icon: 12 + 88 + 12 = 112px offset in cart rows; 16 + 20 + 12 = 48px in account rows), ends at padding edge. |
| No divider | Between reserved metadata rows inside a product card (spacing separates); above the first row or below the last row of any list; between a label and its value. |
| Double dividers | Banned. A divider plus a border on the adjacent block is a defect. |
| Dashed divider | **Only** voucher perforation and add-new affordance (dashed border-strong, radius 16, plus icon + label, 56px min height). Dashed means "tear here" or "missing thing" — nothing else. |
| Divider on inset well | Use `--bz-border` at 70% opacity equivalent token value; if contrast of the well edge is already clear, omit the divider. |
| Dark mode | Same token; dividers do not get lighter to compensate — tier lightness does the work. |

---

## 9. Skeleton card geometry mapping

Skeleton appears after 300–400ms of pending load (acknowledgement is
immediate; spinner only where layout is unpredictable), times out to
an honest error/empty state, and is `aria-hidden` inside one
`aria-busy` container with the status region outside it. Geometry is
the product card's, box for box:

| Real card box | Skeleton block | Size |
|---|---|---|
| Media 1:1 flush | Single block, top radius 16, square bottom | width x width |
| Badge slots A–D | **Nothing** — badges are data; skeleton never fakes a sale chip or wishlist disc | — |
| Title 44 (2 lines) | Two bars, height 14, radius 4; widths 92% and 64% of body width; gap 8; block top-aligned in the 44px track | 14+8+14 = 36 inside 44 |
| Rating row 20 | One bar height 12, width 44%, vertically centred in track | 12 inside 20 |
| Price row 28 | One bar height 18, width 38%, centred | 18 inside 28 |
| Delivery/stock row 20 | One bar height 12, width 58%, centred | 12 inside 20 |
| CTA row 44 | One block height 44, full width, radius 12 | 44 = 44 |
| Body padding/gaps | Identical: 10/12 block, 12 inline, gaps 6/6/4/10 | body 204 total |

Compact skeleton (< 168px container) uses the compact tracks
(174px body) — the container query that sizes the real card sizes
its skeleton, so a rail never swaps compact skeleton for standard
card. List-row skeleton: 88x88 media block (72 under 360), title bars
in the 40px track, meta bar 12 in 18, bottom block 44. Review,
seller, order, and option skeletons follow the same rule against
their reserved rows in section 5; feed variants skeleton only the
reserved rows plus two body bars.

Motion and cost: one transform-swept sheen overlay per skeleton card
(`translateX` -100% -> 100%, 1.2s linear infinite), clipped by the
card; **no background-position animation, no per-bar shimmer**.
Paused offscreen (IntersectionObserver or `content-visibility`
containment) and on hidden document; at most one infinite animation
per viewport region — a grid of skeletons shares one sheen phase by
using identical animation start via a single host class. Static flat
blocks under `prefers-reduced-motion` and at low-end ladder L1 and
below (section 10). Skeleton surface is card tier with
`--bz-skeleton` blocks; the card border stays, so the grid reads as
cards loading, not as grey boxes floating on the page.

Swap rule: real content replaces skeleton in place, same grid cell,
no fade longer than 150ms opacity, no height change. If real data
arrives with fewer rows (e.g. no rating), the reserved row renders
its empty state — the skeleton mapping still holds.

---

## 10. Performance contract for cards in lists

- `content-visibility: auto` on every list-item component (product,
  review, seller, voucher, order, parcel, wishlist row, cart row)
  with `contain-intrinsic-size: auto <estimate>`:
  product card `auto 204px` block-size plus aspect-ratio media is not
  expressible as one number, so hosts set the estimate per breakpoint
  (e.g. 2-col 360px phone: card ~174 wide -> intrinsic height
  174 + 204 = 378px). The `auto` keyword lets the browser remember
  the true size after first render. Focus and find-in-page must be
  verified with containment on (CI check).
- No shadow, no `backdrop-filter`, no filter on scrolling cards.
  Hover is border-colour only. Media decode capped to slot x DPR;
  below-fold images lazy + async decoding; exactly one
  `fetchpriority=high` image per page.
- Degradation ladder removes cost, never content: L1 static skeleton,
  capped image candidates, no prefetch; L2 smallest adequate image,
  on-demand thumbs with size stated; card geometry, prices, stock
  truth, and CTAs identical at every level.
- Patch in place on state change (added-to-cart, wishlist toggle,
  price/stock update): update nodes, preserve focus and scroll,
  never full innerHTML re-render of a card in a list.
- Per-file gzip budgets apply (tiers 2.6/3.5/4.5KB); the card system
  adds no shared runtime — geometry is replicated CSS per component
  from this spec, tokens are the only shared input.

## 11. Acceptance checklist (for applier seats)

1. Every card: radius 16 (panel 20), 1px border, shadow none in any
   scrolling context; raised/overlay are the only shadow carriers.
2. Dark theme separation verified by tier lightness alone with
   shadows removed in a test build.
3. Product card height = width + 204 (standard) / width + 174
   (compact < 168px container), measured with 1-line title, no
   rating, no delivery line, and price-unavailable variants in one
   grid row — all four heights identical.
4. Media 1:1 `contain` on inset well in card, cart row, wishlist
   row, order thumbs, review photo strip, skeleton. No `cover`.
5. Badge slots capped at A/B/C/D; sponsored label never displaced;
   wishlist 44x44 in both densities.
6. Selected option card distinguishable in greyscale screenshot;
   focus-within ring visible on media, surface, and primary fills;
   forced-colors pass with border fallbacks.
7. Skeleton swap produces zero layout shift (CLS contribution 0) in
   grid, rail, and list-row contexts, standard and compact.
8. `content-visibility: auto` + intrinsic size on list items;
   keyboard focus and find-in-page still reach offscreen cards.
9. Zero emoji in rendered output and demo data (validator scan of
   light DOM + every shadow root); all icons key-based SVG.
10. Bangla labels and bn-BD numerals at 200% text zoom: reserved
    rows hold, title clamps at 2 lines, no clipped descenders,
    price row never wraps the amount.
