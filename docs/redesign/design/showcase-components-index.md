# BazaarUI — Showcase components index page design specification

Seat 75 of 100, Phase 2 (designer). Design specification only; no
product code is written or changed by this file. Phase 3 appliers
implement the components index route of the showcase documentation
shell from this file plus the foundation and component specs it cites.

Authority, in order where they disagree:

1. `docs/redesign/research-integration.md` — showcase information
   architecture directive (hash-routed lazily mounted shell; Home,
   Components index, Component detail, Foundations, Patterns;
   taxonomy splits Cart and Checkout and adds Forms and Verification
   and Trust groups; search covers attributes, events, and
   Bangla/Banglish synonyms with the query in the URL; shell plus
   index at most 60KB gzip, detail route at most 35KB, dynamic import
   per component; honest demo-data charter), honesty law, Bangla i18n
   and RTL readiness, loading and performance directives.
2. `docs/redesign/design-integration.md` — batch rulings, including
   the canonical colour-source ruling.
3. Canonical colour tokens: `design/colour-light.md` and
   `design/colour-dark-cvd.md`. This spec names tokens only and
   restates no colour value.
4. Foundations: `spacing-layout.md` (4px spacing scale, 44px touch
   floor, named containers, breakpoint allowlist
   360/400/480/560/768/900/1024/1200), `radius-shadow-elevation.md`,
   `typography.md`, `motion.md`, `focus-forced-colors.md`,
   `buttons.md`, `inputs.md`, `badges-chips.md`, `cards-surfaces.md`,
   `icon-geometry-logo.md` and the icon specs (keys only; this spec
   contains no icon path data).
5. Component specs `design/component-*.md` (seats 25–72) for the
   proposed-component inventory in section 4.
6. Current shipped state, read 2026-12-25: `components/` holds 32
   single files; `showcase/registry.js` lists the same 32 under five
   categories (Navigation and Layout, Discovery, Product, Cart and
   Checkout, Feedback and State); `index.html` renders every demo on
   one long page and loads all 32 component files up front. That page
   is the thing this spec replaces for the index route. Its defects
   this spec must not carry over: eager loading of every component,
   a hardcoded component count in markup, emoji in chrome and demo
   data, and no status distinction between shipped and proposed work.

Zero emoji anywhere in the index: chrome, cards, schematics, demo
data, empty states, and copy templates. Every glyph is a custom icon
referenced by key from the delivered registry, or real text. No
external anything: no web font, no CDN, no remote image, no analytics,
no third-party request of any kind from the index route.

## 1. Scope and non-goals

In scope, this seat alone:

- How every component — the 32 shipped today plus every proposed
  component named in a delivered component spec — is listed, grouped,
  searched, and filtered on the components index.
- Card anatomy per component: name, tag, one-line purpose, preview
  kind, status (shipped / new / proposed).
- Count honesty, lazy preview loading budget, keyboard navigation,
  empty filter state, exact measurements and states, mobile and
  desktop, dark mode, forced colours, reduced motion, Bangla and RTL,
  accessibility, and measurable acceptance checks.

Out of scope (owned by sibling seats; this spec fixes only the seam):

- The shell chrome (top bar, global theme/language/numerals/RTL/
  motion toggles) and the Home, Foundations, and Patterns routes.
  This spec consumes the shell toggles; it does not design them.
- The component detail route (states matrix, API tables). This spec
  defines what a card links to and what may be prefetched, nothing
  more.
- Component internals. A live preview mounts the real component with
  curated demo data; what it renders is that component's spec.
- The registry/manifest file format beyond the fields the index
  consumes (section 3). Seat 85 owns token and manifest
  reconciliation; audit seat 97 ratifies the open items in section 20.

## 2. Binding decisions (summary)

D1. One index, one card per component tag. Every tag named in a
delivered component spec appears exactly once, whether or not its
file exists yet. Nothing is hidden because it is unfinished, and
nothing unfinished is dressed as shipped.

D2. Status is a three-value closed set — `shipped`, `new`,
`proposed` — derived from the manifest plus the files on disk, never
typed by hand into markup (section 5).

D3. Nine groups (section 4), replacing the current five categories.
Group order is journey order: navigate, discover, evaluate, cart,
checkout, forms, orders, feedback, trust. A component has exactly
one primary group; cross-references live on the detail page, not as
duplicate cards.

D4. The default preview is a static schematic, not a live component.
Live previews are opt-in per card and lazily mounted under a hard
budget (section 7). Proposed components never show a live preview,
because there is nothing truthful to mount.

D5. Search and filters are client-side over the manifest already in
memory: no network request, no debounce theatre, results in the same
frame budget as typing (section 8).

D6. Every count on the page is computed from the manifest at render
time and cross-checked in CI against the files on disk. Proposed
components are never included in a shipped count, and `new` is a
subset of shipped, never an addition to it (section 10).

D7. The whole card is one link with one tab stop. Preview controls,
when present, are separate, explicitly labelled buttons outside the
link. No nested interactive elements, ever (sections 6 and 12).

D8. The index works with JavaScript disabled as a readable list of
names, tags, purposes, groups, and statuses, and with the manifest
failed to load as an honest error with a retry — never as a silently
empty page (section 11).

## 3. Data contract: what the index consumes

The index renders from the machine-readable registry manifest (the
successor of `showcase/registry.js`). Each entry MUST carry the
fields below; the index MUST NOT invent a value for a missing field.
A missing required field is a CI failure, not a runtime fallback.

| Field | Type | Required | Index use |
| --- | --- | --- | --- |
| `tag` | string, `bz-` prefixed | yes | Card tag line; search; detail route key |
| `name` | string | yes | Card heading; search |
| `nameBn` | string (Bangla) | yes | Heading in Bangla mode; search in both modes |
| `purpose` | string, one sentence, at most 110 characters | yes | Card purpose line; search |
| `purposeBn` | string, one sentence | yes | Purpose line in Bangla mode |
| `group` | one of the nine group keys in section 4 | yes | Grouping; group filter; group counts |
| `status` | `shipped` or `proposed` in the manifest | yes | Status derivation (section 5) |
| `file` | string, e.g. `product-card.js` | shipped only | Live-preview import path; CI cross-check |
| `since` | ISO date the file first shipped | shipped only | `new` derivation; recently-added sort |
| `spec` | path under `docs/redesign/design/` | proposed only | "Read the design spec" link target |
| `schematic` | one key from the closed set in section 7.2 | yes | Static preview drawing |
| `preview` | `live-eligible` or `schematic-only` | yes | Whether a live-preview button is offered |
| `keywords` | array of strings, English, Bangla, Banglish | yes, at least 2 | Search synonyms |
| `attributes` | array of attribute names | yes (may be empty) | Search over API surface |
| `events` | array of event names | yes (may be empty) | Search over API surface |
| `formAssociated` | boolean | yes | Detail-page seam; not a filter in v1 |

Rules:

- `purpose` states what the component does for a shopper or a host,
  in one sentence, with no marketing claim and no number the
  component does not itself guarantee. "Ticking countdown banner for
  flash sales" is admissible; "boosts conversion" is not.
- `keywords` includes at least one Bangla or Banglish synonym where a
  natural one exists (for example the cart entries carry the Bangla
  word for basket and its Banglish spelling). Synonyms are search
  data only; they are never rendered as visible copy.
- Attribute and event names in the manifest are the same strings the
  detail page documents; the validator checks them against the
  component source for shipped entries (research-integration API and
  event grammar). The index trusts the manifest and does no parsing
  of component files at runtime.
- Demo data for live previews is NOT in the manifest. It lives with
  the detail-route presets and is imported with the preview chunk,
  so the index payload carries no demo fixtures (section 7.4).

## 4. Grouping taxonomy and full assignment

### 4.1 The nine groups

Group keys are stable identifiers; labels are localised. Order below
is display order everywhere: group sections, filter chips, and the
jump rail.

| Order | Key | Label (EN) | Label (BN) | Covers |
| --- | --- | --- | --- | --- |
| 1 | `navigation` | Navigation and layout | নেভিগেশন ও লেআউট | Site chrome and wayfinding |
| 2 | `discovery` | Discovery and listing | খোঁজ ও তালিকা | Search, filter, sort, campaign surfaces |
| 3 | `product` | Product detail | পণ্যের বিবরণ | Evaluating one product and its seller |
| 4 | `cart` | Cart | কার্ট | Basket contents and basket-level offers |
| 5 | `checkout` | Checkout and payment | চেকআউট ও পেমেন্ট | Paying, delivery choice, order commit |
| 6 | `forms` | Forms and verification | ফর্ম ও যাচাই | Address, phone, one-time codes, opt-ins |
| 7 | `orders` | Orders, delivery and returns | অর্ডার, ডেলিভারি ও রিটার্ন | After purchase: tracking, slots, refunds |
| 8 | `feedback` | Feedback and state | ফিডব্যাক ও অবস্থা | Toasts, loading, empty, error, notifications |
| 9 | `trust` | Trust and engagement | আস্থা ও সম্পৃক্ততা | Assurance claims and saved-item lists |

Rationale, against the current five categories: Cart and Checkout
split (research directive) because the proposed inventory puts 6
tags in cart and 7 in checkout, each a scannable section on its own;
Forms and Verification and Trust are new (research directive);
Orders, delivery and returns is split out of the old Feedback and
State because order timeline was misfiled there and the proposed
order/return family (7 tags) would otherwise swamp it. Nine groups
is the cap: a tenth group requires removing or merging one, ratified
by audit seat 97.

### 4.2 Assignment of every tag

Shipped = file exists in `components/` today (32). Proposed = named
in a delivered component spec, no file yet (40). Total catalogue at
spec time: 72 cards. These numbers are a snapshot for reviewers; the
page computes its own from the manifest (section 10) and this table
is never copied into code.

