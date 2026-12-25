# BazaarUI redesign program — seat ledger

Ordered 2026-12-24: 100 planner/researcher seats, then 100 designer seats,
then 100 applier seats. No emoji anywhere. Everything custom-built,
including every icon (hand-built inline SVG). Single-file components stay
single-file, zero dependency, no build step.

Seat counts in this ledger are actual started/completed/failed counts.
100 per phase is the total over the phase, launched in paced batches,
never 100 at once and never rounded up.

## Gate

Redesigned BazaarUI live on GitHub Pages: zero emoji in the repo
(CI-enforced), every icon a custom inline SVG, no external fonts, images,
icon packs, frameworks or CDNs, all 32 components single-file, CI and
Pages green on the exact commit, browser-check console errors 0, no
overflow at 390x844 or 1440x900, controls asserted. Design quality is
the owner's verdict from the live site and screenshot artifact.

## Baseline (commit 0de6752)

Emoji and icon-glyphs are pervasive: wordmark and theme toggle in
index.html, category-rail and mobile-bottom-nav default icons, empty-state
default icon, cart-drawer celebration and empty icon, flash-sale bolt,
star/heart/check/cross text glyphs in product-card, rating-stars,
review-card, seller-card, order-timeline, toast-stack, filter-panel,
showcase demo data and product imagery glyphs, registry snippets, README
examples, and check/cross marks in CI tool output. All of these are in
scope for removal.

## Phase 1 — planner / researcher seats (100 ordered)

Status: complete. Batches 1-9 integrated (seats 1-100) into
research-integration.md.
Started: 100. Completed: 100. Failed: 0.

Component UX research (1-32): address-form, breadcrumb-trail,
cart-drawer, cart-line-item, category-rail, coupon-box, delivery-options,
empty-state, filter-panel, flash-sale-countdown, image-gallery,
market-footer, market-header, mobile-bottom-nav, order-timeline,
otp-input, pagination-bar, payment-picker, price-summary, price-tag,
product-card, promo-banner, qa-item, quantity-stepper, rating-stars,
review-card, search-bar, seller-card, skeleton-card, sort-select,
toast-stack, variant-picker.

Thematic research and planning (33-100): checkout flow; search and
discovery; cart abandonment; cash-on-delivery trust; mobile-banking
payment UX; Bangladesh marketplace patterns; taka pricing and formatting;
delivery zones; Amazon patterns; Shopify patterns; eBay patterns; Etsy
patterns; AliExpress patterns; WCAG contrast; focus management; touch
targets and thumb zone; performance budget; iconography principles;
colour psychology for commerce; typography without external fonts; motion
and micro-interaction; dark mode; responsive layout; trust signals;
review credibility; Q&A credibility; flash-sale urgency ethics; empty
states; loading and skeleton states; error states; form validation; OTP
UX; seller credibility; Bangla i18n readiness; RTL readiness;
design-token architecture; component API consistency audit; event naming
audit; showcase information architecture; custom SVG product imagery;
price and discount presentation; stock and scarcity honesty; wishlist
UX; product comparison readiness; Bangladesh address and district UX;
Bangladesh phone-number UX; order-tracking UX; returns and refunds UX;
coupon UX; free-shipping thresholds; variant selection; gallery zoom;
rating distribution display; mobile filter UX; sort UX; pagination versus
infinite scroll; header and navigation IA; footer trust and legal;
mobile bottom navigation; promo-banner ethics; toast and notification UX;
screen readers with shadow DOM; keyboard navigation patterns; reduced
motion; colour-vision-safe palette; low-end devices and slow networks;
privacy with no tracking; verification plan and emoji-audit method.

## Phase 2 — designer seats (100 ordered)

Status: complete. Batches 1-9 integrated (seats 1-100) into
docs/redesign/design-integration.md; 100 spec files under
docs/redesign/design/.
Started: 104 attempts (100 seats + 4 relaunches). Completed: 100. Failed: 4.

Seat map: foundations 1-12 (colour light, colour dark/CVD, spacing,
radius/shadow/elevation, typography, motion, focus/forced-colors,
buttons, inputs, badges/chips, cards/surfaces, icon geometry/logo);
icons and illustration 13-24 (core navigation/commerce, core actions,
status/feedback, category A, category B, payment, empty scenes A,
empty scenes B, product art, filled variants, RTL flip/contact sheet,
promo/hero illustration); navigation/discovery components 25-36;
product components 37-48; cart/checkout components 49-60;
feedback/trust/order components 61-72; showcase 73-84; systems
85-96 (token alias pattern, Bangla strings/glossary, numerals/locale,
API manifest, event manifest, validator, browser-check matrix, size
tiers, migration table, docs/README, privacy doc, route manifests);
audits 97-100 (consistency, accessibility, honesty copy, scope
ratification). Each seat writes one design specification under
docs/redesign/design/.

## Phase 3 — applier seats (100 ordered)

Status: complete. Seat plan per scope ratification: components
1-42 (32 existing + 10 build), showcase 43-57,
systems/validator/browser-check 58-70, docs/art 71-75,
verification/defect-hunt 76-100. Waves of 6.
Started: 100. Completed: 100. Failed: 0. Seats 11
(image-gallery), 46 (components index), 68 (Bangla strings)
and 71 (README/claim register) were blocked by
execution-risk flags, then completed 2026-12-25 on the
owner's explicit go-ahead naming those scopes. Seat 99
(CI/Pages gate) and seat 100 (final gate report) are the
final gate coordinator's own execution and report.

Coordinator integration pass (2026-12-25): 6 integration fix
seats started and completed with disjoint file ownership,
clearing all 157 genuine validator violations (308 total to
151, every remaining violation in blocked README.md 97 +
components/image-gallery.js 54, plus 4 NOT-RUN evidence
items). Parts schema landed (R-25), API-005 predicate
corrected (R-26), search index synced to 302 entries / 177
icon entries, manifest token/icon declarations synced
(manifest-check drift back to the single blocked gallery
finding), token-audit drift back to baseline 40 (gallery 38
+ foundations-colour computed-rgb specimens 2). Library
gzip 629,744. No push at that point: tree was red by design until the
four blocked seats landed on user go-ahead.

Final gate integration (2026-12-25): the four blocked seats
landed (validator 151 to 4), then 3 final integration seats
(A validator BLOCKED-entry removal + README gallery API +
size re-ratification to 654,162 gzip library total; B
components index page + stale blocked-reference cleanup +
gallery mounted in product pattern; C validator NOT-RUN
closing evidence, ruling R-29) brought the validator to
0 violations, 2 delegated, 0 not-run, exit 0, with
icon-registry, token-audit, manifest-check, event-check
and numerals-check all clean. Extra seats beyond the 300
ordered: 6 coordinator integration + 3 final integration
+ 7 CI fix-round seats (D-J, after the first integrated
push failed browser-check with 515 errors; local diagnosis
brought that to 2, both then fixed) = 16, recorded here,
never counted into the 300. Emoji
hits 0. Bangla remains unreviewed everywhere
(BN_REVIEWED=false, 42 catalogs); no native review is
claimed. The integrated slice pushes once to main; CI and
Pages verdicts are reported in the final gate report
(seat 100), and design quality remains the owner's
verdict from the live site and screenshot artifact.
