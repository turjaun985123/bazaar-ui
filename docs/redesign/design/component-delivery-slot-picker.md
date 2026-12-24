# BazaarUI redesign — component spec: `bz-delivery-slot-picker`

Designer seat 68 of 100, Phase 2. Design specification only; no product
code is authorised by this file. Phase 3 appliers implement it as one new
single file `components/delivery-slot-picker.js`, zero dependencies, no
build step, custom inline SVG only where an icon key is named, zero
emoji.

Binding inputs, in precedence order:

1. `docs/redesign/design-integration.md` — coordinator rulings (canonical
   colour token names and values win; token drift is reconciled by
   seat 85 / audit seat 97; checkout two columns at container 900).
2. `docs/redesign/research-integration.md` — Phase 1 law, in particular:
   order tracking (six new components including
   `bz-delivery-slot-picker`; slot picker disabled-with-reason;
   reschedule request lifecycle honesty; attempt-failure and correction
   boundaries); delivery zones (host-resolved tiers
   metro/suburb/sadar/upazila/remote, service level including
   pickup-only/no-service, charge states pending/range/exact/free, zone
   change announced, Eid/monsoon disruption records scoped by zone);
   delivery-options (absolute ETA dates, cutoff, disabled with reason,
   never default missing price to Free); flash-sale urgency ethics
   (urgency only as a factual claim with source and consequence, exact
   stock only, vague scarcity banned, absolute end shown, server-now
   for clock skew); stock honesty (exact count or null, freshness
   ceilings, stale qualified, expired downgrades); taka (integer
   poisha, lakh grouping, symbol prefix no space); API grammar (no data
   defaults, controlled, integer poisha, form association for form
   components); event grammar (`bz-entity-verb`, identity first,
   no-op suppression).
3. Foundation and sibling specs: `component-delivery-options.md`
   (sections 0, 3, 4, 5.2, 5.4, 6.3, 10–14: honesty law, fee states,
   ETA/cutoff honesty, focusable-disabled, capacity honesty, card
   geometry, keyboard law, Bangla/RTL, dark/forced-colors);
   `component-order-timeline.md` (sections 5, 8.5: slot-booked ETA,
   reschedule lifecycle, never optimistically show a new date from a
   request alone); `inputs.md` sections 5.5, 7, 8 (radio card variant,
   forced-colors, error summary); `colour-light.md` +
   `colour-dark-cvd.md` (canonical token names); `focus-forced-colors.md`;
   `motion.md`; `typography.md`; `spacing-layout.md`; icon specs
   (keys only here).

Where this spec names a colour it names a token only. No hex value in
this file is normative; appliers take values from the canonical colour
tables through the per-component alias block.

---

## 0. The honesty law (central, non-negotiable)

`bz-delivery-slot-picker` is where a buyer chooses *when* one parcel
arrives: a calendar day and a time window inside it. It is the surface
where invented availability, fake scarcity ("only 2 slots left" with no
count behind it), drip slot fees, silently passed cutoffs, and a
reschedule request dressed up as a confirmed new date would live if
they could. The design goal is to make each of those unrepresentable
through the API. A claim renders only when the structured host data
substantiating it is present and valid; absent or invalid data degrades
toward saying less, never toward a sooner, cheaper, or more available
slot.

1. **No data defaults, ever.** No default day list, no generated
   calendar, no default time windows, no default fee, no default
   capacity, no default selection. The component never invents the next
   seven days: every day and every slot it renders was supplied by the
   host for this parcel, this method, and this zone. Absent days render
   the unavailable state (section 9), never a demo week.
2. **Absolute dates, Asia/Dhaka, always.** Every day is a calendar date
   rendered with weekday, day, month, and year (year omissible only
   under the `now` rule, section 4.2). "Tomorrow", "in 2 days", and
   "next available" never render alone and never substitute for a date.
   A relative gloss may follow the absolute date only when the host
   supplies a `now` instant that makes it verifiably true.
3. **Capacity is an exact count or it is not mentioned.** A remaining
   count renders only as the exact integer the host supplied, with its
   scope (this slot, this date) and its freshness (section 5). Vague
   forms ("few slots left", "almost full", "selling fast", a filling
   bar with no numbers) have no field to live in. Zero remaining is a
   disabled slot with a reason, never "0 left" beside a selectable
   card.
4. **A passed cutoff is never presented as open.** When the host
   supplies `now` and `now` is at or past a slot's booking cutoff, the
   slot renders disabled with reason `cutoff-passed` even if the host
   data still marks it enabled (section 6). The component never
   extends, restarts, or counts down to a cutoff.
5. **Slot fees are stated before selection, on the card.** Included,
   extra, free-with-reason, and pending are four distinct rendered
   states (section 7). Pending is never Free and never zero. An extra
   fee is never revealed only in the ledger after the buyer commits.
6. **Disabled days and slots stay visible with reasons.** A full slot,
   a holiday, a passed cutoff, a paused zone: each remains in place,
   focusable, with a closed-vocabulary reason in words. Hiding the
   cheap morning slot that filled up is a false claim about the choice
   set.
7. **A reschedule request is not a reschedule.** In reschedule purpose
   the picker chooses a *proposed* slot and reports the intent. The
   current booking stays rendered as the booking until the host
   confirms a new one; pending and declined states are first-class
   (section 8). The component never optimistically shows the proposed
   date as the delivery date.
8. **One parcel, one method, one zone.** Slots are substantiated only
   for the parcel, delivery method, and zone named in the context
   strip (section 2). The component never pools capacity across
   parcels, never reuses another zone's slots, and never prices or
   re-times anything itself.

The component is controlled. It holds no order state, fetches nothing,
reads no clock of its own (host `now` only, section 4.4), persists
nothing, and never mutates its own data. The host owns the slot
catalogue, capacity, pricing, cutoff policy, and every gate.

## 1. Purpose and placement

One job: for one parcel already assigned a scheduled delivery method,
present the real choice set of days and time windows with, on each
slot card, the absolute date and window, the slot fee state, the exact
remaining capacity when the host substantiates it, the booking cutoff
the slot depends on, and the reason when the slot cannot be chosen.
Then report the buyer's choice as an intent; the host confirms by
updating `value`.

Two purposes, declared by the required `purpose` attribute, never
inferred:

- `checkout` — choosing the slot for a parcel not yet ordered, inside
  the checkout delivery section, directly after the
  `bz-delivery-options` instance that chose the scheduled method for
  the same parcel, above `bz-price-summary`. It appears only when the
  chosen method is a scheduled method; the host omits it for standard,
  express, and pickup methods. There is no "any time" fake slot: a
  host that offers unscheduled delivery offers it as a method in
  delivery-options, not as a slot here.
- `reschedule` — proposing a new slot for an already-booked parcel,
  composed by the host inside order tracking / order detail, beside
  `bz-order-timeline`. The current booking, the proposed slot, and the
  request lifecycle are all rendered (section 8); the confirm action
  itself is host composition (section 8.4).

Banned surfaces: product cards, discovery rails, header, promo banners,
and any surface where selecting would not change a real order. The
component never appears twice for the same parcel on one surface. It
never sticks, never overlays, and adds no sticky bar of its own; the
host place-order or reschedule bar carries the amount per `buttons.md`.

Relationship to siblings, fixed: `bz-delivery-options` chooses *how*
(method, zone fee, COD); this component chooses *when* (day, window,
slot fee, capacity); `bz-price-summary` owns the ledger total including
the slot fee row; `bz-order-timeline` owns the recorded journey and
shows a confirmed slot as its slot-booked ETA. No fact is owned twice:
if this component and the ledger disagree on a fee, that is a host
data breach the fixtures assert against (section 15), not a rendering
choice either component may paper over.

## 2. Context model: parcel, method, zone

A slot without its context is an unlabelled promise. The context strip
(section 10.2) always names all three:

| Attribute | Type | Notes |
|---|---|---|
| `purpose` | enum `checkout \| reschedule` | required; absent/invalid renders unavailable (9.3) |
| `parcel-id` | string | required; stable, unlocalised, echoed in every event |
| `parcel-label` | string | host display text (seller name, item count); required when the host composes more than one parcel |
| `method-label` | string | required; host words naming the scheduled method these slots belong to ("Scheduled delivery") |
| `zone-state` | enum `known \| unknown \| unserviceable \| pickup-only` | required; same closed set as delivery-options 3.1 |
| `zone-tier` | enum `metro \| suburb \| sadar \| upazila \| remote` | required when `known` |
| `zone-label` | string | required when `known`; host words ("Inside Dhaka") |
| `zone-id` | string | stable unlocalised identity, echoed in events; never displayed |
| `previous-zone-label` | string | zone-change was/now (section 11) |

Rules:

- Slots render as choosable only when `zone-state="known"` with a
  label. Slot capacity and slot fees are zone-scoped facts; while the
  zone is unknown the component renders the zone-unknown state (9.5):
  the strip invites the address and no day or slot claims availability,
  capacity, or an exact fee. Unlike delivery-options, there is no
  range-fee or zone-uniform escape hatch here: a capacity count cannot
  be zone-uniform in any sense a buyer could rely on, so the honest
  pre-address render is no slot list at all. A host that wants a
  pre-address preview composes its own marketing copy outside this
  component; it does not borrow this component's authority.
- `unserviceable` and `pickup-only`: no slot is choosable. The strip
  states the service level in words (delivery-options 3.1 sentences);
  supplied days, if any, render disabled with reason
  `zone-unserviceable` so the buyer sees what would exist, and the
  recovery slot carries the change-address action. If no days are
  supplied, the no-service box renders (9.8).
- The component never displays a zone, method, or parcel it was not
  given, and never derives one from an address, district, or postcode.

## 3. Day and slot model

### 3.1 Day record

