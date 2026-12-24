/**
 * bz-mobile-bottom-nav — Mobile bottom navigation bar (contained in its
 * own box, never fixed to the viewport) with icons, labels and badges.
 *
 * Attributes:
 *   items   JSON array of { label, icon?, badge? }
 *   active  Active item, as an index ("0") or a label ("Cart")
 * Properties:
 *   items   Same array as the attribute; setting it re-renders.
 * Events:
 *   bz-nav-select  detail: { label, index }
 *
 * Usage:
 *   <script type="module" src="./components/mobile-bottom-nav.js"></script>
 *   <bz-mobile-bottom-nav active="Home"></bz-mobile-bottom-nav>
 */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DEFAULTS = [
  { label: 'Home', icon: '🏠' }, { label: 'Categories', icon: '🗂️' },
  { label: 'Cart', icon: '🛒' }, { label: 'Account', icon: '👤' },
];

class BzMobileBottomNav extends HTMLElement {
  static get observedAttributes() { return ['items', 'active']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._items = null; this._active = null; }
  connectedCallback() { this.render(); }
  attributeChangedCallback(name, _old, value) {
    if (name === 'items') this._items = this.parse(value);
    if (name === 'active') this._active = null;
    if (this.shadowRoot) this.render();
  }
  parse(value) {
    try { const v = JSON.parse(value); return Array.isArray(v) && v.length ? v : null; }
    catch { return null; }
  }
  get items() { return this._items || this.parse(this.getAttribute('items')) || DEFAULTS; }
  set items(v) { this._items = Array.isArray(v) && v.length ? v : null; this.render(); }

  activeIndex(items) {
    if (this._active !== null) return this._active;
    const raw = this.getAttribute('active');
    if (raw === null || raw === '') return 0;
    const asNum = Number(raw);
    if (Number.isInteger(asNum) && String(asNum) === raw.trim() && asNum >= 0 && asNum < items.length) return asNum;
    const i = items.findIndex((it) => it && it.label === raw);
    return i >= 0 ? i : 0;
  }

  render() {
    const items = this.items;
    const active = this.activeIndex(items);
    this.shadowRoot.innerHTML = `
    <style>
      :host{display:block;font-family:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);color:var(--bz-text,#0f172a)}
      *{box-sizing:border-box}
      nav{position:sticky;bottom:0;display:flex;background:var(--bz-surface,#fff);border-top:1px solid var(--bz-border,#e2e8f0);box-shadow:var(--bz-shadow,0 -2px 12px rgba(15,23,42,.07));padding:6px 4px calc(6px + env(safe-area-inset-bottom,0px))}
      button{position:relative;flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 2px;background:none;border:0;border-radius:var(--bz-radius,12px);cursor:pointer;font:inherit;color:var(--bz-text-muted,#64748b);transition:color .15s ease,background .15s ease}
      button:hover{color:var(--bz-primary,#0f766e)}
      button:focus-visible{outline:2px solid var(--bz-primary,#0f766e);outline-offset:-2px}
      button[aria-current="page"]{color:var(--bz-primary,#0f766e)}
      button[aria-current="page"]::before{content:"";position:absolute;top:-6px;left:50%;transform:translateX(-50%);width:28px;height:3px;border-radius:0 0 3px 3px;background:var(--bz-primary,#0f766e)}
      .icon{font-size:21px;line-height:1.15}
      .label{font-size:11px;font-weight:600;line-height:1;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .badge{position:absolute;top:2px;left:calc(50% + 4px);min-width:17px;height:17px;padding:0 4px;border-radius:999px;background:var(--bz-accent,#f59e0b);color:#fff;font-size:10.5px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;line-height:1}
      @media (prefers-reduced-motion:reduce){button{transition:none}}
    </style>
    <nav aria-label="Primary">
      ${items.map((it, i) => {
        const badge = it && it.badge ? Number(it.badge) || 0 : 0;
        return `<button type="button" data-index="${i}" ${i === active ? 'aria-current="page"' : ''}
          aria-label="${esc(it && it.label)}${badge ? `, ${badge} items` : ''}">
          <span class="icon" aria-hidden="true">${esc((it && it.icon) || '•')}</span>
          <span class="label">${esc(it && it.label)}</span>
          ${badge > 0 ? `<span class="badge" aria-hidden="true">${badge > 99 ? '99+' : badge}</span>` : ''}
        </button>`;
      }).join('')}
    </nav>`;
    this.shadowRoot.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const index = Number(btn.dataset.index);
        this._active = index;
        this.shadowRoot.querySelectorAll('button').forEach((b, i) => {
          if (i === index) b.setAttribute('aria-current', 'page');
          else b.removeAttribute('aria-current');
        });
        this.dispatchEvent(new CustomEvent('bz-nav-select', {
          bubbles: true, composed: true,
          detail: { label: items[index] ? items[index].label : '', index },
        }));
      });
    });
  }
}
if (!customElements.get('bz-mobile-bottom-nav')) customElements.define('bz-mobile-bottom-nav', BzMobileBottomNav);
