# BazaarUI — Quantity stepper

Seat 43, Phase 2 (designer). Design spec only; no product code.
Component: `bz-quantity-stepper` (existing, reworked). It is the one
quantity control for three surfaces: product detail buy box, cart line
(drawer and cart page), and the added state of a standard product card.
Sources: `docs/redesign/research-integration.md` (quantity-stepper
directive, stock honesty, event grammar, keyboard inventory, screen
reader rules), `docs/redesign/design-integration.md` (binding rulings),
and the foundation specs `inputs.md`, `buttons.md`,
`spacing-layout.md`, `icons-core-actions.md` (keys `plus`, `minus`,
`trash`), `typography.md`, `focus-forced-colors.md`, `motion.md`,
`radius-shadow-elevation.md`. Canonical colour values live only in
`colour-light.md` / `colour-dark-cvd.md`; this spec names tokens and
never restates a hex value. Every glyph is a custom icon referenced by
key; zero emoji anywhere, including copy templates and showcase data.

## 0. Laws this spec implements (non-negotiable)

1. **Honesty law is structural.** A bound, a stock cap, a minimum, or a
   reason renders only from host data that states it. The legacy
   defaults are deleted: no default value 1, no default maximum 99, no
   silent in-stock cap, no invented limit reason. Absent data renders
   the specified absent state (section 9); it never renders a plausible
   substitute.
2. **No silent clamp, snap, or correction.** A quantity the host
   supplied outside the bounds, an entry beyond a bound, and an
   off-grid entry are stated as what they are, with the bound and the
   binding reason named. The component never quietly changes a number
   that changes money.
3. **Controlled, with a pending state.** The committed value is
   host-owned. A user action emits a request event; the host either
   echoes the value back (commit), or synchronously marks the request
   pending while it confirms with a server (section 7). If the host
   does neither, the paint reverts at the end of dispatch. The
   component never commits a quantity, a stock claim, or a removal of
   its own.
4. **Pending is never presented as confirmed.** A requested-but-
   unconfirmed quantity carries a visible pending treatment and
   `aria-busy` until the host confirms or rejects it. Host totals
   beside a pending stepper must not present the pending quantity as
   settled money (host contract, section 7.4).
5. **Zero means removal only where the host said so, and removal is
   undoable.** Decrementing to zero is a remove request in cart and
   card contexts that opt in, never in detail, and never past a
   minimum above 1. The host answers removal with an undo affordance
   (8–10s), not a confirmation dialog (section 6).
6. **Limit buttons explain themselves.** A minus or plus button at its
   bound stays focusable with `aria-disabled` and a reason in text,
   visible where the surface has room and always in the accessible
   description and the live announcement. A dead button with no reason
   is a defect.
7. **Direct entry is number-as-text.** The value is an editable
   `type="text"` input with `inputmode="numeric"`, never
   `type="number"` (inputs law): no spinner arrows, no scroll-wheel
   mutation, no exponent syntax, no locale decimal surprises.
8. **Patch in place.** Value, bound, pending, and message patches
   update nodes in place and preserve focus, caret, and scroll. No
   full re-render on state change; focus is never lost to body by the
   component's own doing.
9. **Colour is never the only signal.** At-limit, pending, invalid,
   remove-armed, and unavailable each pair colour with icon shape,
   border style or weight, or words. Any one channel may be removed
   by forced-colors mode without losing the state.
10. **Integer counts only.** This component steps whole units. Pack
    and minimum-order quantities are integer grids (section 4).
    Fractional weight or length entry is a different control owned by
    the unit-pricing work; this component never accepts a decimal and
    never rounds one into a count.

## 1. Component boundary

| Piece | Owner | Notes |
|---|---|---|
| Value, min, max, step, limit reasons, stock truth | Host | Host data is the only source of quantity facts; the resolved variant is the single source for quantity max |
| Bound derivation (effective grid cap, at-min/at-max) | Component | Pure function of host inputs (section 4) |
| Rendering, entry parsing, digit folding, announcements | Component | Sections 5, 8, 11 |
| Confirmation, rejection, stock re-check, cart mutation | Host | Via the pending contract (section 7) |
| Removal execution and undo toast | Host | Component emits the remove request only (section 6) |
| Line totals, subtotals, savings | Host surfaces | The stepper never computes or formats money |
| Stock statement ("Only 3 left") as a claim | Stock surface | The stepper's limit hint names the binding cap; it is not a second stock badge (section 5.3) |

Boundary rules:

- The component never fetches, caches, stores, decrements or pools
  stock, or reads the client clock. Freshness of a stock cap is the
  host's claim; a stale cap is re-issued by the host as new `max`
  data, and section 9.3 governs what renders when it drops below the
  committed value.
- One stepper controls one line: one product, one variant, one
  seller, one fulfilment node. `entity-id` carries that line identity
  into every event. Two steppers never share a value by component
  magic; a host that mirrors detail and drawer quantities does so by
  setting both from one host state.
- The stepper is not an add-to-cart button and not a variant picker.
  On a card it appears only after a confirmed add (section 3.3); in
  detail it sits beside the host's buy/add actions and never enables
  or disables them itself — it reports state, the host decides.

## 2. Anatomy

DOM order is reading order is visual order: decrement button, value
input, increment button, then the hint/message row. Nothing is
visually reordered away from DOM order. In RTL the row follows logical
direction, so decrement sits at inline-start in both directions
(section 13.4); the icons themselves never flip.

```
[visible label row, detail only: "Quantity"        unit / limit note]
+----------+--------------+----------+
|  minus   |    value     |   plus   |    one pill track, one frame
+----------+--------------+----------+
[hint / message row, conditional]
```

- **Frame (the track).** One pill (`--bz-radius-pill`), 1.5px solid
  `--bz-border-strong`, background `--bz-surface`, elevation 0 always
  (radius/shadow spec: list and control surfaces carry no shadow).
  The frame is the field: input focus rings the frame, buttons ring
  themselves inset (section 11.5). Overflow is visible; a host
  ancestor that clips must leave 6px clearance on every side so the
  focus footprint is never cut.
- **Segment dividers.** 1px `--bz-border` rules between button and
  input segments, full frame height. Decorative; they carry no state.
- **Decrement / increment buttons.** Native
  `<button type="button">`, icon-only under the buttons spec
  allowlist (quantity plus/minus, remove trash), keys `minus` /
  `plus` / `trash` from the canonical registry, `aria-hidden`,
  `focusable="false"`. Transparent fill at rest so the track reads as
  one control; hover and active fills per section 8. The button's
  outer corners follow the pill; its inner corners are square. There
  is no visible text label; the accessible name template is mandatory
  (section 11.3) and a tooltip repeating the name is permitted on fine
  pointers, never required and never the only place the name exists.
- **Value input.** `type="text"`, `inputmode="numeric"`,
  `autocomplete="off"`, `autocorrect="off"`, `autocapitalize="off"`,
  `spellcheck="false"`, `enterkeyhint="done"`, centred text,
  background `--bz-surface-inset` so the editable segment reads as an
  entry surface inside the track, no border of its own. Text is 16px
  weight 600 tabular (section 3.1, conflict C1). The input is a real
  text field in every size, including card: a read-only count that
  looks like this control but cannot be typed in is banned, because
  buyers learn the gesture once and use it everywhere.
- **Unit suffix (detail only, optional).** Host `unit-label` text
  (for example "pcs", "pack") rendered inside the input segment after
  the value, 13px `--bz-text-muted`, separated by `--bz-space-2`
  (4px). It is presentational text, `aria-hidden`, and its fact is in
  the input's accessible name. It never appears in card or cart
  sizes, where the line name already carries the unit.
- **Visible label row (detail only).** "Quantity" label (14px/600,
  `--bz-text`, host string) at inline-start, limit note at inline-end
  where section 5.3 places it there. Gap to frame `--bz-space-3`
  (6px). Card and cart render no visible label row; the adjacent
  product or line name is the visible context and the accessible
  names carry it (section 11.3).
- **Hint / message row.** Conditional, 6px below the frame
  (`--bz-space-3`), icon 16px plus text 14px/500 where a message
  carries an icon, hint text 13px/400 `--bz-text-muted`. One row,
  first failure wins, per inputs message discipline. Placement and
  reservation rules per size are in section 5.3; the row never
  overlaps the frame and never truncates: a long Bangla reason wraps
  to a second line and the surface grows.
- **Live region.** One visually hidden polite region per stepper,
  rendered once, mutated in place, never inside a re-rendered
  subtree. Assertive is used only for a rejected pending request
  (rollback), section 11.4.

## 3. Sizes: card, cart, detail

`size` is a presentational enum: `card` / `cart` / `detail`. It
selects geometry and hint placement only. It never selects zero
semantics, bounds, or commit behaviour; those are separate inputs
(sections 4, 6, 7), so a host cannot accidentally arm removal by
choosing a size. Default `cart` is a mechanical default (the middle
geometry), permitted under the no-data-defaults law because it states
no product fact.

