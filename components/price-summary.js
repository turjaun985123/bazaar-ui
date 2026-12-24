/**
 * bz-price-summary — Order totals card: subtotal, delivery, discount and
 * computed total, with optional Cash on Delivery note.
 *
 * Attributes:
 *   subtotal  Items subtotal (number).
 *   delivery  Delivery charge (number; 0 shows "Free").
 *   discount  Discount amount (number; row hidden when 0).
 *   currency  Currency symbol (default "৳").
 *   cod       Boolean; presence shows "Cash on Delivery available".
 *
 * Events: none.
 *
 * Usage:
 *   <script type="module" src="./components/price-summary.js"></script>
 *   <bz-price-summary subtotal="2580" delivery="60" discount="200" cod></bz-price-summary>
 */
class BzPriceSummary extends HTMLElement {
  static get observedAttributes() { return ['subtotal', 'delivery', 'discount', 'currency', 'cod']; }
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }
  connectedCallback() { this.render(); }
  attributeChangedCallback() { if (this.shadowRoot) this.render(); }
  num(name) {
    const n = parseFloat(this.getAttribute(name));
    return Number.isFinite(n) ? n : 0;
  }
  money(n) {
    return `${this.getAttribute('currency') || '৳'}${Number(n || 0).toLocaleString('en-IN')}`;
  }
  render() {
    const subtotal = this.num('subtotal');
    const delivery = this.num('delivery');
    const discount = this.num('discount');
    const total = Math.max(0, subtotal + delivery - discount);
    const cod = this.hasAttribute('cod');

    this.shadowRoot.innerHTML = `
    <style>
      :host{display:block;font-family:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);color:var(--bz-text,#0f172a)}
      *{box-sizing:border-box}
      .card{background:var(--bz-surface,#fff);border:1px solid var(--bz-border,#e2e8f0);border-radius:var(--bz-radius,12px);padding:18px 20px}
      h3{margin:0 0 14px;font-size:15px}
      .row{display:flex;justify-content:space-between;align-items:baseline;gap:16px;padding:5px 0;font-size:14.5px}
      .row .label{color:var(--bz-text-muted,#64748b)}
      .row .value{font-weight:600;white-space:nowrap}
      .free,.discount{color:var(--bz-success,#16a34a);font-weight:700}
      .divider{border:0;border-top:1px dashed var(--bz-border,#e2e8f0);margin:12px 0}
      .total{display:flex;justify-content:space-between;align-items:baseline;gap:16px;font-size:16px}
      .total strong{font-size:21px;color:var(--bz-primary,#0f766e)}
      .vat{margin:6px 0 0;font-size:12px;color:var(--bz-text-muted,#64748b);text-align:right}
      .cod{display:flex;gap:9px;align-items:center;margin-top:14px;padding:11px 13px;border-radius:calc(var(--bz-radius,12px) - 4px);background:var(--bz-surface-muted,#f1f5f9);font-size:13.5px;font-weight:600}
      .cod svg{flex:none;color:var(--bz-success,#16a34a)}
      @media (prefers-reduced-motion:reduce){*{transition:none!important}}
    </style>
    <section class="card" aria-label="Price summary">
      <h3>Price Summary</h3>
      <div class="row"><span class="label">Subtotal</span><span class="value">${this.money(subtotal)}</span></div>
      <div class="row"><span class="label">Delivery</span>${delivery === 0
        ? '<span class="value free">Free</span>'
        : `<span class="value">${this.money(delivery)}</span>`}</div>
      ${discount > 0 ? `<div class="row"><span class="label">Discount</span><span class="value discount">−${this.money(discount)}</span></div>` : ''}
      <hr class="divider">
      <div class="total"><span>Total</span><strong>${this.money(total)}</strong></div>
      <p class="vat">VAT included where applicable</p>
      ${cod ? `
      <div class="cod">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 12h.01M18 12h.01"/></svg>
        Cash on Delivery available
      </div>` : ''}
    </section>`;
  }
}
if (!customElements.get('bz-price-summary')) customElements.define('bz-price-summary', BzPriceSummary);
