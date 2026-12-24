# BazaarUI redesign — component spec: `bz-cart-line-item`

Designer seat 49 of 100, Phase 2. Design specification only; no product
code is authorised by this file. Phase 3 appliers implement it as one
self-contained file, `components/cart-line-item.js`, zero dependencies,
no build step, custom inline SVG only where an icon key is named, zero
emoji anywhere including copy templates and showcase data.

Binding inputs, in precedence order:

1. `docs/redesign/design-integration.md` — coordinator rulings
   (canonical colour token names and values win; token drift is
   reconciled by seat 85 / audit seat 97; cart icon flips in RTL).
2. `docs/redesign/research-integration.md` — Phase 1 law: cart-line
   directive (seller/delivery/stock metadata rows, save-for-later,
   editable quantity, limit hints, out-of-stock / low-stock /
   price-changed states, undo instead of confirm), price presentation
   (integer poisha, reference-kind gating, cart amount rows only,
   increase blocks until acknowledged), stock honesty (five axes,
   exact count, freshness ceilings, cart is not reservation, was/now,
   unavailable lines excluded from payable subtotal with the split
   stated), per-parcel delivery honesty (never pool sellers), toast
   law (undo fixed 10s), API and event grammar, Bangla/RTL readiness.
3. Sibling specs: `component-quantity-stepper.md` (bounds, zero/remove,
   pending contract, cart size geometry), `component-price-tag.md`
   (money model, `cart-line` context, changed state),
   `component-stock-status.md` (cart context statement, was/now,
   unavailable lines, recovery order), `cards-surfaces.md` section 7
   (list-row variant geometry, divider rules), `badges-chips.md`
   sections 4.6 and 7 (stock chip, cart-line chip cap: 2, no discount
   chips in cart).

Where this spec names a colour it names a token only. No hex value in
this file is normative; appliers take values from the canonical colour
tables through the per-component alias block (section 13).

---

## 0. Laws this spec implements (non-negotiable)

1. **Honesty law is structural.** Every price, count, date, seller,
   delivery claim, and reason renders only from host data that states
   it. The legacy defaults are deleted: no default quantity 1, no
   default name "Product", no default price 0, no default currency
   symbol attribute, no silent in-stock, no invented delivery date.
   Absent data renders the specified absent state (section 9); it
   never renders a plausible substitute.
2. **One line, one scope.** A line is exactly one product, one
   resolved variant, one seller, one fulfilment node. Price, stock,
   quantity bounds, and delivery exception on the line belong to that
   scope and no other. The component never pools, averages, or
   substitutes across sellers, variants, or parcels.
3. **Unavailable lines stay visible.** Out-of-stock, discontinued,
   delisted, variant-missing, and price-unavailable lines remain in
   place, readable, with their statement and recovery actions. They
   are never silently removed, never greyed into illegibility, and
   never kept in the payable subtotal. Exclusion is stated on the
   line and split in the host summary (section 7).
4. **Was/now, never silent change.** A price or stock change since
   add-to-cart renders as an explicit was/now pair from host records.
   A price increase blocks checkout until the buyer acknowledges it
   on the line; a decrease renders with equal prominence and needs no
   acknowledgement. Price-changed and stock-changed together render
   as two facts, never one vague "updated" notice.
5. **Undo instead of confirm.** Remove and save-for-later execute on
   host confirmation and are answered with a 10s undo affordance,
   never a confirmation dialog, never confirmshaming copy.
6. **Controlled, pending is never confirmed.** Quantity, removal,
   save, and acknowledgement are host-owned. The line emits intent
   events; the host commits, marks pending, or vetoes. Pending money
   is never presented as settled money (section 6.3).
7. **Patch in place.** Price, stock, quantity, and state patches
   update nodes in place and preserve focus, caret, and scroll. No
   full re-render on state change; focus is never lost to `body` by
   the component's own doing. This component is named in the Phase 1
   no-full-rerender list.
8. **Colour is never the only signal.** Every exception pairs colour
   with an icon silhouette, border style, or words. Removing hue
   (forced colors, greyscale) loses no state.
9. **Integer poisha, integer counts.** All money attributes and event
   payloads are integer poisha. Quantities are whole units on the
   stepper's integer grid. The component formats money; it never
   derives a payable total from parts the host has not stated
   (section 5.3).

## 1. Component boundary and the per-seller parcel grouping contract

### 1.1 What the line owns, what the host owns

| Piece | Owner | Notes |
|---|---|---|
| Product, variant, seller, node identity; all prices, counts, dates | Host | Host data is the only source of line facts |
| Rendering title, variant, seller, delivery exception, price was/now, stock statement, quantity control, line total, actions | Component | Sections 2-8 |
| Parcel grouping, parcel header, parcel delivery fee/ETA/COD, parcel subtotal, free-delivery progress | Host composition | Section 1.2; the line never renders a parcel fee |
| Payable subtotal, unavailable split statement, checkout gating | Host | Line supports it with `payable` derivation (section 7.3) |
| Quantity confirmation, stock re-check, cart mutation, persistence | Host | Pending contract, section 6 |
| Removal / save execution, undo toast, focus after removal | Host | Component emits intent only (section 8) |
| Recovery destinations (other variants, other sellers, similar) | Host | Slotted recovery actions (section 7.4) |
| Acknowledgement recording | Host | Line renders the gate and emits the intent (section 5.4) |

The component never fetches, caches, stores, decrements, or pools
stock; never reads the client clock for a claim (freshness and
deadlines are host timestamps); never remembers a previous price or
count across renders (was/now values are host-supplied records from
add time); and never computes delivery fees, discounts, or subtotals.

### 1.2 Parcel grouping boundary (host composition, binding contract)

A parcel is one seller + one fulfilment node + one delivery method.
The host groups lines into parcel sections; this component is one
line inside exactly one parcel. The boundary is contractual so that
per-seller honesty cannot leak:

- The host renders one parcel section per parcel, containing a
  parcel header (seller name with `store` icon, parcel delivery fee
  or pending-fee words, ETA range, COD terms for that parcel,
  parcel subtotal) followed by that parcel's lines. Parcel header
  design belongs to the cart-drawer / cart-page pattern seat; this
  spec fixes only what the line may and may not repeat.
- The line carries `parcel-id` and `seller-id` (unlocalised, echoed
  in every event, never rendered). Two lines with the same product
  and variant from different sellers are two lines in two parcels;
  the host never merges them and the component never deduplicates.
- When the host groups lines under a parcel header it sets
  `grouped` on each line: the seller row is then suppressed on the
  line (the header states the seller once) and the line's stock
  scope label may omit the seller name. Ungrouped (single-seller
  cart, drawer without headers) the line renders its own seller row.
  A grouped line whose seller differs from its parcel header is a
  host data error; the validator flags it, the line still renders
  its own facts.
- Delivery facts split by scope: the parcel fee, ETA, and COD terms
  live in the parcel header only. The line renders a delivery row
  only for a line-specific exception the parcel statement cannot
  cover: this item ships separately, this item is pickup-only, this
  item cannot ship to the chosen zone, this item's dispatch date
  differs (preorder/made-to-order). A line delivery row that merely
  repeats the parcel fee is a defect (double-counting risk).
- Free-delivery thresholds, seller vouchers, and minimum-order rules
  are parcel-scoped host facts. The line never renders a threshold
  bar, a voucher chip, or a "add more from this seller" prompt;
  badges-chips section 7 bans discount/voucher chips in cart.
- Exception counts aggregate upward by host composition: a parcel
  header may state "1 item needs attention" and the cart summary
  states the payable/unavailable split. The line itself never
  renders a count of other lines.
- Inside a parcel panel or drawer, lines drop their own border and
  radius and separate by inset dividers (cards-surfaces section 8):
  divider starts at the text edge (padding 12 + media 88 + gap 12 =
  112px offset at standard geometry; 12 + 72 + 12 = 96px under the
  360px container), ends at the padding edge, 1px `--bz-border`,
  never above the first line or below the last, never doubled with
  a parcel-header divider. Standalone (wishlist-style page, saved
  list) the line keeps full card chrome. The host selects this with
  `surface="panel" | "card"`; composition changes chrome, never
  content, order, or actions.

### 1.3 Internal composition: replicated patterns, not nested elements

The line embeds three sibling patterns — quantity stepper (cart
size), price presentation (`cart-line` context), stock statement
(cart context) — as replicated pattern blocks inside this one file,
per the library's single-file zero-dependency rule. It does not
instantiate `bz-quantity-stepper`, `bz-price-tag`, or
`bz-stock-status` as child elements, so the line works standalone
when only this file is loaded. Replication is governed by the
hash-drift check: the replicated blocks carry the sibling spec
section numbers in comments and the validator fails on drift from
the canonical pattern. Behaviour, geometry, copy templates, and
event names are identical to the siblings; where this spec and a
sibling disagree on the shared pattern, the sibling wins and this
spec records the conflict (section 16).

