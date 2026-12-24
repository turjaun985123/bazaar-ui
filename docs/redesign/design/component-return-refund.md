# BazaarUI redesign — component spec: return terms, return flow, refund summary

Designer seat 69 of 100, Phase 2. This spec proposes three new
components — `bz-return-terms`, `bz-return-flow`, `bz-refund-summary` —
and the contract by which they compose with the existing
`bz-order-timeline` return and refund journeys. Design specification
only: no product code is written or changed by this seat.

Inputs read for this slice:

1. `docs/redesign/research-integration.md`, returns and refunds
   directive (batch 7): three new components `bz-return-terms`,
   `bz-return-flow`, `bz-refund-summary`; tracking extends the
   order-timeline `journey` attribute; warranty is a terms variant,
   never a merged badge; exchange is a resolution branch. A return
   claim renders guarantor plus window plus condition plus cost
   bearer plus remedy; the order-time snapshot governs. Closed
   eligibility vocabulary, host-supplied; absence renders not-stated;
   restrictive cases get equal prominence. COD door inspection is
   distinct from post-delivery return. Initiation is per
   parcel/seller/line, with a closed reason taxonomy with fault
   attribution, proportional evidence, and a review-step contract
   summary. Handover is pickup versus drop-off with a cost matrix;
   unavailable options stay visible with a reason and are never
   defaulted free. Inspection states carry rejection reason,
   evidence, a deduction ledger, an appeal deadline, and overdue
   escalation. Refund destination is the original method by default;
   COD refunds go to mobile banking or bank with name verification;
   store credit is opt-in only with expiry; split payments produce a
   two-destination ledger. Three refund clocks are absolute with a
   named start trigger and no default durations. Partial-return
   arithmetic is itemised, including coupon recalculation and EMI
   lender routing. Footer banned claims are deleted; the validator
   grep-bans "easy returns" and unqualified "secure payments". Also
   binding from earlier batches: trust law (claim = guarantor +
   scope + limit + remedy or it does not render; one trust badge per
   entity; banned unqualified claims; no demo trust defaults); COD
   trust (risk-tiered advance, split amounts lead copy, inspection
   rights stated exactly, refund terms attached to any advance);
   mobile banking (PIN never on a merchant page, fee before handoff,
   pending-unknown primary action is check status, refund journeys
   distinct, generic icons only); taka (integer poisha, lakh
   grouping en-IN/bn-BD never en-BD, symbol prefix no space, whole
   taka no decimals else two, no compact money); honesty rules (no
   invented deadlines, prices, ETAs or stock; specific actionable
   errors; disabled options visible with reasons; urgency
   proportional and factual); API grammar (no data defaults,
   controlled state, integer poisha, closed attribute types, identity
   echoed in events, literal `bz-entity-verb` event names, no-op
   suppression, cancelable only where the host may veto); icon
   contract (icon keys only, never raw SVG or emoji, meaning always
   paired with text); touch targets at least 44px, form field text at
   least 16px; no full innerHTML re-render where focus, scroll, or
   live regions exist; localisation (every string
   attribute-overridable, Bangla and bn-BD numerals must not break
   layout, RTL flips directional icons); modal discipline (focus
   trap including slotted content, focus return, inert background,
   Esc, safe-area, 100dvh, overscroll containment).
2. `docs/redesign/design-integration.md` batches 1–5: canonical
   colour token names win (colour-light.md and colour-dark-cvd.md are
   the canonical values; this file names tokens only and no hex here
   is normative); spacing/layout container thresholds; radius/shadow
   scales; typography (Bangla faces appended always, weights 400–700
   only, Latin numerals for price/OTP/phone/IDs, Bengali for prose
   counts/dates); motion duration tokens 0/120/180/240/300ms with
   reduced-motion end-state parity; focus double ring 2px inner plus
   3px outer; buttons six variants, sizes 44/48/52/56, pending
   preserves label/width/amount; inputs replicated field pattern;
   badges/chips shape-before-colour and 44px hit layers; cards and
   surfaces five tiers, list items elevation 0; icon geometry 24
   viewBox, 1.8 stroke, round caps/joins, `currentColor`,
   `aria-hidden`; batch 2 rulings R1–R5 (cart flips in RTL; error
   glyph is `error-cross` octagon outline only; `close` is canonical,
   `x` is removed; category count 21; `promo-`/`trust-` namespace
   accepted); batch 5 money honesty (pending never Free or zero,
   incomplete total never labelled Total, COD split leads with
   due-on-delivery, per-parcel ledgers never aggregated, host totals
   verified to the poisha with figures suppressed on mismatch, fee
   before handoff, PIN never on merchant page, pending-unknown
   primary action check-status only).
3. Sibling `component-order-timeline.md` sections 2.3, 2.4, 6.3,
   6.4: return and refund are separate spines, never merged into the
   delivery spine. Return spine fixed order: `return-requested`,
   `return-approved`, `return-handed-over`, `return-received`,
   `return-inspected`, `return-closed`; icons `return-arrow`,
   `check-disc`, `box`, `package-check`, `eye`, `check-disc-fill`;
   rejection is the exception status `return-rejected`. Refund spine
   fixed order: `refund-approved`, `refund-sent`, `refund-received`;
   icons `refund-arrow`, `refund-arrow`, `check-disc-fill`;
   `refund-pending` is the pre-approval state and `refund-failed` is
   an exception. Door inspection closed enum `inspect-before-pay` /
   `inspect-after-pay` / `no-inspection` / `unknown`, absent renders
   no claim, and door inspection is never conflated with
   post-delivery return rights. Refund money line carries amount,
   host-masked destination label, closed clock trigger
   (`cancellation`, `return-received`, `return-inspected`,
   `dispute-decision`) with absolute date, and host-supplied
   expected-by date; no expected-by renders "Expected date not yet
   confirmed", never a computed duration; a refund amount is never
   netted against a COD due. Timestamps render absolute in
   Asia/Dhaka; host `now` gates every gloss, overdue, and stale
   derivation; the component reads no device clock for any claim.
4. Sibling `promo-illustration.md` sections 2, 6.2, 10:
   `trust-returns` is a trust spot, viewBox `0 0 120 90`, rendered
   72–120px wide, always beside a structured claim in text. The spot
   illustrates the topic and never states the promise: no shield, no
   checkmark badge, no padlock, no stars in the art. The return arc
   is calm, drawn once, never animated, never a circular refresh
   glyph; its direction is fixed in RTL (physical-rotation
   precedent), unlike the `return-arrow` icon which flips. Return
   window, condition, and refund route are text; the arc promises
   none of them. A claim with no structured terms gets no spot.
   Spots never appear without text, never as a badge wall, never
   repeat the same key twice on a page, at most three spots in one
   strip. Unknown illustration key renders no art and reserves no
   space.

Where this spec names a colour it names a token only. Where it names
a glyph it names an icon key only, from the delivered registry:
`return-arrow`, `refund-arrow`, `box`, `package-check`, `check`,
`check-disc`, `check-disc-fill`, `warning-triangle`, `error-cross`,
`info-circle`, `clock`, `calendar`, `eye`, `camera`, `upload`,
`trash`, `close`, `chevron-down`, `chevron-left`, `chevron-right`,
`copy`, `receipt`, `cash-note`, `coins`, `pay-cod`,
`pay-mobile-banking`, `pay-bank-transfer`, `pay-card`, `pay-wallet`,
`pay-emi`, `shield-check`, `truck`, `location`, `phone`, `chat`,
`help`, `edit`, `external`, `lock`, `generic`. No new icon key is
proposed by this seat; if a future need appears it goes through the
manifest, not a local path. The one illustration key in scope is
`trust-returns`.

---

## 0. The honesty law (central, non-negotiable)

Returns and refunds are where a marketplace holds the buyer's money
and the buyer's goods at the same time, and where copy is most
tempted to soften both facts. "Easy returns", "hassle-free refund",
"money back guaranteed" — each is a claim with no guarantor, no
window, no condition, no cost, and no remedy, and each is therefore
unrenderable in this design. The three components exist to make the
honest version the only representable version:

1. **A return claim is five facts or it is nothing.** Guarantor,
   window, condition, cost bearer, and remedy render together in one
   visual block, at the same prominence, or the claim does not
   render. A window without a cost bearer ("7-day returns" that
   silently charges the buyer courier fare) is a partial claim and
   is treated exactly like a missing claim: the component renders
   the not-stated state (section 3.6), never the flattering half.
2. **Restrictive facts get equal prominence.** "Final sale", "hygiene
   items cannot be returned once opened", "buyer pays return
   courier" render at the same size, weight, and contrast as
   favourable facts, in the same block, never behind a disclosure,
   never in muted text, never below a fold the favourable claim
   sits above. The disclosure trigger may hide detail; it may never
   hide a restriction that qualifies a visible claim.
3. **The order-time snapshot governs.** Terms shown after purchase
   are the terms recorded at order time for that parcel, with their
   recorded-at date. If current policy differs, both render, the
   snapshot labelled as governing. A host that supplies only current
   policy for a placed order is in breach; the component renders
   what it is given but labels its provenance (section 3.4) so the
   substitution is visible, never silent.
4. **No invented clock.** Every refund expectation is an absolute
   Asia/Dhaka date supplied by the host, tied to a named start
   trigger that has actually occurred. No default durations, no
   "within 3–5 working days" computed by the component, no
   business-day arithmetic, no countdown. Absence renders "Expected
   date not yet confirmed" (section 6.3).
5. **Money is itemised to the poisha and verified.** Every refund
   figure is integer poisha, host-supplied, and cross-checked
   against its ledger lines. On mismatch all figures in that ledger
   are suppressed and an error state renders (section 6.6), following
   the price-summary and order-timeline suppression rule: wrong
   money shown confidently is worse than money withheld with a
   reason. The component performs no other arithmetic: no fee
   derivation, no percent, no remainder invention, no conversion.
6. **Destination is explicit before consent.** Where money will go —
   original method, a named mobile-banking account, a bank account,
   store credit with expiry, an EMI lender — renders before the
   buyer confirms a return, not after inspection. Store credit is
   never the silent default; it is an opt-in the buyer chooses with
   its expiry and restrictions beside the choice.
7. **COD is a first-class refund path, not an afterthought.** A COD
   buyer has no original method to refund to. The design states this
   plainly, collects a payout destination with name verification,
   states who bears any payout fee, and never implies the rider will
   bring cash back unless the host records that as the actual
   method (section 6.5).
8. **Inspection is a decision with evidence and an appeal, not a
   verdict from nowhere.** Accepted, partially accepted with a
   deduction ledger, and rejected outcomes each carry reason,
   evidence, amounts, and a dated appeal route. Overdue inspection
   escalates visibly; it never silently extends.
9. **Fault decides cost, and fault is stated.** Who pays return
   courier, who bears a deduction, and who absorbs a payout fee
   follow the reason's fault attribution (section 4.3). The buyer
   sees the attribution before handover, and may dispute it in the
   review step; the component never re-attributes silently after
   submission.
10. **Nothing here is a badge.** No component in this spec renders a
    trust badge, a shield without its sentence, or a check seal for
    a policy. `shield-check` may appear only adjacent to the full
    five-fact claim it illustrates, and `trust-returns` art only
    beside structured terms (section 1.3). Warranty is a separate
    terms variant with its own guarantor and window, never merged
    into a returns badge (section 3.7).

Banned copy, validator-enforced in components and fixtures (section
16): "easy returns", "hassle-free", "no questions asked" (unless the
host's structured condition literally is unconditional, in which case
the condition field says so in words — the slogan still does not
render), "money-back guarantee" without the five facts in the same
block, "instant refund" unless the host supplies a same-instant
settlement fact, "secure payments" unqualified, "refund in progress"
without a clock state, "processing" as a status word without a named
stage and date, "as soon as possible", "shortly", "soon" as a date
substitute, and any percent-complete or progress fraction for a
refund.

---

## 1. Purpose, placement, and division of labour

### 1.1 Three components, three jobs

