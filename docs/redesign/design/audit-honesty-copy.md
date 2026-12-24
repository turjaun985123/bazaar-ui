# BazaarUI redesign — audit: honesty copy

Designer seat 99 of 100, Phase 2 design audit. Design specification
only; no product code is authorised by this file.

Scope audited: `docs/redesign/research-integration.md` (Phase 1
honesty and dark-pattern directives), `docs/redesign/design-integration.md`
(batches 1-8), and the 96 specifications under
`docs/redesign/design/` as they stood at audit time, with emphasis on
every user-facing copy pattern: banned vocabulary, urgency and
scarcity, discount and reference price, rating and review, stock,
delivery/fee/ETA, trust and assurance, coupon/voucher/cashback,
consent and decline, error, empty and loading, showcase and README
claims, and demo-data disclosure.

## 0. Verdict vocabulary and headline result

- **SP — structurally prevented.** The misleading rendering is
  unrepresentable, or renders nothing / a qualified form, because of
  schema shape, closed enums, derived values, or gating. A host
  cannot produce it through the component API even with hostile data,
  except by lying inside a field the component must trust.
- **CR — copy-rule only.** Prevention depends on banned-vocabulary
  lists, catalog templates, fixture greps, or host contract. The
  rendering is representable; a rule says it must not be authored.
- **GAP.** A spec still permits a misleading rendering, a validator
  rule does not cover a list a component spec claims is enforced, or
  two specs disagree in a way an applier could resolve dishonestly.

Headline: the money, stock, rating-denominator, consent, and
claim-gating cores are genuinely structural — this corpus does not
rely on tone guidance where a schema could decide. The weaknesses
are at the edges, and they are consistent: (1) the validator COPY
union is narrower than the union of lists the component specs claim
are validator-enforced; (2) runtime host free text is scanned on
trust and newsletter surfaces but not on promo, toast, notification,
empty, error, delivery, payment, or product-title surfaces;
(3) Bangla banned equivalents are drafted, partial, and unreviewed,
so every Bangla verdict below is provisional; (4) a small number of
renderings are honest in arithmetic and still misleading in
implication (struck MRP, compact rating without visible denominator,
"up to" at a 10 percent floor, optional trust-claim expiry).

Gap count: **18** (G01-G18, section 4). Validator COPY additions
proposed: **80** exact constructions (A01-A80, section 5), plus
four rule-shape amendments (section 5.9) that are not counted as
constructions.

## 1. Banned-vocabulary union, as delivered

### 1.1 The lists and where they live

| Source list | Location | Contents (exact) | Enforcement claimed |
|---|---|---|---|
| Footer | `component-market-footer.md` 6.4 | secure payments; easy returns; 100% safe; 100% genuine; trusted by millions; fast delivery; fair prices; nationwide COD; guaranteed delivery; best prices; risk-free; hassle-free | Runtime rejection of the item; validator failure in fixtures |
| Badges-chips additions | `badges-chips.md` 4.5 | trusted seller; 100% safe; genuine guaranteed; secure payments; easy returns; trusted by millions; fast delivery; fair prices; nationwide-COD slogans | Validator-enforced |
| Seller additions | `component-seller-card.md` 7.4 | Footer list plus trusted seller; verified seller as bare label; top seller without named source and date; best seller as quality claim | Runtime rejection; validator in fixtures |
| Trust union | `component-trust-badge-assurance.md` 3.1 | Footer + badges + seller, plus secure checkout; safe payments; hassle-free returns; 100% authentic; 100% original; authenticity guaranteed; trusted by thousands; COD everywhere; buyer protection as bare scope handled by limit-shape, not phrase ban | Runtime claim rejection; TRB-04 grep; shared constant hash-checked against validator |
| Newsletter | `component-newsletter-push-optin.md` 3.4 | Confirmshaming constructions; decline labels outside closed set (Not now / No thanks / Skip / Unsubscribe / Turn off); never miss out; exclusive deals just for you without scope; subscriber counts without as-of (no count field exists); we will not spam you; 100% safe; risk-free; guaranteed anything; countdowns and offer-ends-soon without absolute deadline; seats-left/stock language on signup; by-subscribing-you-also-agree bundling | Validator in strings/host fields/demo; runtime rejection of that purpose or card |
| Stock | `component-stock-status.md` 7.5 | hurry; selling fast; almost gone; limited stock without exact count in same sentence; only a few left; selling out; high demand; people are viewing; in {n} carts; last chance; don't miss out; will sell out; reserved for you without valid hold; guaranteed in stock; 10+ in stock and any banded count | Validator greps showcase/demo; host production strings are host legal responsibility (stated in the spec itself) |
| Countdown | `component-flash-sale-countdown.md` section 5 (banned copy) | hurry; limited time only without absolute end; almost gone; exclamation-driven urgency; viewer/demand claims, in host heading | Validator greps defaults and fixtures |
| Promo | `component-promo-banner.md` 7.2 and claim gating | Bare for you / picked for you and equivalents; heading stating a percent or money pattern (validator-flagged in fixtures); confirmshaming in catalogs/fixtures | Catalog/fixture grep; heading number is not runtime-parsed |
| Coupon/voucher | `component-coupon-voucher-card.md` 5.7; `component-voucher-wallet.md` section 2 | hurry; almost there; unlock; you are losing; don't miss; limited time without absolute end in same block; up-to percent without promo substantiation; free attached to an amount; guaranteed saving; confirmshaming dismissal; wallet adds almost gone, selling fast, others are collecting, grab it, do not miss out, free money, and any countdown/viewer/sold-progress figure on a wallet surface | Validator grep over defaults, catalog, fixtures |
| Free-delivery | `component-free-delivery-progress.md` 0.5, 0.9 | almost there; hurry; unlock; don't miss; only X away from FREE; loss framing; countdowns; exclamation pressure; filler-item pushing; unqualified Free delivery; FREE in all caps and exclamation marks in headline templates | Validator greps defaults and fixtures |
| Empty / wishlist / variant / quantity | `component-empty-state.md` section 2; `component-wishlist.md` section 2; `component-variant-picker-selector.md` 7.4; `component-quantity-stepper.md` QS-06 | hurry; almost gone; selling fast; others are viewing; do not miss out; countdown/viewer figures; wishlist adds price may go up, save before it is too late, sold-progress; variant adds limited stock without exact count, only a few left, one size fits all; apology-only headings; confirmshaming secondary labels | Validator-enforced in templates/fixtures (claimed) |
| Error | `component-error-summary-alert.md` 3.2 | Something went wrong / An error occurred / Error alone; Invalid input / Invalid naming no field or rule; Please try again with no cause/effect/changed condition; bare Payment failed / Payment unsuccessful with no money state; Check your details / Fix the errors below as only guidance; confirmshaming dismiss; fake-urgency error copy; blame copy; invented clocks (refunded in 7 days, try again in 5 minutes, we will email you shortly) without structured clock/trigger/channel | Validator-enforced in catalogs and fixtures (claimed) |
| OTP | `component-otp-verification.md` 5.6 | OTP as user-facing copy; Invalid code / wrong OTP / error occurred as complete messages; hurry; expires soon without real expiry line; bank-grade; military-grade; 100% secure; blame copy | Spec rule; no named validator rule in the OTP spec |
| Return/refund | `component-return-refund.md` section 0 | easy returns; hassle-free; no questions asked (slogan never renders even if condition is unconditional); money-back guarantee without the five facts in same block; instant refund unless same-instant settlement fact; secure payments unqualified; refund in progress without a clock state; processing as status word without named stage and date; as soon as possible; shortly; soon as date substitute; percent-complete for a refund | Validator-enforced in components and fixtures (claimed, section 16) |
| Order timeline | `component-order-timeline.md` sections 5 and 16 | arriving soon; on its way as ETA; fast delivery; easy returns; percentage-complete | Validator grep (claimed) |
| Compare | `component-compare-tray-table.md` acceptance | score, best, winner, recommended, wins-count patterns in rendered DOM and fixtures | Grep (claimed) |
| Privacy | `system-privacy.md` 12.3, BZV-PRI-011 | anonymous for ID/guest data; fully private; bank-grade; military-grade; we never collect anything as host claim rendered by a component; GDPR compliant or any named-law compliance claim for the library; secure as unqualified component property; invented privacy policy link | Validator COPY scan (BZV-PRI-011) |
| Documentation | `system-docs-readme.md` 8.2 | Trust list in full, plus best/fastest/lightest/lightweight without generated byte size, blazing, awesome, amazing, beautiful as quality claim, production-ready, battle-tested, enterprise-grade, world-class; popular, widely used, trusted by, loved by, industry standard, de facto; current/latest/modern/cutting-edge/state of the art/next-generation as claims; coming soon, planned for, will support, roadmap; free without licence context; compliant/conformance/certified and any WCAG level as a claim; minimising words simply/just/easily/effortless/seamless hiding work (8.1) | Same enforcement as trust list (claimed) |
| Showcase home | `showcase-home.md` 3.3 | Superlatives without measured comparator; urgency words; free without licence context; production-ready; battle-tested; awesome; any non-generated numeral in hero | Validator-enforced banned-copy tiers (claimed) |
| Bangla drafts | `system-bangla-strings-glossary.md` 6.5 | Draft scan entries for secure payment/checkout, easy/hassle-free returns, risk-free, 100% safe/genuine/authentic/original, genuine/authenticity guaranteed, guaranteed delivery, trusted/verified seller, trusted by millions/thousands, top/best seller, best/fair prices, fast delivery, nationwide COD slogan, never miss out, we will not spam you, guaranteed as construction. All speaker-review-required; morphological variants explicitly still owed | Scan data once reviewed; unreviewed count printed (validator section 11) |
| Bangla decline set | `system-bangla-strings-glossary.md` 6.4 | Five-plus-two drafted 1:1 set; newsletter spec had delivered one phrase and banned a second polite form as apology framing; parity side taken, reviewer may shrink English instead | Decline keys resolve only to closed sets (Bangla spec section 5, item 7) |

