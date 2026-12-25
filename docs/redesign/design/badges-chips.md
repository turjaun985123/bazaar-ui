# BazaarUI — Badge and Chip System

Seat 10, Phase 2 design. Status: design spec only; no product code.
Sources: `docs/redesign/research-integration.md` — trust, badge grammar
(header / bottom nav), price presentation, stock honesty, review
credibility, sponsored labelling, voucher, filter and variant sections.

## 0. Laws this system enforces

1. **Zero emoji.** Every glyph is a custom inline SVG from the icon
   registry (stroke 1.8) or real text. No emoji, no dingbat substitutes,
   no flag glyphs, no brand logos in chips.
2. **One primary trust badge per entity per surface**, and every trust
   badge is a disclosure trigger (Section 4.5). No badge soup: caps in
   Section 7 are hard, validator-enforced.
3. **Badge grammar is shared** across header, bottom nav and compare
   tray, from one host source, never disagreeing: cart = total units,
   wishlist = distinct entries, notifications = unread. Absent means
   unknown, zero means confirmed empty, invalid never clamps to zero.
   Visual cap `99+`, accessible name always the exact count. Dot and
   count are semantically distinct kinds, never interchangeable.
4. **Sale colour under 5% of viewport.** Discount chips use the soft
   sale tint, never a solid sale fill; solid sale is reserved for the
   count badge. One sale-coloured element per product card.
5. **Discount percent is floored**, derived only from the lowest price
   in the prior 30 days, capped at 99, and **suppressed below 5% on
   cards**. Price itself is always text colour, weight at most 700.
6. **Stock is exact only.** A stock chip renders an exact count or a
   closed fulfilment state; vague scarcity copy is banned.
7. **Sponsored is always labelled**, with sponsor name, before the
   heading in reading order. Slot content can never slot the label away.
8. **No invented defaults.** Absent or invalid data renders nothing
   (or the specified unavailable state), never a demo badge.

## 1. Shape language — badge vs chip vs tag

Shape carries meaning before colour does:

| Family | Radius | Interactive? | Meaning |
|---|---|---|---|
| Count / dot badge | pill / circle | never (host control is) | a quantity or unread signal on an icon |
| Label chip (sponsored, stock, status, new, verified) | pill `999px` | no | a fact about the entity |
| Commerce tag (discount) | `8px` rectangle | no | a price claim; rectangular so it never reads as a filter |
| Selectable chip (filter option, category) | pill `999px` | yes | a choice |
| Removable chip (applied filter) | pill `999px` | yes, whole chip removes | an applied choice with an exit |
| Variant option | `12px` rounded rect | yes | a purchasable configuration, not a filter |
| Voucher chip | `10px`, dashed border | sometimes (collect / terms) | an entitlement instance (ticket) |
| Trust badge | pill `999px` + chevron | yes, disclosure | a claim with a guarantor behind it |

A pill with a chevron is always a disclosure. A pill with an X is
always removable. A rectangle is always money. Nothing else may borrow
these shapes.

## 2. Geometry scale

All sizes are `min-height` in rem so text scaling and Bangla line-height
grow the chip instead of clipping it. No fixed `height`, no truncation
of trust / sponsored / status / stock / discount labels, ever.

| Token | Value | Used by |
|---|---|---|
| `--bz-badge-h` | `1.25rem` (20px) | count badge, incl. 2px ring |
| `--bz-badge-dot` | `0.625rem` (10px) | dot badge, incl. 2px ring |
| `--bz-chip-h-s` | `1.5rem` (24px) | label chips, discount tag |
| `--bz-chip-h-m` | `2rem` (32px) | filter, category, voucher, COD/delivery |
| `--bz-chip-h-l` | `2.5rem` (40px) visual | variant option |
| `--bz-target` | `2.75rem` (44px) | every interactive chip's hit area |
| `--bz-chip-pad-s` | `0 0.5rem` | S chips |
| `--bz-chip-pad-m` | `0 0.75rem` | M chips |
| `--bz-chip-gap` | `0.375rem` (6px) | icon-to-label inside a chip |
| `--bz-chip-row-gap` | `0.5rem` (8px) | between chips in a row |
| icon in S chip | 14px | shield, check, truck, cash |
| icon in M/L chip | 16px | category, COD, variant check badge 16px |
| removable X glyph | 12px in a 20px circle | applied filter |
| border | 1px default, 1.5px selected | selectable chips |
| focus ring | 2px solid `--bz-focus`, offset 2px | all interactive chips |

Typography: label chips 12px / weight 600; interactive chips 13px /
weight 500, selected 700; count badge 11px / weight 700, tabular
numerals; discount tag 12px / weight 700, tabular. Line-height 1.35,
and `:lang(bn)` 1.6 with the reserved Bangla line box — a Bangla chip
is taller, never clipped. Weights stay within 400–700. Numerals in
badges and discount tags are Latin tabular; prose counts follow the
host numeral setting.

## 3. Colour tokens and contrast

River teal primary, warm rice-paper neutrals, marigold rationed to
stars (never a chip colour), sale brick-wine separate from danger,
COD calm primary-soft. Every text pair below is at least 4.5:1;
chip borders that identify a control are at least 3:1 against the
surface. Ratios computed from the hex values shown.

### Light