| Component | Job | Question it answers |
|---|---|---|
| `bz-return-terms` | Presentational claim | "If this goes wrong, who promises what, by when, in what condition, at whose cost, with what remedy?" |
| `bz-return-flow` | Controlled multi-step initiation | "Start a return for this parcel/line: why, what evidence, which remedy, how does it travel back, what will it cost me, where will money go?" |
| `bz-refund-summary` | Presentational money ledger plus clocks | "How much is coming back, itemised how, to where, started when, expected by when, and what if it is late or failed?" |

The split is deliberate. Terms must render in places where no flow
exists (product page, buy box, footer assurance list, checkout
advance notice). The flow must never invent terms; it consumes the
same structured terms record the terms component renders, so what
the buyer read before buying is what the flow enforces after. The
refund summary must render where no return exists (cancelled prepaid
order, COD advance on a failed delivery, dispute decision), so it
cannot be a step inside the flow.

### 1.2 Permitted and banned surfaces

- `bz-return-terms` variant `compact`: product detail buy box,
  seller card returns row, compare-table offers row, cart line item
  (only where terms differ per line), checkout COD-advance notice.
  Variant `full`: product detail returns section, order detail
  (snapshot form), help/policy page composition, return-flow review
  step (embedded, readonly). Variant `assurance`: footer trust
  strip and assurance list, beside `trust-returns` art.
- `bz-return-flow`: order detail and guest tracking result (after
  identity proof per order-tracking research; guest initiation
  requires the same proof as guest lookup plus OTP step-up where
  the host requires it — the component renders the gate state, the
  host owns the proof), delivered-parcel card action, seller-side
  read-only mirror is banned (sellers see host tooling, not the
  buyer flow with buttons disabled).
- `bz-refund-summary`: order detail under the refund timeline
  instance, cancellation confirmation, return detail, wallet/
  payments page composition (one instance per refund), dispute
  outcome page. Not permitted: checkout (no refund exists yet; the
  advance-refund terms there are `bz-return-terms` full variant
  scoped to the advance), marketing surfaces, order-list rows (use
  the status chip plus one money line; a ledger per row is badge
  soup at list scale).

### 1.3 Composition with siblings

- Order detail stack for a returned parcel, in DOM order: parcel
  header, `bz-order-timeline` journey `delivery` (terminal),
  `bz-return-terms` variant `full` snapshot form,
  `bz-order-timeline` journey `return`, inspection outcome block
  (section 5, rendered by `bz-refund-summary` when a deduction or
  rejection exists, otherwise by the return timeline's event
  history), `bz-order-timeline` journey `refund`,
  `bz-refund-summary`. Each instance is independently controlled;
  none borrows another's state. The timeline owns stage truth; this
  spec owns claim, initiation, and money truth. Where both state a
  refund amount or expected date, the host supplies identical
  values; a fixture asserts they cannot drift in showcase data, and
  the validator flags host data where timeline
  `refund-pending-poisha` and summary `total-poisha` disagree for
  the same entity (section 16).
- Footer assurance strip: at most three claims, one per spot,
  `trust-returns` beside one `bz-return-terms` assurance variant.
  The art is 72–120px wide, `aria-hidden`, never focusable, never
  the link. If terms data is absent or partial, neither art nor
  claim renders — an empty strip slot, not a placeholder shield.
- Buy box: compact terms sit directly under the delivery-promise
  line and above the COD split line, in that reading order, so
  window/cost/remedy are read before money-at-door. One trust claim
  per entity: if the buy box already carries a marketplace
  guarantee claim, the returns claim is that claim's structured
  form, not a second badge beside it.
