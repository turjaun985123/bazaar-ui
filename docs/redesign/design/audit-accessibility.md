# BazaarUI redesign — accessibility audit (designer seat 98 of 100)

Phase 2 design specification only. This file audits the design corpus
against the Phase 1 accessibility directives and WCAG 2.2 AA success
criteria (named by number). It contains no product code and orders no
build, lint, test, or server run.

## 0. Scope, method, and the no-conformance rule

Corpus audited:

- Phase 1: `docs/redesign/research-integration.md` — thematic directives
  on contrast, focus, touch, reduced motion and vestibular safety,
  colour-vision-safe palette, screen readers with shadow DOM, keyboard
  navigation patterns, and the verification plan (axe, Playwright aria
  snapshots, manual reader matrix).
- Phase 2: `docs/redesign/design-integration.md` plus the 96 specs under
  `docs/redesign/design/`, read in depth for
  `focus-forced-colors.md`, `colour-light.md`, `colour-dark-cvd.md`,
  `system-browser-check-matrix.md` section 9 (keyboard), `motion.md`,
  `buttons.md`, `inputs.md`, `typography.md`, `spacing-layout.md`, and
  grepped for accessibility, keyboard, ARIA, live-region, forced-colors,
  and reduced-motion sections across all component specs (47
  `component-*.md` files; 64 of 96 specs carry an accessibility heading;
  all 47 component specs mention forced-colors and reduced motion).

Verdict vocabulary, per area:

- **Specified** — the corpus states a rule precise enough for a Phase 3
  applier to implement and a checker to assert.
- **Gap** — no rule, an incomplete rule, or a rule with no named check.
- **Contradiction** — two specs state incompatible rules; an applier
  following either one violates the other.

**No conformance claim is made anywhere in this audit.** A specified
rule is a design intention, not evidence. Nothing in Phase 2 proves any
WCAG criterion: proof requires, at minimum, the Phase 3 CI validator
and browser-check matrix running green on the exact commit, plus the
manual assistive-technology evidence listed in section 15. Where this
audit says a design "meets" a numeric floor, it means the declared
token values compute to that ratio on paper. It does not mean a shipped
component was measured.

Severity scale for findings:

- **High** — blocks an accessibility claim, or lets a Phase 3 applier
  ship a barrier while following the spec as written.
- **Medium** — likely barrier for some users or some components, or a
  rule that cannot be checked as written.
- **Low** — residual risk, owner-verdict item, or polish with a named
  mitigation already present.

Finding count: **19 findings — 4 high, 10 medium, 5 low** (A-01 to
A-19, indexed in section 16). Areas with no finding are recorded as
specified so Phase 3 does not re-litigate them.

## 1. Contrast pairs (WCAG 1.4.3 Contrast (Minimum), 1.4.11 Non-text Contrast, 1.4.1 Use of Color)

Verdict: **specified, with two declared limits and one residual-risk
finding.**

Evidence:

- Light theme declares every text pair with computed ratios, minimum
  4.73:1 (`on-success` on `success`), all others 4.88:1 or better, and
  every non-text pair at 3.45:1 or better (`colour-light.md` section 5).
  The CI matrix encodes exactly the declared pairs and fails on any
  undeclared pair a component uses. This closes the Phase 1 known
  failures (muted-on-muted, accent stars, white-on-fill) by
  construction; banned combinations are listed in `colour-light.md`
  section 7.
- Dark theme declares text minimum 4.75:1 and non-text minimum 3.04:1
  (`colour-dark-cvd.md` section 7), including the sale-fill edge rule:
  sale reaches 3:1 only on inset/bg/surface, so on muted, raised,
  overlay, or media the badge carries a 1px `sale-text` edge (4.75:1 on
  overlay). The same edge rule covers primary, danger, and warning
  badges on photos. Phase 3 must treat the edge as part of the badge,
  not decoration; a badge rendered without it on overlay is a 1.4.11
  failure the token table alone will not catch, because the pair
  sale/overlay is deliberately undeclared. The browser-check matrix
  must assert edge presence on media/overlay placements, not only pair
  ratios.
- Placeholder text is `text-muted` holding 4.5:1 and is never the label
  (`inputs.md` section 1.1; dark placeholder 10.70:1 in
  `colour-dark-cvd.md` section 7.1). Disabled value text is held at
  3:1 minimum by library law although WCAG exempts disabled controls
  (`inputs.md` section 1.1; `colour-dark-cvd.md` section 1). Both are
  stricter than AA and are recorded here so no applier "fixes" them
  down to the exemption.

Known limit 1 — on-danger is non-text/large only (dark). `on-danger` on
`danger` computes 5.00:1 normally but 3.63:1 under protanopia
simulation; white on danger fails normally at 3.89:1. No ink passes
normal-size text on this fill in both normal and simulated vision at
the lightness rank danger must occupy (`colour-dark-cvd.md` section
7.3). The design response is correct: normal-size text on danger fill
is banned; the destructive button is danger-tint background,
danger-text label (5.87:1, simulated minimum 5.34:1), danger-text edge,
cross-in-disc icon, verb label naming the object. Light theme has no
such limit (`on-danger` on `danger` 6.54:1, `colour-light.md`
section 5), which creates the residual risk:

- **A-05 (medium, gap in enforcement).** The ban is theme-asymmetric.
  A component authored and eyeballed in light theme with a filled
  danger button looks correct and fails only in dark. The contrast
  matrix must carry the on-danger row as a known-limit row with class
  non-text/large, and the validator must fail any normal-size text
  node whose background resolves to `danger` fill in either theme —
  a pair-ratio check alone passes the light rendering and never sees
  the intent. Exact fix for Phase 3: encode section 7.3 as (a) matrix
  known-limit row, (b) validator rule banning text-on-danger-fill
  outside the icon/large class, (c) browser fixture rendering the
  destructive button in dark and asserting tint treatment. Spec
  amendment needed: `buttons.md` danger variant must state the
  tint treatment as the only form in both themes, so no applier
  implements a light-only filled variant.

Known limit 2 — pale success and saved in dark. Success fill at L* 85.9
and saved at L* 78.0 are pastel by construction; that is the price of
delta-L separation inside the range where dark ink still reads on the
fill (`colour-dark-cvd.md` section 6.3). Contrast is not the issue
(on-success 11.07:1; saved/surface 9.41:1); identity at badge size is.
Saturation is kept as high as the L* slot allows, and both states carry
shape plus word cues (section 9 below), so 1.4.1 does not depend on
recognising the hue.

