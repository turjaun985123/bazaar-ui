# BazaarUI redesign — component spec: `bz-price-summary`

Designer seat 53 of 100, Phase 2. Design specification only; no product
code is authorised by this file. Phase 3 appliers implement it inside the
existing single file `components/price-summary.js`, zero dependencies, no
build step, custom inline SVG only where an icon key is named, zero emoji.

Binding inputs, in precedence order:

1. `docs/redesign/design-integration.md` — coordinator rulings (canonical
   colour tokens win; token-name drift is reconciled by seat 85 / audit
   seat 97; checkout two columns at container 900 with a sticky summary).
2. `docs/redesign/research-integration.md` — Phase 1 law, in particular:
   price-summary directive (due-on-delivery hero, paid-now/due split,
   named coupon, delivery zone/ETA, pending never Free, tabular
   numerals); checkout (per-seller parcels/fees explicit, sticky
   place-order bar with amount in label); COD trust (split amounts lead
   copy, risk-tiered advance, refund terms attached to any advance);
   taka (integer poisha, lakh grouping, symbol prefix no space); price
   presentation (amount rows only in summary, coupon percent paired with
   cap and realised amount, tax-state replaces the VAT hedge, free only
   with reason, increase blocks until acknowledged); free-delivery
   thresholds (per-parcel delivery rows with reason, absent fee is
   pending never free or zero, zone flip was/now); API grammar (no data
   defaults, controlled, integer poisha); honesty rules.
3. Foundation and sibling specs: `typography.md` sections 2, 4, 7, 9, 10,
   11 (tabular numerals, Bangla line-height, price roles `price-row` /
   `price-total`, taka span, amount columns, accessible-name templates);
   `component-price-tag.md` (the one money grammar this component
   replicates: amount anatomy, lakh grouping, decimal policy, sign slot,
   delivery pending rule, tax-state, changed was/now parity);
   `colour-light.md` + `colour-dark-cvd.md` (canonical token names and
   values; COD calm primary-soft; price always text colour);
   `spacing-layout.md` sections 5.5 and 6 (checkout columns 380px/400px,
   sticky offset, 72px place-order bar, safe-area); `buttons.md`
   (place-order amount-in-label with pending-fee rule);
   `focus-forced-colors.md`; `motion.md`; icon specs (keys only here).

Where this spec names a colour it names a token only. No hex value in
this file is normative; appliers take values from the canonical colour
tables through the per-component alias block.

---

## 1. Purpose and the honesty law

`bz-price-summary` is the money ledger of cart, checkout, and order
confirmation: what the items cost, what each parcel's delivery costs,
what each discount actually saved, what fees and tax apply, what the
total is, and — for cash on delivery — how that total splits between
money paid now and money handed to the rider. It is the surface where
drip pricing would live if it could; the design goal is to make drip
pricing, invented free delivery, and understated COD dues
unrepresentable through the API.

The honesty law is structural. A figure renders only when the structured
host data that substantiates it is present and valid. Absent, invalid,
or unlabelled data degrades toward saying less, never toward a smaller
or more attractive number:

- **Pending is never Free and never zero.** A delivery charge or fee
  whose amount is not yet known renders as a named pending row
  ("Calculated after address" / "Calculated at payment"), with no
  figure, no `৳0`, and no omission. The word "Free" renders only with
  its reason in the same row.
