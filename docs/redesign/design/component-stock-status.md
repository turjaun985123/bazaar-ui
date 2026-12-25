# BazaarUI redesign — component spec: `bz-stock-status` (proposed)

Designer seat 47 of 100, Phase 2. Design specification only; no product
code is authorised by this file. Phase 3 appliers implement it as one new
single file, `components/stock-status.js`, zero dependencies, no build
step, custom inline SVG only where an icon key is named, zero emoji.

Binding inputs, in precedence order:

1. `docs/redesign/design-integration.md` — coordinator rulings (canonical
   colour token names and values win; drift is reconciled by seat 85 /
   audit seat 97).
2. `docs/redesign/research-integration.md` — Phase 1 law: stock honesty
   (five axes, exact count, freshness ceilings, cart is not reservation,
   notify-me versus waitlist), flash-sale urgency ethics, API grammar,
   event grammar, Bangla/RTL readiness, banned scarcity copy.
3. Sibling specs: `component-variant-picker-selector.md` sections 4.4,
   5, 7.3, 7.4 (scope disclosure, chip-level low stock, freshness,
   resolution stock statement), `badges-chips.md` sections 2, 4.6, 6.2,
   7 (stock chip geometry, placement, caps), `colour-light.md` +
   `colour-dark-cvd.md` (canonical tokens), `spacing-layout.md`,
   `typography.md`, `motion.md`, `focus-forced-colors.md`,
   `icons-status.md` (icon keys).

Where this spec names a colour it names a token only. No hex value in
this file is normative; appliers take values from the canonical colour
tables through the per-component alias block (section 12).

---

## 1. Purpose, ownership, and the honesty law

`bz-stock-status` is the one stock statement for the whole library.
Every surface that tells a buyer whether a thing can be bought — product
card, product detail buy box, variant resolution line, cart line,
cart drawer line, checkout parcel, wishlist item — renders that fact
through this component or through a replicated copy of its derivation
(section 5) and copy grammar (section 7). No other component derives
low stock, judges freshness, or words a scarcity claim.

The honesty law is structural, not editorial. A stock claim renders only
when structured host data substantiates it, is in scope, and is fresh
enough for the claim being made. Absent, invalid, contradictory, or
expired data degrades toward saying less, never toward a more sellable
statement:

- **Exact stock only.** Scarcity is a number or it is silence. The only
  low-stock sentence in the library is "Only {n} left" (and its whole
  host-supplied translations), rendered from an exact host count at or
  below a disclosed policy threshold. Vague scarcity copy is banned
  (section 7.5, validator-enforced).
- **Unknown is the default.** Absent mode, absent freshness proof, or
  expired data renders `unknown`, never silent in-stock. The legacy
  behaviour "no stock data means available" is deleted.
- **Count is host available-to-promise** for one seller + one variant +
  one fulfilment node. The component never decrements it, pools it,
  sums it across variants, sellers, nodes, or parcels, minimises it
  across completions, or estimates it from sales velocity.
- **Freshness gates the claim, not just the copy.** A low count older
  than its ceiling is qualified; older than its expiry it is not shown
  at all and the state downgrades to `unknown` (section 6). A number
  the host cannot date is a number the buyer cannot trust.
- **Cart is not reservation.** Putting a unit in a cart, a wishlist, or
  a checkout form holds nothing unless the host states a server-side
  hold with an absolute expiry (section 8). "Reserved for you" without
  a hold record is a banned claim.
- **Notify-me is not a waitlist, and neither is a reservation.**
  Section 9 fixes the three different promises and which component owns
  each. This component states stock; it collects no contact details and
  promises no future allocation.
- **No invented defaults.** No default mode, count, threshold basis,
  ships date, money timing, seller, or scope. Only presentational
  defaults exist (context density, heading behaviour), and each one
  degrades toward more disclosure, never less (section 11).
- **No pressure mechanics.** No viewer counts, no "in {n} carts", no
  stock progress bar or percent-remaining (the denominator is not a
  buyer fact and is trivially manufactured), no pulsing, shaking, or
  colour escalation as count falls. Flash-sale sold-progress, where it
  exists at all, belongs to the flash-sale component under its own
  sold-plus-allocated contract and never renders inside this component.

The component is presentational and controlled. It holds no stock state
of its own, fetches nothing, caches nothing, persists nothing, reads no
client clock, sets no timer, and emits no events (section 11.6). The
host owns every fact; the component owns derivation, wording structure,
and refusal to overclaim.

### 1.1 Ownership boundary

| Piece | Owner | Notes |
|---|---|---|
| Mode, count, checked-at, scope, ships-at, money timing | Host | Only source of stock facts |
| Freshness judgement, low-stock derivation, state precedence | `bz-stock-status` | Pure function of host data + host `server-now` (section 5) |
| Variant matrix availability | `bz-variant-selector` | Emits the resolved row; this component renders its stock statement |
| Quantity limits and which limit binds | `bz-quantity-stepper` + host | This component may restate a binding limit in cart context only (section 10.3) |
| Notify-me / waitlist subscription, contact capture, consent | `bz-restock-alert` (proposed) + host | This component exposes the recovery slot only (section 9) |
| Reservation / hold creation and expiry enforcement | Host | This component displays a stated hold; it cannot create one |
| Buy / add-to-cart / checkout enablement | Host, from the same host data | This component states readiness facts; it disables no host button |
| Per-parcel grouping, payable-subtotal exclusion, acknowledgement | Host cart/checkout composition | This component renders one parcel-scoped line at a time (section 10.3) |
| Recovery offers (other variants, other sellers, similar) | Host composition | Order fixed in section 9.4; content is host data |

Boundary rules:

- One instance states stock for exactly one offer scope (seller +
  variant + fulfilment node) or, in cart context, one cart line inside
  one parcel. There is no multi-seller or multi-parcel instance and no
  aggregate count mode.
- The component never reads sibling DOM, never inspects the cart, and
  never infers scope from surrounding text. Scope arrives as data or
  the scope line does not render.
- A host that needs the derived state for CTA gating computes it from
  the same inputs (variant snapshot `readiness`, cart validation), or
  reads the read-only `derivedState` property (section 11.5). It never
  scrapes rendered text.

## 2. The five axes

Phase 1 fixes five orthogonal axes. This component renders axes 1–4 and
restates axis 5 only where the cart makes it a stock fact.

| Axis | Vocabulary / type | Rendered as |
|---|---|---|
| 1. Fulfilment mode | `in-stock`, `preorder`, `backorder`, `made-to-order`, `out-of-stock`, `discontinued`, `unknown` | Mode word, section 7 |
| 2. Exact count | Non-negative integer, or `null` (host withholds or does not know) | Exact number where section 7 permits; never estimated |
| 3. Offer scope | Seller + variant + fulfilment node, as host label and ids | Scope line, section 4 |
| 4. Freshness | `checked-at` judged against host `server-now` | Fresh / stale-qualified / expired-unknown, section 6 |
| 5. Purchase constraint | Quantity limit + closed reason, hold state | Cart context only, sections 8 and 10.3 |

Mode semantics (closed; a host may not coin a mode):

- `in-stock`: units exist at the node and can be allocated now.
- `preorder`: units do not exist yet; the buyer orders against a future
  release or production run. Requires `ships-at` and money timing to
  make the full claim (section 7.3).
- `backorder`: the item is normally stocked, is currently exhausted,
  and the seller accepts orders against a stated restock. Distinct from
  preorder in buyer expectation and in slip rights; the words are never
  interchanged.
- `made-to-order`: production starts after the order. Requires a
  production/ships statement and money timing.
- `out-of-stock`: the offer exists, cannot be bought now, restock is
  conceivable. Notify-me may be offered.
- `discontinued`: the offer will not return from this seller. Notify-me
  must not be offered; offering it is a false promise.