- **A-15 (low, owner verdict).** If the owner's eye rejects the pastel
  top rank on the live showcase, the recorded fallback (compress to
  delta-L 8 with more exemptions) weakens achromatopsia separation.
  Phase 3 must not retune silently. Exact fix: none in code; the
  showcase foundations-colour page must show success/saved at badge
  size in dark, greyscale, and simulated views so the verdict is taken
  on evidence, and the decision recorded before any token change.

Also specified and closed: link identification (persistent underline
inline, underline on hover and focus for nav; 1.4.1), required marker
shape plus accessible name, semantic colour banned on money amounts,
opacity-dimmed text banned as a muted substitute
(`colour-dark-cvd.md` sections 7.4, 9). One contradiction against the
opacity ban is recorded as A-07 in section 3.

## 2. Focus visibility, geometry, and clipping (WCAG 2.4.7 Focus Visible, 2.4.11 Focus Not Obscured (Minimum), 2.4.13 Focus Appearance as adopted geometry, 1.4.11)

Verdict: **specified to an unusually checkable standard, with token-name
drift and one shadow-only wording contradiction.**

Evidence (`focus-forced-colors.md`):

- One geometry library-wide: 2px inner band plus 3px outer band, 5px
  footprint, external construction by default, inset construction for
  named clipped contexts (section 3, section 5.2 table: bottom-nav
  slots, rails with 6px padding, facet lists, listbox rows, sticky
  bars, toast actions, carousel cards). The near-opposite luminance
  pair guarantees at least one band at 4.5:1 or better against any
  single background (section 2 proof), clearing the 1.4.11 3:1 floor
  on photography where the background is unknowable. The honest limit
  is stated: a hard photo edge exactly under the ring can still reduce
  local legibility (section 11).
- `:focus-visible` versus `:focus` decision table (section 4.1),
  `outline: none` banned except the paired inner-input case,
  programmatic focus forced visible via `data-bz-focus-ring`
  (section 4.2), ring z-order over siblings, hover/active/selected
  never shrink the ring.
- Clipping: 6px clearance rule, rail `padding-block: 6px` and
  `scroll-padding-inline: 6px`, scroll-padding host formula with the
  8px (5px ring plus 3px) non-negotiable allowance (section 5.3),
  directly addressing 2.4.11 for sticky header, bottom nav, and sticky
  bars. `prefers-contrast: more` widens the outer band to 4px
  (section 3.5).
- Verification: validator rules F1-F8 and Playwright tests T1-T5,
  including pixel sampling for clipped rings and a browse-to-checkout
  keyboard journey asserting computed outline at every stop
  (section 10). The browser-check matrix assigns these cells and rule
  IDs BZC-KEY-005 to BZC-KEY-008 (`system-browser-check-matrix.md`
  section 9.2).

Findings:

- **A-06 (medium, contradiction).** Four focus token names circulate in
  the corpus: `--bz-focus-inner` (117 uses), `--bz-focus-ring` (122),
  `--bz-focus-ring-inner` (18), `--bz-focus-ring-outer` (14). The focus
  spec names `--bz-focus-ring` plus `--bz-focus-ring-inner`
  (section 2); component specs predominantly write `--bz-focus-inner`.
  Design-integration already flags the drift (batch 3) and assigns it
  to seat 85, but as written an applier cannot know which name the
  contrast matrix keys on, and a host overriding the documented pair
  may override names no component reads — silently breaking the
  section 2 host-override contract. Exact fix: seat 85 reconciliation
  must publish one canonical pair, the validator must fail the other
  spellings, and `focus-forced-colors.md` section 2 must be amended to
  the canonical names. Related wording contradiction:
  `colour-dark-cvd.md` section 6.4 describes the ring as two
  box-shadows (`0 0 0 2px`, `0 0 0 4px`) "or the outline equivalent
  owned by seat 7". A shadow-only ring violates focus spec principle 2
  and disappears in forced-colors. Amendment: section 6.4 must state
  the outline construction as the only form and delete the shadow-only
  geometry (which also disagrees on total width, 4px versus 5px).

## 3. Target sizes (WCAG 2.5.8 Target Size (Minimum) AA, 2.5.5 Target Size (Enhanced) AAA as library law, 2.5.3 Label in Name)

Verdict: **specified above AA; one declared exception; one opacity
contradiction.**

Evidence: 44px floor, 48px default, 52px navigation, 56px primary
sticky, clamped in the control-height tokens themselves so a host value
cannot lower a target below 44px (`spacing-layout.md` sections 1-2;
`buttons.md` section 4 sizes 44/48/52/56; `inputs.md` section 1.2
`max(44px, ...)` clamp). Compact density never goes below 44px. Rating
stars are 44x44 abutting targets, OTP boxes 56px block with inline
clamp floor 44px, wishlist 44x44 hit area over a smaller visible disc,
chip remove 44px inside the chip box. Inline prose links are the one
named exception, matching the WCAG inline exception to 2.5.8
(`spacing-layout.md` section 2). Adjacent-target separation and
hit-layer construction are specified in `badges-chips.md` and
`spacing-layout.md`. All of this exceeds the AA 24px minimum of 2.5.8
and meets the AAA 44px of 2.5.5 as library law — which is precisely
why the one exception must be recorded as a law breach, not an AA
failure:

- **A-08 (medium against library law; not an AA failure, gap in
  remedy).** Compare tray compact thumbnails: at 32px thumbs the
  remove hit areas clip to a 36px pitch, below the 44px floor
  (`component-compare-tray-table.md` sections 11.4 and conflict C4).
  36px still passes WCAG 2.5.8 AA (24px minimum, spacing exception
  aside) and fails only the library's own 44px law and AAA 2.5.5. The
  spec's justification — the same remove exists at full size in the
  table header, tray remove is a convenience duplicate, clear-all
  exists — is honest but incomplete: the duplicate is in a different
  surface (the table), so a touch user in the tray at 320px has no
  full-size remove without opening compare. Exact fix, one of:
  (a) drop to three thumbnails at the compact breakpoint so pitch
  returns to 44px, (b) move compact remove out of the thumbnail corner
  into a 44px row action, or (c) record a ratified exception to the
  44px law in `spacing-layout.md` naming this single case, with a
  browser assertion that the clipped target is at least 36px and
  neighbours never steal taps. Shipping it as an unratified known
  limit leaves every future sub-44 target able to cite it as precedent.
  The audit recommends (a) or (b); (c) only by explicit owner ruling.

