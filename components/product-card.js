/**
 * bz-product-card — marketplace product card with image, rating, price,
 * stock state, wishlist toggle and add-to-cart action.
 *
 * Attributes:
 *   product-id  Product identifier, echoed in event payloads.
 *   name        Product name (clamped to two lines).
 *   price       Current price (number).
 *   old-price   Previous price (number); discount % is computed from it.
 *   currency    Currency symbol. Default "৳".
 *   rating      Average rating, 0–5.
 *   reviews     Review count.
 *   seller      Seller / shop name.
 *   image       Image URL or data URI. A placeholder shows when absent.
 *   badge       Promotional label, e.g. "Flash Sale".
 *   stock       "in" (default) | "low" | "out".
 *   wishlisted  Boolean; wishlist heart starts active.
 *
 * Events:
 *   bz-add-to-cart     detail: { id, name, price }
 *   bz-wishlist-toggle detail: { id, wishlisted }
 *   bz-product-click   detail: { id, name }  (image / name click)
 *
 * Usage:
 *   <script type="module" src="components/product-card.js"></script>
 *   <bz-product-card product-id="p1" name="Wireless Earbuds" price="2499"
 *     old-price="3999" rating="4.6" reviews="1284" seller="TechBazaar"
 *     badge="Flash Sale" stock="low"></bz-product-card>
 */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (v, d = 0) => { const n = Number(v); return Number.isFinite(n) ? n : d; };
const bool = (el, name) => el.hasAttribute(name) && el.getAttribute(name) !== 'false';
const money = (v, cur) => `${cur}${num(v).toLocaleString('en-IN')}`;

class BzProductCard extends HTMLElement {
  static get observedAttributes() {
    return ['product-id', 'name', 'price', 'old-price', 'currency', 'rating',
      'reviews', 'seller', 'image', 'badge', 'stock', 'wishlisted'];
  }
  constructor() { super(); this.attachShadow({ mode: 'open' }); }
  connectedCallback() { this.render(); }
  attributeChangedCallback() { if (this.isConnected) this.render(); }

  emit(type, detail) {
    this.dispatchEvent(new CustomEvent(type, { bubbles: true, composed: true, detail }));
  }

  stars(rating) {
    let out = '';
    for (let i = 1; i <= 5; i++) {
      const fill = Math.max(0, Math.min(1, rating - (i - 1))) * 100;
      out += `<span class="star"><span class="star-fill" style="width:${fill}%">★</span>★</span>`;
    }
    return out;
  }

