# BazaarUI redesign — component spec: `bz-order-lookup` and `bz-order-status-header`

Designer seat 67 of 100, Phase 2. Design specification only; no product
code is authorised by this file. Phase 3 appliers implement two new
single files, `components/order-lookup.js` and
`components/order-status-header.js`, zero dependencies, no build step,
custom inline SVG only where an icon key is named, zero emoji.

Binding inputs, in precedence order:

1. `docs/redesign/design-integration.md` — coordinator rulings
   (canonical colour token names and values win; token-name drift is
   reconciled by seat 85 / audit seat 97; filled-icon allowlist;
   `close` is canonical, `x` is removed; cart flips in RTL, ruling R1).
2. `docs/redesign/research-integration.md` — Phase 1 law, in
   particular: order tracking (composition surface; closed parcel
   status vocabulary with `status-at` and source; unknown status
   renders unavailable, never placed; malformed data renders error,
   never default stages; guest lookup order ID plus phone with generic
   failure, enumeration resistance, phone never in URL, field
   allowlist for guest result, OTP step-up only for sensitive actions;
   order to parcels to items model, per-parcel cards, aggregate header
   exception-first, money paid/due/refund-pending separate; label
   created versus handed to courier distinct; tracking ID after
   acceptance scan; freshness `updated-at` versus `last-checked-at`,
   stale thresholds per status, offline labelled; exception journeys
   closed action matrix with money-state line); returns and refunds
   (refund clocks absolute, no default durations); COD trust (split
   amounts lead, inspection rights exact); taka (integer poisha, lakh
   grouping en-IN/bn-BD never en-BD, symbol prefix no space, whole
   taka no decimals else two, no compact money); OTP journeys
   (risk-based only, never for browse/cart, step-up for sensitive
   actions, remembered sessions instead of re-OTP); BD phone depth
   (canonical E.164, Bengali digit folding, masking, never-log-detail,
   enumeration honesty); error states (five levels, toast never
   carries an actionable error, preserve typed input, single
   announcement); loading states (acknowledged/pending/long-wait,
   timeout to unknown-outcome, check-status primary, never blind
   retry of order/payment); empty states (kind/reason axes, error is
   never confirmed emptiness, never a sign-in wall where a guest path
   exists); honesty rules; API grammar (no data defaults, controlled,
   integer poisha, closed attribute types, identity echoed in events,
   literal `bz-entity-verb` event names); event audit (no-op
   suppression, cancelable only where the host may veto,
   never-log-detail for sensitive payloads).
3. Sibling specs: `component-order-timeline.md` (seat 66 — parcel
   status vocabulary, spine stages, exception priority, attempt and
   hold reason vocabularies, freshness/stale thresholds, money record,
   chip tone mapping; this spec consumes that vocabulary and never
   redefines it); `empty-scenes-a.md` section 3.5 (`empty-orders`
   scene: box exists, order label dashed/missing, no taka glyph, no
   barcode fiction) and `component-empty-state.md` (`orders` kind,
   `gated` copy "Orders placed as a guest can be tracked with the
   order number and phone", `cleared` forbidden for orders);
   `component-phone-field.md` (field geometry, normalisation,
   masking table, enumeration honesty section 9.4, privacy section
   10); `component-otp-verification.md` (step-up panel, masking,
   Class D code handling); `component-error-summary-alert.md`;
   `component-price-summary.md` (due-on-delivery hero, paid/due
   split, per-parcel ledgers never pooled silently);
   `badges-chips.md` section 4.7 (one status chip per parcel, order
   header one aggregate chip exception-first, money state a separate
   text line never a second chip, COD due a hero number not a chip)
   and section 2 geometry (S chip 24px, icon 14px in chip, 44px hit
   layer); `inputs.md`; `buttons.md`; `colour-light.md` and
   `colour-dark-cvd.md` (canonical token names; COD calm
   `--bz-primary-soft`; amounts always `--bz-text`; `--bz-accent` is
   marigold star fill only and never appears here);
   `focus-forced-colors.md`; `motion.md`; `typography.md`;
   `spacing-layout.md`; `radius-shadow-elevation.md`;
   `icons-status.md` (shape-first semantics, trust glyphs carry no
   claim by themselves).

Where this spec names a colour it names a token only. No hex value in
this file is normative; appliers take values from the canonical colour
tables through the per-component alias block.

---

## 0. The honesty and privacy law (central, non-negotiable)

These two components are the front door and the headline of order
tracking. The lookup is an authentication surface disguised as a form:
order ID plus phone is a credential pair, and every difference in its
failure behaviour is an oracle an attacker can query. The header is an
aggregate, and every aggregate is a temptation to average away the one
parcel that failed. The design goal is to make both lies
unrepresentable through the API.

1. **Generic failure, identical in every observable.** Wrong order ID,
   wrong phone, nonexistent order, and an order the host will not show
   a guest all render the exact same words, DOM structure, focus
   behaviour, and announcement (section 4.3). Neither field is marked
   invalid by a server result, because the component does not know —
   and must not claim to know — which factor failed. Local format
   errors are the only field-specific errors, and they are computed
   from the typed value alone, so they leak nothing.
2. **The phone number is a credential.** It never appears in a URL,
   query string, path, analytics property, event payload other than
   the one designated submit payload, DOM attribute, storage, or log
   (section 5). The order ID never appears in a URL with the phone,
   and the component reads no URL itself.
3. **No data defaults, ever.** No default viewer, no default status,
   no default parcel count, no default money figure, no default ETA.
   Absent or invalid data renders unavailable or error (sections 9,
   15), never a demo order and never "Order placed".
4. **The aggregate is derived, never supplied.** The host supplies
   per-parcel facts; `bz-order-status-header` derives the aggregate
   headline, chip, and counts by the fixed algorithm in section 11.
   There is no attribute by which a host can label a mixed order
   "Delivered" or "Shipped". If the parcels do not substantiate the
   word, the word does not render.
5. **Exception-first.** One failed, held, rejected, or refund-failed
   parcel outranks any number of delivered parcels in headline,
   chip tone, reading order, and accessible summary (section 11.2).
   Exceptions are never averaged, never hidden behind a disclosure,
   and never softened to "mostly delivered".
6. **Money is three separate ledgers.** Paid, due on delivery, and
   refund-pending render as separate named amounts, summed across
   parcels only when every parcel's figure is known and the sum
   verifies against host totals to the poisha (section 12). A refund
   is never netted against a due amount. An unknown figure suppresses
   its aggregate; it never renders as ৳0 and never as "Free".
7. **Guest results are an allowlist, not a redaction.** What a guest
   may see is enumerated in section 13; everything not listed does
   not render for `viewer="guest"`, even if the host supplies it.
   Supplying a field the viewer may not see is a host defect the
   component silently contains, never a rendering opportunity.
8. **OTP is step-up, not a toll.** Viewing status after a successful
   lookup never demands a code. Sensitive actions (section 13.3)
   step up through `bz-verification-panel`; the lookup itself never
   sends, collects, or hints at a code.
9. **Freshness is the weakest parcel's.** Header freshness is the
   oldest `last-checked-at` across parcels, stale if any parcel is
   stale by the timeline thresholds, offline labelled offline
   (section 14). The header never presents last-known data as live.
10. **Lookup failure is not emptiness.** A failed lookup never renders
    the `empty-orders` scene or "no orders" copy; that would claim a
    fact about the buyer's history the failure does not establish.
    The scene belongs to confirmed-empty order history (section 3.3).

Both components are controlled. They fetch nothing, read no clock of
their own (host `now` only), persist nothing, and never mutate their
own data attributes. The host owns credential verification, rate
limiting, status truth, money ledgers, and every gate.

## 1. Purpose and placement

### 1.1 `bz-order-lookup`

One job: collect an order ID and the phone number used at checkout,
validate their formats locally, and hand the pair to the host exactly
once per deliberate submit — then render the host's verdict (generic
failure, rate limit, lockout, network failure, step-up required)
without leaking which factor failed.

Permitted surfaces: guest tracking page; order-history empty state as
the guest escape hatch beside `bz-empty-state kind="orders"`; footer
"Track your order" destination; confirmation-page re-entry for a
guest who lost the session; support help page. Not permitted:
checkout (nothing to look up yet), marketing surfaces, any surface
where the buyer is already signed in and the host can list orders
directly (a signed-in buyer must not be asked to re-prove a phone
number the session already establishes), and any modal that traps the
buyer away from a failed result.

### 1.2 `bz-order-status-header`

One job: for one order, state the honest aggregate — what needs
attention first, how many parcels are in which state, when parcels
arrive, and what money is paid, due, or coming back — above the
per-parcel cards, with a parcel summary list that lets the buyer jump
to each parcel.

Permitted surfaces: order detail (signed-in and guest result),
order confirmation in readonly form, support-side order view where
the host supplies the same vocabulary. Not permitted: order-list rows
(use the aggregate chip plus one ETA line; a full header per row is
badge soup at list scale), checkout, marketing surfaces.

### 1.3 Boundaries with siblings