- **A-07 (medium, contradiction).** `cards-surfaces.md` disabled option
  treatment sets content at 55% opacity (reason line excepted).
  `colour-dark-cvd.md` section 7.4 bans opacity-dimmed text or icons to
  fake a muted state, because contrast becomes uncomputable; Phase 1
  redundant-encoding law requires disabled carried by reason text and
  state attributes, never opacity alone (`colour-dark-cvd.md`
  section 9). At 55% opacity over an unknown card background, neither
  1.4.3 nor 1.4.11 can be asserted from the token matrix. Exact fix:
  amend `cards-surfaces.md` to the token treatment (text-muted /
  border-strong literals, dashed or weighted boundary, reason at full
  strength) and add a validator grep failing opacity below 1 on text
  or icon selectors in disabled states, with the skeleton/spinner
  animation allowlist as the only exceptions.

Label in name (2.5.3) is specified: no aria-label duplicating visible
text, visually-hidden prefixes only, icon-only name templates verb-first
(`research-integration.md` screen-reader directive;
`system-validator.md` BZV-A11Y-004). Voice-control matching is named in
header, category rail, and error summary specs. No finding; the check
is behavioural and belongs to the manual matrix (section 15).

## 4. Keyboard models per composite (WCAG 2.1.1 Keyboard, 2.1.2 No Keyboard Trap, 2.1.4 Character Key Shortcuts, 2.4.3 Focus Order, 2.4.6 Headings and Labels)

Verdict: **specified per composite; browser-check sampling is thinner
than the spec surface.**

Evidence: Phase 1 keyboard directive is complete — native first, one tab
stop per composite, tab order equals visual order equals DOM order, no
positive tabindex, selection-follows-focus only where cheap and
reversible, disabled options focusable-with-reason via aria-disabled,
focus never lost to body, tab-stop budgets per surface, RTL arrow
direction read per keydown, Escape closes exactly one layer via the
overlay stack, focus-retention fallback chain. Component specs carry
the model into sections: category rail (tile link no roving, chip
filter roving manual activation, never mixed), variant picker (one stop
per axis, disabled arrow-focusable), gallery (thumb rail one stop,
prev/next out of tab order), rating input (clear-to-zero key), delivery
and payment radio cards (roving plus Home/End), combobox
(activedescendant, Home/End, PageUp/PageDown, return-to-typed-text),
quantity stepper (three stops, Enter commits and stays), OTP (one
roving stop, Tab exits, last digit never auto-submits), pagination
(anchors tabbed through), toasts (never steal focus, no global
shortcut). Character-key shortcuts: none are specified anywhere, which
satisfies 2.1.4 by absence; the validator should keep it that way by
failing single-character key handlers outside text fields.

- **A-11 (medium, gap in verification coverage).** The browser-check
  matrix asserts roving behaviour on sampled composites only —
  category rail, variant axis, rating input, gallery thumbs,
  pagination, sort toolbar (BZC-KEY-012) — and trap/return/Escape on
  five named surfaces (BZC-KEY-009 to 011). Composites with specified
  models but no named runtime assertion include delivery-slot picker,
  payment picker, address book radio cards, voucher wallet rows,
  notification centre list, compare table switches, media viewer zoom
  keys, docs-search overlay, and every proposed component. Sampling is
  a legitimate budget choice; the gap is that the matrix does not state
  the sampling rule (for example: every distinct keyboard pattern
  asserted once, every component declaring a pattern mapped to the
  pattern assertion). Exact fix: Phase 3 applier adds a pattern-to-
  assertion map derived from the API manifest interaction declarations
  (the matrix already derives controls from the manifest, section 8.1),
  so a component declaring a roving pattern with no mapped assertion
  fails statically instead of passing unexercised. Until then, keyboard
  conformance for unsampled composites is specified but unproven, and
  reports must say so.

Focus order and budgets are asserted (BZC-KEY-001 to 004: skip links
first, header at most 8 stops with stricter per-viewport numbers,
product card at most 3, purchase path at most 12, activeElement never
body). Heading-level discipline (heading-level 2-6 plus none, monotonic
outline in showcase templates, BZV-A11Y-005) covers 2.4.6 and 1.3.1
heading structure on paper; real outline quality in host pages remains
a host contract, stated in the Phase 1 directive.

## 5. Screen readers and shadow DOM (WCAG 4.1.2 Name, Role, Value; 4.1.3 Status Messages; 1.3.1 Info and Relationships; 1.3.2 Meaningful Sequence; 2.4.4 Link Purpose; 3.3.2 Labels or Instructions)

Verdict: **the strongest-specified area in Phase 1, carried into Phase 2
unevenly; two findings.**

Evidence: the Phase 1 shadow-DOM directive is precise — composed
flattened tree is what assistive tech sees; host carries no tabindex,
role, or aria-label by default except form-associated hosts; IDREFs
never cross shadow boundaries (labelledby, describedby, controls, owns,
activedescendant, label for, headers, fragment hrefs resolve intra-root
only, failure silent); cross-boundary naming via mirrored aria-label
templates, slotted text, or ElementInternals string forms;
element-reference reflection not depended on in v1; **aria-owns banned
library-wide**; activedescendant only in the combobox with input and
options in one root; DOM order is reading order; delegatesFocus only
for single-primary-control components; native radios/checkboxes styled
as cards preferred; error association via describedby with aria-invalid
removed when valid; live regions stable, rendered once, mutated in
place, one polite region per component maximum, assertive only for
blocking errors; price and rating names via visually-hidden spelled-out
templates; role="text" banned; decorative SVG aria-hidden and
focusable="false". Phase 2 carries this into `inputs.md` (form
association, error system, autocomplete table), `system-validator.md`
BZV-A11Y-004/005 (cross-root IDREF ban, aria-owns ban, role="text" ban,
icon naming), and per-component announcement sections (69 of 96 specs
mention live regions or aria-live).

