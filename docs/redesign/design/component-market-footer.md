# BazaarUI — `bz-market-footer` redesign specification

Seat 29, Phase 2 design. Design spec only; appliers implement from this
file. Zero emoji anywhere in this component, its demo data, or its
strings. Every glyph is a custom-built icon or illustration referenced
by key only; this spec contains no raw SVG and appliers copy no path
data from it.

Grounding, in precedence order:

1. Phase 1 `docs/redesign/research-integration.md` — market-footer
   directive (batch 2), footer trust and legal directive (batch 8),
   trust law, honesty law, API grammar (`bz-entity-verb`, no data
   defaults, controlled state), event grammar, Bangla and RTL
   directives, returns/refunds banned-claims ruling.
2. `docs/redesign/design-integration.md` — canonical-source ruling and
   batch 2 coordinator rulings R1–R5.
3. Foundations: `spacing-layout.md` section 5.4 (footer columns) and
   sections 1–4, 7; `colour-light.md` and `colour-dark-cvd.md` are the
   only canonical colour values — this spec names tokens and invents
   no hex; `typography.md` roles; `radius-shadow-elevation.md`;
   `motion.md`; `focus-forced-colors.md`; `buttons.md`; `inputs.md`
   (newsletter boundary only).
4. Icons and illustration: `icons-payment.md` (the six `pay-` marks),
   `promo-illustration.md` section 6 (the three `trust-` spots),
   `icons-status.md` (trust family), `icons-core-nav.md` and
   `icons-core-actions.md` (contact, disclosure, external keys),
   `icon-geometry-logo.md` section 10.8 (footer lockup size).
5. Current code `components/market-footer.js` is the migration source,
   not a design input. Its invented defaults are deleted by section 15.

## 0. Non-negotiable law for this slice

1. **Data-driven identity and accountability surface.** Every claim,
   credential, channel, link, payment method, legal item, and line of
   copy renders only from complete host data. Absent or invalid data
   renders nothing for that item or region — never a placeholder,
   never demo content, never a dead text label where a link was
   rejected.
2. **No invented legal claims.** The component composes claim text
   only from structured fields (section 6). It never authors a
   promise, a deadline, a price, a rating, a follower count, a
   copyright year, or a tax statement. Banned unqualified vocabulary
   (section 6.4) is validator-enforced and runtime-rejected inside
   composed claims.
3. **Generic payment marks with labels.** Payment chips use the closed
   `pay-` key set mapped from closed kinds (section 9). No provider
   logo, letter tile, monogram, brand colour, or per-provider tint.
   A provider may be named only as plain host text in the label, in
   identical type and colour to every other label.
4. **Trust spots illustrate, never promise.** A `trust-` spot appears
   only beside a complete structured claim, at most three per strip,
   one per claim, never repeated, never as a badge wall.
5. **Newsletter is not this component.** `bz-newsletter-signup` is a
   separate component composed into the named `newsletter` slot
   (section 8.1). The footer owns the slot boundary and nothing else:
   no form, no consent copy, no submit handling, no fallback form.
6. **44px floor.** Every interactive row, link, accordion trigger, and
   button is at least `--bz-control-h-min` (44px) in block size at
   every container width and density. Non-interactive payment chips
   are the single 32px exception from spacing-layout 5.4, and they
   must therefore never be links or buttons.
7. **Container queries own layout.** The footer queries the named
   `bz-shell` container at the allowlisted thresholds only
   (360 / 400 / 480 / 560 / 768 / 900 / 1024 / 1200). Viewport queries
   are banned inside the component. Standalone with no host container,
   the mobile layout renders; it is never a broken layout.
8. **Render once, patch in place.** Property updates patch nodes;
   focus, accordion state, and scroll position survive a data refresh
   that does not remove the focused item. No full innerHTML re-render
   on state change.

## 1. Purpose and region order

The footer answers four questions, in this fixed order, and no other
order is permitted regardless of the order host data arrives in:

| # | Region | Question it answers | Renders when |
|---|---|---|---|
| 1 | Assurance strip | What exactly is promised, by whom, with what limit and remedy? | 1–3 complete claims |
| 2 | Main grid | Who is this seller/marketplace, how do I reach them, where do I go next? | Identity, contact, any link column, or engage content present |
| 3 | Payment row | Which payment methods are accepted, with what scope and terms? | 1 or more complete payment items |
| 4 | Legal row | Which policies govern me, in which language, from when? | 1 or more complete legal items |
| 5 | Regulatory and bottom bar | What is the legal entity, its credentials, and the copyright/region note? | Legal name, credential, copyright, region/tax note, or back-to-top present |

Empty regions are omitted entirely: no heading, no divider, no
reserved height, no empty landmark. A footer with no renderable data
at all renders nothing (section 11, empty state) — it never renders
an empty-state illustration; a footer is chrome, not content.

Anatomy (desktop, all regions present; widths from section 2):

```
+------------------------------------------------------------------+
| ASSURANCE STRIP  (surface band, hairline below)                  |
| [spot] claim line + policy link | [spot] claim | [spot] claim    |
+------------------------------------------------------------------+
| MAIN GRID  (muted band)                                          |
| identity/contact | col A | col B | col C | engage                |
| brand, legal name| links | links | links | newsletter slot       |
| address, contact |       |       |       | app links, social     |
+------------------------------------------------------------------+
| PAYMENT ROW  heading, chips (icon + label), scope/terms notes    |
+------------------------------------------------------------------+
| LEGAL ROW    policy links with language/version/effective date   |
+------------------------------------------------------------------+
| BOTTOM BAR   credentials | copyright + region note | back-to-top |
+------------------------------------------------------------------+
```

DOM order equals visual order equals reading order at every width.
No CSS `order`, no grid placement that reorders focusable content
away from DOM sequence. The one permitted visual divergence is
none: identity first, then columns in host order, then engage, on
mobile and desktop alike.

## 2. Layout anatomy and exact measurements

All spacing is from the `--bz-space-*` scale; px figures are the
16px-root equivalents from spacing-layout section 1.1. The only
off-scale literals permitted are the named exceptions of
spacing-layout 1.4 (1px hairlines, 2px optical nudge, safe-area
insets inside `max()`/`calc()`, `100%`/`1fr`/`minmax()` sizing).

### 2.1 Shell

- Footer background is full-bleed. Inner content wrapper:
  `inline-size: min(100%, var(--bz-shell-max))` (1200px),
  `margin-inline: auto`, inline padding is the shell gutter rule of
  spacing-layout 3.3: `--bz-space-6` (16px) below viewport 560,
  `--bz-space-7` (20px) at 560–767, `--bz-space-8` (24px) at
  768–1023, `--bz-space-9` (32px) at 1024–1439, `--bz-space-10`
  (40px) at 1440 and up, each widened by
  `max(gutter, env(safe-area-inset-left), env(safe-area-inset-right))`
  applied symmetrically so the content column never shifts off-centre
  on a notched device in landscape.
- The footer adds no external margin. Hosts own spacing above it.
  Bottom-nav clearance when a fixed bottom nav is present is added
  by the shell (spacing-layout 6.4), never by the footer.
- Top edge: 1px hairline, `--bz-border`, full-bleed. No shadow, no
  radius on the footer itself; it is a band, not a card.

### 2.2 Region measurements

| Region | Block padding | Internal gaps | Divider |
|---|---|---|---|
| Assurance strip | `--bz-space-6` (16px) | claims gap `--bz-space-6` at 560+, stacked rows gap `--bz-space-5` (12px) below 560 | 1px `--bz-border` below |
| Main grid | `--bz-space-9` (32px) below 768, `--bz-space-11` (48px) at 768+ | grid gap per 2.3; identity stack gap `--bz-space-5` | none (band change carries it) |
| Payment row | `--bz-space-6` (16px) | heading to chips `--bz-space-4` (8px); chips gap `--bz-space-4` both axes; notes gap `--bz-space-3` (6px) | 1px `--bz-border` above |
| Legal row | `--bz-space-5` (12px) | inline gap `--bz-space-6` at 768+, stacked 44px rows below | 1px `--bz-border` above |
| Bottom bar | `--bz-space-6` (16px) plus `env(safe-area-inset-bottom)` | wrap gap `--bz-space-4` block, `--bz-space-8` (24px) inline | 1px `--bz-border` above |

A divider renders only between two rendered regions; the first
rendered region never carries a top divider inside the footer (the
footer top hairline of 2.1 is separate), and the last rendered
region never carries a bottom divider.

