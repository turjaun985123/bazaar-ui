# BazaarUI redesign -- scope ratification: the Phase 3 build list

Designer seat 100 of 100, Phase 2. Design specification only; no
product code is written or changed by this file. This seat ratifies
which of the 40 proposed components are built in Phase 3, which are
deferred as honestly-labelled proposed designs, and which are
dropped, and fixes the exact 100-seat Phase 3 applier plan skeleton.

Authority, in order where they disagree:

1. User order 2026-12-24: 100 planner/researcher, then 100 designer,
   then 100 applier seats; zero emoji anywhere; everything
   custom-built including icons.
2. `docs/redesign/research-integration.md`, Phase 1 close, scope
   ruling verbatim in substance: the gate requires the existing 32
   components redesigned and live; new components proposed in
   research are designed in Phase 2 and built in Phase 3 only where
   they replace or complete an existing surface without diluting
   the gate, prioritised by the Phase 2 scope audit seat. No
   release or tag is created.
3. `docs/redesign/design-integration.md` -- batch rulings, including
   canonical colour source, icon registry reconciliation (172
   canonical keys), token inventory (49 of 52), Bangla reviewed
   count zero, size tiers, migration version recommendation.
4. `design/showcase-components-index.md` section 4 -- the verified
   catalogue: 32 shipped + 40 proposed = 72 cards, nine groups.
5. `design/system-size-tiers.md` -- tiers s/m/l = 2,600 / 3,500 /
   4,500 gzip bytes, library cap 100,000 bytes for the shipped set,
   admission formula section 4.2 (batch cap 10 proposed components
   per release; cap grows by the lesser of tier cap and measured
   size plus 10 percent).
6. `design/showcase-patterns.md` -- six admitted patterns (results,
   product detail, compare, cart, checkout, order tracking),
   publish gating C7: a pattern publishes only when its component
   files ship; no lookalike substitution, no coming-soon page.
7. `design/system-route-manifests.md` -- 51 concrete routes; eight
   foundations pages promised by shell navigation; localisation
   and honesty have route rows but no dedicated page spec (C9).
8. `design/system-migration-table.md` section 9 -- version
   recommendation 0.2.0, 1.0.0 reserved, user decides, no release
   or tag ordered.

Zero emoji in this file and in everything it ratifies. Every glyph
in Phase 3 output is a custom icon referenced by key from the
reconciled registry, or real text.

## 0. Ratification summary

- BUILD in Phase 3: **10** proposed components. Exactly one
  admission batch under the size-tiers section 4.2 cap of 10 per
  release. Each one completes an existing shipped surface or is
  required to publish an admitted pattern whose other components
  already ship. No new journey is opened.
- DEFER: **29** proposed components. Specified, not built. The
  components index shows them as proposed (dashed frame, outline
  chip, "Design spec only -- no file yet", no live preview, no
  import snippet), they generate no detail route, no pattern that
  needs them publishes, and no count anywhere includes them as
  shipped.
- DROP: **1** proposed component, `bz-variant-selector`, with
  rationale in section 4. Its manifest entry, index card, and tier
  assignment are removed in the same commit that records this
  ratification, per index section 4.3: never a permanent maybe.
  Catalogue after ratification: 32 shipped + 10 building + 29
  proposed + 0 conditional = 71 cards at Phase 3 close if all 10
  build items land (42 shipped, 29 proposed).
- Gate order is absolute: the redesigned 32 live, zero emoji,
  custom icons, CI and Pages green come first. If Phase 3 runs
  short, proposed scope is cut in the reverse-priority order in
  section 5.3. Verification seats are never cut to save a proposed
  component.
- Phase 3 seat plan: 42 component seats (32 existing + 10 build),
  15 showcase, 13 systems/validator/browser-check, 5 docs/art,
  25 verification/defect-hunt. Total 100. Section 7 is the exact
  skeleton with seat ranges.

## 1. The gate, restated as testable conditions

Phase 3 is done when all of the following are proven on the exact
commit, not asserted:

G1. All 32 existing components redesigned to their Phase 2 specs,
    single file each, zero dependencies, `--bz-*` tokens from the
    canonical colour tables, taka default, integer poisha.
G2. The 10 BUILD components of section 3 shipped the same way, or
    formally cut under section 5.3 with the index and counts
    corrected in the same commit. A half-built BUILD item is
    proposed, never shipped.
G3. Zero emoji anywhere: components, showcase chrome, demo data,
    docs, README. Enforced by the validator emoji scanner
    (layered decode-and-rescan, closed allowlist), not by eye.
G4. Every icon custom-built from the reconciled registry, embedded
    only where used, hash-checked against the manifest. No
    external anything: no CDN, no web font, no remote image, no
    analytics.
G5. Showcase live on GitHub Pages: shell, home, components index,
    detail pages for shipped components only, eight foundations
    pages, five publishable patterns (compare withheld, section
    6.2), search. Counts generated from manifests, never typed.
