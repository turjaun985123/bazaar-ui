# BazaarUI — Q&A item (`bz-qa-item`)

Designer seat 46 of 100, Phase 2. Design specification only; no product
code is changed by this file. It designs against the Phase 1 Q&A
credibility directives (research-integration, batch 6), the batch 1
`qa-item` directive, the API/event grammar (batch 7), and the Phase 2
foundations: cards-surfaces, badges-chips, inputs, colour (canonical
values in colour-light / colour-dark-cvd), typography, motion, focus and
forced-colors, icon geometry. Where this spec and a foundation disagree,
section 17 records the conflict and the side taken.

## 0. Laws this spec implements (non-negotiable)

1. **Identity, experience, and correctness are three separate claims.**
   Who answered, whether they bought or used the item, and whether the
   answer is right are never merged into one badge, one colour, or one
   word. A verified seller is verified as the seller, not as correct.
   A verified delivery proves a purchase happened, not that the answer
   is accurate. Helpful votes record opinion, not truth.
2. **Every answer carries its source in words.** Seller, brand,
   marketplace, buyer, and community answers are labelled as text with
   their commercial interest visible, before the answer text is read.
   No answer renders anonymous-by-omission: if the host cannot state
   the source, the answer renders in the source-unknown state
   (section 9.6), never as a plain answer that looks neutral.
3. **No data defaults, ever.** Absent or invalid structured data
   renders the unavailable state (section 9.8), never a demo question,
   never a zero count, never "No answer yet" for data that merely
   failed to load. An empty answers array is honoured as genuinely
   unanswered; a missing answers value is not.
4. **Controlled state.** The component emits intents and paints only
   what the host echoes back. It never increments a count, never marks
   its own vote, never hides reported content, never removes anything.
5. **Sellers answer and report; sellers never delete or demote.**
   There is no delete, hide, pin, or reorder affordance for a seller
   viewer anywhere in this component, and no host attribute can add
   one. Critical questions are structurally as visible as friendly
   ones.
6. **Colour is never the only signal.** Role, moderation state, vote
   state, and variant mismatch are each carried by words plus shape or
   weight, so greyscale, CVD, and forced-colors lose nothing.
7. **Zero emoji, custom icons only.** Every glyph is a manifest icon
   key (section 2.3). No raw SVG strings, no icon attribute, no
   letter-badge substitute for a missing icon.
8. **Render once, patch in place.** State changes update nodes; focus,
   scroll position, disclosure state, and live regions survive an echo.

## 1. Component boundary

`bz-qa-item` renders **one question and every answer the host supplies
for it**, in host order, with source labelling, dates, variant
applicability, moderation state, helpful/not-helpful voting intents,
report intents, and the unanswered state.

It does **not** own:

| Concern | Owner |
|---|---|
| Ask-a-question form, duplicate-question search before asking | Host page (inputs foundation governs the form) |
| Answer composer, edit composer | Host page / seller centre |
| Authentication, who may ask/answer/vote | Host; component receives the resulting permissions |
| Moderation queue, decisions, appeals handling | Host console; component displays state only |
| Ordering of questions, ordering of answers, pagination | Host (Q&A batches of 10 per load-more directive) |
| Notifications ("notify me when answered") | Host; component emits the intent only |
| Seller chat | Host (`seller-chat` surface); component may link to it |
| Counts of questions for the product ("128 questions") | Host section header, never this item |

The ask-flow boundary is specified in section 8. The component's only
ask-side surface is one optional action that emits an intent or follows
a host href; it contains no textarea, no submit, no validation.

One item is one question. A list of questions is host composition:
items stacked in a section panel with dividers (section 4.3), or
standalone cards. The component never fetches, never paginates itself,
and never truncates question or answer text (section 5.4).

## 2. Token and icon interface

### 2.1 Colour tokens used (names only)

Values come from the canonical colour tables; this spec names tokens
and roles only. One alias block maps semantic tokens to private `--_*`
names with light literals and a dark media-query override; body CSS
uses aliases with no fallbacks (Phase 1 token contract).

- Surfaces and text: `--bz-surface` (card fill), `--bz-surface-inset`
  (answer well, unanswered well), `--bz-surface-muted` (community /
  buyer source strip, skeleton blocks, disabled vote fill),
  `--bz-bg` (page behind a standalone card; never a fill inside the
  item), `--bz-text` (question, answer, names, counts),
  `--bz-text-muted` (dates, bylines, secondary meta; never the role
  word, never a count, never moderation copy).
- Borders: `--bz-border` (card edge, dividers, answer-well edge where
  it contains controls), `--bz-border-strong` (vote pill resting edge,
  report button edge where it stands alone; both are control
  boundaries and must hold 3:1).
- Primary family: `--bz-primary` (selected vote pill border and
  inset ring, asker-chosen marker disc), `--bz-on-primary` (glyph on
  that disc), `--bz-primary-soft` (seller / brand / marketplace source
  strip fill, selected vote pill fill), `--bz-primary-text` (role word
  on the primary-soft strip, ask/answer/notify action labels,
  duplicate-canonical link). `--bz-primary` as text is banned.
- Semantic: `--bz-warning-text` with `--bz-warning-tint` for the
  variant-mismatch notice and the held/pending moderation banner,
  always with `warning-triangle` and exact words in `--bz-text`;
  `--bz-danger-text` with `--bz-danger-tint` for the removed
  tombstone banner and the unavailable-data block only;
  `--bz-success-text` with `--bz-success-tint` for the reconfirmed
  line only. Success never paints a seller answer, a helpful count, or
  an asker-chosen marker: none of those is a success state.
- Focus: `--bz-focus-inner` plus `--bz-focus-ring`, the double ring
  (2px inner, 3px outer band, 5px footprint) from
  focus-forced-colors.md.
- Banned here: `--bz-accent` (marigold is stars only; a Q&A item has
  no stars), sale tokens (nothing here is a price claim), saved tokens
  (voting is not saving), info hue (info is primary-soft plus icon
  plus kind word, per the colour foundation; the superseded-answer
  notice uses exactly that construction).

Dark theme is the same names with dark values and the lightness ladder
(inset below surface). Source strips keep their family rank in dark:
commercial strip primary-soft, neutral strip surface-muted. Standalone
dark precedence: theme attribute, then host tokens, then OS
preference, resolved in the first style block so there is no light
flash.

### 2.2 Non-colour tokens

Spacing `--bz-space-1` to `--bz-space-10` (4px base). Control floor
`--bz-control-h-min` (44px: vote pills, report, ask/answer/notify
actions, disclosure rows). Radius: `--bz-radius-lg` (16px, standalone
card), `--bz-radius-md` (12px, answer well, unanswered well,
tombstone), `--bz-radius-sm` (8px, source strip, notice blocks),
`--bz-radius-pill` (vote pills, role chip where used),
`--bz-radius-round` (avatar disc, marker disc). Border widths:
hairline 1px, emphasis 2px (selected vote ring construction).
Motion: `--bz-duration-1` 120ms, `--bz-duration-2` 180ms,
`--bz-ease-standard`, `--bz-ease-enter`, `--bz-ease-exit`; transform
and opacity only. Direction: `--bz-dir-sign` only where a physical
transform is unavoidable (none in the resting layout; the superseded
disclosure chevron rotates, which is direction-neutral). Type consumes
`--bz-font` (system stack with Bangla faces appended by the typography
foundation).

### 2.3 Icon keys used (keys only)