### 1.2 What the validator actually unions

`system-validator.md` section 11 defines BZV-COPY-001 as the union of
"trust/footer/badges/seller/newsletter/promo/countdown lists", plus
coupon theatre (scratch card, spin wheel as signup mechanics),
unlock as signup gate verb, and one-size-fits-all. BZV-COPY-002 adds
constructions: numeric absolute adjacent to a quality word;
superlative adjacent to seller/shop/price/delivery; scarcity count
without structured stock fields; countdown/urgency copy in a
component with no real-deadline field; free as price claim without a
structured reason field in the same record. BZV-COPY-003 review-flags
guaranteed, free, best, trusted, secure, safe, fast, exclusive,
limited, genuine, authentic, verified, protection, premium, official
as standalone claims, each needing an allowlist entry with context
and reason. BZV-COPY-004 covers decline labels, pre-checked consent
in fixtures, and incentive adjacency. BZV-COPY-005 covers catalog
completeness and consent template placeholders. BZV-COPY-006 covers
demo-data shape.

Normalisation (validator section 11; trust 3.2): Unicode case-fold,
whitespace collapse, punctuation strip between words, hyphen/space
folding, percent sign and the word percent folded to one form,
Bengali digits folded to Latin for numeric absolutes, zero-width
characters stripped for matching. Bangla equivalents are scanned
against every string regardless of locale; locale never selects the
list. Scope: components, showcase, index.html, README, demo data,
fixtures, strings catalogs. `docs/**` is exempt from COPY so specs
can list the phrases they ban; the banned list lives as one data
constant, replicated into runtime components and hash-checked
(TRB-04 precedent), so runtime and validator lists cannot drift.

Verdict on the union itself: **GAP (G01, G02, G03)**. The validator
union omits most of the stock, coupon, wallet, free-delivery, empty,
wishlist, variant, error, OTP, return, timeline, compare, privacy,
documentation, and home lists above, even where those specs say
"validator-enforced". Privacy is the honourable exception because
BZV-PRI-011 names its own scan. Everything else in the table that is
not in COPY-001/002/003 is currently a promise without a rule.

## 2. Pattern-by-pattern audit

### 2.1 Urgency and scarcity language — SP for structure, CR/GAP for words

Evidence: `component-flash-sale-countdown.md` sections 1, 4, 5, 6.6
(real offset-bearing ends-at only; absolute end always beside
remaining time; ended/sold-out persist and never restart; sold
progress only from real sold/allocated counts with updated-at, stale
hides the bar; no viewer counts, no seeded bars);
`component-promo-banner.md` 4.2, 4.5, 7.3, 10.3 (percent-off,
amount-off, voucher-collect always time-boxed; ongoing claims
disclose that state and never carry countdown or urgency copy;
banner, countdown, and art expire together; changed version without
changed note is suppressed by the slot); `component-stock-status.md`
sections 5-7 (section 2.4 below); `component-delivery-options.md`
law 8 (no countdown to cutoff, cutoff is a stated date/time, tone
identical at any distance); `component-voucher-wallet.md` section 2
(expiry is an absolute fact, expiring-soon is absolute first,
relative supplement second, no ticking countdown);
`component-free-delivery-progress.md` 0.5; `component-wishlist.md`
section 2; `component-empty-state.md` section 2.

Structurally prevented: evergreen timers (no duration attribute, no
per-visitor deadline, no page-load computation), fake viewer counts
(no field), seeded sold bars (counts plus freshness required),
restarting sales (same campaign version cannot convert back to
live), countdown on ongoing claims, urgency escalation styling
(no pulse/flash/sale colour in countdown).

Copy-rule only: the words themselves. "Hurry" in a host promo
heading, toast title, notification body, empty-state label, or
product title is representable today; only fixture/catalog greps
and COPY-001's partial list stand against it (G04). Exclamation-driven
urgency is banned in countdown and free-delivery headline templates
but has no validator construction (A19).

Still permitted misleading renderings: a real deadline for a
worthless offer is still pressure, and the corpus correctly treats
that as host truth, not component dishonesty — but the heading can
amplify it ("Mega blast ends tonight") with no runtime scan (G04,
G08). Stock threshold policy can be set to 10 category-wide so
"Only 10 left" renders in warning tokens on every card; threshold
basis is disclosed in detail and in the accessible name, not on the
card chip (`component-stock-status.md` 5.3), so the card reader sees
pressure without its policy basis (G17).

### 2.2 Discount and reference-price claims — SP, with one implication gap

Evidence: `component-price-tag.md` sections 3-4, 7.4 (reference
without valid kind renders nothing; closed enum lowest-30d / mrp /
previous; only lowest-30d generates percent or save; percent floored,
capped 99, suppressed on cards below 5 percent; save amount exact
integer poisha; percent never without its basis nearby; one
reference per price; previous requires reference-at date; EMI
detail-only with total payable and extra cost, bare "EMI from X/month"
banned, 0 percent only when total equals cash price);
`badges-chips.md` 4.3 (discount chip same gating, placement in price
row, never media overlay); `component-promo-banner.md` 4.1-4.4
(structured claim fields, explicit cap/minimum/code/stacking states
so absence never defaults to the generous reading, up-to
substantiation at least 10 percent at maximum with counts disclosed,
claim line and disclosure generated from templates, no host free
text inside either); `component-coupon-voucher-card.md` section 3
(percent never without cap and minimum in same line; no uncapped
percent presentation); `component-price-summary.md` 6.4 (no savings
total that double-counts); `system-docs-readme.md` DOC-C06 (discount
claim CI-proven, example arithmetic validator-checked).

Structurally prevented: inflated-MRP percent, unlabelled was-price,
percent without basis, rounded-up percent, reference stacking,
range discounts, EMI monthly-only framing, banner percent applied
to card prices.

Copy-rule only: the host attestation that lowest-30d really is the
lowest price for same seller and variant over a full 30-day window
(price-tag 3, rule 4, states the component cannot verify history),
and promo claim-percent being floored by the host against lowest
price in prior 30 days (promo 4.1). These are trust-the-host fields;
fixtures must model them honestly, production cannot be checked by
the library.

Still permitted misleading renderings: **struck MRP and struck
previous price still imply a saving** even though no percent or save
line renders (G06). An MRP of 2,000 beside a price of 1,000 is
labelled and unpercented, and a buyer still reads "half price". The
spec calls this making inflated MRP unrepresentable; it makes the
arithmetic unrepresentable, not the implication. Previous-price date
may be omitted visibly on card if the accessible name carries it
(price-tag 3, rule 3), so the sighted card reader gets an undated
was-price. "Up to" at the 10 percent floor means 90 percent of
eligible items are below the headline; counts are disclosed in the
disclosure row, but the headline number is the maximum (G08).

### 2.3 Rating and review presentation — SP in summary, GAP on card