G6. CI green on the exact commit: validator (101 BZV rules),
    browser-check matrix, size gates (per-file tier, library cap
    plus admitted allowance), Pages deploy. Live exercise of the
    deployed site: controls work, console errors zero, broken
    links zero, mobile 390x844 and desktop 1440x900 clean.
G7. Honesty surfaces hold: no fabricated defaults, demo data
    disclosed as fictional on every surface, proposed never
    dressed as shipped, Bangla draft never rendered or claimed
    (section 6.3), no size/version/support claim without its
    evidence and date.

Anything not serving G1-G7 is out of Phase 3 scope by definition,
however good its spec is. That is the Phase 1 scope ruling applied
strictly, and it is the only prioritisation rule used below.

## 2. Inventory of all 40 proposed components

Count verified against index section 4.2 (40 proposed) and
size-tiers section 3.2 (15 s / 15 m / 10 l = 40). Every row:
specifying spec, the existing surface it replaces or completes,
dependencies, size tier, honesty/accessibility risk, showcase
pattern dependence, verdict. Risk codes: H = a wrong build can
mislead about money, identity, consent, or order state, or break
keyboard/overlay access; M = misleading presentation or a11y
failure is plausible without care; L = presentational, failure is
visible and local. All rows additionally depend on the canonical
token set (49 of 52), the icon registry subset they embed, the
alias block, English strings plus draft Bangla strings (never
rendered unreviewed), and an authored manifest entry; only
dependencies beyond that baseline are named.