| Measurement | `card` | `cart` | `detail` |
|---|---|---|---|
| Frame min-block-size | 44px | 44px | 48px |
| Button target (each) | 44 x 44px | 44 x 44px | 48 x 48px |
| Icon size | 18px | 18px | 20px |
| Input min-inline-size | 48px | 48px | 56px |
| Frame min-inline-size (total) | 136px | 136px | 152px |
| Value text | 16px / 600 | 16px / 600 | 16px / 600 |
| Visible label row | no | no | yes |
| Unit suffix | no | no | optional |
| Hint placement | below frame, at-limit only | below frame, at-limit or binding-limit | label row inline-end, else below frame |
| Hint row reserved | no | no | yes, one line, when any limit exists |

Rules:

- The 44px floor is absolute in every size, density, and container.
  Compact density never shrinks this control; a host theme value
  below 44px is clamped by the control-height tokens and must never
  be honoured by removing the clamp (spacing-layout law).
- Frame block size is `min-block-size`, never fixed `height`: 200%
  text zoom and Bangla line-height grow the frame; the buttons grow
  with it and stay square at or above their table size.
- The input segment grows with content beyond its minimum: a
  five-digit wholesale quantity widens the frame rather than
  shrinking the text or truncating the value. Growth is by content
  (`field-sizing: content` where supported, measured fallback
  otherwise), capped at the container inline size; at the cap the
  input scrolls its own text horizontally with the caret kept
  visible, and the buttons never shrink.
- **Card size exists only in the added state.** A standard product
  card shows its single add action first (quantity 1, host-owned);
  after a confirmed add, the card footer swaps the add action for
  this stepper at card size, same footer box, no height change. The
  compact card (inline size below 168px) never offers a stepper
  (spacing-layout ruling): its CTA stays a single 44px button, and
  quantity editing happens in cart or detail. A pre-add quantity
  picker on a browsing card is banned: it makes every card a form,
  breaks the card's single-action model, and invites quantity
  commitment before variant and stock are resolved.
- **Cart size** serves cart line items in drawer and page, and
  wishlist lines that carry a quantity. It sits in the line's action
  row; the host line owns removal, save-for-later, and totals.
- **Detail size** serves the buy box and sticky buy bar. In the
  sticky bar the frame keeps 48px and sits inline-start of the host
  primary action with `--bz-space-4` (8px) gap; the bar never
  compresses the stepper to fit a longer button label — the label
  wraps or the stepper moves above the bar, host's choice, stated in
  the host pattern, never a silent shrink.
- No size is a desktop-only or mobile-only variant. Pointer
  precision never lowers the floor; a desktop cart row uses the same
  44px targets as a phone drawer.

### 3.1 Value typography

Value text is 16px, weight 600, line-height 1.4, tabular numerals,
letter-spacing 0. The 16px floor is the inputs/typography form-text
law (iOS focus zoom) and wins over the typography `qty` role at
15px, which remains correct for non-editable quantity displays
elsewhere (conflict C1). Weight 600 matches the `qty` role's emphasis
and the inputs emphasised-value row. Slashed zero is never used for
quantity (typography rule: it reads as an error state in counts and
money). Lining figures only.

## 4. Bounds model: min, max, step, and which limit binds

### 4.1 Inputs

- `value`: integer, host-owned committed quantity. Required. Absent
  or invalid renders unavailable (section 9.1), never 1.
- `min`: integer, smallest committable quantity. Required, for the
  same reason: a minimum is a product fact (a minimum-order quantity
  of 1 and of 10 are different offers), so the component does not
  invent it. `min` may be 0 only in the explicit count-selector use
  (section 6.4); purchasable contexts pass at least 1.
- `max`: integer or absent. Absent means **no host-known cap**: the
  plus button stays enabled, no maximum hint renders, and the host
  may still reject a request through the pending contract. Absent
  never means 99, never means in-stock, and never renders a number.
  A host that knows a cap must pass it; hiding a known cap behind
  absent `max` so rejection surprises the buyer is a host defect the
  showcase fixtures must not model.
- `step`: positive integer, default 1. The default is mechanical
  (the definition of one increment), not a product claim. `step`
  above 1 is the pack / case-quantity grid: sold in packs of 6 is
  `min` 6, `step` 6; minimum 10 then fives is `min` 10, `step` 5.
- `min-reason`, `max-reason`: closed vocabularies naming which limit
  binds (section 4.3). Required for a reason clause to render;
  absent renders the bound number with generic wording and no
  invented why.
- `unit-label`: optional host string, detail size only (section 2).

### 4.2 The grid and effective bounds

Committable values are the grid `min + k * step` for integer
`k >= 0`, intersected with `value <= max` where `max` is present.

- **Effective maximum** is the largest grid value at or below `max`.
  If `max` is off-grid (stock 10, packs of 6, min 6: grid 6, 12;
  effective maximum 6), the plus button disables at 6 and the hint
  states the effective maximum, because 6 is what the buyer can
  actually order. The host's raw `max` is preserved in the limit
  event detail (`limit` raw, `effectiveLimit` derived) so the host
  can see its own data; the buyer is never shown a maximum they
  cannot reach. This is derivation, not silent clamp: the committable
  set is stated exactly.
- **At-min** is `value == min`; **at-max** is `value == effective
  maximum`. Both are derived, never host-asserted booleans that could
  disagree with the numbers.
- **Off-grid committed value** (host data changed under a cart line,
  for example pack size changed from 4 to 6 with 8 in cart): the
  value renders as supplied, a warning message states the new grid
  (section 9.4), minus moves to the next grid value below, plus to
  the next grid value above. The component never snaps the displayed
  number to the grid on its own.
- **Value outside bounds** renders per section 9.3. Bounds are never
  widened to fit the value and the value is never clamped to fit the
  bounds.
- **`min` above `max`**, negative bounds, non-integer bounds, or
  `step` below 1 are data errors (section 9.2): the frame renders
  the unavailable treatment with a data-error code, no buttons act,
  and no number is presented as orderable.

### 4.3 Limit-reason vocabulary (closed)

`max-reason` is one of:

| Reason | Meaning | Hint template (English default) |
|---|---|---|
| `stock` | Available-to-promise for this seller, variant, and fulfilment node caps the line | "Only {max} available" |
| `per-order` | A per-order purchase cap binds below stock | "Limit {max} per order" |
| `per-customer` | A per-customer cap over a host-stated window binds | "Limit {max} per customer" |
| `seller` | The seller's own maximum binds | "Seller limit {max}" |
| `promotion` | A promotion quantity cap binds; beyond it the offer does not apply | "Offer applies up to {max}" |

`min-reason` is one of:

| Reason | Meaning | Hint template (English default) |
|---|---|---|
| `minimum-order` | Minimum order quantity for this line | "Minimum order {min}" |
| `pack` | Sold only in pack multiples | "Sold in packs of {step}" |
| `seller` | The seller's own minimum binds | "Seller minimum {min}" |

Rules:

- The reason named is the **binding** limit: the one that produced
  `max` or `min`. If stock is 20 and the per-order cap is 5, `max`
  is 5 and `max-reason` is `per-order`; printing "Only 5 available"
  would be a false stock claim and is banned. The component cannot
  verify the host's choice; it renders exactly the reason it was
  given, and the validator checks showcase fixtures for the
  stock-reason-with-higher-stock pattern where fixture data exposes
  it.
- A `stock` reason is an exact-count claim and inherits stock
  honesty: it is the host's available-to-promise for the scoped
  offer, never pooled across sellers or variants, never decremented
  by the component. When the host's stock knowledge is unknown, the
  host passes no `max` and no reason; unknown never renders as a cap.
- Reason templates are whole host strings with named slots
  (`{min}`, `{max}`, `{step}`, `{unit}`), never concatenated
  fragments, so Bangla word order works (section 13.4). An unknown
  reason value is a data error for that field: the bound still
  applies, the reason clause does not render, and the generic bound
  wording is used. Unknown never upgrades to a guessed reason.
- `promotion` caps state the offer boundary only. Whether exceeding
  the cap is allowed at full price is host policy expressed by
  passing a higher `max` with the promotion boundary stated
  elsewhere; this component's `max` is always a hard committable cap.

### 4.4 Stepping arithmetic

- Plus requests `value + step`; minus requests `value - step`,
  except the remove-armed minus (section 6) and off-grid recovery
  (section 4.2). A request that would cross a bound is never issued
  as a change: at the bound the button is `aria-disabled` and
  activation emits the limit event instead (section 12).
- Entry requests exactly the parsed integer if it is on-grid and
  inside bounds; otherwise it is an invalid entry (section 5.2),
  never a rounded or clamped request.