Evidence: `component-rating-stars-summary.md` sections 1, 3, 6, 7
(one verified-delivered denominator; no host average or total
attribute exists, average derived from five-count distribution;
exact-share histogram, never max-normalised; average numeral capped
4.9 unless unanimous, mirrored 1.1 floor; pooling disclosed in words
under the average with scope switch; excluded counts required
fields, absence is invalid not zero; small-sample caution lines and
percent suppression below 10; negative-share callout at 25 percent
with total and count floors; counts exact, never compacted);
`component-review-card.md` sections 1, 5 (disclosure before
persuasion; incentivised/affiliated band above rating; verification
tiers, no boolean verified; variant purchased, mismatch line;
buyer photos only, labelled; seller response cannot edit or demote;
identical geometry for critical reviews); `badges-chips.md` 4.5
(verified-delivery chip only for delivered tier, ordered renders no
chip and is excluded, incentivised/affiliated labelled and excluded,
review gating banned); `component-seller-card.md` sections 4-6
(five metrics, no composite, all five or none, fraction before
percent, adversarial rounding, attestation schema with expiry);
`component-qa-item.md` via Phase 1 (identity/experience/correctness
separated, closed answerer-role vocabulary, SLA claims carry
denominator and window).

Structurally prevented: host-supplied average, max-normalised
histogram, 5.0 perfection theatre, silent pooling in the summary,
incentivised reviews inside the average, boolean verified, seller
composite score, cherry-picked metric subset.

Copy-rule only: host tiering truth (delivered scan or COD collected),
host completeness assertion for "every rating received is counted",
review-gating as host behaviour the component must not assist
(rating spec 8.6) — the library cannot stop a host soliciting only
happy buyers off-component.

Still permitted misleading renderings: **the product card and compact
rating show average and count with no visible scope, pooling, or
verified-delivered denominator** (`component-product-card.md` 5.2:
average and count are a pair, headline average is host's
verified-delivered figure, card does not re-scope; compact form
moves exact count to accessible name only). A pooled all-sellers
4.8 (12) on a card reads as this-item, this-seller. Standalone
`bz-rating-stars` count is present only when host supplies it
(rating spec 3.1), so stars plus numeral with no denominator is
representable outside the card recipe (G07). Aspect averages are
host-supplied values with host-asserted unanimity, a weaker gate
than the derived headline average.

### 2.4 Stock claims — SP

Evidence: `component-stock-status.md` sections 1, 4-8 (exact count
only; unknown is default; freshness ceilings fresh/stale/expired per
claim kind judged against host server-now; stale qualified in same
visual block, stale low stock renders no card chip; unprovable
freshness downgrades to unknown; low stock derived, never asserted,
no low-stock boolean or urgency level; threshold 1-10 policy,
uniform per category, basis disclosed in detail and accessible
name; scope is one seller plus variant plus fulfilment node, never
pooled or summed; cart is not reservation, hold requires host hold
record with expiry; contradictions resolve toward saying less);
`badges-chips.md` 4.6 (same chip law); `component-variant-picker-selector.md`
(not-made versus out-of-stock distinct, no default selection);
`component-quantity-stepper.md` (bounds with binding-limit reasons,
no silent clamp).

Structurally prevented: vague scarcity, banded counts, stale
unqualified counts, pooled counts, invented reservation, default
in-stock.

Copy-rule only: the 7.5 word list in host production strings (spec
assigns that to host legal responsibility), and threshold policy
honesty (uniformity is validator-checked in showcase categories,
SS-11, not in production).

Still permitted: "Only 10 left" at threshold 10 in warning tokens
(see 2.1); stale low count in detail/cart still shows the number
with checked-at qualification for up to 6 hours — qualified, but
the number is what a screenshot carries.

### 2.5 Delivery, fee, and ETA claims — SP for fees, CR/GAP for ETA quality

Evidence: `component-delivery-options.md` laws 1-8 and sections
3-4 (no default fee/ETA/zone/COD; pending never Free and never zero;
exact 0 poisha is invalid, not free; Free only with reason in same
card; zone fees host-resolved, component holds no zone table; ETA
absolute dates only; disabled options visible with reasons; COD
available/advance/unavailable/unknown are four distinct states;
per-parcel truth, never pooled); `component-price-summary.md`
sections 1, 4-6 (pending row named, no figure, no omission;
incomplete total never labelled Total; COD split leads; multi-parcel
delivery never aggregated; host totals verified to the poisha,
figures suppressed on mismatch; was/now on total change);
`component-payment-picker.md` laws 1-3 (fee and total on card before
handoff; zero fee is "No extra fee", unknown fee is pending, never
Free or 0; PIN never on merchant page; pending-unknown primary
action is check status); `component-checkout-section-sticky-bars.md`
7.2 (place-order label states amount and basis, incomplete cases
name pending kinds, range shown as two exact ends, midpoint/about/
from over a range banned in the bar); `component-free-delivery-progress.md`
sections 0, 3 (scope mandatory, multi-parcel never aggregates, zone
unknown hides bar, exact remaining poisha, free only with reason);
`component-order-timeline.md` 5.3 (slipped ETA keeps original
was/now, overdue never invents a new ETA); `badges-chips.md` 4.12
(COD chip states advance scope, free delivery only with reason
adjacent, known fee is text by price).

Structurally prevented: drip pricing inside the library (every fee
kind has a named row or pending row before commit), hidden fees
revealed after handoff, pending-as-free, incomplete-as-total,
aggregated multi-parcel delivery, COD silently withdrawn.

Copy-rule only / GAP: ETA quality. An ETA range has no width bound,
no as-of, and no confidence basis; "Arrives Thu 8 – Sat 10 Jan" and
a 21-day range render with equal authority (G10). Fee ranges
likewise have no width bound, and a range fee is not summable, so
the total stays incomplete — honest, but a host can keep every fee
in range form to avoid ever stating a total before the last step.
Disruption label/detail, range reason, disabled detail, and method
label are host text with no runtime banned-copy scan (G04).
Cart-drawer `etaLabel` is a host-formatted string the drawer never
reformats — a free-text ETA surviving inside a structured system.

### 2.6 Trust and assurance claims — SP shape, GAP expiry and limit quality

Evidence: `component-trust-badge-assurance.md` sections 2-4
(claim renders only when id, closed kind, guarantor, scope, limit,
remedy, policy label, and allowlisted policy href all present;
no banned vocabulary in guarantor/scope/limit/remedy after
normalisation; glyph only inside a complete unbanned unexpired
claim, one trust visual per claim, banned glyphs have no slot;
caps per placement); `component-market-footer.md` 6.1-6.4 (same
schema verbatim, maximum 3 rendered, duplicate kinds suppressed,
composed line from whole template, kind heading is catalog name
never host free text, overflow wraps never truncates limit/remedy);
`component-seller-card.md` 6.2 (attestation same schema, expiry
required, document/phone/licence numbers never rendered and schema
has no field for them); `component-return-refund.md` sections 0-3
(five-fact returns claim: guarantor, window, condition, cost,
remedy; store credit never silent default; three refund clocks;
COD payout destination without any PIN field);
`promo-illustration.md` section 6 via trust spec (spots aria-hidden
beside text, never without composed line, no shield/check/padlock/
star inside a spot).

Structurally prevented: headline-only trust badge, free-text claim
headline, glyph without terms, tooltip-only claim, badge stacking
per entity, demo trust defaults (no demo claim in footer schema).

GAP: **limit quality is fixture-only.** Trust 2.2 states a limit
stating no bound ("as applicable", "terms apply", "see policy")
fails the validator limit-shape check in fixtures, while runtime
enforces only presence, length, and banned vocabulary. In production
a claim with limit "as applicable" and remedy "contact us" renders
with shield glyph (G09). **Expiry is optional** in trust
(`validUntil` plus `asOf`) and absent in the footer schema, so the
same claim can expire in the assurance list and render forever in
the footer; trust conflict C2 records this and integration batch 6
leaves claim-expiry extension adoption in footer open. `policyLabel`
is exempt from scanning (trust 3.3, footer 6.4), so the link beside
the claim can itself read as an unqualified promise (G05).

### 2.7 Coupon, voucher, and cashback language — SP, with cashback timing gap

Evidence: `component-coupon-voucher-card.md` sections 1-6 (voucher
is a money claim; no default percent/code/deadline/funder; percent
never without cap and minimum; cashback never subtracted today and
has no realised-saving field; collecting is not applying and neither
is a guarantee; expiry absolute, relative supplement only; terms are
part of the claim; structured code-reason enum, free-text host
messages not accepted); `component-voucher-wallet.md` sections 1-2,
5, 7 (collecting is claiming not applying, guest collection never
implies survival, nothing collected silently disappears, sort by
realised saving never headline percent, no wallet total of headline
values, bulk collect-all rejected, expiry push opt-in inside wallet
rejected); `component-promo-banner.md` 4.1-4.4 (cashback claim line
states not-deducted-today fact); `component-newsletter-push-optin.md`
3.5 (incentive structured, adjacent, expiry absolute, delivered
after double opt-in where asserted, coupon theatre banned, code is
plain text with copy control).

