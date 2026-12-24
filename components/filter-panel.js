/**
 * bz-filter-panel — Product filter sidebar: category checkboxes, price
 * range, minimum rating and an in-stock toggle, with Clear all.
 *
 * Attributes:
 *   currency    Currency symbol for the price fields (default "৳")
 *   min-price   Initial minimum price
 *   max-price   Initial maximum price
 *   categories  JSON array of category names
 * Properties:
 *   categories  Same array as the attribute; setting it re-renders.
 * Events:
 *   bz-filter-change  detail: { categories, minPrice, maxPrice,
 *                                minRating, inStockOnly }
 *                     (minPrice / maxPrice are numbers or null)
 *
 * Usage:
 *   <script type="module" src="./components/filter-panel.js"></script>
 *   <bz-filter-panel currency="৳" max-price="50000"></bz-filter-panel>
 */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DEFAULTS = ['Electronics', 'Fashion', 'Home & Living', 'Grocery', 'Beauty'];
const RATINGS = [
  { value: 0, label: 'Any' }, { value: 3, label: '3+ ★' },
  { value: 4, label: '4+ ★' }, { value: 4.5, label: '4.5+ ★' },
];

class BzFilterPanel extends HTMLElement {
  static get observedAttributes() { return ['currency', 'min-price', 'max-price', 'categories']; }
  constructor() {
    super(); this.attachShadow({ mode: 'open' });
    this._categories = null;
    this._selected = new Set(); this._minRating = 0; this._inStockOnly = false;
  }
  connectedCallback() { this.render(); }
  attributeChangedCallback(name, _old, value) {
    if (name === 'categories') this._categories = this.parse(value);
    if (this.shadowRoot && this.isConnected) this.render();
  }
  parse(value) {
    try { const v = JSON.parse(value); return Array.isArray(v) && v.length ? v.map(String) : null; }
    catch { return null; }
  }
  get categories() { return this._categories || this.parse(this.getAttribute('categories')) || DEFAULTS; }
  set categories(v) { this._categories = Array.isArray(v) && v.length ? v.map(String) : null; this.render(); }

  priceValue(selector) {
    const el = this.shadowRoot.querySelector(selector);
    if (!el || el.value === '') return null;
    const n = Number(el.value);
    return Number.isFinite(n) ? n : null;
  }
  emitChange() {
    this.dispatchEvent(new CustomEvent('bz-filter-change', {
      bubbles: true, composed: true,
      detail: {
        categories: [...this._selected],
        minPrice: this.priceValue('.min'),
        maxPrice: this.priceValue('.max'),
        minRating: this._minRating,
        inStockOnly: this._inStockOnly,
      },
    }));
  }
  fmt(n) { return Number(n).toLocaleString('en-IN'); }