- No-op suppression: requesting the committed value (entry of the
  same number, stepping that lands on the same grid value) emits
  nothing and paints nothing.

## 5. Direct entry and limit hints

### 5.1 Entry behaviour

- Focusing the input selects its whole content, by pointer or
  keyboard, so typing replaces rather than appends. The caret and
  selection use the platform treatment; no custom caret.
- Typing never commits, never validates, and never reformats.
  Grouping separators appear only in the committed display when the
  input is not being edited (section 13.4); while editing, the buyer
  sees exactly the digits they typed. Format-as-you-type that moves
  digits under the caret is banned (inputs law).
- **Enter** commits a valid changed value and keeps focus in the
  input (research keymap: Enter commits and stays focused, no blur
  to body). Enter on an unchanged value is a no-op. Enter never
  submits a surrounding form from this control; the host form's
  submit action is its own button.
- **Blur** commits a valid changed value. Blur with an empty input
  reverts to the committed value and announces the revert (research
  directive: empty reverts to previous). Empty is never zero and
  never removal.
- **Escape** reverts the typed text to the committed value, clears
  any entry error, and keeps focus in the input. Escape is consumed
  by the input only while it holds uncommitted text or an entry
  error; otherwise it propagates to the overlay stack (a drawer
  closes on Escape exactly once, research overlay law).
- ArrowUp / ArrowDown inside the input step by `step` (same request
  path as the buttons, including limit and pending rules), with
  `preventDefault` so the caret does not jump. PageUp / PageDown
  step by ten steps where the grid allows, stopping at the bound
  with the limit announcement; they never wrap. Home / End keep
  their text-field meaning (caret to start/end) and are never
  intercepted.
- Stepping with the buttons while the input holds uncommitted or
  invalid text operates on the committed value and replaces the
  input text with the requested value. The typed text is discarded
  by the buyer's own button action, never silently merged.

### 5.2 Parsing and invalid entry

Parsing folds Bengali digits, Arabic-Indic digits, and fullwidth
digits to ASCII, then requires the whole trimmed string to be ASCII
digits. Nothing else is stripped or extracted: a pasted "12 pcs",
"1,000" typed with a comma, "+5", "2.5", and "1e3" are all
`not_a_number`. Paste extraction is banned (inputs paste rule: no
silent substring surgery). Leading zeros are accepted and normalised
on commit ("007" commits 7). The emitted and committed value is
always an ASCII integer; display numerals are presentation only.

Invalid entry follows punish-late, reward-early (inputs timing):

- No error while typing in a pristine entry. Validation runs on
  Enter and on blur-with-content.
- On invalid commit attempt: the typed text stays in the input for
  correction, the committed value does not change, no change event
  fires, an invalid event fires with the structured code (section
  12), the frame takes the invalid treatment (section 8), the
  message row states the specific rule, and `aria-invalid="true"`
  plus `aria-describedby` wire the message to the input. Focus stays
  in the input on Enter; on blur the error renders and focus moves
  where the buyer sent it — the component never pulls focus back.
- Once shown, the error revalidates on every input event and clears
  the moment the text becomes a committable value (reward early);
  clearing does not commit — Enter or blur still commits.
- Error codes and copy, first failure wins:

| Code | Condition | Message template (English default) |
|---|---|---|
| `not_a_number` | Parse failure | "Enter a whole number" |
| `below_min` | Parsed below `min` (and not the remove case, section 6.3) | "Minimum is {min}" plus reason clause where supplied |
| `above_max` | Parsed above effective maximum | "Maximum is {max}" plus reason clause where supplied |
| `off_grid` | Inside bounds but not on the step grid | "Order in multiples of {step}" or pack template where `min-reason` is `pack` |

- The message names the bound and the binding reason in one whole
  template: for example `above_max` with `max-reason` `stock`
  resolves to "Only {max} available — enter {max} or less". The
  buyer is told what to do, not merely that they failed.
