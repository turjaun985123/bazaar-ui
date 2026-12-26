# BazaarUI design-variant program

Owner standing order 2026-12-26: add the same eight design
identities to every component, without asking per component.
Identities: loud-bazaar, premium-river, neo-brutal, rickshaw-art,
swiss-grid, night-market, deal-machine, soft-clay. Selected with
the `variant` attribute; where `variant` already carries
presentation values, the design values extend that enum and use
the default presentation (R-31 pattern). Absent or unknown values
render the current default design unchanged. Every variant keeps
the same attributes, events, slots and parts contract.

Status key: done = variants live and CI green; in-progress =
being implemented; pending = not started.

## Navigation (6)

- market-header: done
- category-menu: pending
- category-rail: done
- breadcrumb-trail: pending
- mobile-bottom-nav: pending
- market-footer: pending (priority: Nook need)

## Discovery (9)

- search-bar: pending
- filter-panel: pending
- filter-chips: pending
- sort-select: pending
- results-toolbar: pending
- pagination-bar: pending
- load-more: pending
- flash-sale-countdown: pending (variant enum exists:
  standalone, banner)
- promo-banner: pending (variant enum exists: hero, split, slim,
  inline, coupon, neutral)

## Product (11)

- product-card: done
- price-tag: pending
- rating-stars: pending
- stock-status: pending
- image-gallery: pending
- variant-picker: pending
- quantity-stepper: pending
- seller-card: pending
- review-card: pending
- qa-item: pending
- sticky-buy-bar: pending

## Cart (4)

- cart-line-item: pending
- cart-drawer: in-progress
- coupon-box: pending
- price-summary: pending (variant enum exists: cart, checkout,
  confirmation)

## Checkout (3)

- checkout-section: pending
- delivery-options: pending
- payment-picker: pending

## Forms (4)

- address-form: pending
- phone-field: pending
- otp-input: pending
- error-summary: pending

## Orders (2)

- order-lookup: pending
- order-timeline: pending

## Feedback (3)

- toast-stack: pending
- skeleton-card: pending
- empty-state: pending

Total: 42 components. Done 3, in-progress 1, pending 38.
Groups push in order: cart-drawer, navigation, discovery,
product, cart and checkout, forms/orders/feedback. Each push is
watched to CI and Pages verdicts before the next group starts.
