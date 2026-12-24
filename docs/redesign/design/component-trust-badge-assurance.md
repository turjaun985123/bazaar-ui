# BazaarUI — `bz-trust-badge` and `bz-assurance-list` redesign specification

Seat 70, Phase 2 design. Design spec only; appliers implement from this
file. Zero emoji anywhere in these components, their demo data, or their
strings. Every glyph is a custom-built icon or illustration referenced
by key only; this spec contains no raw SVG and appliers copy no path
data from it. Two new components are specified: `bz-trust-badge` (one
compact claim, disclosure trigger) and `bz-assurance-list` (the full
record of claims for one entity). Neither exists in the current 32
components; both are additions, not redesigns of shipped files.

Grounding, in precedence order:

1. Phase 1 `docs/redesign/research-integration.md` — trust directive
   (claim = guarantor + scope + limit + remedy or it does not render;
   one trust badge per entity; disclosure trigger; banned unqualified
   claims; no demo trust defaults; `bz-trust-badge` + assurance-list),
   honesty law, API grammar (closed types, no data defaults, controlled
   state), event grammar (`bz-entity-verb`), competitor-pattern
   directive (reject opaque badges and badge stacking), COD-trust and
   mobile-banking directives, returns/refunds banned-claims ruling,
   Bangla and RTL directives.
2. `docs/redesign/design-integration.md` — canonical-source ruling
   (colour values only from `colour-light.md` / `colour-dark-cvd.md`)
   and batch 2 coordinator rulings R1–R5.
3. Sibling specs: `component-market-footer.md` section 6 (the claim
   schema this spec shares verbatim — see section 2.1 and conflict C1),
   `badges-chips.md` sections 4.5, 6.3, 7 (trust badge geometry,
   44px target construction, per-surface caps), `component-seller-card.md`
   sections 6–7 (identity attestation is a separate claim type; one
   glyph slot per card; banned vocabulary additions),
   `component-payment-picker.md` section 4.2 (no trust imagery on a
   payment card; trust composition lives here), `icons-status.md`
   section 0 rule 3 and section 4 (trust glyphs carry no claim by
   themselves), `promo-illustration.md` section 6 (the three `trust-`
   spots illustrate, never promise).
4. Foundations: `spacing-layout.md`, `typography.md`,
   `radius-shadow-elevation.md`, `motion.md`, `focus-forced-colors.md`,
   `buttons.md`. Token values are never restated here; names only.

## 0. Non-negotiable law for this slice

1. **A claim is four facts or it is nothing.** Guarantor, scope, limit
   and remedy, plus a policy href and label, all present and valid, or
   the claim does not render — no degraded headline-only form, no
   glyph-only form, no text-only form, no demo claim, no placeholder
   shield. This is the Phase 1 trust law made structural: the schema
   has no field in which an unqualified claim can be expressed.
2. **No free-text headline, ever.** Visible copy is composed from the
   structured parts by catalog templates (sections 5.2, 6.3). There is
   no `label`, `title`, `headline` or `text` field on a claim, no slot
   that accepts claim copy, and no attribute that renames a kind. A
   host cannot rename a returns claim "Easy returns" because there is
   nowhere to write those words.
3. **The glyph accompanies; it never asserts.** Every trust glyph in
   these components renders only inside a complete claim (section 4).
   Absent host data renders nothing, not a placeholder. A shield
   beside banned vocabulary is a banned claim and must not render; the
   banned-vocabulary scan (section 3) runs before any glyph is chosen.
4. **One badge per entity per surface; the list is the overflow.**
   Further claims live in `bz-assurance-list`, never as more badges.
   Badge soup — two seals, stacked shields, a badge beside a chip
   implying the same claim twice — is a validator failure, not a
   styling choice (section 8).
5. **Disclosure, not decoration.** The badge is a real button that
   opens the full claim in place. It is never a link to a generic
   policy page as its only disclosure, never tooltip-only, never
   hover-only. The policy link is inside the disclosure, after the
   terms, not instead of them.
6. **Absence asserts nothing.** No claim data renders nothing and
   implies nothing — not "unprotected", not "unverified", not a greyed
   shield. Only a host-asserted error state says anything at all, and
   it says the record is unavailable, never that protection is absent
   (section 9.4).
7. **44px floor.** The badge hit target and every policy link row are
   at least `--bz-control-h-min` (44px) in block size at every
   container width and density. The 28px visual pill sits inside that
   target by the badges-chips 6.3 construction (section 5.1).
8. **Container queries own layout**, at the allowlisted thresholds
   only (360 / 400 / 480 / 560 / 768 / 900 / 1024 / 1200). Viewport
   queries are banned inside both components. Standalone with no host
   container, the narrow layout renders; it is never a broken layout.
9. **Render once, patch in place.** Property updates patch nodes;
   disclosure state, focus and scroll position survive a data refresh
   that does not remove the focused claim. No full innerHTML re-render
   on state change.

## 1. Purpose and boundaries

The two components answer one question at two densities: *what exactly
is promised to this buyer, by whom, with what limit, and what happens
if it goes wrong?*

| Component | Form | Question it answers | Renders when |
|---|---|---|---|
| `bz-trust-badge` | 28px pill in a 44px target, disclosure button | What is the one primary promise on this entity, and where are its terms? | Exactly one complete claim supplied |
| `bz-assurance-list` | Full-text rows, one per claim, policy link per row | What is the complete set of promises on this entity? | 1–6 complete claims supplied |

The badge is the summary; the list is the record. They share one claim
schema, one composed claim line, one banned-vocabulary list and one
glyph-gating table, so a claim reads identically on a seller card, in a
buy box, in checkout and in the footer strip. A buyer who learns to
read one surface can read all of them, and a host cannot soften the
wording on the surface where the buyer is about to pay.

### 1.1 What these components are not

Each of the following is a different claim type with its own owner.
Merging any of them into a trust badge is banned, because each merge
lets a weaker fact borrow the authority of a stronger one:

- **Verified-delivery chip** (review/Q&A credibility, badges-chips
  4.5): a fact about a review's provenance, tier `delivered` only.
  It never appears on a product card, seller card or buy box, and a
  trust badge never appears on a review card. `verified-seal` is
  reserved for that chip and has no slot here (section 4.3).
- **Identity attestation** (seller-card section 6): a statement about
  checks performed on a seller, with verifier, checked-at and expiry.
  It shares the claim *shape* deliberately but is not a promise about
  future behaviour and is not rendered by either component here. On a
  seller card the two compete for one glyph slot by the priority in
  seller-card 7.3; the information is never rationed, only the glyph.
- **Named honour** (`award`, seller-card 7.2): a specific honour with
  source and date. An honour is not a remedy for the buyer and never
  renders as, or beside, a trust badge on the same entity.
- **Payment reassurance** (payment-picker 4.2): no shield, lock or
  "secure" copy on a payment card. A payment-related promise (for
  example a refund route for a failed mobile-banking payment) is a
  `protection` or `cod` claim composed *below* the picker via these
  components, with its limit and remedy stated.
- **Warranty terms**: `warranty` is a claim kind here, but the full
  terms surface (duration, parts/labour split, service centres,
  exclusions) belongs to the return-terms family. The badge/list claim
  states guarantor, scope, limit and remedy and links to those terms;
  it never summarises them into "warranty included".
- **COD / delivery chips** (badges-chips 4.12): scoped availability
  facts in the assurance row. They are not trust badges and do not
  count against the one-badge cap, but a `cod` claim in the list and a
  COD chip stating different advance terms on the same surface is a
  host data error the validator flags in fixtures (section 8.3).
- **Ratings, counts, tenure**: metrics are claims of a different kind
  with denominators and windows (seller-card section 5). No metric,
  star, follower count or "trusted by" number renders in either
  component, in any field.

### 1.2 Entity model

Every claim attaches to exactly one entity. The host declares the
entity once per component instance:

- `entityId`: stable, unlocalised identity (seller id, brand id,
  marketplace id, listing id). Required for rendering; it is echoed
  first in every event payload. It is never displayed.