  render() {
    const id = this.getAttribute('product-id') || '';
    const name = this.getAttribute('name') || 'Untitled product';
    const price = num(this.getAttribute('price'));
    const oldPrice = num(this.getAttribute('old-price'));
    const currency = this.getAttribute('currency') || '৳';
    const rating = Math.max(0, Math.min(5, num(this.getAttribute('rating'))));
    const reviews = num(this.getAttribute('reviews'));
    const seller = this.getAttribute('seller') || '';
    const image = this.getAttribute('image') || '';
    const badge = this.getAttribute('badge') || '';
    const stock = ['in', 'low', 'out'].includes(this.getAttribute('stock'))
      ? this.getAttribute('stock') : 'in';
    const wishlisted = bool(this, 'wishlisted');
    const discount = oldPrice > price && oldPrice > 0
      ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;
    const out = stock === 'out';

    this.shadowRoot.innerHTML = `
    <style>
      :host { display: block; font-family: var(--bz-font, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif); }
      * { box-sizing: border-box; }
      .card {
        display: flex; flex-direction: column; height: 100%; overflow: hidden;
        background: var(--bz-surface, #fff); color: var(--bz-text, #0f172a);
        border: 1px solid var(--bz-border, #e2e8f0);
        border-radius: var(--bz-radius, 12px);
        box-shadow: var(--bz-shadow, 0 1px 3px rgba(15, 23, 42, .08));
        transition: transform .18s ease, box-shadow .18s ease;
      }
      .card:hover { transform: translateY(-3px); box-shadow: var(--bz-shadow, 0 10px 24px rgba(15, 23, 42, .14)); }
      .media { position: relative; aspect-ratio: 4 / 3; background: var(--bz-surface-muted, #f1f5f9); }
      .media button.open { display: block; width: 100%; height: 100%; padding: 0; border: 0; background: none; cursor: pointer; }
      .media img { width: 100%; height: 100%; object-fit: cover; display: block; }
      .placeholder {
        width: 100%; height: 100%; display: grid; place-items: center;
        color: var(--bz-text-muted, #64748b); font-size: 2.4rem; user-select: none;
        background: linear-gradient(135deg, var(--bz-surface-muted, #f1f5f9), var(--bz-bg, #fff));
      }
      .out .media img, .out .placeholder { filter: grayscale(1); opacity: .55; }
      .badge {
        position: absolute; top: .6rem; left: .6rem; padding: .2rem .55rem;
        background: var(--bz-accent, #f59e0b); color: #1c1005; border-radius: 999px;
        font-size: .72rem; font-weight: 700; letter-spacing: .02em;
      }
      .discount {
        position: absolute; bottom: .6rem; left: .6rem; padding: .15rem .5rem;
        background: var(--bz-danger, #dc2626); color: #fff; border-radius: 6px;
        font-size: .75rem; font-weight: 700;
      }
      .wish {
        position: absolute; top: .5rem; right: .5rem; width: 2.1rem; height: 2.1rem;
        display: grid; place-items: center; border-radius: 50%; cursor: pointer;
        border: 1px solid var(--bz-border, #e2e8f0);
        background: var(--bz-surface, #fff); color: var(--bz-text-muted, #64748b);
        font-size: 1.05rem; line-height: 1; transition: color .15s ease, transform .15s ease;
      }
      .wish:hover { transform: scale(1.08); }
      .wish[aria-pressed="true"] { color: var(--bz-danger, #dc2626); }
      .body { display: flex; flex-direction: column; gap: .4rem; padding: .85rem .95rem 1rem; flex: 1; }
      .name {
        margin: 0; font-size: .98rem; font-weight: 600; line-height: 1.35; cursor: pointer;
        display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
      }
      .name:hover { color: var(--bz-primary, #0f766e); }
      .rating { display: flex; align-items: center; gap: .4rem; font-size: .82rem; color: var(--bz-text-muted, #64748b); }
      .stars { display: inline-flex; letter-spacing: .05em; }
      .star { position: relative; color: var(--bz-border, #e2e8f0); font-size: .9rem; line-height: 1; }
      .star-fill { position: absolute; inset: 0 auto 0 0; overflow: hidden; color: var(--bz-accent, #f59e0b); }
      .price-row { display: flex; align-items: baseline; flex-wrap: wrap; gap: .5rem; margin-top: auto; }
      .price { font-size: 1.18rem; font-weight: 800; color: var(--bz-primary, #0f766e); }
      .old { color: var(--bz-text-muted, #64748b); text-decoration: line-through; font-size: .88rem; }
      .seller { font-size: .8rem; color: var(--bz-text-muted, #64748b); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .stock { font-size: .8rem; font-weight: 600; }
      .stock.low { color: var(--bz-warning, #d97706); }
      .stock.out { color: var(--bz-danger, #dc2626); }
      .add {
        margin-top: .35rem; padding: .62rem 1rem; border: 0; border-radius: calc(var(--bz-radius, 12px) - 4px);
        background: var(--bz-primary, #0f766e); color: var(--bz-on-primary, #fff);
        font: inherit; font-weight: 700; cursor: pointer; transition: background .15s ease;
      }
      .add:hover:not(:disabled) { background: var(--bz-primary-hover, #115e59); }
      .add:disabled { opacity: .5; cursor: not-allowed; }
      button:focus-visible, .name:focus-visible {
        outline: 2px solid var(--bz-primary, #0f766e); outline-offset: 2px;
      }
      @media (prefers-reduced-motion: reduce) {
        .card, .wish, .add { transition: none; }
        .card:hover { transform: none; }
      }
    </style>
    <article class="card${out ? ' out' : ''}">
      <div class="media">
        <button class="open" type="button" aria-label="View ${esc(name)}">
          ${image
            ? `<img src="${esc(image)}" alt="${esc(name)}" loading="lazy">`
            : `<span class="placeholder" aria-hidden="true"><svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h15l-1.5 9h-12z"/><path d="M6 7L5 3H2"/><circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/></svg></span>`}
        </button>
        ${badge ? `<span class="badge">${esc(badge)}</span>` : ''}
        ${discount ? `<span class="discount">-${discount}%</span>` : ''}
        <button class="wish" type="button" aria-pressed="${wishlisted}"
          aria-label="${wishlisted ? 'Remove from' : 'Add to'} wishlist">${wishlisted ? '♥' : '♡'}</button>
      </div>
      <div class="body">
        <h3 class="name" tabindex="0" role="button">${esc(name)}</h3>
        <div class="rating">
          <span class="stars" role="img" aria-label="Rated ${rating} out of 5">${this.stars(rating)}</span>
          <span>${rating ? rating.toFixed(1) : '—'}${reviews ? ` (${reviews.toLocaleString('en-IN')})` : ''}</span>
        </div>
        <div class="price-row">
          <span class="price">${esc(money(price, currency))}</span>
          ${oldPrice > price ? `<span class="old">${esc(money(oldPrice, currency))}</span>` : ''}
        </div>
        ${seller ? `<div class="seller">Sold by ${esc(seller)}</div>` : ''}
        ${stock === 'low' ? '<div class="stock low">Only a few left</div>' : ''}
        ${out ? '<div class="stock out">Out of stock</div>' : ''}
        <button class="add" type="button" ${out ? 'disabled' : ''}>Add to Cart</button>
      </div>
    </article>`;

    const root = this.shadowRoot;
    const open = () => this.emit('bz-product-click', { id, name });
    root.querySelector('.open').addEventListener('click', open);
    const nameEl = root.querySelector('.name');
    nameEl.addEventListener('click', open);
    nameEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
    });
    root.querySelector('.wish').addEventListener('click', () => {
      const next = !bool(this, 'wishlisted');
      if (next) this.setAttribute('wishlisted', ''); else this.removeAttribute('wishlisted');
      this.emit('bz-wishlist-toggle', { id, wishlisted: next });
    });
    root.querySelector('.add').addEventListener('click', () => {
      if (!out) this.emit('bz-add-to-cart', { id, name, price });
    });
  }
}

if (!customElements.get('bz-product-card')) customElements.define('bz-product-card', BzProductCard);
