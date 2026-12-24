# BazaarUI — Voucher wallet (`bz-voucher-wallet`)

Seat 52, Phase 2 (designer). Design spec only; no product code.
One new single-file, zero-dependency Web Component in Phase 3:
`bz-voucher-wallet`, a composition shell that groups, counts, filters,
and explains host-supplied `bz-voucher-card` children. Theming through
`--bz-*` semantic tokens only; icon keys only; zero emoji anywhere in
rendered output, templates, fixtures, or demo data.

Sources, in precedence order where they disagree: the Phase 2 rulings in
`design-integration.md`; the Phase 1 decisions in
`research-integration.md` (coupon and voucher system, batch 8 seats 81
and 86; price presentation; empty states; loading and error states;
privacy classes; API and event grammar; Bangla and RTL readiness); the
foundation specs `colour-light.md`, `colour-dark-cvd.md`,
`cards-surfaces.md`, `badges-chips.md`, `buttons.md`, `inputs.md`,
`focus-forced-colors.md`, `motion.md`, `typography.md`,
`spacing-layout.md`, `radius-shadow-elevation.md`, and the icon
manifest; `promo-illustration.md` (`promo-voucher-collect` scene);
`empty-scenes-a.md` and `empty-scenes-b.md` (the closed 11-kind set).
No sibling `component-coupon-voucher-card.md` existed when this seat
ran, so section 1.3 fixes the minimum card interface this shell
consumes and defers card anatomy to that seat. Section 24 records every
conflict this slice had to settle and the side taken.

## 0. Decisions this slice ratifies

1. **The wallet is a shell, never an evaluator.** It renders exact
   host counts, host-controlled filter tabs, grouped slotted cards, a
   stacking summary the host computed, and a reason-aware empty state.
   It never evaluates eligibility, never computes a discount from a
   percent, never decides stacking policy, never fetches, and never
   stores anything. Every number it shows arrived as a host fact.
2. **Collecting is claiming, not applying, and not a promise.**
   Collect moves a voucher from `collectable` to `collected`. It does
   not apply the voucher to any cart, does not reserve stock or a
   price, and does not guarantee the voucher will be eligible for any
   particular order. The copy says exactly that at the moment of
   collection (section 8), because collect-then-apply is the BD
   pattern and the gap between the two verbs is where voucher theatre
   lives.
3. **Eligibility is cart-relative, so a wallet without a cart says
   less.** With no cart context a collected voucher is `collected`,
   full stop: not "usable", not "ineligible". `usable` and
   `ineligible` exist only when the host evaluated the voucher against
   a named cart, zone, and payment method, and the evaluation basis is
   printed beside the state (section 9). Ineligible is not invalid;
   expired is not used; revoked is not expired.
4. **Ordering is by realised value and deadline, never by headline
   percent.** Usable vouchers sort by host-realised saving descending,
   then use-by ascending, then smallest eligibility gap; collectable
   vouchers sort by collect-by ascending; expired and used collapse
   into a history group last (section 7). A 50-percent voucher capped
   at a small amount never outranks a larger realised saving.
5. **Expiry is an absolute fact, not a countdown.** Collect-by and
   use-by are distinct deadlines, each rendered as an absolute date and
   time in Asia/Dhaka. A relative supplement ("in 2 days") may join it
   only inside 72 hours. No ticking timer ever renders on a wallet or
   a card (section 11).
6. **Stacking is displayed, never decided, here.** Exclusive groups
   present as radio choice, stackable groups as checkboxes, the
   combination preview stays `pending` until the host confirms the
   realised total, and a combination worth less than one voucher alone
   is warned about in words before confirmation (section 10).
7. **Guest and account scopes are stated before the tap, not after.**
   A voucher that needs an account renders its sign-in gate on the
   card and in the wallet header before any collect tap. Guest-visible
   collectable vouchers are a public catalogue, never a personal
   wallet, and the wallet never implies a guest collection survives
   sign-in, device change, or sign-out unless the host asserts the
   merge (section 13).
8. **Nothing collected ever silently disappears.** Expired, used,
   revoked, invalidated, and collected-but-ineligible vouchers stay
   visible with their state and reason, in the history group or in
   place. The host removes a voucher from the wallet only through a
   state transition the shopper can read, never through absence.
9. **No data defaults, controlled state, integer poisha.** Money is
   integer poisha with an explicit `-poisha` suffix and a currency.
   Absent or invalid counts, amounts, dates, or identity render their
   labelled unavailable form, never zero, never a demo voucher, never
   an invented deadline, saving, or eligibility verdict.

Laws inherited without exception: touch targets at least 44px; colour
never the only signal; logical properties everywhere; no
`backdrop-filter`; no shadow on rows or cards in a scrolling list;
patch in place on state change, never a full re-render that drops
focus, scroll, or live-region content; urgency only as a factual claim
with source and consequence; sale colour rationed and never the paint
of an owned entitlement.

## 1. Component boundary

### 1.1 What `bz-voucher-wallet` is

The wallet page and checkout-picker shell for one shopper's vouchers:
heading with exact counts, scope banner (guest or account), filter
tabs, four grouped card sections, a stacking summary region in picker
mode, a collapsed history group, and the empty, loading, and error
states of the whole collection. Two modes, host-selected, never
viewport- or route-sniffed:

- `mode="manage"` (default presentational value): the account-page
  wallet. Sections: collectable, collected, not-eligible (only with
  cart context), history. No selection controls, no totals.
- `mode="picker"`: the checkout composition surface, slotted into
  `bz-coupon-box`'s picker slot or a checkout sheet. Sections: usable,
  not-eligible-for-this-cart, history collapsed. Selection controls
  live on the cards; the wallet owns the stacking summary and the
  combination preview state.

The wallet does not fetch, sort the DOM, filter the DOM, evaluate,
apply, redeem, or persist. The host orders slotted cards per section 7,
supplies only the cards matching the active filter or marks sections
hidden per section 6, and confirms or rolls back every intent.

### 1.2 What it is not

- Not `bz-voucher-card`: one voucher's benefit, funder, scope, terms
  disclosure, collect or select control, and state words are the card
  seat's anatomy. The wallet never re-renders card facts in its own
  chrome except the aggregate counts and stacking summary the host
  supplies as wallet attributes.
- Not `bz-coupon-box`: typed-code entry, paste normalisation, and the
  collapsed checkout disclosure belong there. The wallet contains no
  code input. A typed code that succeeds becomes a voucher the host
  may slot here; the wallet never sees the typed string (section 13).
- Not a balance: gift cards, store credit, and loyalty points are
  tender or balance, never discount rows and never wallet entries.
  Cashback is post-purchase credit: a cashback voucher may be
  collected here, but its amount is never summed into any wallet or
  picker saving total (sections 5 and 10).
- Not a campaign surface: no hero scene, no countdown, no sponsored
  slot inside the wallet. `promo-voucher-collect` belongs to the host
  collect rail or banner above the wallet, under the promo spec's
  claim gating and page arbitration; cart and checkout suppress it.

### 1.3 Minimum card interface consumed (sibling seat pending)

Until `component-coupon-voucher-card.md` lands, the wallet is written
against this floor, taken from Phase 1 batch 8. The card seat may add
anatomy; it may not remove these without a wallet amendment.

- Identity: `entity-id` on every card, echoed first in every card
  event payload, unlocalised.
- Closed fields: benefit kind (`percent`, `fixed`, `free-delivery`,
  `cashback`), funder (`marketplace`, `seller`, `bank`, `brand`,
  `payment-provider`), scope (`all`, `seller`, `category`, `product`,
  `delivery`), host `stack-group` identifier, lifecycle `state`
  (section 9.1).
- Money attributes integer poisha with explicit suffix (for example
  `cap-poisha`, `minimum-spend-poisha`, `realised-saving-poisha`),
  each paired with the wallet-level currency; percent always paired
  with cap and minimum in the same line, never pre-cart without both.
- Deadlines: `collect-by` and `use-by` as offset datetimes, distinct
  attributes, either may be absent only where the state makes it
  meaningless (a collected voucher has no collect-by line).
- Terms disclosure is a 44px button on the card, because terms are
  part of the claim; the wallet never truncates, overlays, or
  reorders it.
