# BazaarUI redesign — bz-promo-banner and bz-campaign-slot specification

Designer seat 35 of 100, Phase 2 (design). Design spec only; no product
code. This file is the complete redesign contract for `bz-promo-banner`
(redesign of the existing component) and `bz-campaign-slot` (new
arbitration surface) for Phase 3 appliers. It binds, and does not
restate as optional, the following delivered specifications:

- Phase 1 research integration: promo-banner ethics (structured gated
  claim, disclosure inseparable, campaign-slot arbitration, dismissal
  and frequency), flash-sale urgency ethics, coupon and voucher system,
  price presentation, trust claims, API and event grammar, Bangla and
  RTL readiness, dark-pattern ban list.
- Colour: `colour-light.md` and `colour-dark-cvd.md` are the only
  canonical colour values. This spec names tokens only and invents no
  hex value. Where another foundation spec shows a literal, it is an
  interface illustration, per the design-integration ruling.
- `spacing-layout.md` for every measurement and container threshold;
  `typography.md` for type roles, numerals, and the taka span;
  `radius-shadow-elevation.md` for radius, border, and shadow;
  `buttons.md` for CTA, ghost, and pending patterns; `badges-chips.md`
  for the sponsored label, commerce tag shape, and sale-area budget;
  `motion.md` section 6.18 for dismissal; `focus-forced-colors.md` for
  the focus ring and forced-colors mapping.
- `promo-illustration.md` for the closed `promo-` scene vocabulary,
  claim gating interplay, degradation ladder, and page caps. Scenes are
  referenced by key only in this spec; bodies are copied from that file
  by appliers, never redrawn and never supplied by hosts.
- `component-flash-sale-countdown.md` (sibling seat 34) for countdown
  binding, identical-instant disclosure, and expiry together. Its
  conflict C8 is confirmed from this side in section 17.

The current component is non-conforming in ways this spec deletes, not
restyles: it invents a heading and a CTA label when no data is given,
accepts free-text claims with no structured qualifiers, paints a
primary-to-accent gradient with white text and decorative circles,
renders a text-arrow glyph and a text cross instead of keyed icons,
lets a default slot replace the heading area (and with it any
disclosure), has no campaign identity, no dismissal persistence
contract, no expiry, no sponsored or personalisation labelling, and
hides itself on dismiss with an empty event payload. None of that
survives. There are no alias shims; the redesign ships in the one
breaking release Phase 1 prescribes, with a migration table (section 16).

## 0. The honesty law for these components

A promo banner is a factual claim about a benefit, not a decoration
and not a pressure device. Every rule in this section is a hard gate:
a render that breaks one is a defect, not a styling choice.

1. **Structured gated claim first.** A numeric or benefit claim
   renders its number only from complete structured fields (section 4).
   Free text never carries the number: the heading names the campaign,
   the component generates the claim line from fields, and the
   disclosure row qualifies it. A claim lacking qualifiers does not
   render its number; it degrades per section 4.5 or renders nothing.
2. **Disclosure is inseparable.** Eligibility, minimum spend, cap,
   code or auto-apply state, stacking, and the absolute end in
   Asia/Dhaka sit in the same visual block as the claim, at caption
   size or larger, in full text colour, never in a tooltip, never
   behind a terms link alone, never muted-only, and never removable
   by slotted content. The terms link supplements disclosure; it
   never substitutes for it.
3. **No data defaults.** Absent heading renders nothing. Absent CTA
   label renders no CTA. Absent campaign identity renders nothing.
   No invented prices, percents, deadlines, codes, eligibility, or
   urgency copy exists anywhere in either component, including
   catalog defaults and showcase fixtures.
4. **Art never carries the claim.** `promo-` scenes say "a sale", "a
   voucher", "new stock", "a shop" — never how much, until when, or
   for whom. When the claim gate fails, the scene degrades with it
   (section 5.3). Expired, dismissed, and suppressed campaigns render
   no scene.
5. **One hero, one slim, one countdown per page.** Arbitration is the
   campaign slot's job (section 9); the banner's job is to declare its
   tier and variant honestly and to render nothing when suppressed,
   dismissed, or expired. Promo, toast, and interstitial never
   co-present. Cart and checkout suppress marketplace and sponsored
   tiers.
6. **Dismissal is real and permanent for the version.** A dismissed
   campaign version never re-renders, on any surface, in any slot.
   A material change is a new version, disclosed as changed in text.
   Dismissal is never a negative personalisation signal, and
   confirm-shaming copy is banned in every catalog and fixture.
7. **Sponsored and personalised are labelled before the claim.**
   Sponsored requires a sponsor name and a label before the heading
   in reading order, and cannot mimic the marketplace hero.
   Personalisation requires a closed reason vocabulary and a plain
   adjacent sentence; bare "for you" copy is banned. A personalised
   price is never above the public price; the host attests this by
   supplying the claim, and the component never renders a
   personalised benefit without its reason.
8. **Expiry is together and final.** Banner, countdown, and art
   expire together at the same instant (section 10.3, confirming
   countdown conflict C8). Nothing restarts, loops, extends itself,
   or re-arms. An extension is a disclosed new campaign version.

## 1. Components and responsibilities

| Component | Owns | Never owns |
|---|---|---|
| `bz-promo-banner` | One campaign's claim, disclosure, CTA, dismiss control, scene selection, phase rendering | Page caps, frequency counting, other campaigns, toast timing |
| `bz-campaign-slot` | Arbitration among candidate banners, page-cap registry, tier suppression by surface, dismissal persistence, impression visibility | Claim content, claim gating, CTA behaviour, countdown ticking |
| `bz-flash-sale-countdown` | The clock, absolute end anchor, milestone announcements | Claim, CTA, dismissal (sibling spec) |
| Host | Campaign data, eligibility evaluation, frequency data, terms content, personalisation truth | Rendering disclosure away, inventing defaults inside components |

The banner renders correctly standalone (campaign page, seller page,
showcase fixture) with no slot ancestor. The slot composes banners
the host places in its light DOM; it does not render banner internals
itself, because each file is a single-file, zero-dependency component
and the slot must not duplicate the banner's claim logic. Arbitration
is by slot assignment: winners are assigned to the slot's named
regions, losers remain unassigned and therefore unrendered and absent
from the accessibility tree (section 9.4).

There is no separate `bz-campaign-hero` element. "Hero" is a banner
variant arbitrated by the slot. Phase 1 proposed a campaign-hero
component and `promo-illustration.md` lists it as a scene consumer;
this spec folds that role into `variant="hero"` so claim gating,
disclosure, and dismissal exist in exactly one implementation
(section 17, conflict P4).

## 2. Variants, tiers, and claim kinds

Three orthogonal axes. Every combination must render sanely or be
rejected by the gate matrix; the validator checks fixtures against
this section.

### 2.1 Variant (presentation)

| Variant | Use | Scene | Counts toward |
|---|---|---|---|
| `hero` | Marketplace or category campaign, page-leading | Hero scene, panel 320–560px | The one hero |
| `split` | Campaign with equal text/art weight, seller shop | Hero scene, 40–50% width desktop | The one hero |
| `slim` | Secondary campaign, sponsored, category strip | Slim motif or none | The one slim |
| `inline` | In-flow card inside results, account, wallet | Inline motif or none | The one slim |
| `coupon` | Collectable voucher or code offer | None; the voucher is the visual | The one slim, or owned-entitlement in cart/checkout |
| `neutral` | Service, safety, entitlement, announcement | None, ever | Tier rules, section 9.2 |

Variant is presentational and host-declared; an unknown variant
renders `inline` geometry (the narrow, neutral default) and is
validator-flagged. Variant never changes claim gating: a slim banner
carries the same disclosure as a hero, in full. Density is layout,
not honesty.

### 2.2 Tier (arbitration priority)

| Tier | Meaning | Dismissible | Surfaces |
|---|---|---|---|
| `service` | Service or safety alert (delivery disruption, account safety) | Host-declared; safety may be non-dismissible | All, outranks all |
| `owned` | Owned entitlement (collected voucher, account credit) | Yes | Cart and checkout only; elsewhere it is not a promo |
| `marketplace` | Marketplace campaign | Always | Browse surfaces; suppressed in cart/checkout |
| `category` | Category campaign | Always | Browse surfaces; suppressed in cart/checkout |
| `seller` | Seller campaign | Always | Seller and browse surfaces; suppressed in cart/checkout |
| `sponsored` | Paid placement | Always | Browse surfaces only; suppressed in cart/checkout |

Tier is data, not presentation: an unknown or absent tier on a
benefit claim renders nothing, because arbitration cannot rank an
undeclared campaign and a banner must not guess its own priority.
Marketplace and sponsored tiers are always dismissible (Phase 1):
the dismiss control renders even if the host omits `dismissible`,
and a host attempt to suppress it is ignored and validator-flagged.

### 2.3 Claim kind (structured benefit)

Closed vocabulary: `percent-off`, `amount-off`, `free-delivery`,
`cashback`, `voucher-collect`, `new-arrival`, `seller-shop`,
`service`, `neutral`. The kind drives the gate matrix (section 4.2),
the generated claim line (section 4.4), and scene selection
(section 5.2). An unknown kind renders nothing. `new-arrival`,
`seller-shop`, `service`, and `neutral` are non-numeric kinds: they
state no benefit number and therefore need no benefit qualifiers,
but they still require campaign identity, a heading, and — when
time-boxed — an absolute end in disclosure.

## 3. Anatomy

### 3.1 Regions

The banner has exactly nine regions, in this DOM order. Conditional
regions are absent from the DOM when their condition fails; they are
never rendered empty, hidden with opacity, or reserved as blank
space, except where section 8.4 reserves geometry during loading.

| # | Region | Contents | Condition |
|---|---|---|---|
| 1 | Label row | Sponsored label, personalisation reason, changed-version note, dismiss button at inline-end | Each item conditional; row absent if all absent and not dismissible |
| 2 | Heading | Host campaign name, heading element per `heading-level` | Always in a rendered banner |
| 3 | Claim line | Component-generated benefit statement from structured fields | Benefit kinds with a passed gate |
| 4 | Disclosure row | Eligibility, minimum, cap, code/auto state, stacking, absolute end, terms link | Always with a benefit claim; with non-numeric kinds when time-boxed or terms exist |
| 5 | Countdown slot | Host-placed `bz-flash-sale-countdown` in `variant="banner"` | Only sharing this campaign identity (section 10) |
| 6 | Action row | CTA (link or button), copy-code button for coupon variant | CTA only with host label; copy only with a code |
| 7 | Art panel | `promo-` scene by key, decorative | Per section 5; never coupon/neutral/sponsored-hero |
| 8 | Status line | Copy result, CTA pending or error text, disabled reason | Only in those states |
| 9 | Live region | Visually hidden polite status text | Always rendered once, mutated in place |

DOM order is reading order and tab order: label row (including
dismiss), heading, claim, disclosure with terms link, countdown,
actions. The art panel is last in DOM and `aria-hidden`; grid
placement moves it to the inline-end on wide containers without
changing reading order. Disclosure is never separated from the claim
by art, at any width, in either direction.

There is no default slot and no heading-area slot. The legacy default
slot is deleted: slotted content could replace the heading and, with
it, the claim and disclosure the heading anchors. Named slots exist
only for `countdown` and, in coupon variant, `voucher` (section 12.3).
Slot content cannot slot away disclosure, sponsored label,
personalisation reason, countdown, or dismiss control, because all
five are shadow-DOM regions the host cannot reach.

