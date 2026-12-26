# BazaarUI

Single-file Web Components for ecommerce marketplaces. Copy one file,
drop one tag, ship.

Live showcase: [https://turjaun985123.github.io/bazaar-ui/](https://turjaun985123.github.io/bazaar-ui/)

CI runs: [github.com/turjaun985123/bazaar-ui/actions/workflows/ci.yml](https://github.com/turjaun985123/bazaar-ui/actions/workflows/ci.yml)

Pages deploys: [github.com/turjaun985123/bazaar-ui/actions/workflows/pages.yml](https://github.com/turjaun985123/bazaar-ui/actions/workflows/pages.yml)

## What BazaarUI is

BazaarUI is a component library for building ecommerce marketplace
interfaces: product cards, cart drawers, checkout forms, order
tracking, and the surfaces around them. Each component is a standard
Web Component in a single self-contained JavaScript file, themed
through CSS custom properties, with prices in taka (BDT) by default.

There is no package to install, no build step, and no framework
lock-in. A component works in a plain HTML page and inside any
framework that renders HTML. No framework is named here because no
framework fixture runs in CI; the claim stops at standard custom
elements, shadow DOM, and ES modules.

It is not a framework, a storefront theme, or a hosted service.
There is no account and no package to install.

Status, stated plainly: released as `v0.2.0` on 2026-12-26; see
`CHANGELOG.md` and the GitHub release of the same name. The package
version in `package.json` is `0.2.0` and the package stays private:
there is still no package to install, and the copy-a-file model
above is the distribution model. This README shows no version claim
beyond that sentence.

## Quick start

There is nothing to install. Pick a component, copy its file into
your project, and use its tag.

1. Copy the component file, for example `components/product-card.js`.
2. Load it with one module script tag.
3. Use the element, and listen for its events.

```html
<script type="module" src="components/product-card.js"></script>

<bz-product-card
  product-id="demo-p01"
  name="Cotton T-shirt"
  href="/products/demo-p01"
  seller-name="Dhaka Store"
  art="prod-fashion"
  price-poisha="124900"
  reference-price-poisha="159900"
  reference-kind="lowest-30d"
  rating-average="4.6"
  rating-count="1284"
  stock-state="in-stock"
  stock-count="24"
  wishlist
></bz-product-card>

<script>
  document.addEventListener('bz-cart-add', (event) => {
    // event.detail carries identity first; see the API reference.
    updateCart(event.detail);
  });
</script>
```

The product, price, rating, and seller in this example are fictional
demo data, taken from the canonical example in
`manifest/components/product-card.json`. Money is integer poisha:
`price-poisha="124900"` is 1,249 taka. The reference price carries
its kind, `reference-kind="lowest-30d"`, because a percent or save
figure may derive only from a lowest-price-in-prior-30-days
reference. The percent is derived by the component; it is never
passed as an attribute.

That is the whole integration. Load as many or as few components as
the page needs. Each file registers its element once behind a
duplicate-registration guard, so including a file twice is harmless.
Structured data (lists, options, steps) is passed as a property or
as JSON in the attribute the manifest declares for it; the API
reference below names every attribute, and each component manifest
in `manifest/components/` carries its types, defaults, and example.

## Components

43 component files in 10 manifest groups,
plus 29 proposed components with no file. All 43 tags have an
authored manifest entry.
The showcase index and detail pages are generated from the same
manifest, so this table and the showcase cannot disagree about the
catalogue without a manifest change showing in both.

### Navigation and layout

| Tag | File | Status | Purpose |
| --- | --- | --- | --- |
| `bz-market-header` | `components/market-header.js` | shipped | Sticky marketplace chrome with logo, location, search slot, wishlist, notifications, account and cart actions under one badge grammar. |
| `bz-category-menu` | `components/category-menu.js` | shipped | Header category mega-menu: disclosure navigation with a category column and child links, or a modal accordion sheet on narrow containers. |
| `bz-category-rail` | `components/category-rail.js` | shipped | Category destinations or a single-select category filter in tile, chip, list, or eight design-variant forms. |
| `bz-breadcrumb-trail` | `components/breadcrumb-trail.js` | shipped | Shows the shopper where the current page sits in the catalogue hierarchy. |
| `bz-mobile-bottom-nav` | `components/mobile-bottom-nav.js` | shipped | Keeps the five main destinations one thumb tap away on mobile, labels always visible. |
| `bz-market-footer` | `components/market-footer.js` | shipped | Shows who the shop is, what exactly is promised, how to pay, and which policies govern, only from complete host data. |

### Discovery and listing

| Tag | File | Status | Purpose |
| --- | --- | --- | --- |
| `bz-search-bar` | `components/search-bar.js` | shipped | Search combobox with grouped recent, host-supplied, live and sponsored suggestions under one APG pattern. |
| `bz-filter-panel` | `components/filter-panel.js` | shipped | Facet filters as an inline sidebar or a draft-and-apply sheet, one engine. |
| `bz-filter-chips` | `components/filter-chips.js` | shipped | Applied-filter chips derived from the panel's schema and applied value. |
| `bz-sort-select` | `components/sort-select.js` | shipped | Chooses the order of a result set from a closed sort vocabulary, with every label naming the actual sort key. |
| `bz-results-toolbar` | `components/results-toolbar.js` | shipped | Shows the exact scoped result count, the mobile filter trigger and the sort slot, with sponsored and stale disclosure. |
| `bz-pagination-bar` | `components/pagination-bar.js` | shipped | Moves through a paginated result set by numbered page, with the page reproducible from the URL. |
| `bz-load-more` | `components/load-more.js` | shipped | Appends the next numbered page of a result set from one explicit button, with exact shown-of-total counts only when the host knows them. |
| `bz-flash-sale-countdown` | `components/flash-sale-countdown.js` | shipped | Shows the exact time remaining to a real, fixed campaign deadline, always with the absolute end in text. |
| `bz-promo-banner` | `components/promo-banner.js` | shipped | Shows one campaign claim only from complete structured fields, with inseparable disclosure and the absolute end. |

### Product detail

| Tag | File | Status | Purpose |
| --- | --- | --- | --- |
| `bz-product-card` | `components/product-card.js` | shipped | One product offer with honest price, rating, stock and sponsored disclosure. |
| `bz-price-tag` | `components/price-tag.js` | shipped | The one price grammar: integer poisha, lakh grouping, gated reference claims. |
| `bz-rating-stars` | `components/rating-stars.js` | shipped | Honest rating display, controlled rating input, and verified-delivery review summary from one five-count distribution. |
| `bz-stock-status` | `components/stock-status.js` | shipped | The one honest stock statement: exact count or silence. |
| `bz-variant-picker` | `components/variant-picker.js` | shipped | One variant axis as honest radio chips with named states. |
| `bz-quantity-stepper` | `components/quantity-stepper.js` | shipped | Controlled integer quantity control with honest bounds and binding limit reasons. |
| `bz-seller-card` | `components/seller-card.js` | shipped | Seller identity with the five defined metrics, fractions and claim-gated trust disclosure. |
| `bz-review-card` | `components/review-card.js` | shipped | One buyer review as evidence: disclosure before persuasion, tier stated on every card, controlled helpful votes. |
| `bz-qa-item` | `components/qa-item.js` | shipped | One question with every host-supplied answer, source-labelled before the answer text is read. |
| `bz-sticky-buy-bar` | `components/sticky-buy-bar.js` | shipped | Product price with basis and the 56px buy commit at the bottom edge. |
| `bz-image-gallery` | `components/image-gallery.js` | shipped | Product media browsing with structural source, editing and AI disclosure. |

### Cart

| Tag | File | Status | Purpose |
| --- | --- | --- | --- |
| `bz-cart-line-item` | `components/cart-line-item.js` | shipped | One cart line with honest price, stock, quantity and recovery states. |
| `bz-cart-drawer` | `components/cart-drawer.js` | shipped | Modal cart review with per-parcel subtotals and an amount-in-label checkout action. |
| `bz-coupon-box` | `components/coupon-box.js` | shipped | Shows applied and usable vouchers and accepts a typed coupon code at checkout. |
| `bz-price-summary` | `components/price-summary.js` | shipped | The money ledger: per-parcel delivery, realised discounts, fees, tax, total and the COD split, reconciled to the poisha. |

### Checkout and payment

| Tag | File | Status | Purpose |
| --- | --- | --- | --- |
| `bz-checkout-section` | `components/checkout-section.js` | shipped | One progressive checkout section that states truthfully whether it is done. |
| `bz-delivery-options` | `components/delivery-options.js` | shipped | Chooses how one parcel travels, its zone fee, arrival date, and COD state. |
| `bz-payment-picker` | `components/payment-picker.js` | shipped | Chooses how money leaves the buyer, with fee, total, split timing and next step on every card before handoff. |

### Forms and verification

| Tag | File | Status | Purpose |
| --- | --- | --- | --- |
| `bz-address-form` | `components/address-form.js` | shipped | Collects one Bangladesh delivery address the rider can actually find. |
| `bz-phone-field` | `components/phone-field.js` | shipped | Purpose-aware Bangladeshi phone entry with canonical E.164 commit. |
| `bz-otp-input` | `components/otp-input.js` | shipped | Risk-based one-time-code entry for closed purposes only. |
| `bz-error-summary` | `components/error-summary.js` | shipped | Focusable index of everything blocking submission: one identical-wording link per field error plus one labelled line per section error. |

### Orders, delivery and returns

| Tag | File | Status | Purpose |
| --- | --- | --- | --- |
| `bz-order-lookup` | `components/order-lookup.js` | shipped | Guest lookup by order number plus checkout mobile, enumeration-proof generic failure. |
| `bz-order-timeline` | `components/order-timeline.js` | shipped | One parcel journey: exception-first spine, absolute times, ETA provenance, COD due hero. |

### Feedback and state

| Tag | File | Status | Purpose |
| --- | --- | --- | --- |
| `bz-toast-stack` | `components/toast-stack.js` | shipped | Transient echo of the buyer's own completed action, or a fixed 10-second undo window; never an error surface, money record or inbox. |
| `bz-skeleton-card` | `components/skeleton-card.js` | shipped | Box-for-box loading placeholder for predictable layouts, silent and non-interactive, that never previews data. |
| `bz-empty-state` | `components/empty-state.js` | shipped | Renders confirmed emptiness for 11 kinds and 6 reasons, or the honest unknown/error state when emptiness is unconfirmed. |

### Seller and admin

| Tag | File | Status | Purpose |
| --- | --- | --- | --- |

| `bz-seller-stat-cards` | `components/seller-stat-cards.js` | shipped | Seller dashboard metric cards with exact host values, signed deltas with their period, and trend lines from host points. |

### Trust and engagement

No shipped component in this group yet. Proposed entries for the
group are listed under Proposed components below.

### Proposed components

Proposed components are designed but not shipped. They have no file
to copy, no import snippet, and no live demo. Their records live in
`manifest/proposed.json`; naming one here is a statement about the
record, not a delivery date.

```text
bz-campaign-slot bz-compare-tray bz-compare-table bz-review-summary bz-media-viewer bz-wishlist-item
bz-wishlist-list bz-free-delivery-progress bz-voucher-card bz-voucher-wallet bz-sticky-place-order-bar bz-delivery-slot-picker
bz-address-book bz-verification-panel bz-newsletter-signup bz-push-optin bz-order-status-header bz-return-terms
bz-return-flow bz-refund-summary bz-notification-centre bz-notification-list bz-notification-item bz-spinner
bz-progress bz-loading-region bz-alert bz-trust-badge bz-assurance-list
```

## API reference

This section is generated from `manifest/components/*.json`.
It names 2343 declared attributes and 140 declared
events across 43 tags. Attribute types, defaults with their kinds,
enum values, property mirrors, string keys, states, presets, and
the canonical example for each component live in its manifest file;
this index exists so every declared name is visible in one place
and a rename cannot strand a typed name in prose.

Conventions that hold across the library:

- Identity first. Event payloads carry the entity id before any
  value, and payloads carry no localised strings and no display
  names as identity.
- Controlled state. Selection, open state, counts, and votes are
  host-owned. A component emits a cancelable intent event where
  its manifest marks one, and the host echoes the new value.
- Money is integer poisha. Money attributes, properties, JSON
  fields, and event detail keys carry a `-poisha` or `Poisha`
  suffix. Absent money renders as unavailable or pending, never
  as zero.
- No data defaults. Absent or invalid data renders the empty,
  unavailable, or degraded state the manifest declares. Only
  presentational and mechanical defaults exist.
- Named slots only. A component with no slot list in its entry
  below exposes no slot.
- Icon-typed attributes take closed-registry icon keys, never
  emoji, text glyphs, or raw SVG. An unknown key renders the
  generic fallback for its family.

### API: Navigation and layout

#### `bz-market-header`

File `components/market-header.js`, manifest `manifest/components/market-header.json`.
39 attributes, 4 events.

Attributes:

```text
kind variant mode compact-state value open-panel brand-name home-href wishlist-label cart-label notifications-label
category-label help-label account-label account-name account-state location-label location-state location-required wishlist-href cart-href
notifications-href account-href location-href help-href cart-count wishlist-count notifications-count wishlist-dot notifications-dot
account-dot disabled loading error error-dismissible theme motion locale numerals
```

Events (detail keys in payload order; flags as declared):

- `bz-header-select` (cancelable): id href
- `bz-header-panel-change` (cancelable): panel previousPanel reason
- `bz-header-compact-change`: compact previousCompact reason
- `bz-header-error-dismiss` (cancelable)

Slots:

```text
logo
logo-compact
search
utility
category-links
category-panel
account-panel
notifications-panel
location-panel
step
```

Shadow parts:

```text
bar
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract. Search, category links and utility content stay
host-slotted; variant rules frame those slots and restyle the
header chrome, badges and category row.

```html
<bz-market-header variant="loud-bazaar" brand-name="BazaarUI"
  home-href="/" location-label="Dhaka" location-state="set"
  wishlist-label="Wishlist" wishlist-count="3"
  account-state="guest" account-label="Sign in"
  cart-label="Cart" cart-count="2"
  category-label="All categories">
  <bz-search-bar slot="search" kind="header"></bz-search-bar>
</bz-market-header>
```

#### `bz-category-menu`

File `components/category-menu.js`, manifest `manifest/components/category-menu.json`.
30 attributes, 2 events.

Attributes:

```text
label value open presentation heading-level density skeleton-count disabled disabled-reason loading
error locale numerals motion variant theme panel-landmark items label-categories
label-all-in-category label-current label-unavailable label-unavailable-reason label-count
label-close label-loading label-error-heading label-error-body label-retry label-empty
```

Events (detail keys in payload order; flags as declared):

- `bz-category-menu-toggle` (cancelable): open previousOpen origin
- `bz-category-retry`: origin

Slots:

```text
panel-aside
action
```

Methods:

```text
show
hide
toggle
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-category-menu variant="loud-bazaar" presentation="inline" label="All categories"></bz-category-menu>
```

#### `bz-category-rail`

File `components/category-rail.js`, manifest `manifest/components/category-rail.json`.
21 attributes, 2 events.

Attributes:

```text
variant layout mode value label heading heading-level view-all-href view-all-label arrows density
skeleton-count disabled disabled-reason loading error locale motion theme numerals items
```

Events (detail keys in payload order; flags as declared):

- `bz-category-select`: id previousValue
- `bz-category-retry`: origin

Slots:

```text
action
```

Design variants: `variant` also accepts these eight design
identities, each using tile presentation:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

The presentation values `tile`, `chip` and `list` keep their
existing designs; absent or unknown values render tile. Every
variant keeps the same attributes, events and slots contract.
A category discount badge renders only in `deal-machine`, and
only when the item carries both `discountPercent` and its
`discountAsOf` date.

```html
<bz-category-rail variant="loud-bazaar" heading="Shop by category"
  view-all-href="/categories" view-all-label="See all"
  value="electronics"></bz-category-rail>
<script type="module">
  document.querySelector('bz-category-rail').items = [
    { id: 'electronics', label: 'Electronics',
      iconKey: 'cat-electronics', href: '/categories/electronics',
      count: 12400, discountPercent: 38,
      discountAsOf: '2026-12-24' },
  ];
</script>
```

#### `bz-breadcrumb-trail`

File `components/breadcrumb-trail.js`, manifest `manifest/components/breadcrumb-trail.json`.
11 attributes, 3 events.

Attributes:

```text
items label loading error retryable overflow-expanded locale numerals variant theme motion
```

Events (detail keys in payload order; flags as declared):

- `bz-breadcrumb-select`: id
- `bz-breadcrumb-overflow-change`: value previousValue hiddenCount hiddenIds
- `bz-breadcrumb-retry`

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-breadcrumb-trail variant="loud-bazaar" items="[{"id":"home","label":"Home","href":"/","icon":"home"},{"id":"electronics","label":"Electronics","href":"/electronics"},{"id":"audio","label":"Audio","href":"/electronics/audio"},{"id":"headphones","label":"Wireless Headphones","current":true}]"></bz-breadcrumb-trail>
```

#### `bz-mobile-bottom-nav`

File `components/mobile-bottom-nav.js`, manifest `manifest/components/mobile-bottom-nav.json`.
16 attributes, 1 events.

Attributes:

```text
items value label mode suppressed keyboard-open hide-on-scroll disabled loading error error-label
locale numerals variant theme motion
```

Events (detail keys in payload order; flags as declared):

- `bz-nav-select` (cancelable): id href previousId

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-mobile-bottom-nav variant="loud-bazaar" label="Primary navigation" value="cart"></bz-mobile-bottom-nav>
```

#### `bz-market-footer`

File `components/market-footer.js`, manifest `manifest/components/market-footer.json`.
25 attributes, 3 events.

Attributes:

```text
identity contact addresses claims columns payments legal apps social credentials copyright region-note tax-note
back-to-top error loading expanded-columns heading-level label locale numerals variant theme as-of motion
```

Events (detail keys in payload order; flags as declared):

- `bz-footer-link-activate` (cancelable): id region kind
- `bz-footer-column-toggle` (cancelable): columnId value previousValue
- `bz-footer-retry`

Slots:

```text
logo
newsletter
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-market-footer variant="loud-bazaar" identity="{"brandName":"Example Shop","legalName":"Example Ltd"}" claims="[{"id":"returns","kind":"returns","guarantor":"Example Shop","scope":"unused items","limit":"7 days","remedy":"refund to the payment method","policyLabel":"Returns policy","policyHref":"/returns","validUntil":"2027-12-31T23:59:00+06:00","asOf":"2026-12-24T12:00:00+06:00"}]" columns="[{"id":"help","kind":"help","title":"Help","links":[{"id":"track","label":"Track order","href":"/track"}]}]" payments="[{"id":"cod","kind":"cod","label":"Cash on delivery","scopeNote":"Dhaka city, no advance"}]"></bz-market-footer>
```

### API: Discovery and listing

#### `bz-search-bar`

File `components/search-bar.js`, manifest `manifest/components/search-bar.json`.
54 attributes, 9 events.

Attributes:

```text
kind label placeholder hint name disabled loading submit-pending error suggestions-error voice
camera voice-state camera-state voice-error camera-error min-query-length max-length autocomplete
locale numerals motion variant theme submit-label clear-label voice-label camera-label listbox-label
recent-heading-label
trending-heading-label
suggested-heading-label live-heading-label
category-heading-label shop-heading-label sponsored-heading-label sponsored-word-label
clear-history-label empty-submit-hint-label cleared-label loading-label still-searching-label
search-anyway-label no-suggestions-label search-for-label suggestions-available-one-label
suggestions-available-label suggestions-shown-label retry-label provider-error-label
provenance-label voice-listening-label voice-processing-label camera-processing-label
```

Events (detail keys in payload order; flags as declared):

- `bz-search-change` (never-log): value previousValue
- `bz-search-submit` (cancelable, never-log): itemId groupId query source
- `bz-search-suggestion-select` (cancelable, never-log): itemId groupId groupKind label query
- `bz-search-clear` (never-log): previousValue
- `bz-search-recent-clear` (cancelable)
- `bz-search-voice-request` (cancelable)
- `bz-search-camera-request` (cancelable)
- `bz-search-open-change`: open value previousValue source reason
- `bz-search-retry` (never-log): query

Slots:

```text
label
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-search-bar variant="loud-bazaar" kind="header" voice=""></bz-search-bar>
```

#### `bz-filter-panel`

File `components/filter-panel.js`, manifest `manifest/components/filter-panel.json`.
52 attributes, 5 events.

Attributes:

```text
presentation sheet-variant open facets value currency scope-id result-count result-count-state
result-count-seq disabled disabled-reason loading error heading-level locale numerals motion variant
theme label-heading label-sheet-title label-active-count label-close label-clear-all label-apply
label-apply-count label-apply-zero label-apply-pending label-count-unavailable label-show-more
label-show-less label-search-facet label-clear-search label-search-no-match label-option-count
label-group-selected label-price-min label-price-max label-price-bounds label-price-error-range
label-price-error-invalid label-loading label-empty label-error-heading label-error-body label-retry
label-discarded label-draft-cleared label-pending-apply label-pending-discard label-zero-reason
```

Events (detail keys in payload order; flags as declared):

- `bz-filter-change`: scopeId value previousValue source currency
- `bz-filter-draft-change`: scopeId draftValue value source seq
- `bz-filter-discard`: scopeId draftValue value reason
- `bz-filter-close` (cancelable): scopeId reason source
- `bz-filter-retry`: scopeId error

Slots:

```text
empty
error
```

Methods:

```text
openSheet
closeSheet
serializeFilters
parseFilters
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-filter-panel variant="loud-bazaar" presentation="inline"></bz-filter-panel>
```

#### `bz-filter-chips`

File `components/filter-chips.js`, manifest `manifest/components/filter-chips.json`.
22 attributes, 2 events.

Attributes:

```text
facets value currency scope-id clear-all reserve-space focus-fallback locale numerals motion variant
theme label-chips-region label-chip label-chip-remove label-chip-unknown label-chip-removed
label-clear-all label-cleared label-price-range label-price-from label-price-up-to
```

Events (detail keys in payload order; flags as declared):

- `bz-filter-remove`: scopeId groupId valueId value previousValue source
- `bz-filter-change`: scopeId value previousValue source currency

Shadow parts:

```text
region
list
chip
chip-check
chip-label
chip-remove
clear-all
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-filter-chips variant="loud-bazaar" clear-all=""></bz-filter-chips>
```

#### `bz-sort-select`

File `components/sort-select.js`, manifest `manifest/components/sort-select.json`.
27 attributes, 1 events.

Attributes:

```text
value options label hint-placement name required disabled disabled-reason loading error scope-id
unavailable-label disabled-option-label unavailable-reason-label error-label invalid-value-label
invalid-options-label fetch-failed-label loading-label required-label fallback-note-label locale
lang numerals variant theme motion
```

Events (detail keys in payload order; flags as declared):

- `bz-sort-change`: scopeId value previousValue origin

Methods:

```text
focus
checkValidity
reportValidity
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-sort-select variant="loud-bazaar" value="price-asc" options="[{"value": "relevance", "label": "Relevance", "description": "Best match for your search. Sponsored results may appear in this order and are labelled."}, {"value": "best-selling", "label": "Best selling, last 30 days", "description": "Units sold in the last 30 days. Paid placement is never counted as sales."}, {"value": "price-asc", "label": "Price: low to high", "description": "Item price only. Coupons and EMI are excluded.", "priceBasis": "item"}, {"value": "price-desc", "label": "Price: high to low", "description": "Item price only. Coupons and EMI are excluded.", "priceBasis": "item"}, {"value": "rating", "label": "Top rated, weighted", "description": "Weighted rating from verified delivered reviews, so one review cannot outrank a long history."}, {"value": "newest", "label": "Newest first", "description": "First published first. Edits and restocks do not change this order."}]"></bz-sort-select>
```

#### `bz-results-toolbar`

File `components/results-toolbar.js`, manifest `manifest/components/results-toolbar.json`.
38 attributes, 1 events.

Attributes:

```text
count count-state scope active-filter-count filter-trigger filter-expanded filter-disabled
filter-disabled-reason sponsored sponsored-count sponsored-scope stale scope-id toolbar-label
count-label count-one-label count-zero-label count-approx-label count-pending-label
count-unavailable-label filter-label filter-active-label filter-disabled-label sponsored-label
sponsored-one-label sponsored-curated-label sponsored-curated-one-label sponsored-unknown-label
sponsored-unknown-relevance-label sponsored-unknown-curated-label stale-label fallback-note-label
locale lang numerals variant theme motion
```

Events (detail keys in payload order; flags as declared):

- `bz-filter-open` (cancelable): scopeId origin activeFilterCount

Slots:

```text
sort
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-results-toolbar variant="loud-bazaar" count="1240" count-state="exact"></bz-results-toolbar>
```

#### `bz-pagination-bar`

File `components/pagination-bar.js`, manifest `manifest/components/pagination-bar.json`.
23 attributes, 1 events.

Attributes:

```text
page total-pages total-items page-size loaded-count has-next count-kind href-template label
previous-label next-label page-label range-label loading disabled error stale locale lang numerals
variant theme motion
```

Events (detail keys in payload order; flags as declared):

- `bz-page-change` (cancelable): page previousPage totalPages href

Slots:

```text
error-action
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-pagination-bar variant="loud-bazaar" page="3" total-pages="24"></bz-pagination-bar>
```

#### `bz-load-more`

File `components/load-more.js`, manifest `manifest/components/load-more.json`.
30 attributes, 1 events.

Attributes:

```text
state loaded-count total-count count-kind batch-size next-page href label count-label status-label
status-loaded-label status-approx-label progress-label end-label end-unknown-label
error-heading-label error-message error-body-label error-generic-label retry-label retry-name-label
stale-label disabled stale locale lang numerals variant theme motion
```

Events (detail keys in payload order; flags as declared):

- `bz-load-more-request` (cancelable): nextPage loadedCount totalCount reason seq

Slots:

```text
end-actions
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-load-more variant="loud-bazaar" state="idle" loaded-count="48"></bz-load-more>
```

#### `bz-flash-sale-countdown`

File `components/flash-sale-countdown.js`, manifest `manifest/components/flash-sale-countdown.json`.
22 attributes, 2 events.

Attributes:

```text
campaign-id campaign-version heading heading-level variant starts-at ends-at server-now sold-out
sold-count allocated-count stock-updated-at terms-href terms-label locale numerals disabled loading
error error-label motion theme
```

Events (detail keys in payload order; flags as declared):

- `bz-countdown-change`: campaignId campaignVersion endsAt startsAt value previousValue previousCampaignVersion reason
- `bz-countdown-complete`: campaignId campaignVersion endsAt startsAt reason

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-flash-sale-countdown variant="loud-bazaar" campaign-id="demo-campaign" campaign-version="v1"></bz-flash-sale-countdown>
```

#### `bz-promo-banner`

File `components/promo-banner.js`, manifest `manifest/components/promo-banner.json`.
61 attributes, 5 events.

Attributes:

```text
campaign-id campaign-version tier variant priority heading fallback-heading heading-level
heading-size claim-kind claim-percent claim-amount-poisha claim-cap-poisha claim-cap-state
claim-min-spend-poisha claim-min-state claim-eligibility claim-eligibility-label claim-scope
claim-code-state claim-code claim-stacking claim-funder claim-reference-basis claim-up-to
claim-eligible-count claim-at-max-count claim-duration starts-at ends-at server-now terms-href
terms-label cta-label href dismissible dismissed sold-out retain-ended sponsored sponsor-name
personalised personalisation-reason personalisation-label changed-note illustration
illustration-label art-calm frequency-max-impressions frequency-cooldown-hours frequency-seen-count
frequency-last-seen-at locale numerals disabled disabled-label loading error error-label motion
theme
```

Events (detail keys in payload order; flags as declared):

- `bz-promo-activate`: campaignId campaignVersion tier variant href
- `bz-promo-dismiss` (cancelable): campaignId campaignVersion tier variant reason
- `bz-promo-impression`: campaignId campaignVersion tier variant surface
- `bz-promo-copy`: campaignId campaignVersion tier variant status
- `bz-campaign-change`: campaignId campaignVersion tier variant value previousValue reason missingFields

Slots:

```text
countdown
voucher
```

### API: Product detail

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-promo-banner variant="loud-bazaar" campaign-id="demo-campaign" campaign-version="v1"></bz-promo-banner>
```

#### `bz-product-card`

File `components/product-card.js`, manifest `manifest/components/product-card.json`.
148 attributes, 4 events.

Attributes:

```text
product-id variant-id seller-id name href heading-level kind variant category-label seller-name seller-identity-checked identity-checked-by identity-checked-at brand-shop brand-name image art
fulfilment price-state price-poisha price-max-poisha price-from reference-price-poisha reference-kind unit-price-poisha unit-label free-reason
currency rating-average rating-count stock-state stock-count stock-threshold stock-checked-at ship-date delivery-state delivery-charge-poisha
delivery-charge-max-poisha delivery-reason delivery-date cod cod-advance-poisha cod-scope sold-count sold-as-of sale-allocated-count sale-ends-at listed-at server-now sponsored sponsor-name
wishlist wishlisted wishlist-pending action action-state variant-required notify disabled disabled-reason
loading error locale numerals motion theme label-sponsored label-sponsored-by label-sponsored-name
label-new label-new-listed label-fulfilment-marketplace label-fulfilment-pickup label-illustration label-no-ratings label-rating-unavailable label-rating label-review-count
label-review-count-one label-price label-price-poisha label-price-range label-price-from label-from label-reference-lowest30d label-reference-mrp label-reference-previous
label-ref-lowest-short label-ref-mrp-short label-ref-previous-short label-percent-off label-save label-price-pending label-price-unavailable label-price-free label-free
label-unit-price label-seller label-stock-low label-stock-out label-stock-discontinued label-stock-preorder label-stock-backorder label-stock-made-to-order label-stock-ships-unknown
label-stock-checked label-delivery-charge label-delivery-range label-delivery-pending label-delivery-free label-delivery-date label-delivery-no-service label-delivery-pickup label-cod
label-cod-advance label-cod-advance-no-scope label-wishlist-add label-wishlist-remove label-saved label-save-label label-add-to-cart label-add-to-cart-name label-choose-options
label-choose-options-name label-notify-me label-notify-me-name label-notify-subscribed label-notify-subscribed-name label-added label-added-name label-still-working label-action-disabled
label-card-unavailable label-error label-retry label-error-add-failed label-error-price-changed label-error-stock-changed label-error-notify-failed label-error-wishlist-failed label-error-invalid-data label-identity-checked label-brand-shop label-delivery-included label-sold-count label-flash-sale label-sale-ends label-claimed-percent
```

Events (detail keys in payload order; flags as declared):

- `bz-product-open`: productId variantId sellerId sponsored origin
- `bz-wishlist-toggle` (cancelable): productId variantId value previousValue sequence
- `bz-cart-add`: productId variantId sellerId quantity pricePoisha currency
- `bz-restock-subscribe`: productId variantId sellerId

Slots:

```text
media
```

Methods:

```text
focus
```

Shadow parts:

```text
card
media
badge-new
badge-fulfilment
badge-illustration
body
sponsored
title
wishlist
rating
price
meta
cta
error
badge-discount
sale-strip
variant-band
category
seller
variant-chips
variant-save
variant-meta
variant-stock
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown
values render the default design unchanged, and every variant
keeps the same attributes, events and parts contract. Variant
fact chips and lines render only from structured data with their
companions: identity check with checker and date, brand shop
with brand name, sold count with its as-of date, claimed percent
derived from sold over allocated, and a sale end read against
`server-now`.

```html
<bz-product-card variant="loud-bazaar" product-id="demo-p01"
  name="Wireless Earbuds Pro" seller-name="Gadget Bazar, Dhaka"
  art="prod-electronics" price-poisha="124900"
  reference-price-poisha="199900" reference-kind="lowest-30d"
  rating-average="4.8" rating-count="2314" wishlist>
</bz-product-card>
```

#### `bz-price-tag`

File `components/price-tag.js`, manifest `manifest/components/price-tag.json`.
83 attributes, 0 events.

Attributes:

```text
context state amount-poisha amount-min-poisha amount-max-poisha from
cheapest-purchasable
reference-poisha reference-kind reference-at previous-amount-poisha free-reason unit-amount-poisha
unit-denominator variable-weight delivery-state delivery-poisha delivery-min-poisha
delivery-max-poisha delivery-free-reason tax-state emi-monthly-poisha emi-months emi-total-poisha
emi-lender emi-terms-href numerals locale variant theme column-decimals sign label loading
fallback-note-label pending-label unavailable-label free-label free-aria-label from-label
from-aria-label range-label range-aria-label estimated-label estimated-aria-label off-label
percent-aria-label save-label save-off-label save-aria-label save-amount-aria-label lowest-label
lowest-aria-label mrp-label mrp-aria-label was-label was-aria-label unit-label unit-aria-label
delivery-pending-label delivery-exact-label delivery-range-label delivery-range-aria-label
delivery-free-label delivery-free-aria-label tax-included-label tax-added-label subtotal-label
before-delivery-label row-aria-label row-before-aria-label minus-aria-label changed-label
changed-up-aria-label changed-down-aria-label emi-label emi-total-label emi-zero-label
emi-aria-label emi-zero-aria-label emi-terms-label taka-aria-label taka-poisha-aria-label
```

Events: none. This component emits no event.

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-price-tag variant="loud-bazaar" amount-poisha="125000" reference-poisha="160000"></bz-price-tag>
```

#### `bz-rating-stars`

File `components/rating-stars.js`, manifest `manifest/components/rating-stars.json`.
122 attributes, 4 events.

Attributes:

```text
kind size value count scope unanimous entity-id label name required no-clear disabled
disabled-reason loading error hint heading heading-level distribution aspects photos filter showing
complete pending filter-empty-allowed labelled-by-host locale numerals variant theme motion
label-bn-fallback label-no-ratings label-rated-verified label-rated-plain label-rated-unverified
label-rated-this-variant label-rated-all-variants label-rated-this-seller label-rated-all-sellers
label-rated-pooled-listings label-rated-single label-count-paren label-heading
label-scope-this-variant label-scope-all-variants label-scope-this-seller label-scope-all-sellers
label-scope-pooled-listings label-scope-zero label-scope-zero-verified
label-scope-label-this-variant label-scope-label-all-variants label-scope-label-this-seller
label-scope-label-all-sellers label-scope-label-pooled-listings label-scope-switch-label
label-scope-current label-average-count label-average-count-all-variants
label-average-count-all-sellers label-average-count-pooled-listings label-caution-small
label-caution-mid label-callout label-callout-bimodal label-callout-action label-row-show
label-row-remove label-row-none label-row-show-no-pct label-row-remove-no-pct label-row-none-no-pct
label-vh-row label-vh-row-no-pct label-filter-status label-clear-filter label-filter-announce
label-filter-cleared label-scope-announce label-aspect-heading label-seller-aspect-heading
label-aspect-name label-aspect-too-few label-aspect-too-few-name label-aspect-count
label-photo-heading-verified label-photo-heading-all label-photo-name-verified
label-photo-name-verified-no-stars label-photo-name-all label-photo-name-all-no-stars
label-photo-name-verified-unavailable label-photo-name-verified-no-stars-unavailable
label-photo-name-all-unavailable label-photo-name-all-no-stars-unavailable label-plus-tile
label-photos-word label-plus-tile-name label-excluded-ordered label-excluded-incentivised
label-excluded-affiliated label-excluded-ordered-incentivised label-excluded-ordered-affiliated
label-excluded-incentivised-affiliated label-excluded-all label-complete-line
label-summary-error-title label-summary-error-body label-word1 label-radio-name label-radio-name-one
label-clear-rating label-required-error label-disabled-reason label-input-unavailable label-word2
label-word3 label-word4 label-word5 label-loading-label
```

Events (detail keys in payload order; flags as declared):

- `bz-rating-change`: entityId value previousValue
- `bz-review-filter-change`: entityId stars previousStars
- `bz-review-scope-change`: entityId scope previousScope
- `bz-review-photo-select`: entityId photoId filter

Slots:

```text
write-review
retry
method-note
```

Methods:

```text
focus
checkValidity
reportValidity
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-rating-stars variant="loud-bazaar" kind="summary" entity-id="product-7"></bz-rating-stars>
```

#### `bz-stock-status`

File `components/stock-status.js`, manifest `manifest/components/stock-status.json`.
65 attributes, 0 events.

Attributes:

```text
context mode count count-kind checked-at server-now low-stock-threshold scope-label seller-id
variant-id entity-id ships-at money-timing-label slip-rights-label threshold-basis-label
cart-quantity previous-count previous-mode hold-state hold-expires-at hold-scope-label
show-confirmation locale numerals motion variant theme label-bn-fallback label-in-stock
label-in-stock-count label-only-left label-only-one-left label-preorder label-backorder
label-made-to-order label-preorder-ships label-backorder-expected label-made-to-order-ships
label-allocation-low label-allocation-low-one label-allocation-full label-out-of-stock
label-discontinued label-discontinued-note label-unknown label-unknown-note label-checked-at
label-threshold-basis label-shipping-not-stated label-money-not-stated label-slip-not-stated
label-reserved-until label-reservation-ended label-cart-not-reserved label-insufficient
label-insufficient-one label-was-count label-was-mode label-aria-scope label-aria-basis
label-aria-basis-label label-aria-checked label-aria-money label-aria-slip label-aria-hold-scope
```

Events: none. This component emits no event.

Slots:

```text
recovery
```

Shadow parts:

```text
statement
qualification
recovery
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-stock-status variant="loud-bazaar" context="detail" mode="in-stock"></bz-stock-status>
```

#### `bz-variant-picker`

File `components/variant-picker.js`, manifest `manifest/components/variant-picker.json`.
59 attributes, 2 events.

Attributes:

```text
axis-id label kind value required show-error disabled disabled-reason hint options states
low-stock-threshold mixed-systems locale numerals motion variant theme label-bn-fallback
label-group-unlabelled label-required-legend label-required-word label-chosen-colour
label-out-of-stock label-discontinued label-not-made label-not-made-in label-unknown-stock
label-preorder label-backorder label-made-to-order label-orderable label-only-left
label-price-unavailable label-price-with-unit label-delta-vs label-delta-name label-option-name
label-option-name-sub label-colour-name label-colour-name-sub label-state-name
label-state-name-reason label-notify-name label-announce-selected label-announce-selected-no-axis
label-announce-cleared label-announce-cleared-no-axis label-announce-unavailable
label-announce-unavailable-reason label-choose-error label-choose-error-generic
label-options-unavailable label-data-error-heading label-data-error-body label-group-disabled
label-approx-colour-hint label-free-size-warning label-age-warning
```

Events (detail keys in payload order; flags as declared):

- `bz-variant-change`: axisId value previousValue source
- `bz-variant-invalid`: axisId value previousValue readiness missingAxes

Slots:

```text
size-guide
hint
```

Methods:

```text
validate
focus
focusFirstMissing
```

Shadow parts:

```text
legend
group
message
chip
chip-label
chip-sublabel
check-badge
swatch
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-variant-picker variant="loud-bazaar" axis-id="size" label="Size"></bz-variant-picker>
```

#### `bz-quantity-stepper`

File `components/quantity-stepper.js`, manifest `manifest/components/quantity-stepper.json`.
85 attributes, 4 events.

Attributes:

```text
entity-id label value min max step min-reason max-reason zero-action size unit-label confirm pending
pending-value pending-seq error disabled readonly name numerals max-digits locale motion variant
theme label-quantity label-bn-fallback label-group label-group-generic label-decrease
label-decrease-generic label-increase label-increase-generic label-remove label-remove-generic
label-input-unit label-input-unit-generic label-input-pending label-input-pending-generic
label-unavailable label-unavailable-group label-unavailable-generic label-max-stock
label-max-per-order label-max-per-customer label-max-seller label-max-promotion label-max-generic
label-min-minimum-order label-min-pack label-min-seller label-min-generic label-err-not-number
label-err-below-min label-err-below-minimum-order label-err-below-pack label-err-below-seller
label-err-above-max label-err-above-stock label-err-above-per-order label-err-above-per-customer
label-err-above-seller label-err-above-promotion label-err-off-grid label-err-off-grid-pack
label-warn-above-stock label-warn-above-per-order label-warn-above-per-customer
label-warn-above-seller label-warn-above-promotion label-warn-above-generic
label-warn-below-minimum-order label-warn-below-pack label-warn-below-seller
label-warn-below-generic label-warn-off-grid label-warn-off-grid-below label-warn-off-grid-above
label-announce-qty label-announce-qty-bound label-updating label-updating-reason label-back-to
label-rejected label-reject-generic
```

Events (detail keys in payload order; flags as declared):

- `bz-quantity-change`: entityId value previousValue source seq
- `bz-quantity-limit`: entityId bound value limit effectiveLimit reason
- `bz-quantity-invalid`: entityId code attempted
- `bz-quantity-remove` (cancelable): entityId previousValue source

Slots:

```text
hint
```

Methods:

```text
focus
stepUp
stepDown
```

Shadow parts:

```text
frame
decrement
input
increment
message
hint
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-quantity-stepper variant="loud-bazaar" entity-id="line-7" label="Cotton Panjabi"></bz-quantity-stepper>
```

#### `bz-seller-card`

File `components/seller-card.js`, manifest `manifest/components/seller-card.json`.
138 attributes, 4 events.

Attributes:

```text
entity-id name kind context heading-level lifecycle following follower-count loading error locale
numerals variant theme motion seller strings label-metric-response-label label-metric-dispatch-label
label-metric-cancellation-label label-metric-disputes-label label-metric-tenure-label
label-fraction-chats label-fraction-orders label-median label-duration-minutes label-duration-hours
label-median-minutes-name label-median-hours-name label-small-sample label-no-eligible-chats
label-no-eligible-orders label-no-eligible-chats-evidence label-no-eligible-orders-evidence
label-not-available label-no-data-supplied label-data-failed-validation label-record-too-old-rate
label-window90 label-window180 label-window-since label-window-unknown label-percent
label-percent-less-than-one label-fraction-percent label-per100 label-fraction-per100
label-cell-sentence label-cell-unavailable-sentence label-tenure-years-months
label-tenure-year-months label-tenure-years-month label-tenure-year-month label-tenure-years
label-tenure-year label-tenure-months label-tenure-month label-tenure-under-month
label-tenure-active label-completed-sales label-completed-sale label-tenure-no-sale
label-tenure-no-sale-evidence label-tenure-no-sale-window label-record-updated label-record-how
label-record-how-compact label-record-rounding label-definitions-heading label-metric-response-def
label-metric-dispatch-def label-metric-cancellation-def label-metric-disputes-def
label-metric-tenure-def label-excluded-line label-excluded-one-line label-small-sample-disclosure
label-exclusion-cap-line label-disruption-line label-dispute-outcomes-line label-epoch-line
label-seller-new label-seller-paused label-seller-paused-only label-seller-reopens
label-seller-closed label-seller-closed-reason label-identity-contact label-identity-identity
label-identity-business label-identity-line label-identity-expired label-identity-none
label-identity-tier-contact label-identity-tier-identity label-identity-tier-business
label-details-name label-claim-delivery label-claim-returns label-claim-cod label-claim-protection
label-claim-warranty
label-claim-authenticity label-claim-line label-honour-line label-opens-new-tab
label-policy-name label-action-visit label-action-chat label-action-follow label-action-following
label-action-not-available label-visit-name label-chat-name label-chat-unread-name
label-chat-unread-one-name label-follow-name label-following-name label-disabled-name
label-disabled-reason-line label-still-working label-chat-available label-chat-away
label-chat-away-only label-chat-offline label-rating-meta label-rating-meta-one label-rating-few
label-rating-name label-rating-name-one label-followers label-follower-one label-record-unavailable
label-record-unavailable-message label-record-stale label-loading-label
label-follow-status-following label-follow-status-unfollowed
```

Events (detail keys in payload order; flags as declared):

- `bz-seller-visit`: entityId
- `bz-seller-chat`: entityId
- `bz-seller-follow` (cancelable): entityId value previousValue
- `bz-seller-disclose`: entityId value previousValue origin

Slots:

```text
retry
report
```

Methods:

```text
focus
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-seller-card variant="loud-bazaar" entity-id="demo-s01"></bz-seller-card>
```

#### `bz-review-card`

File `components/review-card.js`, manifest `manifest/components/review-card.json`.
186 attributes, 7 events.

Attributes:

```text
entity-id rating previous-rating title body author-name author-id author-anonymised author-avatar
author-location language reviewed-at delivered-at edited-at verification incentive incentive-detail
affiliation variant-id variant-label variant-seller variant-listing variant-context
current-variant-id moderation moderation-at public-reason canonical-review-id queue-reason
unmoderated viewer-role viewer-id voting vote helpful-count not-helpful-count count-basis
counts-hidden vote-disabled-reason sign-in-href vote-pending vote-failed report-failed reported
collapsible expanded response-expanded heading-level disabled disabled-reason loading error review
photos response locale numerals server-now variant theme motion verified-delivery-label
counted-label counted-delivered-label not-counted-label not-counted-delivered-label
ordered-line-label none-line-label verification-not-stated-label incentive-discount-label
incentive-gift-label incentive-free-product-label incentive-contest-label
incentive-refund-offered-label incentive-other-label incentive-detail-label affiliation-seller-label
affiliation-staff-label affiliation-family-label affiliation-paid-creator-label
affiliation-brand-label name-withheld-label review-by-label rated-aria-label rating-word1-label
rating-word2-label rating-word3-label rating-word4-label rating-word5-label no-written-review-label
read-more-label show-less-label edited-label edited-rating-label variant-purchased-label
variant-seller-label variant-listing-label variant-not-stated-label variant-mismatch-label
photos-header-label photos-header-unverified-label photo-aria-label photo-aria-tier-label
photo-aria-alt-label photo-aria-tier-alt-label photo-flag-edited-label photo-flag-ai-generated-label
photo-flag-ai-enhanced-label photo-aria-flagged-label photo-aria-unavailable-label
show-all-photos-label more-photos-label seller-response-label response-from-label
response-edited-label response-after-edit-label response-pending-label response-removed-label
helpful-label not-helpful-label vote-count-label vote-aria-helpful-label
vote-aria-helpful-count-label vote-aria-helpful-pressed-label vote-aria-helpful-pressed-count-label
vote-aria-not-helpful-label vote-aria-not-helpful-count-label vote-aria-not-helpful-pressed-label
vote-aria-not-helpful-pressed-count-label saving-label vote-failed-label report-failed-label
own-vote-label seller-vote-label sign-in-vote-label unpublished-vote-label report-label
reported-label report-review-label withdraw-report-label report-response-label
withdraw-report-response-label edit-review-label delete-review-label edit-review-aria-label
delete-review-aria-label pending-banner-label held-banner-label moderator-banner-label
moderator-banner-reason-label removed-tombstone-label removed-tombstone-plain-label
removed-reason-label reason-spam-label reason-abuse-label reason-personal-information-label
reason-off-topic-label reason-policy-label duplicate-tombstone-label superseded-tombstone-label
superseded-plain-label canonical-action-label show-removed-label hide-removed-label
unavailable-title-label unavailable-body-label loading-text-label announce-vote-saved-label
announce-vote-saved-plain-label announce-vote-withdrawn-label announce-vote-withdrawn-plain-label
announce-not-helpful-saved-label announce-not-helpful-saved-plain-label
announce-not-helpful-withdrawn-label announce-not-helpful-withdrawn-plain-label
announce-report-saved-label announce-report-withdrawn-label date-aria-label relative-date-label
just-now-label minute-one-label minute-other-label hour-one-label hour-other-label day-one-label
day-other-label
```

Events (detail keys in payload order; flags as declared):

- `bz-review-helpful-vote` (cancelable): entityId vote previousVote value previousValue
- `bz-review-report` (cancelable): entityId reported target
- `bz-review-photo-select`: entityId photoId photoCount
- `bz-review-expand-change` (cancelable): entityId expanded previousExpanded target value previousValue
- `bz-review-edit-request`: entityId
- `bz-review-delete-request`: entityId
- `bz-review-canonical-select`: entityId canonicalReviewId

Slots:

```text
retry
appeal
author-actions
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-review-card variant="loud-bazaar" entity-id="r_8" viewer-role="public"></bz-review-card>
```

#### `bz-qa-item`

File `components/qa-item.js`, manifest `manifest/components/qa-item.json`.
159 attributes, 7 events.

Attributes:

```text
entity-id question asker-name asker-id asked-at question-applies-to question-applies-to-label
question-applies-to-id asker-role answers moderation-state body-visible moderation-note removed-by
removed-at removal-reason reason-note canonical-href canonical-label canonical-external
expected-answerer sla current-variant-id current-variant-label mixed-experience viewer-role
viewer-id answer-eligibility answer-ineligibility-reason ask-href show-ask answer-href show-answer
show-notify notify-state appeal-href show-appeal sign-in-href question-reported marketplace-name
freshness-note surface last heading-level loading disabled disabled-reason error locale numerals
server-now timezone variant theme motion question-label asked-by-label asked-by-you-label
role-seller-label role-brand-label role-marketplace-label role-buyer-label role-community-label
role-asker-label interest-seller-label interest-brand-label interest-marketplace-label
interest-asker-label interest-community-none-label scope-seller-label scope-seller-plain-label
scope-brand-label scope-brand-plain-label scope-staff-label scope-none-label source-not-stated-label
source-unknown-label verified-delivery-label ordered-line-label no-verified-purchase-label
incentivised-label chosen-label reconfirmed-label reconfirmed-plain-label edited-label
edited-note-label answered-on-label applies-to-label applies-all-label variant-note-label
question-variant-label helpful-label not-helpful-label vote-count-label vote-aria-helpful-label
vote-aria-helpful-count-label vote-aria-helpful-pressed-label vote-aria-helpful-pressed-count-label
vote-aria-not-helpful-label vote-aria-not-helpful-count-label vote-aria-not-helpful-pressed-label
vote-aria-not-helpful-pressed-count-label saving-label vote-closed-superseded-label own-vote-label
sign-in-vote-label report-label reported-label report-question-label report-answer-label
report-answer-plain-label answer-by-label answer-plain-label unanswered-label expected-seller-label
expected-brand-label expected-marketplace-label expected-community-label sla-label
answer-action-label ask-action-label notify-label notify-on-label appeal-label duplicate-label
duplicate-link-label duplicate-answer-label superseded-label superseded-plain-label
show-superseded-label hide-superseded-label under-review-label pending-author-label
pending-public-label held-author-label removed-label removed-plain-label
removed-by-marketplace-label removed-by-author-label removed-by-seller-label removed-by-brand-label
reason-spam-label reason-abuse-label reason-personal-data-label reason-off-topic-label
reason-legal-label reason-other-label reason-not-stated-label unavailable-question-label
unavailable-answer-label unavailable-body-label date-aria-label just-now-label minute-one-label
minute-other-label hour-one-label hour-other-label day-one-label day-other-label
```

Events (detail keys in payload order; flags as declared):

- `bz-qa-vote` (cancelable): entityId answerId value previousValue
- `bz-qa-report` (cancelable): entityId targetType answerId
- `bz-qa-ask`: entityId
- `bz-qa-answer`: entityId
- `bz-qa-notify`: entityId value previousValue
- `bz-qa-appeal`: entityId targetType answerId
- `bz-qa-superseded-toggle`: entityId answerId expanded

Slots:

```text
order-note
asker-actions
empty-actions
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-qa-item variant="loud-bazaar" entity-id="q_8" question="Is it waterproof?"></bz-qa-item>
```

#### `bz-sticky-buy-bar`

File `components/sticky-buy-bar.js`, manifest `manifest/components/sticky-buy-bar.json`.
75 attributes, 4 events.

Attributes:

```text
mode suppressed keyboard-open pending pending-action added subscribed loading disabled
disabled-reason error error-label product-id product-name variant-id variant-label seller-id
variant-kind-label price-basis price-poisha price-min-poisha price-max-poisha stock-state
stock-label show-add-to-cart href label locale numerals variant theme motion label-region-label
label-buy-now label-choose-options label-notify-me label-notify-subscribed label-added
label-still-working label-price-exact label-price-from label-price-range label-price-unavailable
label-price-words label-price-words-poisha label-price-from-words label-price-range-words
label-delivery-later label-choose-variant label-choose-variant-no-kind label-depends-variant
label-depends-no-kind label-out-of-stock label-not-made label-product-unavailable
label-disabled-generic label-add-to-cart-name label-add-to-cart-no-name label-added-name
label-added-no-name label-buy-name label-buy-name-variant label-buy-name-no-name label-choose-name
label-choose-name-no-name label-notify-name label-notify-name-no-name label-subscribed-name
label-subscribed-no-name label-disabled-name label-loading label-error-buy-failed
label-error-add-failed label-error-notify-failed label-error-invalid-data
```

Events (detail keys in payload order; flags as declared):

- `bz-checkout-continue` (cancelable): productId variantId sellerId source pricePoisha currency
- `bz-cart-add`: productId variantId sellerId quantity source pricePoisha currency
- `bz-restock-subscribe`: productId variantId sellerId source
- `bz-buy-invalid`: productId variantId sellerId reason source

Methods:

```text
focusPrimary
focus
```

Shadow parts:

```text
bar
stack
price
qualifier
add
primary
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-sticky-buy-bar variant="loud-bazaar" mode="fixed" product-id="demo-p01"></bz-sticky-buy-bar>
```

#### `bz-image-gallery`

File `components/image-gallery.js`, manifest `manifest/components/image-gallery.json`.
131 attributes, 7 events.

Attributes:

```text
entity-id media value source-filter viewer label product-name selected-variant-id
selected-variant-label art data-saver disabled disabled-reason loading error locale numerals motion
variant theme label-bn-fallback label-label-region label-label-region-named label-label-stage
label-label-stage-scope label-label-stage-browse-hint label-label-counter label-label-scope-seller
label-label-scope-buyer label-label-previous label-label-next label-label-first label-label-last
label-label-zoom label-label-fit label-label-zoom-in label-label-zoom-out
label-label-full-resolution label-label-play label-label-play-duration label-label-expand
label-label-spin-drag label-label-spin-open label-label-report label-label-retry label-label-thumb
label-label-thumb-source label-label-thumb-disclosure label-label-thumb-full
label-label-thumb-failed label-label-filter-all label-label-filter-seller label-label-filter-buyer
label-label-group-buyer label-label-group-seller label-label-current label-chip-ai-generated
label-chip-ai-enhanced label-chip-edited label-chip-buyer label-chip-brand label-chip-stock
label-chip-render label-chip-illustration label-chip-illustration-scale label-chip-sample
label-chip-representative label-chip-variant-mismatch label-marker-ai label-marker-edited
label-sentence-ai-generated label-sentence-ai-enhanced label-sentence-edited label-sentence-buyer
label-sentence-buyer-verified label-sentence-brand label-sentence-stock label-sentence-render
label-sentence-illustration label-sentence-sample label-sentence-representative
label-sentence-photo-shows label-sentence-synthetic-frames label-sentence-no-captions
label-edit-cropped label-edit-colour-adjusted label-edit-background-removed
label-edit-background-replaced label-edit-retouched label-edit-composited label-edit-other
label-label-loading label-label-no-photo label-label-empty-buyer label-label-empty-seller
label-label-unavailable label-label-selected-unavailable label-label-disabled
label-sentence-load-failed label-sentence-illustration-instead label-sentence-invalid-item
label-sentence-missing-poster label-label-description-missing label-quality-dimensions
label-quality-duration label-quality-frames-full label-quality-frames-partial label-quality-captions
label-announce-selection label-announce-selection-plain label-announce-filter label-announce-zoom
label-announce-fit label-announce-video-play label-announce-video-pause label-announce-load-failed
label-announce-retry-ok label-kind-photo label-kind-video label-kind-spin label-kind-illustration
label-source-seller label-source-buyer label-source-brand label-source-stock label-source-render
label-source-illustration label-view-front label-view-detail label-view-packaging label-view-scale
```

Events (detail keys in payload order; flags as declared):

- `bz-media-change`: entityId value previousValue index scope origin
- `bz-media-filter-change`: entityId value previousValue counts
- `bz-media-open`: entityId value index scope intent
- `bz-media-report`: entityId value source kind
- `bz-media-error`: entityId value reason
- `bz-media-play`: entityId value
- `bz-media-pause`: entityId value reason

Methods:

```text
focus
next
previous
retry
```

Shadow parts:

```text
stage
caption
filter
rail
```

### API: Cart

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-image-gallery variant="loud-bazaar" product-name="River Phone" media="[{"id":"m1","kind":"illustration","art":"prod-phone","view":"front","source":"illustration","alt":"Illustration of the River Phone, front view"},{"id":"m2","kind":"illustration","art":"prod-phone","view":"detail","source":"illustration","alt":"Illustration of the River Phone, detail view"}]"></bz-image-gallery>
```

#### `bz-cart-line-item`

File `components/cart-line-item.js`, manifest `manifest/components/cart-line-item.json`.
69 attributes, 6 events.

Attributes:

```text
entity-id product-id variant-id seller-id parcel-id title href variant-label variant-swatch sku seller-name node-label
grouped surface heading-level image art-key unit-poisha previous-unit-poisha price-changed-at acknowledged
reference-poisha reference-kind price-state free-reason line-total-poisha line-discount-poisha quantity quantity-min
quantity-max quantity-step quantity-min-reason quantity-max-reason quantity-readonly confirm quantity-pending
quantity-pending-value quantity-pending-seq quantity-error stock-mode stock-count stock-count-kind stock-checked-at
server-now stock-previous-count stock-previous-mode low-stock-threshold ships-at money-timing-label slip-rights-label
hold-state hold-expires-at hold-scope-label show-stock-confirmation delivery-exception delivery-label identity-state
payable payable-reason actions pending-action action-error disabled loading numerals locale variant theme motion
```

Events (detail keys in payload order; flags as declared):

- `bz-quantity-change`: entityId productId variantId sellerId parcelId value previousValue source seq
- `bz-quantity-limit`: entityId bound value limit effectiveLimit reason
- `bz-quantity-invalid`: entityId code attempted
- `bz-cart-remove` (cancelable): entityId productId variantId sellerId parcelId previousValue source
- `bz-cart-save` (cancelable): entityId productId variantId sellerId parcelId quantity unitPoisha currency
- `bz-cart-acknowledge` (cancelable): entityId kind previousUnitPoisha unitPoisha currency

Slots:

```text
media
recovery
```

Methods:

```text
focus
```

Shadow parts:

```text
media
title
meta
unit-price
exception
stepper
save
remove
total
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-cart-line-item variant="loud-bazaar" entity-id="line-1" product-id="prod-1" variant-id="var-1" seller-id="seller-1"></bz-cart-line-item>
```

#### `bz-cart-drawer`

File `components/cart-drawer.js`, manifest `manifest/components/cart-drawer.json`.
26 attributes, 6 events.

Attributes:

```text
open item-count subtotal-poisha savings-poisha delivery-poisha total-poisha checkout-state blocked-reason empty-reason
has-wishlist hide-single-parcel-header loading stale checked-at heading-level locale numerals motion variant theme
parcels heading-label close-label checkout-label continue-label empty-heading-label
```

Events (detail keys in payload order; flags as declared):

- `bz-cart-open`: origin
- `bz-cart-close-request` (cancelable): reason
- `bz-cart-close`: reason origin
- `bz-cart-checkout`: subtotalPoisha totalPoisha deliveryState itemCount parcelIds currency
- `bz-cart-continue`: fromEmpty
- `bz-cart-error`: code

Slots:

```text
free-delivery
items
notice
coupon
empty-actions
assurance
```

Methods:

```text
show
close
toggle
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-cart-drawer variant="loud-bazaar" item-count="3" subtotal-poisha="258000"></bz-cart-drawer>
```

#### `bz-coupon-box`

File `components/coupon-box.js`, manifest `manifest/components/coupon-box.json`.
47 attributes, 4 events.

Attributes:

```text
cart-context-id applied-saving-poisha applied-cashback-poisha applied-cashback-credit-label applied-count usable-count
ineligible-count has-applied has-picker has-suggestion suggested-voucher-id suggestion-ranked-best auto-apply-mode
expanded applied-state applied-voucher-id previous-saving-poisha change-reason invalidation-gap-poisha
invalidation-scope-label total-delta-poisha acknowledgement-required code-state code-reason code-severity
code-format-label code-case code-format code-gap-poisha code-minimum-poisha code-scope-label code-method-label
code-applied-title code-saving-poisha code-expired-at unlock-at heading-level disabled disabled-label loading error
error-label locale numerals motion variant theme
```

Events (detail keys in payload order; flags as declared):

- `bz-coupon-toggle` (cancelable): cartContextId value previousValue source
- `bz-coupon-code-submit` (never-log): cartContextId code source
- `bz-coupon-suggestion-dismiss` (cancelable): cartContextId voucherId source
- `bz-voucher-acknowledge`: voucherId value previousValue currency reason

Slots:

```text
applied
suggestion
picker
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-coupon-box variant="loud-bazaar" cart-context-id="demo-cart" expanded="" has-picker="" usable-count="2"></bz-coupon-box>
```

#### `bz-price-summary`

File `components/price-summary.js`, manifest `manifest/components/price-summary.json`.
37 attributes, 2 events.

Attributes:

```text
variant heading-level heading-label total-poisha previous-total-poisha change-reason change-requires-acknowledgement
change-acknowledged payment-kind pay-now-poisha due-on-delivery-poisha advance-reason advance-refund-terms
inspection-terms paid-method-label tax-state tax-poisha tax-basis-label savings-poisha savings-basis-label
cashback-poisha cashback-label cashback-credit-label refund-pending-poisha refund-timeline-label collapsible open
column-decimals loading error locale numerals strings parcels discounts fees theme
```

Events (detail keys in payload order; flags as declared):

- `bz-price-summary-acknowledge` (never-log): changeReason previousTotalPoisha totalPoisha currency
- `bz-price-summary-toggle` (cancelable): open

Slots:

```text
assurance
actions
retry
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-price-summary variant="loud-bazaar" total-poisha="116000" payment-kind="cod" pay-now-poisha="6000" due-on-delivery-poisha="110000"></bz-price-summary>
```

### API: Checkout and payment

#### `bz-checkout-section`

File `components/checkout-section.js`, manifest `manifest/components/checkout-section.json`.
67 attributes, 2 events.

Attributes:

```text
section-id kind step total-steps status open optional heading-label heading-level summary error-count attention-reason
stale-reason blocked-reason blocked-label current-label show-continue next-label continue-label loading error
error-label locale numerals variant theme motion label-kind-contact label-kind-delivery label-kind-payment
label-kind-review label-kind-custom label-status-upcoming label-status-current label-status-complete
label-status-attention label-status-stale label-status-skipped label-status-blocked label-status-error
label-status-loading label-optional label-edit label-edit-aria label-step-of label-to-fix label-fix-line1
label-fix-line-n label-review-section label-stale-address label-stale-delivery label-stale-items label-stale-payment
label-stale-price label-stale-stock label-blocked-service label-blocked-method label-blocked-region label-blocked-host
label-error-heading label-error-generic label-loading-line label-updating label-continue-to label-continue-plain
label-skipped-default label-fallback-note
```

Events (detail keys in payload order; flags as declared):

- `bz-checkout-section-toggle` (cancelable): sectionId open status blockedReason
- `bz-checkout-section-continue` (cancelable): sectionId status

Slots:

```text
default
alert
footer
```

Methods:

```text
focusHeading
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-checkout-section variant="loud-bazaar" section-id="contact" kind="contact-address" step="1" total-steps="4"></bz-checkout-section>
```

#### `bz-delivery-options`

File `components/delivery-options.js`, manifest `manifest/components/delivery-options.json`.
32 attributes, 3 events.

Attributes:

```text
parcel-id parcel-label name value pickup-point-id zone-state zone-tier zone-label zone-id previous-zone-label
previous-label now required error error-detail loading skeleton-count disabled disabled-reason readonly
unavailable-detail address-href pickup-list-label heading-level numerals locale lang variant theme motion options
disruption
```

Events (detail keys in payload order; flags as declared):

- `bz-delivery-change`: parcelId value previousValue kind zoneId zoneTier feeState amountPoisha minPoisha maxPoisha currency codState advancePoisha pickupPointId
- `bz-delivery-pickup-change`: parcelId value pickupPointId previousPickupPointId feeState amountPoisha currency
- `bz-delivery-disabled-attempt`: parcelId value pickupPointId reason

Slots:

```text
recovery
help
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-delivery-options variant="loud-bazaar" parcel-id="parcel-1" zone-state="known" zone-tier="metro" zone-label="Inside Dhaka"></bz-delivery-options>
```

#### `bz-payment-picker`

File `components/payment-picker.js`, manifest `manifest/components/payment-picker.json`.
31 attributes, 5 events.

Attributes:

```text
value name label required disabled loading loading-count invalid error-message error can-retry empty-message status
checking attempt-ref last-checked-at money-state failure-reason refund-destination refund-expected-at
can-cancel-attempt cancel-consequence support-href order-href locale numerals strings methods variant theme motion
```

Events (detail keys in payload order; flags as declared):

- `bz-payment-change`: value kind previousValue feeState feePoisha totalPoisha payNowPoisha dueOnDeliveryPoisha currency
- `bz-payment-status-check`: value kind checkKind attemptRef
- `bz-payment-cancel-request` (cancelable): value kind attemptRef
- `bz-payment-retry`
- `bz-payment-error`: code value

Slots:

```text
hint
footnote-extra
```

Methods:

```text
focusFirst
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-payment-picker variant="loud-bazaar" required="" value="cod" methods="[{"value":"cod","kind":"cod","label":"Cash on delivery","feeState":"none","feePoisha":0,"baseTotalPoisha":137000,"totalPoisha":137000,"payNowPoisha":12000,"dueOnDeliveryPoisha":125000,"advanceReason":"delivery charge advance","advanceRefundTerms":"Advance refunded to your mobile banking account if the order is cancelled before dispatch.","inspectionTerms":"You may inspect the parcel before paying. Opening the sealed inner pack counts as acceptance.","advanceMethodLabel":"mobile banking"},{"value":"mobile-example","kind":"mobile-banking","label":"Mobile banking \u2014 ExamplePay","providerLabel":"ExamplePay","handoffKind":"redirect","feeState":"exact","feePoisha":2500,"feeChargedBy":"provider","baseTotalPoisha":137000,"totalPoisha":139500,"payNowPoisha":139500},{"value":"card","kind":"card","label":"Card","gatewayLabel":"Example Gateway","feeState":"none","feePoisha":0,"baseTotalPoisha":137000,"totalPoisha":137000,"payNowPoisha":137000},{"value":"bank","kind":"bank-transfer","label":"Bank transfer","disabled":true,"disabledReason":"Bank transfer is not available for delivery to your zone","disabledReasonKind":"not-offered-for-zone","feeState":"exact","feePoisha":1000,"feeChargedBy":"bank","baseTotalPoisha":137000,"totalPoisha":138000,"payNowPoisha":138000},{"value":"wallet","kind":"wallet","label":"Wallet","feeState":"none","feePoisha":0,"baseTotalPoisha":137000,"totalPoisha":137000,"payNowPoisha":137000,"balancePoisha":50000,"appliedPoisha":50000,"remainderPoisha":87000,"remainderMethodLabel":"cash on delivery"},{"value":"emi","kind":"emi","label":"EMI \u2014 Example Bank","feeState":"exact","feePoisha":1000,"feeChargedBy":"bank","baseTotalPoisha":137000,"totalPoisha":138000,"payNowPoisha":11500,"laterPoisha":126500,"instalmentPoisha":11500,"instalmentCount":12,"tenureMonths":12,"totalPayablePoisha":138000,"cashPricePoisha":137000,"extraCostPoisha":1000,"lenderLabel":"Example Bank","approvalNote":"Subject to bank approval. If not approved, no charge is made and you can choose another method."}]"></bz-payment-picker>
```

### API: Forms and verification

#### `bz-address-form`

File `components/address-form.js`, manifest `manifest/components/address-form.json`.
19 attributes, 5 events.

Attributes:

```text
mode locale numerals motion variant theme allow-save-choice save-scope allow-default-choice
default-label-kind require-upazila block-on-pending hide-actions disabled disabled-reason
form-value-detail masking submit-pending submit-label
```

Events (detail keys in payload order; flags as declared):

- `bz-address-change`: divisionId districtId upazilaId unionId areaId localityKind previous
- `bz-address-submit` (cancelable, never-log): entityId value saveChoice makeDefault
- `bz-address-invalid`: errors
- `bz-address-dirty-change`: dirty
- `bz-address-edit-request`: entityId

Slots:

```text
map-pin
zone-recovery
actions-extra
```

Methods:

```text
validate
requestSubmit
reset
focusFirstError
applyValue
focus
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-address-form variant="loud-bazaar" allow-save-choice="" save-scope="device"></bz-address-form>
```

#### `bz-phone-field`

File `components/phone-field.js`, manifest `manifest/components/phone-field.json`.
99 attributes, 4 events.

Attributes:

```text
purpose name required disabled readonly masked international country size label hint placeholder
autocomplete check-state check-label external-error-code external-warning-code confirming
confirm-label loading entity-id enterkeyhint locale lang numerals variant theme motion bn-fallback
optional unavailable international-unavailable label-delivery label-otp label-account label-payout
label-contact label-alternate label-lookup label-generic hint-delivery hint-otp hint-account
hint-payout hint-contact hint-alternate hint-lookup hint-international select-country country-label
confirm-heading confirm-body-otp confirm-body-account confirm-body-generic confirm-send confirm-edit
paste-heading-one paste-heading-many paste-found-count paste-cancel paste-none paste-available
paste-inserted paste-refused kind-mobile kind-landline kind-ip-phone kind-international
kind-short-code check-matched check-mismatch error-required error-invalid-characters
error-country-required error-trunk-after-country error-landline-delivery error-landline
error-landline-payout error-ip-not-allowed ip-reason-sms ip-reason-calls ip-reason-payout
error-short-code error-international-delivery error-international-not-allowed error-bad-third-digit
error-wrong-length-short error-wrong-length-long error-wrong-length-range error-not-registered
error-already-registered error-rate-limited error-name-mismatch warn-alternate-same
warn-unverified-number warn-landline-contact announce-fixed announce-country masked-name
```

Events (detail keys in payload order; flags as declared):

- `bz-phone-input`: entityId purpose digitCount complete
- `bz-phone-change` (never-log): entityId purpose kind valid code value
- `bz-phone-confirm`: entityId purpose source outcome
- `bz-phone-edit`: entityId purpose

Slots:

```text
help
```

Methods:

```text
focus
validate
reset
select
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-phone-field variant="loud-bazaar" purpose="delivery" name="phone"></bz-phone-field>
```

#### `bz-otp-input`

File `components/otp-input.js`, manifest `manifest/components/otp-input.json`.
32 attributes, 4 events.

Attributes:

```text
purpose length label hint name disabled readonly masked auto-submit error-code status
destination-label channel sender-label reason-code sent-at expires-at resend-available-at server-now
attempts-remaining attempts-max attempts-consequence sends-remaining locked-until retry-at
resend-pending heading-level locale numerals motion variant theme
```

Events (detail keys in payload order; flags as declared):

- `bz-otp-change`: filledLength length complete
- `bz-otp-complete` (never-log): code
- `bz-verification-submit` (never-log): purpose code
- `bz-verification-resend-request`: purpose channel

Slots:

```text
recovery
support
```

Methods:

```text
clear
focus
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-otp-input variant="loud-bazaar" purpose="phone-login" length="6"></bz-otp-input>
```

#### `bz-error-summary`

File `components/error-summary.js`, manifest `manifest/components/error-summary.json`.
14 attributes, 3 events.

Attributes:

```text
action-label heading-one-label heading-many-label all-fixed-label field-section-label
section-link-label heading-level attempt focus-on-render locale numerals motion variant theme
```

Events (detail keys in payload order; flags as declared):

- `bz-error-summary-activate` (cancelable): errorId targetKind fieldId sectionId code
- `bz-error-summary-change`: value previousValue count previousCount
- `bz-alert-error`: alertId code

Methods:

```text
focusSummary
```

### API: Orders, delivery and returns

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-error-summary variant="loud-bazaar" action-label="Fix each one, then tap Place order again." focus-on-render=""></bz-error-summary>
```

#### `bz-order-lookup`

File `components/order-lookup.js`, manifest `manifest/components/order-lookup.json`.
23 attributes, 3 events.

Attributes:

```text
state slow retry-at reference masked-destination order-id-shape order-id-min-length order-id-charset
order-id-strip-hyphens support-href support-action offline disabled disabled-reason error
heading-level locale numerals lang motion variant theme strings
```

Events (detail keys in payload order; flags as declared):

- `bz-order-lookup-submit` (cancelable, never-log): orderId phone
- `bz-order-lookup-step-up`: source
- `bz-order-lookup-request`: kind

Slots:

```text
help-extra
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-order-lookup variant="loud-bazaar" order-id-shape="BZ-000000" support-action=""></bz-order-lookup>
```

#### `bz-order-timeline`

File `components/order-timeline.js`, manifest `manifest/components/order-timeline.json`.
57 attributes, 3 events.

Attributes:

```text
entity-id journey status status-at status-source updated-at last-checked-at now eta-earliest
eta-latest eta-updated-at eta-original-earliest eta-original-latest eta-basis slot-label
next-attempt-date max-attempts attempt-count attempts-exhausted returning-to-seller hold-owner
tracking-id tracking-url courier-name payment-method due-on-delivery-poisha paid-poisha
advance-poisha collected-poisha collected-at due-remaining-poisha refund-pending-poisha total-poisha
currency inspection inspection-terms-url refund-destination-label refund-clock-trigger
refund-clock-at refund-expected-by stale-after-minutes offline loading readonly error announce
heading-level locale numerals lang variant motion theme receipt-confirmable events actions strings
```

Events (detail keys in payload order; flags as declared):

- `bz-parcel-action`: entityId journey actionKey status
- `bz-parcel-tracking-copy`: entityId journey
- `bz-parcel-tracking-copy-failed`: entityId journey

Slots:

```text
support-note
```

### API: Feedback and state

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-order-timeline variant="loud-bazaar" entity-id="parcel-1" journey="delivery"></bz-order-timeline>
```

#### `bz-toast-stack`

File `components/toast-stack.js`, manifest `manifest/components/toast-stack.json`.
20 attributes, 3 events.

Attributes:

```text
placement surface locale numerals motion variant theme disabled label-kind-success label-kind-info
label-kind-warning label-kind-error label-announce label-announce-title-only label-undo-available
label-dismiss label-count label-undo-action label-region-label label-bn-fallback
```

Events (detail keys in payload order; flags as declared):

- `bz-toast-action`: id key entityId campaignId kind category actionKind
- `bz-toast-dismiss` (cancelable): id key entityId campaignId kind category reason count suppressedBy
- `bz-toast-update`: id key entityId value previousValue

Methods:

```text
push
dismiss
clear
focusLatest
```

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-toast-stack variant="loud-bazaar" placement="page" surface="browse"></bz-toast-stack>
```

#### `bz-skeleton-card`

File `components/skeleton-card.js`, manifest `manifest/components/skeleton-card.json`.
6 attributes, 0 events.

Attributes:

```text
kind lines chrome motion variant theme
```

Events: none. This component emits no event.

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-skeleton-card variant="loud-bazaar" kind="product"></bz-skeleton-card>
```

#### `bz-empty-state`

File `components/empty-state.js`, manifest `manifest/components/empty-state.json`.
29 attributes, 1 events.

Attributes:

```text
kind reason query count reference primary-pending heading cause primary-label primary-href
primary-action primary-icon secondary-label secondary-href secondary-action secondary-icon
tertiary-label tertiary-href tertiary-action size layout surface heading-level announce locale
numerals motion variant theme
```

Events (detail keys in payload order; flags as declared):

- `bz-empty-action` (cancelable): kind reason tier actionId

Slots:

```text
detail
```

Methods:

```text
focus
```

### API: Seller and admin

#### `bz-seller-stat-cards`

File `components/seller-stat-cards.js`, manifest `manifest/components/seller-stat-cards.json`.
13 attributes, 1 events.

Attributes:

```text
heading-label heading-level items loading error error-label empty-label disabled locale numerals motion theme variant
```

Events (detail keys in payload order; flags as declared):

- `bz-seller-stat-select`: statId source

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-seller-stat-cards variant="loud-bazaar" heading-label="Shop performance" items="[{"id": "revenue", "label": "Revenue today", "valuePoisha": 18450000, "deltaPercent": 12, "deltaLabel": "vs yesterday", "iconKey": "coins", "trend": [4, 6, 5, 8, 7, 10, 12]}, {"id": "orders", "label": "Orders today", "count": 148, "deltaPercent": 8, "deltaLabel": "vs yesterday", "iconKey": "receipt", "trend": [3, 5, 4, 7, 6, 8, 9]}, {"id": "pending", "label": "Pending dispatch", "count": 23, "deltaPercent": -5, "deltaLabel": "vs yesterday", "iconKey": "box", "trend": [9, 8, 8, 6, 7, 5, 4]}, {"id": "returns", "label": "Returns this week", "count": 6, "deltaPercent": 2, "deltaLabel": "vs last week", "iconKey": "return-arrow", "trend": [2, 3, 2, 4, 3, 4, 5]}]"></bz-seller-stat-cards>
```

## Theming

Every component reads the same `--bz-*` CSS custom properties, so
one theme block on the host page restyles the library, including
dark mode. Each file also carries its own token alias block with
light values and a dark override, so a single copied file follows
the operating-system colour scheme with no host theme at all.
The `theme` attribute (`system`, `light`, `dark`) selects the
standalone scheme per component. One known limit, recorded in the
redesign rulings: an explicit theme attribute does not override
host-set `--bz-*` tokens on ancestors, so a host theme wins over
the per-component attribute where both are set.

The token record in `manifest/tokens.json` holds 41 colour
tokens and 8 non-colour families, spending 49 of 52 semantic
slots under the counting rule recorded in that file. The full
table with light and dark values lives in the token manifest and
on the showcase foundations colour page; this README does not
duplicate values that would drift. No hex value appears in this
section on purpose.

| Family | Members in manifest |
| --- | ---: |
| Colour semantic tokens | 41 |
| Spacing scale | 15 |
| Radius scale (incl. legacy --bz-radius) | 9 |
| Shadow scale (incl. legacy --bz-shadow) | 8 |
| Control-height family | 5 |
| Motion family (durations, easings, loop periods) | 11 |
| Typography family | 3 |
| Shell geometry family | 11 |
| Z-index band family | 7 |

```css
:root {
  --bz-radius-lg: 8px;
}
```

Colour tokens form contrast-checked pairs (text on surface,
on-primary on primary, and so on). Overriding one side of a pair
without the other can break the contrast the library checks in
CI; the foundations page lists the pairs. The example above
overrides a non-colour token for that reason.

## Events

Components emit `CustomEvent`s named `bz-<entity>-<verb>` from a
closed verb list recorded in `manifest/events.json`. Events bubble
and are composed, so one listener on `document` can coordinate a
page. Payloads live on `event.detail`, identity first and
unlocalised. Change events carry value and previous value.

Some payloads carry sensitive values. Do not log `event.detail`
wholesale. The API reference marks every never-log event, and
`docs/privacy.md` lists the sensitive carriers and the redaction
spelling. Two showcase-internal events exist for the documentation
site itself; they are declared in the event manifest under a
showcase-internal section and are not component API.

## Icons

Icons are custom-drawn inline SVG from a closed registry: 177 keys
in 185 entries in `manifest/icons.json`, with a recorded
right-to-left flip decision per entry. There is no emoji anywhere
in the library, the showcase, or this README, and no icon font and
no external image. Hosts pass icon keys; an unknown key renders
the generic fallback. 4 entries are composition keys with
no standalone body by design; used alone they render the generic
fallback, as their manifest notes state.

## Bangla, numerals, and RTL status

Bangla strings are drafted but not yet speaker-reviewed. Every
redesigned component declares `BN_REVIEWED = false`, and until
review is recorded, Bangla mode shows labelled English fallback
rather than draft Bangla presented as final. English is the
built-in catalog and the fallback for every missing string. No
claim of native-speaker review is made anywhere in this README,
and unreviewed strings count as untranslated.

Language and numerals are separate axes. By default, prices,
one-time codes, phone numbers, and identifiers use Latin digits;
prose counts and dates in Bangla mode use Bengali digits. Amounts
are integer poisha, grouped in lakh style, with the taka symbol
prefixed and no space. Dates and times render in the Asia/Dhaka
timezone on the Gregorian calendar. There is one currency,
Bangladeshi taka (BDT); there is no conversion, and where a
`currency` attribute survives it is an ISO code with a mechanical
`BDT` default and other values are invalid.

Right-to-left layout is a test mode, not a locale. Layout mirrors
through logical properties and directional icons flip from the
registry, but there is no Arabic or Urdu catalog, and strings
stay in the resolved English or Bangla catalog. Do not ship an
RTL locale on the strength of this mode. There is no third
language, no Bangla or Hijri calendar date, and no locale
detection from browser language, IP, or device timezone: the
host declares language and numerals, and the library resolves
what was declared.

## Accessibility

Accessibility is checked per component in CI. No whole-library
level is claimed and no audit result is asserted. What follows is
what is checked, and the known limits.

- Interactive targets at least 44px, checked by validator layout
  rules and browser-check geometry assertions.
- A visible focus indicator on every interactive element,
  including programmatic focus after route and dialog changes.
- Keyboard operation for interactive components, with roving
  tabindex where the pattern requires it, exercised through the
  interaction declarations in each manifest.
- Colour is never the only signal; state also changes shape,
  icon, weight, or text. Forced-colors blocks are checked by the
  validator.
- Text and non-text contrast pairs are computed in CI for light
  and dark themes, with named exemptions recorded in the
  redesign rulings, including simulated colour-vision exceptions
  for a small number of dark-theme sale and focus pairs.
- Reduced-motion behaviour with end-state parity: the motion
  reset block is checked statically, end states in the browser
  check.
- Live regions for toasts, cart changes, and form errors;
  loading placeholders expose one status, not decorative noise.

Known limits are recorded per component in the `knownLimits`
entries of each manifest file and are not curated down here.
Recurring kinds: size measurements above the original design
tiers (see Verification), the theme-attribute precedence limit
named under Theming, and host obligations that no component can
enforce, such as placement caps for trust claims. Report an
accessibility problem through the repository issues page; no
response time is promised.

## Browser support

Components use native custom elements, shadow DOM, ES modules,
container queries, and logical CSS properties. There are no
polyfills and no transpilation. A browser without those platform
features will not run the components.

| Evidence | What CI exercises |
| --- | --- |
| Engine | Headless Chromium through Playwright, pinned as a devDependency |
| Viewports | 390x844 and 1440x900 |
| Assertions | Console errors, page errors, failed requests, horizontal overflow, dead and broken links, declared component interactions |

CI exercises Chromium only. Other engines are expected to work
where they implement the platform features above, but they are
unverified until they join the CI matrix, and this table will
say so when they do.

## Privacy

BazaarUI components collect nothing and phone home never. A
component makes no network requests of its own, sets no cookies,
writes no storage, reads no fingerprinting signals, and contains
no analytics, beacons, or error reporting. You supply data
through attributes and properties; the component renders it and
emits intent events back to your page. What you store, log, or
send after that is yours to govern.

Sensitive values (one-time codes, phone numbers, email addresses,
postal addresses, search queries, typed coupon codes, payment
references) are never reflected to attributes, never persisted
by the component, and leave it only through declared never-log
events. Never log those events, put them in a URL, or forward
them to analytics. The event table marks every never-log event.

Shadow DOM is not a privacy boundary, masking is presentation
rather than security, and pseudonymous or guest data is not
anonymous. The host obligations checklist and data-inventory
template in the privacy doc state what a deployment must still
do itself.

The full contract is `docs/privacy.md`. The showcase stores
exactly five preference keys, written only when a visitor
changes a display toggle, and runs no analytics and sets no
cookies.

## Verification

A static README cannot assert that CI is green for the commit a
reader is viewing. It can state what CI runs and link to the
runs, which the top of this file does.

The CI workflow runs three jobs on push and pull request:

- Validate components and registries: the validator in
  `tools/validate.mjs`, plus icon registry, token audit, API
  manifest, event manifest, and numerals drift checks.
- Size report: per-component raw and gzip sizes with caps and
  headroom printed, as targets under the recorded size ruling.
- Browser check (mobile + desktop): `tools/browser-check.mjs`
  serves the showcase on localhost and drives headless Chromium
  at the viewports in the evidence table above.

The showcase deploys to GitHub Pages from the main branch only
after validation passes, and the Pages workflow verifies the
live site and a fresh-download smoke check after deploy.
Playwright is a pinned devDependency for CI; components and the
showcase have zero dependencies and consumers install nothing.

Run the validator locally with:

```text
node --experimental-vm-modules tools/validate.mjs
```

Size honesty: single-file completeness costs bytes. The
validator summary measured the library at 655,515 gzip bytes in
total on 2026-12-25, across all 42 component files including
the `bz-image-gallery` replacement, with per-component caps
re-ratified from the measured corpus (measured size plus
headroom) rather than the original design tiers. Treat that
figure as a dated measurement of that tree, not a promise
about the next commit;
the size report job prints the measurement for any commit.
Copying one component ships only that file, which is the size
story a consumer actually pays.

## Repository layout

```text
components/   one self-contained .js file per component; the library
index.html    showcase shell, loading components as a consumer would
showcase/     hash-routed documentation showcase modules and data
manifest/     machine-readable component, group, token, icon, event,
              numerals, and proposed-component records
docs/         migration guide, privacy contract, claim register, and
              the redesign program record under docs/redesign/
tools/        validator, browser check, and registry drift checks; CI only
README.md, CHANGELOG.md, LICENSE
```

## Contributing

One file per component is the defining rule. A new component is
a single self-contained file in `components/` with zero imports,
shadow DOM, semantic `--bz-*` tokens, icon keys from the
manifest, and a documentation header, plus one manifest entry
with purpose, attributes, events, states, and a canonical
example. The validator enforces the structure; the showcase
index, detail page, and the tables in this README regenerate
from the manifest.

Copy rules are enforced, not advisory: zero emoji, icon keys
only, banned claim vocabulary, and claim gating for any new
factual sentence in this README. Every quantitative or quality
claim above is registered in `docs/claim-register.md` with its
evidence pointer; a claim not in the register does not ship.
The migration guide for the breaking redesign is
`docs/migration-api.md`.

## Licence

MIT, copyright 2026 turjaun985123. See [LICENSE](LICENSE).

Design variants: set `variant` to one of these values:

```text
loud-bazaar premium-river neo-brutal rickshaw-art swiss-grid night-market deal-machine soft-clay
```

Absent or unknown values render the default design unchanged,
and every variant keeps the same attributes, events, slots and
parts contract.

```html
<bz-empty-state variant="loud-bazaar" kind="cart" reason="first-run"></bz-empty-state>
```