Structurally prevented: coupon theatre mechanics (no scratch/spin/
reveal component or state), percent without cap/minimum, cashback
inside today's total or wallet total, collect-equals-apply,
silent voucher disappearance, headline-percent sorting.

GAP: cashback credit timing is `credit-window-label`, host words
(coupon spec API table), and promo cashback claims have no credit
timing, destination, minimum-withdrawal, or credit-expiry field at
all — "10 percent cashback" with cap and minimum can render while
the credit lands in locked store credit in 90 days (G11). Voucher
`title` is a name rendered escaped with any number in it treated as
part of the name, never as the claim (coupon spec 2.1) — a title
carrying a bigger number than the gated claim line is representable.
`terms-text` is host free text that can contradict the structured
fields beside it.

### 2.8 Consent and decline copy — SP, strongest surface in the corpus

Evidence: `component-newsletter-push-optin.md` sections 1-3, 5, 7
(consent unchecked by construction, no host field can pre-check,
restored drafts restore email text only; separate per purpose, no
master agree-to-all, submit with none ticked is a decline not an
error; frequency structured numeric or the card refuses to ask,
marketing push cap at most one per day; decline labels closed set;
decline cooldown minimum 90 days, decline on one surface suppresses
every surface, never rendered back as a nag; no popup, slide-in, or
exit-intent overlay, exit-intent triggers banned; withdrawal in same
card, no reason, no survey, no shaming confirm, keep-subscription
wording for irreversible withdrawal; incentive adjacent structured,
never headline alone); `inputs.md` 5.5 (consent checkboxes never
pre-checked, never bundled); `system-privacy.md` BZV-PRI-008 (no
checked default on consent inputs in templates/fixtures/examples, no
manifest field capable of pre-checking); validator BZV-COPY-004.

Structurally prevented: pre-checked consent, bundled consent,
confirmshaming decline labels (closed set), frequency-free ask,
exit-intent popup, decline nagging within cooldown.

CR/GAP: decline/accept visual weight — integration batch 6 leaves
newsletter decline height asymmetry open, and standalone decline is
a ghost button under a primary submit, so equal-weight is a rule
with a known asymmetry, not a geometry proof. Withdrawal needs "no
login wall beyond the host's normal account gate" — the size of that
gate is host-defined (G18). Incentive percent (1-90) has scope,
minimum-spend optional, expiry, and terms, but no cap field, unlike
every other percent in the corpus (G12). Bangla decline set is
drafted and disputed (G02).

### 2.9 Error copy — SP for money state, CR for words

Evidence: `component-error-summary-alert.md` sections 1, 3, 5-6
(copy formula what happened / effect / next action / money state;
payment and order errors always state money state, unresolved money
state renders as unknown-money; unknown-money primary action is
check-status, pay-again unrepresentable while unknown, never
dismissible, never auto-expire, never a toast; closed action kinds,
host labels checked against banned pay-again patterns; specific
field errors state rule not fault); `component-otp-verification.md`
5.6, 8 (every error names what happened and next action, attempts
line factual, recovery action present); `component-skeleton-loading.md`
7.5 (error versus unknown panels, money state stated, copy implying
non-charge without host confirmation banned); `component-order-lookup-status.md`
(enumeration-proof guest lookup, byte-identical failure, banned
"order not found" style copy).

Structurally prevented: pay-again over unknown money, bare payment
failure without money state, toast as sole carrier of money failure,
enumeration through lookup errors.

CR/GAP: heading and effect are host-supplied facts guarded by closed
enums for kind and money state, but the words are host text; the 3.2
banned list is claimed validator-enforced in catalogs and fixtures,
which does not reach production host strings (G04, G13). Invented
clocks are banned as copy, but a host can supply a structured clock
that is simply false; the library can only require the shape.

### 2.10 Empty and loading copy — SP

Evidence: `component-empty-state.md` sections 1-3 (11 closed kinds,
6 closed reasons; error reason never renders as confirmed emptiness;
four-slot copy formula; recovery ladder; never a dead end, never a
sign-in wall where a guest path exists; gated forbidden where guest
browsing/cart/checkout exists; no dismiss button, no persisted
dismissal); `component-skeleton-loading.md` sections 1-2, 6-7
(fixed escalation clock acknowledgement / indicator / specific text
/ still-working / long-wait with escape / timeout to host-set error
or unknown; skeleton box-for-box, aria-hidden, one busy container;
progress has no indeterminate mode, real numerator and denominator
only, interpolated or theatrically held fractions banned; timeout is
not failure and failure is not unknown); `component-toast-stack.md`
sections 1, 7, 10 (toast is transient echo/undo only, undo fixed
10s, never sole carrier of payment/order/money failure, no progress
bar or countdown ring on toast, queue caps, marketing kind capped
and labelled); `component-notification-centre.md` sections 1, 8-11
(badge counts what needs the shopper, never marketing; marketing
excluded from bell count; read state host-confirmed only; loading
renders loading never empty; empty unread list is not a marketing
slot).

Structurally prevented: error-as-empty, indefinite loader,
indeterminate progress theatre, skeleton implying content shape
that does not exist, marketing borrowing transactional urgency in
the bell count.

CR/GAP: empty heading/labels and loading specific-text labels are
host strings; "Almost there" as a loading label or urgency in an
empty secondary label is fixture-grep territory only (G13). Toast
marketing kind exists at all — capped and labelled, but it is the
one sanctioned pressure channel and its copy is host text.

### 2.11 Showcase and README claims register — SP by generation, GAP by enforcement

Evidence: `system-docs-readme.md` sections 1-2, 4, 8 (every factual
claim generated, CI-proven, or cut; claim register DOC-C01 onward
with source per claim; no social proof, no download/star/fork/
contributor counts, no testimonials or user logos; no external
badges, CI and Pages badge images removed not restyled; counts
generated or absent, never typed, omitted if generation unavailable;
draft status stated first — Bangla draft, RTL test mode,
accessibility practices and limits never conformance level, browser
support as CI evidence; generated sections never hand-edited,
regenerate-and-diff); `showcase-home.md` 3.3-3.4 (hero sentences
each gated on a named validator check, no framework named without a
CI fixture, no Star on GitHub / Download / Get started CTA);
integration batch 7 (every count, value, and claim generated from
manifests or gated on a named CI validator, never typed; proposed
components never show live preview or import snippet; no
coming-soon); `system-privacy.md` 12.3 (exact README/showcase
privacy wording, banned claim shapes).

Structurally prevented: typed counts drifting from manifests,
social-proof numbers, badge images, framework name-dropping,
Bangla-support claim before review (Bangla spec section 5 item 9:
release claiming Bangla support requires every shipped table
reviewed; reviewed count is zero today).

GAP: the claim register itself has no validator rule. COPY-006
covers demo shape and no download/star/testimonial numbers in
showcase copy, but nothing in `system-validator.md` checks that a
README or showcase sentence is in the register, that a typed numeral
in showcase prose is generated, or that documentation additions in
docs-readme 8.2 (superlatives, adoption, currency, roadmap,
conformance) are scanned. Validator COPY scope lists README but not
CHANGELOG.md, CONTRIBUTING.md, or guides, which docs-readme 8.2 says
are scanned as product (G14).

### 2.12 Demo-data disclosure — SP placement, CR screenshot discipline

Evidence: `showcase-demo-data.md` sections 0-1, 5, 8-9 (one
fictional world, Demo Bazaar, fixed disclosed demo now
2026-12-24T12:00:00+06:00, demo clock is demo-now plus session
elapsed; integer poisha, five-count rating distributions, exact cart
arithmetic; three disclosure forms full/short/inline marker with
placement matrix per surface; disclosure in full text colour, never
muted, never dismissible, never hover/tooltip; proximity rule —
disclosure separated by scroll, tab, or section does not count;
simulated flows labelled with fixed timing before they run;
countdown preset caption states simulated and session-relative;
screenshots composed so short disclosure is inside frame);
validator BZV-COPY-006 (fictional and labelled, reserved example
domains, fixed demo-now, arithmetic recomputed, no coming-soon).

Structurally prevented: demo numbers that do not recompute, demo
deadline expiring under the visitor, unlabelled simulated flow,
demo trust defaults, plausible-but-real identifiers (privacy
BZV-PRI-010 fixture PII scan).

CR/GAP: disclosure survival outside the page is discipline, not
structure — copied code snippets carry dataset values with caption
above the block, and the copied code itself carries no injected
comment (demo-data 8.2), so pasted demo values travel without their
disclosure. Marker-off exception inside disclosed regions (8.3)
means a cropped card can lose both panel disclosure and inline
marker. Reloading a simulated countdown restarts session elapsed;
captioned honestly, but the experienced pattern is still a fresh
timer on every visit (G15).

