# BazaarUI redesign — bz-coupon-box and bz-voucher-card specification

Seat 51, Phase 2 design. Design spec only; appliers implement from this
file. No product code is specified here beyond contracts, copy templates,
and geometry. Zero emoji anywhere in either component, its defaults, its
fixtures, or its showcase scenario. Every glyph is a custom icon
referenced by key only; no raw SVG, icon font, image icon, or
host-supplied artwork is accepted.

Grounding: Phase 1 `docs/redesign/research-integration.md`, in
particular the batch 8 coupon and voucher system decision, the
collect-then-apply BD pattern, the dark-pattern ban on coupon theatre,
the price-presentation rule that a coupon percent is always paired with
its cap and realised amount, the loading rule that a coupon amount is
never optimistic, the free-delivery rule that a discount dropping a
cart below a threshold must state its net effect, and the privacy rule
that a typed coupon code is Class D sensitive transient data.
Phase 2 companions: `inputs.md` (field shell, states, error rows),
`badges-chips.md` section 4.11 (voucher chip), `icons-status.md`
sections 7.1 and 7.3 (`percent` and `ticket`), `buttons.md`,
`colour-light.md` and `colour-dark-cvd.md` (canonical token values;
this file names tokens only and invents no literal),
`component-promo-banner.md` (campaign claim gating; a campaign is not
an entitlement).

Scope of this seat: redesign of the existing `bz-coupon-box` as the
checkout composition point, and the proposed new `bz-voucher-card` as
the one rendering of a voucher entitlement everywhere it appears
(wallet, picker, seller page, collect rail, payment-offer line,
applied row). `bz-voucher-wallet` is a sibling composition shell and
is not specified here beyond the contract this card must satisfy
inside it. `bz-price-summary` and `bz-payment-picker` consume the same
entity; their rows are referenced, not respecified.

## 0. The honesty law for these components

A voucher is a money claim. The following are defects, not styling
choices, and each maps to an acceptance check in section 18.

1. **No invented entitlement.** Absent or invalid identity, benefit,
   funder, scope, or lifecycle state renders nothing. There is no demo
   voucher, no default percent, no default code, no default deadline,
   no placeholder funder. An empty attribute is not a small voucher;
   it is no voucher.
2. **The library never evaluates.** It does not decide eligibility,
   does not compute a discount from a percent, does not pool sellers
   or parcels, does not decide stacking policy, and does not clamp a
   host amount to hide a host arithmetic error. The host supplies
   evaluated state and realised amounts in integer poisha; the
   component renders, formats, and emits intents.
3. **Realised leads, formula second.** Where the host has evaluated
   against a cart, the realised saving in taka is the headline. A
   percent never appears without its cap and minimum in the same
   line, pre-cart or otherwise. A percent glyph on an unchanged total
   is coupon theatre and is banned.
4. **Cashback is never subtracted today.** Cashback is post-purchase
   credit. It renders in its own row, with funder and credit window,
   stating that it is not deducted from today's total. It never
   reduces a payable amount, a due-on-delivery amount, or a card
   price, and it is never netted against a fee.
5. **No silent total change.** Any cart, zone, or payment-method
   mutation moves an applied voucher to pending revalidation, then to
   a was/now announcement or to invalidated-kept-visible with the gap
   to restore it. A saving that shrinks or vanishes without words is
   a defect even if the arithmetic is correct.
6. **Collecting is not applying, and neither is a guarantee.**
   Collecting claims the entitlement instance. It does not apply it,
   does not reserve stock, and does not guarantee eligibility against
   a future cart. Copy must say so where the distinction could cost
   the user money.
7. **Typed codes leak nothing.** A code the user types is Class D:
   memory-only, never reflected to an attribute, never persisted,
   never in a URL, emitted once at submit intent, marked never-log.
   The not-recognised error deliberately merges unknown,
   other-account, and revoked codes so the field cannot be used to
   enumerate valid codes.
8. **Urgency is factual or absent.** Expiry is an absolute instant in
   Asia/Dhaka. No ticking countdown on a card, no invented scarcity,
   no "hurry", no loss framing. Relative phrasing is a supplement
   inside 72 hours only, never a replacement for the absolute end.
9. **Terms are part of the claim.** Minimum, cap, scope, funder,
   stacking, collect-by, use-by, and exclusions that change the value
   render on the card or behind a 44px terms disclosure on the same
   surface. Nothing material lives only in a tooltip, a hover, or a
   linked page.
10. **A failed attempt costs nothing already won.** A rejected typed
    code, a network failure, or an ineligible picker choice never
    removes, demotes, or re-prices an already applied voucher.

## 1. Vocabulary and entity model

The Phase 1 vocabulary is ratified and validator-enforced in copy,
attribute names, event names, and fixtures:

| Term | Means | Never means |
|---|---|---|
| voucher | The entitlement instance held by, or collectable by, this user; also the user-facing umbrella noun | A typed string; a campaign |
| coupon code, promo code | Synonyms for the typed string only | The entitlement; the discount itself |
| promo | A campaign (owned by `bz-promo-banner` / `bz-campaign-slot`) | Anything redeemable; never implies a code exists |
| offer | A bank, seller, marketplace, free-delivery, or cashback benefit | A separate component or entity kind |
| gift card, store credit, loyalty points | Tender or balance, settled at payment | A discount row; never rendered by these components |
| cashback | Post-purchase credit from a named funder | A reduction of today's total |

There is no separate offer-card. Bank, seller, marketplace,
free-delivery, and cashback offers are one entity with orthogonal
fields:

- **benefit kind** — what the user gets: `percent`, `fixed`,
  `free-delivery`, `cashback`.
- **funder** — who pays, and therefore the guarantor named in copy:
  `marketplace`, `seller`, `bank`, `brand`, `payment-provider`.
- **scope** — what the benefit measures against: `all`, `seller`,
  `category`, `product`, `delivery`.
- **stack group** — a host-owned identifier plus mode (`exclusive` or
  `stackable`) expressing the host's stacking policy for presentation
  only. The component never derives policy from benefit or funder.
- **lifecycle state** — host-evaluated, closed vocabulary, section 6.
- **origin** — how the entitlement reached the user: `collected`,
  `public`, `typed-code`, `auto-applied`, `granted`. Origin drives
  the auto-apply and removal rules in section 7.4; it is never
  inferred from the presence of a code string.

Identity is `voucher-id`, a stable unlocalised string for the
entitlement instance. A campaign id is not a voucher id; a code
string is not a voucher id; a seller id is not a voucher id. Events
echo `voucherId` first. Two cards with the same `voucher-id` and
different benefit fields are a host data error and render the error
state of section 6.4, never whichever arrived last.

## 2. Responsibilities

### 2.1 `bz-voucher-card` owns

- Rendering one entitlement in four presentational variants
  (`full`, `compact`, `applied-row`, `payment-line`) from one data
  contract, so wallet, picker, and checkout cannot drift.
- Generating the claim line, eligibility line, expiry line, and
  state word from structured fields and the copy catalog. The host
  does not supply a free-text headline that could carry an ungated
  number; host free text is confined to `title` (a name, rendered
  escaped, with any number in it treated as part of the name and
  never as the claim), `terms-text`, and reason detail fields named
  in section 5.
- Terms disclosure, collect / apply / remove / copy intents, and the
  was/now presentation of a changed or invalidated saving.
- Patch-in-place updates: state, amount, and reason changes update
  nodes without replacing the card, so focus, scroll position, and
  live-region identity survive revalidation.

### 2.2 `bz-coupon-box` owns

- The checkout composition point: a collapsed disclosure whose label
  carries the applied saving or the usable-for-this-cart count,
  expanding to applied rows first, the picker slot second, and code
  entry last. Code entry is last because a typed code is the
  fallback path, not the headline; the entitlements the user already
  holds come first.
- The typed-code field: normalisation, submit intent, structured
  error presentation, and enumeration protection (section 8).
- Announcing revalidation outcomes (was/now, invalidated, restored)
  in one polite live region, and holding the invalidated row visible
  until the host acknowledges or resolves it.

### 2.3 Neither component owns

- Eligibility, discount arithmetic, stacking policy, threshold
  computation, fee computation, or total computation. All amounts
  arrive as integer poisha from the host.
- Fetching, persistence, or account state. The library sets no
  cookies and stores no voucher, code, or wallet data. Collect and
  apply are intents; the host confirms by changing state.
- Price-summary rows, payment-method selection, wallet filtering or
  sorting, campaign arbitration, or toast presentation. A coupon
  confirmation is inline with its realised amount; a toast appears
  only when the application happened on a surface where this
  component is not visible, and that is host composition.

## 3. Benefit kinds and the gate matrix

A number renders only when every field its kind requires is present
and valid. Missing fields degrade the claim, never the honesty: the
card renders its identity, state word, and the missing-qualifier
line, with no number, or renders nothing where section 3.2 says so.

### 3.1 Fields per kind

| Field | percent | fixed | free-delivery | cashback |
|---|---|---|---|---|
| `benefit-percent` (int 1-99) | required | forbidden | forbidden | one of percent / fixed |
| `benefit-amount-poisha` (int > 0) | forbidden | required | forbidden | one of percent / fixed |
| `cap-poisha` (int > 0) | required | forbidden | forbidden | required with percent |
| `min-spend-poisha` (int >= 0) | required, may be 0 stated | required, may be 0 stated | required, may be 0 stated | required, may be 0 stated |
| `realised-saving-poisha` (int >= 0) | host-evaluated, section 5.1 | same | fee waived, section 5.4 | forbidden as saving |
| `cashback-amount-poisha` (int > 0) | forbidden | forbidden | forbidden | host-evaluated credit |
| `credit-window-label` | forbidden | forbidden | forbidden | required |
| `delivery-method-label` | forbidden | forbidden | required when method-scoped | forbidden |
| `use-by` (offset datetime) | required | required | required | required |
| `collect-by` (offset datetime) | required while collectable | same | same | same |
| `funder`, `funder-name` | required | required | required | required |
| `scope`, scope label fields | required | required | required | required |
| `terms-text` or `terms-href` + `terms-label` | required | required | required | required |

