# BazaarUI

**Single-file Web Components for ecommerce marketplaces — copy one file, drop one tag, ship.**

[![CI](https://github.com/turjaun985123/bazaar-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/turjaun985123/bazaar-ui/actions/workflows/ci.yml)
[![Deploy showcase to GitHub Pages](https://github.com/turjaun985123/bazaar-ui/actions/workflows/pages.yml/badge.svg)](https://github.com/turjaun985123/bazaar-ui/actions/workflows/pages.yml)

**Live showcase:** https://turjaun985123.github.io/bazaar-ui/

BazaarUI is a framework-agnostic UI/UX component library for ecommerce
marketplaces: product cards, cart drawers, checkout forms, flash-sale
countdowns, order tracking, and everything around them. Every component is
**one self-contained `.js` file** — no dependencies, no build step, no
framework lock-in. It works the same in React, Vue, Laravel, Rails, or a
plain HTML page.

## Why single-file?

- **Copy one file, drop one tag.** No package to install, no bundler config,
  no version conflicts. If you only need a product card, you ship only the
  product card.
- **Zero dependencies.** Each file defines exactly one custom element and
  imports nothing. There is nothing to break when a transitive dependency
  changes.
- **Readable source.** A component is small enough to read end to end, audit,
  and adapt. Fork a file and make it yours.
- **Framework-agnostic.** Standard Web Components with attributes, slots, and
  `CustomEvent`s — the platform is the API.

## Quick start

1. Copy the component file you need into your project, e.g.
   `components/product-card.js`.
2. Load it with a module script tag.
3. Use the element, and listen for its events.

```html
<script type="module" src="components/product-card.js"></script>

<bz-product-card
  product-id="p-101"
  name="Wireless Earbuds Pro"
  price="1249" old-price="1999" currency="৳"
  rating="4.6" reviews="2314" seller="TechBazaar BD"
  badge="-38%" stock="in" image="earbuds.jpg">
</bz-product-card>

<script>
  document.addEventListener('bz-add-to-cart', (event) => {
    console.log('Added to cart:', event.detail);
  });
</script>
```

That is the whole integration. Load as many or as few components as your
page needs; each one registers itself exactly once, so including a file
twice is harmless.

Structured data (lists, options, steps) is passed as JSON in an attribute:

```html
<script type="module" src="components/category-rail.js"></script>

<bz-category-rail items='[
  {"label":"All","icon":"🛍️","active":true},
  {"label":"Electronics","icon":"🎧"},
  {"label":"Fashion","icon":"👕"}
]'></bz-category-rail>
```

## Components

32 components in five groups. Every tag below is a live, interactive demo in
the [showcase](https://turjaun985123.github.io/bazaar-ui/).

### Navigation & Layout

| Tag | File | What it does |
| --- | --- | --- |
| `bz-market-header` | `components/market-header.js` | Sticky header with brand, search slot, wishlist/cart badges, account action |
| `bz-category-rail` | `components/category-rail.js` | Scrolling category chips with icons |
| `bz-breadcrumb-trail` | `components/breadcrumb-trail.js` | Accessible breadcrumb path |
| `bz-mobile-bottom-nav` | `components/mobile-bottom-nav.js` | App-style bottom navigation with badges |
| `bz-market-footer` | `components/market-footer.js` | Footer with brand, note, and link columns |

### Discovery

| Tag | File | What it does |
| --- | --- | --- |
| `bz-search-bar` | `components/search-bar.js` | Search input with suggestion dropdown |
| `bz-filter-panel` | `components/filter-panel.js` | Category filters plus price range |
| `bz-sort-select` | `components/sort-select.js` | Sort-order dropdown for listings |
| `bz-pagination-bar` | `components/pagination-bar.js` | Windowed page navigation |
| `bz-flash-sale-countdown` | `components/flash-sale-countdown.js` | Ticking flash-sale countdown banner |
| `bz-promo-banner` | `components/promo-banner.js` | Campaign banner with CTA and dismiss |

### Product

| Tag | File | What it does |
| --- | --- | --- |
| `bz-product-card` | `components/product-card.js` | Listing card: price, rating, seller, stock, wishlist, add to cart |
| `bz-price-tag` | `components/price-tag.js` | Price with old price and discount percentage |
| `bz-rating-stars` | `components/rating-stars.js` | Star rating, display or interactive |
| `bz-image-gallery` | `components/image-gallery.js` | Product image viewer with thumbnails |
| `bz-variant-picker` | `components/variant-picker.js` | Size/colour option chips with swatches |
| `bz-quantity-stepper` | `components/quantity-stepper.js` | Bounded minus/plus quantity control |
| `bz-seller-card` | `components/seller-card.js` | Shop identity with follow, chat, and visit actions |
| `bz-review-card` | `components/review-card.js` | Customer review with helpful vote |
| `bz-qa-item` | `components/qa-item.js` | Product question and answer with helpful vote |

### Cart & Checkout

| Tag | File | What it does |
| --- | --- | --- |
| `bz-cart-line-item` | `components/cart-line-item.js` | Cart row with quantity stepper and remove |
| `bz-cart-drawer` | `components/cart-drawer.js` | Slide-over cart with free-shipping progress |
| `bz-coupon-box` | `components/coupon-box.js` | Promo-code entry with success/error states |
| `bz-price-summary` | `components/price-summary.js` | Subtotal, delivery, discount, and grand total |
| `bz-delivery-options` | `components/delivery-options.js` | Delivery speeds with charges and estimates |
| `bz-address-form` | `components/address-form.js` | Delivery address form with district select |
| `bz-payment-picker` | `components/payment-picker.js` | Cash on delivery, mobile banking, and card options |
| `bz-otp-input` | `components/otp-input.js` | One-time-code boxes with auto-advance and paste |

### Feedback & State

| Tag | File | What it does |
| --- | --- | --- |
| `bz-toast-stack` | `components/toast-stack.js` | Corner notifications via `push()` |
| `bz-skeleton-card` | `components/skeleton-card.js` | Shimmering loading placeholders |
| `bz-empty-state` | `components/empty-state.js` | Empty cart/search placeholder with CTA |
| `bz-order-timeline` | `components/order-timeline.js` | Placed → packed → shipped → delivered tracker |

## Theming

Every component reads the same `--bz-*` CSS custom properties (with
built-in fallbacks), so one `:root` block re-themes the whole library —
including dark mode:

```css
:root {
  --bz-primary: #7c3aed;
  --bz-radius: 16px;
}
```

| Token | Default | Used for |
| --- | --- | --- |
| `--bz-primary` | `#0f766e` | Primary actions, links, active states |
| `--bz-primary-hover` | `#115e59` | Primary hover state |
| `--bz-on-primary` | `#fff` | Text/icons on primary surfaces |
| `--bz-accent` | `#f59e0b` | Highlights, badges, sale accents |
| `--bz-bg` | `#fff` | Page background |
| `--bz-surface` | `#fff` | Card and panel background |
| `--bz-surface-muted` | `#f1f5f9` | Muted fills, placeholders, chips |
| `--bz-text` | `#0f172a` | Primary text |
| `--bz-text-muted` | `#64748b` | Secondary text |
| `--bz-border` | `#e2e8f0` | Borders and dividers |
| `--bz-success` | `#16a34a` | Success states |
| `--bz-warning` | `#d97706` | Warning states |
| `--bz-danger` | `#dc2626` | Error and destructive states |
| `--bz-radius` | `12px` | Corner radius |
| `--bz-shadow` | `0 12px 32px rgb(15 23 42 / 0.16)` | Elevated surfaces (drawer, toasts) |
| `--bz-font` | `system-ui, …` | Font stack |

Currency defaults to ৳ (Bangladeshi taka) wherever a component shows a
price; pass `currency` to change it.

## Events convention

Components communicate through `CustomEvent`s named `bz-<thing>-<verb>`
(`bz-add-to-cart`, `bz-filter-change`, `bz-otp-complete`, …). Events bubble
and are composed, so one listener on `document` can coordinate a whole page —
the showcase wires its header badge, toast stack, and cart drawer exactly
that way. Payloads live on `event.detail`. Each component file documents its
own attributes, methods, and events in a header comment, and the showcase
renders the same reference from `showcase/registry.js`.

## Accessibility

- Semantic elements and ARIA where the platform needs help: live regions on
  toasts, `aria-current="step"` on the order timeline, labelled controls
  throughout.
- Visible `:focus-visible` rings and full keyboard operation for
  interactive components.
- `prefers-reduced-motion` disables shimmer, pulse, and slide animations.
- Loading placeholders expose a single "Loading" status to assistive
  technology instead of decorative noise.

## Browser support

Evergreen browsers with Web Components support: current Chrome, Edge,
Firefox, and Safari. No polyfills, no transpilation — components use native
custom elements, shadow DOM, and ES modules.

## Repository layout

```
components/     one self-contained .js file per component (the library)
index.html      showcase page, loading components as a consumer would
showcase/       registry, styles, and demo wiring for the showcase
tools/          validate.mjs + browser-check.mjs — checks, run in CI
package.json    dev-only Playwright pin for the CI browser check
```

`node --experimental-vm-modules tools/validate.mjs` verifies that every
component parses as an ES module, registers exactly one `bz-` tag matching
its file name, imports nothing, and is listed in the registry, this README,
and the showcase.

## Verification

CI runs two jobs on every push and pull request:

- **Validate** — the structural checks above.
- **Browser check** — `tools/browser-check.mjs` serves the showcase on
  localhost and drives headless Chromium (Playwright) at 390×844 and
  1440×900, asserting zero console errors, page errors, and failed
  requests; no horizontal overflow at either width; zero dead links
  (`href="#"`) and zero broken in-page anchors, including inside shadow
  DOM; cart badges starting empty and reading 1 after add-to-cart, with a
  toast; the cart drawer opening and closing; the dark-mode toggle
  flipping both ways; and component search filtering. Mobile and desktop
  screenshots are uploaded as CI artifacts.

Playwright is a **devDependency for CI only** (`package.json`): the
components and the showcase remain zero-dependency with no build step, and
consumers never install anything. The showcase deploys to GitHub Pages
from `main` only after validation passes.

## Roadmap

- React and Vue wrapper packages with typed props for each element.
- Internationalisation: locale-aware number/currency formatting and
  translatable built-in labels.
- More components: comparison table, recently-viewed rail, stock alert,
  address book, and seller dashboard widgets.

## Contributing

The one rule that defines BazaarUI: **one file per component**. A new
component is a single self-contained file in `components/` — zero imports,
shadow DOM, `--bz-*` tokens with fallbacks, a documentation header comment —
plus one entry in `showcase/registry.js`, one row in this README, and one
script tag in `index.html`. The validator enforces the structure; if it
passes, the showcase picks your component up automatically.

## License

[MIT](LICENSE) © 2026 turjaun985123
