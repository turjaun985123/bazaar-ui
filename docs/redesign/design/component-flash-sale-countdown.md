# BazaarUI redesign — bz-flash-sale-countdown component specification

Designer seat 34 of 100, Phase 2 (design). Design spec only; no product
code. This file is the complete redesign contract for
`bz-flash-sale-countdown` for Phase 3 appliers. It binds, and does not
restate as optional, the following delivered specifications:

- Phase 1 research integration: flash-sale urgency ethics, promo-banner
  ethics and campaign-slot arbitration, API and event grammar, Bangla
  and RTL readiness, accessibility live-region discipline.
- Colour: `colour-light.md` and `colour-dark-cvd.md` are the only
  canonical colour values. This spec names tokens only and invents no
  hex value. Where another foundation spec shows a literal, it is an
  interface illustration, per the design-integration ruling.
- `spacing-layout.md` for every measurement, container threshold, and
  padding step; `typography.md` for type roles and numerals;
  `radius-shadow-elevation.md` for radius, border, and shadow;
  `motion.md` section 6.15 for the digit swap; `focus-forced-colors.md`
  for the focus ring and the forced-colors mapping of this component;
  `icons-status.md` section 7.4 for the `flash` glyph and its gating
  law; `promo-illustration.md` sections 2.2 and 2.4 for countdown
  adjacency and page caps; `badges-chips.md` for the sale-area budget.

The current component is non-conforming in ways this spec deletes, not
restyles: it invents a five-hour deadline when no data is given, accepts
a relative `seconds` duration, defaults its heading to a sale claim,
renders an emoji bolt, paints a danger-to-accent gradient, omits the
absolute end, has no days unit, no scheduled or sold-out state, and
keeps a desaturated timer on screen after the deadline. None of that
survives. There are no alias shims; the redesign ships in the one
breaking release Phase 1 prescribes, with a migration table (section 14).

## 0. The honesty law for this component

A countdown is a factual claim about a deadline, not a decoration and
not a pressure device. Every rule in this section is a hard gate: a
render that breaks one is a defect, not a styling choice.

1. **Real fixed deadline only.** The component renders a ticking value
   only from a host-supplied, offset-bearing `ends-at` instant that is
   the actual, auditable end of an actual campaign. No relative
   duration, no per-visitor deadline, no deadline computed from page
   load, session start, or first view. Evergreen timers are banned.
2. **No data defaults.** Absent, malformed, offset-less, or
   already-expired-at-first-render data never produces a ticking
   timer, a bolt, or a sale heading. Absent data renders the empty
   state (section 6.9); it never renders zero, a placeholder duration,
   or a default heading claim.
3. **Absolute end in text, always.** Whenever a remaining time is
   shown, the absolute end date and time is shown in the same visual
   block, in full text colour, at caption size or larger, never in a
   tooltip, never behind a terms link, never muted-only. The relative
   value never travels without its absolute anchor.
4. **Urgency is proportional and verbal.** State words (section 5)
   carry urgency. Colour, size, weight, motion, and icon fill do not
   escalate as the deadline approaches. There is no pulse, flash,
   throb, shake, colour shift, or size growth in the final minute or
   at any other time.
5. **Ended and sold out persist and never restart.** At the deadline,
   or on host-declared sell-out, the bolt and the tiles are removed
   (section 6.6). The component never resets, loops, extends itself,
   or re-arms. An extension is a new campaign version, disclosed as
   changed in text by the host, never the same campaign with a moved
   deadline (section 11.4).
6. **No invented scarcity.** A sold-progress bar renders only from
   real sold and allocated counts with an update timestamp, and hides
   when that data is stale (section 4.6). No viewer counts, no seeded
   bars, no vague low-stock copy, no stock claim of any kind inside
   this component beyond the exact counts the host supplied.
7. **No price, discount, or benefit claim.** This component states
   time only. Percent, amount, cap, eligibility, and code belong to
   the banner's structured claim and disclosure row. The countdown
   never renders a number that is not a time or an exact supplied
   count.
8. **One countdown per page, bound to its banner.** Page arbitration
   (one hero, one slim, one countdown) is the campaign slot's job;
   this component's job is to refuse orphan use: in banner variant it
   must share the campaign identity of the banner it bounds
   (section 10).

## 1. Anatomy

### 1.1 Regions

The component has exactly five regions, in this DOM order. Regions
marked conditional are absent from the DOM when their condition fails;
they are never rendered empty, hidden with opacity, or reserved as
blank space, except where section 4.7 reserves geometry during loading.

| # | Region | Contents | Condition |
|---|---|---|---|
| 1 | Heading row | `flash` icon (gated, section 3), heading text, state word pill | Heading text only if host-supplied; pill always in a rendered live/scheduled/ended/sold-out state |
| 2 | Absolute line | `Ends {date}, {time} (Asia/Dhaka)` or the scheduled/ended equivalent; optional terms link at inline-end | Always when a deadline is rendered; terms link only per section 11.2 |
| 3 | Tile row | Day, hour, minute, second tiles with unit labels | Scheduled, live, ending-soon, final-minute only |
| 4 | Sold-progress row | Exact counts text, progress track and fill, updated-at text | Only with complete, fresh count data (section 4.6) |
| 5 | Live region | Visually hidden polite status text | Always rendered once, mutated in place |

There is no call to action, no dismiss control, no price, and no
illustration inside this component. The banner owns the claim, the CTA,
and dismissal; the campaign slot owns arbitration and persistence. A
countdown that grows its own CTA becomes a second banner and breaks
the page caps.

### 1.2 Layout by container

Layout responds to the named `bz-shell` container only, at the
allowlisted thresholds of `spacing-layout.md`. No viewport queries, no
invented thresholds, no unnamed container queries. With no host
container, the narrow layout renders; that is the standalone-fixture
contract, never a broken layout.

**Narrow (container below 768, and the no-container default).** Single
column stack: heading row, absolute line, tile row, progress row.
Row gaps are `--bz-space-4` (8px) between heading and absolute line,
`--bz-space-5` (12px) between absolute line and tile row, and
`--bz-space-5` (12px) between tile row and progress row. The tile row
is a non-wrapping flex row, `justify-content: flex-start`, gap
`--bz-space-3` (6px). Tiles never wrap individually and never shrink
below their minimum inline size; at 200 percent text the whole tile
row wraps as a unit below the heading block, per `typography.md`
section 10, and the component grows in block size instead of clipping.

**Wide (container 768 and up).** Two-column grid: copy column
(heading row over absolute line) at inline-start, tile row at
inline-end, vertically centred against the copy column. Column gap is
`--bz-space-8` (24px). The copy column is `minmax(0, 1fr)` so a long
Bangla heading wraps instead of crushing the tiles; the tile column is
`auto` and never shrinks. The progress row spans both columns below,
with a `--bz-space-5` (12px) gap above it. The tile row does not grow
at desktop widths: digit size is the `countdown` type role at every
width (section 2.2), so the wide layout buys breathing room, not
bigger digits. Urgency does not scale with viewport.

**Banner variant.** Identical internal layout, but the component
contributes no surface, border, radius, shadow, or padding of its own
(section 10.2); the host banner's padding and surface apply. The wide
two-column arrangement still applies at container 768 and up, inside
the banner's content box.

### 1.3 Exact measurements

All spacing is from the `--bz-space-*` scale. The only off-scale
literals permitted are the named exceptions of `spacing-layout.md`
section 1.4 (the 2px optical nudge) and the geometry below, which is
derived from type roles and stated in rem so text scaling grows it.