| # | Tag | Spec | Completes / replaces | Extra dependencies | Tier | Risk | Pattern dependence | Verdict |
|---|---|---|---|---|---|---|---|---|
| 1 | bz-category-menu | component-category-rail-menu.md | Completes bz-market-header: header spec keeps menu internals here; without it the header disclosure has no panel | MODAL/KEYS machinery, cat- icon set, header trigger contract | l | M: overlay focus trap, roving keys | Header panels inside results + product-detail demos | BUILD |
| 2 | bz-filter-chips | component-filter-panel-chips.md | Completes bz-filter-panel: active-filter state has no surface outside the panel | Chip pattern, count formatting | s | M: count honesty, removal focus | Results pattern requires it (C7) | BUILD |
| 3 | bz-results-toolbar | component-sort-toolbar.md | Completes bz-sort-select + results listing: count/sponsored/stale notices have no home | Sort vocabulary, numerals | m | H: sponsored disclosure, stale-result honesty | Results pattern requires it (C7) | BUILD |
| 4 | bz-load-more | component-pagination-load-more.md | Completes bz-pagination-bar: append-style listing beside numbered pages | Determinate bar only with real total | s | M: fake-progress risk if total invented | Results pattern requires it (C7) | BUILD |
| 5 | bz-campaign-slot | component-promo-banner.md | Completes bz-promo-banner campaign placement | Promo scene bodies (showcase weight), expiry contract | m | H: campaign terms/expiry honesty | None; refused campaign page | DEFER |
| 6 | bz-compare-tray | component-compare-tray-table.md | New surface: no compare entry point ships today | Tray state, one-sticky-bar rule | m | M: minimised pill vs sticky bar conflict open | Compare pattern (withheld) | DEFER |
| 7 | bz-compare-table | component-compare-tray-table.md | New surface: comparison is a new journey, not a completion | Money grammar, sticky columns, missing-never-no | l | H: winner-scoring / landed-cost honesty | Compare pattern (withheld) | DEFER |
| 8 | bz-stock-status | component-stock-status.md | Completes bz-product-card + bz-seller-card: stock claim currently has no honest carrier | Exact-count derivation, freshness ceilings | s | H: scarcity fabrication risk | Product-detail pattern | BUILD |
| 9 | bz-review-summary | component-rating-stars-summary.md | Completes bz-rating-stars + bz-review-card | Five-count distribution, histogram | m | H: denominator/histogram honesty; m-tier pressure flagged | Product-detail pattern (optional block) | DEFER |
| 10 | bz-media-viewer | component-media-viewer.md | Completes bz-image-gallery inspection | MODAL/MEDIA gesture machine, AI/edited disclosure | l | H: zoom-ceiling and disclosure honesty, focus trap | Product-detail pattern (gallery alone publishes) | DEFER |
| 11 | bz-variant-selector | component-variant-picker-selector.md | Conditional composite over bz-variant-picker; host matrix logic suffices for the gate | Axis/variant matrix computation | l | M: availability derivation errors | None | DROP |
| 12 | bz-wishlist-item | component-wishlist.md | Completes product-card wishlist toggle's saved list | Money grammar, tombstone states | m | M: price-change neutrality | None; wishlist page refused | DEFER |
| 13 | bz-wishlist-list | component-wishlist.md | Saved-list shell for item above | Guest persistence honesty, claim merge | m | H: persistence/merge claims | None; wishlist page refused | DEFER |
| 14 | bz-sticky-buy-bar | component-checkout-section-sticky-bars.md | Completes product-detail buy box on mobile scroll | One-sticky-bar rule, money grammar | s | M: price-in-bar must match buy box | Product-detail pattern contract | BUILD |
| 15 | bz-free-delivery-progress | component-free-delivery-progress.md | Completes bz-cart-drawer / price-summary threshold story | Scope/basis honesty, money grammar | s | H: threshold basis can mislead | Cart pattern (optional block) | DEFER |
| 16 | bz-voucher-card | component-coupon-voucher-card.md | Completes bz-coupon-box voucher presentation | Cap-and-realised-amount pairing | s | H: voucher value honesty | Cart pattern (optional block) | DEFER |
| 17 | bz-voucher-wallet | component-voucher-wallet.md | New collect-then-apply surface | Expiry states, list machinery | m | H: expiry/eligibility honesty | None; wallet page refused | DEFER |
| 18 | bz-checkout-section | component-checkout-section-sticky-bars.md | Completes checkout composition: delivery/payment/address sections have no progressive shell | Error-summary wiring, attemptable blocked commit | m | H: blocked-commit and amount-basis honesty | Checkout pattern requires it | BUILD |
| 19 | bz-sticky-place-order-bar | component-checkout-section-sticky-bars.md | Completes checkout commit on mobile | Amount-in-label, pending-fee rule | s | H: amount must never be stale or pending-as-final | Checkout pattern (section commit publishes without it) | DEFER |
| 20 | bz-delivery-slot-picker | component-delivery-slot-picker.md | Completes bz-delivery-options with dated slots | Absolute dates, exact capacity, cutoff derivation | l | H: capacity/cutoff fabrication risk | Order-tracking stack mention only | DEFER |
| 21 | bz-address-book | component-address-form-book.md | Completes bz-address-form for returning shoppers | Saved-address revalidation | m | H: stale address silently reused | None; account pages refused | DEFER |
| 22 | bz-phone-field | component-phone-field.md | Completes address-form + checkout + lookup: +880 validation currently duplicated ad hoc | Purpose-aware validation, digit folding, normalise core shared with address-form | l | H: validator inversion history; Class D adjacency | Checkout + order-tracking patterns | BUILD |
| 23 | bz-verification-panel | component-otp-verification.md | Completes bz-otp-input journey shell | Delay ladder, channel switch, Class D handling | m | H: code handling, resend honesty | None admitted | DEFER |
| 24 | bz-newsletter-signup | component-newsletter-push-optin.md | New engagement surface in footer area | Consent machinery, frequency-cap refusal, pair cap 7,500 | l (sub-cap 4,000) | H: consent/confirmshaming | None | DEFER |
| 25 | bz-push-optin | component-newsletter-push-optin.md | New engagement surface | Permission-state honesty, pair cap | m | H: consent, permission claims | None | DEFER |
| 26 | bz-error-summary | component-error-summary-alert.md | Completes every form surface: inputs spec error system has no summary carrier | Focus-to-summary, identical-wording links | s | M: focus management, wording drift | Checkout pattern | BUILD |
| 27 | bz-order-lookup | component-order-lookup-status.md | Completes bz-order-timeline for guests: timeline is unreachable without lookup | Enumeration-proof failure, field allowlist, phone-field | l | H: enumeration/privacy, byte-identical failure | Order-tracking pattern requires it | BUILD |
| 28 | bz-order-status-header | component-order-lookup-status.md | Completes order-tracking aggregate status | Derived aggregate, money split | m | H: aggregate must be derived, never host-supplied | Order-tracking pattern (timeline publishes without it) | DEFER |
| 29 | bz-return-terms | component-return-refund.md | Completes trust/footer return claim with claim-complete terms | Guarantor/window/condition/cost/remedy schema | s | H: claim completeness | Order-tracking return stack (optional) | DEFER |
| 30 | bz-return-flow | component-return-refund.md | New post-purchase journey | Evidence, handover cost matrix | l | H: cost/remedy honesty | Order-tracking return stack (optional) | DEFER |
| 31 | bz-refund-summary | component-return-refund.md | Completes refund state after return | Three refund clocks, destination ledger, no PIN field | m | H: money-state honesty | Order-tracking return stack (optional) | DEFER |
| 32 | bz-notification-centre | component-notification-centre.md | Completes header bell | MODAL inbox, marketing-excluded bell count, trio cap 11,000 | l | H: bell-count and read-state honesty | None; centre page refused | DEFER |
| 33 | bz-notification-list | component-notification-centre.md | List primitive for centre | Batching, filter sync | m | M: batching can hide notices | None | DEFER |
| 34 | bz-notification-item | component-notification-centre.md | Row primitive for list | Kind disc icons | s | L: row presentation | None | DEFER |
| 35 | bz-spinner | component-skeleton-loading.md | Completes loading escalation beside bz-skeleton-card | Escalation clock display only | s | M: indeterminate-progress honesty | None | DEFER |
| 36 | bz-progress | component-skeleton-loading.md | Determinate progress primitive | Real numerator/denominator only | s | H: fake progress if numbers invented | None | DEFER |
| 37 | bz-loading-region | component-skeleton-loading.md | Busy-region contract for async surfaces | Status-text escalation | s | M: aria-busy correctness | None | DEFER |
| 38 | bz-alert | component-error-summary-alert.md | Completes feedback beside bz-toast-stack + bz-empty-state | Money-state copy slots | s | H: pay-again must be unrepresentable while unknown | Checkout unknown-outcome scenario (toast/empty cover gate) | DEFER |
| 39 | bz-trust-badge | component-trust-badge-assurance.md | Completes footer trust strip / product buy box claim | Glyph gating, banned-vocabulary constant, spot-body ruling | s | H: claim honesty, banned vocabulary | Product-detail buy-box caps | DEFER |
| 40 | bz-assurance-list | component-trust-badge-assurance.md | Capped claim list beside badge | Claim expiry, banned-vocabulary scan | m | H: claim completeness/expiry | None | DEFER |

