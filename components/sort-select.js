/**
 * bz-sort-select — Styled native select for sorting a product list.
 *
 * Attributes:
 *   value    Selected option value (default "relevance")
 *   options  JSON array of { value, label }
 *   label    Visible label text (default "Sort by")
 * Properties:
 *   options  Same array as the attribute; setting it re-renders.
 *   value    Selected option value (mirrors the select)
 * Events:
 *   bz-sort-change  detail: { value }
 *
 * Usage:
 *   <script type="module" src="./components/sort-select.js"></script>
 *   <bz-sort-select value="price-asc"></bz-sort-select>
 */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DEFAULTS = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'newest', label: 'Newest' },
];

class BzSortSelect extends HTMLElement {
  static get observedAttributes() { return ['value', 'options', 'label']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._options = null; }
  connectedCallback() { this.render(); }
  attributeChangedCallback(name, _old, value) {
    if (name === 'options') this._options = this.parse(value);
    if (this.shadowRoot && this.isConnected) this.render();
  }
  parse(value) {
    try {
      const v = JSON.parse(value);
      return Array.isArray(v) && v.length
        ? v.map((o) => ({ value: String(o && o.value), label: String((o && o.label) ?? (o && o.value) ?? '') }))
        : null;
    } catch { return null; }
  }
  get options() { return this._options || this.parse(this.getAttribute('options')) || DEFAULTS; }
  set options(v) {
    this._options = Array.isArray(v) && v.length
      ? v.map((o) => ({ value: String(o && o.value), label: String((o && o.label) ?? (o && o.value) ?? '') }))
      : null;
    this.render();
  }
  get value() {
    const sel = this.shadowRoot.querySelector('select');
    return sel ? sel.value : (this.getAttribute('value') || 'relevance');
  }
  set value(v) { this.setAttribute('value', v ?? ''); }

  render() {
    const options = this.options;
    const wanted = this.getAttribute('value') || 'relevance';
    const current = options.some((o) => o.value === wanted) ? wanted : options[0].value;
    const label = this.getAttribute('label') || 'Sort by';
    this.shadowRoot.innerHTML = `
    <style>
      :host{display:inline-block;font-family:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);color:var(--bz-text,#0f172a)}
      *{box-sizing:border-box}
      label{display:inline-flex;align-items:center;gap:9px;font-size:14px;font-weight:600;color:var(--bz-text-muted,#64748b)}
      .field{position:relative;display:inline-flex}
      select{appearance:none;-webkit-appearance:none;font:inherit;font-size:14px;font-weight:650;color:var(--bz-text,#0f172a);background:var(--bz-surface,#fff);border:1px solid var(--bz-border,#e2e8f0);border-radius:999px;padding:9px 36px 9px 15px;cursor:pointer;max-width:100%;transition:border-color .15s ease,box-shadow .15s ease}
      select:hover{border-color:var(--bz-primary,#0f766e)}
      select:focus-visible{outline:2px solid var(--bz-primary,#0f766e);outline-offset:2px;border-color:var(--bz-primary,#0f766e)}
      .chev{position:absolute;right:13px;top:50%;transform:translateY(-50%);pointer-events:none;color:var(--bz-text-muted,#64748b);font-size:11px}
      @media (max-width:480px){label{flex-wrap:wrap}}
      @media (prefers-reduced-motion:reduce){select{transition:none}}
    </style>
    <label>
      <span>${esc(label)}</span>
      <span class="field">
        <select aria-label="${esc(label)}">
          ${options.map((o) => `<option value="${esc(o.value)}" ${o.value === current ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}
        </select>
        <span class="chev" aria-hidden="true">▾</span>
      </span>
    </label>`;
    this.shadowRoot.querySelector('select').addEventListener('change', (e) => {
      const value = e.target.value;
      if (this.getAttribute('value') !== value) this.setAttribute('value', value);
      this.dispatchEvent(new CustomEvent('bz-sort-change', {
        bubbles: true, composed: true, detail: { value },
      }));
    });
  }
}
if (!customElements.get('bz-sort-select')) customElements.define('bz-sort-select', BzSortSelect);