Navigation and layout (5 shipped, 1 proposed):

| Tag | Status | Spec |
| --- | --- | --- |
| `bz-market-header` | shipped | component-market-header.md |
| `bz-category-rail` | shipped | component-category-rail-menu.md |
| `bz-category-menu` | proposed | component-category-rail-menu.md |
| `bz-breadcrumb-trail` | shipped | component-breadcrumb-trail.md |
| `bz-mobile-bottom-nav` | shipped | component-mobile-bottom-nav.md |
| `bz-market-footer` | shipped | component-market-footer.md |

Discovery and listing (6 shipped, 6 proposed):

| Tag | Status | Spec |
| --- | --- | --- |
| `bz-search-bar` | shipped | component-search-bar.md |
| `bz-filter-panel` | shipped | component-filter-panel-chips.md |
| `bz-filter-chips` | proposed | component-filter-panel-chips.md |
| `bz-sort-select` | shipped | component-sort-toolbar.md |
| `bz-results-toolbar` | proposed | component-sort-toolbar.md |
| `bz-pagination-bar` | shipped | component-pagination-load-more.md |
| `bz-load-more` | proposed | component-pagination-load-more.md |
| `bz-flash-sale-countdown` | shipped | component-flash-sale-countdown.md |
| `bz-promo-banner` | shipped | component-promo-banner.md |
| `bz-campaign-slot` | proposed | component-promo-banner.md |
| `bz-compare-tray` | proposed | component-compare-tray-table.md |
| `bz-compare-table` | proposed | component-compare-tray-table.md |

Product detail (9 shipped, 7 proposed):

| Tag | Status | Spec |
| --- | --- | --- |
| `bz-product-card` | shipped | component-product-card.md |
| `bz-price-tag` | shipped | component-price-tag.md |
| `bz-stock-status` | proposed | component-stock-status.md |
| `bz-rating-stars` | shipped | component-rating-stars-summary.md |
| `bz-review-summary` | proposed | component-rating-stars-summary.md |
| `bz-image-gallery` | shipped | component-image-gallery.md |
| `bz-media-viewer` | proposed | component-media-viewer.md |
| `bz-variant-picker` | shipped | component-variant-picker-selector.md |
| `bz-variant-selector` | proposed, conditional | component-variant-picker-selector.md |
| `bz-quantity-stepper` | shipped | component-quantity-stepper.md |
| `bz-seller-card` | shipped | component-seller-card.md |
| `bz-review-card` | shipped | component-review-card.md |
| `bz-qa-item` | shipped | component-qa-item.md |
| `bz-wishlist-item` | proposed | component-wishlist.md |
| `bz-wishlist-list` | proposed | component-wishlist.md |
| `bz-sticky-buy-bar` | proposed | component-checkout-section-sticky-bars.md |

Cart (4 shipped, 3 proposed):

| Tag | Status | Spec |
| --- | --- | --- |
| `bz-cart-line-item` | shipped | component-cart-line-item.md |
| `bz-cart-drawer` | shipped | component-cart-drawer.md |
| `bz-free-delivery-progress` | proposed | component-free-delivery-progress.md |
| `bz-coupon-box` | shipped | component-coupon-voucher-card.md |
| `bz-voucher-card` | proposed | component-coupon-voucher-card.md |
| `bz-voucher-wallet` | proposed | component-voucher-wallet.md |
| `bz-price-summary` | shipped, shared with checkout | component-price-summary.md |

`bz-price-summary` is assigned to Cart as its primary group because
its first surface is the cart page; the checkout section spec reuses
it. It appears once. The detail page cross-links both journeys.

Checkout and payment (2 shipped, 3 proposed):

| Tag | Status | Spec |
| --- | --- | --- |
| `bz-checkout-section` | proposed | component-checkout-section-sticky-bars.md |
| `bz-sticky-place-order-bar` | proposed | component-checkout-section-sticky-bars.md |
| `bz-delivery-options` | shipped | component-delivery-options.md |
| `bz-payment-picker` | shipped | component-payment-picker.md |
| `bz-delivery-slot-picker` | proposed | component-delivery-slot-picker.md |

Forms and verification (2 shipped, 6 proposed):

| Tag | Status | Spec |
| --- | --- | --- |
| `bz-address-form` | shipped | component-address-form-book.md |
| `bz-address-book` | proposed | component-address-form-book.md |
| `bz-phone-field` | proposed | component-phone-field.md |
| `bz-otp-input` | shipped | component-otp-verification.md |
| `bz-verification-panel` | proposed | component-otp-verification.md |
| `bz-newsletter-signup` | proposed | component-newsletter-push-optin.md |
| `bz-push-optin` | proposed | component-newsletter-push-optin.md |
| `bz-error-summary` | proposed | component-error-summary-alert.md |

Orders, delivery and returns (1 shipped, 6 proposed):

| Tag | Status | Spec |
| --- | --- | --- |
| `bz-order-timeline` | shipped | component-order-timeline.md |
| `bz-order-lookup` | proposed | component-order-lookup-status.md |
| `bz-order-status-header` | proposed | component-order-lookup-status.md |
| `bz-return-terms` | proposed | component-return-refund.md |
| `bz-return-flow` | proposed | component-return-refund.md |
| `bz-refund-summary` | proposed | component-return-refund.md |
| `bz-notification-centre` | proposed | component-notification-centre.md |

`bz-notification-centre` sits in Orders because its primary content
is order and delivery notices; its list and item primitives sit in
Feedback and state, where the pattern is documented. This is the one
deliberate family split; audit seat 97 may ratify or reunite it
(section 20, C4).

Feedback and state (3 shipped, 6 proposed):

| Tag | Status | Spec |
| --- | --- | --- |
| `bz-toast-stack` | shipped | component-toast-stack.md |
| `bz-notification-list` | proposed | component-notification-centre.md |
| `bz-notification-item` | proposed | component-notification-centre.md |
| `bz-skeleton-card` | shipped | component-skeleton-loading.md |
| `bz-spinner` | proposed | component-skeleton-loading.md |
| `bz-progress` | proposed | component-skeleton-loading.md |
| `bz-loading-region` | proposed | component-skeleton-loading.md |
| `bz-empty-state` | shipped | component-empty-state.md |
| `bz-alert` | proposed | component-error-summary-alert.md |

Trust and engagement (0 shipped, 2 proposed):

| Tag | Status | Spec |
| --- | --- | --- |
| `bz-trust-badge` | proposed | component-trust-badge-assurance.md |
| `bz-assurance-list` | proposed | component-trust-badge-assurance.md |

Wishlist item/list are assigned to Product detail, not Trust and
engagement, because the wishlist spec binds them to the product-card
toggle pattern and price-change presentation. Trust and engagement
therefore launches with zero shipped components; the group section
renders anyway with its honest counts (section 10.3) rather than
being hidden until it looks fuller.

Within a group, default order is the manifest order, which is the
journey order in the tables above — not alphabetical. Alphabetical
is a sort option (section 9.3), never the default, because journey
order teaches the library's shape.

### 4.3 What is deliberately not a card

- Patterns and compositions (results page, checkout page) live on
  the Patterns route. They are searchable from the shell search seam
  but get no index card; a card implies one tag, one file.
- Foundation artefacts (tokens, icons, typography) live on
  Foundations. The icon contact sheet is not a component card.
- Internal sub-parts named inside specs but explicitly denied their
  own element (for example the address card inside the address book,
  the campaign hero variant of the banner) get no card. The denying
  spec is the authority; the index never resurrects them.
- `bz-variant-selector` is conditional: its spec says it is built
  only if the scope audit admits it. Until admitted it renders as
  proposed with the status note in section 5.3; if the audit rejects
  it, the manifest entry is removed in the same commit that records
  the rejection, and the counts drop accordingly. It is never left
  as a permanent maybe.
- A product-art asset component was recommended in Phase 1 research
  but has no delivered component spec and no tag ratified by a
  designer seat. It gets no card until a spec exists. Inventing a
  card for it would break D1's "named in a delivered spec" rule.

## 5. Status model: shipped, new, proposed

### 5.1 Definitions and derivation

| Status | Meaning | Derived how |
| --- | --- | --- |
| `shipped` | The single file exists in `components/` and is importable by a consumer today | Manifest `status: shipped` AND file present in the CI file listing |
| `new` | Shipped, and first listed within the new-chip window | `shipped` AND `since` within 14 days before the visitor's current date in Asia/Dhaka |
| `proposed` | A delivered design spec exists; no consumer file yet | Manifest `status: proposed`; `file` absent; `spec` present |

- The 14-day window is the window ratified in `badges-chips.md` for
  the new chip ("first listed within 14 days"). The index reuses it
  verbatim; it does not define a second window.
- `new` is a display refinement of `shipped`, computed at render
  time from `since`. It is never stored in the manifest, so it can
  never go stale in data. A component leaves `new` automatically on
  day 15 with no commit.
- If manifest and disk disagree (manifest says shipped, file absent;
  or a file exists with no manifest entry), CI fails. The page never
  papers over the disagreement by guessing a status.
- There is no `deprecated`, `beta`, `stable`, or maturity score in
  v1. The library ships as one breaking redesign release; per-
  component maturity theatre would be a claim nobody has measured.
  If a future release deprecates a tag, that release's spec adds the
  status; this spec reserves the word and nothing else.

### 5.2 Status presentation on the card

Status is carried by shape plus word, never colour alone
(badges-chips law, CVD redundant encoding):

