# BazaarUI — Notification centre, list, and item (`bz-notification-centre`, `bz-notification-list`, `bz-notification-item`)

Seat 62, Phase 2 (designer). Design spec only; no product code.
Three new single-file, zero-dependency Web Components in Phase 3.
Theming through `--bz-*` semantic tokens only; icon keys only;
zero emoji anywhere in rendered output, templates, or demo data.

Sources, in precedence order where they disagree: the Phase 2
integration rulings in `design-integration.md`; the Phase 1 decisions
in `research-integration.md` (toast and notification depth, header
and navigation IA, order tracking, loading and error states, API
grammar, event grammar, privacy and security, Bangla and RTL
readiness); the foundation specs `colour-light.md`,
`colour-dark-cvd.md`, `spacing-layout.md`, `radius-shadow-elevation.md`,
`typography.md`, `motion.md`, `focus-forced-colors.md`,
`badges-chips.md`, `buttons.md`, and the icon manifest; and the
sibling specs `component-market-header.md` (bell action, badge
grammar, 380px notifications panel, disclosure behaviour),
`icons-core-nav.md` (`bell` / `bell-fill`), and `empty-scenes-a.md`
(`empty-inbox`). Section 22 records every conflict this slice had
to settle and the side taken.

## 0. Decisions this slice ratifies

1. **Three channels, one record.** The inbox is the durable record
   of a world-event. A toast is a transient echo of the shopper's
   own action. Push is a delivery channel for subscribed inbox
   content. There is exactly one notification entity; toast and
   push never create a second, divergent copy of it (section 1).
2. **Opening is not reading.** Opening the panel, scrolling the
   list, expanding a group, receiving a push, or seeing a badge
   never marks anything read. Read changes only on an explicit
   shopper act that the host confirms: activating the item,
   pressing its mark-read control, or pressing mark-all-read
   (section 6).
3. **The badge counts what needs the shopper, never marketing.**
   The bell count is unread actionable, transactional, and
   subscribed items only. Offer items live in the inbox, carry
   their own filter count, and never inflate the bell badge,
   never pop it, and never announce (sections 6.4, 22 C1).
4. **Chronological, grouped by thread, never ranked.** Order is
   newest first by host-asserted occurrence time. Material
   transitions of one order, parcel, or seller conversation
   collapse into one thread group showing the latest state.
   Engagement ranking, personalised reordering, and "important"
   pins invented by a model are banned (section 7).
5. **Every item states why it exists and where it goes.** Kind,
   source entity, occurrence time, and deep-link target are
   structured host facts. An item whose target no longer exists
   says so in words and loses its link; it never links to a
   generic page dressed as the entity (sections 3, 8).
6. **No tracking surface.** The components contain no storage, no
   network, no analytics, no fingerprinting, no geolocation, and
   no Notification or service-worker API. No open-tracking, no
   read receipt to a seller, no prefetch of deep links, no
   tracking parameters added to hrefs (section 2).
7. **No data defaults, controlled state.** Absent or invalid
   kind, time, state, count, or target renders its labelled
   unavailable form, never a demo notification, never an invented
   timestamp, never a guessed read state (section 14).
8. **Push consent is earned at a value moment, never extracted.**
   No prompt on load, in the header, in a banner, or on first
   visit. Offers are default-off and separately consented.
   Declining is remembered by the host, is never a negative
   signal, and is never circumvented through another surface
   (section 11).

Laws inherited without exception: touch targets at least 44px;
colour never the only signal; logical properties everywhere; no
`backdrop-filter`; no shadow on rows in a scrolling list; patch
in place on state change, never a full re-render that drops
focus, scroll, or live-region content; urgency only as a factual
claim with source and consequence.

## 1. Channel law: inbox, toast, push

### 1.1 The boundary test

One question decides the channel: **if the shopper misses it,
is information lost?**

| Fact | Channel | Reason |
|---|---|---|
| Order placed, shipped, out for delivery, delivered, failed attempt | Inbox; push if subscribed | Durable world-event with money and goods attached |
| Refund initiated, approved, paid, failed | Inbox; push if subscribed | Money-state milestone; must be re-findable |
| Seller message received | Inbox; push if subscribed | Conversation state the shopper did not cause |
| Subscribed price drop, back-in-stock, voucher expiring | Inbox; push if subscribed | Subscribed fact with a deadline or a decision |
| Security event (new sign-in, password or phone changed) | Inbox; push if subscribed; never toast-only | Account-safety record |
| Offer or campaign | Inbox offers filter only; push only with separate offers consent | Marketing never borrows transactional urgency |
| "Added to cart", "Coupon applied", "Copied", removal undo | Toast (echo) or in-place confirmation | Echo of the shopper's own action; losing it loses nothing |
| Payment failed, OTP wrong, form invalid | Inline, section alert, or error summary at the source | Actionable error; toast may only mirror it, never carry it alone |
| OTP code, PIN, full address, phone number | Never inbox, never toast, never push | Secrets and PII do not belong in a durable or lock-screen surface |

Rules that follow from the table:

- A toast never carries an actionable error, a money fact, an
  order fact, a stock fact, or a coupon fact as sole carrier.
  The toast component's own spec owns its queue, kinds, and
  durations; this spec binds only the seam (section 12).
- Nothing survives navigation except the inbox. A fact that
  must survive is an inbox item first; push and toast are
  optional echoes of it, in that order of importance.
- Push is never a separate stream. Every push corresponds to
  exactly one inbox item with the same entity id; tapping the
  push opens that item's deep link, and the item is still
  unread until the shopper acts on it in the inbox or at the
  target (section 6.2).
- Email and SMS are host channels outside this slice. Where a
  preference surface lists them, the same consent and honesty
  rules apply: saved is not delivered, and channel state is
  stated per channel, never merged into one "notifications on"
  claim.

### 1.2 What earns an inbox item

Material transitions only. An item is created when the
shopper's situation materially changes: a status transition, a
money movement, a message, a deadline entering its window, a
subscribed condition becoming true, or an exception needing a
decision. Non-events earn nothing: no "your order is being
prepared" heartbeat series, no daily digest dressed as an
event, no re-notification of an unchanged state to refresh
unread count. Hosts that emit heartbeat items fail the
acceptance fixture by count (NC-31).

Exceptions sort first only inside their thread group (the
group shows the exception state as its latest state); across
the list, chronology still rules. An exception never jumps
above a newer unrelated item, because a list that reorders
itself cannot be trusted to be complete.

## 2. Honesty and privacy law for this slice

Central, not decorative. Every rendered claim is a structured
host fact with a scope and, where it can go stale, a checked-at
time.

| Claim | May render only when | Must also show | Never |
|---|---|---|---|
| Unread | Host asserts `state="unread"` for that item | Dot, title weight, and the word in the accessible name (section 6.1) | Unread inferred from "not yet rendered" or from panel-open history |
| Read | Host confirms the read transition | Read styling; read time only if host supplies it | Read styling applied optimistically before host confirmation |
| Exact unread count | Host knows the exact total | Same value on bell, centre heading, and filter chip | A count derived from loaded items presented as the total |
| Dot (unread exists) | Host knows existence but not the total | Dot badge; centre heading without a number | A dot downgraded from a known count, or a count invented from a dot |
| "Just now" / relative time | Host supplies the label and patches it as it ages | Machine-readable `datetime`; absolute time in the accessible name | Component-computed relative time from a client clock |
| Price drop / amount | Host supplies integer poisha and currency | Amount through the price-tag anatomy, taka span isolated | Amount in a push payload, title, or badge |
| Offer | Host asserts marketing kind | "Offer" kind word, why-line, expiry if any, dismiss control | Offer styled as order, security, or account state |
| Push on | Host asserts granted permission and an active subscription for that category | Per-category state in preferences | "Notifications on" merged across categories or channels |
| Delivered | Host has a delivery receipt for that channel | Channel named | Saved preference presented as delivered |