Inventory check: rows 1-40, each tag once. BUILD rows
1,2,3,4,8,14,18,22,26,27 = 10. DROP row 11 = 1. DEFER = 29.
10 + 29 + 1 = 40. Tier mix of BUILD: s 5 (filter-chips,
load-more, stock-status, sticky-buy-bar, error-summary), m 2
(results-toolbar, checkout-section), l 3 (category-menu,
phone-field, order-lookup). Tier-cap sum of the batch:
5x2,600 + 2x3,500 + 3x4,500 = 13,000 + 7,000 + 13,500 = 33,500
gzip bytes of cap, admitted under the formula in section 5.2, not
added to the library cap as a lump.

## 3. BUILD tier: the 10 gate-completing components

Admission test, applied to every row: (a) it completes or replaces
an existing shipped surface, or is required to publish an admitted
pattern whose remaining components ship; (b) the gate surface is
incomplete, unreachable, or dishonest without it; (c) it fits the
single 10-item admission batch and the seat arithmetic. All 10
pass all three; every DEFER row fails (a) or (b) or loses the
batch competition to a row that passes (b) harder.

1. **bz-category-menu** (l). The redesigned header is a
   layout-and-triggers shell whose spec explicitly puts menu
   internals in this file; shipping the header without it ships a
   disclosure trigger with no panel. Gate-incomplete without it.
2. **bz-filter-chips** (s). Filter state applied in the panel is
   invisible on the results surface without chips; results pattern
   cannot publish (C7).
3. **bz-results-toolbar** (m). Result count, sponsored disclosure,
   and stale-result notices have no carrier; a results page
   without sponsored disclosure is a honesty defect, not a missing
   nicety. Results pattern cannot publish without it.
4. **bz-load-more** (s). Append-style listing is the mobile default
   beside pagination; results pattern requires it. Small, host-
   driven states only, determinate bar only with a real total.
5. **bz-stock-status** (s). Product card and seller surfaces make
   availability claims today with no exact-count/freshness
   carrier; scarcity fabrication is the highest-frequency honesty
   risk in the catalogue. Cheapest H-risk closure available.
6. **bz-sticky-buy-bar** (s). Product-detail pattern's mobile buy
   contract; without it the pattern's primary action scrolls away
   on the library's home-market form factor. One-sticky-bar rule
   already specified against bottom nav.
7. **bz-checkout-section** (m). Delivery options, payment picker,
   address form, and price summary ship as parts with no
   progressive one-page shell, no attemptable blocked commit, no
   error-summary wiring. Checkout pattern cannot publish without
   it; checkout is the gate's money surface.
8. **bz-phone-field** (l). +880 validation is needed by address
   form, checkout, and order lookup; the Phase 1 validator
   inversion bug class lives here. One purpose-aware carrier
   beats three ad-hoc copies. Normalise core duplicated into
   address-form is priced in both tiers already.
9. **bz-error-summary** (s). The inputs error system is specified
   end-to-end except its summary carrier; forms that cannot
   summarise errors fail keyboard and screen-reader users first.
   Checkout pattern depends on the wiring.
10. **bz-order-lookup** (l). Order timeline ships but guests
    cannot reach it; enumeration-proof lookup is the entry point
    and its failure mode is a privacy property, not a feature.
    Order-tracking pattern cannot publish without it.

