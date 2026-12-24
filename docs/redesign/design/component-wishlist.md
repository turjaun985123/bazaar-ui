# BazaarUI — Wishlist toggle, item, and list (`bz-wishlist-item`, `bz-wishlist-list`)

Seat 48, Phase 2 (designer). Design spec only; no product code.
Two new single-file, zero-dependency Web Components in Phase 3, plus
one canonical toggle pattern replicated into product card and product
detail. Theming through `--bz-*` semantic tokens only; icon keys only;
zero emoji anywhere in rendered output, templates, or demo data.

Sources, in precedence order where they disagree: the Phase 2
integration rulings in `design-integration.md`; the Phase 1 decisions
in `research-integration.md` (wishlist, price presentation, stock
honesty, empty states, loading and error states, API grammar, event
grammar, Bangla and RTL readiness); the foundation specs
`cards-surfaces.md`, `colour-light.md`, `colour-dark-cvd.md`,
`badges-chips.md`, `buttons.md`, `focus-forced-colors.md`,
`motion.md`, `typography.md`, and the icon manifest; and the sibling
specs `component-product-card.md` (toggle slot B, price and stock
rows) and `empty-scenes-a.md` (`empty-wishlist` scene). Section 21
records every conflict this slice had to settle and the side taken.

## 0. Decisions this slice ratifies

1. **Three surfaces, one saved state.** The toggle pattern (disc on
   cards, labelled pill on detail), `bz-wishlist-item` (one saved
   entry as a list row), and `bz-wishlist-list` (the page shell:
   heading, count, persistence and merge banners, empty state,
   load-more) all render the same host-owned truth. No surface owns a
   private copy of saved-ness; the host confirms or rolls back every
   change, and header and bottom-nav signals patch from the same
   state.
2. **Saved is jam violet, filled, and worded.** Saved renders
   `heart-fill` in `--bz-saved`, never danger red and never sale
   brick-wine. Fill-versus-outline is the primary cue, colour is
   support, and `aria-pressed` plus a flipped accessible name carry
   the state in words. A colour-only saved state fails review.
3. **Price change since saved is shown in both directions, at equal
   prominence.** A price increase renders in the same row, at the
   same type size and weight, with the same icon size and the same
   neutral paint as a price drop (section 6). The component never
   celebrates a drop and hides a rise, never uses sale colour for a
   drop, and never uses danger colour for a rise.
4. **An entry is never silently deleted.** Out-of-stock,
   variant-missing, seller-changed, and delisted entries stay visible
   with their state in words and a recovery action. The host removes
   an entry only on the shopper's remove, move, or clear action, each
   with undo, or on an explicit privacy erase, which is labelled as
   irreversible before it runs.
5. **Add keeps, move removes, and both say so before the tap.**
   "Add to cart" leaves the entry saved. "Move to cart" removes the
   entry only after the host confirms the cart add. The two actions
   are separate, labelled with their consequence, and never merged
   into one ambiguous button.
6. **Guest persistence is stated in plain scope words.** Device-only
   means this browser on this device; visit-only means it ends with
   the visit; account means it follows the account. The component
   renders exactly the scope the host asserts, warns about shared
   devices where the scope is device-only, and never implies account
   durability for a guest list. Saving is never notification consent
   and never tracking consent.
7. **No data defaults, controlled state, integer poisha.** Money is
   integer poisha in attributes and event payloads. Absent or invalid
   price, stock, date, or identity data renders its labelled
   unavailable form, never zero, never a demo product, never an
   invented drop, deadline, or count.
8. **One list in v1.** Multi-list, tags, notes, and quantity on the
   wishlist are rejected for v1 (section 1.3). Sharing is a snapshot
   link, private by default, with host-stated expiry and revoke.
   Followed shops are a distinct entity with a distinct count and
   never inflate the wishlist count.

Laws inherited without exception: touch targets at least 44px;
colour never the only signal; logical properties everywhere; no
`backdrop-filter`; no shadow on rows in a scrolling list; patch in
place on state change, never a full re-render that drops focus,
scroll, or live-region content; urgency only as a factual claim with
source and consequence.

## 1. Component boundary

### 1.1 The toggle pattern (replicated, not a component)

The toggle is a pattern block copied into `bz-product-card` (slot B
disc, already specified by the sibling spec), the product detail
buy-box (labelled pill, section 3.2), and any rail card that offers
saving. It is not a separate `bz-wishlist-toggle` element: a third
file would duplicate the icon pair, the optimistic-patch logic, and
the name templates into a runtime dependency the single-file law
forbids. The replicated block is hash-checked against this spec the
same way button and chip patterns are. Every host of the pattern
implements section 3 exactly; a host that cannot confirm or roll
back must not offer the toggle.

### 1.2 `bz-wishlist-item` and `bz-wishlist-list`

`bz-wishlist-item` renders one saved entry: media, title, variant and
seller identity, current price, price change since saved, stock
state, saved date, and the add, move, notify, choose-options, and
remove actions its state allows. It is not a product card (no rating
row, no badge slots, no sponsored variant, no marketing chips), not
a cart line (no quantity stepper, no line total, no delivery charge),
and not a buy box (no variant selection matrix, no EMI, no assurance
list). Variant re-selection, where needed, happens on the detail
surface the item links to.

`bz-wishlist-list` is the shell: heading with exact count,
persistence banner, merge and notification-consent notices, a host
toolbar slot, the slotted items, the empty state, and load-more. It
does not fetch, sort, filter, or store anything. Items are slotted
`bz-wishlist-item` children so the list file carries no copy of item
markup and the host patches individual items in place. The list owns
no live region of its own beyond the one polite status region in
section 15.3; the host surface owns announcements for outcomes the
host confirms.

### 1.3 Rejected for v1, with reasons

| Feature | Ruling | Reason |
|---|---|---|
| Multiple named lists | Rejected | Entry identity, merge, badge count, and empty-state copy all fork per list; Phase 1 rejected it and nothing in this slice reopens it |
| Notes and tags on entries | Rejected | Free text is personal data with its own privacy, sharing, and moderation surface; not needed to prove the honesty contract |
| Quantity on an entry | Rejected | Quantity is a cart decision; a pack size is a variant, selected as a variant |
| Bulk move-all-to-cart | Rejected | Per-entry price, stock, variant, and seller states differ; one button cannot state the consequence honestly. Hosts may compose per-item actions |
| Price-drop alerts by default | Rejected | Saving is not notification consent (section 10.4); alerts are a separate opt-in |
| Public-by-default or indexable lists | Rejected | Private by default; sharing is an explicit snapshot with expiry and revoke (section 10.5) |
| "You may also like" inside the empty state | Rejected as component behaviour | The empty state offers browse and search recovery; recommendations are a host rail below the list, labelled as such, never dressed as saved items |

## 2. The honesty law for this slice

Central, not decorative. Every claim on these surfaces is a
structured host fact with a scope and, where it can go stale, a
checked-at time. The component derives only arithmetic the spec
names (delta, percent, exact-count low stock) and invents nothing.

| Claim | May render only when | Must also show | Never |
|---|---|---|---|
| Saved | Host confirms the entry exists in the stated persistence scope | Filled heart plus flipped name; scope banner on the list | Saved styling for an unconfirmed or rolled-back save |
| Price dropped since saved | Current price and price-at-save are valid poisha, current is lower, and `price-checked-at` is present | Both amounts, exact delta, checked-at qualification (section 6) | Bare "price drop" badge, sale colour, percent without both amounts |
| Price increased since saved | Same inputs, current is higher | Same row, same prominence as a drop | Suppression, smaller type, muted-only treatment, danger colour |
| Price unchanged | Both amounts valid and equal, checked-at present | "Same price as when you saved it" with the amount | Silence that reads as "not checked" |
| Low stock | Exact available-to-promise count at or below threshold, fresh within 60 minutes | The exact count in words | Vague scarcity copy, asserted low without a count |
| Out of stock / discontinued / delisted | Host asserts the closed state for this seller and variant | State words, recovery action, entry kept visible | Hiding the entry, greyscale-only signalling, silent deletion |
| Restock notification | Host offers it and the shopper opted in separately from saving | Subscribed state in words, channel the host will use | Treating save, share, or sign-in as consent |
| Guest durability | Host asserts the persistence scope enum | Scope words and shared-device warning where device-only | "Saved forever", account language for a guest, invented expiry |
| Merge result | Host completed the claim merge | Exact counts added, already present, and removed by tombstone | A success claim with no counts, or counts the host did not compute |
| Shared snapshot | Host created a snapshot link | Expiry absolute date, read-only scope, revoke path | Live-list language for a frozen snapshot, prices without checked-at |

Banned copy in templates and fixtures, validator-enforced: hurry,
almost gone, selling fast, others are viewing, price may go up,
save before it is too late, and any countdown, viewer count, or
sold-progress figure on a wishlist surface. A wishlist is a memory
aid, not a pressure surface.

## 3. The toggle pattern

### 3.1 Disc form (cards and rails)

Geometry is the product-card slot B contract, restated so every host
copies the same numbers: 44 by 44px hit area; visible disc 32px
(28px in compact card geometry) centred in it; disc fill
`--bz-surface`, 1px `--bz-border-strong` boundary, radius
`--bz-radius-pill`; heart icon 18px centred. The disc sits above any
stretched-link layer and is never nested inside a link. Where the
host does not offer saving on a surface, the slot renders empty at
the same reserved position and nothing reflows.

