# BazaarUI redesign — component spec: `bz-checkout-section`, `bz-sticky-buy-bar`, `bz-sticky-place-order-bar`

Designer seat 60 of 100, Phase 2. Design specification only; no product
code is authorised by this file. Phase 3 appliers implement three new
single files — `components/checkout-section.js`,
`components/sticky-buy-bar.js`, `components/sticky-place-order-bar.js` —
zero dependencies, no build step, custom inline SVG only where an icon
key is named, zero emoji. These are the Phase 1 checkout gaps named
"checkout-section shell" and "sticky bar"; they join the library as new
components, they do not replace any of the existing 32.

Binding inputs, in precedence order:

1. `docs/redesign/design-integration.md` — coordinator rulings
   (canonical colour tokens win; token-name drift reconciled by seat 85
   and audit seat 97 inside the semantic cap of 52; checkout two columns
   at container 900 with a sticky summary; bottom nav 64px portrait).
2. `docs/redesign/research-integration.md` — Phase 1 law, in particular:
   checkout (one page, progressive sections, guest phone-first, OTP
   risk-based only, sticky place-order bar with amount in label,
   per-seller parcels and fees explicit); COD trust (split amounts lead,
   risk-tiered advance, refund terms attached to any advance); mobile
   banking (PIN never on the merchant page, fee before handoff,
   pending-unknown primary action is check status); touch (44 floor, 48
   default, 52 nav, 56 primary sticky; one sticky bar at a time replaces
   bottom nav; one-hand checkout test); sticky claim protocol
   (place-order over buy over compare tray over bottom nav, shared
   geometry tokens, focus to equivalent control or heading, toast
   offset clears the bar); error levels (field, section, summary, page,
   network/payment; toast never carries an actionable error); form
   validation (punish late, reward early, BD phone normalisation,
   serviceability separate from address validity); OTP journeys (never
   for browse/cart, not for normal guest COD checkout); taka (integer
   poisha, lakh grouping, symbol prefix no space); price presentation
   (amount rows only in summary, tax-state declared, increase blocks
   until acknowledged); API grammar (no data defaults, controlled,
   integer poisha); honesty rules.
3. Foundation and sibling specs: `component-price-summary.md` (the money
   ledger this slice composes with: completeness derivation, COD split
   hero, pending never Free, was/now acknowledgement, sticky summary
   column, actions slot); `component-mobile-bottom-nav.md` section 9
   (one-sticky-bar claim protocol, published clearance tokens, keyboard
   hide, instant swap); `buttons.md` sections 6.3, 6.4, 8.2, 8.4, 9, 10
   (disabled-with-reason, pending preserves label/width/amount,
   buy/add hierarchy, place-order amount-in-label, one-hand test,
   Bangla minima); `inputs.md` section 8 (error summary: GOV.UK pattern,
   identical wording, live repair, title prefix) and section 9
   (validation timing, error codes, phone rules); `spacing-layout.md`
   sections 5.5, 6.3, 6.4, 7, 11.4 (checkout columns 380px/400px,
   72px bars, clearance tokens, safe-area, section shell geometry);
   `colour-light.md` + `colour-dark-cvd.md` (canonical token names and
   values; COD calm primary-soft; price always text colour);
   `typography.md` (tabular numerals, Bangla line-heights, price roles,
   taka span); `focus-forced-colors.md`; `motion.md`;
   `radius-shadow-elevation.md` (sticky chrome elevation 2, solid
   surface, no backdrop-filter); icon specs (keys only here).

Where this spec names a colour it names a token only. No hex value in
this file is normative; appliers take values from the canonical colour
tables through the per-component alias block.

---

## 1. Purpose and the honesty law

Checkout is where every earlier honesty rule is cashed or broken. A
buyer who was shown exact prices, exact stock, and a pending delivery
charge must arrive at a page where (a) no account wall appears between
them and the order, (b) each section says truthfully whether it is
done, (c) the sticky commit button states the exact amount it commits
and the basis of that amount, and (d) a failed attempt explains itself
in one place and puts focus there. This slice designs the three pieces
that carry those promises: the section shell that structures the page,
the buy bar that carries the product-page commit, and the place-order
bar that carries the checkout commit.

The honesty law is structural. A state renders only when the structured
host data that substantiates it is present and valid. Absent, invalid,
or unlabelled data degrades toward saying less, never toward a smaller
figure, a greener check, or a more complete-looking page:

- **Complete means substantiated.** A section shows its check and the
  word "Complete" only when the host asserts completion *and* supplies
  the one-line summary of what was decided (section 4.3). A check over
  an empty summary is unrepresentable: it degrades to needs-attention.
  There is no percent-complete figure anywhere in checkout; sections
  are not equal units and a percentage would invent precision.
- **No silent defaults.** No payment method, delivery method, address,
  or advance is pre-chosen by any component in this slice. A host
  pre-selection is host data and renders as a visible choice the buyer
  can change; an absent selection renders as "choose", never as the
  cheapest, fastest, or cash-on-delivery option wearing a selected
  ring it did not earn.
- **Guest is a first-class path, not a degraded one.** Phone first, no
  password, no email, no account creation, no OTP for normal guest COD
  checkout (section 3.2). Sign-in, where offered, is a demoted escape
  hatch that preserves everything already typed.
- **The commit amount states its basis.** The place-order label always
  carries an amount *and* what that amount is: total including
  delivery, amount due on delivery, amount payable now, or known
  amount plus the named pending kinds (section 7). A bare figure over
  pending rows, a pending fee rendered as free or zero or omitted, and
  a due-on-delivery figure that hides a pay-now advance are all
  unrepresentable through the API.
- **Blocked is discoverable, never a dead button.** A place-order or
  buy action that cannot proceed stays focusable and activatable; the
  attempt surfaces the reason (error summary, section alert, or
  variant picker) instead of swallowing the tap (sections 7.4, 10).
  Native `disabled` on the commit button is banned in this slice.
- **Stale is a state, not a surprise.** Editing an upstream section
  marks dependent sections stale with the reason named, and the total
  change arrives through the price-summary was/now block. A fee that
  appears, a method that becomes ineligible, or a split that moves
  without a visible stale or changed state is a contract violation.
- **One sticky bar, one primary commit.** Exactly one claimant owns
  the bottom edge (section 8); the in-flow primary and the sticky
  primary never render simultaneously for the same decision.
- **No invented anything:** no default delivery fee, no estimated
  total dressed as exact, no countdown or stock pressure in the bar,
  no pre-checked add-on or consent, no trust shield without its claim
  text, no success echo for an order the host has not confirmed, and
  no blind retry after a payment timeout — unknown outcome routes to
  check status (section 7.6).

All three components are presentational and controlled. They hold no
order state, fetch nothing, read no clock, persist nothing, and never
advance, complete, or dismiss anything by themselves. The host owns
every figure, every validity decision, and every gate; the components
own geometry, degradation, and the refusal to render unsubstantiated
states.

## 2. Money model: integer poisha

Identical to `component-price-tag.md` section 2 and
`component-price-summary.md` section 2; replicated, not re-decided:

- Every money value is an **integer count of poisha** (100 poisha =
  1 taka), named with the `-poisha` suffix in attributes and `Poisha`
  suffix in structured-data fields and event payloads. Valid attribute
  syntax `^(0|[1-9][0-9]*)$`, safe integer; structured fields must be
  integer numbers. Floats, negatives, separators, Bengali digits in
  machine data: invalid, treated as absent for that field.
- Formatting: lakh grouping always (last three digits, then groups of
  two; `12,34,567`), fixed algorithm independent of page locale;
  `en-BD` grouping banned. Symbol prefix, no literal space, taka glyph
  in its own `aria-hidden` span at `0.82em` (floor `0.6875rem`),
  `margin-inline-end: 0.06em`, baseline-aligned.
- Decimals: whole taka no decimals; non-zero poisha exactly two. The
  bar shows one figure, so no column rule applies inside the bar; when
  the same figure also appears in the price summary, the host passes
  the same poisha value to both and the summary column rule governs
  there. A bar figure and a summary figure for the same amount must
  never disagree in value; decimal presentation may differ only by the
  summary column rule.
- No compact money at any magnitude. Amounts never wrap away from
  their verb, truncate, shrink, or ellipsise; the bar grows or the
  layout stacks instead (sections 6.4, 13).
- Currency is taka only in v1. There is no `currency` attribute.

## 3. One-page progressive checkout composition (host recipe)

This section is normative for host composition (the Patterns recipe),
because the section shell is only honest inside the page structure it
was designed for. The components enforce their own contracts; the host
enforces this one, and the showcase fixtures model it.

### 3.1 Page structure

```text
checkout header variant (logo, help, step slot)        65px, sticky
h1 "Checkout"
error summary slot (section 10; absent until first failed attempt)
progress strip: "Step {k} of 4 · {section name}" + 4 segments
form column                    | summary column (container 900+)
  1 Contact and address        |   bz-price-summary (sticky)
  2 Delivery                   |   place-order action (contained bar)
  3 Payment                    |   terms lines (host copy)
  4 Review items               |
  bz-price-summary (in flow, container below 900)
  terms lines (host copy)
sticky place-order bar (fixed, container below 900; section 7)
```

- Columns per `spacing-layout.md` 5.5: below container 900 one column,
  max-inline-size 640px centred, section gap `--bz-space-6` (16px);
  900–1199 `minmax(0, 1fr) 380px` gap `--bz-space-9` (32px); 1200 and
  up `minmax(0, 1fr) 400px` gap `--bz-space-10` (40px). Summary column
  sticky at `calc(var(--bz-header-h-compact) + 16px)`.
- Checkout chrome is stripped: checkout header variant only, no bottom
  nav, no promo banner, no campaign slot, no marketplace or sponsored
  tier (Phase 1). The place-order bar claims the bottom edge below
  container 900; at 900 and up the bar is absent and the same component
  renders contained in the summary column (section 7.1). One primary
  commit exists at every width.
- All four sections are in the DOM, in order, from first paint. This
  is progressive disclosure, not a wizard: there are no hidden steps,
  no per-step routes, and no section the buyer cannot scroll to and
  read. A section the buyer has not reached shows its heading, its
  status word, and — when opened — its real controls with real pending
  states, not a locked grey teaser.
- The progress strip is text first: "Step 2 of 4 · Delivery" at
  `small` size, `--bz-text-muted`, block size 44px including padding,
  followed by four segments each `flex: 1`, block size 4px, gap
  `--bz-space-2` (4px), radius `--bz-radius-pill`. Segment fill:
  complete `--bz-primary`, current `--bz-primary` at the segment's
  inline-start half over `--bz-surface-muted` (a half-filled segment
  is a position cue, not a percentage claim), needs-attention or stale
  `--bz-warning`, upcoming `--bz-surface-muted`. Segments are
  `aria-hidden`; the text carries the information. No percent figure,
  no "almost done" copy, no animated fill.
- Section order is fixed by dependency, not by host preference:
  contact/address determines zone, zone determines delivery options
  and fees, delivery and payment together determine the split, review
  confirms items against all of it. A host that reorders sections
  breaks the stale-propagation contract of section 3.4 and is
  non-conformant.

### 3.2 Guest phone-first: section 1

Section 1 is "Contact and address" and its first field is the mobile
number. This is the guest path; there is no earlier sign-in step.

- Field order inside section 1: mobile number, full name, saved-address
  picker (when host data exists), division, district, upazila/area,
  house/road/landmark, address-type chips, alternate number
  (progressive disclosure, collapsed by default), save-address choice
  (explicit, unchecked by default, separate from placing the order).
  Paired fields follow the 480px container rule of `spacing-layout.md`
  5.5; the phone field is always full width and always first in DOM,
  tab order, and visual order.
