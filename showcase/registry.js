/** BazaarUI showcase registry (seat 43; verified seat 87).
 * Component rows are generated from manifest/components/*.json and the
 * nine groups from manifest/index.json (the data files are the source;
 * regenerate, do not hand-edit rows). Registers all 43 redesigned
 * components, image-gallery included: its blocked seat (seat 11)
 * landed at the final gate, closing the apply-rulings R-05 absence,
 * so the registered count is COMPONENTS.length (43). The trust
 * group has no shipped members yet (proposed only in the index); the
 * shell skips empty groups. Bangla names are draft copy, marked
 * bnReview unreviewed until native review; rating-stars bn diverges
 * from its manifest entry, whose bn field still carries the
 * draft-review sentence instead of a name. Registration is lazy:
 * ensureComponent() dynamic-imports the single self-contained
 * component file exactly as a consumer would. */
export const VERSION = '0.2.0';
export const GROUPS = [
  { slug: 'navigation', name: { en: 'Navigation and layout', bn: 'নেভিগেশন ও লেআউট', bnReview: 'unreviewed' } },
  { slug: 'discovery', name: { en: 'Discovery and listing', bn: 'খোঁজ ও তালিকা', bnReview: 'unreviewed' } },
  { slug: 'product', name: { en: 'Product detail', bn: 'পণ্যের বিবরণ', bnReview: 'unreviewed' } },
  { slug: 'cart', name: { en: 'Cart', bn: 'কার্ট', bnReview: 'unreviewed' } },
  { slug: 'checkout', name: { en: 'Checkout and payment', bn: 'চেকআউট ও পেমেন্ট', bnReview: 'unreviewed' } },
  { slug: 'forms', name: { en: 'Forms and verification', bn: 'ফর্ম ও যাচাই', bnReview: 'unreviewed' } },
  { slug: 'orders', name: { en: 'Orders, delivery and returns', bn: 'অর্ডার, ডেলিভারি ও রিটার্ন', bnReview: 'unreviewed' } },
  { slug: 'feedback', name: { en: 'Feedback and state', bn: 'ফিডব্যাক ও অবস্থা', bnReview: 'unreviewed' } },
  { slug: 'seller', name: { en: 'Seller and admin', bn: 'বিক্রেতা ও অ্যাডমিন', bnReview: 'unreviewed' } },
  { slug: 'trust', name: { en: 'Trust and engagement', bn: 'আস্থা ও সম্পৃক্ততা', bnReview: 'unreviewed' } },
];
export const COMPONENTS = [
  { slug: 'market-header', tag: 'bz-market-header', file: 'market-header.js', group: 'navigation', order: 10, name: { en: 'Market Header', bn: 'মার্কেট হেডার', bnReview: 'unreviewed' } },
  { slug: 'category-menu', tag: 'bz-category-menu', file: 'category-menu.js', group: 'navigation', order: 15, name: { en: 'Category Menu', bn: 'ক্যাটাগরি মেনু', bnReview: 'unreviewed' } },
  { slug: 'category-rail', tag: 'bz-category-rail', file: 'category-rail.js', group: 'navigation', order: 20, name: { en: 'Category Rail', bn: 'ক্যাটাগরি রেল', bnReview: 'unreviewed' } },
  { slug: 'breadcrumb-trail', tag: 'bz-breadcrumb-trail', file: 'breadcrumb-trail.js', group: 'navigation', order: 30, name: { en: 'Breadcrumb Trail', bn: 'ব্রেডক্রাম্ব ট্রেইল', bnReview: 'unreviewed' } },
  { slug: 'mobile-bottom-nav', tag: 'bz-mobile-bottom-nav', file: 'mobile-bottom-nav.js', group: 'navigation', order: 40, name: { en: 'Mobile Bottom Nav', bn: 'মোবাইল বটম নেভ', bnReview: 'unreviewed' } },
  { slug: 'market-footer', tag: 'bz-market-footer', file: 'market-footer.js', group: 'navigation', order: 50, name: { en: 'Market Footer', bn: 'মার্কেট ফুটার', bnReview: 'unreviewed' } },
  { slug: 'search-bar', tag: 'bz-search-bar', file: 'search-bar.js', group: 'discovery', order: 10, name: { en: 'Search Bar', bn: 'সার্চ বার', bnReview: 'unreviewed' } },
  { slug: 'filter-panel', tag: 'bz-filter-panel', file: 'filter-panel.js', group: 'discovery', order: 20, name: { en: 'Filter Panel', bn: 'ফিল্টার প্যানেল', bnReview: 'unreviewed' } },
  { slug: 'filter-chips', tag: 'bz-filter-chips', file: 'filter-chips.js', group: 'discovery', order: 25, name: { en: 'Filter Chips', bn: 'ফিল্টার চিপ', bnReview: 'unreviewed' } },
  { slug: 'sort-select', tag: 'bz-sort-select', file: 'sort-select.js', group: 'discovery', order: 30, name: { en: 'Sort Select', bn: 'সাজানোর নির্বাচন', bnReview: 'unreviewed' } },
  { slug: 'results-toolbar', tag: 'bz-results-toolbar', file: 'results-toolbar.js', group: 'discovery', order: 35, name: { en: 'Results Toolbar', bn: 'ফলাফলের টুলবার', bnReview: 'unreviewed' } },
  { slug: 'pagination-bar', tag: 'bz-pagination-bar', file: 'pagination-bar.js', group: 'discovery', order: 40, name: { en: 'Pagination Bar', bn: 'পৃষ্ঠা বার', bnReview: 'unreviewed' } },
  { slug: 'load-more', tag: 'bz-load-more', file: 'load-more.js', group: 'discovery', order: 41, name: { en: 'Load More', bn: 'আরও দেখুন', bnReview: 'unreviewed' } },
  { slug: 'flash-sale-countdown', tag: 'bz-flash-sale-countdown', file: 'flash-sale-countdown.js', group: 'discovery', order: 50, name: { en: 'Flash Sale Countdown', bn: 'ফ্ল্যাশ সেল কাউন্টডাউন', bnReview: 'unreviewed' } },
  { slug: 'promo-banner', tag: 'bz-promo-banner', file: 'promo-banner.js', group: 'discovery', order: 60, name: { en: 'Promo Banner', bn: 'প্রমো ব্যানার', bnReview: 'unreviewed' } },
  { slug: 'product-card', tag: 'bz-product-card', file: 'product-card.js', group: 'product', order: 10, name: { en: 'Product Card', bn: 'পণ্যের কার্ড', bnReview: 'unreviewed' } },
  { slug: 'price-tag', tag: 'bz-price-tag', file: 'price-tag.js', group: 'product', order: 20, name: { en: 'Price Tag', bn: 'দামের ট্যাগ', bnReview: 'unreviewed' } },
  { slug: 'rating-stars', tag: 'bz-rating-stars', file: 'rating-stars.js', group: 'product', order: 30, name: { en: 'Rating Stars', bn: 'রেটিং তারা', bnReview: 'unreviewed' } },
  { slug: 'stock-status', tag: 'bz-stock-status', file: 'stock-status.js', group: 'product', order: 40, name: { en: 'Stock Status', bn: 'মজুত অবস্থা', bnReview: 'unreviewed' } },
  { slug: 'image-gallery', tag: 'bz-image-gallery', file: 'image-gallery.js', group: 'product', order: 42, name: { en: 'Image Gallery', bn: 'ছবির গ্যালারি', bnReview: 'unreviewed' } },
  { slug: 'variant-picker', tag: 'bz-variant-picker', file: 'variant-picker.js', group: 'product', order: 50, name: { en: 'Variant Picker', bn: 'ভ্যারিয়েন্ট বাছাই', bnReview: 'unreviewed' } },
  { slug: 'quantity-stepper', tag: 'bz-quantity-stepper', file: 'quantity-stepper.js', group: 'product', order: 60, name: { en: 'Quantity Stepper', bn: 'পরিমাণ', bnReview: 'unreviewed' } },
  { slug: 'seller-card', tag: 'bz-seller-card', file: 'seller-card.js', group: 'product', order: 70, name: { en: 'Seller Card', bn: 'বিক্রেতার কার্ড', bnReview: 'unreviewed' } },
  { slug: 'review-card', tag: 'bz-review-card', file: 'review-card.js', group: 'product', order: 80, name: { en: 'Review Card', bn: 'রিভিউ কার্ড', bnReview: 'unreviewed' } },
  { slug: 'qa-item', tag: 'bz-qa-item', file: 'qa-item.js', group: 'product', order: 90, name: { en: 'Q and A Item', bn: 'প্রশ্নোত্তর আইটেম', bnReview: 'unreviewed' } },
  { slug: 'sticky-buy-bar', tag: 'bz-sticky-buy-bar', file: 'sticky-buy-bar.js', group: 'product', order: 120, name: { en: 'Sticky Buy Bar', bn: 'স্টিকি কেনার বার', bnReview: 'unreviewed' } },
  { slug: 'cart-line-item', tag: 'bz-cart-line-item', file: 'cart-line-item.js', group: 'cart', order: 10, name: { en: 'Cart Line Item', bn: 'কার্টের পণ্যের সারি', bnReview: 'unreviewed' } },
  { slug: 'cart-drawer', tag: 'bz-cart-drawer', file: 'cart-drawer.js', group: 'cart', order: 20, name: { en: 'Cart Drawer', bn: 'কার্ট ড্রয়ার', bnReview: 'unreviewed' } },
  { slug: 'coupon-box', tag: 'bz-coupon-box', file: 'coupon-box.js', group: 'cart', order: 30, name: { en: 'Coupon Box', bn: 'কুপন বাক্স', bnReview: 'unreviewed' } },
  { slug: 'price-summary', tag: 'bz-price-summary', file: 'price-summary.js', group: 'cart', order: 40, name: { en: 'Price Summary', bn: 'মূল্যের সারসংক্ষেপ', bnReview: 'unreviewed' } },
  { slug: 'checkout-section', tag: 'bz-checkout-section', file: 'checkout-section.js', group: 'checkout', order: 5, name: { en: 'Checkout Section', bn: 'চেকআউট অংশ', bnReview: 'unreviewed' } },
  { slug: 'delivery-options', tag: 'bz-delivery-options', file: 'delivery-options.js', group: 'checkout', order: 10, name: { en: 'Delivery Options', bn: 'ডেলিভারি বিকল্প', bnReview: 'unreviewed' } },
  { slug: 'payment-picker', tag: 'bz-payment-picker', file: 'payment-picker.js', group: 'checkout', order: 20, name: { en: 'Payment Picker', bn: 'পেমেন্ট পদ্ধতি', bnReview: 'unreviewed' } },
  { slug: 'address-form', tag: 'bz-address-form', file: 'address-form.js', group: 'forms', order: 10, name: { en: 'Address Form', bn: 'ঠিকানার ফর্ম', bnReview: 'unreviewed' } },
  { slug: 'phone-field', tag: 'bz-phone-field', file: 'phone-field.js', group: 'forms', order: 15, name: { en: 'Phone Field', bn: 'ফোন নম্বর', bnReview: 'unreviewed' } },
  { slug: 'otp-input', tag: 'bz-otp-input', file: 'otp-input.js', group: 'forms', order: 20, name: { en: 'One-time code (OTP) input', bn: 'কোড প্রবেশ', bnReview: 'unreviewed' } },
  { slug: 'error-summary', tag: 'bz-error-summary', file: 'error-summary.js', group: 'forms', order: 60, name: { en: 'Error Summary', bn: 'ত্রুটি সারসংক্ষেপ', bnReview: 'unreviewed' } },
  { slug: 'order-lookup', tag: 'bz-order-lookup', file: 'order-lookup.js', group: 'orders', order: 5, name: { en: 'Order Lookup', bn: 'অর্ডার লুকআপ', bnReview: 'unreviewed' } },
  { slug: 'order-timeline', tag: 'bz-order-timeline', file: 'order-timeline.js', group: 'orders', order: 10, name: { en: 'Order Timeline', bn: 'অর্ডার টাইমলাইন', bnReview: 'unreviewed' } },
  { slug: 'toast-stack', tag: 'bz-toast-stack', file: 'toast-stack.js', group: 'feedback', order: 10, name: { en: 'Toast Stack', bn: 'টোস্ট স্ট্যাক', bnReview: 'unreviewed' } },
  { slug: 'skeleton-card', tag: 'bz-skeleton-card', file: 'skeleton-card.js', group: 'feedback', order: 20, name: { en: 'Skeleton Card', bn: 'কঙ্কাল কার্ড', bnReview: 'unreviewed' } },
  { slug: 'empty-state', tag: 'bz-empty-state', file: 'empty-state.js', group: 'feedback', order: 30, name: { en: 'Empty State', bn: 'খালি অবস্থা', bnReview: 'unreviewed' } },
  { slug: 'seller-stat-cards', tag: 'bz-seller-stat-cards', file: 'seller-stat-cards.js', group: 'seller', order: 10, name: { en: 'Seller Stat Cards', bn: 'বিক্রেতার পরিসংখ্যান কার্ড', bnReview: 'unreviewed' } },
];
export const FOUNDATIONS = [
  { slug: 'tokens', name: { en: 'Tokens', bn: 'টোকেন', bnReview: 'unreviewed' } },
  { slug: 'colour', name: { en: 'Colour', bn: 'রঙ', bnReview: 'unreviewed' } },
  { slug: 'typography', name: { en: 'Typography', bn: 'টাইপোগ্রাফি', bnReview: 'unreviewed' } },
  { slug: 'icons', name: { en: 'Icons', bn: 'আইকন', bnReview: 'unreviewed' } },
  { slug: 'motion', name: { en: 'Motion', bn: 'মোশন', bnReview: 'unreviewed' } },
  { slug: 'accessibility', name: { en: 'Accessibility', bn: 'অ্যাক্সেসিবিলিটি', bnReview: 'unreviewed' } },
  { slug: 'localisation', name: { en: 'Localisation', bn: 'স্থানীয়করণ', bnReview: 'unreviewed' } },
  { slug: 'honesty', name: { en: 'Honesty', bn: 'সততা', bnReview: 'unreviewed' } },
];
export const PATTERNS = [
  { slug: 'results-page', name: { en: 'Results page', bn: 'ফলাফলের পৃষ্ঠা', bnReview: 'unreviewed' } },
  { slug: 'product-detail', name: { en: 'Product detail', bn: 'পণ্যের বিবরণ', bnReview: 'unreviewed' } },
  { slug: 'cart', name: { en: 'Cart', bn: 'কার্ট', bnReview: 'unreviewed' } },
  { slug: 'checkout', name: { en: 'Checkout', bn: 'চেকআউট', bnReview: 'unreviewed' } },
  { slug: 'order-tracking', name: { en: 'Order tracking', bn: 'অর্ডার ট্র্যাকিং', bnReview: 'unreviewed' } },
];
export const bySlug = new Map(COMPONENTS.map((c) => [c.slug, c]));
const pending = new Map();
/** Register one component by slug (idempotent). Resolves to its row. */
export function ensureComponent(slug) {
  const row = bySlug.get(slug);
  if (!row) return Promise.reject(new Error('unknown component: ' + slug));
  if (customElements.get(row.tag)) return Promise.resolve(row);
  if (!pending.has(slug)) {
    pending.set(slug, import('../components/' + row.file).then(() => row, (err) => {
      pending.delete(slug); throw err;
    }));
  }
  return pending.get(slug);
}
/** Register every redesigned component. Pages should prefer ensureComponent. */
export function registerAll() { return Promise.all(COMPONENTS.map((c) => ensureComponent(c.slug))); }