| Concern | Owner | This spec's part |
|---|---|---|
| Per-parcel stage spine, attempts, ETA strip, COD hero at step | `bz-order-timeline` (seat 66) | Consumes its status vocabulary, reason vocabularies, stale thresholds, chip tones. Never redefines them. |
| Per-parcel card shell, items, rider contact, actions | `bz-parcel-card` (proposed, sibling seat) | Header summary rows link to parcel cards by host-supplied anchor; header renders no item rows, no rider contact, no parcel actions. |
| Phone entry mechanics | `bz-phone-field` pattern | Lookup replicates the canonical field pattern and normalise core internally (section 6.3); no runtime dependency, shared test vectors. |
| OTP step-up | `bz-verification-panel` | Lookup/header emit a step-up intent; the panel owns code entry. Neither component here renders code boxes. |
| Confirmed-empty order history | `bz-empty-state kind="orders"` | Lookup composes beside it; never renders the scene itself. |
| Money ledger detail | `bz-price-summary` | Header shows three aggregate lines only; itemised ledger is the summary's. |
| Delivery-day, slot picker, notification preferences | Proposed siblings | Header links out via host actions only; renders none of their internals. |

## 2. Model: order, parcels, viewer

### 2.1 Entities

- **Order**: identity `entity-id` (order ID, unlocalised), placed-at
  instant, viewer, and a non-empty list of parcels. An order with
  zero parcels is malformed, not empty (section 15.3): a placed order
  always has at least one parcel, and its absence is a data gap.
- **Parcel**: identity `parcel-id`, seller display name, closed
  status (timeline section 2.4 delivery vocabulary, plus return/refund
  journey states where present), `status-at`, item count, ETA pair,
  money figures, freshness instants, optional anchor href to its
  parcel card. The header needs the summary subset only; events,
  attempts, and tracking IDs belong to the parcel card/timeline and
  are not accepted here, so they cannot leak through the header.
- **Viewer**: closed enum `guest` / `signed-in`, required, no
  default. Viewer decides the field allowlist (section 13) and
  nothing else; status truth is identical for both.

### 2.2 Status vocabulary consumed

Delivery: `placed`, `confirmed`, `packed`, `label-created`,
`handed-to-courier`, `in-transit`, `out-for-delivery`,
`delivery-failed`, `on-hold`, `delivered`, `cancelled`.
Return: `return-requested`, `return-approved`, `return-rejected`,
`return-handed-over`, `return-received`, `return-inspected`,
`return-closed`. Refund: `refund-pending`, `refund-approved`,
`refund-sent`, `refund-received`, `refund-failed`. A parcel record
carries `status` (delivery) and optionally `return-status` and
`refund-status`; a parcel can be delivered with a refund pending and
the header must say both (section 11). Unknown values render that
parcel unavailable and poison the aggregate to unavailable-bearing
(section 11.4); they never default to `placed`.

### 2.3 What the header never derives

No percentage-complete, no progress bar, no "2 of 3 steps", no average
ETA, no estimated total from partial figures, no seller rating, no
"arriving soon". Counts are exact parcel counts; dates are absolute
Asia/Dhaka calendar dates; amounts are integer poisha.

## 3. Lookup anatomy and geometry (exact)

Container is the component's own inline size; viewport queries are
banned inside the component. DOM order is reading order is visual
order at every width.

```
+----------------------------------------------------------+
| [receipt 24] Track your order                            |  heading row
| Enter the order number and the mobile number used        |  intro
| at checkout.                                             |
| Order number *                                           |  field 1 label
| Shown on your confirmation message, for example          |  field 1 hint
| the shape BZ-000000.                                     |
| [ BZ-000000                                    ]         |  field 1 control
| Mobile number *                                          |  field 2 label
| 11 digits starting with 01, the number used at           |  field 2 hint
| checkout.                                                |
| [ +880 | 01XXX XXXXXX                          ]         |  field 2 control
| [        Track order        ]                            |  submit
| [lock 16] We only use these to find your order.          |  privacy line
| Having trouble? Contact support.                         |  help row
+----------------------------------------------------------+
```

### 3.1 Card and stack

- Surface: `--bz-surface`, 1px `--bz-border`, radius 16px, padding
  20px inline / 24px block at container 560px and above; padding
  16px inline / 20px block below 560px. No shadow (section panel,
  elevation 0; radius-shadow spec). Maximum inline size 520px; the
  host centres it. Minimum usable container 280px with no horizontal
  overflow.
- Heading row: `receipt` icon 24px `--bz-primary-text`, 10px gap,
  heading 20px/700 `--bz-text`, line-height 1.3 Latin / 1.55 Bangla.
  Heading level configurable (`heading-level` 2-4, mechanical default
  2: on a tracking page this is the page's main heading; composed
  beside an empty state the host sets 3).
- Intro: 14px/400/1.5 (1.65 Bangla) `--bz-text-muted`, margin-block
  8px 20px. One or two sentences; states both factors and where the
  order number was given. Never promises a result time.
- Field stack gap 20px between fields; label-to-hint 2px;
  label/hint-to-control 6px; control-to-message 6px (inputs spec
  field stack, identical to phone-field section 2.1).
- Submit: primary button, min-block-size 52px, full inline width,
  label 16px/600, radius pill per buttons spec, margin-block-start
  24px. Label is verb-object "Track order"; never "Submit", "Go",
  or "Continue".
- Privacy line: `lock` icon 16px `--bz-text-muted`, 8px gap,
  13px/400/1.5 `--bz-text-muted`, margin-block-start 16px. Copy is
  the exact claim the host must keep: "We only use these to find
  your order. Your number is not shown in the page address." A host
  that logs the pair or puts it in a URL is in breach of its own
  rendered claim; the strings catalog may localise but not weaken
  it (validator string check, section 19).
- Help row: 14px text with one link, min target 44px block (padding
  makes the hit area; text stays 14px), margin-block-start 4px.
  Rendered only when the host supplies `support-href` (allowlisted)
  or `support-action`; absent renders nothing, never a dead "contact
  support" phrase with no route.

### 3.2 Field anatomy (both fields)

Identical shell to inputs/phone-field specs, restated so the applier
needs one table:

| Property | Value |
|---|---|
| Control height | 52px (large primary field; `--bz-control-height` clamped at 44px floor, this component requests 52px) |
| Radius | `--bz-radius` all corners |
| Border, rest | 1.5px solid `--bz-border-strong` |
| Background, rest | `--bz-surface` |
| Inline padding | 14px each side before adornment/status reservations |
| Input text | 16px minimum (iOS zoom law), weight 600, tabular numerals, `letter-spacing: 0` |
| Label | 14px/600, `--bz-text`, always visible above control; placeholder-only and floating labels banned |
| Required marker | Asterisk 14px/600 `--bz-danger-text`, 4px gap, `aria-hidden`; requirement native (`required`, `aria-required` mirrored). Both fields are always required; there is no optional variant and no "(optional)" rendering in this component. |
| Hint | 13px/400 `--bz-text-muted`, wired by `aria-describedby` |
| Message row | 16px icon + 6px gap, 14px/500 semantic text token; one message per field, highest-priority rule |
| Focus | Double ring 2px `--bz-focus-inner` + 3px `--bz-focus-ring`, 5px footprint, per focus spec |

Order-number field: leading `receipt` icon 18px `--bz-text-muted` in
a 28px reserved zone (18px icon + 10px gap) at inline-start; input
`type="text"`, `inputmode="text"`, `autocomplete="off"`,
`autocapitalize="characters"`, `spellcheck="false"`,
`autocorrect="off"`. Placeholder is a shape, never a plausible real
order number: host-supplied `order-id-shape` (for example
`BZ-000000`) or empty when the host supplies none. A realistic
example order number in placeholder or showcase data is banned for
the same reason phone-field bans example subscriber numbers: it is
somebody's credential half. Showcase fixtures use disclosed fictional
IDs with a reserved prefix the host documents as never issued.

Phone field: the phone-field BD shell exactly — `+880` adornment
16px/500 `--bz-text-muted`, reserved 40px + 10px gap + 1px divider
20px tall `--bz-border` + 10px gap (61px total), input `type="tel"`,
`inputmode="tel"`, display grouping 5-6 tail-stable, placeholder
shape `01XXX XXXXXX`, status zone 28px reserved at inline-end
(18px icon + 10px gap) holding at most one of valid `check-disc`
`--bz-success`, warning `warning-triangle` `--bz-warning`. No clear
button (phone-field conflict C6 stands: accidental loss of an
11-digit number costs more than select-all). International numbers
are refused with specific copy: guest lookup matches the BD mobile
used at checkout; a host that took international checkout numbers
must not use this component until a design decision extends it
(conflict C2).

### 3.3 Composition with empty orders