| Token | Value | Pair | Contrast |
|---|---|---|---|
| `--bz-sale` / `--bz-on-sale` | `#9E2A3C` / `#FFFFFF` | count badge text | 7.37:1 |
| `--bz-sale-soft` / `--bz-sale-soft-text` | `#F7E3E6` / `#7E1F30` | discount tag | 8.04:1 |
| `--bz-primary` / `--bz-on-primary` | `#0B6B5E` / `#FFFFFF` | selected category, trust solid | 6.40:1 |
| `--bz-primary-soft` / `--bz-primary-soft-text` | `#DDEEE9` / `#084C42` | trust, COD, selected filter, progress status | 8.23:1 |
| `--bz-surface` / `--bz-text` | `#FFFFFF` / `#24302A` | unselected filter/category | 13.71:1 |
| `--bz-chip-border` | `#8A948C` on `#FFFFFF` | control identification | 3.14:1 |
| `--bz-sponsored-bg` / `--bz-sponsored-text` | `#EFE9DA` / `#4A554E` | sponsored chip | 6.42:1 |
| `--bz-new-bg` / `--bz-new-text` | `#E8E2CF` / `#24302A` | new chip | 10.59:1 |
| `--bz-warning-soft` / `--bz-warning-text` | `#FBEECD` / `#7A4D00` | low stock | 6.30:1 |
| `--bz-danger-soft` / `--bz-danger-text` | `#F9E2DF` / `#8F1D16` | out of stock, exception status | 7.21:1 |
| `--bz-success-soft` / `--bz-success-text` | `#DFF0E3` / `#175C33` | in-stock (detail), delivered status | 6.77:1 |
| `--bz-neutral-soft` / `--bz-neutral-text` | `#ECE7D9` / `#3E4A43` | neutral status | 7.50:1 |
| `--bz-voucher-soft` / `--bz-voucher-text` | `#FBF0D3` / `#5C3D00` | voucher chip | 8.72:1 |
| `--bz-text-muted` | `#5A665F` on `#FFFFFF` | category count, secondary label | 6.00:1 |

### Dark

Elevation by lightness; soft tints are explicit hex (a `color-mix`
enhancement may replace them only with a hex fallback declared first).

| Token | Value | Pair | Contrast |
|---|---|---|---|
| `--bz-sale` / `--bz-on-sale` | `#E88A99` / `#2A0E14` | count badge text | 7.28:1 |
| `--bz-sale-soft` / `--bz-sale-soft-text` | `#3D1E26` / `#F2A9B6` | discount tag | 7.88:1 |
| `--bz-primary` / `--bz-on-primary` | `#4CC2B0` / `#06231E` | selected category, trust solid | 7.62:1 |
| `--bz-primary-soft` / `--bz-primary-soft-text` | `#173A34` / `#8FE0D2` | trust, COD, selected filter | 8.14:1 |
| `--bz-surface` / `--bz-text` | `#1B211E` / `#EEF2EE` | unselected filter/category | 14.48:1 |
| `--bz-chip-border` | `#7E8B81` on `#1B211E` | control identification | 4.60:1 |
| `--bz-sponsored-bg` / `--bz-sponsored-text` | `#2B332E` / `#C9CFC9` | sponsored chip | 8.20:1 |
| `--bz-new-bg` / `--bz-new-text` | `#33301F` / `#EDE6D2` | new chip | 10.64:1 |
| `--bz-warning-soft` / `--bz-warning-text` | `#3A2C12` / `#F2C879` | low stock | 8.60:1 |
| `--bz-danger-soft` / `--bz-danger-text` | `#3D1D1A` / `#F2A49C` | out of stock, exception | 7.61:1 |
| `--bz-success-soft` / `--bz-success-text` | `#173324` / `#93D8AC` | delivered status | 8.24:1 |
| `--bz-neutral-soft` / `--bz-neutral-text` | `#2B332E` / `#C9CFC9` | neutral status | 8.20:1 |
| `--bz-voucher-soft` / `--bz-voucher-text` | `#38300F` / `#F2D492` | voucher chip | 9.14:1 |

Theme precedence, per component: `theme` attribute > host `--bz-*`
tokens > OS `prefers-color-scheme`. A host token override that breaks
a pair above is a host defect; components never re-derive a text colour
from a background at runtime.

Sale-area budget check: a discount tag is at most about 72×24px
(1,728px^2). Four fully visible cards on a 390×844 viewport contribute
about 2.1% sale-coloured area; the soft tint is the only sale fill on
the card, so the 5% ceiling holds with headroom for one count badge.

## 4. Taxonomy

### 4.1 Count badge

- **Semantics:** an exact quantity owned by the host control — cart
  total units, notifications unread, compare-tray items. Never a
  price, never a rating, never a follower count.
- **Geometry:** min-height 20px, min-width 20px, padding `0 5px`,
  radius pill, 2px ring in `--bz-badge-ring` (the surface behind the
  icon, so the badge reads as punched out of the header/nav bar),
  11px/700 tabular, solid `--bz-sale` fill.
- **States (host contract):**

  | Host value | Renders | Accessible name carries |
  |---|---|---|
  | absent / `null` | nothing (unknown) | no count phrase |
  | `0` | nothing (confirmed empty) | "empty" / "no unread" phrase |
  | `1`–`99` | exact number | exact number, singular/plural template |
  | `100+` | `99+` | exact number, never "99 plus" |
  | invalid / negative / non-integer | nothing; never clamped to 0 | no count phrase |

- **Placement:** anchored to the icon wrapper, Section 6.1.
- **Motion:** pop once on increase only, Section 8.
- The badge element itself is `aria-hidden="true"`; the count lives in
  the host control's name via a visually-hidden span, never an
  `aria-label` override where a visible label exists.

### 4.2 Dot badge