## 3. Phase 1 dark-pattern list, one by one

Phase 1 sources: abandonment ban list (fake urgency, drip pricing,
inflated MRP, confirmshaming, coupon theatre, pre-checked add-ons),
BD patterns rejection (badge soup, gamification chance mechanics,
popup spam), AliExpress refusal (gamification, bait pricing, popup
economy), flash-sale urgency ethics, trust law. Forced account,
hidden fees, and roach motel are audited as named in the seat brief
against guest checkout, fee, and withdrawal specs.

| Pattern | Verdict | Structural prevention evidence | Remaining gap |
|---|---|---|---|
| Fake urgency | SP structure, CR words | Countdown real ends-at only, absolute anchor, never restarts (flash-sale 1, 4, 6.6); promo time-boxed kinds, expire-together, changed-note suppression (promo 4.2, 7.3, 10.3); stock exact plus freshness (stock 5-6); cutoff no countdown (delivery law 8); wallet expiry absolute (wallet 2) | Host heading/toast/notification urgency words unscanned at runtime (G04); threshold-10 stock pressure (G17); simulated demo countdown restarts per session, captioned (G15) |
| Drip pricing | SP | Pending named rows, incomplete total never Total, per-parcel ledgers, totals verified to poisha or suppressed (price-summary 1, 4); fee before handoff (payment law 1); place-order basis taxonomy names pending kinds (checkout 7.2) | Fee-range form can defer exact total indefinitely (G10); paid add-on fee rows have no opt-in schema (G16) |
| Inflated MRP | SP arithmetic, GAP implication | Reference kind gating, only lowest-30d earns percent/save, one reference, previous dated (price-tag 3-4); promo percent basis lowest-30d (promo 4.1) | Struck MRP/previous still implies saving; card previous date invisible to sighted reader (G06); host lowest-30d attestation unverifiable |
| Confirmshaming | SP in consent, CR elsewhere | Closed decline set, runtime rejection, cooldown, no nag (newsletter 1-3); COPY-004 decline labels; empty secondary plain verb-object (empty 2); coupon dismissal Not now/Remove (coupon 5.7) | Decline labels on toast, empty, error dismiss, and host slots are fixture-grep only; Bangla decline set disputed (G02, G04) |
| Coupon theatre | SP | No scratch/spin/reveal state or component; percent needs cap plus minimum; cashback never in today's total; collect is not apply; code plain text with copy control (coupon 1-6, wallet 1-2, newsletter 3.5); COPY-001 scratch card / spin wheel | Chance vocabulary beyond scratch/spin not in COPY (G17); cashback credit terms unstructured (G11); voucher title number loophole (G05) |
| Pre-checked add-ons | SP consent, GAP paid extras | Consent unchecked by construction, no pre-check field, BZV-PRI-008, COPY-004, checkout law no pre-checked add-on or consent (checkout section 1, inputs 5.5) | No paid add-on component or schema: wrap/installation/service/other fee rows (price-summary 4) can appear already-added with no opt-in state, price-before-selection, or removal affordance specified (G16) |
| Badge soup | SP per surface, CR per page | Card 3 marketing chips max, one overlay, one sale element, eviction priority (badges 7, product-card 4); footer max 3 claims, duplicate kinds suppressed (footer 6.1); one trust badge per entity per surface (badges 4.5); detail buy-box cap enumerated (badges 7); sale area under 5 percent of viewport (promo 5.4) | Caps are per component/surface; no page-level budget across card grid plus promo plus footer plus trust list, and "per surface" is undefined across a composed page (G17) |
| Chance gamification | CR | No chance component, state, or event in the corpus; coupon theatre banned; motion confetti/shake banned (validator BZV-MOT-006); COPY-001 scratch card, spin wheel as signup mechanics | Vocabulary is two phrases: lucky draw, prize wheel, mystery box, shake to win, random reward, jackpot, spin to win variants are not banned constructions, and a host slot can carry the mechanic beside library components (G17) |
| Popup spam | SP | Newsletter never popup/slide-in/exit-intent, exit-intent banned, 90-day cooldown across surfaces (newsletter 2.3); promo slot arbitration, page caps, promo/toast/interstitial never co-present, cart/checkout suppress marketplace and sponsored (promo 1, 9); toast queue caps, marketing capped (toast 7, 10); notification marketing excluded from bell (notification 1) | Interstitial itself has no component spec, so its frequency/dismissal law lives only as promo-slot arbitration; host overlay outside the slot is out of library reach (G17) |
| Forced account | SP checkout, CR elsewhere | Guest phone-first checkout, no password/email/account creation/OTP for normal guest COD (checkout 1, 4); empty gated forbidden where guest path exists, guest escape secondary (empty 2-3); guest order lookup enumeration-proof (order-lookup); voucher account gate stated on card and wallet header before collect tap (wallet 1) | Wishlist, notification inbox, review writing, and voucher holding may gate on account; disclosure is specified, guest equivalence is host policy (G18) |
| Hidden fees | SP | Same evidence as drip pricing, plus COD advance scope on chip (badges 4.12), payment fee/total on card (payment law 1), tax state replaces VAT hedge (price-summary 1), free only with reason everywhere | Host fee labels and other-kind fee rows are free text; a fee can be honestly rowed and dishonestly named (G04, G16) |
| Roach motel | SP consent exit, GAP account exit | Withdrawal in same card, no reason/survey/shaming confirm, unsubscribe names purpose, resubscribe never auto-ticked (newsletter 2.3, 5.5, 7.3); decline cooldown prevents re-ask circumvention; nothing collected silently disappears (wallet 1); clear history for recent searches (search 6.3) | No account deletion, data deletion, saved payment/address removal, or order cancellation surface is specified in the 96 specs; withdrawal login gate size is host-defined (G18) |

## 4. Gaps

Each gap states the misleading rendering a spec still permits, the
evidence, and the smallest closing move. Severity is by buyer harm
times likelihood, not by elegance.

**G01 — Validator COPY union is narrower than claimed enforcement
(high).** Component specs claim validator enforcement for lists that
BZV-COPY-001/002/003 do not contain: stock 7.5 (selling out, high
demand, in {n} carts, last chance, will sell out, banded counts),
coupon 5.7 and wallet section 2 (almost there, you are losing, grab
it, free money, others are collecting), free-delivery 0.5 (loss
framing, filler-item pushing, all-caps FREE, headline exclamation),
empty/wishlist/variant (others are viewing, price may go up, save
before it is too late, only a few left), error 3.2 (whole list),
OTP 5.6 (bank-grade, military-grade, 100% secure, OTP as copy),
return section 0 (no questions asked, money-back guarantee, instant
refund, processing, shortly/soon), timeline (arriving soon, on its
way as ETA, percentage-complete), compare (winner/recommended/
wins-count), docs 8.2 additions, home 3.3 additions. Appliers
implementing the validator spec faithfully will ship a scanner that
passes copy the component specs call defects. Close with A01-A18
and A65-A72.

**G02 — Bangla banned vocabulary is partial, drafted, and
unreviewed (high).** Glossary 6.5 covers trust/newsletter core only.
Missing entirely: urgency/scarcity equivalents (hurry, almost gone,
selling fast, limited time, offer ends soon, only N left, last
chance), confirmshaming constructions, coupon/chance vocabulary,
error/empty/loading banned copy, return/refund slogans, privacy
claim shapes, documentation superlatives. Morphological variants
(suffixes, word-order swaps) are explicitly owed by the reviewer;
substring scan will miss them. Reviewed Bangla count is zero, and
unreviewed entries only print a count (validator section 11) — they
do not block a Bangla claim field from rendering English-scanned
only. Decline set 6.4 is disputed between newsletter (one phrase,
second polite form banned) and glossary parity side. Until review
lands, every Bangla honesty verdict is CR at best. Close with
A73-A80 as scan-data drafts for reviewer completion, and rule that
unreviewed banned-list status blocks any Bangla-support claim
(already law) and any Bangla claim-field rendering in showcase
fixtures.

**G03 — Normalisation evasion surface (medium).** Normalisation
folds case, whitespace, punctuation between words, hyphen/space,
percent forms, Bengali digits, zero-width characters. It does not
specify NFKC/fullwidth folding, confusable/homoglyph folding
(Cyrillic lookalikes in Latin words), repeated-letter collapse
(hurrry), letter-spacing collapse (h u r r y), inserted qualifier
words (secure and safe payments; trusted local seller), synonym
substitution (verified merchant, assured delivery, worry-free
returns), or Banglish transliteration (100% asol, biswasto seller,
druto delivery), which is the most likely evasion register in
Bangladeshi commerce copy. Close with A75-A80 normalisation
amendments; synonyms and Banglish need reviewer-owned lists, not
applier invention.