On a signed-out order-history surface the host composes
`bz-empty-state kind="orders" reason="gated"` (heading "Sign in to
see your orders", cause naming the guest path) with
`bz-order-lookup` as the guest escape hatch, or the lookup alone.
The `empty-orders` scene (dashed label on the parcel box, 120
viewBox, sm/md/lg 72/120/168px per empty-scenes-a) renders only
inside that empty state. The lookup component embeds no scene body,
renders no illustration, and a lookup failure never swaps in the
scene: failure means "this pair did not match", not "you have no
orders". Reason `cleared` is forbidden for orders and never arises
here.

## 4. Lookup behaviour

### 4.1 Local validation (format only, no oracle)

Validation timing per form law: punish late, reward early. Errors
appear on blur after interaction or on submit attempt, clear on fix
as the buyer types, and never appear on pristine fields. Submit
validates both fields; on local failure focus moves to the first
invalid field and an error summary is not rendered for two fields
(field messages plus focus suffice; summary is for longer forms).

Order number rules (closed codes):

| Code | Condition | Copy shape |
|---|---|---|
| `order_id_required` | Empty after trim | "Enter your order number." |
| `order_id_too_short` | Fewer than host `order-id-min-length` (default mechanical floor 4) significant characters | "That order number looks too short. Check your confirmation message." |
| `order_id_charset` | Characters outside host `order-id-charset` (default letters, digits, hyphen) | "Order numbers use letters, numbers and hyphens only." |

Normalisation before emit: trim, fold Bengali/Arabic-Indic/fullwidth
digits to ASCII, remove internal spaces, uppercase ASCII letters.
Hyphens are preserved as typed unless the host sets
`order-id-strip-hyphens`; the component never guesses a host's ID
grammar beyond the declared charset/length. The emitted value is the
normalised form; the displayed value is never rewritten under the
buyer's caret except digit folding on blur.

Phone rules: the phone-field normalise core and per-rule messages
verbatim (Bengali digit folding, `+880`/trunk/trunkless forms,
third-digit rule, landline and 096 IP-phone refused with their
specific copy, operator never inferred from prefix). Canonical
emitted form is E.164 `+8801XXXXXXXXX`. The validator inversion bug
fixed by phone-field (section 5.4 regression vectors) must not
reappear: the shared vectors run against this file too.

Local validation proves shape only. A locally valid pair is never
described as "found", "matched", or "correct" before the host
verdict; the valid check icon in the phone status zone means
well-formed, and its accessible text says so ("Number format looks
right"), never "Number recognised".

### 4.2 Submit and pending

- Submit emits `bz-order-lookup-submit` (section 17.3) exactly once
  per deliberate activation. The host confirms by setting `state`.
- While `state="submitting"`: submit button pending per buttons
  spec — label and width preserved, `spinner-arc` icon key replaces
  any leading icon, `aria-disabled="true"` not native `disabled`,
  focus stays on the button, duplicate activation suppressed, no
  second event. Both inputs become readonly (not disabled: values
  stay selectable and in the accessibility tree), with
  `aria-busy="true"` on the form region and one polite status
  "Looking up your order" outside the busy region.
- Acknowledgement is immediate (pending on the same frame as
  activation). Specific text by 1s is the status line above.
  Still-working line at 3s is host-driven via `state` staying
  `submitting` plus `slow` boolean: copy "Still looking. Do not
  submit again." Long-wait escape at 8-10s: host sets
  `state="network-error"` or keeps submitting with a cancel action;
  the component has no internal timer and never times out on its
  own, because only the host knows whether the request landed.
- The component never auto-retries, never resubmits on reconnect,
  and never submits on paste, blur, or field completion. Lookup is
  a credential check; every attempt is deliberate and countable by
  the host's rate limiter.

### 4.3 Generic failure (enumeration protection)

Host sets `state="not-matched"` for every credential failure:
unknown order ID, wrong phone, order not guest-visible, order
deleted/archived beyond guest retention. All render identically:

- Alert region above the fields (error-summary/alert section
  pattern, inline variant): danger tint fill `--bz-danger-tint`,
  1px border `--bz-danger-text` at 40 percent via `color-mix` with
  solid `--bz-border-strong` fallback, radius 12px, padding
  12px 16px, `error-cross` icon 20px `--bz-danger-text`, heading
  15px/700 `--bz-danger-text`, body 14px/400 `--bz-text`.
- Heading: "We could not find that order". Body: "Check the order
  number and mobile number and try again. Use the mobile number
  given at checkout." No reference code that varies by cause; a host
  `reference` string, when supplied, must be cause-independent
  (support correlation ID) and renders as a 13px muted line.
- Neither input gets `aria-invalid`, danger border, or a field
  message. Both values are preserved exactly as typed (phone display
  grouping unchanged). Focus moves to the alert heading
  (`tabindex="-1"`) once, on transition into the state; the alert is
  announced assertively once. Re-submitting the identical pair is
  allowed (the buyer may have fixed nothing visible, for example a
  host-side delay) and re-emits; no-op suppression does not apply to
  credential attempts.
- The alert never says "order not found", "wrong number", "no order
  with this number", "this number has no orders", or any variant
  that separates the factors. Validator grep-bans the list in
  section 19. Timing, response size, and lockout counting are host
  contract (section 5.2); the component's part is that no DOM,
  focus, announcement, or copy difference exists to measure.

### 4.4 Rate limit and lockout

Host-fed states; the component counts nothing and invents no limit.

- `state="rate-limited"` with required `retry-at` (offset datetime):
  warning alert (`warning-triangle` 20px, `--bz-warning-tint` fill,
  heading `--bz-warning-text`): "Too many attempts. Try again after
  [absolute Dhaka time]." Submit renders disabled-with-reason:
  `aria-disabled="true"`, focusable, reason line under the button
  13px `--bz-text-muted` repeating the retry time, associated by
  `aria-describedby`. Inputs stay editable so the buyer can correct
  a typo while waiting; editing does not clear the limit. No
  countdown timer renders (a ticking clock invites retry-storms and
  implies precision the host may not keep); the absolute time is the
  claim. When host `now` passes `retry-at`, the host clears the
  state; the component never self-clears on its own clock because it
  has none.
- Attempts-remaining is never rendered (conflict C3): it is attacker
  telemetry and, for the honest buyer, indistinguishable from a
  threat. The retry time plus support route is the whole message.
- `state="locked"` (host fraud lock, no retry time): danger alert,
  heading "Order lookup is paused for this number", body naming the
  support route as the next step, submit disabled-with-reason,
  support action promoted to secondary button 48px when supplied.
  Copy never accuses ("suspicious activity" is banned): a shared
  family phone and a NAT-shared IP produce the same lock as an
  attacker, and the copy must fit the innocent case.
- Rate-limit and lockout alerts are cause-independent in the same
  way as generic failure: they describe the attempt budget, never
  whether any submitted pair was close.

### 4.5 Network failure, offline, unknown outcome

- `state="network-error"`: alert with `info-circle` icon, neutral
  surface `--bz-surface-muted`, heading "We could not check just
  now", body "Your order was not changed. Check your connection and
  try again." Submit re-enabled, values preserved, focus to alert
  heading. This state is visually and verbally distinct from
  not-matched: the buyer must never re-check digits for a transport
  failure, and the host must never count it as a credential attempt
  (host contract, section 5.2).
- `offline` boolean (host connectivity fact) before submit: submit
  disabled-with-reason "You are offline. Reconnect to track your
  order." plus the same words in a neutral line under the intro.
  Offline never clears typed values.
- Unknown outcome (request sent, response lost) is network-error
  with body variant "We did not get an answer. Trying again is
  safe; lookup does not change your order." Lookup is read-only, so
  retry is always safe and the copy says so; this is the one surface
  where check-status-first does not apply, because there is no
  mutation to check.

### 4.6 Success and step-up

- Success is host navigation or host replacement of the lookup with
  the header; the component renders no success tick, no order data,
  and no "found" interstitial. A found/not-found interstitial with
  different dwell would be a timing oracle and a dead tap.
- `state="step-up-required"` renders only when the host requires OTP
  before showing even the guest allowlist (high-value or risk-flagged
  orders, host policy): neutral alert, `lock` icon 20px, heading
  "One more check", body "We will send a code to the mobile number
  for this order." — masked destination only, from host
  `masked-destination` (phone-field masking shape, last 3 shown);
  the component never masks the typed number itself for display,
  because echoing a derivation of the credential back is needless.
  Primary action "Send code" emits `bz-order-lookup-step-up`; the
  host mounts `bz-verification-panel`. The lookup fields become
  readonly behind the panel; cancelling step-up returns to idle with
  values preserved and no failure recorded.

## 5. Privacy and host contract

### 5.1 Component guarantees

- No `console.*` call in either file, at any level, including error
  paths. Validator-enforced.
- The phone number leaves the component in exactly one place: the
  `bz-order-lookup-submit` detail, the designated sensitive payload,
  documented never-log. It never appears in any other event, in
  `data-*`, `title`, `aria-label`, storage, or a host-element
  attribute written by the component. `value` attributes are
  accepted only as host prefill markup; after upgrade the component
  never updates them, and docs warn that server-rendered phone
  prefill puts the credential in page HTML. Hosts must not prefill
  the phone from storage, cookies, or URL parameters; order-number
  prefill is permitted only from the buyer's own confirmation
  navigation, never from a shared link.
- No network call, beacon, captcha script, or third-party anything.
  A host that needs a bot challenge mounts it outside the component
  and gates submit by `state`; the component renders no challenge
  slot, because an embedded third-party frame inside a credential
  form is a trust-boundary lie.
- `spellcheck="false"`, `autocapitalize`/`autocorrect` off on both
  inputs, so credentials are not sent to spelling services or
  dictionary learning where the platform honours these.
- Paste-scanned text is discarded after resolution (phone-field
  paste rules); rejected candidates do not persist in the DOM.
- Header: guest-redacted fields supplied by mistake are dropped
  before render and never written to attributes, comments, or
  accessible names (section 13). Masked phone renders only the
  host-supplied masked string; the header accepts no full phone
  number in its schema at all, for either viewer.

### 5.2 Host obligations (README and showcase API panel)

- Verify the pair server-side with constant-shape responses: same
  status code, same body shape, and timing padded so unknown-ID and
  wrong-phone are indistinguishable; dummy verification work on the
  unknown-ID path. The component cannot enforce this; the contract
  states it because generic copy over a leaky endpoint is theatre.
- Rate-limit per number, per order ID, per IP, and per device;
  exponential backoff; lockout with support route; alert on
  enumeration patterns. Never count network failures as attempts.
- Never log the submit detail, request body, or form submission;
  mask or exclude both fields in session replay and error trackers.
- Never put phone or order ID plus phone in a URL. A tracking link
  in SMS/email carries an opaque, expiring, single-order token or
  the order ID alone to this lookup — never the pair.
- Order IDs must not be trivially enumerable in sequence with the
  phone as the only secret: hosts with sequential IDs add a check
  character or random suffix, or require step-up sooner. The
  component states the requirement; ID design is the host's.
- Guest result sessions expire; the allowlist (section 13) is the
  ceiling even inside a live guest session.

## 6. Lookup states matrix

Every state is a distinct render; none falls through to a default.

| State | Trigger | Render |
|---|---|---|
| Idle pristine | `state` absent or `idle`, untouched | Section 3 anatomy, no messages |
| Idle dirty/valid | Buyer typed, formats valid | Phone valid check (format wording), submit enabled |
| Local invalid | Blur/submit with format errors | Per-field message + danger border on that field only, focus to first invalid on submit |
| Submitting | `state="submitting"` | Pending submit, readonly inputs, polite status; `slow` adds still-working line |
| Not matched | `state="not-matched"` | Generic alert (4.3), values preserved, no field invalid |
| Rate-limited | `state="rate-limited"` + `retry-at` | Warning alert + disabled-with-reason submit (4.4) |
| Locked | `state="locked"` | Danger alert + support route (4.4) |
| Network error | `state="network-error"` | Neutral alert, retry safe (4.5) |
| Offline | `offline` boolean | Disabled-with-reason submit, values kept |
| Step-up required | `state="step-up-required"` | Lock alert + send-code action (4.6) |
| Disabled | `disabled` boolean | Both fields + submit inert, reason line required (`disabled-reason`), focusable submit with reason described-by; used when host disables guest lookup entirely, with sign-in route in help row |
| Error (host) | `error` string code | Generic danger alert with catalog copy keyed by code; unknown codes render generic body, never the raw code |

Unknown `state` values render idle with no alert and fail showcase
validation: a state the component cannot name must not invent a
verdict. `rate-limited` without a valid `retry-at` is malformed and
renders network-error copy shape with support route — never an
invented retry time.

## 7. Header anatomy and geometry (exact)

DOM order is reading order is visual order. Maximum inline size
880px (matching timeline); the host centres it.

```
+----------------------------------------------------------+
| Order BZ-000000            [aggregate chip]   freshness  |  title row
| Placed Tue 23 Dec 2025, 2:15 PM - 3 parcels - 5 items    |  meta line
| [warning] 1 of 3 parcels needs attention                 |  exception banner
| A delivery attempt failed on Thu 25 Dec 2025.            |
| Next step: choose a new delivery time. [Go to parcel]    |
| Arriving Fri 26 Dec - Sat 27 Dec 2025 (2 parcels)        |  arrival line
| Paid ৳1,200 - Due on delivery ৳1,850 - Refund pending   |  money line
| ৳120                                                     |
| -------------------------------------------------------- |
| Parcel 1 of 3 - Seller name        [chip]  Due ৳1,850    |  summary rows
| 2 items - Arriving Fri 26 Dec 2025            [chevron]  |
| Parcel 2 of 3 - Seller name        [chip]                |
| 1 item - Delivered Thu 25 Dec 2025            [chevron]  |
| [primary action] [secondary action]                      |  action row
+----------------------------------------------------------+
```

### 7.1 Title and meta

- Title row: heading "Order {order-id}" 20px/700 `--bz-text`
  (24px at container 720px and above), order ID in mono stack,
  Latin digits, bidi-isolated, `overflow-wrap: anywhere` on the ID
  only. Copy button ghost variant, min-height 44px, padding 0 12px,
  `copy` icon 16px plus "Copy" word, beside the title; copy success
  swaps the word to "Copied" with no movement. Copy is suppressed
  for `viewer="guest"` only when host sets `hide-copy`; default
  shows it, because the buyer typed the ID and may need it for
  support. The ID is never in an event payload (section 17.3).
- Aggregate chip: badges-chips S geometry — pill, min-height 24px,
  padding 0 8px, icon 14px, label 12px/600, 6px icon gap, grows with
  Bangla, never truncates, non-interactive. Tone and label from the
  derivation table (section 11.3). Exactly one aggregate chip;
  money never renders as a second chip.
- Freshness at inline-end of the title row, 12px `--bz-text-muted`,
  section 14. Below container 560px the title row wraps: heading +
  chip on line one, freshness on line two. Freshness never
  truncates.
- Meta line: 13px/400 `--bz-text-muted`, margin-block-start 4px:
  "Placed [absolute Dhaka date-time] · {parcel-count} parcels ·
  {item-count} items". Counts exact, lakh-grouped, never compacted.
  Singular templates for 1 parcel / 1 item via catalog plurals.
  Placed-at absent omits that clause; counts absent omit theirs;
  the line never renders a guessed count.

### 7.2 Exception banner

Full inline width, radius 12px, padding 12px 16px, margin-block
16px 0, 1px border tone-text at 40 percent via `color-mix` with
solid `--bz-border-strong` fallback, tint fill, icon 20px at
inline-start, heading 15px/700 tone-text, body 14px/400 `--bz-text`
— identical geometry to the timeline exception banner so the two
surfaces read as one system. Content contract (section 11.2): what
happened, to how many parcels, when (absolute), money consequence
when one exists, next step or explicit waiting line, and a
"Go to parcel" anchor when the parcel anchor is supplied. Exactly
one banner renders; further exceptions are counted in its body
("1 more parcel also needs attention") and remain visible in the
summary rows.

### 7.3 Arrival and money lines

- Arrival line: no fill, `calendar` icon 18px `--bz-primary-text`,
  8px gap, text 14px/600 `--bz-text`, margin-block-start 16px.
  Forms per section 11.5. Overdue form takes warning tint fill,
  radius 12px, padding 12px 16px, `warning-triangle` 20px
  `--bz-warning-text` (timeline ETA strip treatment).
- Money line: section 12. `--bz-primary-soft` fill when due
  positive, radius 12px, padding 12px 16px, `pay-cod` icon 20px
  `--bz-primary-text` when due renders, label 13px/600, amounts
  16px/700 `--bz-text` tabular (due amount 20px/700 when it is the
  only money figure; with three ledgers all amounts 16px so no
  ledger visually swallows another — conflict C5). Prepaid/nothing-
  due form: `--bz-success-tint` fill, `check-disc` icon.
  Refund-pending present adds a warning-tint sub-row inside the same
  panel, `refund-arrow` icon 18px, never a separate banner unless
  refund-failed (then it is the exception banner).

### 7.4 Parcel summary list

- List semantics: `<ul>`, one `<li>` per parcel, host order
  preserved (the component never re-sorts parcels; host orders
  exception parcels first or by parcel number, and the banner anchor
  works either way). Divider 1px `--bz-border` between rows; list
  margin-block-start 16px.
- Row geometry: padding-block 12px, padding-inline 4px, min-block
  64px. Grid: text column minmax(0, 1fr), chip column auto, chevron
  column 20px when anchored. Row title 15px/600 `--bz-text`:
  "Parcel {n} of {total} · {seller-name}". Seller name bidi-isolated,
  grapheme-safe truncation with full name in accessible name, never
  mid-grapheme. Sub-line 13px `--bz-text-muted`, margin-block-start
  2px: "{item-count} items · {status fact}" where the fact is the
  parcel's ETA date, delivered date, failed date, or hold line —
  one fact, the most decision-relevant, exception facts first.
- Per-parcel status chip: same S geometry and tone mapping as the
  timeline chip (section 11.3 table). One chip per parcel.
- Per-parcel due: when due positive, "Due ৳1,850" 14px/700
  `--bz-text` tabular under the chip, right-aligned in LTR via
  logical end alignment. Due is a hero number at parcel scale, not
  a chip. Due absent or zero renders nothing in the row (the money
  line carries the aggregate truth; a row of zeroes is noise).
- Anchored rows are one link wrapping title + sub-line (stretched
  link pattern), `chevron-right` icon 20px `--bz-text-muted` at
  inline-end, whole row min target 64px block. Unanchored rows are
  plain list items with no chevron and no hover treatment. A row is
  never a button that expands in place; expansion is the parcel
  card's job and two expansion models on one page would diverge.
- Exception rows carry a 3px inline-start border in the tone-text
  token plus the chip and fact words: three cues, never colour
  alone. Delivered rows carry no dimming; a delivered parcel is a
  fact, not a disabled control.

### 7.5 Action row

Host-supplied closed action set (section 13.3), maximum 3, one
primary, buttons per buttons spec: primary min-height 48px,
secondary 44px, gap 12px, margin-block-start 16px, wraps to
full-width stacked below container 400px. Disabled actions render
focusable with required reason under the button, 13px muted,
`aria-describedby`. Destructive actions (cancel order) are
danger-tint secondary, never primary.

## 8. Wide and narrow layout

Mobile first, container-driven; thresholds from the spacing
allowlist only.

- Below 360px: title wraps, chip under heading, money amounts wrap
  below labels, action buttons full-width stacked, summary row chip
  moves under the sub-line (grid becomes single column) so seller
  name and chip never collide. No horizontal overflow at 280px.
- 360-559px: standard single column; freshness on its own line;
  summary rows two-column (text + chip/due).
- 560-719px: freshness inline in title row; arrival and money lines
  may sit side by side only when both are single-figure forms;
  three-ledger money always full width.
- 720px and above: heading 24px; summary rows gain a third column
  180px at inline-end for the status fact date, end-aligned,
  mirroring the timeline timestamp column; max inline 880px.
- Safe-area: component adds no page padding; host gutters apply.
  The header is never sticky; a host that wants a sticky aggregate
  composes the chip alone in its own chrome.
- Print: title, chip words, banner, arrival, money, summary rows
  print; copy button, chevrons, action row do not; tint fills print
  as borders plus words (forced-colors treatment, section 18.2).

## 9. Header states matrix

| State | Trigger | Render |
|---|---|---|
| Ready single parcel | 1 valid parcel | Aggregate equals parcel truth, wording singular, summary list still renders (one row) so guest and signed-in layouts match |
| Ready multi-parcel | 2+ valid parcels | Sections 7, 11, 12 derivation |
| Exception-bearing | Any exception parcel | Banner first (7.2), aggregate chip exception tone |
| All delivered | Every parcel delivered, no open return/refund | Success chip "Delivered", terminal arrival line with latest delivered date, money settled form |
| All cancelled | Every parcel cancelled | Danger chip "Cancelled", banner with money consequence, no arrival line, no due hero |
| Mixed terminal | Delivered + cancelled mix | Headline states both counts (11.3), never plain "Delivered" |
| Return/refund open | Any return/refund status non-terminal | Aggregate names it (11.3); delivery facts remain visible |
| Unknown parcel status | Any parcel status unknown | That row unavailable (dashed chip), aggregate unavailable-bearing (11.4) |
| Stale / offline | Section 14 | Freshness slot treatment, data last-known |
| Loading | `loading` present | Skeleton (15.1) |
| Unavailable | No parcels data / no viewer | Section 15.2, no chip claiming placed |
| Error | Malformed data / `error` code | Section 15.3, no partial aggregate |
| Readonly | `readonly` present | Identical minus action row and copy button; exceptions still banner |

## 10. Aggregate derivation inputs

Per parcel, the header consumes: `parcel-id`, `seller-name`,
`status`, `status-at`, `return-status`, `refund-status`,
`item-count`, `eta-earliest`, `eta-latest`, `eta-updated-at`,
`delivered-at`, `attempt-failed-at`, `hold-reason`, money fields
(section 12.1), `updated-at`, `last-checked-at`, `href` (anchor,
allowlisted). Every field except identity and status is optional;
each absence removes exactly its claim. Duplicate parcel IDs,
negative counts, money violations, naive datetimes, and unknown
enum values are malformed (15.3), with the single exception of
unknown status, which is unavailable (11.4) because courier feeds
add statuses faster than libraries ship.

## 11. Aggregate honesty algorithm

### 11.1 Parcel classification

Each parcel classifies into exactly one bucket, highest first:

1. `exception` — `delivery-failed`, `on-hold`, `return-rejected`,
   `refund-failed`.
2. `cancelled` — delivery `cancelled` (and no open refund; an open
   refund on a cancelled parcel classifies `refund-open` for money
   visibility, with cancellation stated in the row fact).
3. `refund-open` — `refund-pending`, `refund-approved`,
   `refund-sent`.
4. `return-open` — `return-requested`, `return-approved`,
   `return-handed-over`, `return-received`, `return-inspected`.
5. `delivered` — `delivered` with no open return/refund.
6. `out-for-delivery` — `out-for-delivery`.
7. `in-transit` — `handed-to-courier`, `in-transit`.
8. `preparing` — `confirmed`, `packed`, `label-created`.
9. `placed` — `placed`.
10. `unavailable` — unknown status.

`label-created` is preparing, never in-transit: a printed label has
not moved, and the aggregate must not say "shipped" for it. The word
"Shipped" is banned from aggregate copy entirely; the honest words
are "Handed to courier" and "In transit".

### 11.2 Exception priority

Banner priority across parcels follows the timeline order:
cancelled-with-open-money, delivery-failed, on-hold, refund-failed,
return-rejected, overdue (arrival line form, not banner, unless it
is the only exception). The banner names the highest-priority
exception parcel, counts all exception parcels ("1 of 3 parcels
needs attention"), states the recorded reason in neutral words
(timeline reason vocabularies), the money consequence, and the next
step or waiting line. A banner without a next-step or waiting line
is a spec breach. Lower-priority exceptions remain in summary rows
with exception borders; nothing is disclosure-hidden.

### 11.3 Headline and chip derivation (closed table)

First matching row wins. `{n}`/`{total}` are exact counts; templates
are whole catalog strings with named placeholders.

| Condition | Chip label / tone / icon | Headline template |
|---|---|---|
| Any unavailable parcel | "Status incomplete" / neutral dashed / none | "Status is not available for {n} of {total} parcels." |
| Any exception | "Needs attention" / danger or warning per top exception / `warning-triangle` or `clock` for hold-only | "{n} of {total} parcels needs attention." (plural template when n > 1) |
| All cancelled | "Cancelled" / danger / `error-cross` | "This order was cancelled." |
| Some cancelled, rest delivered | "Partly cancelled" / warning / `warning-triangle` | "{d} of {total} parcels delivered, {c} cancelled." |
| Some cancelled, rest in progress | "Partly cancelled" / warning / `warning-triangle` | "{c} of {total} parcels cancelled. The rest are on the way." only when every remaining parcel is in-transit or later; otherwise "...still being prepared" wording per slowest remaining bucket |
| Any refund-open, all else terminal | "Refund pending" / warning / `refund-arrow` | "Refund pending for {n} of {total} parcels." |
| Any return-open, all else terminal | "Return in progress" / neutral / `return-arrow` | "Return in progress for {n} of {total} parcels." |
| All delivered | "Delivered" / success / `check` | "All {total} parcels delivered." Single parcel: "Delivered." |
| Some delivered, rest in progress | "Partly delivered" / primary-soft / `package-check` | "{d} of {total} parcels delivered." |
| Any out-for-delivery | "Out for delivery" / primary-soft / `truck` | "{n} of {total} parcels out for delivery today." only when status-at date is host-`now` Dhaka date; otherwise without "today" |
| All in-transit or later | "In transit" / primary-soft / `truck` | "All {total} parcels are in transit." |
| Some in-transit, rest preparing/placed | "Partly on the way" / primary-soft / `truck` | "{n} of {total} parcels handed to the courier." |
| Any preparing | "Preparing" / neutral / `box` | "Your parcels are being prepared." Single: "Being prepared." |
| All placed | "Order placed" / neutral / `receipt` | "Order placed. Sellers have not confirmed yet." only when no parcel is confirmed; the second sentence is a fact of the bucket, not a promise |

Rules: the chip label is a summary, the headline is the claim, and
both derive from the same row so they cannot disagree. "Delivered"
chip requires every parcel delivered with no open return/refund.
"Out for delivery" requires at least one such parcel and no
exception/unavailable parcel above it in the table. Refund/return
rows sit below exception and cancelled rows because money owed on a
cancelled order outranks a routine return, and above delivered
because an open refund on a delivered order is the buyer's live
question.

### 11.4 Unavailable-bearing aggregate

One unknown-status parcel makes the aggregate "Status incomplete"
even if another parcel failed: the header cannot rank an unknown
against a known exception, and claiming "needs attention" as the
whole truth while a parcel's state is unknown understates. The
exception banner still renders for the known exception below the
headline; unavailable outranks in headline/chip, not in banner
suppression. Money aggregates suppress (12.3) when any parcel is
unavailable, because its ledger is unknown.

### 11.5 Arrival line derivation

- Consider non-terminal parcels (not delivered/cancelled) with a
  valid ETA pair. No such parcel: no arrival line, except all-
  delivered terminal form "Delivered [latest delivered date]" and
  partly-delivered form naming remaining parcels.
- Single ETA-bearing parcel: "Arriving [date]" or "Arriving
  [earliest] – [latest]" absolute Dhaka dates, plus updated line
  "Estimate updated [absolute]" when `eta-updated-at` supplied.
- Multiple: range is earliest `eta-earliest` to latest `eta-latest`
  across parcels, labelled with the count: "Arriving [earliest] –
  [latest] · {n} parcels". Per-parcel dates remain in summary rows;
  the header range is a span of facts, never an average and never
  presented as one parcel's promise.
- Any non-terminal parcel missing ETA: line appends "· arrival not
  estimated yet for {m} parcels". A range covering only some
  parcels without that clause is a lie by omission.
- Overdue: host `now` past a parcel's `eta-latest` and parcel
  non-terminal and not exception: arrival line takes overdue form
  naming the count and the missed date ("{n} parcels are later than
  estimated. Latest estimate was [date]."). Exception parcels are
  excluded; their banner already owns the story.
- "Arriving today" renders only when host `now` Dhaka date equals
  the ETA date (single) or falls inside the range with at least one
  parcel out-for-delivery, and always beside the absolute date:
  "Arriving today, Fri 26 Dec 2025". No countdown, no "soon".

## 12. Money aggregate

### 12.1 Inputs (integer poisha)

Per parcel: `paid-poisha`, `advance-poisha`,
`due-on-delivery-poisha`, `collected-poisha`,
`refund-pending-poisha`, `total-poisha`, plus order-level host
totals `paid-total-poisha`, `due-total-poisha`,
`refund-pending-total-poisha`, and `currency="BDT"` required with
any money field; other currencies are malformed. All amounts are
non-negative integers; floats, negatives, and numeric strings are
malformed. Legacy taka floats are not accepted here: this is a new
component with no legacy, so the one-cycle float tolerance from the
price grammar does not apply (conflict C6).

### 12.2 Rendering

Three named ledgers, fixed order, each rendered only when known:

- "Paid {amount}" — sum of parcel paid plus advance, labelled
  "Advance paid" instead when the whole paid sum is advance on
  undelivered parcels.
- "Due on delivery {amount}" — sum of parcel dues. The hero ledger:
  first in reading order when due positive and any parcel is
  out-for-delivery or due today, because that is the cash the buyer
  must have ready; otherwise fixed order paid, due, refund.
- "Refund pending {amount}" — warning sub-row with expected-by
  date when every refund parcel supplies one (latest date, labelled
  "by [date]"); a missing date omits the clause, never a default
  duration.

Nothing-to-pay form renders only when due sum is an explicit known
0 and paid sum is known positive: "Paid {amount} · Nothing to pay
on delivery" with success treatment. Due unknown renders
"Due amount not confirmed yet" muted line with `info-circle`, no
figure, when any parcel is COD-eligible (`payment-method` per
parcel `cod`/`mixed` or a due field present in schema); prepaid
orders with no money fields render no money line rather than an
alarming absence.

### 12.3 Verification and suppression

When host totals are supplied, parcel sums must equal them to the
poisha; any mismatch suppresses all figures and renders the
unconfirmed line plus support action when supplied (price-summary
law: figures suppressed on mismatch, never shown approximately).
When any parcel lacks a ledger figure the others have, that
ledger's aggregate suppresses and the line states the gap
("Due amount not confirmed for 1 parcel"); known subtotals are
never rendered as totals. Cancelled parcels contribute refund-
pending and paid, never due. Delivered parcels contribute collected
toward paid only when `collected-poisha` is present; delivered with
due outstanding renders due ledger with "still to pay" wording,
never silently settled.

## 13. Guest allowlist and step-up

### 13.1 Allowlist (`viewer="guest"`)

Renders: order ID, placed date, aggregate headline/chip, parcel
count, item count, per-parcel seller name, status, status dates,
ETA dates, item names and quantities when host supplies them in
summary rows' sub-line scope (names only, no prices per item),
money ledgers (paid/due/refund-pending aggregates and per-parcel
due), delivery district/upazila label when host supplies
`area-label`, masked phone string, freshness, exception reasons,
support action, reschedule/confirm-receipt intents.

Never renders for guest, even if supplied: full delivery address,
house/road/landmark, full phone, email, buyer name, rider name or
phone, payment account numbers or transaction IDs, invoice/receipt
download, per-item prices, coupon codes, seller phone, exact GPS
or map pin, internal notes. The schema accepts some of these fields
for signed-in rendering (`area-label` full form, buyer name in meta
line); guest rendering drops them before DOM construction. Fields
with no signed-in use either (full phone, account numbers) are not
in the schema at all.

### 13.2 Signed-in

Adds: buyer name in meta line, full area label, invoice action,
address-correction action where status permits (timeline
editability matrix is host policy; the header renders the action
only when host supplies it). Signed-in never adds rider phone to
the header; delivery-day contact is time-boxed and masked in its
own component.

### 13.3 Sensitive actions and OTP step-up

Closed header action keys: `contact-support`, `contact-seller`,
`reschedule`, `confirm-receipt`, `report-problem`, `cancel-order`,
`request-return`, `view-refund`, `download-invoice`,
`correct-address`, `track-another-order`. For `viewer="guest"`,
`cancel-order`, `request-return`, `download-invoice`,
`correct-address`, and any refund-destination change are step-up
actions: activating one emits `bz-order-header-step-up` with the
action key instead of `bz-order-header-action`, and the host mounts
`bz-verification-panel` before performing anything. The button
label carries a `lock` icon 16px and the accessible name appends
"verification needed", so the gate is stated before the tap, never
discovered after it. Read-only actions (support, reschedule
request, confirm receipt, report problem) never step up: friction
belongs on money and identity changes, not on asking for help.
`track-another-order` returns to lookup and clears guest session
host-side; the header emits the intent only.

## 14. Freshness, stale, offline

- Header freshness line: "Status updated [absolute]" from the
  latest parcel `updated-at`/`status-at`, and "Last checked with
  courier [absolute]" from the oldest parcel `last-checked-at` —
  newest change, weakest check, labelled as such. Zone note "All
  times Asia/Dhaka" appends at container 560px and above, own line
  below. The two facts never merge into one timestamp.
- Stale: any non-terminal parcel past its timeline threshold
  (out-for-delivery 120 minutes; delivery-failed/on-hold 720;
  handed-to-courier/in-transit 1440; placed/confirmed/packed/
  label-created 2880; terminal never stale), computed against host
  `now` from `last-checked-at` else `updated-at`. Rendering:
  `clock` icon 14px, `--bz-warning-text`, copy "Last known status —
  not checked since [absolute]. This may have changed." naming the
  stalest parcel count when more than one. Data stays visible as
  last-known; stale never blanks the header and never downgrades a
  delivered fact. Without `now`, no stale claim renders.
- `offline` boolean outranks stale: "You are offline — showing last
  known status from [absolute]". Offline and stale are labels on
  data, never error states, and never suppress the exception banner.

## 15. Loading, unavailable, error

### 15.1 Loading

`loading` presence renders a skeleton matching ready geometry:
title block 180x24px, chip block 96x24px, meta block 60 percent
width 14px, money panel block 72px tall, two summary rows 64px with
title/sub-line blocks (widths 48/36 percent). Blocks
`--bz-surface-inset` on `--bz-surface`, `aria-hidden="true"`,
container `aria-busy="true"`, one polite status "Loading order
status" outside the busy region. No shimmer sweep; opacity pulse
only where motion spec permits, static under reduced motion.
Skeleton only when host sets `loading`; never over existing data on
refresh — host keeps prior data with stale labelling (patch in
place, section 16.4). Lookup has no skeleton: its fields are the
content, and pending is section 4.2.

### 15.2 Unavailable

Absent parcels, absent viewer, or absent order identity: neutral
dashed chip "Status unavailable", body "Order status is not
available right now." plus last-checked line when supplied, support
action when supplied. No headline claim, no counts, no money, no
summary rows. This state never guesses placed and never renders the
`empty-orders` scene: unknown is not empty.

### 15.3 Error (malformed)

Malformed includes invalid JSON, schema violation, duplicate parcel
IDs, zero parcels, negative/float money, currency other than BDT,
naive or future timestamps beyond 5 minutes past `now`, unknown
action keys, href scheme outside allowlist, guest-forbidden field
types in schema-forbidden positions. Render: danger-tint banner,
`error-cross` icon, heading "Order status could not be shown", body
"The tracking information for this order is incomplete or
inconsistent. Your order itself is not affected." plus support
action when supplied. No partial aggregate, no salvaged figures.
Host `error` code renders the same surface with catalog copy;
unknown codes render the generic body. Error, unavailable, and
empty are three distinct states because buyer action differs.

## 16. Accessibility and keyboard

### 16.1 Semantics

- Lookup is a real `<form>` with real `<label for>` elements;
  submit is `type="submit"` so Enter in either field submits.
  `novalidate` on the form: validation copy is the component's
  catalog, never browser-native bubbles that cannot be localised or
  made enumeration-safe.
- Header heading is the order title at `heading-level` (2-4,
  mechanical default 2); exception banner heading is one level
  below; summary list is a `<ul>`; anchored rows are links with
  accessible names "Parcel 1 of 3, {seller}, {status words},
  {fact}" so the chip colour is never the carrier.
- Icons `aria-hidden="true"` with meaning in adjacent text, always.
  Timestamps `<time datetime>` with offset preserved. Amounts:
  accessible name spells the ledger and taka ("Due on delivery:
  1,850 taka"); the ৳ glyph is never relied on. Masked phone
  accessible name spells the mask ("Mobile number ending 678").
- One visually-hidden summary sentence precedes the summary list,
  exception-first, mirroring the headline plus money:
  "Order status: 1 of 3 parcels needs attention. A delivery attempt
  failed on Thursday 25 December 2025. Due on delivery 1,850 taka."
  It is the first thing a screen reader meets after the title.

### 16.2 Announcements

- Lookup: generic failure, rate limit, lockout, and network alerts
  announce assertively once on transition; submitting announces
  politely once; local field errors announce through the field
  message association, not a live region, and never twice.
- Header: opt-in `announce` boolean; on host data update that
  changes the aggregate bucket, one polite announcement of the new
  summary; exception transitions assertive only when
  `announce="assertive"` is explicit. No announcement on first
  render, none for identical data (no-op suppression), none for
  freshness-only changes.
- Single-announcement discipline: alert focus move and live
  announcement are alternatives, not both. Lookup alerts take focus
  (the buyer must act); header updates never take focus.

### 16.3 Keyboard and focus

Tab order equals DOM order. Lookup stops: order field, phone field,
submit, help link, support action when present. Header stops: copy
button, banner anchor, anchored summary rows in order, action row.
Every stop at least 44px block target with the double focus ring
(2px `--bz-focus-inner` + 3px `--bz-focus-ring`); inset variant
inside tinted banners. Disabled-with-reason controls remain
focusable with reason `aria-describedby`. No roving tabindex, no
arrow-key model: these are a form and a list, and inventing a grid
model would trap browse mode. Focus is never moved by header data
updates; lookup focus moves only on submit outcomes (first invalid
field, or alert heading), each exactly once.

### 16.4 Patch in place

On data change both components patch text, chips, rows, and alerts
in place: node identity for fields, submit, title, banner, money
panel, and existing summary rows is preserved; new rows append;
removed rows remove without focus loss (focus inside a removed row
moves to the list container `tabindex="-1"` with announcement when
`announce` is set). Full `innerHTML` re-render on state change is
banned (Phase 1 focus/scroll law). Typed lookup values survive
every state transition except host-confirmed success navigation.
Scroll position is never adjusted by either component.

### 16.5 Contrast and redundant encoding

All text pairs meet WCAG 2.2 AA via canonical token pairs; muted
text never carries status, money, deadline, or error alone. Every
state has at least two non-colour cues: icon shape plus word (chip,
banner, alert), dashed border plus "unavailable" word, exception
border plus chip plus fact words, lock icon plus "verification
needed" words. Greyscale at 14px must keep `check`, `truck`, `box`,
`warning-triangle`, `error-cross`, `clock`, `refund-arrow`,
`return-arrow` mutually separable (icons-status section 8).

## 17. API (Phase 1 grammar)

### 17.1 Grammar compliance

Closed attribute types only: string, boolean presence-only, enum,
int, money integer poisha, url allowlisted (`https`, `tel`,
relative), offset datetime, calendar date, json with schema. One
copied parser per type. Invalid renders unavailable/error per
sections 6/15, never 0, never a default choice. No data defaults;
only presentational/mechanical defaults permitted (`heading-level`,
`numerals` derived from locale, `order-id-min-length` floor).
Every attribute has a camelCase property; pre-upgrade property
capture applies; controlled contract: components never mutate data
attributes, host confirms every change. Lookup is form-associated
only in the sense that its internal form submits intents; it
contributes no value to an outer form, because credential fields
must not ride along in unrelated submissions. Named slots only:
lookup `help-extra` (host help text under help row), header
`support-note` (under action row); both escaped by host
responsibility, never inside alerts, banner, or summary rows.
Private internals are not API.

### 17.2 `bz-order-lookup` attributes

| Attribute | Type | Required | Notes |
|---|---|---|---|
| `state` | enum `idle`/`submitting`/`not-matched`/`rate-limited`/`locked`/`network-error`/`step-up-required` | no | Absent is idle (mechanical, not a data claim). Unknown renders idle + validator flag. |
| `slow` | boolean | no | Still-working line while submitting. |
| `retry-at` | offset datetime | with rate-limited | Absolute retry time; missing/invalid is malformed (section 6). |
| `reference` | string | no | Cause-independent support correlation ID only. |
| `masked-destination` | string | with step-up | Host-masked, last 3 shown; component never derives it. |
| `order-id-shape` | string | no | Placeholder shape; absent renders empty placeholder. |
| `order-id-min-length` | int 4-32 | no | Mechanical floor default 4. |
| `order-id-charset` | enum `alnum-hyphen`/`alnum`/`digits` | no | Host ID grammar; absent is `alnum-hyphen` mechanical default. |
| `order-id-strip-hyphens` | boolean | no | Normalisation rule. |
| `support-href` | url allowlisted | no | Help row link; needs no label override. |
| `support-action` | boolean | no | Help row emits intent instead of navigating. |
| `offline` / `disabled` | boolean | no | Section 6; `disabled` requires `disabled-reason`. |
| `disabled-reason` | string | with disabled | Rendered, described-by. |
| `error` | string code | no | Host error surface. |
| `heading-level` | int 2-4 | no | Mechanical default 2. |
| `locale` / `numerals` | string / enum `latn`/`beng` | no | Section 18.3. |

Properties: `strings` (catalog overriding defaults per key: heading,
intro, labels, hints, privacy line, alert templates with named
placeholders `{time}`, `{reference}`, `{destination}`; missing
placeholder falls back to built-in template for that key only).
No `value` property for the phone exists on the public API: the
pair leaves only through the submit event, so host code cannot
casually read the credential into state, logs, or analytics.
Order-number value is likewise event-only.

### 17.3 Events

Literal names, `bubbles: true, composed: true`, identity first
where an identity exists:

- `bz-order-lookup-submit` — detail `{ orderId, phone }`, phone
  canonical E.164, orderId normalised. **Sensitive payload:
  never log detail, never forward to analytics.** Cancelable: host
  may veto (bot challenge, offline queue) by `preventDefault`, in
  which case it must set `state` to explain; a veto with no state
  change is a host defect the showcase validator flags. Fired once
  per deliberate activation; suppressed while submitting, disabled,
  offline, rate-limited, or locked.
- `bz-order-lookup-step-up` — detail `{}`. No identity: the host
  already holds the pair from submit. Not cancelable.
- `bz-order-lookup-support` — detail `{}`. Help-row intent when
  `support-action` set. Not cancelable.
- `bz-order-header-action` — detail `{ entityId, actionKey }`.
  Link actions (href supplied) fire nothing; navigation is the
  intent. Not cancelable; host confirms by data update. Money
  amounts and phone never appear in payloads.
- `bz-order-header-step-up` — detail `{ entityId, actionKey }` for
  guest sensitive actions (13.3). Not cancelable.
- `bz-order-header-copy` / `bz-order-header-copy-failed` — detail
  `{ entityId }`; the order ID text itself is never in detail (log
  hygiene, timeline tracking-copy precedent).
- No status-change, ready, or loaded events: components do not
  announce their own data back as facts.

### 17.4 `bz-order-status-header` attributes and data

Scalar attributes: `entity-id` (string, required; order ID),
`viewer` (enum `guest`/`signed-in`, required, no default),
`placed-at` (offset datetime), `now` (offset datetime, host clock),
`offline`, `loading`, `readonly` (booleans), `error` (string code),
`announce` (enum `polite`/`assertive`), `heading-level` (int 2-4,
default 2), `locale`, `numerals`, `area-label` (string; guest
renders district/upazila form only as supplied — host supplies the
guest-safe string, component truncates nothing), `masked-phone`
(string, host-masked), `buyer-name` (string, signed-in only),
`hide-copy` (boolean), money totals (section 12.1, money int),
`currency` (enum `BDT` with money).

Structured properties (also JSON attributes, identical schema):
`parcels` (array, section 10 fields; empty array is malformed per
15.3, honoured as supplied data and never replaced with defaults),
`actions` (array of `{ key, href?, disabled?, disabledReason? }`
from the closed set in 13.3, maximum 3, one primary implied by
first non-destructive host order), `strings` (catalog: headline
templates, chip labels, banner templates, money labels, freshness
templates, summary templates with placeholders `{count}`,
`{total}`, `{date}`, `{time}`, `{amount}`, `{seller}`).

### 17.5 Migration

Both are new components; nothing migrates. Hosts with a bespoke
tracking form replace it wholesale; there is no alias shim. The
showcase gains a Patterns recipe composing lookup, header, parcel
cards with timelines, and the orders empty state, with fictional-
data disclosure and disclosed fictional order IDs.

## 18. Dark, forced-colors, reduced motion, Bangla, RTL

### 18.1 Dark mode

Token pairs only; no component-local hex. Standalone dark defaults
via alias block with dark media-query override; precedence theme
attribute, host tokens, OS. Lookup card `--bz-surface` on host
`--bz-bg`; header on host card surface; alerts/banners/money panel
are tint surfaces, not raised; no shadow in either component.
Semantic tints use dark recipes; family lightness rank identical
to light so exception priority survives theme change. Input
background `--bz-surface` with `color-scheme` set so native
controls and scrollbars follow.

### 18.2 Forced colors

Closed system-colour vocabulary: text `CanvasText`, surfaces
`Canvas`, card/alert/banner borders `CanvasText` 1px (tint fills
removed), chip borders `CanvasText` 1px (dashed stays dashed),
exception row border `CanvasText` 3px, links `LinkText` underlined,
focus `Highlight` outline per focus spec, disabled-with-reason text
`GrayText` with reason words intact, `forced-color-adjust: none`
banned. Every state remains separable with colour removed entirely;
the generic-failure alert and network alert differ by icon shape
and heading words, not tint.

### 18.3 Bangla, numerals, RTL

Locale resolution: `locale` attribute, ancestor `lang`, document
`lang`, English. Every string from the catalog with whole-template
placeholders; no fragment concatenation, no literals outside
defaults tables. Bangla defaults ship for headings, labels, hints,
alerts, headlines, chip labels, and templates; host overrides per
key. Machine-guessed Bangla is a defect; catalog requires Bangla-
speaker review before shipping (empty-state precedent).

Numerals: Bengali digits for prose counts and dates when locale is
Bangla and `numerals` is unset or `beng`; Latin digits always for
order IDs, phone numbers, money amounts, and masked destinations,
under every setting. Dates in Bangla use Bengali month/weekday
names from catalog on the Dhaka calendar. Bangla line-heights per
typography table (labels 1.6, body 1.65-1.7), no letter-spacing on
Bangla or Arabic script, no uppercase transform (eyebrow weight
carries emphasis). Plurals via `Intl.PluralRules` categories in
templates; parcel/item counts never render with English plural
logic in Bangla.

RTL: logical properties everywhere. Lookup fields are LTR islands
(`dir="ltr"` on control shells) because order IDs and phone numbers
are LTR data; labels, hints, alerts follow document direction.
Header summary chevron `chevron-right` flips; `truck` and
`return-arrow` flip; `receipt`, `lock`, `copy`, `box`,
`package-check`, `check`, `clock`, `calendar`, `warning-triangle`,
`error-cross`, `info-circle`, `refund-arrow`, `pay-cod` keep.
Bidi isolation wraps every amount, date-time, order ID, seller
name, area label, and masked phone. Date ranges use catalog
templates so range direction follows locale, never string reversal.

### 18.4 Reduced motion

Permitted motions, both optional with end-state parity: alert/banner
entrance opacity 0 to 1 over `--bz-motion-duration-fast` (120ms)
when a state first appears on update (never on first render), and
copy-button word swap with no movement. Under
`prefers-reduced-motion: reduce` both are instant. No pulse, no
shimmer, no shake on failure (a shaking credential form is both an
accessibility failure and a blame signal), no animated countdown.
Duration tokens collapse per motion spec; transform/opacity
allowlist holds.

## 19. Showcase fixtures

Fictional-data disclosure on the showcase page; exact arithmetic;
absolute dates relative to a stated fixture `now`; disclosed
fictional order IDs with reserved prefix. Minimum set, each
labelled with the state it proves:

1. Lookup idle, Bangla locale (Bengali prose, Latin ID/phone),
   RTL fixture (fields LTR islands, labels RTL).
2. Lookup local invalid: short order ID, landline phone, 096
   number, Bengali-digit phone accepted and folded.
3. Lookup submitting + slow; not-matched generic alert; the same
   fixture rendered for wrong-ID and wrong-phone host verdicts with
   byte-identical DOM asserted.
4. Rate-limited with retry time; locked with support route;
   network-error; offline; step-up-required with masked destination.
5. Header single parcel in transit, COD due, advance paid, ETA
   range, guest viewer (allowlist visible, address absent).
6. Header three parcels: one delivered, one out-for-delivery, one
   delivery-failed — exception banner, partly-delivered counts,
   three money ledgers verifying to the poisha.
7. All delivered; all cancelled with refund pending; mixed
   delivered/cancelled; label-created only (preparing, never
   shipped wording).
8. Refund-open on delivered order; return-open; refund-failed
   banner; unknown-status parcel (status incomplete, money
   suppressed).
9. Overdue arrival line; stale header; offline header; loading
   skeleton; unavailable; malformed parcels error; readonly
   confirmation form.
10. Signed-in header with buyer name, full area label, invoice
    action; guest header with same data supplied and allowlist
    dropping verified in DOM.
11. Dark fixture, forced-colors fixture note, reduced-motion note,
    280px container fixture for both components.

## 20. Acceptance checks (measurable)

Applier and validator checks; each pass/fail on the exact commit.

1. Grep: zero emoji codepoints, zero hex literals outside alias
   blocks, zero `--bz-p-*` references, zero `console.` calls, zero
   banned copy ("order not found", "wrong number", "no order with
   this", "suspicious activity", "arriving soon", "shipped" as
   aggregate label, "easy returns", percentage-complete) in
   components and fixtures. Privacy-line catalog key present.
2. Enumeration identity: not-matched fixtures for unknown-ID,
   wrong-phone, and non-guest-visible verdicts produce identical
   DOM serialisation, identical accessible names, identical focus
   target, and no `aria-invalid` on either field. Asserted by DOM
   comparison, not screenshot.
3. Local validation vectors: phone-field regression vectors pass
   against lookup; order-ID normalisation vectors (spaces, case,
   Bengali digits, hyphens both modes) emit exact normalised
   values; submit event fires once per activation, zero times
   while submitting/disabled/offline/rate-limited/locked; payload
   contains canonical phone and normalised ID and nothing else.
4. Privacy: phone string absent from DOM attributes, storage,
   other event payloads, and accessible names after typing and
   after every state transition (searched literally); guest header
   DOM contains none of the section 13.1 never-render values when
   supplied in data; header schema rejects full-phone field.
5. Aggregate truth table: every section 11.3 row has a fixture
   whose chip label, headline, and summary sentence match exactly;
   delivered chip absent when any parcel is non-delivered,
   cancelled, return-open, refund-open, exception, or unavailable;
   label-created-only fixture contains no "shipped"/"in transit"
   wording; exception fixture banner precedes arrival line in DOM
   order with next-step line present.
6. Money: three ledgers render separately, sums verify to the
   poisha at lakh grouping (৳1,25,000), two decimals only on
   non-zero poisha remainder; host-total mismatch suppresses all
   figures; one parcel missing due suppresses due aggregate with
   gap line; refund never netted (fixture due and refund both
   render full); explicit zero due plus paid renders nothing-to-
   pay; unknown due renders no figure.
7. Arrival: single, range, multi-parcel span with count, missing-
   ETA clause, overdue, arriving-today with absolute date, and
   terminal forms render exact strings for fixture `now`; no
   relative-only string anywhere.
8. Freshness: stale renders past each timeline threshold and not
   before, from oldest last-checked; offline outranks stale;
   all-terminal header never stale; no `now` renders no stale or
   today claim.
9. Geometry: lookup card max 520px, controls 52px, submit 52px,
   adornment reservation 61px, header max 880px, chip min-height
   24px, summary row min-block 64px, targets at least 44px
   (48 primary), measured at containers 280, 320, 390, 560, 720,
   1024 with no horizontal overflow and no truncated chip, amount,
   freshness, or alert text in English and Bangla fixtures.
10. Accessibility: axe clean on all section 19 fixtures; tab order
    equals DOM order with visible double ring; lookup alerts take
    focus once and announce once; header announce fires once per
    bucket change, never on mount, never for identical data;
    summary sentence exception-first and exact; anchored row names
    carry seller, status words, and fact.
11. Dark, forced-colors, reduced-motion: token pairs only;
    forced-colors emulation keeps every state separable (screenshot
    plus word check); reduced-motion shows no animation and
    identical end state; greyscale keeps chip icons separable at
    14px.
12. Bangla/RTL: Bangla line-heights, Bengali prose digits, Latin
    ID/phone/money, no letter-spacing; RTL chevron/truck/
    return-arrow flipped, lock/receipt/copy unflipped, amounts and
    dates bidi-isolated with no visual reordering; lookup control
    shells remain LTR islands.
13. Performance: each file within the 4.5KB gzip data-component
    tier (icon bodies for named keys only; lookup additionally
    carries the phone normalise core inside the same tier or the
    overage is reported, never hidden); no fetch, no timers, no
    observers beyond container-query CSS; patch-in-place update of
    one parcel mutates only affected rows (MutationObserver count
    asserted); typed lookup values survive all state patches
    (node identity check).
14. Step-up: guest sensitive actions emit step-up event and never
    the action event; lock icon plus "verification needed" in
    accessible name; read-only guest actions emit action event
    directly; signed-in sensitive actions emit action event.

## 21. Conflicts and the side taken

- C1. Compose `bz-phone-field` as a child versus replicate its
  pattern internally. Side taken: replicate (canonical field
  pattern plus normalise core, shared test vectors), per the
  single-file zero-dependency law and the address-form precedent.
  Cost: duplicated normalise code, policed by shared vectors in
  both files' acceptance checks. A runtime dependency would break
  standalone use of the lookup on a bare tracking page.
- C2. Phone-field purposes are a closed set without `lookup`.
  Side taken: this spec's field behaves as a new purpose `lookup`
  (BD mobile only, autocomplete `tel-national`, masked later,
  enumeration-generic host results) and requests seat 85/97 ratify
  adding it to the phone-field matrix; until ratified, appliers
  implement the behaviour here and do not label the field with
  delivery copy ("the rider will call this number" would be false
  on a lookup form).
- C3. Attempts-remaining display: helpfulness versus attacker
  telemetry. Side taken: never render. The honest buyer needs the
  retry time and support route; the remaining count only calibrates
  an attacker's pacing. OTP spec section 16.7 leans the same way.
- C4. Aggregate supplied by host versus derived in component.
  Side taken: derived. A host-supplied aggregate label is exactly
  how "Delivered" ends up on a half-failed order; derivation from
  parcel facts makes the lie unrepresentable. Cost: hosts cannot
  localise beyond the catalog templates, accepted.
- C5. Due amount hero size with three ledgers: price-summary due
  hero (20-24px) versus equal ledgers. Side taken: due is hero
  only when it is the sole figure or the buyer must pay today;
  with three ledgers all amounts are 16px/700 so refund-pending is
  not visually demoted below due. The parcel-level due hero lives
  in the parcel card/timeline, where it belongs.
- C6. Legacy taka floats: price grammar tolerates them for one
  cycle on existing components. Side taken: rejected here. New
  components start on integer poisha only; importing the tolerance
  would import the rounding disputes with it.
- C7. Order-number prefill from tracking links: convenience versus
  enumeration. Side taken: prefill only from the buyer's own
  confirmation navigation; shared/SMS links carry opaque tokens or
  land on an empty lookup. A prefilled ID in a forwarded link hands
  half the credential to whoever holds the link.
- C8. Unknown parcel status: error versus unavailable. Side taken:
  unavailable-bearing aggregate (11.4), following the timeline.
  Courier feeds add statuses faster than libraries ship; erroring
  the whole header for one new status hides known exceptions,
  while unavailable wording states the gap honestly.
- C9. Summary rows expandable versus anchor links. Side taken:
  anchors to parcel cards. Two expansion models (header rows and
  parcel cards) on one page would diverge in state and focus
  behaviour; the header summarises and points, the card details.
- C10. Generic failure focus: alert heading versus staying on
  submit. Side taken: focus to alert heading once. The buyer must
  read the verdict before retrying, and screen-reader users need
  the announcement tied to a place; error-summary law (focus to
  summary) supports it. Field-level focus would falsely imply
  which factor failed.
- C11. Guest item names visible versus hidden. Side taken: names
  and quantities visible, per-item prices hidden. The buyer proving
  both factors already knows what they bought; names confirm "this
  is my order" (the lookup's purpose), while itemised prices are
  invoice data that steps up. Seat 97 may tighten; loosening
  requires a design decision, not host data.