| State | Icon key | Icon paint | Disc | Name template |
|---|---|---|---|---|
| Unsaved | `heart` | `--bz-text-muted` | `--bz-surface`, border-strong | Add template naming the product and variant scope |
| Saved | `heart-fill` | `--bz-saved` | `--bz-surface`, border-strong | Remove template naming the product and variant scope |
| Pending (optimistic) | Target state's icon | Target state's paint | As target state, `aria-busy` on the button | Target state's name, already flipped |
| Disabled | Current state's icon | `--bz-text-muted` | `--bz-surface-muted`, border-strong | Current name plus reason template |
| Focus-visible | Unchanged | Unchanged | Double ring on the 44px hit area: 2px `--bz-focus-inner`, 3px `--bz-focus-ring`, 5px footprint | Unchanged |
| Pressed | Unchanged | Unchanged | Disc scales to 0.98 for at most 120ms, transform only | Unchanged |

The saved disc does not take a violet fill: `--bz-saved` has no
on-saved text token because saved never carries text on its fill,
and a filled disc over photography would spend the one strong hue
on chrome instead of on the heart that means saved. Hover, fine
pointer only, is border to `--bz-text-muted` and heart to
`--bz-text` when unsaved; saved hover changes nothing but the
border, because the state must not appear to flicker toward unsaved.

### 3.2 Labelled pill form (detail buy-box and list-adjacent surfaces)

Where space allows words, words are required; the disc is the
small-surface compromise, not the ideal.

```
+------------------------------------------+
| (heart 20)  Save to wishlist             |  min-block 48, pill
+------------------------------------------+
| (heart-fill 20)  Saved to wishlist       |  saved state
+------------------------------------------+
```

- Min-block-size 48px, min-inline-size 148px, padding-inline 16px,
  icon 20px, gap 8px (`--bz-space-4`), label 15px weight 600,
  radius `--bz-radius-pill`. The button grows inline for Bangla
  labels; the label never ellipsises and never wraps to two lines
  inside a fixed height, because min-block-size is a floor.
- Unsaved: fill `--bz-surface`, 1px `--bz-border-strong`, icon and
  label `--bz-text`. It is a secondary action beside the primary
  buy action and never takes primary or sale fill.
- Saved: fill `--bz-saved-soft`, 1px `--bz-saved` boundary, icon
  `heart-fill` in `--bz-saved`, label in `--bz-saved-text`. Fill,
  boundary, icon fill, and label words change together; removing
  any one cue in a fixture must still leave the state readable.
  Light-theme values for `--bz-saved-soft` and `--bz-saved-text`
  are a reconciliation item (section 21); appliers take canonical
  colour tables, never literals from this spec.
- The visible label is the state, the accessible name is the action
  with scope: visible "Saved to wishlist", name from the remove
  template naming product and variant. Visible label and name never
  contradict; a screen-reader user and a sighted user can describe
  the same next action.
- In a buy-box action row the pill sits after the primary add or buy
  action in DOM and visual order. It never replaces the primary
  action, and out-of-stock, price-unavailable, or variant-unselected
  states never disable it: saving an unavailable or unconfigured
  product is legitimate, and the entry records the scope that was
  saved (section 4.1).

### 3.3 Toggle behaviour

- Activation emits the cancelable `bz-wishlist-toggle` intent
  (section 16.4) with identity, target value, previous value, and a
  per-host-surface monotonic sequence. If the host prevents it,
  nothing patches. If the host allows it, the control patches icon,
  paint, `aria-pressed`, and name in place optimistically and marks
  itself busy; focus stays on the button and nothing else moves.
  Wishlist is low-risk and reversible, which is why optimism is
  permitted here and nowhere near money or stock.
- The host confirms by setting the controlled saved state to the new
  value, or rolls back by setting the previous value. Rollback
  patches back in place, keeps focus, and the host announces the
  failure through its status region with the error template; the
  failure is never carried by colour alone and never by a toast
  with no in-place state. Stale confirmations are ignored by
  sequence: a confirmation for an older sequence never overwrites a
  newer toggle.
- Duplicate activation while pending is ignored, not queued. The
  button does not take native `disabled` while focused, so focus is
  never dropped to the page body.
- No toast on save or unsave, with exactly two exceptions: the
  first guest save, which carries the persistence-scope honesty
  message (section 10.2), and rollback failure. Header and
  bottom-nav wishlist signals patch in place from the same host
  state; the toggle owns no count.
- Scope honesty: the name template names what will be saved. Saving
  from a card with a selected variant saves that variant; saving
  with no variant selected saves the product without a variant, and
  the name says so by template. The component never implies a
  variant was saved when none was chosen.

## 4. `bz-wishlist-item` anatomy

### 4.1 Entry identity

An entry is keyed by product plus variant. Seller is part of the
offer scope the price and stock claims belong to, recorded on the
entry and shown on the row; a seller change is therefore a state
change on the entry (section 7), not a silent substitution. Two
entries for the same product in different variants are two rows.
The same product and variant saved twice is one entry; the host
deduplicates and the toggle reflects the single entry.

### 4.2 Geometry, wide container (560px and above)

Container queries own the switch; viewport width never does. The
item host is the `bz-wishlist-item` container.

```
+------------------------------------------------------------------+
| +--------+  TITLE 2 lines reserved 44        (remove 44)         |
| | 112x112|  variant / seller meta 18                             |
| | 1:1    |  PRICE row 28                                         |
| | contain|  since-saved row 22                                   |
| +--------+  stock row 18                                         |
|             saved-meta row 18                                    |
|             [Add to cart] [Move to cart]        actions 44       |
+------------------------------------------------------------------+
  padding 16; media gap 16; min-height 256
  content rows 44+4+18+6+28+4+22+4+18+4+18+10+44 = 224; + 32 padding
```

- Chrome: background `--bz-surface`, 1px `--bz-border`, radius
  `--bz-radius-lg` (16px), shadow none, `overflow: clip`. Inside a
  panel composition the host may drop border and radius and separate
  rows by inset dividers; the component renders standalone chrome by
  default and the panel composition is the list host's choice,
  stated in section 5.2.
- Media: 112 by 112px inset well, radius `--bz-radius-md` (12px),
  `--bz-surface-inset`, 1:1 `object-fit: contain`, precedence chain
  identical to the product card (slotted media, photo, `prod-` art
  key with visible illustration disclosure chip, `prod-no-photo`).
  The disclosure chip is min-block 24px, pill, padding-inline 8px,
  12px weight 600, fill `--bz-surface`, text `--bz-text`, 1px
  `--bz-border-strong`, inset 8px from the media box bottom
  inline-end. Media is decorative beside the adjacent title; the
  disclosure chip is real text.
- Remove control: 44 by 44px hit area at the top inline-end of the
  content column, `trash` icon 20px in `--bz-text-muted`, no visible
  disc at rest, hover fill `--bz-surface-muted`. Its name is the
  remove template naming the product. It is an explicit remove, not
  a heart toggle: on the list surface the heart already means saved,
  and reusing it as the delete control invites accidental loss.
  A static saved marker, `heart-fill` 14px in `--bz-saved` plus the
  saved word, sits in the saved-meta row instead (section 4.4).
- Title: 16px / 22px weight 600, `--bz-text`, two lines reserved
  (44px), grapheme-safe clamp, full name in the link name and
  `title` attribute. The title is a real link where `href` passes
  the allowlist, else a button emitting the open intent. It is not
  a stretched link: the row has several actions and a stretched
  layer would swallow their hit areas. Heading level is host-chosen
  (2, 3, or 4; default 3) and independent of type size.
- Action row: 44px. Add to cart is primary (fill `--bz-primary`,
  label `--bz-on-primary`, `cart` icon 18px, gap 6px, label 15px
  weight 600, radius `--bz-radius-md`, padding-inline 16px,
  min-inline-size 152px). Move to cart is secondary (fill
  `--bz-surface`, 1px `--bz-border-strong`, label `--bz-text`,
  min-inline-size 152px). Gap 12px. Where the state replaces these
  actions (notify, choose options, find similar), the replacement
  occupies the same row at the same height (section 7).

### 4.3 Geometry, narrow container (below 560px)

```
+--------------------------------------------------+
| +------+  TITLE 2 lines reserved 40   (remove 44)|
| | 72x72|  variant / seller meta 18               |
| | 1:1  |  PRICE row 24                           |
| +------+  since-saved row 20                     |
|           stock row 18                           |
|           saved-meta row 18                      |
| [Add to cart        ] [Move to cart        ] 44  |
+--------------------------------------------------+
  padding 12; media gap 12; min-height 238
  content rows 40+4+18+6+24+4+20+4+18+4+18 = 160
  + gap 10 + actions 44 + 24 padding = 238
```

- Media 72 by 72px. Title 14px / 20px. Price 18px / 24px weight 700.
  Since-saved text 13px / 18px in a 20px reserved row. Meta rows
  13px / 18px. Remove stays 44 by 44px; the title measure shrinks,
  the target never does.
- The action row spans the full card width below media and content,
  two equal buttons with a 12px gap, each at least 44px tall and
  120px inline. Below a 320px container the buttons stack full-width
  at 44px each with an 8px gap and the row grows to 96px; labels
  never truncate and never become icon-only.
- Below a 280px container the item must not be used; hosts widen the
  container or link to the list page. Targets and type never shrink
  to fit a container the design did not earn.

### 4.4 Rows and their contracts

Reading order is visual order: title, variant and seller, price,
since-saved, stock, saved-meta, actions. Nothing is reordered by
CSS. Every row is reserved; an absent fact renders its labelled or
empty form in the same track so rows align and patches never shift
the actions.

