# BazaarUI — Variant picker and variant selector

Seat 42, Phase 2 (designer). Design spec only; no product code.
Components: `bz-variant-picker` (existing, reworked as the single-axis
primitive) and `bz-variant-selector` (proposed composite; designed here,
built in Phase 3 only if the scope audit admits it — until then the
picker must not pretend to be the composite).
Sources: `docs/redesign/research-integration.md` (variant selection
depth, price presentation, stock honesty, keyboard/roving inventory),
`docs/redesign/design-integration.md`, `inputs.md`, `badges-chips.md`,
`spacing-layout.md`. Canonical colour values live only in
`colour-light.md` / `colour-dark-cvd.md`; this spec names tokens and
never restates a hex value. Every glyph is a custom icon referenced by
key; zero emoji anywhere, including copy templates and showcase data.

## 0. Laws this spec implements (non-negotiable)

1. **Honesty law is structural, not copy.** A variant claim (exists,
   purchasable, price, stock, size, colour) renders only from host
   data that states it. Absent data renders the specified absent
   state; it never renders a plausible substitute. No invented sizes,
   no invented prices, no silent in-stock, no approximate swatch
   presented as exact, no size equivalence the host did not assert.
2. **No data defaults.** The legacy defaults are deleted: no default
   S/M/L/XL option list, no default "Variant" label, no default
   selected value, no default stock, no default price. Absent or
   empty `options`/`axes` renders the empty/unavailable state
   (section 9), never a demo matrix. Only presentational/mechanical
   defaults exist (heading level, density, unit display order).
3. **No default selection**, with exactly three exceptions, each
   explicit and attributable (section 6): (a) a deep-link/URL variant
   id the host passes in, (b) exactly one purchasable variant in the
   whole matrix **and** host opt-in, (c) an explicit host default
   that resolves to a purchasable variant. "First option", "most
   popular", "middle size", and "cheapest" are never defaults.
4. **Not-made is not out-of-stock.** A combination the seller does
   not make and a combination that exists but cannot be bought now
   are different facts, with different visuals, different
   selectability, different copy, and different recovery paths
   (section 5). Merging them into one greyed "unavailable" is a
   defect, however tidy it looks.
5. **Controlled.** Selection is host-owned. User action emits a
   request event carrying the full next selection and the resolved
   snapshot; the host echoes it back by setting the property
   (synchronously in the handler in the documented recipe). If the
   host does not echo, the control reverts at the end of dispatch.
   The component never silently commits a selection, a price, or a
   stock state of its own.
6. **One axis, one primitive; matrix, one composite.** The picker
   knows one axis and renders options with states it is given. The
   selector owns the axis/variant matrix, computes per-option
   availability, resolves the selected variant, and emits one
   complete snapshot. The picker never computes cross-axis
   availability; the selector never re-implements chip rendering.
7. **Seller is never an axis.** Availability is scoped to one seller
   plus variant plus fulfilment node, and that scope is disclosed
   (section 4.4). Switching seller is a host navigation that rebuilds
   the matrix; it is never a chip in this component.
8. **Colour is never the only signal.** Selected carries ring +
   weight + check badge; out-of-stock carries words; not-made
   carries words and a dashed edge; error carries icon shape plus
   words. Any one channel may be removed by forced-colors mode
   without losing the state.
9. **Patch in place.** Selection, availability, price, and stock
   patches update nodes in place and preserve focus, roving position,
   and scroll. No full re-render on state change; focus is never
   lost to body by the component's own doing.
10. **Money is integer poisha.** Prices, deltas, and unit prices are
    integer poisha in data and events; formatting (taka sign, lakh
    grouping, Latin tabular digits) is presentation only. A missing
    price is unavailable, never zero, never free.

## 1. Component boundary

| Piece | Owner | Notes |
|---|---|---|
| Axis schema, variant matrix, prices, stock, images | Host | Host data is the only source of variant facts |
| Per-option availability derivation | `bz-variant-selector` | Pure function of matrix + current selection (section 5) |
| Single-axis rendering, roving tabindex, chip states | `bz-variant-picker` | Used standalone and inside the selector, one instance per axis |
| Resolved variant snapshot (price/stock/delivery/quantity max source) | Selector emits; host consumes | One snapshot object, never piecemeal reads |
| URL grammar (canonical variant id) | This spec, as pure helpers | Host owns history, routing, canonical tag |
| Gallery image switching | Host + gallery | Selector emits image intent in snapshot; never touches gallery DOM |
| Notify-me / restock subscription | Host (restock component) | Selector exposes the recovery slot only |
| Size guide content | Host | Selector/picker expose the slot and trigger placement only |
| Buy/add-to-cart enablement | Host, from snapshot `readiness` | Component states readiness; it does not disable host buttons |

Boundary rules:

- The picker standalone (no selector) is legitimate for a true
  single-axis product and for non-product choice groups that share
  the geometry (for example address type). In standalone use the host
  supplies each option's state explicitly; the picker derives
  nothing about availability.
- The selector renders 1 to 3 pickers. A fourth axis is a data
  error, not a layout problem (section 4.1): products needing more
  axes need a configurator, which this library does not fake.
- Neither component fetches, caches, stores, reads the client clock
  for freshness, or decrements/pools stock. Freshness is judged
  against host-supplied `server-now` (section 7.3).

## 2. Anatomy

### 2.1 Selector (composite)

DOM order is reading order is visual order. Nothing is visually
reordered away from DOM order.

```
+--------------------------------------------------------------+
| [axis 1 group: legend row + option row]        (picker)      |
| [axis 2 group: legend row + option row]        (picker)      |
| [axis 3 group: legend row + option row]        (picker)      |
| [resolution line: price / stock / reason]                    |
| [recovery row: notify slot, other-seller slot]  (conditional)|
+--------------------------------------------------------------+
```

- Axis groups stack with `--bz-space-7` (20px) gap between groups
  (spacing-layout: groups inside a section take step 7 or 8; variant
  axis to axis is the named step-7 example). No divider lines
  between axes; proximity does the grouping.
- The resolution line sits `--bz-space-6` (16px) below the last axis
  group. It is part of the selector, not the buy box: it states what
  the current selection resolves to (section 8). The host price
  block may mirror it, but the two must read from the same snapshot
  so they cannot disagree.
- The recovery row appears only in the states that have a recovery
  (section 5.4), `--bz-space-4` (8px) below the resolution line.
  It never appears as decoration under a purchasable selection.

### 2.2 Picker (single axis)

```
Colour: Deep maroon (red family)            [size-guide link]
[swatch Deep maroon] [swatch Teal] [swatch Sand · Out of stock]
hint / message row (conditional)
```

- **Legend row:** axis label (14px/600, `--bz-text`), then the
  chosen value restated in `--bz-text-muted` 14px/400 after a colon,
  only when a selection exists on this axis. The restatement is the
  visible name of the chosen option (for colour: fancy name plus
  plain family, section 10.2), never the raw id. When nothing is
  chosen, the row shows the label alone plus the required marker if
  required — it never shows a placeholder value such as "Select" as
  if it were a choice, and never shows the first option.
- **Size-guide trigger** (size axes only, host slot): inline-end of
  the legend row, a text button with icon key `ruler` at 16px if
  that key is in the canonical registry, otherwise text only; 44px
  target, label from host strings (for example "Size guide"). It is
  a disclosure/dialog trigger owned by the host; the picker only
  reserves the placement. If the host supplies no guide, no trigger
  renders — a dead "Size guide" link is banned.
- **Option row:** flex wrap, gap `--bz-space-4` (8px) both axes.
  Options wrap to as many lines as needed; they never scroll
  horizontally, never shrink below their minimums, and are never
  truncated with an ellipsis or a plus-N chip. Every option the
  host listed is reachable and visible by scrolling the page.
- **Hint row** (optional, host text, 13px `--bz-text-muted`,
  line-height 1.45 Latin / 1.6 Bangla): between legend row and
  option row, wired by `aria-describedby`. One hint maximum.
