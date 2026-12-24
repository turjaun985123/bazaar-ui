# BazaarUI — Review card

Seat 45, Phase 2 (designer). Design spec only; no product code.
Component: `bz-review-card` (existing, reworked). Zero emoji anywhere:
every glyph is a custom icon referenced by key, or text. Canonical
colour values live only in `colour-light.md` / `colour-dark-cvd.md`;
this spec names tokens and never restates a hex value. Icon geometry
lives in `icons-status.md` and `icons-filled-media.md`; this spec
names keys and never redraws a path. Measurements are from
`spacing-layout.md` and `cards-surfaces.md`, chip geometry from
`badges-chips.md`, type roles from `typography.md`, motion from
`motion.md`, focus from `focus-forced-colors.md`, unless a conflict is
flagged in section 17.

Inputs: `research-integration.md` batch 3 (`review-card`: verified
chip plus variant, photo strip, numeric rating, seller response,
report, host-controlled voted state), batch 6 (review credibility:
verification tiers, denominator, pooling, incentivised and affiliated
labelling, buyer-photo source labelling; Q&A credibility: moderation
vocabulary, helpful count contract), batch 7 (API grammar, event
grammar), batch 8 (rating distribution display, gallery media model);
`design-integration.md` batch 1 (colour, spacing, cards, badges,
focus) and batch 2 icon rulings. Sibling law:
`component-rating-stars-summary.md` sections 7.2, 7.3, 7.8 (the
verified-delivered denominator, pooling disclosure, photo strip).

## 0. Laws this spec implements

1. **The honesty law is the design.** A review card is evidence, not
   marketing. Every claim on the card — verification, variant,
   dates, counts, photo source, moderation state — is host-supplied
   exact data rendered without embellishment, or it does not render.
   Where data cannot support a claim, a labelled absence renders
   instead of a guess. Nothing is seeded, smoothed, compacted, or
   defaulted.
2. **One denominator, stated on every card.** The summary counts
   verified-delivered reviews only (sibling section 7.2). This card
   is where a reader checks that promise review by review, so every
   card states its own relationship to that denominator in words:
   counted, or not counted and why. A card whose tier is silent while
   its neighbours carry chips is indistinguishable from missing data,
   and silence is therefore banned (section 5.1, conflict C1).
3. **Disclosure before persuasion.** Incentivised, affiliated,
   edited, and moderation disclosures render above the rating and
   body in reading order, never in a footer, tooltip, or
   expand-to-see region. A reader meets the reason to discount a
   review before the review itself.
4. **No data defaults.** Absent or invalid review data renders the
   unavailable or tombstone state, never an invented author, date,
   rating, count, or "Anonymous" placeholder. Only presentational
   and mechanical defaults exist (heading level, clamp line count,
   label templates).
5. **Controlled state, always.** Helpful vote, report state,
   expansion, and moderation state are host-owned. The component
   emits intent events and paints only what the host echoes. It
   never increments a count locally, never toggles its own pressed
   state, and never hides a review it was told to show.
6. **Buyer evidence is never mixed with seller evidence.** Photos on
   this card are buyer photos only, labelled as such with their
   verification tier. Seller, brand, stock, render, and illustration
   media are rejected from this component (section 8). The seller's
   voice appears only inside the labelled seller-response block
   (section 9), visually and structurally separate from the buyer's.
7. **Render once, patch in place.** Vote echo, count patch,
   expansion, and moderation transition update nodes in place and
   preserve focus, scroll position, and live-region identity. No
   full innerHTML re-render on state change. One delegated listener
   per component.
8. **Colour is never the only signal.** Verification is chip plus
   words; disclosure is icon plus words plus position; moderation
   is banner plus words; selected vote is ring plus weight plus
   `aria-pressed`; a one-star review is data, not an error, and is
   never danger-coloured; a five-star review is never
   success-coloured.

## 1. Component boundary

| Piece | Owner | Notes |
|---|---|---|
| Review collection, verification tiering, incentive and affiliation records | Host | Component never verifies a purchase, never infers a tier from dates or order text |
| The verified-delivered denominator, average, histogram, pooling scope sentence | `bz-review-summary` | Card states only its own counted / not-counted status, consistent with sibling section 7.2 |
| Review list, filtering, sorting, pagination, batch size 10 | Host | Card never reorders, hides, or demotes itself; sorting by helpfulness is a host act disclosed by the sort control |
| Moderation decision, reason, appeal | Host | Card renders the state it is given for the viewer role it is given (section 10) |
| Helpful and not-helpful counts, one-vote-per-account enforcement | Host | Card renders exact counts and emits vote intent (section 7) |
| Buyer photo storage, processing, AI/edited flags | Host | Card renders labelled thumbs and emits select intent; `bz-media-viewer` owns zoom |
| Seller response authorship and its moderation | Host / seller | Card renders it in its inset block; seller can never edit, hide, or demote the review |
| Star strip geometry and fractional fill | `bz-rating-stars` construction, replicated | Single integer rating here; no fraction ever occurs (section 4.3) |
| Write/edit review form | Host composition | Card emits edit/delete request events for the author's own review; it contains no form |

Out of scope: review summary, Q&A items, rating capture, photo
viewer, report-reason menu (host overlay), seller card. A seller
rating never appears on this card; an item review never carries a
shop score.

## 2. Token and icon interface

### 2.1 Colour tokens used (names only)

Surfaces and text: `--bz-surface` (card fill), `--bz-surface-inset`
(seller-response well, photo-thumb placeholder, disclosure well for
moderation preview), `--bz-surface-muted` (avatar fallback disc,
broken-photo tile, pressed vote well), `--bz-bg` (page behind the
card, never a card fill), `--bz-text` (author, title, body, counts,
disclosure sentences, variant line), `--bz-text-muted` (dates,
secondary meta, not-counted line, photo-strip header; never the
body, never a disclosure's operative words, never a count the reader
must decide on alone). `--bz-border` is decorative separation only
(card edge in a feed, divider above the helpful row).
`--bz-border-strong` bounds interactive elements whose edge defines
the control (vote pills at rest, photo thumbs, report button) and
outlines empty stars.

Primary family: `--bz-primary-soft` with `--bz-primary-text` for the
verified-delivery chip (badges-chips section 4.5 pair) and the
pressed vote pill fill; `--bz-primary` for the pressed vote ring and
the read-more action underline; `--bz-primary-text` for read-more,
photo-strip action, and canonical-review link text. `--bz-primary`
as text is banned.

Marigold ration: `--bz-accent` appears only as the filled-star
interior, with `--bz-star-stroke` as its outline, exactly as in the
sibling spec. No chip, banner, avatar, vote pill, or photo badge may
borrow it. Text on `--bz-accent` is banned.

Semantic: `--bz-warning-text` with `--bz-warning-tint` for the
incentivised/affiliated disclosure band and the variant-mismatch
line, always with words in `--bz-text`; `--bz-danger-text` with
`--bz-danger-tint` only for the unavailable-data block and the
vote/report failure line; `--bz-success-text` never appears (a
delivered chip is a fact, not a success celebration, and the
primary-soft pair already carries it). Sale and saved tokens never
appear. Info has no hue: moderation and edited notices use
`--bz-surface-inset` plus icon plus kind word.

Focus: `--bz-focus-inner` plus `--bz-focus-ring`, the double ring of
`focus-forced-colors.md` (2px inner, 3px outer band, 5px footprint;
section 13.3). Focus colour is never marigold.

Dark theme is the same token names with the dark values and the
lightness ladder (inset, muted, bg, surface, raised, overlay). The
card is surface tier in both themes; the response well is inset tier
(darker than its parent in both themes); the disclosure band is
warning-tint in both themes. The component carries one alias block
mapping these semantic tokens to private names with light literals
and a dark media-query override, per the Phase 1 token contract;
body CSS uses aliases with no fallbacks. Standalone dark precedence
is theme attribute, then host tokens, then OS preference.

### 2.2 Non-colour tokens

Spacing `--bz-space-1` to `--bz-space-8` (2px to 32px steps as
tabulated in spacing-layout section 1). Control heights
`--bz-control-h-min` (44px floor: vote pills, report, read-more,
photo thumbs exceed it at 72px, disclosure links), `--bz-control-h`
(48px: standalone retry action in the unavailable state). Radius:
`--bz-radius-lg` (16px, card), `--bz-radius-md` (12px, response
well, disclosure band, photo thumbs at 8px use `--bz-radius-sm`),
`--bz-radius-pill` (chip, vote pills), `--bz-radius-round` (avatar).
Border widths: hairline 1px (card edge, dividers, thumb edge),
emphasis 2px (pressed vote ring drawn as inset shadow so geometry
never shifts). Motion: `--bz-duration-1` 120ms, `--bz-duration-2`
180ms, `--bz-ease-standard`, `--bz-ease-enter`, `--bz-ease-exit`;
transform and opacity only. Direction: `--bz-dir-sign` for the
photo-strip scroll buttons and edge fades where a physical transform
is unavoidable; logical properties everywhere else.