- **Semantics:** "something new needs attention", with no quantity
  claim. Bottom nav: wishlist dot only, account dot only; home and
  categories are never badged; cart is count only. Header bell uses
  count when the host knows it, dot when it only knows unread exists —
  a host must not downgrade a known count to a dot to hide volume, nor
  upgrade a dot to an invented count.
- **Geometry:** 10px circle incl. 2px ring, solid `--bz-sale`.
  No number, no icon inside, never pulsing or blinking.
- **Accessible name:** a state phrase, not a count ("new activity",
  "unread notifications"), Section 9.
- Dot and count never co-render on the same control. If both arrive,
  count wins and the dot is suppressed (validator flags the fixture).

### 4.3 Discount chip (commerce tag)

- **Copy:** `23% off`. Floored percent:
  `floor((reference − now) / reference × 100)`, reference kind must be
  lowest-price-in-prior-30-days; MRP or unlabelled references generate
  no percent. Capped at 99. Integer poisha in, no float money.
- **Suppression:** below 5% on cards it does not render (the was-price
  may still show). On detail the saved amount leads and the tag is
  secondary; in cart/drawer/summary there is no tag, only amount rows.
  A price-drop claim needs previous price and date and never stacks
  with this tag.
- **Geometry:** S chip, radius 8px, padding `0 8px`, soft sale pair,
  no icon. It is the card's one sale-coloured element; the price text
  stays `--bz-text`.
- **Placement:** inline in the price row, after the current price,
  baseline-aligned — adjacent to the numbers it summarises, never a
  media overlay. Reading order: current price, was-price, tag.
- **Accessible name:** the tag is `aria-hidden`; the price row's name
  spells the whole claim (Section 9), so it is announced once.

### 4.4 Sponsored chip

- **Copy:** `Sponsored` plus sponsor name in the accessible name and,
  where space allows, visible: `Sponsored · {sponsor}`. Sponsor name
  is required host data; without it the placement does not render.
- **Geometry:** S chip, pill, neutral sponsored pair, no icon, weight
  600, letter-spacing 0.01em. Deliberately the quietest chip in the
  system — it must be findable, never attractive. Never sale, primary
  or marigold coloured; never mimics a marketplace hero.
- **Placement:** first element in the card body, before the title in
  both visual and reading order; on a rail, a per-card chip plus the
  toolbar notice. Never on media, never dismissible at card level,
  never removable by slot content. Suppressed entirely in cart and
  checkout surfaces.
- Counts toward the card cap and evicts the new chip (Section 7).

### 4.5 Verified / trust badge

Two distinct sub-kinds; they never merge into one badge.

**Trust badge (entity claim).** Seller, brand or marketplace claim.
Renders only from a complete claim: guarantor + scope + limit +
remedy + policy href. Missing any part, it does not render. Banned
unqualified vocabulary (validator-enforced): "trusted seller",
"100% safe", "genuine guaranteed", "secure payments", "easy returns",
"trusted by millions", "fast delivery", "fair prices", nationwide-COD
slogans. Visible copy is composed from the claim parts, e.g.
`Buyer protection by {guarantor}` — no free-text headline bypass.

- **Geometry:** visual height 28px pill inside a 44px target
  (Section 6.3 construction), shield-check SVG 16px, label 13px/600,
  chevron-down 14px at inline-end, primary-soft pair; solid primary
  only for the single primary badge in a detail buy box.
- **Behaviour:** a real `<button>` disclosure trigger
  (`aria-expanded`, `aria-controls`) opening the assurance sheet/panel
  that states guarantor, scope, limit and remedy in full. It is never
  a link to a generic policy page as its only disclosure, never a
  tooltip-only claim.
- **Cap:** one primary trust badge per entity per surface. Further
  claims live in the assurance list (footer strip max three claims),
  not as more badges. Warranty is a terms variant, never merged in.

**Verified-delivery chip (review / Q&A credibility).** Verification
tiers replace boolean "verified": delivered (delivered scan or COD
collected) renders `Verified delivery`; ordered renders no chip and is
excluded from the product rating; none is labelled when mixed.
Incentivised/affiliated reviews are labelled and excluded from the
average. Q&A answerer role (seller, brand, marketplace,
verified-buyer, community, asker) is text with verification scope,
not a badge.

- **Geometry:** S chip, pill, check SVG 14px, primary-soft pair,
  non-interactive. One per review card; it never appears on a product
  card, seller card or header.

### 4.6 Stock chip

Exact only, derived from host available-to-promise for one
seller + variant + fulfilment node; components never decrement or pool.

| State | Chip copy | Pair | Where |
|---|---|---|---|
| in stock, count above threshold | no chip (silent) | — | card; detail may show plain text |
| low stock, exact count <= threshold (default 5, category policy 1–10) | `Only {n} left` | warning-soft | card, detail, cart line |
| out of stock | `Out of stock` | danger-soft | everywhere; CTA disabled with reason |
| preorder / backorder / made-to-order | `{state} · ships {date}` + money-timing line | neutral-soft | detail, cart line |
| discontinued | `Discontinued` | neutral-soft | detail, wishlist |
| unknown / expired freshness | no chip; detail shows `Stock not confirmed` text | — | unknown is the default, never silent in-stock |

Freshness ceilings: 60 minutes for low counts, 24 hours in-stock;
stale is qualified with checked-at, expired downgrades to unknown and
the chip disappears. Banned copy: "hurry", "selling fast", "almost
gone", "limited stock" without the exact count. Geometry: S chip,
pill, no icon except out-of-stock may carry a 14px slash-circle SVG.
Placement: under the price row on cards (never media overlay, never
beside the discount tag), in the buy box on detail. Cart stock changes
render was/now; the chip alone never carries that news.

