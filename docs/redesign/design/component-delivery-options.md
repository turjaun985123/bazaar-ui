# BazaarUI redesign — component spec: `bz-delivery-options`

Designer seat 55 of 100, Phase 2. Design specification only; no product
code is authorised by this file. Phase 3 appliers implement it inside the
existing single file `components/delivery-options.js`, zero dependencies,
no build step, custom inline SVG only where an icon key is named, zero
emoji.

Binding inputs, in precedence order:

1. `docs/redesign/design-integration.md` — coordinator rulings (canonical
   colour token names and values win; token-name drift is reconciled by
   seat 85 / audit seat 97; checkout two columns at container 900).
2. `docs/redesign/research-integration.md` — Phase 1 law, in particular:
   delivery-options directive (absolute ETA dates, zone label, cutoff,
   COD per method, pickup distance/hours, disabled with reason, icon
   tiles, never default missing price to Free); delivery zones
   (host-resolved tiers metro/suburb/sadar/upazila/remote, service level
   incl. pickup-only/no-service, charge states pending/range/exact/free,
   zone change announced, Eid/monsoon disruption records scoped by
   zone); checkout (per-seller parcels/fees explicit); COD trust
   (risk-tiered advance, split amounts lead, inspection rights stated
   exactly, refund terms attached to any advance); taka (integer poisha,
   lakh grouping, symbol prefix no space); honesty rules (no invented
   deadlines, prices, ETAs; disabled options visible with reasons);
   keyboard law (delivery radiogroup roving plus Home/End, disabled
   focusable with reason, arrows move and Space/Enter commits where
   selection changes money); API grammar (no data defaults, controlled,
   integer poisha, form association for form components).
3. Foundation and sibling specs: `inputs.md` section 5.5 (radio card
   variant: whole card is the label, three selected cues, disabled
   option visible with reason line, focusable-disabled where the reason
   must be keyboard-discoverable) and sections 1, 4, 7, 8 (tokens,
   states, forced-colors, error summary); `component-price-summary.md`
   sections 2, 4.2, 5, 12 (money grammar, per-parcel delivery row states
   pending/exact/range/free/pickup, pending never Free, COD split);
   `component-free-delivery-progress.md` sections 0, 3.4, 3.5, 4
   (zone pair, zone-unknown handling, multi-parcel never aggregates,
   integer poisha); `colour-light.md` + `colour-dark-cvd.md` (canonical
   token names; COD calm primary-soft; price always text colour);
   `focus-forced-colors.md`; `motion.md`; `typography.md`; icon specs
   (keys only here).

Where this spec names a colour it names a token only. No hex value in
this file is normative; appliers take values from the canonical colour
tables through the per-component alias block.

---

## 0. The honesty law (central, non-negotiable)

`bz-delivery-options` is where a buyer chooses how one parcel travels,
what that choice costs, when it arrives, and whether cash on delivery
survives the choice. It is the surface where drip pricing, invented
"Free", vague ETAs, and silent COD withdrawal would live if they could.
The design goal is to make each of those unrepresentable through the
API. A claim renders only when the structured host data substantiating
it is present and valid; absent or invalid data degrades toward saying
less, never toward a cheaper, faster, or more available option.

1. **No data defaults, ever.** No default option list, no default fee,
   no default ETA, no default zone, no default COD availability. The
   current component's built-in Standard ৳60 / Express ৳150 / Pickup
   Free list is deleted (section 13.5). Absent options render the
   empty/unavailable state (section 9), never a demo choice.
2. **Pending is never Free and never zero.** A fee whose amount is not
   yet known renders named pending words with no figure. The word
   "Free" renders only with its reason in the same card. An exact
   amount of 0 poisha is invalid data, not free delivery.
3. **Zone fees are host-resolved; the component holds no zone table.**
   It never maps an address, district, or postcode to a zone, never
   infers a tier, and never prices an option. Every fee arrives already
   resolved for the stated zone, or as range/pending while the zone is
   unresolved (section 3).
4. **ETA honesty: absolute dates only.** Arrival renders as calendar
   dates ("Arrives Thu 8 Jan 2026", "Arrives Thu 8 – Sat 10 Jan 2026").
   Relative words ("tomorrow", "in 2–4 days", "within 24 hours") never
   render alone and never substitute for a date; a relative gloss may
   accompany the absolute date only when the host supplies a `now`
   instant that makes it verifiably true at render time (section 4).
5. **Disabled options stay visible with reasons.** An option the buyer
   cannot choose for this parcel, zone, or moment remains in the list,
   focusable, with a closed-vocabulary reason in words. Hiding a
   cheaper or faster option that exists but is unavailable is a false
   claim about the choice set.
6. **COD availability is per zone and per method, stated on the card.**
   Choosing a method must never silently withdraw cash on delivery or
   silently introduce an advance. Available, advance-required,
   unavailable, and unknown are four distinct rendered states; unknown
   never renders as available and never renders as silence.
7. **Per-parcel truth.** One instance chooses the method for exactly
   one parcel (section 2). Fees, ETAs, and COD states are never pooled,
   averaged, or summed across parcels inside this component; the
   ledger total belongs to `bz-price-summary`.
8. **No urgency theatre.** No countdown to cutoff, no "order in the
   next X" timer, no pulsing express card, no stock-style scarcity on
   delivery capacity unless the host supplies an exact remaining count
   with its scope (section 5.4). A cutoff is a date and time, stated
   once, in the same tone at 6 hours remaining as at 6 minutes.

The component is controlled. It holds no order state, fetches nothing,
reads no clock of its own (host `now` only, section 4.4), persists
nothing, and never mutates its own data attributes. The host owns zone
resolution, pricing, ETA computation, COD policy, and every gate.

## 1. Purpose and placement

One job: for one parcel, present the real choice set of delivery
methods with, on each card, the fee state for the buyer's zone, the
absolute arrival date or range, the cutoff that date depends on, COD
availability for that method in that zone, and — for pickup — the real
points the buyer can collect from. Then report the buyer's choice as
an intent; the host confirms by updating `value`.

Permitted surfaces: checkout delivery section (one instance per
parcel, stacked in parcel order), cart page delivery estimate section
where the host can substantiate zone and fees, and order-amendment
flows before dispatch. Read-only variant (section 9.11) serves order
confirmation and tracking detail, showing the chosen method as recorded
fact.

Banned surfaces: product cards and discovery rails (no parcel, no zone,
no substantiable fee — the card delivery line is governed by
`badges-chips.md` 4.12 and the price-tag spec), header, promo banners,
and any surface where selecting would not change a real order. The
component never appears twice for the same parcel on one surface.

Placement inside checkout: inside the delivery section, after the
address/zone summary it depends on, above `bz-price-summary`. It never
sticks, never overlays, and adds no sticky bar of its own; the host
place-order bar carries the amount per `buttons.md`.

## 2. Parcel model: one instance, one parcel

Multi-seller carts ship as multiple parcels with separate fees and
ETAs. This component models exactly one parcel's choice:

- `parcel-id` (stable, unlocalised) identifies the parcel in every
  event payload. `parcel-label` (host display text, e.g. seller name
  plus item count) heads the group when more than one parcel exists.
- The host composes one instance per parcel, in the same order as the
  parcel list and the `bz-price-summary` parcel rows, so card, ledger
  row, and line items correspond by position and by `parcel-id`.
- There is no `parcels` array property and no aggregate fee, aggregate
  ETA, or "same method for all parcels" shortcut inside the component.
  A host shortcut that applies one method to several parcels is host
  composition: it sets each instance's `value` and each instance
  validates that value against its own options, so a method that does
  not exist for parcel 2 surfaces as that parcel's invalidated state
  (section 9.9), never as a silent substitution.
- A single-parcel checkout renders no parcel heading unless
  `parcel-label` carries information (seller name, item count); a bare
  "Parcel 1 of 1" never renders, matching price-summary section 3.
- Digital-only or no-shipment parcels: the host omits the component.
  There is no "no delivery needed" fake option card.

## 3. Zone model and fee states

### 3.1 Zone declaration (required)

Zone is host-resolved from the delivery address (address-form emits
`bz-address-change`; the host resolves; this component renders the
verdict). Attributes:

| Attribute | Type | Notes |
|---|---|---|
| `zone-state` | enum `known \| unknown \| unserviceable \| pickup-only` | required; absent renders unavailable (section 9.3), never an assumed zone |
| `zone-tier` | enum `metro \| suburb \| sadar \| upazila \| remote` | required when `known`/`pickup-only`; closed Phase 1 tiers |
| `zone-label` | string | required when `known`/`pickup-only`; host words ("Inside Dhaka", "Chattogram sadar"); the buyer-facing name of the zone their fee was priced for |
| `zone-id` | string | stable unlocalised identity, echoed in events; never displayed |
| `previous-zone-label` | string | zone-change was/now (section 8) |

Rules:

- The zone strip (section 6.2) always names the zone the fees belong
  to. A fee without a named zone is an unlabelled charge and does not
  render as exact.
- `unknown`: the buyer has not given an address, or the host cannot
  resolve one yet. Fees degrade per section 3.3; the strip invites the
  address ("Delivery charges depend on your zone. Add your address to
  see exact charges.") with an optional host link (`address-href`,
  allowlisted URL). Options remain visible so the buyer sees the
  method set; none may claim an exact fee without the uniform
  attestation below.
