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
- category-menu: done
- category-rail: done
- breadcrumb-trail: done
- mobile-bottom-nav: done
- market-footer: done (priority: Nook need)

## Discovery (9)

- search-bar: done
- filter-panel: done
- filter-chips: done
- sort-select: done
- results-toolbar: done
- pagination-bar: done
- load-more: done
- flash-sale-countdown: done (variant enum exists:
  standalone, banner)
- promo-banner: done (variant enum exists: hero, split, slim,
  inline, coupon, neutral)

## Product (11)

- product-card: done
- price-tag: done
- rating-stars: done
- stock-status: done
- image-gallery: done
- variant-picker: done
- quantity-stepper: done
- seller-card: done
- review-card: done
- qa-item: done
- sticky-buy-bar: done

## Cart (4)

- cart-line-item: done
- cart-drawer: done
- coupon-box: done
- price-summary: done (variant enum exists: cart, checkout,
  confirmation)

## Checkout (3)

- checkout-section: done
- delivery-options: done
- payment-picker: done

## Forms (4)

- address-form: done
- phone-field: done
- otp-input: pending
- error-summary: pending

## Orders (2)

- order-lookup: pending
- order-timeline: pending

## Feedback (3)

- toast-stack: pending
- skeleton-card: pending
- empty-state: pending

Total: 42 components. Done 35, pending 7.
Groups push in order: cart-drawer, navigation, discovery,
product, cart and checkout, forms/orders/feedback. Each push is
watched to CI and Pages verdicts before the next group starts.