```text
day: {
  date: "YYYY-MM-DD",          // Asia/Dhaka calendar date, required
  label?: string,              // host gloss only ("Eid holiday"); never
                               // replaces the absolute date
  disabled?: boolean,
  disabledReason?: enum,       // required when disabled (section 6.3)
  disabledDetail?: string,     // host words refining the reason
  slots: [ slot, ... ]         // required; may be empty (9.10)
}
```

- Host order is display order, and host order must be chronological:
  days supplied out of date order, or two days with the same `date`,
  are malformed data and render the error state (9.4). The component
  never re-sorts silently, because a host that cannot order its own
  calendar cannot be trusted on capacity either; the validator catches
  it in CI and the buyer sees an honest unavailable box, not a
  repaired guess. The same rule applies to slots within a day
  (ordered by `startsAt`).
- The booking window is exactly the supplied days. There is no
  "show more days" control inside the component and no assumption
  that more days exist beyond the last supplied one; a host with a
  longer window supplies more days or composes its own load action
  that appends days through the property. The last day is not styled
  as a boundary of the world.
- A day with an empty `slots` array is honoured as empty: the day tab
  renders, its panel states that no slots are offered on that date
  (9.10). Empty is information; it is never backfilled from a
  neighbouring day.

### 3.2 Slot record

```text
slot: {
  value: string,               // stable, unlocalised identity, required,
                               // unique across the whole picker
  startsAt: offset datetime,   // required, e.g. 2026-01-08T09:00:00+06:00
  endsAt: offset datetime,     // required, after startsAt
  label?: string,              // host gloss ("Morning"); supplementary
                               // only, times always render (4.3)
  feeState: included | extra | free | pending,
  amountPoisha?: money,        // required > 0 when extra
  freeReason?: string,         // required when free
  pendingReason?: enum,        // section 7.2
  capacityRemaining?: int,     // exact, >= 0; absent = no claim
  capacityTotal?: int,         // exact, > 0; only with remaining
  capacityAsOf?: offset datetime, // required when remaining present
  bookingCutoffAt?: offset datetime,
  disabled?: boolean,
  disabledReason?: enum,       // required when disabled (6.3)
  disabledDetail?: string
}
```

- `startsAt`/`endsAt` must carry an offset; offset-less datetimes are
  invalid and the slot degrades to a disabled card with reason
  `unavailable` (never a repaired time). The slot's Asia/Dhaka start
  date must equal its day's `date`; a slot filed under the wrong day
  is malformed and degrades the same way. An `endsAt` on the following
  Dhaka date is permitted (late-night window crossing midnight) and
  renders both dates (4.3); an `endsAt` at or before `startsAt` is
  malformed.
- Duplicate `value` anywhere in the picker, a slot without a value, or
  a day without a valid `date` invalidates the whole picker to the
  error state (9.4): identity collision in a booking control is a data
  failure, not a rendering choice. A single malformed slot (bad times,
  wrong day) degrades to a disabled card in place, because the rest
  of the choice set remains true and hiding the broken slot would
  understate it.
- Host `label` is bidi-isolated text, rendered before the times
  ("Morning, 9:00am – 1:00pm"). A label that contradicts the times is
  host breach; the times are the claim and always render. Bare
  superlative or urgency labels ("Fastest", "Almost gone") are
  validator-banned in fixtures; at most one slot per day may carry a
  host badge, with its basis in the same words, per the badge-stacking
  ban.

### 3.3 Selection and default

- Controlled: `value` names the selected slot by its `value` identity.
  The component never selects on its own, never reflects a click into
  its own `value`, and never caches a selection across data patches.
- No default selection, and no "earliest available" auto-pick. The
  host may set an initial `value` only when it is the buyer's previous
  explicit choice, a deep link, or — in reschedule purpose — never:
  the current booking is not the proposed selection and must not
  render as one (8.2). A preselected paid slot the buyer must notice
  and undo is a dark pattern this spec refuses to model; fixtures must
  not demonstrate it.