## 2. Anatomy

Container queries own layout; viewport width never does. The line
host element is the container. Two geometries: standard (container
360px and above) and narrow (below 360px, drawer on a small phone).
Below a 280px container the line must not be used; hosts widen the
drawer or link to the cart page. Targets and type never shrink to
fit a container the design did not earn.

### 2.1 Standard geometry (container 360px and above)

```text
+----------------------------------------------------------------+
| +--------+  TITLE 2 lines reserved 40           [remove 44]    |
| |  88x88 |  variant / seller meta 18                            |
| |  1:1   |  unit price row 20  (was/now when changed)          |
| | contain|  EXCEPTION block (only when an exception exists)    |
| +--------+  [stepper 136x44] [Save for later]   line total     |
+----------------------------------------------------------------+
  padding 12 (16 at container 560px and above); media gap 12;
  min-height 112 (88 + 2x12); content rows 40 / 18 / 20 / auto / 44
```

- Chrome: background `--bz-surface`, 1px `--bz-border`, radius
  `--bz-radius-lg` (16px), shadow none, `overflow: clip`. In
  `surface="panel"` composition: no border, no radius, inset
  divider per section 1.2, background inherits the panel tier
  (`--bz-surface` in a page panel, `--bz-surface-overlay` in a
  drawer). Elevation is 0 in every state; a line never lifts on
  hover, selection, or exception.
- Media: 88 by 88px inset well, radius `--bz-radius-md` (12px),
  `--bz-surface-inset`, 1:1 `object-fit: contain`. Precedence chain
  identical to the product card: slotted media (`media` slot),
  photo (`image` URL, allowlisted), `prod-` art key with visible
  illustration disclosure chip, `prod-no-photo`. The disclosure
  chip is min-block 24px, pill, padding-inline 8px, 12px weight
  600, fill `--bz-surface`, text `--bz-text`, 1px
  `--bz-border-strong`, inset 8px from the media box bottom
  inline-end. Media is decorative beside the adjacent title
  (`alt=""`); the disclosure chip is real text. A failed photo
  falls back to `prod-no-photo` in the same box; a broken-image
  glyph never renders. Unavailable lines render media at 55%
  opacity (cards-surfaces ruling) with all text at full contrast;
  the opacity is a redundant cue only (section 7.2).
- Remove control: 44 by 44px hit area at the top inline-end of the
  content column, `trash` icon 20px in `--bz-text-muted`, no visible
  disc at rest, hover fill `--bz-danger-tint` with
  `--bz-danger-text` icon (the one quiet danger cue; ordinary cart
  removal is not a destructive-dialog action and never takes a
  filled danger button). Its accessible name is the remove template
  naming the product (section 12.3).
- Title: 14px / 20px weight 600, `--bz-text`, two lines reserved
  (40px), grapheme-safe clamp, full name in the link name and
  `title` attribute. At container 560px and above: 15px / 22px, two
  lines reserved (44px). The title is a real link where `href`
  passes the allowlist (section 11.5), else plain text. It is never
  a stretched link: the row has several actions and a stretched
  layer would swallow their hit areas. Heading level is
  host-chosen (`heading-level` 2, 3, or 4; mechanical default 3)
  and independent of type size.
- Meta row (18px, reserved): variant label, separator, seller
  (suppressed when `grouped`), each 13px / 18px `--bz-text-muted`,
  seller preceded by `store` icon 16px with 6px gap. Single-line
  ellipsis per segment; full text in the accessible name. No
  variant renders no variant segment (a cart line always has a
  resolved variant; absent variant data is the variant-missing
  exception, section 7, not a blank). Absent seller in ungrouped
  mode renders the seller-unavailable template in words, never a
  blank that implies a seller.
- Unit price row (20px, reserved): section 5. Unit price at 14px /
  20px weight 600 `--bz-text` with the per-unit qualifier; reference
  or was/now figures per section 5.2. Reserved in every state,
  including price-unavailable, where it carries the unavailable
  words in the same track.
- Exception block (auto height, absent when no exception): stock
  statement, price-change acknowledgement, delivery exception, and
  recovery actions, in that reading order (section 7). Absent
  exception means no block and no reserved height: a healthy line
  is compact, and an exception appearing is a host data patch that
  grows the line in place without moving focus.
- Action row (44px): quantity stepper (cart size, 136px min inline
  size) at inline-start, save-for-later text button, line total at
  inline-end. Gaps 12px. Save-for-later is a link-button (buttons
  spec): 44px min block size, `bookmark` icon 18px plus visible
  label 14px weight 600, `--bz-primary-text`, padding-inline 8px;
  it is never icon-only, because "save" without words is ambiguous
  against wishlist. Where the container cannot fit stepper + save
  label + total on one row (below 420px container, or Bangla label
  growth), the row wraps: stepper and total on the first line,
  save-for-later on the second line at inline-start, row height
  44 + 4 + 44 = 92px. The total never wraps mid-amount and never
  shrinks; the save label never truncates.
- Line total block: label 11px / 14px weight 600 uppercase Latin
  (Bangla resets case and tracking), `--bz-text-muted`, above the
  amount; amount 16px / 20px weight 700 `--bz-text`, tabular
  numerals, `text-align: end`. The label is the host template
  ("Line total"); where the line is excluded from payable the label
  becomes the excluded template (section 7.3) in the same box.

### 2.2 Narrow geometry (container below 360px)

```text
+--------------------------------------------------+
| +------+  TITLE 2 lines reserved 40   [remove 44]|
| | 72x72|  variant / seller meta 18               |
| +------+  unit price row 20                      |
|           EXCEPTION block (when present)         |
| [stepper 136x44]              line total         |
| [Save for later]                                 |
+--------------------------------------------------+
  padding 12; media gap 12; min-height 96 (72 + 2x12)
```

Deltas from standard: media 72 by 72px; title stays 14px / 20px;
action row always wraps as specified above; exception block spans
the content column width (media column does not indent it). Nothing
else changes: same rows, same order, same 44px targets, same copy.
At 320px CSS width with a seven-figure total, the amount stays on
one line at full size and the stepper keeps 136px; the save button
is already on its own line, so no element competes with the amount.

### 2.3 Reading order and reserved tracks

Reading order is visual order: title, meta, unit price, exception
block, stepper, save-for-later, line total, remove is reachable in
DOM order after the title link (its visual position) — DOM order is
title, remove, meta, unit price, exception, stepper, save, total,
and no CSS reorders it. Reserved tracks: title 40px, meta 18px,
unit price 20px hold in every state so patches never shift the
action row; the exception block is the only track that grows, and
only when a fact appears or clears.


## 3. Identity, title, and variant

- `entity-id` is the cart line identity (host key for product +
  variant + seller + node), echoed first and unlocalised in every
  event. `product-id`, `variant-id`, `seller-id`, `parcel-id` ride
  along for host correlation. Identity attributes are never
  rendered and never localised.
- The title is host copy rendered as text, never parsed, never
  title-cased by the component. Truncation is grapheme-safe at two
  lines; the full title is the link's accessible name and the
  `title` attribute. A missing or empty title renders the
  title-unavailable template ("Item name unavailable") in the title
  track — never the legacy "Product", never a SKU dressed as a
  name. If the host supplies `sku`, it renders only in the meta row
  as a labelled code (mono, section 14), never as the title.
