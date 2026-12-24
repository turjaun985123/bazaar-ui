/**
 * bz-market-footer — Marketplace footer with brand blurb, link columns,
 * an extra-content slot and a bottom note bar.
 *
 * Attributes:
 *   brand    Brand name (default "Bazaar")
 *   note     Bottom-bar note (default: copyright line with the brand)
 *   columns  JSON array of { title, links: [{ label, href? }] } (no href = plain text)
 * Properties:
 *   columns  Same array as the attribute; setting it re-renders.
 * Slots:
 *   (default) Extra content shown above the bottom bar.
 * Events: none.
 *
 * Usage:
 *   <script type="module" src="./components/market-footer.js"></script>
 *   <bz-market-footer brand="Bazaar" note="Prices include VAT where applicable."></bz-market-footer>
 */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DEFAULTS = [
  { title: 'Shop', links: [
    { label: 'Electronics', href: '/electronics' }, { label: 'Fashion', href: '/fashion' },
    { label: 'Home & Living', href: '/home-living' }, { label: 'Grocery', href: '/grocery' },
    { label: 'Flash Sale', href: '/flash-sale' }] },
  { title: 'Help', links: [
    { label: 'Track Your Order', href: '/track-order' }, { label: 'Returns & Refunds', href: '/returns' },
    { label: 'Shipping Info', href: '/shipping' }, { label: 'Payment Options', href: '/payment-options' },
    { label: 'Contact Support', href: '/support' }] },
  { title: 'Company', links: [
    { label: 'About Us', href: '/about' }, { label: 'Careers', href: '/careers' },
    { label: 'Sell on Bazaar', href: '/sell' }, { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Service', href: '/terms' }] },
];

class BzMarketFooter extends HTMLElement {
  static get observedAttributes() { return ['brand', 'note', 'columns']; }
  constructor() { super(); this.attachShadow({ mode: 'open' }); this._columns = null; }
  connectedCallback() { this.render(); }
  attributeChangedCallback(name, _old, value) {
    if (name === 'columns') this._columns = this.parse(value);
    if (this.shadowRoot) this.render();
  }
  parse(value) {
    try { const v = JSON.parse(value); return Array.isArray(v) && v.length ? v : null; }
    catch { return null; }
  }
  get columns() { return this._columns || this.parse(this.getAttribute('columns')) || DEFAULTS; }
  set columns(v) { this._columns = Array.isArray(v) && v.length ? v : null; this.render(); }

  render() {
    const brand = this.getAttribute('brand') || 'Bazaar';
    const note = this.getAttribute('note') ||
      `© ${new Date().getFullYear()} ${brand}. All rights reserved.`;
    const columns = this.columns;
    this.shadowRoot.innerHTML = `
    <style>
      :host{display:block;font-family:var(--bz-font,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif);color:var(--bz-text,#0f172a)}
      *{box-sizing:border-box}
      footer{background:var(--bz-surface-muted,#f1f5f9);border-top:1px solid var(--bz-border,#e2e8f0)}
      .wrap{max-width:1280px;margin:0 auto;padding:36px 16px 20px}
      .grid{display:grid;grid-template-columns:minmax(180px,1.4fr) repeat(${Math.max(1, columns.length)},minmax(130px,1fr));gap:28px}
      .brand{font-size:24px;font-weight:800;letter-spacing:-.02em;color:var(--bz-primary,#0f766e);line-height:1}
      .brand::after{content:".";color:var(--bz-accent,#f59e0b)}
      .blurb{margin:10px 0 0;font-size:13.5px;line-height:1.55;color:var(--bz-text-muted,#64748b);max-width:30ch}
      h3{margin:2px 0 12px;font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--bz-text,#0f172a)}
      ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}
      a{color:var(--bz-text-muted,#64748b);text-decoration:none;font-size:14px;border-radius:4px;transition:color .15s ease}
      a:hover{color:var(--bz-primary,#0f766e);text-decoration:underline}
      a:focus-visible{outline:2px solid var(--bz-primary,#0f766e);outline-offset:2px}
      .plain{color:var(--bz-text-muted,#64748b);font-size:14px}
      .extra{margin-top:24px}
      .extra:empty{display:none}
      .bottom{margin-top:28px;padding-top:16px;border-top:1px solid var(--bz-border,#e2e8f0);display:flex;flex-wrap:wrap;gap:8px 20px;justify-content:space-between;font-size:12.5px;color:var(--bz-text-muted,#64748b)}
      @media (max-width:760px){.grid{grid-template-columns:1fr 1fr}.intro{grid-column:1/-1}}
      @media (max-width:420px){.grid{grid-template-columns:1fr 1fr;gap:20px}}
      @media (prefers-reduced-motion:reduce){a{transition:none}}
    </style>
    <footer>
      <div class="wrap">
        <div class="grid">
          <div class="intro">
            <div class="brand">${esc(brand)}</div>
            <p class="blurb">Everyday essentials and everything you love, delivered fast at fair prices.</p>
          </div>
          ${columns.map((col) => `
            <nav aria-label="${esc(col && col.title)}">
              <h3>${esc(col && col.title)}</h3>
              <ul>${(col && Array.isArray(col.links) ? col.links : []).map((link) =>
                `<li>${link && link.href
                  ? `<a href="${esc(link.href)}">${esc(link.label)}</a>`
                  : `<span class="plain">${esc(link && link.label)}</span>`}</li>`).join('')}
              </ul>
            </nav>`).join('')}
        </div>
        <div class="extra"><slot></slot></div>
        <div class="bottom"><span>${esc(note)}</span><span>Secure payments · Easy returns</span></div>
      </div>
    </footer>`;
  }
}
if (!customElements.get('bz-market-footer')) customElements.define('bz-market-footer', BzMarketFooter);