- `bz-payment-picker` detail: refund destination wording for the
  selected method ("Refunds go back to this mobile banking
  account") is host copy composed beside the picker, sourced from
  the same destination vocabulary as section 6.4; the picker itself
  gains no returns claim.

### 1.4 One instance, one scope

`bz-return-terms` identity is `entity-id` (product, seller, parcel,
or order scope as declared by `scope`) plus `kind`. `bz-return-flow`
identity is `entity-id` (the return case, or the parcel/line before
a case exists) plus the host-supplied line set. `bz-refund-summary`
identity is `entity-id` (the refund). Two parcels from one order are
two flows and potentially two refunds; there is no order-level
aggregate mode, no pooling of ledgers across sellers, and no
netting of one parcel's refund against another parcel's COD due.
Initiation granularity is per parcel, per seller, per line as the
host's data declares (section 4.2); the component never merges lines
from different sellers into one case because the guarantor, cost
bearer, and inspection destination may differ per seller.

---

## 2. The claim model (shared by all three components)

### 2.1 The five facts

A return claim record is host-supplied structured data. Every field
is required for the claim to render as a claim; the absence rules
are in section 3.6.

| Fact | Field(s) | Closed or host text | Rendering rule |
|---|---|---|---|
| Guarantor | `guarantor-kind` (`marketplace`, `seller`, `brand`), `guarantor-name` (host text, escaped) | Closed kind, host name | Named in words: "Guaranteed by [name]" for marketplace/brand, "Seller [name] accepts returns" for seller. Kind word and name both render; a logo or avatar never substitutes. |
| Window | `window-days` (int 0–365) or `window-kind` (`no-returns`, `door-only`, `until-date`), `window-starts` (`delivery`, `order`, `dispatch`), optional `window-ends-at` (calendar date, snapshot form) | Closed | "Within 7 days of delivery" as words plus numeral; snapshot form adds the absolute last date: "Last day to request: Thu 1 Jan 2026". `no-returns` and `door-only` are restrictive facts at equal prominence, never softened to "see policy". |
| Condition | `condition-kind` (closed, section 2.2), optional `condition-note` (host text, max 280 chars) | Closed kind, capped note | Condition word renders in the claim block. The note may add specifics; it may not contradict or quietly narrow the kind — host breach, validator fixture covers a note containing a second window or fee. |
| Cost bearer | `cost-bearer` (`guarantor`, `seller`, `buyer`, `fault-based`, `shared`), optional `cost-amount-poisha` (money int) or `cost-note` | Closed | "Return courier paid by seller" / "You pay return courier, ৳120" / "Who pays depends on the reason — seller fault: seller pays; change of mind: you pay". `fault-based` must render both branches; rendering only the favourable branch is a partial claim. A buyer-borne cost with no amount and no note is partial: amount unknown must say "amount confirmed before you hand over the parcel", never silence. |
| Remedy | `remedy-kind` (`refund`, `replacement`, `repair`, `exchange`, `buyer-choice`, `store-credit-only`), optional `remedy-note` | Closed | "Refund to your original payment method" / "Replacement, or refund if unavailable" only where host data states the fallback. `store-credit-only` is restrictive, equal prominence, with expiry stated if the host supplies `credit-expiry-days`; absent expiry renders "expiry not stated", never an implied forever. |

Plus provenance fields, required in snapshot form, optional in
pre-purchase form: `terms-version` (string, unlocalised),
`recorded-at` (offset datetime), `policy-url` (allowlisted url) for
the full policy text. The policy link is additional detail; it never
carries a fact the claim block omits.

### 2.2 Condition and eligibility vocabulary (closed)

`condition-kind` values: `unused-with-tags`, `unused`,
`opened-unused`, `defective-only`, `wrong-or-damaged-only`,
`hygiene-sealed`, `perishable-no-return`, `digital-no-return`,
`custom-made-no-return`, `final-sale`, `unconditional`. Each maps to
a default strings-catalog sentence; hosts localise the sentence,
never invent a kind. `unconditional` is the only kind under which
"no questions asked" semantics exist, and even then the rendered
words are the condition sentence ("Any condition, opened or used"),
not the slogan.

Eligibility is a separate host-supplied fact per line at flow time
(section 4.2), not a terms field: terms state the policy, eligibility
states whether this line, today, qualifies. Conflating them lets a
policy claim masquerade as a live entitlement, so the components
keep them in different records with different provenance.

### 2.3 Fault attribution (closed)

Every return reason (section 4.3) carries a fault value:
`seller-fault`, `courier-fault`, `marketplace-fault`,
`buyer-choice`, `product-fault` (defect without a blamed party),
`undetermined`. Fault drives three renderings and nothing else:
cost-bearer branch selection under `fault-based`, deduction
permissibility at inspection (section 5.3), and payout-fee bearer
(section 6.5). The component displays fault in words in the review
step ("Reason: wrong item sent — seller's fault, seller pays return
courier"). It never computes fault from free text; the host maps
reason to fault in data, and `undetermined` renders both cost
branches with "confirmed after inspection" wording, never a guessed
branch.

### 2.4 Door inspection is not a return

COD door inspection (order-timeline section 6.3) is a refusal right
at the threshold: inspect, then pay or refuse, parcel leaves with
the rider, no case is opened, any advance follows the advance-refund
terms. Post-delivery return begins after acceptance and payment.
The components enforce the distinction structurally:

- `bz-return-terms` never renders door-inspection copy, and its
  window always starts at the declared `window-starts` event, never
  "at the door".
- `window-kind="door-only"` means exactly "refusal at the door only;
  no post-delivery return", rendered in those words, and the flow
  for such a parcel renders the ineligible state with that reason
  (section 4.2), not a disabled button with no explanation.
- The flow's first step restates which right is being exercised
  when the parcel was COD: "You accepted and paid for this parcel
  on [date]. This is a post-delivery return." A buyer who refused
  at the door has no delivered parcel and therefore no flow; a host
  that opens a return case for a refused parcel is in breach.

### 2.5 Warranty is a variant, never a merge

`kind="warranty"` on `bz-return-terms` reuses the five-fact anatomy
with warranty semantics: guarantor (brand/seller/marketplace),
window (months rendered as host-supplied `window-days` converted by
the host, or `window-label` host text such as "12 months" — the
component never converts days to months itself), condition
(`defective-only` family), cost bearer (service-centre travel /
courier), remedy (`repair`, `replacement`). Returns and warranty
render as two stacked blocks with separate headings where both
exist; there is no combined "returns and warranty" badge, no shared
icon, and no averaging of windows. A product with warranty but
`no-returns` renders the restrictive returns block first (reading
order: the nearer-term right first), warranty second.

---

## 3. `bz-return-terms` — anatomy, variants, states

### 3.1 Structure and reading order

DOM order is reading order is visual order at every container width.

Full variant:

1. Heading row: `return-arrow` icon 20px plus heading text
   ("Returns" / "Warranty" / host strings key), heading level from
   `heading-level` (mechanical default 3). Restrictive headline
   state (`no-returns`, `final-sale`, `door-only`) replaces the
   heading text with the restriction ("No returns on this item")
   and swaps the icon to `info-circle`; the restriction is the
   heading, not a footnote under a favourable heading.
2. Claim sentence: one whole-template sentence assembled from the
   five facts by the strings catalog with named placeholders
   (`{guarantor}`, `{window}`, `{condition}`, `{cost}`, `{remedy}`),
   never fragment concatenation in code. Example shape: "[Guarantor]
   accepts returns within [window] of delivery, [condition].
   [Cost sentence]. [Remedy sentence]." Minimum 14px, `--bz-text`,
   line-height per typography table (Latin 1.55, Bangla 1.7).
3. Fact rows (full variant only): five rows, label column plus
   value, for scanning and for screen-reader table-like navigation
   (section 10). Rows: Guarantor, Window, Condition, Return cost,
   Remedy. Each row min-block-size 36px, 12px vertical padding,
   hairline `--bz-border` divider between rows, no divider after
   the last. Label 13px/600 `--bz-text-muted`; value 14px/400
   `--bz-text`; restrictive values 14px/600 `--bz-text` (weight,
   never danger colour: a restriction is a fact, not an error).
4. Snapshot provenance line (snapshot form): "Terms recorded at
   order, Tue 23 Dec 2025, 4:42 PM (Asia/Dhaka). Version [terms-
   version]." 13px `--bz-text-muted`, `receipt` icon 16px. Where
   current policy differs and the host supplies both records, a
   second block follows headed "Current policy (does not replace
   your order terms)" with the same five rows at 13px.
5. Policy link row (when `policy-url` supplied): link "Full return
   policy" plus `external` icon 14px where the href leaves the
   host origin; 44px hit layer; link colour `--bz-primary-text`,
   underlined always (never colour-only).
6. Optional slot `terms-note`: host help text under the block,
   escaped by host responsibility, never inside the claim sentence
   or fact rows, never able to remove or qualify a fact.

Compact variant: heading row omitted; one claim sentence at 14px
with `return-arrow` 18px at inline-start, plus a disclosure button
"Return details" (`chevron-down` 16px, 44px hit layer,
`aria-expanded`) revealing the five fact rows in place. The claim
sentence in compact form still carries all five facts; the
disclosure hides only the row repetition, never a fact. If the
sentence cannot fit five facts legibly at the host's container
width, the host uses full variant — truncation of a fact is banned
at every width (section 11).

Assurance variant: `trust-returns` art slot beside heading plus
claim sentence at 14px, fact rows omitted, policy link mandatory
(assurance without a policy destination is a badge). Art rendered
72px wide below container 560px, 96px at 560–899px, 120px at 900px
and above, aspect from viewBox `0 0 120 90` reserved from first
paint, `aria-hidden="true"`, `focusable="false"`. The art column is
fixed-width; text column min-inline-size 0; gap `--bz-space-4`
(16px). In RTL the art sits at inline-start and the arc direction
does not flip (promo-illustration ruling); the `return-arrow` icon
in other variants does flip (icon registry ruling). The two
treatments coexisting is intentional and documented here so an
applier does not "fix" one to match the other (conflict C6).

### 3.2 Geometry (exact)

- Component padding: full variant `--bz-space-4` (16px) inline,
  `--bz-space-4` block; compact `--bz-space-3` (12px) block, 0
  inline when embedded in a card that owns padding (host declares
  via `density="embedded"`, a presentational enum, default
  `standalone`); assurance `--bz-space-4` all sides.
- Surface: standalone full/assurance sit on `--bz-surface` with
  1px `--bz-border`, radius `--bz-radius-md` (12px), elevation 0
  (list/section items never float). Compact embedded has no border
  or radius of its own. Restrictive headline state surface is
  `--bz-surface-muted`, never `--bz-danger-tint` or
  `--bz-warning-tint`: no-returns is policy, not peril.
- Icon sizes: heading 20px, compact sentence 18px, fact-row icons
  none (rows are text; five icons would be badge soup), provenance
  16px, policy external 14px. All icons `aria-hidden`, stroke 1.8,
  `currentColor`; heading icon colour `--bz-primary-text`,
  restrictive heading icon `--bz-text-muted`.
- Fact-row label column: 128px at container 560px and above, 112px
  at 400–559px, stacked label-over-value below 400px with 2px gap.
  Value column min-inline-size 0, wraps, never truncates.
- Claim sentence max-inline-size 68ch; fact rows max-inline-size
  880px (reading shell). Component max-inline-size 100% of
  container; no horizontal scroll at any width 320px and above.
- Disclosure button: min-block-size 44px, padding-inline
  `--bz-space-2` (8px), text 14px/600 `--bz-primary-text`, chevron
  rotates 180 degrees on expand over `--bz-duration-2` (180ms)
  transform only; reduced-motion instant (section 14.3).

### 3.3 What compact may never do

Compact is a layout, not a lesser claim. It may not drop the cost
bearer, shorten the window to a numeral with no start event ("7-day
returns" alone is banned copy), render the remedy as an icon, or
move a restriction into the disclosure. Validator fixtures include
a compact instance for every restrictive kind and assert the
restriction text is present in the initial DOM, not only after
expansion.

### 3.4 Snapshot versus current policy

`form` enum: `offer` (pre-purchase; current policy, provenance
optional), `snapshot` (post-purchase; recorded terms govern,
provenance required), `snapshot-with-current` (both records
supplied, snapshot first and labelled governing). Absent `form` is
unavailable (section 3.6): the component never guesses whether it
is promising or recalling. In snapshot form, `window-ends-at` when
supplied renders the absolute last-request date; when the host
`now` date is past it, the block gains a closed-state line "Return
window ended Thu 1 Jan 2026" with `clock` icon 16px, and the flow
entry point elsewhere renders ineligible with the same date. The
terms block itself never renders a start-return button; action
placement is the host's, so terms can render in contexts where no
action exists.

### 3.5 Advance-refund terms at checkout

Where a COD advance is charged (delivery-charge advance outside
Dhaka per COD-trust research), checkout composes `bz-return-terms`
full variant scoped to the advance: guarantor, refund trigger
(cancellation before dispatch, door refusal, failed delivery),
window for the refund clock stated as the section 6.3 clock form
(named trigger plus host expected-by policy stated as a duration
only where the host states it as policy text — the component
renders host policy text, it does not compute a date from it at
checkout because no trigger has occurred), cost bearer for payout
fees, remedy (refund to mobile banking/bank, section 6.5). An
advance with no adjacent advance-refund terms block is a host
breach the showcase fixture demonstrates as a failing composition,
not a state the component can repair.

### 3.6 States

- **Complete claim:** all five facts present and valid; renders per
  3.1.
- **Not stated:** any fact absent, or whole record absent. Renders
  heading "Returns" plus one sentence: "Return terms not stated
  for this item. Ask the seller before ordering." with
  `info-circle` 18px, `--bz-surface-muted`, and a host-supplied
  ask-seller action slot where the surface supports it. Never a
  favourable default, never a marketplace-typical window, never
  art. On a product page this state is deliberately unflattering;
  that is the incentive working as designed.
- **Partial claim:** some facts present, some absent. Renders the
  not-stated state plus a muted line naming what is missing
  ("Stated: 7-day window. Not stated: who pays return courier,
  remedy.") so the host defect is visible and fixable. The stated
  facts render as information, never as a claim sentence.
- **Restrictive complete:** `no-returns` / `final-sale` /
  `door-only` / `store-credit-only` with all other facts present
  (for no-returns, condition/cost/remedy may be the explicit value
  `not-applicable` in data; absent is still partial). Renders
  complete with restrictive headline treatment.
- **Loading:** skeleton mirroring heading plus two sentence lines
  plus three fact rows, geometry shared with the real component,
  container `aria-busy`, skeleton `aria-hidden`, delay 300–400ms
  before showing, timeout to error state per loading contract.
  Skeleton never shows a window numeral or icon claim.
- **Error (malformed):** unknown enum value, negative window,
  note over cap, naive datetime. Renders error block: "Return
  terms could not be loaded." plus retry action where host
  supplies one; no partial claim. Malformed is visually distinct
  from not-stated (danger frame per error-state research; not-
  stated is neutral muted) because one is a defect and the other
  is an honest absence.
- **Readonly:** identical rendering; the component is always
  readonly. The state exists only as composition vocabulary for
  confirmation surfaces.
- **Offline/stale:** terms are policy, not live data; no stale
  treatment. Snapshot form is historical fact and never expires
  visually except the window-ended line in 3.4.

### 3.7 Warranty variant differences

`kind="warranty"`: heading "Warranty", icon `shield-check` 20px
(allowed here because the full five-fact sentence is adjacent),
window rendered from `window-label` host text when supplied
("12 months from delivery") else the day form; remedy rows name
service route ("Repair at [guarantor] service centre") where host
supplies `service-note`. Claim-sentence template is a separate
strings key; warranty copy never borrows returns wording ("return
within") for a repair right.

---

## 4. `bz-return-flow` — initiation

### 4.1 Shape of the flow

A controlled, host-stepped, single-column flow. The host owns the
step (`step` attribute, closed enum below), the data, and every
transition; the component renders the current step, collects intent
through events, and never advances itself. This matches the Phase 1
controlled contract and lets the host interleave identity proof,
seller-chat offers, or fraud checks between steps without the
component lying about progress.

Steps, fixed order, host may not reorder or insert:

| # | Step key | Purpose |
|---|---|---|
| 1 | `eligibility` | Which lines may be returned, until when, which may not and why |
| 2 | `reason` | Closed reason taxonomy with fault attribution, per line or per case as data declares |
| 3 | `evidence` | Proportional evidence: photos, description, serial/IMEI where relevant |
| 4 | `resolution` | Remedy branch: refund, replacement, exchange variant choice, repair |
| 5 | `handover` | Pickup versus drop-off, cost matrix, address/slot or drop point |
| 6 | `destination` | Refund destination confirmation (skipped by host only where remedy is non-money and no advance exists; the step key remains, host jumps it explicitly) |
| 7 | `review` | Contract summary: every commitment in one block, then submit |
| 8 | `submitted` | Case created fact: case ID, what happens next with dates, timeline handoff |

Progress indication: step list as text ("Step 3 of 7 — Evidence")
plus a segmented bar of 7 segments, filled segments `--bz-primary`,
unfilled `--bz-border`, each segment 4px block-size, 4px gap,
`aria-hidden` (the text carries the fact). No percent, no animated
fill, no checkmarks for steps the host has not confirmed complete.
Back navigation is a ghost button with `chevron-left` (flips in
RTL) plus the word "Back"; forward is the primary button naming the
next step ("Continue to evidence"), never a bare "Next" where the
destination can be named. Exit is a `close` icon button 44px with
accessible name "Close return request"; closing mid-flow fires a
cancelable intent (section 13) so the host may offer save-draft,
and unsaved evidence loss is stated in the host's confirm, never
silent.

The flow renders inline in the order-detail page by default; host
may compose it in a sheet/dialog using the modal discipline
(focus trap, inert background, Esc, safe-area, 100dvh) from the
foundation specs. The component itself is not a dialog and renders
no scrim.

### 4.2 Step 1 — eligibility

Input: `lines` array; each line: `line-id`, `name` (host text),
`variant-label`, `quantity-purchased`, `quantity-returnable`,
`unit-price-poisha`, `eligibility` (closed: `eligible`,
`window-ended`, `final-sale`, `hygiene-opened`, `perishable`,
`digital`, `custom-made`, `already-returned`, `warranty-only`,
`door-only`, `not-delivered`, `unknown`), optional
`eligible-until` (calendar date), optional `eligibility-note`.

Rendering: one row per line, min-block-size 64px, thumbnail slot
56px square radius `--bz-radius-sm` (host image or `prod-`
illustration key; no-photo art where neither), name 15px/600,
variant 13px muted, unit price tabular 14px, quantity stepper
(replicated quantity-stepper pattern, 44px targets, max =
`quantity-returnable`, limit hint naming the bound) for eligible
lines, checkbox-equivalent selection via the stepper reaching zero
meaning not included — no separate checkbox, one control per line.
Ineligible lines render in place, full opacity text (never greyed
into invisibility), with the reason sentence and `info-circle`
16px: "Return window ended Thu 1 Jan 2026", "Final sale — no
returns on this item", "Hygiene item opened — cannot be returned",
"Warranty only — repair or replacement under warranty" with a host
link where supplied. `unknown` eligibility renders "Eligibility
not confirmed — contact support" and blocks selection; unknown
never defaults eligible. Header line states the governing snapshot
window with absolute last date where supplied. Selecting zero
lines disables Continue with the reason as visible text under the
button row ("Select at least one item to continue"), button
`aria-disabled` pattern per buttons spec, focusable, reason
described-by.

Partial-quantity returns are normal: returning 1 of 3 units is a
first-class selection, and every later amount (refund estimate,
coupon recalculation) is computed by the host for the selected
quantities and itemised in review. The component never assumes
whole-line return.

### 4.3 Step 2 — reason taxonomy (closed, fault-attributed)

Reason keys, closed set, each with host-mapped fault (defaults
below are the strings-catalog pairing; host data carries the fault
explicitly per section 2.3):

| Reason key | Buyer-facing label shape | Typical fault |
|---|---|---|
| `wrong-item` | Wrong item sent | `seller-fault` |
| `wrong-variant` | Wrong size/colour sent | `seller-fault` |
| `damaged-in-transit` | Arrived damaged | `courier-fault` |
| `defective` | Does not work / faulty | `product-fault` |
| `not-as-described` | Not as described | `seller-fault` |
| `missing-parts` | Parts or accessories missing | `seller-fault` |
| `counterfeit-suspected` | Suspect not genuine | `undetermined` |
| `size-fit` | Size or fit not right | `buyer-choice` |
| `changed-mind` | Changed my mind | `buyer-choice` |
| `ordered-by-mistake` | Ordered by mistake | `buyer-choice` |
| `better-price` | Found a better price | `buyer-choice` |
| `late-delivery` | Arrived too late to use | `undetermined` |
| `other` | Something else | `undetermined` |

Rendering: radio group, one option per row, min-block-size 52px,
custom-drawn radio over native input per inputs spec, label 15px,
fault consequence sub-line 13px muted where the terms are
`fault-based` ("Seller pays return courier for this reason" /
"You pay return courier for this reason" with amount where known).
The consequence line is part of the option's accessible name
description, so cost is known before selection, not revealed at
handover. Reasons the host does not offer for this parcel (for
example `changed-mind` under `defective-only` terms) render
disabled with reason ("Not covered by this item's return terms"),
never hidden: hiding teaches the buyer the option does not exist
anywhere; disabling with reason teaches the terms. `other` requires
the description field in step 3. Per-line reasons: where lines have
different reasons, host sets `reason-scope="per-line"` and the step
renders one group per selected line with the line name as group
legend; default `per-case` is one group. No default reason is
pre-selected, ever.

### 4.4 Step 3 — evidence, proportional

Evidence requirements are host-declared per reason in data
(`evidence` record: `photos` enum `required`/`optional`/`none`,
`photo-min`/`photo-max` ints, `description` enum, `serial`
boolean, `video` enum). Proportionality law: `changed-mind` and
`size-fit` require no photos by default design; `damaged-in-transit`,
`wrong-item`, `counterfeit-suspected` may require photos; the
component renders what the host declares but the showcase fixture
demonstrates the proportional matrix, and a host requiring photos
for changed-mind is flagged in the composition guidance as friction
without fraud value. The component states why evidence is asked in
one sentence per requirement ("Photos help the seller confirm
damage before pickup, so pickup is not refused at your door").

Photo upload: dropzone/button 48px min-block-size, `camera` icon
20px plus "Add photos" label, accept hint text ("JPG or PNG, up to
[host max] photos"), thumbnails 72px square radius
`--bz-radius-sm`, each with remove button 44px hit layer, `trash`
icon, accessible name "Remove photo 2 of 3". Upload states per
photo: uploading (determinate only with real numerator/denominator,
else spinner-arc plus "Uploading"), failed (error-cross, reason,
retry button), done (check-disc-fill small overlay plus word in
accessible name). The component emits file intents; the host owns
upload, storage, and virus scanning, and confirms by updating data.
No photo is ever required to be taken inside the component; camera
capture is a host/native affordance. Description textarea: 16px
text, min-block-size 96px, character count where host caps it,
label plus hint, error summary pattern on submit attempt. Serial/
IMEI field where declared: mono font, Latin digits, bidi-isolated,
hint stating where to find it. Evidence privacy line, always:
"Photos are shared with the seller and marketplace for this return
only." — host strings key, rendered 13px muted with `lock` 14px.

### 4.5 Step 4 — resolution branch

Options from terms `remedy-kind` intersected with host availability
data; each option a selectable card row min-block-size 64px,
padding `--bz-space-4`, border `--bz-border`, selected state inset
ring `--bz-primary` 2px plus check badge plus weight (never colour
only, never elevation):

- `refund`: amount estimate line where host supplies it ("Estimated
  refund ৳1,850 — final amount confirmed after inspection", estimate
  labelled estimate, itemisation deferred to review), destination
  preview ("To mobile banking account ending 4567" or "You will
  confirm where the refund goes in a later step" for COD without a
  saved destination).
- `replacement`: same item/variant, stock fact where host supplies
  it ("In stock" exact or "Stock not confirmed — if unavailable,
  refund instead" only where that fallback is host policy).
- `exchange`: variant picker composition (replicated variant-picker
  pattern) for size/colour exchange; price difference line itemised
  both directions: buyer pays difference (amount, payment route) or
  difference refunded (amount, destination); equal-price exchange
  states "No price difference". Exchange is a resolution branch of
  the return case, never a separate order silently created.
- `repair`: warranty-route card with service note and timeline
  expectation as host text with absolute dates where supplied.
- `store-credit`: only where terms allow and buyer opts in;
  card states amount, expiry date absolute where host supplies
  `credit-expiry-date`, restrictions ("Usable on marketplace items
  only" host text), and the foregone alternative ("Or refund to
  mobile banking" remains visible). Pre-selected store credit is
  banned; default selection is no selection, and where a default is
  unavoidable for host flow reasons it is the money refund, never
  credit.

Unavailable remedies render disabled with reason ("Replacement
unavailable — item out of stock"), never removed.

### 4.6 Step 5 — handover: pickup versus drop-off, cost matrix

Two option cards, both always rendered where the host offers the
method in principle; unavailable renders disabled with reason:

- `pickup`: `truck` icon 20px (flips in RTL), "Courier pickup from
  your address", address summary (host text, masked where guest),
  date/slot choices as radio chips 44px where host supplies slots
  (absolute dates, host slot labels, never derived), cost line.
- `drop-off`: `location` icon 20px, "Drop off at a courier point",
  nearest point name/address/distance/hours where host supplies
  them (distance exact host fact, never computed by component),
  cost line, drop code/QR affordance note where host supplies it
  (code rendered mono, copy action, after submission only).

Cost matrix, rendered as a small table in this step and repeated
in review: rows are methods, columns are "You pay", "Seller/
guarantor pays", "Deducted from refund". Every cell is an amount in
poisha formatting or the word "Free" only where host data states
zero cost to that party, or "Not offered". Never defaulted free:
absent cost data renders "Cost confirmed before handover" and
blocks submit until host supplies figures or the buyer explicitly
acknowledges the unknown via a checkbox whose label states the
unknown ("I understand return courier cost is not yet confirmed").
That acknowledgement path exists so a host data gap cannot trap a
buyer inside a window deadline; it is logged in the submit payload
as `costAcknowledgedUnknown: true`. Packaging instruction line
where host supplies it ("Pack in original box if you have it;
courier brings a bag otherwise" host text) and a handover receipt
promise: "The rider gives you a receipt code at pickup — keep it
until your refund arrives." Receipt code capture after handover
belongs to the return timeline event (`return-handed-over` with
source), and the flow's submitted step restates it.

### 4.7 Step 6 — destination confirmation

Renders the section 6.4 destination record for confirmation or
selection: original-method summary (masked), or COD destination
form (section 6.5), or split-payment two-destination summary.
Changing destination away from original method, where host allows
it, requires the same name-verification as COD payout and states
any fee and any clock change before confirmation. PIN entry never
renders in this component for any destination; mobile-banking
verification is account-number plus account-name check, or a host
redirect to the provider, never a PIN field on a merchant surface.

### 4.8 Step 7 — review: the contract summary

One block, headed "Check before you submit", containing in order:
items and quantities with unit prices; reason plus fault sentence;
evidence summary (photo count, description present); resolution;
handover method, date/slot or drop point, cost matrix rows that
apply; refund estimate itemisation (section 6.2 ledger in estimate
form, labelled estimate, every deduction that could apply named
with its condition: "If inspection finds the item used, up to
[host amount or percent-as-host-text] may be deducted — you will
see the deduction and can appeal before it is final"); destination;
clocks preview ("Inspection expected by [absolute date where host
supplies]; refund clock starts at inspection"); terms snapshot
reference (version, recorded date, policy link); appeal right
sentence. Submit button label carries the commitment: "Submit
return request" plus, where buyer pays a known cost, the amount
("Submit — you pay ৳120 courier"). Pending state preserves label
and width, locks duplicates, keeps focus. Submit is attemptable
when invalid: activating it surfaces the error summary (focus to
summary, identical wording links to fields, per error-state
research) rather than a dead disabled button with no explanation;
the one exception is zero-lines selection in step 1, which is a
navigation state, not a validation failure.

### 4.9 Step 8 — submitted, and failure states

Submitted: `check-disc-fill` 24px plus heading "Return request
submitted", case ID mono with copy action, absolute next-step
dates as host supplies them (pickup date, inspection expected-by,
clock explanation), link/action to return tracking (host href),
support contact action. The component does not claim approval:
"submitted" and "approved" are different facts; approval arrives
as timeline status `return-approved` or exception
`return-rejected` with reason and appeal route, rendered by the
timeline plus section 5 outcome block. Submit failure: error
summary at top of review step, all input preserved, money state
sentence where any payment was involved ("No payment was taken"),
retry primary. Duplicate-case state: host data declares an open
case for the line; flow renders that case's summary and tracking
action instead of a fresh form, never a second silent case.
Window-expired-mid-flow: host data flips eligibility; flow renders
the expired fact with the date and support action, preserving
entered evidence summary for a dispute. Loading, empty (no lines),
unavailable (no terms record), malformed, offline (queued submit
is banned for returns: submission requires server confirmation;
offline renders "You are offline — your entries are kept on this
device; submit when reconnected" only where host actually persists
draft, else states entries may be lost), and readonly (host
support view) states follow section 9.

---

## 5. Inspection outcomes

Inspection happens after `return-received`, decided by the party
the host data names (`inspector-kind`: `seller`, `marketplace`,
`service-centre`), expected by a host-supplied absolute date
(`inspection-expected-by`). The outcome block renders inside
`bz-refund-summary` when money moves, and standalone via the same
markup contract where remedy is replacement/repair (host composes
`bz-refund-summary` with `kind="inspection"` and no ledger; the
block is one pattern, not two implementations).

### 5.1 Pending and overdue

Pending: `eye` icon 20px, "Inspection pending — received Tue 30
Dec 2025, 11:20 AM. Decision expected by Thu 1 Jan 2026." Overdue
(host `now` date past expected-by, no outcome): warning tone pair
(`--bz-warning-tint` surface, `--bz-warning-text`), `clock` icon,
"Inspection is later than expected — was expected by Thu 1 Jan
2026." plus escalation action (host-supplied: contact support /
escalate) and the host's escalation consequence where stated
("If no decision by Sun 4 Jan 2026, the marketplace decides" host
text with absolute date). Overdue never auto-approves in the
component; auto-approval is a host policy fact that arrives as an
outcome record with source `system` and its reason stated.

### 5.2 Accepted

`check-disc-fill`, "Inspection passed — refund approved" (or
replacement/repair wording by remedy), decision date absolute,
inspector named by kind and name where host supplies it, link into
the refund ledger below. No deduction lines; the absence of
deductions is stated ("No deductions") where a deduction was
previewed in review, so the buyer sees the feared outcome did not
happen.

### 5.3 Partially accepted — deduction ledger

Heading "Inspection complete — partial refund", warning-neutral
treatment (not danger: a deduction is a dispute-able decision, not
an error). Deduction ledger rows, each: label (closed kind:
`used-condition`, `missing-accessory`, `damaged-by-buyer`,
`packaging-missing`, `hygiene-opened`, `serial-mismatch`,
`other` with host note), amount poisha, evidence link/action where
host supplies inspection photos (thumbnail strip 56px, host hrefs,
alt text host-supplied, never decorative where they are the
evidence), and the terms clause reference where host supplies it.
Fault gate: deductions are impermissible in rendering where fault
is `seller-fault`/`courier-fault`/`marketplace-fault` and the
deduction kind is condition-based — host data asserting both
renders the malformed/error state for the ledger (figures
suppressed) because the combination is a policy contradiction the
buyer must not be asked to absorb quietly. Appeal block mandatory
with any deduction: appeal deadline absolute date, appeal action
(host href or event), what appeal can change ("Appeal can remove
or reduce deductions; the undisputed amount is refunded now and
does not wait for appeal" where host policy states it — the
undisputed-amount sentence is required host data, its absence
renders "Whether the undisputed amount is paid during appeal is
not stated"). Item disposition where deduction applies: "Item
kept by seller" / "Item will be returned to you" host fact, with
cost bearer for re-delivery.

### 5.4 Rejected

`error-cross` outline (never filled, per batch 2 ruling R3),
heading "Return rejected", reason sentence from closed vocabulary
(`outside-window`, `condition-not-met`, `wrong-item-returned`,
`serial-mismatch`, `hygiene-opened`, `no-fault-found` for defect
claims, `other` with host note), evidence strip as in 5.3,
decision date and inspector, item disposition with re-delivery
cost bearer and date where host supplies them, appeal deadline
and action, support action. Rejection never renders as a return
to the delivery journey; the return timeline shows
`return-rejected` exception and this block carries the substance.
Money line: any advance or prepaid amount state stated explicitly
("Your ৳120 delivery advance is not refunded because…" host reason
or "Advance refund state not stated"), never silence about money
already held.

### 5.5 Appeal states

Appeal filed (date, reference ID mono), appeal pending with
expected-by absolute date, appeal decided (upheld / overturned /
partially overturned with revised ledger; original ledger remains
visible struck-through-plus-word "superseded", never deleted, so
the buyer can audit what changed). Appeal actions are host events;
the component renders state and intent only.

---

## 6. `bz-refund-summary` — ledger, destinations, clocks

### 6.1 Structure and reading order

1. Heading row: `refund-arrow` 20px (flips in RTL) plus heading
   ("Refund" / "Refund estimate" / "Advance refund", strings keys)
   plus status chip (S chip geometry, one chip per refund, closed
   vocabulary section 7).
2. Hero line: total amount 24px/700 `--bz-text` tabular (20px below
   container 400px), label above it 13px muted naming the total's
   basis ("Refund total", "Estimated refund total — confirmed
   after inspection", "Refund sent", "Refund received"). An
   incomplete or estimate total is never labelled bare "Total"
   (batch 5 law). Where total is not yet known, hero renders "Amount
   not yet confirmed" with `info-circle`, no figure, no ৳0.
3. Destination block (section 6.4): where the money goes, masked,
   verification state, fee bearer.
4. Clock block (section 6.3): three clocks, each named trigger,
   start date or not-started state, expected-by absolute date or
   not-confirmed, overdue treatment.
5. Ledger (section 6.2): itemised lines, deductions, total row
   verified to the poisha.
6. Inspection outcome block (section 5) where applicable, above
   the ledger when a deduction or rejection explains the figures,
   below the hero in all cases. Reading order when both exist:
   hero, outcome, destination, clocks, ledger. (DOM order is fixed
   as: heading, hero, outcome, destination, clocks, ledger,
   actions; sections below describe content, not DOM order.)
7. Action row: closed action keys host-supplied (`check-status`,
   `contact-support`, `appeal`, `change-destination`,
   `retry-payout`, `view-policy`, `copy-reference`), primary/
   secondary/ghost per buttons spec, 48px primary, 44px others,
   disabled visible with reason. Pending-unknown money state makes
   `check-status` the primary and bans a pay-again or resubmit
   primary (mobile-banking research).

Surface: `--bz-surface`, 1px `--bz-border`, radius
`--bz-radius-md`, padding `--bz-space-4`, elevation 0. Hero amount
always `--bz-text`; sale colour never appears in this component;
success colour appears only as text/icon pair on the received fact,
warning pair only on pending/overdue/failed-attention states,
danger pair only on malformed ledger and failed payout requiring
buyer action. COD-refund destination block surface
`--bz-primary-soft` with `--bz-primary-text` label (COD calm
register), amount still `--bz-text`.

### 6.2 Ledger arithmetic (itemised, verified)

Ledger lines, host-supplied array; closed line kinds:
`item-refund` (per line, name plus quantity), `delivery-fee-refund`,
`delivery-fee-kept`, `cod-advance-refund`, `return-courier-charge`,
`return-courier-covered`, `coupon-recalculation`,
`voucher-reversal`, `deduction` (links to section 5.3 row),
`payout-fee`, `emi-adjustment`, `exchange-difference-refund`,
`exchange-difference-due`, `goodwill` (host-labelled, never used to
hide a deduction), `tax-adjustment`. Each line: label (strings
catalog by kind plus host name where item), signed amount poisha
(sign rendered in a reserved sign column, tabular, Latin digits,
bidi-isolated, accessible name spells "taka" and the direction
word "minus"/"plus" where signed), optional note. Rules:

- Partial return: item lines only for returned quantities; kept
  items do not appear as zero lines. Delivery fee treatment is an
  explicit line either way (refunded or kept with reason note);
  silence about the delivery fee is a partial ledger and renders
  the not-stated line "Delivery fee treatment not stated".
- Coupon recalculation: where returning items drops the kept order
  below a coupon threshold or changes a percent discount, the
  recalculation is its own signed line naming the coupon ("Coupon
  EID10 recalculated on kept items") with was/now discount figures
  in the note where host supplies them. The buyer must be able to
  see that a ৳1,000 item can refund less than ৳1,000 because a
  discount shrank, stated before submission in review (estimate
  form) and after inspection in final form. Voucher reversal
  states whether the voucher is re-issued, expired, or consumed,
  with expiry date where re-issued.
- EMI: refund routes to the lender first where the host declares
  `destination-kind="emi-lender"`; ledger shows `emi-adjustment`
  line and destination block names the lender and the buyer-visible
  consequence host text ("Your loan balance reduces by this
  amount; any amount above the balance goes to your bank account"
  only where host states it). Component never computes instalment
  effects.
- Verification: sum of signed lines must equal `total-poisha` to
  the poisha. Mismatch suppresses every figure in the ledger and
  hero, rendering the error state (section 9) with support action.
  Estimate form verifies identically against `estimate-total-
  poisha`; an estimate that does not add up is still a lie.
- Zero total is a fact only where lines sum to zero with at least
  one line present (for example full deduction); it renders ৳0
  with the explanatory lines, distinct from absent total which
  renders no figure.

Ledger geometry: row min-block-size 36px, label column flexible
min-inline-size 0, amount column min-inline-size 112px
end-aligned, sign column 16px reserved, total row 2px top border
`--bz-border-strong`, total 16px/700. Below container 400px amount
column min-inline-size 96px, label 14px; amounts never truncate,
labels wrap.

### 6.3 The three refund clocks

A refund is three waits owned by three different parties, and
collapsing them into one "processing" is how buyers are misled.
Each clock renders as its own row: clock name, start trigger with
absolute date or not-started, expected-by absolute date or
not-confirmed, state word, owner word.

| Clock | Owner | Start trigger (closed) | Ends when |
|---|---|---|---|
| 1. Decision clock | Guarantor/seller | `return-received`, `cancellation`, `dispute-opened`, `door-refusal` | Refund approved or rejected with reason |
| 2. Dispatch clock | Marketplace/guarantor | `refund-approved` | Refund sent to provider/bank/lender, with reference |
| 3. Settlement clock | Provider/bank | `refund-sent` | Money visible to buyer, or provider failure reported |

Row copy shape: "Decision — started at return inspection, Tue 30
Dec 2025. Expected by Thu 1 Jan 2026." / "Dispatch — not started.
Starts when the refund is approved." / "Settlement — sent Sun 4
Jan 2026 to mobile banking. Expected by Tue 6 Jan 2026." Trigger
vocabulary extends the timeline's closed set with `dispute-opened`,
`door-refusal`, `refund-approved`, `refund-sent`; the timeline's
single money line uses the currently-running clock's trigger and
expected-by, identical values, host-supplied to both.

Rules: no default durations anywhere; expected-by is host-supplied
per clock or renders "Expected date not yet confirmed"; the
component never adds days, never renders working-day counts as
dates, and renders a host policy duration only as quoted policy
text in terms (section 3.5), never converted. Overdue (host `now`
past expected-by, clock still running): warning pair, `clock`
icon, "Later than expected — was expected by [date]." plus owner
word and escalation action where host supplies one; the expected
date is never silently rolled forward — a revised expected-by
renders was/now ("Expected by Tue 6 Jan 2026. Originally expected
by Sun 4 Jan 2026."). Completed clock: `check-disc` 16px plus
completion date absolute ("Approved Tue 30 Dec 2025"). Failed
settlement: `error-cross`, provider failure reason in host words
plus closed kind (`account-closed`, `name-mismatch`,
`number-invalid`, `provider-rejected`, `limit-exceeded`,
`unknown`), next action primary (`change-destination` or
`retry-payout`), and the money state sentence: "The money has not
reached your account and has not been lost — it is held by
[guarantor] until a working destination is confirmed" only where
host asserts the holding fact; absent that assertion, "Where the
money is held is not stated — contact support" renders instead.
Clock rows min-block-size 44px, icon 18px at inline-start, text
14px, dates tabular Latin digits bidi-isolated.

### 6.4 Destinations (explicit, masked, verified)

`destination-kind` closed: `original-mobile-banking`,
`original-card`, `original-bank`, `original-wallet`,
`cod-mobile-banking`, `cod-bank`, `store-credit`, `emi-lender`,
`split`, `cash-via-rider`, `undecided`. Rendering per kind:
generic pay icon key (`pay-mobile-banking`, `pay-card`,
`pay-bank-transfer`, `pay-wallet`, `pay-emi`, `cash-note`) 20px
plus destination sentence with host-masked identifier ("Mobile
banking account ending 4567", "Card ending 9012", "Bank account
ending 3456, [bank name host text]"). The component never receives
or renders a full account/card number; host masking is a contract
breach if a full number arrives, and the validator fixture asserts
masked shape in showcase data. Provider brand names are host text
where the buyer needs them to recognise the account; no brand
marks, letters, or colours are drawn (generic icons only).
`undecided` renders "Refund destination not yet chosen" with the
choose action primary where the flow allows it — undecided is a
state with an action, never a blank. `cash-via-rider` renders only
where host records it as the actual method, with amount, date
window absolute, and receipt-code note; it is never suggested by
the component as a COD default. Store credit destination states
balance amount, expiry absolute date, scope restrictions, and
whether it can later convert to money (host fact; absent renders
not-stated). Split payments: `split` renders two destination
sub-blocks each with its own amount and its own settlement clock
row set (clocks 2–3 duplicated per destination, labelled by
destination), ledger lines attributed per destination where host
supplies attribution; totals verify across both.

### 6.5 The COD refund path (complete)

COD buyer paid cash at the door, or paid only an advance. There is
no original method. The path, as rendered states:

1. **Destination needed.** Destination block, primary-soft surface:
   "You paid cash on delivery, so there is no account to refund to
   automatically. Choose where your refund of ৳1,850 goes."
   Options: mobile banking account, bank account; store credit
   only as an additional opt-in card per 4.5, never first, never
   pre-selected.
2. **Collect.** Mobile banking: account number field (phone-field
   pattern, purpose `payout`, +880 normalisation incl. Bengali
   digits, canonical value emitted, display grouped), account-name
   field, provider select where host requires it (native select,
   host options). Bank: bank select, account number, account name,
   branch/routing where host requires. Autocomplete off for payout
   fields per phone-field research. Field text 16px, targets 44px,
   labels plus hints, per-rule error messages.
3. **Verify name.** States: `unverified`, `checking` (pending,
   label preserved), `name-matched` (matched name shown masked/
   partial as host supplies: "Account name: Rahim U."), `name-
   mismatch` (specific error: entered name versus account name
   differ; buyer may correct or confirm-with-warning only where
   host policy allows, and the warning states misdirection risk in
   words), `check-unavailable` (provider check down: host policy
   decides proceed-unverified with stated risk or wait; component
   renders the host's branch, never chooses). Payout to a
   third-party account (name differs from buyer) is allowed only
   where host policy states it, with the relationship stated in
   copy; component never implies it is forbidden or allowed on its
   own.
4. **Fee.** Payout fee bearer and amount stated before confirm:
   "No fee — [guarantor] pays" only where host states zero, else
   "Fee ৳25 deducted from refund" as a ledger `payout-fee` line, or
   "Fee not yet confirmed" blocking confirm until host supplies
   figures or buyer acknowledgement per 4.6 pattern.
5. **Confirm.** Review line restating amount, destination masked,
   name-match state, fee, and settlement clock expectation form
   ("Settlement clock starts when the refund is sent; expected
   date confirmed after dispatch" where no date exists yet).
   Confirm button label carries amount ("Confirm refund of
   ৳1,850 to mobile banking ending 4567" shortened only by dropping
   the masked tail where space forces it, never the amount).
6. **Sent / received / failed.** Clock block carries truth;
   reference ID mono with copy action after dispatch; failed
   settlement returns to step 2 with entered data preserved and
   failure reason stated (section 6.3).
7. **Advance-only COD.** Where only the delivery advance was paid
   (door refusal, failed delivery, cancellation), the same path
   renders scoped to the advance amount with its trigger
   (`door-refusal`, `cancellation`) on clock 1; the copy names it
   advance refund, never implies item money is owed or returned.
8. **Unclaimed.** Where destination remains undecided past a
   host-supplied date, block gains "Destination still needed —
   refund of ৳1,850 is waiting" with the date it has waited since
   and any host expiry policy stated as absolute date or
   not-stated. Money waiting is never rendered as money lost, and
   never quietly converted to store credit by passage of time in
   any copy this component renders.

### 6.6 Estimate versus final

`form` enum: `estimate` (pre-inspection, from flow review),
`approved` (decision made, dispatch pending), `sent`, `received`,
`failed`, `rejected` (no refund, outcome block carries reason,
ledger shows held-money lines where applicable). Estimate form
labels every total estimate, names conditional deductions, and
states the confirming event. Transition estimate to final is a
host data update; the component patches in place, announces once
(section 10), and where final differs from estimate the ledger
shows the changed lines with was/now amounts ("Item refund
৳1,850 estimated, ৳1,700 final — deduction below") where host
supplies estimate figures; absent supplied estimates, no was/now
is invented.

---

## 7. Status vocabulary and timeline mapping

Refund status closed set, shared with timeline journey `refund`:
`refund-pending` (decision clock running), `refund-approved`
(dispatch clock running), `refund-sent` (settlement clock
running), `refund-received` (terminal success), `refund-failed`
(exception, buyer or host action needed), plus summary-only
`refund-estimate` (pre-decision estimate form) and
`refund-rejected` (terminal, outcome block). Chip tone mapping:
pending warning pair with `clock` 14px; approved primary-soft pair
with `check-disc` 14px; sent primary-soft pair with
`refund-arrow` 14px; received success pair with `check-disc-fill`
14px; failed danger-tint pair with `error-cross` 14px; estimate
neutral muted pair with `info-circle` 14px; rejected neutral muted
pair with `error-cross` 14px. Chip text is always the status word
sentence ("Refund pending", "Refund sent"), never colour or icon
alone. Return-case status words come from the timeline return
vocabulary; the flow's submitted step and outcome block reuse those
exact words so buyer vocabulary is one set across surfaces. Unknown
status renders unavailable (section 9), never pending.

---

## 8. Anatomy summary and geometry tokens

All measurements above are exact; this section collects the shared
frame so appliers do not re-derive it. Container thresholds follow
spacing-layout allowlist: 400, 560, 720, 900, 1024px. Components
respond to their container, never the viewport, except host sheet
composition. Padding `--bz-space-4` (16px) standalone blocks,
`--bz-space-3` (12px) embedded compact; gaps `--bz-space-2` (8px)
within groups, `--bz-space-4` between groups, `--bz-space-6`
(24px) between stacked components (host-owned). Radius
`--bz-radius-md` blocks, `--bz-radius-sm` thumbnails/inputs,
`--bz-radius-pill` chips. Borders 1px `--bz-border`, emphasis
`--bz-border-strong` for total rule and selected-card ring is
inset 2px `--bz-primary` plus check. Shadows: none inside these
components (elevation 0); host sheet composition owns
`--bz-shadow-3` and scrim `--bz-scrim`. Control heights:
`--bz-control-h-min` 44px floor everywhere, `--bz-control-h` 48px
default buttons/inputs, `--bz-control-h-primary` 56px for sticky
submit where host composes a sticky bar (one sticky bar at a time,
replaces bottom nav, safe-area padding). Type: heading 17px/700,
claim/ledger text 14px/400, labels 13px/600, hero 24px/700 (20px
narrow), small print floor 12px only for provenance/policy lines,
never for a fact, cost, or restriction. Bangla line-heights per
typography table (body 1.7, heading 1.65); Latin body 1.55.

---

## 9. State matrix (all three components)

| State | Terms | Flow | Refund summary |
|---|---|---|---|
| Loading | Skeleton 3.6 | Skeleton step frame: progress text "Loading return options", option rows skeleton, no pre-selected anything | Skeleton hero/ledger rows, no figures |
| Empty | Not-stated 3.6 | No lines: empty-state kind `orders` reason `no-match` composition, "No items can be returned from this order" plus support action; never a dead end | No refund record: renders nothing only where host omits the component; mounted with empty data renders unavailable, never ৳0 |
| Unavailable | Absent/partial claim 3.6 | Absent terms record: flow refuses to start, renders not-stated terms plus support action; a flow without governing terms is unrepresentable | Unknown status/kind: "Refund status unavailable" plus check-status action |
| Error (malformed) | 3.6 danger frame | Malformed lines/reasons: error block, no partial form, input preserved where form existed | Ledger mismatch: figures suppressed 6.2; malformed destination/clock: error block, no partial clocks |
| Disabled options | n/a | Ineligible lines, uncovered reasons, unavailable remedies/methods: visible, focusable, reason described-by | Disabled actions visible with reason |
| Pending (host working) | n/a | Submit/upload/name-check pending: label/width/amount preserved, duplicates locked, focus kept, `aria-busy` on the working region only | Check-status pending likewise; status never optimistically advanced |
| Offline | Renders snapshot as-is | 4.9 offline rule; no queued submit | Last-known data labelled offline with updated-at absolute; check-status disabled with reason "You are offline" |
| Stale | n/a (policy) | Eligibility stale: host `updated-at` shown where supplied; flow re-checks at submit and surfaces changed eligibility as error summary, never silent | Clock/status stale past host threshold: freshness line "Updated [absolute]" plus stale qualifier; overdue derivation still uses host `now` only |
| Readonly | Always | Support view: steps render as summary, no controls, entered data as text | Always readonly except destination form and actions |
| Success terminal | n/a | Submitted 4.9 | Received: success pair, completion dates, reference, ledger final |
| Exception terminal | Restrictive complete | Rejected/duplicate/expired 4.9 | Failed/rejected 6.3/5.4 with appeal/support |

Loading thresholds follow the loading contract: acknowledgement
immediate, skeleton after 300–400ms, specific text by 1s,
still-working at 3s, long-wait with escape at 8–10s, timeout to
failure or unknown-outcome. Payment-adjacent timeout (destination
confirm, payout retry) routes to check-status, never blind retry.
Optimistic rendering is banned for every state in this spec: no
optimistic approval, submission, name-match, or refund-sent.

---

## 10. Accessibility and keyboard

- Semantics: terms fact rows are a description list (`dl`/`dt`/`dd`)
  in full variant; claim sentence is a paragraph; heading level
  configurable 2–4, mechanical default 3, never skipped by the
  component. Flow steps are `section` with `aria-labelledby` the
  step heading; reason/resolution/handover groups are `fieldset`/
  `legend` radio groups; ledger and cost matrix are real `table`
  elements with `th scope="row"` labels and caption naming the
  ledger basis ("Refund ledger, final amounts"); clock rows are a
  list; status chip is text, not a live region by default.
- Summary sentence: each component exposes one visually-hidden
  summary as its accessible description where host opts in
  (`announce`): terms ("Returns: seller accepts within 7 days of
  delivery, unused with tags, seller pays courier, refund to
  original method"), refund ("Refund of 1,850 taka to mobile
  banking ending 4567, sent 4 January 2026, expected by 6 January
  2026"). Amounts in accessible names spell "taka"; masked tails
  read digit by digit via host strings template.
- Announcements: one polite live region per component instance,
  outside any `aria-busy` container, announcing once per host data
  change that changes status, outcome, total, or clock state;
  never on mount, never for identical data, never per keystroke.
  Error summary on submit attempt takes focus (GOV.UK pattern,
  identical wording links). Step change moves focus to the step
  heading (`tabindex="-1"`, programmatic-focus ring per focus
  spec) only where host navigation caused it; patch-in-place data
  updates never move focus.
- Keyboard: radio groups one tab stop, arrow keys move within
  group including disabled-with-reason options (focusable,
  `aria-disabled`, reason in description); quantity steppers are
  buttons plus input per stepper pattern; disclosure button
  Enter/Space toggles, Esc collapses and returns focus to the
  button; photo remove/retry buttons in DOM order; copy buttons
  announce success politely. Focus ring double ring 2px inner
  `--bz-focus-inner` plus 3px outer `--bz-focus-ring`, inset
  variant inside clipped thumbnail rows; scroll-padding accounts
  for sticky submit bar where composed.
- Contrast and redundant encoding: every state separable by word
  plus icon shape plus position with colour removed; token pairs
  from canonical tables only; muted text never carries a fact,
  cost, restriction, or date. Touch targets at least 44px, primary
  48px, sticky submit 56px; form text at least 16px. Patch in
  place: render once, update nodes, preserve focus/scroll/live
  regions; no full innerHTML re-render on data change in flow or
  summary.
- Images: evidence thumbnails informative with host alt; product
  thumbnails decorative beside adjacent name; `trust-returns` art
  decorative always (claim is text); no image carries a number,
  date, or amount.

---

## 11. Layout: mobile and desktop

Container-query driven; thresholds 400/560/720/900/1024px.

- Below 400px: single column everywhere; terms fact rows stacked;
  flow option cards full width; ledger amount column 96px; hero
  20px; assurance art 72px beside text, never above it (art above
  claim reads as headline promise).
- 400–559px: fact-row label column 112px; handover cards stacked;
  cost matrix table scrolls horizontally inside its own region
  with sticky row-header column only where host data has three
  columns; otherwise it fits.
- 560–719px: fact-row label column 128px; assurance art 96px;
  resolution cards two-column grid, gap `--bz-space-3`, equal
  height rows; destination options two-column.
- 720–899px: flow content max-inline-size 720px centred in host
  column; refund summary ledger and clock block side by side
  (ledger 55%, clocks 45%, gap `--bz-space-6`) where container
  allows, DOM order unchanged; terms full variant fact rows
  unchanged (reading measure beats width).
- 900px and above: order-detail composition two columns host-owned
  (timeline/terms left, refund summary right sticky within its
  column where host composes it, top offset from published header
  tokens); assurance art 120px; flow remains single column
  max 720px — a wide multi-column form is a defect, not a desktop
  feature.
- Mobile sticky submit: host may compose the flow primary action
  into the one sticky bar (56px, amount in label where cost
  applies, safe-area bottom padding, replaces bottom nav while
  flow is active). Back/close remain in flow header, never only in
  the sticky bar.
- Overflow law: no horizontal page overflow at 320px container in
  English or Bangla fixtures; amounts, dates, masked identifiers,
  and case IDs wrap or shrink by the stated column rules, never
  truncate; Bangla labels wrap to two lines before any font-size
  reduction, and font-size never drops below the section 8 floors.

---

## 12. Bangla, numerals, RTL

- Locale resolution: `locale` attribute, ancestor `lang`, document
  `lang`, English. Every user-facing string, aria-label included,
  comes from the strings catalog with whole templates and named
  placeholders; no literals outside the defaults table, no fragment
  concatenation. Host text (names, notes, masked labels) is escaped
  data, never template.
- Numerals: Latin digits for all money, dates in clock/ledger
  rows, account tails, case/reference IDs, phone/payout numbers;
  Bengali digits permitted for prose counts ("Step 3 of 7" gloss,
  photo counts) per typography ratification, controlled by
  `numerals` enum `latn`/`beng` defaulting from locale. Money
  formatting: ৳ prefix no space, lakh grouping, whole taka no
  decimals else exactly two, tabular, taka glyph in its own span,
  bidi-isolated (`unicode-bidi: isolate` plus `<bdi>` where host
  text embeds amounts). Bengali-digit input normalised on payout/
  phone fields, ASCII emitted in events.
- Dates: ISO instants or plain calendar dates in data, rendered
  absolute in Asia/Dhaka (`Tue 23 Dec 2025, 4:42 PM` shape; Bangla
  catalog weekday/month/AM-PM equivalents), `<time datetime>`
  preserves original offset. Relative gloss secondary only, host
  `now` gated, never in chip or clock expected-by.
- Bangla typography: Bangla faces appended always outside host
  font variable, line-height body 1.7 / heading 1.65, no
  letter-spacing, no uppercase transform on Bangla text, weights
  400–700 only. Truncation grapheme-safe; claim facts never
  truncate in any locale.
- RTL: logical properties everywhere (`margin-inline-start`,
  `padding-inline`, `inset-inline`, text-align start/end); direction
  sign token for the disclosure chevron rotation and segmented
  progress fill. Icon flip registry: `return-arrow`,
  `refund-arrow`, `truck`, `chevron-left`, `chevron-right` flip;
  `box`, `package-check`, `check-disc`, `check-disc-fill`,
  `clock`, `calendar`, `eye`, `camera`, `pay-*`, `cash-note`,
  `coins`, `shield-check`, `location`, `phone`, `lock` never flip.
  `trust-returns` art arc fixed, does not flip (section 3.1).
  Ledger sign column stays at the amount's inline-start side in
  both directions; amounts/dates/IDs bidi-isolated so visual order
  never reorders. Radio/checkbox custom drawing mirrors via
  logical positioning; keyboard arrow direction in radio groups
  follows native behaviour per direction.

---

## 13. API (Phase 1 grammar)

### 13.1 Grammar compliance

Closed attribute types only: string, boolean presence-only, enum,
int, count, money integer poisha, url allowlisted, offset datetime,
calendar date, json with schema. One copied parser per type.
Invalid renders unavailable/error per section 9, never 0, never a
default choice. No data defaults ever: absent/invalid structured
data renders empty/unavailable state, empty array honoured; only
presentational/mechanical defaults permitted (`heading-level` 3,
`density` standalone, `numerals` derived from locale). Selection
always `value`-shaped in payloads, identity always `entity-id`
echoed first in every event, state attributes `disabled`/
`loading`/`error`, kind enums named `kind`. Every attribute has a
camelCase property; pre-upgrade property capture applies;
controlled contract: components never mutate data attributes or
advance their own step/status, host confirms every change by
supplying new data. Form association: `bz-return-flow` is
form-associated where supported (value is the serialised intent
record; host submit handling still owns the network), terms and
summary are not form-associated. Named slots only, listed per
component; no default slot swallowing claim content. Private
internals are not API. Money is integer poisha in attributes,
properties, and event payloads, with `currency` enum `BDT` only in
v1; any other currency value is malformed, never converted. Legacy
taka floats do not exist for these new components; there is no
float parsing path to deprecate.

### 13.2 `bz-return-terms` attributes and properties

| Attribute | Type | Required | Notes |
|---|---|---|---|
| `entity-id` | string | yes | Scope identity, echoed in events |
| `kind` | enum `returns`/`warranty` | yes | No default |
| `variant` | enum `compact`/`full`/`assurance` | yes | No default; layout is a host decision with claim consequences |
| `form` | enum `offer`/`snapshot`/`snapshot-with-current` | yes | Section 3.4 |
| `scope` | enum `product`/`seller`/`parcel`/`order`/`advance` | yes | Names what the claim covers |
| `guarantor-kind` | enum 2.1 | claim | Absent = partial/not-stated |
| `guarantor-name` | string | claim | Host text, escaped |
| `window-days` | int 0–365 | claim* | *Or `window-kind`; both absent = partial |
| `window-kind` | enum `no-returns`/`door-only`/`until-date` | claim* | Restrictive forms |
| `window-starts` | enum `delivery`/`order`/`dispatch` | claim | With window-days |
| `window-ends-at` | calendar date | no | Snapshot absolute last date |
| `window-label` | string | no | Warranty host text form |
| `condition-kind` | enum 2.2 plus `not-applicable` | claim | |
| `condition-note` | string max 280 | no | |
| `cost-bearer` | enum 2.1 plus `not-applicable` | claim | |
| `cost-amount-poisha` | money int | no | Buyer-borne amount where known |
| `cost-note` | string max 280 | no | |
| `remedy-kind` | enum 2.1 plus `not-applicable` | claim | |
| `remedy-note` / `service-note` | string max 280 | no | |
| `credit-expiry-days` | int | no | Store-credit-only terms |
| `terms-version` | string | snapshot | Unlocalised |
| `recorded-at` | offset datetime | snapshot | Provenance |
| `policy-url` | url allowlisted | assurance | Optional elsewhere |
| `now` | offset datetime | no | Gates window-ended line only |
| `heading-level` | int 2–4 | no | Mechanical default 3 |
| `density` | enum `standalone`/`embedded` | no | Presentational |
| `loading` / `error` | boolean / string code | no | Section 9 |
| `locale` / `numerals` | string / enum | no | Section 12 |

Properties: `terms` (structured record mirroring the claim fields,
for hosts that prefer one object; attribute and property forms
validate identically, property wins where both supplied — stated
here so appliers do not improvise precedence), `currentTerms`
(second record for snapshot-with-current), `strings` catalog.
Slots: `terms-note` only. Events: `bz-return-terms-policy` —
detail `{ entityId, kind, scope }` on policy link activation where
host intercepts navigation; link default behaviour otherwise. No
claim-change event: the component does not own the claim.

### 13.3 `bz-return-flow` attributes, properties, events

Attributes: `entity-id` (string, yes), `step` (enum 4.1, yes, no
default — absent renders unavailable, never eligibility),
`reason-scope` (enum `per-case`/`per-line`, yes where step is
reason or later), `currency` (enum `BDT`, with money), `now`
(offset datetime, gates expiry/overdue wording), `loading`,
`disabled`, `error` (string code), `readonly`, `offline`
(booleans), `heading-level`, `locale`, `numerals`. Properties:
`lines` (4.2 array), `reasons` (offered reason records with fault
and covered flag), `evidence` (requirement record plus uploaded
photo records with state), `resolutions` (option records with
availability, estimate poisha, exchange variants), `handover`
(method records, slots, cost matrix figures), `destination`
(section 6.4 record plus verification state), `review` (contract
summary record incl. estimate ledger lines), `terms` (governing
snapshot record, same schema as 13.2), `strings`. JSON attribute
forms exist for each property with identical schema; parse failure
is malformed, never fallback data. Slots: `support-note` under the
action row only; no slot inside option cards or review block.

Events, literal names, `bubbles: true, composed: true`, identity
first, money integer poisha plus currency where present, no-op
suppression on selection events (re-selecting the same value fires
nothing), sensitive payloads never logged by the component:

- `bz-return-line-change` — `{ entityId, lineId, quantity,
  previousQuantity }`.
- `bz-return-reason-change` — `{ entityId, lineId|null, value,
  previousValue, fault }`.
- `bz-return-evidence-add` — `{ entityId, files }` (File objects;
  host uploads), `bz-return-evidence-remove` — `{ entityId,
  photoId }`, `bz-return-description-change` — `{ entityId, value }`
  (host must not log; description may contain personal data).
- `bz-return-resolution-change` — `{ entityId, value,
  previousValue, variantId|null }`.
- `bz-return-handover-change` — `{ entityId, value, previousValue,
  slotId|null, dropPointId|null }`.
- `bz-return-destination-change` — `{ entityId, destinationKind,
  accountNumber|null, accountName|null, providerId|null }`
  (payout account data; never-log-detail warning applies; emitted
  only on explicit confirm/verify intent, never per keystroke).
- `bz-return-step-request` — `{ entityId, fromStep, toStep }`
  (back/continue intent; host confirms by setting `step`).
- `bz-return-submit` — `{ entityId, costAcknowledgedUnknown }`,
  cancelable (host may veto to run final checks; veto leaves flow
  on review with host error summary data). Full intent record is
  host-assembled from prior change events and properties; submit
  does not re-emit account numbers.
- `bz-return-close-request` — `{ entityId, step, dirty }`,
  cancelable (host may offer save-draft).
- `bz-return-action` — `{ entityId, actionKey }` for closed
  support/appeal/tracking actions.

### 13.4 `bz-refund-summary` attributes, properties, events

Attributes: `entity-id` (string, yes), `kind` (enum
`refund`/`advance-refund`/`inspection`, yes), `form` (enum 6.6,
yes), `status` (enum section 7, yes), `status-at` (offset
datetime, yes), `total-poisha` / `estimate-total-poisha` (money
int, form-dependent), `currency` (enum `BDT` with money), `now`,
`updated-at`, `offline`, `loading`, `error`, `announce` (enum
`polite`/`assertive`), `heading-level`, `locale`, `numerals`.
Properties: `ledger` (6.2 lines), `clocks` (three clock records:
kind, trigger, started-at, expected-by, original-expected-by,
completed-at, state, owner), `destination` (6.4 record; split form
carries two sub-records), `inspection` (section 5 outcome record),
`actions` (closed action records with disabled reason), `strings`.
Slots: `support-note` only.

Events: `bz-refund-action` — `{ entityId, actionKey, status }`;
`bz-refund-destination-change` — same payload contract and
never-log warning as flow destination change (summary hosts the
COD collect form where no flow exists, e.g. advance refund);
`bz-refund-reference-copy` — `{ entityId }` after clipboard
resolves, `bz-refund-reference-copy-failed` — `{ entityId }` on
failure with reference remaining selectable; reference value itself
never in event detail. No status-change event, no amounts in
action payloads beyond destination-confirm where the amount is
the commitment being confirmed (`amountPoisha` plus currency,
stated exception).

### 13.5 Migration

All three tags are new; no legacy attributes, no alias shims.
Footer banned claims ("easy returns", unqualified "secure
payments") are deleted by the footer applier and replaced by
assurance-variant composition or nothing; validator grep covers
the whole library so the phrases cannot re-enter through another
component. Showcase demo data follows the honest demo-data charter:
fictional disclosure, exact arithmetic, absolute dates relative to
a stated fixture `now`, scoped claims only.

---

## 14. Dark, forced-colors, reduced motion

### 14.1 Dark mode

Token pairs only; no component-local hex. Standalone dark defaults
via per-component alias block mapping semantic tokens to private
aliases with light literals and dark media-query override;
precedence theme attribute, host tokens, OS. Elevation by
lightness tiers: blocks `--bz-surface`, restrictive/not-stated
`--bz-surface-muted`, COD destination `--bz-primary-soft` dark
recipe, warning/danger/success tints dark recipes from
colour-dark-cvd with family lightness rank identical to light so
exception priority survives theme change. Selected option ring
`--bz-primary` plus check holds in dark; hero and ledger amounts
`--bz-text` in both themes; `trust-returns` art token roles per
promo-illustration section 8, no path changes. Destructive actions
(appeal withdraw, photo remove confirm where host adds one) use
danger-tint plus danger-text, never filled danger with on-danger
text at body size (known limit from colour-dark-cvd).

### 14.2 Forced colors

Closed system-colour vocabulary: text `CanvasText`, surfaces
`Canvas`, block/card borders `CanvasText` 1px (tint fills removed),
selected card border `Highlight` 2.5px plus check badge and weight,
restrictive heading border `CanvasText` 2px plus heading words,
warning/overdue rows border `CanvasText` 1px plus triangle/clock
icon and words, failed/rejected rows border `CanvasText` 2px plus
error-cross and words, ledger total rule `CanvasText` 2px, links
`LinkText` underlined, focus `Highlight` outline per focus spec,
disabled options `GrayText` text with reason still readable as
text (reason itself `CanvasText` where it carries a restriction),
segmented progress filled `Highlight`, unfilled `GrayText`
outline. `forced-color-adjust: none` banned; no swatch allowlist
applies here. Every state remains separable with colour removed
entirely; evidence thumbnails keep host alt text.

### 14.3 Reduced motion

Permitted motions, each with end-state parity: disclosure expand
(opacity plus chevron rotate, `--bz-duration-2` 180ms), step change
(opacity only, `--bz-duration-1` 120ms, never slide — sliding
implies spatial progress the host may veto), option selection check
badge appearance (opacity, 120ms), copy-success word swap (no
movement), skeleton shimmer per loading contract (transform only,
paused offscreen). Under `prefers-reduced-motion: reduce` all are
instant; duration tokens collapse per motion spec. Banned in all
modes: pulsing status, animated return arc, clock ticking,
progress-bar creep, confetti or success animation on refund
received, flying parcel. Motion must never imply money movement
between recorded facts.

---

## 15. Showcase fixtures

Fictional-data disclosure on the showcase page; exact arithmetic;
absolute dates relative to a stated fixture `now` (Tue 23 Dec 2025,
6:00 PM Asia/Dhaka unless a fixture states otherwise). Minimum set,
each labelled with the state it proves:

1. Terms full, marketplace guarantor, 7 days from delivery, unused
   with tags, seller pays courier, refund to original method;
   compact and assurance forms of the same record; `trust-returns`
   art beside assurance only.
2. Terms restrictive set: no-returns final sale; door-only COD
   item; hygiene-sealed; store-credit-only with expiry; each at
   equal prominence, compact included.
3. Terms not-stated and partial (window stated, cost and remedy
   missing, missing facts named); malformed enum error distinct
   from not-stated; loading skeleton.
4. Terms snapshot with window-ends-at future and past (window-ended
   line); snapshot-with-current where policy tightened after order,
   snapshot labelled governing; warranty variant beside returns
   variant, separate blocks.
5. Flow eligibility: three lines — eligible quantity 3, window-
   ended with date, final-sale; select 1 of 3; zero-selection
   Continue reason.
6. Flow reason: fault-based terms, seller-fault and buyer-choice
   options with cost consequence lines, one uncovered reason
   disabled with reason; per-line reason scope variant.
7. Flow evidence: damaged-in-transit photos required with upload
   states (uploading, failed with retry, done), changed-mind no
   photos; privacy line present.
8. Flow resolution: refund estimate, replacement out of stock
   disabled with reason, exchange size with price difference both
   directions across two fixtures, store credit opt-in unselected
   with expiry and money alternative visible.
9. Flow handover: pickup slots absolute dates, drop-off with
   distance/hours, cost matrix buyer-pays and seller-pays forms,
   unavailable pickup disabled with reason, unknown-cost
   acknowledgement path.
10. Flow review contract summary with coupon recalculation
    estimate ledger that verifies to the poisha; submit pending;
    error summary on invalid submit with input preserved;
    submitted case ID with next-step dates; duplicate-case and
    window-expired-mid-flow states.
11. Inspection: pending, overdue with escalation, accepted with
    no-deductions line, partial with two deduction rows plus
    evidence thumbs plus appeal deadline plus undisputed-amount
    sentence, rejected with disposition and advance money line,
    appeal decided partially overturned with superseded ledger.
12. Refund summary prepaid: three clocks in each running state
    across fixtures, expected-by absent form, overdue settlement
    with was/now revised date, failed settlement name-mismatch
    with change-destination primary and holding sentence.
13. Refund summary COD: destination needed, collect form,
    name-matched, name-mismatch, check-unavailable, fee deducted
    ledger line, confirm label with amount, sent with reference
    copy, unclaimed waiting state, advance-only refund scoped to
    ৳120 with door-refusal trigger.
14. Refund summary split payment two destinations with separate
    settlement clocks; EMI lender destination with adjustment
    line; store-credit destination with expiry; ledger mismatch
    figures-suppressed error; zero-total full-deduction ledger.
15. Bangla fixture (terms sentence, flow reason step, refund
    clocks; Bengali prose digits, Latin money/dates/IDs), RTL
    fixture (return/refund arrows and truck flipped, art arc
    fixed, ledger sign column correct), dark fixture,
    forced-colors fixture note, reduced-motion note.

---

## 16. Acceptance checks (measurable)

Applier and validator checks; each is pass/fail on the exact
commit.

1. Grep: zero emoji codepoints, zero hex literals outside alias
   blocks, zero `--bz-p-*` references, zero banned copy strings
   (section 0 list, including "easy returns" and unqualified
   "secure payments") in components, fixtures, and footer
   composition; zero raw SVG strings or emoji accepted as icon
   input; icon keys drawn only from the delivered registry.
2. Claim gating: terms fixture with any one of the five facts
   removed renders not-stated/partial with missing facts named and
   no claim sentence, no art; restrictive kinds render restriction
   in initial DOM in compact variant without expansion; fault-
   based cost renders both branches; store-credit-only renders
   expiry or expiry-not-stated.
3. Snapshot: snapshot form without recorded-at/version renders
   error; snapshot-with-current renders snapshot first labelled
   governing; window-ended line appears exactly when fixture `now`
   date passes window-ends-at and not before; door-only terms
   never render post-delivery return wording.
4. Flow control: bare element and absent `step` render
   unavailable; component never changes its own step/status on any
   event (assert attribute unchanged after every intent);
   no default reason/resolution/handover selection in any fixture;
   zero-lines Continue blocked with visible reason; invalid submit
   focuses error summary with identical-wording links and preserves
   all input.
5. Eligibility/reasons: ineligible lines visible with reason
   sentences, unknown blocks selection; uncovered reasons disabled
   focusable with described-by reason; cost consequence present in
   option description before selection; partial quantity 1 of 3
   flows through review amounts.
6. Evidence: required-photo reason blocks review until host data
   shows required count met; upload failure retry preserves other
   photos and focus; remove accessible names carry position and
   count; description required for `other` reason.
7. Handover/cost: both methods rendered or disabled-with-reason;
   absent cost renders not-confirmed plus acknowledgement path,
   never Free; cost matrix cells match host figures exactly;
   submit payload carries `costAcknowledgedUnknown` only on that
   path.
8. Inspection: pending/overdue/accepted/partial/rejected/appeal
   fixtures render exact dates, deduction rows, evidence, appeal
   deadline; seller-fault plus condition deduction renders ledger
   error with figures suppressed; rejection states advance money
   line or not-stated; superseded ledger remains visible after
   appeal decision.
9. Clocks: three clock rows in every non-estimate summary; each
   expected-by is host-supplied absolute date or not-confirmed
   wording; no computed date from any duration input (fixture
   supplies duration-like note and asserts no date derived);
   overdue and was/now revised forms exact; timeline money line
   and summary running-clock values identical in composition
   fixture.
10. Money: lakh grouping at ৳1,25,000; two decimals only when
    poisha remainder non-zero; ledger sum verification to the
    poisha in estimate and final forms; mismatch suppresses hero
    and all lines; coupon recalculation and delivery-fee-kept lines
    present where host data declares them, not-stated line where
    delivery treatment absent; zero-total and absent-total forms
    distinct; no amount netted against COD due anywhere.
11. Destinations/COD: original-method masked forms; COD path
    fixtures for needed/collect/matched/mismatch/check-unavailable/
    fee/confirm/sent/failed/unclaimed/advance-only render exact
    copy shapes; no PIN field exists in any fixture DOM; full
    account number never rendered (masked-shape assertion);
    store credit never pre-selected and never first option; split
    destinations each carry amount and settlement clock; EMI
    destination names lender.
12. Geometry: targets at least 44px (48 primary, 56 sticky),
    field text 16px, fact-row label columns 128/112/stacked at
    stated thresholds, ledger amount columns 112/96px, art widths
    72/96/120px, option card min-block-size 64px, reason row 52px;
    measured at containers 320, 390, 560, 720, 1024 with no
    horizontal overflow and no truncated fact, amount, date, or
    restriction in English and Bangla fixtures.
13. Accessibility: axe clean on all section 15 fixtures; heading
    levels correct at nesting 2–4; radio groups one tab stop with
    disabled options arrow-focusable; step change focus to heading,
    patch updates preserve focus (node identity check); announce
    fires once per status/total/clock change, never on mount or
    identical data; summary sentences exact; tables have captions
    and row headers.
14. Dark/forced/reduced: token pairs only, no local hex;
    forced-colors emulation keeps every state separable (screenshot
    plus word check); reduced-motion shows no animation and
    identical end state; greyscale screenshot keeps status chips
    separable by icon shape plus word.
15. Bangla/RTL: Bangla line-heights 1.7/1.65, Bengali prose
    digits, Latin money/dates/IDs, no letter-spacing; RTL arrows
    and truck flipped, art arc fixed, clock/calendar/pay icons
    unflipped, amounts and dates bidi-isolated with no visual
    reordering; payout field normalises Bengali digits and emits
    ASCII canonical value.
16. Performance/budgets: each component single file within its
    per-component gzip budget tier (terms 2.6KB, summary 3.5KB,
    flow 4.5KB ceilings; icon bodies for named keys only,
    `trust-returns` body only in terms), no fetch, no timers, no
    observers beyond container-query CSS; patch-in-place update of
    one clock mutates only affected rows (MutationObserver count
    asserted).

---

## 17. Conflicts and the side taken

- C1. One component versus three. A single `bz-return` mega-
  component would share code but force terms-only surfaces to ship
  flow weight and let refund-without-return (cancellation, advance)
  masquerade as a return. Side taken: three components per Phase 1
  directive, shared claim/ledger/clock records, duplicated small
  pattern blocks per single-file law with hash drift checks.
  Cost: pattern duplication, accepted and budgeted in check 16.
- C2. Terms claim sentence versus fact rows only. Rows scan better;
  a sentence reads as a promise a human made. Side taken: both in
  full variant, sentence first (the commitment), rows second (the
  audit). Compact keeps sentence plus disclosure rows; the sentence
  is never the part that gets cut.
- C3. Host-stepped flow versus self-stepping wizard. Self-stepping
  is smoother demo-ware; host-stepping lets identity proof, fraud
  checks, and seller-chat interleaves exist without fake progress.
  Side taken: host owns `step`; component emits step requests.
  Cost: host integration work, accepted under the controlled
  contract that governs the whole library.
- C4. Store credit prominence. Marketplaces prefer credit (money
  stays); honesty law requires money refund as the visible default
  path. Side taken: credit opt-in only, never first, never
  pre-selected, expiry and restrictions beside the choice, money
  alternative always visible. A host whose terms are genuinely
  credit-only states so in terms at equal prominence (2.1) rather
  than achieving it by flow design.
- C5. Three clocks versus one expected date. One date is simpler
  and is what buyers ask for; but decision, dispatch, and
  settlement have different owners, and one date hides which owner
  is late. Side taken: three named clocks, running clock's
  expected-by also feeding the timeline money line so the simple
  answer exists one level up without replacing the truth.
- C6. RTL art arc fixed versus icon arrows flipping. Inconsistent
  at a glance; each follows its own registry ruling (physical
  rotation for art, directional semantics for icons). Side taken:
  keep both rulings, document the coexistence in 3.1 and 12 so
  appliers do not unify them by accident. Seat 97 may revisit;
  until then neither is a defect.
- C7. Deduction permissibility gate (5.3) versus render-what-host-
  says. Pure presentational purity would render seller-fault
  deductions faithfully. Side taken: the combination is a policy
  contradiction, so figures suppress and error renders, following
  the ledger-mismatch precedent. The component judges arithmetic
  and contradiction, never the merits of a deduction.
- C8. Unknown-cost acknowledgement path versus hard block.
  Blocking protects buyers from surprise charges; blocking also
  traps them past a window deadline over a host data gap. Side
  taken: explicit acknowledgement with the unknown stated in the
  checkbox label and logged in the payload. The unknown is never
  rendered as free, and the acknowledgement never waives the
  appeal right stated in review.
- C9. Evidence proportionality guidance versus host freedom.
  Requiring photos for changed-mind is host policy some
  marketplaces choose. Side taken: component renders host-declared
  requirements (it cannot know fraud patterns), but the spec names
  the proportional matrix and flags disproportionate requirements
  in composition guidance and fixtures. Design guidance, not a
  rendering veto.
- C10. Warranty window as host label versus computed months.
  Computing "12 months" from 365 days is wrong across leap years
  and month lengths. Side taken: host supplies `window-label` or
  day counts; component converts nothing. Same law as refund
  clocks: no calendar arithmetic in components.
- C11. Cash-via-rider as a destination kind. Including it risks
  implying a service hosts may not offer; excluding it makes a
  real BD practice unrenderable where it exists. Side taken:
  closed kind exists, renders only from host fact with date and
  receipt note, never suggested, never a COD default.
- C12. Estimate ledger in review versus amount-only preview.
  Amount-only is cleaner; coupon recalculation surprises are
  exactly what review exists to prevent. Side taken: full estimate
  ledger with conditional deductions named, labelled estimate,
  verified arithmetic. The buyer consents to a contract, not a
  number.
