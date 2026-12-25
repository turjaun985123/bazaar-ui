# BazaarUI redesign — component spec: `bz-free-delivery-progress`

Seat 54, Phase 2 design. Status: design spec only; no product code.
Sources: `docs/redesign/research-integration.md` batch 8 (free-delivery
thresholds), batch 4 (taka, delivery zones, abandonment dark-pattern
ban), batch 6 (loading, Bangla i18n, RTL, token architecture), batch 7
(API grammar, event grammar, price presentation);
`docs/redesign/design-integration.md` batches 1–4 rulings;
`docs/redesign/design/badges-chips.md` sections 4.12, 7, 9 (COD /
delivery chip, stacking caps, naming templates). The sibling
`component-price-summary.md` did not exist at writing time; section 15
records the interface this spec assumes from it.

This component is **proposed, not existing**. It replaces the cart
drawer's built-in threshold block, which Phase 3 deletes. It is
presentational: the host computes eligibility, this component renders
host facts and refuses to render claims it cannot verify from them.

## 0. The honesty law (central, non-negotiable)

1. **The host computes eligibility; the component never pools,
   derives, or guesses.** It never sums sellers, parcels, or line
   items, never derives a subtotal, never infers a zone, and never
   decides that an order qualifies. Its only arithmetic is display
   subtraction of two host-supplied integers (`threshold − eligible`)
   and the fill proportion of the same two integers, both cross-checked
   against the host's qualification attestation (section 3.3).
2. **Scope and basis are required, closed, and never defaulted.**
   Absent or invalid `scope` or `basis` renders nothing — no bar, no
   placeholder, no demo amount. A threshold claim without a stated
   scope ("free delivery over ৳999" — whose ৳999?) is exactly the
   ambiguity this component exists to kill.
3. **Multi-parcel carts never aggregate into one bar.** One summary
   count line plus one row per parcel. A single pooled bar over
   parcels that ship and charge separately is a false promise, however
   good it looks.
4. **Zone unknown hides the bar.** Threshold and fee are a per-zone
   pair. When the zone is unknown and thresholds vary by zone, the
   component shows a neutral add-address line with no amount — never
   the cheapest zone's threshold, never a range that reads as a
   promise.