- Card events bubble and are composed, so they cross the wallet
  boundary unchanged; the wallet neither re-emits nor swallows them.

### 1.4 Rejected for v1, with reasons

| Feature | Ruling | Reason |
|---|---|---|
| Wallet-side search or sort menu | Rejected | Ordering is a fixed honesty contract (section 7), not a shopper preference; a sort by percent would reintroduce headline ranking |
| Bulk collect-all | Rejected | Each voucher has its own funder, scope, deadline, and account gate; one tap cannot state those consequences, and bulk claim invites quota abuse the copy cannot explain |
| Wallet total of headline values | Rejected | Summing caps or percents invents money the shopper does not have (section 5) |
| Expiry push or email opt-in inside the wallet | Rejected as component behaviour | Collecting is not notification consent; consent is separate, channel-specific, and never bundled with collection |
| Transfer, gift, or share a voucher | Rejected | Entitlement identity, funder terms, and enumeration risk fork per voucher; no Phase 1 basis |
| Auto-apply toggle in the wallet | Rejected | Auto-apply policy is a host checkout decision (suggest-only by default); the wallet displays applied state, it does not set policy |
| Recommendations inside the empty state | Rejected as component behaviour | The empty state offers collectable browsing and search recovery; a host rail below the wallet is labelled as a rail, never dressed as owned vouchers |

## 2. The honesty law for this slice

Every claim on this surface is a structured host fact with a scope and,
where it can go stale, an evaluated-at time. The wallet derives only
the presentation arithmetic this spec names (group visibility from the
filter enum, relative-time supplement inside 72 hours) and invents
nothing.

| Claim | May render only when | Must also show | Never |
|---|---|---|---|
| Collected | Host confirms the entitlement is held in the stated scope | Scope words (account, or this-device guest claim), use-by absolute deadline, "not applied yet" until applied | Collected styling for an unconfirmed or rolled-back collect |
| Usable for this cart | Host evaluated against a named cart, zone, and payment method | Evaluation basis, realised saving in poisha, evaluated-at qualification | "Usable" with no cart, or from percent arithmetic in the client |
| Ineligible | Host evaluated and the voucher fails a named condition | The exact condition, eligible subtotal basis, and the gap to restore where one exists | Ineligible as a synonym for invalid, expired, or revoked; hiding the card |
| Saving amount | Host supplies realised saving in integer poisha for a named cart | Funder, scope, cap-binding note with the uncapped figure where the cap binds | A saving computed from percent, a summed headline total, cashback inside a discount total |
| Expiring soon | Use-by is within 72 hours of the host-supplied evaluation time | Absolute deadline first, relative supplement second, exact count in the header | Ticking countdown, urgency colour escalation, "hurry" copy |
| Limited quantity | Host supplies an exact remaining count and its checked-at time | The exact count in words | "Almost gone", seeded progress bars, viewer counts |
| Stackable / exclusive | Host supplies the stack-group and combinability verdict | Group label in words, what it combines with or excludes, preview state | A stacking promise the host has not confirmed for this combination |
| Guest durability | Host asserts the persistence scope enum | Scope words and the shared-device warning where device-only | Account language for a guest, "saved forever", an invented merge |

Banned copy in templates, fixtures, and validator fixtures, enforced by
grep in Phase 3: hurry, almost gone, selling fast, others are
collecting, unlock, grab it, do not miss out, free money, guaranteed
saving, and any countdown, viewer-count, or sold-progress figure on a
wallet surface. "Free delivery" is permitted only as the named benefit
kind with its condition in the same line. A wallet is a record of
entitlements, not a pressure surface.

## 3. Vocabulary and entity fields

Ratified Phase 1 vocabulary, binding on all copy in this component:

- **Voucher** is the entitlement instance and the only user-facing
  umbrella noun: "3 vouchers", "Collect voucher", "Voucher applied".
- **Coupon code** and **promo code** name only the typed string, which
  lives in `bz-coupon-box`, never here. The wallet never labels a
  collected voucher a "coupon".
- **Promo** is a campaign; it never implies a redeemable code and never
  labels a wallet entry.
- **Collect** claims the entitlement. **Apply** attaches it to a cart.
  **Redeem** or **used** is consumption at order placement. The three
  verbs are never interchanged in templates.
- **Funder** is the guarantor and is named wherever a benefit is
  stated: marketplace, seller (named), bank (named), brand (named),
  payment provider (named). A seller voucher's minimum and saving are
  scoped to that seller's parcel and say so.

Closed enumerations (invalid values render the labelled unavailable
form, never a default member):

- Lifecycle `state`: `collectable`, `collected`, `usable`, `applied`,
  `pending`, `ineligible`, `invalidated`, `expired`, `used`,
  `revoked`, `locked`.
- Benefit kind: `percent`, `fixed`, `free-delivery`, `cashback`.
- Funder kind: `marketplace`, `seller`, `bank`, `brand`,
  `payment-provider`.
- Scope kind: `all`, `seller`, `category`, `product`, `delivery`.
- Wallet `scope`: `account`, `guest-device`, `guest-visit`,
  `public-catalogue` (section 13).
- Wallet `filter`: `all`, `collectable`, `collected`, `usable`,
  `expiring`, `history` (section 6; mode restricts the offered set).
- Reason codes: section 9.3.

## 4. Anatomy and exact geometry

Container queries only, named containers per the spacing spec; the
wallet never sniffs viewport width. All measurements are CSS pixels at
the component's own container inline size. Logical properties
throughout; no physical left or right anywhere in the stylesheet.

### 4.1 Shell

- Host element: `display: block`, inline size 100 percent of its
  container, max inline size 880px in manage mode, 640px in picker
  mode, centred by the host page, never by internal margins.
- Surface: `--bz-surface` on the page background tier the host chose;
  the wallet itself paints no card chrome around the whole collection
  (it is a page region, not a card). Border: none. Radius: none.
  Shadow: none at every size.
- Padding: 16px inline, 20px block-start, 32px block-end below a 768px
  container; 24px inline, 28px block-start, 40px block-end at 768px
  and above. In picker mode inside a sheet, inline padding is 16px at
  every size and block-end padding adds the host safe-area inset.
- Vertical rhythm: header block, 16px gap, scope banner (when
  present), 16px gap, filter tab row, 20px gap, first section. Section
  to section gap 32px manage, 24px picker. Section heading to card
  list gap 12px. Card to card gap 12px single column, 16px two column.
- Type roles from the typography spec only: wallet heading is the
  page-title role, section headings the section-title role, counts and
  deadlines the body role with tabular numerals, scope and basis lines
  the caption role at full `--bz-text-muted` contrast. No type size is
  invented in this file.

### 4.2 Header

- Row 1: `ticket` icon at 24px in `--bz-primary`, 12px gap, heading
  text ("My vouchers" manage, "Choose vouchers" picker), then the
  exact collected count as a badge per `badges-chips.md` (primary
  fill for state counts, per the batch 3 interim ruling), 8px gap.
  The badge renders only when `collected-count` is a valid count
  greater than zero; zero renders no badge, never a zero badge.
- Row 2 (summary line, section 5): one sentence of exact counts,
  wrapping to at most two lines at 320px container width, never
  truncated. Minimum block size reserved for two lines at caption
  line-height so a count change does not shift the tab row.
- The header is not sticky in manage mode. In picker mode inside a
  sheet, the host sheet owns stickiness; the wallet header scrolls
  with content and the stacking summary (section 10.4) is the only
  sticky element, pinned to the sheet block-end by the host.

### 4.3 Scope banner

- Present whenever `scope` is not `account`, and in account mode only
  when the host supplies a merge or re-scope notice (section 13).
- Geometry: full inline size, `--bz-primary-soft` fill, 1px
  `--bz-border` border, radius `--bz-radius-md` (12px), padding 12px
  inline and block, icon 20px (`lock` for guest gates, `user` for
  account notices, `info` for catalogue scope), 12px gap, text column,
  optional single action button at the inline-end, minimum 44px block
  size, secondary variant. Below a 400px container the action wraps to
  its own row, full inline size, 8px block-start margin.
- The banner is information, not an alert: no `role="alert"`, no
  danger or warning paint for an ordinary guest scope.

