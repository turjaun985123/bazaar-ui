# BazaarUI redesign — component spec: skeleton, spinner, progress, loading region

Seat 63 of 100, Phase 2 (designer). Design spec only; no product code.
Scope: the existing `bz-skeleton-card`, plus the three proposed
components from the Phase 1 loading contract — `bz-spinner`,
`bz-progress`, `bz-loading-region`. Binding inputs:
`research-integration.md` (loading states, reduced motion, low-end
ladder, accessibility), `design-integration.md` (canonical colour
ruling), `cards-surfaces.md` section 9 (skeleton mapping),
`motion.md` sections 6.5, 6.13, 6.14 (shimmer, progress fill, spinner
rotation), `icons-filled-media.md` section 2.9 (`spinner-arc`),
`component-product-card.md` section 2 (the geometry the skeleton
copies), `buttons.md` section 6.4 (pending buttons),
`component-free-delivery-progress.md` (the money progress bar this
spec must not duplicate), `focus-forced-colors.md` section 7.2
(forced-colors vocabulary). Where those sources conflict, section 15
names the conflict and the side taken; the side taken is binding on
Phase 3 appliers until seat 85 or audit seat 97 rules otherwise.

## 0. The honesty law (central, non-negotiable)

Loading UI is a claim about the future. This spec's first job is to
stop the library claiming certainty it does not have.

1. **Never display certainty the system does not have.** No percent,
   no countdown, no "almost done", no determinate bar, and no
   skeleton shape may imply knowledge the host has not supplied as
   structured data. A skeleton says "content of this shape is
   coming"; it is only honest when the layout is genuinely
   predictable (section 3.1). A progress bar says "this fraction is
   done"; it is only honest with a real numerator and denominator
   (section 6.1). Everything else is a spinner plus specific words,
   or nothing.
2. **No indefinite loader.** Every pending state escalates on a fixed
   clock (section 2): acknowledgement at 0ms, visible indicator at
   400ms, specific text by 1000ms, still-working plus escape at
   3000ms, long-wait panel at 8000ms, timeout event at the host
   deadline. A spinner that spins silently forever is a defect, not
   a state.
3. **Timeout is not failure, and failure is not unknown.** A read
   that times out routes to a stated error with retry. A commit
   (order, payment, OTP send, coupon redemption) that times out
   routes to unknown-outcome with check-status as the primary
   action, never a blind retry and never copy implying the money
   did not move. The components never decide which of these
   happened; the host does, and renders it (section 7.5).
4. **Skeleton never fakes data.** No badge, chip, wishlist disc,
   star, price digit, avatar face, or sale colour is ever drawn by
   a skeleton. Blocks occupy the boxes data will occupy; they do
   not preview the data (section 3.3).
5. **Known content is never blanked to show loading.** A refresh
   keeps the previous content visible and labelled as updating
   (section 7.3). Skeleton is for first load of predictable layout
   only; it is never an in-card action state, never a refetch
   cover, and never a substitute for an empty or error state.
6. **No data defaults.** Absent or invalid structured input renders
   nothing — no box, no reserved space, no aria — never a default
   shape, a default count, a clamped fraction, or a generic bar.
   Only mechanical presentation defaults named in section 10 are
   permitted. This is the Phase 1 API grammar applied without
   exception to all four components.
7. **Controlled state.** The host owns outcome, data, and every
   transition into resolved, error, or unknown. Components own only
   the presentation clock (when an already-declared pending state
   becomes visible, specific, and escapable) and emit intent events
   for escape, retry, and check-status. No component fetches,
   retries, polls, or resolves itself.
8. **Zero emoji.** Every glyph is a custom inline SVG referenced by
   icon key (`spinner-arc`, `check-disc`, `warning-triangle`,
   `error-cross`, `info-circle`, `refresh`, `clock`) or text. No
   emoji in labels, demo data, or status copy, in any language.
9. **Colour is never the only signal.** Pending, complete, error,
   and unknown each carry a word and, where a glyph appears, a
   distinct icon shape. Greyscale and forced-colors renderings keep
   every distinction (sections 11, 12).

## 1. The four components and when each is used

| Component | Status | Answers | Used when | Never used when |
|---|---|---|---|---|
| `bz-skeleton-card` | Existing, redesigned | "Content of exactly this shape is loading" | First load, predictable layout, geometry shared box-for-box with the real component | Layout unknown; refresh over known content; in-card action; error or empty outcome |
| `bz-spinner` | Proposed | "Work is happening; duration unknown" | Unpredictable layout, section/page wait, pending-button icon slot (decorative form) | A real fraction exists (use `bz-progress`); predictable first load (use skeleton); as the only signal without words |
| `bz-progress` | Proposed | "This exact fraction is done" | Host holds a real numerator and denominator that only move forward on real events (uploads, multi-step import, parcel packing steps) | Duration is estimated; money threshold (that is `bz-free-delivery-progress`); fraction would be interpolated, eased toward a guess, or held below 100% theatrically |
| `bz-loading-region` | Proposed | "This region is busy, here is what is happening, here is the way out" | Any region whose pending state can outlive 400ms: results grid, section panel, checkout step, order submission | Instant local interactions under 400ms with a pending button as acknowledgement; wrapping a single button (buttons own pending, section 5.4) |

One region, one indicator family. A region shows skeleton **or**
spinner **or** progress for a given wait, never two at once
(motion concurrency budget: at most one shimmer phase group plus
visible spinners page-wide; a region that would show both has a
host composition bug). Nested regions are banned: the outermost
busy region owns `aria-busy`, the status text, and the escape; inner
content does not declare its own busy state for the same wait.

Decision order for the host, applied once per wait:

1. Real numerator and denominator? `bz-progress` inside a
   `bz-loading-region`.
2. First load and layout predictable to the box? Skeleton cards
   inside a `bz-loading-region`.
3. Otherwise `bz-spinner` with a specific label inside a
   `bz-loading-region`, or the pending-button pattern for a single
   commit control.
4. Expected under 400ms and a control was just activated? Pending
   button only; no region, no spinner reveal (section 2).

## 2. The escalation clock (exact thresholds)

One clock for every wait, started when the host declares pending
(`state="pending"` on the region, activation for a button, mount for
a standalone spinner the host chose to show). All thresholds are
presentation timings, identical in full motion, reduced motion,
Bangla, RTL, dark, and forced-colors. Text escalation is information
and is never removed by a motion or data-saver setting.

| Elapsed | Name | What the user sees | What assistive tech gets |
|---|---|---|---|
| 0ms | Acknowledged | Duplicate activation locked; `cursor: progress` on fine pointers; previous content held (refresh) or geometry reserved blank (first load); pending button keeps label, width, amount | `aria-busy="true"` on the one busy container; nothing announced yet |
| 0–399ms | Quiet window | No skeleton, no spinner, no status text. Fast responses resolve with zero loading UI ever painted | Nothing; a resolved-in-quiet-window wait is never announced as loading |
| 400ms | Indicator | Skeleton blocks **or** spinner **or** progress bar becomes visible, with the host's specific label beside a spinner/progress (skeleton regions show the label in the status row, section 7.2) | Still nothing announced; visual-only until 1000ms so short waits stay silent |
| 1000ms | Specific text | The label must by now name the actual work ("Loading results for 'rice cooker'", "Confirming your order with the bank"). A generic label still showing at 1000ms is a host defect the showcase validator flags | Status region announces the specific label once, polite |
| 3000ms | Still-working + escape | Still-working suffix appended to the label (never replacing it); the declared escape action becomes visible if the host declared one (section 7.4). Skeleton shimmer continues; spinner continues | Still-working text announced once, polite |
| 8000ms | Long-wait | Long-wait panel: `clock` icon, heading, one sentence naming what is still unknown, escape promoted to a full secondary button (44px). Skeleton shimmer stops and blocks go static — motion stopping is itself the escalation signal. Spinner keeps rotating (it is the only indicator in its region) | Long-wait heading announced once, polite; focus does not move |
| Host deadline | Timeout | Region emits `bz-loading-timeout` once and holds the long-wait presentation. It does **not** paint an error or an unknown state by itself; the host sets `state="error"` or `state="unknown"` with its own copy (section 7.5) | Nothing new until the host state lands; then section 7.5 announcement rules |

Rules that bind the clock:

- **400ms is exact**, not a range. Phase 1 allowed skeleton after
  300–400ms and spinner after 400–500ms; this spec fixes both at
  400ms so skeleton, spinner, and progress share one reveal instant
  and a region never flickers between families (conflict C1).
- **Commit buttons are the one exception.** Order, payment, and OTP
  buttons show the spinner in the reserved icon slot immediately on
  activation (buttons section 6.4): the button is the
  acknowledgement and the user must see the commit lock at once.
  Low-risk buttons (apply coupon, load more) may wait the same
  400ms. The duplicate lock and `aria-busy` apply from 0ms in both
  cases.
- **No minimum display time.** Once content or error arrives, the
  indicator is cut in the same frame (motion sections 6.5, 6.14:
  instant cut, no crossfade, no content fade-in). Holding finished
  content back to let a skeleton "finish" is dishonest delay and is
  banned, even when the skeleton was visible for one frame.