| Status | Chip shape | Chip word (EN) | Chip word (BN) | Tokens |
| --- | --- | --- | --- | --- |
| shipped | filled pill, check icon key `check` at 16px | Shipped | প্রকাশিত | `--bz-success-tint` ground, `--bz-success-text` ink |
| new | filled pill, spark icon key from registry, word leads | New | নতুন | `--bz-primary-soft` ground, `--bz-primary-text` ink |
| proposed | outline pill, dashed 1px border, document icon key | Proposed | প্রস্তাবিত | `--bz-surface` ground, `--bz-text-muted` ink, `--bz-border-strong` dashed border |

- Chip height 24px, inline padding `--bz-space-2` (8px), icon-to-word
  gap `--bz-space-1` (4px), radius `--bz-radius-pill`, label type
  role from typography.md (12px/16px Latin, Bangla line-height per
  the Bangla scale), weight 600, no letter-spacing in Bangla mode.
- The chip is non-interactive text. It is not a filter button; the
  status filter lives in the toolbar (section 9). Making the chip
  clickable would add a tab stop per card for no new capability.
- A `new` card shows the New chip instead of the Shipped chip, never
  both. Its accessible name still says "shipped" (section 13.2), so
  screen-reader users are not given a weaker fact than sighted users.
- Proposed cards additionally carry the dashed preview frame and the
  spec-only line (section 6.3). Three redundant cues — chip word,
  dashed frame, spec line — so no single channel carries the fact.

### 5.3 Conditional and shared notes

Two manifest entries carry a `statusNote` string rendered as a
second, muted line under the purpose, at most 60 characters:

- `bz-variant-selector`: "Composite; built only if the scope audit
  admits it."
- `bz-price-summary`: "Shared by cart and checkout surfaces."

No other card carries a note in v1. The field exists so honesty
notes have a home that is not the purpose sentence; adding a note
requires the owning component spec to state the fact first.


## 6. Page anatomy and exact measurements

### 6.1 Regions, top to bottom

1. Shell top bar (sibling seat). The index adds nothing to it except
   its route title.
2. Page head: route heading "Components", one-sentence lede, and the
   honest count line (section 10.1).
3. Toolbar (sticky): search field, group filter chips, status filter,
   sort select, view toggle, result count. Sticky behaviour in
   section 6.4.
4. Group jump rail (desktop only, section 6.3): nine group links
   with per-group counts, current-group indicator.
5. Group sections in group order. Each section: group heading with
   count, then the card grid (or list) for that group. Sections with
   zero matching cards under the active filter are removed from the
   layout entirely (section 9.4), not shown empty.
6. Empty filter state, replacing regions 4–5 when nothing matches
   (section 11.2).
7. Page footer (shell). The index adds one line: the demo-data
   disclosure (section 7.5) and the manifest generation date.

### 6.2 Container, gutters, grid

Measurements follow spacing-layout.md; values below are the index's
instantiation, not new tokens.

| Property | Mobile (below 768) | Tablet (768–1023) | Desktop (1024 and up) |
| --- | --- | --- | --- |
| Page container | full width | full width | max `--bz-shell-wide`, centred |
| Inline gutter | `--bz-space-6` (16px), safe-area aware | `--bz-space-8` (24px) | `--bz-space-10` (40px) |
| Card columns (grid view) | 1 below 560; 2 from 560 | 2; 3 from 900 | 3; 4 from 1200 |
| Grid gap | `--bz-space-4` (12px) | `--bz-space-6` (16px) | `--bz-space-8` (24px) |
| Jump rail | hidden; group chips in toolbar serve | hidden | 224px rail, `--bz-space-8` gap to content |
| Toolbar layout | stacked: search row, chip row scrolls inline | search and controls one row, chips wrap | one row; chips wrap to second row only if needed |

- The grid uses `repeat(auto-fill, minmax(min(100%, 272px), 1fr))`
  inside the column caps above, so a card never renders narrower
  than 272px except on a sub-304px viewport, where it takes the full
  content width. 272px is the floor at which the card's tag line
  (longest tag `bz-notification-centre`, 22 characters in mono) fits
  on one line beside the status chip at 100% text size.
- At 200% text scaling the column count drops by the same minmax
  rule; no horizontal scrolling at any zoom up to 400% at 320px
  width (acceptance A14).
- List view (section 9.3) is one column at every width, row height
  in section 6.5.

### 6.3 Page head and jump rail

- Heading: typography.md page-title role, `--bz-text`, margin-block
  `--bz-space-10` (40px) above on desktop, `--bz-space-8` (24px) on
  mobile; `--bz-space-3` (8px) below.
- Lede: body-large role, `--bz-text-muted`, max measure 68ch, one or
  two sentences: what the catalogue is, that proposed entries are
  design specs without files yet. The lede never states a count;
  counts live in the count line where they are computed.
- Count line: body role, `--bz-text`, directly under the lede,
  `--bz-space-4` (12px) gap. Format in section 10.1.
- Jump rail: sticky under the toolbar (offset in section 6.4), each
  entry a 44px-minimum-height link, group label plus muted count,
  current group marked by a 3px inline-start bar in `--bz-primary`,
  label weight 600, and `aria-current="true"` on the link. The rail
  is a `nav` with an accessible name ("Component groups"). It is
  hidden below 1024 because the toolbar chips already do this job
  and two group controls on a phone is one too many.
- Rail links scroll to the group section and move focus to the group
  heading (tabindex -1), respecting reduced motion (section 15) and
  the scroll-padding formula from focus-forced-colors.md so the
  heading is never hidden under the sticky toolbar.

### 6.4 Toolbar

- Ground `--bz-surface`, bottom border 1px `--bz-border`, sticky at
  the shell header offset token `--bz-header-h`; scroll padding for
  anchored sections is header height plus toolbar height plus
  `--bz-space-4`.
- Toolbar block padding `--bz-space-3` (8px) mobile, `--bz-space-4`
  (12px) desktop. It is one sticky bar; the index never adds a second
  sticky element competing with it (the jump rail sticks below it,
  it does not overlay content).
- Search field: height `--bz-control-h` (48px), radius
  `--bz-radius-md` (12px), search icon key `search` at 20px inset
  `--bz-space-4` from the inline start, clear button (icon key
  `close`, 44px target) appears when the field is non-empty.
  Placeholder text is a hint, never the label; the visible label
  "Search components" sits above the field on mobile and is
  visually hidden but present on desktop where the toolbar row is
  labelled as a group. (Inputs.md: placeholder is never the label.)
- Group chips: the chip construction from badges-chips.md, 44px
  height, single-select with an "All groups" chip first. On mobile
  the chip row scrolls inline with edge fade masks; the selected
  chip is scrolled into view on selection. Chip label includes the
  group count for the current status filter (section 10.2).
- Status filter: three toggle chips — Shipped, New, Proposed — with
  the same geometry, multi-select, all on by default. They are
  toggle buttons with `aria-pressed`, grouped under a visible
  "Status" label on desktop and an accessible group name on mobile.
- Sort: native select (inputs.md chevron construction), height
  `--bz-control-h`, label "Sort", options in section 9.3.
- View toggle: two icon buttons, keys `grid-view` and `list`, 44px
  targets, `aria-pressed`, visible text labels "Grid" and "List"
  beside the icons on desktop, icon plus accessible name on mobile.
  (`grid-view` is the distinct action key per design-integration
  ruling R2; `categories` is not reused here.)
- Result count: body-small role, `--bz-text-muted`, at the inline
  end of the toolbar on desktop, under the chip row on mobile. It is
  the polite live region for filter changes (section 13.3).
- Active-filter summary row: appears only when search or any filter
  deviates from default. It lists each active constraint as a
  removable chip (44px target, close icon) plus a "Clear all" text
  button. Height 44px plus `--bz-space-2` block padding. This row is
  inside the sticky toolbar so the way out is always visible.

### 6.5 Card anatomy (grid view)

One card per component. Fixed internal tracks so cards in a row
align regardless of content length, following cards-surfaces.md.

```text
+--------------------------------------------------+
| preview stage (16:10, schematic or live)         |
+--------------------------------------------------+
| Name (heading)              [status chip]        |
| bz-tag-name (mono, muted)                        |
| Purpose sentence, at most two lines.             |
| status note line (only where section 5.3)        |
| [Live preview button]        Group label (muted) |
+--------------------------------------------------+
```

| Part | Measurement | Tokens / type |
| --- | --- | --- |
| Card ground | — | `--bz-surface-raised`, 1px `--bz-border`, radius `--bz-radius-lg` (16px), shadow `--bz-shadow-1` |
| Card padding | `--bz-space-5` (16px) inline and block-end; preview stage bleeds to card edges at block-start | — |
| Preview stage | aspect-ratio 16/10, full card width, radius `--bz-radius-lg` top corners only, ground `--bz-surface-muted` | schematic strokes `--bz-border-strong`, fills `--bz-surface`, `--bz-primary-soft`, `--bz-surface-inset` |
| Name | heading role (18px/24px Latin), weight 650, one line, grapheme-safe truncation with full name in the accessible name | `--bz-text` |
| Tag line | mono role 13px/18px, `--bz-font-mono`, one line | `--bz-text-muted` |
| Purpose | body role 15px/22px Latin (Bangla line-height per scale), exactly two lines reserved (`min-block-size` two line-heights), clamp at two lines | `--bz-text-muted` |
| Status note | body-small 13px/18px, one line reserved only on cards that have one; other cards in the row do not reserve it | `--bz-warning-text` on `--bz-warning-tint` is NOT used; plain `--bz-text-muted` italic-free |
| Footer row | min-height 44px, live-preview button inline-start, group label inline-end | group label body-small `--bz-text-muted` |
| Gaps | preview to name `--bz-space-4`; name to tag `--bz-space-1`; tag to purpose `--bz-space-2`; purpose to footer `--bz-space-4` | — |