| Key | Where | Size | Flip in RTL |
|---|---|---|---|
| `help` | Question marker disc | 16 | Never |
| `store` | Seller role strip companion | 16 | Never |
| `shield-check` | Marketplace role strip companion; reconfirmed line | 16 / 14 | Never |
| `user` | Buyer / community / asker role strip companion | 16 | Never |
| `check` | Verified-delivery chip; asker-chosen marker disc glyph | 14 / 12 | Never |
| `thumb-up` | Helpful vote pill | 18 | Never (fixed pictogram) |
| `thumb-down` | Not-helpful vote pill | 18 | Never (fixed pictogram) |
| `flag` | Report action | 16 | Flips |
| `clock` | Unanswered waiting line; expected-answerer line | 16 | Never |
| `edit` | Edited marker companion; edit-own action | 14 / 16 | Never |
| `eye-off` | Held / pending / removed moderation banner | 16 | Never |
| `warning-triangle` | Variant-mismatch notice; held banner where host policy requires | 16 | Never |
| `info` | Superseded notice; source-unknown notice | 16 | Never |
| `chevron-down` | Superseded-answer disclosure; long-answer disclosure is banned (5.4), so this is the only disclosure | 16 | Never (vertical) |
| `external` | Duplicate-canonical link when it leaves the page | 14 | Never |
| `error-cross` | Unavailable-data block heading companion | 16 | Never |

No other keys. In particular: no `verified-seal` anywhere in this
component (a seal glyph without its qualifying words is a defect, and
with the words it is redundant badge soup; verification scope is
stated as text, section 6.2), no star keys (helpfulness is not a
rating), no heart or bookmark, no percent glyph. The icon set is
closed inside the component; no attribute accepts an icon key, raw
SVG, or emoji. Unknown keys never occur because hosts cannot supply
keys at all.

## 3. Anatomy

DOM order is reading order is visual order, in every state. Nothing is
visually reordered away from DOM order.

### 3.1 Question block

```
[help disc 28]  Question                                    [Report]
                {question text, 16px/600}
                Asked by {asker name} · {asked date}
                [variant scope line, if specific]
                [moderation banner, if not published]
```

- Marker disc: 28x28px, `--bz-radius-round`, `--bz-primary-soft` fill,
  `help` icon 16px in `--bz-primary-text`, `aria-hidden`. It replaces
  the legacy Latin "Q" letter badge (conflict C3).
- Eyebrow word "Question": 12px/600, `--bz-text-muted`, letter-spacing
  per typography foundation for Latin; reset to 0 for Bangla and
  Arabic script. The eyebrow is real text, so the block is identified
  without the icon.
- Question text: 16px, weight 600, line-height 1.45 (Bangla 1.6),
  `--bz-text`, `overflow-wrap: anywhere`. Host text is escaped data,
  never markup; line breaks in host text render as line breaks.
- Byline: 13px/400, `--bz-text-muted`: asker display name (bidi-
  isolated), asked date (section 7). If the asker is the signed-in
  viewer, the byline reads "Asked by you" via template, never the
  name plus "(you)" concatenated.
- Report action sits at the inline-end of the eyebrow row: ghost
  button, `flag` 16px plus visible text "Report", min-height 44px,
  min-width 44px. Icon-only report is banned; a flag without the word
  is ambiguous with bookmarking.

### 3.2 Answer block (repeated per answer)

```
+--------------------------------------------------------------+
| [avatar 32] {answerer name}            [Verified delivery]   |
|             {role strip: role word · interest · scope}       |
| {answer text, 15px/400}                                      |
| {applicability line}  {dates line: answered/edited/reconf.}  |
| [Helpful (n)] [Not helpful (n)]              [Report]        |
+--------------------------------------------------------------+
```

- Well: `--bz-surface-inset` fill, 1px `--bz-border`, radius
  `--bz-radius-md` (12px), padding 12px block / 16px inline (mobile),
  16px both (container at least 560px). Elevation 0 always; answers
  never cast shadows (cards-surfaces: list items elevation 0).
- Source header is the first thing in the well, above the answer
  text, so provenance is read before content. Anatomy in section 6.
- Answer text: 15px/400, line-height 1.55 (Bangla 1.65), `--bz-text`.
  One size for every role: a seller answer is never set larger,
  bolder, or in a different colour than a buyer answer.
- Applicability and dates lines: 13px, section 7.
- Action row: vote pills inline-start, report inline-end, wrap to two
  rows under 360px container width rather than shrinking targets
  (section 4.2).

### 3.3 Unanswered block

Replaces the answer stack when the answers array is empty. Anatomy in
section 9.4: inset well, `clock` icon, asked-time line, expected-
answerer line (host-supplied or absent), and the next action. It is
never the legacy italic "No answer yet" dead end.

### 3.4 Notice blocks

Variant-mismatch, superseded, source-unknown, and moderation notices
are full-width blocks inside the relevant well or under the question:
radius `--bz-radius-sm` (8px), padding 10px block / 12px inline, icon
16px at inline-start with 8px gap, text 13.5px/500 in `--bz-text` on
the family tint, kind word first ("Variant note:", "Superseded:",
"Under review:"). Notices are never dismissible inside the component;
a fact about provenance does not get an X.

## 4. Layout: mobile and desktop

Container queries own layout; viewport queries are banned in this file.
Thresholds from the spacing foundation allowlist only.

### 4.1 Widths

- The item fills its container. Recommended host column: 100% under
  720px page width; 640-760px reading column on product detail
  desktop. The component itself sets no max-width; line length is a
  host page decision, and capping inside the component would break
  sidebar composition.
- Container under 360px: padding 12px inline; action row wraps;
  source strip wraps to two lines (role word never truncates);
  avatar 28px.
- Container 360-559px (typical phone): card padding 16px; answer well
  padding 12/16px; avatar 32px.
- Container at least 560px: card padding 20px; answer well padding
  16px; question text 17px; byline and dates may share one line with
  the applicability line where they fit without truncation.

### 4.2 Action row geometry

- Vote pill: min-height 44px, padding 0 14px, radius pill, 1.5px
  `--bz-border-strong` resting border, `--bz-surface` fill, icon
  18px, gap 8px, label 14px/600, count 14px/600 tabular numerals in
  parentheses as part of the template. Gap between pills 8px.
- Report ghost: min-height 44px, padding 0 12px, icon 16px, label
  14px/500, `--bz-text-muted` at rest, `--bz-text` on hover (fine
  pointers only).
- The row is flex with wrap, row-gap 8px. At 320px container with
  Bangla labels, helpful and not-helpful pills sit on row one and
  report wraps to row two at inline-start; targets never shrink below
  44px and labels never truncate.

### 4.3 Card versus row surface

`surface="card" | "row"` (presentational; default `row` inside a host
section panel is the recommended composition, `card` for standalone
use such as search results):

- `card`: `--bz-surface`, 1px `--bz-border`, radius
  `--bz-radius-lg` (16px), shadow none, padding per 4.1.
- `row`: transparent fill, no border, radius 0, padding 16px block /
  0 inline, 1px `--bz-border` divider at block-end except where the
  host marks the last item (`last` boolean presence removes the
  divider; the component cannot know its siblings). Answer wells keep
  their inset fill and radius in both surfaces, so answers stay
  visually grouped in a divider list.

Hover: only under `@media (hover: hover) and (pointer: fine)`, and
only on controls (pill border to `--bz-primary`, report label to
`--bz-text`). The item itself has no hover lift, no shadow, no
whole-card link: a question is not a product card and must not behave
like one.


## 5. The three claims, separated

### 5.1 Identity: who is speaking