### 2.3 Icon keys used (keys only)

| Key | Where | Size | Flip in RTL |
|---|---|---|---|
| `star` / `star-fill` | Rating strip slots | 20 (16 compact) | Never |
| `check` | Verified-delivery chip companion | 14 | Never |
| `tag` | Incentivised disclosure band | 16 | Flip (registry) |
| `user` | Affiliated disclosure band, anonymised author | 16 / 20 | Never |
| `edit` | Edited notice, author edit action | 16 | Never |
| `image` | Photo-strip header, broken-thumb fallback | 16 / 20 | Never |
| `thumb-up` / `thumb-down` | Helpful / not-helpful pills | 18 | Never (fixed pictogram) |
| `flag` | Report action | 16 | Flip (registry) |
| `store` | Seller-response identity line | 16 | Never |
| `clock` | Pending/held moderation banner | 16 | Never |
| `warning-triangle` | Variant-mismatch line, held banner | 16 | Never |
| `error-cross` | Unavailable block, vote/report failure line | 16 / 20 | Never |
| `chevron-down` | Read-more disclosure companion | 16 | Never (vertical) |
| `close` | Removed-review tombstone companion where space allows | 16 | Never |

No other keys. In particular: no `verified-seal` on this card
(conflict C2: the seal is reserved for entity trust claims; the
delivered chip is check plus words at S-chip geometry), no
`shield`/`shield-check` (protection claims belong to the trust
badge, not a review), no heart or bookmark (saved state is not a
review judgement), no percent glyph (percents are text, and this
card shows none). Unknown keys never occur: the icon set is closed
inside this component, and no attribute accepts an icon key, raw
SVG, or emoji. Every icon is `aria-hidden`; meaning is always paired
with visible text.

## 3. Anatomy and geometry

### 3.1 Card chrome

Feed card per cards-surfaces section 5: `--bz-surface` fill, 1px
`--bz-border`, `--bz-radius-lg` (16px), shadow none (scrolling list;
shadow is rationed away), padding 16px on all sides at container
width 360px and above, 12px inline / 16px block below 360px.
`content-visibility: auto` with a host-supplied intrinsic-size
estimate is permitted in lists; the estimate never reserves a fake
rating row. State never changes card geometry: no border-width
change, no tier jump on hover, no lift, no shadow on hover. Hover
(fine pointer only) moves the card border to `--bz-border-strong`,
paint-only, 120ms, instant under reduced motion.

### 3.2 Blocks in reading order

DOM order is reading order at every container size; visual columns
never reorder it (section 6.2).

1. **Disclosure band** (conditional, section 5.2): full-width,
   `--bz-warning-tint` fill, `--bz-radius-md`, padding 8px 12px,
   icon 16px plus `body-sm` text, minimum block size 36px, grows
   with wrapped text, never truncated. Present only for
   incentivised and/or affiliated reviews. First in the card,
   before the author row, so no screenshot crop of the top of the
   card can show praise without its disclosure.
2. **Moderation banner** (conditional, section 10): same geometry,
   `--bz-surface-inset` fill for pending, `--bz-warning-tint` for
   held, icon 16px plus `body-sm` text. For removed/duplicate/
   superseded the banner replaces the whole card body (tombstone,
   section 10.3).
3. **Author row**: 40px round avatar (photo or initial fallback,
   section 4.1), author name `body-strong` one line, meta line
   `small` muted under the name (review date, coarse location if
   supplied). Inline-end: verified-delivery chip or not-counted
   text (section 5.1), top-aligned with the name line. Row minimum
   block size 40px; gap 12px avatar-to-text, 8px text-to-chip.
4. **Rating row**: star strip, five 20px glyphs with 2px gaps
   (108px total), numeral `body-strong` tabular ("4" — integer,
   never "4.0"), descriptive word `body-sm` muted from the sibling
   vocabulary (Poor / Fair / Good / Very good / Excellent),
   baseline-aligned, gap 8px between groups. Block size 24px,
   margin-block-start 12px. The numeral is mandatory: stars without
   a numeral are banned outside this card, and inside it the
   numeral is what makes the strip checkable at a glance
   (conflict C10).
5. **Title** (optional): `h3`-role text, heading level configurable
   3–5 (presentational default 3), weight 700, margin-block-start
   8px, maximum two lines with grapheme-safe ellipsis and the full
   text in the accessible name; never truncated in a way that
   reverses meaning (host contract: titles are short).
6. **Body**: `body` role, margin-block-start 8px, `overflow-wrap:
   anywhere` for unbroken strings, paragraphs preserved from host
   plain text (blank line splits paragraphs; markup is never
   interpreted). Clamp and read-more per section 4.4. Rating-only
   reviews render the labelled absence of section 4.4.
7. **Edited notice** (conditional, section 5.3): `small` muted,
   `edit` icon 16px, margin-block-start 8px. Directly under the
   body it describes, never in the footer.
8. **Variant and purchase line** (section 5.4): `small`, label in
   muted, value in `--bz-text`, margin-block-start 12px, minimum
   block size 18px reserved only when the host declares the product
   has variants or the list is pooled, so cards in one list align
   their photo strips (cards-surfaces reserved-row rule). Wraps to
   two lines before truncating; the variant value itself is never
   ellipsised below 24 graphemes.
9. **Buyer photo strip** (conditional, section 8): header line
   `small` muted with `image` icon 16px and exact count, then a
   horizontal scroll row of 72px square thumbs, gap 8px,
   `--bz-radius-sm`, snap points, edge fade at the inline-end only
   when more thumbs overflow. Margin-block-start 12px. Maximum six
   thumbs plus one exact "+N" tile (conflict C3).
10. **Seller response** (conditional, section 9): inset well,
    `--bz-surface-inset`, `--bz-radius-md`, padding 12px,
    margin-block-start 12px, identity line, body, dates. Never a
    nested card: no border-plus-shadow, no avatar larger than 24px.
11. **Helpful row**: divider hairline `--bz-border` above,
    margin-block-start 16px, padding-block-start 12px, block size
    44px minimum. Inline-start: helpful pill, not-helpful pill,
    gap 8px. Inline-end: report action, and author edit/delete
    actions where the viewer is the author. Wraps to two rows
    below 320px container rather than shrinking targets.

### 3.3 What never appears

No seller rating, no product price, no stock state, no discount, no
"top review" or "most helpful" badge (ranking is the list's sort
disclosure, not a per-card crown), no reviewer level, points, or
gamification badge, no follower count, no share button with a
pre-written praise message. Badge soup is banned: at most one chip
(the verified-delivery chip) plus at most one disclosure band per
card; everything else is text.

## 4. Author, rating, title, body

### 4.1 Author identity

Author is host data: display name (required unless anonymised),
optional avatar URL (allowlisted schemes only), optional coarse
location (district or division name, never a street address, never
coordinates), optional anonymised flag.

- Avatar photo: 40px round, `object-fit: cover`, 1px
  `--bz-border`, decorative (`alt=""`) because the name beside it is
  the identity. A failed avatar load falls back to the initial disc
  in place, same geometry, no broken-image glyph.
- Initial fallback: `--bz-surface-muted` disc, first grapheme of the
  display name, weight 700, `--bz-primary-text`, `aria-hidden`.
  Grapheme-safe: a Bangla conjunct initial is one grapheme cluster,
  never a split code unit.
- Anonymised author (host withheld the name for privacy or policy):
  `user` icon 20px in the muted disc and the visible name text
  "Name withheld". The legacy default "Anonymous" is deleted: it
  asserted a fact (the reviewer chose anonymity) the component did
  not know, and it rendered for merely-missing data. Absent name
  without the anonymised flag is invalid data (section 11).
- No identity verification claim is made about the author. The
  verified-delivery chip verifies a delivery, not a person, and its
  placement at the inline-end of the author row must not read as a
  person badge: the chip text names the delivery, and the
  counted/not-counted sentence (section 5.1) names the rating.
- Review date: absolute calendar date rendered in Asia/Dhaka from
  the host's offset-bearing `reviewed-at` instant, `small` muted,
  in the meta line. Relative forms ("3 days ago") are banned as the
  sole form because they rot silently in screenshots and cached
  pages; the host may add a relative form after the absolute date
  from its own server-now, never computed from the reader's clock.
  A future `reviewed-at` (beyond 5 minutes of host clock skew) is
  invalid data.

### 4.2 Dates on the card

