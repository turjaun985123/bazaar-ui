# BazaarUI redesign — bz-toast-stack specification

Designer seat 61 of 100, Phase 2 (design). Design spec only; no product
code. This file is the complete redesign contract for `bz-toast-stack`
for Phase 3 appliers. It binds, and does not restate as optional:

- Phase 1 research integration: toast and notification depth (boundary,
  queue, dedupe, duration, dismissal, placement, modal behaviour,
  live regions, success-confirmation patterns, API), error states
  (toast never carries an actionable error), loading states
  (optimistic only where reversible), wishlist and cart removal undo,
  promo-banner ethics (promo, toast, and interstitial never
  co-present), API and event grammar, focus and live-region law,
  Bangla and RTL readiness, dark-pattern ban list.
- `colour-light.md` and `colour-dark-cvd.md` as the only canonical
  colour values. This spec names tokens only and invents no hex.
  Toast bodies sit on `--bz-surface-overlay` with a semantic edge and
  icon; tint tokens are for inline banners, never toast bodies
  (colour-dark-cvd section 4).
- `spacing-layout.md` section 6.4 for the toast offset
  (`inset-block-end: calc(var(--bz-sticky-bar-h) + 16px)`, inline-end
  gutter, safe-area), `radius-shadow-elevation.md` for radius-md,
  shadow level 3, and the toast band below modal; `motion.md`
  section 6.2 for entry, exit, stacking, and reduced-motion parity;
  `focus-forced-colors.md` for the double ring and the forced-colors
  overlay mapping; `typography.md` for type roles and Bangla
  line-heights; `icons-status.md` section 2 for the closed semantic
  icon set; `buttons.md` for action and ghost patterns.
