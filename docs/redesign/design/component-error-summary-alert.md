# BazaarUI redesign — component spec: `bz-error-summary` + `bz-alert` (proposed)

Designer seat 65 of 100, Phase 2. Design specification only; no product
code is authorised by this file. Phase 3 appliers implement two new
single files, `components/error-summary.js` and `components/alert.js`,
zero dependencies, no build step, custom inline SVG only where an icon
key is named in this spec, zero emoji anywhere (code, copy, fixtures,
showcase).

Binding inputs, in precedence order:

1. `docs/redesign/design-integration.md` — coordinator rulings:
   canonical colour token names/values win (`colour-light.md` +
   `colour-dark-cvd.md`); R3 error glyph is `error-cross`, octagon,
   outline only, no filled error variant; `close` is the canonical
   dismiss key (`x` retired); token drift is reconciled by seat 85 /
   audit seat 97 inside the semantic cap of 52.
2. `docs/redesign/research-integration.md` — Phase 1 law: five error
   levels (field, section, summary, page, network/payment) each with
   fixed placement, persistence, focus and announcement; toast never
   carries an actionable error; copy formula (what happened, effect on
   order/money/data, exact next action, reference); payment errors
   always state money state; preserve all typed input;
   single-announcement discipline; offline banner with queued safe
   actions and idempotent order/payment; API grammar (closed types,
   no data defaults, controlled); event grammar (`bz-entity-verb`,
   identity first, money as integer poisha); Bangla/RTL readiness.
3. Sibling specs: `inputs.md` section 8 (error summary system,
   identical wording, live repair, title prefix, message rows) and
   9 (validation timing, error codes);
   `component-checkout-section-sticky-bars.md` section 10 (checkout
   composition contract: which attempts summon the summary, focus
   contract, section-error lines, live repair) and 7.4/7.6 (blocked
   reasons, unknown outcome);
   `component-payment-picker.md` section 8 (status panel, money-state
   enum, locking, closed action set per status);
   `icons-status.md` (semantic status family, shape-first law);
   `colour-light.md` / `colour-dark-cvd.md`, `spacing-layout.md`,
   `radius-shadow-elevation.md`, `typography.md`, `motion.md`,
   `focus-forced-colors.md`, `buttons.md`, `badges-chips.md`.

Where this spec names a colour it names a token only; no hex value in
this file is normative. Appliers take values from the canonical colour
tables through the per-component alias block (section 13). Where this
spec names an icon it names a key only; path data comes from the icon
manifest, never redrawn locally.

---

## 1. Purpose, ownership, and the honesty law

Two components close the error system Phase 1 proposed and
`inputs.md` 8.1 sketched:

- **`bz-error-summary`** is the form-level index of everything
  currently blocking submission: one focusable box at the top of the
  form, one link per field error in page order, plus one line per
  section error. It is the GOV.UK pattern adapted to shadow DOM,
  collapsed checkout sections, and live repair. It owns presentation,
  ordering, count, and link activation mechanics. It owns no
  validation: the host computes the error list from the same state
  that renders field messages.
- **`bz-alert`** is the section/inline/banner notice for everything
  that is not a field error: payment declined or unknown, address not
  serviceable, stock or total changed, offline, refund in progress,
  order placed, delivery disruption. One component, three placements
  (`inline`, `section`, `banner`), four kinds (`error`, `warning`,
  `success`, `info`). It replaces every ad-hoc coloured box, every
  actionable toast, and every bare "Payment failed" string in the
  library.

The five Phase 1 error levels map to owners, and no level may borrow
another level's surface:

| Level | Owner | Surface | Focus | Announcement |
|---|---|---|---|---|
| Field | field component (`inputs.md` 8.2) | message row under control | never moves on its own | `aria-describedby` text only |
| Section | `bz-alert` placement `section` | inside the section, above its controls | only on blocked attempt (section 8) | live region per section 9.3 |
| Summary | `bz-error-summary` | top of form column | moves to summary on qualifying attempt | focus landing is the announcement |
| Page | host composition (`bz-alert` placement `banner` + page heading) | below header, above `h1` content | host moves to `h1` on route-level failure | heading landing; banner itself silent |
| Network/payment | `bz-alert` (`banner` offline; `section` in payment) | persistent until resolved | never steals except blocked attempt | assertive only for unknown money/order |

Honesty law, each clause testable in section 16:

1. **Specific and actionable, or it does not render.** Every error
   states what happened, its effect on the order, money, or typed
   data, and the exact next action (section 3). Generic copy
   ("Something went wrong", "Invalid input", "Error occurred",
   bare "Please try again", bare "Payment failed") is banned in
   catalog defaults and validator-flagged in host fixtures.
2. **Payment and order errors always state money state.** A payment
   alert without a resolved money state renders as unknown-money
   (do-not-pay-again, check-status primary), never as a bare failure
   and never as an assumed not-charged (section 6). The component
   trusts money state over the host's status label, exactly as
   `component-payment-picker.md` 8.3 does.
3. **No data defaults.** No default errors, heading claim, money
   state, amount, refund destination, deadline, reference, or action.
   Absent/invalid structured data renders nothing (summary, alert)
   or the safest truthful degradation (payment unknown-money),
   never a plausible invention, never zero taka.
4. **Errors persist until fixed or resolved; they are never
   dismissible, never timed, never a toast.** Dismissal exists only
   for non-blocking warning/info/success notices the host explicitly
   marks dismissible (section 10). A dismissed notice never
   re-renders for the same `alert-id` + `version`.
5. **Typed input is preserved.** Neither component clears, truncates,
   reformats, or hides any field value, in any state, including
   summary appearance, link activation, section collapse, offline,
   and payment failure. The components hold no field values at all,
   which makes the violation structural rather than editorial.
6. **One announcement per event.** Focus landing, live region, and
   title prefix are three channels; exactly one speaks per failure
   event (section 9). Per-field assertive alerts are banned.
7. **Shape first, word second, lightness third, hue last.** Kind is
   carried by icon silhouette, visible kind word, and edge geometry
   before colour (section 5.2). Removing all colour (greyscale,
   forced-colors, CVD simulation) must not merge any two kinds.
8. **Controlled, always.** The host owns the error list, the alert
   facts, dismissal, persistence, document title, and focus
   destinations. The components render host facts, emit intents, and
   refuse to render facts the host has not supplied. They fetch
   nothing, poll nothing, store nothing, read no client clock for a
   claim, and set no timer.

### 1.1 Ownership boundary

| Piece | Owner | Notes |
|---|---|---|
| Validation, error codes, error list, ordering facts | Host | Same state source as field messages |
| Summary count, heading plural, link rendering, live-repair patching | `bz-error-summary` | Count derived from list, never host-supplied |
| Expanding a collapsed section, focusing a field/heading | Host, via registered targets (section 4.4) | Component never queries or pierces sibling shadow roots |
| Document title "Error: " prefix | Host composition | Component emits state; it never mutates `document.title` |
| Alert facts (kind, heading, effect, money state, actions) | Host | Closed enums guard what may render |
| Money-state action guardrails (no pay-again over unknown) | `bz-alert` | Forbidden actions are suppressed structurally |
| Dismissal decision, persistence, focus after dismissal | Host | Component emits cancelable intent only |
| Offline detection, queue, idempotency, retry | Host | Alert states queued facts; it queues nothing |
| Payment status polling, refund execution | Host / payment picker | Alert is the statement; picker owns locking |

Boundary rules:

- One `bz-error-summary` per form. Two summaries on one page is a
  host composition error the validator flags; the component cannot
  detect siblings and does not try.
- One alert states one fact with one effect and at most two actions.
  A surface needing three facts renders three alerts in severity
  order (error, warning, info, success) or, better, fixes the flow.
  Stacked alerts in one section are capped at two by composition
  rule; a third is a validator warning.
- Neither component reads sibling DOM, inspects the cart, or infers
  context from surrounding text. Context arrives as data
  (`context`, `money-state`) or the guardrails do not engage — and
  payment composition without `context="payment"` is itself a
  validator failure (section 16, A9).
- Toast (`bz-toast-stack`, Phase 1) keeps transient, non-actionable
  confirmations only. Any message containing a required action, a
  money fact, an error code, or a reference the buyer may need later
  is an alert or a summary entry, never a toast. Undo toasts for
  reversible cart actions are unaffected.

## 2. When each surface appears (composition contract)

This section restates the checkout contract
(`component-checkout-section-sticky-bars.md` 10.2) as library law so
non-checkout forms behave identically.

### 2.1 Summary summoning rules

| Attempt | Field errors | Summary | Focus |
|---|---|---|---|
| Place-order / final submit, any form length | 1 or more | appears, even for one error | summary container |
| Section Continue, section has 2+ failing fields | 2+ | appears | summary container |
| Section Continue, 1 failing field | 1 | does not appear | the failing field |
| Single-field form submit (coupon, lookup, OTP) | 1 | never | stays in field; assertive live text (`inputs.md` 8.3) |
| Blocked attempt, non-field reason only (stale, total-changed, stock-changed, unserviceable, payment-unavailable, offline, order-unknown) | 0 | does not appear | section heading / alert / change block per host table |
| Blocked attempt, non-field reason + field errors | 1+ | appears, with one section line per section error | summary container (one destination) |
| Page load over pre-filled invalid data | any | never (punish late) | untouched |
| Warnings only | 0 | never | untouched; warnings render at field/section |
| Re-attempt with summary present | 1+ | re-composes in place, never duplicates | summary container again |
| Successful submit / place-order pending | 0 | removed in same patch, title prefix drops | host's success destination |

- The summary is absent from layout until the first qualifying
  attempt. Hosts keep the element mounted with an empty error list
  (renders nothing, keeps its polite live region for the all-fixed
  announcement, section 4.6) or mount it on first failure; both are
  conforming, mounting empty is preferred because the live region
  then pre-exists.
- It never appears for warnings alone, never on blur, never while
  typing. Blur validation shows field messages only (`inputs.md`
  9.1); the summary is a submit-attempt artefact.
