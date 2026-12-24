/**
 * bz-breadcrumb-trail — Breadcrumb navigation with separators; the last
 * item is marked as the current page.
 *
 * Attributes:
 *   items  JSON array of { label, href? }
 * Properties:
 *   items  Same array as the attribute; setting it re-renders.
 * Events: none.
 *
 * Usage:
 *   <script type="module" src="./components/breadcrumb-trail.js"></script>
 *   <bz-breadcrumb-trail items='[{"label":"Home","href":"/"},{"label":"Electronics","href":"/electronics"},{"label":"Wireless Headphones"}]'></bz-breadcrumb-trail>
 */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DEFAULTS = [{ label: 'Home', href: '/' }, { label: 'Category', href: '/category' }, { label: 'Product' }];

class BzBreadcrumbTrail extends HTMLElement {
  static get observedAttributes() { return ['items']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._items = null; }
  connectedCallback() { this.render(); }
  attributeChangedCallback(name, _old, value) {
    if (name === 'items') this._items = this.parse(value);
    if (this.shadowRoot) this.render();
  }
  parse(value) {
    try { const v = JSON.parse(value); return Array.isArray(v) && v.length ? v : null; }
    catch { return null; }
  }
  get items() { return this._items || this.parse(this.getAttribute('items')) || DEFAULTS; }
  set items(v) { this._items = Array.isArray(v) && v.length ? v : null; this.render(); }

  render() {
    const items = this.items;
    this.shadowRoot.innerHTML = `
    <style>
      :host{display:block;font-family:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);color:var(--bz-text,#0f172a)}
      *{box-sizing:border-box}
      ol{display:flex;flex-wrap:wrap;align-items:center;gap:2px;list-style:none;margin:0;padding:4px 0;font-size:13.5px}
      li{display:inline-flex;align-items:center;min-width:0}
      a{color:var(--bz-text-muted,#64748b);text-decoration:none;padding:3px 4px;border-radius:6px;transition:color .15s ease,background .15s ease;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:220px}
      a:hover{color:var(--bz-primary,#0f766e);background:var(--bz-surface-muted,#f1f5f9);text-decoration:underline}
      a:focus-visible{outline:2px solid var(--bz-primary,#0f766e);outline-offset:1px}
      .crumb{color:var(--bz-text-muted,#64748b);padding:3px 4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:220px}
      .current{color:var(--bz-text,#0f172a);font-weight:650;padding:3px 4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:280px}
      .sep{color:var(--bz-text-muted,#64748b);opacity:.65;margin:0 2px;font-size:12px;user-select:none}
      @media (max-width:480px){a,.current{max-width:120px}}
      @media (prefers-reduced-motion:reduce){a{transition:none}}
    </style>
    <nav aria-label="Breadcrumb">
      <ol>
        ${items.map((it, i) => {
          const last = i === items.length - 1;
          const label = esc(it && it.label);
          const inner = last
            ? `<span class="current" aria-current="page">${label}</span>`
            : (it && it.href
              ? `<a href="${esc(it.href)}">${label}</a>`
              : `<span class="crumb">${label}</span>`);
          return `<li>${inner}${last ? '' : '<span class="sep" aria-hidden="true">›</span>'}</li>`;
        }).join('')}
      </ol>
    </nav>`;
  }
}
if (!customElements.get('bz-breadcrumb-trail')) customElements.define('bz-breadcrumb-trail', BzBreadcrumbTrail);
