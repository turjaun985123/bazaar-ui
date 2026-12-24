/**
 * bz-payment-picker — Selectable payment method radio cards with icon
 * glyphs (inline SVG / text, no external images).
 *
 * Attributes:
 *   value    Selected option value (default "cod").
 *   options  JSON array: [{ value, label, description?, badge? }]
 *            Default: cod, bkash, nagad, card.
 *
 * Properties:
 *   options  Same shape as the attribute (array).
 *   value    Selected option value.
 *
 * Events:
 *   bz-payment-change  { value }
 *
 * Usage:
 *   <script type="module" src="./components/payment-picker.js"></script>
 *   <bz-payment-picker value="cod"></bz-payment-picker>
 */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DEFAULT_OPTIONS = [
  { value: 'cod', label: 'Cash on Delivery', description: 'Pay when you receive' },
  { value: 'bkash', label: 'bKash', description: 'Pay with mobile banking' },
  { value: 'nagad', label: 'Nagad', description: 'Pay with mobile banking' },
  { value: 'card', label: 'Card', description: 'Debit or credit card' },
];
const ICONS = {
  cod: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 12h.01M18 12h.01"/></svg>',
  bkash: '<span class="glyph" aria-hidden="true">b</span>',
  nagad: '<span class="glyph" aria-hidden="true">N</span>',
  card: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>',
  wallet: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h13a1 1 0 0 1 1 1v2"/><path d="M3 7v10a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2Z"/><path d="M16.5 14h.01"/></svg>',
};

class BzPaymentPicker extends HTMLElement {
  static get observedAttributes() { return ['value', 'options']; }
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
            description: o.description != null ? String(o.description) : '',
            badge: o.badge != null ? String(o.badge) : '',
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
  get value() { return this.getAttribute('value') || 'cod'; }
  set value(v) { this.setAttribute('value', v ?? ''); }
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
      .icon{flex:none;width:42px;height:42px;border-radius:10px;display:grid;place-items:center;background:var(--bz-surface-muted,#f1f5f9);color:var(--bz-primary,#0f766e)}
      .card[aria-checked="true"] .icon{background:var(--bz-bg,#fff)}
      .glyph{font-size:20px;font-weight:850;line-height:1}
      .text{flex:1;min-width:0}
      .label{display:flex;align-items:center;gap:8px;font-weight:650;font-size:15px;flex-wrap:wrap}
      .badge{font-size:11px;font-weight:750;letter-spacing:.03em;padding:2px 8px;border-radius:999px;background:var(--bz-accent,#f59e0b);color:#1c1005}
      .desc{display:block;margin-top:2px;font-size:13px;color:var(--bz-text-muted,#64748b)}
      .radio{flex:none;width:20px;height:20px;border-radius:50%;border:2px solid var(--bz-border,#e2e8f0);display:grid;place-items:center;background:var(--bz-bg,#fff);transition:border-color .15s}
      .card[aria-checked="true"] .radio{border-color:var(--bz-primary,#0f766e)}
      .radio::after{content:"";width:10px;height:10px;border-radius:50%;background:var(--bz-primary,#0f766e);transform:scale(0);transition:transform .15s}
      .card[aria-checked="true"] .radio::after{transform:scale(1)}
      .card:focus-visible{outline:2px solid var(--bz-primary,#0f766e);outline-offset:2px}
      @media (prefers-reduced-motion:reduce){*{transition:none!important}}
    </style>
    <div class="group" role="radiogroup" aria-label="Payment method">
      ${options.map((o) => `
      <button type="button" class="card" role="radio" data-value="${esc(o.value)}"
        aria-checked="${o.value === selected ? 'true' : 'false'}"
        tabindex="${o.value === selected ? '0' : '-1'}">
        <span class="icon">${ICONS[o.value] || ICONS.wallet}</span>
        <span class="text">
          <span class="label">${esc(o.label)}${o.badge ? `<span class="badge">${esc(o.badge)}</span>` : ''}</span>
          ${o.description ? `<span class="desc">${esc(o.description)}</span>` : ''}
        </span>
        <span class="radio" aria-hidden="true"></span>
      </button>`).join('')}
    </div>`;

    const cards = [...this.shadowRoot.querySelectorAll('.card')];
    const select = (card, focus = false) => {
      const value = card.dataset.value;
      const changed = value !== this.value;
      this.setAttribute('value', value);
      if (focus) this.shadowRoot.querySelector(`[data-value="${CSS.escape(value)}"]`)?.focus();
      if (changed) {
        this.dispatchEvent(new CustomEvent('bz-payment-change', {
          bubbles: true, composed: true, detail: { value },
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
if (!customElements.get('bz-payment-picker')) customElements.define('bz-payment-picker', BzPaymentPicker);
