# BazaarUI redesign — component spec: `bz-price-tag`

Designer seat 38 of 100, Phase 2. Design specification only; no product
code is authorised by this file. Phase 3 appliers implement it inside the
existing single file `components/price-tag.js`, zero dependencies, no
build step, custom inline SVG only where an icon is named, zero emoji.

Binding inputs, in precedence order:

1. `docs/redesign/design-integration.md` — coordinator rulings (canonical
   colour tokens win; token-name drift is reconciled by seat 85 / audit
   seat 97).
2. `docs/redesign/research-integration.md` — Phase 1 law: price
   presentation, taka handling, API grammar, honesty rules.
3. Foundation specs: `colour-light.md` + `colour-dark-cvd.md` (canonical
   colour token names and values), `typography.md` section 7 (price
   hierarchy, taka span) and section 11 (accessible-name templates),
   `badges-chips.md` section 4.3 (discount tag), `spacing-layout.md`
   (space scale), `focus-forced-colors.md` section 7, `motion.md`.

Where this spec names a colour it names a token only. No hex value in
this file is normative; appliers take values from the canonical colour
tables through the per-component alias block.

---

## 1. Purpose and the honesty law

`bz-price-tag` is the one price grammar for the whole library. Every
surface that shows what a buyer pays — product card, product detail buy
box, sticky buy bar, cart line, cart drawer subtotal, price-summary row
and total — renders money through this component or through a replicated
copy of its amount anatomy (section 5). No other component formats
money, computes a percent, or invents a discount.

The honesty law is structural, not editorial. A claim renders only when
the structured host data that substantiates it is present and valid.
Absent, invalid, or unlabelled data degrades toward saying less, never
toward a more attractive number:

- A missing or invalid price is **unavailable**, never zero, never free.
- A reference price without a declared kind does not render at all.
- Only a lowest-price-in-prior-30-days reference may generate a percent
  or a save claim. MRP and previous-price references are labels, not
  discount arithmetic.
- Percent is floored, capped at 99, and suppressed on cards below 5%.
- A pending delivery fee is stated as pending. It is never rendered as
  "Free", never as zero, and never silently omitted where a total is
  implied.
- "Free" (item or delivery) renders only with its reason in the same
  visual block.
- EMI is detail-only, always carries total payable and extra cost, and
  "0%" appears only when total payable exactly equals the cash price.
  The component never derives a monthly figure by division.
- The component never computes tax, never applies a voucher, never
  adjusts a price for an uncollected entitlement, and never rounds a
  host amount to a prettier number.

The component is presentational and controlled. It holds no state,
fetches nothing, reads no clock, persists nothing, and emits no events
(section 11.6). The host owns every number.

## 2. Money model: integer poisha

### 2.1 Representation

- Every money attribute and property is an **integer count of poisha**
  (100 poisha = 1 taka), named with the explicit suffix `-poisha`
  (Phase 1 API grammar: money attributes carry the suffix).
- Valid syntax: an optional leading `+` is **not** accepted; the string
  must match `^(0|[1-9][0-9]*)$` and parse to a safe integer
  (`Number.isSafeInteger`). Leading zeros, decimal points, thousands
  separators, exponent notation, whitespace, and negative values are
  invalid. Bengali digits in attribute values are invalid (attributes
  are machine data; digit normalisation belongs to input components).
- Invalid money is treated exactly like absent money for that field:
  the field does not render, and if the field is the price itself the
  component renders the unavailable state (section 8). Invalid never
  renders as `0`, never as a default, and never throws.
- Legacy float taka attributes (`price`, `old-price`) from the current
  component are removed in the breaking release with a migration table;
  no alias shim survives inside the component (Phase 1 API ruling).
  Hosts migrate by multiplying by 100 once, server-side, where the
  exact decimal is known. The component never parses a float.

### 2.2 Formatting: lakh grouping, decimals, no compaction

- Grouping is always lakh grouping (Indian system): last three digits,
  then groups of two. `1234567` taka renders `12,34,567`. This is the
  `en-IN` / `bn-BD` grouping; `en-BD` grouping is banned (Phase 1).
  Implementations must not depend on the host page locale: the grouping
  algorithm is fixed in the component (first group of 3 from the right,
  then groups of 2), so output is identical in every browser and every
  `lang`.
- Decimals: whole taka shows no decimals (`৳1,250`). Non-zero poisha
  shows exactly two decimals (`৳1,250.50`, `৳0.75`). One decimal place
  never appears. The decimal separator is `.` in both numeral systems.
- Column consistency (cart and summary contexts): if any amount in a
  host-declared column carries poisha, every amount in that column
  shows two decimals, including whole taka (`৳1,250.00`). The host
  signals this with `column-decimals` (section 11); the component does
  not inspect siblings.
- No compact money, ever: no `৳1.2k`, no `৳12 lakh`, no abbreviation at
  any magnitude. A price too wide for its container wraps the layout
  around the amount (section 6.4); the amount itself never shrinks,
  truncates, or ellipsises.
- Sign: amounts in this component are non-negative. The only signs are
  the minus in a discount-row amount (summary context, host-supplied
  via `sign="minus"`, rendered U+2212) and the plus in a variant delta
  (owned by variant-picker, not this component). A reserved `1ch` sign
  slot keeps column figures aligned (typography section 7.4).
- Currency is taka only in v1. There is no `currency` attribute; the
  current free-text currency attribute (which defaults to the taka
  glyph and accepts arbitrary strings) is deleted. A future second
  currency is a new spec, not a string prop.

### 2.3 Worked formatting fixtures (normative)

| `amount-poisha` | Rendered | Accessible name (EN, latn) |
|---|---|---|
| `0` | state-dependent, section 8.5 | never spoken as a price |
| `75` | `৳0.75` | `0 taka 75 poisha` |
| `100` | `৳1` | `1 taka` |
| `125050` | `৳1,250.50` | `1,250 taka 50 poisha` |
| `10000000` | `৳1,00,000` | `1,00,000 taka` |
| `123456789` | `৳12,34,567.89` | `12,34,567 taka 89 poisha` |

## 3. Reference price and reference-kind gating

A reference price is a claim about another price. It therefore requires
a declared kind. `reference-poisha` without a valid `reference-kind`
renders **nothing** — no struck figure, no label, no percent. This is
the single most important gate in the component: it makes the inflated-
MRP dark pattern unrepresentable through the API.

`reference-kind` is a closed enum with exactly three values:

| Kind | Meaning (host attests) | Label (EN) | Struck? | Percent / save? |
|---|---|---|---|---|
| `lowest-30d` | Lowest price at which this item (same seller, same variant) was offered in the 30 days before now | `Lowest in 30 days` | No | **Yes — the only kind that may** |
| `mrp` | Manufacturer / printed maximum retail price | `MRP` | Yes, with label | No, never |
| `previous` | The price this item was offered at immediately before the current price, with `reference-at` date | `Was` | Yes, with label | No, never |

Rules:

1. **Strikethrough is gated, not decorative.** It appears only on `mrp`
   and `previous` references, always adjacent to their kind label, in
   `--bz-text-muted` at weight 400. A `lowest-30d` reference is never
   struck: it is the basis of the discount claim, not a fake was-price,
   and striking it would imply it is no longer relevant precisely when
   it is the substantiation.
2. **Percent and save derive only from `lowest-30d`** (section 4). An
   `mrp` of `৳2,000` beside a price of `৳1,000` renders `MRP ৳2,000`
   struck and no percent, no save line, no chip — even though the
   arithmetic is trivial. The host cannot opt back in; there is no
   `show-percent` attribute.
3. **`previous` requires `reference-at`** (offset-bearing ISO datetime).
   Without it the reference does not render: an undated was-price is an
   evergreen claim. The rendered label includes the date on detail
   (`Was ৳1,600 on 12 Dec`) and may omit the visible date on card only
   if the accessible name carries it (section 10). A price-drop claim
   elsewhere in the library likewise requires previous price plus date
   and never stacks with the discount chip (badges-chips 4.3).
4. **`lowest-30d` requires the host to have a real 30-day history.**
   The component cannot verify history; the contract is that hosts set
   this kind only from recorded price history for the same seller and
   variant, and the showcase/validator fixtures must model that. If the
   item has been listed for fewer than 30 days, the host must not use
   `lowest-30d` until a full window exists or must use `previous` with
   its date. (This mirrors the new-chip rule: freshness is host data,
   never client-clock invention.)
5. **Reference at or below current price.** If `reference-poisha` is
   less than or equal to `amount-poisha`, no discount exists:
   - `lowest-30d`: card and bar suppress the reference entirely (no
     chip, no save, no struck figure). Detail still shows the labelled
     line `Lowest in 30 days ৳X` in muted text with no sale colour,
     because on detail the basis line is information, and hiding a
     lower recent price on the detail page would itself mislead.
   - `mrp` / `previous`: if the reference is not above the current
     price it does not render on any surface. A struck figure at or
     below the price is nonsense, and a "was" below "now" is a price
     increase, which is expressed through the `changed` state
     (section 8.4), not through a reference.
6. **One reference per price.** The API admits exactly one
   `reference-poisha`. Showing MRP and lowest-30d and was-price
   together (reference stacking) is unrepresentable. If a host has both
   an MRP and a lowest-30d basis, it must choose; the recommended
   choice is `lowest-30d`, because it is the only one that substantiates
   the discount the buyer sees.
7. Reference figures use the same lakh grouping, decimal policy, taka
   span, and tabular numerals as the price. A reference never shows
   decimals when the price does not, unless its own poisha is non-zero
   or `column-decimals` is set.

## 4. Percent and save: floored, capped, suppressed

Derived only when `reference-kind="lowest-30d"` and
`reference-poisha > amount-poisha > 0`:

- **Save amount** = `reference-poisha − amount-poisha`, exact integer
  poisha, formatted as money. Never rounded.
- **Percent** = `floor((reference − amount) × 100 / reference)`,
  computed in integer arithmetic (multiply before dividing; use
  `BigInt` internally if either operand exceeds 2^46 poisha so the
  intermediate product cannot lose precision). Flooring is adversarial
  to the seller: the displayed percent never overstates the saving.
- **Cap 99.** A floored percent of 100 is impossible when amount > 0,
  but the cap is enforced anyway: percent renders at most `99`. A price
  of zero is the `free` state (section 8.5), never "100% off".
- **Card suppression below 5%.** On `card` and `card-wide` contexts, a
  floored percent below 5 renders no chip. The reference line may still
  show per section 3. On `detail`, the save line shows whenever the
  save amount is positive, but the percent joins it only when the
  floored percent is at least 1; a floored 0% is never printed.
- **Copy.** Chip copy is `{pct}% off` (badges-chips 4.3), e.g. `21% off`.
  Detail save line copy is `Save ৳350 · 21% off`, amount leading
  (typography 7.2: amount leads on detail). The percent sign follows
  the numeral system (section 9.2); no space before `%` in Latin mode.
- **One sale-coloured element per card.** The chip (card) or the save
  line (detail) is that element. The price itself is always
  `--bz-text`, weight at most 700, never sale colour, never primary
  (typography 7.1; colour-light section on price mapping). Chip and
  save line never co-render; context decides which one exists.
- **No percent without its basis nearby.** Wherever a percent renders,
  the `lowest-30d` reference figure and its label render in the same
  price block (card: reference in the price row; detail: basis line
  under the save line). A bare chip floating over media is banned;
  the chip lives inline in the price row (badges-chips 4.3 placement).

Worked fixtures (normative):

| Amount | Lowest-30d | Save | Raw % | Rendered |
|---|---|---|---|---|
| 125000 | 160000 | ৳350 | 21.875 | `21% off`, `Save ৳350 · 21% off` |
| 9600 | 10000 | ৳4 | 4.0 | card: no chip; detail: `Save ৳4` (percent joins, floored 4) |
| 9950 | 10000 | ৳0.50 | 0.5 | card: no chip; detail: `Save ৳0.50`, no percent |
| 500 | 100000 | ৳995 | 99.5 | `99% off` (floor and cap agree) |
| 100000 | 100000 | — | 0 | no chip, no save; detail basis line only |
| 110000 | 100000 | — | negative | no chip, no save; detail basis line only |

Note the second row: suppression below 5% is a card rule, not a detail
rule. Detail always states the exact save amount when one exists.

## 5. Anatomy: the taka span and the amount

Every amount in every context is built from the same anatomy
(typography 7.3, replicated byte-identically into components that
render money):

```text
<span class="bz-amount"><span class="bz-taka" aria-hidden="true">৳</span>1,23,456</span>
```

- The taka glyph lives in its own span, always. Never a bare text node,
  never part of the formatted number string, never an icon, never
  replaced by `Tk` or `BDT` in visual text. It is the one currency
  glyph on the emoji/text-glyph allowlist.