- **Message row** (conditional): error or warning, 6px below the
  option row, icon 16px + text 14px/500, per inputs section 8.2.
  This row belongs to messages; hints never move here.

### 2.3 Option chip anatomy

Variant options are rounded rectangles, not pills (badges-chips shape
language: a rectangle is a purchasable configuration, a pill is a
filter). Radius `--bz-radius-md` (12px) on all corners.

| Part | Measurement |
|---|---|
| Chip min-block-size | 44px (the painted chip is the target; section 13, conflict C1) |
| Chip min-inline-size | 48px for size options; 44px for all other kinds |
| Chip padding | 8px block, 14px inline (`--bz-space-4` / 14px named chip padding) |
| Chip border | 1.5px solid `--bz-border-strong` at rest |
| Primary label | 15px, weight 500; selected 700; line-height 1.35 Latin / 1.6 Bangla |
| Sublabel (measurement, delta, unit price, state word) | 13px, weight 400, `--bz-text-muted` unless a state token applies; line-height 1.35 / 1.6 Bangla |
| Label-to-sublabel gap | 2px (`--bz-space-1`, optical) |
| Swatch disc (colour kind) | 24px diameter, `--bz-radius-round`, 1px ring `--bz-border-strong`, 8px gap to label |
| Pattern tile (pattern kind) | 24px square, `--bz-radius-sm` (8px), 1px ring `--bz-border-strong`, 8px gap |
| Check badge (selected) | 18px disc, `--bz-primary` fill, icon key `check` in `--bz-on-primary` at 12px, anchored inset-block-start -7px / inset-inline-end -7px over the chip corner, 2px ring in `--bz-surface` |
| State icon (where used) | 16px, 6px gap to its word |

- A chip with a sublabel grows: min-block-size stays 44px, actual
  block size is content-driven (typically 56px with one sublabel
  line, 72px with two). All chips in one axis row share the row
  height per wrapped line (align-items stretch within the line), so
  a two-line capacity chip does not make its neighbours look broken;
  text inside a stretched chip is top-aligned with the standard
  padding, never vertically centred against a taller neighbour.
- The check badge overhangs the chip corner by 7px; the option row
  therefore carries 8px block-start padding compensation inside the
  group (first row) and the 8px row gap absorbs later rows, so the
  badge is never clipped by the group, the panel, or a scroll
  container. Overflow-hidden ancestors must leave 8px clearance on
  block-start and inline-end, same rule as the focus ring.
- Text never truncates inside a chip. A long colour name wraps to a
  second line inside its chip (chip grows inline first: max-inline-
  size 100% of the container; a chip wider than the container is a
  data defect the validator flags, section 14). Bangla labels get
  the 1.6 line-height and the chip grows; density never reduces
  font size.

## 3. Tokens

Token names only. Values are canonical in the colour specs; spacing
values are canonical in spacing-layout; this component maps each
token once in its alias block and body CSS uses private aliases with
no fallbacks (Phase 1 token architecture).

| Token | Role in this component |
|---|---|
| `--bz-surface` | Chip background at rest; check-badge separation ring |
| `--bz-surface-muted` | Out-of-stock chip fill; disabled-group fill |
| `--bz-surface-inset` | Not-made chip fill (recessed, reads as "not a real thing") |
| `--bz-text` | Axis label, option primary label, resolution price |
| `--bz-text-muted` | Chosen-value restatement, sublabels, hints, unavailable price words |
| `--bz-border` | Decorative divider only; never a chip edge alone |
| `--bz-border-strong` | Resting chip border, swatch/pattern ring |
| `--bz-primary` | Selected border, check-badge fill |
| `--bz-on-primary` | Check glyph on the badge |
| `--bz-primary-soft` | Selected chip background |
| `--bz-primary-text` | Selected sublabel where it must stay readable on primary-soft; size-guide trigger text |
| `--bz-danger` | Error border accent (inset shadow, no layout shift) |
| `--bz-danger-text` | Error message text; required marker |
| `--bz-danger-tint` | Error-summary-target flash only, never a resting fill |
| `--bz-warning-text` | Warning message text (free-size envelope missing, stale stock) |
| `--bz-warning-tint` | Warning panel fill where a panel is used |
| `--bz-success-text` | In-stock confirmation text in resolution line |
| `--bz-focus-inner` | Inner band of the double focus ring |
| `--bz-focus-ring` | Outer band of the double focus ring |
| `--bz-radius-md` | Chip corners |
| `--bz-radius-sm` | Pattern tile corners |
| `--bz-radius-round` | Swatch disc, check badge |
| `--bz-space-1` … `--bz-space-8` | Spacing per section 2 (steps 1, 3, 4, 6, 7 used) |
| `--bz-control-h-min` | 44px floor reference for chip min-block-size |
| `--bz-font` | Type stack (Bangla faces appended by typography spec) |

No new tokens are proposed by this seat. In particular there is no
`--bz-variant-*` colour token: variant state reuses the semantic
families so a host theme cannot make out-of-stock look like a sale.
Sale tokens (`--bz-sale` family) never appear in this component; a
variant price delta is money text, not a sale claim.

Icons referenced by key only: `check` (selected badge), `info-circle`
(not-made and unknown-stock explanation), `warning-triangle`
(warnings), `error-cross` (required error, octagon per integration
ruling R3), `ruler` (size-guide trigger, if registered),
`chevron-down` is **not** used (no dropdown variant of this control
exists; see conflict C7). No other icon keys are introduced.

## 4. Data model

### 4.1 Axes

```
axis = {
  id: string,            // stable, unlocalised, unique in product
  kind: "size" | "colour" | "capacity" | "pack" | "text",
  label: string,         // host-localised, required, non-empty
  required: boolean,     // default true when axis has >1 option
  options: [option]      // host order is display order; never re-sorted
}
```

- 1 to 3 axes. Zero axes renders the empty state (section 9.1).
  Four or more axes, duplicate axis ids, duplicate option ids
  within an axis, or an unknown `kind` renders the data-error state
  (section 9.3) — never a partial matrix with the offending axis
  silently dropped.
- Option order is host order and is meaningful (size ascending,
  colour as photographed). The component never sorts, never moves
  purchasable options first, and never hides unavailable options at
  the end. Reordering by availability would make the matrix lie
  about what exists.
- `required: false` is permitted only where buying without the
  choice is genuinely possible (for example optional gift wrap as a
  text axis). A required axis with exactly one option still renders
  (the buyer must see what they are getting) but see section 6.2.

### 4.2 Options

```
option = {
  id: string,            // stable, unlocalised, unique in axis
  label: string,         // host-localised visible name, required
  // kind-specific, section 10:
  swatch?: {...},        // colour kind
  size?: {...},          // size kind, structured system
  capacity?: {...},      // capacity kind
  pack?: {...},          // pack kind
}
```

An option with an empty label, or a colour option with neither a
name nor a family (section 10.2), is a data error for the whole
selector, not a chip with a blank face.

### 4.3 Variants (the matrix)

```
variant = {
  id: string,                       // canonical variant id (URL, cart, wishlist key)
  optionIds: { [axisId]: optionId },// exactly one entry per axis
  pricePoisha: integer | null,      // null = price unavailable, never 0
  compareAtPoisha?: integer | null, // with reference-kind, price spec owns rendering
  stock: {
    mode: "in-stock" | "preorder" | "backorder" | "made-to-order"
        | "out-of-stock" | "discontinued" | "unknown",
    count: integer | null,          // exact available-to-promise, or null
    checkedAt: string | null,       // absolute, offset-bearing
    shipsAt?: string | null,        // preorder/backorder/made-to-order
    moneyTiming?: string | null     // host copy key for when money is taken
  },
  quantityMax: integer | null,      // null = no stated maximum, never invented
  imageId: string | null,           // gallery media id for this variant
  sku?: string | null               // display only where host enables it
}
```

- **Sparseness is meaning.** A combination with no variant row is
  not-made. The host must not pad the matrix with placeholder rows
  to make it rectangular; padding converts a truthful "we do not
  make XL in maroon" into a false "sold out".