The whole banner is never one link. A banner contains a dismiss
button, a terms link, possibly a copy button and a countdown; nesting
those inside an anchor is invalid and unusable. The CTA is the link.
This overrides the whole-banner-link possibility mentioned in
`promo-illustration.md` section 10 (section 17, conflict P6).

### 3.2 Layout by container

Layout responds to the named `bz-shell` container only, at the
allowlisted thresholds of `spacing-layout.md` (360 / 400 / 480 / 560 /
768 / 900 / 1024 / 1200). No viewport queries, no invented thresholds,
no unnamed container queries. With no host container, the narrow
layout renders; that is the standalone-fixture contract, never a
broken layout. A dedicated `bz-banner` container would be cleaner for
slim banners inside narrow columns; adding one is a spacing-seat
decision, flagged in section 17 (conflict P9), and this spec is
implementable without it because every variant stacks safely.

**Hero and split, container below 768.** Single column: label row,
heading, claim line, disclosure row, countdown, action row, then art
panel full width at 3:2 aspect when the panel can reach 320px;
below a 320px panel the hero scene is not used and the banner
switches to the slim motif or text-only, per `promo-illustration.md`
section 5.4. Disclosure stays adjacent to the claim; art never sits
between claim and disclosure or between disclosure and CTA in reading
order, and visually art below the action row on mobile is permitted
only when the CTA remains above it.

**Hero and split, container 768 and up.** Two-column grid: text
column `minmax(0, 1fr)` at inline-start, art panel at inline-end.
Hero art panel is 320–560px wide; split art is 40–50% of banner
width. Column gap is `--bz-space-8` (24px). The text column wraps;
the art panel never shrinks below 320px in hero/split — if the
container cannot give text at least 320px plus gap plus a 320px
panel, the stacked layout applies instead. Text never overlaps art;
there is no gradient fade from art into text.

**Slim.** Single row on wide containers: text column, slim art
120–168px wide at inline-end full height, dismiss in the label row.
Below 560 container, slim art becomes the inline motif (72–96px) or
is removed when it would take the text column under 200px; the
banner is then text-only or carries one core icon at 20px. Slim is a
density, not a fixed height: the 56–80px height in
`promo-illustration.md` section 5.3 is a minimum envelope for a
one-line claim, and a slim banner with a wrapped disclosure grows
taller. Disclosure is never truncated, shrunk, or moved to fit an
80px box (section 17, conflict P5).

**Inline.** Card layout: padding `--bz-space-5` (12px) below 768,
`--bz-space-6` (16px) at 768 and up; inline motif 72–96px at
inline-end when present; action row wraps below disclosure.

**Coupon.** Text column plus code block: code in mono at `input`
size inside a dashed-border well, copy button at its inline-end,
collect or apply CTA in the action row. No scene art. An optional
slotted `bz-voucher-card` replaces the code block, never the
disclosure row.

**Neutral.** Icon tile at inline-start (44px box, 20px icon), text
column, optional CTA as link-button. No art, no sale colour, no
claim chip.

### 3.3 Exact measurements

All spacing is from the `--bz-space-*` scale. The only off-scale
literals permitted are the named exceptions of `spacing-layout.md`
section 1.4 (the 2px optical nudge) and the art-panel geometry
inherited from `promo-illustration.md`.

| Element | Measurement |
|---|---|
| Hero/split padding, container below 768 | `--bz-space-6` (16px) all sides |
| Hero/split padding, container 768 and up | `--bz-space-8` (24px) all sides (panel padding rule) |
| Slim padding | `--bz-space-5` (12px) block, `--bz-space-6` (16px) inline |
| Inline/coupon/neutral padding | `--bz-space-5` (12px), `--bz-space-6` (16px) at 768 and up |
| Label row gap; label to dismiss gap | `--bz-space-4` (8px); dismiss pushed to inline-end |
| Heading to claim line gap | `--bz-space-3` (6px) |
| Claim line to disclosure gap | `--bz-space-4` (8px) |
| Disclosure to countdown gap | `--bz-space-5` (12px) |
| Disclosure/countdown to action row gap | `--bz-space-6` (16px) |
| Action row gap (CTA to copy/terms) | `--bz-space-5` (12px) |
| Disclosure item separator gap | `--bz-space-4` (8px) inline, `--bz-space-2` (4px) block when wrapping |
| Dismiss button | `--bz-control-h-min` (44px) square hit area, `close` icon 20px, `--bz-radius-round` |
| CTA height | `--bz-control-h` (48px) hero/split/slim; `--bz-control-h-min` (44px) inline/coupon/neutral |
| CTA inline padding | `--bz-space-7` (20px); icon-to-label gap `--bz-space-4` (8px) |
| Terms link target | min-block-size `--bz-control-h-min` (44px floor) |
| Sponsored label padding | `--bz-space-2` (4px) block, `--bz-space-4` (8px) inline, `--bz-radius-pill` |
| Claim chip padding | `--bz-space-2` (4px) block, `--bz-space-4` (8px) inline, `--bz-radius-sm` (commerce tag) |
| Banner radius | `--bz-radius-lg` hero/split/slim; `--bz-radius-md` inline/coupon/neutral |
| Banner border | hairline, `--bz-border-width-hairline`; coupon code well dashed hairline |
| Banner shadow | `--bz-shadow-1` hero/split; `--bz-shadow-0` slim/inline/coupon/neutral in flow |
| Art panel aspect | 3:2 hero/split; slim motif full height; inline motif 72–96px wide |
| Neutral icon tile | 44px box, `--bz-radius-md`, icon 20px |

No component root carries a block-end margin; hosts own external
spacing. Reserved heights (section 9.5) are sized for Bangla
line-height first, so a language toggle never shifts layout.

### 3.4 Surface and separation

Hero/split: `--bz-surface-raised` fill, hairline `--bz-border`
border, `--bz-radius-lg`, `--bz-shadow-1` — the placed-feature row of
the radius-shadow mapping. Slim/inline/coupon: `--bz-surface` fill,
hairline `--bz-border`, no shadow in flow. Neutral service:
`--bz-primary-soft` fill with `--bz-primary-text` edge and heading
(the info treatment; info has no hue of its own). Neutral safety:
semantic tint by kind — warning tint with warning-text edge, danger
tint with danger-text edge — always with kind icon and kind word.

No gradient anywhere in either component, at any state, in either
theme: not behind text, not as an accent edge, not as an art fade.
The legacy primary-to-accent gradient deletes outright. The confined
accent gradient that Phase 1 batch 1 and `promo-illustration.md`
section 0.6 permit outside art is not used here, because the colour
law that followed it rations sale colour, bans marigold outside
stars, and requires disclosure on a neutral surface in full text
colour (section 17, conflict P3). There is no coloured glow shadow
and no decorative circle furniture.

Sale colour spend per banner is accounted, not vibes: the claim chip
(section 6.2) plus, in flash-sale art, the single tag edge. A hero
flash banner therefore carries two small sale elements whose combined
area stays inside the page budget (under 5 percent of viewport)
because the art tag edge is about 1.5 percent of the art panel and
the chip is a commerce tag; when a flash hero and a slim banner share
a page, the slim motif renders in its `calm` form with no sale
element (section 5.4), and the CTA is always primary teal, never
sale fill. Sale colour never fills a banner background, never colours
disclosure text, and never marks the countdown.

## 4. Structured claim and disclosure

### 4.1 Claim fields

The claim is structured data, supplied as flat attributes and mirrored
by a `claim` property object with identical field names in camelCase
(section 12). The component never evaluates eligibility, never
computes a discount from a percent, and never decides stacking
policy; the host supplies evaluated facts and the component renders
them exactly. Money is integer poisha with an explicit suffix, per
the voucher system. Percents are integers.

| Field | Type | Meaning |
|---|---|---|
| `claim-kind` | enum, section 2.3 | Benefit kind; drives gate, claim line, scene |
| `claim-percent` | int 1–99 | Percent off, or cashback percent; floored by host against lowest price in prior 30 days |
| `claim-amount-poisha` | money, positive int | Amount off, or cashback amount |
| `claim-cap-poisha` | money, positive int | Maximum saving; with `claim-cap-state` |
| `claim-cap-state` | enum `capped`, `uncapped` | Explicit cap state; absence is not "no cap" |
| `claim-min-spend-poisha` | money, non-negative int | Minimum eligible spend; with `claim-min-state` |
| `claim-min-state` | enum `minimum`, `none` | Explicit minimum state; absence is not "no minimum" |
| `claim-eligibility` | enum `all-customers`, `account`, `collected`, `category`, `seller`, `zone`, `payment-method`, `first-order` | Who or what qualifies, closed vocabulary |
| `claim-eligibility-label` | string | Host specifics beside the enum, e.g. category or zone name; required unless `all-customers` |
| `claim-scope` | enum `order`, `seller`, `category`, `product`, `delivery` | What the benefit applies to |
| `claim-code-state` | enum `code-required`, `auto-applied`, `collect-required`, `none` | How the benefit is obtained |
| `claim-code` | string | The typed code; only with `code-required` |
| `claim-stacking` | enum `stackable`, `exclusive` | Whether it combines with other offers |
| `claim-funder` | enum `marketplace`, `seller`, `bank`, `brand`, `payment-provider` | Guarantor named in disclosure |
| `claim-reference-basis` | enum `lowest-30d`, `mrp`, `previous` | Basis of any percent; only `lowest-30d` may generate a percent claim |
| `claim-up-to` | boolean, presence-only | Headline is a maximum, not a uniform benefit |
| `claim-eligible-count` | count, positive int | Eligible items; up-to substantiation denominator |
| `claim-at-max-count` | count, non-negative int | Eligible items actually at the maximum |
| `claim-duration` | enum `time-boxed`, `ongoing` | Whether a fixed end exists |
| `starts-at` | offset datetime | Campaign start; required for scheduled state |
| `ends-at` | offset datetime | Fixed end; required for time-boxed claims |
| `terms-href` | url, allowlisted schemes | Full terms target |
| `terms-label` | string | Visible terms link text |

Explicit-state fields (`claim-cap-state`, `claim-min-state`,
`claim-code-state`, `claim-duration`) exist so that "none" is a
stated fact, never an inference from absence. Absence means unknown,
and unknown fails the gate. This is the same discipline as
free-delivery charge states and stock axes: the component never
defaults a missing qualifier to the most generous reading.

### 4.2 Gate matrix

A benefit claim renders its number only when every required field for
its kind is present, valid, and consistent. "Required" below means
absent or invalid fails the gate (section 4.5).

| Requirement | percent-off | amount-off | free-delivery | cashback | voucher-collect |
|---|---|---|---|---|---|
| Percent or amount | percent | amount | — | percent or amount | percent or amount |
| Cap state; cap amount if capped | required | not applicable | not applicable | required | required if percent |
| Minimum state; amount if minimum | required | required | required (the threshold) | required | required |
| Eligibility enum; label unless all-customers | required | required | required, incl. zone scope | required | required |
| Scope | required | required | `delivery` | required | required |
| Code state; code if code-required | required | required | required | required | `collect-required` or `code-required` |
| Stacking | required | required | required | required | required |
| Funder | required | required | required | required | required |
| Reference basis `lowest-30d` | required | — | — | required if percent | required if percent |
| Ends-at (time-boxed) | required | required | required unless ongoing | required unless ongoing | required (collect-by) |
| Terms href and label | required | required | required | required | required |