Privacy rules, structural rather than copy-deep:

1. **No PII in titles.** Item titles and bodies never contain a
   full phone number, full address, OTP, PIN, card fragment, or
   another person's name beyond the seller or shop display name
   the shopper already sees in the conversation. Order ids are
   allowed; they are the shopper's own reference.
2. **No read receipts.** Read state is the shopper's own
   bookkeeping. The component emits read intents to the host
   only; a host must not surface inbox read state to a seller
   as "seen". Seller-message read state inside the conversation
   surface is that surface's contract and must be disclosed
   there, never derived silently from this inbox.
3. **No engagement instrumentation.** No impression events, no
   dwell timing, no hover or scroll-depth reporting, no
   per-item analytics identifiers. The only events are shopper
   intents (section 14.4), each carrying entity identity and
   nothing about behaviour.
4. **No link decoration.** The component renders the host href
   byte-for-byte after allowlist validation. It adds no UTM or
   tracking parameters, sets no referrer policy beyond
   `rel="noopener"` on external targets, and never prefetches
   or prerenders a deep link: a prefetch would tell the target
   the shopper "opened" a notification they never touched.
5. **Shared-device honesty.** The centre footer carries a host
   slot for the retention and sign-out line (section 4.4). On
   sign-out the host must clear inbox data and badge state;
   the component renders the guest state (section 10.4) rather
   than the previous account's items. A stale badge surviving
   sign-out is a privacy defect, not a caching detail.