- **Variant and seller row (18px).** Variant label where a variant
  was saved, separator, seller name with `store` icon 16px and 6px
  gap, 13px / 18px, `--bz-text-muted`, single-line ellipsis with
  full text in the accessible name. No variant saved renders the
  no-variant template in words, never a blank that implies a
  variant. Absent seller renders the seller-unavailable template;
  seller identity is text, never a link, never a trust badge here.
- **Price row (28px wide, 24px narrow).** Current price at 20px /
  24px weight 700 wide, 18px / 24px narrow, `--bz-text`, tabular
  numerals, taka glyph in its own aria-hidden span at 0.82em with
  no literal space before the figures, whole amount bidi-isolated,
  lakh grouping, whole taka without decimals and exactly two
  decimals where poisha is non-zero, never compacted, never
  wrapping mid-amount. Reference price and percent tag follow the
  price-presentation grammar exactly as on the product card:
  labelled reference kind required, percent only from
  lowest-in-30-days, floored, capped at 99, suppressed below
  5 percent, and that tag is the row's single sale-coloured
  element. A since-saved drop is not a sale claim and never takes
  sale colour (section 6.3).
- **Since-saved row (22px wide, 20px narrow).** Section 6. Reserved
  in every state, including unchanged, unknown, and delisted, where
  it carries the last-known wording instead of a current claim.
- **Stock row (18px).** Section 7. One claim, icon 16px plus words,
  priority: disabled or error reason, stock exception, exact low
  stock, then silence. In-stock above threshold and unknown stock
  are silent in the row; silence is the honest rendering of no
  claim, and the track holds its height.
- **Saved-meta row (18px).** `heart-fill` 14px in `--bz-saved`, the
  saved word, separator, saved date absolute in Asia/Dhaka from
  `saved-at`, 13px / 18px `--bz-text-muted`. A relative form may
  precede the absolute date only where the host supplies
  `server-now`; the absolute date is always present in the
  accessible name. Absent or invalid `saved-at` renders the saved
  word alone; the component never invents a save date. Where the
  entry was merged from a guest list, the row may carry the merged
  template; it never rewrites the original save date to the merge
  date.

## 5. `bz-wishlist-list` anatomy

### 5.1 Geometry

```
+------------------------------------------------------------------+
| HEADING (count)                              [Share] [Clear all] |
| persistence banner, min-block 56                                 |
| merge / consent notice, where present, min-block 56              |
| toolbar slot (host sort / search), where present                 |
| item / item / item, gap 12                                       |
| load-more row 48, or end status                                  |
+------------------------------------------------------------------+
  max-inline-size 880, centred; page gutter per spacing spec
```

- Heading: host-chosen level (default 2), 24px / 30px weight 700
  wide, 20px / 26px below a 560px container, with the exact distinct
  entry count in the heading template, lakh-grouped, never
  compacted, never a dot or a cap. Absent count renders the heading
  without a count clause; the component never counts slotted
  children and presents a partial batch as the total.
- Header actions, where the host offers them: Share (secondary,
  `share` icon 18px, min-block 44px) and Clear all (ghost,
  `--bz-danger-text` label, min-block 44px, count in its accessible
  name). Below a 560px container they move below the heading in a
  44px row; they never shrink and never become icon-only. Clear all
  is absent, not disabled, where the list is empty or the count is
  unknown.
- Items stack with a 12px gap (`--bz-space-5` family value per the
  spacing scale) in both geometries. No grid of wishlist items in
  v1: price-change and stock rows are comparison text and read as a
  list; a grid would force the compact-card compromises this surface
  exists to avoid.
- Load-more follows the pagination ruling: wishlist batch size 24,
  `bz-load-more` presentation, min-block 48px, determinate progress
  only with a real total, error keeps loaded items with retry, end
  state replaces the button with a status line plus a browse action.
  No infinite scroll, no auto-load near the footer, footer reachable
  after every batch.

### 5.2 Panel composition

Standalone, items keep full card chrome. Inside an account panel,
the host sets the list composition so items drop border and radius
and separate by inset dividers: 1px `--bz-border`, starting at the
content inline-start (padding plus media plus gap: 144px wide,
96px narrow), ending at the padding edge, never above the first or
below the last row, never doubled with a border. Row heights are
identical in both compositions; composition changes chrome, never
geometry or claims.

### 5.3 Sort, search, and grouping

Sort and search-within-list are host toolbar-slot compositions, not
list behaviour. Where the host offers sort, the closed vocabulary
for this surface is recently saved, price low to high, price high
to low, and price drop since saved; the last sorts by exact delta
poisha descending and entries without a valid checked drop sort
last, never as zero. Sort never reorders silently: the host patches
order, keeps focus, and announces once. Grouping by seller or by
state is a host heading composition between items; the list renders
no group chrome of its own. Sponsored items never appear inside the
wishlist list in any position; a host recommendation rail sits
below the list, outside this component, labelled as recommendations.

## 6. Price change since saved

### 6.1 Inputs and derivation

Inputs are host facts: `price-at-save-poisha` recorded when the
entry was saved, current `price-poisha`, `price-checked-at`
(offset-bearing) for the current price, and `server-now` for
freshness. The component derives the signed delta in integer
poisha and, where shown, the percent change relative to
price-at-save. It never re-reads a price, never updates
price-at-save on a later view, and never treats a reference price,
an MRP, or a coupon result as the current price.

- Delta is exact integer arithmetic: current minus at-save. Percent
  is delta divided by price-at-save, truncated toward zero to one
  decimal place, shown only where price-at-save is above zero and
  the absolute percent is at least 1.0; below that the exact delta
  stands alone, because a rounded percent would overstate a small
  change. Percent never replaces the amounts.
- Where the saved scope had no variant and the current price is a
  range, no delta renders: a range has no single current price, and
  comparing at-save against the cheapest variant would manufacture
  a drop. The since-saved row renders the range template and the
  action becomes choose options (section 7).
- Where the seller changed, price-at-save belongs to the previous
  seller's offer. The row renders the seller-change wording of
  section 7 and no drop or rise claim until the host re-baselines
  the entry with the shopper's acknowledgement; a cheaper different
  seller is not a price drop on the saved offer.

### 6.2 Rendering, equal prominence

One row, one template family, identical geometry in both directions:

| Case | Icon key | Paint | Template content |
|---|---|---|---|
| Dropped | `tag` | `--bz-text`, icon `--bz-text-muted` | Dropped by exact delta (percent where earned) since you saved it at at-save amount; checked qualification |
| Increased | `tag` | `--bz-text`, icon `--bz-text-muted` | Increased by exact delta (percent where earned) since you saved it at at-save amount; checked qualification |
| Unchanged | `tag` | `--bz-text-muted` | Same price as when you saved it: amount; checked qualification |
| Not checked | `info-circle` | `--bz-text-muted` | Price when you saved it: amount. Current price has not been checked |
| Invalid or absent at-save | `info-circle` | `--bz-text-muted` | Price when saved is unavailable; current price stands on its own |
| Delisted | `info-circle` | `--bz-text-muted` | Last known price amount on absolute date, where the host supplies both; otherwise no price claim |

- Type is 13px / 18px weight 600 for dropped and increased, 400 for
  unchanged and unknown forms; the weight difference marks "a change
  happened", never "a good change happened". Icon is 16px with a
  6px gap in every case. Amounts inside the row are tabular and
  bidi-isolated. The row never wraps to two lines at or above a
  320px container; overflow ellipsises the checked qualification
  first, then the percent, never either amount and never the
  direction word.
- Neutral paint in both directions is deliberate. Success green for
  drops and warning or danger for rises would make the rise read as
  an error and the drop as a reward, which is exactly the asymmetry
  Phase 1 banned. Words and the signed delta carry direction;
  colour carries nothing here. This also keeps the price row's
  discount tag the single sale-coloured element and keeps danger
  reserved for actual errors.
- The accessible text is the whole template spoken once, amounts
  spelled in taka. The visible delta glyphs are not separately
  announced.

### 6.3 Freshness and the word "now"

- A drop or rise claim requires `price-checked-at`. Without it, the
  row renders the not-checked form even where both amounts exist:
  two amounts with no check time are two facts, not a current
  claim.
- Checked within 24 hours by `server-now`: the qualification may
  read as checked today by template, with the absolute checked date
  and time in the accessible name. Older than 24 hours, or
  `server-now` absent: the qualification states the absolute
  last-checked date and the copy never says now, current, or today.
  A future checked-at is invalid and renders the not-checked form.
- Price pending renders the pending template in the price row and
  the not-checked form in the since-saved row; actions follow
  section 7. Price unavailable renders the unavailable template,
  never zero and never free; free renders only at price 0 with a
  host reason adjacent, and a fall to free is stated with its reason,
  never as a percent.
- The component never sends, schedules, or implies a price-drop
  notification from this row. Notification consent is section 10.4.

## 7. Stock and entry states

Stock follows the five-axis honesty model: fulfilment mode, exact
count or null, offer scope (seller plus variant plus fulfilment
node), freshness, and purchase constraint. Low stock derives from
an exact count at or below the threshold (host policy 1 to 10,
default 5), never from an asserted low state. Unknown is the
default and is silent. The component never decrements, pools, or
invents a count.