Additional consistency rules, each a gate failure if broken:
percent outside 1–99; amount or cap not a positive integer poisha;
cap below the amount in an amount-off claim; minimum spend negative;
`starts-at` at or after `ends-at`; offset-less datetimes; a code
supplied without `code-required`, or `code-required` without a code;
`claim-up-to` without both substantiation counts (section 4.3);
a personalised claim without a reason (section 7.2); a sponsored
claim without a sponsor name (section 7.1).

Free-delivery and cashback programmes may be `ongoing` with no fixed
end, because a standing programme with an invented end date would be
the dishonest render. Ongoing claims disclose that state in words
(section 4.4), never carry a countdown, and never use urgency copy.
Percent-off, amount-off, and voucher-collect are always time-boxed:
a discount with no end is an evergreen claim and does not render its
number (section 17, conflict P10).

### 4.3 Up-to substantiation

"Up to" claims need appreciable-number substantiation against the
lowest price in the prior 30 days (Phase 1). The gate is mechanical:
`claim-at-max-count` divided by `claim-eligible-count` must be at
least 10 percent, both counts host-supplied and exact, and
`claim-reference-basis` must be `lowest-30d`. The component computes
only this ratio, only to pass or fail the gate; it never derives a
lower headline, because it does not know the distribution. Below the
floor, or with counts absent, the up-to number does not render and
the claim degrades (section 4.5). The disclosure row states the
substantiation in words: how many of how many eligible items are at
the maximum. Counts are exact and lakh-grouped, never compacted.

### 4.4 Claim line and disclosure generation

The claim line and disclosure row are generated from whole catalog
templates with named placeholders (section 11); no fragment
concatenation, no host free text inside either. The heading is host
text naming the campaign and must not itself state a number; a
heading containing a percent or money pattern is validator-flagged
in fixtures, and the gate-failure path never relies on parsing it
(section 4.5).

Claim line templates state the benefit and its largest qualifier in
one line, for example percent with cap, amount with minimum,
free delivery with threshold and scope, cashback with the
not-deducted-today fact. Cashback is post-purchase credit, never
subtracted from today's total, and the claim line says so; a
cashback headline that reads as money off today is coupon theatre.

Disclosure row items, in this order, each a whole template:
eligibility; minimum spend or its stated absence; cap or its stated
absence; code state (code value, auto-applied, or collect-first);
stacking; funder; up-to substantiation when applicable; absolute
start and end in Asia/Dhaka, or the ongoing statement; terms link.
Items are separated by a middot-style separator in text or by gap
when wrapping; the row wraps as text, items never truncate, and the
absolute end is a `time` element whose `datetime` is the exact host
instant. The end format matches the countdown sibling: full weekday,
day, month, year, hour and minute with meridiem, seconds appended
when the deadline's seconds are not zero, zone name in text. A
relative word may precede the date but never replaces it.

Disclosure typography: `caption` role (0.75rem) in Latin, `small`
role (0.8125rem) in Bangla, per `typography.md` section 4.3 — the
Phase 1 minimum of 12px is a floor, not a target, and Bangla
disclosure is set one step up. Colour is `--bz-text` in full, in
both themes, on the neutral banner surface. Disclosure never sits
on art, on a sale fill, on a tint that fails the declared contrast
pairs, or in `--bz-text-muted`.

### 4.5 Degradation ladder

Gate failure degrades in exactly this order; no step invents data:

1. **Full claim.** Gate passes: heading, claim line, disclosure,
   CTA if labelled, scene per section 5.
2. **Neutral heading only.** Gate fails and the host supplied
   `fallback-heading`: render the fallback heading with no claim
   line, no number anywhere, no flash-sale or voucher-collect scene,
   disclosure reduced to the absolute end and terms link when those
   are valid, CTA only if its label states no benefit. A
   new-arrival or seller-shop scene may remain only if the fallback
   heading genuinely announces new stock or a seller.
3. **Nothing.** Gate fails with no fallback heading, or heading,
   campaign identity, or tier absent: render nothing. No surface, no
   scene, no reserved height in standalone use; in a slot, reserved
   height resolves synchronously before first paint (section 9.5).

The fallback-heading mechanism is how "degrades to the neutral
heading only" is implementable without parsing host prose: the full
heading is used only when the gate passes, so a number smuggled into
heading text can never survive a failed gate (section 17, conflict
P11). Degradation is announced to the host through
`bz-promo-change` with reason `claim-degraded` and the list of
missing or invalid field names, so hosts can fix data instead of
shipping a silent neutral banner. It is not announced to the buyer:
there is nothing to act on.

### 4.6 What the banner never computes

Eligibility of this buyer, realised saving on this cart, stacking
outcome, and price after discount are host evaluations. The banner
states the offer's terms; the voucher card, coupon box, and price
summary state realised amounts. A banner percent is never applied
to card prices, never shown as a saving amount the host did not
supply, and never paired with a struck price inside the banner.

## 5. Illustration binding

### 5.1 Keys only

Scenes are referenced by key from the closed `promo-` vocabulary of
`promo-illustration.md`: `promo-flash-sale`,
`promo-voucher-collect`, `promo-new-arrival`, `promo-seller-shop`.
Hosts pass keys only, never path data, SVG markup, or art URLs.
Unknown key renders no art and reserves no space; unlike icons there
is no generic fallback scene, because a wrong promo picture implies
a wrong claim. The banner renders text-only.

### 5.2 Scene selection is derived, not free

| Claim kind | Scene | Variants |
|---|---|---|
| `percent-off`, `amount-off` (time-boxed sale) | `promo-flash-sale` | hero, split, slim, inline |
| `voucher-collect` | `promo-voucher-collect` | hero, split, slim, inline; never coupon variant |
| `new-arrival` | `promo-new-arrival` | hero, split, slim, inline |
| `seller-shop` | `promo-seller-shop` | hero, split, slim, inline |
| `free-delivery`, `cashback` | none by default; `promo-voucher-collect` only when collect-required | slim, inline |
| `service`, `neutral` | none | — |
| Sponsored, any kind | slim or inline motif of its kind only | slim, inline; never hero scene |

The host may set `illustration` to one of the four keys or `none`,
but the value must be allowed for the claim kind and variant in the
table; a disallowed combination renders no art and is
validator-flagged. A flash-sale scene beside a claim that is not a
time-boxed sale with a real fixed deadline does not render, whatever
the host asked for. Sponsored content never gets a hero scene: it
must not mimic the marketplace hero.

### 5.3 Degradation, expiry, dismissal

Art follows the claim: gate failure removes flash-sale and
voucher-collect scenes (the tag and voucher pictures themselves
promise a benefit); expired, sold-out, dismissed, and suppressed
campaigns render no scene; a greyed tag still implies an offer and
is banned. The expired render, where retained standalone, is text
on a neutral surface with no scene, no chip, and no CTA.

### 5.4 Sale budget and the calm motif

Per page, art sale area plus claim chips plus card discount tags
stays under 5 percent of the viewport. The slot owns this budget:
when a flash hero is present on the page, a slim or inline flash
motif on the same page renders in the manifest-recorded `calm` form
(tag edge and hole in ink and primary, no sale element). The slot
signals this by setting the banner's `art-calm` property; the banner
never guesses page composition itself. Standalone, `art-calm` is
host-settable. The claim chip is never calmed: it carries the number,
and the number is the claim.

### 5.5 Art accessibility and disclosure

Art is decorative beside its claim: `aria-hidden="true"`,
`focusable="false"`, no title, no role, no alt text. Alt text
repeating the claim is banned: it duplicates gated text and puts an
ungated number in an attribute. Art is never the sole content of a
link or button and is never separately clickable. If a host places a
scene beside a specific product, price, or seller claim such that a
shopper could read the parcels, shirt, or stall as that product or
shop, a visible "Illustration" label chip (neutral badge, caption
size, beside the panel, never on the art) is required, per
`promo-illustration.md` section 10; the host sets
`illustration-label` and the banner renders the catalog word.

## 6. Colour and typography token usage

### 6.1 Colour tokens (names only; values canonical in the colour specs)

| Element | Token |
|---|---|
| Hero/split surface | `--bz-surface-raised` |
| Slim/inline/coupon surface | `--bz-surface` |
| Neutral service surface | `--bz-primary-soft`, edge `--bz-primary-text` |
| Neutral warning / danger surface | `--bz-warning-tint` / `--bz-danger-tint`, edge `--bz-warning-text` / `--bz-danger-text` |
| Banner border | `--bz-border` (decorative; tier and shadow also separate) |
| Heading, claim line, disclosure text | `--bz-text` |
| Personalisation reason, changed note | `--bz-text` (a reason is never muted-only) |
| Sponsored label | `--bz-surface-muted` fill, `--bz-text`, `--bz-border-strong` hairline |
| Claim chip (percent) | `--bz-sale` fill, `--bz-on-sale` text |
| Claim amount (amount-off, cashback) | `--bz-text`, weight 700; no chip fill |
| CTA | `--bz-primary` fill, `--bz-on-primary` text, hover `--bz-primary-hover` |
| CTA pending | Same fill and label; spinner arc in `--bz-on-primary` |
| Dismiss button | Transparent fill, `--bz-text` icon; hover `--bz-surface-muted`; active `--bz-primary-soft` |
| Terms link | `--bz-primary-text`, persistent underline |
| Code well | `--bz-surface-inset` fill, `--bz-border-strong` dashed border, `--bz-text` code |
| Copy button | Secondary pattern: `--bz-surface`, `--bz-border-strong`, `--bz-text` |
| Neutral icon tile | `--bz-primary-soft` fill, `--bz-primary-text` icon (service); semantic tint and text pair by kind |
| Expired / sold-out surface | `--bz-surface-muted`, `--bz-text` heading and absolute line |
| Error surface | `--bz-danger-tint`, `--bz-danger-text` edge and heading, `--bz-text` body |
| Loading skeleton blocks | `--bz-surface-inset` on the variant surface |
| Focus ring | `--bz-focus-inner` plus `--bz-focus-ring`, double ring |

Banned in these components, without exception: any gradient;
`--bz-accent` (marigold is star fill only); `--bz-sale` as a
background, CTA fill, disclosure colour, or countdown colour;
`--bz-danger` and `--bz-warning` as marketing severities;
`--bz-saved`; category tints `--bz-cat-1` to `--bz-cat-6` as banner
washes; `--bz-scrim`; any `--bz-p-*` primitive; any raw hex; opacity
as a state signal. There is no canonical light `--bz-sale-soft`
token (countdown conflict C2), so no sale-tint disclosure surface is
specified; disclosure sits on the neutral banner surface, and seat 85
owns any future sale-soft name and value inside the semantic cap.
Likewise the sponsored label uses canonical surface-muted and text,
not the non-canonical sponsored tokens in `badges-chips.md`
(section 17, conflict P8). Declared contrast pairs in the canonical
tables cover every pairing above; appliers must not introduce a
pairing the matrix does not declare.

### 6.2 The claim chip

The percent chip is a commerce tag: `--bz-radius-sm` rectangle,
`badge` type role, tabular numerals, text generated from the gated
percent. It is the banner's one text sale element. Amount-off and
cashback amounts are `--bz-text` at weight 700 with no chip, because
money is text colour and a filled amount chip would spend sale area
on a figure that must be read, not spotted. The below-5-percent
suppression rule for discount tags applies to product cards, not to
a gated banner claim: a small percent with full disclosure is an
honest claim, and suppressing the number while keeping the heading
would be the misleading render.

### 6.3 Type roles

Per `typography.md` section 12, roles are fixed:

| Element | Role | Notes |
|---|---|---|
| Hero/split heading, container 768 and up | `display-sm` (1.75rem, 700) | `display` only when the banner is the page's one display surface and host sets `heading-size="display"` |
| Hero/split heading, below 768; slim heading | `h2` (1.25rem, 700) | Wraps; never ellipsised |
| Inline/coupon/neutral heading | `h3` (1.125rem, 600) | Visual role only; element level from `heading-level` |
| Claim line | `body` (0.9375rem, 400), benefit value 700 | Chip carries percent; amount weight 700 |
| Disclosure row | `caption` Latin, `small` Bangla | Full text colour; section 4.4 |
| Sponsored label, claim chip | `badge` (0.6875rem, 700) | Latin uppercase permitted for sponsored; Bangla as written |
| Personalisation reason, changed note | `small` (0.8125rem, 400) | Full text colour |
| CTA label | `button` role per buttons spec | Verb plus object; never ellipsis |
| Code | Mono stack at `input` size | Codes and IDs only; letter-spacing per typography |
| Terms link | `small`, weight 600 | Persistent underline |
| Status line, disabled reason | `small` | Reason in `--bz-text`, never muted-only |

No intermediate sizes, no weight above 700, no italic in claim,
disclosure, or labels. Heading tracking follows the role table for
Latin and is zero for Bangla.

### 6.4 Numerals and money

- Money fields are integer poisha; rendering is lakh grouping always
  (en-IN/bn-BD grouping, never en-BD), taka symbol prefix with no
  space inside its span, whole taka with no decimals, otherwise two
  decimals, no compact money. The component formats; it never rounds
  a host amount into a different amount.
- Percent, money, and code numerals default to Latin
  (`numerals="latn"`), as figures beside prices; prose counts and
  dates follow the locale default (Bengali digits for Bangla prose)
  unless `numerals` is set explicitly, in which case it governs all.
  Numeral system is decoupled from language, matching the countdown.
- `font-variant-numeric: tabular-nums` on claim, disclosure, chip,
  and counts. Every number, amount, percent, code, and date group is
  bidi-isolated so RTL text never reorders it. Accessible names spell
  taka and percent per the typography templates; the visible symbol
  is never the only carrier.

## 7. Sponsored, personalisation, and changed versions

### 7.1 Sponsored

`sponsored` is presence-only and requires `sponsor-name`. The label
renders in the label row, before the heading in DOM and reading
order, as the catalog word plus the sponsor name, in the sponsored
label treatment of section 6.1. It is never evicted, never slotted
away, and never reduced to an icon. Sponsored banners are slim or
inline only, carry no hero scene, are always dismissible, and rank
last in arbitration. A sponsored banner missing its sponsor name
renders nothing: an unlabelled paid placement is the defect this
rule exists to prevent, and a neutral-looking fallback would still
be the paid placement. The sponsor's mark never appears in art.

### 7.2 Personalisation

`personalised` is presence-only and requires `personalisation-reason`
from the closed vocabulary: `viewed-category`, `purchased-category`,
`saved-item`, `followed-seller`, `location`, `account-offer`,
`collected-voucher`. The reason renders as a plain catalog sentence
in the label row, adjacent to the claim, in full text colour — for
example the viewed-category template names the category from
`personalisation-label` when supplied. Bare "for you", "picked for
you", and equivalents are banned copy in catalogs and fixtures.
Personalised without a valid reason degrades the benefit claim
(section 4.5): a benefit whose targeting cannot be explained does
not render its number. Dismissal of a personalised banner is never
fed back as a negative signal by either component; what the host
does with the dismiss event is host policy, and the event payload
carries no inferred preference fields.

### 7.3 Changed versions

When a campaign returns as a new version after dismissal or expiry,
the host sets `changed-note` and the banner renders the catalog
changed template with the host's plain description of what changed
in the label row. A new version without a changed note, following a
dismissed or expired version of the same campaign id known to the
slot, is suppressed by the slot (section 9.3): silent material
change is the evergreen pattern in version clothing.

## 8. States

Two orthogonal axes: campaign phase (scheduled, live, expired,
sold-out, dismissed, suppressed) and interaction/presentation states
below. Every combination must render sanely; the matrix at the end
of this section is the acceptance matrix.

### 8.1 Default (live)

Label row as applicable, heading, claim line, disclosure row,
countdown if bound, action row, art per section 5. This is the
reference render for all geometry. Insertion is in flow with
reserved height; there is no entrance animation, pop-in, slide-in,
or fade-in for campaign banners in any motion mode. They are simply
present, or they are absent.

### 8.2 Hover

The banner surface is not interactive and has no hover state: no
lift, no shadow change, no cursor change, no art zoom. Hover
affordance on a non-action is a false promise, and the whole banner
is not a link (section 3.1). Interactive elements follow their
patterns: CTA fill moves to `--bz-primary-hover` with paint feedback
at most `--bz-duration-1` and no transform; dismiss ghost gains its
hover fill; terms link keeps its underline; copy button follows the
secondary pattern. Under reduced motion, hover paint is instant.

### 8.3 Active

CTA and copy press feedback is instant colour change with no layout
movement and no scale. The surface, claim chip, disclosure, and art
have no active state and must not depress or ripple. Pressing and
holding anywhere on the banner does nothing and must not pause,
extend, or otherwise affect the campaign clock.

### 8.4 Focus

Focus lands only on interactive elements, in DOM order: dismiss,
terms link, copy button, CTA — the order they appear in the regions,
with the action row last. Each shows the double ring (2px
`--bz-focus-inner`, 3px `--bz-focus-ring`, 5px footprint) from
`focus-forced-colors.md`, visible on surface, raised, muted, tint,
and art-adjacent backgrounds alike, never clipped by the banner
radius: interactive elements sit at least `--bz-space-2` (4px) from
any clipping edge, and the art panel's clipping never contains a
focusable element. Focus-visible follows the foundation decision
table. The banner itself is not focusable and takes no `tabindex`.
On dismissal, focus moves to the next logical element after the
banner (or its replacement), identically in both motion modes, per
`motion.md` section 6.18; focus is never dropped to the body when a
next element exists, and never stolen on phase change, arbitration
change, or expiry while the buyer is elsewhere.

### 8.5 Disabled

`disabled` is host-controlled and narrow: the CTA and copy button
are disabled with `aria-disabled`, removed from activation, label
and width preserved, and the reason rendered in the status line in
`--bz-text` when the host supplies `disabled-label`. The claim,
disclosure, absolute end, and dismiss control stay fully rendered
in full text colour: a disabled CTA must never hide the terms of an
offer or trap the buyer with an undismissable banner. Opacity as a
state signal is banned. A host that wants the campaign gone ends,
dismisses, or removes it; it does not disable the disclosure.

### 8.6 Loading

Host-controlled `loading` renders skeleton geometry matching the
variant: label row, heading, claim, and disclosure bars and the art
panel box at exact reserved geometry, `--bz-surface-inset` blocks,
`aria-hidden`, with `aria-busy` on the banner region and a status
text outside the busy region per the Phase 1 loading contract. No
heading claim, number, scene, chip, or CTA renders during loading,
because none of it is known yet. Shimmer follows the motion spec:
transform only, paused offscreen and on hidden document, static flat
blocks under reduced motion. Loading is time-bounded by the host,
which resolves it to data, error, or empty; a loading banner that
resolves to an already-expired or dismissed campaign renders the
expired state or nothing, never a flash of live claim. In a slot,
loading candidates hold their reserved height and arbitration
capacity so resolution causes no layout shift and no pop-in of a
second banner.

### 8.7 Error

Error is host-declared (`error` present with campaign identity) or a
copy/CTA action failure. Campaign error render: `--bz-danger-tint`
surface, `--bz-danger-text` edge and heading with the `error-cross`
icon and a kind word, body in `--bz-text` stating specifically that
the offer is unavailable and what the buyer can do, from the catalog
or host `error-label`. No claim number, no scene, no chip, no CTA.
Invalid claim data without a host error declaration degrades or
renders empty (section 4.5), never error: a buyer cannot act on a
host's malformed attribute and must not be shown a red panel for a
campaign that may not exist. Action errors (copy failed, collect
failed) render in the status line beside the action, keep the claim
and disclosure intact, state the money effect where relevant
(nothing was charged, nothing was collected), and offer the exact
next action. Error never uses sale colour; a broken offer is an
error, not a marketing severity.

### 8.8 Empty

No heading, no campaign identity, no tier, unknown claim kind,
sponsored without sponsor name, or a gate failure with no fallback
heading: the banner renders nothing. No surface, no scene, no
reserved height standalone. Empty is the honest render for absent
data and is not decorated with an illustration. In a slot, empty
candidates consume no capacity and the next candidate arbitrates in
their place before first paint.

### 8.9 Scheduled, expired, sold out, dismissed, suppressed

**Scheduled.** Before `starts-at`, the banner may render as a
scheduled announcement: heading, claim line only with the scheduled
state word and both absolute start and end in disclosure, no copy
implying the benefit is live or prices have changed, CTA only to a
preview or reminder the host labels as such. The countdown, if
bound, counts to the start under its own gate. At `starts-at` the
phase becomes live in one patch with one announcement.

**Expired.** At `ends-at`, claim, chip, scene, CTA, and countdown
expire together. In a slot, the whole block is removed (section
10.3). Standalone with `retain-ended`, the banner patches to the
neutral ended render: `--bz-surface-muted`, ended state word,
past-tense absolute line with the exact instant, no scene, no chip,
no CTA, dismiss still available. It persists until the host removes
it, never auto-hides after a delay, and never converts back to live
under the same campaign version.

**Sold out.** Host-declared `sold-out` produces the same removal
immediately, with the sold-out word, even though time remains,
because a live claim beside a gone offer implies otherwise. The
component does not infer sell-out from counts.

**Dismissed.** After a non-canceled dismiss, the banner hides with
the section 11 dismissal motion, focus moves per section 8.4, and
the version never re-renders. Host-set `dismissed` renders nothing
from first paint.

**Suppressed.** A candidate that loses arbitration is unassigned in
the slot and renders nothing, fires no impression, and is absent
from the accessibility tree. Suppression is not dismissal and is
never persisted as one.

### 8.10 State matrix

| Phase | Default | Hover | Active | Focus | Disabled | Loading | Error | Empty |
|---|---|---|---|---|---|---|---|---|
| Scheduled | state word, both absolutes, preview CTA only | controls only | controls only | double ring | CTA disabled, disclosure live | skeleton | error panel | nothing |
| Live | full claim and disclosure | controls only | controls only | double ring | CTA disabled, disclosure live | skeleton | error panel | nothing |
| Expired | slot removes block; standalone retained neutral ended | dismiss only | dismiss only | focus preserved or moved on removal | n/a | resolves to expired or nothing | error panel | nothing |
| Sold out | as expired, sold-out word | dismiss only | dismiss only | as expired | n/a | resolves to sold-out or nothing | error panel | nothing |
| Dismissed / suppressed | nothing renders | — | — | focus moved on dismiss | — | — | — | nothing |

## 9. Campaign slot arbitration, frequency, dismissal

### 9.1 Slot surfaces and candidates

`bz-campaign-slot` takes a `surface` attribute from the closed set
`home`, `category`, `product`, `search`, `seller`, `cart`,
`checkout`, `account`. Candidates are light-DOM `bz-promo-banner`
children, each declaring tier, variant, and campaign identity, plus
at most one `bz-flash-sale-countdown` child bound to a candidate.
The slot reads candidate declarations; it never rewrites claim data.

### 9.2 Priority and caps