| Element | Measurement |
|---|---|
| Standalone padding, container below 768 | `--bz-space-6` (16px) all sides |
| Standalone padding, container 768 and up | `--bz-space-8` (24px) all sides (panel padding rule) |
| Banner variant padding | 0; host banner padding applies |
| Heading row gap (icon to heading, heading to pill) | `--bz-space-4` (8px) |
| `flash` icon size | 1.125rem (18px), optically nudged `--bz-space-1` (2px) toward the text baseline |
| State pill padding | `--bz-space-2` (4px) block, `--bz-space-4` (8px) inline |
| State pill radius | `--bz-radius-pill` |
| Absolute line to terms link gap | `--bz-space-5` (12px); link target min-block-size `--bz-control-h-min` (44px floor) |
| Tile minimum inline size | 3.75rem (60px); grows with content, never shrinks |
| Tile minimum block size | 3.5rem (56px) |
| Tile padding | `--bz-space-4` (8px) block, `--bz-space-2` (4px) inline |
| Tile gap | `--bz-space-3` (6px) |
| Digit to unit label gap | `--bz-space-1` (2px) |
| Digit minimum inline size | `2ch` at the `countdown` role, centred |
| Tile radius | `--bz-radius-sm` (timer tiles, per `radius-shadow-elevation.md`) |
| Standalone radius | `--bz-radius-lg` (banner family) |
| Standalone border | hairline, `--bz-border-width-hairline` |
| Standalone shadow | `--bz-shadow-1`; banner variant `--bz-shadow-0` |
| Progress track block size | 0.5rem (8px), radius `--bz-radius-pill` |
| Progress row gaps | `--bz-space-3` (6px) between counts text, track, updated-at text |

Tile width check at the narrowest supported container: four tiles at
60px plus three 6px gaps is 258px; with 16px standalone padding each
side the component fits a 290px container, inside the 320px reflow
floor with the page gutter applied by the shell. When the day value
reaches three digits the day tile grows past 60px and the row still
fits at 320px; beyond that the row wraps as a unit (section 1.2)
rather than shrinking digits.

There are no colon separators between tiles. The tile boundary plus
the unit label carries the grouping; a colon would consume inline
space the Bangla unit labels need, and a blinking or static colon is
urgency furniture this component does not need. Separators therefore
never animate, satisfying `motion.md` section 6.15 by absence.

### 1.4 Surface and separation

Standalone: `--bz-surface` fill, hairline `--bz-border` border,
`--bz-radius-lg`, `--bz-shadow-1`. Tiles are wells on that surface:
`--bz-surface-inset` fill, no border, `--bz-radius-sm`. Separation is
tier plus border plus shadow level 1, exactly the promo/countdown row
of the radius-shadow component mapping. No gradient anywhere in this
component, at any state, in either theme: the Phase 1 "gradient
confined to accent" directive is superseded for this component by the
colour law that a countdown is text colour with its absolute end
(section 13, conflict C3). No coloured glow shadow; the legacy
danger-tinted shadow deletes outright.

There is no accent edge bar. An inline-start sale-coloured bar would
spend sale area on a countdown, which `colour-light.md` bans by name
(sale colour never marks countdowns), and would be the only sale
element on surfaces where the banner already carries the sale chip.
This component's sale-coloured area is zero percent of any viewport,
which trivially satisfies the under-5-percent budget and leaves the
whole budget to the banner and product cards.

## 2. Colour and typography token usage

### 2.1 Colour tokens (names only; values canonical in the colour specs)

| Element | Token |
|---|---|
| Standalone surface | `--bz-surface` |
| Standalone border | `--bz-border` (decorative; the surface tier and shadow also separate) |
| Tile fill | `--bz-surface-inset` |
| Heading text | `--bz-text` |
| Digits | `--bz-text` |
| Unit labels | `--bz-text-muted` |
| Absolute line | `--bz-text` (a deadline is never muted-only) |
| State pill fill | `--bz-primary-soft` |
| State pill text | `--bz-primary-text` |
| `flash` icon | `currentColor`, inheriting `--bz-text` from the heading row |
| Terms link | `--bz-primary-text` with persistent underline |
| Progress track | `--bz-surface-inset` |
| Progress fill | `--bz-primary` |
| Progress counts and updated-at text | `--bz-text` for counts, `--bz-text-muted` for updated-at |
| Ended / sold-out surface | `--bz-surface-muted`, border `--bz-border`, no shadow change |
| Ended / sold-out heading and absolute line | `--bz-text` |
| Error surface | `--bz-danger-tint` with `--bz-danger-text` edge and heading, `--bz-text` body |
| Loading skeleton blocks | `--bz-surface-inset` on `--bz-surface` |
| Focus ring (terms link only) | `--bz-focus-inner` plus `--bz-focus-ring`, double ring per `focus-forced-colors.md` |

Banned in this component, without exception: `--bz-sale` and
`--bz-on-sale` (sale colour never marks a countdown), `--bz-accent`
(marigold is star fill only; a marigold bolt is the exact misuse the
icon spec names), `--bz-danger` and `--bz-warning` as urgency colours
(warning is never a marketing severity; danger is for errors),
`--bz-saved`, category tints, `--bz-scrim`, any `--bz-p-*` primitive,
any raw hex, and opacity as a state signal. The ending-soon and
final-minute states change the state word and nothing else: same pill
tokens, same digit colour, same tile fill. A buyer who cannot
distinguish the pill hue loses nothing, because the word is the signal.

The state pill uses the info treatment (primary-soft plus
primary-text plus word) in every state, including ended and sold out,
where the pill sits on `--bz-surface-muted`. Declared contrast pairs
in the canonical tables cover text and muted text on every surface
tier and tint; the applier must not introduce a pairing the matrix
does not declare. If the ended pill pairing (primary-text on
primary-soft, itself on surface-muted) is not a declared pair in the
final matrix, the pill fill drops to transparent with a
`--bz-border-strong` hairline and `--bz-text` word; the word, not the
fill, is load-bearing. This fallback is specified now so appliers do
not improvise a tint.

### 2.2 Type roles

Per `typography.md` section 12, this component's roles are fixed:

| Element | Role | Notes |
|---|---|---|
| Heading | `h3` (1.125rem, weight 600) | Visual role only; element level from `heading-level` |
| Digits | `countdown` (1rem, weight 700, line-height 1.20) | Tabular, sans stack, never mono |
| Unit labels | `caption` (0.75rem, weight 400) | Latin uppercase permitted with tracking; Bangla tracking 0, never uppercase-transformed |
| Absolute line | `small` (0.8125rem, weight 400), deadline value weight 600 | Full text colour; the date/time itself is the emphasised part |
| State pill | `label-sm` (0.75rem, weight 600) | Latin uppercase permitted; Bangla as written |
| Terms link | `small`, weight 600 | Persistent underline |
| Progress counts | `small`, weight 600, tabular | Exact counts, never compacted |
| Updated-at | `caption` | Muted permitted; it is meta, not the claim |
| Error heading / body | `label` / `body-sm` | Kind word plus specific reason |

No intermediate sizes. The legacy 22px digits and 9.5px unit labels
delete; digits do not exceed the `countdown` role at any container
width, in any state, including final-minute. Nothing in this
component is bolder than weight 700, and only digits reach it.

### 2.3 Numerals

- `font-variant-numeric: tabular-nums` on the component root. No
  `font-feature-settings` alongside it, no slashed zero (that is OTP
  and mono codes only; a slashed zero in a deadline reads as error),
  no old-style figures, no mono stack for digits.
- Tile digits reserve their box by `min-width: 2ch` plus the tile
  minimum inline size, so a digit change, a numeral-system toggle, or
  a non-tabular Bengali digit never moves a neighbouring tile, the
  heading, or the terms link. Tabular alignment is never the only
  alignment mechanism.
- Numeral system is decoupled from language. Tile digits default to
  Latin (`numerals="latn"`), as fixed-slot figures beside prices and
  OTP; the host may select `numerals="beng"`. The absolute date
  follows the locale default (Bengali digits for Bangla prose dates)
  unless `numerals` is set explicitly, in which case it governs both
  tiles and date. Layout must survive both systems at every width.
- Each tile value is zero-padded to two digits in the selected
  numeral system (days pad to two, grow beyond naturally). Padding is
  part of the formatted string, never CSS. No lakh grouping inside
  tiles; exact progress counts use lakh grouping in both systems.
- Every number is bidi-isolated (`unicode-bidi: isolate` or the
  equivalent markup) so RTL text never reorders a digit group, a date,
  or a count.

## 3. Icon usage and flash gating