- **A-10 (medium, gap by omission).** Only 7 of 96 specs name the IDREF
  limit explicitly (category-rail-menu, market-header,
  newsletter-push-optin, notification-centre, sort-toolbar, inputs,
  system-validator). The remaining component specs specify names,
  descriptions, and error text without restating that every
  labelledby/describedby/controls reference must resolve inside the
  same shadow root, and several compose other components (checkout
  sections containing fields, cart drawer containing line items,
  compare table containing actions) where the temptation to reference
  across roots is highest. The validator rule exists, so the failure
  mode is caught statically — but BZV-A11Y-004 bans cross-root IDREF
  "outside declared patterns" without the corpus declaring what the
  patterns are. Exact fix: (a) the declared-patterns list is written
  into `system-validator.md` (expected answer: empty for v1, matching
  Phase 1 "not depended on"), (b) each composite spec gains one line
  naming its intra-root references and its mirrored-template
  cross-boundary names, (c) aria snapshot fixtures include one
  composed surface (checkout section with a field error) asserting the
  error text is in the accessibility tree, not only in the DOM.

- **A-09 (medium, gap: assertive proliferation and double announcement
  risk).** Phase 1 allows assertive only for blocking errors and one
  polite region per component. The corpus mostly honours this — compare,
  coupon, delivery, and checkout specs explicitly ban assertive for
  their patches — but assertive is claimed independently by cart line
  item (price/stock change), cart drawer, error summary/alert (unknown
  money/order, single-field submit), empty-state (host-configurable
  announce="assertive"), and toast stack (assertive region for
  error kind). No spec owns the page-level budget: a checkout page
  composing drawer, line items, alert, and toast can hold four
  assertive regions, and a single money failure can plausibly fire an
  alert, a toast, and a line-item announcement for the same event.
  `component-error-summary-alert.md` section 9 notes the double-
  announce risk for its own channels; the cross-component case is
  unowned. Exact fix: a page-level announcement contract in the
  checkout/cart pattern specs — one assertive owner per surface, named
  precedence (alert over toast over line item), dedupe by event
  identity, and a browser assertion counting assertive region mutations
  for one seeded money failure. Empty-state announce="assertive" should
  be removed or gated to host error composition, since an empty state
  is not an emergency.

Status messages (4.1.3): polite regions for success/info/warning,
assertive for blocking errors, countdown milestone-only announcements
with absolute end as text, skeleton aria-hidden with container
aria-busy, clear-then-set for repeats — specified in Phase 1 and in
toast, countdown, skeleton, and search specs (result-count status).
Announcements are asserted by live-region text content in CI
(BZC-KEY-013), never reported as screen-reader verified — the correct
honesty line, kept.

## 6. Forced-colors coverage (WCAG 1.4.1, 1.4.11, 2.4.7 under forced-colors mode)

Verdict: **specified for the 32 shipped components; contradiction in the
validator; proposed components unmapped.**

Evidence: closed system-colour vocabulary, global mapping table
(background, raised surface, overlay, card, tint, gradient, buttons,
link, input, placeholder, selected, disabled, disabled-with-reason,
error by border weight, sale badge, icons, skeleton, progress),
focus rules including selected-plus-focused inset switching to
HighlightText outline, data graphics (stars, histogram, badges, dots,
timeline), forced-color-adjust ban with a closed swatch-disc allowlist
and precisely scoped product-photo exemption, and a per-component
mapping table for all 32 shipped components
(`focus-forced-colors.md` sections 7-9). All 47 component specs mention
forced-colors. Verification: validator C1-C6, Playwright T6-T13 under
Chromium emulation crossed with colour scheme and viewport.

- **A-03 (high, contradiction).** `system-validator.md` BZV-A11Y-002
  states forced-colors blocks are required only "every component where
  colour conveys state" and permits forced-color-adjust: none for
  "colour swatches, category tiles" declared in the manifest.
  `focus-forced-colors.md` principle 5 and rule C1 require exactly one
  block in every one of the 32 components unconditionally, and section
  8 states category icons and illustrations are never allowlisted.
  An applier following the validator ships components with no block
  (price-tag, skeleton — the exact examples principle 5 names) and
  category tiles preserving author colour in forced-colors, where tint
  must be removed. Exact fix: amend BZV-A11Y-002 to the unconditional
  rule and the section 8 allowlist verbatim (swatch discs and
  colour-data placeholders only; category tiles deleted), and add the
  seeded-defect case: a component with zero forced-colors blocks fails,
  a category tile with forced-color-adjust: none fails.

- **A-04 (high, gap).** The per-component mapping table covers the 32
  shipped components. The corpus designs 72 tags (32 shipped plus 40
  proposed, per design-integration batch 7/8). Proposed components —
  compare tray/table, media viewer, notification centre, voucher
  wallet, delivery slot picker, order timeline variants beyond the
  shipped set, and the rest — have forced-colors mentions in their own
  specs but no entry in the canonical mapping, no validator C6
  selected-state pairing, and no T6-T13 fixture obligation. If Phase 3
  builds any proposed component that replaces or completes an existing
  surface (the Phase 1 scope ruling permits this), it ships without a
  forced-colors contract. Exact fix: before any proposed component is
  admitted to Phase 3, its spec gains a mapping row in
  `focus-forced-colors.md` section 9 format (or a successor table) and
  a manifest forced-colors declaration the validator can pair against;
  admission checklist in the scope audit must name this gate.

Manual limit, stated in the corpus and repeated here: Chromium
emulation approximates Windows High Contrast; Firefox forced-colors and
real Windows themes need the manual pass in section 15
(`focus-forced-colors.md` section 11;
`system-browser-check-matrix.md` section 11).

## 7. Reduced motion and end-state parity (WCAG 2.3.3 Animation from Interactions as library policy, 2.2.2 Pause, Stop, Hide, 2.3.1 Three Flashes or Below Threshold)

Verdict: **specified, including parity definition and checks.**

Evidence: three-class law (essential information, essential feedback
with decorative interpolation, decorative removed entirely including
displaced end states), 20 per-pattern specs each stating reduced
behaviour and end-state parity defined as identical geometry, focus,
inert state, labels, and action availability at rest (`motion.md`
sections 5-6). Canonical dual-trigger reset block (media query plus
host motion="reduce", no "full" value countermanding the OS), token
collapse to 0ms, validator rules for trigger parity, property allowlist,
infinite allowlist (skeleton sweep and spinner only, offscreen pause),
hover resets, banned patterns including flashing, shake, parallax,
marquee, confetti (`motion.md` section 9). Browser matrix asserts zero
durations, no running animations, and end-state parity of geometry,
focus, and labels across modes (section 9.4). This satisfies 2.2.2 for
the two infinite loops (removed under reduce, paused offscreen, static
presentations correct without animation) and 2.3.1 by ban. Direct-
manipulation exception (1:1 finger tracking, cut on release, no
momentum) is correctly scoped in Phase 1 and `motion.md` section 8.