### 4.4 Filter tab row

- A single row of filter buttons (section 6), each minimum 44px block
  size, 16px inline padding, pill radius, 8px gap between buttons.
- The row scrolls inline when it overflows, with edge fades per the
  chip-row spec, no visible scrollbar, and 16px scroll padding at both
  ends so a focused button is never clipped by the fade. It never
  wraps to two rows and never shrinks a button below its label plus
  count.
- Selected button: `--bz-primary` fill, `--bz-on-primary` text,
  semibold label. Unselected: `--bz-surface-muted` fill,
  `--bz-text` text, 1px `--bz-border` border. Selection is fill plus
  weight plus `aria-pressed`, never colour alone.

### 4.5 Sections and card list

- Each section is a labelled region: heading row (section title, exact
  count in parentheses as text, optional basis line beneath), then the
  card list.
- Card list: one column below a 720px container; two equal columns at
  720px and above in manage mode only. Picker mode is one column at
  every width, because selection comparison is a reading task and the
  sheet is narrow. Cards in a two-column row align to the row start;
  equal-height stretching is banned, since terms disclosures expand
  independently and a stretched neighbour implies a relationship.
- The wallet styles slotted cards only for placement:
  `::slotted(bz-voucher-card)` display block, min inline size 0. It
  sets no card-internal property, no card height, and no card paint.