| Entry state | Stock row | Media | Actions (44px row) | Entry kept |
|---|---|---|---|---|
| In stock above threshold, or unknown | Silent, track reserved | Full | Add primary, Move secondary | Yes |
| Exact low stock, fresh | `warning-triangle` 16px, `--bz-warning-text`, exact count words | Full | Add primary, Move secondary | Yes |
| Out of stock | `error-cross` 16px, `--bz-danger-text`, out-of-stock words, checked qualification where stale | 55 percent opacity | Notify primary where offered, else Add disabled with reason in the row; Move absent | Yes |
| Preorder / backorder / made-to-order | `clock` 16px, `--bz-text`, state words with ship date and money-timing words | Full | Host-template primary for the mode, Move secondary | Yes |
| Discontinued | `error-cross`, `--bz-danger-text`, discontinued words | 55 percent opacity | Find similar secondary where host offers it, else no primary; Remove stays | Yes |
| Variant missing or not made | `info-circle`, `--bz-text`, choose-again words naming the missing variant | Full | Choose options primary (opens detail), Move absent | Yes |
| Seller changed, unacknowledged | `info-circle`, `--bz-text`, was and now seller names | Full | View product primary; Add and Move disabled with the reason in the row | Yes |
| Seller changed, acknowledged | Seller row shows current seller; merged-style note in saved-meta | Full | Add primary, Move secondary; at-save re-baselined by host | Yes |
| Delisted tombstone | `info-circle`, `--bz-text-muted`, delisted words with date where supplied | No-photo art or 55 percent opacity photo | Find similar secondary where offered; Remove stays | Yes, until shopper removes |
| Price pending | Price row pending template; stock row per stock state | Full | Add and Move disabled with reason in the price row | Yes |
| Price unavailable | Price row unavailable template | Full | Add and Move disabled with reason in the price row; title and Remove operable | Yes |
| Whole-item disabled | Reason words at full muted contrast in the stock row | Full, readable | All actions disabled, title rendered as text, Remove disabled | Yes |
| In-item error | Error block below actions (section 8.3) | Full | Retry where offered; other actions per state | Yes |
| Unavailable entry | Invalid identity or name: unavailable template in the title track, rows reserved empty | `prod-no-photo` | Remove only, where identity exists to remove | Yes |

Rules across the table:

- Freshness: a low count older than 60 minutes by
  `stock-checked-at` and `server-now` suppresses to unknown and the
  row goes silent; an out-of-stock claim older than 24 hours keeps
  its words and gains a last-checked qualification. Stale data
  qualifies or downgrades; it never silently stays current.
- Notify-me and waitlist are different promises with different
  templates; the host chooses which it offers and the component
  renders that promise exactly. Subscribed renders the confirmed
  template with `check` icon and stays until the host clears it.
  Discontinued entries never offer restock notify; a similar-items
  alert, where offered, is labelled as such and is not a restock
  promise.
- Variant-missing covers a variant that was saved and later removed
  or never made in that combination. The row names the saved
  variant, the title link opens detail for re-selection, and no
  price or stock claim renders for a variant that does not exist.
  Not-made and out-of-stock are distinct states with distinct words.
- Seller-changed acknowledgement is host-controlled. Until the host
  sets it, add and move are disabled with the reason visible, not
  tooltip-only. Acknowledgement re-baselines price-at-save to the
  current seller's price at acknowledgement time, and the
  saved-meta row records the change; the original save date stands.
- Tombstones are never auto-purged by the component and never
  counted as purchasable. They count in the heading total, because
  they are entries the shopper saved; where the host also shows an
  available count, it is a separate exact figure with its own label,
  never a silent substitution.
- Saving, removing, and viewing remain operable in every state
  except whole-item disabled. An unavailable product is exactly
  what a wishlist is for.

## 8. Actions: add, move, remove, clear

### 8.1 Add to cart (keeps the entry)

Activation emits `bz-cart-add` with product, variant, and seller
identity, quantity 1, and the current price in integer poisha plus
currency. The component adds nothing itself, decrements no stock,
and opens no drawer. Pending preserves label, width, and amount
context, swaps the icon slot to the spinner arc, and locks
duplicates through `aria-disabled` and `aria-busy` without native
`disabled` while focused. The added echo, `check` icon plus added
label for 1600ms, renders only after host confirmation; there is
no optimistic added state, because cart contents are money-adjacent
truth. The entry remains saved and the saved-meta row does not
change. Failure restores the exact pre-pending button, keeps focus,
and states the error with its money state in the in-item error
block. A price or stock change discovered at add time patches the
price, since-saved, and stock rows to was-and-now values in place;
it is never carried by a toast alone, and an increase blocks the
add until the shopper activates again with the new price visible.

### 8.2 Move to cart (removes only after confirmed add)

Move follows the same pending discipline. The entry is removed
only after the host confirms the cart add; a failed or vetoed add
leaves the entry exactly as it was, with the error in place. On
confirmed removal the host offers undo for 8 to 10 seconds through
its toast stack: undo restores the entry at its original position
with its original price-at-save and save date, and the host states
whether the cart line also remains, because undoing the wishlist
removal and undoing the cart add are different promises and the
copy must say which one the button does. Focus after removal moves
to the next item's title, or to the list heading where the removed
item was last, never to the page body. The list count, header
badge, and bottom-nav signal patch in place from the same confirmed
state, once.

### 8.3 Remove and clear all

Remove emits the cancelable `bz-wishlist-remove` intent. Allowed
removal patches the row out in place with no height animation on
the list (rows below move once, instantly; animated collapse of a
list the shopper is reading is motion without information), offers
undo for 8 to 10 seconds, and moves focus as in section 8.2. Undo
restores position, price-at-save, save date, and notify
subscription exactly. No confirmation dialog: undo is the safety
mechanism, and a dialog on every removal trains dismissal. Clear
all emits `bz-wishlist-clear` with the exact count, empties to the
cleared empty state (section 9), and offers one undo restoring the
whole list. Where persistence is device-only, clear-all copy states
that the device copy is cleared; the separate privacy erase
(section 10.3) is the irreversible form and is never the same
button. In-item errors render as an inset `--bz-danger-tint` block
below the action row, `error-cross` icon 16px, specific message
from the error-code template stating effect on the entry and cart
and the exact next action, retry action 44px where offered.
Reserved rows above the block do not move. Toast never carries an
actionable item error.

## 9. Empty states

The list empty state is `bz-empty-state` kind `wishlist` with the
`empty-wishlist` scene: heart outline in `--bz-saved`, never filled,
dashed inner heart as the missing saved item. Size `md` (120px) on
the list page, `sm` (72px) in a drawer or sheet composition, never
`lg` inside an account panel. The scene is decorative and
aria-hidden; the heading carries the meaning. Reason drives copy
and recovery under the four-slot formula: state heading, one
sentence of cause or value, verb-object primary, escape-hatch
secondary. Recovery ladder: undo, loosen constraint, nearest
alternative, create, retry.

| Reason | When | Heading and cause shape | Primary | Secondary |
|---|---|---|---|---|
| `first-run` | No entries, none ever saved in this scope | Nothing saved yet; saving keeps products here with price changes shown | Browse products | Search |
| `cleared` | Shopper cleared or removed the last entry | Wishlist cleared; undo restores the exact entries | Undo, while the undo window runs | Browse products |
| `no-match` | Search or filter inside the list matches nothing | No saved items match; the saved entries still exist | Clear search or filter | Browse products |
| `unavailable` | Wishlist service paused for the region or account | Wishlist is unavailable right now; saved entries are not deleted, where the host can assert that | Retry, where retry can help | Continue shopping |
| `error` | Host cannot say whether the list is empty | Wishlist could not be loaded; emptiness is not claimed | Retry | Continue shopping |
| `gated` | Forbidden for this kind | Never renders | — | — |

- `gated` is forbidden for wishlist: a guest path always exists, so
  an empty wishlist is never a sign-in wall. Sign-in is offered in
  the persistence banner as a durability upgrade with its benefit
  stated, never as the price of seeing an empty list.
- `error` never renders as confirmed emptiness. The heading says
  the state is unknown, the primary is retry, and the scene appears
  only beside that copy, with the error overlay treatment the empty
  system mandates.
- First-run copy states the price-change value honestly: prices are
  shown as checked, increases included. It never promises alerts,
  drops, or stock reservation. Saving reserves no stock, and where
  space allows one sentence, that sentence says so.
- Guest first-run copy carries the scope: items saved as a guest
  stay on this device, or for this visit, per the host scope, and
  signing in keeps them with the account. The empty state and the
  banner never contradict each other on scope.
- Live announcement is opt-in: cleared and no-match results of a
  shopper action may announce through the polite status region;
  first-run page loads never announce. The scene is never in a live
  region.

## 10. Guest persistence, merge, consent, and sharing

### 10.1 Persistence scopes

The host asserts one closed scope; the component renders its words
and invents no durability beyond them.

| Scope | Banner words shape | Shared-device warning | Sign-in offer |
|---|---|---|---|
| `account` | Saved to your account | No | No |
| `device` | Saved on this device only; clearing browser data or using another device will not show this list | Yes: anyone using this browser can see this list | Yes, benefit stated: keep the list with your account |
| `visit` | Saved for this visit only; closing the browser ends this list, per host session definition | Yes, same form | Yes, same form |
| `unknown` | Where this list is saved could not be confirmed | Yes | Yes, without a durability promise |

- The banner is an inset block, min-block 56px, padding 12px 16px,
  radius `--bz-radius-md`, fill `--bz-primary-soft` for account and
  device scopes, `--bz-warning-tint` with `warning-triangle` icon
  for visit and unknown scopes, text `--bz-text` 14px / 20px, icon
  `info-circle` 18px where no warning icon renders. It is part of
  the list, not a dismissible promo: it renders whenever entries
  exist under a non-account scope, and in first-run empty copy.
  Dismissal, where the host offers it, is per visit and never
  suppresses the first-guest-save message.
- Expiry renders only where the host supplies an absolute expiry
  date, stated as a date in Asia/Dhaka. No expiry supplied, no
  expiry words; the component never invents a retention period.