- `unknown`: the host cannot currently substantiate any of the above.
  This is a first-class rendered state in detail and cart contexts, not
  an error and not a blank.

`not-made` (a variant combination the seller does not produce) is not a
mode of this component. It belongs to the variant selector, which never
passes a not-made combination here; if it does, that is a host defect
and the component renders `unknown`, never out-of-stock.

## 3. Anatomy

Three contexts share one derivation and one copy grammar; they differ in
density and in which rows may render. Context is presentational
(section 11); the facts do not change with context, only their
completeness, and completeness only ever decreases toward the card.

### 3.1 Card context (chip)

```text
+----------------------------------+
| [icon 14] Only 3 left            |   S chip, pill, min-height 24px
+----------------------------------+
```

- One S label chip per `badges-chips.md` section 2: pill radius
  (`--bz-radius-pill`), min-height `1.5rem` (24px), padding
  `0 0.5rem`, icon-to-label gap `0.375rem` (6px), label 12px/600,
  line-height 1.35 (Bangla 1.6, section 14). Min-height, never fixed
  height; the chip grows, it never clips or truncates stock copy.
- Renders only for: low stock (exact), out-of-stock, preorder /
  backorder / made-to-order (mode word, plus ships date when stated),
  discontinued. In-stock above threshold and unknown render **nothing**
  on a card: no chip, no reserved empty row of its own (the card's
  reserved metadata row is the card spec's business), no placeholder.
  Silence on a card means "no scarcity or exception claim", and the
  card must not pair that silence with copy implying confirmed stock.
- Placement is the card spec's row 5 (under the price row, never a
  media overlay, never beside the discount tag), inside the card cap
  of 3 chips with eviction priority sponsored > discount > stock >
  COD/free-delivery > new. Stock is evicted whole or not at all; a
  shrunk, truncated, or icon-only stock chip is a defect.
- The chip is not interactive. It has no button, link, tooltip, or
  disclosure, and it never sits inside the card's stretched link as a
  nested control. No notify-me trigger on a card (section 9.3).

### 3.2 Detail context (buy-box statement)

```text
+------------------------------------------------+
| [icon 16] Only 3 left            (15px/600)    |
| Checked 25 Dec, 11:40 am · Sold by {seller},   |
| ships from {node}               (13px muted)   |
| [recovery slot: restock-alert / other sellers] |
+------------------------------------------------+
```

- Statement row: icon 16px, gap `--bz-space-4` (8px), text 15px/600,
  line-height 1.45 Latin / 1.65 Bangla. Always renders in detail
  context, including in-stock and unknown: the buy box is where the
  buyer decides, and absence of a statement there reads as assurance.
- Qualification row (13px/400, `--bz-text-muted`, margin-top
  `--bz-space-2` 4px): checked-at, scope, threshold basis, money
  timing, slip rights — whichever section 7 requires for the state.
  Rows stack with `--bz-space-2` (4px) gaps; no divider lines inside
  the component.
- Recovery slot below, margin-top `--bz-space-5` (12px), rendered only
  when the host slots content and the state permits recovery
  (section 9.4). The slot is host content; this component styles only
  its placement.
- No card, panel, border, tint block, or shadow of its own in detail
  context: the buy box owns the surface. Semantic colour appears in
  the statement text and icon only (section 12), so the statement can
  sit on `--bz-surface`, `--bz-surface-raised`, or a tinted buy box
  without a nested tint rectangle.

### 3.3 Cart context (line / parcel statement)

```text
+------------------------------------------------+
| [icon 16] Only 2 left — your cart has 3         |
| Was 5 when you added it · checked 12:05 pm     |
| [recovery slot: reduce / save for later / ...] |
+------------------------------------------------+
```

- Same type sizes as detail. Renders for every state except plain
  fresh in-stock with quantity satisfiable, where it renders the short
  confirmation "In stock" only when the host asks for confirmations
  (`show-confirmation`, section 11); default cart behaviour is
  exception-first, matching the order-tracking law.
- Was/now row (13px muted) renders when the host supplies a previous
  count or previous mode that differs (section 10.3). The chip alone
  never carries change news (`badges-chips.md` section 4.6).
- One instance per cart line; parcel grouping, parcel headers, and
  subtotal exclusion are host composition (section 10.3).

### 3.4 What never renders, in any context

- A stock progress bar, percent-remaining, or "sold" fraction.
- A countdown to stock exhaustion, a restock countdown without a host
  `ships-at`, or any timer derived from sales velocity.
- Viewer, watcher, or in-cart counts for other buyers.
- A second stock chip for the same scope on the same surface, or a
  stock claim repeated in a banner, toast, and chip simultaneously.
  Toasts never carry stock news that needs action (error-state law);
  the line itself changes and is announced once (section 13).
- The exact count when the host supplied `null`, an estimate dressed
  as a count ("about 5"), or a range ("3–5 left") the host did not
  state as two exact bounds with a reason. Ranges are not in the v1
  grammar; a host that knows only a range supplies `count: null` and
  the mode word.

## 4. Scope: seller + variant + node, and per-parcel honesty

Availability without scope is meaningless: "Only 3 left" from one seller
says nothing about another seller, another size, or another warehouse.

