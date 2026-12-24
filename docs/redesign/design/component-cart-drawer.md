# BazaarUI — Cart drawer (`bz-cart-drawer`)

Seat 50, Phase 2 (designer). Design spec only; no product code.
One single-file, zero-dependency Web Component in Phase 3. Theming
through `--bz-*` semantic tokens only; icon keys only; zero emoji
anywhere in rendered output, templates, or demo data.

Sources, in precedence order where they disagree: the Phase 2
integration rulings in `design-integration.md` (including R1, cart
icons flip in RTL, and `close` as the canonical close key); the
Phase 1 decisions in `research-integration.md` (cart-drawer and
cart-line-item directives, modal discipline, checkout and per-seller
parcels, free-delivery thresholds batch 8, price presentation, stock
honesty, empty states, loading and error states, API grammar, event
grammar, Bangla and RTL readiness, one-sticky-bar claim protocol);
the foundation specs `spacing-layout.md`, `buttons.md`, `motion.md`,
`focus-forced-colors.md`, `radius-shadow-elevation.md`,
`colour-light.md`, `colour-dark-cvd.md`, `typography.md`; and
`empty-scenes-a.md` (`empty-cart` scene). The sibling
`component-cart-line-item.md` was not present when this seat ran;
section 5.3 states the interface this spec assumes from it, and the
audit seat reconciles any drift. Section 20 records every conflict
this slice had to settle and the side taken.

## 0. Decisions this slice ratifies

1. **The drawer is a modal, and modal discipline is the product.**
   Native `<dialog>` with `showModal()` inside the shadow root,
   registered on the shared overlay stack, is the primary mechanism:
   focus trap including slotted content, inert background, Escape,
   backdrop dismissal, focus return with a named fallback chain, and
   scroll lock with reference counting (section 3). A manual Tab
   guard is specified as a second layer, not a substitute, because
   slotted light-DOM content is exactly where native inertness has
   historically differed between engines. Both layers are tested;
   neither is trusted on assertion.
2. **Per-parcel subtotals are host-computed structured data, never
   derived in the drawer.** The host supplies a `parcels` property;
   the drawer renders one section per parcel with seller identity,
   item count, payable subtotal, and delivery state, and slots that
   parcel's line items into it. The drawer never sums line prices,
   never pools sellers into one delivery figure, and never invents a
   parcel. If the parcel subtotals and the cart subtotal disagree,
   the summary renders its error form and checkout blocks; the
   drawer does not silently pick a winner (section 6).
3. **Free-delivery progress is a slot, not a feature.** The built-in
   threshold block in the current component is deleted, per the
   batch 8 ruling. The drawer provides a `free-delivery` slot below
   the header; the host slots `bz-free-delivery-progress` there.
   The drawer computes no threshold, no remaining amount, and no
   percentage, and reserves no height when the slot is empty
   (section 7).
4. **The checkout CTA carries its amount and its basis.** The label
   is "Checkout · Total ৳X" only when a host-supplied total that
   includes delivery exists; otherwise it is "Checkout · Subtotal
   ৳X" with a visible line stating delivery is not included. A bare
   amount that a shopper could read as the payable total while
   delivery is still pending is banned. A pending or unavailable
   amount is never rendered as free, zero, or omitted (section 8).
5. **Empty is a designed state with a way out, never a dead end.**
   The `empty-cart` scene, a state heading, one cause sentence, a
   primary continue-shopping action, and an optional host-supplied
   secondary action. The footer, summary, and progress slot do not
   render in the empty state; there is no checkout button to
   disable (section 9).
6. **One sticky bar at a time, and the open drawer outranks them
   all.** While the drawer is open it is the only sticky action
   surface: the page sticky bar and bottom nav are inert under the
   scrim, the drawer footer is the sole commit zone, and the shell
   sticky-height tokens do not change because a drawer opened.
   Closing restores the prior bar exactly as it was (section 10).
7. **No data defaults, controlled state, integer poisha.** Money is
   integer poisha in attributes, properties, and event payloads.
   Absent or invalid money, count, or parcel data renders its
   labelled unavailable form, never zero, never a demo cart. The
   host owns `open`; internal close gestures emit a cancelable
   request the host may veto (section 15).
8. **Patch in place, always.** Opening, quantity changes, parcel
   updates, and summary changes patch nodes; the drawer never
   re-renders its subtree in a way that drops focus, scroll
   position, or live-region content. The current component's
   full-`innerHTML` render on every attribute change is deleted,
   not preserved (section 16).

Laws inherited without exception: touch targets at least 44px;
colour never the only signal; logical properties everywhere; no
`backdrop-filter`; urgency only as a factual claim with source and
consequence; every user-facing string overridable, aria-labels
included.

## 1. Component boundary

`bz-cart-drawer` is the modal shell for reviewing a cart before
checkout: heading with count, free-delivery progress slot, parcel
sections with slotted line items, notice slot, summary rows, and
the checkout footer. It is not the cart page (a host composition
with the same line items and a price summary), not checkout (no
address, delivery-method, or payment selection inside the drawer),
not a coupon surface (a `coupon` slot exists; the coupon component
owns its own states), and not a store: it fetches nothing, persists
nothing, and computes no price, fee, threshold, or stock figure.

Rejected for v1, with reasons:

| Feature | Ruling | Reason |
|---|---|---|
| Built-in free-delivery threshold | Deleted | Batch 8: host computes eligibility per scope; a drawer-local threshold pools sellers and lies for multi-parcel carts |
| Delivery-method picker in drawer | Rejected | Method, zone, and fee belong to checkout; the drawer shows per-parcel delivery state only |
| Quantity or remove logic | Rejected | Owned by `bz-cart-line-item` and the host; the drawer only patches summary data it is given |
| Promo or filler-item rail in drawer | Rejected | Batch 8 bans filler pushing inside the progress surface; the drawer is a review surface, not a merchandising one |
| Non-modal (push-content) mode | Rejected | Two focus and inert contracts in one file; hosts wanting a persistent cart use the cart page composition |
| Centre-dialog variant on desktop | Rejected | The drawer is anchored to the inline-end edge at every width; one geometry, one slide direction, one swipe contract |
| Currency attribute | Deleted | Taka is the library currency; a symbol attribute invites mislabelled amounts. Money formatting is fixed by the taka grammar (section 14) |

## 2. Anatomy and geometry

### 2.1 Panel

- Position: fixed to the inline-end edge (right in LTR, left in
  RTL), full block size `100dvh`, inset-block 0.
- Inline size: `min(420px, 100dvw)`. At viewport widths below
  420px the panel is full-width and its leading-corner radius is 0;
  at 420px and above the leading corners take
  `--bz-radius-sheet` (24px) and the trailing corners are 0, per
  `radius-shadow-elevation.md`. Radius snaps at the breakpoint; it
  never interpolates.
- Surface: `--bz-surface-overlay` fill; shadow level 4 from the
  radius/shadow scale in light mode, elevation-by-lightness with
  no shadow in dark mode. No border on the trailing edge; a 1px
  `--bz-border` line on the leading edge only where the radius is
  0 and the panel meets the scrim flush.
- Scrim: `--bz-scrim`, full viewport, no blur, no
  `backdrop-filter` in any mode.
- Layout: column flex. Header (fixed), progress slot (auto,
  collapses to zero height when unassigned), scroll region
  (flex 1, the only scroller), notice slot (auto), footer (fixed).
  Header and footer never scroll away; the summary and checkout
  CTA are always visible without scrolling, at every height the
  component supports (section 12.3 for short viewports).
- Safe area: header padding-block-start is
  `max(var(--bz-space-5), env(safe-area-inset-top))`; footer
  padding-block-end is
  `max(var(--bz-space-6), env(safe-area-inset-bottom))`; inline
  padding is `max(var(--bz-space-6), env(safe-area-inset-left),
  env(safe-area-inset-right))` applied symmetrically, per the
  spacing spec's symmetric-gutter rule. No interactive element
  sits inside an inset zone; insets are padding, never target
  space.
- Density: comfortable only. The drawer is a purchase-path surface
  below container 768 for most shoppers and a money surface at
  every width; compact density is refused even if the host sets
  `data-density="compact"` on an ancestor.

### 2.2 Header

- Block size: 64px minimum, growing only if the heading wraps to
  two lines in Bangla (section 14); it never shrinks below 64px.
