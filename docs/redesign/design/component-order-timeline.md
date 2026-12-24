# BazaarUI redesign — component spec: `bz-order-timeline`

Designer seat 66 of 100, Phase 2. Design specification only; no product
code is authorised by this file. Phase 3 appliers implement it inside the
existing single file `components/order-timeline.js`, zero dependencies,
no build step, custom inline SVG only where an icon key is named, zero
emoji.

Binding inputs, in precedence order:

1. `docs/redesign/design-integration.md` — coordinator rulings (canonical
   colour token names and values win; token-name drift is reconciled by
   seat 85 / audit seat 97; filled-icon allowlist; `close` is canonical,
   `x` is removed).
2. `docs/redesign/research-integration.md` — Phase 1 law, in particular:
   order-timeline directive (exception states first —
   cancelled/failed/hold/return/refund as a separate journey; BD stages;
   ETA range plus updated-at honesty; terminal delivered all-done; SVG
   step icons); order tracking (composition surface; closed parcel
   status vocabulary with `status-at` and source; unknown status renders
   unavailable, never placed; malformed data renders error, never
   default stages; order to parcels to items model, per-parcel cards,
   aggregate header exception-first, money paid/due/refund-pending
   separate; label created versus handed to courier distinct; tracking
   ID after acceptance scan with copy action; delivery-day COD due hero
   per parcel, inspection rights exact; attempt-failure reason
   vocabulary, reschedule request lifecycle honesty; freshness
   `updated-at` versus `last-checked-at`, stale thresholds per status,
   offline labelled; exception journeys closed action matrix with
   money-state line); returns and refunds (tracking extends the
   order-timeline `journey` attribute; COD door inspection distinct
   from post-delivery return; three refund clocks absolute with named
   start trigger, no default durations); COD trust (split amounts lead,
   inspection rights stated exactly, refund terms attached to any
   advance); taka (integer poisha, lakh grouping en-IN/bn-BD never
   en-BD, symbol prefix no space, whole taka no decimals else two, no
   compact money); honesty rules (no invented deadlines, prices, ETAs
   or stock; specific actionable errors; disabled options visible with
   reasons); API grammar (no data defaults, controlled, integer poisha,
   closed attribute types, identity echoed in events, literal
   `bz-entity-verb` event names); event audit (no-op suppression,
   cancelable only where the host may veto).
3. Foundation and sibling specs: `icons-status.md` sections 6.1–6.4 and
   8 (`truck` min 18px, flips in RTL, accompanies a stated promise
   never a bare fast-delivery claim; `box` hexagon, min 16px, parcel in
   the abstract; `package-check` min 18px, delivered parcel, check is a
   delivery fact with a source, order-complete uses `check-disc-fill`
   with its word; `return-arrow` flips; timeline co-occurrence set is
   `box`, `truck`, `package-check`, `check-disc`, `clock`, `calendar`;
   progress is check plus words, never green alone; a pending step is
   outline plus its word, never a greyed filled glyph);
   `badges-chips.md` section 4.7 (status chip closed vocabulary,
   exception-first aggregate, one status chip per parcel, money state
   is a separate text line never a second chip, COD due is a hero
   number not a chip) and section 2 geometry (S chip 24px, icon 14px in
   chip, 44px hit layer for anything interactive); `colour-light.md`
   and `colour-dark-cvd.md` (canonical token names; COD calm
   `--bz-primary-soft`; price and due amounts always `--bz-text`;
   `--bz-accent` is marigold star fill only and never appears here);
   `component-delivery-options.md` sections 2, 4, 7 (one instance one
   parcel; ETA absolute dates; host `now` clock; COD states);
   `component-price-summary.md` (due-on-delivery hero, paid/due split);
   `focus-forced-colors.md`; `motion.md`; `typography.md`;
   `spacing-layout.md`; `radius-shadow-elevation.md`.

Where this spec names a colour it names a token only. No hex value in
this file is normative; appliers take values from the canonical colour
tables through the per-component alias block.

---

## 0. The honesty law (central, non-negotiable)

`bz-order-timeline` answers four questions for one parcel: where is it,
what happened and when, when will it arrive, and what money changes
hands at the door. It is the surface where a marketplace is most tempted
to lie by animation — a bar that creeps forward, "arriving soon", a
green tick for a parcel still in a warehouse, a failed attempt quietly
erased. The design goal is to make each of those unrepresentable
through the API. A claim renders only when the structured host data
substantiating it is present and valid; absent or invalid data degrades
toward saying less, never toward a parcel that looks closer, cheaper,
or more certain than it is.

1. **No data defaults, ever.** No default steps, no default current
   step, no default ETA, no default due amount, no default journey.
   The current component's built-in Order placed / Packed / Shipped /
   Delivered list and its `step="placed"` default are deleted
   (section 13.5). Absent or invalid parcel data renders the
   unavailable or error state (section 9), never a demo journey.
2. **Exception-first.** A failed attempt, hold, cancellation, return,
   or refund state outranks progress in reading order, visual weight,
   and the accessible summary. The spine freezes at the last true
   position; it never advances past, around, or in spite of an
   exception, and no exception is ever hidden behind a disclosure.
3. **One instance, one parcel, one journey.** An order is not a parcel.
   Multi-seller and split shipments render one instance per parcel
   inside the host's parcel cards; this component never merges,
   averages, or summarises parcels, and never renders an order-level
   aggregate (that belongs to `bz-order-status-header`). Delivery,
   return, and refund are three separate journeys (section 2.3); a
   return never rewinds the delivery spine and a refund never paints
   the delivery steps green.
4. **Absolute timestamps, Asia/Dhaka.** Every event time renders as a
   calendar date and clock time in Asia/Dhaka (section 4). Relative
   words ("2 hours ago", "today", "tomorrow") never render alone and
   render at all only as a secondary gloss the host `now` instant makes
   verifiably true. A step with no host timestamp shows no time; the
   component never interpolates, estimates, or back-fills one.
5. **ETA is a range with a provenance, or it is absent.** Arrival
   renders as an absolute date or date range plus when that estimate
   was last updated (section 5). A slipped promise shows was/now. An
   overdue parcel says so in words. No countdown, no "arriving soon",
   no percentage-complete, no progress bar: steps are not equal units
   of time and a percentage would be a fabricated claim.
6. **Label created is not handed to courier.** A printed label is a
   seller-side event; the parcel has not moved. The two states are
   distinct in vocabulary, icon, and copy, and the tracking ID renders
   only after the courier acceptance scan (section 3.4).
7. **COD due lives at the delivery step, as a hero amount.** The exact
   amount due on delivery, in integer poisha, renders at the
   out-for-delivery / delivered step and in the money line — never as
   a chip, never rounded, never "pay the courier" without the figure
   when the figure is known, and never ৳0 when it is not (section 6).
8. **Failed attempts are history, not embarrassment.** Every attempt
   the host records stays visible with its date, its closed-vocabulary
   reason in neutral words, and what happens next. Attempts are never
   deleted, merged into a vague "delivery delayed", or attributed to
   the buyer in blaming language the data does not support.
9. **Freshness is stated, staleness is labelled.** `updated-at` (when
   the status last changed) and `last-checked-at` (when the host last
   asked the courier) are different facts and render as different
   lines. Past the per-status threshold the timeline is marked stale;
   offline is labelled offline. Stale data is shown as last-known,
   never silently presented as live (section 7).
10. **Money state is a line, not a chip, and never pooled.** Paid,
    advance paid, due on delivery, collected, and refund-pending are
    separate named amounts for this parcel only. The component never
    sums across parcels, never nets a refund against a due amount,
    and never states "nothing to pay" unless an explicit due of
    0 poisha and a verified paid amount substantiate it.

The component is controlled. It holds no order state, fetches nothing,
reads no clock of its own (host `now` only, section 4.4), persists
nothing, and never mutates its own data attributes. The host owns
status truth, courier integration, ETA computation, attempt policy,
money ledgers, and every gate.

## 1. Purpose and placement

One job: for one parcel in one journey, show the true sequence of
recorded events on a fixed stage spine, put any exception first, state
the arrival estimate with its provenance, and state the exact money
that changes hands at the door — then report buyer intents (reschedule,
contact, copy tracking ID) to the host, which confirms by updating the
data.