Four instants may appear, each labelled, never merged: reviewed-at
(meta line), delivered-at (only inside the verification sentence
where the host supplies it, section 5.1), edited-at (edited
notice), seller-responded-at (response block). All render as
absolute dates; times render only when two events share a date and
their order matters (edit after response, section 9.3), as
"12 Dec 2026, 14:30" in Asia/Dhaka. The ISO instant is carried in
the `datetime` attribute of a `time` element for every rendered
date.

### 4.3 Rating

Integer 1–5, required, host-supplied. Fractional, zero, negative,
above five, or non-numeric values are invalid data rendering the
unavailable state (section 11); clamping a 7 to 5 launders a data
bug into praise and is banned, exactly as in the sibling spec. The
strip paints exactly N filled stars and 5−N empty stars; no
fractional clip occurs on this card. The descriptive word matches
the sibling input vocabulary so the word a buyer chose while
writing is the word a reader sees. A low rating receives identical
geometry, identical prominence, and identical helpful-row treatment
to a high rating; nothing on the card shrinks, greys, or collapses
a critical review (anti-gating carried into display).

### 4.4 Title, body, clamp, rating-only

- Title optional; body optional; at least the rating is always
  present. A rating-only review (no title, no body) renders one
  `body-sm` muted line in the body position: "No written review."
  The absence is labelled so a bare five stars is not mistaken for
  a loading failure, and so the card's height honestly reflects how
  little evidence it carries.
- Body clamp: when the host sets `collapsible` and the body exceeds
  6 lines at the current container (8 lines at container 720px and
  above), the body clamps with a read-more disclosure button
  (`chevron-down` 16px, `body-sm`, `--bz-primary-text`, 44px
  minimum block size, `aria-expanded`). Expansion is
  host-controlled state (section 12); the button label switches
  Read more / Show less from whole templates. Disclosure bands,
  edited notices, variant lines, and moderation banners are never
  inside the clamped region. Without `collapsible`, the full body
  always renders: truncation is a host layout choice, never a
  component default that could bury a caveat in line seven
  (conflict C7).
- Host body text is escaped plain text. Links, mentions, and markup
  inside a review are never rendered as links or markup; a URL in a
  review is inert text. Line breaks and paragraph breaks survive;
  runs of more than two blank lines collapse to one paragraph gap.

## 5. Credibility disclosures

### 5.1 Verification tiers

Closed vocabulary, identical to sibling section 7.2. The tier is
required host data; there is no boolean `verified` attribute in the
redesign (migration, section 12.4).

| Tier | Definition | Counted in product rating | Rendering |
|---|---|---|---|
| `delivered` | Delivered scan recorded, or cash-on-delivery collected | Yes, the only tier counted | Verified-delivery chip plus counted sentence |
| `ordered` | Order placed, delivery not verified | No | No chip; not-counted text line |
| `none` | No order link | No | No chip; not-counted text line |
| absent / invalid | Host did not state a tier | Unknown, claimed as neither | "Verification not stated" text line |

Rendering rules:

- **Delivered:** S chip per badges-chips section 4.5 — pill,
  minimum block size 24px, padding-inline 8px, `check` icon 14px,
  gap 6px, label `small` weight 600 "Verified delivery",
  `--bz-primary-soft` fill, `--bz-primary-text` text,
  non-interactive (it is a fact, not a disclosure trigger; the
  sentence below is its explanation). One per card, never on a
  product card, seller card, or header. Under the author row, or in
  the meta line where width forces wrap, the counted sentence in
  `small` muted: "Counted in the product rating." Where the host
  supplies `delivered-at`, the sentence template extends:
  "Delivered 10 Dec 2026. Counted in the product rating." The
  delivery date is never derived from the review date.
- **Ordered:** no chip, ever (a chip shape would borrow the
  delivered tier's credibility). `small` text in `--bz-text` (not
  muted: this is operative information) at the same inline-end
  position: "Ordered; delivery not verified. Not counted in the
  product rating." Wraps under the author row below 360px container
  rather than truncating.
- **None:** same position and treatment: "No verified order. Not
  counted in the product rating."
- **Not stated:** "Verification not stated." with no counted claim
  in either direction. The card still renders (the review text is
  evidence of something), but no surface may treat it as counted;
  the summary's excluded line is where the host accounts for it.
- The counted/not-counted sentence is mandatory at every tier,
  including in a list the host believes is single-tier: cards are
  screenshotted, deep-linked, and embedded singly, and a card that
  only makes sense inside its list is a defect. Repetition across a
  list is the cost of checkability and is accepted.
- Incentivised or affiliated status overrides the counted claim
  even at the delivered tier (section 5.2): the chip may still
  render (the delivery fact is true) but the sentence reads "Not
  counted in the product rating" with the disclosure band above
  explaining why. Chip and sentence must never contradict: a
  delivered incentivised card shows chip plus not-counted sentence
  plus band, three facts, no contradiction.

### 5.2 Incentivised and affiliated disclosure

Two independent flags, each with a closed detail vocabulary; both
may be present and then both sentences render in one band, incentive
first.

- `incentive`: `discount`, `gift`, `free-product`, `contest`,
  `refund-offered`, `other`. Band text from whole templates, for
  example: "Incentivised review: the reviewer received a discount
  for writing this review. Not counted in the product rating."
  The `other` detail renders the generic sentence without inventing
  a specific benefit: "Incentivised review: the reviewer received
  a benefit for writing this review. Not counted in the product
  rating." A host-supplied free-text benefit description may replace
  the detail clause only as escaped text inside the template, never
  as the whole band.
- `affiliation`: `seller`, `staff`, `family`, `paid-creator`,
  `brand`. Band text, for example: "Affiliated review: written by
  the seller. Not counted in the product rating." Paid-creator
  reads "written by a paid creator". Affiliation is never softened
  to "partner" or "ambassador" by template choice; the vocabulary
  is closed precisely so the words cannot be laundered.
- Band geometry per section 3.2 block 1: warning tint, icon `tag`
  for incentive, `user` for affiliation, 16px; where both apply,
  two icon-plus-sentence rows in one band, gap 4px.
- The band is not dismissible, not collapsible, not
  hover-revealed, and renders in print and in forced-colors
  (section 14). It appears in the accessible reading order before
  the rating (section 13.1).
- Absence of both flags is the host asserting neither applies; the
  component renders no "independent review" claim in their absence,
  because absence of a flag is not proof of independence.

### 5.3 Edited reviews

- `edited-at` present renders the edited notice under the body:
  `edit` icon 16px plus `small` muted text "Edited 14 Dec 2026."
- Where the host supplies `previous-rating` different from the
  current rating, the notice extends: "Edited 14 Dec 2026. Rating
  changed from 2 to 4." A rating change is the edit readers most
  need to know about; a body-only edit keeps the short form. The
  component never diffs bodies and never claims what changed in the
  text beyond the rating fact the host supplies.
- An edit never resets the review date: meta line keeps the
  original `reviewed-at`; the edited date is additional, never a
  replacement. Sorting by newest is a host act on `reviewed-at`;
  an edit must not float an old review to the top as if new.
- Edit count is not rendered (a count invites gaming theatre); the
  latest edit date and any rating change are the material facts.
- Where a seller response predates the latest edit, the response
  block carries the ordering line of section 9.3.

### 5.4 Variant purchased and pooling identity

The summary discloses pooling in words (sibling section 7.3); this
card discloses which side of the pool it sits on.

- `variant` object (host data): stable variant id, display label
  composed of axis values ("Colour: Midnight blue, Size: L"), and
  optionally the seller display name where the list pools sellers,
  and the listing label where listings are merged. The line renders
  label-in-muted plus value-in-text: "Variant purchased: Colour:
  Midnight blue, Size: L." Pooling identity appends in the same
  line or a second line at the same size: "Seller: Rahman
  Electronics." Names are escaped host text, bidi-isolated
  (section 15).
- The variant named is the variant purchased, from the order, never
  the variant currently selected on the page and never the variant
  in the product title. Where the host supplies
  `current-variant-id` different from the purchased variant id, a
  mismatch line renders under the variant line: `warning-triangle`
  16px, `small` `--bz-warning-text` icon with `--bz-text` words:
  "Different variant from the one you have selected." Where the
  ids match, no line renders; matching is silence, mismatch is
  speech, because the reader's default assumption is "this review
  is about what I am looking at".
- Absent variant data: nothing renders, unless the host declares
  `variant-context="pooled"` (the list pools variants), in which
  case the line renders "Variant not stated." so a pooled list does
  not imply every review covers every variant. A product with no
  variants renders no variant line and reserves no row.
- Variant swatch or thumbnail images never render on this card: a
  seller's variant photo beside a buyer review borrows buyer
  credibility for seller media (section 8 separation law). The
  variant is words.