5. **No urgency copy, ever.** Banned in defaults, fixtures, and host
   copy guidance: "almost there", "hurry", "unlock", "don't miss",
   "only X away from FREE", loss framing ("you will lose free
   delivery"), countdowns, exclamation-driven pressure, and any
   filler-item pushing ("add a snack to qualify") inside the
   component. The remaining amount is a fact, stated once, in the
   same tone at ৳1 remaining as at ৳900 remaining.
6. **Exact remaining poisha.** Remaining is `threshold − eligible`
   in integer poisha, formatted by the taka grammar (section 4).
   Never rounded up to whole taka, never "about ৳50", never
   compacted. If ৳0.50 remains, the copy says ৳0.50.
7. **Absent fee is pending, never free and never zero.** A known fee
   is shown as the amount at stake; an unknown fee is named as
   unconfirmed. The component never prints ৳0 for a fee.
8. **Static bar.** No pulse, shimmer, confetti, colour escalation as
   the threshold nears, animated fill on load, or celebration state.
   Qualification is conveyed by text and a check icon, in the same
   colour family as progress (section 6.3).
9. **Free only with its reason.** Every "free delivery" statement
   carries scope, method where restricted, and the mechanism
   (threshold met, coupon code, seller offer handled elsewhere).
   Unqualified "Free delivery" text is validator-banned in this
   component's defaults and fixtures.
10. **No data defaults.** Absent or invalid structured data renders
    nothing (or the one specified neutral zone-unknown line, which
    itself requires explicit host attestation). Only presentational
    defaults exist (`numerals`, `density`).

## 1. Purpose and placement

One job: tell the buyer, truthfully, how a named scope of their cart
stands against a named free-delivery threshold, what counts toward
it, what the delivery fee otherwise is, and when the answer changes.

Permitted surfaces:

| Surface | Form |
|---|---|
| Cart page / cart drawer | single-scope form, or multi-parcel form |
| Checkout, before the final payment step | same, above the price summary |
| Seller storefront cart section | single-scope, `scope="seller"` |

Banned surfaces (validator-enforced in showcase recipes, host
contract in production): product cards, header, search results,
category rails, promo banners, sticky buy bar, order confirmation,
and the final payment step. Rationale: on discovery surfaces the
cart basis does not exist yet, so any bar there is seeded theatre;
at payment and after placement the answer can no longer change, so
the bar can only pressure or confuse. The product-card delivery line
remains governed by `badges-chips.md` 4.12 and the price-tag spec —
a fee or reasoned free-delivery line, never a progress bar.

Placement inside cart/checkout: directly above `bz-price-summary`,
below the line items / parcel list it describes, full width of the
summary column. It never overlays media, never sticks, and never
appears twice for the same scope on one surface. The drawer's old
built-in threshold block is deleted in Phase 3; the drawer composes
this component instead, so the two can never disagree.

## 2. Anatomy

Single-scope form, top to bottom, reading order = visual order:

```
+--------------------------------------------------------------+
| [truck 20]  Add ৳149 more for free delivery      ৳850/৳999  |
|             on this parcel (standard delivery)               |
| [========================----------------------]  (track 8px)|
| Counts items after discounts, before delivery charges.       |
| Delivery fee otherwise ৳60.                                  |
+--------------------------------------------------------------+
```

1. **Headline row**: icon key `truck` at 20px, headline text
   (section 5 templates), and an inline-end exact fraction
   `৳850 / ৳999` in tabular numerals. The fraction is part of the
   claim, not decoration: numerator is the host eligible amount,
   denominator the host threshold, same basis.
2. **Track**: full-width bar, section 6 geometry. Decorative
   duplicate of the headline numbers; the `progressbar` semantics
   live on it (section 10) but no information exists only in the bar.
3. **Basis line**: always visible (section 5.3), 13px muted.
4. **Fee / consequence line**: fee otherwise, fee waived, pending
   fee, coupon net effect, or zone-change was/now — at most two
   lines, section 5.4. Absent only in the qualified state with an
   unknown waived fee, where the headline already carries the fact.

Qualified form: icon key `check-disc` replaces `truck`, headline
states the fact with scope and method, track is full, fraction
reads `৳1,050 / ৳999` (exact eligible, never clamped to the
threshold — clamping would hide how far over the buyer is, which
matters when they remove an item). No colour change (section 6.3).

Multi-parcel form:

```
+--------------------------------------------------------------+
| [truck 20]  Free delivery on 1 of 3 parcels                  |
| ------------------------------------------------------------ |
| Parcel 1 · Seller A        Free delivery        [check-disc] |
| [========================================]                   |
| Parcel 2 · Seller B        Add ৳149 more                      |
| [========================----------------]                   |
| Parcel 3 · Seller C        Add ৳620 more                      |
| [==========------------------------------]                   |
| Each parcel ships and is charged separately.                 |
| Counts items after discounts, before delivery charges.       |
+--------------------------------------------------------------+
```

Summary count first, then one row per parcel in host order, then
the separateness line, then the basis line. Partial qualification
is a first-class state, not an error and not a partial success
celebration: the summary count is the whole message.

Zone-unknown form: no track, no amounts, one neutral line with icon
key `pin`: "Free delivery thresholds depend on your delivery zone.
Add your address to see yours." plus an optional address link
(section 11). It renders only on explicit host attestation
(section 3.4); silence renders nothing.

Coupon forms replace the bar entirely (section 5.5): a free-delivery
coupon applied means the threshold question is moot, and showing a
bar beside it invites the buyer to chase a second, redundant goal.

## 3. Data model: scope, basis, qualification

### 3.1 Scope (required, closed)

| `scope` | Meaning | Required companion |
|---|---|---|
| `order` | whole order, one shipment, one fee | — |
| `seller` | one seller's items within a shared cart | `scope-label` (seller name) |
| `parcel` | one shipment parcel | `scope-label` (parcel / seller name) |

`scope-label` is host display text, rendered as text, bidi-isolated.
For `seller` and `parcel` it is mandatory: an unlabelled per-seller
bar in a multi-seller cart is indistinguishable from an order bar,
which is the pooling lie in miniature. Missing label renders
nothing. The headline templates (section 5) name the scope in words
("on this parcel", "from {seller}", "on this order") in every state,
including qualified — scope is never carried by placement alone.

### 3.2 Basis (required, closed)

| `basis` | Eligible amount is |
|---|---|
| `after-discounts` | item and order discounts applied; before delivery, COD, and wrap charges |
| `before-discounts` | item prices before item and order discounts; before delivery, COD, and wrap charges |

Recommended host policy (research batch 8): `after-discounts`,
excluding unavailable, cancelled, gift-card, and digital lines.
The component does not enforce the recommendation — it enforces
disclosure. Whichever basis the host uses, the basis line states it
in buyer words (section 5.3), and the eligible amount the host
passes must already be computed on that basis. The component has no
line items and cannot recompute; a host that passes a
before-discounts number with `basis="after-discounts"` is a host
defect the showcase fixtures must not model.

`discount-present` (boolean) records whether any discount touched
the scope. With `after-discounts` it changes nothing visually (the
basis line is always visible, section 15 conflict C4); it exists so
the discount-coupon net-effect state (section 5.5) and validator
fixtures can assert the basis line is present exactly when a buyer
could otherwise be confused about why their subtotal and the bar
disagree. `excluded-poisha` (optional money) states how much of the
scope does not count (unavailable, gift-card, digital lines): when
present and greater than zero, a line reads "৳{excluded} of items in
this {scope} does not count toward free delivery." When absent, no
exclusion claim is made either way.

### 3.3 Qualification is host-attested and cross-checked

`qualified` (boolean, required in single-scope form) is the host's
eligibility verdict. The component cross-checks it against the two
integers: `qualified` must equal `eligible-poisha >=
threshold-poisha`. Contradiction renders nothing — the component
will not print "free delivery" over numbers that refute it, nor
"add ৳X more" over numbers that already qualify. This is integrity
checking of host facts, not eligibility computation: the host still
owns which lines count, which zone pair applies, and every
exclusion; the component owns not lying with what it was given.

Edge rules, all exact:

- `eligible == threshold`: qualified, remaining ৳0, headline is the
  qualified template. "Add ৳0 more" never renders.
- `threshold-poisha` must be a positive integer. Zero, negative,
  float, or absent renders nothing: a zero threshold is "already
  free for another reason", which is a hide condition (section 7),
  not a bar at 100 percent.
- `eligible-poisha` must be a non-negative integer. Zero is valid
  (empty-but-started scope, e.g. all lines excluded) and renders an
  empty track with the full remaining amount — provided the cart
  itself is non-empty; an empty cart is a host hide condition.
- Remaining is never negative in copy. Over-threshold excess is
  shown only via the exact fraction, never as "৳51 over" pressure
  to keep items.

### 3.4 Zone pair and zone-unknown

Threshold and fee arrive as a per-zone pair resolved by the host:
`threshold-poisha` plus `fee-state` / `fee-poisha`, with optional
`zone-label` ("Inside Dhaka", "Outside Dhaka", host words) shown in
the fee line when present. The component never maps an address to a
zone and never holds a zone table.

`zone-state` is a required closed enum in single-scope form:

| `zone-state` | Renders |
|---|---|
| `known` | normal bar with the host zone pair |
| `unknown-varying` | neutral add-address line only; any threshold/fee attributes present are ignored and must not leak into copy, fraction, or aria |
| `unknown-uniform` | normal bar; host attests the threshold is identical in every zone it serves; basis line gains "Same threshold in every delivery zone." |

`unknown-uniform` exists because a genuinely uniform programme
should not be punished with a hidden bar — but the attestation is
the host's, explicit, and fixture-tested; the component never
assumes uniformity from a single threshold value. When the zone
becomes known and the pair changes, section 5.6 was/now applies.

### 3.5 Multi-parcel model

`parcels` is a property-only array (JSON attribute accepted per the
Phase 1 grammar, property preferred). Each entry is a complete
single-scope record: `id` (stable, unlocalised), `label`,
`eligiblePoisha`, `thresholdPoisha`, `qualified`, `feeState`,
`feePoisha`, `zoneState`, optional `methodLabel`. Shared
`scope`/`basis` sit on the host element; per-parcel scope is
implicitly `parcel`. Rules:

- Never aggregated: no summed eligible, no summed threshold, no
  average fill, no "overall" bar, in any state, at any width.
- Summary count is derived by counting entries with
  `qualified: true` — counting host verdicts is presentation, and
  the count must match the rows beneath it exactly.
- Any malformed entry (missing label, contradictory qualification,
  non-integer money, duplicate `id`) invalidates the whole
  component: renders nothing. A partial parcel list understates
  fees and is worse than silence; price-summary still carries the
  per-parcel delivery rows, so the buyer is never left without the
  money facts.
- Empty array renders nothing (honoured as empty, not an error).
- Rows are never truncated, collapsed behind "show more", or
  reordered by qualification. Host order is parcel order, matching
  price-summary rows and the parcel list above.
- One parcel in the array renders the single-scope form with that
  parcel's label, not a "1 of 1 parcels" summary. Two or more
  render the multi-parcel form. `parcels` and the single-scope
  money attributes are mutually exclusive; both present renders
  nothing.

## 4. Money model: integer poisha

Identical grammar to the price-tag spec; replicated, not imported
(single-file law).

- All money inputs are integer poisha (`eligible-poisha`,
  `threshold-poisha`, `fee-poisha`, `excluded-poisha`, coupon
  amounts). Floats, numeric strings with decimals, negatives where
  banned, and non-integers are invalid and render as absent for
  that field — which for required fields means renders nothing.
- Formatting: taka symbol prefix, no space; lakh grouping always
  (`en-IN` / `bn-BD` grouping, never `en-BD`); whole taka with no
  decimals, otherwise exactly two decimals; no compact forms
  (never ৳1.2k); tabular numerals everywhere; symbol in its own
  span so Bangla line-height and bidi isolation treat it correctly.
- Remaining amount fixtures (normative): threshold 99900, eligible
  85000 -> "৳149"; eligible 99850 -> "৳0.50"; eligible 0 ->
  "৳999"; threshold 10000000 (৳1,00,000), eligible 1 -> remaining
  "৳99,999.99", fraction "৳0.01 / ৳1,00,000". The last fixture is
  the anti-rounding guard: a component that prints ৳1,00,000
  remaining has invented a poisha.
- Percent never appears. No "85% of the way there", in copy or
  aria. Percent of a money threshold is urgency wearing a number;
  the exact remaining amount is the only progress claim.

## 5. Copy system

Whole templates with named placeholders; no fragment concatenation;
host-overridable per locale via the strings catalog (section 11.4).
English defaults below are normative in structure: a host locale
table may reword, but may not add urgency, drop scope, or drop the
exact amount. Validator greps defaults and fixtures for the banned
list in section 0.5 plus "FREE" in all caps and exclamation marks
in headline templates.

### 5.1 Headline templates (single scope)

| State | Template |
|---|---|
| below threshold | `Add {remaining} more for free delivery {scopePhrase}` |
| below, method restricted | `Add {remaining} more for free {method} delivery {scopePhrase}` |
| qualified | `Free delivery {scopePhrase}` / `Free {method} delivery {scopePhrase}` |
| scope phrases | order: `on this order`; seller: `from {scopeLabel}`; parcel: `on this parcel` (label in fraction row where space requires, always in aria) |

The verb is "Add", the amount is exact, the reward is named with
its scope. No "almost", no "just", no "only" before the amount —
"only ৳149" is minimisation, and minimisation is pressure.

### 5.2 Multi-parcel templates

Summary: `Free delivery on {qualifiedCount} of {parcelCount}
parcels`; all qualified: `Free delivery on all {parcelCount}
parcels`; none qualified: `Free delivery on 0 of {parcelCount}
parcels` (the zero is stated, not softened to "not yet"). Row
headline: `{label}` plus `Free delivery` or `Add {remaining}
more`. Separateness line: `Each parcel ships and is charged
separately.` — mandatory in multi-parcel form, because it is the
sentence that makes the non-aggregation intelligible.

### 5.3 Basis line (always visible)

| Basis | Template |
|---|---|
| `after-discounts` | `Counts items after discounts, before delivery charges.` |
| `before-discounts` | `Counts items before discounts, before delivery charges.` |
| `unknown-uniform` suffix | ` Same threshold in every delivery zone.` (appended as its own sentence in the same line) |

### 5.4 Fee / consequence lines

| Situation | Template |
|---|---|
| below, fee exact | `Delivery fee otherwise {fee}.` (+ ` Zone: {zoneLabel}.` when supplied) |
| below, fee pending | `Delivery fee is confirmed at checkout.` |
| qualified, fee exact | `Delivery fee {fee} waived {scopePhrase}.` |
| qualified, fee pending/absent | no fee line; never "fee waived" without the amount |
| excluded amount present | ` {excluded} of items in this {scopeNoun} does not count toward free delivery.` |

`fee-state` is a required closed enum (`exact | pending`) whenever
the bar renders; `exact` requires `fee-poisha` (positive integer;
a zero fee with a threshold programme is a contradiction and
renders nothing). Absent `fee-state` renders nothing — the host
must say whether it knows the fee, because "pending" copy and
silence mean different things to a buyer deciding whether to add
an item.

### 5.5 Coupon states (bar replaced, never accompanied)

`coupon-state` closed enum, default absent meaning no coupon
interaction. Presentational default is permitted here because
absence is the honest neutral, not a data claim.

- `free-delivery-applied`: requires `coupon-code`, scope (the
  component's `scope`/`scope-label`), and `method-label` if the
  coupon is method-restricted. Renders icon key `coupon`, headline
  `Free delivery {scopePhrase} with code {code}`, no track, no
  remaining amount, no fraction. Basis line is dropped (no basis
  question remains); fee line shows the waived fee when exact.
  Showing the bar as well would double-count the incentive.
- `discount-applied-below-threshold`: a discount coupon whose
  saving dropped the scope below threshold (only meaningful with
  `basis="after-discounts"`; with `before-discounts` this state is
  invalid and renders nothing, because the drop cannot happen).
  Requires `coupon-code`, `coupon-saving-poisha`,
  `fee-state`/`fee-poisha`; remaining is computed as usual. Copy
  states the net effect in full, four numbers, no selective
  framing: headline as normal below-threshold, then line:
  `Code {code} saves {saving}. It also takes this {scopeNoun}
  {remaining} below the free-delivery threshold, so the {fee}
  delivery fee applies. Net saving {net}.` where `net = saving −
  fee`, printed exact and signed honestly: if the fee exceeds the
  saving, the line reads `Net cost {absNet} more than without the
  code.` — the component must be willing to tell the buyer the
  coupon made them worse off. Fee pending in this state renders
  the saving and shortfall and `The delivery fee is confirmed at
  checkout, so the net saving is not final.`; no net figure is
  printed from a pending fee.
- A discount coupon that leaves the scope still qualified renders
  the normal qualified form; the coupon's own surface
  (`bz-coupon-box`) owns the saving claim. This component does not
  repeat it.

### 5.6 Zone flip was/now

When the host supplies `previous-threshold-poisha` (and optionally
`previous-fee-poisha`, `previous-zone-label`) differing from the
current pair, one line renders under the fee line:
`Threshold for {zoneLabel} is {threshold}; it was {previousThreshold}
for {previousZoneLabel}.` If the flip made a previously qualified
scope unqualified (host attests via `was-qualified` boolean), the
headline is the below-threshold template and the was/now line is
mandatory, not optional: a fee appearing between cart and checkout
without explanation is drip pricing by accident. Checkout
acknowledgement of a newly appearing fee is a host/checkout-pattern
obligation; this component's obligation is that the change is
visible in place, announced once (section 10.3), and never
animated away. Previous values equal to current values render no
line (no change, no noise). Previous attributes without a current
known zone render nothing.

## 6. Geometry, colour, typography

### 6.1 Container and track (exact)

| Element | Value |
|---|---|
| Container padding | `--bz-space-5` (12px) block, `--bz-space-6` (16px) inline |
| Container radius | 12px (`--bz-radius` family, md step) |
| Container border | 1px solid `--bz-border` |
| Container background | `--bz-surface` |
| Headline icon | 20px, gap `--bz-space-4` (8px) to text |
| Headline to track | `--bz-space-4` (8px) |
| Track height | 8px single-scope; 6px per parcel row |
| Track radius | pill (999px), fill clipped to track |
| Track background | `--bz-surface-inset` with 1px inset ring `--bz-border` so an empty track is visible on any surface tier |
| Fill | exact proportion `eligible / threshold`, capped at 100 percent width; no minimum sliver (section 15, C3); inline-start anchored |
| Track to basis line | `--bz-space-4` (8px) |
| Basis to fee line | `--bz-space-2` (4px) |
| Parcel row gap | `--bz-space-5` (12px); row headline to its track `--bz-space-3` (6px) |
| Summary to first row | `--bz-space-5` (12px), divider 1px `--bz-border` above rows block |

Density `compact` (drawer at narrow widths, host-chosen): padding
12px inline, headline 13px, track 6px, basis/fee lines unchanged.
Density never removes the basis line, fraction, or scope phrase.

### 6.2 Typography

Headline 14px / weight 600 / line-height 1.4; fraction 13px /
weight 600, tabular, `--bz-text-muted`; basis and fee lines 13px /
weight 400, `--bz-text-muted`, with amounts inside them weight 600
`--bz-text` (amounts are facts, not footnotes). Parcel row headline
13px / 600; row remaining amount 13px / 600 tabular. Bangla
line-height per typography spec (`:lang(bn)` headline 1.6, body
lines 1.65); container grows, never clips, no truncation of
headline, scope label, or amounts at any width — wrapping is the
only overflow behaviour. Weights within 400–700. Letter-spacing
zero for Bangla and Arabic-script locales.

### 6.3 Colour (token names only; canonical values from colour specs)

| Part | Token |
|---|---|
| Container bg / border | `--bz-surface` / `--bz-border` |
| Headline text | `--bz-text` |
| Fraction, basis, fee text | `--bz-text-muted` (amounts `--bz-text`) |
| Track | `--bz-surface-inset`, ring `--bz-border` |
| Fill, below and qualified | `--bz-primary` in both states |
| Headline icon, below | `--bz-primary-text` |
| Qualified icon (`check-disc`) | `--bz-success-text` |
| Zone-unknown icon (`pin`) and text | `--bz-text-muted` / `--bz-text` |
| Coupon icon (`coupon`) | `--bz-primary-text` |
| Focus ring (address/terms link only) | `--bz-focus-ring` with `--bz-focus-inner` double ring per focus spec |

No sale colour anywhere in this component: a threshold is not a
discount, and brick-wine here would spend the card sale-area budget
on a cart surface and imply a price cut that has not happened. No
marigold (stars only). No warning colour for below-threshold:
being below a threshold is the normal state of a cart, not a
warning. Fill colour does not escalate, lighten, or saturate as
the threshold nears, and does not switch to success on
qualification — the check icon plus headline words carry the state
change, so colour is never the only signal and never a reward
gradient. Contrast pairs are the canonical computed pairs; fill
against track must meet 3:1 non-text in both themes (acceptance
A11), which `--bz-primary` on `--bz-surface-inset` is required to
satisfy in the seat-85 matrix or the track token changes, not the
fill.

## 7. State matrix

Every state the component can be in. "Renders nothing" means no
box, no reserved space, no aria — host layout closes up.

| # | State | Trigger | Renders |
|---|---|---|---|
| S1 | below threshold | valid single-scope, not qualified | full form, section 5.1 |
| S2 | qualified | valid, qualified, cross-check passes | qualified form |
| S3 | multi-parcel partial | 2+ parcels, some qualified | summary + rows |
| S4 | multi-parcel none / all | 2+ parcels, 0 or all qualified | summary + rows, zero stated |
| S5 | zone unknown, varying | `zone-state=unknown-varying` | neutral pin line only |
| S6 | zone unknown, uniform | `zone-state=unknown-uniform` | bar + uniform sentence |
| S7 | free-delivery coupon | `coupon-state=free-delivery-applied` | coupon form, no bar |
| S8 | discount coupon net effect | `coupon-state=discount-applied-below-threshold` | bar + four-number line |
| S9 | zone flip | previous pair differs | S1/S2 + was/now line |
| S10 | fee pending | `fee-state=pending` | bar + pending fee line |
| S11 | excluded amount | `excluded-poisha > 0` | bar + exclusion line |
| S12 | hidden: no programme | host omits component, or `programme-state=none` | nothing |
| S13 | hidden: ineligible scope | `programme-state=ineligible` (e.g. digital-only parcel) | nothing |
| S14 | hidden: already free, other reason | `programme-state=already-free` (seller offer, membership) | nothing; the reason lives in price-summary / delivery line, not a 100 percent bar |
| S15 | hidden: pending / invalid data | any required field absent, invalid, contradictory | nothing |
| S16 | hidden: empty cart, final payment, placed | host omits; `programme-state=closed` renders nothing as a guard | nothing |
| S17 | loading | host has not resolved zone/eligibility | nothing — no skeleton bar, no shimmer; a skeleton threshold implies a threshold exists. Host may reserve space in its own layout, component reserves none |

`programme-state` is an optional closed enum
(`active | none | ineligible | already-free | closed`), absent
meaning `active` only when all data fields are present and valid;
absent data with absent programme-state is S15, not a default bar.
There is no error state with visible copy: a buyer cannot act on
"threshold unavailable" inside a cart, and an error box where a
bar was would read as a lost benefit. Silence plus intact
price-summary fee rows is the honest failure mode. The showcase
validator, not the buyer, catches malformed fixtures.

## 8. Mobile and desktop

Container queries own layout; viewport is never sniffed.

| Container width | Behaviour |
|---|---|
| below 360px | fraction moves to its own line under headline (never shrinks, never truncates); icon 18px; padding 12px inline |
| 360–559px | standard single-column form |
| 560px and above | headline and fraction on one line with fraction inline-end; basis and fee lines may share one line separated by a middot only if both fit without wrapping mid-amount — otherwise stacked as mobile |
| 900px and above (checkout two-column) | component sits in summary column, max inline size 480px, never stretches across the page; track proportion unchanged |

Multi-parcel rows stay single-column at every width: side-by-side
parcel bars invite visual pooling comparison and break row-to-
price-summary correspondence. Touch: the component is
non-interactive except the optional address/terms link, which is a
real link with minimum 44px target height (padding, not font
growth), full focus ring, and no hover-only affordance. The bar
itself is never a button, never tappable to "see qualifying
items", and carries no tooltip: everything it claims is visible
text. Qualifying-item discovery, if the host wants it, is a host
link below the component, labelled as host navigation, with no
filler-item merchandising inside the component boundary.

## 9. Bangla, numerals, RTL

- Locale resolution: `lang` attribute, ancestor `lang`, document
  `lang`, English. All templates whole-string from the strings
  catalog with the same placeholders; Bangla defaults ship in the
  catalog, host may override. Scope and zone labels are host text,
  escaped, bidi-isolated with `<bdi>`.
- Numerals: money follows `numerals` (`latn` default per typography
  ruling for price; `beng` renders Bengali digits with lakh
  grouping). Parcel counts in the summary follow the prose-count
  rule (Bengali digits in Bangla prose) independent of money
  numerals. Fraction and amounts always tabular.
- Accessible names spell the currency ("149 taka") in the locale's
  template; the symbol alone is never the accessible claim.
- RTL: logical properties everywhere; fill grows from inline-start;
  fraction sits at inline-end; icon key `truck` flips (registry:
  delivery motion travels reading-forward), `check-disc`, `coupon`,
  `pin`, `info` never flip. Amounts, fraction, and coupon code are
  bidi-isolated LTR runs inside RTL text. No `[dir=rtl]` overrides
  beyond the icon flip registry mechanism.
- Bangla headline length: templates must be fixture-tested at
  320px container with a long seller label; wrapping to three lines
  is acceptable, truncation is a defect.

## 10. Accessibility

### 10.1 Progressbar semantics

Track element: `role="progressbar"`, `aria-valuemin="0"`,
`aria-valuemax="{thresholdPoisha}"`, `aria-valuenow="{eligiblePoisha}"`
— exact poisha integers, so assistive tech never hears a rounded
percent the buyer cannot verify — and `aria-valuetext` from the
whole template: `"{eligible} of {threshold} taka counted toward
free delivery {scopePhrase}. {remaining} taka to go."` or, qualified,
`"{eligible} of {threshold} taka counted. Free delivery
{scopePhrase} applies."` The progressbar is not focusable (it is
not interactive; a tab stop here would promise an action). Headline
and fraction are plain text, not hidden: screen-reader users get
headline, then progressbar valuetext, then basis and fee lines —
the same facts in the same order as sighted users. Multi-parcel:
each row track is its own progressbar labelled by its row headline
(`aria-labelledby`), summary count is a heading-level text chosen
by host context via `heading-level` (2–4, presentational, default
3 in cart, host sets to fit outline; never skipped levels).

### 10.2 No colour-only, no icon-only

Qualification = words + `check-disc` + full track. Below = words +
exact remaining + partial track. Zone-unknown = words + `pin`.
Icons are `aria-hidden`, meaning always in adjacent text, per the
icon contract. Icon keys only — `truck`, `check-disc`, `coupon`,
`pin`, `info` (terms link if host adds one) — never raw SVG strings
from the host, never emoji; unknown key falls back to the generic
registry icon and is a validator defect in fixtures.

### 10.3 Announcements

One polite live region inside the component, visually hidden,
outside any busy container. It announces **only crossings**:
below->qualified (`"Free delivery {scopePhrase} now applies."`),
qualified->below (`"Free delivery {scopePhrase} no longer applies.
Add {remaining} more, or the {fee} delivery fee applies."` — fee
clause only when exact), zone-flip disqualification (same template
with was/now amounts), and per-parcel crossings in multi-parcel
form naming the parcel label. Debounced 600ms after the last data
patch, so quantity stepping does not chatter. Initial render never
announces. Ordinary remaining-amount changes never announce — the
buyer changed the cart; they know. No toast, ever, from this
component; the causing surface owns its own feedback. Patch in
place: headline, fraction, fill width, and lines update as nodes;
the live region and any focused link are never re-created, focus
and scroll are preserved across patches.

### 10.4 Focus and keyboard

Only the optional address/terms link is focusable, in natural tab
order after the component's text. Double focus ring per focus
spec, 5px footprint, never clipped by the container (container has
no `overflow:hidden`; track clipping is on the track element only).

## 11. API (Phase 1 grammar)

### 11.1 Grammar compliance

Closed attribute types only: enum, boolean presence-only, money
(integer poisha), string, url allowlisted, json with schema
(`parcels`). One copied parser per type. Invalid renders
nothing, never 0, never a default choice. No data defaults;
presentational defaults only (`numerals=latn`, `density=regular`,
`heading-level=3`). Every attribute has a camelCase property;
pre-upgrade properties captured; controlled contract — host sets
attributes/properties, component reflects nothing back except
presentational state, never mutates its own data attributes, never
caches a previous threshold (was/now is host-supplied, not
remembered). Named slots: none — slotted content could bypass
every honesty gate; host links compose below the component.
Internals private; hosts style via `--bz-*` tokens only. The
component is not form-associated and has no disabled state: it
takes no input.

### 11.2 Attributes

| Attribute | Type | Required | Notes |
|---|---|---|---|
| `scope` | enum `order \| seller \| parcel` | yes (single) | no default |
| `scope-label` | string | seller/parcel | host display text |
| `basis` | enum `after-discounts \| before-discounts` | yes | no default |
| `eligible-poisha` | money | yes (single) | host-computed on stated basis |
| `threshold-poisha` | money, positive | yes (single, known/uniform zone) | per-zone pair |
| `qualified` | boolean | yes (single) | host verdict, cross-checked |
| `fee-state` | enum `exact \| pending` | yes when bar renders | absent renders nothing |
| `fee-poisha` | money, positive | when `exact` | zero is contradiction |
| `zone-state` | enum `known \| unknown-varying \| unknown-uniform` | yes (single) | section 3.4 |
| `zone-label` | string | no | shown in fee line |
| `method-label` | string | when method-restricted | host words, e.g. "standard" |
| `discount-present` | boolean | no | section 3.2 |
| `excluded-poisha` | money | no | exclusion line when > 0 |
| `programme-state` | enum `active \| none \| ineligible \| already-free \| closed` | no | hide guard, section 7 |
| `coupon-state` | enum `free-delivery-applied \| discount-applied-below-threshold` | no | section 5.5 |
| `coupon-code` | string | with coupon-state | rendered as text, bidi-isolated |
| `coupon-saving-poisha` | money | discount state | net-effect line |
| `previous-threshold-poisha` | money | no | was/now, section 5.6 |
| `previous-fee-poisha` | money | no | was/now |
| `previous-zone-label` | string | no | was/now |
| `was-qualified` | boolean | no | zone-flip disqualification |
| `address-href` | url | no | zone-unknown link only |
| `terms-href` | url | no | programme terms link, labelled "Free delivery terms" |
| `numerals` | enum `latn \| beng` | no | presentational |
| `density` | enum `regular \| compact` | no | presentational |
| `heading-level` | int 2–4 | no | multi-parcel summary |
| `lang` | string | no | locale resolution root |

URL allowlist: `https:` and same-origin relative only;
`javascript:`, `data:`, protocol-relative, whitespace-padded values
render no link. Links carry `rel="noopener"` when leaving origin;
target is host composition, never forced.

### 11.3 Properties

camelCase mirrors for every attribute (`eligiblePoisha`,
`thresholdPoisha`, `feeState`, `zoneState`, `couponState`, and so
on), plus `parcels` (array, section 3.5) and `strings` (catalog
object, section 11.4). Money properties accept integer numbers or
`null`; float, string, or negative-where-banned is invalid input
treated as absent. Money properties do not reflect to attributes.
`parcels` entries are validated whole; one bad entry invalidates
the component (section 3.5), never a partial list.

### 11.4 Strings catalog

`strings` property: whole templates keyed by template id
(`headlineBelow`, `headlineQualified`, `basisAfter`, `basisBefore`,
`feeOtherwise`, `feeWaived`, `feePending`, `excludedLine`,
`summaryCount`, `separateness`, `zoneUnknown`, `couponApplied`,
`couponNetSaving`, `couponNetCost`, `zoneFlip`, `valuetextBelow`,
`valuetextQualified`, `announceQualified`, `announceUnqualified`).
Missing keys fall back to built-in English defaults per key;
a template missing a required placeholder is rejected whole and
the default used — a host cannot accidentally ship a headline
without the amount. No literals outside the defaults table;
validator hardcoded-string lint applies.

### 11.5 Events

None. The component is presentational; there is no user intent to
report. No invalid-data event, no impression event, no
threshold-crossed event — hosts already know, they computed it.
The address/terms links are plain anchors. This matches the
price-tag precedent and the promo-ethics no-beacon ruling.

## 12. Dark, forced-colors, reduced motion

- **Dark**: same token names, canonical dark values; elevation by
  lightness tiers — container `--bz-surface` on the cart's inset
  background, track `--bz-surface-inset` remains distinguishable
  from container in both themes. Standalone precedence: `theme`
  attribute, then host tokens, then OS `prefers-color-scheme`.
  No new colour pair is introduced except fill-on-track, which
  seat 85 must include in the contrast matrix for both themes.
- **Forced-colors** (`@media (forced-colors: active)`, closed
  system vocabulary): container `Canvas` with 1px `ButtonText`
  border; headline, fraction, lines `CanvasText`; track `Canvas`
  with 1px `ButtonText` border; fill `Highlight`; qualified state
  remains words + check icon (`CanvasText`), never fill alone.
  `forced-color-adjust: none` is banned here — no swatch exemption
  applies to a progress bar.
- **Reduced motion**: there is almost nothing to reduce, by
  design. Fill width patches instantly in all modes (no width
  transition — a sweeping fill is a reward animation); no entrance
  animation; no pop on qualification; announcement timing
  unchanged. `prefers-reduced-motion` and host `motion="reduce"`
  therefore produce identical rendering, which is the end-state
  parity the motion spec requires, achieved by having no motion.
  Patch-in-place node identity holds regardless.

## 13. Showcase fixtures

Fictional-data disclosure on the detail route; exact arithmetic in
every fixture (eligible, threshold, remaining, fee, net all
reconcile to the poisha). Required presets: S1 below (৳850/৳999,
fee ৳60, after-discounts, parcel scope), S2 qualified (৳1,050/৳999,
fee waived), exact-threshold (৳999/৳999), one-poisha-short
(৳998.99/৳999, remaining ৳0.01), zero-eligible with exclusions,
S3 partial 1-of-3, S4 none and all, S5 zone-unknown varying (with
threshold attributes present in the fixture to prove they do not
leak), S6 uniform, S7 coupon applied, S8 net saving and net cost
variants, S9 zone flip disqualifying, S10 fee pending, before-
discounts basis, seller scope with long Bangla label at 320px,
RTL rendering, dark, forced-colors. Invalid fixtures (validator
must show nothing): missing scope, missing basis, contradictory
qualified, zero threshold, float money, malformed parcel entry,
parcels plus single-scope money together, discount-coupon state
with before-discounts basis.

## 14. Acceptance checks (measurable)

- A1. Missing/invalid `scope`, `basis`, `zone-state`, `fee-state`,
  or contradictory `qualified` renders zero DOM box (height 0, no
  aria) in each of the section 13 invalid fixtures.
- A2. Remaining copy equals `threshold − eligible` to the poisha
  across fixtures including ৳0.50 and ৳99,999.99 cases; no percent
  string appears in rendered text or aria in any fixture.
- A3. Multi-parcel fixture: summary count equals qualified row
  count; no element contains summed eligible or threshold values;
  rows in host order; one malformed entry hides the whole
  component.
- A4. Zone-unknown-varying fixture with threshold attributes set:
  rendered text and aria contain no amount and no track element.
- A5. Banned-copy grep over defaults, fixtures, and strings
  catalog: zero hits for the section 0.5 list, all-caps FREE, and
  exclamation marks in headline templates; zero emoji codepoints
  in component and spec fixtures.
- A6. Coupon-applied fixture contains no track, no remaining
  amount; net-effect fixtures reconcile saving, fee, and net to
  the poisha in both net-saving and net-cost directions; pending
  fee prints no net figure.
- A7. Progressbar `aria-valuemax`/`valuenow` equal host poisha
  integers; valuetext matches template with exact amounts;
  progressbar not in tab order; only link (when present) is,
  target height at least 44px measured.
- A8. Announcement test: patch below->qualified announces once
  after debounce; quantity-step patches below threshold announce
  zero times; initial render announces zero times; no toast node
  is created.
- A9. Patch-in-place: headline/fill node identity preserved across
  data patches; focused terms link retains focus across a patch.
- A10. Geometry at 320/390/768/1440 container widths: track height
  8px (6px compact/rows), fill width within 1px of exact
  proportion, fraction wraps below headline under 360px, no
  truncated headline/scope/amount at any width, Bangla fixture
  included.
- A11. Contrast: fill vs track at least 3:1, all text pairs at
  least 4.5:1, light and dark, from canonical token tables;
  forced-colors screenshot keeps fill, track border, and qualified
  words distinguishable.
- A12. RTL fixture: fill anchored inline-start, `truck` flipped,
  `check-disc`/`coupon`/`pin` not flipped, amounts bidi-isolated;
  reduced-motion rendering pixel-identical to default.
- A13. Hide states S12–S17 each render nothing; drawer composition
  fixture shows exactly one threshold surface (old built-in block
  absent — grep of cart-drawer source in Phase 3).
- A14. Gzip size within the small-component budget tier (2.6KB)
  excluding shared replicated money/icon pattern already counted
  library-wide; if exceeded, strings catalog defaults are the
  first trim candidate, never the honesty lines.

## 15. Conflicts and the side taken

- C1. **Sibling price-summary spec absent.** The task named
  `component-price-summary.md` as a sibling input; it did not exist
  at writing. Side taken: this spec assumes price-summary carries
  per-parcel delivery rows with reason (research batch 8) and the
  pending-never-Free rule, and owns only the threshold-progress
  claim itself. If the price-summary seat assigns the was/now or
  net-effect line there instead, those lines move; the numbers and
  templates here remain normative wherever they render.
- C2. **Badges-chips free-delivery chip vs this component.**
  `badges-chips.md` 4.12 permits a reasoned `Free delivery` chip on
  cards and detail. Side taken: both stand, on disjoint surfaces —
  chip/line for discovery where no cart basis exists, progress
  component only where a real cart scope exists. The chip must
  never gain a remaining amount or mini-bar; that would be this
  component leaking onto a banned surface.
- C3. **Minimum fill sliver.** Review-summary histogram mandates a
  4px sliver for positive counts; a 1-poisha eligible amount on a
  ৳1,00,000 threshold would then paint a visible fill claiming
  progress that does not exist in money terms. Side taken: exact
  width, no sliver, for money progress. The headline amount carries
  the fact; the bar must not overstate it. Histogram precedent is
  for counts, where a sliver prevents a real category vanishing.
- C4. **Basis line visibility.** Research batch 8: basis line
  "always available and mandatory visible when a discount is
  present", implying a disclosure when no discount exists. Side
  taken: always visible. A disclosure control adds a tab stop and
  a hidden-until-tapped money fact to save one 13px line; buyers
  comparing subtotal to bar need the basis before they know to ask.
- C5. **Qualified colour.** Success-green fill on qualification is
  the common pattern and `badges-chips.md` uses success-soft for
  delivered status. Side taken: research batch 8 static-bar rule
  wins — same `--bz-primary` fill, check icon and words carry the
  change. A colour reward gradient is escalation by another name.
- C6. **Host verdict vs derived qualification.** Host-computes
  could mean trusting `qualified` blindly. Side taken: cross-check
  and render nothing on contradiction (section 3.3). Eligibility
  inputs remain the host's; printing a claim its own numbers
  refute is the component's failure, not the host's prerogative.
- C7. **Token names.** `badges-chips.md` uses interface token names
  (`--bz-primary-soft-text`, `--bz-chip-border`) that the canonical
  colour specs supersede. Side taken: canonical names only
  (`--bz-primary-text`, `--bz-border`, `--bz-surface-inset`, and so
  on), per the design-integration canonical-source ruling; seat 85
  reconciliation owns any residual drift.
- C8. **Loading skeleton.** Loading-states research permits
  skeletons for predictable layout. Side taken: no skeleton here
  (S17). A skeleton bar asserts a threshold programme exists
  before the host has resolved zone and eligibility; silence until
  facts arrive is the honest pending state for a claim surface.
- C9. **Drawer convenience vs single source.** Keeping a simplified
  threshold block inside the drawer would save a composition step.
  Side taken: delete it (research batch 8). Two implementations of
  the same money claim will eventually disagree in front of a
  buyer; one component, composed everywhere, cannot.