Icons are referenced by key only, from the delivered icon specs. No
raw SVG strings, no emoji, no host-supplied icon attribute: this
component's icon set is closed and not host-configurable, because the
gating law below is the component's, not the host's, to enforce.

| Key | Where | Size | Gating |
|---|---|---|---|
| `flash` | Heading row, before heading text | 18px | Section 3.1 |
| `error-cross` | Error state heading | 18px | Error state only |
| (none) | Loading, empty, ended, sold-out | — | Word carries the state; no glyph |

`clock` and `calendar` are deliberately not used. The absolute line
is text; a clock beside it adds a second time glyph competing with
the bolt and implies a deadline the text already states exactly.
`percent`, `tag`, `ticket`, and `gift` never appear here: they belong
to the banner's claim, and a second commerce glyph beside the bolt is
badge soup.

### 3.1 The flash gate

The `flash` key is outline only, host text colour only, no filled
variant, no marigold, per `icons-status.md` section 7.4. It renders
if and only if all of the following hold at render time:

1. A valid, offset-bearing `ends-at` is present (and, in scheduled
   state, a valid `starts-at`).
2. The absolute end (or start, when scheduled) is rendered in text in
   the same visual block.
3. The phase is scheduled, live, ending-soon, or final-minute.

It is removed — not greyed, not crossed, not desaturated, not kept at
reduced opacity — in the ended, sold-out, loading, error, and empty
states, and the instant any gate condition stops holding. Removal is
a DOM removal in the same patch that changes the phase; there is no
frame in which an ended sale still shows the bolt. The icon is
`aria-hidden` and `focusable="false"`; the heading and state word
carry the meaning, and the bolt never appears without them. RTL:
`flash` keeps (a bolt has no reading direction); it is never mirrored.

## 4. Time model

### 4.1 Instants, offsets, and display zone

- `ends-at` and `starts-at` are offset-bearing ISO 8601 instants
  (for example with a `+06:00` offset or `Z`). An offset-less value is
  invalid data, not a local-time guess: the component renders the
  empty state rather than inventing a zone. Plain calendar dates are
  invalid here; a deadline is an instant.
- Display is always in Asia/Dhaka, whatever offset the host supplied,
  matching the promo disclosure rule. The zone name `(Asia/Dhaka)` is
  part of the absolute line text, not a tooltip, because a buyer
  outside the zone must not misread the deadline. There is no
  time-zone attribute; one display zone is a honesty feature, not a
  missing option. If a future host genuinely needs another zone, that
  is a design decision recorded in the manifest, not an applier or
  host improvisation.
- The absolute line format is `Ends {weekday} {day} {month} {year},
  {hour}:{minute} {meridiem} (Asia/Dhaka)`, with seconds appended
  (`{hour}:{minute}:{second}`) whenever the deadline's seconds are
  not zero, so the displayed end is exact and never rounds a
  23:59:59 deadline to a misleading 11:59 PM. The full date is always
  shown, including when the deadline is today; a relative word such
  as "today" or "tomorrow" may precede the date but never replaces
  it. Weekday, month, and meridiem names come from the locale
  catalog, whole templates with named placeholders, never fragment
  concatenation.
- The absolute line is a `time` element whose `datetime` attribute is
  the exact host instant, so the machine-readable value and the
  human text cannot drift apart.

### 4.2 Remaining-time computation

- Remaining time is recomputed from the deadline instant on every
  tick; the component never decrements a stored counter. Drift,
  throttled timers, and system sleep therefore cannot accumulate
  error: the next tick after any interruption shows the true value.
- Ticks align to wall-clock second boundaries of the corrected clock
  (section 4.3), so the displayed second changes when the real second
  changes, not at an arbitrary offset from page load.
- Displayed remaining seconds are the ceiling of true remaining
  seconds: the display reaches zero only at or after the deadline,
  never before it. A buyer must never see `00:00:00` on a sale that
  is still, by the host's own instant, running; equally, the ended
  transition fires at the deadline, not up to a second late.
- Decomposition is days, hours, minutes, seconds. The day tile
  renders only when remaining time is at least 24 hours at first
  render, and once rendered it stays until the phase leaves the
  ticking states, counting down through `00` days rather than
  vanishing at the 24-hour boundary and shifting the row. A campaign
  first rendered under 24 hours shows three tiles throughout. Tile
  count is therefore stable for the life of a campaign version; layout
  shift mid-sale is a defect.
- While the document is hidden or the component is offscreen, ticking
  work pauses; on return, the value recomputes in one patch with no
  catch-up animation. A jump of more than one second patches text
  instantly, per `motion.md` section 6.15.

### 4.3 Clock skew and server-now

The host may supply `server-now`, an offset-bearing instant sampled
from its server at page generation. When present and valid, the
component computes the offset between server time and the device
clock once, at first render, and applies it to every subsequent
computation, so a wrong device clock does not move the deadline. The
offset is never re-sampled mid-campaign and never adjusted by user
interaction. When `server-now` is absent, the device clock is used
and the absolute line remains the buyer's cross-check. When
`server-now` is present but invalid, it is ignored and the device
clock is used; an invalid skew sample must not blank a valid
deadline. The component never fetches time itself: no network, no
beacon, single-file proof intact.

### 4.4 Scheduled state

With a valid future `starts-at`, the phase is scheduled: tiles count
down to the start, the absolute line reads `Starts {date}, {time}
(Asia/Dhaka)` and, when `ends-at` is also present, a second absolute
line or a combined template states the end as well, so a scheduled
sale never hides how long it will run. The state word is "Scheduled"
(or the catalog equivalent), the bolt renders under the section 3.1
gate, and no copy implies the sale is already live or that prices
have already changed. At `starts-at` the phase becomes live in one
patch, tiles retarget to `ends-at` without a layout change, and the
milestone announcement fires (section 8.3). If `starts-at` is at or
after `ends-at`, the data is invalid and the empty state renders; a
sale that ends before it starts is a host error, not a zero-length
sale to display.

### 4.5 Ending-soon and final-minute thresholds

Phase thresholds are fixed by this spec, not host-configurable, so
urgency language means the same thing on every surface:

| Phase | Condition (true remaining time) | State word (English catalog) |
|---|---|---|
| Scheduled | now before `starts-at` | Scheduled |
| Live | at least 60 minutes remain | Live |
| Ending soon | under 60 minutes, at least 60 seconds remain | Ending soon |
| Final minute | under 60 seconds remain | Final minute |
| Ended | now at or after `ends-at` | Ended |
| Sold out | host `sold-out` present, any time before end | Sold out |

The thresholds change the word only. No token, size, weight, icon, or
motion changes at 60 minutes or 60 seconds. Hosts may not move the
thresholds to manufacture a longer "ending soon" window; a host that
needs different language overrides the catalog strings, not the
thresholds.

### 4.6 Sold progress

The progress row renders only when all of `sold-count`,
`allocated-count`, and `stock-updated-at` are present and valid,
`allocated-count` is greater than zero, and `sold-count` does not
exceed `allocated-count`. Any missing or inconsistent field hides the
whole row; a partial bar is a seeded bar.

- Counts text is exact and primary: `{sold} of {allocated} sold`,
  lakh-grouped, tabular, weight 600. The bar is redundant encoding,
  never the only signal.
- Fill proportion is the exact ratio; no rounding up to a fuller bar,
  no minimum visible fill beyond the true ratio, no percent text
  unless the host also supplies it as part of its claim elsewhere.
  This component does not compute a percent headline from counts.
- Updated-at text states when the counts were true:
  `Updated {time} (Asia/Dhaka)`, with the date when not today. Data
  older than 15 minutes at render or tick time is stale: the row
  hides in the same patch that detects staleness. Fifteen minutes is
  a mechanical freshness bound set by this spec; hosts that update
  more slowly must not supply counts to this component.
- When `sold-count` equals `allocated-count`, the host is expected
  to set `sold-out`; the component does not infer sell-out from
  counts alone, because allocation may be replenished. If both are
  present, the sold-out state wins and the progress row is removed
  with the tiles (section 6.6).