Arbitration is deterministic and total. Candidates are ordered by
tier — `service` first, then `owned` (cart/checkout only), then
`marketplace`, then `category`, then `seller`, then `sponsored` —
then by host `priority` integer within tier, then by campaign id
lexically. Randomised order is banned. Page caps are then applied:
at most one hero-capacity banner (hero or split variant), at most
one slim-capacity banner (slim, inline, or coupon variant), at most
one countdown, and the countdown must belong to a winning banner.
A service banner occupies the slim capacity unless it is the only
banner, so a safety alert never silently evicts the hero without
the page knowing; a safety alert that must dominate is declared
hero variant by the host and wins hero capacity by tier.

Surface suppression: `cart` and `checkout` suppress `marketplace`,
`category`, `seller`, and `sponsored` tiers entirely; `owned`
renders only in `cart` and `checkout`; `service` renders anywhere.
Suppressed-by-surface candidates fire no impression and are reported
in the arbitration event with reason `surface`.

### 9.3 Page registry and co-presence

Multiple slots on one page share a registry under
`Symbol.for("bz.campaignSlotRegistry.v1")`, following the overlay
stack protocol precedent. Slots claim hero, slim, and countdown
capacity in DOM order; a later slot's candidate that would exceed a
cap is suppressed with reason `page-cap`. The registry also records
promo presence so toast and interstitial hosts can honour the
never-co-present rule; enforcing toast behaviour is the toast seat's
contract, and this spec flags the dependency rather than pretending
the slot controls other components (section 17, conflict P12).
Auto-rotation is banned: the slot never cycles candidates, never
cross-fades art under live claim text, and never replaces a visible
banner except on dismissal, expiry, or host data change. Any
carousel is a separate controlled component with pause and
stop-on-interaction, never in cart, checkout, or the LCP slot.

### 9.4 Assignment mechanics

Winners are assigned to the slot's `hero`, `slim`, and `countdown`
named regions in that visual order; losers are left unassigned.
Unassigned light-DOM children are not rendered and not in the
accessibility tree. The slot sets `art-calm` on a slim flash banner
when a flash hero wins on the page (section 5.4), and reports every
arbitration outcome in `bz-campaign-change` with winner and
suppressed identities and reasons: `tier`, `page-cap`, `surface`,
`dismissed`, `expired`, `frequency`, `changed-note-missing`,
`invalid`. Arbitration re-runs on candidate data change, dismissal,
and expiry, patching assignment in place without moving focus or
scroll; a replacement banner never steals focus.

### 9.5 Reserved height and synchronous resolution

Dismissal, expiry, frequency, and arbitration resolve synchronously
in `connectedCallback`, before first paint: a dismissed or expired
campaign never flashes live, and a losing candidate never paints.
The slot reserves height only from host data: `reserved-variant`
(`hero`, `slim`, `inline`, `none`) sizes the reservation from the
variant geometry at Bangla line-height, and late-arriving data
inserts in flow inside that reservation. Without a reservation, the
slot is height-auto and hosts accept the layout consequence; the
component invents no height. Insertion is always in flow — never
overlay, never interstitial, never covering content or the primary
action.

### 9.6 Frequency

Frequency is host data. Each candidate may declare
`frequency-max-impressions` (count) and `frequency-cooldown-hours`
(count) with host-supplied `frequency-seen-count` and
`frequency-last-seen-at` (offset datetime). The slot enforces the
declared cap against the supplied counts and suppresses with reason
`frequency` when exceeded; absent frequency data means no cap is
invented and none is enforced. The component performs no beacon,
analytics, fingerprinting, or cross-site tracking of any kind.

An impression is real visibility: at least 50 percent of the banner
inside the viewport for at least one continuous second, observed
locally. `bz-promo-impression` fires once per campaign version per
session at that moment, identity first, and never for suppressed,
dismissed, expired, or below-the-fold-unseen banners. Session
dedupe is in-memory in the page registry; persistence of impression
history across sessions is the host's, fed back through the
frequency fields.

### 9.7 Dismissal persistence

Dismissal requires campaign id and version; without both, a benefit
banner does not render (section 2.2), so there is no anonymous
dismissal to persist. The dismiss event is cancelable: a host may
veto, in which case the banner stays and nothing persists. On a
non-canceled dismiss, the slot persists when `persist-dismissal` is
present on the slot (opt-in), using one namespaced local key,
`bz-campaign-dismissals-v1`, holding a map from campaign id and
version to dismissal instant and campaign end. Entries expire at
campaign end and are pruned on read. Storage failure (private mode,
quota, disabled storage) falls back to in-memory session dismissal
and never blocks the dismiss or throws. Standalone banners with
`persist-dismissal` use the identical key and format, so a dismissal
on one surface is honoured on every surface. A dismissed version
never re-renders; a material change is a new version with a changed
note (section 7.3), and only then may the campaign appear again.

## 10. Countdown binding

### 10.1 Identity and adjacency

A countdown renders inside or immediately adjacent to the banner it
bounds, inside the same slot block, sharing `campaign-id` and
`campaign-version`, in `variant="banner"` contributing no surface of
its own. Orphan countdowns and evergreen adjacency are banned: a
countdown whose identity matches no winning banner is suppressed by
the slot, and a standalone banner fixture with a mismatched slotted
countdown is validator-flagged. The countdown sits in the disclosure
block region (region 5), on the neutral banner surface, never on
art, a sale fill, or a gradient.

### 10.2 Identical instant, duplicated absolute end

Host supplies the identical `ends-at` instant to banner disclosure
and countdown. Both render the absolute end in their own block by
design: disclosure qualifies the claim, the countdown anchors the
relative value. Mismatched instants between banner and countdown
are a host defect the pattern fixture must catch, because two
deadlines for one campaign is exactly the dark pattern these
components exist to prevent. The banner never renders ticking
digits itself and never duplicates the countdown's tiles, state
word, or bolt.

### 10.3 Expiry together — C8 confirmed

Countdown conflict C8 asked the promo-banner and campaign-slot seats
to confirm the reconciliation between "ended persists" and "expired
banner and countdown expire together". Confirmed, from this side:
**the component-level ended render persists if retained; the slot
removes the whole block by default.** Concretely: at `ends-at`, the
countdown patches to its ended render and fires its end event, the
banner patches claim, chip, scene, and CTA away in the same task,
and the slot then removes banner, countdown, and art together,
releasing page capacity. A host that keeps the block for the record
sets `retain-ended` on the slot or banner and gets the neutral
ended renders with no claim, art, CTA, or bolt. Already-expired at
first render resolves synchronously before first paint: no live
flash, no bolt, no tiles, then removal or the retained ended block.
Sold-out follows the same path. A dismissed version's countdown
never re-renders.

## 11. Icon usage, copy catalog, motion

### 11.1 Icon keys

Icons are referenced by key only, from the delivered icon specs. No
raw SVG strings, no emoji, no host-supplied icon attribute: the set
is closed, because gating is the component's to enforce.

| Key | Where | Size | Gating |
|---|---|---|---|
| `close` | Dismiss button | 20px | Dismissible banners; canonical key, `x` is retired |
| `arrow-right` | CTA, when host label is navigational | 18px | Flips in RTL; never beside a collect/apply verb |
| `ticket` | Coupon variant code block | 20px | Coupon variant only, with code text |
| `copy` | Copy-code button | 18px | With visible label, never icon-only |
| `check` | Copy success echo, auto-applied disclosure item | 16px | Host-confirmed copy only; word always present |
| `info-circle` | Neutral service tile, personalisation reason | 20px | With kind or reason word |
| `warning-triangle` | Neutral warning tile | 20px | With kind word; never marketing severity |
| `error-cross` | Error heading | 18px | Error state only, outline octagon |
| `tag` | Inline text-only fallback for a sale claim | 20px | Only when art is removed by width; with claim text |
| `percent` | Never as decoration | — | The chip carries the percent as text; the glyph adds nothing |
| `flash` | Never in the banner | — | Belongs to the countdown under its gate |
| `gift` | Never in the banner | — | Free-delivery is stated in text; windfall theatre banned |

Meaning is always paired with text. Icons are `aria-hidden` and
`focusable="false"`; the dismiss button's name comes from the catalog
template, not the glyph. RTL behaviour follows the registry:
`arrow-right` and `tag` flip; `close`, `ticket`, `copy`, `check`,
`info-circle`, `warning-triangle`, and `error-cross` keep.

### 11.2 Copy catalog

Whole templates with named placeholders, overridable through the
`strings` property, with built-in English and Bangla defaults. No
string literals outside the defaults table; no fragment
concatenation. Host heading, eligibility label, sponsor name, and
changed description are escaped data inserted into templates, never
markup.

| Key | English | Bangla |
|---|---|---|
| `sponsored` | Sponsored · {sponsor} | স্পনসর করা · {sponsor} |
| `dismiss` | Dismiss {campaign} promotion | {campaign} প্রমোশন বন্ধ করুন |
| `dismissed` | Promotion dismissed | প্রমোশন বন্ধ করা হয়েছে |
| `claim.percent` | {percent} percent off, up to {cap} | {percent} শতাংশ ছাড়, সর্বোচ্চ {cap} |
| `claim.percentUncapped` | {percent} percent off, no cap | {percent} শতাংশ ছাড়, কোনো সর্বোচ্চ সীমা নেই |
| `claim.percentUpTo` | Up to {percent} percent off, up to {cap} | সর্বোচ্চ {percent} শতাংশ পর্যন্ত ছাড়, সর্বোচ্চ {cap} |
| `claim.amount` | {amount} off | {amount} ছাড় |
| `claim.freeDelivery` | Free delivery on orders of {minimum} or more | {minimum} বা তার বেশি অর্ডারে ফ্রি ডেলিভারি |
| `claim.cashback` | {amount} cashback after delivery, not deducted today | ডেলিভারির পর {amount} ক্যাশব্যাক, আজকের মোট থেকে কাটা হবে না |
| `claim.collect` | Collect this voucher to use it later | পরে ব্যবহারের জন্য এই ভাউচারটি সংগ্রহ করুন |
| `disclosure.eligibility` | For {eligibility} | {eligibility}-এর জন্য |
| `disclosure.minimum` | Minimum spend {minimum} | সর্বনিম্ন খরচ {minimum} |
| `disclosure.noMinimum` | No minimum spend | সর্বনিম্ন খরচের শর্ত নেই |
| `disclosure.cap` | Maximum saving {cap} | সর্বোচ্চ সাশ্রয় {cap} |
| `disclosure.noCap` | No maximum saving cap | সর্বোচ্চ সাশ্রয়ের সীমা নেই |
| `disclosure.code` | Use code {code} | কোড ব্যবহার করুন {code} |
| `disclosure.autoApplied` | Applied automatically | স্বয়ংক্রিয়ভাবে প্রয়োগ হবে |
| `disclosure.collectFirst` | Collect first, then apply at checkout | আগে সংগ্রহ করুন, তারপর চেকআউটে প্রয়োগ করুন |
| `disclosure.stackable` | Can be combined with other offers | অন্য অফারের সঙ্গে মিলিয়ে ব্যবহার করা যাবে |
| `disclosure.exclusive` | Cannot be combined with other offers | অন্য অফারের সঙ্গে মিলিয়ে ব্যবহার করা যাবে না |
| `disclosure.funder` | Offer by {funder} | অফারটি দিচ্ছে {funder} |
| `disclosure.upTo` | {atMax} of {eligible} eligible items are at the maximum discount | যোগ্য {eligible}টি পণ্যের মধ্যে {atMax}টিতে সর্বোচ্চ ছাড় |
| `disclosure.ends` | Ends {date}, {time} (Asia/Dhaka) | শেষ হবে {date}, {time} (এশিয়া/ঢাকা) |
| `disclosure.starts` | Starts {date}, {time} (Asia/Dhaka) | শুরু হবে {date}, {time} (এশিয়া/ঢাকা) |
| `disclosure.ongoing` | Ongoing offer, no fixed end date | চলমান অফার, নির্দিষ্ট শেষের তারিখ নেই |
| `state.scheduled` | Scheduled | নির্ধারিত |
| `state.ended` | Ended {date}, {time} (Asia/Dhaka) | শেষ হয়েছে {date}, {time} (এশিয়া/ঢাকা) |
| `state.soldOut` | Sold out | স্টক শেষ |
| `changed` | Changed: {description} | পরিবর্তিত: {description} |
| `reason.viewedCategory` | Shown because you viewed {label} | আপনি {label} দেখেছেন বলে দেখানো হচ্ছে |
| `reason.purchasedCategory` | Shown because you bought from {label} | আপনি {label} থেকে কিনেছেন বলে দেখানো হচ্ছে |
| `reason.savedItem` | Shown because you saved an item | আপনি একটি পণ্য সংরক্ষণ করেছেন বলে দেখানো হচ্ছে |
| `reason.followedSeller` | Shown because you follow this seller | আপনি এই বিক্রেতাকে অনুসরণ করেন বলে দেখানো হচ্ছে |
| `reason.location` | Shown for delivery to {label} | {label}-এ ডেলিভারির জন্য দেখানো হচ্ছে |
| `reason.accountOffer` | An offer on your account | আপনার অ্যাকাউন্টের অফার |
| `reason.collectedVoucher` | A voucher you collected | আপনার সংগ্রহ করা ভাউচার |
| `copy.action` | Copy code | কোড কপি করুন |
| `copy.done` | Code copied | কোড কপি করা হয়েছে |
| `copy.failed` | Copy failed. Select the code and copy it manually. Nothing was charged. | কপি করা যায়নি। কোডটি নির্বাচন করে নিজে কপি করুন। কোনো টাকা কাটা হয়নি। |
| `error.unavailable` | This offer is unavailable | এই অফারটি এখন পাওয়া যাচ্ছে না |
| `illustration` | Illustration | চিত্র |