- Price paid never renders. What one buyer paid on one date is not
  evidence about today's price and invites anchoring the component
  cannot contextualise.

## 6. Responsive layout

Container queries own the card's layout; viewport width never does.
Thresholds from the spacing-layout allowlist.

### 6.1 Narrow (container below 360px)

Padding-inline 12px. Author row wraps: chip or not-counted text
moves to its own line under the meta line, full width, never
truncated, never shrunk below `small`. Helpful row wraps to two
rows (vote pills, then report inline-start) with 44px targets
intact. Photo thumbs stay 72px; the strip scrolls. Body clamp 6
lines. At 320px container with 200 percent text zoom every
disclosure remains fully visible; nothing is hover-only.

### 6.2 Default (360px to 719px) and wide (720px and above)

Default is the section 3.2 single column. At 720px and above the
card may use a two-column visual grid — author rail 168px
(avatar, name, meta, chip stacked) and content column for the
remaining blocks — provided DOM order is unchanged and the
disclosure band spans both columns above the grid. The rail is a
visual arrangement only; a screen reader and a keyboard meet the
same order as at 360px. Body clamp 8 lines at wide. Photo strip
shows up to six thumbs before scrolling at wide; the "+N" tile rule
is unchanged. The card never exceeds the list column the host gives
it; it has no max-width opinion of its own beyond a 100 percent
inline size.

### 6.3 List composition

Cards in a feed separate by 12px gap on `--bz-bg`, or by hairline
dividers inside one panel surface where the host composes a panel
list (cards-surfaces section 8); the card itself is identical in
both. Batch size for review lists is 10 (Phase 1 pagination law);
the card contains no load-more, intersection observer, or fetch.

## 7. Helpful vote honesty

### 7.1 The count contract

- Two separate exact counts: `helpful-count` and
  `not-helpful-count`, host-supplied non-negative integers, rendered
  lakh-grouped, never compacted ("1,28,400", never "128k"), never
  rounded. A missing count is invalid data for that pill: the pill
  renders its label without a number only where the host declares
  `counts-hidden` for the whole surface (a policy choice applied
  uniformly, disclosed by the host recipe), never per-card to hide
  a small number.
- **Own-vote inclusion is stated, not assumed:** both counts
  include the viewer's own vote when the viewer has voted. This is
  the contract the host implements; the component renders the
  counts it is given and never adds or subtracts one locally. The
  legacy behaviour — local toggle plus local increment plus full
  re-render — is deleted in all three parts.
- Zero renders as zero: "Helpful (0)" is a fact; hiding a zero to
  imply untested popularity, or seeding a starting count, is
  banned. No percent-helpful figure renders on the card: a percent
  without its denominator in the same breath is the summary's
  banned pattern repeated small. Counts are the whole claim.
- Counts never animate, count up, or tick. A patched count replaces
  the numeral in place; mid-animation false values are lies with
  easing.

### 7.2 Vote interaction

- Two toggle pills, helpful and not-helpful, mutually exclusive,
  one vote per account enforced by the host. Pill geometry: minimum
  block size 44px, minimum inline size 44px, padding-inline 14px,
  `--bz-radius-pill`, 1px `--bz-border-strong` at rest,
  `--bz-surface` fill, icon 18px (`thumb-up` / `thumb-down`), gap
  8px, label `body-sm` weight 600 plus count in parentheses,
  tabular numerals.
- Pressed state (host-echoed `vote`): `--bz-primary-soft` fill,
  inset 2px `--bz-primary` ring (geometry-stable), weight 700,
  `aria-pressed="true"`. Three cues minimum, greyscale-safe. The
  thumb icon never fills (icon seat ruling: selected feedback is
  pill plus weight plus label, never a solid thumb).
- Activation emits the cancelable intent event (section 12.3) and
  paints nothing until the host echoes the new `vote` and counts,
  synchronously in the handler in the documented recipe. While the
  host round-trip is outstanding the pill carries `aria-busy` and a
  16px spinner-arc replaces the thumb icon; counts stay at their
  last true values. An optimistic increment is a fabricated count
  for exactly as long as it is on screen and is banned here even
  though the loading foundation permits optimism for low-risk
  actions (conflict C4): the count is the claim, not decoration.
- Switching vote (helpful to not-helpful) is one intent carrying
  both the new and previous vote; the host moves both counts
  atomically in its echo. Retracting (pressing the pressed pill)
  emits vote `none`. No confirmation dialog for any of the three.
- Failure: host echoes the previous vote and counts and sets the
  failure line under the helpful row (`error-cross` 16px,
  `--bz-danger-text`, `small`): "Your vote was not saved. Try
  again." The line persists until the next successful echo; it is
  not a toast and does not auto-dismiss. Focus never moves.
- Disabled-with-reason states, pill visible, reason as `small`
  muted text under the row or as the pill's accessible description
  where space is tight: viewer's own review ("You cannot vote on
  your own review"), seller viewing own product's reviews, signed-
  out where the host requires an account ("Sign in to vote" as a
  host action link, not a dead pill), moderation states where
  voting is closed (section 10). A disabled pill is
  `aria-disabled` with the reason associated, focusable so the
  reason is discoverable, per the buttons foundation. Silent
  absence of the row is permitted only where the host surface has
  no voting at all, uniformly.
- The component provides no API to weight, pin, or badge a review
  by its helpful count, and no "helpful" crown renders at any
  threshold.

### 7.3 Report

Report action at the inline-end of the helpful row: ghost button,
44px minimum block size, `flag` icon 16px plus visible text
"Report", `body-sm`, `--bz-text-muted` at rest. Activation emits
the report intent; the reason menu is a host overlay. Host-echoed
`reported` state renders the action as pressed text "Reported"
with `aria-pressed`, still activatable to withdraw where host
policy allows, with the withdrawal stated in the accessible name.
Reporting never hides the review locally, never changes counts,
and never shows a thank-you state that implies a moderation
outcome. The author's own review shows edit/delete actions instead
of report (section 12.3); a seller reports through the same action
as any reader and gains no delete or demote power from it.

## 8. Buyer photos, separated

### 8.1 Source law

Every photo on this card is a buyer photo from this review. The
photo object carries a closed `source` field; only `buyer` is
accepted. An item whose source is `seller`, `brand`, `stock`,
`render`, `illustration`, or absent is rejected from the strip,
excluded from the header count, and logged as a host data error;
it is never rendered with a relabelled source, because a seller
photo wearing a buyer label is the exact fraud this section exists
to prevent. If every item is rejected, no strip renders. Seller
and brand photography belongs to the gallery, where source
separation is the gallery spec's law; the two never share a strip.

### 8.2 Strip rendering

- Header line: `image` icon 16px plus `small` muted whole-template
  text with exact count and tier scope, for example "Buyer photos
  from this review (4)". Where the review's tier is not delivered,
  the header says so: "Buyer photos from this review (4), delivery
  not verified." The header is a heading one level below the card
  title level where a title exists, else plain text; it is never
  omitted to save space, because an unlabelled photo row beside a
  review reads as product photography.
- Thumbs: 72px square, `object-fit: cover` for buyer photos (the
  buyer framed the shot; contain-fit letterboxing is the gallery
  stage rule, not the thumb rule), `--bz-radius-sm`, 1px
  `--bz-border-strong`, gap 8px, horizontal scroll with snap,
  inline-end edge fade only while overflow remains. Each thumb is
  a real button, 72px target, opening the host media viewer via
  the select event (section 12.3). Maximum six thumbs render; the
  seventh position is an exact "+N" tile (same geometry,
  `--bz-surface-muted`, `body-strong` tabular) whose activation
  requests the viewer's full set. N is exact, never "+9" capped,
  never "more".
- Edited and AI flags ride on the photo, from the gallery media
  model: `edited`, `ai-generated`, `ai-enhanced` booleans the host
  cannot suppress. A flagged thumb carries a caption bar under the
  image inside the button (block size grows by 18px for the whole
  strip when any thumb is flagged, so thumbs align): `small` text
  "Edited", "AI-generated", or "AI-enhanced" on
  `--bz-surface-muted`. The flag is words, never an icon alone,
  never a corner dot. An AI-generated image inside a buyer review
  is disclosed at the thumb, in the header count's scope, and in
  the accessible name; it still counts as a buyer photo only where
  host policy admits it, and the component takes no position beyond
  disclosure.
- Broken image: tile stays in sequence at 72px, `image` icon 20px
  centred on `--bz-surface-muted`, accessible name gains the suffix
  "photo unavailable". The count never lies by dropping the tile.
- Alt text is host-supplied or the template name (section 13.1);
  the component never invents a description of a photo it cannot
  see, never derives alt from the review body, and never uses the
  product name as alt for a buyer photo.
