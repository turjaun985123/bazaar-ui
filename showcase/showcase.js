/**
 * BazaarUI showcase.
 *
 * Renders navigation, sections, snippets, and attribute/event tables from
 * registry.js, and wires every live demo. The page-level header, cart
 * drawer, and toast stack are cross-wired: adding any product updates the
 * cart badge, shows a toast, and fills the drawer.
 */
import { COMPONENTS, CATEGORIES } from './registry.js';

const esc = (value) => String(value ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;');

const jsonAttr = (value) => esc(JSON.stringify(value));

/** Generated placeholder artwork: gradient + glyph + label, as a data URI. */
function svgImage(label, glyph, from, to) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>
    </linearGradient></defs>
    <rect width="640" height="480" fill="url(#g)"/>
    <circle cx="520" cy="80" r="150" fill="#ffffff" opacity="0.14"/>
    <circle cx="90" cy="420" r="120" fill="#ffffff" opacity="0.10"/>
    <text x="320" y="255" font-size="150" text-anchor="middle">${glyph}</text>
    <text x="320" y="400" font-family="system-ui, sans-serif" font-size="34" font-weight="700"
      fill="#ffffff" text-anchor="middle">${esc(label)}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function avatarImage(initials, from, to) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>
    </linearGradient></defs>
    <rect width="160" height="160" fill="url(#g)"/>
    <text x="80" y="102" font-family="system-ui, sans-serif" font-size="58" font-weight="700"
      fill="#ffffff" text-anchor="middle">${esc(initials)}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const PRODUCTS = [
  {
    id: 'p-101', name: 'Wireless Earbuds Pro', price: 1249, oldPrice: 1999,
    rating: 4.6, reviews: 2314, seller: 'TechBazaar BD', badge: '-38%',
    stock: 'in', glyph: '🎧', from: '#0f766e', to: '#134e4a',
  },
  {
    id: 'p-102', name: 'Cotton Panjabi — Eid Edition', price: 1450, oldPrice: 2200,
    rating: 4.8, reviews: 864, seller: 'Dhaka Fashion House', badge: 'Eid Sale',
    stock: 'low', glyph: '👕', from: '#b45309', to: '#92400e', wishlisted: true,
  },
  {
    id: 'p-103', name: 'Smart Watch Series 8', price: 2899, oldPrice: 4500,
    rating: 4.4, reviews: 5120, seller: 'Gadget Ghor', badge: 'Official',
    stock: 'out', glyph: '⌚', from: '#1d4ed8', to: '#1e3a8a',
  },
];
for (const product of PRODUCTS) {
  product.image = svgImage(product.name.split('—')[0].trim(), product.glyph, product.from, product.to);
}

const money = (amount) => `৳${Number(amount || 0).toLocaleString('en-IN')}`;

/* ------------------------------------------------------- page-level cart */
const toasts = document.querySelector('#global-toasts');
const drawer = document.querySelector('#global-drawer');
const cart = new Map(); // product id -> { ...product, quantity }

function toast(options) {
  toasts?.push?.(options);
}

function cartTotals() {
  let count = 0;
  let subtotal = 0;
  for (const item of cart.values()) {
    count += item.quantity;
    subtotal += item.price * item.quantity;
  }
  return { count, subtotal };
}

function renderCart() {
  const { count, subtotal } = cartTotals();
  for (const header of document.querySelectorAll('bz-market-header')) {
    header.setAttribute('cart-count', String(count));
  }
  // Every cart badge on the page reads the same cart state — including the
  // mobile bottom nav demo, whose Cart badge is live, not seeded.
  for (const nav of document.querySelectorAll('bz-mobile-bottom-nav')) {
    nav.items = nav.items.map((item) => (item && item.label === 'Cart'
      ? { ...item, badge: count }
      : item));
  }
  if (!drawer) return;
  drawer.setAttribute('subtotal', String(subtotal));
  if (!cart.size) {
    drawer.innerHTML = ''; // the drawer renders its own empty state
    return;
  }
  drawer.innerHTML = [...cart.values()].map((item) => `
    <bz-cart-line-item
      product-id="${esc(item.id)}" name="${esc(item.name)}"
      variant="${esc(item.variant || '')}"
      price="${item.price}" old-price="${item.oldPrice || ''}"
      quantity="${item.quantity}" currency="৳"
      image="${esc(item.image || '')}"></bz-cart-line-item>`).join('');
}

function openDrawer() {
  if (typeof drawer?.show === 'function') drawer.show();
  else drawer?.setAttribute('open', '');
}

function closeDrawer() {
  if (typeof drawer?.close === 'function') drawer.close();
  else drawer?.removeAttribute('open');
}

function addToCart(product) {
  const existing = cart.get(product.id);
  if (existing) existing.quantity += 1;
  else cart.set(product.id, { ...product, quantity: 1 });
  renderCart();
  toast({
    type: 'success',
    title: 'Added to cart',
    message: `${product.name} · ${money(product.price)}`,
    actionLabel: 'View cart',
  });
}

document.addEventListener('bz-add-to-cart', (event) => {
  const detail = event.detail ?? {};
  const source = event.target;
  const id = detail.productId ?? detail.id ?? detail['product-id']
    ?? source.getAttribute?.('product-id') ?? 'p-101';
  const known = PRODUCTS.find((p) => p.id === id);
  addToCart({
    id,
    name: detail.name ?? source.getAttribute?.('name') ?? known?.name ?? 'Product',
    price: Number(detail.price ?? source.getAttribute?.('price') ?? known?.price ?? 0),
    oldPrice: Number(detail.oldPrice ?? source.getAttribute?.('old-price') ?? known?.oldPrice ?? 0),
    image: detail.image ?? source.getAttribute?.('image') ?? known?.image ?? '',
    variant: detail.variant ?? '',
  });
});

document.addEventListener('bz-cart-click', openDrawer);
document.addEventListener('bz-toast-action', openDrawer);
document.addEventListener('bz-wishlist-click', () => toast({
  type: 'info', title: 'Wishlist', message: 'You have 3 saved items waiting for a price drop.',
}));
document.addEventListener('bz-account-click', () => toast({
  type: 'info', title: 'Account', message: 'Sign-in is disabled in this showcase.',
}));
document.addEventListener('bz-logo-click', () => {
  document.querySelector('#top')?.scrollIntoView({ behavior: 'smooth' });
});
document.addEventListener('bz-checkout-click', () => {
  const { count, subtotal } = cartTotals();
  if (!count) {
    toast({ type: 'error', title: 'Cart is empty', message: 'Add a product before checking out.' });
    return;
  }
  closeDrawer();
  toast({
    type: 'success',
    title: 'Order placed',
    message: `${count} item${count === 1 ? '' : 's'} · ${money(subtotal)} · Cash on delivery. Dhonnobad!`,
  });
  cart.clear();
  renderCart();
});
document.addEventListener('bz-continue-shopping', closeDrawer);
document.addEventListener('bz-empty-cta', (event) => {
  if (drawer?.contains(event.target)) {
    closeDrawer();
    document.querySelector('#bz-product-card')?.scrollIntoView({ behavior: 'smooth' });
  }
});
document.addEventListener('bz-quantity-change', (event) => {
  if (!drawer?.contains(event.target)) return;
  const id = event.detail?.productId ?? event.detail?.id
    ?? event.target.getAttribute?.('product-id');
  const quantity = Number(event.detail?.quantity ?? event.detail?.value
    ?? event.target.getAttribute?.('quantity'));
  const item = cart.get(id);
  if (!item || !Number.isFinite(quantity)) return;
  if (quantity <= 0) cart.delete(id);
  else item.quantity = quantity;
  renderCart();
});
document.addEventListener('bz-remove-item', (event) => {
  if (!drawer?.contains(event.target)) return;
  const id = event.detail?.productId ?? event.detail?.id
    ?? event.target.getAttribute?.('product-id');
  const item = cart.get(id);
  cart.delete(id);
  renderCart();
  toast({
    type: 'info', title: 'Removed from cart',
    message: item ? item.name : 'Item removed.',
  });
});

/* ------------------------------------------------------------ demo builders */
function wrap(className, html) {
  const element = document.createElement('div');
  if (className) element.className = className;
  element.innerHTML = html;
  return element;
}

const DEMOS = {
  'bz-market-header': () => wrap('', `
    <p class="demo-note">The same header runs the mini storefront at the top of this page — its cart badge is live.</p>
    <bz-market-header brand="Bazaar" cart-count="0" wishlist-count="3" account-label="Sign in">
      <bz-search-bar slot="search" placeholder="Search products, brands and shops"
        suggestions='${jsonAttr(['wireless earbuds', 'smart watch', 'cotton panjabi', 'rice cooker'])}'></bz-search-bar>
    </bz-market-header>`),

  'bz-category-rail': () => wrap('', `
    <bz-category-rail items='${jsonAttr([
      { label: 'All', icon: '🛍️', active: true },
      { label: 'Electronics', icon: '🎧' },
      { label: 'Fashion', icon: '👕' },
      { label: 'Groceries', icon: '🥬' },
      { label: 'Home & Living', icon: '🛋️' },
      { label: 'Beauty', icon: '💄' },
      { label: 'Sports', icon: '🏏' },
      { label: 'Books', icon: '📚' },
    ])}'></bz-category-rail>`),

  'bz-breadcrumb-trail': () => wrap('', `
    <bz-breadcrumb-trail items='${jsonAttr([
      { label: 'Home', href: '#top' },
      { label: 'Electronics', href: '#bz-category-rail' },
      { label: 'Audio', href: '#bz-product-card' },
      { label: 'Wireless Earbuds Pro' },
    ])}'></bz-breadcrumb-trail>`),

  'bz-mobile-bottom-nav': () => wrap('demo-narrow', `
    <p class="demo-note">Shown inside a phone-width frame; in production it pins to the bottom of the screen. Its Cart badge is live — add a product and watch it count.</p>
    <bz-mobile-bottom-nav active="Home" items='${jsonAttr([
      { label: 'Home', icon: '🏠' },
      { label: 'Categories', icon: '🧭' },
      { label: 'Cart', icon: '🛒' },
      { label: 'Account', icon: '👤' },
    ])}'></bz-mobile-bottom-nav>`),

  'bz-market-footer': () => wrap('', `
    <bz-market-footer brand="Bazaar"
      note="© 2026 Bazaar. Cash on delivery across Bangladesh."
      columns='${jsonAttr([
        { title: 'Shop', links: [
          { label: 'Flash sale', href: '#bz-flash-sale-countdown' },
          { label: 'New arrivals', href: '#bz-product-card' },
          { label: 'Best sellers', href: '#bz-rating-stars' }] },
        { title: 'Help', links: [
          { label: 'Track order', href: '#bz-order-timeline' },
          { label: 'Returns', href: '#bz-empty-state' },
          { label: 'Delivery charges', href: '#bz-delivery-options' }] },
        { title: 'Company', links: [
          { label: 'About us', href: '#top' }, { label: 'Sell on Bazaar', href: '#bz-seller-card' },
          { label: 'Careers' }] },
      ])}'></bz-market-footer>`),

  'bz-search-bar': () => {
    const element = wrap('demo-medium', `
      <p class="demo-note">Type “wire” or “smart” to see suggestions, then submit.</p>
      <bz-search-bar placeholder="Search products, brands and shops"
        suggestions='${jsonAttr(['wireless earbuds', 'wireless speaker', 'smart watch', 'smart TV 43 inch', 'cotton panjabi', 'rice cooker 1.8L'])}'></bz-search-bar>`);
    element.addEventListener('bz-search', (event) => toast({
      type: 'info', title: 'Searching', message: `Results for “${event.detail?.query ?? event.detail?.value ?? ''}”`,
    }));
    return element;
  },

  'bz-filter-panel': () => wrap('demo-narrow', `
    <bz-filter-panel currency="৳" min-price="200" max-price="5000"
      categories='${jsonAttr(['Audio', 'Wearables', 'Home Appliances', 'Fashion'])}'></bz-filter-panel>`),

  'bz-sort-select': () => wrap('demo-narrow', `
    <bz-sort-select value="relevance" options='${jsonAttr([
      { value: 'relevance', label: 'Best match' },
      { value: 'price-asc', label: 'Price: low to high' },
      { value: 'price-desc', label: 'Price: high to low' },
      { value: 'rating', label: 'Highest rated' },
      { value: 'newest', label: 'Newest first' },
    ])}'></bz-sort-select>`),

  'bz-pagination-bar': () => wrap('', `
    <bz-pagination-bar page="3" total-pages="12"></bz-pagination-bar>`),

  'bz-flash-sale-countdown': () => wrap('', `
    <bz-flash-sale-countdown heading="⚡ Flash Sale ends in" seconds="7325"></bz-flash-sale-countdown>`),

  'bz-promo-banner': () => {
    const element = wrap('', '');
    const render = () => {
      element.innerHTML = `
        <bz-promo-banner heading="Eid Sale — up to 60% off"
          subheading="Extra 10% with code BAZAAR10. Cash on delivery available nationwide."
          cta-label="Shop the sale" href="#bz-product-card" dismissible></bz-promo-banner>
        <p class="demo-note" style="margin-top:12px">
          Dismiss it, then <button type="button" class="demo-button secondary" data-reset>show it again</button>
        </p>`;
      element.querySelector('[data-reset]').addEventListener('click', render);
    };
    render();
    return element;
  },

  'bz-product-card': () => wrap('demo-grid', PRODUCTS.map((p) => `
    <bz-product-card product-id="${p.id}" name="${esc(p.name)}"
      price="${p.price}" old-price="${p.oldPrice}" currency="৳"
      rating="${p.rating}" reviews="${p.reviews}" seller="${esc(p.seller)}"
      badge="${esc(p.badge)}" stock="${p.stock}" ${p.wishlisted ? 'wishlisted' : ''}
      image="${esc(p.image)}"></bz-product-card>`).join('')),

  'bz-price-tag': () => wrap('demo-row', `
    <bz-price-tag price="1249" old-price="1999" currency="৳" size="sm"></bz-price-tag>
    <bz-price-tag price="1249" old-price="1999" currency="৳"></bz-price-tag>
    <bz-price-tag price="1249" old-price="1999" currency="৳" size="lg"></bz-price-tag>
    <bz-price-tag price="450" currency="৳" size="lg"></bz-price-tag>`),

  'bz-rating-stars': () => wrap('demo-stack', `
    <div><p class="demo-note">Display</p>
      <bz-rating-stars value="4.6" max="5" count="2314"></bz-rating-stars></div>
    <div><p class="demo-note">Interactive — rate this component</p>
      <bz-rating-stars value="0" max="5" interactive></bz-rating-stars></div>`),

  'bz-image-gallery': () => wrap('demo-medium', `
    <bz-image-gallery images='${jsonAttr([
      svgImage('Earbuds — front', '🎧', '#0f766e', '#134e4a'),
      svgImage('Earbuds — case', '🫙', '#0e7490', '#164e63'),
      svgImage('Earbuds — detail', '🔍', '#b45309', '#92400e'),
      svgImage('In the box', '📦', '#1d4ed8', '#1e3a8a'),
    ])}'></bz-image-gallery>`),

  'bz-variant-picker': () => wrap('demo-stack', `
    <bz-variant-picker label="Colour" value="black" options='${jsonAttr([
      { value: 'black', label: 'Black', swatch: '#111827' },
      { value: 'white', label: 'White', swatch: '#f8fafc' },
      { value: 'blue', label: 'Blue', swatch: '#2563eb', disabled: true },
    ])}'></bz-variant-picker>
    <bz-variant-picker label="Size" value="L" options='${jsonAttr([
      { value: 'M', label: 'M' }, { value: 'L', label: 'L' },
      { value: 'XL', label: 'XL' }, { value: 'XXL', label: 'XXL', disabled: true },
    ])}'></bz-variant-picker>`),

  'bz-quantity-stepper': () => wrap('demo-row', `
    <bz-quantity-stepper value="1" min="1" max="10" label="Quantity"></bz-quantity-stepper>
    <bz-quantity-stepper value="3" min="1" max="5" label="Quantity (max 5 per order)"></bz-quantity-stepper>`),

  'bz-seller-card': () => wrap('demo-medium', `
    <bz-seller-card name="TechBazaar BD" avatar="${esc(avatarImage('TB', '#0f766e', '#134e4a'))}"
      rating="4.8" reviews="12400" response-rate="98%" followers="45200" verified>
    </bz-seller-card>`),

  'bz-review-card': () => wrap('demo-stack', `
    <bz-review-card author="Rahim Uddin" avatar="${esc(avatarImage('RU', '#b45309', '#92400e'))}"
      rating="5" date="12 Dec 2026" title="Sound quality is superb" helpful-count="48" verified
      body="Battery easily lasts two days of office use. Delivery to Chattogram took two days, packaging was solid.">
    </bz-review-card>
    <bz-review-card author="Sharmin Akter" avatar="${esc(avatarImage('SA', '#be185d', '#831843'))}"
      rating="4" date="28 Nov 2026" title="Good value for money" helpful-count="19" verified
      body="Bass is strong and calls are clear. The case lid feels a little light, but at this price it is hard to complain.">
    </bz-review-card>`),

  'bz-qa-item': () => wrap('demo-stack', `
    <bz-qa-item question="Is there a warranty?"
      answer="Yes, 6 months official warranty with service centres in Dhaka and Chattogram."
      asker="Tanvir H." answerer="TechBazaar BD" helpful-count="17"></bz-qa-item>
    <bz-qa-item question="Does it support cash on delivery outside Dhaka?"
      answer="Yes, cash on delivery is available in all 64 districts. Delivery charge is ৳120 outside Dhaka."
      asker="Nusrat J." answerer="TechBazaar BD" helpful-count="9"></bz-qa-item>`),

  'bz-cart-line-item': () => wrap('demo-stack', `
    <bz-cart-line-item product-id="p-101" name="Wireless Earbuds Pro" variant="Black"
      price="1249" old-price="1999" quantity="1" currency="৳"
      image="${esc(PRODUCTS[0].image)}"></bz-cart-line-item>
    <bz-cart-line-item product-id="p-102" name="Cotton Panjabi — Eid Edition" variant="Size L · Cream"
      price="1450" old-price="2200" quantity="2" currency="৳"
      image="${esc(PRODUCTS[1].image)}"></bz-cart-line-item>`),

  'bz-cart-drawer': () => {
    const element = wrap('', `
      <p class="demo-note">One page-level drawer serves the whole showcase. Add a product first, or seed the cart here.</p>
      <div class="demo-row">
        <button type="button" class="demo-button" data-open>Open cart drawer</button>
        <button type="button" class="demo-button secondary" data-seed>Add earbuds, then open</button>
      </div>`);
    element.querySelector('[data-open]').addEventListener('click', openDrawer);
    element.querySelector('[data-seed]').addEventListener('click', () => {
      addToCart(PRODUCTS[0]);
      openDrawer();
    });
    return element;
  },

  'bz-coupon-box': () => {
    const element = wrap('demo-medium', `
      <p class="demo-note">Try <strong>BAZAAR10</strong> for 10% off — anything else fails.</p>
      <bz-coupon-box placeholder="Enter promo code"></bz-coupon-box>`);
    const box = element.querySelector('bz-coupon-box');
    box.addEventListener('bz-coupon-apply', (event) => {
      const code = String(event.detail?.code ?? event.detail?.value ?? '').trim().toUpperCase();
      const ok = code === 'BAZAAR10';
      box.setAttribute('status', ok ? 'success' : 'error');
      box.setAttribute('message', ok
        ? 'BAZAAR10 applied — 10% discount on your order.'
        : 'That code is not valid. Try BAZAAR10.');
      if (ok) toast({ type: 'success', title: 'Coupon applied', message: '10% discount unlocked.' });
    });
    box.addEventListener('bz-coupon-remove', () => {
      box.setAttribute('status', 'idle');
      box.setAttribute('message', '');
    });
    return element;
  },

  'bz-price-summary': () => wrap('demo-narrow', `
    <bz-price-summary subtotal="2498" delivery="60" discount="250" currency="৳" cod>
    </bz-price-summary>`),

  'bz-delivery-options': () => wrap('demo-medium', `
    <bz-delivery-options value="standard" currency="৳" options='${jsonAttr([
      { value: 'standard', label: 'Standard delivery', eta: '2–3 days', price: 60 },
      { value: 'express', label: 'Express delivery', eta: 'Next day inside Dhaka', price: 120 },
      { value: 'pickup', label: 'Pickup point', eta: 'Mirpur 10 hub', price: 0 },
    ])}'></bz-delivery-options>`),

  'bz-address-form': () => {
    const element = wrap('demo-medium', `
      <bz-address-form districts='${jsonAttr([
        'Dhaka', 'Chattogram', 'Khulna', 'Rajshahi',
        'Sylhet', 'Barishal', 'Rangpur', 'Mymensingh',
      ])}'></bz-address-form>`);
    element.addEventListener('bz-address-submit', (event) => {
      const detail = event.detail ?? {};
      toast({
        type: 'success',
        title: 'Address saved',
        message: [detail.name, detail.district].filter(Boolean).join(' · ')
          || 'Delivery address updated.',
      });
    });
    return element;
  },

  'bz-payment-picker': () => wrap('demo-medium', `
    <bz-payment-picker value="cod" options='${jsonAttr([
      { value: 'cod', label: 'Cash on delivery', description: 'Pay when your order arrives' },
      { value: 'bkash', label: 'bKash', description: 'Pay now with bKash' },
      { value: 'nagad', label: 'Nagad', description: 'Pay now with Nagad' },
      { value: 'card', label: 'Card', description: 'Visa, Mastercard, Amex' },
    ])}'></bz-payment-picker>`),

  'bz-otp-input': () => {
    const element = wrap('demo-medium', `
      <p class="demo-note">Enter any 6 digits — paste works too.</p>
      <bz-otp-input length="6"></bz-otp-input>`);
    element.addEventListener('bz-otp-complete', () => toast({
      type: 'success', title: 'Code verified', message: 'Your mobile number is confirmed.',
    }));
    return element;
  },

  'bz-toast-stack': () => {
    const element = wrap('', `
      <p class="demo-note">Toasts stack in the bottom-right corner, pause on hover, and dismiss themselves.</p>
      <div class="demo-row">
        <button type="button" class="demo-button" data-toast="success">Success toast</button>
        <button type="button" class="demo-button secondary" data-toast="error">Error toast</button>
        <button type="button" class="demo-button secondary" data-toast="info">Info toast</button>
        <button type="button" class="demo-button secondary" data-toast="action">Toast with action</button>
      </div>`);
    const samples = {
      success: { type: 'success', title: 'Order placed', message: 'Your order #BZ-2481 is confirmed.' },
      error: { type: 'error', title: 'Payment failed', message: 'Your card was declined. Try cash on delivery.' },
      info: { type: 'info', title: 'Price drop', message: 'Wireless Earbuds Pro is now ৳1,249.' },
      action: {
        type: 'success', title: 'Added to cart', message: 'Wireless Earbuds Pro · ৳1,249',
        actionLabel: 'View cart',
      },
    };
    element.addEventListener('click', (event) => {
      const kind = event.target.closest('[data-toast]')?.dataset.toast;
      if (kind) toast(samples[kind]);
    });
    return element;
  },

  'bz-skeleton-card': () => {
    const element = wrap('', `
      <div class="demo-grid">
        <bz-skeleton-card variant="product"></bz-skeleton-card>
        <div class="demo-stack">
          <bz-skeleton-card variant="line"></bz-skeleton-card>
          <bz-skeleton-card variant="text" lines="4"></bz-skeleton-card>
        </div>
      </div>
      <p class="demo-note" style="margin-top:16px">
        <button type="button" class="demo-button secondary" data-simulate>Simulate loading a product</button>
      </p>
      <div data-slot></div>`);
    const slot = element.querySelector('[data-slot]');
    element.querySelector('[data-simulate]').addEventListener('click', () => {
      slot.innerHTML = '<div class="demo-narrow"><bz-skeleton-card variant="product"></bz-skeleton-card></div>';
      setTimeout(() => {
        const p = PRODUCTS[0];
        slot.innerHTML = `<div class="demo-narrow">
          <bz-product-card product-id="${p.id}" name="${esc(p.name)}" price="${p.price}"
            old-price="${p.oldPrice}" currency="৳" rating="${p.rating}" reviews="${p.reviews}"
            seller="${esc(p.seller)}" badge="${esc(p.badge)}" stock="in"
            image="${esc(p.image)}"></bz-product-card></div>`;
      }, 1400);
    });
    return element;
  },

  'bz-empty-state': () => {
    const element = wrap('demo-medium', `
      <bz-empty-state heading="Your wishlist is empty"
        message="Tap the heart on any product and it will wait for you here."
        cta-label="Discover products" icon="🤍" dashed></bz-empty-state>`);
    element.addEventListener('bz-empty-cta', () => {
      document.querySelector('#bz-product-card')?.scrollIntoView({ behavior: 'smooth' });
    });
    return element;
  },

  'bz-order-timeline': () => {
    const element = wrap('', `
      <bz-order-timeline step="shipped" steps='${jsonAttr([
        { label: 'Order placed', detail: '12 Dec, 10:24 AM' },
        { label: 'Packed', detail: '12 Dec, 4:10 PM' },
        { label: 'Shipped', detail: 'On the way to Chattogram' },
        { label: 'Delivered', detail: 'Expected 14 Dec' },
      ])}'></bz-order-timeline>
      <div class="demo-row" style="margin-top:20px" role="group" aria-label="Set order step">
        ${['placed', 'packed', 'shipped', 'delivered'].map((step) =>
          `<button type="button" class="demo-button secondary" data-step="${step}">${step[0].toUpperCase()}${step.slice(1)}</button>`).join('')}
      </div>`);
    const timeline = element.querySelector('bz-order-timeline');
    element.addEventListener('click', (event) => {
      const step = event.target.closest('[data-step]')?.dataset.step;
      if (step) timeline.setAttribute('step', step);
    });
    return element;
  },
};

/* ----------------------------------------------------------- section render */
function docTable(title, rows) {
  if (!rows.length) return '';
  return `
    <div>
      <h3>${esc(title)}</h3>
      <table>
        <thead><tr><th scope="col">Name</th><th scope="col">Description</th></tr></thead>
        <tbody>${rows.map((row) => `
          <tr><td><code>${esc(row.name)}</code></td><td>${esc(row.description)}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

async function copyText(text, button) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    document.execCommand('copy');
    area.remove();
  }
  const original = button.textContent;
  button.textContent = 'Copied ✓';
  setTimeout(() => { button.textContent = original; }, 1600);
}