### 4.7 Status chip (order / parcel)

Closed vocabulary, host-supplied with `status-at` and source; unknown
status renders `Status unavailable` (neutral, dashed border), never
defaults to placed; malformed data renders an error state, never
invented stages.

| Status | Tone pair | Icon 14px |
|---|---|---|
| placed, confirmed, packed | neutral-soft | box |
| handed to courier, out for delivery | primary-soft (progress) | truck |
| delivered | success-soft | check |
| delivery failed, cancelled, returned | danger-soft | alert / return arrow |
| refund pending | warning-soft | refund arrow |
| status unavailable | neutral-soft, dashed border | none |

Geometry: S chip, pill, icon + label, non-interactive; the parcel card
around it carries the actions. One status chip per parcel; the order
header shows one aggregate chip, exception-first (a failed parcel
outranks three delivered ones). Money state (paid / due / refund
pending) is a separate text line, never a second status chip. A COD
due amount is a hero number on the parcel card, not a chip.

### 4.8 Filter chip

Two modes, one geometry family (M chip, pill):

- **Facet option** (inside filter panel/sheet): selectable,
  `aria-pressed` for multi-select groups, `role="radio"` +
  `aria-checked` for single-select groups. Optional exact facet count
  as muted tabular text after the label (`Aarong · 128`); count null
  omits, zero disables with reason except a selected zero stays
  deselectable. Counts are exact, never compacted.
- **Applied chip** (above results, `bz-filter-chips`): removable.
  Copy is `Group: value` (`Brand: Aarong`, `Price: under ৳1,000`).
  The whole chip is one remove button (Section 6.3); there is no
  separate label target and no nested interactive elements. Removal
  pushes one history entry and returns focus to the next chip or the
  filter trigger, never to body.
- Selected state: Section 6.4. Applied chips render applied state
  only — draft sheet edits never leak into the row.

### 4.9 Category chip

Navigation, not filtering: a link (or button where the host routes in
place) in the category rail / menu. `All` first, key-based categories,
optional `cat-` namespace icon 16px, optional exact count in muted
text. M chip pill; selected = solid primary pair + weight 700 +
`aria-current="true"` (it is a destination, so no check icon and no
`aria-pressed`). Unselected = surface + chip border. One selected at a
time; re-tapping the current category emits nothing. Tile variant of
the rail is owned by the category-rail spec; this chip is the compact
form and shares its tokens.

### 4.10 Variant chip (interface only)

Owned by `bz-variant-picker` / `bz-variant-selector`; this spec fixes
the interface so variant options never drift into filter-chip clothing.

- Geometry: radius 12px, min-height 40px visual inside a 44px target,
  min-width 44px (size options min-width 48px), padding `10px 14px`,
  label 13px, measurement or price-delta sublabel 11px muted. Colour
  options: 20px swatch circle + visible name (fancy name plus plain
  family), two-tone diagonal, pattern SVG plus word; hex-only swatches
  banned. Capacity/pack show full price and unit price.
- Selected: 1.5px primary border, primary-soft bg, weight 700, and a
  16px check badge (solid primary circle, white check SVG) anchored
  top-inline-end at −6px/−6px over the option corner. Exactly one
  selected per axis; `role="radio"` in a `radiogroup`, roving tabindex,
  one tab stop per axis.
- Price delta only exact against a named base (`+৳200 vs 500 ml`).
- Not-made stays selectable and clears invalidated later axes with an
  announcement; out-of-stock is `aria-disabled`, arrow-focusable, with
  the reason in its name and a recovery path — never colour-only,
  never strikethrough-only. No default selection except URL/deep-link,
  exactly one purchasable variant, or explicit host default.

### 4.11 Voucher chip

The compact form of a voucher (entitlement instance); the full form is
`bz-voucher-card`. Vocabulary: voucher is the user-facing noun; coupon
code / promo code name the typed string only; gift cards, store credit
and loyalty points are tender, never voucher chips; cashback is
post-purchase credit, never subtracted today and never a chip on a card.

- Copy leads with realised saving, formula second:
  `৳100 off · min ৳1,000`. A percent never appears pre-cart without cap
  and minimum in the same line: `10% off up to ৳150 · min ৳1,000`.
  Funder is named (`by {funder}`) where the surface allows; seller
  vouchers scope saving and minimum to that seller's parcel.
- Geometry: M chip, radius 10px, dashed 1px border in voucher text
  colour, voucher-soft pair, ticket SVG 16px. Dashed = entitlement,
  used nowhere else.
- States are text, not just colour: collectable (`Collect`), collected
  (`Collected`), applied (`Applied · −৳100`), ineligible (reason +
  exact gap), expired/used (neutral pair, stays visible in wallet,
  never silently deleted). Collecting does not apply; collect-by and
  use-by are distinct absolute deadlines in Asia/Dhaka, no ticking
  countdown on the chip. Terms disclosure is a 44px button because
  terms are part of the claim. Never a voucher-adjusted card price for
  an uncollected voucher.

### 4.12 COD / delivery chip

- `Cash on delivery` — calm primary-soft pair, cash SVG 16px, M chip
  pill. Scope is honest: if COD needs a delivery-charge advance
  outside Dhaka, the chip copy or its adjacent line says so
  (`Cash on delivery · ৳60 advance outside Dhaka`); the chip never
  implies unconditional COD.
- `Free delivery` renders only with its reason adjacent
  (`Free delivery over ৳999`, `Free delivery · seller offer`); absent
  fee is pending, never free or zero. A known fee is text by the price
  (`Delivery ৳60`), zone-known line on card, adjacent to price on
  detail — a fee is not a chip. Truck SVG 16px for delivery, cash SVG
  for COD; the two never share an icon.