- No photo is ever the card's hero, background, or avatar. Buyer
  photos never render larger than 72px inside this component; the
  viewer owns large rendering with its own source captions.
- Loading: thumbs reserve 72px geometry before load
  (`--bz-surface-muted` placeholder, no shimmer inside the card);
  `loading="lazy"` below the fold is the host recipe. A thumb that
  has not loaded is still a button with its full accessible name.

## 9. Seller response

### 9.1 Identity and separation

- One response block per card, inset well per section 3.2 block 10.
  Identity line: `store` icon 16px, seller display name
  `body-strong`, role text `small` muted "Seller response", and
  response date. The seller name is the shop identity from the
  order, escaped and bidi-isolated; where the list pools sellers
  it matches the seller named in the variant line, and a mismatch
  between the two is a host data error the validator flags.
- The block is labelled as the seller's voice in words, not only by
  position or tint. It never uses the buyer's avatar, name, star
  strip, or helpful row, and it carries no rating of the review.
- Response body: `body-sm`, plain escaped text, paragraphs
  preserved, links inert, clamp under the same `collapsible` rule
  at 6 lines with its own read-more. The seller cannot include
  contact details as live links, coupon codes styled as vouchers,
  or any element that imitates a component.

### 9.2 Response states

- **Published:** as above.
- **Edited response:** `edited-at` on the response renders "Edited
  {date}" in the identity line's meta, same rule as review edits;
  the original response date is retained.
- **Pending or held response:** public and author viewers see no
  block at all (an unpublished seller reply is not evidence); the
  seller viewer sees the block with the moderation banner treatment
  ("Only you can see this response while it is checked."). The
  review itself is unaffected in every case.
- **Removed response:** no block for public/author; seller viewer
  sees a one-line tombstone in the well position: "Your response
  was removed by moderation." No body.
- **No response:** nothing renders and no row is reserved. Absence
  of a response is not labelled ("Seller has not responded" is a
  pressure tactic dressed as information; response-rate metrics
  live on the seller card with denominators).

### 9.3 Ordering honesty

Where the review was edited after the response, the response block
carries a final `small` muted line: "The review was edited after
this response." Where the response was edited after the review's
latest edit, no line renders (the dates already say it). The
component compares the two host instants and renders the line from
that comparison only; it never claims the response does or does not
address the current text beyond the ordering fact.

### 9.4 Powers the response does not confer

The response block contains no helpful vote, no pin, no
"resolved" badge, and no button that marks the review addressed.
A seller assertion that an issue is resolved renders only as
response body text, never as a component state on the review.
Report on the response is a separate host action with its own
event target (section 12.3), available to the author and readers.

## 10. Moderation states

Closed vocabulary, shared with Q&A credibility: `published`,
`pending`, `held`, `removed`, `duplicate`, `superseded`. The state
and the `viewer-role` (`public`, `author`, `seller`, `moderator`)
are required host data wherever moderation exists on the surface;
absent state means published only where the host declares the
surface unmoderated, otherwise invalid data. The component renders
for the viewer role it is given and never second-guesses it; the
host must not pass a held review's body to a public viewer and
rely on the component to hide it — data minimisation is the host's
duty, rendering discipline is the component's.

### 10.1 Published

The full card as specified. Counted or not counted per section 5.1
and 5.2; moderation publication and rating inclusion are separate
facts and neither implies the other.

### 10.2 Pending and held (author preview)

- **Author viewer:** full card plus moderation banner above the
  author row: `clock` icon 16px, inset fill, text "Only you can
  see this review while it is checked. It is not counted in the
  product rating yet." Held uses `warning-triangle` and warning
  tint: "This review is held for a closer check. Only you can see
  it. It is not counted in the product rating yet." Helpful row
  renders disabled with reason "Voting opens when the review is
  published." Edit and delete actions remain available to the
  author. The rating strip renders (the author sees their own
  words whole) but no counted sentence claims inclusion; the
  verification sentence is replaced by the banner's not-counted
  statement so the card never claims both.
- **Public and seller viewers:** the host does not include the
  card in the list. If passed one anyway, the component renders
  nothing (zero block size, no placeholder) and logs a host error:
  a visible "a review is being checked" stub would leak existence
  and invite seller pressure. The seller in particular never sees
  a pending or held critical review before publication.
- **Moderator viewer:** full card plus banner naming the state and
  the host-supplied queue reason category; actions are host
  composition outside the card.

### 10.3 Removed, duplicate, superseded (tombstones)

Public rendering is a tombstone card: same chrome, padding 16px,
no avatar, no author name, no stars, no title, no body, no
photos, no helpful row. One `body-sm` line plus date:

- **Removed:** "A review was removed by moderation on {date}."
  The public reason is generic by default. A host-supplied public
  reason category from the closed set (`spam`, `abuse`,
  `personal-information`, `off-topic`, `policy`) may extend the
  line ("Reason: spam.") only where host policy publishes reasons;
  free-text reasons never render publicly, because a moderation
  note is not a verdict to litigate in the list. The author viewer
  sees the tombstone plus their own body collapsed under a
  disclosure ("Show your removed review") and the host's appeal
  action slot; the seller viewer sees the public tombstone only.
- **Duplicate:** "This review was merged with another review by
  the same buyer." plus, where the host supplies the canonical
  review id, a link-styled action "See the kept review" emitting
  the canonical-select event. No body: two copies of one opinion
  must not read as two opinions.
- **Superseded:** the buyer replaced this review with a newer one
  (for example after a replacement delivery). Tombstone line:
  "Replaced by a newer review from this buyer on {date}." plus
  canonical action where supplied. The superseded rating is not
  counted; the summary denominator counts the replacement only,
  and the tombstone is how a reader auditing the list reconciles
  the counts.
- Tombstones count in list pagination as items the host chose to
  show; whether removed reviews appear as tombstones at all is a
  host policy the recipe must state, because silent disappearance
  and tombstoning are both defensible and mixing them per-review is
  not. The component supports the tombstone; it cannot enforce the
  policy's uniformity.
- A tombstone never renders the removed rating in any form,
  including in accessible names, data attributes echoed to the
  DOM, or title text.

## 11. States matrix

| State | Trigger | Rendering |
|---|---|---|
| Published, delivered | Tier `delivered`, no flags | Chip, counted sentence, full card |
| Published, ordered / none | Tier `ordered` / `none` | No chip, not-counted sentence, full card |
| Published, tier not stated | Tier absent/invalid | "Verification not stated", full card, no counted claim |
| Incentivised and/or affiliated | Flags present | Disclosure band first, not-counted sentence, chip only if delivered |
| Edited | `edited-at` present | Edited notice, rating-change clause where supplied |
| Variant mismatch | Purchased id differs from current id | Variant line plus mismatch line |
| Rating-only | No title, no body | "No written review." labelled absence |
| With buyer photos | One or more accepted buyer photos | Header with exact count and scope, strip, "+N" tile beyond six |
| With seller response | Published response present | Inset response block, ordering line where applicable |
| Voted helpful / not-helpful | Host-echoed `vote` | Pressed pill three cues, counts include own vote |
| Vote pending | Intent emitted, echo outstanding | `aria-busy`, spinner-arc in pill, counts unchanged |
| Vote/report failed | Host echoes failure | Failure line persists, previous state restored |
| Voting disabled | Own review, seller, signed-out, unpublished | Pills visible, `aria-disabled`, reason text |
| Reported | Host-echoed `reported` | Report action pressed text "Reported" |
| Collapsed / expanded | `collapsible` plus host `expanded` | Clamp 6/8 lines, read-more disclosure |
| Pending / held, author | State plus author viewer | Banner, full card, voting disabled with reason |
| Pending / held, public or seller | State plus other viewer | Renders nothing, host error logged |
| Removed / duplicate / superseded | State | Tombstone, no rating or body publicly |
| Loading | `loading` state attribute | Skeleton per section 11.1 |
| Unavailable | Invalid core data (rating, author, dates, counts) | Error block per section 11.2, no partial card |
| Error (host) | `error` state attribute | Same block, host message key, retry slot |

### 11.1 Loading

Skeleton only after the loading foundation's delay threshold
(300–400ms); a review that arrives within it never flashes a
skeleton. Geometry mirrors the card: avatar disc 40px, name bar
120x14px, meta bar 180x12px, star-strip bar 108x20px, three body
bars full width at 14px with 8px gaps, helpful pill outline
120x44px, all `--bz-surface-inset` on `--bz-surface`, no shimmer
inside the card, `aria-hidden`, busy state owned by the host list
region. A skeleton never carries a chip shape, star silhouettes
painted as a rating, or a count: placeholder geometry must not be
mistakable for evidence. Timeout routes to the unavailable block,
never an indefinite skeleton.