Each answer header states, in this order: avatar or initials disc,
display name, role strip. The question byline states asker name only;
askers have no role strip unless the asker is the seller or
marketplace asking on a buyer's behalf, in which case the same strip
construction applies to the question.

- Avatar: 32px disc (28px under 360px container), host image URL or
  initials derived grapheme-safely from the display name (first
  grapheme of first and last word, max 2), `--bz-surface-muted` fill,
  13px/600 initials in `--bz-text`. No generated identicon, no stock
  silhouette pretending to be a person: absent image plus absent name
  renders the `user` icon disc and the name slot renders the
  source-unknown treatment (9.6), never "Anonymous" invented by the
  component. Host-supplied anonymity ("Name hidden by marketplace")
  is a display name like any other and renders as supplied.
- Avatar image is decorative (`alt=""`) because the name is adjacent
  text. A broken avatar URL falls back to initials with no layout
  shift (fixed disc geometry) and no broken-image glyph.
- Display names are bidi-isolated and grapheme-safe truncated only
  beyond 40 graphemes with an ellipsis and a `title` carrying the full
  name. Names are never identity for logic; `answerer-id` is.

### 5.2 Experience: what contact they have had with the item

Experience is a separate field from role, rendered as its own element,
never fused into the role word:

| `experience` | Rendering |
|---|---|
| `delivered` | Verified-delivery chip: S chip, 24px min-height, pill, `check` 14px, `--bz-primary-soft` fill, `--bz-primary-text` label "Verified delivery", non-interactive. Wording matches the review-summary tier label exactly. |
| `ordered` | No chip. Where delivered and ordered answers are mixed in one item, a plain 13px line "Ordered, delivery not confirmed" in `--bz-text-muted` appears, so absence of the chip is not misread. The host sets `mixed-experience` on the item to trigger the line; the component does not scan siblings to guess. |
| `none` | No chip, no line, unless mixed as above, where the line reads "No verified purchase". |
| `unknown` / absent | No chip, no line. Unknown never renders as none. |

Experience applies to buyer and community answerers. A seller does not
get a verified-delivery chip for their own product; if the host
supplies `experience="delivered"` on a seller, brand, or marketplace
answer, the chip is suppressed and the data is treated as a host
defect (validator vector, section 16). Incentivised or affiliated
answers (host flag `incentivised`) render a plain label chip
"Incentivised answer" in the neutral strip colours beside the
experience element; the label is text, never colour-only, and cannot
be suppressed by any attribute.

### 5.3 Correctness: what the component will and will not claim

The component has **no correctness badge**. Specifically banned:
"correct answer", "verified answer", a green check meaning truth, a
"best answer" crown or pin chosen by the platform, and helpful-count
ordering presented as accuracy. What it renders instead, each labelled
for exactly what it is:

- **Asker-chosen marker.** If the asker marked an answer as the one
  that helped them, the answer header gains a 20px disc (`--bz-primary`
  fill, `check` 12px in `--bz-on-primary`) plus adjacent text "Chosen
  by the asker". The words carry the meaning: chosen, not correct.
  At most one answer per question may carry it; two or more is invalid
  data and renders the unavailable state for the marker only (answers
  still render, markers suppressed, host defect logged by validator).
- **Reconfirmed date.** "Reconfirmed by {name} on {date}" with
  `shield-check` 14px and `--bz-success-text`, when the answerer or
  marketplace re-checked the answer against the current listing. This
  is a dated act by a named party, not a timeless truth claim.