- Contents, inline order: heading (flex 1), close button.
- Heading: text role 20px/28px Latin, Bangla line-height 1.55,
  weight 700, `--bz-text`. Template: "Your cart" plus count when a
  valid count exists: "Your cart · 3 items". The count is total
  units, not distinct lines, matching the header badge grammar;
  the template is a whole overridable string with `{count}` and
  plural selection via `Intl.PluralRules` for the resolved locale.
  When the count is absent or invalid the heading renders without
  the count segment; it never renders "0 items" as a guess, and it
  never derives a count by counting slotted elements (a slotted
  skeleton or notice is not an item).
- Heading level: `heading-level` attribute, enum 2-6 plus `none`,
  default 2. Parcel headings render one level deeper, capped at 6.
- Close button: 44x44px minimum target, `--bz-radius-round`,
  `--bz-surface-muted` fill, icon key `close` at 20px,
  `aria-label` from the `closeLabel` string (default "Close
  cart"). Hover fill `--bz-primary-soft`; active state per the
  button pattern. The button is first in DOM order after the
  heading and is the first Tab stop inside the drawer (section
  3.3 for initial focus, which is not the close button).

### 2.3 Scroll region

- `overflow-y: auto`, `overscroll-behavior: contain`, so scroll
  chaining to the page behind the scrim is impossible by wheel,
  touch, or keyboard.
- `scroll-padding-block: var(--bz-space-5)` so a focused line-item
  control is never flush against the header or footer edge; the
  double focus ring (5px footprint) must be fully visible for any
  focused descendant at any scroll position.
- Inline padding matches the header/footer gutter (section 2.1);
  block padding `--bz-space-5` top, `--bz-space-6` bottom.
- The region itself is not focusable and carries no `tabindex`;
  keyboard scrolling happens through focus movement and through
  the dialog's native behaviour. It has no accessible name of its
  own; parcel sections inside it carry the structure.
- Scrollbar: native. No custom thin scrollbar that disappears on
  touch devices; the scroll affordance on mobile is the cut-off
  line item at the region's block-end edge, which the layout must
  not hide behind a fade. No edge-fade masks on the scroll region:
  a fade over a price or a remove button is a legibility defect.

### 2.4 Footer

- Fill `--bz-surface-overlay` (same tier as the panel; separation
  from the scroll region is the 1px `--bz-border` top line, not a
  shadow and not a tier jump).
- Padding: `--bz-space-5` block-start, `--bz-space-6` inline,
  safe-area-aware block-end (section 2.1).
- Contents in order: blocked-reason line (when present, section
  8.3), summary rows (section 6.3), checkout CTA (section 8),
  continue-shopping text link (section 8.4), assurance line (only
  when the host supplies a structured claim, section 8.5).
- The footer is the drawer's sticky action zone. It does not
  participate in the page sticky-bar claim protocol as a claimant;
  it supersedes the protocol while the modal is open (section 10).

## 3. Modal discipline

This section is the contract. A drawer that looks right and fails
any rule here fails review.

### 3.1 Mechanism and overlay stack

- The panel is a native `<dialog>` element in the shadow root,
  opened with `showModal()` and closed with `close()`. The
  dialog's accessible name comes from `aria-labelledby` pointing
  at the heading; there is no separate `aria-label` duplicating
  it. `aria-modal` is not hand-written; `showModal()` provides
  the semantics.
- Every open registers on the shared overlay stack: a registry at
  `Symbol.for('bz.overlay-stack.v1')` on `globalThis`, created by
  whichever overlay component loads first. An entry is
  `{ id, kind: 'cart-drawer', close(reason), isTop() }` where `id`
  is a per-instance unique string. Registration happens before
  `showModal()`; deregistration happens after the close event
  fires. The stack is the single source of truth for "which
  overlay is topmost" across drawer, filter sheet, media viewer,
  menus, and dialogs from different single files.
- Only the topmost overlay responds to Escape and backdrop
  activation. If a variant sheet or confirmation dialog opened
  from inside the drawer is topmost, Escape closes that surface
  and the drawer stays open, untouched, with its scroll position
  and focus context preserved underneath.
- Two cart drawers open at once is a host error. If `open` is set
  on a second instance while one is registered, the second
  instance renders its error form (section 11) and emits
  `bz-cart-error` with code `already-open`; it does not stack a
  second cart over the first and does not close the first.

### 3.2 Inert background and scroll lock

- `showModal()` inertness is layer one. Layer two: on open, the
  component sets `inert` on every sibling subtree of the host
  element up to `document.body` that is not an ancestor of the
  host, recording exactly which nodes it changed and their prior
  `inert` values; on close it restores those exact values. Nodes
  the host had already made inert stay inert. This layer exists
  because slotted content and shadow boundaries are where native
  inertness has diverged; the acceptance checks (section 19)
  verify behaviour, not mechanism, in each supported engine.
- Scroll lock: the overlay stack holds a reference count. The
  first overlay to open records `document.documentElement` and
  `document.body` inline `overflow` values, sets both to
  `hidden`, and adds scrollbar-width compensation as
  `padding-inline-end` on the body equal to the measured
  scrollbar width (0 on overlay-scrollbar platforms), so page
  content does not shift sideways when the drawer opens. The
  last overlay to close restores the recorded values exactly.
  A drawer opening over another overlay does not re-record or
  double-compensate.
- The page sticky bar, bottom nav, header, and toast stack are
  part of the inert background while the drawer is topmost
  (section 10). Toasts that must be actionable while the drawer
  is open — above all the undo for a removed line — render in
  the drawer's `notice` slot, inside the modal, never in a page
  toast stack behind the scrim.

### 3.3 Focus: initial, trap, return

- Initial focus lands on the heading (`tabindex="-1"`, no focus
  ring for programmatic focus per `focus-forced-colors.md`), so a
  screen reader announces the dialog name and count before the
  shopper tabs anywhere. Focus moves in the same frame as the
  open, not after the slide completes; keyboard users never wait
  on animation. The one exception: if the drawer opens directly
  into the empty state, focus still lands on the heading; the
  empty state's primary action is the first Tab stop after close.
  Initial focus never lands on the checkout CTA: a stray Enter or
  Space in the first moments must not start checkout.
- Trap order is DOM order: close button, progress-slot
  interactive content, notice-slot content, parcel sections in
  order (each line item's controls in that item's own order),
  coupon slot, checkout CTA, continue-shopping link. The manual
  Tab guard computes focusable elements across the shadow root
  and all assigned slot content (including nested shadow roots
  of slotted components, via each component's own focusable
  surface), wraps from last to first and first to last, and
  handles Shift+Tab symmetrically. Disabled-with-reason controls
  that remain focusable per the button pattern stay in the trap
  order; natively disabled controls do not.
- Focus is never moved by a data patch. If the focused element is
  removed by a host patch (the line item the shopper just
  removed), focus moves to the notice-slot undo action if one
  appeared, else to the next line item's first control, else to
  the heading. It never falls to `document.body` while the
  drawer is open, and never jumps to the checkout CTA as a
  side effect of a removal.
- Focus return: on open, the component records the invoking node
  — `document.activeElement` resolved through shadow boundaries
  to the deepest focused element, stored as an exact node
  reference plus a host-plus-selector fallback. On close, focus
  returns to that node if it is still connected and focusable;
  else to the first element matching `[data-bz-cart-trigger]` in
  the document; else to the header cart control if the host
  marks one with that attribute (the recommended marking); else
  to the page main heading if it carries `tabindex="-1"`; else
  focus is left where the browser puts it and the failure is
  silent (no throw, no console error in production). Focus
  return happens when the close begins, not after the 240ms
  exit; the exiting panel is inert from the first exit frame.
- If the host opens the drawer programmatically with no invoking
  gesture (for example after an add-to-cart from a card whose
  button the host chooses not to focus), the recorded invoker is
  whatever held focus; the host may set the `return-focus`
  property to an element or selector to override. The component
  never guesses a trigger by searching for cart icons.

### 3.4 Dismissal paths

All paths funnel through one close-request flow (section 15.3):

| Path | Behaviour |
|---|---|
| Escape key | Topmost overlay only. The native `cancel` event is intercepted, default prevented, and routed to the close-request flow with reason `escape`, so a host veto works identically for every path. |
| Backdrop click / tap | Reason `backdrop`. A press that starts on the panel and releases on the scrim does not close; press and release must both land on the scrim. |
| Close button | Reason `close-button`. |
| Continue-shopping link | Reason `continue`. Emits its own intent event first (section 15.3), then the close request. |
| Swipe-to-close | Reason `swipe`. Section 3.5. |
| Host sets `open` false / calls `close()` | No request event; this is the host's own decision. Lifecycle event fires with origin `host`. |
| Checkout CTA | Never closes the drawer by itself. Emits the checkout intent; the host navigates, opens checkout, or keeps the drawer open with a pending state. |

A host veto (preventing the cancelable request) keeps the drawer
open with focus, scroll, and inert state exactly as they were;
the component does not retry, flash, or announce the veto. The
veto exists for flows like an unacknowledged price increase the
host wants resolved first — and if the host uses it, the host
must render the reason visibly in the notice slot; a silent veto
with no visible explanation is a host defect the showcase
fixtures demonstrate against.

### 3.5 Swipe-to-close

- Gesture surface: the header block and a 24px-wide strip along
  the panel's leading edge, full block size. The scroll region
  and line items never initiate drawer swipe; horizontal gestures
  on a line item belong to that item (or to nothing), so a
  shopper swiping a line to reveal actions can never fling the
  whole cart away.
- The drag handle is a vertical pill, 4px inline by 48px block,
  `--bz-radius-pill`, `--bz-border-strong`, centred on the
  leading edge strip, visible below viewport 768px and hidden at
  768px and above where pointer dismissal (backdrop, close
  button) is primary. It is decorative (`aria-hidden`); the
  gesture is a shortcut, never the only path.
- Tracking is 1:1 with zero lag-smoothing, in the inline-end
  direction only; dragging toward inline-start does nothing (the
  panel does not stretch or rubber-band into the page). The
  scrim opacity tracks the drag fraction linearly.
- Release threshold is spatial, per `motion.md`: past 40% of
  panel inline size, the close completes; below it, the panel
  returns. Velocity never decides. Under reduced motion the
  panel still tracks the finger (direct manipulation), and on
  release cuts instantly to the end state.
- A swipe that the host vetoes returns the panel to rest with the
  return motion; the shopper sees the drawer refuse, which is
  why section 3.4 requires a visible reason for any veto.

### 3.6 Open and close motion

Per `motion.md` 6.1, restated for this component:

- Enter: `transform: translateX(100%)` to `translateX(0)` over
  `--bz-duration-4` (300ms), `--bz-ease-enter`; scrim opacity
  0 to 1 over `--bz-duration-3` (240ms), same easing, same frame.
  Under RTL the panel anchors to the left edge and the translate
  sign flips via the direction sign token; the geometry is the
  mirror image, not a different animation.
- Exit: reverse transform over `--bz-duration-3` (240ms),
  `--bz-ease-exit`; scrim fades over `--bz-duration-2` (180ms).
- Transform and opacity only. The panel is laid out at final
  geometry from the first frame. No width, height, or shadow
  animation; the shadow is pre-painted and moves with the panel.
- Reduced motion (`prefers-reduced-motion` or `motion="reduce"`):
  instant appear and disappear, scrim at full opacity in the same
  frame, identical final geometry, focus, inert state, and
  dismissal paths. End-state parity is exact.
- Interruption wins: a close request during the enter reverses
  from the current transform value; an open during the exit does
  the same. Nothing queues behind an animation, and the
  lifecycle events fire once per completed state change, with
  the interrupted direction's event suppressed if its end state
  was never reached (section 15.3).
- Concurrency: the drawer is a large-surface animation. While it
  enters or exits, no other large-surface animation starts; a
  toast entering over the same corner waits or appears instantly
  if it carries an undo window.

## 4. Slots

Named slots only; there is no default slot. An unnamed child is a
host error and renders nowhere (the validator flags it in
showcase fixtures; the component does not guess where it belongs).

| Slot | Content | When absent |
|---|---|---|
| `free-delivery` | `bz-free-delivery-progress` (host-computed) | Zero height; no placeholder, no reserved space |
| `items-{parcelId}` | That parcel's `bz-cart-line-item` elements, one slot per parcel in the `parcels` property | Parcel section renders its header and subtotal row with an unavailable-items line (section 6.2); it does not collapse silently |
| `items` | Line items for the ungrouped form (no `parcels` property) | Empty state if count is also zero/absent per section 9 |
| `notice` | Undo bar, price-changed acknowledgement, blocked-reason detail, host alert | Zero height |
| `coupon` | `bz-coupon-box` | Zero height; no coupon affordance is invented |
| `empty-actions` | Secondary empty-state action (link or button) | Primary action only |
| `assurance` | Structured trust claim rendered by the host | No assurance line; the drawer invents no claim |

Slot assignment is observed; assignment changes patch the empty
state and section visibility in place without touching focus or
scroll. Slotted content keeps its light-DOM semantics and its own
component contracts; the drawer styles slotted line items only
for block spacing (`--bz-space-5` between items, 0 after the
last in a parcel) and never reaches into their internals.

## 5. Line items inside the drawer

### 5.1 Ownership

Line-item rendering, quantity stepping, remove with undo,
save-for-later, stock and price-changed states belong to
`bz-cart-line-item` and the host. The drawer owns only: which
parcel section an item appears in (by slot), spacing, dividers,
and the summary consequences the host reports back through
`parcels` and the money attributes.

### 5.2 Dividers

Within a parcel, items are separated by spacing alone when the
line item renders carded, or by a 1px `--bz-border` hairline
inset to the gutter when it renders as a list row; the drawer
does not draw both. Between parcels: `--bz-space-8` (24px) gap
plus the next parcel's header row, whose top border is the
divider. No shadow on rows in the scrolling list, ever.

### 5.3 Assumed sibling interface

Until `component-cart-line-item.md` lands, this spec assumes the
line item exposes: a 76x76px thumbnail (88x88px at panel inline
size 560px and up, which the 420px panel never reaches, so 76px
is the drawer size), title clamped to two lines, variant and
seller metadata rows, a 44px quantity stepper, remove and
save-for-later as 44px text buttons, line total aligned
inline-end in a 112px-reserve amount column, and unavailable /
price-changed states that keep the row visible. If the sibling
spec chooses different geometry, the drawer adapts by spacing
only; parcel headers, summary rows, and the footer in this spec
do not change. The audit seat owns reconciling the two files.

## 6. Parcels and subtotals

### 6.1 The `parcels` property

`parcels` is a property (and JSON attribute with the same schema)
holding an array of parcel objects. Identity is `id`, stable and
unlocalised, echoed in events. Fields:

| Field | Type | Rule |
|---|---|---|
| `id` | string, required | Unique within the array; duplicates render the summary error form |
| `sellerId` | string, required | Identity for events; never displayed raw |
| `sellerName` | string, required | Display name, bidi-isolated, truncated grapheme-safely at one line with `title` |
| `itemCount` | count, required | Total units in this parcel, payable and unavailable combined; the header states both when they differ (6.2) |
| `subtotalPoisha` | money, required | Payable items subtotal for this parcel: after item discounts, before delivery, excluding unavailable lines |
| `savingsPoisha` | money, optional | Item-discount saving for this parcel; absent means unknown, not zero, and the row is omitted |
| `unavailableCount` | count, optional | Units excluded from `subtotalPoisha`; absent means zero only when the host asserts it by omitting after a stock check — see honesty rule below |
| `unavailablePoisha` | money, optional | Value of the excluded lines at last known price; shown only when present |
| `deliveryState` | enum, required | `pending`, `exact`, `free`, `unavailable` |
| `deliveryPoisha` | money, conditional | Required when `exact`; required to be 0 or absent when `free`; forbidden as a number when `pending` or `unavailable` |
| `deliveryReason` | string, conditional | Required when `free` ("Free delivery — seller promotion" names the reason) and when `unavailable` |
| `etaLabel` | string, optional | Host-formatted absolute date or range; the drawer never computes or reformats it |

Honesty rules: a `free` delivery without a reason renders as
`pending` with the reason line "Delivery charge to be confirmed"
— free is a claim and needs its basis. An `exact` delivery
without `deliveryPoisha` renders `pending`. A negative or
non-integer money value anywhere renders the summary error form.
`unavailableCount` absent is treated as unknown, not zero, for
the checkout-blocked logic: if any slotted line item reports an
unavailable state to the host, the host must reflect it here;
the drawer cannot see inside line items and does not pretend to.

### 6.2 Parcel section rendering

Each parcel renders, in order:

1. Header row, minimum block size 44px: seller name (15px,
   weight 600, `--bz-text`), and at inline-end the parcel
   subtotal (15px, weight 700, tabular, amount column reserve
   112px, aligned inline-end). A seller icon is not rendered;
   the name is the identity, and a generic shop glyph beside
   every seller is badge soup. When there is exactly one parcel
   and the host sets `hide-single-parcel-header`, the header row
   is omitted and the items render directly; the subtotal still
   appears in the footer summary. The default is to show the
   header even for one parcel, because the seller identity is
   information the shopper needs before checkout.
2. Count line, 13px `--bz-text-muted`: "3 items" or, when
   unavailable units exist, "3 items · 1 unavailable, not
   included in subtotal". The unavailable clause is part of the
   same whole template, not concatenated fragments.
3. The `items-{parcelId}` slot.
4. Parcel delivery row, 13px, icon key `truck` at 16px paired
   with text (meaning never icon-only): exact shows "Delivery
   ৳60" plus `etaLabel` when present; free shows "Free delivery"
   plus the reason; pending shows "Delivery charge calculated
   at checkout"; unavailable shows the reason and marks the
   parcel as blocking checkout (section 8.3). The truck icon
   flips in RTL per the registry.
5. Parcel savings row, only when `savingsPoisha` is present and
   positive: "You save ৳X on these items", 13px,
   `--bz-success-text`, no sale colour, no percent (percent
   belongs to the price-tag grammar, not the drawer).

Multi-parcel carts render one section per parcel in host order.
The drawer never reorders parcels by price, seller name, or
qualification state; host order is the order the shopper will
meet at checkout. A summary line above the first parcel appears
only when there are two or more parcels: "2 parcels from 2
sellers · delivery charged per parcel" (whole template, counts
exact). This line is the drawer's answer to the most common
multi-seller surprise, stated before the shopper reaches the
footer.