Residual note, no finding: parity assertions name drawer, toast, menu,
accordion, badge, and gallery. Patterns 6.13-6.20 (progress, spinner,
countdown digit swap, header compaction, bottom-bar swap, campaign
dismiss, route transitions, skip link) rely on the static validator
plus token collapse. Phase 3 should add header compaction and
bottom-bar swap to the parity fixture list, since both move sticky
chrome that focus-not-obscured depends on. Recorded as an applier
instruction, not a gap: the rule exists, the fixture list is short.

## 8. CVD redundant encoding (WCAG 1.4.1 Use of Color)

Verdict: **specified with simulation method, thresholds, and named
exemptions.**

Evidence: Machado severity-1.0 dichromacy matrices plus achromatopsia,
exact pipeline, simulated contrast requirement (every declared text
pair 4.5:1 and non-text 3:1 under all four simulations, single declared
exception on-danger non-text), confusable-pair table with delta-L
floors (12 light, 10 dark, below 8 banned for alternative states) and
named exemptions E1-E7 each with two non-colour cues
(`colour-dark-cvd.md` section 8). Redundant-encoding law per state type:
icon shape first, word second, lightness third, hue last; two cues
minimum for money, stock, error, selection; stock dots shape-varying
and never alone; selection survives greyscale; links underlined;
required marker shape plus name (section 9; `colour-light.md`
section 6). Category tints decorative only, never encoding state.
Charts single-hue with value labels.

Two cautions for Phase 3, no new finding: (1) exemptions E5-E7 sit
below delta-L 8 only because they are not alternative states of one
slot; the spec states the exemption voids if a future component puts
info and success in one slot without icon and word — the validator must
encode that condition, not just the exemption row. (2) Anomalous
trichromacy at severity 0.6 is reviewed on contact sheets, not gated;
contact sheets are artifacts, so the review needs a named human verdict
per release or the sentence is decorative. Both belong in the Phase 3
acceptance checklist (`colour-dark-cvd.md` section 12) as explicit
lines.

## 9. Text scaling 200% and 400% (WCAG 1.4.4 Resize Text, 1.4.10 Reflow, 1.4.12 Text Spacing)

Verdict: **specified at system level; component-level evidence plan is
thin at 400%.**

Evidence: `typography.md` section 10 specifies 130% and 200% behaviour
(body 30px, input 32px at 200%; single-column product list acceptable;
checkout summary stacks; bottom nav keeps visible labels and grows —
hiding labels at large text is banned; sticky buy bar stacks; OTP boxes
scale with rem and wrap as a group, never shrink below role size) and
400% zoom / 320px reflow (no two-dimensional scrolling for reading or
checkout; horizontal scroll only inside rails, chip rows, and genuinely
two-dimensional data tables with visible affordance). Floors protected
by max() so host density cannot break downward; field text at least
16px against iOS focus zoom. `showcase-responsive.md` makes 320px a
designed floor proven per page, no sideways page scroll at 200% text
and 200/400% zoom. Control heights grow with text instead of clipping
(`spacing-layout.md` bottom-nav and chip rules).

- **A-12 (medium, gap in verification).** The typography test matrix
  asserts 100/130/200% at 320/390/desktop widths with clipping or
  overlap as failure (`typography.md` sections 10, 13), but no spec
  names the 400% assertion set per component: which components are
  exempt as two-dimensional (compare table, price summary table-like
  rows, histogram), what the labelled-card reflow of each table is, and
  whether sticky bars plus bottom nav plus compare pill can coexist at
  400% without obscuring focus (2.4.11 at zoom). Text spacing (1.4.12)
  — user override of line height 1.5, paragraph spacing, letter and
  word spacing without loss of content — is not named in any spec
  grepped; Bangla line-height tables assume author values. Exact fix:
  Phase 3 adds (a) a 400%/320px cell to the browser matrix for
  checkout, compare, and product-detail patterns asserting no page
  horizontal scroll and focus not obscured, with the two-dimensional
  exemptions listed by component; (b) a text-spacing fixture applying
  the 1.4.12 override values to one form, one card grid, and the
  bottom nav, asserting no clipped labels. Spec amendment:
  `typography.md` section 10 gains the 1.4.12 row and the exemption
  list.

## 10. Bangla and RTL accessibility (WCAG 3.1.1 Language of Page, 3.1.2 Language of Parts, 1.3.2, 2.4.6, 4.1.2)

Verdict: **mechanism specified; content unproven — the single largest
accessibility risk in the corpus.**

Evidence for the mechanism: resolved locale sets lang on the component
root container; Bangla aria-labels in real Bengali script, never
Banglish or machine-guessed; accessible names spell currency, percent,
rating, and date; accessible numeral system matches visible text;
numeral classes (money Latin default, prose follows language, codes
always Latin) with lakh grouping; Bangla line-heights, letter-spacing
reset, no uppercase transform, grapheme-safe truncation; unreviewed
Bangla counts as untranslated and renders labelled English fallback
with lang="en" on the fallback (`system-bangla-strings-glossary.md`;
`typography.md`; `system-numerals-locale.md`). RTL: logical properties
everywhere (93 of 96 specs mention RTL), arrow direction logical and
read per keydown, Home/End logical, OTP and phone groups stay LTR with
explicit dir, amounts and IDs bidi-isolated, icon flip registry,
keyboard/swipe/icon agreement on "next" (Phase 1 keyboard directive;
`showcase-global-toggles.md` RTL test mode).

