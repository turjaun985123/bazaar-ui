/**
 * bz-category-rail — Horizontally scrollable rail of category chips.
 *
 * Attributes:
 *   items  JSON array of { label, icon?, href?, active? }
 *          (icon is an emoji or short text)
 * Properties:
 *   items  Same array as the attribute; setting it re-renders.
 * Events:
 *   bz-category-select  detail: { label, index }
 *
 * Usage:
 *   <script type="module" src="./components/category-rail.js"></script>
 *   <bz-category-rail items='[{"label":"Electronics","icon":"📱","active":true},{"label":"Fashion","icon":"👕"}]'></bz-category-rail>
 */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DEFAULTS = [
  { label: 'Electronics', icon: '📱' }, { label: 'Fashion', icon: '👕' },
  { label: 'Home', icon: '🏠' }, { label: 'Grocery', icon: '🛒' },
  { label: 'Beauty', icon: '💄' }, { label: 'Sports', icon: '⚽' },
];

class BzCategoryRail extends HTMLElement {
  static get observedAttributes() { return ['items']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._items = null; this._active = -1; }
  connectedCallback() { this.render(); }
  attributeChangedCallback(name, _old, value) {
    if (name === 'items') { this._items = this.parse(value); this._active = -1; }
    if (this.shadowRoot) this.render();
  }
  parse(value) {
    try { const v = JSON.parse(value); return Array.isArray(v) && v.length ? v : null; }
    catch { return null; }
  }
  get items() { return this._items || this.parse(this.getAttribute('items')) || DEFAULTS; }
  set items(v) { this._items = Array.isArray(v) && v.length ? v : null; this._active = -1; this.render(); }

  render() {
    const items = this.items;
    if (this._active < 0) {
      const i = items.findIndex((it) => it && it.active);
      this._active = i >= 0 ? i : 0;
    }
    this.shadowRoot.innerHTML = `
    <style>
      :host{display:block;font-family:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);color:var(--bz-text,#0f172a)}
      *{box-sizing:border-box}
      .rail{display:flex;gap:8px;overflow-x:auto;padding:6px 2px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
      .rail::-webkit-scrollbar{display:none}
      .chip{flex:0 0 auto;display:inline-flex;align-items:center;gap:7px;padding:9px 16px;border-radius:999px;border:1px solid var(--bz-border,#e2e8f0);background:var(--bz-surface,#fff);color:var(--bz-text,#0f172a);font:inherit;font-size:14px;font-weight:600;cursor:pointer;text-decoration:none;white-space:nowrap;transition:background .15s ease,color .15s ease,border-color .15s ease,transform .15s ease}
      .chip:hover{border-color:var(--bz-primary,#0f766e);color:var(--bz-primary,#0f766e);transform:translateY(-1px)}
      .chip:focus-visible{outline:2px solid var(--bz-primary,#0f766e);outline-offset:2px}
      .chip[aria-pressed="true"]{background:var(--bz-primary,#0f766e);border-color:var(--bz-primary,#0f766e);color:var(--bz-on-primary,#fff);box-shadow:var(--bz-shadow,0 4px 12px rgba(15,118,110,.25))}
      .chip[aria-pressed="true"]:hover{background:var(--bz-primary-hover,#0b5e57);color:var(--bz-on-primary,#fff)}
      .icon{font-size:16px;line-height:1}
      @media (prefers-reduced-motion:reduce){.chip{transition:none}.chip:hover{transform:none}}
    </style>
    <nav class="rail" aria-label="Categories">
      ${items.map((it, i) => `
        <button type="button" class="chip" data-index="${i}" aria-pressed="${i === this._active}"
          ${it && it.href ? `data-href="${esc(it.href)}"` : ''}>
          ${it && it.icon ? `<span class="icon" aria-hidden="true">${esc(it.icon)}</span>` : ''}
          <span>${esc(it && it.label)}</span>
        </button>`).join('')}
    </nav>`;
    this.shadowRoot.querySelectorAll('.chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const index = Number(chip.dataset.index);
        this._active = index;
        this.shadowRoot.querySelectorAll('.chip').forEach((c, i) =>
          c.setAttribute('aria-pressed', String(i === index)));
        this.dispatchEvent(new CustomEvent('bz-category-select', {
          bubbles: true, composed: true,
          detail: { label: items[index] ? items[index].label : '', index },
        }));
        const href = chip.dataset.href;
        if (href && href !== '#') window.location.href = href;
      });
    });
  }
}
if (!customElements.get('bz-category-rail')) customElements.define('bz-category-rail', BzCategoryRail);