- The whole card is a single link to the detail route, implemented
  as a stretched link over the card with the name as the link text.
  The live-preview button is positioned above the stretched link
  layer and is a real `button`. Nothing else on the card is
  interactive. Text selection of the tag and purpose remains
  possible outside the link layer's pointer area in list view; in
  grid view the stretched link covers the card, which is the
  accepted trade for one large target, and the detail page is where
  copying happens.
- Proposed cards: preview stage frame is a 1px dashed
  `--bz-border-strong` inset border, schematic drawn at reduced
  emphasis (strokes `--bz-border`, fills `--bz-surface`), and the
  footer live-preview slot holds the text "Design spec only — no
  file yet" (body-small, `--bz-text-muted`) instead of a button.
  The card link target for a proposed component is its detail route
  in spec mode (section 12.3), never a dead link.
- New cards: no extra decoration beyond the New chip. No corner
  ribbon, no glow, no animation. The chip is the signal.
- Hover (pointer, motion allowed): shadow `--bz-shadow-1` to
  `--bz-shadow-2` via the pre-painted layer opacity technique from
  radius-shadow-elevation.md (no shadow animation), translateY
  -2px, duration `--bz-duration-2`, easing `--bz-ease-standard`.
  Hover never reveals content that is otherwise hidden; every fact
  on the card is visible without hover.
- Focus: the double ring from focus-forced-colors.md (2px inner
  `--bz-focus-inner`, 3px outer `--bz-focus-ring`, 5px footprint)
  around the card, with the clipped-container clearance that spec
  requires inside the grid. Focus and hover styles compose; focus
  alone never translates the card (a moving focus target is a
  keyboard hazard).
- Active (pressed): translateY 0, shadow back to `--bz-shadow-1`.
  No scale below 0.99; the card is a link, not a button.
- Visited: no colour change. A documentation index that recolours
  visited cards punishes re-reading. The detail route's own history
  is the browser's business.

### 6.6 Card anatomy (list view)

- One row per component: schematic thumbnail 96x60px (16:10) at the
  inline start, then name and tag on one line, purpose on the next
  (one line reserved, clamp one line, full purpose in accessible
  name), status chip and group label at the inline end, live-preview
  button after the chip where eligible.
- Row padding `--bz-space-4` block, `--bz-space-5` inline; rows
  separated by 1px `--bz-border` dividers inside one
  `--bz-surface-raised` panel per group, radius `--bz-radius-lg`.
  List items are elevation 0 (radius-shadow-elevation.md law).
- Below 560px the thumbnail shrinks to 72x45px and the group label
  drops (the group heading above the list already says it); name,
  tag, purpose, and chip never drop.
- List view is the dense scanning mode for people who know the
  library; it carries identical facts to grid view. Switching view
  never changes the result set, order, or counts.

### 6.7 Group section heading

- Heading role 22px/28px Latin, `--bz-text`, with the group count
  line directly beneath: body-small `--bz-text-muted`, format in
  section 10.2. Margin-block `--bz-space-12` (48px) above the first
  section after the toolbar, `--bz-space-10` (40px) between
  sections, `--bz-space-5` (16px) below the heading block.
- The heading is the anchor target for the jump rail and group chips
  in "All groups" mode. In single-group filter mode the heading
  remains, so the page never loses its "where am I" cue.

## 7. Previews: static schematic by default, live on request

### 7.1 The decision and why

Mounting 32–72 live components on an index page is the current
page's core defect: every component file loads, every demo runs,
timers tick, drawers and toasts wire themselves to page state, and
the visitor pays for all of it to read a list of names. It also
breaks the Phase 1 budget (shell plus index at most 60KB gzip) by
an order of magnitude. The index therefore shows a static schematic
for every card and mounts a live component only when the visitor
asks for that one card. The detail route remains the place for full
live states.

Rejected alternatives, recorded so Phase 3 does not relitigate:

- Live mini previews for all shipped cards, lazily mounted on
  scroll: still imports every component file on a full scroll,
  still runs countdowns and steppers in dozens of shadow roots, and
  makes the index's performance depend on the slowest component.
  Rejected on budget and on honesty (a ticking mini countdown with
  demo data looks like a real sale).
- Screenshot images of components: raster or captured SVG goes stale
  the day a component changes, cannot follow dark mode or forced
  colours, and needs a capture pipeline the repo does not have.
  Rejected on staleness and theming.
- No preview at all, text-only cards: cheapest, but removes the
  fastest recognition cue a component library index has — shape.
  Rejected; the schematic keeps the cue at near-zero cost.

### 7.2 The schematic system

- Each card's stage draws a wireframe schematic of the component's
  silhouette: bars for text lines, blocks for media, pill outlines
  for chips and buttons, circles for avatars and radio options,
  drawn with the token fills in section 6.5. No text inside the
  schematic, no fake prices, no fake product names, no numerals —
  a schematic that contains readable demo data is a screenshot in
  denial.
- Schematics are composed from a closed set of 18 primitive keys in
  the manifest `schematic` field: `header-bar`, `rail-chips`,
  `breadcrumb-line`, `bottom-nav`, `footer-columns`, `search-field`,
  `filter-panel`, `toolbar-row`, `banner-band`, `product-card`,
  `price-line`, `gallery-stage`, `option-chips`, `stepper-row`,
  `form-fields`, `radio-cards`, `timeline-steps`, `message-stack`.
  Each component maps to exactly one key; variants (for example
  drawer vs. dialog silhouettes) are a second optional key
  `schematicVariant` from a closed set owned by the applier, capped
  at 12. Adding a primitive requires showing that no existing key
  reads as the component's shape at 272px wide.
- Implementation shape (design constraint, not code): one inline SVG
  symbol sprite in the index payload, instantiated per card with
  `use`, coloured entirely by currentColor and token-driven CSS.
  Sprite budget: at most 12KB gzip (section 16). No per-card unique
  SVG markup; 72 copies of path data is how the budget dies.
- The schematic is decorative: `aria-hidden="true"`, no title, no
  role. The card's accessible name carries name, tag, status, and
  purpose (section 13.2); a screen-reader user loses nothing.
- Dark mode: token fills invert with the theme; no separate dark
  schematic asset. Forced colours: strokes and fills map to system
  colours per section 14.2; the silhouette must survive with fills
  removed, which is why every shape carries a stroke.

### 7.3 Live preview, per card, on request

- Offered only where manifest `preview` is `live-eligible` and
  status is shipped or new. `schematic-only` is mandatory for:
  overlay components whose truth is a modal state (`bz-cart-drawer`,
  `bz-media-viewer` when shipped, `bz-category-menu` when shipped),
  page-chrome components that would nest a second header or footer
  inside a card (`bz-market-header`, `bz-market-footer`,
  `bz-mobile-bottom-nav`), and time-driven components
  (`bz-flash-sale-countdown`). For these, the footer slot holds the
  text "Live demo on the component page" instead of a button. The
  detail page demos them properly; a card-sized fake would lie about
  scale or state.
- The button label is "Live preview" with icon key `play` at 16px,
  secondary button construction from buttons.md, height 44px. Its
  accessible name is "Load live preview of {name}".
- On activation: the button enters its pending state (buttons.md:
  label preserved, `aria-disabled`, no width change), the component
  file and its demo preset chunk are dynamically imported, and the
  component mounts inside the preview stage, replacing the
  schematic. The stage keeps its 16:10 box; the component is scaled
  to fit width with a minimum rendered width of 320px equivalent —
  components narrower than the stage centre; wider ones scale down
  via transform, never crop. Cropping a component to fit a card
  misrepresents it.
- The mounted preview is inert: `inert` attribute on the stage
  content, no tab stops, no pointer events, no timers started where
  the component allows pausing, and a visible caption strip under
  the stage: "Live component, demo data — open the component page to
  interact." The caption is 28px tall, body-small, `--bz-text-muted`
  on `--bz-surface-muted`, and it appears only while a live preview
  is mounted. Inert is the honesty mechanism: a preview that accepts
  clicks but does nothing real teaches the wrong API.
- A "Hide preview" button replaces "Live preview" while mounted
  (same slot, same size). Hiding unmounts the component and restores
  the schematic. The imported module stays cached by the browser;
  hiding never pretends to unload code.
- Failure to import (offline, 404 after a bad deploy): the stage
  shows the schematic again plus an inline error line under the
  footer: "Live preview could not load. The component page may still
  work." with a Retry button. The card link is unaffected. No toast;
  the failure is local to the card and stays there.
- Proposed cards never offer the button (section 6.5). There is no
  "preview the spec" fake. The spec-mode detail page is the preview.

### 7.4 Lazy loading budget (binding numbers)

| Budget | Limit |
| --- | --- |
| Component files imported on index load | 0 |
| Component files imported before first user request for a preview | 0 (no prefetch of component files on hover, focus, or scroll) |
| Concurrent live-preview imports | at most 2; further requests queue in click order |
| Simultaneously mounted live previews | at most 6; mounting a seventh unmounts the least recently mounted, restoring its schematic, and its button returns to "Live preview" |
| Demo preset chunk per component | at most 4KB gzip, imported with the component file, never in the index payload |
| Schematic sprite | at most 12KB gzip, inside the index payload |
| Manifest payload | at most 24KB gzip for the full catalogue (section 16) |
| Prefetch allowed | detail-route shell chunk on card hover/focus intent after 150ms dwell, at most 1 in flight; never a component file |