The validator's banned-copy greps apply to the defaults table and
fixtures: no hurry, no limited-time-only without the absolute end,
no almost-gone, no viewer or demand claims, no confirm-shaming, no
bare for-you, no exclamation-driven urgency.

### 11.3 Motion

Only three motions exist across both components, all from the
delivered motion system, all with end-state parity:

| Motion | Full | Reduced |
|---|---|---|
| Dismissal | Content fades opacity 1 to 0 and shifts translateY 0 to -8px at `--bz-duration-2`, `--bz-ease-exit`; removal and one-frame reflow at fade end | Instant removal, same-frame reflow |
| Control paint feedback | Colour transitions at most `--bz-duration-1` on CTA, dismiss, copy, terms | Instant |
| Skeleton shimmer | Transform sweep, paused offscreen/hidden | Static flat blocks |

Everything else is instant in both modes: insertion, arbitration
assignment, phase change, expiry removal, art appearance, claim
degradation. Banned outright: entrance animation of any kind, art
animation (draw-on, parallax, hover zoom, float, tag swing),
confetti on collect or expiry, pulse or throb on chip or countdown
adjacency, auto-rotation, animated height collapse, and any
animation of layout, filter, shadow, or background position. Promo
art is static only and byte-identical under reduced motion. The host
`motion` override can only add reduction, never countermand an OS
reduce setting.

## 12. API

Phase 1 grammar throughout: closed attribute types, one copied
parser per type, invalid renders unavailable or empty and never zero
or a default choice, no data defaults, identity echoed in events,
state attributes named `disabled`/`loading`/`error`, every attribute
has a camelCase property, pre-upgrade property capture, controlled
state, named slots only, private internals, literal event names in
`bz-entity-verb` form.

### 12.1 `bz-promo-banner` attributes and properties

| Attribute | Property | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `campaign-id` | `campaignId` | string | yes, for any render | none | Campaign identity; echoed in every event |
| `campaign-version` | `campaignVersion` | string | yes, for any render | none | Version identity; dismissal and extension key |
| `tier` | `tier` | enum, section 2.2 | yes, for benefit claims | none | Arbitration priority |
| `variant` | `variant` | enum, section 2.1 | no | `inline` | Presentation; presentational |
| `priority` | `priority` | int | no | none (tier, then id order) | Within-tier host order |
| `heading` | `heading` | string | yes, for any render | none, never invented | Campaign name, escaped data |
| `fallback-heading` | `fallbackHeading` | string | no | none | Neutral heading for degraded claim |
| `heading-level` | `headingLevel` | enum `2`–`6`, `none` | no | `2` hero/split, `3` others | Heading element level; presentational |
| `heading-size` | `headingSize` | enum `display`, `display-sm` | no | per section 6.3 | Hero display role opt-in |
| `claim-kind` | `claimKind` | enum, section 2.3 | yes, for benefit render | none | Structured claim kind |
| claim fields, section 4.1 | camelCase mirrors | per field | per gate matrix | none | Structured claim data |
| `starts-at`, `ends-at` | `startsAt`, `endsAt` | offset datetime | per gate matrix | none, never invented | Campaign instants |
| `terms-href`, `terms-label` | `termsHref`, `termsLabel` | url allowlisted, string | together, per gate | none | Terms link; both or neither renders |
| `cta-label` | `ctaLabel` | string | no | none (no CTA) | Verb-plus-object CTA text |
| `href` | `href` | url, allowlisted schemes | no | none (button intent) | CTA target; native navigation |
| `dismissible` | `dismissible` | boolean, presence-only | no | tier rules, section 2.2 | Shows dismiss where tier permits choice |
| `dismissed` | `dismissed` | boolean, presence-only | no | absent | Host-controlled dismissed state |
| `sold-out` | `soldOut` | boolean, presence-only | no | absent | Host-declared sell-out; controlled |
| `retain-ended` | `retainEnded` | boolean, presence-only | no | absent | Keep neutral ended render standalone |
| `sponsored`, `sponsor-name` | `sponsored`, `sponsorName` | boolean, string | together | absent | Paid placement labelling |
| `personalised`, `personalisation-reason`, `personalisation-label` | mirrors | boolean, enum, string | together | absent | Targeting disclosure |
| `changed-note` | `changedNote` | string | no | none | What changed in this version |
| `illustration` | `illustration` | enum, four `promo-` keys, `none` | no | derived, section 5.2 | Scene key override within allowance |
| `illustration-label` | `illustrationLabel` | boolean, presence-only | no | absent | Visible Illustration chip |
| `art-calm` | `artCalm` | boolean, presence-only | no | absent | Slim motif without sale element |
| `frequency-max-impressions`, `frequency-cooldown-hours`, `frequency-seen-count`, `frequency-last-seen-at` | mirrors | count, count, count, offset datetime | no | none | Host frequency data, section 9.6 |
| `persist-dismissal` | `persistDismissal` | boolean, presence-only | no | absent | Standalone dismissal persistence opt-in |
| `locale` | `locale` | enum `en`, `bn` | no | resolved: attribute, ancestor `lang`, document `lang`, English | Catalog selection |
| `numerals` | `numerals` | enum `latn`, `beng` | no | `latn` for figures; prose follows locale | Numeral system |
| `disabled`, `disabled-label` | `disabled`, `disabledLabel` | boolean, string | no | absent | CTA/copy disabled with reason |
| `loading` | `loading` | boolean, presence-only | no | absent | Host-controlled loading |
| `error`, `error-label` | `error`, `errorLabel` | boolean, string | no | absent | Host-declared error |
| `motion` | `motion` | enum `auto`, `reduce` | no | `auto` | Can only add reduction |

Property-only API: `claim` (object mirroring the section 4.1 fields;
setting it updates the same internal state as the flat attributes,
and the last write wins field by field), `strings` (catalog override
object; partial overrides merge per key, unknown keys ignored and
validator-flagged), and read-only derived properties `phase`
(`scheduled`, `live`, `expired`, `sold-out`, `dismissed`,
`degraded`, `loading`, `error`, `empty`) and `gate` (`passed`,
`degraded`, `empty`, with a `missingFields` array on the change
event). Derived properties are not settable. Pre-upgrade properties
are captured and applied at upgrade for every property above.

Deleted attributes, with no shim: the legacy default heading, the
legacy default CTA label, `subheading` (replaced by generated claim
and disclosure; free-text subheadings carried ungated claims), and
the default slot. An unknown attribute is ignored and
validator-flagged; an unknown presentational enum renders the narrow
neutral default, an unknown data enum renders empty.

### 12.2 `bz-campaign-slot` attributes and properties

| Attribute | Property | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `surface` | `surface` | enum, section 9.1 | yes | none (no arbitration, nothing renders) | Tier suppression context |
| `reserved-variant` | `reservedVariant` | enum `hero`, `slim`, `inline`, `none` | no | `none` | Reserved-height geometry |
| `persist-dismissal` | `persistDismissal` | boolean, presence-only | no | absent | Dismissal persistence opt-in |
| `retain-ended` | `retainEnded` | boolean, presence-only | no | absent | Keep ended block instead of removal |
| `locale`, `numerals`, `motion` | mirrors | as banner | no | resolved | Passed to candidates that do not set their own |

Read-only derived property `arbitration`: array of candidate
outcomes with identity, outcome (`winner-hero`, `winner-slim`,
`winner-countdown`, `suppressed`), and reason. The slot has no
heading, claim, or CTA of its own and renders no surface, border, or
padding; it is a layout and arbitration shell.

### 12.3 Slots and styling hooks

Banner named slots: `countdown` (one `bz-flash-sale-countdown`) and
`voucher` (coupon variant only, one `bz-voucher-card`). Slot
assignment of anything else is ignored and validator-flagged in
fixtures. Campaign-slot named regions: `hero`, `slim`, `countdown`,
assigned by the slot itself. Host styling is through semantic tokens
only; there are no `::part` hooks for claim, disclosure, chip, or
label, because per-part restyling is how disclosure gets shrunk and
urgency theatre returns. The host may size and position host
elements; internal geometry is the spec's.

### 12.4 Controlled state

Campaign data, dismissal state, sold-out, loading, error, and
disabled are host-controlled. The banner never mutates its own
attributes. Dismiss click emits the cancelable event first; only a
non-canceled dismiss hides the banner (presentation state) and lets
the slot persist. CTA with `href` performs native navigation and
also emits the activate event for host observation; CTA without
`href` emits the intent and the host acts. Collect and copy success
echoes appear only after host or clipboard confirmation, never
optimistically for coupon amount or entitlement. If claim fields
change after first render under an unchanged campaign id and
version in a way that changes the benefit, the banner treats it as
a silent material change: it degrades to the fallback heading or
empty, emits `bz-promo-change` with reason `claim-moved`, and waits
for a new version with a changed note. Deadline movement follows
the countdown sibling's rule identically.

### 12.5 Events

Literal names only, `bubbles` and `composed` required, identity
first and unlocalised in every payload, no-op suppression
everywhere, each event at most once per transition per campaign
version.