- **Superseded notice.** When a newer answer replaces an older one,
  the older answer stays accessible under a disclosure (9.5) with the
  notice "Superseded by a newer answer on {date}. Kept for the
  record." Superseded answers keep their votes visible and frozen
  (voting disabled with reason "Voting closed on superseded
  answers").
- **Marketplace correction.** A marketplace answer that corrects a
  seller answer is an ordinary marketplace-labelled answer; the
  component adds no "correction" chrome beyond what the host writes in
  the answer text and the superseded link the host supplies. The
  platform does not get a louder visual voice than the seller it
  corrects; both are commercial-interest strips (section 6).
- **Helpful counts** are labelled as votes ("Helpful (128)"), never
  as a score, percent, or rank. No percent-helpful is computed or
  shown anywhere: a ratio over self-selected voters claims a
  representativeness the data does not have.

### 5.4 Text integrity

Question and answer text render in full. No line-clamp, no "read
more" truncation, no ellipsis on body text at any width. A long answer
makes a long item; the host paginates questions, not sentences.
Truncation hides exactly the qualification ("...except the 256GB
variant") that Q&A exists to surface. The single exception is the
superseded-answer disclosure (9.5), which collapses a replaced answer
behind a labelled control with its notice always visible; that is
archiving, not truncation, and the full text is one activation away.

## 6. Answer source labelling

### 6.1 Closed role vocabulary

`role` is a closed enum; free-text roles are invalid data:

| `role` | Role word (template) | Interest line (mandatory) | Strip |
|---|---|---|---|
| `seller` | "Seller" | "Sells this item" | primary-soft |
| `brand` | "Brand" | "Makes this item" | primary-soft |
| `marketplace` | "Marketplace staff" | "Does not sell this item" | primary-soft |
| `verified-buyer` | "Buyer" | none (experience chip carries purchase proof) | surface-muted |
| `community` | "Community member" | "No verified purchase shown" only when experience is `none` and mixed; otherwise none | surface-muted |
| `asker` | "Asker" (follow-up answer by the original asker) | "Asked this question" | surface-muted |

The strip is one line of text: role word 13px/600, then a middot
separator, then the interest or scope clause 13px/400, on a
`--bz-radius-sm` (8px) strip of min-height 28px, padding 4px 10px,
role icon 16px at inline-start (`store` seller, `shield-check`
marketplace, `user` buyer/community/asker, `store` brand until a
brand key exists in the manifest; inventing a key here is banned).
Role word colour: `--bz-primary-text` on primary-soft strips,
`--bz-text` on muted strips. The strip wraps to two lines rather than
truncating; the role word is never cut.

Why commercial strips share one tint: seller, brand, and marketplace
all have an institutional interest the reader must weigh, and giving
the marketplace a distinct "authority" colour would claim neutrality
the design cannot prove. The words differ; the visual weight does not.
Buyer and community strips are neutral for the mirror reason: the
component does not paint buyers as trustworthy either.

### 6.2 Verification scope

Role alone does not say how the role was established. Each answer
carries `verification-scope`, rendered as a clause in the strip when
present:

- `seller-account`: "Seller account verified by {marketplace name}"
- `brand-account`: "Brand account verified by {marketplace name}"
- `staff-account`: "Staff account"
- `delivery-record`: covered by the verified-delivery chip; no strip
  clause (duplication is badge soup).
- `none`: "Role not verified" — rendered, not omitted. A self-declared
  seller with unverified role must look different from a verified one,
  and the difference is words, not a missing seal.
- Absent: no clause, and the answer is one step from source-unknown;
  hosts are required by the data contract (section 11) to supply it
  for commercial roles, and the validator flags its absence there.

The marketplace name is a host string, never hardcoded. No guarantor,
scope, limit, and remedy means no trust badge: this component renders
no `bz-trust-badge` and no shield without its sentence.

### 6.3 Ordering honesty

Answers render in host order. The component never re-sorts by helpful
count, role, or date. If the host orders seller-first, that is a host
policy the host must disclose in its section header ("Seller answers
shown first"); the component provides the `order-note` slot above the
answer stack for exactly that sentence and renders nothing there by
default. Silent demotion of buyer answers below seller answers by
component logic is the failure this rule exists to prevent.

## 7. Dates, applicability, and freshness

### 7.1 Date fields

All dates are offset-bearing ISO datetimes (`asked-at`,
`answered-at`, `edited-at`, `reconfirmed-at`, `superseded-at`),
rendered in Asia/Dhaka unless the host sets a timezone attribute.
Naive datetimes without offset are invalid data.

- Display: relative for under 30 days ("3 days ago", "2 hours ago",
  via whole templates with `Intl.PluralRules`), absolute at 30 days
  and beyond ("12 Nov 2026"). Every date is a `<time datetime>` with
  the full absolute date in its accessible name, so relative display
  never hides the fact from assistive technology.
- Asked date is mandatory on the question; answered date is mandatory
  on every answer. Missing mandatory date renders the unavailable
  state for that block (9.8), never "recently".
- Edited: if `edited-at` is present and later than `answered-at`, the
  dates line adds "`edit` Edited {date}" and, where the host supplies
  `edit-note`, the note in quotes. An answer edited after votes were
  cast keeps its votes; the edited marker is how readers know the
  text may differ from what voters saw. The component does not reset
  or annotate counts beyond the marker.
- Future dates (beyond 5 minutes of clock skew against host-supplied
  `server-now`, where supplied) are invalid data, not "in 2 days".

### 7.2 Variant applicability

Each answer carries `applies-to`: `all-variants`, `specific` (with
`applies-to-label`, e.g. "Size L, Black", and `applies-to-id`), or
`unknown`.

- `specific`: applicability line under the answer: "Applies to:
  {label}", 13px/500, `--bz-text`.
- If the host also supplies `current-variant-id` on the item and it
  differs from `applies-to-id`, the line becomes the warning notice:
  "`warning-triangle` Variant note: this answer was for {label}. You
  are viewing a different variant." The answer still renders in full;
  mismatch is disclosed, never hidden.
- `all-variants`: line reads "Applies to all variants" only where the
  host asserts it; the component never upgrades `unknown` to all.
- `unknown` / absent: no line. Silence means unknown, and the data
  contract requires hosts to send `unknown` explicitly rather than
  omit, so omission remains detectable as a host defect.

The question carries the same applicability fields (asked about a
specific variant), rendered in the question byline area.

### 7.3 Freshness without invented staleness

The component computes no staleness verdict. An old answer shows its
date; a reconfirmed answer shows both dates. Hosts may supply
`freshness-note` text ("Listing changed since this answer") rendered
as an info notice verbatim; the component never generates such a note
from age alone, because age does not prove the answer wrong and a
generated warning would be an unowned claim.

## 8. Ask flow boundary

The ask flow lives outside the item. The boundary contract:

- The item renders an **Ask a question** action only when the host
  supplies `ask-href` (renders a real link) or `show-ask` (renders a
  button emitting `bz-qa-ask`). With neither, no ask action exists;
  the component never invents a destination.
- The action appears in the unanswered block (9.4) and, where the host
  places the item in a Q&A section, the host's own section header
  carries the primary ask action. Inside an answered item there is no
  ask button: answered items are for reading and voting, and an ask
  button under every answer trains buyers to duplicate questions
  instead of reading.
- Everything after activation is host-owned and host-labelled: sign-in
  gate (guest path stated honestly, never a surprise wall), duplicate
  search ("Similar questions" with the existing answers shown before
  the form), the form itself under the inputs foundation (label,
  hint, 16px text, counter where a limit exists, error summary),
  moderation expectation copy ("Questions are reviewed before
  publishing" only if true), and the notification promise.
- The component emits no event carrying question text, because it
  never holds question text being composed. There is no draft state,
  no optimistic question rendering, and no pending-question paint
  inside `bz-qa-item`; a just-asked question arrives as a new item
  with `moderation-state="pending"` (9.7) when the host echoes it.
- Answer action mirrors ask: `answer-href` or `show-answer` renders
  "Answer this question" in the unanswered block and under the answer
  stack where the host enables community answering; activation emits
  `bz-qa-answer` with the question identity. Eligibility (seller only,
  verified buyers only, signed-in only) is host-computed and arrives
  as `answer-eligibility` plus a reason string where ineligible, so
  the disabled-with-reason state (9.3) can render honestly instead of
  the button silently vanishing for some viewers.

## 9. States

State is orthogonal: moderation state, answer presence, vote state,
and viewer permission compose. Each axis is specified independently;
the matrix in 9.9 lists the combinations that must be screenshot-
tested.

### 9.1 Answered (rest)

Question block, one or more answer wells in host order, vote pills
with host counts, report actions. This is the only state with voting.

### 9.2 Vote states (per answer)

Vote state is host-controlled: `vote="none" | "helpful" |
"not-helpful"`, counts `helpful-count` / `not-helpful-count`, and
`count-basis="includes-own" | "excludes-own"` (section 10).

- Rest, no vote: both pills neutral, counts shown where supplied.
- Voted helpful: helpful pill selected — `--bz-primary-soft` fill,
  2px `--bz-primary` border construction (1.5px border plus inset
  ring, no layout shift), label weight 700, `aria-pressed="true"`.
  Not-helpful pill stays neutral and remains activatable (switching
  is allowed); activating the selected pill again retracts.
- Voted not-helpful: mirror construction. Not-helpful is never
  painted danger red: disagreement is not an error state.
- Pending: host sets `vote-pending` after an intent; the activated
  pill shows a static pending label suffix from the strings catalog
  ("Saving...") with `aria-disabled="true"`, label and width
  preserved, focus retained. No spinner replaces the count; the count
  the user saw stays visible until the host echoes the new one.
- Failed echo: host removes `vote-pending` without changing `vote`;
  paint reverts to the pre-intent state and the host announces the
  failure in its live region (the component provides the
  `vote-error` text slot under the action row, rendered only when the
  host supplies the string; specific error, never "Something went
  wrong" generated by the component).
- Counts absent: pills render with labels only ("Helpful",
  "Not helpful"), no parentheses, no zero. Counts present without
  `count-basis`: counts are suppressed and pills render label-only;
  an unlabelled count whose relationship to the viewer's own vote is
  unknown is exactly the ambiguity the count contract bans.
- Zero counts with basis supplied render "(0)". Zero is a fact when
  the host asserts it; it is only banned as a default.

### 9.3 Voting unavailable, with reason

Where the viewer cannot vote, pills render disabled-with-reason, never
vanish: own answer ("You cannot vote on your own answer"), signed out
("Sign in to vote", with the host sign-in href where supplied),
superseded answer, removed answer. Construction: `aria-disabled`,
`--bz-surface-muted` fill, `--bz-text-muted` label at 3:1 minimum,
reason text 13px under the action row, pills remain focusable so the
reason is reachable by keyboard and announced via `aria-describedby`.
Native `disabled` is banned here because it removes the control from
the tab order and hides the reason from keyboard users.

### 9.4 Unanswered

Answers array present and empty:

- Well: `--bz-surface-inset`, radius 12px, padding 16px.
- Line one: `clock` 16px plus "No answer yet. Asked {relative date}
  ({absolute date})." The waiting duration is computed from
  `asked-at` only; it is arithmetic on a host fact, not a claim.
- Expected answerer line, only from host data: `expected-answerer`
  enum (`seller`, `brand`, `marketplace`, `community`) renders "The
  seller has been notified" / "Open for community answers" etc. via
  templates. Absent enum, no line: the component never asserts anyone
  was notified.
- SLA line, only as a structured claim: host supplies
  `sla` object {percent, window-days, sample-size} and the line reads
  "The seller answered {percent}% of questions within {window} days
  (last {sample} questions)." Percent without denominator and window
  does not render. No "usually answers within a day" free text path
  exists.
- Actions: Answer (per eligibility, 8), Notify me (host intent,
  `show-notify`), Ask seller in chat (host href slot) — in that
  priority order, 44px targets, primary styling only on Answer where
  the viewer is the expected answerer; for a buyer viewer, Notify me
  is primary. One primary action maximum.
- An unanswered question older than the host's own SLA window shows
  no escalated colour and no "overdue" word generated by the
  component; if the host wants that claim, it supplies it as
  `freshness-note` and owns it.

### 9.5 Superseded and duplicate

- Superseded answer: notice block always visible ("`info`
  Superseded by a newer answer on {date}. Kept for the record."),
  answer body and header behind a disclosure button (full-width,
  min-height 44px, `chevron-down` rotating 180 degrees on expand,
  `aria-expanded`), collapsed by default only where a newer answer to
  the same question is present in the same item. Votes frozen (9.3).
  The disclosure is patch-in-place; expanding never re-renders the
  item or moves focus.
- Duplicate question: `moderation-state="duplicate"` with
  `canonical-href` and `canonical-label`. Renders the question text,
  then notice: "This question was already asked. See the original
  question and its answers." with the link (plus `external` 14px where
  the href leaves the page). No answers, no voting. Without a
  canonical href, duplicate state is invalid data and renders the
  tombstone form (9.7) instead of a dead notice.

### 9.6 Source unknown

An answer whose role is absent or outside the closed enum, or whose
answerer identity is missing, renders with the notice "`info` Source
not stated for this answer. Treat it as unverified." above the answer
text, neutral strip reading "Source not stated", no avatar name, no
experience chip, voting still available (readers may judge content
whose provenance failed). It never renders as community by default:
defaulting unknown provenance to the most innocent category is a
fabrication.

### 9.7 Moderation states

`moderation-state` on the question and independently on each answer:
`published | pending | held | removed | duplicate | superseded`
(superseded specified in 9.5, duplicate in 9.5).

- `pending` (awaiting review) and `held` (flagged, under review):
  banner "`eye-off` Under review. {audience clause}" where the clause
  is host-templated by viewer: author sees "Only you can see this
  until it is approved."; moderator sees the queue note slot; the
  public should normally never receive these items from the host, and
  if it does, the banner reads "This content is under review." with
  the body replaced by that sentence. Body visibility is a host field
  (`body-visible` boolean in the data object), never inferred from
  state alone. Warning tint for held, primary-soft info construction
  for pending: pending is a queue, held is a concern, and the paint
  must not accuse a merely-queued author.
- `removed`: tombstone. Body, name, and counts are gone. What remains:
  banner "`eye-off` Removed by {removed-by role word} on {date}.
  Reason: {reason category label}." Reason categories are a closed
  host enum (`spam`, `abuse`, `personal-data`, `off-topic`,
  `legal`, `other`) rendered as words; `other` requires a host
  `reason-note` or renders "Reason not stated", which is itself
  visible accountability. Appeal action renders where the host
  supplies `appeal-href` or `show-appeal`, for the author viewer.
  A removed answer inside a published question keeps its well geometry
  as a tombstone so the answer count the reader sees does not silently
  shrink. A removed question renders the tombstone alone.
- `removed-by` can be `marketplace` or `author`. It can never be
  `seller` for someone else's content; host data asserting seller
  removal of a buyer question renders the tombstone with the words
  "Removed by the seller" — the component does not launder the fact —
  and the validator flags the data as a policy violation for the host
  to answer for. Honesty over tidiness.
- Reported state: after a report intent, the host may echo
  `reported` on the target; the report button becomes "Reported"
  with `check` 14px, `aria-disabled`, still focusable. Content is
  never hidden by reporting. The component shows no report counts:
  "Reported by 12 people" is a brigading instrument, not information.

### 9.8 Unavailable and invalid data

Missing question text, missing mandatory dates, malformed answers
JSON, unknown enum values in structural fields, negative or fractional
counts, future dates: the affected block renders the unavailable
construction — danger-tint block, `error-cross` 16px,
`--bz-danger-text` heading "This question could not be loaded." /
"This answer could not be loaded.", body "The information received
was incomplete. Reload the page or check back later." — with zero
invented numerals, zero placeholder names, and no voting. Sibling
answers that are valid still render; one malformed answer does not
take down the question. The whole item unavailable (no question at
all) renders the block alone at card geometry so list layout holds.

Loading is a host state: the host renders skeleton geometry matching
this item (question line, byline, one answer well) under one
`aria-busy` container per list, per the loading directive. The
component itself has no `loading` paint that fabricates content;
`loading` boolean presence sets `aria-busy` on the item and suppresses
actions where the host patches data in place.

### 9.9 State matrix (screenshot-tested combinations)

Answered seller / buyer-delivered / community-none / marketplace;
multiple answers with conflicting claims; asker-chosen; incentivised;
edited; reconfirmed; variant-specific matching and mismatching;
unanswered with and without expected answerer and SLA; pending
author view; held moderator view; removed answer tombstone; removed
question; duplicate with canonical link; superseded collapsed and
expanded; source unknown; vote none/helpful/not-helpful/pending/
unavailable-own/unavailable-signed-out; counts absent, zero, large
(1,28,400 grouped); reported; unavailable answer among valid siblings;
long Bangla question and answer at 320px; RTL mirror of the answered
state. Each in light, dark, and forced-colors.


## 10. Helpful voting contract

- Helpful and not-helpful are **separate counts**, always. No net
  score, no ratio, no percent. A 200-helpful / 190-not-helpful answer
  is contested, and netting it to "+10" would hide the contest.
- One vote per account is host-enforced; the component's contract is
  that `vote` reflects the viewer's single current vote and switching
  or retracting emits one intent with the target value, never two
  events.
- **Count basis is explicit.** `count-basis="includes-own"` means the
  supplied counts already contain the viewer's vote where one exists;
  `"excludes-own"` means the host counts exclude it and the displayed
  total is count plus one on the voted pill, computed by the
  component as labelled arithmetic. The basis is part of the data
  contract because the legacy component's silent `+1` on a starting
  count made every displayed total unverifiable. Absent basis
  suppresses counts (9.2).
- Counts are exact and lakh-grouped (1,28,400), never compacted
  ("128k" is banned: compacting a vote count rounds away people).
  Tabular numerals; bidi-isolated.
- Activation emits the cancelable intent `bz-qa-vote` (section 11.4)
  and changes nothing visually until the host echoes `vote` and
  counts, except the host-driven pending state. No optimistic count:
  a vote the server rejected must never have been displayed as cast.
  The 120ms pill border transition on echo is the only vote motion;
  no pop, no count tick-up animation, no flying thumb.
- Voting requires no confirmation and offers retract by re-activation;
  undo-toast patterns are unnecessary where the control itself is the
  undo.

## 11. API (Phase 1 grammar)

Closed attribute types, one parser per type, invalid renders
unavailable/empty and never a default choice. Boolean attributes are
presence-only. Every attribute has a camelCase property; pre-upgrade
properties are captured. Identity is `entity-id`, echoed first in
every event payload, unlocalised. Selection state is `value`-shaped
where it exists (`vote` is the value). No data defaults: the only
defaults are presentational (`surface="row"`, heading level).

### 11.1 Item attributes and properties

| Attribute / property | Type | Required | Notes |
|---|---|---|---|
| `entity-id` / `entityId` | string | yes | Question identity; echoed in all events |
| `question` | string | yes | Escaped text; empty is invalid |
| `asker-name` | string | no | Absent renders no name, never invented |
| `asker-id` | string | no | Identity for own-question logic |
| `asked-at` | offset datetime | yes | Section 7.1 |
| `question-applies-to` / `-label` / `-id` | enum + string | no | Section 7.2 |
| `answers` | JSON array (attribute) / array (property) | yes | Empty array = unanswered; absent = unavailable. Schema 11.3 |
| `moderation-state` | enum | no | Absent means published only where host asserts by omission in its contract; component treats absent as published because the host list itself is the publication act (conflict C8) |
| `removed-by`, `removed-at`, `removal-reason`, `reason-note` | enum/datetime/enum/string | when removed | Section 9.7 |
| `canonical-href`, `canonical-label` | url allowlisted / string | when duplicate | Section 9.5 |
| `expected-answerer` | enum | no | Unanswered only |
| `sla` | JSON object / property | no | {percent, windowDays, sampleSize}; all three or nothing renders |
| `current-variant-id`, `current-variant-label` | string | no | Enables mismatch notice |
| `mixed-experience` | boolean presence | no | Section 5.2 |
| `viewer-role` | enum: guest, buyer, seller, brand, marketplace, moderator | no | Drives affordances; absent = guest (least privilege) |
| `viewer-id` | string | no | Own-content detection with asker/answerer ids |
| `answer-eligibility` | enum: eligible, ineligible | no | With `answer-ineligibility-reason` string |
| `ask-href` / `show-ask` | url / boolean | no | Section 8 |
| `answer-href` / `show-answer` | url / boolean | no | Section 8 |
| `show-notify`, `notify-state` | boolean / enum none, subscribed | no | Notify intent; subscribed renders "You will be notified" state |
| `appeal-href` / `show-appeal` | url / boolean | no | Removed state, author viewer |
| `surface` | enum card, row | no | Presentational, default row |
| `last` | boolean presence | no | Removes row divider |
| `heading-level` | int 2-4 | no | Question eyebrow heading level; default 3 |
| `loading` | boolean presence | no | aria-busy, actions suppressed |
| `disabled` | boolean presence | no | Whole item inert for host maintenance states; content stays readable, actions aria-disabled with host reason slot |
| `error` | string | no | Host error line under the item (vote failure, report failure); specific text only |
| `locale`, `numerals` | string / enum latn, beng | no | Section 13 |
| `server-now` | offset datetime | no | Clock-skew guard for relative dates |
| `strings` | property object | no | Whole-template catalog overrides |

Legacy attributes `answer`, `answerer`, and `helpful-count` are
deleted in the breaking release with a migration table entry; no alias
shims inside the component (Phase 1 grammar). A single-answer host
sends a one-element `answers` array.

### 11.2 Slots (named only)

`order-note` (host ordering disclosure above answers), `asker-actions`
(host actions for own question, e.g. withdraw, rendered in the
question footer), `answer-actions` is **not** a slot: per-answer host
actions would break the vote/report geometry contract; hosts needing
moderation actions use their console. `empty-actions` (extra
unanswered actions after the built-ins, e.g. seller-chat link).
Slotted content inherits host responsibility for 44px targets and
labelling; the component sets slot container spacing only.

### 11.3 Answer object schema

```json
{
  "id": "ans_123",
  "body": "Yes, IPX5 splash resistant.",
  "answererId": "shop_9",
  "answererName": "TechBazaar",
  "avatarUrl": "https://example.invalid/a.png",
  "role": "seller",
  "verificationScope": "seller-account",
  "experience": "unknown",
  "incentivised": false,
  "answeredAt": "2026-12-20T10:30:00+06:00",
  "editedAt": null,
  "editNote": null,
  "reconfirmedAt": null,
  "reconfirmedByName": null,
  "appliesTo": "specific",
  "appliesToLabel": "256GB variant",
  "appliesToId": "var_256",
  "askerChosen": false,
  "helpfulCount": 128,
  "notHelpfulCount": 4,
  "countBasis": "includes-own",
  "vote": "none",
  "votePending": false,
  "voteUnavailableReason": null,
  "moderationState": "published",
  "bodyVisible": true,
  "removedBy": null,
  "removedAt": null,
  "removalReason": null,
  "supersededAt": null,
  "reported": false
}
```

Field rules: `id`, `body`, `answeredAt` mandatory for a published
answer; counts are non-negative integers or null (null = not supplied,
renders label-only pills); `vote` defaults to nothing — absent vote
with counts present renders pills in no-vote paint only where the host
contract asserts absence means no vote, otherwise hosts send
`"none"` explicitly (the validator warns on absence). Unknown extra
fields are ignored; unknown enum values in `role` route to
source-unknown (9.6), in `moderationState` to unavailable (9.8),
because a wrong moderation guess can publish held content.

### 11.4 Events

Grammar `bz-qa-verb`, literal names, `bubbles` and `composed`,
identity first in every payload. Cancelable only where the host may
veto: vote and report.

| Event | Cancelable | Detail |
|---|---|---|
| `bz-qa-vote` | yes | {entityId, answerId, value, previousValue} where value is helpful, not-helpful, or none (retract) |
| `bz-qa-report` | yes | {entityId, targetType: question or answer, answerId or null} |
| `bz-qa-ask` | no | {entityId} (context question, where present) |
| `bz-qa-answer` | no | {entityId} |
| `bz-qa-notify` | no | {entityId, value: subscribed or unsubscribed, previousValue} |
| `bz-qa-appeal` | no | {entityId, targetType, answerId or null} |
| `bz-qa-superseded-toggle` | no | {entityId, answerId, expanded} — fact, not intent; expansion is local presentational state |

No-op suppression: activating a pill already in the echoed state with
no change possible emits nothing; retract emits value none. Paired
emission: none; each activation is exactly one event. No event carries
question or answer body text, names, or counts — identity and value
only, so analytics cannot leak content through the event stream.

## 12. Accessibility

- Structure: the item is an `<article>` labelled by the question
  heading. The eyebrow plus question text form the heading at
  `heading-level`; answer wells are `<section>` elements each labelled
  by "Answer by {name}, {role word}" via `aria-label` template, so
  landmark/heading navigation distinguishes seller from buyer answers
  without reading bodies.
- The source strip is plain text in reading order before the body;
  no `aria-label` overrides visible provenance text (what is seen is
  what is announced).
- Vote pills are toggle buttons (`aria-pressed`) with accessible names
  from whole templates: "Mark this answer helpful. 128 people found
  it helpful." / pressed form "You marked this answer helpful. 128
  people found it helpful, including you." where basis includes-own;
  excludes-own template states the total the same way, because the
  displayed total is the same fact. Count in the name is exact and
  grouped, never compacted.
- Report buttons: "Report this question" / "Report this answer by
  {name}". Duplicate report buttons in one item are always
  distinguishable by name.
- Dates: `<time datetime>` with absolute date in the accessible name;
  relative text is the visible text.
- Disclosure (superseded): native button, `aria-expanded`,
  `aria-controls` to the body region; collapsed body is `hidden`, not
  merely clipped.
- Live regions: the component owns none for list-level changes. Vote
  echo updates the pill name in place; the host's single polite region
  per list announces "Vote recorded" where the host chooses. Pending
  and error text are `aria-describedby` targets, announced once.
- Focus: double ring on every control, 5px footprint, never clipped
  by the well (wells have no `overflow: hidden`; radius clipping of
  the strip is by border-radius on the strip itself). Focus node
  identity preserved across host echoes: patching never replaces the
  focused pill. Where a focused control is removed by a state change
  (answer removed while its report button focused), focus moves to
  the tombstone banner heading (`tabindex="-1"`), never to body.
- Targets: every interactive element at least 44x44px including the
  disclosure row and slotted host actions (host contract). Adjacent
  pill separation 8px.
- Text scaling: layout survives 200% text zoom and 320px width with
  no horizontal scroll, no truncated role words, no overlapped counts;
  min-heights in rem where the badges foundation requires.
- Colour independence: role by words, vote by pressed state plus
  weight plus ring, moderation by banner words plus icon shape,
  mismatch by notice words. Greyscale screenshot of the 9.9 matrix
  must remain fully legible as to state.

## 13. Bangla, numerals, and RTL

- Strings: every user-facing string is a whole template with named
  placeholders in the catalog (role words, interest lines, dates,
  vote names, notices, moderation copy). No fragment concatenation, no
  plural logic outside `Intl.PluralRules` template selection. Label
  attributes override templates whole. Host content (names, bodies,
  labels) is escaped data.
- Bangla layout: line-heights per section 3 (question 1.6, answer
  1.65, meta 1.6); letter-spacing reset; disclosure and notice text
  at small role or larger, never caption. Reserved geometries are
  sized for Bangla first: source strip min-height grows with wrap,
  vote pills grow in block size, nothing clips. The legacy "Q"/"A"
  letter badges are deleted partly for this reason: Latin initials
  are not a Bangla interface.
- Numerals: language and numerals decoupled (`numerals="latn" |
  "beng"`). Vote counts and dates are prose counts: Bengali digits in
  Bangla UI by default, Latin where the host sets `numerals="latn"`.
  Counts inside one item use one digit system as a set. Lakh grouping
  in both systems. IDs in accessible names stay Latin. Every count
  and date string is bidi-isolated.
- RTL: logical properties throughout; no physical margin, padding,
  inset, or text-align. Marker disc, avatar, strip icon, and action
  row mirror; `flag` flips; `help`, `store`, `shield-check`, `user`,
  `check`, thumbs, `clock`, `edit`, `eye-off`, `warning-triangle`,
  `info`, `chevron-down`, `external` never flip. Arabic-script
  letter-spacing disabled. Question and answer bodies carry
  `dir="auto"` so a Bangla question inside an English page (and the
  reverse) orders correctly; names are bidi-isolated inside templates.
- Mixed-language items (Bangla question, English seller answer) need
  no attribute: `dir="auto"` plus the font stack handles it, and the
  component never translates or transliterates host text.

## 14. Motion

- Transitions: pill border/fill 120ms `--bz-duration-1`, report label
  colour 120ms, disclosure body opacity plus 4px translate 180ms
  `--bz-duration-2` on expand only, chevron rotate 180ms. Transform
  and opacity only; no height animation on the disclosure (height
  animation on long Bangla text janks and shifts the list).
- No entrance animation for items in a list, no stagger, no count
  animation, no badge pop: a Q&A list is reference material, and
  motion there is noise over other people's words.
- Reduced motion: durations collapse to 0 via the foundation reset;
  disclosure appears instantly; end states pixel-identical. No
  information is carried by motion at any setting.
- Patch-in-place echoes never animate layout: a count changing from
  99 to 100 may widen its pill by the digit width, and that is the
  only permitted shift; pill min-width is not reserved, because
  reserving for six-digit counts wastes phone width on every item.

## 15. Dark mode and forced-colors

Dark is token substitution only: same geometry, same roles, dark
values from colour-dark-cvd, answer well inset tier below card surface
in both themes, commercial strip primary-soft dark value, neutral
strip surface-muted dark value. No image, icon, or avatar treatment
changes; avatar photos are host content and are never filtered.

Forced-colors (`forced-colors: active`), closed system-colour
vocabulary from focus-forced-colors.md:

| Element | Forced-colors paint |
|---|---|
| Card / row | `Canvas` fill, `CanvasText` border/divider |
| Answer well | `Canvas` fill, `CanvasText` hairline boundary (tint distinction is lost; boundary plus source words carry grouping) |
| Source strip | `Canvas` fill, `CanvasText` text and boundary; role words unchanged |
| Verified-delivery / incentivised chip | `Canvas` fill, `CanvasText` text and boundary, check glyph `CanvasText` |
| Vote pill rest | `ButtonFace` / `ButtonText`, `ButtonText` border |
| Vote pill selected | `Highlight` border emphasis width, `HighlightText` on `Highlight` label where the platform maps it, weight 700 retained; `aria-pressed` carries state regardless |
| Vote pill unavailable | `GrayText` label, reason text `CanvasText` (the reason must stay readable) |
| Notices and banners | `Canvas` fill, `CanvasText` text, icon, and edge; kind word carries meaning |
| Marker / avatar disc | `Canvas` fill, `CanvasText` boundary and glyph; avatar image unchanged |
| Focus ring | `Highlight` outline per foundation geometry |
| Links (duplicate, ask-href) | `LinkText`, underlined |

`forced-color-adjust: none` is banned in this component; no swatch
allowlist entry is claimed, because no colour here is the product
being sold.

## 16. Acceptance checks (measurable)

Data and honesty:

1. Answers absent renders unavailable with zero numerals and zero
   names in the item; answers `[]` renders unanswered; the two are
   distinguishable in DOM text. Legacy `answer`/`helpful-count`
   attributes render nothing (grep plus render test).
2. Each role enum renders its exact role word and interest line from
   the catalog; an unknown role renders source-unknown notice and
   "Source not stated" strip, never community. Seller with
   `experience="delivered"` renders no verified-delivery chip.
3. `verification-scope="none"` on a seller renders "Role not
   verified"; absent scope on a commercial role fails the host-data
   validator vector.
4. Counts: helpful 128400 renders "1,28,400" in pill and accessible
   name, both digit systems; count without basis renders label-only
   pills; zero with basis renders "(0)"; negative or fractional count
   renders that answer unavailable with siblings intact.
5. Count basis arithmetic: helpful-count 10, basis excludes-own, vote
   helpful displays 11; basis includes-own displays 10; switching to
   not-helpful emits one event with previousValue helpful and paints
   nothing until echo.
6. No percent, ratio, net score, or rank text exists in the component
   at any input (template grep); helpful and not-helpful counts are
   always separate elements.
7. SLA object missing any of percent/window/sample renders no SLA
   line; complete object renders percent, window, and sample in one
   sentence. Expected-answerer absent renders no notification claim.
8. Dates: answered 3 days before server-now renders relative text
   with absolute accessible name; 30 days renders absolute; naive
   datetime and future date render unavailable; edited answer shows
   edited marker with date.
9. Variant mismatch: applies-to-id differing from current-variant-id
   renders the warning notice with both labels; matching id renders
   the plain applicability line; unknown renders no line and never
   "all variants".
10. Moderation: removed answer keeps well geometry, shows removed-by
    role word, date, reason label, no body text in DOM (not merely
    hidden); removed-by seller on a buyer question renders the words
    "Removed by the seller" and fails the policy validator vector;
    pending author view and public view differ as specified; reported
    state shows no report count anywhere.
11. Asker-chosen on two answers suppresses both markers; on one
    answer renders disc plus "Chosen by the asker" and no correctness
    vocabulary (grep for correct/best/verified-answer templates:
    absence is the pass).

Geometry and interaction:

12. At container widths 320, 390, 560, 760px: vote pills and report
    measure at least 44px block size, action row wraps without
    truncation at 320px with Bangla labels, source strip role word
    fully visible, no horizontal scroll at 200% text zoom.
13. Keyboard: tab order is question report, then per answer helpful,
    not-helpful, report, disclosure where present; focus ring visible
    in light/dark/forced-colors screenshots; focused pill node
    identity preserved across vote echo and count patch; removal of
    the focused answer moves focus to the tombstone heading.
14. Vote flow: activation emits exactly one cancelable `bz-qa-vote`
    with identity first; host veto (preventDefault) leaves paint
    unchanged; pending state preserves label, width, count, and focus;
    failed echo reverts paint and shows host error text.
15. Superseded disclosure: collapsed body absent from accessibility
    tree, notice always visible, expand/collapse patch in place with
    no sibling movement beyond the disclosed block, voting disabled
    with reason in both states.
16. Long text: 2,000-character Bangla answer renders in full with no
    clamp (computed line-clamp none, scrollHeight equals content
    height), `overflow-wrap: anywhere` contains a 200-character
    unbroken token without horizontal scroll.

Colour, theme, motion, localisation:

17. Token audit: no hex literal outside the alias block; `--bz-accent`
    absent from the file; no text sits on `--bz-primary` except the
    on-primary glyph; marigold, sale, and saved tokens absent (grep).
18. Contrast pairs used here pass the canonical matrices in CI,
    including primary-text on primary-soft, text on surface-inset,
    text-muted on surface and inset, border-strong on surface and
    inset at 3:1, unavailable label at 3:1 minimum.
19. Forced-colors screenshot set matches the section 15 table;
    `forced-color-adjust` absent (grep); greyscale render of the 9.9
    matrix keeps every state identifiable by words or shape.
20. Reduced motion: all transitions compute to 0 duration, disclosure
    end state pixel-identical, no height/width transition exists at
    any setting (grep).
21. Bangla render at 320px: role strip, interest line, vote labels,
    unanswered lines fully visible; numerals consistent within the
    item under both settings; lakh grouping correct for 1,284 and
    1,28,400 in both digit systems.
22. RTL render: layout mirrors, `flag` flipped, thumbs and help disc
    unflipped, counts bidi-isolated and digit-order stable, Bangla
    body inside RTL page orders by `dir="auto"`.
23. Zero emoji in the component file and this spec (codepoint grep);
    every glyph resolves to a section 2.3 key; icon bodies
    byte-identical to manifest entries (hash check).

Performance and structure:

24. Component within its Phase 1 gzip budget tier (middle tier: the
    answer schema and state matrix are real weight, and pretending
    otherwise would force dropping states); one delegated listener;
    render-once patch-in-place verified by node-identity assertions
    across the 9.9 matrix; no viewport width query (grep); no
    physical margin/padding/inset property (grep with foundation
    allowlist); no `innerHTML` re-render on echo.

## 17. Conflicts and the side taken

- **C1. Single answer versus answer stack.** The legacy component and
  the batch 1 directive describe one answer; the batch 6 credibility
  directive (multiple roles, superseded answers, conflicting claims)
  is unimplementable with one answer slot. Side taken: `answers`
  array, host-ordered, legacy attributes deleted at the breaking
  release. A one-answer host sends a one-element array.
- **C2. Verified seller treatment versus visual neutrality.** Batch 1
  asks for "verified seller treatment"; batch 6 separates identity
  from correctness. Side taken: treatment means a labelled strip with
  interest and verification scope, same type size and well as every
  other answer, no seal, no elevation, no ordering boost. Prominence
  would launder identity into correctness.
- **C3. Q/A letter badges versus icon plus eyebrow.** Legacy uses
  Latin letter discs, the Q disc in marigold accent. Side taken:
  deleted. Marigold is rationed to stars, Latin initials fail Bangla,
  and a letter is not provenance. `help` disc plus the word
  "Question" carries it.
- **C4. Helpful default 0 and silent +1 versus count contract.**
  Legacy defaults the count to 0 and adds the viewer's vote silently.
  Side taken: both deleted under no-data-defaults; counts are host
  facts with an explicit basis, absent counts render label-only.
- **C5. Optimistic voting versus controlled state.** Optimistic paint
  feels faster; the Phase 1 grammar mandates controlled state and the
  event audit makes vote cancelable. Side taken: controlled, with a
  host-driven pending state preserving label and count. A rejected
  vote was never displayed as cast.
- **C6. Not-helpful count visibility.** Hiding the down count reduces
  brigading surface; batch 6 mandates separate host-controlled counts.
  Side taken: both counts visible, no ratio, no report counts. The
  brigading risk is managed by refusing derived scores, not by hiding
  a fact readers use to spot contested answers.
- **C7. Removed content: vanish versus tombstone.** Vanishing is
  tidier; batch 6 keeps superseded answers accessible and bans seller
  demotion. Side taken: tombstone with remover, date, and reason
  category. A Q&A list whose critical questions silently disappear is
  indistinguishable from one that was censored, so the removal itself
  stays on the record.
- **C8. Absent moderation-state meaning.** No-data-defaults argues
  absent should be unavailable; every host list would then need to
  stamp "published" on every item forever. Side taken: absent means
  published at item level (the host list is the publication act),
  while unknown enum values are unavailable. Recorded for seat 85 /
  audit ratification; the asymmetry is deliberate and narrow.
- **C9. Ask form inside versus boundary.** An embedded ask box is
  convenient; duplicate search, auth, and moderation expectation are
  page-level concerns the item cannot own honestly. Side taken:
  boundary at intent/href (section 8). The item never holds composed
  text.
- **C10. Accepted-answer check.** Marketplaces train users to read a
  check as "correct". Side taken: asker-chosen marker with the words
  "Chosen by the asker", no correctness vocabulary anywhere. The
  asker's satisfaction is a fact; the answer's truth is not the
  component's to certify.
- **C11. Badge foundation token drift.** badges-chips.md names
  `--bz-chip-border` and `--bz-focus`; canonical colour names are
  `--bz-border-strong` and `--bz-focus-inner`/`--bz-focus-ring`.
  Side taken: canonical colour names win per the integration ruling;
  chip geometry (24px S chip, 14px icon, pill) is adopted, token
  names are not.
- **C12. Answer well tint versus flat list.** cards-surfaces gives
  list items elevation 0 and divider separation; answers still need
  grouping inside a row item. Side taken: inset well per answer in
  both surfaces, no shadow, hairline border because the well contains
  controls. Grouping by tone plus boundary, not elevation.

## 18. Open items for later seats

- Seat 85: ratify C8 (absent moderation-state), confirm the middle
  gzip tier for this component, and confirm `brand` strip icon
  (`store` interim) against the final manifest; if a brand key is
  ratified, it replaces `store` for brand only.
- Review-card seat: verified-delivery chip wording and geometry must
  match section 5.2 exactly; helpful-vote contract (basis, separate
  counts, controlled echo) should be identical there, with entity
  identity in the event.
- Seller-card / trust seat: verification-scope clause wording must
  match the seller verification disclosure; no second vocabulary.
- Showcase seat: state presets for the full 9.9 matrix, fictional-data
  disclosure on every demo question, EN/BN and numerals and RTL
  toggles exercised on this item specifically.
- Audit seat 97: confirm C6 (visible not-helpful count) and C7
  (tombstone) against any later moderation research; both are
  judgement calls recorded here, not derived facts.