### 2.3 Main grid templates (spacing-layout 5.4, binding)

| `bz-shell` container | Template | Gap | Behaviour |
|---|---|---|---|
| below 560 | `1fr` stack: identity, link accordions, engage | `--bz-space-8` (24px) | Link columns are accordions (section 7.2), trigger rows 44px |
| 560–767 | `1fr 1fr` | `--bz-space-8` | 2 columns, no accordion; identity and engage each span as needed by auto-placement in DOM order |
| 768–1023 | `minmax(240px, 1.2fr) 1fr 1fr` | `--bz-space-8` | Identity + 2 link columns; engage full row below |
| 1024–1199 | `minmax(240px, 280px) repeat(3, minmax(120px, 1fr))` | `--bz-space-8` | Identity + 3 link columns; engage full row below |
| 1200 and up | `minmax(280px, 320px) repeat(3, 1fr) minmax(260px, 300px)` | `--bz-space-9` (32px) | Identity + 3 link columns + engage column; link columns at least 156px at 1200 |

Re-flow rules when regions are absent (auto-placement, no empty
reserved tracks):

- No engage content: the engage track is removed and link columns
  absorb its width; at 1200+ the template becomes identity plus
  `repeat(3, 1fr)` with the same gap.
- No identity/contact: link columns start at the inline-start edge;
  no blank first track.
- Fewer than 3 link columns: remaining columns widen to fill; a
  single column never stretches past `minmax(120px, 320px)` — surplus
  width goes to identity/engage, not to a cavernous link list.
- More than 3 link columns: columns 4+ wrap to a second grid row
  aligned under the link-column tracks (never under identity or
  engage). The showcase validator warns above 3; the component
  renders all supplied columns and silently drops none.
- Engage as full row (768–1199): newsletter slot, app links, and
  social links lay out as a wrapping row, gap `--bz-space-8`, each
  block `min-inline-size: min(260px, 100%)`.

### 2.4 Assurance strip layout

- 1 claim: single row, max-inline-size `--bz-shell-reading` (720px),
  inline-start aligned. It never stretches full width; a lone claim
  stretched to 1200px reads as a banner advertisement.
- 2 claims: `repeat(2, 1fr)` at 560+, stacked below.
- 3 claims: `repeat(3, 1fr)` gap `--bz-space-6` at 560+, stacked
  rows below 560 with gap `--bz-space-5`.
- Each claim: trust spot 96px wide (72px below 560) at inline-start,
  text block beside it, gap `--bz-space-5` (12px). Spot aspect is
  the delivered 120x90 viewBox; rendered height follows (72px at
  96 wide, 54px at 72 wide). Claims without a spot kind (section
  6.3) use a 24px status icon in the same slot, top-aligned with
  the claim heading line, gap `--bz-space-4`.
- Claim text block: kind heading (label role), composed claim line
  (body-sm), policy link row (44px target, section 6.2).

Conflict flagged (C1, section 17): spacing-layout 5.4 sizes the
assurance visual as a 24px icon; promo-illustration section 6 sizes
trust spots at 72–120px wide. This spec follows the illustration
spec for the three spot kinds and keeps 24px only for icon kinds.
Audit seat 97 ratifies or reverses; appliers build to this section.

### 2.5 Identity, contact, columns, engage internals

- Brand lockup row: optional host logo slot (section 5.1) at 28px
  block size, gap `--bz-space-3` (6px, the 0.25x-mark rule of
  icon-geometry-logo 10.8 at footer size), wordmark text 22px/700.
  The lockup row min-block-size is 44px when it is a home link.
- Identity stack gap `--bz-space-4` (8px) between lockup, legal
  name, blurb, address block, contact list; `--bz-space-5` before
  the contact list when an address precedes it.
- Contact rows: min-block-size 44px, icon 18px, icon-to-text gap
  `--bz-space-4`, text body-sm; hours/cost note on a second line in
  small role, indented to the text column
  (`padding-inline-start: calc(18px + var(--bz-space-4))`).
- Column heading: label-sm role, margin-block-end `--bz-space-4`
  (8px) at 560+; below 560 the heading is inside the 44px accordion
  trigger and carries no extra margin.
- Link rows: min-block-size `--bz-control-h-min` (44px), row gap 0
  (the 44px box is the spacing), text body-sm (14px), inline padding
  0, text vertically centred. External icon 14px after the label,
  gap `--bz-space-3`.
- Engage blocks stack gap `--bz-space-6`; app/social link rows are
  44px like column links.

### 2.6 Payment, legal, bottom internals

- Payment chips: block size 32px, inline padding `--bz-space-5`
  (12px), icon 18px, icon-to-label gap `--bz-space-4`, radius
  `--bz-radius-pill`, 1px border. Chips wrap; a chip never breaks
  its label across lines — long provider labels wrap the chip to
  the next row, and a label longer than the row truncates
  grapheme-safely with the full label in the chip `title` and in
  the accessible text (section 9.3).
- Payment notes (COD scope, EMI terms, fee note): small role,
  max-inline-size `--bz-shell-reading`; a note containing a link
  gives that link a 44px row.
- Legal links: small role (13px); below 768 each is a stacked 44px
  row; at 768+ inline with `--bz-space-6` gaps but each link keeps
  a 44px block-size hit area via padding-block, so the row is
  44px tall even though the text is 13px. Legal row is never
  accordioned, never collapsed behind a disclosure, at any width.
- Bottom bar: caption role (12px) for copyright/region/tax notes;
  credential lines small role with mono values (section 5.3);
  back-to-top is a 44px link row with `arrow-up` icon 18px.

## 3. Colour tokens (names only)

Canonical values live in `colour-light.md` / `colour-dark-cvd.md`.
Components consume semantic tokens through one private alias block
per the Phase 1 token architecture; body CSS uses aliases with no
fallbacks. No hex, no primitive `--bz-p-*`, no invented token name
appears in the component.

| Surface / element | Token |
|---|---|
| Footer band background | `--bz-surface-muted` |
| Assurance strip background | `--bz-surface` |
| Hairlines and dividers | `--bz-border` (decorative only) |
| Payment chip background / border | `--bz-surface` / `--bz-border-strong` |
| Payment chip icon and label | `--bz-text` |
| Brand wordmark, headings, claim kind heading | `--bz-text` |
| Body copy, claim line, address, contact value | `--bz-text` |
| Secondary meta: hours, version, effective date, copyright | `--bz-text-muted` |
| Column links, legal links at rest | `--bz-text-muted` |
| Link hover / active | `--bz-primary-text` plus underline |
| Inline policy, contact, terms links | `--bz-primary-text`, persistent underline |
| Contact and status icons | `--bz-primary-text` (contact), `--bz-text` (claim icon kinds) |
| Trust spot roles | Per promo-illustration 7.1: stage `--bz-primary-soft`, paper `--bz-surface`, ink `--bz-text`, band `--bz-primary`; no sale, accent, saved, or semantic colour in a spot |
| Accordion trigger at rest / expanded | `--bz-text` on transparent; expanded adds no fill — chevron rotation plus weight is the cue |
| Disabled link item | `--bz-text-muted` label, reason in `--bz-text-muted`; never a semantic colour |
| Error panel | `--bz-danger-tint` background, `--bz-danger-text` heading, `--bz-text` body, `error-cross` icon in `--bz-danger-text` |
| Skeleton blocks | `--bz-surface-inset` |
| Focus ring | `--bz-focus-inner` plus `--bz-focus-ring` double ring (section 14) |

Banned in this component: `--bz-accent` (marigold is stars only —
the legacy brand full-stop in accent is deleted), `--bz-sale` and
`--bz-saved` (nothing in a footer is a discount or a wishlist
state), category tints `--bz-cat-*`, `--bz-scrim`, and any
per-provider or per-social-network colour. Colour is never the
only signal: hover adds underline, expanded adds chevron rotation
and weight, error adds icon shape and heading word, disabled adds
a reason line.

Contrast obligations are the declared pairs of the canonical
tables: `--bz-text` and `--bz-text-muted` on both
`--bz-surface-muted` and `--bz-surface` at 4.5:1 or better,
`--bz-primary-text` on both surfaces at 4.5:1 or better,
`--bz-border-strong` chip boundary at 3:1 or better against the
muted band. If a host theme breaks a declared pair, that is a
theme failure surfaced by the CI contrast matrix, not something
the footer compensates for with local overrides.

## 4. Typography

Roles are from typography.md 3.2; no intermediate sizes.