- **The clock never resets on re-render.** Patching attributes,
  re-slotting content, or a parent re-render during one wait keeps
  the original start. The clock resets only when the host leaves
  pending (resolved, error, unknown, idle) and later re-enters it.
- **Hidden document pauses motion, not the clock.** Shimmer and
  spinner rotation pause offscreen and on `visibilitychange`
  (motion section 6.5); elapsed-time escalation continues, so a user
  returning to the tab at 9000ms sees the long-wait panel, not a
  fresh spinner.
- **Deadline default is mechanical, and bounded.** `timeout-ms`
  absent means 10000ms. A host value must be an integer from 3000
  to 60000; outside that range the attribute is invalid and the
  region renders nothing (section 10). A commit region must set
  `timeout-ms` explicitly to its real gateway deadline; the
  showcase validator flags a commit fixture without one.

## 3. `bz-skeleton-card`

### 3.1 Eligibility: predictable layout only

A skeleton is permitted only where the arriving component's geometry
is fixed before data lands: the product card (fixed tracks, body
204px standard / 174px compact), list rows, and the reserved-row
variants of section 4. It is banned where height depends on the
data (free-text review bodies beyond the reserved rows, search
suggestions, menus, toasts, banners whose copy is unknown), where
the count of arriving items is unknown and a guessed count would
imply a result size, and where the outcome may be empty or error
with no content shape at all — those regions use spinner plus words,
so an empty result never arrives as a grid of vanished cards
pretending products existed.

Skeleton count is host composition, never a component default: the
host renders exactly the page size it requested (for example 12
skeletons for a 12-item page), capped by the host pattern at one
viewport of cards plus one row. Rendering 24 skeletons for a
6-item response to "fill the page" is a false claim about result
size and is banned. On resolve, real cards replace skeletons in
place, same grid cells, same order; a short page simply ends —
surplus skeleton cells are removed in the same frame, never left
shimmering beside real content.

### 3.2 Anatomy and chrome (all kinds)

| Property | Value |
|---|---|
| Surface | `--bz-surface` (card tier), identical to the real card |
| Border | 1px solid `--bz-border` (`--bz-border-strong` for selectable-option kinds, matching the real option card) |
| Radius | `--bz-radius-lg` (16px) card kinds; `--bz-radius-md` (12px) for `line`/`text` kinds inside a panel |
| Shadow | None, in every context (scrolling-list rationing) |
| Blocks | `--bz-surface-inset` fill; sheen band `--bz-surface-muted` (section 3.4). No skeleton-specific colour token exists or is created (conflict C2) |
| Block radius | Exactly the radius of the box replaced: media top corners `--bz-radius-lg` flush, bottom square; text bars `--bz-radius-xs` (4px); CTA block `--bz-radius-md` (12px); avatar disc `--bz-radius-round`; chip-shaped block `--bz-radius-pill` only where section 4 names one |
| Interactivity | None. No focusable descendant, no pointer events, `aria-hidden="true"` on the whole card, `inert` where the host pattern supports it. Cursor is default; a skeleton never looks tappable, hoverable, or selectable |
| Semantics | None of its own. The legacy per-card `role="status"` and "Loading" label are removed; busy semantics live on the one region container (section 8) |

The border stays (conflict C3): removing it would shrink the box by
2px against the real card and break zero-shift swap, and the grid
must read as cards loading in their cells, not grey boxes floating
on the page. Non-interactivity is carried by `aria-hidden`, no
pointer events, no hover treatment, and the absence of every badge
and control shape — not by stripping chrome.

### 3.3 What a skeleton never draws

Badge slots A–D of the product card render **nothing**: no sale
chip block, no wishlist disc, no fulfilment chip, no sponsored
label block. Badges are data claims; a grey chip shape still claims
"a sale exists here". The same law applies to every kind: no star
shapes in a rating bar (one plain bar), no check badge on an option
skeleton, no status chip block on an order skeleton, no avatar
initials or face shapes, no price-shaped digit blocks, no
taka-shaped glyph. One sale-coloured element per card is a budget
for real cards; a skeleton spends zero of it — no `--bz-sale`,
`--bz-primary`, `--bz-success`, `--bz-warning`, `--bz-danger`, or
marigold token appears anywhere in a skeleton.

### 3.4 Shimmer construction and cost

- One sheen overlay per skeleton card, clipped by the card
  (`overflow: clip`), containing a single soft band: transparent to
  `--bz-surface-muted` to transparent, band width 40% of card inline
  size, gradient angle 100deg in LTR, mirrored in RTL so the sweep
  travels in reading direction.