- Section errors (unserviceable address, payment declined, stock
  change, unacknowledged total change, offline) are not field
  entries. When field errors also exist, the summary carries exactly
  one additional line per section error, worded identically to that
  section alert's heading, linking to the section (section 4.3).
  When no field errors exist, there is no summary and focus goes to
  the alert's section heading directly.

### 2.2 Alert placement rules

| Placement | Where | Typical facts | Dismissible |
|---|---|---|---|
| `inline` | Inside a component or card, adjacent to the control it concerns | coupon invalidated, variant combination unavailable, quantity limit reached, address cascade reset consequence | rarely; only non-blocking info |
| `section` | Top of a checkout section / panel, below its heading, above controls (the checkout shell `alert` slot) | payment failed/unknown, address unserviceable, stock changed, total changed, refund pending | never for error/warning blocking the section; success/info may be |
| `banner` | Full-width strip below the header (page) or above the form column | offline, delivery disruption by zone, account safety, order placed confirmation strip | host-declared; safety/offline-while-blocking never |

- An alert appears in reading order before the controls it affects.
  An error alert below the button that caused it, discoverable only
  by scrolling past the failure, is a composition defect.
- Banner alerts do not stack more than two deep; a third banner
  fact demotes to its section or waits. Promo banners
  (`bz-promo-banner`) are a different component with campaign
  arbitration; a service alert always outranks a promo and the two
  never render in the same strip slot (host arbitration, Phase 1
  tier law).
- Alerts never overlay content (no fixed toast geometry, no modal).
  The offline banner may be sticky under the header by host
  composition (`position: sticky` on the host element with published
  header tokens); the component itself is always in flow.

## 3. Copy formula: specific, actionable, identical

### 3.1 The four slots

Every error/warning alert and every summary entry is composed from
four slots. Slots 1–3 are mandatory for error kind; slot 4 is
mandatory where a reference exists.

1. **What happened**, naming the thing: "Mobile number must be
   11 digits starting with 01." / "Your provider declined the
   payment: insufficient balance."
2. **Effect** on order, money, or data: "No money was taken." /
   "Your order is not placed." / "Your typed address is saved on
   this page." Where the effect is genuinely nothing (a warning),
   the slot states the consequence of proceeding: "The rider may
   call you to find the house."
3. **Exact next action**, verb + object: "Enter the 11-digit number
   and tap Place order again." / "Check payment status before
   paying again." / "Choose a different delivery area or add a
   landmark."
4. **Reference**, where one exists: attempt reference, order id,
   error code for support. Rendered in mono, copyable (section
   5.5), never localised, never truncated.

Field-error copy follows `inputs.md` 8.2 (stand-alone wording,
highest-priority failed rule only, one message per field). Summary
entries reuse that wording byte-identically (section 4.2). Alert
headings are slot 1 shortened to a statement, never a question,
never an apology standing alone: "Payment did not go through",
not "Sorry!" and not "Oops". Apology words may appear inside body
copy once; they carry no information and never replace a slot.

### 3.2 Banned copy (validator-enforced in catalogs and fixtures)

- "Something went wrong" / "An error occurred" / "Error" alone.
- "Invalid input" / "Invalid" naming no field and no rule.
- "Please try again" with no stated cause, effect, or changed
  condition. Retry copy must say what will be different or what to
  check first.
- Bare "Payment failed" / "Payment unsuccessful" with no money
  state (structurally impossible via section 6, still grep-banned).
- "Check your details" / "Fix the errors below" as the only
  guidance (the summary list is the guidance; the heading may not
  delegate to it vaguely).
- Confirmshaming dismiss labels ("No, I hate saving money"),
  fake-urgency error copy ("Hurry, fix this now"), and blame copy
  ("You entered a wrong number" where "Mobile number must be…"
  states the rule). Errors state rules and facts, not fault.
- Invented clocks: "refunded in 7 days", "try again in 5 minutes",
  "we will email you shortly" without a host-supplied clock,
  trigger, and channel as structured data (section 6.3).

Host-supplied free text cannot be fully machine-judged; the
validator greps catalog defaults and showcase fixtures, and the
acceptance suite (A4) samples host copy obligations as composition
checks. The component's structural contribution is slot separation:
heading, effect, action, and reference are distinct fields, so a
host cannot satisfy the API with one vague string (section 11.3
requires effect text for error kind in payment/order context, and
the showcase demonstrates the four slots filled).

### 3.3 Warnings are not errors

- Warning kind is non-blocking by definition: submission proceeds,
  the warning never enters the summary, and it remains visible on
  the next step or confirmation where still relevant (`inputs.md`
  4.8). A "warning" that blocks is an error mislabelled; hosts must
  reclassify, and the component offers no `blocking` flag on
  warning to let them cheat.
- Error and warning never co-render for the same fact; error wins,
  warning returns after the error clears if still applicable.
- Unknown validity (async check timed out) is neither: neutral
  field state plus, only where the buyer must act, a warning alert
  stating they may continue (`inputs.md` 4.9).

## 4. `bz-error-summary` in full

### 4.1 Anatomy and exact geometry

```text
bz-error-summary (block, full width of form column)
+------------------------------------------------------------------+
| [error-cross 20]  There are 3 problems                           |
|                   Fix each one, then tap Place order again.     |  (optional action line)
|   Mobile number must be 11 digits starting with 01.              |  link row, 44px min
|   District is required. Choose a district.                       |  link row
|   -------------------------------------------------------------- |  divider (section lines)
|   PAYMENT                                                        |  section label, 12px
|   Payment did not go through                                     |  section link row
+------------------------------------------------------------------+
```

- Box: background `--bz-danger-tint`, border `1.5px solid
  --bz-danger-text`, inline-start edge bar `6px solid
  --bz-danger-text` (the error edge geometry of section 5.2),
  radius `--bz-radius-md` (12px), padding `--bz-space-6` (16px) on
  all sides, no shadow (elevation 0; it is in-flow form content,
  `radius-shadow-elevation.md` list/panel rule). Margin is the host
  form grid's gap (`--bz-space-field-gap` equivalent 20px); the
  component sets no outer margin.
- Heading row: `error-cross` icon 20x20px, `--bz-danger-text`,
  8px inline gap to heading text. Heading 16px / 700 / line-height
  1.35 (Bangla 1.6), `--bz-danger-text`, rendered at the host-chosen
  heading level (`heading-level`, default 2; checkout composition
  uses 2 under the page `h1`). Heading text is catalog-composed from
  the derived count: one error "There is a problem"; n errors
  "There are {count} problems" with `Intl.PluralRules` selection and
  lakh grouping for counts (counts never exceed form size in
  practice; grouping is still applied, never compacted). Section
  lines count toward the heading count: the heading counts problems
  the buyer must resolve, field and section alike. (Conflict C6
  records the alternative and why it lost.)