- **A-01 (high, gap: zero reviewed Bangla).** Reviewed Bangla count
  library-wide is zero; the glossary of about 140 terms is all
  review-required, and no Bangla-support claim may be made until
  native-speaker review is recorded (design-integration batch 8;
  `system-bangla-strings-glossary.md` sections 3.6, 10). Every Bangla
  accessible name, state word, error message, and announcement template
  in the corpus is therefore draft text. For a screen-reader user, an
  unreviewed name is not a cosmetic issue: it is the control's identity
  (4.1.2), the error's instruction (3.3.1), and the state word carrying
  redundant encoding (1.4.1). The fallback design is correct — English
  with correct lang beats wrong Bangla with lang="bn" — but it means
  the shipped library, as designed today, offers Bangla visual text
  only where reviewed and English names elsewhere, a mixed-language
  experience that must be described honestly, never as Bangla support.
  Exact fix: native-speaker review recorded per string table with
  reviewer identifier (the mechanism exists in
  `system-bangla-strings-glossary.md` section 3), prioritised by
  accessibility criticality: control names, state words, error
  catalogue, announcement templates, then visible prose. Until a
  component's table is reviewed, its Bangla mode renders the labelled
  English fallback and coverage counts say so. No Phase 3 applier
  action can close this; it is a human gate, and release notes must
  carry the reviewed count.

RTL residual: RTL is a labelled test mode in the showcase, not a
supported locale; that is honest. The keyboard and layout rules are
specified well enough that a future RTL locale is a strings project,
not a redesign. No finding beyond A-01.

## 11. Error identification and forms (WCAG 3.3.1 Error Identification, 3.3.2 Labels or Instructions, 3.3.3 Error Suggestion, 3.3.4 Error Prevention (Legal, Financial, Data), 3.3.7 Redundant Entry, 3.3.8 Accessible Authentication (Minimum), 1.3.5 Identify Input Purpose)

Verdict: **specified for identification and prevention; suggestion and
redundant entry partial.**

Evidence: GOV.UK-pattern error summary (focus to summary, identical
wording links to fields), field errors as describedby text plus one
summary announcement, never per-field assertive alerts, aria-invalid
present only while invalid and removed when valid, required and
optional both rendered, validation timing state machine
(pristine/dirty/touched/submit-attempted), stable error-code catalogue
(`inputs.md` sections 5, 8, 9; `component-error-summary-alert.md`).
Error copy states what happened, effect, next action, and money state;
pay-again is unrepresentable while payment state is unknown; PIN never
on merchant page; pending-unknown primary action is check-status only
(design-integration batch 5/6) — a strong 3.3.4 posture for financial
data. Input purpose: autocomplete/inputmode table per field purpose,
wrong autocomplete treated as a defect equal to a wrong label
(`inputs.md` section 10; address and phone specs). Accessible
authentication: OTP paste extraction, one-time-code autofill without
maxlength truncation, no cognitive-function test beyond transcription
with paste allowed (`component-otp-verification.md` section 7.1) —
aligned with 3.3.8.

- **A-13 (medium, gap).** Error suggestion (3.3.3) and redundant entry
  (3.3.7) are not named as criteria anywhere. The error catalogue
  presumably contains corrective text for format errors, and saved
  addresses plus prefill-by-property reduce re-entry, but no spec
  states the rules: where a correction is known (phone number missing
  country code, Bengali digits in a Latin-digit field, division/district
  mismatch), the suggestion is offered in text; information entered
  earlier in the same process (name, phone, address at checkout) is
  auto-populated or selectable rather than re-typed, with the security
  exceptions named. Exact fix: `inputs.md` section 8 gains a suggestion
  rule keyed to the error catalogue (each format code declares its
  suggestion text or why none exists), and the checkout pattern spec
  gains a redundant-entry table (field, first entry point, reuse
  mechanism). Both are spec amendments; appliers then implement to the
  tables.

## 12. Consistent navigation, identification, and help (WCAG 3.2.3 Consistent Navigation, 3.2.4 Consistent Identification, 3.2.6 Consistent Help, 3.2.1 On Focus, 3.2.2 On Input)

Verdict: **identification specified; navigation and help consistency
not specified as a contract.**

Evidence: consistent identification is well covered — one icon system
with manifest keys, one focus geometry, one button taxonomy, name
templates per action, badge grammar, state words from catalogues. On
focus / on input: no context change on focus is implied by the keyboard
law (selection follows focus only where cheap and reversible; arrows
move, Enter/Space commits where money or navigation is involved), and
OTP last digit never auto-submits. Help exists in pieces: checkout
header carries a help action (logo, step slot, help;
`component-market-header.md`), footer carries help-centre, live-chat,
complaints phone, and email channels (`component-market-footer.md`).

- **A-14 (medium, gap).** No spec states the 3.2.3/3.2.6 contract: that
  repeated navigation (header actions, bottom nav, footer columns)
  occurs in the same relative order on every page where it appears, and
  that help mechanisms (help link, live chat, phone, email) appear in
  the same relative order wherever offered. The header spec defines
  variants (full, checkout) and a drop ladder, and the footer defines
  column kinds, but relative-order preservation across variants and
  across host pages is a host-page property the library can only secure
  by contract. Checkout deliberately strips nav — legitimate, since
  3.2.3 governs repeated mechanisms, not their presence — but the help
  action's position relative to logo and step slot, and footer help
  channel order, need one stated order each. Exact fix: amendment to
  `component-market-header.md` and `component-market-footer.md` naming
  the canonical relative order per variant and the rule that hosts must
  not reorder; showcase shell demonstrates it; browser matrix asserts
  order on sampled routes (it already walks tab order, BZC-KEY-002, so
  the assertion is a comparison against the declared sequence).

## 13. Remaining AA criteria sweep

- 1.1.1 Non-text Content: specified. Decorative SVG aria-hidden and
  focusable="false", informative SVG role="img" with template name,
  product photo empty alt beside adjacent title, gallery informative
  alt with honesty rules, avatar empty alt beside name, meaningful
  images never filename alt (BZV-A11Y-005). Host-supplied alt quality
  remains a host contract.
- 1.2.x Time-based Media: no audio/video components in scope; promo
  motion video bans in Phase 1 keep this vacuous. If a future component
  embeds media, captions/transcript requirements must be designed
  before admission. No finding.
- 1.3.3 Sensory Characteristics: specified by redundant encoding
  (shape, word, position never sole cue; instructions reference labels,
  not colour or location alone). No finding.
- 1.3.4 Orientation: no orientation lock specified; header has no
  orientation-specific form, bottom nav orientation query is layout,
  not a lock. Criteria not named in corpus.
  **A-18 (low, gap of record):** name 1.3.4 and 2.5.4 Motion Actuation
  (no device-motion operation exists; shake-to-undo neither offered nor
  required) in the validator or foundations spec so a future component
  cannot introduce an orientation lock or motion-only action without
  tripping a stated rule. One paragraph; no applier work.