- The viewed day (which day's panel is showing) is presentational
  state, not selection. It initialises to the selected slot's day when
  `value` resolves, else the first supplied day, and the buyer may
  browse days freely without selecting anything. Browsing never emits
  a selection event and never moves `value`. A host that lazy-loads
  days observes browsing through `bz-delivery-slot-day-change`
  (13.4); the host may also control the viewed day through the
  `viewed-date` attribute, in which case tab activation emits the
  intent and the host confirms, exactly as with `value`.
- `required` (boolean): when present and nothing is selected at a
  submit attempt, the host sets `error` with catalog copy ("Choose a
  delivery day and time for this parcel") per `inputs.md` section 8;
  the component renders the error row under the slot list and joins
  the host error summary with identical wording. Error never renders
  on first paint merely because nothing is selected yet.

## 4. Date and time honesty (Asia/Dhaka)

### 4.1 Calendar rendering

- All dates and times render in Asia/Dhaka, converted from the
  supplied offset-bearing instants and plain calendar dates. The
  component holds no timezone database beyond the fixed conversion
  Asia/Dhaka requires and never uses the viewer's local timezone: a
  buyer travelling abroad still sees the Dhaka wall-clock window the
  rider will work to, and the panel heading says so once when the
  host supplies `show-timezone` ("All times Bangladesh time").
- Weekday is derived from the calendar date by the component —
  derivation from a supplied date is formatting, not invention — and
  must be correct for the stated date in every fixture.
- Day tab: weekday short name, day-of-month numeral, month short name
  ("Thu", "8", "Jan"). Panel heading: full absolute date ("Thursday
  8 January 2026"). Slot card: window times with the date carried by
  the panel heading and repeated in the card's accessible name and in
  the selection summary, so no slot is ever identified by a bare
  "9am – 1pm" outside its date context.
- Year is always shown in the panel heading and summary unless the
  host supplies `now` and the date falls in the same Dhaka calendar
  year as `now`, in which case the year may drop from the heading
  only. Without `now`, the year always renders: the component reads
  no clock and cannot know what "this year" is. The day tab never
  carries the year; the heading directly below it does.

### 4.2 Relative gloss

When `now` is supplied, the panel heading may carry a subordinate
gloss after the absolute date — "Thursday 8 January 2026, today" /
"Friday 9 January 2026, tomorrow" / "Sunday 11 January 2026, in
3 days" — computed from Dhaka calendar dates. The gloss is muted,
same or smaller size, always after the date, and dropped entirely if
it would be wrong at any point in the Dhaka day. Past days supplied by
the host (a window that starts yesterday because the host is sloppy)
render with their absolute date and every slot disabled
`slot-passed`; the gloss never says "yesterday" as a selling point
and the component never hides a supplied day for being past.

### 4.3 Window rendering

- Window renders as start and end wall-clock times in Dhaka:
  "9:00am – 1:00pm". Minutes always render, including `:00`, so
  windows align as a column and "9am" never ambiguously means the
  hour or the instant. Meridiem on both ends, always: "11:00am –
  2:00pm" must not collapse to a form that hides the noon crossing.
- Midnight-crossing window: "10:00pm Thu 8 Jan – 12:30am Fri 9 Jan
  2026", both dates stated. A window ending exactly at midnight
  renders "12:00am" of the next date with that date, never "24:00".
- The window is a promise about arrival within it, stated as host
  words only when the host supplies `windowTerms` ("Rider arrives
  within this window"). Absent terms, the component makes no claim
  about what the window guarantees; it never prints "guaranteed" or
  "on time" as ambient reassurance.

### 4.4 Host clock (`now`)

Optional `now` attribute: offset-bearing ISO datetime, the host's
server time at render. It exists for exactly four formatting and
honesty decisions: year omission (4.1), relative gloss (4.2),
passed-cutoff and passed-slot detection (section 6), and capacity
freshness (section 5). It never drives a timer, tick, or re-render,
and the component contains no interval or timeout that re-evaluates
availability: a page left open across a cutoff is revalidated by the
host on submit, and the host owes the buyer the invalidated state
(9.12) if the chosen slot closed meanwhile. Hosts that cannot supply
a fresh `now` get absolute dates, host-declared disabled states, and
capacity with its as-of time shown — always sufficient, never
guessed.

## 5. Capacity honesty

Capacity is where slot pickers most often lie. The rules are exact:

- `capacityRemaining` is an exact non-negative integer count of
  bookable places in this slot for this parcel's zone and method, or
  it is absent. Absent means no claim: no line, no bar, no "available"
  adjective. The component never derives remaining from total, never
  decrements on selection, and never pools counts across slots, days,
  parcels, or zones.
- When present, the exact count always renders, at every value:
  "3 places left in this slot". There is no low-count threshold below
  which the count appears and above which it hides — a count that
  materialises only when small is scarcity theatre with a trigger.
  The host chooses whether to substantiate capacity at all; having
  chosen, it states the number plainly at 37 as at 3. The line uses
  `--bz-text-muted`, never warning or danger colour, and no icon:
  capacity is a fact, not an alarm, until it is zero and the reason
  line carries it.
- `capacityTotal`, when supplied with remaining, renders the fuller
  form "3 of 20 places left in this slot". Remaining greater than
  total, total of zero, or a non-integer count invalidates the count
  only: the line is omitted, the slot itself is unaffected, and the
  validator flags the fixture. No progress bar renders at any count:
  a bar without a total is decoration, and a bar with a total invites
  the seeded-bar abuse the urgency ethics ruling bans. Numbers only.
- Zero remaining must arrive as, and always renders as, a disabled
  slot with reason `capacity-full` ("Fully booked"), whether or not
  the host also set `disabled`. A selectable card beside "0 places
  left" is unrepresentable.
- Freshness: `capacityAsOf` is required whenever remaining is present;
  a count without its as-of instant does not render. With `now`
  supplied, a count older than 15 minutes is stale: the line is
  replaced by "Places in this slot to be reconfirmed" and the slot
  remains selectable only if the host still marks it enabled — stale
  data downgrades the claim, never silently keeps it, matching stock
  freshness ceilings. Without `now`, the line carries its as-of time:
  "3 places left in this slot, checked 2:41pm". The 15-minute ceiling
  is a library constant, not host-tunable per slot.
- Selecting a slot does not reserve capacity unless the host says so
  in `holdTerms` host words with an absolute expiry ("Held for you
  until Thu 8 Jan 2026, 3:15pm"). Absent hold terms, the selection
  summary states the opposite plainly when capacity is shown:
  "Choosing a slot does not reserve it until your order is placed."
  Cart-is-not-reservation, applied to time.

## 6. Cutoff and passed states

### 6.1 Booking cutoff

- Optional per-slot `bookingCutoffAt`: offset-bearing ISO datetime,
  the last instant at which this slot may be booked. Renders on the
  card as "Book by Wed 7 Jan 2026, 8:00pm" in Dhaka time, muted,
  13px, identical in tone and styling at any distance from the
  cutoff. No countdown, no "only X hours left", no colour escalation
  as the cutoff nears — the flash-sale urgency ethics ruling applied
  to delivery time. A cutoff without an offset is invalid and does
  not render; the slot's other claims are unaffected.
- A day-level cutoff is expressed by the host as the same
  `bookingCutoffAt` on each of the day's slots, or as a disabled day
  (6.3). There is no separate day-cutoff field to disagree with the
  slot fields.

### 6.2 Passed detection (requires `now`)

With `now` supplied, the component derives three passed states and
renders them whether or not the host remembered to disable:

| Condition | Render |
|---|---|
| `now` at/after `bookingCutoffAt`, slot not yet started | disabled, reason `cutoff-passed`: "Booking for this slot closed Wed 7 Jan 2026, 8:00pm" |
| `now` at/after `startsAt`, before `endsAt` | disabled, reason `slot-started`: "This slot has already started" |
| `now` at/after `endsAt` | disabled, reason `slot-passed`: "This slot has passed" |

- Derivation here is not invention: it is arithmetic on host-supplied
  instants against the host-supplied clock, and refusing to render a
  closed slot as open is the honesty floor. Host `disabled` with its
  own reason takes precedence in wording when both apply, except that
  a host-enabled slot past its cutoff still renders disabled — the
  host cannot override a passed cutoff back to open through this
  component.
- Without `now`, no passed state is derived. The cutoff line still
  renders its absolute date and time, host disabled states render as
  supplied, and the component claims neither "open" nor "closed"
  beyond what the host declared.
- The selected slot closing under the buyer (host patch, or a fresh
  `now` on re-render) produces the invalidated state (9.12), never a
  silent move to the next slot.

### 6.3 Disabled reasons (closed vocabulary)

Day-level and slot-level share one enum with catalog copy; slot
wording shown, day wording substitutes the date:

- `capacity-full` — "Fully booked"
- `cutoff-passed` — "Booking for this slot closed {date, time}"
- `slot-started` — "This slot has already started"
- `slot-passed` — "This slot has passed"
- `day-closed` — "No delivery on {date}" plus host detail
  ("Eid holiday", "Friday closure"); detail required for this reason
- `zone-unserviceable` — "Not available for delivery to {zoneLabel}"
- `method-ineligible` — "Not available with {methodLabel} for this
  parcel"
- `disruption` — "Paused in your zone — see notice above"
- `address-incomplete` — "Add your full address to book a slot"
- `reschedule-window-closed` — "Rescheduling closed {date, time}"
  (reschedule purpose only, section 8)
- `unavailable` — "This slot is unavailable" (malformed slot, 3.2)
- `other` — requires `disabledDetail` host words; without them the
  generic "Not available for this order" renders. Still a reason,
  never silence.

A disabled day disables every slot in it; the day tab carries the
reason, the panel repeats it once as a banner line, and each slot card
renders disabled without repeating the full sentence per card (the
card reason line shows the short form, the accessible name carries
the full reason). Fee and capacity on a disabled card render as
supplied when substantiated: the buyer is entitled to see what the
unavailable slot would have cost. Interaction follows
delivery-options 5.2 exactly: focusable, `aria-disabled="true"`,
selection refused with the reason announced once, never native
`disabled` on an individual day or slot.

## 7. Slot fees

### 7.1 Fee states (per slot, closed)

| `feeState` | Required data | Card renders |
|---|---|---|
| `included` | nothing | "Included in delivery charge" |
| `extra` | `amountPoisha` > 0 | "+৳50 slot fee" |
| `free` | `freeReason` non-empty | "Free" plus the reason |
| `pending` | `pendingReason` enum | pending words, no figure |

- `included` and `free` are different claims and never merge.
  Included means the slot costs nothing beyond the delivery charge
  the buyer already faces; it is the ordinary state and renders in
  muted text with no icon and no celebration. Free means a fee that
  would otherwise apply is waived, and requires its reason in the
  same card ("Free — first scheduled delivery"), rendered as
  delivery-options renders free fees: `--bz-success-text`, weight
  600, `check-disc` icon, reason in `--bz-text-muted` at the
  disclosure floor. A slot fee of exactly 0 poisha under `extra` is
  invalid data and degrades to `pending`, never to included or free.
- Degradation is one-way toward pending: `extra` without a valid
  positive amount, `free` without a reason, unknown `feeState` — all
  degrade to `pending` with the generic reason. No combination
  renders "Free", "Included", or ৳0 without substantiation.
- `pendingReason` closed enum: `zone-unresolved` ("Slot fee
  calculated once delivery zone is confirmed"), `seller-confirming`
  ("Seller confirming slot fee"), `weight-confirming` ("Slot fee
  calculated after parcel weight is confirmed"). Absent or invalid
  reason renders the generic "Slot fee calculated at checkout" —
  still pending words, never silence, never a figure. In reschedule
  purpose the generic reads "Slot fee calculated when the change is
  confirmed".

### 7.2 Fee in context: the resulting delivery charge

An extra slot fee alone does not tell the buyer what delivery will
cost. When the host supplies the method's base delivery charge as
`base-fee-state` (`exact` with `base-fee-poisha` > 0, `free` with
`base-fee-free-reason`, or `pending`), the selection summary (10.4)
states the resulting delivery charge for the selected slot:
"Delivery charge ৳110 (৳60 standard + ৳50 slot fee)". The arithmetic
is integer poisha addition of two host-supplied exact figures —
formatting, not pricing — and the summary is suppressed to the delta
alone whenever either figure is pending, free-without-reason, or
absent: "Slot fee +৳50. Final delivery charge calculated at
checkout." The component never presents a total it cannot add up
exactly, and `bz-price-summary` remains the ledger of record; the
two surfaces must agree to the poisha in fixtures.

### 7.3 Money grammar

Replicated from delivery-options 3.4, not re-decided: integer poisha
only, `Poisha` suffix in structured fields, valid syntax
`^(0|[1-9][0-9]*)$`, safe integer; lakh grouping always, `en-BD`
grouping banned; symbol prefix, no space, taka glyph in its own
`aria-hidden` span at 0.82em (floor 0.6875rem); whole taka no
decimals, non-zero poisha exactly two, column-decimals rule across
the visible day's slot list; no compact money; amounts never wrap,
truncate, or shrink; tabular numerals; fee colour `--bz-text` weight
600, never sale colour, never success green except the free state.
The leading `+` on an extra fee is part of the claim (it is an
addition to the delivery charge) and renders in the accessible name
as "plus 50 taka slot fee".

### 7.4 Fee change (was/now)

Per-slot `previousFee` (same state shape) differing from the current
fee renders a was/now line on that card: "Slot fee was +৳80, now
+৳50" / "was Included, now +৳50". Equal prominence both directions;
an increase carries `warning-triangle` and `--bz-warning-text`
heading words, a decrease carries no celebratory colour. Lines
persist until the host clears the previous fields; they never time
out or dismiss themselves. Acknowledgement of a total increase
belongs to price-summary and blocks place-order host-side; this
component shows the card-level facts and no second acknowledgement
control.

## 8. Reschedule flow boundary

Reschedule is where this component's authority ends most sharply.
The boundary is structural:

### 8.1 What the component owns

Choosing a proposed day and slot from the host-supplied catalogue,
rendering the current booking beside the proposal, stating the fee
settlement the host substantiates, and reporting the buyer's intent.
Nothing else.

### 8.2 Current booking and proposal are never the same render

- `current-slot` record (required in reschedule purpose): the booked
  date, window, and fee as recorded, rendered as a fact card above
  the day rail: "Currently booked: Thursday 8 January 2026,
  9:00am – 1:00pm" with icon `calendar`. It has no radio, is not in
  any tab order as a choice, and never takes selected styling.
- The proposed selection (`value`) renders in the slot list with
  selected styling and in the summary as a proposal: "Proposed:
  Friday 9 January 2026, 2:00pm – 5:00pm". The words "currently
  booked" and "proposed" are catalog templates, not host-optional
  decoration; a render that shows one date without saying which kind
  it is does not exist.
- Proposing the slot already booked is a no-op the component refuses
  politely: if the host includes the current slot in the catalogue,
  that card renders disabled with reason `other` and detail "This is
  your current slot", unless the host supplies its own detail. The
  component identifies it by matching `current-slot.value` when
  supplied, never by comparing times.
- Attempts and eligibility are host facts: optional
  `reschedule-deadline-at` (offset datetime) renders "Rescheduling
  closes Wed 7 Jan 2026, 8:00pm" above the rail; with `now` at or
  past it, the whole picker renders locked (9.13) with the current
  booking still shown. Optional host `reschedule-terms` words
  (attempts remaining, courier acknowledgement) render verbatim in
  the summary region; the component counts no attempts itself.

### 8.3 Fee settlement

Changing slots may cost, refund, or neither — and which is host
policy, not arithmetic. The host supplies a `settlement` record for
the proposed selection:

```text
settlement: {
  state: due | refund | no-change | pending,
  amountPoisha?: money,   // required > 0 for due/refund
  terms?: string          // host words; required for due/refund
}
```

Renders in the summary: "Extra ৳50 to pay for this change. {terms}" /
"৳50 refunded to your mobile banking. {terms}" / "No charge for this
change." / "Any charge for this change will be confirmed by the
courier." A due or refund without terms degrades to `pending` — an
unexplained charge for moving a delivery is exactly the trust failure
the COD research bans. The component never derives settlement from
the difference between current and proposed slot fees: a cheaper slot
is not automatically a refund, and fixtures assert a case where it
is not.

### 8.4 Request lifecycle (host-driven states)

`request-state` enum, host-controlled, default absent meaning no
request in flight:

| State | Render |
|---|---|
| absent / `idle` | picker open; summary shows proposal and settlement |
| `requested` | picker locked (9.13); banner: "Reschedule requested {requestedAt absolute} — waiting for courier confirmation. Your current slot stays booked until the courier confirms." Proposed slot shown as requested, never as booked |
| `confirmed` | host has updated `current-slot` to the new slot; banner: "Reschedule confirmed {confirmedAt absolute}." Picker renders the new current booking; a further change is a new proposal only if the host reopens with `idle` |
| `declined` | banner with host `decline-reason` words and `declinedAt` absolute: "Reschedule declined {date, time} — {reason}. Your current slot is unchanged." Picker reopens only when the host sets `idle`; the declined proposal never renders as selected after decline unless the host sets `value` again |

- The confirm/request action is host composition in the named
  `action` slot (13.3): the host renders its own button ("Request
  reschedule", amount in label when settlement is due, per
  `buttons.md`) and owns submission, courier acknowledgement, and
  every state transition above. This component emits the selection
  intent and nothing that could be mistaken for a booking.
- Timestamps (`requested-at`, `confirmed-at`, `declined-at`) are
  offset-bearing host instants rendered absolute in Dhaka time. A
  lifecycle state without its timestamp renders the state words
  without a date rather than inventing one, and the validator flags
  the fixture.
- This mirrors `component-order-timeline.md` 8.5 exactly: after a
  reschedule request with no confirmation, the action stays disabled
  with a dated reason, and no surface shows the new date as the
  delivery date from a request alone. The two components must agree
  on the wording templates for requested and declined.

## 9. State matrix

Every state the component can be in. "Unavailable" means a rendered
explanation box, not silence: a delivery time the buyer cannot choose
must say why, because checkout and rescheduling cannot proceed
without it.

| # | State | Trigger | Renders |
|---|---|---|---|
| S1 | ready, unselected | valid days, no `value` | context strip, day rail, viewed day panel, no slot selected |
| S2 | ready, selected | `value` names a choosable slot | selected card three cues; summary region (10.4) |
| S3 | unavailable | `purpose`/`parcel-id`/`method-label`/`zone-state` absent or invalid, or `days` absent | unavailable box (9.3) |
| S4 | error (malformed) | duplicate values, valueless slot, day without valid date, days/slots out of order, malformed JSON | error box (9.4) |
| S5 | zone unknown | `zone-state=unknown` | strip invitation; no day/slot list (2) |
| S6 | loading | `loading` boolean | status line + host-counted skeletons (9.6) |
| S7 | empty window | `days` is an empty array | empty-window box (9.7) |
| S8 | no service | unserviceable/pickup-only, no choosable slot | disabled days if supplied + no-service box (9.8) |
| S9 | all disabled | every slot in every day disabled | days and cards with reasons + group note (9.9) |
| S10 | day with no slots | viewed day `slots: []` | panel empty line (9.10) |
| S11 | day disabled | viewed day disabled | panel reason banner + disabled cards (6.3) |
| S12 | selected invalidated | `value` names a missing, now-disabled, or cutoff-passed slot | no card selected; invalidated notice (9.12) |
| S13 | locked | whole-group `disabled`, reschedule deadline passed, or `request-state=requested` | current booking/selection as recorded, picker inert with reason (9.13) |
| S14 | disruption | `disruption` record present | banner above rail (10.2) |
| S15 | changed | previous zone/fee present | was/now lines (7.4, 11) |
| S16 | required error | `required` + host `error` after submit attempt | error row under slot list (3.3) |
| S17 | readonly / confirmation | `readonly` boolean | chosen slot as recorded fact (9.14) |
| S18 | capacity stale | count older than 15 min against `now` | reconfirm line in place of count (5) |
| S19 | fee pending mix | per-slot fee states | per-card pending words (7.1) |
| S20 | reschedule lifecycle | `request-state` requested/confirmed/declined | banners per 8.4 |

### 9.1 Ready states

S1/S2 are the normal states. Exactly the host's days and slots, in
host order, with every line its data substantiates and no line it
does not.

### 9.2–9.4 Unavailable, error

S3/S4 share the delivery-options 9.3/9.4 box geometry: fill
`--bz-surface-inset`, 1px `--bz-border`, radius `--bz-radius-md`
(12px), padding 16px, icon `calendar` 24px `--bz-text-muted` (S3) or
`warning-triangle` (S4), heading 15px/600 ("Delivery times
unavailable" / "Delivery times could not be loaded"), body 14px
naming the next action from host `unavailable-detail` / `error-detail`
or the catalog default, plus the `recovery` slot. Never a demo week,
never a spinner forever, never blank space. The buyer never sees
schema language.

### 9.5 Zone unknown

Strip invitation ("Delivery times depend on your zone. Add your
address to see available days and times.") with optional
`address-href` link (44px target, allowlisted URL). No rail, no
slots, no capacity, no fee figures anywhere in the render. This is
stricter than delivery-options S3 by design (section 2).

### 9.6 Loading

`loading` renders status text "Loading delivery days and times for
your zone" (`role="status"` on the status line only) and skeleton
day tiles / slot cards only when the host supplies `skeleton-days`
(int 1–7) and `skeleton-slots` (int 1–6), its own expectation from
its catalogue. Skeleton geometry matches the real boxes (day tile
72x76px, slot card min-height 64px, radius 12px,
`--bz-surface-inset`, transform shimmer per motion spec, paused
offscreen, static under reduced motion), `aria-hidden`, container
`aria-busy="true"`. Without the counts, no skeletons: inventing five
ghost days asserts a booking window that may not exist. Timeout and
failure are host transitions to S3/S4 wording; the component runs no
timer.

### 9.7 Empty window

`days: []` honoured as empty: box per 9.2, heading "No delivery
times are open for booking yet", body from host detail or catalog
("Delivery days will appear once booking opens for your zone."),
recovery slot. Distinct from S3: the host answered, and the answer
is none. No future opening date renders unless the host supplies it
in its detail words.

### 9.8 No service

Unserviceable or pickup-only with no choosable slot: supplied days
render disabled with `zone-unserviceable` reasons, followed by the
no-service box: heading "We cannot deliver to this address yet",
body naming the zone and the recovery. Never a promise of future
service with a date the host did not supply.

### 9.9 All disabled

Days and cards with reasons plus one group note ("No delivery time
is available for this parcel right now.") and the recovery slot.
The place-order gate is the host's; the component's job is that the
buyer can read why, per day and per slot.

### 9.10 Day with no slots

Panel heading with the absolute date, then one line: "No delivery
times are offered on {date}." The day tab remains selectable for
browsing; other days are unaffected. No nearest-day suggestion is
generated inside the component; a host suggestion is host words in
the `help` slot.

### 9.11 Per-slot degraded states

Fee, capacity, and cutoff degradation (sections 5–7) is per-card and
never escalates to whole-picker failure: one slot's pending fee does
not blank the day. The picker fails whole only on identity/data
integrity (S4) or absent context (S3).

### 9.12 Selected invalidated

`value` names a slot that no longer exists, is now disabled, or has
passed its cutoff against a fresh `now`: no card renders selected, a
notice above the rail states "Your previous delivery time ({previous
date and window} when the host supplies `previous-selection-label`)
is no longer available. Choose another time." with
`warning-triangle`, and the group is in required-error posture only
after a submit attempt. The component never auto-selects the nearest
alternative and never keeps the invalid value rendered as chosen.
Host announcement via its polite region.

### 9.13 Locked

Whole-group `disabled` (checkout step locked), reschedule deadline
passed, or `request-state=requested`: rail and cards inert, fills
`--bz-surface-muted`, selection or current booking shown as recorded,
group reason line required via `disabled-reason` host words or the
lifecycle banner (8.4); without words the generic "Delivery times
are locked" renders. The picker leaves the tab order entirely
(unlike per-slot disabled, there is no per-card reason to discover;
the reason is static text in reading order). Native inputs carry
`disabled`; the form value does not submit, matching `inputs.md` 4.4.

### 9.14 Readonly / confirmation

`readonly` boolean: renders the chosen slot as a single fact card
(no rail, no radios, no interactive elements): "Delivery time:
Thursday 8 January 2026, 9:00am – 1:00pm", fee as charged
(included/free-with-reason/extra exact; historical pending renders
as recorded words, never re-derived), zone and method lines when
supplied. Border 1px `--bz-border`, fill `--bz-surface-inset`, text
full `--bz-text`, selectable and copyable. A readonly card never
shows an error and never re-prices or re-times history. This is the
render order confirmation composes; order tracking's slot-booked ETA
must carry the same date and window.

## 10. Anatomy and geometry

### 10.1 Structure and reading order

DOM order is reading order is visual order, every variant, every
direction:

```text
bz-delivery-slot-picker
  [group heading: parcel label / "Delivery day and time"]  (legend)
  [context strip: pin icon, method + zone]                 (10.2)
  [disruption banner]                                      (10.2, if any)
  [current booking fact card]                              (reschedule, 8.2)
  [reschedule deadline / lifecycle banner]                 (reschedule, 8)
  [invalidated notice]                                     (9.12, if any)
  [day rail: day tab x N]                                  (10.3)
  [day panel]
    [panel heading: full absolute date + gloss]
    [day-disabled reason banner]                           (if any)
    [slot card 1]                                          (10.4)
      (radio) window times + label            fee state
                      capacity / cutoff / reason lines
    [slot card 2 ...]
  [selection summary]                                      (10.5, when selected)
  [group error row]                                        (3.3, if error)
  [host slots: action / recovery / help]                   (13.3)
```

### 10.2 Context strip and disruption banner

- Context strip: one row, min-height 44px when it carries the address
  link, else text row. Icon key `pin` at 18px, `--bz-primary-text`.
  Known zone: "{methodLabel} to {zoneLabel}". Unknown: the 9.5
  invitation plus optional "Add address" link. Pickup-only /
  unserviceable: the delivery-options 3.1 sentences. Text 14px/500
  `--bz-text`, secondary clause 13px `--bz-text-muted`, background
  `--bz-primary-soft` when known, `--bz-surface-inset` when unknown,
  `--bz-warning-tint` when unserviceable/pickup-only, radius
  `--bz-radius-md` (12px), padding 10px block / 12px inline,
  margin-block-end `--bz-space-5` (12px).
- Disruption banner: host `disruption` record scoped to this zone
  (kind, label, detail, absolute date range), rendered exactly as
  delivery-options 4.3/6.2: `--bz-warning-tint` fill, 1px
  `--bz-warning-text` edge, radius 12px, padding 12px, icon
  `warning-triangle` 20px, label 14px/600, detail 13px. One banner
  maximum. A disruption never hides days, never disables by itself
  (disabling is per-day/per-slot with reason `disruption`), and never
  renders without a host label: the component holds no holiday
  calendar and invents no Eid dates. Holiday closure itself is a
  disabled day with reason `day-closed` and host detail, supplied
  day by day.

### 10.3 Day rail and day tab (exact)

The rail is a horizontal scroll region of day tabs; it is a browsing
control, not a selection of record.

| Element | Value |
|---|---|
| Rail | `overflow-x: auto`, gap `--bz-space-4` (8px), padding-block 4px (focus-ring clearance), scroll-snap inline proximity, edge fades only when scrollable in that direction, no scrollbar styling that hides scrollability on desktop |
| Day tab | 72px inline-size, 76px min-block-size, padding 8px block / 6px inline, radius `--bz-radius-md` (12px), border 1.5px `--bz-border-strong`, background `--bz-surface`, whole tab is the touch target |
| Weekday line | 12px / 600, `--bz-text-muted`, sentence case, never letter-spaced in Bangla |
| Day numeral | 22px / 700, tabular, `--bz-text`, line-height 1.15 |
| Month line | 12px / 500, `--bz-text-muted` |
| Day gloss | optional host `label`, 11px rendered 12px floor, `--bz-text-muted`, wraps to two lines maximum, tab grows vertically |
| Viewed tab | border `--bz-primary` 2px-equivalent via inset shadow (no layout shift), `--bz-primary-soft` fill, weekday/month `--bz-primary-text` |
| Tab holding the selection | viewed cues only when viewed; otherwise a 6px dot `--bz-primary` under the month line plus `check` icon 12px inline-end top corner — selection is findable without opening the day |
| Disabled tab | fill `--bz-surface-muted`, border `--bz-border`, numeral `--bz-text-muted` held at 3:1, reason available in panel and accessible name; no strikethrough, no whole-tab opacity |
| Focus | double ring (2px `--bz-focus-inner`, 3px `--bz-focus-ring`, 5px footprint), scroll-margin clearing sticky chrome |

Rail behaviour: the viewed tab is scrolled into view on initial
render and on host `viewed-date` change, never on data patches that
do not change the viewed day. No prev/next arrow buttons: the rail
scrolls by touch, wheel, and keyboard (arrow keys move between tabs
and scroll the focused tab into view), and arrow buttons would
imply a paging model the data does not have. At container widths
where all supplied days fit, the rail does not scroll and shows no
fades. The rail never wraps to a second row: wrapping breaks the
chronological scan and the tab pattern's arrow model.

### 10.4 Slot card geometry (exact)

Card variant of `inputs.md` 5.5, sized for a window, a fee, and one
fact line:

| Element | Value |
|---|---|
| Card padding | 12px block, 16px inline (12px inline below container 360) |
| Card radius | `--bz-radius-md` (12px) |
| Card border, rest | 1.5px solid `--bz-border-strong` |
| Card background, rest | `--bz-surface` |
| Card gap in list | `--bz-space-4` (8px) |
| Card min-block-size | 64px (whole card is the touch target; 44px floor exceeded by construction) |
| Grid | `auto 1fr auto`: radio, text column, fee column; column-gap 12px (10px below 360) |
| Radio drawn circle | 22x22px, border 1.5px `--bz-border-strong`, `--bz-surface` fill; checked: border `--bz-primary` 2px-equivalent (inset shadow), inner dot 10px `--bz-primary` |
| Window line | 15px / 600 / line-height 1.35 Latin, 1.55 Bangla, `--bz-text`, tabular numerals; host label before times at same size, weight 600 |
| Fact lines | 13px / 400 / 1.45 (1.6 Bangla); capacity and cutoff `--bz-text-muted`; reason `--bz-text` with icon `info-circle` 14px; margin-block-start 4px per line, maximum two fact lines before the card grows |
| Fee column | inline-end, `text-align: end`, min-inline-size 88px; extra fee 16px / 600 tabular `--bz-text`; included words 13px / 500 `--bz-text-muted`, max-inline-size 128px, wraps, never truncates; free per 7.1 with reason under, max-inline-size 160px |
| Panel heading | 15px / 600 `--bz-text`, margin-block 12px 8px; gloss 13px / 400 `--bz-text-muted` after the date |

Selected card, three cues minimum: border `--bz-primary`
2px-equivalent via inset shadow over the 1.5px border, `--bz-primary-soft`
tint fill, filled radio dot. Weight stays 600 in both states.
Hover (fine pointers only): border mixes toward `--bz-text`; no
background change, no shadow, no lift. Active/pressed: no scale, no
translate. Focus: double ring around the card. Fee column alignment:
fees across the visible day share the inline-end edge and the
column-decimals rule, so the buyer compares a column; an included or
pending card never leaves the column empty (an empty column reads as
zero).

Icon keys, fixed: context strip `pin`, heading and current booking
`calendar`, disruption and was/now increase `warning-triangle`, free
fee `check-disc`, disabled reason `info-circle`, selection dot check
`check`, cutoff line no icon (words only; a clock glyph beside every
cutoff turns a fact into an alarm), capacity line no icon. No host
icon override exists in this component: a slot has no brandable
identity, and an override allowlist would invite urgency glyphs.
Unknown key falls back to the generic icon per the icon contract.
No icon is load-bearing: remove every icon and every claim survives
in words.

### 10.5 Selection summary

When a slot is selected, one summary region below the panel restates
the whole commitment in words, because the day tab, panel heading,
and card each carry only part of it: "Selected: Thursday 8 January
2026, 9:00am – 1:00pm. Included in delivery charge." plus, as
substantiated, the resulting delivery charge (7.2), the hold or
no-reservation line (5), and in reschedule purpose the proposal and
settlement lines (8.2, 8.3). Summary: `--bz-primary-soft` fill,
radius 12px, padding 12px 16px, text 14px/500 `--bz-text`, icon
`check-disc` 18px `--bz-primary-text`. It is static text in reading
order, not a live region; announcements follow section 12.

## 11. Change: zone flip and catalogue refresh

- `previous-zone-label` differing from `zone-label` renders one line
  under the context strip: "Zone changed: {previous} to {current}.
  Delivery times updated." The host announces it through its live
  region with the same template; the component owns no live region
  for data patches.
- A catalogue refresh that removes or disables the selected slot is
  the invalidated state (9.12). A refresh that changes fees is
  was/now (7.4). A refresh that changes capacity simply patches the
  exact count and its as-of; counts moving down are facts, rendered
  in the same muted tone, never flashed or coloured.
- Patch in place: day tabs keyed by `date`, slot cards keyed by
  `value`; text nodes and attributes update on existing nodes. A
  focused tab or card keeps focus and roving position across
  patches; a removed focused node moves focus to the next sibling,
  else previous, else the group heading (`tabindex="-1"`), never
  body. Scroll position of rail and page is never reset by a patch.

## 12. Accessibility and keyboard

- Structure: the picker is a `radiogroup` (native fieldset/legend
  semantics replicated in shadow DOM) labelled by the group heading,
  containing a day `tablist` and, per viewed day, a slot panel. Each
  slot card is a native `<input type="radio">` (visually hidden,
  focusable, never `display: none`) inside its `<label>` card, per
  `inputs.md` 5.5. Form-associated: `name` attribute, form value is
  the host-confirmed `value`, validity mirrors `required` plus
  selection.
- Day tabs follow the APG tabs pattern: one tab stop for the rail,
  landing on the viewed tab; ArrowLeft/ArrowRight move between tabs
  including disabled tabs and activate the viewed panel on focus
  (browsing is free and reversible, so manual activation would only
  add a step); Home/End jump to first/last day. Activating a disabled
  day shows its panel with the reason and disabled cards — browsing
  to a holiday is how the buyer learns it is a holiday. Tab
  accessible name is the full date plus state: "Thursday 8 January
  2026" / "Friday 9 January 2026, no delivery, Eid holiday" /
  "Saturday 10 January 2026, contains your selected time".
- Slot list keyboard follows the delivery radiogroup law: one tab
  stop per viewed panel, landing on the selected card when it is in
  this day, else the first choosable card, else the first card.
  ArrowDown/ArrowRight and ArrowUp/ArrowLeft move focus through all
  cards including disabled (roving tabindex, native arrow-select
  suppressed because selection changes money); Home/End jump to
  first/last card in the day. Focus movement does not select: Space
  or Enter commits the focused choosable card; neither submits the
  form from inside the group. Committing the already-selected card
  is a no-op and emits nothing. Attempting a disabled card emits the
  refusal event and announces the reason once via the component's
  polite status region; focus stays on the card.
- Tab order: day rail stop, then slot panel stop, then summary
  (static, not a stop), then `action`/`recovery`/`help` slot content.
  Switching days while focus is in the slot panel cannot happen by
  keyboard without passing through the rail stop, so focus is never
  stranded in a hidden panel; a host patch that changes the viewed
  day while focus is inside the panel moves focus to the newly
  viewed day tab.
- Card accessible name is one whole template, date first: "{full
  date}. {window}. {fee words}." plus "{capacity words}." when shown,
  "Book by {date, time}." when a cutoff renders, and "Not available:
  {reason}." when disabled. Amounts are spelled with the currency
  word ("plus 50 taka slot fee", "included in delivery charge",
  "free, {reason}", pending words verbatim). Visual glyphs are
  `aria-hidden`. No `aria-label` fragments concatenated outside the
  template catalog; templates are whole strings with named
  placeholders.
- Live regions: one polite status region for refusal announcements
  and selection confirmation when the host does not confirm
  synchronously ("{date}, {window} selected. {fee words}.").
  Zone-change, invalidation, and lifecycle announcements belong to
  the host's region. Assertive is banned for slot patches. Initial
  render announces nothing.
- Touch: day tabs 72x76px, slot cards min-height 64px full width,
  links 44px minimum. No hover-only information: every claim is
  visible text, no tooltips, no title-attribute facts.
- Colour never alone: viewed = border + tint + weight of date lines;
  selected = border + tint + dot; disabled = fill + reason words +
  icon; free = word + reason + check icon; disruption = icon + words
  + edge. Contrast pairs are the canonical computed pairs; disabled
  reason text `--bz-text` on `--bz-surface-muted` and muted fee on
  muted fill (3:1 floor) are declared pairs seat 85 must carry in
  the matrix for both themes.

## 13. API (Phase 1 grammar)

### 13.1 Grammar compliance

Closed attribute types only: enum, boolean presence-only, money
(integer poisha), string, int, url allowlisted, offset datetime,
calendar date, json-with-schema for structured data. One copied
parser per type. Invalid renders unavailable/pending/disabled per
the degradation rules, never 0, never a default choice. **No data
defaults:** absent days render unavailable, absent context renders
unavailable, absent fee state degrades to pending, absent capacity
renders no claim. Only presentational defaults exist
(`heading-level=3`, `numerals=latn`). Every attribute has a camelCase
property; pre-upgrade properties are captured; the component is
controlled and reflects nothing back except presentational state.
Named slots only (13.3). Internals private; hosts style via `--bz-*`
tokens only. Form-associated (section 12).

### 13.2 Attributes (scalar)

| Attribute | Type | Required | Notes |
|---|---|---|---|
| `purpose` | enum `checkout \| reschedule` | yes | no default |
| `parcel-id` | string | yes | identity, echoed in events |
| `parcel-label` | string | multi-parcel | group heading text |
| `method-label` | string | yes | scheduled method name |
| `zone-state` | enum, section 2 | yes | no default |
| `zone-tier` | enum, section 2 | known | closed tiers |
| `zone-label` | string | known | host words |
| `zone-id` | string | no | echoed in events |
| `previous-zone-label` | string | no | was/now, section 11 |
| `name` | string | form use | form field name |
| `value` | string | no | selected slot value, host-controlled |
| `viewed-date` | calendar date | no | host-controlled viewed day, 3.3 |
| `now` | offset datetime | no | host clock, 4.4 |
| `show-timezone` | boolean | no | "All times Bangladesh time" line |
| `window-terms` | string | no | host window guarantee words, 4.3 |
| `hold-terms` | string | no | host reservation words with absolute expiry, 5 |
| `base-fee-state` | enum `exact \| free \| pending` | no | resulting-charge context, 7.2 |
| `base-fee-poisha` | money | base exact | integer poisha > 0 |
| `base-fee-free-reason` | string | base free | reason words |
| `required` | boolean | no | selection required |
| `error` | boolean | no | host submit-attempt error / fetch failure |
| `error-detail` | string | no | host words for S4/S16 |
| `unavailable-detail` | string | no | host words for S3/S7 |
| `loading` | boolean | no | S6 |
| `skeleton-days` | int 1–7 | no | host expectation, 9.6 |
| `skeleton-slots` | int 1–6 | no | host expectation, 9.6 |
| `disabled` | boolean | no | whole-picker lock, 9.13 |
| `disabled-reason` | string | with `disabled` | host words |
| `readonly` | boolean | no | S17 |
| `previous-selection-label` | string | no | invalidated notice, 9.12 |
| `address-href` | url | no | zone-unknown / no-service link |
| `reschedule-deadline-at` | offset datetime | no | reschedule, 8.2 |
| `reschedule-terms` | string | no | reschedule host words, 8.2 |
| `request-state` | enum `idle \| requested \| confirmed \| declined` | no | reschedule, 8.4 |
| `requested-at` / `confirmed-at` / `declined-at` | offset datetime | with state | lifecycle timestamps |
| `decline-reason` | string | declined | host words |
| `heading-level` | int 2–4 | no | presentational, default 3 |
| `numerals` | enum `latn \| beng` | no | presentational, default `latn` |
| `lang` | string | no | locale resolution root |

URL allowlist: `https:` and same-origin relative only; `javascript:`,
`data:`, protocol-relative, whitespace-padded values render no link.

### 13.3 Structured data, strings, slots

`days`, `current-slot`, `settlement`, and `disruption` are properties
(array / objects); JSON-string attributes of the same names are
accepted for server-rendered hosts and parsed against the schemas in
sections 3, 7, 8, 10.2 — malformed JSON renders S4, never a partial
catalogue. Unknown fields are ignored; unknown enum values degrade
per sections 5–8. The component deep-copies nothing, mutates nothing,
and patches in place on property assignment.

Named slots only: `action` (host confirm/request button, reschedule
and checkout composition), `recovery` (host link/action in
unavailable/no-service/all-disabled states), `help` (host link under
the group). Slotted content cannot inject days, slots, fees, capacity,
or claims, and cannot slot away the current-booking or lifecycle
banners.

`strings` property: whole templates keyed by template id (`heading`,
`contextKnown`, `contextUnknown`, `contextPickupOnly`,
`contextUnserviceable`, `zoneChanged`, `panelHeading`,
`panelHeadingGlossToday`, `panelHeadingGlossTomorrow`,
`panelHeadingGlossInDays`, `windowRange`, `windowCrossMidnight`,
`feeIncluded`, `feeExtra`, `feeFreeWithReason`, `feePending*` per
reason, `feeWasNow`, `resultingCharge`, `resultingChargePending`,
`capacityRemaining`, `capacityRemainingOfTotal`, `capacityCheckedAt`,
`capacityStale`, `noReservation`, `bookBy`, `disabled*` per reason,
`dayEmpty`, `dayDisabledBanner`, `summarySelected`, `currentBooked`,
`proposed`, `settlementDue`, `settlementRefund`,
`settlementNoChange`, `settlementPending`, `requestRequested`,
`requestConfirmed`, `requestDeclined`, `rescheduleCloses`,
`invalidatedNotice`, `requiredError`, `unavailableHeading`,
`unavailableBody`, `errorHeading`, `errorBody`, `emptyWindowHeading`,
`emptyWindowBody`, `noServiceHeading`, `allDisabledNote`,
`loadingStatus`, `selectedAnnounce`, `refusedAnnounce`, `cardName`,
`dayTabName`). Missing keys fall back to built-in English defaults
per key; a template missing a required placeholder is rejected whole
and the default used — a host cannot ship a capacity template without
the count, a free template without the reason, or a requested
template without the current-booking clause. No literals outside the
defaults table; validator hardcoded-string lint applies. Banned in
defaults and fixtures: "tomorrow" without a date placeholder, "few
slots left", "almost full", "hurry", "book now", exclamation marks in
claim templates, all-caps FREE.

### 13.4 Events

Grammar `bz-entity-verb`, literal names, `bubbles` + `composed`,
identity first and unlocalised in every payload, money as integer
poisha plus currency, no-op suppression everywhere:

- `bz-delivery-slot-change` — buyer committed a choosable slot.
  Detail: `{ parcelId, purpose, value, previousValue, date,
  startsAt, endsAt, zoneId, zoneTier, feeState, amountPoisha,
  currency: "BDT", capacityRemaining }` with absent money and absent
  capacity as `null`, never 0, never omitted-meaning-zero. Not
  cancelable: it is an intent; the host confirms by setting `value`,
  or declines by not setting it (the card then remains unselected and
  the host owes the buyer an explanation outside this component).
  Fires once per commit, never on focus movement, day browsing, data
  patch, or initial render.
- `bz-delivery-slot-day-change` — buyer viewed a different day.
  Detail: `{ parcelId, date, previousDate }`. Browsing intent for
  lazy-loading hosts; fires on tab activation, never on initial
  render or host `viewed-date` patches.
- `bz-delivery-slot-disabled-attempt` — buyer attempted a disabled
  slot. Detail: `{ parcelId, value, date, reason }` (reason is the
  closed enum). Lets the host log demand for full or closed slots
  and offer recovery; the component itself only announces the
  reason.

No other events. No impression event, no invalid-data event, no
capacity-changed event, no hover event, and — critically in
reschedule purpose — no event that could be read as a booking or a
confirmed reschedule. The host's request submission and the
courier's answer travel through host state (`request-state`), never
through this component's events.

### 13.5 Migration

New component; nothing to migrate. Hosts currently faking slot choice
with a native select of free-text labels ("Tomorrow morning") migrate
by supplying structured days and slots with absolute dates and offset
times; there is no automatic conversion, and a host that cannot
produce structured slots does not render this component. Free-text
slot labels survive only as the supplementary `label` gloss beside
real times (3.2).

## 14. Layout: mobile and desktop

Container queries own layout; viewport is never sniffed. Thresholds
from the spacing allowlist only.

| Container width | Behaviour |
|---|---|
| below 360px | slot card padding 12px inline, column-gap 10px; fee column min-inline-size 80px; included/pending words wrap, never truncate; day tab 68px inline-size |
| 360–559px | standard layout: day rail scrolls, slot list single column |
| 560–899px | slot list two columns, gap 8px, DOM order row-wise; day rail unchanged |
| 900px and above | checkout two-column host layout; component sits in the form column, max-inline-size 640px, never stretches across the page |

- Two-column slot grid at 560 and above, unlike delivery-options'
  single column: slot cards carry one window and one fee, comparison
  is scan-by-time rather than fee-column accounting, and a day with
  eight windows in one column pushes the summary and place-order bar
  far below the fold. Reading order stays DOM order row-wise in both
  directions; arrow keys in the grid move by visual position
  (ArrowRight/Left to the inline neighbour, ArrowDown/Up to the card
  below/above in the same column, wrapping to the next row's first
  card only at the last row), and the roving model otherwise matches
  section 12. Below 560 the grid is one column and ArrowDown/Right
  both mean next.
- Day rail at desktop: tabs keep 72px geometry; a seven-day window
  fits a 640px column without scrolling (7 x 72 + 6 x 8 = 552px),
  longer windows scroll with edge fades. Tabs never stretch to fill
  the rail: stretched tabs would make the same day a different size
  depending on window length.
- Bangla and long labels: cards and tabs grow vertically; no fixed
  card height, no truncation of window, label, reason, free-reason,
  or capacity line at any width. Reserved line boxes follow the
  Bangla box rule so language toggle does not shift the list.
- Text scaling to 200 percent: grid columns `auto 1fr auto` hold;
  fee words wrap, amounts and times stay one line; radio does not
  scale with text. No horizontal scroll at 320px container in any
  state, Bangla fixture included; the day rail's internal scroll is
  the single sanctioned exception and is labelled as a tablist, not
  page overflow.
- Safe-area and sticky chrome: the component adds no fixed elements;
  focus scroll-margin uses the published sticky-bar tokens so a
  focused card is never hidden under the host place-order bar.

## 15. Bangla, numerals, RTL

- Copy comes from the `strings` catalog (13.3); the component
  contains no hard-coded Bangla. Bangla strings require speaker
  review before shipping; templates in this spec are the English
  defaults for that review. Resolved locale (attribute, ancestor
  `lang`, document `lang`, English) sets `lang` on the group root.
- Numerals: money in Latin digits by default (`numerals="latn"`,
  ratified for price); `numerals="beng"` renders Bengali digit glyphs
  with identical lakh grouping. Dates, window times, cutoff times,
  and capacity counts follow the prose rule: Bengali digits when
  locale is Bangla and numerals is `beng`, Latin otherwise; weekday
  and month names from the catalog locale, never from `Intl`
  currency or `en-BD`. Toggling numerals moves no geometry (reserved
  boxes, end-aligned fee column, tabular numerals).
- No letter-spacing or uppercase transform touches Bangla or
  Arabic-script text. Headings and labels are sentence case in both
  languages. Bangla line-heights per 10.4. Weekday short names in
  Bangla come from the catalog; the component never truncates a
  weekday name by character count.
- RTL: logical properties everywhere; radio, text, fee mirror as a
  row; fee column at inline-end; amount and time-range internals stay
  LTR inside bidi isolates, window ends read start then end in
  logical order with the dash between isolates. The day rail scrolls
  in the inline direction, first day at inline-start, edge fades
  follow scrollability per side. Icon flip registry: `pin`,
  `calendar`, `check`, `check-disc`, `info-circle`,
  `warning-triangle` never flip. Arrow keys follow logical direction
  for horizontal arrows (inline-next is ArrowRight in LTR, ArrowLeft
  in RTL), read per keydown, never cached; vertical arrows never
  flip. Host labels, parcel labels, and zone labels are
  bidi-isolated user text.
- Truncation, where any host text must shorten (it should not in
  this component), is grapheme-safe; amounts, dates, times, counts,
  and reasons never truncate.

## 16. Dark, forced-colors, reduced motion

- **Dark**: same token names, canonical dark values; elevation by
  lightness tiers — day tabs and slot cards `--bz-surface` on the
  checkout inset background, viewed/selected tint
  `--bz-primary-soft` dark value, context strip and summary tints
  distinguishable from card in both themes, border-strong holds 3:1
  against card and page. Standalone precedence: `theme` attribute,
  then host tokens, then OS `prefers-color-scheme`; alias block
  carries the dark media query so a standalone component renders
  dark correctly. `color-scheme` set on host per `inputs.md` 7.2.
  No new colour pair beyond the declared pairs in section 12.
- **Forced-colors** (`@media (forced-colors: active)`, closed system
  vocabulary, `forced-color-adjust: none` banned here): tab and card
  background `Canvas`, text `CanvasText`, border 1.5px `ButtonText`;
  viewed tab and selected card border 2px `Highlight` plus, for the
  card, filled dot `Highlight` (tint is stripped by the platform, so
  border weight plus dot carry the state); selection dot on a
  non-viewed day tab renders `Highlight` with the `check` glyph in
  `CanvasText`; radio circle border `FieldText`, dot `Highlight`;
  disabled tab/card text and border `GrayText` with reason text
  `CanvasText`; fee, capacity, cutoff words `CanvasText`; strip,
  banners, and summary `Canvas` with 1px `ButtonText` border
  (warning banner 2px); focus `outline: 2px solid Highlight;
  outline-offset: 2px` in addition to the double ring; icons
  `currentColor`, platform-mapped.
- **Reduced motion**: almost nothing to reduce, by design. Day
  switching is instant in all modes (panel swap, no slide — sliding
  panels under a focused tab moves the target); rail scroll-into-view
  uses instant scroll under reduce and smooth scroll otherwise, with
  identical end position. Selection state changes are instant (the
  radio dot scale from `inputs.md` 5.5 is permitted at
  `--bz-motion-fast` and collapses to instant under reduce).
  Skeleton shimmer is static under reduce. No entrance animation, no
  card lift, no capacity count-up, no fee flip. `prefers-reduced-motion`
  and host `motion="reduce"` produce identical end states;
  patch-in-place node identity holds regardless.

## 17. Showcase fixtures

Fictional-data disclosure on the detail route; exact arithmetic and
real calendar dates in every fixture (weekdays correct for the stated
dates). Required presets:

1. S2 checkout metro known: seven days from Thu 8 Jan 2026, four
   windows per day, included fees on weekday mornings, extra +৳50
   evening slots, one free-with-reason slot, exact capacity on two
   slots (37 and 3), base fee exact ৳60 with resulting-charge
   summary.
2. S1 unselected with a fully booked slot, a cutoff-passed slot
   (host-disabled), and a `day-closed` Friday with host detail.
3. Passed derivation: `now` Wed 7 Jan 2026, 8:30pm Dhaka; a slot
   whose cutoff was 8:00pm the same evening renders disabled
   `cutoff-passed` despite host-enabled data; a started slot and a
   passed slot likewise; same fixture without `now` renders host
   states only with absolute book-by lines.
4. Capacity honesty: counts at 37, 3, and 0 (disabled), of-total
   form, stale count against `now` (16 minutes old) rendering the
   reconfirm line, count without `now` carrying its checked-at time,
   absent capacity rendering no line.
5. Fee states: included, extra, free with reason, pending per reason;
   resulting charge exact, delta-only when base pending, fee was/now
   increase and decrease.
6. S5 zone unknown (no rail, no figures); S8 pickup-only with
   disabled days; S14 monsoon disruption banner with absolute range
   and `disruption`-disabled slots.
7. Reschedule: current booking card, proposal with settlement due
   plus terms, settlement refund, settlement no-change, cheaper
   slot with no-refund settlement pending; requested state locked
   with dated banner; declined state with reason and unchanged
   current booking; confirmed state with updated current booking;
   deadline-passed lock.
8. S12 invalidated after catalogue refresh; S9 all disabled; S10 day
   with no slots; S7 empty window; S3 unavailable; S4 malformed
   (duplicate values, out-of-order days); S6 loading with and
   without skeleton counts; S16 required error; S17 readonly
   confirmation; S13 whole-picker disabled.
9. Midnight-crossing window; month- and year-crossing window;
   relative gloss with `now` (today/tomorrow/in-3-days) and
   dates-only without; year omission same-year only.
10. Long Bangla labels, parcel label, and zone label at 320px; RTL
    rendering with rail scroll; dark; forced-colors; 200 percent
    text scaling.

Invalid fixtures (validator must show degradation, never a claim):
extra fee 0; free without reason; capacity without as-of; remaining
greater than total; offset-less slot times; slot filed under the
wrong day; ends-at before starts-at; cutoff without offset; duplicate
slot values; days out of order; disabled without reason; settlement
due without terms; selected value naming a disabled slot. Each
asserts its sections 3–8 degradation.

## 18. Acceptance checks (measurable)

- A1. Absent purpose/context/days and empty-array fixtures render
  S3/S7 boxes; rendered text contains no date, no window, no fee,
  and no capacity figure; source grep finds no generated calendar, no
  default day list, and no demo slot constants.
- A2. Every rendered day carries weekday, day, month, and year in the
  panel heading (year omissible only in the `now`-supplied same-year
  fixture); weekday correctness asserted against the calendar for
  all fixture dates; banned-copy grep finds no standalone "tomorrow",
  "in N days" without a date, "few slots", or "almost full" in
  defaults or fixtures.
- A3. Window fixtures render both ends with minutes and meridiem;
  midnight-crossing fixture renders both dates; offset-less times
  render a disabled `unavailable` card and no window claim.
- A4. Capacity fixtures: exact counts render at 37 and at 3 in the
  same muted style; zero renders disabled `capacity-full` and is not
  selectable; absent capacity renders no line and no bar element
  exists in any fixture; stale fixture (16 minutes) renders the
  reconfirm line and no count; count without as-of renders no count;
  remaining-greater-than-total renders no count.
- A5. Cutoff fixtures: absolute book-by date and time in Dhaka from
  an offset-bearing input; offset-less cutoff renders no cutoff line;
  passed-cutoff fixture with `now` renders disabled with the closed
  date and time despite host-enabled data; no countdown text or
  timer exists (source grep for interval/timer APIs returns zero).
- A6. Fee fixtures: included, extra, free-with-reason, and pending
  each render their section 7.1 form; extra 0 and free-without-reason
  degrade to pending words with zero figures; the word "Free"
  appears only with its reason in the same card; resulting-charge
  summary equals base plus extra to the poisha when both are exact
  and shows delta-only when either is pending.
- A7. Disabled fixtures: every disabled day tab and slot card is
  focusable with `aria-disabled="true"`, reason text present and in
  the accessible name; Space/Enter/click on a disabled slot emits
  exactly one `bz-delivery-slot-disabled-attempt` with the enum
  reason, emits no change event, and leaves selection unchanged;
  announcement fires once.
- A8. Keyboard: one tab stop for the rail, arrows move and activate
  days including disabled days, Home/End reach first/last day; one
  tab stop for the slot panel, arrows move focus across all cards
  including disabled without selecting or emitting, grid arrows at
  560-plus move by visual position, Space and Enter each commit once
  with one `bz-delivery-slot-change` carrying integer poisha or null
  money, never float, never 0-for-pending; re-committing the selected
  card emits nothing; day browsing emits only
  `bz-delivery-slot-day-change`; RTL fixture reverses horizontal
  arrow meaning.
- A9. Zone fixtures: zone-unknown render contains no rail, no slot,
  no date, and no figure; pickup-only and unserviceable renders show
  disabled days with reasons and the no-service box; zone-flip
  fixture shows the zone-changed line and invalidates a selection
  the new catalogue does not contain.
- A10. Reschedule fixtures: current booking and proposal render with
  their distinct catalog words in every state; requested state locks
  the picker, shows the requested absolute timestamp, and nowhere
  renders the proposed date as booked; declined state shows reason
  and unchanged current booking; settlement due without terms
  degrades to pending; cheaper-slot fixture does not render a refund
  the host did not supply; no event emitted by the component claims
  a booking or confirmation.
- A11. Geometry at 320/390/768/1440 container widths: day tab
  72x76px (68px inline below 360), slot card min-height 64px, radio
  22px, gap 8px, fee column end-aligned across the visible day,
  column-decimals applied when any fee carries poisha, two-column
  slot grid at 560-plus and one column below, no truncated window,
  amount, date, count, or reason, no page horizontal scroll, Bangla
  fixture included; touch targets measured at least 44px (tabs
  72x76, cards 64px, links 44px).
- A12. Contrast: all text pairs at least 4.5:1, control borders and
  focus at least 3:1, disabled reason text full pair, muted-on-muted
  fee at least 3:1, light and dark from canonical token tables;
  forced-colors screenshot keeps viewed, selected, disabled, and
  free states distinguishable by border/dot/words without tint.
- A13. States S3–S20 each render per section 9; loading without
  skeleton counts shows no skeleton; readonly fixture shows recorded
  date, window, and fee with zero interactive elements; locked
  picker leaves tab order and does not submit a form value;
  required-error wording identical in group row and host summary
  fixture.
- A14. Money grammar fixtures: lakh grouping at ৳1,00,000 scale,
  poisha decimals column rule, extra-fee plus sign in text and
  accessible name; no compact form, no `en-BD` grouping, symbol span
  present and `aria-hidden`, accessible name spells "taka".
- A15. Zero emoji codepoints in component and fixtures; icon keys all
  resolve in the manifest or fall back to generic; host label
  containing markup renders as text (escaping asserted); no host
  icon override attribute exists.
- A16. Reduced-motion rendering pixel-identical end state to default
  except rail scroll behaviour; dark standalone (no host tokens)
  renders canonical dark values; numerals toggle changes glyphs
  only, geometry unchanged.
- A17. Gzip size within the large-component budget tier (4.5KB)
  excluding shared replicated money/icon pattern already counted
  library-wide; if exceeded, strings catalog defaults are the first
  trim candidate, never the honesty lines, reason lines, capacity
  lines, or lifecycle banners.

## 19. Conflicts and the side taken

- C1. **Day rail as tabs vs a second radiogroup.** Two radiogroups
  (day, then slot) is the symmetric design and matches
  delivery-options' nested pickup group. Side taken: APG tabs for
  days, radiogroup for slots. Browsing a day commits nothing and
  changes no money, so arrows-activate-on-focus is correct for days
  and wrong for slots; making the day a radio would imply the day
  itself is booked before a slot is chosen, and would need a second
  form value with its own required error. The tab pattern also
  gives the panel its labelled-by relationship for free.
- C2. **Month calendar grid vs supplied-day rail.** A calendar month
  view is the familiar date-picker shape. Side taken: rail of
  host-supplied days only. A month grid must render days the host
  never offered, which forces the component to invent availability
  semantics for them (closed? unopened? out of window?) and to hold
  a holiday calendar it must not hold. The rail renders exactly the
  substantiated window, nothing more.
- C3. **Capacity shown only when low vs always when supplied.**
  Showing the count only under a threshold (say 5) reduces noise and
  matches common commerce practice. Side taken: exact count at every
  value when the host supplies capacity (section 5). A threshold
  turns the count's appearance into the urgency signal itself, and
  the buyer cannot distinguish "plenty left" from "host not saying".
  Hosts that find 37 noisy omit capacity entirely and make no claim.
- C4. **Structured slot times vs host slot label strings.**
  Order-timeline 5.2 renders a booked slot as a host string ("2–5 PM
  slot") because a recorded fact needs no derivation. Side taken
  here: structured offset datetimes are primary and the host label
  is a supplementary gloss (3.2). A picker must compare, disable,
  and detect passed slots, which free-text labels cannot support;
  the timeline keeps host strings for the recorded fact, and the two
  must agree on the rendered window in fixtures.
- C5. **Component-derived passed states vs host-declared only.**
  Delivery-options derives only a warning from a passed cutoff and
  expects the host to disable. Side taken: with `now` supplied, this
  component renders cutoff-passed, started, and passed slots
  disabled outright (6.2). A slot is a specific instant, not a
  method with a reconfirmable ETA; there is no honest render of a
  started window as bookable, and host data lag must not reopen it.
- C6. **Zone-unknown preview vs no slot list.** Delivery-options
  shows methods with range/pending fees before an address exists.
  Side taken: no days or slots render while the zone is unknown
  (section 2). Methods exist independent of zone; capacity does
  not, and a preview rail of another zone's availability is a false
  claim even with pending fees.
- C7. **Included vs free.** Collapsing both to "Free" is simpler and
  matches how buyers talk. Side taken: distinct states (7.1).
  Included is the ordinary absence of a surcharge; free is a waived
  fee with a reason and an expiry the buyer should understand.
  Labelling every included slot "Free" manufactures a promotion
  that does not exist and devalues the real waiver beside it.
- C8. **Two-column slot grid vs delivery-options single column.**
  Consistency argues for one column everywhere. Side taken: two
  columns at container 560 and above (section 14). Method cards are
  compared on fee and COD across a column; slot cards are scanned
  by time within a day, carry one fee each, and a long single column
  buries the summary. DOM and reading order are preserved row-wise;
  the audit seat may revisit if grid arrow behaviour proves costly
  in implementation.
- C9. **Settlement derived from fee difference vs host-supplied.**
  Arithmetic could compute due/refund from current and proposed
  fees. Side taken: host-supplied settlement record only (8.3).
  Refundability is policy (non-refundable surcharges, courier
  charges, wallet routing), and a derived refund the host will not
  honour is a false money claim. The component adds base plus extra
  only where both are exact charges for the same unplaced order
  (7.2), never across a booking boundary.
- C10. **Confirm button inside the component vs host action slot.**
  A self-contained reschedule flow would ship its own request
  button and pending state. Side taken: host `action` slot and
  host-driven `request-state` (8.4). Submission, courier
  acknowledgement, payment for a due settlement, and failure
  handling are host systems; a button inside the picker would imply
  the picker can book, which is the exact confusion the lifecycle
  honesty rules exist to prevent.
- C11. **Token and geometry names.** `inputs.md` uses interface names
  (`--bz-danger-soft`, `--bz-focus-ring-outer`, `--bz-radius` 10px)
  that the canonical colour/radius specs supersede (`-tint` family,
  `--bz-focus-inner`/`--bz-focus-ring`, radius md 12px). Side taken:
  canonical names only, per the design-integration canonical-source
  ruling, matching delivery-options C7; seat 85 reconciliation owns
  residual drift.
