/**
 * bz-cart-line-item — A single cart row with thumbnail, variant, unit price,
 * quantity stepper, line total and remove action.
 *
 * Attributes:
 *   product-id    Product identifier (sent in events).
 *   name          Product name.
 *   variant       Variant label, e.g. "Size M · Black".
 *   price         Unit price (number).
 *   old-price     Optional struck-through unit price.
 *   quantity      Quantity (default 1).
 *   image         Thumbnail image URL.
 *   currency      Currency symbol (default "৳").
 *   max-quantity  Maximum allowed quantity.
 *
 * Events:
 *   bz-quantity-change  { id, quantity }
 *   bz-remove-item      { id, name }
 *
 * Usage:
 *   <script type="module" src="./components/cart-line-item.js"></script>
 *   <bz-cart-line-item product-id="p1" name="Cotton Panjabi" variant="Size L"
 *     price="1290" old-price="1590" quantity="2"></bz-cart-line-item>
 */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

class BzCartLineItem extends HTMLElement {
  static get observedAttributes() {
    return ['product-id', 'name', 'variant', 'price', 'old-price', 'quantity', 'image', 'currency', 'max-quantity'];
  }
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }
  connectedCallback() { this.render(); }
  attributeChangedCallback() { if (this.shadowRoot) this.render(); }

  get quantity() {
    const q = parseInt(this.getAttribute('quantity'), 10);
    return Number.isFinite(q) && q > 0 ? q : 1;
  }
  get price() {
    const p = parseFloat(this.getAttribute('price'));
    return Number.isFinite(p) ? p : 0;
  }
  money(n) {
    const cur = this.getAttribute('currency') || '৳';
    return `${cur}${Number(n || 0).toLocaleString('en-IN')}`;
  }
  setQuantity(q, focusSelector) {
    const max = parseInt(this.getAttribute('max-quantity'), 10);
    let next = Math.max(1, q);
    if (Number.isFinite(max) && max > 0) next = Math.min(next, max);
    if (next === this.quantity) { this.render(); return; }
    this.setAttribute('quantity', String(next));
    if (focusSelector) this.shadowRoot.querySelector(focusSelector)?.focus();
    this.dispatchEvent(new CustomEvent('bz-quantity-change', {
      bubbles: true, composed: true,
      detail: { id: this.getAttribute('product-id') || '', quantity: next },
    }));
  }
  render() {
    const name = this.getAttribute('name') || 'Product';
    const variant = this.getAttribute('variant') || '';
    const image = this.getAttribute('image') || '';
    const oldPrice = parseFloat(this.getAttribute('old-price'));
    const qty = this.quantity;
    const max = parseInt(this.getAttribute('max-quantity'), 10);
    const atMax = Number.isFinite(max) && max > 0 && qty >= max;
    const total = this.price * qty;
    const initial = esc(name.trim().charAt(0).toUpperCase() || '?');

    this.shadowRoot.innerHTML = `
    <style>
      :host{display:block;font-family:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);color:var(--bz-text,#0f172a)}
      *{box-sizing:border-box}
      .row{display:flex;gap:14px;padding:16px;background:var(--bz-surface,#fff);border:1px solid var(--bz-border,#e2e8f0);border-radius:var(--bz-radius,12px)}
      .thumb{flex:0 0 76px;width:76px;height:76px;border-radius:calc(var(--bz-radius,12px) - 4px);overflow:hidden;background:var(--bz-surface-muted,#f1f5f9);display:grid;place-items:center;color:var(--bz-primary,#0f766e);font-size:28px;font-weight:700}
      .thumb img{width:100%;height:100%;object-fit:cover;display:block}
      .main{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
      .top{display:flex;gap:10px;align-items:flex-start;justify-content:space-between}
      .name{font-weight:650;font-size:15px;line-height:1.35;overflow-wrap:anywhere}
      .variant{font-size:13px;color:var(--bz-text-muted,#64748b)}
      .unit{font-size:13px;color:var(--bz-text-muted,#64748b);margin-top:2px}
      .unit s{margin-left:6px}
      .remove{flex:none;border:0;background:transparent;color:var(--bz-text-muted,#64748b);cursor:pointer;padding:6px;border-radius:8px;line-height:0;transition:color .15s,background .15s}
      .remove:hover{color:var(--bz-danger,#dc2626);background:var(--bz-surface-muted,#f1f5f9)}
      .bottom{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:auto;padding-top:10px;flex-wrap:wrap}
      .stepper{display:inline-flex;align-items:center;border:1px solid var(--bz-border,#e2e8f0);border-radius:999px;overflow:hidden;background:var(--bz-bg,#fff)}
      .stepper button{width:34px;height:34px;border:0;background:transparent;color:var(--bz-text,#0f172a);font-size:18px;cursor:pointer;display:grid;place-items:center;transition:background .15s}
      .stepper button:hover:not(:disabled){background:var(--bz-surface-muted,#f1f5f9)}
      .stepper button:disabled{opacity:.35;cursor:not-allowed}
      .qty{min-width:36px;text-align:center;font-weight:650;font-size:14px}
      .total{text-align:right}
      .total small{display:block;font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:var(--bz-text-muted,#64748b)}
      .total strong{font-size:16px}
      button:focus-visible{outline:2px solid var(--bz-primary,#0f766e);outline-offset:2px}
      @media (max-width:480px){.thumb{flex-basis:60px;width:60px;height:60px}.row{padding:12px;gap:11px}}
      @media (prefers-reduced-motion:reduce){*{transition:none!important}}
    </style>
    <article class="row">
      <div class="thumb">${image ? `<img src="${esc(image)}" alt="${esc(name)}" loading="lazy">` : initial}</div>
      <div class="main">
        <div class="top">
          <div>
            <div class="name">${esc(name)}</div>
            ${variant ? `<div class="variant">${esc(variant)}</div>` : ''}
            <div class="unit">${esc(this.money(this.price))} each${Number.isFinite(oldPrice) && oldPrice > this.price ? `<s>${esc(this.money(oldPrice))}</s>` : ''}</div>
          </div>
          <button class="remove" type="button" aria-label="Remove ${esc(name)} from cart" title="Remove">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2m1 0-1 14H8L7 6m4 4v6m4-6v6"/></svg>
          </button>
        </div>
        <div class="bottom">
          <div class="stepper" role="group" aria-label="Quantity for ${esc(name)}">
            <button type="button" data-dec aria-label="Decrease quantity" ${qty <= 1 ? 'disabled' : ''}>−</button>
            <span class="qty" aria-live="polite">${qty}</span>
            <button type="button" data-inc aria-label="Increase quantity" ${atMax ? 'disabled' : ''}>+</button>
          </div>
          <div class="total"><small>Line total</small><strong>${esc(this.money(total))}</strong></div>
        </div>
      </div>
    </article>`;

    this.shadowRoot.querySelector('[data-dec]').addEventListener('click', () => this.setQuantity(this.quantity - 1, '[data-dec]'));
    this.shadowRoot.querySelector('[data-inc]').addEventListener('click', () => this.setQuantity(this.quantity + 1, '[data-inc]'));
    this.shadowRoot.querySelector('.remove').addEventListener('click', () => {
      this.dispatchEvent(new CustomEvent('bz-remove-item', {
        bubbles: true, composed: true,
        detail: { id: this.getAttribute('product-id') || '', name },
      }));
    });
  }
}
if (!customElements.get('bz-cart-line-item')) customElements.define('bz-cart-line-item', BzCartLineItem);