- `entityKind`: closed enum `marketplace` / `seller` / `brand` /
  `listing`. It selects no copy by itself — the guarantor named in
  the claim is who honours the promise, which may differ from the
  entity (a marketplace guarantee on a seller's listing). The kind
  exists so the validator can enforce placement caps (section 8) and
  so events are unambiguous. An unknown kind renders nothing.

The guarantor is a display name, not an identity: two claims with the
same guarantor text and different `entityId` are different claims.
Components never merge, deduplicate or compare claims across
instances; page-level duplication is a host obligation policed by the
validator in fixtures (section 8.3).

## 2. The claim schema — shared verbatim

### 2.1 Schema

The claim record is the market-footer section 6.1 schema, shared
verbatim. This confirms the footer's open item: yes, one schema, three
surfaces (badge, list, footer strip). A claim that renders in the
footer renders identically here, and a claim rejected there is
rejected here for the same reason.

```text
claim := {
  id,           // stable, unlocalised, unique within the instance
  kind,         // closed enum, section 2.2
  guarantor,    // who honours the promise, host text, max 60 chars
  scope,        // what is covered, host text, max 120 chars
  limit,        // cap / window / condition that bounds it, max 80
  remedy,       // what the buyer gets or does if it goes wrong, max 160
  policyHref,   // allowlisted href, section 14.4
  policyLabel   // host text for the policy link, max 60 chars
}
```

Two optional extension fields are admitted, and only these two
(conflict C2):

```text
  validUntil?,  // offset-bearing datetime; claim stops rendering after it
  asOf?         // offset-bearing datetime; the host's trusted "now"
```

`validUntil` without `asOf` is invalid and the claim does not render:
expiry is judged against a host-supplied trusted clock, never the
client clock alone, following the footer credential precedent
(footer C5). When both are present and `asOf` is after `validUntil`,
the claim is expired and renders nothing (section 9.5) — an expired
promise shown as current is a false claim, and a warning-styled
expired badge would imply misconduct where there may only be a lapsed
campaign. Any other unknown field is ignored at runtime and is a
validator error in fixtures, so schema drift is caught in CI rather
than silently absorbed.

There is no `label`, `headline`, `icon`, `variant`, `tone`, `score`
or `verified` field. A boolean `verified` field anywhere in host data
for these components is a validator failure, as on the seller card.

### 2.2 Closed kind vocabulary

Six kinds, identical to the footer: `delivery`, `returns`, `cod`,
`protection`, `warranty`, `authenticity`. The kind selects the
catalog heading, the badge label template and the glyph (section 4);
it is never host free text. Adding a kind needs a delivered visual, a
catalog heading in both locales, a badge label template and a ruling
recorded in the footer spec and here — it is not an applier choice
and not a host extension point. In particular there is no `payment`,
`secure-checkout` or `seller` kind: payment promises are `protection`
or `cod` claims with stated limits, and seller quality is metrics
plus attestation, not a badge kind.

Kind semantics, binding on hosts and validator fixtures:

| Kind | The promise is about | Limit must state (examples of the fact, not copy) |
|---|---|---|
| `delivery` | Arrival of the parcel as described | Window, zone, or charge cap that bounds the promise |
| `returns` | Sending an item back after delivery | Window in days and condition bound |
| `cod` | Paying the courier on delivery | Advance amount or zone where COD is not unconditional |
| `protection` | Marketplace/brand cover if the seller fails | Money cap per order or per claim |
| `warranty` | Repair/replace cover after delivery | Duration and parts/labour bound |
| `authenticity` | The item being what the listing claims | How authenticity is judged or the claim window |

A limit that states no bound ("as applicable", "terms apply", "see
policy") fails the validator's limit-shape check in fixtures: the
limit field exists so the bound is on the surface, not behind the
link. Runtime cannot judge prose quality, so runtime enforces only
presence, length and banned vocabulary; the fixture validator enforces
the shape. This split is deliberate and is stated here so appliers do
not invent runtime prose heuristics.

### 2.3 Gating — all or nothing

A claim renders only when **every** condition holds:

1. `id` present, non-empty after trim, unique within the instance.
2. `kind` in the closed enum.
3. `guarantor`, `scope`, `limit`, `remedy`, `policyLabel` present,
   non-empty after trim, within length caps (section 2.4).
4. `policyHref` present and passes the href allowlist (section 14.4).
5. No banned vocabulary in `guarantor`, `scope`, `limit` or `remedy`
   after normalisation (section 3). `policyLabel` is not scanned,
   matching the footer: a policy page title is a fact, not a claim.
6. If `validUntil` is present: `asOf` present, both offset-bearing
   datetimes, and `asOf` not after `validUntil`.

Any failure omits the whole claim. There is no partial rendering, no
"headline without terms", no glyph with the text suppressed, and no
error text in place of the claim on the badge. In the list, an omitted
claim leaves no row, no divider and no count. One invalid claim never
invalidates its siblings in the list.

Duplicate kinds within one instance: only the first of a kind renders,
in host order. Two return promises with different limits are a host
data error, and showing both would let the buyer pick the better one
(footer 6.1, adopted unchanged). Duplicate `id` values: first wins,
later duplicates omitted, validator error in fixtures.

Instance caps: `bz-trust-badge` renders at most one claim — if the
host supplies an array-shaped value or a second claim property, the
component takes the single `claim` object only; there is no array API
on the badge, so the cap is structural, not a runtime truncation.
`bz-assurance-list` renders at most six claims (one per kind, so the
kind rule already bounds it); a seventh claim cannot be a new kind and
is therefore always a duplicate kind or invalid, omitted by rule 6.3
below with a validator failure in fixtures.

### 2.4 Length caps and wrap law

Caps are grapheme-cluster counts, validator-enforced in fixtures and
runtime-enforced by omission (an over-cap claim does not render; it is
never truncated): guarantor 60, scope 120, limit 80, remedy 160,
policyLabel 60. Overflow in the browser wraps; a limit or remedy is
never truncated, ellipsised or line-clamped at any width, in either
locale, because a truncated limit is a false claim. The badge label
likewise never truncates the guarantor name (section 5.1): the pill
wraps taller or takes its own row.

All four parts are host text, escaped as data. No host string is ever
parsed as HTML, and no field accepts raw SVG, icon path data or emoji.
Money inside scope/limit/remedy is host-formatted text (the component
never parses, converts or reformats amounts inside prose), but the
validator checks fixture amounts against the taka law: lakh grouping,
symbol prefix with no space, whole taka without decimals. Amounts are
bidi-isolated at render (section 12.3) so a taka figure inside Bangla
or RTL prose cannot reorder.

## 3. Banned unqualified vocabulary

### 3.1 The closed list

The following, case-insensitive, in `guarantor`, `scope`, `limit` or
`remedy` — and in demo/showcase data for these components — cause
rejection of that claim at runtime and validator failure in fixtures.
The list is the union of the footer list (6.4), the badges-chips
additions (4.5) and the seller-card additions (7.4), because a phrase
banned on one trust surface and allowed on another is a loophole with
a layout:

- "secure payments", "secure checkout", "safe payments"
- "easy returns", "hassle-free returns", "hassle-free", "risk-free"
- "100% safe", "100% genuine", "100% authentic", "100% original"
- "genuine guaranteed", "authenticity guaranteed", "guaranteed delivery"
- "trusted seller", "verified seller" (as a bare label), "trusted by
  millions", "trusted by thousands"
- "top seller" (without named source and date — and since these
  components have no honour fields, unconditionally here), "best
  seller" as a quality claim, "best prices", "fair prices"
- "fast delivery", "nationwide COD" as a slogan, "COD everywhere"
- "buyer protection" as a bare scope with no bound is not banned as a
  phrase — it is the catalog kind name — but a `protection` claim
  whose limit states no money cap or window fails the fixture
  limit-shape check (section 2.2).

The list is closed in this spec. Additions are a design decision
recorded here and in the footer spec together, never an applier or
host choice. The runtime constant and the validator constant are one
shared list; a grep check (TRB-04) fails if they drift.

### 3.2 Normalisation before matching

Matching runs on normalised text so trivial respelling cannot evade
it: Unicode case-fold, collapse internal whitespace, strip punctuation
between words, fold the percent sign and the word "percent" to one
form, fold Bengali digits to Latin for the numeric absolutes. The
numeric-absolute pattern is banned as a construction, not only as
listed phrases: `100` followed by `%` or "percent" adjacent to a
quality word (safe, genuine, authentic, original, secure, trusted)
rejects the claim in either digit script. Superlative constructions
("best", "top", "number one", "no. 1") adjacent to seller/shop/price/
delivery reject likewise; a sales-rank claim belongs to a rail
heading with metric and window, never inside a claim part.

Bangla equivalents are banned on the same terms. The runtime list
carries, at minimum, the Bangla renderings of: secure payment, easy
return, 100 percent genuine, trusted seller, fast delivery. Appliers
take the exact Bangla strings from the strings catalog review
(section 15) — they are catalog data, reviewed by a Bangla reader,
not strings invented in code. A claim written in Bangla is scanned
against both lists; locale does not select the list.

### 3.3 Exemptions, narrowly drawn

Legal names, shop names and policy labels are not scanned: a company
legally named with one of these words is a fact, not a claim (footer
6.4). The exemption covers `policyLabel` only within the claim
record. `guarantor` **is** scanned (conflict C3): the guarantor is
part of the composed claim line and of the badge label, so an
unqualified phrase there would be rendered as the promise itself. A
host whose legal guarantor name genuinely contains a banned phrase
uses its registered short name in `guarantor` and its full legal name
in the footer identity block, where the exemption applies. Scope,
limit and remedy have no exemption in any locale.

## 4. Glyph gating

### 4.1 The rule

A glyph renders only inside a complete, unbanned, unexpired claim,
beside its composed text, at the size in the table below. The glyph
alone claims nothing; removing the text removes the glyph. No glyph
renders during loading, in the error state, or as a placeholder for
absent data. One trust visual per claim: stacking a spot and a shield
on the same claim is banned, and no claim carries two icons.

### 4.2 Kind-to-glyph mapping

The badge and the list use different visuals for the same claim,
because they work at different sizes and densities. This is the one
sanctioned divergence from the footer mapping (conflict C4):

| Kind | `bz-trust-badge` (16px) | `bz-assurance-list`, `visual="icon"` (20px) | `bz-assurance-list`, `visual="spot"` | Footer strip (for reference) |
|---|---|---|---|---|
| `delivery` | `shield-check` | `truck` | `trust-delivery` spot, 96px (72px below 560) | `trust-delivery` spot |
| `returns` | `shield-check` | `return-arrow` | `trust-returns` spot, 96px (72px below 560) | `trust-returns` spot |
| `cod` | `shield-check` | `pay-cod` | `trust-cod` spot, 96px (72px below 560) | `trust-cod` spot |
| `protection` | `shield-check` | `shield-check` | `shield-check` icon, 24px | `shield-check` icon, 24px |
| `warranty` | `shield-check` | `shield-check` | `shield-check` icon, 24px | `award` icon, 24px |
| `authenticity` | `shield-check` | `shield-check` | `shield-check` icon, 24px | `verified-seal` icon, 24px |

Rationale, binding:

- **Badge: one glyph for every kind.** At 16px inside a pill, the
  glyph's job is to mark "this is a claim with terms behind it", and
  the composed label carries the kind and guarantor in words.
  Kind-specific glyphs at badge size would invite reading the icon as
  the promise ("truck = fast delivery") and would break the seller
  card's one-glyph-slot priority, which already assumes `shield-check`
  for any claim kind. `shield-check` minimum size is 16 (icons-status
  section 1); the badge renders it at exactly 16, never 14.
- **List, icon visual: topic glyphs where a truthful one exists.**
  `truck` (min 18, rendered 20), `return-arrow` (min 16, rendered 20)
  and `pay-cod` name the topic beside the full claim line; they do not
  promise speed, ease or unconditional COD because the line beside
  them states the bound. `protection`, `warranty` and `authenticity`
  have no topic glyph that does not overclaim, so they take
  `shield-check` at 20.
- **List, spot visual: footer geometry.** Spots follow
  promo-illustration section 6 unchanged: 72–120px wide, `aria-hidden`
  decoration beside text, never without the composed line, at most
  three spots in one list, one per claim, no key repeated in the list,
  no shield/check/padlock/star inside a spot, arc and geometry fixed
  in RTL (`keep`). Kinds without a spot take the 24px icon, exactly
  as in the footer strip, so a spot list and the footer strip are
  visually the same surface at different addresses.
- **Warranty and authenticity depart from the footer icons here.**
  `award` names a named honour with source and date (icons-status
  4.5); a warranty is not an honour, so the list uses `shield-check`
  and the footer mapping is flagged for reconciliation (conflict C4).
  `verified-seal` is reserved for the verified-delivery tier
  (icons-status 4.6) and badges-chips 4.5 bans it beside a trust claim
  implying the same thing twice; an authenticity claim therefore
  carries `shield-check`, following the seller-card C5 precedent.

### 4.3 Banned glyphs in both components

No slot exists for any of these, at any priority, in any state:

- `shield` (empty): an empty shield beside a promise reads as the
  promise itself (footer 6.3, seller-card 7.3).
- `lock` / `unlock`: lock means an inspectable boundary (PIN handoff,
  withheld data), never generic reassurance and never a checkout
  decoration (icons-status 4.3). A payment-boundary statement belongs
  to the payment surface's own copy, not to a trust badge.
- `verified-seal`: reserved for verified delivery (above).
- `award`: reserved for named honours (above).
- `star` / `star-fill`, `check-disc` / `check-disc-fill`: rating and
  success semantics; a claim is neither a rating nor a completed
  action. Marigold (`--bz-accent`) is rationed to stars and never
  colours a trust glyph.
- `flash`, `percent`, `tag`, `ticket`: commerce-signal glyphs with
  their own gating; urgency and saving never decorate a promise.
- Any `pay-` mark other than `pay-cod` in its mapped row, any
  provider logo, letter tile or brand colour, any `cat-` tint.
- Any host-supplied icon key: there is no `icon` attribute or field.
  Unknown or host-invented keys cannot occur because the mapping is
  closed; the generic fallback icon is never used here, because a
  fallback glyph beside a claim would be an unreviewed visual claim.

### 4.4 Co-occurrence on a surface

`shield` and `shield-check` share a silhouette and must not share a
surface without distinguishing words (icons-status 4.2); since
`shield` is banned here, the remaining rule is: at most one
`shield-check` per entity per surface outside the list rows
themselves. Concretely, a buy box shows either the badge (one
`shield-check`) or the list, or the badge above the list with the
badge's claim **excluded** from the list rows (section 8.2) — never
the same claim twice, once as badge and once as row. Identity-chip
and honour glyphs on a seller card follow seller-card 7.3 priority;
these components never render a second glyph to compete with them.

## 5. `bz-trust-badge` — anatomy and measurements

### 5.1 Geometry

All spacing from the `--bz-space-*` scale; px figures are 16px-root
equivalents. Logical properties throughout; no physical left/right.

| Part | Measurement |
|---|---|
| Hit target (the `<button>`) | min-block-size `--bz-control-h-min` (44px); min-inline-size 44px; padding-block `--bz-space-4` (8px); padding-inline 0; background transparent; border 0 |
| Visual pill (inner span, centred in target) | min-block-size 28px; padding-inline `--bz-space-5` (12px); padding-block `--bz-space-2` (4px); radius `--bz-radius-pill`; gap `--bz-space-3` (6px) between glyph, label, chevron |
| Glyph | `shield-check` 16px, `aria-hidden`, flex-none |
| Label | 13px / 600, line-height 18px Latin, 22px Bangla; wraps, never truncates |
| Chevron | `chevron-down` 14px, `aria-hidden`, flex-none; rotates 180 degrees when expanded |
| Disclosure panel | margin-block-start `--bz-space-4` (8px); padding `--bz-space-6` (16px); radius `--bz-radius-md` (12px); 1px border; max-inline-size `--bz-shell-reading` (720px) and never wider than the container |
| Claim line in panel | 14px / 400, line-height 20px Latin, 24px Bangla; max-inline-size 52ch |
| Policy link row | min-block-size 44px; gap `--bz-space-3` (6px); `chevron-right` 14px at inline-end of label; persistent underline |

The 28px visual + 8px + 8px = 44px target is the badges-chips 6.3
construction, identical to the seller-card identity chip, so badge,
identity chip and applied-filter chip align on any surface where they
meet. Adjacent hit areas are separated by at least `--bz-space-4`
(8px) of host row gap; targets never overlap. The pill's inline size
is content-sized up to 100% of the container; a long guarantor name
wraps the label to two lines and the pill grows taller (radius stays
pill) rather than clipping the name. At container widths below 360 the
badge takes its own row in host composition; the component itself
never shrinks the label below 13px and never drops the chevron to save
width, because the chevron is the disclosure affordance.

Emphasis: `emphasis="soft"` (presentational default) is the
primary-soft pair. `emphasis="solid"` is `--bz-primary` fill with
`--bz-on-primary` label and glyph, permitted only for the single
primary badge in a product-detail buy box (badges-chips 4.5). Solid
is a host assertion the validator checks in fixtures against the
surface caps; the component cannot know its surface and renders what
it is told. Solid never appears on a seller card, in a list, in
checkout or in the footer.

### 5.2 Composed label

The label is composed from kind and guarantor by catalog template,
never host text:

| Kind | English template | Bangla template |
|---|---|---|
| `delivery` | Delivery covered by {guarantor} | {guarantor} ডেলিভারি কভার করে |
| `returns` | Returns covered by {guarantor} | {guarantor} রিটার্ন কভার করে |
| `cod` | Cash on delivery by {guarantor} | {guarantor} ক্যাশ অন ডেলিভারি দেয় |
| `protection` | Buyer protection by {guarantor} | {guarantor} ক্রেতা সুরক্ষা দেয় |
| `warranty` | Warranty by {guarantor} | {guarantor} ওয়ারেন্টি দেয় |
| `authenticity` | Authenticity covered by {guarantor} | {guarantor} আসল পণ্য কভার করে |

The seller-card templates ("Buyer protection by {guarantor}",
"Returns covered by {guarantor}") are adopted verbatim for those
kinds; the remaining four follow the same grammar. Every label names
the guarantor: a badge that says only "Buyer protection" is the
opaque badge Phase 1 rejects, and the schema makes it unrenderable
because the template has no guarantor-free form.

### 5.3 Disclosure panel

Activating the badge toggles an inline panel directly below it, in
the same container, pushing following content down. It is not a modal,
not a sheet, not a popover and not a tooltip: claim terms are content,
and content that floats over the buy button or vanishes on scroll is
terms the buyer cannot re-read at the moment of payment. Panel
contents, in order, and nothing else:

1. Kind heading (catalog name of the kind, 14px / 600, sentence case,
   never uppercase — it names a promise; footer section 4 rule).
2. The composed claim line, template `claim.line` shared with the
   footer: "{guarantor} covers {scope}, up to {limit}. If it goes
   wrong: {remedy}." Whole-template substitution, never fragment
   concatenation in code.
3. The policy link: host `policyLabel` text plus `chevron-right`
   14px (flips in RTL), 44px row, `--bz-primary-text`, persistent
   underline.

No slot, no extra copy, no second claim, no rating, no "learn more"
generic link. The panel is part of the claim; a claim whose policy
link is rejected does not render at all (section 2.3), so the panel
can never present terms with the full policy unreachable.

Expanded state is controlled or uncontrolled per section 14.2. The
chevron rotates at `--bz-duration-2` with `--bz-ease-standard`,
transform only; panel content appears instantly (height animation is
a layout property and banned by motion law). Closing returns focus
nowhere — focus stays on the badge button, which never unmounts.
`Escape` while focus is inside the panel collapses it and returns
focus to the badge; `Escape` on the badge itself collapses if
expanded and is otherwise a no-op. There is no focus trap: the panel
is inline content in tab order (badge, then policy link, then host
content).

## 6. `bz-assurance-list` — anatomy and measurements

### 6.1 Structure

The list is the full record: every rendered claim shows its kind
heading, composed line and policy link without interaction. Rows are
not disclosures and not links; the only interactive element in a row
is its policy link. This is the deliberate density difference from
the badge — where the badge earns its compactness by disclosure, the
list earns its space by showing the limit and remedy unprompted, which
is why it belongs beneath the buy box, in checkout and on seller and
policy surfaces rather than on cards.

Optional list heading: catalog `assurance.heading` ("Assurance and
terms"), rendered only when the host sets `heading` (presentational
boolean, default off) — the component never invents a heading above
host content that already has one. The heading carries no count: "3
protections" is a quantity claim about promises and is banned as
copy. Heading level follows `heading-level` (section 14.1); row kind
headings are one level below it, or `heading-level` itself when no
list heading renders.

### 6.2 Row geometry

`visual="icon"` (presentational default):

| Part | Measurement |
|---|---|
| Row | padding-block `--bz-space-6` (16px); padding-inline 0 in a bare list, `--bz-space-6` (16px) when `framed`; gap `--bz-space-5` (12px) between visual and text block |
| Icon tile | 36px square, radius `--bz-radius-round`, flex-none, glyph 20px centred |
| Text block | kind heading 14px / 600; claim line 14px / 400, max 52ch; policy link 44px row |
| Divider | 1px `--bz-border` hairline between rows; none above first or below last |
| Framed container (`framed` boolean) | 1px `--bz-border` border, radius `--bz-radius-md` (12px), background `--bz-surface`; unframed is transparent and borderless |

`visual="spot"`: each row follows footer assurance geometry — spot
96px wide (72px below container 560) at inline-start, text block
beside it, claim line max 52ch; kinds without a spot take a 24px icon
in a 36px tile aligned to the same inline-start edge so text blocks
align across rows. Spot rows stack full-width below 560 with the spot
above the text block at 72px, never beside squeezed text.

Layout by container width (named container queries, allowlisted
thresholds only):

- Below 560: single column, rows stacked, spot-above-text for spot
  visual.
- 560 to 767: single column for icon visual; spot visual rows keep
  spot-beside-text.
- 768 and up: icon visual may render two columns when 3 or more
  claims render (`repeat(2, 1fr)`, gap `--bz-space-8` 24px block,
  `--bz-space-8` inline), reading order row-wise in DOM order; 1–2
  claims stay single column at max-inline-size `--bz-shell-reading`
  (720px), inline-start aligned, never stretched full width — a lone
  claim stretched across a desktop buy box reads as a banner, not a
  term (footer 2.4 rule). Spot visual stays single column at all
  widths; spots in a two-column grid become the badge wall
  promo-illustration bans.
- The list never scrolls internally, never accordions, and never
  truncates to "show more": six claims maximum is already the cap,
  and hiding a remedy behind a show-more control is the disclosure
  the badge exists to provide honestly at compact size.

### 6.3 Row copy

Kind heading from the catalog (`claim.kind.*`, shared with the
footer), composed line from `claim.line`, policy link as in
section 5.3. No per-row summary, no bolded limit extraction, no
reordering of the four parts: the sentence order guarantor, scope,
limit, remedy is the reading order on every surface, so the bound is
always in the same place in the sentence. Emphasis inside the line
(bolding the limit) is banned — host text is data, and component-side
emphasis on one part would let layout argue with the terms.

## 7. Colour tokens and typography

Canonical values live in `colour-light.md` / `colour-dark-cvd.md`.
Components consume semantic tokens through one private alias block
per the Phase 1 token architecture; body CSS uses aliases with no
fallbacks. No hex, no primitive `--bz-p-*`, no invented token name
appears in either component.

| Surface / element | Token |
|---|---|
| Badge pill, soft emphasis | `--bz-primary-soft` fill; label and glyph `--bz-primary-text`; chevron `--bz-primary-text` |
| Badge pill, solid emphasis | `--bz-primary` fill; label, glyph, chevron `--bz-on-primary` |
| Badge pill border, soft | 1px `--bz-border-strong` (the pill boundary must meet 3:1 non-text on any host surface) |
| Badge hover (fine pointers) | border colour `--bz-primary-text`, fill unchanged; no lift, shadow or scale |
| Badge active / expanded | fill unchanged; chevron rotation plus label weight 700 is the cue — never colour alone |
| Disclosure panel | `--bz-surface` background; 1px `--bz-border` border |
| Kind heading, claim line | `--bz-text` |
| Policy link | `--bz-primary-text`, persistent underline |
| List icon tile | `--bz-primary-soft` fill; glyph `--bz-primary-text` |
| List spot roles | Per promo-illustration 7.1: stage `--bz-primary-soft`, paper `--bz-surface`, ink `--bz-text`, band `--bz-primary` |
| Row divider, framed border | `--bz-border` (decorative only) |
| Error row (list only) | `--bz-danger-tint` background, `--bz-danger-text` heading, `--bz-text` body, `error-cross` 20px in `--bz-danger-text` |
| Loading skeleton | `--bz-surface-inset` blocks; no glyph, no label text |
| Focus ring | `--bz-focus-inner` plus `--bz-focus-ring` double ring (section 13) |

Banned in both components: `--bz-accent` (marigold is stars only),
`--bz-sale` and `--bz-saved` (a promise is not a discount or a
wishlist state), `--bz-success`, `--bz-warning` and their tints
(a claim is not a success state and its absence is not a warning),
category tints `--bz-cat-*`, `--bz-scrim`, and any per-guarantor or
per-kind colour. Kind is distinguished by heading text and glyph
shape, never by hue: six kinds in six colours would be a legend the
buyer must memorise to read their own terms. Colour is never the only
signal: expanded adds chevron rotation and weight, error adds icon
shape and heading word, solid emphasis still carries glyph plus label
plus chevron.

Contrast obligations are the declared pairs of the canonical tables:
`--bz-primary-text` on `--bz-primary-soft` and on `--bz-surface` at
4.5:1 or better, `--bz-on-primary` on `--bz-primary` at 4.5:1 or
better, `--bz-text` on `--bz-surface` at 4.5:1 or better,
`--bz-border-strong` pill boundary at 3:1 or better against the host
surface. If a host theme breaks a declared pair, that is a theme
failure surfaced by the CI contrast matrix, not something these
components compensate for with local overrides.

Typography roles from `typography.md`; no intermediate sizes. Badge
label 13px / 600 is the badges-chips trust-badge size and is the
smallest text in either component; claim prose is 14px / 400; kind
headings 14px / 600 sentence case. Weights 400–700 only. No italic
anywhere. Numerals inside claim prose follow the host text as written
(the validator checks fixture amounts, section 2.4); catalog templates
contain no numerals. Tabular numerals apply to any amount the host
writes, via the prose font settings, so stacked limits align.

## 8. Placement caps

### 8.1 Per-surface caps

Caps are host-composition law, validator-enforced in fixtures and
showcase compositions. The components enforce what they can
structurally (one claim on the badge, one per kind in the list); the
rest is composition discipline, stated here so appliers and hosts
share one table. It extends badges-chips section 7 without loosening
any row of it.

| Surface | Cap | Notes |
|---|---|---|
| Product card | 0 badges, 0 list rows | Trust badge only on seller card / detail, not per product card (badges-chips 6.2). A card grid of shields is badge soup at scale. |
| Product detail buy box | 1 badge + 1 list (badge claim excluded from list) + assurance-row COD/delivery chips | Solid emphasis permitted here only. Trust never evicted by voucher/stock caps. |
| Seller card | 1 badge maximum, no list | Further claims belong to the assurance list on the seller page, not more badges on the card. Glyph priority vs identity chip and honour: seller-card 7.3. |
| Seller / brand page | 1 badge + 1 list (badge claim excluded) | Identity attestation renders by its own component rules beside, not inside, these. |
| Cart drawer / cart page | 0 badges; list maximum 3 claims, icon visual only | Composed into the drawer's `assurance` slot; the drawer invents no claim. Spot visual banned in the drawer (space and repetition). |
| Checkout | 0 badges; list maximum 3 claims, icon visual only, below payment picker | Never inside a payment card, never above the place-order bar, never as a substitute for fee/total disclosure. |
| Payment picker card | 0 | Payment-picker 4.2: no shield, lock or secure copy on a card. |
| Review card / Q&A | 0 | Verified-delivery chip and answerer-role text own credibility there. |
| Order header / parcel card | 0 badges; list only for a claim that governs that parcel (for example returns window) | Status chips own the header; a generic protection badge on a delivered parcel is decoration. |
| Footer assurance strip | 3 claims as list items, 0 badges | The footer's own rendering of the shared schema; `bz-assurance-list` with `visual="spot"` is not composed into the footer, which already owns that strip. |
| Promo / campaign slot | 0 | A campaign is not a guarantor. Sponsored content never borrows a trust glyph. |
| Header / bottom nav / sticky bars | 0 | Chrome carries counts and destinations, not promises. The sticky buy bar carries no chips (badges-chips 6.2). |

### 8.2 The badge-plus-list rule

Where badge and list share a surface, the badge's claim is excluded
from the list rows: the badge is the primary claim, the list is the
remainder. The host passes the remaining claims to the list; the
validator fails a fixture where the same claim `id` appears in both,
or where two claims of the same kind with different limits appear
across badge and list for one entity. Total distinct claims per
entity per surface is therefore at most six, and the buyer never
reads the same promise twice in two densities.

### 8.3 Page-level duplication

The same claim `id` for the same entity renders once per page outside
the footer strip. The footer strip is the sanctioned repeat — it is
the accountability record at the foot of every page — but a buy-box
list and a checkout list on one page, or two badges for one seller in
a comparison table's seller column, are duplication. Comparison
offers mode states returns/warranty as structured rows (Phase 1
comparison directive), not as badges per offer. Hosts own page
composition; the validator checks showcase and fixture pages for
duplicate claim ids per entity, and appliers document the rule in the
registry entry for both components.

Eviction priority when a surface is over cap is never "shrink the
badge": the badge is removed whole or the competing chip is evicted
per badges-chips section 7 (voucher before stock; trust never
evicted in the buy box). A trust badge rendered below 28px visual,
without its chevron, or with a truncated guarantor to fit a row is a
defect, not a responsive behaviour.

## 9. States

### 9.1 Absent and empty

No `claim` (badge) or no `claims` / empty array (list) renders
nothing: zero height, no landmark, no heading, no reserved space, no
event. An explicitly empty array is honoured as explicitly empty.
Absence is not labelled, greyed or explained (law 6). A list whose
claims all fail gating renders nothing, identically to absent — the
buyer cannot distinguish "no promises" from "promises withheld for
incompleteness", and must not be invited to guess.

### 9.2 Invalid

Invalid claim data renders nothing for that claim (section 2.3).
JSON attribute parse failure renders the component empty, not an
error panel: parse failure is a host bug, not buyer-facing state, and
an error panel would assert something about protection that the
component does not know. Property values are validated item by item;
one invalid claim never invalidates its siblings.

### 9.3 Loading

`loading` (boolean presence-only) is host-asserted while claim data
is in flight. Badge: a skeleton pill at the exact badge geometry
(28px visual in a 44px target, `--bz-surface-inset`, width 160px or
the width of the previously rendered badge if one existed), no glyph,
no label text, not focusable, container `aria-busy="true"`. List:
skeleton rows matching row geometry (36px tile block, two text lines
at 14px line-height, divider), count from `loading-rows` (integer
1–6, presentational; absent renders 2 rows). No claim, glyph, link or
heading renders during loading, and nothing focusable exists inside
either component. Skeleton shimmer follows the loading-state law:
transform/opacity only, paused offscreen, removed under reduced
motion. Loading never times out inside the component; the host
resolves it to data, empty or error. A skeleton shield outline is
banned: a shield shape during loading is a promise made before the
terms arrive.

### 9.4 Error

`error` is a host-asserted object `{ message?, retryable? }` meaning
the claim record could not be loaded — distinct from absent (no
promises) and from invalid (host bug). Badge: renders nothing (a
badge-shaped error would still read as a badge); the host surfaces
the failure in surrounding copy if it matters. List: renders one
error row (section 7 tokens, `error-cross` 20px, heading from catalog
`assurance.errorHeading`, body from host `message` or catalog default
stating the record is unavailable and protection terms are unchanged
by the failure) plus a retry button (secondary variant, 48px) only
when `retryable` is true, emitting `bz-assurance-retry`. Error with
valid claims present shows the claims and ignores the error: stale
complete terms are more honest than an error that hides them, and the
host refreshes in place. The error copy never says or implies "no
protection", "not covered" or "buy at your own risk".

### 9.5 Expired

A claim past `validUntil` against host `asOf` renders nothing, in
both components, with no expired styling, no warning colour and no
"expired" label (section 2.1). If every claim in a list is expired,
the list renders nothing. The host may state expiry in surrounding
editorial copy where it is material (for example on a policy page);
the components never announce it, because an expired campaign claim
is not evidence about the seller.

### 9.6 Interactive states (badge)

Rest, hover (fine pointers only: border colour change, section 7),
focus-visible (double ring around the visual pill, offset 2px, never
clipped by the row), active (pressed: fill unchanged, no scale),
expanded (chevron rotated 180 degrees, label weight 700, panel
present), collapsed. There is no disabled state: a claim that cannot
be disclosed does not render, so a disabled badge — a promise the
buyer may not inspect — is unrepresentable. There is no selected,
pressed-toggle or count state. Policy link states: rest (underlined),
hover (underline retained, colour `--bz-primary-text`), focus-visible
(double ring), visited (no colour change; policy links do not carry
visited semantics worth signalling).

### 9.7 Data refresh

Updating `claim` / `claims` patches in place. If the focused badge's
claim id is unchanged, focus and expanded state survive and the label
and panel text update in the same nodes. If the claim is removed
while its badge or policy link holds focus, focus moves to the host
element that contained the component if it is focusable, else to the
next focusable element in DOM order — never dropped to `body` by a
data refresh. Expanded state for a claim whose id disappears is
discarded; a new claim id starts collapsed unless controlled
(section 14.2). No live region announces claim changes: terms changing
under a buyer are a host communication obligation (and, at checkout,
an acknowledgement gate owned by the checkout composition), not a
toast.

## 10. Dark mode, forced colors, reduced motion

### 10.1 Dark mode

Token flip only; no layout shift between themes, no dark-specific
glyph or spot variant, no opacity dimming. Standalone precedence
follows the Phase 1 dark directive: `theme` attribute, then host
tokens, then OS preference. The primary-soft pair, pill border and
icon tile must remain distinguishable from `--bz-surface`,
`--bz-surface-muted` and `--bz-bg` in both themes; if a host theme
collapses the soft pair, the theme fails the contrast matrix — the
components do not add local outlines to compensate beyond the
specified `--bz-border-strong` pill border, which exists in both
themes. Spot stage/paper/ink flip by token per promo-illustration
section 8.

### 10.2 Forced colors

Closed system-colour vocabulary per `focus-forced-colors.md`;
`forced-color-adjust: none` is banned everywhere in both components.

| Element | Forced-colors mapping |
|---|---|
| Badge pill, both emphases | `Canvas` background, 1px `CanvasText` border, label/glyph/chevron `CanvasText` |
| Badge expanded | Border width 2px `CanvasText` plus chevron rotation plus weight — expanded never relies on fill |
| Icon tile | `Canvas` background, 1px `CanvasText` border, glyph `CanvasText` |
| Panel / framed list | `Canvas` background, 1px `CanvasText` border |
| Claim line, headings | `CanvasText` |
| Policy link | `LinkText`, underline retained |
| Error row | `Canvas` background, 1px `CanvasText` border, heading and icon `CanvasText` (shape plus word carry it) |
| Skeleton | `Canvas` with 1px `CanvasText` dashed border (dashed = placeholder here, per empty-state law) |
| Focus ring | 2px `Highlight` outline, offset 2px |
| Trust spots | Stage and paper fills `Canvas`, ink and band `CanvasText`; scene remains nameable with fills removed |

Solid emphasis collapses to the same forced-colors rendering as soft:
emphasis is hierarchy, not meaning, and forced-colors users lose no
information when it flattens.

### 10.3 Reduced motion

Chevron rotation and any hover transition compute to 0ms duration
under `prefers-reduced-motion: reduce` via the duration tokens
collapsing; end states are identical. Panel appearance is instant in
both modes. No badge pop, pulse, shimmer loop, count-up or entrance
animation exists in either component at any setting: a promise does
not bounce. Skeleton shimmer is removed, leaving static blocks.

## 11. Mobile and desktop behaviour

Mobile (container below 560) is the design centre, not a squeeze:
badge label wraps rather than truncates, list rows stack, spot rows
put the 72px spot above the text, policy links keep 44px rows, and
the disclosure panel spans the container width minus host gutter.
Nothing is hidden behind hover, nothing requires a long-press, and
the badge is operable one-handed in the buy box without reaching
past the sticky buy bar — the badge itself never enters the sticky
bar (section 8.1).

Desktop (768 and up) adds only the two-column icon list (section 6.2)
and wider panel measure up to `--bz-shell-reading`. The badge does
not grow, gain a hover preview or open on hover at any width: hover
disclosure of terms is terms keyboard and touch users cannot reach,
and a hover-opened panel that closes on pointer-leave cannot be read
while reaching for the buy button. Click/tap and keyboard activation
are the only triggers everywhere.

Text scaling: at 200% text zoom both components reflow without
horizontal scroll at 320px container width; the pill wraps taller,
list rows stack (two-column layout yields to single column when row
text would fall below 36ch), and no text is clipped by fixed heights
— there are no fixed heights on text containers in either component.

## 12. Bangla and RTL behaviour

### 12.1 Locale resolution and strings

Locale resolves as: `locale` attribute, ancestor `lang`, document
`lang`, English. Every user-facing string is catalog data
(section 15), overridable as a whole via the `strings` property;
aria-label templates included. No literals outside the defaults
table, no fragment concatenation, whole templates with named
placeholders. Host claim parts are data in whatever language the host
supplies; the component sets `lang` on the claim line only when the
host declares a per-claim language via the instance `locale` — it
never guesses language from script.

### 12.2 Bangla layout

Bangla faces are structurally appended outside the host font variable
(typography law). Bangla line-heights: badge label 22px, claim line
24px, kind heading 22px. Uppercase and letter-spacing resets apply to
any Latin-styled heading treatment; kind headings are sentence case
in English and carry no tracking in Bangla. The badge pill and list
rows reserve the Bangla line box from first render so a locale switch
does not shift the buy box. Guarantor names in Latin script inside
Bangla templates are bidi-isolated (section 12.3) and never
transliterated by the component. Numerals: catalog templates contain
none; amounts inside host claim parts follow the host's numerals
choice, with the validator checking fixture grouping in both scripts.

### 12.3 RTL and bidi

Logical properties everywhere; the only physical values permitted are
the safe-area gutter rule inherited from spacing-layout. Directional
glyphs flip per the icon registry: `truck`, `return-arrow` and
`chevron-right` flip; `shield-check`, `pay-cod`, `chevron-down` and
the trust spots keep (spot arc geometry is fixed, promo-illustration
6.2). The badge row, list row and panel mirror as units: glyph at
inline-start, chevron at inline-end, in both directions.

Bidi isolation (`unicode-bidi: isolate` or `<bdi>`) wraps: guarantor
name inside templates, each host claim part inside the composed line,
policy label, and any amount, percent, date or ID inside host text
that the component can identify as a separate run — in practice the
whole-part isolation is the mechanism, since the component does not
parse prose. A Latin guarantor name in an RTL sentence and a Bangla
scope inside an English template both read in correct order without
host intervention.

## 13. Accessibility

- Badge is a real `<button type="button">` with `aria-expanded` and
  `aria-controls` naming the panel id. Panel is a `region` labelled
  by the kind heading. Accessible name of the button is the visible
  label plus the catalog suffix (", details") — name contains visible
  text, per label-in-name. No `aria-label` override that replaces
  the visible label.
- List is a `<ul>` of `<li>` rows when it renders 2 or more claims,
  and a single row without list semantics for 1 claim (a one-item
  list announces list position noise for no benefit). Row kind
  headings follow `heading-level` (sections 6.1, 14.1). The list
  heading, when rendered, labels the list via `aria-labelledby`.
- Glyphs and spots are `aria-hidden="true" focusable="false"` and
  absent from the accessibility tree. Meaning is in the text; the
  glyph adds nothing a screen reader needs.
- Policy links: accessible name is the visible `policyLabel`, plus
  the catalog new-tab suffix only when the host opens a new tab
  (`target="_blank"` is the only permitted target value, always with
  `rel="noopener noreferrer"`). Link purpose is determinable from the
  label plus its row context; hosts are validator-warned against
  "click here" / "learn more" policy labels in fixtures.
- Keyboard: Tab reaches badge, then policy link when expanded, in
  DOM order. Enter/Space toggle. Escape collapses per section 5.3.
  No roving tabindex, no arrow-key model: these are a disclosure and
  a list, not a menu or toolbar, and must not borrow those roles.
- Focus ring: double ring (`--bz-focus-inner` plus `--bz-focus-ring`,
  5px footprint) around the visual pill via `:focus-visible` on the
  button, offset 2px, with scroll-padding clearance so sticky chrome
  never clips it. Policy link ring follows the same construction.
- No live regions. Expansion is announced by `aria-expanded` state
  change on the focused button; claim data refreshes are silent
  (section 9.7). Loading sets `aria-busy` on the container; the
  skeleton itself is `aria-hidden`.
- Touch targets: badge 44px block, policy link 44px block, retry
  48px. Adjacent targets separated by at least 8px. No target is
  smaller at any density; there is no density attribute.
- Colour independence: kind by heading text, expanded by chevron and
  weight, error by shape and word, emphasis by position and size of
  surface — verified in greyscale and forced-colors fixtures
  (TRB-16, TRB-17).

## 14. API

Phase 1 grammar applies to both components: closed attribute types,
no data defaults, invalid renders omitted/empty never zero or a
guessed choice, every attribute has a camelCase property, pre-upgrade
property capture, controlled state, named slots only (here: none),
private internals. Structured data is property-first; JSON attributes
mirror the same schemas for declarative use. Setting a property to
`null`/`undefined` clears it; an empty array is honoured as
explicitly empty. Presentational/mechanical defaults only — every
default below is presentational, and no default supplies claim data,
copy, identity or a choice among claims.

### 14.1 Attributes and properties

`bz-trust-badge`:

| Attribute | Property | Type | Default |
|---|---|---|---|
| `entity-id` | `entityId` | string, required to render | none |
| `entity-kind` | `entityKind` | enum `marketplace`/`seller`/`brand`/`listing` | none (absent renders nothing) |
| `claim` | `claim` | JSON object (section 2.1) | none |
| `emphasis` | `emphasis` | enum `soft`/`solid` | `soft` (presentational) |
| `expanded` | `expanded` | boolean presence-only | uncontrolled, collapsed |
| `loading` | `loading` | boolean presence-only | false |
| `error` | `error` | JSON object (section 9.4) | none |
| `heading-level` | `headingLevel` | enum `2`/`3`/`4` | `3` (presentational) |
| `locale` | `locale` | enum `en`/`bn` | resolved (section 12.1) |
| `numerals` | `numerals` | enum `latn`/`beng` | by locale |
| `theme` | `theme` | enum `light`/`dark`/`system` | resolved (section 10.1) |
| — | `strings` | object, catalog overrides (section 15) | built-in catalog |

`bz-assurance-list`:

| Attribute | Property | Type | Default |
|---|---|---|---|
| `entity-id` | `entityId` | string, required to render | none |
| `entity-kind` | `entityKind` | enum as badge | none (absent renders nothing) |
| `claims` | `claims` | JSON array (section 2.1), max 6 rendered | none |
| `visual` | `visual` | enum `icon`/`spot` | `icon` (presentational) |
| `framed` | `framed` | boolean presence-only | false |
| `heading` | `heading` | boolean presence-only | false |
| `loading` | `loading` | boolean presence-only | false |
| `loading-rows` | `loadingRows` | integer 1–6 | 2 (presentational) |
| `error` | `error` | JSON object (section 9.4) | none |
| `heading-level` | `headingLevel` | enum `2`/`3`/`4` | `3` (presentational) |
| `locale` / `numerals` / `theme` / `strings` | as badge | as badge | as badge |

Deleted-by-design API, no shims: there is no legacy component, so
nothing migrates; the following plausible attributes are explicitly
not offered and their presence is a validator error in fixtures —
`label`, `text`, `headline`, `icon`, `verified`, `trusted`, `score`,
`tone`, `href` (the policy href lives inside the claim), and any
free-text badge attribute on any host component that would duplicate
this surface. The legacy payment free-text badge stays deleted
(badges-chips section 7).

### 14.2 Controlled state

`expanded` on the badge is the only interactive state. Uncontrolled:
the component toggles internally and emits the event as notification.
Controlled (host sets the `expanded` property): activation emits the
event as a change request and renders the host's value; the component
never flips internal state under a controlled property. The event is
cancelable in both modes; cancelling in uncontrolled mode vetoes the
toggle, cancelling in controlled mode leaves host state untouched —
one event whose meaning follows the control mode, following the
footer column-toggle precedent (footer C6). The list has no
interactive state to control.

### 14.3 Slots

None, in either component. A slot is how unqualified claims re-enter
through the side door (footer 15.2 rule): slotted copy beside a
shield is a claim with no schema. Hosts needing editorial copy near
a claim place it outside the component, where it is visibly the
host's copy and carries no glyph. Composition slots in other
components (cart drawer `assurance`, price-summary `assurance`)
receive these components as their content; the slot boundary belongs
to the host component.

### 14.4 Href allowlist and validation

`policyHref` passes the one copied validator, identical to the
footer's: allowed are relative path/query/fragment references and
absolute `https:` URLs; rejected are `javascript:`, `data:`,
`vbscript:`, `file:`, protocol-relative URLs, URLs with embedded
credentials, control characters or whitespace anywhere, and `http:`
downgrade. A rejected href omits the whole claim (section 2.3) —
never rendered as dead text, never replaced with a generic policy
URL. All host strings are escaped as data; no field accepts raw SVG,
icon path data or emoji. JSON parse failure renders empty
(section 9.2).

### 14.5 Events

Grammar `bz-entity-verb`, literal names only, `bubbles: true`,
`composed: true`, identity first and unlocalised in every payload.
No event fires for a no-op, an empty render, or a claim omission.

| Event | Cancelable | Payload |
|---|---|---|
| `bz-trust-badge-toggle` | Yes | `{ entityId, entityKind, claimId, kind, expanded, previousExpanded, origin: "badge" \| "escape" }` |
| `bz-trust-policy-activate` | No | `{ entityId, entityKind, claimId, kind, href, surface: "badge" \| "list" }` — fires on click and keyboard activation, before navigation, for host analytics/routing observation; the component never calls `preventDefault` on navigation |
| `bz-assurance-retry` | No | `{ entityId, entityKind }` — error-state retry request (section 9.4) |

No payload carries claim prose, guarantor name or policy label:
identity and kind are enough for analytics, and prose in event logs
is how terms leak into systems that cannot honour them. Hosts are
warned in the registry manifest not to log payloads beyond identity
fields.

## 15. Strings catalog

Built-in strings, overridable as a whole via the `strings` property;
no literals outside the defaults table; whole templates with named
placeholders only. `claim.line`, `claim.kind.*` and
`assurance.heading` are shared with the footer catalog verbatim —
one string, three surfaces; an override applies to all surfaces the
host composes, and the validator fails a fixture where badge, list
and footer render different claim lines for the same claim.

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
| `badge.label.delivery` | Delivery covered by {guarantor} | {guarantor} ডেলিভারি কভার করে |
| `badge.label.returns` | Returns covered by {guarantor} | {guarantor} রিটার্ন কভার করে |
| `badge.label.cod` | Cash on delivery by {guarantor} | {guarantor} ক্যাশ অন ডেলিভারি দেয় |
| `badge.label.protection` | Buyer protection by {guarantor} | {guarantor} ক্রেতা সুরক্ষা দেয় |
| `badge.label.warranty` | Warranty by {guarantor} | {guarantor} ওয়ারেন্টি দেয় |
| `badge.label.authenticity` | Authenticity covered by {guarantor} | {guarantor} আসল পণ্য কভার করে |
| `badge.nameSuffix` | , details | , বিস্তারিত |
| `assurance.errorHeading` | Assurance unavailable | নিশ্চয়তার তথ্য পাওয়া যাচ্ছে না |
| `assurance.errorBody` | The protection terms could not be loaded. This does not change any cover on this order. | সুরক্ষার শর্ত লোড করা যায়নি। এতে এই অর্ডারের কোনো কভার বদলায় না। |
| `assurance.retry` | Try again | আবার চেষ্টা করুন |
| `link.newTab` | (opens in a new tab) | (নতুন ট্যাবে খুলবে) |
| `state.loading` | Assurance loading | নিশ্চয়তার তথ্য লোড হচ্ছে |

Banned-vocabulary Bangla strings (section 3.2) live in the same
catalog review, as data beside these templates, so a Bangla reader
reviews bans and copy together. Appliers add no string literal
outside this table's extension points.

## 16. Acceptance checks for appliers

Each check is measurable; "looks right" is not a check. Fixture data
is fictional and labelled as such in the showcase, with guarantor
names that are obviously not real companies. Showcase demo claims
obey every rule in this spec: a demo claim with invented terms
presented as real is the demo trust default Phase 1 bans, so showcase
fixtures carry the fictional-data disclosure and complete four-part
claims.

- TRB-01 No defaults: bare `<bz-trust-badge>` and
  `<bz-assurance-list>` render nothing (zero height, no landmark, no
  event); grep finds no default claim, guarantor, label, href or
  banned phrase outside the banned-list constant in either file.
- TRB-02 Claim gating: a claim missing each of id, kind, guarantor,
  scope, limit, remedy, policyHref, policyLabel in turn renders
  nothing on badge and list; unknown kind, over-cap part (61-char
  guarantor, 121-char scope, 81-char limit, 161-char remedy) and
  whitespace-only part likewise; an HTML payload in `scope` renders
  as text.
- TRB-03 Schema sharing: the same claim object renders the identical
  composed line, kind heading and policy link in badge panel, list
  row and footer strip fixtures (string equality after whitespace
  normalisation); a claim rejected by the footer fixture is rejected
  here.
- TRB-04 Banned vocabulary: each phrase in section 3.1, plus
  respelled variants (extra spaces, punctuation between words,
  "100 percent" for "100%", Bengali digits), placed in each of
  guarantor, scope, limit, remedy omits the claim; the same phrase in
  `policyLabel` renders; runtime and validator lists are byte-equal
  by grep/diff check.
- TRB-05 Duplicates and caps: duplicate kind in a list renders first
  only; duplicate id renders first only; seven claims render at most
  six rows; badge accepts no array form; badge-plus-list fixture with
  the same claim id in both fails validation.
- TRB-06 Glyph gating: every kind renders the section 4.2 glyph at
  the specified size on badge (16px `shield-check` for all six),
  icon list (20px) and spot list (96px, 72px below 560); no glyph
  renders without its claim, during loading, or in error; grep finds
  no `shield` (empty), `lock`, `verified-seal`, `award`, `star`,
  `flash` key and no host icon attribute in either file.
- TRB-07 Badge geometry: visual pill min-block-size 28px inside a
  44px target at container widths 320, 560, 1024 in English and
  Bangla; long guarantor (60 chars) wraps without truncation or
  horizontal overflow; solid emphasis renders only in the buy-box
  fixture.
- TRB-08 Disclosure: badge is a button with correct
  `aria-expanded`/`aria-controls`; panel contains kind heading,
  composed line and 44px policy link in that order and nothing else;
  Escape inside panel collapses and refocuses the badge; controlled
  `expanded` is never mutated by the component; canceling the toggle
  event vetoes the change in uncontrolled mode.
- TRB-09 List geometry: icon rows show 36px tile, 20px glyph, 52ch
  claim line, hairline dividers between rows only; two-column layout
  at 768+ with 3+ claims, single column at 720px max with 1–2;
  spot rows stack spot-above-text below 560; no internal scroll, no
  accordion, no show-more at any width or claim count.
- TRB-10 Href allowlist: `javascript:`, `data:`, protocol-relative,
  credential-bearing and `http:` policy hrefs omit their claims;
  relative, fragment and https hrefs render; rejected claims leave
  no dead text, glyph or divider.
- TRB-11 Expiry: claim with `validUntil` before `asOf` renders
  nothing; `validUntil` without `asOf` renders nothing; unexpired
  claim renders normally; no expired styling or label exists in any
  state.
- TRB-12 States: loading shows skeleton at exact geometry with
  `aria-busy`, no glyph, no focusable content; list error shows
  error row plus retry emitting `bz-assurance-retry` only when
  retryable; error with valid claims shows claims; badge error
  renders nothing; empty array renders nothing with no heading.
- TRB-13 Events: toggle payload carries entityId, claimId, kind,
  expanded, previousExpanded, origin; policy-activate carries
  identity, kind, href, surface; no payload contains claim prose;
  no event fires for empty renders, omissions or no-op toggles.
- TRB-14 Patch in place: updating `claims` with focus on an unchanged
  policy link keeps focus on the same node; removing the focused
  claim moves focus per section 9.7, never to `body`; expanded state
  survives a same-id claim update.
- TRB-15 Dark mode: theme flip changes tokens only; measured layout
  (pill size, row heights, panel position) identical between themes;
  standalone precedence attribute, host tokens, OS verified in that
  order.
- TRB-16 Forced colors: Canvas/CanvasText/LinkText per section 10.2;
  expanded distinguishable by border width, chevron and weight with
  fills removed; `forced-color-adjust: none` absent by grep;
  greyscale screenshot keeps kind, expanded and error readable.
- TRB-17 Reduced motion: chevron and hover transitions compute to
  0ms under reduced motion; end states identical; no pop, pulse or
  shimmer animation exists at any setting.
- TRB-18 Bangla and RTL: Bangla fixture at 320 and 1024 has no
  overflow, no clipped line boxes, no uppercase or tracking on
  headings; RTL fixture mirrors badge and rows, flips `truck`,
  `return-arrow`, `chevron-right`, keeps `shield-check`, `pay-cod`,
  `chevron-down` and spots; Latin guarantor and taka amounts read in
  correct order inside Bangla and RTL lines.
- TRB-19 Accessibility tree: badge name equals visible label plus
  suffix; panel is a labelled region; list semantics present at 2+
  claims and absent at 1; glyphs and spots absent from the tree;
  keyboard traversal reaches badge then policy link in DOM order
  with visible double ring; 200% text zoom at 320px has no
  horizontal scroll.
- TRB-20 Placement fixtures: product-card, review-card, payment-card,
  promo and sticky-bar fixtures contain zero badges and zero list
  rows; buy-box fixture shows one badge plus list with badge claim
  excluded; seller-card fixture shows at most one badge; duplicate
  claim id per entity on one page fails validation.
- TRB-21 Token discipline: grep finds no hex, no `--bz-p-*`, no raw
  SVG path data, no emoji codepoints, no physical left/right
  properties outside the safe-area rule, no duration/easing literals,
  and no banned token (`--bz-accent`, `--bz-sale`, `--bz-saved`,
  semantic tints, `--bz-cat-*`) in either file.
- TRB-22 Size: each component within its Phase 1 per-file gzip tier
  (badge 2.6KB small, list 3.5KB medium) excluding embedded
  icon/spot bodies counted in the manifest budget; if the claim
  validator and banned-list constant push either over, the overage
  is reported with numbers, not hidden by splitting files or
  shortening the banned list — the single-file law and the honesty
  law both stand.

## 17. Conflicts and open items flagged

- C1 Claim schema sharing: footer section 17 left open whether
  `bz-trust-badge` / assurance-list shares the footer 6.1 schema
  verbatim. Resolved here: yes, verbatim, one schema three surfaces
  (section 2.1). The footer spec needs no change; audit seat 97
  ratifies.
- C2 Expiry extension: the verbatim schema has no validity field, so
  a campaign claim could render after it stops being true. This spec
  admits optional `validUntil` + `asOf` (section 2.1) rather than
  relying on hosts to withdraw claims on time. Side taken: honesty
  over schema purity, with the extension closed at two fields. The
  footer strip should adopt the same extension; until it does, a
  claim expired here may still render in the footer, which hosts must
  avoid by withdrawing it from both. Flagged for the footer applier
  and audit seat 97.
- C3 Guarantor scanning: footer 6.4 exempts legal names from the
  banned scan; the guarantor is both a name and part of the composed
  claim. Side taken: guarantor is scanned, `policyLabel` is not
  (section 3.3), because the guarantor renders inside the promise
  sentence and the badge label. A host with a banned phrase in its
  legal name uses its short name here and full legal name in the
  footer identity block.
- C4 Glyph mapping divergence: footer maps `warranty` to `award` and
  `authenticity` to `verified-seal`; icons-status reserves `award`
  for named honours and `verified-seal` for verified delivery, and
  seller-card C5 already departs for authenticity. Side taken:
  icons-status wins; both kinds take `shield-check` here
  (section 4.2), and the footer mapping is flagged for reconciliation
  by seat 85/97. Until reconciled, the same warranty claim shows
  `award` in the footer and `shield-check` in the list — a visual
  inconsistency accepted over a semantic falsehood.
- C5 Badge glyph uniformity: badges-chips 4.5 specifies
  `shield-check` for the trust badge without distinguishing kinds;
  a kind-specific badge glyph (truck for delivery) was considered
  and rejected (section 4.2) because at 16px the glyph would be read
  as the promise and would break seller-card glyph priority. Side
  taken: one glyph, kind in words. If a future round wants kind
  glyphs on the badge, it must first raise the badge visual height
  so `truck` and `award` clear their 18px minima.
- C6 List interaction model: an expandable-row list (summary rows
  opening full terms) was considered for buy-box density and
  rejected (section 6.1): the badge already provides honest compact
  disclosure, and a second disclosure layer would hide limits behind
  two taps on the surface closest to payment. Side taken: list rows
  always show full terms. Density is managed by the placement caps,
  not by hiding text.
- C7 Solid emphasis enforcement: badges-chips permits solid primary
  only in the detail buy box, but a component cannot know its
  surface. Side taken: `emphasis` is a host assertion checked by the
  validator in fixtures (TRB-07, TRB-20), not runtime surface
  detection. Audit seat 97 may instead remove `solid` entirely if
  fixture enforcement proves weak in Phase 3.
- Open: whether checkout should carry a maximum of three list claims
  or the full six. This spec caps checkout and cart at three
  (section 8.1) on attention grounds — the place-order decision
  should not compete with six promises — but the checkout-section
  spec seat owns that surface and should confirm. If it rules six,
  only the cap table changes; no component behaviour does.
- Open: Bangla banned-vocabulary strings (section 3.2) need a Bangla
  reader's review before Phase 3; they are catalog data, and this
  spec deliberately does not invent them in prose. Appliers must not
  ship the runtime list with English entries only.