const sectionsRoot = document.querySelector('#components');
const sidebar = document.querySelector('#sidebar');
const sectionByTag = new Map();

for (const category of CATEGORIES) {
  const heading = document.createElement('h3');
  heading.textContent = category;
  heading.dataset.category = category;
  const list = document.createElement('ul');
  list.dataset.category = category;
  sidebar.append(heading, list);

  for (const component of COMPONENTS.filter((c) => c.category === category)) {
    const item = document.createElement('li');
    item.dataset.tag = component.tag;
    const link = document.createElement('a');
    link.href = `#${component.tag}`;
    link.textContent = component.name;
    item.append(link);
    list.append(item);

    const section = document.createElement('section');
    section.className = 'component-section';
    section.id = component.tag;
    section.dataset.tag = component.tag;
    section.dataset.category = component.category;
    section.dataset.search = `${component.name} ${component.tag} ${component.description}`.toLowerCase();
    section.setAttribute('aria-labelledby', `${component.tag}-heading`);
    section.innerHTML = `
      <div class="section-head">
        <h2 id="${component.tag}-heading">${esc(component.name)}</h2>
        <code class="section-tag">&lt;${esc(component.tag)}&gt;</code>
        <span class="section-category">${esc(component.category)}</span>
      </div>
      <p class="section-description">${esc(component.description)}</p>
      <div class="stage"></div>
      <div class="snippet">
        <div class="code-head"><span>Usage</span>
          <button type="button" class="copy-button">Copy</button></div>
        <pre><code></code></pre>
      </div>
      <div class="doc-tables">
        ${docTable('Attributes', component.attributes)}
        ${docTable('Events', component.events)}
      </div>`;

    const stage = section.querySelector('.stage');
    const demo = DEMOS[component.tag]?.();
    if (demo) stage.append(demo);

    if (component.events.length) {
      const readout = document.createElement('p');
      readout.className = 'event-readout';
      readout.setAttribute('aria-live', 'polite');
      readout.innerHTML = 'Last event: <strong>none yet — interact with the demo</strong>';
      stage.append(readout);
      for (const { name } of component.events) {
        stage.addEventListener(name, (event) => {
          const detail = event.detail && Object.keys(event.detail).length
            ? ` ${JSON.stringify(event.detail)}`
            : '';
          readout.innerHTML = `Last event: <strong>${esc(name)}${esc(detail)}</strong>`;
        });
      }
    }

    section.querySelector('.snippet code').textContent = component.snippet;
    section.querySelector('.snippet .copy-button')
      .addEventListener('click', (event) => copyText(component.snippet, event.currentTarget));

    sectionsRoot.append(section);
    sectionByTag.set(component.tag, section);
  }
}