- Cap: one of {COD, free-delivery} chip per card (COD wins; free
  delivery becomes the delivery text line). Detail may show both in
  the assurance row, where neither counts as the trust badge.

### 4.13 New chip

- **Defined window:** first listed within the last **14 days**.
  Host supplies `listed-at` and `server-now` (absolute, offset-bearing);
  age = server-now − listed-at; renders only when `0 <= age <= 14 days`.
  Either timestamp absent, age negative, or window passed: no chip.
  The component never reads the client clock to invent freshness.
- The window is anchored to first listing only. Edits, restocks, price
  changes, re-listing the same product, and paid bumps never reset it;
  a paid bump is sponsored and labelled as such.
- Copy: `New`. Geometry: S chip, pill, new pair, no icon, weight 600.
  Placement: media overlay top-inline-start — the only chip allowed
  there besides nothing (Section 6.2). Accessible name carries the
  listing date (Section 9). Loses to sponsored and discount under the
  card cap; never co-renders with a price-drop claim.

## 5. Data contracts (summary)

| Kind | Required host data | Absent/invalid behaviour |
|---|---|---|
| count badge | integer count or absent | absent = unknown, hide; invalid hide, never 0 |
| dot badge | boolean unread/activity | false/absent hide |
| discount tag | now + lowest-30d reference, integer poisha | no percent; was-price only if labelled |
| sponsored | sponsor name | placement does not render |
| trust badge | guarantor, scope, limit, remedy, policy href | does not render |
| verified delivery | tier = delivered | ordered/none: no chip (none labelled when mixed) |
| stock chip | exact count or closed state + checked-at | unknown: no chip |
| status chip | closed status + status-at + source | `Status unavailable` |
| filter chip | group label, value label, selected state | chip omitted |
| category chip | key, label, href or route id | chip omitted |
| variant option | id, label, availability, reason when disabled | error/unavailable, never partial matrix |
| voucher chip | benefit, cap, minimum, funder, scope, state, deadlines | does not render; percent without cap+min banned |
| COD chip | COD availability + advance scope | does not render |
| new chip | listed-at + server-now | does not render |

## 6. Placement, anchoring, interaction construction

### 6.1 Icon-wrapper anchoring (count and dot badges)

The badge anchors to a wrapper around the icon, never to the button —
button width changes with labels, the icon does not move.

```html
<button class="action">
  <span class="bz-icon-wrap">            <!-- position:relative; 24x24 -->
    <svg aria-hidden="true">…</svg>      <!-- 24px icon -->
    <span class="bz-badge" aria-hidden="true">3</span>
  </span>
  <span>Cart</span>
  <span class="bz-visually-hidden">, 3 items</span>
</button>
```

- `.bz-icon-wrap`: `position:relative; display:inline-flex; width:24px;
  height:24px; flex:none`, centred in a target of at least 44px
  (header action min-width 56px; bottom-nav item 52px target).
- Count badge: `position:absolute; inset-block-start:-6px;
  inset-inline-end:-8px`. A two-digit badge grows toward inline-start
  from that anchor, so it never pushes past the target's inline-end
  edge into the neighbour; `99+` is the widest it ever gets (about
  34px), which the 56px header action and 52px nav item both absorb.
- Dot badge: `inset-block-start:-2px; inset-inline-end:-2px`, so its
  centre sits on the icon's top-inline-end corner.
- Logical properties only: RTL mirrors automatically; no `[dir=rtl]`
  overrides for anchoring. `pointer-events:none` on both badges; the
  host control owns the whole target. `z-index:1` above the icon,
  below any overlay; badges never appear above a sheet or dialog.
- Ring colour `--bz-badge-ring` defaults to the bar surface token; a
  badge on media or a coloured bar sets the ring to that background.
- Compare tray uses the same wrapper and anchor on its tray icon.

### 6.2 Card and detail placement map

Product card, top to bottom, reading order = visual order:

1. Media (1:1): new chip overlay top-inline-start, inset 8px; wishlist
   toggle top-inline-end (44px target, its own control, never badged).
   Nothing else overlays media — no discount, stock, trust or
   sponsored overlay, ever.
2. Sponsored chip (if any), first in body.
3. Title, then seller line (seller name text; trust badge only on
   seller card / detail, not per product card).
4. Price row: current price, was-price, discount tag.
5. Stock chip or delivery/COD line (one row; stock outranks COD chip,
   which demotes to text).
6. Rating row; verified-delivery chip never appears here.

Detail buy box: price row with discount tag, stock chip, one primary
trust badge (disclosure), assurance list beneath it, COD/delivery
chips in the assurance row, voucher chip above the buy bar only when
collectable/applied for this item. Sticky buy bar carries no chips.

### 6.3 The 44px target construction

Visual chip height and hit area are separate layers. The interactive
element is at least 44px tall; the painted chip is centred inside it.

```html
<button class="bz-chip-hit" type="button">
  <span class="bz-chip bz-chip--applied">
    Brand: Aarong
    <span class="bz-chip-x" aria-hidden="true"><svg>…</svg></span>
  </span>
</button>
```

- `.bz-chip-hit`: `min-height:44px; padding:6px 0; background:none;
  border:0; display:inline-flex; align-items:center`. The 32px visual
  chip + 6px + 6px = 44px. Adjacent hit areas are separated by the 8px
  row gap, so targets never overlap; horizontal padding stays 0 so the
  visual edge is the target edge inline-wise, and chip inline padding
  (12px) plus label keeps the target wider than 44px for any real
  label — a chip whose label would make it narrower gets
  `min-width:44px` on the hit element.