- The variant label is host copy for the resolved variant ("Size L ·
  Black"). Colour variants carry the swatch-plus-name rule from the
  variant picker where the host supplies `variant-swatch` (20px
  circle, two-tone diagonal where two colours are stated, always
  beside the visible name; a swatch alone never identifies the
  variant). The line never offers variant re-selection inline;
  changing variant is a recovery action (section 7.4) or a trip to
  the product page via the title link.
- Sponsored, new, discount, and voucher chips never render on a cart
  line (badges-chips section 7 cap: 2 chips maximum — stock and
  exception — and this spec renders both as statements, not chips;
  section 16, conflict C2). A line that was sponsored when added
  carries no sponsored residue in cart.

## 4. Seller and delivery metadata rows

- Seller row content (ungrouped): `store` icon 16px, seller name,
  and, only where the host states it, the fulfilment node ("ships
  from Dhaka") as a second segment. Verification is not re-claimed
  on the line: no trust badge, no rating, no response-time claim.
  The parcel header or seller card owns seller persuasion; the line
  states scope.
- Delivery exception row (inside the exception block, after stock):
  `truck` icon 16px, 13px / 18px `--bz-text`, one of the closed
  host-stated kinds: `ships-separately`, `pickup-only`,
  `zone-unavailable`, `dispatch-date` (with absolute date), each
  with its host template. `zone-unavailable` is an unavailable-class
  exception (section 7): the line stays visible, excluded from
  payable, with recovery (change address is host composition;
  save-for-later and remove remain on the line). No delivery row
  renders from absent data; absent means "parcel terms apply",
  stated once in the parcel header, not repeated per line.
- COD is a parcel fact and never renders per line unless this line
  is COD-ineligible while its parcel is eligible; then the
  exception row states it (`cod-unavailable` kind) with the money
  consequence in words. The line never implies unconditional COD.

## 5. Price: unit, was/now, reference, line total

Money model is the price-tag spec's, replicated: integer poisha,
lakh grouping, whole taka without decimals and exactly two decimals
where poisha is non-zero, never compacted, tabular numerals, taka
glyph in its own aria-hidden span at 0.82em with no literal space
before the figures, whole amount bidi-isolated, accessible name
spells "taka". Cart context is amount rows only: no percent chip,
no save line, no EMI, no unit-pricing inversion on the line (a
variable-weight line states its estimate range in the unit row per
price-tag section 7.2 and its line total as an estimate, labelled).

### 5.1 Unit price row

- Available: "{amount} each" — amount 14px / 20px weight 600
  `--bz-text`, qualifier 13px `--bz-text-muted`. Where quantity is
  1 the qualifier still renders; the unit/total distinction must
  survive a quantity patch without copy appearing from nowhere.
- Free line (seller gift): requires `free-reason`; renders "Free ·
  {reason}" per price-tag section 8.5, line total "Free" with the
  same reason adjacent. Free without a reason degrades to
  price-unavailable. A free line's quantity is host-locked
  (stepper readonly, section 6.4) unless the host states otherwise.
- Pending (re-pricing in flight): "Price updating" in the unit
  track, reserved height preserved, no figure, no shimmer. The
  previous figure is never shown as current while pending.
- Unavailable: "Price unavailable" in the unit track; line total
  track carries the same words, never zero, never a dash. The line
  is excluded from payable (section 7.3) and checkout gating is
  host composition.

### 5.2 Reference price and was/now (two different facts)

The line distinguishes a reference claim from a change since add;
conflating them is the classic cart dishonesty and is banned.

- **Reference** (`reference-poisha` + mandatory `reference-kind`):
  renders struck and muted after the unit price with its kind label
  ("MRP {amount}", "Lowest in 30 days {amount}"). No percent, no
  save amount, no sale colour anywhere on the line — cart is amount
  rows only, and the reference is context, not a claim being made
  at checkout. An unlabelled reference does not render. A reference
  at or below the unit price does not render.
- **Changed since add** (`previous-unit-poisha` +
  `price-changed-at`, host records from add time): renders the
  was/now pair in the unit row, "Was {was} · Now {now} each", was
  struck muted, now at full unit styling, direction derived never
  host-asserted, increase and decrease at equal prominence, no
  danger colour for an increase, no sale colour for a decrease.
  Equal was/now degrades to plain available. Changed suppresses the
  reference rendering (the was/now pair is the claim; two struck
  figures on one line is a defect). The checked-at time renders in
  the exception block qualification row ("Price checked {absolute
  time}") where the host supplies it.
- Both facts may exist in host data; changed wins the unit row and
  the reference is dropped, never stacked.

### 5.3 Line total

- The host supplies `line-total-poisha`. The component formats it;
  it never multiplies unit by quantity to invent a total, because
  line-level discounts, gift pricing, and variable-weight estimates
  are host facts. The validator checks the fixture arithmetic:
  total equals unit times quantity minus any host-stated
  `line-discount-poisha`, and a mismatch is a showcase defect, not
  a rendering choice. Where `line-discount-poisha` is stated, the
  total block gains a qualifier line under the label ("Includes
  {amount} seller discount"), never a struck pre-discount total
  beside it.
- Quantity pending: the total keeps showing committed money with a
  pending indicator (16px spinner arc in the total block, label
  gains the updating qualifier), or shows pending money labelled
  updating — host's choice, stated once per surface, never pending
  money as settled and never stale money with no signal (stepper
  section 7.4 host contract, inherited).
- Excluded lines: total renders muted with the excluded label
  (section 7.3); the figure stays readable. Unavailable is not
  deleted and its money is not hidden.

### 5.4 Price-increase acknowledgement gate

- An increase since add (`previous-unit-poisha` below current)
  puts the line in `needs-acknowledgement` until the host sets
  `acknowledged`. The exception block renders the acknowledgement
  row: `warning-triangle` icon 16px, statement template ("Price
  increased from {was} to {now} each since you added it"), and an
  acknowledge button (secondary, 44px, label template "Keep at new
  price") plus the always-present save-for-later and remove
  actions. There is no dismiss-without-deciding control.
- Activating acknowledge emits `bz-cart-acknowledge` (cancelable);
  the host records it and sets `acknowledged`, which clears the
  row and the was/now pair collapses to the plain unit price with
  the checked-at qualification retained for the session where the
  host supplies it. If the host vetoes or does nothing, the gate
  remains exactly as rendered.
- Checkout blocking is host composition, but the contract is
  binding: while any line is `needs-acknowledgement`, the host
  checkout action is disabled with the reason stated at the action
  ("Review price changes to continue") and focus management moves
  to the first gated line on activation attempt. The line exposes
  the derived state as a read-only property for that gating
  (section 11.4).
- A decrease never gates. A second increase after acknowledgement
  re-gates with the new was/now pair (was is the last acknowledged
  price, host-supplied).

## 6. Quantity integration

The stepper pattern is the quantity-stepper spec at `size="cart"`,
replicated (section 1.3): frame min-block-size 44px, buttons 44 by
44px, icons `minus` / `plus` 18px, input min-inline-size 48px,
frame min-inline-size 136px, value 16px / 600 tabular, number-as-
text entry with `inputmode="numeric"`, limit buttons focusable with
`aria-disabled` and reasons, hint row below the frame. This section
fixes only the line-level integration; bounds arithmetic, entry
parsing, press-and-hold, and announcements follow the stepper spec
verbatim.

### 6.1 Bounds and binding reasons on the line

- Host supplies `quantity`, `quantity-min`, and where a cap is
  known `quantity-max` with `quantity-max-reason` (closed
  vocabulary: `stock` / `per-order` / `per-customer` / `seller` /
  `promotion`) and `quantity-min-reason` (`minimum-order` / `pack`
  / `seller`), plus `quantity-step` for pack grids. No default
  quantity, no default maximum 99, no silent stock cap: absent
  `quantity-max` means no known cap and plus never limit-blocks on
  an invented bound.
- The stock count and the quantity cap are the same host fact where
  stock binds: when `stock-count` is stated and is the binding cap,
  the host sets `quantity-max` to the available-to-promise count
  with reason `stock`, and the stepper limit hint and the stock
  statement agree by construction. The component never derives the
  cap from the count itself (count kind, allocation, and node scope
  are host judgements) and never decrements the count.
- Limit hints render below the stepper frame in the action-row
  column, 13px / 18px, icon 14px where the stepper spec requires
  one, and push the save button down where the row has wrapped;
  hints never overlay the total.

### 6.2 Zero, removal, and the two remove affordances

- The line sets `zero-action="remove"` where `quantity-min` is 1:
  at quantity 1 the stepper minus becomes the `trash` remove
  button (stepper section 6.2), and typing 0 is the same remove
  request. Where `quantity-min` is above 1, minus at min is a limit
  button with the minimum reason and removal is the line's explicit
  remove control only.
- The explicit remove control (top inline-end) is always present,
  including at quantity 1. Both affordances emit the one line event
  `bz-cart-remove` with `source` distinguishing `stepper` /
  `entry` / `button` (section 11.6); the stepper's internal
  `bz-quantity-remove` is intercepted and re-emitted as the line
  event, never dual-emitted. Rationale and conflict record:
  section 16, C3.
- Press-and-hold repeat stops at 1; removal always takes a distinct
  tap. Removal is never reached by holding, swiping, or keyboard
  repeat.

### 6.3 Pending, rejection, coalescing

- Every quantity request carries the stepper's monotonic `seq`.
  Host commits synchronously, marks pending synchronously
  (`quantity-pending`, `quantity-pending-value`,
  `quantity-pending-seq`), or vetoes by doing nothing, in which
  case paint reverts at end of dispatch. `confirm="async"` on the
  line reserves the spinner slot in the stepper input segment so
  first pending never shifts the action row; purely local carts
  omit it and pay no width.
- While pending: stepper shows the pending value muted with the
  spinner, `aria-busy="true"` on the line, further stepping
  coalesces onto the pending value, bounds apply to the pending
  value, and remove / save-for-later are locked (`aria-disabled`,
  reason "Updating quantity") — a destructive or moving step never
  rides on an unconfirmed quantity. The line total follows section
  5.3.
- On reject: value reverts in one cut, the exception block gains
  the rejection row (`warning-triangle`, host reason, mandatory;
  absent reason renders the generic template and is a showcase
  defect), assertive announcement once, focus stays on the control
  last used. The row persists until the next successful request or
  host clear; it never auto-dismisses.
- The component sets no timeout. A host that never resolves leaves
  a visibly pending line, which is the truth.

### 6.4 Readonly and locked quantity

- `quantity-readonly` (checkout review, gift line, host-locked
  bundle component): stepper renders as value display ("Qty {n}",
  14px / 20px weight 600) in the same 44px action-row track, no
  buttons, no input. Remove and save remain unless the host also
  sets `actions="none"` (order-review composition), in which case
  the action row carries quantity display and total only.
- Unavailable lines (section 7): stepper is replaced by the same
  readonly quantity display. Editing quantity on a line that cannot
  be bought invites a false fix; the recovery actions are the path.
  Insufficient lines keep the stepper live with max at the
  available count, because reducing is the fix.

## 7. Stock exception states and unavailable lines

Stock derivation, freshness ceilings (60 minutes low counts, 24
hours in-stock), banned scarcity copy, and statement templates are
the stock-status spec's cart context, replicated. The line renders
the statement in the exception block: icon 16px, statement 15px /
600, qualification and was/now rows 13px / 400 muted, row gaps 4px,
recovery slot margin-top 12px. Exception-first: plain satisfiable
in-stock renders no statement unless the host sets
`show-stock-confirmation`. The chip form never renders in cart
(section 16, C2).

### 7.1 Exception taxonomy (orthogonal axes, one block)

Price state, stock state, and delivery state are orthogonal; the
exception block stacks the facts that exist, in fixed order: price
acknowledgement, stock statement with was/now, delivery exception,
rejection row, recovery actions. At most one statement per axis;
axes never merge into a vague notice.

| Axis | States that render | Line consequence |
|---|---|---|
| Price | changed-increase (gated), changed-decrease, pending, unavailable | Section 5; unavailable excludes from payable |
| Stock | low-stock (exact), insufficient (quantity above count), out-of-stock, discontinued, preorder / backorder / made-to-order (ships date + money timing + slip rights), unknown / stale / expired, held (host reservation with absolute expiry) | Below |
| Delivery | ships-separately, pickup-only, dispatch-date, zone-unavailable, cod-unavailable | Section 4; zone-unavailable excludes |
| Identity | variant-missing, delisted, seller-changed | Below |

- **Low-stock**: "Only {n} left" exact count, warning family,
  quantity still editable up to the count. Never "hurry", "selling
  fast", "almost gone", or a progress bar.
- **Insufficient**: "Only {n} left — your cart has {m}" with was/now
  where the host supplies the previous count ("Was {p} when you
  added it · checked {time}"). Recovery leads with reduce-to-
  available (section 7.4). The line is gated: checkout blocks
  until quantity is reduced or the line is saved/removed; the host
  summary states it. The payable total never silently reprices to
  the available count.
- **Out-of-stock / discontinued**: statement with scope, stepper
  readonly, excluded from payable, recovery per section 7.4.
  Discontinued adds the no-restock wording; notify-me is not
  offered for discontinued.
- **Orderable modes**: mode word, absolute ships date, money-timing
  line, slip-cancellation rights line — all host-stated; a missing
  part renders its not-stated sentence, never dropped silently.
  Payable inclusion is host policy stated in the parcel header;
  the line never implies the money timing.
- **Unknown / stale / expired**: unknown renders "Stock not
  confirmed" muted with `info-circle`; stale qualifies with
  checked-at; expired downgrades to unknown. Unknown never renders
  as in-stock and never blocks by itself; checkout revalidation is
  host composition.
- **Held**: only where the host holds stock with a server expiry:
  "Reserved for you until {absolute date-time}" with hold scope.
  Absent a host hold, no reservation wording anywhere on the line;
  cart is not reservation.
- **Variant-missing / delisted / seller-changed**: identity
  exceptions. The line keeps its last-known title, variant, and
  price readable with the statement ("This size is no longer
  available", "This item is no longer listed", "Seller changed
  since you added it — now sold by {seller}"), excluded from
  payable except seller-changed where the host states the new
  scope and the buyer acknowledges like a price increase.
  Tombstone lines are never silently deleted.

### 7.2 Unavailable presentation

- Text stays `--bz-text` / `--bz-text-muted` at full contrast;
  media at 55% opacity is the only dimming. No strikethrough on the
  title, no greyscale filter on the whole line, no reduced target
  sizes. Remove and save-for-later remain fully operable.
- The exception block carries a 3px inline-start border in the
  state's text token (`--bz-danger-text` out-of-stock,
  `--bz-warning-text` insufficient/low, `--bz-border-strong`
  discontinued/unknown) with 12px padding-inline-start, so the
  exception survives greyscale and forced colors as shape plus
  words. Healthy lines have no such border; the border appearing
  is itself a redundant signal.
- Unavailable lines keep their position in the parcel. The host
  never re-sorts them to the bottom silently; a host "unavailable"
  sub-grouping is a labelled composition the buyer can see, not a
  silent move.

### 7.3 Payable derivation and the split statement

Read-only derived property `payable` (section 11.4) is false where:
price unavailable, out-of-stock, discontinued, delisted,
variant-missing, zone-unavailable, or host sets `payable="false"`
with a stated reason. Insufficient and needs-acknowledgement lines
are payable-amount-known but checkout-gated; `payable` stays true
and `checkoutBlocked` carries the gate, so the summary can state
both facts. On an excluded line the total label becomes "Not
included in total" and the amount renders muted; the host summary
states the split ("{p} items payable, {u} unavailable") and the
parcel header repeats it where a parcel is partly excluded. A
parcel whose every line is unavailable states so at parcel level
by host copy; line statements still render individually.

### 7.4 Recovery actions

Recovery order is binding (stock spec section 9.4): other variants,
other sellers, notify-me, similar items — preceded on insufficient
lines by reduce-to-available, which is the only recovery the line
renders itself. The rest are host-slotted (`recovery` slot) buttons
or links at 44px, in the recovery row, wrapping with 8px gaps.
Reduce-to-available is a secondary button ("Reduce to {n}") emitting
`bz-quantity-change` with `source: "recovery"` and the available
count as the requested value, through the same pending contract.
Notify-me and waitlist are different promises with different copy
(stock spec section 9.1); the line never renders either without the
host stating which promise it is keeping. Save-for-later and remove
are always available and are not recovery actions; they live in
their fixed positions so muscle memory survives exceptions.


## 8. Remove, save-for-later, and undo

### 8.1 Intent, pending, execution

- Remove and save-for-later emit cancelable intents
  (`bz-cart-remove`, `bz-cart-save`). The component does not hide,
  collapse, or disable itself optimistically. The host executes,
  marks the line pending (`pending-action="remove" | "save"`,
  `aria-busy="true"`, the activated control shows the spinner arc
  and its label gains the updating qualifier, other actions locked
  with reason), or vetoes by doing nothing, in which case the line
  remains exactly as rendered.
- On host-confirmed removal or save, the host removes the line from
  the list and answers with the undo toast: fixed 10s window
  (toast law), verb-plus-object label ("Removed {title}", "Saved
  {title} for later"), one action ("Undo"), timer paused while
  hovered, focused, touch-held, document hidden, or a modal covers
  the stack. Undo restores the line at its original parcel position
  with quantity, price records, and acknowledgement state intact —
  the host restorable-window contract; a restore that loses the
  was/now record or re-gates an acknowledged increase is a defect.
- Save-for-later moves the line to the host's saved list only after
  confirmed save (wishlist move law mirrored); the saved entry
  records price-at-save in poisha from the line's current unit
  price. Saving is not wishlist consent and not notification
  consent; the copy never implies either. Where the host has no
  saved list, it omits `save-for-later` capability
  (`actions` without `save`) and the button does not render — a
  save button that discards is banned.
- Failure (host rejects remove/save): the line stays, pending
  clears, the exception block gains the failure row with the host
  reason (mandatory; generic template plus showcase defect where
  absent), assertive announcement once. No toast-only failure.

### 8.2 Focus management (host contract, binding)

- After removal/save, focus moves to the next line's title link (or
  previous line's where the removed line was last), or to the
  parcel heading where the parcel emptied, or to the cart heading
  where the cart emptied — never to `body`, never to the toast.
- Undo returns focus to the restored line's remove control (the
  control that started the action) where removal began there, else
  to the restored stepper input.
- The undo toast never steals focus on appearance. Its action is
  reachable by the host's documented shortcut and by tab order
  after the cart list.

### 8.3 What never happens

No confirmation dialog for remove or save at any quantity or price.
No swipe-to-delete as the only path (a host swipe gesture may exist
only as an accelerator beside the visible controls, with the same
undo). No "are you sure" copy, no loss-framing ("You will lose this
deal"), no countdown on the undo window rendered as pressure; the
10s window is stated in the accessible name, not ticked visually.

## 9. Absent, invalid, and changed-under-the-buyer data

Degradation principle (price-tag section 8.7, inherited): drop the
unsubstantiated claim first, keep the stated fact, never throw,
never render partial money, never log host data.

| Absent / invalid | Rendering |
|---|---|
| `entity-id` absent | Line renders; events carry `entityId: null`; validator defect |
| Title absent/empty | Title-unavailable template in title track |
| Variant absent | Variant-missing exception (section 7.1), not a blank meta segment |
| Seller absent, ungrouped | Seller-unavailable template in meta row |
| Unit price absent/invalid | Price-unavailable (section 5.1), excluded from payable |
| Reference without kind, or at/below unit | Reference suppressed, unit price unaffected |
| Previous price equal to current | Plain available, no was/now, no gate |
| Previous price without changed-at | Was/now renders; qualification row omitted; validator flag |
| Quantity absent/invalid | Stepper unavailable state (stepper section 9.1): dashed frame, "Quantity unavailable", remove/save live, excluded from payable |
| Quantity outside bounds | Stated as outside bounds with binding reason (stepper section 9.3); never silently clamped |
| Stock mode absent/invalid | Unknown statement; never silent in-stock |
| Count invalid / count-mode conflict | Count suppressed, mode word only, `dataQuality` set |
| Checked-at absent for a perishable claim | Freshness unprovable, downgrades to unknown |
| Delivery exception kind invalid | Row suppressed; validator defect; parcel terms stand |
| Image URL fails allowlist or load | `prod-no-photo` in same box |
| `href` fails allowlist | Title renders as plain text, no link |
| Line total absent while unit price present | Total track renders "Total unavailable"; never derived by multiplication |
| Free state without reason | Price-unavailable |
| Acknowledged flag without a price increase | Ignored; no row, no state |

Data-quality codes (stable API, validator-facing, never buyer copy):
`title-missing`, `variant-missing`, `seller-missing`,
`price-invalid`, `reference-unlabelled`, `quantity-invalid`,
`quantity-outside-bounds`, `stock-count-invalid`,
`stock-freshness-unprovable`, `delivery-kind-invalid`,
`total-missing`, `total-mismatch`, `grouped-seller-mismatch`.
Exposed via the read-only `dataQuality` property (array, possibly
empty); renaming a code is a breaking change.

## 10. States (complete cross)

Line state is the cross of availability (available / gated /
unavailable), confirmation (committed / quantity-pending /
action-pending / rejected), and interaction (rest / hover / active /
focus-within / disabled). Rendering rules:

- **Rest**: chrome per section 2. No shadow, no border change.
- **Hover** (fine pointer only): remove and save controls take their
  hover fills; title link underlines. The line surface, border, and
  media do not change; a list row is not a card to lift.
- **Active/pressed**: control fills deepen one step via token pair;
  no scale transform on the line or its controls.
- **Focus-within**: no line-level ring; each control carries its own
  double ring (section 12.4). The exception border never doubles as
  a focus indicator.
- **Quantity-pending / action-pending**: sections 6.3 and 8.1.
  `aria-busy="true"` on the line host; pending controls locked with
  reasons; committed facts remain readable.
- **Rejected**: rejection/failure row in exception block until next
  success or host clear (sections 6.3, 8.1).
- **Unavailable**: section 7.2. Controls that remain live (remove,
  save, recovery, title link) keep full contrast and 44px targets.
- **Disabled** (`disabled` boolean, host operation in flight over
  the whole cart): all controls native-disabled, text muted but
  legible, exception statements remain readable — facts are not
  disabled, only actions are. Disabled is never used to represent
  unavailability; that is the exception system.
- **Loading** (`loading` boolean, first load only): skeleton line
  with box-for-box geometry (media block, title bars at 40px track,
  meta bar, action-row bar), `aria-hidden="true"`, host container
  carries `aria-busy`. Loading never replaces a rendered line during
  revalidation; the last statement stays visible and the region is
  marked busy. Skeleton timeout-to-error is host law.
- **Readonly review** (`actions="none"`): section 6.4. Exception
  statements still render; a review line that hides an exception is
  a defect.

## 11. API (Phase 1 grammar)

### 11.1 Grammar compliance

Closed attribute types only (string, boolean presence-only, enum,
int, count, money integer poisha, url allowlisted, offset datetime).
One copied parser per type. Invalid renders the section 9 absent
state, never 0, never a default choice. **No data defaults ever**:
absent structured data renders its unavailable/empty state. Only
presentational/mechanical defaults exist (`surface="card"`,
`heading-level=3`, `numerals="latn"`, `confirm="sync"`,
`actions="remove save"`). Identity is `entity-id`, echoed first and
unlocalised in every event. Every attribute has a camelCase
property; pre-upgrade properties are captured; the component is
controlled (host sets attributes/properties; the component reflects
nothing back except presentational state). Named slots only;
internals private; no alias shims. Legacy attributes are deleted at
the breaking release with the migration table in section 17.

### 11.2 Attributes and properties

| Attribute | Type | Default | Meaning |
|---|---|---|---|
| `entity-id` | string | none | Line identity, echoed in events, never rendered |
| `product-id` / `variant-id` / `seller-id` / `parcel-id` | string | none | Scope identity, echoed in events |
| `title` | string | none | Product name as text |
| `href` | url | none | Product page link for the title (allowlist 11.5) |
| `variant-label` | string | none | Resolved variant copy |
| `variant-swatch` | string | none | Swatch colour value(s) beside the name; never alone |
| `sku` | string | none | Labelled code in meta row, mono |
| `seller-name` | string | none | Seller scope name (ungrouped rendering) |
| `node-label` | string | none | Fulfilment node segment ("ships from Dhaka") |
| `grouped` | boolean | false | Parcel header states seller; suppress seller row |
| `surface` | enum `card`/`panel` | `card` | Chrome only (section 1.2) |
| `heading-level` | enum `2`/`3`/`4` | `3` | Title heading level |
| `image` | url | none | Photo URL (allowlist 11.5) |
| `art-key` | string | none | `prod-` illustration key with disclosure chip |
| `unit-poisha` | money | none | Current unit price |
| `previous-unit-poisha` | money | none | Unit price at add / last acknowledged |
| `price-changed-at` | offset datetime | none | When the change was checked |
| `acknowledged` | boolean | false | Buyer acknowledged the increase |
| `reference-poisha` | money | none | Reference unit price (gated by kind) |
| `reference-kind` | enum `lowest-30d`/`mrp`/`previous` | none | Reference gate; absent suppresses reference |
| `price-state` | enum `available`/`pending`/`unavailable`/`free` | derive | Host price state; changed derives from was/now |
| `free-reason` | string | none | Required for `price-state="free"` |
| `line-total-poisha` | money | none | Host-stated line total (section 5.3) |
| `line-discount-poisha` | money | none | Stated discount inside the total |
| `quantity` | int | none, required | Committed quantity |
| `quantity-min` | int | none, required | Smallest committable quantity |
| `quantity-max` | int | absent = no known cap | Largest committable quantity |
| `quantity-step` | int | 1 (mechanical) | Pack grid increment |
| `quantity-min-reason` | enum | none | `minimum-order`/`pack`/`seller` |
| `quantity-max-reason` | enum | none | `stock`/`per-order`/`per-customer`/`seller`/`promotion` |
| `quantity-readonly` | boolean | false | Value display, no stepper controls |
| `confirm` | enum `sync`/`async` | `sync` | Async reserves stepper spinner slot |
| `quantity-pending` | boolean | false | Quantity request awaiting host |
| `quantity-pending-value` | int | none | Requested value shown while pending |
| `quantity-pending-seq` | int | none | Seq of pending request; stale ignored |
| `quantity-error` | string | none | Host rejection reason after rollback |
| `stock-mode` | enum | none | Stock-status section 2 vocabulary; absent = unknown |
| `stock-count` | count | none | Exact available-to-promise; absent = null |
| `stock-count-kind` | enum `available`/`allocation` | `available` | Count meaning grammar |
| `stock-checked-at` / `server-now` | offset datetime | none | Freshness pair; absent = unprovable |
| `stock-previous-count` / `stock-previous-mode` | count / enum | none | Was/now stock record from add time |
| `low-stock-threshold` | int 1-10 | 5 (policy) | Low derivation threshold |
| `ships-at` | date/datetime | none | Orderable modes dispatch date |
| `money-timing-label` / `slip-rights-label` | string | none | Orderable mode completeness lines |
| `hold-state` | enum `none`/`held` | `none` | Host reservation overlay |
| `hold-expires-at` / `hold-scope-label` | datetime / string | none | Hold expiry and scope |
| `show-stock-confirmation` | boolean | false | Render plain in-stock statement |
| `delivery-exception` | enum | none | `ships-separately`/`pickup-only`/`dispatch-date`/`zone-unavailable`/`cod-unavailable` |
| `delivery-label` | string | none | Host template instance for the exception |
| `identity-state` | enum | none | `variant-missing`/`delisted`/`seller-changed` |
| `payable` | boolean-ish enum `true`/`false` | derive | Host override with `payable-reason` |
| `payable-reason` | string | none | Stated reason where host excludes |
| `actions` | enum list | `remove save` | Which of remove/save render; `none` for review |
| `pending-action` | enum `remove`/`save` | none | Action awaiting host confirmation |
| `action-error` | string | none | Host remove/save failure reason |
| `disabled` | boolean | false | Whole line inert (section 10) |
| `loading` | boolean | false | First-load skeleton (section 10) |
| `numerals` | enum `latn`/`beng` | `latn` | Display digits; entry accepts both always |
| `theme` | enum `light`/`dark`/`system` | none | Precedence section 13 |

No other attributes exist. In particular there is no `currency`
(taka is the grammar, spelled in accessible names), no `old-price`
(reference requires kind), no `max-quantity` float-era alias, no
free-text badge attribute, no raw SVG or icon attribute (icons are
fixed by state and referenced by key), and no `selected` checkbox
state in v1 (section 16, C6).

Properties mirror attributes in camelCase (`entityId`, `unitPoisha`,
`previousUnitPoisha`, `lineTotalPoisha`, `quantityPendingValue`,
`stockCount`, and so on) plus `strings` (locale template object,
whole templates only). Money properties accept integer numbers or
`null`; a float, string, or negative is invalid and renders as
absent for that field. Money and numeric state properties do not
reflect to attributes during pending coalescing, to avoid attribute
churn in cart lists; presentational enums reflect. Setting any
property from the host never emits an event.

### 11.3 Slots and parts

Named slots: `media` (host media overriding photo/art precedence),
`recovery` (host recovery actions, section 7.4). No default slot;
light-DOM text children are ignored so host copy cannot bypass the
copy grammar. Slotted content keeps host semantics; focus order
follows DOM position (media before title is non-interactive by
contract; recovery after the exception statement). Parts: `media`,
`title`, `meta`, `unit-price`, `exception`, `stepper`, `save`,
`remove`, `total` — for host styling within token rules; parts
never expose state the attributes do not.

### 11.4 Read-only derived properties

`payable` (boolean, section 7.3), `checkoutBlocked` (boolean: needs
acknowledgement, insufficient, or quantity outside bounds),
`derivedState` (closed vocabulary: `available`,
`needs-acknowledgement`, `insufficient`, `unavailable`,
`quantity-unavailable`, `pending`), `dataQuality` (array of section
9 codes). Getters computed from current inputs; setting them is
ignored. They exist for host summary/gating and validator checks,
never as a second source of truth.

### 11.5 URL allowlist

`href` and `image` accept `https:` URLs and same-origin relative
paths only. `javascript:`, `data:`, protocol-relative, and
whitespace-padded values are invalid and render no link / no-photo.
The title link carries `rel="noopener"` when it leaves the origin;
target is host composition, never forced `_blank`.

### 11.6 Events

Grammar `bz-entity-verb`, literal names only, `bubbles` and
`composed` always, identity first and unlocalised, money as integer
poisha plus `currency: "BDT"`, no-op suppression, one user action
one event.

| Event | Cancelable | When | Detail |
|---|---|---|---|
| `bz-quantity-change` | no | Quantity request (step, entry, repeat, recovery reduce) | `{ entityId, productId, variantId, sellerId, parcelId, value, previousValue, source, seq }`, source `increment`/`decrement`/`entry`/`repeat`/`recovery` |
| `bz-quantity-limit` | no | Limit button or arrow against a bound | `{ entityId, bound, value, limit, effectiveLimit, reason }` (stepper payload, identity fields added) |
| `bz-quantity-invalid` | no | Entry commit fails parsing or bounds | `{ entityId, code, attempted }` |
| `bz-cart-remove` | yes | Remove button, stepper trash at 1, typed zero | `{ entityId, productId, variantId, sellerId, parcelId, previousValue, source }`, source `button`/`stepper`/`entry` |
| `bz-cart-save` | yes | Save-for-later activation | `{ entityId, productId, variantId, sellerId, parcelId, quantity, unitPoisha, currency }` |
| `bz-cart-acknowledge` | yes | Acknowledge price increase (or seller change) | `{ entityId, kind, previousUnitPoisha, unitPoisha, currency }`, kind `price-increase`/`seller-change` |

Paired ordering: a remove emits only `bz-cart-remove`, never a
quantity change to 0 first; an invalid entry emits only
`bz-quantity-invalid`; a limit activation emits only
`bz-quantity-limit`. The legacy `bz-remove-item` name and the legacy
`{ id, quantity }` payload are deleted at the breaking release, never
dual-emitted (section 17). Methods: `focus()` delegates to the title
link, else the stepper input, else the remove control. No other
methods; hosts drive state through properties.


## 12. Accessibility

### 12.1 Semantics and structure

- The line is an `article` (or `li` where the host list composition
  supplies list semantics via `role` on the host element; the
  component never invents list position). Title is a heading at
  `heading-level` containing the link or text. Meta, unit price,
  exception statements, and total are plain text in reading order,
  not live regions on first render.
- The stepper group, limit reasons, entry behaviour, and
  announcements follow the stepper spec section 11 verbatim,
  including contextual names carrying the product title. The stock
  statement follows stock-status section 13: words are the
  accessible name, icons `aria-hidden`, scope and freshness added
  only where sighted buyers get them from adjacent rows.
- The exception block is not a heading and not `role="alert"` on
  first render: exceptions are page content read in sequence. A
  change the buyer did not initiate (revalidation result) is
  announced once through the host surface's single live region as
  one summary for the cart, never one announcement per line;
  out-of-stock, insufficient, and price-increase changes in cart
  are assertive in that summary and paired with the host
  acknowledgement flow. The line statement is the persistent
  record; toast alone never carries it.
- One announcement per user action page-wide: quantity commit
  announces through the stepper's polite region; remove/save
  announce through the undo toast's region; the line adds no second
  region for the same action.

### 12.2 Keyboard

Tab order is DOM order (section 2.3): title link, remove, exception
recovery actions, stepper (minus, input, plus per stepper spec),
save-for-later. Every control is reachable and operable by keyboard
alone; limit buttons stay focusable with `aria-disabled`; locked
pending controls stay focusable with their reason in the accessible
description. No keyboard trap exists in the line; drawer trapping
is the drawer seat's contract. Escape does nothing in the line
(it belongs to the drawer/sheet layer). Arrow-key stepping inside
the quantity input follows the stepper spec.

### 12.3 Accessible-name templates (whole templates, host catalog)

| Control / text | Template (EN default) |
|---|---|
| Title link | "{title}" (full, untruncated) |
| Remove | "Remove {title} from cart" |
| Save for later | "Save {title} for later" |
| Acknowledge | "Keep {title} at the new price, {now} taka each" |
| Reduce | "Reduce {title} to {n}, the available quantity" |
| Unit price | "{amount} taka each" / "Was {was} taka, now {now} taka each" |
| Line total | "Line total {amount} taka" / "Not included in total: {amount} taka" |
| Meta | "{variant}. Sold by {seller}, ships from {node}." (segments omitted only where the fact is absent or grouped) |
| Undo toast (host) | "Removed {title}. Undo available for 10 seconds." |

Templates are whole strings with named placeholders, selected with
plural rules per locale; components never concatenate fragments or
perform plural surgery. Built-in English defaults are the fallback
tier only.

### 12.4 Focus, targets, zoom

- Focus ring: double ring, 2px inner `--bz-focus-inner` plus 3px
  outer `--bz-focus-ring`, 5px footprint, per focus-forced-colors.
  In panel composition inside a clipped drawer, the inset variant
  applies where the drawer clips; scroll-padding follows the
  published chrome tokens so a focused control is never under the
  drawer footer.
- Every interactive target is at least 44 by 44px at every
  container width, density, and pointer type. Desktop never
  shrinks targets. Adjacent targets keep at least 8px clearance;
  the remove control's hit area never overlaps the title link.
- 200% text zoom and Bangla line-height grow tracks (min-block-size
  everywhere, no fixed heights); the action row wraps per section
  2.1 rather than truncating labels or shrinking the amount.

## 13. Visual system: tokens, icons, dark, forced colors, motion

Token names only. Values are canonical in `colour-light.md` /
`colour-dark-cvd.md`; spacing values canonical in spacing-layout.
One alias block maps semantic tokens to private `--_*` names (light
literals plus dark override); body CSS uses aliases with no
fallbacks. Theme precedence: `theme` attribute, then host `--bz-*`
tokens, then OS `prefers-color-scheme`. No new tokens are proposed;
in particular there is no `--bz-cart-*` colour, so a host theme
cannot make an unavailable line look like a promotion. Sale tokens
never appear on this component: cart has no discount claim.

| Token | Role in this component |
|---|---|
| `--bz-surface` | Line background (card surface); disclosure chip fill |
| `--bz-surface-overlay` | Line background inside drawer panel composition |
| `--bz-surface-inset` | Media well; stepper input segment |
| `--bz-surface-muted` | Disabled fill; remove hover (non-danger path) |
| `--bz-text` | Title, unit price, total, statement text |
| `--bz-text-muted` | Meta, reference, was figure, qualifiers, excluded total |
| `--bz-border` | Line border; inset dividers |
| `--bz-border-strong` | Disclosure chip border; unknown/discontinued exception border; stepper frame |
| `--bz-primary-text` | Save-for-later label and icon; title link where linked |
| `--bz-primary-soft` | Control hover fills |
| `--bz-danger-text` / `--bz-danger-tint` | Out-of-stock statement and border; remove hover pair |
| `--bz-warning-text` / `--bz-warning-tint` | Low/insufficient statement and border; rejection row |
| `--bz-success-text` | Held and in-stock confirmation statement only |
| `--bz-info-tint` / `--bz-info-text` | Orderable-mode statement family |
| `--bz-saved` | Saved marker where the host echoes saved state (never the save button fill) |
| `--bz-focus-inner` / `--bz-focus-ring` | Double focus ring bands |
| `--bz-radius-md` / `--bz-radius-lg` / `--bz-radius-pill` | Media well 12px; line 16px; disclosure chip and stepper |
| `--bz-space-2` / `-3` / `-4` / `-5` / `-6` | Gaps 4 / 6 / 8 / 12 / 16px per section 2 |
| `--bz-control-h-min` | 44px target floor reference |
| `--bz-font` | Type stack, Bangla faces appended by typography spec |
| `--bz-duration-1` / `--bz-ease-enter` | 120ms control paint transitions only |

Icons referenced by key only, custom inline SVG from the manifest,
24 viewBox, 1.8 stroke, round caps/joins, `currentColor`,
`aria-hidden="true"`, meaning always paired with words: `trash`
(remove, stepper-at-1), `bookmark` (save-for-later; `bookmark-fill`
only where the host echoes an already-saved state), `store`
(seller), `truck` (delivery exception), `minus` / `plus` (stepper),
`warning-triangle` (low, insufficient, price increase, rejection),
`error-cross` (out-of-stock), `info-circle` (unknown, discontinued),
`clock` (orderable modes), `check-disc` (held, in-stock
confirmation), `undo` (host undo toast action). No other icon keys
are introduced. The cart icon never renders on the line itself.

- **Dark**: same token names, canonical dark values, geometry
  identical. Surface tiers follow the dark lightness ladder (drawer
  overlay above page panel above inset media well); exception
  borders and statement text hold their contrast pairs; media
  opacity cue unchanged. Elevation stays 0; dividers do not lighten
  to compensate.
- **Forced colors** (`@media (forced-colors: active)`, closed
  system-colour vocabulary): line background `Canvas`, text
  `CanvasText`, border and dividers `CanvasText` hairlines,
  exception border 3px `CanvasText` (shape survives), media well
  `Canvas` with 1px `CanvasText` border, disclosure chip `Canvas`
  with `CanvasText` border and text, controls `ButtonFace` /
  `ButtonText` with `ButtonBorder`, limit and locked controls
  `GrayText` glyphs with reason text in `CanvasText`, title link
  `LinkText` underlined, focus outline 3px `Highlight` offset 2px,
  strikethrough on was/reference figures preserved as text
  decoration. `forced-color-adjust: none` is banned in this
  component; no swatch exception applies (variant swatch is paired
  with its name and may be forced). State remains fully readable
  from words plus icon silhouette with all colour removed.
- **Motion**: control paint transitions 120ms (`--bz-duration-1`)
  on background and colour only. No line entry/exit animation
  inside the component (host list owns removal layout, transform
  and opacity only, end-state parity), no pop on quantity or total
  change, no flash or count-up on price change, no shimmer outside
  first-load skeleton, no swipe physics in the component. Under
  `prefers-reduced-motion` or host `motion="reduce"` all transitions
  collapse to instant; end states are identical. A count falling is
  never more animated than a count rising.

## 14. Bangla, numerals, and RTL

- Every string is a whole template in the host catalog with named
  placeholders (`{title}`, `{variant}`, `{seller}`, `{amount}`,
  `{was}`, `{now}`, `{n}`, `{m}`, `{date}`, `{time}`); English
  defaults are the fallback tier. Bangla labels are typically
  longer: the action row wraps (section 2.1), meta segments
  ellipsise per segment, exception statements wrap and never
  truncate, buttons grow in block size and never become icon-only.
- Numerals: money and quantity-entry digits follow the host numeral
  setting with Latin default for price (Phase 1 ratification: Latin
  for price/OTP/phone/IDs, Bengali for prose counts/dates). Stock
  counts inside statements are prose counts and follow the prose
  setting. Entry accepts Latin and Bengali digits always, folding
  before parsing. Lakh grouping and tabular figures in both
  systems; amounts never wrap mid-figure.
- Bangla line-height: title 1.55, meta and qualifiers 1.6,
  statements 1.65, button labels 1.5; reserved tracks are
  min-block-sizes so Bangla grows the line instead of clipping.
  Letter-spacing and uppercase reset to normal for Bangla and
  Arabic-script locales (line-total label included). Font stack
  appends Bangla faces outside the host font variable per
  typography law; weights stay 400-700.
- Bidi isolation: title, variant, seller, amounts, counts, dates,
  and SKU are each wrapped in `bdi` (or `unicode-bidi: isolate`) so
  a Bangla seller name, a Latin amount, and an RTL sentence cannot
  reorder into a false claim. Logical properties throughout
  (`margin-inline-start`, `padding-inline`, `text-align: start`);
  no physical left/right anywhere in the component.
- RTL: layout mirrors by logical properties — media at inline-start,
  remove at inline-end, total at inline-end, exception border at
  inline-start. Icon flip registry: `truck` and `undo` flip;
  `trash`, `bookmark`, `store`, `minus`, `plus`,
  `warning-triangle`, `error-cross`, `info-circle`, `clock`,
  `check-disc` never flip. (The `cart` icon flips per coordinator
  ruling R1, but it does not render on this component.) Stepper
  minus/plus positions follow the stepper spec's RTL rule: minus at
  inline-start, plus at inline-end, glyphs unmirrored.
- Grapheme-safe truncation and wrapping throughout; the amount and
  its taka glyph never split across lines; the count and its unit
  word never split where the template marks the group.

## 15. Mobile and desktop behaviour

- Container queries own the line; the same line in a 400px drawer on
  desktop is narrow-geometry and in a 720px cart column on a tablet
  is standard. Reference viewports 390x844 (drawer, narrow or
  standard by drawer width) and 1440x900 (cart page, standard,
  padding 16) plus 320px CSS width must all hold: no horizontal
  scroll, no truncated amount, no target below 44px, no label
  truncation on save/remove/acknowledge/reduce.
- Desktop cart page: lines sit in parcel panels in the main column;
  the summary column is host composition. Hover states exist only
  under `(hover: hover)`; nothing essential is hover-revealed on
  either form factor — save, remove, limits, and exceptions are
  always visible.
- Long carts: lines patch in place; the host may virtualise only
  where focus, undo restore position, and live-region summary
  contracts survive virtualisation. Per-file gzip budget applies;
  media lazy-loads below the fold by host attribute, geometry
  reserved by the fixed media box either way.

## 16. Conflicts and the side taken

- **C1. Media opacity vs illegibility.** Cards-surfaces dims
  unavailable media to 55%; stock-status bans greying unavailable
  lines into illegibility. Side taken: both — media dims, all text
  and controls stay full contrast, statement plus exception border
  carry the state. Opacity is redundant, never the signal.
- **C2. Stock chip vs stock statement in cart.** Badges-chips allows
  a stock chip on the cart line (cap 2 chips); stock-status cart
  context renders a statement and rules the chip alone never
  carries change news. Side taken: statement only, no chip in cart.
  The cap is honoured by rendering fewer chips, and was/now plus
  recovery need the statement's room.
- **C3. Two remove affordances.** The stepper turns minus into trash
  at quantity 1; cards-surfaces also places a remove control
  top-inline-end. Removing either hurts: stepper-only hides removal
  at quantity above 1 behind decrementing; corner-only breaks the
  stepper's zero semantics. Side taken: both render, both emit the
  one `bz-cart-remove` event distinguished by `source`, identical
  names and undo. Duplicate affordance, single semantics.
- **C4. Undo window 8-10s vs fixed 10s.** Stepper and wishlist specs
  say 8-10s; the toast law fixes undo at 10s everywhere. Side
  taken: 10s fixed, stated in the accessible name. Sibling ranges
  are read as pre-toast-law drafting.
- **C5. Reference price in cart.** Price-tag cart context is amount
  rows only with no chip/save; a struck reference could still read
  as a checkout-time discount claim. Side taken: reference renders
  struck with its kind label and no percent, save, or sale colour —
  context the buyer saw on the product page, demoted to a labelled
  row; changed was/now suppresses it entirely.
- **C6. Per-line selection checkbox.** Marketplace carts commonly
  select lines per parcel for partial checkout; no Phase 1 directive
  asks for it and selection changes payable semantics. Side taken:
  excluded from v1; no `selected` state. A host needing partial
  checkout composes selection outside the line until a pattern seat
  specifies payable-under-selection honesty.
- **C7. Nested elements vs replicated patterns.** Composing
  `bz-quantity-stepper` / `bz-price-tag` / `bz-stock-status` as
  children is cleaner but breaks single-file standalone use, the
  library's founding constraint. Side taken: replicated pattern
  blocks with hash-drift validation (section 1.3); sibling specs win
  any drift dispute.
- **C8. Seller row repetition.** Research directive asks seller
  metadata rows on the line; per-parcel grouping states the seller
  in the header. Side taken: `grouped` suppresses the line seller
  row; ungrouped lines always state it. Scope is stated exactly
  once per parcel, never zero times, never per line.
- **C9. Line total derivation.** Multiplying unit by quantity is
  exact integer arithmetic, but discounts and estimates make the
  product a claim the component cannot substantiate. Side taken:
  host supplies the total; validator checks fixture arithmetic;
  absent total renders unavailable, never derived.

## 17. Migration notes for appliers

Legacy `bz-cart-line-item` attributes and events map as follows;
one breaking release, no alias shims inside the component:

| Legacy | New | Note |
|---|---|---|
| `product-id` | `entity-id` + `product-id` | Line identity is new; product id alone cannot key variant/seller scope |
| `name` (default "Product") | `title` (no default) | Absent renders title-unavailable |
| `variant` | `variant-label` | Absent is variant-missing exception |
| `price` (float taka, default 0) | `unit-poisha` (integer) | Floats invalid; absent is price-unavailable, never zero |
| `old-price` | `reference-poisha` + `reference-kind` | Hosts that cannot attest a kind drop the reference |
| `quantity` (default 1, silent clamp) | `quantity` + `quantity-min` (+ max/reasons) | No default, no clamp, binding reasons |
| `image` | `image` (allowlisted) | Fallback is `prod-no-photo`, not initial letter |
| `currency` | deleted | Taka grammar; spelled in accessible names |
| `max-quantity` | `quantity-max` + `quantity-max-reason` | Cap without reason is a validator flag |
| `bz-quantity-change` `{id, quantity}` | `bz-quantity-change` section 11.6 payload | Name kept, payload grows, identity first |
| `bz-remove-item` `{id, name}` | `bz-cart-remove` | Renamed to grammar; cancelable; source distinguished |
| InnerHTML re-render per change | Patch in place | Focus, caret, scroll preserved |
| 34px stepper buttons, text glyphs | 44px targets, `minus`/`plus`/`trash` keys | Touch floor and icon contract |

Showcase fixtures must demonstrate, with labelled fictional data and
exact arithmetic: grouped and ungrouped lines in a two-parcel cart;
healthy, low, insufficient, out-of-stock, discontinued, preorder,
unknown, held, variant-missing, delisted lines; price decrease,
increase gated and acknowledged, reference kinds and unlabelled
suppression, price pending/unavailable/free; quantity at min/max
with each binding reason, pack grid, pending and rejected quantity,
readonly review; remove and save with undo restore; narrow and
standard geometry; Bangla labels with both numeral settings; RTL
mirror; dark and forced-colors renderings of every exception.

## 18. Acceptance checks (measurable)

Each check is pass/fail against the implemented component and its
showcase fixtures; "renders" means in the shadow DOM at the stated
container width.

- **A1 Geometry.** At container 360px and 720px: media 88x88,
  padding 12 (16 at 720), title track 40px (44 at 560+), meta 18px,
  unit row 20px, action row 44px, stepper frame at least 136x44,
  every target at least 44x44. At container 320px: media 72x72,
  action row wraps to 92px, no horizontal overflow, total on one
  line.
- **A2 No data defaults.** A line with only `entity-id` renders
  title-unavailable, seller-unavailable (ungrouped), variant-missing
  exception, price-unavailable, quantity-unavailable, unknown stock;
  the strings "Product", a zero amount, and any in-stock claim are
  absent from the rendered text.
- **A3 Money.** Fixtures at 129000, 129050, and 123456789 poisha
  render lakh-grouped with decimals exactly where poisha is
  non-zero; accessible names spell "taka"; no percent, save amount,
  or sale-token element exists on any cart fixture.
- **A4 Reference gating.** Reference without kind, and reference at
  or below unit price, render no struck figure; labelled reference
  renders struck with kind label; changed was/now plus reference
  renders was/now only (exactly one struck figure).
- **A5 Was/now and gate.** Increase fixture renders was/now at equal
  size/weight, acknowledgement row present, `checkoutBlocked` true;
  after host sets `acknowledged`, row clears and gate lifts.
  Decrease fixture renders was/now with no acknowledgement row and
  `checkoutBlocked` false. Equal was/now renders plain unit price.
- **A6 Quantity integration.** Stepper geometry and bounds match
  stepper cart size; at quantity 1 with min 1 minus is `trash` named
  "Remove {title} from cart"; with min above 1 minus at min is a
  limit button with reason; plus at stock cap names the stock
  reason; typing 0 emits one `bz-cart-remove` with source `entry`
  and no quantity-change event.
- **A7 Pending honesty.** With `quantity-pending`, stepper shows
  pending value muted with spinner, line `aria-busy="true"`, remove
  and save locked with reason, total carries updating qualifier or
  pending label; rejection restores committed value, shows reason
  row, focus unchanged. No component timer resolves pending.
- **A8 Stock exceptions.** Each section 7.1 state renders its
  statement, icon key, and exception border; plain in-stock renders
  no statement without `show-stock-confirmation`; insufficient
  renders reduce-to-available emitting `bz-quantity-change` source
  `recovery`; unknown never renders in-stock wording; banned
  scarcity strings absent from all fixtures.
- **A9 Unavailable visibility.** Out-of-stock, discontinued,
  delisted, variant-missing, and price-unavailable lines remain in
  DOM order at full text contrast, media opacity 0.55, stepper
  readonly, remove/save operable, total labelled "Not included in
  total", `payable` false; host split statement counts match the
  fixtures.
- **A10 Parcel boundary.** Grouped fixtures render no seller row on
  lines and exactly one seller statement per parcel header; no line
  renders a parcel fee, threshold bar, or voucher chip; inset
  divider offset measures 112px standard / 96px narrow, absent above
  first and below last line; same product from two sellers renders
  as two lines in two parcels.
- **A11 Remove/save/undo.** Remove and save emit cancelable intents
  and do not hide the line before host confirmation; confirmed
  removal shows undo for 10s with timer pause on hover/focus/hidden;
  undo restores position, quantity, was/now, and acknowledgement
  state, focus returns per section 8.2; no confirmation dialog
  exists in any fixture; save absent where host omits the action.
- **A12 Events.** Every event is a literal name from section 11.6,
  bubbles and composed, identity fields first, money integer poisha
  with `currency: "BDT"`; one action emits exactly one event;
  legacy names and payloads absent from source and fixtures.
- **A13 Patch in place.** Changing price, stock, and quantity
  attributes on a focused line preserves `document.activeElement`
  inside the line, caret position in the quantity input, and scroll
  position; no full innerHTML replacement occurs (node identity of
  title and stepper frame survives patches).
- **A14 Themes.** Dark rendering uses identical geometry and token
  names; forced-colors rendering keeps every exception readable by
  words, icon silhouette, and 3px border with hue removed; no
  `forced-color-adjust: none` in source; no hex literal outside the
  alias block; no sale token referenced.
- **A15 Language and direction.** Bangla fixture at 320px wraps the
  action row without truncating save/remove labels or the amount;
  Bengali-digit entry folds and commits; RTL fixture mirrors media,
  remove, total, and exception border by logical properties, flips
  `truck`/`undo` only, and amounts remain bidi-isolated.
- **A16 Accessibility.** Keyboard-only traversal reaches title,
  remove, recovery, stepper, save in DOM order with visible double
  ring; limit and locked controls are focusable with reasons in
  accessible descriptions; one announcement per action in the
  revalidation fixture (host summary, not per line); 200% text zoom
  grows tracks with no clipped text and no target below 44px.
- **A17 Motion.** No animation on price, stock, quantity, or total
  change; control transitions at most 120ms transform/opacity/
  colour; reduced-motion rendering is end-state identical with zero
  transitions.
- **A18 Honesty sweep.** Source and fixtures contain zero emoji, no
  invented deadline/ETA/count/price, no reservation wording without
  host hold data, no notify-me copy without the stated promise, and
  every showcase figure's arithmetic verifies (total = unit x
  quantity - stated discount) or the fixture is flagged
  `total-mismatch`.