Publishable patterns after this batch: results, product detail,
cart, checkout, order tracking = 5 of 6. Compare is withheld
(section 6.2). Every publishable pattern's required proposed
components are inside the batch; no pattern publishes on a
lookalike.

## 4. DROP tier

**bz-variant-selector -- dropped.** Rationale: its own spec makes
it conditional on scope-audit admission; the shipped
bz-variant-picker single-axis primitive plus host-side matrix
logic covers the gate's product-detail surface; the composite is
the largest proposed file class (l, DATA/KEYS/LIST) buying
convenience, not completeness; and index section 4.3 forbids
leaving it as a permanent maybe. Consequences, same commit as this
ratification is applied: manifest entry removed, index card
removed, tier assignment removed, catalogue counts recomputed by
generation (71 cards), statusNote removed with the card. If a
future host need proves the composite, it re-enters as a new
proposal with its own spec update and admission decision; the
dropped spec text remains in git history as the starting point.
No other component is dropped: every other DEFER row names a real
surface a future batch may admit, and dropping specified work to
make counts look tidy would be dishonest bookkeeping.

## 5. DEFER tier and batch discipline

### 5.1 What deferral means, exactly

Deferred components keep their specs, their index cards (proposed
presentation: dashed frame, outline chip, spec-only line, no live
preview, no import snippet, no detail route), their manifest
entries with status proposed, and their tier assignments. They
generate no route (route-manifests section 3.3), appear in no
shipped count, publish no pattern, and are named in README and
release notes only as proposed designs. Search may find them;
search results label them proposed. Deferral is a scheduling
fact, never a quality verdict, and copy must not imply a ship
date: no "coming soon" anywhere.

### 5.2 Admission arithmetic for the BUILD batch

Size-tiers section 4.2: batches capped at 10 per release; on
admission the library cap grows by the lesser of tier cap and
measured gzip at first green CI plus 10 percent, rounded up to
100 bytes, recorded in the commit. This ratification admits
exactly 10, one batch, no exception requested. Planning figures:
tier-cap sum 33,500; at the catalogue planning utilisation of
about 74 percent of cap sum, projected measured growth is about
24,800 bytes, so the shipped-set cap moves from 100,000 to
roughly 124,800 by recorded increments as each file lands green,
never by editing the constant first. The redesigned 32 must
still fit 100,000 on their own (average tier utilisation at or
below 83 percent); BUILD files may not borrow headroom from the
32, and the 32 may not borrow from the admission allowance.
Deferred components admitted in a future release follow the same
formula in batches of at most 10; the full-catalogue ceiling of
190,000 (size-tiers 4.3) is unchanged by this ratification, and
dropping variant-selector lowers the projected ceiling by its
l-tier planning share (about 3,300 bytes at 74 percent), to
roughly 186,700 for 71 files. That headroom is not spent here.

### 5.3 Cut order if Phase 3 runs short

Cut proposed scope, never verification, in this order (first cut
first): sticky-buy-bar, load-more, stock-status, filter-chips,
error-summary, results-toolbar, checkout-section, order-lookup,
phone-field, category-menu. Rationale: cut from pattern-polish
toward gate-completeness; the last four are surfaces that are
broken or unreachable without their component. Each cut moves
the component to DEFER presentation in the same commit, removes
its detail route generation, and re-checks pattern publish
gating: cutting filter-chips, results-toolbar, or load-more
withholds the results pattern; cutting checkout-section withholds
checkout; cutting order-lookup withholds order tracking. A cut
is reported as a cut in the final gate report, with the seat
that failed and why; silent scope shrinkage is a honesty
violation. Freed seats move to verification/defect-hunt, not to
promoting a DEFER component mid-flight: promotion needs a new
admission decision, because mid-flight promotion is how gates
dilute.

### 5.4 Why the near-misses deferred

Recorded so Phase 3 does not relitigate: review-summary,
media-viewer, free-delivery-progress, voucher-card,
sticky-place-order-bar, order-status-header, trust-badge, and
alert each complete a real surface, and each lost to the batch
cap against a component whose absence breaks or dishonests the
gate surface itself. Their host surfaces publish honestly without
them (rating-stars plus review-card; gallery browsing; price
summary; coupon box; in-section commit; timeline; footer trust
strip; toast plus empty-state plus error-summary). Compare,
wishlist, voucher wallet, address book, notification family,
return/refund family, newsletter/push, delivery slots, campaign
slot, verification panel, and the loading trio open or extend
journeys the gate does not require; several carry H consent,
money, or persistence risk that deserves its own batch with its
own verification share, not the tail of this one.

## 6. Ratifications beyond the component list

### 6.1 Foundations localisation and honesty routes: build assembled