- Sibling specs: `component-promo-banner.md` conflict P12 (the
  campaign registry records promo presence; honouring it is this
  seat's contract, section 10.3), `component-cart-drawer.md`
  sections 3.2 and 10 (page toasts queue behind the modal; undo
  belonging to a drawer action renders in the drawer's `notice`
  slot), `component-cart-line-item.md` section 8 (fixed 10s undo,
  host restorable-window contract, focus after removal and undo),
  `component-checkout-section-sticky-bars.md` section 9.2 (checkout
  suppresses info/success except undo and rollback; no toast covers
  the primary action), `component-mobile-bottom-nav.md` section 9.1
  (toast offset clears whichever bar is claimed).

The current component is non-conforming in ways this spec deletes,
not restyles: text glyphs (check mark, bang, letter i, multiplication sign) instead of keyed
custom SVG icons, no `warning` kind, unknown kind silently coerced
to `info`, a 4000ms default duration below every Phase 1 floor,
`duration: 0` persistence available to any kind without limit, no
queue cap, no dedupe, no dismissal reasons, physical `right`/`bottom`
placement, a `z-index` of 2147483000 that outranks modal dialogs,
28px close target, sub-44px action, hover/focus pause that restarts
the full duration instead of resuming the remainder, one polite
live region carrying the visible stack itself, no assertive region,
no modal or promo awareness, no checkout suppression, and a `show`
alias. None of that survives. There are no alias shims; the redesign
ships in the one breaking release Phase 1 prescribes, with a
migration table (section 16).

## 0. The honesty law for this component

A toast is a transient echo of the user's own action or a
reversible-action window. It is not a message channel, not an error
surface, not a notification centre, and not a marketing slot that
happens to float. Every rule here is a hard gate; a render or a
`push` acceptance that breaks one is a defect.

1. **If losing it loses information, it is not a toast.** Anything
   the buyer must still be able to read after 10 seconds — an
   actionable error, a money state, an order status, a seller
   message, a price drop they subscribed to, a refund milestone —
   belongs to `bz-alert`, inline section content, `bz-error-summary`,
   a confirmation panel, or the notification centre/inbox. The toast
   may echo such a fact only while the persistent record is rendered
   at its source at the same time.
2. **Never an actionable error.** `kind: "error"` is echo-only: it
   mirrors a failure simultaneously rendered persistently at its
   source. It never carries payment, order, OTP, coupon, stock, or
   money facts, and its action, if any, is never the only recovery
   path. A toast-only failure anywhere in a host flow is a host
   defect the validator flags in fixtures (section 18).
3. **No data defaults.** Absent or empty title and message, unknown
   kind, unknown category, and invalid duration return `null` and
   render nothing. The component invents no copy, no kind, no
   deadline, no amount, and no success. Success echoes appear only
   after host confirmation, never optimistically for payment, order,
   OTP, coupon amount, delivery charge, or stock.
4. **Undo is a real window or it does not render.** An undo action
   promises the host can restore the exact prior state — position,
   quantity, price records, acknowledgement state — for the full
   stated window. A host that cannot restore does not get an undo
   button; it gets a confirmation step or a persistent recovery
   affordance instead. The window is fixed at 10s everywhere
   (section 7.3) and is stated in the accessible name, never ticked
   visually as pressure. No progress bar, no countdown ring.
5. **One announcement per user action, page-wide.** If the source
   surface announces, the toast is visual-only (`announce:
   "visual-only"`) or does not exist. The toast never adds a second
   announcement for the same action, and never announces what it did
   not show.
6. **No sensitive content.** No OTP codes, PINs, full phone numbers,
   addresses, payout identifiers, or typed secrets in title, message,
   announcements, events, or logs. The component cannot detect all
   of these; the host contract (section 15) and fixture validator
   ban the known patterns. Events carry identity and reason, never
   toast text.
7. **Suppression is honest, never silent loss of a protected
   toast.** Info/success echoes may be suppressed by surface and
   promo rules (section 10); undo, warning, error-echo, and rollback
   toasts are never suppressed by promo or checkout rules, never
   dropped by overflow, and every drop or suppression emits a
   dismissal event with its reason so the host can reconcile.
8. **Colour is never the only signal.** Kind is carried by icon
   shape, a visually-hidden kind word in the announcement, and the
   title text itself. The semantic edge and icon colour are the
   third cue, never the first.

## 1. Component and responsibilities

| Surface | Owns | Never owns |
|---|---|---|
| `bz-toast-stack` (page placement) | Queue, dedupe, timing, pause, dismissal, two live regions, placement above sticky chrome and below modal | The truth of any claim, money formatting, the persistent record, inbox content |
| `bz-toast-stack` (inline placement) | The same queue contract rendered in flow inside a modal's `notice` slot (section 10.2) | Page placement, sticky-bar clearance |
| Host | Whether a toast is warranted at all, copy truth, restorability for undo, the persistent source record, surface declaration, focus shortcut, frequency policy beyond the caps here | Rendering inside the shadow root, inventing a second stack to bypass caps |
| `bz-alert` / error summary / inline section | Actionable errors, money state, anything that must persist | Transient echo |
| Notification centre / inbox | Durable world-events, grouping, read state, push subscription | Echo of the action just taken |

One page-placement stack per page. A second page stack is a host
error: it renders nothing, and every `push` on it returns `null`
(the first connected page stack owns the page; registration is via
the shared registry in section 10.1). Inline stacks are exempt —
one per modal surface that needs in-modal undo — because they are
scoped to that modal and inert with it. Hosts must not create
per-feature stacks to multiply the visible cap; the cap is a page
budget, not a per-component allowance.

The stack renders correctly standalone (showcase fixture, seller
page) with no shell ancestor: absent `--bz-sticky-bar-h` it falls
back through its alias block to the safe-area-only offset
(section 4.3), and absent overlay or campaign registries it behaves
as if no modal and no promo were present.

## 2. Kinds, categories, and the admission gate

Two orthogonal axes. `kind` is severity presentation; `category`
is why the toast exists and which protections it gets. Both are
closed vocabularies; unknown values reject the push.

### 2.1 Kind (closed)

| Kind | Icon key | Edge / icon token | Live region | Meaning |
|---|---|---|---|---|
| `success` | `check-disc-fill` | `--bz-success` edge, `--bz-success-text` icon | polite | The user's action completed, host-confirmed |
| `info` | `info-circle` | `--bz-primary` edge, `--bz-primary-text` icon | polite | Neutral echo of the user's action or a state they caused |
| `warning` | `warning-triangle-fill` | `--bz-warning` edge, `--bz-warning-text` icon | polite | Completed with a consequence the buyer should notice; non-blocking |
| `error` | `error-cross` | `--bz-danger` edge, `--bz-danger-text` icon | assertive | Echo only, mirroring a persistent failure at its source |

Info has no hue of its own (colour law): primary-soft thinking
applies to inline surfaces; on the overlay body the info edge is
`--bz-primary` and the icon `--bz-primary-text`. Warning is not a
marketing severity dial: a discount ending, a voucher expiring, or
stock running low is never `warning`. Those are promo or stock
surfaces with their own honesty gates, and a warning toast carrying
them is a validator defect in fixtures.

### 2.2 Category (closed)

| Category | Kinds allowed | Action allowed | Protected | Use |
|---|---|---|---|---|
| `echo` | success, info, warning | navigate, retry | no | Default. Echo of the user's own completed action |
| `undo` | success, info | undo only | yes | Reversible-action window (removal, save-for-later, wishlist removal, compare remove, address delete) |
| `rollback` | warning, error | retry, navigate | yes | An optimistic action failed and was rolled back; the source surface shows the restored state persistently |
| `error-echo` | error | navigate, retry | yes | Mirror of a persistent failure rendered at its source |
| `marketing` | info | navigate | no | Host campaign notice under the caps in section 10.4 |

Category defaults to `echo` when absent — this is a mechanical
default, not a data default, and it is the least-protected value, so
omission can only lose protection, never gain it. `category: "undo"`
requires an action with `actionKind: "undo"`; an undo action under
any other category rejects. `rollback` and `error-echo` require the
host to have rendered the persistent record first; the component
trusts the declaration and the fixture validator checks the pairing
(section 18, TS-04).

Protected means: never dropped by overflow, never suppressed by
promo or checkout rules, preempts queued unprotected toasts, and
its timer never runs while covered by a modal (section 10.2).

### 2.3 Admission gate

`push` validates synchronously and returns `null`, rendering
nothing and emitting nothing, when any of these holds:

- `kind` absent or outside the closed set. There is no coercion to
  `info`; the legacy silent coercion is deleted.
- Both `title` and `message` absent or empty after trimming.
  Either alone is sufficient; neither is invented from the other.
- `category` outside the closed set, or a kind/category/action
  combination outside the table in section 2.2.
- `duration` present and not a finite number, negative, above
  10000, or `0` for a category/kind that may not persist
  (section 7.4); `duration` present and not exactly 10000 for
  `category: "undo"` (section 7.3).
- `action` present without a non-empty label, or with an
  `actionKind` outside `undo` / `navigate` / `retry`, or more than
  one action. There is no second-action slot and no action array.
- `href` present on a non-navigate action, or failing the URL
  allowlist (section 12.3).
- `key` present and not a non-empty string.
- `announce` outside `auto` / `visual-only`.
- The stack is a duplicate page stack (section 1), or `disabled`
  is set (section 12.1).

Rejection is total: no partial toast, no fallback kind, no event.
Hosts that need to know why validate before pushing; the component
does not emit a rejection event, because a rejected toast is a host
programming error, not a user-facing state.

## 3. Anatomy

One toast, in DOM order:

```text
+----------------------------------------------------------+
| [icon]  Title text (body-strong)              [close 44] |
|         Message text (small, muted)                      |
|         [Action label]  (44px target, label role)        |
+----------------------------------------------------------+
  ^ 4px semantic edge on the inline-start side
```

- **Edge:** 4px inline-start border in the kind fill token
  (`--bz-success`, `--bz-primary`, `--bz-warning`, `--bz-danger`),
  inside the radius. The remaining three sides carry the 1px
  hairline `--bz-border` (light) / `--bz-border-strong` (dark,
  per colour-dark-cvd overlay edge rule). The edge flips with
  direction because it is inline-start, never physical left.
- **Icon:** 20px glyph from the keyed set (section 11.1) in a
  28x28px tile, `--bz-radius-sm`, kind tint background
  (`--bz-success-tint`, `--bz-primary-soft`, `--bz-warning-tint`,
  `--bz-danger-tint`) with the kind text token as glyph colour.
  The tile is decorative; the icon is `aria-hidden`. The tint is
  confined to the tile — the body stays `--bz-surface-overlay` for
  every kind, so a stack keeps one body colour and varies edge,
  icon, and word.
- **Title:** `body-strong` role (0.9375rem, weight 600), `--bz-text`,
  Bangla line-height per typography table. Maximum two lines;
  beyond that the host copy is wrong, not the layout — the toast
  grows, it never truncates with an ellipsis, because truncated
  echo text is lost information pretending to be shown.
- **Message:** `small` role (0.8125rem), `--bz-text-muted`, maximum
  three lines by the same grow-never-truncate rule. Message is
  omitted entirely when absent; no empty row, no reserved height.
- **Count badge:** dedupe count (section 6.2) renders as a pill
  after the title: `--bz-surface-muted` background, `--bz-text`,
  `badge` role, text `×{count}` with tabular numerals. It appears
  only at count 2 or above.
- **Action:** one button or link, `label` role (0.875rem, weight
  600), `--bz-primary-text`, minimum 44px block size and 44px inline
  size, inline padding 12px, `--bz-radius-sm`, hover background
  `--bz-primary-soft`, underline on hover only. Verb-plus-object
  label supplied by the host ("Undo", "View cart", "Try again" are
  complete only where the object is unambiguous from the title;
  "Undo removal of {title}" is the template where it is not).
  Undo actions additionally carry the `undo` icon key at 16px
  before the label; navigate and retry actions are text-only, so
  the undo affordance is recognisable by shape as well as word.
- **Close:** 44x44px ghost button, `close` icon key at 20px,
  `--bz-text-muted`, hover `--bz-surface-muted` background and
  `--bz-text` glyph, `--bz-radius-sm`. Accessible name from the
  catalog template "Dismiss: {title}" (section 11.2), never a bare
  "Dismiss" repeated identically down the stack.
- **Body:** `--bz-surface-overlay`, `--bz-radius-md` (pill toasts
  are banned; multi-line Bangla in a pill clips its own padding),
  shadow level 3 (`--bz-shadow-3`), padding 12px block, 12px
  inline-end, 16px inline-start (edge plus breathing room), gap
  12px between icon tile and text column. Minimum block size 56px
  so a one-line toast still presents two 44px targets without
  crowding; the close and action targets never shrink to fit.

Text is escaped data, always: title, message, and action label are
inserted as text nodes, never parsed as HTML. There is no slot for
toast content, no rich text, no image, no avatar, no product thumb.
A toast that needs a picture is a card or an inbox item.

## 4. Placement and geometry

### 4.1 Page placement

- `position: fixed`, `inset-inline-end: max(16px,
  env(safe-area-inset-right))` in LTR terms — expressed with logical
  properties and symmetric safe-area handling per spacing law: the
  inline inset is `max(16px, env(safe-area-inset-left),
  env(safe-area-inset-right))` applied to the inline-end side, so
  landscape notches never cover the stack on either side.
- `inset-block-end: calc(var(--bz-sticky-bar-h) + 16px)`. The shell
  publishes `--bz-sticky-bar-h` (72px plus safe-area while a buy or
  place-order bar is claimed, otherwise `--bz-bottom-bar-h`, 64px
  plus safe-area or 0). The stack consumes the token; it never
  measures bars, never hardcodes a bar height, and never covers the
  claiming bar or its primary action. When the claim changes, the
  offset changes in the same frame as the bar swap (instant cut,
  `--bz-duration-0`); the stack does not animate its offset.
- Width: `min(360px, calc(100dvw - 32px))`. At 320px viewport the
  toast is 288px wide with 16px gutters both sides. There is no
  centre placement, no top placement, and no placement attribute:
  one anchor, bottom-inline-end, on every surface, so buyers learn
  one place to look and hosts cannot scatter echoes.
- Stack direction: column, newest nearest the anchor edge
  (block-end), older toasts above it. Gap 12px between toasts.
  Reading and tab order is DOM order, oldest first; visual order
  is the reverse, which is why the live region, not visual scan,
  carries sequence for assistive technology (section 9).
- The host element itself is `pointer-events: none`; each toast is
  `pointer-events: auto`. The empty stack never blocks clicks,
  taps, or scroll over the page corner.
- Maximum stack block size: `calc(100dvh - var(--bz-sticky-bar-h)
  - 96px)`. The visible cap (section 6.1) keeps real stacks far
  below this; the bound exists so a pathological host cannot cover
  the viewport. Overflow beyond the bound queues; it never scrolls
  inside the stack.

### 4.2 Inline placement

`placement="inline"` renders the stack in flow: `position: static`,
width 100% of its container, no sticky-bar offset, no safe-area
inset. It exists for exactly one job: undo and rollback notices
inside a modal surface (cart drawer `notice` slot, filter sheet,
media viewer), where the page stack is inert behind the scrim.
Visible cap is 1; further pushes queue under the same rules. The
inline stack inherits the modal's inertness and focus trap by
being inside it; its action and close are ordinary tab stops in
the modal's order. When the modal closes with an inline toast
still live, the host either dismisses it (reason `programmatic`)
or re-pushes the same key to the page stack; the component does
not teleport toasts between stacks, because focus and timer state
must not jump surfaces silently. The undo window clock keeps
running across that host re-push only if the host re-pushes within
the same frame; otherwise the remaining time is whatever the host
declares, and overstating it is a host honesty defect.

### 4.3 Standalone fallbacks

The alias block maps semantic tokens to private `--_*` names with
light literals and a dark media-query override (token architecture
law). `--bz-sticky-bar-h` is a shell token, not a semantic colour
token; the alias is `var(--bz-sticky-bar-h, env(safe-area-inset-
bottom, 0px))`, so a standalone stack clears the home indicator
and nothing else. No other fallback chains in body CSS.

### 4.4 Stacking band

Toasts sit in the toast band: above sticky chrome and popovers,
below modal dialogs and sheets (radius-shadow-elevation section 7).
Arrival order never promotes a toast above a modal. No `--bz-z-*`
token name is delivered yet (header conflict C17, bottom-nav C10);
interim ruling, same as those seats: band role only, the shell
assigns the numeric value, and the component contains no numeric
`z-index` literal beyond the single shell band value the applier
copies from the shell recipe. The legacy 2147483000 is deleted.
Seat 85 names the band tokens inside the semantic cap.

## 5. States

Per toast:

| State | Entry | Rendering | Exit |
|---|---|---|---|
| Queued | Admitted beyond visible cap | Not rendered, not announced, clock not started | Promoted FIFO (section 6.1), dropped by overflow, or dismissed programmatically |
| Entering | Promoted to visible | Motion section 6.2 entry; clock starts at insertion, not after animation | Settled after 240ms (0 under reduced) |
| Visible | Settled | Full anatomy, clock running unless paused | Timeout, close, action, swipe, programmatic, replaced, clear |
| Paused | Hover, focus within, touch hold, document hidden, modal covering page stack | Identical rendering; no visual pause indicator, no progress bar to freeze | Last pause source releases; resumes with remaining time |
| Persistent | `duration: 0` admitted (section 7.4) | Identical rendering; close always present | Close, action, swipe, programmatic, clear only |
| Exiting | Dismissal decided | Motion section 6.2 exit; removed from tab order immediately, `aria-hidden` during exit | Removed from DOM after 180ms (0 under reduced); dismissal event fires at decision, not after exit |
| Dismissed | Removed | Gone; id retired | Terminal. The same key may be pushed again as a new toast |

Per stack: empty (renders nothing, no surface, no reserved space),
active, suppressed-surface (section 10.3: unprotected pushes
rejected with a suppression dismissal event), modal-covered (page
stack inert with the background, clocks paused, announcements
held, section 10.2), disabled (section 12.1).

There is no loading state, no skeleton toast, and no pending toast:
a toast asserts a completed fact or an open undo window. Pending
belongs to the button or section that started the work. A host
that pushes "Adding…" and updates it to "Added" is using the toast
as a progress surface; the dedupe update mechanism (section 6.2)
exists for repeated completed actions, and the validator flags
pending copy in fixtures.

## 6. Queue, dedupe, and overflow

### 6.1 Visible cap and FIFO queue

- Visible cap: 3 at viewport width 768px and above, 2 below 768px,
  1 for inline placement. The cap is read from the viewport, not a
  container, because the page stack is viewport chrome; crossing
  the threshold with toasts live re-caps immediately — excess
  visible toasts return to the head of the queue in their original
  order with remaining time preserved, they are not dismissed.
- Queue cap: 5 queued beyond the visible cap. Total admitted
  (visible plus queued) therefore never exceeds 8 desktop, 7
  mobile, 6 inline.
- Promotion is FIFO within protection class: when a visible slot
  frees, the oldest queued protected toast promotes first;
  otherwise the oldest queued toast. A protected toast never waits
  behind an unprotected one, and an unprotected toast already
  visible is never evicted to make room — preemption applies to
  the queue, not to what the buyer is already reading.
- The clock starts at promotion to visible, never at push. A
  queued toast has consumed none of its duration, however long it
  waited, because the buyer has not seen it.

### 6.2 Dedupe by key

A push whose `key` matches a live (visible or queued) toast updates
that toast in place instead of creating a second one:

- Title, message, kind, category, and action are replaced by the
  new values (validated as a fresh push first; an invalid update
  rejects and leaves the existing toast untouched).
- The count increments and renders per section 3. The count is
  exact, never capped, never compacted; `×12` means twelve.
- Position does not change. A deduped toast does not jump to the
  anchor edge, does not re-enter, and does not steal the newest
  slot. Sibling toasts do not move.
- Timer: remaining time resets to the full computed duration,
  at most 3 extensions per toast lifetime. The fourth and later
  dedupe updates content and count without extending. This bounds
  a repeating action (add-to-cart spam) from pinning a toast
  forever while still giving the buyer a fresh window for the
  first few repeats. Undo category is exempt from extension
  counting in one direction only: an undo dedupe never extends
  beyond 10s from the latest action, and each undo update is a
  new restorable state the host must honour for its full window.
- Announcement: no re-announcement unless kind escalates
  (info/success to warning, anything to error) or category becomes
  `rollback`/`error-echo`. Escalation announces once through the
  new kind's region. Count-only updates are silent; the badge is
  visual, and its text is part of the toast's accessible
  description for anyone who navigates to it, not a live update.
- `bz-toast-update` fires with `previousValue` (section 12.4).

Dedupe keys are host-chosen stable strings, conventionally
`{entity}:{entityId}:{action}` (for example `cart:{variantId}:add`).
Keys are identity, never localised, never rendered.

### 6.3 Overflow

When admission would exceed the queue cap:

1. If the incoming toast is unprotected and the queue holds any
   unprotected toast, the oldest queued unprotected toast is
   dropped (dismissal reason `overflow`) and the incoming toast
   queues. Info drops before success where both are queued: the
   oldest queued `info` first, then oldest queued `success`, then
   oldest queued unprotected `warning`-kind echo.
2. If the incoming toast is protected, it displaces the oldest
   queued unprotected toast by the same order. If the queue holds
   only protected toasts, the incoming protected toast still
   queues and the queue cap is exceeded by protected toasts only —
   a protected toast is never dropped to satisfy a cap. The
   visible cap still applies; excess protected toasts wait.
3. If the incoming toast is unprotected and every queued toast is
   protected, the incoming toast itself is dropped with reason
   `overflow` and `push` returns its id (admission happened;
   dismissal follows immediately and the event says why). Returning
   the id keeps host bookkeeping uniform; returning `null` is
   reserved for validation rejection.

Visible toasts are never overflow-dropped. Dropped queued toasts
were never rendered or announced; the dismissal event is their
only trace, which is correct: the buyer never saw them, and the
host learns its echo budget was exceeded.

## 7. Duration and the clock

### 7.1 Computed duration

Absent a host `duration`, duration is computed from content so
longer copy gets longer to be read:

```text
graphemes = grapheme count of title + message (Intl.Segmenter,
            granularity "grapheme"; fallback: code points)
base      = 5000ms
extra     = max(0, graphemes - 40) * 50ms, rounded up to 500ms steps
computed  = min(10000, base + extra)
```

Floors then apply by kind and category: action-bearing minimum
5000ms (already met), `warning` minimum 8000ms, `error` minimum
8000ms, `rollback` minimum 8000ms. The cap is 10000ms for every
auto-dismissing toast. Grapheme counting is Bangla-safe: conjuncts
and vowel signs count as the reader sees them, not as code units.

### 7.2 Host duration

A host `duration` is honoured only inside the same bounds: at or
above the applicable floor, at or below 10000, or exactly 0 where
persistence is allowed. Outside the bounds the push rejects
(section 2.3) rather than clamping silently — a host asking for
2000ms on a warning has a bug, and silent clamping would hide it
while changing behaviour the host tested against.

### 7.3 Undo window

`category: "undo"` duration is exactly 10000ms, everywhere, for
every removal surface (cart line, wishlist, compare, address,
saved item). Host `duration` must be absent or exactly 10000.
Sibling specs that say 8–10s are read as pre-toast-law drafting;
cart-line-item conflict C4 already took this side. The window is
stated in the accessible name via the catalog template
("{title}. Undo available for 10 seconds.") and nowhere ticked,
barred, ringed, or counted down visually. After timeout the toast
dismisses with reason `timeout` and the host may then finalise
the removal; before timeout the host must keep the state
restorable, including across dedupe updates (section 6.2) and
pause (section 7.5). Pause extends wall-clock presence; the
restorable obligation extends with it. A host that finalises on a
wall-clock 10s while the toast is pause-extended breaks the
contract; finalisation keys off the dismissal event, never a
parallel host timer.

### 7.4 Persistence

`duration: 0` (persistent until dismissed) is admitted only for
`warning` kind and `error-echo`/`rollback` categories, at most one
persistent toast visible per stack at a time. A second persistent
push queues until the first dismisses; it never displaces it.
Persistent is never available to success, info, echo, undo, or
marketing. Nothing survives navigation: the stack holds no
storage, writes no local or session state, and a page load starts
empty. Durable facts belong to the inbox.

### 7.5 Pause and resume

The clock runs only while all of these hold: document visible,
pointer not hovering the toast, focus not within the toast, no
touch hold on the toast, and (page stack) no modal covering the
stack. Pause sources are reference-counted per toast; the clock
resumes with the remaining time when the last source releases.
Resume never restarts the full duration (the legacy behaviour is
deleted). Hover pause applies per toast, not per stack: hovering
one toast does not freeze its siblings. Focus pause applies while
focus is on the action or close; tabbing away resumes. Touch hold
is a pointerdown on the toast body held 300ms or longer without
swipe movement; it pauses while held and for 2000ms after release,
so a buyer who grabbed the toast to read it is not punished on
release. Document-hidden pauses every clock; returning to the tab
resumes remainders, so an undo window is never consumed by a
background tab.

## 8. Dismissal

### 8.1 Reasons (closed)

`timeout`, `close`, `action`, `swipe`, `programmatic`, `replaced`,
`overflow`, `clear`. Every dismissal emits `bz-toast-dismiss` with
exactly one reason (section 12.4). `replaced` is reserved for the
suppression paths where the component, not the host, ends a toast
that was admitted: suppression of a
queued unprotected toast when the surface becomes checkout
(section 10.3) dismisses with `replaced` and
`suppressedBy: "surface"` in the detail. Overflow keeps its own
reason; the two are never conflated.

### 8.2 Paths

- **Timeout:** clock expiry (section 7). Never for persistent.
- **Close button:** always present on every toast, including
  undo and persistent. Dismissing an undo toast by close forfeits
  the window immediately; the host finalises on the event.
- **Action:** activating the action emits `bz-toast-action` first,
  then dismisses with reason `action`. Navigate actions with
  `href` perform native navigation and emit before navigation;
  the dismissal event may not be observed by the departing page,
  which hosts must not depend on. Undo and retry actions are
  button intents; the host executes and answers with restored
  state or a rollback toast, never by keeping the same toast open
  as a spinner.
- **Swipe:** horizontal drag toward inline-end dismisses past a
  threshold of 64px or 40% of toast width, whichever is smaller.
  Drag tracks the pointer 1:1 with no easing, no momentum, no
  spring. Below threshold on release, the toast returns at
  `--bz-duration-2` / `--bz-ease-enter` (instant cut under
  reduced motion; tracking itself is direct manipulation and is
  permitted in both modes). Swipe never starts on the action or
  close buttons, never blocks vertical page scroll (axis lock:
  vertical movement beyond 12px before horizontal threshold
  cancels the swipe and releases the gesture to scroll), and is
  never the only dismissal path — close is always rendered.
  Direction follows logical inline-end, so RTL swipes toward the
  left. `touch-action: pan-y` on the toast body.
- **Programmatic:** host `dismiss(id)`; unknown or already
  dismissed id is a no-op with no event (no-op suppression).
- **Clear:** host `clear()` dismisses visible and queued toasts,
  one event per toast, reason `clear`, oldest first. Clear is a
  host route-change tool, not a buyer control; there is no
  clear-all button in the stack, because a stack needing one has
  already exceeded its budget.

### 8.3 Veto

`bz-toast-dismiss` is cancelable only for reasons `close` and
`swipe` — the two buyer-initiated paths a host may legitimately
veto (for example, a host mid-restore). A vetoed dismissal leaves
the toast fully live: clock state unchanged (a vetoed swipe does
not pause or reset), focus unchanged, no second event. Timeout,
action, programmatic, replaced, overflow, and clear dismissals are
facts, not requests, and are not cancelable. This matches the
Phase 1 event law: cancelable only where the host may veto.

### 8.4 Focus on dismissal

Dismissal never drops focus to `body` by the library's doing.
When the dismissed toast held focus (action or close focused):

1. Focus moves to the same control (action if present, else
   close) of the next visible toast, else the previous visible
   toast.
2. Else to the element the host passed as `returnFocusTo` on
   push, if still connected and focusable.
3. Else to the page main heading (`h1` or `[data-bz-main-heading]`,
   `tabindex="-1"` added by the shell recipe), else the first
   landmark heading.

When the dismissed toast did not hold focus, focus does not move
at all. Undo activation focus is the host's contract (restored
item's originating control, per cart-line-item section 8.2); the
stack only guarantees it does not fight the host: after an action
dismissal, if the host moves focus synchronously in the
`bz-toast-action` handler, the stack's fallback does not run.

## 9. Live regions and announcement discipline

### 9.1 Two stable regions

The shadow root renders exactly two visually-hidden live regions
at construction, before any toast exists, and never re-creates
them: one `aria-live="polite"`, one `aria-live="assertive"`, both
`aria-atomic="true"`. The visible stack itself carries no live
semantics and no `role="status"` / `role="alert"` on toasts —
the legacy single polite region wrapping the visible stack is
deleted, because it announced DOM churn, could not express
assertive, and double-announced with any source surface.

Announcement text is composed from the catalog template:
"{kindWord}: {title}. {message}" with message and its separator
omitted when absent, plus the undo sentence for undo category
(section 7.3), plus the action hint only where the host shortcut
is documented (section 9.3). Kind words are catalog strings
(section 11.2): Success, Information, Warning, Error. The visible
title never needs to repeat the kind word; the announcement
carries it so shape-plus-word survives without vision.

Writes use clear-then-set: the region text is cleared, then set
in the next frame, so a repeated identical announcement is still
announced. One announcement in flight per region: a second
announcement to the same region within 300ms replaces the pending
text rather than queueing stale echoes; assertive never waits
behind polite.

### 9.2 Which region, and when silent

| Toast | Region |
|---|---|
| success, info, warning (echo, undo) | polite |
| error kind, rollback, error-echo | assertive |
| `announce: "visual-only"` | none |
| Queued, overflow-dropped, suppressed | none (never shown) |
| Dedupe update without escalation | none |
| Dismissal (any reason) | none. Dismissal is not news; the action's result, if any, is announced by its surface |

`announce: "visual-only"` is mandatory where the source surface
already announces the same action (quantity stepper commit,
free-delivery crossing, sort change, coupon applied inline, copy
label swap). The host declares it per push; the component cannot
know. Fixture validator checks the known pairings (section 18).

While a modal covers the page stack, announcements for page
toasts are held with their clocks (section 10.2): a held toast
announces on promotion after the modal closes, if it is still
admitted and still true. Hosts must not push page toasts whose
truth expires while held; stale echo after a modal is a host
defect, and `dismiss` on modal close is the remedy.

### 9.3 Focus never stolen; reaching the action

Appearance never moves focus, never scrolls the page, and never
interrupts typing. Toast actions are ordinary tab stops in DOM
order where the host placed the stack; the shell recipe places
the stack as the last element in `body` so tab order reaches it
after page content, matching cart-line-item section 8.2 (undo
reachable by tab order after the cart list).

`focusLatest()` moves focus to the action (else close) of the
newest visible toast and returns `true`, or returns `false` and
moves nothing when no toast is visible. The component installs
no global keyboard shortcut (Phase 1: no global toast shortcut).
The documented host pattern is a single documented shortcut —
recommended `Alt+T` — bound by the host, calling `focusLatest()`,
listed in the host's keyboard help, and never bound where it
collides with a platform or assistive-technology command in the
host's locale. Escape never dismisses a toast and is never
consumed by the stack; Escape belongs to the topmost overlay.

## 10. Co-presence: modal, drawer, promo, checkout, marketing

### 10.1 Shared registries

Three page registries under `Symbol.for`, created by whichever
component loads first, following the overlay-stack precedent:

- `bz.overlay-stack.v1` — open overlays (drawer, sheet, dialog,
  menu), owned by overlay components. This spec adds one contract
  extension: the registry carries a `subscribers` set; overlay
  components notify subscribers on register and deregister. The
  toast stack subscribes to learn modal cover and release in the
  same frame. Until overlay appliers ship the notify hook, the
  stack also re-checks cover state on every push, promotion, and
  `visibilitychange`; the notify hook is the conforming mechanism
  and the re-check is defence, not a substitute (conflict T6).
- `bz.campaignSlotRegistry.v1` — promo presence recorded by
  `bz-campaign-slot` (promo-banner section 9.3). The stack reads
  presence; it never writes campaign state.
- `bz.toastStackRegistry.v1` — the one page stack claim
  (section 1) and the marketing session count (section 10.4).
  In-memory only; nothing persisted.

Registries are coordination, not API: hosts never read or write
them directly.

### 10.2 Modal and drawer interaction

While any modal overlay (drawer, sheet, dialog) is topmost:

- The page stack is part of the inert background. It does not
  raise its band, does not render above the scrim, and its
  controls are unreachable by pointer, keyboard, and assistive
  technology, exactly as cart-drawer sections 3.2 and 10 require.
- Visible page toasts freeze: clocks pause (section 7.5),
  remaining time preserved, no timeout fires behind a scrim.
- New page pushes admit to the queue but do not promote, render,
  or announce until the modal closes. Protected pushes queue
  under the same rule — protection is against loss, not against
  modal discipline. The one exception is a push the host routes
  to an inline stack inside the modal (section 4.2): undo or
  rollback generated by an action inside the modal must be
  visible and actionable inside it, and the host routes it there.
  A host that pushes an in-modal undo to the page stack has made
  it unreachable for the modal's duration; the fixture validator
  flags the pairing, and the clock protection means the window
  is at least not consumed while covered.
- On modal close, promotion resumes FIFO, clocks resume with
  remainders, and held announcements fire for newly promoted
  toasts only. Toasts that were visible before the modal do not
  re-announce.
- Motion concurrency: a toast entering over the same corner as a
  drawer exit waits for the exit or appears instantly if it
  carries an undo window (motion law). The stack never animates
  two large surfaces at once and never delays an undo window for
  an animation.

Non-modal panels (account menu, category menu, search
suggestions) do not cover the stack: they share the popover/toast
band region, toasts remain live beneath them, and clocks run.
Only modal overlays on the overlay stack trigger cover.

### 10.3 Promo and surface suppression

Promo, toast, and interstitial never co-present (Phase 1). Taken
literally against an in-flow promo banner, that rule would
suppress every echo for as long as a campaign renders, which
cannot be the intent: the banner is page content, and the echo
confirms the buyer's own action. Side taken (conflict T2):
suppression applies to unsolicited toasts, never to echoes of the
buyer's own action that carry protection or consequence.

Concretely, while the campaign registry records a live hero or
slim promo on the page:

- `marketing` pushes are suppressed entirely.
- Unprotected `echo` pushes with no action are suppressed.
- `echo` with an action, and every protected category, render
  normally. The buyer just did something; confirming it outranks
  campaign calm.

Surface suppression is host-declared via the `surface` attribute
(section 12.1), because only the host knows the route:

| Surface | Suppressed | Always allowed |
|---|---|---|
| `browse`, `product`, `account`, `seller` | marketing beyond caps | echo, undo, rollback, error-echo |
| `cart` | marketing | echo, undo, rollback, error-echo |
| `checkout` | marketing, unprotected echo (info and success) | undo, rollback, error-echo, warning echo |

Checkout suppression matches checkout-section section 9.2:
info/success suppressed except undo and rollback. A warning echo
in checkout (completed with a consequence) still renders, because
suppressing consequence is worse than interrupting calm.

A suppressed push returns its id, renders nothing, announces
nothing, and immediately emits `bz-toast-dismiss` with reason
`replaced` and `suppressedBy: "promo"` or `"surface"`. Changing
`surface` to `checkout` with unprotected toasts live dismisses
queued unprotected toasts the same way; visible ones finish
their clocks, because yanking a half-read echo is worse than
letting it expire.

### 10.4 Marketing caps

Marketing is the only category that is not an echo of the buyer's
action, and it is rationed accordingly: `info` kind only, navigate
action only, `campaignId` required in the push (echoed in events,
never rendered), at most one marketing toast per page session
(in-memory registry count; navigation resets it, and hosts with a
stricter session policy enforce it host-side), never in cart or
checkout, never while a promo is present, never persistent, never
assertive. Copy must not carry a numeric claim, deadline, or
stock statement — those belong to the gated promo banner — and
the fixture validator flags digit-bearing marketing titles for
host review. A marketing toast that needs urgency is a promo
banner that failed its gate.

## 11. Icons, copy catalog, and motion

### 11.1 Icon keys (closed for this component)

| Use | Key | Size | Flip in RTL |
|---|---|---|---|
| success | `check-disc-fill` | 20px | no |
| info | `info-circle` | 20px | no |
| warning | `warning-triangle-fill` | 20px | no |
| error | `error-cross` | 20px | no |
| undo action | `undo` | 16px | yes, directional |
| close | `close` | 20px | no |

Keys only; hosts never supply SVG, glyph characters, or icon
names per toast. There is no `icon` field in the push object:
kind determines the icon, so severity can never be dressed as a
different severity. Bodies are copied from `icons-status.md`
section 2 and the core-actions set by appliers, hashed into the
manifest; unknown-key fallback (generic dashed square) never
triggers here because the set is closed and internal. The legacy
`x` alias is not used; `close` is canonical per design-integration
batch 2 ruling. Zero emoji, zero icon fonts, zero text glyphs
anywhere in the component, catalog, or fixtures.

### 11.2 Copy catalog

All component-owned strings are whole templates with named
placeholders, overridable via the `strings` property, with
built-in English defaults as the fallback tier and Bangla
defaults shipped in the catalog. No fragment concatenation, no
plural surgery outside `Intl.PluralRules` selection.

| Key | English default | Bangla default |
|---|---|---|
| `kindSuccess` | "Success" | "সফল" |
| `kindInfo` | "Information" | "তথ্য" |
| `kindWarning` | "Warning" | "সতর্কতা" |
| `kindError` | "Error" | "ত্রুটি" |
| `announce` | "{kindWord}: {title}. {message}" | "{kindWord}: {title} (U+0964) {message}" |
| `announceTitleOnly` | "{kindWord}: {title}" | "{kindWord}: {title}" |
| `undoAvailable` | "Undo available for 10 seconds." | "১০ সেকেন্ডের মধ্যে পূর্বাবস্থায় ফেরানো যাবে।" |
| `dismiss` | "Dismiss: {title}" | "বন্ধ করুন: {title}" |
| `count` | "{count} times" | "{count} বার" |
| `undoAction` | "Undo" | "পূর্বাবস্থায় ফেরান" |
| `regionLabel` | "Notifications" | "বিজ্ঞপ্তি" |

Host copy (title, message, action label) is host-localised data;
the catalog covers only what the component itself says. Numerals
in component copy follow the numerals contract: prose counts use
the locale default (Bengali digits in Bangla prose, per typography
ratification), the dedupe badge count uses Latin tabular numerals
in both locales so `×12` scans identically beside prices and IDs,
and the undo seconds in the Bangla template are prose, hence
Bengali digits. Money inside host copy is host-formatted text;
the component never formats, parses, or computes money, and never
receives poisha.

### 11.3 Motion

Per `motion.md` section 6.2, exactly:

- Enter: `--bz-duration-3` (240ms), `--bz-ease-enter`, opacity
  0 to 1, `translateY(12px)` to 0. 12px is the ceiling.
- Exit: `--bz-duration-2` (180ms), `--bz-ease-exit`, opacity 1
  to 0, `translateY(0)` to `translateY(8px)` toward the anchor.
- Stacking: siblings reposition in a single frame; no FLIP, no
  animated reflow. Only the arriving or leaving toast moves.
- Dedupe update: no motion. Content patches in place; the count
  badge appears without pop (badge pop is for header/nav counts,
  not toast dedupe).
- Swipe return: section 8.2. Swipe dismissal exit continues from
  the release transform at `--bz-duration-2` / `--bz-ease-exit`;
  it does not restart from rest.
- No progress bar, countdown ring, pulse, shake, bounce, or
  attention animation on any toast, in either motion mode.
- Concurrency budget: toast entry counts as one small-element
  animation; the stack never starts a second entry while one is
  in flight — promotions serialise at 120ms minimum spacing so
  three simultaneous promotions read as a sequence, not a jump.
  Clocks start at insertion regardless of entry serialisation.

Reduced motion (`prefers-reduced-motion` or `motion="reduce"`):
instant insert and remove, identical position, lifetime, undo
window, pause behaviour, and announcement. The clock starts at
insertion in both modes. Swipe tracking remains 1:1 direct
manipulation with an instant cut on release. Reduced means
replace, not speed up; there is no faster slide.

## 12. API

Phase 1 grammar throughout: closed types, one copied parser per
type, invalid renders nothing and never a default choice, no data
defaults, identity first and unlocalised in every payload,
camelCase property for every attribute, pre-upgrade property
capture, controlled state, named slots only (this component has
none), private internals, literal `bz-entity-verb` event names.

### 12.1 Attributes and properties

| Attribute | Property | Type | Default | Meaning |
|---|---|---|---|---|
| `placement` | `placement` | enum `page`, `inline` | `page` | Presentational; section 4. Changing after connection re-places live toasts without resetting clocks |
| `surface` | `surface` | enum `browse`, `product`, `cart`, `checkout`, `account`, `seller` | none (no suppression) | Host route declaration for section 10.3. Unknown value: no suppression, validator-flagged in fixtures; never guessed |
| `locale` | `locale` | enum `en`, `bn` | resolved: attribute, ancestor `lang`, document `lang`, English | Catalog selection |
| `numerals` | `numerals` | enum `latn`, `beng` | prose follows locale; badge count Latin | Numeral system for component copy |
| `motion` | `motion` | enum `auto`, `reduce` | `auto` | Can only add reduction, never remove OS reduction |
| `disabled` | `disabled` | boolean, presence-only | absent | Host kill switch: pushes return `null`, live toasts dismiss with reason `clear`. For maintenance and experiment holdouts; never a buyer-facing state |

Property-only: `strings` (catalog override object, partial merge
per key, unknown keys ignored and validator-flagged), and
read-only derived `toasts` (array of `{id, key, kind, category,
state, count}` snapshots, no text content, for host bookkeeping
and tests) and `visibleCount`. Derived properties are not
settable. There are no slots and no `::part` hooks: per-part
restyling is how close targets shrink and edges become decoration.
Host styling is through semantic tokens only.

### 12.2 Methods

| Method | Returns | Contract |
|---|---|---|
| `push(options)` | id string or `null` | Admission per sections 2 and 6. Id is opaque, unique per stack lifetime, never reused |
| `dismiss(id)` | boolean | `true` if a live toast was dismissed (reason `programmatic`); `false` no-op otherwise |
| `clear()` | count | Dismisses all live toasts, reason `clear`, oldest first; returns how many |
| `focusLatest()` | boolean | Section 9.3 |

Deleted methods, no shim: `show` (alias deleted at the breaking
release per Phase 1). Push option renames: `type` becomes `kind`,
`actionLabel` becomes `action: {label, actionKind, href?}`. The
legacy flat fields reject as unknown options rather than being
read leniently, because lenient reading is how the old defaults
survive migration.

### 12.3 Push options

| Field | Type | Required | Meaning |
|---|---|---|---|
| `kind` | enum, section 2.1 | yes | Severity presentation |
| `title` | string | title or message | Escaped data, host-localised |
| `message` | string | title or message | Escaped data, host-localised |
| `category` | enum, section 2.2 | no, default `echo` | Protection and rules |
| `key` | string | no | Dedupe identity, section 6.2 |
| `entityId` | string | no | Identity of the thing acted on (variant, line, address); echoed in events, never rendered |
| `campaignId` | string | marketing only | Campaign identity; echoed, never rendered |
| `action` | object | undo category | `{label, actionKind, href?}`; one only |
| `duration` | number ms | no | Section 7 bounds; absent computes |
| `announce` | enum `auto`, `visual-only` | no, default `auto` | Section 9.2 |
| `returnFocusTo` | element | no | Focus fallback, section 8.4 |

`href` allowlist: `https:`, `http:` same-host paths, and
root-relative or relative paths. `javascript:`, `data:`, and
protocol-relative URLs reject the push. The component never
fetches, prefetches, or beacons anything.

### 12.4 Events

Literal names only, `bubbles` and `composed` required, identity
first and unlocalised, no-op suppression everywhere, each event at
most once per transition per toast. Detail never contains title,
message, action label, or any host copy.

| Event | When | Cancelable | Detail |
|---|---|---|---|
| `bz-toast-action` | Action activated, before dismissal | no | `id`, `key` or null, `entityId` or null, `campaignId` or null, `kind`, `category`, `actionKind` |
| `bz-toast-dismiss` | Dismissal decided, before exit animation | yes for `close`/`swipe` only | `id`, `key` or null, `entityId` or null, `campaignId` or null, `kind`, `category`, `reason`, `count`, `suppressedBy` when reason is `replaced` |
| `bz-toast-update` | Dedupe update applied | no | `id`, `key`, `entityId` or null, `value: {kind, category, count}`, `previousValue: {kind, category, count}` |

There is no push/show event: the return value is the receipt, and
an event per push would invite analytics on echo text. Hosts
needing impression accounting for marketing use the dismissal and
action events plus their own push log. Events fire after the DOM
patch that shows the new state, except cancelable dismissal,
which fires before hiding so the host can veto (section 8.3).

### 12.5 Controlled state

The host owns truth: whether the action happened, whether undo is
still restorable, whether the persistent record exists. The stack
owns presentation state only (queue, clocks, dismissal) and never
mutates its own attributes. It never confirms success on the
host's behalf, never retries anything itself, and never navigates
except through a navigate action's native `href`. Disconnecting
the stack dismisses nothing and emits nothing; clocks pause while
disconnected and resume on reconnect within the same page, so a
framework re-parenting the element does not consume undo windows.
A stack removed and never reconnected takes its toasts with it;
hosts route-change with `clear()` first if they need the events.

## 13. Responsive, dark, forced-colors, reduced-motion

- **Mobile (below 768px):** visible cap 2, width
  `calc(100dvw - 32px)`, offset clears the claimed bar (bottom
  nav 64px, buy/place-order 72px, compare tray 64px, each plus
  safe-area) via `--bz-sticky-bar-h`. At 320px with Bangla copy
  and both targets, title wraps to two lines before the close
  target moves; geometry in section 3 is the floor, not a target
  to compress. Landscape phones keep the same anchor; the stack
  block-size bound (section 4.1) prevents covering the short
  viewport, excess queues.
- **Desktop (768px and above):** visible cap 3, width 360px,
  same anchor, same offset token (0 plus safe-area where no bar
  is claimed, so 16px from the block-end edge). No hover-only
  affordance: close and action are always rendered, hover only
  pauses and tints.
- **Large text / zoom:** rem-based type scales with root size;
  targets are min-block-size, so 200% text grows the toast and
  the cap still applies. Nothing clips: no fixed heights, no
  overflow hidden on text.
- **Dark:** body `--bz-surface-overlay` (highest lightness tier),
  hairline becomes `--bz-border-strong`, semantic edges and icon
  tiles use the dark token values, shadow level 3 dark value.
  Standalone dark precedence: theme attribute, then host tokens,
  then OS, per dark-mode law; the alias block carries the dark
  media-query override so a lone component file is correct with
  no theme stylesheet.
- **Forced colors:** overlay mapping from focus-forced-colors:
  `background: Canvas`, `color: CanvasText`, border 2px solid
  `CanvasText` on exposed edges, shadow removed, semantic edge
  becomes 4px solid `CanvasText` (weight, not hue), icon tile
  background removed, icon `currentColor`, action and close gain
  1px solid `ButtonBorder` with `ButtonText`, focus outline 3px
  solid `Highlight` at 2px offset fitting inside the toast
  padding (padding is at least 8px on all sides, satisfying the
  focus spec's toast rule). Kind remains distinguishable by icon
  shape and announcement word with zero hue. `forced-color-adjust`
  is never set.
- **Reduced motion:** section 11.3. End-state parity is exact:
  same toasts, same lifetimes, same actions, same announcements.

## 14. Accessibility

- No focus theft, ever (section 9.3). No `autofocus`, no
  programmatic focus on push, promotion, update, or timeout.
- Targets: action and close at least 44x44px in both modes and
  both placements. The toast body itself is not a control and
  carries no click handler; tapping the body does nothing, so
  there is no ambiguous whole-toast action and no nested
  interactive content.
- Names: close from the `dismiss` template with the title;
  action name is its visible label (label-in-name preserved for
  voice control; no `aria-label` override duplicating or
  contradicting visible text); undo action's accessible
  description carries the window sentence. Count badge text is
  real text, read when navigating to the toast, excluded from
  live announcements except on escalation where the template
  includes it via the title composition the host supplied.
- Structure: toasts are list items in a list labelled by the
  catalog region name ("Notifications" / "বিজ্ঞপ্তি", added to
  the catalog as `regionLabel`) only when at least one toast is
  visible; the empty stack exposes no landmark, list, or region
  to assistive technology beyond the two live regions, which are
  present but silent. Heading elements are never used for toast
  titles; a toast is not document structure.
- Keyboard: Tab reaches action then close per toast in DOM
  order; Enter and Space activate natively (real buttons, real
  link for navigate with `href`); Escape does nothing here;
  arrow keys do nothing here (no roving model — toasts are not a
  composite widget, and inventing one would trap tab order).
- Timing adjustability: pause on hover/focus/hold/hidden/modal
  (section 7.5) plus the 10s undo floor and 8s warning/error
  floors are the WCAG 2.2.1 posture; persistent warning/error is
  available where even that is not enough, and nothing essential
  is toast-only in the first place (section 0).
- Contrast: title `--bz-text` and message `--bz-text-muted` on
  `--bz-surface-overlay` meet 4.5:1 in light and dark per the
  canonical matrix; action `--bz-primary-text` on overlay meets
  4.5:1; edges and icon glyphs meet 3:1 non-text against the
  body. Appliers verify against the matrix, not by eye.

## 15. Bangla and RTL behaviour

- Bangla copy wraps by grapheme, grows the toast, never
  truncates (section 3). Bangla line-heights from the typography
  table apply to title, message, and action label; the 44px
  targets are min-block-size so Bangla labels never clip.
- Bidi isolation: title and message are each wrapped in a
  `bdi`-equivalent isolation (`unicode-bidi: isolate`) so a Latin
  product name, amount, or order ID inside Bangla copy, or Bangla
  inside English copy, cannot reorder the sentence. Amounts,
  percents, phone fragments, and IDs inside host copy are host
  responsibility to isolate; the component isolates the whole
  string as the floor.
- RTL: anchor is inline-end, so the stack mirrors to the left in
  RTL; edge, padding asymmetry, and swipe direction follow
  logical properties; the `undo` icon flips, semantic icons and
  `close` do not; entry/exit translation is block-axis and does
  not flip. No physical `left`/`right`/`top`/`bottom` in the
  component CSS; validator grep enforces the allowlist.
- Numerals: section 11.2. The component never renders a price,
  so taka formatting is host copy; where host copy includes an
  amount it follows the price grammar (lakh grouping, symbol
  prefix, tabular) and the toast adds no formatting of its own.
- Locale resolution per push is the stack's locale; a stack does
  not mix catalog languages across toasts. Host copy language is
  the host's declaration; mismatched host copy in a Bangla stack
  is a host defect the component cannot detect.

## 16. Migration from the legacy component

One breaking release, no shims, no dual-emit.

| Legacy | Redesign |
|---|---|
| `push({type})`, unknown coerced to info | `push({kind})`, unknown returns `null` |
| `show()` alias | Deleted |
| `actionLabel` string | `action: {label, actionKind, href?}` |
| `duration` default 4000, any value honoured | Computed from content, floors and cap enforced, out-of-bounds rejects |
| `duration: 0` persistent for any kind, unlimited | Warning/error-echo/rollback only, one visible |
| Text glyphs for icons and close | Keyed custom SVG (`check-disc-fill`, `info-circle`, `warning-triangle-fill`, `error-cross`, `close`, `undo`) |
| No warning kind | `warning` added, polite, 8s floor |
| Physical right/bottom, z 2147483000 | Logical inline-end/block-end, toast band below modal, shell band value |
| 28px close, text-link action | 44px close and action targets |
| Hover/focus restart full duration | Pause and resume remainder, refcounted, plus hidden/modal/hold |
| Unbounded stack, no queue, no dedupe | Visible 3/2/1, queue 5, dedupe by key with count and capped extensions |
| One polite region on visible stack | Two stable hidden regions, polite and assertive, visual stack silent |
| `bz-toast-dismiss {id}` only | Full identity, reason, count, cancelable for close/swipe |
| `bz-toast-action {id}` only | Full identity and actionKind |
| No update event | `bz-toast-update` with previousValue |
| Toasts above modal, clocks run behind scrim | Inert with background, clocks and announcements held, inline stack for in-modal undo |

Hosts migrate by auditing every push site against section 0:
pushes that carried actionable errors move to alert/inline,
durable events move to the inbox, and what remains is echo and
undo. A mechanical rename without that audit re-creates the old
misuse with new field names.

## 17. Conflicts flagged for reconciliation

Recorded, not silently resolved by invention. Where this spec had
to choose to be implementable, the choice and its basis are
stated; seat 85 (token alias pattern), audit seat 97, and the
named sibling seats own the final rulings.

- **T1, in-modal undo mechanism.** Phase 1 left slotted stack
  versus popover top layer open. Cart-drawer already ruled:
  drawer-scoped notices render in the `notice` slot inside the
  dialog. Side taken: inline placement stack in the modal's
  notice slot (sections 4.2, 10.2); popover top layer rejected
  because it would escape modal inertness and focus trap, which
  is the opposite of what in-modal undo needs. Hosts route the
  push; the component does not teleport.
- **T2, promo co-presence scope.** Promo-banner P12 requires the
  toast seat to honour the campaign registry; Phase 1 says promo,
  toast, and interstitial never co-present. Side taken:
  suppression of unsolicited toasts only (marketing, actionless
  unprotected echo); protected and action-bearing echoes render
  (section 10.3). A literal reading suppresses undo confirmation
  for the life of a campaign banner, which trades a real buyer
  need for campaign calm.
- **T3, undo duration range.** Stepper and wishlist specs say
  8–10s; toast law and cart-line-item C4 fix 10s. Side taken:
  exactly 10000ms, host deviation rejects (section 7.3).
- **T4, z-index token absence.** Same item as header C17 and
  bottom-nav C10. Side taken: band role only, shell numeric
  value, no component literal beyond it (section 4.4). Seat 85
  to name `--bz-z-*` inside the cap.
- **T5, edge versus hairline.** Cards-surfaces assigns toast a
  hairline border; colour-dark-cvd assigns a semantic edge.
  Side taken: both — 4px semantic inline-start edge, hairline
  (light) or border-strong (dark) elsewhere (section 3). The
  legacy 4px physical left border becomes logical.
- **T6, overlay registry notification.** Drawer spec defines the
  registry without a change hook; toast cover/pause needs
  same-frame knowledge. Side taken: registry gains a
  `subscribers` set as a copied-snippet contract extension for
  overlay appliers, with re-checks as defence (section 10.1).
  Audit seat 97 to confirm the snippet is identical across
  overlay components.
- **T7, marketing toast existence.** The boundary law says toast
  is echo or undo; Phase 1 also caps marketing toast at one per
  session, implying it exists. Side taken: marketing admitted
  under the strictest caps in the spec (section 10.4) rather
  than banned outright, because a ban would be silently routed
  around with `echo` pushes. Audit may still ban it; the caps
  make the interim behaviour safe.
- **T8, dismissal reason for suppression.** The closed reason
  list has no `suppressed`. Side taken: reason `replaced` with
  `suppressedBy` detail (sections 8.1, 10.3), keeping the closed
  list closed. If audit prefers a ninth reason, it is a rename in
  one place.
- **T9, focus fallback search.** Focus law's fallback chain ends
  at landmark/main heading, which requires the stack to query
  outside its shadow root. Side taken: `returnFocusTo` first,
  then the documented shell heading hooks only
  (`[data-bz-main-heading]`, `h1`), no broader document search
  (section 8.4).
- **T10, count badge numerals.** Numeral ratification puts prose
  counts in Bengali digits for Bangla; the dedupe badge sits
  beside prices and IDs. Side taken: Latin tabular in the badge,
  Bengali in prose templates (section 11.2). Typography seat to
  confirm.

## 18. Acceptance checks for appliers

Each check is measurable in CI or the standalone fixture.
"Render" means the shadow DOM and computed layout of the single
file copied alone outside the repository tree, zero console
errors, zero network beyond the one file. Timers are driven by a
fake clock; announcements are read from the live regions' text.

### 18.1 Honesty and admission

- TS-01: Push with absent kind, unknown kind, absent title and
  message, empty-string title and message, unknown category, and
  each invalid kind/category/action combination from section 2.2
  returns `null`, renders nothing, emits nothing. Grep finds no
  default title, message, or kind constant.
- TS-02: Push with legacy fields (`type`, `actionLabel`) or
  calling `show` rejects or is absent; no alias exists in the
  file. Unknown push options are ignored only where section 12.3
  does not name them; named-but-invalid always rejects.
- TS-03: Title and message containing markup render as literal
  text; no element is created from host copy. Grep finds no
  `innerHTML` assignment with host data.
- TS-04: Fixture audit: every `error`/`error-echo`/`rollback`
  push in showcase fixtures is paired with a persistent source
  render in the same fixture; every marketing push carries
  `campaignId` and a digit-free title. A fixture violating either
  fails CI.
- TS-05: Second page stack renders nothing and its pushes return
  `null`; inline stacks beside a page stack work independently.

### 18.2 Queue, dedupe, overflow

- TS-06: At 1440px, five admitted echoes show 3 visible and 2
  queued; at 390px, 2 visible and 3 queued; inline, 1 visible.
  Queued toasts are absent from the accessibility tree and
  unannounced until promotion.
- TS-07: Promotion order is FIFO, except a queued protected
  toast promotes ahead of older queued unprotected toasts.
  Visible toasts are never evicted by later pushes.
- TS-08: Same-key push updates in place: one DOM node, same
  position, count badge `×2` then `×3`, `bz-toast-update` with
  correct previousValue, no re-announcement without escalation,
  one assertive announcement on escalation to error.
- TS-09: Dedupe timer extension resets remaining time for the
  first 3 updates and does not extend on the 4th, verified on
  the fake clock to the millisecond.
- TS-10: Queue overflow drops oldest queued info before success
  before warning echo, each with reason `overflow`; protected
  pushes displace unprotected; protected-only queue exceeds cap
  without dropping; unprotected push into a protected-only queue
  dismisses itself with `overflow`.
- TS-11: Crossing 768px with 3 visible re-caps to 2, returning
  the excess toast to the queue head with remaining time
  preserved to the millisecond; crossing back re-promotes it.

### 18.3 Duration, pause, dismissal

- TS-12: Computed durations: 40-grapheme echo 5000ms,
  90-grapheme echo 7500ms, 200-grapheme echo capped 10000ms,
  warning floor 8000ms, error floor 8000ms, undo exactly
  10000ms. Bangla conjunct copy counts by grapheme, verified
  against `Intl.Segmenter`.
- TS-13: Host duration below floor, above 10000, negative, NaN,
  `0` on success/echo/marketing, and non-10000 on undo each
  reject with `null`. `0` on warning and error-echo admits
  persistent; a second persistent queues.
- TS-14: Pause matrix: hover, focus-within, touch hold,
  document hidden, and modal cover each freeze the clock;
  overlapping sources release only when all clear; resume uses
  remainder, never full duration. Hovering one toast does not
  pause its sibling.
- TS-15: Every dismissal path emits exactly one
  `bz-toast-dismiss` with the correct closed reason and full
  identity detail, and no detail contains title or message text.
- TS-16: Cancelable only for close and swipe: host veto leaves
  toast live with clock and focus unchanged; veto attempt on
  timeout/action/programmatic has no effect.
- TS-17: Swipe past threshold toward inline-end dismisses in LTR
  and RTL; below threshold returns; swipe starting on action or
  close does nothing; vertical-dominant gesture scrolls the page
  and does not dismiss; close button dismisses in every state.
- TS-18: Action emits `bz-toast-action` before dismissal;
  navigate with allowlisted `href` navigates natively;
  `javascript:` and `data:` hrefs reject the push; undo action
  under non-undo category rejects.
- TS-19: `dismiss` unknown id returns `false` with no event;
  `clear` emits per-toast events oldest first and returns the
  count; disconnect pauses clocks, reconnect resumes remainders.

### 18.4 Placement, modal, promo, surface

- TS-20: Page stack offset equals `--bz-sticky-bar-h + 16px`
  with bar claimed (72px plus safe-area), with bottom nav
  (64px plus safe-area), and standalone (safe-area only);
  inline-end gutter at least 16px at 320, 390, 768, and 1440px;
  width `min(360px, 100dvw - 32px)` at each width; stack never
  overlaps the claiming bar's primary action in the composed
  fixture.
- TS-21: No numeric `z-index` literal in the file beyond the
  single shell band value; grep finds no `2147483000`, no
  physical `left`/`right`/`top`/`bottom` declarations.
- TS-22: With a modal open, page stack is inert, visible clocks
  frozen, new pushes queue unrendered and unannounced; on close,
  promotion and announcements resume, remainders intact, no
  re-announcement of previously visible toasts.
- TS-23: Inline stack inside a drawer fixture: undo push renders
  inside the modal, is reachable in the modal tab order, clock
  runs, action emits and dismisses; page stack behind the scrim
  stays inert throughout.
- TS-24: Promo present in registry: marketing and actionless
  echo pushes suppress with reason `replaced` and
  `suppressedBy: "promo"`; action-bearing echo and all protected
  categories render.
- TS-25: `surface="checkout"`: info/success echo suppress with
  `suppressedBy: "surface"`; undo, rollback, error-echo, and
  warning echo render. `surface="cart"` suppresses marketing
  only. Switching to checkout dismisses queued unprotected,
  lets visible finish.
- TS-26: Marketing: second marketing push in the session
  suppresses; marketing in cart/checkout or under promo
  suppresses; marketing with non-info kind, undo action, or
  missing campaignId rejects.

### 18.5 Live regions, focus, keyboard

- TS-27: Exactly two live regions exist from construction,
  polite and assertive, stable node identity across pushes,
  updates, and dismissals; visible toasts carry no `role` live
  semantics.
- TS-28: Announcement routing per section 9.2 table, including
  visual-only silence, dedupe silence, escalation announcement,
  dismissal silence, and clear-then-set repeat announcement of
  identical text.
- TS-29: Push, promotion, update, and timeout never move focus
  or scroll; `focusLatest` focuses newest action else close,
  returns `false` when empty; no global shortcut is installed;
  Escape with focus in a toast does nothing and is not consumed.
- TS-30: Dismissing the focused toast moves focus per the
  section 8.4 chain and never to `body`; dismissing an unfocused
  toast moves nothing; host focus move in the action handler is
  not overridden.
- TS-31: Tab order is action then close per toast, DOM order;
  Enter and Space activate; action and close measure at least
  44x44px at 320px, 390px, and 1440px, in Bangla and English.

### 18.6 Visual, dark, forced-colors, motion, i18n

- TS-32: Kind rendering: correct icon key per kind, 20px glyph,
  28px tile, 4px inline-start semantic edge, body
  `--bz-surface-overlay` for all kinds, radius-md, shadow level
  3. Grep finds no hex literal outside the alias block, no emoji,
  no text glyph icon, no gradient.
- TS-33: Dark standalone (no theme stylesheet, OS dark): overlay
  body, border-strong hairline, dark semantic tokens, correct
  contrast pairs against the canonical matrix. Light likewise.
- TS-34: Forced-colors emulation: Canvas body, 2px CanvasText
  border, 4px CanvasText edge, ButtonBorder on action/close,
  Highlight focus outline inside padding, kinds distinguishable
  by icon shape in greyscale screenshot.
- TS-35: Motion: enter 240ms ease-enter translateY 12px, exit
  180ms ease-exit translateY 8px, siblings single-frame
  reposition, promotions serialised at 120ms spacing, no
  progress bar or ring in DOM. Reduced motion: instant
  insert/remove, identical lifetimes and announcements on the
  fake clock.
- TS-36: Bangla fixture at 320px: two-line title and three-line
  message render untruncated, targets stay 44px, catalog
  templates render Bangla defaults, undo sentence carries
  Bengali digits, badge count Latin tabular.
- TS-37: RTL fixture: stack anchors inline-end (left), edge and
  swipe direction mirror, `undo` icon flips, semantic icons do
  not, bidi isolation holds for mixed Bangla/Latin title with an
  amount and an order ID.
- TS-38: 200% text zoom: toast grows, nothing clips, cap still
  applies, close and action remain reachable without horizontal
  scroll.
- TS-39: File budget: single file at or under the 3.5KB gzip
  tier (Phase 1 performance law), zero dependencies, zero
  network, zero storage writes, validator greps for physical
  properties, raw hex outside alias block, and emoji all clean.

## 19. Key decisions summary

- Toast is transient echo or undo window only; actionable errors,
  money state, and durable events live elsewhere, structurally.
- Closed kinds success/info/warning/error with keyed icons and
  kind words; closed categories echo/undo/rollback/error-echo/
  marketing carrying protection rules.
- Visible cap 3 desktop, 2 mobile, 1 inline; queue 5; FIFO with
  protected preemption of the queue, never eviction of the
  visible; overflow drops info, then success, never protected.
- Dedupe by key updates in place with exact count, at most 3
  timer extensions, re-announcement only on escalation.
- Duration computed from grapheme length, 5s base to 10s cap,
  warning/error/rollback floor 8s, undo fixed 10s, persistence
  warning/error only, one at a time, nothing survives navigation.
- Clock runs only while visible, unhovered, unfocused, unheld,
  and uncovered; pause is refcounted and resume uses remainder.
- One action maximum, 44px, verb-plus-object; close always
  present at 44px; swipe toward inline-end as accelerator only.
- Dismissal reasons closed; cancelable only for close and swipe;
  focus fallback chain never lands on body.
- Two stable hidden live regions, polite and assertive; visible
  stack silent; one announcement per user action page-wide.
- Bottom-inline-end anchor clearing `--bz-sticky-bar-h`; toast
  band below modal; page stack inert and frozen under modal;
  in-modal undo via inline stack in the notice slot.
- Promo and checkout suppression apply to unsolicited toasts,
  never to undo, rollback, error-echo, or consequence warnings.
- API: `push` returns id or `null`, invalid rejects totally,
  `show` deleted, events `bz-toast-action`, `bz-toast-dismiss`,
  `bz-toast-update` with identity first and no copy in payloads.