- Entry length is capped at 7 digits by `maxlength` (mechanical
  guard against absurd input and overflow; the largest committable
  quantity in this library's commerce is far below it). A host with
  a genuine larger grid raises it with `max-digits` (integer 1–9);
  the cap never truncates a committed value's display.

### 5.3 Limit hints: when the bound is stated before it is hit

A bound the buyer discovers only by hitting it is a small betrayal;
a bound shouted at all times is noise. Placement by size:

- **Detail:** whenever a limit exists that constrains choice —
  `min` above 1, any `step` above 1, or any present `max` — the
  binding hint is stated before interaction, in the label row at
  inline-end ("Only 3 available", "Minimum order 10", "Sold in
  packs of 6"). If both a minimum and a maximum constrain, the
  maximum hint takes the label row and the minimum hint takes the
  hint row below the frame; both are stated, neither is dropped.
  The hint row space is reserved (one line) whenever any limit
  exists, so an error or second hint never shifts the buy actions
  below.
- **Cart:** the hint row appears when the value reaches a bound, or
  when a bound is within one step, stating the binding reason.
  Away from bounds, a cart line with a routine `min` 1 and no `max`
  shows no hint. A cart line whose `min` is above 1 always states
  the minimum, because decrement behaviour there surprises.
- **Card:** no hint away from bounds. At a bound, a caption line
  below the frame states the binding reason in the same templates,
  full card-footer width, wrapping to two lines before it truncates
  — it never truncates. The card footer grows; neighbouring cards
  in the grid do not stretch to match (grid alignment is the card
  spec's reserved-row concern, and the added state is per-card).
- At-limit hint wording is the reason template (section 4.3), not a
  second vocabulary: the hint that warned "Only 3 available" is the
  hint that remains at 3. No scarcity escalation, no urgency copy,
  no colour change as the bound approaches. The hint is
  `--bz-text-muted` at rest and at limit alike; warning colour is
  reserved for the stock-dropped state (section 9.3), where
  something actually changed against the buyer.
- Every visible hint is wired by `aria-describedby` to the group
  controls it constrains: the maximum hint describes the plus
  button and the input; the minimum hint describes the minus button
  and the input. A hint that exists only visually is a defect.

## 6. Zero and removal semantics per context

`zero-action` is an enum: `none` (default) or `remove`. The default
is the safe mechanical choice: zero is simply below the minimum.
Hosts opt into removal explicitly per surface.

### 6.1 Detail (`zero-action` `none`, always)

Detail quantity is a pre-purchase choice; there is nothing to
remove. `min` is at least 1, minus at `min` is `aria-disabled` with
the minimum reason, typing 0 is `below_min`. A detail stepper with
`zero-action="remove"` is a host data error: the component treats it
as `none` and reports the code `zero-remove-in-detail` in the
validator-facing state, because a buy box that deletes the product
being viewed is never the buyer's intent.

### 6.2 Cart and card (`zero-action` `remove`)

- When `value == 1` and `min == 1`, the minus button becomes the
  remove button: icon key `trash`, accessible name "Remove {label}
  from cart" (card: "Remove {label} from cart" likewise; the card
  returns to its add state on host confirmation). The swap is icon
  plus name plus announcement on focus; colour does not change to
  danger — ordinary cart removal is not a destructive-dialog action
  (buttons spec: danger is never for ordinary removal from cart).
  Hover fill is `--bz-danger-tint` with `--bz-danger-text` icon as
  the one quiet danger cue, paired with the trash shape and name.
- Activating remove emits `bz-quantity-remove` (cancelable, section
  12). The component does not hide itself, zero itself, or disable
  itself optimistically. The host removes the line (or reverts the
  card to its add action) and offers undo for 8–10s with focus
  managed by the host surface: focus to the next line's stepper or
  the card's add action, undo returns focus to the restored
  stepper. If the host cancels the event or does nothing, the
  stepper remains exactly as it was.
- When `min` is above 1, minus at `min` is a limit button with the
  minimum reason, never a trash button. Removal of a
  minimum-quantity line is the host line's separate remove action;
  conflating "cannot go below 10" with "delete the line" on one
  button is banned.
- Decrementing from 2 to 1 is an ordinary change request. Only the
  1-to-remove step is removal, and it is never reached by
  press-and-hold repeat (section 10): repeat stops at 1 and the
  buyer must make a distinct tap on the trash button.

### 6.3 Typing zero

- `zero-action="remove"` and `min == 1`: entering 0 and committing
  (Enter or blur) is the same remove request as the trash button,
  with `source: "entry"`. Undo covers the accident; no confirmation
  dialog interrupts typing. The input text reverts to 1 if the host
  cancels or ignores the request.
- Otherwise 0 is `below_min` invalid entry (section 5.2), including
  in detail. Empty is never zero (section 5.1).

### 6.4 Explicit zero as a value (`min` 0, `zero-action` `none`)

Add-on counts ("gift wraps: 0") may set `min` 0. Zero is then a real
committed value, displayed as 0, minus at 0 is a limit button with
generic minimum wording, and no removal semantics attach. This use
must not appear on a purchasable product line, where 0 in a cart is
a removal the host has not modelled.

## 7. Pending host confirmation

### 7.1 The contract

Every change request carries a monotonic `seq` (per component
instance, starting at 1). In the event handler the host does exactly
one of:

1. **Commit synchronously:** set `value` to the requested value. The
   paint settles; no pending treatment ever shows. This is the
   detail-size recipe and any purely local cart.
2. **Accept asynchronously:** set `pending` and `pending-value` to
   the requested value (and `pending-seq` to the request `seq`)
   synchronously in the handler. The component enters the pending
   state (section 7.2) until the host resolves it.
3. **Veto:** do nothing. At the end of dispatch the paint reverts to
   the committed value. A veto that the buyer should understand
   (for example a confirmation step) is the host's UI to show; the
   stepper's revert alone must never be the whole explanation for a
   money-affecting refusal.

Resolution: the host sets `value` to the confirmed quantity and
clears `pending` (confirm), or clears `pending` leaving `value` at
the last committed quantity and sets `error` to a host message key
or string (reject). A resolution whose `pending-seq` does not match
the latest issued `seq` is stale and ignored for paint purposes, so
a slow earlier response cannot overwrite a newer request.

### 7.2 Pending paint

- The input shows the pending value, text `--bz-text-muted`, with a
  16px spinner arc (custom SVG, stroke 1.8, `currentColor`) in the
  input segment at inline-end, replacing the unit suffix where one
  exists. Frame geometry does not change: the spinner slot is
  reserved in the input segment whenever the host has ever set
  `pending` on this instance, and in detail size always, so first
  pending never shifts the buy box. Card and cart reserve the slot
  only in instances the host marks `confirm="async"` (section 12),
  because a purely local cart must not pay width for a spinner it
  never shows.
- `aria-busy="true"` on the group; the polite region announces the
  pending value once per settled request (section 11.4), worded as
  updating, never as done: "Updating quantity to {n}".
- Buttons and input stay operable for further stepping and entry
  (coalescing, section 7.3). The remove button is locked while any
  request is pending (`aria-disabled`, reason "Updating quantity"):
  a destructive step never rides on an unconfirmed quantity.
- No success echo, no check icon, no colour celebration on confirm:
  the value simply becomes committed text at full strength and the
  spinner leaves. Quantity confirmation is inline only; it never
  toasts (research toast law).

### 7.3 Coalescing rapid requests

While pending, further plus/minus/entry requests operate on the
pending value, update `pending-value` paint immediately, and emit
further change events with increasing `seq`. The host confirms only
the latest `seq`; intermediate confirmations are stale by
construction. Bounds apply to the pending value exactly as to a
committed one: plus at the effective maximum is a limit button even
while the request that reached it is unconfirmed, and the limit
reason is the binding reason, not "pending". Entry during pending
validates against bounds and grid as usual.

### 7.4 Rejection, rollback, and host totals

- On reject, the input reverts to the committed value in one cut
  (no animated counting back), the message row shows the host's
  rejection reason with `warning-triangle` icon and
  `--bz-warning-text`, the assertive region announces the rollback
  once ("Quantity back to {value}. {reason}"), and focus stays on
  the control the buyer last used. The rejection message persists
  until the next successful request or host clear; it does not
  auto-dismiss while the buyer may still be reading it.
- A rejection reason is mandatory host data. Rejecting with no
  reason renders the generic template "Quantity could not be
  updated" — stated, never silent — and is a showcase defect.
- Host contract: while a stepper is pending, adjacent line totals
  and subtotals either keep showing the committed money with a
  pending indicator, or show the pending money labelled as
  updating. Presenting pending money as settled, or silently
  keeping stale totals with no pending signal, are both host
  defects. The stepper exposes `pending` state for styling hooks
  (`:state(pending)` where supported, `data-state` attribute
  mirrored) so the host surface can honour this without polling.
- The component sets no timeout. A host that never resolves leaves
  a visibly pending stepper, which is the truth; a component-side
  timeout that quietly reverted or confirmed would be a fabricated
  outcome.

## 8. States

State is the cross of value position (at-min / interior / at-max /
outside bounds), confirmation (committed / pending / rejected), and
interaction (rest / hover / active / focus / entry-invalid /
disabled / readonly / unavailable). Rendering rules:

| State | Frame | Buttons | Input | Message / hint |
|---|---|---|---|---|
| Rest, interior | 1.5px `--bz-border-strong`, `--bz-surface` | transparent, icon `--bz-text` | `--bz-surface-inset`, `--bz-text` | Per section 5.3 |
| Hover (fine pointer only) | Border mixes one step toward `--bz-text` (literal alias value) | Hovered button fill `--bz-primary-soft`, icon `--bz-primary-text` | Unchanged | Unchanged |
| Active / pressed | Unchanged | Fill one step deeper (`--bz-primary-soft` darkened alias), icon `--bz-primary-text`; no scale transform inside the track | Unchanged | Unchanged |
| Input focus | Double ring on frame (section 11.5), border `--bz-focus-ring` family | Unchanged | Caret visible, content selected on entry | Unchanged |
| Button focus-visible | No frame ring (one ring at a time) | Inset double ring inside the button segment | Unchanged | Unchanged |
| At-min | Rest | Minus `aria-disabled`, icon `--bz-text-muted`, no hover fill, cursor `not-allowed` on fine pointers; trash swap instead where section 6.2 applies | Rest | Minimum hint per 5.3 |
| At-max | Rest | Plus `aria-disabled`, same treatment | Rest | Maximum hint per 5.3 |
| Pending | Rest | Operable; remove locked | Pending value, muted text, spinner slot | Updating announcement; hint unchanged |
| Rejected | Rest | Operable | Committed value restored | Warning row, section 7.4 |
| Entry-invalid | Border danger family plus inset 0.5px danger shadow (no layout shift, inputs rule) | Operable | Typed text kept, `aria-invalid` | Error row, icon `error-cross`, `--bz-danger-text` |
| Value above max | Border warning family, same inset construction | Plus `aria-disabled`; minus operable | Committed value, full strength | Warning row, section 9.3 |
| Value below min | Border warning family | Minus `aria-disabled`; plus operable | Committed value | Warning row, section 9.3 |
| Disabled (whole) | `--bz-surface-muted` fill, `--bz-border` | Native `disabled`, icon muted | Native `disabled`, muted text at 3:1 minimum | Host reason adjacent; component hint suppressed |
| Readonly | `--bz-surface-inset`, 1px `--bz-border-strong` | Not rendered; frame collapses to the value segment | Native `readonly`, selectable, full-strength text | None |
| Unavailable / data error | Dashed 1.5px `--bz-border-strong`, `--bz-surface-inset` | Not rendered | Not rendered; unavailable text in frame | Section 9 |

Rules:

- Hover styles apply only under
  `@media (hover: hover) and (pointer: fine)`. Touch never gets a
  stuck hover fill after tap. The remove button's hover is the one
  danger-tint exception (section 6.2); plus/minus hover is always
  primary-soft, never sale colour, never success green.
- Limit buttons use `aria-disabled`, never native `disabled`, so
  they stay focusable, keep their tab position as the value crosses
  the bound, and can explain themselves (conflict C4). Activating
  one by pointer, Enter, or Space emits the limit event and
  announces the reason; it never emits a change and never shakes.
- Whole-component `disabled` is native `disabled` on all three
  controls (form semantics must be real: a disabled quantity does
  not submit). A disabled stepper the buyer might expect to use
  carries a host reason beside it ("Select a size first"); silent
  dead steppers are banned. Disabled is for host gating, never for
  expressing a bound.
- `readonly` is for checkout review and order detail: the value is
  real, submits with a form, and is copyable, but no stepping is
  offered. Readonly never shows an error. It is not a way to fake a
  disabled stepper with better contrast.
- No state changes the frame's outer box except hint/message row
  appearance where section 5.3 allows growth, and input-segment
  content growth (section 3). Border emphasis is inset shadow,
  never border-width change.

## 9. Absent, invalid, and changed-under-the-buyer data

### 9.1 Unavailable (absent or invalid value or min)

The frame renders at the size's geometry with dashed border and
inset fill, containing the host unavailable string (default
"Quantity unavailable") at 14px `--bz-text-muted`, centred. No
buttons, no input, no tab stops, `role="group"` with the unavailable
text as its accessible name. It never renders 0, 1, a dash glyph as
a value, or a working-looking stepper with invented numbers. The
host surface pairs it with its own recovery (notify-me, other
sellers, remove line); the stepper offers no dead action.

### 9.2 Data error

`min` above `max`, negative or non-integer bounds, `step` below 1,
unknown `size` or `zero-action` value, or `zero-action="remove"`
with `min` above 1 render the unavailable treatment and expose a
structured code (`min-above-max`, `bound-negative`,
`bound-not-integer`, `step-invalid`, `unknown-size`,
`unknown-zero-action`, `remove-with-minimum`) in `data-error` and
the console-facing validator state. Buyer copy stays the generic
unavailable string; codes are never buyer copy. A data error in one
cart line never blanks its neighbours.

### 9.3 Bounds moved under a committed value

Stock dropped, a cap tightened, or a minimum rose after the value
was committed. The value is the buyer's cart truth and the bound is
the seller's current truth; both are shown, neither is edited:

- **Value above effective maximum:** warning row with
  `warning-triangle`: "Only {max} available now — reduce quantity
  to {max} or less" (reason-aware templates per binding reason).
  Plus is a limit button; minus and entry toward the bound work
  normally. The component emits no change and no limit event on
  render; the host blocks checkout until acknowledged or resolved,
  per stock-honesty law, and that blocking is host UI, not a
  stepper state.
- **Value below minimum:** warning row: "Minimum order is now
  {min}". Minus is a limit button (never trash, even in remove
  contexts, while the value is below the minimum); plus and entry
  upward work.
- The warning clears in the same patch that brings the value inside
  bounds or the host restores the bound. It is announced politely
  once when it first appears due to a host data patch while the
  buyer is on the surface, and not on first render.

### 9.4 Off-grid committed value

Warning row: "Now sold in packs of {step} — choose {below} or
{above}" naming the nearest grid values (one side omitted at a
bound). Stepping moves to the named grid values (section 4.2).
Entry of a grid value commits normally. The displayed value is
never snapped.