- Phone field per `inputs.md` 9.5 and 10: `type="tel"`,
  `inputmode="tel"`, `autocomplete="tel-national"`, `+880` adornment,
  Bengali digit folding, canonical emitted value `+8801[3-9]XXXXXXXX`,
  distinct per-rule messages, operator never inferred from prefix.
  The hint states the purpose in one sentence ("The rider will call
  this number.") — purpose copy is host catalog copy, and a phone
  field without a stated purpose is a fixture defect.
- No password field, no email field, no date of birth, gender, NID, or
  survey field exists in checkout (Phase 1 privacy ruling). Account
  creation, if the host offers it at all, is a post-order offer on the
  confirmation surface, never a checkout section.
- Sign-in escape hatch: one ghost link-button under section 1's fields,
  "Have an account? Sign in", minimum block size 44px, never a primary,
  never above the phone field. Activating it is a host flow that must
  preserve every typed value and every section state on return;
  returning signed-in with emptied fields is a host contract violation
  the showcase must not model.
- OTP is risk-based only. Normal guest COD checkout never shows an OTP
  step. When the host's risk signals require step-up (high value,
  velocity, sensitive change), the verification panel appears *inside*
  section 1, below the phone field, with the reason stated before the
  code is sent ("For orders over ৳{threshold} we confirm the number
  with a code." — threshold is host data, stated exactly or the panel
  does not render), a number-confirmation beat before first send, and
  server-timestamp resend per Phase 1. Section 1 cannot complete
  while a required verification is outstanding, and its status says
  so ("Needs attention — confirm your number"), never a generic
  incomplete. OTP failure states follow the verification spec; this
  slice owns only placement, gating, and the reason-before-send rule.