Ratified: **build both pages in Phase 3 by assembly; do not defer
the routes; do not commission new page specs.** The shell
navigation already promises eight foundations pages
(route-manifests C9); deferring two routes would break a shipped
promise or force nav surgery to hide them, both worse than
assembly. Content sources are already specified: localisation
from system-bangla-strings-glossary (speaker-review law, coverage
counting, fallback rules), system-numerals-locale (three numeral
classes, lakh grouping), and the global-toggles coverage surface;
honesty from the demo-data disclosure charter, the claim register
(system-docs-readme), privacy classes (system-privacy), and the
proposed-component presentation rules. One showcase seat (52)
assembles both pages from those sources with generated counts;
no new claim is authored on either page that its source spec does
not already make. The localisation page states the Bangla draft
status and reviewed count (zero until speaker review) as its
first fact, not a footnote. The honesty page lists what the
library does not claim. If assembly cannot fill a page without
inventing content, the page ships shorter, never padded.

### 6.2 Compare pattern: withheld, honestly

With compare-tray and compare-table deferred, the compare pattern
does not publish in Phase 3 (patterns C7 publish gating). It
appears nowhere as a pattern card, sidebar entry, or search
result labelled as available; the components index still lists
both components as proposed. Five patterns publish. This is the
scope ruling working as intended: an admitted design whose
components did not make the batch waits whole, rather than
publishing on substituted lookalikes.

### 6.3 Bangla shipping gate: draft only until speaker review

Ratified without softening: reviewed Bangla count is zero; every
Bangla string in Phase 3 output is draft, speaker-review-required;
unreviewed Bangla never renders (labelled English fallback with
correct lang attributes), counts as untranslated in every
coverage figure, and supports no "Bangla support" claim in README,
showcase, or release notes for any component whose table is
unreviewed. Phase 3 applier seats embed the draft tables, wire
the render gate and review-status manifest fields, and prove the
fallback behaviour; no applier or verification seat may mark a
table reviewed, and machine translation is never a review.
Speaker review is an external gate owned by the user (native
speaker, in context, recorded with reviewer identifier per
glossary section 3.6); it is not purchasable with applier seats,
and Phase 3 completion does not wait for it -- the gate is that
draft Bangla is structurally unable to reach a buyer, which is
provable in CI. The same law covers Bangla banned-vocabulary and
decline-copy closed sets flagged in batch 6 integration.

### 6.4 Product-art recipe bodies: author in Phase 3

Ratified: **author the 10 recipe scene bodies in Phase 3** (seats
73-74, five scenes each), from product-art section 8.1 recipes,
inside their geometry boxes and byte caps, hashed into the icon/
art manifest like the 10 delivered exact bodies. Rationale: demo
data and product-card/gallery fallbacks reference the prod-
vocabulary; shipping fixtures that point at recipe-only scenes
would either break or silently substitute prod-generic, and the
design-integration ruling already assigns exact-body authoring to
the Phase 3 product-art applier. Each authored body is judged
against its recipe (silhouette class, hero box, detail group) by
the verification pool, not by its author. A scene that cannot
fit its cap is redrawn simpler per the empty-scene rule, never
hand-minified; a scene that still fails stays recipe-only, is
removed from demo fixtures, and is reported -- fixtures never
reference a body that does not exist. No new prod- keys beyond
the closed 24-key vocabulary.

### 6.5 Version recommendation: user decides, no tag ordered

Ratified handling: the migration spec recommendation stands as
input -- **0.2.0 with breaking-change release notes, 1.0.0
reserved** for an explicit stability commitment -- and Phase 3
acts on none of it. No release, tag, or version bump is ordered
by this ratification or by Phase 3 itself. Appliers keep
package.json version unchanged, accumulate an Unreleased changelog
section, record per-component since dates in the manifest as
files land, and prepare release-note evidence (212 counted
breaking rows, migration table link, measured size figures with
dates, Bangla draft status first). When the user orders a
release, the version decision is theirs with this evidence in
front of them; the admission batch of section 5.2 is sized so a
single release decision covers it. Independent axes stay
independent: manifest schemaVersion, event verbListVersion, and
per-component since are never conflated with the package version.

### 6.6 Standing constraints carried into every seat

Zero emoji (validator-scanned); custom icons only, embedded only
where used, generic fallback for unembedded host keys; canonical
colour tokens only, no invented hex; token inventory inside the
52 cap with 3 reserve unspent unless seat-85 reconciliation is
formally amended; no external requests from any route; integer
poisha, pending never Free or zero, incomplete total never
labelled Total; Class D data never in events, logs, or demo
fixtures; components zero storage/network/cookies. A seat that
cannot meet a constraint stops and reports; it does not route
around it.

## 7. Phase 3 seat plan skeleton: exactly 100 applier seats