| Event | When | Cancelable | Detail |
|---|---|---|---|
| `bz-promo-activate` | CTA activated, link or button | no | `campaignId`, `campaignVersion`, `tier`, `variant`, `href` or null |
| `bz-promo-dismiss` | Dismiss activated, before hiding | yes | `campaignId`, `campaignVersion`, `tier`, `reason: "user"` |
| `bz-promo-impression` | Real visibility reached, section 9.6 | no | `campaignId`, `campaignVersion`, `tier`, `variant`, `surface` or null |
| `bz-promo-copy` | Code copy resolved | no | `campaignId`, `campaignVersion`, `status: "copied"` or `"failed"`; never the code itself in logs guidance |
| `bz-promo-change` | Phase or gate transition | no | `campaignId`, `campaignVersion`, `value`, `previousValue`, `reason`, `missingFields` when degraded |
| `bz-campaign-change` | Arbitration outcome changed | no | `surface`, `winners` identities, `suppressed` identities with reasons |

Legacy `bz-promo-cta` is renamed to `bz-promo-activate` at the
breaking release because `cta` is not a verb; legacy
`bz-promo-dismiss` keeps its name and gains identity payload and
cancelability. No dual-emit of side-effecting intents. Events fire
after the DOM patch that shows the new state, except the cancelable
dismiss, which fires before hiding so the host can veto. Reconnecting
does not re-fire impressions or transitions for the same version in
the same session.

## 13. Responsive, dark, forced-colors, reduced-motion

### 13.1 Mobile and desktop

Mobile is the stacked layout of section 3.2, not a reduced claim:
same disclosure items, same absolute end, same dismiss target, same
words. At a 320px container the heading wraps before it truncates
and is never ellipsised, because a truncated claim is a changed
claim; disclosure wraps item by item; the date and time group is
`nowrap` as a unit and wraps to its own line rather than breaking
inside the instant; the CTA takes the full text-column width below
360 container when its label plus icon cannot fit beside the copy
button, and grows in block size for a two-line Bangla label instead
of clipping. Desktop is the two-column hero/split and single-row
slim; nothing is desktop-only and no disclosure item is hidden on
mobile. There is no mini banner for cards or rails: a ticking or
claim-bearing strip on a product card would put campaign pressure
on every card, so card-level offer context stays in the card's own
price grammar.

### 13.2 Dark theme

Token names are identical; values come from `colour-dark-cvd.md`.
Elevation follows the dark lightness ladder: hero surface-raised
sits above surface, slim and inline surface above bg, expired
surface-muted one step lighter than surface, which is correct —
ended is a quieter panel distinguished by word and removal, not by
being darker. Claim chip, CTA, sponsored label, code well, and
semantic tints keep their token roles; no banner-specific dark
colour exists and no token swaps roles between themes. Art is a
token flip, not a redraw, per `promo-illustration.md` section 8.
Standalone dark precedence and the Light/Dark/System toggle follow
the colour spec; each component carries its alias block with the
dark override so it themes correctly copied alone.

### 13.3 Forced colors

Per the `focus-forced-colors.md` mapping for this component,
extended to the slot: gradient removed (there is none; satisfied by
construction), banner surface `Canvas` with `2px solid CanvasText`
border, heading, claim, disclosure, and reason text `CanvasText`,
sponsored label bordered `CanvasText` text, claim chip bordered
with its percent as text (never fill-only), CTA and copy button
button rule (`ButtonFace`, `ButtonText`, `ButtonBorder`), dismiss
ghost button gains a border, terms link `LinkText` with underline,
code well bordered with code in `CanvasText`, focus ring the
forced-colors `Highlight` outline construction. Art fills map to
`Canvas`, ink to `CanvasText`, sale edge to `Highlight`, per the
illustration spec; scenes remain nameable by outline alone.
`forced-color-adjust: none` is banned here. Skeleton blocks take
the forced-colors skeleton rule so loading geometry survives.
Expired, sold-out, and degraded states are structural removals and
are identical in forced colors.

### 13.4 Reduced motion

Per section 11.3: dismissal instant, paint feedback instant,
skeleton static, art byte- and pixel-identical, identical claim,
disclosure, focus destination, and final layout. Both triggers
(media query inside shadow DOM, host `motion` override) collapse
durations through the canonical reset block; the override can only
add reduction. No pulse, flash, or colour throb exists in either
mode to remove.

## 14. Accessibility

### 14.1 Semantics

- The banner is a `section` labelled by its heading element, or a
  plain `div` with heading structure where the host page already
  provides the landmark; it is never `role="banner"`, which is the
  page header landmark and would multiply landmarks per campaign.
  Neutral safety with host-declared urgency may use `role="alert"`
  once at insertion; ordinary promos use no live role at insertion,
  because a marketing claim must not interrupt.
- Reading order is DOM order: sponsored label and personalisation
  reason before the heading, claim before disclosure, disclosure
  before CTA. The dismiss button's accessible name is the catalog
  template naming the campaign; label-in-name is preserved for CTA,
  copy, and terms, and the terms name includes campaign context when
  the host label is generic.
- Disclosure is real text in a list or paragraph structure, never an
  image, never `aria-hidden`, never duplicated into an `aria-label`
  that can drift from the visible text. The claim chip's percent is
  text read in place; the claim line sentence carries the full
  benefit so the chip is redundant encoding, not the only signal.
- Art, skeleton, and decorative icons are `aria-hidden`. The code
  value is selectable text, read as characters, with the copy
  button naming the action.
- Accessible names spell taka, percent, and dates per the typography
  templates. Heading level comes from `heading-level` independent of
  visual role, so document outline stays correct at every variant.

### 14.2 Keyboard

Natural tab order through dismiss, terms, copy, and CTA; no roving
tabindex, no key handlers, no focus trap, no arrow-key behaviour.
Native anchors and buttons only; `role="button"` on a non-button is
a validator failure. Escape does not dismiss a banner: it is not a
dialog, and an Escape that silently removes content the buyer may
be reading is a trap. Focus management on dismissal, expiry, and
arbitration change follows section 8.4: moved deliberately on
dismissal, preserved or host-managed on removal, never stolen on
insertion or replacement.

### 14.3 Announcements

One visually hidden polite live region per banner, rendered once,
mutated in place, never inside a re-rendered subtree, clear-then-set
for repeats. It announces dismissal, copy result, scheduled-to-live,
expired and sold-out when the block is retained, and host-declared
error arrival. It never announces impression, arbitration
suppression, claim degradation, or per-second anything, and never
uses an assertive region except a host-declared safety alert at
insertion. Wording is whole catalog templates carrying campaign
context, so an announcement heard out of context still names the
offer it concerns.

### 14.4 Scaling and reflow

All sizes in rem; 130 and 200 percent text behaviour per
`typography.md` section 10: heading, claim, and disclosure wrap,
art panel moves below the text column when the text column would
crush, CTA label wraps to two lines and the button grows, dismiss
and copy targets stay at or above 44px, no horizontal scroll at
320px, no clipped disclosure. Touch floors are absolute in every
variant and density.

## 15. Bangla and RTL behaviour

- Locale resolution: `locale` attribute, then ancestor `lang`, then
  document `lang`, then English. The resolved locale sets `lang` on
  text regions so screen readers switch voice; `hyphens: manual`
  for Bangla, never `word-break: break-all` on Bangla prose,
  grapheme-safe handling of conjuncts and joiners in host text,
  passed through untouched.
- Bangla line-heights come from the type roles; reserved geometry
  uses Bangla boxes first. Disclosure is `small` in Bangla,
  sponsored label and chip grow rather than clip, heading tracking
  and uppercase transforms are off for Bangla, and the 30 percent
  expansion allowance is absorbed by wrapping, never by shrinking
  type below role size or dropping disclosure items.
- Numerals follow section 6.4: figures Latin by default, prose
  counts and dates by locale, host override governs all, both
  systems layout-tested. Money grouping is lakh in both systems.
- RTL: logical properties everywhere; label row, dismiss position,
  art panel, and action row mirror by inline direction; slim and
  inline art mirrors as a composition so it stays at inline-end,
  hero art is centred and does not mirror, trust-style motifs are
  not used here. Icon flipping follows section 11.1. Every amount,
  percent, code, date group, sponsor name, and eligibility label is
  bidi-isolated. Letter-spacing is zero for Bangla and any
  Arabic-script host text. Physical-property grep is clean outside
  the documented allowlist.
- Dates render in Asia/Dhaka in both locales with Bangla month and
  weekday names from the catalog or `Intl` with the resolved locale,
  whole templates only. Festival campaign dates are host-supplied
  instants; the component never computes a religious calendar date
  and never labels an expected date as fixed, and art never asserts
  a festival the claim text has not named.

## 16. Migration from the legacy component

| Legacy | Redesign |
|---|---|
| Default heading inventing a savings claim | No default; absent heading renders nothing |
| Default CTA label | No default; absent label renders no CTA |
| Free-text heading and subheading claims | Structured claim fields; generated claim and disclosure; `subheading` deleted |
| Default slot replacing heading area | Deleted; named `countdown` and `voucher` slots only |
| Primary-to-accent gradient, white text, decorative circles | Neutral surface, text-colour claim and disclosure, no gradient |
| Text arrow and text cross glyphs | `arrow-right` and `close` icon keys, paired with text |
| `dismissible` with 32px target, self-hide, empty payload | 44px target, cancelable identity event, slot persistence, focus move |
| No campaign identity, tier, or expiry | Required id and version, tier arbitration, expiry together |
| `bz-promo-cta` with empty detail | `bz-promo-activate` with identity payload |
| Viewport media query at 560px | Named `bz-shell` container, allowlisted thresholds |
| Raw hex fallbacks throughout | Alias block, semantic tokens only, dark override |
| No sponsored, personalisation, or frequency concept | Labelled, reasoned, host-frequency arbitration in the slot |

Showcase and demo data must use a labelled fictional campaign with
exact arithmetic, a deadline computed at showcase build or serve
time, and disclosure that satisfies the same gate as production;
a demo that teaches the cap with incomplete qualifiers teaches the
dark pattern. Demo percent, amount, and code values are never
presented as a real offer.

## 17. Conflicts flagged for reconciliation

Recorded, not silently resolved by invention. Where this spec had
to choose to be implementable, the choice and its basis are stated;
seat 85 (token alias pattern), audit seat 97, and the toast and
spacing seats own the final rulings named below.

- **P1, countdown C8 — confirmed.** Ended persistence versus slot
  removal reconciles as: component ended render persists if
  retained; slot removes the whole block by default. This spec
  takes the same side from the banner and slot direction
  (section 10.3). No divergence from the sibling spec.
- **P2, sale-soft tokens.** Countdown conflict C2 stands: dark
  defines `--bz-sale-soft` and `--bz-sale-text`, light defines
  neither, badges use a third name. This spec uses none of them;
  disclosure sits on the neutral surface and the chip uses canonical
  sale and on-sale. Seat 85 to settle names and the light value.
- **P3, confined gradient.** Phase 1 batch 1 and
  `promo-illustration.md` permit a confined accent gradient outside
  art; the later colour law rations sale colour, bans marigold
  outside stars, and requires neutral disclosure surfaces. This
  spec uses no gradient anywhere. Side taken: colour law, as the
  later and more specific ruling.
- **P4, campaign-hero component.** Phase 1 proposed `campaign-hero`
  and the illustration spec lists it as a scene consumer. This spec
  folds hero into a banner variant arbitrated by the slot, so
  gating exists once. If audit reinstates a separate element, it
  must reuse this spec's claim and disclosure contract verbatim.
- **P5, slim height.** `promo-illustration.md` gives slim banners a
  56–80px height envelope; a gated disclosure row cannot fit that
  envelope when it wraps, especially in Bangla. This spec treats
  the envelope as a minimum for one-line claims and lets slim grow.
  Side taken: disclosure inseparability over fixed height.