- Span metrics: `font-size: 0.82em; font-weight: inherit; color:
  inherit; margin-inline-end: 0.06em`, baseline-aligned, never
  superscript. Effective glyph size never below `0.6875rem` (11px);
  in contexts whose amount size would breach that floor (unit price at
  13px: 0.82em = 10.66px), the span is `1em`.
- No literal space between glyph and figures. The `0.06em` margin is
  optical only; it appears in neither copied text nor accessible names.
  Copy-paste of a price yields glyph plus figures, which is correct.
- The amount is bidi-isolated (`<bdi>` or `unicode-bidi: isolate`) and
  `white-space: nowrap`. An amount never breaks across lines.
- Tabular numerals everywhere (`font-variant-numeric: tabular-nums`),
  sans stack, never mono (typography section 2). No slashed zero in
  money.
- The glyph span is `aria-hidden="true"`; the accessible name spells
  the currency word (section 10). The glyph is never announced as a
  symbol name.
- Strikethrough, where gated on (section 3), applies to the whole
  amount including the glyph span: `text-decoration: line-through`
  with `text-decoration-thickness: 0.0625em` and
  `text-underline-offset` unset; the line must cross the figures at
  mid-height in both numeral systems and must not be drawn as a
  separate border or pseudo-element (so forced-colors and text scaling
  keep it attached to the text).

Price block anatomy by context (DOM order is reading order):

```text
card / card-wide
  [price amount] [reference label + struck amount] [discount chip]
  [unit-price line, if any]            (small, muted)
  [delivery line, if zone-known]       (small, muted; section 7.3)

detail
  [price amount]
  [save line: Save amount · pct% off]          (if derived)
  [basis/reference line: label + amount]       (if reference renders)
  [unit-price line, if any]
  [delivery line]  [tax-state line]            (adjacent, section 7)
  [EMI block]                                  (detail only, section 7.4)

sticky-bar
  [price amount] [reference amount] [pct% off as text, no chip]

cart-line
  [line total amount]        (end-aligned in its column)
  [unit price × qty line]    (small, muted; host composes qty)

cart-subtotal / summary-row / summary-total
  [label] ............ [amount]   (amount end-aligned, sign slot)
  [qualifier line: before delivery / tax state]  (small, muted)
```

No icon renders inside the price block by default. The discount chip
carries no icon (badges-chips 4.3). The only icon keys this spec
permits adjacent to price content are `truck` (delivery line, 16px,
only when the host composition places it there — the component itself
renders text only) and `info-circle` (EMI terms affordance is a text
link, section 7.4; no icon button). Icon keys are named, never drawn
here; bodies come from the icon manifest. `percent` and `tag` icons
are banned in the price row: the figures already say it.

## 6. Sizes and contexts

Context is a closed enum, `context`, a presentational attribute whose
default is `card` (presentational defaults are permitted; data defaults
are not). Context selects the typography role; there is no free `size`
attribute and no `sm/md/lg` scale — the current component's size prop
is deleted, because a price's size is a function of where it sits, not
of host taste (typography 7.2).

| Context | Amount | Weight | Reference | Chip / save | Line-height |
|---|---|---|---|---|---|
| `card` | 1.125rem / 18px | 700 | 0.875rem / 14px, 400, muted | chip 0.75rem / 12px, 700 | 1.20 (1.35 Bangla label) |
| `card-wide` | 1.25rem / 20px | 700 | 0.9375rem / 15px | chip 0.75rem | 1.20 / 1.35 |
| `detail` | 1.75rem / 28px | 700 | 1rem / 16px, label 0.8125rem | save line 0.9375rem, 600, sale-text | 1.20 / 1.35 |
| `sticky-bar` | 1.125rem / 18px | 700 | 0.8125rem / 13px, single line | percent text 0.8125rem, 600, sale-text, no chip | 1.20 / 1.35 |
| `cart-line` | 1rem / 16px | 700 | unit line 0.8125rem muted | none — amount rows only | 1.20 / 1.35 |
| `cart-subtotal` | 1.125rem / 18px | 700 | n/a | none | 1.20 / 1.35 |
| `summary-row` | 0.9375rem / 15px | 400 (600 discount row) | n/a | none | 1.30 / 1.45 |
| `summary-total` | 1.25rem / 20px | 700 | n/a | none | 1.20 / 1.35 |

Reference and chip line-height 1.30 Latin / 1.45 Bangla-label context.
All sizes are rem-based and scale with host text scaling; no px font
sizes, no `max()` shrink, no container-query font reduction. At 200%
text scale the price keeps its role size and the layout reflows around
it (typography section 10).

### 6.1 Geometry and spacing

- Price row (card, card-wide, sticky-bar): flex row, baseline-aligned,
  `column-gap: var(--bz-space-4)` (8px) between amount, reference, and
  chip; `row-gap: var(--bz-space-2)` (4px) when wrapping.
- Detail stack: amount, then save line at `margin-block-start:
  var(--bz-space-2)` (4px), basis/reference line at
  `var(--bz-space-1)` (2px) below the save line, delivery/tax lines at
  `var(--bz-space-3)` (6px), EMI block at `var(--bz-space-5)` (12px)
  with `padding-block-start: var(--bz-space-5)` and a hairline top
  border in `--bz-border`.
- Discount chip (replicated from badges-chips 4.3): height
  `var(--bz-chip-h-s)` (1.5rem / 24px), radius 8px, padding `0 8px`
  (`0 var(--bz-space-4)`), soft sale pair `--bz-sale-soft` background
  with `--bz-sale-text` text, no border, no icon, tabular numerals.
  Chip text is `12px/700` minimum; it never shrinks to fit — if the row
  cannot fit amount + reference + chip, the reference wraps below the
  amount first, then the chip wraps with it, keeping reading order.
- Cart and summary rows: label inline-start, amount inline-end,
  `text-align: end`, sign slot `1ch` reserved on every row of the
  column, row `padding-block: var(--bz-space-2)` (4px), qualifier line
  under the label (never under the amount, so the amount column stays
  a clean vertical edge).
- The component has no background, border, radius, or shadow of its
  own in any context except the EMI block's top hairline. It is text
  on the host surface. Sale colour area stays under the 5%-of-viewport
  budget: at 390×844, one chip is at most about 72×24px.

### 6.2 Mobile and desktop

The component does not sniff viewport width; context is host-chosen.
Behaviour that must hold at both 390×844 and 1440×900, and at 320px
CSS width:

- Amount never wraps, never truncates, never overflows its container.
  At 320px with a `৳12,34,567.89` card price, the reference and chip
  wrap below; the amount stays on one line at full role size.