Seat cost model: one component seat delivers one single file plus
its authored manifest entry, detail-page presets/demo slice, and
index card data -- component, manifest, and showcase share are
inside the seat, not billed elsewhere. Verification share is
pooled: 25 verification seats over 42 components is 0.60
seat-equivalents per component of pool, of which 12 seats are
component defect-hunt/reverify (0.29 per component) and 13 cover
showcase, accessibility, honesty, size, and the final live gate.
Effective cost per BUILD item: 1.00 applier seat + 0.29 component
verification share = 1.29 seat-equivalents; the 10-item batch
costs 10 seats direct, about 12.9 seat-equivalents loaded. The
existing 32 cost 32 direct, about 41.1 loaded. Components total
42 direct. Remaining 58 seats are showcase 15, systems 13,
docs/art 5, verification 25. 42 + 15 + 13 + 5 + 25 = 100.
Verification is 25 percent of the program and is the floor, not
the buffer: section 5.3 cuts proposed components before touching
it, and freed seats flow into it.

| Seats | Count | Work |
|---|---|---|
| 1-32 | 32 | Existing components redesigned, one seat per file in nine-group journey order: navigation 5 (header, category-rail, breadcrumb, bottom-nav, footer), discovery 6 (search-bar, filter-panel, sort-select, pagination-bar, flash-sale-countdown, promo-banner), product 9 (product-card, price-tag, rating-stars, image-gallery, variant-picker, quantity-stepper, seller-card, review-card, qa-item), cart 4 (cart-line-item, cart-drawer, coupon-box, price-summary), checkout 2 (delivery-options, payment-picker), forms 2 (address-form, otp-input), orders 1 (order-timeline), feedback 3 (toast-stack, skeleton-card, empty-state). Each seat: file, manifest entry, presets, index data. Address-form and product-card are the flagged tight files (size-tiers 6.4); their seats start first in wave order. |
| 33-42 | 10 | BUILD batch, one seat per component in admission order: 33 category-menu, 34 filter-chips, 35 results-toolbar, 36 load-more, 37 stock-status, 38 sticky-buy-bar, 39 checkout-section, 40 phone-field, 41 error-summary, 42 order-lookup. Each seat includes manifest entry, presets, index data, and the admission record (measured size, cap increment) at first green CI. |
| 43-44 | 2 | Showcase shell: router, chrome, global toggles (theme/language/numerals/RTL-test/motion), pre-paint script, route manifest generation. |
| 45 | 1 | Showcase home: claim-free hero, quickstart copy-a-file, generated counts only. |
| 46 | 1 | Components index: 71 cards, nine groups, schematic sprite, search/filter/sort, proposed presentation, count honesty. |
| 47-48 | 2 | Component detail template: generated API tables, presets, bounded controls, event log with Class D redaction, spec-mode for proposed. |
| 49 | 1 | Foundations colour + tokens pages: runtime-resolved values, contrast/CVD presentation, copy-name-only. |
| 50 | 1 | Foundations icons page: contact sheet from manifest, hash display, flip registry, route-lazy manifest within budget. |
| 51 | 1 | Foundations typography/spacing + motion + accessibility pages: specimens both scripts, focus/forced-colors specimens. |
| 52 | 1 | Foundations localisation + honesty pages, assembled per section 6.1. |
| 53 | 1 | Pattern: results page (requires seats 34-36 landed). |
| 54 | 1 | Pattern: product detail (requires seats 37-38 landed). |
| 55 | 1 | Pattern: cart page and drawer. |
| 56 | 1 | Pattern: checkout (requires seats 39-41 landed). |
| 57 | 1 | Pattern: order tracking (requires seat 42 landed). Compare pattern: no seat, withheld per section 6.2. |
| 58-59 | 2 | Token/icon system: alias-block template rollout, icon registry manifest, embedding helper, hash drift checks, settings/more-vertical and other seat-85 assigned bodies. |
| 60-61 | 2 | API/event manifest machinery: authored entries for 42 shipped + 29 proposed, extraction comparison both directions, index/detail/search projections. |
| 62-63 | 2 | Validator: 101 BZV rules, emoji scanner, external-resource hard zero, token/icon fidelity, size gates, banned copy, no inline suppression. |
| 64-65 | 2 | Browser-check matrix: manifest-derived controls, keyboard/focus assertions, screenshot artifact (no pixel-diff gate before user-approved baselines), verify-live hash comparison, zero retries. |
| 66 | 1 | CI + Pages: workflows, size report printing every cap and headroom, deploy, fresh-download smoke of the deployed site. |
| 67 | 1 | Numerals/locale replication: bz-num/bz-date snippets hash-checked across carriers, verbatim test vectors, lakh grouping. |
| 68 | 1 | Bangla strings infrastructure: embedded draft tables, common-key hash checks, review-status manifest, render gate, coverage counting. No review marking (section 6.3). |
| 69 | 1 | Demo data: one fictional world, fixed disclosed demo now, demo clock, exact cart arithmetic, disclosure on every surface. |
| 70 | 1 | Docs search: generated index, deterministic tiers, overlay and page one engine, no persisted recents. |
| 71 | 1 | README + claim register: generated tables, no external badges, Bangla draft status first, proposed listed as proposed. |
| 72 | 1 | Migration/privacy/changelog: 212-row table applied, privacy wording exact, Unreleased section accumulated, version untouched (section 6.5). |
| 73-74 | 2 | Product-art recipe bodies: 10 scenes authored, capped, hashed (section 6.4). |
| 75 | 1 | Docs coherence: route/query registry audit, link integrity across showcase and docs, search-kind and taxonomy rollup checks. |
| 76-83 | 8 | Component defect hunt by group: navigation/discovery 2, product 2, cart/checkout 2, forms/orders/feedback/build-batch 2. Spec-vs-file audit, honesty states exercised, not eyeballed. |
| 84-87 | 4 | Showcase live exercise: every route, every control, mobile 390x844 + desktop 1440x900, console zero, broken links zero, proposed presentation verified. |
| 88-90 | 3 | Accessibility verification: keyboard-only browse-to-checkout journey, focus ring and forced-colors, CVD redundant encoding, 200-400 percent zoom at 320px. |
| 91-92 | 2 | Honesty verification: emoji scan evidence, banned vocabulary, demo-data disclosure, count generation, no fabricated defaults, sponsored/claim gating. |
| 93-94 | 2 | Size/performance verification: tier and library-cap arithmetic from CI report, route budgets, low-end profile, live-preview caps. |
| 95 | 1 | Bangla gate verification: unreviewed never renders, fallback labelling, coverage counts, no support claim anywhere. Explicitly not speaker review. |
| 96 | 1 | RTL test mode + numerals verification: flip registry behaviour, three numeral classes, lakh vectors in situ. |
| 97-98 | 2 | Defect-fix reverify: every defect found by seats 76-96 retested on the fix commit; regression checks added where the defect class recurs. |
| 99 | 1 | CI/Pages gate: exact-commit green evidence collected, deploy verified live, admission cap increments audited against measurements. |
| 100 | 1 | Final gate report: G1-G7 evidence, cuts if any with reasons, deferred list restated, version decision packet for the user. No tag, no release. |

