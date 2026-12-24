/**
 * bz-quantity-stepper — quantity selector with minus/plus buttons and a
 * directly editable numeric input, clamped between min and max.
 *
 * Attributes:
 *   value  Current quantity. Default 1.
 *   min    Minimum quantity. Default 1.
 *   max    Maximum quantity. Default 99.
 *   label  Accessible label. Default "Quantity".
 *
 * Properties:
 *   value  Get/set the numeric quantity (clamped on set).
 *
 * Events:
 *   bz-quantity-change  detail: { value }  (on every effective change)
 *
 * Usage:
 *   <script type="module" src="components/quantity-stepper.js"></script>
 *   <bz-quantity-stepper value="2" min="1" max="10"></bz-quantity-stepper>
 */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (v, d = 0) => { const n = Number(v); return Number.isFinite(n) ? n : d; };

class BzQuantityStepper extends HTMLElement {
  static get observedAttributes() { return ['value', 'min', 'max', 'label']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); }
  connectedCallback() { this.render(); }
  attributeChangedCallback() { if (this.isConnected) this.render(); }

  get min() { return Math.round(num(this.getAttribute('min'), 1)); }
  get max() { return Math.max(this.min, Math.round(num(this.getAttribute('max'), 99))); }
  clamp(v) { return Math.max(this.min, Math.min(this.max, Math.round(num(v, this.min)))); }
  get value() { return this.clamp(this.getAttribute('value') ?? 1); }
  set value(v) { this.setAttribute('value', String(this.clamp(v))); }

  commit(next) {
    const value = this.clamp(next);
    if (value === this.value && this.hasAttribute('value')) { this.render(); return; }
    this.setAttribute('value', String(value));
    this.dispatchEvent(new CustomEvent('bz-quantity-change', {
      bubbles: true, composed: true, detail: { value },
    }));
  }

  render() {
    const value = this.value;
    const label = this.getAttribute('label') || 'Quantity';

    this.shadowRoot.innerHTML = `
    <style>
      :host {
        display: inline-block;
        font-family: var(--bz-font, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif);
        color: var(--bz-text, #0f172a);
      }
      * { box-sizing: border-box; }
      .stepper {
        display: inline-flex; align-items: stretch; overflow: hidden;
        border: 1.5px solid var(--bz-border, #e2e8f0);
        border-radius: calc(var(--bz-radius, 12px) - 4px);
        background: var(--bz-surface, #fff);
      }
      button {
        width: 2.5rem; min-height: 2.6rem; border: 0; cursor: pointer;
        display: grid; place-items: center; font-size: 1.15rem; line-height: 1;
        background: var(--bz-surface-muted, #f1f5f9); color: var(--bz-text, #0f172a);
        transition: background .15s ease, color .15s ease;
      }
      button:hover:not(:disabled) { background: var(--bz-primary, #0f766e); color: var(--bz-on-primary, #fff); }
      button:disabled { opacity: .4; cursor: not-allowed; }
      input {
        width: 3.2rem; border: 0; text-align: center; font: inherit; font-weight: 700;
        background: var(--bz-surface, #fff); color: var(--bz-text, #0f172a);
        -moz-appearance: textfield; appearance: textfield;
      }
      input::-webkit-outer-spin-button, input::-webkit-inner-spin-button {
        -webkit-appearance: none; margin: 0;
      }
      button:focus-visible, input:focus-visible {
        outline: 2px solid var(--bz-primary, #0f766e); outline-offset: -2px;
      }
      @media (prefers-reduced-motion: reduce) { button { transition: none; } }
    </style>
    <div class="stepper" role="group" aria-label="${esc(label)}">
      <button class="minus" type="button" aria-label="Decrease quantity"
        ${value <= this.min ? 'disabled' : ''}>−</button>
      <input type="number" inputmode="numeric" value="${value}"
        min="${this.min}" max="${this.max}" step="1"
        aria-label="${esc(label)}">
      <button class="plus" type="button" aria-label="Increase quantity"
        ${value >= this.max ? 'disabled' : ''}>+</button>
    </div>`;

    const input = this.shadowRoot.querySelector('input');
    this.shadowRoot.querySelector('.minus')
      .addEventListener('click', () => this.commit(this.value - 1));
    this.shadowRoot.querySelector('.plus')
      .addEventListener('click', () => this.commit(this.value + 1));
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); this.commit(input.value); input.blur(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); this.commit(this.value + 1); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); this.commit(this.value - 1); }
    });
    input.addEventListener('change', () => this.commit(input.value));
    input.addEventListener('blur', () => {
      if (input.value === '' || this.clamp(input.value) !== num(input.value)) this.render();
    });
  }
}

if (!customElements.get('bz-quantity-stepper')) customElements.define('bz-quantity-stepper', BzQuantityStepper);