for (const element of document.querySelectorAll('[data-component-count]')) {
  element.textContent = String(COMPONENTS.length);
}
document.querySelector('[data-copy-target="quick-start-code"]')
  ?.addEventListener('click', (event) => {
    copyText(document.querySelector('#quick-start-code').textContent.trim(), event.currentTarget);
  });

renderCart();

/* ----------------------------------------------------- search and filtering */
const searchInput = document.querySelector('#component-search');
const chipRow = document.querySelector('#category-chips');
const resultCount = document.querySelector('#result-count');
const noResults = document.querySelector('#no-results');
let activeCategory = 'All';

for (const category of ['All', ...CATEGORIES]) {
  const chip = document.createElement('button');
  chip.type = 'button';
  chip.className = 'chip';
  chip.textContent = category;
  chip.setAttribute('aria-pressed', String(category === 'All'));
  chip.addEventListener('click', () => {
    activeCategory = category;
    for (const other of chipRow.children) {
      other.setAttribute('aria-pressed', String(other === chip));
    }
    applyFilter();
  });
  chipRow.append(chip);
}

function applyFilter() {
  const query = searchInput.value.trim().toLowerCase();
  let visible = 0;
  for (const component of COMPONENTS) {
    const section = sectionByTag.get(component.tag);
    const matches = (activeCategory === 'All' || component.category === activeCategory)
      && (!query || section.dataset.search.includes(query));
    section.hidden = !matches;
    const navItem = sidebar.querySelector(`li[data-tag="${component.tag}"]`);
    if (navItem) navItem.hidden = !matches;
    if (matches) visible += 1;
  }
  for (const category of CATEGORIES) {
    const anyVisible = COMPONENTS.some((c) => c.category === category
      && !sectionByTag.get(c.tag).hidden);
    for (const element of sidebar.querySelectorAll(`[data-category="${CSS.escape(category)}"]`)) {
      element.hidden = !anyVisible;
    }
  }
  resultCount.textContent = visible === COMPONENTS.length
    ? `Showing all ${COMPONENTS.length} components.`
    : `Showing ${visible} of ${COMPONENTS.length} components.`;
  noResults.hidden = visible !== 0;
}