- The component stores nothing. Storage mechanism, encryption,
  retention, and deletion are host obligations; this spec fixes the
  words the shopper sees and the events the host must honour.

### 10.2 First guest save

The first save under a device or visit scope is the one save that
earns a message: the host status or toast surface states the scope
in the same words as the banner, with the sign-in benefit where the
host offers accounts. It appears once per scope per browser, is
never a modal, never blocks the save, and never asks for a phone
number or OTP as the price of saving. Subsequent saves are silent.

### 10.3 Privacy erase

Erase is distinct from clear all. Where the host offers it, erase
removes the device or visit copy including tombstones and undo
history, is labelled irreversible in its template, and asks for
confirmation naming the exact count and scope, because undo cannot
cover it. After erase, the list renders first-run with the scope
words, and no undo is offered. Erase never claims to delete account
data; account deletion is an account surface with its own contract.
Shared-device copy never names other users, never shows another
person's entries as a warning example, and never logs entry
identities into analytics from these components: event payloads
carry identity for the host's own state handling, and hosts must
not forward wishlist contents to third-party trackers as a side
effect of rendering.

### 10.4 Notification consent

Price-drop and restock alerts are separate opt-ins with separate
templates naming the channel, the trigger, and how to stop them.
Saving, sharing, signing in, and merging never set either consent.
The consent control, where offered, is a switch or checkbox in the
list notice area or account settings slot, default off, host
controlled, min target 44px, with the consequence sentence beside
it, never pre-checked. A subscribed notify state on an item
(section 7) reflects that item's restock opt-in only. Alert copy
never promises a drop, a restock time, or a reservation.

### 10.5 Claim merge on sign-in

When a guest signs in, the host merges the guest list into the
account list as a union keyed by product plus variant, honouring
tombstones: an entry removed as a guest stays removed, and an
account entry removed on another device is not resurrected by an
older guest copy. Price-at-save for a duplicated entry is the
earlier save's amount with the earlier save date, because that is
when the shopper first saved it; where the host cannot establish
order, it keeps the account entry's baseline and says so in the
merge notice. The merge notice is a list banner, min-block 56px,
stating exact counts: entries added from this device, entries
already saved, entries not restored because they were removed.
Zero counts render as words in the template, not omitted clauses
that imply a different total. The notice is announced once through
the polite status region and remains until dismissed or the list
changes. A failed merge keeps both lists visible in their scopes
with an error notice and retry; it never silently drops the guest
list.

### 10.6 Sharing snapshot

Sharing is host-enabled, private by default, and snapshot-based:
the link shows the entries as they were when shared, with prices
labelled by their checked-at qualification and an absolute expiry
date the host supplies. The shared view is read-only, carries no
remove, move, or consent controls, never exposes the owner's
persistence scope, notify subscriptions, or save dates beyond what
the snapshot template states, and offers revoke to the owner in
the list header where a live snapshot exists. Expired or revoked
links render the unavailable empty form with no entry data. The
component never generates a link, shortens a URL, or implies the
snapshot updates itself.

### 10.7 Header, bottom nav, and followed shops

Header wishlist badge counts distinct entries, patched in place,
exact accessible count with visual cap at 99 plus per the badge
grammar; absent badge means unknown, zero renders no badge. Mobile
bottom nav carries wishlist as the fifth item; a signal dot,
distinct from the count badge, may mark unseen price drops or
restocks only where the host tracks seen state, and the nav name
states the unseen fact in words. The dot clears on list view by
host state, never by component timer. Followed shops are a
distinct entity: separate surface, separate count, `store` icon,
never merged into the wishlist heading, badge, or empty state.

## 11. States matrix

State never changes reserved geometry. No border-width change shifts
layout, no row collapses, no action appears by pushing content; the
in-item error block and the stacked narrow action row are content
and may grow the item below the reserved rows.

| Surface | States |
|---|---|
| Toggle | Unsaved, saved, pending optimistic, rollback, disabled with reason, focus-visible, pressed, hover fine-pointer |
| Item | Rest, hover border and title underline, focus-visible per control, add pending, added echo, move pending, remove pending, low stock, out of stock, preorder family, discontinued, variant-missing, seller-changed both forms, delisted, price pending, price unavailable, price dropped, increased, unchanged, not checked, notify idle, notify subscribed, whole-item disabled, in-item error, unavailable entry, media loading, media failed fall-through |
| List | Populated, first-run, cleared, no-match, unavailable, error, loading with skeleton rows, load-more idle, loading, end, error, merge notice, consent notice, persistence banner per scope, shared snapshot read-only, expired snapshot |

Loading of the list is skeleton rows copying item geometry box for
box (media block, title bars in the reserved track, price bar,
action block), after the 300 to 400ms skeleton threshold, inside
one busy container with the status region outside it, timing out to
the error empty form, never to an indefinite loader and never to
confirmed emptiness. Skeleton never fakes a heart, a price, or a
drop claim.

## 12. Responsive behaviour: mobile and desktop

Container queries own item and list layout; viewport owns page
chrome only. The same item is narrow in a desktop account sidebar
and wide in a mobile sheet, correctly.

| Container | Item | List |
|---|---|---|
| Below 280px | Must not be used | Must not be used |
| 280px to below 320px | Narrow, actions stacked, min-height grows by 52px | Heading 20px, header actions below heading |
| 320px to below 560px | Narrow, min-height 238px | As above; banner text wraps, min-block grows |
| 560px and above | Wide, min-height 256px | Heading 24px, header actions inline, max-inline 880px |

Mobile specifics: targets never below 44px, add and move labels
never truncate, amounts never wrap, the remove target never
overlaps the title link, and one sticky bar at a time replaces the
bottom nav where a host composes one. There is no swipe-to-delete:
a destructive gesture with no visible affordance fails discoverability
and the undo contract. Desktop specifics: hover is border and title
underline only, no lift, no shadow, no media zoom; focus rings paint
above neighbours within the 12px list gap; keyboard order is DOM
order at every width. No horizontal page scroll from 280px up, in
either direction, either language, at 200 percent text zoom.

## 13. Dark mode, forced colours, reduced motion

### 13.1 Dark mode

Token names are identical; canonical dark tables own values.
Separation is the lightness ladder plus the 1px border: media well
`--bz-surface-inset` below item `--bz-surface` above page
`--bz-bg`; banner tints derive through the soft and tint tokens
with static fallbacks. Saved heart is `--bz-saved` filled, distinct
from danger by lightness as well as hue, with fill state and words
as primary cues. Since-saved paint stays neutral `--bz-text` in
both themes and both directions. Shadow stays none in the list in
both themes; dark separation is never fixed with glow. Standalone
theme precedence: theme attribute, then host tokens, then operating
system preference, with the alias block carrying light literals and
a dark override.

### 13.2 Forced colours

Every meaning colour carried is re-expressed in the closed
system-colour vocabulary:

- Item and list surfaces: `Canvas` background, `CanvasText` text,
  1px `ButtonBorder` boundary. Photographs unchanged; product art
  recolours through `currentColor`; no-photo becomes `Canvas` with
  `ButtonBorder` boundary.
- Toggle: disc and pill `Canvas` with `ButtonBorder` boundary;
  unsaved heart outline `CanvasText`; saved heart filled
  `Highlight` with `CanvasText` stroke, plus `aria-pressed` and
  flipped name. Saved pill label `CanvasText`; the words carry it.
- Since-saved row, stock row, banners, chips: `Canvas` background,
  `CanvasText` text and icon, 1px `CanvasText` border where a fill
  carried a boundary. Direction words, counts, and scope words are
  text first, so nothing is lost when fills flatten.
- Primary action `ButtonFace` with `ButtonText`; secondary and
  remove `Canvas` with `ButtonBorder`; disabled `GrayText` with
  the reason at full `CanvasText`, because the reason is
  information, not part of the disabled control.
- Focus: 3px solid `Highlight` outline, offset 2px. The double
  ring shadow band must not be the only indicator in any mode.
- Out-of-stock media opacity retained; stock words carry the state
  without it. Skeleton blocks `Canvas` with dashed `GrayText`
  boundary, no animation.
- `forced-color-adjust: none` is banned on these components without
  exception; no part of a wishlist is data-colour.

### 13.3 Reduced motion and low-end devices

Duration tokens `--bz-duration-1` (120ms), `--bz-duration-2`
(180ms), and `--bz-duration-3` (240ms) collapse to zero under the
operating-system preference or the host `motion` attribute. Press
scale disappears, hover paint becomes instant, media fade becomes
a cut, the spinner becomes a static arc with still-working words
after the pending thresholds, and row removal is instant in both
modes. There is no heart pop, burst, flying-to-cart, or badge pop
originating in these components; the header badge pop, where the
host surface uses it, fires once per confirmed change. End states
are identical in both modes; pressed, busy, and label state flip on
activation, never at animation end. Low-end degradation caps image
candidates and drops prefetch; geometry, prices, stock truth, scope
words, and actions are identical at every level.

## 14. Bangla, numerals, dates, and RTL

- System font stack with Bangla faces appended structurally outside
  the host font variable; weights 400 to 700; letter-spacing zero
  for Bangla and Arabic script; no uppercase labels on these
  surfaces. Reserved rows are minimums under Bangla line-height:
  title tracks grow rather than clip conjuncts, meta rows centre
  text with visible overflow into the gap, and button labels grow
  the button inside its min-block floor instead of truncating.