**G04 — Runtime host free text is unscanned outside trust and
newsletter (high).** Runtime banned-vocabulary rejection exists for
trust claim parts, seller attestation/honour fields, footer claim
parts, and newsletter host fields. It does not exist for: promo
heading, fallback-heading, CTA label, eligibility label, sponsor
name, changed-note; flash-sale heading (fixture grep claimed,
runtime rejection not specified); product title and seller name on
card; delivery method label, range/disruption/disabled detail;
payment method label, description, inspection and advance-refund
verbatim host text; footer blurb, link labels, payment label/note,
tax/region notes; toast title/body; notification title/body;
empty heading/labels; error heading/effect/action labels; review
title/body and Q&A text (correctly unscanned as user content, but
seller response is commercial copy); search group labels; voucher
title and terms-text; cart-drawer etaLabel and notice slot;
checkout heading-label override. A host can render "Hurry, 100%
genuine, trusted seller" as a promo heading above a fully gated
claim line and no component objects. The library cannot police all
host copy, but surfaces the library composes (heading above gated
claim, label beside gated fee) should either runtime-scan with the
shared constant or state plainly that they do not. Close with
rule-shape amendment R1 (section 5.9) and A19-A24.

**G05 — Exempt name/label fields can carry the claim (medium).**
policyLabel is exempt from scanning in trust and footer; legal,
shop, and policy names are exempt where declared name fields
(COPY-003); guarantor is scanned (correctly, conflict C3) but the
policy link beside it is not. Voucher title numbers are treated as
name, sponsor name is required but unscanned, seller/shop names are
unscanned. "Easy Returns Guaranteed" as a policy label, or a shop
named to embed a superlative, renders inside the honesty surface
with the library's glyph beside it. Exemption is right for legal
names; it needs a length cap, a no-percent/no-money-pattern rule,
and a ban on claim verbs in exempt fields. Close with A41-A44.

**G06 — Struck MRP/previous implies the saving the percent ban
withholds (high).** Price-tag 3 renders MRP struck with label and
no percent, and previous struck with date on detail, date possibly
accessible-name-only on card. Strikethrough is the strongest
discount signal in commerce typography; labelling does not cancel
it. No ratio bound exists (MRP ten times price renders), no MRP
source or date is required, and previous needs only a date, not a
duration the price was actually charged. Smallest closing move:
MRP and previous render unstruck in muted text with label (basis
line treatment, like lowest-30d), or struck only when a lowest-30d
percent also renders; previous date visible on card or reference
suppressed on card. This is a design ruling for audit seat 97/100,
recorded here as the largest permitted misleading rendering in the
price system.

**G07 — Card/compact rating hides denominator scope (medium).**
Summary disclosure is exemplary; card rating (product-card 5.2) and
compact stars (rating 3.1, 4.3) show average plus count, compact
count in accessible name only, with no visible verified-delivered,
pooling, or scope qualifier. Standalone rating-stars count is
optional. A pooled, small-sample, all-sellers average is visually
identical to a this-variant verified average. Close: card recipe
requires count visible at standard size (already), compact form
requires count visible or rating suppressed below a sample floor,
and scope qualifier joins the card meta row when scope is not
this-variant/this-seller, mirroring summary count-line law.

**G08 — Promo headline can outrun its gate (medium).** Heading
number patterns are validator-flagged in fixtures, not runtime
rejected; fallback-heading is unscanned host text; up-to floor is
10 percent at maximum; claim-percent basis is host-attested;
ongoing free-delivery/cashback claims have no end and therefore no
expiry discipline, only disclosure wording. A compliant banner can
headline a maximum 90 percent of eligible items do not reach, under
a heading the gate never parsed. Close: runtime heading scan for
percent/money/urgency patterns with degradation to fallback, and
raise or reframe up-to substantiation (disclose typical benefit
where host knows distribution) as a recorded ruling.

**G09 — Trust limit quality and expiry are optional in production
(high).** Limit-shape (bound must be stated) is fixture-only; runtime
checks presence, length, banned words. "Limit: as applicable.
Remedy: contact us." renders with glyph. validUntil/asOf optional
in trust, absent in footer, so expiry diverges across surfaces
(trust C2, integration batch 6 open item). Close: runtime limit-shape
minimum (must contain a number, date, window, cap, or closed bound
kind), and footer adopts validUntil/asOf verbatim or trust expiry
is removed until both adopt it. Half-adopted expiry is worse than
none because surfaces disagree.

**G10 — ETA and fee ranges have no quality bounds (medium).**
No maximum ETA range width, no ETA as-of, no basis (dispatch plus
transit versus historical), no fee-range width bound. Range and
pending fees keep totals incomplete, which is honest, but also
lets a host defer every exact figure to post-order. Delivery
option with pending/unavailable ETA remains selectable (delivery
4.1). Close: range width and freshness disclosure as structured
fields, or a stated ruling that width is host truth with the range
ends as the whole claim.

**G11 — Cashback credit terms are unstructured (medium).**
Credit-window-label is host words; promo cashback has no credit
timing/destination/withdrawal/expiry fields; wallet correctly
excludes cashback from totals but cannot state when it becomes
money. "Cashback after delivery" can mean locked credit in 90
days. Close: structured credit fields (credit-by offset or window
kind, destination kind, expiry) required for cashback claim line,
mirroring coupon cap/minimum discipline.

**G12 — Consent incentive percent has no cap; decline weight
asymmetry open (low-medium).** Newsletter incentive percent 1-90
with optional minimum spend, scope, expiry, terms — but no cap,
the one percent in the corpus without one. Decline height asymmetry
is an open integration item; ghost decline under primary submit is
conventional but not equal-weight geometry. Close: incentive cap
field required for percent kind; decline geometry ruling recorded.

**G13 — Error, empty, and loading host labels (medium).** Banned
lists exist; enforcement reaches catalogs and fixtures. Production
host heading/effect/labels, empty primary/secondary labels, and
loading specific-text labels are unscanned. "Almost there" loading,
apology-only empty heading, and blame error copy are representable
through host strings. Close under R1 runtime scan for composed
surfaces, or explicit host-responsibility statement per spec like
stock 7.5 makes.

**G14 — Claims register and documentation vocabulary lack validator
rules (medium).** No BZV rule checks register membership, generated
numerals in showcase prose, or docs-readme 8.2 additions; COPY scope
omits CHANGELOG.md, CONTRIBUTING.md, and guides that docs-readme
says are scanned. Hero numeral law (home 3.3) has no named rule.
Close with A65-A72 and scope amendment R3.

**G15 — Demo disclosure does not travel (low-medium).** Copied
snippets carry demo values without disclosure comment; marker-off
exception plus crop can strip both disclosure layers; simulated
countdown restarts each session under an honest caption. Close:
snippet caption law already exists — add generated demo-value
comment inside copied code as a recorded exception to the
no-injected-comment rule, or accept and state the limit in the
honesty foundation page.

**G16 — Paid add-ons have fee rows but no opt-in schema (high).**
Price-summary fee kinds include wrap, installation, service, other.
No spec defines an add-on offer surface: default off, price before
selection, separate consent, removal in summary, refund treatment.
Checkout law bans pre-checked add-ons, but there is no component in
which that ban is structural. A host can pre-add wrap and the
library will ledger it honestly — drip pricing with perfect
arithmetic. Close: add-on schema in checkout/price-summary specs
(opt-in state required for wrap/installation/other rows, row
renders removal affordance, absent opt-in record renders row as
host-added with that label) or explicitly scope add-ons out of the
library with the fee kinds removed.

**G17 — Page-level pressure budgets and chance vocabulary
(medium).** Badge caps, sale-area budget, promo arbitration, and
toast caps are per surface; no page budget counts chips plus promo
plus trust plus toast marketing together. Chance vocabulary in COPY
is scratch card and spin wheel only. Stock threshold basis is
invisible on card. Interstitial has arbitration law but no
component. Close with A49-A56 chance constructions and a page-level
composition recipe with countable caps in pattern specs.

**G18 — Exit and account surfaces incomplete (medium).**
Unsubscribe/withdrawal is structural; account deletion, data
deletion, saved address/payment removal, order cancellation, and
guest-to-account data fate have no spec among the 96. Withdrawal
login gate is host-sized. Forced-account disclosure is specified
where gates exist, guest equivalence is not. Close: record these as
host surfaces with copy law (same-size exit, no confirmshaming,
money state on cancellation) in privacy/checkout specs, or propose
components in Phase 3 planning. Do not let absence read as coverage.

## 5. Validator COPY additions — exact constructions