| Element | Role | Notes |
|---|---|---|
| Wordmark | 22px / 700 (lockup exception, icon-geometry-logo 10.8) | Real text, never an image of text |
| Region and column headings | `label-sm` 12px / 600 | Latin uppercase with tracking per typography section 6; Bangla resets both (section 13) |
| Claim kind heading | `label` 14px / 600 | Sentence case, never uppercase — it names a promise |
| Claim line, blurb, address, contact value | `body-sm` 14px / 400 | Blurb max 42ch; claim line max 52ch |
| Column links, app/social links | `body-sm` 14px / 400 | Hover weight stays 400; underline is the cue, weight shift would reflow the column |
| Payment chip label | `body-sm` 14px / 600 | Provider name identical styling to kind label |
| Payment notes, hours, cost note, credential label | `small` 13px / 400 | |
| Credential value (DBID, licence, TIN, BIN) | `small` 13px, `--bz-font-mono` | IDs only; bidi-isolated; tabular |
| Legal links | `small` 13px / 400 | Version/effective-date suffix in `--bz-text-muted`, same size |
| Copyright, region note, tax note | `caption` 12px / 400 | Smallest prose size; never smaller |
| Retry button | `button` 15px / 600 | Per buttons.md secondary variant, 48px |

Font stack is the typography.md 1.1 sans stack with Bangla faces
structurally appended outside the host `--bz-font` override.
Weights 400–700 only; the legacy 800 wordmark is deleted. No
italic anywhere in the footer. Numerals: phone numbers, credential
values, and any order/ID text are Latin digits always; legal
effective dates and prose counts follow the `numerals` contract
(section 13). Tabular numerals on credential values and dates so
stacked lines align.

## 5. Identity, contact, and credentials

### 5.1 Identity block

Host data (`identity` object, section 15):

- `brandName` (string, required for the identity block): the
  trading name shown as the wordmark. No default. The legacy
  default "Bazaar" is deleted; absent brand name renders no
  wordmark, and if nothing else identity-like exists, no identity
  block.
- `homeHref` (url, optional): when present and allowlisted, the
  whole lockup is one home link whose accessible name is the
  visible brand name. When absent, the lockup is plain text.
- `logo` slot (optional): host-supplied brand mark. The library
  bazaar-arch mark is showcase attribution only and must never
  render as a host shop's logo (icon-geometry-logo 10.8). Slot
  content is constrained to 28px block size, inline size auto,
  `aria-hidden` by host contract since the wordmark carries the
  name; the footer sets `pointer-events: none` on slotted logo
  content so the lockup link owns the whole target.