- Motion is `transform: translateX(-100%)` to `translateX(100%)`
  of the overlay, period `--bz-period-shimmer` (1400ms),
  `--bz-ease-linear`, infinite. `background-position` animation is
  banned (the legacy implementation's mechanism); the gradient is
  static paint on the moving overlay. No per-bar shimmer, no pulse,
  no opacity breathing (conflict C4 on period).
- Phase lock: every skeleton on the page shares one epoch. Each
  card computes a negative `animation-delay` of
  `-(performance.now() mod 1400)ms` from the shared document epoch
  at mount (motion section 6.5), so a grid sweeps as one surface.
  Stagger delays are banned.
- Pause discipline: `IntersectionObserver` per card toggles
  `animation-play-state: paused` offscreen; `visibilitychange`
  pauses all. On resume the negative delay is recomputed from the
  epoch so the card rejoins the shared phase instead of restarting.
  At most one shimmer phase group animates per viewport; offscreen
  cards are static blocks and cost no frames.
- `content-visibility: auto` with the host-pattern intrinsic-size
  estimate applies to skeleton cards exactly as to real list items,
  so a long skeleton grid does not force layout of offscreen cells.
- Static forms: under reduced motion, at data-saver ladder L1 and
  below (`data-bz-perf="low"`), in forced-colors, and in the
  long-wait state (section 2), the overlay is removed entirely and
  blocks are flat `--bz-surface-inset`. Geometry, border, and busy
  semantics are identical; shimmer is decoration and its absence
  loses no information.

### 3.5 Swap rule

Real content replaces the skeleton in the same grid cell in one
frame: instant cut in both motion modes, no crossfade, no fade-in,
no height change, no scroll adjustment. Layout-shift contribution
of the swap is exactly 0, measured in grid, rail, and list-row
contexts at standard and compact sizes (acceptance SL-03). If real
data arrives with a row empty (no rating, no delivery line), the
real card's reserved row renders its empty state in the same track;
the skeleton mapping still holds and nothing moves. If the outcome
is empty or error, the whole region swaps to that state at once;
individual skeletons never convert one by one into error cards.


## 4. Skeleton geometry mapping, box for box

Measurements are exact at a 16px root and type scale 1, copied from
the real components. Container queries own the variant switch,
never viewport width: the same query that sizes the real card sizes
its skeleton, so a rail never swaps a compact skeleton for a
standard card. Below a 128px container no product skeleton renders
(the card itself is banned there); above 320px in grid kind the
skeleton follows the card into list-row geometry.

### 4.1 `kind="product"` — standard (container 168px to 320px)

Card height equals card width plus 204px. Body padding-block 10px
start / 12px end, padding-inline 12px (growing toward 16px from a
240px container by the same clamp as the real card; inline only,
body height unchanged). Row tracks and gaps are the real card's
fixed grid.

| Real card box | Skeleton block | Exact size |
|---|---|---|
| Media 1:1 flush, inset well | Single block, top radius `--bz-radius-lg`, bottom corners square | Card width by card width |
| Badge slots A–D | Nothing (section 3.3) | — |
| Title track 44px (2 lines, 14px/22px) | Two bars, height 14px, radius `--bz-radius-xs`, widths 92% and 64% of body inline size, gap 8px, top-aligned in the track | 14 + 8 + 14 = 36px inside 44px |
| Gap 6px | Empty | 6px |
| Rating row 20px | One bar, height 12px, width 44%, vertically centred | 12px inside 20px |
| Gap 6px | Empty | 6px |
| Price row 28px | One bar, height 18px, width 38%, vertically centred | 18px inside 28px |
| Gap 4px | Empty | 4px |
| Meta row 20px (seller / stock / delivery) | One bar, height 12px, width 58%, vertically centred | 12px inside 20px |
| Gap 10px | Empty | 10px |
| CTA row 44px | One block, height 44px, full body width, radius `--bz-radius-md` | 44px = 44px |
| Body total | 10 + 44 + 6 + 20 + 6 + 28 + 4 + 20 + 10 + 44 + 12 | 204px |

Bar widths are fixed percentages, identical on every skeleton in a
grid. Randomised or per-card varied widths are banned: they imply
title lengths the host does not know and make the grid shimmer
unevenly. The 92%/64% pair reads as "two lines of title" without
claiming this title's length.

### 4.2 `kind="product"` — compact (container 128px to below 168px)

Card height equals card width plus 174px. Body padding-block 8px /
8px, padding-inline 8px. The container query switches skeleton and
real card together; `kind` does not change.

| Real card box | Skeleton block | Exact size |
|---|---|---|
| Media 1:1 flush | Single block, top radius `--bz-radius-lg`, bottom square | Card width by card width |
| Badge slots A–D | Nothing | — |
| Title track 36px (2 lines, 13px/18px) | Two bars, height 12px, radius `--bz-radius-xs`, widths 92% and 64%, gap 6px, top-aligned | 12 + 6 + 12 = 30px inside 36px |
| Gap 4px | Empty | 4px |
| Rating row 18px | One bar, height 10px, width 40%, centred | 10px inside 18px |
| Gap 4px | Empty | 4px |
| Price row 24px | One bar, height 16px, width 42%, centred | 16px inside 24px |
| Gap 2px | Empty | 2px |
| Meta row 18px | One bar, height 10px, width 56%, centred | 10px inside 18px |
| Gap 8px | Empty | 8px |
| CTA row 44px | One block, height 44px, full width, radius `--bz-radius-md` | 44px = 44px |
| Body total | 8 + 36 + 4 + 18 + 4 + 24 + 2 + 18 + 8 + 44 + 8 | 174px |

In Bangla the real compact title track grows above 36px rather
than clipping conjuncts; the skeleton title track is the same
minimum and the host grid row stretches both identically, so swap
shift stays 0 in either language (section 9).

### 4.3 `kind="list-row"` — cart, wishlist, wide-rail rows

Min-height 144px, padding 12px, column gap 12px, radius
`--bz-radius-lg`, border 1px `--bz-border`. (The 112px figure in
cards-surfaces section 7 is superseded by the product-card spec's
144px list-row; conflict C5.)

| Real row box | Skeleton block | Exact size |
|---|---|---|
| Media well 88px square (72px below 360px container), radius `--bz-radius-md` | Single block, same square, same radius | 88 by 88px; 72 by 72px under 360px |
| Title track 40px (2 lines, 14px/20px) | Two bars, height 13px, widths 88% and 56% of text column, gap 7px, top-aligned | 13 + 7 + 13 = 33px inside 40px |
| Meta row 18px | One bar, height 11px, width 48%, centred | 11px inside 18px |
| Stock/delivery row 18px | One bar, height 11px, width 62%, centred | 11px inside 18px |
| Bottom row 44px (price, stepper, line total) | One block, height 44px, width 160px at inline-end (the CTA measure; shrinks with the text column below 360px, never below 120px), radius `--bz-radius-md`; price side left empty | 44px = 44px |
| Remove/wishlist action 44px | Nothing — actions are not previewed | — |
| Row total | 12 + 40 + 18 + 18 + 44 + 12 | 144px min-height |

Inside a drawer or panel the host composition that strips real-row
chrome strips skeleton chrome identically (divider-separated, no
own border/radius); the component renders its chrome and the host
pattern owns the composition, exactly as for the real row.

### 4.4 Reserved-row kinds: `review`, `seller`, `order`, `option`

These follow the cards-surfaces section 5 reserved rows. Feed
variants skeleton only the reserved rows plus two body bars; free
body height is never guessed beyond those two bars.

| Kind | Chrome | Blocks (exact) |
|---|---|---|
| `review` | Padding 16px, radius `--bz-radius-lg`, border `--bz-border` | Header track 40px: avatar disc 40px `--bz-radius-round` plus name bar height 13px width 36% centred in track. Star row 20px: bar height 12px width 44% centred. Body: two bars height 13px, widths 96% and 78%, gap 9px. Variant line 18px reserved: bar height 11px width 30% centred. Helpful row 44px: block height 44px width 132px radius `--bz-radius-pill` at inline-start. No photo-strip blocks (photos are data; a strip of grey squares claims photos exist), no verified chip, no seller-response block |
| `seller` | Padding 16px, radius `--bz-radius-lg`, border `--bz-border` | Header track 48px: logo tile 48px square radius `--bz-radius-md` plus name bar height 15px width 52% centred. Metric strip: one inset block height 76px full width radius `--bz-radius-md`, **not** divided into three metric columns — column dividers would claim metrics exist. Actions row 44px: two blocks height 44px, widths 48% and 48%, gap 4%, radius `--bz-radius-md`. No verification chip |
| `order` | Padding 16px, radius `--bz-radius-lg`, border `--bz-border` | Header track 24px: bar height 14px width 44% centred; no status chip block. Date line 18px: bar height 11px width 34% centred. Thumb strip 56px: host-declared count via `lines` is **not** reused; exactly 3 blocks 56px square radius `--bz-radius-sm` gap 8px (a neutral strip measure, not an item count claim — the strip box is reserved, the count is not asserted; see conflict C6). Total row 24px: bar height 16px width 38% at inline-end, centred. Actions row 44px: two blocks height 44px widths 48%/48% gap 4% |
| `option` | Padding 16px, radius `--bz-radius-lg`, border `--bz-border-strong` (selectable boundary) | Radio disc 20px `--bz-radius-round` at inline-start, vertically centred to first line. Name bar height 14px width 56%. Detail bar height 12px width 78%, gap 8px below name bar. Min-height 76px. No check badge, no fee/total bars at inline-end (amounts are never previewed), no selected wash, no icon tile glyph — the tile, where the real option has one, is a plain 40px block radius `--bz-radius-md` |

### 4.5 `kind="line"` and `kind="text"` — panel-internal placeholders

The legacy `line` and `text` variants survive as kinds for
panel-internal loading (account rows, summary lines, description
paragraphs) where the surrounding panel chrome already exists.
They carry no card chrome of their own: no border, no surface, no
padding beyond what the host panel gives the real content.

| Kind | Geometry |
|---|---|
| `line` | Row height 56px (account-row measure): leading disc 40px `--bz-radius-round`, gap 12px, then `lines` bars height 13px, gap 9px, widths from the fixed sequence 88%, 64%, 76%, 52% by index. Vertically centred in the 56px row. Inside a list, rows separate by the panel's inset divider, drawn by the host pattern, not the skeleton |
| `text` | `lines` bars height 14px, gap 10px (24px line pitch, the body line-height), widths from the fixed sequence 96%, 92%, 88%, 64%, 94%, 78%, 90%, 58% by index, radius `--bz-radius-xs`. Last bar is the shortest in the sequence position the host chose; the component does not shorten it further |

`lines` is required for both kinds, integer 1 to 8. There is no
default line count: the host states how many lines the layout
reserves, or the component renders nothing (section 10). The legacy
clamp-to-range behaviour is removed; `lines="0"`, `lines="9"`, and
non-integer values render nothing rather than a corrected guess.

### 4.6 Plain-chrome variant

Where a skeleton sits inside an already-bordered panel (checkout
section, account panel), the host sets `chrome="plain"`: the
skeleton drops its own border and surface and keeps only blocks at
the same geometry, so the panel reads as one surface loading, not
cards inside a card. `chrome="card"` is the mechanical default;
`chrome="plain"` is the only other value; any other value renders
nothing. Plain chrome never changes block sizes, tracks, or total
height — only the outer border/surface paint. This is the Phase 1
"plain chrome variant" for skeleton-card, made explicit.

## 5. `bz-spinner`

### 5.1 Glyph and sizes

The glyph is the `spinner-arc` icon key and nothing else: a single
270-degree arc, aperture top-left, no track circle, no arrowhead,
no second tone. It rotates `rotate(0deg)` to `rotate(360deg)`,
period `--bz-period-spinner` (900ms), `--bz-ease-linear`, infinite,
transform only. The arc never pulses, grows, changes colour, or
changes aperture. RTL: keep — clockwise is physical, the arc never
mirrors. Stroke is the icon system's 1.8 at the 24 viewBox, scaled
with the box; no size gets a redrawn stroke.

| `size` | Box | Used for |
|---|---|---|
| `sm` | 16px | Inline marker beside range/status text (pagination pattern), table-cell wait |
| `card` | 18px | In-card action slot (cards-surfaces loading row) |
| `md` | 20px | Pending-button icon slot, section-level wait. Mechanical default |
| `lg` | 24px | Region-level wait with label below or beside |
| `xl` | 32px | Full-page or sheet-level wait, label below, centred |

No other sizes. A spinner larger than 32px is theatre; a page wait
is carried by words and the escape, not by a bigger arc. The
spinner is never a touch target and never focusable.

### 5.2 Colour

`currentColor` throughout. Standalone labelled form: arc and label
in `--bz-primary-text` on light surfaces (the info treatment —
primary-soft plus icon plus kind word family; a wait is information,
not a warning). Inside a pending primary button the arc inherits
`--bz-on-primary`; inside a secondary/ghost button it inherits the
label colour. Sale, success, warning, danger, and marigold tokens
are banned on a spinner: waiting is not a discount, a success, or
an alarm. On `--bz-surface-inset` wells the arc uses
`--bz-primary-text` and must meet 3:1 non-text against the well in
both themes (acceptance SL-09); if the seat-85 matrix fails that
pair, the well token changes, not the arc.

### 5.3 Label law: never the only signal

Exactly one of two forms, enforced by rendering nothing otherwise:

- **Labelled form:** `label` attribute carries the specific work
  text. Visible label beside the arc (gap 8px, 14px/20px weight
  500; `lg`/`xl` may stack label below, gap 12px, centred). The
  component root carries `role="status"` and an accessible name
  equal to the visible label; the arc itself is `aria-hidden`.
- **Decorative form:** `decorative` boolean present, no `label`.
  Whole component `aria-hidden="true"`. Only legal where adjacent
  visible text already names the wait: pending-button label,
  region status row, pagination range line. The showcase validator
  flags a decorative spinner fixture with no adjacent text node.

Both present, or neither, renders nothing. A spinner with a generic
label ("Loading") is legal only inside the quiet-to-1000ms window;
by 1000ms the host label must be specific (section 2). The
component does not upgrade generic copy by itself — it has no
knowledge to upgrade it with.

### 5.4 Relationship to pending buttons

Buttons keep their replicated pending pattern (buttons section
6.4): reserved 20px icon slot from first render, label/width/amount
preserved, width locked to resting measure, `aria-disabled` plus
`aria-busy`, duplicate lock without focus loss, cursor `progress`,
no opacity dimming. The slot's glyph is `spinner-arc` at 20px,
decorative form, whether the host composes `bz-spinner` into the
slot or the button replicates the arc inline; the geometry, period,
and static reduced form are identical either way (conflict C7 on
period: 900ms token wins over the buttons seat's 0.8s). Still-
working suffix may be appended by the host after 3000ms by widening,
never by replacing the amount. A region never wraps a single
pending button to add a second spinner.

### 5.5 Pause and static forms

Offscreen and hidden-document pause exactly as shimmer (section
3.4); a spinner nobody can see burns no frames. Reduced motion:
static arc at the authored orientation, aperture top-left, beside
the label text, which is therefore mandatory visible text in the
labelled form and mandatory adjacent text in the decorative form.
No pulsing-opacity substitute in any mode. Data-saver L1/L2 keeps
rotation (one composited transform is cheaper than the layout it
replaces) unless reduced motion also applies; if a region shows
skeleton, no spinner shows for the same wait, so the one-infinite-
animation budget holds.

## 6. `bz-progress`

### 6.1 Determinate honesty

`bz-progress` has **no indeterminate mode**. There is no sliding
bar, no bouncing segment, no estimated percent, no eased approach
toward a guessed value, and no holding at 90%. The fill length is
the exact fraction `value / max` from host-supplied integers that
change only when real work completes: bytes acknowledged by the
server, steps confirmed, parcels packed. If the host cannot state
both numbers truthfully, it uses spinner or skeleton. Rendering
nothing on absent/invalid input (section 10) is the enforcement:
a progress bar that appears without data is impossible by
construction.

Banned derivations, each a validator or review failure:

- Percent computed from elapsed time, request count guesses, or
  animation progress.
- `value` advanced by a timer between real events ("creep").
- Fill minimum sliver: at `value="0"` the fill is exactly 0 wide.
  A visible sliver at zero claims work done that is not done
  (free-delivery-progress C3 precedent).
- Percent text rounded up to 100 before `value` equals `max`, or
  shown as 0 while `value` is above 0. Percent, where shown, is
  floored, and 100 appears only at completion.
- Value decreasing within one wait without the host resetting the
  component to a new wait (a corrected denominator is a new wait:
  host remounts or resets `state` through idle; the bar never
  visibly runs backwards mid-wait, which reads as lost work).

### 6.2 Geometry and typography

| Element | Value |
|---|---|
| Label row | Label 14px/20px weight 600 `--bz-text` at inline-start; fraction text 13px weight 600 tabular `--bz-text-muted` at inline-end; row min-height 20px; gap 8px between label and fraction, label truncates with ellipsis only after fraction is fully laid out (fraction never truncates) |
| Label-to-track gap | 8px |
| Track | Height 8px, radius `--bz-radius-pill`, background `--bz-surface-inset`, 1px inset ring `--bz-border` so an empty track is visible on every surface tier |
| Fill | `--bz-primary`, full track height, clipped to track radius, anchored inline-start; length by `transform: scaleX(fraction)` with transform-origin at the inline-start edge (right in RTL). Width is never animated |
| Track-to-note gap | 8px, where a host `note` line exists |
| Note line | 13px/18px `--bz-text-muted`, amounts inside it weight 600 `--bz-text`. Wraps, never truncates |
| Container | No own card chrome; the host panel/region provides surface. Min inline size 160px; below that the host must not place it (fraction and label cannot both stay honest) |

Value changes transition `scaleX` at `--bz-duration-3` (240ms),
`--bz-ease-standard` (motion section 6.13). During the transition
the fraction text and `aria-valuenow` already state the true new
value; the bar is redundant encoding and may lag by one transition,
the numbers never do. Reduced motion: fill jumps instantly to the
exact fraction.

### 6.3 Fraction text and units

`unit` is a closed enum naming what the integers count:
`count` ("3 of 8"), `steps` ("Step 3 of 8" via template), `bytes`
(host-formatted sizes in the fraction template), `percent` (host
supplies value and max already as a true percent pair, for example
acknowledged upload percent from the transport; max must be 100).
Money is deliberately absent: taka thresholds belong to
`bz-free-delivery-progress` with its poisha model, basis lines, and
qualification cross-checks; a generic bar must not become a second,
weaker money surface. Percent text beside the fraction is shown
only when `show-percent` is present, floored per section 6.1, and
never instead of the fraction — "42%" alone hides the denominator
the honesty law requires.

### 6.4 States

| State | Trigger | Rendering |
|---|---|---|
| In progress | `0 <= value < max` | Label, fraction, fill at exact fraction. No icon |
| Zero | `value="0"`, valid max | Empty track with visible ring, fraction "0 of N". Honest zero is shown, not hidden |
| Complete | `value` equals `max` | Fill full; `check-disc` icon 16px in `--bz-success-text` before the label; label replaced by host `complete-label` if supplied, else label held; fraction held at "N of N". Completion is host-confirmed by setting the values; the component never completes itself on a timer |
| Invalid / absent | Any required field absent, non-integer, `max <= 0`, `value < 0`, `value > max`, unknown unit | Renders nothing. No clamp, no correction, no empty track implying a bar exists |
| Stalled | Host knows work stopped | Not a component state. Host moves the region to error/unknown or updates the note line with the stall fact and time; the bar holds its true fraction and does not pulse, grey out, or animate |

Fill colour does not escalate, lighten, or switch to success as
the fraction nears or reaches completion; the check icon plus words
carry completion, colour is never the only signal and never a
reward gradient (free-delivery-progress precedent).


## 7. `bz-loading-region`

### 7.1 Purpose and anatomy

The region is the contract owner for a wait: it holds the busy
container, the status row, the escalation clock, the escape, and
the error/unknown presentation, so host pages compose one honest
wait instead of re-inventing thresholds per surface. It renders no
card chrome of its own; the host section provides surface, heading,
and padding.

```text
+----------------------------------------------------------+
| status row 20px (reserved by host pattern, section 7.2)  |
| [spinner-arc 20] Specific label text        [escape]     |
+----------------------------------------------------------+
| content slot (aria-busy container)                       |
|   first-load: skeleton slot content, aria-hidden         |
|   refresh: previous content, held and labelled           |
|   commit: summary held, controls locked                  |
+----------------------------------------------------------+
| long-wait panel (8000ms, replaces status row content)    |
| [clock 20] Heading                                       |
| One sentence naming what is unknown.  [Escape button]    |
+----------------------------------------------------------+
```

Named slots only: `content` (the real content, always slotted by
the host, present before, during, and after the wait), `skeleton`
(first-load placeholder composition), `error` (host error/unknown
panel content, section 7.5). Unnamed/default slot content is a
host defect; the component renders named slots only. The status
row, escape control, and long-wait panel are component-rendered
from attributes so timing and copy discipline cannot drift per
host.

### 7.2 Status row and reserved geometry

Status row height 20px, spinner slot 20px reserved from the moment
pending is declared (so the 400ms reveal moves nothing), gap 8px,
label 14px/20px weight 500 `--bz-text`, still-working suffix in
`--bz-text-muted` after the label, escape text-button at inline-end
min-height 44px hit area with 20px visual row (padding-block
12px, margin-block -12px, so the row measure holds). The host
pattern reserves the 20px row in its section layout whenever the
section can enter pending; a region that inserts the row only at
400ms and shifts content is a host defect the acceptance checks
measure (SL-05). Where the host genuinely cannot reserve (overlay
refresh on a results grid), `status="overlay"` renders the status
as a solid pill — `--bz-surface-overlay`, 1px `--bz-border`,
radius `--bz-radius-pill`, padding 8px 12px, shadow overlay tier —
anchored top-inline-end of the region with 12px inset, above
content, never over a focusable control's ring. No `backdrop-filter`
in either form; the pill is solid.

### 7.3 Kinds: first-load, refresh, commit

| `kind` | Content during pending | Indicator | Escape meaning |
|---|---|---|---|
| `first-load` | Skeleton slot shown from 400ms; before 400ms the reserved geometry is blank. Content slot hidden but present in DOM order after the skeleton slot | Skeleton, or spinner where layout is unpredictable (host chooses by slotting skeleton or not; no skeleton slot means spinner form) | Cancel/back to previous surface; abandoning loses nothing |
| `refresh` | Previous content held fully visible, no dimming, no skeleton over it; controls that would conflict with the refresh are locked with `aria-disabled`; status label names the update ("Updating prices") and, past 3000ms, that shown values are the previous ones | Spinner in status row only | Cancel keeps previous content as the settled state; the label then states values are as of the last successful load, host-supplied time |
| `commit` | Order/payment summary held; every commit control locked (pending-button pattern on the primary); no skeleton ever — the user is looking at what they committed to | Spinner in status row plus pending-button arc | No cancel that implies rollback. Escape before deadline is absent or "back" only where the host guarantees nothing was submitted; after deadline, check-status only (section 7.5) |

`kind` is required; absent or invalid renders nothing. A region
whose kind changes mid-wait is remounted by the host as a new wait;
the clock does not carry across kinds.

### 7.4 Escape contract

The escape is declared, not improvised: `escape-kind` closed enum
`cancel` / `back` / `retry` / `check-status` / `none`, plus
`escape-label` host text naming the destination or action
("Cancel and keep browsing", "Check order status"). Rules:

- `escape-kind` absent means `none` only for `kind="commit"`
  before deadline; for first-load and refresh, absent escape-kind
  is invalid and renders nothing — a read wait without a way out
  past 3000ms violates section 0.2, so the host must declare one.
  `escape-kind="none"` on a read region is likewise invalid.
- Escape becomes visible at 3000ms (section 2), except
  `check-status`, which appears only in unknown state. Before
  3000ms the escape is not rendered (not merely hidden), so it is
  not focusable or announced early.
- Activating escape emits `bz-loading-escape` with the kind in the
  detail and does nothing else. The host performs navigation,
  abort, or status check and then sets the region state. The
  region never navigates, aborts a request, or clears content by
  itself.
- Escape is a real button, 44px hit area, visible focus ring
  (double ring, `--bz-focus-inner` plus `--bz-focus-ring`), label
  never truncated, wraps to two lines before shrinking. In the
  long-wait panel it promotes to a secondary button, min-height
  44px, padding-inline 16px, radius `--bz-radius-md`.
- Retry is not an escape from pending; it is the primary action of
  the error state (section 7.5). `escape-kind="retry"` is legal
  only where retrying is idempotent and the host states so in the
  label ("Try loading again"); it is banned on commit regions.

### 7.5 Error and unknown states

The host sets `state="error"` or `state="unknown"` with slotted
panel content; the region provides the frame, icon, announcement,
and focus behaviour so every surface fails the same honest way.

| | `error` (known failure) | `unknown` (outcome not known) |
|---|---|---|
| Legal for | Reads; commits the host has confirmed did not happen, with money state stated in copy | Commits past deadline or with a lost response, where the host cannot confirm |
| Icon | `error-cross` 20px `--bz-danger-text` | `warning-triangle` 20px `--bz-warning-text` |
| Heading | Host text naming what failed ("Could not load results") | Host text naming the uncertainty ("We do not know if your order was placed") |
| Body | One sentence: effect on data/money, then next action. Previous content, where it exists, stays visible below the panel and is named as unchanged | One sentence stating money state exactly: not charged, charged with refund path, or unknown with do-not-pay-again. Copy that implies non-charge without host confirmation is banned |
| Primary action | Retry (`refresh` icon 18px, secondary button 44px) emitting `bz-loading-retry`; host re-enters pending | Check-status (primary button 44px) emitting `bz-loading-check-status`; blind retry of the same commit is not offered |
| Secondary | Escape/back where declared | Back to a safe surface that does not re-submit |
| Announcement | Assertive once if the user is waiting on this region and focus is inside it; otherwise polite. Toast never carries this error | Assertive once. The user must not wander into paying twice |
| Focus | If focus was inside content the error replaced, focus moves to the panel heading (`tabindex="-1"`); if focus was on the escape or outside, it does not move | Same rule; check-status is next in tab order after the heading |

Error and unknown panels: padding 16px, radius `--bz-radius-lg`,
border 1px `--bz-border`, background `--bz-surface`, icon-to-text
gap 12px, heading 15px/22px weight 600 `--bz-text`, body 14px/20px
`--bz-text`, action row gap 12px margin-block-start 12px. No
danger-tint or warning-tint full-panel wash: tint plus icon plus
words is the banner treatment; a full wash at panel size spends
semantic colour the card budget cannot afford and reads as alarm
theatre. The icon and heading carry the kind.

### 7.6 Resolved and idle

`state="idle"` (or the attribute absent after a wait) renders the
content slot only: no status row, no busy attribute, no reserved
spinner slot. Resolution from pending is an instant cut — skeleton
or spinner removed, content shown, `aria-busy` removed — in the
same frame the host sets the state. If the host supplies
`resolved-label`, the status region announces it once, polite
("12 results loaded", "Prices updated"); without it, resolution is
silent and the content speaks for itself. The region never
announces counts, amounts, or outcomes the host did not supply in
that label.

Optimistic presentation is outside this component: low-risk
reversible actions (wishlist toggle, helpful vote) may paint their
result before confirmation under their own specs, but a loading
region never paints unconfirmed content as resolved, and payment,
order, OTP, coupon amount, delivery charge, and stock are never
optimistic anywhere in the library.

## 8. Accessibility contract

- **One busy container.** `aria-busy="true"` sits on the region's
  content container only, for exactly the pending duration. Never
  per skeleton card, never on the status row, never nested. It is
  removed in the same frame content or error lands.
- **Status outside the busy container.** The live region
  (`role="status"`, `aria-live="polite"`) is a sibling of the busy
  container, rendered once at mount, mutated in place, never inside
  a re-rendered subtree. Assertive announcements (error/unknown,
  section 7.5) use a second stable region; a component has at most
  one polite and one assertive region.
- **Skeletons are silent.** Every skeleton card is `aria-hidden`,
  contains no focusable or interactive descendant, and contributes
  no accessible name. A screen reader user hears the specific label
  at 1000ms and the resolution or error — the same information
  timeline as the visual escalation, minus decoration.
- **Announcement schedule.** Nothing before 1000ms; specific label
  once at 1000ms; still-working once at 3000ms; long-wait heading
  once at 8000ms; error/unknown per section 7.5; resolved label
  once if supplied. Repeat announcements use clear-then-set so
  identical consecutive labels still announce. Progress value
  changes are **not** announced per increment; the progressbar
  semantics carry the value for on-demand reading, and completion
  announces via the resolved label or complete label once.
- **Progressbar semantics.** `role="progressbar"` on the track,
  `aria-valuemin="0"`, `aria-valuemax` equal to `max`,
  `aria-valuenow` equal to `value`, `aria-valuetext` the whole
  fraction template ("3 of 8 parcels packed"), `aria-label` equal
  to the visible label. Value attributes update in the same frame
  as the fraction text, ahead of the fill transition.
- **Spinner semantics.** Labelled form `role="status"` with name
  equal to visible text; decorative form `aria-hidden`. A spinner
  inside a region is always decorative — the region status row is
  the announcement, and double announcement is a defect.
- **Focus preservation.** Entering pending never moves focus.
  Locking a focused control uses `aria-disabled`, never native
  `disabled` on the focused element. Escape and retry are ordinary
  buttons in DOM order after the status label. Resolving never
  steals focus to new content; the user tabs into it naturally.
  The only focus move in this spec is section 7.5's
  replaced-content rule.
- **Keyboard.** No component here adds a keyboard pattern beyond
  native button activation (Enter/Space) on escape, retry, and
  check-status. Skeleton, spinner, and progress are not in the tab
  order. Escape key handling belongs to overlays, not regions; a
  region never captures Escape.
- **Names.** Accessible names equal visible text (label-in-name).
  No `aria-label` duplicates or contradicts visible copy. Icon
  glyphs are always `aria-hidden` beside their word.
- **Zoom and text scaling.** At 200% text zoom the status row wraps
  to two lines (label wraps, escape moves below at inline-start,
  hit area stays 44px), progress label and fraction stack, skeleton
  tracks grow as minimums with the real card's tracks, and no
  status, escape, or fraction text is clipped or ellipsised away.
  Bangla line-heights apply per section 9.

## 9. Bangla, numerals, and RTL

- All status, still-working, long-wait, escape, error, and unknown
  copy is host-supplied whole templates with named placeholders
  (section 10.4); the library ships English and Bangla catalog
  defaults for the mechanical strings only (still-working suffix,
  long-wait heading frame), and a host template replaces the whole
  string, never a fragment. Bangla defaults are designed against a
  320px viewport; if a label does not fit, the copy is shortened,
  never the size below the floors in section 8.
- Type: status and label text uses the body roles with Bangla
  line-height (1.65 body, 1.55 label) via the typography spec's
  `:lang(bn)` rules; fixed row heights in this spec are minimums
  under Bangla, and skeleton tracks grow with the real card's
  tracks so swap shift stays 0. Letter-spacing is zero and no
  uppercase transform applies to any string that can contain
  Bangla.
- Numerals: fraction counts and percents in prose follow the
  typography ruling — Bengali numerals for prose counts, Latin for
  IDs and codes. A fraction is a prose count ("৩ এর মধ্যে ৮" via
  template), tabular in either script so increments do not shift
  the row. Order IDs or reference codes inside error copy stay
  Latin, bidi-isolated.
- RTL: logical properties everywhere. Skeleton bars align
  inline-start; the sheen sweep travels in reading direction
  (mirrored gradient and translate sign); progress fill anchors
  inline-start with transform-origin at the inline-start edge;
  status row escape sits inline-end; long-wait panel icon leads
  inline-start. `spinner-arc`, `check-disc`, `warning-triangle`,
  `error-cross`, `info-circle`, and `clock` never flip; `refresh`
  follows its registry value. No physical `left`/`right` in any
  component CSS; the validator greps for it.
- Mixed-direction labels (Bangla sentence containing a Latin
  product name or ID) use bidi isolation on the inserted value;
  the template placeholder contract requires hosts to pass values
  raw and the component isolates them, so punctuation never jumps
  sides.

## 10. API (Phase 1 grammar)

### 10.1 Grammar compliance

Closed attribute types only (string, boolean presence-only, enum,
int), one copied parser per type. Invalid renders nothing, never a
corrected value, never 0, never a default choice. No data defaults:
every data-bearing attribute below is required unless marked
mechanical. Every attribute has a camelCase property with
pre-upgrade property capture. State is controlled: components
reflect host-set state and emit intent events; they never mutate
their own state attributes. Named slots only. No form association
(none of the four is a form control). Breaking-release migration
from the legacy skeleton API is tabled in section 13; no alias
shims inside components.

### 10.2 `bz-skeleton-card` attributes

| Attribute | Type | Required | Invalid/absent |
|---|---|---|---|
| `kind` | enum `product` / `list-row` / `review` / `seller` / `order` / `option` / `line` / `text` | Yes | Renders nothing. No default kind: a default shape would claim a layout the host did not declare |
| `lines` | int 1–8 | Only for `line`/`text`; banned on other kinds | Absent where required, out of range, non-integer, or present on a card kind: renders nothing |
| `chrome` | enum `card` / `plain` | No, mechanical default `card` | Other value renders nothing |
| `motion` | enum `auto` / `reduce` | No, mechanical default `auto` | Other value (including `full`, which does not exist) renders nothing |

Properties: `kind`, `lines`, `chrome`, `motion`. Events: none.
Slots: none. The card is pure presentation; a host that needs to
know a skeleton mounted already knows, because it mounted it.

### 10.3 `bz-spinner` attributes

| Attribute | Type | Required | Invalid/absent |
|---|---|---|---|
| `label` | string, non-empty after trim | Exactly one of `label` / `decorative` | Both or neither renders nothing |
| `decorative` | boolean presence-only | Exactly one of `label` / `decorative` | `decorative="false"` is present, therefore decorative form; hosts remove the attribute to unset |
| `size` | enum `sm` / `card` / `md` / `lg` / `xl` | No, mechanical default `md` | Other value renders nothing |
| `motion` | enum `auto` / `reduce` | No, default `auto` | Other value renders nothing |

Properties: `label`, `decorative`, `size`, `motion`. Events: none.
Slots: none; the label is text, never slotted markup, so it stays
announceable verbatim.

### 10.4 `bz-progress` attributes

| Attribute | Type | Required | Invalid/absent |
|---|---|---|---|
| `value` | int, `0 <= value <= max` | Yes | Renders nothing; never clamped |
| `max` | int, `max > 0`; `max` must be 100 when `unit="percent"` | Yes | Renders nothing |
| `label` | string, non-empty | Yes | Renders nothing; an unlabelled bar is a claim without a subject |
| `unit` | enum `count` / `steps` / `bytes` / `percent` | Yes | Renders nothing. No money unit (section 6.3) |
| `note` | string | No | Absent renders no note line and no reserved gap |
| `complete-label` | string | No | Absent holds `label` at completion |
| `show-percent` | boolean presence-only | No | Absent shows fraction only |
| `motion` | enum `auto` / `reduce` | No, default `auto` | Other value renders nothing |

Properties: `value`, `max`, `label`, `unit`, `note`,
`completeLabel`, `showPercent`, `motion`. Events: none —
completion is the host setting `value` to `max`; a component-fired
"complete" event would let hosts treat animation as confirmation.

Fraction templates are whole-string catalog entries with `{value}`,
`{max}`, and `{percent}` placeholders, host-overridable as whole
templates: `count` "{value} of {max}", `steps` "Step {value} of
{max}", `bytes` "{value} of {max}" with host-formatted size strings
passed via `value-text`/`max-text` string attributes (required
when `unit="bytes"`, banned otherwise; the integers still drive
the fill and aria values), `percent` "{percent}%" with the floored
percent. Bangla catalog entries ship for `count` and `steps`;
`bytes` sizes are host-formatted in the host's locale.

### 10.5 `bz-loading-region` attributes

| Attribute | Type | Required | Invalid/absent |
|---|---|---|---|
| `kind` | enum `first-load` / `refresh` / `commit` | Yes | Renders nothing |
| `state` | enum `idle` / `pending` / `error` / `unknown` | No, mechanical default `idle` | Other value renders nothing |
| `label` | string, specific work text | Required when `state="pending"` | Pending without a label renders nothing; a silent wait is not a state this library offers |
| `escape-kind` | enum `cancel` / `back` / `retry` / `check-status` / `none` | Required for first-load/refresh; optional for commit (absent means `none` pre-deadline) | Section 7.4 legality violations render nothing |
| `escape-label` | string | Required when `escape-kind` is not `none` | Renders nothing |
| `status` | enum `row` / `overlay` | No, mechanical default `row` | Other value renders nothing |
| `timeout-ms` | int 3000–60000 | No, mechanical default 10000; commit hosts must set explicitly (validator) | Out of range renders nothing |
| `resolved-label` | string | No | Absent resolves silently |
| `motion` | enum `auto` / `reduce` | No, default `auto` | Other value renders nothing |

Properties mirror attributes in camelCase (`escapeKind`,
`escapeLabel`, `timeoutMs`, `resolvedLabel`, and the rest).
Slots: `content`, `skeleton`, `error` (named only, section 7.1).
The `skeleton` slot is legal only for `kind="first-load"`; slotting
skeleton content into refresh or commit is a host defect the
validator flags, and the component does not render that slot in
those kinds.

### 10.6 Events

Grammar `bz-entity-verb`, literal names, `bubbles` and `composed`,
no-op suppression (an event fires once per user activation or once
per deadline, never per render). None are cancelable: the host
cannot veto the user's escape intent, it can only respond to it.

| Event | Fired when | Detail |
|---|---|---|
| `bz-loading-escape` | Escape button activated | `{ kind, escapeKind }` — region kind and declared escape kind, unlocalised |
| `bz-loading-retry` | Retry activated in error state | `{ kind }` |
| `bz-loading-check-status` | Check-status activated in unknown state | `{ kind }` |
| `bz-loading-timeout` | Deadline reached while still pending, once per wait | `{ kind, timeoutMs, elapsedMs }` — elapsed measured, never estimated |

No event carries label text, amounts, or user data. Hosts must not
log event detail beyond kind and timing; there is nothing sensitive
to leak by construction.

### 10.7 Strings catalog (mechanical defaults)

Host templates replace whole strings. Placeholders in braces are
isolated values (section 9).

| Key | English default | Bangla default |
|---|---|---|
| `stillWorking` | "— still working" (suffix after host label) | "— এখনও চলছে" |
| `longWaitHeading` | "This is taking longer than expected" | "প্রত্যাশার চেয়ে বেশি সময় লাগছে" |
| `longWaitBody` | "Your request has not finished yet. You can keep waiting or use the option below." | "আপনার অনুরোধ এখনও শেষ হয়নি। অপেক্ষা করতে পারেন অথবা নিচের বিকল্পটি ব্যবহার করতে পারেন।" |
| `retry` | "Try again" | "আবার চেষ্টা করুন" |
| `checkStatus` | "Check status" | "অবস্থা দেখুন" |

Commit long-wait body is never the generic default: the host must
supply copy naming the money state, and the validator flags a
commit fixture using the generic body (section 7.5 honesty).


## 11. Dark, forced-colors, reduced motion, low-end

### 11.1 Dark theme

Token names only; canonical values from the colour specs. Skeleton
blocks `--bz-surface-inset` on `--bz-surface`, sheen band
`--bz-surface-muted` — in dark the inset sits below the card on the
lightness ladder and the muted band sits above it, so blocks read
as recessed and the sweep reads as light passing over, with no
skeleton-specific token and no glow. Border `--bz-border` (strong
for option kind). Spinner arc `--bz-primary-text` standalone,
inheriting on-primary inside primary buttons. Progress track
`--bz-surface-inset` with `--bz-border` ring, fill `--bz-primary`;
fill-against-track must meet 3:1 non-text in dark as in light, or
the track token changes at seat 85, not the fill. Status pill
overlay uses `--bz-surface-overlay` (highest dark tier) so it
separates from content by lightness, shadow as aid only. Error and
unknown icons use `--bz-danger-text` / `--bz-warning-text`, which
are the dark-validated text roles, never the fill roles as text.
Standalone dark precedence and the Light/Dark/System toggle follow
the colour-dark spec; no component here reads a theme attribute.

### 11.2 Forced-colors

Closed system-colour vocabulary from focus-forced-colors section
7.2; `forced-color-adjust: none` is banned on all four components.

| Element | Forced-colors rendering |
|---|---|
| Skeleton card | Background `Canvas`, border 1px solid `ButtonBorder`, radius held |
| Skeleton blocks | Background `Canvas`, 1px dashed `GrayText` outline at offset -1px (inside the block box, so geometry is unchanged), animation none. Dashed here means "not real content" in the forced-colors vocabulary; the divider-law dashed reservation yields to the closed forced-colors system (conflict C8) |
| Sheen overlay | Removed; no gradient survives |
| Spinner arc | Stroke `CanvasText`; label `CanvasText`. Inside a primary button, arc and label take `ButtonText` on `ButtonFace` |
| Progress track | Background `Canvas`, border 1px solid `CanvasText` |
| Progress fill | `Highlight`; fraction text `CanvasText` always present, so value never depends on fill visibility |
| Status row / pill | Text `CanvasText`; pill background `Canvas`, border 1px solid `CanvasText` |
| Escape / retry / check-status | `ButtonFace` / `ButtonText` / `ButtonBorder`; focus outline 3px solid `Highlight`, offset 2px |
| Error / unknown panel | Background `Canvas`, border 1px solid `CanvasText`, icon `CanvasText` (shape carries kind), heading and body `CanvasText` |
| Complete check | `check-disc` glyph in `CanvasText` beside the complete label words |

Busy semantics, announcement schedule, and timing are identical;
forced-colors changes paint only.

### 11.3 Reduced motion

Dual trigger, parity enforced: `@media (prefers-reduced-motion:
reduce)` inside shadow DOM and `:host([motion="reduce"])`, with
identical declaration sets. `motion` accepts `auto` / `reduce`
only; nothing countermands an OS reduce setting. Canonical reset:
duration tokens collapse to 0ms and transitions/animations are
removed; the static presentations below are correct with no
animation applied, because animation is layered on, never
load-bearing.

| Pattern | Full motion | Reduced |
|---|---|---|
| Skeleton shimmer | Overlay sweep, 1400ms linear, phase-locked | Flat static blocks, no overlay, no gradient stripe |
| Spinner | Rotation, 900ms linear | Static arc, aperture top-left, plus mandatory visible/adjacent status text. No pulse substitute |
| Progress fill | `scaleX` transition 240ms standard ease | Instant jump to exact fraction |
| Skeleton-to-content swap | Instant cut | Instant cut (identical) |
| Status text escalation | 400/1000/3000/8000ms schedule | Identical schedule; text is information |
| Long-wait panel | Instant appearance at 8000ms | Identical |
| Escape promotion | Instant at 3000ms / long-wait | Identical |

End-state parity: identical geometry, focus, labels, busy
semantics, and action availability at every clock threshold in
both modes. The showcase System/Reduce toggle exercises all four
components; a reduced fixture showing a rotating arc, a sheen
band, or a missing still-working text at 3000ms fails.

### 11.4 Low-end and data-saver ladder

Degradation removes cost, never access or honesty: thresholds,
labels, escape, error/unknown copy, and fractions are identical at
every level. L1 (frugal / `data-bz-perf="low"`): skeleton static
(no sheen), spinner rotation kept, progress transition kept (one
transform). L2 (data saver): same as L1 for these components; the
host additionally stops speculative prefetch that would create
waits in the first place. L3 (offline): a region must not enter
pending for a request that cannot start; host renders the offline
error state directly with queued-safe-action copy where the action
is queueable, and order/payment state "not placed" — never a
spinner pretending a queued commit is in flight. One infinite
animation per viewport holds at every level: shimmer phase group
counts as one, visible spinners count individually, offscreen
animations are paused and do not count.

## 12. Mobile and desktop

Container queries own layout; viewport width is never sniffed by
these components. Host grid columns (2/3/4/5/6), gaps (12px mobile,
16px at and above the 720px results container), and rail behaviour
are the host pattern's contract; skeleton cards occupy the same
cells as real cards at every column count.

| Context | Behaviour |
|---|---|
| 320px phone, 2-column grid | Compact or standard skeleton per card container width (section 4); status row label wraps, escape hit area 44px; progress min inline 160px respected by host placement |
| 360–430px phone | Standard product skeleton (body 204px) in 2-column grids; list-row media 72px below 360px container, 88px above |
| Tablet / desktop grid | Same skeletons, more columns; skeleton count still equals requested page size, not viewport fill |
| Rail (horizontal scroll) | Compact skeleton where the rail card is compact; sheen phase-locked across the rail; offscreen rail cards paused; rail scroll-padding identical to real-card rail |
| Drawer / sheet | `chrome="plain"` skeletons inside panel chrome; status row inside sheet padding; escape never under the sheet's close control; long-wait panel full sheet width |
| Checkout summary column | Commit region with held summary; status row above the place-order bar, never inside it; bar geometry frozen during pending |
| Desktop hover | No hover treatment on skeleton, spinner, or progress. Escape/retry/check-status hover is border/paint only under `@media (hover: hover) and (pointer: fine)`, instant under reduced motion |

Touch targets: escape, retry, and check-status are 44px minimum in
every context, including the inline status-row escape (hit area
construction in section 7.2). Skeleton, spinner, and progress have
no targets and must not intercept taps meant for content beneath an
overlay status pill; the pill itself is non-interactive except its
escape button.

## 13. Migration from the legacy skeleton-card

Breaking release, no alias shims. The legacy component
(`variant` defaulting to product, `lines` clamped 1–8, 4:3 media,
per-card `role="status"`, background-position shimmer) is replaced
wholesale.

| Legacy | New | Why |
|---|---|---|
| `variant="product"` (default) | `kind="product"`, required, no default | A default shape claims an undeclared layout |
| `variant="line"` / `"text"` | `kind="line"` / `"text"`, `lines` required | Line count is reserved-layout data, not a guess |
| `lines` clamped to 1–8, variant-dependent default | Int 1–8, invalid renders nothing | Phase 1 grammar: never a corrected value |
| Media `aspect-ratio: 4 / 3` | 1:1 flush, box-for-box with the real card | Legacy media guaranteed layout shift on swap |
| Image/title/price/button blocks at 16px padding, 14px gaps | Section 4.1 tracks, body 204px | Geometry shared with the real card |
| Per-card `role="status"`, sr-only "Loading" | `aria-hidden` card; one busy container plus status region on `bz-loading-region` | Twelve cards must not announce twelve loadings |
| `background-position` shimmer, 1.4s ease-in-out per block | One transform overlay per card, `--bz-period-shimmer` 1400ms linear, phase-locked, offscreen-paused | Motion property allowlist and cost budget |
| `--bz-surface-muted` blocks, `--bz-border` sheen stops | `--bz-surface-inset` blocks, `--bz-surface-muted` band | Canonical colour tokens; no skeleton token |
| Reduced-motion: animation none only | Full static form, dual trigger, text escalation identical | Motion parity law |

Showcase registry entry updates in the same commit: tag, file,
snippet with `kind`, states matrix (standard, compact, list-row,
line, text, plain chrome, static/reduced, forced-colors), and the
three new components with their fixtures. Demo data follows the
honest demo charter: simulated waits labelled as simulated, exact
fractions, no fabricated counts.

## 14. Acceptance checks (measurable)

Each check is written so a Phase 3 applier or CI job can pass or
fail it without judgement calls. Geometry at 16px root, type scale
1, unless stated.

- **SL-01 Clock thresholds.** With a fake clock, a first-load region
  paints no indicator at 399ms, skeleton or spinner at 400ms,
  announces the specific label at 1000ms and not before, shows
  still-working plus escape at 3000ms, long-wait panel with static
  skeleton at 8000ms, and emits `bz-loading-timeout` exactly once
  at the deadline. Same timings under reduced motion, Bangla, RTL,
  dark, and forced-colors.
- **SL-02 No minimum display.** Content arriving at 401ms replaces
  the skeleton in the same frame; no crossfade, no held frame,
  measured by frame timestamps in the browser matrix.
- **SL-03 Zero-shift swap.** Skeleton-to-card swap layout-shift
  contribution is 0 in grid, rail, and list-row contexts at
  standard and compact sizes, including one-line title, no-rating,
  no-delivery, and price-unavailable real cards.
- **SL-04 Box-for-box geometry.** Standard skeleton body measures
  204px and card height equals width plus 204px; compact 174px;
  list-row min-height 144px with 88px media (72px under 360px
  container). Every block in section 4 tables measures its stated
  size within 1px.
- **SL-05 Reserved status geometry.** Entering pending and crossing
  400ms moves no content box in row form; overlay form overlaps no
  focusable control and no focus ring.
- **SL-06 Skeleton honesty.** Rendered skeleton DOM contains no
  badge, chip, disc, star, check, or amount-shaped block and no
  sale/primary/semantic/marigold token; bar widths are the fixed
  percentages of section 4 on every card in a grid.
- **SL-07 Shimmer discipline.** Exactly one overlay per skeleton
  card; animation is transform-only, period 1400ms linear; all
  visible cards share phase within one frame; offscreen and
  hidden-document cards report `animation-play-state: paused`; no
  `background-position` animation anywhere in the four components.
- **SL-08 Spinner form law.** Label-only and decorative-only
  fixtures render; both-present and neither-present render nothing
  (no box, no aria). Sizes measure 16/18/20/24/32px by `size`;
  rotation period 900ms linear; RTL rendering is pixel-identical
  to LTR for the arc.
- **SL-09 Contrast.** Spinner arc and progress fill meet 3:1
  non-text against surface, inset, and overlay tiers in light and
  dark; status, label, fraction, and note text meet 4.5:1 on their
  tiers; skeleton blocks are decorative and exempt, but block
  against card must remain distinguishable in greyscale screenshots
  at 100% zoom.
- **SL-10 Progress honesty.** Absent value, absent max, `max="0"`,
  `value > max`, negative value, unknown unit, and money-unit
  attempts render nothing. `value="0"` fill width is 0. Percent
  text floors and shows 100 only at `value` equals `max`. Fill
  `scaleX` equals the exact fraction at rest in LTR and RTL.
- **SL-11 Progress semantics.** `aria-valuenow`, `aria-valuemax`,
  and `aria-valuetext` match the fraction text in the same frame
  as a value change, before the fill transition completes; reduced
  motion fill is instant.
- **SL-12 Region legality.** First-load/refresh without escape
  declaration, pending without label, skeleton slot in refresh or
  commit kind, `escape-kind="retry"` on commit, and out-of-range
  `timeout-ms` each render nothing or fail the showcase validator
  as specified in sections 7 and 10.
- **SL-13 Busy and announcement discipline.** Exactly one
  `aria-busy` container per wait; skeletons `aria-hidden` with no
  focusable descendants; announcements occur at 1000/3000/8000ms
  and on error/unknown/resolved exactly once each; progress
  increments announce nothing.
- **SL-14 Focus preservation.** Entering pending, locking controls,
  crossing every threshold, and resolving move focus zero times;
  error replacing focused content moves focus to the panel heading;
  escape/retry/check-status are reachable by keyboard with the
  double ring visible on surface, inset, and overlay backgrounds.
- **SL-15 Error versus unknown.** Error fixture offers retry and
  states effect on data; unknown fixture offers check-status, no
  blind retry, and money-state copy; neither is painted by the
  region without host state; timeout alone paints neither.
- **SL-16 Reduced and forced-colors parity.** Under both reduce
  triggers: no rotating arc, no sheen overlay, static blocks,
  instant progress fill, identical text schedule and geometry.
  Forced-colors: section 11.2 table verified cell by cell,
  `forced-color-adjust: none` absent, focus outline 3px
  `Highlight`.
- **SL-17 Bangla and RTL.** Bangla fixtures at 320px: no clipped
  conjuncts, status and escape wrap without truncation, fraction
  numerals tabular, skeleton swap shift 0. RTL fixtures: bars
  align inline-start, sweep direction mirrors, progress anchors
  inline-start, arc unmirrored, no physical left/right properties
  in component CSS (grep).
- **SL-18 API grammar.** Every attribute in section 10 has a
  camelCase property; pre-upgrade properties are captured; boolean
  attributes are presence-only; events fire once per activation
  with the stated detail and no label or amount data; invalid
  input renders nothing across the full invalid matrix.
- **SL-19 Zero emoji and icon keys.** Validator scan of light DOM
  and every shadow root finds zero emoji codepoints; every glyph
  resolves to a manifest icon key (`spinner-arc`, `check-disc`,
  `warning-triangle`, `error-cross`, `info-circle`, `refresh`,
  `clock`); no inline path data outside the manifest embedding.
- **SL-20 Cost budget.** One shimmer phase group plus visible
  spinners per viewport; offscreen animations paused; per-file
  gzip within the manifest tier for each of the four components;
  no synchronous layout reads in `connectedCallback` beyond the
  phase-epoch computation.

## 15. Conflicts and the side taken

- **C1 Reveal threshold: ranges versus one instant.**
  Research-integration allows skeleton after 300–400ms and spinner
  after 400–500ms; cards-surfaces says 300–400ms; motion repeats
  both ranges; the seat brief fixes 400ms/1s/3s. Side taken: one
  exact 400ms reveal for skeleton, spinner, and progress, specific
  text by 1000ms, still-working plus escape at 3000ms, long-wait
  at 8000ms. A range per family lets two regions on one page reveal
  at different instants for the same wait; exactness is testable
  (SL-01) and the ranges all contain or abut 400ms.
- **C2 Skeleton colour token.** Cards-surfaces invents
  `--bz-skeleton` and `--bz-skeleton-sheen`; colour-light (canonical
  per design-integration) assigns skeleton blocks to
  `--bz-surface-inset` and colour-dark assigns the shimmer band to
  `--bz-surface-muted`, inside a 52-token semantic cap with no room
  for a skeleton pair. Side taken: canonical colour specs. No new
  token is created by this spec; seat 85 owns any future token
  spend.
- **C3 Skeleton border.** Radius-shadow-elevation section 9 gives
  the skeleton no border and no shadow so it does not look tappable;
  cards-surfaces keeps the card border so the grid reads as cards
  loading. Side taken: border stays, shadow none. Box-for-box swap
  (zero shift) is the harder law, and non-interactivity is carried
  by `aria-hidden`, no pointer events, and absent controls. Seat 85
  or audit may revisit if greyscale review shows tappable readings.
- **C4 Shimmer period and construction.** Cards-surfaces: one
  overlay per card, 1.2s. Motion: one overlay per region, 1400ms
  token, phase-locked epoch. Side taken: motion's period token and
  epoch phase-lock; cards-surfaces' per-card overlay clipped by the
  card (a per-region overlay would sweep paint across grid gaps and
  page background). Phase-locking makes per-card overlays read as
  one surface, satisfying both intents.
- **C5 List-row height.** Cards-surfaces section 7: min-height
  112px. Product-card section 2.3 (later batch): min-height 144px
  with a 44px bottom row. Side taken: 144px, because the skeleton
  copies the component as specified in its own seat spec, and the
  44px CTA row cannot fit the 112px measure.
- **C6 Order thumb-strip count.** Skeleton honesty bans previewing
  data, yet the strip box must be reserved. Side taken: exactly 3
  neutral blocks reserve the 56px strip measure on every order
  skeleton regardless of the real order; the count is a constant of
  the placeholder, not a claim about this order, and the swap
  changes only the strip's interior, never its height. Flagged for
  audit seat 97 if constant-count placeholders are judged claims.
- **C7 Spinner period and sizes.** Buttons section 6.4: 0.8s
  rotation, 20px. Cards-surfaces: 18px in-card. Pagination: 16px
  marker. Motion and icons-filled-media: 900ms token, 18px cards /
  20px buttons. Side taken: `--bz-period-spinner` 900ms everywhere
  (one token, validator-enforced), sizes as the closed `size` enum
  16/18/20/24/32 so each seat's measure survives as a named size.
  Buttons applier updates the replicated pattern's literal to the
  token in the same commit.
- **C8 Forced-colors dashed skeleton.** Cards-surfaces reserves
  dashed for voucher perforation and add-new affordance;
  focus-forced-colors section 7.2 specifies skeleton blocks as
  `Canvas` with dashed `GrayText` border. Side taken:
  forced-colors closed vocabulary wins inside forced-colors mode,
  where the dashed-as-missing-thing reading is in fact accurate —
  the content is missing. Outside forced-colors, dashed remains
  reserved as cards-surfaces states.
- **C9 Swap fade.** Cards-surfaces allows an opacity fade up to
  150ms on skeleton swap; motion sections 6.5/6.14 require instant
  cut with no crossfade and no content fade-in. Side taken: motion.
  Content arriving is information; a fade delays legibility and
  complicates the zero-shift measurement.
- **C10 Card radius.** Radius-shadow-elevation maps cards to
  `--bz-radius-md` (12px); cards-surfaces and product-card use
  16px, expressed as `--bz-radius-lg`. Side taken: `--bz-radius-lg`
  for card kinds, following product-card conflict 8, so skeleton
  corners match the real card exactly; `line`/`text` kinds inside
  panels use `--bz-radius-md`. Seat 85 reconciles the scale mapping.
- **C11 Escape timing.** Research-integration puts long-wait escape
  at 8–10s; the seat brief puts escape at 3s. Side taken: escape
  becomes visible at 3000ms with the still-working text (a user who
  wants out of a read wait should not wait 8s for permission), and
  8000ms promotes it into the long-wait panel as a full button.
  Both thresholds survive; neither is silently dropped. Commit
  regions are exempt from early escape where leaving would imply
  rollback (section 7.3).
- **C12 Progress duplication.** A generic `bz-progress` could
  swallow the free-delivery bar's job with weaker honesty rules.
  Side taken: money is excluded from the unit enum by construction;
  `bz-free-delivery-progress` remains the only money progress
  surface, with its poisha model and qualification cross-checks.
  The two components share track geometry (8px, pill, inset track,
  primary fill) so the library reads as one hand.