- Card price block reserves its rows per the card spec's fixed tracks;
  a missing reference/chip does not collapse the block in a grid (the
  host card owns the reservation; this component must not add
  context-dependent margins that break it).
- Sticky-bar context is a single line: amount, reference, percent
  text. If they cannot fit beside the CTA, the reference drops first,
  then the percent text; the amount never drops and never shrinks.
  (Dropping the reference on the bar is safe because the detail price
  block above it carries the full claim; the bar is a repeat, not the
  substantiation.)
- Touch targets: the component is non-interactive. The one interactive
  element it may contain, the EMI terms link, is a real anchor with a
  minimum 44px hit height via padding (visual text 13px, hit box
  44px), focus ring per focus-forced-colors (double ring, 5px
  footprint).

### 6.3 Colour mapping (tokens only)

| Element | Token |
|---|---|
| Current price / total / line amount | `--bz-text` |
| Reference amount and kind label | `--bz-text-muted` |
| Discount chip background / text | `--bz-sale-soft` / `--bz-sale-text` |
| Save line, sticky-bar percent text | `--bz-sale-text` |
| Unit price, delivery line, tax line, qualifiers | `--bz-text-muted` |
| Pending / unavailable state text | `--bz-text-muted` |
| Changed-state was figure | `--bz-text-muted`, struck |
| Changed-state now figure | `--bz-text` (increase) — never danger, never sale |
| EMI monthly figure | `--bz-text`, 600 |
| EMI total / extra-cost line | `--bz-text-muted` with figures in `--bz-text` |
| EMI block hairline | `--bz-border` |
| Free state word + reason | `--bz-text` word, `--bz-text-muted` reason |

Price is never `--bz-primary`, never `--bz-sale`, never
`--bz-text-muted`, never `--bz-success-text` or `--bz-danger-text`:
money is not a status. Savings and free amounts are text, not colour
claims (Phase 1). Dark theme uses the same token names; values come
from `colour-dark-cvd.md` (where `--bz-sale-soft` / `--bz-sale-text`
are canonical). Light-theme values for the soft sale pair are owed by
seat 85's reconciliation (see Conflicts); appliers must not invent
them — if the light pair is not yet in the canonical table at apply
time, the chip uses `--bz-sale` fill with `--bz-on-sale` text as the
interim, and the acceptance check A14 records which pair shipped.

## 7. Adjacent money facts: unit, range, delivery, tax, EMI

These are part of the price block because a price without them can
mislead. Each renders only from structured host data.

### 7.1 Range and from-pricing

- Range: `amount-min-poisha` + `amount-max-poisha`, both valid,
  min < max, renders `৳800 – ৳1,200` — symbol at both ends, en dash
  with spaces, each end a full amount anatomy. If min = max it renders
  as a single price. If either end is invalid or min > max, the range
  does not render; the component falls to unavailable (it never
  guesses which end was meant). No reference, percent, or save may
  attach to a range: a discount claim against a range is
  unrepresentable. Range is permitted in `card`, `card-wide`, and
  `detail` contexts only.
- From-pricing: `from` boolean renders `From ৳800` **only** when
  `cheapest-purchasable` is also present and true — the cheapest
  variant must actually be buyable at that figure. `from` without
  `cheapest-purchasable` renders the plain amount with no "From"
  (degrade toward saying less). From-pricing never combines with a
  reference or percent.

### 7.2 Unit pricing

- `unit-amount-poisha` + `unit-denominator` (closed enum: `kg`, `g`,
  `l`, `ml`, `piece`, `pack`, `100g`, `100ml`) renders
  `৳450 / kg` at 0.8125rem / 13px, 400, `--bz-text-muted`, denominator
  always shown, canonical denominators only (no host-invented unit
  strings). Unit price is derived by the host; the component never
  divides a pack price by a weight.
- Variable-weight goods invert the hierarchy (Phase 1): the estimate
  range becomes the large figure at the context's amount size and the
  unit price becomes the stable anchor line, with the word `Estimated`
  in the same block. Host signals this with `variable-weight`; the
  range rules of 7.1 then apply to the estimate.

### 7.3 Delivery fee line and the pending-fee rule

Delivery state is a closed enum, `delivery-state`:
`pending | exact | range | free`. It renders as a text line adjacent
to the price (detail: always adjacent; card: only when the zone is
known, i.e. state is `exact`, `range`, or `free` — a pending line on
every card is noise, but its absence on a card must never be readable
as free delivery, so cards simply make no delivery claim).

| State | Required data | Copy (EN) |
|---|---|---|
| `pending` | none | `Delivery charge calculated at checkout` |
| `exact` | `delivery-poisha` | `Delivery ৳60` |
| `range` | `delivery-min-poisha`, `delivery-max-poisha` | `Delivery ৳60 – ৳120 by zone` |
| `free` | `delivery-free-reason` (non-empty string) | `Free delivery · {reason}` |

- **Pending is never Free.** Absent `delivery-state` on detail renders
  the pending line, not silence and not free. Absent fee data with
  `delivery-state="exact"` degrades to pending. `free` without a
  reason degrades to pending. There is no attribute combination that
  produces the word "Free" without a reason string.
- A known fee is text by the price, never a chip (badges-chips 4.12).
  The free-delivery chip, where the card composition uses one, is the
  card's chip; this component's line is the detail/cart expression of
  the same fact, and the two never co-render for the same parcel.
- Cart contexts: `cart-subtotal` carries the qualifier
  `before delivery` whenever delivery is pending or not yet included;
  a subtotal that silently excludes delivery is drip pricing. When
  delivery is exact and included by the host, the qualifier is absent
  and the summary (not this component) shows the delivery row.

### 7.4 EMI line: detail-only, total-first honesty

EMI renders only in `detail` context. In every other context the EMI
attributes are ignored (not rendered, not announced). Required host
data, all-or-nothing:

- `emi-monthly-poisha` — the instalment figure the lender quotes.
- `emi-months` — integer count of instalments, 2–60.
- `emi-total-poisha` — total payable over the term, host/lender
  authoritative.

Optional: `emi-lender` (name string), `emi-terms-href` (allowlisted
URL, section 11.5).

Rendered block (15px / 0.9375rem, monthly figure 600 `--bz-text`,
supporting line 13px):

```text
EMI ৳4,583 × 12 months
Total payable ৳55,000 · Extra cost ৳5,000 over cash price
{ lender name } · Terms
```

Rules:

1. **Never derived by division.** The component never computes
   monthly = total / months or total = monthly × months. If any of the
   three required fields is absent or invalid, no EMI block renders —
   a bare "EMI from ৳X/month" is banned in every context.
2. **Extra cost is stated, computed once, exactly:**
   `extra = emi-total-poisha − amount-poisha`. If extra > 0 the line
   reads `Extra cost ৳{extra} over cash price`. If extra = 0 the line
   reads `Total payable ৳{total} · 0% EMI — same as cash price`, and
   this is the **only** circumstance in which "0%" may appear. If
   extra < 0 (total below cash price) the EMI block does not render:
   the data is contradictory and the component says less, not more.
3. **No percent rate is ever shown except the gated 0%.** The
   component does not compute or display an APR/interest percent from
   the three figures; rate disclosure belongs to the lender terms.
4. Monthly × months need not equal total (final instalment often
   differs). The host total is authoritative and is what renders; the
   component does not reconcile, adjust, or flag the arithmetic. If
   the host knows instalments vary, it says so via `emi-lender` line
   copy in its own composition; the component adds no footnote of its
   own invention.
5. EMI never replaces or outranks the cash price: monthly figure is
   15px/600 against the 28px/700 cash price, the block sits below the
   delivery/tax lines behind a hairline, and no sale colour is used.
   EMI is not a discount and must not look like one.
6. Terms link, when `emi-terms-href` is present and allowlisted,
   renders as a text link `EMI terms` (13px, `--bz-primary-text`,
   underline) with the 44px hit box of section 6.2. Without a valid
   href, no link renders; the lender name alone may still show.

### 7.5 Tax state

`tax-state` closed enum: `included | added | none`. Detail and
summary-total contexts render one caption line (12px Latin / 13px
Bangla, `--bz-text-muted`): `VAT included`, `VAT added at checkout`,
or nothing for `none`/absent. This replaces the vague VAT hedge
(Phase 1). The component never computes a rate or a tax amount; a tax
amount row belongs to price-summary.

## 8. Price states

`state` is a closed enum: `available | pending | unavailable |
changed | free`. Absent `state` means: `available` if a valid amount
(or valid range) is present, otherwise `unavailable`. State is
host-controlled; the component never transitions itself.

### 8.1 available
Normal rendering per sections 3–7.

### 8.2 pending
Price exists but is not yet confirmed (e.g. variant pricing loading,
zone-dependent price resolving). Renders the words `Price updating`
at the context's reference size, 400, `--bz-text-muted`, in the amount
slot, with the block's reserved height preserved. No figure, no
skeleton shimmer inside the price block (skeleton geometry belongs to
skeleton-card; a shimmering price implies a number is coming that the
host may not have). Pending never renders as free, zero, or the
previous figure. If the host later supplies an amount, it sets
`state="available"`; the change is a host data patch, patched in place
without focus movement.

### 8.3 unavailable
No valid amount, or host-declared unavailable. Renders `Price
unavailable` at reference size, 400, `--bz-text-muted`. Never `৳0`,
never a dash alone, never blank space where a price is expected in
detail/cart contexts. On card, the line occupies the price row so
grid alignment holds. Unavailable suppresses reference, chip, save,
unit, EMI, and delivery lines: no claim may attach to a missing price.

### 8.4 changed
Cart/detail re-pricing: requires `amount-poisha` (now) and
`previous-amount-poisha` (was), both valid and unequal. Renders
`Was ৳1,600 · Now ৳1,750` with the was figure struck and muted and
the now figure at full amount styling. Direction is derived, never
host-asserted: an increase and a decrease render with **equal
prominence** (same sizes, same weights, no sale colour for a decrease,
no danger colour for an increase). A price increase in cart blocks
checkout until acknowledged — that gate belongs to the cart host; this
component's duty is that the increase is impossible to miss and never
softened. Equal was/now degrades to plain available. Changed
suppresses chip/save (the was/now pair is the claim) and never stacks
with a discount chip.

### 8.5 free
Requires `free-reason` (non-empty string) and either no amount or
`amount-poisha="0"`. Renders the word `Free` at the context's amount
size, 700, `--bz-text`, with the reason adjacent at reference size
muted: `Free · seller gift with this order`. Free without a reason
degrades to unavailable — an unexplained free item is a data error,
not a promotion. Free never renders as `৳0`, never as "100% off", and
never carries a reference or chip. A non-zero amount with
`state="free"` is contradictory and degrades to available at that
amount (the figure wins over the word).

### 8.6 loading
`loading` boolean (presence-only) is a presentational state for
host-driven skeletons: renders an inert block at the amount's
reserved height, `aria-hidden="true"`, no text. The host container
carries `aria-busy`. Loading is distinct from pending: pending is a
real, announced state; loading is chrome. Loading never persists
without host data arriving — timeout-to-error honesty belongs to the
host/skeleton spec.

### 8.7 Invalid combinations
Any attribute combination not covered above degrades by the same
principle: drop the unsubstantiated claim first (chip, then save, then
reference, then adjacent lines), keep the amount if it is valid, else
unavailable. The component never throws, never renders partial money
(`৳1,25`), and never logs host data.

## 9. Bangla, numerals, and RTL

### 9.1 Language
Copy strings come from the host copy table keyed by the templates in
section 10; the component contains no hard-coded Bangla and no
machine-guessed translations. Bangla strings require review by a
Bangla speaker before shipping (Phase 1). The resolved locale sets
`lang` on the component root container so screen readers switch voice.

### 9.2 Numerals
- `numerals` enum: `latn | beng`, presentational, default `latn`
  (ratified: Latin digits for price; Bengali for prose counts/dates —
  typography 2.3). Either system may be selected for any surface.
- Lakh grouping is identical in both systems; only digit glyphs
  change: `৳১২,৩৪,৫৬৭.৮৯`. Grouping commas and the decimal point are
  retained as-is.
- Percent in `beng` mode: Bengali digits with the percent sign
  following the selected system per the copy table (`২১% ছাড়` visual
  form is a copy-table decision; the accessible name always spells the
  percent word). Discount chip digits follow the selected numeral
  system — this spec sides with typography 7.4 over badges-chips
  section 9's "discount digits stay Latin" (see Conflicts), because a
  chip whose digits differ from the price beside it reads as a
  different number system mid-row.
- Bengali digits are not guaranteed tabular in the available faces;
  column alignment in `beng` mode relies on end-alignment and the sign
  slot, never on digit-width assumptions (typography 2.3). Toggling
  numerals must not move adjacent controls: the price block's reserved
  rows absorb the width change.
