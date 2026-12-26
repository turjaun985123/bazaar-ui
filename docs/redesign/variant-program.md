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
- otp-input: done
- error-summary: done

## Orders (2)

- order-lookup: done
- order-timeline: done

## Feedback (3)

- toast-stack: done
- skeleton-card: done
- empty-state: done

Total: 42 components. Done 42, pending 0.
Groups push in order: cart-drawer, navigation, discovery,
product, cart and checkout, forms/orders/feedback. Each push is
watched to CI and Pages verdicts before the next group starts.

## Reference-idea audit (2026-12-26)

All 42 components carry the eight identities. Identities differ by
shape and type, not recolour only: arch forms, serif editorial,
hard-shadow stickers, painted bands, square ruled grid, neon
gradient glass, dense orange deal layout, warm clay rounding.
Small components (price-tag, stock-status, skeleton-card) express
identity through shape/colour only where no type surface exists;
that is the honest limit. Reference mapping is recorded in
docs/licences.md. Sprint catalogue gate: no bulk merge; cherry-pick
one component at a time, footer first; eight exact tag collisions
(bz-product-card, bz-category-rail, bz-search-bar, bz-address-form,
bz-load-more, bz-promo-banner, bz-review-card, bz-variant-picker)
must be renamed or dropped before any use, never co-loaded. Repo
8-variant line is the identity line.

## Tier2 seller/admin (new components)

- seller-stat-cards: done

## Core-set reference polish (2026-12-26 correction)

Owner verdict: demo looked backdated; reference work not believable.
Tier2 expansion paused after seller-stat-cards (orders table,
product-form fields, payout card, moderation queue and seller
sidebar are not built). Reference study recorded in
`docs/reference-study.md`. Small core set first, default design
improved, show before scaling:

- product-card: default polish proof piece (this push)
- market-header: pending owner judgement on proof piece
- category-rail: pending
- cart-drawer: pending
- market-footer: pending
- search-bar: pending
- price-summary: pending
- seller-stat-cards: pending