- The track is `--bz-surface-inset`, the fill `--bz-primary`, block
  size 0.5rem, pill radius. No sale colour, no danger colour, no
  gradient, no animated fill: proportion changes patch instantly, or
  at most transition on the sanctioned progress pattern with instant
  end state under reduced motion. The bar carries
  `role="progressbar"` with exact value attributes, or is
  `aria-hidden` with the counts text as the accessible value; the
  applier picks one and the validator checks it, but both together
  (double announcement) is a defect.

### 4.7 Loading geometry

During loading, skeleton blocks occupy the heading row, absolute
line, and tile row geometry exactly: same padding, same tile minimum
sizes, same gaps, `--bz-surface-inset` blocks on `--bz-surface`,
`aria-hidden`, with `aria-busy` on the component region and a status
text outside the busy region per the Phase 1 loading contract. No
bolt, no digits, no state word, no heading claim renders during
loading, because none of it is known yet. Skeleton shimmer follows
the motion spec (transform only, paused offscreen and on hidden
document, static flat blocks under reduced motion). Loading is
host-controlled and time-bounded by the host: the component does not
spin forever on its own authority, and the host resolves loading to
data, error, or empty. A loading countdown that resolves to an
already-expired deadline renders the ended state or nothing (banner
variant, section 10.3), never a flash of live tiles.

## 5. State word catalog

State words are whole catalog strings, overridable through the
`strings` property, with built-in English and Bangla defaults. No
string literals outside the defaults table; no fragment
concatenation. The pill always shows the word; colour never substitutes
for it.

| Key | English | Bangla |
|---|---|---|
| `state.scheduled` | Scheduled | নির্ধারিত |
| `state.live` | Live | চলমান |
| `state.endingSoon` | Ending soon | শীঘ্রই শেষ হচ্ছে |
| `state.finalMinute` | Final minute | শেষ মিনিট |
| `state.ended` | Ended | শেষ হয়েছে |
| `state.soldOut` | Sold out | স্টক শেষ |
| `absolute.ends` | Ends {date}, {time} (Asia/Dhaka) | শেষ হবে {date}, {time} (এশিয়া/ঢাকা) |
| `absolute.starts` | Starts {date}, {time} (Asia/Dhaka) | শুরু হবে {date}, {time} (এশিয়া/ঢাকা) |
| `absolute.ended` | Ended {date}, {time} (Asia/Dhaka) | শেষ হয়েছে {date}, {time} (এশিয়া/ঢাকা) |
| `unit.days` | Days | দিন |
| `unit.hours` | Hours | ঘণ্টা |
| `unit.minutes` | Minutes | মিনিট |
| `unit.seconds` | Seconds | সেকেন্ড |
| `remaining` | {d} days {h} hours {m} minutes remaining | {d} দিন {h} ঘণ্টা {m} মিনিট বাকি |
| `remaining.finalMinute` | {s} seconds remaining | {s} সেকেন্ড বাকি |
| `progress.counts` | {sold} of {allocated} sold | {allocated}টির মধ্যে {sold}টি বিক্রি হয়েছে |
| `progress.updated` | Updated {time} (Asia/Dhaka) | হালনাগাদ {time} (এশিয়া/ঢাকা) |
| `error.unavailable` | Sale timing unavailable | সেলের সময় জানা যাচ্ছে না |

Unit labels are full words, never abbreviations that a first-time
buyer must decode, and never single letters. Bangla unit labels are
not uppercase-transformed and carry zero letter-spacing; Latin unit
labels may use the `label-sm` uppercase treatment. The remaining-time
template omits zero-valued leading units by selecting a whole
template variant, never by concatenating fragments; seconds join the
announced template only in the final minute, per `typography.md`.

Banned copy in any host-supplied heading rendered by this component is
the host's responsibility, but the component's own catalog contains
none of it: no "hurry", no "limited time only" without the absolute
end, no "almost gone", no exclamation-driven urgency, no viewer or
demand claims. The validator's banned-copy greps apply to the
defaults table.

## 6. States

The component has two orthogonal state axes: the campaign phase
(section 4.5) and the interaction/presentation states below. Every
combination must render sanely; the table at the end of this section
is the acceptance matrix.

### 6.1 Default (live)

Heading row with gated bolt, host heading if supplied, state pill;
absolute line; tile row; progress row if data qualifies. Digits tick
once per second with the section 9 digit swap. This is the reference
render for all geometry.

### 6.2 Hover

The component surface is not interactive and has no hover state: no
lift, no shadow change, no cursor change, no tile highlight. Hover
affordance on a non-action is a false promise. The only hoverable
element is the optional terms link, which follows the link pattern:
underline persists, colour may move to the primary hover treatment
for text links as defined by the buttons/links spec, with paint
feedback at most `--bz-duration-1` and no transform. Under reduced
motion the hover paint change is instant and no lift exists to remove.

### 6.3 Active

No active state on the surface or tiles; tiles are not buttons and
must not depress, scale, or ripple. The terms link's active state is
the standard link press feedback (instant colour change, no layout
movement). Pressing and holding anywhere on the component does
nothing, and must not pause the timer: a pausable countdown is a
deadline that moves when touched.

### 6.4 Focus

The component itself is not focusable and takes no `tabindex`. Focus
lands only on the terms link when present, with the double ring
(2px `--bz-focus-inner`, 3px `--bz-focus-ring`, 5px footprint) from
`focus-forced-colors.md`, visible on surface, muted, and banner
backgrounds alike, never clipped by the standalone radius: the link
sits at least `--bz-space-2` (4px) from any clipping edge, and the
component does not use `overflow: hidden` on the region containing
it. Focus-visible follows the foundation decision table; programmatic
focus to the link shows the ring. When the phase changes to ended or
sold out while the terms link holds focus, focus is preserved on the
link if it remains rendered; if the host removes the whole component
(banner expiry), focus management is the host's, per the overlay and
expiry discipline, and the component must not yank focus on its own
transition.

### 6.5 Disabled

`disabled` is a host-controlled presentation state with one narrow
meaning: the terms link is disabled (rendered with `aria-disabled`,
removed from activation, reason available in text if the host
supplies one), while the factual timer keeps ticking and every time
value stays in full text colour. Disabled never pauses, dims, greys,
or hides the deadline: opacity as a state signal is banned, and a
dimmed deadline is a hidden deadline. A host that wants the sale gone
removes the component or ends the campaign; it does not disable the
clock. If no terms link is present, `disabled` has no visual effect
and exists only for API-grammar uniformity; the validator must not
require a visual difference.

### 6.6 Ended and sold out (removal states)

At the deadline, or when the host sets `sold-out`, one patch performs
all of the following atomically:

- The `flash` icon is removed from the DOM.
- The tile row is removed from the DOM. No `00:00:00` frozen tiles,
  no desaturated filter, no struck-through digits.
- The progress row is removed.
- The surface becomes `--bz-surface-muted` (standalone) or inherits
  the banner's neutral expired treatment (banner variant).
- The state pill word becomes Ended or Sold out.
- The absolute line becomes past tense with the exact instant:
  `Ended {date}, {time} (Asia/Dhaka)`. For sold out before the
  deadline, the line states the sell-out and retains the scheduled
  end for the record, using whole templates; it never implies the
  sale may resume.
- Ticking stops; the timer is cleared. Nothing re-arms.

The ended/sold-out render persists until the host removes the
component. It never auto-hides after a delay (a disappearing ended
state reads as a sale that vanished rather than ended), never
restarts, and never converts back to live if the host later supplies
a later `ends-at` under the same campaign version (section 11.4).
In banner variant, the host or campaign slot removes banner and
countdown together; the component's ended render is what shows if the
host keeps the block for the record, and it contains no scene, no
bolt, and no claim.

### 6.7 Loading

Per section 4.7: skeleton geometry, `aria-busy`, no bolt, no digits,
no claim. Loading overrides phase rendering; a host must not set
`loading` on a campaign already known to be live merely to replay an
entrance. Resolution patches in place without moving focus or
scroll, and without a height change when the tile count was reserved
correctly (three tiles reserved by default; four when the host knows
the campaign runs over 24 hours and sets the data before clearing
`loading`, so the day tile is part of the first real render).