- 1.3.5 Identify Input Purpose: specified, section 11 above.
- 1.4.2 Audio Control: no auto-playing audio. Vacuous.
- 1.4.5 Images of Text: specified by construction — text is text,
  product art and empty scenes carry no baked-in words, logo lockup name
  from content. No finding.
- 1.4.13 Content on Hover or Focus: tooltips are banned as sole
  carriers across specs; the one tooltip allowance (button tooltip
  repeating the accessible name, `buttons.md`) is redundant content.
  **A-17 (low, gap):** the allowance does not state dismissible,
  hoverable, and persistent behaviour. Exact fix: one sentence in
  `buttons.md` — Escape dismisses without moving focus, pointer can
  move onto the tooltip without it vanishing, it persists while hovered
  or focused — or delete the allowance. Deletion is simpler and loses
  nothing, since the content repeats the name.
- 2.2.1 Timing Adjustable: toast undo is fixed at 10 seconds with pause
  extending wall-clock presence and a persistent undo affordance
  outside the toast (`component-toast-stack.md` sections 7.5, 18.5;
  Phase 1 destructive actions keep persistent undo). Countdowns are
  real deadlines, never extended by the component — correct, since the
  deadline is the data. OTP resend wait is a security interval with
  visible wait text.
  **A-16 (low, gap of record):** the 2.2.1 posture is described as
  "floors" in the toast spec without naming the criterion or the
  exception relied on (persistent alternative to the timed undo).
  Amendment: state it once in `component-toast-stack.md` so a future
  duration change is reviewed against the criterion, not taste.
- 2.4.1 Bypass Blocks: skip links are a host pattern, demonstrated by
  the showcase, asserted first in tab order (BZC-KEY-001). Specified as
  contract; host compliance unproven by definition.
- 2.4.2 Page Titled, 2.4.5 Multiple Ways, 2.4.6: showcase shell/IA and
  docs search cover the showcase; host pages are contract. No finding.
- 2.5.1 Pointer Gestures, 2.5.2 Pointer Cancellation, 2.5.7 Dragging
  Movements: media viewer specifies button and keyboard alternatives to
  pinch/pan/swipe/dismiss-drag; gallery swipe has thumb and button
  paths; cart drawer swipe-to-close has button and Escape.
  **A-19 (low, gap of record):** the criteria are unnamed, and
  pointer-cancellation behaviour (down-event not completing the action,
  up-event reversal) is implicit in native button use rather than
  stated for custom drag surfaces (drawer, toast swipe, viewer).
  Amendment: one paragraph in the relevant specs — every dragging
  movement has a single-pointer non-drag alternative, named per
  surface; custom drags complete on release past threshold and cancel
  cleanly before it. Behaviour is already designed; the record is
  missing.
- 3.1.1/3.1.2: section 10, finding A-01.
- 4.1.1 Parsing: obsolete in WCAG 2.2; validator single-file and
  template checks cover the practical residue. No finding.

## 14. Verification honesty: axe, snapshots, and what CI cannot prove

- **A-02 (high, gap: Phase 1 verification directive partially dropped).**
  Phase 1 specifies axe with a documented rule set and stated limits,
  Playwright aria snapshots per component state including Bangla,
  behavioural focus/live-region/combobox/label/outline assertions, and
  a manual reader matrix per release recorded with versions, with
  snapshot pass never reported as screen-reader verified.
  `system-browser-check-matrix.md` conflict C1 drops axe (zero-external
  law, devDependencies closed to Playwright) and substitutes aria
  snapshots plus named structural assertions, assigning ratification to
  audit seat 97. The substitution is defensible — a custom assertion
  set derived from the manifest can exceed generic axe coverage for
  this library — but as written it is an unratified deviation, and the
  structural assertions named (CELL-002, KEY family) do not enumerate
  the axe rule classes they replace (for example: duplicate ids in
  composed trees, aria attribute validity, required children/parents
  for composite roles, name computation failures beyond unnamed
  controls). Exact fix, either: (a) ratify C1 with a coverage table
  mapping each axe rule class in the Phase 1 documented set to a named
  BZV/BZC assertion or a recorded non-goal, or (b) approve axe-core as
  a reviewed devDependency allowlist addition with violations entering
  as REVIEW. Until one is recorded, Phase 3 reports must not claim the
  Phase 1 verification plan is implemented. This audit recommends (a)
  with the coverage table, keeping the zero-external law intact.

What CI can prove, when Phase 3 runs it: token-pair ratios normal and
simulated, focus geometry computed styles, tab order and budgets, trap
and return behaviour, live-region text, forced-colors computed mapping
under Chromium emulation, reduced-motion end-state parity, target-size
geometry, overflow at named viewports, aria snapshot structure. What it
cannot prove: that names are understandable, that announcements are
timely or non-duplicative in a real reader, that Bangla text is correct,
that forced-colors rendering in Windows themes is legible, that touch
targets work in a hand on a low-end phone. Section 15 is therefore not
optional garnish; it is the other half of the evidence.

## 15. Manual-evidence list (stated plainly)

None of the following exists yet. Each item is required before any
accessibility claim stronger than "designed to WCAG 2.2 AA rules" is
made, and each must be recorded with versions and date per the Phase 1
manual-matrix rule:

1. Screen readers, desktop: NVDA with Chrome and Firefox on Windows;
   JAWS with Chrome if available; VoiceOver with Safari on macOS.
   Journeys: browse to checkout keyboard-only plus reader navigation
   (headings, landmarks, links list), search combobox, variant
   selection with disabled-with-reason, cart drawer trap and return,
   checkout form with seeded errors (summary focus, identical wording,
   describedby), OTP entry including paste, toast undo, compare tray.
2. Screen readers, mobile: TalkBack with Chrome on a low-end Android
   device (the audience device class), VoiceOver with Safari on iOS.
   Same journeys, touch exploration plus swipe navigation; bottom-nav
   labels and badge counts; sticky bar reachability.
3. Bangla screen-reader pass: at least one reader with a Bengali voice
   over reviewed strings only, after A-01 review exists. Before review,
   the honest test is the English fallback with correct lang switching.