- Accessible-name numeral system matches the visible text, always.

### 9.3 RTL
- The amount is bidi-isolated and internally LTR in all directions:
  glyph, figures, grouping, decimals keep their order inside the
  isolate. In `dir="rtl"` the block aligns to inline-start (right),
  rows lay out right-to-left, and the chip follows the amount in
  reading order.
- Cart/summary amount columns stay at inline-end; the sign slot stays
  on the figure side. `text-align: end` is direction-relative and
  must not be replaced with physical left/right.
- No icon in this component flips (the permitted `truck` key flips per
  the icon registry when a host places it; that is the host's icon,
  not this component's). The taka glyph never mirrors.
- Mixed-direction strings (Bangla label + Latin-digit amount, Latin
  brand + amount) rely on the amount isolate; labels are whole
  templates, never fragment concatenation, so word order can differ
  between English and Bangla.

## 10. Accessibility

- The price block is static text. It has **no role** (the current
  component's `role="text"` is banned by Phase 1 and is removed), no
  `aria-label` on a span, and no tabindex. Meaning is carried by a
  visually-hidden spelled-out template with the visual glyphs
  `aria-hidden`, so the claim is announced once, in words.
- Composition order in the accessible name follows visual order:
  price, then reference, then save/percent, then unit, then delivery,
  then EMI. Whole templates joined by sentence punctuation; the same
  value is never spoken twice.
- Percent speaks the same floored integer that is displayed. Price
  speaks poisha when non-zero, never decimals. Free and pending speak
  their state words and reasons; pending never speaks as free.
- Live regions: the component owns none. A cart price change is
  announced by the cart host's polite region using the `changed`
  template; assertive announcement is banned for price patches.
- Focus: only the EMI terms link is focusable (section 6.2). Data
  patches never move focus.

Accessible-name templates (EN normative; Bangla drafts for speaker
review, from typography section 11 where they exist):

| Key | English | Bangla draft |
|---|---|---|
| `price` | `{amount} taka` | `{amount} টাকা` |
| `price.poisha` | `{amount} taka {poisha} poisha` | `{amount} টাকা {poisha} পয়সা` |
| `price.range` | `{low} to {high} taka` | `{low} থেকে {high} টাকা` |
| `price.from` | `From {amount} taka` | `{amount} টাকা থেকে শুরু` |
| `price.reference.mrp` | `MRP {amount} taka` | `এমআরপি {amount} টাকা` |
| `price.reference.was` | `Was {amount} taka on {date}` | `{date} তারিখে আগে ছিল {amount} টাকা` |
| `price.reference.lowest30d` | `Lowest price in 30 days: {amount} taka` | `গত ৩০ দিনে সর্বনিম্ন দাম: {amount} টাকা` |
| `price.save` | `Save {amount} taka, {pct} percent off` | `{amount} টাকা ছাড়, {pct} শতাংশ কম` |
| `price.saveAmountOnly` | `Save {amount} taka` | `{amount} টাকা ছাড়` |
| `price.percentOnly` | `{pct} percent off` | `{pct} শতাংশ ছাড়` |
| `price.unit` | `{amount} taka per {denominator}` | `প্রতি {denominator} {amount} টাকা` |
| `price.delivery.pending` | `Delivery charge calculated at checkout` | `ডেলিভারি চার্জ চেকআউটে হিসাব হবে` |
| `price.delivery.amount` | `Delivery {amount} taka` | `ডেলিভারি {amount} টাকা` |
| `price.delivery.range` | `Delivery {low} to {high} taka by zone` | `এলাকা অনুযায়ী ডেলিভারি {low} থেকে {high} টাকা` |
| `price.delivery.free` | `Free delivery, {reason}` | `ডেলিভারি ফ্রি, {reason}` |
| `price.free` | `Free, {reason}` | `ফ্রি, {reason}` |
| `price.pending` | `Price updating` | `দাম হালনাগাদ হচ্ছে` |
| `price.unavailable` | `Price unavailable` | `দাম পাওয়া যাচ্ছে না` |
| `price.changed.up` | `Price increased. Was {was} taka, now {now} taka` | `দাম বেড়েছে। আগে ছিল {was} টাকা, এখন {now} টাকা` |
| `price.changed.down` | `Price decreased. Was {was} taka, now {now} taka` | `দাম কমেছে। আগে ছিল {was} টাকা, এখন {now} টাকা` |
| `price.emi` | `EMI {monthly} taka times {months} months. Total payable {total} taka. Extra cost {extra} taka over cash price` | `কিস্তি {monthly} টাকা, {months} মাস। মোট পরিশোধ {total} টাকা। নগদ দামের চেয়ে অতিরিক্ত {extra} টাকা` |
| `price.emi.zero` | `EMI {monthly} taka times {months} months. Total payable {total} taka, zero percent, same as cash price` | `কিস্তি {monthly} টাকা, {months} মাস। মোট পরিশোধ {total} টাকা, শূন্য শতাংশ, নগদ দামের সমান` |
| `price.tax.included` | `VAT included` | `ভ্যাট অন্তর্ভুক্ত` |
| `price.tax.added` | `VAT added at checkout` | `চেকআউটে ভ্যাট যোগ হবে` |
| `price.subtotalBeforeDelivery` | `Subtotal {amount} taka, before delivery` | `উপমোট {amount} টাকা, ডেলিভারির আগে` |

Example composed card name: `1,250 taka. Lowest price in 30 days:
1,600 taka. 21 percent off.` Example detail name: `1,250 taka. Save
350 taka, 21 percent off. Lowest price in 30 days: 1,600 taka.
Delivery 60 taka. VAT included.`

## 11. API (Phase 1 grammar)

### 11.1 Grammar compliance
Closed attribute types only (money integer poisha, enum, boolean
presence-only, string, url allowlisted, offset datetime). One copied
parser per type, shared with the library's replicated pattern. Invalid
renders unavailable/empty, never 0, never a default choice. **No data
defaults ever**: absent structured data renders the empty/unavailable
state. Only presentational/mechanical defaults exist (`context=card`,
`numerals=latn`). Every attribute has a camelCase property;
pre-upgrade properties are captured; the component is controlled (host
sets attributes/properties, component reflects nothing back except
presentational state). Named slots: none — price content is never
slotted, because slotted money could bypass every gate in this spec.
Internals are private (closed shadow or private class fields per the
library pattern); hosts style via tokens only.

### 11.2 Attributes

| Attribute | Type | Notes |
|---|---|---|
| `context` | enum `card \| card-wide \| detail \| sticky-bar \| cart-line \| cart-subtotal \| summary-row \| summary-total` | presentational, default `card`; invalid value falls back to `card` |
| `state` | enum `available \| pending \| unavailable \| changed \| free` | absent = derive from amount presence |
| `amount-poisha` | money | the price / line total / row amount |
| `amount-min-poisha`, `amount-max-poisha` | money | range ends; both or neither |
| `from` | boolean | requires `cheapest-purchasable` to render "From" |
| `cheapest-purchasable` | boolean | host attestation, section 7.1 |
| `reference-poisha` | money | renders only with valid `reference-kind` |
| `reference-kind` | enum `lowest-30d \| mrp \| previous` | the gate, section 3 |
| `reference-at` | offset datetime | required for `previous` |
| `previous-amount-poisha` | money | `changed` state was-figure |
| `free-reason` | string | required for `state="free"` |
| `unit-amount-poisha` | money | with `unit-denominator` |
| `unit-denominator` | enum `kg \| g \| l \| ml \| piece \| pack \| 100g \| 100ml` | closed |
| `variable-weight` | boolean | hierarchy inversion, section 7.2 |
| `delivery-state` | enum `pending \| exact \| range \| free` | section 7.3 |
| `delivery-poisha` | money | `exact` fee |
| `delivery-min-poisha`, `delivery-max-poisha` | money | `range` fee |
| `delivery-free-reason` | string | required for free delivery |
| `tax-state` | enum `included \| added \| none` | section 7.5 |
| `emi-monthly-poisha` | money | detail only, section 7.4 |
| `emi-months` | int 2–60 | detail only |
| `emi-total-poisha` | money | detail only |
| `emi-lender` | string | optional |
| `emi-terms-href` | url | allowlisted, section 11.5 |
| `numerals` | enum `latn \| beng` | presentational, default `latn` |
| `column-decimals` | boolean | force two decimals, section 2.2 |
| `sign` | enum `minus` | summary discount rows only |
| `label` | string | row label for cart-subtotal / summary contexts; host copy, rendered as text |
| `loading` | boolean | section 8.6 |

Removed from the current component, with migration notes: `price`
(float taka) becomes `amount-poisha`; `old-price` becomes
`reference-poisha` **plus a mandatory `reference-kind`** (hosts that
cannot attest a kind must drop the reference — that is the point);
`currency` is deleted; `size` becomes `context`.

### 11.3 Properties
camelCase mirrors: `amountPoisha`, `referencePoisha`, `referenceKind`,
`deliveryState`, `emiMonthlyPoisha`, and so on for every attribute.
Money properties accept integer numbers or `null`; setting a float,
a string, or a negative value is invalid input and renders as absent
for that field. Properties do not reflect to attributes for money
fields (avoiding attribute churn in lists); presentational enums
reflect.

### 11.4 Controlled contract
The host owns all data. The component never mutates its own attributes,
never caches a previous price across renders (the `changed` was-figure
is host-supplied, not remembered), and re-renders synchronously from
current attributes on any change, patching in place so a focused EMI
terms link survives a price patch.

### 11.5 URL allowlist
`emi-terms-href` accepts `https:` URLs and same-origin relative paths
only. `javascript:`, `data:`, protocol-relative, and whitespace-padded
values are invalid and render no link. The link carries
`rel="noopener"` when it leaves the origin; target is host composition,
never forced `_blank` by the component.

### 11.6 Events
None. The component is presentational; there is no user intent to
report. In particular there is no invalid-data event (hosts validate
their own data; the showcase validator catches bad fixtures) and no
impression event (no beacon, no analytics — Phase 1 promo-ethics
ruling applied library-wide).

## 12. Dark, forced-colors, reduced motion

- **Dark:** same token names, canonical dark values. The chip's soft
  sale pair and the save line's `--bz-sale-text` are the only sale
  colour on the surface; price remains `--bz-text`. Contrast pairs are
  those already computed in the canonical tables (text pairs at least
  4.5:1); this component introduces no new pair except chip text on
  chip background, which seat 85 must include in the matrix for both
  themes (acceptance A14).
- **Forced-colors** (`@media (forced-colors: active)`, closed system
  vocabulary per focus-forced-colors section 7): price, reference,
  save line, and state text are `CanvasText` on `Canvas`; the chip is
  `Canvas` background, `CanvasText` text, `1px solid CanvasText`
  border (its shape and words carry the meaning once hue is gone);
  strikethrough remains text decoration and survives; the EMI hairline
  becomes `1px solid CanvasText`; the terms link is `LinkText` with
  underline; focus outline is `3px solid Highlight` offset 2px.
  `forced-color-adjust: none` is banned in this component.
- **Reduced motion:** the component has no animation in any state — no
  pop on the chip, no flash or count-up on price change, no shimmer.
  A price patch is an instant text swap. This satisfies
  `prefers-reduced-motion` by construction and also the motion spec's
  concurrency budget (price updates in a grid must never animate in
  chorus). The badges-chips pop-once interface explicitly does not
  apply to the discount chip.

## 13. Showcase fixtures

The showcase price-tag page must demonstrate, with labelled fictional
data and exact arithmetic: every context; all three reference kinds;
the unlabelled-reference suppression; percent floor/cap/suppression
fixtures from section 4; pending, unavailable, changed (up and down),
free with reason, free without reason degrading; range, from with and
without cheapest-purchasable; unit and variable-weight; delivery
pending/exact/range/free and free-without-reason degrading to pending;
EMI with extra cost, EMI at exactly cash price (0%), EMI missing total
rendering nothing, EMI attributes in card context rendering nothing;
lakh fixtures from section 2.3; `beng` numerals; RTL test mode; dark;
forced-colors emulation; 200% text scale. Theatre vocabulary and
percent-without-basis fixtures are validator-banned (Phase 1).

## 14. Acceptance checks (measurable)

Each check is pass/fail against the rendered component; A1–A13 are
automatable in the browser-check suite, A14–A16 are matrix/manual
gates recorded per release.

- **A1 Money parsing.** `amount-poisha` values `1250.5`, `-100`,
  `1,250`, ` 1250`, `01250`, `1e5`, and Bengali-digit strings each
  render the unavailable state and no figure. `125050` renders
  `৳1,250.50`.
- **A2 Lakh grouping.** The six fixtures of section 2.3 render exactly
  as tabled, in `latn` and `beng` numerals, under page `lang` values
  `en`, `bn`, and `ar` (grouping is locale-independent).
- **A3 Reference gate.** `reference-poisha` without `reference-kind`,
  and with an invalid kind, renders no reference figure, no label, no
  chip. `mrp` and `previous` references render struck with labels and
  produce no percent and no save text at any discount depth.
- **A4 Percent arithmetic.** The six fixtures of section 4 render
  exactly as tabled, including card suppression at floored 4% and
  detail save-without-percent at floored 0%.
- **A5 One sale element.** In card context with a valid discount, the
  rendered block contains exactly one element using a sale token (the
  chip); the amount's computed colour equals `--bz-text` and its
  weight is at most 700. In detail, exactly one (the save line), and
  no chip exists in the DOM.
- **A6 Pending fee.** Detail context with no delivery attributes
  renders the pending line and the string `Free` appears nowhere in
  the block. `delivery-state="free"` without reason renders pending.
  `delivery-state="exact"` without fee renders pending.
- **A7 Free item.** `state="free"` without `free-reason` renders
  unavailable. With reason it renders `Free` plus reason, no `৳0`, no
  percent.
- **A8 EMI gating.** EMI attributes in `card`, `sticky-bar`, and
  `cart-line` contexts render no EMI text. In `detail`, removing any
  one of monthly/months/total removes the whole block. Total above
  cash renders the exact extra cost; total equal to cash is the only
  fixture containing `0%`; total below cash renders no block.
- **A9 Changed parity.** Changed-up and changed-down fixtures have
  identical font sizes and weights for was/now figures, and neither
  uses a sale or danger token.
- **A10 Range/from.** Range renders symbol at both ends; min > max
  renders unavailable; `from` without `cheapest-purchasable` renders
  no "From" text; range with a reference renders no chip.
- **A11 Layout.** At 320px, 390×844, and 1440×900, with amount
  `123456789` poisha plus reference and chip: no horizontal overflow,
  amount on one line at role size, reading order preserved when
  wrapped. At 200% text scale, no overlap and no truncated amount.
- **A12 Accessible names.** Aria snapshots match section 10 templates
  for: card with discount, detail with save + delivery + tax, pending
  delivery, unavailable, changed up, EMI extra-cost, EMI zero. No
  `role="text"`, no `aria-label` on static spans, taka glyph
  `aria-hidden` in every amount.
- **A13 Forced-colors and motion.** Under forced-colors emulation the
  chip has a visible border and `CanvasText` text; strikethrough is
  present on `mrp`/`previous`; no element uses
  `forced-color-adjust: none`. With reduced motion emulated, a price
  patch produces no animation (computed `animation-name: none` and
  `transition-duration: 0s` throughout the block — true in all modes).
- **A14 Contrast matrix.** Chip text/background and save-line text on
  `--bz-surface` and `--bz-surface-muted` are in the CI contrast
  matrix for light and dark at 4.5:1 or better, using canonical token
  values only; the shipped light soft-sale pair (or interim solid
  pair, section 6.3) is recorded in the release notes.
- **A15 RTL.** In `dir="rtl"`, amount internal order is unchanged
  (glyph before figures), block aligns inline-start, summary amount
  sits at inline-end with sign slot adjacent to figures.
- **A16 Bangla review.** All Bangla templates shipped have a recorded
  native-speaker review; unreviewed strings do not ship (the component
  falls back to the host's English copy table rather than guessing).

## 15. Conflicts and the side taken

1. **Chip fill: solid sale vs soft tint.** Typography 7.2 specifies
   the card chip as sale fill with on-sale text; badges-chips 4.3
   specifies the soft sale pair and reserves solid sale for count
   badges, under the 5%-of-viewport sale budget. **Side taken:
   badges-chips (soft pair).** A grid of solid brick chips would blow
   the sale-area budget and out-shout the price; the soft pair keeps
   the price dominant. Interim solid fallback only if the light soft
   pair is missing from canonical tokens at apply time (section 6.3).
2. **Light-theme soft sale tokens missing.** `colour-dark-cvd.md`
   canonically defines `--bz-sale-soft` / `--bz-sale-text`;
   `colour-light.md` does not list them, while badges-chips prints
   light values (interface illustration only per the canonical-source
   ruling). **Side taken: token names from badges-chips/dark, values
   owed by seat 85.** This spec invents no hex.
3. **Chip copy: `-23%` vs `23% off`.** Typography 7.4 writes `-23%`;
   badges-chips 4.3 writes `23% off`. **Side taken: `23% off`.** The
   word carries the meaning for first-time buyers and matches the
   accessible name; a bare signed percent beside a struck figure is
   the pattern this redesign exists to retire.
4. **Strikethrough on `previous`.** Typography 7.2's card row says
   reference "struck only if MRP"; colour-light describes was-price as
   muted with strikethrough; Phase 1 says MRP struck and labelled,
   previous as was-price, lowest-30d not struck. **Side taken:
   strikethrough on `mrp` and `previous`, never on `lowest-30d`.**
   A dated was-price struck through is the universally read form, and
   the date label is what separates it from the banned evergreen
   was-price; the lowest-30d basis must stay unstruck because it
   substantiates the live claim.
5. **Discount digits in Bangla mode.** Badges-chips section 9 keeps
   badge/discount digits Latin tabular; typography 7.4 follows the
   selected numeral system. **Side taken: typography (digits follow
   `numerals`).** The chip sits inside the price row; mixed digit
   systems in one row undermine the exactness the row exists to
   convey. Count badges on chrome are unaffected by this ruling.
6. **Detail percent threshold.** Phase 1 suppresses the card chip
   below 5% and is silent on a detail floor. **Side taken: detail
   save amount always shows when positive; percent joins at floored
   1% or above; floored 0% never prints.** Detail is where the buyer
   verifies; withholding an exact save amount there would be its own
   dishonesty.
7. **Lowest-30d line when no discount exists.** Phase 1 does not say
   whether the basis line shows when current price is at/above the
   30-day low. **Side taken: suppressed on card/bar, shown labelled
   and uncoloured on detail** (section 3 rule 5). Hiding a lower
   recent price on the detail page misleads by omission; showing it
   on every card is noise that reads as a claim.
8. **Existing component API.** The shipped `price-tag.js` accepts
   float taka, an unlabelled old price, a free-text currency, a size
   prop, and `role="text"`. All five contradict Phase 1 law. **Side
   taken: Phase 1, as a breaking change with migration table**
   (section 11.2); no compatibility shim, per the API ruling.