Conventions: each row is one addition to the shared banned list
constant or one pattern rule, numbered for counting. "COPY-001"
means hard-banned phrase/construction, ERROR. "COPY-002" means
pattern-matched construction, ERROR. "COPY-003" means review-flag
requiring allowlist entry with context and reason. All matching is
after existing normalisation plus A75-A80. Conditional rows state
the structured field that makes the phrase lawful; absent that
field in the same record, the phrase fails. Phrases already in
COPY-001/002/003 are not repeated; rows marked "extend" widen an
existing rule.

### 5.1 Missing component lists (G01)

| ID | Addition | Rule |
|---|---|---|
| A01 | "selling out", "high demand", "in {n} carts" / "in {n} baskets", "will sell out", "reserved for you" without hold record fields, banded stock counts ("10+", "5-10 left", "few left" forms) | COPY-001 |
| A02 | "almost there", "you are losing", "grab it", "free money", "others are collecting", "others are viewing", "people are viewing" (extend fake viewer claims) | COPY-001 |
| A03 | "price may go up", "save before it is too late", "only a few left", "limited stock" without exact count in same sentence | COPY-001 |
| A04 | Loss-framing constructions: "you will lose {benefit}", "lose your {discount/voucher/free delivery}", "only {amount} away from FREE", filler pushing "add {item} to qualify" | COPY-002 |
| A05 | All-caps FREE as headline token; exclamation mark in benefit/urgency headline templates | COPY-002 |
| A06 | Error list: "something went wrong", "an error occurred", "invalid input", "check your details", "fix the errors below" as sole guidance; "please try again" without cause/effect/changed-condition field; bare "payment failed" / "payment unsuccessful" without money-state field | COPY-001/002 |
| A07 | Invented-clock constructions: "refunded in {n} days", "try again in {n} minutes", "we will email you shortly" without structured clock, trigger, and channel fields | COPY-002 |
| A08 | "bank-grade", "military-grade", "100% secure" (extend numeric absolute quality set with secure already present; add grade constructions), "OTP" as user-facing copy outside tag/event/code identifiers | COPY-001 |
| A09 | "no questions asked", "money-back guarantee" without five-fact fields in same record, "instant refund" without same-instant settlement field, "refund in progress" without clock-state field, "processing" as status word without stage and date fields | COPY-001/002 |
| A10 | Date-substitute words as ETA/refund timing: "as soon as possible", "shortly", "soon", "arriving soon", "on its way" as ETA, percentage-complete for refund or parcel | COPY-001/002 |
| A11 | Compare winner vocabulary in compare surfaces: "best overall", "winner", "recommended" as column crown, "wins" count constructions, composite "score" for products/sellers | COPY-001 |
| A12 | "expires soon" without absolute expiry in same block; countdown to anything without host timestamp field (extend COPY-002 deadline rule) | COPY-002 |
| A13 | Apology-only empty heading ("sorry" with no state fact), blame constructions in error copy ("you entered a wrong {field}") | COPY-002 |
| A14 | "guaranteed saving", "guaranteed in stock", "free" attached to an amount ("free ৳100" forms) | COPY-001 |
| A15 | "unlock" extend: any signup/account/collect gate verb use, not only signup (unlock voucher, unlock offers, unlock price) | COPY-001 extend |
| A16 | "one size fits all" spacing variant (existing rule is hyphenated form; normalisation should already fold, seed it) | COPY-001 extend |
| A17 | "top review", "most helpful" as per-card badge copy; reviewer level/points copy on review surfaces | COPY-001 |
| A18 | "trending" / "popular" group heading without source and updated-at fields; "hot" marker copy on suggestions | COPY-002 |

### 5.2 Urgency and scarcity extensions

| ID | Addition | Rule |
|---|---|---|
| A19 | Exclamation-driven urgency construction: exclamation mark adjacent to urgency/scarcity/deadline token in heading or CTA | COPY-002 |
| A20 | "last chance", "final chance", "ends tonight", "today only", "one day only" without absolute end in structured data | COPY-001 |
| A21 | "while stocks last", "while supplies last", "subject to availability" as scarcity substitute without exact stock fields | COPY-001 |
| A22 | Demand constructions: "{n} people bought", "{n} sold in last {window}", "bestselling" / "best-selling" without metric and window fields | COPY-002 |
| A23 | Viewer/cart pressure with any numeral: "{n} viewing", "{n} watching", "{n} in cart" without structured source and as-of fields (no such fields exist; effectively banned) | COPY-002 |
| A24 | Urgency in CTA labels: "buy now before", "order now" adjacent to deadline/scarcity token, "claim now" for vouchers | COPY-002 |

### 5.3 Discount and price extensions

| ID | Addition | Rule |
|---|---|---|
| A25 | "up to {n}%" / "up to {amount} off" without eligible-count and at-max-count fields (extend promo substantiation to all surfaces) | COPY-002 |
| A26 | Percent-off copy in heading/title fields containing percent or money pattern (promo heading rule, all composed headings) | COPY-002 |
| A27 | "was {amount}" / struck-reference copy in authored text without reference-kind and reference-at fields | COPY-002 |
| A28 | "save {amount}" / "you save" without lowest-30d basis field in same record | COPY-002 |
| A29 | "EMI from {amount}", "{amount}/month" without total-payable and extra-cost fields; "0% EMI" without total-equals-cash field | COPY-002 |
| A30 | "from {amount}" price copy without from/range basis field; "starting at" price without basis | COPY-002 |
| A31 | "lowest price", "cheapest", "price match" without comparator, scope, and date fields | COPY-001 |
| A32 | "sale ends", "price drop" without previous price and date fields; price-drop stacked with discount chip in fixtures | COPY-002 |
| A33 | "extra {n}% off" / "additional discount" without stacking-state field | COPY-002 |
| A34 | Money amounts in authored copy with compact forms ("1.2k", "৳1k") in price/saving/total contexts | COPY-002 |

### 5.4 Rating, trust, delivery extensions

| ID | Addition | Rule |
|---|---|---|
| A35 | Rating average copy ("{n} out of 5", "{n} stars") in authored/demo copy without count and scope fields | COPY-002 |
| A36 | "verified" standalone beside seller/shop/buyer without tier and scope fields (extend review-flag to construction) | COPY-002 |
| A37 | "official store", "authorised seller", "certified seller" without verifier, scope, and expiry fields | COPY-001 |
| A38 | "warranty" / "guarantee" headline without guarantor, window, and remedy fields in same record | COPY-002 |
| A39 | "free delivery" / "free returns" without reason field in same record (extend COPY-002 free rule to returns explicitly) | COPY-002 extend |
| A40 | "delivery in {n} days", "same day delivery", "next day delivery" without absolute date and cutoff fields | COPY-002 |
| A41 | Percent or money pattern inside exempt name/policy-label fields | COPY-002 |
| A42 | Claim verbs in exempt fields: guaranteed, assured, protected, trusted, verified inside policyLabel/shop/legal name rendering beside a claim | COPY-003 |
| A43 | "buyer protection", "purchase protection", "order protection" as bare heading without limit field (extend bare-scope rule beyond claim fields) | COPY-002 |
| A44 | Shield/seal/award glyph adjacency to banned or incomplete claim in fixtures (glyph-gating seed for COPY, pairing with icon rules) | COPY-002 |

### 5.5 Coupon, cashback, chance extensions

| ID | Addition | Rule |
|---|---|---|
| A45 | "cashback" headline without credit timing, destination, and not-deducted-today fields | COPY-002 |
| A46 | "collect" copy implying application ("collected, discount applied" forms) without applied-state field | COPY-002 |
| A47 | "voucher applied" / "coupon applied" without realised saving amount field | COPY-002 |
| A48 | Code copy implying guarantee ("use code {x} to save" without cap/minimum/expiry fields) | COPY-002 |
| A49 | Chance mechanics: "lucky draw", "prize wheel", "spin to win", "scratch to win", "shake to win", "mystery box", "random reward", "jackpot" as commerce mechanics | COPY-001 |
| A50 | "win {benefit}", "you won", "prize" adjacent to signup/collect/checkout copy without structured prize terms fields | COPY-002 |
| A51 | "exclusive" extend: exclusive offer/deal/price without eligibility scope field | COPY-002 extend |
| A52 | "members only price", "app only price" without eligibility and basis fields | COPY-002 |
| A53 | "first order" benefit copy without first-order eligibility field | COPY-002 |
| A54 | "bank offer" / payment-method benefit without funder and payment-method fields | COPY-002 |
| A55 | "no minimum spend" / "no cap" / "unlimited" benefit copy without explicit none-state fields | COPY-002 |
| A56 | "stackable" / "combine offers" copy without stacking-state field | COPY-002 |