Ungrouped form: when `parcels` is absent and the host slots
items into `items`, the drawer renders the items with no parcel
headers and no per-parcel rows. This form asserts a single
undivided cart; the footer summary still requires
`subtotal-poisha` from the host. When `parcels` is present, the
`items` slot is ignored.

### 6.3 Footer summary rows

Definition-list semantics: term and amount rows, amounts tabular,
inline-end aligned, 112px reserve, taka sign in its own span so
digits align across rows (section 14).

| Row | Shown when | Label (default template) | Amount |
|---|---|---|---|
| Subtotal | `subtotal-poisha` valid | "Subtotal" plus, when delivery is not fully included, the qualifier in the same label: "Subtotal (before delivery)" | `subtotal-poisha` |
| Savings | `savings-poisha` present and positive | "Total savings on items" | Negative-signed amount, `--bz-success-text` |
| Delivery | Every parcel `exact` or `free` and host supplies `delivery-poisha` | "Delivery (2 parcels)" with exact parcel count when more than one | `delivery-poisha`; free renders the word "Free" plus reason available in the parcel rows, never "৳0" |
| Delivery pending | Any parcel `pending` | "Delivery" | The words "Calculated at checkout", `--bz-text-muted`, never a number |
| Not included | Any parcel has unavailable units | "Not included: 1 unavailable item" | `unavailablePoisha` sum when the host supplies it per parcel, else no amount |
| Total | Host supplies `total-poisha` and delivery row is exact or free | "Total" | `total-poisha`, 17px weight 700 |