- **An incomplete total is never called the total.** While any row that
  belongs in the sum is pending, the bottom figure is labelled for what
  it excludes ("Total before delivery", "Known total — delivery and
  COD fee to be added") and the place-order amount rule of `buttons.md`
  applies host-side. There is no attribute combination that produces a
  bare "Total ৳X" over pending rows.
- **COD split amounts lead.** When payment is cash on delivery or
  part-advance, the due-on-delivery amount is the hero figure at the
  top of the panel, with pay-now beside it, before the breakdown. A
  buyer must never have to derive the rider amount by subtraction.
- **Discounts state realised poisha.** Every discount row shows the
  exact amount actually deducted. A percent may accompany it only with
  its cap and the realised amount (Phase 1 coupon rule); a percent
  alone, or a "up to" figure, never renders.
- **Tax state is declared, never hedged.** `included`, `added`, or
  `none`; no "VAT may apply" copy exists in the catalog. The component
  never computes a rate.
- **Total changes show was/now.** If the total moved since the buyer
  last saw it, both figures and the exact delta render with equal
  prominence in either direction, with a named reason. An increase
  that the host flags as requiring acknowledgement carries the
  acknowledgement control in this panel and blocks place-order
  host-side until acknowledged.
- **Arithmetic must reconcile to the poisha.** The host supplies every
  figure including the total; the component checks that rows sum to the
  total and that the COD split sums to the total. A mismatch renders
  the error state (section 9.6), never a silently adjusted figure,
  never a rounded reconciliation.
- **No invented anything:** no default delivery fee, no default tax,
  no default discount, no estimated total dressed as exact, no
  countdown, no savings total that double-counts (section 6.4).

The component is presentational and controlled. It holds no order
state, fetches nothing, reads no clock, persists nothing. It emits
exactly two intents (acknowledge-change, toggle-open; section 12.6).
The host owns every number and every gate.

## 2. Money model: integer poisha

Identical to `component-price-tag.md` section 2; replicated, not
re-decided:

- Every money value is an **integer count of poisha** (100 poisha =
  1 taka), named with the `-poisha` suffix in attributes and
  `Poisha` suffix in structured-data fields. Valid attribute syntax
  `^(0|[1-9][0-9]*)$`, safe integer; structured fields must be integer
  numbers. Floats, negatives, separators, Bengali digits in machine
  data: invalid, treated as absent for that field.
- Formatting: lakh grouping always (last three digits, then groups of
  two; `12,34,567`), fixed algorithm independent of page locale;
  `en-BD` grouping banned. Symbol prefix, no literal space, taka glyph
  in its own `aria-hidden` span at `0.82em` (floor `0.6875rem`),
  `margin-inline-end: 0.06em`, baseline-aligned.
- Decimals: whole taka no decimals; non-zero poisha exactly two.
  **Column rule:** if any amount in the summary column carries poisha,
  every amount in the column shows two decimals. The component derives
  this from its own rows (it owns the whole column, unlike price-tag
  which needs the host's `column-decimals` signal); the host may force
  it on with `column-decimals`, never force it off.
- No compact money at any magnitude. Amounts never wrap, truncate,
  shrink, or ellipsise; labels wrap around them.
- Sign: discount rows carry U+2212 minus; every row of the column
  reserves a `1ch` sign slot so figures align. No plus signs anywhere
  in the ledger; fees are unsigned rows whose label says what they are.
- Currency is taka only in v1. The current component's free-text
  `currency` attribute is deleted (section 12.5 migration).

## 3. Anatomy and reading order

DOM order is reading order is visual order, in every variant and
direction. The panel is one column; there is no two-column ledger.

```text
bz-price-summary
  [header row: heading "Order summary"        (chevron toggle, if collapsible)]
  [COD split hero block]                        (cod / partial only, section 5)
  [total-change was/now block]                  (changed only, section 8)
  [parcel group 1]
    [parcel heading: Parcel 1 of 2 · seller name · N items]
    [items subtotal row]
    [delivery row: state, zone, method, ETA]    (section 4.2)
    [parcel-scoped discount rows]               (section 6)
  [parcel group 2 ...]
  [order-scoped discount rows]
  [fee rows: COD fee, payment fee, service, wrap, installation]
  [tax row or tax caption]                      (section 7)
  [divider, emphasis]
  [total row: label by completeness · amount]   (section 4.4)
  [completeness qualifier line]                 (pending rows exist)
  [split recap line]                            (cod / partial, section 5.4)
  [savings line]                                (only if substantiated, 6.4)
  [assurance / terms lines]                     (host copy slots, 11.3)
```

Rules:

- **One parcel is still a parcel.** With a single parcel the parcel
  heading renders only if it carries information (seller name, item
  count, zone, ETA); a bare "Parcel 1 of 1" never renders. The items
  and delivery rows always render — collapsing them into one
  "Subtotal" is how delivery fees hide.
- **Multi-parcel never aggregates delivery.** There is no single
  "Delivery ৳X" row over multiple parcels, even when fees are equal.
  Each parcel shows its own delivery state and reason; a parcel that
  qualifies for free delivery and one that does not are both visible
  as such (Phase 1 free-delivery ruling: partial qualification is
  first-class).
- Rows are label inline-start, amount inline-end, `text-align: end`,
  sign slot reserved. Qualifiers sit under the label, never under the
  amount, so the amount column keeps a clean vertical edge.
- The heading level is host-chosen (`heading-level` 2–4, presentational,
  default 2) so the panel nests correctly in cart, checkout, and
  confirmation outlines. The heading text is catalog copy
  ("Order summary" / "Price summary" by variant), overridable.
- No icon is load-bearing. Permitted icon keys, always paired with
  text, `aria-hidden`, from the manifest only: `pay-cod` (split hero),
  `cash-note` (pay-now line), `truck` (delivery row), `box` (parcel
  heading), `ticket` (coupon/voucher discount row), `receipt` (total
  row, confirmation variant only), `info-circle` (pending row),
  `warning-triangle` (total-change increase), `check-disc` (free
  delivery with reason, paid-in-full). `percent` and `tag` are banned
  in the ledger, as in the price row: the figures already say it.
  Unknown keys fall back per the icon contract; hosts never pass raw
  SVG or emoji.

## 4. Rows: parcels, delivery, fees, total

### 4.1 Items subtotal row (per parcel)

Label `Items subtotal` (single parcel) or under the parcel heading
(multi-parcel). Amount is the host's exact sum of that parcel's line
totals after item-level price reductions, before coupons, delivery,
fees, and tax — the basis the free-delivery progress component also
uses (after item/order discounts is its basis; the summary must not
quietly use a different one, so any order discount that affects a
parcel's threshold basis is a parcel-scoped discount row, section 6).
Unavailable lines are excluded by the host and the exclusion is stated
in the parcel qualifier ("2 items · 1 unavailable item not included")
when the host supplies the counts; the component never pools,
recomputes line totals, or guesses counts. Item count, when supplied,
is exact and lakh-grouped; absent count renders no count, never a
derived one.

### 4.2 Delivery row (per parcel): the pending rule

Delivery state is a closed enum per parcel:
`pending | exact | range | free | pickup`. Same honesty gates as
price-tag section 7.3, extended for the ledger:

| State | Required data | Row renders |
|---|---|---|
| `pending` | `pendingReason` enum (below) | Label `Delivery` + qualifier; amount slot shows the pending words, no figure |
| `exact` | `amountPoisha` > 0 | `Delivery` + amount; qualifier zone/method/ETA as supplied |
| `range` | `minPoisha`, `maxPoisha`, min < max | `Delivery` + `৳60 – ৳120`; qualifier `Final charge by zone at checkout` |
| `free` | `freeReason` non-empty string | `Delivery` + the word `Free`; qualifier is the reason |
| `pickup` | `pickupLabel` string | `Pickup` + `Free` only if `freeReason` present, else pending words; qualifier place/hours as supplied |

- `pendingReason` closed enum: `address-needed` ("Calculated after
  delivery address"), `zone-unresolved` ("Calculated once delivery
  zone is confirmed"), `method-unselected` ("Select a delivery method
  to see the charge"), `seller-confirming` ("Seller confirming
  delivery charge"). Absent or invalid reason renders the generic
  "Calculated at checkout" — still pending words, never silence.
- **Degradation is one-way toward pending.** `exact` without a valid
  positive amount, `free` without a reason, `range` with invalid or
  inverted ends, `pickup` without a label: all degrade to `pending`
  with the generic reason. No combination renders "Free" or `৳0`
  without substantiation. An `exact` amount of `0` is invalid data,
  not free delivery; genuinely free delivery must arrive as `free`
  with its reason.
- Zone, method, and ETA qualifiers are host strings rendered as text
  ("Inside Dhaka · Standard · Arrives Thu 8 Jan" — absolute dates
  only, per delivery-options law; the component formats no dates and
  invents no ETA). Absent qualifier renders nothing; the row never
  pads itself with generic reassurance.
- A `range` delivery makes the total incomplete (section 4.4): the
  range is information, not a summable figure, and the component
  never sums the midpoint, the minimum, or the maximum into a total
  presented as exact.

### 4.3 Fee rows

Closed fee kinds: `cod`, `payment`, `service`, `wrap`, `installation`,
`other` (requires host label). Each fee is a row with the same state
machine as delivery: `pending | exact | free`.

- COD fee and payment-method fee are first-class rows with their own
  labels ("Cash on delivery fee", "Mobile banking fee"), never folded
  into delivery or into the total without a row. A fee that appears
  only after a payment method is chosen must appear as a pending row
  before choice if the host knows a fee may apply
  (`pendingReason: method-unselected`), so choosing the method never
  introduces a wholly new charge without prior notice. This is the
  anti-drip rule for fees.
- `free` fee requires `freeReason` ("Waived by seller"); `exact` zero
  degrades to pending exactly as delivery does.
- Fee labels for closed kinds come from the catalog; `other` without
  a host label does not render the row and makes the total
  unreconcilable if the host total includes it (section 9.6) — an
  unlabelled charge is not renderable.

### 4.4 Total row and completeness

The host supplies `total-poisha`. The component derives **completeness**
from row states; the host cannot assert it:

- **Complete:** every parcel delivery is `exact` or `free`/`pickup`
  with reason, every fee is `exact` or `free` with reason, tax is
  resolved (section 7), no discount is in pending-amount state
  (section 6.3). Label: `Total`. Qualifier: tax caption and/or split
  recap only.
- **Incomplete:** any pending or range row exists. Label names the
  exclusion, composed from the pending kinds present, in this fixed
  priority: delivery, then fees, then tax —
  `Total before delivery`, `Total before delivery and fees`,
  `Known total` (when three or more kinds are pending, with the
  qualifier line enumerating them: "Delivery, COD fee and VAT to be
  added"). The qualifier line is mandatory in incomplete state and
  sits directly under the total row at `small` size, full text colour
  for the enumeration (disclosure floor: 12px Latin / 13px Bangla,
  `--bz-text`, never muted below the floor).
- The amount shown in incomplete state is the host's sum of known
  rows. The component verifies it against the known rows exactly as
  in complete state (pending rows contribute nothing and are listed
  in the qualifier); a mismatch is the error state, not a shrug.
- The total amount is `price-total` role (1.25rem / 20px, 700,
  `--bz-text`), label `body-strong`. It is never sale-coloured,
  never primary, never success green: money is not a status.
- Confirmation variant: label `Total paid` or `Total` + split recap
  per payment state; a confirmed order's total is historical fact and
  completeness derivation still applies to its rows as recorded.

## 5. COD split: amounts lead

### 5.1 When the hero renders

`payment-kind` closed enum: `cod | partial-advance | prepaid |
pay-now`. The split hero renders for `cod` and `partial-advance`
only. `prepaid` renders a single `Paid` line with `check-disc` in the
recap position (amount exact, method label host-supplied); `pay-now`
renders no hero (the payment picker owns that moment) but the total
row and completeness rules are unchanged.

### 5.2 Hero anatomy

```text
[pay-cod 20px]  Pay on delivery
                ৳1,250            <- hero figure, price-total size or larger
                Hand this amount to the rider.   (qualifier, small)
[cash-note 16px] Pay now          ৳120
                Delivery charge advance · refunded if the order
                is cancelled before dispatch.   (terms, caption)
```

- Due-on-delivery is the hero: label `Pay on delivery` (`label` role,
  600), figure 1.5rem / 24px, 700, `--bz-text`, tabular. It is the
  largest figure in the panel — larger than the total — because it is
  the amount the buyer must physically have ready. Pay-now is
  `price-row` size (0.9375rem, 600) on its own row; when pay-now is
  genuinely zero (pure COD, no advance), the row renders
  `Pay now — Nothing` as words, never `৳0`, and never omits the row:
  the absence of an advance is itself information the buyer checks.
- Hero surface: `--bz-primary-soft` background, `--bz-radius-lg`
  (16px), padding `var(--bz-space-6)` (16px), no border, no shadow.
  COD calm primary-soft is the Phase 1 colour ruling; the hero is
  never sale-coloured, never warning-tinted — COD is the normal path
  for most buyers, not a risk state.
- Advance terms are mandatory when pay-now > 0: host supplies
  `advanceReason` ("Delivery charge advance") and `advanceRefundTerms`
  ("Refunded to your mobile banking account if cancelled before
  dispatch"). Missing refund terms degrade the hero to the error
  state for the split block only (section 9.6): an advance without
  stated refund terms does not render as a bare amount. Inspection
  rights, where the host states them, render as a caption line in the
  hero from host copy, stated exactly ("You may inspect the parcel
  before paying. Opening the sealed inner pack counts as acceptance.")
  — the component supplies no default inspection claim.
- Per-parcel dues: with multiple parcels arriving separately, the
  hero shows the combined due and, when the host supplies per-parcel
  due amounts, one sub-row per parcel ("Parcel 1 — pay ৳800 on
  delivery"). Per-parcel dues must sum to the combined due or the
  split block errors. A single combined figure over separately
  arriving parcels, without the split, sets the buyer up to overpay
  the first rider; hosts that cannot supply per-parcel dues must not
  use multi-parcel COD composition.

### 5.3 Split arithmetic and pending interaction

- `pay-now-poisha` + `due-on-delivery-poisha` must equal
  `total-poisha` exactly in complete state. Mismatch: error state.
- In incomplete state the split cannot be final, and the hero says
  so structurally: the due figure renders with a trailing qualifier
  in the same block — `৳1,250 + delivery` (pending kinds enumerated
  as in 4.4: "+ delivery and COD fee") — at hero size for the figure
  and `body` size for the qualifier, and the label becomes
  `Pay on delivery (before delivery charge)`. The qualifier is part
  of the accessible name. Presenting an incomplete due as the exact
  rider amount is the single most harmful lie this component could
  tell; the `+ …` construction makes it unrepresentable. Pay-now, if
  already exact (a fixed advance), stays exact; if pay-now itself
  depends on a pending row, it takes the same `+ …` treatment.
- The sticky place-order bar (host composition, `buttons.md`) carries
  the same figure with the same qualifier: `Place order · Pay ৳1,250
  on delivery`, or with pending rows `Place order · ৳1,250 +
  delivery on delivery`. The summary and the bar must never disagree;
  both read the same host values.

### 5.4 Split recap

Directly under the total row, one caption line restates the split in
sentence form: "Pay ৳120 now and ৳1,250 on delivery." It exists
because buyers screenshot the total block; the recap travels with it.
Visually it is text; for assistive technology it is `aria-hidden`
when the hero is present (the hero already announced both figures;
section 10.3) and exposed when the hero is suppressed by the
collapsed mobile state (section 11.2), where it becomes the carrier.

## 6. Discount rows: realised poisha

### 6.1 Row anatomy

```text
[ticket 16px] Coupon EID10            −৳150
              10% off, up to ৳200 · applied to Parcel 1
```

- Label names the instrument: `Coupon {code}`, `Voucher {code}`,
  `Seller discount`, `Platform discount`, `Free delivery` (delivery
  kind, section 6.5). Code renders in mono at `0.875em` (typography
  mono allowlist: coupon codes). An unnamed "Discount −৳150" row
  renders only for kind `seller`/`platform` with host label; a coupon
  without its code does not render as a coupon.
- Amount: exact realised poisha, minus sign in the sign slot, 600
  weight, `--bz-text`. **Sale colour budget:** the discount amount is
  the one sale-coloured element permitted in the summary block
  (typography 7.2), and only when there is exactly one discount row;
  with two or more, all amounts are `--bz-text` (a column of
  brick-wine figures reads as alarm, and the one-element rule cannot
  be honoured by picking a favourite). The minus sign and the label
  carry the meaning in all cases; colour never does.
- Qualifier states basis and scope: percent with cap ("10% off, up
  to ৳200"), minimum spend met, scope ("applied to Parcel 1",
  "order-wide"). Percent without cap, cap without realised amount,
  or "up to" as the row amount: none render; the row degrades to
  label + realised amount only, dropping the unsubstantiated part.

### 6.2 Scope placement

Parcel-scoped discounts render inside their parcel group, after the
delivery row. Order-scoped discounts render after all parcel groups,
before fees. A discount whose scope references an unknown parcel id
renders order-scoped with its qualifier intact and flags the
reconciliation check (it still sums; placement degrades, arithmetic
does not).

### 6.3 Pending and invalidated discounts

- `state: pending-amount`: coupon accepted, amount not yet computed
  by the host. Row renders label + pending words ("Amount calculated
  at checkout"), no figure, and the total is incomplete. Optimistic
  coupon amounts are banned (Phase 1 loading law).
- A discount that no longer applies (threshold lost, expired between
  cart and checkout) is not silently dropped by the host contract:
  it renders one final time as `state: invalidated` — label struck,
  amount slot shows the reason words ("No longer applies — minimum
  spend ৳1,000 not met"), excluded from the sum, and the total-change
  block (section 8) carries the was/now. After acknowledgement the
  host removes it. Silent removal between two totals the buyer saw
  is drip pricing in reverse and is banned by contract.

### 6.4 Savings line

Optional, under the total: `You save ৳210 on this order`. Renders
only when the host supplies `savings-poisha` equal to the exact sum
of realised discount rows plus any free-delivery value the host
states with its basis in the qualifier ("includes ৳60 free delivery
on Parcel 1"). If the figure cannot be reconciled to rows in the
panel, the line does not render. Savings never includes reference-
price differences (MRP gaps are not savings), never double-counts a
delivery coupon already shown as a free delivery row, and is set in
`--bz-text` 600 — not sale colour, not success green. When the
discount amount already took the sale element, the savings line is
plain text; the two never both carry sale colour.

### 6.5 Free-delivery discount

A free-delivery coupon changes the parcel's delivery row to `free`
with reason naming the code ("Free with coupon FREESHIP") and does
not also render a discount row for the same value. One fact, one
row. The coupon-box component owns collect/apply; the summary owns
the ledger consequence.

## 7. Tax state

`tax-state` closed enum: `included | added | none`, plus the
structural `pending` derivation below. Exactly one of:

- `included`: caption under the total, `VAT included` (12px Latin /
  13px Bangla, `--bz-text-muted`). If the host supplies
  `tax-poisha` (the included amount), the caption may state it:
  "Includes VAT ৳163" — the figure is informational, is **not** a
  summable row, carries no sign slot entry, and is excluded from
  reconciliation. Rendering an included amount as a normal row would
  imply it is added on top; the caption form prevents that reading.
- `added`: a summable row `VAT` with exact `tax-poisha`, placed
  after fees, before the total; qualifier states basis when supplied
  ("15% on items subtotal" — host string; the component never
  computes or checks the rate, only that the row sums). `added`
  without a valid amount degrades to a pending tax row ("VAT
  calculated at checkout") and the total is incomplete. It never
  degrades to `none`.
- `none`: no row, no caption. Absent `tax-state` is **not** `none`:
  absent renders the pending tax row in checkout variant (the host
  has not declared; silence would imply no tax), and renders nothing
  in cart variant only when the host sets `tax-state="none"`
  explicitly. No data defaults: undeclared tax is unknown tax.

## 8. Total change: was/now

When the host supplies `previous-total-poisha` (valid, unequal to
`total-poisha`), the change block renders between the hero and the
parcel groups:

```text
[warning-triangle 18px]  Total changed
Was ৳1,310 · Now ৳1,370  (+৳60)
Delivery charge updated for your zone.
[ I understand ]   (only when acknowledgement required)
```

- Was figure struck, `--bz-text-muted`, 400; now figure `--bz-text`,
  700; both `body-strong` size (0.9375rem). Delta exact poisha with
  sign (`+৳60` / `−৳60`), tabular. Direction parity: increase and
  decrease render identically in size, weight, and layout; increase
  is never danger-coloured, decrease never sale/success-coloured.
  The `warning-triangle` icon renders for increases only, paired
  with the words; a decrease carries `info-circle`. Icon is
  redundant encoding, never the signal.
- `change-reason` closed enum, mandatory for the block to render:
  `delivery-zone`, `delivery-method`, `coupon-applied`,
  `coupon-removed`, `price-changed`, `fee-added`, `tax-updated`,
  `quantity-changed`, `seller-changed`, `address-changed`. Catalog
  sentence per reason ("Delivery charge updated for your zone.").
  Missing or invalid reason: block renders with generic sentence
  "The total was updated. Review the breakdown below." — was/now
  still shows; an unexplained change is worse than a generic one,
  and hiding the change is worst of all.
- Acknowledgement: host sets `change-requires-acknowledgement`
  (required by contract for any increase after the buyer has seen a
  total, and for coupon invalidation). The block then carries a
  secondary button, min-height 44px, label `I understand`, emitting
  `bz-price-summary-acknowledge-change` (section 12.6); the host
  blocks place-order until it fires and then clears
  `previous-total-poisha` or sets `change-acknowledged`. The
  component never dismisses the block itself, never times it out,
  and never remembers a previous total across renders — was/now is
  host-supplied, not cached.
- Zone-flip case (Phase 1): address change that turns free delivery
  into a fee, or moves the fee, must arrive through this block with
  reason `delivery-zone` or `address-changed`, and the affected
  parcel's delivery row shows its own was/now qualifier
  ("Was Free · now ৳60" / "Was ৳60 · now ৳120") from host-supplied
  `previousDelivery` data. A fee appearing with no was/now anywhere
  is a contract violation the showcase fixtures must not model.
- Equal was/now renders no block. Invalid previous total renders no
  block and does not affect the ledger.

## 9. States

State is host-controlled; the component never transitions itself.
`variant` (presentational): `cart | checkout | confirmation`,
default `checkout`. `loading` and `error` follow the Phase 1 state
attribute grammar.

### 9.1 Ready, complete
Full ledger, `Total`, split hero final. The only state in which a
place-order label may carry a bare exact amount.

### 9.2 Ready, incomplete
Pending/range rows present; total labelled by exclusion (4.4), hero
qualified with `+ …` (5.3). This is a normal cart/early-checkout
state, not an error: no warning colour, no alert role. Pending rows
use `info-circle` 16px and `--bz-text-muted` pending words at
`body-sm` size; the amount column slot stays empty so the eye learns
"no figure yet" as a shape.

### 9.3 Empty
No parcels, or parcels with no items: renders heading plus one line
("Your cart is empty — totals will appear here.") and no rows, no
total, no hero. Empty array is honoured; absent parcels data renders
the unavailable state (9.5), not empty. The distinction matters:
empty is a fact, absent is a data failure.

### 9.4 Loading
`loading` boolean: skeleton rows mirroring the ledger geometry
(heading bar, 4 row bars label/amount, total bar), `aria-hidden`,
host container carries `aria-busy`, status text outside the busy
region per loading law. No figures, no shimmer over amounts (there
are no amounts), timeout-to-error is the host's duty. Loading never
renders over previously shown figures: a refresh keeps the old
ledger visible with `aria-busy` on the panel and a `small` "Updating
totals…" line, because blanking a total the buyer is reading is a
dark pattern whether intended or not.

### 9.5 Unavailable
Parcels data absent/invalid, or host-declared unavailable: heading
plus "Totals unavailable right now. Your items are saved — try
again in a moment." No partial ledger, no zero total. Retry control
is host composition (slot, section 11.3), not built in.

### 9.6 Error (reconciliation failure)
Rows do not sum to `total-poisha`, split does not sum to total,
per-parcel dues do not sum to combined due, savings do not reconcile
(savings line alone suppresses; the ledger stands), or advance
without refund terms (split block alone errors). Full-ledger error
renders heading plus "We could not verify these totals. Nothing has
been charged." with `error-cross` 18px, `--bz-danger-text` for the
heading line only, and **no figures at all** — a ledger that does
not add up must not present any of its numbers as trustworthy,
including the hero. This is deliberately loud: it should be
unreachable in production and impossible to miss in testing.
Tolerance is zero poisha; there is no rounding allowance.

### 9.7 Changed
Section 8 block over a ready ledger. Changed + incomplete compose:
was/now compares known totals and the qualifier rules of 4.4/5.3
still apply to the now figure.

### 9.8 Confirmation / paid
Variant `confirmation`: heading `Payment summary`, rows as recorded,
split hero replaced by outcome lines: `Paid ৳120 by mobile banking`
and/or `Pay ৳1,250 on delivery` with `check-disc` / `pay-cod`
respectively, refund-pending amounts as their own row kind
(`Refund pending` with host timeline string; never netted silently
against the total). Historical rows never re-derive completeness
against current zones or fees.

### 9.9 Disabled
The summary has no disabled state; it is not a control. The
acknowledgement button and collapse toggle carry their own disabled
behaviour per `buttons.md` (aria-disabled, reason adjacent). A
summary over a disabled checkout still shows exact figures.

## 10. Accessibility

- Structure: the panel is a `section` labelled by its heading
  (`aria-labelledby`). The ledger is a list (`ul`/`li`) of rows, not
  a table: rows are label/amount pairs with qualifiers, and list
  semantics survive the qualifier lines that table cells would
  mangle. Parcel groups are nested lists under their parcel heading
  (`h3`-level element per `heading-level` + 1, capped at 4).
- Each row's accessible text is one whole template: label, qualifier,
  amount spelled with the currency word, sign spoken as "minus" for
  discounts. Visual glyphs (taka span, minus sign, icons) are
  `aria-hidden`; a visually-hidden span carries the template. No
  `role="text"`, no `aria-label` on static spans, no tabindex on
  rows.
- Reading order = DOM order (section 3). The split recap is
  `aria-hidden` when the hero is exposed (5.4). The hero figures are
  announced once, in the hero; the total row announces the total;
  neither repeats the other.
- Live regions: the component owns none. Host announces total
  changes through its polite region using the section 13 templates
  ("Total changed. Was 1,310 taka, now 1,370 taka. Delivery charge
  updated for your zone."); assertive is banned for total patches.
  Acknowledgement requirement is announced by the host when it
  blocks place-order, with focus moved to the change block heading
  only on a place-order attempt, never on data patch.
- Interactive elements: collapse toggle (button, `aria-expanded`,
  44px min-height, full header row is the target) and acknowledgement
  button (44px). Focus ring: double ring per `focus-forced-colors.md`
  (2px inner `--bz-focus-inner`, 3px outer `--bz-focus-ring`, 5px
  footprint). Data patches patch nodes in place; a focused toggle or
  acknowledgement button survives a totals refresh with focus intact.
  No full innerHTML re-render on state change.
- Amounts are bidi-isolated (`unicode-bidi: isolate`), `nowrap`,
  tabular. Pending words are real text, announced as words, never as
  a missing figure.

## 11. Layout: mobile, desktop, sticky behaviour

### 11.1 Panel geometry

- Surface `--bz-surface-raised`, border `1px solid --bz-border`,
  radius `--bz-radius-lg` (16px), shadow level 1 (radius-shadow
  spec), padding `var(--bz-space-6)` (16px) below container 560,
  `var(--bz-space-7)` (20px) at 560 and up. No background tint on the
  panel itself; the hero block is the only tinted region.
- Heading `h2` role (1.25rem, 700), margin-block-end
  `var(--bz-space-5)` (12px).
- Row: flex, `justify-content: space-between`, column-gap
  `var(--bz-space-6)` (16px), `padding-block: var(--bz-space-2)`
  (4px), label `min-width: 0`, amount `flex: none`. Row text
  `price-row` (0.9375rem; label 400, amount 400, discount amount
  600); qualifier `small` (0.8125rem) muted, margin-block-start
  `var(--bz-space-1)` (2px). Parcel heading `label` role (0.875rem,
  600), margin-block `var(--bz-space-5)` (12px) before,
  `var(--bz-space-3)` (6px) after; parcel groups separated by
  hairline `--bz-border` except before the first.
- Total divider: `1px solid --bz-border-strong` (the one strong
  divider; it marks the sum line), margin-block
  `var(--bz-space-5)` (12px) before, total row padding-block
  `var(--bz-space-3)` (6px).
- Hero block margin-block-end `var(--bz-space-6)` (16px); change
  block surface `--bz-warning-tint` for increases,
  `--bz-surface-muted` for decreases, radius `--bz-radius-md`
  (12px), padding `var(--bz-space-5)` (12px), margin-block-end
  `var(--bz-space-6)`. Warning tint with `--bz-text` body text;
  heading line `--bz-warning-text` 600 for increases only.
- Line-heights: rows 1.30 Latin / 1.45 Bangla-label; heading 1.30 /
  1.45; hero figure 1.20 / 1.35; qualifiers 1.45 / 1.60. Reserved
  boxes follow the Bangla box rule so language toggle never shifts
  the ledger.

### 11.2 Mobile (container below 900)

- Summary is in flow after the checkout sections (spacing-layout
  5.5: single column, max-inline-size 640px centred). It is never
  `position: fixed` and never duplicates the place-order bar.
- `collapsible` (presentational boolean, host-set on mobile
  checkout): header row becomes the toggle; collapsed state shows
  heading + one summary line — due-on-delivery figure with qualifier
  for COD, else total with completeness label — and the split recap
  becomes exposed to assistive technology (5.4). Default is open;
  the host controls `open` and receives `bz-price-summary-toggle`.
  Collapsing must never hide a pending qualifier, a change block
  requiring acknowledgement (the panel force-renders open in that
  state regardless of `open`, and the toggle is removed until
  acknowledged), or the incomplete-total label. A collapsed summary
  that shows a bare exact-looking figure over pending rows is
  banned.
- The sticky place-order bar (72px + safe-area, host-owned, one
  sticky bar at a time replacing bottom nav) carries the amount per
  5.3. Shell clearance uses `--bz-sticky-bar-h`; the summary adds
  no clearance of its own. When the summary panel itself is on
  screen, the bar still shows (it is the action); amounts agree by
  construction from shared host values.

### 11.3 Desktop sticky (container 900 and up)

- Host grid: `minmax(0, 1fr) 380px` at 900–1199, `minmax(0, 1fr)
  400px` at 1200+, gap 32px / 40px (spacing-layout 5.5). The
  summary column is sticky: `position: sticky;
  inset-block-start: calc(var(--bz-header-h-compact) + 16px)`.
  Stickiness is a host/shell recipe applied to the component's host
  element; the component does not set `position: sticky` on itself,
  so cart drawer, confirmation, and showcase compositions are not
  surprised by it. The recipe is normative for checkout composition
  and documented in Patterns.
- Tall-panel rule: if the panel exceeds
  `calc(100dvh - var(--bz-header-h-compact) - 32px)`, the panel
  scrolls internally (`overflow-y: auto`,
  `overscroll-behavior: contain`) with the total row + split recap
  pinned as a sticky footer inside the panel
  (`position: sticky; inset-block-end: 0`, surface
  `--bz-surface-raised`, hairline top border `--bz-border`), so the
  total is never scrolled away from its own breakdown. The hero
  scrolls with content; the footer pin is the persistent figure.
  Internal scroll region is keyboard-focusable only when it actually
  overflows (`tabindex="0"` applied by the component in that state,
  with `aria-label` from catalog "Order summary details"), removed
  when it does not.
- Cart variant uses the same columns with a 360px / 380px summary
  (spacing-layout 5.5); drawer composition is single-column,
  non-sticky, `collapsible` off, padding `var(--bz-space-5)`.
- Slots (named only): `assurance` (trust lines under the recap,
  host copy, claim = guarantor + scope + limit + remedy or it does
  not render — host contract), `actions` (place-order / continue
  buttons in desktop column composition; on mobile the host moves
  the action to the sticky bar and the slot renders nothing — one
  primary action rule), `retry` (unavailable state). Money content
  is never slotted.

### 11.4 Narrow and scaled text

At 320px CSS width and at 200% text scale: labels wrap, amounts do
not; hero figure and qualifier stack; row gap stays 16px; if a row
cannot fit label + amount, the amount wraps to its own line,
end-aligned, rather than crushing the label (typography 9.3).
Lakh-scale figures (`৳12,34,567.89`) fit the 380px column and the
320px panel at role size. No horizontal scroll inside the panel at
any scale; internal vertical scroll per 11.3 only.

## 12. API (Phase 1 grammar)

### 12.1 Grammar compliance

Closed attribute types only (money integer poisha, enum, boolean
presence-only, string, int, json-with-schema for structured data).
Invalid renders unavailable/empty/pending per the degradation rules,
never 0, never a default choice. **No data defaults ever:** absent
parcels render unavailable, absent tax renders pending, absent
delivery renders pending. Only presentational defaults exist
(`variant=checkout`, `heading-level=2`, `numerals=latn`, `open`).
Every attribute has a camelCase property; pre-upgrade properties are
captured; the component is controlled and reflects nothing back
except presentational `open`. Named slots only (11.3). Internals
private; hosts style via tokens only.

### 12.2 Attributes (scalar)

| Attribute | Type | Notes |
|---|---|---|
| `variant` | enum `cart \| checkout \| confirmation` | presentational, default `checkout` |
| `heading-level` | int 2–4 | presentational, default 2 |
| `total-poisha` | money | host-authoritative sum of known rows |
| `previous-total-poisha` | money | was-figure, section 8 |
| `change-reason` | enum, section 8 | mandatory for change sentence |
| `change-requires-acknowledgement` | boolean | host gate, section 8 |
| `change-acknowledged` | boolean | controlled |
| `payment-kind` | enum `cod \| partial-advance \| prepaid \| pay-now` | absent = no hero, no split claims |
| `pay-now-poisha` | money | exact advance / paid-now |
| `due-on-delivery-poisha` | money | hero figure |
| `advance-reason` | string | required when pay-now > 0 in cod kinds |
| `advance-refund-terms` | string | required likewise, section 5.2 |
| `inspection-terms` | string | optional host copy, no default claim |
| `tax-state` | enum `included \| added \| none` | absent = pending (checkout) |
| `tax-poisha` | money | summable row when `added`; caption figure when `included` |
| `tax-basis-label` | string | optional qualifier, host copy |
| `savings-poisha` | money | reconciled or suppressed, section 6.4 |
| `savings-basis-label` | string | required if savings includes free-delivery value |
| `collapsible` | boolean | presentational, mobile host-set |
| `open` | boolean | controlled, default present |
| `column-decimals` | boolean | force two decimals; derivation may also force |
| `numerals` | enum `latn \| beng` | presentational, default `latn` |
| `loading` | boolean | section 9.4 |
| `error` | boolean | host-declared error; reconciliation error is derived |

### 12.3 Structured data (properties; JSON attribute equivalents)

`parcels`, `discounts`, `fees` are properties (arrays of plain
objects); JSON-string attributes of the same names are accepted for
server-rendered hosts and parsed against the schema — malformed JSON
or schema violations render unavailable, never a partial ledger.

```text
parcel: {
  id: string (stable, unlocalised),
  sellerName?: string, itemCount?: int, unavailableItemCount?: int,
  itemsSubtotalPoisha: money,
  delivery: {
    state: pending|exact|range|free|pickup,
    amountPoisha?: money, minPoisha?: money, maxPoisha?: money,
    freeReason?: string, pendingReason?: enum (4.2),
    zoneLabel?: string, methodLabel?: string, etaLabel?: string,
    pickupLabel?: string,
    previousDelivery?: { state, amountPoisha?, freeReason? }
  },
  dueOnDeliveryPoisha?: money        (multi-parcel COD, 5.2)
}
discount: {
  id: string, kind: coupon|voucher|seller|platform|delivery,
  code?: string, label?: string,
  state: applied|pending-amount|invalidated,
  realisedPoisha?: money,            (required when applied)
  percent?: int 1-99, capPoisha?: money, minSpendPoisha?: money,
  scopeParcelId?: string,            (absent = order scope)
  invalidatedReason?: string
}
fee: {
  id: string, kind: cod|payment|service|wrap|installation|other,
  label?: string,                    (required for other)
  state: pending|exact|free,
  amountPoisha?: money, freeReason?: string,
  pendingReason?: method-unselected|address-needed|seller-confirming
}
```

Unknown fields are ignored; unknown enum values degrade per section
4/6 rules; duplicate ids render unavailable (identity collision is a
data failure, not a rendering choice). Money fields follow section 2
validity. The component deep-copies nothing and mutates nothing; it
re-renders synchronously from current data, patching in place.

### 12.4 Reconciliation (normative arithmetic)

Known sum = sum parcel items subtotals + sum exact delivery amounts
(free/pickup-with-reason contribute 0 and are known) − sum applied
discount realised amounts + sum exact fees + tax row when `added`.
Pending/range rows and pending-amount discounts contribute nothing
and mark incompleteness. Known sum must equal `total-poisha` to the
poisha, in complete and incomplete states alike. Split check and
per-parcel due check per 5.3/5.2. Any failure: section 9.6. The
component performs this check with integer arithmetic only
(`BigInt` when operands exceed 2^46 poisha).

### 12.5 Migration from the current component

Current attributes `subtotal`, `delivery`, `discount`, `cod`,
`currency`, `open` (float taka, single parcel, silent defaults) are
removed in the breaking release with a migration table; no alias
shims inside the component. Hosts migrate: floats to integer poisha
server-side; single delivery figure to a one-parcel `parcels` array
with declared delivery state (a migrated `delivery="0"` must become
`free` with a reason or `pending` — the migration table says so in
those words); `cod` boolean to `payment-kind` plus split amounts;
`currency` deleted. `open` survives with the controlled contract of
11.2.

### 12.6 Events

Grammar `bz-entity-verb`, literal names, `bubbles` + `composed`:

- `bz-price-summary-acknowledge-change` — detail:
  `{ previousTotalPoisha, totalPoisha, changeReason }`. Not
  cancelable; the host clears the gate by updating attributes.
- `bz-price-summary-toggle` — detail: `{ open }` (the requested
  state). Cancelable: host may veto by not updating `open`.

No other events. No impression event, no invalid-data event, no
total-changed event (the host changed it; it knows).

## 13. Bangla, numerals, RTL

- Copy comes from the host catalog keyed by the templates below; the
  component contains no hard-coded Bangla. Bangla strings require
  speaker review before shipping; drafts below are for that review.
  Resolved locale sets `lang` on the panel root.
- Numerals: `latn` default for money (ratified: Latin digits for
  price); `beng` selectable for any surface. Lakh grouping identical
  in both; only digit glyphs change (`৳১২,৩৪,৫৬৭.৮৯`). Item counts
  and parcel ordinals follow the prose rule (Bengali digits for
  counts when `numerals=beng`). Bengali digits are not guaranteed
  tabular: column alignment relies on end-alignment and the sign
  slot. Toggling numerals must not move the toggle, buttons, or
  adjacent columns; reserved row boxes absorb width change.
- No letter-spacing or uppercase transform touches Bangla text
  (typography 6.2 reset mandatory). Heading and labels are sentence
  case in both languages.
- RTL: logical properties everywhere; amount column at inline-end;
  sign slot on the figure side; hero and change blocks mirror;
  `truck` and `refund-arrow`-class icons flip per the icon registry,
  `pay-cod`, `cash-note`, `ticket`, `receipt`, `check-disc`,
  `warning-triangle`, `info-circle`, `box` never flip. Amounts stay
  internally LTR inside their bidi isolate; the taka glyph never
  mirrors. Mixed-direction seller names and coupon codes are
  bidi-isolated as units.
- Accessible-name numeral system matches visible text, always.

Accessible-name / announcement templates (EN normative; Bangla
drafts for speaker review). Placeholders: `{amount}` lakh-grouped
figure without symbol, `{poisha}` two-digit poisha.

| Key | English | Bangla draft |
|---|---|---|
| `summary.heading` | `Order summary` | `অর্ডারের সারসংক্ষেপ` |
| `summary.parcel` | `Parcel {i} of {n}, {seller}, {count} items` | `{n}টি পার্সেলের মধ্যে {i} নম্বর, {seller}, {count}টি পণ্য` |
| `summary.items` | `Items subtotal {amount} taka` | `পণ্যের উপমোট {amount} টাকা` |
| `summary.delivery.amount` | `Delivery {amount} taka` | `ডেলিভারি {amount} টাকা` |
| `summary.delivery.free` | `Free delivery, {reason}` | `ডেলিভারি ফ্রি, {reason}` |
| `summary.delivery.pending` | `Delivery charge not yet calculated. {reason}` | `ডেলিভারি চার্জ এখনো হিসাব হয়নি। {reason}` |
| `summary.delivery.range` | `Delivery {low} to {high} taka by zone` | `এলাকা অনুযায়ী ডেলিভারি {low} থেকে {high} টাকা` |
| `summary.fee.amount` | `{label} {amount} taka` | `{label} {amount} টাকা` |
| `summary.fee.pending` | `{label} not yet calculated` | `{label} এখনো হিসাব হয়নি` |
| `summary.discount` | `{label}, minus {amount} taka` | `{label}, {amount} টাকা কম` |
| `summary.discount.pending` | `{label} applied, amount calculated at checkout` | `{label} প্রয়োগ হয়েছে, পরিমাণ চেকআউটে হিসাব হবে` |
| `summary.discount.invalidated` | `{label} no longer applies. {reason}` | `{label} আর প্রযোজ্য নয়। {reason}` |
| `summary.tax.included` | `VAT included` | `ভ্যাট অন্তর্ভুক্ত` |
| `summary.tax.includedAmount` | `Includes VAT {amount} taka` | `ভ্যাট {amount} টাকা অন্তর্ভুক্ত` |
| `summary.tax.added` | `VAT {amount} taka` | `ভ্যাট {amount} টাকা` |
| `summary.tax.pending` | `VAT calculated at checkout` | `ভ্যাট চেকআউটে হিসাব হবে` |
| `summary.total` | `Total {amount} taka` | `মোট {amount} টাকা` |
| `summary.total.beforeDelivery` | `Total before delivery {amount} taka. Delivery charge to be added` | `ডেলিভারির আগে মোট {amount} টাকা। ডেলিভারি চার্জ যোগ হবে` |
| `summary.total.known` | `Known total {amount} taka. {pending} to be added` | `জানা মোট {amount} টাকা। {pending} যোগ হবে` |
| `summary.due` | `Pay on delivery {amount} taka` | `ডেলিভারিতে পরিশোধ {amount} টাকা` |
| `summary.due.pending` | `Pay on delivery {amount} taka plus {pending}` | `ডেলিভারিতে পরিশোধ {amount} টাকা, সঙ্গে {pending} যোগ হবে` |
| `summary.payNow` | `Pay now {amount} taka` | `এখন পরিশোধ {amount} টাকা` |
| `summary.payNow.nothing` | `Pay now, nothing` | `এখন কিছু পরিশোধ করতে হবে না` |
| `summary.split.recap` | `Pay {now} taka now and {due} taka on delivery` | `এখন {now} টাকা এবং ডেলিভারিতে {due} টাকা পরিশোধ করুন` |
| `summary.changed.up` | `Total increased. Was {was} taka, now {now} taka. {reason}` | `মোট বেড়েছে। আগে ছিল {was} টাকা, এখন {now} টাকা। {reason}` |
| `summary.changed.down` | `Total decreased. Was {was} taka, now {now} taka. {reason}` | `মোট কমেছে। আগে ছিল {was} টাকা, এখন {now} টাকা। {reason}` |
| `summary.savings` | `You save {amount} taka on this order` | `এই অর্ডারে আপনি {amount} টাকা সাশ্রয় করছেন` |
| `summary.unavailable` | `Totals unavailable right now` | `মোট এখন পাওয়া যাচ্ছে না` |
| `summary.error` | `We could not verify these totals. Nothing has been charged` | `এই মোট যাচাই করা যায়নি। কোনো টাকা কাটা হয়নি` |

Poisha variants follow price-tag: `{amount} taka {poisha} poisha`
whenever poisha is non-zero, in every template above.

## 14. Dark, forced-colors, reduced motion

- **Dark:** same token names, canonical dark values. Panel
  `--bz-surface-raised` on the dark lightness ladder; hero
  `--bz-primary-soft` dark value (COD calm holds in dark; the hero
  must not become the brightest object on the page); change block
  `--bz-warning-tint` dark value with `--bz-text`; dividers
  `--bz-border` / `--bz-border-strong`. No new contrast pair is
  introduced except hero figure on primary-soft and change heading
  on warning-tint, both already in the canonical matrix; seat 85
  confirms them for this surface (acceptance A16).
- **Forced-colors:** panel `Canvas` background, `1px solid
  CanvasText` border; all text `CanvasText`; hero and change blocks
  lose tint and gain `1px solid CanvasText` border so the blocks
  remain distinguishable shapes; total divider `CanvasText`;
  strikethrough on was-figure and invalidated discount survives as
  text decoration; discount minus sign is text and survives; icons
  `CanvasText`; buttons `ButtonFace`/`ButtonText` with border;
  focus outline `3px solid Highlight` offset 2px.
  `forced-color-adjust: none` banned. Meaning never depended on
  colour: pending words, Free + reason, was/now labels, and the
  `+ …` qualifier are all text.
- **Reduced motion:** the component has no animation in any state —
  no count-up on total change, no flash on the hero, no slide on
  collapse (height change is instant; the host may animate its own
  layout, the ledger does not). Collapse/expand, row insertion, and
  figure patches are instant swaps. Satisfies
  `prefers-reduced-motion` by construction; motion tokens are not
  consumed. A total that animates through intermediate values would
  momentarily display figures that are not the total; banned in all
  modes, not only reduced.

## 15. Showcase fixtures

The showcase price-summary page must demonstrate, with labelled
fictional data and exact arithmetic: single-parcel complete COD with
advance and refund terms; pure COD pay-now-nothing; multi-parcel
(3 parcels, one free delivery with reason, one exact, one pending);
pending delivery by each pending reason; range delivery; pickup;
COD fee pending then exact; coupon with percent + cap + realised;
two discounts (sale colour suppressed); pending-amount coupon;
invalidated coupon with change block; tax included with amount,
added, none, absent-pending; total change up with acknowledgement
and down without; zone flip free-to-fee with parcel was/now; savings
reconciled and savings suppressed on mismatch; reconciliation error
(no figures); empty; unavailable; loading and updating-over-figures;
confirmation paid + due + refund pending; collapsed mobile with
pending qualifier; tall panel internal scroll with pinned total;
`beng` numerals; RTL test mode; dark; forced-colors emulation; 200%
text scale; lakh-scale total. Fixtures with a bare "Total" over
pending rows, free delivery without reason, or a percent-only
discount are validator-banned.

## 16. Acceptance checks (measurable)

A1–A14 automatable in the browser-check suite; A15–A17 matrix/manual
gates recorded per release.

- **A1 Pending never Free/zero.** For each delivery state degradation
  (`exact` amount `0`/absent, `free` without reason, inverted
  `range`, `pickup` without label) and each fee equivalent: row
  shows pending words, no figure, and the strings `Free` and `৳0`
  appear nowhere in the panel.
- **A2 Incomplete total labelling.** With one pending delivery: total
  label is `Total before delivery`, qualifier enumerates delivery,
  hero due carries `+ delivery`. With pending delivery + COD fee +
  absent tax: label `Known total`, qualifier enumerates all three.
  No fixture renders bare `Total` over pending/range rows.
- **A3 COD hero.** `payment-kind=cod`, pay-now 0: hero figure equals
  due amount at 24px/700, pay-now row reads `Nothing`, no `৳0`.
  Partial advance without `advance-refund-terms`: split block errors,
  ledger figures still render. Multi-parcel dues not summing to
  combined due: split block errors.
- **A4 Split arithmetic.** Complete state with pay-now + due != total
  by 1 poisha: full error state, zero figures in DOM text. Equal:
  renders.
- **A5 Reconciliation.** Known rows summing to total +/- 1 poisha:
  error state, no figures. Exact sum with pending rows excluded:
  renders incomplete. Included-tax amount present: excluded from
  sum, caption form only.
- **A6 Discount honesty.** Coupon percent without cap: percent not
  rendered, realised amount rendered. Percent + cap + realised:
  qualifier shows both. Pending-amount coupon: no figure, total
  incomplete. Invalidated coupon: struck label, reason words,
  excluded from sum. Two discount rows: neither amount uses a sale
  token; one discount row: at most that amount does.
- **A7 Free-delivery single row.** Delivery coupon fixture: parcel
  delivery row `Free` with code in reason; no separate discount row
  for the same value; savings line, if present, states the basis.
- **A8 Tax states.** `included` + amount: caption only, no row.
  `added` without amount: pending tax row, incomplete total.
  Absent tax-state in checkout: pending tax row. `none`: no row, no
  caption, complete total permitted.
- **A9 Was/now parity.** Change-up and change-down fixtures:
  identical font sizes/weights for was/now/delta, neither uses sale
  or danger tokens, delta exact with sign, reason sentence present.
  Acknowledgement required: button present, 44px min-height, event
  detail exact; panel force-open when collapsible + collapsed.
- **A10 Per-parcel delivery.** Three-parcel fixture: three delivery
  rows with independent states; no aggregated delivery row exists in
  DOM; free parcel shows reason while pending parcel shows pending
  words in the same panel.
- **A11 Money formatting.** Lakh fixtures from price-tag 2.3 render
  exactly in the total row, `latn` and `beng`, under page `lang`
  `en`, `bn`, `ar`. One poisha-bearing row forces two decimals on
  every amount in the column. Sign slot: discount and non-discount
  figures share the same inline-end edge within 1px.
- **A12 Layout and sticky.** At 390×844: panel in flow, no fixed
  positioning, collapsed line carries pending qualifier. At
  1440×900 in checkout composition: summary column 400px, sticky
  offset equals `--bz-header-h-compact + 16px`; tall-panel fixture
  scrolls internally with total footer pinned and visible at every
  scroll position. At 320px and 200% text: no horizontal overflow,
  no truncated amount, hero stacks.
- **A13 Accessibility.** Aria snapshots match section 13 templates
  for: complete COD, incomplete with pending delivery + fee,
  multi-parcel, invalidated coupon, change-up, error. Recap
  `aria-hidden` with hero exposed, exposed when collapsed. Toggle
  `aria-expanded` correct; focused acknowledgement button retains
  focus across a totals patch; no `role="text"`; taka glyphs
  `aria-hidden` throughout.
- **A14 Forced-colors and motion.** Forced-colors emulation: hero
  and change blocks bordered, text `CanvasText`, strikethrough
  present, no `forced-color-adjust: none`. Total patch produces no
  animation in any mode (computed `animation-name: none`,
  `transition-duration: 0s` throughout).
- **A15 Contrast matrix.** Hero figure/label on `--bz-primary-soft`,
  change heading on `--bz-warning-tint`, pending words on
  `--bz-surface-raised`, discount amount (sale token, single-row
  case) on `--bz-surface-raised`: all in the CI matrix, both
  themes, text pairs at least 4.5:1.
- **A16 Dark and RTL review.** Dark fixture: hero is not the
  brightest surface; panel elevation reads by lightness. RTL
  fixture: amount column at inline-end, sign slot on figure side,
  `truck` flipped, `pay-cod`/`ticket`/`check-disc` not flipped,
  amounts internally LTR.
- **A17 Showcase honesty audit.** Every section 15 fixture present;
  validator finds no bare-Total-over-pending, no reasonless Free, no
  percent-only discount, no emoji, no raw SVG passed by hosts, icon
  keys only from the manifest.

## 17. Conflicts and sides taken

1. **Hero first vs breakdown first.** Research says both "due amount
   hero" and "split amounts lead copy", while ledger convention puts
   the total after the breakdown. Side taken: hero at the top,
   breakdown in the middle, total + recap at the bottom. The buyer
   reads the rider amount first and can still audit downward to the
   total; the recap keeps the split attached to the total for
   screenshots. Cost: figures appear twice (hero + recap), handled
   by the aria-hidden rule.
2. **Host total vs component-computed total.** Computing the total
   in-component would guarantee reconciliation but would make the
   component the arithmetic authority over host pricing (tax,
   thresholds, promotions it cannot see). Side taken: host supplies
   the total; component verifies to the poisha and errors loudly on
   mismatch. The error state showing no figures is the enforcement
   mechanism that makes host arithmetic honest.
3. **Incomplete due: qualified figure vs no figure.** Suppressing
   the due figure until complete would be safest but useless in cart,
   where delivery is routinely pending and buyers still need the
   order of magnitude. Side taken: figure plus structural `+ …`
   qualifier in the same block and accessible name. The qualifier
   cannot be styled away; it is part of the hero template.
4. **Sale colour on discount amount.** Typography permits the
   discount amount as the summary's one sale element; colour law
   rations sale colour hard. Side taken: sale colour only with
   exactly one discount row; two or more, all amounts plain text.
   The minus sign carries the meaning regardless.
5. **Sticky ownership.** Spacing-layout puts stickiness in the host
   grid; a self-sticky component would be simpler for hosts. Side
   taken: host recipe normative, component never self-sticky,
   because drawer/confirmation/showcase compositions must not
   inherit checkout chrome. Internal tall-panel pinning is the one
   sticky behaviour the component owns.
6. **Collapsible mobile summary vs always-visible ledger.**
   Collapsing risks hiding charges; always-visible pushes checkout
   sections far down on mobile where the place-order bar already
   carries the amount. Side taken: collapsible allowed, default
   open, host-controlled, with hard overrides — pending qualifiers,
   incomplete labels, and unacknowledged increases can never be
   collapsed away.
7. **Included VAT amount: caption vs row.** Showing the included
   amount is useful for business buyers; as a row it reads as an
   added charge. Side taken: caption form only, excluded from
   reconciliation, never in the amount column.
8. **Free delivery row: word vs `৳0`.** A zero figure would keep
   the column purely numeric and sum visibly. Side taken: the word
   `Free` plus reason, no figure — `৳0` is indistinguishable from
   the pending-degradation bug this spec exists to prevent, and
   Phase 1 bans zero as a price rendering.
9. **Absent tax-state.** Defaulting to `none` matches most BD
   consumer checkout reality; defaulting to pending matches the
   no-data-defaults grammar. Side taken: grammar wins — absent is
   pending in checkout, explicit `none` is one attribute for hosts
   whose prices carry no VAT. Honesty about the undeclared beats
   convenience for the declared.
10. **Savings line existence.** A savings total is the most
    gameable figure in the panel. Side taken: permitted only when
    reconciled exactly to visible rows with stated basis, plain
    text colour, suppressed on any mismatch. If audit seats prefer
    deletion, the component loses nothing structural.