Arithmetic check: components 32 + 10 = 42 (seats 1-42); showcase
2+1+1+2+1+1+1+1+1+1+1+1+1 = 15 (seats 43-57); systems
2+2+2+2+1+1+1+1+1 = 13 (seats 58-70); docs/art 1+1+2+1 = 5
(seats 71-75); verification 8+4+3+2+2+1+1+2+1+1 = 25 (seats
76-100). 42 + 15 + 13 + 5 + 25 = 100. No seat is double-counted;
pattern seats 53-57 depend on BUILD seats but are showcase work,
and their dependence is a wave-order constraint, not extra cost.

Wave order (seat ranges are ownership, not chronology): systems
contracts first (58-63, 67-68) so component seats build against
frozen validator/manifest/token rules; existing 32 next with
tight files first; BUILD batch after its host surfaces land
(category-menu after header, checkout-section after delivery/
payment, order-lookup after timeline and phone-field); showcase
shell/index/detail in parallel with components against manifest
projections; patterns last among build seats; verification seats
run as defect hunt from the first green component wave, with
97-100 reserved for reverify and the final gate. If a wave slips,
section 5.3 cut order applies; verification seats 76-100 are
never reassigned to building.

## 8. Acceptance checks for this ratification

A1. Inventory completeness: 40 proposed tags, each once, verdicts
    sum 10 BUILD + 29 DEFER + 1 DROP = 40; cross-checked against
    index section 4.2 and size-tiers section 3.2.
A2. Batch discipline: BUILD count 10 equals the admission batch
    cap; tier-cap sum 33,500 stated; cap growth by formula only.
A3. Pattern gating: five patterns publishable with required
    components inside BUILD; compare withheld with no seat.
A4. Seat arithmetic: ranges 1-42, 43-57, 58-70, 71-75, 76-100
    sum to 100 with no gaps or overlaps; verification 25 is the
    stated floor.
A5. Bangla gate, version handling, localisation/honesty assembly,
    and product-art authoring each ratified in section 6 with an
    owner seat or an explicit external gate.
A6. Zero emoji in this file, verified by scan before reporting;
    no product code, build, linter, test, or server run by this
    seat.

## 9. What this seat did not decide

Deferred-component admission order for future batches (a future
scope decision with measured Phase 3 evidence); speaker review of
Bangla (user-owned external gate); the version number and any
release or tag (user decision, section 6.5); pixel-diff baselines
(user-approved screenshots first); real-device and design verdicts
(the user's eyes, as always). Audit seats 97-99 reconciliations
(token counts, taxonomy rollups, empty-scene stage, bell wording)
stand as recorded in design-integration; nothing in this
ratification depends on their outcome except that BUILD files use
canonical token names and delivered icon keys only.