- Every string, accessible names included, is a whole template with
  named placeholders from the strings catalog, never fragment
  concatenation, so Bangla word order is the catalog's choice.
  Bangla templates require review by a Bangla speaker before
  shipping; machine-guessed Bangla and Banglish are defects.
  Truncation is grapheme-safe everywhere a name is shortened.
- Numerals: Latin for price, percent, and counts in amounts;
  Bengali for prose counts and dates where the host numeral setting
  selects it; the `numerals` attribute overrides per component and
  applies consistently within any one amount, name, or label.
  Grouping is lakh grouping in both systems, never western, never
  compacted. The accessible numeral system matches the visible
  text. Dates render absolute in Asia/Dhaka from offset-bearing
  instants; plain calendar dates render as given.
- RTL: logical properties everywhere; media at inline-start, remove
  at inline-end, action order follows reading direction. Icon flip
  registry by key: `cart`, `truck`, and `tag` flip; `heart`,
  `heart-fill`, `trash`, `share`, `bell`, `check`, `store`,
  `clock`, `info-circle`, `warning-triangle`, and `error-cross`
  keep; `undo` follows its registry entry. No key flips by local
  decision in these components, and the since-saved row's `tag`
  icon flipping never changes the direction words beside it. The `empty-wishlist` scene does not
  flip. Product art never mirrors. Amounts, percents, counts,
  dates, product names, and seller names are bidi-isolated.
  Keyboard order is DOM order in both directions.

## 15. Accessibility contract

### 15.1 Structure and tab stops

The list is a labelled region with its heading; items are articles
in a list structure where the host composes them as list children,
each with its title heading at the host-chosen level. Tab stops per
item, in DOM order: title link, add or replacement primary, move
where present, remove. Notify and choose-options occupy the primary
stop. No positive tabindex anywhere. The toggle pattern is one stop
wherever it is hosted. Unavailable entries expose remove only where
identity exists. Focus never moves on a data patch; patching price,
stock, saved state, or action state preserves the focused node and
its ring. Removal and move focus handling follows section 8.2.

### 15.2 Names

- Toggle name: add or remove template naming product and variant
  scope, flipped with `aria-pressed`. Never a bare verb.
- Title name: full product name. Variant, seller, price,
  since-saved, stock, and saved date are announced once as whole
  templates in reading order; glyphs duplicating a template (taka
  sign, percent, heart marker) are aria-hidden. The same fact is
  never spoken twice.
- Add and move names: action templates naming the product, with the
  consequence clause distinguishing keep from remove. Remove name
  names the product. Disabled actions carry the reason in the name
  by template, and the reason is also visible text.
- Heading name carries the exact count. Banner scope, merge counts,
  and consent consequence are real text in reading order, never
  title attributes or hover content.

### 15.3 Announcements and keyboard

One polite status region per list, host-owned, outside the busy
container, announces confirmed outcomes once: saved with scope on
first guest save, removed with undo availability, moved with its
undo scope, merge counts, clear and undo results, load-more batch
results. Rollback failure and merge failure announce through the
same region with the error template; nothing here uses an assertive
region except a host-level payment or order error, which this
surface never originates. Enter activates links; Space and Enter
activate buttons natively; no item-level key handling conflicts
with list or page navigation. Every discrete target is at least
44px in both dimensions, adjacent targets separated by at least
8px of non-interactive space, and nothing essential is revealed by
hover, focus, or long-press.

## 16. API

Grammar per Phase 1: closed attribute types with one copied parser
per type; boolean presence-only; identity always entity id echoed
in events; state attributes `disabled`, `loading`, `error`; `kind`
for kind enums; every attribute has a camelCase property with
pre-upgrade capture; controlled state; named slots only; private
internals. Invalid data renders unavailable or empty, never zero
and never a default choice. Only presentational and mechanical
defaults exist, named as such. No data defaults ever.

### 16.1 Toggle pattern contract (host components)

| Attribute | Property | Type | Default | Meaning |
|---|---|---|---|---|
| `wishlist` | `wishlist` | boolean presence | absent | Offer the toggle |
| `wishlisted` | `wishlisted` | boolean presence | absent | Controlled saved state; implies offered |
| `wishlist-pending` | `wishlistPending` | boolean presence | absent | Host confirmation in flight |
| `variant-id` | `variantId` | string id | none | Saved scope variant; absent saves product without variant |
| `variant-label` | `variantLabel` | string | none | Variant words for the name template |

### 16.2 `bz-wishlist-item` attributes and properties

Identity and content:

| Attribute | Property | Type | Default | Meaning |
|---|---|---|---|---|
| `entry-id` | `entryId` | string id | none, required | Entry identity, echoed first in item events |
| `product-id` | `productId` | string id | none, required | Product identity |
| `variant-id` | `variantId` | string id | none | Saved variant; absent means none was chosen |
| `variant-label` | `variantLabel` | string | none | Saved variant words |
| `seller-id` | `sellerId` | string id | none | Seller identity; never rendered |
| `seller-name` | `sellerName` | string | none | Current seller display name |
| `previous-seller-name` | `previousSellerName` | string | none | Required in seller-changed state |
| `name` | `name` | string | none, required | Product name, clamped visually, full in name |
| `href` | `href` | allowlisted URL | none | Product destination; absent renders open-intent button |
| `heading-level` | `headingLevel` | enum 2 / 3 / 4 | 3, presentational | Heading element level |
| `saved-at` | `savedAt` | offset datetime | none | Original save instant |
| `server-now` | `serverNow` | offset datetime | none | Host clock for freshness; client clock never read |

Media: `image` (allowlisted URL), `art` (closed `prod-` key), and
the named `media` slot, precedence as section 4.2. Data URIs are
banned in the photo path.

Price, all money integer poisha:

| Attribute | Property | Type | Default | Meaning |
|---|---|---|---|---|
| `price-state` | `priceState` | enum `available` / `pending` / `unavailable` / `free` | none | Absent with valid price means available; absent without means unavailable |
| `price-poisha` | `pricePoisha` | int, at least 0 | none | Current price, or range low end |
| `price-max-poisha` | `priceMaxPoisha` | int, at least 0 | none | Range high end; must exceed low end |
| `price-at-save-poisha` | `priceAtSavePoisha` | int, at least 0 | none | Baseline recorded at save; never rewritten by viewing |
| `price-checked-at` | `priceCheckedAt` | offset datetime | none | Required for any since-saved claim |
| `reference-price-poisha` | `referencePricePoisha` | int, at least 0 | none | Renders only with its kind |
| `reference-kind` | `referenceKind` | enum `lowest-30d` / `mrp` / `was` | none | Only `lowest-30d` may generate percent |
| `free-reason` | `freeReason` | string | none | Required when `price-state` is `free` |
| `currency` | `currency` | enum `BDT` | `BDT`, mechanical | Other values render price unavailable, never converted |

Stock and entry state:

| Attribute | Property | Type | Default | Meaning |
|---|---|---|---|---|
| `stock-state` | `stockState` | enum `unknown` / `in-stock` / `out-of-stock` / `preorder` / `backorder` / `made-to-order` / `discontinued` | `unknown` | Fulfilment mode; low derives from count |
| `stock-count` | `stockCount` | count int, at least 0 | none | Exact available-to-promise for this scope |
| `stock-threshold` | `stockThreshold` | int 1 to 10 | 5, policy | Low-stock derivation threshold |
| `stock-checked-at` | `stockCheckedAt` | offset datetime | none | Freshness input with `server-now` |
| `ship-date` | `shipDate` | plain date | none | Preorder family ship date, absolute |
| `entry-state` | `entryState` | enum `active` / `variant-missing` / `seller-changed` / `delisted` | `active`, mechanical | Entry-level state beyond stock |
| `seller-change-acknowledged` | `sellerChangeAcknowledged` | boolean presence | absent | Host recorded shopper acknowledgement |
| `delisted-at` | `delistedAt` | offset datetime | none | Tombstone date where known |
| `last-known-price-poisha` | `lastKnownPricePoisha` | int, at least 0 | none | Tombstone price, renders only with its date |
| `last-known-at` | `lastKnownAt` | offset datetime | none | Required with last-known price |
| `notify` | `notify` | enum `none` / `restock` / `waitlist` / `similar` | `none` | Which promise the host offers |
| `notify-subscribed` | `notifySubscribed` | boolean presence | absent | Host-confirmed subscription |
| `similar-href` | `similarHref` | allowlisted URL | none | Find-similar destination where offered |
| `action-state` | `actionState` | enum `idle` / `add-pending` / `added` / `move-pending` / `remove-pending` | `idle` | Host-controlled action state |
| `disabled` | `disabled` | boolean presence | absent | Whole-item disabled |
| `disabled-reason` | `disabledReason` | string | none | Visible reason; required with `disabled` |
| `loading` | `loading` | boolean presence | absent | Patch in flight; item marked busy, facts not presented as freshly confirmed |
| `error` | `error` | string code | none | In-item error code, section 16.5 |
| `numerals` | `numerals` | enum `latn` / `beng` | locale-derived | Numeral system |
| `motion` | `motion` | enum `system` / `reduce` | `system` | Host motion override |
| `theme` | `theme` | enum `system` / `light` / `dark` | `system` | Standalone theme precedence |

Validation: negative, fractional, or non-numeric poisha and counts
are invalid and render as absent, never clamped to zero. Booleans
are presence-only. Enum values outside the closed set render the
unavailable or unknown form of that claim and fail showcase
validation. Datetimes without an offset are invalid for freshness
and date claims. `entry-state` values contradicting stock or price
claims resolve by the section 7 table priority, never by shrinking
type or targets. Read-only derived properties: `priceDeltaPoisha`
(signed integer or null where no claim renders) and
`priceDeltaPercent` (one-decimal number or null), so hosts and
validators assert the claim without scraping text.