6. **Why-line for anything personalised.** An item that exists
   because of a subscription, a saved item, or an offer segment
   states the reason in one short line ("You asked for price
   drops on this item", "You subscribed to offers"). An item
   with no statable reason does not render as personalised; it
   renders as a plain system item or not at all.

## 3. Item taxonomy

### 3.1 Closed kinds

`kind` is a closed enum. Unknown or absent kind renders the
item in its unavailable form (section 10.5), never as a guessed
order update.

| Kind | Meaning | Icon key | Badge-eligible | Push category |
|---|---|---|---|---|
| `order` | Order-level transition (placed, confirmed, cancelled) | `box` | Yes | Orders |
| `delivery` | Parcel transition (shipped, out for delivery, delivered, attempt failed) | `truck` | Yes | Orders |
| `payment` | Payment state (confirmed, failed, refund-pending charge state) | `ticket` | Yes | Orders |
| `refund` | Refund milestone (initiated, approved, paid, failed) | `return-arrow` | Yes | Orders |
| `return` | Return or exchange transition | `return-arrow` | Yes | Orders |
| `message` | Seller or support message received | `chat` | Yes | Messages |
| `price-drop` | Subscribed price condition became true | `tag` | Yes | Price and stock |
| `stock` | Subscribed back-in-stock or low-stock condition | `package-check` | Yes | Price and stock |
| `voucher` | Owned voucher or coin expiry entering its window | `percent` | Yes | Price and stock |
| `security` | Sign-in, credential, or device event | `shield` | Yes | Security |
| `account` | Account action needed (verify, complete profile step) | `user` | Yes | Security |
| `system` | Service notice affecting the shopper (maintenance window, policy change with date) | `info-circle` | Yes | None; inbox only |
| `offer` | Marketing campaign or personalised offer | `gift` | **No** | Offers, separate consent |

Icon keys are from the delivered manifest only. If `chat` is
absent from the reconciled registry, the fallback is `mail`
until seat 85 assigns it; the component never invents a glyph
(section 22 C9). Kind is never carried by icon or colour alone:
the kind word or its Bangla equivalent is part of the
accessible name, and offer and security kinds also show the
word visibly (section 5.3).

### 3.2 Priority classes

Priority is derived from kind plus host-asserted
`action-required`, never from a host-supplied rank number:

- **Action-required**: `action-required` asserted (failed
  delivery attempt, payment action, security review, expiring
  voucher inside 24 hours). Renders the action line and the
  primary action; push-eligible in its category.
- **Transactional**: order, delivery, payment, refund, return,
  message, security, account without action-required.
- **Subscribed**: price-drop, stock, voucher.
- **Marketing**: offer. Lowest in every arbitration: never
  announces, never pops the badge, never pre-empts, and is the
  first evicted when a host caps list length.

### 3.3 Item states

Orthogonal axes; no axis borrows another's styling:

- Read axis: `unread`, `read`, `pending-read`, `pending-unread`.
  Pending is a host round-trip in flight; styling stays at the
  confirmed state with a pending indicator (section 6.3).
- Target axis: `live`, `expired`, `unavailable`. Expired means
  the fact was true and its window closed (voucher lapsed,
  price rose back); unavailable means the target cannot be
  shown (delisted, conversation closed, permission revoked).
  Both keep the item visible with the reason in words.
- Presence axis: present, `pending-dismiss`, dismissed. Dismiss
  is not read and not delete (section 9).

## 4. Component boundary and surfaces

### 4.1 Three components, one item pattern

- `bz-notification-item` renders one notification as a list
  row: kind disc, title, body, why-line, time, unread cues,
  primary action, and overflow actions (mark read or unread,
  dismiss, delete where allowed). Usable standalone in a host
  page.
- `bz-notification-list` is data-driven: it takes an `items`
  property (structured array, section 14.2), renders thread
  groups and time sections, owns the load-more control, the
  empty, loading, and error states, and patches rows in place
  by entity id. It embeds the item pattern; the pattern block
  is hash-checked against `bz-notification-item` the same way
  button and chip patterns are. A property, not an attribute,
  carries items: notification text must not sit in DOM
  attributes where scrapers, extensions, and view-source read
  it as page content (section 22 C4).
- `bz-notification-centre` is the shell: heading with count,
  filter row, the list, mark-all-read, footer slots for
  preferences and retention copy, and the guest, offline, and
  error presentations. It composes the list; it does not
  re-implement rows.

None of the three fetches, stores, subscribes, or schedules
anything. The host owns data, ordering, persistence, push
subscription, and every confirmation.

### 4.2 Two placements, one anatomy

- **Panel** (`placement="panel"`): slotted into the header's
  `notifications-panel` slot. The header owns wrapper geometry:
  inline size `min(380px, calc(100vw - 2 * gutter))` anchored
  inline-end, full column width below container 768, max block
  size `calc(100dvh - var(--bz-header-h-compact) -
  var(--bz-space-6))`, non-modal disclosure semantics, one panel
  at a time, Escape returns focus to the bell. The centre owns
  its surface, radius, shadow, internal scroll, and content.
- **Page** (`placement="page"`): a full account-area page,
  column capped at `--bz-shell-reading`, same anatomy with
  wider measure and time sections always shown. The page is
  the canonical deep-linkable surface; the panel footer links
  to it ("See all notifications") with a real anchor.

The panel is a window onto the same list, not a summary with
different rules: same order, same grouping, same read honesty,
first batch of 20, load-more inside the panel scroll region.
A panel that shows "recent" items under different ordering
than the page fails review.

### 4.3 What the centre is not

Not a chat surface (message items link to the conversation;
no reply box in the inbox), not an order tracker (delivery
items link to tracking; no timeline in the row), not a
preferences manager (`bz-notification-preferences` is a
sibling; the centre links or slots it), and not a marketing
rail (no recommendations, no "you may also like", no sponsored
items inside the list at any position).

### 4.4 Slots

Named slots only: `preferences` (link or slotted preferences
summary), `retention` (host retention and sign-out line),
`empty-action` (host recovery action in the empty state),
`footer` (host links row). Slot content cannot replace the
heading, count, filter row, mark-all-read, or any item's
disclosure lines. Absent slots render nothing; no demo copy.

## 5. Anatomy and measurements

All sizes are CSS pixels at 100 percent text scale; text roles
scale with the typography spec, targets never shrink below
44px. Spacing from the `--bz-space-*` scale; the px values
below are the scale values, stated so appliers do not guess.

### 5.1 Centre shell

| Part | Measurement |
|---|---|
| Panel surface | `--bz-surface-overlay`, radius `--bz-radius-lg` (16), shadow `--bz-shadow-3`, 1px `--bz-border` |
| Page surface | `--bz-surface`, radius `--bz-radius-lg` at container 768 and up, radius 0 full-bleed below |
| Header row | min block size 56, padding inline 16 (`--bz-space-4`), block 12; heading 17px/24 weight 650; count chip after heading |
| Filter row | block size 52, padding inline 16, gap 8, horizontal scroll with edge fades; chips 36 visual height, 44 hit height |
| Mark-all-read | In header row inline-end, ghost button, min block 44, visible only when unread count is known above zero or dot state with at least one loaded unread item |
| List region | Internal scroll in panel placement, `overscroll-behavior: contain`; page placement scrolls with the page |
| Footer row | min block size 52, padding inline 16, top hairline `--bz-border`; preferences link inline-start, see-all link inline-end in panel placement |
| Retention line | 12px/18 `--bz-text-muted`, padding inline 16, block-end 12 |

### 5.2 Item row

Grid: `[disc 40] [content 1fr] [meta auto]`, column gap 12,
padding block 12, inline 16, min block size 72. Rows are
separated by a 1px `--bz-border` hairline inset to the content
column start (52 from inline-start edge); no card per row, no
shadow, no radius on rows. Elevation 0 always, per the radius
and elevation spec for list items.

- **Kind disc**: 40 by 40, radius `--bz-radius-round`, fill
  `--bz-primary-soft` for transactional, `--bz-surface-muted`
  for subscribed and system, `--bz-warning-tint` for
  action-required, `--bz-surface-muted` for offer. Icon 20px,
  colour `--bz-primary-text` on soft, `--bz-text-muted` on
  muted, `--bz-warning-text` on warning tint. The disc is
  decorative; the kind word is in the accessible name.
- **Title**: 15px/21, weight 600 unread, 500 read, colour
  `--bz-text`, maximum 2 lines, grapheme-safe truncation with
  ellipsis; full title in the accessible name when truncated.
- **Body**: 14px/20, `--bz-text-muted`, maximum 2 lines in
  panel placement, 3 in page placement. Body is host text,
  rendered as text, never markup.
- **Why-line**: 12px/18, `--bz-text-muted`, one line, prefixed
  by no icon; present for subscribed, offer, and personalised
  items, absent otherwise.
- **Action line**: action-required items only; 14px/20 weight
  600 `--bz-warning-text` with `warning-triangle` 16px, stating
  the needed act and its deadline if host-asserted.
- **Meta column**: time label 12px/18 `--bz-text-muted`,
  tabular numerals, aligned inline-end; unread dot below it
  (section 6.1); overflow button 44 by 44 at the row's
  inline-end edge, icon `more-vertical` if assigned, else
  `list` fallback until seat 85 rules (section 22 C9).
- **Primary action**: when the item carries a distinct act
  beyond opening the target (pay now, reschedule, review
  sign-in), a secondary button, min block 44, full content
  column width in panel placement, auto width in page
  placement, placed under the body with 8px gap. Verb-plus-
  object label from the host; amount in label where money
  moves, integer poisha, through the button spec's rules.

### 5.3 Visible kind words

Offer items show the word "Offer" as a chip (badges-chips
taxonomy, neutral kind) before the title. Security items show
"Security" the same way. All other kinds carry the word in
the accessible name only; the disc plus title context is
enough visually, and chip-per-row would become badge soup.
Expired and unavailable items show their state word as a
neutral chip ("Expired", "No longer available") in place of
the kind chip position, never stacked with it.

### 5.4 Group header and time section

- Thread group header: block size 44 minimum, padding inline
  16, background `--bz-surface-muted` in page placement,
  transparent with hairline in panel placement. Contents:
  entity label (order id or seller display name) 13px/18
  weight 650, update count in words ("3 updates"), unread dot
  if any child unread, disclosure chevron 18px (`chevron-down`
  / `chevron-up`). The whole header is one button, 44 hit
  height, `aria-expanded` mirrors state.
- Time section heading ("Today", "Yesterday", "Earlier"):
  13px/18 weight 650 `--bz-text-muted`, padding block 16 top,
  8 bottom, inline 16. A real heading element at the host-
  configured level plus one. Sections derive from host-
  asserted section keys on items, never from client date math
  (section 7.3).

### 5.5 Load-more and end of list

Batch size 20, per Phase 1. The control is `bz-load-more`
behaviour embedded in the list: full-width secondary button,
min block 48, label "Show older notifications" with remaining
count only when the host knows the exact total ("Show older
notifications, 37 more"). Loading state keeps the button
geometry with pending label; error state keeps loaded items
and offers retry in place; end state replaces the button with
a status line ("You are up to date" is banned unless unread is
confirmed zero; the honest end line is "No older
notifications" plus the retention line). Nothing auto-loads
on scroll; no IntersectionObserver inside the component.


## 6. Read and unread honesty

### 6.1 Unread is three cues, never colour alone

An unread row carries all three: an 8px dot
(`--bz-primary` fill, `--bz-radius-round`) in the meta column,
title weight 600 against read weight 500, and the word
"Unread" at the start of the accessible name. Read rows have
no dot and no word. The row background is identical for read
and unread in both themes: a tinted unread background was
rejected because it makes read rows look disabled and fails
greyscale separation at small sizes (section 22 C2). In
forced-colors the dot maps to `Highlight` and weight plus
word remain, so the state survives with hue removed.

### 6.2 What marks read, and what never does

Marks read, each only after host confirmation:

- Activating the item's primary link or primary action, when
  the host asserts that opening the target resolves the item.
  The host may keep an action-required item unread after
  opening if the act is still outstanding; the component
  renders whichever state the host patches back.
- The item's mark-read control in its overflow menu.
- Mark-all-read, scoped to exactly what its label says
  (section 6.5).

Never marks read:

- Opening or closing the panel or page.
- Scrolling an item into view, hovering, focusing, or
  expanding its thread group.
- Receiving, seeing, or dismissing a push notification.
  Tapping a push opens the target; the read transition still
  requires the host's confirmation rule above.
- Time passing. Items do not auto-read after 24 hours or any
  other interval; ageing is retention policy, stated in the
  footer, not a read state.
- Dismissing the item. Dismiss hides; the unread count
  decrements only if the host's policy says dismissed-unread
  leaves the count, and that policy is stated in the
  retention line. Default contract: dismissed unread items
  leave the count, because the shopper acted on them; the
  item remains retrievable in the all filter with its unread
  state intact until retention expiry.

### 6.3 Controlled transitions and failure

The component never flips read styling on its own. Activation
emits the intent event; the row enters `pending-read`
(spinner arc 16px in place of the dot, row otherwise
unchanged, controls `aria-disabled` not removed); the host
patches `state` and the row settles. On host failure the row
returns to unread and the centre's polite status region
announces "Could not mark as read. It is still unread." No
toast for this failure; the row itself is the source surface.
Mark-unread is the exact mirror and is always available on a
read item: read is reversible bookkeeping, not a one-way
ratchet the shopper can fall into by misclick.

### 6.4 Badge synchronisation

One host value feeds the bell badge, the centre heading count,
and the unread filter chip; disagreement between any two is a
host defect the composed fixture checks (NC-14).

- Exact count known: bell shows the number, capped visually
  at 99 plus with the exact count in the accessible name;
  heading reads "Notifications, 12 unread"; filter chip reads
  "Unread, 12".
- Existence known, total unknown: bell shows the dot; heading
  reads "Notifications" with no number; chip reads "Unread"
  with no number. The component never counts loaded rows and
  presents the result as the total.
- Confirmed zero: no badge, heading "Notifications", chip
  "Unread, 0" only if the host asserts the zero; mark-all-read
  absent.
- Unknown (host has not loaded state): no badge, and the
  centre renders its loading state, never an empty state.
  Absent badge means unknown, not zero, everywhere in this
  system; the centre must not contradict it by claiming
  emptiness.
- Invalid count (negative, fractional, non-numeric): treated
  as unknown. Never clamped to zero, never rounded.
- Offer items are excluded from every count in this section
  (decision 3). The offers filter chip carries its own count
  under the same exact-or-absent grammar.
- Badge pop: once on increase only, scale 1.2, 180ms
  (`--bz-duration-2`), coalesced during the pop, removed
  entirely under reduced motion with the count patching in
  place. Decreases and mark-all never pop. Marketing arrivals
  never pop because they never enter the count.

### 6.5 Mark-all-read scope honesty

The control's label states its scope, and the scope is the
host's whole unread set, not the loaded batch: "Mark all as
read" only when the host will mark every unread item;
otherwise the label must say what it does ("Mark these 20 as
read"). A button that marks the loaded page while implying
the whole inbox is a honesty defect. The control is disabled
with reason, not hidden, while a mark-all round-trip is
pending; on failure, counts and rows remain at confirmed
state and the status region announces the failure. Mark-all
never touches offer items' read state unless the offers
filter is active and the label says so.

## 7. Grouping and ordering

### 7.1 Thread groups

Items sharing a host `group-id` (order id, parcel id, or
conversation id) form a thread group when they are contiguous
in host order. Presentation:

- Collapsed (default): one row rendering the latest item in
  full, with the group header above it (section 5.4) and a
  disclosure line under the body: "2 earlier updates" as a
  text button, min block 44 hit height. The latest item's
  read state is its own; the group header dot shows if any
  child is unread, including hidden earlier ones, so collapsing
  never hides unread existence.
- Expanded: all children render in chronological order,
  oldest first inside the group, so the story reads forward;
  the list outside the group remains newest first. Each child
  keeps its own time, state, and actions. Expanding marks
  nothing read.
- A group of one renders as a plain item with no header.
- Non-contiguous items with the same `group-id` render as
  separate groups with the same label. The component never
  merges across intervening items and never reorders host
  data to force contiguity; a host that wants one thread
  supplies contiguous order.

### 7.2 Ordering contract

The host supplies items newest first by occurrence time. The
component renders host order exactly and validates only
identity uniqueness: duplicate entity ids render once, first
occurrence wins, and the duplicate is a validator-visible host
defect. The component never sorts by kind, priority,
predicted interest, or read state. Unread items do not float
above read items; the unread filter exists for that need, and
floating would make the all list's completeness unverifiable
by eye.

### 7.3 Time sections

In page placement, and in panel placement when the list spans
more than one day, items carry a host-asserted `section` key
(`today`, `yesterday`, `earlier`) and the list renders section
headings at key changes. The component performs no date math:
"today" is a host fact in Asia/Dhaka, and a client in another
timezone must not re-bucket the shopper's history. A missing
section key renders no heading for that run; a wrong key is a
host defect, not something the component repairs silently.

### 7.4 Filters

Closed filter set: `all`, `unread`, `orders`, `messages`,
`offers`. The filter row is a segmented control of chips with
`aria-pressed`, host-controlled value, cancelable change
event. Filtering is host work: the component emits the intent
and renders the items it is given; it never filters the loaded
array itself, because a client-side filter over a partial
batch would present a partial result as complete. Each filter
has its own empty state (section 10.3) and its own count
grammar. The offers filter is last and visually separated by
an 8px extra gap: marketing is present, labelled, and never
interleaved into the transactional stream's first screen
unless the shopper chooses `all`, where offers still carry
their chip and why-line.

## 8. Deep-link targets

### 8.1 Target contract

Every live item carries a structured target: `href`,
`target-kind` (closed: `order`, `parcel-tracking`,
`conversation`, `product`, `voucher-wallet`, `account`,
`security-settings`, `preferences`, `external`), and
`entity-id`. The title is the link; a stretched-link
pseudo-element makes the whole row activate the title link,
with the overflow button and primary action raised above it
as separate controls. There is exactly one link per item;
the body text is never a second link, and no nested
interactive elements exist.

- Internal hrefs are same-origin paths from the host
  allowlist grammar (relative path, no scheme-relative, no
  `javascript:`, no data URLs). Invalid href renders the
  item unlinked with its state word, never a repaired guess.
- External targets are offer-kind only, carry the `external`
  icon 14px after the title, `rel="noopener"`, and the
  accessible name suffix "opens external site". A
  transactional item pointing off-origin is invalid data and
  renders unlinked.
- The link lands on the entity in the state the item
  describes: the parcel, not the order list; the conversation,
  not the inbox; the voucher in the wallet, not the home
  page. Landing on a generic page is a host defect the
  acceptance fixture names (NC-22).
- Authentication: a deep link that requires sign-in lands on
  sign-in with a return path to the entity, never on a page
  that exposes the entity to a guest. The component renders
  the href it is given; the host owns the gate, and the
  fixture checks the guest path.

### 8.2 Dead targets

When the target dies, the item stays and says so: expired
voucher, price condition ended, product delisted, conversation
closed, order purged past retention. The row loses its link,
gains the state chip, keeps its time and body as history, and
offers dismiss. Silent removal of a dead-target item while
the shopper is looking at the list is banned; removal happens
on next load under the stated retention policy, or on the
shopper's dismiss.

### 8.3 Activation events

Activating the link emits `bz-notification-activate` with
entity id, kind, target-kind, and read state before
activation, then navigation proceeds unless the host cancels.
The event exists so the host can confirm the read transition;
it is not an analytics hook and carries no position index, no
dwell, and no referrer beyond target-kind.

## 9. Dismiss, delete, and retention

Three distinct verbs, never merged:

- **Dismiss**: hide from the default list; retrievable in the
  all filter until retention expiry; reversible through an
  undo toast (the highest-value toast job) with a 10 second
  window. Available on every kind.
- **Delete**: permanent removal, host-confirmed, labelled
  irreversible before it runs, no undo. Available only where
  host policy allows; transactional history inside its
  retention window may refuse delete with the reason stated
  ("Order records are kept for 2 years"), never a silent
  missing control where the shopper expects one. Where delete
  is refused by policy, the overflow menu shows the retention
  line instead.
- **Mark read or unread**: bookkeeping only (section 6).

Swipe-to-dismiss is permitted as an accelerator toward
inline-end with a 72px threshold, never from the overflow
button or primary action, and never the only path: the
overflow menu always carries the same verbs. Under reduced
motion the row is removed instantly with identical timing and
undo window; there is no slide-faster variant.

Retention is host policy stated in the footer slot in plain
words with a duration ("Notifications are kept for 90 days").
The component invents no retention claim; absent the slot,
no retention line renders and no item expires by component
action.

## 10. States

### 10.1 Loading

First load: 4 skeleton rows at exact item geometry (disc 40,
title bar 60 percent width, body bar 85 percent, time bar
32px), static flat `--bz-surface-muted` blocks, no shimmer,
`aria-hidden` on skeletons, one polite status "Loading
notifications" outside the busy container. Skeleton appears
after 300ms; before that the panel opens with heading and
filter row only, so a fast load never flashes bones. Load-more
loading keeps loaded rows untouched. A refresh that replaces
items patches by id and preserves scroll position and focus;
if the focused row is removed by the refresh, focus moves to
the next row's link, or the heading if none, never to body.

### 10.2 Error

Load failure renders the error presentation, never emptiness:
`empty-inbox` scene with the error overlay treatment from
scenes B, heading "Notifications could not be loaded", cause
line stating that unread state is unknown, retry primary
action. The badge keeps its last confirmed value; an error
never zeroes it. Partial failure (list loaded, counts failed)
renders items with heading count absent and a status line
"Unread count unavailable"; the two facts fail independently
because they are independent host facts.

### 10.3 Empty states

`bz-empty-state` kind `inbox`, scene `empty-inbox` (envelope
tray, dashed missing letter), size sm (72) in panel placement,
md (120) in page placement. Reason drives copy:

| Situation | Reason | Heading | Primary action |
|---|---|---|---|
| Signed in, confirmed zero items ever | `first-run` | "No notifications yet" | "Track an order" or host empty-action |
| All dismissed or retention-cleared | `cleared` | "Inbox cleared" | Undo if inside window, else browse |
| Filter with no matches (unread, orders, messages, offers) | `no-match` | "No unread notifications" (per filter) | "Show all notifications" |
| Guest | `gated` | "Sign in to see notifications" | Sign-in, phone-first |
| Load failed | `error` | "Notifications could not be loaded" | Retry |
| Service paused for region | `unavailable` | "Notifications are paused" | Host status link |

First-run and cleared never share a heading. The unread
filter's empty state is good news stated plainly, with no
celebration art and no offer injected into the space: an
empty unread list is not a marketing slot. Empty copy never
claims zero unread unless the host confirmed zero; unknown
renders loading or error, never empty.

### 10.4 Guest and signed-out

The bell is signed-in only by default (header ruling); hosts
omit it for guests. If the centre itself is reached by a
guest (deep link, sign-out while open), it renders the gated
empty state with sign-in action and no item data, no counts,
and no residue of the previous account. Sign-out while the
panel is open closes the panel and clears the badge in the
same frame the host patches auth state.

### 10.5 Invalid item data

An item with unknown kind, missing title, or missing entity
id renders as an unavailable row: neutral disc with
`info-circle`, title "Notification unavailable", time if
valid, dismiss control, no link, no body. One malformed item
never blanks the list and never borrows a neighbour's data.
Invalid read state renders as unread styling without the
word claim in the count: the row is visually unread, the
accessible name says "Notification, state unavailable", and
the host count is unaffected because counts are host facts,
not row sums.

### 10.6 Offline

Offline is a host-asserted state on the centre: banner line
under the header ("You are offline. Showing notifications
from 2:41 pm." with host-supplied checked-at), items remain
readable and links remain activatable, mark-read and dismiss
intents queue only if the host asserts queueing; otherwise
those controls are disabled with the reason in the banner.
The component never detects connectivity itself and never
presents stale data as fresh: the checked-at time is part of
the claim.

## 11. Push consent and preferences interface

The centre does not own push. It renders the interface points
and enforces the ethics at its seam; `bz-notification-
preferences` and the host own subscription mechanics.

### 11.1 Permission states, stated honestly

Host-asserted `push-state`: `granted`, `denied`, `default`
(not asked), `unsupported`, `unknown`. The footer preferences
line states the fact per category where the host supplies it
("Order updates by push: on. Offers by push: off.") and links
to preferences. Absent host assertion, no push line renders;
the component never reads `Notification.permission` itself,
because a component that probes permission is a component
that can be made to nag.

### 11.2 The soft prompt

A soft prompt may render only inside the centre or preferences
surface, only after a value moment the host asserts (order
placed, first seller message, price-drop subscription
created), and only when `push-state` is `default`. Anatomy:
one heading stating what will be sent, one line stating how
often ("Order updates only, usually 3 to 5 messages per
order"), category checkboxes with offers unchecked and
separate, primary "Turn on" and secondary "Not now" at equal
visual weight, no confirm-shaming copy, no pre-checked boxes.
"Not now" emits the decline intent; the host remembers it with
a long cooldown (minimum 90 days or until the next distinct
value moment, whichever is later) and the prompt never
reappears on another surface to circumvent the decline.
Denied state renders instructions for browser settings in
generic words and no re-prompt control. The native permission
request fires only from the shopper's tap on "Turn on", never
from rendering, scrolling, or opening the panel.

### 11.3 Frequency and quiet hours

Caps are host policy stated in preference copy, enforced by
the host, and summarised where the shopper consents: push
caps per category, quiet hours for non-transactional
categories (default contract: no subscribed or offer push
between 10 pm and 8 am Asia/Dhaka; transactional exceptions
only for action-required delivery events), marketing push at
most one per day and only with offers consent. The component
renders the host's stated policy; it invents no cap and
promises no frequency the host has not asserted.

### 11.4 Push payload privacy

Push title and body are generic by default: "Order update",
"Your parcel is out for delivery", "New message from a
seller". No amounts, no addresses, no phone numbers, no
message body text, no OTP, ever, because lock screens are
shared surfaces. The deep link requires authentication before
showing entity detail. A host that puts money or PII in a
push payload fails the acceptance fixture by string scan of
its payload templates (NC-33).

## 12. Toast seam and arrival behaviour

- A new inbox item arriving while the shopper browses patches
  the badge (pop once on increase, section 6.4) and does
  nothing else by default: no toast, no focus move, no panel
  auto-open. Action-required arrivals may additionally use
  the host's polite live region once, with the item title;
  marketing arrivals never announce.
- If the panel is open when an item arrives, the new row
  inserts at its chronological position without moving focus
  or scroll anchor; a status line "1 new notification" appears
  above the list with a button that scrolls to it. Rows never
  insert above the shopper's reading position silently.
- Toasts remain echoes of the shopper's own actions: dismiss
  undo, mark-all confirmation only when the centre is closed
  by the time the host confirms, copy confirmations inline.
  One announcement per user action page-wide: if the centre
  status region announces, no toast repeats it.
- During cart and checkout, arrival announcements are
  suppressed entirely; the badge still patches. Nothing in
  this slice interrupts a payment.

## 13. Responsive behaviour

| Container | Panel | Page |
|---|---|---|
| Below 768 | Full column width at gutter insets; item padding inline 16; body 2 lines; filter row scrolls | Full-bleed surface, radius 0; same row anatomy |
| 768 to 1023 | 380 panel anchored inline-end; body 2 lines | Reading column, radius lg, body 3 lines |
| 1024 and up | 380 panel; header labelled bell | Reading column centred; group headers gain muted background |

At 320px width the row grid holds: disc 40, gap 12, content
minimum 0 with truncation, meta column 44 including overflow
button. Title and body truncate grapheme-safely; the time
label never truncates below its full text; the overflow
button never shrinks below 44. Large text scale (200 percent)
stacks the meta column under the content: time and dot move
to a row under the body, overflow button stays inline-end,
and no horizontal scroll appears at any width. Landscape
phones use the panel max-block-size rule unchanged; internal
scroll absorbs the short viewport.

## 14. API (Phase 1 grammar)

Closed attribute types, one copied parser per type; invalid
renders unavailable, never zero, never a default choice. No
data defaults ever; only presentational and mechanical
defaults are permitted, and each is named below. Every
attribute has a camelCase property; pre-upgrade property
capture; controlled state throughout: the component emits
intents and renders host-patched state, it never mutates its
own data. Named slots only; private internals; literal event
names, never dynamically constructed.

### 14.1 `bz-notification-centre` attributes

| Attribute | Type | Meaning |
|---|---|---|
| `placement` | enum `panel` / `page` | Mechanical; absent renders `page` |
| `state` | enum `loading` / `ready` / `error` / `guest` / `offline` | Host-asserted surface state; absent renders loading, never empty |
| `unread-count` | count | Exact badge-eligible unread total; absent means unknown |
| `unread-dot` | boolean presence | Unread exists, total unknown; count wins if both asserted, and asserting both is a host defect |
| `offers-count` | count | Exact unread offer total for the offers chip; absent means unknown |
| `filter` | enum `all` / `unread` / `orders` / `messages` / `offers` | Controlled; absent renders `all` as presentation only, host owns the value |
| `push-state` | enum `granted` / `denied` / `default` / `unsupported` / `unknown` | Host-asserted; absent renders no push line |
| `checked-at` | offset datetime | Freshness for offline and stale presentations |
| `heading-level` | int 1 to 4 | Mechanical; absent renders 2 |
| `lang` / `dir` | standard | Inherited; drives strings and logical layout |

Properties: `items` (array, section 14.2), `strings` (host
string overrides from the catalog, section 16), `loadMoreState`
(`idle` / `loading` / `end` / `error`), `remainingCount`
(exact or absent). Methods: `focusHeading()` for host routing
after navigation; no method mutates data. There is no
`markAllRead()` method: mark-all is a shopper intent through
the control and its event, not an imperative host shortcut
that bypasses the label-scope contract.

### 14.2 Item object schema (list `items` property)

```text
{
  id: string (required, unique, unlocalised),
  kind: closed enum (section 3.1),
  state: "unread" | "read" | "pending-read" | "pending-unread",
  title: string (host text, required),
  body: string (optional),
  why: string (optional, required for subscribed and offer),
  occurredAt: offset datetime (required),
  timeLabel: string (host-formatted, required with occurredAt),
  section: "today" | "yesterday" | "earlier" (optional),
  groupId: string (optional), groupLabel: string (with groupId),
  actionRequired: boolean, actionLabel: string,
  target: { href, targetKind, entityId } | null,
  targetState: "live" | "expired" | "unavailable",
  amountPoisha: integer, currency: "BDT" (optional pair),
  dismissible: boolean, deletable: boolean,
  retentionNote: string (when deletable is false by policy)
}
```

Unknown fields are ignored; missing required fields render
the unavailable row (section 10.5). Money is integer poisha
plus currency or absent as a pair; a float amount invalidates
the amount only, never the row. The component formats no
money itself: amounts render through the replicated price-tag
anatomy with the taka symbol in its isolated span.

`bz-notification-item` standalone mirrors the schema as
attributes for scalar fields (`entity-id`, `kind`, `state`,
`title`, `time-label`, `occurred-at`, `href`, `target-kind`,
`amount-poisha`, `currency`, boolean presence for
`action-required`, `dismissible`, `deletable`) with `body`
and `why` as named slots, so long text never sits in
attributes.

### 14.3 List attributes

`state` (as centre), `load-more-state`, `remaining-count`,
`group-expanded-ids` is a property (array of group ids),
controlled by the host so expansion survives re-render and
back navigation. The list emits intents; it holds no private
expansion or filter state.

### 14.4 Events

All events bubble and are composed; identity first and
unlocalised in every payload; no-op suppression everywhere
(activating the already-active filter emits nothing;
mark-read on a read item emits nothing).

| Event | Cancelable | Payload |
|---|---|---|
| `bz-notification-activate` | Yes (host may veto navigation) | `id`, `kind`, `targetKind`, `entityId`, `state` |
| `bz-notification-mark-read` | Yes | `id`, `previousState` |
| `bz-notification-mark-unread` | Yes | `id`, `previousState` |
| `bz-notification-mark-all-read` | Yes | `scope` (`all` / `loaded` / `offers`), `filter` |
| `bz-notification-dismiss` | Yes | `id`, `kind`, `state` |
| `bz-notification-delete` | Yes | `id`, `kind` |
| `bz-notification-group-toggle` | Yes | `groupId`, `expanded`, `previousExpanded` |
| `bz-notification-filter-change` | Yes | `value`, `previousValue` |
| `bz-notification-load-more` | No | `loadedCount` |
| `bz-notification-retry` | No | `reason` (`load` / `count` / `load-more`) |
| `bz-push-consent` | Yes | `categories` (array), `decision` (`granted-intent` / `declined`) |

Payloads never contain title, body, amount, href, or any
shopper text: events are intents with identity, safe to log
without becoming a content leak. The never-log-detail warning
from the event audit applies to host handlers that enrich
payloads with item content.

## 15. Accessibility

- Landmarks and headings: panel placement is the header's
  `role="region"` wrapper with the host panel label; the
  centre heading is a real heading inside it. Page placement
  is the page `main` content with heading level from
  `heading-level`. Filter row is a group with an accessible
  label ("Filter notifications"); chips are buttons with
  `aria-pressed`, never tabs, because the list below is not a
  tab panel and arrow-key tab semantics would promise panel
  behaviour that does not exist.
- List semantics: items are list items in a list; group
  headers are buttons with `aria-expanded` and
  `aria-controls` naming the group's child list inside the
  same shadow root; IDREFs never cross the shadow boundary.
  No `role="menu"` or `menuitem` anywhere: overflow actions
  are a disclosure of plain buttons, following the header
  panel ruling.
- Accessible name per item, template order: state word
  ("Unread" when unread), kind word, title, time absolute,
  action-required line when present, target suffix when
  external. Example: "Unread. Delivery. Your parcel is out
  for delivery. Today, 2:41 pm." The overflow button name is
  "More actions for: {title}". Mark controls name their
  object: "Mark as read: {title}".
- Focus: opening the panel never moves focus (header
  disclosure law); Tab order is bell, heading region controls
  in DOM order (mark-all, filters), rows in order, load-more,
  footer. Focus ring is the double ring from the focus spec,
  inset variant inside the scrolling list so the ring is
  never clipped by the scroll container; scroll-padding on
  the list region equals ring footprint plus 4.
- Live regions: exactly one polite status region in the
  centre, outside the busy list container, for mark failures,
  arrival line, and load-more completion ("20 older
  notifications loaded"). No assertive region: nothing in an
  inbox is an emergency, and security items announce through
  their own surface if the host judges urgency. The badge
  itself is not a live region; count changes patch in place
  and are read on next encounter, except the single
  action-required arrival announcement in section 12.
- Keyboard: every control is a native button or anchor.
  Escape behaviour belongs to the header overlay stack in
  panel placement. No roving tabindex in the list: rows
  contain multiple controls, so plain Tab order is the honest
  model; arrow-key list navigation is rejected for v1
  (section 21).
- Targets: overflow button, filter chips, group header,
  disclosure line, and primary action all present at least
  44px hit height; the stretched row link's hit area is the
  full row, minimum 72 block size.
- Truncation never hides the only copy: truncated title or
  body is complete in the accessible name; the why-line and
  action line never truncate.

## 16. Bangla, numerals, and RTL

- Whole-template strings, never concatenated fragments. The
  catalog keys for this slice: heading, unread count template
  (singular and plural), filter labels, mark-all scopes,
  mark read and unread, dismiss, delete, retention templates,
  empty headings and causes per reason, load-more with and
  without remaining count, time section labels, kind words,
  state words (unread, expired, unavailable), push soft-prompt
  templates, offline banner with checked-at, failure lines.
  Host overrides arrive through the `strings` property;
  absent keys fall back to the component's English catalog,
  never to a half-translated template.
- Bangla reference copy (host may override; templates keep
  placeholders whole): heading "বিজ্ঞপ্তি"; unread chip
  "অপঠিত"; mark all "সব পঠিত হিসেবে চিহ্নিত করুন"; filters
  "সব", "অর্ডার", "বার্তা", "অফার"; empty first-run heading
  "এখনো কোনো বিজ্ঞপ্তি নেই"; load-more "আগের বিজ্ঞপ্তি দেখুন";
  sections "আজ", "গতকাল", "আগের". Bangla line-height from the
  typography spec applies to title and body; row min block
  size grows rather than clipping.
- Numerals: badge count and amounts use Latin numerals with
  tabular figures (price and identifier rule); prose counts
  in headings and chips follow the host numeral setting,
  Bengali by default in Bangla prose. Order ids are
  identifiers: Latin, mono only where the typography spec
  allows, bidi-isolated.
- RTL: logical properties everywhere; disc at inline-start,
  meta at inline-end, hairline inset mirrors, panel anchors
  inline-end, swipe-to-dismiss toward inline-end. Icons:
  `bell`, `box`, `truck`, `tag`, `gift`, `shield`, `user`,
  `info-circle`, `percent`, `package-check` keep; `return-arrow`
  and `external` flip per the registry; `chat` follows its
  registry value. Time labels and amounts are bidi-isolated
  spans so a Bangla title containing an order id or taka
  amount never reorders.
- Dates and times are host-formatted for Asia/Dhaka with
  offset in `occurredAt`; the component renders the label and
  the machine datetime and performs no timezone conversion.

## 17. Dark, forced-colors, reduced motion

- Dark: tokens only, no second anatomy. Surface tiers follow
  the dark lightness ladder (panel on `--bz-surface-overlay`,
  rows on the centre surface, group header on
  `--bz-surface-muted`); disc fills use the dark soft-tint
  recipes from the colour specs; unread dot uses dark
  `--bz-primary`; no raw hex in component CSS beyond token
  fallbacks copied from the canonical colour tables.
- Forced-colors: closed system-colour vocabulary from the
  focus spec. Row hairlines `CanvasText` at reduced emphasis
  via `GrayText` only where the mapping table allows; unread
  dot `Highlight`; kind disc border `ButtonText` with icon
  `ButtonText`; chips selected state `Highlight` background
  with `HighlightText`, plus weight; focus ring system
  colours per the double-ring mapping; `forced-color-adjust:
  none` banned with no exceptions in this slice. The
  empty-inbox scene follows its own forced-colors rule:
  silhouette and dashed letter survive without hue.
- Reduced motion (`prefers-reduced-motion` or host
  `motion="reduce"`): panel appears and disappears instantly
  with identical geometry, focus, and inert behaviour; badge
  pop removed, count patches in place; row insert and dismiss
  instant with identical undo window; group expand and
  collapse instant with chevron swap, height animation
  banned in both modes; skeleton static; spinner becomes
  static arc plus status text. End states are identical in
  both modes; movement is never the only signal of any state
  in this slice. No shake, no pulse, no travelling dot, in
  any mode.

## 18. Motion (full-motion mode)

Transform and opacity only, from the motion tokens:
panel entry fade plus 4px translate toward block-start over
`--bz-duration-2` (180ms); row arrival fade over
`--bz-duration-1` (120ms) with no height animation, the row
occupying final geometry from first frame so nothing below
it jumps; dismiss fade plus inline-end translate 24px over
`--bz-duration-2`, geometry released at animation end;
badge pop scale 1.2 over `--bz-duration-2` once on increase;
chip selection no motion. Concurrency budget: at most one
row animation and the badge pop at once; bulk changes
(mark-all, filter swap, load-more append) are instant
patches, never staggered cascades. A list that performs its
own updates is a list that cannot be read while it changes.

## 19. Performance and size

- Item pattern plus list plus centre: each file at most
  4.5KB gzip; the trio at most 11KB gzip combined, verified
  by script. Icon bodies embedded are only the kinds in
  section 3.1 plus `chevron-down`, `chevron-up`, `external`,
  `warning-triangle`, and the overflow key; manifest hash
  drift check applies to every embedded body.
- DOM cap: at most 100 rendered rows (5 batches) in the
  panel; beyond that the panel footer see-all link is the
  continuation and load-more is replaced by that link with
  the remaining count stated. Page placement caps at 200
  rows with pagination continuation owned by the host.
  Virtualisation rejected, per Phase 1.
- No layout thrash on patch: row updates touch only the
  changed row's text, dot, and weight; count patches touch
  only the badge and heading text nodes.
- No images in rows. Seller avatars, product thumbnails, and
  brand logos are rejected for v1: they add tracking-shaped
  network requests, layout risk, and a second identity claim
  beside the kind disc (section 21).

## 20. Validator rules

Static gates the Phase 3 applier adds, named for this slice:

- NC-V1: zero emoji codepoints in the three files and in
  showcase demo data for them.
- NC-V2: no `localStorage`, `sessionStorage`, `document.cookie`,
  `fetch`, `XMLHttpRequest`, `sendBeacon`, `Notification`,
  `serviceWorker`, `geolocation`, or `IntersectionObserver`
  tokens in the three files.
- NC-V3: no raw hex outside token fallbacks; no
  `backdrop-filter`; no `forced-color-adjust`; logical
  properties only (no `left`, `right`, `margin-left`, and
  kin in component CSS).
- NC-V4: icon keys referenced are a subset of the manifest;
  embedded bodies hash-match the manifest.
- NC-V5: event names are literal strings from section 14.4;
  no dynamic event construction; payloads contain no title,
  body, amount, or href keys.
- NC-V6: no default item data, no demo notifications, no
  fallback timestamps in component code; showcase data is
  fictional, labelled, and lives in the showcase only.
- NC-V7: attribute parsers are the copied canonical parsers;
  invalid count, kind, and href fixtures render the
  unavailable forms.
- NC-V8: strings catalog keys complete for English and
  Bangla; no concatenated template fragments in code.

## 21. Rejected for v1, with reasons

| Feature | Ruling | Reason |
|---|---|---|
| Auto-mark-read on panel open | Rejected | Opening is not reading; it destroys the unread record the shopper opened the panel to inspect |
| Engagement or importance ranking | Rejected | A reordered inbox cannot be verified complete; chronology plus filters is the honest model |
| Arrow-key roving list navigation | Rejected | Rows hold multiple controls; roving tabindex would hide controls from Tab order |
| Reply box on message items | Rejected | Conversation belongs to the conversation surface with its own disclosure rules |
| Product thumbnails and seller avatars in rows | Rejected | Network-shaped identity claims, layout risk, tracking surface; kind disc plus words suffice |
| Bundled digest items ("5 updates") invented by the component | Rejected | Grouping is by host thread identity only; invented bundles hide facts |
| Snooze or remind-me-later | Rejected | A second scheduling state with its own honesty surface; dismiss plus retention covers v1 |
| Read receipts to sellers | Rejected permanently | Section 2 rule 2; the shopper's bookkeeping is not the seller's signal |
| Inbox search | Rejected for v1 | Filters plus chronology cover the volume; search over personal data needs its own privacy pass |
| Multiple inboxes per account or shop | Rejected | One shopper, one record; seller-side notifications are a different product surface |

## 22. Conflicts and the side taken

- **C1. Badge count scope.** Header grammar says the bell
  badge is "notifications unread" without qualification; this
  spec excludes offer items from the count. Side taken:
  exclusion. A marketing arrival must not manufacture the
  same urgency signal as a failed delivery; offers carry
  their own chip count. Audit seat 97 to ratify the header
  wording amendment.
- **C2. Unread row background.** Common inbox patterns tint
  unread rows; the cards and surfaces spec warns tinted rows
  read as disabled and weaken greyscale separation. Side
  taken: no tint; dot plus weight plus word.
- **C3. Grouping versus pure chronology.** Phase 1 requires
  thread grouping and load-more chronology. Side taken:
  contiguous thread groups inside a chronological list,
  oldest-first inside an expanded group, no cross-list
  merging (section 7).
- **C4. Data-driven list versus slotted items.** Sibling list
  specs (wishlist) slot item children; grouping, dedupe, and
  partial-failure honesty need the list to see structured
  data, and notification text should not sit in attributes.
  Side taken: `items` property on the list, standalone item
  component sharing the hash-checked pattern.
- **C5. Transactional push default.** Hosts commonly treat
  order push as implied by purchase; Phase 1 consent ethics
  require a value-moment soft prompt. Side taken: soft
  prompt at order placed, offers separately default-off,
  decline remembered with cooldown.
- **C6. Relative time computation.** Convenience argues the
  component computes "2 hours ago"; staleness and clock skew
  argue host labels. Side taken: host-formatted `timeLabel`
  plus machine `occurredAt`; the component does no date math.
- **C7. Filter chips versus tabs.** Tabs promise panel
  semantics and arrow-key behaviour; filtering is host work
  over a partial batch. Side taken: pressed-state chips,
  host-controlled, no tab roles.
- **C8. Panel versus page duplication.** Two placements risk
  divergent rules. Side taken: one anatomy, one ordering, one
  read contract; panel is a window, page is canonical.
- **C9. Undelivered icon keys.** `chat` and `more-vertical`
  are referenced; the integration notes record `settings`
  and `more-vertical` as unowned gaps. Side taken: fallbacks
  named (`mail`, `list`), no invented glyphs; seat 85 or 97
  assigns or ratifies absence.
- **C10. Dismissed-unread count policy.** Hosts differ on
  whether dismissing an unread item decrements the badge.
  Side taken: default contract decrements, item retrievable
  in all filter, policy stated in the retention line so the
  behaviour is never a surprise.
- **C11. Bell fill meaning.** `bell-fill` means panel open or
  current destination (header ruling), never "has unread".
  Side taken: header ruling stands; unread is the badge's
  job, fill is the destination's.

## 23. Acceptance checks

Measurable; each is a fixture assertion, not a review opinion.
Composed fixtures include the header with the centre slotted
into `notifications-panel`, and the page placement standalone.

- NC-01: Panel opens from the bell with focus unmoved;
  `aria-expanded` mirrors visibility; Escape closes and
  returns focus to the bell; focus never lands on body.
- NC-02: Opening, closing, scrolling, and group-expanding
  emit zero mark-read events and change zero row states.
- NC-03: Activating an unread item emits
  `bz-notification-activate` then, on host confirmation,
  patches that row only; badge decrements by exactly one;
  focus and scroll position are preserved.
- NC-04: Host failure on mark-read leaves the row unread,
  badge unchanged, and announces the failure once in the
  polite region; no toast appears.
- NC-05: Mark-unread on a read item restores dot, weight,
  name word, and badge increment after confirmation.
- NC-06: Unread rows carry dot, weight 600, and the name
  word; read rows carry none of the three; row backgrounds
  are identical in light, dark, and greyscale captures.
- NC-07: Exact count 137 renders badge "99+" visually and
  "137 unread notifications" in the accessible name; heading
  and chip show 137.
- NC-08: Dot state renders no number anywhere; unknown state
  renders loading, never empty; confirmed zero renders the
  cleared or first-run empty state per host reason.
- NC-09: Invalid counts (negative, fractional, text) render
  as unknown; the badge never shows 0 for them.
- NC-10: An offer arrival changes no badge, pops nothing,
  announces nothing, and increments only the offers chip.
- NC-11: Offer items show the Offer chip and why-line in
  every filter including `all`; no offer renders with
  transactional disc fill or security wording.
- NC-12: Mark-all label scope matches host behaviour in the
  fixture: whole-inbox label only when the host marks the
  whole set; loaded-batch scope labelled with its number.
- NC-13: Mark-all failure leaves every row and count at
  confirmed state and announces once.
- NC-14: Bell badge, heading count, and unread chip agree in
  every fixture state, including after mark, dismiss, and
  arrival patches.
- NC-15: Thread group collapsed shows latest item, header
  label, update count in words, and header dot when any
  hidden child is unread; expanding shows children oldest
  first and marks nothing read.
- NC-16: Non-contiguous same-group items render as separate
  groups; host order is never re-sorted in any fixture.
- NC-17: Duplicate entity ids render once; unknown kind,
  missing title, and invalid href each render the
  unavailable row without affecting neighbours.
- NC-18: Load-more appends exactly the next host batch
  (20 in fixtures), preserves focus and scroll anchor,
  announces completion once, and renders the honest end line
  with no "up to date" claim unless unread is confirmed zero.
- NC-19: Filter change emits cancelable
  `bz-notification-filter-change` with value and
  previousValue; re-activating the active filter emits
  nothing; each filter's empty state matches section 10.3.
- NC-20: Empty states: first-run and cleared headings differ;
  unread-empty contains no offer or recommendation; error
  state offers retry and never claims emptiness; guest state
  shows no prior account data.
- NC-21: Loading skeleton rows match item geometry within
  1px; skeletons are aria-hidden; one polite loading status;
  no skeleton before 300ms in the fast-load fixture.
- NC-22: Deep links land on the entity surface in the
  fixture (parcel, conversation, voucher), carry no added
  query parameters, and are never prefetched (network log
  shows no request before activation).
- NC-23: Expired and unavailable targets render unlinked
  with state chip and dismiss control; no silent removal
  while the list is open.
- NC-24: External offer links carry the external icon,
  `rel="noopener"`, and the name suffix; a transactional
  item with an off-origin href renders unlinked.
- NC-25: Dismiss emits its intent, offers undo toast for
  10 seconds, and restores the exact row on undo; delete is
  labelled irreversible and, where policy refuses it, the
  retention reason renders instead.
- NC-26: Swipe dismiss requires 72px toward inline-end,
  never starts from overflow or primary action, and the
  overflow menu carries every swipe verb.
- NC-27: Arrival while panel open inserts without moving
  focus or scroll anchor and shows the new-notification
  status line; arrival during checkout announces nothing.
- NC-28: Soft prompt renders only in the asserted value-
  moment fixture, offers unchecked and separate, decline
  emits `bz-push-consent` and suppresses the prompt in the
  cooldown fixture; no native permission request fires
  without the turn-on tap.
- NC-29: Denied push state renders settings guidance and no
  re-prompt control; absent push-state renders no push line.
- NC-30: Offline state shows the checked-at banner; stale
  data is never presented without it; queued versus disabled
  controls match host assertion.
- NC-31: Fixture host emitting heartbeat items for an
  unchanged order state fails the material-transition count
  check; the component renders what it is given and the
  defect is attributed to the host in the report.
- NC-32: Static gates NC-V1 to NC-V8 pass by script,
  including zero emoji and the banned-API token scan.
- NC-33: Host push payload templates contain no amount,
  address, phone, OTP, or message-body placeholders by string
  scan; push tap lands on sign-in before entity detail for a
  signed-out fixture.
- NC-34: At 320px, 390px, and 1440px, panel and page show no
  horizontal scroll, no clipped focus ring, and targets at
  least 44px; 200 percent text scale stacks the meta column
  without overlap.
- NC-35: Dark and forced-colors captures keep unread, kind,
  selected filter, and focus distinguishable with hue
  removed; no `forced-color-adjust` present.
- NC-36: Reduced-motion run: panel, arrival, dismiss, group
  toggle, and badge change reach identical end states with
  no transform animation; undo window remains 10 seconds.
- NC-37: Bangla fixture renders whole-template strings,
  Bengali prose counts, Latin badge and amount numerals,
  isolated order ids, and unclipped title and body at Bangla
  line-heights; RTL fixture mirrors disc, meta, panel anchor,
  and swipe direction with icon flip registry honoured.
- NC-38: Keyboard-only run completes open, filter, group
  expand, mark read, dismiss, load-more, and close with
  visible focus at every step and no focus loss to body.
- NC-39: Screen-reader name audit: every row name follows
  the section 15 template; overflow and mark controls name
  their object; exactly one polite region exists and it
  announces each outcome once.
- NC-40: Size budgets hold by script (each file at most
  4.5KB gzip, trio at most 11KB gzip) and DOM row caps hold
  at 100 panel and 200 page rows with the stated
  continuations.

## 24. Applier notes

Build order inside the slice: item pattern first, then list
(grouping, states, load-more), then centre shell (filters,
mark-all, footer, push seam), then the composed header
fixture. The showcase presents states as presets (unread mix,
grouped thread, offers only, empty reasons, error, guest,
offline, push states) with fictional labelled data; no preset
is a component default. Migration: this is a new component
family in the breaking release; the header's
`notifications-panel` slot and badge attributes are the only
existing seams touched, and C1's badge-scope amendment is the
one wording change the header spec needs.