### 11.2 Unavailable

Invalid core data (rating out of range or fractional, author name
absent without anonymised flag, unparseable or future dates,
negative or fractional counts, unknown moderation state) renders
one block: `--bz-danger-tint` fill, `--bz-radius-lg`, padding
16px, `error-cross` 20px, `--bz-danger-text` heading word plus
`--bz-text` body "This review is unavailable right now.", and a
host retry action slot where the host can refetch. No partial card
renders: a review with a body but a broken rating is not shown
with the rating quietly dropped, because the reader cannot know
what else was dropped. Supplementary failures degrade alone:
invalid photos omit the strip, an invalid response omits the
block, each logged; the audited core (author, rating, tier,
disclosures) outranks completeness, mirroring the sibling summary
rule.

## 12. API (Phase 1 grammar)

Grammar recap applied here: closed attribute types (string, boolean
presence-only, enum, int, count, url allowlisted, offset datetime,
json with schema); invalid renders unavailable or empty, never 0,
never a default choice; no data defaults, only presentational or
mechanical defaults; identity always `entity-id`, echoed in every
event; state attributes `disabled`, `loading`, `error`; `kind` for
kind enums; every attribute has a camelCase property; pre-upgrade
property capture; controlled-state contract; named slots only;
private internals. One copied parser per type, shared test vectors
with the rest of the library.

### 12.1 Attributes and properties

Structured data is a property, with a JSON attribute form for
server-rendered hosts, schema-validated identically. Scalar
attributes exist for the fields a server template most often sets;
where both are supplied, the property wins and the validator flags
the duplication.

| Attribute | Type | Default | Meaning |
|---|---|---|---|
| `entity-id` | string | none (required) | Review identity, echoed in every event; never localised, never rendered |
| `rating` | int 1–5 | none (data, required) | The buyer's integer rating; invalid renders unavailable |
| `verification` | enum `delivered` / `ordered` / `none` | none (data) | Tier of section 5.1; absent renders not-stated, never delivered |
| `incentive` | enum of section 5.2 | absent | Incentive detail; absence asserts none |
| `affiliation` | enum of section 5.2 | absent | Affiliation detail; absence asserts none |
| `moderation` | enum of section 10 | none (data) | Moderation state; absent only on declared-unmoderated surfaces |
| `viewer-role` | enum `public` / `author` / `seller` / `moderator` | none (data) | Whose eyes; drives sections 9.2 and 10 |
| `vote` | enum `helpful` / `not-helpful` / `none` | none (data) | Host-echoed own vote; absent means voting not offered or unknown, pills render unpressed only where host declares voting open |
| `helpful-count` / `not-helpful-count` | count | none (data) | Exact counts including own vote (section 7.1) |
| `reported` | boolean presence-only | absent | Host-echoed report state |
| `expanded` | boolean presence-only | absent | Host-echoed expansion where `collapsible` |
| `collapsible` | boolean presence-only | absent | Host layout choice enabling clamp |
| `counts-hidden` | boolean presence-only | absent | Uniform surface policy hiding both counts (section 7.1) |
| `variant-context` | enum `single` / `pooled` | none (data) | Whether the list pools variants; drives "Variant not stated" |
| `current-variant-id` | string | none | Page's selected variant, for the mismatch line only |
| `heading-level` | enum 3/4/5 | 3 (presentational) | Title heading level |
| `disabled` / `loading` / `error` | state attributes | absent | Section 11; `disabled` disables all actions with the host reason in `disabled-reason` |
| `locale` / `numerals` | enum | inherited | Section 15 |

The `review` property carries the full object:

```
review: {
  id: string,                       // equals entity-id
  rating: int 1-5,
  previousRating?: int 1-5,
  title?: string, body?: string,
  author: { displayName?: string, anonymised?: boolean,
            avatarUrl?: url, location?: string },
  reviewedAt: offset-datetime, editedAt?: offset-datetime,
  verification: "delivered" | "ordered" | "none",
  deliveredAt?: offset-datetime,
  incentive?: enum, incentiveDetail?: string,
  affiliation?: enum,
  variant?: { id: string, label: string, sellerName?: string,
              listingLabel?: string },
  photos?: [ { id: string, src: url, alt?: string,
               source: "buyer", edited?: boolean,
               aiGenerated?: boolean, aiEnhanced?: boolean } ],
  response?: { sellerName: string, body: string,
               respondedAt: offset-datetime,
               editedAt?: offset-datetime,
               moderation: enum },
  helpfulCount: count, notHelpfulCount: count,
  vote?: "helpful" | "not-helpful" | "none",
  voteDisabledReason?: enum,        // own-review, seller,
                                    // sign-in-required, unpublished
  reported?: boolean,
  moderation: enum, moderationAt?: offset-datetime,
  publicReason?: enum, canonicalReviewId?: string
}
```

Validation is all-or-nothing for the core (id, rating, author,
reviewedAt, verification where claimed, counts, moderation) and
per-block for supplements (photos, response), per section 11.2.
Empty arrays are honoured: `photos: []` renders no strip and is
not an error. Unknown enum values are invalid, never mapped to a
nearest neighbour. Slots: `retry` (unavailable state), `appeal`
(author tombstone), `author-actions` (host edit/delete composition
where the built-in actions are insufficient). No slot may inject
content into the disclosure band, rating row, or counted sentence;
slots are actions, not evidence.

### 12.2 Controlled contract

Vote, reported, expanded, and moderation are host-controlled: user
activation emits intent; the component paints the new state only
when the host echoes it via attribute or property, synchronously
in the handler in the documented recipe, otherwise it reverts at
the end of dispatch with the pending treatment of section 7.2
where a round-trip is declared. Patches update nodes in place:
count numerals, pressed rings, banner text, and clamp state change
without replacing the focused node. Setting the `review` property
to a new object with the same id patches; a different id is a new
review and the host must key list items by id so node reuse never
carries one buyer's vote state onto another's card.

### 12.3 Events

Grammar `bz-entity-verb`, literal names, bubbles and composed,
identity first and unlocalised in every payload, no-op suppression
everywhere (re-pressing a pressed pill to the same vote where
retraction is disallowed, re-reporting a reported review, and
expanding an expanded card emit nothing).

| Event | When | Payload |
|---|---|---|
| `bz-review-helpful-vote` | Vote pill activation | `{ entityId, vote, previousVote }`, vote in `helpful` / `not-helpful` / `none`. Cancelable: host may veto (sign-in wall, rate limit) and the card reverts. |
| `bz-review-report` | Report activation or withdrawal | `{ entityId, reported, target: "review" \| "response" }`. Cancelable. |
| `bz-review-photo-select` | Thumb or "+N" tile activation | `{ entityId, photoId }`, or `{ entityId, photoId: null, photoCount }` for the tile. |
| `bz-review-expand-change` | Read-more activation | `{ entityId, expanded, previousExpanded, target: "body" \| "response" }`. |
| `bz-review-edit-request` | Author edit action | `{ entityId }`. Host opens its form; card contains no editor. |
| `bz-review-delete-request` | Author delete action | `{ entityId }`. Host confirms and owns the consequence copy; card never self-removes. |
| `bz-review-canonical-select` | Tombstone kept-review action | `{ entityId, canonicalReviewId }`. |

No impression, hover, dwell, or read event. The card emits nothing
on render or patch. Payloads carry no author name, body text, or
counts: identity and intent only, so analytics cannot become a
shadow copy of review content.

### 12.4 Legacy migration

Breaking release, no alias shims inside the component, migration
table ships with the release:

| Legacy | Redesign |
|---|---|
| `verified` boolean, "Verified purchase" text with a text check glyph | `verification` tier enum; chip text "Verified delivery" with `check` icon key; boolean true does not migrate automatically because it never said which tier it meant — hosts must re-tier from order data |
| `author` default "Anonymous" | Required display name or explicit anonymised flag; missing renders unavailable |
| `date` display string | `reviewed-at` offset datetime, rendered absolute in Asia/Dhaka |
| `rating` 0–5 fractional, clamped | Int 1–5, invalid renders unavailable, never clamped |
| `helpful-count` default 0, local toggle and increment | Exact host counts including own vote, controlled `vote`, no local arithmetic |
| Text-glyph stars | SVG `star` / `star-fill` construction, numeral mandatory |
| `bz-helpful-vote` with `{ helpfulCount, voted }` | `bz-review-helpful-vote` with `{ entityId, vote, previousVote }`, cancelable |
| Default slot as body | `body` data field, escaped plain text; slots reserved for actions |

## 13. Accessibility

### 13.1 Structure and names