- `legalName` (string, optional): the registered entity name,
  shown under the wordmark in body-sm strong, labelled by the
  strings catalog (`identity.legalNameLabel`, default "Legal
  name") only when it differs from `brandName`; when identical to
  the brand name it renders once, unlabelled, to avoid stutter.
  Legal name is never substituted by brand name in the bottom
  bar, and brand name is never presented as the legal entity.
- `blurb` (string, optional): host prose, max 42ch, body-sm,
  `--bz-text-muted`. No default blurb; the legacy "delivered fast
  at fair prices" line is banned vocabulary and deleted. A blurb
  containing banned unqualified vocabulary (6.4) is rejected
  whole — the identity block renders without it.

### 5.2 Addresses and contact channels

- `addresses`: array of `{ id, kind, lines[], city?, postalCode? }`
  where kind is closed: `registered`, `office`, `warehouse`,
  `returns`. Each address is labelled by function from the strings
  catalog ("Registered address", "Office", "Warehouse", "Returns
  address"); an unlabelled address never renders, because a buyer
  cannot tell a warehouse from a head office. Lines render as
  host text, one per line, `address` element semantics
  (section 14). Postal code is host text; the component formats
  nothing.
- `contact`: array of channels, closed kinds: `support-phone`,
  `complaints-phone`, `email`, `live-chat`, `help-centre`.
  Complaints is a distinct kind from support and renders with its
  own label; merging them into one "contact us" row is banned.
  Each channel: `{ id, kind, label, value, href?, hours?,
  costNote? }`.
  - `label` is host text naming the channel purpose; `value` is
    the display string (phone number, email address, or chat
    name). Both required.
  - Icons by kind: `phone` for both phone kinds, `mail` for
    email, `chat` for live-chat, `help` for help-centre. Icon
    18px, `aria-hidden`, meaning carried by label plus value.
  - Href derivation: phone kinds derive `tel:` from a value that
    normalises to an international or BD national number
    (Bengali digits folded for the href, display value untouched);
    email derives `mailto:` from a syntactically valid address;
    live-chat and help-centre require an explicit allowlisted
    `href`. A channel whose href cannot be derived or validated
    renders as plain text only if it is a phone or email value a
    buyer can still copy; live-chat/help-centre without a valid
    href are omitted entirely — a chat row that opens nothing is
    a dead end.
  - `hours`: `{ alwaysOpen: true }` or `{ daysLabel, opens,
    closes, timezone }`. "24/7" copy (strings catalog
    `contact.alwaysOpen`) renders only when `alwaysOpen` is
    asserted for that channel; it is never inferred from missing
    hours. Structured hours render as days label plus open–close
    times plus timezone name, all host-supplied; the component
    computes no open-now badge, because a client clock in another
    timezone would lie. Times render in the locale hour cycle;
    the timezone string is host text (for example "Asia/Dhaka")
    and is never defaulted.
  - `costNote`: host text stating call cost where a number is not
    free to call (for example a short-code charge). Rendered in
    the note line; absence asserts nothing and renders nothing.
- Contact order is host order. The component never sorts channels
  or promotes chat over phone.

### 5.3 Credentials (regulatory identity)

`credentials`: array of `{ id, kind, value, issuer?, validUntil?,
showInFooter? }`, closed kinds: `dbid`, `trade-licence`, `tin`,
`bin`.

- `dbid` is the primary credential and renders first when present,
  labelled from the strings catalog ("DBID"), value in mono.
- `trade-licence` requires `issuer` and `validUntil` (ISO date);
  a licence without issuer or validity does not render. It
  renders as label, value, issuer, and "valid until" date. An
  expired licence is suppressed: when the host-supplied `as-of`
  date (section 15) is after `validUntil`, the credential is
  omitted. The component never reads the client clock for this;
  without `as-of`, the licence renders with its validity date
  visible so the buyer can judge — suppression without a trusted
  date would itself be an unverifiable claim.
- `tin` and `bin` render only when `showInFooter` is explicitly
  true; they are opt-in because publishing them is the entity's
  choice, not the library's.
- Never rendered, in any field: national ID numbers, licence
  images or scans, personal phone numbers of named individuals.
  The schema has no field for them; validator rejects demo data
  containing them.
- Credentials live in the bottom bar (region 5), not the identity
  block: they are regulatory facts, not brand dressing. When the
  bottom bar would otherwise be empty but credentials exist, the
  bottom bar renders with credentials alone.

## 6. Assurance strip — structured claims and trust spots

### 6.1 Claim schema and gating

`claims`: array, maximum 3 rendered. Each claim:
`{ id, kind, guarantor, scope, limit, remedy, policyHref,
policyLabel }`. Closed kinds: `delivery`, `returns`, `cod`,
`protection`, `warranty`, `authenticity`.

A claim renders only when every field is present and non-empty and
`policyHref` passes the allowlist (section 15.4). Any missing part
omits the whole claim — there is no degraded headline-only form,
no free-text headline field in the schema, and no demo claim. A
fourth claim is not rendered and not silently dropped: the
validator fails showcase/host fixtures above 3, and at runtime
claims beyond the third are omitted in host order (first three
win) so layout never breaks. Duplicate kinds: only the first of a
kind renders; two return promises with different limits are a host
data error, and showing both would let the buyer pick the better
one.

### 6.2 Composed visible line

The visible claim line is composed from the four parts by a
whole-template string from the catalog, never by fragment
concatenation in code:

- Template `claim.line` (English default):
  "{guarantor} covers {scope}, up to {limit}. If it goes wrong:
  {remedy}."
- The kind heading is the catalog name of the kind ("Delivery",
  "Returns", "Cash on delivery", "Buyer protection", "Warranty",
  "Authenticity"), overridable per locale, never host free text —
  a host cannot rename a returns claim "Easy returns".
- Below the line, the policy link: host `policyLabel` text plus
  `chevron-right` icon 14px (flips in RTL), 44px row,
  `--bz-primary-text`, persistent underline. The link is part of
  the claim; a claim whose policy link is rejected does not
  render at all (6.1).
- All four parts are host text, escaped as data, length-capped by
  the validator (guarantor 60 chars, scope 120, limit 80, remedy
  160) so the strip cannot become a policy page. Overflow in the
  browser wraps; it never truncates a limit or remedy, because a
  truncated limit is a false claim.

### 6.3 Spot and icon mapping

| Kind | Visual key | Size |
|---|---|---|
| `delivery` | `trust-delivery` spot | 96px wide, 72px below 560 |
| `returns` | `trust-returns` spot | 96px wide, 72px below 560 |
| `cod` | `trust-cod` spot | 96px wide, 72px below 560 |
| `protection` | `shield-check` icon | 24px |
| `warranty` | `award` icon | 24px |
| `authenticity` | `verified-seal` icon | 24px |

Rules from promo-illustration section 6 and icons-status section 0
apply unchanged: spots are `aria-hidden` decoration beside text,
never without the composed line, never repeated on the page (the
footer renders each spot key at most once because duplicate kinds
are suppressed), no shield/check/padlock/star inside a spot, arc
and geometry fixed in RTL (`keep`). Icon kinds pair glyph plus
kind heading plus composed line; the glyph alone claims nothing.
One trust visual per claim; stacking a spot and a shield on the
same claim is banned. `shield` (empty) is never used here — an
empty shield beside a promise reads as the promise itself.

### 6.4 Banned unqualified vocabulary

The following, case-insensitive, in a composed claim line, a
blurb, a payment label/note, or demo data, cause rejection of
that item (runtime) and validator failure (fixtures): "secure
payments", "easy returns", "100% safe", "100% genuine", "trusted
by millions", "fast delivery", "fair prices", "nationwide COD",
"guaranteed delivery", "best prices", "risk-free", "hassle-free".
The list is closed in this spec; additions are a design decision
recorded here, not an applier choice. Legal names, addresses, and
host policy labels are not scanned — a company legally named with
one of these words is a fact, not a claim.

## 7. Link columns

### 7.1 Column and link schema

`columns`: array of `{ id, kind?, title, links[] }`. Kind is
closed and optional: `shop`, `help`, `company`, `seller`,
`custom`. Kind is identity for events and validator checks (a
seller column is expected to exist on a marketplace footer; its
absence is a host decision the validator reports, not a runtime
error). `title` is host text, required. Each link:
`{ id, label, href, lang?, external?, disabled?, disabledReason? }`.

- `href` is required and allowlisted (15.4). A link with a
  missing or rejected href is omitted — the legacy plain-text
  link rendering is deleted, because dead text styled as a link
  is a broken promise. A column whose links all reject renders
  nothing, heading included.
- `label` is host text, required, grapheme-safe truncation only
  past 48 characters with full label in `title`.
- `lang` marks a link whose target language differs from the
  page (for example a Bangla help page from an English footer);
  it sets `lang` and `hreflang` on the anchor.
- `external: true` adds the `external` icon 14px and the
  visually-hidden suffix from the catalog ("opens in a new tab")
  only when the link also opens a new tab; external same-tab
  links get the icon without the suffix. New-tab behaviour is
  host opt-in per link (`target: "_blank"` is the only permitted
  target value) and always carries `rel="noopener noreferrer"`.
- Duplicate link ids within the footer: first wins, later
  duplicates omitted, validator error in fixtures. Identity must
  be stable for events.

### 7.2 Mobile accordion (below container 560 only)

- Each column becomes a disclosure: heading inside a real
  `<button>`, 44px min-block-size, full inline width, title at
  inline-start, `chevron-down` icon 18px at inline-end, hairline
  `--bz-border` below each closed column.
- Expanded state is host-controllable via `expandedColumns`
  (array of column ids) and otherwise internal, defaulting to
  the first column expanded and the rest collapsed. Toggling
  emits `bz-footer-column-toggle` (section 15.3); when the host
  controls the property, the component requests the change via
  the event and renders the host's value — it never fights the
  host by flipping internal state under a controlled property.
- At 560 and up the same DOM renders as static headings with all
  links visible: the button loses `aria-expanded`, becomes
  non-interactive heading text, chevron is removed, and no link
  is ever hidden. Crossing the threshold in either direction
  preserves focus: if focus was on a trigger that becomes a
  heading, focus moves to the first link of that column; if
  focus was on a link that becomes hidden by collapse, focus
  moves to that column's trigger. Focus is never dropped to
  `body` by a resize.
- Accordion animation: panel height is not animated (layout
  property, banned by motion.md); chevron rotates 180 degrees
  at `--bz-duration-2` with `--bz-ease-standard`, transform
  only. Content appears instantly. Reduced motion: chevron
  snaps (duration tokens collapse to 0).
- Multiple columns may be open at once; this is not an exclusive
  accordion, because a buyer comparing Help and Company links
  should not have one slam shut.

### 7.3 Column content rules

- No badges, counts, prices, or sale chips inside footer links.
  A "Flash Sale" link is text; urgency does not live in the
  footer.
- No icon per link. Column links are text; icons are reserved
  for contact channels and the external marker, so the columns
  stay scannable.
- Link order is host order; the component never sorts
  alphabetically (Bangla collation is a host concern).

## 8. Engage block — newsletter slot, app links, social links

The engage block is the third main-grid area. It renders when the
newsletter slot has assigned content, or app links exist, or
social links exist. Its heading (`engage.heading`, default "Stay
connected") renders only when app or social links are present;
when only the newsletter is present, the newsletter component's
own heading stands alone and the footer adds no duplicate.

### 8.1 Newsletter slot boundary (binding)

- Named slot `newsletter`. The host composes
  `<bz-newsletter-signup>` (separate spec) into it. The footer:
  - provides the column track (260–300px at 1200+, full-row
    block at 768–1199, stacked below) with `min-inline-size: 0`
    so the slotted form can shrink without overflow;
  - sets no height, no background, no border on the slot wrapper;
  - never wraps slotted content in a `<form>`, never intercepts
    submit, input, or consent events, and never reads the email
    value — consent state, double opt-in honesty, discount terms,
    and error handling belong entirely to the newsletter
    component and its host contract;
  - renders no fallback content: an empty slot collapses the
    block, and a footer must never show a fake email field that
    subscribes nobody.
- Slot presence is detected via `slotchange`; assigned nodes that
  are whitespace-only text count as empty.
- The slotted component inherits footer typography tokens and
  theme; its field text is at least 16px (`input` role) per
  inputs.md, and its submit target at least 48px. Those are
  newsletter-spec obligations restated here so the boundary is
  testable from the footer side: the footer acceptance checks
  verify the slot does not clip a 48px button plus 16px field at
  320px container width.
- Focus order: newsletter controls sit in DOM order inside the
  engage block, after link columns, before app/social links.
  The footer adds no skip link around it.

### 8.2 App links

`apps`: array of `{ id, platform, label, href }`, platform closed:
`android`, `ios`. Rules:

- Href must be on the official store domain for the platform
  (`play.google.com` for android, `apps.apple.com` for ios) over
  https; anything else is omitted. A link to a lookalike store
  is a phishing vector, not a marketing choice.
- Rendered as a 44px text link row: `download` icon 18px, host
  label text (for example "Get the Android app"). No store badge
  artwork, no store logo, no star rating, no download count —
  ratings and counts are claims and would need as-of data this
  schema deliberately has no field for.
- One link per platform; duplicates omitted after the first.

### 8.3 Social links

`social`: array of `{ id, kind, handle, href }`, kind closed:
`facebook`, `instagram`, `youtube`, `tiktok`, `x`, `linkedin`.

- Href domain must match the kind (`facebook.com`,
  `instagram.com`, `youtube.com`, `tiktok.com`, `x.com`,
  `linkedin.com`, subdomains of the same registrable domain
  permitted, https only); mismatch omits the item.
- Rendered as 44px text link rows: kind name from the catalog
  plus the host `handle` shown as text (for example "Facebook —
  @shopname"), `external` icon 14px. The handle is required: a
  bare network name does not tell the buyer which account is the
  real one.
- No follower counts, no verified ticks, no brand colours.
- Icon gap flagged (C2, section 17): Phase 1 requires original
  geometric social marks, but no social icon keys were delivered
  in Phase 2 batches 1–2. Until audit seat 97 assigns `social-`
  keys, appliers render text plus `external` icon only and invent
  no glyph. When keys land, they slot in at 18px before the kind
  name with no other layout change; the row geometry above
  already reserves the gap (`--bz-space-4` icon-to-text).

## 9. Payment row

### 9.1 Kind-to-key mapping (closed)

`payments`: array of `{ id, kind, label, scopeNote?, termsHref?,
termsLabel?, feeNote? }`.

| Kind | Icon key | Extra requirement |
|---|---|---|
| `cod` | `pay-cod` | `scopeNote` required |
| `mobile-banking` | `pay-mobile-banking` | — |
| `card` | `pay-card` | — |
| `bank-transfer` | `pay-bank-transfer` | — |
| `wallet` | `pay-wallet` | — |
| `emi` | `pay-emi` | `termsHref` and `termsLabel` required |

An unknown kind is omitted (never mapped to `generic` with a
guessed meaning — icons-payment's generic fallback is for unknown
icon keys inside a known kind, and this schema has no free icon
field). Duplicate kinds are permitted only when labels differ
(two mobile-banking providers are two chips with provider names
as plain label text); exact kind-plus-label duplicates collapse
to one.

### 9.2 Chip anatomy and notes

- Heading from the catalog (`payment.heading`, default "Payment
  methods"), label-sm role, above the chip row.
- Chip: 32px block size, `--bz-surface` background, 1px
  `--bz-border-strong` border, `--bz-radius-pill`, icon 18px in
  `--bz-text`, label body-sm 600 in `--bz-text`. All chips share
  this one neutral surface in light, dark, and forced-colors.
  Chips are non-interactive list items: no hover, no focus, no
  pointer cursor, not links, not buttons. Acceptance is a fact,
  not an action; choosing a method happens in the payment
  picker.
- Notes render below the chips as a list, small role,
  `--bz-text` for scope/terms text (it is decision-relevant, so
  not muted):
  - COD `scopeNote`: host text stating where COD applies and
    any advance split, verbatim. A COD chip without it does not
    render (9.1) — "COD available" with no scope is exactly the
    banned slogan form.
  - EMI terms: `termsLabel` link to `termsHref` (allowlisted),
    44px row, `--bz-primary-text`, underline, `chevron-right`
    14px. An EMI chip without terms does not render.
  - `feeNote` (any kind): host text stating a fee fact; the
    component never computes, converts, or rounds a fee, and
    the note carries no amount the host did not supply.
- Note order follows chip order. Notes are text, never tooltips,
  never title attributes only.

### 9.3 Label rules

Label is required host text naming the method and, where relevant,
the provider in plain words. Labels are scanned against the
banned list (6.4). A label that is only a provider name with no
method word is permitted only when the kind heading context is
unambiguous from the icon plus note; validator warns, because
"the pink one" is not a payment method a buyer can reason about.
Truncation per 2.6 with full label preserved for assistive tech:
the chip is a list item whose text content is the full label;
visual truncation uses CSS ellipsis on an inner span so the
accessible text is never the truncated string.

## 10. Legal row and bottom bar

### 10.1 Legal links

`legal`: array of `{ id, kind, label, href, lang?, version?,
effectiveDate? }`, closed kinds: `privacy`, `terms`,
`returns-policy`, `refund-policy`, `shipping-policy`,
`warranty-policy`, `cookie`, `accessibility`, `seller-terms`,
`buyer-protection`, `complaints-process`.

- Label and allowlisted href required; rejected items omitted.
- `lang` sets `lang`/`hreflang`; Bangla legal items are
  first-class rows, never hidden behind a language toggle the
  footer invents. A privacy policy in Bangla and one in English
  are two items with distinct ids and labels.
- `version` and `effectiveDate` render only from data, as a
  muted suffix after the label: "Privacy Policy · v3 · effective
  2026-01-15" composed by catalog template `legal.suffix`, date
  formatted per locale from the ISO date, never from the client
  clock. Absent fields render no suffix and no placeholder.
- The legal row heading (`legal.heading`, default "Legal")
  renders at label-sm; the row is always fully visible (2.6).
- Order is host order; the component does not rank privacy above
  terms or bury complaints-process — host order is a legal
  decision.

### 10.2 Bottom bar

Host data: `copyright` (`{ holder, yearsLabel? }` or plain host
text), `regionNote`, `taxNote`, `backToTop` (`{ href, label? }`).

- Copyright renders host text verbatim, composed only as
  "Copyright {yearsLabel} {holder}" when structured, with both
  parts host-supplied. The component never inserts the current
  year from the client clock and never substitutes brand name
  for the holder. Absent copyright data renders no copyright
  line; a footer without one is honest, a footer with a guessed
  one is not.
- `regionNote` is scoped host text (for example which country
  the storefront serves). `taxNote` is scoped host text; the
  blanket phrase "prices include VAT" and its variants are
  banned vocabulary for this field (validator), because tax
  treatment varies by item and the price grammar owns tax-state.
  Both render caption role, `--bz-text-muted`, max 72ch.
- Credentials (5.3) render at the inline-start of the bottom
  bar; copyright and notes follow; back-to-top sits at the
  inline-end when present. Wrap order preserves that sequence.
- Back-to-top: host `href` (fragment or path, allowlisted),
  label from catalog (`bottom.backToTop`, default "Back to
  top") overridable by host label, `arrow-up` icon 18px, 44px
  row. The component never scrolls programmatically and never
  intercepts the click; smooth scrolling is a host page
  decision and must respect reduced motion there. Absent data
  renders no back-to-top; the footer does not assume a `#top`
  anchor exists.

## 11. States

The footer is mostly static; states exist per element and at
component level for data arrival. Every state below is reachable
and testable; none is decorative.

| State | Where | Behaviour |
|---|---|---|
| Default | All | As specified per region |
| Hover | Links, accordion triggers, retry | Link: `--bz-primary-text` plus underline, transition colour at `--bz-duration-1`; trigger: title colour to `--bz-primary-text`; no transform, no background wash on link rows. Hover styles apply only under `@media (hover: hover)` so touch taps do not stick a hover state |
| Active (pressed) | Links, triggers, retry | Link colour `--bz-primary-text`, underline persists; retry follows buttons.md pressed treatment; no scale on text links |
| Focus-visible | Every interactive element | Double ring (section 14), instant, never transitioned in |
| Visited | Column and legal links | No visited colour change. Footer navigation is wayfinding, not reading history, and a visited tint would leak browsing state into shared-device screenshots |
| Current page | A link whose href the host marks `current: true` | `aria-current="page"`, weight 600, `--bz-text`, underline persistent. At most one per footer; host asserts it, component never compares URLs |
| Disabled | Link item with `disabled: true` | Requires `disabledReason`; renders as non-link text, `--bz-text-muted`, reason in small role on the next line inside the same 44px-min row block, `aria-disabled="true"` on the row, not focusable, no hover. A disabled item without a reason is omitted — a greyed link with no explanation is a dead end. Disabled is for genuinely unavailable destinations (for example seller registration paused), never for hiding content |
| Expanded / collapsed | Accordion below 560 | Section 7.2; chevron rotation plus weight 600 on the expanded title |
| Loading | Whole component, `loading` attribute/property | Section 11.1 |
| Error | Whole component, `error` data | Section 11.2 |
| Empty | No renderable data | Section 11.3 |
| Partial | Some regions/items invalid | Valid regions render normally; invalid items omitted; no error panel for partial data — one bad link must not blank a legal row |

### 11.1 Loading

`loading` is a boolean presence-only attribute / boolean
property, host-controlled. While loading:

- The footer renders skeleton regions mirroring the expected
  anatomy: assurance row, identity block, three column blocks,
  payment chip row, legal row, bottom bar — geometry from
  section 2, blocks in `--bz-surface-inset`, radius
  `--bz-radius-sm` for text bars, `--bz-radius-pill` for chip
  bars. Skeleton is `aria-hidden`; the footer carries
  `aria-busy="true"` and a visually-hidden status text
  (`state.loading`, default "Footer loading").
- No claim, link, chip, or credential renders during loading,
  even if stale data is present; showing last session's legal
  links as current is a false statement. Previously rendered
  content is replaced, and focus inside the footer moves to the
  footer container (`tabindex="-1"`) rather than being lost.
- Shimmer, if used, is transform-based per motion.md, paused
  offscreen, and removed entirely under reduced motion (static
  blocks). Skeleton appears only when the host sets `loading`;
  the component sets no timers and never shows a skeleton for
  data it already has. Host contract: skeleton after 300–400ms
  of waiting, error or content by the loading-contract timeouts
  of Phase 1; an indefinite skeleton is a host bug the showcase
  validator flags in fixtures.

### 11.2 Error

`error` data: `{ message, retryLabel? }`, host-supplied.

- Renders only when there is no renderable footer data. If valid
  data exists, data wins and the error is ignored — a footer
  that can show the legal row must show the legal row.
- Anatomy: error panel inside the shell wrapper, block padding
  `--bz-space-6`, inline padding `--bz-space-6`, radius
  `--bz-radius-md`, `--bz-danger-tint` background, 1px
  `--bz-border` edge, `error-cross` icon 20px in
  `--bz-danger-text`, heading from catalog (`state.errorHeading`,
  default "Footer unavailable"), host `message` in body-sm
  `--bz-text`, retry button (secondary, 48px) when `retryLabel`
  is present.
- The message states what failed and the effect; it never
  invents a cause. No claim, payment, or legal content renders
  in the error state — the panel is the whole footer.
- Retry emits `bz-footer-retry` and does nothing else; the host
  refetches and sets `loading` or data. While `loading` is set
  after a retry, the button is replaced by the skeleton (11.1),
  so duplicate retries are impossible by construction.
- Announcement: the panel has `role="alert"` only when it
  replaces previously rendered content; on first load it is a
  plain region, because a footer error must not interrupt a
  screen-reader user who is reading the page above it.

### 11.3 Empty

No renderable data and no loading/error: the host element
renders nothing and takes no space (`display: contents` on the
internal wrapper or equivalent), exposes no landmark, and emits
no event. This is the correct state for a checkout variant that
suppresses the footer, and for a host that has not yet supplied
identity data. It is never a reason to render demo columns.

## 12. Dark mode, forced colors, reduced motion

### 12.1 Dark mode

Token flip only; no dark-specific layout, icon, or spot geometry.
Scheme resolution follows colour-dark-cvd section 10 precedence:
`theme` attribute on the component or inherited
`data-bz-theme`, then host tokens, then `prefers-color-scheme`.
Standalone (no theme.css, no host tokens) the alias block carries
light literals and the dark media-query override, so a copied
footer themes correctly alone. Elevation in dark is by the
lightness ladder: muted band, surface assurance strip and chips
remain distinguishable tiers; chips keep their
`--bz-border-strong` boundary in both themes. Trust spots flip
by token role (promo-illustration section 8); no opacity dimming
of art. `color-scheme` is set from the resolved theme so
scrollbars and form controls in the newsletter slot match.

### 12.2 Forced colors

A forced-colors block ships in the component, using only the
closed system-colour vocabulary of focus-forced-colors section 7:

- Footer and strip backgrounds: `Canvas`; text `CanvasText`.
- Hairlines and chip borders: `1px solid CanvasText` where the
  boundary carries meaning (chips), `ButtonBorder` for purely
  decorative dividers.
- Links: `LinkText` with underline forced on, including column
  and legal links that omit it at rest in normal mode.
- Accordion trigger: `ButtonText` on `Canvas`, chevron inherits
  `currentColor`; expanded state remains chevron rotation plus
  weight, never a fill.
- Payment chips: `Canvas` background, `CanvasText` icon and
  label, `1px solid CanvasText` border. Kind distinction is the
  label text; the icon is redundant confirmation.
- Trust spots: stage and paper fills `Canvas`, ink and band
  `CanvasText`, per promo-illustration section 8.
  `forced-color-adjust: none` is banned everywhere in the
  footer.
- Disabled link: label and reason `GrayText` label with reason
  in `CanvasText` (the reason is information).
- Error panel: `Canvas` background, `2px solid CanvasText`
  border, icon and heading `CanvasText`; no `Mark` for error.
- Skeleton: `Canvas` with `1px dashed GrayText` blocks, no
  animation.
- Focus: `3px solid Highlight` outline, offset 2px external
  (section 14).

### 12.3 Reduced motion

All durations are tokens (`--bz-duration-1` hover colour,
`--bz-duration-2` chevron) that collapse to 0 under
`prefers-reduced-motion: reduce` via the canonical dual-trigger
reset block of motion.md. End-state parity: expanded chevron,
hover underline, and skeleton blocks are identical with and
without motion; only the transition differs. No parallax, no
reveal-on-scroll, no animated spot, no marquee of payment chips
at any motion setting. The footer never auto-scrolls, and
back-to-top smoothness is the host's reduced-motion obligation.

## 13. Bangla and RTL behaviour

- Locale resolution: `locale` attribute (`en` / `bn`), then
  ancestor `lang`, then document `lang`, then English. Built-in
  strings (headings, kind names, templates, state copy) come
  from the catalog (15.5) with Bangla defaults; host content is
  never machine-translated by the component.
- Bangla typography: `:lang(bn)` line-heights from typography.md
  section 4 apply to every role (body-sm 1.65, small 1.60,
  caption 1.55, label-sm 1.50); letter-spacing and uppercase are
  reset for Bangla headings; minimum sizes hold — caption stays
  12px, nothing shrinks to fit a longer Bangla label. Rows grow:
  a 44px link row with a two-line Bangla label becomes as tall
  as the text needs, never clipped.
- Numerals: `numerals` attribute (`latn` / `beng`), defaulting
  by locale. Phone numbers, credential values, and version
  numbers are Latin digits always. Legal effective dates and
  hours follow the numerals setting: Bengali digits in Bangla
  prose by default, Latin when `numerals="latn"`. The "24/7"
  always-open string is catalog text per locale, not composed
  digits.
- Bidi isolation: phone numbers, email addresses, handles,
  credential values, URLs shown as text, and dates are wrapped
  in `<bdi>` or `unicode-bidi: isolate` so mixed-direction lines
  never reorder. Host names and addresses are isolated as
  user-generated text.
- RTL: logical properties everywhere (`margin-inline`,
  `padding-inline`, `inset-inline`, `text-align: start`); no
  physical left/right in component CSS outside the documented
  safe-area gutter rule. Grid columns flow inline-start to
  inline-end, so identity sits at the right in RTL with no code
  change. Icon flip registry: `chevron-right`, `external`,
  `chat`, `return-arrow` (inside spot geometry it stays fixed),
  and `arrow-up` (keep, vertical) follow their delivered
  registry entries — directional keys flip, `pay-` marks,
  `trust-` spots, `phone`, `mail`, `download`, `help`, and
  status icons keep. Accordion chevron is vertical and never
  flips. Payment chip order follows host order in reading
  direction; chips are not mirrored individually.
- Truncation is grapheme-safe (no splitting Bangla conjuncts or
  combining marks) wherever truncation is permitted at all
  (link labels, chip labels); claim parts, legal labels, and
  contact values never truncate.
- Showcase obligation: footer fixtures render in English,
  Bangla, Bangla with Latin numerals, and RTL test mode at
  320px and 1200px containers with no overflow, no clipped
  descenders, and no reordered phone numbers.

## 14. Accessibility

- Landmark: the internal root is a `<footer>` element, exposing
  the `contentinfo` landmark. One footer instance per page is
  the host contract; a second instance must carry an
  `aria-label` via the `label` attribute or it is a validator
  error, because two unlabelled contentinfo landmarks are
  indistinguishable.
- Headings: region and column headings use a configurable level
  (`heading-level` attribute, 2 or 3, default 2) so the footer
  fits the page outline; visual role stays `label-sm` regardless
  of level. The brand wordmark is not a heading. Claim kind
  headings are one level below the assurance heading.
- Navigation: each link column is a `<nav>` labelled by its
  column title (`aria-labelledby` pointing at the heading), so
  column nav landmarks are uniquely named. The legal row is a
  `<nav>` labelled by the legal heading. Assurance claims are a
  list; payment chips are a list; contact channels are a list.
  List semantics survive the accordion transformation.
- Accordion: real `<button>` with `aria-expanded` and
  `aria-controls`; panel is a region labelled by the trigger.
  Enter and Space toggle (native button behaviour); no arrow-key
  model is imposed on footer links — Tab order is DOM order,
  every link reachable, no roving tabindex in a footer.
- Links: real anchors with real hrefs. Accessible name is the
  visible label plus, where applicable, the new-tab suffix and
  the legal suffix; no `aria-label` overrides that diverge from
  visible text (voice-control users speak what they see).
  Contact links include label plus value in the name. The home
  lockup name is the brand name; if host logo slot content has
  its own text, host contract requires it `aria-hidden`.
- Icons and spots: `aria-hidden="true"`, `focusable="false"`, no
  title, no role. Meaning is always in adjacent text.
- Focus: double ring on every focusable element —
  `box-shadow: 0 0 0 2px var(--bz-focus-inner), 0 0 0 4px
  var(--bz-focus-ring)` or the outline equivalent, per
  focus-forced-colors. Focus-visible decision table applies:
  keyboard focus always rings; pointer focus on links does not
  leave a persistent ring. Ring clearance: link rows have at
  least 4px block clearance inside the footer bands so the 4px
  footprint is never clipped by a divider or band edge;
  accordion triggers use the inset ring variant because they
  span the full column width.
- Touch: 44px minimum targets (section 0.6), at least
  `--bz-space-4` separation between adjacent targets in wrapped
  rows (legal row, bottom bar).
- Live regions: none in normal operation. Loading status and
  the conditional error alert are specified in 11.1–11.2.
  Accordion toggles announce via `aria-expanded` state change
  only; no live-region chatter.
- Zoom and text scaling: layout holds at 200% text zoom and
  320px container width simultaneously; grid collapses by
  container query, rows grow, nothing overlaps, no horizontal
  scroll inside the footer. `--bz-type-scale` clamps per
  typography.md and never shrinks caption below 12px.
- Contrast: declared token pairs only (section 3); muted text
  is never the sole carrier of a limit, scope, fee, or reason —
  those render in `--bz-text`.

## 15. API

Phase 1 grammar applies: closed attribute types, no data
defaults, invalid renders omitted/empty never zero or a guessed
choice, every attribute has a camelCase property, pre-upgrade
property capture, controlled state, named slots only, private
internals. Structured data is property-first; JSON attributes
mirror the same schemas for declarative use. Setting a property
to `null`/`undefined` clears that region; setting an empty array
is honoured as explicitly empty and renders no region.

### 15.1 Attributes and properties

| Attribute | Property | Type | Default |
|---|---|---|---|
| `identity` | `identity` | JSON object (5.1) | none |
| `contact` | `contact` | JSON array (5.2) | none |
| `addresses` | `addresses` | JSON array (5.2) | none |
| `claims` | `claims` | JSON array (6.1), max 3 rendered | none |
| `columns` | `columns` | JSON array (7.1) | none |
| `payments` | `payments` | JSON array (9.1) | none |
| `legal` | `legal` | JSON array (10.1) | none |
| `apps` | `apps` | JSON array (8.2) | none |
| `social` | `social` | JSON array (8.3) | none |
| `credentials` | `credentials` | JSON array (5.3) | none |
| `copyright` | `copyright` | JSON object or string (10.2) | none |
| `region-note` | `regionNote` | string | none |
| `tax-note` | `taxNote` | string | none |
| `back-to-top` | `backToTop` | JSON object (10.2) | none |
| `error` | `error` | JSON object (11.2) | none |
| `loading` | `loading` | boolean presence-only | false |
| `expanded-columns` | `expandedColumns` | JSON array of ids / string array | uncontrolled (7.2) |
| `heading-level` | `headingLevel` | enum `2` / `3` | `2` (presentational) |
| `label` | `label` | string, landmark aria-label | none |
| `locale` | `locale` | enum `en` / `bn` | resolved (13) |
| `numerals` | `numerals` | enum `latn` / `beng` | by locale |
| `theme` | `theme` | enum `light` / `dark` / `system` | resolved (12.1) |
| `as-of` | `asOf` | ISO date, credential expiry reference | none |
| — | `strings` | object, catalog overrides (15.5) | built-in catalog |

Deleted legacy API, no shims (breaking release, migration table
in the release notes): `brand` attribute (now
`identity.brandName`), `note` attribute (now `copyright` /
`regionNote` / `taxNote` as separate scoped fields), default
columns, default blurb, default copyright line, the unnamed
default slot (now named `newsletter` plus `logo`), and
plain-text links without href. The legacy "Secure payments ·
Easy returns" bottom-bar line is banned vocabulary and has no
successor field.

### 15.2 Slots

| Slot | Content | Boundary |
|---|---|---|
| `logo` | Host brand mark, 28px block size | 5.1; aria-hidden by host contract |
| `newsletter` | `bz-newsletter-signup` | 8.1; footer owns track only |

No other slots. In particular there is no slot for arbitrary
footer content, because arbitrary content is how unqualified
claims re-enter through the side door; hosts needing a campaign
band place `bz-campaign-slot` above the footer, outside it.

### 15.3 Events

Grammar `bz-entity-verb`, literal names, `bubbles: true`,
`composed: true`, identity first and unlocalised in every
payload. The component never calls `preventDefault` on anchor
navigation and never emits an event for a no-op.

| Event | Cancelable | Payload |
|---|---|---|
| `bz-footer-link-activate` | No | `{ id, region, kind, href, label }` — region is one of `identity`, `contact`, `column`, `engage`, `payment-note`, `legal`, `bottom`; kind is the item kind where one exists, else null. Fires on click and on keyboard activation, before navigation, for host analytics/routing observation only |
| `bz-footer-column-toggle` | Yes | `{ columnId, expanded, previousExpanded }` — cancelable only in uncontrolled mode is meaningless, so: uncontrolled, the toggle proceeds and the event is notification; controlled, the event is the change request and cancelling it leaves host state untouched. Hosts distinguish by whether they set `expandedColumns` |
| `bz-footer-retry` | No | `{ }` — error-state retry request (11.2) |

No event carries an email address, a phone number value, or any
newsletter data. Link payloads carry hrefs the host itself
supplied; hosts are warned in the registry manifest not to log
payloads containing contact hrefs.

### 15.4 Href allowlist and validation

Every href field passes one copied validator:

- Allowed: relative path, query, or fragment references;
  absolute `https:` URLs; `tel:` and `mailto:` only where
  derived for contact channels (5.2), never as host-supplied
  link hrefs.
- Rejected: `javascript:`, `data:`, `vbscript:`, `file:`,
  protocol-relative URLs, URLs with embedded credentials,
  control characters or whitespace anywhere in the value,
  `http:` (downgrade) except relative references. Rejected
  items are omitted per their section rules, never rendered as
  dead text.
- Domain-bound fields additionally enforce their registrable
  domain: app links (8.2), social links (8.3).
- All host strings are escaped as data; no host string is ever
  parsed as HTML, and no field accepts raw SVG, icon path data,
  or emoji — icon choice is by closed kind mapping only.
- JSON attribute parse failure renders that region empty (not
  the error panel); the error panel is host-asserted state, not
  a parse report. Property values are validated item by item;
  one invalid item never invalidates its siblings.

### 15.5 Strings catalog

Built-in strings, overridable as a whole via the `strings`
property; no literals outside the defaults table; whole
templates with named placeholders only.

| Key | English default | Bangla default |
|---|---|---|
| `assurance.heading` | Assurance and terms | নিশ্চয়তা ও শর্ত |
| `claim.line` | {guarantor} covers {scope}, up to {limit}. If it goes wrong: {remedy}. | {guarantor} {scope} কভার করে, সর্বোচ্চ {limit} পর্যন্ত। সমস্যা হলে: {remedy}। |
| `claim.kind.delivery` | Delivery | ডেলিভারি |
| `claim.kind.returns` | Returns | রিটার্ন |
| `claim.kind.cod` | Cash on delivery | ক্যাশ অন ডেলিভারি |
| `claim.kind.protection` | Buyer protection | ক্রেতা সুরক্ষা |
| `claim.kind.warranty` | Warranty | ওয়ারেন্টি |
| `claim.kind.authenticity` | Authenticity | আসল পণ্য |
| `identity.legalNameLabel` | Legal name | আইনি নাম |
| `address.kind.registered` | Registered address | নিবন্ধিত ঠিকানা |
| `address.kind.office` | Office | অফিস |
| `address.kind.warehouse` | Warehouse | গুদাম |
| `address.kind.returns` | Returns address | রিটার্নের ঠিকানা |
| `contact.alwaysOpen` | Open 24/7 | সারাক্ষণ খোলা |
| `engage.heading` | Stay connected | সংযুক্ত থাকুন |
| `payment.heading` | Payment methods | পেমেন্টের মাধ্যম |
| `legal.heading` | Legal | আইনি তথ্য |
| `legal.suffix` | {version} · effective {date} | {version} · কার্যকর {date} |
| `credential.dbid` | DBID | ডিবিআইডি |
| `credential.tradeLicence` | Trade licence | ট্রেড লাইসেন্স |
| `credential.validUntil` | valid until {date} | মেয়াদ {date} পর্যন্ত |
| `bottom.backToTop` | Back to top | উপরে ফিরুন |
| `link.newTab` | (opens in a new tab) | (নতুন ট্যাবে খুলবে) |
| `state.loading` | Footer loading | ফুটার লোড হচ্ছে |
| `state.errorHeading` | Footer unavailable | ফুটার পাওয়া যাচ্ছে না |

Contact kind labels, social kind names, and column titles are
host text or catalog additions by the same mechanism; appliers
add no string literal outside this table's extension points.

## 16. Acceptance checks for appliers

Each check is measurable; "looks right" is not a check. Fixture
data is fictional and labelled as such in the showcase, with
placeholder credentials that are obviously not real.

- FTR-01 Region order: with all regions populated, DOM order is
  assurance, main grid, payment, legal, bottom at container
  widths 320, 560, 768, 1024, 1200, 1440; visual order matches
  DOM order in LTR and RTL screenshots.
- FTR-02 Empty omission: removing each region's data in turn
  leaves no heading, divider, landmark, or reserved height for
  it; all-empty renders zero-height, no landmark, no event.
- FTR-03 No defaults: a bare `<bz-market-footer>` renders
  nothing; grep of the component finds no default brand, blurb,
  column, copyright, year computation, or banned phrase outside
  the banned-list constant.
- FTR-04 Grid geometry: at 1200 container with all regions,
  identity track 280–320px, engage track 260–300px, each link
  column at least 156px, gap 32px; at 1024, engage is a full
  row below identity plus 3 columns; below 560, single stack
  with accordions. Measured via bounding boxes in the browser
  matrix, tolerance 1px.
- FTR-05 Targets: every link, trigger, and button measures at
  least 44px block size at 320 and 1200 containers, in English
  and Bangla; payment chips measure exactly 32px and are not
  focusable, not links, not buttons.
- FTR-06 Claim gating: claims missing any of guarantor, scope,
  limit, remedy, policyHref, or policyLabel render nothing; a
  fourth claim and a duplicate kind do not render; composed
  line matches the catalog template exactly with host parts
  escaped (an HTML payload in `scope` renders as text).
- FTR-07 Banned vocabulary: each phrase in 6.4 placed in a
  blurb, claim part, payment label, and tax note causes that
  item's omission; the same phrase in a legal name renders.
- FTR-08 Trust spots: delivery/returns/cod claims show
  `trust-delivery` / `trust-returns` / `trust-cod` at 96px
  (72px below 560); protection/warranty/authenticity show
  24px icons; no spot renders without its claim; no key repeats.
- FTR-09 Payment mapping: six kinds render the six `pay-` keys
  with visible labels at 18px; COD without scopeNote and EMI
  without terms do not render; unknown kind omitted; two
  mobile-banking chips with different provider labels both
  render with identical chip styling (computed background,
  border, and label colour equal).
- FTR-10 Href allowlist: `javascript:`, `data:`, protocol-
  relative, credential-bearing, and `http:` hrefs omit their
  items; relative, fragment, and https hrefs render; app and
  social domain mismatches omit; rejected items leave no dead
  text.
- FTR-11 Accordion: below 560, triggers are buttons with
  correct `aria-expanded`/`aria-controls`, first column open by
  default, multiple open allowed; at 560+ no trigger semantics
  and no hidden links; resize across 560 with focus on a
  trigger and on a link never drops focus to body.
- FTR-12 Legal row: never accordioned at any width; version and
  effective date render only from data; Bangla legal item
  carries correct `lang`/`hreflang`; legal links keep 44px hit
  area at 768+.
- FTR-13 Credentials: DBID first; trade licence without issuer
  or validity omitted; expired licence suppressed only with
  `as-of` after `validUntil`; TIN/BIN absent unless
  `showInFooter`; no NID field exists in the schema.
- FTR-14 Contact: complaints and support are separate rows;
  24/7 copy appears only with `alwaysOpen`; structured hours
  show host timezone; no open-now badge exists in any state;
  phone href is `tel:` with folded digits while display value
  is unchanged; live-chat without valid href omitted.
- FTR-15 Newsletter boundary: empty slot collapses the engage
  block (when no app/social); slotted content is not wrapped in
  a form by the footer; footer emits no event on newsletter
  submit; a 48px button and 16px field in the slot are not
  clipped at 320 container; no fallback email field exists.
- FTR-16 States: loading shows skeleton plus `aria-busy` and no
  focusable content; error with no data shows panel plus retry
  emitting `bz-footer-retry`; error with valid data shows data;
  disabled link shows reason and is not focusable; disabled
  without reason omitted; current link carries
  `aria-current="page"` and is the only one.
- FTR-17 Events: link activation payloads carry id, region,
  kind, href in that identity-first shape; column toggle
  carries previousExpanded; controlled `expandedColumns` is
  never mutated by the component; no event fires for no-op
  toggles or empty renders.
- FTR-18 Dark and forced colors: dark theme flips by token
  only (no layout shift measured between themes); forced-colors
  render shows Canvas/CanvasText/LinkText per 12.2, chips
  bordered, links underlined, focus outline Highlight;
  `forced-color-adjust: none` absent by grep.
- FTR-19 Reduced motion: chevron and hover transitions compute
  to 0ms duration under reduced motion; end states identical.
- FTR-20 Bangla and RTL: Bangla fixture at 320 and 1200 has no
  overflow, no clipped line boxes, headings without uppercase
  or tracking; RTL fixture mirrors grid and directional icons,
  keeps `pay-` marks and spots unmirrored, phone and credential
  values read in correct order.
- FTR-21 Accessibility tree: one contentinfo landmark; column
  navs uniquely labelled; heading levels follow
  `heading-level`; icons and spots absent from the tree; link
  names equal visible text plus specified suffixes; keyboard
  traversal reaches every interactive element in DOM order with
  visible double ring.
- FTR-22 Token discipline: grep finds no hex, no `--bz-p-*`, no
  raw SVG path data, no emoji codepoints, no physical
  left/right properties outside the safe-area gutter rule, and
  no duration/easing literals in the component file.
- FTR-23 Patch in place: updating `columns` with focus on an
  unchanged link keeps focus on the same node; accordion state
  survives a payments-only update; node identity of unchanged
  regions is preserved.
- FTR-24 Size: component gzip within the Phase 1 per-file tier
  for a large composite (4.5KB) excluding embedded icon/spot
  bodies, which are counted in the manifest budget; if the
  claim/payment/legal validators push it over, the overage is
  reported with numbers, not hidden by splitting files — the
  single-file law stands.

## 17. Conflicts and open items flagged

- C1 Assurance visual size: spacing-layout 5.4 (24px icon) vs
  promo-illustration section 6 (72–120px spot). Resolved in
  2.4/6.3 in favour of spots for the three spot kinds; audit
  seat 97 ratifies.
- C2 Social icon keys: Phase 1 requires original geometric
  social marks; batches 1–2 delivered no `social-` keys.
  Interim text-plus-external rendering specified in 8.3; seat
  97 assigns keys or ratifies text-only.
- C3 Logo ownership: icon-geometry-logo 10.8 sizes a footer
  lockup (28px mark, 22px wordmark) but reserves the library
  mark for showcase attribution. Resolved in 5.1: sizes apply
  to the host logo slot and host wordmark; the library mark
  never renders for a host shop.
- C4 Claim kind vocabulary: Phase 1 mandates a closed kind
  vocabulary without enumerating it. The six kinds in 6.1 are
  this spec's enumeration, constrained by the three delivered
  spots plus three delivered status icons; adding a kind needs
  a delivered visual and a ruling here.
- C5 Credential expiry clock: Phase 1 requires expired-licence
  suppression and forbids client-clock copyright. Suppression
  needs a trusted date, supplied as `as-of` (5.3, 15.1);
  without it the validity date is shown instead. Seat 85/97
  may instead mandate `as-of` whenever credentials render.
- C6 Toggle event cancelability: the Phase 1 event audit makes
  cancelable only host-vetoable intents. Column toggle is a
  vetoable intent only in controlled mode; 15.3 specifies one
  event whose meaning follows the control mode, rather than two
  event names. Audit seat 97 confirms against the closed verb
  list.
- C7 Engage heading ownership: when newsletter, app, and social
  coexist, the footer heading plus the newsletter's own heading
  can duplicate. Rule in section 8 (footer heading only with
  app/social) is this spec's resolution; the newsletter spec
  seat should confirm its heading level against
  `heading-level`.
- Open: whether `bz-trust-badge` / assurance-list (Phase 1
  trust directive) shares the claim schema of 6.1 verbatim.
  Recommendation: yes, one schema, three surfaces (badge,
  strip, list); the trust-badge designer seat owns the
  confirmation.