4. Forced-colors manual pass: Windows High Contrast, at least one dark
   and one light theme, plus Firefox forced-colors; every component
   family, selected-plus-focused states, swatch allowlist, data
   graphics. Chromium emulation does not substitute.
5. Real devices: touch targets and one-hand checkout on a small Android
   phone; iOS focus zoom behaviour with 16px field text; safe-area
   insets on notched hardware; 200% text scaling and 400% zoom on
   device, not only emulated viewports.
6. Keyboard-only complete journeys on the live showcase by a human,
   including focus visibility on product photography and ring clipping
   in rails — pixel sampling asserts presence, a human asserts
   findability.
7. Voice control spot check (label-in-name): visible-label commands for
   header actions, product card actions, checkout commit.
8. CVD contact-sheet review by a named human per release, including
   anomalous trichromacy severity 0.6 sheets that CI does not gate.
9. Owner verdicts already owed by the corpus: pale success/saved in
   dark (A-15), compare compact remove remedy (A-08), design and
   real-device behaviour generally.

Until items 1-6 are recorded for a release, reports must say
"screen-reader behaviour unverified; forced-colors verified by
emulation only; real-device behaviour unverified" — the corpus already
mandates this honesty in `system-browser-check-matrix.md` section 11,
and this audit endorses it without softening.

## 16. Finding index

| ID | Severity | Area | One-line statement |
| --- | --- | --- | --- |
| A-01 | High | Bangla (3.1.1, 3.1.2, 4.1.2) | Reviewed Bangla count is zero; all Bangla names/state words/errors are draft; no Bangla-support claim possible |
| A-02 | High | Verification | Phase 1 axe directive dropped unratified (matrix C1); no coverage table mapping axe rule classes to named assertions |
| A-03 | High | Forced-colors | Validator BZV-A11Y-002 contradicts focus spec: conditional block presence, category tiles allowlisted for forced-color-adjust: none |
| A-04 | High | Forced-colors | Canonical mapping covers 32 shipped components; 40 proposed components have no mapping row or fixture obligation |
| A-05 | Medium | Contrast (1.4.3, 1.4.11) | On-danger non-text/large ban is theme-asymmetric; needs matrix known-limit row plus validator text-on-danger ban |
| A-06 | Medium | Focus (2.4.7) | Four focus token spellings circulate; dark spec shadow-only ring wording contradicts outline construction |
| A-07 | Medium | Contrast/disabled | Cards-surfaces 55% opacity disabled treatment contradicts opacity ban; contrast uncomputable |
| A-08 | Medium | Targets (2.5.8, 2.5.5) | Compare compact remove clips to 36px: passes AA, breaches library 44px law without ratified exception or remedy |
| A-09 | Medium | Live regions (4.1.3) | Assertive claimed by five components with no page-level budget or cross-component dedupe |
| A-10 | Medium | Shadow DOM (4.1.2, 1.3.1) | IDREF limit named in only 7 specs; validator declared-patterns list undefined |
| A-11 | Medium | Keyboard (2.1.1) | Browser matrix samples composites without a pattern-to-assertion map; unsampled models unproven |
| A-12 | Medium | Scaling (1.4.4, 1.4.10, 1.4.12) | No per-component 400% assertion set or exemption list; text spacing unnamed |
| A-13 | Medium | Forms (3.3.3, 3.3.7) | Error suggestion and redundant entry unnamed; no suggestion rule or reuse table |
| A-14 | Medium | Consistency (3.2.3, 3.2.6) | Navigation/help relative order not stated as a contract across variants and hosts |
| A-15 | Low | Contrast/CVD | Pale dark success/saved identity at badge size awaits owner verdict on evidence |
| A-16 | Low | Timing (2.2.1) | Toast undo timing posture described without naming criterion or exception relied on |
| A-17 | Low | Hover content (1.4.13) | Button tooltip allowance lacks dismissible/hoverable/persistent behaviour; delete or specify |
| A-18 | Low | Orientation/motion (1.3.4, 2.5.4) | Criteria unnamed; no rule barring future orientation lock or motion-only action |
| A-19 | Low | Pointer (2.5.1, 2.5.2, 2.5.7) | Drag alternatives designed but criteria unnamed; cancellation behaviour implicit |

## 17. What Phase 3 must apply, in dependency order

1. Spec amendments before applier work: BZV-A11Y-002 correction (A-03),
   canonical focus token pair (A-06), cards-surfaces disabled treatment
   (A-07), buttons danger tint-only statement (A-05), compare compact
   remove remedy or ratified exception (A-08), header/footer order
   contract (A-14), inputs suggestion rule and checkout redundant-entry
   table (A-13), typography 1.4.12 row and 400% exemption list (A-12),
   declared IDREF patterns list (A-10), page-level announcement
   contract (A-09), axe coverage table or allowlist ruling (A-02).
2. Admission gate for proposed components: forced-colors mapping row
   plus fixture obligation before build (A-04).
3. CI implementation: contrast matrix with known-limit row and
   simulated assertions, validator rules F1-F8/C1-C6/BZV-A11Y as
   amended, browser matrix KEY family plus pattern-to-assertion map
   (A-11), 400% and text-spacing cells (A-12), announcement-count
   assertion (A-09), badge-edge-on-media assertion (section 1).
4. Human gates no applier can close: Bangla native-speaker review
   prioritised by accessibility criticality (A-01), manual evidence
   list section 15, owner verdicts A-08 and A-15.
5. Reporting law: every Phase 3 report states which of sections 14-15
   evidence exists for the exact commit and which does not. Green CI
   is never reported as screen-reader verified, Bangla supported, or
   WCAG conformant.

## 18. Honest limits of this audit

This audit read specifications, not running components. Ratio figures
are the corpus's own computed values, spot-checked for internal
consistency, not independently recomputed from primitives. Grep counts
(64 accessibility headings, 69 live-region mentions, 7 IDREF mentions,
focus token spellings) measure specification presence, not quality;
a spec can mention forced-colors in one line. Component specs were
sampled in depth where the slice required it (contrast, focus,
keyboard, compare targets, error system) and grepped elsewhere, so a
contradiction inside an unsampled section can exist unrecorded. The
audit seats 97, 99, and 100 own consistency, scope, and integration
ratifications referenced here; findings assigned to them (A-02, A-06,
A-08) are recommendations until ratified. Zero emoji in this file,
verified before reporting.