- `unserviceable`: no home delivery to this address. Home-delivery
  options render disabled with reason `zone-unserviceable`; pickup
  options, if any, remain choosable. If no option is choosable the
  group renders the no-service state (section 9.7) with recovery
  (change address link / host slot), never an empty list.
- `pickup-only`: service level where the courier serves the zone only
  through pickup points. Home options disabled with reason
  `zone-unserviceable` and detail naming pickup-only service; the
  strip says so in words ("Home delivery is not available in
  {zoneLabel}. Pickup is available.").
- The component never displays a zone it was not given: no IP guess,
  no district-name lookup, no "Dhaka" default.

### 3.2 Fee states (per option, closed)

Identical state machine to price-summary section 4.2, extended with
the zone attestation:

| `feeState` | Required data | Card renders |
|---|---|---|
| `exact` | `amountPoisha` > 0 | amount, tabular, inline-end |
| `range` | `minPoisha`, `maxPoisha`, 0 < min < max | `৳60 – ৳120`, qualifier "Final charge by zone" (or host `rangeReason`) |
| `pending` | `pendingReason` enum | pending words, no figure |
| `free` | `freeReason` non-empty string | the word "Free" plus the reason |

- `pendingReason` closed enum, shared with price-summary:
  `address-needed` ("Calculated after delivery address"),
  `zone-unresolved` ("Calculated once delivery zone is confirmed"),
  `method-unselected` (not used on a card; reserved for ledger rows),
  `seller-confirming` ("Seller confirming delivery charge"),
  `weight-confirming` ("Calculated after parcel weight is confirmed").
  Absent/invalid reason renders the generic "Calculated at checkout" —
  still pending words, never silence, never a figure.
- Degradation is one-way toward pending: `exact` without a valid
  positive amount, `free` without a reason, `range` with invalid or
  inverted ends, `exact` 0 — all degrade to `pending` with the generic
  reason. No combination renders "Free" or ৳0 without substantiation.
- A `range` is information, not a summable figure. The card never
  shows a midpoint, "from ৳60" alone (the cheap end without the dear
  end is drip pricing), or a struck-through dear end. Both ends, same
  size, same weight, symbol on both ends.
- Free-delivery threshold qualification arrives here as `free` with
  its reason ("Free delivery on this parcel — order over ৳999",
  scope and mechanism named, per free-delivery-progress section 0.9).
  This component renders no progress bar and no remaining amount; that
  claim belongs to `bz-free-delivery-progress` alone.
- A fee that a coupon waives arrives as `free` with the coupon named
  in `freeReason` ("Free delivery with code EIDFREE, standard
  delivery"). The component never applies coupons itself.

### 3.3 Zone-unknown fee discipline

When `zone-state="unknown"`:

- `range` and `pending` render as supplied. Range is the honest form
  of zone-varying pricing before an address exists.
- `exact` and `free` render only when the option carries
  `feeScope: "zone-uniform"` — the host's explicit attestation that
  this fee (or free offer) is identical in every zone it serves,
  mirroring free-delivery-progress `unknown-uniform`. Without the
  attestation, exact/free degrade to `pending` with reason
  `address-needed`. The component never assumes uniformity from a
  single number, and never shows the cheapest zone's fee as the fee.
- COD states degrade likewise (section 7.3): zone-varying COD cannot
  claim `available` while the zone is unknown without the same
  attestation (`codScope: "zone-uniform"`).

### 3.4 Money grammar

Replicated from price-summary section 2 / price-tag section 2, not
re-decided:

- Every money value is an integer count of poisha, `-poisha` suffix in
  attributes, `Poisha` suffix in structured fields. Valid syntax
  `^(0|[1-9][0-9]*)$`, safe integer. Floats, negatives, separators,
  Bengali digits in machine data: invalid, treated as absent.
- Lakh grouping always (last three, then twos; `12,34,567`), fixed
  algorithm independent of page locale; `en-BD` grouping banned.
  Symbol prefix, no space, taka glyph in its own `aria-hidden` span at
  0.82em (floor 0.6875rem), `margin-inline-end: 0.06em`.
- Whole taka no decimals; non-zero poisha exactly two. Column rule:
  if any fee in the option list carries poisha, every fee in the list
  shows two decimals, so cards align as a column. Range ends follow
  the same rule pairwise with the column.
- No compact money. Amounts never wrap, truncate, shrink, or
  ellipsise; labels wrap around them. Tabular numerals everywhere.
- Fee amount colour is `--bz-text`, weight 600, never sale colour,
  never success green — money is not a status. "Free" is
  `--bz-success-text` weight 600 with `check-disc` icon and the reason
  in `--bz-text-muted`; the reason is part of the claim, not a
  footnote, and renders at the disclosure floor (13px, never below
  12px Latin / 13px Bangla).

## 4. ETA and cutoff honesty

### 4.1 ETA model (per option)

```text
eta: {
  state: known | pending | unavailable,
  earliestDate?: "YYYY-MM-DD",   // Asia/Dhaka calendar date
  latestDate?: "YYYY-MM-DD",     // >= earliestDate; absent = single date
  pendingReason?: address-needed | seller-confirming | zone-unresolved,
  unavailableReason?: string     // host words, required when unavailable
}
```

- `known` renders absolute dates only: single date "Arrives Thu 8 Jan
  2026"; range "Arrives Thu 8 – Sat 10 Jan 2026" (month/year stated
  once when shared, repeated when the range crosses a month or year:
  "Arrives Tue 30 Dec 2025 – Fri 2 Jan 2026"). Weekday is derived from
  the calendar date by the component — derivation from a supplied date
  is formatting, not invention — and must be correct in Asia/Dhaka.
- Year is always shown unless the host supplies `now` (section 4.4)
  and the date falls in the same calendar year as `now` in Asia/Dhaka,
  in which case the year may drop. Without `now`, the year always
  renders: the component reads no clock and cannot know what "this
  year" is.
- `latestDate` before `earliestDate`, malformed dates, or `known`
  without `earliestDate` degrade to `pending` with the generic line
  "Arrival date confirmed after address" — never a repaired guess,
  never the option hidden.
- `pending` renders its reason line in place of a date. `unavailable`
  renders the host reason ("Arrival dates open after Eid holidays").
  An option with pending/unavailable ETA remains selectable unless the
  host also disables it with a reason (section 5); unknown arrival is
  disclosed, not punished by removal.
- Dispatch claims are separate from arrival: optional
  `dispatchDate` renders "Ships Wed 7 Jan 2026" on its own line only
  when supplied. "Ships in 24 hours" and similar durations never
  render; a duration the buyer must add to an unstated start is not a
  date.
- Delivery window within the day (optional `windowLabel`, host words,
  e.g. "9am – 1pm") renders after the date ("Arrives Thu 8 Jan 2026,
  9am – 1pm") only when supplied. The component never invents a
  window from the method kind.

### 4.2 Cutoff

- Optional `cutoffAt`: offset-bearing ISO datetime
  (`2026-01-06T16:00:00+06:00`). Renders "Order by Tue 6 Jan 2026,
  4:00pm" in Asia/Dhaka beside the ETA it conditions. A cutoff without
  an offset is invalid and does not render.
- The cutoff conditions the ETA; the pair is host-computed. The
  component never recomputes the ETA when a cutoff passes, never
  extends a cutoff, and never restarts one. If `now` is supplied and
  is past `cutoffAt` while the host still presents that ETA, the card
  renders the ETA with a warning line ("Order-by time for this date
  has passed — arrival date to be reconfirmed") and the option is
  treated as ETA-pending for announcement purposes; the host is
  expected to supply the next date or disable with reason
  `cutoff-passed`. Presenting a passed cutoff as live is banned.
- No countdown, no "only X hours left", no colour escalation as the
  cutoff nears. The line is identical in tone and styling at any
  distance from the cutoff. This is the flash-sale urgency ethics
  ruling applied to delivery: a deadline is a factual claim with an
  absolute end shown, never a pressure device.

### 4.3 Disruption records

Optional `disruption` on the host element, scoped by the host to this
zone (Eid, monsoon, strike, weather, other):

```text
disruption: { kind, label, detail?, startsDate?, endsDate? }
```

Renders one banner above the option list (section 6.2): icon
`warning-triangle`, label, detail, absolute date range when supplied
("Deliveries in Barishal sadar may take 2 extra days, Thu 8 – Sun 11
Jan 2026"). ETAs on cards remain the host's already-adjusted dates;
the banner explains them, it does not adjust them. A disruption never
hides options, never disables by itself (disabling is per-option with
reason `disruption`), and never renders without a host label — the
component holds no holiday calendar and invents no Eid dates.

### 4.4 Host clock (`now`)

Optional `now` attribute: offset-bearing ISO datetime, the host's
server time at render. It exists for exactly three formatting
decisions: year omission (4.1), relative gloss (below), and passed-
cutoff detection (4.2). It never drives a timer, tick, or re-render.

Relative gloss: when `now` is supplied, a known ETA may carry a gloss
after the absolute date — "Arrives Thu 8 Jan, tomorrow" /
"Arrives Sat 10 Jan, in 3 days" — computed from calendar dates in
Asia/Dhaka. The gloss is subordinate: smaller or same size, muted,
always after the date, dropped entirely if it would be wrong at any
point in the Asia/Dhaka day. Hosts that cannot supply a fresh `now`
get dates only, which is always sufficient.

## 5. Options: kinds, disabled reasons, capacity

### 5.1 Option record

```text
option: {
  value: string,              // stable, unlocalised identity
  kind: standard | express | same-day | scheduled | pickup |
        seller-delivery | other,
  label: string,              // host display text, required
  description?: string,       // host words, one line, optional
  icon?: string,              // icon KEY from allowlist (6.4)
  feeState, amountPoisha?, minPoisha?, maxPoisha?,
  freeReason?, pendingReason?, rangeReason?, feeScope?,
  eta: { ... },               // section 4.1
  cutoffAt?, dispatchDate?, windowLabel?,
  cod: { ... },               // section 7
  disabled?: boolean,
  disabledReason?: enum,      // required when disabled
  disabledDetail?: string,    // host words refining the reason
  capacityRemaining?: int, capacityScope?: string,
  pickupPoints?: [ ... ],     // kind pickup only, section 6.5
  previousFee?: { feeState, amountPoisha?, freeReason? },
  previousEta?: { earliestDate, latestDate? }
}
```

- `label` is host text, rendered as text, bidi-isolated. Kind never
  generates a label: a `same-day` kind with no label is malformed, not
  "Same-day delivery" by default. `other` requires a label like every
  kind; there is no generic fallback label.
- Host order is display order. The component never re-sorts by fee,
  ETA, or kind — sorting cheapest-first by default would bury the
  host's service design and, with pending/range fees, would require
  inventing an order among unknowns. A "Recommended" or "Fastest" /
  "Cheapest" marker renders only as host `description` text or the
  `badgeLabel` field with its basis in the same words ("Fastest —
  arrives Thu 8 Jan"); bare superlative badges are banned, and at most
  one option per group may carry a badge (badge stacking ban).
- Duplicate `value`, missing label, unknown kind: the malformed option
  renders as a disabled card with reason `unavailable` and generic
  label from the catalog ("Delivery option unavailable") only when it
  has a value to key on; a record without a value invalidates the
  whole group to the error state (section 9.4). A partial choice set
  that silently drops a method understates the buyer's options;
  identity collision is a data failure, not a rendering choice.

### 5.2 Disabled options: visible, focusable, reasoned

- Disabled options render in place, in host order, at full card
  geometry. They are never removed, collapsed behind "show more", or
  moved to the end.
- `disabledReason` closed enum with catalog copy:
  `zone-unserviceable` ("Not available for delivery to {zoneLabel}"),
  `cutoff-passed` ("Order-by time has passed for today"),
  `capacity-full` ("Fully booked for the selected date"),
  `item-restricted` ("Not available for an item in this parcel"),
  `weight-limit` ("Parcel is over this method's weight limit"),
  `address-incomplete` ("Add your full address to use this method"),
  `disruption` ("Paused in your zone — see notice above"),
  `seller-unavailable` ("Seller is not offering this method now"),
  `pickup-closed` ("Pickup point is closed on the selected date"),
  `other` (requires `disabledDetail` host words; without them the
  generic "Not available for this order" renders — still a reason,
  never silence).
- Fee and ETA on a disabled card render as supplied when known: the
  buyer is entitled to see what the unavailable method would have cost
  and when it would have arrived. A disabled card never shows a fee
  the host did not substantiate (section 3 rules apply unchanged).
- Interaction: disabled cards are focusable (`aria-disabled="true"`,
  included in roving order, section 10), selection is refused, and the
  refusal announces the reason once (polite). They are never native
  `disabled`, which would remove the reason from keyboard reach —
  the inputs.md 5.5 focusable-disabled branch, chosen here because
  every disabled reason in this component is buyer-actionable
  information (change address, order earlier tomorrow, choose pickup).
- Visual: card fill `--bz-surface-muted`, border `--bz-border`, label
  and fee `--bz-text-muted` (held at 3:1 minimum per inputs.md 4.4),
  reason line `--bz-text` at 13px with icon `info-circle` — the reason
  is the most important text on a disabled card and is never the most
  faded. No strikethrough on label or fee; no reduced opacity on the
  whole card (opacity fades the reason with the rest).

### 5.3 Selection and default

- Controlled: `value` attribute/property names the selected option.
  The component never selects on its own, never reflects a click into
  its own `value`, and never caches a previous selection across data
  patches.
- No default selection. The host may set an initial `value` only when
  it is the buyer's previous explicit choice, a deep link, or the
  single choosable option; a host-preselected cheapest/express default
  that the buyer must notice and undo is a dark pattern this spec
  refuses to model — fixtures must not demonstrate it. When exactly
  one option is choosable, the host still sets `value`; the component
  renders it selected only because the host said so.
- `required` (boolean): when present and nothing is selected at a
  submit attempt, the host sets `error` with catalog copy ("Choose a
  delivery method for this parcel") per inputs.md section 8; the
  component renders the error row under the group and joins the host
  error summary with identical wording. Error never renders on first
  paint merely because nothing is selected yet.

### 5.4 Capacity honesty

`capacityRemaining` (exact non-negative integer) plus `capacityScope`
(host words, e.g. "express slots for Thu 8 Jan") may render one line:
"3 express slots left for Thu 8 Jan". Rules: exact count only, scope
mandatory (a count without its scope is scarcity theatre), zero
remaining must arrive as disabled `capacity-full`, not as "0 left"
beside a selectable card. Vague forms ("few slots left", "selling
fast") have no field to live in and are validator-banned in fixtures.
The line uses `--bz-text-muted`, never warning colour: capacity is a
fact, not an alarm, until it is zero and the reason line carries it.

## 6. Anatomy and geometry

### 6.1 Structure and reading order

DOM order is reading order is visual order, every variant, every
direction:

```text
bz-delivery-options
  [group heading: parcel label / "Delivery method"]      (legend)
  [zone strip: pin icon, zone label or unknown line]     (6.2)
  [disruption banner]                                    (4.3, if any)
  [option card 1]                                        (6.3)
    (radio) [icon tile] label            fee / Free / pending
                        ETA line
                        cutoff / dispatch / window line
                        COD line                          (section 7)
                        reason / capacity / was-now lines
    [pickup point list]                                  (6.5, pickup only)
  [option card 2 ...]
  [group error row]                                      (5.3, if error)
  [host slot: recovery / help link]                      (named slot)
```

### 6.2 Zone strip and disruption banner

- Zone strip: one row, min-height 44px when it carries the address
  link, else text row. Icon key `pin` at 18px, `--bz-primary-text`.
  Known: "Delivery to {zoneLabel}" plus tier word only when the host
  label does not already carry it (host label is authoritative; the
  component does not append "(metro)" to a label that says "Inside
  Dhaka"). Unknown: the section 3.1 invitation plus optional link
  "Add address" (44px target, real anchor, allowlisted href).
  Pickup-only/unserviceable: the section 3.1 sentences.
- Strip text 14px/500 `--bz-text`; secondary clause 13px
  `--bz-text-muted`. Background `--bz-primary-soft` when known (COD-
  calm family: zone is context, not status), `--bz-surface-inset`
  when unknown, `--bz-warning-tint` when unserviceable/pickup-only.
  Radius `--bz-radius-md` (12px), padding 10px block / 12px inline,
  margin-block-end `--bz-space-5` (12px).
- Disruption banner: `--bz-warning-tint` fill, 1px
  `--bz-warning-text` edge, radius 12px, padding 12px, icon
  `warning-triangle` 20px `--bz-warning-text`, label 14px/600
  `--bz-text`, detail 13px `--bz-text`. Margin-block-end 12px. One
  banner maximum; multiple disruptions are host-merged into one record
  or the host composes `bz-alert` above the component.

### 6.3 Option card geometry (exact)

Card variant of inputs.md 5.5, sized for money and dates:

| Element | Value |
|---|---|
| Card padding | 14px block, 16px inline (12px inline below container 360) |
| Card radius | `--bz-radius-md` (12px) |
| Card border, rest | 1.5px solid `--bz-border-strong` |
| Card background, rest | `--bz-surface` |
| Card gap in list | `--bz-space-4` (8px) |
| Card min-block-size | 72px (whole card is the touch target; floor 44px is exceeded by construction) |
| Grid | `auto auto 1fr auto`: radio, icon tile, text column, fee column; column-gap 12px (10px below 360) |
| Radio drawn circle | 22x22px, border 1.5px `--bz-border-strong`, `--bz-surface` fill; checked: border `--bz-primary` 2px-equivalent (inset shadow, no layout shift), inner dot 10px `--bz-primary` |
| Icon tile | 40x40px (36x36 below container 360), radius 12px, `--bz-surface-inset` fill, icon 22px `--bz-primary-text`; selected: `--bz-primary-soft` fill |
| Label | 15px / 600 / line-height 1.35 Latin, 1.55 Bangla, `--bz-text` |
| Description | 13px / 400 / 1.45 (1.6 Bangla), `--bz-text-muted` |
| ETA line | 14px / 500, `--bz-text`; date tabular; margin-block-start 4px |
| Cutoff/dispatch/window line | 13px / 400, `--bz-text-muted` |
| COD line | 13px / 500, section 7.2; margin-block-start 6px |
| Reason/capacity/was-now line | 13px / 400; reason `--bz-text`, others `--bz-text-muted`; margin-block-start 6px |
| Fee column | inline-end, `text-align: end`, min-inline-size 72px, fee 16px / 600 tabular `--bz-text`; range 15px / 600; pending words 13px / 500 `--bz-text-muted`, max-inline-size 128px, wraps, never truncates |
| Free reason | under fee, 12.5px rendered 13px, `--bz-text-muted`, max-inline-size 160px, wraps |

Selected card, three cues minimum (inputs.md 5.5): border
`--bz-primary` at 2px-equivalent via inset shadow over the 1.5px
border (no layout shift), `--bz-primary-soft` tint fill, filled radio
dot. Plus label weight stays 600 in both states (weight change on
selection would reflow the column; the three cues suffice). Selected
is never tint alone, never border alone.

Hover (fine pointers only): border mixes toward `--bz-text` (literal
alias value, per inputs.md 4.2); no background change, no shadow, no
lift. Active/pressed: no scale, no translate — a money choice does not
bounce. Focus: double ring per focus spec (2px `--bz-focus-inner`,
3px `--bz-focus-ring`, 5px footprint) around the card, `scroll-margin`
clearing sticky chrome via the published sticky tokens.

Fee column alignment: fees across cards share the inline-end edge and
the column-decimals rule (3.4), so the buyer compares a column, not
scattered figures. Pending words occupy the same column; a pending
card never leaves the column empty (an empty column reads as zero).

### 6.4 Icon keys

Keys only, from the manifest, always `aria-hidden` and paired with
text; unknown key falls back to the generic icon per the icon
contract; hosts never pass raw SVG or emoji. Default key by kind when
`icon` is absent (presentational default, permitted): `standard` and
`seller-delivery` -> `truck`; `express` and `same-day` -> `clock`;
`scheduled` -> `calendar`; `pickup` -> `store`; `other` -> `box`.
Host `icon` override allowlist: `truck`, `clock`, `calendar`,
`store`, `box`, `pin`, `home`. Fixed keys elsewhere: zone strip
`pin`, disruption `warning-triangle`, free fee `check-disc`, COD
available `pay-cod`, COD advance `cash-note`, COD unavailable
`info-circle`, disabled reason `info-circle`, pickup distance `pin`,
pickup hours `clock`. `percent` and `tag` are banned here as in the
ledger. No icon is load-bearing: remove every icon and every claim
survives in words.

### 6.5 Pickup points

A `pickup` option carries `pickupPoints` (1..n). Pickup is a method
with a place; the place choice is part of the choice, not an
afterthought at payment.

```text
pickupPoint: {
  id: string,                 // stable, unlocalised
  label: string,              // host name, required
  addressLabel?: string,      // host words (area, road, landmark)
  distanceMeters?: int,       // exact, host-computed
  distanceBasis?: road | straight-line,
  hoursLabel?: string,        // host words ("Open 9am – 9pm, Sat – Thu")
  readyDate?: "YYYY-MM-DD",   // collection-ready date, absolute
  holdDays?: int,             // exact days held after ready date
  idRequired?: boolean,       // host-attested; absent = no claim
  feeState/amountPoisha/...   // per-point fee override, same states
  disabled?, disabledReason?, disabledDetail?
}
```

Rendering:

- The pickup card shows method label, fee (option-level, or
  "by pickup point" pending words when fees vary per point and no
  point is chosen yet), ETA line from `readyDate` of the chosen point
  or the option ETA, and the COD line (section 7; COD at pickup is a
  real state, not assumed).
- Point list renders inside the card, below the COD line, expanded
  when the pickup option is selected; collapsed (but present in DOM,
  `hidden`) otherwise. Selecting pickup reveals the list without
  moving focus; the list is the next tab stop after the card.
- Each point is a nested radio row: drawn radio 20px, label 14px/600,
  address 13px muted, meta line 13px: distance, hours, ready date,
  hold, ID requirement — each clause only when its data is present.
  Row min-height 48px, padding 10px block / 12px inline, radius 12px,
  border 1px `--bz-border`, selected border `--bz-primary`
  2px-equivalent plus `--bz-primary-soft` fill plus filled dot.
  Gap 8px. The nested group is its own radiogroup with its own roving
  stop (section 10); it is not part of the method group's arrow order.
- Distance: exact host metres formatted `850 m` below 1000, else
  kilometres with one decimal from exact metres (`2.4 km`); basis
  stated when `straight-line` ("2.4 km away, straight line"), road
  distance unqualified. Absent distance renders no distance clause —
  never an estimate, never "nearby" as a claim. The component never
  sorts points by distance; host order is display order (a host that
  sorts by distance says so in the list heading it supplies via
  `pickupListLabel`, e.g. "Pickup points, nearest first").
- Hours are host words rendered verbatim; the component holds no
  opening-hours logic and never derives "Open now" without host
  attestation (`openNow: true` may add the words "Open now" before
  the hours; absent/false adds nothing — "Closed now" renders only
  as a disabled reason, not as ambient text).
- `readyDate` renders absolute ("Ready to collect Thu 8 Jan 2026");
  `holdDays` renders exact ("Held for 3 days after that" — the last
  collection date, when the host supplies `holdUntilDate`, is
  preferred and renders instead: "Collect by Sun 11 Jan 2026").
  `idRequired: true` renders "Bring photo ID"; `false` renders
  nothing (absence of a requirement is not a claim worth a line);
  absent renders nothing.
- Disabled points stay visible, focusable, reasoned (`capacity-full`
  "Storage full at this point", `pickup-closed`, `other` + detail),
  same discipline as disabled options. A pickup option whose every
  point is disabled must itself arrive disabled with reason
  `pickup-closed`; if it arrives selectable, selecting it shows the
  list with all reasons and the group error state on submit — the
  component never auto-selects a different method to rescue the host.
- Single point: no nested radios; the point renders as a detail block
  (label, address, meta) inside the card, always visible when the
  card is selected, and `pickupPointId` in events is that point's id.
  One real place is still named — "Pickup Point" alone, the current
  component's demo label, is not a place.
- Per-point fee: when points carry differing fees, each point row
  shows its fee state at inline-end (same grammar, 14px/600); the
  card fee column shows the chosen point's fee once chosen, pending
  words ("By pickup point") before. Identical fees live on the option
  only; rows then show no fee column. Free pickup requires its reason
  like any free fee ("Free — collect from seller's shop"); pickup is
  never free by kind.

## 7. COD availability per zone and method

### 7.1 COD record (per option)

```text
cod: {
  state: available | advance-required | unavailable | unknown |
         not-applicable,
  advancePoisha?: money,        // exact, > 0, when advance-required
  advanceKind?: delivery-charge | fixed,
  advanceReason?: string,       // host words, required with advance
  refundTerms?: string,         // host words, required with advance
  feeState?: exact | free | pending,   // COD fee, distinct from delivery fee
  feePoisha?: money, feeFreeReason?: string,
  unavailableReason?: enum,     // required when unavailable
  unavailableDetail?: string,
  inspectionTerms?: string,     // host words; absent = no claim
  codScope?: zone-uniform
}
```

COD is resolved by the host for this zone and this method: the same
method may be `available` in metro and `advance-required` (delivery-
charge advance outside Dhaka, per COD trust research) in upazila, and
`unavailable` for a high-value parcel anywhere. The component renders
the verdict; it holds no COD policy, no value threshold, no zone rule.

### 7.2 Card rendering

Every card carries its COD line — the buyer compares methods partly on
COD, so the fact belongs on the card before selection, not revealed
after it. One line, 13px/500, icon 16px:

| State | Line |
|---|---|
| `available` | `pay-cod` icon, "Cash on delivery available", `--bz-primary-text` on `--bz-primary-soft` pill-less line (calm primary-soft family; no success green, COD is not a reward) |
| `advance-required` | `cash-note` icon, "Cash on delivery with ৳{advance} paid in advance", `--bz-text`; reason and refund terms in the expanded detail (below) |
| `unavailable` | `info-circle` icon, "Cash on delivery not available — {reason}", `--bz-text-muted` label with reason in `--bz-text` |
| `unknown` | `info-circle` icon, "Cash on delivery to be confirmed for your zone", `--bz-text-muted` |
| `not-applicable` | no line (prepaid-only checkout, host-declared; the absence is the host's statement that COD is not in play, never a component inference) |

- `unavailableReason` closed enum: `zone` ("not offered in
  {zoneLabel}"), `method` ("not offered with this delivery method"),
  `item` ("not available for an item in this parcel"), `value`
  ("order value over the cash-on-delivery limit" — the limit amount
  renders only when the host supplies `codLimitPoisha`, exact),
  `seller` ("seller does not accept cash on delivery"), `other`
  (requires detail). Generic fallback: "Cash on delivery not
  available for this order".
- Advance detail: when the advance-required card is selected, an
  expanded block under the COD line states, in host words, the
  advance reason, what the advance covers, and the refund terms
  ("Advance is the delivery charge. Refunded to your mobile banking
  if the parcel cannot be delivered."). Unselected cards show the
  amount line only; terms repeat on selection because that is when
  they bind. An advance without reason or refund terms degrades the
  whole COD state to `unknown` — an unexplained advance demand is
  exactly the trust failure COD research bans, and the component will
  not render it as a clean requirement.
- COD fee is a separate fact from the delivery fee and from any
  advance: when `feeState` is present, the COD line gains a second
  clause ("Cash on delivery available · COD fee ৳20" / "· no COD fee"
  only with `feeFreeReason` / "· COD fee calculated at payment" when
  pending). A COD fee never folds into the delivery fee figure.
  Absent `feeState` makes no fee claim either way; hosts that charge
  a COD fee must declare it here and as a price-summary fee row —
  the two surfaces must agree, and fixtures assert it.
- Inspection terms render only as host words in the selected card's
  expanded block ("You may check the parcel before paying" only when
  the host actually grants it, with its exact scope). No default
  inspection claim exists in the catalog. The component never prints
  "check before you pay" as ambient reassurance.
- Selecting a method whose COD is unavailable never blocks selection
  by itself (prepaid remains valid); the host payment step reconciles
  method and payment, and price-summary carries the split. What this
  component guarantees is that the buyer knew before choosing.

### 7.3 Zone-unknown COD discipline

With `zone-state="unknown"`, `available` and `advance-required`
render only with `codScope: "zone-uniform"` attestation; otherwise
they degrade to `unknown`. `unavailable` renders as supplied (a
method that never takes COD may say so before an address exists).
"Cash on delivery nationwide" and every unscoped COD slogan are
validator-banned in defaults and fixtures.

## 8. Change: zone flip, fee change, ETA change (was/now)

When the address changes the zone, or the host reprices, the buyer
must see what moved — price-summary section 8 parity, at card level:

- `previous-zone-label` differing from `zone-label` renders one line
  under the zone strip: "Zone changed: {previous} to {current}.
  Delivery charges updated." Polite announcement by the host live
  region using the same template; the component owns no live region
  for data patches (section 10).
- Per-option `previousFee` differing from the current fee renders a
  was/now line on that card: "Delivery charge was ৳60, now ৳120" /
  "was Free ({reason}), now ৳60" / "was ৳120, now Free ({reason})".
  Equal prominence both directions; increase carries
  `warning-triangle` and `--bz-warning-text` heading words, decrease
  carries no celebratory colour (`--bz-text-muted`). The component
  compares host-supplied previous and current; it remembers nothing
  itself.
- `previousEta` differing renders "Arrival was Thu 8 Jan 2026, now
  Sat 10 Jan 2026" likewise.
- Acknowledgement of a total increase belongs to price-summary
  (section 8 there) and blocks place-order host-side; this component
  shows the card-level facts and no second acknowledgement control.
  Two ack controls for one change would let the buyer acknowledge in
  one place and still be blocked in the other.
- Was/now lines persist until the host clears the previous fields;
  they never time out, fade, or dismiss themselves.

## 9. State matrix

Every state the component can be in. "Unavailable" means a rendered
explanation box, not silence: unlike a progress bar, a delivery choice
the buyer cannot make must say why, because checkout cannot proceed
without it.

| # | State | Trigger | Renders |
|---|---|---|---|
| S1 | ready, unselected | valid options, no `value` | zone strip + cards, none selected |
| S2 | ready, selected | `value` names a choosable option | selected card three cues; pickup list expanded if pickup |
| S3 | zone unknown | `zone-state=unknown` | strip invitation; range/pending fees; COD degraded per 7.3 |
| S4 | loading | `loading` boolean | status line + host-counted skeletons (9.2) |
| S5 | empty / no options | `options` absent or empty array | unavailable box (9.3) |
| S6 | error (malformed data) | duplicate values, valueless record, invalid zone declaration | unavailable box, error wording (9.4) |
| S7 | no service | unserviceable and no choosable option | no-service box with recovery (9.7) |
| S8 | pickup-only | `zone-state=pickup-only` | home cards disabled with reason; pickup choosable |
| S9 | all disabled | every option disabled, zone known | cards with reasons + group note; no selection possible |
| S10 | selected invalidated | `value` names a missing or now-disabled option | no card selected; invalidated notice (9.9) |
| S11 | fee pending/range mix | per-option states | per-card pending words / both range ends |
| S12 | ETA pending/unavailable | per-option eta state | reason line in place of date |
| S13 | cutoff passed | `now` past `cutoffAt`, ETA unchanged | warning line on card (4.2) |
| S14 | disruption | `disruption` record present | banner above list (6.2) |
| S15 | changed | previous zone/fee/ETA present | was/now lines (section 8) |
| S16 | required error | `required` + host `error` after submit attempt | error row under group (5.3) |
| S17 | readonly / confirmation | `readonly` boolean | chosen method as recorded fact (9.11) |
| S18 | whole-group disabled | `disabled` boolean | cards inert with group reason (9.10) |

### 9.1 Ready states

S1/S2 are the normal checkout states. Exactly the host's options, in
host order, with every line its data substantiates and no line it
does not.

### 9.2 Loading

`loading` renders: status text "Loading delivery options for your
zone" (catalog, `role="status"` on the status line only), and skeleton
cards only when the host supplies `skeleton-count` (integer 1–4, its
own expectation from its service catalogue). Skeleton geometry matches
the card box (min-height 72px, radius 12px, `--bz-surface-inset` fill,
transform shimmer per motion spec, paused offscreen, static under
reduced motion), `aria-hidden`, container `aria-busy="true"`. Without
`skeleton-count`, no skeleton: inventing two ghost options asserts a
choice set that may not exist. Loading never shows fees, dates, or a
pre-selected ghost. Timeout and failure are host transitions to S5/S6
wording; the component runs no timer.

### 9.3 Empty / unavailable

No options (absent, empty array honoured as empty, or zone declaration
absent): a box, `--bz-surface-inset` fill, 1px `--bz-border`, radius
12px, padding 16px, icon `truck` 24px `--bz-text-muted`, heading
"Delivery options unavailable" 15px/600, body 14px stating the next
action the host supplies via `unavailable-detail` or the catalog
default "Delivery options will appear once your address is added."
plus optional address link. Never a demo list, never a spinner
forever, never blank space checkout must guess at.

### 9.4 Error (malformed data)

Same box geometry, `warning-triangle` icon, heading "Delivery options
could not be loaded", body naming the recovery ("Check your address
and try again") and optional host retry slot. The buyer never sees
schema language; the validator and showcase fixtures catch malformed
data in CI. `error` boolean (host-declared fetch failure) renders this
state with host `error-detail` words when supplied.

### 9.5–9.6 Per-option degraded states

Fee/ETA/COD degradation (sections 3–4, 7) is per-card and never
escalates to whole-group failure: one option's pending fee does not
blank the others. The group fails whole only on identity/data
integrity (S6) or absent zone declaration.

### 9.7 No service

Unserviceable with no choosable option (including no pickup): the
disabled home cards remain visible with reasons, followed by the
no-service box: heading "We cannot deliver to this address yet",
body naming the zone and the recovery (change address link, pickup
explanation when pickup exists elsewhere is host words), never a
promise of future service with a date the host did not supply.

### 9.8 All disabled

Cards with reasons plus one group note line ("No delivery method is
available for this parcel right now.") and the recovery slot. The
place-order gate is the host's; the component's job is that the buyer
can read why, per method.

### 9.9 Selected invalidated

`value` names an option that no longer exists or is now disabled
(zone flip, capacity filled, host shortcut to a parcel without that
method): no card renders selected, a notice above the list states
"Your previous delivery method ({previousLabel} when supplied) is not
available for this address. Choose another method." with
`warning-triangle`, and the group is in required-error posture only
after a submit attempt (the notice itself is a warning, not an error;
`aria-invalid` is not set by invalidation alone). The component never
auto-selects the nearest alternative and never keeps the invalid value
rendered as chosen. Host announcement via its polite region.

### 9.10 Whole-group disabled

`disabled` boolean (checkout step locked, order already placed but
editable view): cards inert, fill `--bz-surface-muted`, selection
shown as recorded, group reason line required via `disabled-reason`
host words ("Delivery method locked after payment"); without words
the generic "Delivery options are locked" renders. Focus: the group
leaves the tab order entirely (unlike per-option disabled, there is
no per-card reason to discover; the group reason is static text in
reading order). Native inputs carry `disabled`; form value does not
submit, matching inputs.md 4.4 semantics.

### 9.11 Readonly / confirmation

`readonly` boolean: renders the chosen option as a single fact card
(no radio, no other options, no interactive elements): label, fee as
charged (exact/free with reason; historical pending/range render as
recorded words, never re-derived against current zones), absolute
arrival or delivered date as supplied, COD state as recorded
("Cash on delivery — ৳1,310 due to rider" only when the host supplies
the due amount; otherwise the state words alone), pickup point detail
when pickup. Border 1px `--bz-border`, fill `--bz-surface-inset`,
text full `--bz-text`, selectable and copyable. A readonly card never
shows an error and never re-prices history.

## 10. Accessibility and keyboard

- Structure: native `<fieldset>`/`<legend>` semantics replicated in
  shadow DOM as `role="radiogroup"` labelled by the group heading id,
  or a real fieldset where the single-file implementation allows it;
  either way the group has one accessible name ("Delivery method" or
  parcel label plus "delivery method") and each card is a native
  `<input type="radio">` (visually hidden, focusable, never
  `display: none`) inside its `<label>` card, per inputs.md 5.5.
  Form-associated custom element: `name` attribute, form value is the
  host-confirmed `value`, validity mirrors `required` plus selection.
- Card accessible name is one whole template, label first: "{label}.
  {fee words}. {ETA words}. {COD words}." plus "Not available:
  {reason}." when disabled. Visual glyphs (taka span, icons, radio
  dot) are `aria-hidden`; amounts are spelled with the currency word
  in the template ("60 taka", "60 to 120 taka", "Free, {reason}",
  pending words verbatim). No `aria-label` fragments concatenated at
  runtime outside the template catalog; templates are whole strings
  with named placeholders (Bangla i18n law).
- Keyboard (Phase 1 keyboard law for delivery radiogroups): one tab
  stop per group, landing on the selected card, else the first
  choosable card, else the first card. ArrowDown/ArrowRight and
  ArrowUp/ArrowLeft move focus through all cards including disabled
  (roving tabindex managed by the component; native arrow-select is
  suppressed because selection changes money), Home/End jump to
  first/last card. Focus movement does not select: Space or Enter
  commits the focused choosable card (Enter and Space both commit;
  neither submits the form from inside the group). Committing the
  already-selected card is a no-op and emits nothing. Attempting a
  disabled card (Space/Enter/click) emits the refusal event (13.4)
  and announces the reason once via the component's polite status
  region; focus stays on the card.
- Nested pickup radiogroup: its own tab stop and roving order, same
  arrow/Home/End model, Space/Enter commits the point. Tab order:
  method group stop, then pickup group stop (when expanded), then
  recovery slot content. Collapsing the pickup list (selecting
  another method) while focus is inside it moves focus to the newly
  selected method card — focus is never dropped to body by the
  component's own patch.
- Patch in place: data updates (zone flip, fee change, ETA change,
  capacity) patch text nodes and attributes on existing card nodes
  keyed by option `value`; no full innerHTML re-render. A focused card
  keeps focus and its roving position across patches; a card removed
  by the host moves focus to the next card, else previous, else the
  group heading (`tabindex="-1"`), never body. Scroll position is
  never reset by a patch.
- Live regions: the component owns one polite status region for
  refusal announcements and selection confirmation when the host does
  not confirm synchronously ("{label} selected. {fee words}. {ETA
  words}."). Zone-change, invalidation, and total-change announcements
  belong to the host's region (it owns the address change); templates
  are catalogued here so wording matches. Assertive is banned for
  delivery patches. Initial render announces nothing.
- Touch: whole card is the target (min-height 72px, full width);
  pickup rows 48px; address/recovery links 44px minimum height via
  padding. No hover-only information anywhere: every claim is visible
  text, no tooltips, no title-attribute facts.
- Colour never alone: selected = border + tint + dot; disabled =
  fill + reason words + icon; free = word + reason + check icon; COD
  states = icon shape + words; disruption = icon + words + edge.
  Contrast pairs are the canonical computed pairs; disabled reason
  text `--bz-text` on `--bz-surface-muted` and muted fee on muted fill
  (3:1 floor, section 5.2) are declared pairs seat 85 must carry in
  the matrix for both themes.

## 11. Layout: mobile and desktop

Container queries own layout; viewport is never sniffed. Thresholds
from the spacing allowlist only.

| Container width | Behaviour |
|---|---|
| below 360px | card padding 12px inline, icon tile 36px, column-gap 10px; fee column min-inline-size 64px; pending words wrap under fee column width, never truncate; label/ETA/COD wrap, amounts never wrap |
| 360–559px | standard single-column card list (6.3) |
| 560–899px | same list; card padding 16px inline; pickup point rows may show address and meta on one line when they fit without wrapping mid-amount |
| 900px and above | checkout two-column host layout; component sits in the form column, max-inline-size 640px, never stretches across the page; option list stays single-column (below) |

- Single column at every width. Side-by-side method cards would break
  fee-column comparison, scramble reading order against DOM order in
  RTL, and invite width-dependent choice sets. Desktop earns wider
  padding and a calmer measure, not a second column. Pickup points
  likewise stay one column; two-column point grids make distance
  comparison a visual search task.
- Bangla and long labels: cards grow vertically; no fixed card height,
  no truncation of label, reason, free-reason, COD line, or pickup
  address at any width. Reserved line boxes follow the Bangla box
  rule so language toggle does not shift the list.
- Text scaling to 200 percent: grid columns `auto auto 1fr auto`
  hold; fee column wraps its pending words, amounts stay one line;
  icon tile and radio do not scale with text (fixed geometry), text
  column absorbs growth. No horizontal scroll at 320px container in
  any state, Bangla fixture included.
- Safe-area and sticky chrome: the component adds no fixed elements;
  focus scroll-margin uses the published sticky-bar tokens so a
  focused card is never hidden under the host place-order bar.

## 12. Bangla, numerals, RTL

- Copy comes from the `strings` catalog (13.3); the component contains
  no hard-coded Bangla. Bangla strings require speaker review before
  shipping; templates below are the English defaults for that review.
  Resolved locale (attribute, ancestor `lang`, document `lang`,
  English) sets `lang` on the group root.
- Numerals: money in Latin digits by default (`numerals="latn"`,
  ratified for price); `numerals="beng"` renders Bengali digit glyphs
  with identical lakh grouping. Dates follow the prose rule: Bengali
  digits for day/year when locale is Bangla and numerals is `beng`,
  Latin otherwise; weekday/month names from the catalog locale, never
  from `Intl` currency or `en-BD`. Distance and hold-days follow the
  prose-count rule. Cutoff times follow the date rule. Toggling
  numerals moves no card geometry (reserved boxes, end-aligned fee
  column).
- No letter-spacing or uppercase transform touches Bangla or
  Arabic-script text (typography reset mandatory). Headings and labels
  are sentence case in both languages. Bangla line-heights per 6.3.
- RTL: logical properties everywhere; radio, icon tile, text, fee
  mirror as a row; fee column at inline-end; amount internals stay
  LTR inside a bidi isolate; range ends read min then max in logical
  order with the dash between isolates. Icon flip registry: `truck`
  flips; `clock`, `calendar`, `store`, `box`, `pin`, `home`,
  `pay-cod`, `cash-note`, `check-disc`, `info-circle`,
  `warning-triangle` never flip. Arrow keys follow logical direction
  for horizontal arrows (inline-next is ArrowRight in LTR, ArrowLeft
  in RTL; vertical arrows never flip), direction read per keydown,
  never cached. Host labels, seller names, pickup addresses, and zone
  labels are bidi-isolated user text.
- Truncation, where any host text must shorten (it should not in this
  component), is grapheme-safe; amounts, dates, and reasons never
  truncate.

## 13. API (Phase 1 grammar)

### 13.1 Grammar compliance

Closed attribute types only: enum, boolean presence-only, money
(integer poisha), string, int, url allowlisted, offset datetime,
json-with-schema for structured data. One copied parser per type.
Invalid renders unavailable/pending per the degradation rules, never
0, never a default choice. **No data defaults:** absent options render
unavailable, absent zone renders unavailable, absent fee renders
pending, absent COD renders unknown. Only presentational defaults
exist (`heading-level=3`, `numerals=latn`, kind icon keys). Every
attribute has a camelCase property; pre-upgrade properties are
captured; the component is controlled and reflects nothing back except
presentational state. Named slots only: `recovery` (host link/action
in unavailable/no-service/all-disabled states) and `help` (host link
under the group). Slotted content cannot inject option cards, fees, or
claims. Internals private; hosts style via `--bz-*` tokens only.
Form-associated (section 10).

### 13.2 Attributes (scalar)

| Attribute | Type | Required | Notes |
|---|---|---|---|
| `parcel-id` | string | yes | identity, echoed in events |
| `parcel-label` | string | multi-parcel | group heading text |
| `name` | string | form use | form field name |
| `value` | string | no | selected option value, host-controlled |
| `pickup-point-id` | string | pickup selected | chosen point, host-controlled |
| `zone-state` | enum, 3.1 | yes | no default |
| `zone-tier` | enum, 3.1 | known/pickup-only | closed tiers |
| `zone-label` | string | known/pickup-only | host words |
| `zone-id` | string | no | echoed in events |
| `previous-zone-label` | string | no | was/now, section 8 |
| `now` | offset datetime | no | host clock, 4.4 |
| `required` | boolean | no | selection required |
| `error` | boolean | no | host submit-attempt error / fetch failure |
| `error-detail` | string | no | host words for S6/S16 |
| `loading` | boolean | no | S4 |
| `skeleton-count` | int 1–4 | no | host expectation, 9.2 |
| `disabled` | boolean | no | whole-group, 9.10 |
| `disabled-reason` | string | with `disabled` | host words |
| `readonly` | boolean | no | S17 |
| `unavailable-detail` | string | no | host words for S5 |
| `address-href` | url | no | zone-unknown / no-service link |
| `pickup-list-label` | string | no | host heading for point list |
| `heading-level` | int 2–4 | no | presentational, default 3 |
| `numerals` | enum `latn \| beng` | no | presentational, default `latn` |
| `lang` | string | no | locale resolution root |

URL allowlist: `https:` and same-origin relative only; `javascript:`,
`data:`, protocol-relative, whitespace-padded values render no link.

### 13.3 Structured data and strings

`options` and `disruption` are properties (array / object); JSON-string
attributes of the same names are accepted for server-rendered hosts
and parsed against the schemas in sections 4–7 — malformed JSON
renders S6, never a partial choice set. Unknown fields are ignored;
unknown enum values degrade per sections 3–7; duplicate option values
render S6. The component deep-copies nothing, mutates nothing, and
patches in place on property assignment.

`strings` property: whole templates keyed by template id (`heading`,
`zoneKnown`, `zoneUnknown`, `zonePickupOnly`, `zoneUnserviceable`,
`zoneChanged`, `feePending*` per reason, `feeRangeQualifier`,
`freeWithReason`, `etaSingle`, `etaRange`, `etaPending*`,
`dispatchOn`, `orderBy`, `cutoffPassed`, `codAvailable`,
`codAdvance`, `codUnavailable*`, `codUnknown`, `codFeeExact`,
`codFeeFree`, `codFeePending`, `disabled*` per reason,
`capacityRemaining`, `pickupReady`, `pickupHoldUntil`,
`pickupIdRequired`, `distanceKm`, `distanceM`, `distanceStraightLine`,
`feeWasNow`, `etaWasNow`, `invalidatedNotice`, `requiredError`,
`unavailableHeading`, `unavailableBody`, `errorHeading`, `errorBody`,
`noServiceHeading`, `allDisabledNote`, `loadingStatus`,
`selectedAnnounce`, `refusedAnnounce`, `cardName`). Missing keys fall
back to built-in English defaults per key; a template missing a
required placeholder is rejected whole and the default used — a host
cannot ship an ETA template without the date or a free template
without the reason. No literals outside the defaults table; validator
hardcoded-string lint applies. Banned in defaults and fixtures:
"tomorrow" without a date placeholder, "fast delivery", "nationwide
COD", "free delivery" without `{reason}`, exclamation marks in claim
templates, all-caps FREE.

### 13.4 Events

Grammar `bz-entity-verb`, literal names, `bubbles` + `composed`,
identity first and unlocalised in every payload, money as integer
poisha plus currency, no-op suppression everywhere:

- `bz-delivery-change` — buyer committed a choosable option. Detail:
  `{ parcelId, value, previousValue, kind, zoneId, zoneTier,
  feeState, amountPoisha, minPoisha, maxPoisha, currency: "BDT",
  codState, advancePoisha, pickupPointId }` with absent money as
  `null`, never 0, never omitted-meaning-zero. Not cancelable: it is
  an intent; the host confirms by setting `value`, or declines by not
  setting it (the card then remains unselected and the host owes the
  buyer an explanation outside this component). Fires once per commit,
  never on focus movement, never on data patch, never on initial
  render.
- `bz-delivery-pickup-change` — buyer committed a pickup point.
  Detail: `{ parcelId, value, pickupPointId, previousPickupPointId,
  feeState, amountPoisha, currency: "BDT" }`. Same intent contract.
  When the pickup method and its first point are committed in one
  gesture sequence, method change fires first, point change second;
  paired-emission order is fixed.
- `bz-delivery-disabled-attempt` — buyer attempted a disabled option
  or point. Detail: `{ parcelId, value, pickupPointId, reason }`
  (reason is the closed enum). Lets the host log demand for
  unavailable methods and offer recovery; the component itself only
  announces the reason.

No other events. No impression event, no invalid-data event, no
zone-changed event (the host changed it; it knows), no hover event.

### 13.5 Migration from the current component

Current attributes `value`, `currency`, `options` (float taka prices,
free-text `eta`, silent demo defaults Standard/Express/Pickup) are
removed in the breaking release with a migration table; no alias shims
inside the component. Hosts migrate: delete reliance on default
options (supply real options or render unavailable); float prices to
integer poisha server-side (a migrated price of 0 must become `free`
with a reason or `pending` — the migration table says so in those
words); free-text `eta` strings ("2-4 days", "Tomorrow") to structured
absolute dates (there is no automatic conversion; a host that cannot
produce dates supplies `eta.state: "pending"`); `currency` deleted
(taka only in v1); `value` survives with the controlled contract and
gains `parcel-id`, zone declaration, and per-option COD as required
companions. Event `bz-delivery-change` survives with the enriched
payload; the legacy `{ value, price }` float payload is deprecated in
the same breaking release, never dual-emitted.

## 14. Dark, forced-colors, reduced motion

- **Dark**: same token names, canonical dark values; elevation by
  lightness tiers — cards `--bz-surface` on the checkout inset
  background, selected tint `--bz-primary-soft` dark value, icon tile
  `--bz-surface-inset` distinguishable from card in both themes,
  border-strong holds 3:1 against card and page. Standalone
  precedence: `theme` attribute, then host tokens, then OS
  `prefers-color-scheme`; alias block carries the dark media query so
  a standalone component renders dark correctly. `color-scheme` set
  on host per inputs.md 7.2. No new colour pair is introduced beyond
  the declared pairs in section 10; seat 85 carries them in the matrix.
- **Forced-colors** (`@media (forced-colors: active)`, closed system
  vocabulary, `forced-color-adjust: none` banned here): card
  background `Canvas`, text `CanvasText`, border 1.5px `ButtonText`;
  selected card border 2px `Highlight` plus filled dot `Highlight`
  (tint is stripped by the platform, so border weight plus dot carry
  selection); radio circle border `FieldText`, dot `Highlight`;
  disabled card text and border `GrayText` with reason text
  `CanvasText` (the reason stays fully legible); fee, ETA, COD words
  `CanvasText`; zone strip and banners `Canvas` with 1px `ButtonText`
  border (warning banner 2px); focus `outline: 2px solid Highlight;
  outline-offset: 2px` in addition to the double ring; icons
  `currentColor`, platform-mapped, no icon sets its own fill.
- **Reduced motion**: almost nothing to reduce, by design. Selection
  state changes are instant in all modes (border, tint, dot swap with
  no transition on money-bearing state; the radio dot scale from
  inputs.md 5.5 is permitted at `--bz-motion-fast` and collapses to
  instant under reduce). Pickup list expansion is instant (no height
  animation — animating height under a focused card moves the target).
  Skeleton shimmer is static under reduce. No entrance animation, no
  card lift, no fee count-up, no ETA flip. `prefers-reduced-motion`
  and host `motion="reduce"` produce identical end states; patch-in-
  place node identity holds regardless.

## 15. Showcase fixtures

Fictional-data disclosure on the detail route; exact arithmetic and
real calendar dates in every fixture (weekdays correct for the stated
dates). Required presets:

1. S2 metro known: standard exact ৳60 arrives Thu 8 Jan 2026, express
   exact ৳150 order-by Tue 6 Jan 2026 4:00pm arrives Wed 7 Jan 2026,
   pickup free with reason, three points with distances/hours/ready
   dates; COD available on standard/express, advance-required on
   pickup variant.
2. S3 zone unknown: standard range ৳60 – ৳120, express pending
   address-needed, pickup exact with `zone-uniform` attestation; COD
   unknown on home methods.
3. Upazila zone: standard exact ৳120 COD advance-required ৳120
   delivery-charge with reason and refund terms; express disabled
   `zone-unserviceable`; same-day disabled `cutoff-passed`.
4. S8 pickup-only remote zone: home cards disabled with reasons,
   pickup points one disabled `capacity-full`, one choosable with
   per-point fee.
5. Free by threshold: standard `free` with scoped reason; express
   exact; coupon-free variant naming the code.
6. S14 disruption: monsoon banner with absolute range, ETAs adjusted.
7. S15 zone flip: previous zone label, fee was/now increase and
   decrease cards, ETA was/now.
8. S10 selected invalidated after zone flip; S9 all disabled; S7 no
   service with recovery link; S5 empty; S6 malformed; S4 loading
   with and without `skeleton-count`; S16 required error; S17
   readonly confirmation with COD due amount; S18 whole-group
   disabled.
9. Capacity exact-count line; COD unavailable per reason enum (zone,
   value with limit, seller); COD fee exact/free/pending clauses;
   ETA pending and unavailable; range crossing month and year;
   relative gloss with `now` and dates-only without.
10. Long Bangla labels, seller name, and pickup address at 320px;
    RTL rendering; dark; forced-colors; 200 percent text scaling.

Invalid fixtures (validator must show degradation, never a claim):
exact fee 0; free without reason; inverted range; exact fee in
unknown zone without attestation; COD available in unknown zone
without attestation; advance without refund terms; ETA range inverted;
cutoff without offset; duplicate option values; option without label;
disabled without reason; capacity zero on a selectable card; pickup
option with no points. Each asserts its section 3–7 degradation.

## 16. Acceptance checks (measurable)

- A1. No-options, empty-array, and absent-zone fixtures render the
  unavailable box; rendered text contains no fee amount, no date, and
  no option label; grep of component source finds no default option
  list and no demo fee constants.
- A2. Fee degradation fixtures: exact 0, free-without-reason, inverted
  range, and unattested exact-in-unknown-zone each render pending
  words and zero amount figures; the word "Free" appears only in
  fixtures carrying a reason, always with the reason in the same card.
- A3. Range fixture renders both ends same size/weight with symbol on
  both; no midpoint or "from" figure in text or accessible name.
- A4. ETA fixtures: every rendered arrival contains a weekday, day,
  month, and year (year omissible only in the `now`-supplied same-year
  fixture); weekday correctness asserted against the calendar for all
  fixture dates; banned-copy grep finds no standalone "tomorrow",
  "in N days", or "within 24 hours" in defaults or fixtures.
- A5. Cutoff fixture: absolute date and time in Asia/Dhaka from an
  offset-bearing input; offset-less cutoff renders no cutoff line;
  passed-cutoff fixture renders the warning line and no live cutoff
  claim; no countdown text or timer exists in any fixture (source
  grep for interval/timer APIs returns zero).
- A6. Disabled fixtures: every disabled card is in the tab/roving
  order, focusable, `aria-disabled="true"`, reason text present and
  in the accessible name; Space/Enter/click emits exactly one
  `bz-delivery-disabled-attempt` with the enum reason, emits no
  change event, and leaves selection unchanged; announcement fires
  once.
- A7. Keyboard: one tab stop per group; arrows move focus across all
  cards including disabled without selecting or emitting; Home/End
  reach first/last; Space and Enter each commit once with one
  `bz-delivery-change` carrying integer poisha or null money, never
  float, never 0-for-pending; re-committing the selected card emits
  nothing; RTL fixture reverses horizontal arrow meaning.
- A8. COD fixtures: each state renders its section 7.2 line; advance
  without refund terms degrades to unknown; advance amount in line
  equals `advancePoisha` formatted by the money grammar; COD fee
  clause never alters the delivery fee figure; unattested COD
  availability in unknown zone renders unknown; banned-slogan grep
  zero hits.
- A9. Pickup fixtures: point list expands on selection without focus
  movement; nested group has its own tab stop; distance formatting
  exact at 850 m / 1000 m / 2450 m boundaries; absent distance renders
  no distance clause; single-point fixture shows named detail with no
  nested radios; per-point fee shows on rows and chosen fee in card
  column; free pickup without reason degrades to pending.
- A10. Per-parcel composition fixture (3 parcels): three instances,
  distinct `parcel-id` in every event, no summed fee or pooled ETA
  anywhere; host shortcut value invalid for parcel 2 renders S10
  there and selection on parcels 1 and 3.
- A11. Zone-flip fixture: zone-changed line, per-card fee/ETA was/now
  with exact figures both directions; focused card retains focus and
  node identity across the patch; host announcement template matches
  rendered words.
- A12. Geometry at 320/390/768/1440 container widths: card min-height
  72px, radio 22px, icon tile 40px (36px below 360), gap 8px, fee
  column end-aligned across cards, column-decimals applied when any
  fee carries poisha, no truncated label/reason/amount/date at any
  width, no horizontal scroll, Bangla fixture included; touch targets
  measured at least 44px (cards 72px, pickup rows 48px, links 44px).
- A13. Contrast: all text pairs at least 4.5:1, control borders and
  focus at least 3:1, disabled reason text full pair, muted-on-muted
  fee at least 3:1, light and dark from canonical token tables;
  forced-colors screenshot keeps selected, disabled, and free states
  distinguishable by border/dot/words without tint.
- A14. States S4–S18 each render per section 9; loading without
  `skeleton-count` shows no skeleton card; readonly fixture shows
  recorded fee/date/COD with zero interactive elements; whole-group
  disabled leaves tab order and does not submit a form value;
  required-error wording identical in group row and host summary
  fixture.
- A15. Money grammar fixtures: lakh grouping at ৳1,00,000 scale,
  poisha decimals column rule, range ends, advance amount; no compact
  form, no `en-BD` grouping, symbol span present and `aria-hidden`,
  accessible name spells "taka".
- A16. Zero emoji codepoints in component and fixtures; icon keys all
  resolve in the manifest or fall back to generic; unknown host icon
  key renders generic, never raw markup; host label containing markup
  renders as text (escaping asserted).
- A17. Reduced-motion rendering pixel-identical end state to default;
  dark standalone (no host tokens) renders canonical dark values;
  numerals toggle changes glyphs only, geometry unchanged.
- A18. Gzip size within the large-component budget tier (4.5KB)
  excluding shared replicated money/icon pattern already counted
  library-wide; if exceeded, strings catalog defaults are the first
  trim candidate, never the honesty lines, reason lines, or COD lines.

## 17. Conflicts and the side taken

- C1. **Native radio arrows vs money-commit keyboard law.** inputs.md
  5.5 says do not reimplement roving tabindex over native radios and
  let arrows move-and-select natively; Phase 1 keyboard research
  rules delivery/payment radiogroups roving with Home/End, disabled
  focusable, and arrows-move/Space-or-Enter-commits where selection
  changes money. Side taken: keyboard research wins for this
  component — native radio inputs and form semantics are kept, but
  tabindex and arrow handling are component-managed, selection commits
  on Space/Enter only, and disabled cards stay in the arrow order.
  Rationale: arrowing past Express on the way to Pickup must not
  reprice the order three times, and a native-disabled card would hide
  its reason from keyboard users. inputs.md 5.5 itself opens the
  focusable-disabled branch; this spec takes it and documents the
  roving exception for the audit seat.
- C2. **One instance per parcel vs a `parcels` array.** Price-summary
  and free-delivery-progress take multi-parcel data in one component;
  consistency argues for the same here. Side taken: one instance per
  parcel, host-composed. A selection control has one value and one
  form field; an array form would need N values, N error states, and
  N tab stops inside one element, re-creating composition with worse
  semantics. Presentational ledgers aggregate rows; choice controls
  compose. Correspondence is by `parcel-id` and host order.
- C3. **Exact fee while zone unknown.** Convenience argues for showing
  the standard fee before an address exists (the current component's
  demo behaviour). Side taken: range/pending only, exact/free solely
  under explicit `zone-uniform` attestation, mirroring
  free-delivery-progress `unknown-uniform`. A pre-address exact fee
  that later grows is the canonical drip-pricing complaint; the
  attestation keeps genuinely uniform pricing honest and available.
- C4. **Cutoff countdown.** Commerce convention is a ticking "order
  within 2h 14m". Side taken: absolute order-by date/time only, no
  timer, no relative urgency line, per flash-sale urgency ethics and
  the honesty law. The buyer needs the deadline, not the pressure;
  a countdown also forces clock reads and re-renders this component
  otherwise never needs.
- C5. **COD line on every card vs selected card only.** Repeating COD
  state on all cards costs a line per card; showing it only after
  selection hides a choice-relevant fact until after the choice.
  Side taken: one compact line on every card, expanded terms
  (advance reason, refund, inspection) only on the selected card.
  Comparison facts belong before commitment; binding terms belong at
  commitment.
- C6. **Pickup free by kind.** The current component and common
  practice treat pickup as inherently free. Side taken: pickup fee
  follows the same state machine as every method; free requires its
  reason, per-point fees are first-class. Some pickup networks charge;
  assuming free by kind is the missing-price-defaults-to-Free defect
  in a trench coat.
- C7. **Token names.** inputs.md uses interface names
  (`--bz-danger-soft`, `--bz-focus-ring-outer`, `--bz-radius` 10px)
  that the canonical colour/radius specs supersede (`-tint` family,
  `--bz-focus-inner`/`--bz-focus-ring`, radius md 12px). Side taken:
  canonical names only, per the design-integration canonical-source
  ruling; seat 85 reconciliation owns residual drift. Geometry values
  here (12px card radius, 14px padding) follow inputs.md 5.5 card
  variant intent at canonical scale steps.
- C8. **Loading skeleton.** Loading-states research permits skeletons
  for predictable layout; free-delivery-progress refuses them for
  claim surfaces. Side taken: skeleton only with host-supplied
  `skeleton-count`. The card geometry is predictable, but the number
  of methods is itself a claim; the host, which knows its catalogue,
  states the expectation or gets a status line.
- C9. **Desktop two-column cards.** Wide containers invite a two-
  column option grid. Side taken: single column at every width
  (section 11). Fee comparison, reading order, and RTL mirroring all
  depend on one column; desktop width is spent on measure and padding,
  not on rearranging the choice set by viewport.
- C10. **Distance sorting and "nearest" claims.** Sorting pickup
  points by distance inside the component is convenient. Side taken:
  host order preserved, component never sorts and never claims
  nearest. Distance basis (road vs straight-line) and point capacity
  make component-side sorting a claim it cannot substantiate; a host
  that sorts labels the list via `pickup-list-label`.