  render() {
    const currency = this.getAttribute('currency') || '৳';
    const min = this.getAttribute('min-price') || '';
    const max = this.getAttribute('max-price') || '';
    const categories = this.categories;
    this.shadowRoot.innerHTML = `
    <style>
      :host{display:block;font-family:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);color:var(--bz-text,#0f172a)}
      *{box-sizing:border-box}
      section{background:var(--bz-surface,#fff);border:1px solid var(--bz-border,#e2e8f0);border-radius:var(--bz-radius,12px);box-shadow:var(--bz-shadow,0 1px 3px rgba(15,23,42,.05));padding:18px}
      .head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:6px}
      h2{margin:0;font-size:16px;font-weight:750}
      .clear{background:none;border:0;padding:4px 6px;border-radius:6px;cursor:pointer;font:inherit;font-size:13px;font-weight:650;color:var(--bz-primary,#0f766e)}
      .clear:hover{text-decoration:underline}
      fieldset{border:0;margin:0;padding:14px 0 4px;border-top:1px solid var(--bz-border,#e2e8f0)}
      legend{float:left;width:100%;padding:14px 0 10px;font-size:13px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--bz-text-muted,#64748b)}
      legend + *{clear:both}
      .check{display:flex;align-items:center;gap:10px;padding:6px 4px;border-radius:8px;cursor:pointer;font-size:14.5px}
      .check:hover{background:var(--bz-surface-muted,#f1f5f9)}
      .check input{width:17px;height:17px;accent-color:var(--bz-primary,#0f766e);cursor:pointer;flex:0 0 auto}
      .prices{display:flex;align-items:center;gap:8px}
      .price{flex:1;min-width:0;display:flex;align-items:center;gap:4px;border:1px solid var(--bz-border,#e2e8f0);border-radius:9px;padding:0 10px;background:var(--bz-bg,#fff)}
      .price:focus-within{border-color:var(--bz-primary,#0f766e);box-shadow:0 0 0 3px var(--bz-surface-muted,#f1f5f9)}
      .price span{color:var(--bz-text-muted,#64748b);font-size:13.5px;font-weight:650}
      .price input{width:100%;min-width:0;border:0;outline:0;background:transparent;padding:9px 0;font:inherit;font-size:14px;color:var(--bz-text,#0f172a)}
      .dash{color:var(--bz-text-muted,#64748b)}
      .hint{margin:8px 0 0;font-size:12px;color:var(--bz-text-muted,#64748b)}
      .segmented{display:flex;flex-wrap:wrap;gap:6px}
      .segmented label{cursor:pointer}
      .segmented input{position:absolute;opacity:0;pointer-events:none}
      .segmented span{display:inline-block;padding:7px 12px;border:1px solid var(--bz-border,#e2e8f0);border-radius:999px;font-size:13.5px;font-weight:600;background:var(--bz-surface,#fff);transition:background .15s ease,color .15s ease,border-color .15s ease}
      .segmented label:hover span{border-color:var(--bz-primary,#0f766e);color:var(--bz-primary,#0f766e)}
      .segmented input:checked + span{background:var(--bz-primary,#0f766e);border-color:var(--bz-primary,#0f766e);color:var(--bz-on-primary,#fff)}
      .segmented input:focus-visible + span{outline:2px solid var(--bz-primary,#0f766e);outline-offset:2px}
      .switch-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:6px 4px;font-size:14.5px;cursor:pointer}
      .switch{position:relative;width:44px;height:24px;flex:0 0 auto}
      .switch input{position:absolute;opacity:0;inset:0;margin:0;cursor:pointer}
      .track{position:absolute;inset:0;border-radius:999px;background:var(--bz-border,#e2e8f0);transition:background .15s ease;pointer-events:none}
      .track::after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(15,23,42,.3);transition:transform .15s ease}
      .switch input:checked + .track{background:var(--bz-success,#16a34a)}
      .switch input:checked + .track::after{transform:translateX(20px)}
      .switch input:focus-visible + .track{outline:2px solid var(--bz-primary,#0f766e);outline-offset:2px}
      .clear:focus-visible,.check input:focus-visible{outline:2px solid var(--bz-primary,#0f766e);outline-offset:2px}
      @media (prefers-reduced-motion:reduce){.segmented span,.track,.track::after{transition:none}}
    </style>
    <section aria-label="Filters">
      <div class="head"><h2>Filters</h2><button type="button" class="clear">Clear all</button></div>

      <fieldset>
        <legend>Category</legend>
        ${categories.map((cat) => `
          <label class="check">
            <input type="checkbox" value="${esc(cat)}" ${this._selected.has(cat) ? 'checked' : ''}>
            <span>${esc(cat)}</span>
          </label>`).join('')}
      </fieldset>

      <fieldset>
        <legend>Price</legend>
        <div class="prices">
          <label class="price"><span aria-hidden="true">${esc(currency)}</span>
            <input class="min" type="number" min="0" inputmode="numeric" placeholder="Min"
              aria-label="Minimum price in ${esc(currency)}" value="${esc(min)}"></label>
          <span class="dash" aria-hidden="true">–</span>
          <label class="price"><span aria-hidden="true">${esc(currency)}</span>
            <input class="max" type="number" min="0" inputmode="numeric" placeholder="Max"
              aria-label="Maximum price in ${esc(currency)}" value="${esc(max)}"></label>
        </div>
        <p class="hint">${max ? `Up to ${esc(currency)}${esc(this.fmt(max))}` : 'Set a range to narrow results.'}</p>
      </fieldset>

      <fieldset>
        <legend>Minimum rating</legend>
        <div class="segmented" role="radiogroup" aria-label="Minimum rating">
          ${RATINGS.map((r) => `
            <label><input type="radio" name="bz-rating" value="${r.value}"
              ${this._minRating === r.value ? 'checked' : ''}><span>${esc(r.label)}</span></label>`).join('')}
        </div>
      </fieldset>

      <fieldset>
        <legend>Availability</legend>
        <label class="switch-row">
          <span>In stock only</span>
          <span class="switch">
            <input type="checkbox" class="stock" ${this._inStockOnly ? 'checked' : ''} aria-label="In stock only">
            <span class="track" aria-hidden="true"></span>
          </span>
        </label>
      </fieldset>
    </section>`;

    this.shadowRoot.querySelectorAll('.check input').forEach((box) => {
      box.addEventListener('change', () => {
        if (box.checked) this._selected.add(box.value); else this._selected.delete(box.value);
        this.emitChange();
      });
    });
    this.shadowRoot.querySelectorAll('.price input').forEach((input) => {
      input.addEventListener('change', () => this.emitChange());
    });
    this.shadowRoot.querySelectorAll('input[name="bz-rating"]').forEach((radio) => {
      radio.addEventListener('change', () => { this._minRating = Number(radio.value); this.emitChange(); });
    });
    this.shadowRoot.querySelector('.stock').addEventListener('change', (e) => {
      this._inStockOnly = e.target.checked; this.emitChange();
    });
    this.shadowRoot.querySelector('.clear').addEventListener('click', () => {
      this._selected.clear(); this._minRating = 0; this._inStockOnly = false;
      this.removeAttribute('min-price'); this.removeAttribute('max-price');
      this.render(); this.emitChange();
    });
  }
}
if (!customElements.get('bz-filter-panel')) customElements.define('bz-filter-panel', BzFilterPanel);