### 6.8 Error

Error is host-declared (`error` present) or data-invalid in a context
where the host has asked for a visible unavailable state. Render:
`--bz-danger-tint` surface, `--bz-danger-text` edge and heading with
the `error-cross` icon and a kind word, body text in `--bz-text`
stating specifically that sale timing is unavailable and what the
buyer can do (for example, check the campaign page or retry), from
the catalog or host `error-label`. No bolt, no tiles, no deadline, no
guessed time. Error is distinct from empty: error says something
failed; empty says there is nothing to show. Invalid data without a
host error declaration renders empty, not error, because a buyer
cannot act on a host's malformed attribute and must not be shown a
red panel for a campaign that may not exist. Error never uses sale
colour and never borrows warning styling; a broken timer is an error,
not a marketing severity.

### 6.9 Empty

No valid `ends-at`, no host error declaration: the component renders
nothing. No surface, no heading, no bolt, no reserved height in
standalone use. In a campaign slot, reserved height is the slot's
arbitration concern and resolves synchronously before first paint, so
empty never causes layout shift or a pop-in when data arrives late;
late data that arrives after first paint inserts in flow per the
slot's rules, and an already-expired late arrival renders ended or
nothing, never live. Empty is the honest render for absent data and
is not a failure state to be decorated with an illustration.

### 6.10 State matrix

| Phase | Default | Hover | Active | Focus | Disabled | Loading | Error | Empty |
|---|---|---|---|---|---|---|---|---|
| Scheduled | tiles to start, bolt gated on | link only | link only | link ring | link disabled, timer runs | skeleton | error panel | nothing |
| Live | tiles to end, bolt gated on | link only | link only | link ring | link disabled, timer runs | skeleton | error panel | nothing |
| Ending soon | word changes only | link only | link only | link ring | link disabled, timer runs | skeleton | error panel | nothing |
| Final minute | word changes only | link only | link only | link ring | link disabled, timer runs | skeleton | error panel | nothing |
| Ended | bolt/tiles/progress removed, past-tense absolute | link only if retained | link only | focus preserved | link disabled | n/a (host resolves to ended) | error panel | nothing if host removes |
| Sold out | as ended, sold-out word | link only if retained | link only | focus preserved | link disabled | n/a | error panel | nothing if host removes |

## 7. Responsive, dark, forced-colors, reduced-motion

### 7.1 Mobile and desktop

Mobile is the narrow layout of section 1.2, not a reduced component:
same regions, same absolute line, same tile count, same words. At a
320px container the four-tile row fits per the section 1.3 width
check; the heading wraps to two lines before it truncates, and the
heading is never ellipsised, because a truncated claim is a changed
claim. The absolute line wraps as text; the date/time group itself is
`nowrap` as a unit and wraps to its own line rather than breaking
inside the instant. Desktop is the wide layout; nothing is
desktop-only and nothing is hidden on mobile. There is no compact or
mini variant: a smaller countdown for cards or rails would put
ticking urgency on product cards, which Phase 1 bans (no ticking
countdown on a card), so the absence is deliberate. Hosts that need
time context on a card use the absolute end as static text in the
card's own metadata, not this component.

### 7.2 Dark theme

Token names are identical; values come from `colour-dark-cvd.md`.
Elevation follows the dark lightness ladder (inset darkest, then bg,
surface, muted, raised, overlay): tiles remain `--bz-surface-inset`
wells on `--bz-surface`, and the ended surface `--bz-surface-muted`
sits one step lighter than surface in dark, which is correct: ended
is a quieter panel, distinguished by word and removal, not by being
darker. The state pill keeps primary-soft plus primary-text. No
token swaps roles between themes, no countdown-specific dark colour
exists, and the bolt remains text colour. Standalone dark precedence
and the Light/Dark/System toggle follow the colour spec; the
component carries its alias block with the dark override so it themes
correctly copied alone outside the repository.

### 7.3 Forced colors

Per the `focus-forced-colors.md` mapping for this component, verbatim
in effect: gradient removed (there is none to remove; the mapping is
satisfied by construction), surface `Canvas`, border
`2px solid CanvasText`, digits `CanvasText` tabular, unit labels and
absolute line `CanvasText`, state words carry urgency and never
colour, progress fill `Highlight` on a bordered track, terms link
`LinkText` with underline, focus ring the forced-colors `Highlight`
outline construction. The bolt renders in `CanvasText` under the same
gate; ended and sold-out removal is identical, because removal is
structural, not chromatic. `forced-color-adjust: none` is banned
here; no swatch allowlist entry applies to a countdown. Skeleton
blocks take the forced-colors skeleton rule (dashed `CanvasText`
boundary) so loading geometry survives.

### 7.4 Reduced motion

The countdown value is text and ticks identically in both modes;
only decoration differs, per `motion.md` section 6.15. Full motion:
changed digits swap with opacity and an 8px translateY at
`--bz-duration-2` with `--bz-ease-standard`; separators and unit
labels never move; jumps over one second patch instantly. Reduced:
text patches in place, no digit movement, no skeleton shimmer, no
hover paint transition, identical displayed value at every second
boundary and identical ended state. Both triggers (media query
inside shadow DOM, host `motion` override) collapse durations through
the canonical reset block; the host override can only add reduction,
never countermand an OS reduce setting. No pulse, flash, or colour
throb exists in either mode to remove.

## 8. Accessibility

### 8.1 Semantics