- History section: a disclosure button row (44px, `chevron-down` 20px
  rotating to `chevron-up` by the motion spec's disclosure pattern)
  with the exact history count, collapsed by default in both modes.
  Expanding reveals the history card list in place; it is inline
  content, never a dialog, and Escape never closes it.

### 4.6 Stacking summary region (picker mode)

- Full inline size panel above the sheet footer actions: `--bz-surface-muted`
  fill, 1px `--bz-border` border, radius 12px, padding 16px.
- Rows: one per applied or previewed voucher (name, realised saving
  right-aligned in tabular numerals), then a total row separated by a
  1px `--bz-border` rule, 12px block padding. Cashback rows, when
  present, sit below the total rule, labelled not deducted today, and
  are never added into the total (section 10.4).
- Minimum block size reserves the total row plus one voucher row, so
  the first selection does not shift the footer.

## 5. Header counts and the summary line

Counts are exact host facts or absent. The wallet never counts slotted
children to manufacture a count, because a filtered or paginated DOM is
not the collection.

- Attributes: `collected-count`, `collectable-count`, `usable-count`,
  `expiring-count`, `history-count`. Each is a count type: a
  non-negative integer. Absent or invalid renders no figure for that
  count and drops its clause from the summary sentence; it never
  renders zero in place of unknown.
- Summary sentence templates (whole-template localisation, section
  19.5), clauses joined in this order, each clause present only when
  its count is valid and, except collected, greater than zero:
  collected ("3 vouchers collected"), usable for this cart in picker
  mode ("2 usable for this cart"), expiring within 72 hours ("1
  expires within 3 days", always paired with the absolute deadline on
  the card itself), collectable ("4 more to collect").
- **No money total in manage mode.** The sum of caps, percents, or
  headline values is invented money and is banned. The only money
  aggregate the wallet ever shows is the picker stacking summary of
  host-realised savings for a named cart (section 10.4), and the
  applied saving the host passes for the summary line in picker mode
  (`applied-saving-poisha` with `currency`), rendered as "Saving
  {amount} on this cart" only when at least one voucher is applied.
- The collapsed `bz-coupon-box` disclosure carries applied saving or
  usable-for-this-cart count, never the raw wallet total; the wallet
  header follows the same law and never advertises the collected count
  as if it were a saving.
- Count changes patch in place: the badge and summary text update
  without re-rendering the tab row or card list, and without moving
  focus (section 20).

## 6. Filter tabs

- Offered filters are host-composed from the closed set, in this
  canonical order when present: `all`, `usable` (picker only),
  `collected` (manage only), `collectable` (manage only), `expiring`,
  `history`. The host passes the offered set as the `filters` property
  (array of enums); the wallet renders exactly those, in canonical
  order regardless of array order, and renders no tab row at all when
  fewer than two filters are offered.
- Each tab label carries its exact count when the matching count
  attribute is valid: "Collected (3)". A tab whose count is zero
  remains offered and selectable, leading to the reason-aware empty
  state (section 12); hiding a zero tab would hide the fact.
- Controlled: `filter` attribute and property hold the active value.
  Activating a tab emits `bz-voucher-wallet-filter-change` with
  `value` and `previousValue` and changes nothing locally; the host
  sets `filter` back, supplies the matching cards, and updates counts.
  A tab activation for the already-active filter emits nothing
  (no-op suppression).
- Presentation effect of `filter` is the wallet's only local rendering
  decision, and it is mechanical: `all` shows every section the mode
  allows; `collectable` shows only the collectable section;
  `collected` only the collected section; `usable` only the usable
  section; `expiring` shows the collected or usable section with the
  expiring basis line and the host supplies only expiring cards;
  `history` shows the history section expanded. Section visibility is
  `hidden` attribute toggling on section containers, never DOM
  removal, so focus and scroll survive a filter round trip.
- Semantics: a `group` labelled "Filter vouchers" containing toggle
  buttons with `aria-pressed`. Not a tablist: there are no tab panels,
  the sections are one document region, and arrow-key tab semantics
  would promise panel behaviour the shell does not have. Every button
  is a tab stop; the row is short (at most six) and roving tabindex is
  banned here for the same reason.
- The active filter is never written to the URL by the component.
  Hosts may reflect it in the URL as composition, under the privacy
  law that voucher identity, codes, and counts tied to identity never
  enter query or fragment (section 13).

## 7. Ordering contract, including expiry ordering

The host orders slotted cards; the wallet states the contract, renders
section headings that name it, and the Phase 3 validator checks
fixtures against it. The wallet never reorders the DOM itself, because
reordering slotted children under a shopper's focus is a focus and
scroll hazard, and because only the host holds the evaluated figures
the order depends on.

### 7.1 Section order

Manage mode, top to bottom: collectable, collected, not-eligible
(present only with cart context), history. Picker mode: applied and
usable (one section, applied first), not-eligible-for-this-cart,
history. Collectable vouchers never appear in picker mode; collecting
mid-checkout is a host rail decision, not a picker row, and mixing
claimable with owned entitlements at the payment step invites the
exact collect-equals-apply confusion section 8 exists to prevent.

### 7.2 Within-section order

- **Usable and applied:** applied first, in host application order
  (the same order `bz-price-summary` lists named discount rows), then
  usable by realised saving descending, then use-by ascending, then
  `entity-id` ascending as the deterministic tie-break. Realised
  saving is the host figure for this cart; headline percent is never
  a sort key, a tie-break, or a heading claim.
- **Collected (no cart context):** use-by ascending, then collected-at
  descending, then `entity-id`. Soonest deadline first is the honest
  default for a record the shopper manages; there is no realised
  saving to rank by, and inventing one from percent is banned.
- **Collectable:** collect-by ascending, then benefit kind in the
  closed order fixed, percent, free-delivery, cashback, then
  `entity-id`. Deadline pressure is factual here because collect-by
  is a real host deadline; the heading states it as a date range, not
  as urgency copy.
- **Not-eligible:** smallest gap to eligibility ascending (the voucher
  closest to usable first), then use-by ascending, then `entity-id`.
  A voucher with no closable gap (wrong seller, wrong payment method,
  locked) sorts after every closable gap, ordered by use-by.
- **History:** state-change time descending (used-at, expired-at,
  revoked-at as applicable), then `entity-id`. History is a record;
  recency is its only honest order.
- **Expiring filter:** use-by ascending, strictly. When the shopper
  asks what expires first, deadline order overrides saving order, and
  the section basis line says "Soonest deadline first".

### 7.3 Stability

Order is stable across re-renders within a session: a count patch, a
filter round trip, or a terms disclosure never reshuffles cards. A
state transition (collect confirmed, eligibility re-evaluated, expiry
reached) moves the card to its new section at its contract position,
announced per section 18, with focus preserved on the card's primary
control or, if that control ceased to exist, on the section heading.
Silent reordering under a reading shopper is banned.

## 8. Collect and claim honesty

### 8.1 The collect sequence

1. A `collectable` card shows the benefit with cap and minimum in the
   same line, funder, scope, collect-by absolute deadline, use-by
   absolute deadline, and the account gate where one applies, all
   before the collect control. Terms disclosure is reachable without
   collecting.
2. Activating collect emits the card's collect intent with
   `entity-id`. The card enters `pending` with its label and width
   preserved ("Collecting" replaces "Collect" in place; the benefit
   line does not change). Duplicate activation is locked with
   `aria-disabled`, never native `disabled`, so focus is not dropped.
   Collect is never optimistic: no collected styling, no count change,
   and no wallet summary change until the host confirms, because an
   entitlement is a money-adjacent fact.
3. On host confirmation the card transitions to `collected` in place,
   then moves to the collected section per section 7.3. The wallet
   announces the whole-template confirmation: "Voucher collected.
   It is not applied to a cart yet. Use by {absolute deadline}."
   The not-applied clause is mandatory, not a host option.
4. On host refusal the card stays `collectable` (or transitions to
   the true state: `locked`, `expired`, `revoked`) with a structured
   reason in words (section 9.3): quota reached, already collected,
   collect window closed, account required, region excluded. A failed
   collect never removes other vouchers, never changes counts, and
   states its money effect, which is none: "No voucher was collected
   and nothing was charged."

### 8.2 Claim limits and quantity

- Per-shopper claim limit, where the host asserts one, renders on the
  card before collection: "Limit 1 per account". After collection the
  same line reads "Collected 1 of 1" only when the host supplies both
  figures.
- Remaining quantity renders only as an exact host count with a
  checked-at time: "214 left to collect, checked {time}". No progress
  bar, no percent-claimed, no seeded scarcity. When the host cannot
  supply an exact count, the line is absent; absence never implies
  abundance or scarcity.
- A collectable voucher whose collect-by has passed at evaluation
  time is not rendered as collectable with a disabled button; it is
  `expired` history or absent from the collectable section, because a
  greyed claim button is theatre.

### 8.3 Guest gate before the tap

Where collection requires an account, the card's collect control is
replaced, before any tap, by a sign-in action labelled with its
consequence: "Sign in to collect". The wallet scope banner states the
same fact once for the whole collection (section 13). A collect tap
that discovers the gate afterwards, a sign-in wall after a promise, or
a collected-then-revoked guest claim are all banned patterns. Where
guest collection is genuinely offered, the card states its scope:
"Collected on this device only" (section 13.2).

### 8.4 What collecting never does

Collecting never applies the voucher, never selects a payment method,
never preselects anything at checkout, never enrols the shopper in
notifications or marketing, never adjusts any product-card price, and
never starts a countdown. Auto-apply, where a host enables it, is a
checkout behaviour limited to collected or public vouchers, visible
with one-tap remove; the wallet's part is only to show the resulting
`applied` state truthfully.

## 9. Eligibility states

### 9.1 Lifecycle matrix

| State | Section | Primary control | State words required |
|---|---|---|---|
| `collectable` | Collectable | Collect, or sign-in gate | Benefit, cap, minimum, funder, scope, collect-by, use-by |
| `collected` | Collected | None in manage; select in picker after evaluation | "Collected, not applied yet", use-by |
| `usable` | Usable | Select (radio or checkbox per stack group) | "Usable for this cart", realised saving, basis |
| `applied` | Usable, first | Remove | "Applied", realised saving, application order |
| `pending` | Stays in place | Locked, label preserved | What is being checked: collecting, applying, revalidating |
| `ineligible` | Not-eligible | None; recovery link where one exists | Exact failed condition, basis, gap to restore |
| `invalidated` | Not-eligible, in place | None; recovery where one exists | Was usable, what changed, was/now saving, gap |
| `locked` | Collected or collectable, in place | None | Why locked and what unlocks it, in words |
| `expired` | History | None | "Expired {absolute date}", never "used" |
| `used` | History | None; order link where host supplies | "Used on order {id}, {date}", saving realised |
| `revoked` | History | None | "Withdrawn by {funder}, {date}", reason where host states one |

State is carried by words first, icon second, colour third. The
`ticket` icon keeps its outline in every state; expired and revoked
are never a crossed-out or recoloured glyph alone. Applied adds the
word "Applied" plus weight plus a pill, per the icon spec. No state
is signalled by greyscale alone: history cards keep full text
contrast, because a record the shopper cannot read is a deleted
record.

### 9.2 Evaluation basis

`usable`, `ineligible`, and `invalidated` exist only with a cart
context. The wallet renders the basis line once per affected section,
from host attributes: "Checked for this cart, delivery to {zone},
paying by {method}, {evaluated-at}". Any cart, zone, or
payment-method mutation moves applied and usable vouchers to
`pending` revalidation, then to a was/now announcement or to
`invalidated` kept visible with the gap to restore. A silent total
change, a silently vanished applied voucher, and a stale "usable"
label after a mutation are banned. Without cart context the wallet
renders no usable or ineligible section and no basis line; collected
is the strongest word it may use.

Eligibility copy names the exact basis per voucher on the card:
eligible subtotal for the voucher's scope ("Your {seller} items total
{amount}"), the minimum, and the gap ("Add {gap} more of {seller}
items"). A progress bar toward a minimum renders only at checkout,
only with a known same-scope subtotal, static, with the amounts in
text beside it; never in manage mode, never animated, never
colour-escalating.

### 9.3 Reason codes

Structured, closed, whole-template messages; the host supplies the
code and its figures, the component supplies the sentence. Free-text
host reasons render only in the terms disclosure, never as the state
line, because untranslatable free text cannot carry a money fact.

`minimum-not-met`, `scope-mismatch`, `seller-mismatch`,
`category-mismatch`, `payment-method-mismatch`, `zone-excluded`,
`account-required`, `already-collected`, `claim-limit-reached`,
`collect-window-closed`, `use-window-not-started`,
`use-window-ended`, `stack-conflict`, `locked-by-host`,
`revoked-by-funder`, `evaluation-pending`, `evaluation-failed`.

Every reason message states the money effect. For ineligibility the
effect is explicit: "This voucher is not applied and your total does
not include it." Typed-code errors belong to `bz-coupon-box`; its
not-recognised message deliberately merges unknown, other-account, and
revoked codes to prevent enumeration, and the wallet never displays a
typed code or a per-code verdict that would reopen that channel.

## 10. Stacking rules display

### 10.1 Groups in words

Every voucher belongs to a host `stack-group`. The wallet displays the
rule, never invents it:

- An exclusive group renders under a group heading: "Choose one of
  these" with the group label the host supplies ("Marketplace
  vouchers"). Its cards carry radio selection; selecting one states
  the replacement before confirmation (section 10.3).
- Stackable groups render under "Can be combined" with each card a
  checkbox. A card that combines with some groups and not others
  states both halves: "Combines with seller vouchers. Cannot combine
  with bank offers." Combinability text is host-supplied structured
  data (group labels), rendered by template; the wallet never derives
  it from group identifiers.
- In manage mode there are no selection controls, but the stacking
  rule still renders as a one-line fact on the section or card,
  because a shopper planning a purchase needs it before checkout:
  "One marketplace voucher per order" is a term of the entitlement,
  not checkout trivia.

### 10.2 Selection semantics

Native radio and checkbox inputs styled as cards are preferred
wherever the option set is form data, per the inputs spec; the card
seat owns the control, the wallet owns the group fieldset and legend
in picker mode. Selection is controlled: activating a control emits
the card's selection intent; the host confirms the new selection set
and the preview state. The wallet never checks or unchecks locally,
never clears an applied voucher as a side effect, and never applies a
voucher the shopper did not select except under a host auto-apply
policy that renders the applied state with one-tap remove.

### 10.3 Replacement and worse-combination warnings

- Replacing an applied voucher inside an exclusive group announces,
  before confirmation: "Replace {current} (saving {was}) with {new}
  (saving {now})?" with both realised figures. Confirmation is a
  distinct host step; the radio does not silently swap money.
- When a selected combination realises less than a single selected
  voucher alone, the stacking summary warns in words with both
  figures: "Together these save {combined}. {single} alone saves
  {alone}." The host computes both figures; the wallet renders the
  warning whenever the host sets `preview-warning="worse-combination"`
  with both amounts, and never suppresses it for a tidier total.
- A stack conflict discovered at revalidation moves the losing
  voucher to `invalidated` with reason `stack-conflict`, kept visible
  with the was/now figures. It is never silently deselected.

### 10.4 Combination preview and summary

- Preview states: `none` (nothing selected, summary region absent),
  `pending` (host evaluating; rows show names, amounts show the
  checking template with no figure, total row reads "Total saving
  being checked" and is not final), `confirmed` (host figures shown),
  `failed` (evaluation failed; previous confirmed figures remain,
  labelled with their evaluated-at time, plus a retry action).
  Optimistic amounts are banned: a pending preview never shows a
  guessed saving, and a failed preview never zeroes a confirmed one.
- Confirmed summary rows are named discounts in application order,
  matching `bz-price-summary` row order exactly, so the picker and
  the summary never tell two stories. Fees and discounts are separate
  rows, never netted. Cashback sits below the total rule:
  "{amount} cashback from {funder}, credited {host window}. Not
  deducted from today's total." No client-side clamping hides a host
  arithmetic error: if rows do not sum to the host total, the wallet
  renders the host figures as given and the validator fails the
  fixture, because silently fixing money hides the bug from everyone.
- The summary total is labelled "Total voucher saving on this cart",
  never "You save" without the cart scope, and never includes
  free-delivery value as a taka figure unless the host supplies the
  realised delivery charge it replaced, labelled as delivery.

## 11. Expiry presentation and ordering

- Two deadlines, never merged: `collect-by` bounds claiming,
  `use-by` bounds applying. A collectable card shows both when both
  exist: "Collect by {date}. Use by {date}." A collected card shows
  use-by only. Where the host asserts no use-by deadline, the line
  reads "No use-by date set by {funder}" only when the host sets the
  explicit no-deadline flag; absent data renders no deadline line and
  never implies permanence.
- Format: absolute date and time in Asia/Dhaka, host-supplied offset
  datetime rendered in that zone regardless of device zone, with the
  zone named once per section basis line ("All times Bangladesh
  time") rather than repeated per card. Date order and month names
  follow the active locale (section 17); the underlying instant never
  changes with locale.
- Relative supplement: inside 72 hours of the host evaluation time, a
  supplement may follow the absolute deadline: "Use by 28 Dec, 11:59
  pm (in 2 days)". Outside 72 hours, no relative phrasing. The
  supplement is computed from host-supplied `evaluated-at`, never
  from a client clock the component trusts for a money fact, and it
  never ticks, updates per second, or counts down.
- Expiring-soon treatment: the `clock` icon at 16px plus the words
  "Expires within 3 days" in `--bz-warning-text` on
  `--bz-warning-tint`, only inside the 72-hour window. No sale paint,
  no pulsing, no escalation as the deadline nears. The header
  expiring count and the expiring filter use the same 72-hour window,
  so the three surfaces cannot disagree.
- Transition: at use-by the voucher moves to history as `expired`
  with the absolute date, on the next host evaluation. The wallet
  never deletes it, never relabels it used, and never keeps it in the
  collected section with a disabled control. A voucher expiring while
  the wallet is open transitions on host patch with an announcement,
  not on a client timer.
- Ordering interaction is section 7.2: expiry is the primary key for
  collected, collectable, and the expiring filter; the secondary key
  after realised saving for usable; never a reason to promote a
  voucher above a larger realised saving in picker mode, because
  spending a small voucher first is the shopper's choice to make with
  both figures visible, not the sort order's.

## 12. Empty states

The wallet does not extend the closed 11-kind empty-state set. It
composes `bz-empty-state` with kind `generic` and the reason-aware
copy below, or the host slots its own empty content into the `empty`
slot under the same copy law. The scene is decorative
(`aria-hidden="true" focusable="false"`); the heading carries the
fact. No `promo-voucher-collect` hero art inside the wallet: an empty
wallet with a celebration scene implies a benefit that does not
exist, and the promo spec bans the voucher scene wherever the claim
degrades.

Geometry: scene at the empty-state md size (120px), heading, one
cause sentence, at most two actions (primary then secondary, each
44px minimum), stacked, centred, max inline size 420px, padding 32px
block, 16px inline. In a filtered section the empty block replaces
only that section's list; header, tabs, and other sections remain, so
the shopper can see the filter is the cause.

| Reason | When | Heading template | Recovery |
|---|---|---|---|
| `first-run` | Account wallet, nothing collected, collectable exist | "No vouchers collected yet" | Primary: browse collectable (switches filter by host intent); cause names the exact collectable count |
| `first-run`, none collectable | Nothing collected, nothing to collect | "No vouchers available right now" | Secondary: continue shopping (host link); no promise of future vouchers, no notify-me unless host offers separate consent |
| `no-match` | Active filter matches nothing, other sections non-empty | "No {filter} vouchers" | Primary: show all vouchers; cause states the collected total so the filter reads as the cause |
| `gated` | Guest scope, account required to hold vouchers | "Sign in to see your vouchers" | Primary: sign in; cause states guest collectable vouchers remain browsable and nothing personal is shown |
| `unavailable` | Host asserts the voucher service is paused for this region or account | "Vouchers are unavailable right now" | Cause carries the host-stated scope; no retry unless the host offers one |
| `error` | Host cannot say whether the wallet is empty | "We could not load your vouchers" | Primary: try again; copy says the state is unknown, never that the wallet is empty; counts and tabs hide rather than show stale figures |
| All history | Everything collected is used, expired, or revoked | "No active vouchers" | History disclosure stays visible with its exact count; the record is the recovery |

Error is never rendered as confirmed emptiness. A loading wallet is
not an empty wallet (section 14). An empty collectable section beside
a non-empty collected section is a section note ("Nothing new to
collect right now"), not a full empty state, and carries no scene.

## 13. Guest versus account scope and privacy

### 13.1 Scope enum and banner copy

- `account`: vouchers belong to the signed-in account and follow it
  across devices. No banner in the steady state. The heading may say
  "My vouchers".
- `public-catalogue`: a guest browsing collectable vouchers. Heading
  is "Vouchers to collect", never "My vouchers". Banner: "You are
  browsing as a guest. Sign in to collect and keep vouchers." Cards
  show the sign-in gate where collection needs an account.
- `guest-device`: host-asserted device-only guest claims. Banner:
  "Collected on this device only. Anyone using this device can see
  and use these vouchers. Sign in to keep them on your account."
  The shared-device warning is mandatory, not a host option.
- `guest-visit`: claims end with the visit. Banner states exactly
  that, with no invented duration: "These vouchers are kept only for
  this visit."
- Absent or invalid `scope` renders the gated empty state, never an
  assumed account wallet. Scope is a data fact, not a presentational
  default.

### 13.2 Merge, sign-out, and identity change

- On sign-in, a guest-to-account merge is a host act with exact
  counts: the wallet renders the host notice "2 guest vouchers added
  to your account. 1 was already collected." Clauses appear only for
  non-zero host counts. No merge is implied by sign-in alone; without
  the host notice, guest claims are not shown as account vouchers.
- Sign-out and identity change re-scope immediately: account vouchers,
  counts, and history leave the DOM on host patch, and the wallet
  renders the guest scope from scratch. The component stores nothing,
  so there is no local copy to leak; hosts must not cache wallet
  markup across identities, and the spec says so in host obligations.
- A privacy erase (host account deletion or voucher-data erase) is
  labelled irreversible before it runs and is a host flow; the wallet
  renders only the resulting empty or gated state.

### 13.3 Data classes

- Voucher identity, funder, benefit, deadlines, and state are Class C
  host-owned personal data: rendered and intent-emitted only, never
  stored, fetched, or logged by the library. Shadow DOM is not a
  privacy boundary and the docs say so.
- A voucher code, where a card offers copy, is Class D sensitive
  transient: never reflected to an attribute by the wallet, never in
  the URL, never in an event payload except the single copy intent
  carrying `entity-id` only, never logged. The wallet header, tabs,
  and summary never contain a code. Copy feedback is an inline label
  swap on the card, never a toast carrying the code.
- Counts are personal data in aggregate: the wallet never writes them
  to the document title, a favicon badge, or a share surface.
  Header and bottom-nav voucher badges, where a host offers them,
  carry the usable-for-this-cart or expiring count only with the same
  exactness law, never the raw collected total as a lure.
- Collecting is not consent: no notification, marketing, tracking, or
  personalisation consent is requested, implied, or bundled in the
  wallet, the collect flow, or the empty state. Expiry reminders are
  a separate channel-specific opt-in the host offers elsewhere.
- Personalisation never reorders the wallet: order is section 7 for
  every shopper. A host that ranks collectable vouchers by profile
  must label the section as personalised and offer the deadline order;
  the component provides the basis line slot for that disclosure.

## 14. Loading, error, and offline states

- `loading` boolean presence: first load renders skeleton section
  headings and three skeleton card rows per expected section at the
  card list geometry (12px gaps, same column rule), `aria-hidden` on
  skeletons, one polite status announcement "Loading your vouchers".
  Counts, tabs, and summary hide; a skeleton never carries a figure.
  Skeleton shimmer follows the motion spec and is static under
  reduced motion.
- Refresh with content present keeps the content, sets
  `aria-busy="true"` on the card list region, and shows a 20px
  `refresh` icon with the words "Updating" in the header row. Figures
  stay visible with their evaluated-at basis; they are never blanked
  to imply freshness.
- `error` enum: `load-failed`, `evaluation-failed`,
  `collect-failed` is a card state, not a wallet error. Load failure
  renders the section 12 error empty state. Evaluation failure in
  picker mode keeps confirmed figures labelled stale with retry
  (section 10.4). Retry emits `bz-voucher-wallet-retry` with the
  error value; the component never retries on its own and never
  queues a collect, apply, or redeem offline as if done.
- Offline: the wallet renders last host-confirmed content with an
  `info` banner "You are offline. Vouchers shown may have changed."
  Collect and select controls remain visible but their intents are
  host-refused with the offline reason; the component never marks an
  offline intent collected, applied, or queued-as-done.

## 15. Responsive behaviour: mobile and desktop

| Container inline size | Manage | Picker |
|---|---|---|
| Below 400px | 16px padding, one column, scope action wraps full width, summary wraps to two reserved lines | 16px padding, one column, summary rows stack amount under name only below 320px |
| 400 to 719px | 16px padding, one column, tab row scrolls inline | 16px padding, one column |
| 720 to 767px | Two card columns, 16px gaps | One column, max 640px |
| 768px and above | 24px padding, two columns, max 880px | One column, max 640px, host sheet or column decides placement |

- At 200 percent text zoom and at a 320px container, no horizontal
  scrolling of the page, no truncated count, deadline, or saving, and
  no overlapping tab labels. The tab row is the only inline scroller.
- Long Bangla labels, long seller names, and lakh-grouped amounts wrap
  or shrink by the typography truncation rules; money and deadlines
  are never ellipsised. A card title may truncate grapheme-safely at
  two lines; state words, basis lines, and reason sentences never
  truncate.
- Touch targets: tabs, disclosure, banner action, retry, and every
  card control at least 44px in both dimensions. Adjacent targets keep
  at least 8px clear space.

## 16. Dark mode, forced colours, reduced motion

### 16.1 Dark mode

Token values come from `colour-dark-cvd.md`; this spec names tokens
only and invents no hex. Surface tiers follow the dark lightness
ladder; the scope banner uses the dark `--bz-primary-soft` recipe; the
expiring pill uses dark warning tint and text tokens; selected tab
fill and text keep their semantic pair. State meaning survives
greyscale in both themes because words and icons carry it. The alias
block pattern from Phase 1 applies: one alias block mapping semantic
tokens to private names with light literals and a dark override, body
CSS using aliases with no fallbacks, so standalone dark mode works
without a host theme.

### 16.2 Forced colours

Closed system-colour vocabulary per `focus-forced-colors.md`:
surfaces `Canvas`, text `CanvasText`, borders `ButtonBorder` or
`CanvasText` where the border is the only boundary, selected tab
`Highlight` with `HighlightText`, links `LinkText`, disabled text
`GrayText` only where the control is truly inert. `forced-color-adjust:
none` is banned everywhere in the wallet, including icons and the
empty scene. Selection, applied state, expiring state, and history
collapse all remain readable from words, weight, underline, and the
chevron direction with every fill removed. Focus uses the double-ring
pattern with its forced-colours mapping; the ring footprint is 5px
and tab-row scroll padding accounts for it.

### 16.3 Reduced motion

Durations come from the motion tokens and collapse under
`prefers-reduced-motion: reduce` and the host System/Reduce toggle.
Permitted motion, each with end-state parity: history disclosure
height and chevron rotation, card section move as a 180ms opacity and
translate patch, summary row insertion, skeleton shimmer. Banned at
every motion setting: confetti, collect celebration, pulsing expiry,
count-up saving figures, shimmer on amounts, and any animation that
implies a benefit grew. Under reduced motion every transition is
instant and the announcement text is identical.

## 17. Bangla, numerals, dates, and RTL

- Templates are whole sentences per locale (section 19.5); no string
  concatenation of fragments, because Bangla word order and plural
  rules differ. Counts use locale plural rules; the English templates
  in this spec are the semantic source, not a word-order contract.
- Numerals follow the typography ruling: Latin numerals for money,
  counts in tabs and badges, and deadlines; Bengali numerals permitted
  in prose counts and dates where the host locale asserts them. One
  surface never mixes numeral systems inside a single figure.
- Money: integer poisha rendered as taka with lakh grouping
  (`en-IN` or `bn-BD` grouping, never `en-BD`), symbol prefix with no
  space, whole taka with no decimals, otherwise exactly two decimals,
  tabular numerals, no compact forms. The wallet formats only host
  poisha figures; it never rounds a saving.
- Dates: absolute in Asia/Dhaka with locale month names; Bangla
  templates use Bangla month names with the same instant. Relative
  supplements use locale plural forms inside the 72-hour window only.
- RTL: logical properties throughout; the tab row scrolls from the
  inline-start; edge fades mirror; `arrow-right` flips per the icon
  registry; `ticket`, `clock`, `calendar`, `lock`, and `chevron-down`
  keep their orientation. Amounts and deadlines are bidi-isolated so a
  taka figure never reorders against its label. The stacking summary
  amount column aligns to the inline-end in both directions.
- Bangla line-height roles come from the typography spec; the summary
  two-line reservation and tab 44px floor already accommodate them,
  and no fixed height anywhere clips Bangla ascenders or descenders.

## 18. Accessibility contract

### 18.1 Structure and tab stops

- The wallet is a `region` labelled by its heading. Each section is a
  labelled region with its heading; the card list is a list, each
  slotted card a list item by host composition or by wallet-assigned
  role where the host slots bare cards. Group fieldsets in picker mode
  carry legends naming the stacking rule.
- Tab order is reading order: scope banner action, filter buttons,
  section content in order, history disclosure, summary actions.
  There is no roving tabindex, no focus trap, and no positive
  tabindex. Escape closes nothing inside the wallet; a host sheet
  around picker mode owns Escape per the overlay stack.
- Focus is preserved across patches: collect confirmation, filter
  change, revalidation, and history expansion never move focus to the
  body. Where the focused control ceases to exist, focus lands on the
  section heading with `tabindex="-1"` and the programmatic-focus ring
  pattern.

### 18.2 Names

- Filter buttons: "{label}, {count} vouchers" where a count exists,
  else the label alone; pressed state from `aria-pressed`.
- History disclosure: "Used and expired vouchers, {count}" with
  `aria-expanded`.
- Scope banner action names its consequence: "Sign in to collect
  vouchers", never bare "Sign in" where collection is the purpose.
- Card names are the card seat's contract; the wallet adds no
  duplicate name for a card and never wraps a card in a link or
  button. The whole card is never clickable.
- Icons are decorative beside their words: `aria-hidden="true"
  focusable="false"`, no title, no role. No icon-only control exists
  in the wallet chrome.

### 18.3 Announcements and keyboard

- One polite status region in the wallet announces host-confirmed
  outcomes the wallet renders: collected with the not-applied clause,
  applied and removed with realised saving, replacement was/now,
  invalidated with reason, expired transition, merge counts, filter
  result count after a host-confirmed filter change. First-load
  content never announces. The region is never also a toast; where a
  host toast repeats the fact, one of the two is visual-only.
- Assertive announcements are banned in the wallet; a failed collect
  or evaluation is polite with the reason and money effect, because
  nothing irreversible happened.
- Keyboard: buttons and native radio/checkbox semantics only; Space
  and Enter activate; radio groups arrow-key within the group per
  native behaviour; the tab row is plain tab stops (section 6).

## 19. API

Phase 1 grammar throughout: closed attribute types, one copied parser
per type, invalid renders unavailable or empty, never zero, never a
default choice; no data defaults, only presentational or mechanical
defaults; selection always `value`-shaped (`filter`), identity always
`entity-id`; state attributes `loading` and `error`; `kind` for kind
enums; every attribute has a camelCase property with pre-upgrade
capture; controlled state; named slots only; private internals.

### 19.1 Attributes and properties

| Name | Type | Default | Meaning |
|---|---|---|---|
| `mode` | enum `manage`, `picker` | `manage` (presentational) | Surface composition |
| `scope` | enum section 13.1 | none; absent renders gated | Persistence and identity scope |
| `filter` | enum section 6 | none; absent renders all sections, no tab pressed | Active filter, controlled |
| `filters` | property array of filter enums | none; absent renders no tab row | Offered filters, canonical order applied |
| `collected-count` | count | none | Exact collected total |
| `collectable-count` | count | none | Exact collectable total |
| `usable-count` | count | none | Exact usable-for-this-cart total, picker |
| `expiring-count` | count | none | Exact count expiring within 72 hours |
| `history-count` | count | none | Exact used, expired, and revoked total |
| `currency` | enum `BDT` | none; money absent without it | Currency for every poisha figure |
| `applied-saving-poisha` | money int | none | Host-realised applied saving, picker summary line |
| `preview-state` | enum `none`, `pending`, `confirmed`, `failed` | `none` (mechanical) | Combination preview state |
| `preview-total-poisha` | money int | none | Host-confirmed combination total |
| `preview-warning` | enum `worse-combination` | none | Worse-combination warning gate |
| `preview-warning-combined-poisha` | money int | none | Combined figure for the warning |
| `preview-warning-single-poisha` | money int | none | Single-voucher figure for the warning |
| `cart-basis` | string template data | none | Zone and method labels for the basis line |
| `evaluated-at` | offset datetime | none | Evaluation instant for basis and relative supplement |
| `history-expanded` | boolean presence | absent (collapsed) | Controlled history disclosure |
| `loading` | boolean presence | absent | First-load skeleton state |
| `error` | enum `load-failed`, `evaluation-failed` | none | Wallet-level error state |
| `lang` | string | inherited | Template locale, English and Bangla shipped |

Money attributes are non-negative integer poisha; a negative,
fractional, or non-numeric value renders no figure and fails the
validator fixture. Counts are non-negative integers with the same
rule. Datetimes require an offset; a naive datetime renders no
deadline or basis time.

### 19.2 Slots

Named slots only: `collectable`, `collected`, `usable`,
`not-eligible`, `history`, `empty`, `summary-rows`, `banner-action`.
Cards slot into their state section; the host moves a card between
slots on state transition. `summary-rows` carries host-composed
named-discount rows matching price-summary order. `empty` overrides
the composed empty state under section 12 copy law. Unslotted
children render nowhere; the validator flags them in fixtures.

### 19.3 Events

Grammar `bz-entity-verb`, literal names, bubbles and composed,
identity first where an entity exists, no-op suppression, money as
integer poisha plus currency, never-log detail on sensitive payloads.

| Event | Payload | Cancelable |
|---|---|---|
| `bz-voucher-wallet-filter-change` | `value`, `previousValue` | No |
| `bz-voucher-wallet-history-toggle` | `expanded`, `previousExpanded` | No |
| `bz-voucher-wallet-retry` | `error` | No |
| `bz-voucher-wallet-sign-in` | `reason` (`collect-gate`, `gated-empty`, `scope-banner`), `entityId` where a card gate raised it | No |
| `bz-voucher-wallet-browse-collectable` | empty | No |

Card events (collect, select, remove, copy, terms) belong to the card
seat and pass through unchanged; the wallet emits no duplicate of a
card intent. No event payload ever contains a voucher code, a typed
code, or a free-text reason.

### 19.4 Icon keys used

Keys only, from the manifest: `ticket` (header, 24px), `lock` (guest
gate, 20px), `user` (account notice, 20px), `info` (catalogue and
offline banners, 20px), `clock` (expiring pill, 16px), `calendar`
(deadline lines where the card seat uses it), `chevron-down` and
`chevron-up` (history disclosure, 20px), `refresh` (updating and
retry, 20px), `check-disc` (applied and collected confirmations,
16px), `warning-triangle` (worse-combination and invalidated
warnings, 16px), `shield-check` (funder guarantee line where the host
asserts it, 16px), `copy` (card copy action, card seat), `arrow-right`
(browse-collectable action, 16px, flips in RTL). Banned here:
`pay-wallet` and `coins` (tender and balance glyphs; a voucher is not
a balance), `flash` and `percent` as wallet chrome (urgency and
headline glyphs), `gift` except on a genuine free-delivery card under
the icon spec's condition. Scene key: `empty-generic` only, per
section 12. `promo-voucher-collect` never renders inside the wallet.

### 19.5 Templates

Whole-template localisation with named placeholders; English and
Bangla ship in the component; hosts may override whole templates, never
fragments. Keys: `heading-manage`, `heading-picker`,
`heading-catalogue`, `summary-collected`, `summary-usable`,
`summary-expiring`, `summary-collectable`, `summary-applied-saving`,
`filter-label` per filter enum, `section-heading` per section,
`basis-line`, `scope-banner` per scope enum, `merge-notice`,
`collected-announcement`, `applied-announcement`,
`removed-announcement`, `replacement-confirmation`,
`worse-combination-warning`, `preview-pending`, `preview-failed`,
`cashback-row`, `history-disclosure`, `empty-heading` and
`empty-cause` per section 12 reason, `loading-status`,
`updating-status`, `offline-banner`, `error-load`, `retry-action`,
`sign-in-to-collect`, `browse-collectable`, `show-all`. A template
missing a required placeholder renders the shipped default for that
key; it never renders a sentence with a hole where money belongs.

### 19.6 Migration

New component; no legacy attributes. The existing `bz-coupon-box`
keeps its tag and gains the picker slot composition in its own seat;
its legacy `status`, `message`, and `value` attributes are that
seat's migration table, not this file's. No alias shims inside the
wallet.

## 20. Performance and patch discipline

- One file, zero dependencies, no fetch, no storage, no timers. The
  wallet sets no interval for expiry, relative time, or refresh;
  host patches drive every transition.
- Patch in place: count, filter, preview, and banner changes update
  text nodes and `hidden` flags only. Section lists are never
  re-created; slotted cards are never cloned. A patch preserves focus,
  scroll position, disclosure state, and live-region content.
- Rendering cost is proportional to chrome, not collection size: the
  wallet renders at most six tab buttons, five section headings, and
  the summary rows the host slots. Long collections paginate by host
  composition (load-more below the wallet), never by internal
  virtualisation that would break find-in-page and screen-reader
  list counts.
- Stylesheet budget: alias block plus chrome rules only; no card
  internals, no scene bodies beyond the composed empty state, no
  icon bodies beyond the section 19.4 keys at their used sizes.

## 21. Showcase fixtures

One coherent labelled fictional scenario, fictional-data disclosure on
the showcase page, exact arithmetic, deadlines relative to page load
with absolute ends shown. Fixtures, each a curated preset, not a knob
editor:

1. Manage, account, mixed states: two collectable (one bank percent
   with cap and minimum, one seller fixed), three collected (one
   expiring inside 72 hours), history of two (one used with order id,
   one expired). Counts exact and consistent with the cards.
2. Manage, guest catalogue: collectable cards with sign-in gates,
   scope banner, no collected section, heading not "My vouchers".
3. Manage, guest-device: shared-device warning, one device-collected
   voucher, merge notice preset as a separate state.
4. Picker, stacking: exclusive marketplace group of two, stackable
   seller voucher, one ineligible with a closable gap, preview
   pending, then confirmed, then worse-combination warning; summary
   rows match a price-summary fixture beside it.
5. Picker, invalidated: cart mutation moves an applied voucher to
   invalidated with was/now figures and the gap to restore.
6. Empty states: first-run with collectable count, no-match filter,
   gated guest, error with retry, all-history.
7. Loading skeleton, offline banner, evaluation-failed preview.
8. Bangla locale, RTL test mode, dark theme, forced colours, reduced
   motion, 200 percent zoom at 320px.

Validator bans in fixtures: percent without cap and minimum, summed
headline totals, cashback inside a discount total, countdowns,
theatre vocabulary from section 2, a collected count that disagrees
with the slotted cards in an unfiltered preset, and any deadline in
the past rendered as collectable.

## 22. Acceptance checks for appliers

Measurable; each check names its method. CI is the judge; no local
build, lint, or test run substitutes for it.

1. Zero emoji: grep of the component file, templates, and fixtures
   against the emoji range set returns no matches.
2. Token discipline: no raw hex outside the alias block, no
   `--bz-p-*` primitive reference, no fallback in body CSS, every
   alias used. Validator per Phase 1 token law.
3. Icon discipline: every rendered icon key is in section 19.4; no
   `pay-wallet`, `coins`, `flash`, or `percent` in wallet chrome;
   scene key is `empty-generic` only.
4. Geometry: at container widths 320, 400, 719, 720, 768, and 880px,
   computed padding, column count, gaps, tab block size at least
   44px, and summary reservation match sections 4 and 15; no
   horizontal page scroll at any width or at 200 percent zoom.
5. Counts honesty: absent, invalid, and zero counts render per
   section 5; no zero badge; summary clauses drop rather than
   fabricate; manage mode contains no money total in any preset.
6. Ordering: fixture DOM order matches section 7.2 for every section,
   including the percent-versus-realised-saving inversion case and
   the expiring-filter deadline order.
7. Collect honesty: collect emits intent only; pending locks
   duplicates with focus retained; confirmation announcement contains
   the not-applied clause and absolute use-by; refusal states reason
   and zero money effect; guest gate renders before any tap.
8. Eligibility: without cart context no usable or ineligible section
   exists; with context the basis line renders zone, method, and
   evaluated-at; mutation moves applied to pending then invalidated
   with was/now; ineligible, invalid, expired, used, and revoked are
   five distinguishable wordings.
9. Stacking: exclusive group is radio with replacement confirmation
   carrying both figures; stackable is checkbox; preview pending
   shows no amount; worse-combination warning renders both figures;
   cashback never enters the total; summary row order equals the
   price-summary fixture order.
10. Expiry: collect-by and use-by are distinct lines; absolute
    Asia/Dhaka rendering is device-zone independent in test; relative
    supplement appears only inside 72 hours; no timer, interval, or
    countdown node exists in the component.
11. Empty states: each section 12 reason renders its heading,
    recovery, and scene rule; error never claims emptiness; filtered
    empty keeps header and tabs.
12. Privacy: no storage API, no cookie, no URL write, no code in any
    attribute, event payload, or log path; scope absent renders
    gated; guest-device banner contains the shared-device warning;
    sign-out preset leaves no account count or card in the DOM.
13. Accessibility: axe or equivalent clean on every preset; tab order
    matches section 18.1; focus survives collect, filter, and
    revalidation patches in scripted checks; announcements match
    section 18.3 templates; forced-colours preset keeps every state
    readable with fills removed.
14. Localisation: Bangla preset renders whole templates with no
    fragment concatenation, lakh grouping on a seven-figure poisha
    amount, Latin money numerals, bidi isolation on amounts; RTL
    preset mirrors tab scroll, fades, and summary alignment with
    `ticket` and `clock` unflipped.
15. Motion: reduced-motion preset shows instant end states identical
    to animated end states; no confetti, pulse, or count-up node or
    keyframe exists at any setting.
16. API grammar: invalid enum, count, money, and datetime values
    render unavailable forms; controlled filter changes nothing
    locally before host confirmation; no-op tab activation emits
    nothing; every attribute reflects to its camelCase property and
    pre-upgrade properties are captured.

## 23. Host obligations summary

- Supply exact counts, evaluated states, realised poisha figures,
  stack groups, combinability labels, deadlines with offsets, and
  evaluated-at times; re-evaluate on every cart, zone, or
  payment-method mutation.
- Order slotted cards per section 7; move cards between slots on
  state transition; confirm or roll back every intent; never let the
  DOM disagree with the counts in an unfiltered view.
- Own identity scope: assert `scope` truthfully, run merges with
  exact counts, clear account content on sign-out and identity
  change, never cache wallet markup across identities.
- Own consent: expiry reminders and marketing are separate opt-ins
  offered outside the wallet; collecting bundles none of them.
- Own policy: auto-apply, claim limits, quotas, and stacking rules
  are host decisions rendered here, never decided here.

## 24. Conflicts and the side taken

1. **Sibling card spec absent.** The task named a sibling
   `component-coupon-voucher-card.md` if present; it is not in the
   design directory at this seat's run. Side taken: fix the minimum
   consumed interface (section 1.3) from Phase 1 batch 8 and defer
   card anatomy, rather than inventing card geometry that the card
   seat would then have to fight.
2. **`coupon` versus `ticket` icon key.** The manifest lists a
   `coupon` key (ticket with perforation); the status icon spec
   ratifies `ticket` as the voucher glyph with state law. Side taken:
   `ticket` everywhere in the wallet; `coupon` is an undeclared alias
   for seat 85 and audit seat 97 to remove or ratify, matching the
   close-versus-x precedent.
3. **`empty-coupon` scene versus the closed 11 kinds.** The manifest
   attributes an `empty-coupon` scene to seat 20, but the delivered
   `empty-scenes-b.md` closes the set at 11 kinds with no coupon
   kind, and Phase 1 requires the wallet empty state to be
   reason-aware without extending the closed kinds. Side taken: no
   new kind; compose `empty-generic` with reason-aware copy
   (section 12). Seat 97 may ratify a twelfth kind, in which case
   only the scene key changes.
4. **Filter tabs: tablist versus toggle buttons.** Chip and tab
   patterns elsewhere use tab semantics where panels exist. Side
   taken: toggle buttons in a labelled group (section 6), because
   sections are one region, not panels, and promising tab-panel
   keyboard behaviour the shell does not implement is an
   accessibility falsehood.
5. **Wallet counts slotted children versus host counts.** Counting
   the DOM is mechanically easy and wrong under filtering and
   pagination. Side taken: host-supplied exact counts only; absent
   count renders no figure (section 5).
6. **Collectable section position.** A record-first wallet would put
   collected first; a discovery-first wallet puts collectable first.
   Side taken: collectable first in manage mode, because collect-by
   deadlines are the only time-bound action on the page and collected
   vouchers remain one filter away; picker mode excludes collectable
   entirely (section 7.1).
7. **Expiring window length.** Phase 1 fixes the relative-phrasing
   window at 72 hours but does not name the expiring-soon window.
   Side taken: one 72-hour window for relative supplement, expiring
   pill, header count, and expiring filter, so no two surfaces can
   disagree about "soon" (section 11).
8. **Summary money in manage mode.** Marketplaces commonly headline a
   wallet value. Side taken: banned (sections 5 and 2); only
   host-realised saving for a named cart may aggregate, in picker
   mode, because a summed cap is money the shopper does not have.
9. **Guest collection existence.** Phase 1 requires the guest gate
   before the tap but does not settle whether guest collection exists
   at all. Side taken: the wallet supports `guest-device` and
   `guest-visit` scopes only where the host asserts them, with
   mandatory scope and shared-device copy; the default guest surface
   is the public catalogue with sign-in gates (section 13).
10. **Badge fill for the collected count.** Batch 3 interim ruling
    sets badge fill primary for state counts against sale fill
    elsewhere. Side taken: primary fill (section 4.2); an owned
    entitlement count is state, not a sale claim, and sale paint is
    rationed.
