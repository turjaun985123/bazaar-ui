# BazaarUI redesign — component spec: `bz-payment-picker`

Seat 58, Phase 2 design. Design spec only; no product code is authorised
by this file. Phase 3 appliers implement it inside the single file
`components/payment-picker.js`, zero dependencies, one self-contained
Web Component.

Grounding: `docs/redesign/research-integration.md` — payment-picker
directive (fee/total first-class on card, generic icons, no brand
letters, disabled with reason, next-step detail, busy/invalid states);
COD trust (risk-tiered advance, split amounts lead copy, inspection
rights stated exactly, refund terms attached to any advance); mobile
banking (PIN never on the merchant page, trust-boundary copy, fee
before handoff, pending-unknown primary action is check status, refund
journeys distinct, generic icons only); checkout (sticky place-order
bar with amount in label, payment pending panel, error summary);
taka (integer poisha, lakh grouping, symbol prefix no space); price
presentation (EMI total payable and extra cost stated, 0 percent only
when total equals cash price, never derived by division); loading and
error states (payment timeout routes to check-status, never blind
retry; payment errors always state money state); API grammar (no data
defaults, controlled, closed types, form association); event grammar
(`bz-entity-verb`, identity first, money as integer poisha,
never-log-detail); honesty rules; dark/forced-colors/reduced-motion;
Bangla/RTL readiness. Sibling specs: `icons-payment.md` (seat 18,
six `pay-` marks at 28px on picker cards), `component-price-summary.md`
(COD split hero, section 5), `inputs.md` section 5.5 (radio card
variant; payment picker uses focusable-disabled), `buttons.md`
(pending preserves label/width/amount), `colour-light.md` /
`colour-dark-cvd.md` (canonical token values; this spec names tokens
only, never hex), `focus-forced-colors.md`, `motion.md`,
`typography.md`, `spacing-layout.md`, `radius-shadow-elevation.md`,
`design-integration.md` batches 1–4.

## 1. Purpose and the honesty law

`bz-payment-picker` is the moment a buyer chooses how money leaves
them. In Bangladesh that choice is usually cash on delivery, mobile
banking, or card, with bank transfer, stored wallet, and EMI as
secondary paths. The component's job is not to maximise prepaid
conversion. Its job is to make the full cost, the timing, and the
next step of every method knowable **before** the buyer commits, and
to make the dangerous states — a fee revealed after handoff, a PIN
typed on a merchant page, a second payment after an unknown outcome —
structurally unrepresentable.

The honesty law for this component, each clause testable in section 16:

1. **Fee before handoff.** Every card states its method fee and the
   total payable with that method, on the card, before selection is
   acted on. A fee that is genuinely zero renders as the words
   "No extra fee". A fee the host does not yet know renders as
   pending wording, never omitted, never "Free", never ৳0.
2. **PIN never on the merchant page.** The component contains no PIN,
   password, card-number, CVV, OTP, or account-number input of any
   kind, in any state, for any method. Authentication happens only
   with the provider, after handoff, and the card copy says so before
   the buyer leaves. There is no host slot, attribute, or property
   that can inject a credential field into this component.
3. **Split amounts lead.** Where money moves at two times (COD
   advance plus due-on-delivery, wallet balance plus remainder, EMI
   first instalment plus later instalments), both amounts are on the
   card face, in reading order, before any descriptive copy.
4. **Pending-unknown means check status, never pay again.** When a
   payment outcome is unknown, the primary action is checking the
   status of the existing attempt. The component offers no
   "Pay again", no re-selection of another method, and no retry of
   the same method until the host reports a resolved money state.
5. **Generic marks, no brand imitation.** Method identity is one of
   six closed kinds, drawn with the seat-18 `pay-` glyph for that
   kind. A provider (a mobile-banking service, a bank, a wallet) may
   be named only as plain host-supplied label text, in the same
   typeface, weight, size, and colour as every other label. No logo,
   letter tile, monogram, brand hue, or per-provider card tint,
   anywhere, in any state including selected and disabled.
6. **No invented anything.** No default methods, no default selection,
   no default fee, no default inspection right, no default refund
   term, no "secure payment" claim, no recommended badge without a
   stated reason. Absent data renders an honest empty, pending, or
   unavailable state (section 9), never a plausible invention.
7. **Disabled is visible with a reason.** A method the buyer cannot
   use stays in the list, focusable, with its reason in visible text
   and its fee/total still shown where known. Hiding a method to
   steer choice is a dark pattern and is banned.
8. **Money state is always stated after failure.** Every failure or
   unknown state says what happened to the money: not charged,
   charged with a refund path, or unknown with do-not-pay-again
   instruction. A bare "Payment failed" never renders.

What this component is not: it does not collect payment, redirect,
open provider pages, poll status, verify accounts, or compute fees.
The host owns all of that. The component renders host-supplied facts,
emits selection and action intents, and refuses to render facts the
host has not supplied.

## 2. Money model: integer poisha

Identical to `component-price-summary.md` section 2; restated here so
this file stands alone for its applier.

- Every money value is an **integer count of poisha** (100 poisha =
  1 taka), named with the `-poisha` suffix in attributes and the
  `Poisha` suffix in structured-data fields and event payloads.
  Floats, taka decimals, and numeric strings with decimal points are
  invalid input (section 12.4).
- Formatting: taka symbol prefix with no space (`৳1,250`), lakh
  grouping always (`৳1,25,000`, never `৳125,000`), whole taka with no
  decimals, non-zero poisha with exactly two (`৳1,250.50`). Grouping
  is computed manually; `Intl` currency formatting for BDT is banned,
  and `en-BD` grouping is banned (Phase 1 taka ruling).
- **Column rule:** within one card's amount column, if any amount
  carries poisha decimals, every amount in that column renders two
  decimals, so decimal points align. Across cards the rule applies
  per card, not per list, because cards are separated surfaces.
- Numerals: Latin digits for all amounts by default (Phase 1 ratified
  default: Latin for price/OTP/phone/IDs, Bengali for prose counts
  and dates), switchable by the numerals option in section 13.
  Amounts are tabular (`font-variant-numeric: tabular-nums`) in every
  state, including pending and disabled.
- The taka sign is a separate inline span so its size and baseline
  follow `typography.md`; the accessible name spells the currency
  ("1,250 taka"), never the glyph alone (section 10.3).
- Negative amounts never render in this component. A discount that
  makes a method cheaper is expressed as a lower fee or a named
  saving line with a positive amount (section 6.4); a negative fee is
  invalid data.
- The component performs **reconciliation checks only** (section
  12.5). It never derives a fee, a total, an instalment, or a split
  from other values. Every figure on a card is host-supplied; the
  component verifies that supplied figures agree, and renders the
  error state when they do not.

## 3. Method kinds: the closed set

Six kinds, closed vocabulary, one `pay-` icon key each (seat 18).
Adding a seventh kind is a design decision recorded in the icon
manifest, not a host or applier choice.

| `kind` | Icon key | Meaning | Money timing |
|---|---|---|---|
| `cod` | `pay-cod` | Cash on delivery, optionally with an advance | Pay now (advance, may be zero) + due on delivery |
| `mobile-banking` | `pay-mobile-banking` | Mobile financial service account | Pay now, after provider handoff |
| `card` | `pay-card` | Debit or credit card | Pay now, after gateway handoff |
| `bank-transfer` | `pay-bank-transfer` | Direct bank transfer / deposit | Pay now or on settlement, host-stated |
| `wallet` | `pay-wallet` | Stored balance with this marketplace | Pay now from balance, remainder if short |
| `emi` | `pay-emi` | Instalments via bank or lender | First instalment now (or host-stated), rest later |

Rules:

- The icon is **derived from `kind` by the component**. Hosts cannot
  supply an icon key, path, image, or letter for a method. This is
  stricter than the general key-based icon contract and is deliberate:
  it makes brand imitation unrepresentable rather than merely
  discouraged. An unknown `kind` renders the seat-12 `generic` glyph
  plus the host label, and the method is forced unavailable with the
  reason "This payment method is not available" (section 9.7) —
  never silently mapped to a guessed kind.
- Multiple methods may share a kind (two mobile-banking providers,
  two banks). They are distinguished by label text only, with
  identical icon, surface, and styling. Ordering is host order,
  preserved exactly; the component never sorts by fee, saving, or
  host margin, and never moves a selected or cheaper method up.
- `kind` is identity for rendering; `value` is identity for
  selection (section 12). Two methods must not share a `value`;
  duplicates are invalid data (section 9.7).
- Supporting glyphs from seat 18 (`cash-note`, `coins`, `receipt`,
  `refund-arrow`, `calculator`) may appear only in the detail and
  status regions defined in sections 6–8, always paired with text,
  never as a substitute method mark. No other icon keys are used by
  this component except status glyphs named in section 8
  (`check-disc`, `warning-triangle`, `error-cross`, `info`) from the
  status set, and `chevron-down` for the EMI breakdown disclosure.

## 4. Anatomy and reading order

One fieldset. One card per method. Reading order is DOM order; there
is no visual reordering at any container width.

```text
[legend: Payment method]                     (host-overridable, 10.1)
[group hint / required note]                 (optional, host text)
[status panel]                               (only in status states, sec. 8)
[card: cod]                                  (selected: detail expanded)
[card: mobile-banking]
[card: card]
[card: bank-transfer]                        (disabled: reason visible)
[card: wallet]
[card: emi]
[group error row]                            (invalid state, sec. 9.5)
[trust-boundary footnote]                    (sec. 7.4, always when any
                                              handoff method is present)
```

### 4.1 Card anatomy

The whole card is the `<label>` for a native radio input (inputs.md
5.5 card variant). Internal layout is a two-column grid: content
column (flexible) and amount column (auto, inline-end aligned), with
the radio disc and icon tile at inline-start.