searchInput.addEventListener('input', applyFilter);
document.querySelector('#clear-filters').addEventListener('click', () => {
  searchInput.value = '';
  chipRow.querySelector('.chip').click();
  searchInput.focus();
});
applyFilter();

/* ------------------------------------------------------------ active nav */
const navLinks = new Map(
  [...sidebar.querySelectorAll('a')].map((a) => [a.getAttribute('href').slice(1), a]),
);
const observer = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    for (const link of navLinks.values()) link.classList.remove('active');
    navLinks.get(entry.target.id)?.classList.add('active');
  }
}, { rootMargin: '-20% 0px -70% 0px' });
for (const section of sectionByTag.values()) observer.observe(section);

/* --------------------------------------------------------------- dark mode */
const themeToggle = document.querySelector('#theme-toggle');
function syncThemeToggle() {
  const dark = document.documentElement.dataset.theme === 'dark';
  themeToggle.setAttribute('aria-pressed', String(dark));
  themeToggle.querySelector('[aria-hidden="true"]').textContent = dark ? '☀️' : '🌙';
  themeToggle.querySelector('.theme-toggle-label').textContent = dark ? 'Light' : 'Dark';
}
themeToggle.addEventListener('click', () => {
  const dark = document.documentElement.dataset.theme !== 'dark';
  if (dark) document.documentElement.dataset.theme = 'dark';
  else delete document.documentElement.dataset.theme;
  try {
    localStorage.setItem('bazaar-ui-theme', dark ? 'dark' : 'light');
  } catch {
    // Storage unavailable (private mode); the toggle still applies.
  }
  syncThemeToggle();
});
syncThemeToggle();
