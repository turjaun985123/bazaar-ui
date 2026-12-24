/**
 * BazaarUI component registry.
 *
 * One entry per component in ../components/. The showcase renders its
 * navigation, sections, and attribute/event tables from this list, and
 * tools/validate.mjs checks that it stays in sync with the components
 * directory. Snippets assume the component file is loaded with:
 *   <script type="module" src="components/<file>"></script>
 */
export const CATEGORIES = [
  'Navigation & Layout',
  'Discovery',
  'Product',
  'Cart & Checkout',
  'Feedback & State',
];

export const COMPONENTS = [
  // ---------------------------------------------------------- Navigation
  {
    tag: 'bz-market-header',
    file: 'market-header.js',
    name: 'Market Header',
    category: 'Navigation & Layout',
    description: 'Sticky marketplace header with brand, search slot, and wishlist, cart, and account actions with live count badges.',
    attributes: [
      { name: 'brand', description: 'Marketplace name shown beside the logo.' },
      { name: 'cart-count', description: 'Number shown on the cart badge.' },
      { name: 'wishlist-count', description: 'Number shown on the wishlist badge.' },
      { name: 'account-label', description: 'Label for the account action, e.g. "Sign in".' },
    ],
    events: [
      { name: 'bz-cart-click', description: 'Cart action clicked.' },
      { name: 'bz-wishlist-click', description: 'Wishlist action clicked.' },
      { name: 'bz-account-click', description: 'Account action clicked.' },
      { name: 'bz-logo-click', description: 'Brand / logo clicked.' },
    ],
    snippet: `<bz-market-header brand="Bazaar" cart-count="2" wishlist-count="5" account-label="Sign in">
  <bz-search-bar slot="search" placeholder="Search products, brands and shops"></bz-search-bar>
</bz-market-header>`,
  },
  {
    tag: 'bz-category-rail',
    file: 'category-rail.js',
    name: 'Category Rail',
    category: 'Navigation & Layout',
    description: 'Horizontally scrolling category chips with icons, for jumping between marketplace departments.',
    attributes: [
      { name: 'items', description: 'JSON array of { label, icon, active } category entries.' },
    ],
    events: [
      { name: 'bz-category-select', description: 'A category was chosen; detail carries the selected item.' },
    ],
    snippet: `<bz-category-rail items='[
  {"label":"All","icon":"🛍️","active":true},
  {"label":"Electronics","icon":"🎧"},
  {"label":"Fashion","icon":"👕"},
  {"label":"Groceries","icon":"🥬"}
]'></bz-category-rail>`,
  },
  {
    tag: 'bz-breadcrumb-trail',
    file: 'breadcrumb-trail.js',
    name: 'Breadcrumb Trail',
    category: 'Navigation & Layout',
    description: 'Accessible breadcrumb path showing where the shopper is in the catalogue hierarchy.',
    attributes: [
      { name: 'items', description: 'JSON array of { label, href } crumbs; the last one is the current page.' },
    ],
    events: [],
    snippet: `<bz-breadcrumb-trail items='[
  {"label":"Home","href":"/"},
  {"label":"Electronics","href":"/electronics"},
  {"label":"Audio","href":"/electronics/audio"},
  {"label":"Wireless Earbuds"}
]'></bz-breadcrumb-trail>`,
  },
  {
    tag: 'bz-mobile-bottom-nav',
    file: 'mobile-bottom-nav.js',
    name: 'Mobile Bottom Nav',
    category: 'Navigation & Layout',
    description: 'App-style bottom navigation bar for small screens, with icons, labels, and badges.',
    attributes: [
      { name: 'items', description: 'JSON array of { label, icon, badge } destinations.' },
      { name: 'active', description: 'Label or index of the currently active destination.' },
    ],
    events: [
      { name: 'bz-nav-select', description: 'A destination was tapped; detail carries the selected item.' },
    ],
    snippet: `<bz-mobile-bottom-nav active="Home" items='[
  {"label":"Home","icon":"🏠"},
  {"label":"Categories","icon":"🧭"},
  {"label":"Cart","icon":"🛒","badge":2},
  {"label":"Account","icon":"👤"}
]'></bz-mobile-bottom-nav>`,
  },
  {
    tag: 'bz-market-footer',
    file: 'market-footer.js',
    name: 'Market Footer',
    category: 'Navigation & Layout',
    description: 'Marketplace footer with brand, a short note, and grouped link columns.',
    attributes: [
      { name: 'brand', description: 'Marketplace name.' },
      { name: 'note', description: 'Short line under the brand, e.g. a copyright or tagline.' },
      { name: 'columns', description: 'JSON array of { title, links: [{ label, href }] } link groups.' },
    ],
    events: [],
    snippet: `<bz-market-footer brand="Bazaar" note="© 2026 Bazaar. Cash on delivery across Bangladesh."
  columns='[
    {"title":"Shop","links":[{"label":"Flash sale","href":"/flash-sale"},{"label":"New arrivals","href":"/new-arrivals"}]},
    {"title":"Help","links":[{"label":"Track order","href":"/track-order"},{"label":"Returns","href":"/returns"}]}
  ]'></bz-market-footer>`,
  },

  // ----------------------------------------------------------- Discovery
  {
    tag: 'bz-search-bar',
    file: 'search-bar.js',
    name: 'Search Bar',
    category: 'Discovery',
    description: 'Marketplace search input with a suggestion dropdown fed by your own data.',
    attributes: [
      { name: 'placeholder', description: 'Placeholder text for the input.' },
      { name: 'value', description: 'Current query text.' },
      { name: 'suggestions', description: 'JSON array of suggestion strings shown while typing.' },
    ],
    events: [
      { name: 'bz-search', description: 'Search submitted; detail carries the query.' },
      { name: 'bz-suggestion-select', description: 'A suggestion was picked; detail carries it.' },
      { name: 'bz-search-input', description: 'Query changed while typing; detail carries the value.' },
    ],
    snippet: `<bz-search-bar placeholder="Search products, brands and shops"
  suggestions='["wireless earbuds","smart watch","cotton panjabi","rice cooker"]'>
</bz-search-bar>`,
  },
  {
    tag: 'bz-filter-panel',
    file: 'filter-panel.js',
    name: 'Filter Panel',
    category: 'Discovery',
    description: 'Category checkboxes plus a price range, emitting one change event for the whole filter state.',
    attributes: [
      { name: 'categories', description: 'JSON array of category names.' },
      { name: 'currency', description: 'Currency symbol for the price fields (default ৳).' },
      { name: 'min-price', description: 'Lowest price in the range.' },
      { name: 'max-price', description: 'Highest price in the range.' },
    ],
    events: [
      { name: 'bz-filter-change', description: 'Filters changed; detail carries categories and price range.' },
    ],
    snippet: `<bz-filter-panel currency="৳" min-price="200" max-price="5000"
  categories='["Audio","Wearables","Home Appliances","Fashion"]'>
</bz-filter-panel>`,
  },
  {
    tag: 'bz-sort-select',
    file: 'sort-select.js',
    name: 'Sort Select',
    category: 'Discovery',
    description: 'Compact sort-order dropdown for listing pages: relevance, price, rating, newest.',
    attributes: [
      { name: 'value', description: 'Currently selected sort value.' },
      { name: 'options', description: 'JSON array of { value, label } sort options.' },
    ],
    events: [
      { name: 'bz-sort-change', description: 'Sort order changed; detail carries the new value.' },
    ],
    snippet: `<bz-sort-select value="relevance" options='[
  {"value":"relevance","label":"Best match"},
  {"value":"price-asc","label":"Price: low to high"},
  {"value":"price-desc","label":"Price: high to low"},
  {"value":"rating","label":"Highest rated"}
]'></bz-sort-select>`,
  },
  {
    tag: 'bz-pagination-bar',
    file: 'pagination-bar.js',
    name: 'Pagination Bar',
    category: 'Discovery',
    description: 'Page navigation with previous/next controls and a windowed page list.',
    attributes: [
      { name: 'page', description: 'Current page, 1-based.' },
      { name: 'total-pages', description: 'Total number of pages.' },
    ],
    events: [
      { name: 'bz-page-change', description: 'A different page was chosen; detail carries the page.' },
    ],
    snippet: `<bz-pagination-bar page="3" total-pages="12"></bz-pagination-bar>`,
  },
  {
    tag: 'bz-flash-sale-countdown',
    file: 'flash-sale-countdown.js',
    name: 'Flash Sale Countdown',
    category: 'Discovery',
    description: 'Ticking countdown banner for flash sales and campaign deadlines.',
    attributes: [
      { name: 'heading', description: 'Banner heading, e.g. "Flash Sale ends in".' },
      { name: 'ends-at', description: 'ISO date-time the countdown ends at.' },
      { name: 'seconds', description: 'Alternative to ends-at: seconds remaining from now.' },
    ],
    events: [
      { name: 'bz-countdown-end', description: 'The countdown reached zero.' },
    ],
    snippet: `<bz-flash-sale-countdown heading="Flash Sale ends in" seconds="3600">
</bz-flash-sale-countdown>`,
  },
  {
    tag: 'bz-promo-banner',
    file: 'promo-banner.js',
    name: 'Promo Banner',
    category: 'Discovery',
    description: 'Campaign banner with heading, supporting line, call to action, and optional dismiss button.',
    attributes: [
      { name: 'heading', description: 'Main promotional heading.' },
      { name: 'subheading', description: 'Supporting line under the heading.' },
      { name: 'cta-label', description: 'Call-to-action button label.' },
      { name: 'href', description: 'Destination for the call to action.' },
      { name: 'dismissible', description: 'Boolean; shows a dismiss button.' },
    ],
    events: [
      { name: 'bz-promo-cta', description: 'Call to action clicked.' },
      { name: 'bz-promo-dismiss', description: 'Banner dismissed.' },
    ],
    snippet: `<bz-promo-banner heading="Eid Sale — up to 60% off"
  subheading="Extra 10% with code BAZAAR10. Cash on delivery available."
  cta-label="Shop the sale" href="/sale" dismissible></bz-promo-banner>`,
  },

  // ------------------------------------------------------------- Product
  {
    tag: 'bz-product-card',
    file: 'product-card.js',
    name: 'Product Card',
    category: 'Product',
    description: 'The workhorse listing card: image, badge, price with discount, rating, seller, stock state, wishlist, and add to cart.',
    attributes: [
      { name: 'product-id', description: 'Your product identifier, echoed back in events.' },
      { name: 'name', description: 'Product name.' },
      { name: 'price', description: 'Current price as a number.' },
      { name: 'old-price', description: 'Original price before discount, if any.' },
      { name: 'currency', description: 'Currency symbol (default ৳).' },
      { name: 'rating', description: 'Average rating, e.g. 4.6.' },
      { name: 'reviews', description: 'Number of reviews.' },
      { name: 'seller', description: 'Seller or shop name.' },
      { name: 'image', description: 'Product image URL.' },
      { name: 'badge', description: 'Corner badge text, e.g. "-38%" or "Official".' },
      { name: 'stock', description: '"in" (default), "low", or "out" of stock.' },
      { name: 'wishlisted', description: 'Boolean; renders the wishlist heart filled.' },
    ],
    events: [
      { name: 'bz-add-to-cart', description: 'Add to cart clicked; detail carries the product.' },
      { name: 'bz-wishlist-toggle', description: 'Wishlist heart toggled; detail carries the new state.' },
      { name: 'bz-product-click', description: 'Card body clicked, e.g. to open the product page.' },
    ],
    snippet: `<bz-product-card product-id="p-101" name="Wireless Earbuds Pro"
  price="1249" old-price="1999" currency="৳" rating="4.6" reviews="2314"
  seller="TechBazaar BD" badge="-38%" stock="in"
  image="earbuds.jpg"></bz-product-card>`,
  },
  {
    tag: 'bz-price-tag',
    file: 'price-tag.js',
    name: 'Price Tag',
    category: 'Product',
    description: 'Formatted price with optional struck-through old price and discount percentage.',
    attributes: [
      { name: 'price', description: 'Current price as a number.' },
      { name: 'old-price', description: 'Original price before discount, if any.' },
      { name: 'currency', description: 'Currency symbol (default ৳).' },
      { name: 'size', description: 'Size variant, e.g. "sm", "md" (default), or "lg".' },
    ],
    events: [],
    snippet: `<bz-price-tag price="1249" old-price="1999" currency="৳" size="lg"></bz-price-tag>`,
  },
  {
    tag: 'bz-rating-stars',
    file: 'rating-stars.js',
    name: 'Rating Stars',
    category: 'Product',
    description: 'Star rating display, optionally interactive for collecting a review score.',
    attributes: [
      { name: 'value', description: 'Current rating value, e.g. 4.5.' },
      { name: 'max', description: 'Maximum stars (default 5).' },
      { name: 'count', description: 'Review count shown beside the stars.' },
      { name: 'interactive', description: 'Boolean; lets the shopper pick a rating.' },
    ],
    events: [
      { name: 'bz-rating-change', description: 'Interactive rating chosen; detail carries the value.' },
    ],
    snippet: `<bz-rating-stars value="4.6" max="5" count="2314"></bz-rating-stars>
<bz-rating-stars value="0" interactive></bz-rating-stars>`,
  },
  {
    tag: 'bz-image-gallery',
    file: 'image-gallery.js',
    name: 'Image Gallery',
    category: 'Product',
    description: 'Product image viewer with thumbnail rail and keyboard-friendly navigation.',
    attributes: [
      { name: 'images', description: 'JSON array of image URLs (or { src, alt } entries).' },
    ],
    events: [
      { name: 'bz-image-change', description: 'Displayed image changed; detail carries the index.' },
    ],
    snippet: `<bz-image-gallery images='["front.jpg","side.jpg","case.jpg","detail.jpg"]'>
</bz-image-gallery>`,
  },
  {
    tag: 'bz-variant-picker',
    file: 'variant-picker.js',
    name: 'Variant Picker',
    category: 'Product',
    description: 'Size, colour, or pack options as selectable chips, with swatches and disabled states.',
    attributes: [
      { name: 'label', description: 'Option group label, e.g. "Colour".' },
      { name: 'value', description: 'Currently selected option value.' },
      { name: 'options', description: 'JSON array of { value, label, disabled, swatch } options.' },
    ],
    events: [
      { name: 'bz-variant-change', description: 'Option chosen; detail carries the value.' },
    ],
    snippet: `<bz-variant-picker label="Colour" value="black" options='[
  {"value":"black","label":"Black","swatch":"#111827"},
  {"value":"white","label":"White","swatch":"#f8fafc"},
  {"value":"blue","label":"Blue","swatch":"#2563eb","disabled":true}
]'></bz-variant-picker>`,
  },
  {
    tag: 'bz-quantity-stepper',
    file: 'quantity-stepper.js',
    name: 'Quantity Stepper',
    category: 'Product',
    description: 'Minus/plus quantity control with min and max bounds.',
    attributes: [
      { name: 'value', description: 'Current quantity (default 1).' },
      { name: 'min', description: 'Minimum quantity (default 1).' },
      { name: 'max', description: 'Maximum quantity, e.g. available stock.' },
      { name: 'label', description: 'Accessible label for the control.' },
    ],
    events: [
      { name: 'bz-quantity-change', description: 'Quantity changed; detail carries the new value.' },
    ],
    snippet: `<bz-quantity-stepper value="1" min="1" max="10" label="Quantity">
</bz-quantity-stepper>`,
  },
  {
    tag: 'bz-seller-card',
    file: 'seller-card.js',
    name: 'Seller Card',
    category: 'Product',
    description: 'Shop identity card with avatar, rating, response rate, followers, and follow/chat/visit actions.',
    attributes: [
      { name: 'name', description: 'Shop name.' },
      { name: 'avatar', description: 'Shop avatar image URL.' },
      { name: 'rating', description: 'Seller rating, e.g. 4.8.' },
      { name: 'reviews', description: 'Number of seller reviews.' },
      { name: 'response-rate', description: 'Chat response rate, e.g. "98%".' },
      { name: 'followers', description: 'Follower count.' },
      { name: 'verified', description: 'Boolean; shows a verified mark.' },
      { name: 'following', description: 'Boolean; renders the follow button in following state.' },
    ],
    events: [
      { name: 'bz-follow-toggle', description: 'Follow button toggled; detail carries the new state.' },
      { name: 'bz-chat-click', description: 'Chat button clicked.' },
      { name: 'bz-shop-click', description: 'Visit shop button clicked.' },
    ],
    snippet: `<bz-seller-card name="TechBazaar BD" rating="4.8" reviews="12400"
  response-rate="98%" followers="45200" verified></bz-seller-card>`,
  },
  {
    tag: 'bz-review-card',
    file: 'review-card.js',
    name: 'Review Card',
    category: 'Product',
    description: 'One customer review with stars, verified-purchase mark, and a helpful vote.',
    attributes: [
      { name: 'author', description: 'Reviewer name.' },
      { name: 'avatar', description: 'Reviewer avatar image URL.' },
      { name: 'rating', description: 'Stars given, e.g. 5.' },
      { name: 'date', description: 'Review date label.' },
      { name: 'title', description: 'Review headline.' },
      { name: 'body', description: 'Review text.' },
      { name: 'helpful-count', description: 'How many shoppers found it helpful.' },
      { name: 'verified', description: 'Boolean; marks a verified purchase.' },
    ],
    events: [
      { name: 'bz-helpful-vote', description: 'Helpful button clicked.' },
    ],
    snippet: `<bz-review-card author="Rahim Uddin" rating="5" date="12 Dec 2026"
  title="Sound quality is superb" helpful-count="48" verified
  body="Battery easily lasts two days. Delivery to Chattogram took two days.">
</bz-review-card>`,
  },
  {
    tag: 'bz-qa-item',
    file: 'qa-item.js',
    name: 'Q&A Item',
    category: 'Product',
    description: 'One product question with its answer, asker and answerer, and a helpful vote.',
    attributes: [
      { name: 'question', description: 'The question text.' },
      { name: 'answer', description: 'The answer text.' },
      { name: 'asker', description: 'Who asked.' },
      { name: 'answerer', description: 'Who answered, e.g. the seller.' },
      { name: 'helpful-count', description: 'How many shoppers found it helpful.' },
    ],
    events: [
      { name: 'bz-helpful-vote', description: 'Helpful button clicked.' },
    ],
    snippet: `<bz-qa-item question="Is there a warranty?"
  answer="Yes, 6 months official warranty with service centres in Dhaka and Chattogram."
  asker="Tanvir H." answerer="TechBazaar BD" helpful-count="17"></bz-qa-item>`,
  },

  // ------------------------------------------------------ Cart & Checkout
  {
    tag: 'bz-cart-line-item',
    file: 'cart-line-item.js',
    name: 'Cart Line Item',
    category: 'Cart & Checkout',
    description: 'One cart row: thumbnail, variant, price, quantity stepper, and remove action.',
    attributes: [
      { name: 'product-id', description: 'Your product identifier, echoed back in events.' },
      { name: 'name', description: 'Product name.' },
      { name: 'variant', description: 'Chosen variant label, e.g. "Black · 128 GB".' },
      { name: 'price', description: 'Unit price as a number.' },
      { name: 'old-price', description: 'Original unit price before discount, if any.' },
      { name: 'quantity', description: 'Quantity in the cart.' },
      { name: 'image', description: 'Product thumbnail URL.' },
      { name: 'currency', description: 'Currency symbol (default ৳).' },
    ],
    events: [
      { name: 'bz-quantity-change', description: 'Quantity changed; detail carries product and quantity.' },
      { name: 'bz-remove-item', description: 'Remove clicked; detail carries the product.' },
    ],
    snippet: `<bz-cart-line-item product-id="p-101" name="Wireless Earbuds Pro"
  variant="Black" price="1249" old-price="1999" quantity="1"
  currency="৳" image="earbuds.jpg"></bz-cart-line-item>`,
  },
  {
    tag: 'bz-cart-drawer',
    file: 'cart-drawer.js',
    name: 'Cart Drawer',
    category: 'Cart & Checkout',
    description: 'Slide-over cart with free-shipping progress, subtotal, and checkout actions. Slot line items inside.',
    attributes: [
      { name: 'open', description: 'Boolean; drawer is visible.' },
      { name: 'subtotal', description: 'Cart subtotal as a number.' },
      { name: 'currency', description: 'Currency symbol (default ৳).' },
      { name: 'free-shipping-threshold', description: 'Subtotal that unlocks free delivery.' },
      { name: 'heading', description: 'Drawer heading (default "Your cart").' },
    ],
    events: [
      { name: 'bz-drawer-open', description: 'Drawer opened.' },
      { name: 'bz-drawer-close', description: 'Drawer closed.' },
      { name: 'bz-checkout-click', description: 'Checkout button clicked.' },
      { name: 'bz-continue-shopping', description: 'Continue shopping clicked.' },
    ],
    snippet: `<bz-cart-drawer heading="Your cart" subtotal="1249" currency="৳"
  free-shipping-threshold="1000">
  <bz-cart-line-item product-id="p-101"
    name="Wireless Earbuds Pro" price="1249" quantity="1"></bz-cart-line-item>
</bz-cart-drawer>
<script>
  document.querySelector('bz-cart-drawer').show();
</script>`,
  },
  {
    tag: 'bz-coupon-box',
    file: 'coupon-box.js',
    name: 'Coupon Box',
    category: 'Cart & Checkout',
    description: 'Promo-code entry with idle, success, and error states driven by your validation.',
    attributes: [
      { name: 'placeholder', description: 'Placeholder text, e.g. "Enter promo code".' },
      { name: 'status', description: '"idle" (default), "success", or "error".' },
      { name: 'message', description: 'Feedback line shown under the field.' },
    ],
    events: [
      { name: 'bz-coupon-apply', description: 'Apply clicked; detail carries the entered code.' },
      { name: 'bz-coupon-remove', description: 'Applied coupon removed.' },
    ],
    snippet: `<bz-coupon-box placeholder="Enter promo code"></bz-coupon-box>
<script>
  const box = document.querySelector('bz-coupon-box');
  box.addEventListener('bz-coupon-apply', (e) => {
    const ok = e.detail.code === 'BAZAAR10';
    box.setAttribute('status', ok ? 'success' : 'error');
    box.setAttribute('message', ok ? '10% discount applied.' : 'That code is not valid.');
  });
</script>`,
  },
  {
    tag: 'bz-price-summary',
    file: 'price-summary.js',
    name: 'Price Summary',
    category: 'Cart & Checkout',
    description: 'Order totals block: subtotal, delivery charge, discount, grand total, and cash-on-delivery note.',
    attributes: [
      { name: 'subtotal', description: 'Items subtotal as a number.' },
      { name: 'delivery', description: 'Delivery charge as a number (0 shows free).' },
      { name: 'discount', description: 'Discount amount as a number.' },
      { name: 'currency', description: 'Currency symbol (default ৳).' },
      { name: 'cod', description: 'Boolean; notes that cash on delivery is available.' },
    ],
    events: [],
    snippet: `<bz-price-summary subtotal="2498" delivery="60" discount="250"
  currency="৳" cod></bz-price-summary>`,
  },
  {
    tag: 'bz-delivery-options',
    file: 'delivery-options.js',
    name: 'Delivery Options',
    category: 'Cart & Checkout',
    description: 'Selectable delivery speeds with charges and arrival estimates.',
    attributes: [
      { name: 'value', description: 'Currently selected option value.' },
      { name: 'currency', description: 'Currency symbol (default ৳).' },
      { name: 'options', description: 'JSON array of { value, label, eta, price } options.' },
    ],
    events: [
      { name: 'bz-delivery-change', description: 'Delivery option chosen; detail carries the value.' },
    ],
    snippet: `<bz-delivery-options value="standard" currency="৳" options='[
  {"value":"standard","label":"Standard delivery","eta":"2–3 days","price":60},
  {"value":"express","label":"Express delivery","eta":"Next day, Dhaka","price":120},
  {"value":"pickup","label":"Pickup point","eta":"Mirpur 10 hub","price":0}
]'></bz-delivery-options>`,
  },
  {
    tag: 'bz-address-form',
    file: 'address-form.js',
    name: 'Address Form',
    category: 'Cart & Checkout',
    description: 'Delivery address form tuned for Bangladesh: name, mobile number, district, and full address.',
    attributes: [
      { name: 'name', description: 'Prefilled recipient name.' },
      { name: 'phone', description: 'Prefilled mobile number.' },
      { name: 'district', description: 'Prefilled district.' },
      { name: 'address', description: 'Prefilled street address.' },
      { name: 'districts', description: 'JSON array of district names for the select.' },
    ],
    events: [
      { name: 'bz-address-submit', description: 'Form submitted; detail carries the address fields.' },
    ],
    snippet: `<bz-address-form districts='["Dhaka","Chattogram","Khulna","Rajshahi","Sylhet","Barishal","Rangpur","Mymensingh"]'>
</bz-address-form>`,
  },
  {
    tag: 'bz-payment-picker',
    file: 'payment-picker.js',
    name: 'Payment Picker',
    category: 'Cart & Checkout',
    description: 'Payment method radio cards: cash on delivery, mobile banking, card, and more.',
    attributes: [
      { name: 'value', description: 'Currently selected method value.' },
      { name: 'options', description: 'JSON array of { value, label, description } methods.' },
    ],
    events: [
      { name: 'bz-payment-change', description: 'Payment method chosen; detail carries the value.' },
    ],
    snippet: `<bz-payment-picker value="cod" options='[
  {"value":"cod","label":"Cash on delivery","description":"Pay when your order arrives"},
  {"value":"bkash","label":"bKash","description":"Pay now with bKash"},
  {"value":"card","label":"Card","description":"Visa, Mastercard, Amex"}
]'></bz-payment-picker>`,
  },
  {
    tag: 'bz-otp-input',
    file: 'otp-input.js',
    name: 'OTP Input',
    category: 'Cart & Checkout',
    description: 'One-time-code boxes with auto-advance, paste support, and a completion event.',
    attributes: [
      { name: 'length', description: 'Number of digits (default 6).' },
      { name: 'value', description: 'Current code value.' },
    ],
    events: [
      { name: 'bz-otp-change', description: 'Code changed; detail carries the value so far.' },
      { name: 'bz-otp-complete', description: 'All digits entered; detail carries the full code.' },
    ],
    snippet: `<bz-otp-input length="6"></bz-otp-input>
<script>
  document.querySelector('bz-otp-input')
    .addEventListener('bz-otp-complete', (e) => verify(e.detail.code));
</script>`,
  },

  // ---------------------------------------------------- Feedback & State
  {
    tag: 'bz-toast-stack',
    file: 'toast-stack.js',
    name: 'Toast Stack',
    category: 'Feedback & State',
    description: 'Fixed corner notifications with auto-dismiss, hover pause, and an optional action button. Call push() to show one.',
    attributes: [],
    events: [
      { name: 'bz-toast-action', description: 'Toast action button clicked; detail carries the toast id.' },
      { name: 'bz-toast-dismiss', description: 'Toast dismissed; detail carries the toast id.' },
    ],
    snippet: `<bz-toast-stack id="toasts"></bz-toast-stack>
<script>
  document.querySelector('#toasts').push({
    type: 'success',
    title: 'Added to cart',
    message: 'Wireless Earbuds Pro · ৳1,249',
    actionLabel: 'View cart',
  });
</script>`,
  },
  {
    tag: 'bz-skeleton-card',
    file: 'skeleton-card.js',
    name: 'Skeleton Card',
    category: 'Feedback & State',
    description: 'Shimmering loading placeholder in product, list-row, and text variants.',
    attributes: [
      { name: 'variant', description: '"product" (default), "line", or "text".' },
      { name: 'lines', description: 'Number of text lines, 1–8.' },
    ],
    events: [],
    snippet: `<bz-skeleton-card variant="product"></bz-skeleton-card>
<bz-skeleton-card variant="line"></bz-skeleton-card>
<bz-skeleton-card variant="text" lines="4"></bz-skeleton-card>`,
  },
  {
    tag: 'bz-empty-state',
    file: 'empty-state.js',
    name: 'Empty State',
    category: 'Feedback & State',
    description: 'Friendly placeholder for empty carts, wishlists, and search results, with an optional call to action.',
    attributes: [
      { name: 'heading', description: 'Heading text (default "Nothing here yet").' },
      { name: 'message', description: 'Supporting text under the heading.' },
      { name: 'cta-label', description: 'Call-to-action button label; omit to hide it.' },
      { name: 'icon', description: 'Emoji or glyph in the medallion (default 🛒).' },
      { name: 'dashed', description: 'Boolean; dashed border instead of solid.' },
    ],
    events: [
      { name: 'bz-empty-cta', description: 'Call-to-action button clicked.' },
    ],
    snippet: `<bz-empty-state heading="Your cart is empty"
  message="Add something you love and it will show up here."
  cta-label="Start shopping" dashed></bz-empty-state>`,
  },
  {
    tag: 'bz-order-timeline',
    file: 'order-timeline.js',
    name: 'Order Timeline',
    category: 'Feedback & State',
    description: 'Delivery progress tracker — placed, packed, shipped, delivered — horizontal on desktop, vertical when narrow.',
    attributes: [
      { name: 'step', description: 'Current step: 0–3 or placed | packed | shipped | delivered.' },
      { name: 'steps', description: 'JSON array of { label, detail } steps; defaults to the four delivery stages.' },
    ],
    events: [],
    snippet: `<bz-order-timeline step="shipped" steps='[
  {"label":"Order placed","detail":"12 Dec, 10:24 AM"},
  {"label":"Packed","detail":"12 Dec, 4:10 PM"},
  {"label":"Shipped","detail":"On the way to Chattogram"},
  {"label":"Delivered"}
]'></bz-order-timeline>`,
  },
];