```text
+---------------------------------------------------------------+
| (o) [icon]  Cash on delivery              Pay on delivery     |
|             Pay ৳120 now + ৳1,250         ৳1,250              |
|             on delivery                                       |
|             No extra fee · Total ৳1,370                       |
|  - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -  |
|  Detail (selected card only, section 6):                      |
|  Pay ৳120 now as the delivery charge advance. Hand ৳1,250     |
|  to the rider when your parcel arrives.                       |
|  Advance refunded to your mobile banking account if the       |
|  order is cancelled before dispatch.                          |
|  You may inspect the parcel before paying. Opening the        |
|  sealed inner pack counts as acceptance.                      |
+---------------------------------------------------------------+
```

Geometry, exact:

- Card: `border: 1.5px solid var(--bz-border-strong)`,
  `border-radius: var(--bz-radius-md)` (12px), background
  `--bz-surface`, padding 14px block / 16px inline
  (`var(--bz-space-6)` inline; the 14px block padding is the
  inputs.md 5.5 card-variant value, kept exact — see conflict C4).
  No shadow at rest; cards are list items, elevation 0
  (radius-shadow-elevation: list items elevation 0 always).
- Gap between cards: 10px. Gap is not a touch dead zone problem
  because each card is itself at least 64px tall (below).
- Card minimum block size: 64px with a single-line title and fee
  line; content grows the card, never truncates amounts. Title may
  wrap to two lines; fee/total line may wrap; amounts never wrap
  mid-figure (`white-space: nowrap` on each amount span, bidi
  isolated, section 13).
- Radio disc: 22x22px, border 1.5px `--bz-border-strong`, background
  `--bz-surface`, aligned to the first line of the title
  (`align-items: flex-start`, `margin-block-start: 1px` at 15px
  title). Checked: border `--bz-primary` at 2px equivalent (inset
  shadow technique, no layout shift), inner dot 10px filled
  `--bz-primary`, centred. The native input is visually hidden but
  focusable; the disc is drawn, per inputs.md 5.5. Hit area is the
  whole card, which exceeds the 44px floor in both axes.
- Icon tile: 44x44px, `border-radius: var(--bz-radius-sm)` (8px),
  background `--bz-surface-muted`, glyph 28px (seat-18 picker size),
  colour `--bz-primary-text` at rest. The tile is decorative
  (`aria-hidden="true"` on the SVG, no title, no role). Tile
  background and glyph colour are identical for every kind and every
  provider; the only state changes permitted are the disabled muted
  treatment (section 9.4) and the selected treatment below.
- Gaps: radio-to-tile 10px, tile-to-text 12px, text-to-amount column
  minimum 12px. Amount column never shrinks below its widest amount.
- Title: 15px, weight 600, line-height 1.45, `--bz-text`. Selected
  card title weight 700. Provider name, where the host supplies one,
  is part of the title text at the same size, weight, and colour —
  e.g. "Mobile banking — {provider}". No part of the title is
  styled as a logo.
- Split line (when the method splits, section 5): 14px, weight 600,
  `--bz-text`, directly under the title. This line leads the copy;
  no description, badge, or saving claim may precede it.
- Description line (optional host text): 13px, weight 400,
  line-height 1.45, `--bz-text-muted`, under the split line. Maximum
  two lines visually; longer host text wraps, never ellipsises,
  because descriptions carry conditions.
- Fee/total line: 13px, weight 500, `--bz-text-muted` for the words,
  `--bz-text` weight 600 for the figures, under the description.
  Always rendered for every available and disabled method
  (section 5.1). This line is not optional and cannot be suppressed
  by host data.
- Amount column (inline-end): the headline figure for the method
  (section 5.2), label above figure. Label 12px weight 500
  `--bz-text-muted`; figure 17px weight 700 `--bz-text`, tabular.
  The figure is the amount the buyer must have ready first (due on
  delivery for COD, pay-now for prepaid, first instalment for EMI),
  because that is the number the buyer acts on.
- Detail region (selected card only): separated by a 1px dashed
  divider in `--bz-border`, `margin-block-start: 12px`,
  `padding-block-start: 12px`, text 13px/1.55 `--bz-text`, with
  amount figures weight 600. Contents per kind in section 6.
  Unselected cards render no detail region and reserve no space for
  it; selection moves layout, which is acceptable here because the
  buyer caused it by tapping, and focus stays on the selected radio
  (section 10.2). Detail expansion animates per section 14.3.

Selected card treatment — three cues, never tint alone (inputs.md
5.5): border `--bz-primary` at 2px equivalent (inset shadow, no
layout shift), background `--bz-primary-soft`, filled radio dot,
plus title weight 700 as a fourth cue. The icon tile background
becomes `--bz-surface` so the glyph keeps its contrast pair on the
tint; glyph colour unchanged. COD selected uses the same treatment;
the Phase 1 "COD calm primary-soft" ruling is satisfied by the
shared selected treatment, and COD gets no special colour of its
own, because a calmer or louder COD card than other methods would
be steering.

Hover (fine pointers only): border colour `--bz-primary-text`,
background unchanged. No lift, no shadow, no scale. Hover never
applies to disabled cards.

### 4.2 What is never on a card