- Removable chip: the whole button removes. The X is decorative
  (`aria-hidden`), a 12px glyph in a 20px circle at inline-end, 6px
  after the label. There is no second, smaller close target and no
  nested button. Same construction for trust badge (28px visual,
  8px block padding) and variant option (40px visual, 2px block
  padding, min-width 44px).
- Non-interactive chips have no hit layer and no hover state; making a
  label chip look tappable is a defect.
- Focus ring draws around the visual chip (outline on the inner span
  via `:focus-visible` on the button), offset 2px, never clipped by
  the row (Section 6.5 scroll padding).

### 6.4 Selected chip state

Never colour-only. Selected = primary-soft bg + 1.5px primary border +
weight 700 + check SVG 14px at inline-start (filter options) — four
signals, any one removable by forced-colours mode without losing the
state. Category selected is the exception: solid primary + weight 700
+ `aria-current`, no check, because it is a destination. Variant
selected uses its corner check badge (Section 4.10). Unselected =
surface bg + 1px chip border + weight 500. Hover (fine pointers only)
darkens the border one step; active press is an instant paint change,
no scale. Disabled facet option: muted text, dashed border, reason in
name, not focusable (it is not an option); disabled variant stays
focusable with reason (Section 4.10) — the difference is deliberate:
variants must explain themselves, facets must not trap tab order.
`aria-pressed` / `aria-checked` / `aria-current` always matches the
painted state; patching selection patches in place and preserves focus.

### 6.5 Chip row overflow

Applied-filter rows, category rails and voucher rows scroll; they
never wrap to a second line on mobile and never shrink chips.

- Container: `display:flex; flex-wrap:nowrap; gap:8px;
  overflow-x:auto; scroll-snap-type:x proximity;
  scroll-padding-inline:28px; padding-inline:16px` (page gutter),
  `scrollbar-width:none` with the native scrollbar hidden only where
  edge fades signal scrollability.
- Chips: `flex:none; scroll-snap-align:start`. The clear-all text
  button sits after the last applied chip inside the scroll row (one
  of exactly three clear-all surfaces: sheet footer, chips-row end,
  empty state), 44px target, never sticky inside the row.
- **Edge fades:** 24px mask fade at each edge that has hidden content,
  none at an edge that is fully scrolled. Implementation: sentinel
  elements at both ends watched by `IntersectionObserver`, toggling
  `data-fade-start` / `data-fade-end` on the row; CSS applies
  `mask-image:linear-gradient(to right, transparent, black 24px,
  black calc(100% - 24px), transparent)` with the stops removed per
  attribute. Under `[dir="rtl"]` the gradient direction flips via a
  mirrored rule keyed on the same data attributes (start/end are
  logical, the mask is physical). Fades are decoration: they never
  fade a focused chip, because `scroll-padding-inline:28px` keeps the
  focused chip and its ring inside the unfaded zone, and keyboard
  focus scrolls the row natively (each removable chip is a tab stop;
  category rail uses roving tabindex with arrow keys).
- No auto-scroll, no marquee, no scroll-jacking, no "scroll for more"
  text. Reduced motion: instant scroll, no snap animation beyond the
  native cut. At desktop widths the applied row may wrap instead of
  scroll when the container exceeds 900px — wrapping is a container
  query decision, never a viewport sniff in JS.

## 7. Stacking bans and per-surface caps

| Surface | Cap | Priority when over cap |
|---|---|---|
| Product card | 3 chips total, max 1 overlay, max 1 sale-coloured | sponsored > discount > stock > COD/free-delivery > new (new evicted first) |
| Product detail buy box | 1 trust badge + 1 discount + 1 stock + 2 assurance-row chips (COD, delivery) + 1 voucher | trust never evicted; voucher evicted before stock |
| Seller card | 1 trust badge, no other chips | — |
| Review card | 1 verified-delivery chip (+ incentivised label as text) | — |
| Cart line item | 2 chips (stock, status/exception) | exception > stock; no discount/voucher/new chips in cart |
| Order header / parcel card | 1 status chip each | exception status wins the aggregate |
| Header action / bottom-nav item | 1 badge (count xor dot) | count wins over dot |
| Footer assurance strip | 3 claims as list items, 0 badges | host order; payment chips are a separate row |
| Filter panel | no cap inside panel; applied row scrolls | — |
| Promo / campaign slot | 1 sponsored chip; countdown only inside its banner | sponsored label never evicted |

Hard bans, validator-enforced:

- Two trust badges for one entity on one surface; a trust badge beside
  a verified-delivery chip implying the same claim twice.
- Discount tag + price-drop badge together; discount tag + solid sale
  fill anywhere else on the card; sale colour on sponsored, trust,
  COD, stock-in or status-progress chips.
- Stock chip + vague scarcity text; new chip + sponsored chip +
  discount tag exceeding the card cap by shrinking chips.
- Count badge and dot badge on one control; any badge on home or
  categories; wishlist count badge in bottom nav (dot only there;
  header wishlist may carry the distinct-entries count).
- Chips inside chips; interactive elements nested in a chip; a chip
  whose whole label is a brand logo or emoji.
- Free-text badge attribute on any component (the deleted payment
  free-text badge stays deleted): every chip is a closed kind.

## 8. Pop-once motion interface

One motion, shared by header, bottom nav and compare tray.

- Trigger: count increases versus the previously rendered value, the
  document is visible, and the increase was not the initial render.
  Decrease, same value, dot appearance, and first paint never pop.