- A variant row referencing an unknown axis or option id, two rows
  with the same combination, or two rows with the same variant id
  is a data error (section 9.3). The component never guesses which
  row wins.
- `pricePoisha` must be a non-negative integer or null. A float, a
  negative, or a numeric string is a data error, not a rounding
  opportunity. Zero is a real price only for a genuinely free
  variant and must be accompanied by host free-reason copy in the
  resolution line; otherwise zero is treated as unavailable price
  (honesty law: missing price never renders as free).
- Stock `count` is host available-to-promise for this seller +
  variant + fulfilment node. The component never decrements it,
  pools it across variants, or sums it across options.

### 4.4 Scope disclosure

Availability is meaningless without its scope. The selector takes
`scope-label` (host string, for example "Sold by Aarong, ships from
Dhaka") rendered as 13px `--bz-text-muted` text directly under the
resolution line whenever any stock state is shown. If the host
omits it, stock words still render (they are host facts) but the
validator flags the omission in showcase/CI (rule VP-14); the
component does not invent a seller name. Changing seller or node
means the host supplies a new matrix and a new selection; the
component treats it as a new product for selection purposes and
never carries a selection across scopes silently (section 6.4).

## 5. Availability derivation (the heart of the spec)

### 5.1 Per-option state

For each option, consider the set of variant rows consistent with
that option **and** with the current selections on all *other*
axes (the option's own axis selection is ignored for its own row of
chips, so the buyer can always see the alternatives on the axis
they are changing). Exactly one state results:

| State | Derivation | Selectable? |
|---|---|---|
| `available` | At least one consistent row is purchasable now (`in-stock` with count null or > 0, freshness not expired) | Yes |
| `orderable` | No row purchasable now, but at least one row is `preorder`, `backorder`, or `made-to-order` | Yes, with mode word |
| `unknown-stock` | Rows exist, none purchasable/orderable/out-of-stock conclusively; best row is `unknown` or expired-freshness | Yes, with unknown word; readiness blocked (section 8) |
| `out-of-stock` | Rows exist and every consistent row is `out-of-stock` (count 0 or mode stated) | No — focusable, reason announced |
| `discontinued` | Rows exist and every consistent row is `discontinued` | No — focusable, reason announced |
| `not-made` | No consistent row exists | Yes — selecting it clears invalidated later axes (5.3) |

Precedence when rows disagree: available > orderable >
unknown-stock > out-of-stock > discontinued > not-made. A single
purchasable completion makes the option available; the component
never averages. Mixed out-of-stock + discontinued with no better
row renders `out-of-stock` if any row is out-of-stock (restock is
conceivable), else `discontinued`.

The same derivation runs in the standalone picker only if the host
supplies states directly; the picker itself contains no matrix code.

### 5.2 Why not-made stays selectable

Not-made is information about the catalogue, not a dead end. The
buyer who wants XL learns "XL is not made in maroon" by choosing XL
and seeing the colour axis clear with an explanation — or by
choosing maroon first and seeing XL marked not-made but still
tappable to explore. Disabling not-made chips would hide the shape
of the range and trap the buyer in whichever axis they touched
first. Out-of-stock, by contrast, is a real variant that cannot be
bought; selecting it could only produce a dead checkout, so it is
not selectable, but it stays focusable and explained, with a
recovery path (notify slot), because "sold out in M" is exactly
what the buyer needs to know.

### 5.3 Invalidation cascade

Selecting an option can invalidate selections on other axes (the
combination is not-made, or the previously selected option on
another axis becomes out-of-stock under the new constraint).

- Axes are ordered as the host listed them. When a selection on
  axis *i* makes the current selection on a **later** axis
  inconsistent (no consistent row), the later selection is cleared
  in the same request event, and the change is announced
  (section 11.4) and named in the resolution line until the next
  selection. Earlier axes are never cleared by a later axis: the
  buyer's first decision is the anchor. If a later-axis choice
  conflicts with an earlier axis, the later choice is the not-made
  exploration and the earlier selection stands; the resolution line
  states the combination is not made and names both values.
- A selection that becomes out-of-stock (row exists, stock gone)
  is **kept selected** and the resolution line states out-of-stock
  with recovery. Silently clearing it would pretend the buyer never
  chose it and would lose the notify-me target. Kept-but-unbuyable
  is honest; readiness is `out-of-stock` (section 8).
- The cascade is computed by the selector and included in the
  request event (`cleared: [{axisId, optionId, reason}]`), so the
  host echo is one atomic selection, never a sequence of flickering
  intermediate states.

### 5.4 Chip rendering per state

All states share the geometry of section 2.3. State is carried by
border style, fill, weight, icon, and words — never colour alone,
never strikethrough (strikethrough is reserved for was-price; a
struck size reads as a price claim and is banned here, superseding
the legacy picker).

| State | Border | Fill | Label | Sublabel / extra |
|---|---|---|---|---|
| available, unselected | 1.5px `--bz-border-strong` | `--bz-surface` | `--bz-text` 500 | measurement/delta/unit price if determinate (section 7) |
| available, selected | 1.5px `--bz-primary` + inset 1px `--bz-primary` ring | `--bz-primary-soft` | `--bz-text` 700 | as above; check badge |
| orderable | as available | as available | as available | mode word sublabel ("Preorder", "Made to order") in `--bz-text-muted`; ships date only in resolution line, never crammed in chip |
| unknown-stock | 1.5px `--bz-border-strong` | `--bz-surface` | `--bz-text` 500 | "Stock not confirmed" sublabel, icon `info-circle` 16px |
| not-made | 1.5px **dashed** `--bz-border-strong` | `--bz-surface-inset` | `--bz-text` 500 | "Not made in {other axis value}" or "Not made" sublabel, icon `info-circle` 16px |
| not-made, selected | 1.5px dashed `--bz-primary` + inset 1px dashed ring | `--bz-primary-soft` | `--bz-text` 700 | as above; check badge (it *is* the buyer's exploration) |
| out-of-stock | 1px `--bz-border` | `--bz-surface-muted` | `--bz-text-muted` 500 | "Out of stock" sublabel in `--bz-danger-text` 600 |
| discontinued | 1px `--bz-border` | `--bz-surface-muted` | `--bz-text-muted` 500 | "Discontinued" sublabel in `--bz-text-muted` 600 |
| out-of-stock, was selected | 1.5px `--bz-danger-text` | `--bz-surface-muted` | `--bz-text` 700 | "Out of stock" sublabel; check badge replaced by `error-cross` badge in `--bz-danger` fill with `--bz-on-danger` glyph |

- Hover (fine pointers only, `@media (hover: hover) and
  (pointer: fine)`): border darkens one step toward `--bz-text`
  via the alias-block hover literal; no fill change, no shadow, no
  lift. Out-of-stock/discontinued chips show `cursor: not-allowed`
  on desktop and no hover change. Not-made chips keep the pointer
  cursor — they are explorable.
- Pressed/active: instant paint change only (fill steps to
  `--bz-surface-muted` for unselected, `--bz-primary-soft` deepens
  via hover literal for selected). No scale, no ripple.
- The whole group disabled (host `disabled`, for example while a
  cart operation is in flight): chips take the out-of-stock fill
  treatment but keep their state words, `aria-disabled` on the
  group, roving tabindex preserved so the state remains readable by
  keyboard, activation emits nothing. A disabled group that the
  buyer might expect to use carries a reason hint ("Updating your
  cart…") — silent dead groups are banned (inputs law).

## 6. Selection rules

### 6.1 The default-selection ban and its three exceptions

On first render with no host selection, **nothing is selected** on
any axis, the resolution line shows the incomplete state
(section 8), and readiness is `incomplete`. This holds even when
one option is obviously the flagship. The exceptions, in precedence
order:

1. **Deep-link / URL variant id.** Host passes `initial-variant-id`.
   The selector resolves it against the matrix: if the row exists,
   all axes seed from it, whatever its stock state (a shared link to
   a sold-out variant must show that variant sold out, not silently
   substitute a purchasable cousin). If the id does not exist, no
   seeding occurs and the snapshot carries
   `initialResolution: "unknown-variant"` so the host can show its
   own notice; the component never falls back to a default.
2. **Explicit host default.** Host passes `default-selection`
   (map of axis id to option id, may be partial). It seeds only if
   every named option exists **and** the seeded combination is
   consistent with at least one purchasable or orderable row. A
   host default that resolves to not-made or out-of-stock is
   refused wholesale (no partial seeding), readiness stays
   `incomplete`, and the snapshot carries
   `initialResolution: "default-refused"` with the reason. The host
   asked for a convenience default; honouring it into a dead end
   would be a lie by omission.
3. **Exactly one purchasable variant.** If the matrix contains
   exactly one purchasable-or-orderable row and the host set the
   boolean `select-single`, all axes seed from that row. Without
   the opt-in, nothing seeds: the exception is a permission, not an
   obligation, and controlled hosts may prefer the buyer to confirm
   even a lone variant (conflict C5).

Seeding happens before first paint (no flash of unselected, no
layout shift), is recorded in the snapshot as
`selectionSource: "deep-link" | "host-default" | "single" |
"user" | "none"`, and emits no change event on load — the host
supplied or authorised it. The host reads the initial snapshot via
the `snapshot` property or the `bz-variant-resolve` event fired
once after connect with `source: "initial"`.

### 6.2 Single-option axes

An axis with one option renders that option as a chip like any
other. It is selected only under the same three exceptions (a
one-option axis inside a multi-variant product does not auto-select
while other axes are open — that would misstate completeness). If
the whole product has one axis, one option, one purchasable row,
exception 3 applies with host opt-in; without opt-in the buyer taps
once. The chip is never rendered as static text pretending to be a
choice already made, and never hidden: hiding it would hide what
the buyer is getting (for example "Pack of 1" vs an assumed single).

### 6.3 Changing and clearing

- Tapping/activating a selectable option requests that selection.
  Re-activating the already-selected option emits nothing (radio
  semantics; there is no toggle-off on a required axis).
- On an optional axis (`required: false`), re-activating the
  selected option requests clearing that axis, announced as such.
  Optional axes also render a "None" chip only if the host lists it
  as an option; the component does not invent one.
- There is no clear-all control in the selector. Clearing is a host
  navigation (new product/scope) or per-axis optional clearing.
  A clear-all here would invite accidental loss of a configured
  variant with no undo.

### 6.4 Scope and product changes

When the host replaces the matrix (different product, seller, or
node), it must also replace the selection. If the host replaces
the matrix while keeping a selection that no longer resolves, the
selector renders the data-error state rather than guessing a
nearest match — nearest-match substitution is how a buyer ends up
with the wrong size in the cart.

## 7. Price and stock per variant

### 7.1 Resolution price (complete selection)

When every required axis is selected and the combination has a row,
the resolution line shows that row's price: taka sign span +
lakh-grouped amount, Latin tabular digits, 20px/700 `--bz-text`
(detail hierarchy; the host price block may be larger, this line is
the selector's own statement and must match it). Compare-at and
percent claims belong to the price component's rules
(reference-kind, floored percent, lowest-30-days) and are not
re-derived here; if the host renders them, they read the same
snapshot. `pricePoisha: null` renders "Price unavailable" in
`--bz-text-muted` 15px/600 — never a zero, never "Free", never the
price of a neighbouring variant.

### 7.2 Incomplete-selection price (range honesty)

While selection is incomplete, the resolution line shows a range
over **purchasable-or-orderable completions only**, consistent with
the selections made so far:

- All completions same price: that single price, no range theatre.
- Differing prices: "৳450 – ৳650" with the taka sign on both ends,
  plus the words "depending on options" (host string) in 13px
  muted. A bare "from ৳450" is permitted only when the cheapest
  completion is purchasable now (not merely orderable) — the price
  spec's from-rule, applied unchanged.
- No purchasable/orderable completion (all remaining rows
  out-of-stock, or combination not-made): no price at all. The line
  states the stock/not-made fact instead. Showing a price for
  something that cannot be bought in any completion is banned.
- Any completion with `pricePoisha: null` poisons the range: the
  line shows "Price depends on options" without numbers, because a
  range that silently excludes the unpriced variant understates
  what the buyer may pay.

### 7.3 Chip-level price and stock (determinate only)

Chip sublabels may carry price or stock only when the fact is
**determinate** for that option under the current other-axis
selections:

- **Delta:** "+৳200 vs 500 ml" — exact poisha difference against a
  named base option on the same axis, rendered only when every
  purchasable/orderable completion of this option has one identical
  price and the base option likewise. The base is the host-named
  `deltaBaseOptionId` or, absent that, the currently selected
  option on the axis; with neither, no deltas render. A delta
  without its base named in the same sublabel is banned. Negative
  deltas render with a minus sign and the same base naming; there
  is no "save" wording on a delta.
- **Capacity/pack full price:** section 10.3/10.4 — these kinds
  show full price and unit price instead of deltas, under the same
  determinacy rule.
- **Low stock:** "Only {n} left" renders on a chip only when the
  option resolves to exactly one consistent row (all other axes
  selected) with an exact count at or below the low-stock
  threshold (host `low-stock-threshold`, default 5, category policy
  1–10), freshness within ceiling. Counts are never summed or
  minimised across completions to manufacture scarcity. The full
  stock statement always lives in the resolution line (7.4); the
  chip copy is a repeat, never the only copy.
- Freshness ceilings from the stock spec apply unchanged: low
  counts stale after 60 minutes, in-stock after 24 hours, judged
  against host `server-now`. Stale renders qualified ("Only 3 left
  · checked 2 hours ago", host string); expired downgrades the row
  to `unknown-stock` for derivation. The component never reads the
  client clock.

### 7.4 Resolution stock statement

Complete selection, by row mode:

| Mode | Resolution line (host strings, templates in 11.5) |
|---|---|
| in-stock, count above threshold or null | "In stock" in `--bz-success-text` 15px/600, icon `check-disc` 16px if registered, else text only |
| in-stock, exact count at/below threshold | "Only {n} left" `--bz-warning-text` 600, icon `warning-triangle` 16px |
| preorder / backorder / made-to-order | "{Mode} · ships {date}" + money-timing line beneath (when money is taken, slip/cancellation right) in 13px muted; both host facts, neither optional if the mode is claimed |
| out-of-stock | "Out of stock" `--bz-danger-text` 600 + recovery row (notify slot) |
| discontinued | "Discontinued" muted 600; no notify slot (notify for a discontinued variant is a false promise) |
| unknown / expired | "Stock not confirmed" muted 600, icon `info-circle`; readiness blocked unless host policy allows (section 8) |
| not-made combination | "This combination is not made" + the two conflicting values named; no price, no stock claim |

Banned copy, validator-enforced wherever the host strings are
checked in showcase: "hurry", "selling fast", "almost gone",
"limited stock" without the exact count, "only a few left".
Scarcity is a number or it is silence.

## 8. Resolution snapshot and readiness

Every state change (and once on connect) produces one snapshot.
This is the single source the host uses for price block, stock
chip, delivery promise, quantity maximum, gallery image, cart line,
and URL. Reading variant facts from anywhere else is how surfaces
disagree.

```
snapshot = {
  selection: { [axisId]: optionId },        // partial is normal
  selectionSource, initialResolution,        // section 6.1
  complete: boolean,                         // all required axes chosen
  variantId: string | null,                  // row id when complete + row exists
  combination: "exists" | "not-made" | "incomplete",
  pricePoisha: integer | null,               // resolved row only
  priceRangePoisha: { min, max } | null,     // incomplete only, 7.2 rules
  stock: { mode, count, checkedAt } | null,  // resolved row only
  quantityMax: integer | null,
  imageId: string | null,
  readiness: "ready" | "incomplete" | "not-made" | "out-of-stock"
           | "discontinued" | "unknown-stock" | "price-unavailable"
           | "data-error",
  missingAxes: [axisId],                     // for error summary wording
  cleared: [{ axisId, optionId, reason }]    // cascade record, 5.3
}
```

- `readiness: "ready"` requires: complete, row exists, mode
  purchasable or orderable, price non-null. Orderable is ready
  (preorder is a real purchase) but the host CTA copy must carry
  the mode ("Preorder now", host decision from the same snapshot).
- `unknown-stock` blocks readiness by default. A host whose policy
  genuinely sells against unconfirmed stock sets
  `unknown-stock-policy="allow"` explicitly; the snapshot then
  reports `ready` with `stock.mode: "unknown"` still visible, and
  the resolution line still says "Stock not confirmed". The
  component never upgrades unknown to in-stock in any field.
- `quantityMax` passes through untouched. The stepper enforces it
  and names which limit binds; the selector never clamps, defaults
  (no invented maximum of 10), or hides it.
- `imageId` is an intent, not an action: the host gallery switches
  by media role, preloads on hover/focus of a colour chip where the
  host enables it, and a missing variant image keeps the generic
  image with a "photo shows {value}" caption (gallery spec).
  CSS recolouring of a product photo to fake a colourway is banned
  at every layer; the selector never emits a tint instruction.

## 9. Empty, loading, and error states

### 9.1 No axes / no options

Absent, null, or empty `axes` (selector) or `options` (picker):
render nothing but a host-string unavailable line ("Options
unavailable") in 14px muted with icon `info-circle`, readiness
`data-error` is **not** used (empty may be a legitimate
single-variant product the host models elsewhere); snapshot reports
`complete: false`, `readiness: "incomplete"`, `missingAxes: []`.
An empty array is honoured as empty — it is never replaced by
defaults. A picker with an axis label but zero options renders the
label plus the unavailable line, so the gap is visible, not silent.

### 9.2 Loading

The selector has no internal loading state and no skeleton chips:
variant facts are host data, and skeleton sizes would invent a
range. While the host fetches the matrix it renders its own
placeholder outside the component (skeleton spec geometry) and
mounts the selector when data lands. If the host must mount early,
`aria-busy="true"` on the host element with no chips rendered is
the only sanctioned form.

### 9.3 Data error

Duplicate ids, unknown references, >3 axes, malformed price,
unresolvable kept selection (6.4), colour option without name:
render one panel — `--bz-danger-tint` fill, 1.5px `--bz-danger-text`
border, radius `--bz-radius-md`, padding `--bz-space-6`, icon
`error-cross` 20px, host-string heading "Options could not be
loaded" plus a plain sentence — and no chips at all. A partial
matrix is worse than none: every chip it showed would be a claim
the data did not support. Readiness `data-error`; the error detail
(structured code, section 12.4) goes in the snapshot and console,
never as raw ids in buyer-facing copy.

### 9.4 Required error (buy attempt)

Required-axis errors appear **only after a buy/add attempt** (host
sets `show-errors` or calls `validate()`), never on first render,
never on blur of an untouched axis (punish late, inputs law).

- Each missing required axis: message row under its option row,
  icon `error-cross` 16px in `--bz-danger-text`, text 14px/500
  `--bz-danger-text`: "Choose a {axis label}" (whole template,
  host-localised). The axis group gets `aria-invalid="true"` and
  the message joins `aria-describedby`.
- Wording is identical in the host error summary; the summary entry
  links to the axis group and activating it moves focus to the
  group's roving stop (first chip), not to the legend.
- Focus moves to the **first** missing axis group on a failed buy
  attempt. No shake animation, no scroll-jacking beyond the
  focus scroll with sticky-chrome scroll-padding.
- The error clears the moment that axis gains a selection
  (reward early), including via cascade or host echo. Other axes'
  errors persist independently.
- A not-made or out-of-stock complete selection is not a required
  error; it is a resolution state with its own copy. Conflating
  them would tell the buyer to "choose" when they already have.

## 10. Kind-specific rendering

### 10.1 Size — structured Bangladesh size systems

Size options carry a structured system, never a bare string the
component must parse:

```
size = {
  system: "alpha" | "inch" | "shoe-uk-eu" | "age" | "free",
  code: string,                 // "M", "32", "UK 9", "4-5Y", "Free"
  measurements?: [ { part: "chest"|"waist"|"length"|"hip"|"shoulder"
                          |"sleeve"|"inseam"|"foot-length"|"height"|"weight",
                     minCm: number, maxCm: number } ],
  envelope?: { ... }            // free system, see below
}
```

- **Alpha** (XS–5XL and host extensions): code is the label.
  Measurement sublabel from structured measurements where supplied
  ("Chest 38–40 in"). The component never asserts an alpha-to-inch
  equivalence the host did not supply: "M = 38" is a host claim or
  it does not render.
- **Inch** (waist/length trousers, panjabi length, etc.): label is
  the inch value as sold ("32", "32 × 42" for waist × length where
  both are the option). Measurements stored in cm internally,
  displayed inch-first with cm in parentheses in the size guide;
  chip sublabel shows the second dimension or the cm value
  ("81 cm") where space allows. Conversion: 1 in = 2.54 cm exactly,
  displayed cm rounded to whole numbers, displayed inches to the
  nearest 0.5 where derived from cm; a derived value is marked as
  approximate in the guide ("about 32 in"), never on the chip.
- **Shoe UK/EU:** label carries both systems as supplied
  ("UK 9 · EU 43"); the component never converts UK to EU itself —
  conversion tables disagree by brand, and a wrong conversion is a
  wrong shoe. Foot-length measurement sublabel where supplied
  ("27.1 cm foot"). US size renders only if the host supplies it.
- **Age** (children): label as supplied ("4–5 years"), sublabel
  height/weight envelope where supplied ("Height 104–110 cm").
  Age alone without an envelope renders a warning hint under the
  axis (host string, `warning-triangle`): children of the same age
  differ, and the component says so rather than implying fit.
- **Free size:** label is host copy ("Free size"). It **must**
  carry a measurement envelope (the body range it actually fits,
  for example "Fits chest 36–44 in") as sublabel or axis hint.
  Without an envelope, a warning renders under the axis:
  "Measurements not provided by the seller" (`warning-triangle`,
  `--bz-warning-text`). The phrase "one size fits all" and its
  Bangla equivalents are validator-banned in host strings checked
  by showcase: no garment fits all, and the component will not
  print the claim.
- Size chips: min-inline-size 48px, label centred, sublabel centred.
  A size axis mixing systems (alpha and inch in one axis) is a
  data error unless the host marks the axis `mixed-systems` with a
  hint explaining it — mixed systems silently in one row is how
  buyers order a waist size thinking it is a chest size.

### 10.2 Colour — swatch honesty

```
swatch = {
  family: string,          // plain family: "red", "teal", "sand" (host-localised)
  fancyName?: string,      // "Deep maroon" — never alone
  fill: { type: "solid", value: string }
      | { type: "two-tone", values: [string, string] }
      | { type: "pattern", patternId: string, word: string },
  source: "measured" | "brand" | "approximate"
}
```

- **Name plus family, always.** Visible label is fancy name where
  supplied, with the plain family in the legend restatement and
  accessible name ("Deep maroon, red family"). A fancy name alone
  ("Midnight Whisper") is banned; a hex value alone is banned
  hardest — hex-only swatches with no name do not render as
  options at all (data error, 9.3), because a buyer who cannot
  perceive the swatch would have literally nothing.
- **Fill:** solid disc; two-tone is a 50/50 diagonal split
  (inline-start-top to inline-end-bottom, mirrored in RTL so the
  first-named colour stays at the reading-start side); pattern is
  a custom SVG pattern tile from the registry by `patternId` plus
  the pattern word in the label ("Striped", "Checked", "Floral")
  — pattern is never conveyed by the tile alone.
- **Source honesty:** `source: "approximate"` renders the axis
  hint "Screen colour may differ from the product" (host string)
  once under the axis, not per chip. `measured`/`brand` render no
  disclaimer theatre. The component never upgrades approximate to
  exact in any field or name.
- Swatch values are host data (the product's colour), not theme
  tokens; they are the one place a literal colour enters the
  component, validated to a plain colour value before it reaches
  style (legacy `safeColor` discipline kept). White and near-white
  swatches keep the `--bz-border-strong` ring so they do not vanish
  on `--bz-surface`; black swatches keep the ring so they do not
  merge with text. The ring is never removed for aesthetics.
- Colour chips are wider by construction (disc + name); they wrap
  like other chips. A colour axis never collapses to disc-only
  chips at narrow widths — dropping the name to save space drops
  the information the name exists to carry.

### 10.3 Capacity

Label is the amount with unit as sold ("500 ml", "1 kg", "64 GB").
Sublabel: full price and unit price, both determinate-only
(section 7.3): "৳320 · ৳64/100 ml". Unit-price denominator is
canonical per category (per 100 ml, per 100 g, per litre, per GB —
host supplies `unitDenominator`; the component formats, never
chooses a denominator that flatters). Where price is indeterminate
or unavailable, the sublabel omits money entirely rather than
showing a neighbouring variant's price.

### 10.4 Pack

Label is the pack as sold ("Pack of 6", "2 × 500 ml"). Sublabel:
full price and per-unit price ("৳540 · ৳90 each") under the same
determinacy rule. **Pack is not quantity:** selecting a pack of 6
does not set the quantity stepper to 6, the stepper multiplies
packs, and `quantityMax` counts packs. The snapshot states the
variant; the host cart line names the pack in words so "2" in the
cart never ambiguously means two units.

### 10.5 Text

Free-form axis (flavour, scent, finish, gift-wrap wording class):
label plus optional host sublabel, no swatch, no measurement, no
price delta unless determinate under 7.3. Text options are where
host copy discipline matters most: labels are names, not claims —
"Natural" as a flavour name is host data; the component adds no
badge, leaf icon, or virtue styling to it.

## 11. Accessibility

### 11.1 Roles and structure

- Each axis group: `role="radiogroup"` with `aria-labelledby`
  pointing at the legend row label, `aria-required` where required,
  `aria-invalid` only while a required error shows. (Fieldset/legend
  is acceptable in standalone picker use per inputs 2.2; inside the
  selector, radiogroup is canonical so all axes behave identically.)
- Each chip: native `<button type="button">` with `role="radio"`
  and `aria-checked` matching painted state exactly. Out-of-stock
  and discontinued chips carry `aria-disabled="true"`, never the
  `disabled` attribute — they must stay arrow-focusable to explain
  themselves. Not-made chips are ordinary selectable radios.
- One tab stop per axis (roving tabindex). Tab enters the group at
  the selected chip, or the first chip when nothing is selected
  (never at a default the buyer did not choose — first chip is a
  focus position, not a selection). Tab leaves the group; axes are
  separate stops, so a 3-axis selector is 3 stops on the purchase
  path, inside the 12-stop product-detail budget.

### 11.2 Keyboard

| Key | Behaviour |
|---|---|
| ArrowRight / ArrowDown | Move focus to next chip (logical direction: ArrowRight is inline-next in LTR, inline-previous in RTL; ArrowDown is always next in DOM order) and select it if selectable |
| ArrowLeft / ArrowUp | Move to previous chip, same select-if-selectable rule |
| Home / End | First / last chip in DOM order, select if selectable |
| Space / Enter | Select focused chip if selectable; on optional axis, clear if already selected; on out-of-stock, announce reason and recovery, select nothing |
| Tab / Shift+Tab | Leave / enter group at roving stop; never trapped |

- Arrows **move and select** purchasable/orderable/not-made/
  unknown-stock chips (APG radio behaviour, research inventory).
  Arrowing onto an out-of-stock or discontinued chip moves focus
  there, selects nothing, and announces its reason; arrowing past
  it continues normally. Focus and selection may therefore differ
  transiently on an unselectable chip — `aria-checked` stays on the
  truly selected chip, and the resolution line does not change.
- No wrap-around at group ends for arrows? APG radios wrap; this
  spec wraps within the axis (last to first) because size rows are
  short and wrap is expected radio behaviour — but wrapping never
  crosses into another axis. Direction is read per keydown, never
  cached, so a mid-session `dir` change behaves correctly.
- Type-ahead is not implemented: option sets are small and visible;
  a type-ahead that jumped selection on a letter key would fight
  Bangla input methods for no benefit.

### 11.3 Accessible names (whole templates)

Names are whole host-supplied templates per locale; the component
never concatenates fragments. Visible label is always a substring
of the accessible name (voice control). Templates:

| Chip | Name template |
|---|---|
| available | "{label}" plus ", {sublabel}" where a sublabel exists |
| colour | "{fancyName or label}, {family} family" plus sublabel clause |
| selected | name as above; checked state from `aria-checked`, never the word "selected" glued on |
| not-made | "{label}, not made in {otherValue}" / "{label}, not made" |
| out-of-stock | "{label}, out of stock" (+ ", notify available" where the recovery slot is present) |
| discontinued | "{label}, discontinued" |
| orderable | "{label}, {mode}" (+ ships date where determinate) |
| unknown-stock | "{label}, stock not confirmed" |
| low stock determinate | "{label}, only {n} left" |
| price delta determinate | "{label}, {delta} compared with {baseLabel}" |

The check badge, swatch disc, and pattern tile are `aria-hidden`;
their facts are in the name or nowhere.

### 11.4 Announcements

One polite live region per selector (visually hidden), one
assertive region used only for required-error on buy attempt.

- Selection change: "{axisLabel}: {label}" plus resolution clause
  where it changed materially ("Colour: Deep maroon. Size M is not
  made in Deep maroon, size cleared."). Cascade clears are always
  announced, naming axis and value cleared and why.
- Arrow onto unselectable chip: "{label}: out of stock" (polite,
  debounced so fast arrowing does not queue a speech backlog;
  only the resting chip's reason is announced).
- Price/stock resolution changes announce once per selection, not
  per keystroke of arrow travel: the announcement fires on the
  settled selection (150ms debounce after last change) and states
  the resolved price or range and stock word. Rapid arrowing
  through sizes must not read five prices aloud.
- Nothing announces on load, including seeded selections: the
  buyer arriving from a deep link hears the page, not a recital.
  The seeded state is discoverable in the legend restatements and
  resolution line.

### 11.5 Focus

Double ring on `:focus-visible`: 2px `--bz-focus-inner` band
directly around the chip, 3px `--bz-focus-ring` band outside it,
5px total footprint (focus spec geometry; conflict C2). The ring
follows the chip radius. On a selected chip the ring draws outside
the check badge overhang without clipping it; on an out-of-stock
chip the ring is identical — focusability is the point. Focus is
never removed without replacement; `outline: none` appears only
paired with this ring. Scroll-padding on the page accounts for
sticky buy bar height so a focused chip is never under chrome.

## 12. API (Phase 1 grammar)

### 12.1 `bz-variant-picker` (single axis)

Attributes (strings; complex data via properties, JSON attribute
accepted for declarative use with identical validation):

| Attribute | Meaning |
|---|---|
| `label` | Axis label. No default; absent renders no legend row and is a validator defect in showcase |
| `kind` | `size` / `colour` / `capacity` / `pack` / `text` |
| `value` | Selected option id; absent = nothing selected (a real state) |
| `required` | Boolean; marker + `aria-required` |
| `show-error` | Boolean; host sets after buy attempt |
| `disabled` | Boolean; whole group inert but readable (5.4) |
| `options` | JSON array (property preferred) |

Properties: `options` (array), `value` (string or null),
`states` (map optionId to state, standalone use; inside selector
the selector supplies it), `strings` (locale templates object).
Setting `value` to an unknown id renders the data-error state for
the group, never a silent no-selection.

Events: `bz-variant-change` — request event, `bubbles`, `composed`,
`detail: { axisId, value, previousValue, source: "user" }`. The
host echoes by setting `value`; no echo reverts the chip paint at
end of dispatch. (Legacy event name kept; payload extended, never
shrunk.)

Slots: `size-guide` (trigger content), `hint`. Parts: `group`,
`legend`, `chip`, `chip-label`, `chip-sublabel`, `swatch`,
`check-badge`, `message` — for host styling within token rules;
parts never expose state the attributes do not.

### 12.2 `bz-variant-selector` (composite)

Attributes: `initial-variant-id`, `select-single` (boolean),
`unknown-stock-policy` (`block` default / `allow`),
`low-stock-threshold` (integer 1–10, default 5),
`show-errors` (boolean), `disabled` (boolean), `scope-label`,
`server-now` (absolute timestamp), `delta-base` (option id, per
axis via property where needed).

Properties: `axes`, `variants`, `selection` (map or null),
`defaultSelection` (map or null), `strings`, `snapshot`
(read-only). Setting `axes`/`variants` revalidates the whole
matrix atomically; an invalid replacement renders data-error and
keeps the previous snapshot readable with `readiness:
"data-error"` so the host buy button can disable with reason
instead of vanishing.

Events:

| Event | When | Detail |
|---|---|---|
| `bz-variant-change` | User requests a selection change | `{ selection, previousSelection, cleared, snapshot }` (snapshot is the would-be resolution; host echoes `selection` to commit) |
| `bz-variant-resolve` | Once after connect, and after host-driven matrix/selection replacement | `{ snapshot, source: "initial" \| "host" }` |
| `bz-variant-invalid` | `validate()` called with missing axes or unready state | `{ readiness, missingAxes }` |

Methods: `validate()` returns the snapshot and, if incomplete,
shows required errors and focuses the first missing group (host
calls it on buy attempt; the component never validates unprompted).
`focusFirstMissing()` for error-summary links.

Slots: `size-guide` (per size axis, forwarded), `recovery`
(notify-me / other-sellers content, rendered only in out-of-stock
and not-made-complete states), `resolution-extra` (host delivery
line under the resolution line; never replaces it).

### 12.3 Controlled contract, stated once

User action -> request event with full next state -> host echoes
synchronously (documented recipe) or deliberately does not (host
veto, for example a confirmation step) -> no echo reverts paint and
roving position stays on the chip the buyer touched, so their place
is never lost. The component holds no shadow selection. Initial
seeding (6.1) is the only selection the component originates, and
only from explicit host inputs.

### 12.4 Structured error codes

Locale-independent, stable, in snapshot/console/validator output,
never buyer copy: `axes-empty`, `axes-too-many`,
`duplicate-axis-id`, `duplicate-option-id`, `duplicate-variant-id`,
`duplicate-combination`, `unknown-axis-ref`, `unknown-option-ref`,
`unknown-kind`, `colour-name-missing`, `price-malformed`,
`selection-unresolvable`, `mixed-size-systems`. Copy resolves from
codes through the strings catalog; codes never change when copy
does.

## 13. Themes, motion, language, layout

### 13.1 Dark

Token pairs flip by the canonical dark table; geometry identical.
Selected chip remains primary-soft fill + primary border + weight +
badge — in dark, primary-soft is a deep tint and the badge disc
carries the state at a glance. Swatch discs are product colours and
do not adapt to theme; their ring token does. Not-made dashed edge
and inset fill remain distinguishable from out-of-stock muted fill
by border style and words, not lightness alone (CVD redundant-
encoding law).

### 13.2 Forced colors

Closed system-colour vocabulary (focus spec): chip border
`ButtonText`, chip fill `Canvas`, label `CanvasText`, selected
border `Highlight` at 2.5px with check badge disc `Highlight` and
glyph `HighlightText`, focus outline 2px `Highlight` offset 2px,
out-of-stock label `GrayText` with its words intact, not-made
dashed border preserved (border style survives forced colors;
that is why not-made is dashed and not merely paler).
Swatch discs are on the closed `forced-color-adjust: none`
allowlist (a colour swatch that the OS recolours is a false
swatch) — but the name and family words remain, so no information
depends on the disc. Pattern tiles likewise keep their SVG;
their word remains. No other element in this component uses
`forced-color-adjust: none`.

### 13.3 Reduced motion

There is almost nothing to reduce, by design: selection paint is
instant, the check badge appears without pop or scale, cascade
clears patch in place. The one permitted transition is
border/background colour at 120ms (`--bz-motion-fast` family)
on hover/selection for fine pointers; under
`prefers-reduced-motion: reduce` or host `motion="reduce"` it
collapses to 0ms with identical end states. No chip ever animates
position when a neighbour wraps or a sublabel appears; layout
changes are cuts. Error appearance is a cut; there is no shake,
pulse, or flash beyond the one error-summary-target tint flash
owned by the inputs spec, itself removed under reduced motion.

### 13.4 Bangla and RTL

- All copy is host strings; the component ships no hardcoded
  English sentence. Templates are whole strings with named slots
  (`{axis}`, `{label}`, `{n}`, `{date}`), never concatenated
  fragments, so Bangla word order and postpositions work.
- Bangla line-height 1.6 on labels, sublabels, hints, messages;
  chips grow. Letter-spacing never applied to Bangla. Numerals:
  prices, deltas, counts in chips and resolution line are Latin
  tabular (money/count law); prose numbers in hints follow host
  numeral setting. Taka sign is a bidi-isolated span; amounts are
  `dir="ltr"` islands inside RTL text so "৳450 – ৳650" never
  reorders.
- RTL: logical properties everywhere; option rows flow from
  inline-start; check badge anchors top-inline-end; two-tone
  diagonal mirrors; arrow keys follow logical direction (11.2);
  size codes, shoe systems, and measurements stay LTR islands
  ("UK 9 · EU 43" does not flip). The swatch disc sits at
  inline-start of its label in both directions.
- Long Bangla colour names wrap inside the chip (2.3); the axis
  never switches to disc-only or abbreviation to save width.

### 13.5 Mobile and desktop

- **Mobile (container below 768px):** selector is full width of the
  buy-box column, 16px page gutter owned by the shell. Chips wrap;
  a 6-size axis at 48px minimums plus 8px gaps fits 5 per line at
  320px content width (5 × 48 + 4 × 8 = 272px) and wraps the rest —
  no horizontal scroll, no shrinking. Colour chips with names
  typically run 2 per line. Resolution line and recovery row stack
  full width; recovery actions are 44px targets, full-width where
  the host slot provides buttons.
- **Tablet/desktop (768px and up):** identical component, identical
  geometry; the buy-box column (360px at 768–1023, flexible at
  1024–1199, 300px sticky at 1200+, spacing-layout 5.6) constrains
  width and chips wrap within it. No desktop-only density, no
  hover-only information: everything hover reveals on desktop
  (nothing, in this spec) is already visible or in the name.
  Pointer precision never lowers the 44px floor.
- Density: this component ignores compact density. Variant choice
  is a purchase decision; compacting it to fit a denser page trades
  the buyer's accuracy for the page's tidiness. Host density tokens
  do not reach chip geometry.
- 200% text zoom / 320px reflow: chips wrap to one per line if
  needed, labels wrap inside chips, nothing clips, no horizontal
  scrolling of the page. This is an acceptance test, not a hope
  (section 14).

## 14. Acceptance checks (measurable)

Validator (static, CI) — each rule fails the build:

- VP-01: No default option list, default label, or default
  selection exists in source (grep-level: no S/M/L/XL literal array,
  no fallback label string). Empty options render 9.1 state.
- VP-02: No emoji codepoints in component source, strings catalog,
  or showcase data for this component. Icons resolve by key against
  the canonical manifest; unknown key fails.
- VP-03: No hex/rgb literal in component CSS except the validated
  host swatch value path; all colours via `--bz-*` alias block.
  Sale tokens absent. `forced-color-adjust: none` appears only on
  swatch/pattern rules.
- VP-04: No strikethrough on any chip state; no `disabled`
  attribute on chips; `aria-disabled` only on out-of-stock/
  discontinued/group-disabled.
- VP-05: Banned copy absent from strings/showcase: scarcity phrases
  (7.4), "one size fits all" and listed Bangla equivalents,
  hex-only colour names, fancy-name-without-family fixtures.
- VP-06: Chip geometry constants match section 2.3 (44px floor,
  48px size minimum, 12px radius, 8px gaps); no fixed `height` on
  text-bearing chips; no truncation CSS (`text-overflow`,
  line-clamp) inside chips.
- VP-07: Logical properties only; no physical left/right in CSS
  outside bidi-isolated amount internals.

Behavioural (browser tests, CI):

- VP-08: Matrix fixtures: sparse matrix yields not-made (selectable,
  dashed, cascade clears later axis + announcement text matches
  template); all-rows-out yields out-of-stock (focusable, not
  selectable, reason in name, recovery slot visible); discontinued
  shows no notify slot; mixed rows follow 5.1 precedence. Each
  fixture asserts painted state, `aria-checked`, and snapshot.
- VP-09: No-default fixtures: fresh mount selects nothing;
  deep-link seeds sold-out variant as sold out; unknown deep-link
  seeds nothing and reports `unknown-variant`; host default into
  not-made/out-of-stock refused wholesale; single-purchasable seeds
  only with `select-single`. Selection source recorded in each.
- VP-10: Controlled contract: change event without host echo
  reverts paint and keeps focus on touched chip; with echo, commits
  atomically including cascade clears in one event.
- VP-11: Price honesty: incomplete range excludes out-of-stock-only
  completions; null-price completion poisons range to words;
  "from" only when cheapest purchasable now; delta only when
  determinate with named base; missing price never renders 0/free.
- VP-12: Stock honesty: low-stock chip copy only when determinate
  and fresh; stale qualified; expired downgrades to unknown;
  counts never summed across completions (fixture with two
  completions of 3 each must not print "Only 6 left" or "Only 3
  left" on the shared chip).
- VP-13: Keyboard journey: one tab stop per axis; arrows move and
  select selectable, focus-but-not-select out-of-stock with reason
  announced; Home/End; RTL arrow direction; wrap within axis only;
  focus never lands on body across patch, cascade, error, or
  matrix replacement.
- VP-14: Scope label present wherever stock words render in
  showcase fixtures; seller never appears as an axis in fixtures.
- VP-15: Required error only after `validate()`/buy attempt; focus
  to first missing group; identical wording in summary fixture;
  clears on selection; no shake (no transform animation on error).
- VP-16: Size systems: alpha without host equivalence prints no
  inch claim; shoe prints host UK/EU pair unconverted; free size
  without envelope warns; age without envelope warns; mixed
  systems without flag is data-error.
- VP-17: Swatch honesty: name+family in visible restatement and
  accessible name; two-tone diagonal mirrors in RTL; pattern has
  word; approximate source shows axis hint once; white swatch ring
  present in light and dark.
- VP-18: Themes: dark snapshot geometry identical; forced-colors
  emulation keeps selected/not-made/out-of-stock distinguishable
  by border style/words with swatch disc preserved; reduced-motion
  end states identical with 0ms transitions.
- VP-19: Layout: 320px container, 200% text zoom, Bangla strings
  fixture — no clipped labels, no horizontal page scroll, chips
  wrap, check badge unclipped, focus ring unclipped under sticky
  buy bar (scroll-padding asserted).
- VP-20: Snapshot completeness: every fixture asserts the full
  snapshot shape (section 8); readiness transitions cover all
  eight values; `quantityMax` passes through null and integer
  untouched; `imageId` intent emitted, gallery DOM untouched.

## 15. Conflicts and the side taken

- **C1 — Chip height: badges-chips 40px visual in a 44px hit layer
  vs spacing-layout "the pill is the target, so the pill is 44px".**
  Side taken: **spacing-layout.** Variant chips are 44px painted
  targets (2.3). A 40px visual with invisible padding makes the
  selected ring and check badge sit inside dead space and reads as
  a smaller, less certain control at the exact moment of purchase
  decision. Badges-chips geometry is otherwise adopted (12px
  radius, check badge, sublabel structure).
- **C2 — Focus ring geometry/names: inputs 2px+2px with
  `--bz-focus-ring`/`--bz-focus-ring-outer` vs focus spec 2px inner
  + 3px outer with canonical `--bz-focus-inner`/`--bz-focus-ring`.**
  Side taken: **focus spec + canonical colour names** (11.5), per
  design-integration (canonical token names win; seat 85 reconciles
  the rest). Inputs behaviour (ring on focus-visible for choice
  controls, danger family when invalid) is kept.
- **C3 — Semantic tint token names: inputs/badges `-soft` suffixes
  vs canonical `-tint` (danger/warning/success) and
  `--bz-primary-soft`.** Side taken: **canonical colour specs**
  (section 3 table). `-soft` survives only where canonical keeps it
  (`--bz-primary-soft`).
- **C4 — Chip type size: badges-chips label 13px / sublabel 11px vs
  inputs choice label 15px and spacing-layout hint floor 13px.**
  Side taken: **inputs/spacing floors** — primary 15px, sublabel
  13px (2.3). 11px Bangla sublabels carrying measurements and stock
  words are illegible at arm's length on a low-end phone; the chip
  grows instead. This makes capacity chips taller than
  badges-chips drew them; accepted.
- **C5 — Single purchasable variant: research-integration permits
  auto-selection; controlled grammar says the host owns selection.**
  Side taken: **permission narrowed by opt-in** — auto-select only
  with host `select-single` (6.1). A component that silently
  commits the one variant makes the buyer's first tap on Buy mean
  something they never confirmed; hosts who want the convenience
  ask for it explicitly and own the consequence.
- **C6 — Legacy picker behaviour vs honesty law:** default S/M/L/XL,
  default "Variant" label, strikethrough disabled chips, native
  `disabled`, uncontrolled value, swatch without name. Side taken:
  **all deleted** (0.2, 5.4, 10.2, 12.3). Event name
  `bz-variant-change` and the `options`/`value` property names are
  kept for migration; payloads only grow.
- **C7 — Dropdown/select presentation for long option lists**
  (raised by capacity lists in research): a native select would
  hide not-made/out-of-stock distinctions behind a closed control
  and break the matrix-exploration model. Side taken: **no select
  variant.** Long axes wrap; if an axis has more than 24 options
  the host has a catalogue problem this component will not conceal.
  (Native select remains correct for sort/address per inputs law;
  variants are not form data of that kind.)
- **C8 — Arrows select vs arrows only move (manual activation):**
  research keyboard inventory says variant arrows move and select
  purchasable, disabled arrow-focusable. Side taken: **research**
  (11.2), with announcement debouncing (11.4) as the mitigation for
  price/stock chatter while travelling. Manual activation would
  make keyboard exploration of the matrix (the not-made cascade)
  undiscoverable.
- **C9 — Radius: inputs control radius 10px vs badges-chips variant
  12px vs radius scale `--bz-radius-md` 12px.** Side taken:
  **12px `--bz-radius-md`** (2.3); variant chips are configuration
  rectangles in the card/button family, not text-entry shells.
- **C10 — Unknown stock readiness:** stock spec makes unknown the
  default state; commerce pressure wants buy enabled. Side taken:
  **blocked by default, host policy may allow** (section 8), with
  the unknown fact still printed. The component never resolves the
  tension by relabelling unknown as in-stock.

## 16. Migration notes for appliers

- `bz-variant-picker.js` is rewritten to sections 2, 5.4, 10, 11,
  12.1. Showcase fixtures must be rebuilt with honest data: a real
  sparse matrix, a sold-out size, a not-made combination, a
  two-tone colour, a free-size without envelope (warning visible).
  The current showcase demo (default sizes, one disabled) must not
  survive as the example of correct use.
- `bz-variant-selector` is a new file if the scope audit admits it;
  it composes picker instances internally (same file, replicated
  pattern, no runtime dependency between component files). If the
  audit defers it, the picker ships with host-supplied states and
  the showcase must not fake matrix behaviour with picker-only
  wiring.
- No release or tag is created by this spec. Design verdicts
  (chip proportions at 15px, badge overhang, resolution-line
  hierarchy) belong to the user on the live showcase.