- The host supplies `scope-label` (human string, for example "Sold by
  Aarong, ships from Dhaka") and, where identity matters, `seller-id`,
  `variant-id`, and `entity-id` (unlocalised, echoed nowhere because
  this component emits no events; they exist for host correlation and
  validator checks). The component never invents a seller, variant, or
  node name, and never parses the label.
- Detail context: the scope line renders whenever any stock state is
  shown and `scope-label` is present. If the host omits it, the stock
  words still render (they are host facts) but the showcase/CI
  validator flags the omission (rule SS-09), mirroring variant rule
  VP-14. On a multi-seller detail page the omission is a host defect,
  not a rendering choice.
- Card context: no scope line inside the chip; the card's seller line
  is the adjacent scope. A card with no seller line anywhere must not
  render a low-stock chip, because the count would be unattributable;
  the host suppresses it or adds the seller line. The validator checks
  showcase cards for this pairing.
- Variant scope: the count is for the resolved variant only. Before a
  complete selection exists, this component is not rendered with a
  count at all; the variant selector's incomplete-selection rules own
  that surface, and chip-level low stock inside the selector follows
  its determinacy rule (exactly one consistent row, never summed or
  minimised across completions). Once resolved, the selector snapshot
  is the single source feeding this component.
- Changing seller, variant, or node is a new scope: the host supplies
  new data atomically. The component patches in place (section 13.4)
  but never carries a count, checked-at, or hold across scopes, and a
  scope change is announced as a new statement, not a count change.
- **Per-parcel scope (cart/checkout).** A parcel is one seller's
  shipment. Stock is stated per line inside its parcel, under the
  parcel header that names the seller. Counts are never summed across
  parcels, never netted (one parcel's surplus does not cover another's
  shortage, even for the same product from two sellers), and never
  aggregated into a cart-level "Only {n} left". The cart-level summary,
  where the host shows one, is an exception count in words ("1 of 3
  parcels needs attention"), computed by the host, rendered by the
  host, and never by this component.
- Node scope and delivery scope are different facts. "Ships from
  Dhaka" (stock node) must not be worded as a delivery promise, and a
  delivery-zone statement must not be worded as stock. The two
  components sit adjacent in the buy box and keep separate rows.

## 5. Derivation: from host data to rendered state

Derivation is a pure, total function. Every input combination yields
exactly one derived state; there is no undefined rendering and no
exception path. Steps run in order; earlier steps win.

### 5.1 Input validity

- `mode` absent or outside the closed vocabulary: derived `unknown`.
  Invalid never falls back to `in-stock` and never throws.
- `count` absent: `null` (withheld/unknown count). Present but not a
  non-negative safe integer in canonical form (`^(0|[1-9][0-9]*)$` for
  attributes; a safe integer for the property): the count is invalid
  and is treated as `null` for rendering, with `dataQuality:
  "count-invalid"` exposed (section 11.5). Invalid never renders as 0,
  never clamps, never rounds. Bengali digits in attribute values are
  invalid (attributes are machine data).
- `checked-at` / `server-now`: offset-bearing ISO 8601 instants.
  Absent, unparseable, or offset-free: freshness is unprovable
  (section 6.3). A plain calendar date is not an instant and is
  invalid for these two fields. `ships-at` and `hold-expires-at`
  accept an offset instant or a plain calendar date (section 7.3).
- `low-stock-threshold`: integer 1–10. Absent: the ratified policy
  default 5 (section 5.3). Present but invalid (0, 11+, non-integer):
  low-stock derivation is disabled for this instance and
  `dataQuality: "threshold-invalid"` is exposed; the component does
  not silently substitute 5 for a stated-but-wrong policy, because a
  host that believes its threshold is 50 must not get scarcity copy
  at 5 without knowing.
- Contradictions are resolved toward saying less, with the exact count
  winning over the mode word where the count is the harder fact:
  - `in-stock` with `count: 0` derives `out-of-stock`. Zero is exact.
  - `out-of-stock` with `count` above 0 derives `unknown` with
    `dataQuality: "mode-count-conflict"`. The component will not call
    it sellable on a count the mode contradicts, nor sold out against
    a positive count.
  - `discontinued` with any count derives `discontinued`; the count is
    suppressed (a discontinued offer's remaining units, if any, are a
    different offer the host must state separately).
  - `preorder` / `backorder` / `made-to-order` with `count: 0` and
    `count-kind: "allocation"` derives `out-of-stock` for that
    allocation ("Preorder allocation full" wording, section 7.3),
    because no further orders can be taken; notify-me may be offered.
  - `unknown` with a positive count derives `unknown`; the count is
    suppressed. A count without a mode is not a claim.

### 5.2 Count kind

`count` means available-to-promise units unless `count-kind:
"allocation"` states it means remaining orderable slots for a
preorder, backorder, or made-to-order run. The distinction is in the
copy ("Only 3 left" versus "Only 3 preorder slots left"), never
blurred. `count-kind: "allocation"` with `in-stock` or
`out-of-stock` is a conflict: the count is suppressed,
`dataQuality: "count-kind-conflict"`, mode word only. Absent
`count-kind` means `"available"`; this is a grammar default about
meaning, not a data default about quantity, and a host stating an
allocation count must say so explicitly.

### 5.3 Low-stock threshold honesty

- Low stock is **derived, never asserted**: derived low if and only if
  mode derives `in-stock`, count is an exact integer with
  `1 <= count <= threshold`, and freshness is fresh or stale (not
  expired). There is no `low-stock` boolean attribute, no `urgency`
  level, and no host copy override that can produce "Only {n} left"
  outside this derivation. A host string that contains the template
  but fails the derivation does not render.
- Threshold default 5, category policy range 1–10 (Phase 1). The
  threshold is **policy, not data**: it must be uniform for a category
  (or a stated seller policy), set before the count is known, and
  never tuned per item, per campaign, or per buyer to manufacture a
  scarcity label. The component cannot detect per-item tuning; the
  host contract forbids it and the showcase validator flags differing
  thresholds within one demo category (rule SS-11).
- Boundary is inclusive and exact: `count == threshold` is low,
  `count == threshold + 1` is not, with no hysteresis, no rounding,
  and no "close enough". Acceptance fixtures pin both sides
  (section 16).
- Threshold basis disclosure: in detail context the qualification row
  may carry the basis where the host supplies it ("Low-stock label
  shown at 5 or fewer for footwear"). The basis is available to the
  accessible name in all contexts (section 13.2). The threshold number
  itself never renders as if it were stock.
- A threshold above the count does not create urgency language beyond
  the one sentence. "Only 10 left" at threshold 10 is the whole claim;
  no intensifier, icon escalation, or colour step is added for smaller
  counts. Count 1 and count 5 render identically except the numeral.
- Sale and stock never compound: low stock does not borrow sale
  tokens, the discount tag does not borrow warning tokens, and the
  one-sale-coloured-element-per-card rule is unaffected by stock.

### 5.4 Derived states

| Derived state | Condition (after 5.1–5.3 and section 6) | Purchasable claim |
|---|---|---|
| `in-stock` | mode in-stock, count null or above threshold, freshness fresh/stale | Yes |
| `low-stock` | mode in-stock, 1..threshold exact, freshness fresh/stale | Yes, with exact count |
| `preorder` / `backorder` / `made-to-order` | stated mode, not allocation-exhausted, ships statement not past | Orderable, mode word mandatory |
| `out-of-stock` | stated, or count 0, or allocation 0; freshness not expired | No |
| `discontinued` | stated | No, terminal |
| `unknown` | absent/invalid/conflicting/expired, or stated unknown | No claim either way |
| `held` (overlay) | host hold record valid and unexpired (section 8) | Only for the holder, until stated expiry |

`held` is an overlay on `in-stock`/`low-stock` in cart context, never
a mode. `stale` is a qualification flag on a derived state, never a
state of its own. `dataQuality` is exposed alongside, never rendered
as buyer copy.

## 6. Freshness ceilings

### 6.1 The ceilings

Freshness is judged only against host-supplied `server-now`. The
component never reads the client clock, so a wrong device clock can
neither freshen stale data nor expire fresh data.

| Claim | Fresh (unqualified) | Stale (qualified) | Expired (downgrade) |
|---|---|---|---|
| Low count (1..threshold) | age <= 60 min | 60 min < age <= 6 h | age > 6 h: `unknown`, count suppressed |
| In-stock (count null or above threshold) | age <= 24 h | 24 h < age <= 72 h | age > 72 h: `unknown` |
| Out-of-stock | age <= 24 h | 24 h < age <= 72 h | age > 72 h: `unknown` |
| Preorder / backorder / made-to-order | age <= 7 days and `ships-at` not past | 7 days < age <= 14 days, ships not past | age > 14 days, or `ships-at` past: `unknown` |
| Discontinued | no expiry | — | never expires on age alone |
| Unknown | — | — | — |

Rationale, stated once so appliers do not relitigate it: the 60-minute
and 24-hour fresh ceilings are Phase 1 law. The stale windows (6 h,
72 h, 14 days) are this seat's ruling where Phase 1 said "stale
qualified, expired downgrades" without naming the second boundary.
A low count is the most perishable claim in the library — three units
can vanish in minutes — so its total life is shortest. Out-of-stock
expires because a restock makes yesterday's sold-out a false refusal.
Discontinued does not expire because it asserts no perishable quantity;
if the seller revives the offer, the host states a new mode.

### 6.2 Stale rendering

- Stale keeps the claim and adds the qualification in the same visual
  block: "Only 3 left · checked 25 Dec, 9:40 am". The qualification
  is never a tooltip, footnote, or hover-only detail.
- Stale low stock keeps warning tokens (the count was exact when
  checked) but the checked-at qualification is mandatory and the
  accessible name carries it (section 13.2). Stale never renders on a
  card chip: a card has no room for the qualification, so a stale low
  count renders **no chip** on a card rather than an unqualified
  number. Detail and cart render the qualified statement.
- Stale in-stock / out-of-stock render in detail and cart with
  qualification; on a card, stale out-of-stock renders no chip (the
  card simply makes no claim; the detail page states the qualified
  fact). A card must never be the surface that refuses a purchase on
  stale data.
- Relative age ("2 hours ago") may accompany, never replace, the
  absolute checked time in detail/cart, and only from host-supplied
  whole templates (section 14). The absolute time is rendered in
  Asia/Dhaka unless the host supplies a formatted string; the
  component does not guess the buyer's timezone for a stock fact.

### 6.3 Unprovable freshness

- Missing or invalid `checked-at`, or missing/invalid `server-now`:
  freshness is unprovable and every perishable claim downgrades to
  `unknown` (detail/cart statement "Stock not confirmed"; card
  silence). This includes a bare count with no timestamp: an undated
  "Only 3 left" does not render, however the host obtained it.
- `checked-at` after `server-now` by more than 5 minutes (clock-skew
  tolerance): invalid, downgrades to `unknown`,
  `dataQuality: "checked-at-in-future"`. Within 5 minutes, age is 0.
- The host refresh contract: the host updates `server-now` (and data,
  when revalidated) at least every 60 seconds while a detail or cart
  surface is visible, and on return to visibility. The component sets
  no timer of its own; a host that never updates `server-now` owns the
  resulting stale claim, and the showcase demonstrates the tick.
  Revalidation at add-to-cart and at checkout is a host obligation;
  this component renders the revalidated result, including was/now.
- Freshness is per scope. A fresh count for one seller never freshens
  another seller's statement on the same page.

## 7. Copy grammar

All buyer copy is whole host-supplied templates with named placeholders
(section 14); the English strings below are the built-in defaults and
the semantic contract. No fragment concatenation, no plural surgery in
the component: singular and plural are separate templates.

### 7.1 Statement templates (detail/cart; card uses the short form)

| Derived state | Statement | Qualification row |
|---|---|---|
| in-stock, count above threshold | "In stock" (detail may add exact: "{n} in stock") | scope; checked-at when stale |
| in-stock, count null | "In stock" | scope; checked-at when stale |
| low-stock, fresh | "Only {n} left" / "Only 1 left" | scope; threshold basis if supplied |
| low-stock, stale | "Only {n} left" | "Checked {absolute time}" + scope |
| preorder | "Preorder · ships {date}" | money timing + slip rights (7.3) |
| backorder | "Backorder · expected {date}" | money timing + slip rights |
| made-to-order | "Made to order · ships {date}" | money timing + slip rights |
| allocation low | "Only {n} {mode} slots left" | ships date + money timing |
| allocation full | "{Mode} allocation full" | recovery slot may offer notify |
| out-of-stock | "Out of stock" | scope; checked-at when stale; recovery slot |
| discontinued | "Discontinued" | "This seller will not restock this item" where host states it |
| unknown | "Stock not confirmed" | "The seller has not confirmed stock for this item" or host equivalent; never a promise to confirm by a time the host did not state |

- Exact count in detail: when the host supplies a count above
  threshold, detail renders it ("37 in stock") because the host chose
  to state it; a host that does not want inventory disclosed supplies
  `null` and gets "In stock". The component never caps, bands, or
  rounds a stated count ("10+ in stock" is banned: it is neither exact
  nor silent).
- Card short forms are the statement only, without qualification,
  which is exactly why stale claims do not render on cards (6.2).
- The numeral in "Only {n} left" is the exact ATP count, lakh-grouped
  if it ever exceeds four digits (it cannot under a 1–10 threshold,
  but "{n} in stock" can), tabular, bidi-isolated (section 14).

### 7.2 What the statement must not imply

- "In stock" does not imply delivery by any date, COD availability,
  or price validity; those are adjacent components' claims.
- "Only {n} left" does not imply the count will fall, that others are
  buying, or that the price will rise. No following sentence may be
  slotted inside this component to add that implication.
- "Out of stock" does not imply restock, a restock date, or that
  notify-me will succeed. Recovery copy is section 9's contract.
- "Stock not confirmed" does not imply probably-available. Host CTA
  copy must not contradict it ("Buy now" beside unknown stock is a
  host policy decision that must be explicit, mirroring the variant
  selector's `unknown-stock-policy`; the statement itself never
  softens).

### 7.3 Orderable modes: ships date, money timing, slip rights

Preorder, backorder, and made-to-order are promises about the future,
so the claim is incomplete without three host facts:

1. **Ships/expected date** (`ships-at`, plain date or offset instant).
   Rendered absolute ("ships 12 Jan 2027"), never relative-only
   ("ships in 3 weeks" may accompany, not replace). A range renders
   only when the host supplies both bounds as dates; the component
   never widens a date into a range or narrows a range into a date.
   Absent `ships-at`: the mode word renders with "shipping date not
   stated" in the qualification row, and no date-shaped placeholder
   appears. Past `ships-at` with no host update: derived `unknown`
   (section 6.1) — a slipped promise is restated by the host with a
   new date and slip rights, never silently extended by the component.
2. **Money timing** (`money-timing-label`, host string): when money is
   taken — now, on ship, on delivery, or a deposit with the balance
   timing. Amounts belong to `bz-price-tag`; this row states timing
   only and never formats money. Absent in detail/cart: qualification
   row renders "Payment timing not stated — check before ordering"
   and `dataQuality: "money-timing-missing"`; the mode claim stands
   but is visibly incomplete. On a card, the mode chip may render
   without the row; the detail page carries the disclosure.
3. **Slip / cancellation rights** (`slip-rights-label`, host string):
   what the buyer may do if the date slips (cancel for full refund,
   cancel before production starts, and so on). Same absence treatment
   as money timing. A preorder with no stated slip right must look
   different from one with a guaranteed refund; silence must not read
   as protection.

### 7.4 Unknown and discontinued wording

- Unknown names the missing fact, not the buyer: "Stock not
  confirmed", never "Check availability" as a statement (that is an
  action the host may offer in the recovery slot), never "Limited
  availability".
- Discontinued is terminal and calm: no danger tokens, no recovery
  slot for notify, no "grab the last ones" framing. Other-seller and
  similar-item recovery may still be slotted by the host (9.4).

### 7.5 Banned copy (validator-enforced)

The following, and close variants, must not appear in host strings for
this component, showcase data, or adjacent slotted copy. The validator
greps showcase and demo data; host production strings are the host's
legal responsibility, and the library's templates never contain them:

"hurry", "selling fast", "almost gone", "limited stock" (without the
exact count in the same sentence), "only a few left", "selling out",
"high demand", "people are viewing", "in {n} carts", "last chance",
"don't miss out", "will sell out", "reserved for you" (without a valid
hold record, section 8), "guaranteed in stock", "10+ in stock" and any
banded count. Scarcity is a number or it is silence.

## 8. Cart is not reservation; holds are host records

- Adding to cart, starting checkout, entering an address, or selecting
  COD **holds nothing** by default. The cart-context statement must
  not say or imply otherwise. Where the host's policy is no-hold, the
  cart qualification row states it once per parcel where stock is low
  or changed: "Items in your cart are not reserved until your order
  is confirmed" (host template). The sentence is factual, appears
  without urgency framing, and never pairs with a countdown.
- A hold exists only when the host supplies a hold record:
  `hold-state: "held"`, `hold-expires-at` (offset instant, required),
  and optionally `hold-scope-label` ("Held for this order"). Rendering:
  "Reserved for you until {absolute date-time}" in success text with
  `check-disc` icon, qualification row naming the scope. The expiry is
  absolute (Asia/Dhaka), never relative-only, and never extended by
  the component.
- `hold-state: "held"` without a valid future `hold-expires-at`
  renders **no reservation claim** and exposes
  `dataQuality: "hold-incomplete"`. An expired hold renders the
  underlying stock state plus, in cart context, "Your reservation
  ended at {time}" once, as was/now news (section 10.3) — it does not
  silently revert to implying protection.
- A hold is per line/parcel scope. One parcel's hold never colours
  another parcel's statement. The component cannot create, renew, or
  release a hold, and emits no event about one; checkout
  acknowledgement of an expired hold is host composition.
- Quantity in cart versus count: when host `cart-quantity` exceeds the
  exact count, the statement is "Only {n} left — your cart has {m}",
  danger text, and the recovery slot offers the host's reduce/remove
  actions. The component never clamps the cart quantity, never edits
  the stepper, and never hides the excess. When count is `null`, no
  comparison is made and no sufficiency claim renders.

## 9. Notify-me boundary: three different promises

### 9.1 The promises, kept apart

| Promise | Meaning | Owner | Copy contract |
|---|---|---|---|
| Notify-me | One message if this seller + variant returns to stock; no allocation, no price hold, no queue position | `bz-restock-alert` + host | Must state channel, scope, expiry of the subscription, and that stock is not reserved |
| Waitlist | A queue position or allocation claim against a future run | Host (future component) | Must state position basis, allocation rule, and money timing; never labelled "notify me" |
| Reservation | Units held for this buyer until a stated expiry | Host hold record (section 8) | Absolute expiry in the same block |

Calling a waitlist "notify me" understates the commitment; calling
notify-me a "waitlist" overstates it. Both are honesty defects. This
component renders none of the three as its own control.

### 9.2 What this component does

- Exposes one named slot, `recovery`, in detail and cart contexts,
  placed under the statement (section 3). The host slots
  `bz-restock-alert`, other-seller links, or similar-item recovery.
- Gates the slot by state: recovery content renders only for
  `out-of-stock`, allocation-full, `unknown`, and (other-seller /
  similar only) `discontinued`. Slotted notify content under
  `discontinued` is suppressed by the component — the slot does not
  render — because the promise cannot be kept. Slotted content under
  `in-stock`/`low-stock` does not render either; a notify form beside
  available stock is pressure theatre.
- States eligibility facts the host needs and nothing more: the
  derived state and scope are readable properties (section 11.5). The
  component collects no phone, email, or consent; holds no subscribed
  state; and shows no "you're on the list" confirmation. Subscribed,
  pending, and failed states belong to `bz-restock-alert`, which is
  host-controlled and states its own channel/expiry/unsubscribe terms.
- Notify scope is the exact offer scope. A subscription for size M
  from seller A must not be worded as covering size L or seller B.
  The host passes the same `scope-label` to the restock component;
  mismatched scope labels between the two are a validator flag in
  showcase (rule SS-14).

### 9.3 Card context

No notify trigger, button, or link on a card. The card chip states the
fact; the detail page owns recovery. A card-level notify control would
compete with the stretched link, break the 44px target law inside a
24px chip row, and invite subscriptions for an unexamined variant.

### 9.4 Recovery order

Where the host offers recovery, order is fixed (Phase 1): other
variants of this offer, other sellers of this item, notify-me, similar
items. Discontinued skips notify-me. Unknown offers re-check/ask-seller
(where the host supports it) before notify-me, because the item may
never have been out of stock. Recovery never reorders by margin or
sponsorship inside this component's slot; sponsored alternatives are
labelled by the host composition that slots them.

## 10. Contexts in full

### 10.1 Card

- Renders: fresh low-stock chip, fresh out-of-stock chip, orderable
  mode chip (with ships date when stated and space allows the whole
  template; otherwise mode word only, never a truncated date),
  discontinued chip. Renders nothing for in-stock, unknown, stale
  anything, or expired anything.
- One chip maximum, inside the card cap and eviction order
  (section 3.1). The stock chip is never the card's sale-coloured
  element and never sits on media.
- A card whose CTA is disabled for stock reasons must show the reason:
  the out-of-stock chip plus the card spec's disabled-with-reason CTA
  treatment. A disabled CTA with no stock statement anywhere on the
  card is a defect.
- Grid alignment: chip presence varies by item; the card spec's
  reserved metadata row absorbs it. This component never reserves
  space when it renders nothing.

### 10.2 Detail

- Always renders the statement (section 3.2), including in-stock and
  unknown, directly under the price row and above the primary CTA /
  sticky buy bar source block. The sticky buy bar itself carries no
  stock chip (`badges-chips.md` section 6.2); if stock becomes
  out-of-stock while the bar is visible, the bar's CTA state is the
  host's to change and the buy-box statement is the record.
- Variant change re-scopes the statement atomically with price and
  delivery (one snapshot, section 4). The statement never shows the
  previous variant's count during a patch; if the new scope's data is
  not yet supplied, the host supplies `unknown` explicitly rather than
  leaving stale data in place.
- Quantity stepper maximum and this statement read the same host data.
  Where the binding limit is stock, the stepper names it ("Only {n}
  available"); this component does not repeat the limit sentence in
  detail context. Where the binding limit is policy (per-buyer cap),
  neither component words it as stock.

### 10.3 Cart and checkout parcels

- One instance per line, scoped to its parcel. Exception-first:
  out-of-stock, insufficient (cart quantity above count), low-stock,
  changed, unknown, and orderable-mode lines render statements; plain
  satisfiable in-stock lines render nothing unless
  `show-confirmation` is set.
- **Was/now.** When the host supplies `previous-count` or
  `previous-mode` differing from current, the qualification row states
  the change exactly: "Was 5 when you added it · now 2" or "Was in
  stock when you added it · now out of stock". Previous values are
  host records from add time; the component never remembers them
  itself across sessions. No change, no row.
- **Unavailable lines.** An out-of-stock or discontinued line stays
  visible with its statement and recovery slot; it is never silently
  removed, greyed into illegibility, or kept in the payable subtotal.
  Exclusion from the payable subtotal, the split statement ("2 items
  payable, 1 unavailable"), and checkout-after-acknowledgement are
  host composition duties that this statement supports but does not
  perform. The line's price remains readable; unavailable is not
  deleted.
- **Price-changed and stock-changed together** render as two facts in
  the line (price component owns its was/now), never merged into one
  vague "updated" notice.
- **Checkout revalidation.** The host revalidates stock at checkout
  entry and before order confirmation, supplies fresh `checked-at`,
  and surfaces any change as was/now with acknowledgement before
  payment or COD confirmation. This component renders the result; it
  does not trigger revalidation and never blocks checkout itself.
- **Per-parcel summary.** Parcel headers and any cart-level exception
  count are host-rendered (section 4). A parcel whose every line is
  unavailable states so at parcel level by host copy; line statements
  still render individually.

### 10.4 Wishlist and other surfaces

Wishlist items reuse detail-context derivation at card density:
out-of-stock and discontinued statements render, notify eligibility
follows section 9, and a restocked item states the new fact with
checked-at rather than a celebratory claim. Order history never
renders this component; post-order availability is the order
components' vocabulary, not stock.

## 11. API (Phase 1 grammar)

### 11.1 Grammar compliance

Closed attribute types, one copied parser per type, camelCase property
for every attribute, pre-upgrade property capture, controlled state,
named slots only, private internals, no alias shims. Invalid renders
toward `unknown`/silence per section 5.1, never 0, never a default
choice, never a throw. Identity is `entity-id`; selection does not
exist here; state attributes are `disabled`/`loading`/`error` only in
the senses of section 11.4.

### 11.2 Attributes and properties

| Attribute | Property | Type | Required | Absent/invalid behaviour |
|---|---|---|---|---|
| `context` | `context` | enum `card`/`detail`/`cart` | No | Absent/invalid: `detail` (fullest disclosure; presentational default, 11.3) |
| `mode` | `mode` | enum, section 2 | For any claim | Absent/invalid: derived `unknown` |
| `count` | `count` | count (non-negative int) | No | Absent: `null`; invalid: `null` + dataQuality |
| `count-kind` | `countKind` | enum `available`/`allocation` | No | Absent: `available`; conflict: count suppressed |
| `checked-at` | `checkedAt` | offset datetime | For perishable claims | Absent/invalid: freshness unprovable, `unknown` |
| `server-now` | `serverNow` | offset datetime | For perishable claims | Absent/invalid: freshness unprovable, `unknown` |
| `low-stock-threshold` | `lowStockThreshold` | int 1–10 | No | Absent: policy default 5; invalid: low derivation disabled |
| `scope-label` | `scopeLabel` | string | Detail/cart (validator) | Absent: scope row omitted, validator flag |
| `seller-id`, `variant-id`, `entity-id` | `sellerId`, `variantId`, `entityId` | string | No | Correlation only; never rendered |
| `ships-at` | `shipsAt` | date or offset datetime | Orderable modes | Absent: "shipping date not stated"; past: `unknown` |
| `money-timing-label` | `moneyTimingLabel` | string | Orderable, detail/cart | Absent: incompleteness row + dataQuality |
| `slip-rights-label` | `slipRightsLabel` | string | Orderable, detail/cart | Absent: incompleteness row + dataQuality |
| `threshold-basis-label` | `thresholdBasisLabel` | string | No | Absent: basis in accessible name only if threshold stated |
| `cart-quantity` | `cartQuantity` | count | Cart context | Absent: no sufficiency comparison |
| `previous-count` | `previousCount` | count | No | Absent/equal: no was/now row |
| `previous-mode` | `previousMode` | enum, section 2 | No | Absent/equal: no was/now row |
| `hold-state` | `holdState` | enum `none`/`held` | No | Absent: `none`; `held` without expiry: no claim |
| `hold-expires-at` | `holdExpiresAt` | offset datetime | With `held` | Absent/invalid/past: no reservation claim |
| `hold-scope-label` | `holdScopeLabel` | string | No | Absent: scope row omitted |
| `show-confirmation` | `showConfirmation` | boolean presence-only | No | Cart plain in-stock renders nothing |
| `theme` | `theme` | enum `light`/`dark`/`system` | No | Precedence section 12 |
| `label-*` / `strings` | `strings` | string catalog | No | Built-in English defaults; whole templates only |

No other attributes exist. In particular there is no `low-stock`
boolean, no `urgency`, no `viewers`, no `sold`, no `total-stock`
denominator, no `restock-date` separate from `ships-at`, and no raw
SVG or icon attribute: icons are fixed by derived state (section 12)
and referenced by key in the manifest, never supplied by the host.

### 11.3 Defaults: the complete list

Presentational/mechanical only: `context` defaults to `detail` because
detail discloses most (a host that forgets context gets the honest
statement, not the silent chip); `count-kind` defaults to `available`
as a meaning grammar (5.2); `low-stock-threshold` defaults to the
ratified policy value 5 (5.3); `hold-state` defaults to `none`, the
claim-free state. There are no data defaults: no mode, count,
timestamp, date, seller, or label is ever defaulted.

### 11.4 Disabled, loading, error

- `disabled` is not accepted: a stock statement is a fact, and facts
  are not disabled. A host operation in flight (cart updating) is
  stated by the host surface, not by greying stock truth.
- `loading`: while the host revalidates, it keeps the last statement
  visible and marks the region busy at container level (loading-state
  law); it does not blank the statement into a skeleton that reads as
  unknown, and never shows optimistic stock. Optimistic rendering is
  banned for stock (Phase 1). If no statement has ever loaded, detail
  renders `unknown` wording only once the host states the load
  failed; during first load the buy box owns its skeleton.
- `error`: data errors derive `unknown` plus `dataQuality`; there is
  no separate error visual, because buyer copy must not distinguish
  "seller didn't say" from "data was malformed" — both are
  unconfirmed. Developer visibility is via property and validator.

### 11.5 Read-only derived properties

`derivedState` (section 5.4 vocabulary), `isStale` (boolean),
`dataQuality` (closed string or `null`: `count-invalid`,
`threshold-invalid`, `mode-count-conflict`, `count-kind-conflict`,
`checked-at-in-future`, `money-timing-missing`, `slip-rights-missing`,
`hold-incomplete`). These are getters computed from current inputs;
setting them is ignored. They exist for host CTA gating, validator
checks, and tests — never as a second source of truth beside the host
data they were derived from.

### 11.6 Events and slots

- Events: none. The component is presentational; state changes are
  host-supplied, and announcement is section 13.3's contract. A host
  needing change notification observes its own data flow.
- Slots: one named slot, `recovery` (section 9.2). No default slot;
  light-DOM text children are ignored, so host copy cannot be smuggled
  past the copy grammar. Slotted content keeps host semantics, focus
  order after the statement, and 44px targets owned by the slotted
  component.

## 12. Visual system: tokens, icons, states

Token names only; values from `colour-light.md` / `colour-dark-cvd.md`
through one alias block per component (semantic tokens to private
`--_*` names, light literals plus dark override, body CSS uses aliases
with no fallbacks). Theme precedence: `theme` attribute > host
`--bz-*` tokens > OS `prefers-color-scheme`. No new tokens are
proposed; in particular there is no `--bz-stock-*` colour, so a host
theme cannot make low stock look like a sale or out-of-stock look like
a promotion. Sale tokens never appear in this component.

| Derived state | Statement text | Chip fill (card) | Icon key (16px detail/cart, 14px card) |
|---|---|---|---|
| in-stock | `--bz-success-text` | — (no chip) | `check-disc` |
| low-stock | `--bz-warning-text` | `--bz-warning-tint` | `warning-triangle` |
| preorder / backorder / made-to-order | `--bz-text` | `--bz-info-tint` with `--bz-info-text` | `clock` |
| allocation low | `--bz-warning-text` | `--bz-warning-tint` | `warning-triangle` |
| out-of-stock | `--bz-danger-text` | `--bz-danger-tint` | `error-cross` |
| discontinued | `--bz-text-muted` | `--bz-surface-muted` with `--bz-text-muted` | `info-circle` |
| unknown | `--bz-text-muted` | — (no chip) | `info-circle` |
| held overlay | `--bz-success-text` | — (cart only) | `check-disc` |

- Qualification and scope rows: `--bz-text-muted` on the host surface.
  Was/now row: `--bz-text-muted`, with the current value in
  `--bz-text` 600 where the template separates it.
- Chip border: 1px `--bz-border-strong` where the tint alone would
  not identify the chip boundary on `--bz-surface-muted` card bodies;
  otherwise borderless tint. Detail/cart statements have no fill and
  no border (section 3.2).
- Icons are custom inline SVG by key from the manifest: 24 viewBox,
  1.8 stroke, round caps/joins, `currentColor`, `aria-hidden="true"`,
  meaning always paired with the statement text. Filled variants only
  where the icon spec allowlists them (`check-disc-fill` may serve the
  held overlay; outline elsewhere). No icon is ever the only signal,
  and no state is colour-only: every state has distinct words, and
  low/out/unknown additionally differ by icon silhouette.
- Geometry recap: card chip min-height 24px, padding `0 8px`, gap 6px,
  radius `--bz-radius-pill`; detail/cart icon 16px, gap
  `--bz-space-4` (8px), statement 15px/600, qualification 13px/400,
  row gaps `--bz-space-2` (4px), recovery slot margin-top
  `--bz-space-5` (12px). No fixed heights anywhere; text scaling and
  Bangla line-height grow the block (section 14).
- Dark mode: same token names, dark values by alias block; tint fills
  use the dark tint literals (color-mix enhancement only with static
  fallback first). Family lightness rank is preserved so warning,
  danger, success, and info remain distinguishable in both themes and
  under CVD simulation; words carry the meaning regardless.
- Forced colors: statement text `CanvasText`; chip fill `Canvas` with
  1px `CanvasText` border; icons `CanvasText` via `currentColor`;
  no `forced-color-adjust: none` anywhere in this component (no
  swatch exception applies). State remains fully readable from words
  plus icon silhouette with all colour removed.
- Motion: none by default. State changes patch text in place with no
  animation, no pop, no pulse, no colour transition that could be
  read as escalation. The single permitted motion is the host
  surface's own layout shift handling; under
  `prefers-reduced-motion` there is nothing to reduce, which is the
  point. A count falling must never be more animated than a count
  rising.

## 13. Accessibility

### 13.1 Semantics

- The statement is plain text in reading order, not a heading, not a
  live region by default, and not `role="status"` on first render:
  stock is page content the buyer reads in sequence (price, stock,
  CTA), and announcing every card chip on a results page would bury
  the buyer. Card chips are ordinary text inside the card's reading
  order, after price, before rating.
- Icons are `aria-hidden`; the words are the accessible name. No
  `aria-label` duplicates visible text where the visible text already
  says it; the accessible-name templates of 13.2 add only scope,
  freshness, and threshold basis that sighted buyers get from adjacent
  rows.
- The recovery slot's controls keep their own names and roles. Focus
  order: statement (not focusable), then recovery controls. The
  component adds no tab stop of its own in any context.

### 13.2 Accessible-name templates

Whole templates, host-supplied per locale, placeholders named:

| State | Accessible text (EN default) |
|---|---|
| low-stock fresh | "Only {n} left. {scope}. Low-stock label shown at {threshold} or fewer." (basis sentence only when threshold or basis label supplied) |
| low-stock stale | "Only {n} left, checked {absolute time}. {scope}." |
| in-stock | "In stock. {scope}." / "{n} in stock. {scope}." |
| orderable | "{Mode}, ships {date}. {money timing}. {slip rights}. {scope}." (missing parts replaced by their not-stated sentences, never dropped silently) |
| out-of-stock | "Out of stock. {scope}." |
| discontinued | "Discontinued. {scope}." |
| unknown | "Stock not confirmed. {scope}." |
| held | "Reserved for you until {absolute date-time}. {hold scope}." |
| insufficient | "Only {n} left. Your cart has {m}." |

Where scope is absent, the scope sentence is omitted from the name as
it is from the visual block; the component never invents it for
assistive technology either.

### 13.3 Change announcement

- A stock change the buyer did not initiate (revalidation result,
  scope change after variant selection, hold expiry) is announced
  once, politely, through the host surface's single live region —
  not a per-component region, so a cart revalidating twelve lines
  produces one summary announcement, not twelve. The announcement
  uses the 13.2 template for the new state, prefixed by the item name
  the host supplies to its region.
- A change to out-of-stock or insufficient in cart/checkout, where
  the buyer's next action is blocked, is assertive in the host's
  summary and paired with the host's error-summary/acknowledgement
  flow; the line statement remains the persistent record. Toast alone
  never carries it.
- No announcement on first render, on `server-now` ticks that change
  nothing, or on fresh-to-stale transitions that only add a
  qualification while the buyer is reading elsewhere. Fresh-to-expired
  downgrade to unknown on a visible detail page is announced politely
  once, because the claim the buyer may be acting on has been
  withdrawn.
- Patch-in-place: updates mutate text nodes and icon key in place,
  preserve focus, scroll, and slot content identity. No full
  re-render on attribute change; a focused recovery control is never
  dropped to `body` by a stock patch.

### 13.4 Keyboard, touch, target size

The component is non-interactive, so it owns no keyboard behaviour.
Slotted recovery controls meet the 44px floor (48px default) under
their own specs. The card chip is not a target and must not be given
a hit area that steals the card's stretched link.

## 14. Bangla, numerals, and RTL

- Every string is a whole template in the host catalog with named
  placeholders (`{n}`, `{scope}`, `{date}`, `{time}`, `{threshold}`,
  `{m}`); built-in English defaults are the fallback tier only. No
  concatenation, no plural surgery: "Only 1 left" and "Only {n} left"
  are separate templates selected by `Intl.PluralRules` for the
  locale.
- Numerals: prose counts follow the host numeral setting (Phase 1
  ratification: Bengali digits for prose counts/dates, Latin for
  price/OTP/phone/IDs). The stock count is a prose count, so Bangla
  UI renders it in Bengali digits when the host selects `beng`, with
  lakh grouping and tabular figures in both systems. Dates and times
  follow the same setting; IDs never render here.
- Bangla line-height: statement 1.65, qualification 1.6, chip label
  1.6 with the reserved Bangla line box; chips and rows grow in block
  size, never clip, never truncate stock copy at any width. Font
  stack appends Bangla faces outside the host font variable per
  typography law; weight stays 400–700; letter-spacing resets to
  normal for Bangla and for Arabic-script locales.
- Bidi isolation: count, date, time, and scope label are each wrapped
  in `bdi` (or `unicode-bidi: isolate`) so a Bangla seller name, a
  Latin date, and an RTL sentence cannot reorder into a false claim.
  The statement uses logical properties throughout
  (`margin-inline-start`, `padding-inline`, `text-align: start`);
  no physical left/right anywhere in the component.
- RTL: layout mirrors by logical properties; icons `check-disc`,
  `warning-triangle`, `error-cross`, `info-circle`, and `clock` are
  in the never-flip registry (clock hands run clockwise in every
  direction) and do not mirror. The chip's icon sits at inline-start
  in both directions.
- Grapheme-safe wrapping: long seller names and Bangla scope labels
  wrap at grapheme boundaries; the count and its unit word never
  split across lines (`white-space: nowrap` on the numeral-plus-word
  group where the template marks it, with the row wrapping around
  the group instead).

## 15. Responsive behaviour

Container queries own component layout; viewport queries are page
chrome only. Thresholds from the spacing allowlist.

- Card context: identical chip at every container width. Below the
  compact-card threshold (168px card width) the chip still renders
  whole or is evicted whole by the card cap; it never shrinks font,
  drops the icon to save space while keeping words ambiguous, or
  truncates. Icon-plus-words is the minimum unit.
- Detail context: single column at every width; statement and
  qualification rows wrap as text. At buy-box containers of 360px and
  above, scope and checked-at may share one qualification row
  separated by a middot; below 360px they stack. No two-column stock
  layout exists at any width — stock is one fact, read once.
- Cart context: statement wraps above the recovery slot at narrow
  containers; at 560px and above the recovery slot may sit inline-end
  on the statement row only if the whole statement fits on one line
  without truncation, otherwise it stacks. Was/now row always stacks
  under the statement.
- 200% text scaling and 320px-equivalent reflow: no horizontal
  scrolling inside the component, no clipped qualification, recovery
  controls remain reachable in DOM order. Mobile and desktop render
  the same facts; density differences are context differences
  (card/detail/cart), never device differences — a desktop card and a
  mobile card make identical claims.

## 16. Acceptance checks (measurable)

Phase 3 appliers prove each check in CI (validator, unit fixtures, or
Playwright as noted). "Renders" means visible text in the shadow tree;
fixtures pin `server-now` so freshness is deterministic.

Derivation and honesty:

- SS-01 Fixture matrix: every mode × count {absent, 0, 1, threshold,
  threshold+1} × freshness {fresh, stale, expired, unprovable} renders
  the section 5.4/6.1 state; no fixture renders a count the input did
  not state. (Unit)
- SS-02 Threshold boundary: count == threshold renders "Only {n}
  left"; count == threshold+1 renders no low claim in any context.
  Thresholds 1, 5, 10 each pinned. (Unit)
- SS-03 Invalid inputs: mode outside vocabulary, count `-1`, `3.5`,
  `03`, Bengali-digit count, threshold 0 and 11, offset-free
  timestamps — each derives per 5.1, none throws, none renders 0 or a
  default claim. (Unit)
- SS-04 Contradictions: in-stock+0 derives out-of-stock;
  out-of-stock+positive derives unknown; allocation+in-stock
  suppresses count; unknown+positive suppresses count. (Unit)
- SS-05 Freshness boundaries at exact ceilings: low at 60:00 fresh,
  60:01 stale-qualified, 6:00:00 stale, 6:00:01 unknown with count
  absent from DOM and accessible name; in-stock/out at 24 h and 72 h;
  orderable at 7/14 days and past ships-at. (Unit)
- SS-06 Unprovable freshness: missing checked-at or server-now
  downgrades every perishable claim to unknown/silence; checked-at
  6 minutes in the future downgrades; 4 minutes does not. (Unit)
- SS-07 No client clock: with device clock skewed +/-30 days, rendering
  is byte-identical for fixed inputs; source grep finds no `Date.now`
  or `new Date()` without argument in the component. (Unit + grep)
- SS-08 Banned copy: validator grep over showcase/demo strings finds
  zero section 7.5 phrases; the only scarcity template in the catalog
  is the exact-count template. (Validator)

Scope, parcel, reservation, notify:

- SS-09 Detail/cart fixtures without `scope-label` are flagged by the
  showcase validator; with it, scope renders in visual block and
  accessible name. Card low-stock fixture without an adjacent seller
  line is flagged. (Validator)
- SS-10 Per-parcel fixture: two parcels, counts 2 and 9, renders two
  scoped statements and no summed count anywhere in the composed
  surface. (Playwright)
- SS-11 Differing thresholds within one showcase category are flagged;
  uniform category threshold passes. (Validator)
- SS-12 Reservation: cart fixture without hold record contains no
  "reserved" wording; `held` without expiry renders no reservation
  claim; `held` with future expiry renders absolute expiry; expired
  hold renders was/now sentence once. (Unit + Playwright)
- SS-13 Insufficient: cart-quantity 3, count 2 renders exact
  both-numbers statement; cart quantity is unchanged in the DOM after
  render (no clamp). (Playwright)
- SS-14 Notify boundary: recovery slot content does not render under
  in-stock, low-stock, or discontinued; renders under out-of-stock
  and unknown; component source contains no input, form, or contact
  capture; stock and restock scope labels match in showcase fixtures.
  (Unit + validator)
- SS-15 Card context: no interactive element inside the component;
  stale low and stale out render no chip; unknown and in-stock render
  nothing (empty shadow content, no reserved box). (Unit)

Presentation, accessibility, localisation:

- SS-16 Geometry: card chip min-height 24px, padding 0 8px, gap 6px,
  icon 14px; detail icon 16px, gap 8px, statement 15px/600,
  qualification 13px; measured in both themes at 390×844 and
  1440×900. (Playwright)
- SS-17 Tokens: source contains no hex outside the alias block, no
  primitive `--bz-p-*` reference, no sale token, no
  `forced-color-adjust`; contrast matrix pairs for every section 12
  text/tint combination pass AA in light and dark. (Validator)
- SS-18 Forced-colors emulation: every state readable from words and
  icon silhouette; chip border present; no invisible text. (Playwright)
- SS-19 Reduced motion: state change produces no animation or
  transition on any element in the component, with and without
  `prefers-reduced-motion`. (Playwright)
- SS-20 Accessible names match 13.2 templates for all states,
  including stale qualification and missing money-timing sentence;
  icons aria-hidden; no tab stop added. (Playwright + axe)
- SS-21 Announcement: revalidation changing one cart line produces
  exactly one polite announcement from the host region; tick-only
  `server-now` updates produce zero; focus inside recovery slot
  survives a stock patch (same node identity). (Playwright)
- SS-22 Bangla fixture: full statement set in Bangla with `beng`
  numerals renders without clipping at 320px container, chip grows
  beyond 24px rather than truncating, lakh grouping correct for a
  five-digit in-stock count. (Playwright, screenshot)
- SS-23 RTL fixture: `dir=rtl` mirrors layout by logical properties,
  icons unmirrored, count/date/scope bidi-isolated and in correct
  order. (Playwright, screenshot)
- SS-24 Reflow: 200% text scaling, no horizontal scroll, no truncated
  stock copy in any context. (Playwright)
- SS-25 API manifest: attributes/properties match section 11.2
  exactly; no events emitted in any fixture; pre-upgrade property
  capture honoured; unknown attributes ignored without throwing.
  (Validator + unit)
- SS-26 Performance: single file within the small-component gzip tier
  (2.6KB) from the performance budget; render once, patch in place —
  attribute change mutates text/icon nodes only, verified by node
  identity assertions. (CI size gate + unit)

## 17. Conflicts and the side taken

- C1. **Stale/expired second boundary unnamed in Phase 1.** Phase 1
  fixes fresh ceilings (60 min low, 24 h in-stock) and says stale is
  qualified, expired downgrades, without naming where stale ends.
  Side taken: this seat rules 6 h / 72 h / 14 days (section 6.1) so
  appliers never improvise. Audit seat 97 may move the numbers; it
  may not leave them unnamed.
- C2. **Token names: badges-chips soft pairs versus canonical tints.**
  `badges-chips.md` names `--bz-warning-soft` / `--bz-danger-soft` /
  `--bz-success-soft` / `--bz-neutral-soft`; the canonical colour
  specs name `--bz-warning-tint` / `--bz-danger-tint` /
  `--bz-success-tint` / `--bz-info-tint`. Side taken: canonical
  colour names win per the design-integration ruling; section 12
  uses tint names only. Seat 85 reconciles the badges spec.
- C3. **Out-of-stock icon.** `badges-chips.md` section 4.6 allows a
  14px slash-circle on the out chip; no slash-circle key exists in
  the delivered icon registry, and integration ruling R3 makes
  `error-cross` (octagon, outline only) the error glyph. Side taken:
  `error-cross` in all contexts; no new key is minted by this seat.
  If seat 97 registers a slash-circle, card context may adopt it
  without changing any other rule here.
- C4. **Unknown on cards.** Badges-chips renders no chip for unknown;
  the honesty law says unknown is the default and must not read as
  in-stock. Side taken: card silence stands (a grid of "not
  confirmed" chips is noise that trains buyers to ignore it), but
  silence is fenced — no adjacent copy may imply confirmed stock, a
  disabled CTA must carry its reason, and detail/cart always state
  unknown in words (sections 10.1, 7.2).
- C5. **Exact count above threshold in detail.** Variant resolution
  shows plain "In stock" above threshold; inventory disclosure is a
  host choice. Side taken: if the host states the count, detail shows
  it exactly ("37 in stock"); withholding is done by supplying
  `null`, never by the component banding a stated number (7.1).
- C6. **Threshold default versus no-data-defaults.** Phase 1 bans data
  defaults and also ratifies threshold default 5. Side taken: the
  threshold is policy, not data, so 5 stands as a stated policy
  default with basis disclosure; a stated-but-invalid threshold
  disables low derivation instead of silently reverting to 5 (5.1),
  which is where the honesty risk actually lives.
- C7. **Notify trigger ownership.** A built-in notify button here
  would duplicate `bz-restock-alert` and put contact-capture pressure
  inside a status statement. Side taken: this component is
  non-interactive with a gated recovery slot only (section 9); the
  restock component owns subscription state and consent. Card context
  gets no notify control at all (9.3).
- C8. **Events.** Hosts may want a stock-change event for CTA gating.
  Side taken: no events (11.6); the host already owns the data that
  changed, and a derived-state property plus variant snapshot
  readiness cover gating without a second source of truth. This
  matches the price-tag presentational precedent.
- C9. **Context default.** API grammar prefers required enums over
  silent defaults. Side taken: `context` defaults to `detail`
  because it is presentational and degrades toward fuller disclosure;
  the showcase validator still requires explicit context in demo
  markup so the default is never exercised silently in documentation.
- C10. **Discontinued freshness.** Applying the out-of-stock expiry to
  discontinued would resurrect terminal offers as unknown. Side
  taken: discontinued never expires on age (6.1); revival is a new
  host-stated mode.

## 18. Showcase obligations

Demo data obeys the honest demo-data charter: fictional scope labels
disclosed as demo, exact counts, checked-at relative to a stated
demo `server-now` with the absolute time visible, one fixture per
derived state per context, stale and expired fixtures labelled as
such, threshold basis shown, hold fixture with absolute expiry, and
Bangla + RTL + dark + forced-colors variants of the full state set.
No demo fixture may use banned copy, a banded count, or a notify form
under a state where section 9 suppresses it.