- Animation: `transform: scale(1) -> scale(1.18) -> scale(1)`, 240ms,
  ease-out, transform only. Within the UI scale guardrail (0.95–1.2);
  no bounce, overshoot, pulse loop or colour flash.
- Interface: the component patches the badge text in place, then adds
  `.is-pop` for one animation cycle and removes it on `animationend`.
  Rapid increases coalesce: a second increase during the pop updates
  the number but does not restart the animation. The host never sets
  animation classes directly; it sets the count.
- Reduced motion (`prefers-reduced-motion` or host `motion="reduce"`):
  no pop at all; the count patches in place. End state identical.
- Announcement is separate from motion: the nav/header badge owns no
  live region. The surface that caused the increase announces once via
  its polite region ("Added to cart. Cart, 3 items.") — if that surface
  announces, the badge is visual-only.

## 9. Accessible naming templates

Whole templates, host-supplied per locale; components never concatenate
fragments. `{n}` is the exact count, lakh-grouped where the locale
requires, never compacted. The visible badge/chip is `aria-hidden`
whenever its fact is already in the host control's name, so nothing is
announced twice.

| Kind | Template (EN) |
|---|---|
| cart count | `Cart, {n} item` / `Cart, {n} items`; zero: `Cart, empty`; unknown: `Cart` |
| notifications count | `Notifications, {n} unread`; zero: `Notifications, no unread` |
| notifications dot | `Notifications, unread notifications` |
| wishlist dot | `Wishlist, new activity`; plain: `Wishlist` |
| account dot | `Account, action needed` (host states the action in the panel) |
| compare count | `Compare, {n} item(s)` as cart |
| discount (in price row name) | `{now} taka, was {reference} taka, {pct} percent off` |
| sponsored | `Sponsored by {sponsor}` before the product name |
| trust badge button | `{claim} by {guarantor}. Details` with `aria-expanded` |
| verified delivery | `Verified delivery` (chip text is the name; not hidden) |
| stock low | `Only {n} left` (chip text is the name) |
| stock out | `Out of stock` |
| status | `Parcel {id}: {status}, updated {absolute time}` on the card heading; chip text alone inside it |
| applied filter remove | `Remove filter: {group}: {value}` |
| facet option | `{value}, {n} results` + pressed/checked state from ARIA |
| category | `{label}` + `aria-current` when selected; count appended: `{label}, {n} products` |
| variant option | `{label}` / `{label}, out of stock, {reason}` / `{label}, {delta} taka more than {base}` |
| voucher chip | `Voucher: {saving} off, minimum spend {min} taka, by {funder}, {state}` |
| COD chip | `Cash on delivery` / with scope: `Cash on delivery, {advance} taka advance outside Dhaka` |
| free delivery | `Free delivery, {reason}` |
| new chip | `New, listed {date}` |

Bangla templates are supplied whole by the host copy table with the
same placeholders; numerals follow the host numeral setting except
badge/discount digits, which stay Latin tabular. Singular/plural is a
template choice, never string surgery in the component.

## 10. Replicated CSS pattern

Single-file law: no shared stylesheet. This canonical block is copied
into every component that renders a badge or chip, byte-identical
except the kinds that component uses may be trimmed. A validator hash
checks the shared core (badge, chip base, states, motion, forced
colours) against drift, the same way icon path data is checked.

