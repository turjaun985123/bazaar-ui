/**
 * bz-delivery-options — Selectable delivery method radio cards with ETA
 * and price.
 *
 * Attributes:
 *   value     Selected option value.
 *   currency  Currency symbol (default "৳").
 *   options   JSON array: [{ value, label, eta, price }]
 *             Default: standard ৳60, express ৳150, pickup Free.
 *
 * Properties:
 *   options   Same shape as the attribute (array).
 *   value     Selected option value.
 *
 * Events:
 *   bz-delivery-change  { value, price }
 *
 * Usage:
 *   <script type="module" src="./components/delivery-options.js"></script>
 *   <bz-delivery-options value="standard"></bz-delivery-options>
 */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DEFAULT_OPTIONS = [
  { value: 'standard', label: 'Standard Delivery', eta: '2-4 days', price: 60 },
  { value: 'express', label: 'Express Delivery', eta: 'Tomorrow', price: 150 },
  { value: 'pickup', label: 'Pickup Point', eta: 'Collect nearby', price: 0 },
];

class BzDeliveryOptions extends HTMLElement {
  static get observedAttributes() { return ['value', 'currency', 'options']; }
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._options = null;
  }
  connectedCallback() { this.render(); }
  attributeChangedCallback(name) {
    if (name === 'options') this._options = null;
    if (this.shadowRoot) this.render();
  }
  get options() {
    if (this._options) return this._options;
    const raw = this.getAttribute('options');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) {
          return parsed.filter((o) => o && o.value != null).map((o) => ({
            value: String(o.value),
            label: String(o.label ?? o.value),
            eta: o.eta != null ? String(o.eta) : '',
            price: Number.isFinite(parseFloat(o.price)) ? parseFloat(o.price) : 0,
          }));
        }
      } catch { /* fall through to defaults */ }
    }
    return DEFAULT_OPTIONS;
  }
  set options(v) {
    this._options = Array.isArray(v) && v.length ? v : null;
    this.render();
  }
  get value() { return this.getAttribute('value') || this.options[0]?.value || ''; }
  set value(v) { this.setAttribute('value', v ?? ''); }
  money(n) {
    return `${this.getAttribute('currency') || '৳'}${Number(n || 0).toLocaleString('en-IN')}`;
  }
  render() {
    const options = this.options;
    const selected = options.some((o) => o.value === this.value) ? this.value : options[0]?.value;
    this.shadowRoot.innerHTML = `
    <style>
      :host{display:block;font-family:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);color:var(--bz-text,#0f172a)}
      *{box-sizing:border-box}
      .group{display:flex;flex-direction:column;gap:10px}
      .card{display:flex;align-items:center;gap:13px;width:100%;text-align:left;padding:15px 16px;background:var(--bz-surface,#fff);border:1.5px solid var(--bz-border,#e2e8f0);border-radius:var(--bz-radius,12px);font:inherit;color:inherit;cursor:pointer;transition:border-color .15s,background .15s,box-shadow .15s}
      .card:hover{border-color:var(--bz-text-muted,#64748b)}
      .card[aria-checked="true"]{border-color:var(--bz-primary,#0f766e);background:var(--bz-surface-muted,#f1f5f9);box-shadow:0 0 0 1px var(--bz-primary,#0f766e)}
      .radio{flex:none;width:20px;height:20px;border-radius:50%;border:2px solid var(--bz-border,#e2e8f0);display:grid;place-items:center;background:var(--bz-bg,#fff);transition:border-color .15s}
      .card[aria-checked="true"] .radio{border-color:var(--bz-primary,#0f766e)}
      .radio::after{content:"";width:10px;height:10px;border-radius:50%;background:var(--bz-primary,#0f766e);transform:scale(0);transition:transform .15s}
      .card[aria-checked="true"] .radio::after{transform:scale(1)}
      .text{flex:1;min-width:0}
      .label{display:block;font-weight:650;font-size:15px}
      .eta{display:block;margin-top:2px;font-size:13px;color:var(--bz-text-muted,#64748b)}
      .price{flex:none;font-weight:750;font-size:15px}
      .price.free{color:var(--bz-success,#16a34a)}
      .card:focus-visible{outline:2px solid var(--bz-primary,#0f766e);outline-offset:2px}
      @media (prefers-reduced-motion:reduce){*{transition:none!important}}
    </style>
    <div class="group" role="radiogroup" aria-label="Delivery options">
      ${options.map((o) => `
      <button type="button" class="card" role="radio" data-value="${esc(o.value)}"
        aria-checked="${o.value === selected ? 'true' : 'false'}"
        tabindex="${o.value === selected ? '0' : '-1'}">
        <span class="radio" aria-hidden="true"></span>
        <span class="text">
          <span class="label">${esc(o.label)}</span>
          ${o.eta ? `<span class="eta">${esc(o.eta)}</span>` : ''}
        </span>
        <span class="price${o.price === 0 ? ' free' : ''}">${o.price === 0 ? 'Free' : esc(this.money(o.price))}</span>
      </button>`).join('')}
    </div>`;

    const cards = [...this.shadowRoot.querySelectorAll('.card')];
    const select = (card, focus = false) => {
      const option = options.find((o) => o.value === card.dataset.value);
      if (!option) return;
      const changed = option.value !== this.value;
      this.setAttribute('value', option.value);
      if (focus) this.shadowRoot.querySelector(`[data-value="${CSS.escape(option.value)}"]`)?.focus();
      if (changed) {
        this.dispatchEvent(new CustomEvent('bz-delivery-change', {
          bubbles: true, composed: true, detail: { value: option.value, price: option.price },
        }));
      }
    };
    cards.forEach((card, i) => {
      card.addEventListener('click', () => select(card));
      card.addEventListener('keydown', (e) => {
        let next = null;
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = cards[(i + 1) % cards.length];
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = cards[(i - 1 + cards.length) % cards.length];
        if (next) { e.preventDefault(); select(next, true); }
      });
    });
  }
}
if (!customElements.get('bz-delivery-options')) customElements.define('bz-delivery-options', BzDeliveryOptions);