- The 6-mounted cap exists because each mounted component is a live
  shadow tree with its own style recalculation; six is the point
  where a low-end Android phone (the library's home market) still
  scrolls the grid at 60fps with previews mounted. The cap is a
  measured budget, not a preference: Phase 3 verifies it on the
  low-end profile in acceptance A11 and may lower it with evidence,
  never raise it without evidence.
- IntersectionObserver is used only to defer schematic `use`
  instantiation below the fold if profiling shows a need; schematics
  are cheap enough that v1 renders them all. No scroll-triggered
  import of anything is permitted on the index.
- Filtering or searching never imports, mounts, or unmounts previews
  except that cards removed by a filter unmount their preview (and
  free a slot under the cap). Returning to a previous filter does
  not remount; the visitor asks again. State that resurrects itself
  is state the visitor did not request.

### 7.5 Demo-data honesty on the index

- The index itself shows no prices, ratings, counts of shoppers, or
  deadlines. Schematics contain no numerals (section 7.2).
- Live previews use the detail route's curated presets, which carry
  the fictional-data disclosure from the Phase 1 demo-data charter.
  The caption strip (section 7.3) repeats the disclosure at card
  level because the card is where the visitor meets the data.
- The footer line reads: "Previews use fictional demo data. Proposed
  components are design specifications; no file exists yet." In
  Bangla mode the same sentence in Bangla (section 17).


## 8. Search behaviour

### 8.1 What is searched

One query searches, for every manifest entry: `name`, `nameBn`,
`tag` (with and without the `bz-` prefix, hyphens treated as
spaces), `purpose`, `purposeBn`, `keywords` (English, Bangla,
Banglish), group labels in both languages, `attributes`, and
`events`. A developer who remembers `bz-otp-complete` but not the
component name finds the OTP input; a shopper-minded visitor who
types the Banglish word for basket finds the cart family. Both are
first-class paths, per the Phase 1 directive that search covers
attributes, events, and Bangla/Banglish synonyms.

### 8.2 Matching and ranking

- Normalisation, applied to query and indexed text alike: Unicode
  NFC, case-fold, strip Latin diacritics, collapse hyphens and
  underscores to spaces, collapse repeated whitespace. Bangla text
  is matched as-is after NFC; no stemming is attempted in either
  language, because a wrong stem silently hides a component.
- Multi-word queries are AND across words: every query word must
  match somewhere in the entry. Word order does not matter.
- A query word matches a field word exactly, as a prefix, or as a
  substring, in that strength order. No fuzzy/edit-distance matching
  in the result set itself; near-misses are handled by the
  suggestion line in the empty state (section 11.2), where the
  visitor sees the correction instead of silently receiving it.
- Ranking tiers, strongest first: exact tag match; name prefix;
  name word match; keyword match; attribute or event match; purpose
  match. Within a tier, journey order (group order, then manifest
  order) is preserved. When a query is active, results render as one
  ranked list under a single "Results" heading — group sections
  dissolve, because ranking across groups is the point of searching.
  Each result card still shows its group label. Clearing the query
  restores group sections and the previous group filter.
- Matched text is highlighted with `mark` in the name, tag, and
  purpose where the match falls in visible text: ground
  `--bz-warning-tint`, ink `--bz-text`, no weight change, radius
  `--bz-radius-xs` (4px). Highlighting never applies inside the
  schematic (it has no text) and is removed when the query clears.
  In forced colours, `mark` maps to Highlight/HighlightText
  (section 14.2).

### 8.3 Interaction timing and controls

- Filtering runs on every input event, synchronously over the
  in-memory manifest. No debounce: 72 entries is not a workload that
  needs one, and debounce delay on a local list reads as lag. The
  acceptance budget is a result repaint within one frame (16ms) of
  the keystroke on the low-end profile (A9).
- The query is written to the URL (section 12.1) with replaceState,
  throttled to at most one write per 300ms, so typing does not flood
  history. Filter and sort changes push a history entry; keystrokes
  do not.
- Escape in the search field clears the query and keeps focus in the
  field. A second Escape blurs to the toolbar. The clear button does
  the same as the first Escape and returns focus to the field.
- The `/` key, when focus is not in a text field, select, or
  editable region, focuses the search field and selects its content.
  This is the only global shortcut the index adds. It is documented
  in the field's accessible description ("Press slash to search from
  anywhere on this page") and nowhere as visible chrome; a shortcut
  hint badge in the field is rejected as decoration that ages badly
  in Bangla mode.
- Search composes with filters: query AND group AND status. The
  result count and active-filter row always show the full composed
  state, so a visitor is never wondering why a known component is
  missing (section 10.2).

## 9. Filters, sort, and view

### 9.1 Group filter

- Single-select chips: All groups, then the nine groups in order.
  Selecting a group shows only that group's section; the jump rail
  marks it current. Selecting All groups restores every section.
- Group chips carry counts computed under the current status filter
  and query (section 10.2), so a chip reading zero is a truthful
  preview, not a trap. A zero-count chip remains selectable (the
  empty state explains and offers the way out); disabling it would
  hide the reason.
- On desktop the jump rail and the chips are two views of one state;
  changing either updates the other. They never disagree.

### 9.2 Status filter

- Three toggle chips (Shipped, New, Proposed), all pressed by
  default. Semantics: a card shows if its status is among the
  pressed set, with `new` cards matching both the New chip and the
  Shipped chip (new is a subset of shipped, section 5.1). Pressing
  only New shows only new cards; pressing only Shipped shows shipped
  including new; pressing Shipped and Proposed with New off still
  shows new cards, because they are shipped — the New chip narrows
  to new, it does not subtract new from shipped. This is stated in
  the filter group's accessible description, because it is the one
  non-obvious rule on the page.
- Turning all three off is allowed and yields the empty state with
  its specific copy (section 11.2), not a forced re-press. The page
  respects the visitor's stated filter and explains the result.
- Status counts on the chips are computed under the current group
  and query, mirroring section 9.1.

### 9.3 Sort and view

Sort options, closed set:

| Value | Label | Behaviour |
| --- | --- | --- |
| `journey` (default) | Journey order | Group order, then manifest order; group sections shown |
| `name` | Name A to Z | Alphabetical by localised name; group sections dissolve into one list, group label stays on each card |
| `recent` | Recently shipped | Shipped and new by `since` descending, then proposed by spec date descending; one list, each card shows its date line |

- The `recent` date line replaces the group label in the card
  footer: "Shipped 12 Dec 2026" or "Spec 24 Dec 2026", formatted per
  the numerals rule (section 15.3). Dates are Asia/Dhaka calendar
  dates.
- Sort never applies inside search results; search ranking
  (section 8.2) owns order while a query is active, and the sort
  select is disabled with an accessible explanation until the query
  clears. Two ordering systems fighting is worse than one pausing.
- View toggle grid/list (section 6.4) is orthogonal to sort and
  filters. Default grid on desktop, grid on mobile; list is never
  forced by viewport. The choice persists (section 12.2).

### 9.4 What filtering does to the page

- Sections with zero matching cards are removed from layout and
  from the accessibility tree. A heading announcing an empty group
  is noise; the counts already told the story.
- Cards removed by a filter unmount live previews (section 7.4) and
  release their slots under the mounted cap.
- Focus management: filtering never moves focus. If the focused
  card is removed by a filter change made from the toolbar, focus
  is already in the toolbar, so nothing is lost. If a filter change
  is triggered from the active-filter row's remove chip, focus moves
  to the result count heading region (tabindex -1) only when the
  removed chip was the focused element and no sibling chip remains;
  otherwise focus moves to the next chip. Focus is never dropped to
  the document body by a filter change (acceptance A13).
- Scroll position: filter changes keep the toolbar in view; the
  page does not scroll to top. If the content shrinks so the scroll
  position is beyond the new page end, the browser clamps it; the
  index adds no scroll animation of its own.

## 10. Count honesty

### 10.1 The headline count line

Format, computed at render from the manifest:

```text
{shipped} shipped components · {proposed} proposed designs · {groups} groups
```

With the snapshot inventory that reads "32 shipped components · 40
proposed designs · 9 groups". Rules:

- `shipped` counts manifest entries with status shipped (new
  included, counted once). `proposed` counts proposed entries. The
  two are never added into a single "72 components" headline,
  because 40 of those cannot be imported by anyone. A combined
  catalogue number may appear only in the form "72 catalogued: 32
  shipped, 40 proposed", where the split is in the same breath.
- When at least one component is new, a second sentence is added:
  "{new} shipped in the last 14 days." When none is new, the
  sentence is absent — no "0 new" filler.
- No count is hardcoded in markup, in the shell top bar, or in meta
  descriptions. The current page's hardcoded count in two places is
  the defect this rule exists to kill. CI greps the showcase source
  for the literal shipped count outside the manifest and fails on a
  hit (acceptance A3).
- Counts use the numerals rule: prose counts follow the shell
  numerals toggle, Bengali digits for prose by default in Bangla
  mode (typography.md ratification). Tag names and dates in the
  `recent` sort follow their own rules (section 15.3).

### 10.2 Filter and group counts

- Group chip count: cards in that group matching current query and
  status filter. Status chip count: cards of that status matching
  current query and group filter. Result count: total matching
  cards, format "Showing {n} of {catalogue} catalogued" while any
  constraint is active, and "{catalogue} catalogued" at default.
  The denominator is always the full catalogue, so filtering never
  makes the library look smaller than it is.
- Group section heading count line: "{shipped} shipped · {proposed}
  proposed" for that group under no filter; under a filter it shows
  the matching split with the same words. A group with zero shipped
  (Trust and engagement at launch) reads "0 shipped · 2 proposed"
  in full. Hiding the zero would be the exact dishonesty this
  section exists to prevent.
- Every count is exact. No rounding, no "30+", no approximate
  language anywhere on the index.

### 10.3 CI cross-checks (design requirements on the validator)

- Manifest shipped entries equal the set of files in `components/`,
  by name, both directions.
- Every proposed entry's `spec` path exists; every component spec
  under `docs/redesign/design/` is referenced by at least one
  manifest entry or listed in an explicit non-component allowlist
  (foundations, icons, patterns).
- No duplicate tags; every tag in exactly one group; group keys from
  the closed set of nine.
- `since` dates are valid, not in the future, and present exactly
  for shipped entries.

## 11. States

### 11.1 Loading and failure of the index itself

- The shell renders the page head and toolbar skeleton immediately;
  the manifest is part of the index payload, so there is no separate
  manifest fetch to wait for in v1. If a future split makes the
  manifest a separate chunk, the card area shows skeleton cards
  (cards-surfaces.md box-for-box mapping: stage block, name bar, tag
  bar, two purpose bars) in the grid geometry, at most 9 skeletons,
  for at most the loading escalation clock in
  component-skeleton-loading.md, then the error state below.
- Manifest chunk failure: the card area is replaced by an alert
  (component-error-summary-alert.md construction) stating what
  happened, that no component data could be loaded, and a Retry
  button that re-imports the chunk. The toolbar search and filters
  are disabled with `aria-disabled` and an explanation, not removed.
  A silently empty catalogue is a false statement about the library.
- JavaScript disabled or failed before mount: the static HTML
  contains the full catalogue as a plain list — group headings, and
  per component name, tag, purpose, status word — generated at build
  time from the same manifest. Search, filters, schematics, and live
  previews are enhancements layered over that list; the list is the
  floor. The no-JS list carries a line explaining that search needs
  JavaScript. Counts in the static list are generated from the
  manifest at build time, satisfying section 10 without runtime
  code.

### 11.2 Empty filter state

When the composed query and filters match zero cards, regions 4–5
are replaced by the empty state. Construction follows
component-empty-state.md (closed kinds; this is the no-results
kind, never the error kind, and never rendered as confirmed
emptiness of the library itself).

- Layout: centred column, max width 480px, padding-block
  `--bz-space-12` (48px). Scene: the empty-state scene for
  no-results with icon key `search`, stage at most 160px tall. No
  emoji, no stock illustration, custom SVG only.
- Heading names the cause, one of three closed templates:
  - Query active: "No components match “{query}”."
  - No query, status filter excludes everything: "No components in
    the selected statuses."
  - Group plus status combination: "Nothing in {group} matches the
    selected statuses."
- Body line states the composed constraints in words: "Search:
  {query}. Group: {group}. Status: {list}." Only active constraints
  are listed. This line is what stops the visitor concluding the
  component does not exist.
- Suggestion line, only when a query is active and a near match
  exists (edit distance at most 2 against a name or keyword, or a
  keyword of a component whose name shares a prefix): "Did you mean
  {name}?" as a button that replaces the query with that name. At
  most one suggestion; a list of guesses is a second search problem.
- Actions, in order: primary button "Clear search and filters"
  (restores defaults, keeps view and sort), and where a query is
  active, secondary button "Clear search only". Both 48px height.
  Activating either moves focus to the result count region and
  announces the restored count (section 13.3).
- The toolbar, active-filter row, and result count ("Showing 0 of
  {catalogue} catalogued") remain visible above the empty state. The
  way out is never below the fold of the problem.

### 11.3 Per-card states (recap)

Default, hover, focus, active (section 6.5); preview pending,
preview mounted, preview failed (section 7.3); proposed dashed
treatment (section 6.5). There is no per-card loading state for the
schematic, no disabled card, and no selected card state — the index
is a catalogue, not a picker. A card whose detail route fails to
load is the detail route's error state, not the card's.

## 12. Routing, URL state, and persistence

### 12.1 URL parameters

The index route carries its state in the hash-route query so a
filtered view is shareable and the back button works:

| Parameter | Values | Default (omitted) |
| --- | --- | --- |
| `q` | search query, URL-encoded | empty |
| `group` | one of nine group keys | all groups |
| `status` | comma list from shipped,new,proposed | all three |
| `sort` | journey, name, recent | journey |
| `view` | grid, list | grid |

- Unknown parameter values are ignored and removed on first write;
  the page never errors on a hand-edited URL. A `group` value that
  is not a group key falls back to all groups with no message —
  the counts and chips show the true state.
- Back/forward restores the exact filter state, scroll position
  (browser-restored), and result set. Live previews do not restore;
  they are session actions, not navigation state.
- Legacy anchors from the current page (tag-based fragment links)
  alias to detail routes per the Phase 1 directive; the index
  itself is reachable at the components route with no parameters.

### 12.2 Persistence

- View choice and sort choice persist in local storage under the
  shell's namespaced keys, and are overridden by URL parameters when
  present (URL wins, per the Phase 1 toggle rule). Search query and
  filters do not persist across visits; arriving at a stale filtered
  catalogue that looks like the whole library is a honesty bug.
- Theme, language, numerals, RTL test mode, and motion preview are
  shell toggles; the index reacts to them and stores nothing itself.

### 12.3 Card link targets

- Shipped and new cards link to the component detail route for the
  tag. Proposed cards link to the same route in spec mode: the
  detail page shows the design spec summary, the spec file path,
  and the explicit statement that no file exists yet, with no
  install snippet and no copy-paste code block. A proposed detail
  page that shows an import snippet is a false claim with a copy
  button.
- Prefetch: detail shell chunk only, on intent dwell (section 7.4).


## 13. Keyboard navigation and accessibility

### 13.1 Tab order

One logical order, no tabindex above 0 anywhere on the page:

1. Skip link ("Skip to component list") to the first group heading
   or results heading.
2. Shell chrome (sibling seat).
3. Search field, then its clear button when present.
4. Group chips (one tab stop for the row, arrow keys within —
   section 13.4).
5. Status toggle chips (one tab stop, arrow keys within).
6. Sort select. View toggle buttons.
7. Active-filter remove chips and Clear all, when present.
8. Jump rail links (desktop), one tab stop per link is rejected:
   the rail is one tab stop with arrow-key movement, like the chip
   rows, because nine rail stops before the first card is a toll.
9. Cards in reading order: each card link is one stop; each
   live-preview or hide-preview button is one stop immediately after
   its card link. At 72 cards the full tab walk is long by nature;
   the skip link, group chips, rail, and search are the shortcuts,
   and arrow-key grid movement (section 13.4) is the accelerator.
   Roving tabindex across all cards (one stop for the whole grid)
   was considered and rejected: it hides cards from sequential
   screen-reader navigation order expectations and breaks
   find-in-page focus behaviour. Every card stays tabbable.

### 13.2 Semantics and accessible names

- Page structure: one `h1` (Components), group or results headings
  as `h2`, card names as `h3` inside the link. Heading order never
  skips, including in the empty and error states.
- Each group section is a `section` labelled by its heading; the
  card collection is a `ul` with one `li` per card, so assistive
  technology can announce "list, 12 items" per group. In ranked
  search and single-list sorts, one `ul` under the Results heading.
- Card link accessible name template:
  "{name}, {tag}, {status word}, {group label}. {purpose}"
  where the status word is "shipped", "new, shipped", or "proposed,
  design spec only". The purpose is the full unclamped sentence.
  The visible name, tag, chip, and purpose are `aria-hidden` inside
  the link only if needed to prevent double announcement; the
  preferred construction is real text in the link with the template
  achieved by visually hidden additions, so braille and
  voice-control users get the same text sighted users see.
- Live-preview button name: "Load live preview of {name}" /
  "Hide live preview of {name}". Pending state announces via
  `aria-disabled` plus a visually hidden status text "Loading
  preview" in the card's live region; mounted state announces
  "Live preview of {name} loaded. Demo data." Failure announces the
  error line text. Announcements are polite, per-card, and never
  steal focus.
- Chips: group chips are radio-like single-select (`radiogroup`
  with `radio` semantics or toggle buttons with `aria-pressed`;
  applier picks one construction and uses it for both chip rows and
  the rail). Status chips are toggle buttons. Sort is a native
  select with a visible label. View toggle is two toggle buttons.
  Every control has a visible or accessibly associated label;
  icon-only controls (view toggle on mobile, clear button) carry
  accessible names with the icon `aria-hidden`.
- The schematic and all icons are decorative (`aria-hidden`) because
  adjacent text carries the meaning. No icon on the index is the
  sole carrier of a fact.

### 13.3 Live regions

- Result count is `role="status"` (polite). It announces on filter,
  sort, and clear actions, and on search input throttled to at most
  one announcement per 600ms pause in typing, with the final count
  always announced. Announcing every keystroke's count is a denial
  of service on screen-reader users.
- The announcement text is the visible result-count text plus, when
  a query is active, the query: "Showing 4 of 72 catalogued for
  'cart'." Counts in announcements follow the numerals rule.
- Empty-state appearance is announced by the result count reaching
  zero plus the empty heading entering the accessibility tree; focus
  is not moved into the empty state uninvited.

### 13.4 Arrow-key behaviour

- Chip rows and jump rail: Left/Right (inline direction, RTL-aware)
  move within the row, Home/End to first/last, selection follows
  focus for group chips and rail (they are navigation), Space/Enter
  toggles for status chips (they are filters; selection does not
  follow focus, so arrowing across them does not churn the grid).
- Card grid: when focus is on a card link, Arrow keys move to the
  geometrically adjacent card link (Right/Left inline, Down/Up to
  the same column in the next/previous row), Home/End to first/last
  card in the group section, PageDown/PageUp to the first card of
  the next/previous group section. Movement is focus-only; Enter
  follows the link. Arrow movement never wraps from last to first.
  In list view, Up/Down move between rows; Left/Right do nothing.
  This is an enhancement layered on full tabbability (section 13.1),
  implemented with a roving focus index that does not remove any
  card from the tab order.
- Escape: in search, clears then blurs (section 8.3); on a card
  with a mounted preview, hides the preview and keeps focus on the
  card link; elsewhere, no-op. Escape never clears filters from
  outside the search field — a stray keypress must not destroy a
  composed filter state.

### 13.5 Pointer and touch

- Every interactive target is at least 44x44px (spacing-layout.md
  touch floor): chips, toggle buttons, clear button, preview
  buttons, rail entries, remove chips. The card link target is the
  whole card. Status chips are non-interactive and exempt by
  construction (24px tall, no pointer handler, no hover style that
  implies clickability).
- No hover-only content, no long-press actions, no swipe gestures on
  the index. The chip row's inline scroll is native overflow with
  visible fade affordance, not a gesture trap.

## 14. Dark mode, forced colours, reduced motion

### 14.1 Dark mode

- The index consumes semantic tokens only; dark values come from
  colour-dark-cvd.md, including the elevation-by-lightness ladder:
  card ground `--bz-surface-raised`, stage `--bz-surface-muted`,
  toolbar `--bz-surface`, page `--bz-bg`. Shadow tokens carry their
  dark values from radius-shadow-elevation.md; in dark mode the 1px
  `--bz-border` does the separation work and shadows recede, per
  that spec's separation matrix.
- Schematics recolour through tokens with no dark-specific asset
  (section 7.2). Status chips use the tint/text token pairs, whose
  dark values are canonical; the proposed chip's dashed border uses
  `--bz-border-strong` in both modes.
- Live previews mount inside the stage and inherit the shell theme
  exactly as a consumer page would set it; the index adds no
  preview-only theme override. A component that looks wrong in dark
  mode on its card looks wrong everywhere, and the card must not
  hide that.
- Theme follows the shell three-state Light/Dark/System toggle
  (colour-dark-cvd.md). The index stores no theme state of its own.

### 14.2 Forced colours

Per focus-forced-colors.md closed system-colour vocabulary:

| Element | Forced-colours mapping |
| --- | --- |
| Page, toolbar, card, stage grounds | Canvas |
| Text, tag line, group label | CanvasText |
| Card border, stage frame, dividers | CanvasText 1px (border forced visible) |
| Proposed dashed frame | CanvasText 1px dashed (dash survives; it is a shape cue) |
| Status chips | Canvas ground, CanvasText ink and border; word and icon carry the status |
| Selected group/status chip | Highlight ground, HighlightText ink, plus check icon where the chip construction provides it |
| Focus ring | Highlight outer band per focus-forced-colors.md |
| Search highlight (`mark`) | Highlight / HighlightText |
| Schematic strokes | CanvasText; fills Canvas (silhouette by stroke alone) |
| Links | LinkText for the name text inside the card link |
| Disabled sort during search | GrayText |

- `forced-color-adjust: none` is banned on the index with no
  allowlist entries: nothing here is a colour swatch whose literal
  colour is the information.
- Elevation and shadow disappear in forced colours; borders replace
  them everywhere, including hover (hover adds a 2px border, since
  shadow and translate alone would be invisible or motion-only
  cues).

### 14.3 Reduced motion

- Under `prefers-reduced-motion: reduce` or the shell motion toggle
  set to Reduce (motion.md System/Reduce contract), all index
  transitions collapse to `--bz-duration-0`: card hover lift and
  shadow fade, chip selection, empty-state entrance, preview mount
  cross-fade, and smooth scrolling for rail/chip anchor jumps
  (instant jump instead). End states are identical; nothing is
  revealed only by animation.
- The schematic never animates in any mode. A grid of 72 gently
  pulsing wireframes is motion sickness as a design language.
- Live previews respect the same setting inside the component, via
  the shell attribute contract from motion.md; the index passes the
  setting through and does not re-decide it.

## 15. Bangla, numerals, and RTL

### 15.1 Bangla mode

- Language follows the shell English/Bangla toggle. In Bangla mode:
  group labels, card names (`nameBn`), purposes (`purposeBn`),
  status words, toolbar labels, count lines, empty-state copy, and
  footer disclosure render in Bangla. Tag names stay Latin mono
  (they are code identifiers), wrapped in bidi isolation.
- Typography follows typography.md: Bangla faces structurally
  appended, Bangla line-heights, no letter-spacing, no uppercase
  transforms on Bangla text, weight scale per that spec. Card
  purpose reserves two Bangla line-heights in Bangla mode so rows
  stay aligned across the language switch.
- Search works in both languages in both modes (section 8.1):
  switching UI language never makes half the catalogue unfindable.
- Strings are whole templates with named placeholders, no fragment
  concatenation (research i18n directive). Every template in
  section 17 has a Bangla counterpart reviewed as a sentence, not
  assembled from parts.

### 15.2 RTL test mode

- The shell RTL toggle sets `dir="rtl"` on the document for testing
  (research: RTL readiness is a contract, not a shipped locale).
  The index uses logical properties exclusively: inline-start/end
  for rail position, chip row direction, card footer order, stage
  caption, and focus-ring offsets. Physical left/right in index CSS
  is a CI grep failure outside the documented allowlist.
- Icon flip registry applies: directional icons flip (chevrons in
  the rail if any, arrow affordances); `search`, `check`, `close`,
  `play`, `grid-view`, and `list` do not flip.
- Arrow-key movement follows inline direction (section 13.4); the
  grid's visual order mirrors, and keyboard geometry is computed
  from rendered positions, not assumed LTR indices.
- Tag names, attribute names, and event names are LTR isolates
  (`bdi` or unicode-bidi isolate) inside RTL text, so
  `bz-otp-complete` never renders scrambled.

### 15.3 Numerals

- Prose counts (headline, chips, result count, group counts) follow
  the shell numerals toggle; default Bengali digits for prose in
  Bangla mode, Latin in English mode (typography.md ratification).
- Dates in the `recent` sort are prose dates and follow the same
  rule. Tag names and any code-like text are always Latin.
- The index shows no prices, so the price-numeral rule (Latin,
  lakh grouping, taka prefix) has no surface here; live previews
  obey it inside the component.

## 16. Performance budget (index route)

Phase 1 budget: shell plus index at most 60KB gzip; detail route at
most 35KB; dynamic import per component. The index's allocation:

| Payload | Budget (gzip) |
| --- | --- |
| Shell (chrome, toggles, router) | owned by shell seat; index assumes at most 22KB |
| Index route code (render, search, filter, keyboard) | at most 14KB |
| Index CSS | at most 8KB |
| Manifest data for the full catalogue | at most 24KB |
| Schematic sprite | at most 12KB |
| Component files on index load | 0 bytes (section 7.4) |
| Total shell plus index | at most 60KB, hard |

- If the manifest outgrows 24KB as the catalogue grows, the
  attributes/events arrays are the first thing split into a
  lazily loaded search-index chunk (loaded on first search focus,
  before first keystroke matters), because they are the bulk and
  are only needed for search. Card rendering fields never split.
- Rendering: 72 cards is one innerHTML-class render from the
  manifest, not 72 framework components. Filter changes re-render
  the card area in one pass; acceptance A9 budgets the repaint.
  `content-visibility: auto` with a reserved intrinsic size equal
  to the card height is permitted for below-fold group sections,
  provided find-in-page and anchor jumps still land correctly —
  verified in acceptance A12, and removed if either breaks.
- No web font, no image, no external request. The only network
  activity the index can cause is same-origin chunk imports the
  visitor explicitly requested (live preview, detail prefetch under
  section 7.4, manifest split chunk on search focus).

## 17. Copy templates

English source templates; Bangla counterparts are whole-sentence
translations stored beside them. Placeholders in braces.

| Key | Template |
| --- | --- |
| heading | Components |
| lede | Every BazaarUI component in one catalogue. Shipped components can be imported today; proposed components are design specifications with no file yet. |
| count-line | {shipped} shipped components · {proposed} proposed designs · {groups} groups |
| count-new | {new} shipped in the last 14 days. |
| search-label | Search components |
| search-placeholder | Name, tag, attribute, event, or keyword |
| result-count-filtered | Showing {n} of {catalogue} catalogued |
| result-count-default | {catalogue} catalogued |
| group-count | {shipped} shipped · {proposed} proposed |
| status-shipped | Shipped |
| status-new | New |
| status-proposed | Proposed |
| proposed-line | Design spec only — no file yet |
| preview-button | Live preview |
| preview-hide | Hide preview |
| preview-caption | Live component, demo data — open the component page to interact. |
| preview-error | Live preview could not load. The component page may still work. |
| preview-detail-only | Live demo on the component page |
| empty-query | No components match “{query}”. |
| empty-status | No components in the selected statuses. |
| empty-group-status | Nothing in {group} matches the selected statuses. |
| empty-suggestion | Did you mean {name}? |
| clear-all | Clear search and filters |
| clear-search | Clear search only |
| footer-disclosure | Previews use fictional demo data. Proposed components are design specifications; no file exists yet. |
| no-js-note | Search and filters need JavaScript. The full catalogue is listed below. |

Bangla templates (reviewed sentences, same placeholders):

| Key | Template |
| --- | --- |
| heading | কম্পোনেন্ট |
| count-line | {shipped}টি প্রকাশিত কম্পোনেন্ট · {proposed}টি প্রস্তাবিত নকশা · {groups}টি গ্রুপ |
| search-label | কম্পোনেন্ট খুঁজুন |
| status-shipped | প্রকাশিত |
| status-new | নতুন |
| status-proposed | প্রস্তাবিত |
| proposed-line | শুধু নকশার বিবরণ — এখনো কোনো ফাইল নেই |
| clear-all | খোঁজ ও ফিল্টার মুছুন |
| footer-disclosure | প্রিভিউতে কাল্পনিক ডেমো ডেটা ব্যবহার করা হয়েছে। প্রস্তাবিত কম্পোনেন্টগুলো নকশার বিবরণ মাত্র; এখনো কোনো ফাইল নেই। |

Remaining Bangla templates are owed by the applier with speaker
review, tracked as a ratification item (section 20, R3); the index
does not ship Bangla mode with English fallback strings silently
mixed in — missing Bangla templates fail the catalog-completeness
CI check from the research i18n directive.

## 18. Measurable acceptance checks

Phase 3 proves each check in CI (Playwright against the built
showcase, plus validator rules). "Verified" means the check ran
green on the exact commit; anything else is reported unverified.

- A1 Catalogue completeness: rendered card count equals manifest
  entry count; every tag appears exactly once; group sections equal
  the nine keys in order.
- A2 Status truth: for every card, displayed status equals the
  derivation in section 5.1 computed from manifest plus file
  listing; a fixture with a `since` date 13 days ago renders New,
  15 days ago renders Shipped.
- A3 Count honesty: headline, chip, group, and result counts equal
  independently computed values in at least six filter states
  (default, one group, proposed only, new only, query match, query
  no-match); grep finds no literal shipped count in showcase source
  outside the manifest.
- A4 Proposed integrity: no proposed card offers a live-preview
  button, an import snippet, or a copy control; every proposed card
  shows the dashed frame, Proposed chip, and spec-only line; its
  link resolves to a spec-mode detail page stating no file exists.
- A5 Search correctness: fixture queries find expected cards by
  name, by tag with and without prefix, by attribute name, by event
  name, by Bangla keyword, and by Banglish keyword; multi-word AND
  narrows; ranking tier order holds on a fixture set; clearing
  restores group sections.
- A6 Filter composition: group, status, and query compose with AND;
  new cards match both New and Shipped chips; all-status-off yields
  the empty state with the status template; zero-count group chip
  remains selectable and yields its empty template.
- A7 Empty state: each of the three heading templates renders in
  its condition; constraint summary lists exactly the active
  constraints; suggestion appears for a one-edit typo fixture and
  replaces the query; Clear all restores defaults and announces the
  count.
- A8 URL state: each parameter round-trips through reload and
  back/forward; unknown values fall back without error; keystrokes
  create no history entries; filter changes create exactly one.
- A9 Search latency: keystroke to repainted results at most 16ms
  median over 20 keystrokes on the low-end profile (throttled CPU,
  full 72-entry manifest).
- A10 Payload: shell plus index at most 60KB gzip measured from the
  build; zero component-file requests during index load, scroll to
  bottom, search, and filter operations (network log asserted).
- A11 Live preview budget: mounting previews one by one never
  exceeds 2 concurrent imports or 6 mounted; the seventh mount
  unmounts the least recent; mounted preview is inert (no tab stop,
  no click effect); caption visible while mounted; import failure
  fixture shows the error line and Retry; grid scroll holds 60fps
  with 6 mounted on the low-end profile, or the cap is lowered with
  the measurement recorded.
- A12 Layout: no horizontal scroll at 320, 360, 390, 768, 1024,
  1440 widths in grid and list views; card columns follow
  section 6.2; purpose two-line reservation keeps row baselines
  aligned with mixed purpose lengths; anchor jump to the last group
  lands with the heading fully below the sticky toolbar.
- A13 Keyboard: full tab walk reaches search, chips, sort, view,
  rail, and every card link and preview button in order; arrow keys
  move within chip rows, rail, and grid per section 13.4 including
  RTL mode; `/` focuses search from body focus and does nothing
  inside a text field; Escape behaviours per section 13.4; focus is
  never dropped to body by filtering; focus ring visible on every
  stop in light, dark, and forced-colours emulation.
- A14 Zoom and text scaling: at 200% and 400% zoom (320px
  equivalent), no clipped card text, no overlapping controls, all
  targets still at least 44px, counts and chips wrap without
  truncation of status words.
- A15 Dark and forced colours: screenshot matrix light/dark at
  mobile and desktop widths; forced-colours emulation shows borders,
  dashed proposed frame, selected chip state, focus ring, and
  schematic silhouettes; zero `forced-color-adjust: none` in index
  CSS (grep).
- A16 Reduced motion: with reduce emulated, hover produces no
  transform, anchor jumps are instant, preview mount has no
  cross-fade; end states pixel-equal to motion-allowed end states.
- A17 Bangla and RTL: Bangla mode renders Bangla names, purposes,
  group labels, status words, and count line with Bengali digits;
  tag names remain Latin isolates; RTL test mode mirrors rail, chip
  row, and card footer with no physical-property violations (grep)
  and arrow keys follow inline direction.
- A18 No-JS and failure: with JavaScript disabled, the full
  catalogue list renders with correct generated counts and the
  no-JS note; with the manifest chunk blocked, the alert and Retry
  render and the toolbar is disabled with explanation; console
  errors zero in all above runs.
- A19 Accessibility audit: automated axe run with zero critical or
  serious violations on default, filtered, empty, and preview-
  mounted states; heading order valid; every control has an
  accessible name; result-count announcements fire per section 13.3
  throttling (asserted via live-region text changes).
- A20 Honesty greps: zero emoji in index source, manifest strings,
  and rendered DOM (validator emoji scan); zero external URLs in
  index payload; no price, rating, or deadline numeral rendered by
  the index outside a mounted live preview's caption-disclosed demo
  data.

## 19. What this spec deliberately does not do

- No "popular", "featured", or editor's-pick ordering. The library
  has no usage data; inventing a popularity rank would be a claim
  without a measurement.
- No per-component download size on the card in v1. Size is a real
  fact worth showing, but only from build-measured gzip numbers in
  the manifest, which do not exist yet. When the build emits them,
  the tag line gains a size suffix by amendment to this spec, not by
  applier improvisation.
- No install/copy snippet on the card. Copying belongs on the detail
  page beside the API it configures; a card-level copy button for a
  proposed component would be a lie and for a shipped one a
  context-free fragment.
- No favourites, bookmarks, or recently-viewed rail. The index is a
  catalogue, not an account surface; the showcase has no accounts.

## 20. Conflicts, side taken, and ratifications owed

C1. Current page loads all 32 component files and renders all demos
on one page vs. Phase 1 budget (shell plus index at most 60KB gzip,
dynamic import per component). Side taken: Phase 1. Static
schematics, opt-in live preview, zero component imports on load
(section 7). The current page's behaviour is treated as the defect,
not the baseline.

C2. Current five categories vs. Phase 1 taxonomy directive (split
Cart and Checkout; add Forms and Verification and Trust). Side
taken: Phase 1, extended to nine groups with Orders split out of
Feedback (section 4.1). The five-category registry is superseded;
the manifest migration renames categories to group keys in the same
commit that lands the index, with no dual taxonomy period.

C3. Live mini previews (the current page's model, and the obvious
reading of "showcase") vs. budget and demo-honesty. Side taken:
static schematic default, live on request, inert, capped
(section 7). If audit seat 97 judges that shipped cards must show
live previews by default, it must also raise the 60KB budget in
writing and accept the timer/overlay exclusions in section 7.3;
the two positions cannot both hold silently.

C4. Notification family split across Orders (centre) and Feedback
(list, item) vs. family co-location. Side taken: split, because the
centre is an order-notice surface and the primitives are a feedback
pattern (section 4.2). Audit seat 97 ratifies or reunites; either
way counts move by formula, not by hand.

C5. `bz-price-summary` primary group Cart vs. Checkout. Side taken:
Cart, cross-linked from checkout (section 4.2). Audit seat 97 may
move it; it appears exactly once under either ruling.

C6. Wishlist item/list in Product detail vs. Trust and engagement.
Side taken: Product detail, following the wishlist spec's binding
to the product-card toggle (section 4.2). Consequence accepted:
Trust and engagement launches with zero shipped and says so.

C7. Status chip construction vs. badges-chips.md chip geometry: the
24px non-interactive status chip here vs. the 44px interactive chip
law there. Side taken: badges-chips.md itself exempts
non-interactive status chips from the 44px pill rule (spacing-
layout.md records the same exception); this spec relies on that
exemption and keeps the chip non-interactive so the exemption
holds. Seat 85 confirms the exemption reading during token/manifest
reconciliation.

C8. Focus-inner token naming drift across batch specs (recorded in
design-integration.md batch 3). Side taken: canonical colour token
names win; this spec uses `--bz-focus-inner` and `--bz-focus-ring`
as named in colour-light.md. Seat 85 owns final reconciliation.

C9. Icon keys referenced here (`search`, `close`, `check`, `play`,
`grid-view`, `list`) vs. the provisional registry. Side taken:
delivered keys only; `grid-view` is distinct from `categories` per
ruling R2, and `close` is canonical over the removed `x` alias.
If the manifest reconciliation renames any of these, this spec's
references update in the same commit. Seat 85 / audit seat 97 own
the registry count and the unowned `settings` and `more-vertical`
gaps, neither of which this spec uses.

C10. Search ranking dissolving group sections vs. grouped browsing.
Side taken: ranking wins while a query is active; groups return on
clear (section 8.2). Audit seat 97 may ratify; the alternative
(ranked within groups) buries the best match under group order and
is rejected here with reasons stated.

Ratifications owed:

- R1 (seat 85): manifest schema field names in section 3 against
  the token/manifest reconciliation, including the search-index
  split chunk threshold in section 16 and the schematic key set in
  section 7.2 entering the manifest grammar.
- R2 (audit seat 97): nine-group taxonomy and the C4/C5/C6
  placements; the conditional status of `bz-variant-selector` and
  its removal path if the scope audit rejects it.
- R3 (audit seat 97, with Bangla speaker review): remaining Bangla
  copy templates in section 17 and Bangla group labels in
  section 4.1, before Bangla mode ships.
- R4 (seat 85): status-chip token pairs against the final semantic
  token count inside the cap of 52; if tint/text pairs are
  consolidated, section 5.2 updates to the surviving names.
- R5 (audit seat 97): live-preview mounted cap of 6 and concurrent
  import cap of 2, confirmed or lowered against the A11 low-end
  measurement during Phase 3.

End of specification.