```css
/* bz badges/chips — canonical replicated block, do not fork */
.bz-icon-wrap{position:relative;display:inline-flex;width:24px;height:24px;flex:none}
.bz-badge{position:absolute;inset-block-start:-6px;inset-inline-end:-8px;
  box-sizing:border-box;min-width:20px;min-height:20px;padding:0 5px;
  display:inline-flex;align-items:center;justify-content:center;
  border:2px solid var(--bz-badge-ring,var(--bz-surface,#fff));
  border-radius:999px;background:var(--bz-sale,#9e2a3c);
  color:var(--bz-on-sale,#fff);font-size:11px;font-weight:700;line-height:1;
  font-variant-numeric:tabular-nums;pointer-events:none;z-index:1}
.bz-badge--dot{inset-block-start:-2px;inset-inline-end:-2px;
  min-width:10px;min-height:10px;padding:0}
.bz-badge.is-pop{animation:bz-badge-pop 240ms ease-out}
@keyframes bz-badge-pop{40%{transform:scale(1.18)}}
.bz-chip{box-sizing:border-box;display:inline-flex;align-items:center;gap:6px;
  min-height:1.5rem;padding:0 .5rem;border:1px solid transparent;
  border-radius:999px;font-size:12px;font-weight:600;line-height:1.35;
  white-space:nowrap}
:lang(bn) .bz-chip{line-height:1.6}
.bz-chip svg{width:14px;height:14px;flex:none}
.bz-chip--discount{border-radius:8px;padding:0 8px;font-weight:700;
  font-variant-numeric:tabular-nums;
  background:var(--bz-sale-soft,#f7e3e6);color:var(--bz-sale-soft-text,#7e1f30)}
.bz-chip--sponsored{background:var(--bz-sponsored-bg,#efe9da);
  color:var(--bz-sponsored-text,#4a554e)}
.bz-chip--new{background:var(--bz-new-bg,#e8e2cf);color:var(--bz-new-text,#24302a)}
.bz-chip--trust,.bz-chip--verified,.bz-chip--cod{
  background:var(--bz-primary-soft,#ddeee9);
  color:var(--bz-primary-soft-text,#084c42)}
.bz-chip--stock-low{background:var(--bz-warning-soft,#fbeecd);
  color:var(--bz-warning-text,#7a4d00)}
.bz-chip--stock-out,.bz-chip--status-exception{
  background:var(--bz-danger-soft,#f9e2df);color:var(--bz-danger-text,#8f1d16)}
.bz-chip--status-done{background:var(--bz-success-soft,#dff0e3);
  color:var(--bz-success-text,#175c33)}
.bz-chip--status{background:var(--bz-neutral-soft,#ece7d9);
  color:var(--bz-neutral-text,#3e4a43)}
.bz-chip--status-unavailable{border-style:dashed;
  border-color:var(--bz-chip-border,#8a948c)}
/* interactive chips: 44px hit layer around the visual chip */
.bz-chip-hit{min-height:44px;min-width:44px;padding:6px 0;border:0;
  background:none;display:inline-flex;align-items:center;cursor:pointer;
  font:inherit;color:inherit}
.bz-chip-hit .bz-chip{min-height:2rem;padding:0 .75rem;font-size:13px;
  font-weight:500;background:var(--bz-surface,#fff);color:var(--bz-text,#24302a);
  border-color:var(--bz-chip-border,#8a948c)}
.bz-chip-hit .bz-chip svg{width:16px;height:16px}
.bz-chip-hit[aria-pressed="true"] .bz-chip,
.bz-chip-hit[aria-checked="true"] .bz-chip{
  background:var(--bz-primary-soft,#ddeee9);
  color:var(--bz-primary-soft-text,#084c42);
  border:1.5px solid var(--bz-primary,#0b6b5e);font-weight:700}
.bz-chip--category[aria-current="true"]{
  background:var(--bz-primary,#0b6b5e);color:var(--bz-on-primary,#fff);
  border-color:transparent;font-weight:700}
.bz-chip--voucher{border-radius:10px;border:1px dashed currentColor;
  background:var(--bz-voucher-soft,#fbf0d3);color:var(--bz-voucher-text,#5c3d00)}
.bz-chip-x{display:inline-flex;align-items:center;justify-content:center;
  width:20px;height:20px;border-radius:999px;
  background:color-mix(in srgb,currentColor 12%,transparent)}
.bz-chip-x svg{width:12px;height:12px}
.bz-chip-hit:focus-visible .bz-chip{outline:2px solid var(--bz-focus,#0b6b5e);
  outline-offset:2px}
/* chip row with edge fades */
.bz-chip-row{display:flex;flex-wrap:nowrap;gap:8px;overflow-x:auto;
  padding-inline:16px;scroll-padding-inline:28px;
  scroll-snap-type:x proximity;scrollbar-width:none}
.bz-chip-row>*{flex:none;scroll-snap-align:start}
.bz-chip-row[data-fade-start][data-fade-end]{
  mask-image:linear-gradient(to right,transparent,#000 24px,
    #000 calc(100% - 24px),transparent)}
.bz-chip-row[data-fade-end]:not([data-fade-start]){
  mask-image:linear-gradient(to right,#000 calc(100% - 24px),transparent)}
.bz-chip-row[data-fade-start]:not([data-fade-end]){
  mask-image:linear-gradient(to right,transparent,#000 24px)}
[dir="rtl"] .bz-chip-row[data-fade-end]:not([data-fade-start]){
  mask-image:linear-gradient(to left,#000 calc(100% - 24px),transparent)}
[dir="rtl"] .bz-chip-row[data-fade-start]:not([data-fade-end]){
  mask-image:linear-gradient(to left,transparent,#000 24px)}
@media (prefers-reduced-motion:reduce){
  .bz-badge.is-pop{animation:none}
  .bz-chip-row{scroll-behavior:auto}}
:host([motion="reduce"]) .bz-badge.is-pop{animation:none}
@media (forced-colors:active){
  .bz-badge,.bz-chip{border:1px solid ButtonText;forced-color-adjust:none;
    background:Canvas;color:CanvasText}
  .bz-chip-hit[aria-pressed="true"] .bz-chip,
  .bz-chip--category[aria-current="true"]{
    background:Highlight;color:HighlightText}}
```

Dark values arrive through the `--bz-*` tokens (Section 3); the block
itself contains only light fallbacks, so a standalone component with no
host tokens still renders legibly, and `theme="dark"` on the host swaps
the token set per the precedence rule.

## 11. Validator and acceptance checklist for the applier

1. Grep: no emoji codepoints, no free-text `badge` attribute, no
   banned trust/scarcity vocabulary in fixtures or defaults.
2. Fixtures: count badge absent / 0 / 1 / 99 / 100 / invalid; dot vs
   count conflict; discount 4.9% suppressed on card, 5.0% floored
   shown, MRP-only reference shows no tag; sponsored without sponsor
   name renders nothing; trust claim missing each part in turn renders
   nothing; stock stale past ceiling drops the chip; new chip at day
   14 shown, day 15 hidden, relist does not reset.
3. Geometry: badge anchor measured against the icon wrapper in LTR and
   RTL; removable/trust/variant targets at least 44px; chip row fades
   only on the scrollable edge(s), focused chip never under a fade.
4. Contrast: token pairs as tabled in both themes; forced-colours
   screenshot keeps selected state and badge legible.
5. Motion: pop once on increase, none on decrease/initial/reduced;
   rapid increases coalesce; announcement exactly once, from the
   causing surface.
6. Caps: card fixture with sponsored + discount + stock + COD + new
   renders exactly three chips in priority order; sale-coloured area
   measured under 5% of a 390×844 viewport with four cards visible.
7. Names: screen-reader pass over Section 9 templates, exact count
   behind `99+`, no double announcement of discount or badge.