Arithmetic honesty: when `parcels` and `subtotal-poisha` are
both present, the parcel subtotals must sum to `subtotal-poisha`
exactly, in poisha. When `total-poisha`, `subtotal-poisha`, and
`delivery-poisha` are all present, subtotal plus delivery minus
any host-stated order discount must equal total; the drawer
checks only the identities it has all operands for, and a failed
identity renders the summary error form (section 11) and blocks
checkout. The drawer never adjusts a figure to make an identity
hold, never rounds a poisha discrepancy away, and never shows a
total it cannot reconcile. Savings rows are informational and
are never subtracted again in any identity the drawer checks:
`subtotal-poisha` is already after item discounts, and the label
says so where savings appear ("Subtotal after item discounts"
replaces the plain label in that case, still one whole template).

## 7. Free-delivery progress slot

- Placement: directly below the header, above the scroll region,
  full panel width, inline padding matching the gutter, block
  padding `--bz-space-4` when assigned. It does not scroll with
  the items: qualification state is summary information, and a
  shopper who has scrolled to the last parcel still sees whether
  the cart qualifies. It is also not in the footer, where it
  would compete with the checkout CTA and grow the sticky zone.
- The drawer renders nothing of its own here. No threshold, no
  bar, no "add X more" copy, no fallback when the slot is empty.
  The current component's `free-shipping-threshold` attribute,
  its progress bar, its unlocked state, and its celebratory copy
  are deleted in full; the migration table (section 15.5) names
  the replacement.
- Multi-parcel qualification is the slotted component's contract
  (summary count plus one row per parcel, never one aggregated
  bar, per batch 8). The drawer guarantees only the placement,
  the padding, and that the slot content is inside the focus trap
  in DOM order after the close button.
- In the empty state the slot does not render, even if assigned:
  progress toward free delivery for an empty cart is nonsense,
  and batch 8 requires hiding it when the cart is empty. The
  host's component remains assigned and reappears, patched, when
  the first item is added.
- The slot region has no heading, no landmark role, and no live
  region of its own; threshold-crossing announcements belong to
  the slotted component's contract.

## 8. Checkout CTA and footer actions

### 8.1 Amount in label

- Geometry: full footer width, `--bz-control-h-primary` (56px)
  minimum block size, `--bz-radius-md`, primary variant from the
  button pattern (`--bz-primary` fill, `--bz-on-primary` label,
  hover `--bz-primary-hover`). Primary teal at all times,
  including during sales; sale colour never touches the checkout
  action. Icon key `lock` at 18px may precede the label only
  when the host asserts a secure-checkout claim it can stand
  behind; the default is no icon, because a lock glyph is a
  trust claim and the drawer makes none by default.
- Label forms, exactly one of:
  - Total known: "Checkout · Total ৳X" where X is
    `total-poisha`.
  - Delivery pending or mixed: "Checkout · Subtotal ৳X" where X
    is `subtotal-poisha`, and the summary's delivery-pending row
    is visible above it. The word "Subtotal" in the label is
    mandatory in this form; it is what keeps the amount honest.
  - Amount unavailable: "Checkout" with the blocked-reason line
    above stating the total is unavailable. The button is
    disabled-with-reason (section 8.3), never a bare enabled
    "Checkout" that hides a missing amount.
- The amount is tabular, bidi-isolated, in the resolved numeral
  system (Latin by default for prices, section 14), and wraps
  with the verb as one unit: verb and amount never split across
  lines with the amount orphaned. If the label needs two lines
  in Bangla, the button grows (minimum block size, not fixed);
  the amount never truncates and the font never shrinks.
- When the amount changes while the drawer is open (quantity
  change, coupon applied in the slot, parcel added), the label
  patches in place, the button does not resize, pulse, or move,
  and the change is announced once through the drawer's polite
  status region (section 13.3) with the new basis and amount.

### 8.2 Pending checkout

When the host sets `checkout-state="pending"` after a checkout
intent, the CTA keeps its exact label including amount, gains
the button pattern's pending spinner in its icon slot, locks
duplicate activation, and keeps focus if it held it. It uses
`aria-disabled` plus activation locking, not native `disabled`,
so focus is never dropped. The drawer does not close, navigate,
or change any summary figure during pending. If the host's
checkout attempt fails, the host returns `checkout-state` to
`ready` or `blocked` and renders the error in the notice slot;
the drawer never shows a spinner indefinitely on its own
authority — a host that leaves pending set owns that state.

### 8.3 Blocked checkout

`checkout-state="blocked"` with a required `blocked-reason`
enum; the CTA is disabled-with-reason: focusable, `aria-disabled`,
activation locked, and the reason rendered as a visible line
directly above the summary rows, 14px, icon key `warning-triangle`
at 16px paired with text, `--bz-warning-text` on
`--bz-warning-tint` when the reason is resolvable by the shopper,
`--bz-danger-text` on `--bz-danger-tint` when it is not. Colour
is support; the words carry the reason.

| `blocked-reason` | Default reason line | Resolvable in drawer |
|---|---|---|
| `unavailable-items` | "Remove or save the unavailable item to continue" (count-aware whole template) | Yes, via line items |
| `price-changed` | "A price changed since you added it. Review the highlighted item to continue" | Yes, via notice-slot acknowledgement |
| `delivery-unavailable` | "Delivery is not available for one parcel to your area" | No; host offers address change at checkout or item removal |
| `minimum-order` | Host template with exact shortfall amount; the drawer invents no minimum | Yes, by adding items (outside the drawer) |
| `total-unavailable` | "Total unavailable. Refresh the cart to continue" | Retry action in notice slot |
| `summary-mismatch` | "Cart totals could not be verified. Refresh the cart to continue" | Retry; set internally when section 6.3 identities fail, overriding host `ready` |

A blocked drawer is still fully reviewable: items, steppers,
remove, coupon slot, and close all work. Blocking checkout never
locks the cart.

### 8.4 Continue shopping