- Optional action line: 14px / 400 / 1.5, `--bz-text`, 4px below the
  heading, host-supplied via `action-label` (slot 3 of the copy
  formula at form level, e.g. "Fix each one, then tap Place order
  again."). Absent renders nothing; the component invents no
  instruction. Maximum two lines at 360px before it is a host copy
  defect; it never truncates.
- List: real `<ul>`, no markers, margin 12px block-start, rows in
  host-supplied page order (section order, then field order within
  section; the component never re-sorts — page order is a host fact
  it cannot know). One entry per field: the highest-priority failed
  rule only (`inputs.md` 9.3). Duplicate `id` values in the list
  are invalid data (section 4.7).
- Link rows: `<a>` elements, 14px / 500 / line-height 1.5 (Bangla
  1.6), `--bz-danger-text`, persistent underline with
  `text-underline-offset: 3px`, `text-decoration-thickness: 1px`
  (2px on hover/focus-visible), min-block-size 44px, padding
  `10px 0`, full row width tappable. Row gap 0 (the 44px rows are
  the rhythm); consecutive rows separated by nothing, section-line
  group separated by a `1px solid --bz-border` divider with 8px
  block margins. Focus ring is the double ring (`2px
  --bz-focus-inner` + `3px --bz-focus-ring`, 5px footprint,
  `focus-forced-colors.md`), inset variant because rows are
  full-width inside a padded box: ring drawn inside the row bounds
  so it is never clipped by the box edge.
- Container: `tabindex="-1"` on the box element inside the shadow
  root, never a tab stop. Programmatic-focus landing shows the
  double ring on the box (external variant; the box has 16px
  padding clearance inside the form column, and hosts must not
  render the summary flush against a clipping ancestor). Scroll
  landing respects `--bz-scroll-pad-top` (sticky header) and
  `--bz-scroll-pad-bottom` (sticky bar) via `scroll-margin` on the
  host element; the component sets `scroll-margin-block-start:
  var(--bz-scroll-pad-top)` through its alias block and the host
  shell owns the token values (`spacing-layout.md`).
- Width: 100% of the form column at every container width. No
  two-column link layout at desktop: reading order is page order,
  and columns would make the repair sequence ambiguous. At
  container widths above 900px (checkout two-column) the summary
  stays in the form column, never spanning the summary column.

### 4.2 Identical-wording law

- Each field entry's link text is byte-identical to the field's
  error message: same catalog key, same placeholder values, same
  resolved locale and numerals. The host supplies the resolved
  string in the error list from the same source that renders the
  field message; the component renders it verbatim and adds no
  prefix, suffix, field name, or punctuation. Field messages are
  therefore written to stand alone ("Mobile number must be
  11 digits starting with 01.", `inputs.md` 8.2).
- The accessible name of each link is the visible text plus a
  visually-hidden suffix naming the destination where the host
  supplies `sectionLabel`: ", in the {section} section". Visible
  text stays identical; the suffix is destination information, not
  error wording. Label-in-name holds: visible text is the start of
  the accessible name (voice control).
- Section lines: visible text identical to the section alert's
  heading, preceded by a visible section label (12px / 700 /
  letter-spacing 0.04em uppercase for Latin, reset for Bangla and
  Arabic script; `--bz-danger-text`). The label is a separate
  element, not part of the link text, so identical wording holds
  for the link itself. Accessible name: "{heading}, go to the
  {section} section".
- If host wording diverges between field and summary, that is a
  host defect the component cannot detect; the acceptance suite
  checks it in composition fixtures (A3) by string equality, and
  the showcase demonstrates single-source composition.

### 4.3 Link activation across shadow DOM

An `href` fragment cannot cross shadow roots and is not relied on
(`inputs.md` 8.1). The contract is event plus registered target:

1. Links render as `<a href="#{fieldId}">` (or `#{sectionId}` for
   section lines) so the element is a real link with correct
   semantics, keyboard behaviour, and context-menu affordances.
   `fieldId`/`sectionId` are stable unlocalised host identities.
2. Activation (click, Enter) is intercepted: default fragment
   navigation is prevented (no hash pollution, no scroll jump), and
   the component emits cancelable `bz-error-summary-activate` with
   `{ errorId, targetKind, fieldId, sectionId, code }` — identity
   first, no message text, no field value (never-log-detail).
3. If the host does not cancel, and a target is registered for that
   `fieldId`/`sectionId` in the `targets` property (section 11.2),
   the component calls the registered focus function. Field
   components expose a public focus method for exactly this
   (`inputs.md` 8.1); the checkout section shell exposes
   `focusHeading()`; hosts register bound references:
   `summary.targets = { 'mobile': () => phoneField.focusField(),
   'payment': () => paymentSection.focusHeading() }`.
4. If the host cancels the event, the host owns the whole landing:
   expand the collapsed section first (set `open`, status
   `current` where applicable), then focus the field control, in
   that order, in the same task where possible so scroll lands
   once. This is the checkout path
   (`component-checkout-section-sticky-bars.md` 10.3) and the
   recommended path wherever sections collapse.
5. If neither cancellation nor a registered target exists, the
   component does nothing further: no document query, no
   `getElementById` fishing across roots, no scroll guess. A dead
   link is a host wiring defect surfaced by acceptance check A5,
   not papered over by DOM archaeology. (Conflict C3.)
6. Focus landing in the field: caret behaviour follows `inputs.md`
   (select-all is banned for phone/address values; caret at end for
   text, native behaviour for select/checkbox). The summary stays
   rendered above for the next entry. Activating a link never
   removes its own entry; only fixing the field does.
7. Section lines land on the section heading (`tabindex="-1"`,
   programmatic ring shown), with the section alert in reading
   order immediately after it. Focus never lands directly on the
   alert box unless the alert is the section's only content.

Keyboard: Tab reaches each link in list order; Enter activates;
Space does not (link semantics). No roving tabindex, no arrow-key
model — this is a document list, not a widget. Shift+Tab from the
first link returns to whatever precedes the summary; the container
itself is never in the tab order.

### 4.4 Focus on appearance and re-attempt

- Focus moves to the summary container only on a qualifying attempt
  (section 2.1), never on data patch alone. Two mechanisms, host
  chooses one per form: call `focusSummary()` after setting the
  error list, or set the presentational boolean `focus-on-render`
  and increment the `attempt` int on each qualifying attempt; the
  component focuses when `attempt` changes while errors are
  non-empty, and on the empty-to-non-empty transition if `attempt`
  is absent. Patching the list during live repair never refocuses.
- Focus landing scrolls the box clear of sticky chrome
  (section 4.1 scroll-margin) with `behavior: auto` always: smooth
  scrolling to an error summary delays the announcement and is
  banned in both motion modes. On mobile the landing is a
  non-input focus, so the on-screen keyboard dismisses and the
  sticky bar returns beneath a summary that scroll-padding keeps
  visible (checkout contract).
- The document title gains the catalog prefix "Error: " (localised
  whole-string, e.g. Bangla equivalent reviewed by a speaker, never
  machine-guessed) while any summary entry exists, and drops it in
  the same patch that empties the list. The host owns the title;
  the component exposes read-only `hasErrors` and emits
  `bz-error-summary-change` `{ count, previousCount }` so the host
  can maintain the prefix without scraping. Two forms on one page
  share one prefix; the host reference-counts.

### 4.5 Live repair

- As fields are fixed (host patches the error list on blur-fix or
  clear-on-fix, `inputs.md` 9.1), entries leave the list
  immediately, in place: nodes are removed individually, surviving
  link nodes keep identity, and a focused link that survives a
  patch keeps focus. No full innerHTML re-render, ever
  (Phase 1 patch-in-place law).
- Heading count updates in the same patch and is exact at every
  moment. Section error-count chips decrement in the same host
  patch (checkout contract).
- If the focused link's own entry is removed by a patch the buyer
  did not cause from that link (host revalidation), focus moves to
  the summary container, not to `body`: losing focus to the top of
  the document mid-repair is a defect. If removal follows the buyer
  fixing the field, focus is in the field and is not moved.
- When the last entry clears: the box removes itself from layout,
  the title prefix drops, focus is not moved (the buyer is
  mid-form), and one polite announcement confirms via the
  component's persistent visually-hidden live region: "All problems
  fixed. You can continue." (catalog string). The live region
  exists only while the host keeps the element mounted; a host that
  unmounts on empty must make the same announcement itself.
  The all-fixed announcement fires only on a non-empty-to-empty
  transition the buyer caused by repair, not on host reset,
  navigation, or successful submit (success has its own
  announcement; doubling is banned).

### 4.6 States

| State | Render |
|---|---|
| Empty list / absent `errors` | Nothing visible; polite live region only |
| 1 field error | Box, singular heading, one link |
| 2+ field errors | Box, plural heading with exact count, links in page order |
| Section lines only (host error) | Renders, but composition law says it should not exist; validator flags fixture (section 2.1) |
| Mixed field + section | Field links, divider, labelled section lines; count includes both |
| Live repair in progress | Entries leave individually; heading count exact; focus preserved |
| All fixed | Box gone, one polite announcement, title prefix dropped by host |
| Invalid data (duplicate ids, missing message/id, unknown targetKind) | Whole summary renders nothing and emits `bz-error-summary-error` `{ code }`; never a partial list (a partial list lies about what blocks submission) |
| Loading / validating | No summary state; pending validation is field/section business. A summary never shows a spinner |
| Disabled | No disabled state exists. A summary that cannot be acted on must not render; the host removes the list |

### 4.7 What the summary never does

Never dismissible (no close button, no swipe, no timeout); never a
toast; never modal; never lists warnings; never lists the same
field twice; never reorders host entries; never truncates a
message with ellipsis at any width or text scale; never shows an
error code to the buyer as the message (codes ride in event
payloads and, where support needs one, in the alert reference slot,
not in summary links).

## 5. `bz-alert` in full

### 5.1 Anatomy and exact geometry

```text
bz-alert placement=section kind=error
+------------------------------------------------------------------+
| [error-cross 20]  ERROR                                          | [close 44, if dismissible]
|                   Payment did not go through                     |
|                   Your provider declined the payment:            |
|                   insufficient balance. No money was taken.     |
|                   Reference PAY-8F3K2  [Copy]                    |
|                   [ Check payment status ]  [ Contact support ]  |
+------------------------------------------------------------------+
```

Grid: icon column 20px (18px inline), content column `minmax(0,1fr)`,
dismiss column 44px when dismissible. Column gap 10px (8px inline).
Rows: kind word, heading, body/effect, reference, actions. Absent
rows collapse with no reserved space, except the dismiss column,
which reserves its 44px so heading text never slides under the
button when dismissal becomes available.

| Property | `inline` | `section` | `banner` |
|---|---|---|---|
| Padding | 12px | 16px | 12px block, 16px inline |
| Radius | `--bz-radius-sm` (8px) | `--bz-radius-md` (12px) | 0 (full-bleed strip) |
| Border | 1px solid kind edge token | 1px solid kind edge token | block-end 1px solid kind edge token only |
| Inline-start edge bar | 4px (error 6px) | 4px (error 6px) | 4px (error 6px), square corners |
| Icon | 18px | 20px | 20px |
| Kind word | visually hidden | visible 12px | visible 12px |
| Heading | 14px / 600 / 1.4 | 15px / 600 / 1.4 | 15px / 600 / 1.4 |
| Body/effect | 14px / 400 / 1.5 | 14px / 400 / 1.55 | 14px / 400 / 1.5 |
| Action buttons | 44px min height | 44px; primary 48px in payment/order context | 44px |
| Max content width | container | container | `--bz-shell-max` centred, text column max 72ch |
| Shadow | none | none | none (sticky variant: `--bz-shadow-sticky-bottom` by host) |

- Heading and body never truncate, never ellipsis, at 320px width,
  200% text scale, or Bangla line-height 1.6. Long references and
  ids wrap with `overflow-wrap: anywhere` in the reference row
  only; body text wraps normally with bidi isolation (section 14).
- Actions row: flex wrap, gap 8px, margin-block-start 12px (10px
  inline). At container width below 360px actions stack full-width
  in DOM order (primary first). Buttons follow `buttons.md`:
  primary variant for the one recommended action, secondary for
  the alternative, link-button only for tertiary help links. At
  most two actions; a third host action is invalid data
  (section 5.6). Action labels are verb + object, amount-bearing
  where money moves ("Pay ৳1,370 again" is still banned over
  unknown money, section 6.2 — the label rule never overrides the
  money guardrail).
- Dismiss button: 44x44px hit area, `close` icon 20px,
  `--bz-text-muted` resting, `--bz-text` on hover with
  `--bz-surface-muted` fill, radius `--bz-radius-round`, accessible
  name from catalog: "Dismiss {kind word}: {heading}" so multiple
  alerts are distinguishable. It sits at the inline-end of the
  kind-word row; in RTL it mirrors to the visual left via logical
  properties, no icon flip (`close` never flips).
- The whole alert is never one link and never clickable. Links
  inside body copy are real `<a>` with persistent underline;
  body copy arrives as plain text or slotted light DOM
  (section 11.3), never as HTML strings (XSS and consistency,
  Phase 1 icon/copy law).

### 5.2 Kinds: shape first

Four kinds, closed enum. Severity is the kind; there is no separate
severity attribute to contradict it (conflict C7).

| Kind | Icon key | Silhouette | Visible kind word | Fill token | Edge/heading token | Body token | Edge bar |
|---|---|---|---|---|---|---|---|
| `error` | `error-cross` | octagon, outline, X interior | Error | `--bz-danger-tint` | `--bz-danger-text` | `--bz-text` | 6px solid |
| `warning` | `warning-triangle` | triangle, bang interior | Warning | `--bz-warning-tint` | `--bz-warning-text` | `--bz-text` | 4px solid |
| `success` | `check-disc-fill` | filled disc, knocked-out check | Success | `--bz-success-tint` | `--bz-success-text` | `--bz-text` | 4px solid |
| `info` | `info-circle` | outlined disc, `i` stem + dot | Information | `--bz-primary-soft` | `--bz-primary-text` | `--bz-text` | 4px solid |

- Icon keys are exactly the `icons-status.md` semantic family.
  `error-cross` is outline only at all times (coordinator R3; no
  `error-cross-fill` exists and appliers must not invent one).
  `check-disc-fill` and `warning-triangle` filled forms follow the
  filled allowlist: section/banner alerts use outline
  `warning-triangle` and filled `check-disc-fill` (the solid disc
  is what separates success from info's ring at 14–20px in
  greyscale); inline alerts may use `warning-triangle-fill` where
  the chip-like context needs the mass, host choice via
  `icon-variant` presentational enum, defaulting per placement.
  Unknown or absent icon data is impossible: the icon is derived
  from kind, never host-supplied. There is no `icon` attribute;
  a host that wants a different glyph wants a different component.
  (Phase 1 key-based icons apply to host-chosen icons; kind glyphs
  are component law.)
- Kind word is visible text in section/banner placements, 12px /
  700 / letter-spacing 0.04em / uppercase for Latin script, reset
  (no transform, no letter-spacing) for Bangla and Arabic script,
  in the edge/heading token. In inline placement it is
  visually hidden but present in the accessibility tree, prefixed
  to the heading's accessible text: "Error: Coupon expired".
  Colour is therefore the fourth cue, after silhouette, word, and
  edge-bar width.
- Info has no hue of its own (Phase 1 ratification): primary-soft
  fill, primary-text heading/edge, info-circle glyph, kind word.
  There are no `--bz-info*` tokens and appliers must not create
  them; seat 85 owns the token count.
- Sale brick-wine (`--bz-sale`) never appears in an alert. A price
  increase alert is `warning` with was/now amounts in `--bz-text`;
  sale colour is commerce persuasion and has no place in a failure
  statement.
- Success alerts state a completed fact with its evidence
  ("Payment confirmed. Paid ৳1,370 by mobile banking. Reference
  PAY-8F3K2."), never a bare "Success!" and never a success claim
  for an optimistic action the host has not confirmed (Phase 1
  loading law: never payment, order, OTP, coupon amount, delivery
  charge, stock).

### 5.3 Body, effect, and reference slots

- `heading-label`: slot 1, mandatory for section/banner; inline may
  omit it only when body text is a complete slot 1+2 statement
  (the kind word still prefixes the accessible text).
- `body-label` or default slot: slots 1–3 prose. Plain text via
  attribute/property, or slotted light-DOM nodes where the host
  needs inline links/amounts markup. Both supplied is invalid data
  (render nothing, emit error event) — one source of truth.
- `effect-label`: slot 2 as its own line where the effect must not
  be skimmed past (money state, order-not-placed, data preserved).
  Rendered 14px / 600 / `--bz-text`, 4px below body. In
  payment/order context the effect line is component-composed from
  structured money data (section 6), and a host `effect-label`
  that contradicts it is ignored: structured money facts outrank
  host prose.
- Reference row: `reference-label` (catalog "Reference") +
  `reference` value in mono (`--bz-font-mono` role, 13px,
  tabular, Latin digits always, bidi-isolated, `dir="ltr"` span),
  `--bz-text-muted` label, `--bz-text` value. Optional copy action
  (`copy-reference` boolean) renders a 44px link-button "Copy
  reference" emitting `bz-alert-copy-reference` `{ alertId,
  reference }`; the host performs the clipboard write (component
  touches no clipboard API) and confirms via its own polite
  announcement or a transient success echo on the button per
  `buttons.md`. The reference value is support data, not a secret:
  it must never be a full account number, OTP, PIN, or token;
  masked labels only, host obligation stated in the API table.
- `updated-at` / `last-checked-at`: offset-bearing datetime,
  rendered "Last checked {time}" in Asia/Dhaka with absolute date
  where not today (Phase 1 date law). Stale status copy without a
  timestamp is a host defect; the component renders the timestamp
  whenever supplied and never invents freshness.

### 5.4 Actions: closed kinds, host labels

Actions arrive as structured data (property only; no JSON attribute
for actions, because action guardrails need typed fields):

```text
actions: [
  { id, kind, label, style?, href?, disabledReason? }
]
kind: check-status | retry | choose-alternative | contact-support |
      view-order | view-refund | edit-section | dismiss |
      custom
style: primary | secondary | link   (default: first primary, rest secondary)
```

- `kind` is what lets the component enforce section 6 guardrails:
  over unknown money, `retry` and any pay-again composition are
  suppressed; `check-status` must be the primary where present.
  `custom` actions are permitted outside payment/order context;
  inside it, `custom` renders only as secondary/link and never
  with a label matching the banned pay-again patterns in the
  validator list (host obligation, fixture-checked).
- Activation emits `bz-alert-action` `{ alertId, actionId,
  actionKind }`, identity first, no amounts, no labels. `href`
  actions render as real anchors (allowlisted schemes: https,
  tel, mailto; relative paths allowed) and still emit the event;
  the host may cancel navigation via the cancelable event.
- Pending action (host sets `pending-action-id`): that button
  keeps label, width, and amount context, gains the spinner glyph
  and `aria-disabled="true"` (not native disabled, focus is never
  dropped), duplicate activation suppressed, sibling action also
  locked where the pair is mutually exclusive (check-status +
  contact-support is not; retry + choose-alternative is). This is
  the `buttons.md` pending rule and the payment picker's `checking`
  behaviour, restated so alert actions cannot diverge.
- Disabled action: visible with `disabledReason` rendered as a
  13px `--bz-text-muted` line under the actions row, button
  focusable with `aria-disabled="true"` and the reason wired by
  `aria-describedby`. A disabled action without a reason is
  invalid data and the action is dropped (disabled-with-reason
  law); dropping is announced nowhere because the host fixture is
  at fault, and A12 catches it.

### 5.5 States

| State | Render |
|---|---|
| Absent/invalid `kind` or `placement` | Nothing; `bz-alert-error` `{ code }`. No default kind: defaulting to info would downgrade an error the host failed to classify |
| Heading and body both absent | Nothing; error event. An icon in a tinted box is not a message |
| Error, blocking | Full anatomy; never dismissible regardless of host flags (section 10) |
| Warning, non-blocking | Full anatomy; dismissible only if host sets `dismissible` |
| Success / info | Full anatomy; dismissible if host sets it; auto-expire banned (section 10) |
| Action pending | Pending button rule above; alert itself unchanged, no skeleton over known facts |
| Stale (host sets `stale` with `updated-at`) | Body kept, "Last checked {time}" line, kind unchanged; stale never silently upgrades to fresh |
| Dismissed (host sets `dismissed`) | Nothing rendered, removed from accessibility tree; focus already moved by host contract (section 10) |
| Invalid actions (3+, duplicate ids, href scheme not allowlisted) | Alert renders without the offending action(s); error event; heading/body/effect always survive — facts outrank actions |
| Payment context, money data incomplete | Unknown-money degradation (section 6.2), never nothing: silence about money after a payment attempt is the worst render |

### 5.6 Placement geometry notes

- Inline alerts inside cards/panels align to the content column,
  never bleed to card edges. Inside a field component, the inline
  alert is not a substitute for the field message row; it is for
  consequences spanning fields (cascade reset, coupon
  invalidation).
- Section alerts sit in the checkout shell `alert` slot: between
  section summary and body, 12px block margins owned by the shell
  grid. In a collapsed complete section, an alert forces the
  section's attention presentation (shell contract); the alert
  itself does not expand anything.
- Banner alerts are full-bleed: background and edge bar span the
  viewport width, content column centres at `--bz-shell-max` with
  `--bz-gutter` inline padding. Below 360px container width the
  banner keeps 16px inline padding and actions stack; it never
  becomes a floating card with side margins (that is a promo
  shape, and service facts must not wear it).

## 6. Payment and order money state (the hard core)

### 6.1 Closed money-state enum

With `context="payment"` or `context="order"`, the alert is a money
statement and the following structured data governs rendering.
The enum is identical to `component-payment-picker.md` 8.3 so the
picker panel and the alert can never disagree:

```text
money-state: not-charged | charged-refund-pending |
             charged-refunded | unknown
amount-poisha: integer poisha (required for charged-* and unknown
               where an amount was attempted)
refund-destination-label: host text (required for charged-*)
refund-expected-by: offset datetime (optional; absent renders no clock)
attempt-reference: reference slot value
last-checked-at: offset datetime (required for unknown after first check)
```

| Money state | Kind rendered | Heading default (catalog) | Effect line (component-composed) | Primary action | Forbidden |
|---|---|---|---|---|---|
| `not-charged` | `error` | Payment did not go through | No money was taken from your account. | none required; `retry` or `choose-alternative` allowed | claiming a refund is coming |
| `charged-refund-pending` | `warning` | Payment taken — refund in progress | {amount} was taken. A refund to {destination} is in progress{, expected by {date}}. | `view-refund` / `check-status` (refund) | `retry`, pay-again, choose-alternative that re-charges |
| `charged-refunded` | `success` | Payment refunded | {amount} was taken and has been refunded to {destination}. | `retry` / `choose-alternative` allowed | implying the order is placed |
| `unknown` | `warning` | We do not know yet if this payment went through | Your money may already have been taken. Do not pay again until we confirm. | `check-status`, mandatory primary | `retry`, pay-again, choose-alternative, dismiss, any amount-bearing pay label |

- Amounts render from integer poisha: taka symbol prefix, no
  space, lakh grouping, whole taka no decimals else exactly two,
  Latin digits by default (`numerals` option per section 14),
  bidi-isolated, accessible name spells "taka". Absent amount
  where required degrades the effect line to the amount-free form
  ("Money was taken. A refund to {destination} is in progress.")
  — never ৳0, never an invented figure. Absent refund destination
  degrades to "A refund is in progress" plus reference; the host
  fixture fails A9 until it supplies the destination, because
  "refund to somewhere" is not a refund path.
- `refund-expected-by` renders only as host data with its trigger
  in host body copy ("expected by {date}, counted from {trigger}").
  No default duration exists in the component. A date in the past
  with state still pending renders additionally: "This is later
  than expected. Contact support with reference {reference}." —
  overdue escalation is stated, never hidden (returns/refunds
  Phase 1 law).
- Order context mirrors payment: `order-state: not-placed |
  placed | unknown` composes effect lines "Your order is not
  placed. No money was taken." / "Order {id} is placed." /
  "We do not know yet if your order was placed. Do not place it
  again until we check." Unknown order forces `check-status`
  primary and suppresses any place-order-shaped action, matching
  the sticky bar's unknown outcome (checkout 7.6): blind retry of
  the same commit is unrepresentable in both components.

### 6.2 Unknown is the safe degradation

- `context="payment"` with absent or invalid `money-state`
  renders the `unknown` row in full. Rationale: after a payment
  attempt, the component genuinely does not know, and unknown is
  the only truthful statement available. Rendering nothing, or
  assuming not-charged, risks a double charge — the exact harm
  Phase 1 bans. The host fixes its data; the buyer is protected
  meanwhile. (Conflict C4.)
- Unknown-money alerts are never dismissible, never auto-expire,
  and survive navigation within the checkout (host keeps them
  mounted or re-renders from attempt state on return; a buyer
  returning from a provider page to a clean checkout with money
  taken is a host defect, A10).
- While unknown, the alert states the last-checked time after the
  first check and keeps the check-status action available with
  pending behaviour (section 5.4). No countdown, no percent, no
  estimated confirmation time unless host-supplied as data with
  basis (payment picker 8.4).
- Resolution transitions are host-driven patches: unknown to
  not-charged (kind warning to error, actions unlock), unknown to
  charged-refund-pending, unknown to succeeded (host replaces with
  success alert or confirmation composition). Patch in place,
  heading/effect/action nodes update, focus preserved if it was on
  the check-status button (it moves to the heading only if that
  button is removed by the transition, section 9.2).

### 6.3 Specific failure reasons

Where the host knows the reason, body copy states it verbatim in
buyer language: "Your provider declined the payment: insufficient
balance." / "The number you paid from does not match the account
name." / "This method is not available for delivery to {district}
yet." Provider error codes alone ("Error 51") never render as the
reason; the code may ride in the reference slot for support.
PIN/OTP safety copy rides with contact-support actions in payment
context: "We will never ask for your PIN or OTP." — catalog string,
not suppressible where a support action renders in payment
context (payment picker 7.3). The alert never contains PIN, OTP,
card, or account-number input fields; there is no slot or action
kind that could become one.

## 7. Offline and network alerts

- Known-offline is a state, not an error (empty-scenes law): kind
  is `info` where queued safe actions are preserved and nothing is
  blocked, `warning` where an action is blocked or an order is not
  placed. Never `error` for connectivity alone; `error` is
  reserved for a failed operation with a stated effect.
- Banner placement, heading "You are offline", effect line stating
  the consequence for this surface: "Your cart and typed details
  are saved on this page." / "Your order is not placed." Queued
  safe actions, where the host queues them, list exactly:
  "2 actions will send when you reconnect: save address, apply
  coupon {code}." Count exact, actions named, never "some changes
  pending". Order/payment submission is never queued as if done:
  it is blocked with the not-placed effect line, or unknown-money
  rules apply if the attempt may have reached the server. The
  distinction — definitely not sent vs may have been sent — is
  host data (`context` + money/order state), and ambiguity
  resolves to unknown, never to not-placed.
- Idempotency is host machinery; the alert's job is to state the
  buyer-visible consequence and carry the attempt reference so a
  reconnect retry is recognisably the same attempt. Retry actions
  in offline alerts are `check-status` shaped ("Check connection"
  is banned as a fake action where the host cannot actually probe;
  where it can, label is "Try reconnecting" with pending rule).
- Dismissal: an offline banner blocking checkout is not
  dismissible while offline. A purely informational offline banner
  (browse surface) may be dismissible for the session; dismissal
  never persists across a new offline episode (host re-renders with
  a new `version`, section 10).
- Reconnection: host replaces the banner with a `success` banner
  "You are back online" plus queued-action outcome ("2 queued
  actions sent." / "1 queued action could not send: apply coupon
  {code} — the coupon expired while you were offline."), polite
  announcement, dismissible. Silent disappearance of the offline
  banner with queued actions unaccounted for is banned.
## 8. Focus behaviour (both components)

- Alerts never steal focus on appearance, patch, or kind change,
  with one exception class: a blocked attempt whose named focus
  destination is the alert's section heading (checkout 7.4 table:
  address-unserviceable, payment-unavailable). Focus lands on the
  heading, alert in reading order after it — not on the alert box,
  not on its first button. The alert box itself carries
  `tabindex="-1"` only where the host explicitly registers it as a
  focus target via `focusAlert()`; default is no tabindex.
- Summary focus is section 4.4. Link activation focus is 4.3.
  Dismissal focus is section 10.3. Action-pending never moves
  focus. A patch that removes the focused node (action removed by
  money-state transition, link removed by repair) moves focus to
  the nearest surviving landmark in this order: alert/summary
  heading container, section heading, form heading. Focus to
  `body` from a component patch is a defect (A14).
- Focus ring: double ring everywhere (`--bz-focus-inner` +
  `--bz-focus-ring`), external variant on buttons/links with
  clearance, inset variant on full-width summary link rows and
  banner dismiss where clipping threatens (`focus-forced-colors.md`
  clipped-container rules). Programmatic landings show the ring;
  `:focus-visible` heuristics must not suppress it for
  script-moved focus (the programmatic-focus mechanism of the
  focus spec applies).
- Neither component traps focus, inerts background, or handles
  Escape. They are in-flow document content. Escape dismisses
  nothing here; dismissal is a button, because an error vanishing
  on a stray Escape is data loss.

## 9. Announcement discipline

### 9.1 One channel per event

| Event | Channel | Live region |
|---|---|---|
| Qualifying submit failure, summary appears | focus landing on summary | none (heading read on landing) |
| Single-field submit failure | assertive live text in field component | assertive, field-owned |
| Section alert appears after buyer action, no focus move | alert live region | error: assertive; warning: polite; success/info: polite |
| Section alert appears and focus moves to section heading | focus landing | none |
| Blocked attempt, bar reason line updates | summary/heading landing per 2.1 | bar never announces separately |
| Live repair entry removal | none | silent; count change is not announced per keystroke |
| All problems fixed | summary polite region | polite, once |
| Money state resolves unknown to known | alert live region | polite; assertive only if resolution is charged-refund-pending overdue |
| Offline banner appears | banner live region | polite |
| Back online + queue outcome | banner live region | polite |
| Alert dismissed by buyer | none | the buyer's own action; optional host polite confirmation only where content loss needs stating |

### 9.2 Live region mechanics

- Each alert instance owns at most one live region: its heading +
  effect text container carries `role="alert"` (error kind,
  assertive) or `role="status"` (warning/success/info, polite)
  only when `announce` resolves on (section 11.3). The region is
  rendered once and patched in place; clear-then-set for repeat
  identical messages. It is never inside a re-rendered subtree
  because there is no re-rendered subtree (patch-in-place law).
- `announce="auto"` (default): on when the alert is inserted or
  kind/effect changes after first render; off when present at
  first render (page-load alerts are read in flow, not shouted),
  and off where the host moves focus to the section heading for
  the same event (host sets `announce="off"` for that patch, or
  uses `focusAlert()` which suppresses the pending announcement).
  `announce="polite"` / `"assertive"` force the channel;
  assertive for success/info is invalid composition the validator
  flags (urgency proportional and factual).
- Summary has no `role="alert"`: focus landing plus heading is the
  announcement (`inputs.md` 8.1). Adding role=alert would double
  announce in most screen readers. Its only live region is the
  polite all-fixed region (section 4.5). (Conflict C5.)
- Amount patches, count patches, and timestamp patches never
  announce. A repricing that changes what the buyer must do is a
  new alert or a summary event, not a live-region whisper.

## 10. Dismissal

### 10.1 Who may be dismissed

| Alert | Dismissible |
|---|---|
| `error` kind, any placement | never |
| `warning` blocking a section/step | never (host must not set `dismissible`; component ignores it for error and for payment/order unknown) |
| `warning` non-blocking (price changed acknowledged, low-stock notice) | host may set `dismissible` |
| `success` / `info` | host may set `dismissible` |
| Offline banner while offline and blocking | never |
| Unknown money/order, charged-refund-pending | never, structurally: `dismissible` is ignored and no close button renders |
| Error summary | never, no mechanism exists |

Structural enforcement: the component renders the close button only
when `dismissible` is set AND kind is not `error` AND money/order
state is not unknown or charged-refund-pending AND `context` is not
a blocking offline state the host marked `blocking`. A host flag
cannot talk the component into dismissing a money fact.

### 10.2 Dismissal mechanics (controlled)

- Activation emits cancelable `bz-alert-dismiss` `{ alertId,
  version, kind }`. The component does not hide itself. The host
  either cancels (alert stays, e.g. persistence write failed —
  buyer sees no flicker), or sets `dismissed` / removes the
  element. This is the controlled contract; promo-banner's
  self-hide is the exception for campaign arbitration, not the
  model here. (Conflict C2.)
- No auto-expire timer exists in the component, for any kind.
  Success confirmations that should fade are toasts; if it matters
  enough to be an alert, it matters until dismissed or superseded.
  Hosts may remove info alerts on navigation or state change;
  that is host state, not a timer.
- Persistence is host-owned: `alert-id` + `version` are the
  dismissal key. A dismissed version never re-renders; a genuinely
  changed fact returns with a new `version` and, where the change
  is material, body copy stating what changed ("Delivery to
  {district} is paused again — this changed since you dismissed
  the earlier notice."). The component stores nothing in
  localStorage; campaign persistence keys belong to the promo slot.
- Dismissal is never a negative personalisation signal and never
  confirmshamed: button name is "Dismiss …", no "No thanks"
  variants, no penalty copy.

### 10.3 Focus after dismissal

The host moves focus in the same patch that removes the alert, to
the next logical element after the alert in reading order (section
heading, next control, or the element that summoned the alert where
known). The component supports this by emitting the dismiss event
before removal (host still knows the alert's position) and by the
`dismissed` patch rule: if focus was inside the alert when
`dismissed` is set without the host moving it, the component moves
focus to its own heading container's next registered target only
where the host registered one via `targets`; otherwise focus
handling is the host's acceptance obligation (A14). Focus to
`body` after dismissal is a defect either way.

## 11. API (Phase 1 grammar)

### 11.1 Grammar compliance

Closed attribute types only (string, boolean presence-only, enum,
int, count, money integer poisha, url allowlisted, offset datetime,
json-with-schema). Invalid renders nothing or the safest truthful
degradation per sections 4.6/5.5/6.2, never 0, never a default
choice. **No data defaults ever:** no default errors, kind,
placement claim, heading, money state, amount, destination, action,
or reference. Presentational defaults only: `heading-level=2`,
`numerals="latn"`, `announce="auto"`, icon variant per placement.
Every attribute has a camelCase property; pre-upgrade properties
are captured; components are controlled and reflect nothing back
except presentational `data-state` (`data-state="empty|errors"` on
summary; `data-state="kind:placement"` on alert, for host styling
hooks and tests, carrying no facts). Named slots only. Internals
private; hosts style via tokens only. Boolean attributes are
presence-only: `dismissible="false"` is still dismissible, and the
validator flags the fixture. Neither component is form-associated:
the summary indexes form controls but is not one; the alert states
facts and emits intents. Neither accepts raw SVG, HTML strings, or
icon keys from the host.

### 11.2 `bz-error-summary`

| Attribute / property | Type | Notes |
|---|---|---|
| `errors` (property only) | array of `{ id, targetKind: field\|section, fieldId?, sectionId?, sectionLabel?, code?, message }` | Required for any render. `message` is the resolved identical wording (4.2). `code` is the structured validation code (`inputs.md` 9), echoed in events, never rendered |
| `action-label` | string | Optional form-level next-action line (4.1) |
| `heading-level` | int 2–3 | Presentational, default 2 |
| `attempt` | int | Increment per qualifying attempt; drives focus with `focus-on-render` |
| `focus-on-render` | boolean | Presentational; focus on attempt change / empty-to-non-empty |
| `targets` (property only) | map id to focus function | Registered field/section focus landings (4.3) |
| `numerals` | enum `latn\|beng` | Count numerals; default `latn` for the heading count where it is a problem count, host may set `beng` per prose-count rule (section 14) |
| `theme` / `motion` | enum per library contract | Precedence theme attribute, host tokens, OS; motion `auto\|reduce`, no `full` |
| `strings` (property) | catalog object | Heading templates, all-fixed line, section suffix; whole templates with named placeholders, no fragment concatenation |

Slots: none. Methods: `focusSummary()` (focus container, scroll
clear of sticky chrome); read-only `hasErrors`, `count`.
Events (bubbles, composed, literal names):

| Event | Cancelable | Detail |
|---|---|---|
| `bz-error-summary-activate` | yes | `{ errorId, targetKind, fieldId, sectionId, code }` |
| `bz-error-summary-change` | no | `{ count, previousCount }` — title-prefix maintenance |
| `bz-error-summary-error` | no | `{ code }` — invalid data, codes only |

No-op suppression: setting an identical error list (same ids, same
messages, same order) patches nothing and emits no change event.
Live-repair patches that only remove entries emit change once per
patch, not per entry.

### 11.3 `bz-alert`

| Attribute / property | Type | Notes |
|---|---|---|
| `alert-id` | string, required | Stable unlocalised identity, echoed first in every event; dismissal key with `version` |
| `version` | int, required where `dismissible` | Dismissal/versioning key (10.2); absent with `dismissible` renders non-dismissible |
| `kind` | enum `error\|warning\|success\|info`, required | No default; invalid renders nothing |
| `placement` | enum `inline\|section\|banner`, required | No default; geometry per 5.1 |
| `context` | enum `payment\|order\|offline\|delivery\|account\|generic` | Engages guardrails; absent means generic. Payment composition must set it (validator) |
| `heading-label` | string | Slot 1; mandatory section/banner (5.3) |
| `body-label` | string | Slots 1–3 prose; mutually exclusive with default slot |
| `effect-label` | string | Slot 2 line; overridden by structured money composition in payment/order context |
| `money-state` | enum, section 6.1 | Payment context; absent/invalid degrades to unknown |
| `order-state` | enum `not-placed\|placed\|unknown` | Order context; absent/invalid degrades to unknown |
| `amount-poisha` | money int | Attempted/charged amount; floats and decimal strings invalid |
| `refund-destination-label` | string | Host text, e.g. masked account label; never a full account number |
| `refund-expected-by` | offset datetime | Host clock; absent renders no clock |
| `reference` | string | Attempt/order/support reference; masked, never secret material |
| `reference-label` | string | Catalog override, default "Reference" |
| `copy-reference` | boolean | Renders copy action (5.3) |
| `last-checked-at` / `updated-at` | offset datetime | Freshness line; Asia/Dhaka rendering |
| `actions` (property only) | array, max 2, section 5.4 | Typed kinds for guardrails |
| `pending-action-id` | string | Pending button rule (5.4) |
| `dismissible` | boolean | Host request; structurally overridden per 10.1 |
| `dismissed` | boolean | Host-controlled dismissed state; renders nothing |
| `blocking` | boolean | Marks warning/offline as blocking; kills dismissal |
| `announce` | enum `auto\|off\|polite\|assertive` | Presentational, default `auto` (9.2) |
| `icon-variant` | enum `outline\|filled` | Presentational; constrained by kind law (error always outline) |
| `heading-level` | int 2–4 | Presentational, default 3 in section, 2 in banner, none (paragraph) inline where host sets 0 |
| `numerals` | enum `latn\|beng` | Amount/count numerals per section 14 |
| `theme` / `motion` | enum per library contract | As summary |
| `strings` (property) | catalog object | Kind words, money effect templates, dismiss name template, reference label, PIN-safety line |

Slots: default (body light DOM, mutually exclusive with
`body-label`). No actions slot, no icon slot, no heading slot:
structured data is what makes the guardrails enforceable.
Methods: `focusAlert()` (focus box, suppress pending announcement).
Events:

| Event | Cancelable | Detail |
|---|---|---|
| `bz-alert-action` | yes where action has `href`, else no | `{ alertId, actionId, actionKind }` |
| `bz-alert-dismiss` | yes | `{ alertId, version, kind }` |
| `bz-alert-copy-reference` | no | `{ alertId, reference }` |
| `bz-alert-error` | no | `{ alertId, code }` — invalid data, codes only |

Event payloads never contain amounts, labels, references (except
the copy event, whose purpose is the reference), field values, or
message text: never-log-detail. Identity first, unlocalised.

### 11.4 Invalid-data summary

| Input | Result |
|---|---|
| Summary: duplicate ids, missing message/id, unknown targetKind | Render nothing, error event, no partial list |
| Alert: invalid kind/placement, no heading and no body | Render nothing, error event |
| Alert: payment context, money-state absent/invalid | Unknown-money render (6.2) |
| Alert: amount float / negative / decimal string | Amount omitted from effect line, error event; money state still stated |
| Alert: 3+ actions, duplicate action ids, bad href scheme | Offending actions dropped, facts render, error event |
| Alert: dismissible without version, or on error/unknown | Close button not rendered |
| Either: boolean attribute with `"false"` value | Presence wins; validator flags fixture |

## 12. Responsive behaviour

Container queries own layout; viewport only page chrome
(Phase 1 responsive law). Thresholds from the allowlist only.

- Summary: single column at every width. Below 360px container:
  padding 12px, heading 15px, link rows keep 44px min height and
  14px text (touch and legibility floors never shrink). At 200%
  text scale rows grow; nothing clips, nothing ellipsises.
- Alert inline: below 360px container, icon column 18px stays,
  actions stack full-width. Section: below 560px container actions
  stack where either label exceeds 24 characters (Bangla labels
  routinely do); otherwise wrap row. Banner: content column
  `--bz-shell-max`, gutter padding, actions stack below 480px.
- Desktop checkout (900px+ container, two columns): summary and
  section alerts live in the form column; banner spans the shell.
  No alert ever renders inside the price-summary column: money
  facts about failure belong with the action that failed, and the
  summary column already states amounts.
- One-hand rule: primary alert action is reachable in the thumb
  arc on mobile because alerts sit above their section controls,
  not below the fold of the section. Dismiss (44px) at inline-end
  top is deliberately outside the primary thumb path: dismissal
  is the least important action on the surface.
- Sticky chrome interplay: summary and section-heading landings
  respect `--bz-scroll-pad-top` / `--bz-scroll-pad-bottom`; the
  offline banner sticky variant adds its height to host
  scroll-padding while present (host composition obligation,
  stated here so appliers do not hardcode a banner height).

## 13. Visual system: tokens and alias block

Each component carries one alias block mapping semantic tokens to
private `--_*` names with light literals from the canonical tables
and a dark media-query override (standalone dark correctness,
Phase 1 token architecture). Body CSS uses aliases with no
fallbacks. No primitive `--bz-p-*` token is consumed. No new
semantic token is proposed by this slice; the inventory below is
drawn entirely from the canonical set, inside the cap of 52.

| Alias role | Semantic token |
|---|---|
| Box fill, error | `--bz-danger-tint` |
| Box fill, warning | `--bz-warning-tint` |
| Box fill, success | `--bz-success-tint` |
| Box fill, info | `--bz-primary-soft` |
| Edge, heading, icon, kind word, summary links (error) | `--bz-danger-text` |
| Edge, heading, icon, kind word (warning) | `--bz-warning-text` |
| Edge, heading, icon, kind word (success) | `--bz-success-text` |
| Edge, heading, icon, kind word (info) | `--bz-primary-text` |
| Body, effect, action line text | `--bz-text` |
| Reference label, disabled reason, dismiss resting icon | `--bz-text-muted` |
| Section-line divider, banner block-end hairline where kind edge is the bar | `--bz-border` |
| Dismiss hover fill | `--bz-surface-muted` |
| Primary action fill / label | `--bz-primary` / `--bz-on-primary` (via button pattern) |
| Focus ring pair | `--bz-focus-inner`, `--bz-focus-ring` |
| Radius | `--bz-radius-sm`, `--bz-radius-md`, `--bz-radius-round` |
| Spacing | `--bz-space-4`, `--bz-space-6`, form gap token from spacing spec |
| Scroll padding | `--bz-scroll-pad-top`, `--bz-scroll-pad-bottom` |
| Motion | `--bz-duration-1`, `--bz-duration-2`, `--bz-ease-enter`, `--bz-ease-exit` |
| Sticky banner shadow (host-applied) | `--bz-shadow-sticky-bottom` |

Token-name discipline: canonical names are `--bz-danger-tint`,
`--bz-warning-tint`, `--bz-success-tint` (colour-light.md).
`inputs.md` 8.1 wrote `--bz-danger-soft`; that name does not exist
in the canonical tables and appliers must not use it (conflict C1,
seat 85 confirms). Likewise `--bz-radius-md` / `--bz-radius-sm`
replace the older `--bz-radius` / `--bz-radius-small` spellings in
this slice, following radius-shadow-elevation.md and the checkout
spec. Contrast pairs introduced here are exactly: kind heading/icon
on kind tint, body text on kind tint, summary link on danger tint,
kind word on kind tint — all present in the canonical matrix
(text pairs at least 4.73:1 light, 4.75:1 dark per integration);
seat 85 confirms them in the CI matrix (A20). No pair relies on
`--bz-on-danger` / `--bz-on-warning` fills: destructive action
buttons, where a host insists, follow the colour-dark ruling
(danger-tint fill, danger-text label), never white on danger fill
in dark mode.

Icon inventory for this slice, keys only: `error-cross`,
`warning-triangle`, `warning-triangle-fill`, `check-disc-fill`,
`info-circle`, `close`, plus the button-pattern spinner arc for
pending actions. No other glyph renders. In particular: no shield
or lock decoration on payment alerts (trust glyphs carry no claim,
icons-status law; a shield beside a failure implies a guarantee
nobody stated), no truck on delivery alerts, no percent on price
alerts. Kind glyph plus words is the whole visual claim.

## 14. Dark, forced-colors, reduced motion, Bangla, RTL

### 14.1 Dark

Same token names, canonical dark values; elevation by lightness
ladder. Tint fills use the dark tint values (color-mix derivation
with static fallback per colour-dark spec, resolved in the alias
block, never in body CSS). Edge bars and heading tokens keep the
family lightness rank identical to light mode, so error remains
the darkest/heaviest edge in both themes. Standalone precedence:
theme attribute, then host tokens, then OS `prefers-color-scheme`.
No component introduces a dark-only hue; warning stays distinct
from marigold (which never appears here) and danger distinct from
sale brick-wine (which never appears here either).

### 14.2 Forced-colors

Closed system-colour vocabulary (`focus-forced-colors.md`):
summary and alert boxes `Canvas` background, `2px solid CanvasText`
border (summary and error alert; 1px for warning/success/info
alerts, preserving the severity weight difference without colour),
inline-start edge bar `CanvasText` at the same 6px/4px widths, all
text `CanvasText`, kind icons `CanvasText`, links `LinkText`
underlined (underline is load-bearing), primary action
`ButtonFace`/`ButtonText` with border, dismiss `ButtonText` icon
on `Canvas`, focus outline `3px solid Highlight` offset 2px.
`forced-color-adjust: none` is banned everywhere in this slice.
Kind survives colour removal through silhouette + kind word + edge
width, which is the point of shape-first: the forced-colors render
is the acceptance screenshot, not an afterthought (A19).

### 14.3 Reduced motion

This slice is almost motionless by design. The only motion:
alert insertion fade `opacity 0 to 1` over `--bz-duration-2` with
`--bz-ease-enter` where the alert appears after buyer action
(never on page load, never translate — an error sliding in from
off-screen delays reading and implies it might slide away);
dismissal fade over `--bz-duration-1` with `--bz-ease-exit`
before host removal completes the patch; summary appearance is an
instant cut always (focus landing must not wait for an animation);
live-repair row removal is instant; pending spinner arc rotates
per button pattern. Under `prefers-reduced-motion: reduce` or
`motion="reduce"`: all fades instant, spinner static arc with
still-working text rules unchanged, every end state identical.
No shake on error (variant-picker law, generalised), no pulse, no
count-up, no check draw-on, in any mode: a failure surface that
animates through intermediate states momentarily displays claims
that are not true.

### 14.4 Bangla and numerals

- All copy from the host catalog via `strings` templates and label
  attributes; components contain English defaults only, no
  hard-coded Bangla. Bangla strings require speaker review before
  shipping; catalog drafts in the showcase are marked for that
  review, never machine-guessed into production.
- Resolved locale sets `lang` on each component root. Bangla
  line-height 1.6 for heading, body, link rows; no letter-spacing
  and no uppercase transform on Bangla or Arabic-script text (kind
  word and section label resets, sections 4.2/5.2). Layout absorbs
  the taller leading: 44px row floors are minima, not fixed
  heights, everywhere in this slice.
- Numerals: amounts, references, phone, OTP, order ids in Latin
  digits with tabular numerals by default; prose counts (summary
  heading count, queued-action count) follow the `numerals` option
  with Bengali digits permitted under `numerals="beng"` (Phase 1
  ratified split). Money formatting is manual lakh grouping with
  taka prefix, never `Intl` currency for BDT, never en-BD
  grouping. Plurals via `Intl.PluralRules` for the resolved
  locale; the summary heading is a whole template per plural
  category, not fragment concatenation.
- Dates/times: ISO instants with offset in data, rendered in
  Asia/Dhaka, absolute date shown where not today, relative
  phrasing ("2 hours ago") only as a supplement to the absolute
  time, never instead of it, for money facts.

### 14.5 RTL

- Logical properties everywhere: edge bar is inline-start, dismiss
  is inline-end, padding/margin/radius use logical forms, list
  rows align start. Physical-property violations are validator
  failures with the documented allowlist (none needed in this
  slice).
- Icon flip registry: none of this slice's keys flip.
  `error-cross`, `warning-triangle`, `check-disc-fill`,
  `info-circle`, `close` are symmetric or keep-registered glyphs.
  A summary link that gains a trailing chevron in some future
  design would flip; this spec renders no chevron, because the
  link text is the destination statement.
- Bidi isolation: amounts, percents, ranges, references, phone
  numbers, ids, and host-supplied names (district, provider label,
  refund destination) render inside bidi-isolated spans
  (`unicode-bidi: isolate`); reference values additionally
  `dir="ltr"`. The taka amount in an RTL sentence must not reorder
  against surrounding Arabic-script text (A21 fixture).
- Reading order is DOM order in both directions; severity stacking
  order and summary page order are host data order, never visually
  reversed by direction.

## 15. Accessibility summary

- Semantics: summary is a labelled region (heading inside, no
  landmark role duplication — host may wrap in `role="region"` with
  `aria-labelledby` where the form is long; component does not
  claim landmark status by default). List is a real list; links
  are real links; alert heading level is host-set within bounds;
  kind word is text, not aria-only, in section/banner.
- Names: link accessible names start with visible text
  (label-in-name); dismiss name includes kind and heading; action
  names are their labels, amount-bearing where the label is;
  icon-only controls: dismiss only, allowlisted, named above.
- Keyboard: full journey browse to place-order to summary to field
  repair to resubmit is keyboard-only completable (A15). No
  keyboard trap, no roving tabindex, no custom key handling beyond
  native link/button behaviour.
- Touch: link rows 44px, dismiss 44x44, actions 44px (48px
  payment primary), all at 320px width and 200% text.
- Colour independence: greyscale screenshot test — all four kinds
  and the summary distinguishable by silhouette, word, and edge
  width (A19). CVD simulation per colour-dark spec confusable-pair
  table; error vs success is the critical pair and is separated by
  octagon-vs-disc silhouette plus word, not hue.
- Cognitive: one fact per alert, four-slot copy, exact counts,
  no time pressure, no disappearing errors, typed input preserved.
  Reading level of catalog defaults: short sentences, common words,
  no jargon ("insufficient balance" is provider language kept
  because it is the actionable fact; catalog guidance pairs it
  with plain body copy).

## 16. Acceptance checks (measurable)

A1–A18 automatable in the browser-check suite; A19–A22
matrix/manual gates recorded per release. Fixtures at 390x844 and
1440x900 unless stated; console/page errors 0; broken links 0.

- **A1 Summoning matrix.** One fixture per row of section 2.1:
  summary presence/absence, focus destination (`document.activeElement`
  identity through shadow roots), and title prefix match the table
  exactly, including single-error place-order, single-field
  exemption, warnings-only, and page-load-invalid.
- **A2 Geometry.** Summary padding 16px, radius 12px, border 1.5px,
  edge bar 6px, heading 16px/700, link rows min-height 44px;
  alert geometry per placement table 5.1 measured by bounding box
  at 320/360/768/1200px containers; no truncation or ellipsis in
  any fixture, including 200% text scale.
- **A3 Identical wording.** Composition fixture: every summary
  link text string-equals its field message; every section line
  string-equals its alert heading; heading count equals entry
  count at every live-repair step.
- **A4 Copy slots.** Catalog defaults and showcase fixtures grep
  clean against the banned list (3.2); every error alert fixture
  shows heading, effect, and next action (body or action button);
  reference present wherever the fixture supplies one.
- **A5 Shadow-DOM links.** Activating each summary link expands
  the owning collapsed section (host path) or calls the registered
  target (component path) and lands focus in the field control /
  section heading, scrolled clear of sticky header and bar
  (bounding-box check against published scroll padding). No hash
  change, no summary removal, typed values byte-identical before
  and after.
- **A6 Focus discipline.** Appearance focuses summary only on
  qualifying attempts (attempt increment / method call); data
  patches during repair never move focus; re-attempt refocuses;
  all-fixed does not move focus; alert appearance never steals
  focus except the blocked-attempt heading landing.
- **A7 Live repair.** Fixing fields one by one removes entries
  individually, surviving nodes keep identity and focus, heading
  count exact, section chips decrement in same patch, last fix
  removes box, drops title prefix, fires exactly one polite
  all-fixed announcement; host reset and successful submit fire
  none.
- **A8 Announcement singleness.** Screen-reader log (or live-region
  mutation log) per scenario in table 9.1: exactly one channel
  speaks; no role=alert on summary; assertive only where table
  permits; amount/count/timestamp patches announce nothing.
- **A9 Money state completeness.** Payment fixtures for all four
  money states plus absent/invalid money-state: kind, heading,
  effect line, amount formatting (lakh grouping, poisha decimals,
  no ৳0), refund destination, clock presence/absence, and action
  set match table 6.1; unknown renders do-not-pay-again with
  check-status primary and no retry/pay-again/dismiss node in DOM.
- **A10 Unknown persistence.** Unknown-money alert survives
  section collapse, summary appearance, and host re-render from
  attempt state; dismissible flag set by host still renders no
  close button; resolution transitions patch in place with focus
  preserved or landed per 9.2/section 8.
- **A11 Order unknown.** Order-context unknown suppresses
  place-order-shaped actions, states do-not-place-again, primary
  is check-status; not-placed states no-money-taken explicitly.
- **A12 Actions.** Max two enforced; disabled-without-reason
  dropped; pending keeps label/width, `aria-disabled`, duplicate
  activation emits once; href scheme allowlist enforced; event
  payloads identity-first with no amounts/labels/values.
- **A13 Dismissal matrix.** Every row of table 10.1: close button
  presence/absence exact; cancelable event honoured (cancel keeps
  alert, no flicker); dismissed version never re-renders; new
  version renders with change copy where supplied; no timer
  removes any alert (fake-clock advance 10 minutes, alert intact).
- **A14 Focus after removal.** Dismissal, repair removal, and
  money-transition removal never leave focus on `body`; landing
  follows section 8 order.
- **A15 Keyboard journey.** Keyboard-only: place-order attempt,
  summary landing, link to field in collapsed section, repair all,
  resubmit; visible double ring at every stop, no obscured focus
  under sticky chrome.
- **A16 Offline.** Info vs warning kind by blocking state; queued
  actions exact count and named; order submission blocked with
  not-placed or unknown per host data, ambiguity resolving to
  unknown; reconnection success banner accounts for every queued
  action; silent disappearance fixture fails.
- **A17 Invalid data.** Every row of table 11.4 renders as
  specified, error events carry codes only, nothing throws into
  the host page, no partial summary, no invented default.
- **A18 Patch in place.** Node identity preserved across error
  list patches, alert kind/effect/action patches, and count
  patches; no innerHTML re-render (mutation log shows targeted
  updates only); focused nodes survive.
- **A19 Shape-first.** Greyscale and forced-colors screenshots:
  four kinds plus summary mutually distinguishable; forced-colors
  values match 14.2; `forced-color-adjust: none` absent by grep.
- **A20 Contrast.** Token pairs of section 13 in the CI matrix,
  light and dark, text at least 4.5:1, non-text at least 3:1;
  CVD simulation confusable pairs pass with word/shape redundancy.
- **A21 Bangla/RTL.** Bangla catalog fixture: line-height 1.6, no
  uppercase/letter-spacing on Bangla, heading plural correct,
  amounts Latin tabular, `numerals="beng"` prose counts Bengali;
  RTL fixture: edge bar inline-start, dismiss inline-end, amounts
  and references bidi-stable, DOM order unchanged.
- **A22 Reduced motion.** Reduce fixture: insertion/dismissal
  instant, summary instant in both modes, spinner static, end
  states pixel-identical to full-motion end states; no shake or
  pulse keyframes exist in either file by grep.

## 17. Conflicts and the side taken

- **C1 Token names: `-tint` vs `-soft`, radius names.**
  `inputs.md` 8.1/1.1 wrote `--bz-danger-soft`, `--bz-radius`,
  `--bz-radius-small`; canonical colour tables and
  radius-shadow-elevation.md use `--bz-danger-tint`,
  `--bz-radius-md`, `--bz-radius-sm`, and design-integration.md
  rules canonical names win. Side taken: canonical names
  throughout (section 13). Seat 85 confirms; appliers must not
  resurrect `-soft` spellings from the inputs spec.
- **C2 Dismissal ownership: controlled vs self-hide.**
  `component-promo-banner.md` hides itself on dismiss (campaign
  arbitration needs it); Phase 1 API grammar says controlled.
  Side taken: controlled for alerts (10.2) — the host owns the
  fact, so the host owns its removal; self-hide would let a
  warning vanish while host state still asserts it, and the next
  patch would resurrect it. Promo keeps its exception.
- **C3 Link landing: registered targets vs DOM fishing.**
  A summary could `getElementById` into light DOM and call focus
  on whatever it finds. Side taken: event plus host-registered
  targets only (4.3). DOM fishing breaks under shadow roots,
  collapsed sections, and duplicate ids, and violates the
  no-sibling-DOM boundary every sibling spec observes. Dead links
  from missing wiring are acceptance failures, not runtime
  mysteries.
- **C4 Payment alert with missing money data: render unknown vs
  render nothing.** No-data-defaults law says absent data renders
  empty; money-state law says silence after a payment attempt
  risks double charge. Side taken: unknown-money degradation
  (6.2), matching payment-picker 8.3 (money state outranks label)
  and 9.6 (money wording mandatory even in the error state).
  Unknown is a true statement about the component's knowledge,
  not an invented fact about the buyer's money.
- **C5 Summary live region: role=alert vs focus-only.**
  GOV.UK's pattern is often implemented with role=alert;
  `inputs.md` 8.1 and checkout 10.3 fix focus landing as the
  announcement. Side taken: focus-only, no role=alert (9.2);
  both channels double-announce. The single-field assertive
  exception stays with the field component.
- **C6 Heading count includes section lines.** Alternative:
  count field errors only, section lines uncounted. Side taken:
  count everything blocking (4.1) — "There are 2 problems" over
  three links is a lie the buyer discovers by counting. Checkout
  10.1 heading-count-exact law supports this reading.
- **C7 Severity as separate attribute.** Phase 1 said "alert
  kinds/severity"; a `severity` attribute beside `kind` invites
  contradiction (kind=info severity=critical). Side taken: kind
  is severity, closed four-value enum, placement is the only
  second axis (5.2). Urgency differences within kind are copy and
  announcement channel, not a fifth visual language.
- **C8 Field message icon: circle-exclamation vs error-cross.**
  `inputs.md` 8.2 named circle-exclamation / triangle-exclamation /
  circle-check; icons-status.md plus coordinator R3 fix the family
  as `error-cross` (octagon), `warning-triangle`, `check-disc`,
  `info-circle`. Side taken: icons-status keys everywhere,
  including the summary heading icon; appliers of field message
  rows should align to the same keys so field, summary, and alert
  speak one silhouette language. Seat 97 audit item.
- **C9 Title prefix ownership.** `inputs.md` 8.1 says "the
  document title gains the prefix" without an owner. Side taken:
  host composition owns the title; component exposes `hasErrors`
  and change events (4.4). A component mutating `document.title`
  breaks with two forms, SPA routing, and host title management.
- **C10 Success/info auto-expire.** Toast convention auto-expires
  confirmations; some alert systems copy it. Side taken: no
  timers in alerts (10.2). Anything transient enough to expire is
  a toast; anything in an alert persists until dismissed or
  superseded. This keeps the toast/alert boundary enforceable.
- **C11 Offline kind: info vs warning.** Voucher-wallet used an
  info banner offline; checkout blocked-reason copy reads as
  warning. Side taken: both, by blocking state (section 7) —
  info where nothing is blocked, warning where an action or order
  is blocked, never error for connectivity alone.

## 18. Showcase obligations

- Component detail pages for both components with states matrix:
  summary empty / one / many / mixed section lines / live-repair
  demo (fix fields, watch entries leave, all-fixed announcement
  visible in an announcement log panel); alert four kinds x three
  placements, dismissal matrix demo, payment money-state quartet
  plus unknown degradation, offline banner with queue and
  reconnection outcome, order-unknown.
- Curated presets, not a knob editor (showcase IA law): preset
  error lists and alert facts demonstrating four-slot copy,
  identical wording against live field components, and the
  shadow-DOM link landing into a collapsed checkout section.
- Global toggles exercised: theme system/light/dark, language
  English/Bangla, numerals, RTL test mode, motion preview;
  forced-colors emulation screenshots for A19.
- Honest demo-data charter: fictional references and amounts
  disclosed as demo data, arithmetic exact, no real provider
  names as logos or letter tiles, money-state demos labelled
  simulated where a flow is simulated.
- Foundations cross-links: error levels table (section 1) belongs
  in Patterns as the checkout error recipe; banned-copy list
  (3.2) belongs in the honesty foundation page.

## 19. Non-goals

No validation logic, no error-code catalog (inputs.md owns it), no
toast redesign, no modal/dialog error surface, no page-level error
page composition beyond the banner contract, no payment polling or
refund execution, no offline queue implementation, no persistence
storage, no analytics. Hosts needing those build them above these
two components, which state facts and refuse to invent them.