Permitted surfaces: order detail and guest tracking result (one
instance per parcel inside `bz-parcel-card` or the host equivalent),
order confirmation in readonly form (section 9.11), return and refund
detail (one instance per journey, stacked under the delivery instance,
never merged into it), and seller-side parcel detail where the host
supplies the same vocabulary. Not permitted: order-list rows (use the
status chip plus ETA line; a full spine per row is badge soup at list
scale), checkout (nothing has shipped; `bz-delivery-options` owns the
promise there), and marketing surfaces (a timeline with invented
events is a fabricated claim).

The component renders no heading of its own above level control: the
host parcel card owns the parcel title ("Parcel 2 of 3 — Seller
name"), and this component's internal heading level is configurable
(section 10.2) so document outline stays correct at any nesting.

## 2. Parcel model and journeys

### 2.1 One instance, one parcel

Identity is `entity-id` (the parcel ID, unlocalised, echoed in every
event payload) plus `journey`. Two parcels from one order are two
instances with two identities; the component has no order-level mode,
no `parcels` array, and no aggregate state. If the host cannot
attribute a status to a specific parcel, it must not render this
component for that order — an order-level "shipped" painted onto every
parcel is the exact lie the parcel model exists to prevent.

### 2.2 The delivery spine (closed, fixed order)

The delivery journey spine is six stages in fixed order. The host
cannot reorder, rename, insert, or delete spine stages; labels are
localisable strings (section 12) but stage identity is not.

| # | Stage key | Default label | Icon key | Meaning (host obligation) |
|---|---|---|---|---|
| 1 | `placed` | Order placed | `receipt` | Order accepted by the marketplace for this parcel. |
| 2 | `confirmed` | Confirmed | `check-disc` | Seller confirmed stock and accepted the parcel. |
| 3 | `packed` | Packed | `box` | Parcel packed and ready for handover. Label creation is a sub-event here (section 3.4). |
| 4 | `handed-to-courier` | Handed to courier | `truck` | Courier acceptance scan recorded. Tracking ID becomes renderable here, not before. |
| 5 | `out-for-delivery` | Out for delivery | `truck` | Parcel is with the rider for a delivery attempt on a stated date. |
| 6 | `delivered` | Delivered | `package-check` | Delivery scan or COD collection recorded, with source. Terminal. |

Stage derivation: a stage is `done` only when a host event for that
stage (or a later stage) exists with a valid timestamp; `current` is
the stage of the latest non-exception status; later stages are
`upcoming`. The component never marks a stage done because time has
passed, because the ETA date arrived, or because a sibling parcel
reached it. Skipped stages (a host that never records `confirmed`)
render as done-by-implication only when a later stage event exists,
with no timestamp and the sub-label "No separate scan recorded" —
never with an invented time (section 3.3).

### 2.3 Return and refund journeys (separate spines)

`journey="return"` spine, fixed order: `return-requested`,
`return-approved`, `return-handed-over`, `return-received`,
`return-inspected`, `return-closed`. Icons: `return-arrow`,
`check-disc`, `box`, `package-check`, `eye`, `check-disc-fill`.
Rejection is an exception state on this spine (`return-rejected`),
never a silent return to the delivery journey.

`journey="refund"` spine, fixed order: `refund-approved`,
`refund-sent`, `refund-received`. Icons: `refund-arrow`,
`refund-arrow`, `check-disc-fill`. The refund clock (start trigger,
destination, expected absolute date) renders as structured lines
above the spine (section 6.4); no default duration exists and the
component never computes an expected date from a duration.

A parcel may show up to three instances (delivery, return, refund)
stacked in that order by the host. Each instance is independently
controlled and independently honest: a delivered parcel with a refund
pending shows a completed delivery spine and a live refund spine, and
neither borrows the other's state.

### 2.4 Status vocabulary (closed)

Current status is one closed value per journey. Unknown values render
`Status unavailable` (section 9.3), never `placed`.

Delivery: `placed`, `confirmed`, `packed`, `label-created`,
`handed-to-courier`, `in-transit`, `out-for-delivery`,
`delivery-failed`, `on-hold`, `delivered`, `cancelled`.
`label-created` and `in-transit` are statuses, not spine stages:
`label-created` sits inside stage 3, `in-transit` inside stage 4
(section 3.4). `delivery-failed`, `on-hold`, and `cancelled` are
exception statuses (section 8). `delivered` and `cancelled` are
terminal.

Return: `return-requested`, `return-approved`, `return-rejected`,
`return-handed-over`, `return-received`, `return-inspected`,
`return-closed`. Refund: `refund-pending`, `refund-approved`,
`refund-sent`, `refund-received`, `refund-failed`. `refund-pending`
is the pre-approval state (money owed, not yet approved) and renders
as an exception-weight money line, matching the badges-chips warning
tone for refund pending.

Every status carries `status-at` (offset datetime) and `source`
(closed: `marketplace`, `seller`, `courier`, `rider`, `buyer`,
`system`). A status without `status-at` is malformed (section 9.4);
a status without source renders with source omitted, never guessed.

## 3. Event history model

### 3.1 Event record

History is a host-supplied array of event records, oldest first. The
component sorts nothing: out-of-order timestamps are malformed data
(section 9.4), because silently re-sorting courier scans would hide a
data defect the buyer may need to dispute.

Each record: `id` (stable, unlocalised), `kind` (closed, section 3.2),
`at` (offset datetime, required), `source` (closed, section 2.4),
optional `location-label` (host text, escaped, e.g. hub or area name),
optional `note` (host text, escaped, max 280 characters rendered,
never truncated silently — longer notes are malformed), and
kind-specific fields (attempt reason, hold reason, tracking ID,
collected amount). Free-text `label` fields do not exist: event
wording comes from the closed kind plus the strings catalog, so a host
cannot smuggle marketing copy or a fake stage into history.

### 3.2 Event kinds (closed)

Spine kinds mirror stage keys (`placed`, `confirmed`, `packed`,
`handed-to-courier`, `out-for-delivery`, `delivered`) plus return and
refund stage keys. Sub-event kinds: `label-created`, `in-transit`,
`hub-arrived`, `attempt-failed`, `reschedule-requested`,
`reschedule-confirmed`, `reschedule-declined`, `hold-started`,
`hold-released`, `address-corrected`, `phone-corrected`,
`cod-collected`, `cancelled`, `return-rejected`, `refund-failed`,
`note-added`. A kind outside the closed set for the instance's journey
is malformed, not rendered as a generic dot.

### 3.3 Rendering history on the spine

Spine stages render as the six (or journey-length) rows of section 7
anatomy. Sub-events render as nested rows under the spine stage they
belong to, in host order, each with its own timestamp and source word
("Courier scan", "Seller update", "You requested"). A stage reached
without its own event (section 2.2) shows the stage label, done
marker, and "No separate scan recorded" with no time. Upcoming stages
show label only, plus — for the delivery stage only — the ETA window
and COD due preview (sections 5, 6); an upcoming stage never shows a
predicted timestamp dressed as a recorded one. Predicted information
is visually and verbally distinct: ETA wording is "Expected", recorded
wording is past tense with a timestamp.

History length: all events render. There is no "show more" hiding
exceptions; if the host records 14 scans, 14 rows render. A host that
wants fewer rows records fewer events — the component never samples,
dedupes, or summarises history away. Identical consecutive
`in-transit` scans at the same location may be collapsed by the host
before supplying data, never by the component.

### 3.4 Label created versus handed to courier; tracking ID

`label-created` renders inside stage 3 with copy "Label created —
not yet handed to courier" and icon `box` at sub-event size. The
spine current stage stays `packed`; stage 4 stays upcoming; the
status chip reads "Packed" with the label line beneath, or
"Label created" only where the host header uses the raw status —
inside this component the stage word wins, so the buyer never reads
a courier claim for a parcel still on the seller's shelf.

`tracking-id` renders only when a `handed-to-courier` event exists.
Before that, a supplied tracking ID is suppressed (not rendered, not
in the accessible name, not copyable) because an ID for a parcel the
courier has not accepted sends buyers to a courier site that knows
nothing. After acceptance it renders in mono type with a copy action
(44px target, `copy` icon key plus "Copy" word), bidi-isolated, Latin
digits always. Copy success is announced politely; the component
never opens the courier site itself — an external tracking link is a
host-supplied allowlisted `tracking-url` rendered as a link with the
courier name in its label ("Track on Pathao" style, host name string),
never a bare "Track here".

## 4. Timestamps: absolute, Asia/Dhaka

### 4.1 Format

Every recorded timestamp renders in Asia/Dhaka regardless of buyer
device timezone, because courier scans, rider attempts, and COD
collection happen in Bangladesh time and a buyer abroad disputing an
attempt needs the local fact, not a converted one. Format:
`Tue 23 Dec 2025, 4:42 PM` with the zone named once per instance in
the freshness line ("All times Asia/Dhaka") and in every accessible
name. The `<time>` element carries the original offset datetime in
`datetime`; visible text is the Dhaka rendering. Dates use
abbreviated weekday and month from the strings catalog; 12-hour clock
with AM/PM in English, host catalog equivalent in Bangla. Seconds
never render. A timestamp at exactly midnight renders `12:00 AM` of
that date, never `24:00` of the previous.

### 4.2 Relative gloss (secondary only)

With a valid host `now`, a gloss may follow the absolute time in
parentheses: `(today)`, `(yesterday)`, `(3 days ago)` for events, and
for ETA `(tomorrow)` only when the ETA date is exactly the Dhaka
calendar day after `now`. Gloss is computed on Dhaka calendar days,
never on elapsed 24-hour windows. Without `now`, no gloss renders and
nothing else changes. Gloss never replaces the absolute time, never
appears in the status chip, and is omitted in print styles.

### 4.3 Validity

`at` values must be offset datetimes (Phase 1 grammar). A naive
datetime with no offset is malformed — the component never assumes
Dhaka or device time for host data. An event timestamp more than
5 minutes after host `now` (when `now` is supplied) is malformed:
future scans are data defects, and rendering them would let a host
pre-date a delivery. Equal timestamps on consecutive events are
valid and render in host order.

### 4.4 Host clock

`now` is a host-supplied offset datetime, updated by the host at its
own cadence. The component reads no device clock for any claim:
gloss, overdue, stale, and arriving-today derivations all use `now`
or do not render. This keeps server-rendered, guest, and screenshot
states reproducible and prevents a wrong device clock from marking a
parcel overdue or fresh.

## 5. ETA honesty

### 5.1 ETA record

Per delivery instance: `eta-earliest` and `eta-latest` (calendar
dates, Dhaka), `eta-updated-at` (offset datetime), optional
`eta-original-earliest` / `eta-original-latest` (the promise made at
order time), optional `eta-basis` (closed: `courier-estimate`,
`seller-estimate`, `marketplace-estimate`, `slot-booked`). A single
date is earliest equal to latest. `eta-latest` before `eta-earliest`
is malformed. An ETA without `eta-updated-at` renders without the
updated line only if the host also omits any freshness claim —
preferred behaviour is malformed-flagged in validator, rendered with
"Estimate time not recorded"; appliers follow the validator rule in
section 16.

### 5.2 Rendering

ETA strip sits directly under the status header, above the spine
(exception banner above it when present, section 8.1). Copy forms,
absolute always:

- Range: "Expected Thu 25 – Sat 27 Dec 2025" plus basis word when
  supplied ("Courier estimate") plus "Updated Tue 23 Dec 2025,
  9:15 AM".
- Single date: "Expected Thu 25 Dec 2025".
- Slot booked: date plus host slot label ("Expected Thu 25 Dec 2025,
  2–5 PM slot") — slot times are host strings, never derived.
- No ETA supplied: the strip renders "Arrival estimate not available
  yet" in muted text when status is before `handed-to-courier`, and
  "Arrival estimate not available — last courier update Tue 23 Dec
  2025, 4:42 PM" after handover. Absence is stated, never filled
  with the order-time promise from checkout unless the host supplies
  it as the ETA record.

"Arriving today" renders only when all three hold: status is
`out-for-delivery`, `eta-latest` equals the Dhaka date of host `now`,
and no attempt-failed event exists for that date. It replaces the
"Expected" verb, keeps the absolute date ("Arriving today, Thu
25 Dec 2025"), and disappears the moment an attempt fails. "Arriving
soon", "on its way to you" as an ETA substitute, and countdowns are
banned copy (validator grep, section 16).

### 5.3 Slipped and overdue

When original and current ETA both exist and current latest is after
original latest, the strip shows was/now: "Expected Sat 27 – Mon
29 Dec 2025. Originally expected Thu 25 – Sat 27 Dec 2025." The
original line is never deleted by later updates; a host that stops
supplying the original after a slip is in breach of this spec and the
validator fixture covers it. When host `now` Dhaka date is after
`eta-latest` and status is not terminal, the strip gains the overdue
state: warning tone pair, `warning-triangle` icon, copy "Later than
expected — was expected by Sat 27 Dec 2025. Last courier update
[absolute]." plus the host action row (contact / reschedule) when
supplied. Overdue never auto-advances the spine, never invents a new
ETA, and never blames a named party the data does not name.

### 5.4 ETA on terminal and exception states

Delivered: ETA strip is replaced by the delivery fact ("Delivered
Thu 25 Dec 2025, 1:08 PM" plus source). Cancelled: replaced by the
cancellation fact and money line. On-hold / delivery-failed: ETA
strip remains but is demoted below the exception banner and prefixed
"Estimate before this update:" when `eta-updated-at` predates the
exception event, so a pre-failure estimate is never read as a
post-failure promise.

## 6. Money at the door: COD due, paid, collected, refund

### 6.1 Money record (integer poisha)

Per parcel: `due-on-delivery-poisha`, `paid-poisha`,
`advance-poisha` (subset of paid, named separately when present),
`collected-poisha` with `collected-at`, `refund-pending-poisha`,
`currency` (only `BDT` is valid in v1; any other value is malformed,
never converted). All amounts are non-negative integers; floats,
negatives, and numeric strings are malformed. Formatting follows the
taka grammar: ৳ prefix no space, lakh grouping, whole taka no
decimals else exactly two, tabular numerals, Latin digits always,
bidi-isolated, accessible name spells "taka".

### 6.2 COD due at the delivery step

When `due-on-delivery-poisha` is present and greater than 0, the
amount renders twice, identically: in the money line under the header
and inside the `out-for-delivery` / `delivered` stage row (the step
where cash changes hands). Form: label "Pay on delivery" plus hero
amount at 20px/700 `--bz-text` (24px at container 720 and above),
plus inspection line when supplied (section 6.3), plus advance
breakdown when `advance-poisha` is present ("Delivery charge ৳120
paid in advance; pay ৳1,850 at the door" — figures host-supplied,
component arithmetic limited to verifying
`paid + due` consistency when a host `total-poisha` is also supplied,
section 6.5). COD tone is calm: `--bz-primary-soft` surface,
`--bz-primary-text` label, amount in `--bz-text`. Never sale colour,
never warning colour: owing cash at the door is the normal BD path,
not an alarm.

States: due known and positive (hero as above); due explicitly 0
with paid present ("Nothing to pay on delivery — ৳1,970 paid",
success word only with the paid fact); due absent ("Amount due on
delivery not confirmed" in `--bz-text-muted` with `info-circle`
icon, no figure, no ৳0); due present but parcel cancelled (money
line switches to refund state, due hero removed — a cancelled parcel
must never instruct payment). After delivery with
`collected-poisha` present: "Collected ৳1,850 on Thu 25 Dec 2025,
1:08 PM" replaces the pay instruction. Delivered with due positive
and no collected record: "Delivered — collection of ৳1,850 not yet
recorded" in warning tone; the component never assumes collection
from the delivery scan alone where the host has not recorded it,
because COD reconciliation disputes turn on exactly this gap. Partial
collection (collected less than due) shows both figures and the
remaining amount as host-supplied `due-remaining-poisha`; the
component never computes the remainder silently — if the host omits
it, only the two recorded figures render.

### 6.3 Inspection rights (exact, host-supplied)

`inspection` closed enum: `inspect-before-pay`,
`inspect-after-pay`, `no-inspection`, `unknown`. Copy states the
right exactly: "You may open and check the parcel before paying."
/ "Pay first, then check with the rider present." / "Inspection at
the door is not offered for this parcel." `unknown` or absent renders
no inspection claim at all — never the favourable default. An
optional allowlisted `inspection-terms-url` adds a "Door inspection
terms" link. Door inspection is never conflated with post-delivery
return rights; return terms belong to the return journey instance.

### 6.4 Refund money line

On refund journey and on cancelled delivery instances:
`refund-pending-poisha`, destination label (host string, e.g.
"Mobile banking account ending 4567" — masked by host, component
never receives full account numbers), clock start trigger word
(closed: `cancellation`, `return-received`, `return-inspected`,
`dispute-decision`) with its absolute date, and host-supplied
`refund-expected-by` date. Copy: "Refund of ৳1,970 to [destination].
Clock started at return inspection, Tue 30 Dec 2025. Expected by
Sun 4 Jan 2026." No expected-by date renders "Expected date not yet
confirmed", never a computed duration. Refund-pending is warning
tone with `refund-arrow` icon; refund-received is success tone with
`check-disc-fill`. A refund amount is never netted against a COD due
on the same or a sibling parcel.

### 6.5 Arithmetic verification

When host supplies `total-poisha` alongside paid and due, the
component verifies `paid + due = total` to the poisha. On mismatch
all three figures are suppressed and the money line renders the error
state "Amounts for this parcel do not add up — contact support"
with amounts withheld, following the price-summary suppression rule:
wrong money shown confidently is worse than money withheld with a
reason. The component performs no other arithmetic: no fee
derivation, no percent, no remainder, no conversion.


## 7. Anatomy and geometry (exact)

### 7.1 Structure and reading order

DOM order is reading order is visual order at every container width:

1. Header row: status chip (S chip geometry, section 7.4) plus
   freshness line (section 7.5) at inline-end.
2. Exception banner (when exception status or overdue, section 8).
3. ETA strip (section 5.2) or terminal fact line.
4. Money line (section 6) when any money field is present or due is
   unconfirmed on a COD-eligible parcel.
5. Spine: ordered list of stage rows with nested sub-event rows.
6. Tracking ID row (after acceptance only, section 3.4).
7. Action row (host-supplied actions, section 8.5), always last,
   always reachable, never inside a collapsed region.

No region is collapsible except none: there is no disclosure anywhere
in this component. History, exceptions, money, and actions are all
visible on first render; a buyer checking a failed delivery on a
low-end phone must not need a second tap to learn what happened.

### 7.2 Spine geometry

Vertical spine at all container widths (conflict C1, section 17).
Container is the component's own inline size; viewport queries are
banned inside the component.

- Stage marker: 36px circle (`border-radius: 999px`), 2px border.
  Icon inside at 20px for `box`, `truck`, `package-check` (above
  their 16/18px minima) and 18px for `receipt`, `check-disc`,
  `return-arrow`, `refund-arrow`, `eye`. Marker column is 36px wide;
  text column starts at 52px from inline-start (36 marker + 16 gap).
- Connector: 3px wide vertical bar centred on the marker column
  (inline-start offset 16.5px), running from marker bottom to next
  marker top, minimum block length 16px. Done segment:
  `--bz-primary`. Segment into current stage: `--bz-primary` above
  the current marker, `--bz-border` below it. Upcoming segments:
  `--bz-border`. Exception segment below the frozen stage:
  `--bz-border` with the exception marker treatment of section 8.2;
  the connector never turns danger/warning colour as its only signal.
- Stage row: minimum block size 56px (36 marker + 20 connector
  breathing room), padding-block 4px. Stage label 15px/600,
  line-height 1.4 Latin, 1.65 Bangla. Timestamp/source line 13px
  `--bz-text-muted`, line-height 1.45/1.65. Sub-event rows: marker
  24px circle, icon 14px, text column aligned to the same 52px
  start, label 14px/500, timestamp 13px muted, row min block 44px
  when the sub-event carries an action, else 36px.
- Current stage row: marker border 2.5px `--bz-primary`, fill
  `--bz-primary-soft`, icon `--bz-primary-text`, label weight 700
  `--bz-text`, plus a "Current" word in the accessible name and a
  visible 12px/700 `--bz-primary-text` eyebrow "NOW" replaced by the
  localised current word — current is never colour alone. Done
  stage: fill `--bz-primary`, icon `--bz-on-primary`, label
  `--bz-text` 600. Upcoming: fill `--bz-surface`, border
  `--bz-border-strong`, icon `--bz-text-muted`, label
  `--bz-text-muted` 500. Terminal delivered: final marker fill
  `--bz-success`, icon `package-check` in `--bz-on-success`, all
  prior stages done, no current eyebrow, header chip success tone.
- No pulse, no shimmer, no animated connector fill, no creeping dot.
  The current marker is static in every motion mode (section 14.3);
  a pulsing marker implies live movement the data does not claim.

### 7.3 Wide container layout (720px and above)

At container inline size 720px and above, each stage row becomes a
three-column grid: marker column 36px, text column minmax(0, 1fr),
timestamp column 180px at inline-end, timestamp right-aligned in
LTR / left-aligned in RTL via logical alignment (`text-align: end`),
baseline-aligned with the stage label. Sub-event timestamps follow
the same column. Money hero grows to 24px. Maximum component inline
size 880px; beyond that the host centres it — the component never
stretches the spine across a desktop page. Below 720px timestamps sit
under the label. Between 360px and 719px geometry is identical to
mobile; there is no intermediate horizontal mode.

### 7.4 Header, chip, banners, strips

- Status chip: badges-chips S geometry — pill, min-height 24px,
  padding 0 8px, icon 14px, label 12px/600, 6px icon gap, grows with
  Bangla, never truncates. Tone mapping: placed/confirmed/packed/
  label-created neutral (`--bz-surface-muted` fill, `--bz-text`
  label, `box` icon); handed-to-courier/in-transit/out-for-delivery
  progress (`--bz-primary-soft`, `--bz-primary-text`, `truck`);
  delivered success (`--bz-success-tint`, `--bz-success-text`,
  `check` icon in chip — the spine marker carries `package-check`,
  conflict C2); delivery-failed/cancelled danger (`--bz-danger-tint`,
  `--bz-danger-text`, `warning-triangle` / `error-cross`); on-hold
  and refund-pending warning (`--bz-warning-tint`,
  `--bz-warning-text`, `clock` / `refund-arrow`); returned/return
  states neutral with `return-arrow`; status unavailable neutral
  with dashed 1px `--bz-border-strong` border and no icon. Chip is
  non-interactive; it is never a button and never the only carrier
  of status (spine and summary repeat it in words).
- Exception banner: full inline width, radius 12px, padding 12px
  16px, 1px border in the tone `-text` token at 40 percent via
  `color-mix` with solid `--bz-border-strong` fallback, tint fill,
  icon 20px at inline-start, heading 15px/700 tone-text, body
  14px/400 `--bz-text`, action links/buttons inside the banner only
  when the action is the exception's remedy (section 8.5).
- ETA strip: no fill, 1px `--bz-border` block-end hairline, padding
  10px 0, `calendar` icon 18px `--bz-primary-text`, text 14px/600
  `--bz-text`, updated/basis line 13px muted. Overdue form takes
  warning tint fill, radius 12px, padding 12px 16px, icon
  `warning-triangle` 20px `--bz-warning-text`.
- Money line: `--bz-primary-soft` fill when due positive, radius
  12px, padding 12px 16px, `pay-cod` icon 20px `--bz-primary-text`,
  label 13px/600 `--bz-primary-text`, amount 20px/700 `--bz-text`
  tabular. Prepaid/nothing-due form: `--bz-success-tint` fill,
  `check-disc` icon, same type scale. Unconfirmed form:
  `--bz-surface-muted` fill, `info-circle` icon, muted label, no
  amount. Refund form: warning or success tint per section 6.4,
  `refund-arrow` icon.
- Tracking row: 13px muted label "Tracking ID", ID 14px mono
  `--bz-text`, copy button ghost variant min-height 44px, padding
  0 12px, `copy` icon 16px plus "Copy" word. External tracking link
  is a 44px row link with `external` icon 16px.
- Action row: buttons per buttons spec, min-height 48px primary /
  44px secondary, gap 12px, wraps to full-width stacked below
  container 400px. One primary action maximum per instance.

### 7.5 Freshness line

Header inline-end, 12px `--bz-text-muted`, two facts never merged:
"Status updated Tue 23 Dec 2025, 4:42 PM" from `status-at` /
`updated-at`, and when supplied "Last checked with courier Tue
23 Dec 2025, 6:00 PM" from `last-checked-at`. Zone note "All times
Asia/Dhaka" appends to the freshness line at container 560px and
above and moves to its own 12px line below the header under 560px.
Stale and offline forms in section 7.6 replace the muted treatment
with warning tone and icon; freshness text never truncates.

### 7.6 Stale and offline

Stale thresholds (component law, host may tighten via
`stale-after-minutes`, never loosen beyond 2x the table): status
`out-for-delivery` 120 minutes; `delivery-failed` / `on-hold`
720 minutes; `handed-to-courier` / `in-transit` 1440 minutes;
`placed` / `confirmed` / `packed` / `label-created` 2880 minutes;
terminal states never stale. Staleness is computed from
`last-checked-at` when present, else `updated-at`, against host
`now`; without `now` no stale claim renders. Stale rendering:
`clock` icon 14px, warning-text, copy "Last known status — courier
not checked since [absolute]. This may have changed." The spine
remains fully visible as last-known; stale never blanks the timeline
and never downgrades a delivered fact. `offline` boolean attribute
(host connectivity fact) renders "You are offline — showing last
known status from [absolute]" in the same slot, outranking stale.
Offline and stale are labels on the data, never error states.

## 8. Exception-first states

### 8.1 Priority order

When several conditions hold, banner priority is: cancelled,
delivery-failed, on-hold, overdue, refund-failed / return-rejected,
stale/offline (freshness slot, not banner). Exactly one exception
banner renders; lower conditions remain visible in spine history and
money line. The accessible summary (section 10.3) follows the same
priority. An exception banner always contains: what happened in
words, when (absolute), the recorded reason when one exists, the
money consequence line, and the next step or an explicit "No action
needed from you" / "Waiting for [seller/courier/marketplace]" line.
A banner without a next-step line is a spec breach.

### 8.2 Delivery failed (attempt states)

Status `delivery-failed` means the latest attempt failed and the
parcel is not currently out for delivery. It is not terminal unless
the host also supplies `attempts-exhausted` (section 8.3). Banner:
danger tint, `warning-triangle` icon 20px, heading "Delivery attempt
failed" (attempt ordinal when count is known: "Delivery attempt 2
failed"), body with date, reason in neutral words, and next step.
Spine: stages through `handed-to-courier` done; `out-for-delivery`
stage shows the failed attempt sub-events and carries the exception
marker (36px, `--bz-danger-tint` fill, 2px `--bz-danger-text`
border, `warning-triangle` 18px `--bz-danger-text`); `delivered`
upcoming. The current eyebrow reads "ATTENTION" localised equivalent
in `--bz-danger-text`, never "NOW" on a failed stage.

Attempt-failure reason vocabulary (closed, neutral, fault stated only
where the record states it):

| Reason key | Buyer copy | Fault implied |
|---|---|---|
| `buyer-unreachable` | "The rider could not reach you by phone." | none stated |
| `buyer-unavailable` | "No one was available to receive the parcel." | none stated |
| `address-incomplete` | "The address needs more detail to find." | address data |
| `address-not-found` | "The rider could not find the address." | none stated |
| `refused-at-door` | "The parcel was refused at the door." | buyer decision |
| `cod-not-ready` | "Payment was not ready at the door." | none stated |
| `area-inaccessible` | "The area could not be reached (weather or road conditions)." | environment |
| `courier-time` | "The rider ran out of time for this route." | courier |
| `wrong-parcel` | "The wrong parcel was sent out for delivery." | seller/courier |
| `reason-not-recorded` | "The courier did not record a reason." | data gap, stated |

Copy never says "you were not home", "you refused" unless reason is
`refused-at-door`, or "failed delivery" as a buyer fault label.
Each attempt is a sub-event row: "Attempt 2 — Thu 25 Dec 2025,
3:20 PM. The rider could not reach you by phone. Rider update."
Attempt count is derived from `attempt-failed` events present; a
host `attempt-count` that disagrees with the event count is
malformed. Next-attempt date renders only from host
`next-attempt-date`: "Next attempt expected Fri 26 Dec 2025" with
the same ETA honesty rules; absent, copy is "Next attempt not yet
scheduled" plus reschedule action when supplied. Attempts remaining
renders only when host supplies `max-attempts` policy: "Attempt 2 of
3" in banner and summary; the component never invents a limit and
never warns "last attempt" without that policy plus count equality.

### 8.3 Attempts exhausted and return-to-seller

`attempts-exhausted` boolean plus status `delivery-failed`: banner
heading "Delivery could not be completed", body states attempts
made, that the parcel returns to the seller (only when host supplies
`returning-to-seller` fact), money consequence (advance refund path
or "No advance was paid; nothing to refund" only when substantiated),
and support action. Spine freezes as in 8.2 with `delivered` stage
label struck through in muted text plus "(not delivered)" word —
strikethrough never stands alone. This is terminal for the delivery
journey; a re-order is a new parcel, never a resumed spine.

### 8.4 On hold, cancelled

`on-hold`: warning banner, `clock` icon, heading "On hold", reason
closed vocabulary (`address-verification`, `payment-verification`,
`seller-request`, `courier-capacity`, `weather-disruption`,
`customs-or-hub`, `reason-not-recorded`) with neutral copy, since
date, who can release it when host supplies `hold-owner` (closed:
`buyer`, `seller`, `courier`, `marketplace`), and buyer action when
owner is buyer (e.g. confirm address) via action row. Spine freezes
at the stage where hold started; hold sub-events show start and,
when released, release with duration stated as dates, never computed
hours. ETA demotion per section 5.4.

`cancelled`: danger banner, `error-cross` icon, heading "Cancelled",
cancelled-by word when supplied (closed: `buyer`, `seller`,
`marketplace`, `courier`, `system`), date, reason copy from closed
vocabulary or host note escaped, money line (refund pending amount
and clock, or substantiated nothing-paid line), and no ETA, no due
hero, no reschedule action. Spine: stages actually reached stay
done with their timestamps; unreached stages render muted with
"(did not happen)" accessible suffix and visible muted label;
connector below the last reached stage is `--bz-border`. Cancelled
is terminal; the component never offers un-cancel.

### 8.5 Actions (closed matrix, host-supplied)

Actions are a host-supplied array from a closed set; the component
renders exactly those, in host order, maximum 3, one primary.
Closed action keys: `reschedule`, `contact-support`,
`contact-seller`, `confirm-address`, `confirm-receipt`,
`report-problem`, `cancel-order`, `request-return`,
`view-refund`, `copy-tracking` (rendered in tracking row, not action
row). Each action: `key`, optional `href` (allowlisted schemes
`https`, `tel`, relative) rendering a link styled as button, or no
href rendering a button that emits the intent event (section 13.4);
optional `disabled` with required `disabled-reason` copy rendered
under the button in 13px muted, button `aria-disabled="true"`,
focusable, never native-disabled-and-silent. Reschedule lifecycle
honesty: after a `reschedule-requested` sub-event with no
confirmation, the reschedule action renders disabled with reason
"Reschedule requested Thu 25 Dec 2025, 5:02 PM — waiting for courier
confirmation"; a `reschedule-declined` event re-enables it with the
decline reason visible in history. The component never optimistically
shows a new delivery date from a request alone. `confirm-receipt`
renders only when status is `delivered` or host supplies
`receipt-confirmable`; confirming is a host-confirmed state change,
never a local tick. Destructive `cancel-order` is danger-tint
secondary, never primary, and its confirmation flow is the host's.

## 9. State matrix

Every state below is a distinct render; none falls through to a
default journey. `loading` and `error` are Phase 1 state attributes;
data states derive from supplied records.

| State | Trigger | Render |
|---|---|---|
| Ready in-progress | valid data, non-exception status | header, ETA, money, spine per sections 5–7 |
| Ready delivered | status `delivered` | all stages done, terminal fact, collected/outstanding money per 6.2, no ETA strip, no current eyebrow |
| Ready cancelled | status `cancelled` | section 8.4 |
| Delivery failed | status `delivery-failed` | section 8.2 (+8.3 when exhausted) |
| On hold | status `on-hold` | section 8.4 |
| Overdue | now past ETA latest, non-terminal | section 5.3, spine unchanged |
| Stale / offline | section 7.6 | freshness slot treatment, spine last-known |
| Return / refund journeys | `journey` value | sections 2.3, 6.4 spines and lines |
| Loading | `loading` present | section 9.1 |
| Unavailable | no data / unknown status | section 9.3 |
| Error | malformed data / `error` attr | section 9.4 |
| Readonly | `readonly` present | section 9.11 |
| Disabled actions | per-action disabled | section 8.5, component itself never disabled |

### 9.1 Loading

`loading` presence renders a skeleton matching ready geometry:
header chip block 96x24px, ETA line block 60 percent width 14px,
five stage rows with 36px marker circles and label blocks (widths
40/32/48/56/36 percent), connector `--bz-border`. Skeleton blocks
`--bz-surface-inset` on `--bz-surface`, `aria-hidden="true"`,
container `aria-busy="true"`, one polite status "Loading delivery
status" outside the busy region. No shimmer sweep; opacity pulse
only where motion spec permits, static under reduced motion.
Skeleton appears only when host sets `loading`; the component has no
internal timer and never shows skeleton over existing data on refresh
— host keeps prior data with stale labelling instead (patch in place,
section 10.5).

### 9.2 Empty

There is no empty-parcel state: a parcel with no events is
unavailable (9.3), because a placed order always has a placed event
and its absence is a data gap, not emptiness. Empty `events` array
is honoured as supplied data and renders unavailable, never default
stages (Phase 1: empty array honoured).

### 9.3 Unavailable (unknown or absent status)

Unknown status value, absent status, or absent events: neutral
dashed chip "Status unavailable", body line "Delivery status is not
available for this parcel right now." plus last-checked line when
supplied, no spine, no ETA, no money figure (money line suppressed —
amounts beside an unknown status invite payment against a phantom),
support action when host supplies one. This state never guesses
`placed` and never renders stage labels as if they were facts.

### 9.4 Error (malformed data)

Malformed includes: invalid JSON, schema violation, unknown
kind/status/journey/reason values, naive or future timestamps,
out-of-order events, attempt-count mismatch, money violations
(section 6.1, 6.5), duplicate event IDs, note over length, tracking
URL scheme outside allowlist. Render: danger-tint banner,
`error-cross` icon, heading "Delivery status could not be shown",
body "The tracking information for this parcel is incomplete or
inconsistent. Your order itself is not affected." plus support
action when supplied. No partial spine, no salvaged figures, no
console-only failure. Host `error` attribute (string code) renders
the same surface with host copy from strings catalog keyed by code;
unknown codes render the generic body. Error never renders as
confirmed emptiness or as unavailable — the three are distinct
because buyer action differs (retry/support versus wait).

### 9.5–9.10 Degraded partial data

Missing ETA: section 5.2 absence line. Missing money: section 6.2
unconfirmed line only on COD parcels (`payment-method="cod"` or due
field present in schema); prepaid parcels with no money fields render
no money line rather than an alarming absence. Missing source:
omitted word. Missing location: omitted. Skipped stage: section 3.3.
Missing `now`: no gloss, no overdue, no stale — absolute facts only.
Each degradation removes exactly the unsubstantiated claim and
nothing else.

### 9.11 Readonly / confirmation

`readonly` presence: identical render minus action row and copy
button (tracking ID still shown as text), used on confirmation and
print. Readonly never changes status derivation and never hides
exceptions; a readonly failed parcel still banners.

## 10. Accessibility and keyboard

### 10.1 Semantics

Spine is an `<ol>`; each stage an `<li>`; sub-events a nested `<ul>`
inside the stage item. Current stage carries `aria-current="step"`;
exception stage carries `aria-current="step"` plus the attention
eyebrow in its accessible name. Icons are `aria-hidden="true"` with
meaning in adjacent text, always. Timestamps use `<time datetime>`
with offset preserved. Status chip is plain text in the header, not
a live region by itself. Money amount accessible name: "Pay on
delivery: 1,850 taka" (grouping spoken per locale catalog, symbol
never relied on). Tracking ID accessible name spells characters
grouped as supplied with "Tracking ID" prefix.

### 10.2 Headings

`heading-level` attribute (2–4, presentational default 3) sets the
exception banner heading and the visually-hidden summary heading.
Stage labels are not headings. Invalid heading-level is malformed
only in validator; render falls back to 3 (mechanical default,
permitted).

### 10.3 Summary and announcements

One visually-hidden summary sentence precedes the spine, exception-
first: e.g. "Parcel status: delivery attempt 2 failed on Thursday
25 December 2025. Next attempt not yet scheduled. Pay on delivery
1,850 taka." Delivered form states date and collection. The summary
is the first thing a screen reader meets after the header and is
never colour- or icon-dependent. Live announcements are opt-in via
`announce` boolean: when the host updates status to a new value while
mounted, one polite announcement of the new summary fires; exception
transitions use assertive only when `announce="assertive"` is
explicitly set by host. No announcement on first render, no repeated
announcement for identical data (no-op suppression), no announcement
for stale/ETA-only changes unless status also changed.

### 10.4 Keyboard and focus

The spine itself has no tab stops; it is read, not operated. Tab
stops are only: copy button, tracking link, inspection terms link,
and action buttons/links — each at least 44px block size, visible
double focus ring per focus spec (2px `--bz-focus-inner` plus 3px
`--bz-focus-ring`, 5px footprint, inset variant inside tinted
banners where clipping requires). Disabled actions remain focusable
with reason associated via `aria-describedby`. No roving tabindex,
no arrow-key model: inventing one for a read-only list would trap
screen-reader browse mode. Focus is never moved by data updates.

### 10.5 Patch in place

On data change the component patches text, markers, and rows in
place: node identity for header, banner, ETA strip, money line, and
existing stage rows is preserved; new sub-event rows append; removed
rows (host correction) are removed without focus loss — if focus was
inside a removed action, focus moves to the action row container
with `tabindex="-1"` and the change is announced when `announce` is
set. Full `innerHTML` re-render on state change is banned (Phase 1
focus/scroll law). Scroll position is never adjusted by the
component.

### 10.6 Contrast and redundant encoding

All text pairs meet WCAG 2.2 AA via canonical token pairs; muted
text never carries status, money, deadline, or error alone (colour
law). Every state has at least two non-colour cues: icon shape plus
word (chip, banner), marker fill plus label weight plus eyebrow
(current), strikethrough plus "(not delivered)" word (exhausted),
dashed border plus "unavailable" word. Greyscale at 18px must keep
`box` hexagon, `truck` cab, `package-check` lidded square,
`check-disc` disc, `warning-triangle`, `error-cross` octagon, and
`clock` ring mutually separable (icons-status section 8).

## 11. Layout: mobile and desktop

Mobile first, container-driven. Container under 360px: header wraps
chip above freshness line, money hero amount wraps below label,
action buttons full-width stacked, stage text column min width 0
with `overflow-wrap: anywhere` on location labels and IDs only —
stage labels and amounts never break mid-word. 360–559px: standard
single column, freshness zone note on its own line. 560–719px: zone
note inline, action row inline wrap. 720px and above: timestamp
column grid (7.3), money hero 24px, max inline 880px. Safe-area:
component adds no page padding; host gutters apply; action row
bottom padding respects host sticky-bar clearance token when the
host composes it above a sticky bar — the component itself is never
sticky. Print: spine, banner, money, timestamps print; actions,
copy button, gloss, and skeleton do not; tint fills print as borders
plus words (forced-colors treatment, section 14.2).

## 12. Bangla, numerals, RTL

Locale resolution: `locale` attribute, ancestor `lang`, document
`lang`, English. Every user-facing string comes from the strings
catalog (section 13.3) with whole-template placeholders; no fragment
concatenation, no literals outside defaults table. Bangla defaults
ship for all stage labels, statuses, reasons, and templates;
host catalog overrides per key. Numerals: Bengali digits for prose
counts and dates when locale is Bangla and `numerals` is unset or
`beng`; Latin digits always for money amounts, tracking IDs, phone
numbers, and attempt ordinals inside IDs. `numerals="latn"` forces
Latin prose digits; money and IDs are Latin under every setting.
Dates in Bangla use Bengali month/weekday names from catalog with
Dhaka calendar; no transliterated English month names. Bangla line
heights per typography table (labels 1.65, body 1.7), no
letter-spacing on Bangla or Arabic script, no uppercase transform
(Bangla has no case; eyebrow weight carries emphasis).

RTL: logical properties everywhere (`margin-inline-start`,
`padding-inline`, `inset-inline-start` for connector, `text-align:
start/end`). Spine sits at inline-start; timestamp column at
inline-end. Icon flip registry: `truck` and `return-arrow` flip;
`box`, `package-check`, `check-disc`, `check-disc-fill`, `clock`,
`calendar`, `receipt`, `refund-arrow`, `warning-triangle`,
`error-cross`, `info-circle`, `pay-cod`, `copy`, `external`, `eye`
keep. Connector and markers are symmetric and never mirror as
graphics. Bidi isolation (`unicode-bidi: isolate`) wraps every
amount, date-time string, tracking ID, location label, seller name,
and host note. Attempt ordinals and date ranges use catalog
templates so range direction follows locale, never string reversal.


## 13. API (Phase 1 grammar)

### 13.1 Grammar compliance

Closed attribute types only: string, boolean presence-only, enum,
int, money integer poisha, url allowlisted, offset datetime, calendar
date, json with schema. One copied parser per type. Invalid renders
unavailable/error per section 9, never 0, never a default choice. No
data defaults; only presentational/mechanical defaults permitted
(`heading-level` 3, `numerals` derived from locale). Every attribute
has a camelCase property; pre-upgrade property capture applies;
controlled contract: component never mutates data attributes, host
confirms every change by supplying new data. Not form-associated
(no value submitted). Named slots only: `actions-extra` is banned —
actions are data (8.5) so the closed matrix holds; one optional slot
`support-note` for host help text under the action row, escaped by
host responsibility, never inside banner or spine. Private internals
are not API.

### 13.2 Attributes (scalar)

| Attribute | Type | Required | Notes |
|---|---|---|---|
| `entity-id` | string | yes | Parcel ID; echoed in events; Latin/bidi-isolated render only where host shows it (component does not print it by default). |
| `journey` | enum `delivery`/`return`/`refund` | yes | No default; absent is unavailable (conflict C4). |
| `status` | enum (2.4, per journey) | yes | Unknown renders unavailable. |
| `status-at` | offset datetime | yes | Freshness + banner date source. |
| `status-source` | enum source | no | Omitted renders no source word. |
| `updated-at` | offset datetime | no | Defaults display to `status-at` fact only when host asserts equality by supplying it; absent shows status line only. |
| `last-checked-at` | offset datetime | no | Courier check fact, distinct line. |
| `now` | offset datetime | no | Host clock; gates gloss/overdue/stale/today. |
| `eta-earliest` / `eta-latest` | calendar date | pair | Both or neither; single date equal pair. |
| `eta-updated-at` | offset datetime | with ETA | Provenance line. |
| `eta-original-earliest` / `eta-original-latest` | calendar date | pair | Was/now slip display. |
| `eta-basis` | enum (5.1) | no | Basis word. |
| `slot-label` | string | no | Host slot text, escaped. |
| `next-attempt-date` | calendar date | no | After failed attempt only. |
| `max-attempts` | int 1–9 | no | Policy; enables "attempt N of M". |
| `attempts-exhausted` | boolean | no | Terminal failed form. |
| `returning-to-seller` | boolean | no | Fact gate for return copy. |
| `hold-owner` | enum (8.4) | no | Who can release. |
| `tracking-id` | string | no | Suppressed until acceptance scan. |
| `tracking-url` | url allowlisted | no | Needs `courier-name` for link label. |
| `courier-name` | string | with url | Host name, escaped. |
| `payment-method` | enum `cod`/`prepaid`/`mixed` | no | Gates unconfirmed-due line. |
| `due-on-delivery-poisha` | money int | no | Hero amount; 0 is explicit fact. |
| `paid-poisha` / `advance-poisha` / `collected-poisha` / `due-remaining-poisha` / `refund-pending-poisha` / `total-poisha` | money int | no | Section 6 rules. |
| `collected-at` | offset datetime | with collected | Collection fact time. |
| `currency` | enum `BDT` | with money | Other values malformed. |
| `inspection` | enum (6.3) | no | Absent renders no claim. |
| `inspection-terms-url` | url allowlisted | no | Terms link. |
| `refund-destination-label` | string | no | Host-masked label. |
| `refund-clock-trigger` | enum (6.4) | no | With `refund-clock-at` date. |
| `refund-expected-by` | calendar date | no | Never computed. |
| `stale-after-minutes` | int | no | Tighten only, cap 2x table. |
| `offline` | boolean | no | Host connectivity fact. |
| `loading` / `readonly` | boolean | no | Sections 9.1, 9.11. |
| `error` | string code | no | Section 9.4 host error. |
| `announce` | enum `polite`/`assertive` | no | Opt-in live summary. |
| `heading-level` | int 2–4 | no | Mechanical default 3. |
| `locale` / `numerals` | string / enum `latn`/`beng` | no | Section 12. |

### 13.3 Structured data and strings

Properties (also JSON attributes with identical schema):
`events` (array, section 3.1), `actions` (array, section 8.5),
`strings` (catalog object overriding defaults per key: stage labels,
status words, reason copy, templates for summary/ETA/money/freshness
with named placeholders `{date}`, `{time}`, `{amount}`, `{count}`,
`{max}`, `{reason}`, `{destination}`). JSON attribute parse failure
is malformed (9.4), never fallback data. Property assignment of
non-array `events` is malformed; empty array is unavailable (9.2).
Strings templates missing a required placeholder fall back to the
built-in template for that key only, never to fragment assembly.

### 13.4 Events

Literal names, `bubbles: true, composed: true`, identity first:

- `bz-parcel-action` — detail `{ entityId, journey, actionKey,
  status }`. Fired on action button activation (link actions do not
  fire; navigation is the intent). Not cancelable: host confirms by
  data update; no-op suppression does not apply (each activation is
  an intent), but duplicate activation while host sets the action
  disabled is suppressed by disabled rendering.
- `bz-parcel-tracking-copy` — detail `{ entityId, journey }`. Fired
  after clipboard write resolves; on clipboard failure fires
  `bz-parcel-tracking-copy-failed` with `{ entityId, journey }` and
  the ID remains selectable text. Tracking ID itself is never in
  event detail (log hygiene).
- No status-change event: the component does not own status and
  never announces its own data back as a fact. No ready/loaded
  event. Money amounts never appear in event payloads.

### 13.5 Migration from the current component

Breaking release, no alias shims (Phase 1). Deleted: `step`
attribute (index and name forms), `steps` attribute/property with
free-text labels, `DEFAULT_STEPS`, checkmark text glyph marker,
pulsing current dot, horizontal desktop mode, `aria-label="Order
progress"` fixed English. Host migration: supply `entity-id`,
`journey="delivery"`, closed `status`, `status-at`, and `events`
array with kinds/timestamps/sources; map old `placed/packed/shipped/
delivered` to `placed/packed/handed-to-courier/delivered` only where
host records substantiate each — a legacy `shipped` with no courier
acceptance scan maps to `packed` plus `label-created` if that is the
truth. Showcase fixtures migrate to section 15 data. Validator
rejects `step`/`steps` attributes on this tag after migration.

## 14. Dark, forced-colors, reduced motion

### 14.1 Dark mode

Token pairs only; no component-local hex. Standalone dark defaults
via alias block with dark media-query override; precedence theme
attribute, host tokens, OS. Elevation: component surface is host
card (`--bz-surface`); banners and money line are tint surfaces, not
raised; no shadow anywhere in this component (list items elevation
0). Done marker `--bz-primary` with `--bz-on-primary` icon holds in
dark via canonical pair; current fill `--bz-primary-soft` dark
recipe; connector done `--bz-primary`, upcoming `--bz-border`.
Semantic tints use dark recipes from colour-dark-cvd; family
lightness rank identical to light so exception priority survives
theme change.

### 14.2 Forced colors

Closed system-colour vocabulary: text `CanvasText`, surfaces
`Canvas`, chip/banner borders `CanvasText` 1px (tint fills removed),
done marker fill `Highlight` with `HighlightText` icon, current
marker border `Highlight` 2.5px plus eyebrow word, exception marker
border `CanvasText` 2.5px plus triangle icon and heading word,
connector done `Highlight`, upcoming `GrayText`, links `LinkText`
underlined, focus `Highlight` outline per focus spec,
`forced-color-adjust: none` banned. Dashed unavailable border stays
dashed. Strikethrough plus word already redundant. Every state
remains separable with colour removed entirely.

### 14.3 Reduced motion

The component has exactly two permitted motions, both optional
enhancements with end-state parity: banner entrance opacity 0 to 1
over `--bz-motion-duration-fast` (120ms) when an exception first
appears on data update (never on first render), and copy-button
success word swap with no movement. Under
`prefers-reduced-motion: reduce` both are instant. No pulse, no
connector draw-on, no marker pop, no skeleton shimmer in any mode —
motion must never imply parcel movement between scans. Duration
tokens collapse per motion spec; transform/opacity allowlist holds.

## 15. Showcase fixtures

Fictional-data disclosure on the showcase page; exact arithmetic;
absolute dates relative to a stated fixture `now`. Minimum fixture
set, each labelled with the state it proves:

1. In transit, COD due ৳1,850, advance ৳120 paid, ETA range with
   updated line, tracking ID with copy.
2. Label created, not handed over: tracking ID supplied in data and
   visibly suppressed, stage 4 upcoming.
3. Out for delivery arriving today (fixture now aligned), inspection
   before pay, due hero at delivery step.
4. Attempt 2 failed, reason buyer-unreachable, next attempt date,
   attempt 2 of 3 policy, reschedule action enabled.
5. Attempt failed, reschedule requested awaiting confirmation,
   action disabled with reason and date.
6. Attempts exhausted, returning to seller, advance refund pending
   with clock and expected-by date.
7. On hold, address verification, buyer owner, confirm-address
   action primary.
8. Cancelled by seller, refund pending; and cancelled with nothing
   paid (substantiated line).
9. Delivered COD collected; delivered collection not recorded
   (warning form); prepaid delivered nothing to pay.
10. Overdue in transit with was/now ETA slip; stale out-for-delivery;
    offline last-known.
11. Unknown status unavailable; malformed events error; loading
    skeleton; readonly confirmation.
12. Return journey mid-inspection; refund journey sent not received;
    refund failed banner.
13. Bangla locale fixture (stage labels, Bengali prose digits, Latin
    money/ID), RTL fixture (truck flipped, spine inline-start),
    dark fixture, forced-colors fixture note.

## 16. Acceptance checks (measurable)

Applier and validator checks; each is pass/fail on the exact commit.

1. Grep: zero emoji codepoints, zero hex literals outside alias
   block, zero `--bz-p-*` references, zero `step=`/`steps=` handling,
   zero banned copy strings ("arriving soon", "on its way" as ETA,
   "fast delivery", "easy returns", percentage-complete) in component
   and fixtures.
2. No-data render: bare element shows unavailable state, no stage
   labels, no amounts, no chip claiming placed. Empty `events`
   array identical. Unknown status identical. Malformed JSON,
   out-of-order events, naive datetime, future event beyond
   5 minutes past `now`, unknown kind: error state, no partial
   spine. Each asserted by DOM query, not screenshot alone.
3. Label-created fixture: stage 4 upcoming, tracking ID absent from
   DOM text and accessible names, copy control absent. After
   acceptance event added: ID and copy present, focus preserved on
   the previously focused action (node identity check).
4. ETA: range, single, slot, absent, slipped was/now, overdue, and
   arriving-today fixtures render exact absolute strings for fixture
   `now`; arriving-today disappears when attempt-failed event for
   that date is added; no relative-only string in any fixture.
5. Timestamps: event supplied with `+00:00` offset renders Dhaka
   date/time correctly across a date boundary; gloss absent without
   `now`, present and calendar-correct with `now`; `<time datetime>`
   preserves original offset.
6. Money: due hero appears in money line and delivery step with
   identical formatted figure; lakh grouping at ৳1,25,000; two
   decimals only when poisha remainder non-zero; due absent renders
   unconfirmed with no figure; due 0 plus paid renders nothing-to-
   pay; total mismatch suppresses all figures; cancelled removes
   due hero; collected and unrecorded-collection forms distinct.
7. Exceptions: failed, exhausted, hold, cancelled, overdue banners
   precede ETA strip in DOM order; exactly one banner when multiple
   conditions hold, priority per 8.1; spine frozen (no stage beyond
   truth marked done) in each; reason copy matches closed table;
   attempt count equals event count or error renders.
8. Actions: closed keys only; disabled action focusable with reason
   described-by; reschedule-requested disables with dated reason;
   `bz-parcel-action` payload identity-first, no amounts, no
   tracking ID; link actions fire no event.
9. Geometry: marker 36px, icon sizes per 7.2, connector 3px centred,
   chip min-height 24px, action targets at least 44px (48 primary),
   timestamp column 180px at container 720, max inline 880px;
   measured at containers 320, 390, 560, 720, 1024 with no
   horizontal overflow and no truncated stage label, chip, amount,
   or freshness line in English and Bangla fixtures.
10. Accessibility: axe clean on all section 15 fixtures; summary
    sentence exception-first and exact; `aria-current="step"` on
    exactly one stage in in-progress/exception fixtures, none when
    delivered; tab order equals action/copy/link order with visible
    double ring; announce fires once per status change, never on
    mount, never for identical data.
11. Dark, forced-colors, reduced-motion: fixtures render with token
    pairs only; forced-colors emulation keeps every state separable
    (screenshot plus word check); reduced-motion emulation shows no
    animation and identical end state; greyscale screenshot keeps
    six marker silhouettes separable at 18px.
12. Bangla/RTL: Bangla fixture line heights 1.65/1.7, Bengali prose
    digits, Latin money and tracking ID, no letter-spacing; RTL
    fixture spine at inline-start, `truck`/`return-arrow` flipped,
    `box`/`package-check`/`clock` unflipped, amounts and dates
    bidi-isolated with no visual reordering.
13. Performance: single file within per-component gzip budget tier
    for a data component (4.5KB tier ceiling; icon bodies for named
    keys only), no fetch, no timers, no observers beyond container
    query CSS; patch-in-place update of one event mutates only
    affected rows (MutationObserver count asserted in test).
14. Freshness: stale renders past each threshold in 7.6 table and
    not before; offline outranks stale; terminal delivered never
    stale; `stale-after-minutes` tightening honoured, loosening
    beyond 2x clamped and validator-flagged.

## 17. Conflicts and the side taken

- C1. Horizontal desktop spine (current component) versus vertical
  always. Side taken: vertical at all widths, timestamp column at
  720px. Exception banners, attempt history, COD hero at the step,
  and Bangla labels cannot live honestly in equal-width horizontal
  columns; horizontal also implies equal stage durations. Cost:
  taller desktop card, accepted.
- C2. Delivered chip icon: badges-chips section 4.7 says `check`;
  icons-status section 6.3 reserves `package-check` for the delivered
  parcel and `check-disc-fill` for order-complete. Side taken: chip
  keeps `check` at 14px (chip geometry, badges-chips owns chip
  internals), spine marker carries `package-check` at 20px (above
  its 18px minimum), terminal summary uses words. Seat 85/97 may
  unify; appliers must not put `package-check` in the 14px chip
  slot below its minimum.
- C3. Status vocabulary width: badges-chips lists a compact set;
  order-tracking research requires label-created, in-transit, hold,
  and refund states distinct. Side taken: expanded closed vocabulary
  (2.4) with chip tone mapping covering every value; badges-chips
  table is a subset, not a cap.
- C4. `journey` default: convenience argues default `delivery`;
  Phase 1 no-data-defaults argues required. Side taken: required,
  absent renders unavailable. A refund instance silently rendered as
  delivery is a money lie; host migration cost is one attribute.
- C5. Progress percentage / progressbar: common pattern versus
  honesty law. Side taken: banned. Stages are unequal in time and
  host scan coverage varies; `aria-current="step"` plus words carry
  progress without fabricating a fraction.
- C6. COD due placement: chip (compact) versus hero at step.
  Side taken: hero amount in money line and delivery step, never a
  chip, per badges-chips 4.7 and price-summary due-hero law.
- C7. Label-created as spine stage versus sub-event. Side taken:
  sub-event inside packed. A seventh stage would reward label
  printing with visible progress and break the six-stage BD spine
  buyers learn across parcels.
- C8. Refund inside delivery timeline versus separate journey.
  Side taken: separate `journey="refund"` instance per returns
  research; delivery spine never repaints for money movement.
- C9. Stale thresholds: host policy versus component law. Side
  taken: component table with host tightening only. Pure host
  policy produced incomparable freshness claims across surfaces in
  Phase 1 findings; pure component law ignores courier cadence,
  hence bounded override.
- C10. Relative time ("2 hours ago") as primary versus absolute
  Dhaka primary with gloss. Side taken: absolute primary always.
  Attempt and collection disputes need the clock fact; gloss serves
  scanning without replacing evidence.
- C11. Current-stage pulse animation (current component) versus
  static marker. Side taken: static. Pulse implies live tracking
  the scan data does not provide; reduced-motion parity is then
  trivially exact.
- C12. Free-text step labels (current `steps` JSON) versus closed
  kinds plus strings catalog. Side taken: closed kinds. Free text
  allowed invented stages and untranslatable copy; localisation and
  honesty both require the closed set, with host `note` as the only
  free-text channel, escaped and length-capped.