- The card is an `article` labelled by its title where present,
  else by a generated name from a whole template: "Review by
  {author}, rated {rating} out of 5". Disclosure band and
  moderation banner precede the author row in DOM order and are
  plain paragraphs, not alert roles: they are standing facts, and
  announcing every incentivised review assertively on page load
  would be the audio equivalent of a popup.
- Rating row is one `role="img"` unit, name "Rated {rating} out of
  5" extended where counted status is not already adjacent in
  reading order; strip SVG, numeral, and descriptive word inside
  the unit are presentational duplicates, heard once, whole.
- Chip and counted/not-counted sentence are plain text in reading
  order after the author name; the chip icon is `aria-hidden`.
- Photo thumbs are buttons named from whole templates: "Buyer
  photo {n} of {total} from this review" plus tier clause where
  not delivered, plus flag clause where edited or AI-flagged, plus
  host alt where supplied ("Buyer photo 2 of 4 from this review:
  {alt}"). The "+N" tile is named "Show all {total} buyer photos
  from this review".
- Vote pills are toggle buttons, `aria-pressed` reflecting the
  host-echoed vote, names from whole templates: "Mark this review
  helpful, {count} votes" and pressed form "Remove your helpful
  vote, {count} votes including yours", so the inclusion contract
  is audible, not only documented. Report name: "Report this
  review" / "Withdraw your report on this review". Response report
  names the response.
- Seller response is a labelled region: "Response from {seller}"
  as its accessible name, heading level one below the card title.
- Tombstones are plain paragraphs; no rating, author, or body text
  exists in the accessibility tree.

### 13.2 Announcements

One polite live region per component instance, outside any
`aria-busy` container, visually hidden, identity stable across
patches. Announced: vote saved or withdrawn with the echoed count
("Helpful vote saved. {count} helpful votes."), vote or report
failure, report saved or withdrawn, expansion is not announced
(the revealed text follows the button in reading order), moderation
transition where the host marks it user-initiated (author's review
published while they watch). Background count patches from other
readers' votes announce nothing: a number changing under a reader
is data, not an alert.

### 13.3 Focus and targets

Every interactive element (vote pills, report, read-more, photo
thumbs and tile, author actions, tombstone action, retry) shows
the double ring on `:focus-visible`: 2px `--bz-focus-inner`
adjacent, 3px `--bz-focus-ring` outside, 5px footprint, geometry
from `focus-forced-colors.md`. Photo thumbs ring outside the 72px
tile; the strip's scroll container carries 6px block padding so
rings never clip. All targets meet the 44px floor at default
settings and grow with rem scaling; at 200 percent text zoom the
card stacks per section 6.1 with every disclosure visible. Focus
survives every patch: voting, echoing, expanding, and count
patching preserve the focused node's identity, and a moderation
transition to tombstone moves focus to the tombstone paragraph
(`tabindex="-1"`) only where the focused control was removed by
that transition, never otherwise.

## 14. Dark, forced-colors, reduced motion

- **Dark:** token names unchanged, dark values and lightness
  ladder apply; card surface tier, response inset tier, disclosure
  warning-tint, chip primary-soft pair, star outline carries the
  silhouette at 3:1 on dark surface. Buyer photos are never
  dimmed, filtered, or blended in dark mode: evidence does not get
  a theme. Avatar photos likewise.
- **Forced-colors:** closed system-colour vocabulary per the focus
  foundation. Card border `CanvasText` hairline; chip becomes
  `Canvas` fill with `CanvasText` border and text (the words carry
  it); disclosure band `Canvas` with a 2px `CanvasText`
  inline-start bar plus its icon and words; filled stars `CanvasText`
  fill, empty stars `CanvasText` outline only, so filled versus
  empty survives as silhouette; pressed vote pill `Highlight`
  border 2px plus weight plus `aria-pressed`; photo thumbs
  `CanvasText` border, caption bars `Canvas` with `CanvasText`
  text; focus ring `Highlight` outline. `forced-color-adjust:
  none` is banned in this component with no exceptions: there is no
  swatch whose colour is the information.
- **Reduced motion:** durations collapse to 0 via the foundation
  token reset; the vote-pending spinner becomes a static arc with
  the pending text carrying the state; photo-strip programmatic
  scroll becomes instant; expansion is instant with end-state
  parity. Permitted motion otherwise, exhaustively: pressed-ring
  and fill paint change 120ms, disclosure band never animates in,
  counts never animate, stars never pop or stagger, card never
  lifts. No information is carried by motion at any setting.

## 15. Bangla, numerals, and RTL

### 15.1 Strings

Every user-facing string is a whole template with named
placeholders in the strings catalog: counted and not-counted
sentences, disclosure bands, edited notices, variant and mismatch
lines, photo header and thumb names, vote and report names and
announcements, moderation banners and tombstones, labelled
absences. No fragment concatenation, no plural logic outside
`Intl.PluralRules` selection among whole templates. Label
attributes override templates whole. Host content (author name,
title, body, variant label, seller name, photo alt) is escaped
data, never markup, and renders in its own language regardless of
UI locale: a Bangla review under an English UI stays Bangla, with
`lang` set from the host's per-review language field where
supplied so screen readers switch voice.

### 15.2 Numerals and dates

Language and numerals are decoupled (`numerals="latn" | "beng"`).
Defaults ratified with the typography foundation: Bengali digits
for prose counts and dates in Bangla UI, Latin digits for price,
OTP, phone, and order IDs. On this card: vote counts, photo counts,
and the rating numeral are tabular data and follow the `numerals`
setting as a set, so a card never mixes digit systems between its
rating and its vote count; lakh grouping applies in both systems;
dates follow the prose default. The rating numeral is an integer in
either system with no decimal separator. Every count, date, and
name string is bidi-isolated so an embedded Latin seller name or
digit run cannot reorder a Bangla sentence.

### 15.3 Bangla layout

Bangla line-heights from the typography foundation apply to body,
band, and banner text; chip and pill minimum block sizes grow by
the reserved Bangla line box rather than clipping ascenders. The
verified-delivery chip label, disclosure sentences, and vote labels
are tested at Bangla lengths in the showcase matrix; wrapping is
always preferred to truncation, and the section 6.1 wrap rules are
the mechanism. Letter-spacing is reset to normal for Bangla and
Arabic-script text; weight and size carry emphasis instead.

### 15.4 RTL

Logical properties everywhere (`padding-inline`, `inset-inline-start`,
`border-start-start-radius`); the author row, chip position,
helpful row, and response well mirror by construction. Icon flips
follow the registry: `flag` and `tag` flip; `star`, `check`,
`thumb-up`, `thumb-down`, `image`, `store`, `edit`, `user`,
`clock`, `warning-triangle`, `error-cross`, `chevron-down` never
flip. The star strip fills from inline-start, so a 4-star strip in
RTL fills the four inline-start slots; the numeral and word follow
in reading order. The photo strip scrolls toward inline-end with
snap and edge fade mirrored; scroll buttons, where the host recipe
adds them at wide containers, use `--bz-dir-sign`. Vote pill order
(helpful before not-helpful in reading order) is preserved in RTL:
reading order is meaning, and mirroring must not promote the
negative action to first position in the tab order.

## 16. Composition recipes

- **Product detail review list:** summary above, then cards in host
  sort order, batch 10 with load-more, filter state in the summary
  and toolbar, never in the card. Mixed-tier lists are the norm;
  every card states its tier sentence (section 5.1).
- **Single review deep link:** card alone with summary scope
  sentence above it from the host recipe; the card's own sentences
  remain sufficient without the list.
- **Author's own reviews page:** `viewer-role="author"`, pending
  and held previews with banners, edit/delete actions, tombstones
  with appeal slot.
- **Seller centre:** `viewer-role="seller"`; published cards with
  response composition owned by the host; pending and held reviews
  absent; report action identical to readers'.
- **Moderation queue:** `viewer-role="moderator"`; full cards with
  state banners; decisions are host controls outside the card.
- **Showcase:** curated presets, not a knob editor — delivered,
  ordered, none, incentivised, affiliated, edited with rating
  change, variant mismatch, photo strip with AI flag, seller
  response after edit, pending author preview, removed tombstone,
  rating-only, unavailable — each in English and Bangla, light and
  dark, LTR and RTL test mode, with fictional-data disclosure per
  the showcase charter. Demo reviews never use a real product,
  seller, or person name.

## 17. Conflicts and sides taken

- **C1 — Ordered tier: silence versus labelled absence.**
  Research integration batch 6 says ordered renders no chip and
  none is labelled when mixed; read literally, an ordered card in a
  mixed list is silent and a none card is labelled. Side taken: no
  chip for either (the chip shape stays exclusive to delivered),
  but both carry a not-counted text sentence at every list
  composition, and delivered carries the counted sentence. Silence
  is indistinguishable from missing data, cards travel alone as
  screenshots and deep links, and the sibling denominator law is
  only checkable if every card states its side of it. The research
  wording is satisfied in shape (no chip) and exceeded in words.
- **C2 — Delivered chip icon: `check` versus `verified-seal`.**
  Badges-chips section 4.5 specifies check at 14px in the S chip;
  icons-status section 4.6 pairs `verified-seal` with the delivered
  chip text, and its review-row set lists the seal. Side taken:
  badges-chips wins inside the chip — `check` 14px, 24px chip,
  primary-soft pair. The seal's minimum size is 16px, its scalloped
  silhouette is the entity trust-badge language, and one seal per
  review in a list of ten is badge soup. The seal remains available
  to the trust badge where guarantor, scope, limit, and remedy
  stand behind it.
- **C3 — Photo thumb cap: six versus twelve.** Cards-surfaces
  review row specifies 72px thumbs, maximum six plus "+N"; the
  sibling summary strip specifies maximum twelve. Side taken: six
  on the card, twelve in the summary. The card strip is one
  review's evidence at 72px; the summary strip is the product's
  pooled evidence at smaller thumbs. Both counts are exact and
  both "+N" tiles are exact, so the caps differ without either
  count lying.
- **C4 — Optimistic vote paint versus controlled counts.** The
  loading foundation permits optimism for low-risk reversible
  actions; the honesty law and batch 3 host-controlled voted state
  forbid fabricating the count. Side taken: no optimistic count
  and no optimistic pressed state; pending treatment with counts
  frozen at last true values. A vote is reversible, but the number
  it moves is a claim other readers rely on while it is wrong.
- **C5 — Not-helpful count visibility.** Suppressing the
  not-helpful count (showing the pill without its number) is common
  practice and was available as a kindness to reviewers. Side
  taken: both counts render, exact, under the same rules. Q&A
  credibility already settled separate host-controlled counts;
  hiding one side of a vote while showing the other is a denominator
  trick, and this library does not do denominator tricks.
- **C6 — Seller response container: nested card versus inset well.**
  A bordered mini-card reads as a second review. Side taken: inset
  well, no border-plus-shadow, smaller avatar cap, labelled region.
  Separation of voices is structural, not decorative.
- **C7 — Body clamp default.** Clamping long bodies by default
  keeps lists scannable; it also buries caveats. Side taken: clamp
  only under explicit host `collapsible`, disclosures never inside
  the clamp, full text always one activation away with
  `aria-expanded`. The host owns the layout trade-off and must ask
  for it in the open.
- **C8 — Removed reviews: tombstone versus silent absence.**
  Silent absence keeps lists clean and makes counts irreconcilable;
  tombstones preserve auditability and risk chilling authors. Side
  taken: component supports the tombstone with generic public
  reason and no leaked content; host policy chooses uniformly and
  states the choice in its recipe. Uniformity is the honesty
  requirement; either uniform policy passes, per-review mixing
  fails review.
- **C9 — Avatar initial versus generic icon.** An initial disc
  personalises; a generic icon anonymises. Side taken: initial
  from the display name where a name exists, `user` icon only for
  the explicitly anonymised author, so the two states are visually
  distinct and neither impersonates the other.
- **C10 — Rating numeral beside stars.** The sibling spec bans
  stars without a numeral except inside a review card, where the
  card supplies the numeral. Side taken: the card always supplies
  it — integer numeral plus descriptive word at every container
  size, including compact lists. The exception is read as
  permission for the card to be the numeral's home, not permission
  to omit it.

## 18. Acceptance checks (measurable)

Data and honesty:

1. Tier matrix: for each of delivered, ordered, none, absent, the
   rendered chip presence and counted sentence match section 5.1
   exactly; no boolean `verified` attribute exists in the manifest.
2. Incentivised and affiliated fixtures at every tier render the
   band as the first block in DOM order, with the not-counted
   sentence, and the band survives print and forced-colors
   emulation.
3. A delivered incentivised fixture shows chip plus band plus
   not-counted sentence with no counted claim anywhere in text or
   accessible names (grep of rendered output for the counted
   template returns zero).
4. Edited fixture with `previous-rating` renders the rating-change
   clause; without it, the short form; meta date equals the
   original `reviewed-at` in both.
5. Variant mismatch fixture renders the mismatch line; matching ids
   render none; pooled context with absent variant renders
   "Variant not stated"; single context with absent variant renders
   no variant row and reserves no space.
6. Counts render lakh-grouped and exact at 0, 9, 999, 1000, 128400;
   no compact suffix appears in any fixture; zero renders as zero.
7. Photo fixtures: seller, brand, stock, render, illustration, and
   source-absent items are rejected and excluded from the header
   count; header count equals accepted buyer photos in every
   fixture; seventh photo produces an exact "+N" tile; broken image
   keeps its tile and count; AI-flagged thumb carries its caption
   words and name clause.
8. Moderation matrix: all six states crossed with four viewer
   roles render per section 10; pending and held bodies, ratings,
   and author names appear nowhere in public or seller DOM,
   accessible names, or attributes; tombstones contain no rating
   numeral, author name, or body substring from the fixture.
9. Invalid core fixtures (rating 0, 6, 4.5, non-numeric; missing
   author without anonymised flag; future date; negative count;
   unknown moderation) each render the unavailable block and no
   partial card; invalid photo and response fixtures degrade only
   their block.

Interaction and control:

10. Vote activation emits exactly one cancelable
    `bz-review-helpful-vote` with identity first; without host echo
    the pressed state and both counts are unchanged after dispatch;
    with echo they patch in place with the focused node identical
    before and after (node-identity assertion).
11. Switch and retract intents carry correct `vote` and
    `previousVote`; no-op activations emit nothing; failure echo
    renders the persistent failure line and restores prior state.
12. Disabled vote fixtures (own review, seller, sign-in, pending)
    render visible pills with `aria-disabled` and associated reason
    text; activation emits nothing.
13. Report, photo-select, expand, edit, delete, and canonical
    events match section 12.3 payloads exactly; no event payload
    contains author name, body text, or counts (payload key
    allowlist assertion).
14. Expansion toggles `aria-expanded`, reveals the full body, and
    never clamps the disclosure band, edited notice, or variant
    line at any container width.

Geometry, theme, locale:

15. At containers 320, 360, 560, 720, and 1024px: padding, avatar
    40px, star strip 108px, chip minimum 24px, thumbs 72px, vote
    targets at least 44px, and wrap rules match sections 3 and 6;
    no horizontal scroll at 320px; no target below 44px at 200
    percent text zoom.
16. Light and dark: every text pair meets the canonical contrast
    matrix; marigold appears only inside star interiors (computed
    style audit); card shadow is none in list composition; response
    well is inset tier in both themes.
17. Forced-colors emulation: chip, band, pressed pill, filled
    versus empty stars, and focus ring remain distinguishable by
    border, bar, weight, and silhouette with all colour removed;
    `forced-color-adjust: none` appears nowhere in the file
    (validator grep).
18. Reduced motion: durations compute to 0, spinner is static with
    pending text, expansion and strip scroll are instant, end
    states pixel-identical to animated end states.
19. Bangla fixtures: disclosure, chip, vote, and tombstone strings
    render from whole templates with Bengali-digit counts where
    `numerals="beng"`, lakh grouping intact, no clipped ascenders
    in chip or pills, no letter-spacing on Bangla text.
20. RTL fixtures: author row, chip, helpful row, and photo strip
    mirror by logical properties; `flag` and `tag` flip, thumbs and
    stars do not; star fill starts at inline-start; tab order is
    helpful before not-helpful in both directions; bidi isolation
    holds for seller names and counts inside Bangla sentences.
21. Keyboard-only pass: every action reachable and operable, focus
    ring visible on each, focus preserved across vote echo, count
    patch, expansion, and moderation transition per section 13.3.
22. Validator: no hex value, no raw SVG string attribute, no emoji,
    no text-glyph star or check, no `verified` boolean, no local
    count arithmetic, and no full innerHTML re-render path exists in
    the component file; icon keys used are exactly the section 2.3
    set.

## 19. Open items for later seats

- Seat 85 (token and manifest reconciliation): confirm
  `--bz-star-stroke`, `--bz-warning-tint`, and the focus token
  names against the canonical registry; this spec follows the
  sibling summary spec's names.
- Media-viewer seat: confirm the photo-select payload and the
  viewer caption contract carry tier and AI flags from this card
  without re-derivation.
- Q&A item seat: helpful count contract and moderation vocabulary
  are shared verbatim; any divergence there is a reconciliation
  item, not a local choice.
- Audit seat 97: C1 (ordered-tier labelling) and C2 (chip icon)
  are the two rulings most likely to be revisited; both sides are
  stated so the audit can reverse them cleanly if it disagrees.