Rules behind the table:

- A percent without a cap does not render as a number. There is no
  uncapped-percent presentation in this library; a genuinely uncapped
  host programme must still supply the cap that its own terms state,
  or present as `fixed` once evaluated. This is stricter than some
  marketplaces and is deliberate: cap-free percent is the headline
  that coupon theatre is built from.
- `min-spend-poisha="0"` is data, not absence: it renders "No
  minimum spend". Absent minimum renders no number. The distinction
  between zero and absent is load-bearing everywhere in this spec.
- `realised-saving-poisha` is present only when the host has
  evaluated against a named cart context. Pre-cart surfaces (collect
  rail, seller page) omit it and the formula line carries the claim
  with cap and minimum. A realised amount of 0 with state `usable`
  is a host contradiction and renders the error state, not "Save
  ৳0".
- Cashback has no `realised-saving-poisha` because it saves nothing
  today. `cashback-amount-poisha` is the evaluated credit; the
  formula fields describe how it was reached. Any host that maps
  cashback into a saving field fails validation.
- Free-delivery realised amount is the delivery fee waived for the
  named scope and method. If the fee is not yet known (zone
  unresolved), the amount is absent and the line reads as section
  5.4 specifies; it never renders as free-standing "Free" with an
  invented fee, and never as ৳0.

### 3.2 Gate outcomes

- Identity, benefit kind, funder, scope, or state absent or unknown:
  render nothing; derived `gate` property reports `empty` with
  `missingFields`. No surface, border, icon, or action exists to
  mislead.
- Claim fields incomplete (cap, minimum, use-by, terms, funder name,
  scope label): render the card shell with title, state word, and
  the line "Offer details incomplete. No saving applied." with no
  number, no percent glyph, and no collect/apply action. Terms
  disclosure still renders if terms data exists.
- Contradictory fields (percent and fixed both present, realised
  saving on cashback, `used` with a collect action implied by
  origin, use-by before collect-by): error state, section 6.4.
- Expired, used, revoked, and locked are lifecycle facts, not gate
  failures: the card renders fully, in neutral presentation, with
  its state word and dates. Expiry never silently deletes a card
  from a wallet; removal is a host composition decision.

## 4. Anatomy and exact measurements

Container queries own layout. The component queries its named panel
container context per spacing law; it never sniffs viewport width.
Thresholds below are container inline sizes. All measurements are
CSS pixels at default text size; text containers use `min-height`
and grow with Bangla line-height and text scaling. No fixed height
clips a claim, a reason, or a terms line, ever.

### 4.1 `bz-voucher-card`, `full` variant

```
+--------------------------------------------------------------+
| [ticket]  Save ৳100 on this order              [State word] |
|           10% off up to ৳150 · min ৳1,000 · by {funder}     |
|           Applies to {scope}. Eligible subtotal ৳1,240.      |
|           Use by 31 Dec 2026, 11:59 pm (Asia/Dhaka)          |
| - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -  |
| [Terms and conditions v]              [ Collect voucher ]    |
+--------------------------------------------------------------+
```

- Card: `--bz-surface` fill, 1.5px dashed `--bz-border-strong`
  border, radius 12px (`--bz-radius` family, md step), padding 16px,
  no shadow at rest (list items are elevation 0). Dashed means
  entitlement and is used nowhere else in the library; the legacy
  dashed code field is removed for exactly this reason (section 16).
- Header row: `ticket` icon 20px, gap 8px, claim line 17px / 700 /
  1.35 in `--bz-text`, tabular numerals. State word chip at
  inline-end: M chip geometry from `badges-chips.md` (min-height
  32px visual, padding 0 12px, radius 10px, 13px / 600), never
  colour-only; the word is the signal.
- Formula line: 14px / 400 / 1.45, `--bz-text`. This line carries
  cap, minimum, and funder; it is decision text and never muted.
- Eligibility / scope line: 13.5px rendered 14px / 400 / 1.45,
  `--bz-text-muted`, except the gap figure and any ineligibility
  reason, which are `--bz-text` at 600. A reason the user must act
  on is never muted.
- Expiry line: 13px / 400 / 1.45, `--bz-text-muted`, with `clock`
  icon 14px when expiry is inside 72 hours, otherwise no icon.
  Absolute instant always present; relative supplement appended
  only inside 72 hours and only with host `server-now`.
- Perforation divider: 1px dashed `--bz-border`, margin-block 12px,
  inset 0. It echoes the ticket stub; it is decorative and
  `aria-hidden`. In forced-colors it becomes a solid `CanvasText`
  hairline (section 13).
- Footer row: terms disclosure button inline-start, primary action
  inline-end, gap 12px, both min-height 44px. Terms button is ghost
  variant, 14px / 600, `chevron-down` 16px rotating to
  `chevron-up` state via transform; the label is "Terms and
  conditions", never "Details" or an icon alone. Primary action
  follows `buttons.md`: collect and apply are secondary (surface
  fill, border-strong, `--bz-primary-text` label) because checkout's
  one primary solid action is place-order; on a collect rail with no
  competing primary, the host may set `action-emphasis="primary"`.
  Minimum inline size 120px, padding-inline 16px, radius 10px.
- Terms region: expands in flow below the footer, padding-block-start
  12px, 13.5px / 1.55 `--bz-text`, max measure 65ch. Exclusions and
  stacking text render here in full; a `terms-href` link, when
  supplied, follows the text and never replaces it.
- Public code row (only when host supplies a public code, section
  11): code in mono 15px / 600, letter-spacing 0.04em, bidi-isolated,
  LTR, with a copy button 44px target, `copy` icon 18px, label
  "Copy code". Copy success echo appears only after clipboard
  resolution; failure states the manual-copy path. The code is never
  the headline and never larger than the claim line.

### 4.2 Variants

- `compact` (picker): padding 12px 16px, claim line 15px / 700,
  formula line 13px, eligibility line present, expiry line present,
  footer row merged: terms button and action on one row, action
  min-height 44px, min inline size 96px. Selection presentation
  (radio or checkbox) per section 7.3 replaces the action button
  when the host sets `selection-mode`.
- `applied-row` (inside coupon-box): padding 12px 16px, border solid
  1.5px `--bz-primary` with `check-disc` 18px inline-start and the
  word "Applied" in the claim line; realised saving at inline-end,
  16px / 700 tabular, sign and label ("−৳100" with accessible name
  "Saving 100 taka"); remove button 44px, ghost, label "Remove",
  never an icon-only close. Formula, funder, and terms remain
  reachable; an applied voucher does not become less inspectable
  than a collectable one.
- `payment-line` (on a payment method card): single row, min-height
  44px, `coins` icon 18px for cashback or `percent` 16px for a
  discount offer, one generated line (section 5.5), terms disclosure
  as a 44px button at inline-end. No dashed border; the host card
  provides the surface. The line never preselects the method and
  never renders a method-adjusted total the host has not evaluated.

The voucher chip of `badges-chips.md` 4.11 remains the compact
non-interactive summary on product surfaces. It is not a fifth
variant of this card and must not grow actions; anywhere a user can
collect, apply, or read terms, the card is the rendering.

### 4.3 `bz-coupon-box`

```
Collapsed:
+--------------------------------------------------------------+
| [ticket] Vouchers and coupon code     2 usable here  [v]     |
|          Applied saving −৳100                                |
+--------------------------------------------------------------+

Expanded:
+--------------------------------------------------------------+
| [ticket] Vouchers and coupon code                    [^]     |
| Applied                                                      |
| [ applied-row card ]                                         |
| Usable for this cart                                         |
| [ compact card ] [ compact card ]                            |
| - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -  |
| Coupon code                                                  |
| Have a code from a seller or campaign? Enter it here.        |
| [ EID10                    ] [ Apply code ]                   |
| [error-cross] That code was not recognised. ...              |
+--------------------------------------------------------------+
```

- Panel: `--bz-surface`, 1px solid `--bz-border` with
  `--bz-border-strong` where it sits on `--bz-bg` without a parent
  panel, radius 12px, padding 0. Disclosure button spans the panel,
  min-height 56px, padding 12px 16px, `ticket` icon 20px, heading
  16px / 700, summary line 14px / 400 `--bz-text`, `chevron-down`
  18px at inline-end. The whole header is one button; there is no
  separate chevron target.