- The component region is a `section` (standalone) or `div` (banner
  variant, inside the banner's labelled region) labelled by the
  heading when present, otherwise by a visually hidden template
  naming the campaign state and absolute end. It is not a landmark
  by default and never `role="timer"` with a live setting: the
  visible tiles are `aria-hidden`, because a per-second announcement
  stream is unusable and Phase 1 prescribes milestone-only polite
  updates plus the absolute end as text.
- The heading element level comes from `heading-level` (2 to 6, or
  `none` for a styled paragraph in banner variant where the banner
  owns the heading). Visual role stays `h3` regardless of level.
- The absolute line is real text with a `time` element; it is in the
  reading order immediately after the heading, before the tiles, so
  a screen-reader user meets the exact deadline before any relative
  value.
- The state pill word is text, read in place. The bolt and skeleton
  are `aria-hidden`; the progress row follows section 4.6 (one
  accessible value, never two).
- Accessible names never duplicate visible text, label-in-name is
  preserved for the terms link, and the link name includes the
  campaign context when the host label is generic, via the catalog
  template, so multiple terms links on a page are distinguishable.

### 8.2 Keyboard

No keyboard interaction is defined, because there is nothing to
operate: tiles are not focusable, not selectable controls, and take
no arrow-key, Enter, or Space behaviour. The terms link, when
present, is a native anchor in natural tab order with native Enter
activation; no roving tabindex, no key handlers, no focus trap. A
keyboard user tabs past the countdown in one stop at most, and zero
stops when no terms link is rendered. Focus is never stolen on phase
change, milestone, or expiry.

### 8.3 Announcements

One visually hidden polite live region, rendered once, mutated in
place, never inside a re-rendered subtree, clear-then-set for repeat
announcements. It announces only at milestones: scheduled to live,
60 minutes remaining, 10 minutes remaining, 1 minute remaining,
ended, and host-declared sold out. It never announces per second,
never uses an assertive region, and its wording is the catalog
`remaining` template (seconds only in the final minute) composed with
the absolute end, so an announcement heard out of context still
carries the exact deadline. Milestones already passed at first
render are not announced retroactively; a buyer who loads the page
inside the final minute gets the absolute line in reading order, not
a burst of stale announcements. Data changes by the host (new
campaign version) announce once with the changed disclosure the host
supplies; silent deadline movement announces nothing because it is
rejected (section 11.4).

### 8.4 Scaling and reflow

All sizes in rem; 130 and 200 percent text behaviour per
`typography.md` section 10: heading and absolute line wrap, tile row
wraps as a unit below the copy, digits never shrink below the
`countdown` role, no horizontal scroll at 320px, no clipped unit
labels. Touch target rules apply only to the terms link (44px floor);
tiles are not targets and must not be enlarged into fake buttons.

## 9. Motion specification

Only two motions exist in this component, both from the delivered
motion system, both with end-state parity:

| Motion | Full | Reduced |
|---|---|---|
| Digit swap (changed digits only) | opacity plus translateY 8px, `--bz-duration-2`, `--bz-ease-standard` | Instant text patch |
| Skeleton shimmer (loading only) | Transform sweep, paused offscreen/hidden | Static flat blocks |

Everything else is instant in both modes: phase transitions, pill
word change, bolt and tile removal, progress proportion change,
surface change to ended, hover paint on the terms link (at most
`--bz-duration-1` paint feedback in full mode, instant under
reduced). Banned outright: pulse, flash, throb, shake, bounce,
overshoot, scale on tiles or surface, animated gradient, confetti or
celebration at start or end, countdown ring or arc, flipping-tile
3D rotation, and any animation of layout, filter, shadow, or
background position. The ended transition is a removal, not an exit
animation; an animated exit would keep an expired claim on screen
for decoration.

## 10. Banner binding

### 10.1 Identity and adjacency

In `variant="banner"` the countdown sits inside or immediately
adjacent to the banner it bounds, inside the same campaign-slot
block, and shares the banner's `campaign-id` and `campaign-version`.
The slot arbitrates the page caps (one hero, one slim, one
countdown), frequency, dismissal persistence, and expiry of the whole
block. An orphan countdown (banner variant with no enclosing campaign
context, or identity mismatching its banner) is a host defect the
validator flags in showcase and pattern fixtures; the component
cannot detect its banner from inside shadow DOM and does not pretend
to. Standalone variant is for a campaign page or section that is
itself the bounded surface, and still requires campaign identity for
events and extension detection.

### 10.2 Surface inheritance

Banner variant contributes no surface, border, radius, shadow, or
padding, and inherits the banner's neutral disclosure surface. It
renders only on neutral surfaces: `--bz-surface`,
`--bz-primary-soft`, or the banner's disclosure strip. It never
renders on a sale fill, danger fill, accent fill, gradient, or
photographic art, because its text tokens are declared against
neutral tiers and because digits on a sale fill spend the sale
budget on time itself. A hero banner with art or a strong fill
places the countdown in its disclosure row, in the same visual block
as eligibility, cap, and absolute end, at full text colour. Slot
content cannot slot away the countdown, the absolute line, or the
state word; there are no slots in this component at all (section
11.3), so nothing can be slotted away.

### 10.3 Expiry together

Banner, countdown, and art expire together. If the campaign is
already expired when the slot first renders, the whole block resolves
synchronously before first paint: no live flash, no bolt, no tiles,
then removal. If expiry happens while displayed, the component
patches to its ended render and emits its end event in the same
task; the slot then removes or retains the neutral ended block per
host policy, but may not retain the claim, art, CTA, or bolt. A
dismissed campaign version never re-renders its countdown; a material
change is a new version disclosed as changed, and only then may a
countdown for that campaign appear again.

### 10.4 What the banner still owns

Structured claim fields, disclosure row, sponsored label,
personalisation reason, CTA, dismissal, terms content, and art are
the banner's and slot's. The countdown's absolute line duplicates the
disclosure row's absolute end by design when both render: the
disclosure qualifies the claim, the countdown anchors the relative
value, and Phase 1 requires each to carry the end in its own block.
Hosts must supply the identical instant to both; mismatched instants
between banner disclosure and countdown are a host defect the
pattern fixture must catch, because two different deadlines for one
campaign is exactly the dark pattern this component exists to prevent.

## 11. API

Phase 1 grammar throughout: closed attribute types, one copied parser
per type, invalid renders unavailable or empty and never zero or a
default choice, no data defaults, identity echoed in events, state
attributes named `disabled`/`loading`/`error`, every attribute has a
camelCase property, pre-upgrade property capture, controlled state,
named slots only (here: none), private internals, literal event names
in `bz-entity-verb` form.

### 11.1 Attributes and properties

| Attribute | Property | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `campaign-id` | `campaignId` | string | yes, for any render | none | Campaign identity; echoed in every event |
| `campaign-version` | `campaignVersion` | string | with `campaign-id` in banner variant; recommended always | none | Version identity; extension detection key |
| `heading` | `heading` | string | no | none (no default claim) | Host heading text, escaped data |
| `heading-level` | `headingLevel` | enum `2`–`6`, `none` | no | `2` standalone, `none` banner | Heading element level; presentational |
| `variant` | `variant` | enum `standalone`, `banner` | no | `standalone` | Surface contribution; presentational |
| `starts-at` | `startsAt` | offset datetime | no | none | Scheduled start instant |
| `ends-at` | `endsAt` | offset datetime | yes, for any ticking or ended render | none, never invented | Fixed deadline instant |
| `server-now` | `serverNow` | offset datetime | no | none | Skew-correction sample (section 4.3) |
| `sold-out` | `soldOut` | boolean, presence-only | no | absent | Host-declared sell-out; controlled |
| `sold-count` | `soldCount` | count (non-negative integer) | no | none | Exact sold count for progress |
| `allocated-count` | `allocatedCount` | count (positive integer) | no | none | Exact allocated count for progress |
| `stock-updated-at` | `stockUpdatedAt` | offset datetime | with counts | none | Freshness anchor for progress |
| `terms-href` | `termsHref` | url, allowlisted schemes | with `terms-label` | none | Campaign terms target |
| `terms-label` | `termsLabel` | string | with `terms-href` | none | Visible link text |
| `locale` | `locale` | enum per catalog (`en`, `bn`) | no | resolved: attribute, ancestor `lang`, document `lang`, English | Catalog selection |
| `numerals` | `numerals` | enum `latn`, `beng` | no | `latn` for tiles; date follows locale unless set | Numeral system, decoupled from language |
| `disabled` | `disabled` | boolean, presence-only | no | absent | Disables terms link only (section 6.5) |
| `loading` | `loading` | boolean, presence-only | no | absent | Host-controlled loading (section 4.7) |
| `error` | `error` | boolean, presence-only | no | absent | Host-declared error (section 6.8) |
| `error-label` | `errorLabel` | string | no | catalog `error.unavailable` plus recovery line | Specific error body |
| `motion` | `motion` | enum `auto`, `reduce` | no | `auto` | Can only add reduction; no `full` value |

Deleted attributes, with no shim: `seconds` (relative duration is an
evergreen timer), and the legacy default heading. An unknown
attribute is ignored by the component and flagged by the validator
against the manifest; an unknown enum value renders the narrow,
neutral default for presentational enums and the empty state for data
enums, never a guessed campaign state.

Property-only API: `strings` (catalog override object, whole
templates with named placeholders; partial overrides merge per key,
unknown keys ignored and validator-flagged), and read-only derived
properties `phase` (one of the section 4.5 values, plus `loading`,
`error`, `empty`) and `remainingMs` (exact milliseconds to the
relevant instant, or `null` when no ticking phase). Derived
properties are not settable; assigning to them is a no-op the
validator flags in fixtures. Pre-upgrade properties set before the
element definition loads are captured and applied at upgrade, per the
grammar, for every property above including `strings`.

### 11.2 Validation and degradation

- Missing `campaign-id` or missing/invalid `ends-at`: empty state,
  no events, no bolt. The component does not render an anonymous
  countdown.
- `terms-href` without `terms-label`, or the reverse: no link
  renders. A link with an invented label or an empty target is worse
  than no link. Non-allowlisted schemes (`javascript:`, `data:`, and
  anything outside the library allowlist) render no link.
- Counts inconsistent or stale: progress row hides; the rest of the
  component is unaffected (section 4.6).
- `starts-at` at or after `ends-at`: empty state.
- `sold-out` with a future deadline: sold-out state immediately;
  tiles and bolt removed even though time remains, because the offer
  is gone and a ticking timer beside it would imply otherwise.
- `loading` with complete valid data: loading wins until the host
  clears it; the first data render after loading is computed from
  the then-current time, never replayed from load time.
- `error` wins over phase rendering but not over empty: error with
  no campaign identity at all renders empty, because there is no
  campaign whose timing is unavailable.

### 11.3 Slots and styling hooks

No slots. Heading, absolute line, tiles, and state word are
component-rendered from structured data; slotted content could
replace the deadline with marketing copy, which is precisely the
failure mode Phase 1 closes. Host styling is through the semantic
tokens only; there are no `::part` hooks for digits, tiles, or pill,
because per-part restyling is how urgency theatre returns. The host
may size and position the host element; internal geometry is the
spec's.

### 11.4 Controlled state and extension detection

Phase, ticking, and milestone announcements are derived by the
component from instants and the corrected clock; campaign data
itself is host-controlled. The component never mutates its own
attributes, never writes storage, never persists dismissal, and never
changes `ends-at`. If `ends-at` (or `starts-at`) changes after first
render under an unchanged `campaign-id` plus `campaign-version`, the
component treats it as a moved deadline: it stops ticking, removes
bolt and tiles, renders the error state with the unavailable-timing
copy, and emits the change event with reason `deadline-moved`. A
legitimate extension or correction arrives as a new
`campaign-version` with host disclosure text; the component then
renders the new version fresh, tile count re-derived, milestones
re-armed, and the change event carries the previous version. Without
a `campaign-version`, deadline changes are accepted as host
reconfiguration only before first render; after first render they
take the same moved-deadline path, so omitting the version cannot be
used to dodge the audit trail.

### 11.5 Events

Literal names only, `bubbles` and `composed` required, identity first
and unlocalised in every payload, no-op suppression everywhere, each
event at most once per phase transition per campaign version.

| Event | When | Cancelable | Detail |
|---|---|---|---|
| `bz-countdown-change` | Phase transition, including scheduled to live, ending-soon, final-minute, sold-out, deadline-moved, new version | no | `campaignId`, `campaignVersion`, `value` (new phase), `previousValue`, `endsAt`, `startsAt`, `reason` |
| `bz-countdown-end` | Deadline reached while rendered | no | `campaignId`, `campaignVersion`, `endsAt`, `reason: "deadline"` |

`bz-countdown-end` is retained from the legacy component because its
name already fits the grammar; its payload grows identity fields and
its empty detail object deletes. Sold-out is reported through
`bz-countdown-change` with reason `sold-out`, not a second end event,
because the deadline did not occur. No tick event exists: a per-second
event invites hosts to build urgency theatre on top, and hosts that
need the value read `remainingMs`. No event is cancelable: a host may
not veto the deadline. Events fire after the DOM patch that shows the
new phase, so a host handler reading the component sees the ended
render, never a live render with an end event. Reconnecting the
element does not re-fire past transitions; disconnecting clears the
timer and reconnecting recomputes from the instant.

## 12. Bangla and RTL behaviour

- Locale resolution: `locale` attribute, then ancestor `lang`, then
  document `lang`, then English. The resolved locale sets `lang` on
  the component's text regions so screen readers switch voice and
  hyphenation rules apply correctly: `hyphens: manual` for Bangla,
  never `word-break: break-all` on Bangla prose, grapheme-safe
  handling of conjuncts and zero-width joiner/non-joiner in host
  heading text, passed through untouched.
- Bangla line-heights come from the type roles (heading and absolute
  line grow; digits keep the single digit line-height). Reserved
  geometry in loading uses the resolved locale's line-heights so
  resolution does not shift layout. Bangla heading and unit labels
  get their full width: the copy column wraps, tiles keep minimum
  size, and nothing truncates to fit Latin metrics. The 30 percent
  Bangla expansion allowance is absorbed by wrapping, never by
  shrinking type below role size.
- Numerals follow section 2.3: tiles Latin by default, Bengali on
  host selection; absolute date Bengali for Bangla locale unless
  `numerals` overrides; both systems layout-tested.
- RTL: all spacing and positioning uses logical properties; the
  layout mirrors (copy at inline-start, tiles at inline-end, progress
  fill grows from inline-start). Tile order follows reading
  direction, days first at inline-start, because the sequence is a
  labelled list, not a physical instrument; each digit group and the
  date/time group is bidi-isolated so values never reorder
  internally. The `flash` icon keeps and never mirrors. Letter-spacing
  is zero for Bangla and for any Arabic-script host heading. The
  terms link underline and focus ring are direction-neutral.
- Dates render in Asia/Dhaka in both locales, with Bangla month and
  weekday names from the catalog or `Intl` with the resolved locale,
  whole templates only. Lunar or festival campaign dates are
  host-supplied instants; the component never computes a religious
  calendar date and never labels an expected date as fixed.

## 13. Conflicts flagged for reconciliation

These are recorded, not silently resolved by invention. Where this
spec had to choose to be implementable, the choice and its basis are
stated; seat 85 (token alias pattern), audit seat 97, and the
component seats for promo-banner and campaign-slot own the final
rulings.

- **C1, icon key name.** `icons-status.md` delivers the bolt as
  `flash` with the gating law; `icon-manifest-contact-sheet.md`
  lists it as `bolt`. This spec uses `flash`, the key that carries
  the law. The registry must retire one name; appliers must not ship
  both as aliases.
- **C2, sale-soft tokens.** `colour-dark-cvd.md` defines
  `--bz-sale-soft` and `--bz-sale-text`; `colour-light.md` defines
  neither, and `badges-chips.md` uses a third name,
  `--bz-sale-soft-text`, with non-canonical literals. This component
  uses none of them, so it is implementable today; but the banner
  disclosure surface this component sits on may want a light
  sale-soft, and that token does not canonically exist. Seat 85 to
  settle names and the light value inside the semantic cap.
- **C3, gradient and sale colour on countdowns.** Phase 1 batch 1
  said "gradient confined to accent"; `colour-light.md` later bans
  sale colour on countdowns and marigold outside stars, and
  `focus-forced-colors.md` still describes removing a gradient from
  this component. This spec follows the colour law (no gradient, no
  sale colour, zero sale area) as the later, more specific ruling.
  The forced-colors mapping is satisfied by construction.
- **C4, progress bar expectation.** `focus-forced-colors.md` maps a
  progress fill for this component, implying a bar always exists.
  Phase 1 makes sold-progress conditional on real fresh counts. This
  spec follows Phase 1: the bar is conditional, and the
  forced-colors mapping applies when it renders.
- **C5, container for banner width.** Spacing law allows only named
  containers (`bz-shell`, `bz-results`, `bz-card`, `bz-panel`); a
  countdown inside a slim banner is narrower than the shell, so the
  wide two-column layout can trigger on shell width while the banner
  content box is narrow. Mitigation in this spec: the copy column is
  `minmax(0, 1fr)` and tiles never shrink, so the failure mode is a
  wrapped heading, not overflow. A `bz-banner` container would be
  cleaner; adding one is a spacing-seat decision, flagged here.
- **C6, digit size.** Legacy digits are 22px; `typography.md` fixes
  the `countdown` role at 16px and maps this component to it. This
  spec follows typography at every width. If a hero treatment is
  ever wanted, it needs a new type role, not a local size.
- **C7, thresholds and freshness bound.** Phase 1 names the phases
  but sets no ending-soon threshold and no staleness bound. This spec
  sets 60 minutes, 60 seconds, and 15 minutes as fixed mechanical
  values so behaviour is testable; audit may ratify or amend, but
  hosts may not configure them either way.
- **C8, ended persistence versus slot removal.** Phase 1 says ended
  persists and never restarts, and also that expired banner and
  countdown expire together. This spec reconciles: the component's
  ended render persists if retained; the slot decides removal of the
  whole block. The promo-banner and campaign-slot seats must confirm
  the same reconciliation from their side.

## 14. Migration from the legacy component

| Legacy | Redesign |
|---|---|
| `seconds` attribute, five-hour invented default | Deleted; offset-bearing `ends-at` required |
| `heading` default sale claim | No default; absent heading renders state and absolute line only |
| Emoji bolt | `flash` icon key, gated, removed at end/sold-out |
| Danger-to-accent gradient, white text, coloured shadow | Neutral surface, text-colour digits, shadow level 1, zero sale area |
| Hours/minutes/seconds only, hours unbounded | Days tile when applicable, stable tile count |
| No absolute end | Absolute line always, Asia/Dhaka, exact seconds when non-zero |
| Desaturated frozen timer after end | Bolt, tiles, progress removed; past-tense absolute line |
| `bz-countdown-end` with empty detail | Same name, identity payload, plus `bz-countdown-change` |
| Per-second screen-reader text update | Milestone-only polite announcements |
| Viewport media query at 480px | Named `bz-shell` container, allowlisted thresholds |
| Raw hex fallbacks throughout | Alias block, semantic tokens only, dark override |

Showcase and demo data for this component must use a real future
instant computed at showcase build or serve time and labelled as demo
data in the showcase chrome, never a hard-coded deadline that silently
expires into a permanently ended demo, and never demo counts presented
as a real campaign. Demo arithmetic, where shown, must be exact.

## 15. Acceptance checks for appliers

Each check is measurable in CI or in the standalone fixture. "Render"
means the shadow DOM and computed layout of the single file copied
alone outside the repository tree, zero console errors, zero network
beyond the one file.

### 15.1 Honesty gates

- FSC-01: With no attributes, with `ends-at` absent, malformed, or
  offset-less, and with `starts-at` at or after `ends-at`, the render
  is empty: no surface, no bolt, no digits, no heading. Grep of the
  file finds no `seconds` attribute handling and no default duration
  constant.
- FSC-02: With a valid future `ends-at`, the absolute line is present
  in the same block, full text colour, at least caption size, showing
  full date, time, and `(Asia/Dhaka)`; a deadline with non-zero
  seconds displays seconds. The `time` element `datetime` equals the
  supplied instant.
- FSC-03: The `flash` icon is present exactly in scheduled, live,
  ending-soon, and final-minute phases with the absolute line
  rendered, and absent from the DOM in ended, sold-out, loading,
  error, and empty renders. No emoji codepoint exists anywhere in the
  file; icons are referenced by key only.
- FSC-04: Advancing the clock past `ends-at` removes bolt, tiles, and
  progress in one patch, stops ticking, shows the past-tense absolute
  line, and fires `bz-countdown-end` exactly once with identity
  payload. Further clock movement changes nothing.
- FSC-05: Setting `sold-out` before the deadline produces the same
  removal immediately, with the sold-out word, and
  `bz-countdown-change` reason `sold-out`; clearing `sold-out` under
  the same version does not resurrect tiles.
- FSC-06: Changing `ends-at` after first render under the same
  campaign identity and version stops ticking and renders the error
  state with reason `deadline-moved`; the same change with a new
  version renders fresh.
- FSC-07: Progress row absent unless all three count fields are
  present, consistent, and under 15 minutes old; counts text exact
  and lakh-grouped; fill ratio equals sold over allocated within
  rendering tolerance; stale data hides the row on the detecting tick.
- FSC-08: No sale, accent, danger, or warning token, no gradient, no
  raw hex, and no primitive token appears in the component body CSS;
  sale-coloured area measures zero in screenshot pixel sampling at
  390 by 844.

### 15.2 Geometry and layout

- FSC-09: At containers 320, 360, 400, 560, 768, 1024, and 1200, in
  English and Bangla, LTR and RTL: no horizontal scroll, no clipped
  unit label, no truncated heading, tile minimum sizes held, gaps and
  padding equal to section 1.3 values within 1px.
- FSC-10: Tile count is stable from first render to ended for a
  campaign first rendered over and under 24 hours; digit changes and
  numeral-system toggles move no neighbouring element by more than
  1px.
- FSC-11: At 130 and 200 percent text, 320px container: tile row
  wraps as a unit, digits at or above the `countdown` role, absolute
  line fully readable, no overlap.
- FSC-12: Loading skeleton geometry matches the loaded geometry
  region for region; resolving loading changes no region height when
  tile count was reserved.

### 15.3 States and interaction

- FSC-13: Hover and active on surface and tiles change nothing;
  the component takes no tab stop without a terms link and exactly
  one with it; the link ring matches the double-ring geometry and is
  unclipped at every container width.
- FSC-14: `disabled` disables only the terms link; digits keep
  ticking in full text colour; no opacity below 1 on any time value
  in any state.
- FSC-15: Error render shows `error-cross`, kind word, and specific
  body with no bolt or digits; invalid data without `error` renders
  empty, not error.
- FSC-16: Ending-soon at 60 minutes and final-minute at 60 seconds
  change the state word only: computed colours, sizes, weights, and
  icon presence identical across the boundary.

### 15.4 Time behaviour

- FSC-17: Displayed remaining is the ceiling of true remaining;
  zero tiles never display before the deadline; the ended patch
  lands within one second after it.
- FSC-18: With device clock skewed by plus and minus 10 minutes and
  a valid `server-now`, displayed remaining matches server truth
  within one second; invalid `server-now` falls back to device time
  without blanking.
- FSC-19: Hidden-document and offscreen periods pause ticking work;
  on return the value is correct in one patch with no catch-up
  animation and no layout shift.
- FSC-20: Scheduled phase counts to `starts-at`, shows start and end
  absolute lines, and transitions to live at the start instant with
  one change event and one announcement.

### 15.5 Accessibility, themes, motion

- FSC-21: Tiles are `aria-hidden`; exactly one polite live region
  exists, rendered once; announcements fire only at the section 8.3
  milestones, never per second, never assertive; absolute line
  precedes tiles in reading order.
- FSC-22: Dark theme renders with identical token names and no
  role swaps; forced-colors render matches section 7.3 (Canvas
  surface, 2px CanvasText border, CanvasText digits, Highlight
  progress fill, LinkText terms link); greyscale screenshots keep
  every state distinguishable by word and structure alone.
- FSC-23: Reduced motion (media query and host override separately):
  digit swap absent, skeleton static, displayed values identical to
  full motion at every second boundary, ended render identical.
- FSC-24: Bangla locale with Latin and with Bengali numerals, and
  RTL with Bangla and Latin headings: unit labels untruncated,
  letter-spacing zero on Bangla, digit groups unreordered, `flash`
  unmirrored, layout mirrored by logical properties only. Physical
  property grep is clean outside the allowlist.

### 15.6 API and events

- FSC-25: Every attribute in section 11.1 has a working camelCase
  property, pre-upgrade capture works for each including `strings`,
  boolean attributes are presence-only, and `phase`/`remainingMs`
  are read-only and correct in every phase.
- FSC-26: Events are literal-named, bubble, are composed, carry
  identity first, fire after the DOM patch, never repeat for one
  transition, and do not re-fire on reconnect. No tick event exists.
- FSC-27: Terms link renders only with both `terms-href` and
  `terms-label` and an allowlisted scheme; otherwise no link and no
  invented label.
- FSC-28: Banner variant contributes no surface, border, radius,
  shadow, or padding; renders on neutral surfaces only in fixtures;
  expired-at-first-render banner fixture shows no live frame.
- FSC-29: Manifest cross-check passes both directions: observed
  attributes, literal event names and detail keys, icon keys
  (`flash`, `error-cross` only), states, and examples match the
  registry entry; README documents every attribute and event.
- FSC-30: Banned-copy grep over the defaults table and fixtures is
  clean; showcase demo deadline is computed and labelled as demo;
  no demo count, price, or deadline is presented as real.

## 16. Key decisions summary

1. The countdown is a neutral, text-colour instrument: no gradient,
   no sale colour, zero sale-area spend, urgency carried by state
   words at fixed thresholds and by nothing else.
2. The bolt is gated on a real deadline plus absolute end in text,
   and is removed, with tiles and progress, at ended and sold out.
3. The absolute end in Asia/Dhaka is inseparable from the relative
   value, exact to the second when the deadline is.
4. Deadline movement under one campaign version is rejected as an
   error; extension is a disclosed new version.
5. Sold progress is exact counts first, bar second, hidden when
   incomplete or stale; the component states time and supplied
   counts, and no other claim.
6. No slots, no CTA, no dismiss, no compact card variant, no tick
   event: the banner and campaign slot own commerce and arbitration;
   this component owns the clock and its honesty.