### 9.5 Loading

The stepper has no internal loading skeleton. A host that does not
yet know value or bounds renders its surface skeleton at the
stepper's exact geometry (frame box per size) or renders nothing in
the reserved box; it never renders a stepper with placeholder
numbers that later change. Pending (section 7) is the only
in-flight state this component owns.

## 10. Press-and-hold repeat and pointer rules

- Holding plus or minus with a pointer repeats: first request on
  press, then after a 500ms hold, requests repeat every 120ms
  until release, pointer cancel, pointer leaving the button, the
  bound is reached, or the component is disabled or removed. Each
  repeat is an ordinary change request through the pending contract
  (coalescing applies); repeat never bypasses bounds, grid, or host
  veto — a veto stops the repeat sequence.
- Repeat never crosses into removal: holding minus stops at 1 in
  remove contexts and at `min` elsewhere. The trash activation is
  always a distinct press.
- Keyboard holding Space or Enter does not repeat: key-repeat events
  on the buttons are ignored, so one deliberate press is one step
  and a held key cannot delete a cart line. ArrowUp/ArrowDown
  key-repeat inside the input does repeat stepping, matching text
  field expectations, and stops at bounds with one announcement.
- Touch targets never overlap and never extend invisibly beyond the
  frame: the painted button is the target (spacing-layout rule).
  Adjacent host actions keep at least `--bz-space-4` (8px) clear of
  the frame, which also clears the focus footprint.
- No swipe, drag, or scrub gesture on the value. Quantity is
  stepped or typed; a gesture that changes money by travel distance
  is undiscoverable and accident-prone.

## 11. Accessibility

### 11.1 Roles and structure

- Group: `role="group"` with an accessible name from the label
  template (section 11.3). The host element carries no `tabindex`,
  `role`, or `aria-label` of its own; internal semantics sit at host
  position in the composed tree.
- Buttons: native `<button type="button">`. Limit state is
  `aria-disabled="true"` with the reason wired by
  `aria-describedby`; the attribute is removed, not set false, when
  the button is operable.
- Input: native text input with its own accessible name (section
  11.3), `aria-invalid` only while entry-invalid, `aria-describedby`
  to hint and message rows as they exist. It is not a spinbutton:
  the APG spinbutton pattern hides direct entry behind arrow-key
  semantics and announces value changes the buttons already own;
  three real controls with real names serve screen reader, voice
  control, and switch users better (conflict C6). `aria-valuenow`
  and friends never appear.
- Three tab stops: minus, input, plus, in DOM order (research
  keymap). No roving tabindex, no positive tabindex anywhere.
  `delegatesFocus` is true so host `focus()` and external label
  activation land in the input (research form-component rule), while
  tab order still visits all three controls.
- Form association: `formAssociated`, `attachInternals`,
  `setFormValue` with the committed value only (never pending,
  never invalid typed text), `setValidity` anchored to the input
  for entry-invalid and outside-bounds states, reset and disabled
  callbacks honoured. Where `ElementInternals` is unavailable the
  component still renders, validates visually, and emits events; it
  never throws.

### 11.2 Keyboard

| Key | On button | In input |
|---|---|---|
| Tab / Shift+Tab | Move through minus, input, plus in order; never trapped | Same |
| Enter / Space | Activate (step, remove, or limit explanation) | Enter commits and stays; Space is text input and fails parsing as typed |
| ArrowUp / ArrowDown | Not intercepted | Step up / down by `step`, repeat allowed, bound stops with announcement |
| PageUp / PageDown | Not intercepted | Step by ten steps, clamped by bound explanation, never wrap |
| Escape | Not intercepted | Revert uncommitted text or clear entry error, stay focused; otherwise propagate |
| Home / End | Not intercepted | Caret to start / end, never intercepted |

Direction keys are not used for stepping: ArrowLeft/ArrowRight move
the caret in the input and do nothing on buttons, in LTR and RTL
alike, so text editing and stepping never fight.

### 11.3 Accessible names (whole templates)

Names are whole host-supplied templates per locale; the component
never concatenates fragments. The visible label, where one exists,
is a substring of the accessible name (voice control). `{label}` is
the host context string, normally the product or line name.

| Control | Name template (English default) |
|---|---|
| Group | "Quantity for {label}" |
| Minus | "Decrease quantity of {label}" |
| Plus | "Increase quantity of {label}" |
| Remove | "Remove {label} from cart" |
| Input | "Quantity for {label}" plus ", in {unit}" where a unit label exists |
| Input, pending | "Quantity for {label}, updating" |
| Unavailable group | "Quantity for {label} unavailable" |

- Without a host `label`, templates resolve with the generic noun
  ("Decrease quantity", group "Quantity"). The generic form is UI
  copy, not product data, so it is a permitted mechanical default;
  but cart and card fixtures without a context label are a showcase
  defect, because a screen reader user tabbing a cart must hear
  which line each stepper belongs to.
- Limit reasons are descriptions, not name suffixes: the plus
  button at maximum keeps the name "Increase quantity of {label}"
  and gains the describedby reason "Only {max} available". Names
  stay stable as bounds cross; descriptions carry the change.
- The trash swap changes the minus button's name in the same patch
  as the icon. A button whose icon says remove and whose name says
  decrease, in either direction, is a defect.
- Accessible numeral system matches the visible numeral system
  (section 13.4). Amounts never appear in these names; money is the
  host surface's announcement concern.

### 11.4 Announcements

One polite region, clear-then-set for repeats, whole templates:

- Committed change by button or arrow key: "Quantity {value}" plus
  the bound clause when the step lands on a bound ("Quantity {max}.
  Only {max} available."). Debounced 150ms after the last step in a
  rapid sequence or press-and-hold, so travelling from 1 to 8
  announces 8 once, not eight numbers.
- Entry commit: no announcement beyond the input's own value; the
  buyer typed it and focus is still there. Entry revert on empty
  blur or Escape: "Quantity back to {value}".
- Limit activation: the reason template, politely, once per
  activation, debounced against repeat activation within 600ms.
- Pending: "Updating quantity to {pendingValue}" once per settled
  request (same 150ms debounce). Confirm: "Quantity {value}"
  only where the confirmed value differs from what the pending
  announcement stated, or after a rejection; a routine confirm of
  the announced pending value is silent, because the buyer already
  heard the number and the pending wording was the honesty.
- Rejection: assertive, once: "Quantity back to {value}. {reason}".
  This is the one assertive use; entry errors are describedby text,
  never assertive alerts (inputs law).
- Removal: the component announces nothing; the host surface owns
  the removal and undo announcement, one announcement per user
  action page-wide.
- Nothing announces on load, including a value seeded at a bound.
  The bound is discoverable in the hint and descriptions.

### 11.5 Focus

- Input focus (any `:focus`, caret context): the frame takes the
  input treatment — border in the focus family, inset 1px shadow,
  2px `--bz-focus-inner` band, 3px `--bz-focus-ring` band, 5px
  total footprint (focus spec geometry, conflict C5). Entry-invalid
  plus focused keeps the danger border and inset line; the ring is
  unchanged, so focus never recolours an error away.
- Button focus (`:focus-visible` only): inset double ring inside
  the button segment, following the segment's corner radii, so the
  ring never clips against the frame or paints over the input. The
  frame does not ring while a button is focused: one ring at a
  time.
- Focus is never removed without replacement; `outline: none`
  appears only paired with the constructions above. Scroll-padding
  on the page accounts for sticky buy bar and header heights so a
  focused stepper is never under chrome.
- Patches preserve focus exactly: a bound crossing while the plus
  button is focused flips it to `aria-disabled` in place — same
  node, same focus, reason now described. Host removal of the line
  is the one case focus must move, and the host moves it per
  section 6.2, never to body.

## 12. API (Phase 1 grammar)

Attributes are strings; every attribute has a camelCase property;
pre-upgrade properties are captured; complex strings via the
`strings` property. Closed attribute types only; invalid values
render the specified absent or data-error state, never a default
choice. Identity is `entity-id`, echoed first and unlocalised in
every event detail. Selection-style state is `value`.

| Attribute | Type | Default | Meaning |
|---|---|---|---|
| `entity-id` | string | none | Line identity echoed in events; never rendered, never localised |
| `label` | string | generic noun templates | Context name for accessible names, normally product or line name |
| `value` | int | none, required | Committed quantity; absent renders unavailable |
| `min` | int | none, required | Smallest committable quantity |
| `max` | int | absent = no known cap | Largest committable quantity before grid derivation |
| `step` | int | 1 (mechanical) | Grid increment |
| `min-reason` | enum | none | `minimum-order` / `pack` / `seller` |
| `max-reason` | enum | none | `stock` / `per-order` / `per-customer` / `seller` / `promotion` |
| `zero-action` | enum | `none` | `none` / `remove` (section 6) |
| `size` | enum | `cart` (mechanical) | `card` / `cart` / `detail` geometry only |
| `unit-label` | string | none | Detail-size unit suffix text |
| `confirm` | enum | `sync` | `sync` / `async`; async reserves the spinner slot in card/cart |
| `pending` | boolean | false | A request awaits host resolution |
| `pending-value` | int | none | Requested value shown while pending |
| `pending-seq` | int | none | Seq of the pending request; stale resolutions ignored |
| `error` | string | none | Host rejection reason shown after rollback |
| `disabled` | boolean | false | Whole control inert, native disabled, does not submit |
| `readonly` | boolean | false | Value display that submits; no buttons |
| `name` | string | none | Form field name for form association |
| `numerals` | enum | `latn` (mechanical) | `latn` / `beng` display digits; entry accepts both always |
| `max-digits` | int 1–9 | 7 (mechanical) | Entry length guard |

Properties mirror attributes (`entityId`, `value`, `min`, `max`,
`step`, `minReason`, `maxReason`, `zeroAction`, `size`, `unitLabel`,
`confirm`, `pending`, `pendingValue`, `pendingSeq`, `error`,
`disabled`, `readonly`, `name`, `numerals`, `maxDigits`, `label`)
plus `strings` (locale template object) and read-only derived state:
`atMin`, `atMax`, `effectiveMax` (null when unbounded), `validity`
(`valid` / `entry-invalid` / `above-max` / `below-min` /
`off-grid` / `unavailable` / `data-error`). Setting `value` from the
host never emits an event. Presentational enums reflect to
attributes; numeric state properties do not reflect during pending
coalescing, to avoid attribute churn in cart lists.

Events, literal names only, `bubbles` and `composed` always:

| Event | Cancelable | When | Detail |
|---|---|---|---|
| `bz-quantity-change` | no | User requests a new quantity | `{ entityId, value, previousValue, source, seq }` where `value` is requested, `previousValue` is the last committed or pending value it steps from, `source` is `increment` / `decrement` / `entry` / `repeat` |
| `bz-quantity-limit` | no | User activates a limit button, or steps against a bound by arrow key | `{ entityId, bound, value, limit, effectiveLimit, reason }` where `bound` is `min` / `max`, `limit` is the raw host bound, `reason` is the binding reason or null |
| `bz-quantity-invalid` | no | Entry commit attempt fails parsing or bounds | `{ entityId, code, attempted }` where `code` is section 5.2 vocabulary and `attempted` is the parsed integer or null for `not_a_number` |
| `bz-quantity-remove` | yes | Trash activation or typed zero in remove context | `{ entityId, previousValue, source }` where `source` is `decrement` / `entry` |

- The legacy event name `bz-quantity-change` is kept; its payload
  only grows (identity first, previous value, source, seq), per the
  event-audit ruling that quantity-change payloads unify across
  emitters. No dual emission, no dynamic event names.
- Paired ordering: an invalid entry emits only
  `bz-quantity-invalid`; a limit activation emits only
  `bz-quantity-limit`; a remove emits only `bz-quantity-remove`,
  never a change to 0 first. One user action, one event.
- Methods: `focus()` delegates to the input; `stepUp()` and
  `stepDown()` issue the same requests as the buttons (host
  keyboard shortcuts, voice control bridges) and obey every bound,
  pending, and removal rule, including never removing via
  `stepDown` past 1 without the remove event path.
- Slots: `hint` (host supplementary hint text rendered in the hint
  row position when no message or limit hint occupies it; it never
  replaces a limit reason). Parts: `frame`, `decrement`,
  `increment`, `input`, `hint`, `message` — for host styling within
  token rules; parts never expose state the attributes do not.
- Structured codes (stable API, never buyer copy): entry codes in
  section 5.2; data codes in section 9.2; `zero-remove-in-detail`
  (section 6.1). Renaming a code is a breaking change.

## 13. Themes, motion, language, layout

### 13.1 Tokens

Token names only. Values are canonical in the colour specs; spacing
values are canonical in spacing-layout; this component maps each
token once in its alias block and body CSS uses private aliases with
no fallbacks (Phase 1 token architecture).

| Token | Role in this component |
|---|---|
| `--bz-surface` | Frame background; focus separation reference |
| `--bz-surface-inset` | Input segment fill; readonly and unavailable fill |
| `--bz-surface-muted` | Disabled frame fill |
| `--bz-text` | Value text, button icons, visible label |
| `--bz-text-muted` | Hint text, limit-button icons, pending value, unavailable text |
| `--bz-border` | Segment dividers; disabled frame border |
| `--bz-border-strong` | Frame border at rest; readonly border; unavailable dashed border |
| `--bz-primary-soft` | Button hover fill |
| `--bz-primary-text` | Button icon on hover/active fill |
| `--bz-danger` | Entry-invalid border and inset line |
| `--bz-danger-text` | Error message text; remove-button hover icon |
| `--bz-danger-tint` | Remove-button hover fill only |
| `--bz-warning` | Outside-bounds border and inset line |
| `--bz-warning-text` | Warning and rejection message text |
| `--bz-focus-inner` | Inner band of the double focus ring |
| `--bz-focus-ring` | Outer band of the double focus ring; focused frame border family |
| `--bz-radius-pill` | Frame corners; button outer corners |
| `--bz-space-2` / `-3` / `-4` | Unit gap 4px; label and hint gaps 6px; host-action clearance 8px |
| `--bz-control-h-min` | 44px floor reference for card/cart frame |
| `--bz-control-h` | 48px reference for detail frame |
| `--bz-font` | Type stack, Bangla faces appended by typography spec |
| `--bz-duration-1` | 120ms paint transitions; collapses under reduced motion |
| `--bz-ease-enter` | Easing for the one permitted transition family |

No new tokens are proposed by this seat. There is no
`--bz-quantity-*` colour token: quantity state reuses the semantic
families so a host theme cannot make a limit look like a sale. Sale
tokens never appear in this component; a quantity is not a discount
claim. Success tokens never appear; confirmation has no echo
(section 7.2). Icons referenced by key only: `minus`, `plus`,
`trash` (core actions), `error-cross`, `warning-triangle`,
`info-circle` (status family, hint rows where an icon is used), and
the custom spinner arc drawn to the buttons-spec geometry. No other
icon keys are introduced.

### 13.2 Dark

Token pairs flip by the canonical dark table; geometry identical.
The inset input segment remains distinguishable from the frame
surface by the dark lightness ladder plus the segment dividers, not
by lightness alone. Limit-button icons, pending muted value, and
hint text hold their contrast pairs in dark; the remove hover tint
remains a tint, never a filled danger button. Elevation stays 0 in
both themes: the frame boundary is border, never shadow.

### 13.3 Forced colors

Closed system-colour vocabulary (focus spec), quantity-stepper row:
frame is the field rule (`Field` background, `FieldText` value,
1px `ButtonBorder` frame border, 2px where invalid or
outside-bounds weight carried the state), buttons follow the
`ButtonFace` / `ButtonText` rule with inset focus outline 2px
`Highlight` offset inside the segment, input focus outline 2px
`Highlight` offset 2px around the frame, limit-button icon and
label `GrayText` with the reason text in `CanvasText` (the reason
is evidence, never greyed), pending spinner arc `CanvasText` with
the updating words intact, unavailable dashed border preserved
(border style survives forced colors; that is why unavailable is
dashed and not merely paler), trash icon `ButtonText` at rest. No
element in this component uses `forced-color-adjust: none`; there
is no swatch-like content whose colour is itself the information.

### 13.4 Bangla, numerals, and RTL

- All copy is host strings with English and Bangla defaults in the
  strings catalog; templates are whole strings with named slots
  (`{label}`, `{min}`, `{max}`, `{step}`, `{value}`, `{unit}`),
  never concatenated fragments. Bangla defaults include the label
  "পরিমাণ", increase "পরিমাণ বাড়ান", decrease "পরিমাণ কমান",
  and remove "কার্ট থেকে সরান", each composed into the whole
  templates of section 11.3 by the catalog, reviewed by a Bangla
  speaker before release, never Banglish.
- Bangla line-height 1.6 on label, hint, and message text; the
  frame and hint row grow. Letter-spacing is never applied to
  Bangla text. Value digits keep line-height 1.4 in both languages;
  digits have no conjuncts to clip.
- Numerals: `numerals="latn"` (default) renders Latin digits;
  `numerals="beng"` renders Bengali digits in the value, hints, and
  accessible names. The choice is the host's prose-numeral setting
  passed through, decoupled from UI language. Entry accepts Latin,
  Bengali, Arabic-Indic, and fullwidth digits in both modes and
  folds them for parsing; while editing, typed digits display as
  typed; on commit the display re-renders in the selected system.
  Tabular alignment is never the only mechanism: the input segment
  reserves its minimum inline size in `ch` terms per section 3, so
  toggling numeral systems never moves the buttons.
- Grouping: committed values of 1000 and above display with lakh
  grouping in both numeral systems (for example 1,00,000), as part
  of the formatted string, never CSS. Editing shows raw digits.
  Grouping never appears below 1000 and never in the accessible
  name's number, which is read as a plain integer.
- RTL: logical properties everywhere; the frame row flows from
  inline-start, so decrement is at the right in RTL and increment
  at the left, with labels carrying the meaning. `plus`, `minus`,
  and `trash` are registry `keep` icons and never flip. The value
  input is a `dir="ltr"` island so digits and grouping never
  reorder; hint sentences containing numbers use bidi isolation on
  the number slot. ArrowUp/ArrowDown stepping is vertical and
  direction-independent.

### 13.5 Motion

Almost nothing moves, by design. Permitted: border and background
paint transitions at `--bz-duration-1` (120ms) on hover and focus
for fine pointers; the pending spinner rotation (0.8s linear, the
buttons-spec arc) while a request is unconfirmed. Everything else
is a cut: value changes, trash swap, hint and message appearance,
rollback, bound crossing. No digit roll, no pop on increment, no
shake on limit or invalid entry, no scale on press inside the
track, no animated counting during press-and-hold. Under
`prefers-reduced-motion: reduce` or host `motion="reduce"`, paint
transitions collapse to 0ms and the spinner becomes a static arc
beside the updating words, with identical end states and identical
announcements. Press-and-hold repeat timing is unchanged; it is
direct manipulation, not decoration.

### 13.6 Mobile and desktop layout

- The component is inline-sized by its content and never stretches
  to fill a column: a stepper stretched across a cart line reads as
  a banner, not a control. Hosts align it within their row.
- At a 320px container, card size (136px) plus the card footer's
  other action fits the standard two-column card content width;
  where it does not, the host card drops to the compact CTA model
  rather than shrinking the stepper. Cart lines wrap the stepper to
  its own row before any target shrinks. Detail size (152px) fits
  beside the primary action at 360px and above; below that the
  sticky-bar rule in section 3 applies.
- Container queries own any host-side arrangement; the component
  itself contains no viewport width query and no container threshold
  of its own — its three sizes are host-chosen, not width-derived,
  so the same stepper never changes geometry because a drawer
  narrowed.
- 200% text zoom and 320px reflow: frame grows, hint wraps, input
  segment grows or scrolls its text, nothing clips, no horizontal
  page scroll. This is an acceptance test, not a hope (section 14).

## 14. Acceptance checks (measurable)

Validator (static, CI) — each rule fails the build:

- QS-01: No default value, default maximum, or default label data
  exists in source (grep-level: no fallback 1 for `value`, no 99,
  no demo quantity). Absent `value` or `min` renders section 9.1.
- QS-02: No emoji codepoints in component source, strings catalog,
  or showcase data for this component. Icons resolve by key against
  the canonical manifest (`minus`, `plus`, `trash`, `error-cross`,
  `warning-triangle`, `info-circle`); unknown key fails. No text
  glyph stands in for an icon; the value input contains digits only.
- QS-03: No hex or rgb literal in component CSS; all colours via
  the `--bz-*` alias block. Sale and success tokens absent.
  `forced-color-adjust: none` absent. Physical left/right
  properties absent outside the bidi-isolated input internals.
- QS-04: Geometry constants match section 3 (44/44/48px frames,
  44/44/48px buttons, 48/48/56px input minimums, pill radius,
  18/18/20px icons); no fixed `height` on the frame; no target
  below 44px in any size or density fixture.
- QS-05: `type="number"` absent; input carries `type="text"`,
  `inputmode="numeric"`, `autocomplete="off"`. No `role=
  "spinbutton"`, no `aria-valuenow`, no positive tabindex, no
  `aria-owns`.
- QS-06: Banned copy absent from strings and showcase: scarcity and
  urgency phrases around limits, "hurry", "almost gone" attached to
  a quantity cap, and any stock-reason template used without a
  `max` in fixtures.
- QS-07: Event names are the four literals of section 12, each with
  `bubbles` and `composed`; detail keys match the declared schema;
  no dynamically constructed event name.

Behavioural (browser tests, CI):

- QS-08: Bounds fixtures: interior stepping emits one change per
  action with correct `previousValue` and `seq`; at-max plus is
  `aria-disabled`, focusable, described by the reason, activation
  emits only `bz-quantity-limit` with raw and effective limits;
  unbounded fixture (no `max`) steps past 99 with no hint and no
  limit event.
- QS-09: Grid fixtures: packs of 6 (`min` 6, `step` 6, `max` 10)
  yields effective maximum 6, hint states 6, entry 10 is
  `off_grid` with the pack message, entry 12 is `above_max`;
  off-grid committed 8 renders the section 9.4 warning naming 6
  and 12, minus requests 6, plus requests 12, display never snaps.
- QS-10: Reason honesty: `max` 5 with `max-reason` `per-order`
  renders "Limit 5 per order" and never the word "available";
  `stock` renders "Only 5 available"; absent reason renders the
  generic maximum wording; unknown reason renders generic wording
  and the bound still applies.
- QS-11: Entry matrix: "007" commits 7; Bengali-digit, Arabic-Indic,
  and fullwidth entries parse to the same integer; "12 pcs",
  "1,000", "+5", "2.5", "1e3" are `not_a_number` with typed text
  retained, no change event, `aria-invalid` wired; empty blur and
  Escape revert with announcement; Enter commits and focus remains
  in the input; error clears on correction input without committing.
- QS-12: Zero semantics: detail typing 0 is `below_min` and minus
  at 1 is a limit button; cart remove context at 1 shows trash icon
  and remove name, activation emits only cancelable
  `bz-quantity-remove`, host cancel leaves the stepper untouched,
  typed 0 emits the same event with `source: "entry"`; `min` 10
  cart line never shows trash; `min` 0 count fixture displays 0 as
  a value with no removal.
- QS-13: Controlled contract: change event with no host echo
  reverts paint at end of dispatch and keeps focus on the used
  control; synchronous echo commits with no pending paint ever
  observed; async accept shows pending value, spinner slot,
  `aria-busy`, and updating announcement; confirm settles silently;
  reject rolls back in one cut with warning row, assertive
  announcement, and focus preserved; stale-seq resolution is
  ignored.
- QS-14: Coalescing: three rapid plus requests during pending emit
  seq 1, 2, 3 stepping from pending values; bounds apply to the
  pending value; remove is locked while pending; host confirming
  seq 3 settles the final value with no intermediate paint flicker
  to committed values.
- QS-15: Changed-under-buyer fixtures: host patch dropping `max`
  below committed value renders section 9.3 warning, plus becomes
  limit button, minus works, no event fires on patch, checkout
  blocking is absent from the component; raising `min` above value
  mirrors it; restoring bounds clears the warning in the same patch.
- QS-16: Keyboard journey: tab order minus, input, plus; limit
  buttons reachable and explain on Enter and Space; ArrowUp/Down
  and PageUp/PageDown step in input and stop at bounds with one
  announcement; Home/End move caret only; Escape layering with a
  drawer fixture closes the drawer only when the input holds no
  uncommitted text; focus never lands on body across bound
  crossing, pending, rejection, or data patch.
- QS-17: Press-and-hold: pointer hold repeats after 500ms at 120ms
  intervals, stops on release, cancel, leave, bound, and host veto;
  hold minus in remove context stops at 1 and never emits remove;
  held Space on a button steps exactly once.
- QS-18: Announcements: rapid stepping announces the settled value
  once after 150ms debounce; landing on a bound appends the reason
  clause; limit activation announces the reason once per 600ms;
  nothing announces on load at a bound; removal produces no
  component announcement.
- QS-19: Form behaviour: inside a host form, committed value
  submits under `name`, pending and invalid typed text never
  submit, disabled stepper does not submit, readonly submits,
  reset restores host initial value and clears entry error, external
  label activation focuses the input.
- QS-20: Sizes and surfaces: card fixture swaps add action to
  stepper with no footer height change; compact card fixture offers
  no stepper; detail fixture reserves hint space so error appearance
  moves nothing below; sticky-bar fixture at 320px never compresses
  targets; five-digit value widens the frame without truncating.
- QS-21: Themes: dark snapshot geometry identical with all state
  pairs distinguishable; forced-colors emulation keeps at-limit,
  invalid, outside-bounds, pending, and unavailable distinguishable
  by border style, weight, icon, and words, with reason text not
  greyed; reduced-motion end states identical, paint transitions
  0ms, spinner static with updating words.
- QS-22: Language and direction: Bangla strings fixture at 320px
  and 200% zoom wraps hints without clipping or horizontal scroll;
  `numerals="beng"` renders Bengali digits in value, hint, and
  accessible name with buttons unmoved; lakh grouping at 1,00,000
  in display, raw digits while editing; RTL fixture places minus at
  inline-start, icons unflipped, digits unreordered, ArrowUp still
  increments.
- QS-23: Unavailable and data-error fixtures: absent value, absent
  min, `min` above `max`, negative bound, `step` 0 each render
  section 9 treatment with the correct code, no tab stops, no
  invented number; neighbouring cart lines unaffected.
- QS-24: Aria snapshots per state (rest, at-min, at-max, remove-
  armed, pending, rejected, entry-invalid, above-max, disabled,
  readonly, unavailable) in English and Bangla match section 11
  names, descriptions, and states exactly.

## 15. Conflicts and the side taken

- **C1 — Value type size: typography `qty` role 15px vs inputs and
  typography form-text floor 16px for the quantity input.** Side
  taken: **16px floor** (section 3.1). The value is typed text; the
  iOS focus-zoom defect and the floor law both name quantity input
  explicitly. The `qty` role stands for non-editable quantity
  displays, and its weight 600 is kept so the two still read as one
  family.
- **C2 — Frame radius: inputs control shell 10–12px vs radius spec
  pill track for the quantity stepper.** Side taken: **pill track**
  (section 2). The stepper is a segmented track of three joined
  targets, not a text-entry shell; the radius spec names the
  stepper track pill explicitly, and the pill is what makes the
  three segments read as one control at card size. Inputs behaviour
  (states, timing, message discipline) is adopted whole; only the
  shell geometry differs.
- **C3 — Card stepper: spacing-layout "in compact card context the
  stepper is not offered" and product-card single-action model vs
  this slice's card size.** Side taken: **both, scoped** (section
  3): card size exists only as the post-add state of a standard
  card, replacing the add action in the same footer box; compact
  cards never offer it, and no card offers a pre-add quantity
  picker. The card size is a cart-line geometry in a card footer,
  not a browsing form.
