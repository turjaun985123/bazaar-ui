/**
 * bz-price-tag — price display with optional struck-through old price
 * and a computed discount percentage chip.
 *
 * Attributes:
 *   price      Current price (number).
 *   old-price  Previous price (number); shown struck when greater.
 *   currency   Currency symbol. Default "৳".
 *   size       "sm" | "md" (default) | "lg".
 *
 * Events: none.
 *
 * Usage:
 *   <script type="module" src="components/price-tag.js"></script>
 *   <bz-price-tag price="2499" old-price="3999" size="lg"></bz-price-tag>
 */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (v, d = 0) => { const n = Number(v); return Number.isFinite(n) ? n : d; };
const money = (v, cur) => `${cur}${num(v).toLocaleString('en-IN')}`;

class BzPriceTag extends HTMLElement {
  static get observedAttributes() { return ['price', 'old-price', 'currency', 'size']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); }
  connectedCallback() { this.render(); }
  attributeChangedCallback() { if (this.isConnected) this.render(); }

  render() {
    const price = num(this.getAttribute('price'));
    const oldPrice = num(this.getAttribute('old-price'));
    const currency = this.getAttribute('currency') || '৳';
    const size = ['sm', 'md', 'lg'].includes(this.getAttribute('size'))
      ? this.getAttribute('size') : 'md';
    const discount = oldPrice > price && oldPrice > 0
      ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;
    const label = discount
      ? `Price ${money(price, currency)}, was ${money(oldPrice, currency)}, ${discount}% off`
      : `Price ${money(price, currency)}`;

    this.shadowRoot.innerHTML = `
    <style>
      :host {
        display: inline-block;
        font-family: var(--bz-font, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif);
      }
      .tag { display: inline-flex; align-items: baseline; flex-wrap: wrap; gap: .45em; color: var(--bz-text, #0f172a); }
      .price { font-weight: 800; color: var(--bz-primary, #0f766e); letter-spacing: -.01em; }
      .old { color: var(--bz-text-muted, #64748b); text-decoration: line-through; }
      .chip {
        align-self: center; padding: .12em .5em; border-radius: 999px;
        background: var(--bz-danger, #dc2626); color: #fff; font-weight: 700; line-height: 1.4;
      }
      .sm .price { font-size: .92rem; } .sm .old { font-size: .8rem; }  .sm .chip { font-size: .68rem; }
      .md .price { font-size: 1.15rem; } .md .old { font-size: .92rem; } .md .chip { font-size: .74rem; }
      .lg .price { font-size: 1.7rem; } .lg .old { font-size: 1.05rem; } .lg .chip { font-size: .82rem; }
      @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
    </style>
    <span class="tag ${size}" role="text" aria-label="${esc(label)}">
      <span class="price">${esc(money(price, currency))}</span>
      ${discount ? `<span class="old">${esc(money(oldPrice, currency))}</span>
      <span class="chip">-${discount}%</span>` : ''}
    </span>`;
  }
}

if (!customElements.get('bz-price-tag')) customElements.define('bz-price-tag', BzPriceTag);