### 16.3 `bz-wishlist-list` attributes, properties, slots

| Attribute | Property | Type | Default | Meaning |
|---|---|---|---|---|
| `count` | `count` | count int, at least 0 | none | Exact distinct entry total; absent renders heading without count |
| `available-count` | `availableCount` | count int, at least 0 | none | Optional exact purchasable subset, separately labelled |
| `persistence` | `persistence` | enum `account` / `device` / `visit` / `unknown` | `unknown` | Scope the host asserts; unknown is the honest default |
| `persistence-expires-at` | `persistenceExpiresAt` | offset datetime | none | Absolute expiry where the host has one |
| `state` | `state` | enum `populated` / `first-run` / `cleared` / `no-match` / `unavailable` / `error` / `loading` | none | Empty and loading forms; absent with slotted items means populated |
| `merge-added` | `mergeAdded` | count int, at least 0 | none | Merge notice counts; all three required together |
| `merge-existing` | `mergeExisting` | count int, at least 0 | none | As above |
| `merge-removed` | `mergeRemoved` | count int, at least 0 | none | Tombstoned entries not restored |
| `share-state` | `shareState` | enum `private` / `snapshot` / `snapshot-expired` | `private`, mechanical | Sharing posture |
| `share-expires-at` | `shareExpiresAt` | offset datetime | none | Required where a snapshot exists |
| `load-state` | `loadState` | enum `idle` / `loading` / `end` / `error` | `idle` | Load-more state, host driven |
| `loaded-count` | `loadedCount` | count int, at least 0 | none | Real loaded total for determinate progress |
| `heading-level` | `headingLevel` | enum 2 / 3 / 4 | 2, presentational | Heading element level |
| `numerals` / `motion` / `theme` | as item | as item | as item | As item |

Slots: default slot for `bz-wishlist-item` children; `toolbar` for
host sort and search; `notices` for host consent controls beyond the
built-in banners; `empty-actions` is not a slot, because empty-state
actions are closed templates with host hrefs (`browse-href`,
`search-href` allowlisted URL attributes), never arbitrary content
that could smuggle a sign-in wall into the empty state. Methods:
`focus()` delegates to the heading. No storage, fetch, or sort
methods exist.

### 16.4 Events

Events are `bz-entity-verb`, literal names only, `bubbles` and
`composed`, identity first and unlocalised, change events carry
`value` and `previousValue`, no-op suppression everywhere,
cancelable only where the host may veto. Money is integer poisha
plus currency. No detail contains localised strings, entry contents
beyond identities and amounts named here, or consent state the host
did not set.

| Event | Emitter | Cancelable | Detail |
|---|---|---|---|
| `bz-wishlist-toggle` | Toggle pattern | yes | `{ productId, variantId, value, previousValue, sequence }` |
| `bz-product-open` | Item title, choose options | no | `{ entryId, productId, variantId, origin }` where origin is `title` or `choose-options` |
| `bz-cart-add` | Item add and move | no | `{ entryId, productId, variantId, sellerId, quantity: 1, pricePoisha, currency, origin }` where origin is `wishlist-add` or `wishlist-move` |
| `bz-wishlist-remove` | Item remove | yes | `{ entryId, productId, variantId, origin }` where origin is `remove` or `move-confirmed` |
| `bz-wishlist-clear` | List clear all | yes | `{ count, persistence }` |
| `bz-wishlist-undo` | Host undo surface, relayed by list where composed | no | `{ entryId, count, origin }` where origin is `remove`, `move`, or `clear`; entryId null for clear |
| `bz-restock-subscribe` | Item notify | no | `{ entryId, productId, variantId, sellerId, kind }` where kind matches the notify promise |
| `bz-wishlist-share` | List share and revoke | yes | `{ value, previousValue }` where value is the target share state; no URL in the payload |
| `bz-wishlist-load-more` | List load-more | no | `{ loadedCount, count }`, nulls where unknown |

Ordering: intent event first, host state patch second, host
announcement last, after the state it describes has rendered.
`bz-cart-add` never fires while pending, disabled, price-pending,
price-unavailable, out of stock, variant-missing, or
seller-changed-unacknowledged. Move removal fires
`bz-wishlist-remove` with origin `move-confirmed` only after the
host confirms the add; the component never emits it speculatively.

### 16.5 Templates and error codes

String tiers: `strings` property catalog, then label attributes,
then built-in English defaults. Whole templates with named
placeholders; singular and plural through plural rules. Template
keys consumed: toggle `label-wishlist-add`, `label-wishlist-remove`,
`label-wishlist-save`, `label-wishlist-saved`, each with product
and variant placeholders where scoped; item `label-variant-none`,
`label-seller`, `label-seller-unavailable`, `label-seller-changed`,
`label-saved-on`, `label-saved-merged`, price keys shared with the
product card, `label-price-dropped`, `label-price-increased`,
`label-price-unchanged`, `label-price-not-checked`,
`label-price-at-save-unavailable`, `label-price-last-known`,
`label-price-checked-on`, stock keys shared with the product card,
`label-variant-missing`, `label-delisted`, `label-add-to-cart`,
`label-move-to-cart`, `label-added`, `label-notify-restock`,
`label-notify-waitlist`, `label-notify-similar`,
`label-notify-subscribed`, `label-choose-options`,
`label-find-similar`, `label-remove-entry`; list
`label-wishlist-heading`, `label-wishlist-available-count`,
`label-persistence-account`, `label-persistence-device`,
`label-persistence-visit`, `label-persistence-unknown`,
`label-persistence-expires`, `label-shared-device`,
`label-sign-in-benefit`, `label-merge-result`, `label-clear-all`,
`label-share`, `label-share-revoke`, `label-share-expires`,
empty-state keys per reason, `label-load-more`, `label-list-end`.

Error codes, structured and locale-independent: `toggle-failed`,
`add-failed`, `move-failed`, `remove-failed`, `clear-failed`,
`notify-failed`, `merge-failed`, `share-failed`, `load-failed`,
`price-changed`, `stock-changed`, `invalid-data`. Rendered words
state what happened, the effect on entry, cart, and money, and the
exact next action; a code with no consequence words is a host
defect the showcase validator flags.

### 16.6 URL allowlist and migration

`href`, `similar-href`, `browse-href`, `search-href`, and `image`
accept relative URLs and absolute `https` URLs. Script schemes,
data URIs in the photo path, and protocol-relative URLs to unlisted
hosts are invalid: an invalid link renders its open-intent or
absent form, an invalid image falls through the media chain. Share
URLs are host-generated and never pass through these components.
There is no legacy wishlist component to migrate; the toggle
migration from the legacy product card is specified in the sibling
card spec, and this spec's toggle contract is the target of that
migration. Breaking-release rules apply: no alias shims inside the
components.

## 17. Performance and patch discipline

- `content-visibility: auto` on `bz-wishlist-item` in list contexts
  with a host intrinsic-size estimate per geometry (256px wide,
  238px narrow, plus error-block growth where present); keyboard
  focus and find-in-page must still reach offscreen items, verified
  in CI, not assumed.
- No shadow, no backdrop filter, no filter on rows except
  out-of-stock and tombstone media opacity. Media decode capped to
  slot size; below-fold images lazy with async decoding.
- Patch in place on every state change: toggle, price, since-saved,
  stock, action state, count, banner, and merge notice update nodes
  and preserve focus, scroll, and ring. Full innerHTML re-render of
  an item or list is a defect. Pre-upgrade properties are captured.
- Per-file gzip budgets apply at the established tiers; the item
  replicates button, chip, and price-row patterns from foundation
  specs and embeds only the icon keys it uses; the list embeds the
  `empty-wishlist` scene through the empty-state contract and no
  item markup. Icon keys consumed, exhaustive: `heart`,
  `heart-fill`, `tag`, `trash`, `cart`, `bell`, `check`, `store`,
  `clock`, `info-circle`, `warning-triangle`, `error-cross`,
  `share`, `search`, `undo`, `lock`, plus `generic` fallback and
  `prod-` art keys through the product-art contract. Hosts pass
  keys only where a key is accepted, which here is the `art`
  attribute; there is no host icon attribute to abuse. `lock`
  renders only in the shared-device and private-share notices,
  never as a gated empty state.

## 18. Showcase fixtures

Demo data follows the honest demo-data charter: fictional-data
disclosure on every fixture, exact arithmetic, illustration
disclosure on every art item, no real-looking complete identifiers,
no invented claim presented as a real marketplace fact. Fixture
values are chosen by the applier under that charter; this spec
fixes which states must exist, not their numbers.

- Toggle: disc unsaved, saved, pending, rollback, absent slot,
  compact disc; pill unsaved, saved, Bangla label growth, disabled
  with reason; variant-scoped and product-scoped names.
- Item geometry: wide at 560px and 880px containers, narrow at
  280px, 320px, and 559px, panel composition both geometries, long
  product and seller names, one-line and two-line titles.
- Price change: dropped with and without percent, increased with
  and without percent, unchanged, not checked, stale checked,
  future checked-at, absent at-save, range price, free with and
  without reason, price pending, price unavailable, reference of
  each kind beside a since-saved claim proving one sale element.
- Stock and entry: exact low at and above threshold, stale low,
  out of stock with each notify promise and with none, preorder
  family, discontinued, variant-missing, seller-changed both
  forms, delisted with and without last-known price, whole-item
  disabled, unavailable entry, in-item error with retry.
- Actions: add idle, pending, added echo, failure, price-changed
  block; move confirmed, move failed, move undo both scopes;
  remove with undo; clear all with undo; focus landing after
  removal of middle and last items.