- **C4 — Limit button disabling: buttons spec native `disabled` for
  actions vs focus spec `aria-disabled` limit state and the
  disabled-with-reason law for options.** Side taken:
  **`aria-disabled`, focusable** (sections 8, 11). A limit button is
  an option boundary the buyer must be able to interrogate, its tab
  position must not vanish as the value crosses the bound, and the
  reason must be reachable by the same gesture that hit the limit.
  Whole-component disabling remains native, where form semantics
  require it.
- **C5 — Focus ring geometry and names: inputs 2px plus 2px with
  `--bz-focus-ring` / `--bz-focus-ring-outer` vs focus spec 2px
  inner plus 3px outer with canonical `--bz-focus-inner` /
  `--bz-focus-ring`.** Side taken: **focus spec plus canonical
  colour names** (section 11.5), per design-integration (canonical
  token names win; seat 85 reconciles the rest). Inputs behaviour —
  ring on any focus for text entry, danger family preserved when
  invalid — is kept.
- **C6 — Semantics: APG spinbutton vs three native controls.**
  Research keymap already rules three stops; the spinbutton pattern
  would collapse them into one stop with arrow-only adjustment and
  value announcements duplicating the buttons. Side taken: **three
  native controls, no spinbutton role** (section 11.1). Direct
  entry is a first-class path in this library's commerce (wholesale
  quantities, typed cart edits), and voice-control users need
  "Increase quantity" and the field as separately nameable targets.