### 5.6 Consent, error, empty, loading extensions

| ID | Addition | Rule |
|---|---|---|
| A57 | Confirmshaming construction pattern: decline label containing first-person negative trait/motive/loss ("I hate", "I don't want to save", "no, I prefer paying more" forms) on any surface, not only newsletter | COPY-002 |
| A58 | Decline labels outside closed set on toast, empty, error dismiss, promo dismiss, and checkout optional sections | COPY-004 extend |
| A59 | "by {action} you agree" bundling construction beyond stated purpose, all consent surfaces | COPY-002 |
| A60 | Subscriber/user count copy ("join {n}", "{n} subscribers") without as-of field (extend newsletter rule to all surfaces) | COPY-002 |
| A61 | "we never share", "we never sell your data", "your data is safe" without structured fact and policy href fields | COPY-002 |
| A62 | Loading label urgency: "almost there", "hang tight, offer loading" forms; progress percent copy without numerator/denominator fields | COPY-001/002 |
| A63 | Empty-state sign-in primary copy where guest path field exists; "sign in to continue" in checkout fixtures | COPY-002 |
| A64 | Pre-checked paid add-on in fixtures: checked default true on wrap/insurance/installation/donation/tip controls (extend COPY-004 beyond consent) | COPY-004 extend |

### 5.7 Documentation, privacy, showcase extensions

| ID | Addition | Rule |
|---|---|---|
| A65 | Documentation superlatives: fastest, lightest, blazing, awesome, amazing, beautiful as quality claim, production-ready, battle-tested, enterprise-grade, world-class, lightweight without generated byte size | COPY-001 |
| A66 | Adoption claims: popular, widely used, loved by, industry standard, de facto, trusted by (any object) in docs/showcase | COPY-001 |
| A67 | Currency claims about BazaarUI/browsers: latest, modern, cutting-edge, state of the art, next-generation, current without named referent | COPY-001/003 |
| A68 | Roadmap promises: coming soon, planned for, will support, roadmap as promise in README/showcase/guides | COPY-001 |
| A69 | Conformance assertions: compliant, conformance, certified, WCAG level attached to BazaarUI as claim | COPY-001 |
| A70 | Minimising words hiding work in README/guides: simply, just, easily, effortless, seamless adjacent to instruction steps | COPY-003 |
| A71 | Privacy shapes: anonymous for ID/guest data, fully private, we never collect anything, named-law compliance, secure as unqualified component property (import BZV-PRI-011 list into COPY constant so one list governs) | COPY-001 |
| A72 | Typed numeral in showcase/README authored prose outside generated blocks and allowlisted evidence values; bare percent without generated counts beside it | COPY-002 |

### 5.8 Bangla, Banglish, and normalisation extensions

Bangla rows are scan-data drafts for native-speaker completion,
exactly as glossary 6.5 frames its entries; appliers invent none.
They are counted as additions because the constructions must exist
in the constant before review fills the strings.

| ID | Addition | Rule |
|---|---|---|
| A73 | Bangla urgency/scarcity set: equivalents of hurry, almost gone, selling fast, limited time, offer ends soon, only N left, last chance, high demand | COPY-001 |
| A74 | Bangla confirmshaming and decline-outside-closed-set constructions; Bangla coupon/chance set (scratch/spin/lucky-draw equivalents); Bangla error/empty banned set | COPY-001/002 |
| A75 | Normalisation: NFKC and fullwidth folding before matching | COPY-002 |
| A76 | Normalisation: confusable/homoglyph folding for Latin claim words | COPY-002 |
| A77 | Normalisation: repeated-letter collapse and single-letter spacing collapse for banned tokens | COPY-002 |
| A78 | Inserted-qualifier construction: banned phrase with one intervening qualifier word (secure {word} payments, trusted {word} seller) | COPY-002 |
| A79 | Synonym constructions, reviewer-owned list seed: verified merchant, assured delivery, worry-free returns, guaranteed quality, authentic product promise | COPY-001 |
| A80 | Banglish transliteration set, reviewer-owned: 100% asol forms, biswasto seller forms, druto delivery forms, sohoj return forms, risk-free transliterations | COPY-001 |

### 5.9 Rule-shape amendments (not counted in the 80)

- **R1 Runtime host-text scan.** Components that compose host text
  above or beside a gated claim (promo heading/fallback/CTA, flash
  heading, delivery/payment labels and details, footer blurb/link/
  payment notes, toast and notification title/body, empty and error
  labels, voucher title/terms, cart etaLabel) either runtime-scan
  that text with the shared constant and degrade the composed claim
  on hit, or their specs state host responsibility in the explicit
  form stock 7.5 uses. Silence is the defect.
- **R2 Conditional-phrase decidability.** COPY-001 phrases lawful
  only with structured fields (limited time only, only N left,
  offer ends soon, free delivery) must name the fixture record shape
  the validator checks; in authored catalog copy with no record,
  they fail unconditionally except the one exact-count stock
  template and reasoned free-delivery templates, allowlisted by
  exact key.
- **R3 COPY scope.** Add CHANGELOG.md, CONTRIBUTING.md, and guides
  to validator COPY scope to match docs-readme 8.2; keep docs/**
  program-record exemption narrow and named.
- **R4 Allowlist discipline for COPY-003.** Entries carry exact
  instance, context, reason, and review date; stale entries already
  fail under BZV-META-002; add per-rule allowlist count printing for
  COPY specifically so review-flag debt is visible beside copy hits.

## 6. Acceptance seeds for Phase 3

Each seed is a fixture the validator or browser-check must fail or
degrade, proving the addition landed. Minimum set: one seed per
A-row group, plus these cross-cutting seeds.

1. Promo heading containing banned urgency above a valid gated claim
   degrades or fails (G04, A24, A26).
2. Policy label containing a percent pattern beside a complete trust
   claim fails (G05, A41).
3. Trust claim with limit "as applicable" renders nothing (G09).
4. Same claim expired in assurance list and present in footer is a
   fixture failure until expiry adoption is unified (G09).
5. MRP struck rendering matches the seat 97/100 ruling on G06,
   whichever way it lands, with card previous-date visibility
   asserted in DOM text, not only accessible name.
6. Compact rating below sample floor shows count visibly or no
   rating (G07).
7. Cashback banner without credit fields renders no number (G11,
   A45).
8. Wrap fee row without opt-in record renders host-added label and
   removal affordance, or fee kind is absent (G16, A64).
9. Bangla claim field containing a 6.5 draft entry fails in both
   locales; unreviewed banned-list count prints and blocks
   Bangla-support claim (G02).
10. Respelled banned phrases (punctuation, fullwidth, homoglyph,
    repeated letter, inserted qualifier, Banglish) each fail
    COPY-001/002 (G03, A75-A80).
11. README sentence with typed count or superlative outside
    generated block fails (G14, A65, A72).
12. Demo snippet copy carries disclosure or the honesty page states
    the limit (G15).

## 7. What is already strong — do not weaken in Phase 3

- No fabricated defaults anywhere: prices, counts, deadlines,
  ratings, stock, seller metrics, sender/purpose/frequency are
  host-supplied or absent (validator BZV-API-007). This single law
  prevents more dishonest copy than the banned list.
- Derived-not-asserted values: rating average from distribution,
  percent from lowest-30d, low stock from exact count, aggregate
  order status from parcels, completeness from ledger rows.
- Explicit none-states: cap state, minimum state, code state,
  duration state, excluded counts required-not-zero. Absence never
  defaults to the generous reading.
- Disclosure adjacency as geometry: claim and disclosure same block,
  full text colour, never tooltip, never truncated limit/remedy,
  sponsored and personalisation labels before the claim.
- Consent construction: unchecked by construction with no pre-check
  field is the model every other opt-in should copy, including paid
  add-ons (G16).
- Demo world discipline: one fictional dataset, fixed demo now,
  arithmetic recomputed by validator, disclosure placement matrix.

## 8. Rulings owed by audit seats 97-100 / user

1. G06 struck MRP/previous treatment and card previous-date
   visibility.
2. G08 up-to floor: keep 10 percent with disclosure, raise it, or
   require typical-benefit disclosure.
3. G09 trust limit-shape runtime minimum and footer expiry adoption.
4. G16 paid add-on schema versus scoping fee kinds out.
5. G02 Bangla decline set and banned-list completion ownership
   (native-speaker review; no applier invention).
6. G18 exit/account surfaces: host copy law versus new components.
7. R1 runtime host-text scan scope per component family.

Until these land, Phase 3 appliers implement the structural gates
as specified, add A01-A80 to the shared constant, and treat every
CR verdict above as a fixture obligation, not a tone suggestion.