- **P6, whole-banner link.** `promo-illustration.md` section 10
  contemplates the whole banner as one link. With dismiss, terms,
  copy, and countdown inside, that nesting is invalid. This spec
  bans whole-banner links; the CTA is the link.
- **P7, sale-context CTA.** `buttons.md` permits a sale-fill CTA in
  a genuine sale context. In a banner that already carries a claim
  chip and possibly sale art, a sale CTA would break the page sale
  budget and spend colour on the action instead of the claim. This
  spec keeps the CTA primary teal always.
- **P8, sponsored and badge tokens.** `badges-chips.md` sponsored,
  sale-soft, and related token names and literals are
  non-canonical interface illustrations. This spec uses canonical
  surface-muted, text, and border-strong for the sponsored label.
  Seat 85 reconciles the badge token names.
- **P9, banner container.** Spacing law allows only named
  containers (`bz-shell`, `bz-results`, `bz-card`, `bz-panel`); a
  slim banner in a narrow column still queries shell width. This
  spec stacks safely under that constraint. A `bz-banner`
  container would be cleaner; adding one is a spacing-seat
  decision, matching countdown conflict C5.
- **P10, ongoing benefit claims.** Phase 1 requires ends-at among
  claim fields; standing free-delivery and cashback programmes
  have no honest fixed end. This spec requires an explicit
  `claim-duration` and permits `ongoing` only for those two kinds,
  disclosed in words, with no countdown or urgency copy. Percent,
  amount, and voucher claims remain always time-boxed.
- **P11, degraded heading.** Phase 1 says a claim lacking
  qualifiers degrades to the neutral heading only, but the heading
  is host free text that could itself contain the number. This
  spec adds `fallback-heading`: the full heading renders only when
  the gate passes. Side taken: gate integrity over API minimalism.
- **P12, toast and interstitial co-presence.** The slot records
  promo presence in the page registry, but cannot control toast or
  interstitial components from inside its shadow DOM. The toast
  seat must honour the registry; until it does, never-co-present is
  a host composition rule the pattern fixture checks.
- **P13, duplicated absolute end.** Banner disclosure and countdown
  both render the absolute end, by Phase 1 design. This spec keeps
  the duplication and requires identical instants (section 10.2);
  hosts must not treat either copy as removable.

## 18. Acceptance checks for appliers

Each check is measurable in CI or in the standalone fixture.
"Render" means the shadow DOM and computed layout of the single file
copied alone outside the repository tree, zero console errors, zero
network beyond the one file.

### 18.1 Honesty gates

- PB-01: With no attributes, with heading, campaign id, version, or
  tier absent, and with unknown claim kind, the render is empty: no
  surface, scene, chip, CTA, or dismiss. Grep finds no default
  heading, CTA, percent, amount, code, or deadline constant.
- PB-02: Each gate-matrix field removed in turn from a complete
  percent, amount, free-delivery, cashback, and voucher claim
  suppresses the number: with `fallback-heading` the neutral
  heading renders with no claim line and no flash or voucher scene;
  without it, nothing renders. `bz-promo-change` reports
  `claim-degraded` with the missing field names.
- PB-03: A complete claim renders disclosure in the same visual
  block at caption size or larger (small in Bangla), full
  `--bz-text`, containing eligibility, minimum or its stated
  absence, cap or its stated absence, code state, stacking, funder,
  and absolute end with `(Asia/Dhaka)`; the `time` element
  `datetime` equals the supplied instant, seconds shown when
  non-zero. No disclosure item exists only in a tooltip or behind
  the terms link.
- PB-04: Up-to claim below 10 percent at-max, or without counts, or
  without `lowest-30d` basis, renders no number; at or above the
  floor it renders with the exact substantiation sentence.
- PB-05: Sponsored without sponsor name renders nothing; with it,
  the label precedes the heading in DOM order, variant is slim or
  inline, no hero scene renders, and dismiss is present even when
  the host omits or negates `dismissible`. Personalised without a
  valid reason degrades the claim; with one, the reason sentence
  renders in full text colour before the claim.
- PB-06: No gradient, no accent, danger, or warning marketing
  colour, no sale background or CTA, no raw hex, and no primitive
  token in body CSS; sale-coloured area at 390 by 844 with a flash
  hero, claim chip, and calm slim banner stays under 5 percent of
  viewport by screenshot pixel sampling. No emoji codepoint exists
  anywhere in either file; icons and scenes are referenced by key
  only, and no host-supplied SVG or art URL is accepted.
- PB-07: Cashback claim line states not deducted today; free-delivery
  states threshold and scope; percent renders only with
  `lowest-30d` basis; ongoing duration renders the ongoing
  disclosure with no countdown and no urgency copy, and is rejected
  for percent, amount, and voucher kinds.

### 18.2 Arbitration, frequency, dismissal

- PB-08: A slot with service, owned, marketplace, category, seller,
  and sponsored candidates on browse and on cart surfaces assigns
  exactly the section 9.2 winners; cart and checkout suppress
  marketplace, category, seller, and sponsored; owned renders only
  in cart and checkout; suppressed candidates are unassigned,
  unrendered, absent from the accessibility tree, and reported with
  reasons in `bz-campaign-change`.
- PB-09: Two slots on one page never exceed one hero, one slim, and
  one countdown between them; the countdown belongs to a winning
  banner with matching identity; an orphan or mismatched countdown
  is suppressed. Order is deterministic across reloads with equal
  tiers and priorities.
- PB-10: Dismissal fires cancelable `bz-promo-dismiss` with identity
  before hiding; a vetoed dismiss keeps the banner and persists
  nothing; a confirmed dismiss hides with section 11.3 motion,
  moves focus to the next logical element, persists under the one
  namespaced key when opted in, and the version never re-renders on
  reload or in a second slot. Storage failure still dismisses for
  the session without throwing.
- PB-11: Frequency caps suppress with reason `frequency` only from
  supplied host counts; absent frequency data enforces nothing.
  Impression fires once per version per session only after 50
  percent visibility for one continuous second, and never for
  suppressed, dismissed, or unseen banners. No network, beacon, or
  fingerprinting code exists in either file.
- PB-12: Expired or dismissed candidates resolve before first paint
  with no live frame in a paint-timing fixture; reserved-variant
  geometry matches loaded geometry so late data causes no layout
  shift beyond 1px; insertion is in flow and never overlays content.

### 18.3 Countdown binding and expiry

- PB-13: Banner and countdown with identical identity and instant
  render both absolute ends with identical text instants; mismatched
  identity suppresses the countdown; the banner renders no ticking
  digits, tiles, state word, or bolt of its own.
- PB-14: Advancing the clock past `ends-at` removes claim, chip,
  scene, CTA, countdown, and bolt together; the slot removes the
  block and releases capacity; with `retain-ended` the neutral ended
  renders persist with past-tense absolutes and no claim. Sold-out
  before the deadline produces the same removal immediately.
  Further clock movement changes nothing and nothing restarts.
- PB-15: Changing benefit fields or `ends-at` after first render
  under the same id and version degrades or errors with reason
  `claim-moved` or the countdown deadline-moved path; the same
  change as a new version with a changed note renders fresh, and
  without a changed note after a dismissed version it is suppressed.

### 18.4 Geometry, states, interaction

- PB-16: At containers 320, 360, 400, 560, 768, 900, 1024, and
  1200, every variant, English and Bangla, LTR and RTL: no
  horizontal scroll, no truncated heading or disclosure item, art
  panel widths and paddings equal section 3.3 within 1px, text never
  overlaps art, disclosure never separated from claim by art.
- PB-17: Hover and active on surface, chip, disclosure, and art
  change nothing; controls follow their patterns with no layout
  shift; tab order is dismiss, terms, copy, CTA as present; every
  ring matches double-ring geometry and is unclipped at every width;
  dismiss, CTA, copy, and terms targets measure at least 44px.
- PB-18: `disabled` disables only CTA and copy, preserves labels,
  renders the reason in full text colour, and leaves claim,
  disclosure, and dismiss fully live; no opacity below 1 on any
  claim or disclosure text in any state.
- PB-19: Loading skeleton geometry matches loaded geometry region
  for region with no claim, number, scene, or CTA; error render
  shows `error-cross`, kind word, and specific body with no number
  or scene; invalid data without `error` degrades or renders empty,
  never error. Copy failure keeps claim and disclosure, states the
  money effect, and offers manual copy.
- PB-20: At 130 and 200 percent text, 320px container: disclosure
  fully readable, CTA label wraps and button grows, art stacks
  below text, no overlap, no clipped Bangla.

### 18.5 Accessibility, themes, motion, localisation

- PB-21: Sponsored label and reason precede heading in reading
  order; art and skeleton are `aria-hidden`; exactly one polite
  live region exists and announces only section 14.3 events, never
  assertive except declared safety; accessible names spell taka,
  percent, and dates and preserve label-in-name.
- PB-22: Dark theme renders with identical token names and no role
  swaps; forced-colors render matches section 13.3; greyscale
  screenshots keep sponsored, claim, expired, and error states
  distinguishable by word and structure alone.
- PB-23: Reduced motion by media query and by host override
  separately: dismissal instant with identical focus destination
  and final layout, art identical, skeleton static, no entrance
  motion in either mode.
- PB-24: Bangla locale with Latin and Bengali numerals, RTL with
  Bangla and Latin headings: disclosure at small role in Bangla,
  letter-spacing zero, amounts and codes bidi-isolated and
  unreordered, slim art mirrored as composition, hero art
  unmirrored, `arrow-right` flipped and `close` kept. Physical
  property grep is clean outside the allowlist.

### 18.6 API and events

- PB-25: Every attribute in sections 12.1 and 12.2 has a working
  camelCase property, pre-upgrade capture works including `claim`
  and `strings`, booleans are presence-only, and `phase`, `gate`,
  and `arbitration` are read-only and correct in every state.
- PB-26: Events are literal-named, bubble, are composed, carry
  identity first, fire in the section 12.5 order, never repeat for
  one transition, and do not re-fire on reconnect. Terms and CTA
  render only with their label and an allowlisted scheme; otherwise
  no link and no invented label.
- PB-27: Manifest cross-check passes both directions: observed
  attributes, literal event names and detail keys, icon keys
  (section 11.1 only), scene keys (four `promo-` keys only), states,
  and examples match the registry entries for both components;
  README documents every attribute and event.
- PB-28: Banned-copy grep over defaults and fixtures is clean;
  showcase campaign is labelled fictional with exact arithmetic and
  a computed deadline; no demo claim is presented as real.

## 19. Key decisions summary

1. The claim is structured and gated: the heading names the
   campaign, the component generates claim and disclosure from
   fields, and a number without qualifiers never renders.
2. Disclosure is inseparable shadow-DOM text in the same block, at
   caption or Bangla small, in full text colour; slots cannot remove
   it, the sponsored label, the reason, the countdown, or dismiss.
3. No gradient, no sale background or CTA, no marigold: neutral
   surfaces, one claim chip plus at most one art tag edge, page sale
   area under 5 percent, calm slim motif beside a flash hero.
4. Scene selection is derived from claim kind; art degrades,
   expires, and dismisses with the claim it illustrates.
5. The slot arbitrates deterministically — service, owned,
   marketplace, category, seller, sponsored — under one hero, one
   slim, one countdown per page, with surface suppression, host
   frequency data, real-visibility impressions, and opt-in dismissal
   persistence under one namespaced key.
6. Countdown C8 is confirmed: ended renders persist if retained,
   the slot removes banner, countdown, and art together by default,
   and a dismissed or expired version never re-renders.