- Collapsed summary, exactly one of, in priority order: applied
  saving ("Applied saving −৳100", plus "+ ৳50 cashback after
  delivery, not deducted today" when cashback is applied);
  usable-for-this-cart count ("2 vouchers usable for this cart");
  collected-but-ineligible count with reason summary ("1 collected
  voucher needs a higher subtotal"); neutral invitation ("Add a
  voucher or coupon code") only when the host declares the box
  relevant with zero usable. The raw wallet total never appears:
  "You have 14 vouchers" in checkout is theatre when 13 cannot
  apply to this cart.
- Expanded body: padding 4px 16px 16px, section headings 13px / 700
  uppercase Latin only (never uppercase Bangla), letter-spacing
  0.04em Latin, `--bz-text-muted`, margin-block 12px 8px. Applied
  slot first, picker slot second, code entry last, separated by the
  perforation divider. Empty slots render no heading: a heading over
  nothing is a false promise. The host declares slot presence via
  `has-applied` / `has-picker` booleans so headings and the
  collapsed summary stay truthful without the component inspecting
  slotted content.
- Code field: `inputs.md` shell verbatim. Label "Coupon code"
  14px / 600, hint 13px, control height 48px, radius 10px, 1.5px
  solid `--bz-border-strong`, value 16px mono / 600, letter-spacing
  0.04em, uppercase presentation via CSS only (the emitted value
  preserves case unless the host declares case-insensitivity,
  section 8). Leading adornment `ticket` 18px `--bz-text-muted`.
  Apply button: secondary variant, min-height 48px, min inline size
  104px, label "Apply code" (verb plus object; never "Apply" alone,
  never "Redeem" for a typed string the host has not recognised).
  Gap between field and button 8px. Message row per inputs section
  8.2, 6px below the control.
- Suggestion row (suggest-only auto-apply, section 7.4): when the
  host supplies a suggested voucher, it renders above the picker as
  a compact card with the prefix line "Best saving for this cart"
  only when the host asserts that ranking, plus "Use this voucher"
  and "Not now" actions. "Not now" is a real dismissal for this
  cart context, not confirmshaming copy; the voucher remains in the
  picker.

### 4.4 Measurements summary

| Element | Size |
|---|---|
| Card padding, full / compact / applied-row | 16px / 12px 16px / 12px 16px |
| Card radius, border | 12px, 1.5px dashed (solid when applied) |
| Claim line, full / compact | 17px/700 / 15px/700 |
| Formula line | 14px/400, compact 13px |
| State chip | min-height 32px, radius 10px, 13px/600 |
| Terms and action targets | min-height 44px, action min inline 120px (96px compact) |
| Disclosure header | min-height 56px, padding 12px 16px |
| Code control / apply button | 48px height, apply min inline 104px |
| Icon sizes | ticket 20px header, 18px field, percent 16px, coins 18px, check-disc 18px, chevron 18px disclosure / 16px terms |
| Gaps | icon-label 8px, footer 12px, field-button 8px, card stack 8px, section heading 12px/8px |
| Focus ring | double ring per focus spec, 2px inner + 3px outer, never clipped by the dashed border |

At a 320px container the footer row wraps: terms button full row,
action full width below it, both still 44px. The claim line wraps
before it truncates and is never ellipsised; a truncated claim is a
changed claim. The state chip wraps below the claim line rather
than squeezing it. Money figures are `nowrap` as units and wrap to
their own line as whole amounts, never breaking inside a figure.

## 5. Copy generation

All copy is generated from structured fields through whole-template
catalog entries with named placeholders. No fragment concatenation,
no host free-text claim, no literal outside the defaults table.
Amounts format per taka law: integer poisha in, lakh grouping
(en-IN / bn-BD, never en-BD), symbol prefix with no space, whole taka
with no decimals, otherwise two decimals, Latin tabular numerals for
money regardless of prose numeral setting, bidi-isolated, accessible
name spelling "taka". Percent is the host's integer, floored by the
host where derived; the component never derives a percent from
amounts.

### 5.1 Claim line

- Evaluated percent or fixed, applied or usable: "Save {amount} on
  this order" (scope-adjusted: "Save {amount} on {seller-name}
  items", "Save {amount} on {category-label}"). The amount is
  `realised-saving-poisha`.
- Evaluated but ineligible: the formula leads, because the realised
  saving for this cart is honestly nothing yet: "{percent}% off up
  to {cap}" with the eligibility line carrying the gap. Rendering
  "Save {cap}" for a cart that does not qualify is banned.
- Pre-cart collectable or collected: "{percent}% off up to {cap}" or
  "{amount} off", formula form, no realised figure invented.
- Fixed evaluated: "Save {amount}" where amount is the realised
  figure, which may be less than the face value when the eligible
  subtotal is smaller; the formula line then states both ("{face}
  off, limited to your eligible subtotal of {subtotal}").
- Cap binding is stated with the uncapped figure when the host
  supplies it: "Capped at {cap}; {percent}% of your eligible
  subtotal would be {uncapped}." Without the uncapped figure, "Cap
  of {cap} reached" renders; the component never computes the
  uncapped figure itself.

### 5.2 Formula line

Always, in this order, joined by middle dots: benefit formula,
minimum, funder. Examples of the template shapes (fixtures use a
labelled fictional scenario, section 16):

- "10% off up to ৳150 · min ৳1,000 · by {funder-name}"
- "৳100 off · min ৳1,000 · by {funder-name}"
- "10% off up to ৳150 · no minimum spend · by {funder-name}"
- Seller scope: minimum and saving are scoped in words: "min ৳1,000
  from {seller-name} · by {seller-name}". A seller voucher whose
  minimum reads as an order minimum is a defect.
- Bank and payment-provider funders name the method condition in
  the formula line when one exists: "when you pay with
  {method-label}". The condition is part of the claim, not a terms
  surprise.

### 5.3 Eligibility line

The host supplies evaluated basis fields; the component templates
them. Required whenever state is `usable`, `ineligible`, or
`invalidated`, and whenever a minimum exists and a cart context is
declared:

- Usable: "Applies to {scope-label}. Eligible subtotal
  {eligible-subtotal}."
- Below minimum: "Needs {gap} more of {scope-label} to reach the
  {minimum} minimum. Eligible subtotal now {eligible-subtotal}."
  The gap is host-supplied `gap-poisha`; the component does not
  subtract subtotal from minimum, because basis rules (after item
  discounts, excluding unavailable lines, per-parcel scoping) are
  host policy.
- Scope empty: "Nothing in this cart is in {scope-label} yet."
- Payment-method mismatch: "Applies when you pay with
  {method-label}. Your selected method is {selected-label}." The
  component never switches the method to chase the offer.
- Zone mismatch: "Applies to deliveries in {zone-label}. This order
  delivers to {order-zone-label}."
- Progress bar toward a minimum renders only at checkout, only with
  a known same-scope subtotal, as a static bar with exact poisha
  values and a whole-template value text, following the
  free-delivery progress rules: no pulse, no shimmer, no
  "almost there", no filler-item pushing inside the component.

### 5.4 Free-delivery claim

- Evaluated: "Delivery free on this order · saves {fee-waived}",
  with scope and method: "Free {method-label} delivery from
  {seller-name} · saves {fee-waived}".
- Fee unknown: "Free {method-label} delivery on orders over
  {minimum} · delivery charge not yet calculated for your area".
  The word free attaches to the delivery, never to an amount.
- Interaction with thresholds: when applying a discount voucher
  drops the cart below a free-delivery threshold, the coupon-box
  states the net effect before confirmation: "Saving {saving} with
  this voucher adds a {fee} delivery charge. Net saving
  {net}." All four figures host-supplied. A combination that nets
  less than a single voucher, or nets negative, warns in words and
  requires explicit confirmation; it never applies silently.

### 5.5 Cashback claim

- Card: "{amount} cashback after delivery · by {funder-name}", with
  the standing line "Cashback is credited {credit-window-label}. It
  is not deducted from today's total." Formula second: "{percent}%
  back up to {cap} · min {minimum}".
- Applied row: cashback renders in a separate row from discount
  rows, labelled "Cashback after delivery", amount without a minus
  sign, never in the saving column alignment. In price-summary it
  is the separate non-subtracted row Phase 1 specifies.
- Payment line: "{amount} cashback when you pay with
  {method-label}, credited {credit-window-label}, not deducted
  today."
- Fees and discounts are separate rows, never netted: a payment fee
  and a cashback from the same provider render as two facts.

### 5.6 Expiry and deadlines

- Collect-by and use-by are distinct absolute deadlines and are
  never merged into one date. Collectable: "Collect by {date-time}
  (Asia/Dhaka). Use by {date-time} (Asia/Dhaka)." Collected and
  later states show use-by only, plus collected date where the
  wallet shows history.
- Format: day, month name, year, hour and minute, seconds shown
  when non-zero, `(Asia/Dhaka)` suffix, `time` element with
  `datetime` equal to the supplied offset instant. Relative
  supplement ("ends in 2 days") only inside 72 hours, only with
  host `server-now`, appended after the absolute form. No ticking
  digits, no per-second updates, no countdown tiles on a card.
- Expired: "Expired {date-time} (Asia/Dhaka). It was not used."
  Used: "Used on order {order-label}, {date}." Revoked: "Withdrawn
  by {funder-name} on {date}." with host reason where supplied.
  Expired is not used and neither renders as the other.

### 5.7 Banned copy

Validator grep over defaults, catalog, and fixtures bans: "hurry",
"almost there", "unlock", "you are losing", "don't miss", "limited
time" without an absolute end in the same block, "up to" percent
without the substantiation the promo spec requires, "free" attached
to an amount, "guaranteed saving", and any confirmshaming dismissal
("No, I hate saving"). Dismissals read "Not now" or "Remove".

## 6. Lifecycle states

State is host-evaluated and controlled. The component renders the
state it is given; it never advances state on a timer, on collect
click, or on apply click. Transitions arrive as attribute or
property changes and are announced per section 14.

### 6.1 The eleven states

| State | Meaning | State word | Action | Presentation |
|---|---|---|---|---|
| `collectable` | Entitlement available to claim | "Collectable" | Collect voucher | Full claim, dashed border |
| `collected` | Held, not yet evaluated for this cart | "Collected" | Use on this order, where a cart context exists | Full claim, dashed border |
| `usable` | Evaluated, eligible for this cart | "Usable here" | Use this voucher | Realised saving leads |
| `applied` | Evaluated and applied to this order | "Applied" | Remove | Solid primary border, check-disc, saving at inline-end |
| `pending` | Revalidation or evaluation in flight | "Checking" | None; remove stays available if previously applied | Previous saving labelled "was", no current amount claimed |
| `ineligible` | Known entitlement, does not fit this cart | "Not usable here" | None, or host recovery action | Formula leads, exact reason and gap |
| `invalidated` | Was applied, no longer valid after a mutation | "No longer applies" | Acknowledge, plus host recovery | Was/now block, kept visible, warning family |
| `expired` | Use-by passed unused | "Expired" | None | Neutral pair, dates in past tense |
| `used` | Consumed by an order | "Used" | None | Neutral pair, order reference |
| `revoked` | Withdrawn by funder | "Withdrawn" | None | Neutral pair, funder and date |
| `locked` | Held but blocked by a host condition | "Locked" | Host unlock action where supplied | `lock` icon plus condition in words |

Distinctions that must never collapse: ineligible is not invalid
(the entitlement is real; this cart does not fit), expired is not
used, pending is not applied, collected is not usable, locked is
not ineligible (a condition on the account or order, not on cart
contents, blocks it), revoked in a wallet is stated plainly while a
revoked typed code is merged into not-recognised (section 8).

### 6.2 Interaction states

Hover (fine pointers only) darkens the action border one step and
changes nothing else; the card surface itself is not hoverable,
because the card is not one big button. Active presses the action
only. Focus follows the double-ring spec on every interactive
element, inset variant where the dashed border would clip it.
Disabled renders only with a reason in full text colour ("Collecting
is unavailable while checkout is in progress"); a silently dead
action is banned, and disabled never fades the claim or terms.
Loading is the `pending` state, not a skeleton over a known card: a
skeleton renders only before first data, geometry-matched, with no
number, icon claim, or action, and resolves to data, empty, or
error within the host's declared wait; an indefinite skeleton is a
defect. Empty (no data) renders nothing. Error is section 6.4.

### 6.3 Pending and revalidation

- Entering pending from applied: the row keeps its place, the claim
  line becomes "Checking this voucher again", the previous saving
  renders as "Was −{amount}", and no current saving is claimed.
  The host marks the order total not-final in price-summary; this
  component never shows the old amount as current to keep the total
  looking settled.
- Resolving to applied with the same saving: one polite
  announcement, "Voucher rechecked. Saving still {amount}." No
  visual celebration, no pop, no confetti.
- Resolving to applied with a different saving: was/now block,
  section 7.5.
- Resolving to invalidated: section 7.5. The row does not vanish,
  does not move to the picker, and does not become a toast.
- Pending has a host-declared ceiling: if evaluation exceeds it,
  the host moves the card to error or unknown with a retry or
  continue-without-voucher path. The component shows "Still
  checking" text by 3 seconds of pending and never spins forever;
  the spinner is the custom `spinner-arc` key, 18px, static under
  reduced motion.

### 6.4 Error state

Malformed or contradictory data, or a host-declared `error`, renders
`error-cross` 18px, the kind word "Voucher unavailable", and a
specific body: what happened, the money effect ("No saving has been
applied from this voucher. Your total is unchanged."), and the next
action where one exists. No number, no percent glyph, no collect or
apply action. Error is distinct from ineligible (which is a normal,
fully rendered state) and from empty (which renders nothing).
Invalid data without a host error flag degrades per section 3.2;
it does not masquerade as a system error.

## 7. Coupon-box behaviour

### 7.1 Disclosure

Collapsed is the default presentation; expanded is host-controllable
via `expanded` and otherwise local presentation state. Toggling
emits `bz-coupon-toggle` with value and previous value. The
disclosure is inline content: Escape does not close it, focus never
moves on toggle, and expanding never scrolls the page. If an applied
voucher becomes invalidated while collapsed, the summary line
changes to the invalidated wording and the box does not auto-expand
under the user's fingers; the announcement carries the fact and the
summary invites opening. The one exception: a host-declared
acknowledgement-required invalidation at the final payment step may
expand the box on arrival at that step, before the user interacts,
never mid-interaction.

### 7.2 Order of regions

Applied rows, suggestion row, picker, code entry. This order is
DOM order, reading order, and visual order. Applied first because
money already committed outranks money available; code entry last
because typing is the fallback. A host may not reorder via slots;
slot assignment outside `applied` and `picker` is ignored and
validator-flagged in fixtures.

### 7.3 Stacking presentation

Policy is the host's; presentation is fixed:

- Exclusive group: picker cards in the group render as native radio
  inputs styled as cards, one tab stop per group, arrow keys move,
  the checked card is the applied or to-be-applied choice.
  Selecting a second voucher in the group is a replacement, and the
  replacement is announced with was/now saving before confirmation
  where the host requires confirmation, or immediately after with
  was/now where the host applies directly: "Replaced {old-title}
  saving {old-amount} with {new-title} saving {new-amount}."
- Stackable groups: native checkboxes styled as cards. A
  combination preview is pending until the host confirms the
  combined realised saving; the component never sums realised
  amounts itself, because caps and bases interact. While pending,
  the combined line reads "Checking the combined saving" with no
  figure.
- A combination yielding less than the best single voucher warns in
  words with both figures host-supplied, before confirmation.
- Disabled picker options stay visible with their reason and remain
  focusable so the reason is reachable by keyboard; they are never
  hidden to make the picker look cleaner. Sorting is the host's,
  under the wallet contract: usable by realised saving, then
  expiry, then smallest gap, expired and used collapsed last, never
  ranked by headline percent. The picker shows usable and
  collected-but-ineligible; expired and used do not enter checkout.

### 7.4 Auto-apply: suggest-only by default

- Default mode is `suggest-only`: the best host-ranked usable
  voucher is suggested with explicit Use and Not now actions.
  Nothing applies itself.
- Host-enabled `auto-apply` is permitted only for collected or
  public vouchers, never for typed codes, never for a voucher the
  user has not seen, and never by preselecting a payment method to
  chase a bank or provider offer. An auto-applied voucher renders
  as an applied row with origin stated ("Applied automatically
  from your vouchers") and one-tap Remove. Consumption happens at
  order placement, not at application; removing and re-adding
  before placement costs nothing and copy says so where space
  allows.
- Removing an auto-applied voucher suppresses re-suggestion of that
  voucher for the same cart context; the host owns that memory, the
  component emits the removal with origin so the host can honour it.
- Voucher-adjusted prices on product cards for uncollected vouchers
  are banned library-wide; nothing in this component licenses them.

### 7.5 Invalidation and was/now

Triggers are host-declared mutations: cart contents, delivery zone,
payment method, seller parcel composition. The sequence is fixed:

1. Applied card enters `pending` (section 6.3). Total not-final is
   the host's price-summary duty; the coupon-box summary reads
   "Rechecking applied vouchers" while any applied card is pending.
2. Same saving: quiet confirmation announcement only.
3. Changed saving: the applied row gains a was/now block —
   "Saving was {was-amount}, now {now-amount}. {reason}." — with
   the reason templated from the host reason code (below minimum
   after removal, cap reached, scope shrank, fee changed). The
   block persists until the host clears it or the user acknowledges
   where acknowledgement is required; it is not a toast and does
   not time out.
4. Invalidated: the row stays in the applied region, state word "No
   longer applies", warning family presentation, was saving shown,
   now saving stated as none, gap to restore stated exactly where
   the host can compute it ("Add {gap} more of {scope-label} to use
   it again"), and the money effect stated ("Your total increased
   by {was-amount}." where the host supplies the delta). Actions:
   host recovery where supplied, "Remove voucher", and
   "Acknowledge" where the host requires acknowledgement before
   place-order. The component never removes the row itself and
   never lets place-order proceed on a stale total silently; the
   acknowledgement gate is host-enforced, presentation is here.
5. Restored: if a later mutation makes the voucher valid again, the
   host returns it to applied and the announcement states the
   restored saving. Restoration is never silent either.

### 7.6 Collect-then-apply

- Collect intent emits and waits; the card enters a host-confirmed
  `collected` state only when the host sets it. Optimistic
  entitlement is banned for the same reason optimistic coupon
  amount is: the system must not display certainty it does not
  have. Pending collect shows the action in its pending form,
  label and width preserved.
- Guest account gate renders before the tap: a collectable card
  with `account-required` labels its action "Sign in to collect"
  and states why ("Vouchers are saved to your account"). Tapping
  emits the intent; the host routes to sign-in. The gate is never
  discovered after the tap.
- Collected-but-ineligible stays visible in wallet and picker with
  its reason and gap. Expiry moves the card to the expired group;
  nothing is silently deleted at any transition.

## 8. Typed-code entry and enumeration protection

### 8.1 Field contract

Per `inputs.md`: `type="text"`, `autocomplete="off"`,
`autocapitalize="characters"` presentation only where the host
declares case-insensitivity, otherwise `autocapitalize="off"`,
`spellcheck="false"`, no paste blocking ever, 16px value text so
iOS does not zoom. Enter submits the code only: it prevents form
submission, emits the submit intent, and never places an order.
The field is not form-associated and its value is never a submitted
form field; it is Class D data emitted once at intent.

### 8.2 Normalisation

On submit, and only on submit (the field shows what the user typed
while typing):

- Strip leading and trailing whitespace, strip internal spaces and
  hyphens only where the host declares `code-format="grouped"`,
  otherwise preserve internal characters.
- Strip zero-width characters (U+200B, U+200C, U+200D, U+FEFF)
  wherever they appear; pasted codes from chat apps carry them.
- Fold Bengali, Arabic-Indic, and fullwidth digits to ASCII.
- Preserve case in the emitted value unless the host declares
  `code-case="insensitive"`, in which case fold to uppercase.
  CSS uppercase presentation never changes the emitted value by
  itself; the legacy component's silent `toUpperCase()` on submit
  is a defect this spec removes (section 16).
- Empty after normalisation: no event, inline hint "Enter a code
  first", focus stays in the field. The apply button is never
  disabled into silence; it remains activatable so the hint is
  reachable, following the buttons pending/disabled law.

### 8.3 Enumeration protection

- One error for three facts: unknown code, code belonging to
  another account, and revoked code all render the identical
  `not-recognised` template, identical icon, identical placement,
  with no distinguishing detail, hint, or timing affordance in the
  component. Host obligations, stated in the component contract:
  constant-shape responses, per-account and per-IP rate limits,
  and lockout that itself renders the generic locked template
  without confirming any code exists.
- Errors that may be specific, because they reveal nothing about
  other accounts: malformed format against a host-declared pattern,
  expired code the user themselves collected, below-minimum for a
  recognised public code, already-applied, stack conflict with a
  named applied voucher, payment-method mismatch for a public
  offer. Where the host cannot prove the code is public or the
  user's own, it must use not-recognised.
- The component never suggests corrections, never lists similar
  codes, never confirms partial matches, and never echoes the typed
  code back in an error, a toast, an announcement, or a log-shaped
  event field beyond the single submit intent.
- Attempt counting and lockout are host state (`code-state="locked"`
  with a host unlock time); the component renders the locked
  template with the absolute unlock instant and disables submit
  with that reason visible. It does not count attempts locally,
  because a local counter is both bypassable and a leak.

### 8.4 Error taxonomy

Structured reason codes, whole-template messages, every error
stating its money effect. The host sets `code-state` and
`code-reason`; free-text host messages are not accepted, because
free text is how enumeration detail leaks.

| Reason code | Template shape |
|---|---|
| `not-recognised` | "That code was not recognised. Check the spelling, or use a voucher above. No saving was applied; your total is unchanged." |
| `malformed` | "Codes look like {format-label}. Check what you entered. No saving was applied." |
| `expired-own` | "That voucher expired {date-time} (Asia/Dhaka). No saving was applied." |
| `below-minimum` | "That code needs {gap} more of {scope-label} to reach its {minimum} minimum. No saving was applied yet." |
| `already-applied` | "That voucher is already applied above, saving {amount}." |
| `stack-conflict` | "That code cannot combine with {applied-title}. Remove it first, or keep the larger saving of {amount}." |
| `payment-method` | "That code applies when you pay with {method-label}. No saving was applied." |
| `locked` | "Code entry is paused until {date-time} (Asia/Dhaka) after several attempts. Your applied vouchers are unaffected." |
| `network-unknown` | "We could not check that code. Your total is unchanged and nothing was applied. Try again, or continue without it." |
| `account-required` | "Sign in to use that code, so the voucher can be saved to your account. No saving was applied." |

Presentation per inputs invalid state: danger border weight cue,
`error-cross` 16px, message row in `--bz-danger-text`, `aria-invalid`
present only while the error stands, typed value preserved for
correction, focus stays in the field, one polite announcement.
Warnings (below-minimum where the code is recognised and held for
the user) use the warning family and no `aria-invalid`, per inputs
section 4.8; the host chooses via `code-severity`. A failed attempt
never removes an applied voucher and never clears the picker.

### 8.5 Success

Host confirms by moving the entitlement to an applied row and
setting `code-state="applied"`. The field clears only on that host
confirmation, the success line renders inline with the realised
amount ("{title} applied. Saving {amount} on this order."), and
focus moves to the applied row heading only where the host declares
the flow requires it; otherwise focus stays and the announcement
carries the fact. No optimistic success, no success echo before
host confirmation.

## 9. Tokens and icons

Token names only. Values are canonical in `colour-light.md` and
`colour-dark-cvd.md`; appliers take literals from those tables into
the one alias block per component, body CSS uses private aliases
with no fallbacks, and no raw hex or primitive `--bz-p-*` token
appears in either file. Where a sibling spec named a voucher-specific
token, this spec does not adopt it (section 17, C2).

| Role | Token |
|---|---|
| Card and panel fill | `--bz-surface` |
| Page-context separation | `--bz-bg`, `--bz-surface-muted` for neutral state chips |
| Claim, formula, reason figures | `--bz-text` |
| Secondary meta, expiry, hint | `--bz-text-muted` |
| Entitlement border (dashed), control border | `--bz-border-strong` |
| Perforation divider, hairlines | `--bz-border` |
| Applied border, selected ring, secondary action label | `--bz-primary`, `--bz-primary-text` |
| Primary action fill and label, where emphasised | `--bz-primary`, `--bz-on-primary`, hover `--bz-primary-hover` |
| Calm info and COD-adjacent tint | `--bz-primary-soft` with `--bz-primary-text` |
| Applied and usable success pairing | `--bz-success-tint` with `--bz-success-text`, icon `--bz-success` |
| Ineligible and invalidated pairing | `--bz-warning-tint` with `--bz-warning-text`, icon `--bz-warning` |
| Code error pairing | `--bz-danger-tint` (summary only) with `--bz-danger-text`, icon `--bz-danger` |
| Sale element | `--bz-sale` with `--bz-on-sale`, at most one per card and only as the percent chip where the host surface already carries one; the card itself spends no sale colour by default |
| Focus | `--bz-focus-inner`, `--bz-focus-ring` double ring |
| Radius, control height, motion | radius md step, `--bz-control-height` clamped at the 44px floor, duration and easing tokens from the motion spec |

Marigold `--bz-accent` never appears; it is rationed to stars.
Saved violet `--bz-saved` never appears; a collected voucher is not
a wishlist item. Money is always `--bz-text`; savings are never
semantic-coloured, and the minus sign plus the word saving carry
the meaning.

Icon keys only, from the canonical manifest, decorative
(`aria-hidden`, `focusable="false"`), stroke 1.8, meaning always
paired with text:

| Key | Use | Size | RTL |
|---|---|---|---|
| `ticket` | Entitlement glyph: card header, disclosure, field adornment | 20 / 18px | keep |
| `percent` | Percent benefit marker beside formula, payment-line | 16px | keep |
| `coins` | Cashback marker | 18px | keep |
| `truck` | Free-delivery marker | 18px | flip |
| `check-disc` | Applied state | 18px | keep |
| `warning-triangle` | Ineligible, invalidated, warning code result | 16-18px | keep |
| `error-cross` | Code error, card error state | 16-18px | keep |
| `info-circle` | Terms and eligibility explanation where needed | 16px | keep |
| `clock` | Expiry inside 72 hours | 14px | keep |
| `calendar` | Collect-by / use-by in wallet history rows | 16px | keep |
| `lock` | Locked state | 16px | keep |
| `chevron-down`, `chevron-up` | Disclosure and terms state | 18 / 16px | keep |
| `copy` | Public code copy | 18px | keep |
| `spinner-arc` | Pending check | 18px | keep |
| `close` | Acknowledgement dismiss where a labelled button is not used; never the sole remove affordance | 16px | keep |

`ticket` renders only for a collectable, collected, usable, or
applied entitlement with terms reachable, per icons-status law; on
expired, used, and revoked cards it remains as the entitlement
silhouette with the state word, never recoloured or crossed out as
the only signal. `percent` renders only beside a floored percent
with cap and minimum in the same line. No `-fill` variant is used
except `check-disc` filled form for applied success where the
manifest allowlist permits; state is pill plus weight plus word,
never a filled ticket.

## 10. Motion

Duration and easing tokens only; transform and opacity only.
Disclosure and terms expansion: height is not animated; content
fades and translates 4px over the fast duration, or appears
instantly where the host layout would shift checkout totals.
Chevron rotates 180 degrees over the fast duration. State changes
cross-fade the state chip; amounts never count up, roll, or tick,
because a moving money figure is a claim changing under the eye.
No pop on apply, no confetti, no flying ticket, no shimmer on a
known card. Pending spinner rotates by transform; under reduced
motion it is a static arc with the word Checking. Reduced-motion
end states are identical in layout, focus destination, and words,
by media query and by host `motion="reduce"` override, which can
only add reduction.

## 11. API

Phase 1 grammar throughout: closed attribute types with one copied
parser per type, invalid renders unavailable or empty and never
zero or a default choice, no data defaults, identity echoed in
events, state attributes named `disabled` / `loading` / `error`,
every attribute has a camelCase property, pre-upgrade property
capture, controlled state, named slots only, private internals,
literal event names in `bz-entity-verb` form. Money attributes are
integer poisha with the explicit `-poisha` suffix; a float, a
decimal string, or a negative value where the field forbids it is
invalid data, not a rounding opportunity.

### 11.1 `bz-voucher-card` attributes and properties

| Attribute | Property | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `voucher-id` | `voucherId` | string | yes, for any render | none | Entitlement identity, echoed first in events |
| `title` | `title` | string | yes | none, never invented | Entitlement name, escaped data, not the claim |
| `benefit-kind` | `benefitKind` | enum section 3 | yes | none | percent / fixed / free-delivery / cashback |
| `benefit-percent` | `benefitPercent` | int 1-99 | per gate | none | Formula percent, host-floored where derived |
| `benefit-amount-poisha` | `benefitAmountPoisha` | money int | per gate | none | Fixed face value |
| `cap-poisha` | `capPoisha` | money int | per gate | none | Maximum benefit |
| `min-spend-poisha` | `minSpendPoisha` | money int | yes, may be 0 | none | Minimum eligible spend; 0 stated as no minimum |
| `realised-saving-poisha` | `realisedSavingPoisha` | money int | when evaluated | none | Host-evaluated saving for this cart; absent pre-cart |
| `previous-saving-poisha` | `previousSavingPoisha` | money int | pending / changed / invalidated | none | Was figure for was/now |
| `uncapped-saving-poisha` | `uncappedSavingPoisha` | money int | no | none | Host figure for cap-binding line |
| `cashback-amount-poisha` | `cashbackAmountPoisha` | money int | cashback evaluated | none | Evaluated credit, never a saving |
| `credit-window-label` | `creditWindowLabel` | string | cashback | none | Host credit timing in words |
| `funder` | `funder` | enum section 1 | yes | none | Who pays |
| `funder-name` | `funderName` | string | yes | none | Guarantor name in copy |
| `scope` | `scope` | enum section 1 | yes | none | Measurement scope |
| `scope-label` | `scopeLabel` | string | yes | none | Scope in words, e.g. seller or category name |
| `seller-id` | `sellerId` | string | seller scope/funder | none | Parcel identity, echoed in events |
| `eligible-subtotal-poisha` | `eligibleSubtotalPoisha` | money int | evaluated states | none | Same-scope basis figure |
| `gap-poisha` | `gapPoisha` | money int | below-minimum states | none | Host-computed shortfall |
| `delivery-method-label` | `deliveryMethodLabel` | string | method-scoped | none | Method condition in words |
| `payment-method-label` | `paymentMethodLabel` | string | method-conditioned | none | Payment condition in words |
| `state` | `state` | enum section 6.1 | yes | none | Host-evaluated lifecycle state |
| `reason-code` | `reasonCode` | closed enum section 5.3 | ineligible / invalidated / locked | none | Structured reason for templating |
| `reason-detail` | `reasonDetail` | string | no | none | Host detail appended after the template, escaped |
| `origin` | `origin` | enum section 1 | yes | none | collected / public / typed-code / auto-applied / granted |
| `stack-group` | `stackGroup` | string | in picker | none | Host stacking group identity |
| `stack-mode` | `stackMode` | enum exclusive / stackable | with stack-group | none | Presentation mode only |
| `selection-mode` | `selectionMode` | enum none / radio / checkbox | no | `none` | Picker selection presentation |
| `selected` | `selected` | boolean presence-only | selection modes | absent | Host-controlled selection |
| `collect-by`, `use-by` | `collectBy`, `useBy` | offset datetime | per gate | none, never invented | Distinct absolute deadlines |
| `server-now` | `serverNow` | offset datetime | for relative supplement | none | Clock-skew-safe now; client clock never used |
| `collected-at`, `used-at`, `revoked-at` | mirrors | offset datetime | history states | none | Past-tense facts |
| `order-label` | `orderLabel` | string | used state | none | Order reference in words |
| `terms-text` | `termsText` | string | one of terms forms | none | Full terms, rendered in disclosure |
| `terms-href`, `terms-label` | `termsHref`, `termsLabel` | url allowlisted, string | together | none | Terms link after text, never instead of it |
| `account-required` | `accountRequired` | boolean presence-only | no | absent | Guest gate before the tap |
| `acknowledgement-required` | `acknowledgementRequired` | boolean presence-only | no | absent | Host gate on invalidated / changed saving |
| `variant` | `variant` | enum section 4.2 | no | `full` | Presentational |
| `action-emphasis` | `actionEmphasis` | enum secondary / primary | no | `secondary` | Presentational, section 4.1 |
| `disabled`, `disabled-label` | `disabled`, `disabledLabel` | boolean, string | no | absent | Action disabled with reason; claim stays live |
| `loading` | `loading` | boolean presence-only | no | absent | Pre-data skeleton only |
| `error`, `error-label` | `error`, `errorLabel` | boolean, string | no | absent | Host-declared error, section 6.4 |
| `locale`, `numerals`, `motion`, `theme` | mirrors | enums | no | resolved | Catalog, numeral, motion, theme selection |

Property-only API: `publicCode` (string; a public campaign code the
host chooses to display with copy affordance; never reflected to an
attribute, never in event detail, never-log), `strings` (catalog
override object, partial merge per key, unknown keys ignored and
validator-flagged), and read-only derived `gate` (`passed`,
`degraded`, `empty`, with `missingFields`). A typed code is never
accepted by this component at all; it belongs to the coupon-box
submit intent and nowhere else.

### 11.2 `bz-coupon-box` attributes and properties

| Attribute | Property | Type | Required | Default | Meaning |
|---|---|---|---|---|---|
| `cart-context-id` | `cartContextId` | string | yes, for summary claims | none | Host cart identity; suggestion suppression and revalidation key |
| `applied-saving-poisha` | `appliedSavingPoisha` | money int | when applied exist | none | Host total of applied discount rows; component never sums cards |
| `applied-cashback-poisha` | `appliedCashbackPoisha` | money int | no | none | Host cashback total, stated as not deducted |
| `applied-count`, `usable-count`, `ineligible-count` | mirrors | count | for summary | none | Exact host counts; absent renders no count claim |
| `has-applied`, `has-picker`, `has-suggestion` | mirrors | boolean presence-only | no | absent | Slot presence declarations for headings |
| `auto-apply-mode` | `autoApplyMode` | enum suggest-only / auto-apply | no | `suggest-only` | Section 7.4; default is the safe mode |
| `expanded` | `expanded` | boolean presence-only | no | absent (collapsed) | Host-controlled disclosure where present |
| `code-state` | `codeState` | enum idle / checking / applied / error / locked | no | `idle` | Host-controlled typed-code outcome |
| `code-reason` | `codeReason` | enum section 8.4 | error states | none | Structured reason; free text not accepted |
| `code-severity` | `codeSeverity` | enum error / warning | no | `error` | Warning family for held recognised codes |
| `code-format-label` | `codeFormatLabel` | string | malformed template | none | Format in words, e.g. letters and numbers |
| `code-case` | `codeCase` | enum preserve / insensitive | no | `preserve` | Host case policy, section 8.2 |
| `code-format` | `codeFormat` | enum plain / grouped | no | `plain` | Internal separator stripping policy |
| `unlock-at` | `unlockAt` | offset datetime | locked | none | Absolute unlock instant |
| `heading-level` | `headingLevel` | enum 2-6, none | no | `3` | Disclosure heading level, presentational |
| `disabled`, `disabled-label` | mirrors | boolean, string | no | absent | Whole-box disable with reason; applied rows stay readable |
| `loading`, `error`, `error-label` | mirrors | boolean, string | no | absent | Section 6.2 / 6.4 behaviour |
| `locale`, `numerals`, `motion`, `theme` | mirrors | enums | no | resolved | As card |

Property-only API: `codeValue` (the typed string, memory-only,
never reflected, cleared only on host-confirmed application or
explicit host set to empty), `strings`, and read-only derived
`summaryKind` (which collapsed summary rendered). Slots: `applied`,
`suggestion`, `picker`, named only; no default slot. Host styling
through semantic tokens only; no `::part` hooks for claim, reason,
terms, or error, because per-part restyling is how disclosure gets
shrunk.

### 11.3 Controlled state

Lifecycle state, selection, amounts, counts, code outcome, and
lockout are host-controlled. Neither component mutates its own data
attributes, applies or removes a voucher locally, clears an applied
row, or advances a deadline. Intents emit first; the host confirms
by changing state; only then does presentation change. Disclosure
and terms expansion are presentation state, host-controllable where
the attribute is present. Reconnecting re-fires no transition,
announcement, or impression. Patch-in-place is mandatory: a state
change that replaces the focused node is a defect.

### 11.4 Events

Literal names only, `bubbles` and `composed` required, identity
first and unlocalised, no-op suppression everywhere, money as
integer poisha plus `currency: "BDT"`, change events carrying
`value` and `previousValue`. Cancelable only where the host may
veto a presentation consequence; money intents are not cancelable
because the host already owns the outcome by not confirming.

| Event | When | Cancelable | Detail |
|---|---|---|---|
| `bz-voucher-collect` | Collect or sign-in-to-collect activated | no | `voucherId`, `benefitKind`, `funder`, `scope`, `state`, `accountRequired` |
| `bz-voucher-apply` | Use / select activated | no | `voucherId`, identity fields, `realisedSavingPoisha` or null, `currency`, `origin`, `stackGroup` or null |
| `bz-voucher-remove` | Remove activated | no | `voucherId`, identity fields, `previousSavingPoisha` or null, `currency`, `origin` |
| `bz-voucher-acknowledge` | Acknowledge activated on changed / invalidated | no | `voucherId`, `value`, `previousValue`, `reasonCode` |
| `bz-voucher-copy` | Public code copy resolved | no | `voucherId`, `status` copied / failed; never the code |
| `bz-voucher-change` | Observed state or gate transition | no | `voucherId`, `value`, `previousValue`, `reasonCode` or null, `missingFields` when degraded |
| `bz-coupon-toggle` | Disclosure toggled | yes | `cartContextId`, `value`, `previousValue`, `origin` user / host |
| `bz-coupon-code-submit` | Typed code submitted | no | `cartContextId`, `code` (never-log, section 8.3), `origin` enter / button |
| `bz-coupon-suggestion-dismiss` | Not now activated | no | `cartContextId`, `voucherId` |

Legacy `bz-coupon-apply` and `bz-coupon-remove` are renamed at the
breaking release; no dual-emit of side-effecting intents. The
never-log warning ships in the README beside `bz-coupon-code-submit`
and `publicCode`: hosts must not log, persist, analyse, or place in
a URL any typed code, and the showcase event readout redacts it.

## 12. Responsive behaviour

Container thresholds, component-owned: below 360px the card footer
wraps and the coupon-box code row keeps field plus button on one
row down to 320px (field flexes, button holds 104px, label wraps
inside the button and grows it past 48px rather than truncating).
360-559px is the standard single-column card. At 560px and above,
the full card may place the action column at inline-end beside the
claim block (stub layout: claim and formula in the main column,
state chip and action in a 160px end column separated by the
perforation divider rotated to vertical), provided reading order
stays claim, formula, eligibility, expiry, terms, action. Picker
cards stack in one column inside checkout at every width; a
two-column picker is a wallet composition choice, never inside the
coupon-box, because comparison of realised savings is a reading
task. Desktop adds hover states and nothing else: same words, same
amounts, same disclosure, same targets. Mobile is not a reduced
claim. Text scaling to 200 percent at 320px: claim wraps, chip
wraps below, footer stacks, code field and button stack full width,
no overlap, no clipped Bangla, no horizontal scroll.

## 13. Dark, forced-colors, reduced-motion

Dark renders through the alias block with identical token names and
no role swaps: elevation by lightness tier, soft tints from the
canonical dark table, dashed entitlement border still
`--bz-border-strong`, applied border still primary family, money
still `--bz-text`. Theme precedence: `theme` attribute, then host
tokens, then OS preference, so a standalone file renders dark
correctly with no host tokens. Forced-colors: borders become
`CanvasText`, dashed border style is preserved (style survives
forced-colors and carries the entitlement meaning), applied state
adds a solid 2px `Highlight` outline plus the word Applied,
selected picker card uses `Highlight` background with
`HighlightText` only on the selection indicator, never over the
claim text, semantic icons keep their silhouettes with kind words,
focus ring becomes a solid `Highlight` outline, and
`forced-color-adjust: none` is banned in both files. Greyscale
screenshots must keep collectable, applied, ineligible,
invalidated, expired, and error distinguishable by word, border
style, and icon shape alone. Reduced motion per section 10.

## 14. Accessibility

- Semantics: card is an `article` labelled by its claim line;
  state word is text, not a badge image. Disclosure is a `button`
  with `aria-expanded` and `aria-controls`. Terms is a `button`
  with `aria-expanded`. Picker radio and checkbox cards use native
  inputs with the claim line as the label and formula, eligibility,
  and expiry in `aria-describedby`, so the reason for a disabled
  option is announced with the option. Code field label, hint, and
  message wiring per inputs section 8.3; `aria-invalid` only while
  an error stands; `aria-busy` on the pending region, with the
  status region outside the busy container.
- Keyboard: tab order is disclosure, applied row actions, suggestion
  actions, picker (one stop per radio group, arrows within; each
  checkbox a stop), terms buttons in card order, code field, apply
  button. Enter in the code field submits the code only. Escape
  closes nothing here; these are inline disclosures, not overlays.
  Focus is preserved across revalidation patches and returns to the
  disclosure if the focused row is removed by the host, never to
  the document body.
- Announcements: one polite live region per component instance,
  outside any busy container. Announced: applied with realised
  amount, removed, replaced with was/now, changed saving was/now,
  invalidated with gap and money effect, restored, code error
  template, collect confirmed, suggestion dismissed. Not announced:
  hover, terms expansion (the button state carries it), pending
  entry where the previous state was not applied, per-keystroke
  anything. Nothing is assertive; money facts at checkout are
  important, not emergencies, and assertive regions elsewhere in
  the library are reserved for safety.
- Names: accessible names spell taka, percent, and dates, preserve
  label-in-name for every button, and include the voucher title and
  state where two cards could otherwise share a name ("Remove Eid
  voucher, applied, saving 100 taka"). The typed code never appears
  in an accessible name or announcement.
- Targets: every interactive element at least 44px, code control
  and apply 48px, disclosure 56px. Adjacent targets keep 8px
  separation. The state chip is not interactive and never pretends
  to be.

## 15. Bangla and RTL

Locale resolution: `locale` attribute, ancestor `lang`, document
`lang`, English. Every user-facing string, aria-labels included,
comes from the catalog; Bangla templates are whole templates with
the same placeholders, reviewed for the voucher/code/promo
distinction in Bangla copy, not word-for-word substitution.
Numerals decoupled: money, percent, code, and dates' time figures
stay Latin tabular by default; prose counts follow the `numerals`
setting. Bangla line-height rises to 1.6 for claim, formula,
eligibility, terms, and message text; letter-spacing is zero on
Bangla and Arabic-script text, including the code field when the
value is not Latin. Uppercase transforms apply to Latin only.
Bidi isolation wraps every amount, percent, date-time, code, seller
name, and title; the code field and public code row are LTR by
design with `dir="ltr"` on the value element. RTL layout uses
logical properties throughout: stub column moves to inline-end,
footer action order follows reading order, `truck` flips, `ticket`,
`percent`, `coins`, `clock`, and semantic icons keep. Physical
property grep is clean outside the documented allowlist. Showcase
fixtures cover English and Bangla, Latin and Bengali numerals, LTR
and RTL, at 320px and desktop widths.

## 16. Migration from the legacy component

The legacy `bz-coupon-box` (130 lines) is replaced, not extended.
Deleted with no shim, at the one breaking release:

- `placeholder` default "Enter coupon code" and the "Have a coupon?"
  label: copy comes from the catalog; a placeholder is never the
  label.
- `status` idle / success / error plus free-text `message`: replaced
  by structured `code-state` and `code-reason` templates. Free-text
  host messages were the enumeration leak.
- `value` attribute reflecting the code: Class D data is never
  reflected. Replaced by property-only `codeValue`.
- Silent `toUpperCase()` and trim-only normalisation: replaced by
  section 8.2 with host-declared case and format policy.
- Dashed field border and accent-coloured ticket: dashed now means
  entitlement on the card; the field uses the solid inputs shell;
  marigold accent is banned outside stars.
- Applied chip showing the raw code with a small remove text
  button: replaced by the applied-row voucher card naming the
  entitlement, its saving, funder, and terms, with a 44px Remove.
- `bz-coupon-apply` / `bz-coupon-remove` events: renamed per
  section 11.4, identity-bearing, no dual-emit.
- 14.5px input text: 16px, iOS zoom law.

Showcase demo is one coherent labelled fictional scenario teaching
the cap: a fictional marketplace voucher, percent with cap binding
on a stated fictional cart, one ineligible seller voucher with an
exact gap, one cashback line not deducted, and a typed-code
not-recognised result. Fictional disclosure on the surface, exact
arithmetic, deadlines computed relative with the absolute end
shown, no demo claim presented as real, event readout redacting the
code.

## 17. Conflicts flagged for reconciliation

Recorded, not silently resolved by invention. Where this spec had
to choose to be implementable, the choice and its basis are stated;
seat 85 (token and manifest reconciliation) and audit seat 97 own
the final rulings named below.

- **C1, `coupon` icon key versus `ticket`.** The icon seats
  delivered both a `coupon` key and the `ticket` key that
  icons-status section 7.3 defines as the voucher glyph. Two glyphs
  for one entitlement invites drift. Side taken: `ticket` only, in
  both components; `coupon` is proposed for removal from the
  registry or reassignment to a non-entitlement meaning by seat 85.
- **C2, voucher colour tokens.** `badges-chips.md` names
  `--bz-voucher-soft` and `--bz-voucher-text` with literals; the
  canonical colour tables define neither, and the design-integration
  ruling makes badge literals interface illustrations only. Side
  taken: no voucher hue. Entitlement is carried by dashed border,
  ticket silhouette, and words; semantic pairings come from
  canonical success, warning, danger, and primary tokens. If seat
  85 ratifies a voucher pair inside the 52-token cap, it replaces
  the neutral state-chip pairing only, never the claim text.
- **C3, delegatesFocus.** Phase 1 research lists coupon-box among
  single-primary-control components eligible for delegatesFocus.
  The redesigned box is a multi-control composite (disclosure,
  rows, picker, field). Side taken: no delegatesFocus; internal
  focus landing follows section 14. The Phase 1 list described the
  legacy single-field box.
- **C4, form association.** Phase 1 requires form association for
  the ten form components without naming them in the integration
  record. A typed code is Class D and must not submit as a form
  field. Side taken: coupon-box is not form-associated; Enter
  submits the code intent only. If audit counts it among the ten,
  association must be value-free (validity participation only).
- **C5, percent without cap.** Phase 1 requires cap pairing in
  presentation; it does not explicitly ban an uncapped programme.
  Section 3.1 bans rendering one. Side taken: presentation law over
  programme convenience; a host with a genuinely uncapped offer
  presents the evaluated fixed amount. Flagged because it constrains
  host marketing, deliberately.
- **C6, applied saving total.** The coupon-box summary needs an
  applied total the component must not compute by summing slotted
  cards. Side taken: host supplies `applied-saving-poisha`; fixture
  validation checks it against slotted rows, runtime does not.
  Summing in-component would violate the never-evaluates law when
  caps interact.
- **C7, auto-apply default.** BD marketplace practice is aggressive
  auto-apply; Phase 1 ratified suggest-only as the default with
  host opt-in. Side taken: Phase 1, unchanged. `auto-apply-mode`
  defaults to `suggest-only` as a mechanical safety default, the
  one default in this spec that is policy rather than presentation,
  justified because the alternative spends the user's entitlement
  without a tap.
- **C8, wallet ownership.** Phase 1 proposed `bz-voucher-wallet`
  alongside the card; this seat's slice is coupon-box plus card.
  Wallet filtering, tabs, sorting, and empty states are not
  specified here beyond the card contract and the sorting rule
  restated in section 7.3. A wallet seat or audit must own the
  shell; the card must not grow wallet behaviour to fill the gap.
- **C9, chip versus card on product surfaces.** Badges-chips 4.11
  gives the voucher chip collect and terms affordances in its
  geometry row, while Phase 1 makes the card the one rendering
  everywhere a user acts. Side taken: chip is non-interactive
  summary; any collect, apply, or terms interaction renders the
  card. The chip's dashed geometry and copy rules stand.
- **C10, acknowledgement gate.** Phase 1 requires was/now and
  invalidated-kept-visible, and free-delivery research requires
  checkout acknowledgement when a fee appears. Whether an
  invalidated voucher must block place-order until acknowledged is
  a host checkout policy. Side taken: presentation and event here,
  gate enforcement host-side, `acknowledgement-required` opt-in.
  Audit may ratify making it mandatory at the final step.

## 18. Acceptance checks for appliers

Each check is measurable in CI or in the standalone fixture.
"Render" means the shadow DOM and computed layout of the single file
copied alone outside the repository tree, zero console errors, zero
network beyond the one file.

### 18.1 Honesty gates

- CV-01: With no attributes, and with each of voucher-id, title,
  benefit-kind, funder, scope, and state removed in turn, the card
  renders nothing: no surface, border, icon, chip, or action. Grep
  finds no default percent, amount, code, deadline, funder, or
  title constant in either file.
- CV-02: Percent without cap, percent without minimum, cashback
  without credit window, free-delivery without scope label, and any
  benefit without terms each render the degraded card with no
  number, no percent glyph, and no collect or apply action;
  `gate.missingFields` names the removed field.
- CV-03: `min-spend-poisha="0"` renders "no minimum spend"; absent
  minimum renders no number. A float, negative, or decimal-string
  money attribute renders degraded or empty, never a rounded
  figure. Realised saving of 0 in state usable renders error, not
  a zero saving.
- CV-04: Cashback in every variant states funder, credit window,
  and not deducted today; no cashback figure appears in a saving
  column, with a minus sign, or subtracted in any fixture total.
  Grep finds no code path mapping cashback amount into a saving
  field.
- CV-05: No arithmetic on money exists in either file beyond
  formatting: grep for subtraction, multiplication, and division
  over poisha values is clean outside the formatter; the component
  never sums applied rows, never derives gap, percent, uncapped
  figure, or combined saving.
- CV-06: Banned-copy grep (section 5.7) over defaults, catalog, and
  fixtures is clean. No emoji codepoint exists in either file;
  icons are referenced by the section 9 keys only; no host SVG,
  image, or art URL is accepted. No raw hex, primitive token, or
  marigold token appears in body CSS.

### 18.2 States and lifecycle

- CV-07: All eleven states render their section 6.1 state word,
  action set, and presentation; ineligible shows exact reason and
  gap with formula leading; expired and used show distinct
  past-tense lines; locked shows `lock` plus condition; revoked
  names funder and date.
- CV-08: Collect, apply, and remove clicks emit intents and change
  no rendered state until the host sets it; pending collect keeps
  label and width; guest collectable labels the action "Sign in to
  collect" before any tap.
- CV-09: Applied to pending keeps the row in place, labels the old
  saving as was, claims no current amount, and preserves focus on
  the row's remove button across the patch. Pending past 3 seconds
  shows still-checking text; the spinner is static under reduced
  motion.
- CV-10: Changed saving renders the was/now block with reason and
  persists until host clear or acknowledgement; invalidated stays
  in the applied region with gap, money effect, and actions, and
  survives collapse and re-expansion of the box; restored announces
  the restored saving. No transition is silent and none is a toast.
- CV-11: Error state shows error-cross, kind word, money effect,
  and next action with no number or action; degraded, empty, and
  error renders are pairwise distinct in fixture screenshots.

### 18.3 Coupon-box composition

- CV-12: Collapsed summary priority holds across fixtures: applied
  saving beats usable count beats ineligible count beats neutral
  invitation; the raw wallet total never renders; applied cashback
  is appended as not deducted, never added to the saving figure.
- CV-13: Expanded DOM order is applied, suggestion, picker, code
  entry; empty slots render no heading; code entry is last at
  320px and desktop; disclosure toggle moves no focus, scrolls
  nothing, and Escape does not close it.
- CV-14: Exclusive group renders native radios with one tab stop
  and arrow movement; replacement announces was/now saving;
  stackable combination shows pending with no summed figure until
  host confirmation; a worse combination warns with both figures
  before confirmation; disabled picker options are visible,
  focusable, and reason-bearing.
- CV-15: Default mode suggests and applies nothing. Auto-apply
  fixture: only collected or public vouchers auto-apply, origin is
  stated, Remove is one tap, typed codes never auto-apply, no
  payment method is preselected, and removal suppresses
  re-suggestion for the cart context via the emitted origin.
- CV-16: Discount-below-threshold fixture states saving, shortfall,
  fee, and net saving with host figures before confirmation.

### 18.4 Typed code

- CV-17: Normalisation vectors pass: surrounding whitespace,
  zero-width characters, Bengali and fullwidth digits fold as
  specified; case is preserved by default and folded only under
  `code-case="insensitive"`; grouped separators strip only under
  `code-format="grouped"`; empty after normalisation emits nothing
  and shows the hint with focus retained.
- CV-18: Unknown, other-account, and revoked fixtures render
  byte-identical not-recognised message, icon, and placement; no
  error, announcement, accessible name, or event other than the
  submit intent contains the typed code; the code appears in no
  attribute, URL, storage, or console output in the fixture run.
- CV-19: Each section 8.4 reason renders its template with money
  effect; typed value survives failure; applied vouchers survive
  every failure; locked renders the absolute unlock instant with
  submit disabled and reason visible; network-unknown offers retry
  and continue-without paths.
- CV-20: Enter in the field emits exactly one submit intent and no
  form submission; success clears the field only after host
  confirmation and announces the realised amount inline.

### 18.5 Geometry, themes, motion

- CV-21: At containers 320, 360, 400, 560, 768, and 1024, English
  and Bangla, LTR and RTL, all variants and states: no horizontal
  scroll, no truncated claim or reason, paddings and targets match
  section 4 within 1px, footer wraps as specified at 320, money
  figures never break internally.
- CV-22: Dark theme renders with identical token names and no role
  swaps, standalone with no host tokens; forced-colors render
  matches section 13 with dashed style preserved and no
  `forced-color-adjust: none`; greyscale screenshots keep the six
  named states distinguishable by word, border, and shape.
- CV-23: Reduced motion by media query and by host override
  separately: disclosure, terms, and state changes reach identical
  end states and focus destinations with no translation, rotation,
  or spinner motion; amounts never animate in any mode.
- CV-24: At 130 and 200 percent text, 320px container: claim,
  formula, eligibility, terms, and error fully readable; buttons
  grow; code row stacks; no overlap or clipped Bangla.

### 18.6 Accessibility, localisation, API

- CV-25: Exactly one polite live region per instance, outside the
  busy container; announcements match section 14 for apply, remove,
  replace, change, invalidate, restore, collect, and code error;
  nothing assertive; accessible names spell taka and percent and
  preserve label-in-name; the typed code appears in no name.
- CV-26: Keyboard-only run completes disclosure, picker selection
  in both modes, terms, code entry, apply, remove, and acknowledge
  with visible double-ring focus, unclipped at every width, and
  focus return to the disclosure when the focused row is removed.
- CV-27: Bangla locale with Latin and Bengali numerals, RTL with
  Bangla and Latin titles: line-height 1.6, letter-spacing zero on
  Bangla, amounts and codes bidi-isolated and unreordered, `truck`
  flipped, `ticket` and `percent` kept; physical-property grep
  clean outside the allowlist.
- CV-28: Every attribute in sections 11.1 and 11.2 has a working
  camelCase property, pre-upgrade capture works including
  `publicCode`, `codeValue`, and `strings`, booleans are
  presence-only, `gate` and `summaryKind` are read-only, and
  unknown data enums render empty while unknown presentational
  enums render the narrow neutral default.
- CV-29: Events are literal-named, bubble, are composed, carry
  identity first and integer poisha plus currency, fire once per
  transition, and do not re-fire on reconnect; legacy event names
  and attributes are absent with no shim; manifest cross-check
  passes both directions for attributes, events, detail keys, icon
  keys, and states; README documents every attribute and event
  including the never-log warning.
- CV-30: Showcase scenario is labelled fictional, arithmetic exact,
  cap binding demonstrated, cashback not deducted, ineligible gap
  exact, code readout redacted, and no demo voucher is presented as
  real or collectable outside the fixture.

## 19. Key decisions summary

1. One entity, orthogonal fields: benefit, funder, scope, stack
   group, lifecycle, origin. No offer-card, no tender in discount
   clothing, cashback never subtracted today.
2. The host evaluates; the library renders. Realised poisha leads,
   formula second, percent never without cap and minimum, no
   arithmetic beyond formatting, no clamping, no summing.
3. Voucher is the entitlement, coupon code is the typed string,
   promo is the campaign. The vocabulary is validator-enforced in
   copy, attributes, and events.
4. Coupon-box order is applied, suggestion, picker, code entry
   last; collapsed summary carries applied saving or
   usable-for-this-cart count, never the raw wallet total.
5. Auto-apply defaults to suggest-only. Host opt-in covers
   collected or public vouchers only, visible with one-tap remove,
   consumed at order placement, never typed codes, never payment
   preselection.
6. Mutation means pending, then was/now or invalidated-kept-visible
   with the gap to restore. No silent total change, no toast for
   money facts, acknowledgement presentation here and gate
   enforcement host-side.
7. Typed codes are Class D: normalised on submit, case preserved
   unless the host declares otherwise, emitted once, never
   reflected or logged, and not-recognised merges unknown,
   other-account, and revoked against enumeration.
8. Collecting claims the entitlement; it does not apply it or
   guarantee eligibility. Collect-by and use-by are distinct
   absolute Asia/Dhaka deadlines, relative phrasing a supplement
   inside 72 hours, no countdown on a card.
9. Dashed border plus ticket silhouette plus state word carry the
   entitlement; no voucher hue, no marigold, money always in text
   colour, terms behind a 44px disclosure on the same surface.
10. Legacy free-text message, reflected code value, silent
    uppercasing, dashed field, and code chip are deleted with no
    shim at the breaking release.
