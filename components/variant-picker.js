/**
 * bz-variant-picker — selectable product variant chips (size, colour, …)
 * with optional colour swatches and disabled options.
 *
 * Attributes:
 *   label    Group label, e.g. "Size". Default "Variant".
 *   value    Currently selected option value.
 *   options  JSON array: [{ "value": "M", "label": "Medium",
 *            "disabled": false, "swatch": "#0f766e" }].
 *            Defaults to sizes S / M / L / XL.
 *
 * Properties:
 *   options  Get/set the option list as an array.
 *   value    Get/set the selected value.
 *
 * Events:
 *   bz-variant-change  detail: { value }
 *
 * Usage:
 *   <script type="module" src="components/variant-picker.js"></script>
 *   <bz-variant-picker label="Size" value="M"
 *     options='[{"value":"S"},{"value":"M"},{"value":"L","disabled":true}]'>
 *   </bz-variant-picker>
 */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* Only plain colour values may reach the swatch style. */
const safeColor = (s) => /^(#[0-9a-f]{3,8}|[a-z]+|rgba?\([\d\s.,%]+\)|hsla?\([\d\s.,%]+\)|var\(--[\w-]+\))$/i
  .test(String(s).trim()) ? String(s).trim() : '';

const DEFAULT_OPTIONS = [
  { value: 'S' }, { value: 'M' }, { value: 'L' }, { value: 'XL' },
];

class BzVariantPicker extends HTMLElement {
  static get observedAttributes() { return ['label', 'value', 'options']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._options = null; }
  connectedCallback() { this.render(); }
  attributeChangedCallback(name) {
    if (name === 'options') this._options = null;
    if (this.isConnected) this.render();
  }

  get options() {
    if (this._options) return this._options;
    let parsed = null;
    try { parsed = JSON.parse(this.getAttribute('options') || 'null'); } catch { parsed = null; }
    const list = Array.isArray(parsed) ? parsed : [];
    const normalized = list
      .filter((o) => o && o.value !== undefined && o.value !== null)
      .map((o) => ({
        value: String(o.value),
        label: o.label !== undefined ? String(o.label) : String(o.value),
        disabled: o.disabled === true || o.disabled === 'true',
        swatch: o.swatch ? safeColor(o.swatch) : '',
      }));
    return normalized.length ? normalized : DEFAULT_OPTIONS;
  }
  set options(value) {
    this._options = Array.isArray(value) && value.length
      ? value.filter((o) => o && o.value !== undefined && o.value !== null).map((o) => ({
          value: String(o.value),
          label: o.label !== undefined ? String(o.label) : String(o.value),
          disabled: !!o.disabled,
          swatch: o.swatch ? safeColor(o.swatch) : '',
        }))
      : null;
    if (this.isConnected) this.render();
  }
  get value() { return this.getAttribute('value') || ''; }
  set value(v) { this.setAttribute('value', String(v)); }

  render() {
    const label = this.getAttribute('label') || 'Variant';
    const options = this.options;
    const selected = this.value;
    const selectedOption = options.find((o) => o.value === selected);

    this.shadowRoot.innerHTML = `
    <style>
      :host {
        display: block;
        font-family: var(--bz-font, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif);
        color: var(--bz-text, #0f172a);
      }
      * { box-sizing: border-box; }
      .head { display: flex; align-items: baseline; gap: .5rem; margin-bottom: .55rem; }
      .label { font-size: .9rem; font-weight: 700; }
      .chosen { font-size: .88rem; color: var(--bz-text-muted, #64748b); }
      .chips { display: flex; flex-wrap: wrap; gap: .5rem; }
      .chip {
        display: inline-flex; align-items: center; gap: .45rem;
        min-height: 2.5rem; padding: .45rem .95rem; cursor: pointer;
        font: inherit; font-size: .92rem; font-weight: 600;
        color: var(--bz-text, #0f172a); background: var(--bz-surface, #fff);
        border: 1.5px solid var(--bz-border, #e2e8f0);
        border-radius: calc(var(--bz-radius, 12px) - 4px);
        transition: border-color .15s ease, background .15s ease, color .15s ease;
      }
      .chip:hover:not(:disabled) { border-color: var(--bz-primary, #0f766e); }
      .chip[aria-checked="true"] {
        border-color: var(--bz-primary, #0f766e);
        background: var(--bz-surface-muted, #f1f5f9);
        color: var(--bz-primary, #0f766e);
        box-shadow: inset 0 0 0 1px var(--bz-primary, #0f766e);
      }
      .chip:disabled {
        cursor: not-allowed; opacity: .45; text-decoration: line-through;
        background: var(--bz-surface-muted, #f1f5f9);
      }
      .swatch {
        width: 1.05rem; height: 1.05rem; border-radius: 50%; flex: 0 0 auto;
        border: 1px solid var(--bz-border, #e2e8f0);
        box-shadow: inset 0 0 0 2px var(--bz-surface, #fff);
      }
      .chip:focus-visible { outline: 2px solid var(--bz-primary, #0f766e); outline-offset: 2px; }
      @media (prefers-reduced-motion: reduce) { .chip { transition: none; } }
    </style>
    <div class="head">
      <span class="label" id="lbl">${esc(label)}</span>
      ${selectedOption ? `<span class="chosen">${esc(selectedOption.label)}</span>` : ''}
    </div>
    <div class="chips" role="radiogroup" aria-labelledby="lbl">
      ${options.map((o) => `
        <button class="chip" type="button" role="radio" data-v="${esc(o.value)}"
          aria-checked="${o.value === selected}" ${o.disabled ? 'disabled' : ''}
          aria-label="${esc(o.label)}${o.disabled ? ' (unavailable)' : ''}">
          ${o.swatch ? `<span class="swatch" style="background:${esc(o.swatch)}" aria-hidden="true"></span>` : ''}
          <span>${esc(o.label)}</span>
        </button>`).join('')}
    </div>`;

    this.shadowRoot.querySelectorAll('.chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const value = chip.dataset.v;
        if (value === this.value) return;
        this.setAttribute('value', value);
        this.dispatchEvent(new CustomEvent('bz-variant-change', {
          bubbles: true, composed: true, detail: { value },
        }));
      });
    });
  }
}

if (!customElements.get('bz-variant-picker')) customElements.define('bz-variant-picker', BzVariantPicker);