- Saved addresses: signed-in hosts slot the saved-address picker at
  the top of section 1; guest device-saved addresses render with the
  shared-device honesty sentence ("Saved on this phone. Anyone using
  this phone can see it.") and a clear-all affordance. A saved address
  is never silently applied: the picker shows the choice, the chosen
  address fills the fields visibly, and zone/fee consequences flow
  through sections 2–3 and the summary like any address change.
- Address validity and delivery serviceability are separate states
  (`inputs.md` 9.7). A well-formed address in an unserviceable area
  completes section 1's fields but blocks at section level with the
  serviceability alert and its recovery (pickup point, different
  address, notify), never a field error painted on a correct address.

### 3.3 Sections 2–4 content contract

- **2 Delivery.** Per-parcel delivery options (method, zone label,
  absolute ETA dates, fee state, COD availability per method, pickup
  distance/hours where offered), disabled options visible with reasons.
  Multi-parcel orders show one option group per parcel with the parcel
  heading grammar of the price summary ("Parcel 1 of 2 · {seller} ·
  {count} items"); there is no single aggregated delivery choice over
  parcels that ship separately. A missing fee renders pending, never
  Free (`component-price-summary.md` 4.2 degradation applies to the
  option card exactly as to the ledger row).
- **3 Payment.** Payment picker with fee and split consequence on each
  card: COD (due amount, advance if any with refund terms), mobile
  banking (fee before handoff, trust-boundary copy "You will enter
  your PIN in the {provider} app, never on this page."), card, wallet,
  bank transfer. Ineligible methods stay visible with the reason
  (amount limit, zone, advance required). Selecting a method updates
  the summary split and the place-order basis in the same patch.
- **4 Review items.** Line items per parcel with quantity steppers,
  stock/price-change states, coupon box (the checkout composition
  point: applied vouchers, picker slot, code entry last), optional
  order note (labelled optional, never blocking), and the assurance
  lines (claim = guarantor + scope + limit + remedy, or the line does
  not render). Review is a real section with a status, not a dumping
  ground: stock change, price change, or an invalidated coupon puts
  section 4 into needs-attention until acknowledged.
- Terms lines (host copy: order terms, return/inspection terms as
  stated exactly) sit directly above the place-order action at every
  width — inside the summary column at 900 and up, in flow above the
  summary below 900 — at `small` size, `--bz-text`, never muted below
  the disclosure floor (12px Latin / 13px Bangla). Consent is never a
  pre-checked checkbox; where explicit consent is legally required it
  is an unchecked checkbox in section 4 whose unchecked state is a
  named blocked reason, not a silent disabled button.

### 3.4 Progression, editing, and stale propagation

- Exactly one section is `current` in the canonical flow (the host may
  open more; section 4.2). Continue (section 4.5) validates the current
  section: on success the host marks it complete, collapses it to its
  summary, expands the next incomplete section, and moves focus to
  that section's heading; on failure the error behaviour of section 10
  applies and nothing collapses.
- Editing a complete section reopens it (`current`, summary replaced by
  its controls with values intact) without discarding downstream data.
  Dependent sections keep their data but are marked `stale` with the
  reason named until the buyer re-confirms or the host revalidates:
  address edit stales delivery and payment; delivery edit stales
  payment when fees or COD eligibility move; payment edit stales
  nothing upstream; item/coupon change stales review totals only via
  the summary was/now block. A stale section blocks place-order with
  its reason; it never silently re-completes because the new values
  happen to price the same.
- The buyer may open any section at any time, including payment before
  address. Out-of-order completion is allowed; the summary simply
  stays incomplete with pending rows named, and the place-order basis
  says so. Artificial gating ("finish address to see payment") is
  banned: it hides fees the buyer is entitled to see early.
- Back navigation, route return, and reload restore section states and
  typed values from host state; a checkout that resets to section 1
  with empty fields after a payment handoff return is a host defect.
  Payment handoff return lands on section 3 with its outcome state
  (section 7.6), focus on the section heading.

## 4. `bz-checkout-section`: anatomy and states

### 4.1 Anatomy and exact geometry

```text
bz-checkout-section
  section panel
    header row (min-block-size 48px)
      [step disc 28px: numeral | check icon | status icon]
      heading (h2 default) + status word line
      [error count chip]              (needs-attention with errors)
      [Edit button 44px]              (collapsed complete/stale only)
      [chevron toggle 44px]           (when collapsible)
    [summary line(s)]                 (collapsed states, section 4.3)
    [alert slot]                      (section-level error, section 10.3)
    [body slot: host controls]        (expanded states)
    [footer slot: Continue / host actions]  (expanded current only)
```

- Panel: `--bz-surface-raised` background, `1px solid --bz-border`,
  radius `--bz-radius-lg` (16px), shadow `--bz-shadow-1`, padding
  `--bz-space-6` (16px) below container 768, `--bz-space-8` (24px) at
  768 and up (`spacing-layout.md` 11.4). No tint on the panel itself;
  status is carried by disc, icon, and word, never by washing the
  whole section in a status colour.
- Header row: flex, align centre, column gap `--bz-space-5` (12px),
  min-block-size 48px. The heading block flexes (`min-inline-size: 0`);
  disc, chip, Edit, and chevron are `flex: none`.
- Step disc: 28×28px, radius `--bz-radius-round`, centred content.
  Numeral at `label` role (0.875rem, 600), tabular. Disc treatments by
  status are defined in section 4.2; the disc is `aria-hidden` in all
  states (the heading template carries step and status in words).
- Heading: `h3` type role (1.125rem, 600) on an `h2` element by
  default (`heading-level` 2–3, presentational), `--bz-text`,
  line-height 1.35 Latin / 1.50 Bangla. Status word line directly
  under the heading at `small` size (0.8125rem), margin-block-start
  `--bz-space-1` (2px): the status word is always rendered as text
  ("Complete", "Needs attention", "Review again", "Not started",
  "Skipped", "Unavailable"), never implied by colour or icon alone.
  The status line box is reserved in every state so status changes
  never shift the header row.
- Error count chip: pill, min-block-size 24px, padding-inline
  `--bz-space-4` (8px), `--bz-danger-soft` background,
  `--bz-danger-text` text at `small` size 600, text template
  "{count} to fix" (count exact, never capped, never compacted).
  Rendered only in needs-attention with `error-count` of 1 or more.
- Edit button: ghost variant, min-block-size 44px, min-inline-size
  64px, visible label "Edit", accessible name "Edit {heading}"
  (section 12). Rendered only when the section is collapsed and
  editable (complete, stale, skipped-optional). It is a sibling of the
  heading toggle, never nested inside it.
- Chevron toggle: the heading itself is the toggle button
  (`aria-expanded`, `aria-controls` the body region) when the section
  is collapsible; chevron icon key `chevron-down` expanded /
  `chevron-up` collapsed, 20px, `--bz-text-muted`, inside a 44×44px
  hit area at the header row inline-end. When Edit is present the
  chevron is omitted (Edit is the reopen affordance; two controls for
  one action is a defect). Current expanded sections have no chevron:
  collapsing the section you are filling in is not offered.
- Body slot: margin-block-start `--bz-space-6` (16px); host controls
  follow `inputs.md` field geometry (field stack gap `--bz-space-6`,
  paired fields at container 480 and up). The shell adds no field
  styling of its own.
- Footer slot: margin-block-start `--bz-space-8` (24px), separated by
  a hairline `--bz-border` with padding-block-start `--bz-space-6`.
  Continue geometry in section 4.5.
- Summary lines: margin-block-start `--bz-space-4` (8px), `body-sm`
  size, `--bz-text`, line-height 1.50 Latin / 1.65 Bangla, wrapping
  freely to three lines; beyond three lines the host summary is a copy
  defect, not a truncation case — the shell never ellipsises a summary
  (a truncated address or phone is a wrong address or phone).

### 4.2 Status model

`status` is a closed enum, host-controlled. The component derives
nothing about validity; it enforces only the substantiation rules of
section 4.3.

| Status | Disc | Status word | Body | Meaning |
|---|---|---|---|---|
| `upcoming` | `--bz-surface-muted` fill, `1px solid --bz-border-strong`, numeral `--bz-text-muted` | "Not started" `--bz-text-muted` | collapsed; opens on toggle | Not reached, no data claimed |
| `current` | `--bz-primary-soft` fill, `1.5px solid --bz-primary`, numeral `--bz-primary-text` | host current-line or "In progress" `--bz-primary-text` | expanded | Being filled in now |
| `complete` | `--bz-primary` fill, `check` icon 16px `--bz-on-primary` | "Complete" `--bz-primary-text` | collapsed to summary + Edit | Decided and substantiated |
| `needs-attention` | `--bz-warning-tint` fill, `warning-triangle` icon 16px `--bz-warning-text` | "Needs attention" `--bz-warning-text`, plus reason line | expanded if current, else collapsed with chip | Errors or an unacknowledged change |
| `stale` | `--bz-warning-tint` fill, `clock` icon 16px `--bz-warning-text` | "Review again" `--bz-warning-text`, plus stale reason | collapsed to summary + Edit | Upstream edit invalidated this decision |
| `skipped` | `--bz-surface-muted` fill, numeral `--bz-text-muted`, dashed `1px` border `--bz-border-strong` | "Skipped" `--bz-text-muted` | collapsed, summary states the skip, Edit reopens | Optional section deliberately left empty |
| `blocked` | `--bz-surface-muted` fill, `lock` icon 16px `--bz-text-muted` | "Unavailable" `--bz-text-muted`, plus blocked reason | collapsed; toggle focusable, attempt explains | Host cannot offer this section now |
| `loading` | skeleton disc `--bz-surface-muted` | status line skeleton | skeleton body (section 5) | Host data in flight |
| `error` | `--bz-danger-soft` fill, `error-cross` icon 16px `--bz-danger-text` | "Something went wrong" `--bz-danger-text` | alert slot content, retry is host composition | Section data failed to load |

Rules:

- `open` is a separate controlled boolean (expanded vs collapsed);
  status does not imply it, except: `current` forces expanded
  presentation (a current section rendered collapsed is a host bug the
  shell repairs by expanding, because a buyer cannot fill in a closed
  form), and `blocked`/`error` force collapsed body with the reason
  visible. All other combinations are host choice: a complete section
  may be reopened for review without losing its complete status until
  a value actually changes, at which point the host moves it to
  `current` and stales dependents.
- Multiple sections may be open; at most one is `current`. Two
  `current` sections is a host bug; the shell renders both as given
  (it does not arbitrate host state) and the validator fails the
  fixture.
- `skipped` exists only for `optional` sections. A required section
  asserted `skipped` degrades to `upcoming`. Skipped never shows a
  check: leaving the order note empty is not an accomplishment, and
  dressing it as complete inflates the progress strip.
- `blocked` requires `blocked-reason` (closed enum, section 11.2) and
  renders its reason line at `small` size `--bz-text` under the status
  word. The heading toggle remains focusable with
  `aria-disabled="true"`; activating it emits the toggle intent with
  the blocked reason so the host can announce or scroll to the
  recovery, per disabled-with-reason (`buttons.md` 6.3). A blocked
  section without a reason degrades to `upcoming` — an unexplained
  lock is worse than no lock.
- Status transitions are instant swaps. No disc morph, no check
  draw-on animation, no panel height animation in any motion mode
  (section 13.3): a section that animates through intermediate states
  momentarily claims a completeness it has not reached.

### 4.3 Completion substantiation and the summary line

- `complete` renders its check and word only when `summary` is a
  non-empty host string. `complete` with absent, empty, or
  whitespace-only summary degrades to `needs-attention` presentation
  (disc, word, chip suppressed) with reason line "Review this
  section." from the catalog. The host's asserted status is not
  reflected back; the degradation is presentational and the validator
  fails the fixture. This is the section-level form of the summary
  component's rule that an incomplete total is never called the total.
- The summary states the decision in buyer words, composed by the host
  from real data: "01712 345678 · Rahim Uddin · Mirpur, Dhaka" is
  banned as shown — the collapsed phone is masked to first five and
  last three digits ("01712 ··· 678") because collapsed summaries are
  screenshot and shared-device surface (Phase 1 masking table); the
  full number renders only in the expanded field. Address summary
  shows area and district, not the full house/road line. Payment
  summary states method and split basis ("Cash on delivery · Pay
  ৳1,250 to the rider"). Delivery summary states method, zone, ETA
  date, and fee or its pending words ("Home delivery · Mirpur ·
  Arrives Thu 8 Jan · ৳60"), per parcel when parcels differ. A summary
  that repeats the heading ("Delivery: delivery selected") is a copy
  defect.
- `stale` requires `stale-reason` (closed enum: `address-changed`,
  `delivery-changed`, `items-changed`, `payment-changed`,
  `price-changed`, `stock-changed`) and renders the catalog sentence
  ("Your address changed. Check the delivery options and charge.")
  under the status word, with the previous summary still visible below
  it, struck through in no state — the old decision is history the
  buyer may re-confirm, not an error to be shamed. `stale` without a
  reason degrades to `needs-attention` with the generic review line.
- `needs-attention` reason line comes from `attention-reason` host
  copy when present ("2 fields need fixing", "Total changed — review
  the new amount"); absent reason with `error-count` present composes
  the count line from the catalog; absent both renders the status word
  alone. The shell never invents a specific reason it was not given.

### 4.4 Optional sections

- `optional` boolean renders the word "Optional" after the heading at
  `small` size `--bz-text-muted`, inside the heading's accessible name
  template. Optional sections (order note, gift message) never block
  place-order, never appear in the error summary, and never stale
  another section.
- An optional section left empty on Continue or place-order becomes
  `skipped` with summary from the catalog ("No note added"). The buyer
  is never nagged back to it.

### 4.5 Continue action

- Continue is host composition in the footer slot, geometry fixed by
  this spec: secondary variant (border `--bz-border-strong`, surface
  fill), min-block-size 52px, full width below container 560, content
  width with min-inline-size 200px at 560 and up, label template
  "Continue to {next section}" — verb plus destination, never bare
  "Continue" where the destination is known, never "Next" alone.
- Secondary, not primary, by deliberate side-taking (conflict C7): the
  place-order bar or summary-column action is the page's one filled
  commit at every width; a filled Continue in the current section
  would put two filled primaries in one viewport with different
  consequences. Continue is still the largest control in its section.
- Continue is never natively disabled for incomplete fields: activating
  it validates and surfaces errors (section 10.2). It takes the pending
  pattern (`buttons.md` 6.4) only while an async check the host owns
  (serviceability, OTP send) is in flight, label and width preserved.
- The final section (review) has no Continue; its footer, when present,
  carries host secondary actions only (save for later, continue
  shopping as link-button). The commit lives in the bar or summary
  column, once.

## 5. Section states: loading, error, empty

- **Loading** (`status="loading"` or `loading` boolean): skeleton
  mirroring the panel geometry — disc circle, heading bar 40% inline
  size, status bar 24%, three body field bars (label bar + 48px control
  bar) — all `--bz-surface-muted`, radius `--bz-radius-sm`, `aria-hidden`,
  host container carries `aria-busy`, status text outside the busy
  region per the loading law. Skeleton only on first load; a refresh
  over shown content keeps the content visible with `aria-busy` on the
  panel and a `small` "Updating…" line, because blanking an address
  the buyer is reading is a dark pattern. Timeout-to-error is the
  host's duty; the shell never spins indefinitely on its own behalf.
- **Error** (`status="error"` with `error` code + `error-label` host
  copy): alert slot renders `error-cross` 18px `--bz-danger-text`,
  heading line at `body-strong` `--bz-danger-text`, cause sentence at
  `body-sm` `--bz-text` stating effect on the order ("Delivery options
  could not be loaded. Your address is saved."), and host retry
  composition. Typed input in other sections is untouched; the failed
  section's own typed input, where it exists, is preserved and
  re-rendered on recovery. Error without `error-label` renders the
  catalog generic ("This section could not be loaded.") — the shell
  supplies no invented specific cause.
- **Empty** is not a section state. A section with no host controls
  slotted renders heading, status, and summary only; absent summary
  and absent body in a non-loading state is a host fixture defect the
  validator catches. The shell renders no demo fields, no placeholder
  address, and no sample phone number in any state.

## 6. Sticky bars: shared geometry

Both bars share one geometry so claim swaps change content, not
clearance (`spacing-layout.md` 6.3). Where `buttons.md` 8.4 and
`spacing-layout.md` 6.3 disagree on padding, spacing-layout wins
(conflict C3): the 72px total is the published clearance contract.

- Block size: min-block-size 72px plus safe-area. Internal layout:
  padding-block `--bz-space-4` (8px), padding-block-end
  `max(var(--bz-space-4), env(safe-area-inset-bottom, 0px))`,
  padding-inline `max(var(--bz-gutter), env(safe-area-inset-left, 0px),
  env(safe-area-inset-right, 0px))` (symmetric notch rule,
  `spacing-layout.md` section 7), column gap `--bz-space-5` (12px),
  align centre. The 56px primary action plus 8px plus 8px is exactly
  72px; `viewport-fit=cover` is required host meta for fixed mode.
- Surface: solid `--bz-surface-raised`, top hairline `1px solid
  --bz-border`, shadow `--bz-shadow-sticky-top`. No translucency, no
  `backdrop-filter` ever (Phase 1 low-end rule), no shadow animation.
  Dark mode keeps the hairline and the dark sticky shadow value;
  elevation reads by lightness first.
- Primary action: `sticky-primary` geometry — min-block-size
  `var(--bz-control-h-primary)` (56px floor-clamped), radius
  `--bz-radius-md` (12px), label 1rem/700, primary variant always
  (river teal), including during sales: the amount, not colour, is the
  emphasis, and sale fill never appears on a commit bar.
- Stack (inline-start): min-inline-size 96px, max-inline-size 45% of
  the bar content box, two text lines maximum at rest (basis line
  `body-strong` 0.9375rem/600 `--bz-text`, qualifier line `small`
  0.8125rem `--bz-text`; disclosure lines never `--bz-text-muted` below
  the floor). The stack is non-focusable, non-interactive text; making
  the total a button that opens the summary is banned in the bar (the
  summary is one scroll away and a second target beside the commit
  invites mis-taps). Hosts that need a summary shortcut put it in the
  progress strip, not the bar.
- Modes: `mode="fixed"` (production chrome, claims the bottom edge,
  section 8) and `mode="contained"` (in-flow: summary column at
  container 900 and up, showcase specimens, drawer footers). Contained
  mode drops the top hairline and sticky shadow, keeps internal
  geometry identical, and never claims. Invalid mode renders
  contained. The same component instance is never both; the host
  renders fixed below 900 and contained at 900 and up, and the
  one-primary rule is a host composition obligation the validator
  checks in fixtures.
- Growth: at large text scale or with a two-line Bangla label the bar
  grows beyond 72px (min-block-size, never fixed height); the shell
  publishes the grown measured height in `--bz-sticky-bar-h` in the
  same frame (bottom-nav precedent). Labels wrap to two lines maximum
  (`buttons.md` section 10); a label needing three lines is a copy
  defect. At 200% text scale or container below 360 with stack plus
  action unable to fit, the bar stacks: stack full width above a
  full-width action, block size grows, clearance follows. The action
  never shrinks below 56px block size or 44px in any dimension, and
  the amount never truncates.
- Landscape: bars keep 72px geometry in both orientations (the bottom
  nav's 52px landscape compaction does not apply to commit bars; the
  thumb target is the point). Safe-area inline insets follow the
  symmetric gutter rule.

## 7. `bz-sticky-place-order-bar`: amount in label, with basis

### 7.1 Anatomy

```text
bz-sticky-place-order-bar (fixed below container 900; contained in summary column at 900+)
  [stack: basis line / qualifier-or-reason line]   (non-focusable)
  [primary action 56px, flex: 1: "Place order · {amount with basis}"]
```

- The action flexes; the stack sizes to content within its 96px–45%
  bounds. Below container 400 with a long basis label the stack may be
  omitted by the host (`stack="none"`, presentational) only when the
  label alone carries the full basis and no blocked reason needs the
  qualifier line; a blocked bar always shows its reason line, stack
  omission is then refused presentationally (the reason renders).
- No second button in the bar, ever: no cancel, no back, no
  save-for-later, no coupon shortcut. Destructive and secondary
  actions never share the thumb arc with the commit (`buttons.md`
  section 9 one-hand test).

### 7.2 The basis taxonomy (normative label templates)

The host supplies structured money and completeness; the component
composes the label from catalog templates. The host cannot free-text
the amount label, cannot supply a pre-formatted amount string, and
cannot assert completeness the rows do not substantiate. Completeness
and pending kinds use the price-summary derivation
(`component-price-summary.md` 4.4): `pending-kinds` is a subset of
`delivery | fees | tax | discount-amount`, host-supplied from the same
data that feeds the summary, and the two surfaces must agree because
they read the same host values.

| Case | Action label | Stack basis line | Stack qualifier line |
|---|---|---|---|
| Complete, pay-now in full (`payment-kind="pay-now"`) | `Place order · ৳{total}` | `Total ৳{total}` | `Including delivery` (or `Free delivery · {reason}` when host states it) |
| Complete COD, nothing now (`cod`, pay-now 0) | `Place order · Pay ৳{due} on delivery` | `Pay on delivery ৳{due}` | `Pay now: nothing · Total ৳{total}` |
| Complete, advance due now (`partial-advance`, pay-now > 0) | `Place order · Pay ৳{now} now` | `Pay now ৳{now}` | `+ ৳{due} on delivery · Total ৳{total}` |
| Complete prepaid (already paid) | `Place order · Paid ৳{total}` | `Paid ৳{total}` | method label host copy |
| Incomplete, any payment kind | `Place order · ৳{known} + {pending kinds}` | `Known total ৳{known}` | `{Pending kinds} to be added` |
| Incomplete COD | `Place order · ৳{known} + {pending kinds} on delivery` | `Pay on delivery ৳{known} + {pending kinds}` | `Final amount after {first pending kind}` |
| Range delivery unselected | `Place order · ৳{known} + delivery ৳{low}–৳{high}` | `Known total ৳{known}` | `Delivery depends on method` |
| Totals unavailable or reconciliation error | `Place order · total unavailable` | `Total unavailable` | blocked reason line (section 7.4) |
| Changed, acknowledgement outstanding | label for the new amount by the rows above | basis line for the new amount | `Total changed — review before ordering` |

Rules:

- The advance case deliberately departs from
  `component-price-summary.md` 5.3, which puts the due figure in the
  label (conflict C2). Side taken here: the label carries the amount
  the tap itself commits — money leaving the buyer now — and the stack
  carries the due and total in the same viewport. A label that says
  "Pay ৳1,250 on delivery" while the tap charges ৳120 now understates
  the immediate commitment; the summary hero still leads with the due
  figure, and the accessible name of the action states all three
  figures in every split case (section 12).
- Pending kinds enumerate in the fixed priority delivery, fees, tax,
  discount amount, joined as words ("delivery and COD fee"), never as
  a count ("+ 2 charges"). Fee kinds name themselves from host fee
  labels where supplied ("COD fee"), else the catalog word "fees".
- A range is shown as its two exact ends. Midpoint, "about", and
  "from" over a range are banned in the bar.
- Free delivery appears in the qualifier only with its reason in the
  same line, mirroring the ledger rule. `৳0` never renders in the bar
  in any case, including pay-now-nothing, which is words.
- Arithmetic validation mirrors the summary: in complete split cases
  `pay-now-poisha + due-on-delivery-poisha` must equal `total-poisha`
  to the poisha; mismatch renders the totals-unavailable case with no
  figures anywhere in the bar. In incomplete cases `known-total-poisha`
  is the host sum of known rows and split figures, when supplied, take
  the same `+ {pending}` qualification. Tolerance is zero poisha.
- Amount changes while the bar is visible (coupon applied, zone flip,
  method change) patch in place: same bar box, no pulse, no resize
  beyond label wrap growth, announced once through the host polite
  region with the was/now template. The bar never counts up or down
  through intermediate figures.

### 7.3 Ready, pending, and success

- **Ready:** primary action enabled, label per section 7.2. Activation
  emits `bz-place-order` (section 11.4); the host validates, and
  either proceeds (pending), or refuses with errors (section 10) — the
  bar itself never decides the order is placeable.
- **Pending:** `buttons.md` 6.4 exactly. Label, amount, basis, and bar
  box preserved; spinner in the reserved icon slot (20px custom SVG
  arc, static arc plus still-working suffix only after 3s and only by
  widening); `aria-disabled="true"` and `aria-busy="true"`, never
  native `disabled` while focused; duplicate activation ignored;
  focus retained. The stack does not swap to a progress message; the
  amount the buyer committed to stays readable for the whole pending
  period. No cancel affordance appears in the bar during pending —
  cancelling an in-flight order is a host flow with money-state copy,
  not a thumb-arc button.
- **Success:** no echo in the bar. Place order navigates to
  confirmation; a check echo would delay or decorate a navigation the
  buyer is waiting for (`buttons.md` 6.5). The bar unclaims on route
  change (section 8).

### 7.4 Blocked: attemptable, reasoned, never native-disabled

The bar is blocked when the host supplies `blocked-reason` (closed
enum) — the host, not the bar, knows section validity. Blocked
presentation: action keeps primary geometry and label (amount and
basis still shown; hiding the amount because the order is not yet
placeable punishes price-checking), fill steps to
`--bz-disabled-fill` with label `--bz-disabled-text` *only* when the
block is not buyer-fixable in this page (totals unavailable, payment
unavailable, order-unknown); buyer-fixable blocks (incomplete section,
field errors, stale section, unacknowledged change, unchecked consent)
keep the primary fill, because the action is live — it performs the
attempt that surfaces the problem. Both forms carry
`aria-disabled="true"`, `aria-describedby` the reason line, and remain
focusable and activatable. This departs from `buttons.md` 8.4
("disabled-with-reason stated above the bar") and 6.3 native-disabled
for commit actions; conflict C1 records the side taken: a commit
button that cannot be attempted cannot trigger the error summary, and
the buyer at the bottom of a long page is exactly who needs it.

| `blocked-reason` | Reason line template | Attempt behaviour (host) |
|---|---|---|
| `section-incomplete` | `Add {section} to place your order` / `Choose {section} to place your order` | Error summary + focus (section 10); first incomplete section named |
| `field-errors` | `{count} to fix before ordering` | Error summary + focus |
| `section-stale` | `Review {section} — it changed` | Scroll + focus to the stale section heading; summary line links it |
| `total-pending` | `Total is final after {pending kind}` | Scroll + focus to the section that resolves it |
| `total-changed` | `Total changed — review the new amount` | Focus the summary change block heading |
| `stock-changed` | `An item changed — review your items` | Focus section 4 heading; alert in section |
| `address-unserviceable` | `We cannot deliver to this address yet` | Focus section 1 alert; recovery offered there |
| `payment-unavailable` | host `blocked-label` required | Section 3 alert; no summary entry |
| `consent-required` | `Accept the order terms to continue` | Focus the consent checkbox; summary entry |
| `offline` | `You are offline — your order is not placed` | Offline banner pattern; cart and sections preserved |
| `order-unknown` | `Do not pay again — check your order status` | Action relabels to check status (section 7.6) |

- Reason priority when several apply (host picks one, in this order):
  `order-unknown`, `offline`, `payment-unavailable`,
  `address-unserviceable`, `stock-changed`, `total-changed`,
  `section-stale`, `field-errors`, `section-incomplete`,
  `consent-required`, `total-pending`. The reason line names the
  first thing to fix; the error summary lists everything.
- `blocked-label` host copy may replace the reason line only for
  `payment-unavailable` and `offline` detail; all other reasons use
  catalog templates with host-supplied section names. Free-text
  blocked copy for buyer-fixable reasons is banned: it is where
  confirmshaming and fake urgency would live.
- Activation while blocked emits `bz-place-order-blocked` with
  `{ reason, sectionId }` and never `bz-place-order`. The host
  response (summary, scroll, focus) is section 10 behaviour; the bar
  does not scroll or focus anything itself.

### 7.5 Loading and unavailable

- **Loading** (totals in flight on first paint): bar reserves its 72px
  geometry, stack and action render as skeleton bars
  (`--bz-surface-muted`, action skeleton radius `--bz-radius-md`),
  `aria-hidden`, host `aria-busy` with status text outside. No amount,
  no verb, no tappable ghost of a button. A refresh over shown figures
  keeps the figures and the live action (host may set pending only on
  buyer activation, never on background repricing).
- **Unavailable** (no totals data, reconciliation error): the
  totals-unavailable label case of section 7.2, blocked reason
  required from the host (`payment-unavailable` with label, or
  `offline`); absent reason renders reason line "Totals unavailable
  right now." from the catalog. No partial figure survives.

### 7.6 Unknown outcome: check status replaces place order

After a submit timeout or payment handoff with unknown money state,
the bar enters `outcome="unknown"`: action label becomes
"Check order status" (no amount — an amount beside an unknown charge
invites a second payment), stack basis line "Order status unknown",
qualifier "Do not pay again until you check." in `--bz-text` at
`small` size, icon key `info-circle` 16px in the stack. Activation
emits `bz-place-order-check-status`. The place-order action does not
return until the host resolves the outcome to not-placed (bar returns
to ready/blocked with figures) or placed (route to confirmation).
Blind retry of the same commit is unrepresentable: there is no
attribute combination that shows "Place order" over an unknown
outcome. Money-state copy (not charged / charged with refund path /
unknown) lives in the section 3 alert and confirmation surface; the
bar states only the safe next action.

## 8. `bz-sticky-buy-bar`: price with basis, buy with hierarchy

### 8.1 Anatomy

```text
bz-sticky-buy-bar (fixed below container 768 on product detail; contained in showcase)
  [stack: price line / basis qualifier line]       (non-focusable)
  [add-to-cart icon action 56x56]                  (optional, host-set)
  [primary action 56px, flex: 1: "Buy now" | "Choose options" | "Notify me"]
```

- Product detail below container 768 moves buy actions into this bar;
  at 768 and up the buy-box column carries them in flow and the bar is
  absent (`spacing-layout.md` 5.6). The sticky primary and the in-flow
  primary never render simultaneously.
- Add-to-cart, when present, is the 56×56px secondary icon action
  (icon key `cart`, 24px) with accessible name "Add {product} to cart"
  — icon-only is allowlisted for cart (`buttons.md` section 7) and a
  labelled secondary plus price stack plus primary cannot fit 360px
  without truncating a Bangla label. When the host omits add-to-cart,
  the primary flexes across the space; the stack does not widen.
  Pending on either action locks both (`buttons.md` 8.2); success echo
  ("Added", `check` icon swap, 1600ms) applies to add-to-cart only,
  host-confirmed, focus unmoved.
- No wishlist, share, chat, or quantity stepper in the bar. Seller
  chat is first-class on the product page, not in the commit thumb
  arc.

### 8.2 Price basis honesty

The stack price is the product price, never a payable total, and says
so. `price-basis` closed enum, host-supplied:

| `price-basis` | Price line | Qualifier line |
|---|---|---|
| `exact` (variant selected or single-variant) | `৳{price}` at `price-subtotal` role (1.125rem/700) | `Delivery calculated at checkout` |
| `from` (variants differ, none selected) | `From ৳{min}` | `Choose {variant kind} to see the exact price` |
| `range` (variants differ, host shows span) | `৳{min}–৳{max}` | `Price depends on {variant kind}` |
| `unavailable` | `Price unavailable` (words, no figure) | blocked reason line |

- No reference price, percent-off, or savings claim renders in the
  bar: reference-kind gating belongs to the price tag on the page,
  and a struck figure beside the commit is pressure, not information.
- Delivery promise, stock count, and sold count never render in the
  bar stack. Exact stock and ETA live in the buy-box; the bar carries
  price, basis, and the action.
- `exact` with `price-poisha` absent or zero degrades to
  `unavailable`. `from`/`range` with `min` greater than `max`, or
  `min` equal to `max`, degrade to `exact` at that figure only when
  the host also asserts a selected variant; otherwise `unavailable`.
  A "From" price for a product with one price is a fake-anchor defect.

### 8.3 Buy states

- **Ready** (exact basis, in stock): primary "Buy now", activation
  emits `bz-buy-now` with product/variant identity and the exact
  poisha figure the buyer saw. With an allowlisted `href` the action
  is a real anchor and the event is cancelable for host routing;
  without, a real button and the host routes to checkout. The bar
  never fabricates a checkout URL.
- **Variant required** (`from`/`range` basis): primary relabels
  "Choose options" — the honest verb for what the tap does — and
  activation emits `bz-buy-blocked` with reason `variant-required`;
  the host scrolls to and focuses the variant picker or opens the
  variant sheet. A "Buy now" label over an unselected variant is
  banned: it commits to a product that does not exist yet.
- **Out of stock:** both buy and add actions are replaced, not
  disabled (`buttons.md` 8.2): single secondary action "Notify me"
  (icon key `bell`, 20px, beside the label), stack qualifier states
  the stock fact from host copy ("Out of stock" plus restock
  information only when the host substantiates it — no invented
  restock date). Not-made vs out-of-stock distinction follows the
  stock-status spec; the bar renders the host's words.
- **Price unavailable:** primary keeps "Buy now" geometry with
  `aria-disabled="true"`, reason line in the stack, activation emits
  `bz-buy-blocked` reason `price-unavailable`; host response is a
  section-level message on the page, never a toast-only error.
- **Pending:** as section 7.3, label and price preserved, pair locked.
  Buy-now pending never shows a success echo; it navigates or fails
  back to the exact pre-pending bar with the error stated on the page.
- **Loading:** skeleton geometry as section 7.5; no price, no verb.

## 9. One-sticky-bar claim protocol

The protocol is shell-owned composition (a shared registry on the
shell, per Phase 1 and `component-mobile-bottom-nav.md` 9.1), because
shadow DOM cannot publish geometry to the page. This section is the
bars' side of the contract plus the registry rules the shell recipe
must implement; the bottom nav's side is already specified there and
is not re-decided.

### 9.1 Priority and registration

- Priority, highest first: **place-order bar, buy bar, compare tray,
  bottom nav.** Exactly one claimant is visible at the bottom edge at
  any time. Checkout composition normally contains no bottom nav at
  all; the claim still applies so a host shell that mounts both can
  never stack them.
- A bar in `mode="fixed"` registers its claim on connect and releases
  it on disconnect or on switching to contained mode. Registration
  carries `{ kind, priority, element }`; the registry is reachable
  through the `Symbol.for` shell registry pattern of Phase 1 so
  independently bundled components agree on one instance.
- The highest-priority registered claim wins. Losers receive the
  `suppressed` boolean attribute from the shell, reflect
  `data-state="suppressed"`, and become `visibility: hidden`, inert,
  and removed from tab order and accessibility tree. A bar never
  decides on its own that another bar exists, and never suppresses
  itself for scroll position: **hide-on-scroll is banned for buy and
  place-order bars in all modes** (the bottom nav's opt-in does not
  extend to commit bars).
- Same-kind duplicates (two fixed place-order bars, e.g. a host
  rendering mobile and desktop variants and hiding one with CSS): the
  earliest registered claim wins, later duplicates are suppressed, and
  the validator fails the fixture. CSS-hidden duplicates that remain
  focusable are the classic two-commits bug; suppression is structural,
  not visual.
- Swap is an instant cut in both directions (`--bz-duration-0`), full
  and reduced motion alike. No slide-out/slide-in announcing new
  content (`motion.md` content-swap rule).

### 9.2 Clearance tokens

The shell owns these tokens; bars are built to match them and state
changes update them in the same frame (`spacing-layout.md` 6.4,
`component-mobile-bottom-nav.md` 9.2):

| Token | Value |
|---|---|
| `--bz-bottom-bar-h` | `calc(64px + env(safe-area-inset-bottom, 0px))` portrait fixed bottom nav; `calc(52px + env(safe-area-inset-bottom, 0px))` landscape; grown measured value at large text scale; `0` when absent, empty, or shell-hidden |
| `--bz-sticky-bar-h` | `calc(72px + env(safe-area-inset-bottom, 0px))` while a buy or place-order bar is claimed (grown measured value when the bar grows per section 6); otherwise `--bz-bottom-bar-h` |
| `--bz-scroll-pad-bottom` | `calc(var(--bz-sticky-bar-h) + 16px)` |
| `--bz-scroll-pad-top` | `calc(var(--bz-header-h-compact) + 16px)` |

Shell recipe obligations: `scroll-padding-block-end` on the root from
`--bz-scroll-pad-bottom`, main content block-end padding of
`calc(var(--bz-sticky-bar-h) + 32px)`, so the last section, the
summary, the terms lines, and any focused element can always scroll
clear of the bar. When a 72px bar replaces the 64px nav, clearance
grows by 8px instantly; content under the thumb does not drift through
an animated height. While a claim is suppressed or the keyboard is
open (section 9.4), clearance follows the claiming bar or stays
reserved respectively; it never collapses and re-expands under reading
content. Toast offset clears whichever bar is claimed:
`inset-block-end: calc(var(--bz-sticky-bar-h) + 16px)`; checkout
suppresses info/success toasts except undo and rollback (Phase 1), and
no toast ever covers the primary action.

### 9.3 Focus transfer on claim change

- If focus is inside a bar when a higher claim suppresses it, the
  shell moves focus to the equivalent control in the claiming bar
  where one exists (buy bar primary to place-order primary is the
  canonical mapping; add-to-cart has no equivalent and maps to the
  place-order primary), otherwise to the page heading
  (`tabindex="-1"`). Focus never falls to `body` by the library's
  doing.
- When the claim releases, focus returns to the previously focused
  control only if focus is still where the claim put it; if the buyer
  has moved on, nothing is yanked back.
- Route transitions (product to checkout) are not claim swaps: focus
  follows the route's own rule (checkout `h1` or first incomplete
  section heading), never the bar, because landing focus on
  "Place order" invites an accidental commit from a stray Enter.

### 9.4 Keyboard, overlays, and sheets

- While the virtual keyboard is open, fixed bars hide (instant,
  inert, out of tab order and accessibility tree) so they never float
  above the keyboard or cover the focused field. Detection is
  shell-owned via visualViewport; the shell sets `keyboard-open` on
  the bar. The bar does not sniff viewport height itself. Contained
  mode ignores `keyboard-open`.
- Hiding the place-order bar during typing is deliberate (conflict
  C10): the buyer mid-phone-number cannot place the order yet, the
  reserved clearance prevents content jump, and the bar returns the
  frame the keyboard closes. Focus moving to the error summary
  (section 10) is a non-input focus, so the keyboard dismisses and the
  bar returns beneath a summary that scroll-padding keeps visible.
- Overlays (address sheet, variant sheet, payment sheet, drawer,
  dialog) sit above the bar in stacking order and inert it through
  the overlay stack; the claim is retained underneath and clearance is
  unchanged. The bar is never above a scrim. A sheet that contains its
  own primary action (variant sheet "Buy now", address sheet "Save
  address") follows sheet footer geometry (padding `--bz-space-6` plus
  safe-area, primary 56px) and is the one primary while open.

## 10. Error summary and focus behaviour

The error summary component itself is specified in `inputs.md` 8.1
(`bz-error-summary`, GOV.UK pattern). This section is the checkout
composition contract: when it appears, what it lists, and where focus
goes, for the two attempt surfaces this slice owns — section Continue
and the place-order bar.

### 10.1 Placement and appearance

- The summary sits at the top of the form column, below the `h1` and
  progress strip, above section 1. It is absent from the DOM until the
  first failed attempt that qualifies; it never appears on page load
  over pre-filled invalid data (punish late), never for warnings
  alone, and is never a toast.
- Box per `inputs.md` 8.1: `--bz-danger-soft` fill, `1.5px solid
  --bz-danger` border, radius `--bz-radius-md`, padding
  `--bz-space-6` (16px). Heading 1rem/700 `--bz-danger-text`:
  "There is a problem", or "There are {count} problems" with exact
  count and plural rules. List links 0.875rem/500 `--bz-danger-text`,
  underlined, 44px row height on touch, wording identical to the
  field error text (same catalog resolution, same placeholders) —
  field messages are written to stand alone ("Mobile number must be
  11 digits starting with 01.").
- List order is page order: section order first, field order within
  the section second. One entry per field (highest-priority failed
  rule, `inputs.md` 9.3). Section-level errors (unserviceable address,
  payment declined, stock change, unacknowledged total change) are
  not field entries; when both kinds exist the summary carries one
  additional line per section error, worded as the section alert
  heading, linking to that section (section 10.3).

### 10.2 Which attempts summon it

- **Place-order attempt** (ready action activated and host validation
  fails, or blocked action activated with `field-errors`,
  `section-incomplete`, or `consent-required`): the summary appears
  whenever one or more field errors exist, *including a single error*.
  This deliberately overrides the `inputs.md` single-field exemption
  for checkout composition (conflict C5): the buyer tapped at the
  bottom of a long page, the failing field may be in a collapsed
  section two screens up, and focus retention on the bar would tell
  them nothing. Single-field forms elsewhere keep the exemption.
- **Continue attempt** inside a section: field errors render in place;
  the summary appears only when the section contains two or more
  failing fields (the `inputs.md` rule), because the buyer is already
  looking at the section. Focus moves to the first failing field when
  no summary appears, to the summary when it does.
- **Blocked attempts with non-field reasons** (`section-stale`,
  `total-changed`, `stock-changed`, `address-unserviceable`,
  `payment-unavailable`, `offline`, `order-unknown`) do not summon the
  field summary; focus goes to the named section heading, alert, or
  change block per the table in section 7.4. If field errors also
  exist, the summary appears and carries the section line as well —
  one focus destination per attempt, always the summary when it
  renders.
- A successful attempt never leaves a stale summary: on place-order
  pending, the summary is removed and the title prefix drops in the
  same patch.

### 10.3 Focus contract

- On appearance, focus moves to the summary container
  (`tabindex="-1"`), scrolled into view under
  `--bz-scroll-pad-top` so the checkout header never covers it. The
  programmatic-focus ring (double ring, `focus-forced-colors.md`)
  shows on the container for this landing; it is not a tab stop.
  Document title gains the prefix "Error: " until all errors clear.
  One announcement: focus landing plus heading is the announcement;
  field errors are describedby text, never per-field assertive alerts,
  and the bar's reason line does not also announce.
- Activating a summary link expands the owning section first (host
  sets `open`, status `current` where the section was collapsed),
  then moves focus to the field control across the shadow boundary
  via the field component's focus method; an href fragment alone
  cannot cross roots and is not relied on. The field scrolls clear of
  both sticky header and sticky bar via the published scroll padding.
  Focus lands in the field, caret behaviour follows `inputs.md`; the
  summary stays rendered above for the next entry.
- Section-error lines focus the section heading (`tabindex="-1"` on
  the heading element, exposed through the section shell's
  `focusHeading()` method, section 11.2) with the alert in reading
  order immediately after it.
- Live repair: as fields are fixed their entries leave the list
  immediately and the section error-count chip decrements in the same
  patch. When the last error clears, the summary removes itself, the
  title prefix drops, focus is not moved (the buyer is mid-form), and
  one polite announcement confirms: "All problems fixed. You can
  continue." The place-order reason line updates or clears in the
  same patch; the bar never announces separately.
- Re-attempt with the summary already present: focus moves to the
  summary again (the buyer asked again from the bottom of the page),
  list re-composes to current errors, no duplicate summary ever
  renders, and the heading count is exact at every patch.
- Typed input is preserved through every error state, section
  collapse, and summary interaction. Validation never clears,
  truncates, or reformats a value out from under the buyer
  (`inputs.md` 8.2).

## 11. API (Phase 1 grammar)

### 11.1 Grammar compliance

Closed attribute types only (string, boolean presence-only, enum, int,
count, money integer poisha, url allowlisted, json-with-schema).
Invalid renders unavailable/empty/degraded per the rules above, never
0, never a default choice. **No data defaults ever:** absent summary
degrades completion, absent selection renders "choose", absent amount
renders unavailable, absent reason renders the generic line or degrades
the state. Only presentational defaults exist (`mode="contained"`,
`heading-level=2`, `numerals="latn"`, `open` on the current section).
Every attribute has a camelCase property; pre-upgrade properties are
captured; components are controlled and reflect nothing back except
presentational `data-state`. Named slots only. Internals private;
hosts style via tokens only. Boolean attributes are presence-only:
`open="false"` is still open, and the validator flags the fixture.
None of the three components is form-associated: the section shell
contains form controls but is not one, and the bars emit intents the
host submits.

### 11.2 `bz-checkout-section` attributes, slots, methods

| Attribute | Type | Notes |
|---|---|---|
| `section-id` | string, required | Stable unlocalised identity, echoed first in every event |
| `kind` | enum `contact-address \| delivery \| payment \| review \| custom` | Catalog heading/status copy; `custom` requires `heading-label` |
| `step` | int 1–9 | Disc numeral and heading template; absent renders no disc numeral, status icon only |
| `total-steps` | int 1–9 | Heading template "Step {step} of {total}"; absent omits the step phrase |
| `status` | enum, section 4.2 | Host-controlled; absent renders `upcoming` presentation |
| `open` | boolean | Controlled expansion; `current` forces expanded presentation |
| `optional` | boolean | Section 4.4; `skipped` valid only with it |
| `heading-label` | string | Host heading copy; overrides catalog kind heading |
| `heading-level` | int 2–3 | Presentational, default 2 |
| `summary` | string | Substantiates `complete`; host-composed, may contain masked phone; never echoed in events |
| `error-count` | count | Chip and attention line; exact, never capped |
| `attention-reason` | string | Host reason line for needs-attention |
| `stale-reason` | enum, section 4.3 | Required for `stale` presentation |
| `blocked-reason` | enum `service-unavailable \| method-unavailable \| region-unsupported \| host-disabled` | Required for `blocked` presentation |
| `blocked-label` | string | Host detail line under the blocked reason |
| `loading` | boolean | Section 5 skeleton/refresh behaviour |
| `error` | string code | With `error-label`; renders error presentation |
| `error-label` | string | Host cause copy; absent renders catalog generic |
| `numerals` | enum `latn \| beng` | Presentational, default `latn` |
| `theme` / `motion` | enum per library contract | Precedence theme attribute, host tokens, OS; motion `auto \| reduce`, no `full` |

Slots (named only): default (section controls), `alert` (section-level
error or notice, rendered between summary and body), `footer`
(Continue and host secondary actions). Money content is never slotted
into the shell; the summary string is host copy, not a ledger.

Methods: `focusHeading()` moves focus to the heading element
(`tabindex="-1"`, never a tab stop) for summary section lines and
blocked-attempt landings. No other public methods; field focus belongs
to field components.

### 11.3 Bar attributes

Shared (`bz-sticky-buy-bar`, `bz-sticky-place-order-bar`):

| Attribute | Type | Notes |
|---|---|---|
| `mode` | enum `contained \| fixed` | Presentational, default `contained`; fixed claims (section 9) |
| `suppressed` | boolean | Shell-set claim loss; inert, hidden, out of tab order and tree |
| `keyboard-open` | boolean | Shell-set; fixed mode hides (section 9.4) |
| `pending` | boolean | Section 7.3 pending pattern |
| `loading` | boolean | Skeleton geometry, no verb, no amount |
| `numerals` | enum `latn \| beng` | Default `latn` for money |
| `theme` / `motion` | enum per library contract | As section 11.2 |
| `label` | string | Region accessible name host copy; absent uses catalog "Order actions" / "Buy actions" |

`bz-sticky-place-order-bar` only:

| Attribute | Type | Notes |
|---|---|---|
| `payment-kind` | enum `cod \| partial-advance \| prepaid \| pay-now` | Absent renders no split claims; label uses total/known case only |
| `total-poisha` | money | Complete total; host-authoritative, validated against split |
| `known-total-poisha` | money | Incomplete known sum; required when `pending-kinds` non-empty |
| `pay-now-poisha` | money | Exact amount committed by the tap |
| `due-on-delivery-poisha` | money | Rider amount |
| `pending-kinds` | JSON array of enum `delivery \| fees \| tax \| discount-amount` | Non-empty forces incomplete label cases |
| `pending-fee-labels` | JSON array of string | Fee names for enumeration, host copy |
| `delivery-range-min-poisha` / `delivery-range-max-poisha` | money | Range case; both required, min below max |
| `free-delivery-reason` | string | Required for any Free wording in the qualifier |
| `method-label` | string | Prepaid qualifier host copy |
| `blocked-reason` | enum, section 7.4 | Presence blocks; reason line from catalog |
| `blocked-section-id` | string | Section the reason names; echoed in blocked event |
| `blocked-section-label` | string | Buyer-words section name for templates |
| `blocked-label` | string | Host detail, only for `payment-unavailable` / `offline` |
| `outcome` | enum `none \| unknown` | `unknown` forces check-status presentation |
| `stack` | enum `auto \| none` | Presentational; refused when a reason line must show |

`bz-sticky-buy-bar` only:

| Attribute | Type | Notes |
|---|---|---|
| `product-id` | string, required for events | Stable identity, echoed first |
| `product-name` | string | Accessible-name context; never truncated in the name |
| `variant-id` | string | Selected variant identity; absent means unselected |
| `variant-kind-label` | string | "size", "colour" — host copy for basis templates |
| `price-basis` | enum `exact \| from \| range \| unavailable` | Absent renders `unavailable` |
| `price-poisha` | money | Exact-basis figure |
| `price-min-poisha` / `price-max-poisha` | money | From/range figures |
| `stock-state` | enum `in-stock \| out-of-stock \| not-made` | Absent renders ready presentation only with exact basis; out-of-stock replaces actions |
| `stock-label` | string | Host stock fact line for the notify case |
| `show-add-to-cart` | boolean | Renders the 56px icon action |
| `href` | url allowlisted | Buy action as anchor; rejected href degrades to button, never rendered |

Structured-data properties mirror the JSON attributes
(`pendingKinds`, `pendingFeeLabels` as arrays); malformed JSON renders
the unavailable case, never a partial label. Unknown fields ignored;
duplicate or unknown enum values degrade per section 7/8 rules.

### 11.4 Events

Grammar `bz-entity-verb`, literal names, `bubbles` + `composed`,
identity first and unlocalised, money as integer poisha, no PII in any
payload (no phone, address, name, or summary string ever leaves these
components in an event):

| Event | Cancelable | Detail | When |
|---|---|---|---|
| `bz-checkout-section-toggle` | yes | `{ sectionId, open, status }` | Heading toggle or Edit activated; host sets `open` |
| `bz-checkout-section-continue` | yes | `{ sectionId, status }` | Continue activated; host validates and advances |
| `bz-place-order` | yes | `{ totalPoisha, payNowPoisha, dueOnDeliveryPoisha, paymentKind, completeness }` | Ready action activated; figures exactly as labelled, `null` where not applicable |
| `bz-place-order-blocked` | no | `{ reason, sectionId }` | Blocked action activated |
| `bz-place-order-check-status` | no | `{}` | Unknown-outcome action activated |
| `bz-buy-now` | yes | `{ productId, variantId, pricePoisha }` | Ready buy activated, before any href navigation |
| `bz-add-to-cart` | yes | `{ productId, variantId, pricePoisha }` | Add action activated |
| `bz-buy-blocked` | no | `{ productId, reason }` | Variant-required or price-unavailable activation |
| `bz-buy-notify` | no | `{ productId, variantId }` | Notify-me activated |

No-op suppression: suppressed, keyboard-hidden, loading, and pending
bars emit nothing; a toggle requesting the already-current open state
emits nothing. Cancelable events are vetoes, not state changes: until
the host updates attributes, nothing on screen moves — the controlled
contract, tested as such. No impression, claim-change, amount-change,
or visibility events: those are host-owned state the host already
knows.

### 11.5 Migration

All three components are new; there is no shipped predecessor and no
alias shim. Hosts currently hand-rolling a sticky footer button migrate
to the place-order bar by supplying structured poisha and completeness
from the same values that feed `bz-price-summary`; a migrated
free-text button label ("Place order ৳1,250") must be decomposed into
`total-poisha` plus `payment-kind` plus `pending-kinds`, and the
migration table says so in those words. Hand-rolled section accordions
migrate by mapping their open/complete flags to `open`/`status` and
supplying `summary` for every complete section; a complete flag
without a summary will degrade on first render, by design.

## 12. Accessibility

- **Landmarks and headings.** Each section is a `section` element
  labelled by its heading (`aria-labelledby`). The checkout `h1` is
  host composition; section headings are `h2` by default so the outline
  reads Checkout, Contact and address, Delivery, Payment, Review
  items, Order summary. Bars are `region` landmarks with the catalog
  or host `label`; they are never `nav`, never `complementary`, and
  the fixed bar sits at the end of the document DOM so tab order
  reaches the commit after the sections it commits, once, in place.
  The contained bar in the summary column follows the summary in DOM
  order, after the form column.
- **Heading template.** The heading button's accessible name is one
  whole template: "Step {step} of {total}, {heading}, {status word}"
  plus ", {summary}" when collapsed complete/stale/skipped, plus
  ", {count} to fix" in needs-attention. Disc, icons, and chip are
  `aria-hidden`; the visible status word and summary are the same text
  the template carries. Edit name: "Edit {heading}". Label-in-name
  holds: visible heading text starts the accessible name.
- **Action names.** Place-order accessible name states the full basis
  in words with the currency word, visible label first: "Place order,
  pay 120 taka now and 1,250 taka on delivery, total 1,370 taka";
  incomplete: "Place order, known total 1,250 taka plus delivery
  charge to be added"; blocked appends the reason sentence. Buy:
  "Buy now, {product}, {variant}, 1,250 taka, delivery calculated at
  checkout"; choose-options: "Choose options for {product}, price from
  850 taka". Amounts in names use the visible numeral system; poisha
  variants follow price-tag ("{amount} taka {poisha} poisha").
  Taka glyphs and icons are `aria-hidden`; no `role="text"`, no
  `aria-label` on static spans, no tabindex on stack or summary text.
- **Blocked and pending.** Blocked actions are focusable with
  `aria-disabled="true"` and `aria-describedby` pointing at the reason
  line; they are never removed from tab order, because discovering
  why is the point. Pending sets `aria-busy="true"` on the action and
  keeps focus; the spinner is `aria-hidden`. Suppressed and
  keyboard-hidden bars are inert and absent from the tree.
- **Live regions.** Components own none. The host polite region
  announces: amount change once ("Total changed. Was 1,310 taka, now
  1,370 taka. Delivery charge updated for your zone."), section
  completion and next section on Continue success, all-problems-fixed
  on summary clear, claim-swap focus landings are self-announcing via
  focus. Assertive is banned for amount patches and section changes;
  the error summary focus landing is the single blocking announcement.
- **Keyboard.** Every action is a real button or anchor; heading
  toggles are buttons with `aria-expanded`; no roving tabindex in this
  slice (sections are a document outline, not a widget). Focus ring:
  double ring per `focus-forced-colors.md` (2px inner
  `--bz-focus-inner`, 3px outer `--bz-focus-ring`, 5px footprint),
  external variant in bars (block padding 8px clears it), inset
  variant only if a host renders the bar flush. Focused elements are
  never obscured: shell scroll padding top and bottom per section 9.2,
  `scroll-margin` on section headings and summary container.
  Keyboard-only complete journey browse to place-order is an
  acceptance test (section 15).
- **Touch and one-hand.** Primary actions 56px, Edit and chevron 44px,
  summary links 44px rows, add-to-cart 56×56px. The commit sits in the
  bottom thumb arc; nothing destructive shares the bar; the blocked
  reason line is readable without scrolling at the moment of the tap.
- **Patch in place.** Data patches (amount, status, summary, reason)
  update nodes in place; a focused Edit, toggle, or commit action
  survives repricing and status patches with focus intact. No full
  innerHTML re-render on state change.

## 13. Dark, forced-colors, reduced motion, Bangla, RTL

### 13.1 Dark

Same token names, canonical dark values. Section panel
`--bz-surface-raised` on the dark lightness ladder with hairline
`--bz-border`; current disc `--bz-primary-soft` dark value (the disc
must not become the brightest object on the page); complete disc
`--bz-primary` with `--bz-on-primary` check; stale/needs-attention
disc `--bz-warning-tint` dark value with `--bz-warning-text` icon and
word; error disc `--bz-danger-soft` dark value. Bars solid
`--bz-surface-raised`, hairline top border, `--bz-shadow-sticky-top`
dark value; primary action fill and on-primary label follow the
button token pairs (dark fills are light and take dark on-text; white
text on dark fills is designed out). Blocked non-fixable fill
`--bz-disabled-fill` dark value. No new contrast pair is introduced
beyond disc icon on tint, status word on raised surface, reason line
on raised surface, and stack text on raised surface; seat 85 confirms
them in the matrix (acceptance A20).

### 13.2 Forced-colors

Panels and bars `Canvas` background with `1px solid CanvasText`
border (bar: top border `CanvasText`); all text `CanvasText`; discs
lose fill and gain `1px solid CanvasText` border, status icons
`CanvasText`, and the status word — always rendered — carries the
state, so complete vs stale vs blocked survives with colour removed.
Error summary: `2px solid CanvasText` border on `Canvas`, heading and
links `CanvasText`, links underlined (underline is load-bearing here).
Primary action `ButtonFace`/`ButtonText` with border; blocked action
keeps its border and reason text, distinguished by the reason words
and `aria-disabled`, not by grey. Skeleton bars become `Canvas` with
`CanvasText` hairline outlines so loading geometry remains visible
shapes. Focus outline `3px solid Highlight`, offset 2px.
`forced-color-adjust: none` banned everywhere in this slice. Meaning
never depended on colour: check plus "Complete", clock plus "Review
again", lock plus reason, amount plus basis words.

### 13.3 Reduced motion

This slice has almost no animation in any mode, by design: claim swaps
are instant cuts, section expand/collapse is an instant swap, status
and amount patches are instant, the progress segment half-fill does
not animate. The only motion is the pending spinner (0.8s linear arc)
and button active scale, both from the button pattern; under
`prefers-reduced-motion: reduce` or `motion="reduce"` the spinner is a
static arc with the still-working text rule unchanged, active scale is
removed, and every end state is identical. No count-up on amount
change, no flying add-to-cart, no bar slide-in on route entry, no
check draw-on. A commit surface that animates through intermediate
amounts or completeness states momentarily displays claims that are
not true; banned in all modes, not only reduced.

### 13.4 Bangla and numerals

- Copy comes from the host catalog keyed by the templates below; the
  components contain no hard-coded Bangla. Bangla strings require
  speaker review before shipping; drafts below are for that review.
  Resolved locale sets `lang` on each component root. No
  letter-spacing or uppercase transform touches Bangla text; headings
  and labels are sentence case in both languages.
- Numerals: `latn` default for money, phone, and step disc (ratified:
  Latin digits for price/OTP/phone/IDs); `beng` selectable for any
  surface, lakh grouping identical, only digit glyphs change. Counts
  in prose templates ("{count} to fix", "Step {k} of 4") follow the
  prose rule when `numerals="beng"`. Toggling numerals must not move
  the Edit button, the commit action, or adjacent sections; reserved
  header and stack boxes absorb width change.
- Bangla label geometry: line-height 1.55 minimum inside buttons,
  heights are min-block-size so a two-line Bangla commit label grows
  the bar and the clearance token follows (section 6). Verb-first
  short forms are preferred in the catalog ("অর্ডার করুন" over a full
  sentence); font size never drops to fit a label; ellipsis on a
  commit label, summary, or reason line is a validator failure.
- Mixed script: amounts, phone numbers, coupon codes, and English
  product names inside Bangla text are bidi-isolated units
  (`unicode-bidi: isolate`); numerals never mix Bengali and Latin
  digits inside one amount.

Accessible-name and label templates (EN normative; Bangla drafts for
speaker review). Placeholders: `{amount}` lakh-grouped figure without
symbol, `{poisha}` two-digit poisha.

| Key | English | Bangla draft |
|---|---|---|
| `checkout.heading` | `Checkout` | `চেকআউট` |
| `checkout.step` | `Step {step} of {total}` | `{total}টি ধাপের মধ্যে {step} নম্বর ধাপ` |
| `section.contactAddress` | `Contact and address` | `যোগাযোগ ও ঠিকানা` |
| `section.delivery` | `Delivery` | `ডেলিভারি` |
| `section.payment` | `Payment` | `পেমেন্ট` |
| `section.review` | `Review items` | `পণ্য যাচাই করুন` |
| `section.status.complete` | `Complete` | `সম্পন্ন` |
| `section.status.current` | `In progress` | `চলমান` |
| `section.status.upcoming` | `Not started` | `শুরু হয়নি` |
| `section.status.attention` | `Needs attention` | `মনোযোগ দরকার` |
| `section.status.stale` | `Review again` | `আবার যাচাই করুন` |
| `section.status.skipped` | `Skipped` | `বাদ দেওয়া হয়েছে` |
| `section.status.blocked` | `Unavailable` | `পাওয়া যাচ্ছে না` |
| `section.optional` | `Optional` | `ঐচ্ছিক` |
| `section.edit` | `Edit {heading}` | `{heading} সম্পাদনা করুন` |
| `section.continue` | `Continue to {next}` | `{next}-এ যান` |
| `section.stale.address` | `Your address changed. Check the delivery options and charge.` | `আপনার ঠিকানা বদলেছে। ডেলিভারির বিকল্প ও চার্জ যাচাই করুন।` |
| `bar.placeOrder` | `Place order` | `অর্ডার করুন` |
| `bar.placeOrder.total` | `Place order · ৳{amount}` | `অর্ডার করুন · ৳{amount}` |
| `bar.placeOrder.due` | `Place order · Pay ৳{amount} on delivery` | `অর্ডার করুন · ডেলিভারিতে ৳{amount} পরিশোধ করুন` |
| `bar.placeOrder.now` | `Place order · Pay ৳{amount} now` | `অর্ডার করুন · এখন ৳{amount} পরিশোধ করুন` |
| `bar.placeOrder.known` | `Place order · ৳{amount} + {pending}` | `অর্ডার করুন · ৳{amount} + {pending}` |
| `bar.placeOrder.unavailable` | `Place order · total unavailable` | `অর্ডার করুন · মোট পাওয়া যাচ্ছে না` |
| `bar.checkStatus` | `Check order status` | `অর্ডারের অবস্থা দেখুন` |
| `bar.doNotPayAgain` | `Do not pay again until you check.` | `যাচাই না করে আবার টাকা পরিশোধ করবেন না।` |
| `bar.buyNow` | `Buy now` | `এখনই কিনুন` |
| `bar.chooseOptions` | `Choose options` | `বিকল্প বেছে নিন` |
| `bar.notifyMe` | `Notify me` | `আমাকে জানান` |
| `bar.addToCart` | `Add {product} to cart` | `{product} কার্টে যোগ করুন` |
| `bar.price.from` | `From ৳{amount}` | `৳{amount} থেকে শুরু` |
| `bar.price.deliveryLater` | `Delivery calculated at checkout` | `ডেলিভারি চার্জ চেকআউটে হিসাব হবে` |
| `bar.blocked.section` | `Add {section} to place your order` | `অর্ডার করতে {section} যোগ করুন` |
| `summary.heading` | `There is a problem` | `একটি সমস্যা আছে` |
| `summary.heading.count` | `There are {count} problems` | `{count}টি সমস্যা আছে` |
| `summary.allFixed` | `All problems fixed. You can continue.` | `সব সমস্যা ঠিক হয়েছে। আপনি এগিয়ে যেতে পারেন।` |

### 13.5 RTL

Logical properties everywhere; no physical left/right in component
CSS. Header row, stack, and actions mirror by direction: stack at
inline-start, commit action at inline-end side of the flex row, Edit
and chevron at inline-end. Amounts stay internally LTR inside their
bidi isolate; the taka glyph never mirrors. Icon flip registry:
`cart` flips (coordinator ruling R1), `chevron-down`/`chevron-up` do
not flip (vertical), `check`, `check-disc`, `warning-triangle`,
`error-cross`, `info-circle`, `clock`, `lock`, `edit`, `bell`,
`pay-cod`, `cash-note`, `truck` follows its registry entry (flips as a
directional vehicle glyph per the price-summary rule), `phone` and
`pin`/`location` never flip. Progress segments fill from inline-start.
Summary masked phone and amount ranges are bidi-isolated units. The
claim protocol, clearance tokens, and focus rules are
direction-independent.

### 13.6 Icon keys used (closed list for this slice)

`check` (complete disc), `warning-triangle` (needs-attention disc),
`clock` (stale disc), `lock` (blocked disc), `error-cross` (error
disc and section alert), `info-circle` (unknown-outcome stack,
pending qualifier where the host composition uses it), `chevron-down`,
`chevron-up` (section toggle), `edit` (permitted beside the Edit label,
never instead of it), `cart` (add-to-cart action), `bell` (notify-me,
beside its label), `pay-cod` and `cash-note` (permitted in stack basis
lines, always paired with text), `truck` (permitted in delivery
summary composition), `phone`, `pin` (permitted in section 1 host
composition). Every icon is `aria-hidden`, paired with text, sized
16px in discs and stack lines, 20px in toggles and labelled actions,
24px in the add-to-cart icon action. No icon is load-bearing; removing
every icon leaves every state fully stated in words. Unknown keys fall
back per the icon contract; hosts never pass raw SVG or emoji. A
`shield-check` or `lock` trust claim never renders in the bar or
section header without its claim text (guarantor, scope, limit,
remedy) in the same surface — the blocked disc lock is a state glyph
with its reason line, not a trust claim.

## 14. Showcase fixtures

The showcase checkout pattern page must demonstrate, with labelled
fictional data and exact arithmetic: guest checkout first paint (phone
first, no sign-in wall, sections upcoming/current); signed-in with
saved-address picker; guest device-saved address with shared-device
sentence; OTP step-up inside section 1 with threshold reason stated;
complete sections collapsed to masked summaries with Edit; stale
delivery and payment after address edit with reasons; needs-attention
with error-count chip; skipped optional note section; blocked section
with reason and focusable toggle; multi-parcel delivery section with
per-parcel groups and one pending fee; payment section with COD
advance plus refund terms, mobile-banking fee-before-handoff and
trust-boundary copy, ineligible method with reason; place-order bar in
every basis case of section 7.2 (pay-now full, COD nothing-now, advance
now, prepaid, incomplete delivery, incomplete delivery plus COD fee,
range delivery, totals unavailable, changed-unacknowledged); blocked
bar in every reason of section 7.4 with attempt behaviour; pending bar
with amount retained; unknown-outcome check-status bar; buy bar exact,
from, range, variant-required, out-of-stock notify, price-unavailable,
with and without add-to-cart; claim swaps bottom-nav to buy bar to
place-order bar with focus transfer; keyboard-open bar hide with
clearance reserved; error summary from place-order attempt with one
error and with many, link expanding a collapsed section and focusing
the field, live repair to all-fixed; desktop 900 and 1200 compositions
with contained bar in the summary column and no fixed bar; Bangla
labels with two-line commit button and grown clearance; `beng`
numerals; RTL test mode; dark; forced-colors emulation; 200% text
scale stacked bar; lakh-scale total in the label. Fixtures with a bare
amount over pending rows, a check over an empty summary, a native
disabled commit button, a pre-selected payment method with no host
data, an OTP step in normal guest COD, or two visible sticky bars are
validator-banned.

## 15. Acceptance checks (measurable)

A1–A18 automatable in the browser-check suite; A19–A21 matrix/manual
gates recorded per release.

- **A1 Completion substantiation.** `status="complete"` with absent,
  empty, and whitespace summary: no check icon, no "Complete" word,
  needs-attention presentation with generic review line. With summary:
  check plus word plus summary plus Edit. Required section asserted
  `skipped`: upcoming presentation. Blocked without reason: upcoming.
  Stale without reason: needs-attention.
- **A2 Guest phone-first.** Checkout fixture first paint: phone field
  is the first focusable field in section 1, no password/email field
  exists in the document, sign-in affordance is a ghost link-button
  below the fields, no OTP panel in the normal COD fixture, OTP
  fixture states its threshold reason before any send control.
- **A3 No silent defaults.** Fixture with no host selection data:
  delivery and payment sections show no selected option, summaries
  read as choose-prompts, place-order blocked reason names the first
  incomplete section. No component-supplied default appears in any
  state.
- **A4 Section geometry and states.** At 390×844 and 1440×900: panel
  padding 16px/24px by container, header row min-block-size 48px, disc
  28px, Edit and chevron targets at least 44px, status word present in
  every status, summary wraps without ellipsis at 320px and 200% text,
  masked phone in collapsed summary and full phone only in the field.
- **A5 Stale propagation.** Address edit fixture: delivery and payment
  render stale with reason sentences and prior summaries visible,
  place-order blocked reason `section-stale` naming delivery, attempt
  focuses the delivery heading. Re-confirming delivery clears its
  stale state only on host update.
- **A6 Basis labels.** One fixture per section 7.2 row: label text,
  stack lines, and accessible name match the templates exactly,
  including advance-now label with due and total in stack and name,
  pending enumeration order delivery/fees/tax, range ends exact, and
  no `৳0` string in any bar fixture.
- **A7 Arithmetic guard.** Complete split with pay-now plus due off by
  1 poisha: totals-unavailable presentation, zero figures in bar DOM
  text. Exact split renders. Incomplete known total with pending
  kinds renders qualified label; removing pending kinds without a
  complete total renders unavailable, never a bare figure.
- **A8 Blocked attemptability.** Every blocked reason fixture: action
  focusable, `aria-disabled="true"`, reason line present and
  describedby-wired, activation emits `bz-place-order-blocked` with
  exact detail and never `bz-place-order`, no native `disabled`
  attribute on the action in any fixture. Buyer-fixable blocks keep
  primary fill; non-fixable blocks use disabled fill.
- **A9 Pending preservation.** Pending fixture: label, amount, basis,
  and bar box identical before and during pending (bounding box within
  1px), focus retained on the action, duplicate activation emits
  nothing, spinner present and `aria-hidden`, still-working suffix
  absent before 3s.
- **A10 Unknown outcome.** `outcome="unknown"`: label is check-status
  with no amount figure anywhere in the bar, do-not-pay-again line
  present, activation emits only `bz-place-order-check-status`, and no
  attribute combination in the fixture matrix renders a place-order
  label over unknown outcome.
- **A11 Buy bar honesty.** From/range fixtures: "Choose options"
  label, activation emits `bz-buy-blocked` variant-required, no
  reference price or percent in bar DOM. Exact fixture: price plus
  delivery-calculated qualifier, buy event carries exact poisha.
  Out-of-stock: notify action replaces buy and add, stock fact line
  present. Add-to-cart name includes product; pending on one action
  locks both.
- **A12 Claim protocol.** Fixture mounting bottom nav, buy bar, and
  place-order bar: exactly one visible at the bottom edge at every
  step, priority order honoured, losers inert and absent from tab
  order and accessibility tree, swap has zero-duration transition,
  `--bz-sticky-bar-h` equals 72px plus safe-area while a commit bar is
  claimed and 64px plus safe-area under bottom nav, toast offset
  clears the claimed bar, duplicate fixed place-order bars suppress
  the later registration.
- **A13 Focus transfer.** Focus in buy bar primary, claim taken by
  place-order bar: focus lands on place-order primary. Claim released
  with focus unmoved: focus returns. Claim released after buyer tabs
  away: focus does not move. Focus never lands on `body` in any swap.
- **A14 Keyboard and overlay.** Keyboard-open fixture: fixed bar
  hidden and inert, clearance token unchanged, content does not jump
  (first section bounding box within 1px across open/close). Sheet
  open over bar: bar inert under scrim, claim retained, sheet primary
  is the only primary in the accessibility tree's visible set.
- **A15 Error summary.** Place-order attempt with one field error:
  summary appears, focus on summary container, title prefixed, link
  wording identical to field error, link activation expands the owning
  collapsed section and focuses the field clear of header and bar.
  Continue attempt with one error: no summary, focus on field; with
  two: summary. Live repair removes entries and chip counts in the
  same patch; last fix removes summary, drops title prefix, announces
  all-fixed once, focus unmoved. Re-attempt re-focuses the summary.
- **A16 Desktop composition.** At container 900 and 1200: no fixed
  bar in DOM visible set, contained bar in summary column with
  identical label/basis/blocked behaviour, summary sticky offset
  equals `--bz-header-h-compact + 16px`, exactly one primary commit
  action in the page. Below 900: fixed bar claimed, summary in flow,
  terms lines above summary, last content row scrolls clear by
  `--bz-sticky-bar-h + 32px`.
- **A17 Money formatting.** Lakh fixtures render exactly in label and
  stack, `latn` and `beng`, under page `lang` `en`, `bn`, `ar`;
  amount never wraps away from verb, never truncates at 320px or 200%
  text (bar stacks instead), taka glyph `aria-hidden`, accessible name
  numeral system matches visible text.
- **A18 Forced-colors and motion.** Forced-colors emulation: panels
  and bars bordered `CanvasText`, status words present, summary links
  underlined, action `ButtonFace`/`ButtonText`, no
  `forced-color-adjust: none`. Claim swap, section toggle, amount
  patch: computed transition-duration 0s in both motion modes; spinner
  static under reduced motion with identical end states.
- **A19 Keyboard-only journey.** Browse to product, choose variant,
  buy, complete guest checkout sections, fail place-order once via
  summary link repair, place order: completable keyboard-only with
  visible focus at every step, focus never obscured by header or bar,
  tab order equals DOM order, commit reached once in place.
- **A20 Contrast matrix.** Status words and disc icons on their tints,
  reason and stack lines on `--bz-surface-raised`, summary heading and
  links on `--bz-danger-soft`, blocked labels on both fills: all in
  the CI matrix, both themes, text pairs at least 4.5:1, non-text at
  least 3:1.
- **A21 Showcase honesty audit.** Every section 14 fixture present;
  validator finds no bare-amount-over-pending, no check-over-empty
  summary, no native-disabled commit, no invented default selection,
  no OTP in normal guest COD, no two visible sticky bars, no emoji, no
  raw SVG passed by hosts, icon keys only from the manifest.

## 16. Conflicts and sides taken

1. **Blocked commit: native disabled vs attemptable.** `buttons.md`
   8.4 disables the place-order button while a fee is pending, and 6.3
   gives commit actions native `disabled`; the error-summary pattern
   needs an attempt to summon it, and the buyer at the bar is furthest
   from the failing field. Side taken: place-order and buy actions are
   never natively disabled in this slice; blocked is
   `aria-disabled`, focusable, reasoned, and activatable, emitting a
   blocked event the host answers with summary, scroll, and focus.
   Cost: a button that looks primary but does not place the order —
   paid for by the always-visible reason line naming the first fix.
2. **Advance label: due figure vs pay-now figure.**
   `component-price-summary.md` 5.3 puts the due-on-delivery amount in
   the bar label even when an advance is charged now. Side taken: when
   pay-now is greater than zero the label carries the pay-now amount
   (what the tap commits), stack and accessible name carry due and
   total; the summary hero still leads with due. When nothing is due
   now, both specs agree on the due label. Audit seats may reverse
   this; the three-figure accessible name stands either way.
3. **Bar padding: buttons vs spacing-layout.** `buttons.md` 8.4 pads
   the bar 12px inline and 10px block (76px total with a 56px action);
   `spacing-layout.md` 6.3 and the bottom-nav clearance contract fix
   the bar at 72px with 8px block padding and gutter inline padding.
   Side taken: spacing-layout wins; 72px is the published
   `--bz-sticky-bar-h` contract other components already clear.
   Buttons 8.4 should be corrected to match.
4. **Section 1: address-first vs phone-first.** The
   `spacing-layout.md` 11.4 diagram labels section 1 "Address";
   Phase 1 checkout law is guest phone-first. Side taken: section 1
   is "Contact and address" with the phone field first; the diagram's
   four-section structure and geometry stand, only the section's name
   and internal order follow the checkout law.
5. **Single-error summary.** `inputs.md` 8.1 skips the summary for
   single-field forms; checkout place-order attempts summon it for a
   single error. Side taken: checkout composition overrides, scoped to
   place-order attempts only; Continue attempts and all non-checkout
   forms keep the inputs rule. Rationale in section 10.2.
6. **Two bar components vs one kind-switched bar.** A single
   `bz-sticky-bar` with a `kind` enum would share more code. Side
   taken: two tags, `bz-sticky-buy-bar` (Phase 1 proposed name) and
   `bz-sticky-place-order-bar`, sharing geometry and claim contract by
   replicated pattern like buttons and fields. Commit semantics,
   events, and honesty rules differ enough that kind-branching inside
   one file would hide exactly the rules this spec makes structural;
   host composition also reads clearer with the decision named in the
   tag.
7. **Continue prominence.** Checkout convention fills the Continue
   button; `buttons.md` allows one primary per decision region and the
   bar is a separate region, so both could be filled legally. Side
   taken: Continue is secondary at every width; the page has one
   filled commit, and it is the one that spends money.
8. **Collapsed phone: masked vs verifiable.** Masking the collapsed
   summary phone protects screenshots and shared devices; showing it
   whole lets the buyer verify the rider number at a glance. Side
   taken: masked collapsed (first five, last three), full only in the
   expanded field, per the Phase 1 masking table. Edit is one tap.
9. **Desktop commit: sticky bar vs summary column.** An always-fixed
   bar would keep one behaviour at every width. Side taken:
   `spacing-layout.md` 11.4 stands — fixed bar below container 900,
   contained action in the sticky summary column at 900 and up, same
   component, same label and blocked rules, one primary either way.
10. **Keyboard hides the commit.** Hiding the place-order bar while
    typing removes the commit from view mid-checkout. Side taken:
    bottom-nav keyboard rule extends to both bars; clearance stays
    reserved, the bar returns on keyboard close, and error-summary
    focus (a non-input landing) dismisses the keyboard and restores
    the bar beneath a visible summary.
11. **Host-asserted completion vs substantiation.** Trusting the
    host's `status="complete"` is simpler and matches a purely
    controlled contract. Side taken: completion renders only with a
    non-empty summary, mirroring the price summary's refusal to call
    an incomplete total the total. The host still owns validity; the
    shell owns whether the claim is presentable.
12. **Progress percentage vs segments.** A percent-complete figure is
    common checkout furniture. Side taken: banned. Four sections of
    unequal effort have no honest percentage; step text plus segments
    state position without inventing precision.
13. **Buy-bar pair vs icon add-to-cart.** `buttons.md` 8.2 pairs
    labelled Buy now and Add to cart at equal width; with a price
    stack also in the bar, 360px cannot hold both labels in Bangla
    without truncation. Side taken: price stack plus primary plus
    optional 56px cart icon action with a full accessible name;
    labelled equal pair remains the buy-box composition at 768 and up
    where width allows it.
14. **Token and icon name drift.** This spec uses
    `--bz-surface-raised`, `--bz-warning-tint`, `--bz-danger-soft`,
    `--bz-focus-inner`, and `--bz-shadow-sticky-top` from sibling
    specs; canonical colour tables and seat 85 reconciliation govern
    final names and values, and audit seat 97 owns any rename. Icon
    keys are from the delivered registry; `clock` and `lock` status
    use follows the icons-status trust-glyph rule (glyph plus words,
    never glyph alone).