- List: populated with count, count absent, available-count subset,
  each persistence scope banner, first guest save message, merge
  notice with zero and non-zero counts, merge failure, consent
  notice off and on, share private, snapshot, expired snapshot,
  load-more idle, loading, end, error.
- Empty: first-run guest device, first-run guest visit, first-run
  account, cleared with undo, no-match, unavailable, error; gated
  fixture proving the form does not render.
- Contexts: Bangla labels with Bengali prose numerals, Latin price
  numerals beside Bangla prose, RTL mirror, dark theme,
  forced-colours simulation labelled as simulation, reduced
  motion, 200 percent text zoom, greyscale saved-state check.

## 19. Acceptance checks for appliers

Geometry and layout:

- WL-01. At 16px root and type scale 1, wide item min-height
  measures 256px and narrow 238px at container widths 880px, 560px,
  559px, 320px, and 280px, for dropped, increased, unchanged,
  not-checked, out-of-stock, and delisted variants; action rows
  share a baseline across items in one list, and the variant
  switches at exactly 560px by container query with viewport held
  constant.
- WL-02. Media boxes measure 112px wide and 72px narrow, square
  within 1px, contain fit, and swapping photo, art, no-photo, and
  skeleton changes no box dimension; skeleton swap layout-shift
  contribution is 0.
- WL-03. No horizontal page scroll at container widths from 280px
  up, LTR and RTL, English and Bangla, at 200 percent text zoom.
  Amounts never wrap or truncate; since-saved overflow ellipsises
  qualification, then percent, never an amount or direction word.
- WL-04. Every discrete target measures at least 44px in both
  dimensions; toggle disc, remove, add, move, share, clear, and
  load-more hit areas never overlap each other or the title link.

Honesty and claims:

- WL-05. Dropped and increased fixtures render in the same row at
  identical type size, weight, icon size, and paint tokens; delta
  arithmetic is exact integer poisha, percent truncated toward zero
  to one decimal, suppressed below 1.0 percent and where at-save is
  zero, and `priceDeltaPoisha` and `priceDeltaPercent` agree with
  the rendered row in every fixture.
- WL-06. No since-saved claim renders without `price-checked-at`;
  stale checks state the absolute date and never say now, current,
  or today; future checked-at renders not-checked; range prices and
  unacknowledged seller changes render no delta.
- WL-07. Invalid-data fixtures render as specified and never as a
  plausible claim: missing identity or name, absent at-save, free
  without reason, asserted low stock without count, stale low
  count, merge counts partially supplied, snapshot without expiry.
  No fixture shows zero price, invented drop, vague scarcity copy,
  or banned pressure copy from section 2.
- WL-08. Stock and entry fixtures match the section 7 table row for
  row, including action replacement, media opacity, and entry
  retention; tombstones count in the heading total and never render
  a current price or stock claim.
- WL-09. Persistence fixtures render scope words matching the enum,
  shared-device warning on device, visit, and unknown scopes, no
  expiry words without an expiry date, and no account language for
  guest scopes. First guest save message fires once; later saves
  are silent; no save flow requests phone or OTP.
- WL-10. Merge fixtures state exact added, existing, and removed
  counts including zeros; tombstoned entries do not reappear;
  duplicated entries keep the earlier baseline or the stated
  account baseline; failed merge keeps both scopes visible with
  retry.
- WL-11. Empty fixtures match section 9 per reason; gated renders
  no sign-in wall; error claims no emptiness; first-run states the
  no-reservation fact and the scope words without contradicting
  the banner.

Interaction and accessibility:

- WL-12. Toggle patches in place with focus retained; prevented
  intent changes nothing; rollback restores the exact previous
  rendering; stale-sequence confirmations are ignored. Add shows
  added only after host confirmation and keeps the entry; move
  removes only after confirmed add; failed move leaves the entry
  untouched; undo restores position, baseline, save date, and
  notify state, with its cart scope stated.
- WL-13. Tab order per item is title, primary, move where present,
  remove, and nothing else; focus after removal lands on the next
  title or the list heading; patching any state on a focused item
  preserves node, ring, and scroll; offscreen items under
  content-visibility remain keyboard and find-in-page reachable.
- WL-14. Accessible names match templates: toggle verb flipped with
  pressed state and scope, add and move distinguished by
  consequence, price and since-saved spelled in taka once, heading
  exact count, banner and merge text in reading order. No fact is
  announced twice in the aria snapshot; announcements fire once per
  confirmed outcome through the polite region.
- WL-15. Event payloads match section 16.4 exactly, money as
  integer poisha, identity first, cancelable only where tabled, and
  no event fires from a pending, disabled, price-unavailable,
  out-of-stock, variant-missing, or unacknowledged seller-changed
  action.

Themes, language, and privacy:

- WL-16. Dark fixtures separate item, inset well, and page by
  lightness with shadows removed; saved heart remains
  distinguishable from danger and sale in greyscale and colour-
  vision simulation by fill and words.
- WL-17. Forced-colours fixtures follow section 13.2 exactly:
  saved heart filled `Highlight`, banners and rows bordered with
  words intact, disabled reason at full strength, focus outline
  `Highlight`, and no forced-colour-adjust declaration anywhere.
- WL-18. Reduced-motion fixtures show no press scale, no media
  fade, static spinner with still-working words, instant removal,
  and end states identical to full motion.
- WL-19. Bangla fixtures show no clipped conjuncts in title, rows,
  banners, or buttons at wide and narrow widths; numerals follow
  section 14; RTL fixtures mirror layout with registry-correct icon
  flipping and bidi-isolated amounts, dates, and names.
- WL-20. Privacy fixtures prove: saving sets no notification or
  tracking consent; consent controls default off and are never
  pre-checked; erase is labelled irreversible, confirms with exact
  count and scope, and offers no undo; shared snapshots expose no
  scope, subscription, or live-list claim, and expired snapshots
  expose no entry data.

## 20. Host obligations summary

The components render claims; hosts own truth. A host shipping
these surfaces must: record price-at-save and save date at save
time and never rewrite them on view; recheck price and stock on a
stated cadence and supply checked-at times; deduplicate by product
plus variant; honour tombstones through merge; state persistence
scope and expiry exactly as implemented, including what clearing
browser data does; keep saving free of phone, OTP, and consent
capture; confirm or roll back every intent and announce outcomes
once; and never forward wishlist contents to third-party trackers.
A host that cannot meet an obligation renders the corresponding
unknown, not-checked, or unavailable form instead of the claim.

## 21. Conflicts and the side taken

- **Saved-soft and saved-text tokens.** `colour-dark-cvd.md`
  defines `--bz-saved-soft` and `--bz-saved-text`; `colour-light.md`
  defines `--bz-saved` alone and states saved never carries text on
  its fill. Side taken: the labelled pill uses the soft and text
  tokens, because a saved pill with words needs a readable pairing,
  and light-theme values are a reconciliation item for the token
  seat inside the semantic cap. Until canonical light values land,
  appliers render the saved pill on `--bz-surface-muted` with
  `--bz-saved` boundary, icon, and label, which the light contrast
  matrix already covers, and invent no hex.
- **Since-saved colour.** `cards-surfaces.md` sketches the wishlist
  row with a drop example and no paint ruling; common marketplace
  practice colours drops green or sale-red and hides rises. Side
  taken: neutral `--bz-text` in both directions, per Phase 1 equal
  prominence. Valence colour would also collide with the one-sale-
  element rule and the danger reservation.
- **Remove control form.** The toggle pattern would suggest a
  heart on the item row; cart patterns suggest a trash control.
  Side taken: explicit `trash` remove plus a static saved marker,
  because on the list surface the heart's meaning is already spent
  on saved-ness and accidental unsave from the list is the costliest
  error this surface can make. Undo covers the remaining risk.
- **Add and move both present.** A single primary button is the
  card pattern; two buttons spend row width. Side taken: both,
  labelled by consequence, because merging them forces a guess
  about whether the entry survives, and Phase 1 fixed the two
  semantics separately. Narrow geometry stacks them rather than
  dropping one.
- **List composition.** A list rendering items from a JSON property
  would duplicate item markup into the list file and break patch-
  in-place per item. Side taken: slotted item children, list as
  shell, count host-fed. Hosts wanting data-driven rendering map
  their data to item elements; the component never counts children
  and calls it a total.
- **Empty-state scene stage.** Scenes A use the arch stage; scenes
  B use a tint disc, with unification owned by the audit seat.
  Side taken: `empty-wishlist` as authored in scenes A, arch stage,
  saved outline, dashed inner heart. This spec changes no scene
  geometry.
- **Badge slots on the item.** `cards-surfaces.md` gives the
  product card four media slots; the wishlist row sketch implies a
  simpler row. Side taken: no badge slots on the item beyond the
  illustration disclosure chip. Marketing claims do not belong on a
  list the shopper curated.
- **Load-more event name.** The pagination sibling specifies the
  `bz-load-more` primitive; its event grammar is owned there. Side
  taken: the list emits `bz-wishlist-load-more` as its intent so
  hosts can distinguish surfaces, and the audit seat reconciles if
  the primitive's canonical event should be relayed instead. No
  dual emission of side-effecting intents.
- **Undo window and privacy erase.** Undo requires retaining
  removed entries for 8 to 10 seconds; erase promises immediate
  deletion. Side taken: both, as separate labelled actions. Clear
  all is undoable and says the device copy is cleared when the
  window lapses; erase is irreversible, confirmed, and immediate.
  Conflating them would make one of the two promises false.