Demoted to a text link, per Phase 1: centred, 44px minimum
target height (padding, not font size), 15px weight 600,
`--bz-primary-text`, underline on hover and focus, no border, no
fill. It sits below the CTA with `--bz-space-3` gap. It is never
styled as a second button of equal weight, and its copy is plain
("Continue shopping"); confirmshaming variants ("No, I don't
want to save") are banned by the dark-pattern list and by the
validator's copy grep.

### 8.5 Assurance line

Rendered only from the `assurance` slot. The drawer ships no
default trust copy: no "secure checkout", no "easy returns", no
payment marks. A host claim must arrive structured (guarantor,
scope, limit, remedy) through the trust components; free text
slotted here is the host's responsibility and the showcase
fixtures show the structured form only.

## 9. Empty state

Trigger: `item-count` is 0, or `parcels` is an empty array, or
the ungrouped form has no assigned items and no count. An absent
count with assigned items is not empty; assigned items win over
a stale zero count, and the heading omits the count (section
2.2) rather than contradicting the visible items.

- Illustration: the `empty-cart` scene from `empty-scenes-a.md`,
  embedded byte-exact from the manifest body, 120 viewBox,
  rendered at 144px inline size in the drawer (the md size),
  centred, `aria-hidden`, flips in RTL per its registry entry.
  Detail layer visible at this size. No other illustration, no
  icon-font glyph, no emoji.
- Heading: "Your cart is empty", 17px weight 700, one level
  below the drawer heading. Cause line, 14px `--bz-text-muted`,
  one sentence, reason-aware via the `empty-reason` attribute
  (enum `first-run`, `cleared`; default `first-run` only when
  the host has not asserted a reason — this is a presentational
  default, not a data default, and the copy for both reasons is
  specified): first-run "Items you add will appear here.";
  cleared "You removed everything. Your saved items are still in
  your wishlist." — the cleared sentence's second clause renders
  only when the host sets `has-wishlist`; the drawer does not
  assert a wishlist exists.
- Primary action: "Continue shopping", primary variant, 48px,
  minimum inline size 160px, centred. It emits the continue
  intent and requests close with reason `continue`, exactly like
  the footer link; there are not two different continue
  behaviours.
- Secondary action: the `empty-actions` slot (for example a
  wishlist or orders link with a host-supplied href). Absent
  slot, no secondary. The drawer never invents a destination.
- The footer, summary, coupon slot, and progress slot do not
  render. The scroll region contains only the empty block,
  vertically centred in the available space with a minimum top
  padding of `--bz-space-10` so it does not hug the header on
  tall screens.
- Transition to empty while open (last item removed): the empty
  block patches in, the footer patches out, focus moves per
  section 3.3 (undo action first if offered), and the polite
  status region announces "Your cart is now empty" once. The
  drawer does not auto-close on becoming empty; the shopper may
  undo, and closing is their decision.
- Transition from empty to first item while open: footer and
  summary patch in with host-supplied figures; if figures have
  not arrived yet, the summary shows its loading form (section
  11), never zero.

## 10. One-sticky-bar interaction

The page claim protocol (place-order over buy over compare tray
over bottom nav) governs page chrome. The open drawer is not a
claimant in that protocol; it is a modal above it.

- While the drawer is open, the page sticky bar and bottom nav
  are inert (section 3.2) and covered by the scrim. They do not
  hide, unmount, resize, or release their claim; a buy bar that
  was claimed before the drawer opened is still claimed when it
  closes, with its amount and state exactly as the host left
  them. The drawer never writes `--bz-sticky-bar-h`,
  `--bz-bottom-bar-h`, or any scroll-padding token: opening a
  drawer changes no page clearance, so nothing under the scrim
  shifts and nothing jumps on close.
- The drawer footer is the only sticky commit surface while
  open. There is no second checkout affordance inside the
  drawer (no mini-bar above the keyboard, no floating button),
  and the host must not render one inside slotted content.
- Virtual keyboard: if a coupon input in the slot opens the
  keyboard, the panel remains `100dvh` and the footer remains
  visible above the keyboard where the platform resizes the
  visual viewport; the scroll region shrinks, header and footer
  do not. The page bottom nav's keyboard behaviour is irrelevant
  while inert.
- Toasts: page toasts queue behind the modal and are not
  announced over it. An undo or error that belongs to a drawer
  action renders in the `notice` slot. A host toast that fires
  while the drawer is open and is unrelated to the cart waits;
  its auto-dismiss clock does not run while it is covered, per
  the motion concurrency rule for undo windows.
- Closing the drawer never triggers a sticky-bar swap animation.
  The bar that was there is simply uncovered; replacement
  geometry rules (72px bars, 64px nav) are page-chrome concerns
  the drawer does not participate in.

## 11. States matrix

| State | Trigger | Rendering | Checkout |
|---|---|---|---|
| Closed | `open` absent | Dialog closed, panel not in tab order, no inert or scroll-lock residue | n/a |
| Opening / closing | State change in flight | Section 3.6 motion; focus and inert already at end-state values | Locked during exit only |
| Open, populated | Valid parcels or items plus valid subtotal | Sections 6-8 | Per `checkout-state` |
| Open, empty | Section 9 trigger | Section 9; no footer | No CTA rendered |
| Loading | `loading` attribute present | Heading with count if known; three skeleton line rows at real line-item geometry (76px thumb block, title bars, price bar), `aria-hidden`, scroll region `aria-busy="true"`; summary rows as skeleton bars at row geometry; progress slot hidden | CTA rendered disabled-with-reason "Loading your cart", amount omitted, never zero |
| Summary error | Identity failure, invalid money, duplicate parcel id | Items still render and remain operable; summary replaced by one error line with icon key `error-cross` and the `summary-mismatch` copy; retry action from notice slot | Blocked, reason `summary-mismatch` |
| Blocked | `checkout-state="blocked"` | Section 8.3 | Disabled-with-reason, focusable |
| Pending | `checkout-state="pending"` | Section 8.2 | Locked, label and amount retained |
| Already open (second instance) | Section 3.1 | Error line only, no dialog | n/a |
| Offline / stale | Host sets `stale` | Notice-slot host banner is the primary surface; drawer adds "Prices and availability last checked {time}" line above the summary only when the host supplies `checked-at` as an offset datetime; absent `checked-at`, no freshness claim is made | Host decides; drawer does not block on its own |

Loading honesty: skeleton appears only when the host asserts
`loading`; the drawer never shows skeletons as a default first
paint for a cart it already has data for, and never keeps them
past the host clearing the attribute. A host that cannot resolve
loading must move to the summary-error or empty form; an
indefinite skeleton is a host defect the showcase demonstrates
against with a timed fixture.

## 12. Responsive behaviour

### 12.1 Widths

The panel is viewport-anchored chrome, so its width follows the
viewport, while its internal arrangement follows the panel's own
inline size (the `bz-panel` container). In practice the panel is
420px or full-width, and the internal rules are written against
panel size so an embedded showcase frame behaves identically.

| Viewport | Panel | Internal changes |
|---|---|---|
| Below 360px | Full width | Gutter `--bz-space-5` (12px) inline to protect the amount column; summary amount reserve stays 112px; heading count may wrap below the title, never truncates |
| 360-419px | Full width | Gutter `--bz-space-6` (16px) |
| 420-767px | 420px, sheet radius on leading corners | Drag handle visible; swipe enabled |
| 768px and up | 420px | Drag handle hidden; swipe strip still active for touch laptops; gutter `--bz-space-7` (20px) |
| 1440px and up | 420px, unchanged | The drawer does not grow on wide screens; a wider cart is the cart page's job |

### 12.2 Desktop and mobile parity

Same DOM, same order, same actions at every width. Nothing is
hover-only: every action reachable by pointer is reachable by
touch and keyboard. The close button, backdrop, and Escape work
identically; swipe is an additional mobile shortcut, never a
replacement.

### 12.3 Short viewports and landscape

At viewport block size below 480px (landscape phones, split
screen): header minimum drops to 56px, the progress slot remains
but its block padding tightens to `--bz-space-3`, summary rows
compress to 13px with `--bz-space-2` row gaps, the assurance
line (if any) hides, and the checkout CTA stays 56px — the
commit action never shrinks to fit. The scroll region takes
whatever remains, down to a floor where at least one line item's
title and stepper are visible; below that floor the footer
summary collapses to the subtotal row only, with the full
summary available by scrolling the footer itself
(`max-block-size: 45dvh`, footer scrolls internally, CTA pinned
at its block-end). The CTA is visible without any scrolling in
every supported geometry; that is an acceptance check, not an
aspiration.

### 12.4 Zoom and text scaling

At 200% browser zoom and at 200% text scaling the panel remains
full-height, the footer grows with its content, summary labels
wrap above their amounts rather than truncating, and no
horizontal scrolling appears inside the panel. Amounts never
truncate at any scale.

## 13. Accessibility contract

### 13.1 Structure and names

- Native `<dialog>`, named by the heading via
  `aria-labelledby`. Parcel sections are `<section>` elements
  named by their parcel headings via `aria-labelledby`. The
  summary is a definition list. The multi-parcel summary line is
  plain text, not a heading.
- Icon-only controls: the close button only, named by template.
  Every other icon (`truck`, `warning-triangle`, `error-cross`,
  optional `lock`) is decorative beside text that carries the
  meaning, `aria-hidden="true"`, `focusable="false"`.
- Amount accessible names spell the currency: the visible
  "৳1,250" carries a visually-hidden "1,250 taka" and the glyph
  span is `aria-hidden`, per the typography spec's accessible-name
  templates. The checkout CTA's accessible name includes verb,
  basis, and spelled amount, and preserves label-in-name: the
  visible words appear first, in order, in the accessible name.
- Count in the heading is part of the dialog name, so opening
  the drawer announces name and count together.

### 13.2 Keyboard

| Key | Behaviour |
|---|---|
| Tab / Shift+Tab | Cycle within the trap (section 3.3), including slotted content |
| Escape | Close request, topmost overlay only |
| Enter / Space on CTA | Checkout intent, once; duplicates locked while pending or blocked |
| All other keys | Belong to slotted components; the drawer binds nothing else |

No arrow-key model: the drawer is a dialog containing controls,
not a menu, listbox, or toolbar, and it must not borrow those
roles.

### 13.3 Live regions and announcements

One polite status region inside the dialog, rendered once,
mutated in place, visually hidden, never inside a re-rendered
subtree. It announces, once each: amount or basis change while
open ("Subtotal now 1,250 taka, delivery calculated at
checkout"), transition to empty, parcel added or removed while
open ("Parcel from {seller} added"), and blocked-state entry
with its reason. It does not announce quantity changes (the
stepper owns those), threshold crossings (the progress component
owns those), or open/close (the dialog name and focus return
carry those). Assertive announcements are reserved for the
summary-error state appearing while the drawer is open; the
error line itself carries `role="alert"` only on that transition,
not on initial render. Clear-then-set is used so a repeated
identical announcement is still spoken.

### 13.4 Focus visibility

The double focus ring from `focus-forced-colors.md` (2px inner
`--bz-focus-inner`, 3px outer `--bz-focus-ring`, 5px footprint)
applies to every focusable element the drawer renders, with the
inset variant for controls flush against the panel edge. The
scrim-adjacent rule applies at the leading edge: inner band
against scrim, outer against surface. Programmatic heading focus
shows no ring; the first Tab stop shows the full ring.

## 14. Bangla, numerals, and RTL

- Locale resolution: `locale` attribute, then ancestor `lang`,
  then document `lang`, then English. The resolved locale sets
  `lang` on the dialog element. All strings come from the
  `strings` property catalog with label attributes as overrides
  and built-in English defaults; no literal user-facing string
  exists outside the defaults table. Bangla defaults ship for
  every string in this spec and are reviewed Bengali script,
  never Banglish. Reference defaults: heading "আপনার কার্ট",
  close "কার্ট বন্ধ করুন", checkout "চেকআউট", subtotal
  "সাবটোটাল", continue "কেনাকাটা চালিয়ে যান", empty heading
  "আপনার কার্ট খালি". Hosts may override every one.
- Numerals: `numerals` attribute, enum `latn` / `beng`. Default
  per the ratified rule: Latin digits for prices and amounts,
  Bengali digits for prose counts and dates when the locale is
  Bangla. The heading count follows the prose rule; every amount
  follows the price rule; one amount never mixes digit systems.
- Money format: integer poisha in, lakh grouping always
  (`en-IN` / `bn-BD` grouping, never `en-BD`), taka sign prefix
  with no space in its own span, whole taka with no decimals,
  otherwise exactly two decimal places, consistent within the
  summary column. No compact money ("৳1.2k") anywhere in the
  drawer. Formatting is manual; `Intl` currency formatting for
  BDT is not used.
- Bangla layout: heading and labels get line-height 1.55
  minimum; header and footer grow rather than clip; button
  labels wrap to two lines maximum with verb and amount as one
  unit; seller names and product titles truncate grapheme-safely
  with `title`, amounts never truncate. No letter-spacing on
  Bangla text.
- RTL: the panel anchors to the inline-end edge (left under
  `dir="rtl"`), slides from that edge, swipe direction mirrors,
  `truck` and the `empty-cart` scene flip per the registry,
  `close` and `lock` do not flip. All spacing uses logical
  properties; the only physical values are the translate sign
  (via the direction token) and safe-area insets (symmetric by
  construction). Amounts, counts, and seller names are
  bidi-isolated so a Latin amount inside a Bangla or Arabic
  sentence never reorders.

## 15. API

Phase 1 grammar throughout: closed attribute types, one parser
per type, invalid renders unavailable or empty, never zero,
never a default choice. Every attribute has a camelCase
property; pre-upgrade properties are captured. No data defaults:
only presentational and mechanical defaults exist, and each is
named below.

### 15.1 Attributes and properties

| Name | Type | Default | Invalid behaviour |
|---|---|---|---|
| `open` | boolean, presence-only | absent (closed) | n/a |
| `item-count` | count | none | Heading omits count; empty logic per section 9 |
| `subtotal-poisha` | money | none | Summary unavailable form; CTA amount-unavailable form |
| `savings-poisha` | money | none | Savings row omitted |
| `delivery-poisha` | money | none | Delivery row pending form |
| `total-poisha` | money | none | CTA uses subtotal form |
| `checkout-state` | enum `ready` / `blocked` / `pending` | `ready` (mechanical) | Treated as `blocked` with reason `total-unavailable`; an unknown state never enables checkout |
| `blocked-reason` | enum, section 8.3 | none | Blocked without a valid reason renders `total-unavailable` copy |
| `empty-reason` | enum `first-run` / `cleared` | `first-run` (presentational) | `first-run` copy |
| `has-wishlist` | boolean | absent | Cleared copy omits wishlist clause |
| `hide-single-parcel-header` | boolean | absent | Header shown |
| `loading` | boolean | absent | n/a |
| `stale` | boolean | absent | n/a |
| `checked-at` | offset datetime | none | Freshness line omitted |
| `heading-level` | enum 2-6, `none` | 2 (presentational) | 2 |
| `locale` | string | inherited | English defaults |
| `numerals` | enum `latn` / `beng` | per section 14 | Per section 14 |
| `motion` | enum `auto` / `reduce` | `auto` | `auto`; there is no `full` value |
| `theme` | enum `auto` / `light` / `dark` | `auto` | `auto` |
| Label attributes | string | defaults table | Default string |
| `parcels` | property / JSON, section 6.1 | none | Summary error form; items still render |
| `strings` | property catalog | English + Bangla defaults | Per-key fallback to defaults |
| `return-focus` | property, element or selector | recorded invoker | Fallback chain, section 3.3 |

Deleted attributes from the current component, with no alias
shims inside the component (one breaking release, migration
table): `subtotal` (float taka), `currency`,
`free-shipping-threshold`, `heading` (replaced by the strings
catalog and `headingLabel`).

### 15.2 Methods

`show()`, `close()`, `toggle()` remain as host conveniences that
set or clear `open`; they are not a second state channel. All
three are no-ops when the drawer is already in the requested
state, and none emits a close-request: host-initiated changes
are the host's decision, announced by the lifecycle events with
origin `host`.

### 15.3 Events

Grammar `bz-cart-{verb}`, literal names only, `bubbles` and
`composed` true, identity first and unlocalised in every payload,
money as integer poisha plus `currency: 'BDT'`, no-op suppression
everywhere.

| Event | Cancelable | Payload | Fires |
|---|---|---|---|
| `bz-cart-open` | No | `{ origin: 'host' \| 'toggle' }` | After the dialog opens and focus has moved; once per completed open |
| `bz-cart-close-request` | Yes | `{ reason: 'escape' \| 'backdrop' \| 'close-button' \| 'continue' \| 'swipe' }` | On any internal dismissal gesture; if not prevented, the component closes and syncs `open` |
| `bz-cart-close` | No | `{ reason, origin }` | After the dialog closes and focus has returned |
| `bz-cart-checkout` | No | `{ subtotalPoisha, totalPoisha \| null, deliveryState, itemCount, parcelIds, currency }` | On CTA activation when ready; never when blocked or pending |
| `bz-cart-continue` | No | `{ fromEmpty: boolean }` | On continue activation, before the close request |
| `bz-cart-error` | No | `{ code: 'already-open' \| 'summary-mismatch' \| 'invalid-parcels' }` | On entering an error state; once per entry, not per patch |

Ordering: `bz-cart-continue` before `bz-cart-close-request`
before `bz-cart-close`. An interrupted enter that never reached
the open end state fires neither `bz-cart-open` nor a spurious
`bz-cart-close`; the pair stays balanced. The checkout payload
contains amounts the host already owns, echoed for convenience;
it contains no line-item data, no address, and nothing a host
should log beyond amounts and counts.

### 15.4 Controlled contract

The host owns `open` and all cart data. Internal gestures emit
requests; an unvetoed close request closes the drawer and
reflects `open` removal, so a host that does nothing gets
working dismissal, and a host that listens can veto or take
over. Data attributes are read-only inputs: the component never
writes `subtotal-poisha`, `parcels`, or any money value. The one
attribute the component writes is `open`, and only as the
reflection of an unvetoed close request or its own methods.

### 15.5 Migration from the current component

One breaking release; no alias shims inside the component.

| Current | Replacement |
|---|---|
| `subtotal="2580"` (float taka) | `subtotal-poisha="258000"` (integer poisha) |
| `currency` attribute | Deleted; BDT fixed by the taka grammar |
| `free-shipping-threshold` plus built-in bar | Host-computed `bz-free-delivery-progress` in the `free-delivery` slot |
| `heading` attribute | `headingLabel` label attribute or `strings` catalog |
| Default slot for items | `items` slot (ungrouped) or `items-{parcelId}` slots with `parcels` |
| `bz-drawer-open` / `bz-drawer-close` | `bz-cart-open` / `bz-cart-close`, plus cancelable `bz-cart-close-request` |
| `bz-checkout-click` with float subtotal | `bz-cart-checkout` with integer poisha payload |
| `bz-continue-shopping` | `bz-cart-continue` |
| Emoji close glyph and empty-cart glyph | Icon key `close`; `empty-cart` scene from the manifest |

## 16. Performance and patch discipline

- Budget: 4.5KB gzip tier (large composite with modal machinery),
  inside the library and route budgets. The `empty-cart` scene
  body (about 950 bytes raw) is embedded once; no other scene is
  carried. Icons embedded: `close`, `truck`, `warning-triangle`,
  `error-cross`, `lock` — five bodies from the manifest, hash
  checked, no icon font, no external asset.
- Render once on connect; patch in place thereafter. Attribute
  and property changes update the specific text nodes, rows, and
  states they affect. Node identity of the heading, close
  button, CTA, status region, and parcel sections (keyed by
  parcel `id`) survives every patch. A full-subtree re-render on
  any data change is a validator failure.
- Parcel sections reconcile by `id`: added parcels insert,
  removed parcels remove, reordered parcels move their existing
  section node (and its slot) without recreating slotted
  content. Focus inside a moved section survives the move.
- No timers, no polling, no `IntersectionObserver`, no resize
  observer except where the short-viewport footer collapse
  cannot be expressed in CSS alone; if used, it observes the
  panel only and disconnects on close.
- Disconnect while open: deregister from the overlay stack,
  restore inert and scroll-lock state exactly, return focus per
  the fallback chain if focus was inside. A leaked inert subtree
  or a permanently locked page after disconnect is a release
  blocker.

## 17. Dark mode, forced colours, reduced motion

- Dark: surface tiers from `colour-dark-cvd.md`
  (`--bz-surface-overlay` is the panel tier), elevation by
  lightness, no shadow, scrim token dark value, soft tints via
  `color-mix` with static fallback. Standalone precedence:
  `theme` attribute, then host tokens, then OS preference. The
  checkout CTA remains primary teal with its dark-mode token
  pair; savings and warning rows use their dark text/tint pairs.
  No colour value is authored in this component beyond the alias
  block mapping semantic tokens to private names, with light
  literals and a dark media-query override per the token
  architecture.
- Forced colours: panel `background: Canvas; border: 2px solid
  CanvasText` on the exposed leading edge; scrim transparent,
  the border alone separates panel from page. Heading and count
  `CanvasText`; summary amounts `CanvasText`; checkout CTA the
  button rule (`ButtonFace` / `ButtonText` with a visible
  border); continue link `LinkText`; blocked-reason line keeps
  its icon and words with a `CanvasText` border, tint removed;
  empty-scene illustration strokes `CanvasText`; drag handle
  `CanvasText`; focus ring per the forced-colours focus rule,
  never shadow-only. `forced-color-adjust: none` is banned in
  this component; there are no swatches to exempt.
- Reduced motion: section 3.6. Progress-slot and notice-slot
  content keep their own reduced-motion contracts; the drawer
  adds no animation to slotted content.

Token inventory for this component (names only; values from the
canonical colour tables): `--bz-surface-overlay`,
`--bz-surface-muted`, `--bz-text`, `--bz-text-muted`,
`--bz-border`, `--bz-border-strong`, `--bz-primary`,
`--bz-primary-hover`, `--bz-primary-soft`, `--bz-primary-text`,
`--bz-on-primary`, `--bz-success-text`, `--bz-warning-text`,
`--bz-warning-tint`, `--bz-danger-text`, `--bz-danger-tint`,
`--bz-scrim`, `--bz-focus-inner`, `--bz-focus-ring`,
`--bz-space-2` through `--bz-space-10`, `--bz-radius-md`,
`--bz-radius-sheet`, `--bz-radius-pill`, `--bz-radius-round`,
`--bz-control-h-primary`, `--bz-duration-2`, `--bz-duration-3`,
`--bz-duration-4`, `--bz-ease-enter`, `--bz-ease-exit`, and the
shadow level-4 token from the radius/shadow scale. No primitive
`--bz-p-*` token is consumed; no raw hex appears outside the
alias block.

## 18. Showcase fixtures

Curated presets, not a knob editor. Each fixture is labelled
demo data with exact arithmetic:

1. Single parcel, three items, delivery pending: subtotal form
   of the CTA, pending delivery row.
2. Single parcel, exact delivery and total: total form of the
   CTA.
3. Two parcels, one free with reason, one exact: per-parcel
   rows, multi-parcel summary line, progress slot with a
   two-row `bz-free-delivery-progress`.
4. Two parcels, one below its free-delivery threshold: progress
   slot partial qualification, no aggregated bar.
5. Empty, first-run; empty, cleared with wishlist secondary
   action.
6. Blocked: unavailable item; blocked: price changed with
   notice-slot acknowledgement; blocked: minimum order with
   exact shortfall.
7. Pending checkout with amount retained.
8. Loading skeletons, then resolved data in the same fixture.
9. Summary mismatch (parcel sum differs by 100 poisha): error
   form, checkout blocked, items operable.
10. Bangla locale with Bengali prose numerals and Latin price
    numerals; RTL frame with mirrored panel and flipped truck
    and scene.
11. Dark theme; forced-colours emulation; reduced motion.
12. Short-viewport landscape frame proving CTA visibility.
13. Host veto fixture: close request prevented with a visible
    notice-slot reason, demonstrating the non-silent veto rule.
14. Nested overlay fixture: a dialog opened from a line item,
    Escape closes the dialog only.

Demo amounts use lakh grouping visibly (a subtotal above
100,000 taka in one fixture) so grouping is exercised, and no
fixture shows a deadline, stock count, or saving the fixture
data does not support.

## 19. Acceptance checks for appliers

Each check is measurable; "looks right" is not a check.

Modal and focus:

1. Open via a header cart button: focus lands on the heading in
   the same frame the dialog opens; screen reader announces the
   dialog name including count.
2. Tab cycles through close, slotted progress and notice
   controls, every line-item control, coupon slot, CTA, and
   continue link, then wraps; Shift+Tab wraps in reverse. No
   Tab stop exists outside the drawer while open, verified with
   slotted components that have their own shadow roots.
3. Background is inert to pointer, keyboard, and assistive
   technology browsing while open; the page does not scroll by
   wheel, touch, or keyboard; `overscroll-behavior` prevents
   chaining at both scroll ends.
4. Escape closes with reason `escape`; backdrop press-release
   closes with `backdrop`; press on panel, release on scrim does
   not close. A nested overlay consumes the first Escape.
5. Focus returns to the exact invoking element on every close
   path; with the invoker removed while open, focus lands on
   `[data-bz-cart-trigger]`; with neither present, no throw and
   no focus theft from an unrelated element.
6. Host veto of the close request keeps the drawer open with
   focus and scroll untouched, for every dismissal path
   including swipe.
7. Scroll lock: body overflow and scrollbar compensation are
   restored byte-identical after close and after disconnect
   while open; a second overlay opening over the drawer does
   not double-compensate.

Geometry and sticky behaviour:

8. Panel width is `min(420px, 100dvw)` at viewport widths 320,
   360, 390, 768, 1024, 1440; leading radius 24px at 420px and
   above, 0 below; no horizontal scrollbar inside the panel at
   any width, at 200% zoom, or at 200% text scaling.
9. Header, footer, and CTA are visible without scrolling at
   viewport heights 320 (landscape), 568, 844, and 1080; the
   short-viewport collapse keeps the CTA pinned and visible.
10. Opening and closing the drawer changes no page sticky-bar
    height token and moves no page content; the prior sticky
    bar is uncovered unchanged, with its claim intact.
11. Every interactive target measures at least 44px in both
    dimensions, including close, continue link, and slotted
    controls the drawer positions.

Money and parcels:

12. Parcel subtotals summing to the cart subtotal render the
    summary; a 1-poisha discrepancy renders the summary error
    form, blocks checkout with `summary-mismatch`, and leaves
    items operable.
13. CTA label forms: total form only with a reconciled total;
    subtotal form with the word "Subtotal" whenever delivery is
    pending or mixed; amount-unavailable form when no valid
    subtotal exists. No fixture or state renders "৳0", "Free"
    without a reason, or a bare amount implying a total.
14. Free delivery without a reason renders as pending; exact
    delivery without an amount renders as pending; negative or
    fractional poisha anywhere renders the error form.
15. Amounts format with lakh grouping, taka prefix in its own
    span, tabular numerals, decimal consistency within the
    column; 10000000 poisha renders as ৳1,00,000.
16. The built-in threshold is gone: no `free-shipping-threshold`
    attribute, no drawer-rendered progress bar; the
    `free-delivery` slot is zero-height when unassigned and
    hidden in the empty state when assigned.

States and patching:

17. Empty state renders the `empty-cart` scene byte-exact from
    the manifest, primary continue action, no footer, no CTA;
    removing the last item while open patches to empty without
    auto-closing and announces once; undo in the notice slot
    receives focus when it appears after a removal.
18. Quantity change while open patches summary and CTA amount
    in place: focused node identity, scroll position, and CTA
    geometry are unchanged; one polite announcement carries the
    new basis and amount.
19. Blocked states render their reason line with icon and
    words, CTA focusable with `aria-disabled`, activation
    locked, cart fully operable. Pending retains label and
    amount, locks duplicates, keeps focus.
20. Loading renders skeletons at real geometry with
    `aria-busy`, CTA disabled-with-reason and no amount; data
    arrival patches to content with no layout shift beyond the
    skeleton-to-content swap.

Motion, colour, locale:

21. Enter 300ms and exit 240ms, transform and opacity only,
    verified by computed style sampling; reduced motion yields
    instant end states with identical geometry, focus, and
    dismissal paths; swipe tracks 1:1 and dismisses only past
    40% of panel width, in both motion modes.
22. Dark theme renders from tokens with no shadow; forced
    colours renders the section 17 mapping with the scrim
    transparent and the panel border separating it from the
    page; contrast of every text pair meets the canonical
    matrix in both themes.
23. Bangla fixture: all strings in Bengali script, prose count
    in Bengali digits, amounts in Latin digits with lakh
    grouping, no clipping at two-line heading wrap. RTL
    fixture: panel on the left, slide and swipe mirrored,
    `truck` and scene flipped, `close` unflipped, amounts
    bidi-isolated and correctly ordered.
24. Zero emoji codepoints in the component file, its templates,
    and its fixtures, verified by the validator grep; icon keys
    limited to the five named in section 16, each hash-matched
    to the manifest.
25. Gzip size at or under the 4.5KB tier budget; no timers or
    observers beyond the permitted panel observer; disconnect
    while open leaves no inert residue and no scroll lock.

## 20. Conflicts and the side taken

1. **Native `<dialog>` versus the current hand-rolled aside.**
   The current component uses a fixed overlay div with
   `role="dialog"`, a document Escape listener, and no trap.
   Phase 1 prefers native dialog with an overlay stack. Side
   taken: native `showModal()` plus the stack, with a manual
   Tab guard and explicit inert management as a second layer
   for slotted content. If an engine's native inertness proves
   correct for slotted content in the acceptance matrix, the
   second layer stays anyway: it is cheap, and its absence is
   exactly the class of bug that ships silently.
2. **Initial focus: heading versus close button.** The current
   component focuses the close button. Focus guidance allows
   heading or first control. Side taken: heading, so the dialog
   name and count announce before any control, and no control
   is armed for an accidental activation. Close remains the
   first Tab stop.
3. **CTA amount basis.** The button spec's place-order label
   carries the exact payable total; the drawer usually cannot
   know the total because delivery is unresolved. Side taken:
   the amount always carries its basis word — "Total" only when
   reconciled with delivery included, "Subtotal" otherwise. A
   bare amount in the drawer would borrow the place-order
   label's authority without its meaning.
4. **Parcel slots versus one default slot.** The current
   component has one default slot and no grouping. Per-parcel
   subtotals require the drawer to know which items belong to
   which parcel. Side taken: named `items-{parcelId}` slots
   driven by the `parcels` property, plus an ungrouped `items`
   slot for the single-undivided form, and no default slot.
   Dynamic slot names are the cost; guessing grouping from
   line-item attributes would make the drawer read another
   component's data contract, which is worse.
5. **Built-in free-delivery threshold.** The current component
   computes remaining amount and percentage from a threshold
   attribute. Batch 8 deletes it in favour of
   `bz-free-delivery-progress`. Side taken: deleted in full,
   slot provided, no fallback rendering. Hosts using the old
   attribute get the migration table, not a shim.
6. **Continue shopping as button versus link.** The current
   component renders it as a bordered full-width button equal
   in weight to checkout. Phase 1 demotes it to a text link.
   Side taken: text link with a 44px target. The empty state's
   continue action is the exception: with no checkout CTA
   present, it is the primary button.
7. **Swipe surface.** Phase 1 says swipe-to-close on mobile
   without naming the surface. Swiping anywhere on the panel
   would fight line-item gestures and text selection. Side
   taken: header plus leading-edge strip only, 40% spatial
   threshold from `motion.md`, velocity never decisive.
8. **Event names.** Current events (`bz-drawer-open`,
   `bz-drawer-close`, `bz-checkout-click`,
   `bz-continue-shopping`) predate the event grammar. Side
   taken: `bz-cart-*` names per section 15.3 in the one
   breaking release, no dual emission; dual-emitting a
   side-effecting intent like checkout is explicitly banned by
   the event audit.
9. **Currency attribute versus fixed taka.** The current
   component accepts a currency symbol. The taka grammar fixes
   formatting, grouping, and accessible names. Side taken:
   attribute deleted; amounts are BDT, formatted by the
   grammar, and the payload says so.
10. **Panel width.** Spacing spec says `min(420px, 100vw)`;
    some marketplace drawers use 400px. Side taken: 420px as
    specified, with `100dvw` for the full-width case so mobile
    browser chrome does not cause overflow. The 20px buys the
    112px amount column plus a two-line Bangla title without
    squeezing the stepper.
11. **Toast placement while open.** The toast stack is page
    chrome; undo for a drawer removal must be reachable inside
    the modal. Side taken: drawer-scoped notices render in the
    `notice` slot inside the dialog; page toasts queue behind
    the scrim with their clocks paused. The drawer does not
    raise its own z-index to chase the toast stack, because
    the overlay stack, not z-index arithmetic, decides what is
    topmost.
12. **Sibling line-item spec absent.** `component-cart-line-item.md`
    did not exist when this seat ran. Side taken: state the
    assumed interface explicitly (section 5.3) and confine the
    drawer's dependence to spacing and slots, so reconciliation
    is a geometry check, not a redesign.

## 21. Host obligations summary

- Supply exact integer-poisha figures and parcel data; reconcile
  before rendering, because the drawer checks identities and
  blocks on mismatch.
- Compute free-delivery eligibility per scope and slot
  `bz-free-delivery-progress`; never ask the drawer to derive it.
- Mark the cart trigger with `data-bz-cart-trigger` so focus
  return has its documented landing place.
- Render blocked and veto reasons visibly in the notice slot;
  never veto or block silently.
- Keep the page sticky-bar claim stable across drawer open and
  close; render drawer-scoped undo and errors in the notice
  slot, not the page toast stack.
- Resolve loading, pending, and stale states honestly: the
  drawer renders what the host asserts and invents nothing to
  fill a gap.