- No badge slot. The current component's `badge` field is deleted
  (section 12.6). A host recommendation renders only as a reason
  sentence in the description position ("Recommended for orders
  outside Dhaka because no advance is needed"), never as a pill,
  star, or "Popular" / "Best" label. Unreasoned recommendation is
  unrepresentable: there is no field for it.
- No saving or discount claim unless it is a realised poisha amount
  with its condition (section 6.4). No percent-only claims.
- No countdown, stock, viewer count, or urgency copy. Payment method
  choice is never urgent.
- No "secure", "safe", "trusted", "guaranteed", or shield imagery.
  Trust claims follow the Phase 1 guarantor + scope + limit + remedy
  rule and belong to `bz-trust-badge` / assurance list composition,
  not to a payment card.
- No credential field, account number, or masked account display
  beyond a host-supplied masked label in the title or description
  text (e.g. "Wallet ····4821" as plain text). The component never
  formats, validates, or echoes account identifiers itself.

## 5. Fee, total, and split: the card face contract

### 5.1 Fee line: always present, three honest forms

Every card carries exactly one fee/total line. The host supplies
`feeState` per method; there is no default.

| `feeState` | Required fields | Rendered line |
|---|---|---|
| `exact` | `feePoisha` > 0, `totalPoisha` | "Fee ৳25 · Total with this method ৳1,395" |
| `none` | `feePoisha` = 0, `totalPoisha` | "No extra fee · Total with this method ৳1,370" |
| `pending` | no `feePoisha`, `totalPoisha` absent or partial | "Fee calculated at the next step · Total before fee ৳1,370" |
| `range` | `feeMinPoisha`, `feeMaxPoisha`, min < max | "Fee ৳10 – ৳25 depending on amount · Total ৳1,380 – ৳1,395" |

- `pending` exists because some fees genuinely depend on a later
  fact (final parcel weight, provider tier). It must name when the
  fee becomes known: host supplies `feePendingReason` ("calculated
  after the delivery zone is confirmed"); without it the line reads
  "Fee not yet known — you will see it before you pay". A pending
  fee never blocks selection, but the place-order composition must
  not present a final total while any selected-method fee is
  pending (buttons.md pending-fee rule; host obligation, section
  15.3).
- `range` total is host-supplied as `totalMinPoisha` /
  `totalMaxPoisha`; the component reconciles both ends
  (section 12.5) and never computes them.
- Fee wording names who charges it where the host asserts it:
  `feeChargedBy` enum `marketplace | provider | bank | courier`,
  rendered as "Provider fee ৳25" / "COD fee ৳40". Absent
  `feeChargedBy`, the word is the neutral "Fee". The component never
  guesses the charger.
- A fee that is waived by a promotion is `exact` with the waived
  amount shown as a saving line (section 6.4), not `none`: "Fee
  ৳25 · waived with coupon PAYFREE · Total ৳1,370". Waiver without
  the instrument named does not render; it degrades to `exact`.

### 5.2 Headline figure and split line per kind

The amount column and split line are determined by kind and host
amounts. `payNowPoisha`, `dueOnDeliveryPoisha`, and
`laterPoisha` are the three timing buckets; every method's
`totalPoisha` is the sum of its buckets (reconciled, section 12.5).

| Kind | Headline label + figure | Split line (under title) |
|---|---|---|
| `cod`, advance 0 | "Pay on delivery" + due | "Pay {due} to the rider on delivery · Nothing to pay now" |
| `cod`, advance > 0 | "Pay on delivery" + due | "Pay {advance} now + {due} on delivery" |
| `mobile-banking` | "Pay now" + total | none (single timing) |
| `card` | "Pay now" + total | none |
| `bank-transfer` | "Pay now" + total, or "Pay by {date}" + total where host supplies `payBy` | settlement note in description |
| `wallet`, balance covers | "Pay now" + total | "From your wallet balance {balance} · {remaining} left after" |
| `wallet`, balance short | "Pay now" + total | "{balance} from wallet + {remainder} by {remainder method label}" |
| `emi` | "First instalment" + instalment (or "Monthly" where first is later, host-stated) | "{count} instalments of {instalment} · Total payable {totalPayable}" |

- COD with zero advance states "Nothing to pay now" in words, never
  ৳0 and never omission — mirroring price-summary 5.2, because the
  absence of an advance is itself information the buyer checks.
- Wallet remainder: the remainder method is named by host label
  text; if the host cannot name how the remainder is paid, the
  wallet method is disabled with reason "Balance {balance} does not
  cover this order" rather than presenting a split with a hole.
  Wallet balance and expiry are host facts; expiry, where supplied,
  renders in the detail ("Balance expires {date}"), never as urgency
  on the card face.
- EMI headline is never the total and never the monthly figure
  alone: split line always pairs instalment with count and total
  payable (section 6.5).

### 5.3 Agreement with price-summary

The picker and `bz-price-summary` read the same host values and must
never disagree. For the selected COD method, `payNowPoisha` and
`dueOnDeliveryPoisha` here equal `pay-now-poisha` and
`due-on-delivery-poisha` there, and the split sentence wording
matches price-summary 5.4 ("Pay ৳120 now and ৳1,250 on delivery").
Where the summary is in incomplete state (pending delivery or fee),
the picker card takes the same structural qualifier: headline figure
renders with the trailing "+ delivery" construction and label
"Pay on delivery (before delivery charge)", exactly as
price-summary 5.3. Presenting an incomplete due as the exact rider
amount is banned in both components with the same mechanism.

## 6. Selected-card detail: next step, per kind

The detail region answers, before commitment: what happens next,
what the buyer will be asked for and where, what it costs in total,
and what happens if it goes wrong. Copy below is the built-in
English default template set (section 13); every string is
attribute/catalogue overridable, and host facts are interpolated,
never invented. Detail renders only on the selected card; the fee
line and split line (section 5) already carry the cost facts on
every card, selected or not, so comparison never requires selecting
each method in turn.

### 6.1 `cod`

Required host facts: `payNowPoisha`, `dueOnDeliveryPoisha`. Where
advance > 0, additionally `advanceReason` and
`advanceRefundTerms`, both mandatory — an advance without stated
refund terms does not render as a bare amount; the card degrades to
the per-card error treatment (section 9.7) and cannot be selected
until the host supplies terms. This mirrors price-summary 5.2.

Detail lines, in order:

1. Timing sentence. Advance 0: "Nothing to pay now. Hand {due} to
   the rider when your parcel arrives." Advance > 0: "Pay
   {advance} now as the {advanceReason}. Hand {due} to the rider
   when your parcel arrives."
2. Advance refund terms, verbatim host text, where advance > 0.
3. Inspection rights, verbatim host text, where supplied
   ("You may inspect the parcel before paying. Opening the sealed
   inner pack counts as acceptance."). The component supplies **no
   default inspection claim**; absent host text, no inspection line
   renders, and the showcase fixture must not imply one. Inspection
   at the door is distinct from post-delivery return (Phase 1
   returns ruling); copy must not merge them.
4. Per-parcel dues, where the host supplies them: one sub-row per
   parcel ("Parcel 1 — pay {amount} on delivery"), reconciled to
   the combined due (section 12.5). A combined figure over
   separately arriving parcels without the split sets the buyer up
   to overpay the first rider; hosts that cannot supply per-parcel
   dues must not compose multi-parcel COD (price-summary 5.2,
   adopted unchanged).
5. How the advance is paid, where advance > 0: host label of the
   advance method ("Advance paid by mobile banking at the next
   step"). The advance handoff follows the same PIN rule as
   section 7.

Risk-tiered advance (Phase 1 COD trust: delivery-charge advance
outside Dhaka) is a host policy expressed through `payNowPoisha`
and `advanceReason`; the component never decides who owes an
advance, never labels a buyer or zone as risky, and never explains
the tier ("outside Dhaka orders need an advance" is host copy if
the host chooses to state it in `advanceReason`).

### 6.2 `mobile-banking`

Required host facts: fee fields (section 5.1), `providerLabel`
(the plain-text provider name used in trust copy; may equal the
title). Detail lines:

1. Handoff sentence: "You will continue to {providerLabel} to
   finish paying {total}." Where the handoff is a redirect, an app
   switch, or a payment request sent to the buyer's account, the
   host states which via `handoffKind` enum
   `redirect | app-switch | payment-request`, and the sentence
   names it exactly: redirect — "You will be taken to
   {providerLabel} to finish paying."; app-switch — "The
   {providerLabel} app will open to finish paying."; payment-request
   — "A payment request for {total} will be sent to your
   {providerLabel} account. Approve it in the {providerLabel} app."
   Absent `handoffKind`, the neutral first sentence renders; the
   component never guesses the mechanism.
2. Trust-boundary sentence (section 7.1, mandatory, not
   suppressible).
3. Fee restatement where fee > 0: "Includes {feeChargedBy} fee
   {fee}. The amount you approve with {providerLabel} is {total}."
   The approved amount and the card total must be the same figure;
   if the provider adds its own charge on top at approval time, the
   host must model it in `feePoisha` before handoff or use
   `feeState: range` — a charge first seen on the provider screen
   is the drip-pricing failure this component exists to prevent.
4. Account hint, where the host supplies a masked label: "Paying
   from account ····{lastDigits}" as plain text. The component
   never asks for, validates, or reformats the account number.
5. Refund destination, where supplied: "Refunds for this order go
   back to your {providerLabel} account." Refund journeys are
   distinct per method (Phase 1); the component states the host's
   destination and never a generic "refunded in 7 days" without
   the host's clock and trigger.

### 6.3 `card`

Detail lines mirror mobile-banking with card wording: handoff to
the payment gateway named by host label where supplied ("You will
continue to {gatewayLabel} to enter your card details"), the
trust-boundary sentence in card form (section 7.2), fee restatement
where fee > 0, and instalment cross-reference only where the host
offers EMI on this card — as text naming the EMI method, never as
an embedded EMI selector inside the card card. Saved-card display
is a host masked label in the title ("Card ····4821"); the
component never renders card-brand marks, network names as logos,
or expiry/CVV fields. Card type words ("Visa", "Mastercard") may
appear only as plain host label text under the same uniform-styling
rule as provider names.

### 6.4 `bank-transfer`, `wallet`, and saving lines

Bank transfer detail: account-name verification state where the
host asserts it ("Account name checked: {accountName}" — rendered
only with host-supplied `accountNameVerified: true` and the name;
an unverified destination renders "Check the account name matches
{accountName} before you send"), expected settlement where supplied
("Usually confirmed within {host duration} of sending"), and the
order-reference instruction where supplied ("Use reference {ref}
so we can match your payment", reference in mono per typography
allowlist). The component never displays a full account number it
was not given as display text, and never invents settlement times.

Wallet detail: balance, amount applied, remainder handling
(section 5.2), expiry where supplied, and refund destination
("Refunds return to your wallet balance" or host text). Wallet is
collect-then-apply (Phase 1 voucher ruling applied to balance):
the card shows the usable effect on this order, never a headline
balance larger than what can be spent here without the applied
amount beside it.

Saving lines (any kind): a method-specific saving renders only as
realised poisha with its instrument and condition — "Save {amount}
with coupon {code}", "Cashback {amount} credited to your wallet
after delivery". Percent-only, "up to", and cashback presented as
an immediate price reduction are banned. A saving never reduces
the headline figure unless the host's `totalPoisha` already
reflects it, in which case the line explains the total rather than
promising a second reduction.

### 6.5 `emi`

Required host facts: `instalmentPoisha`, `instalmentCount`,
`tenureMonths`, `totalPayablePoisha`, `cashPricePoisha` (the
non-EMI total for the same order), `lenderLabel`. All mandatory;
missing any one degrades the card to per-card error (section 9.7),
because an EMI card without total payable is a price lie by
omission.

Detail lines:

1. "{count} monthly instalments of {instalment} over {tenure}
   months with {lenderLabel}."
2. "Total payable {totalPayable}. Cash price {cashPrice}. Extra
   cost of instalments {extraCost}." `extraCostPoisha` is
   host-supplied and reconciled as totalPayable − cashPrice
   (section 12.5); the component never derives an interest rate
   and never displays a percent rate it was not given as host text
   with its basis.
3. "0% interest" wording renders **only** when totalPayable equals
   cashPrice exactly (Phase 1 price ruling), and then as "No extra
   cost: total payable equals the cash price", with the percent
   form allowed only as host label text beside that sentence.
   Processing or documentation fees are part of totalPayable; a
   fee outside it makes the card invalid data.
4. First-instalment timing, host-stated: due now, or first due date
   ("First instalment due {date}"). Never assumed.
5. Eligibility and approval honesty: where approval is not
   guaranteed, host text states it ("Subject to bank approval. If
   not approved, no charge is made and you can choose another
   method."). The component never implies pre-approval.
6. Breakdown disclosure: a "EMI breakdown" text button with the
   `calculator` glyph (18px, paired label, 44px target) toggling a
   per-instalment table (instalment number, due date where
   supplied, amount) inside the detail region. `aria-expanded`
   reflects state; the table is real table markup. The disclosure
   is collapsed by default; the totals in lines 1–3 are never
   behind it.
7. Terms link: host-supplied `termsHref` (allowlisted scheme,
   section 12.4) rendered as "EMI terms" link text. An EMI method
   without a terms link still renders (terms may live at the
   lender), but the footer-chip rule (EMI chip must link terms)
   is a market-footer obligation, not duplicated here.

EMI is detail-first by design: it never appears as a price
headline on product cards through this component, and its
instalment figure is never shown without count and total payable
on the same card face (section 5.2).

## 7. The trust boundary: PIN and credential law

### 7.1 Mobile banking

Mandatory sentence on every selected mobile-banking card, built-in
default, overridable only to an equivalent host translation, never
removable: "Enter your PIN only in {providerLabel}. We never ask
for your PIN on this page." Where `handoffKind` is
`payment-request`, the sentence is: "Approve the request only in
the {providerLabel} app. We never ask for your PIN on this page."

### 7.2 Card and bank

Card: "Enter your card details only on the {gatewayLabel} page.
We never ask for your full card number on this page." Bank
transfer: "Send the transfer from your own bank app or branch. We
never ask for your bank password." Wallet: no credential sentence
(balance is already with the marketplace); instead, where spending
requires account confirmation, host text states the step.

### 7.3 Structural enforcement

- The component's shadow DOM contains exactly these interactive
  elements: radio inputs, the EMI breakdown button, status-panel
  action buttons (section 8), and host-terms links. No text,
  password, number, tel, or one-time-code input exists in any
  template branch. The validator greps the component file for
  input types other than `radio` and fails the build (section 16).
- No slot accepts credential UI. Named slots are limited to
  section 12.3; slotted content is host composition outside the
  card, and the showcase must not demonstrate a PIN field inside
  or adjacent to the picker as if it were part of the pattern.
- Copy anywhere in the component never asks the buyer to share a
  PIN, OTP, or password with anyone, including support. Where a
  failure state offers a support path, the copy includes "Support
  will never ask for your PIN or code" when the host supplies a
  support action (section 8.3).

### 7.4 Footnote

When any handoff method (`mobile-banking`, `card`, `bank-transfer`)
is present in the list, selected or not, a footnote under the group
renders at 12px `--bz-text-muted`: "You finish paying with your
provider. This page never asks for your PIN, password, or full card
number." The footnote exists because buyers compare cards before
selecting; the trust boundary must be visible before the first tap,
not only inside the selected card's detail. It is part of the
group's accessible description (section 10.1), not a live region.

## 8. Payment status states: pending, unknown, failed, succeeded

Selection is only half the component's life. After the host starts
a payment, the picker becomes the status surface for that attempt,
so the buyer is never left on a checkout page that looks payable
while money may already have moved. The host drives this with the
`status` attribute/property (section 12.2); the component never
polls, times out, or transitions status by itself.

Closed status vocabulary: `idle` (choosing), `starting` (host is
creating the attempt / redirecting), `awaiting-provider` (buyer is
with the provider or a payment request is outstanding),
`pending-unknown` (attempt made, outcome not yet known),
`failed`, `succeeded`. Absent `status` means `idle`; this is a
mechanical default, not a data default.

### 8.1 Status panel anatomy

In every non-`idle` status, a status panel renders above the card
list: surface `--bz-surface-raised`, border 1.5px
`--bz-border-strong`, radius `--bz-radius-md`, padding 16px.
Contents: status glyph 20px with heading (15px/600), money-state
sentence (14px/1.55), attempt reference where supplied (mono,
"Reference {attemptRef}"), last-checked time where supplied
("Last checked {time}", Asia/Dhaka rendering, section 13), and
action buttons (44px minimum, buttons.md variants). The attempted
method's card remains visible and marked; other cards follow the
locking rules of section 8.2.

Panel treatment by status — colour is never the only signal; each
status has a distinct glyph, heading word, and money sentence:

| Status | Glyph | Heading default | Money sentence default |
|---|---|---|---|
| `starting` | spinner (custom SVG arc) | "Starting payment" | "Do not close this page. You will continue to {providerLabel}." |
| `awaiting-provider` | `pay-mobile-banking` / kind glyph | "Waiting for {providerLabel}" | "Finish paying {total} with {providerLabel}, then come back here. Do not pay a second time." |
| `pending-unknown` | `warning-triangle` | "We do not know yet if this payment went through" | "Your money may already have been taken. Do not pay again until we confirm." |
| `failed` | `error-cross` | "Payment did not go through" | per money state, section 8.3 |
| `succeeded` | `check-disc` | "Payment confirmed" | "Paid {total} by {methodLabel}. Reference {attemptRef}." |

Warning tint (`--bz-warning-tint` background, `--bz-warning-text`
heading) is used for `pending-unknown` only; `failed` uses
`--bz-danger-tint` / `--bz-danger-text`; `succeeded` uses
`--bz-success-tint` / `--bz-success-text`; `starting` and
`awaiting-provider` stay neutral raised surface. Tint never
replaces the heading word.

### 8.2 Locking rules

- `starting`, `awaiting-provider`, `pending-unknown`: all radios
  are locked. Locked cards render at full opacity (muting would
  imply the information no longer matters), radios carry
  `aria-disabled="true"`, selection attempts are refused and
  announce the status heading (section 10.4). The attempted
  method's card keeps its selected treatment. No card is removed
  from the list; the buyer can still read every fee and split.
- `failed`: locking depends on money state (section 8.3). Only a
  resolved not-charged state unlocks re-selection.
- `succeeded`: radios locked permanently within this instance;
  the panel is a receipt summary. Hosts typically replace the
  whole checkout with confirmation composition; if they keep the
  picker mounted, it must not look re-payable.
- Locking never moves focus. If focus was on a radio when status
  changed, it stays there; the status change is announced via the
  polite live region (section 10.4), assertive for
  `pending-unknown` and `failed`.

### 8.3 Actions per status

- `pending-unknown`: primary action **"Check payment status"**
  (primary button, 48px), emitting `bz-payment-status-check`
  (section 12.7). The host re-queries the provider and updates
  `status` and `lastCheckedAt`. While a check is in flight the
  host sets `checking` (boolean); the button keeps its label and
  width, gains `aria-disabled="true"` and the spinner glyph, and
  duplicate activation is suppressed (buttons.md pending rule).
  Secondary action, only where the host supplies it: "Contact
  support" with the never-ask-for-PIN sentence (section 7.3).
  There is no "Pay again", "Try another method", or dismiss
  action in this state, and no host field can add one: the action
  set is closed per status.
- `awaiting-provider`: primary action "I have finished paying —
  check status" (same event), because returning buyers need a
  way to trigger confirmation; secondary "Cancel this attempt"
  only where the host asserts cancellation is safe
  (`canCancelAttempt: true`), emitting `bz-payment-cancel-request`.
  Cancel copy states the money consequence host-supplied ("If you
  already approved the payment, cancelling here does not refund
  it").
- `failed`: money state is mandatory host data, closed enum
  `moneyState: not-charged | charged-refund-pending |
  charged-refunded | unknown`. `unknown` is not a failure: it
  renders as `pending-unknown` regardless of the `status` value,
  because the component trusts the money state over the label.
  - `not-charged`: "No money was taken from your account." Radios
    unlock; primary action none (the buyer simply chooses again);
    the failed method may be re-selected. Failure reason, where
    the host supplies a specific one, renders verbatim ("Your
    provider declined the payment: insufficient balance"). Generic
    "Something went wrong" without a reason or next action does
    not render; absent a host reason the sentence is "The payment
    was not completed. No money was taken. You can try again or
    choose another method."
  - `charged-refund-pending`: " {total} was taken. A refund to
    {refundDestination} is in progress" plus host clock ("expected
    by {date}"). Radios stay locked until the host moves status;
    primary action "Check refund status" (same check event with
    `checkKind: refund`). Offering immediate re-payment while a
    refund is pending would double-charge the buyer; the component
    makes that composition impossible.
  - `charged-refunded`: "{total} was taken and has been refunded
    to {refundDestination}." Radios unlock.
- `succeeded`: no payment action. Optional host action "View
  order" link where supplied. Receipt glyph (`receipt`) may pair
  with a host receipt link; the component generates no receipt.

### 8.4 Timing honesty

The component shows no countdown, progress percent, or estimated
confirmation time unless the host supplies a real deadline or
window as data ("Providers usually confirm within {host window}"),
rendered as host text with its basis. Spinner follows the loading
contract: acknowledgement immediate, specific text by 1s (the
panel heading is that text), still-working wording is host-driven
via status copy updates, and there is no indefinite loader without
the check-status escape — `pending-unknown` is that escape, and
hosts must transition `awaiting-provider` to `pending-unknown`
when their own timeout expires rather than leaving a spinner
forever (host obligation, section 15.3).

## 9. States

Component states and per-method states are orthogonal; both are
enumerated here so no combination is undefined.

### 9.1 Ready, nothing selected

Methods supplied, `value` absent or empty: no card selected, no
detail region anywhere, fee/split lines fully rendered for
comparison. This is the correct first paint for a fresh checkout.
Pre-selecting COD (the current component's default) or the
cheapest or highest-margin method is banned; a host may supply an
initial `value` only from a real buyer signal (previous choice on
this device, deep link, resumed checkout), and that provenance is
a host obligation the showcase must model honestly (section 15).

### 9.2 Ready, selected

One card selected with detail expanded (section 6). Changing
selection patches in place: border/tint/weight/dot move, detail
region moves, focus stays on the newly selected radio, scroll
position is preserved, and no card node is recreated (Phase 1
no-full-rerender rule). Node identity of every card is stable
across selection, fee updates, and status changes.

### 9.3 Loading

Host sets `loading` while methods/fees are being fetched. The
component renders the legend and exactly `loadingCount` skeleton
cards (host-supplied, default mechanical value 3) matching card
geometry box-for-box: 64px minimum height, tile block 44x44,
title bar, fee-line bar, amount block at inline-end. Skeletons are
`aria-hidden`; the fieldset carries `aria-busy="true"` and a
visually hidden status "Loading payment methods". No skeleton
shows a method name, fee, or amount — invented content in a
skeleton is still invention. Skeleton appears only after the
loading-contract delay (300–400ms host-side); the component
renders it immediately when `loading` is set, because the delay
decision belongs to the host that knows the fetch. Timeout to
error is likewise host-driven: the host clears `loading` and sets
`error` (section 9.6). There is no indefinite skeleton state the
component sustains by itself.

### 9.4 Per-method disabled

Host supplies `disabled: true` with mandatory `disabledReason`
(host text) and optional closed `disabledReasonKind`:
`not-offered-for-item | not-offered-for-zone | amount-limit |
account-required | provider-down | balance-insufficient |
approval-required | other`. A disabled method without a reason is
invalid data and degrades per section 9.7 — a greyed card with no
explanation is a dead end.

Treatment: card background `--bz-surface-muted`, title and amounts
`--bz-text-muted`, icon tile background `--bz-surface`, glyph
`--bz-text-muted`, radio disc border `--bz-border`, no slash
overlay, no opacity reduction below text contrast floors (muted
tokens already meet them; stacking opacity on top is banned).
Reason line renders in the description position at 13px
`--bz-text-muted` with weight 500, prefixed by no icon (the words
carry it). Fee/total line still renders where known, so the buyer
can see what the method would have cost; where the fee is unknown
because the method is down, the fee line reads "Fee unavailable
while this method is unavailable" rather than pending wording that
implies it will resolve during this checkout.

Focusable-disabled (inputs.md 5.5 ruling for this component): the
radio remains in the arrow-key sequence with
`aria-disabled="true"`; landing on it announces title plus reason
(section 10.2); attempting selection (Space, click, tap) refuses,
keeps the previous selection, and announces the reason once.
Clicking a disabled card never selects it and never emits a change
event. Amount-limit reasons state the limit ("Available for
orders up to {limit}"), because a limit without its number is not
actionable.

### 9.5 Invalid group (required, nothing selected at submit)

Host sets `invalid` (boolean) and optionally `errorMessage` after
a submit attempt with no selection, or when the selected method
became unavailable. Rendering: error row under the group, 14px
`--bz-danger-text`, `error-cross` glyph 16px paired, default text
"Choose how you will pay" (host-overridable to match the
error-summary wording exactly, GOV.UK pattern: summary link text
and inline text identical). Legend colour does not change.
`aria-invalid="true"` on the fieldset and `aria-describedby`
pointing at the error row; the summary link targets the first
enabled radio (section 10.2). Selecting any method clears the
visual error immediately (reward early); the host clears
`invalid`, and the component also hides the row optimistically on
selection so the buyer is not scolded for a fixed mistake while
the host round-trips. No shake animation, ever.

If the selected method becomes disabled or is removed by a host
update, selection does not silently jump to another method. The
component keeps `value`, renders the now-disabled card with its
reason and a "No longer available — choose another method" line,
and emits no change event; the host decides whether to clear
`value` and set `invalid`. Silent substitution of a payment
method is a money-integrity violation.

### 9.6 Component error and empty

- `error` (string, host message): methods could not be loaded.
  Renders legend, an error panel (danger tint, `error-cross`,
  host message stating effect and next action), and a "Try again"
  secondary button emitting `bz-payment-retry` where the host sets
  `canRetry`. No cards, no skeleton, no fallback default methods.
  The current component's fall-through to `DEFAULT_OPTIONS` on
  parse failure is deleted; a checkout that cannot load payment
  methods must say so, not invent bKash and Nagad.
- Empty: `methods` is an empty array (honoured, per API grammar):
  renders legend and one neutral line, "No payment methods are
  available for this order", plus host `emptyMessage` where
  supplied with the reason and next action (contact, change
  address, split order). Empty is not an error tint; it is a
  factual state. The `empty-state` component's `payment` kind is
  the host-composition alternative for full-page emptiness; inside
  checkout, this inline form is canonical (conflict C6).

### 9.7 Invalid data, per card and whole list

Validation is structural and total; partial rendering of a broken
method is banned because a half-rendered payment card misleads
about money.

- Per-card invalid (missing mandatory kind fields, negative or
  non-integer poisha, advance without refund terms, EMI without
  total payable, unknown kind, disabled without reason, feeState
  inconsistent with fields): that card renders as unavailable —
  title where known, otherwise "Payment method unavailable",
  reason line "This payment method cannot be shown right now",
  no amounts, focusable-disabled. Other cards render normally.
  The broken card's figures never render, even the ones that look
  fine, because reconciliation has already failed.
- Whole-list invalid (duplicate `value`, `methods` not an array,
  reconciliation failure on the selected method's split): the
  component renders the error state (9.6) with default message
  "Payment options could not be shown. No payment has been
  taken." Money-state wording is mandatory even here.
- Invalid input never renders ৳0, never selects a fallback, never
  throws into the host page. A `bz-payment-error` event with a
  closed `code` (section 12.7) reports the failure for host
  telemetry; the event detail contains codes and method values
  only, never amounts or labels (never-log-detail).

### 9.8 Busy (host-level)

`disabled` on the component (whole picker inert, e.g. while the
order is being placed by another path): fieldset disabled
semantics, cards keep full information at muted treatment,
status panel actions also inert. Distinct from status locking
(8.2), which keeps information at full strength; whole-component
`disabled` is for contexts where the checkout itself is closed,
and hosts must not use it to simulate payment locking.

## 10. Accessibility

### 10.1 Group semantics

Native `<fieldset>` with `<legend>` (default "Payment method",
host-overridable via `label` attribute / strings catalogue).
Group hint and trust footnote are referenced by
`aria-describedby` on the fieldset. Required state: where the host
marks the group `required`, the legend gains the required marker
per inputs.md (both required and optional are rendered where the
form mixes them; in a checkout where payment is always required,
the marker follows the host form's convention, and the component
never decides). Form association: the component is form-associated
(`ElementInternals`), submitting the selected `value` under the
host `name`, participating in constraint validation as a required
radio group where `required` is set. Where form association is
unsupported, the native radios still carry `name`/`value` inside
the shadow tree and the host reads `value` property — the fallback
is documented, not silent.

### 10.2 Keyboard and focus

- One tab stop for the group (native radio behaviour): Tab lands
  on the selected radio, or the first enabled radio where nothing
  is selected, or the first radio where all are disabled.
- Arrow keys move within the group including onto
  focusable-disabled cards (section 9.4); moving onto an enabled
  card selects it (native radio semantics), moving onto a disabled
  card focuses without selecting and announces the reason.
  Home/End move to first/last card. Space selects the focused
  enabled card where arrows have not.
- Focus indicator: double ring (2px inner `--bz-focus-inner`, 3px
  outer `--bz-focus-ring`, 5px footprint, focus-forced-colors.md)
  around the whole card, since the card is the label and the hit
  area. The ring is inset where a clipping ancestor would cut it;
  scroll-padding follows the spacing-layout formula so the focused
  card is never hidden under sticky checkout chrome.
- Focus is never moved by the component except: error-summary
  activation targets the first enabled radio (host-initiated), and
  status-panel primary action receives focus only where the host
  explicitly requests it after a user-triggered check completes.
  Selection, fee updates, and status changes preserve focus and
  node identity (section 9.2).
- The EMI breakdown button and status actions are separate tab
  stops after the group, in DOM order. Terms links likewise.
  Nothing inside a card label is separately focusable except the
  breakdown button and links in the detail region, and activating
  them never toggles selection (event handling stops label
  activation for interactive descendants).

### 10.3 Accessible names

Each radio's accessible name is assembled as a whole template, in
reading order, spelling currency and timing:

- COD advance: "Cash on delivery. Pay 120 taka now as the delivery
  charge advance, and 1,250 taka on delivery. No extra fee. Total
  1,370 taka."
- Mobile banking: "Mobile banking, {provider}. Fee 25 taka. Total
  with this method 1,395 taka. You will finish paying with
  {provider}; your PIN is never asked for on this page."
- EMI: "EMI with {lender}. 12 instalments of 1,150 taka. Total
  payable 13,800 taka. Cash price 12,500 taka."
- Disabled: "{title}. Unavailable. {reason}." plus fee/total where
  known.
- Pending fee: the pending wording is part of the name; a screen
  reader user must not hear a total the sighted user sees qualified.

The visible text and the accessible name carry the same figures;
the name adds only timing/trust clauses already visible in detail
or footnote. Amounts in names use the same numeral system as the
visible amounts (section 13), with lakh grouping preserved in
text form. The detail region is referenced by `aria-describedby`
on the selected radio so its terms are available without being
forced into the name.

### 10.4 Announcements

One polite live region inside the component, outside any
`aria-busy` container; one assertive region for
`pending-unknown` and `failed` transitions only.

- Selection change: no announcement beyond native radio checked
  state (the name already carries the figures). Announcing again
  would double-speak.
- Fee or split change on the selected method (host update, e.g.
  zone confirmed): polite, debounced 600ms, whole sentence: "Cash
  on delivery updated. Pay 120 taka now and 1,310 taka on
  delivery." Was/now where the total changed: "Total with this
  method is now 1,430 taka, was 1,370 taka."
- Disabled refusal: polite, the reason sentence, once per attempt.
- Status transitions: polite for `starting`,
  `awaiting-provider`, `succeeded`; assertive for
  `pending-unknown` and `failed`, carrying heading plus money
  sentence. Check-in-flight and check-completed-with-no-change
  announce politely ("Still confirming with {provider}. Last
  checked {time}.") so repeated checks are not silent.
- Invalid group: announced through the error-summary pattern
  (focus to summary, identical wording), not through this live
  region; the inline error row is `aria-describedby` content, not
  a second announcement. Single-announcement discipline holds.

### 10.5 Target size and pointer

Whole card is the target: minimum 64px block, full container
inline size. Breakdown button, status actions, and terms links:
44px minimum block, 48px for the pending-unknown primary action.
No hover-only information anywhere; every fact is visible text or
in the selected detail. Pointer activation on a disabled card
refuses with the reason announced and, where the reason line is
off-screen in a long list, scrolled into view without moving
focus.

## 11. Layout: mobile, desktop, container behaviour

Container queries own component layout; viewport queries are page
chrome only (Phase 1 responsive ruling). The picker is a single
column at every width. This is deliberate and is conflict C2: fee
and total comparison is a vertical scan, cards carry sentences,
and a two-column card grid would break amount-column alignment and
reading order for marginal space saving. Checkout's two-column
layout at 900px container (spacing-layout) places the picker in
the main column and price-summary in the side column; the picker
itself does not split.

- Container below 360px: icon tile 40x40px, glyph 24px; amount
  column moves below the fee line, inline-start aligned, label and
  figure on one line ("Pay on delivery ৳1,250"), because a
  squeezed amount column wraps figures. Split line and fee line
  remain above it. Nothing is hidden; the card grows taller.
- Container 360–599px (typical phone checkout): anatomy as
  section 4.1. Cards full-bleed to the checkout column padding;
  the component adds no outer margin.
- Container 600px and up: card padding inline grows to 20px;
  title 16px; headline figure 18px. Maximum card inline size
  640px; beyond that the list does not stretch, because fee lines
  become hard to scan across a wide card. The host column may be
  wider; the picker left-aligns within it (inline-start).
- Long lists (more than 6 methods, e.g. many banks): the list
  still renders in full; no collapse, no "show more", no search.
  Hiding payment methods behind a disclosure steers choice.
  Hosts with many bank options should group by kind upstream
  (one bank-transfer method with bank choice at handoff) rather
  than flooding the picker; the component imposes no cap but the
  showcase demonstrates at most 8.
- Sticky behaviour: the picker is never sticky. The sticky
  place-order bar (host composition, buttons.md) carries the
  selected method's pay-now or due figure with the same qualifier
  rules as section 5.3, and must never disagree with the card.
  One sticky bar at a time replaces the bottom nav (touch ruling);
  the picker adds no second bar.
- Text scaling to 200% and Bangla line-heights: cards grow, amount
  column wraps below content before any figure truncates, radio
  and tile stay top-aligned. No fixed card height anywhere.
- Safe-area: the component has no fixed positioning; host checkout
  chrome owns insets. Overscroll and modal rules do not apply;
  the picker is never rendered inside a dialog by this spec
  (checkout section composition owns any sheet presentation).

## 12. API (Phase 1 grammar)

### 12.1 Grammar compliance

Closed attribute types only; one copied parser per type; invalid
renders unavailable/empty, never 0, never a default choice. No
data defaults ever: absent or invalid structured data renders the
empty/error states of section 9; empty array is honoured. Only
presentational/mechanical defaults are permitted (`status: idle`,
`loadingCount: 3`, built-in English string templates). Selection
is always `value`; identity in events is the method `value` plus
`kind`; state attributes are `disabled` / `loading` / `invalid`;
kind enums use `kind`. Every attribute has a camelCase property
with pre-upgrade property capture. The component is controlled:
user interaction emits an intent event and updates internal
checked state optimistically for radio responsiveness, but the
host's `value` is authoritative — if the host sets `value` back,
the UI follows without emitting a second event (no-op suppression:
re-selecting the already-selected method emits nothing). Named
slots only; internals private. This redesign ships in the one
breaking release with the migration table of section 12.6; no
alias shims inside the component.

### 12.2 Attributes (scalar)

| Attribute | Type | Meaning |
|---|---|---|
| `value` | string | Selected method value. Absent/empty = nothing selected. Never defaulted. |
| `name` | string | Form field name for the radio group. Default mechanical value `payment-method`. |
| `label` | string | Legend text override. |
| `required` | boolean (presence) | Group required for form validation. |
| `disabled` | boolean (presence) | Whole picker inert (section 9.8). |
| `loading` | boolean (presence) | Skeleton state (section 9.3). |
| `loading-count` | count | Skeleton cards, 1–8. Mechanical default 3. |
| `invalid` | boolean (presence) | Invalid-group state (section 9.5). |
| `error-message` | string | Inline error text; must match error-summary wording. |
| `error` | string | Component error message (section 9.6). Presence selects error state. |
| `can-retry` | boolean (presence) | Show retry button in error state. |
| `empty-message` | string | Host reason/next-action for empty state. |
| `status` | enum | `idle \| starting \| awaiting-provider \| pending-unknown \| failed \| succeeded`. Invalid value renders `pending-unknown` treatment (fail safe toward do-not-pay-again), never `idle`. |
| `checking` | boolean (presence) | A status/refund check is in flight (section 8.3). |
| `attempt-ref` | string | Host attempt reference, display text only. |
| `last-checked-at` | offset datetime | Last status check instant; rendered in Asia/Dhaka. |
| `money-state` | enum | `not-charged \| charged-refund-pending \| charged-refunded \| unknown`. Mandatory in `failed`; `unknown` forces pending-unknown rendering. |
| `failure-reason` | string | Specific host failure reason, verbatim. |
| `refund-destination` | string | Host text naming refund destination. |
| `refund-expected-at` | offset datetime | Host refund clock deadline. |
| `can-cancel-attempt` | boolean (presence) | Host asserts attempt cancellation is safe. |
| `cancel-consequence` | string | Money consequence of cancelling, host text. |
| `support-href` | url (allowlisted) | Support action in pending-unknown. |
| `locale` | string | Locale resolution input (section 13). |
| `numerals` | enum | `latn \| beng` numeral system for amounts. |
| `strings` | json | String catalogue overrides (section 13); property preferred. |

Money never travels as scalar attributes on this component: all
amounts live in the structured `methods` data, because a fee
without its method context is meaningless and scalar money
attributes would invite partial updates that break reconciliation.

### 12.3 Structured data and slots

`methods` property (array) with JSON attribute equivalent of the
same schema. Each entry:

```text
{
  value: string (required, unique, unlocalised),
  kind: cod | mobile-banking | card | bank-transfer | wallet | emi,
  label: string (required, host text, may name provider plainly),
  description?: string,
  disabled?: boolean,
  disabledReason?: string (required when disabled),
  disabledReasonKind?: closed enum (section 9.4),
  feeState: exact | none | pending | range (required, no default),
  feePoisha?: int, feeMinPoisha?: int, feeMaxPoisha?: int,
  feeChargedBy?: marketplace | provider | bank | courier,
  feePendingReason?: string,
  totalPoisha?: int, totalMinPoisha?: int, totalMaxPoisha?: int,
  payNowPoisha?: int, dueOnDeliveryPoisha?: int, laterPoisha?: int,
  baseTotalPoisha: int (order total before method fee, required),
  // cod
  advanceReason?: string, advanceRefundTerms?: string,
  inspectionTerms?: string, advanceMethodLabel?: string,
  parcelDues?: [{ label: string, duePoisha: int }],
  // handoff kinds
  providerLabel?: string, gatewayLabel?: string,
  handoffKind?: redirect | app-switch | payment-request,
  accountMaskLabel?: string, refundDestinationLabel?: string,
  // bank-transfer
  accountName?: string, accountNameVerified?: boolean,
  settlementNote?: string, paymentReference?: string, payBy?: date,
  // wallet
  balancePoisha?: int, appliedPoisha?: int, remainderPoisha?: int,
  remainderMethodLabel?: string, balanceExpiresAt?: date,
  // emi
  instalmentPoisha?: int, instalmentCount?: count,
  tenureMonths?: count, totalPayablePoisha?: int,
  cashPricePoisha?: int, extraCostPoisha?: int, lenderLabel?: string,
  firstInstalmentNote?: string, approvalNote?: string,
  termsHref?: url, instalmentSchedule?: [{ label, dueAt?, amountPoisha }],
  // saving
  saving?: { amountPoisha: int, instrumentLabel: string,
             conditionNote: string }
}
```

Unknown fields are ignored; missing mandatory fields degrade the
card (section 9.7). Host strings are escaped data, never markup.
URLs (`termsHref`, `support-href`) pass the href allowlist
(`https:`, `http:`, relative, `tel:` for support); other schemes
render the link absent, never a sanitised guess.

Named slots: `hint` (group hint under legend), `footnote-extra`
(host assurance text after the trust footnote, e.g. a trust-badge
composition). No slot inside a card, no slot for actions, no
default slot. Slotted content is host-owned and must not contain
credential fields (section 7.3); the component cannot enforce
host composition beyond documenting the ban and the showcase
never demonstrating it.

### 12.4 Parsers and validation

Integer poisha parser: accepts JSON numbers that are safe integers
>= 0 and attribute strings matching `^[0-9]+$`; rejects floats,
negatives, exponent forms, and grouped strings. Datetime parser:
ISO 8601 with offset required; naive datetimes are invalid (clock
honesty). Enum parsers: exact match against the closed set;
unknown enum values follow each field's stated failure mode
(`status` fails safe to pending-unknown treatment; `kind` fails to
unavailable card; `feeState` fails the card). Boolean attributes
are presence-only; `disabled="false"` still disables, per HTML
convention, and the validator warns hosts in docs.

### 12.5 Reconciliation (normative arithmetic)

Checked on every data update, per method, in integer poisha:

1. `baseTotalPoisha + feePoisha = totalPoisha` for `exact`/`none`.
   For `range`, both ends reconcile. For `pending`, no total
   check; `totalPoisha`, if supplied, must equal `baseTotalPoisha`
   and renders as "Total before fee".
2. Timing buckets sum to total: `payNowPoisha +
   dueOnDeliveryPoisha + laterPoisha = totalPoisha`, treating an
   absent bucket as not-applicable only where the kind permits
   (prepaid kinds: `payNowPoisha = totalPoisha`; COD:
   `laterPoisha` absent; EMI: buckets reconcile against
   `totalPayablePoisha`, with `payNowPoisha` the first instalment
   where due now, else 0 with `firstInstalmentNote` mandatory).
3. COD: `parcelDues` sum to `dueOnDeliveryPoisha` where supplied.
4. Wallet: `appliedPoisha + remainderPoisha = totalPoisha` and
   `appliedPoisha <= balancePoisha`.
5. EMI: `extraCostPoisha = totalPayablePoisha − cashPricePoisha`
   and `extraCostPoisha >= 0`; `instalmentPoisha ×
   instalmentCount` must equal `totalPayablePoisha` or the
   schedule must reconcile exactly with a differing final
   instalment stated in `instalmentSchedule` (rounding remainder
   lives in the last instalment, stated, never hidden).
6. Saving: `saving.amountPoisha` never exceeds `totalPoisha`;
   where a waived fee is claimed, saving amount equals the fee.

Any failure: per-card error treatment (9.7), except failure on the
currently selected method during `starting` /
`awaiting-provider` / `pending-unknown`, where the status panel
and its money sentence remain authoritative and the card keeps its
last reconciled figures — figures must not change under a buyer
mid-payment. The host is notified via `bz-payment-error`.

### 12.6 Migration from the current component

| Current | Redesign | Note |
|---|---|---|
| `value` default `"cod"` | No default; absent = unselected | Preselection steering deleted |
| `DEFAULT_OPTIONS` (cod/bkash/nagad/card) | Deleted; absent methods = empty state | Invented methods deleted |
| `options` JSON `{value,label,description,badge}` | `methods` schema (12.3); `options` name retired | Breaking release, no shim |
| Letter glyphs `b` / `N` for providers | `pay-mobile-banking` for both | Brand imitation deleted |
| `badge` pill | Deleted; reason sentence only | Unreasoned recommendation unrepresentable |
| Button `role="radio"` cards | Native radio + label cards, fieldset/legend | Form association, native arrows |
| Stroke-2 ad-hoc icons, 22px | Seat-18 `pay-` marks, 28px, stroke 1.8 | Manifest keys only |
| Unknown value falls back to first option / wallet icon | Unknown kind = generic glyph + unavailable; unknown `value` = unselected + invalid path | No silent substitution |
| Full `innerHTML` re-render per change | Render once, patch in place, node identity stable | Focus/scroll preserved |
| `bz-payment-change {value}` | `bz-payment-change` full payload (12.7) | Identity + kind + fee/total poisha |

### 12.7 Events

Grammar `bz-entity-verb`, literal names, `bubbles: true,
composed: true`. Identity first in every payload. Money as integer
poisha plus `currency: "BDT"`. No event detail ever contains a
PIN, account number, card data, provider label, or free-text
reason — hosts must not log details wholesale regardless
(never-log-detail warning in the registry entry).

| Event | Cancelable | Detail |
|---|---|---|
| `bz-payment-change` | No | `{ value, kind, previousValue, feePoisha, feeState, totalPoisha, payNowPoisha, dueOnDeliveryPoisha, currency }` — amounts as supplied for the newly selected method; absent buckets omitted, never zero-filled |
| `bz-payment-status-check` | No | `{ value, kind, checkKind: payment \| refund, attemptRef }` |
| `bz-payment-cancel-request` | Yes (host may veto) | `{ value, kind, attemptRef }` |
| `bz-payment-retry` | No | `{}` (error-state retry intent) |
| `bz-payment-error` | No | `{ code, value? }` closed codes: `duplicate-value`, `invalid-method`, `reconciliation-failed`, `unknown-kind`, `missing-terms` |

Selection intent is not cancelable: the radio has already moved
(native semantics), and a host that cannot honour the selection
must set `value` back and explain via `invalid`/`errorMessage`,
not silently veto. Disabled-refusal emits no event (it is not a
selection); hosts needing analytics on refused taps listen at the
checkout level, not through a payment event that could be mistaken
for intent. Paired emission: `bz-payment-change` fires once per
actual change, after DOM patch, so handlers reading the component
see the new state.

## 13. Bangla, numerals, RTL

- Locale resolution: `locale` attribute, ancestor `lang`, document
  `lang`, English. String tiers: `strings` property catalogue,
  label attributes, built-in English defaults. No literals outside
  the defaults table; no fragment concatenation; whole templates
  with named placeholders (`{total}`, `{provider}`, `{due}`) so
  Bangla word order is the translator's, not the code's.
- Every user-facing string is overridable, including legend,
  fee-line templates, split templates, trust-boundary sentences,
  status headings and money sentences, disabled-reason prefix,
  accessible-name templates, and announcement templates.
  Host-supplied facts (labels, reasons, terms) are already in the
  host's language; the component never machine-translates them.
- Numerals: `numerals="latn"` default for amounts (Phase 1
  ratified); `numerals="beng"` renders Bengali digits in amounts,
  counts, and dates. Language and numerals are decoupled: Bangla
  copy with Latin amounts is a supported, expected combination.
  Lakh grouping applies in both numeral systems. Reference codes
  and masked account digits stay Latin always (identifiers).
- Bangla typography: system stack with Bangla faces appended
  (typography.md), Bangla line-height table for title/description/
  detail, no letter-spacing on Bangla or Arabic-script text,
  weight range 400–700 only. Card geometry has no fixed heights,
  so taller Bangla lines grow cards without clipping (section 11).
- Dates and times (`payBy`, `lastCheckedAt`, `refundExpectedAt`,
  instalment due dates): ISO instants or plain calendar dates in
  data, rendered in Asia/Dhaka, with absolute date always present
  beside any relative wording ("by 28 Dec" never bare "in 3
  days" for money deadlines).
- RTL: logical properties everywhere (`margin-inline-start`,
  `padding-inline`, `text-align: start`); amount column sits at
  inline-end and flips with direction. All six `pay-` marks are
  `keep` in the flip registry (seat 18) and never mirror;
  `refund-arrow`, where used in refund status copy, flips.
  Bidi isolation (`<bdi>` / `unicode-bidi: isolate`) wraps every
  amount, percent, reference, masked account label, and
  host-supplied provider or lender name, so mixed-direction text
  cannot reorder figures. Arrow-key direction follows native
  radio behaviour in RTL; the component adds no key handling of
  its own beyond disabled-refusal announcement.
- Truncation: grapheme-safe only, and never applied to amounts,
  reasons, terms, or trust sentences. Title truncation is banned;
  long provider names wrap.

## 14. Dark, forced-colors, reduced motion

### 14.1 Dark

Token names only; values from colour-dark-cvd.md. Standalone dark
precedence: `theme` attribute, then host tokens, then OS
preference, per the dark-mode ruling; the component carries the
alias block pattern (seat 85) with light literals and dark media
override so it is correct with no host theme. Elevation by
lightness tiers: cards `--bz-surface` on the checkout background,
status panel `--bz-surface-raised`, disabled cards
`--bz-surface-muted`, selected tint `--bz-primary-soft` via
color-mix with static fallback. Soft tints (warning/danger/
success) likewise. No per-provider colour exists to adapt.
Contrast pairs used here (text on surface/muted/primary-soft/
tints, muted text on muted surface, border-strong on surface,
primary dot on surface) are all in the canonical matrix; the
applier adds no new pair without a matrix entry.

### 14.2 Forced-colors

Closed system-colour vocabulary (focus-forced-colors.md):
card background `Canvas`, text `CanvasText`, border
`ButtonText`, selected border `Highlight` at 2px plus radio dot
`Highlight`, disabled text `GrayText` with reason still readable,
icon glyphs `CanvasText` (currentColor follows), status panel
border `ButtonText` with heading word carrying the state (tints
are dropped by the platform and must not be load-bearing), focus
ring `Highlight` double-ring construction, links `LinkText`.
`forced-color-adjust: none` is banned in this component; there
are no swatches to exempt. Selected remains distinguishable by
border width, dot, and title weight with all colour removed —
verified in the greyscale check (section 16).

### 14.3 Motion

Duration/easing tokens only (`--bz-duration-*`, `--bz-ease-*`);
transform/opacity only. Permitted motion, exhaustive: radio dot
scale-in 120ms; detail region expand/collapse via grid-template
rows sanctioned exception or opacity+translate where rows are
unsupported, 180ms, end-state identical; status panel appearance
opacity 180ms; spinner rotation linear (custom SVG arc, loading
contract); skeleton shimmer transform-based, paused offscreen.
Banned: card lift/scale on select or hover, amount count-up or
rolling digits (money figures never animate between values; they
swap and announce), shake on invalid, pulsing recommended or
pending states, confetti or success celebration. Reduced motion:
all durations collapse to 0 via tokens, spinner becomes a static
arc with the heading text carrying the state, detail appears
instantly, end states pixel-identical. The component honours the
System/Reduce toggle contract through the shared token reset
block, not its own media query copy.

## 15. Showcase fixtures and host obligations

### 15.1 Fixtures (honest demo data charter)

Fictional-data disclosure on the showcase page; exact arithmetic
in every fixture; simulated flows labelled as simulated. Minimum
fixture set: (1) standard BD checkout — COD with advance, two
mobile-banking providers (fictional plain-text labels), card,
bank transfer disabled with zone reason, wallet short balance,
EMI with extra cost; (2) pure COD zero advance; (3) pending fee;
(4) fee range; (5) nothing selected + invalid after submit;
(6) loading skeletons; (7) empty; (8) error with retry;
(9) awaiting-provider; (10) pending-unknown with check action and
checking state; (11) failed not-charged with reason; (12) failed
charged-refund-pending; (13) succeeded; (14) EMI zero-extra-cost;
(15) Bangla copy with Latin numerals and with Bengali numerals;
(16) RTL test mode; (17) dark; (18) forced-colors emulation.
Provider labels in fixtures are fictional ("Mobile banking —
ExamplePay") so the showcase itself never imitates a brand.
Deadlines in fixtures are relative to load with absolute end
shown; amounts reconcile to the poisha.

### 15.2 Composition

Checkout section shell owns the heading hierarchy; the picker
legend is the section label where the shell does not duplicate
it. Price-summary beside/below reads the same host values
(section 5.3). Sticky place-order bar label carries the selected
method's first figure: COD "Place order · Pay ৳1,250 on
delivery" (plus advance where present: "Place order · Pay ৳120
now, ৳1,250 on delivery"), prepaid "Pay ৳1,395 with {provider}",
pending fee "Place order · Total before fee ৳1,370", nothing
selected "Choose how to pay" disabled-with-reason treatment per
buttons.md. Error summary links to the picker on invalid submit.

### 15.3 Host obligations (contract, not component behaviour)

Hosts must: supply reconciled integer-poisha data; state fees
before handoff or use pending/range honestly; transition
awaiting-provider to pending-unknown on their timeout; never
offer re-payment while money state is unknown or refund-pending;
keep picker, summary, and sticky bar figures identical; supply
inspection/refund/approval terms they intend to claim; label
simulated or resumed selections honestly; never place credential
fields inside or visually inside the picker; never log event
details containing attempt references alongside identity data.
The component enforces what it can structurally and documents the
rest here; acceptance checks cover the structural half.

## 16. Acceptance checks (measurable)

Each check is pass/fail against the implemented component plus
showcase fixtures. Counts are exact; "looks right" is not a check.

Honesty and data:

1. With no `methods`, the component renders the empty state and
   zero cards; with malformed JSON, the error state and zero
   cards. Grep of the component file finds no default method
   list, no provider name, and no `badge` field.
2. With methods supplied and no `value`, zero radios are checked
   on first paint; no detail region exists in the shadow DOM.
3. Every rendered card (available, disabled, selected or not)
   contains exactly one fee/total line; fee 0 renders the words
   "No extra fee"; pending fee renders pending wording and never
   "Free" or ৳0; range fee renders both ends.
4. Shadow DOM contains zero `input` elements whose type is not
   `radio`, in every fixture state including all status states.
   Grep finds no `type="password"`, `type="text"`, `type="tel"`,
   or `type="number"` in the component file.
5. Selected mobile-banking and card cards contain the
   trust-boundary sentence with the provider/gateway label
   interpolated; the footnote renders whenever any handoff method
   exists, selected or not; no attribute or property removes
   either.
6. COD advance > 0 without `advanceRefundTerms` renders the
   per-card unavailable treatment with zero amounts shown; with
   terms, both amounts and terms render. Zero-advance COD renders
   "Nothing to pay now" and no ৳0 anywhere on the card.
7. EMI without any of instalment/count/tenure/totalPayable/
   cashPrice renders unavailable with zero amounts; EMI with
   totalPayable > cashPrice renders extra cost and never "0%";
   "No extra cost" wording appears only when totals are equal.
8. Reconciliation: fixtures violating each rule of section 12.5
   (one per rule) each render per-card unavailable; a duplicate
   `value` renders whole-list error with money-state wording.
9. Amounts: 12500000 poisha renders ৳1,25,000 (lakh grouping);
   125050 poisha renders ৳1,250.50; a card mixing whole and
   poisha amounts renders two decimals on every amount in its
   column; no amount contains a float artefact or exponent.

Status and locking:

10. In `pending-unknown`, the only payment action in the shadow
    DOM is "Check payment status" (plus optional support link);
    no element offers pay-again, retry-payment, or
    choose-another-method; all radios carry `aria-disabled` and
    activation attempts emit zero events and announce the status
    heading.
11. `status="failed"` with `money-state="unknown"` renders the
    pending-unknown panel and locking, not the failed panel.
    `charged-refund-pending` keeps radios locked and offers only
    refund-status check; `not-charged` unlocks and shows the
    not-taken sentence.
12. `checking` preserves the check button's label and width
    (measured bounding box unchanged within 1px), suppresses
    duplicate `bz-payment-status-check` emissions on double
    activation, and announces completion.
13. Invalid `status` value renders pending-unknown treatment,
    never idle chooser behaviour.

Interaction and accessibility:

14. Keyboard: one Tab stop reaches the group; arrows move through
    all cards including disabled; landing on disabled announces
    title + reason and does not change selection or emit an
    event; Space on disabled refuses with reason announced once;
    Home/End reach first/last.
15. Selection change preserves focus on the selected radio,
    preserves scroll position, and every card node is identical
    (`===`) before and after; detail region exists on exactly one
    card.
16. Accessible names match the section 10.3 templates for COD
    advance, mobile banking, EMI, disabled, and pending-fee
    fixtures, including spelled currency and qualified totals;
    visible figures and name figures are identical.
17. Focus ring: 2px inner + 3px outer visible around the focused
    card in light, dark, and forced-colors emulation; ring is not
    clipped by the checkout column at 360px container.
18. Targets: every card >= 64px block and full column inline;
    breakdown button, status actions, terms links >= 44px block;
    pending-unknown primary >= 48px. Measured in fixtures at
    360px and 1280px containers.
19. Announcements: fee change on selected method produces exactly
    one polite announcement with was/now; pending-unknown
    transition produces exactly one assertive announcement;
    selection change produces no live-region announcement.
20. Invalid submit: error row text equals error-summary link text
    character-for-character; summary activation focuses the first
    enabled radio; selecting a method hides the error row without
    host round-trip; no shake animation exists in the stylesheet.

Layout, theme, locale:

21. Single column at container widths 320, 360, 600, 900, 1280;
    amount column wraps below fee line below 360px container
    with no figure truncated or wrapped mid-amount; card inline
    size caps at 640px.
22. Dark fixture: all text/background pairs are canonical matrix
    pairs (validator token audit); selected, disabled, and each
    status panel are distinguishable in greyscale screenshot by
    border/dot/weight/glyph/heading without colour.
23. Forced-colors fixture: selected card distinguishable by
    border width + dot + weight; disabled reason readable; status
    headings readable; zero `forced-color-adjust` declarations in
    the component.
24. Reduced motion: detail expansion, dot, panel, and skeleton
    end states identical to motion-enabled end states; no
    count-up, shake, pulse, or lift keyframes exist in the file.
25. Bangla fixture: full string catalogue renders with no English
    literals outside host-supplied text; amounts Latin by default
    and Bengali with `numerals="beng"`, lakh grouping in both;
    no clipped lines at Bangla line-heights; 200% text scaling
    keeps every figure and reason fully visible.
26. RTL fixture: amount column at inline-end (left), all six
    `pay-` glyphs unmirrored (pixel-compare against LTR),
    `refund-arrow` mirrored, amounts and provider names bidi
    isolated with figures in correct order.
27. Icons: only seat-18 `pay-` keys plus named status/support
    glyphs appear; glyph size 28px on cards (24px below 360px
    container); stroke 1.8; `aria-hidden` with no title; unknown
    kind renders `generic` glyph + unavailable card. Zero emoji
    codepoints in component and fixtures (validator grep).
28. Events: selecting emits exactly one `bz-payment-change` with
    identity, kind, previousValue, and integer-poisha amounts;
    re-selecting emits zero; host resetting `value` emits zero;
    no event detail contains label, provider name, reason text,
    or any credential-shaped field.
29. Performance: component file within its gzip budget tier
    (performance ruling; applier records the measured size in the
    manifest), zero dependencies, no network requests, no timers
    except announcement debounce.
30. Showcase: all 18 fixtures of section 15.1 present, arithmetic
    exact, fictional provider labels, simulated flows labelled;
    picker, price-summary, and sticky-bar figures identical in
    the composed checkout fixture.

## 17. Conflicts and sides taken

C1. **Native radios vs button radiogroup.** The current component
uses buttons with `role="radio"` and hand-rolled arrows;
inputs.md 5.5 mandates native radios in fieldset/legend and bans
reimplementing roving tabindex. Side taken: native radios.
Consequence accepted: focusable-disabled needs explicit
`aria-disabled` handling and refusal announcement (section 9.4),
which inputs.md already assigns to this component.

C2. **Single column vs desktop card grid.** A two-column method
grid would use wide checkout space. Side taken: single column at
every width (section 11). Fee/total comparison is a vertical
scan, cards carry sentences and detail regions, and grid order
would fight reading order. Checkout's 900px two-column layout
already gives the picker a main column beside the summary.

C3. **Status panel inside the picker vs separate
payment-pending component.** Phase 1 checkout research lists a
payment pending panel as a gap component. Side taken: status
lives in the picker (section 8), because locking, attempted-card
marking, and money-state copy must be atomic with the card list;
a separate panel would need a locking protocol between two
components and could be composed away by a host, leaving a
payable-looking picker during pending-unknown. A standalone
pending panel may still be specified for order-tracking
surfaces, reusing this vocabulary, but checkout uses this one.

C4. **Card padding 14px vs spacing scale.** inputs.md 5.5 card
variant specifies 14px padding; the spacing scale is 4px-based.
Side taken: 14px block / 16px inline exactly as inputs.md, so
payment, delivery, and address-type radio cards match; seat 85
token reconciliation may map 14px to a token later, and appliers
must not round it to 12 or 16 unilaterally.

C5. **Host icon keys vs kind-derived icons.** The general icon
contract lets hosts pass keys. Side taken: stricter here — icon
derived from `kind`, no host override (section 3). Payment is
the surface where brand imitation pressure is highest; making it
unrepresentable beats auditing it. Cost accepted: a genuinely new
method kind waits for a manifest design decision.

C6. **Inline empty line vs `empty-state` payment kind.** The
empty-state system has a `payment` kind with illustration. Side
taken: inline factual line inside checkout (section 9.6), full
empty-state only for page-level composition. An illustrated
empty state mid-checkout would break the section rhythm and
delay the actionable reason.

C7. **Detail only on selected card vs all cards expanded.**
Expanding every card would surface all terms for comparison but
produce an unreadable wall and bury fees. Side taken: fee, total,
and split on every card face (the comparison facts); next-step
detail on the selected card only (the commitment facts). The
trust footnote (7.4) covers the one detail fact buyers need
before selecting.

C8. **Optimistic checked state vs fully controlled.** Pure
controlled rendering would make radio response wait on host
round-trips; pure uncontrolled would let UI and host diverge on
money. Side taken: optimistic checked state with host `value`
authoritative and silent correction (section 12.1), matching
native radio feel while keeping the host able to refuse with an
explanation. The change event is not cancelable for the same
reason.

C9. **EMI inside the picker vs separate EMI selector.** Some
checkouts nest EMI tenure choice under card. Side taken: EMI is
a top-level method kind with its own card (sections 3, 6.5),
because its total payable differs from cash price and must
compete honestly on fee/total terms; nesting it under card would
hide the extra cost behind another selection. Tenure variants
are separate method entries or host handoff choice, never a
nested picker.

C10. **Wallet remainder as split vs disabled when short.** Side
taken: split renders only where the host names the remainder
method; otherwise disabled with balance reason (section 5.2). A
split with an unnamed remainder is a hole in the money story,
and auto-charging a second method the buyer did not choose is
banned outright.

Open items for seat 85 / audit seat 97: token mapping for the
14px card padding (C4); final semantic token count; whether
`bz-payment-error` codes join the registry event manifest as
specified; manifest registration of this component's icon subset
(six `pay-` keys, `cash-note`, `coins`, `receipt`,
`refund-arrow`, `calculator`, status glyphs, `chevron-down`,
`generic`).