- **C7 — Controlled revert vs asynchronous cart confirmation.**
  The Phase 1 controlled contract reverts un-echoed paint at end of
  dispatch, which alone makes server-confirmed carts impossible
  without optimistic lying. Side taken: **contract extended, not
  broken** (section 7): the host accepts asynchronously by setting
  pending synchronously in the handler; silence still reverts.
  Pending paint is labelled updating, never confirmed, so honesty
  survives the extension.
- **C8 — Legacy defaults value 1 / min 1 / max 99 vs no data
  defaults.** Side taken: **all deleted** (sections 4.1, 9.1).
  Value and min absent render unavailable; max absent means no
  known cap and plus steps past 99. The migration cost is real —
  every host must state its minimum — and is the point: a minimum
  the component invented is an offer the seller never made.
  Mechanical defaults that survive (`step` 1, `size` cart,
  `zero-action` none, `numerals` latn) state no product fact.
- **C9 — Trash at 1 vs minus disabled at minimum.** Both patterns
  exist in commerce; research rules undo instead of confirm for
  cart lines. Side taken: **trash swap only where the host opts in
  with `zero-action="remove"` and `min` is 1** (section 6), never
  in detail, never past a higher minimum, never by press-and-hold.
  The icon, name, and event all change together so the destructive
  step is never a surprise decrement.
- **C10 — Numeral default: typography Latin for price/OTP/phone/IDs
  and Bengali for prose counts vs quantity sitting between.**
  Side taken: **Latin default, host-selectable Bengali**
  (section 13.4). Quantity sits beside prices and totals in cart
  and detail, and matching the money column's digits prevents
  misreading at the exact moment of commitment; a host running
  Bengali prose numerals passes `numerals="beng"` and entry,
  hints, and names follow. Either way, entry accepts both digit
  systems always.
- **C11 — Long-press repeat: research "long-press optional" vs
  accidental-overshoot risk.** Side taken: **repeat with guards**
  (section 10): 500ms delay, 120ms interval, bound and veto stops,
  never into removal, no keyboard repeat on buttons. Wholesale and
  grocery quantities make tap-per-unit a real cost; the guards make
  the cost of the gesture bounded and reversible.
- **C12 — Tint token names: inputs `-soft` suffixes vs canonical
  `-tint` for danger/warning and `--bz-primary-soft`.** Side taken:
  **canonical colour specs** (section 13.1), matching the variant
  seat's ruling. `-soft` survives only where canonical keeps it.

## 16. Migration notes for appliers

- `quantity-stepper.js` is rewritten to sections 2–13. Deleted
  legacy behaviour: defaults 1/1/99, `type="number"`, text-glyph
  plus/minus buttons, native `disabled` at limits, silent clamping
  in the value setter, full re-render on every attribute change,
  Enter-blurs, and the `{ value }`-only event payload. Kept: the
  tag name, the `value`/`min`/`max`/`label` attribute names, and
  the `bz-quantity-change` event name with a grown payload.
- Host surfaces that embed the stepper (cart line item, cart
  drawer, product card added state, detail buy box) must supply
  explicit `value`, `min`, context `label`, and `entity-id`, and
  must choose `zero-action` and `confirm` per surface. A surface
  that cannot state its minimum does not get a stepper until it
  can; the unavailable state is the honest interim.
- Showcase fixtures must be rebuilt with honest data: a stock-capped
  line with reason, a per-order cap below stock, a pack grid, a
  minimum-order line, an unbounded line, a pending-and-rejected
  async cart, a stock-dropped line, remove-armed cart and card
  states, Bangla and RTL cells. The current demo (value 2, min 1,
  max 10, no reasons) must not survive as the example of correct
  use.
- No release or tag is created by this spec. Design verdicts —
  pill-track proportions at card size, hint placement in the detail
  label row, pending spinner slot width — belong to the user on the
  live showcase.
